// The minimal ES5 polyfill set for the library's target engines.
//
// Every implementation below is plain ES5 (var / function / prototype),
// so the file parses and runs in every target engine: Espruino 2v29,
// Duktape, MuJS, QuickJS.
//
// The set is exactly what the library needs - nothing more.

if (typeof Object.freeze !== 'function') {
    Object.freeze = function (x) { return x; };
}

// Object.fromEntries - the library's Case.js builds the case-number
// table with it (a Babel "ES5" build does not transform intrinsics).
// (Present in QuickJS and Node; absent in Duktape and MuJS.)
if (typeof Object.fromEntries !== 'function') {
    Object.fromEntries = function (entries) {
        var obj = {};
        for (var i = 0; i < entries.length; i++) {
            obj[entries[i][0]] = entries[i][1];
        }
        return obj;
    };
}

// Object.values - the library's irregular-noun table iterates its
// groups with it at load time (same note as above).
if (typeof Object.values !== 'function') {
    Object.values = function (obj) {
        var out = [];
        for (var k in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, k)) {
                out.push(obj[k]);
            }
        }
        return out;
    };
}

// Set - the library keeps word sets.
// Absent in Duktape, MuJS, Espruino 2v29.
if (typeof Set !== 'function') {
    var Set = function (iterable) {
        this._a = [];
        if (iterable) {
            for (var i = 0; i < iterable.length; i++) {
                this.add(iterable[i]);
            }
        }
    };
    Set.prototype.add = function (x) {
        if (!this.has(x)) {
            this._a.push(x);
        }
    };
    Set.prototype.has = function (x) {
        return this._a.indexOf(x) >= 0;
    };
    Set.prototype.forEach = function (fn) {
        this._a.forEach(fn);
    };
    Object.defineProperty(Set.prototype, 'size', {
        get: function () { return this._a.length; }
    });
}

// Map - the library uses it with INTEGER keys.
// Absent in Duktape, MuJS, Espruino 2v29.
if (typeof Map !== 'function') {
    var Map = function () {
        this._m = {};
    };
    Map.prototype.set = function (key, value) {
        this._m[key] = value;
    };
    Map.prototype.get = function (key) {
        return this._m[key];
    };
    Map.prototype.has = function (key) {
        return Object.prototype.hasOwnProperty.call(this._m, key);
    };
    Object.defineProperty(Map.prototype, 'size', {
        get: function () {
            var n = 0;
            for (var k in this._m) { n++; }
            return n;
        }
    });
}

// Uint8Array - the build-time prepacked suffix-trie data is a byte array;
// MuJS has no typed arrays at all, so a read-only stand-in is enough.
if (typeof Uint8Array !== 'function') {
    var Uint8Array = function (source) {
        if (typeof source === 'number') {
            this.length = source;
            return;
        }
        this.length = source.length;
        for (var i = 0; i < source.length; i++) {
            this[i] = source[i] & 255;
        }
    };
}

// The library's Bloom filter uses only Uint8ClampedArray(length),
// numeric index access and Uint8ClampedArray.from for cloning.
if (typeof Uint8ClampedArray !== 'function') {
    // MuJS has no typed arrays at all: a plain object with numeric
    // index access is enough for the Bloom filter (unset bytes read as
    // undefined, and undefined & mask === 0, which is the empty bit).
    var Uint8ClampedArray = function (source) {
        if (typeof source === 'number') {
            this.length = source;
        } else {
            this.length = source.length;
            for (var i = 0; i < source.length; i++) {
                this[i] = source[i] & 255;
            }
        }
    };
    Uint8ClampedArray.from = function (source) {
        return new Uint8ClampedArray(source);
    };
} else if (!Uint8ClampedArray.from) {
    // Espruino 2v29 has the type but no .from.
    Uint8ClampedArray.from = function (arr) {
        var result = new Uint8ClampedArray(arr.length);
        for (var i = 0; i < arr.length; i++) {
            result[i] = arr[i];
        }
        return result;
    };
}

// Espruino 2v29 has no replaceAll.
if (typeof String.prototype.replaceAll !== 'function') {
    String.prototype.replaceAll = function (search, replace) {
        if (search instanceof RegExp) {
            throw new Error('replaceAll with a RegExp search value is not supported');
        }
        return this.split(String(search)).join(String(replace));
    };
}

// Duktape and MuJS have no ES7 Array methods.
if (typeof Array.prototype.includes !== 'function') {
    Array.prototype.includes = function (search, fromIndex) {
        var len = this.length;
        var from = fromIndex || 0;
        if (from < 0) { from = Math.max(0, len + from); }
        for (var i = from; i < len; i++) {
            // the double negation comparison matches the spec's SameValueZero
            if (this[i] === search || (this[i] !== this[i] && search !== search)) {
                return true;
            }
        }
        return false;
    };
}

// The ES6 string search helpers - MuJS has no includes/startsWith/
// endsWith; the library uses them on the word forms (single search
// argument only).
if (typeof String.prototype.includes !== 'function') {
    String.prototype.includes = function (search, pos) {
        search = String(search);
        var from = (pos === undefined) ? 0 : Math.min(pos, this.length);
        return this.indexOf(search, from) !== -1;
    };
}
if (typeof String.prototype.startsWith !== 'function') {
    String.prototype.startsWith = function (search, pos) {
        search = String(search);
        var from = (pos === undefined) ? 0 : Math.min(pos, this.length);
        return this.substring(from, from + search.length) === search;
    };
}
if (typeof String.prototype.endsWith !== 'function') {
    String.prototype.endsWith = function (search, len) {
        search = String(search);
        var L = this.length;
        var end = (len === undefined) ? L : Math.min(len, L);
        return this.substring(end - search.length, end) === search;
    };
}

// Math.clz32 is ES6, missing in muJS; a branchy leading-zero count
// (no tables) is enough for the trie descent.
if (typeof Math.clz32 !== 'function') {
    Math.clz32 = function (x) {
        x = x >>> 0;
        if (x === 0) return 32;
        var n = 0;

        // mask tests instead of comparisons: the shifted value may
        // wrap into a negative int32, which breaks <= against a
        // positive literal
        if ((x & 0xFFFF0000) === 0) { n += 16; x <<= 16; }
        if ((x & 0xFF000000) === 0) { n += 8; x <<= 8; }
        if ((x & 0xF0000000) === 0) { n += 4; x <<= 4; }
        if ((x & 0xC0000000) === 0) { n += 2; x <<= 2; }
        if ((x & 0x80000000) === 0) { n += 1; }
        return n;
    };
}
