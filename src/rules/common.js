import { FEM, MASC, NEU, COM } from "../Gender.js";
import { getIntGender } from "../Lemma.js";
import { createReversedTrie, endsWithSuffix } from "../utils/trie.js";
import { BloomFilter } from "../utils/bloom.js";
import { calculateHash } from "../utils/hash.js";
import { bincludes, lcBit, vowels, consonantsExceptJ } from "../utils/alphabet.js";
import { upperLike } from "../utils/letterCase.js";
import { init, last, takeLast, dropLast, charFromEnd, endsWithAny, unYo } from "../utils/strings.js";

export const ogoEndings = createReversedTrie([
    'ое',
    'нький', 'ский', 'ской',
    'лстой', 'отой', 'утой', 'евой', 'овой', 'живой']);
export const ogoEndings2 = createReversedTrie([
    'ее', 'ое',
    'нький', 'ский', 'ской',
    'лстой', 'отой', 'утой']);
export const ogoEndings3 = createReversedTrie([
    'евой', 'овой', 'отой', 'живой']);

export const egoEndings = createReversedTrie(['шний', 'жний', 'щий', 'ший', 'жий', 'чий']);

export const egoSoftM = [
    'божий', 'ажий', 'яжий', 'ужий', 'южий',
    'бульдожий', 'кабарожий', 'медвежий', 'носорожий', 'миножий'
];

export const egoSoftMTree = createReversedTrie(egoSoftM);

export const egoSoftPlural = createReversedTrie(egoSoftM.map(x => dropLast(x, 2) + 'ьи'));

// Stemmer data
const mobileVowelA = new Set(['бубен', 'бугор',
    'ветер', 'вошь', 'вымысел', 'горшок',
    'деготь', 'дёготь',
    'дятел', 'домысел', 'замысел',
    'кашель', 'коготь',
    'лапоть', 'лоб', 'локоть', 'ломоть', 'молебен', 'мох', 'ноготь', 'овен',
    'пепел', 'пес', 'пёс', 'петушок', 'помысел', 'порошок',
    'промысел', 'псалом', 'пушок', 'ров', 'рожь', 'рот',
    'сон', 'стебель', 'стишок',
    'угол', 'умысел', 'хребет', 'церковь', 'шов',
    'ковер', 'овес', 'костер'
].map(calculateHash));

const mobileVowelABloom = new BloomFilter();
mobileVowelA.forEach(hash => mobileVowelABloom.addInteger(hash));

const mobileVowelB = createReversedTrie([
    'овёс', 'ковёр', 'костёр',
    'шатер', 'шатёр', 'козел', 'козёл', 'котел', 'котёл',
    'орел', 'орёл', 'осел', 'осёл',
    'узел', 'уголь', 'чок', 'ешок', 'хол'
]);

export function getNounStem0(word, lcWord) {
    const lcLastChar = last(lcWord);

    if (bincludes(vowels | 512, lcLastChar)) { // vowels + й
        if (bincludes(vowels, charFromEnd(lcWord, 2))) {
            const head = dropLast(word, 2);
            if (endsWithSuffix(lcWord, egoSoftMTree)) {
                return head + upperLike('ь', head);
            }
            return head;
        } else if ('й' !== lcLastChar) {
            return init(word);
        }
    }

    return word;
}

export function getStemDefault(word, lcWord, lcLastChar) {
    const lcLastInit = charFromEnd(lcWord, 2);

    if (('ь' === lcLastInit) ||
            ('о' === lcLastChar && bincludes(0b1001100011100000000100, lcLastInit))) { // влмнстх
        return init(word);
    }

    return getNounStem0(word, lcWord);
}

export function getStemK(word, lcWord, stressedEnging) {
    if ((word.length >= 4) && 
        (endsWithAny(lcWord, ['рёк', 'нёк', 'лёк']) && stressedEnging !== false)
    ) {
        return dropLast(word, 2) + 'ьк';
    } else if (lcWord.endsWith('ёк') && bincludes(vowels, charFromEnd(lcWord, 3))) {
        return dropLast(word, 2) + 'йк';
    }
}

const en2a2b = [
    'ясень', 'бюллетень', 'олень', 'тюлень',
    'гордень', 'пельмень',
    'ячмень'
];

export function getStemSoftSign(lemma, word, lcWord) {
    if (mobileVowelA.has(lemma._hash) || endsWithSuffix(lcWord, mobileVowelB)) {
        return dropLast(word, 3) + charFromEnd(word, 2);
    } else if (lcWord.endsWith('ень') &&
            (getIntGender(lemma) === MASC) &&
            !endsWithAny(lcWord, en2a2b)) {
        return dropLast(word, 3) + 'н';
    } else {
        return init(word);
    }
}

export function hasMobileVowel(lemma, lcWord, lcLastBit) {
    // Case 1: кл рс
    // Case 2: бв клмн рст х
    return (
            ((0b0000110000110000000000 & lcLastBit) !== 0) &&
            endsWithSuffix(lcWord, mobileVowelB) &&
            !(['новосел', 'новосёл'].includes(lcWord))
        ) ||
        (
            ((0b1001110011110000000110 & lcLastBit) !== 0) &&
            (
                (mobileVowelABloom.hasInteger(lemma._hash) && mobileVowelA.has(lemma._hash)) ||
                (lemma.isAnimate() && lcWord.endsWith('посол'))
            )
        );
}

export function getNounStem(lemma, lcWord, stressedEnging) {
    const word = lemma.text();
    const lcLastChar = last(lcWord);
    const lcLastBit = lcBit(lcLastChar);

    let result;

    if ((vowels | 512 | 1024 | 16 | 8192 | 4 | (1 << 28)) & lcLastBit) {    // vowels + йкднвь
        if ((vowels | 512) & lcLastBit) {   // vowels + й
            result = getStemDefault(word, lcWord, lcLastChar);
        } else if ('к' === lcLastChar) {
            result = getStemK(word, lcWord, stressedEnging);
        } else if ('ь' === lcLastChar) {
            result = getStemSoftSign(lemma, word, lcWord);
        } else if (['лёд', 'лед', 'лён'].includes(lcWord) ||
                (('лев' === lcWord) && lemma.isAnimate())) {
            result = dropLast(word, 2) + upperLike('ь', charFromEnd(word, 2)) + last(word);
        }
    }

    if (!result) {
        if (hasMobileVowel(lemma, lcWord, lcLastBit)) {
            result = dropLast(word, 2) + last(word);
        } else {
            result = word;
        }
    }

    return result;
}

export function tsStem(word, lemma) {
    const head = init(word);
    const lcHead = init(lemma.lower());
    if ('а' === last(lcHead)) {
        return head;
    } else if (endsWithAny(lcHead, ['зне', 'жне', 'гре', 'спе', 'мудре'])
        || takeLast(init(lcHead), 3).split('')
            .every(l => bincludes(consonantsExceptJ, l))
        || lemma.isAName()
    ) {
        return head;
    } else if (takeLast(lcHead, 2) === 'ле') {
        const beforeLe = charFromEnd(lcHead, 3);
        if (bincludes(vowels, beforeLe) || ('л' === beforeLe)) {
            return init(head) + 'ь';
        } else {
            return head;
        }
    } else if (bincludes(vowels, last(lcHead)) && (last(lcHead) !== 'и')) {
        if (bincludes(vowels, last(init(lcHead)))) {
            return dropLast(word, 2) + 'й';
        } else if (endsWithAny(lemma.lower(), ['месяц'])) {
            return head;
        } else {
            return dropLast(word, 2);
        }
    } else {
        return head;
    }
}

const ok1 = createReversedTrie([
    'лапоток', 'желток', 'нишок', 'ришок', 'ишек'
]);
const ok2 = [
    'поток', 'приток', 'переток', 'проток', 'биоток', 'электроток',
    'восток', 'водосток', 'водоток', 'воток',
    'знаток'
];
// Suffixes with stable О — compounds match automatically via reversed trie
// Covers: лжепророк, горе-пророк; полуобморок; взволок, дымоволок, изволок, наволок, переволок, подволок
const okExceptionsTrie = createReversedTrie([
    'пророк',   // лжепророк, горе-пророк
    'обморок',  // полуобморок
    'волок',    // взволок, дымоволок, изволок, наволок, переволок, подволок
]);
// Short words requiring exact match (too broad for trie or single occurrences)
const okExceptionsExact = new Set([
    'инок', 'исток', 'порок', 'сток', 'урок',
    'заток', 'зарок', 'морок', 'алок', 'сулок', 'щелок',
    'диплодок', 'монокок', 'монегасок', 'абдуразок',
    'экивок', 'лежебок', 'ничевок',
    'едок', 'седок',
    'артишок', 'электрошок', 'ашок',
    'белосток', 'быстроток', 'ливнесток', 'прямоток', 'фототок',
    'амок'
]);
// Diminutive suffix with mobile О — О drops before -и in plural
const okDiminutive = ['ушок'];

export function okWord(lcWord) {
    if (endsWithAny(lcWord, ['чек', 'шек']) && lcWord.length >= 6) return true;
    if (endsWithSuffix(lcWord, ok1)) return true;
    if (!lcWord.endsWith('ок') || lcWord.length < 4) return false;
    // Diminutive suffixes: О drops before -и in plural
    if (endsWithAny(lcWord, okDiminutive)) return true;
    // Exceptions: words with stable О (О must NOT drop)
    if (okExceptionsExact.has(lcWord)) return false;
    // Compound exceptions via reversed trie: suffixes with stable О
    if (endsWithSuffix(lcWord, okExceptionsTrie)) return false;
    // Suffixes with stable О: compounds, technical terms, loan words — О stays
    if (endsWithAny(lcWord, ok2)) return false;
    // Heuristic: О stays when vowel before the C+ок cluster (e.g. поток, восток)
    if (bincludes(vowels, charFromEnd(lcWord, 3))) return false;
    // О drops for single-consonant stems with vowel at position 4,
    // or stems ending in ст/рт (e.g. горшок, молоток)
    return bincludes(vowels, charFromEnd(lcWord, 4))
        || endsWithAny(dropLast(lcWord, 2), ['ст', 'рт']);
}

/**
 * In Russian, the letter YO (ё) is almost never unstressed.
 * Therefore, with a stressed ending, the letter YO must disappear from the word stem.
 * This function prepares several variants of the word stem, depending on stress.
 *
 * @param {Array} stressedEnding Boolean values indicating a stressed ending
 * @param {string} stem Word stem (may contain ё)
 * @param {function} transform Post-processing function for the resulting strings (takes a stressed ending flag as the second argument)
 * @return {Array} List of stress-dependent stems — in the same order as the boolean values in the arguments
 */
export function eStem(stressedEnding, stem, transform) {
    const stressList = stressedEnding.length ? stressedEnding : [false];
    return stressList.map(ending => ending ? transform(unYo(stem), ending) : transform(stem, ending));
}
