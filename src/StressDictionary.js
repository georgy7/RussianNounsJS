import { stressHashesA, stressHashesB } from "./settings/stressHashes.js";
import { BloomFilter } from "./utils/bloom.js";
import { Lemma, getIntGender } from "./Lemma.js";
import { toCaseNumber } from "./Case.js";
import { FEM, MASC, NEU, COM } from "./Gender.js";

const stressBloomAB = (function () {
    const hashes = new BloomFilter();
    stressHashesA.forEach(h => hashes.addInteger(h));
    stressHashesB.forEach(h => hashes.addInteger(h));
    return Object.freeze(hashes);
})();

/**
 * Creates a stress dictionary. It can be modified at runtime,
 * and those changes affect the engine instance holding it.
 *
 * @returns {Object} A stress dictionary with put(), hasStressedEndingSingular(), hasStressedEndingPlural().
 */
export function createStressDictionary() {
    const _data = new Map();
    const _bloomFilter = stressBloomAB.clone();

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

    const _toResult = ch => {
        switch (ch) {
            case 'E':
                return [true];
            case 'e':
                return [true, false];
            case 'b':
            case 's':
                return [false, true];
            default:
                return [false];
        }
    };

    return {
        /**
         * @param {RussianNouns.Lemma|Object} lemma
         * @param {string} settings Settings string in format 1234567-123456.
         * Before the dash — singular, after the dash — plural.
         * The N-th character corresponds to the N-th case
         * (1 — nominative, …, 7 — locative, the ordinal position in
         * {@link RussianNouns.CASES}).
         * Possible values for each character:
         * S — stress only on the stem;
         * s — more often on the stem;
         * b — both variants used equally often ("b" means "both");
         * e — more often on the ending;
         * E — only on the ending.
         * @throws {Error} If the value format is invalid.
         */
        put(lemma, settings) {
            const parts = settings.split('-');
            const bad = (part, len) => part.length !== len ||
                part.split('').some(x => !'SsbeE'.includes(x));

            if (parts.length !== 2 || bad(parts[0], 7) || bad(parts[1], 6)) {
                throw new Error('Bad settings format.');
            }

            const lemmaObject = Lemma.create(lemma);
            _data.set(
                _key(
                    lemmaObject._flags & 0x1FF,
                    _getYoPosition(lemmaObject),
                    lemmaObject._hash
                ),
                settings
            );
            _bloomFilter.addInteger(lemmaObject._hash);
        },

        hasStressedEndingSingular(query, grCase) {
            if (_bloomFilter.hasInteger(query._hash)) {
                const caseNumber = toCaseNumber(grCase);

                if ((caseNumber >= 1) && (caseNumber <= 7)) {
                    const v = _getOne(query);

                    if (v) {
                        const singular = v.split('-')[0];
                        return _toResult(singular[caseNumber - 1]);
                    } else if (getIntGender(query) === MASC) {
                        if (stressHashesA.has(query._hash)) {
                            return _toResult('SEESEEE'[caseNumber - 1]);
                        } else if (stressHashesB.has(query._hash)) {
                            return _toResult('SEEEEEE'[caseNumber - 1]);
                        }
                    }
                }
            }

            return [];
        },

        hasStressedEndingPlural(query, grCase) {
            if (_bloomFilter.hasInteger(query._hash)) {
                const caseNumber = toCaseNumber(grCase);

                if (caseNumber >= 1 && caseNumber <= 6) {
                    const v = _getOne(query);

                    if (v) {
                        const plural = v.split('-')[1];
                        return _toResult(plural[caseNumber - 1]);
                    } else if ((getIntGender(query) === MASC) &&
                            (stressHashesA.has(query._hash) ||
                                    (query.isAnimate() && stressHashesB.has(query._hash)))) {
                        return _toResult('E');
                    }
                }
            }

            return [];
        }
    };
}
