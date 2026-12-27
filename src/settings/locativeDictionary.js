import { DATA } from "./_data.js";

// The byte offset of the packed locative table inside the shared data
// blob (the placeholder is replaced by scripts/prebuildTries.js with
// the actual offset at build time).
//
// The packed layout (little-endian):
//
//   offset    size       meaning
//   ------    ----       -------
//   0         2          the entry count N
//   2         12N        the entries, sorted by the key (the high part
//                        first, then the low part):
//                        [msb:2][hash:4][config1:3][config2:3]
//
// config2 is 0 for a word with a single config (a config is never 0:
// it always carries at least one attribute flag shifted by 6 bits).
// The word's key (toLocativeDictionaryKey) is msb * 2^32 + hash.
export const locativeDataOffset = -1;

/**
 * This is an almost 100% unique lemma key that accounts for the presence of the letter ё and flags.
 *
 * @param {Lemma} lemma
 * @returns {number} The number size is approximately comparable to 2^42.
 */
export function toLocativeDictionaryKey(lemma) {
    const hasYo = (lemma.lower().includes('ё'))&1;
    const msb = ((lemma._flags & 0xFFFF) << 1) | hasYo;
    return (msb * 0x100000000) + lemma._hash;
}

/**
 * Look up the lemma's locative configs in the packed table: a
 * binary search over the sorted fixed-size entries (a random-access
 * jump per step, no linear walk over the data).
 *
 * @param {number} key The lemma key (toLocativeDictionaryKey).
 * @returns {Array<number>|undefined} The 1-2 packed configs
 * (encodeLocativeConfig values), or undefined if the word has no
 * special locative forms.
 */
export function getLocativeConfigs(key) {
    const base = locativeDataOffset;
    const count = DATA[base] | (DATA[base + 1] << 8);

    // Split the 38-bit key into the two compared parts; both are
    // exact (the high part is under 2^17). The low part is compared
    // unsigned (both under 2^32): a signed comparison would order the
    // values with the top bit set wrong.
    const wantHi = (key / 0x100000000) | 0;
    const wantLo = (key & 0xFFFFFFFF) >>> 0;

    let lo = 0, hi = count - 1;

    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const p = base + 2 + mid * 12;
        const kHi = DATA[p] | (DATA[p + 1] << 8);

        if (kHi < wantHi) {
            lo = mid + 1;
        } else if (kHi > wantHi) {
            hi = mid - 1;
        } else {
            const kLo = (DATA[p + 2] | (DATA[p + 3] << 8) |
                (DATA[p + 4] << 16) | (DATA[p + 5] << 24)) >>> 0;

            if (kLo < wantLo) {
                lo = mid + 1;
            } else if (kLo > wantLo) {
                hi = mid - 1;
            } else {
                const c1 = DATA[p + 6] | (DATA[p + 7] << 8) | (DATA[p + 8] << 16);
                const c2 = DATA[p + 9] | (DATA[p + 10] << 8) | (DATA[p + 11] << 16);
                return c2 ? [c1, c2] : [c1];
            }
        }
    }

    return undefined;
}
