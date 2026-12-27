import { test } from "node:test";
import assert from "node:assert";

import { Engine } from "../../src/Engine.js";
import { Gender } from "../../src/Gender.js";
import { Lemma, createLemma } from "../../src/Lemma.js";
import { getLocativeConfigs, toLocativeDictionaryKey } from "../../src/settings/_locativeDictionary.js";
import { buildDefaultLocativeMap } from "../../scripts/locativeEntries.js";

// The packed locative table (a section of the shared data blob, read by
// getLocativeConfigs through a binary search) must agree with the
// default dictionary source of truth entry by entry.

const map = buildDefaultLocativeMap();

test("locative table: every source entry is found with the right configs", () => {
    for (const [key, configs] of map) {
        assert.deepStrictEqual(
                getLocativeConfigs(key), configs,
                `key ${key}`);
    }
});

test("locative table: the neighboring and random keys are misses", () => {
    // The keys adjacent to every entry (skipping the ones that are
    // entries themselves).
    for (const key of map.keys()) {
        for (const k of [key - 1, key + 1]) {
            if (!map.has(k)) {
                assert.strictEqual(getLocativeConfigs(k), undefined, `key ${k}`);
            }
        }
    }

    // Random keys across the whole key space (including the low part
    // with the top bit set - the unsigned comparison case).
    for (let i = 0; i < 20000; i++) {
        const k = Math.floor(Math.random() * 0x2500000000);
        if (!map.has(k)) {
            assert.strictEqual(getLocativeConfigs(k), undefined, `key ${k}`);
        }
    }
});

test("locative table: the top-bit low keys are ordered correctly", () => {
    // A key whose low part has the top bit set must sort after the
    // keys with the low part under 2^31 at the same high part: find
    // one such entry and check it is found, and that a key just below
    // it (flipping the top bit of the low part) is a miss.
    let topBitKey = null;

    for (const key of map.keys()) {
        if (((key & 0xFFFFFFFF) >>> 0) >= 0x80000000) {
            topBitKey = key;
            break;
        }
    }

    assert.notStrictEqual(topBitKey, null, "the source has a top-bit low key");
    assert.ok(getLocativeConfigs(topBitKey), "the top-bit low key is found");
    assert.strictEqual(getLocativeConfigs(topBitKey - 0x80000000), undefined,
        "flipping the low part's top bit is a miss");
});

test("locative forms through the engine API", () => {
    const rne = new Engine();

    // «на мосту» (a single config).
    assert.deepStrictEqual(
            rne.getLocativeForms(createLemma({text: "мост", gender: Gender.MASCULINE}))
                    .map(f => f.preposition + " " + f.word),
            ["на мосту"]);

    // «в году» (two configs, the same declension type twice).
    assert.deepStrictEqual(
            rne.getLocativeForms(createLemma({text: "год", gender: Gender.MASCULINE}))
                    .map(f => f.preposition + " " + f.word),
            ["в году", "в году"]);

    // A word without the special locative forms.
    assert.deepStrictEqual(
            rne.getLocativeForms(createLemma({text: "стол", gender: Gender.MASCULINE})),
            []);

    // The key builder and the packed table agree for a concrete word.
    const key = toLocativeDictionaryKey(
            Lemma.create({text: "мост", gender: Gender.MASCULINE}));
    assert.ok(map.has(key), "мост is in the source dictionary");
    assert.deepStrictEqual(getLocativeConfigs(key), map.get(key));
});
