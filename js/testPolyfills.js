// ES6+ helpers needed by the TEST files (not by the library: the
// es5 build is transpiled and does not call these).
// Concatenated into the combined test program, after polyfills.js.

if (!Object.values) {
    Object.values = function (o) {
        var r = [];
        for (var k in o) {
            if (Object.prototype.hasOwnProperty.call(o, k)) {
                r.push(o[k]);
            }
        }
        return r;
    };
}

if (!Object.entries) {
    Object.entries = function (o) {
        var r = [];
        for (var k in o) {
            if (Object.prototype.hasOwnProperty.call(o, k)) {
                r.push([k, o[k]]);
            }
        }
        return r;
    };
}

if (!String.prototype.includes) {
    String.prototype.includes = function (s, pos) {
        return this.indexOf(s, pos || 0) !== -1;
    };
}

if (!Array.prototype.includes) {
    Array.prototype.includes = function (x) {
        for (var i = 0; i < this.length; i++) {
            if (this[i] === x) return true;
        }
        return false;
    };
}
