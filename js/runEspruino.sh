#!/bin/bash
set -e

# Automated Espruino test run for the RussianNounsJS library.
#
# What it does:
#   1. Builds the 8-bit RN.js (CP1251 + \xNN escapes + polyfills)
#      via prepareForEspruino.sh -- the same artifact that is
#      loaded into Storage on Bangle.js;
#   2. Converts each tests/espruino*.js and testAPI.js (UTF-8,
#      Cyrillic only in string literals; Cyrillic identifiers are
#      renamed to ASCII) to the same 8-bit form;
#   3. Concatenates [polyfills.js][testPolyfills.js][RN.js][test]
#      and runs the result with the native Espruino interpreter
#      (Espruino built for Linux, `make BOARD=LINUX`) -- the same
#      interpreter core that runs on Bangle.js 2.
#
# Test file contract:
#   - the combined file is evaluated as one top-level program, so
#     the library is available as the global `RussianNouns`;
#   - set `result` to true/false (works with `espruino --test`) and
#     throw on failure (works with plain `espruino file.js`, whose
#     exit code is non-zero on an uncaught exception).
#
# The interpreter binary is looked up in this order:
#   1. $ESPRUINO (environment variable, full path);
#   2. Espruino/bin/espruino -- built on first use from the Espruino
#      git submodule at the repository root (checked out and built
#      automatically if needed; requires gcc, make, python3 and the
#      SDL2 development package).

HERE="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$HERE/.." && pwd)"
ESPRUINO_SRC="$REPO_ROOT/Espruino"
ESPRUINO="${ESPRUINO:-$ESPRUINO_SRC/bin/espruino}"
OUTDIR="$HERE/.espruino-test"

# Check out the Espruino submodule and build the interpreter on
# first use (the build takes a couple of minutes).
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
    echo "       (is the build toolchain installed: gcc, make, python3, SDL2?)" >&2
    exit 1
fi

# Rebuild RN.js from the current dist.
( cd "$HERE" && bash prepareForEspruino.sh > /dev/null )

mkdir -p "$OUTDIR"
passed=0
failed=0

# Test sources: the dedicated Espruino tests plus the main API test
# (testAPI.js shares this file with the Node.js/Duktape runs in
# check.sh; the `process` shim at its top makes it portable).
# espruinoCorpora.js is NOT a standalone test: it is the template used
# by runEspruinoCorpora.sh (the corpus JSON is inlined before it), so it
# needs CORPORA_DATA and is excluded here.
SOURCES=()
for src in "$HERE"/tests/espruino*.js "$HERE"/testAPI.js; do
    [ "$(basename "$src")" = "espruinoCorpora.js" ] && continue
    SOURCES+=("$src")
done

for src in "${SOURCES[@]}"; do
    base="$(basename "$src" .js)"
    # Cyrillic -> CP1251 -> \xNN escapes (ASCII-only output).
    cp1251="$OUTDIR/$base.cp1251.js"
    escaped="$OUTDIR/$base.8bit.js"
    combined="$OUTDIR/$base.combined.js"

    # Greek letters (used in test words) have no CP1251 equivalents;
    # swap them for other high-range characters that exercise the same
    # code path ("word with a non-Cyrillic fragment").
    utf8fixed="$OUTDIR/$base.utf8.js"
    LC_ALL=C sed 's/\xce\xbb/\xc2\xab/g; s/\xce\xb1/\xc2\xbb/g' "$src" > "$utf8fixed"

    # Cyrillic identifiers (test variable names) would become \xNN
    # escapes outside string literals, which is a syntax error; rename
    # them to short ASCII names (string literals are left as is).
    asciijs="$OUTDIR/$base.ascii.js"
    python3 "$HERE/asciiIdentifiers.py" "$utf8fixed" "$asciijs" > /dev/null

    if ! iconv -f UTF-8 -t CP1251 "$asciijs" > "$cp1251" 2> "$OUTDIR/$base.iconv.err"; then
        echo "FAIL: $base (conversion: $(cat "$OUTDIR/$base.iconv.err"))"
        failed=$((failed + 1))
        continue
    fi
    python3 "$HERE/escape_nonsafe.py" "$cp1251" "$escaped"

    cat "$HERE/polyfills.js" "$HERE/testPolyfills.js" "$HERE/RN.js" "$escaped" > "$combined"

    echo "--- $base"
    if "$ESPRUINO" "$combined" > "$OUTDIR/$base.out" 2>&1; then
        grep -v '^\s*$' "$OUTDIR/$base.out" | tail -5
        echo "PASS: $base"
        passed=$((passed + 1))
    else
        echo "FAIL: $base"
        tail -20 "$OUTDIR/$base.out"
        failed=$((failed + 1))
    fi
done

echo
echo "Espruino: $passed passed, $failed failed."
[ "$failed" -eq 0 ]
