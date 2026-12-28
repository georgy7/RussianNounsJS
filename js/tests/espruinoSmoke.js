// Espruino smoke test for the RussianNounsJS v3 library.
// The test file must be plain ASCII-compatible UTF-8 (Cyrillic allowed
// only in string literals): the runner converts it to CP1251 and
// escapes all non-ASCII bytes to \xNN before concatenation.
//
// Run through the runner (js/runEspruino.sh), not standalone: the
// combined file contains [polyfills.js][RN.js][this file], so the
// library is available as the global `RussianNouns`.
//
// Contract: set `result` to true/false at the end so that the file
// also works with `espruino --test`.

var Gender = RussianNouns.Gender;
var Case = RussianNouns.Case;
var CASES = RussianNouns.CASES;
var Stress = RussianNouns.Stress;
var rne = new RussianNouns.Engine();
var failures = 0;

function expectEq(a, b, msg) {
    var sa = JSON.stringify(a);
    var sb = JSON.stringify(b);
    if (sa !== sb) {
        console.log('FAIL ' + msg + ': ' + sa + ' !== ' + sb);
        failures++;
    }
}

// --- 1. Basic declension of a feminine noun, all 7 case numbers ---
var mountain = rne.decline({ text: 'гора', gender: Gender.FEMININE }, 1);
expectEq(CASES.length, 7, 'CASES has 7 cases');
expectEq(mountain, ['гора'], 'NOM гора');
expectEq(rne.decline({ text: 'гора', gender: Gender.FEMININE }, 2), ['горы'], 'GEN горы');
expectEq(rne.decline({ text: 'гора', gender: Gender.FEMININE }, 5), ['горой', 'горою'], 'INS горой/горою');
expectEq(rne.decline({ text: 'гора', gender: Gender.FEMININE }, 6), ['горе'], 'PREP горе');
expectEq(rne.decline({ text: 'гора', gender: Gender.FEMININE }, 7), ['горе'], 'LOC горе');

// --- 2. Plural ---
var mountains = rne.pluralize({ text: 'гора', gender: Gender.FEMININE });
expectEq(mountains, ['горы'], 'pluralize горы');

// --- 3. Numbers: the operations the library actually performs ---
// The library never uses Math.pow (which is inexact for large
// arguments on Espruino!). Its largest integer is the
// StressDictionary key: (((flags & 0x1FF) << 8) | yo) * 2^32 + hash,
// which stays below 2^49 and must remain exact (IEEE 754 double).
var keyMax = (((0x1FF) << 8) | 0xFF) * 0x100000000 + (0x100000000 - 1);
expectEq(keyMax, 562949953421311, 'sd key max stays exact');
// Letter masks: 1 << n for n up to 31 must be exact.
expectEq(1 << 30, 1073741824, '1 << 30');
// The hash step (hash * 33 + c) % 2^32, hash < 2^32, stays exact.
var h = 0;
for (var i = 0; i < 32; i++) {
    h = (h * 33 + 0xFF) % 0x100000000;
}
expectEq(h, 2033476064, 'hash step exact');

// --- 4. The stress dictionary itself (flat Map with large keys) ---
var L = RussianNouns.Lemma.create({ text: 'гора', gender: Gender.FEMININE });
expectEq(rne.sd.hasStressedEndingSingular(L, 5), Stress.NO_DATA, 'sd: unknown word -> Stress.NO_DATA');
// put() stores an entry under the (flags, yo-position, hash) key and
// the entry must be findable again for the same lemma.
rne.sd.put(L, 'SSSSESE-SEESEE');
expectEq(rne.sd.hasStressedEndingSingular(L, 5), Stress.ENDING, 'sd: E -> Stress.ENDING');
expectEq(rne.sd.hasStressedEndingSingular(L, 1), Stress.STEM, 'sd: S -> Stress.STEM');
expectEq(rne.sd.hasStressedEndingPlural(L, 5), Stress.ENDING, 'sd plural: E -> Stress.ENDING');
// A different word is not affected by the put.
var L2 = RussianNouns.Lemma.create({ text: 'дуб', gender: Gender.MASCULINE });
expectEq(rne.sd.hasStressedEndingSingular(L2, 5), Stress.NO_DATA, 'sd: other word untouched');

result = failures === 0;
if (result) {
    console.log('SMOKE TEST PASSED');
} else {
    // Plain-file mode (espruino file.js) only exits non-zero on an
    // uncaught exception, so make the failure visible to the runner.
    throw new Error(failures + ' failure(s)');
}
