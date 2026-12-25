#!/usr/bin/env python3
"""Micro-benchmark for the library build (run from the repo root).

Usage:
    python3 bench.py          # the dist/ must be built (npm run build)

What it reports:
  1. the sizes of the dist/RussianNouns.mjs and dist/RussianNouns.es5.js
     builds, raw and gzipped (gzip's default compression level);
  2. the process startup times of the four engines (node, duk, qjs,
     mujs) in two variants:
       bare      - the engine runs a hello-world script;
       with lib  - the engine loads the library build, creates
                   `new Engine()` and prints a declined word;
     the "library init" column is the paired difference (with-lib
     minus bare measured in the same round), i.e. the cost of parsing
     and initialising the library without the interpreter startup
     overhead.

Method (the usual micro-benchmark hygiene):
  - 10 warm-up rounds before measuring: the FS page cache is hot for
    the binaries, the harness files and the dist build;
  - 25 measured rounds; within a round the two variants of one engine
    run back to back, and the engine rotation order changes per round,
    so systematic drift (CPU frequency, other load) cancels out in
    the paired difference;
  - the median is reported (robust to spikes); the +/- is half the
    interquartile range of the 25 runs - a sense of the noise;
  - the embedded engines (duk, qjs, mujs) run the ES5 build with the
    minimal ES5 polyfill (polyfills.js next to this script), not
    core-js; node runs the mjs build as is (it needs no polyfills).

Times are wall-clock milliseconds measured around fork+exec; the
Python-side overhead is identical for both variants and cancels in
the difference. For the cleanest numbers avoid heavy other workloads.
"""
import gzip
import os
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(HERE, 'dist')
MJS = os.path.join(DIST, 'RussianNouns.mjs')
ES5 = os.path.join(DIST, 'RussianNouns.es5.js')
POLYFILLS = os.path.join(HERE, 'polyfills.js')

WARMUP_ROUNDS = 10
MEASURED_ROUNDS = 25

# (name, executable, harness file suffix)
ENGINES = [
    ('node', 'node', '.mjs'),
    ('duk', 'duk', '.js'),
    ('qjs', 'qjs', '.js'),
    ('mujs', 'mujs', '.js'),
]

# portable "print": duk / mujs / qjs have print(), node has console.log
OUT_STMT = ("var _out = (typeof print === 'function') "
            "? function (s) { print(s); }"
            ": function (s) { console.log(s); };")

BARE_JS = OUT_STMT + "\n_out('hello');\n"


def lib_js_es5():
    poly = open(POLYFILLS, encoding='utf-8').read()
    lib = open(ES5, encoding='utf-8').read()
    return (OUT_STMT + "\n" + poly + "\n" + lib +
            "\nvar engine = new RussianNouns.Engine();\n" +
            "var forms = engine.decline(RussianNouns.createLemma("
            "{text: 'кот', gender: RussianNouns.Gender.MASCULINE}), 3);\n" +
            "_out('lib ok ' + (forms && forms.length ? forms[0] : '?'));\n")


def lib_js_node():
    from urllib.parse import quote
    url = 'file://' + quote(MJS)
    return ("import { Engine, createLemma, Gender } from '%s';\n" % url +
            "const engine = new Engine();\n" +
            "const forms = engine.decline(createLemma("
            "{text: 'кот', gender: Gender.MASCULINE}), 3);\n" +
            "console.log('lib ok ' + (forms && forms.length ? forms[0] : '?'));\n")


def sizes_line(path):
    data = open(path, 'rb').read()
    # gzip's default compression level is 6
    return len(data), len(gzip.compress(data, compresslevel=6))


def run(cmd, path):
    t0 = time.perf_counter()
    try:
        r = subprocess.run(cmd, stdin=subprocess.DEVNULL,
                           stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                           timeout=60)
    except subprocess.TimeoutExpired:
        r = None
    dt = time.perf_counter() - t0
    if r is None or r.returncode != 0:
        err = (r.stderr or b'').decode('utf-8', 'replace')[:300]
        raise RuntimeError('engine failed: %s (%s)\n%s' % (path, cmd, err))
    return dt * 1000.0  # ms


def main():
    for f in (MJS, ES5):
        if not os.path.isfile(f):
            sys.exit('missing %s - run `npm run build` first' % f)

    missing = [name for name, exe, _ in ENGINES if not shutil.which(exe)]
    if missing:
        sys.exit('missing engine(s): %s' % ', '.join(missing))

    # ---- 1. build sizes ----
    raw_mjs, gz_mjs = sizes_line(MJS)
    raw_es5, gz_es5 = sizes_line(ES5)
    print('Build sizes (bytes):')
    print('  RussianNouns.mjs     raw=%-7d gzip=%-7d' % (raw_mjs, gz_mjs))
    print('  RussianNouns.es5.js  raw=%-7d gzip=%-7d' % (raw_es5, gz_es5))
    print()

    # ---- 2. startup times ----
    with tempfile.TemporaryDirectory(prefix='rnjs-bench-') as tmp:
        cmds = {}
        for name, exe, suffix in ENGINES:
            bare = os.path.join(tmp, 'bare' + suffix)
            open(bare, 'w', encoding='utf-8').write(BARE_JS)
            lib = os.path.join(tmp, 'lib' + suffix)
            if name == 'node':
                open(lib, 'w', encoding='utf-8').write(lib_js_node())
            else:
                open(lib, 'w', encoding='utf-8').write(lib_js_es5())
            cmds[name] = ([exe, bare], [exe, lib])

        def round_of(round_no):
            # rotate the engine order so that no engine is always first
            n = len(ENGINES)
            for i in range(n):
                name, exe, suffix = ENGINES[(i + round_no) % n]
                tb = run(cmds[name][0], name + '/bare')
                tl = run(cmds[name][1], name + '/lib')
                yield name, tb, tl

        # warm-up: heat the FS cache (binaries, harness, dist)
        for r in range(WARMUP_ROUNDS):
            for _ in round_of(r):
                pass

        bare_times = {name: [] for name, _, _ in ENGINES}
        lib_times = {name: [] for name, _, _ in ENGINES}
        diff_times = {name: [] for name, _, _ in ENGINES}
        for r in range(MEASURED_ROUNDS):
            for name, tb, tl in round_of(r):
                bare_times[name].append(tb)
                lib_times[name].append(tl)
                diff_times[name].append(tl - tb)

    def cell(values):
        med = statistics.median(values)
        spread = (statistics.quantiles(values, n=4)[1] -
                  statistics.quantiles(values, n=4)[0]) / 2
        return '%8.2f (±%.2f)' % (med, spread)

    print('Startup (ms; median of %d runs after %d warm-up rounds; '
          '+/- half the IQR):' % (MEASURED_ROUNDS, WARMUP_ROUNDS))
    print('  %-8s  %-22s  %-22s  %s' % ('engine', 'bare start',
                                        'with library', 'library init'))
    for name, _, _ in ENGINES:
        print('  %-8s  %-22s  %-22s  %s' % (
            name, cell(bare_times[name]), cell(lib_times[name]),
            cell(diff_times[name])))


if __name__ == '__main__':
    main()
