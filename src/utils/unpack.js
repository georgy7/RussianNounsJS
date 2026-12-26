// Decode the shared packed-data blob from a lowercase hex string.
//
// Every build-time packed byte sequence (the reversed tries, the
// Bloom filters) is merged into one contiguous blob by
// scripts/prebuildTries.js and shipped in the bundle as a single hex
// string (settings/_data.js, generated); this decodes it at load
// time, before the first lookup.
//
// The nibble trick: the hex digits live in two charCode ranges -
// 0-9 at 0x30-0x39 and a-f at 0x61-0x66. The low four bits give the
// digit for 0-9 and 1-6 for a-f, and the 0x40 bit is set only for
// a-f, so the value is (c & 0xF) + ((c & 0x40) >> 6) * 9: no lookup
// table and no parseInt are needed.
//
// @param {string} hex An even-length lowercase hex string.
// @returns {Uint8Array} The decoded bytes.
export function unpackHex(hex) {
    const n = hex.length >> 1;
    const out = new Uint8Array(n);

    for (let i = 0; i < n; i++) {
        const j = i << 1;
        const hi = hex.charCodeAt(j);
        const lo = hex.charCodeAt(j + 1);
        out[i] = (((hi & 0xF) + (((hi & 0x40) >> 6) * 9)) << 4)
            | (lo & 0xF) + ((lo & 0x40) >> 6) * 9;
    }

    return out;
}
