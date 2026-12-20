#!/usr/bin/env python3
"""Build one self-contained engine test file for a corpus letter.

Layout (all parts concatenated):
    [polyfills.js]
    [dist/RussianNouns.es5.js]
    [zaliznyakPrepositional.js]
    [data: CORPORA_PRE / CORPORA_FREQ / CORPORA_FILE /
     CORPORA_OFFSET / CORPORA_ROWBASE]
    [tests/engineCorpora.js]

The pre-decoded letter data is split into IIFE-wrapped array chunks
(~1500 words each) for two reasons:
  * Duktape's compiler accepts at most ~65536 constants per function
    ("RangeError: const limit"); the biggest letter (а, 16827 words,
    ~220k constants) does not fit in one array literal;
  * MuJS's compiler overflows a 16-bit jump offset when the top-level
    bytecode exceeds 32KB ("jump address integer overflow"); wrapping
    the data in functions keeps the top-level code small.
The IIFE wrappers are plain ES5 and are harmless for the other engines.
"""
import json
import sys

HERE = sys.argv[1]      # the webdemo js/ directory
letter = sys.argv[2]
rowbase = int(sys.argv[3])
outdir = sys.argv[4]

PRE_CHUNK = 1500
FREQ_CHUNK = 5000


def iife_concat(name, items, chunk):
    parts = []
    for k in range(0, len(items), chunk):
        parts.append('(function () { return %s; })()'
                     % json.dumps(items[k:k + chunk], ensure_ascii=False,
                                  separators=(',', ':')))
    if len(parts) == 1:
        return 'var %s = %s;' % (name, parts[0])
    return 'var %s = [].concat(\n%s\n);' % (
        name, ',\n'.join('    ' + p for p in parts))


pre = json.load(open(outdir + '/letter_%s_0.pre.json' % letter,
                     encoding='utf-8'))
freq = json.load(open(HERE + '/mostFrequent.json', encoding='utf-8'))

with open(outdir + '/letter_%s.js' % letter, 'w', encoding='utf-8') as out:
    for f in ['polyfills.js', 'dist/RussianNouns.es5.js',
              'zaliznyakPrepositional.js']:
        out.write(open(HERE + '/' + f, encoding='utf-8').read())
    out.write(iife_concat('CORPORA_PRE', pre, PRE_CHUNK))
    out.write('\n')
    out.write(iife_concat('CORPORA_FREQ', freq, FREQ_CHUNK))
    out.write('\n')
    out.write('var CORPORA_FILE = "%s";\n' % letter)
    out.write('var CORPORA_OFFSET = 0;\n')
    out.write('var CORPORA_ROWBASE = %d;\n' % rowbase)
    out.write(open(HERE + '/tests/engineCorpora.js', encoding='utf-8').read())
print('built letter_%s.js (%d words)' % (letter, len(pre)))
