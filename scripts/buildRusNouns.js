#!/usr/bin/env node
/**
 * buildRusNouns.js - creates dist/RUSNOUNS.JS, the MS-DOS build
 * (the 8.3 uppercase name is meant to be read as "this is a file
 * for MS-DOS").
 *
 * It is the plain ES5 bundle with the polyfills prepended (the same
 * polyfills.js that the other embedded-engine harnesses use), the
 * dangling source-map comment removed, and the exports line appended
 * for the jSH interpreter (webdemo js/dos): jSH's Include() runs the
 * file in the shared scope, and the demo harness reads the library
 * through exports.
 *
 * Run by the "build" script (after rollup), so it tracks the latest
 * ES5 build.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(HERE, '..', 'dist');
const es5Path = path.join(distDir, 'RussianNouns.es5.js');
const polyfillsPath = path.join(HERE, '..', 'polyfills.js');
const outPath = path.join(distDir, 'RUSNOUNS.JS');

const es5 = fs.readFileSync(es5Path, 'utf8');
const polyfills = fs.readFileSync(polyfillsPath, 'utf8');

// The .map is a dev artifact; on MS-DOS the dangling reference is
// worse than useless.
const body = es5.replace(/\n?\/\/# sourceMappingURL=[^\n]*\n?$/, '');

const out = polyfills.replace(/\n$/, '')
    + '\n'
    + (body.endsWith('\n') ? body : body + '\n')
    + 'exports.RussianNouns = RussianNouns;\n';

fs.writeFileSync(outPath, out);
console.log('created ' + path.relative(process.cwd(), outPath)
    + ' (' + Buffer.byteLength(out) + ' bytes)');
