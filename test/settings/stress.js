import { test } from "node:test";
import assert from "node:assert";

import { Engine } from "../../src/Engine.js";
import { Case, CaseValues } from "../../src/Case.js";
import { Gender } from "../../src/Gender.js";
import { Lemma } from "../../src/Lemma.js";
import { Stress } from "../../src/StressDictionary.js";

// The stress dictionary answers with the 2-bit stress state of the
// requested case (Stress.NO_DATA = -1 for a missing entry).

test("stress hashes A", () => {
    const rne = new Engine();

    // 'SEESEEE', case by case.
    const expected = [
        Stress.STEM, Stress.ENDING, Stress.ENDING, Stress.STEM,
        Stress.ENDING, Stress.ENDING, Stress.ENDING
    ];

    function matchesPattern(query) {
        for (let i = 0; i < 7; i++) {
            assert.strictEqual(
                    rne.sd.hasStressedEndingSingular(query, CaseValues[i]),
                    expected[i],
                    `${query.text()} (i = ${i})`);
        }

        for (let cv of CaseValues) {
            if (cv !== Case.LOCATIVE) {
                assert.strictEqual(
                        rne.sd.hasStressedEndingPlural(query, cv),
                        Stress.ENDING,
                        `${query.text()} (${cv} падеж)`);
            }
        }
    }

    matchesPattern(Lemma.create({text: "багаж", gender: Gender.MASCULINE}));
    matchesPattern(Lemma.create({text: "кругляш", gender: Gender.MASCULINE}));
    matchesPattern(Lemma.create({text: "свинец", gender: Gender.MASCULINE}));
});

test("stress hashes B singular", () => {
    const rne = new Engine();

    // 'SEEEEEE', case by case.
    const expected = [
        Stress.STEM, Stress.ENDING, Stress.ENDING, Stress.ENDING,
        Stress.ENDING, Stress.ENDING, Stress.ENDING
    ];

    function matchesPattern(query) {
        for (let i = 0; i < 7; i++) {
            assert.strictEqual(
                    rne.sd.hasStressedEndingSingular(query, CaseValues[i]),
                    expected[i],
                    `${query.text()} (i = ${i})`);
        }
    }

    matchesPattern(Lemma.create({text: "усач", gender: Gender.MASCULINE, animate: true}));
    matchesPattern(Lemma.create({text: "истец", gender: Gender.MASCULINE, animate: true}));
    matchesPattern(Lemma.create({text: "малыш", gender: Gender.MASCULINE, animate: true}));
    matchesPattern(Lemma.create({text: "усач", gender: Gender.MASCULINE}));
    matchesPattern(Lemma.create({text: "истец", gender: Gender.MASCULINE}));
    matchesPattern(Lemma.create({text: "малыш", gender: Gender.MASCULINE}));
});

test("stress hashes B plural", () => {
    const rne = new Engine();

    function check(word) {
        const query = Lemma.create({text: word, gender: Gender.MASCULINE, animate: true});
        const inanimate = Lemma.create({text: word, gender: Gender.MASCULINE});

        for (let i = 0; i < 6; i++) {
            assert.strictEqual(
                    rne.sd.hasStressedEndingPlural(query, CaseValues[i]),
                    Stress.ENDING, `animate ${word} (i = ${i})`);
            assert.strictEqual(
                    rne.sd.hasStressedEndingPlural(inanimate, CaseValues[i]),
                    Stress.NO_DATA, `inanimate ${word} (i = ${i})`);
        }
    }

    check("усач");
    check("истец");
    check("малыш");
});

test("stress dictionary - smoke test", () => {
    const rne = new Engine();
    const hasStressedEnding = (query, grCase) =>
        rne.sd.hasStressedEndingSingular(Lemma.create(query), grCase);

    // 'SSSSSSE-bEEbEE' - the genitive singular is 'S'.
    assert.strictEqual(
            hasStressedEnding({text: "год", gender: Gender.MASCULINE}, Case.GENITIVE),
            Stress.STEM);

    // 'EEESEEE-SSSSSS' - the genitive singular is 'E'.
    assert.strictEqual(
            hasStressedEnding({text: "душа", gender: Gender.FEMININE}, Case.GENITIVE),
            Stress.ENDING);

    // 'SSSSSSS-SSSSSS' - the genitive singular is 'S'.
    assert.strictEqual(
            hasStressedEnding({text: "шофёр", gender: Gender.MASCULINE, animate: true}, Case.GENITIVE),
            Stress.STEM);
});

test("stress dictionary - integer settings", () => {
    const rne = new Engine();

    const word = Lemma.create({text: "вжух", gender: Gender.MASCULINE});

    // A word absent from the dictionary answers NO_DATA.
    assert.strictEqual(
            rne.sd.hasStressedEndingSingular(word, Case.GENITIVE),
            Stress.NO_DATA);

    // The same settings stored as a string and as an integer must be
    // indistinguishable: 'SsbeE' -> [0, 1, 1, 2, 3, ...], 13 cases of
    // 2 bits, the nominative singular in the two highest bits.
    const states = [0, 1, 1, 2, 3, 0, 1, 2, 1, 0, 3, 2, 1]; // s b e E ...
    let value = 0;
    for (let i = 0; i < 13; i++) {
        value |= states[i] << (2 * (12 - i));
    }

    rne.sd.put(word, value);
    for (let i = 0; i < 7; i++) {
        assert.strictEqual(
                rne.sd.hasStressedEndingSingular(word, i + 1),
                states[i], `singular case ${i + 1}`);
    }
    for (let i = 0; i < 6; i++) {
        assert.strictEqual(
                rne.sd.hasStressedEndingPlural(word, i + 1),
                states[7 + i], `plural case ${i + 1}`);
    }

    // And the legacy string format stores the same integer. The string
    // is derived from the states above (b is interchangeable with s):
    // 0=S, 1=s/b, 2=e, 3=E.
    const rne2 = new Engine();
    const word2 = Lemma.create({text: "вжух", gender: Gender.MASCULINE});
    rne2.sd.put(word2, 'SsseESs-esSEes');
    for (let i = 0; i < 7; i++) {
        assert.strictEqual(
                rne2.sd.hasStressedEndingSingular(word2, i + 1),
                states[i], `singular case ${i + 1} (string form)`);
    }

    // Invalid numbers are rejected.
    for (const bad of [-1, 0x4000000, 1.5, 0x3FFFFFF + 1]) {
        assert.throws(() => rne.sd.put(word, bad),
            /Bad settings format/, `the number ${bad} must be rejected`);
    }
});
