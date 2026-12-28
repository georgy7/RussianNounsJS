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
/*!
  RussianNounsJS v3.0.0-alpha.3
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
var RussianNouns=function(e){"use strict"
;var r=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),n=Object.freeze({
NOMINATIVE:r[0],GENITIVE:r[1],DATIVE:r[2],ACCUSATIVE:r[3],INSTRUMENTAL:r[4],PREPOSITIONAL:r[5],LOCATIVE:r[6]
}),a=Object.fromEntries(r.map(function(e,r){return[e,r+1]}));function f(e){return"number"==typeof e?e:a[e]}
var t=Object.freeze(["женский","мужской","средний","общий"]),c=Object.freeze({FEMININE:t[0],MASCULINE:t[1],NEUTER:t[2],
COMMON:t[3]})
;var i="а".charCodeAt(0),u="А".charCodeAt(0),s="ё".charCodeAt(0),d="Ё".charCodeAt(0),b=1025===d,h=b?1024:d,o=b?1039:d,l=b?1104:s,E=b?1119:s,S=l-h
;function v(e){var r=e.charCodeAt(0),n=r-i;return r===s?32:n===(31&n)?1<<n:0}function p(e,r){return 0!==(e&v(r))}
function g(e){for(var r=0,n=0;n<e.length;n++)r|=v(e[n]);return r}var W=g("аеиоуыэюя"),m=67108863&~W,A=512^m
;function _(e){return p(W,e)}function w(e){return e.split("").filter(_).length}var y=null;function O(e){switch(e){
case 45:return 33;case s:return 32;default:var r=e-i;return(31&r)===r?r:-1}}function C(e){return e=~(255&e)>>>0,
31-Math.clz32(e&-e)}function N(e,r,n){if("number"==typeof r){
if(null===y)throw new Error("endsWithSuffix: the data blob is not registered yet");return I(e,y,r,n)}return I(e,r,0,n)}
function I(e,r,n,a){a=!0===a;for(var f=n+2+(2*(r[n]|r[n+1]<<8)-1+7>>3),t=0,c=0,i=0,u=e.length-1;u>=0;u--){
var s=O(e.charCodeAt(u));if(s<0)return!1;for(var d=0,b=0,h=!1,o=c,l=n+2+(c>>3),E=7&c,S=r[l]>>>E;1&S;){if(d++,!b){
var v=r[f+t+d-1],p=v>>1;if(p===s)b=t+d,h=1&v;else if(p>s){o++;break}}o++,7===E?(E=0,S=r[++l]):(E++,S>>>=1)}
if(!b)return!1;if(h&&(!a||0===u))return!0;for(var g=b-(c-t),W=n+2+((i=o)+1>>3),m=i+1&7,A=0,_=-1,w=0,y=1;y<=g;y++){
for(var N=void 0,I=void 0;;){if(I=(1<<8-m)-1,(N=r[W]>>>m)!==I)break;y<g&&(A+=8-m),W++,m=0}var x=C(N),T=(W-n-2<<3)+m+x
;y<g?(A+=x,_=T):w=T,8===(m+=x+1)&&(W++,m=0)}var M=1===g?i+1:_+1,j=t+(i-c)+A;i=w,c=M,t=j}return!1}var x=function(e){
for(var r="string"==typeof e?[e]:e,n=0,a=0;a<r.length;a++)n+=r[a].length
;for(var f=new Uint8Array(n>>1),t=0,c=0;c<r.length;c++)for(var i=r[c],u=i.length,s=0;s<u;s+=2){
var d=i.charCodeAt(s),b=i.charCodeAt(s+1);f[t++]=(15&d)+9*((64&d)>>6)<<4|(15&b)+9*((64&b)>>6)}return f
}(["16006bba5d2721000a121d101c1404142423380b101d231d22271b0d171200db68eb44000a120b1d101c1414242338231d22271b170a00b54b00121c04240b101d1d0d0a00f5190012100d1a2f31330d311e00fdf4905a55a554000c010a1c273d3f0403081a20083810001c0a161902221926001c03151b38005fb7daebb5d22a55b5128aaa040814162022381c0a1c400a4040162f300e2022242b0e202224240424041c0b1c271d1d1c1c1d1d1c001c00221d06151515153115311c27151200adb5d40a01140a1c30243011161c100a1e1b210d00172d0075f5b5ea4b55ca1689844a00141c1620241c1c000a101c220518201a20200508101f201c021f0f",
"0a1f1c031f2405081d1f05141c0a05163b5400f5bfb65677abaaa2e9ae2a0554a94a5555a4942811141c0204081416181a2024300a0a100b1c1c0a260111001c27001c23101c0c2e1423161a33230f191f0f1820240a111c24200a103b1e1c3e241c1a162024171b1019202229040a0114091f3610030a0317163b060097000a134011111600f55a55aa5400120a0204162e1c001c2726202016211c261c05192359006dffbfffff7fed8eeed187c1e03900940c087a0000000012101c141a020406090d0e1416191b22242b31030407090d0f101317191b1c1f202325272b2d2f37393f411b263c0b101d001d2721012327000f11371d00101d273f011d0917",
"031d2325011d3f17170d17211917050d171f06005b000a121139110d006bbf00000a121c1c370517191b2125251100f523ad0a0010160305181f24280a0a00260f1f05250800bb01041a0b1d4111371e00fbffff7d00000000103e010305090b0f11171b1d1f212325272937393b3d3f4101111721395800adfaafae75ad5a557555a1aa52ad2a42aaaaa24a421136041a1c101602081e2022242e30321c2600101c1c000a3e0a1c3e0812201a07090d182a201624042009101420161c0a000a1c0b271c230f1d082310222a1620240420241123101c1c00230a072215091924201d230a09c900fd7fdbaeadeeadda565755b5ffb6d66a555555aaaaaabaaaa6",
"aa4a55a5aa5a55d5aa54a52a542489aa82a292422208114a100000020406080e1416181e2022242a0a1c001c0a260e1c261c222e0a1c200a000a1c0a1c263e0a200a202014240e201a202e0a041620231826001e141c20042a0414182224282c2e3004241720161e201c042e1c2d06241c26222624230a181c1c1c1c201e16181c240a1c00201a1c1210222b262626081c1526081c20001f2d231e1c221521101522030a1f202b071c1c24023616312f1f230a263d1b0a040003241538062b01071c1f221f3f201d0d1f25201d1d051c230320231931161c15001f1f15150a091f292400fb2f043f5595aa2214103e090d171a21252f31321700000a1020363e",
"231616201c20201f1500031f2b041c255400f5bf7a5ded5d55b5aa5aad2a4a255555a91021010a3e38040816181a1e2022242e0a1c101c26361c0a101c1c0a1c26001c22261c263c2004311524201504161609161f16201620181014201623200a1c23150f1c152b1c031f032a17221f1515091f15151c1c17172900f5ab7455b6aa2a5595080010140c1a20252e3026000a1c11263c2024241e08200824090022000a243e00150a1f090a0903311f1600f55fc22323001014080d16191b21242f310a11000b3f401f1b2b2f0b00f57100141c0d0f243133010b3f2b00f7babd5db588218e2a1500001036161a202c14161a2c081f05082125020905091a2125",
"22052140260a400b0a1c40232321210923093f00ffab6ad5aaaa6a55555545219528510506080a0e161c1e222438261c381c26162026260020242002201624100a2020200a1c3e091d0a1c23311f24030304140f241f231c0a3f2223090018081c1f3000ff5a5555555555a5aa2a9110020406081422242a0a001c260e2226200a201420200a26201c2d062624141c1e001e1c21221d1f241f221f1d1d001f0a00adaa0020000a04141c1a1f3d2600afadaa95aa8b54aa5400081424381c263c2226160423201014200a1c1517221f0206241f1c0010101724162e31292717005f5555a5a20412181a2238001c101c16201516161c15151c02151c230f005d55",
"55011c04161a0a360a2020040a150f098700f57fd55aadaedeea55b7aa4a555555a9aa5455559552adaa2a52954a0a250a9192040a3804080c16181a2022242e301c1c0a0a1c26000a1c0000220a101416200620080f18221e2408040820222e042e160a273e0416240a1c1c270a0e0a1c08220e1c10000a0a081c1f181e271e00040608020a0e041c0000162305201f1c1a1c00080f0a0e1c0f1c03081c1f0f2100141f081f0f0a1a111f1f1c1b0d221d20081f1c1f0a0520232000f5dbaaaa5455a802120a0204161e202e0a1c001c270a112620202016212f210a1c261c0d0519236501f5ff7bef7dfbbd77bff7fb32c67f4ede29fdfa03fbdfefb5dc07ed",
"6cf3edeeaa2a8cc3068b121090f7faffab775755231f00444836209c101144b4c8a3484fbe9e0dc4b15455016a124181aa40100001fcdf04007004082910000a380204080c0e16181a1e2022242e300b1c2737000b111c0d1c3d3e010a1c2126001d000a101c2737010b1126000a1c3e0a1c3f000a1d27373f000a1c21000a101d2226000a101c261008161620090f1516191b20252b0506202103051b201a2125201615081921232f331b040915191f2325080b0406081416181e242a2e04081822242e090f142116212517051925030f15252d2f021715161b091716210221000a1d273f1b1f172025171f200d1621212124010906251d22031d271d260125",
"020b0f1c060e110f0a111c370f1020371b00050a101316192022262f36383d3f251d011c273d1c292b00363d101c3e0a0a2a001a1d051d1f27310b1c1c1c1b2e192e27111c27030109101c112509270b1614162024170b170f0516212b0b010a112737212125313f171b161b2507212b0321191a061720213f1f3f1f2b1517232321211b01211d103f110427090d0f13191b2023253138010e04171b211d0b161d0f0b2c00f5b5aeed7a155505948a100a38161a1e242e0a000a1c1026360a030f042008202e150d171f312f19041c0510000a23271623051f000d8302fffffbfd7aef7fdfdfeffd7efff5b56b57bdebb3aeb6d5bbbbff6ead7756ddaaf5faaa",
"faee7e75ab765f5daf75adab2a55552d848a2495aa482d9555b5b65455a5a4505455d5aada2caad8aa52415555aa7a559552a952ad0255a54a854a1554a5aa40555581924a5549555529aa1455aaaa6a55957252aa555528a2aa928aaa4a5155550082024a4544020855a82aaa4245552885224100a18c44524015a8940206080c0e121416181a1e202224282a2c3038000a0e161c26000a101c3f4000000a101c000a101c000a10161c22263c3e40000a111c36000a1c2026363c000a10121c3e00101c26000a101c3640000a101c1e26000a101a1c2022264020000a1c20260a1020161a2431021a101c3e1c202e161a202f17192005071316212b17192407",
"16211a1b0420202f161a0414021719200516301a20310a1c4003080c181a202325300a101c1724201a381608101824191e221f221f1620091721001c31090e081820000c0e220a0406162438382020202304060d1f2a1422240d192808181e232428231404162f05172116101c2216182a040c17181e240a141f2a100a101c260e17181c191e201919200a09161f2014000a0a1c0e23051917091c181c101c07031c001c1c071c001c151511001c00031c1c0438153125311c3e0a3622230a363e1c16201f21052315241a1c1a202a100a36222b1531151100262b14091a1c040f0e1c1c2016202b142b10141c2400001010140a3b000e3d232622221015241c",
"072314001c20230a1c0a0a181c0a181c401c1e16042120001c250024231c050e230a3e291822020600040a1420181c2b1b0910121b19201f2506201c1616201a090a1f021e200325221c06000a001e1f180017251c0a2024001814002626232327251d0f23170300150f05191c1c17010727232500201f201e0a21311c2531202b230a231c2b191f0f23071f311c1f192b100a0a4021250d1c00101a0c0007271c1e0a1c1c232f27101c0a1527142420001c2115030a2021000a1503032020290314251e2d1507310405153309093119171001190710042b1f151f042300151520151c2308001f23012b05310a1c220e191f1f1d2b0c040a110c00031c20191f",
"004020040104004000000010030400040000004a00261040800b00006351967708c80a0c0880a9e10700800b000000000002008000040850a0008000000008100080000000110200000302000000000010200605001000100001800200000000010000000020002000a0001000101808c20000000040080002000000000100000000002000000200c000100000000000004020000000000100000000000000100170000004400000800000000000800000000020000080028080200000200010a08000804040080208c40400002400042000420000000040004800000401132000000000000000000201200002000800006001010b0000000020400111130100",
"000000000000800000000040001400000000000420010200000001000880040000100004088000000000104000000000000020000000280260040018014a000000000000000204000040000110000000100000000000010000000000c0400000880000400007c01000200044200004000000010c0001020320002200200004008210101000020801240c008000000000000000004000080804020080000044040018000000400030000028000004a008004500400840d000200001100000000000208000800000010000a48000000100010000440061001004912286010200000000000000002100200800004081000000000100000000200080000004000000",
"1600b55755ad0a0038160a10080e1a302a101010000006070d1b2121011100ad55552900001026081a2a260a12001801162015010b00ad4a0500041a1c20030a2e26150f00755532033e1016222801013807160126070f09005555003e00160a061a0a315800ffab7ab7aa6ab56aab55955229a5aaaaaa1224a914040a1416181a1c202c2e382410261c000a101c042224000a101a161a1608160522030418291c002205221e25161c011c1c0a021c0e00203c2a1e10221e0a03081919013110071c092623203c10030220152315091a011f15b100c5d6b200e9d8b200e9dcb200b0e2b200eeecb20021f8b200e7fcb2003907b3004108b300710db300fa0db3",
"00750eb3000210b30057289b049ed74411b0fd28132482a4134486a413e1aaef1410ab0d17b6480e17f19d0e17490c0f1733e01017c7d9111708561217c47212175395131704b014173dc7141723381517455a741c02a6b71d8c52322376ef6023735c7923015e7a23f49b5225b096a725f8c2e725bc5a3a26d3eaa1266fb0362763cf72278ddf89278bc19d27f14693286548a82833ffa12b7566dc2bacf31e2e9312f52e7707ab30391b0a3e93040a64b46d15677032657e960ed57f16324f89c9e52c97085989975a92819bdb93ccc42bdd72f5cf4abdf80167bef897c6bff851ffc0f84db1c1f852bac2f88660c3f8bfcac3f8581ec4f8d93ec6f8d8b1d1",
"f8684dd4f8b05ed4f8ce64d4f8467dd4f89fdad6f82b1ed7f87861d7f8800ddaf8c351dbf8331eddf88a2eddf89361ddf83f0bdff877b1e0f8e6efe5f888f2e6f8d6f3e6f89836e7f80704edf88f56f1f80e3df2f8e2c8f2f8734ef6f8079706f91fe506f9e34a09f9747b09f958560df99a600df97abd0df94c5c17f9ac771ff9fa1d24f9058125f9db8325f927de25f94c9826f9690f27f9f79c29f9e3602af9a2412cf9608933f9fd3937f9691338f929f245f926194ef98b3a51f95d6651f9177051f9ab7251f9027652f90a2d53f9b01b60f9162861f9184961f92ed861f9481562f970c263f9646564f916ce69f9e2056bf986d06bf9b34c6df935626d",
"f999176ef9d40471f9491471f9f5b371f968a173f9957497f9cf9e9cf9cfbc9df980fea4f9b254a6f97cc8a6f9f8d8a6f90003a7f90045a7f9ec08a8f9fc4ca8f966d6a8f9b263abf9f452adf95fd6adf9774daef98c4baff905d8aff902a1b0f96e7ab1f9727ab1f9ffcdb3f95beab5f901f2b5f99977b6f91686b6f9db75b7f9ebb9b7f9b92fb8f9886ab9f95a96b9f99d42baf9243cbef9ac00c5d6b200e9d8b200e9dcb2000de1b20011e1b20021f8b20059ffb2008d10b300efef66148185ae1455dee114c7d1f114fff46215af9c711587cf1216edac161608890d170d9a0d1710ab0d1766d70d17f6500e1776650e1705040f17a4f70f17cdca101704",
"90111711c3111761d11117b56c1217cc94121786a0121738b71217c4d91217ab391317a64913175f271417787c1417d1f31417546e5e1a85f8511bae776f1bc1822a1ca042231d56725e20c998172340ec3023015e7a2324b97a25cae5a025bc5a3a26cc9d4426136f1d27c7233c273b665527fb649c2763599d273d9e9f27fff09f272349dd2b74c95c3b9f6ecd41c4eedb7da4dafa7d68e4527f01e40bac8dc522ac6fd9c0f8d5fcc1f82154c2f8e86dc2f89972c4f8d62cc9f86691cbf8eea1d1f8b05ed4f8f4a0d6f89528d8f8a87dd8f87aa9d8f89138d9f8f37fdef8fd44dff8c7dce0f86be7e0f85e9de2f84015e3f8783ee3f809b9e3f81fe5e3f81f",
"01e4f8333ae4f84b03e5f884cae6f886b9e9f8cf36ecf81337edf8b2b5eef8878203f9d1c106f95c560df99a600df90edf13f9621218f9b15d1af9791223f956ce26f9690f27f9817527f9d77129f9f79c29f9940b2cf9c92837f95d3637f9333937f9cbe94af9a5574ef98b3a51f95d6651f9177051f9159a51f97dee51f9002054f9b62155f9a9455ff9ed8d60f988cd60f9981161f9162861f92ed861f9585962f94e6062f970c263f95d5364f9882e65f953bd68f9dbf468f9690a69f9a9c66bf986d06bf9930e6ef981c16ff953fc70f9580571f9d11571f9297971f942e271f95e5772f985427af9f68290f9af8098f9199198f9c2db9ff93a23a2f9a0",
"10a4f974cba4f93a0aa8f91263a8f98a7eacf9393aaff9684baff905d8aff945e8b0f9768bb1f99f8bb1f9077db3f9718db3f932abb4f95660b5f9a51eb7f93a0eb9f9886ab9f95a96b9f9a800210020091000000202000007000002048521800100004827000011807a03243640511802e02e080484b84280018840181080200002005900418000024000400002000840044420000261a002804085ca944cc81088804880000000000a808200600000040020001800040040008010300000000820004100421004000400450000884000000000400108008100200000140002002000000a081000000015880c00010000000080805080080042004004000000",
"50201001704012a1230108248002c0000500300c4000ad06402620000101800050800904010089089c448041181000000000c40000004702100100020200420c0a02001000008821c20200240002005002000044080100040000082400440000000220004000002048008008c000883a409000000000809001c8200202000002100200091000824010601408240404081818e2040120180042284588d40c0908080689000510105000000808008022000fe0410000000481c10a10208a48030301900064020000400219000004000008000000c0481000002010800000011000011441090316061146050801aa000100730000020410820090612180c2240000",
"80c80f1008000030844021404012000190103400000ec01000148480b01b01068080901a514040000216000042100000001000000040401040020101040008000000400000881002051000610004008cd4b2008100000000000400c1d5b200110200000000040001d6b200110002000000040018d6b200018000118000040084d6b2001102000000000400c9d6b2001120001100050400a9d8b2008100001108000400e8d8b2000110000000000400b9dab2000101000140000400f5dbb200810000000000040089ddb20001100011200004008dddb20011000200000004009cddb2008100000000000400d1ddb200810000000000040084deb2004100000000",
"0004005ce1b2001100050000000400b9e1b20001040000000004008fe4b200110200000000040003e6b2001100010000000400f6e6b200110400000000040066e7b20011000100000004000becb20081000000000004002eecb2000110000000000400ceecb2000110001120000400e7f6b2000140000000000400f7f6b20081000011080004004af7b200110800000000040057f7b20081000000000004009ff7b20041000001040004007ff9b20041000000000004008ffbb2004900001108000400aafbb2001108000000000400cafbb200110200000000040052fdb200110200091000040097fdb20041000011080004003ffeb200110200000000040052",
"feb200010100000000040032ffb200490000000000040037ffb2000140000000000400e700b3000140001100010400fd07b30001400000000004002809b3000110000000000400b409b3001140000000000400310cb3001102000000000400c50eb3000140000000000400da0eb3000101000000000400610fb3000110001120000400b90fb30011080000000004005010b3008100000000000400b911b3001108000000000400366ecb1001010000000004002f820d170140000000000400c1b60d1741000048000004000c110e17810008110808040030380e170101001102000400ee4e0e171008001108000400478d0e174100000000000400bec90f1781",
"00001108000400d4cd0f171180000000000400a4e50f171104000000000400abb21017110200011000040069cf11171008001108000400b9d9111711080000000004009ffb11171108000000000400560212170140000000000400368212174100000000000400f4961217110800000000040091bd12170101000000000400f1c71217810000000000040083d212171180000000000400fde512174100000000000400ad2313171108000000000400d63f13174100001108000400e9fa13174100001108000400587c141711200000000004000fc71417114000000000040075d1141701400000000004000fe4141711080000000004006d1015171180000000",
"0004008d271517810000110800040077371517810000000000040017e80a1a1102000000000400b8256f4e81000000000004005dfd07f91102000000000400449e0af91180000000000400beeb0df98100000000000400651550f9110800000000040024f560f91104000000000400cb4569f91108000000000400775171f90101000000000400af47b5f90110000000000400bb61b5f911200000000005003bebb2001102000910000500beebb2000110001120000500cbebb20009100000000005004df414171180000000002400daf7b200110800000000"])
;y=x;var T=function(){function e(){this._filter=new Uint8ClampedArray(512)}var r=e.prototype
;return r.addInteger=function(e){this._filter[k(j(e))]|=P(j(e)),this._filter[k(U(e))]|=P(U(e))},
r.hasInteger=function(e){return!!(this._filter[k(j(e))]&P(j(e)))&&!!(this._filter[k(U(e))]&P(U(e)))},r.clone=function(){
var r=new e;return r._filter=Uint8ClampedArray.from(this._filter),r},e}();function M(e,r,n){
return!!(e[r+k(j(n))]&P(j(n)))&&!!(e[r+k(U(n))]&P(U(n)))}function j(e){return 4095&e}function U(e){
return 4095&(e>>>12^e>>>24)}function k(e){return e>>>3}function P(e){return 1<<7-(7&e)}function L(e){
return L="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){
return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},L(e)}function R(e){
var r=e.replaceAll("ё","е"),n=r.length%2,a=1,f=5381;function t(){f=(33*f+(255&n))%4294967296,n>>=8,a-=8}
for(var c=0;c<r.length;c++){var u=r[c].charCodeAt(0)-i;n|=(u>=0&&u<32?31&u:0)<<a,(a+=5)>=8&&t()}a>0&&t()
;var s=r.charCodeAt(0)%2;return 2*(2147483647&f)+s}function D(e){for(var r=0;r<e.length;r++){var n=e.charCodeAt(r)
;if(n>=u&&n<=u+31||n>=h&&n<=o)break;if(r===e.length-1)return e}for(var a=new Array(e.length),f=0;f<e.length;f++){
var t=e.charCodeAt(f);t>=u&&t<=u+31?t+=32:t>=h&&t<=o&&(t+=S),a[f]=t}return String.fromCharCode.apply(null,a)}
function z(e){if(b)return e.toLowerCase();for(var r=new Array(e.length),n=0;n<e.length;n++){var a=e.charCodeAt(n)
;a>=u&&a<=u+31||a>=65&&a<=90?a+=32:a>=h&&a<=o&&(a+=S),r[n]=a}return String.fromCharCode.apply(null,r)}function V(e,r){
return r===z(r)?e:function(e){for(var r=new Array(e.length),n=0;n<e.length;n++){var a=e.charCodeAt(n)
;a>=i&&a<=i+31?a-=32:a>=l&&a<=E&&(a-=S),r[n]=a}return String.fromCharCode.apply(null,r)}(e)}function F(e){
if(0===e.length)return"";var r=e.charCodeAt(0)
;return r>=i&&r<=i+31?String.fromCharCode(r-32)+e.slice(1):r>=l&&r<=E?String.fromCharCode(r-S)+e.slice(1):e}
function B(e,r){return e?r.map(F):r}function q(e){return e.replaceAll("ё","е").replaceAll("Ё","Е")}function G(e,r){
return e.substring(0,e.length-r)}function H(e,r){return e.substring(e.length-r)}function J(e){return G(e,1)}
function X(e){return Y(e,1)}function Y(e,r){var n=e.length-r;return n>=0?e.substring(n,n+1):""}function K(e,r){
return 1===r.length&&e.includes(r)}function Q(e,r){return r.some(function(r){return e.endsWith(r)})}function Z(e){
return 1<<e}var $=3651,ee=function(){function e(r){r instanceof e?(this._txt=r._txt,this._lc=r._lc,this._hash=r._hash,
this._flags=r._flags):(r.pluraleTantum?this._flags=5:this._flags=1+t.indexOf(r.gender),this._txt=r.text,
this._lc=z(r.text),this._hash=R(this._lc),this._flags|=8*(1&r.indeclinable),this._flags|=16*(1&r.animate),
this._flags|=32*(1&r.surname),this._flags|=64*(1&r.name),this._flags|=128*(1&r.patronymic),
this._flags|=256*(1&r.transport),
this._flags|=Z(16)*(2+te(this._lc,r.pluraleTantum,re(this),r.indeclinable,(1&r.surname)+((1&r.name)<<1)+((1&r.animate)<<2))))
}e.create=function(e){if(e instanceof this)return e;var r=fe(e);if(r)throw new Error(r)
;return Object.freeze(new this(e))},e.createOrNull=function(e){return null===fe(e)?Object.freeze(new this(e)):null}
;var r=e.prototype;return r.equals=function(r){return r instanceof e&&this._flags===r._flags&&this.lower()===r.lower()},
r.text=function(){return this._txt},r.lower=function(){return this._lc},r.derive=function(r){
if(ae(r))throw new Error("A text is required.");var n=new e(this);n._txt=r,n._lc=z(r),n._hash=R(n._lc)
;var a=(n._flags>>5&1)+((n._flags>>6&1)<<1)+((n._flags>>4&1)<<2)
;return n._flags=65535&n._flags|Z(16)*(2+te(n._lc,this.isPluraleTantum(),re(n),this.isIndeclinable(),a)),
Object.freeze(n)},r.isPluraleTantum=function(){return 5==(7&this._flags)},r.getGender=function(){var e=re(this)
;if(e>=1&&e<=4)return t[e-1]},r.isIndeclinable=function(){return!!(8&this._flags)},r.isAnimate=function(){
return!!(16&this._flags)||this.isASurname()||this.isAName()||this.isAPatronymic()},r.isASurname=function(){
return!!(32&this._flags)},r.isAName=function(){return!!(64&this._flags)},r.isATransport=function(){
return!!(256&this._flags)},r.isAPatronymic=function(){return!!(128&this._flags)},r.getDeclension=function(){
return(this._flags>>16)-2},r.getSchoolDeclension=function(){var e=this.getDeclension();return 1===e?2:2===e?1:e},e}()
;function re(e){return 7&e._flags}function ne(e,r){var n=new ee(e);return n._txt=r,n._lc=z(r),n._hash=R(n.lower()),
Object.freeze(n)}var ae=function(e){return"string"!=typeof e||0===e.length};function fe(e){
if(null==e)return"No parameters specified.";if("object"!==L(e))return"A text is required."
;for(var r=0,n=["pluraleTantum","indeclinable","animate","surname","name","patronymic","transport"];r<n.length;r++){
var a=n[r];if(function(e){return null!=e&&"boolean"!=typeof e}(e[a]))return a+" must be boolean."}
if(ae(e.text))return"A text is required.";if(!e.pluraleTantum){if(null==e.gender)return"A grammatical gender required."
;if(!t.includes(e.gender))return"Bad grammatical gender."}return null}function te(e,r,n,a,f){if(r)return-2;if(a)return-1
;if(f){var t=!!(1&f),c=!!(2&f),i=X(e),u="а"===i||"я"===i;if(c&&p(W,i)&&!u)return-1
;if(c&&"а"===i&&p(W,H(e,2)[0])&&!N(e,3613,!0))return-1;if((c||t)&&(1===n||4===n)){if(p(W,i)&&!u)return-1
;if(e.endsWith("ль")&&!N(e,3584,!0))return-1}if(t&&2===n&&("е"===i||"ё"===i||"э"===i||"и"===i))return-1}var s=X(e)
;switch(n){case 1:return"а"===s||"я"===s?2:p(m,s)?-1:3;case 2:return"а"===s||"я"===s?2:"путь"===e?0:1;case 3:
return["дитя","полудитя"].includes(e)?0:"мя"===H(e,2)?3:1;case 4:return"а"===s||"я"===s?2:"и"===s?-1:1;default:return-2}
}var ce=Object.freeze({NO_DATA:-1,STEM:0,STEM_MORE:1,ENDING_MORE:2,ENDING:3}),ie={S:0,s:1,b:1,e:2,E:3},ue=function(e,r){
return e>>2*(13-r)&3},se=function(e,r){for(var n=0,a=(x[e]|x[e+1]<<8)-1;n<=a;){
var f=n+a>>1,t=e+2+4*f,c=(x[t]|x[t+1]<<8|x[t+2]<<16|x[t+3]<<24)>>>0;if(c<r)n=f+1;else{if(!(c>r))return!0;a=f-1}}return!1
};function de(){var e=new Map,r=null,n=function(e){return M(x,5195,e)||null!==r&&r.has(e)},a=function(e,r,n){
return 4294967296*((511&e)<<8|255&r)+n},t=function(e){return e.lower().indexOf("ё")+1&255},c=function(r){
var n=r._hash,f=t(r),c=511&r._flags,i=e.get(a(c,f,n));return i!==undefined?i:e.get(a(31&c,f,n))};return{
put:function(n,f){var c="number"==typeof f?f:function(e){for(var r=e.split("-"),n=0,a=0;a<2;a++){var f=0===a?7:6,t=r[a]
;if("string"!=typeof t||t.length!==f)throw new Error("Bad settings format.");for(var c=0;c<f;c++){var i=ie[t[c]]
;if(i===undefined)throw new Error("Bad settings format.");n|=i<<2*(12-7*a-c)}}return n}(f)
;if(c<0||c>67108863||c!==(0|c))throw new Error("Bad settings format.");var i=ee.create(n)
;e.set(a(511&i._flags,t(i),i._hash),c),null===r&&(r=new Set),r.add(i._hash)},hasStressedEndingSingular:function(e,r){
if(n(e._hash)){var a=f(r);if(a>=1&&a<=7){var t=c(e);if(t!==undefined)return ue(t,a);if(2===re(e)){
if(se(3795,e._hash))return 3*(236>>a&1);if(se(4505,e._hash))return 3*(252>>a&1)}}}return-1},
hasStressedEndingPlural:function(e,r){if(n(e._hash)){var a=f(r);if(a>=1&&a<=6){var t=c(e)
;if(t!==undefined)return ue(t,a+7);if(2===re(e)&&(se(3795,e._hash)||e.isAnimate()&&se(4505,e._hash)))return 3}}return-1}
}}function be(e){var r=1&e.lower().includes("ё");return 4294967296*((65535&e._flags)<<1|r)+e._hash}function he(e,r,n){
this.preposition=e,this.word=r,this.attributes=n}var oe=Object.freeze({CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,
WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,RESOURCE:128,CONDITION:256,EXPOSURE:Z(9),MOTION:Z(10),EVENT:Z(11),
WITH_ADJECTIVE:Z(12),WITHOUT_ADJECTIVE:Z(13)}),le=Object.freeze({V:1,VO:2,NA:3});function Ee(e){return 1+(7&e)}
var Se=g("гжкхчшщ"),ve=g("влмнстх"),pe=g("клрс"),ge=g("бвклмнрстх"),We=67,me=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(R)),Ae=new T
;me.forEach(function(e){return Ae.addInteger(e)});function _e(e,r){var n=X(r);if(p(512|W,n)){if(p(W,Y(r,2))){
var a=G(e,2);return r.endsWith("ий")&&N(G(r,2),81)?a+V("ь",a):a}if("й"!==n)return J(e)}return e}
var we=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"];function ye(e,r,n){
var a,f=e.text(),t=X(r),c=v(t);return n===undefined&&(n=-1),(9748|W|1<<28)&c&&((512|W)&c?a=function(e,r,n){var a=Y(r,2)
;return"ь"===a||"о"===n&&p(ve,a)?J(e):_e(e,r)}(f,r,t):"к"===t?a=function(e,r,n){
return e.length>=4&&Q(r,["рёк","нёк","лёк"])&&(-1===n||n>=2)?G(e,2)+"ьк":r.endsWith("ёк")&&p(W,Y(r,3))?G(e,2)+"йк":void 0
}(f,r,n):"ь"===t?a=function(e,r,n){
return me.has(e._hash)||N(n,120)?G(r,3)+Y(r,2):n.endsWith("ень")&&2===re(e)&&!Q(n,we)?G(r,3)+"н":J(r)
}(e,f,r):(["лёд","лед","лён"].includes(r)||"лев"===r&&e.isAnimate())&&(a=G(f,2)+V("ь",Y(f,2))+X(f))),
a||(a=function(e,r,n){
return 0!==(pe&n)&&N(r,120)&&!["новосел","новосёл"].includes(r)||0!==(ge&n)&&(Ae.hasInteger(e._hash)&&me.has(e._hash)||e.isAnimate()&&r.endsWith("посол"))
}(e,r,c)?G(f,2)+X(f):f),a}function Oe(e,r){var n=J(e),a=J(r.lower());if("а"===X(a))return n
;if(Q(a,["зне","жне","гре","спе","мудре"])||H(J(a),3).split("").every(function(e){return p(A,e)})||r.isAName())return n
;if("ле"===H(a,2)){var f=Y(a,3);return p(W,f)||"л"===f?J(n)+"ь":n}
return p(W,X(a))&&"и"!==X(a)?p(W,X(J(a)))?G(e,2)+"й":Q(r.lower(),["месяц"])?n:G(e,2):n}var Ce=["ушок"];function Ne(e){
return!!(Q(e,["чек","шек"])&&e.length>=6)||(!!N(e,191)||!(!e.endsWith("ок")||e.length<4)&&(!!Q(e,Ce)||!N(e,273,!0)&&(!N(e,215)&&(!p(W,Y(e,3))&&(p(W,Y(e,4))||Q(G(e,2),["ст","рт"]))))))
}function Ie(e,r,n){switch(e){case 3:return[n(q(r),!0)];case 2:return[n(q(r),!0),n(r,!1)];case 1:
return[n(r,!1),n(q(r),!0)];default:return[n(r,!1)]}}var xe=1,Te=4,Me={"дочь":"дочерь","мать":"матерь"}
;function je(e,r,n){var a=r.text(),f=r.lower()
;if(![xe,Te].includes(n)&&Object.keys(Me).includes(f))return je(e,ne(r,Me[f]),n);var t=ye(r,f);if(function(e){
return e.endsWith("полночь")||e.startsWith("пол")&&p(Ue,X(e))&&w(e)>=2}(f)&&(t="полу"+t.substring(3)),
"мя"===H(f,2))switch(n){case xe:case Te:return a;case 2:case 3:case 6:case 7:return t+"ени";case 5:return t+"енем"
}else switch(n){case xe:case Te:return a;case 2:case 3:case 6:case 7:return t+"и";case 5:
return Q(f,["вошь","рожь","церковь"])?a+"ю":t+"ью"}}var Ue=g("иы");function ke(e,r,n){var a=r.text(),f=r.lower()
;if(f.endsWith("путь"))return 5===n?J(a)+"ём":je(e,r,n);if(!f.endsWith("дитя"))return a;switch(n){case xe:case Te:
return a;case 2:case 3:case 6:case 7:return a+"ти";case 5:return[a+"тей",a+"тею"]}}function Pe(e,r,n){
var a=r.text(),f=r.lower(),t=ye(r,f),c=D(t),i=J(a),u=J(f),s=function(){return"я"===X(f)},d=function(){
return f.endsWith("ая")&&!(2===w(f)||p(W,X(c)))},b=function(){return f.endsWith("яя")&&!(2===w(f)||p(W,X(c)))
},h=["жая","шая"],o=r.isASurname()&&!N(f,3636,!0)&&(1===re(r)||4===re(r))&&(f.endsWith("ова")||f.endsWith("ева")||f.endsWith("ёва")||f.endsWith("на")),l=(r.isAName()||N(f,3671,!0))&&f.endsWith("ая")&&!Q(f,h)
;switch(n){case xe:return a;case 2:
return l?i+"и":b()||Q(f,h)?t+"ей":d()?t+"ой":o?i+"ой":f.endsWith("ничья")?i+"ей":s()||p(Se,X(c))?i+"и":i+"ы";case 3:
return l?i+"е":b()||Q(f,h)?t+"ей":d()?t+"ой":o?i+"ой":r.isAName()&&N(f,$,!0)?i+"е":"ия"===H(f,2)?i+"и":f.endsWith("ничья")?i+"ей":i+"е"
;case Te:return l?i+"ю":d()?t+"ую":b()?t+"юю":s()?i+"ю":i+"у";case 5:
return l?i+"ей":r.isAName()&&N(f,$,!0)?i+"ёй":b()||Q(f,h)?t+"ею":d()?[t+"ой",t+"ою"]:s()||K("жшчщц",X(c))&&e.sd.hasStressedEndingSingular(r,n)<=0?"и"===X(u)?i+"ей":[i+"ей",i+"ею"]:[i+"ой",i+"ою"]
;case 6:case 7:
return l?i+"е":b()||Q(f,h)?t+"ей":d()?t+"ой":o?i+"ой":r.isAName()&&N(f,$,!0)?i+"е":"ия"===H(f,2)?i+"и":f.endsWith("ничья")?i+"ей":i+"е"
}}function Le(e){return e.filter(function(r,n){return e.indexOf(r)===n})}function Re(e){
for(var r=5707,n=e/4294967296|0,a=(4294967295&e)>>>0,f=0,t=(x[r]|x[5708]<<8)-1;f<=t;){
var c=f+t>>1,i=5709+12*c,u=x[i]|x[i+1]<<8;if(u<n)f=c+1;else if(u>n)t=c-1;else{
var s=(x[i+2]|x[i+3]<<8|x[i+4]<<16|x[i+5]<<24)>>>0;if(s<a)f=c+1;else{if(!(s>a)){
var d=x[i+6]|x[i+7]<<8|x[i+8]<<16,b=x[i+9]|x[i+10]<<8|x[i+11]<<16;return b?[d,b]:[d]}t=c-1}}}return undefined}
function De(e,r){return"ый"===H(r,2)||(r.endsWith("кривой")||N(r,417))&&w(r)>=2}function ze(e,r,n){
var a=r.text(),f=r.lower(),t=X(f),c=e.sd.hasStressedEndingSingular(r,n),i=ye(r,f,c),u=J(a),s=qe(f)
;s&&(i="полу"+i.substring(3),u="полу"+u.substring(3));var d=D(i),b=s&&f.endsWith("я")||He(f),h=N(f,379),o=function(){
return N(f,388)?J(u)+V("ь",X(u)):u
},l=r.isASurname()&&2===re(r)&&(f.endsWith("ок")||f.endsWith("ек"))&&!f.endsWith("енок")&&!f.endsWith("ёнок")&&!f.endsWith("инок"),E=r.isAName()&&"павел"===f,S=J(J(a))+X(a),v=K("чщ",X(d)),p=function(){
return!r.isAnimate()&&M(x,3072,r._hash)&&N(f,2267,!0)};function g(e){
return p()?("й"===t?e.push(J(a)+V("ю",X(a))):"ь"===t?f.endsWith("ень")||f.endsWith("оть")?e.push(a.slice(0,-3)+a.slice(-2,-1)+V("ю",X(a))):e.push(J(a)+V("ю",X(a))):e=e.concat(Ie(c,i,function(e){
return e+V("у",X(e))})),e):e}switch(n){case xe:return a;case 2:if(E)return S+"а";switch(t){case"и":case"ы":
if(s)return Ve(e,r,n,f);break;case"й":case"е":if(h&&r.isASurname()||De(0,f)||N(f,0))return i+"ого"
;if(N(f,67)||f.endsWith("ее"))return i+"его";case"ё":case"я":case"ь":if(h)return g([o()+"я"]);if(b&&!v)return g([i+"я"])
;break;case"ц":var W=[Oe(a,r)+"ца"];return p()&&W.push(Oe(a,r)+"цу"),W;case"к":if(l)return a+"а";if(Ne(f)){
var m=[J(u)+"ка"];return p()&&m.push(J(u)+"ку"),m}break;case"о":if(Q(f,["шко"])&&2===re(r))return u+"и"}
return g(r.isASurname()||-1===d.indexOf("ё")?[i+"а"]:Ie(c,i,function(e){return e+"а"}));case 3:if(E)return S+"у"
;switch(t){case"и":case"ы":if(s)return Ve(e,r,n,f);break;case"й":case"е":
if(h&&r.isASurname()||De(0,f)||N(f,0))return i+"ому";if(N(f,67)||f.endsWith("ее"))return i+"ему";case"ё":case"я":
case"ь":if(h)return o()+"ю";if(b&&!v)return i+"ю";break;case"ц":return Oe(a,r)+"цу";case"к":if(l)return a+"у"
;if(Ne(f))return J(u)+"ку"}return r.isASurname()||-1===d.indexOf("ё")?i+"у":Ie(c,i,function(e){return e+"у"});case Te:
return l?a+"а":E?S+"а":3===re(r)||K("иы",t)&&s?a:r.isAnimate()?ze(e,r,2):a;case 5:if(E)return S+"ом";switch(t){case"и":
case"ы":if(s)return Ve(e,r,n,f);break;case"й":case"е":case"ё":case"я":case"ь":
if(h&&r.isASurname()||N(f,29))return N(f,539)?i+"ым":i+"им"
;if(De(0,f))return"и"===Y(f,2)||f.endsWith("хой")?i+"им":i+"ым";if(N(f,53))return i+"ым";if(N(f,67))return i+"им"
;if(h)return o()+"ем";if(f.endsWith("це"))return a+"м";break;case"ц":return Ie(c,a,function(e,n){
return n?Oe(e,r)+"цом":Oe(e,r)+"цем"});case"к":if(l)return a+"ом";if(Ne(f))return J(u)+"ком";break;case"н":case"в":
if(r.isASurname()&&N(f,580))return a+"ым"}
return b||K("жшчщ",X(d))?(r.isAName()||r.isAPatronymic())&&f.endsWith("ч")&&!f.endsWith("вич")?i+"ом":Ie(c,i,function(e,r){
return r?e+"ом":e+"ем"}):r.isASurname()||-1===d.indexOf("ё")?i+"ом":Ie(c,i,function(e){return e+"ом"});case 7:
if("полпути"===f)return a;var A=Re(be(r));if(A)return Le(A.map(function(e){return Ee(e)})).map(function(n){
return Ge(e,r,n)});case 6:if(E)return S+"е";switch(t){case"и":if("полпути"===f)return a;case"ы":if(s)return Ve(e,r,n,f)
;break;case"й":case"е":case"ё":case"я":case"ь":if(h&&r.isASurname()||De(0,f)||N(f,0))return i+"ом"
;if(N(f,67)||f.endsWith("ее"))return i+"ем";if(Q(f,["воробей"])){var _=J(u);return _+V("ье",X(_))}
if(f.endsWith("ье")&&(N(q(f),2211,!0)||N(q(f),1763)))break;if(N(f,530))return u+"и"
;if("й"===t||"иё"===H(f,2))return o()+"е";break;case"ц":return Oe(a,r)+"це";case"к":if(l)return a+"е"
;if(Ne(f))return J(u)+"ке"}return r.isASurname()||-1===d.indexOf("ё")?i+"е":Ie(c,i,function(e){return e+"е"})}}
function Ve(e,r,n,a){var f=function(){return"полминуты"!==a?"полу"+r.text().substring(3):r.text()}
;return"полпути"===a?ke(e,ne(r,J(f())+"ь"),n):a.endsWith("зни")||a.endsWith("сти")?je(e,ne(r,J(f())+"ь"),n):Pe(e,ne(r,J(f())+("ни"===H(a,2)?"я":"а")),n)
}var Fe,Be=g("аиыья");function qe(e){if(e.startsWith("пол")&&p(Be,X(e))&&"л"!==e[3]&&w(e)>=2){
var r=e.substring(3),n=function(e,r){for(var n=0;n<e.length;n++)if(r(e.charCodeAt(n)))return n;return-1}(r,function(e){
return e>=i&&e<i+32||e===s});return n>=0&&p(m,r[n])}return!1}function Ge(e,r,n){if(2===n){
var a=r.text(),f=r.lower(),t=ye(r,f),c=J(a),i=qe(f)&&f.endsWith("я")||He(f)
;return"й"===X(f)?q(c)+"ю":i?q(t)+"ю":Ne(f)?q(J(c))+"ку":q(t)+"у"}if(1===n)return ze(e,r,6)}function He(e){
return"ь"===X(e)&&!e.endsWith("господь")||K("её",X(e))&&!Q(e,["це","же"])}for(var Je=((Fe={})[2]={all:{
"болгарин":["болгары"],"господин":["господа"],"дядя":["дяди","дядья"],"зуб":["зубы","зубья"],"клок":["клочья","клоки"],
"князь":["князи","князья"],"кол":["колы","колья"],"месяц":["месяцы"],"полдень":["полдни","полудни"],
"татарин":["татары"],"хозяин":["хозяева"],"цветок":["цветки","цветы"],"черт":["черти"],"чёрт":["черти"],
"электротрактор":["электротракторы","электротрактора"],"мини-трактор":["мини-трактора"]},animateOnly:{
"авиаконструктор":["авиаконструктора","авиаконструкторы"],"автоинспектор":["автоинспектора","автоинспекторы"],
"арт-директор":["арт-директора"],"бесёнок":["бесенята"],"вице-директор":["вице-директора"],
"госавтоинспектор":["госавтоинспектора","госавтоинспекторы"],"госинспектор":["госинспектора"],
"кондуктор":["кондуктора","кондукторы"],"конструктор":["конструктора","конструкторы"],"кум":["кумовья"],
"корректор":["корректора","корректоры"],"муж":["мужья","мужи"],"охотинспектор":["охотинспектора"],
"пристав":["пристава","приставы"],"проспектор":["проспектора"],"редактор":["редактора","редакторы"],
"ректор":["ректора","ректоры"],"санинструктор":["санинструктора","санинструкторы"],"слесарь":["слесари","слесаря"],
"сторож":["сторожа","сторожи"],"вахтер":["вахтера","вахтёры"],"фельдшер":["фельдшера","фельдшеры"],
"член-корреспондент":["член-корреспонденты","члены-корреспонденты"],"цыган":["цыгане","цыганы"]}},Fe[1]={all:{
"гроздь":["грозди","гроздья"],"курица":["курицы","куры"],"стая":["стаи"],"щека":["щёки"],"береста":["берёсты"],
"верста":["вёрсты"],"десна":["дёсны"],"жена":["жёны"],"звезда":["звёзды"],"кинозвезда":["кинозвёзды"],
"медсестра":["медсёстры"],"метла":["мётлы"],"пчела":["пчёлы"],"сестра":["сёстры"],"слеза":["слёзы"]}},Fe[3]={all:{
"брюхо":["брюхи"],"колено":["колена","колени","коленья"],"древо":["древа","древеса"],"ухо":["уши"],"око":["очи"],
"дно":["донья"],"чудо":["чудеса","чуда"],"небо":["небеса"],"бревно":["брёвна"],"ведро":["вёдра"],
"веретено":["веретёна"],"весло":["вёсла"],"гнездо":["гнёзда"],"зерно":["зёрна"],"знамя":["знамёна"],"колесо":["колёса"],
"облачко":["облачка"],"озеро":["озёра"],"полсотни":["полусотни"],"ребро":["рёбра"],"ремесло":["ремёсла"],
"седло":["сёдла"],"село":["сёла"]}
},Fe),Xe=new T,Ye=0,Ke=Object.values(Je);Ye<Ke.length;Ye++)for(var Qe=Ke[Ye],Ze=0,$e=Object.values(Qe);Ze<$e.length;Ze++)for(var er=$e[Ze],rr=0,nr=Object.keys(er);rr<nr.length;rr++){
var ar=nr[rr];Xe.addInteger(R(ar))}
var fr=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),tr=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),cr=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"])
;function ir(e){return"барин"===e}var ur=xe;function sr(e,r,n,a,f){var t=function(){
return 1===a.replace(/[^её]/g,"").length?f((e=n,r=a,t=Math.max(r.lastIndexOf("е"),r.lastIndexOf("ё")),
c=V("ё",e.substring(t,t+1)),e.substring(0,t)+c+e.substring(t+1))):f(n);var e,r,t,c}
;switch(e.sd.hasStressedEndingPlural(r,ur)){case 1:return[t(),f(q(n))];case 2:return[f(q(n)),t()];case 3:return[f(q(n))]
;case 0:return[t()];default:return[f(n)]}}function dr(e,r,n,a,f,t,c,i){var u=[],s=function(){
return(t.endsWith("евич")||t.endsWith("евна"))&&t.indexOf("ье")>=0};function d(){
var e=i,r=D(e).indexOf("ье"),n=V("и",e.substring(r,r+1));return e.substring(0,r)+n+e.substring(r+1)}
return p(Se,X(f))||K("яйь",X(t))||Q(t,["сосед"])?s()?(u.push(d()+"и"),u.push(i+"и")):u.push.apply(u,Ie(c,i,function(e){
return e+"и"})):"ц"===X(t)?u.push(Oe(n,r)+"цы"):s()?(u.push(d()+"ы"),u.push(i+"ы")):u.push.apply(u,Ie(c,i,function(e){
return e+"ы"})),u}function br(e,r){var n=r.text(),a=r.lower(),f=e.sd.hasStressedEndingPlural(r,ur),t=ye(r,a,f),c=D(t)
;if(a.endsWith("яя"))return[G(n,2)+"ие"];var i=("й"===X(a)||p(W,X(a)))&&p(W,X(J(a)))?J(n):t,u=function(e,r){
if(!Xe.hasInteger(e._hash))return undefined;var n=re(e),a=e.isAnimate(),f=Je[n];if(!f)return undefined
;var t=f.animateOnly;if(a&&t&&t.hasOwnProperty(r))return t[r].slice();var c=f.all
;return c&&c.hasOwnProperty(r)?c[r].slice():undefined}(r,a);if(u)return u;var s=re(r),d=r.getDeclension()
;return-1===d?[n]:0===d?"путь"===a?["пути"]:a.endsWith("дитя")?[G(n,3)+"ети"]:[n]:1===d?function(e,r,n,a,f,t,c,i,u){
var s=[],d="ь"===X(t)?f:"к"===X(t)?J(f)+"чь":"г"===X(t)?J(f)+"зь":"й"===X(a)?J(n):Q(a,["рь","ль"])?f:f+"ь"
;if(N(a,1298,!0))return s.push(d+"я"),Le(s);if(2===u){var b=function(e){
return"сын"===e?"сын":"человек"===e?"человек":null}(a);if("сын"===b)return s.push("сыновья"),
s.push.apply(s,dr(0,r,n,0,t,a,c,i)),Le(s);if("человек"===b)return s.push("люди"),s.push.apply(s,dr(0,r,n,0,t,a,c,i)),
Le(s);if(function(e,r){return!!N(e,1453,!0)||!("соболь"!==e||!r.isAnimate())
}(a,r))return s.push.apply(s,dr(0,r,n,0,t,a,c,i)),s.push(d+"я"),Le(s);if(function(e){return N(e,1502,!0)
}(a))return s.push(d+"я"),Le(s);var h=function(e){return fr.has(e)?1:tr.has(e)?3:cr.has(e)?4:0}(a),o=function(e,r){
var n=r.isAnimate();return!n&&N(e,1378)||n&&N(e,1439)}(a,r);return 0!==h||o?(4===h&&s.push.apply(s,dr(0,r,n,0,t,a,c,i)),
He(a)?s.push.apply(s,sr(e,r,f,t,function(e){return e+"я"})):c>0?s.push(q(f)+"а"):s.push(f+"а"),
3===h&&s.push.apply(s,dr(0,r,n,0,t,a,c,i)),
Le(s)):r.isAnimate()&&(a.endsWith("анин")||a.endsWith("янин"))&&!r.isAName()||function(e){return"боярин"===e
}(a)||ir(a)?(s.push(G(n,2)+"е"),ir(a)&&s.push(G(n,2)+"ы"),Le(s)):function(e){return"цыган"===e}(a)?(s.push(n+"е"),
Le(s)):function(e){return"щенок"===e}(a)?(s.push(G(n,2)+"ки"),s.push(G(n,2)+"ята"),Le(s)):function(e){
return!(!e.endsWith("ребёнок")&&!e.endsWith("ребенок")||e.endsWith("жеребёнок")||e.endsWith("жеребенок")||e.endsWith("ястребёнок")||e.endsWith("ястребенок"))
}(a)?(s.push(G(n,7)+"дети"),Le(s)):function(e,r){return(e.endsWith("ёнок")||e.endsWith("енок"))&&r.isAnimate()
}(a,r)?(s.push(G(n,4)+"ята"),Le(s)):a.endsWith("ёночек")&&r.isAnimate()?(s.push(G(n,6)+"ятки"),Le(s)):function(e,r){
return e.endsWith("онок")&&K("жшч",Y(e,5))&&r.isAnimate()}(a,r)?(s.push(G(n,4)+"ата"),Le(s)):Ne(a)?(s.push(G(n,2)+"ки"),
Le(s)):N(a,We)?(N(G(a,2),81)?s.push(G(n,2)+"ьи"):s.push(J(n)+"е"),
Le(s)):De(0,a)?(a.endsWith("ый")||a.endsWith("ий")?s.push(J(n)+"е"):a.endsWith("ой")&&!Q(a,["хой","ской"])?s.push(G(n,2)+"ые"):s.push(G(n,2)+"ие"),
Le(s)):a.endsWith("его")?(s.push(G(n,3)+"ие"),Le(s)):function(e){return N(e,1722,!0)}(a)?(s.push(G(n,2)+"ьи"),
Le(s)):(s.push.apply(s,dr(0,r,n,0,t,a,c,i)),Le(s))}if(3===u){if(function(e){
return Q(e,["ко","чо"])&&!Q(e,["войско","облако"])}(a))return s.push(J(n)+"и"),Le(s);if(function(e){
return e.endsWith("имое")}(a))return s.push(f+"ые"),Le(s);if(function(e){return e.endsWith("ее")
}(a))return s.push(f+"ие"),Le(s);if(a.endsWith("ое"))return!function(e){return Q(e,["г","к","ж","ш","х"])
}(t)?s.push(f+"ые"):s.push(f+"ие"),Le(s);if(function(e){return Q(e,["ие","иё"])}(a))return s.push(G(n,2)+"ия"),Le(s)
;if(function(e){return Q(e,["ье","ьё"])}(a)){var l=G(n,2);return"е"!==X(a)||function(e){return N(e,1552,!0)
}(a)||s.push(l+"ия"),s.push(l+"ья"),Le(s)}return function(e){return N(e,1532)}(a)?(s.push(f+"ья"),Le(s)):function(e){
return Q(e,["ле","ре"])}(a)?(s.push(f+"я"),Le(s)):function(e,r){return e.endsWith("судно")&&r.isATransport()
}(a,r)?(s.push(G(n,2)+"а"),Le(s)):(s.push.apply(s,sr(e,r,f,t,function(e){return e+"а"})),function(e){
return e.endsWith("щупальце")}(a)&&s.push.apply(s,dr(0,r,n,0,t,a,c,i)),Le(s))}return s.push(f+"и"),Le(s)
}(e,r,n,a,t,c,f,i,s):2===d?function(e,r,n,a,f,t,c,i){var u=[];if(function(e){return"заря"===e}(a))return u.push("зори"),
Le(u);if(function(e){return e.endsWith("ая")&&!e.endsWith("свая")
}(a))return K("жхчшщ",X(t))||Q(t,["вк","гк","ск","цк","ньк"])?u.push(f+"ие"):u.push(f+"ые"),Le(u)
;return u.push.apply(u,dr(0,r,n,0,t,a,c,i)),Le(u)}(0,r,n,a,t,c,f,i):3===d?function(e,r,n,a,f,t,c,i,u){var s=[]
;if("мя"===H(a,2))return s.push(f+"ена"),Le(s);if(Object.keys(Me).includes(a))return s.push(J(Me[a])+"и"),Le(s)
;if(1===u)return s.push(i+"и"),Le(s);"и"===X(i)?s.push(i+"я"):s.push(i+"а");return Le(s)}(0,0,0,a,t,0,0,i,s):[n]}
var hr=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],or=new Set(["бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"]),lr=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),Er=new Set(["гектары","рельсы"]),Sr=new Set(["абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"])
;function vr(e){return hr.includes(e)}
var pr=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],gr={2:0,3:1,4:2,5:3,6:4,7:4
},Wr=[["ям","ам"],["ями","ами"],["ях","ах"]],mr={3:0,5:1,6:2,7:2
},Ar=["жки","шки","чки","ножны"],_r=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],wr=["сестры","сёстры","серьги"],yr=["льц","сьм","деньг","ьк","йк","дьб","рьм"],Or=["зять","деверь"],Cr=g("иы")
;function Nr(e,r,n,a){var f=D(a),t=X(f),c=v(t);if(n===xe||4===n&&!r.isAnimate())return a;if(Cr&c)if(2===n||4===n){
if(f.endsWith("овичи")||f.endsWith("евичи"))return J(a)+"ей"
;if((f.endsWith("вны")||f.endsWith("полусотни"))&&"овны"!==f)return G(a,2)+"ен";if("княжны"===f)return G(a,2)+"он"
}else if(5===n){if((f.endsWith("дети")||f.endsWith("люди"))&&!f.endsWith("нелюди"))return J(a)+"ьми"
;if(f.endsWith("вери")||f.endsWith("дочери"))return[J(a)+"ями",J(a)+"ьми"]}
var s=re(r),d=f.endsWith("цы")?J(a):_e(a,f),b=f.endsWith("ы")&&N(f.slice(0,-1),580)&&(r.isASurname()||4===s)&&!N(f,630),h=pr[gr[n]]
;if(b||f.endsWith("ничьи"))return a+h[0];if(f.endsWith("ые"))return G(a,2)+h[1]
;if(f.endsWith("ие")||f.endsWith("ьи")&&N(G(f,2),81))return d+h[2];if(n>2&&4!==n){var o=Wr[mr[n]]
;return N(f,591)?J(a)+o[0]:e.sd.hasStressedEndingPlural(r,n)>0?q(d)+o[1]:d+o[1]}var l=r.getDeclension(),E=function(){
var t=D(d);if(Q(t,_r)&&!f.endsWith("сумерки")||"зл"===t||Q(f,Ar)&&e.sd.hasStressedEndingPlural(r,n)>0){var c=X(d)
;return J(d)+V("о",c)+c}if(N(f,1243)&&!f.endsWith("недра")||Q(f,Ar)){var i=Y(a,2);return G(a,2)+V("е",i)+i}if(Q(f,wr)){
var u=Y(a,2);return("ь"===Y(f,3)?q(G(a,3)):q(G(a,2)))+V("ё",u)+u}if(Q(t,yr)){var s=X(d);return G(d,2)+V("е",s)+s}
return f.endsWith("сла")||f.endsWith("слы")?J(d)+"ел":d};if([3,0].includes(l)){if(f.endsWith("и"))return J(a)+"ей"
;if(function(e){return"гроздья"===e}(f))return J(a)+"ев"}var S=Y(f,3);if(1!==s){if(function(e){
return N(e,741,!0)||or.has(e)}(f))return J(a)+"ов";if(function(e){return lr.has(e)
}(f)&&!r.isAName())return[E(),J(a)+"ов"];if(function(e){return Er.has(e)}(f))return[J(a)+"ов",E()]
;if(4===s&&!vr(f)&&!K("жшч",S)||function(e){return N(e,630,!0)||Sr.has(e)
}(f)||r.isAName()&&2===s&&r.lower().endsWith("а")||"барин"===r.lower())return E();switch(t){case"и":case"я":
if(N(f,994)||"щи"===f||vr(f)||r.lower().endsWith("ь")&&!Q(r.lower(),Or))return("ь"===X(J(f))?G(a,2):J(a))+"ей"
;if("и"===t)return function(e){return e.endsWith("ульи")
}(f)?J(a)+"ев":f.endsWith("ьи")?2===s?J(a)+"ёв":G(a,2)+"ей":function(e){
return["ча","кле","холу","ху"].includes(e.slice(0,-1))}(f)?J(a)+"ёв":f.endsWith("ищи")?E():function(e){
return e.endsWith("мессии")
}(f)?J(a)+"й":p(W,Y(f,2))?J(a)+"ев":!N(f,1199)||2===s&&!N(q(f),1146)||N(r.lower(),1228)?J(a)+"ов":E()
;if(N(f,1040))return J(a)+"ев";if(function(e){return Q(e,["зятья","кумовья","деверья","края","острия"])
}(f))return J(a)+"ёв";if(function(e){return Q(e,["ья","ия"])
}(f))return 2===s||"ружья"===f||"фоторужья"===f?G(a,2)+"ей":G(a,2)+"ий";break;case"а":var g=function(e){
return e.endsWith("семена")?"семена":e.endsWith("стремена")?"стремена":null}(f);return g?G(a,3)+"ян":function(e){
return!e.endsWith("мена")||e.endsWith("семена")||e.endsWith("стремена")?null:"мена"
}(f)?G(a,3)+"ён":r.lower().endsWith("яйцо")?V("яиц",J(a)):f.endsWith("нца")?[E(),J(a)+"ев"]:N(f,741)?J(a)+"ов":E()
;case"ы":return function(e){
return e.endsWith("ницы")||e.endsWith("лицы")||e.endsWith("пицы")||e.endsWith("бицы")?e.slice(-3):null
}(f)?J(a):f.endsWith("цы")?J(a)+"ев":J(a)+"ов";default:if(function(e){return e.endsWith("не")}(f))return E()}}
if(function(e){return e.endsWith("йки")}(f))return G(a,3)+"ек";if(f.endsWith("ки")){if("ь"===S){var m=X(J(a))
;return G(a,3)+V("е",m)+m}if(K("жшч",S))return E();if(p(A,S))return G(a,2)+"ок"}if(vr(f))return J(a)+"ей"
;if(function(e){return Q(e,["аи","ои","еи","эи","уи"])}(f))return J(a)+"й";if(function(e){return"свечи"===e
}(f))return[J(a),J(a)+"ей"];if(function(e){return"пригоршни"===e}(f))return[J(a)+"ей",G(a,2)+"ен"];if(function(e){
return"тихони"===e}(f))return[G(a,2)+"нь",J(a)+"ей"];if(function(e){return Q(e,["ьи","ии"])
}(f))return e.sd.hasStressedEndingSingular(r,n)>0?G(a,2)+"ей":G(a,2)+"ий";if(function(e){
return e.endsWith("ни")&&p(A,Y(e,3))}(f))return function(e){return["барышни","боярышни","деревни"].includes(e)
}(f)?G(a,2)+"ень":function(e){return e.endsWith("кухни")}(f)?G(a,2)+"онь":function(e){return"сотни"===e
}(f)?[G(a,2),G(a,2)+"ен"]:G(a,2)+"ен";if(D(d).endsWith("ийк"))return G(d,2)+"ек";if(d.length===f.length-1&&N(f,591)){
var _=Y(d,2).charCodeAt(0);if(_!==i+9&&_!==i+28&&_!==u+9&&_!==u+28||r.isAnimate())return N(f,557)?J(d)+"ель":d+"ь"
;var w=X(d);return G(d,2)+V("е",w)+w}return E()}var Ir=function(){function e(){this.sd=function(){var e,r=de()
;function n(n,a){for(var f=a.split(","),t=0;t<f.length;t++){var c=f[t];e.text=c,r.put(e,n)}}return e={pluraleTantum:!0},
n("SSSSSSS-SSSSSS","ножны"),e={gender:c.MASCULINE},n("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),
n("SSSSSSS-EEEEEE","адрес,век,вечер,город,детдом,поезд,спецсчёт,субсчёт"),
n("SSSSSSE-EEEEEE","берег,бок,вес,лес,снег,дом,катер,счёт,мёд"),n("SSSSSSS-bbbbbb","вексель,ветер"),
n("SSSSSSE-ESEEEE","глаз"),n("SSSSSSE-bEEbEE","год"),n("SSSSSSb-bbbbbb","цех"),n("SbbSbbb-bbbbbb","грош,шприц"),
n("SssSsss-ssssss","кишмиш,кряж,слеш,слэш"),n("SEESeEE-EEEEEE","стеллаж"),n("SeeSeee-eeeeee","шиномонтаж"),e={
gender:c.MASCULINE,animate:!0},n("Sssssss-ssssss","паныч"),n("SSSSSSS-SSSSSS","балансёр,шофёр"),e={gender:c.NEUTER},
n("EEEEEEE-SsESEE","плечо"),
n("EEEEEEE-SSSSSS","тесло,стекло,автостекло,бронестекло,оргстекло,пеностекло,смарт-стекло,спецстекло,бедро,берцо,блесна,чело,стегно,стебло"),
e={gender:c.FEMININE},n("EEEbEEE-SSESEE","щека"),n("EEEEEEE-SSESEE","слеза"),n("EEEEEEE-SESSSS","семья,макросемья"),
n("EEEEEEE-SEESEE","вожжа,свеча"),n("EEESEEE-SSSSSS","душа"),n("EEEEEEE-eEeeee","скамья"),
n("EEEEEEE-EEEEEE","башка,кишка,ладья,лапша,моча,пыльца,статья"),e={gender:c.FEMININE,animate:!0},
n("EEEEEEE-SESESS","свинья,овца"),e={gender:c.COMMON,animate:!0},n("EEEEEEE-SSSSSS","судья"),
n("EEEEEEE-EEEEEE","левша"),r}()}var r=e.prototype;return r.decline=function(e,r,n){
var a=ee.create(e),f=n?D(n.charAt(0))!==n.charAt(0):a.lower().charCodeAt(0)!==a.text().charCodeAt(0),t=xr(this,a,r,n)
;return t[0]===undefined?t:B(f,t)},r.pluralize=function(e){var r=ee.create(e)
;return r.isPluraleTantum()?[r.text()]:B(r.lower().charCodeAt(0)!==r.text().charCodeAt(0),br(this,r))},
r.getLocativeForms=function(e){var r=this,n=ee.create(e),a=n.getDeclension();if(a>=0&&a<=3){var f=Re(be(n))
;if(f instanceof Array)return f.map(function(e){return new he(function(e){switch(1+(e>>3&7)){case le.V:return"в"
;case le.VO:return"во";case le.NA:return"на"}}(e),function(e,r,n,a){switch(r){case 0:return ke(e,n,6);case 1:
return Ge(e,n,a);case 2:return Pe(e,n,6);case 3:return je(e,n,6)}}(r,a,n,Ee(e)),e>>6)})}return[]},e}()
;function xr(e,r,n,a){var f=Tr(e,r,n,a);return f instanceof Array?f:[f]}function Tr(e,r,n,a){var t=r.text(),c=f(n)
;if(!a&&r.isASurname()&&r.lower().includes("-"))return r.text().split("-").map(function(n){
if(""===n||N(n.toLowerCase(),3684,!0))return n;var a=Tr(e,r.derive(n),c,undefined);return Array.isArray(a)?a[0]:a
}).join("-");var i=r.getDeclension();if(r.isIndeclinable())return t;if(r.isPluraleTantum())return Nr(e,r,c,t)
;if(a)return Nr(e,r,c,a);switch(i){case-1:return t;case 0:return ke(e,r,c);case 1:return ze(e,r,c);case 2:
return Pe(e,r,c);case 3:return je(e,r,c)}}return e.CASES=r,e.Case=n,e.Engine=Ir,e.Gender=c,e.Lemma=ee,e.LocativeForm=he,
e.LocativeFormAttribute=oe,e.Stress=ce,e.createLemma=function(e){return ee.create(e)},e.createLemmaOrNull=function(e){
return ee.createOrNull(e)},e}({});
exports.RussianNouns = RussianNouns;
