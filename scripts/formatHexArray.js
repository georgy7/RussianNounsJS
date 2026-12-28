#!/usr/bin/env node
/**
 * formatHexArray.js - the post-build cosmetic step: the hex chunk
 * array (settings/_data.js, merged into every build by
 * scripts/prebuildTries.js) ends up on one line of about 14k
 * characters (terser keeps the array literal together), and lines of
 * that length make text editors sluggish. This splits the array into
 * one line per chunk (512 chars, see the HEX_CHUNK constant of the
 * generator).
 *
 * It runs after rollup and before scripts/buildRusNouns.js, so
 * RUSNOUNS.JS (built from the ES5 bundle) inherits the formatting.
 * The Espruino build needs no treatment: its blob lives in the
 * Storage file, not in the script.
 *
 * Note: the .map files are left as terser emitted them; the inserted
 * line breaks shift the generated-line numbers for the (dev-only)
 * source mappings of everything after the blob line.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(HERE, '..', 'dist');
const FILES = [
    'RussianNouns.cjs',
    'RussianNouns.mjs',
    'RussianNouns.umd.js',
    'RussianNouns.es5.js',
];

// An array literal whose every element is a lowercase hex string
// (the blob chunk array; the largest match of this shape in a build
// is the one we are looking for).
const HEX_ARRAY_RE = /\[((?:"[0-9a-f]+"[,]\s*)*"[0-9a-f]+")\]/g;

for (const name of FILES) {
    const p = path.join(distDir, name);
    const text = fs.readFileSync(p, 'utf8');

    let best = null;
    for (const m of text.matchAll(HEX_ARRAY_RE)) {
        if (best === null || m[0].length > best[0].length) {
            best = m;
        }
    }
    if (best === null || best[0].length < 1000) {
        throw new Error(name + ': the hex chunk array is missing or too short');
    }

    const chunks = best[1].match(/"[0-9a-f]+"/g);
    const reformed = '[' + chunks.join(',\n') + ']';
    fs.writeFileSync(
        p,
        text.slice(0, best.index) + reformed + text.slice(best.index + best[0].length),
    );
    console.log('formatted ' + name + ': ' + chunks.length
        + ' chunks on separate lines (was ' + best[0].length + ' chars on one)');
}
