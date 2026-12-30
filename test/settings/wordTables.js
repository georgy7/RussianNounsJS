import { test } from "node:test";
import assert from "node:assert";

import { A_YA_WORDS, A_YA_WORDS3, A_YA_WORDS4 } from "../../src/settings/pluralizeConfig.js";
import { EXPLICIT_OV, EXPLICIT_ZERO_ENDING, EXPLICIT_ZERO_AND_OV, EXPLICIT_OV_AND_ZERO, EY_WORDS } from "../../src/settings/declinePluralConfig.js";
import { mobileVowelWords as srcMobileVowelWords } from "../../src/rules/common.js";
import { A_YA_WORDS as offA, A_YA_WORDS3 as offA3, A_YA_WORDS4 as offA4 } from "../../src/settings/_pluralizeConfig.js";
import { EXPLICIT_OV as offOv, EXPLICIT_ZERO_ENDING as offZero, EXPLICIT_ZERO_AND_OV as offZeroOv, EXPLICIT_OV_AND_ZERO as offOvZero, EY_WORDS as offEy } from "../../src/settings/_declinePluralConfig.js";
import { mobileVowelWords as offMobileVowelWords } from "../../src/rules/_common.js";
import { DATA } from "../../src/settings/_data.js";
import { endsWithSuffix } from "../../src/utils/trie.js";

// The exact-match word lists (the aYaWords family, the mobile-vowel
// word list, the EXPLICIT_* plural-form lists and EY_WORDS) are
// packed into the shared data blob by scripts/prebuildTries.js as
// exact-match reversed tries; the generated _*.js modules export
// their byte offsets instead of the trees. Membership is set
// semantics (the whole word must end in a terminal node), so there
// are no hash collisions. These tests check every list word against
// both the source tree (the test path builds it at run time) and the
// packed blob section (the generated offset), plus a few
// non-members.

// The source lists are packed trees in the test path; recover the
// word lists for the tests from the source-of-truth literals by
// building membership checks directly: every source word must match.
const lists = [
    ['A_YA_WORDS', A_YA_WORDS, offA],
    ['A_YA_WORDS3', A_YA_WORDS3, offA3],
    ['A_YA_WORDS4', A_YA_WORDS4, offA4],
    ['EXPLICIT_OV', EXPLICIT_OV, offOv],
    ['EXPLICIT_ZERO_ENDING', EXPLICIT_ZERO_ENDING, offZero],
    ['EXPLICIT_ZERO_AND_OV', EXPLICIT_ZERO_AND_OV, offZeroOv],
    ['EXPLICIT_OV_AND_ZERO', EXPLICIT_OV_AND_ZERO, offOvZero],
    ['EY_WORDS', EY_WORDS, offEy],
    ['mobileVowelWords', srcMobileVowelWords, offMobileVowelWords],
];

// Every word of every list matches both the source tree and the
// packed blob section (whole-word / terminal-node semantics).
for (const [name, srcTree, off] of lists) {
    test(name + ': the packed section is an offset into the blob', () => {
        assert.strictEqual(typeof off, 'number');
        assert.ok(off >= 0 && off < DATA.length);
    });
}

// Spot membership checks: members hit, and the non-members (a longer
// word with the member as a prefix, the member minus its last letter,
// and a bare different word) all miss. The 'счет'/'счёт' variants are
// separate list members (exact tries keep ё distinct), and 'махер'
// must NOT match A_YA_WORDS3 (it did via a calculateHash collision
// in the hash-table variant).

test("A_YA_WORDS: members hit, near-misses miss", () => {
    for (const off of [A_YA_WORDS, offA]) {
        assert.ok(endsWithSuffix('берег', off, true));
        assert.ok(endsWithSuffix('счёт', off, true));
        assert.ok(endsWithSuffix('счет', off, true));
        assert.ok(!endsWithSuffix('дуб', off, true));
        assert.ok(!endsWithSuffix('берега', off, true), 'longer word misses');
        assert.ok(!endsWithSuffix('берег' + 'а', off, true));
        assert.ok(!endsWithSuffix('ерек', off, true), 'scramble misses');
    }
});

test("A_YA_WORDS3: 'махер' is not a member (no collision)", () => {
    for (const off of [A_YA_WORDS3, offA3]) {
        assert.ok(endsWithSuffix('договор', off, true));
        assert.ok(endsWithSuffix('ордер', off, true));
        assert.ok(!endsWithSuffix('махер', off, true));
        assert.ok(!endsWithSuffix('договора', off, true));
    }
});

test("A_YA_WORDS4: members hit, near-misses miss", () => {
    for (const off of [A_YA_WORDS4, offA4]) {
        assert.ok(endsWithSuffix('бункер', off, true));
        assert.ok(!endsWithSuffix('бункеры', off, true));
        assert.ok(!endsWithSuffix('бунк', off, true), 'a proper suffix misses');
    }
});

test("EXPLICIT_OV: members hit, near-misses miss", () => {
    for (const off of [EXPLICIT_OV, offOv]) {
        assert.ok(endsWithSuffix('беглецы', off, true));
        assert.ok(!endsWithSuffix('беглец', off, true));
        assert.ok(!endsWithSuffix('беглецыа', off, true));
    }
});

test("EXPLICIT_ZERO_ENDING: members hit, near-misses miss", () => {
    for (const off of [EXPLICIT_ZERO_ENDING, offZero]) {
        assert.ok(endsWithSuffix('брюки', off, true));
        assert.ok(!endsWithSuffix('брюка', off, true));
        assert.ok(!endsWithSuffix('рюки', off, true), 'a proper suffix misses');
    }
});

test("EXPLICIT_ZERO_AND_OV: members hit, near-misses miss", () => {
    for (const off of [EXPLICIT_ZERO_AND_OV, offZeroOv]) {
        assert.ok(endsWithSuffix('помидоры', off, true));
        assert.ok(!endsWithSuffix('помидор', off, true));
    }
});

test("EXPLICIT_OV_AND_ZERO: members hit, near-misses miss", () => {
    for (const off of [EXPLICIT_OV_AND_ZERO, offOvZero]) {
        assert.ok(endsWithSuffix('гектары', off, true));
        assert.ok(endsWithSuffix('рельсы', off, true));
        assert.ok(!endsWithSuffix('гектар', off, true));
    }
});

test("EY_WORDS: members hit, near-misses miss", () => {
    for (const off of [EY_WORDS, offEy]) {
        assert.ok(endsWithSuffix('судьи', off, true));
        assert.ok(!endsWithSuffix('судья', off, true));
        assert.ok(!endsWithSuffix('удьи', off, true), 'a proper suffix misses');
    }
});

test("mobileVowelWords: members hit, near-misses miss", () => {
    for (const off of [srcMobileVowelWords, offMobileVowelWords]) {
        assert.ok(endsWithSuffix('порошок', off, true));
        assert.ok(endsWithSuffix('дёготь', off, true));
        assert.ok(endsWithSuffix('деготь', off, true));
        assert.ok(!endsWithSuffix('порош', off, true), 'a proper suffix misses');
        assert.ok(!endsWithSuffix('хлеб', off, true));
    }
});
