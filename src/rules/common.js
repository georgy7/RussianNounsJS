import { FEM, MASC, NEU, COM } from "../Gender.js";
import { NO_DATA, STEM, STEM_MORE, ENDING_MORE, ENDING } from "../StressDictionary.js";
import { getIntGender } from "../Lemma.js";
import { createReversedTrie, endsWithSuffix } from "../utils/trie.js";
import { calculateHash } from "../utils/hash.js";
import { DATA } from "../settings/_data.js";
import { hashInTable } from "../utils/unpack.js";
import { bincludes, lcBit, vowels, consonantsExceptJ, letterMask } from "../utils/alphabet.js";
import { upperLike } from "../utils/letterCase.js";
import { init, last, takeLast, dropLast, charFromEnd, endsWithAny, unYo } from "../utils/strings.js";

// Fast pre-filter letter masks (Bloom-filter style): they reject most
// words before the suffix tries and word lists are touched. Each mask
// is initialized once at module load; the letters are the possible
// final letters of the words that the surrounding rules handle.

// Stems ending in a sibilant or velar (г ж к х ч ш щ) take -ом/-ем
// (or the -и plural form) instead of the default.
export const sibilantVelarLetters = letterMask('гжкхчшщ');

// getStemDefault: the second-to-last letter of a -о word whose stem
// is the word minus its last letter.
const oStemLetters = letterMask('влмнстх');

// hasMobileVowel: possible final letters of mobile-vowel nouns,
// split by the secondary condition (a known mobile-vowel suffix vs
// an explicit word list).
const mobileVowelSuffixLetters = letterMask('клрс');
const mobileVowelWordLetters = letterMask('бвклмнрстх');

// Suffixes of lemmas in -ий/-ей (last letter й/е) that take the HARD
// -ом- endings (-ому, -ого, -ом): -ский (русский → русскому),
// adjectival -ое (хрустальное → хрустальному), -ой (живой → живому)...
// ogoEndings — the general list, used for dative / accusative /
// instrumental. ogoEndings2 — the instrumental split between -ым and
// -им (surnames in -ий and -ое/-ский go to -ым). ogoEndings3 — the
// -ой type lemmas (живой, золотой...) that take the hard -ым.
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

export const egoSoftTree = createReversedTrie([
    'бож', 'аж', 'яж', 'уж', 'юж',
    'бульдож', 'кабарож', 'медвеж', 'носорож', 'минож'
]);

// Stemmer data
//
// Build-time truth for the mobile-vowel word list. The generator
// (scripts/prebuildTries.js) replaces the Set below with an offset into
// the shared data blob: the words are packed as a sorted 4-byte
// calculateHash table (the mobileVowelWords export in the built bundle
// is a number, not a Set). Lookup is a binary search over the table via
// hashInTable; the 512-byte Bloom filter that used to guard the Set is
// gone (the path is cold and the binary search is its own guard).
export const mobileVowelWords = new Set(['бубен', 'бугор',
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

const mobileVowelSuffixes = createReversedTrie([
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
            if (lcWord.endsWith('ий') && endsWithSuffix(dropLast(lcWord, 2), egoSoftTree)) {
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
    const lcSecondLastChar = charFromEnd(lcWord, 2);

    if (('ь' === lcSecondLastChar) ||
            ('о' === lcLastChar && bincludes(oStemLetters, lcSecondLastChar))) {
        return init(word);
    }

    return getNounStem0(word, lcWord);
}

export function getStemK(word, lcWord, stressState) {
    if ((word.length >= 4) &&
        (endsWithAny(lcWord, ['рёк', 'нёк', 'лёк']) &&
            (stressState === NO_DATA || stressState >= ENDING_MORE))
    ) {
        return dropLast(word, 2) + 'ьк';
    } else if (lcWord.endsWith('ёк') && bincludes(vowels, charFromEnd(lcWord, 3))) {
        return dropLast(word, 2) + 'йк';
    }
}

// Masculine nouns in -ень of the Zaliznyak type 2а or 2б
// (e.g. «ясень» — 2а, «ячмень» — 2б): their stem is simply init(word),
// i.e. they are excluded from the -ень → -н shortening rule below.
const en2a2b = [
    'ясень', 'бюллетень', 'олень', 'тюлень',
    'гордень', 'пельмень',
    'ячмень'
];

export function getStemSoftSign(lemma, word, lcWord) {
    if (hashInTable(DATA, mobileVowelWords, lemma._hash) || endsWithSuffix(lcWord, mobileVowelSuffixes)) {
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
    // Case 1: клрс + a known mobile-vowel suffix
    // Case 2: бвклмнрстх + an explicit word list (or animate «посол»)
    return (
            ((mobileVowelSuffixLetters & lcLastBit) !== 0) &&
            endsWithSuffix(lcWord, mobileVowelSuffixes) &&
            !(['новосел', 'новосёл'].includes(lcWord))
        ) ||
        (
            ((mobileVowelWordLetters & lcLastBit) !== 0) &&
            (
                hashInTable(DATA, mobileVowelWords, lemma._hash) ||
                (lemma.isAnimate() && lcWord.endsWith('посол'))
            )
        );
}

export function getNounStem(lemma, lcWord, stressState) {
    const word = lemma.text();
    const lcLastChar = last(lcWord);
    const lcLastBit = lcBit(lcLastChar);

    if (stressState === undefined) {
        stressState = NO_DATA;
    }

    let result;

    if ((vowels | 512 | 1024 | 16 | 8192 | 4 | (1 << 28)) & lcLastBit) {    // vowels + йкднвь
        if ((vowels | 512) & lcLastBit) {   // vowels + й
            result = getStemDefault(word, lcWord, lcLastChar);
        } else if ('к' === lcLastChar) {
            result = getStemK(word, lcWord, stressState);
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

/**
 * The stem of a lemma in -ц for the -ца/-цу/-цом/-цем/-це endings.
 *
 * @param {string} word The word in its original case
 * @param {object} lemma The lemma
 * @returns {string} Stem (in the original case, possibly trimmed)
 */
export function cStem(word, lemma) {
    const head = init(word);
    const lcHead = init(lemma.lower());
    if ('а' === last(lcHead)) {
        return head;
    } else if (endsWithAny(lcHead, ['зне', 'жне', 'гре', 'спе', 'мудре'])
        || takeLast(init(lcHead), 3).split('')
            .every(ch => bincludes(consonantsExceptJ, ch))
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

const mobileOSuffixes = createReversedTrie([
    'лапоток', 'желток', 'нишок', 'ришок', 'ишек'
]);

const stableOTrieSuffixes = createReversedTrie([
    'пророк',
    'обморок',
    'волок',
    'поток', 'приток', 'переток', 'проток', 'биоток', 'электроток',
    'восток', 'водосток', 'водоток', 'воток',
    'знаток'
]);

// Short words requiring exact match (too broad for trie or single occurrences)
const stableOExactTrie = createReversedTrie([
    'инок', 'исток', 'порок', 'сток', 'урок',
    'заток', 'зарок', 'морок', 'сулок', 'щелок', 'амок',
    'диплодок', 'монокок',
    'экивок', 'лежебок', 'ничевок',
    'едок', 'седок',
    'артишок', 'электрошок',
    'белосток', 'быстроток', 'ливнесток', 'прямоток', 'фототок'
], true);
// Diminutive suffix with mobile О — О drops before -и in plural
const mobileODiminutives = ['ушок'];

// Words in -ок/-ек/-ишок with a mobile О (the letter O) in the stem:
// it drops in some forms («горшок» → «горшка», «молоток» → «молота»),
// unlike the stable-О words («поток» → «потока»). isMobileOWord()
// answers "does this word follow the mobile-О rule?":
//   mobileOSuffixes     — a reversed trie of -ок/-ек/-ишок suffixes
//                         whose О drops,
//   mobileODiminutives  — diminutives where the О drops before -и,
//   stableO*            — words/suffixes with the STABLE О (they never drop).
export function isMobileOWord(lcWord) {
    if (endsWithAny(lcWord, ['чек', 'шек']) && lcWord.length >= 6) return true;
    if (endsWithSuffix(lcWord, mobileOSuffixes)) return true;
    if (!lcWord.endsWith('ок') || lcWord.length < 4) return false;
    // Diminutive suffixes: О drops before -и in plural
    if (endsWithAny(lcWord, mobileODiminutives)) return true;
    // Exceptions: words with stable О (О must NOT drop)
    if (endsWithSuffix(lcWord, stableOExactTrie, true)) return false;
    // Compound exceptions via reversed trie: suffixes with stable О
    if (endsWithSuffix(lcWord, stableOTrieSuffixes)) return false;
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
 * @param {number} stressState The 2-bit stress state of the requested
 * case (StressDictionary.Stress value, or NO_DATA)
 * @param {string} stem Word stem (may contain ё)
 * @param {function} transform Post-processing function for the resulting strings (takes a stressed ending flag as the second argument)
 * @return {Array} List of stress-dependent stems — one per variant,
 * the stressed-ending variants first for the 'e'/'E' states
 */
export function stemsByStress(stressState, stem, transform) {
    // One or two variants, depending on the 2-bit stress state of the
    // requested case (StressDictionary.Stress, or NO_DATA): a variant
    // with the stressed ending takes the unYo() stem (the stem-stressed
    // spelling would put the stress on the wrong part of the word), and
    // the per-variant boolean tells the transform which ending to pick.
    // unYo() is computed only when a stressed-ending variant exists.

    switch (stressState) {
        case ENDING: // 'E': the stressed ending only
            return [transform(unYo(stem), true)];
        case ENDING_MORE: // 'e': the stressed ending first
            return [transform(unYo(stem), true), transform(stem, false)];
        case STEM_MORE: // 's'/'b': the stem-stressed variant first
            return [transform(stem, false), transform(unYo(stem), true)];
        case STEM:
        default: // 'S' or NO_DATA: the stem-stressed variant only
            return [transform(stem, false)];
    }
}
