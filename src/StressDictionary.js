import { stressHashesA, stressHashesB, stressBloomAB } from "./settings/_stressHashes.js";
import { DATA } from "./settings/_data.js";
import { bloomHasBytes } from "./utils/bloom.js";
import { Lemma, getIntGender } from "./Lemma.js";
import { toCaseNumber } from "./Case.js";
import { MASC } from "./Gender.js";

/**
 * The stress state of one case, as a 2-bit number.
 *
 * The scale answers the question "where is the stress, and how
 * firmly": the higher the value, the stronger the stress on the
 * ending. "b" (both variants used equally often) is indistinguishable
 * from "s" in this code, so both map to STEM_MORE.
 *
 * The library code uses the named constants below directly (they are
 * internal, and get folded into literals by the minifier); the public
 * API exposes the same values gathered in the Stress object.
 */

/** No entry for the lemma (the old empty-array result). */
export const NO_DATA = -1;
/** 'S' - the stress is on the stem only, no stressed ending. */
export const STEM = 0;
/** 's' or 'b' - more often on the stem (both variants occur). */
export const STEM_MORE = 1;
/** 'e' - more often on the ending. */
export const ENDING_MORE = 2;
/** 'E' - the stress is on the ending only. */
export const ENDING = 3;

/**
 * The stress states, as exposed by the public API.
 *
 * @enum {number}
 */
export const Stress = Object.freeze({
    NO_DATA, STEM, STEM_MORE, ENDING_MORE, ENDING
});

// The legacy settings characters mapped to the states above.
const _CHAR_STATE = { S: STEM, s: STEM_MORE,
    b: STEM_MORE, e: ENDING_MORE, E: ENDING };

// A lemma carries 13 case settings (7 singular, 6 plural); each is
// 2 bits, so the whole record is one integer up to 0x3FFFFFF.
const _CASES = 13;
const _SETTINGS_MASK = 0x3FFFFFF;

// The 1-based case number to the shift of its 2 bits: the nominative
// singular occupies the two highest bits, and the prepositional
// plural the two lowest.
const _stateOf = (value, caseNumber) =>
    (value >> (2 * (_CASES - caseNumber))) & 3;

// Binary search over a sorted 4-byte hash table section of the shared
// data blob ([count:2][hash:4 LE] * count, packed by
// scripts/prebuildTries.js). Both the table values and the query hash
// span the full 32-bit range of calculateHash, so the comparison is
// unsigned (the table value is normalized with >>> 0; the query hash
// is already a non-negative double under 2^32).
const _hashInTable = (offset, hash) => {
    const count = DATA[offset] | (DATA[offset + 1] << 8);
    let lo = 0, hi = count - 1;

    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const p = offset + 2 + mid * 4;
        const h = (DATA[p] | (DATA[p + 1] << 8) | (DATA[p + 2] << 16) |
            (DATA[p + 3] << 24)) >>> 0;

        if (h < hash) {
            lo = mid + 1;
        } else if (h > hash) {
            hi = mid - 1;
        } else {
            return true;
        }
    }

    return false;
};

// Parse the legacy settings string ("SsbeE SsbeE" per part, 7 + 6
// characters around a dash) into the settings integer.
const _parseSettings = (settings) => {
    const parts = settings.split('-');
    let value = 0;

    for (let part = 0; part < 2; part++) {
        const len = (part === 0) ? 7 : 6;
        const chars = parts[part];

        if (typeof chars !== 'string' || chars.length !== len) {
            throw new Error('Bad settings format.');
        }
        for (let i = 0; i < len; i++) {
            const state = _CHAR_STATE[chars[i]];
            if (state === undefined) {
                throw new Error('Bad settings format.');
            }
            value |= state << (2 * (_CASES - 1 - part * 7 - i));
        }
    }

    return value;
};

/**
 * Creates a stress dictionary. It can be modified at runtime,
 * and those changes affect the engine instance holding it.
 *
 * @returns {Object} A stress dictionary with put(), hasStressedEndingSingular(), hasStressedEndingPlural().
 */
export function createStressDictionary() {
    const _data = new Map();

    // The default table (the shared data blob) is static, so the hashes
    // added by put() at runtime are tracked separately; the Set is
    // created lazily, only when put() is called.
    let _added = null;

    // The gate of the lookup: the static 512-byte Bloom filter of the
    // default word hashes (a section of the shared data blob) plus the
    // runtime additions.
    const _gate = (hash) =>
        bloomHasBytes(DATA, stressBloomAB, hash)
            || (_added !== null && _added.has(hash));

    // A key: [9-bit flags][8-bit ё-position][31-bit word hash],
    // fits into the Number safe integer range. The flags cover the basic
    // bits (gender, indeclinable, animate) and the special ones
    // (surname, name, patronymic, transport).
    const _key = (flags, yoPosition, hash) => {
        return (((flags & 0x1FF) << 8) | (yoPosition & 0xFF)) * 0x100000000 + hash;
    };

    const _getYoPosition = (lemma) => {
        return (lemma.lower().indexOf('ё') + 1) & 0xFF;
    };

    // A two-level lookup: first — an exact match on all flags;
    // then, if nothing is found, a query with special attributes falls
    // back to a general entry that was stored without them.
    const _getOne = (query) => {
        const hash = query._hash;
        const yoPosition = _getYoPosition(query);
        const flags = query._flags & 0x1FF;
        const exact = _data.get(_key(flags, yoPosition, hash));
        if (exact !== undefined) {
            return exact;
        }
        return _data.get(_key(flags & 0b11111, yoPosition, hash));
    };

    return {
        /**
         * @param {RussianNouns.Lemma|Object} lemma
         * @param {number|string} settings Either the settings integer
         * (0x000000 - 0x3FFFFFF: 13 cases, 2 bits each, the nominative
         * singular in the two highest bits, the prepositional plural in
         * the two lowest; the bits are the {@link RussianNouns.Stress}
         * values), or the legacy settings string in the format
         * 1234567-123456. Before the dash — singular, after the dash —
         * plural. The N-th character corresponds to the N-th case
         * (1 — nominative, …, 7 — locative, the ordinal position in
         * {@link RussianNouns.CASES}). Possible values for each
         * character: S — stress only on the stem; s — more often on the
         * stem; b — both variants used equally often ("b" means
         * "both"); e — more often on the ending; E — only on the
         * ending.
         * @throws {Error} If the value format is invalid.
         */
        put(lemma, settings) {
            const value = (typeof settings === 'number')
                ? settings
                : _parseSettings(settings);

            if (value < 0 || value > _SETTINGS_MASK
                    || value !== (value | 0)) {
                throw new Error('Bad settings format.');
            }

            const lemmaObject = Lemma.create(lemma);
            _data.set(
                _key(
                    lemmaObject._flags & 0x1FF,
                    _getYoPosition(lemmaObject),
                    lemmaObject._hash
                ),
                value
            );
            if (_added === null) {
                _added = new Set();
            }
            _added.add(lemmaObject._hash);
        },

        /**
         * @param {RussianNouns.Lemma|Object} query
         * @param {string|number} grCase
         * @returns {number} The {@link RussianNouns.Stress} value of the
         * requested case (0 - 3), or {@link Stress.NO_DATA} (-1) if the
         * lemma has no entry.
         */
        hasStressedEndingSingular(query, grCase) {
            if (_gate(query._hash)) {
                const caseNumber = toCaseNumber(grCase);

                if ((caseNumber >= 1) && (caseNumber <= 7)) {
                    const v = _getOne(query);

                    if (v !== undefined) {
                        return _stateOf(v, caseNumber);
                    } else if (getIntGender(query) === MASC) {
                        if (_hashInTable(stressHashesA, query._hash)) {
                            return ((0b11101100 >> caseNumber) & 1) * ENDING;    // SEESEEE
                        } else if (_hashInTable(stressHashesB, query._hash)) {
                            return ((0b11111100 >> caseNumber) & 1) * ENDING;    // SEEEEEE
                        }
                    }
                }
            }

            return NO_DATA;
        },

        /**
         * @param {RussianNouns.Lemma|Object} query
         * @param {string|number} grCase
         * @returns {number} The {@link RussianNouns.Stress} value of the
         * requested case (0 - 3), or {@link Stress.NO_DATA} (-1) if the
         * lemma has no entry.
         */
        hasStressedEndingPlural(query, grCase) {
            if (_gate(query._hash)) {
                const caseNumber = toCaseNumber(grCase);

                if (caseNumber >= 1 && caseNumber <= 6) {
                    const v = _getOne(query);

                    if (v !== undefined) {
                        return _stateOf(v, caseNumber + 7);
                    } else if ((getIntGender(query) === MASC) &&
                            (_hashInTable(stressHashesA, query._hash) ||
                                    (query.isAnimate() && _hashInTable(stressHashesB, query._hash)))) {
                        return ENDING;
                    }
                }
            }

            return NO_DATA;
        }
    };
}
