#!/bin/bash
# runEngines.sh — run the OpenCorpora noun suite (the same word-by-word
# logic as runTests.js / runEspruinoCorpora.sh) on a host JavaScript
# engine: Duktape (duk), QuickJS (qjs) or MuJS (mujs).
#
# Usage:
#   ./runEngines.sh <duk|qjs|mujs|all> [letter ...]
#
# Environment:
#   TIMEOUT   per-letter interpreter timeout in seconds (default 120)
#
# What it does:
#   1. pre-decodes each corpus letter once (corporaPredecode.py, cached
#      in .engine-test/) and builds one self-contained test file per
#      letter: [polyfills.js][dist/RussianNouns.es5.js]
#      [zaliznyakPrepositional.js][data][tests/engineCorpora.js]
#   2. runs the engine on each letter, collects the CORPORA_RESULT
#      counters and the per-form CORPORA_LOG lines
#   3. writes <engine>_all_errors.log / <engine>_frequent_errors.log /
#      <engine>_all_warnings.log / <engine>_frequent_warnings.log in
#      the webdemo root (the same format and sorting as the Node logs)
#   4. if the Node baseline (all_errors.log) exists, diffs the
#      error-word sets and reports PASS/FAIL
#
# The quick-check workflow for a new library version:
#   (library) npm run build
#   (webdemo) cp dist/RussianNouns.* js/dist/
#             node js/runTests.js --logs        # fresh baseline
#             ./js/runEngines.sh all           # this script

set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$HERE/.." && pwd)"
DATA_DIR="$REPO_ROOT/opencorpora-testing"
OUTDIR="$HERE/.engine-test"
TIMEOUT="${TIMEOUT:-120}"

STANDARD_LETTERS="а б в г д е ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я"

# ---- engine selection ----
ENGINE_ARG="${1:-}"
if [ -z "$ENGINE_ARG" ]; then
    echo "Usage: $0 <duk|qjs|mujs|all> [letter ...]" >&2
    exit 2
fi
shift || true
LETTERS=("$@")
if [ "${#LETTERS[@]}" -eq 0 ]; then
    LETTERS=($STANDARD_LETTERS)
fi

get_bin() {
    case "$1" in
        duk) echo duk ;;
        qjs) echo qjs ;;
        mujs) echo mujs ;;
        *) echo "" ;;
    esac
}

ENGINE_LIST=()
if [ "$ENGINE_ARG" = "all" ]; then
    for e in duk qjs mujs; do ENGINE_LIST+=("$e"); done
else
    if [ -z "$(get_bin "$ENGINE_ARG")" ]; then
        echo "Unknown engine: $ENGINE_ARG (expected duk|qjs|mujs|all)" >&2
        exit 2
    fi
    ENGINE_LIST=("$ENGINE_ARG")
fi
for e in "${ENGINE_LIST[@]}"; do
    if ! command -v "$(get_bin "$e")" > /dev/null; then
        echo "ERROR: interpreter '$e' not found in PATH" >&2
        exit 2
    fi
done

# ---- word counts per letter + row bases (same scheme as the Node run) ----
declare -A letterCount rowbase_of_letter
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
TOTAL_WORDS_ALL=$rowbase
TOTAL_LETTERS=$(echo $STANDARD_LETTERS | wc -w)

mkdir -p "$OUTDIR"

# ---- build one test file per letter (cached by mtime) ----
build_letter() {
    local letter="$1"
    local src="$DATA_DIR/nouns_$letter.json"
    local pre="$OUTDIR/letter_${letter}_0.pre.json"
    # cache the pre-decode: rebuild only if the corpus file changed
    # (hard signs ъ/ь have zero words: skip the pre-decode)
    local count=${letterCount[$letter]}
    if [ "$count" -eq 0 ]; then
        echo '[]' > "$pre"
    elif [ ! -f "$pre" ] || [ "$src" -nt "$pre" ]; then
        python3 "$HERE/corporaPredecode.py" "$src" "$count" "$OUTDIR" "letter_${letter}" "${rowbase_of_letter[$letter]}" > /dev/null
    fi
    local file="$OUTDIR/letter_${letter}.js"

    if [ ! -f "$HERE/dist/RussianNouns.es5.js" ]; then
        echo "Could not find RussianNouns.es5.js"
        exit 1
    fi

    # rebuild if any input is newer
    local inputs="$HERE/polyfills.js $HERE/dist/RussianNouns.es5.js \
$HERE/zaliznyakPrepositional.js $HERE/mostFrequent.json \
$HERE/tests/engineCorpora.js $HERE/buildEngineLetter.py $pre"
    local newest=$file
    for f in $inputs; do
        if [ "$f" -nt "$newest" ]; then newest=$f; fi
    done
    if [ "$newest" = "$file" ]; then
        return 0
    fi
    python3 "$HERE/buildEngineLetter.py" "$HERE" "$letter" \
        "${rowbase_of_letter[$letter]}" "$OUTDIR" > /dev/null
}

# ---- run one engine over the letters ----
run_engine() {
    local engine="$1"
    local bin
    bin=$(get_bin "$engine")
    local edir="$OUTDIR/$engine"
    mkdir -p "$edir"
    : > "$edir/results.tsv"
    echo
    echo "== $engine =="
    local missing=0
    for letter in "${LETTERS[@]}"; do
        local count=${letterCount[$letter]}
        build_letter "$letter"
        local file="$OUTDIR/letter_${letter}.js"
        local out="$edir/letter_${letter}.out"
        timeout "$TIMEOUT" "$bin" "$file" > "$out" 2>&1
        if grep '^CORPORA_RESULT ' "$out" >> "$edir/results.tsv"; then
            printf '  letter %s: %s words - OK\n' "$letter" "$count"
        else
            printf '  letter %s: %s words - FAIL (no CORPORA_RESULT)\n' "$letter" "$count" >&2
            tail -c 400 "$out" >&2
            missing=$((missing + 1))
        fi
    done
    aggregate "$engine" "$edir/results.tsv" "$missing"
    postprocess "$engine" "$edir"
    compare_baseline "$engine" "$missing" "${#LETTERS[@]}" "$TOTAL_LETTERS"
}

# ---- stats aggregation (the same counters and format as the other
#      two runners) ----
aggregate() {
    local engine="$1" results="$2" missing="$3"
    python3 - "$results" "$TOTAL_WORDS_ALL" "$missing" <<'EOF'
import sys

results_path, total_words_all, missing = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rows = []
for line in open(results_path, encoding='utf-8'):
    p = line.split()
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
}

# ---- per-form logs (the same format and sorting as the Node logs) ----
postprocess() {
    local engine="$1" edir="$2"
    python3 - "$edir" "$REPO_ROOT" "$engine" <<'EOF'
import sys
import os
import glob
import re

outdir, root, engine = sys.argv[1], sys.argv[2], sys.argv[3]

blocks = {}  # row -> {'header', 'E', 'W'}
for path in sorted(glob.glob(os.path.join(outdir, 'letter_*.out'))):
    for line in open(path, encoding='utf-8'):
        if not line.startswith('CORPORA_LOG '):
            continue
        parts = line.rstrip('\n').split(' ', 2)
        try:
            row = int(parts[1])
        except (ValueError, IndexError):
            continue
        block = (parts[2] if len(parts) > 2 else '').replace('\\n', '\n')
        blines = [l for l in block.split('\n') if l.strip()]
        if not blines:
            continue
        m = re.match(r'^(\S+) \| #(\d+) \| (.*)$', blines[0])
        if not m:
            continue
        word, row, tail = m.group(1), int(m.group(2)), m.group(3)
        e_forms, w_forms = [], []
        for fl in blines[1:]:
            if fl.endswith(' [E]'):
                e_forms.append(fl[:-4])
            elif fl.endswith(' [W]'):
                w_forms.append(fl[:-4])
        # these engines do not corrupt the printed row numbers, so the
        # header row is trusted as is (duplicates keep the first block)
        if row not in blocks:
            blocks[row] = {'header': f'{word} | #{row} | ' + tail,
                           'E': e_forms, 'W': w_forms}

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
    path = os.path.join(root, name)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(''.join(parts))
    print(f"{label}: {path} ({len(parts)} слов)")

write(f'{engine}_all_errors.log', 'Все ошибки', lambda b: b['E'] or None)
write(f'{engine}_frequent_errors.log', 'Частотные ошибки',
      lambda b: b['E'] or None, frequent=True)
write(f'{engine}_all_warnings.log', 'Все предупреждения', lambda b: b['W'] or None)
write(f'{engine}_frequent_warnings.log', 'Частотные предупреждения',
      lambda b: b['W'] or None, frequent=True)
EOF
}

# ---- diff against the Node baseline (all_errors.log) ----
compare_baseline() {
    local engine="$1" missing="$2" nletters="$3" ntotal="$4"
    local baseline="$REPO_ROOT/all_errors.log"
    local distfile="$HERE/dist/RussianNouns.es5.js"
    if [ ! -f "$baseline" ]; then
        echo "baseline comparison: SKIPPED (no $baseline; run 'node js/runTests.js --logs' first)"
        [ "$missing" -gt 0 ] && { echo "RESULT: FAIL ($missing letter(s) have no CORPORA_RESULT)" >&2; return 1; }
        return 0
    fi
    local stale=0
    if [ "$distfile" -nt "$baseline" ]; then
        stale=1
    fi
    local verdict
    local mode
    if [ "$nletters" -eq "$ntotal" ]; then mode=full; else mode=subset; fi
    verdict=$(python3 - "$REPO_ROOT" "$engine" "$mode" <<'EOF'
import sys
import re

root, engine, mode = sys.argv[1], sys.argv[2], sys.argv[3]

def blocks(path):
    txt = open(path, encoding='utf-8').read()
    out = {}
    for b in re.split(r'\n\n+', txt):
        ls = [l for l in b.strip().split('\n') if l.strip()]
        if ls:
            out[ls[0].split(' | ')[0]] = ls
    return out

node = blocks(f'{root}/all_errors.log')
eng = blocks(f'{root}/{engine}_all_errors.log')
nw, ew = set(node), set(eng)
only_node = sorted(nw - ew)
only_eng = sorted(ew - nw)

def norm(bs):
    return [re.sub(r'\| #\d+ \|', '| #ROW |', l)[:-4] if l.endswith(' [E]')
            else re.sub(r'\| #\d+ \|', '| #ROW |', l) for l in bs]

diff_words = [w for w in sorted(nw & ew) if norm(node[w]) != norm(eng[w])]

print(f"baseline comparison: Node {len(nw)} / {engine} {len(ew)} error words; "
      f"only in Node: {len(only_node)}, only in {engine}: {len(only_eng)}, "
      f"common with different blocks: {len(diff_words)}")
if only_node:
    print('  only in Node:', ' '.join(only_node[:12]) + (' ...' if len(only_node) > 12 else ''))
if only_eng:
    print(f'  only in {engine}:', ' '.join(only_eng[:12]) + (' ...' if len(only_eng) > 12 else ''))
if diff_words:
    print('  block differences:', ' '.join(diff_words[:12]))
# a full run must match the baseline word-for-word; a partial run is
# checked for subset consistency (every run word present in the
# baseline with an identical block)
if mode == 'full':
    ok = not only_node and not only_eng and not diff_words
else:
    ok = not only_eng and not diff_words
if ok:
    print('MATCH')
else:
    print('DIFFER')
EOF
)
    echo "$verdict"
    local verdict_last
    verdict_last=$(printf '%s\n' "$verdict" | tail -n 1)
    if [ "$missing" -gt 0 ]; then
        echo "RESULT: FAIL ($missing letter(s) have no CORPORA_RESULT)" >&2
        return 1
    fi
    if [ "$verdict_last" != "MATCH" ]; then
        if [ "$stale" -eq 1 ]; then
            echo "RESULT: FAIL (the baseline all_errors.log is OLDER than js/dist and the word sets differ - regenerate the baseline with 'node js/runTests.js --logs')" >&2
        else
            echo "RESULT: FAIL (error word sets differ from the Node baseline)" >&2
        fi
        return 1
    fi
    if [ "$mode" = "subset" ]; then
        echo "RESULT: PASS ($engine matches the Node baseline on the $nletters run letter(s))"
    else
        echo "RESULT: PASS ($engine matches the Node baseline)"
    fi
    return 0
}

# ---- go ----
rc=0
for engine in "${ENGINE_LIST[@]}"; do
    run_engine "$engine" || rc=1
done
echo
echo "Per-letter details: $OUTDIR/<engine>/letter_*.out"
exit $rc
