/*!
  RussianNounsJS v3.0.0-beta.0-SNAPSHOT
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
!function(n,e){
"object"==typeof exports&&"undefined"!=typeof module?e(exports):"function"==typeof define&&define.amd?define(["exports"],e):e((n="undefined"!=typeof globalThis?globalThis:n||self).RussianNouns={})
}(this,function(n){"use strict"
;var e=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),r=Object.freeze({
NOMINATIVE:e[0],GENITIVE:e[1],DATIVE:e[2],ACCUSATIVE:e[3],INSTRUMENTAL:e[4],PREPOSITIONAL:e[5],LOCATIVE:e[6]
}),t=Object.fromEntries(e.map(function(n,e){return[n,e]}));function u(n){return"number"==typeof n?n:t[n]}
var i=Object.freeze(["женский","мужской","средний","общий"]),a=Object.freeze({FEMININE:i[0],MASCULINE:i[1],NEUTER:i[2],
COMMON:i[3]});function s(n,e){(null==e||e>n.length)&&(e=n.length);for(var r=0,t=Array(e);r<e;r++)t[r]=n[r];return t}
function f(n,e){if(!(n instanceof e))throw new TypeError("Cannot call a class as a function")}function c(n,e){
for(var r=0;r<e.length;r++){var t=e[r];t.enumerable=t.enumerable||!1,t.configurable=!0,"value"in t&&(t.writable=!0),
Object.defineProperty(n,E(t.key),t)}}function o(n,e,r){return e&&c(n.prototype,e),r&&c(n,r),
Object.defineProperty(n,"prototype",{writable:!1}),n}function h(n,e){
var r="undefined"!=typeof Symbol&&n[Symbol.iterator]||n["@@iterator"];if(!r){if(Array.isArray(n)||(r=v(n))||e){r&&(n=r)
;var t=0,u=function(){};return{s:u,n:function(){return t>=n.length?{done:!0}:{done:!1,value:n[t++]}},e:function(n){
throw n},f:u}}
throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
}var i,a=!0,s=!1;return{s:function(){r=r.call(n)},n:function(){var n=r.next();return a=n.done,n},e:function(n){s=!0,i=n
},f:function(){try{a||null==r.return||r.return()}finally{if(s)throw i}}}}function l(n,e,r){
return(e=E(e))in n?Object.defineProperty(n,e,{value:r,enumerable:!0,configurable:!0,writable:!0}):n[e]=r,n}
function d(n){return function(n){if(Array.isArray(n))return s(n)}(n)||function(n){
if("undefined"!=typeof Symbol&&null!=n[Symbol.iterator]||null!=n["@@iterator"])return Array.from(n)
}(n)||v(n)||function(){
throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
}()}function E(n){var e=function(n,e){if("object"!=typeof n||!n)return n;var r=n[Symbol.toPrimitive];if(void 0!==r){
var t=r.call(n,e);if("object"!=typeof t)return t;throw new TypeError("@@toPrimitive must return a primitive value.")}
return String(n)}(n,"string");return"symbol"==typeof e?e:e+""}function v(n,e){if(n){if("string"==typeof n)return s(n,e)
;var r={}.toString.call(n).slice(8,-1);return"Object"===r&&n.constructor&&(r=n.constructor.name),
"Map"===r||"Set"===r?Array.from(n):"Arguments"===r||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?s(n,e):void 0}}
function S(n){var e,r=new Set,t=0,u=h(n);try{for(u.s();!(e=u.n()).done;){t+=e.value,r.add(t)}}catch(n){u.e(n)}finally{
u.f()}return r}function p(n){return 1<<n}function g(n,e,r){this.preposition=n,this.word=e,this.attributes=r}
var m=Object.freeze({CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,
RESOURCE:128,CONDITION:256,EXPOSURE:p(9),MOTION:p(10),EVENT:p(11),WITH_ADJECTIVE:p(12),WITHOUT_ADJECTIVE:p(13)
}),b=Object.freeze({V:1,VO:2,NA:3});function y(n,e,r){return r<<6|(n-1&7)<<3|e-1&7}function A(n){return 1+(7&n)}
var W="а".charCodeAt(0),w="А".charCodeAt(0),_="ё".charCodeAt(0),O="Ё".charCodeAt(0),C=1025===O,I=C?1024:O,N=C?1039:O,T=C?1104:_,x=C?1119:_,k=T-I
;function j(n){var e=n.charCodeAt(0),r=e-W;return e===_?32:r===(31&r)?1<<r:0}function M(n,e){return 0!==(n&j(e))}
var U=function(n){for(var e=0,r=0;r<n.length;r++)e|=j(n[r]);return e}("аеиоуыэюя"),P=67108863&~U,L=512^P;function V(n){
return M(U,n)}function R(n){return n.split("").filter(V).length}function z(n){
for(var e=5381,r=n.length,t=0;t<r;t++)e=33*e+n.charCodeAt(t)|0;return e>>>0}function D(n){
var e=n.replaceAll("ё","е"),r=e.length%2,t=1,u=5381;function i(){u=(33*u+(255&r))%4294967296,r>>=8,t-=8}var a,s=h(e)
;try{for(s.s();!(a=s.n()).done;){var f=a.value.charCodeAt(0)-W&31;r|=f<<t,(t+=5)>=8&&i()}}catch(n){s.e(n)}finally{s.f()}
t>0&&i();var c=e.charCodeAt(0)%2;return 2*(2147483647&u)+c}function F(n){for(var e=0;e<n.length;e++){
var r=n.charCodeAt(e);if(r>=w&&r<=w+31||r>=I&&r<=N)break;if(e===n.length-1)return n}
for(var t=new Array(n.length),u=0;u<n.length;u++){var i=n.charCodeAt(u);i>=w&&i<=w+31?i+=32:i>=I&&i<=N&&(i+=k),t[u]=i}
return String.fromCharCode.apply(null,t)}function B(n){if(C)return n.toLowerCase()
;for(var e=new Array(n.length),r=0;r<n.length;r++){var t=n.charCodeAt(r)
;t>=w&&t<=w+31||t>=65&&t<=90?t+=32:t>=I&&t<=N&&(t+=k),e[r]=t}return String.fromCharCode.apply(null,e)}function q(n,e){
return e===B(e)?n:function(n){for(var e=new Array(n.length),r=0;r<n.length;r++){var t=n.charCodeAt(r)
;t>=W&&t<=W+31?t-=32:t>=T&&t<=x&&(t-=k),e[r]=t}return String.fromCharCode.apply(null,e)}(n)}function G(n){
if(0===n.length)return"";var e=n.charCodeAt(0)
;return e>=W&&e<=W+31?String.fromCharCode(e-32)+n.slice(1):e>=T&&e<=x?String.fromCharCode(e-k)+n.slice(1):n}
function H(n,e){return n?e.map(G):e}function J(n){return n.replaceAll("ё","е").replaceAll("Ё","Е")}function X(n,e){
return n.substring(0,n.length-e)}function Y(n,e){return n.substring(n.length-e)}function $(n){return X(n,1)}
function K(n){return Q(n,1)}function Q(n,e){return n[n.length-e]||""}function Z(n,e){return 1===e.length&&n.includes(e)}
function nn(n,e){return e.some(function(e){return n.endsWith(e)})}var en=function(){function n(e){f(this,n),
e instanceof n?(this._txt=e._txt,
this._lc=e._lc,this._hash=e._hash,this._flags=e._flags):(e.pluraleTantum?this._flags=5:this._flags=1+i.indexOf(e.gender),
this._txt=e.text,this._lc=B(e.text),this._hash=D(this._lc),this._flags|=8*(1&e.indeclinable),
this._flags|=16*(1&e.animate),this._flags|=32*(1&e.surname),this._flags|=64*(1&e.name),this._flags|=128*(1&e.transport),
this._flags|=p(16)*(2+function(n,e,r,t){if(e)return-2;if(t)return-1;var u=K(n);switch(r){case 1:
return"а"===u||"я"===u?2:M(P,u)?-1:3;case 2:return"а"===u||"я"===u?2:"путь"===n?0:1;case 3:
return["дитя","полудитя"].includes(n)?0:"мя"===Y(n,2)?3:1;case 4:return"а"===u||"я"===u?2:"и"===u?-1:1;default:return-2}
}(this._lc,e.pluraleTantum,rn(this),e.indeclinable)))}return o(n,[{key:"equals",value:function(e){
return e instanceof n&&this._flags===e._flags&&this.lower()===e.lower()}},{key:"text",value:function(){return this._txt}
},{key:"lower",value:function(){return this._lc}},{key:"isPluraleTantum",value:function(){return 5==(7&this._flags)}},{
key:"getGender",value:function(){var n=rn(this);if(n>=1&&n<=4)return i[n-1]}},{key:"isIndeclinable",value:function(){
return!!(8&this._flags)}},{key:"isAnimate",value:function(){return!!(16&this._flags)||this.isASurname()||this.isAName()}
},{key:"isASurname",value:function(){return!!(32&this._flags)}},{key:"isAName",value:function(){return!!(64&this._flags)
}},{key:"isATransport",value:function(){return!!(128&this._flags)}},{key:"getDeclension",value:function(){
return(this._flags>>16)-2}},{key:"getSchoolDeclension",value:function(){var n=this.getDeclension()
;return 1===n?2:2===n?1:n}}],[{key:"create",value:function(n){if(n instanceof this)return n;var e=un(n)
;if(e)throw new Error(e);return Object.freeze(new this(n))}},{key:"createOrNull",value:function(n){
return null===un(n)?Object.freeze(new this(n)):null}}])}();function rn(n){return 7&n._flags}function tn(n,e){
var r=new en(n);return r._txt=e,r._lc=B(e),r._hash=D(r.lower()),Object.freeze(r)}function un(n){
if(null==n)return"No parameters specified."
;for(var e=0,r=["pluraleTantum","indeclinable","animate","surname","name","transport"];e<r.length;e++){var t=r[e]
;if(function(n){return null!=n&&"boolean"!=typeof n}(n[t]))return t+" must be boolean."}
if(null==n.text)return"A cyrillic word required.";if(!n.pluraleTantum){
if(null==n.gender)return"A grammatical gender required.";if(!i.includes(n.gender))return"Bad grammatical gender."}
return null}
var an=S([11720389,548,1024,1479,2622,2867,1222,2642,264,1328,137,123,397,65542229,212447047,31729170,8094836,1056,21701789,35520559,40358,21819,28248,119786,63892,31809,7356,74383,72369,5945,28902,90120738,21187517,91925642,3054826,1600765,65934,30948851,5569212,4205640,5412804,6787095,9749916,3940084,1511466,1303038,16090470,1376628,49919694,3827522,37915959,14032615,28701924,224587434,637275762,51079457,391103676,24108070,158999424,232633267,6058815,66599250,692781441,816204112,55209380,72754,90006,80058,45564,67845,42548,27193,21401,139393,750335,170896,4424,1566,6264,154969,17292,17229,175112,83011,117872,4183,13065,108972,108088,343663,66210,334,17090,380271,283272,59007,35796,230801,1067156,19992,157124,12433,252644,2626,23776,630482,531296,304718,90891,726,23116,47653,30493,167310,50156,123071,477118,241821,55660,908992,534269,205157,11218,2490,660,66391,46856,847526,68710,8450,36630,15642,109864,41716,354482,79820,51876,97325,5506,46436,191803,3957,40876,126323,2347821,338490,73216,475569,87602,29642,4220,10760,16896,50156,17424,35178,167244,126786,33643,30488,65045,35961,51453,55660,4,152461,138332,1958,34200,3709,61381,17424,30158,80591,11218,44099,260487]),sn=S([11720389,548,1024,1060,4,5904,1848,4404,330555234,4691346,3365076,1045362,7414584,960432,10564312,253286,16178203,4357,4355,11350,31120,5248,40591,62367,54057,50487,13069,3664,39764,10263,3002,5810,8844,24551,4091,56761,21785,30553,55147139,15960625,1933097,12258067,16302047,54210486,45688435,1659767,4813249,33577763,2501798,10056946,672528,14209351,2012340,1655412,4652736,62568,148698,21186,71129124,260014161,108045611,1007583269,2026464,22799532,750068913,1499532,1285428194,74598,22348,6599,132273,309821,156816,397448,179394,148036,100257,21779,11218,36631,345954,50442,104394,2724,112115,30690,10552,31377,11286,7168,14612,51480,116537,192258,163145,65604,97951,1363157,212810,431243,2622,425588,275284,150351,570568,244701,16659,26136,130134,11040,159389,728373,3476,726,1290392,224730,189158,11218,2490,10750,21608,143747,65974,664563,84036,16283,17424,5758,45080,33066,1782,90658,37101,56107,233163,14216,5518,179264,2525,146957,111342,80594,2309,4217,25432,26905,29980,518951,1458289,523705,4202,477865,149368,126310,47828,212678,22744,269176,179119,4399,35997,69696,41777,41,127336,4202,73153,46372,114255,126869,23630,11218]),fn=function(){
function n(){f(this,n),this._filter=new Uint8ClampedArray(512)}return o(n,[{key:"addInteger",value:function(n){
this._filter[hn(cn(n))]|=ln(cn(n)),this._filter[hn(on(n))]|=ln(on(n))}},{key:"hasInteger",value:function(n){
return!!(this._filter[hn(cn(n))]&ln(cn(n)))&&!!(this._filter[hn(on(n))]&ln(on(n)))}},{key:"clone",value:function(){
var e=new n;return e._filter=Uint8ClampedArray.from(this._filter),e}}])}();function cn(n){return 4095&n}function on(n){
return 4095&(n>>>12^n>>>24)}function hn(n){return n>>>3}function ln(n){return 1<<7-(7&n)}var dn,En=(dn=new fn,
an.forEach(function(n){return dn.addInteger(n)}),sn.forEach(function(n){return dn.addInteger(n)}),Object.freeze(dn))
;function vn(){var n=new Map,e=En.clone(),r=function(n){return 4294967296*(31&n._flags)+n._hash},t=function(n){
return n.lower().indexOf("ё")+1&255},i=function(e){var u=65504&e._flags,i=function(e){var t=n.get(r(e))
;return t instanceof Array?t:[]}(e).filter(function(n){return(n[0]&u)<=u}),a=i.filter(function(n){return n[0]>>16===t(e)
});return a.length?a[0][1]:i.length?i[0][1]:void 0},a=function(n){switch(n){case"E":return[!0];case"e":return[!0,!1]
;case"b":case"s":return[!1,!0];default:return[!1]}};return{put:function(u,i){var a=i.split("-"),s=function(n,e){
return n.length!==e||n.split("").some(function(n){return!"SsbeE".includes(n)})}
;if(2!==a.length||s(a[0],7)||s(a[1],6))throw new Error("Bad settings format.");var f=en.create(u),c=r(f),o=n.get(c)
;o instanceof Array||(o=[],n.set(c,o));var h=65535&f._flags|t(f)<<16,l=o.find(function(n){return h===n[0]})
;l?l[1]=i:o.push([h,i]),e.addInteger(f._hash)},hasStressedEndingSingular:function(n,r){if(e.hasInteger(n._hash)){
var t=u(r);if(t>=0){var s=i(n);if(s){var f=s.split("-")[0];return a(f[t])}if(2===rn(n)){
if(an.has(n._hash))return a("SEESEEE"[t]);if(sn.has(n._hash))return a("SEEEEEE"[t])}}}return[]},
hasStressedEndingPlural:function(n,r){if(e.hasInteger(n._hash)){var t=u(r);if(t>=0&&t<6){var s=i(n);if(s){
var f=s.split("-")[1];return a(f[t])}if(2===rn(n)&&(an.has(n._hash)||n.isAnimate()&&sn.has(n._hash)))return a("E")}}
return[]}}}function Sn(n){var e,r=new Map,t=h(n);try{
for(t.s();!(e=t.n()).done;)for(var u=e.value,i=r,a=u.length-1;a>=0;a--){var s=u.charCodeAt(a);if(a>0){var f=i.get(s)
;if(0===f)break;void 0===f&&i.set(s,new Map),i=i.get(s)}else i.set(s,0)}}catch(n){t.e(n)}finally{t.f()}return r}
function pn(n,e){for(var r=e,t=n.length-1;t>=0;t--){var u=n.charCodeAt(t);if(!r.has(u))return!1;var i=r.get(u)
;if(0===i)return!0;r=i}return!1}
var gn=Sn(["ое","нький","ский","ской","лстой","отой","утой","евой","овой","живой"]),mn=Sn(["ее","ое","нький","ский","ской","лстой","отой","утой"]),bn=Sn(["евой","овой","отой","живой"]),yn=Sn(["шний","жний","щий","ший","жий","чий"]),An=["божий","ажий","яжий","ужий","южий","бульдожий","кабарожий","медвежий","носорожий","миножий"],Wn=Sn(An),wn=Sn(An.map(function(n){
return X(n,2)+"ьи"
})),_n=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(D)),On=new fn
;_n.forEach(function(n){return On.addInteger(n)})
;var Cn=Sn(["овёс","ковёр","костёр","шатер","шатёр","козел","козёл","котел","котёл","орел","орёл","осел","осёл","узел","уголь","чок","ешок","хол"])
;function In(n,e){var r=K(e);if(M(512|U,r)){if(M(U,Q(e,2))){var t=X(n,2);return pn(e,Wn)?t+q("ь",t):t}
if("й"!==r)return $(n)}return n}var Nn=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"]
;function Tn(n,e,r){var t,u=n.text(),i=K(e),a=j(i);return(9748|U|1<<28)&a&&((512|U)&a?t=function(n,e,r){var t=Q(e,2)
;return"ь"===t||"о"===r&&M(2504708,t)?$(n):In(n,e)}(u,e,i):"к"===i?t=function(n,e,r){
return n.length>=4&&nn(e,["рёк","нёк","лёк"])&&!1!==r?X(n,2)+"ьк":e.endsWith("ёк")&&M(U,Q(e,3))?X(n,2)+"йк":void 0
}(u,e,r):"ь"===i?t=function(n,e,r){
return _n.has(n._hash)||pn(r,Cn)?X(e,3)+Q(e,2):r.endsWith("ень")&&2===rn(n)&&!nn(r,Nn)?X(e,3)+"н":$(e)
}(n,u,e):(["лёд","лед","лён"].includes(e)||"лев"===e&&n.isAnimate())&&(t=X(u,2)+q("ь",Q(u,2))+K(u))),
t||(t=function(n,e,r){
return!!(199680&r)&&pn(e,Cn)&&!["новосел","новосёл"].includes(e)||!!(2571270&r)&&(On.hasInteger(n._hash)&&_n.has(n._hash)||n.isAnimate()&&e.endsWith("посол"))
}(n,e,a)?X(u,2)+K(u):u),t}function xn(n,e){var r=$(n),t=$(e.lower());if("а"===K(t))return r
;if(nn(t,["зне","жне","гре","спе","мудре"])||Y($(t),3).split("").every(function(n){return M(L,n)})||e.isAName())return r
;if("ле"===Y(t,2)){var u=Q(t,3);return M(U,u)||"л"===u?$(r)+"ь":r}
return M(U,K(t))&&"и"!==K(t)?M(U,K($(t)))?X(n,2)+"й":nn(e.lower(),["месяц"])?r:X(n,2):r}
var kn=Sn(["лапоток","желток","нишок","ришок","ишек"]),jn=["поток","приток","переток","проток","биоток","электроток","восток","водосток","водоток","воток","знаток"],Mn=Sn(["пророк","обморок","волок"]),Un=new Set(["инок","исток","порок","сток","урок","заток","зарок","морок","сулок","щелок","амок","диплодок","монокок","экивок","лежебок","ничевок","едок","седок","артишок","электрошок","белосток","быстроток","ливнесток","прямоток","фототок"]),Pn=["ушок"]
;function Ln(n){
return!!(nn(n,["чек","шек"])&&n.length>=6)||(!!pn(n,kn)||!(!n.endsWith("ок")||n.length<4)&&(!!nn(n,Pn)||!Un.has(n)&&(!pn(n,Mn)&&(!nn(n,jn)&&(!M(U,Q(n,3))&&(M(U,Q(n,4))||nn(X(n,2),["ст","рт"])))))))
}function Vn(n,e,r){return(n.length?n:[!1]).map(function(n){return r(n?J(e):e,n)})}var Rn=0,zn=3,Dn={дочь:"дочерь",
мать:"матерь"};function Fn(n,e,r){var t=e.text(),u=e.lower()
;if(![Rn,zn].includes(r)&&Object.keys(Dn).includes(u))return Fn(n,tn(e,Dn[u]),r);var i=Tn(e,u);if(function(n){
return n.endsWith("полночь")||n.startsWith("пол")&&M(134217984,K(n))&&R(n)>=2}(u)&&(i="полу"+i.substring(3)),
"мя"===Y(u,2))switch(r){case Rn:case zn:return t;case 1:case 2:case 5:case 6:return i+"ени";case 4:return i+"енем"
}else switch(r){case Rn:case zn:return t;case 1:case 2:case 5:case 6:return i+"и";case 4:
return nn(u,["вошь","рожь","церковь"])?t+"ю":i+"ью"}}function Bn(n,e,r){var t=e.text(),u=e.lower()
;if(u.endsWith("путь"))return 4===r?$(t)+"ём":Fn(n,e,r);if(!u.endsWith("дитя"))throw new Error("unsupported");switch(r){
case 0:case 3:return t;case 1:case 2:case 5:case 6:return t+"ти";case 4:return[t+"тей",t+"тею"]}}function qn(n,e,r){
var t=e.text(),u=e.lower(),i=Tn(e,u),a=F(i),s=$(t),f=$(u),c=function(){return"я"===K(u)},o=function(){
return u.endsWith("ая")&&!(2===R(u)||M(U,K(a)))},h=function(){return u.endsWith("яя")&&!(2===R(u)||M(U,K(a)))
},l=["жая","шая"];switch(r){case 0:return t;case 1:
return h()||nn(u,l)?i+"ей":o()?i+"ой":e.isASurname()&&!u.endsWith("да")?s+"ой":u.endsWith("ничья")?s+"ей":c()||M(60818504,K(a))?s+"и":s+"ы"
;case 2:case 5:case 6:
return h()||nn(u,l)?i+"ей":o()?i+"ой":e.isASurname()&&!u.endsWith("да")?s+"ой":"ия"===Y(u,2)?s+"и":u.endsWith("ничья")?s+"ей":s+"е"
;case 3:return o()?i+"ую":h()?i+"юю":c()?s+"ю":s+"у";case 4:
return h()||nn(u,l)?i+"ею":o()?[i+"ой",i+"ою"]:c()||Z("жшчщц",K(a))&&!n.sd.hasStressedEndingSingular(e,r).includes(!0)?"и"===K(f)?s+"ей":[s+"ей",s+"ею"]:[s+"ой",s+"ою"]
}}var Gn=Sn(["ов","ев","ёв","ин","ын"]),Hn=function(n,e){for(var r=e,t=0;t<n.length;t++){var u=n.charCodeAt(t),i=r
;(r=new Map).set(u,i)}return r}("ы",Gn);function Jn(n){return n.filter(function(e,r){return n.indexOf(e)===r})}
function Xn(n){var e=1&n.lower().includes("ё");return 4294967296*((65535&n._flags)<<1|e)+n._hash}
var Yn=Object.freeze(function(){var n=new Map,e={gender:a.MASCULINE},r={gender:a.MASCULINE,animate:!0}
;function t(e,r,t,u,i){var a,s=u.split(","),f=i instanceof Array?i:[2],c=h(s);try{for(c.s();!(a=c.n()).done;){
var o=a.value;e.text=o;var l=Xn(en.create(e)),d=n.get(l);d||(d=[],n.set(l,d));var E,v=h(t);try{
for(v.s();!(E=v.n()).done;){var S,p=E.value,g=h(f);try{for(g.s();!(S=g.n()).done;){var m=S.value;d.push(y(p,m,r))}
}catch(n){g.e(n)}finally{g.f()}}}catch(n){v.e(n)}finally{v.f()}}}catch(n){c.e(n)}finally{c.f()}}
var u=[b.V],i=[b.VO],s=[b.NA];t(e,p(0),u,"мозг,пруд,стог,таз,год"),t(e,p(0),i,"рот"),t(e,p(4),u,"год"),
t(e,p(0),u,"гроб"),t(e,p(0),i,"гроб",[1]),t(e,p(1),u,"ад,бор,лес,порт,аэропорт,рай,сад,детсад,тыл,низ,хлев"),
t(e,p(2),u,"круг,полк,артполк,ряд,род,строй,лад"),t(e,p(3),s,"баз,берег,бережок,вал,кон,круг,луг,пол,яр"),
t(e,p(4),s,"век,день"),t(e,p(4),u,"час"),t(e,p(4),s,"корень"),t(r,p(5),s,"вор"),
t(e,p(5),s,"повод,бочок,борт,воз,горб,кол,мост,плот,сук,хуй"),t(e,p(5),s,"крюк,болт",[1,2]);var f=",мёд,мех,пар,пух"
;t(e,p(6),u,"дым,жир,мел,пушок"+f),t(e,p(7),s,"газ,клей,спирт"+f),t(e,p(8),u,"бой,бред,быт,долг,плен,пыл,сок,ход,лад"),
t(e,p(9),u.concat(s),"вид"),t(e,p(9),s,"слух,счёт,ветер,ветр,свет"),t(e,p(10),s,"ход,бег,вес"),t(e,p(10)|p(12),s,"шаг"),
t(e,p(11),s,"бал,пир"),t(e,p(8),s,"дух,плав"),t(e,p(10)|p(12),s,"газ"),t(e,p(0),u,"глаз,зоб,нос,шкаф"),
t(e,p(0),i,"лоб"),t(e,p(5),s,"глаз,лоб,нос,шкаф,холм");var c="бок,верх,зад,угол";return t(e,p(1),u,c),t(e,p(5),s,c),
t(e,p(1)|p(13),u,"край"),t(e,p(5)|p(13),s,"край"),t(e,p(3),s,"лёд,мох,снег"),t(e,p(6),i,"лёд,лён,мох"),
t(e,p(6),u,"снег"),n
}()),$n=Sn(["аговенье","агорье","адобье","ажье","алеванье","амье","апанье","арканье","ародье","асничанье","атишье","баханье","бежье","берье","бличье","борье","бровье","варканье","варье","вежье","виканье","вканье","влянье","водье","ворье","готанье","датье","дглавье","дглазье","длобье","дничанье","довье","долье","донье","ебесье","ебье","евье","езделье","ездумье","елканье","ельничанье","емелье","емье","енежье","ерганье","ережье","ерничанье","есчастье","еумье","жгорье","ждье","жичье","жничанье","звременье","зганье","згорье","здумье","зеканье","зерье","зничанье","зножье","зовье","зонье","ибрежье","иволье","ивье","иликанье","имье","иречье","ирканье","йканье","йничанье","калье","керье","кобитье","ковье","колье","косье","лаканье","латье","лачье","лесье","лечье","лиганье","лобитье","лопье","лыканье","ляденье","марье","мелье","местье","мканье","мничанье","мовье","молье","морье","мыханье","настье","нданье","нежье","нилье","нничанье","новье","носье","ноугодье","нутье","ныканье","ньканье","оверканье","огодье","огорье","одгорье","озговенье","озье","оконье","олованье","оловье","олянье","оманье","оровье","орье","оселье","остье","отье","паченье","печье","плянье","полосье","полье","порье","путье","раханье","релье","репье","ресенье","ретье","ржье","риканье","рисловье","ритье","ричье","ркованье","рожье","ронье","роречье","ротанье","рочье","рсканье","рсье","руканье","рупанье","ручье","рядье","селье","сничанье","солье","счестье","тарье","тачье","тепье","терье","тланье","тничанье","товье","тожье","толье","топанье","торужье","травье","тродье","туканье","убье","углазье","угорье","улье","ульканье","улянье","упанье","урачье","уречье","урканье","уровье","урье","усничанье","устье","фтанье","хиканье","ховье","холетье","хотанье","хтанье","церье","часье","челье","чканье","шлянье","шничанье","шуканье","щелье","ыбье","ыганье","ылье","ырканье","ырье","юдье","юканье","юпанье","юханье","яканье","янченье","япье","ярье","ястье","ятованье","яуканье","яхтенье"]),Kn=new Set(["белье","варенье","вранье","жалованье","жилье","житье","зелье","копье","литье","мытье","нефтепродуктобеспеченье","несчастье","печенье","питье","продуктообеспеченье","промжилье","размытье","ружье","сельхозугодье","сеноугодье","сиденье","скопье","счастье","увечье","угодье","фоторужье","чутье","шитье"]),Qn=new Set(["ажиотаж","аппетит","атлас","бархат","бензин","беспорядок","бисер","блеск","бок","брак","бред","бульон","бурьян","век","верх","вес","вздор","вид","визг","виноград","воздух","воск","газ","гипс","глаз","год","голос","горох","горошек","гравий","град","грохот","деготь","дёготь","джин","долг","дом","доход","дух","дым","дымок","жар","жемчуг","жир","загар","задор","запах","звон","известняк","изюм","ил","иней","йод","капитал","картон","квас","керосин","кефир","кипяток","кисель","клей","кокаин","компот","коньяк","корм","край","крахмал","крем","крик","крюк","ладан","лак","лед","лёд","лес","лет","лёт","ликер","ликёр","лимонад","лом","лук","лязг","мазут","майонез","мак","маринад","материал","мах","мед","мёд","мел","мех","мир","можжевельник","мозг","мороз","мох","мусор","мякиш","навоз","народ","низ","одеколон","отвар","пар","пепел","перец","песок","писк","покой","пол","помет","помёт","порох","порошок","портвейн","порядок","пот","правопорядок","промысел","простор","пух","пыл","раз","разбег","разгон","рассол","рис","риск","род","рокот","ром","рост","салат","самогон","сахар","свет","свист","сироп","скандал","скрежет","скрип","слух","смех","снег","снежок","сок","сор","соус","спирт","спор","срок","страх","стук","суп","сыр","табак","творог","товар","ток","толк","томат","топот","торф","трепет","треск","туман","убыток","уголек","уголёк","укроп","уксус","фарш","фосфор","характер","хворост","хлам","хмель","ход","холод","холодок","хохот","храп","хрен","хрип","хруст","цемент","чад","чай","час","чеснок","шаг","шарм","шелест","шелк","шёлк","шепот","шёпот","шик","шиповник","шоколад","шорох","шум","щебень","эфир","юмор","яд"]),Zn=new fn
;Qn.forEach(function(n){return Zn.addInteger(D(n))})
;var ne=Sn(["й","ие","иё"]),ee=Sn(["воробей","муравей","ручей","соловей","улей"]),re=Sn(["мой","ной","дой","шой","жой","рзой","осой","хой","латой","витой","литой","питой","житой","отой","утой","ятой","лагой","рагой","огой","угой","лубой","любой","илой","ылой","злой","малой","овой","евой","живой","ской","акой","укой","нний","ский","йкий","цкий","зкий","ткий","лкий","мкий","хкий","оркий","аркий","яркий","ький","ёкий","бокий","оокий","cокий","токий","ликий","дикий","укий","ыкий","який","пкий","дкий","бкий","нкий","жкий","чкий","гкий","овкий","авкий"])
;function te(n,e){return"ый"===Y(e,2)||(e.endsWith("кривой")||pn(e,re))&&R(e)>=2}
var ue=Sn(["ий","ие","чье","тье","дье","вье","бье","жалованье","енье","ружье","божье","верье","мужье"]),ie=Sn(["вое","лое","мое","ное","рое","тое","той","ый"])
;function ae(n,e,r){
var t=e.text(),u=e.lower(),i=K(u),a=n.sd.hasStressedEndingSingular(e,r),s=Tn(e,u,a[0]),f=$(t),c=fe(u)
;c&&(s="полу"+s.substring(3),f="полу"+f.substring(3));var o=F(s),h=function(){return c&&u.endsWith("я")||oe(u)
},l=pn(u,ne),d=function(){return pn(u,ee)?$(f)+q("ь",K(f)):f},E=function(){return Z("чщ",K(o))},v=function(){
return!e.isAnimate()&&Zn.hasInteger(e._hash)&&Qn.has(u)};function S(n){
return v()?("й"===i?n.push($(t)+q("ю",K(t))):"ь"===i?u.endsWith("ень")||u.endsWith("оть")?n.push(t.slice(0,-3)+t.slice(-2,-1)+q("ю",K(t))):n.push($(t)+q("ю",K(t))):n=n.concat(Vn(a,s,function(n){
return n+q("у",K(n))})),n):n}switch(r){case 0:return t;case 1:switch(i){case"и":case"ы":if(c)return se(n,e,r,u);break
;case"й":case"е":if(l&&e.isASurname()||te(0,u)||pn(u,gn))return s+"ого";if(pn(u,yn)||u.endsWith("ее"))return s+"его"
;case"ё":case"я":case"ь":if(l)return S([d()+"я"]);if(h()&&!E())return S([s+"я"]);break;case"ц":var p=[xn(t,e)+"ца"]
;return v()&&p.push(xn(t,e)+"цу"),p;case"к":if(Ln(u)){var g=[$(f)+"ка"];return v()&&g.push($(f)+"ку"),g}break;case"о":
if(nn(u,["шко"])&&2===rn(e))return f+"и"}return S(e.isASurname()||-1===o.indexOf("ё")?[s+"а"]:Vn(a,s,function(n){
return n+"а"}));case 2:switch(i){case"и":case"ы":if(c)return se(n,e,r,u);break;case"й":case"е":
if(l&&e.isASurname()||te(0,u)||pn(u,gn))return s+"ому";if(pn(u,yn)||u.endsWith("ее"))return s+"ему";case"ё":case"я":
case"ь":if(l)return d()+"ю";if(h()&&!E())return s+"ю";break;case"ц":return xn(t,e)+"цу";case"к":
if(Ln(u))return $(f)+"ку"}return e.isASurname()||-1===o.indexOf("ё")?s+"у":Vn(a,s,function(n){return n+"у"});case 3:
return 3===rn(e)||Z("иы",i)&&c?t:e.isAnimate()?ae(n,e,1):t;case 4:switch(i){case"и":case"ы":if(c)return se(n,e,r,u)
;break;case"й":case"е":case"ё":case"я":case"ь":if(l&&e.isASurname()||pn(u,mn))return pn(u,ie)?s+"ым":s+"им"
;if(te(0,u))return"и"===Q(u,2)||u.endsWith("хой")?s+"им":s+"ым";if(pn(u,bn))return s+"ым";if(pn(u,yn))return s+"им"
;if(l)return d()+"ем";if(u.endsWith("це"))return t+"м";break;case"ц":return Vn(a,t,function(n,r){
return r?xn(n,e)+"цом":xn(n,e)+"цем"});case"к":if(Ln(u))return $(f)+"ком";break;case"н":case"в":
if(e.isASurname()&&pn(u,Gn))return t+"ым"}return h()||Z("жшчщ",K(o))?Vn(a,s,function(n,e){return e?n+"ом":n+"ем"
}):e.isASurname()||-1===o.indexOf("ё")?s+"ом":Vn(a,s,function(n){return n+"ом"});case 6:if("полпути"===u)return t
;var m=Yn.get(Xn(e));if(m)return Jn(m.map(function(n){return A(n)})).map(function(r){return ce(n,e,r)});case 5:
switch(i){case"и":if("полпути"===u)return t;case"ы":if(c)return se(n,e,r,u);break;case"й":case"е":case"ё":case"я":
case"ь":if(l&&e.isASurname()||te(0,u)||pn(u,gn))return s+"ом";if(pn(u,yn)||u.endsWith("ее"))return s+"ем"
;if(nn(u,["воробей"])){var b=$(f);return b+q("ье",K(b))}if(u.endsWith("ье")&&(Kn.has(J(u))||pn(J(u),$n)))break
;if(pn(u,ue)||u.endsWith("ье"))return f+"и";if("й"===i||"иё"===Y(u,2))return d()+"е";break;case"ц":return xn(t,e)+"це"
;case"к":if(Ln(u))return $(f)+"ке"}return e.isASurname()||-1===o.indexOf("ё")?s+"е":Vn(a,s,function(n){return n+"е"})}}
function se(n,e,r,t){var u=function(){return"полминуты"!==t?"полу"+e.text().substring(3):e.text()}
;return"полпути"===t?Bn(n,tn(e,$(u())+"ь"),r):t.endsWith("зни")||t.endsWith("сти")?Fn(n,tn(e,$(u())+"ь"),r):qn(n,tn(e,$(u())+("ни"===Y(t,2)?"я":"а")),r)
}function fe(n){if(n.startsWith("пол")&&M(2550137089,K(n))&&"л"!==n[3]&&R(n)>=2){
var e=n.substring(3),r=e.search(/[а-яё]/);return r>=0&&M(P,e[r])}return!1}function ce(n,e,r){if(2===r){
var t=e.text(),u=e.lower(),i=Tn(e,u),a=$(t),s=fe(u)&&u.endsWith("я")||oe(u)
;return"й"===K(u)?J(a)+"ю":s?J(i)+"ю":Ln(u)?J($(a))+"ку":J(i)+"у"}if(1===r)return ae(n,e,5)}function oe(n){
return"ь"===K(n)&&!n.endsWith("господь")||Z("её",K(n))&&!nn(n,["це","же"])}for(var he=l(l(l({},2,{all:{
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
}),le=new fn,de=0,Ee=Object.values(he);de<Ee.length;de++)for(var ve=Ee[de],Se=0,pe=Object.values(ve);Se<pe.length;Se++)for(var ge=pe[Se],me=0,be=Object.keys(ge);me<be.length;me++){
var ye=be[me];le.addInteger(D(ye))}
var Ae=["зять","деверь","друг","брат","собрат","стул","брус","обод","полоз","струп","подмастерье","якорь","перо","шило"],We=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),we=Sn(["округ","остров","отпуск","паспорт","парус","поезд","погреб","рукав","цех"]),_e=Sn(["повар","юнкер"]),Oe=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),Ce=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"]),Ie=["крюк","лист","лоскут","повод","прут","сук","учитель","флигель","штабель"],Ne=["клин","колос","ком","край","соболь"],Te=["дерево","звено","крыло"],xe=["безделье","варенье","воскресенье","жалованье","запястье","застолье","затишье","здоровье","зелье","изголовье","новоселье","одночасье","печенье","платье","побережье","поголовье","подворье","подземелье","подполье","поместье","предплечье","раздумье","сиденье","средневековье","увечье","угодье","устье"],ke=["воробей","муравей","ручей","соловей","улей","жеребей","ирей","репей","чирей"]
;function je(n){return"барин"===n}function Me(n,e,r,t,u){var i=n.sd.hasStressedEndingPlural(e,0).map(function(n){
return!n});return i.length?i.map(function(n){return n?1===t.replace(/[^её]/g,"").length?u((e=r,i=t,
a=Math.max(i.lastIndexOf("е"),i.lastIndexOf("ё")),s=q("ё",e[a]),e.substring(0,a)+s+e.substring(a+1))):u(r):u(J(r))
;var e,i,a,s}):[u(r)]}function Ue(n,e,r,t,u,i,a,s){var f=[],c=function(){
return(i.endsWith("евич")||i.endsWith("евна"))&&i.indexOf("ье")>=0};function o(){
var n=s,e=F(n).indexOf("ье"),r=q("и",n[e]);return n.substring(0,e)+r+n.substring(e+1)}
return M(60818504,K(u))||Z("яйь",K(i))||nn(i,["сосед"])?c()?(f.push(o()+"и"),
f.push(s+"и")):f.push.apply(f,d(Vn(a,s,function(n){return n+"и"
}))):"ц"===K(i)?f.push(xn(r,e)+"цы"):c()?(f.push(o()+"ы"),f.push(s+"ы")):f.push.apply(f,d(Vn(a,s,function(n){
return n+"ы"}))),f}function Pe(n,e){var r=e.text(),t=e.lower(),u=n.sd.hasStressedEndingPlural(e,0),i=Tn(e,t,u[0]),a=F(i)
;if(t.endsWith("яя"))return[X(r,2)+"ие"];var s=("й"===K(t)||M(U,K(t)))&&M(U,K($(t)))?$(r):i,f=function(n,e){
if(le.hasInteger(n._hash)){var r=rn(n),t=n.isAnimate(),u=he[r];if(u){var i=u.animateOnly
;if(t&&i&&i.hasOwnProperty(e))return i[e].slice();var a=u.all;return a&&a.hasOwnProperty(e)?a[e].slice():void 0}}}(e,t)
;if(f)return f;var c=rn(e),o=e.getDeclension();if(-1===o)return[r];if(0===o){if("путь"===t)return["пути"]
;if(t.endsWith("дитя"))return[X(r,3)+"ети"];throw new Error("unsupported mixed declension word")}
return 1===o?function(n,e,r,t,u,i,a,s,f){
var c=[],o="ь"===K(i)?u:"к"===K(i)?$(u)+"чь":"г"===K(i)?$(u)+"зь":"й"===K(t)?$(r):nn(t,["рь","ль"])?u:u+"ь"
;if(Ae.includes(t))return c.push(o+"я"),Jn(c);if(2===f){var h=function(n){
return"сын"===n?"сын":"человек"===n?"человек":null}(t);if("сын"===h)return c.push("сыновья"),
c.push.apply(c,d(Ue(0,e,r,0,i,t,a,s))),Jn(c);if("человек"===h)return c.push("люди"),
c.push.apply(c,d(Ue(0,e,r,0,i,t,a,s))),Jn(c);if(function(n,e){return!!Ie.includes(n)||!("соболь"!==n||!e.isAnimate())
}(t,e))return c.push.apply(c,d(Ue(0,e,r,0,i,t,a,s))),c.push(o+"я"),Jn(c);if(function(n){return Ne.includes(n)
}(t))return c.push(o+"я"),Jn(c);var l=function(n){return We.has(n)?1:Oe.has(n)?3:Ce.has(n)?4:0}(t),E=function(n,e){
var r=e.isAnimate();return!r&&pn(n,we)||r&&pn(n,_e)}(t,e)
;return 0!==l||E?(4===l&&c.push.apply(c,d(Ue(0,e,r,0,i,t,a,s))),oe(t)?c.push.apply(c,d(Me(n,e,u,i,function(n){
return n+"я"}))):a.includes(!0)?c.push(J(u)+"а"):c.push(u+"а"),3===l&&c.push.apply(c,d(Ue(0,e,r,0,i,t,a,s))),
Jn(c)):e.isAnimate()&&(t.endsWith("анин")||t.endsWith("янин"))&&!e.isAName()||function(n){return"боярин"===n
}(t)||je(t)?(c.push(X(r,2)+"е"),je(t)&&c.push(X(r,2)+"ы"),Jn(c)):function(n){return"цыган"===n}(t)?(c.push(r+"е"),
Jn(c)):function(n){return"щенок"===n}(t)?(c.push(X(r,2)+"ки"),c.push(X(r,2)+"ята"),Jn(c)):function(n){
return!(!n.endsWith("ребёнок")&&!n.endsWith("ребенок")||n.endsWith("жеребёнок")||n.endsWith("жеребенок")||n.endsWith("ястребёнок")||n.endsWith("ястребенок"))
}(t)?(c.push(X(r,7)+"дети"),Jn(c)):function(n,e){return(n.endsWith("ёнок")||n.endsWith("енок"))&&e.isAnimate()
}(t,e)?(c.push(X(r,4)+"ята"),Jn(c)):t.endsWith("ёночек")&&e.isAnimate()?(c.push(X(r,6)+"ятки"),Jn(c)):function(n,e){
return n.endsWith("онок")&&Z("жшч",Q(n,5))&&e.isAnimate()}(t,e)?(c.push(X(r,4)+"ата"),Jn(c)):Ln(t)?(c.push(X(r,2)+"ки"),
Jn(c)):pn(t,yn)?(nn(t,An)?c.push(X(r,2)+"ьи"):c.push($(r)+"е"),
Jn(c)):te(0,t)?(t.endsWith("ый")||t.endsWith("ий")?c.push($(r)+"е"):t.endsWith("ой")&&!nn(t,["хой","ской"])?c.push(X(r,2)+"ые"):c.push(X(r,2)+"ие"),
Jn(c)):t.endsWith("его")?(c.push(X(r,3)+"ие"),Jn(c)):function(n){return ke.includes(n)}(t)?(c.push(X(r,2)+"ьи"),
Jn(c)):(c.push.apply(c,d(Ue(0,e,r,0,i,t,a,s))),Jn(c))}if(3===f){if(function(n){
return nn(n,["ко","чо"])&&!nn(n,["войско","облако"])}(t))return c.push($(r)+"и"),Jn(c);if(function(n){
return n.endsWith("имое")}(t))return c.push(u+"ые"),Jn(c);if(function(n){return n.endsWith("ее")
}(t))return c.push(u+"ие"),Jn(c);if(t.endsWith("ое"))return!function(n){return nn(n,["г","к","ж","ш","х"])
}(i)?c.push(u+"ые"):c.push(u+"ие"),Jn(c);if(function(n){return nn(n,["ие","иё"])}(t))return c.push(X(r,2)+"ия"),Jn(c)
;if(function(n){return nn(n,["ье","ьё"])}(t)){var v=X(r,2);return"е"!==K(t)||function(n){return xe.includes(n)
}(t)||c.push(v+"ия"),c.push(v+"ья"),Jn(c)}return function(n){return nn(n,Te)}(t)?(c.push(u+"ья"),Jn(c)):function(n){
return nn(n,["ле","ре"])}(t)?(c.push(u+"я"),Jn(c)):function(n,e){return n.endsWith("судно")&&e.isATransport()
}(t,e)?(c.push(X(r,2)+"а"),Jn(c)):(c.push.apply(c,d(Me(n,e,u,i,function(n){return n+"а"}))),function(n){
return n.endsWith("щупальце")}(t)&&c.push.apply(c,d(Ue(0,e,r,0,i,t,a,s))),Jn(c))}return c.push(u+"и"),Jn(c)
}(n,e,r,t,i,a,u,s,c):2===o?function(n,e,r,t,u,i,a,s){var f=[];if(function(n){return"заря"===n}(t))return f.push("зори"),
Jn(f);if(function(n){return n.endsWith("ая")&&!n.endsWith("свая")
}(t))return Z("жхчшщ",K(i))||nn(i,["вк","гк","ск","цк","ньк"])?f.push(u+"ие"):f.push(u+"ые"),Jn(f)
;return f.push.apply(f,d(Ue(0,e,r,0,i,t,a,s))),Jn(f)}(0,e,r,t,i,a,u,s):3===o?function(n,e,r,t,u,i,a,s,f){var c=[]
;if("мя"===Y(t,2))return c.push(u+"ена"),Jn(c);if(Object.keys(Dn).includes(t))return c.push($(Dn[t])+"и"),Jn(c)
;if(1===f)return c.push(s+"и"),Jn(c);"и"===K(s)?c.push(s+"я"):c.push(s+"а");return Jn(c)}(0,0,0,t,i,0,0,s,c):[r]}
var Le=Sn(["ли","си","би","ви","ди","ти","пи","ри","ни","фи","зи","ьи","ья","ия","ря","ля","ая","аи","ои","уи","эи","ыи","яи","ёи","юи","еи","ии"]),Ve=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],Re=["головы","громадины","детины","деревенщины","дохлятины","дубины","ехидины","жадины","зверины","идиотины","кислятины","молодчины","орясины","остолопины","сиротины","скотины","старейшины","старины","старшины","уродины"],ze=Sn(Re),De=["адреса","паспорта","поезда","цеха","снега","бункера","буфера","берега","вымпела","голоса","города","договора","жемчуга","колокола","короба","корпуса","крейсера","кузова","леса","мастера","номера","облачка","острова","отпуска","паруса","повара","погреба","пояса","провода","пропуска","рукава","сахара","свитера","сервера","счета","тормоза","холода","хутора","цвета","черепа","шторма","штуцера","юнкера","ястреба","суда","фельдшера","кучера","пристава"],Fe=Sn([].concat(De,["ктора","хтера"])),Be=new Set([].concat(De,["бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"])),qe=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),Ge=new Set(["гектары","рельсы"]),He=new Set([].concat(Re,["абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"])),Je=new fn
;Be.forEach(function(n){return Je.addInteger(z(n))}),qe.forEach(function(n){return Je.addInteger(z(n))}),
Ge.forEach(function(n){return Je.addInteger(z(n))});var Xe=new fn;He.forEach(function(n){return Xe.addInteger(z(n))})
;var Ye=Sn(["жи","ши","чи","ля","ли","чи","ри","ти","ди","сани","борщи","клещи","товарищи","плащи","прыщи","хрящи"]),$e=Sn(["братья","брусья","деревья","донья","звенья","клинья","клочья","коленья","колосья","колья","комья","крылья","крючья","листья","лоскутья","лохмотья","перья","платья","поводья","прутья","стулья","сучья","хлопья","шилья"]),Ke=Sn(["ишки","дружки","тки","папочки","дедушки","дядюшки","батюшки","катанки","петрушки","шестерки"]),Qe=Sn(["жки","шки","чки","рки","натки","хатки","ятки","етки","чётки","мки","нки","педки","илки"]),Ze=Sn(["шок","щок","жок","зок","аток","яток","еток"]),nr=Sn(["вна","вца","вцы","пла","дца","дра","судна","рки","рцы","тлы","рна","тна","енца","десны","дёсны","рёбра","ребра","сёдла","сосны"])
;function er(n){return Ve.includes(n)}
var rr=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],tr={2:0,3:1,4:2,5:3,6:4,7:4
},ur=[["ям","ам"],["ями","ами"],["ях","ах"]],ir={3:0,5:1,6:2,7:2
},ar=["жки","шки","чки","ножны"],sr=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],fr=["сестры","сёстры","серьги"],cr=["льц","сьм","деньг","ьк","йк","дьб","рьм"],or=Sn(["земли","петли","бли","пли","вли","туфли","вафли"]),hr=["зять","деверь"]
;function lr(n,e,r,t){var u=F(t),i=K(u),a=j(i),s=r+1;if(1===s||4===s&&!e.isAnimate())return t
;if(134217984&a)if(2===s||4===s){if(u.endsWith("овичи")||u.endsWith("евичи"))return $(t)+"ей"
;if((u.endsWith("вны")||u.endsWith("полусотни"))&&"овны"!==u)return X(t,2)+"ен";if("княжны"===u)return X(t,2)+"он"
}else if(5===s){if((u.endsWith("дети")||u.endsWith("люди"))&&!u.endsWith("нелюди"))return $(t)+"ьми"
;if(u.endsWith("вери")||u.endsWith("дочери"))return[$(t)+"ями",$(t)+"ьми"]}
var f=rn(e),c=u.endsWith("цы")?$(t):In(t,u),o=pn(u,Hn)&&(e.isASurname()||4===f)&&!pn(u,ze),h=rr[tr[s]]
;if(o||u.endsWith("ничьи"))return t+h[0];if(u.endsWith("ые"))return X(t,2)+h[1]
;if(u.endsWith("ие")||pn(u,wn))return c+h[2];if(s>2&&4!==s){var l=ur[ir[s]]
;return pn(u,Le)?$(t)+l[0]:n.sd.hasStressedEndingPlural(e,r).includes(!0)?J(c)+l[1]:c+l[1]}
var d=e.getDeclension(),E=function(){var i=F(c)
;if(nn(i,sr)&&!u.endsWith("сумерки")||"зл"===i||nn(u,ar)&&n.sd.hasStressedEndingPlural(e,r).includes(!0)){var a=K(c)
;return $(c)+q("о",a)+a}if(pn(u,nr)&&!u.endsWith("недра")||nn(u,ar)){var s=Q(t,2);return X(t,2)+q("е",s)+s}if(nn(u,fr)){
var f=Q(t,2);return("ь"===Q(u,3)?J(X(t,3)):J(X(t,2)))+q("ё",f)+f}if(nn(i,cr)){var o=K(c);return X(c,2)+q("е",o)+o}
return u.endsWith("сла")||u.endsWith("слы")?$(c)+"ел":c};if([3,0].includes(d)){if(u.endsWith("и"))return $(t)+"ей"
;if(function(n){return"гроздья"===n}(u))return $(t)+"ев"}var v=Q(u,3);if(1!==f){var S=function(n,e){
return e.hasInteger(z(n))}(u,Je);if(S&&function(n){return Be.has(n)}(u))return $(t)+"ов";if(S&&function(n){
return qe.has(n)}(u)&&!e.isAName())return[E(),$(t)+"ов"];if(S&&function(n){return Ge.has(n)}(u))return[$(t)+"ов",E()]
;if(4===f&&!er(u)&&!Z("жшч",v)||function(n,e){return e.hasInteger(z(n))}(u,Xe)&&function(n){return He.has(n)
}(u)||e.isAName()&&2===f&&e.lower().endsWith("а")||"барин"===e.lower())return E();switch(i){case"и":case"я":
if(pn(u,Ye)||"щи"===u||er(u)||e.lower().endsWith("ь")&&!nn(e.lower(),hr))return("ь"===K($(u))?X(t,2):$(t))+"ей"
;if("и"===i)return function(n){return n.endsWith("ульи")
}(u)?$(t)+"ев":u.endsWith("ьи")?2===f?$(t)+"ёв":X(t,2)+"ей":function(n){
return["ча","кле","холу","ху"].includes(n.slice(0,-1))}(u)?$(t)+"ёв":u.endsWith("ищи")?E():function(n){
return n.endsWith("мессии")
}(u)?$(t)+"й":M(U,Q(u,2))?$(t)+"ев":!pn(u,Qe)||2===f&&!pn(J(u),Ke)||pn(e.lower(),Ze)?$(t)+"ов":E()
;if(pn(u,$e))return $(t)+"ев";if(function(n){return nn(n,["зятья","кумовья","деверья","края","острия"])
}(u))return $(t)+"ёв";if(function(n){return nn(n,["ья","ия"])
}(u))return 2===f||"ружья"===u||"фоторужья"===u?X(t,2)+"ей":X(t,2)+"ий";break;case"а":var p=function(n){
return n.endsWith("семена")?"семена":n.endsWith("стремена")?"стремена":null}(u);return p?X(t,3)+"ян":function(n){
return!n.endsWith("мена")||n.endsWith("семена")||n.endsWith("стремена")?null:"мена"
}(u)?X(t,3)+"ён":e.lower().endsWith("яйцо")?q("яиц",$(t)):u.endsWith("нца")?[E(),$(t)+"ев"]:pn(u,Fe)?$(t)+"ов":E()
;case"ы":return function(n){
return n.endsWith("ницы")||n.endsWith("лицы")||n.endsWith("пицы")||n.endsWith("бицы")?n.slice(-3):null
}(u)?$(t):u.endsWith("цы")?$(t)+"ев":$(t)+"ов";default:if(function(n){return n.endsWith("не")}(u))return E()}}
if(function(n){return n.endsWith("йки")}(u))return X(t,3)+"ек";if(u.endsWith("ки")){if("ь"===v){var g=K($(t))
;return X(t,3)+q("е",g)+g}if(Z("жшч",v))return E();if(M(L,v))return X(t,2)+"ок"}if(er(u))return $(t)+"ей"
;if(function(n){return nn(n,["аи","ои","еи","эи","уи"])}(u))return $(t)+"й";if(function(n){return"свечи"===n
}(u))return[$(t),$(t)+"ей"];if(function(n){return"пригоршни"===n}(u))return[$(t)+"ей",X(t,2)+"ен"];if(function(n){
return"тихони"===n}(u))return[X(t,2)+"нь",$(t)+"ей"];if(function(n){return nn(n,["ьи","ии"])
}(u))return n.sd.hasStressedEndingSingular(e,r).includes(!0)?X(t,2)+"ей":X(t,2)+"ий";if(function(n){
return n.endsWith("ни")&&M(L,Q(n,3))}(u))return function(n){return["барышни","боярышни","деревни"].includes(n)
}(u)?X(t,2)+"ень":function(n){return n.endsWith("кухни")}(u)?X(t,2)+"онь":function(n){return"сотни"===n
}(u)?[X(t,2),X(t,2)+"ен"]:X(t,2)+"ен";if(F(c).endsWith("ийк"))return X(c,2)+"ек";if(c.length===u.length-1&&pn(u,Le)){
var m=Q(c,2).charCodeAt(0);if(m!==W+9&&m!==W+28&&m!==w+9&&m!==w+28||e.isAnimate())return pn(u,or)?$(c)+"ель":c+"ь"
;var b=K(c);return X(c,2)+q("е",b)+b}return E()}var dr=function(){return o(function n(){f(this,n),
l(this,"sd",function(){var n,e=vn();function r(r,t){var u,i=h(t.split(","));try{for(i.s();!(u=i.n()).done;){
var a=u.value;n.text=a,e.put(n,r)}}catch(n){i.e(n)}finally{i.f()}}return n={pluraleTantum:!0},
r("SSSSSSS-SSSSSS","ножны"),n={gender:a.MASCULINE},r("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),
r("SSSSSSS-EEEEEE","адрес,век,вечер,город,детдом,поезд,спецсчёт,субсчёт"),
r("SSSSSSE-EEEEEE","берег,бок,вес,лес,снег,дом,катер,счёт,мёд"),r("SSSSSSS-bbbbbb","вексель,ветер"),
r("SSSSSSE-ESEEEE","глаз"),r("SSSSSSE-bEEbEE","год"),r("SSSSSSb-bbbbbb","цех"),r("SbbSbbb-bbbbbb","грош,шприц"),
r("SssSsss-ssssss","кишмиш,кряж,слеш,слэш"),r("SEESeEE-EEEEEE","стеллаж"),r("SeeSeee-eeeeee","шиномонтаж"),n={
gender:a.MASCULINE,animate:!0},r("Sssssss-ssssss","паныч"),r("SSSSSSS-SSSSSS","балансёр,шофёр"),n={gender:a.NEUTER},
r("EEEEEEE-SsESEE","плечо"),
r("EEEEEEE-SSSSSS","тесло,стекло,автостекло,бронестекло,оргстекло,пеностекло,смарт-стекло,спецстекло,бедро,берцо,блесна,чело,стегно,стебло"),
n={gender:a.FEMININE},r("EEEbEEE-SSESEE","щека"),r("EEEEEEE-SSESEE","слеза"),r("EEEEEEE-SESSSS","семья,макросемья"),
r("EEEEEEE-SEESEE","вожжа,свеча"),r("EEESEEE-SSSSSS","душа"),r("EEEEEEE-eEeeee","скамья"),
r("EEEEEEE-EEEEEE","башка,кишка,ладья,лапша,моча,пыльца,статья"),n={gender:a.FEMININE,animate:!0},
r("EEEEEEE-SESESS","свинья,овца"),n={gender:a.COMMON,animate:!0},r("EEEEEEE-SSSSSS","судья"),
r("EEEEEEE-EEEEEE","левша"),e}())},[{key:"decline",value:function(n,e,r){
var t=en.create(n),u=r?F(r.charAt(0))!==r.charAt(0):t.lower().charCodeAt(0)!==t.text().charCodeAt(0),i=Er(this,t,e,r)
;return void 0===i[0]?i:H(u,i)}},{key:"pluralize",value:function(n){var e=en.create(n)
;return e.isPluraleTantum()?[e.text()]:H(e.lower().charCodeAt(0)!==e.text().charCodeAt(0),Pe(this,e))}},{
key:"getLocativeForms",value:function(n){var e=this,r=en.create(n),t=r.getDeclension();if(t&&t>=0){var u=Yn.get(Xn(r))
;if(u instanceof Array)return u.map(function(n){return new g(function(n){switch(1+(n>>3&7)){case b.V:return"в"
;case b.VO:return"во";case b.NA:return"на"}}(n),function(n,e,r,t){var u=5;switch(e){case 0:return Bn(n,r,u);case 1:
return ce(n,r,t);case 2:return qn(n,r,u);case 3:return Fn(n,r,u)}}(e,t,r,A(n)),n>>6)})}return[]}}])}()
;function Er(n,e,r,t){var i=function(n,e,r,t){var i=e.text(),a=u(r),s=e.getDeclension();if(e.isIndeclinable())return i
;if(e.isPluraleTantum())return lr(n,e,a,i);if(t)return lr(n,e,a,t);switch(s){case-1:return i;case 0:return Bn(n,e,a)
;case 1:return ae(n,e,a);case 2:return qn(n,e,a);case 3:return Fn(n,e,a)}}(n,e,r,t);return i instanceof Array?i:[i]}
n.CASES=e,n.Case=r,n.Engine=dr,n.Gender=a,n.Lemma=en,n.LocativeForm=g,n.LocativeFormAttribute=m,
n.createLemma=function(n){return en.create(n)},n.createLemmaOrNull=function(n){return en.createOrNull(n)}});
//# sourceMappingURL=RussianNouns.umd.js.map
