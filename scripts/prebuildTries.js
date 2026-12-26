#!/usr/bin/env node
/**
 * prebuildTries.js - the build-time step that packs the reversed
 * suffix tries into LOUDS byte arrays (the LOUDS format of
 * Jacobson, 1989, doi:10.1109/SFCS.1989.63533).
 *
 * The sources listed in FILES keep readable
 * `createReversedTrie([...literals...])` calls. This script replaces
 * each of them with the pre-packed `new Uint8Array([...])` and writes
 * the result into the same directory with a leading underscore
 * (e.g. rules/common.js -> rules/_common.js); the other modules import
 * the underscored files. The generated files are git-ignored; the
 * originals are the editable source of truth.
 *
 * The packing itself is the run-time createReversedTrie() from
 * src/utils/trie.js (the single implementation of the format), so the
 * generated arrays and the test-time arrays are byte-identical.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createReversedTrie } from '../src/utils/trie.js';
import { BloomFilter } from '../src/utils/bloom.js';
import { calculateHash } from '../src/utils/hash.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'src');

// The modules whose createReversedTrie calls get packed. A file that
// contains a call with a non-literal argument must be rewritten to
// literals first (the generator handles literal arrays only).
const FILES = [
    'rules/common.js',
    'rules/decline1.js',
    'rules/declinePlural.js',
    'rules/names.js',
    'settings/declinePluralConfig.js',
    'settings/pluralizeConfig.js',
    'settings/prepositionalESuffixes.js',
    'settings/uForm.js',
    'settings/nameExceptions.js',
];

const CALL_RE = /createReversedTrie\s*\(/g;

/**
 * Find all `createReversedTrie([...])` calls with a literal array
 * argument. Returns [{ start, end, list }] - the range covers the whole
 * call including the parentheses. Throws on a non-literal argument.
 */
function findCalls(text) {
    const calls = [];

    while (true) {
        const m = CALL_RE.exec(text);

        if (!m) break;

        let i = m.index + m[0].length; // after the opening parenthesis

        while (i < text.length && /\s/.test(text[i])) i++;
        if (text[i] !== '[') {
            throw new Error('a non-literal createReversedTrie argument at offset ' + m.index);
        }

        i++; // after '['
        const list = [];
        let inString = false, quote = '', listStart = 0;

        while (true) {
            const ch = text[i];

            if (inString) {
                if (ch === '\\') { i += 2; continue; }
                if (ch === quote) {
                    list.push(text.slice(listStart, i));
                    inString = false;
                }
            } else {
                if (ch === '/' && text[i + 1] === '/') {
                    while (i < text.length && text[i] !== '\n') i++;
                    continue;
                }
                if (ch === "'" || ch === '"') {
                    inString = true;
                    quote = ch;
                    listStart = i + 1;
                } else if (ch === ']') {
                    i++;
                    break;
                } else if (!/\s/.test(ch) && ch !== ',') {
                    throw new Error('a non-literal element in the suffix array at offset ' + i);
                }
            }
            i++;
        }

        while (i < text.length && /\s/.test(text[i])) i++;

        // the optional ", true" exact-match flag
        let exact = false;
        if (text[i] === ',') {
            i++;
            while (i < text.length && /\s/.test(text[i])) i++;
            if (text.slice(i, i + 4) !== 'true') {
                throw new Error('expected "true" after the suffix array at offset ' + i);
            }
            i += 4;
            while (i < text.length && /\s/.test(text[i])) i++;
            exact = true;
        }

        if (text[i] !== ')') {
            throw new Error('expected ")" after the suffix array at offset ' + i);
        }
        i++; // after ')'

        calls.push({ start: m.index, end: i, list, exact });
        CALL_RE.lastIndex = i;
    }

    return calls;
}

let totalCalls = 0, totalBytes = 0;

for (const rel of FILES) {
    const srcPath = path.join(SRC, rel);
    const text = fs.readFileSync(srcPath, 'utf8');
    const calls = findCalls(text);

    let out = '';
    let pos = 0;

    for (const call of calls) {
        const trie = createReversedTrie(call.list, call.exact);
        const bytes = Array.from(trie)
            .map(b => '0x' + b.toString(16).padStart(2, '0'))
            .join(', ');
        const packed = 'new Uint8Array([' + bytes + '])';

        out += text.slice(pos, call.start) + packed;
        pos = call.end;
        totalBytes += call.end - call.start - packed.length;
    }
    out += text.slice(pos);

    // uForm.js: fill the precomputed Bloom filter from the word list
    // (the trie call above is the only call in that file), so the
    // packed module stays in sync when the list is edited.
    if (rel === 'settings/uForm.js' && calls.length === 1) {
        const filter = new BloomFilter();
        for (const w of calls[0].list) {
            filter.addInteger(calculateHash(w));
        }
        const placeholder = 'new Uint8ClampedArray([])';
        if (!out.includes(placeholder)) {
            throw new Error('uForm.js: the uFormBloom placeholder is missing');
        }
        out = out.replace(placeholder,
            'new Uint8ClampedArray([' + Array.from(filter._filter).join(', ') + '])');
    }

    const genName = '_' + path.basename(rel);
    const genPath = path.join(path.dirname(srcPath), genName);
    fs.writeFileSync(genPath, out);
    totalCalls += calls.length;
    console.log('packed %d trie(s): %s -> %s', calls.length, rel, genName);
}

console.log('done: %d trie(s), %d bytes of call text replaced', totalCalls, totalBytes);
