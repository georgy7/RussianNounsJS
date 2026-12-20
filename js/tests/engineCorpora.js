/*
 * engineCorpora.js — the OpenCorpora noun suite on a generic JS engine
 * (Duktape, QuickJS, MuJS; a sibling of espruinoCorpora.js and a port
 * of the Node.js runTests.js + testCore.js pipeline).
 *
 * This file is the final part of the combined per-letter program built
 * by runEngines.sh:
 *   [polyfills.js][dist/RussianNouns.es5.js][zaliznyakPrepositional.js]
 *   [var CORPORA_PRE = <the letter's words, pre-decoded JSON, UTF-8>;]
 *   [var CORPORA_FREQ = <mostFrequent.json, UTF-8>;]
 *   [var CORPORA_FILE / CORPORA_OFFSET / CORPORA_ROWBASE;]
 *   [this file]
 *
 * The library (the ES5 IIFE build) sets the global `RussianNouns`;
 * zaliznyakPrepositional.js (UMD) sets the global
 * `zaliznyakPrepositional`.
 *
 * Data: the opencorpora-testing/nouns_<letter>.json files are decoded
 * ahead of time by runEngines.sh (the same delta/incremental scheme
 * the Node suite uses, done in Python once per letter) into a flat
 * array of {w, gm, g, c, p} objects in the virtual m+f+n+c+p order.
 * `gm` is the source array key ('m'/'f'/'n'/'c'/'p') and is the
 * word's gender, exactly like the Node run (which iterates the
 * m/f/n/c/p arrays).
 *
 * Chunking: the whole corpus is 129k words, so runEngines.sh runs each
 * letter in its own engine process (31 processes per engine); the
 * letter's data itself is split into IIFE-wrapped array chunks (about
 * 1500 words each) by buildEngineLetter.py - Duktape's compiler
 * accepts at most ~65536 constants per function and MuJS's overflows
 * its 16-bit jump offset on large top-level code (see the script).
 * A stuck or crashed letter is visible and re-runnable in isolation.
 *
 * Differences from the Espruino port (engineCorpora is the Unicode
 * twin of espruinoCorpora):
 *   - the engines handle Unicode natively: the case helpers are the
 *     native toLowerCase / toUpperCase, the upper-case cross-check
 *     always runs (as in Node), and the CORPORA_LOG lines carry raw
 *     UTF-8 (only the in-block newlines are escaped as \n).
 *   - no memory-corruption workaround (row numbers are trusted as
 *     printed; runEngines.sh does not recompute them).
 *
 * Logs: the run always collects the per-form error/warning details
 * exactly like runTests.js --logs (the same block format and the same
 * word ordering: the letters in the fixed order, m/f/n/c/p within a
 * letter; CORPORA_ROWBASE is the number of words in the preceding
 * letters). runEngines.sh turns the lines into
 * <engine>_all_errors.log / <engine>_frequent_errors.log /
 * <engine>_all_warnings.log / <engine>_frequent_warnings.log in the
 * webdemo root - the same format and sorting as the Node logs, so the
 * three can be diffed directly.
 */

'use strict';

// The engines' standard output: Duktape and MuJS provide print(),
// QuickJS both print() and console.log; use whichever exists.
var _out = (typeof print === 'function')
    ? function (s) { print(s); }
    : function (s) { console.log(s); };

var rn = RussianNouns;
var rne = new RussianNouns.Engine();

var GENDER_M = rn.Gender.MASCULINE;
var GENDER_F = rn.Gender.FEMININE;
var GENDER_N = rn.Gender.NEUTER;
var GENDER_C = rn.Gender.COMMON;

// ---------------------------------------------------------------------------
// 8-bit string helpers
// ---------------------------------------------------------------------------

// The engines handle Unicode natively, so the case helpers are the
// native methods (the library detects the encoding at load time and
// takes the Unicode path).
function toLower(s) {
    return s.toLowerCase();
}

function upperAll(s) {
    return s.toUpperCase();
}

function arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }
    return true;
}

function arraysEqualCI(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
        if (a[i] !== b[i] && toLower(a[i]) !== toLower(b[i])) return false;
    }
    return true;
}

function uniq(a) {
    return a.filter(function (item, index) { return a.indexOf(item) === index; });
}

function pushUnique(arr, other) {
    for (var i = 0; i < other.length; i++) {
        if (arr.indexOf(other[i]) < 0) arr.push(other[i]);
    }
}

function unYoAll(list) {
    var r = [];
    for (var i = 0; i < list.length; i++) {
        r.push(toLower(list[i]).split('ё').join('е'));
    }
    return r;
}

// ---------------------------------------------------------------------------
// Log helpers (runTests.js --logs format; see the header)
// ---------------------------------------------------------------------------

// The lemma exactly as runTests.js writes it to the logs:
// lowercased, ё -> е.
function normLemma(w) {
    return toLower(w).split('ё').join('е');
}

// The engines write the output in raw UTF-8; only the newlines have to
// be escaped so that a CORPORA_LOG line stays a single line.
function escLog(s) {
    return s.split('\n').join('\\n');
}

// The most-frequent dictionary (mostFrequent.json, already normalized
// exactly like the log lemmas) as a sorted array + binary search: the
// polyfill Set is array-based and would make per-word has() O(n).
var freqSorted = [];
if (typeof CORPORA_FREQ !== 'undefined') {
    freqSorted = CORPORA_FREQ.slice();
    freqSorted.sort();
}

function freqHas(w) {
    var lo = 0, hi = freqSorted.length - 1;
    while (lo <= hi) {
        var mid = (lo + hi) >> 1;
        if (freqSorted[mid] === w) return true;
        if (freqSorted[mid] < w) { lo = mid + 1; } else { hi = mid - 1; }
    }
    return false;
}

var CASE_ABBR = ['им.п.', 'род.п.', 'дат.п.', 'вин.п.', 'твор.п.', 'предл.п.', 'мест.п.'];
var PCASE_ABBR = ['им.п.', 'род.п.', 'дат.п.', 'вин.п.', 'твор.п.', 'предл.п.'];

// ---------------------------------------------------------------------------
// Zaliznyak prepositional-case truth (the UMD module sets the global
// `zaliznyakPrepositional`; runEspruinoCorpora.sh includes it in the
// chunk files before this one)
// ---------------------------------------------------------------------------
var zaliznyakPrepositionalModule =
    (typeof zaliznyakPrepositional !== 'undefined') ? zaliznyakPrepositional : null;

function unYoString(s) {
    return s.split('ё').join('е').split('Ё').join('Е');
}

// ---------------------------------------------------------------------------
// Counters (the same set as testCore.createCounters, plus the ones this
// port needs for the console summary)
// ---------------------------------------------------------------------------

var counters = {
    totalWords: 0,
    totalWordsSingular: 0,
    totalCases: 0,
    wrongCases: 0,
    wrongWordsSingular: 0,
    correctWordsWithWarningsSingular: 0,
    pluralizeTotal: 0,
    pluralizeWrong: 0,
    totalCasesPluralExceptNominative: 0,
    wrongCasesPluralExceptNominative: 0,
    skipped: 0,
    wrongWords: 0,      // words with at least one failure (Ошибок)
    warnOnlyWords: 0    // words with no failure and at least one warning (предупреждений)
};

// ---------------------------------------------------------------------------
// Ojejojueju — instrumental case о/е ending flexibility
// (a port of testCore.ojejojuejuStatus)
// ---------------------------------------------------------------------------

function ojejojuejuStatus(expected, actual, caseType) {
    if (caseType !== rn.Case.INSTRUMENTAL) return undefined;
    var all = ['ой', 'ей', 'ою', 'ею'];
    var suExpected = uniq(expected).sort();
    var suActual = uniq(actual).sort();
    function tooShort(w) { return w.length < 3; }
    function getEnding(w) { return w.substring(w.length - 2); }
    function getStem(w) { return w.substring(0, w.length - 2); }
    function wordMatches(w) { return all.indexOf(getEnding(w)) >= 0; }

    var i;
    for (i = 0; i < suExpected.length; i++) { if (tooShort(suExpected[i])) return undefined; }
    for (i = 0; i < suActual.length; i++) { if (tooShort(suActual[i])) return undefined; }
    var allMatchExp = true;
    for (i = 0; i < suExpected.length; i++) { if (!wordMatches(suExpected[i])) { allMatchExp = false; break; } }
    var allMatchAct = true;
    for (i = 0; i < suActual.length; i++) { if (!wordMatches(suActual[i])) { allMatchAct = false; break; } }
    if (!allMatchExp || !allMatchAct) return undefined;

    var expStems = uniq(suExpected.map(getStem));
    var actStems = uniq(suActual.map(getStem));
    var expVowels = uniq(suExpected.map(getEnding).map(function (x) { return x[0]; })).sort();
    var actVowels = uniq(suActual.map(getEnding).map(function (x) { return x[0]; })).sort();

    if (expStems.length === 1 && actStems.length === 1 &&
        expStems[0] === actStems[0] &&
        expVowels.length === 1 && actVowels.length === 1 &&
        expVowels[0] === actVowels[0]) {
        if (arraysEqual(suExpected, suActual) ||
            (expStems[0].length >= 3 && suExpected.every(function (w) { return suActual.indexOf(w) >= 0; }))) {
            return 'valid';
        }
        return 'doubtful';
    }
    return undefined;
}

// ---------------------------------------------------------------------------
// Evaluation (a port of testCore.evaluateSingularCase without the
// Zaliznyak branch — see the header)
// ---------------------------------------------------------------------------

function evaluateSingularCase(actual, expected, caseType, word, gender) {
    var sameCount = uniq(actual).length === uniq(expected).length;
    var everyExpectedIsInActual = expected.every(function (e) { return actual.indexOf(e) >= 0; });

    var actualYo = unYoAll(actual);
    var expectedYo = unYoAll(expected);

    var exactMatchIgnoringYo = sameCount && expectedYo.every(function (y) {
        return actualYo.indexOf(y) >= 0;
    });

    var exactMatchIgnoringNjeNjiAndYo = sameCount && actual.length === 1 && (function () {
        var yoLess = expectedYo[0];
        var actualYoLess = actualYo[0];
        if (!(yoLess.endsWith('нье') || yoLess.endsWith('ньи'))) return false;
        if (!(actualYoLess.endsWith('нье') || actualYoLess.endsWith('ньи'))) return false;
        return yoLess.substring(0, yoLess.length - 3) === actualYoLess.substring(0, actualYoLess.length - 3);
    })();

    var isPrepOrLoc = (caseType === rn.Case.PREPOSITIONAL || caseType === rn.Case.LOCATIVE);

    // Zaliznyak-based truth switch (a 1:1 port of the testCore branch):
    // for the prepositional/locative case of neuter -ье words, when the
    // corpus expects a single form and the forms differ only in the final
    // е/и (ё-insensitive), the prepositional form marked by Zaliznyak's
    // dictionary is the source of truth: matching it is 'ok', deviating
    // from it is a warning. (substring instead of str[i]: the latter is
    // broken in Espruino 2v29 on built-up strings.)
    if (isPrepOrLoc && gender === GENDER_N &&
        unYoString(word).endsWith('ье') &&
        sameCount && actual.length === 1 && expected.length === 1) {
        var exp = unYoString(expected[0]);
        var act = unYoString(actual[0]);
        var eLast = exp.substring(exp.length - 1);
        var aLast = act.substring(act.length - 1);
        if ((eLast === 'е' || eLast === 'и') &&
            (aLast === 'е' || aLast === 'и') &&
            exp.substring(0, exp.length - 1) === act.substring(0, act.length - 1)) {
            var actVerdict = (aLast === 'е') ? 'e' : 'i';
            var ending = zaliznyakPrepositionalModule ?
                zaliznyakPrepositionalModule.getEnding(word) : null;
            if (ending === 'both' || ending === actVerdict) {
                return { ok: true, failure: false, warning: false, failureOrWarning: false };
            }
            if (ending !== null) {
                return { ok: false, failure: false, warning: true, failureOrWarning: true };
            }
        }
    }

    var ok, failure, warning;
    if ((everyExpectedIsInActual && sameCount) ||
        ojejojuejuStatus(expected, actual, caseType) === 'valid') {
        ok = true; failure = false; warning = false;
    } else if (
        ojejojuejuStatus(expected, actual, caseType) === 'doubtful' ||
        (caseType === rn.Case.GENITIVE && actual[0] === expected[0]) ||
        (isPrepOrLoc && gender === GENDER_N && word.endsWith('нье') && exactMatchIgnoringNjeNjiAndYo) ||
        exactMatchIgnoringYo
    ) {
        ok = false; failure = false; warning = true;
    } else {
        ok = false; failure = true; warning = false;
    }
    return { ok: ok, failure: failure, warning: warning, failureOrWarning: failure || warning };
}

function evaluatePluralCaseResult(actual, expected, isNominative, pluraleTantum) {
    var actualSorted = actual.slice().sort();
    var expectedSorted = expected.slice().sort();
    var failure = !arraysEqual(actualSorted, expectedSorted);
    var warning = false;
    if (!failure) warning = !arraysEqual(actual, expected);
    if (failure) {
        if (isNominative) {
            if (!pluraleTantum) counters.pluralizeWrong++;
        } else {
            counters.wrongCasesPluralExceptNominative++;
        }
    }
    return { failure: failure, warning: warning, failureOrWarning: failure || warning };
}

// ---------------------------------------------------------------------------
// Word processing (a port of testCore.testGender for one word)
// ---------------------------------------------------------------------------

function generateDeclensionForms(lemma, lemmaUpperCase, caseType) {
    var actual, actualUpper;
    try {
        actual = rne.decline(lemma, caseType);
        if (lemmaUpperCase) {
            actualUpper = rne.decline(lemmaUpperCase, caseType);
            if (!arraysEqualCI(actual, actualUpper)) {
                throw new Error('Different upper-case result, case: ' + caseType);
            }
        }
    } catch (e) {
        if (e.message === 'unsupported') {
            actual = ['-----'];
        } else {
            throw e;
        }
    }
    return actual;
}

function processWord(item, gender, word, expCases, expPlural, rowNumber, genderLabel) {
    counters.totalWords++;

    var pluraleTantum = item.g.indexOf('Pltm') >= 0;
    var animate = item.g.indexOf('anim') >= 0;
    var fixed = item.g.indexOf('Fixd') >= 0;
    var abbr = item.g.indexOf('Abbr') >= 0;
    var surname = item.g.indexOf('Surn') >= 0;
    var name = item.g.indexOf('Name') >= 0;
    var declension = '';
    var logEntries = [];

    var spec = {
        text: word, gender: gender, animate: animate,
        surname: surname, name: name,
        indeclinable: fixed, pluraleTantum: pluraleTantum
    };
    var lemma = rn.createLemmaOrNull(spec);
    if (!lemma) {
        counters.skipped++;
        return;
    }
    try { declension = lemma.getDeclension(); } catch (e2) { /* -> \x97 */ }
    // Native Unicode case conversion is available in every target
    // engine, so the upper-case cross-check always runs (as in Node).
    var doUpper = true;
    var lemmaUpperCase = null;
    if (doUpper) {
        lemmaUpperCase = rn.createLemmaOrNull({
            text: upperAll(word), gender: gender, animate: animate,
            surname: surname, name: name,
            indeclinable: fixed, pluraleTantum: pluraleTantum
        });
        if (!lemmaUpperCase) {
            throw new Error('Could not create the upper-case lemma "' + word + '".');
        }
    }

    var wordIsWrong = false;
    var wordHasWarning = false;

    // ---- singular ----
    if (!pluraleTantum) {
        counters.totalWordsSingular++;
        counters.totalCases += 6;
        for (var j = 0; j < 7; j++) {
            var c = rn.CASES[j];
            var expected = expCases[j];
            var actual = generateDeclensionForms(lemma, lemmaUpperCase, c);
            var evaluation = evaluateSingularCase(actual, expected, c, word, gender);
            if (evaluation.failure) {
                counters.wrongCases++;
                wordIsWrong = true;
                logEntries.push({ k: 'E', p: 0, j: j, e: expected, a: actual });
                _out('CORPORA_ERR ' + CORPORA_FILE + ' ' + word + ' ' + c +
                    ' expected=[' + expected.join(',') + '] actual=[' + actual.join(',') + ']');
            } else if (evaluation.warning) {
                wordHasWarning = true;
                logEntries.push({ k: 'W', p: 0, j: j, e: expected, a: actual });
                _out('CORPORA_WARN ' + CORPORA_FILE + ' ' + word + ' ' + c +
                    ' expected=[' + expected.join(',') + '] actual=[' + actual.join(',') + ']');
            }
        }
        if (wordIsWrong) {
            counters.wrongWordsSingular++;
        } else if (wordHasWarning) {
            counters.correctWordsWithWarningsSingular++;
        }
    }

    // ---- plural ----
    // The same gate as testCore.processPluralForms: check the plural
    // whenever the corpus carries plural data at all (expPlural.length
    // > 0). When the plural nominative itself is empty but the other
    // cases are filled in (4 words in the full corpus: супруг,
    // супруга, корея, раба), the library cannot build the forms (it
    // declines them from the plural nominative, of which there is
    // none), so the actual list stays [] and each filled-in corpus
    // case fails with "получил «»" - exactly as in the Node run.
    if (expPlural.length > 0) {
        var nominativeSimple, nominativeUpper;
        if (!expPlural[0] || expPlural[0].length === 0) {
            nominativeSimple = [];
            nominativeUpper = [];
        } else if (pluraleTantum) {
            nominativeSimple = expPlural[0];
            nominativeUpper = doUpper ? expPlural[0].map(upperAll) : nominativeSimple;
        } else {
            counters.pluralizeTotal++;
            nominativeSimple = rne.pluralize(lemma);
            nominativeUpper = doUpper ? rne.pluralize(lemmaUpperCase) : nominativeSimple;
            if (doUpper && !arraysEqualCI(nominativeSimple, nominativeUpper)) {
                throw new Error('Different upper-case plurals: ' + word);
            }
        }

        for (var k = 0; k < 6; k++) {
            var expectedPl = expPlural[k];
            if (!expectedPl || expectedPl.length === 0) continue;
            var isNominative = k === 0;
            var actualForms;
            if (isNominative) {
                actualForms = nominativeSimple;
            } else {
                counters.totalCasesPluralExceptNominative++;
                var unique = [];
                var uniqueUpper = unique;
                for (var f = 0; f < nominativeSimple.length; f++) {
                    pushUnique(unique, rne.decline(lemma, rn.CASES[k], nominativeSimple[f]));
                    if (doUpper) {
                        if (uniqueUpper === unique) uniqueUpper = [];
                        pushUnique(uniqueUpper, rne.decline(lemmaUpperCase, rn.CASES[k], nominativeUpper[f]));
                    }
                }
                if (doUpper && !arraysEqualCI(unique, uniqueUpper)) {
                    throw new Error('Different upper-case plural forms: ' + word + ', case ' + rn.CASES[k]);
                }
                actualForms = unique;
            }
            var plEvaluation = evaluatePluralCaseResult(actualForms, expectedPl, isNominative, pluraleTantum);
            if (plEvaluation.failure) {
                wordIsWrong = true;
                logEntries.push({ k: 'E', p: 1, j: k, e: expectedPl, a: actualForms });
                _out('CORPORA_ERR ' + CORPORA_FILE + ' ' + word + ' PL' + (k + 1) +
                    ' expected=[' + expectedPl.join(',') + '] actual=[' + actualForms.join(',') + ']');
            } else if (plEvaluation.warning) {
                wordHasWarning = true;
                logEntries.push({ k: 'W', p: 1, j: k, e: expectedPl, a: actualForms });
                _out('CORPORA_WARN ' + CORPORA_FILE + ' ' + word + ' PL' + (k + 1) +
                    ' expected=[' + expectedPl.join(',') + '] actual=[' + actualForms.join(',') + ']');
            }
        }
    }

    if (wordIsWrong) {
        counters.wrongWords++;
    } else if (wordHasWarning) {
        counters.warnOnlyWords++;
    }

    // ---- log block (runTests.js --logs format, see the header) ----
    if (logEntries.length > 0) {
        var freq = !abbr && freqHas(normLemma(word));
        var header = normLemma(word) + ' | #' + rowNumber + ' | род: ' + genderLabel +
            ' | склон: ' + (declension || '\x97') + ' | pltm=' + pluraleTantum +
            ' fixd=' + fixed + ' anim=' + animate + ' freq=' + freq;
        var lines = [header];
        for (var li = 0; li < logEntries.length; li++) {
            var le = logEntries[li];
            lines.push('  ' + (le.p ? 'мн. ' : 'синг ') +
                (le.p ? PCASE_ABBR : CASE_ABBR)[le.j] +
                ': ожидал \xab' + le.e.join(', ') + '\xbb, получил \xab' + le.a.join(', ') + '\xbb [' + le.k + ']');
        }
        _out('CORPORA_LOG ' + rowNumber + ' ' + escLog(lines.join('\n') + '\n\n'));
    }
}

// ---------------------------------------------------------------------------
// Driver: the pre-decoded chunk (CORPORA_PRE, a flat array of
// {w, gm, g, c, p} objects in the virtual m+f+n+c+p order of the
// letter)
// ---------------------------------------------------------------------------

// The gender comes from the source array key (m/f/n/c/p), exactly like
// the Node run; the g markers only carry the flags (anim, Fixd, ...).
function genderOf(gm) {
    if (gm === 'm') return GENDER_M;
    if (gm === 'f') return GENDER_F;
    if (gm === 'n') return GENDER_N;
    if (gm === 'c') return GENDER_C;
    if (gm === 'p') return null;
    throw new Error('unknown gender array key: ' + gm);
}

if (typeof CORPORA_PRE === 'undefined' || !CORPORA_PRE) {
    _out('CORPORA_ERROR ' + CORPORA_FILE + ' fatal: CORPORA_PRE is undefined (check the chunk file build)');
    throw new Error('CORPORA_PRE is undefined');
}

var total = CORPORA_PRE.length;
var rowbase = (typeof CORPORA_ROWBASE === 'number') ? CORPORA_ROWBASE : 0;
// CORPORA_OFFSET is the chunk's first word index within the letter
// (the chunk file carries only its own words, so the row numbers must
// be shifted by it to stay global over the letter, as in the Node run).
var chunkOffset = (typeof CORPORA_OFFSET === 'number') ? CORPORA_OFFSET : 0;

_out('CORPORA_START ' + CORPORA_FILE + ' words=' + total + ' chunk=[' + chunkOffset + ',' + (chunkOffset + total) + ')');

var processedInChunk = 0;
for (var i = 0; i < total; i++) {
    var item = CORPORA_PRE[i];
    var pluraleTantum = item.g.indexOf('Pltm') >= 0;
    var word = pluraleTantum ? item.p[0][0] : item.c[0][0];
    var gender = genderOf(item.gm);
    var rowNumber = rowbase + chunkOffset + i + 1;
    // the em dash marks a word without a gender (pluralia tantum), the
    // same marker the Node logs use; \u2014 because the engines read
    // their sources as UTF-8 (in CP1251 it is the single byte 0x97)
    var genderLabel = (gender === null) ? '\u2014' : gender;
    processWord(item, gender, word, item.c, item.p, rowNumber, genderLabel);
    processedInChunk++;

    if (processedInChunk % 500 === 0) {
        _out('CORPORA_PROGRESS ' + CORPORA_FILE + ' ' + processedInChunk + '/' + total);
    }
}

var singularPct = counters.totalWordsSingular > 0
    ? ((counters.totalWordsSingular - counters.wrongWordsSingular) / counters.totalWordsSingular * 100).toFixed(2)
    : '100.00';
var formsPct = counters.totalCases > 0
    ? ((counters.totalCases - counters.wrongCases) / counters.totalCases * 100).toFixed(2)
    : '100.00';
var warningsPct = counters.totalWordsSingular > 0
    ? (counters.correctWordsWithWarningsSingular / counters.totalWordsSingular * 100).toFixed(2)
    : '0.00';
var pluralizePct = counters.pluralizeTotal > 0
    ? ((counters.pluralizeTotal - counters.pluralizeWrong) / counters.pluralizeTotal * 100).toFixed(2)
    : '100.00';
var pluralFormsPct = counters.totalCasesPluralExceptNominative > 0
    ? ((counters.totalCasesPluralExceptNominative - counters.wrongCasesPluralExceptNominative)
       / counters.totalCasesPluralExceptNominative * 100).toFixed(2)
    : '100.00';

_out('Правильные слова в единственном числе:',
    (counters.totalWordsSingular - counters.wrongWordsSingular) + '/' + counters.totalWordsSingular + ' (' + singularPct + '%)');
_out('Правильные формы в единственном числе:',
    (counters.totalCases - counters.wrongCases) + '/' + counters.totalCases + ' (' + formsPct + '%)');
_out('Правильные слова с предупреждениями:',
    counters.correctWordsWithWarningsSingular + '/' + counters.totalWordsSingular + ' (' + warningsPct + '%)');
_out('Правильное образование множественного числа:',
    (counters.pluralizeTotal - counters.pluralizeWrong) + '/' + counters.pluralizeTotal + ' (' + pluralizePct + '%)');
_out('Правильные формы во множественном числе (кроме им.п.):',
    (counters.totalCasesPluralExceptNominative - counters.wrongCasesPluralExceptNominative) + '/' + counters.totalCasesPluralExceptNominative + ' (' + pluralFormsPct + '%)');
_out('Всего слов (в чанке): ' + counters.totalWords + ', пропущено лемм: ' + counters.skipped);
_out('Ошибок (слов): ' + counters.wrongWords + ', предупреждений (слов): ' + counters.warnOnlyWords);
_out('CORPORA_RESULT ' + CORPORA_FILE + ' ' +
    counters.totalWords + ' ' + counters.totalWordsSingular + ' ' + counters.wrongWordsSingular + ' ' +
    counters.totalCases + ' ' + counters.wrongCases + ' ' + counters.correctWordsWithWarningsSingular + ' ' +
    counters.pluralizeTotal + ' ' + counters.pluralizeWrong + ' ' +
    counters.totalCasesPluralExceptNominative + ' ' + counters.wrongCasesPluralExceptNominative + ' ' +
    counters.skipped + ' ' + counters.wrongWords + ' ' + counters.warnOnlyWords);

result = true;
