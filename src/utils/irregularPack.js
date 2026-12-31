import { createReversedTrie, terminalNode } from "./trie.js";
import { BloomFilter } from "./bloom.js";
import { calculateHash } from "./hash.js";
import { MASC, FEM, NEU } from "../Gender.js";

/**
 * The build-time packers of the irregular-noun blob sections (the
 * build-time truth is settings/irregularNouns.js's IRREGULAR_NOUNS).
 *
 * Used by scripts/prebuildTries.js to pack the shared data blob and
 * by settings/irregularNouns.js itself to materialize the sections
 * in the dev path (the generated _irregularNouns.js carries the blob
 * offsets instead of the packed bytes, so the bundle never runs
 * these packers - rollup tree-shakes the imports there).
 */

/**
 * Encode a Cyrillic string as CP1251 bytes - the same mapping as the
 * Espruino iconv conversion (UTF-8 -> CP1251). The blob sections are
 * CP1251 in every build; the runtime decoder remaps them to Unicode
 * charCodes on the standard builds (UNICODE === true).
 */
function toCp1251(s) {
    const out = [];

    for (const ch of s) {
        const c = ch.codePointAt(0);

        if (c < 0x80) {
            out.push(c);
        } else if (c === 0x0451) {
            // ё - BEFORE the а-я range: U+0451 falls inside 0x0430-0x044F.
            out.push(0xB8);
        } else if (c >= 0x0430 && c <= 0x044F) {
            out.push(c - 0x0430 + 0xE0); // а-я (without ё)
        } else if (c >= 0x0410 && c <= 0x042F) {
            out.push(c - 0x0410 + 0xC0);
        } else if (c === 0x0401) {
            out.push(0xA8); // Ё
        } else {
            throw new Error("irregularNouns: non-Cyrillic character U+"
                + c.toString(16) + " in \"" + s + "\"");
        }
    }

    return out;
}

/**
 * Flatten the IRREGULAR_NOUNS data ({gender: {all/animateOnly:
 * {word: forms}}}) into a list of entries, validating the invariants
 * the packing relies on. The genders are walked in the explicit
 * [MASC, FEM, NEU] order (the object's integer keys would be
 * iterated in the numeric order 1, 2, 3 - the packing must stay
 * deterministic, and the historical blob used [MASC, FEM, NEU]).
 */
function irregularEntries(data) {
    const entries = [];

    for (const gender of [MASC, FEM, NEU]) {
        const genderMap = data[gender];

        if (genderMap === undefined) {
            continue;
        }

        for (const kind of Object.keys(genderMap)) {
            const animateOnly = kind === 'animateOnly';

            for (const [word, forms] of Object.entries(genderMap[kind])) {
                if (forms.length > 3) {
                    throw new Error('irregularNouns: more than 3 forms for "' + word + '"');
                }

                entries.push({ word, gender: Number(gender), animateOnly, forms });
            }
        }
    }

    return entries;
}

/**
 * The unique form strings in first-appearance order + the byte
 * position of each record (relative to the forms area, i.e. after
 * the [count:2] header) - the shared work of the values and forms
 * packers.
 */
function irregularFormTable(entries) {
    const formIndex = new Map(); // form -> the record index
    const recordOffset = []; // record index -> the byte position
    let pos = 0; // the running position (after the [count:2] header)

    for (const e of entries) {
        for (const f of e.forms) {
            if (!formIndex.has(f)) {
                formIndex.set(f, formIndex.size);
                recordOffset.push(pos);
                pos += 1 + toCp1251(f).length;
            }
        }
    }

    return { formIndex, recordOffset };
}

/**
 * Pack the exact-match reversed trie of the lemmas (the key).
 * @returns {Uint8Array} the LOUDS bytes (see utils/trie.js)
 */
export function packIrregularTrie(data) {
    const words = irregularEntries(data).map((e) => e.word);

    if (new Set(words).size !== words.length) {
        throw new Error('irregularNouns: duplicate lemma');
    }

    return createReversedTrie(words, true);
}

/**
 * Pack the terminal value table:
 * [count:2][node:2][formOff:2][flags:1] * count, sorted by node.
 * node - the terminal node number (2 bytes: the tree holds ~340
 * nodes); formOff - the byte position of the first form record in
 * the forms area (after the [count:2] header); flags = the form
 * count (2 bits) | animateOnly (1 bit) | the gender (2 bits, the
 * Gender.js values 1..4, shifted by 3).
 * @returns {Uint8Array}
 */
export function packIrregularValues(data) {
    const entries = irregularEntries(data);
    const words = entries.map((e) => e.word);
    const trie = createReversedTrie(words, true);
    const { formIndex, recordOffset } = irregularFormTable(entries);

    const valueEntries = [];

    for (const e of entries) {
        const node = terminalNode(e.word, trie);

        if (node < 0) {
            throw new Error('irregularNouns: the trie walk failed for "' + e.word + '"');
        }

        valueEntries.push({
            node,
            off: recordOffset[formIndex.get(e.forms[0])],
            flags: (e.forms.length & 0x03) | (e.animateOnly ? 0x04 : 0x00) | (e.gender << 3)
        });
    }

    if (new Set(valueEntries.map(v => v.node)).size !== valueEntries.length) {
        throw new Error('irregularNouns: two lemmas share a terminal node');
    }

    if (valueEntries.some(v => v.off >= 0x10000)) {
        throw new Error('irregularNouns: the forms area does not fit into 16 bits');
    }

    valueEntries.sort((a, b) => a.node - b.node);

    const out = new Uint8Array(2 + valueEntries.length * 5);
    out[0] = valueEntries.length & 0xFF;
    out[1] = (valueEntries.length >> 8) & 0xFF;

    valueEntries.forEach((v, i) => {
        const p = 2 + i * 5;
        out[p] = v.node & 0xFF;
        out[p + 1] = (v.node >> 8) & 0xFF;
        out[p + 2] = v.off & 0xFF;
        out[p + 3] = (v.off >> 8) & 0xFF;
        out[p + 4] = v.flags;
    });

    return out;
}

/**
 * Pack the form string table: [count:2][len:1][CP1251 bytes] * count,
 * the unique forms in first-appearance order.
 * @returns {Uint8Array}
 */
export function packIrregularForms(data) {
    const entries = irregularEntries(data);
    const { formIndex } = irregularFormTable(entries);

    const out = [];
    out.push(0, 0); // the count (2 bytes, fixed up below)

    for (const f of formIndex.keys()) {
        const b = toCp1251(f);
        out.push(b.length);

        for (const x of b) {
            out.push(x);
        }
    }

    out[0] = formIndex.size & 0xFF;
    out[1] = (formIndex.size >> 8) & 0xFF;

    return new Uint8Array(out);
}

/**
 * Pack the 512-byte Bloom filter over the lemmas' calculateHash (the
 * hot gate of getPluralForms, keyed by the precomputed lemma._hash).
 * @returns {Uint8Array}
 */
export function packIrregularBloom(data) {
    const filter = new BloomFilter();

    for (const e of irregularEntries(data)) {
        filter.addInteger(calculateHash(e.word));
    }

    return new Uint8Array(filter._filter);
}
