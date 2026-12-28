// Decode the shared packed-data blob from hex.
//
// Every build-time packed byte sequence (the reversed tries, the
// Bloom filters, the locative table, the stress hash tables) is
// merged into one contiguous blob by scripts/prebuildTries.js and
// shipped in the bundle as hex (settings/_data.js, generated); this
// decodes it at load time, before the first lookup.
//
// The hex is shipped as an array of short chunks (512 chars), not one
// long string: in MuJS a string access (charCodeAt, length) costs
// O(string length), so a single 14k-char literal would make the loop
// below O(n^2); with short chunks the cost is O(n) with a small
// constant. (The chunking is a no-op for engines with O(1) string
// access; a single string is still accepted for compatibility.)
//
// The nibble trick: the hex digits live in two charCode ranges -
// 0-9 at 0x30-0x39 and a-f at 0x61-0x66. The low four bits give the
// digit for 0-9 and 1-6 for a-f, and the 0x40 bit is set only for
// a-f, so the value is (c & 0xF) + ((c & 0x40) >> 6) * 9: no lookup
// table and no parseInt are needed.
//
// @param {string|Array<string>} hex A single even-length lowercase
// hex string, or an array of even-length lowercase hex chunks
// (concatenated, they form the whole blob).
// @returns {Uint8Array} The decoded bytes.
export function unpackHex(hex) {
    const chunks = (typeof hex === 'string') ? [hex] : hex;
    let total = 0;

    for (let c = 0; c < chunks.length; c++) {
        total += chunks[c].length;
    }

    const out = new Uint8Array(total >> 1);
    let p = 0;

    for (let c = 0; c < chunks.length; c++) {
        const s = chunks[c];
        const n = s.length;

        for (let i = 0; i < n; i += 2) {
            const hi = s.charCodeAt(i);
            const lo = s.charCodeAt(i + 1);
            out[p++] = (((hi & 0xF) + (((hi & 0x40) >> 6) * 9)) << 4)
                | (lo & 0xF) + ((lo & 0x40) >> 6) * 9;
        }
    }

    return out;
}
