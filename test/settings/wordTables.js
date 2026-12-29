import { test } from "node:test";
import assert from "node:assert";

import { A_YA_WORDS, A_YA_WORDS3, A_YA_WORDS4 } from "../../src/settings/pluralizeConfig.js";
import { EXPLICIT_OV, EXPLICIT_ZERO_ENDING, EXPLICIT_ZERO_AND_OV, EXPLICIT_OV_AND_ZERO, EY_WORDS } from "../../src/settings/declinePluralConfig.js";
import { A_YA_WORDS as offA, A_YA_WORDS3 as offA3, A_YA_WORDS4 as offA4 } from "../../src/settings/_pluralizeConfig.js";
import { EXPLICIT_OV as offOv, EXPLICIT_ZERO_ENDING as offZero, EXPLICIT_ZERO_AND_OV as offZeroOv, EXPLICIT_OV_AND_ZERO as offOvZero, EY_WORDS as offEy } from "../../src/settings/_declinePluralConfig.js";
import { mobileVowelWords as srcMobileVowelWords } from "../../src/rules/common.js";
import { mobileVowelWords as offMobileVowelWords } from "../../src/rules/_common.js";
import { DATA } from "../../src/settings/_data.js";
import { calculateHash, fastHash } from "../../src/utils/hash.js";
import { hashInTable } from "../../src/utils/unpack.js";

// The word lists are packed into the shared data blob by
// scripts/prebuildTries.js as sorted 4-byte hash tables; the
// generated _*.js modules export their byte offsets instead of the
// Sets/arrays. The singular-lemma lists (the aYaWords family, the
// mobile-vowel word list) are keyed by the precomputed lemma._hash
// (calculateHash); the plural-form lists (the EXPLICIT_* family,
// EY_WORDS) are keyed by the on-the-fly fastHash of the plural form.
// These tests check the packed sections against the source lists
// (the build-time truth) and the hashInTable lookups.

const readTable = (offset) => {
    const count = DATA[offset] | (DATA[offset + 1] << 8);
    const out = [];

    for (let i = 0; i < count; i++) {
        const p = offset + 2 + i * 4;
        out.push((DATA[p] | (DATA[p + 1] << 8) | (DATA[p + 2] << 16) |
            (DATA[p + 3] << 24)) >>> 0);
    }

    return out;
};

const assertSortedUnique = (table) => {
    for (let i = 1; i < table.length; i++) {
        assert.ok(table[i] > table[i - 1], 'the table is sorted and unique');
    }
};

// table (offset number) vs the source Set/array of words: the packed
// hashes must equal the set of hashes over the words (calculateHash
// normalizes ё -> е, so the 'счет'/'счёт' variants collapse to one;
// fastHash keeps the exact-string Set semantics).
const checkTable = (offset, words, hashFn = calculateHash) => {
    assert.strictEqual(typeof offset, 'number', 'the generated export is an offset');
    const table = readTable(offset);
    assertSortedUnique(table);
    const expected = [...new Set([...words].map(w => hashFn(w)))].sort((a, b) => a - b);
    assert.deepStrictEqual(table, expected);
};

test("A_YA_WORDS: the packed table decodes to the source words", () => {
    checkTable(offA, A_YA_WORDS);
});

test("A_YA_WORDS3: the packed table decodes to the source words", () => {
    checkTable(offA3, A_YA_WORDS3);
});

test("A_YA_WORDS4: the packed table decodes to the source words", () => {
    checkTable(offA4, A_YA_WORDS4);
});

test("mobileVowelWords: the packed table decodes to the source hashes", () => {
    // The source list is already a Set of calculateHash values.
    assert.strictEqual(typeof offMobileVowelWords, 'number');
    const table = readTable(offMobileVowelWords);
    assertSortedUnique(table);
    assert.deepStrictEqual(table, [...srcMobileVowelWords].sort((a, b) => a - b));
});

test("hashInTable: member lookups hit, non-members miss", () => {
    assert.ok(hashInTable(DATA, offA, calculateHash('берег')));
    assert.ok(hashInTable(DATA, offA, calculateHash('счёт')), 'ё-variant shares the hash');
    assert.ok(hashInTable(DATA, offA3, calculateHash('договор')));
    assert.ok(hashInTable(DATA, offA4, calculateHash('бункер')));
    assert.ok(hashInTable(DATA, offMobileVowelWords, calculateHash('порошок')));
    assert.ok(!hashInTable(DATA, offA, calculateHash('дуб')));
    assert.ok(!hashInTable(DATA, offA, calculateHash('берега')));
    assert.ok(!hashInTable(DATA, offA4, calculateHash('бункеры')));
});

// The plural-form lists are keyed by the on-the-fly fastHash of the
// plural form (the lookup key is not a lemma, so there is no
// precomputed hash).
test("EXPLICIT_OV: the packed table decodes to the source words", () => {
    checkTable(offOv, EXPLICIT_OV, fastHash);
});

test("EXPLICIT_ZERO_ENDING: the packed table decodes to the source words", () => {
    checkTable(offZero, EXPLICIT_ZERO_ENDING, fastHash);
});

test("EXPLICIT_ZERO_AND_OV: the packed table decodes to the source words", () => {
    checkTable(offZeroOv, EXPLICIT_ZERO_AND_OV, fastHash);
});

test("EXPLICIT_OV_AND_ZERO: the packed table decodes to the source words", () => {
    checkTable(offOvZero, EXPLICIT_OV_AND_ZERO, fastHash);
});

test("EY_WORDS: the packed table decodes to the source words", () => {
    checkTable(offEy, EY_WORDS, fastHash);
});

test("fastHash lookups: members hit, non-members miss", () => {
    assert.ok(hashInTable(DATA, offOv, fastHash('беглецы')));
    assert.ok(hashInTable(DATA, offZero, fastHash('брюки')));
    assert.ok(hashInTable(DATA, offZeroOv, fastHash('помидоры')));
    assert.ok(hashInTable(DATA, offOvZero, fastHash('гектары')));
    assert.ok(hashInTable(DATA, offEy, fastHash('судьи')));
    assert.ok(!hashInTable(DATA, offOv, fastHash('беглец')));
    assert.ok(!hashInTable(DATA, offZero, fastHash('брюка')));
    assert.ok(!hashInTable(DATA, offEy, fastHash('судья')));
});
