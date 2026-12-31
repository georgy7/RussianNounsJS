/**
 * Unit tests for the irregular-noun exceptions (settings/irregularNouns.js).
 *
 * Two code paths are covered:
 *  - the source module (the data object + the packed sections
 *    materialized by utils/irregularPack.js - the dev path),
 *  - the generated settings/_irregularNouns.js (the same code with
 *    the data replaced by the blob offsets - the bundle path).
 * Both must agree with the data and with each other.
 */
import { test } from 'node:test';
import assert from 'node:assert';
import { createLemma, Engine } from '../../src/index.js';
import { MASC, FEM, NEU } from '../../src/Gender.js';
import { IRREGULAR_NOUNS, getPluralForms as srcGetPluralForms } from '../../src/settings/irregularNouns.js';
import { getPluralForms as packedGetPluralForms } from '../../src/settings/_irregularNouns.js';

const genderName = {
    [MASC]: 'мужской',
    [FEM]: 'женский',
    [NEU]: 'средний'
};

function* allEntries() {
    for (const [gender, gMap] of Object.entries(IRREGULAR_NOUNS)) {
        for (const [kind, map] of Object.entries(gMap)) {
            const animateOnly = kind === 'animateOnly';

            for (const [word, forms] of Object.entries(map)) {
                yield { word, gender: Number(gender), animateOnly, forms };
            }
        }
    }
}

test('packed round-trip: every entry yields its forms (src module)', () => {
    for (const { word, gender, forms } of allEntries()) {
        const lemma = createLemma({ text: word, gender: genderName[gender], animate: true });
        const result = srcGetPluralForms(lemma, word);
        assert.deepStrictEqual(result, forms, 'src getPluralForms(' + word + ')');
    }
});

test('packed round-trip: every entry yields its forms (generated module)', () => {
    for (const { word, gender, forms } of allEntries()) {
        const lemma = createLemma({ text: word, gender: genderName[gender], animate: true });
        const result = packedGetPluralForms(lemma, word);
        assert.deepStrictEqual(result, forms, 'packed getPluralForms(' + word + ')');
    }
});

test('src and generated modules agree (members and non-members)', () => {
    const words = new Set();

    for (const { word } of allEntries()) {
        words.add(word);
    }

    words.add('мама');
    words.add('чёрт');       // ё in the lemma
    words.add('пёс');        // ё variant of "пес"
    words.add('дом');
    words.add('муж');
    words.add('x'.repeat(50));

    for (const word of words) {
        for (const gender of [MASC, FEM, NEU]) {
            for (const animate of [true, false]) {
                const lemma = createLemma({ text: word, gender: genderName[gender], animate });
                const a = srcGetPluralForms(lemma, word);
                const b = packedGetPluralForms(lemma, word);
                assert.deepStrictEqual(b, a, 'parity at ' + word + '/' + gender + '/' + animate);
            }
        }
    }
});

test('animateOnly forms are returned only for animate lemmas', () => {
    for (const { word, gender, animateOnly } of allEntries()) {
        if (!animateOnly) continue;

        const animateLemma = createLemma({ text: word, gender: genderName[gender], animate: true });
        assert.ok(
            Array.isArray(srcGetPluralForms(animateLemma, word)),
            'animate ' + word + ' must hit the exceptions');

        const inanimLemma = createLemma({ text: word, gender: genderName[gender], animate: false });
        assert.notDeepStrictEqual(
            srcGetPluralForms(inanimLemma, word),
            IRREGULAR_NOUNS[gender].animateOnly[word],
            'inanimate ' + word + ' must NOT hit the exceptions');
    }
});

test('a wrong-gender lemma does not take the forms', () => {
    // "муж" is a masculine entry; a feminine lemma must not take its forms.
    const lemma = createLemma({ text: 'муж', gender: genderName[FEM], animate: true });
    assert.strictEqual(packedGetPluralForms(lemma, 'муж'), undefined);
});

test('end-to-end: pluralize uses the packed exceptions', () => {
    const engine = new Engine();

    assert.deepStrictEqual(
        engine.pluralize(createLemma({ text: 'чёрт', gender: genderName[MASC], animate: true })),
        ['черти']);

    // animateOnly: animate lemma hits the exceptions...
    assert.deepStrictEqual(
        engine.pluralize(createLemma({ text: 'муж', gender: genderName[MASC], animate: true })),
        ['мужья', 'мужи']);

    // ...the inanimate one does not (regular rules).
    const inanim = engine.pluralize(createLemma({ text: 'муж', gender: genderName[MASC], animate: false }));
    assert.notDeepStrictEqual(inanim, ['мужья', 'мужи']);
});
