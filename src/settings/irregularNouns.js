import { DATA } from "./_data.js";
import { terminalNode } from "../utils/trie.js";
import { bloomHasBytes } from "../utils/bloom.js";
import { UNICODE } from "../utils/alphabet.js";
import { getIntGender } from "../Lemma.js";
import { MASC, FEM, NEU } from "../Gender.js";
import {
    packIrregularTrie,
    packIrregularValues,
    packIrregularForms,
    packIrregularBloom
} from "../utils/irregularPack.js";

/**
 * Irregular-noun exceptions.
 *
 * The build-time truth: the lemmas and their full plural-form lists,
 * grouped by gender. The "all" kind holds the gender's regular
 * forms, "animateOnly" - the forms used only when the lemma is
 * animate (otherwise the regular rules apply - e.g. the inanimate
 * "муж" declines like a regular noun, not via "мужья").
 *
 * scripts/prebuildTries.js packs this data into the shared data blob
 * (four sections, see utils/irregularPack.js) and rewrites this
 * module into _irregularNouns.js - the variant the shipped bundle
 * uses: the four packer calls below are replaced by the byte
 * offsets of the packed sections, and the IRREGULAR_NOUNS object is
 * dropped (the offsets ARE the packed data). The runtime code below
 * is the same in both variants: a section is either a standalone
 * byte array (this module, the dev path) or an offset into the
 * shared blob (the generated module).
 */
export const IRREGULAR_NOUNS = {
    [MASC]: {
        all: {
            'болгарин': ['болгары'],
            'господин': ['господа'],
            'дядя': ['дяди', 'дядья'],
            'зуб': ['зубы', 'зубья'],
            'клок': ['клочья', 'клоки'],
            'князь': ['князи', 'князья'],
            'кол': ['колы', 'колья'],
            'месяц': ['месяцы'],
            'полдень': ['полдни', 'полудни'],
            'татарин': ['татары'],
            'хозяин': ['хозяева'],
            'цветок': ['цветки', 'цветы'],
            'черт': ['черти'],
            'чёрт': ['черти'],
            'электротрактор': ['электротракторы', 'электротрактора'],
            'мини-трактор': ['мини-трактора']
        },
        animateOnly: {
            'авиаконструктор': ['авиаконструктора', 'авиаконструкторы'],
            'автоинспектор': ['автоинспектора', 'автоинспекторы'],
            'арт-директор': ['арт-директора'],
            'бесёнок': ['бесенята'],
            'вице-директор': ['вице-директора'],
            'госавтоинспектор': ['госавтоинспектора', 'госавтоинспекторы'],
            'госинспектор': ['госинспектора'],
            'кондуктор': ['кондуктора', 'кондукторы'],
            'конструктор': ['конструктора', 'конструкторы'],
            'кум': ['кумовья'],
            'корректор': ['корректора', 'корректоры'],
            'муж': ['мужья', 'мужи'],
            'охотинспектор': ['охотинспектора'],
            'пристав': ['пристава', 'приставы'],
            'проспектор': ['проспектора'],
            'редактор': ['редактора', 'редакторы'],
            'ректор': ['ректора', 'ректоры'],
            'санинструктор': ['санинструктора', 'санинструкторы'],
            'слесарь': ['слесари', 'слесаря'],
            'сторож': ['сторожа', 'сторожи'],
            'вахтер': ['вахтера', 'вахтёры'],
            'фельдшер': ['фельдшера', 'фельдшеры'],
            'член-корреспондент': ['член-корреспонденты', 'члены-корреспонденты'],
            'цыган': ['цыгане', 'цыганы']
        }
    },
    [FEM]: {
        all: {
            'гроздь': ['грозди', 'гроздья'],
            'курица': ['курицы', 'куры'],
            'стая': ['стаи'],
            'щека': ['щёки'],
            'береста': ['берёсты'],
            'верста': ['вёрсты'],
            'десна': ['дёсны'],
            'жена': ['жёны'],
            'звезда': ['звёзды'],
            'кинозвезда': ['кинозвёзды'],
            'медсестра': ['медсёстры'],
            'метла': ['мётлы'],
            'пчела': ['пчёлы'],
            'сестра': ['сёстры'],
            'слеза': ['слёзы']
        }
    },
    [NEU]: {
        all: {
            'брюхо': ['брюхи'],
            'колено': ['колена', 'колени', 'коленья'],
            'древо': ['древа', 'древеса'],
            'ухо': ['уши'],
            'око': ['очи'],
            'дно': ['донья'],
            'чудо': ['чудеса', 'чуда'],
            'небо': ['небеса'],
            'бревно': ['брёвна'],
            'ведро': ['вёдра'],
            'веретено': ['веретёна'],
            'весло': ['вёсла'],
            'гнездо': ['гнёзда'],
            'зерно': ['зёрна'],
            'знамя': ['знамёна'],
            'колесо': ['колёса'],
            'облачко': ['облачка'],
            'озеро': ['озёра'],
            'полсотни': ['полусотни'],
            'ребро': ['рёбра'],
            'ремесло': ['ремёсла'],
            'седло': ['сёдла'],
            'село': ['сёла']
        }
    }
};

// The four packed sections. In this (source) module they are
// materialized from IRREGULAR_NOUNS, so the module works standalone
// (the dev path and the tests). In the generated _irregularNouns.js
// the right-hand sides are replaced by the byte offsets of the same
// sections in the shared data blob.
const irregularNounsTrie = packIrregularTrie(IRREGULAR_NOUNS);
const irregularNounsValues = packIrregularValues(IRREGULAR_NOUNS);
const irregularNounsForms = packIrregularForms(IRREGULAR_NOUNS);
const irregularNounsBloom = packIrregularBloom(IRREGULAR_NOUNS);

/**
 * Read a byte of a packed section. The section is either a
 * standalone byte array (this module) or an offset into the shared
 * blob (the generated _irregularNouns.js); i is relative to the
 * section start.
 */
function sectionByte(section, i) {
    return typeof section === 'number' ? DATA[section + i] : section[i];
}

/**
 * Decode a form record ([len:1][CP1251 bytes]*) at the section
 * position p (relative to the forms section start, i.e. including
 * its [count:2] header) into a string. The section bytes are CP1251
 * in every build (one blob for all the engines); in the Espruino
 * 8-bit build a byte IS the charCode (UNICODE === false), the
 * standard builds remap the Cyrillic range to Unicode
 * (0xE0-0xFF -> U+0430-U+044F, 0xB8 -> U+0451).
 */
const formAt = (p) => {
    const len = sectionByte(irregularNounsForms, p);
    let s = '';

    for (let i = 0; i < len; i++) {
        const b = sectionByte(irregularNounsForms, p + 1 + i);
        s += String.fromCharCode(
            b >= 0xE0 ? (UNICODE ? b + 0x350 : b)
                : (b === 0xB8 ? (UNICODE ? 0x451 : b) : b));
    }

    return s;
};

/**
 * Get plural forms for a lemma, checking the exception lists.
 * @param {RussianNouns.Lemma} lemma - The lemma object
 * @param {string} lcWord - Lowercase word
 * @returns {string[]|undefined} - Array of plural forms or undefined
 */
export function getPluralForms(lemma, lcWord) {
    // The gate (the hot path): the 512B Bloom over the precomputed
    // lemma._hash; non-members (the overwhelming majority of the
    // corpus) return undefined here.
    const hit = typeof irregularNounsBloom === 'number'
        ? bloomHasBytes(DATA, irregularNounsBloom, lemma._hash)
        : bloomHasBytes(irregularNounsBloom, 0, lemma._hash);

    if (!hit) {
        return undefined;
    }

    // The exact check: the exact-match reversed trie over the lemmas
    // (set semantics, no hash collisions).
    const node = terminalNode(lcWord, irregularNounsTrie);

    if (node < 0) {
        return undefined;
    }

    // The terminal value record [node:2][formOff:2][flags:1] (the
    // table is sorted by node - binary search).
    const count = sectionByte(irregularNounsValues, 0)
        | (sectionByte(irregularNounsValues, 1) << 8);
    let lo = 0, hi = count - 1, mid = 0, p = 0;

    while (lo <= hi) {
        mid = (lo + hi) >> 1;
        p = 2 + mid * 5;
        const n = sectionByte(irregularNounsValues, p)
            | (sectionByte(irregularNounsValues, p + 1) << 8);

        if (n < node) {
            lo = mid + 1;
        } else if (n > node) {
            hi = mid - 1;
        } else {
            const flags = sectionByte(irregularNounsValues, p + 4);
            const gender = getIntGender(lemma);

            if ((flags >> 3) !== gender) return undefined;
            if ((flags & 0x04) !== 0 && !lemma.isAnimate()) return undefined;

            const nForms = flags & 0x03;
            const forms = [];
            // The section position of the first form record (relative
            // to the forms section start, including its [count:2]
            // header); the next record is 1 + len bytes further.
            let q = 2 + (sectionByte(irregularNounsValues, p + 2)
                | (sectionByte(irregularNounsValues, p + 3) << 8));

            for (let i = 0; i < nForms; i++) {
                forms.push(formAt(q));
                q += 1 + sectionByte(irregularNounsForms, q);
            }

            return forms;
        }
    }

    return undefined;
}
