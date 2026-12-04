import { decline3 } from "./decline3.js";
import { init } from "../utils/strings.js";
import { NOM, GEN, DAT, ACC, INS, PREP, LOC } from "../caseNumbers.js";

export function decline0(engine, lemma, caseNumber) {
    const word = lemma.text();
    const lcWord = lemma.lower();
    if (lcWord.endsWith('путь')) {
        if (caseNumber === INS) {
            return init(word) + 'ём';
        } else {
            return decline3(engine, lemma, caseNumber);
        }
    } else if (lcWord.endsWith('дитя')) {
        switch (caseNumber) {
            case NOM:
            case ACC:
                return word;
            case GEN:
            case DAT:
            case PREP:
            case LOC:
                return word + 'ти';
            case INS:
                return [word + 'тей', word + 'тею'];
        }
    } else {
        // The program can reach this branch only due to a bug: the only
        // words with different declensions in Russian are «путь» and «дитя»
        // (neuter words in -мя are handled by us as the third declension).
        // We return the word unchanged instead of throwing an exception.
        return word;
    }
}
