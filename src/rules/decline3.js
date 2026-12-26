import { fastClone } from "../Lemma.js";
import { getNounStem } from "./_common.js";
import { bincludes, vowelCount, letterMask } from "../utils/alphabet.js";
import { last, takeLast, endsWithAny } from "../utils/strings.js";
import { NOM, GEN, DAT, ACC, INS, PREP, LOC } from "../caseNumbers.js";

export const specialD3 = {
    'дочь': 'дочерь',
    'мать': 'матерь'
};

export function decline3(engine, lemma, caseNumber) {
    const word = lemma.text();
    const lcWord = lemma.lower();

    if (![NOM, ACC].includes(caseNumber)) {
        if (Object.keys(specialD3).includes(lcWord)) {
            const lemmaCopy = fastClone(lemma, specialD3[lcWord]);
            return decline3(engine, lemmaCopy, caseNumber);
        }
    }

    let stem = getNounStem(lemma, lcWord);

    if (halfSomethingLight(lcWord)) {
        stem = 'полу' + stem.substring(3);
    }

    if (takeLast(lcWord, 2) === 'мя') {
        switch (caseNumber) {
            case NOM:
            case ACC:
                return word;
            case GEN:
            case DAT:
            case PREP:
            case LOC:
                return stem + 'ени';
            case INS:
                return stem + 'енем';
        }
    } else {
        switch (caseNumber) {
            case NOM:
            case ACC:
                return word;
            case GEN:
            case DAT:
            case PREP:
            case LOC:
                return stem + 'и';
            case INS:
                if (endsWithAny(lcWord, ['вошь', 'рожь', 'церковь'])) {
                    return word + 'ю';
                }
                return stem + 'ью';
        }
    }
}

// halfSomethingLight: пол- words (полуночи...) end in one of these.
const halfLightLastLetters = letterMask('иы');

function halfSomethingLight(lcWord) {
    return lcWord.endsWith('полночь') || (lcWord.startsWith('пол')
        && bincludes(halfLightLastLetters, last(lcWord))
        && (vowelCount(lcWord) >= 2));
}
