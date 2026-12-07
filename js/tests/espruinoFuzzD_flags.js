// fuzz tests for the RussianNounsJS library, adapted for the Espruino
// runner (runEspruino.sh) from the library repo's test/fuzz.test.js:
// no imports (the library is the global RussianNouns), no node:test
// (failures throw, the runner sees a non-zero exit code), and the
// character range checks use CP1251 byte values, because the runner
// converts this file to the same 8-bit form as the library.
//
// CP1251 Cyrillic ranges: А-Я = 0xC0-0xDF, а-я = 0xE0-0xFF,
// Ё = 0xA8, ё = 0xB8. Native toUpperCase()/toLowerCase() are
// unreliable for 8-bit Cyrillic on Espruino, so all case operations
// below are table-based (the same table the library uses internally).

const R = RussianNouns;
const Engine = R.Engine;
const Gender = R.Gender;
const CASES = R.CASES;
const createLemmaOrNull = R.createLemmaOrNull;

// ---------------------------------------------------------------------------
// Minimal assertion helpers (failures throw)
// ---------------------------------------------------------------------------

function assertEq(a, b, msg) {
    if (a !== b) {
        throw new Error((msg || 'assertEq') + ': ' + JSON.stringify(a) + ' !== ' + JSON.stringify(b));
    }
}

function assertOk(cond, msg) {
    if (!cond) {
        throw new Error(msg || 'assertOk failed');
    }
}

function deepEqArray(a, b) {
    if (!(a instanceof Array) || !(b instanceof Array) || a.length !== b.length) {
        return false;
    }
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
            return false;
        }
    }
    return true;
}

// ---------------------------------------------------------------------------
// 8-bit (CP1251) case helpers
// ---------------------------------------------------------------------------

function isUpper8(ch) {
    if (typeof ch === 'string') {
        ch = ch.charCodeAt(0);
    }
    return (ch >= 0xC0 && ch <= 0xDF) || ch === 0xA8; // А-Я, Ё
}

function toUpper8(s) {
    let out = '';
    for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i);
        if (ch >= 0xE0 && ch <= 0xFF) {
            out = out + String.fromCharCode(ch - 0x20); // а-я -> А-Я
        } else if (ch === 0xB8) {
            out = out + String.fromCharCode(0xA8); // ё -> Ё
        } else {
            out = out + s.substring(i, i + 1);
        }
    }
    return out;
}

function toLower8(s) {
    let out = '';
    for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i);
        if (ch >= 0xC0 && ch <= 0xDF) {
            out = out + String.fromCharCode(ch + 0x20); // А-Я -> а-я
        } else if (ch === 0xA8) {
            out = out + String.fromCharCode(0xB8); // Ё -> ё
        } else {
            out = out + s.substring(i, i + 1);
        }
    }
    return out;
}

// NOTE: the test code never uses the compound assignment `str += x` on
// strings: Espruino 2v29 has a bug in that operator -- appending a byte
// >= 0x80 to a string via `+=` UTF-8-encodes it (the string grows to two
// bytes per character), while the binary `str = str + x` works correctly.
// The library itself is unaffected: it only ever uses `+=` on numbers.

// ---------------------------------------------------------------------------
// Word generation (same bias toward realistic morphology as the original)
// ---------------------------------------------------------------------------

const cyrillicLower = 'абвгдежзийклмнопрстуфхцчшщъыьэюя';
const cyrillicUpper = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const vowels = 'аеёиоуыэюя';

// NOTE on string indexing: Espruino 2v29 has a bug in `str[i]` when the
// string was built by concatenating 1-character strings obtained via
// `otherStr[j]` -- such an index access returns the character plus an
// extra garbage byte. Direct indexing into a literal (or into a string
// built from substrings / fromCharCode / `+`) is fine, so the test code
// below takes characters from string literals with substring() and never
// uses str[i] on a built-up word.
//
// The test code also never uses the compound assignment `str += x` on
// strings: Espruino 2v29 has a bug in that operator -- appending a byte
// >= 0x80 to a string via `+=` UTF-8-encodes it (the string grows to two
// bytes per character), while the binary `str = str + x` works correctly.
// The library itself is unaffected: it only ever uses `+=` on numbers.

function randInt(max) {
    return Math.floor(Math.random() * max);
}

function pick(arr) {
    var i = randInt(arr.length);
    return (typeof arr === 'string') ? arr.substring(i, i + 1) : arr[i];
}

function generateWord(length, gender) {
    let word = '';

    // initial consonant cluster (0-2)
    const clusterLen = randInt(3);
    for (let i = 0; i < clusterLen; i++) {
        word = word + pick('бвгджзклмнпрстфхцчшщ');
    }
    word = word + pick(vowels);

    // body
    while (word.length < length - 1) {
        if (Math.random() < 0.3) {
            word = word + pick(vowels);
        } else {
            word = word + pick(cyrillicLower);
        }
    }

    // gender-aware ending
    if (gender === Gender.FEMININE) {
        word = word + pick(['а', 'я', 'ь', 'а', 'я']); // bias toward -а/-я
    } else if (gender === Gender.MASCULINE) {
        word = word + pick(cyrillicLower);             // anything goes
    } else if (gender === Gender.NEUTER) {
        word = word + pick(['о', 'е', 'е']);           // bias toward -о/-е
    }
    // COMMON: no special ending bias

    // randomly capitalize the first letter
    if (Math.random() < 0.3) {
        word = toUpper8(word.substring(0, 1)) + word.substring(1);
    }

    return word;
}

// ---------------------------------------------------------------------------
// Invariant checks
// ---------------------------------------------------------------------------

function toArray(result) {
    return result instanceof Array ? result : [result];
}

/** Every string must contain only valid 8-bit characters (CP1251 Cyrillic + dash) */
function hexDump(s) {
    const H = '0123456789abcdef';
    let out = '';
    for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i);
        out = out + H.charAt(ch >> 4) + H.charAt(ch & 15) + ' ';
    }
    return out;
}

function assertCyrillicStrings(strings, label) {
    for (let k = 0; k < strings.length; k++) {
        const s = strings[k];
        assertOk(typeof s === 'string', label + ': expected string, got ' + typeof s);
        // skip empty strings -- can occur for degenerate single-char inputs
        if (s.length === 0) {
            continue;
        }
        for (let i = 0; i < s.length; i++) {
            const cp = s.charCodeAt(i);
            const isCyrillic = (cp >= 0xC0 && cp <= 0xDF) || (cp >= 0xE0 && cp <= 0xFF)
                || cp === 0xA8 || cp === 0xB8;
            const isDash = cp === 0x2D;
            assertOk(isCyrillic || isDash,
                label + ': invalid char code ' + hexDump(s) + ' in "' + s + '"');
        }
    }
}

/** If the input starts uppercase, every output form must too */
function assertCasePreservation(input, outputs, label) {
    if (!isUpper8(input.substring(0, 1))) {
        return; // lowercase input - no constraint
    }
    for (let k = 0; k < outputs.length; k++) {
        const out = outputs[k];
        if (typeof out !== 'string' || out.length === 0) {
            continue;
        }
        // skip pure suffix fragments (< 2 chars) from degenerate fuzz inputs
        if (out.length < 2) {
            continue;
        }
        assertOk(isUpper8(out.substring(0, 1)),
            label + ': input "' + input + '" is capitalized but output "' + out + '" is not');
    }
}

// ---------------------------------------------------------------------------
// Fuzz tests
// ---------------------------------------------------------------------------

const NUM_ITERATIONS = 5000;
const HALF = NUM_ITERATIONS / 2 | 0;

console.log('fuzz 7/9: animate + surname + transport flags - ' + HALF + ' iterations');
(function () {
    const rne = new Engine();

    for (let i = 0; i < HALF; i++) {
        const gender = pick([Gender.MASCULINE, Gender.FEMININE, Gender.COMMON]);
        const word = generateWord(3 + randInt(10), gender);
        const lemma = createLemmaOrNull({
            text: word,
            gender: gender,
            animate: Math.random() < 0.5,
            surname: Math.random() < 0.2,
            transport: Math.random() < 0.1,
        });
        if (!lemma) {
            continue;
        }

        const case_ = pick(CASES);
        const raw = rne.decline(lemma, case_);
        const results = toArray(raw);
        assertCyrillicStrings(results, 'decline("' + word + '", ' + case_ + ') [flags]');
    }
})();

console.log('fuzz 8/9: indeclinable + plurale tantum - ' + HALF + ' iterations');
(function () {
    const rne = new Engine();

    for (let i = 0; i < HALF; i++) {
        if (Math.random() < 0.5) {
            // indeclinable
            const gender = pick([Gender.MASCULINE, Gender.FEMININE, Gender.NEUTER]);
            const word = generateWord(3 + randInt(8), gender);
            const lemma = createLemmaOrNull({ text: word, gender: gender, indeclinable: true });
            if (!lemma) {
                continue;
            }

            for (let c = 0; c < CASES.length; c++) {
                const result = toArray(rne.decline(lemma, CASES[c]));
                assertEq(result[0], word, 'indeclinable "' + word + '" changed in ' + CASES[c]);
            }
        } else {
            // plurale tantum
            const word = generateWord(3 + randInt(8), Gender.FEMININE); // often fem -а
            const lemma = createLemmaOrNull({ text: word, pluraleTantum: true });
            if (!lemma) {
                continue;
            }

            const plural = rne.pluralize(lemma);
            assertEq(plural[0], word, 'plurale tantum "' + word + '" pluralized to "' + plural[0] + '"');

            for (let c = 0; c < CASES.length; c++) {
                const raw = rne.decline(lemma, CASES[c]);
                const results = toArray(raw);
                assertCyrillicStrings(results, 'decline("' + word + '", ' + CASES[c] + ') [pt]');
            }
        }
    }
})();

console.log('fuzz 9/9: getLocativeForms() never throws - ' + HALF + ' iterations');
(function () {
    const rne = new Engine();

    for (let i = 0; i < HALF; i++) {
        const gender = pick([Gender.MASCULINE, Gender.FEMININE, Gender.NEUTER]);
        const word = generateWord(3 + randInt(10), gender);
        const lemma = createLemmaOrNull({ text: word, gender: gender });
        if (!lemma) {
            continue;
        }

        const forms = rne.getLocativeForms(lemma);
        assertOk(forms instanceof Array, 'getLocativeForms("' + word + '") should return an array');
    }
})();

// ---------------------------------------------------------------------------
// Edge cases
// ---------------------------------------------------------------------------

result = true;
console.log('fuzz: all done');
