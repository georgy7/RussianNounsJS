import { test } from "node:test";
import assert from "node:assert";

import { stressHashesA, stressHashesB } from "../../src/settings/stressHashes.js";
import { stressHashesA as offA, stressHashesB as offB, stressBloomAB } from "../../src/settings/_stressHashes.js";
import { DATA } from "../../src/settings/_data.js";
import { BloomFilter, bloomHasBytes } from "../../src/utils/bloom.js";

// The stress hash tables and the stress Bloom filter are packed into
// the shared data blob by scripts/prebuildTries.js; the generated
// _stressHashes.js exports their byte offsets. These tests check the
// packed sections against the source arrays (the build-time truth).

const decodeDeltas = (deltas) => {
    let last = 0;
    return deltas.map(d => last += d);
};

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

test("stressHashesA/B: the packed tables decode to the source arrays", () => {
    assert.deepStrictEqual(readTable(offA), decodeDeltas(stressHashesA));
    assert.deepStrictEqual(readTable(offB), decodeDeltas(stressHashesB));
});

test("stress Bloom: the packed bytes equal a runtime-built filter", () => {
    const filter = new BloomFilter();
    for (const h of decodeDeltas(stressHashesA)) {
        filter.addInteger(h);
    }
    for (const h of decodeDeltas(stressHashesB)) {
        filter.addInteger(h);
    }

    for (let i = 0; i < 512; i++) {
        assert.strictEqual(DATA[stressBloomAB + i], filter._filter[i], `byte ${i}`);
    }
});

test("stress Bloom: every source hash passes the packed filter", () => {
    for (const h of [...decodeDeltas(stressHashesA), ...decodeDeltas(stressHashesB)]) {
        assert.ok(bloomHasBytes(DATA, stressBloomAB, h), `hash ${h}`);
    }
});
