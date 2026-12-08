#!/bin/bash
set -e

# runEspruinoCorpora.sh — run the full OpenCorpora noun suite on the
# Espruino interpreter and print the same statistics runTests.js does.
#
# The corpus is 129k words; one interpreter process cannot handle it all
# (Espruino 2v29 has churn-dependent string bugs), so the corpus is
# split into chunks (CHUNK words, default 1000) and each chunk runs in
# its own interpreter process, up to JOBS of them in parallel (default:
# nproc). Every chunk is self-contained: the letter's delta-encoded
# corpus data is decoded ahead of time by corporaPredecode.py (in
# Python, once per letter), so a chunk file carries only its own words
# and a failed chunk can be retried on its own (the runner does up to
# two automatic retry passes). Per-chunk results are collected and
# aggregated into the runTests.js summary format; the per-form
# error/warning details are always written to espruino_all_errors.log /
# espruino_frequent_errors.log / espruino_all_warnings.log /
# espruino_frequent_warnings.log in the repo root (the same format and
# sorting as the runTests.js --logs files, see tests/espruinoCorpora.js).
#
# Each chunk's interpreter call is bounded by a $TIMEOUT (default 180s)
# timeout and a 2MB .out cap: the 2v29 build appends nondeterministic
# garbage after the script ends (a run of repeated characters or a dump
# of the global object, observed up to hundreds of MB), and the results
# are printed before it.
#
# Usage:
#   ./runEspruinoCorpora.sh              # the whole corpus
#   ./runEspruinoCorpora.sh я           # one letter
#   CHUNK=500 JOBS=4 ./runEspruinoCorpora.sh   # tune
#
# The log row numbers are recomputed by the post-processor from the
# per-letter word index (corporaPredecode.py writes index_chunk_<letter>.json),
# not taken from the numbers the interpreter prints: the 2v29
# memory-corruption bug can mangle them, while the blocks themselves
# come out in word order, which pins each block's row exactly.
#
# See tests/espruinoCorpora.js for the port details and the expected
# differences from the Node run.

HERE="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$HERE/.." && pwd)"
ESPRUINO_SRC="$REPO_ROOT/Espruino"
ESPRUINO="${ESPRUINO:-$ESPRUINO_SRC/bin/espruino}"
OUTDIR="$HERE/.espruino-test/corpora"
CHUNK="${CHUNK:-1000}"
JOBS="${JOBS:-$(nproc 2>/dev/null || echo 2)}"
# TIMEOUT bounds each chunk's interpreter call (a 1000-word chunk takes
# about 25-40s; raise it proportionally if you increase CHUNK a lot).
TIMEOUT="${TIMEOUT:-180}"
# UPPER=off (default) skips the upper-case lemma pass: with UPPER=on the
# Espruino 2v29 string-corruption bug trips in long runs (the upper-case
# processing doubles the per-word engine work, including the library's
# full toLowerCaseRu conversion path). The case-invariance property is
# still covered by the fuzz tests (espruinoFuzz*). Use UPPER=on to run
# the full Node-equivalent check; expect chunk failures.
UPPER="${UPPER:-off}"
DATA_DIR="$REPO_ROOT/opencorpora-testing"

if [ ! -x "$ESPRUINO" ]; then
    if [ ! -f "$ESPRUINO_SRC/Makefile" ]; then
        echo "Checking out the Espruino submodule..."
        git -C "$REPO_ROOT" submodule update --init --depth 1 -- Espruino
    fi
    echo "Building Espruino (BOARD=LINUX); please wait..."
    make -C "$ESPRUINO_SRC" BOARD=LINUX PYTHON=python3 -j"$(nproc 2>/dev/null || echo 2)"
fi
if [ ! -x "$ESPRUINO" ]; then
    echo "ERROR: Espruino interpreter not found at: $ESPRUINO" >&2
    exit 1
fi

# Rebuild the 8-bit RN.js from the current dist (same artifact as
# runEspruino.sh loads).
( cd "$HERE" && bash prepareForEspruino.sh > /dev/null )

mkdir -p "$OUTDIR"
rm -f "$OUTDIR"/chunk_*.js "$OUTDIR"/chunk_*.out "$OUTDIR"/chunk_*.pre.json \
    "$OUTDIR"/index_chunk_*.json \
    "$OUTDIR"/results.tsv "$OUTDIR"/done.txt "$OUTDIR"/retrylist.txt "$OUTDIR"/joblist.txt

# ---- prepare the test logic (UTF-8 -> CP1251 -> \xNN escapes) ----
cp1251test="$OUTDIR/espruinoCorpora.cp1251.js"
escapedtest="$OUTDIR/espruinoCorpora.8bit.js"
python3 "$HERE/asciiIdentifiers.py" "$HERE/tests/espruinoCorpora.js" "$OUTDIR/espruinoCorpora.ascii.js" > /dev/null
iconv -f UTF-8 -t CP1251 "$OUTDIR/espruinoCorpora.ascii.js" > "$cp1251test"
python3 "$HERE/escape_nonsafe.py" "$cp1251test" "$escapedtest"

# The Zaliznyak prepositional truth (UMD; sets the global
# `zaliznyakPrepositional` here, because neither module nor self exist
# in the interpreter). Same encoding pipeline as the test above.
cp1251zal="$OUTDIR/zaliznyakPrepositional.cp1251.js"
escapedzal="$OUTDIR/zaliznyakPrepositional.8bit.js"
iconv -f UTF-8 -t CP1251 "$HERE/zaliznyakPrepositional.js" > "$cp1251zal"
python3 "$HERE/escape_nonsafe.py" "$cp1251zal" "$escapedzal"

# ---- the letters (the 30 Cyrillic letters, runTests.js order) ----
STANDARD_LETTERS="а б в г д е ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я"

if [ $# -gt 0 ]; then
    LETTERS="$*"
else
    LETTERS="$STANDARD_LETTERS"
fi

# ---- word counts per standard letter + the most-frequent dictionary ----
# ROWBASE: the number of words in the standard letters before the current
# one, so the log row numbers match the Node run no matter which subset
# of letters is being run (the chunks of one letter are in order).
declare -A letterCount
declare -A rowbase_of_letter
rowbase=0
for letter in $STANDARD_LETTERS; do
    src="$DATA_DIR/nouns_$letter.json"
    [ -f "$src" ] || { echo "Missing: $src" >&2; exit 1; }
    letterCount[$letter]=$(python3 -c "
import json
d = json.load(open('$src', encoding='utf-8'))
print(sum(len(d[k]) for k in ['m', 'f', 'n', 'c', 'p']))
")
    rowbase_of_letter[$letter]=$rowbase
    rowbase=$((rowbase + letterCount[$letter]))
done
freqraw="$OUTDIR/mostFrequent.cp1251"
iconv -f UTF-8 -t CP1251 "$HERE/mostFrequent.json" > "$freqraw"

# ---- build the chunk files (pre-decoded data, self-contained chunks) ----
# corporaPredecode.py decodes the letter (the same delta/incremental
# scheme as testCore.js, but once per letter, in Python) and writes one
# JSON slice per chunk; the chunk file carries only its own words, so
# no chunk needs to decode the preceding ones and every chunk can be
# retried on its own.
joblist="$OUTDIR/joblist.txt"
: > "$joblist"
totalWordsAll=0
for letter in $LETTERS; do
    src="$DATA_DIR/nouns_$letter.json"
    count=${letterCount[$letter]}
    totalWordsAll=$((totalWordsAll + count))
    python3 "$HERE/corporaPredecode.py" "$src" "$CHUNK" "$OUTDIR" "chunk_${letter}" "${rowbase_of_letter[$letter]}" > /dev/null
    nchunks=$(ls "$OUTDIR"/chunk_${letter}_*.pre.json 2>/dev/null | wc -l)
    if [ "$UPPER" = "on" ]; then upval=1; else upval=0; fi
    for pre in "$OUTDIR"/chunk_${letter}_*.pre.json; do
        base="$(basename "$pre" .pre.json)"
        # the chunk index within the letter -> its first word's offset
        cidx="${base##*_}"
        off=$((cidx * CHUNK))
        iconv -f UTF-8 -t CP1251 "$pre" > "$OUTDIR/$base.cp1251.js"
        python3 "$HERE/escape_nonsafe.py" "$OUTDIR/$base.cp1251.js" "$OUTDIR/$base.8bit.js"
        chunkfile="$OUTDIR/$base.js"
        {
            cat "$HERE/polyfills.js" "$HERE/testPolyfills.js" "$HERE/RN.js" "$escapedzal"
            printf 'var CORPORA_PRE = '
            cat "$OUTDIR/$base.8bit.js"
            printf ';\nvar CORPORA_FREQ = '
            cat "$freqraw"
            printf ';\nvar CORPORA_FILE = "%s";\nvar CORPORA_OFFSET = %d;\nvar CORPORA_ROWBASE = %d;\nvar CORPORA_UPPER = %s;\n' "$letter" "$off" "${rowbase_of_letter[$letter]}" "$upval"
            cat "$escapedtest"
        } > "$chunkfile"
        rm -f "$OUTDIR/$base.cp1251.js" "$OUTDIR/$base.8bit.js" "$pre"
        echo "$chunkfile" >> "$joblist"
    done
    echo "letter $letter: $count words, $nchunks chunk(s)"
done

# ---- run the chunks in parallel ----
echo
if [ "$UPPER" = "on" ]; then
    echo "NOTE: UPPER=on is known to trip the Espruino 2v29 string-corruption"
    echo "     bug in long runs; chunks may fail (see tests/espruinoCorpora.js)."
fi
echo "Running $(wc -l < "$joblist") chunk(s) with $JOBS parallel interpreter(s)..."
: > "$OUTDIR/results.tsv"
: > "$OUTDIR/done.txt"
run_chunk() {
    chunkfile="$1"
    base="$(basename "$chunkfile" .js)"
    # The interpreter appends nondeterministic garbage after the script
    # ends (a run of repeated characters or a dump of the global object
    # that can grow to hundreds of MB); the results are printed before
    # it, so bound the .out size (head exits -> SIGPIPE kills the
    # interpreter) and the run time (timeout).
    timeout "$TIMEOUT" "$ESPRUINO" "$chunkfile" 2>&1 | head -c 2097152 > "$OUTDIR/$base.out"
    if grep '^CORPORA_RESULT ' "$OUTDIR/$base.out" >> "$OUTDIR/results.tsv"; then
        echo "$chunkfile" >> "$OUTDIR/done.txt"
        return 0
    fi
    echo "FAIL: $base (no CORPORA_RESULT)" >&2
    tail -c 400 "$OUTDIR/$base.out" >&2
    return 1
}
export -f run_chunk
export ESPRUINO OUTDIR TIMEOUT
run_pass() {
    xargs -P "$JOBS" -I{} bash -c 'run_chunk "$@"' _ {} < "$1" || true
}
run_pass "$joblist"
# automatic retry passes for the failed chunks (self-contained chunks
# make a retry cheap and safe)
for pass in 1 2; do
    retrylist="$OUTDIR/retrylist.txt"
    sort "$joblist" > "$OUTDIR/joblist.sorted"
    sort "$OUTDIR/done.txt" > "$OUTDIR/done.sorted"
    comm -23 "$OUTDIR/joblist.sorted" "$OUTDIR/done.sorted" > "$retrylist"
    [ -s "$retrylist" ] || break
    echo "Retry pass $pass: $(wc -l < "$retrylist") chunk(s)..."
    run_pass "$retrylist"
done

# ---- aggregate (also on failure: report what got through) ----
python3 - "$OUTDIR/results.tsv" "$totalWordsAll" <<'EOF'
import sys

results_path, total_words_all = sys.argv[1], int(sys.argv[2])
rows = []
for line in open(results_path, encoding='utf-8'):
    p = line.split()
    # CORPORA_RESULT file totalWords totalWordsSingular wrongWordsSingular
    # totalCases wrongCases correctWordsWithWarningsSingular pluralizeTotal
    # pluralizeWrong totalCasesPluralExceptNominative wrongCasesPluralExceptNominative
    # skipped wrongWords warnOnlyWords
    rows.append(p[1:])

c = {k: 0 for k in ['totalWords', 'totalWordsSingular', 'wrongWordsSingular',
                    'totalCases', 'wrongCases', 'correctWordsWithWarningsSingular',
                    'pluralizeTotal', 'pluralizeWrong',
                    'totalCasesPluralExceptNominative', 'wrongCasesPluralExceptNominative',
                    'skipped', 'wrongWords', 'warnOnlyWords']}
for r in rows:
    for i, k in enumerate(c):
        c[k] += int(r[i + 1])

def pct(num, den):
    if den <= 0:
        return '100.00' if num == 0 else '0.00'
    return f"{num / den * 100:.2f}"

print()
print('Правильные слова в единственном числе:',
      f"{c['totalWordsSingular'] - c['wrongWordsSingular']}/{c['totalWordsSingular']} "
      f"({pct(c['totalWordsSingular'] - c['wrongWordsSingular'], c['totalWordsSingular'])}%)")
print('Правильные формы в единственном числе:',
      f"{c['totalCases'] - c['wrongCases']}/{c['totalCases']} "
      f"({pct(c['totalCases'] - c['wrongCases'], c['totalCases'])}%)")
print('Правильные слова с предупреждениями:',
      f"{c['correctWordsWithWarningsSingular']}/{c['totalWordsSingular']} "
      f"({pct(c['correctWordsWithWarningsSingular'], c['totalWordsSingular'])}%)")
print('Правильное образование множественного числа:',
      f"{c['pluralizeTotal'] - c['pluralizeWrong']}/{c['pluralizeTotal']} "
      f"({pct(c['pluralizeTotal'] - c['pluralizeWrong'], c['pluralizeTotal'])}%)")
print('Правильные формы во множественном числе (кроме им.п.):',
      f"{c['totalCasesPluralExceptNominative'] - c['wrongCasesPluralExceptNominative']}"
      f"/{c['totalCasesPluralExceptNominative']} "
      f"({pct(c['totalCasesPluralExceptNominative'] - c['wrongCasesPluralExceptNominative'], c['totalCasesPluralExceptNominative'])}%)")
print()
print(f"Всего слов: {c['totalWords']} (ожидается {total_words_all}), лемм пропущено: {c['skipped']}")
print(f"Ошибок (слов): {c['wrongWords']}, предупреждений (слов): {c['warnOnlyWords']}")
EOF

# ---- per-form logs (the same format and sorting as runTests.js --logs) ----
# The test prints each log block as a single CORPORA_LOG line (high bytes
# and newlines escaped), so the .out files stay plain ASCII here.
python3 - "$OUTDIR" "$REPO_ROOT" "$CHUNK" <<'EOF'
import re
import sys
import os
import json
import glob

outdir, root, chunk = sys.argv[1], sys.argv[2], int(sys.argv[3])


def unescape(s):
    out = bytearray()
    i = 0
    while i < len(s):
        ch = s[i]
        if ch == '\\' and i + 1 < len(s):
            nxt = s[i + 1]
            if nxt == 'n':
                out.append(0x0a)
                i += 2
                continue
            if nxt == 'x' and re.match(r'[0-9a-f]{2}', s[i + 2:i + 4]):
                out.append(int(s[i + 2:i + 4], 16))
                i += 4
                continue
        out.append(ord(ch))
        i += 1
    return out.decode('cp1251', errors='replace')


blocks = {}  # row number -> {'header': str, 'E': [lines], 'W': [lines]}
skipped = 0
duplicates = 0
fallback_rows = 0
recovered_words = 0
# The interpreter may corrupt the row numbers it prints (the 2v29
# string-corruption bug), so the blocks' row numbers are not taken from
# the CORPORA_LOG prefix but recomputed here: the blocks of a chunk
# appear in word order, and index_chunk_<letter>.json (written by
# corporaPredecode.py) maps every word of the letter to its row number
# in the global m+f+n+c+p sequence.
indexes = {}
for path in sorted(glob.glob(outdir + '/chunk_*.out')):
    m = re.match(r'chunk_(.+)_(\d+)\.out$', os.path.basename(path))
    if not m:
        continue
    letter, cidx = m.group(1), int(m.group(2))
    if letter not in indexes:
        index_path = os.path.join(outdir, f'index_chunk_{letter}.json')
        try:
            indexes[letter] = json.load(open(index_path, encoding='utf-8'))
        except Exception:
            indexes[letter] = []
    index = indexes[letter]
    window = (cidx * chunk, min((cidx + 1) * chunk, len(index)))
    pointer = window[0]
    # the window's printed row -> (offset, normalized word) map: the test
    # prints the row computed from the word index (rowbase + i + 1), so a
    # clean printed row identifies the word exactly (even if the word text
    # in the block is corrupt) and vice versa
    rowmap = {index[j][1]: (j - window[0], index[j][0])
              for j in range(window[0], window[1])}

    def locate(word, p):
        while p < window[1]:
            if index[p][0] == word:
                return p
            p += 1
        return -1

    text = open(path, 'rb').read().decode('latin-1')
    lines = text.split('\n')
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith('CORPORA_LOG '):
            parts = line.split(' ', 2)
            # The block is one line (escLog escaped the newlines).
            try:
                block = unescape(parts[2] if len(parts) > 2 else '')
            except Exception:
                skipped += 1
                i += 1
                continue
            blines = block.split('\n')
            # The header is parsed field by field: the word, the printed
            # row and the tail ("род: ... | склон: ... | ...") may be
            # corrupted independently by the interpreter.
            word = row_printed = tail = None
            if len(blines) > 1:
                smatch = re.match(r'^(\S+) \| #(\d+) \| (.*)$', blines[0])
                if smatch:
                    word, row_printed, tail = smatch.group(1), int(smatch.group(2)), smatch.group(3)
                else:
                    wmatch = re.match(r'^(\S+) \| #', blines[0])
                    tmatch = re.search(r'\| (род: .*)$', blines[0])
                    if wmatch:
                        word = wmatch.group(1)
                    if tmatch:
                        tail = tmatch.group(1)
            try:
                row_prefix = int(parts[1])
            except Exception:
                row_prefix = None
            if row_printed is None:
                row_printed = row_prefix

            row = None
            recovered = False
            if row_printed in rowmap:
                off, w_at_row = rowmap[row_printed]
                if word is not None and w_at_row == word:
                    row = row_printed  # both agree: trust the printed row
                    pointer = max(pointer, window[0] + off + 1)
                elif word is None or w_at_row != word:
                    if word is not None and pointer < window[1] \
                            and index[pointer][0] == word:
                        # the printed row is corrupt, the word is intact
                        row = index[pointer][1]
                        pointer += 1
                    else:
                        q = locate(word, pointer) if word is not None else -1
                        if q >= 0:
                            row = index[q][1]
                            pointer = q + 1
                        else:
                            # the word is corrupt, the row is clean:
                            # recover the word from the index
                            word = w_at_row
                            row = row_printed
                            pointer = max(pointer, window[0] + off + 1)
                            recovered = True
            else:
                q = locate(word, pointer) if word is not None else -1
                if q < 0 and word is not None:
                    # the pointer may be stuck after a mangled block;
                    # try to resynchronize from the start of the window
                    q = locate(word, window[0])
                    if q < pointer:
                        q = -1  # already consumed, do not reuse
                if q >= 0:
                    row = index[q][1]
                    pointer = q + 1
                else:
                    row = row_printed  # last resort (it may be corrupt)
                    if row is None:
                        skipped += 1
                        i += 1
                        continue
                    fallback_rows += 1
            if word is None or tail is None or row is None:
                skipped += 1
                i += 1
                continue
            if recovered:
                recovered_words += 1
            e_forms, w_forms = [], []
            for fl in blines[1:]:
                if fl.endswith(' [E]'):
                    e_forms.append(fl[:-4])
                elif fl.endswith(' [W]'):
                    w_forms.append(fl[:-4])
            if row in blocks:
                duplicates += 1
            header = f'{word} | #{row} | ' + tail
            blocks[row] = {'header': header, 'E': e_forms, 'W': w_forms}
        i += 1
if skipped or duplicates or fallback_rows or recovered_words:
    print(f"note: {skipped} mangled CORPORA_LOG line(s) skipped, "
          f"{duplicates} duplicate row(s) kept the first, "
          f"{fallback_rows} row(s) taken from the printed number, "
          f"{recovered_words} word(s) recovered from the index", file=sys.stderr)


entries = sorted(blocks.values(),
                 key=lambda b: b['header'].split(' | ')[0].encode('cp1251', 'replace'))


def write(name, label, forms_of, frequent=False):
    parts = []
    for b in entries:
        forms = forms_of(b)
        if forms is None:
            continue
        if frequent and ' freq=true' not in b['header']:
            continue
        parts.append(b['header'] + '\n' + '\n'.join(forms) + '\n\n')
    path = root + '/' + name
    with open(path, 'w', encoding='utf-8') as f:
        f.write(''.join(parts))
    print(f"{label}: {path} ({len(parts)} слов)")


write('espruino_all_errors.log', 'Все ошибки', lambda b: b['E'] or None)
write('espruino_frequent_errors.log', 'Частотные ошибки',
      lambda b: b['E'] or None, frequent=True)
write('espruino_all_warnings.log', 'Все предупреждения', lambda b: b['W'] or None)
write('espruino_frequent_warnings.log', 'Частотные предупреждения',
      lambda b: b['W'] or None, frequent=True)
EOF

echo
echo "Per-chunk details: $OUTDIR/chunk_*.out"
missing=$(comm -23 "$OUTDIR/joblist.sorted" "$OUTDIR/done.sorted" | wc -l)
if [ "$missing" -gt 0 ]; then
    echo "ERROR: $missing chunk(s) have no CORPORA_RESULT after the retry passes" >&2
    exit 1
fi
