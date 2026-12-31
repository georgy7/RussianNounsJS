#!/usr/bin/env node
/**
 * formatHexArray.js - the post-build cosmetic step for the dist
 * builds (cjs, mjs, umd, es5).
 *
 * The blob chunk array (settings/_data.js, merged into every build
 * by scripts/prebuildTries.js) ends up on one line of about 14k
 * characters (terser keeps the array literal together), and lines of
 * that length make text editors sluggish (xed stutters on them). By
 * default this splits the array into one line per chunk (see the
 * HEX_CHUNK constant of the generator).
 *
 * The inserted line breaks shift the generated-line numbers for
 * everything after the blob line, so the source maps would no longer
 * be correct: after the splitting, the .map files are removed. To
 * keep them (for profiling/debugging in the browser, where they do
 * pay off), run the build with DEBUG=1 - the splitting is skipped
 * and the maps are left in place:
 *
 *     npm run build        # the release builds, no .map files
 *     DEBUG=1 npm run build  # debuggable builds with valid .map files
 *
 * In the release mode the "//# sourceMappingURL=..." comment at the
 * bottom of every build is removed too: it would point at a .map
 * file that no longer exists. (The RUSNOUNS.JS build, derived from
 * the ES5 bundle here, inherits both the splitting and the comment
 * removal.)
 *
 * It runs after rollup and before scripts/buildRusNouns.js, so
 * RUSNOUNS.JS (built from the ES5 bundle) inherits the formatting.
 * The Espruino build needs no treatment: its blob lives in the
 * Storage file, not in the script (and its .map is dropped by
 * scripts/buildForEspruino.sh anyway).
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

// DEBUG=1 keeps the array on one line (and the .map files, which
// stay valid then); anything else (unset, 0, ...) splits the array
// and removes the now-stale .map files.
const debug = process.env.DEBUG === '1';

for (const name of FILES) {
    const p = path.join(distDir, name);
    let text = fs.readFileSync(p, 'utf8');

    let best = null;
    for (const m of text.matchAll(HEX_ARRAY_RE)) {
        if (best === null || m[0].length > best[0].length) {
            best = m;
        }
    }
    if (best === null || best[0].length < 1000) {
        throw new Error(name + ': the hex chunk array is missing or too short');
    }

    if (debug) {
        console.log('DEBUG=1: kept ' + name
            + ' on one line (' + best[0].length + ' chars), the .map files stay');
        continue;
    }

    const chunks = best[1].match(/"[0-9a-f]+"/g);
    const reformed = '[' + chunks.join(',\n') + ']';

    // The "//# sourceMappingURL=..." comment at the bottom of the
    // build points at the .map file that the step below removes - a
    // dead reference, so it goes too. It is the last line of the
    // file, after the blob line, so stripping it does not shift the
    // offsets computed above.
    const sm = text.match(/\/\/# sourceMappingURL=[^\n]*\n?$/);

    if (sm) {
        text = text.slice(0, text.length - sm[0].length);
    }

    fs.writeFileSync(
        p,
        text.slice(0, best.index) + reformed + text.slice(best.index + best[0].length),
    );

    // The line breaks invalidate the source maps (the generated-line
    // numbers shift for everything past the blob line), so the maps
    // go; see the DEBUG=1 note in the header above.
    const map = p + '.map';
    if (fs.existsSync(map)) {
        fs.unlinkSync(map);
    }

    console.log('formatted ' + name + ': ' + chunks.length
        + ' chunks on separate lines (was ' + best[0].length + ' chars on one)'
        + (sm ? '; the sourceMappingURL comment removed' : ''));
}
