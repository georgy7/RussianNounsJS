#!/usr/bin/env python3
"""corporaPredecode.py — pre-decode one OpenCorpora letter file for the
Espruino corpora run (runEspruinoCorpora.sh).

The letter's nouns_<letter>.json is delta/incrementally encoded (the
"knowThyself" dictionary + per-form base strings). The Node suite
decodes it at test time; the Espruino run decodes it here, once per
letter, so the chunk files carry ready-to-use words and every chunk is
self-contained (no stateful decoding in the interpreter).

Output: one JSON file per chunk (chunk_<letter>_<k>.pre.json), a flat
array of {w, gm, g, c, p} objects in the virtual m+f+n+c+p word order
(words [k*CHUNK, (k+1)*CHUNK) of that order), UTF-8. `gm` is the
source array key ('m'/'f'/'n'/'c'/'p') and is the word's gender,
exactly like the Node run (which iterates the m/f/n/c/p arrays).

Usage: corporaPredecode.py <nouns_<letter>.json> <CHUNK> <outdir> <prefix> <ROWBASE>
       (writes outdir/prefix_0.pre.json ... prefix_<n-1>.pre.json,
       outdir/index_<prefix>.json - the letter's flat list of
       [normalized_word, row_number] pairs - and prints the letter's
       total word count)
"""
import json
import os
import sys


def extract_pair(code):
    if (code & 0b100) == 0:
        return [code >> 3, code & 0b11]
    return [code >> 7, ((code >> 1) & 0b111100) | (code & 0b11)]


def decode_letter(path):
    """Decode the whole letter into the flat virtual m+f+n+c+p sequence
    of {w, g, c, p} (a 1:1 port of testCore.js's knowThyself/Unpacker)."""
    d = json.load(open(path, encoding='utf-8'))
    known = []
    for v in d['dict']:
        if isinstance(v, str):
            known.append(v)
        else:
            p = extract_pair(v)
            known.append(known[-1][:len(known[-1]) - p[1]] + known[p[0]])

    # this order (m, f, n, c, p) must match runTests.js's genderMap:
    # the log row numbers are positions in the global m+f+n+c+p sequence
    items = []
    for key in ('m', 'f', 'n', 'c', 'p'):
        # one decoder state (the running base string) per gender array
        state = {'base': ''}

        def dec(val):
            p = extract_pair(val)
            state['base'] = state['base'][:len(state['base']) - p[1]] + known[p[0]]
            return state['base']

        for item in d[key]:
            forms = []
            for cv in item['cases']:
                if cv is None:
                    forms.append([])
                elif isinstance(cv, list):
                    forms.append([dec(v) for v in cv])
                else:
                    forms.append([dec(cv)])
            plural = []
            for cv in item['casesPlural']:
                if cv is None:
                    plural.append([])
                elif isinstance(cv, list):
                    plural.append([dec(v) for v in cv])
                else:
                    plural.append([dec(cv)])
            word = plural[0][0] if 'Pltm' in item['g'] and plural[0] else forms[0][0]
            # the gender comes from the array key (m/f/n/c/p), exactly
            # like the Node run (testCore iterates the m/f/n/c/p arrays)
            items.append({'w': word, 'gm': key, 'g': item['g'], 'c': forms, 'p': plural})
    return items


def norm_word(w):
    # exactly like the test's normLemma (lowercased, ё -> е); the corpus
    # words are already lowercase
    return w.replace('ё', 'е').replace('Ё', 'Е')


def main():
    if len(sys.argv) != 6:
        print(__doc__)
        sys.exit(1)
    src, chunk_size, outdir, prefix, rowbase = sys.argv[1], max(1, int(sys.argv[2])), sys.argv[3], sys.argv[4], int(sys.argv[5])
    items = decode_letter(src)
    n = (len(items) + chunk_size - 1) // chunk_size or 1
    for k in range(n):
        sel = items[k * chunk_size:(k + 1) * chunk_size]
        out = os.path.join(outdir, f'{prefix}_{k}.pre.json')
        with open(out, 'w', encoding='utf-8') as f:
            json.dump(sel, f, ensure_ascii=False, separators=(',', ':'))
    # the word -> row index for the whole letter (the log post-processor
    # uses it to recompute the row numbers of the log blocks, because
    # the interpreter may corrupt the numbers printed in the .out files)
    index = [[norm_word(it['w']), rowbase + i + 1] for i, it in enumerate(items)]
    with open(os.path.join(outdir, f'index_{prefix}.json'), 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, separators=(',', ':'))
    print(len(items))


if __name__ == '__main__':
    main()
