export const CaseValues = Object.freeze([
    "именительный",
    "родительный",
    "дательный",
    "винительный",
    "творительный",
    "предложный",
    "местный"
]);

export const Case = Object.freeze({
    NOMINATIVE: CaseValues[0],
    GENITIVE: CaseValues[1],
    DATIVE: CaseValues[2],
    ACCUSATIVE: CaseValues[3],
    INSTRUMENTAL: CaseValues[4],
    PREPOSITIONAL: CaseValues[5],
    LOCATIVE: CaseValues[6]
});

// 1-based case numbers (1 — nominative, …, 7 — locative), i.e. the
// ordinal position of the case in CaseValues.
export const CaseNumbers = Object.fromEntries(CaseValues.map((x, i) => [x, i + 1]));

export function toCaseNumber(grCase) {
    return (typeof grCase === "number") ? grCase : CaseNumbers[grCase];
}
