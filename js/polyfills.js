// Espruino polyfills
// Tested in Bangle.js emulator:
// https://www.espruino.com/ide/

if (!Object.freeze) {
    Object.freeze = x => x;
}

if (typeof Set === 'undefined') {
    var Set = class Set {
        constructor(iterable) {
            this._a = [];
            if (iterable) {
                for (var i = 0; i < iterable.length; i++) {
                    this.add(iterable[i]);
                }
            }
        }
        add(x) {
            if (!this.has(x)) {
                this._a.push(x);
            }
        }
        has(x) {
            return this._a.includes(x);
        }
        forEach(fn) {
            this._a.forEach(fn);
        }
        get size() {
            return this._a.length;
        }
    };
}

if (typeof Map === 'undefined') {
    var Map = class Map {
        constructor() {
            this._sparse = [];
        }
        set(integerKey, value) {
            this._sparse[integerKey] = value;
        }
        get(integerKey) {
            return this._sparse[integerKey];
        }
        has(x) {
            return Object.keys(this._sparse).indexOf(x.toString()) >= 0;
        }
        get size() {
            return Object.keys(this._sparse).length;
        }
    };
}

if ((typeof Uint8ClampedArray !== 'undefined') && !Uint8ClampedArray.from) {
    Uint8ClampedArray.from = function (arr) {
        var result = new Uint8ClampedArray(arr.length);
        for (var i = 0; i < arr.length; i++) {
            result[i] = arr[i];
        }
        return result;
    }
}

if (typeof String.prototype.replaceAll !== 'function') {
    // Espruino 2v29 has no String.prototype.replaceAll. Every use in this
    // codebase replaces a plain substring; implement it via split/join
    // (a RegExp search value is rejected rather than half-supported).
    String.prototype.replaceAll = function (search, replace) {
        if (search instanceof RegExp) {
            throw new Error('replaceAll with a RegExp search value is not supported');
        }
        return this.split(String(search)).join(String(replace));
    };
}

