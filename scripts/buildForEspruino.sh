#!/bin/bash
set -e

HERE="$(cd "$(dirname "$0")" && pwd)"

# --------

npm exec rollup -- -c --environment TARGET:espruino

FILE="dist/RussianNouns.espruino.js"

# Windows-1251 хороша тем, что в ней буквы русского алфавита идут
# в том же порядке, как в Юникоде, за исключением буквы Ё.

rm "$FILE.map"

iconv -f UTF-8 -t CP1251 -o "$FILE.tmp" "$FILE"
rm "$FILE"

"$HERE/escape_nonsafe.py" "$FILE.tmp" "$FILE"
rm "$FILE.tmp"

# The map file is removed (the 8-bit conversion makes the mapping
# useless), so the dangling source-map comment goes with it.
sed -i '/sourceMappingURL/d' "$FILE"

echo '(typeof module !== "undefined") && (module.exports = RussianNouns);' >> "$FILE"

echo "DONE"
