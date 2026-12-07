#!/bin/bash
set -e

# runEspruinoCorpora.sh — run the full OpenCorpora noun suite on the
# Espruino interpreter and print the same statistics runTests.js does.
#
# The corpus is 129k words; one interpreter process cannot handle it all
# (Espruino 2v29 has churn-dependent string bugs), so every letter is
# split into chunks (CHUNK words, default 2000) and each chunk runs in
# its own interpreter process, up to JOBS of them in parallel (default:
# nproc). Per-chunk results are collected and aggregated into the
# runTests.js summary format.
#
# Usage:
#   ./runEspruinoCorpora.sh              # the whole corpus
#   ./runEspruinoCorpora.sh я           # one letter
#   CHUNK=500 JOBS=4 ./runEspruinoCorpora.sh   # tune
#
# See tests/espruinoCorpora.js for the port details and the expected
# differences from the Node run (no Zaliznyak prepositional truth).

HERE="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$HERE/.." && pwd)"
ESPRUINO_SRC="$REPO_ROOT/Espruino"
ESPRUINO="${ESPRUINO:-$ESPRUINO_SRC/bin/espruino}"
OUTDIR="$HERE/.espruino-test/corpora"
CHUNK="${CHUNK:-2000}"
JOBS="${JOBS:-$(nproc 2>/dev/null || echo 2)}"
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
rm -f "$OUTDIR"/chunk_*.js "$OUTDIR"/chunk_*.out "$OUTDIR"/results.tsv

# ---- prepare the test logic (UTF-8 -> CP1251 -> \xNN escapes) ----
cp1251test="$OUTDIR/espruinoCorpora.cp1251.js"
escapedtest="$OUTDIR/espruinoCorpora.8bit.js"
python3 "$HERE/asciiIdentifiers.py" "$HERE/tests/espruinoCorpora.js" "$OUTDIR/espruinoCorpora.ascii.js" > /dev/null
iconv -f UTF-8 -t CP1251 "$OUTDIR/espruinoCorpora.ascii.js" > "$cp1251test"
python3 "$HERE/escape_nonsafe.py" "$cp1251test" "$escapedtest"

# ---- the letters (the 30 Cyrillic letters, runTests.js order) ----
LETTERS="а б в г д е ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я"

if [ $# -gt 0 ]; then
    LETTERS="$*"
fi

# ---- build the chunk files ----
joblist="$OUTDIR/joblist.txt"
: > "$joblist"
totalWordsAll=0
for letter in $LETTERS; do
    src="$DATA_DIR/nouns_$letter.json"
    [ -f "$src" ] || { echo "Missing: $src" >&2; exit 1; }
    dataraw="$OUTDIR/data_$letter.cp1251"
    iconv -f UTF-8 -t CP1251 "$src" > "$dataraw"
    count=$(python3 -c "
import json
d = json.load(open('$src', encoding='utf-8'))
print(sum(len(d[k]) for k in ['m', 'f', 'n', 'c', 'p']))
")
    totalWordsAll=$((totalWordsAll + count))
    nchunks=$(( (count + CHUNK - 1) / CHUNK ))
    [ "$nchunks" -eq 0 ] && nchunks=1
    for ((k = 0; k < nchunks; k++)); do
        off=$((k * CHUNK))
        chunkfile="$OUTDIR/chunk_${letter}_$k.js"
        {
            cat "$HERE/polyfills.js" "$HERE/testPolyfills.js" "$HERE/RN.js"
            printf 'var CORPORA_DATA = '
            cat "$dataraw"
            if [ "$UPPER" = "on" ]; then upval=1; else upval=0; fi
            printf ';\nvar CORPORA_FILE = "%s";\nvar CORPORA_OFFSET = %d;\nvar CORPORA_COUNT = %d;\nvar CORPORA_UPPER = %s;\n' "$letter" "$off" "$CHUNK" "$upval"
            cat "$escapedtest"
        } > "$chunkfile"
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
run_chunk() {
    chunkfile="$1"
    base="$(basename "$chunkfile" .js)"
    if "$ESPRUINO" "$chunkfile" > "$OUTDIR/$base.out" 2>&1; then
        grep '^CORPORA_RESULT ' "$OUTDIR/$base.out" >> "$OUTDIR/results.tsv" || {
            echo "FAIL: $base (no CORPORA_RESULT)" >&2
            exit 1
        }
    else
        echo "FAIL: $base" >&2
        tail -5 "$OUTDIR/$base.out" >&2
        exit 1
    fi
}
export -f run_chunk
export ESPRUINO OUTDIR
xargs_status=0
xargs -P "$JOBS" -I{} bash -c 'run_chunk "$@"' _ {} < "$joblist" || xargs_status=1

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

echo
echo "Per-chunk details: $OUTDIR/chunk_*.out"
[ "$xargs_status" -eq 0 ]
