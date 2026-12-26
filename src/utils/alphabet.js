export const LOWERCASE_A = 'а'.charCodeAt(0);
export const UPPERCASE_A = 'А'.charCodeAt(0);

export const LOWERCASE_YO = 'ё'.charCodeAt(0);
export const UPPERCASE_YO = 'Ё'.charCodeAt(0);

export const HYPHEN = 0x2D;

export const UNICODE = 0x0401 === UPPERCASE_YO;

export const UPPERCASE_RANGE2_START = UNICODE ? 0x0400 : UPPERCASE_YO;
export const UPPERCASE_RANGE2_END = UNICODE ? 0x040F : UPPERCASE_YO;

export const LOWERCASE_RANGE2_START = UNICODE ? 0x0450 : LOWERCASE_YO;
export const LOWERCASE_RANGE2_END = UNICODE ? 0x045F : LOWERCASE_YO;

export const RANGE2_DIFF = LOWERCASE_RANGE2_START - UPPERCASE_RANGE2_START;

export function lcBit(lcChar) {
    const code = lcChar.charCodeAt(0);
    const offset = code - LOWERCASE_A;

    // Without ё, the Russian alphabet consists of 32 letters.
    return (code === LOWERCASE_YO) ? 0b100000 : // ё → е
            ((offset === (0x1F & offset)) ? (1 << offset) : 0);
}

export function bincludes(mask, lcChar) {
    return (mask & lcBit(lcChar)) !== 0;
}

/**
 * Build a bitmask of letters for initializing module-level constants
 * (the Russian alphabet without the yo/e distinction has 32 letters,
 * so the mask fits in a 32-bit integer; bit n = the nth letter from а).
 * @param {string} letters - lowercase letters (ё is treated as е)
 * @returns {number}
 */
export function letterMask(letters) {
    let mask = 0;
    for (let i = 0; i < letters.length; i++) {
        mask |= lcBit(letters[i]);
    }
    return mask;
}

// The vowels are few, but scattered over the whole alphabet (from
// а to я), so the consonants are computed as the inverse of the
// vowels mask; the trailing (1 << 26) - 1 cuts off the end of the
// alphabet to drop the hard sign ъ and the soft sign ь, which are
// neither vowels nor consonants.
export const vowels = letterMask('аеиоуыэюя');
export const consonants = (~vowels) & ((1 << 26) - 1);
// й is a consonant, but it behaves specially, so the rules often
// need consonants without it.
export const consonantsExceptJ = consonants ^ (1 << 9);

function isVowel(lcChar) {
    return bincludes(vowels, lcChar);
}

export function vowelCount(lcString) {
    return lcString.split('').filter(isVowel).length;
}
