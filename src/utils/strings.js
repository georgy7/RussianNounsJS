export function unYo(s) {
    return s.replaceAll('ё', 'е').replaceAll('Ё', 'Е');
}

export function dropLast(str, n) {
    return str.substring(0, str.length - n);
}

export function takeLast(str, n) {
    return str.substring(str.length - n);
}

export function init(str) {
    return dropLast(str, 1);
}

export function last(str) {
    return charFromEnd(str, 1);
}

export function charFromEnd(str, n) {
    // Guard the index: `str[negative]` does not throw in V8 (it returns
    // undefined), but it throws on Espruino ('Field or method ... can't
    // create it on String').
    //
    // Extract via substring, NOT str[i]: on Espruino (2v29) a char
    // obtained from str[i] or charAt() on a string containing bytes >=
    // 0x80 is "tainted" — concatenating it into another string corrupts
    // the result (the second operand's bytes get replaced with garbage).
    // substring() results are clean. See Espruino_bug_report/min_repro.js.
    const i = str.length - n;
    return (i >= 0) ? str.substring(i, i + 1) : '';
}

/**
 * Checks if a single character is present in the string.
 * Returns false if `ch` is not exactly one character long.
 */
export function hasChar(str, ch) {
    return (1 === ch.length) && (str.includes(ch));
}

// Attention!
// It has O(n) complexity,
// where n is the number of characters in the array
export function endsWithAny(w, arr) {
    return arr.some(a => w.endsWith(a));
}

export function charCodeIndex(str, predicate) {
    for (let i = 0; i < str.length; i++) {
        if (predicate(str.charCodeAt(i))) {
            return i;
        }
    }
    return -1;
}
