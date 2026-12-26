export class BloomFilter {
    constructor() {
        this._filter = new Uint8ClampedArray(512); // 4096 bits
    }

    addInteger(x) {
        this._filter[bytePos(_h1(x))] |= bitMask(_h1(x));
        this._filter[bytePos(_h2(x))] |= bitMask(_h2(x));
    }

    hasInteger(x) {
        return !!(this._filter[bytePos(_h1(x))] & bitMask(_h1(x)))
            && !!(this._filter[bytePos(_h2(x))] & bitMask(_h2(x)));
    }

    clone() {
        const result = new BloomFilter();
        result._filter = Uint8ClampedArray.from(this._filter);
        return result;
    }
}

/**
 * The byte-string variant of hasInteger() for precomputed filters:
 * the filter is a 512-byte region of the shared data blob (packed by
 * scripts/prebuildTries.js). All the library's Bloom filters are the
 * same size, so the region carries no header - just the offset.
 *
 * @param {Uint8Array} data The data blob (settings/_data.js).
 * @param {number} off The byte offset of the filter within the blob.
 * @param {number} x The 32-bit DJB2 hash to check.
 * @returns {boolean} True if the hash is possibly in the set.
 */
export function bloomHasBytes(data, off, x) {
    return !!(data[off + bytePos(_h1(x))] & bitMask(_h1(x)))
        && !!(data[off + bytePos(_h2(x))] & bitMask(_h2(x)));
}

/**
 * Two independent 12-bit hash derivations from a 32-bit DJB2 hash.
 * _h1 uses the lower 12 bits; _h2 folds the upper 20 bits.
 * Together they cover all 32 bits of the input, maximising independence.
 */
function _h1(h) {
    return h & 0x0FFF;
}
function _h2(h) {
    return ((h >>> 12) ^ (h >>> 24)) & 0x0FFF;
}

function bytePos(index) {
    return index >>> 3;
}

function bitMask(index) {
    return 1 << (7 - (index & 7));
}
