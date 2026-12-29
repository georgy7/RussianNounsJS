/**
 * Configuration data for declinePlural.js.
 *
 * This module contains all hard-coded word lists, suffix patterns,
 * and trie data for plural declension. Separated from logic to
 * improve maintainability while preserving O(1) lookup speed.
 *
 * Bitmask note: bitmasks use the order of Russian alphabet letters backwards (without Ё).
 * This is a performance optimization for fast suffix matching.
 */

import { createReversedTrie, endsWithSuffix } from '../utils/trie.js';
import { charFromEnd, endsWithAny } from '../utils/strings.js';
import { bincludes, consonantsExceptJ } from "../utils/alphabet.js";
import { fastHash } from '../utils/hash.js';
import { DATA } from './_data.js';
import { hashInTable } from '../utils/unpack.js';

// ============================================================
// Data: Soft ending trie for plural declension.
// Words ending with these suffixes get special treatment.
// ============================================================
export const SOFT_ENDINGS_TRIE = createReversedTrie([
    'ли', 'си', 'би', 'ви', 'ди', 'ти', 'пи', 'ри', 'ни', 'фи', 'зи',
    'ьи', 'ья', 'ия', 'ря', 'ля', 'ая',
    'аи', 'ои', 'уи', 'эи', 'ыи', 'яи', 'ёи', 'юи', 'еи', 'ии'
]);

// ============================================================
// Data: Words ending in -и that take -ей in genitive plural.
// Build-time truth: the generator (scripts/prebuildTries.js)
// replaces the list below with an offset into the shared data blob
// (the built export is a number, not an array). The lookup key is
// the on-the-fly fastHash of the plural form (fastHash, like the
// Set this used to be, does not normalize ё -> е).
// ============================================================
export const EY_WORDS = [
    'беготни',
    'болтовни',
    'будни',
    'вожжи',
    'возни',
    'доли',
    'лапши',
    'левши',
    'люди',
    'марли',
    'моря',
    'мощи',
    'ноздри',
    'пени',
    'пятерни',
    'распри',
    'родни',
    'сакли',
    'сени',
    'ступни',
    'судьи',
    'фигни',
    'чукчи'
];

// ============================================================
// Data: Common gender / surname-like words with zero genitive ending.
// ============================================================
export const EXPLICIT_ZERO_SURNAMES_TREE = createReversedTrie([
    'головы', 'громадины', 'детины', 'деревенщины', 'дохлятины', 'дубины',
    'ехидины', 'жадины', 'зверины', 'идиотины', 'кислятины', 'молодчины',
    'орясины', 'остолопины',
    'сиротины', 'скотины', 'старейшины', 'старины', 'старшины',
    'уродины'
]);

// ============================================================
// Data: Words ending in -а that easily merge with other roots.
// These take -ов in genitive plural.
// ============================================================

export const EXPLICIT_OV1_TREE = createReversedTrie([
    'адреса', 'паспорта', 'поезда', 'цеха', 'снега',
    'бункера', 'буфера',
    'берега', 'вымпела', 'голоса', 'города',
    'договора', 'жемчуга',
    'колокола', 'короба', 'корпуса', 'крейсера', 'кузова',
    'леса', 'мастера', 'номера',
    'облачка', 'острова', 'отпуска',
    'паруса', 'повара', 'погреба', 'пояса', 'провода',
    'пропуска', 'рукава',
    'сахара', 'свитера', 'сервера', 'счета', 'тормоза',
    'холода', 'хутора', 'цвета', 'черепа', 'шторма', 'штуцера',
    'юнкера', 'ястреба',
    'суда',
    'фельдшера', 'кучера',
    'пристава',

    'ктора', 'хтера'
]);

// ============================================================
// Data: Extended set of words that take -ов in genitive plural.
// Includes EXPLICIT_OV1 plus additional entries.
// Build-time truth for the EXPLICIT_* word Sets: the generator
// (scripts/prebuildTries.js) replaces each Set below with an offset
// into the shared data blob (the built exports are numbers, not
// Sets). The lookup key is the on-the-fly fastHash of the plural
// form (these are plural forms, not lemmas, so the precomputed
// lemma hash is not available).
// ============================================================
export const EXPLICIT_OV = new Set([
    'бега', 'беглецы', 'близнецы', 'бойцы', 'бока', 'борта', 'борцы', 'бруствера', 'брюшки',
    'веера', 'века', 'венцы', 'верха', 'веса', 'весы', 'вечера', 'вороха',
    'глупцы', 'года', 'гонцы', 'дворцы', 'дельцы',
    'детдома', 'детдомы', 'дома', 'жеребцы', 'жильцы', 'жрецы',
    'затишки', 'зубцы', 'излишки', 'истцы', 'катера',
    'концы', 'корма', 'кузнецы', 'купола', 'купцы',
    'лишки', 'луга', 'мертвецы', 'меха', 'мудрецы',
    'облака', 'образа', 'образцы', 'огурцы', 'округа', 'омута',
    'ордена', 'ордера', 'отцы', 'очки',
    'певцы', 'песцы', 'пловцы', 'подлецы',
    'продавцы', 'птенцы', 'резцы', 'рога', 'рода', 'рубцы', 'самцы',
    'свинцы',
    'сорта', 'соуса', 'спецы', 'стога', 'столбцы', 'стрельцы',
    'творцы', 'тельцы', 'тенора', 'терема', 'тома', 'тона', 'торцы',
    'хлеба', 'штришки', 'юнцы'
]);

// ============================================================
// Data: Words that can take BOTH -ов AND the default genitive stem.
// ============================================================
export const EXPLICIT_ZERO_AND_OV = new Set([
    'авары',
    'аланы', 'аршины', 'баклажаны', 'буквы', 'гольфы', 'граммы', 'гусары',
    'дела', 'кадеты', 'килограммы', 'омы', 'помидоры', 'рентгены',
    'ботинки', 'человеки', 'чулки', 'шорты'
]);

// ============================================================
// Data: Words that take -ов FIRST, then the default genitive stem.
// ============================================================
export const EXPLICIT_OV_AND_ZERO = new Set([
    'гектары', 'рельсы'
]);

// ============================================================
// Data: Full list of words with zero genitive plural ending.
// ============================================================
export const EXPLICIT_ZERO_ENDING = new Set([
    'абазины', 'авы', 'аввы',
    'бедняги', 'бедолаги', 'болгары', 'бродяги', 'брызги', 'брюки', 'брюхи', 'будды', 'бусы',
    'валенки', 'веки', 'вельможи', 'верзилы', 'вилы', 'владыки', 'воеводы', 'волосы', 'вояки',
    'главы', 'грузины', 'задворки', 'задиры',
    'железы',
    'жилы', 'зануды', 'зеваки',
    'именины', 'калеки', 'кальсоны', 'каникулы', 'колготки', 'коллеги', 'крохи', 'курицы', 'куры',
    'ладоши', 'ламы', 'лыки', 'макароны', 'мужчины',
    'нападки', 'нары', 'непоседы', 'носилки', 'ножны',
    'папы', 'папаши', 'таты', 'падлы', 'партизаны', 'погоны', 'поминки', 'посиделки', 'похороны',
    'предтечи', 'работяги', 'разы', 'ребятки', 'румыны', 'самоубийцы', 'санки', 'убийцы',
    'сапоги', 'сатаны', 'сироты', 'сливки', 'слуги', 'солдаты',
    'старосты', 'сумерки', 'сутки',
    'татары', 'телеса',
    'хитрюги', 'четвереньки', 'шляпы', 'шмотки', 'яблоки',
    'дядьки', 'дяденьки', 'зайки', 'кроссовки', 'малютки', 'малолетки',
    'попки', 'турки', 'узы', 'хлопоты', 'шахматы'
]);

// ============================================================
// Data: Words ending in -и/-ы that take special genitive handling.
// ============================================================
export const BORSCHEE_TRIE = createReversedTrie([
    'жи', 'ши', 'чи',
    'ля', 'ли', 'чи', 'ри', 'ти', 'ди',
    'сани',
    'борщи', 'клещи',
    'товарищи',
    'плащи', 'прыщи', 'хрящи'
]);

export const BRATJA_TRIE = createReversedTrie([
    'братья', 'брусья', 'деревья', 'донья', 'звенья',
    'клинья', 'клочья', 'коленья', 'колосья', 'колья', 'комья', 'крылья', 'крючья',
    'листья', 'лоскутья', 'лохмотья', 'перья', 'платья', 'поводья', 'прутья',
    'стулья', 'сучья', 'хлопья', 'шилья'
]);

// ============================================================
// Data: Surname-like suffixes for flat ending derivation.
// ============================================================
export const MASC_SIMILAR_TO_COMMON_TRIE = createReversedTrie([
    'ишки', 'дружки', 'тки',
    'папочки', 'дедушки', 'дядюшки', 'батюшки',
    'катанки', 'петрушки', 'шестерки'
]);

export const KI_WORDS_TRIE = createReversedTrie([
    'жки', 'шки', 'чки', 'рки',
    'натки', 'хатки', 'ятки', 'етки', 'чётки',
    'мки', 'нки', 'педки', 'илки'
]);

export const KI_EXCEPTIONS_TRIE = createReversedTrie([
    'шок', 'щок', 'жок', 'зок',
    'аток', 'яток', 'еток'
]);

// ============================================================
// Data: dnaVtsa suffixes for genitive stem derivation.
// ============================================================
export const DNA_VTSA_TRIE = createReversedTrie([
    'вна', 'вца', 'вцы', 'пла', 'дца', 'дра', 'судна',
    'рки', 'рцы', 'тлы', 'рна', 'тна', 'енца',
    'десны', 'дёсны',
    'рёбра', 'ребра',
    'сёдла', 'сосны'
]);

// ============================================================
// Data: Helper functions for the configuration.
// ============================================================

/**
 * Check if a word is in EXPLICIT_OV set.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isInExplicitOv(lcPlural) {
    return endsWithSuffix(lcPlural, EXPLICIT_OV1_TREE, true)
            || hashInTable(DATA, EXPLICIT_OV, fastHash(lcPlural));
}

/**
 * Check if a word is in EXPLICIT_ZERO_AND_OV set.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isInExplicitZeroAndOv(lcPlural) {
    return hashInTable(DATA, EXPLICIT_ZERO_AND_OV, fastHash(lcPlural));
}

/**
 * Check if a word is in EXPLICIT_OV_AND_ZERO set.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isInExplicitOvAndZero(lcPlural) {
    return hashInTable(DATA, EXPLICIT_OV_AND_ZERO, fastHash(lcPlural));
}

/**
 * Check if a word has explicit zero ending.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isInExplicitZeroEnding(lcPlural) {
    return endsWithSuffix(lcPlural, EXPLICIT_ZERO_SURNAMES_TREE, true)
            || hashInTable(DATA, EXPLICIT_ZERO_ENDING, fastHash(lcPlural));
}

/**
 * Check if a word is in EY_WORDS list.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isEyWord(lcPlural) {
    return hashInTable(DATA, EY_WORDS, fastHash(lcPlural));
}

/**
 * Check if a word ends in -аи/-ои/-еи/-эи/-уи.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function endsInAiOiEi(lcPlural) {
    return endsWithAny(lcPlural, ['аи', 'ои', 'еи', 'эи', 'уи']);
}

/**
 * Check if a word is 'свечи'.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isSvechi(lcPlural) {
    return lcPlural === 'свечи';
}

/**
 * Check if a word is 'пригоршни'.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isPigorshni(lcPlural) {
    return lcPlural === 'пригоршни';
}

/**
 * Check if a word is 'тихони'.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isTihoni(lcPlural) {
    return lcPlural === 'тихони';
}

/**
 * Check if a word ends in -ьи/-ии.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function endsInYiIi(lcPlural) {
    return endsWithAny(lcPlural, ['ьи', 'ии']);
}

/**
 * Check if a word ends in -ни with a consonant except й before it.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function endsInNiWithConsonant(lcPlural) {
    return lcPlural.endsWith('ни') && bincludes(consonantsExceptJ, charFromEnd(lcPlural, 3));
}

/**
 * Check if a word is 'барышни', 'боярышни', 'деревни'.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isBaryshni(lcPlural) {
    return ['барышни', 'боярышни', 'деревни'].includes(lcPlural);
}

/**
 * Check if a word is 'кухни'.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isKuhni(lcPlural) {
    return lcPlural.endsWith('кухни');
}

/**
 * Check if a word is 'сотни'.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isSotni(lcPlural) {
    return lcPlural === 'сотни';
}

/**
 * Check if a word ends in -мена but not -семена/-стремена.
 * @param {string} lcPlural - lowercase plural word
 * @returns {string|null} - 'мена' or null
 */
export function getMenaEnding(lcPlural) {
    if (lcPlural.endsWith('мена') && !lcPlural.endsWith('семена') && !lcPlural.endsWith('стремена')) {
        return 'мена';
    }
    return null;
}

/**
 * Check if a word ends in -ян/-ён from seeds.
 * @param {string} lcPlural - lowercase plural word
 * @returns {string|null} - 'семена' or 'стремена' or null
 */
export function getSemenaEnding(lcPlural) {
    if (lcPlural.endsWith('семена')) return 'семена';
    if (lcPlural.endsWith('стремена')) return 'стремена';
    return null;
}

/**
 * Check if a word ends in -уйли.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isUlii(lcPlural) {
    return lcPlural.endsWith('ульи');
}

/**
 * Check if a word ends in -ья/-ия for masculine.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function endsInYaIa(lcPlural) {
    return endsWithAny(lcPlural, ['ья', 'ия']);
}

/**
 * Check if a word is in the ZYa family (зятья, кумовья, etc.).
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isZYaFamily(lcPlural) {
    return endsWithAny(lcPlural, ['зятья', 'кумовья', 'деверья', 'края', 'острия']);
}

/**
 * Check if a word ends in -ыцы/-ицы/-лицы/-пицы/-бицы.
 * @param {string} lcPlural - lowercase plural word
 * @returns {string|null} - the ending or null
 */
export function getYtsyEnding(lcPlural) {
    if (lcPlural.endsWith('ницы') || lcPlural.endsWith('лицы') || lcPlural.endsWith('пицы') || lcPlural.endsWith('бицы')) {
        return lcPlural.slice(-3);
    }
    return null;
}

/**
 * Check if a word ends in -йки.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isYiki(lcPlural) {
    return lcPlural.endsWith('йки');
}

/**
 * Check if a word ends in -не.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function endsInNe(lcPlural) {
    return lcPlural.endsWith('не');
}

/**
 * Check if a word ends in -гроздья.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isGrozdia(lcPlural) {
    return lcPlural === 'гроздья';
}

/**
 * Check if a word ends in -мессии.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isMessii(lcPlural) {
    return lcPlural.endsWith('мессии');
}

/**
 * Check if a word ends in -ча/-кле/-холу/-ху + и.
 * @param {string} lcPlural - lowercase plural word
 * @returns {boolean}
 */
export function isChaKleFamily(lcPlural) {
    return ['ча', 'кле', 'холу', 'ху'].includes(lcPlural.slice(0, -1));
}

