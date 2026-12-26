import { test } from "node:test";
import assert from "node:assert";

import { unpackHex } from "../../src/utils/unpack.js";

test("unpackHex decodes the nibbles", () => {
    // every digit in the high and in the low position
    assert.deepStrictEqual(Array.from(unpackHex("000102030405060708090a0b0c0d0e0f")),
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    assert.deepStrictEqual(Array.from(unpackHex("a0b1c2d3e4f5")),
        [160, 177, 194, 211, 228, 245]);
    assert.deepStrictEqual(Array.from(unpackHex("0a1b2c3d4e5f")),
        [10, 27, 44, 61, 78, 95]);
    assert.deepStrictEqual(Array.from(unpackHex("00ff10e0")),
        [0, 255, 16, 224]);
    assert.deepStrictEqual(Array.from(unpackHex("e010ff00")),
        [224, 16, 255, 0]);
    assert.strictEqual(unpackHex("").length, 0);
});
