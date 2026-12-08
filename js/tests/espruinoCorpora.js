/*
 * espruinoCorpora.js — the OpenCorpora noun suite on the Espruino
 * interpreter (a port of the Node.js runTests.js + testCore.js pipeline).
 *
 * This file is the final part of the combined program built by
 * runEspruinoCorpora.sh:
 *   [polyfills.js][testPolyfills.js][RN.js]
 *   [var CORPORA_DATA = <the letter's JSON, raw CP1251 bytes>;]
 *   [var CORPORA_FREQ = <mostFrequent.json, raw CP1251 bytes>;]
 *   [var CORPORA_FILE / CORPORA_OFFSET / CORPORA_COUNT / CORPORA_ROWBASE / CORPORA_UPPER;]
 *   [this file]
 *   (the escaped zaliznyakPrepositional.js is included before this
 *    file by runEspruinoCorpora.sh; it sets the global
 *    `zaliznyakPrepositional`)
 *
 * The library is available as the global `RussianNouns`.
 *
 * Data: one of the opencorpora-testing/nouns_<letter>.json files. The
 * `dict` array is delta-encoded (knowThyself) and every word's
 * `cases` / `casesPlural` entries are incremental codes decoded against
 * a running base string (one decoder state per gender array) — the same
 * format the Node suite consumes.
 *
 * Chunking: the whole corpus is 129k words (~1 hour of interpreter
 * time), so runEspruinoCorpora.sh splits every letter into chunks of
 * CORPORA_COUNT words and runs each chunk in its own interpreter
 * process (the words [CORPORA_OFFSET, CORPORA_OFFSET + CORPORA_COUNT)
 * of the virtual m+f+n+c+p sequence are processed; all preceding words
 * are still decoded, because the incremental codes are stateful).
 *
 * Differences from the Node run (documented, expected):
 *   - words whose corpus entry has an empty plural nominative
 *     (casesPlural[0] = null) but filled-in other plural cases are
 *     skipped by the plural part of this port: the Node harness
 *     cannot decline them either (it declines the non-nominative
 *     plural cases from the plural nominative, of which there is
 *     none) and reports false errors for them (4 words in the full
 *     corpus: корей, раба, супруг, супруга);
 *   - the Espruino 2v29 interpreter has a memory-corruption bug that
 *     appears after long work in one process (a few percent of words
 *     may get corrupted plural forms in a full run, e.g. "бубнов"
 *     -> "буов"). Keep CHUNK small (150 is a good default for the
 *     current corpus); the affected words are still visible in the
 *     CORPORA_ERR lines, which makes the run auditable.
 *   - the console re-encodes high bytes as UTF-8 pairs when writing
 *     the .out files (decode them accordingly when parsing).
 *
 * Logs: the run always collects the per-form error/warning details
 * exactly like runTests.js --logs (the same block format and the same
 * word ordering: the letters in the fixed order, m/f/n/c/p within a
 * letter; CORPORA_ROWBASE is the number of words in the preceding
 * letters) and prints them as CORPORA_LOG lines, high bytes escaped as
 * \xNN (the console would re-encode raw high bytes). runEspruinoCorpora.sh
 * turns the lines into espruino_all_errors.log /
 * espruino_frequent_errors.log / espruino_all_warnings.log /
 * espruino_frequent_warnings.log in the webdemo root - the same format
 * and sorting as the Node logs, so the two can be diffed directly.
 *
 * 8-bit interpreter notes (Espruino, CP1251):
 *   - the native String.prototype.toLowerCase / toUpperCase are no-ops
 *     for high bytes, so the test comparisons use toLower8 / upperAll8
 *     below (the library itself is unaffected — it detects the 8-bit
 *     encoding at load time);
 *   - String.prototype.replaceAll does not exist: use split/join;
 *   - no compound assignment on strings, no str[i] on built-up words
 *     (see the fuzz tests for the details);
 *   - characters are compared by their CP1251 byte values.
 */

'use strict';

var rn = RussianNouns;
var rne = new RussianNouns.Engine();

var GENDER_M = rn.Gender.MASCULINE;
var GENDER_F = rn.Gender.FEMININE;
var GENDER_N = rn.Gender.NEUTER;
var GENDER_C = rn.Gender.COMMON;

// ---------------------------------------------------------------------------
// 8-bit string helpers
// ---------------------------------------------------------------------------

function toLower8(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
        var ch = s.charCodeAt(i);
        if (ch >= 0xC0 && ch <= 0xDF) { out = out + String.fromCharCode(ch + 0x20); }
        else if (ch === 0xA8) { out = out + String.fromCharCode(0xB8); }
        else if (ch >= 0x41 && ch <= 0x5A) { out = out + String.fromCharCode(ch + 0x20); }
        else { out = out + s.substring(i, i + 1); }
    }
    return out;
}

function upperAll8(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
        var ch = s.charCodeAt(i);
        if (ch >= 0xE0 && ch <= 0xFF) { out = out + String.fromCharCode(ch - 0x20); }
        else if (ch === 0xB8) { out = out + String.fromCharCode(0xA8); }
        else if (ch >= 0x61 && ch <= 0x7A) { out = out + String.fromCharCode(ch - 0x20); }
        else { out = out + s.substring(i, i + 1); }
    }
    return out;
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
        if (a[i] !== b[i] && toLower8(a[i]) !== toLower8(b[i])) return false;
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
        r.push(toLower8(list[i]).split('ё').join('е'));
    }
    return r;
}

// ---------------------------------------------------------------------------
// Log helpers (runTests.js --logs format; see the header)
// ---------------------------------------------------------------------------

// The lemma exactly as runTests.js writes it to the logs:
// lowercased, ё -> е.
function normLemma(w) {
    return toLower8(w).split('ё').join('е');
}

// Escape high bytes and newlines for the CORPORA_LOG lines (the console
// would re-encode a raw high byte into a UTF-8 pair of the Latin-1
// value, and a real newline would split the line). The log text is
// Cyrillic/ASCII, so it contains no backslashes that would need their
// own escape.
function escLog(s) {
    var H = '0123456789abcdef';
    var out = '';
    for (var i = 0; i < s.length; i++) {
        var ch = s.charCodeAt(i);
        if (ch === 0x0a) {
            out = out + '\\n';
        } else if (ch < 0x80) {
            out = out + s.substring(i, i + 1);
        } else {
            out = out + '\\x' + H.charAt(ch >> 4) + H.charAt(ch & 15);
        }
    }
    return out;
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
// Decoding (a port of testCore.js: extractPair / decodeIncremental /
// knowThyself / Unpacker)
// ---------------------------------------------------------------------------

function extractPair(code) {
    if ((code & 0b100) === 0) {
        return [code >> 3, code & 0b11];
    }
    return [code >> 7, ((code >> 1) & 0b111100) | (code & 0b11)];
}

function decodeIncremental(code, baseString, dictionary) {
    var pair = extractPair(code);
    var common = baseString.length - pair[1];
    return baseString.substring(0, common) + dictionary[pair[0]];
}

function knowThyself(mixedArray) {
    var known = [];
    for (var i = 0; i < mixedArray.length; i++) {
        var v = mixedArray[i];
        if (typeof v === 'number') {
            v = decodeIncremental(v, known[i - 1], known);
        }
        known.push(v);
    }
    return known;
}

function Unpacker(dictionary) {
    this._dict = dictionary;
    this._baseString = '';
}

Unpacker.prototype.decode = function (num) {
    this._baseString = decodeIncremental(num, this._baseString, this._dict);
    return this._baseString;
};

Unpacker.prototype.decodeWordForm = function (inputValue) {
    if (typeof inputValue === 'number') {
        return [this.decode(inputValue)];
    }
    var result = [];
    if (inputValue != null) {
        for (var i = 0, len = inputValue.length; i < len; i++) {
            result.push(this.decode(inputValue[i]));
        }
    }
    return result;
};

Unpacker.prototype.unpackLemma = function (compressedLemma) {
    var singular = [];
    var plural = [];
    for (var i = 0, len = compressedLemma.cases.length; i < len; i++) {
        singular[i] = this.decodeWordForm(compressedLemma.cases[i]);
    }
    for (var j = 0, len2 = compressedLemma.casesPlural.length; j < len2; j++) {
        var v = compressedLemma.casesPlural[j];
        plural[j] = this.decodeWordForm(v);
    }
    return { cases: singular, casesPlural: plural };
};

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
    var doUpper = (typeof CORPORA_UPPER === 'undefined' || CORPORA_UPPER);
    var lemmaUpperCase = null;
    if (doUpper) {
        lemmaUpperCase = rn.createLemmaOrNull({
            text: upperAll8(word), gender: gender, animate: animate,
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
                console.log('CORPORA_ERR ' + CORPORA_FILE + ' ' + word + ' ' + c +
                    ' expected=[' + expected.join(',') + '] actual=[' + actual.join(',') + ']');
            } else if (evaluation.warning) {
                wordHasWarning = true;
                logEntries.push({ k: 'W', p: 0, j: j, e: expected, a: actual });
                console.log('CORPORA_WARN ' + CORPORA_FILE + ' ' + word + ' ' + c +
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
    if (expPlural.length > 0 && expPlural[0] && expPlural[0].length > 0) {
        var nominativeSimple, nominativeUpper;
        if (pluraleTantum) {
            nominativeSimple = expPlural[0];
            nominativeUpper = doUpper ? expPlural[0].map(upperAll8) : nominativeSimple;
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
                console.log('CORPORA_ERR ' + CORPORA_FILE + ' ' + word + ' PL' + (k + 1) +
                    ' expected=[' + expectedPl.join(',') + '] actual=[' + actualForms.join(',') + ']');
            } else if (plEvaluation.warning) {
                wordHasWarning = true;
                logEntries.push({ k: 'W', p: 1, j: k, e: expectedPl, a: actualForms });
                console.log('CORPORA_WARN ' + CORPORA_FILE + ' ' + word + ' PL' + (k + 1) +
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
        console.log('CORPORA_LOG ' + rowNumber + ' ' + escLog(lines.join('\n') + '\n\n'));
    }
}

// ---------------------------------------------------------------------------
// Driver: one Unpacker per gender array, a virtual m+f+n+c+p word
// sequence, chunked by [CORPORA_OFFSET, CORPORA_OFFSET + CORPORA_COUNT)
// ---------------------------------------------------------------------------

var dictionary = knowThyself(CORPORA_DATA.dict);

var GENDER_MAP = [
    { key: 'm', gender: GENDER_M },
    { key: 'f', gender: GENDER_F },
    { key: 'n', gender: GENDER_N },
    { key: 'c', gender: GENDER_C },
    { key: 'p', gender: null }
];

var total = 0;
for (var gi = 0; gi < GENDER_MAP.length; gi++) {
    total += CORPORA_DATA[GENDER_MAP[gi].key].length;
}

var offset = (typeof CORPORA_OFFSET === 'number') ? CORPORA_OFFSET : 0;
var count = (typeof CORPORA_COUNT === 'number' && CORPORA_COUNT > 0) ? CORPORA_COUNT : total;
var end = Math.min(total, offset + count);

console.log('CORPORA_START ' + CORPORA_FILE + ' words=' + total + ' chunk=[' + offset + ',' + end + ')');

var virtualIndex = 0;
var processedInChunk = 0;
for (var g2 = 0; g2 < GENDER_MAP.length; g2++) {
    var key = GENDER_MAP[g2].key;
    var gender = GENDER_MAP[g2].gender;
    var data = CORPORA_DATA[key];
    var unpacker = new Unpacker(dictionary);

    for (var i = 0; i < data.length; i++) {
        var vi = virtualIndex + i;
        if (vi >= end) break; // the rest of this and the later arrays are out of the chunk
        var unpacked = unpacker.unpackLemma(data[i]);
        if (vi < offset) continue; // decode-only (the codes are stateful)

        var pluraleTantum = data[i].g.indexOf('Pltm') >= 0;
        var word = pluraleTantum ? unpacked.casesPlural[0][0] : unpacked.cases[0][0];
        var rowNumber = ((typeof CORPORA_ROWBASE === 'number') ? CORPORA_ROWBASE : 0) + vi + 1;
        var genderLabel = (gender === null) ? '\x97' : gender;
        processWord(data[i], gender, word, unpacked.cases, unpacked.casesPlural, rowNumber, genderLabel);
        processedInChunk++;

        if (processedInChunk % 500 === 0) {
            console.log('CORPORA_PROGRESS ' + CORPORA_FILE + ' ' + processedInChunk + '/' + count);
        }
    }
    virtualIndex += data.length;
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

console.log('Правильные слова в единственном числе:',
    (counters.totalWordsSingular - counters.wrongWordsSingular) + '/' + counters.totalWordsSingular + ' (' + singularPct + '%)');
console.log('Правильные формы в единственном числе:',
    (counters.totalCases - counters.wrongCases) + '/' + counters.totalCases + ' (' + formsPct + '%)');
console.log('Правильные слова с предупреждениями:',
    counters.correctWordsWithWarningsSingular + '/' + counters.totalWordsSingular + ' (' + warningsPct + '%)');
console.log('Правильное образование множественного числа:',
    (counters.pluralizeTotal - counters.pluralizeWrong) + '/' + counters.pluralizeTotal + ' (' + pluralizePct + '%)');
console.log('Правильные формы во множественном числе (кроме им.п.):',
    (counters.totalCasesPluralExceptNominative - counters.wrongCasesPluralExceptNominative) + '/' + counters.totalCasesPluralExceptNominative + ' (' + pluralFormsPct + '%)');
console.log('Всего слов (в чанке): ' + counters.totalWords + ', пропущено лемм: ' + counters.skipped);
console.log('Ошибок (слов): ' + counters.wrongWords + ', предупреждений (слов): ' + counters.warnOnlyWords);
console.log('CORPORA_RESULT ' + CORPORA_FILE + ' ' +
    counters.totalWords + ' ' + counters.totalWordsSingular + ' ' + counters.wrongWordsSingular + ' ' +
    counters.totalCases + ' ' + counters.wrongCases + ' ' + counters.correctWordsWithWarningsSingular + ' ' +
    counters.pluralizeTotal + ' ' + counters.pluralizeWrong + ' ' +
    counters.totalCasesPluralExceptNominative + ' ' + counters.wrongCasesPluralExceptNominative + ' ' +
    counters.skipped + ' ' + counters.wrongWords + ' ' + counters.warnOnlyWords);

result = true;
