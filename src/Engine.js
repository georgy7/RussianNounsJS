import { toCaseNumber } from "./Case.js";
import { Lemma } from "./Lemma.js";
import { makeDefaultStressDictionary } from "./settings/defaultStressDictionary.js";
import { decline0 } from "./rules/decline0.js";
import { decline1, toLocativeSingular1 } from "./rules/_decline1.js";
import { decline2 } from "./rules/decline2.js";
import { decline3 } from "./rules/decline3.js";
import { pluralize } from "./rules/pluralize.js";
import { declinePlural } from "./rules/_declinePlural.js";
import { locativeDictionary, toLocativeDictionaryKey } from "./settings/locativeDictionary.js";
import { hyphenPartExceptions_TRIE } from "./settings/_nameExceptions.js";
import { endsWithSuffix } from "./utils/trie.js";
import { LocativeForm, extractPreposition, extractDeclensionType, extractAttributes } from "./LocativeForm.js";
import { toLowerCaseRu, capitalizeAll } from './utils/letterCase.js';
import { PREP } from './caseNumbers.js';

export class Engine {

    /**
     * @description Stress dictionary. Can be modified at runtime.
     * @type {Object}
     */
    sd = makeDefaultStressDictionary();

    /**
     * @param {RussianNouns.Lemma|Object} lemma Nominative singular word with metadata.
     * @param {string|number} grammaticalCase Case name (one of the `Case` values)
     * or its number (1 — nominative ... 7 — locative; the ordinal position
     * in `CASES`).
     * @param {string} pluralForm Plural form.
     * If provided, the result will be in plural.
     * Ignored for plurale tantum.
     * @returns {Array} Array, since there can be secondary genitive and accusative cases. Feminine
     * nouns in instrumental can have either -ей/-ой or -ею/-ою endings.
     * The second prepositional case (locative) is not included in the prepositional.
     * An unknown case (a case name not in `CASES` or a number outside 1..7)
     * yields an empty result `[undefined]`, no exception is thrown.
     */
    decline(lemma, grammaticalCase, pluralForm) {
        const lemmaObject = Lemma.create(lemma);

        const shouldBeCapitalized = pluralForm ?
                (toLowerCaseRu(pluralForm.charAt(0)) !== pluralForm.charAt(0)) :
                (lemmaObject.lower().charCodeAt(0) !== lemmaObject.text().charCodeAt(0));

        const forms = declineAsList(this, lemmaObject, grammaticalCase, pluralForm);

        // Unknown case: the internal switch has no matching branch and
        // the result is undefined — return it as-is, do not capitalize.
        return (forms[0] === undefined) ? forms : capitalizeAll(shouldBeCapitalized, forms);
    }

    /**
     * @param {RussianNouns.Lemma|Object} lemma
     * @returns {Array}
     */
    pluralize(lemma) {
        const o = Lemma.create(lemma);

        if (o.isPluraleTantum()) {
            return [o.text()];
        } else {
            const capital = o.lower().charCodeAt(0) !== o.text().charCodeAt(0);
            return capitalizeAll(capital, pluralize(this, o));
        }
    }

    /**
     * Experimental feature!
     * Designed for singular only.
     *
     * Returns word forms with conditions for their usage (a mix of
     * semantic classes and some syntactic circumstances).
     *
     * The so-called attributes in LocativeForm objects are conjunctive.
     * That is, for a word form with a preposition to be applicable, all listed
     * predicates (attributes, conditions) must be true.
     *
     * Among true sets of predicates, more specific ones
     * (the same sets with extra predicates) shadows less specific ones.
     * It's like CSS specificity.
     *
     * @param {RussianNouns.Lemma|Object} lemma
     * @returns {Array} Array of LocativeForm objects.
     * May be empty if the locative singular matches the prepositional or is meaningless.
     */
    getLocativeForms(lemma) {
        const engine = this;
        const o = Lemma.create(lemma);
        const declension = o.getDeclension();

        if ((declension >= 0) && (declension <= 3)) {
            const configs = locativeDictionary.get(toLocativeDictionaryKey(o));
            if (configs instanceof Array) {
                return configs.map(config => new LocativeForm(
                    extractPreposition(config),
                    toLocativeSingular(engine, declension, o, extractDeclensionType(config)),
                    extractAttributes(config)
                ));
            }
        }

        return [];
    }
}

function declineAsList(engine, lemma, grCase, pluralForm) {
    const r = decline(engine, lemma, grCase, pluralForm);
    if (r instanceof Array) {
        return r;
    }
    return [r];
}

function decline(engine, lemma, grCase, pluralForm) {
    const word = lemma.text();
    const caseNumber = toCaseNumber(grCase);

    // Hyphenated surnames: inflect the components separately
    // (Римский-Корсаков → Римского-Корсакова; Бонч-Бруевич,
    // Сухово-Кобылин — leading fragments stay unchanged).
    if (!pluralForm && lemma.isASurname() && lemma.lower().includes('-')) {
        return lemma.text().split('-').map(part => {
            // An empty component (a word like '-А' or 'А-') stays as-is.
            if ((part === '') || endsWithSuffix(part.toLowerCase(), hyphenPartExceptions_TRIE, true)) {
                return part;
            }
            // A component may yield several variants (Римской/Римскою) —
            // take the first one, as the references do.
            const r = decline(engine, lemma.derive(part), caseNumber, undefined);
            return Array.isArray(r) ? r[0] : r;
        }).join('-');
    }

    const declension = lemma.getDeclension();

    if (lemma.isIndeclinable()) {
        return word;
    }

    if (lemma.isPluraleTantum()) {
        return declinePlural(engine, lemma, caseNumber, word);
    } else if (pluralForm) {
        return declinePlural(engine, lemma, caseNumber, pluralForm);
    }

    switch (declension) {
        case -1:
            return word;
        case 0:
            return decline0(engine, lemma, caseNumber);
        case 1:
            return decline1(engine, lemma, caseNumber);
        case 2:
            return decline2(engine, lemma, caseNumber);
        case 3:
            return decline3(engine, lemma, caseNumber);
    }
}

function toLocativeSingular(engine, declension, lemma, declensionType) {
    switch (declension) {
        case 0:
            return decline0(engine, lemma, PREP);
        case 1:
            return toLocativeSingular1(engine, lemma, declensionType);
        case 2:
            return decline2(engine, lemma, PREP);
        case 3:
            return decline3(engine, lemma, PREP);
    }
}
