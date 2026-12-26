// A set of word endings (suffixes) is stored as a REVERSED trie packed
// with the LOUDS encoding (level-order unary degree sequence, after
// G. Jacobson, "Space-efficient static trees and graphs", FOCS 1989).
// "Reversed" means the root holds the last letters of the suffixes, so
// a word is matched from its last letter backwards.
//
// The packed layout (a single byte array):
//
//   offset    size       meaning
//   ------    ----       -------
//   0         2          N, the node count (the virtual root counts as
//                        a node), little-endian
//   2         nbytes     the LOUDS bit vector, padded with trailing 0
//                        bits; nbytes = (2N - 1 + 7) / 8
//   2+nbytes  N - 1      the letter table: one byte per non-root node in
//                        node (BFS) order, (letter code << 1) | terminal
//
// The vector is packed LSB-first; each node contributes `degree` 1-bits
// followed by one 0-bit. Node 0 is the implied virtual root, so the
// vector is exactly 2N - 1 bits long and the j-th 1-bit (0-based) is
// the edge that leads to node j + 1. A node's children form a
// contiguous run of node numbers, but the run does not in general
// start right after the node itself (in BFS order the siblings of
// earlier nodes may sit in between), so the lookup tracks the running
// rank1 (the number of 1-bits seen so far) along with the segment
// bounds.
//
// Letter codes: 0..31 - the alphabet letters in the `letterMask` order
// (а-я, i.e. `charCode - LOWERCASE_A`), 32 - ё, 33 - hyphen. The
// children of a node are stored in ascending code order, so the lookup
// can stop early once the codes exceed the one looked up. The
// terminal bit is set when a suffix ends exactly at the node (a
// terminal is always a leaf: if a shorter suffix ends at a node, the
// longer suffixes below it are never needed, so they are pruned).
//
// createReversedTrie() builds the packed array at run time (the test
// path uses it). The shipped bundle contains pre-packed arrays instead:
// scripts/prebuildTries.js inlines the same byte sequences into the
// generated sources at build time, so no tree is constructed on load.

import { LOWERCASE_A, LOWERCASE_YO, UNICODE } from "../utils/alphabet.js";

const HYPHEN = 0x2D;

// A charCode -> letter code (0..33) table for the fast path; 0xFF
// marks the letters outside the set. Unicode charCodes go up to
// 0x0451 (ё), CP1251 up to 0xFF, so the table covers both encodings.
const _codeTable = new Uint8Array(UNICODE ? 0x0452 : 0x100);
{
    // a loop instead of fill(): Duktape's Uint8Array has no .fill
    for (let i = 0; i < _codeTable.length; i++) {
        _codeTable[i] = 0xFF;
    }

    for (let d = 0; d <= 31; d++) {
        _codeTable[LOWERCASE_A + d] = d;
    }
    _codeTable[LOWERCASE_YO] = 32;
    _codeTable[HYPHEN] = 33;
}

// Map a lower-case letter charCode to its 0..33 letter code, or -1
// (used by the builder and the tests; the lookup uses _codeTable).
function letterCode(code) {
    if (code < _codeTable.length) {
        const c = _codeTable[code];

        if (c !== 0xFF) return c;
    }
    return -1;
}

/**
 * Build a packed reversed suffix trie from a list of lower-case suffix
 * strings (see the file header for the layout).
 *
 * @param {Array<string>} suffixList
 * @returns {Uint8Array} The packed tree.
 */
export function createReversedTrie(suffixList) {
    // The temp tree: each node is { p: the parent's letter code,
    // c: the code -> node children, t: terminal }.
    const root = { p: 0, c: new Map(), t: false };

    for (const suffix of suffixList) {
        let cursor = root;

        for (let i = suffix.length - 1; i >= 0; i--) {
            // A terminal on the way means a shorter listed suffix ends
            // here: the longer one is redundant and is dropped, as in
            // the flat suffix-list semantics.
            if (cursor.t) break;

            const code = letterCode(suffix.charCodeAt(i));
            if (code < 0) {
                throw new Error('createReversedTrie: an unknown letter in "' + suffix + '"');
            }

            if (i > 0) {
                let next = cursor.c.get(code);

                if (next === undefined) {
                    next = { p: code, c: new Map(), t: false };
                    cursor.c.set(code, next);
                }
                cursor = next;
            } else {
                // The last letter: the node becomes terminal. Anything
                // below it (longer suffixes) is pruned.
                let next = cursor.c.get(code);

                if (next === undefined) {
                    next = { p: code, c: new Map(), t: false };
                    cursor.c.set(code, next);
                }
                next.t = true;
                next.c.clear();
            }
        }
    }

    // Re-number the nodes in BFS order, the children sorted by code.
    const nodes = [root];
    let head = 0;

    while (head < nodes.length) {
        const cursor = nodes[head++];
        const codes = [...cursor.c.keys()].sort((a, b) => a - b);

        for (const code of codes) {
            nodes.push(cursor.c.get(code));
        }
    }

    const n = nodes.length;

    if (n > 65535) {
        throw new Error('createReversedTrie: the node count does not fit into 2 bytes');
    }

    const nbytes = (2 * n - 1 + 7) >> 3;
    const lettersBase = 2 + nbytes;
    const out = new Uint8Array(lettersBase + (n - 1));

    out[0] = n & 0xFF;
    out[1] = (n >> 8) & 0xFF;

    let p = 0;

    for (let i = 0; i < n; i++) {
        const node = nodes[i];

        for (let d = node.c.size; d > 0; d--) {
            out[2 + (p >> 3)] |= 1 << (p & 7);
            p++;
        }
        p++; // the 0-bit (the bytes are zero-initialized)

        if (i > 0) {
            out[lettersBase + i - 1] = (node.p << 1) | (node.t ? 1 : 0);
        }
    }

    return out;
}

// The number of trailing 1-bits of an 8-bit value (0..8). The bits
// are reversed with a SWAR sequence and the leading 1-bits of the
// result are counted with Math.clz32 (muJS has no clz32; see the
// polyfill).
function trail1(b) {
    if (b === 0xFF) return 8;
    let x = b;

    x = ((x & 0xF0) >> 4) | ((x & 0x0F) << 4);
    x = ((x & 0xCC) >> 2) | ((x & 0x33) << 2);
    x = ((x & 0xAA) >> 1) | ((x & 0x55) << 1);
    return Math.clz32((~x) & 0xFF) - 24;
}

/**
 * Check whether the lower-case word ends with one of the suffixes of
 * the packed reversed trie.
 *
 * @param {string} word The lower-case word (ё is NOT normalized: the
 * suffix lists carry both ё and е spellings where it matters).
 * @param {Uint8Array} trie The packed tree (createReversedTrie output
 * or the build-time pre-packed array).
 * @returns {boolean}
 */
export function endsWithSuffix(word, trie) {
    const n = trie[0] | (trie[1] << 8);
    const lettersBase = 2 + ((2 * n - 1 + 7) >> 3);

    // Walk state: s - the start of the current node's segment, z - the
    // node's 0-bit (the segment end), r - the number of 1-bits before
    // s (rank1(s)). The node's number is s - r, and its m-th 1-bit
    // leads to child node r + m. At the start the walk is at the root:
    // s = 0, r = 0; the child scan finds z on the way.
    let r = 0, s = 0, z = 0;

    for (let k = word.length - 1; k >= 0; k--) {
        const ch = word.charCodeAt(k);

        if (ch >= _codeTable.length) return false;
        const code = _codeTable[ch];

        if (code === 0xFF) return false;

        // The children: the 1-bits from s, in ascending letter code
        // order; the first 0-bit ends the segment (and gives z).
        // Once a match is found the remaining 1-bits are just counted.
        // A byte is loaded once per 8 bits.
        let m = 0, c = 0, terminal = false;
        let pos = s;
        let q = 2 + (s >> 3), bit = s & 7;
        let w = trie[q] >>> bit;

        while (w & 1) {
            m++;

            if (!c) {
                const entry = trie[lettersBase + r + m - 1];
                const lcode = entry >> 1;

                if (lcode === code) {
                    c = r + m;
                    terminal = entry & 1;
                } else if (lcode > code) {
                    // no match (ascending codes): stop the scan
                    pos++;
                    break;
                }
            }

            pos++;

            if (bit === 7) {
                q++;
                bit = 0;
                w = trie[q];
            } else {
                bit++;
                w >>>= 1;
            }
        }

        if (!c) return false; // no child with the looked-up code
        if (terminal) return true;

        z = pos; // the node's 0-bit, found by the scan

        // Descend to c: its 0-bit is the (c - (s - r))-th 0-bit after
        // z; its segment starts after node c - 1's 0-bit; its rank1 is
        // the number of 1-bits before that position. Each needed 0-bit
        // is located with trail1(): the run of 1-bits before it is
        // skipped at once.
        const zeros = c - (s - r);
        let dq = 2 + ((z + 1) >> 3), dbit = (z + 1) & 7;
        let ones = 0, prevZero = -1, z2 = 0;

        for (let j = 1; j <= zeros; j++) {
            let w, mask;

            // skip the all-1 windows (they hold no 0-bit)
            do {
                mask = (1 << (8 - dbit)) - 1;
                w = trie[dq] >>> dbit;

                if (w !== mask) break;
                if (j < zeros) ones += 8 - dbit;
                dq++;
                dbit = 0;
            } while (true);

            const run = trail1(w); // the 1-bits before the first 0-bit
            const zeroPos = ((dq - 2) << 3) + dbit + run;

            if (j < zeros) {
                ones += run;
                prevZero = zeroPos;
            } else {
                z2 = zeroPos;
            }

            dbit += run + 1;

            if (dbit === 8) {
                dq++;
                dbit = 0;
            }
        }

        const sNew = (zeros === 1) ? z + 1 : prevZero + 1;
        const rNew = r + (z - s) + ones;

        z = z2;
        s = sNew;
        r = rNew;
    }
    return false;
}

