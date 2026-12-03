import { FEM, MASC, NEU, COM } from "../Gender.js";
import { getNounStem, isMobileOWord, ogoEndings, ogoEndings2, ogoEndings3, egoEndings, cStem, stemsByStress } from "./common.js";
import { decline0 } from "./decline0.js";
import { decline2 } from "./decline2.js";
import { decline3 } from "./decline3.js";
import { surnameType1 } from "./names.js";
import { createReversedTrie, endsWithSuffix } from "../utils/trie.js";
import { BloomFilter } from "../utils/bloom.js";
import { calculateHash } from "../utils/hash.js";
import { unique } from "../utils/lists.js";
import { bincludes, consonants, vowelCount } from "../utils/alphabet.js";
import { toLowerCaseRu, upperLike } from "../utils/letterCase.js";
import { init, last, takeLast, charFromEnd, hasChar, endsWithAny, unYo } from "../utils/strings.js";
import { locativeDictionary, toLocativeDictionaryKey } from "../settings/locativeDictionary.js";
import { uFormWords } from "../settings/uForm.js";
import {
    prepositionalEWords,
    prepositionalESuffixes
} from "../settings/prepositionalESuffixes.js";
import { extractDeclensionType, LDT_PREP, LDT_U } from "../LocativeForm.js";
import { fastClone, getIntGender } from "../Lemma.js";

const NOM = 0;
const GEN = 1;
const DAT = 2;
const ACC = 3;
const INS = 4;
const PREP = 5;
const LOC = 6;

const uForm = new Set(uFormWords);

const uFormBloom = new BloomFilter();
uForm.forEach(w => uFormBloom.addInteger(calculateHash(w)));

const iyWordEndings = createReversedTrie(['й', 'ие', 'иё']);
const eiWord = createReversedTrie(['воробей', 'муравей', 'ручей', 'соловей', 'улей']);

const endingsOfAdjectives = createReversedTrie([
    'мой', 'ной', 'дой', 'шой', 'жой', 'рзой', 'осой', 'хой',
    'латой', 'витой', 'литой', 'питой', 'житой', 'отой', 'утой', 'ятой',
    'лагой', 'рагой', 'огой', 'угой',
    'лубой', 'любой',
    'илой', 'ылой', 'злой', 'малой',
    'овой', 'евой', 'живой', 'ской', 'акой', 'укой',
    'нний',
    'ский', 'йкий', 'цкий', 'зкий', 'ткий', 'лкий', 'мкий', 'хкий',
    'оркий', 'аркий', 'яркий', 'ький', 'ёкий',
    'бокий', 'оокий', 'cокий', 'токий', 'ликий', 'дикий', 'укий', 'ыкий',
    'який', 'пкий', 'дкий', 'бкий', 'нкий', 'жкий', 'чкий', 'гкий', 'овкий', 'авкий'
]);

export function isAdjectiveLike(lemma, lcWord) {
    return (takeLast(lcWord, 2) === 'ый') ||
            ((lcWord.endsWith('кривой') || endsWithSuffix(lcWord, endingsOfAdjectives)) &&
                    vowelCount(lcWord) >= 2);
}

const jeEndings = createReversedTrie([
    'ий', 'ие', 'чье', 'тье', 'дье', 'вье', 'бье',
    'жалованье',
    'енье', 'ружье', 'божье', 'верье', 'мужье']);

const ojeEngings = createReversedTrie([
    'вое', 'лое', 'мое', 'ное', 'рое', 'тое', 'той', 'ый']);

/**
 * @param {RussianNouns.Engine} engine
 * @param {RussianNouns.Lemma} lemma
 * @param {number} caseIndex
 * @returns {Array|string}
 */
export function decline1(engine, lemma, caseIndex) {
    const word = lemma.text();
    const lcWord = lemma.lower();

    const lcLastChar = last(lcWord);

    const stressedEnding = engine.sd.hasStressedEndingSingular(lemma, caseIndex);

    let stem = getNounStem(lemma, lcWord, stressedEnding[0]);
    let head = init(word);

    const half = halfSomething(lcWord);

    if (half) {
        stem = 'полу' + stem.substring(3);
        head = 'полу' + head.substring(3);
    }

    let lcStem = toLowerCaseRu(stem);

    const soft = () => (half && lcWord.endsWith('я')) || softD1(lcWord);

    const iyWord = endsWithSuffix(lcWord, iyWordEndings);

    const eiStem = () => {
        if (endsWithSuffix(lcWord, eiWord)) {
            return init(head) + upperLike('ь', last(head));
        } else {
            return head;
        }
    };

    // Male surnames in -ок/-ек (but not -енок/-инок):
    // «Гашек» → «Гашека/Гашеку/Гашеком/о Гашеке».
    const surnameOkEk = lemma.isASurname() && getIntGender(lemma) === MASC &&
        (lcWord.endsWith('ок') || lcWord.endsWith('ек')) &&
        !lcWord.endsWith('енок') && !lcWord.endsWith('ёнок') &&
        !lcWord.endsWith('инок');

    // «Павел» is declined like «Лев»: Павла, Павлу, Павлом, о Павле.
    const pavelName = lemma.isAName() && lcWord === 'павел';
    const pavelStem = init(init(word)) + last(word);

    const schWord = () => hasChar('чщ', last(lcStem));

    const hasUForm = () => !lemma.isAnimate() && uFormBloom.hasInteger(lemma._hash) && uForm.has(lcWord);

    function addUForm(r) {
        if (!hasUForm()) return r;
        if (lcLastChar === 'й') {
            r.push(init(word) + upperLike('ю', last(word)));
        } else if (lcLastChar === 'ь') {
            if (lcWord.endsWith('ень') || lcWord.endsWith('оть')) {
                // Zero grade before -ю: "щёбень" -> "щебню",
                // "дёготь" -> "дёгтю" (the vowel drops).
                r.push(word.slice(0, -3) + word.slice(-2, -1) + upperLike('ю', last(word)));
            } else {
                r.push(init(word) + upperLike('ю', last(word)));
            }
        } else {
            r = r.concat(stemsByStress(stressedEnding, stem, s => s + upperLike('у', last(s))));
        }
        return r;
    }

    switch (caseIndex) {
        case NOM:
            return word;

        case GEN:
            if (pavelName) {
                return pavelStem + 'а';
            }
            switch (lcLastChar) {
                case 'и':
                case 'ы':
                    if (half) {
                        return decline1Half(engine, lemma, caseIndex, lcWord);
                    }
                    break;

                case 'й':
                case 'е':
                    if ((iyWord && lemma.isASurname())
                        || isAdjectiveLike(lemma, lcWord)
                        || endsWithSuffix(lcWord, ogoEndings)) {
                        return stem + 'ого';
                    } else if (endsWithSuffix(lcWord, egoEndings) || lcWord.endsWith('ее')) {
                        return stem + 'его';
                    }
                case 'ё':
                case 'я':
                case 'ь':
                    if (iyWord) {
                        let r = [eiStem() + 'я'];
                        return addUForm(r);
                    } else if (soft() && !schWord()) {
                        return addUForm([stem + 'я']);
                    }
                    break;

                case 'ц': {
                    let r = [cStem(word, lemma) + 'ца'];
                    if (hasUForm()) r.push(cStem(word, lemma) + 'цу');
                    return r;
                }

                case 'к': {
                    if (surnameOkEk) {
                        return word + 'а';
                    }
                    if (isMobileOWord(lcWord)) {
                        let r = [init(head) + 'ка'];
                        // The diminutive -о- drops in the -у variant too:
                        // "дымка" / "дымку", not "дымоку".
                        if (hasUForm()) r.push(init(head) + 'ку');
                        return r;
                    }
                    break;
                }

                case 'о':
                    if (endsWithAny(lcWord, ['шко']) && (getIntGender(lemma) === MASC)) {
                        return head + 'и';
                    }
                    break;
            }

            let r;
            if (lemma.isASurname() || (lcStem.indexOf('ё') === -1)) {
                r = [stem + 'а'];
            } else {
                r = stemsByStress(stressedEnding, stem, s => s + 'а');
            }
            return addUForm(r);

        case DAT:
            if (pavelName) {
                return pavelStem + 'у';
            }
            switch (lcLastChar) {
                case 'и':
                case 'ы':
                    if (half) {
                        return decline1Half(engine, lemma, caseIndex, lcWord);
                    }
                    break;

                case 'й':
                case 'е':
                    if ((iyWord && lemma.isASurname())
                        || isAdjectiveLike(lemma, lcWord)
                        || endsWithSuffix(lcWord, ogoEndings)) {
                        return stem + 'ому';
                    } else if (endsWithSuffix(lcWord, egoEndings) || lcWord.endsWith('ее')) {
                        return stem + 'ему';
                    }
                case 'ё':
                case 'я':
                case 'ь':
                    if (iyWord) {
                        return eiStem() + 'ю';
                    } else if (soft() && !schWord()) {
                        return stem + 'ю';
                    }
                    break;

                case 'ц':
                    return cStem(word, lemma) + 'цу';

                case 'к':
                    if (surnameOkEk) {
                        return word + 'у';
                    }
                    if (isMobileOWord(lcWord)) {
                        return init(head) + 'ку';
                    }
            }

            if (lemma.isASurname() || (lcStem.indexOf('ё') === -1)) {
                return stem + 'у';
            }
            return stemsByStress(stressedEnding, stem, s => s + 'у');

        case ACC:
            if (surnameOkEk) {
                return word + 'а';
            }
            if (pavelName) {
                return pavelStem + 'а';
            }
            if ((getIntGender(lemma) === NEU) ||
                    (hasChar('иы', lcLastChar) && half)) {
                return word;
            }

            if (lemma.isAnimate()) {
                return decline1(engine, lemma, GEN);
            }
            return word;

        case INS:
            if (pavelName) {
                return pavelStem + 'ом';
            }
            switch (lcLastChar) {
                case 'и':
                case 'ы':
                    if (half) {
                        return decline1Half(engine, lemma, caseIndex, lcWord);
                    }
                    break;
                
                case 'й':
                case 'е':
                case 'ё':
                case 'я':
                case 'ь':
                    if ((iyWord && lemma.isASurname()) || endsWithSuffix(lcWord, ogoEndings2)) {
                        if (endsWithSuffix(lcWord, ojeEngings)) {
                            return stem + 'ым';
                        } else {
                            return stem + 'им';
                        }
                    } else if (isAdjectiveLike(lemma, lcWord)) {
                        if ((charFromEnd(lcWord, 2) === 'и') || lcWord.endsWith('хой')) {
                            // TODO add adjectives to testing.html, figure out the pattern here
                            return stem + 'им';
                        } else {
                            return stem + 'ым';
                        }
                    } else if (endsWithSuffix(lcWord, ogoEndings3)) {
                        return stem + 'ым';
                    } else if (endsWithSuffix(lcWord, egoEndings)) {
                        return stem + 'им';
                    } else if (iyWord) {
                        return eiStem() + 'ем';
                    } else if (lcWord.endsWith('це')) {
                        return word + 'м';
                    }
                    break;

                case 'ц':
                    return stemsByStress(stressedEnding, word, (w, b) =>
                        b ? (cStem(w, lemma) + 'цом') : (cStem(w, lemma) + 'цем'));

                case 'к':
                    if (surnameOkEk) {
                        return word + 'ом';
                    }
                    if (isMobileOWord(lcWord)) {
                        return init(head) + 'ком';
                    }
                    break;

                case 'н':
                case 'в':
                    if (lemma.isASurname() && endsWithSuffix(lcWord, surnameType1)) {
                        return word + 'ым';
                    }
            }

            if (soft() || hasChar('жшчщ', last(lcStem))) {
                // First name / patronymic forms in -ич (but not -вич):
                // «Фомичом», «Лукичом», «Аличом» — but «Ивановичем».
                // Plain animate nouns are not affected (Алексеич: Алексеичем).
                if ((lemma.isAName() || lemma.isAPatronymic())
                    && lcWord.endsWith('ч') && !lcWord.endsWith('вич')) {
                    return stem + 'ом';
                }
                return stemsByStress(stressedEnding, stem, (s, b) =>
                    b ? (s + 'ом') : (s + 'ем'));
            } else if (lemma.isASurname() || (lcStem.indexOf('ё') === -1)) {
                return stem + 'ом';
            }
            return stemsByStress(stressedEnding, stem, s => s + 'ом');

        case LOC:
            if ('полпути' === lcWord) {
                return word;
            }

            const locativeConfigs = locativeDictionary.get(toLocativeDictionaryKey(lemma));
            if (locativeConfigs) {
                const declensionTypes = unique(locativeConfigs.map(x => extractDeclensionType(x)));
                return declensionTypes.map(dType => toLocativeSingular1(engine, lemma, dType));
            }
            // Fall through

        case PREP:
            if (pavelName) {
                return pavelStem + 'е';
            }
            switch (lcLastChar) {
                case 'и':
                    if ('полпути' === lcWord) {
                        return word;
                    }
                case 'ы':
                    if (half) {
                        return decline1Half(engine, lemma, caseIndex, lcWord);
                    }
                    break;
                
                case 'й':
                case 'е':
                case 'ё':
                case 'я':
                case 'ь':
                    if ((iyWord && lemma.isASurname())
                        || isAdjectiveLike(lemma, lcWord)
                        || endsWithSuffix(lcWord, ogoEndings)) {
                        return stem + 'ом';
                    } else if (endsWithSuffix(lcWord, egoEndings) || lcWord.endsWith('ее')) {
                        return stem + 'ем';
                    } else if (endsWithAny(lcWord, ['воробей'])) {
                        const i = init(head);
                        return i + upperLike('ье', last(i));
                    } else if (lcWord.endsWith('ье') &&
                            (prepositionalEWords.has(unYo(lcWord)) ||
                             endsWithSuffix(unYo(lcWord), prepositionalESuffixes))) {
                        // Invariable -e prepositional form ((о) бе́ганье, в
                        // здоро́вье): skip to the generic `stem + 'е'` path below.
                        break;
                    } else if (endsWithSuffix(lcWord, jeEndings) ||
                            lcWord.endsWith('ье')) {
                        return head + 'и';
                    } else if ((lcLastChar === 'й') || ('иё' === takeLast(lcWord, 2))) {
                        return eiStem() + 'е';
                    }
                    break;

                case 'ц':
                    return cStem(word, lemma) + 'це';

                case 'к':
                    if (surnameOkEk) {
                        return word + 'е';
                    }
                    if (isMobileOWord(lcWord)) {
                        return init(head) + 'ке';
                    }
            }

            if (lemma.isASurname() || (lcStem.indexOf('ё') === -1)) {
                return stem + 'е';
            }
            return stemsByStress(stressedEnding, stem, s => s + 'е');
    }
}

function decline1Half(engine, lemma, caseIndex, lcWord) {
    const h = () => (lcWord !== 'полминуты') ?
        ('полу' + lemma.text().substring(3)) : lemma.text();

    if ('полпути' === lcWord) {
        let lemmaCopy = fastClone(lemma, init(h()) + 'ь');
        return decline0(engine, lemmaCopy, caseIndex);
    } else if (lcWord.endsWith('зни') || lcWord.endsWith('сти')) {
        let lemmaCopy = fastClone(lemma, init(h()) + 'ь');
        return decline3(engine, lemmaCopy, caseIndex);
    } else {
        let lemmaCopy = fastClone(lemma, init(h()) +
            ((takeLast(lcWord, 2) === 'ни') ? 'я' : 'а'));
        return decline2(engine, lemmaCopy, caseIndex);
    }
}

function halfSomething(lcWord) {
    if (lcWord.startsWith('пол')
        && bincludes(0b10011000000000000000000100000001, last(lcWord))
        && (lcWord[3] !== 'л')
        && (vowelCount(lcWord) >= 2)) {

        let subWord = lcWord.substring(3);

        // In case of hyphens.
        let offset = subWord.search(/[а-яё]/);

        // It must not be a vowel, nor a soft sign, nor a hard sign.
        return (offset >= 0) && bincludes(consonants, subWord[offset]);

    } else {
        return false;
    }
}

export function toLocativeSingular1(engine, lemma, declensionType) {
    if (LDT_U === declensionType) {
        const word = lemma.text();
        const lcWord = lemma.lower();
        let stem = getNounStem(lemma, lcWord);
        let head = init(word);

        const half = halfSomething(lcWord);
        const soft = (half && lcWord.endsWith('я')) || softD1(lcWord);

        if (last(lcWord) === 'й') {
            return unYo(head) + 'ю';
        } else if (soft) {
            return unYo(stem) + 'ю';
        } else if (isMobileOWord(lcWord)) {
            return unYo(init(head)) + 'ку';
        } else {
            return unYo(stem) + 'у';
        }
    } else if (LDT_PREP === declensionType) {
        return decline1(engine, lemma, PREP);
    }
}

export function softD1(lcWord) {
    return (last(lcWord) === 'ь' && !lcWord.endsWith('господь'))
            || (hasChar('её', last(lcWord)) && !endsWithAny(lcWord, ['це', 'же']));
}
