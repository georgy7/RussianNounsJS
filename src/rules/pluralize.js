/**
 * Plural form generation for Russian nouns.
 *
 * This module handles nominative plural forms for all declensions
 * and genders. It uses a "priority rules" pattern: a series of
 * test/handler pairs evaluated in order. The first matching rule wins.
 *
 * Performance: Bloom filters and reversed tries ensure O(1) lookup
 * for suffix matching and exception lists. The critical path remains
 * fast because rules are ordered by frequency.
 *
 * Bitmask note: letter bitmasks use the order of Russian alphabet letters
 * (bit n = the n-th letter from "а", without Ё, which is equal to "е").
 */

import { FEM, MASC, NEU, COM } from '../Gender.js';
import { Stress } from '../StressDictionary.js';
import { getIntGender } from '../Lemma.js';
import { getNounStem, isMobileOWord, egoEndings, egoSoftTree, cStem, stemsByStress, sibilantVelarLetters } from './_common.js';
import { softD1, isAdjectiveLike } from './_decline1.js';
import { specialD3 } from './decline3.js';
import { endsWithSuffix } from '../utils/trie.js';
import { unique } from '../utils/lists.js';
import { bincludes, vowels } from '../utils/alphabet.js';
import { toLowerCaseRu, upperLike } from '../utils/letterCase.js';
import { init, last, takeLast, dropLast, hasChar, endsWithAny, unYo } from '../utils/strings.js';
import { getPluralForms } from '../settings/irregularNouns.js';
import { NOM } from '../caseNumbers.js';
import {
    YA_D1_SOFT_STEM_TRIE,
    matchesAYaWords2,
    getAYaWordsCategory,
    isYa2Pattern,
    isYa3Pattern,
    isSynChelovek,
    isAnimateYonok,
    isAnimateOnok,
    isYiWord,
    isBarin,
    isBoyar,
    isTset,
    isShchenok,
    isRebenok,
    isZarya,
    isAyaWord,
    isKoChoWord,
    isImoyeWord,
    isEeeWord,
    isOieWithHardStem,
    isIieWord,
    isVyeWord,
    isSoftSignOnlyNeuter,
    isLeReWord,
    isTransportSudno,
    isYonokFamily,
    isShchupaltsye
} from '../settings/_pluralizeConfig.js';

const NOMINATIVE = NOM;

// ============================================================
// Helper: Yo-stem generator
// ============================================================

const singleEYo = s => (s.replace(/[^её]/g, '').length === 1);

const reYo = (str, lowerCaseString) => {
    const index = Math.max(
        lowerCaseString.lastIndexOf('е'),
        lowerCaseString.lastIndexOf('ё')
    );
    // str[index] -> substring: a char taken from str[i]/charAt on a high-byte
    // string is "tainted" on Espruino (2v29) and corrupts the concat below;
    // substring() results are clean (see Espruino_bug_report/min_repro.js).
    const r = upperLike('ё', str.substring(index, index + 1));
    return str.substring(0, index) + r + str.substring(index + 1);
};

/**
 * Generate yo/unYo variants based on stress pattern.
 * @param {Object} engine - Engine instance
 * @param {Object} lemma - Lemma object
 * @param {function} f - Transform function (receives stem)
 * @returns {Array<string>}
 */
function yoStem(engine, lemma, stem, lcStem, f) {
    const stressState = engine.sd.hasStressedEndingPlural(lemma, NOMINATIVE);
    // The stem-stressed variant (reYo for a single е/ё, the plain stem
    // otherwise) and the stressed-ending variant (unYo, е).
    const yo = () => (singleEYo(lcStem) ? f(reYo(stem, lcStem)) : f(stem));

    switch (stressState) {
        case Stress.STEM_MORE: // 's'/'b': both variants, stem-stressed first
            return [yo(), f(unYo(stem))];
        case Stress.ENDING_MORE: // 'e': both variants, stressed ending first
            return [f(unYo(stem)), yo()];
        case Stress.ENDING: // 'E': the stressed ending only
            return [f(unYo(stem))];
        case Stress.STEM: // 'S': the stem-stressed variant only
            return [yo()];
        default: // NO_DATA: the plain stem
            return [f(stem)];
    }
}

// ============================================================
// Helper: Yeru or Ii stem generator
// ============================================================

/**
 * Generate Yeru (ы/и) variants based on phonetic constraints.
 * @param {Object} engine - Engine instance
 * @param {Object} lemma - Lemma object
 * @param {string} stem - Noun stem
 * @param {string} lcStem - Lowercase stem
 * @param {string} lcWord - Lowercase word
 * @param {number} stressedEnding - The plural-nominative stress state
 * (StressDictionary.Stress value, or NO_DATA)
 * @param {string} simpleFirstPart - Simplified first part of stem
 * @returns {string[]}
 */
function yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart) {
    const result = [];
    const softPatronymic = () => (lcWord.endsWith('евич') || lcWord.endsWith('евна'))
        && (lcWord.indexOf('ье') >= 0);

    function softPatronymicForm2() {
        const part = simpleFirstPart;
        const index = toLowerCaseRu(part).indexOf('ье');
        // substring, not part[index]: avoids the Espruino tainted-char
        // corruption on the concat below (see min_repro.js).
        const r = upperLike('и', part.substring(index, index + 1));
        return part.substring(0, index) + r + part.substring(index + 1);
    }

    if (bincludes(sibilantVelarLetters, last(lcStem))  // sibilant or velar
        || hasChar('яйь', last(lcWord))
        || endsWithAny(lcWord, ['сосед'])) {

        if (softPatronymic()) {
            result.push(softPatronymicForm2() + 'и');
            result.push(simpleFirstPart + 'и');
        } else {
            result.push(...stemsByStress(stressedEnding, simpleFirstPart, s => s + 'и'));
        }

    } else if (last(lcWord) === 'ц') {
        result.push(cStem(word, lemma) + 'цы');

    } else {

        if (softPatronymic()) {
            result.push(softPatronymicForm2() + 'ы');
            result.push(simpleFirstPart + 'ы');
        } else {
            result.push(...stemsByStress(stressedEnding, simpleFirstPart, s => s + 'ы'));
        }

    }

    return result;
}

// ============================================================
// Main: Pluralize function
// ============================================================

/**
 * Generate nominative plural forms for a Russian noun.
 *
 * @param {RussianNouns.Engine} engine - The declension engine
 * @param {RussianNouns.Lemma} lemma - The lemma to pluralize
 * @returns {string[]} Array of plural forms
 */
export function pluralize(engine, lemma) {
    const word = lemma.text();
    const lcWord = lemma.lower();

    // Step 1: Check for stressed ending override
    const stressedEnding = engine.sd
        .hasStressedEndingPlural(lemma, NOMINATIVE);

    // Step 2: Get the noun stem
    const stem = getNounStem(lemma, lcWord, stressedEnding);
    const lcStem = toLowerCaseRu(stem);

    // Step 3: Handle special cases first

    // Rule 0: Words ending in -яя take -ие
    if (lcWord.endsWith('яя')) {
        return [dropLast(word, 2) + 'ие'];
    }

    // Rule 1: Simple stem for vowel clusters
    const simpleFirstPart = (('й' === last(lcWord) || bincludes(vowels, last(lcWord))) && bincludes(vowels, last(init(lcWord))))
        ? init(word)
        : stem;

    // Rule 2: Get irregular forms (high priority)
    const irregularPluralForms = getPluralForms(lemma, lcWord);
    if (irregularPluralForms) {
        return irregularPluralForms;
    }

    // Rule 3: Get gender and declension
    const gender = getIntGender(lemma);
    const declension = lemma.getDeclension();

    // ============================================================
    // Declension -1: Indeclinable words
    // ============================================================
    if (declension === -1) {
        return [word];
    }

    // ============================================================
    // Declension 0: Mixed declension (путь, дитя)
    // ============================================================
    if (declension === 0) {
        if (lcWord === 'путь') {
            return ['пути'];
        } else if (lcWord.endsWith('дитя')) {
            return [dropLast(word, 3) + 'ети'];
        }
        // As in decline0: the only words with different declensions are
        // «путь» and «дитя» (neuter words in -мя go to the third declension),
        // so this branch is reachable only due to a bug. We treat the word
        // as indeclinable instead of throwing an exception.
        return [word];
    }

    // ============================================================
    // Declension 1: Masculine & Neuter (no ending or short ending)
    // ============================================================
    if (declension === 1) {
        return pluralizeDeclension1(engine, lemma, word, lcWord, stem, lcStem,
            stressedEnding, simpleFirstPart, gender);
    }

    // ============================================================
    // Declension 2: Feminine (ending in -а/-я)
    // ============================================================
    if (declension === 2) {
        return pluralizeDeclension2(engine, lemma, word, lcWord, stem, lcStem,
            stressedEnding, simpleFirstPart, gender);
    }

    // ============================================================
    // Declension 3: Soft declension (мать, дочь, -мя words)
    // ============================================================
    if (declension === 3) {
        return pluralizeDeclension3(engine, lemma, word, lcWord, stem, lcStem,
            stressedEnding, simpleFirstPart, gender);
    }

    // Fallback
    return [word];
}

// ============================================================
// Declension 1 pluralization
// ============================================================

/**
 * Pluralize declension 1 words (masculine & neuter).
 */
function pluralizeDeclension1(engine, lemma, word, lcWord, stem, lcStem,
    stressedEnding, simpleFirstPart, gender) {

    const result = [];
    const softStemD1 = (last(lcStem) === 'ь')
        ? stem
        : (
            (last(lcStem) === 'к') ? (init(stem) + 'чь') : (
                (last(lcStem) === 'г') ? (init(stem) + 'зь') : (
                    (last(lcWord) === 'й') ? init(word) : (
                        (endsWithAny(lcWord, ['рь', 'ль'])) ? stem : (stem + 'ь')
                    )
                )
            )
        );

    // Rule M1: yaD1 soft stem words
    if (endsWithSuffix(lcWord, YA_D1_SOFT_STEM_TRIE, true)) {
        result.push(softStemD1 + 'я');
        return unique(result);
    }

    // --- Masculine gender ---
    if (gender === MASC) {
        // Rule M2: Syn/Chelovek type words
        const synChelovek = isSynChelovek(lcWord, lemma);
        if (synChelovek === 'сын') {
            result.push('сыновья');
            result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
            return unique(result);
        }
        if (synChelovek === 'человек') {
            result.push('люди');
            result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
            return unique(result);
        }

        // Rule M3: ya2 pattern (soft stem + я)
        if (isYa2Pattern(lcWord, lemma)) {
            result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
            result.push(softStemD1 + 'я');
            return unique(result);
        }

        // Rule M4: ya3 pattern (soft stem only)
        if (isYa3Pattern(lcWord)) {
            result.push(softStemD1 + 'я');
            return unique(result);
        }

        // Rule M5: aYaWords family (words ending in -а/-я in plural)
        const aYaCategory = getAYaWordsCategory(lcWord);
        const matchesAYaWords2Flag = matchesAYaWords2(lcWord, lemma);

        if (aYaCategory !== 0 || matchesAYaWords2Flag) {
            if (aYaCategory === 4) {
                result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
            }

            if (softD1(lcWord)) {
                result.push(...yoStem(engine, lemma, stem, lcStem, s => s + 'я'));
            } else if (stressedEnding > Stress.STEM) {
                result.push(unYo(stem) + 'а');
            } else {
                result.push(stem + 'а');
            }

            if (aYaCategory === 3) {
                result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
            }

            return unique(result);
        }

        // Rule M6: Barin/Boyar type words
        if (
            (lemma.isAnimate() && (lcWord.endsWith('анин') || lcWord.endsWith('янин')) && !lemma.isAName())
            || isBoyar(lcWord) || isBarin(lcWord)
        ) {
            result.push(dropLast(word, 2) + 'е');
            if (isBarin(lcWord)) {
                result.push(dropLast(word, 2) + 'ы');
            }
            return unique(result);
        }

        // Rule M7: Tset (цыган)
        if (isTset(lcWord)) {
            result.push(word + 'е');
            return unique(result);
        }

        // Rule M8: Shchenok (щенок)
        if (isShchenok(lcWord)) {
            result.push(dropLast(word, 2) + 'ки');
            result.push(dropLast(word, 2) + 'ята');
            return unique(result);
        }

        // Rule M9: Rebenok type
        if (isRebenok(lcWord)) {
            result.push(dropLast(word, 7) + 'дети');
            return unique(result);
        }

        // Rule M10: Animate yonok type
        if (isAnimateYonok(lcWord, lemma)) {
            result.push(dropLast(word, 4) + 'ята');
            return unique(result);
        }

        // Rule M11: Animate yonochek type
        if (lcWord.endsWith('ёночек') && lemma.isAnimate()) {
            result.push(dropLast(word, 6) + 'ятки');
            return unique(result);
        }

        // Rule M12: animate words ending in -онок after ж/ш/ч
        if (isAnimateOnok(lcWord, lemma)) {
            result.push(dropLast(word, 4) + 'ата');
            return unique(result);
        }

        // Rule M13: isMobileOWord pattern (-ок/-ёк → -ки)
        if (isMobileOWord(lcWord)) {
            result.push(dropLast(word, 2) + 'ки');
            return unique(result);
        }

        // Rule M14: egoEndings pattern
        if (endsWithSuffix(lcWord, egoEndings)) {
            if (endsWithSuffix(dropLast(lcWord, 2), egoSoftTree)) {
                result.push(dropLast(word, 2) + 'ьи');
            } else {
                result.push(init(word) + 'е');
            }
            return unique(result);
        }

        // Rule M15: Adjective-like words
        if (isAdjectiveLike(lemma, lcWord)) {
            if (lcWord.endsWith('ый') || lcWord.endsWith('ий')) {
                result.push(init(word) + 'е');
            } else if (lcWord.endsWith('ой') && !endsWithAny(lcWord, ['хой', 'ской'])) {
                result.push(dropLast(word, 2) + 'ые');
            } else {
                result.push(dropLast(word, 2) + 'ие');
            }
            return unique(result);
        }

        // Rule M16: -его ending
        if (lcWord.endsWith('его')) {
            result.push(dropLast(word, 3) + 'ие');
            return unique(result);
        }

        // Rule M17: Yi words (воробей type)
        if (isYiWord(lcWord)) {
            result.push(dropLast(word, 2) + 'ьи');
            return unique(result);
        }

        // Rule M18: Default -ы/-и
        result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
        return unique(result);
    }

    // --- Neuter gender ---
    if (gender === NEU) {
        // Rule N1: -ко/-чо ending
        if (isKoChoWord(lcWord)) {
            result.push(init(word) + 'и');
            return unique(result);
        }

        // Rule N2: -имое ending
        if (isImoyeWord(lcWord)) {
            result.push(stem + 'ые');
            return unique(result);
        }

        // Rule N3: -ее ending
        if (isEeeWord(lcWord)) {
            result.push(stem + 'ие');
            return unique(result);
        }

        // Rule N4
        if (lcWord.endsWith('ое')) {
            if (isOieWithHardStem(lcStem)) {
                result.push(stem + 'ие');
            } else {
                result.push(stem + 'ые');
            }
            return unique(result);
        }

        // Rule N5: -ие/-иё ending
        if (isIieWord(lcWord)) {
            result.push(dropLast(word, 2) + 'ия');
            return unique(result);
        }

        // Rule N6: -ье/-ьё ending
        if (isVyeWord(lcWord)) {
            const w = dropLast(word, 2);

            if ((last(lcWord) === 'е') && !isSoftSignOnlyNeuter(lcWord)) {
                result.push(w + 'ия');
            }

            result.push(w + 'ья');
            return unique(result);
        }

        // Rule N7: Yonok family (дерево, звено, крыло)
        if (isYonokFamily(lcWord)) {
            result.push(stem + 'ья');
            return unique(result);
        }

        // Rule N8: -ле/-ре ending
        if (isLeReWord(lcWord)) {
            result.push(stem + 'я');
            return unique(result);
        }

        // Rule N9: Transport судно
        if (isTransportSudno(lcWord, lemma)) {
            result.push(dropLast(word, 2) + 'а');
            return unique(result);
        }

        // Rule N10: Default yoStem + а
        result.push(...yoStem(engine, lemma, stem, lcStem, s => s + 'а'));

        // Rule N11: Shchupaltsye special case
        if (isShchupaltsye(lcWord)) {
            result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
        }

        return unique(result);
    }

    // --- Common gender (fallback) ---
    result.push(stem + 'и');
    return unique(result);
}

// ============================================================
// Declension 2 pluralization
// ============================================================

/**
 * Pluralize declension 2 words (feminine, ending in -а/-я).
 */
function pluralizeDeclension2(engine, lemma, word, lcWord, stem, lcStem,
    stressedEnding, simpleFirstPart, gender) {

    const result = [];

    // Rule F1: Zarya type
    if (isZarya(lcWord)) {
        result.push('зори');
        return unique(result);
    }

    // Rule F2: Feminine adjective-like (-ая ending)
    if (isAyaWord(lcWord)) {
        if (hasChar('жхчшщ', last(lcStem)) || endsWithAny(lcStem, ['вк', 'гк', 'ск', 'цк', 'ньк'])) {
            result.push(stem + 'ие');
        } else {
            result.push(stem + 'ые');
        }
        return unique(result);
    }

    // Rule F3: Default -ы/-и
    result.push(...yeruOrI(engine, lemma, word, stem, lcStem, lcWord, stressedEnding, simpleFirstPart));
    return unique(result);
}

// ============================================================
// Declension 3 pluralization
// ============================================================

/**
 * Pluralize declension 3 words (soft declension, -мя, мать, дочь).
 */
function pluralizeDeclension3(engine, lemma, word, lcWord, stem, lcStem,
    stressedEnding, simpleFirstPart, gender) {

    const result = [];

    // Rule S1: -мя words
    if (takeLast(lcWord, 2) === 'мя') {
        result.push(stem + 'ена');
        return unique(result);
    }

    // Rule S2: Special words (мать, дочь)
    if (Object.keys(specialD3).includes(lcWord)) {
        result.push(init(specialD3[lcWord]) + 'и');
        return unique(result);
    }

    // Rule S3: Feminine gender
    if (FEM === gender) {
        result.push(simpleFirstPart + 'и');
        return unique(result);
    }

    // Rule S4: Default masculine ending
    if (last(simpleFirstPart) === 'и') {
        result.push(simpleFirstPart + 'я');
    } else {
        result.push(simpleFirstPart + 'а');
    }
    return unique(result);
}
