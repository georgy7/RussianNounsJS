import { getNounStem, sibilantVelarLetters } from "./_common.js";
import { FEM, COM } from "../Gender.js";
import { STEM } from "../StressDictionary.js";
import { getIntGender } from "../Lemma.js";
import { bincludes, vowels, vowelCount } from "../utils/alphabet.js";
import { toLowerCaseRu } from "../utils/letterCase.js";
import { init, last, takeLast, hasChar, endsWithAny } from "../utils/strings.js";
import { endsWithSuffix } from "../utils/trie.js";
import { nonOvSurnames_TRIE, foreignIaNames_TRIE, irregularAyaSurnames_TRIE } from "../settings/_nameExceptions.js";
import { NOM, GEN, DAT, ACC, INS, PREP, LOC } from "../caseNumbers.js";

export function decline2(engine, lemma, caseNumber) {
    const word = lemma.text();
    const lcWord = lemma.lower();

    const stem = getNounStem(lemma, lcWord);
    const lcStem = toLowerCaseRu(stem);

    const head = init(word);
    const lcHead = init(lcWord);

    const soft = () => {
        return last(lcWord) === 'я';
    };
    const ayaWord = () => {
        return lcWord.endsWith('ая') && !((vowelCount(lcWord) === 2) || bincludes(vowels, last(lcStem)));
    };
    const yayaWord = () => {
        return lcWord.endsWith('яя') && !((vowelCount(lcWord) === 2) || bincludes(vowels, last(lcStem)));
    };
    const ayaExceptions = [
        'жая', 'шая'
    ];
    // Surnames of the -ов/-ев type (Салтыкова, Абалихина) take -ов- endings.
    // Other -а/-я surname forms are declined regularly (Щерба: Щербы, Щербе);
    // the feminine form of such a surname is the same word as the masculine one.
    const ovSurname = lemma.isASurname() &&
        !endsWithSuffix(lcWord, nonOvSurnames_TRIE, true) &&
        (getIntGender(lemma) === FEM || getIntGender(lemma) === COM) &&
        (lcWord.endsWith('ова') || lcWord.endsWith('ева') ||
         lcWord.endsWith('ёва') || lcWord.endsWith('на'));
    // Names in -ая (Даная, Хая) and the Georgian surname Шенгела**я**
    // take the -и/-е endings: Данаи/Дан**е**/Дан**ю**/Дан**ей**/Дан**е**.
    const ayaIa = (lemma.isAName() || endsWithSuffix(lcWord, irregularAyaSurnames_TRIE, true)) &&
        lcWord.endsWith('ая') && !endsWithAny(lcWord, ayaExceptions);
    switch (caseNumber) {
        case NOM:
            return word;

        case GEN:
            if (ayaIa) {
                return head + 'и';
            } else if (yayaWord() || endsWithAny(lcWord, ayaExceptions)) {
                return stem + 'ей';
            } else if (ayaWord()) {
                return stem + 'ой';
            } else if (ovSurname) {
                return head + 'ой';
            } else if (lcWord.endsWith('ничья')) {
                return head + 'ей';
            } else if (
                soft() || bincludes(sibilantVelarLetters, last(lcStem))  // soft, sibilant or velar
            ) {
                return head + 'и';
            }
            return head + 'ы';

        case DAT:
            if (ayaIa) {
                return head + 'е';
            } else if (yayaWord() || endsWithAny(lcWord, ayaExceptions)) {
                return stem + 'ей';
            } else if (ayaWord()) {
                return stem + 'ой';
            } else if (ovSurname) {
                return head + 'ой';
            } else if (lemma.isAName() && endsWithSuffix(lcWord, foreignIaNames_TRIE, true)) {
                return head + 'е';
            } else if (takeLast(lcWord, 2) === 'ия') {
                return head + 'и';
            } else if (lcWord.endsWith('ничья')) {
                return head + 'ей';
            }
            return head + 'е';

        case ACC:
            if (ayaIa) {
                return head + 'ю';
            } else if (ayaWord()) {
                return stem + 'ую';
            } else if (yayaWord()) {
                return stem + 'юю';
            } else if (soft()) {
                return head + 'ю';
            }
            return head + 'у';

        case INS:
            if (ayaIa) {
                return head + 'ей';
            } else if (lemma.isAName() && endsWithSuffix(lcWord, foreignIaNames_TRIE, true)) {
                return head + 'ёй';
            } else if (yayaWord() || endsWithAny(lcWord, ayaExceptions)) {
                return stem + 'ею';
            } else if (ayaWord()) {
                return [stem + 'ой', stem + 'ою'];
            } else if (soft() ||
                    (hasChar('жшчщц', last(lcStem)) &&
                        // 'ey/eu' requires the stress not on the ending:
                        // NO_DATA (-1) and STEM (0) both mean that.
                        engine.sd.hasStressedEndingSingular(lemma, caseNumber) <= STEM)) {
                if ('и' === last(lcHead)) {
                    return head + 'ей';
                } else {
                    return [head + 'ей', head + 'ею'];
                }
            }
            return [head + 'ой', head + 'ою'];

        case PREP:
        case LOC:
            if (ayaIa) {
                return head + 'е';
            } else if (yayaWord() || endsWithAny(lcWord, ayaExceptions)) {
                return stem + 'ей';
            } else if (ayaWord()) {
                return stem + 'ой';
            } else if (ovSurname) {
                return head + 'ой';
            } else if (lemma.isAName() && endsWithSuffix(lcWord, foreignIaNames_TRIE, true)) {
                return head + 'е';
            } else if (takeLast(lcWord, 2) === 'ия') {
                return head + 'и';
            } else if (lcWord.endsWith('ничья')) {
                return head + 'ей';
            }
            return head + 'е';
    }
}
