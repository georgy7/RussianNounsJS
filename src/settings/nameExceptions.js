import { createReversedTrie } from "../utils/trie.js";

// Data-driven exceptions for personal names and surnames
// (the petrovich-eval / OpenCorpora conventions).

// Feminine names in -ль that are still declined (Рахили, Агидели).
// The general rule (feminine names in -ль are indeclinable) does not
// apply to them — both the OpenCorpora data and petrovich-eval
// agree that these words are declined.
export const declinableFemaleLNames_TRIE = createReversedTrie([
    'агидель',
    'гизель',
    'жизель',
    'нинель',
    'рахиль',
    'рашель'
], true);
// Whole-word fragments of hyphenated surnames that stay unchanged
// (Бонч-Бруевич, Сухово-Кобылин, Ван-Гог; the last component of
// the surname is still inflected).

// Names ending in vowel + -а (Леа, Андреа) are indeclinable, but
// these few are still declined.
export const declinedVowelANames_TRIE = createReversedTrie([
    'айхуа',
    'арменуа',
    'клаудиа'
], true);
// Surnames that take the regular -а endings despite the -ова/-на spelling.
export const nonOvSurnames_TRIE = createReversedTrie([
    'бова',
    'кучерна'
], true);
// Foreign names in -ия take -е in the dative/prepositional and -ёй
// in the instrumental (Альфия: Альфии/Альфие/Альфиёй).
export const foreignIaNames_TRIE = createReversedTrie([
    'алия',
    'асия',
    'галия',
    'зульфия',
    'гульфия',
    'альфия'
], true);
// Surnames in -ая that follow the name pattern (Шенгела**я**: Шенгелаи/Шенгелае/...)
// instead of the adjectival -ой one (Римская: Римской).
export const irregularAyaSurnames_TRIE = createReversedTrie([
    'шенгелая'
], true);
export const hyphenPartExceptions_TRIE = createReversedTrie([
    'абдул',
    'абдоль',
    'аль',
    'бен',
    'белиц',
    'бонч',
    'вар',
    'ван',
    'гасан',
    'корвин',
    'кристо',
    'книппер',
    'мелик',
    'монте',
    'призван',
    'спасо',
    'шолом',
    'тер',
    'сухово',
    'фон',
    'дюссар',
    'дюмон'
], true);