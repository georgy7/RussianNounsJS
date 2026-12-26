import { GenderValues, FEM, MASC, NEU, COM } from "./Gender.js";
import { calculateHash } from "./utils/hash.js";
import { bincludes, consonants, vowels } from "./utils/alphabet.js";
import { toLowerCasePortable } from "./utils/letterCase.js";
import { last, takeLast } from "./utils/strings.js";
import { endsWithSuffix } from "./utils/trie.js";
import { leftShift } from "./utils/decompress.js";
import { declinableFemaleLNames_TRIE, declinedVowelANames_TRIE } from "./settings/_nameExceptions.js";

/**
 * The canonical form of a word.
 * Objects of this class also contain grammatical and semantic information,
 * allowing to choose inflection strategies and distinguish homonyms.
 *
 * Please use `Lemma.create`
 * or `Lemma.createOrNull` instead of the constructor.
 */
export class Lemma {

    /**
     * Please use the static methods create
     * and createOrNull instead of the constructor.
     */
    constructor(o) {
        if (o instanceof Lemma) {
            this._txt = o._txt;
            this._lc = o._lc;
            this._hash = o._hash;
            this._flags = o._flags;

        } else {
            if (o.pluraleTantum) {
                this._flags = 5;
            } else {
                this._flags = 1 + GenderValues.indexOf(o.gender);
            }

            this._txt = o.text;
            this._lc = toLowerCasePortable(o.text);
            this._hash = calculateHash(this._lc);

            this._flags |= (1 << 3) * (o.indeclinable&1);
            this._flags |= (1 << 4) * (o.animate&1);
            this._flags |= (1 << 5) * (o.surname&1);
            this._flags |= (1 << 6) * (o.name&1);
            this._flags |= (1 << 7) * (o.patronymic&1);
            this._flags |= (1 << 8) * (o.transport&1);

            this._flags |= leftShift(16) * (
                2 + calculateDeclension(this._lc, o.pluraleTantum, getIntGender(this), o.indeclinable,
                    (o.surname & 1) + ((o.name & 1) << 1) + ((o.animate & 1) << 2))
            );
        }
    }

    /**
     * If the parameter is already a lemma, returns the same object, not a copy.
     *
     * @param {RussianNouns.Lemma|Object} o
     * @throws {Error} Errors from the lemma constructor.
     * @returns {RussianNouns.Lemma}
     */
    static create(o) {
        if (o instanceof this) {
            return o;
        }

        const err = validateCreateLemma(o);
        if (err) {
            throw new Error(err);
        }

        return Object.freeze(new this(o));
    }

    /**
     * Create a lemma with minimal overhead.
     *
     * @param {Object} options
     * @returns {RussianNouns.Lemma|null}
     */
    static createOrNull(options) {
        return (null === validateCreateLemma(options)) ?
                Object.freeze(new this(options)) :
                null;
    }

    equals(o) {
        return (o instanceof Lemma)
            && (this._flags === o._flags)
            && (this.lower() === o.lower());
    }

    text() {
        return this._txt;
    }

    lower() {
        return this._lc;
    }

    /**
     * Returns a copy of this lemma with a different text.
     * All flags are preserved; the declension is recalculated.
     * Used for the components of hyphenated surnames.
     *
     * @param {string} text A non-empty string.
     * @returns {RussianNouns.Lemma} A frozen lemma.
     * @throws {Error} If the text is missing or empty.
     */
    derive(text) {
        if (badText(text)) {
            throw new Error('A text is required.');
        }
        const l = new Lemma(this);
        l._txt = text;
        l._lc = toLowerCasePortable(text);
        l._hash = calculateHash(l._lc);
        const nameFlags =
            ((l._flags >> 5) & 1) +            // surname -> bit 0
            (((l._flags >> 6) & 1) << 1) +     // name -> bit 1
            (((l._flags >> 4) & 1) << 2);      // animate -> bit 2
        l._flags = (l._flags & ((1 << 16) - 1)) |
            leftShift(16) * (2 + calculateDeclension(
                l._lc, this.isPluraleTantum(), getIntGender(l), this.isIndeclinable(), nameFlags));
        return Object.freeze(l);
    }

    isPluraleTantum() {
        return 5 === (0b111 & this._flags);
    }

    getGender() {
        const i = getIntGender(this);
        if ((i >= 1) && (i <= 4)) {
            return GenderValues[i-1];
        }
    }

    isIndeclinable() {
        return ((1 << 3) & this._flags) !== 0;
    }

    isAnimate() {
        return (((1 << 4) & this._flags) !== 0) || this.isASurname() || this.isAName() || this.isAPatronymic();
    }

    isASurname() {
        return ((1 << 5) & this._flags) !== 0;
    }

    isAName() {
        return ((1 << 6) & this._flags) !== 0;
    }

    isATransport() {
        return ((1 << 8) & this._flags) !== 0;
    }

    isAPatronymic() {
        return ((1 << 7) & this._flags) !== 0;
    }

    /**
     * Noun declension.
     *
     * Possible values:
     * + -1 — indeclinable, mostly loanwords;
     * + 0 — mixed declension ("путь" and "дитя");
     * + 1 — masculine and neuter without ending;
     * + 2 — words ending in "а", "я" (m., f. and common gender);
     * + 3 — feminine without ending; words ending in "мя".
     *
     * The concept of "declension" is hard to apply to plurale tantum words,
     * so this method returns -2 for them (instead of undefined).
     */
    getDeclension() {
        return (this._flags >> 16) - 2;
    }

    /**
     * Returns the "school" declension variant:
     * "вода" — first declension; "стол", "окно" — second declension.
     */
    getSchoolDeclension() {
        const d = this.getDeclension();

        if (d === 1) {
            return 2;
        } else if (d === 2) {
            return 1;
        } else {
            return d;
        }
    }
}


export function getIntGender(lemma) {
    return 0b111 & lemma._flags;
}


export function fastClone(lemma, newText) {
    const lemmaCopy = new Lemma(lemma);
    lemmaCopy._txt = newText;
    lemmaCopy._lc = toLowerCasePortable(newText);
    lemmaCopy._hash = calculateHash(lemmaCopy.lower());
    // Declension is not updated here because
    // everywhere I use this function, I already know
    // what declension will result.
    return Object.freeze(lemmaCopy);
}

// A lemma text must be a non-empty string. Shared by the regular
// validation and Lemma.derive.
const badText = (text) =>
    (typeof text !== 'string') || (text.length === 0);

/**
 * @param o A plain old JavaScript object.
 * @returns {string|null} Error description in English, or null.
 */
function validateCreateLemma(o) {
    if (null == o) {
        return 'No parameters specified.';
    }

    // A non-object (a number, a boolean, a string, ...) is rejected
    // up front: the checks below read o[field] properties, and some
    // engines (Espruino) throw when a property is accessed on a
    // Boolean or Number primitive.
    if (typeof o !== 'object') {
        return 'A text is required.';
    }

    for (let fieldName of [
        'pluraleTantum',
        'indeclinable', 'animate',
        'surname', 'name', 'patronymic', 'transport'
    ]) {
        const check = x => (null != x) && (typeof x != 'boolean');
        if (check(o[fieldName])) {
            return '' + fieldName + ' must be boolean.';
        }
    }

    if (badText(o.text)) {
        return 'A text is required.';
    }

    if (!o.pluraleTantum) {
        if (o.gender == null) {
            return 'A grammatical gender required.';
        }

        if (!GenderValues.includes(o.gender)) {
            return 'Bad grammatical gender.';
        }
    }

    return null;
}


function calculateDeclension(lcWord, pluraleTantum, gender, indeclinable, nameFlags) {
    if (pluraleTantum) {
        return -2; // undefined
    }

    if (indeclinable) {
        return -1;
    }

    // Personal names, surnames and patronymics: many borrowed word
    // forms are indeclinable (the petrovich-eval convention, which
    // matches common usage: «у Жванко», «у Али», «у Адель»).
    if (nameFlags) {
        const surname = (nameFlags & 1) !== 0;
        const name = (nameFlags & 2) !== 0;
        const t = last(lcWord);
        const ay = (t === "а" || t === "я");

        if (name && bincludes(vowels, t) && !ay) {
            // Names ending in a vowel other than -а/-я (Али, Клоэ).
            return -1;
        }
        if (name && t === 'а' && bincludes(vowels, takeLast(lcWord, 2)[0]) &&
                !endsWithSuffix(lcWord, declinedVowelANames_TRIE, true)) {
            // Names in vowel + -а (Леа, Андреа, Наталиа) are indeclinable.
            return -1;
        }
        if ((name || surname) && (gender === FEM || gender === COM)) {
            if (bincludes(vowels, t) && !ay) {
                // Feminine surname forms ending in -о/-е/-и/-у (Жванко,
                // Брегвадзе, Авалиани) are the same word as the masculine
                // one and are indeclinable.
                return -1;
            }
            if (lcWord.endsWith('ль') && !endsWithSuffix(lcWord, declinableFemaleLNames_TRIE, true)) {
                // Feminine names/surnames in -ль (Адель, Гузел). The same
                // words used as masculine names are declined (Адель м.:
                // Аделя, Аделю, Аделем).
                return -1;
            }
        }
        if (surname && gender === MASC &&
                (t === 'е' || t === 'ё' || t === 'э' || t === 'и')) {
            // Masculine surname forms in -е/-и (Орджоникидзе, Авалиани).
            return -1;
        }
    }

    const t = last(lcWord);
    switch (gender) {
        case FEM:
            return t === "а" || t === "я" ? 2 :
                bincludes(consonants, t) ? -1 : 3;

        case MASC:
            return t === "а" || t === "я" ? 2 :
                lcWord === "путь" ? 0 : 1;

        case NEU:
            return ['дитя', 'полудитя'].includes(lcWord) ? 0 :
                takeLast(lcWord, 2) === "мя" ? 3 : 1;

        case COM:
            if (t === 'а' || t === 'я') {
                return 2;
            } else if (t === 'и') {
                return -1;
            }
            return 1;

        default:
            return -2; // Error
    }
}


export function createLemma(o) {
    return Lemma.create(o);
}

export function createLemmaOrNull(o) {
    return Lemma.createOrNull(o);
}
