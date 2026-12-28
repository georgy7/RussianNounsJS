/*!
  RussianNounsJS v3.0.0-alpha.3
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
!function(e,r){
"object"==typeof exports&&"undefined"!=typeof module?r(exports):"function"==typeof define&&define.amd?define(["exports"],r):r((e="undefined"!=typeof globalThis?globalThis:e||self).RussianNouns={})
}(this,function(e){"use strict"
;var r=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),n=Object.freeze({
NOMINATIVE:r[0],GENITIVE:r[1],DATIVE:r[2],ACCUSATIVE:r[3],INSTRUMENTAL:r[4],PREPOSITIONAL:r[5],LOCATIVE:r[6]
}),a=Object.fromEntries(r.map(function(e,r){return[e,r+1]}));function t(e){return"number"==typeof e?e:a[e]}
var f=Object.freeze(["женский","мужской","средний","общий"]),c=Object.freeze({FEMININE:f[0],MASCULINE:f[1],NEUTER:f[2],
COMMON:f[3]});function i(e,r){(null==r||r>e.length)&&(r=e.length);for(var n=0,a=Array(r);n<r;n++)a[n]=e[n];return a}
function u(e,r){if(!(e instanceof r))throw new TypeError("Cannot call a class as a function")}function s(e,r){
for(var n=0;n<r.length;n++){var a=r[n];a.enumerable=a.enumerable||!1,a.configurable=!0,"value"in a&&(a.writable=!0),
Object.defineProperty(e,l(a.key),a)}}function d(e,r,n){return r&&s(e.prototype,r),n&&s(e,n),
Object.defineProperty(e,"prototype",{writable:!1}),e}function b(e,r){
var n="undefined"!=typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(!n){if(Array.isArray(e)||(n=E(e))||r){n&&(e=n)
;var a=0,t=function(){};return{s:t,n:function(){return a>=e.length?{done:!0}:{done:!1,value:e[a++]}},e:function(e){
throw e},f:t}}
throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
}var f,c=!0,i=!1;return{s:function(){n=n.call(e)},n:function(){var e=n.next();return c=e.done,e},e:function(e){i=!0,f=e
},f:function(){try{c||null==n.return||n.return()}finally{if(i)throw f}}}}function o(e,r,n){
return(r=l(r))in e?Object.defineProperty(e,r,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[r]=n,e}
function h(e){return function(e){if(Array.isArray(e))return i(e)}(e)||function(e){
if("undefined"!=typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)
}(e)||E(e)||function(){
throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
}()}function l(e){var r=function(e,r){if("object"!=typeof e||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){
var a=n.call(e,r);if("object"!=typeof a)return a;throw new TypeError("@@toPrimitive must return a primitive value.")}
return String(e)}(e,"string");return"symbol"==typeof r?r:r+""}function v(e){
return v="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){
return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},v(e)}
function E(e,r){if(e){if("string"==typeof e)return i(e,r);var n={}.toString.call(e).slice(8,-1)
;return"Object"===n&&e.constructor&&(n=e.constructor.name),
"Map"===n||"Set"===n?Array.from(e):"Arguments"===n||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?i(e,r):void 0}}
var S="а".charCodeAt(0),p="А".charCodeAt(0),g="ё".charCodeAt(0),m="Ё".charCodeAt(0),y=1025===m,A=y?1024:m,W=y?1039:m,w=y?1104:g,_=y?1119:g,O=w-A
;function C(e){var r=e.charCodeAt(0),n=r-S;return r===g?32:n===(31&n)?1<<n:0}function N(e,r){return 0!==(e&C(r))}
function I(e){for(var r=0,n=0;n<e.length;n++)r|=C(e[n]);return r}var T=I("аеиоуыэюя"),x=67108863&~T,k=512^x
;function j(e){return N(T,e)}function P(e){return e.split("").filter(j).length}var M=null;function U(e){switch(e){
case 45:return 33;case g:return 32;default:var r=e-S;return(31&r)===r?r:-1}}function L(e){return e=~(255&e)>>>0,
31-Math.clz32(e&-e)}function R(e,r,n){if("number"==typeof r){
if(null===M)throw new Error("endsWithSuffix: the data blob is not registered yet");return D(e,M,r,n)}return D(e,r,0,n)}
function D(e,r,n,a){a=!0===a;for(var t=n+2+(2*(r[n]|r[n+1]<<8)-1+7>>3),f=0,c=0,i=0,u=e.length-1;u>=0;u--){
var s=U(e.charCodeAt(u));if(s<0)return!1;for(var d=0,b=0,o=!1,h=c,l=n+2+(c>>3),v=7&c,E=r[l]>>>v;1&E;){if(d++,!b){
var S=r[t+f+d-1],p=S>>1;if(p===s)b=f+d,o=1&S;else if(p>s){h++;break}}h++,7===v?(v=0,E=r[++l]):(v++,E>>>=1)}
if(!b)return!1;if(o&&(!a||0===u))return!0;for(var g=b-(c-f),m=n+2+((i=h)+1>>3),y=i+1&7,A=0,W=-1,w=0,_=1;_<=g;_++){
for(var O=void 0,C=void 0;;){if(C=(1<<8-y)-1,(O=r[m]>>>y)!==C)break;_<g&&(A+=8-y),m++,y=0}var N=L(O),I=(m-n-2<<3)+y+N
;_<g?(A+=N,W=I):w=I,8===(y+=N+1)&&(m++,y=0)}var T=1===g?i+1:W+1,x=f+(i-c)+A;i=w,c=T,f=x}return!1}var z=function(e){
for(var r="string"==typeof e?[e]:e,n=0,a=0;a<r.length;a++)n+=r[a].length
;for(var t=new Uint8Array(n>>1),f=0,c=0;c<r.length;c++)for(var i=r[c],u=i.length,s=0;s<u;s+=2){
var d=i.charCodeAt(s),b=i.charCodeAt(s+1);t[f++]=(15&d)+9*((64&d)>>6)<<4|(15&b)+9*((64&b)>>6)}return t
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
;M=z;var V=function(){function e(){u(this,e),this._filter=new Uint8ClampedArray(512)}return d(e,[{key:"addInteger",
value:function(e){this._filter[G(B(e))]|=H(B(e)),this._filter[G(q(e))]|=H(q(e))}},{key:"hasInteger",value:function(e){
return!!(this._filter[G(B(e))]&H(B(e)))&&!!(this._filter[G(q(e))]&H(q(e)))}},{key:"clone",value:function(){var r=new e
;return r._filter=Uint8ClampedArray.from(this._filter),r}}])}();function F(e,r,n){
return!!(e[r+G(B(n))]&H(B(n)))&&!!(e[r+G(q(n))]&H(q(n)))}function B(e){return 4095&e}function q(e){
return 4095&(e>>>12^e>>>24)}function G(e){return e>>>3}function H(e){return 1<<7-(7&e)}function J(e){
var r=e.replaceAll("ё","е"),n=r.length%2,a=1,t=5381;function f(){t=(33*t+(255&n))%4294967296,n>>=8,a-=8}var c,i=b(r)
;try{for(i.s();!(c=i.n()).done;){var u=c.value.charCodeAt(0)-S;n|=(u>=0&&u<32?31&u:0)<<a,(a+=5)>=8&&f()}}catch(e){i.e(e)
}finally{i.f()}a>0&&f();var s=r.charCodeAt(0)%2;return 2*(2147483647&t)+s}function X(e){for(var r=0;r<e.length;r++){
var n=e.charCodeAt(r);if(n>=p&&n<=p+31||n>=A&&n<=W)break;if(r===e.length-1)return e}
for(var a=new Array(e.length),t=0;t<e.length;t++){var f=e.charCodeAt(t);f>=p&&f<=p+31?f+=32:f>=A&&f<=W&&(f+=O),a[t]=f}
return String.fromCharCode.apply(null,a)}function Y(e){if(y)return e.toLowerCase()
;for(var r=new Array(e.length),n=0;n<e.length;n++){var a=e.charCodeAt(n)
;a>=p&&a<=p+31||a>=65&&a<=90?a+=32:a>=A&&a<=W&&(a+=O),r[n]=a}return String.fromCharCode.apply(null,r)}function $(e,r){
return r===Y(r)?e:function(e){for(var r=new Array(e.length),n=0;n<e.length;n++){var a=e.charCodeAt(n)
;a>=S&&a<=S+31?a-=32:a>=w&&a<=_&&(a-=O),r[n]=a}return String.fromCharCode.apply(null,r)}(e)}function K(e){
if(0===e.length)return"";var r=e.charCodeAt(0)
;return r>=S&&r<=S+31?String.fromCharCode(r-32)+e.slice(1):r>=w&&r<=_?String.fromCharCode(r-O)+e.slice(1):e}
function Q(e,r){return e?r.map(K):r}function Z(e){return e.replaceAll("ё","е").replaceAll("Ё","Е")}function ee(e,r){
return e.substring(0,e.length-r)}function re(e,r){return e.substring(e.length-r)}function ne(e){return ee(e,1)}
function ae(e){return te(e,1)}function te(e,r){var n=e.length-r;return n>=0?e.substring(n,n+1):""}function fe(e,r){
return 1===r.length&&e.includes(r)}function ce(e,r){return r.some(function(r){return e.endsWith(r)})}function ie(e){
return 1<<e}var ue=3651,se=function(){function e(r){u(this,e),r instanceof e?(this._txt=r._txt,this._lc=r._lc,
this._hash=r._hash,this._flags=r._flags):(r.pluraleTantum?this._flags=5:this._flags=1+f.indexOf(r.gender),
this._txt=r.text,this._lc=Y(r.text),this._hash=J(this._lc),this._flags|=8*(1&r.indeclinable),
this._flags|=16*(1&r.animate),this._flags|=32*(1&r.surname),this._flags|=64*(1&r.name),
this._flags|=128*(1&r.patronymic),
this._flags|=256*(1&r.transport),this._flags|=ie(16)*(2+le(this._lc,r.pluraleTantum,de(this),r.indeclinable,(1&r.surname)+((1&r.name)<<1)+((1&r.animate)<<2))))
}return d(e,[{key:"equals",value:function(r){return r instanceof e&&this._flags===r._flags&&this.lower()===r.lower()}},{
key:"text",value:function(){return this._txt}},{key:"lower",value:function(){return this._lc}},{key:"derive",
value:function(r){if(oe(r))throw new Error("A text is required.");var n=new e(this);n._txt=r,n._lc=Y(r),n._hash=J(n._lc)
;var a=(n._flags>>5&1)+((n._flags>>6&1)<<1)+((n._flags>>4&1)<<2)
;return n._flags=65535&n._flags|ie(16)*(2+le(n._lc,this.isPluraleTantum(),de(n),this.isIndeclinable(),a)),
Object.freeze(n)}},{key:"isPluraleTantum",value:function(){return 5==(7&this._flags)}},{key:"getGender",
value:function(){var e=de(this);if(e>=1&&e<=4)return f[e-1]}},{key:"isIndeclinable",value:function(){
return!!(8&this._flags)}},{key:"isAnimate",value:function(){
return!!(16&this._flags)||this.isASurname()||this.isAName()||this.isAPatronymic()}},{key:"isASurname",value:function(){
return!!(32&this._flags)}},{key:"isAName",value:function(){return!!(64&this._flags)}},{key:"isATransport",
value:function(){return!!(256&this._flags)}},{key:"isAPatronymic",value:function(){return!!(128&this._flags)}},{
key:"getDeclension",value:function(){return(this._flags>>16)-2}},{key:"getSchoolDeclension",value:function(){
var e=this.getDeclension();return 1===e?2:2===e?1:e}}],[{key:"create",value:function(e){if(e instanceof this)return e
;var r=he(e);if(r)throw new Error(r);return Object.freeze(new this(e))}},{key:"createOrNull",value:function(e){
return null===he(e)?Object.freeze(new this(e)):null}}])}();function de(e){return 7&e._flags}function be(e,r){
var n=new se(e);return n._txt=r,n._lc=Y(r),n._hash=J(n.lower()),Object.freeze(n)}var oe=function(e){
return"string"!=typeof e||0===e.length};function he(e){if(null==e)return"No parameters specified."
;if("object"!==v(e))return"A text is required."
;for(var r=0,n=["pluraleTantum","indeclinable","animate","surname","name","patronymic","transport"];r<n.length;r++){
var a=n[r];if(function(e){return null!=e&&"boolean"!=typeof e}(e[a]))return a+" must be boolean."}
if(oe(e.text))return"A text is required.";if(!e.pluraleTantum){if(null==e.gender)return"A grammatical gender required."
;if(!f.includes(e.gender))return"Bad grammatical gender."}return null}function le(e,r,n,a,t){if(r)return-2;if(a)return-1
;if(t){var f=!!(1&t),c=!!(2&t),i=ae(e),u="а"===i||"я"===i;if(c&&N(T,i)&&!u)return-1
;if(c&&"а"===i&&N(T,re(e,2)[0])&&!R(e,3613,!0))return-1;if((c||f)&&(1===n||4===n)){if(N(T,i)&&!u)return-1
;if(e.endsWith("ль")&&!R(e,3584,!0))return-1}if(f&&2===n&&("е"===i||"ё"===i||"э"===i||"и"===i))return-1}var s=ae(e)
;switch(n){case 1:return"а"===s||"я"===s?2:N(x,s)?-1:3;case 2:return"а"===s||"я"===s?2:"путь"===e?0:1;case 3:
return["дитя","полудитя"].includes(e)?0:"мя"===re(e,2)?3:1;case 4:return"а"===s||"я"===s?2:"и"===s?-1:1;default:return-2
}}var ve=Object.freeze({NO_DATA:-1,STEM:0,STEM_MORE:1,ENDING_MORE:2,ENDING:3}),Ee={S:0,s:1,b:1,e:2,E:3
},Se=function(e,r){return e>>2*(13-r)&3},pe=function(e,r){for(var n=0,a=(z[e]|z[e+1]<<8)-1;n<=a;){
var t=n+a>>1,f=e+2+4*t,c=(z[f]|z[f+1]<<8|z[f+2]<<16|z[f+3]<<24)>>>0;if(c<r)n=t+1;else{if(!(c>r))return!0;a=t-1}}return!1
};function ge(){var e=new Map,r=null,n=function(e){return F(z,5195,e)||null!==r&&r.has(e)},a=function(e,r,n){
return 4294967296*((511&e)<<8|255&r)+n},f=function(e){return e.lower().indexOf("ё")+1&255},c=function(r){
var n=r._hash,t=f(r),c=511&r._flags,i=e.get(a(c,t,n));return void 0!==i?i:e.get(a(31&c,t,n))};return{put:function(n,t){
var c="number"==typeof t?t:function(e){for(var r=e.split("-"),n=0,a=0;a<2;a++){var t=0===a?7:6,f=r[a]
;if("string"!=typeof f||f.length!==t)throw new Error("Bad settings format.");for(var c=0;c<t;c++){var i=Ee[f[c]]
;if(void 0===i)throw new Error("Bad settings format.");n|=i<<2*(12-7*a-c)}}return n}(t)
;if(c<0||c>67108863||c!==(0|c))throw new Error("Bad settings format.");var i=se.create(n)
;e.set(a(511&i._flags,f(i),i._hash),c),null===r&&(r=new Set),r.add(i._hash)},hasStressedEndingSingular:function(e,r){
if(n(e._hash)){var a=t(r);if(a>=1&&a<=7){var f=c(e);if(void 0!==f)return Se(f,a);if(2===de(e)){
if(pe(3795,e._hash))return 3*(236>>a&1);if(pe(4505,e._hash))return 3*(252>>a&1)}}}return-1},
hasStressedEndingPlural:function(e,r){if(n(e._hash)){var a=t(r);if(a>=1&&a<=6){var f=c(e);if(void 0!==f)return Se(f,a+7)
;if(2===de(e)&&(pe(3795,e._hash)||e.isAnimate()&&pe(4505,e._hash)))return 3}}return-1}}}function me(e){
var r=1&e.lower().includes("ё");return 4294967296*((65535&e._flags)<<1|r)+e._hash}function ye(e,r,n){this.preposition=e,
this.word=r,this.attributes=n}var Ae=Object.freeze({CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,WAY:16,
OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,RESOURCE:128,CONDITION:256,EXPOSURE:ie(9),MOTION:ie(10),EVENT:ie(11),
WITH_ADJECTIVE:ie(12),WITHOUT_ADJECTIVE:ie(13)}),We=Object.freeze({V:1,VO:2,NA:3});function we(e){return 1+(7&e)}
var _e=I("гжкхчшщ"),Oe=I("влмнстх"),Ce=I("клрс"),Ne=I("бвклмнрстх"),Ie=67,Te=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(J)),xe=new V
;Te.forEach(function(e){return xe.addInteger(e)});function ke(e,r){var n=ae(r);if(N(512|T,n)){if(N(T,te(r,2))){
var a=ee(e,2);return r.endsWith("ий")&&R(ee(r,2),81)?a+$("ь",a):a}if("й"!==n)return ne(e)}return e}
var je=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"];function Pe(e,r,n){
var a,t=e.text(),f=ae(r),c=C(f);return void 0===n&&(n=-1),(9748|T|1<<28)&c&&((512|T)&c?a=function(e,r,n){var a=te(r,2)
;return"ь"===a||"о"===n&&N(Oe,a)?ne(e):ke(e,r)}(t,r,f):"к"===f?a=function(e,r,n){
return e.length>=4&&ce(r,["рёк","нёк","лёк"])&&(-1===n||n>=2)?ee(e,2)+"ьк":r.endsWith("ёк")&&N(T,te(r,3))?ee(e,2)+"йк":void 0
}(t,r,n):"ь"===f?a=function(e,r,n){
return Te.has(e._hash)||R(n,120)?ee(r,3)+te(r,2):n.endsWith("ень")&&2===de(e)&&!ce(n,je)?ee(r,3)+"н":ne(r)
}(e,t,r):(["лёд","лед","лён"].includes(r)||"лев"===r&&e.isAnimate())&&(a=ee(t,2)+$("ь",te(t,2))+ae(t))),
a||(a=function(e,r,n){
return 0!==(Ce&n)&&R(r,120)&&!["новосел","новосёл"].includes(r)||0!==(Ne&n)&&(xe.hasInteger(e._hash)&&Te.has(e._hash)||e.isAnimate()&&r.endsWith("посол"))
}(e,r,c)?ee(t,2)+ae(t):t),a}function Me(e,r){var n=ne(e),a=ne(r.lower());if("а"===ae(a))return n
;if(ce(a,["зне","жне","гре","спе","мудре"])||re(ne(a),3).split("").every(function(e){return N(k,e)
})||r.isAName())return n;if("ле"===re(a,2)){var t=te(a,3);return N(T,t)||"л"===t?ne(n)+"ь":n}
return N(T,ae(a))&&"и"!==ae(a)?N(T,ae(ne(a)))?ee(e,2)+"й":ce(r.lower(),["месяц"])?n:ee(e,2):n}var Ue=["ушок"]
;function Le(e){
return!!(ce(e,["чек","шек"])&&e.length>=6)||(!!R(e,191)||!(!e.endsWith("ок")||e.length<4)&&(!!ce(e,Ue)||!R(e,273,!0)&&(!R(e,215)&&(!N(T,te(e,3))&&(N(T,te(e,4))||ce(ee(e,2),["ст","рт"]))))))
}function Re(e,r,n){switch(e){case 3:return[n(Z(r),!0)];case 2:return[n(Z(r),!0),n(r,!1)];case 1:
return[n(r,!1),n(Z(r),!0)];default:return[n(r,!1)]}}var De=1,ze=4,Ve={дочь:"дочерь",мать:"матерь"};function Fe(e,r,n){
var a=r.text(),t=r.lower();if(![De,ze].includes(n)&&Object.keys(Ve).includes(t))return Fe(e,be(r,Ve[t]),n);var f=Pe(r,t)
;if(function(e){return e.endsWith("полночь")||e.startsWith("пол")&&N(Be,ae(e))&&P(e)>=2}(t)&&(f="полу"+f.substring(3)),
"мя"===re(t,2))switch(n){case De:case ze:return a;case 2:case 3:case 6:case 7:return f+"ени";case 5:return f+"енем"
}else switch(n){case De:case ze:return a;case 2:case 3:case 6:case 7:return f+"и";case 5:
return ce(t,["вошь","рожь","церковь"])?a+"ю":f+"ью"}}var Be=I("иы");function qe(e,r,n){var a=r.text(),t=r.lower()
;if(t.endsWith("путь"))return 5===n?ne(a)+"ём":Fe(e,r,n);if(!t.endsWith("дитя"))return a;switch(n){case De:case ze:
return a;case 2:case 3:case 6:case 7:return a+"ти";case 5:return[a+"тей",a+"тею"]}}function Ge(e,r,n){
var a=r.text(),t=r.lower(),f=Pe(r,t),c=X(f),i=ne(a),u=ne(t),s=function(){return"я"===ae(t)},d=function(){
return t.endsWith("ая")&&!(2===P(t)||N(T,ae(c)))},b=function(){return t.endsWith("яя")&&!(2===P(t)||N(T,ae(c)))
},o=["жая","шая"],h=r.isASurname()&&!R(t,3636,!0)&&(1===de(r)||4===de(r))&&(t.endsWith("ова")||t.endsWith("ева")||t.endsWith("ёва")||t.endsWith("на")),l=(r.isAName()||R(t,3671,!0))&&t.endsWith("ая")&&!ce(t,o)
;switch(n){case De:return a;case 2:
return l?i+"и":b()||ce(t,o)?f+"ей":d()?f+"ой":h?i+"ой":t.endsWith("ничья")?i+"ей":s()||N(_e,ae(c))?i+"и":i+"ы";case 3:
return l?i+"е":b()||ce(t,o)?f+"ей":d()?f+"ой":h?i+"ой":r.isAName()&&R(t,ue,!0)?i+"е":"ия"===re(t,2)?i+"и":t.endsWith("ничья")?i+"ей":i+"е"
;case ze:return l?i+"ю":d()?f+"ую":b()?f+"юю":s()?i+"ю":i+"у";case 5:
return l?i+"ей":r.isAName()&&R(t,ue,!0)?i+"ёй":b()||ce(t,o)?f+"ею":d()?[f+"ой",f+"ою"]:s()||fe("жшчщц",ae(c))&&e.sd.hasStressedEndingSingular(r,n)<=0?"и"===ae(u)?i+"ей":[i+"ей",i+"ею"]:[i+"ой",i+"ою"]
;case 6:case 7:
return l?i+"е":b()||ce(t,o)?f+"ей":d()?f+"ой":h?i+"ой":r.isAName()&&R(t,ue,!0)?i+"е":"ия"===re(t,2)?i+"и":t.endsWith("ничья")?i+"ей":i+"е"
}}function He(e){return e.filter(function(r,n){return e.indexOf(r)===n})}function Je(e){
for(var r=5707,n=e/4294967296|0,a=(4294967295&e)>>>0,t=0,f=(z[r]|z[5708]<<8)-1;t<=f;){
var c=t+f>>1,i=5709+12*c,u=z[i]|z[i+1]<<8;if(u<n)t=c+1;else if(u>n)f=c-1;else{
var s=(z[i+2]|z[i+3]<<8|z[i+4]<<16|z[i+5]<<24)>>>0;if(s<a)t=c+1;else{if(!(s>a)){
var d=z[i+6]|z[i+7]<<8|z[i+8]<<16,b=z[i+9]|z[i+10]<<8|z[i+11]<<16;return b?[d,b]:[d]}f=c-1}}}}function Xe(e,r){
return"ый"===re(r,2)||(r.endsWith("кривой")||R(r,417))&&P(r)>=2}function Ye(e,r,n){
var a=r.text(),t=r.lower(),f=ae(t),c=e.sd.hasStressedEndingSingular(r,n),i=Pe(r,t,c),u=ne(a),s=Qe(t)
;s&&(i="полу"+i.substring(3),u="полу"+u.substring(3));var d=X(i),b=s&&t.endsWith("я")||er(t),o=R(t,379),h=function(){
return R(t,388)?ne(u)+$("ь",ae(u)):u
},l=r.isASurname()&&2===de(r)&&(t.endsWith("ок")||t.endsWith("ек"))&&!t.endsWith("енок")&&!t.endsWith("ёнок")&&!t.endsWith("инок"),v=r.isAName()&&"павел"===t,E=ne(ne(a))+ae(a),S=fe("чщ",ae(d)),p=function(){
return!r.isAnimate()&&F(z,3072,r._hash)&&R(t,2267,!0)};function g(e){
return p()?("й"===f?e.push(ne(a)+$("ю",ae(a))):"ь"===f?t.endsWith("ень")||t.endsWith("оть")?e.push(a.slice(0,-3)+a.slice(-2,-1)+$("ю",ae(a))):e.push(ne(a)+$("ю",ae(a))):e=e.concat(Re(c,i,function(e){
return e+$("у",ae(e))})),e):e}switch(n){case De:return a;case 2:if(v)return E+"а";switch(f){case"и":case"ы":
if(s)return $e(e,r,n,t);break;case"й":case"е":if(o&&r.isASurname()||Xe(0,t)||R(t,0))return i+"ого"
;if(R(t,67)||t.endsWith("ее"))return i+"его";case"ё":case"я":case"ь":if(o)return g([h()+"я"]);if(b&&!S)return g([i+"я"])
;break;case"ц":var m=[Me(a,r)+"ца"];return p()&&m.push(Me(a,r)+"цу"),m;case"к":if(l)return a+"а";if(Le(t)){
var y=[ne(u)+"ка"];return p()&&y.push(ne(u)+"ку"),y}break;case"о":if(ce(t,["шко"])&&2===de(r))return u+"и"}
return g(r.isASurname()||-1===d.indexOf("ё")?[i+"а"]:Re(c,i,function(e){return e+"а"}));case 3:if(v)return E+"у"
;switch(f){case"и":case"ы":if(s)return $e(e,r,n,t);break;case"й":case"е":
if(o&&r.isASurname()||Xe(0,t)||R(t,0))return i+"ому";if(R(t,67)||t.endsWith("ее"))return i+"ему";case"ё":case"я":
case"ь":if(o)return h()+"ю";if(b&&!S)return i+"ю";break;case"ц":return Me(a,r)+"цу";case"к":if(l)return a+"у"
;if(Le(t))return ne(u)+"ку"}return r.isASurname()||-1===d.indexOf("ё")?i+"у":Re(c,i,function(e){return e+"у"});case ze:
return l?a+"а":v?E+"а":3===de(r)||fe("иы",f)&&s?a:r.isAnimate()?Ye(e,r,2):a;case 5:if(v)return E+"ом";switch(f){case"и":
case"ы":if(s)return $e(e,r,n,t);break;case"й":case"е":case"ё":case"я":case"ь":
if(o&&r.isASurname()||R(t,29))return R(t,539)?i+"ым":i+"им"
;if(Xe(0,t))return"и"===te(t,2)||t.endsWith("хой")?i+"им":i+"ым";if(R(t,53))return i+"ым";if(R(t,67))return i+"им"
;if(o)return h()+"ем";if(t.endsWith("це"))return a+"м";break;case"ц":return Re(c,a,function(e,n){
return n?Me(e,r)+"цом":Me(e,r)+"цем"});case"к":if(l)return a+"ом";if(Le(t))return ne(u)+"ком";break;case"н":case"в":
if(r.isASurname()&&R(t,580))return a+"ым"}
return b||fe("жшчщ",ae(d))?(r.isAName()||r.isAPatronymic())&&t.endsWith("ч")&&!t.endsWith("вич")?i+"ом":Re(c,i,function(e,r){
return r?e+"ом":e+"ем"}):r.isASurname()||-1===d.indexOf("ё")?i+"ом":Re(c,i,function(e){return e+"ом"});case 7:
if("полпути"===t)return a;var A=Je(me(r));if(A)return He(A.map(function(e){return we(e)})).map(function(n){
return Ze(e,r,n)});case 6:if(v)return E+"е";switch(f){case"и":if("полпути"===t)return a;case"ы":if(s)return $e(e,r,n,t)
;break;case"й":case"е":case"ё":case"я":case"ь":if(o&&r.isASurname()||Xe(0,t)||R(t,0))return i+"ом"
;if(R(t,67)||t.endsWith("ее"))return i+"ем";if(ce(t,["воробей"])){var W=ne(u);return W+$("ье",ae(W))}
if(t.endsWith("ье")&&(R(Z(t),2211,!0)||R(Z(t),1763)))break;if(R(t,530))return u+"и"
;if("й"===f||"иё"===re(t,2))return h()+"е";break;case"ц":return Me(a,r)+"це";case"к":if(l)return a+"е"
;if(Le(t))return ne(u)+"ке"}return r.isASurname()||-1===d.indexOf("ё")?i+"е":Re(c,i,function(e){return e+"е"})}}
function $e(e,r,n,a){var t=function(){return"полминуты"!==a?"полу"+r.text().substring(3):r.text()}
;return"полпути"===a?qe(e,be(r,ne(t())+"ь"),n):a.endsWith("зни")||a.endsWith("сти")?Fe(e,be(r,ne(t())+"ь"),n):Ge(e,be(r,ne(t())+("ни"===re(a,2)?"я":"а")),n)
}var Ke=I("аиыья");function Qe(e){if(e.startsWith("пол")&&N(Ke,ae(e))&&"л"!==e[3]&&P(e)>=2){
var r=e.substring(3),n=function(e,r){for(var n=0;n<e.length;n++)if(r(e.charCodeAt(n)))return n;return-1}(r,function(e){
return e>=S&&e<S+32||e===g});return n>=0&&N(x,r[n])}return!1}function Ze(e,r,n){if(2===n){
var a=r.text(),t=r.lower(),f=Pe(r,t),c=ne(a),i=Qe(t)&&t.endsWith("я")||er(t)
;return"й"===ae(t)?Z(c)+"ю":i?Z(f)+"ю":Le(t)?Z(ne(c))+"ку":Z(f)+"у"}if(1===n)return Ye(e,r,6)}function er(e){
return"ь"===ae(e)&&!e.endsWith("господь")||fe("её",ae(e))&&!ce(e,["це","же"])}for(var rr=o(o(o({},2,{all:{
болгарин:["болгары"],господин:["господа"],дядя:["дяди","дядья"],зуб:["зубы","зубья"],клок:["клочья","клоки"],
князь:["князи","князья"],кол:["колы","колья"],месяц:["месяцы"],полдень:["полдни","полудни"],татарин:["татары"],
хозяин:["хозяева"],цветок:["цветки","цветы"],черт:["черти"],чёрт:["черти"],
электротрактор:["электротракторы","электротрактора"],"мини-трактор":["мини-трактора"]},animateOnly:{
авиаконструктор:["авиаконструктора","авиаконструкторы"],автоинспектор:["автоинспектора","автоинспекторы"],
"арт-директор":["арт-директора"],бесёнок:["бесенята"],"вице-директор":["вице-директора"],
госавтоинспектор:["госавтоинспектора","госавтоинспекторы"],госинспектор:["госинспектора"],
кондуктор:["кондуктора","кондукторы"],конструктор:["конструктора","конструкторы"],кум:["кумовья"],
корректор:["корректора","корректоры"],муж:["мужья","мужи"],охотинспектор:["охотинспектора"],
пристав:["пристава","приставы"],проспектор:["проспектора"],редактор:["редактора","редакторы"],
ректор:["ректора","ректоры"],санинструктор:["санинструктора","санинструкторы"],слесарь:["слесари","слесаря"],
сторож:["сторожа","сторожи"],вахтер:["вахтера","вахтёры"],фельдшер:["фельдшера","фельдшеры"],
"член-корреспондент":["член-корреспонденты","члены-корреспонденты"],цыган:["цыгане","цыганы"]}}),1,{all:{
гроздь:["грозди","гроздья"],курица:["курицы","куры"],стая:["стаи"],щека:["щёки"],береста:["берёсты"],верста:["вёрсты"],
десна:["дёсны"],жена:["жёны"],звезда:["звёзды"],кинозвезда:["кинозвёзды"],медсестра:["медсёстры"],метла:["мётлы"],
пчела:["пчёлы"],сестра:["сёстры"],слеза:["слёзы"]}}),3,{all:{брюхо:["брюхи"],колено:["колена","колени","коленья"],
древо:["древа","древеса"],ухо:["уши"],око:["очи"],дно:["донья"],чудо:["чудеса","чуда"],небо:["небеса"],
бревно:["брёвна"],ведро:["вёдра"],веретено:["веретёна"],весло:["вёсла"],гнездо:["гнёзда"],зерно:["зёрна"],
знамя:["знамёна"],колесо:["колёса"],облачко:["облачка"],озеро:["озёра"],полсотни:["полусотни"],ребро:["рёбра"],
ремесло:["ремёсла"],седло:["сёдла"],село:["сёла"]}
}),nr=new V,ar=0,tr=Object.values(rr);ar<tr.length;ar++)for(var fr=tr[ar],cr=0,ir=Object.values(fr);cr<ir.length;cr++)for(var ur=ir[cr],sr=0,dr=Object.keys(ur);sr<dr.length;sr++){
var br=dr[sr];nr.addInteger(J(br))}
var or=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),hr=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),lr=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"])
;function vr(e){return"барин"===e}var Er=De;function Sr(e,r,n,a,t){var f=function(){
return 1===a.replace(/[^её]/g,"").length?t((e=n,r=a,f=Math.max(r.lastIndexOf("е"),r.lastIndexOf("ё")),
c=$("ё",e.substring(f,f+1)),e.substring(0,f)+c+e.substring(f+1))):t(n);var e,r,f,c}
;switch(e.sd.hasStressedEndingPlural(r,Er)){case 1:return[f(),t(Z(n))];case 2:return[t(Z(n)),f()];case 3:return[t(Z(n))]
;case 0:return[f()];default:return[t(n)]}}function pr(e,r,n,a,t,f,c,i){var u=[],s=function(){
return(f.endsWith("евич")||f.endsWith("евна"))&&f.indexOf("ье")>=0};function d(){
var e=i,r=X(e).indexOf("ье"),n=$("и",e.substring(r,r+1));return e.substring(0,r)+n+e.substring(r+1)}
return N(_e,ae(t))||fe("яйь",ae(f))||ce(f,["сосед"])?s()?(u.push(d()+"и"),
u.push(i+"и")):u.push.apply(u,h(Re(c,i,function(e){return e+"и"
}))):"ц"===ae(f)?u.push(Me(n,r)+"цы"):s()?(u.push(d()+"ы"),u.push(i+"ы")):u.push.apply(u,h(Re(c,i,function(e){
return e+"ы"}))),u}function gr(e,r){var n=r.text(),a=r.lower(),t=e.sd.hasStressedEndingPlural(r,Er),f=Pe(r,a,t),c=X(f)
;if(a.endsWith("яя"))return[ee(n,2)+"ие"];var i=("й"===ae(a)||N(T,ae(a)))&&N(T,ae(ne(a)))?ne(n):f,u=function(e,r){
if(nr.hasInteger(e._hash)){var n=de(e),a=e.isAnimate(),t=rr[n];if(t){var f=t.animateOnly
;if(a&&f&&f.hasOwnProperty(r))return f[r].slice();var c=t.all;return c&&c.hasOwnProperty(r)?c[r].slice():void 0}}}(r,a)
;if(u)return u;var s=de(r),d=r.getDeclension()
;return-1===d?[n]:0===d?"путь"===a?["пути"]:a.endsWith("дитя")?[ee(n,3)+"ети"]:[n]:1===d?function(e,r,n,a,t,f,c,i,u){
var s=[],d="ь"===ae(f)?t:"к"===ae(f)?ne(t)+"чь":"г"===ae(f)?ne(t)+"зь":"й"===ae(a)?ne(n):ce(a,["рь","ль"])?t:t+"ь"
;if(R(a,1298,!0))return s.push(d+"я"),He(s);if(2===u){var b=function(e){
return"сын"===e?"сын":"человек"===e?"человек":null}(a);if("сын"===b)return s.push("сыновья"),
s.push.apply(s,h(pr(0,r,n,0,f,a,c,i))),He(s);if("человек"===b)return s.push("люди"),
s.push.apply(s,h(pr(0,r,n,0,f,a,c,i))),He(s);if(function(e,r){return!!R(e,1453,!0)||!("соболь"!==e||!r.isAnimate())
}(a,r))return s.push.apply(s,h(pr(0,r,n,0,f,a,c,i))),s.push(d+"я"),He(s);if(function(e){return R(e,1502,!0)
}(a))return s.push(d+"я"),He(s);var o=function(e){return or.has(e)?1:hr.has(e)?3:lr.has(e)?4:0}(a),l=function(e,r){
var n=r.isAnimate();return!n&&R(e,1378)||n&&R(e,1439)}(a,r)
;return 0!==o||l?(4===o&&s.push.apply(s,h(pr(0,r,n,0,f,a,c,i))),er(a)?s.push.apply(s,h(Sr(e,r,t,f,function(e){
return e+"я"}))):c>0?s.push(Z(t)+"а"):s.push(t+"а"),3===o&&s.push.apply(s,h(pr(0,r,n,0,f,a,c,i))),
He(s)):r.isAnimate()&&(a.endsWith("анин")||a.endsWith("янин"))&&!r.isAName()||function(e){return"боярин"===e
}(a)||vr(a)?(s.push(ee(n,2)+"е"),vr(a)&&s.push(ee(n,2)+"ы"),He(s)):function(e){return"цыган"===e}(a)?(s.push(n+"е"),
He(s)):function(e){return"щенок"===e}(a)?(s.push(ee(n,2)+"ки"),s.push(ee(n,2)+"ята"),He(s)):function(e){
return!(!e.endsWith("ребёнок")&&!e.endsWith("ребенок")||e.endsWith("жеребёнок")||e.endsWith("жеребенок")||e.endsWith("ястребёнок")||e.endsWith("ястребенок"))
}(a)?(s.push(ee(n,7)+"дети"),He(s)):function(e,r){return(e.endsWith("ёнок")||e.endsWith("енок"))&&r.isAnimate()
}(a,r)?(s.push(ee(n,4)+"ята"),He(s)):a.endsWith("ёночек")&&r.isAnimate()?(s.push(ee(n,6)+"ятки"),He(s)):function(e,r){
return e.endsWith("онок")&&fe("жшч",te(e,5))&&r.isAnimate()}(a,r)?(s.push(ee(n,4)+"ата"),
He(s)):Le(a)?(s.push(ee(n,2)+"ки"),He(s)):R(a,Ie)?(R(ee(a,2),81)?s.push(ee(n,2)+"ьи"):s.push(ne(n)+"е"),
He(s)):Xe(0,a)?(a.endsWith("ый")||a.endsWith("ий")?s.push(ne(n)+"е"):a.endsWith("ой")&&!ce(a,["хой","ской"])?s.push(ee(n,2)+"ые"):s.push(ee(n,2)+"ие"),
He(s)):a.endsWith("его")?(s.push(ee(n,3)+"ие"),He(s)):function(e){return R(e,1722,!0)}(a)?(s.push(ee(n,2)+"ьи"),
He(s)):(s.push.apply(s,h(pr(0,r,n,0,f,a,c,i))),He(s))}if(3===u){if(function(e){
return ce(e,["ко","чо"])&&!ce(e,["войско","облако"])}(a))return s.push(ne(n)+"и"),He(s);if(function(e){
return e.endsWith("имое")}(a))return s.push(t+"ые"),He(s);if(function(e){return e.endsWith("ее")
}(a))return s.push(t+"ие"),He(s);if(a.endsWith("ое"))return!function(e){return ce(e,["г","к","ж","ш","х"])
}(f)?s.push(t+"ые"):s.push(t+"ие"),He(s);if(function(e){return ce(e,["ие","иё"])}(a))return s.push(ee(n,2)+"ия"),He(s)
;if(function(e){return ce(e,["ье","ьё"])}(a)){var v=ee(n,2);return"е"!==ae(a)||function(e){return R(e,1552,!0)
}(a)||s.push(v+"ия"),s.push(v+"ья"),He(s)}return function(e){return R(e,1532)}(a)?(s.push(t+"ья"),He(s)):function(e){
return ce(e,["ле","ре"])}(a)?(s.push(t+"я"),He(s)):function(e,r){return e.endsWith("судно")&&r.isATransport()
}(a,r)?(s.push(ee(n,2)+"а"),He(s)):(s.push.apply(s,h(Sr(e,r,t,f,function(e){return e+"а"}))),function(e){
return e.endsWith("щупальце")}(a)&&s.push.apply(s,h(pr(0,r,n,0,f,a,c,i))),He(s))}return s.push(t+"и"),He(s)
}(e,r,n,a,f,c,t,i,s):2===d?function(e,r,n,a,t,f,c,i){var u=[];if(function(e){return"заря"===e}(a))return u.push("зори"),
He(u);if(function(e){return e.endsWith("ая")&&!e.endsWith("свая")
}(a))return fe("жхчшщ",ae(f))||ce(f,["вк","гк","ск","цк","ньк"])?u.push(t+"ие"):u.push(t+"ые"),He(u)
;return u.push.apply(u,h(pr(0,r,n,0,f,a,c,i))),He(u)}(0,r,n,a,f,c,t,i):3===d?function(e,r,n,a,t,f,c,i,u){var s=[]
;if("мя"===re(a,2))return s.push(t+"ена"),He(s);if(Object.keys(Ve).includes(a))return s.push(ne(Ve[a])+"и"),He(s)
;if(1===u)return s.push(i+"и"),He(s);"и"===ae(i)?s.push(i+"я"):s.push(i+"а");return He(s)}(0,0,0,a,f,0,0,i,s):[n]}
var mr=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],yr=new Set(["бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"]),Ar=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),Wr=new Set(["гектары","рельсы"]),wr=new Set(["абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"])
;function _r(e){return mr.includes(e)}
var Or=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],Cr={2:0,3:1,4:2,5:3,6:4,7:4
},Nr=[["ям","ам"],["ями","ами"],["ях","ах"]],Ir={3:0,5:1,6:2,7:2
},Tr=["жки","шки","чки","ножны"],xr=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],kr=["сестры","сёстры","серьги"],jr=["льц","сьм","деньг","ьк","йк","дьб","рьм"],Pr=["зять","деверь"],Mr=I("иы")
;function Ur(e,r,n,a){var t=X(a),f=ae(t),c=C(f);if(n===De||4===n&&!r.isAnimate())return a;if(Mr&c)if(2===n||4===n){
if(t.endsWith("овичи")||t.endsWith("евичи"))return ne(a)+"ей"
;if((t.endsWith("вны")||t.endsWith("полусотни"))&&"овны"!==t)return ee(a,2)+"ен";if("княжны"===t)return ee(a,2)+"он"
}else if(5===n){if((t.endsWith("дети")||t.endsWith("люди"))&&!t.endsWith("нелюди"))return ne(a)+"ьми"
;if(t.endsWith("вери")||t.endsWith("дочери"))return[ne(a)+"ями",ne(a)+"ьми"]}
var i=de(r),u=t.endsWith("цы")?ne(a):ke(a,t),s=t.endsWith("ы")&&R(t.slice(0,-1),580)&&(r.isASurname()||4===i)&&!R(t,630),d=Or[Cr[n]]
;if(s||t.endsWith("ничьи"))return a+d[0];if(t.endsWith("ые"))return ee(a,2)+d[1]
;if(t.endsWith("ие")||t.endsWith("ьи")&&R(ee(t,2),81))return u+d[2];if(n>2&&4!==n){var b=Nr[Ir[n]]
;return R(t,591)?ne(a)+b[0]:e.sd.hasStressedEndingPlural(r,n)>0?Z(u)+b[1]:u+b[1]}var o=r.getDeclension(),h=function(){
var f=X(u);if(ce(f,xr)&&!t.endsWith("сумерки")||"зл"===f||ce(t,Tr)&&e.sd.hasStressedEndingPlural(r,n)>0){var c=ae(u)
;return ne(u)+$("о",c)+c}if(R(t,1243)&&!t.endsWith("недра")||ce(t,Tr)){var i=te(a,2);return ee(a,2)+$("е",i)+i}
if(ce(t,kr)){var s=te(a,2);return("ь"===te(t,3)?Z(ee(a,3)):Z(ee(a,2)))+$("ё",s)+s}if(ce(f,jr)){var d=ae(u)
;return ee(u,2)+$("е",d)+d}return t.endsWith("сла")||t.endsWith("слы")?ne(u)+"ел":u};if([3,0].includes(o)){
if(t.endsWith("и"))return ne(a)+"ей";if(function(e){return"гроздья"===e}(t))return ne(a)+"ев"}var l=te(t,3);if(1!==i){
if(function(e){return R(e,741,!0)||yr.has(e)}(t))return ne(a)+"ов";if(function(e){return Ar.has(e)
}(t)&&!r.isAName())return[h(),ne(a)+"ов"];if(function(e){return Wr.has(e)}(t))return[ne(a)+"ов",h()]
;if(4===i&&!_r(t)&&!fe("жшч",l)||function(e){return R(e,630,!0)||wr.has(e)
}(t)||r.isAName()&&2===i&&r.lower().endsWith("а")||"барин"===r.lower())return h();switch(f){case"и":case"я":
if(R(t,994)||"щи"===t||_r(t)||r.lower().endsWith("ь")&&!ce(r.lower(),Pr))return("ь"===ae(ne(t))?ee(a,2):ne(a))+"ей"
;if("и"===f)return function(e){return e.endsWith("ульи")
}(t)?ne(a)+"ев":t.endsWith("ьи")?2===i?ne(a)+"ёв":ee(a,2)+"ей":function(e){
return["ча","кле","холу","ху"].includes(e.slice(0,-1))}(t)?ne(a)+"ёв":t.endsWith("ищи")?h():function(e){
return e.endsWith("мессии")
}(t)?ne(a)+"й":N(T,te(t,2))?ne(a)+"ев":!R(t,1199)||2===i&&!R(Z(t),1146)||R(r.lower(),1228)?ne(a)+"ов":h()
;if(R(t,1040))return ne(a)+"ев";if(function(e){return ce(e,["зятья","кумовья","деверья","края","острия"])
}(t))return ne(a)+"ёв";if(function(e){return ce(e,["ья","ия"])
}(t))return 2===i||"ружья"===t||"фоторужья"===t?ee(a,2)+"ей":ee(a,2)+"ий";break;case"а":var v=function(e){
return e.endsWith("семена")?"семена":e.endsWith("стремена")?"стремена":null}(t);return v?ee(a,3)+"ян":function(e){
return!e.endsWith("мена")||e.endsWith("семена")||e.endsWith("стремена")?null:"мена"
}(t)?ee(a,3)+"ён":r.lower().endsWith("яйцо")?$("яиц",ne(a)):t.endsWith("нца")?[h(),ne(a)+"ев"]:R(t,741)?ne(a)+"ов":h()
;case"ы":return function(e){
return e.endsWith("ницы")||e.endsWith("лицы")||e.endsWith("пицы")||e.endsWith("бицы")?e.slice(-3):null
}(t)?ne(a):t.endsWith("цы")?ne(a)+"ев":ne(a)+"ов";default:if(function(e){return e.endsWith("не")}(t))return h()}}
if(function(e){return e.endsWith("йки")}(t))return ee(a,3)+"ек";if(t.endsWith("ки")){if("ь"===l){var E=ae(ne(a))
;return ee(a,3)+$("е",E)+E}if(fe("жшч",l))return h();if(N(k,l))return ee(a,2)+"ок"}if(_r(t))return ne(a)+"ей"
;if(function(e){return ce(e,["аи","ои","еи","эи","уи"])}(t))return ne(a)+"й";if(function(e){return"свечи"===e
}(t))return[ne(a),ne(a)+"ей"];if(function(e){return"пригоршни"===e}(t))return[ne(a)+"ей",ee(a,2)+"ен"];if(function(e){
return"тихони"===e}(t))return[ee(a,2)+"нь",ne(a)+"ей"];if(function(e){return ce(e,["ьи","ии"])
}(t))return e.sd.hasStressedEndingSingular(r,n)>0?ee(a,2)+"ей":ee(a,2)+"ий";if(function(e){
return e.endsWith("ни")&&N(k,te(e,3))}(t))return function(e){return["барышни","боярышни","деревни"].includes(e)
}(t)?ee(a,2)+"ень":function(e){return e.endsWith("кухни")}(t)?ee(a,2)+"онь":function(e){return"сотни"===e
}(t)?[ee(a,2),ee(a,2)+"ен"]:ee(a,2)+"ен";if(X(u).endsWith("ийк"))return ee(u,2)+"ек"
;if(u.length===t.length-1&&R(t,591)){var g=te(u,2).charCodeAt(0)
;if(g!==S+9&&g!==S+28&&g!==p+9&&g!==p+28||r.isAnimate())return R(t,557)?ne(u)+"ель":u+"ь";var m=ae(u)
;return ee(u,2)+$("е",m)+m}return h()}var Lr=function(){return d(function e(){u(this,e),o(this,"sd",function(){
var e,r=ge();function n(n,a){var t,f=b(a.split(","));try{for(f.s();!(t=f.n()).done;){var c=t.value;e.text=c,r.put(e,n)}
}catch(e){f.e(e)}finally{f.f()}}return e={pluraleTantum:!0},n("SSSSSSS-SSSSSS","ножны"),e={gender:c.MASCULINE},
n("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),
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
n("EEEEEEE-EEEEEE","левша"),r}())},[{key:"decline",value:function(e,r,n){
var a=se.create(e),t=n?X(n.charAt(0))!==n.charAt(0):a.lower().charCodeAt(0)!==a.text().charCodeAt(0),f=Rr(this,a,r,n)
;return void 0===f[0]?f:Q(t,f)}},{key:"pluralize",value:function(e){var r=se.create(e)
;return r.isPluraleTantum()?[r.text()]:Q(r.lower().charCodeAt(0)!==r.text().charCodeAt(0),gr(this,r))}},{
key:"getLocativeForms",value:function(e){var r=this,n=se.create(e),a=n.getDeclension();if(a>=0&&a<=3){var t=Je(me(n))
;if(t instanceof Array)return t.map(function(e){return new ye(function(e){switch(1+(e>>3&7)){case We.V:return"в"
;case We.VO:return"во";case We.NA:return"на"}}(e),function(e,r,n,a){switch(r){case 0:return qe(e,n,6);case 1:
return Ze(e,n,a);case 2:return Ge(e,n,6);case 3:return Fe(e,n,6)}}(r,a,n,we(e)),e>>6)})}return[]}}])}()
;function Rr(e,r,n,a){var t=Dr(e,r,n,a);return t instanceof Array?t:[t]}function Dr(e,r,n,a){var f=r.text(),c=t(n)
;if(!a&&r.isASurname()&&r.lower().includes("-"))return r.text().split("-").map(function(n){
if(""===n||R(n.toLowerCase(),3684,!0))return n;var a=Dr(e,r.derive(n),c,void 0);return Array.isArray(a)?a[0]:a
}).join("-");var i=r.getDeclension();if(r.isIndeclinable())return f;if(r.isPluraleTantum())return Ur(e,r,c,f)
;if(a)return Ur(e,r,c,a);switch(i){case-1:return f;case 0:return qe(e,r,c);case 1:return Ye(e,r,c);case 2:
return Ge(e,r,c);case 3:return Fe(e,r,c)}}e.CASES=r,e.Case=n,e.Engine=Lr,e.Gender=c,e.Lemma=se,e.LocativeForm=ye,
e.LocativeFormAttribute=Ae,e.Stress=ve,e.createLemma=function(e){return se.create(e)},e.createLemmaOrNull=function(e){
return se.createOrNull(e)}});
//# sourceMappingURL=RussianNouns.umd.js.map
