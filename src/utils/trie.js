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
// path uses it). The shipped bundle does not build trees at all:
// scripts/prebuildTries.js packs every tree (plus the uForm Bloom
// filter) into ONE contiguous byte blob (settings/_data.js,
// generated) and replaces each call site with the tree's byte offset
// into the blob. The blob is a single hex string decoded at load time
// (utils/unpack.js); _data.js hands it to registerData() below, and
// the walks then read it by index, so all the packed data lives in
// one object shared by every lookup.

import { LOWERCASE_A, LOWERCASE_YO, HYPHEN } from "./alphabet.js";

// The shared data blob, registered by settings/_data.js at load time
// (the shipped builds). The test path never registers anything: it
// passes standalone packed arrays to endsWithSuffix() directly.
let _data = null;

/**
 * Register the shared data blob (the generated settings/_data.js
 * calls this once at load time).
 *
 * @param {Uint8Array} data The packed data blob.
 */
export function registerData(data) {
    _data = data;
}

// Map a lower-case letter charCode
// to its 0..33 letter code, or -1.
function letterCode(code) {
    switch (code) {
        case HYPHEN:
            return 33;
        case LOWERCASE_YO:
            return 32;
        default:
            const offset = code - LOWERCASE_A;
            return ((offset & 0x1F) === offset) ? offset : -1;
    }
}

/**
 * Build a packed reversed suffix trie from a list of lower-case suffix
 * strings (see the file header for the layout).
 *
 * @param {string[]} suffixList The suffixes (or the whole words, in
 * the exact-match mode).
 * @param {boolean} [exact=false] Keep the words that end in a shorter
 * stored word: the pruning of the longer word would break the
 * exact-match (set) semantics.
 * @returns {Uint8Array} The packed tree.
 */
export function createReversedTrie(suffixList, exact) {
    // The temp tree: each node is { p: the parent's letter code,
    // c: the code -> node children, t: terminal }.
    const root = { p: 0, c: new Map(), t: false };

    for (const suffix of suffixList) {
        let cursor = root;

        for (let i = suffix.length - 1; i >= 0; i--) {
            // A terminal on the way means a shorter listed suffix ends
            // here: the longer one is redundant and is dropped, as in
            // the flat suffix-list semantics (the exact-match mode
            // keeps both words).
            if (!exact && cursor.t) break;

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
                // The last letter: the node becomes terminal. In the
                // suffix mode anything below it (longer suffixes) is
                // pruned.
                let next = cursor.c.get(code);

                if (next === undefined) {
                    next = { p: code, c: new Map(), t: false };
                    cursor.c.set(code, next);
                }
                next.t = true;
                if (!exact) next.c.clear();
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

// The number of trailing 1-bits of an 8-bit value (0..8).
function trail1(b) {
    b = ~(b & 0xFF) >>> 0;
    // "b & -b" leaves only the least significant 1.
    return 31 - Math.clz32(b & -b);
}

/**
 * Check whether the lower-case word ends with one of the suffixes of
 * the packed reversed trie.
 *
 * @param {string} word The lower-case word (ё is NOT normalized: the
 * suffix lists carry both ё and е spellings where it matters).
 * @param {number|Uint8Array} trie Either the byte offset of the packed
 * tree within the registered data blob (the shipped builds: the
 * generated _*.js modules export plain numbers), or a standalone
 * packed tree (createReversedTrie output, the test path).
 * @param {boolean} [entireWord=false] Return true only if the trie
 * contains this entire word. The walk still continues past a terminal
 * node, so a word that both ends in a stored suffix and is stored as
 * a whole ('сток' / 'белосток') is found.
 * @returns {boolean}
 */
export function endsWithSuffix(word, trie, entireWord) {
    if (typeof trie === 'number') {
        if (_data === null) {
            throw new Error('endsWithSuffix: the data blob is not registered yet');
        }
        return _endsWith(word, _data, trie, entireWord);
    }
    return _endsWith(word, trie, 0, entireWord);
}

/**
 * Like endsWithSuffix(word, trie, true), but returns the terminal
 * node number (0-based, the virtual root is node 0... node numbers
 * count the root, so a first-level child is node 1) the walk ended
 * at, or -1. The node number indexes the terminal value tables that
 * the build-time packs next to the tree (see
 * settings/_irregularNouns.js).
 *
 * @param {string} word The lower-case word (ё is NOT normalized).
 * @param {number|Uint8Array} trie The tree offset or the standalone
 * packed tree.
 * @returns {number} The terminal node number, or -1.
 */
export function terminalNode(word, trie) {
    if (typeof trie === 'number') {
        if (_data === null) {
            throw new Error('terminalNode: the data blob is not registered yet');
        }
        return _endsWith(word, _data, trie, true, true);
    }
    return _endsWith(word, trie, 0, true, true);
}

// The actual walk. `data` is the packed byte sequence (a standalone
// tree or the shared blob), `off` the byte offset of the tree's
// header within it (0 for a standalone tree), `returnNode` returns
// the terminal node number (or -1) instead of a boolean.
function _endsWith(word, data, off, entireWord, returnNode) {
    entireWord = (true === entireWord);

    const n = data[off] | (data[off + 1] << 8);
    const lettersBase = off + 2 + ((2 * n - 1 + 7) >> 3);

    // Walk state: s - the start of the current node's segment, z - the
    // node's 0-bit (the segment end), r - the number of 1-bits before
    // s (rank1(s)). The node's number is s - r, and its m-th 1-bit
    // leads to child node r + m. At the start the walk is at the root:
    // s = 0, r = 0; the child scan finds z on the way.
    let r = 0, s = 0, z = 0;

    for (let k = word.length - 1; k >= 0; k--) {
        const ch = word.charCodeAt(k);
        const code = letterCode(ch);

        if (code < 0) return false;

        // The children: the 1-bits from s, in ascending letter code
        // order; the first 0-bit ends the segment (and gives z).
        // Once a match is found the remaining 1-bits are just counted.
        // A byte is loaded once per 8 bits.
        let m = 0, c = 0, terminal = false;
        let pos = s;
        let q = off + 2 + (s >> 3), bit = s & 7;
        let w = data[q] >>> bit;

        while (w & 1) {
            m++;

            if (!c) {
                const entry = data[lettersBase + r + m - 1];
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
                w = data[q];
            } else {
                bit++;
                w >>>= 1;
            }
        }

        if (!c) return returnNode ? -1 : false; // no child with the looked-up code
        // In the entireWord mode a terminal node on the way is not the
        // answer yet: the whole word may be stored deeper in the trie.
        if (terminal && (!entireWord || 0 === k)) return returnNode ? c : true;

        z = pos; // the node's 0-bit, found by the scan

        // Descend to c: its 0-bit is the (c - (s - r))-th 0-bit after
        // z; its segment starts after node c - 1's 0-bit; its rank1 is
        // the number of 1-bits before that position. Each needed 0-bit
        // is located with trail1(): the run of 1-bits before it is
        // skipped at once.
        const zeros = c - (s - r);
        let dq = off + 2 + ((z + 1) >> 3), dbit = (z + 1) & 7;
        let ones = 0, prevZero = -1, z2 = 0;

        for (let j = 1; j <= zeros; j++) {
            let w, mask;

            // skip the all-1 windows (they hold no 0-bit)
            do {
                mask = (1 << (8 - dbit)) - 1;
                w = data[dq] >>> dbit;

                if (w !== mask) break;
                if (j < zeros) ones += 8 - dbit;
                dq++;
                dbit = 0;
            } while (true);

            const run = trail1(w); // the 1-bits before the first 0-bit
            const zeroPos = ((dq - off - 2) << 3) + dbit + run;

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
    return returnNode ? -1 : false;
}
