/*!
  RussianNounsJS v3.0.0-beta.0-SNAPSHOT
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
!function(e,n){
"object"==typeof exports&&"undefined"!=typeof module?n(exports):"function"==typeof define&&define.amd?define(["exports"],n):n((e="undefined"!=typeof globalThis?globalThis:e||self).RussianNouns={})
}(this,function(e){"use strict"
;var n=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),r=Object.freeze({
NOMINATIVE:n[0],GENITIVE:n[1],DATIVE:n[2],ACCUSATIVE:n[3],INSTRUMENTAL:n[4],PREPOSITIONAL:n[5],LOCATIVE:n[6]
}),t=Object.fromEntries(n.map(function(e,n){return[e,n+1]}));function i(e){return"number"==typeof e?e:t[e]}
var u=Object.freeze(["женский","мужской","средний","общий"]),a=Object.freeze({FEMININE:u[0],MASCULINE:u[1],NEUTER:u[2],
COMMON:u[3]});function s(e,n){(null==n||n>e.length)&&(n=e.length);for(var r=0,t=Array(n);r<n;r++)t[r]=e[r];return t}
function f(e,n){if(!(e instanceof n))throw new TypeError("Cannot call a class as a function")}function c(e,n){
for(var r=0;r<n.length;r++){var t=n[r];t.enumerable=t.enumerable||!1,t.configurable=!0,"value"in t&&(t.writable=!0),
Object.defineProperty(e,E(t.key),t)}}function o(e,n,r){return n&&c(e.prototype,n),r&&c(e,r),
Object.defineProperty(e,"prototype",{writable:!1}),e}function h(e,n){
var r="undefined"!=typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(!r){if(Array.isArray(e)||(r=S(e))||n){r&&(e=r)
;var t=0,i=function(){};return{s:i,n:function(){return t>=e.length?{done:!0}:{done:!1,value:e[t++]}},e:function(e){
throw e},f:i}}
throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
}var u,a=!0,s=!1;return{s:function(){r=r.call(e)},n:function(){var e=r.next();return a=e.done,e},e:function(e){s=!0,u=e
},f:function(){try{a||null==r.return||r.return()}finally{if(s)throw u}}}}function l(e,n,r){
return(n=E(n))in e?Object.defineProperty(e,n,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[n]=r,e}
function d(e){return function(e){if(Array.isArray(e))return s(e)}(e)||function(e){
if("undefined"!=typeof Symbol&&null!=e[Symbol.iterator]||null!=e["@@iterator"])return Array.from(e)
}(e)||S(e)||function(){
throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
}()}function E(e){var n=function(e,n){if("object"!=typeof e||!e)return e;var r=e[Symbol.toPrimitive];if(void 0!==r){
var t=r.call(e,n);if("object"!=typeof t)return t;throw new TypeError("@@toPrimitive must return a primitive value.")}
return String(e)}(e,"string");return"symbol"==typeof n?n:n+""}function v(e){
return v="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){
return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},v(e)}
function S(e,n){if(e){if("string"==typeof e)return s(e,n);var r={}.toString.call(e).slice(8,-1)
;return"Object"===r&&e.constructor&&(r=e.constructor.name),
"Map"===r||"Set"===r?Array.from(e):"Arguments"===r||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?s(e,n):void 0}}
function p(e){var n,r=new Set,t=0,i=h(e);try{for(i.s();!(n=i.n()).done;){t+=n.value,r.add(t)}}catch(e){i.e(e)}finally{
i.f()}return r}function g(e){return 1<<e}function m(e,n,r){this.preposition=e,this.word=n,this.attributes=r}
var y=Object.freeze({CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,
RESOURCE:128,CONDITION:256,EXPOSURE:g(9),MOTION:g(10),EVENT:g(11),WITH_ADJECTIVE:g(12),WITHOUT_ADJECTIVE:g(13)
}),b=Object.freeze({V:1,VO:2,NA:3});function A(e,n,r){return r<<6|(e-1&7)<<3|n-1&7}function W(e){return 1+(7&e)}
var w="а".charCodeAt(0),_="А".charCodeAt(0),C="ё".charCodeAt(0),O="Ё".charCodeAt(0),I=1025===O,N=I?1024:O,x=I?1039:O,T=I?1104:C,k=I?1119:C,j=T-N
;function M(e){var n=e.charCodeAt(0),r=n-w;return n===C?32:r===(31&r)?1<<r:0}function P(e,n){return 0!==(e&M(n))}
function U(e){for(var n=0,r=0;r<e.length;r++)n|=M(e[r]);return n}var L=U("аеиоуыэюя"),V=67108863&~L,z=512^V
;function R(e){return P(L,e)}function D(e){return e.split("").filter(R).length}function F(e){
for(var n=5381,r=e.length,t=0;t<r;t++)n=33*n+e.charCodeAt(t)|0;return n>>>0}function q(e){
var n=e.replaceAll("ё","е"),r=n.length%2,t=1,i=5381;function u(){i=(33*i+(255&r))%4294967296,r>>=8,t-=8}var a,s=h(n)
;try{for(s.s();!(a=s.n()).done;){
var f=a.value,c=f.charCodeAt(0)>=w&&f.charCodeAt(0)<w+32?f.charCodeAt(0)-w&31:f.charCodeAt(0)-1040&31;r|=c<<t,
(t+=5)>=8&&u()}}catch(e){s.e(e)}finally{s.f()}t>0&&u();var o=n.charCodeAt(0)%2;return 2*(2147483647&i)+o}function B(e){
for(var n=0;n<e.length;n++){var r=e.charCodeAt(n);if(r>=_&&r<=_+31||r>=N&&r<=x)break;if(n===e.length-1)return e}
for(var t=new Array(e.length),i=0;i<e.length;i++){var u=e.charCodeAt(i);u>=_&&u<=_+31?u+=32:u>=N&&u<=x&&(u+=j),t[i]=u}
return String.fromCharCode.apply(null,t)}function G(e){if(I)return e.toLowerCase()
;for(var n=new Array(e.length),r=0;r<e.length;r++){var t=e.charCodeAt(r)
;t>=_&&t<=_+31||t>=65&&t<=90?t+=32:t>=N&&t<=x&&(t+=j),n[r]=t}return String.fromCharCode.apply(null,n)}function H(e,n){
return n===G(n)?e:function(e){for(var n=new Array(e.length),r=0;r<e.length;r++){var t=e.charCodeAt(r)
;t>=w&&t<=w+31?t-=32:t>=T&&t<=k&&(t-=j),n[r]=t}return String.fromCharCode.apply(null,n)}(e)}function J(e){
if(0===e.length)return"";var n=e.charCodeAt(0)
;return n>=w&&n<=w+31?String.fromCharCode(n-32)+e.slice(1):n>=T&&n<=k?String.fromCharCode(n-j)+e.slice(1):e}
function X(e,n){return e?n.map(J):n}function Y(e){return e.replaceAll("ё","е").replaceAll("Ё","Е")}function $(e,n){
return e.substring(0,e.length-n)}function K(e,n){return e.substring(e.length-n)}function Q(e){return $(e,1)}
function Z(e){return ee(e,1)}function ee(e,n){var r=e.length-n;return r>=0?e.substring(r,r+1):""}function ne(e,n){
return 1===n.length&&e.includes(n)}function re(e,n){return n.some(function(n){return e.endsWith(n)})}
var te=new Set(["агидель","гизель","жизель","нинель","рахиль","рашель"]),ie=new Set(["айхуа","арменуа","клаудиа"]),ue=new Set(["бова","кучерна"]),ae=new Set(["алия","асия","галия","зульфия","гульфия","альфия"]),se=new Set(["шенгелая"]),fe=new Set(["абдул","абдоль","аль","бен","белиц","бонч","вар","ван","гасан","корвин","кристо","книппер","мелик","монте","призван","спасо","шолом","тер","сухово","фон","дюссар","дюмон"]),ce=function(){
function e(n){f(this,e),n instanceof e?(this._txt=n._txt,this._lc=n._lc,this._hash=n._hash,
this._flags=n._flags):(n.pluraleTantum?this._flags=5:this._flags=1+u.indexOf(n.gender),this._txt=n.text,
this._lc=G(n.text),this._hash=q(this._lc),this._flags|=8*(1&n.indeclinable),this._flags|=16*(1&n.animate),
this._flags|=32*(1&n.surname),this._flags|=64*(1&n.name),this._flags|=128*(1&n.patronymic),
this._flags|=256*(1&n.transport),
this._flags|=g(16)*(2+Ee(this._lc,n.pluraleTantum,oe(this),n.indeclinable,(1&n.surname)+((1&n.name)<<1)+((1&n.animate)<<2))))
}return o(e,[{key:"equals",value:function(n){return n instanceof e&&this._flags===n._flags&&this.lower()===n.lower()}},{
key:"text",value:function(){return this._txt}},{key:"lower",value:function(){return this._lc}},{key:"derive",
value:function(n){if(le(n))throw new Error("A text is required.");var r=new e(this);r._txt=n,r._lc=G(n),r._hash=q(r._lc)
;var t=(r._flags>>5&1)+((r._flags>>6&1)<<1)+((r._flags>>4&1)<<2)
;return r._flags=65535&r._flags|g(16)*(2+Ee(r._lc,this.isPluraleTantum(),oe(r),this.isIndeclinable(),t)),
Object.freeze(r)}},{key:"isPluraleTantum",value:function(){return 5==(7&this._flags)}},{key:"getGender",
value:function(){var e=oe(this);if(e>=1&&e<=4)return u[e-1]}},{key:"isIndeclinable",value:function(){
return!!(8&this._flags)}},{key:"isAnimate",value:function(){
return!!(16&this._flags)||this.isASurname()||this.isAName()||this.isAPatronymic()}},{key:"isASurname",value:function(){
return!!(32&this._flags)}},{key:"isAName",value:function(){return!!(64&this._flags)}},{key:"isATransport",
value:function(){return!!(256&this._flags)}},{key:"isAPatronymic",value:function(){return!!(128&this._flags)}},{
key:"getDeclension",value:function(){return(this._flags>>16)-2}},{key:"getSchoolDeclension",value:function(){
var e=this.getDeclension();return 1===e?2:2===e?1:e}}],[{key:"create",value:function(e){if(e instanceof this)return e
;var n=de(e);if(n)throw new Error(n);return Object.freeze(new this(e))}},{key:"createOrNull",value:function(e){
return null===de(e)?Object.freeze(new this(e)):null}}])}();function oe(e){return 7&e._flags}function he(e,n){
var r=new ce(e);return r._txt=n,r._lc=G(n),r._hash=q(r.lower()),Object.freeze(r)}var le=function(e){
return"string"!=typeof e||0===e.length};function de(e){if(null==e)return"No parameters specified."
;if("object"!==v(e))return"A text is required."
;for(var n=0,r=["pluraleTantum","indeclinable","animate","surname","name","patronymic","transport"];n<r.length;n++){
var t=r[n];if(function(e){return null!=e&&"boolean"!=typeof e}(e[t]))return t+" must be boolean."}
if(le(e.text))return"A text is required.";if(!e.pluraleTantum){if(null==e.gender)return"A grammatical gender required."
;if(!u.includes(e.gender))return"Bad grammatical gender."}return null}function Ee(e,n,r,t,i){if(n)return-2;if(t)return-1
;if(i){var u=!!(1&i),a=!!(2&i),s=Z(e),f="а"===s||"я"===s;if(a&&P(L,s)&&!f)return-1
;if(a&&"а"===s&&P(L,K(e,2)[0])&&!ie.has(e))return-1;if((a||u)&&(1===r||4===r)){if(P(L,s)&&!f)return-1
;if(e.endsWith("ль")&&!te.has(e))return-1}if(u&&2===r&&("е"===s||"ё"===s||"э"===s||"и"===s))return-1}var c=Z(e)
;switch(r){case 1:return"а"===c||"я"===c?2:P(V,c)?-1:3;case 2:return"а"===c||"я"===c?2:"путь"===e?0:1;case 3:
return["дитя","полудитя"].includes(e)?0:"мя"===K(e,2)?3:1;case 4:return"а"===c||"я"===c?2:"и"===c?-1:1;default:return-2}
}
var ve=p([11720389,548,1024,1479,2622,2867,1222,2642,264,1328,137,123,397,65542229,212447047,31729170,8094836,1056,21701789,35520559,40358,21819,28248,119786,63892,31809,7356,74383,72369,5945,28902,90120738,21187517,91925642,3054826,1600765,65934,30948851,5569212,4205640,5412804,6787095,9749916,3940084,1511466,1303038,16090470,1376628,49919694,3827522,37915959,14032615,28701924,224587434,637275762,51079457,391103676,24108070,158999424,232633267,6058815,66599250,692781441,816204112,55209380,72754,90006,80058,45564,67845,42548,27193,21401,139393,750335,170896,4424,1566,6264,154969,17292,17229,175112,83011,117872,4183,13065,108972,108088,343663,66210,334,17090,380271,283272,59007,35796,230801,1067156,19992,157124,12433,252644,2626,23776,630482,531296,304718,90891,726,23116,47653,30493,167310,50156,123071,477118,241821,55660,908992,534269,205157,11218,2490,660,66391,46856,847526,68710,8450,36630,15642,109864,41716,354482,79820,51876,97325,5506,46436,191803,3957,40876,126323,2347821,338490,73216,475569,87602,29642,4220,10760,16896,50156,17424,35178,167244,126786,33643,30488,65045,35961,51453,55660,4,152461,138332,1958,34200,3709,61381,17424,30158,80591,11218,44099,260487]),Se=p([11720389,548,1024,1060,4,5904,1848,4404,330555234,4691346,3365076,1045362,7414584,960432,10564312,253286,16178203,4357,4355,11350,31120,5248,40591,62367,54057,50487,13069,3664,39764,10263,3002,5810,8844,24551,4091,56761,21785,30553,55147139,15960625,1933097,12258067,16302047,54210486,45688435,1659767,4813249,33577763,2501798,10056946,672528,14209351,2012340,1655412,4652736,62568,148698,21186,71129124,260014161,108045611,1007583269,2026464,22799532,750068913,1499532,1285428194,74598,22348,6599,132273,309821,156816,397448,179394,148036,100257,21779,11218,36631,345954,50442,104394,2724,112115,30690,10552,31377,11286,7168,14612,51480,116537,192258,163145,65604,97951,1363157,212810,431243,2622,425588,275284,150351,570568,244701,16659,26136,130134,11040,159389,728373,3476,726,1290392,224730,189158,11218,2490,10750,21608,143747,65974,664563,84036,16283,17424,5758,45080,33066,1782,90658,37101,56107,233163,14216,5518,179264,2525,146957,111342,80594,2309,4217,25432,26905,29980,518951,1458289,523705,4202,477865,149368,126310,47828,212678,22744,269176,179119,4399,35997,69696,41777,41,127336,4202,73153,46372,114255,126869,23630,11218]),pe=function(){
function e(){f(this,e),this._filter=new Uint8ClampedArray(512)}return o(e,[{key:"addInteger",value:function(e){
this._filter[ye(ge(e))]|=be(ge(e)),this._filter[ye(me(e))]|=be(me(e))}},{key:"hasInteger",value:function(e){
return!!(this._filter[ye(ge(e))]&be(ge(e)))&&!!(this._filter[ye(me(e))]&be(me(e)))}},{key:"clone",value:function(){
var n=new e;return n._filter=Uint8ClampedArray.from(this._filter),n}}])}();function ge(e){return 4095&e}function me(e){
return 4095&(e>>>12^e>>>24)}function ye(e){return e>>>3}function be(e){return 1<<7-(7&e)}var Ae,We=(Ae=new pe,
ve.forEach(function(e){return Ae.addInteger(e)}),Se.forEach(function(e){return Ae.addInteger(e)}),Object.freeze(Ae))
;function we(){var e,n,r,t,u,s,f,c=(n=new Map,r=We.clone(),t=function(e,n,r){return 4294967296*((511&e)<<8|255&n)+r},
u=function(e){return e.lower().indexOf("ё")+1&255},s=function(e){var r=e._hash,i=u(e),a=511&e._flags,s=n.get(t(a,i,r))
;return void 0!==s?s:n.get(t(31&a,i,r))},f=function(e){switch(e){case"E":return[!0];case"e":return[!0,!1];case"b":
case"s":return[!1,!0];default:return[!1]}},{put:function(e,i){var a=i.split("-"),s=function(e,n){
return e.length!==n||e.split("").some(function(e){return!"SsbeE".includes(e)})}
;if(2!==a.length||s(a[0],7)||s(a[1],6))throw new Error("Bad settings format.");var f=ce.create(e)
;n.set(t(511&f._flags,u(f),f._hash),i),r.addInteger(f._hash)},hasStressedEndingSingular:function(e,n){
if(r.hasInteger(e._hash)){var t=i(n);if(t>=1&&t<=7){var u=s(e);if(u){var a=u.split("-")[0];return f(a[t-1])}
if(2===oe(e)){if(ve.has(e._hash))return f("SEESEEE"[t-1]);if(Se.has(e._hash))return f("SEEEEEE"[t-1])}}}return[]},
hasStressedEndingPlural:function(e,n){if(r.hasInteger(e._hash)){var t=i(n);if(t>=1&&t<=6){var u=s(e);if(u){
var a=u.split("-")[1];return f(a[t-1])}if(2===oe(e)&&(ve.has(e._hash)||e.isAnimate()&&Se.has(e._hash)))return f("E")}}
return[]}});function o(n,r){var t,i=h(r.split(","));try{for(i.s();!(t=i.n()).done;){var u=t.value;e.text=u,c.put(e,n)}
}catch(e){i.e(e)}finally{i.f()}}return e={pluraleTantum:!0},o("SSSSSSS-SSSSSS","ножны"),e={gender:a.MASCULINE},
o("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),
o("SSSSSSS-EEEEEE","адрес,век,вечер,город,детдом,поезд,спецсчёт,субсчёт"),
o("SSSSSSE-EEEEEE","берег,бок,вес,лес,снег,дом,катер,счёт,мёд"),o("SSSSSSS-bbbbbb","вексель,ветер"),
o("SSSSSSE-ESEEEE","глаз"),o("SSSSSSE-bEEbEE","год"),o("SSSSSSb-bbbbbb","цех"),o("SbbSbbb-bbbbbb","грош,шприц"),
o("SssSsss-ssssss","кишмиш,кряж,слеш,слэш"),o("SEESeEE-EEEEEE","стеллаж"),o("SeeSeee-eeeeee","шиномонтаж"),e={
gender:a.MASCULINE,animate:!0},o("Sssssss-ssssss","паныч"),o("SSSSSSS-SSSSSS","балансёр,шофёр"),e={gender:a.NEUTER},
o("EEEEEEE-SsESEE","плечо"),
o("EEEEEEE-SSSSSS","тесло,стекло,автостекло,бронестекло,оргстекло,пеностекло,смарт-стекло,спецстекло,бедро,берцо,блесна,чело,стегно,стебло"),
e={gender:a.FEMININE},o("EEEbEEE-SSESEE","щека"),o("EEEEEEE-SSESEE","слеза"),o("EEEEEEE-SESSSS","семья,макросемья"),
o("EEEEEEE-SEESEE","вожжа,свеча"),o("EEESEEE-SSSSSS","душа"),o("EEEEEEE-eEeeee","скамья"),
o("EEEEEEE-EEEEEE","башка,кишка,ладья,лапша,моча,пыльца,статья"),e={gender:a.FEMININE,animate:!0},
o("EEEEEEE-SESESS","свинья,овца"),e={gender:a.COMMON,animate:!0},o("EEEEEEE-SSSSSS","судья"),
o("EEEEEEE-EEEEEE","левша"),c}function _e(e){var n,r=new Map,t=h(e);try{
for(t.s();!(n=t.n()).done;)for(var i=n.value,u=r,a=i.length-1;a>=0;a--){var s=i.charCodeAt(a);if(a>0){var f=u.get(s)
;if(0===f)break;void 0===f&&u.set(s,new Map),u=u.get(s)}else u.set(s,0)}}catch(e){t.e(e)}finally{t.f()}return r}
function Ce(e,n){for(var r=n,t=e.length-1;t>=0;t--){var i=e.charCodeAt(t);if(!r.has(i))return!1;var u=r.get(i)
;if(0===u)return!0;r=u}return!1}
var Oe=U("гжкхчшщ"),Ie=U("влмнстх"),Ne=U("клрс"),xe=U("бвклмнрстх"),Te=_e(["ое","нький","ский","ской","лстой","отой","утой","евой","овой","живой"]),ke=_e(["ее","ое","нький","ский","ской","лстой","отой","утой"]),je=_e(["евой","овой","отой","живой"]),Me=_e(["шний","жний","щий","ший","жий","чий"]),Pe=["божий","ажий","яжий","ужий","южий","бульдожий","кабарожий","медвежий","носорожий","миножий"],Ue=_e(Pe),Le=_e(Pe.map(function(e){
return $(e,2)+"ьи"
})),Ve=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(q)),ze=new pe
;Ve.forEach(function(e){return ze.addInteger(e)})
;var Re=_e(["овёс","ковёр","костёр","шатер","шатёр","козел","козёл","котел","котёл","орел","орёл","осел","осёл","узел","уголь","чок","ешок","хол"])
;function De(e,n){var r=Z(n);if(P(512|L,r)){if(P(L,ee(n,2))){var t=$(e,2);return Ce(n,Ue)?t+H("ь",t):t}
if("й"!==r)return Q(e)}return e}var Fe=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"]
;function qe(e,n,r){var t,i=e.text(),u=Z(n),a=M(u);return(9748|L|1<<28)&a&&((512|L)&a?t=function(e,n,r){var t=ee(n,2)
;return"ь"===t||"о"===r&&P(Ie,t)?Q(e):De(e,n)}(i,n,u):"к"===u?t=function(e,n,r){
return e.length>=4&&re(n,["рёк","нёк","лёк"])&&!1!==r?$(e,2)+"ьк":n.endsWith("ёк")&&P(L,ee(n,3))?$(e,2)+"йк":void 0
}(i,n,r):"ь"===u?t=function(e,n,r){
return Ve.has(e._hash)||Ce(r,Re)?$(n,3)+ee(n,2):r.endsWith("ень")&&2===oe(e)&&!re(r,Fe)?$(n,3)+"н":Q(n)
}(e,i,n):(["лёд","лед","лён"].includes(n)||"лев"===n&&e.isAnimate())&&(t=$(i,2)+H("ь",ee(i,2))+Z(i))),
t||(t=function(e,n,r){
return 0!==(Ne&r)&&Ce(n,Re)&&!["новосел","новосёл"].includes(n)||0!==(xe&r)&&(ze.hasInteger(e._hash)&&Ve.has(e._hash)||e.isAnimate()&&n.endsWith("посол"))
}(e,n,a)?$(i,2)+Z(i):i),t}function Be(e,n){var r=Q(e),t=Q(n.lower());if("а"===Z(t))return r
;if(re(t,["зне","жне","гре","спе","мудре"])||K(Q(t),3).split("").every(function(e){return P(z,e)})||n.isAName())return r
;if("ле"===K(t,2)){var i=ee(t,3);return P(L,i)||"л"===i?Q(r)+"ь":r}
return P(L,Z(t))&&"и"!==Z(t)?P(L,Z(Q(t)))?$(e,2)+"й":re(n.lower(),["месяц"])?r:$(e,2):r}
var Ge=_e(["лапоток","желток","нишок","ришок","ишек"]),He=["поток","приток","переток","проток","биоток","электроток","восток","водосток","водоток","воток","знаток"],Je=_e(["пророк","обморок","волок"]),Xe=new Set(["инок","исток","порок","сток","урок","заток","зарок","морок","сулок","щелок","амок","диплодок","монокок","экивок","лежебок","ничевок","едок","седок","артишок","электрошок","белосток","быстроток","ливнесток","прямоток","фототок"]),Ye=["ушок"]
;function $e(e){
return!!(re(e,["чек","шек"])&&e.length>=6)||(!!Ce(e,Ge)||!(!e.endsWith("ок")||e.length<4)&&(!!re(e,Ye)||!Xe.has(e)&&(!Ce(e,Je)&&(!re(e,He)&&(!P(L,ee(e,3))&&(P(L,ee(e,4))||re($(e,2),["ст","рт"])))))))
}function Ke(e,n,r){return(e.length?e:[!1]).map(function(e){return r(e?Y(n):n,e)})}var Qe=1,Ze=4,en={дочь:"дочерь",
мать:"матерь"};function nn(e,n,r){var t=n.text(),i=n.lower()
;if(![Qe,Ze].includes(r)&&Object.keys(en).includes(i))return nn(e,he(n,en[i]),r);var u=qe(n,i);if(function(e){
return e.endsWith("полночь")||e.startsWith("пол")&&P(rn,Z(e))&&D(e)>=2}(i)&&(u="полу"+u.substring(3)),
"мя"===K(i,2))switch(r){case Qe:case Ze:return t;case 2:case 3:case 6:case 7:return u+"ени";case 5:return u+"енем"
}else switch(r){case Qe:case Ze:return t;case 2:case 3:case 6:case 7:return u+"и";case 5:
return re(i,["вошь","рожь","церковь"])?t+"ю":u+"ью"}}var rn=U("иы");function tn(e,n,r){var t=n.text(),i=n.lower()
;if(i.endsWith("путь"))return 5===r?Q(t)+"ём":nn(e,n,r);if(!i.endsWith("дитя"))return t;switch(r){case Qe:case Ze:
return t;case 2:case 3:case 6:case 7:return t+"ти";case 5:return[t+"тей",t+"тею"]}}function un(e,n,r){
var t=n.text(),i=n.lower(),u=qe(n,i),a=B(u),s=Q(t),f=Q(i),c=function(){return"я"===Z(i)},o=function(){
return i.endsWith("ая")&&!(2===D(i)||P(L,Z(a)))},h=function(){return i.endsWith("яя")&&!(2===D(i)||P(L,Z(a)))
},l=["жая","шая"],d=n.isASurname()&&!ue.has(i)&&(1===oe(n)||4===oe(n))&&(i.endsWith("ова")||i.endsWith("ева")||i.endsWith("ёва")||i.endsWith("на")),E=(n.isAName()||se.has(i))&&i.endsWith("ая")&&!re(i,l)
;switch(r){case Qe:return t;case 2:
return E?s+"и":h()||re(i,l)?u+"ей":o()?u+"ой":d?s+"ой":i.endsWith("ничья")?s+"ей":c()||P(Oe,Z(a))?s+"и":s+"ы";case 3:
return E?s+"е":h()||re(i,l)?u+"ей":o()?u+"ой":d?s+"ой":n.isAName()&&ae.has(i)?s+"е":"ия"===K(i,2)?s+"и":i.endsWith("ничья")?s+"ей":s+"е"
;case Ze:return E?s+"ю":o()?u+"ую":h()?u+"юю":c()?s+"ю":s+"у";case 5:
return E?s+"ей":n.isAName()&&ae.has(i)?s+"ёй":h()||re(i,l)?u+"ею":o()?[u+"ой",u+"ою"]:c()||ne("жшчщц",Z(a))&&!e.sd.hasStressedEndingSingular(n,r).includes(!0)?"и"===Z(f)?s+"ей":[s+"ей",s+"ею"]:[s+"ой",s+"ою"]
;case 6:case 7:
return E?s+"е":h()||re(i,l)?u+"ей":o()?u+"ой":d?s+"ой":n.isAName()&&ae.has(i)?s+"е":"ия"===K(i,2)?s+"и":i.endsWith("ничья")?s+"ей":s+"е"
}}var an=_e(["ов","ев","ёв","ин","ын"]),sn=function(e,n){for(var r=n,t=0;t<e.length;t++){var i=e.charCodeAt(t),u=r
;(r=new Map).set(i,u)}return r}("ы",an);function fn(e){return e.filter(function(n,r){return e.indexOf(n)===r})}
function cn(e){var n=1&e.lower().includes("ё");return 4294967296*((65535&e._flags)<<1|n)+e._hash}
var on=Object.freeze(function(){var e=new Map,n={gender:a.MASCULINE},r={gender:a.MASCULINE,animate:!0}
;function t(n,r,t,i,u){var a,s=i.split(","),f=u instanceof Array?u:[2],c=h(s);try{for(c.s();!(a=c.n()).done;){
var o=a.value;n.text=o;var l=cn(ce.create(n)),d=e.get(l);d||(d=[],e.set(l,d));var E,v=h(t);try{
for(v.s();!(E=v.n()).done;){var S,p=E.value,g=h(f);try{for(g.s();!(S=g.n()).done;){var m=S.value;d.push(A(p,m,r))}
}catch(e){g.e(e)}finally{g.f()}}}catch(e){v.e(e)}finally{v.f()}}}catch(e){c.e(e)}finally{c.f()}}
var i=[b.V],u=[b.VO],s=[b.NA];t(n,g(0),i,"мозг,пруд,стог,таз,год"),t(n,g(0),u,"рот"),t(n,g(4),i,"год"),
t(n,g(0),i,"гроб"),t(n,g(0),u,"гроб",[1]),t(n,g(1),i,"ад,бор,лес,порт,аэропорт,рай,сад,детсад,тыл,низ,хлев"),
t(n,g(2),i,"круг,полк,артполк,ряд,род,строй,лад"),t(n,g(3),s,"баз,берег,бережок,вал,кон,круг,луг,пол,яр"),
t(n,g(4),s,"век,день"),t(n,g(4),i,"час"),t(n,g(4),s,"корень"),t(r,g(5),s,"вор"),
t(n,g(5),s,"повод,бочок,борт,воз,горб,кол,мост,плот,сук,хуй"),t(n,g(5),s,"крюк,болт",[1,2]);var f=",мёд,мех,пар,пух"
;t(n,g(6),i,"дым,жир,мел,пушок"+f),t(n,g(7),s,"газ,клей,спирт"+f),t(n,g(8),i,"бой,бред,быт,долг,плен,пыл,сок,ход,лад"),
t(n,g(9),i.concat(s),"вид"),t(n,g(9),s,"слух,счёт,ветер,ветр,свет"),t(n,g(10),s,"ход,бег,вес"),t(n,g(10)|g(12),s,"шаг"),
t(n,g(11),s,"бал,пир"),t(n,g(8),s,"дух,плав"),t(n,g(10)|g(12),s,"газ"),t(n,g(0),i,"глаз,зоб,нос,шкаф"),
t(n,g(0),u,"лоб"),t(n,g(5),s,"глаз,лоб,нос,шкаф,холм");var c="бок,верх,зад,угол";return t(n,g(1),i,c),t(n,g(5),s,c),
t(n,g(1)|g(13),i,"край"),t(n,g(5)|g(13),s,"край"),t(n,g(3),s,"лёд,мох,снег"),t(n,g(6),u,"лёд,лён,мох"),
t(n,g(6),i,"снег"),e
}()),hn=_e(["аговенье","агорье","адобье","ажье","алеванье","амье","апанье","арканье","ародье","асничанье","атишье","баханье","бежье","берье","бличье","борье","бровье","варканье","варье","вежье","виканье","вканье","влянье","водье","ворье","готанье","датье","дглавье","дглазье","длобье","дничанье","довье","долье","донье","ебесье","ебье","евье","езделье","ездумье","елканье","ельничанье","емелье","емье","енежье","ерганье","ережье","ерничанье","есчастье","еумье","жгорье","ждье","жичье","жничанье","звременье","зганье","згорье","здумье","зеканье","зерье","зничанье","зножье","зовье","зонье","ибрежье","иволье","ивье","иликанье","имье","иречье","ирканье","йканье","йничанье","калье","керье","кобитье","ковье","колье","косье","лаканье","латье","лачье","лесье","лечье","лиганье","лобитье","лопье","лыканье","ляденье","марье","мелье","местье","мканье","мничанье","мовье","молье","морье","мыханье","настье","нданье","нежье","нилье","нничанье","новье","носье","ноугодье","нутье","ныканье","ньканье","оверканье","огодье","огорье","одгорье","озговенье","озье","оконье","олованье","оловье","олянье","оманье","оровье","орье","оселье","остье","отье","паченье","печье","плянье","полосье","полье","порье","путье","раханье","релье","репье","ресенье","ретье","ржье","риканье","рисловье","ритье","ричье","ркованье","рожье","ронье","роречье","ротанье","рочье","рсканье","рсье","руканье","рупанье","ручье","рядье","селье","сничанье","солье","счестье","тарье","тачье","тепье","терье","тланье","тничанье","товье","тожье","толье","топанье","торужье","травье","тродье","туканье","убье","углазье","угорье","улье","ульканье","улянье","упанье","урачье","уречье","урканье","уровье","урье","усничанье","устье","фтанье","хиканье","ховье","холетье","хотанье","хтанье","церье","часье","челье","чканье","шлянье","шничанье","шуканье","щелье","ыбье","ыганье","ылье","ырканье","ырье","юдье","юканье","юпанье","юханье","яканье","янченье","япье","ярье","ястье","ятованье","яуканье","яхтенье"]),ln=new Set(["белье","варенье","вранье","жалованье","жилье","житье","зелье","копье","литье","мытье","нефтепродуктобеспеченье","несчастье","печенье","питье","продуктообеспеченье","промжилье","размытье","ружье","сельхозугодье","сеноугодье","сиденье","скопье","счастье","увечье","угодье","фоторужье","чутье","шитье"]),dn=new Set(["ажиотаж","аппетит","атлас","бархат","бензин","беспорядок","бисер","блеск","бок","брак","бред","бульон","бурьян","век","верх","вес","вздор","вид","визг","виноград","воздух","воск","газ","гипс","глаз","год","голос","горох","горошек","гравий","град","грохот","деготь","дёготь","джин","долг","дом","доход","дух","дым","дымок","жар","жемчуг","жир","загар","задор","запах","звон","известняк","изюм","ил","иней","йод","капитал","картон","квас","керосин","кефир","кипяток","кисель","клей","кокаин","компот","коньяк","корм","край","крахмал","крем","крик","крюк","ладан","лак","лед","лёд","лес","лет","лёт","ликер","ликёр","лимонад","лом","лук","лязг","мазут","майонез","мак","маринад","материал","мах","мед","мёд","мел","мех","мир","можжевельник","мозг","мороз","мох","мусор","мякиш","навоз","народ","низ","одеколон","отвар","пар","пепел","перец","песок","писк","покой","пол","помет","помёт","порох","порошок","портвейн","порядок","пот","правопорядок","промысел","простор","пух","пыл","раз","разбег","разгон","рассол","рис","риск","род","рокот","ром","рост","салат","самогон","сахар","свет","свист","сироп","скандал","скрежет","скрип","слух","смех","снег","снежок","сок","сор","соус","спирт","спор","срок","страх","стук","суп","сыр","табак","творог","товар","ток","толк","томат","топот","торф","трепет","треск","туман","убыток","уголек","уголёк","укроп","уксус","фарш","фосфор","характер","хворост","хлам","хмель","ход","холод","холодок","хохот","храп","хрен","хрип","хруст","цемент","чад","чай","час","чеснок","шаг","шарм","шелест","шелк","шёлк","шепот","шёпот","шик","шиповник","шоколад","шорох","шум","щебень","эфир","юмор","яд"]),En=new pe
;dn.forEach(function(e){return En.addInteger(q(e))})
;var vn=_e(["й","ие","иё"]),Sn=_e(["воробей","муравей","ручей","соловей","улей"]),pn=_e(["мой","ной","дой","шой","жой","рзой","осой","хой","латой","витой","литой","питой","житой","отой","утой","ятой","лагой","рагой","огой","угой","лубой","любой","илой","ылой","злой","малой","овой","евой","живой","ской","акой","укой","нний","ский","йкий","цкий","зкий","ткий","лкий","мкий","хкий","оркий","аркий","яркий","ький","ёкий","бокий","оокий","сокий","токий","ликий","дикий","укий","ыкий","який","пкий","дкий","бкий","нкий","жкий","чкий","гкий","овкий","авкий"])
;function gn(e,n){return"ый"===K(n,2)||(n.endsWith("кривой")||Ce(n,pn))&&D(n)>=2}
var mn=_e(["ий","ие","ье"]),yn=_e(["вое","лое","мое","ное","рое","тое","той","ый"]);function bn(e,n,r){
var t=n.text(),i=n.lower(),u=Z(i),a=e.sd.hasStressedEndingSingular(n,r),s=qe(n,i,a[0]),f=Q(t),c=wn(i)
;c&&(s="полу"+s.substring(3),f="полу"+f.substring(3));var o=B(s),h=c&&i.endsWith("я")||Cn(i),l=Ce(i,vn),d=function(){
return Ce(i,Sn)?Q(f)+H("ь",Z(f)):f
},E=n.isASurname()&&2===oe(n)&&(i.endsWith("ок")||i.endsWith("ек"))&&!i.endsWith("енок")&&!i.endsWith("ёнок")&&!i.endsWith("инок"),v=n.isAName()&&"павел"===i,S=Q(Q(t))+Z(t),p=ne("чщ",Z(o)),g=function(){
return!n.isAnimate()&&En.hasInteger(n._hash)&&dn.has(i)};function m(e){
return g()?("й"===u?e.push(Q(t)+H("ю",Z(t))):"ь"===u?i.endsWith("ень")||i.endsWith("оть")?e.push(t.slice(0,-3)+t.slice(-2,-1)+H("ю",Z(t))):e.push(Q(t)+H("ю",Z(t))):e=e.concat(Ke(a,s,function(e){
return e+H("у",Z(e))})),e):e}switch(r){case Qe:return t;case 2:if(v)return S+"а";switch(u){case"и":case"ы":
if(c)return An(e,n,r,i);break;case"й":case"е":if(l&&n.isASurname()||gn(0,i)||Ce(i,Te))return s+"ого"
;if(Ce(i,Me)||i.endsWith("ее"))return s+"его";case"ё":case"я":case"ь":if(l)return m([d()+"я"])
;if(h&&!p)return m([s+"я"]);break;case"ц":var y=[Be(t,n)+"ца"];return g()&&y.push(Be(t,n)+"цу"),y;case"к":
if(E)return t+"а";if($e(i)){var b=[Q(f)+"ка"];return g()&&b.push(Q(f)+"ку"),b}break;case"о":
if(re(i,["шко"])&&2===oe(n))return f+"и"}return m(n.isASurname()||-1===o.indexOf("ё")?[s+"а"]:Ke(a,s,function(e){
return e+"а"}));case 3:if(v)return S+"у";switch(u){case"и":case"ы":if(c)return An(e,n,r,i);break;case"й":case"е":
if(l&&n.isASurname()||gn(0,i)||Ce(i,Te))return s+"ому";if(Ce(i,Me)||i.endsWith("ее"))return s+"ему";case"ё":case"я":
case"ь":if(l)return d()+"ю";if(h&&!p)return s+"ю";break;case"ц":return Be(t,n)+"цу";case"к":if(E)return t+"у"
;if($e(i))return Q(f)+"ку"}return n.isASurname()||-1===o.indexOf("ё")?s+"у":Ke(a,s,function(e){return e+"у"});case Ze:
return E?t+"а":v?S+"а":3===oe(n)||ne("иы",u)&&c?t:n.isAnimate()?bn(e,n,2):t;case 5:if(v)return S+"ом";switch(u){case"и":
case"ы":if(c)return An(e,n,r,i);break;case"й":case"е":case"ё":case"я":case"ь":
if(l&&n.isASurname()||Ce(i,ke))return Ce(i,yn)?s+"ым":s+"им"
;if(gn(0,i))return"и"===ee(i,2)||i.endsWith("хой")?s+"им":s+"ым";if(Ce(i,je))return s+"ым";if(Ce(i,Me))return s+"им"
;if(l)return d()+"ем";if(i.endsWith("це"))return t+"м";break;case"ц":return Ke(a,t,function(e,r){
return r?Be(e,n)+"цом":Be(e,n)+"цем"});case"к":if(E)return t+"ом";if($e(i))return Q(f)+"ком";break;case"н":case"в":
if(n.isASurname()&&Ce(i,an))return t+"ым"}
return h||ne("жшчщ",Z(o))?(n.isAName()||n.isAPatronymic())&&i.endsWith("ч")&&!i.endsWith("вич")?s+"ом":Ke(a,s,function(e,n){
return n?e+"ом":e+"ем"}):n.isASurname()||-1===o.indexOf("ё")?s+"ом":Ke(a,s,function(e){return e+"ом"});case 7:
if("полпути"===i)return t;var A=on.get(cn(n));if(A)return fn(A.map(function(e){return W(e)})).map(function(r){
return _n(e,n,r)});case 6:if(v)return S+"е";switch(u){case"и":if("полпути"===i)return t;case"ы":if(c)return An(e,n,r,i)
;break;case"й":case"е":case"ё":case"я":case"ь":if(l&&n.isASurname()||gn(0,i)||Ce(i,Te))return s+"ом"
;if(Ce(i,Me)||i.endsWith("ее"))return s+"ем";if(re(i,["воробей"])){var w=Q(f);return w+H("ье",Z(w))}
if(i.endsWith("ье")&&(ln.has(Y(i))||Ce(Y(i),hn)))break;if(Ce(i,mn))return f+"и";if("й"===u||"иё"===K(i,2))return d()+"е"
;break;case"ц":return Be(t,n)+"це";case"к":if(E)return t+"е";if($e(i))return Q(f)+"ке"}
return n.isASurname()||-1===o.indexOf("ё")?s+"е":Ke(a,s,function(e){return e+"е"})}}function An(e,n,r,t){
var i=function(){return"полминуты"!==t?"полу"+n.text().substring(3):n.text()}
;return"полпути"===t?tn(e,he(n,Q(i())+"ь"),r):t.endsWith("зни")||t.endsWith("сти")?nn(e,he(n,Q(i())+"ь"),r):un(e,he(n,Q(i())+("ни"===K(t,2)?"я":"а")),r)
}var Wn=U("аиыья");function wn(e){if(e.startsWith("пол")&&P(Wn,Z(e))&&"л"!==e[3]&&D(e)>=2){
var n=e.substring(3),r=function(e,n){for(var r=0;r<e.length;r++)if(n(e.charCodeAt(r)))return r;return-1}(n,function(e){
return e>=w&&e<w+32||e===C});return r>=0&&P(V,n[r])}return!1}function _n(e,n,r){if(2===r){
var t=n.text(),i=n.lower(),u=qe(n,i),a=Q(t),s=wn(i)&&i.endsWith("я")||Cn(i)
;return"й"===Z(i)?Y(a)+"ю":s?Y(u)+"ю":$e(i)?Y(Q(a))+"ку":Y(u)+"у"}if(1===r)return bn(e,n,6)}function Cn(e){
return"ь"===Z(e)&&!e.endsWith("господь")||ne("её",Z(e))&&!re(e,["це","же"])}for(var On=l(l(l({},2,{all:{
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
}),In=new pe,Nn=0,xn=Object.values(On);Nn<xn.length;Nn++)for(var Tn=xn[Nn],kn=0,jn=Object.values(Tn);kn<jn.length;kn++)for(var Mn=jn[kn],Pn=0,Un=Object.keys(Mn);Pn<Un.length;Pn++){
var Ln=Un[Pn];In.addInteger(q(Ln))}
var Vn=["зять","деверь","друг","брат","собрат","стул","брус","обод","полоз","струп","подмастерье","якорь","перо","шило"],zn=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),Rn=_e(["округ","остров","отпуск","паспорт","парус","поезд","погреб","рукав","цех"]),Dn=_e(["повар","юнкер"]),Fn=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),qn=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"]),Bn=["крюк","лист","лоскут","повод","прут","сук","учитель","флигель","штабель"],Gn=["клин","колос","ком","край","соболь"],Hn=["дерево","звено","крыло"],Jn=["безделье","варенье","воскресенье","жалованье","запястье","застолье","затишье","здоровье","зелье","изголовье","новоселье","одночасье","печенье","платье","побережье","поголовье","подворье","подземелье","подполье","поместье","предплечье","раздумье","сиденье","средневековье","увечье","угодье","устье"],Xn=["воробей","муравей","ручей","соловей","улей","жеребей","ирей","репей","чирей"]
;function Yn(e){return"барин"===e}var $n=Qe;function Kn(e,n,r,t,i){
var u=e.sd.hasStressedEndingPlural(n,$n).map(function(e){return!e});return u.length?u.map(function(e){
return e?1===t.replace(/[^её]/g,"").length?i((n=r,u=t,a=Math.max(u.lastIndexOf("е"),u.lastIndexOf("ё")),
s=H("ё",n.substring(a,a+1)),n.substring(0,a)+s+n.substring(a+1))):i(r):i(Y(r));var n,u,a,s}):[i(r)]}
function Qn(e,n,r,t,i,u,a,s){var f=[],c=function(){return(u.endsWith("евич")||u.endsWith("евна"))&&u.indexOf("ье")>=0}
;function o(){var e=s,n=B(e).indexOf("ье"),r=H("и",e.substring(n,n+1));return e.substring(0,n)+r+e.substring(n+1)}
return P(Oe,Z(i))||ne("яйь",Z(u))||re(u,["сосед"])?c()?(f.push(o()+"и"),
f.push(s+"и")):f.push.apply(f,d(Ke(a,s,function(e){return e+"и"
}))):"ц"===Z(u)?f.push(Be(r,n)+"цы"):c()?(f.push(o()+"ы"),f.push(s+"ы")):f.push.apply(f,d(Ke(a,s,function(e){
return e+"ы"}))),f}function Zn(e,n){
var r=n.text(),t=n.lower(),i=e.sd.hasStressedEndingPlural(n,$n),u=qe(n,t,i[0]),a=B(u)
;if(t.endsWith("яя"))return[$(r,2)+"ие"];var s=("й"===Z(t)||P(L,Z(t)))&&P(L,Z(Q(t)))?Q(r):u,f=function(e,n){
if(In.hasInteger(e._hash)){var r=oe(e),t=e.isAnimate(),i=On[r];if(i){var u=i.animateOnly
;if(t&&u&&u.hasOwnProperty(n))return u[n].slice();var a=i.all;return a&&a.hasOwnProperty(n)?a[n].slice():void 0}}}(n,t)
;if(f)return f;var c=oe(n),o=n.getDeclension()
;return-1===o?[r]:0===o?"путь"===t?["пути"]:t.endsWith("дитя")?[$(r,3)+"ети"]:[r]:1===o?function(e,n,r,t,i,u,a,s,f){
var c=[],o="ь"===Z(u)?i:"к"===Z(u)?Q(i)+"чь":"г"===Z(u)?Q(i)+"зь":"й"===Z(t)?Q(r):re(t,["рь","ль"])?i:i+"ь"
;if(Vn.includes(t))return c.push(o+"я"),fn(c);if(2===f){var h=function(e){
return"сын"===e?"сын":"человек"===e?"человек":null}(t);if("сын"===h)return c.push("сыновья"),
c.push.apply(c,d(Qn(0,n,r,0,u,t,a,s))),fn(c);if("человек"===h)return c.push("люди"),
c.push.apply(c,d(Qn(0,n,r,0,u,t,a,s))),fn(c);if(function(e,n){return!!Bn.includes(e)||!("соболь"!==e||!n.isAnimate())
}(t,n))return c.push.apply(c,d(Qn(0,n,r,0,u,t,a,s))),c.push(o+"я"),fn(c);if(function(e){return Gn.includes(e)
}(t))return c.push(o+"я"),fn(c);var l=function(e){return zn.has(e)?1:Fn.has(e)?3:qn.has(e)?4:0}(t),E=function(e,n){
var r=n.isAnimate();return!r&&Ce(e,Rn)||r&&Ce(e,Dn)}(t,n)
;return 0!==l||E?(4===l&&c.push.apply(c,d(Qn(0,n,r,0,u,t,a,s))),Cn(t)?c.push.apply(c,d(Kn(e,n,i,u,function(e){
return e+"я"}))):a.includes(!0)?c.push(Y(i)+"а"):c.push(i+"а"),3===l&&c.push.apply(c,d(Qn(0,n,r,0,u,t,a,s))),
fn(c)):n.isAnimate()&&(t.endsWith("анин")||t.endsWith("янин"))&&!n.isAName()||function(e){return"боярин"===e
}(t)||Yn(t)?(c.push($(r,2)+"е"),Yn(t)&&c.push($(r,2)+"ы"),fn(c)):function(e){return"цыган"===e}(t)?(c.push(r+"е"),
fn(c)):function(e){return"щенок"===e}(t)?(c.push($(r,2)+"ки"),c.push($(r,2)+"ята"),fn(c)):function(e){
return!(!e.endsWith("ребёнок")&&!e.endsWith("ребенок")||e.endsWith("жеребёнок")||e.endsWith("жеребенок")||e.endsWith("ястребёнок")||e.endsWith("ястребенок"))
}(t)?(c.push($(r,7)+"дети"),fn(c)):function(e,n){return(e.endsWith("ёнок")||e.endsWith("енок"))&&n.isAnimate()
}(t,n)?(c.push($(r,4)+"ята"),fn(c)):t.endsWith("ёночек")&&n.isAnimate()?(c.push($(r,6)+"ятки"),fn(c)):function(e,n){
return e.endsWith("онок")&&ne("жшч",ee(e,5))&&n.isAnimate()}(t,n)?(c.push($(r,4)+"ата"),
fn(c)):$e(t)?(c.push($(r,2)+"ки"),fn(c)):Ce(t,Me)?(re(t,Pe)?c.push($(r,2)+"ьи"):c.push(Q(r)+"е"),
fn(c)):gn(0,t)?(t.endsWith("ый")||t.endsWith("ий")?c.push(Q(r)+"е"):t.endsWith("ой")&&!re(t,["хой","ской"])?c.push($(r,2)+"ые"):c.push($(r,2)+"ие"),
fn(c)):t.endsWith("его")?(c.push($(r,3)+"ие"),fn(c)):function(e){return Xn.includes(e)}(t)?(c.push($(r,2)+"ьи"),
fn(c)):(c.push.apply(c,d(Qn(0,n,r,0,u,t,a,s))),fn(c))}if(3===f){if(function(e){
return re(e,["ко","чо"])&&!re(e,["войско","облако"])}(t))return c.push(Q(r)+"и"),fn(c);if(function(e){
return e.endsWith("имое")}(t))return c.push(i+"ые"),fn(c);if(function(e){return e.endsWith("ее")
}(t))return c.push(i+"ие"),fn(c);if(t.endsWith("ое"))return!function(e){return re(e,["г","к","ж","ш","х"])
}(u)?c.push(i+"ые"):c.push(i+"ие"),fn(c);if(function(e){return re(e,["ие","иё"])}(t))return c.push($(r,2)+"ия"),fn(c)
;if(function(e){return re(e,["ье","ьё"])}(t)){var v=$(r,2);return"е"!==Z(t)||function(e){return Jn.includes(e)
}(t)||c.push(v+"ия"),c.push(v+"ья"),fn(c)}return function(e){return re(e,Hn)}(t)?(c.push(i+"ья"),fn(c)):function(e){
return re(e,["ле","ре"])}(t)?(c.push(i+"я"),fn(c)):function(e,n){return e.endsWith("судно")&&n.isATransport()
}(t,n)?(c.push($(r,2)+"а"),fn(c)):(c.push.apply(c,d(Kn(e,n,i,u,function(e){return e+"а"}))),function(e){
return e.endsWith("щупальце")}(t)&&c.push.apply(c,d(Qn(0,n,r,0,u,t,a,s))),fn(c))}return c.push(i+"и"),fn(c)
}(e,n,r,t,u,a,i,s,c):2===o?function(e,n,r,t,i,u,a,s){var f=[];if(function(e){return"заря"===e}(t))return f.push("зори"),
fn(f);if(function(e){return e.endsWith("ая")&&!e.endsWith("свая")
}(t))return ne("жхчшщ",Z(u))||re(u,["вк","гк","ск","цк","ньк"])?f.push(i+"ие"):f.push(i+"ые"),fn(f)
;return f.push.apply(f,d(Qn(0,n,r,0,u,t,a,s))),fn(f)}(0,n,r,t,u,a,i,s):3===o?function(e,n,r,t,i,u,a,s,f){var c=[]
;if("мя"===K(t,2))return c.push(i+"ена"),fn(c);if(Object.keys(en).includes(t))return c.push(Q(en[t])+"и"),fn(c)
;if(1===f)return c.push(s+"и"),fn(c);"и"===Z(s)?c.push(s+"я"):c.push(s+"а");return fn(c)}(0,0,0,t,u,0,0,s,c):[r]}
var er=_e(["ли","си","би","ви","ди","ти","пи","ри","ни","фи","зи","ьи","ья","ия","ря","ля","ая","аи","ои","уи","эи","ыи","яи","ёи","юи","еи","ии"]),nr=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],rr=["головы","громадины","детины","деревенщины","дохлятины","дубины","ехидины","жадины","зверины","идиотины","кислятины","молодчины","орясины","остолопины","сиротины","скотины","старейшины","старины","старшины","уродины"],tr=_e(rr),ir=["адреса","паспорта","поезда","цеха","снега","бункера","буфера","берега","вымпела","голоса","города","договора","жемчуга","колокола","короба","корпуса","крейсера","кузова","леса","мастера","номера","облачка","острова","отпуска","паруса","повара","погреба","пояса","провода","пропуска","рукава","сахара","свитера","сервера","счета","тормоза","холода","хутора","цвета","черепа","шторма","штуцера","юнкера","ястреба","суда","фельдшера","кучера","пристава"],ur=_e([].concat(ir,["ктора","хтера"])),ar=new Set([].concat(ir,["бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"])),sr=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),fr=new Set(["гектары","рельсы"]),cr=new Set([].concat(rr,["абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"])),or=new pe
;ar.forEach(function(e){return or.addInteger(F(e))}),sr.forEach(function(e){return or.addInteger(F(e))}),
fr.forEach(function(e){return or.addInteger(F(e))});var hr=new pe;cr.forEach(function(e){return hr.addInteger(F(e))})
;var lr=_e(["жи","ши","чи","ля","ли","чи","ри","ти","ди","сани","борщи","клещи","товарищи","плащи","прыщи","хрящи"]),dr=_e(["братья","брусья","деревья","донья","звенья","клинья","клочья","коленья","колосья","колья","комья","крылья","крючья","листья","лоскутья","лохмотья","перья","платья","поводья","прутья","стулья","сучья","хлопья","шилья"]),Er=_e(["ишки","дружки","тки","папочки","дедушки","дядюшки","батюшки","катанки","петрушки","шестерки"]),vr=_e(["жки","шки","чки","рки","натки","хатки","ятки","етки","чётки","мки","нки","педки","илки"]),Sr=_e(["шок","щок","жок","зок","аток","яток","еток"]),pr=_e(["вна","вца","вцы","пла","дца","дра","судна","рки","рцы","тлы","рна","тна","енца","десны","дёсны","рёбра","ребра","сёдла","сосны"])
;function gr(e){return nr.includes(e)}
var mr=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],yr={2:0,3:1,4:2,5:3,6:4,7:4
},br=[["ям","ам"],["ями","ами"],["ях","ах"]],Ar={3:0,5:1,6:2,7:2
},Wr=["жки","шки","чки","ножны"],wr=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],_r=["сестры","сёстры","серьги"],Cr=["льц","сьм","деньг","ьк","йк","дьб","рьм"],Or=_e(["земли","петли","бли","пли","вли","туфли","вафли"]),Ir=["зять","деверь"],Nr=U("иы")
;function xr(e,n,r,t){var i=B(t),u=Z(i),a=M(u);if(r===Qe||4===r&&!n.isAnimate())return t;if(Nr&a)if(2===r||4===r){
if(i.endsWith("овичи")||i.endsWith("евичи"))return Q(t)+"ей"
;if((i.endsWith("вны")||i.endsWith("полусотни"))&&"овны"!==i)return $(t,2)+"ен";if("княжны"===i)return $(t,2)+"он"
}else if(5===r){if((i.endsWith("дети")||i.endsWith("люди"))&&!i.endsWith("нелюди"))return Q(t)+"ьми"
;if(i.endsWith("вери")||i.endsWith("дочери"))return[Q(t)+"ями",Q(t)+"ьми"]}
var s=oe(n),f=i.endsWith("цы")?Q(t):De(t,i),c=Ce(i,sn)&&(n.isASurname()||4===s)&&!Ce(i,tr),o=mr[yr[r]]
;if(c||i.endsWith("ничьи"))return t+o[0];if(i.endsWith("ые"))return $(t,2)+o[1]
;if(i.endsWith("ие")||Ce(i,Le))return f+o[2];if(r>2&&4!==r){var h=br[Ar[r]]
;return Ce(i,er)?Q(t)+h[0]:e.sd.hasStressedEndingPlural(n,r).includes(!0)?Y(f)+h[1]:f+h[1]}
var l=n.getDeclension(),d=function(){var u=B(f)
;if(re(u,wr)&&!i.endsWith("сумерки")||"зл"===u||re(i,Wr)&&e.sd.hasStressedEndingPlural(n,r).includes(!0)){var a=Z(f)
;return Q(f)+H("о",a)+a}if(Ce(i,pr)&&!i.endsWith("недра")||re(i,Wr)){var s=ee(t,2);return $(t,2)+H("е",s)+s}
if(re(i,_r)){var c=ee(t,2);return("ь"===ee(i,3)?Y($(t,3)):Y($(t,2)))+H("ё",c)+c}if(re(u,Cr)){var o=Z(f)
;return $(f,2)+H("е",o)+o}return i.endsWith("сла")||i.endsWith("слы")?Q(f)+"ел":f};if([3,0].includes(l)){
if(i.endsWith("и"))return Q(t)+"ей";if(function(e){return"гроздья"===e}(i))return Q(t)+"ев"}var E=ee(i,3);if(1!==s){
var v=function(e,n){return n.hasInteger(F(e))}(i,or);if(v&&function(e){return ar.has(e)}(i))return Q(t)+"ов"
;if(v&&function(e){return sr.has(e)}(i)&&!n.isAName())return[d(),Q(t)+"ов"];if(v&&function(e){return fr.has(e)
}(i))return[Q(t)+"ов",d()];if(4===s&&!gr(i)&&!ne("жшч",E)||function(e,n){return n.hasInteger(F(e))}(i,hr)&&function(e){
return cr.has(e)}(i)||n.isAName()&&2===s&&n.lower().endsWith("а")||"барин"===n.lower())return d();switch(u){case"и":
case"я":if(Ce(i,lr)||"щи"===i||gr(i)||n.lower().endsWith("ь")&&!re(n.lower(),Ir))return("ь"===Z(Q(i))?$(t,2):Q(t))+"ей"
;if("и"===u)return function(e){return e.endsWith("ульи")
}(i)?Q(t)+"ев":i.endsWith("ьи")?2===s?Q(t)+"ёв":$(t,2)+"ей":function(e){
return["ча","кле","холу","ху"].includes(e.slice(0,-1))}(i)?Q(t)+"ёв":i.endsWith("ищи")?d():function(e){
return e.endsWith("мессии")
}(i)?Q(t)+"й":P(L,ee(i,2))?Q(t)+"ев":!Ce(i,vr)||2===s&&!Ce(Y(i),Er)||Ce(n.lower(),Sr)?Q(t)+"ов":d()
;if(Ce(i,dr))return Q(t)+"ев";if(function(e){return re(e,["зятья","кумовья","деверья","края","острия"])
}(i))return Q(t)+"ёв";if(function(e){return re(e,["ья","ия"])
}(i))return 2===s||"ружья"===i||"фоторужья"===i?$(t,2)+"ей":$(t,2)+"ий";break;case"а":var S=function(e){
return e.endsWith("семена")?"семена":e.endsWith("стремена")?"стремена":null}(i);return S?$(t,3)+"ян":function(e){
return!e.endsWith("мена")||e.endsWith("семена")||e.endsWith("стремена")?null:"мена"
}(i)?$(t,3)+"ён":n.lower().endsWith("яйцо")?H("яиц",Q(t)):i.endsWith("нца")?[d(),Q(t)+"ев"]:Ce(i,ur)?Q(t)+"ов":d()
;case"ы":return function(e){
return e.endsWith("ницы")||e.endsWith("лицы")||e.endsWith("пицы")||e.endsWith("бицы")?e.slice(-3):null
}(i)?Q(t):i.endsWith("цы")?Q(t)+"ев":Q(t)+"ов";default:if(function(e){return e.endsWith("не")}(i))return d()}}
if(function(e){return e.endsWith("йки")}(i))return $(t,3)+"ек";if(i.endsWith("ки")){if("ь"===E){var p=Z(Q(t))
;return $(t,3)+H("е",p)+p}if(ne("жшч",E))return d();if(P(z,E))return $(t,2)+"ок"}if(gr(i))return Q(t)+"ей"
;if(function(e){return re(e,["аи","ои","еи","эи","уи"])}(i))return Q(t)+"й";if(function(e){return"свечи"===e
}(i))return[Q(t),Q(t)+"ей"];if(function(e){return"пригоршни"===e}(i))return[Q(t)+"ей",$(t,2)+"ен"];if(function(e){
return"тихони"===e}(i))return[$(t,2)+"нь",Q(t)+"ей"];if(function(e){return re(e,["ьи","ии"])
}(i))return e.sd.hasStressedEndingSingular(n,r).includes(!0)?$(t,2)+"ей":$(t,2)+"ий";if(function(e){
return e.endsWith("ни")&&P(z,ee(e,3))}(i))return function(e){return["барышни","боярышни","деревни"].includes(e)
}(i)?$(t,2)+"ень":function(e){return e.endsWith("кухни")}(i)?$(t,2)+"онь":function(e){return"сотни"===e
}(i)?[$(t,2),$(t,2)+"ен"]:$(t,2)+"ен";if(B(f).endsWith("ийк"))return $(f,2)+"ек";if(f.length===i.length-1&&Ce(i,er)){
var g=ee(f,2).charCodeAt(0);if(g!==w+9&&g!==w+28&&g!==_+9&&g!==_+28||n.isAnimate())return Ce(i,Or)?Q(f)+"ель":f+"ь"
;var m=Z(f);return $(f,2)+H("е",m)+m}return d()}var Tr=function(){return o(function e(){f(this,e),l(this,"sd",we())},[{
key:"decline",value:function(e,n,r){
var t=ce.create(e),i=r?B(r.charAt(0))!==r.charAt(0):t.lower().charCodeAt(0)!==t.text().charCodeAt(0),u=kr(this,t,n,r)
;return void 0===u[0]?u:X(i,u)}},{key:"pluralize",value:function(e){var n=ce.create(e)
;return n.isPluraleTantum()?[n.text()]:X(n.lower().charCodeAt(0)!==n.text().charCodeAt(0),Zn(this,n))}},{
key:"getLocativeForms",value:function(e){var n=this,r=ce.create(e),t=r.getDeclension();if(t>=0&&t<=3){
var i=on.get(cn(r));if(i instanceof Array)return i.map(function(e){return new m(function(e){switch(1+(e>>3&7)){case b.V:
return"в";case b.VO:return"во";case b.NA:return"на"}}(e),function(e,n,r,t){switch(n){case 0:return tn(e,r,6);case 1:
return _n(e,r,t);case 2:return un(e,r,6);case 3:return nn(e,r,6)}}(n,t,r,W(e)),e>>6)})}return[]}}])}()
;function kr(e,n,r,t){var i=jr(e,n,r,t);return i instanceof Array?i:[i]}function jr(e,n,r,t){var u=n.text(),a=i(r)
;if(!t&&n.isASurname()&&n.lower().includes("-"))return n.text().split("-").map(function(r){
if(""===r||fe.has(r.toLowerCase()))return r;var t=jr(e,n.derive(r),a,void 0);return Array.isArray(t)?t[0]:t}).join("-")
;var s=n.getDeclension();if(n.isIndeclinable())return u;if(n.isPluraleTantum())return xr(e,n,a,u)
;if(t)return xr(e,n,a,t);switch(s){case-1:return u;case 0:return tn(e,n,a);case 1:return bn(e,n,a);case 2:
return un(e,n,a);case 3:return nn(e,n,a)}}e.CASES=n,e.Case=r,e.Engine=Tr,e.Gender=a,e.Lemma=ce,e.LocativeForm=m,
e.LocativeFormAttribute=y,e.createLemma=function(e){return ce.create(e)},e.createLemmaOrNull=function(e){
return ce.createOrNull(e)}});
//# sourceMappingURL=RussianNouns.umd.js.map
