#!/bin/bash
#
# runPetrovichRef.sh — run the OFFICIAL pytrovich evaluation
# (https://github.com/petrovich/pytrovich) on the same petrovich-eval
# data, so that its numbers can be compared side by side with
# `node js/runPetrovichTests.js`.
#
# The clone, the virtualenv and the errors output are kept in a cache
# directory (default: ~/.cache/petrovich-ref), outside this repository.
#
# Usage:
#   js/runPetrovichRef.sh                 # full eval, all three name parts
#   PETROVICH_REF_CACHE=/tmp/pr js/runPetrovichRef.sh
#
set -e

CACHE="${PETROVICH_REF_CACHE:-$HOME/.cache/petrovich-ref}"
REPO="$CACHE/pytrovich"
VENV="$CACHE/venv"

mkdir -p "$CACHE"

if [ ! -d "$REPO/.git" ]; then
    git clone https://github.com/petrovich/pytrovich.git "$REPO"
fi
cd "$REPO"
git pull --ff-only || true
git submodule update --init --recursive

if [ ! -x "$VENV/bin/pip" ]; then
    python3 -m venv "$VENV" 2>/dev/null || rm -rf "$VENV"
fi

if [ -x "$VENV/bin/pip" ]; then
    # A virtualenv: install the package from the same revision as the
    # eval script and the baselines (not from PyPI: the PyPI release
    # may lag the repo).
    "$VENV/bin/pip" install -q --upgrade pip
    "$VENV/bin/pip" install -q --no-deps "$REPO"
    PY="$VENV/bin/python"
else
    # No working venv (e.g. Debian/Ubuntu without the python3-venv
    # package). pytrovich has no runtime dependencies, so a user-site
    # install is harmless: it only adds ~/.local/lib/.../pytrovich.
    echo "Note: venv is not available, falling back to `pip install --user`."
    pip install -q --user --break-system-packages --no-deps "$REPO"
    PY=python3
fi

echo
echo "=== pytrovich inflection accuracy (their script, their numbers) ==="
"$PY" scripts/evaluate.py rules --errors "$CACHE/errors.tsv"
echo
echo "Errors TSV:  $CACHE/errors.tsv"
echo "Baseline:    $REPO/eval-baseline.rules.json  (published reference numbers)"
