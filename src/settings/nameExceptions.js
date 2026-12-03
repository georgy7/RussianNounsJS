// Data-driven exceptions for personal names and surnames
// (the petrovich-eval / OpenCorpora conventions).

// Feminine names in -ль that are still declined (Рахили, Агидели).
// The general rule (feminine names in -ль are indeclinable) does not
// apply to them — both the OpenCorpora data and petrovich-eval
// agree that these words are declined.
export const declinableFemaleLNames = new Set([
    'агидель',
    'гизель',
    'жизель',
    'нинель',
    'рахиль',
    'рашель'
]);

// Whole-word fragments of hyphenated surnames that stay unchanged
// (Бонч-Бруевич, Сухово-Кобылин, Ван-Гог; the last component of
// the surname is still inflected).

// Names ending in vowel + -а (Леа, Андреа) are indeclinable, but
// these few are still declined.
export const declinedVowelANames = new Set([
    'айхуа',
    'арменуа',
    'клаудиа'
]);

// Surnames that take the regular -а endings despite the -ова/-на spelling.
export const nonOvSurnames = new Set([
    'бова',
    'кучерна'
]);

// Foreign names in -ия take -е in the dative/prepositional and -ёй
// in the instrumental (Альфия: Альфии/Альфие/Альфиёй).
export const foreignIaNames = new Set([
    'алия',
    'асия',
    'галия',
    'зульфия',
    'гульфия',
    'альфия'
]);

// Surnames in -ая that follow the name pattern (Шенгела**я**: Шенгелаи/Шенгелае/...)
// instead of the adjectival -ой one (Римская: Римской).
export const irregularAyaSurnames = new Set([
    'шенгела**я**'
]);

export const hyphenPartExceptions = new Set([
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
]);
