/*!
  RussianNounsJS v3.0.0-beta.0-SNAPSHOT
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
var RussianNouns=function(n){"use strict"
;var r=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),e=Object.freeze({
NOMINATIVE:r[0],GENITIVE:r[1],DATIVE:r[2],ACCUSATIVE:r[3],INSTRUMENTAL:r[4],PREPOSITIONAL:r[5],LOCATIVE:r[6]
}),t=Object.fromEntries(r.map(function(n,r){return[n,r+1]}));function i(n){return"number"==typeof n?n:t[n]}
var u=Object.freeze(["женский","мужской","средний","общий"]),s=Object.freeze({FEMININE:u[0],MASCULINE:u[1],NEUTER:u[2],
COMMON:u[3]});function a(n){for(var r=new Set,e=0,t=0;t<n.length;t++){e+=n[t],r.add(e)}return r}function f(n){
return 1<<n}function c(n,r,e){this.preposition=n,this.word=r,this.attributes=e}var h=Object.freeze({CONTAINER:1,
LOCATION:2,STRUCTURE:4,SURFACE:8,WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,RESOURCE:128,CONDITION:256,
EXPOSURE:f(9),MOTION:f(10),EVENT:f(11),WITH_ADJECTIVE:f(12),WITHOUT_ADJECTIVE:f(13)}),o=Object.freeze({V:1,VO:2,NA:3})
;function l(n,r,e){return e<<6|(n-1&7)<<3|r-1&7}function d(n){return 1+(7&n)}function E(n){
return E="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(n){return typeof n}:function(n){
return n&&"function"==typeof Symbol&&n.constructor===Symbol&&n!==Symbol.prototype?"symbol":typeof n},E(n)}
var S="а".charCodeAt(0),v="А".charCodeAt(0),p="ё".charCodeAt(0),g="Ё".charCodeAt(0),m=1025===g,A=m?1024:g,W=m?1039:g,b=m?1104:p,w=m?1119:p,_=b-A
;function C(n){var r=n.charCodeAt(0),e=r-S;return r===p?32:e===(31&e)?1<<e:0}function O(n,r){return 0!==(n&C(r))}
function y(n){for(var r=0,e=0;e<n.length;e++)r|=C(n[e]);return r}var I=y("аеиоуыэюя"),N=67108863&~I,x=512^N
;function T(n){return O(I,n)}function M(n){return n.split("").filter(T).length}function j(n){
for(var r=5381,e=n.length,t=0;t<e;t++)r=33*r+n.charCodeAt(t)|0;return r>>>0}function U(n){
var r=n.replaceAll("ё","е"),e=r.length%2,t=1,i=5381;function u(){i=(33*i+(255&e))%4294967296,e>>=8,t-=8}
for(var s=0;s<r.length;s++){
var a=r[s],f=a.charCodeAt(0)>=S&&a.charCodeAt(0)<S+32?a.charCodeAt(0)-S&31:a.charCodeAt(0)-1040&31;e|=f<<t,
(t+=5)>=8&&u()}t>0&&u();var c=r.charCodeAt(0)%2;return 2*(2147483647&i)+c}function L(n){for(var r=0;r<n.length;r++){
var e=n.charCodeAt(r);if(e>=v&&e<=v+31||e>=A&&e<=W)break;if(r===n.length-1)return n}
for(var t=new Array(n.length),i=0;i<n.length;i++){var u=n.charCodeAt(i);u>=v&&u<=v+31?u+=32:u>=A&&u<=W&&(u+=_),t[i]=u}
return String.fromCharCode.apply(null,t)}function k(n){if(m)return n.toLowerCase()
;for(var r=new Array(n.length),e=0;e<n.length;e++){var t=n.charCodeAt(e)
;t>=v&&t<=v+31||t>=65&&t<=90?t+=32:t>=A&&t<=W&&(t+=_),r[e]=t}return String.fromCharCode.apply(null,r)}function P(n,r){
return r===k(r)?n:function(n){for(var r=new Array(n.length),e=0;e<n.length;e++){var t=n.charCodeAt(e)
;t>=S&&t<=S+31?t-=32:t>=b&&t<=w&&(t-=_),r[e]=t}return String.fromCharCode.apply(null,r)}(n)}function V(n){
if(0===n.length)return"";var r=n.charCodeAt(0)
;return r>=S&&r<=S+31?String.fromCharCode(r-32)+n.slice(1):r>=b&&r<=w?String.fromCharCode(r-_)+n.slice(1):n}
function z(n,r){return n?r.map(V):r}function R(n){return n.replaceAll("ё","е").replaceAll("Ё","Е")}function D(n,r){
return n.substring(0,n.length-r)}function F(n,r){return n.substring(n.length-r)}function q(n){return D(n,1)}
function B(n){return G(n,1)}function G(n,r){var e=n.length-r;return e>=0?n.substring(e,e+1):""}function H(n,r){
return 1===r.length&&n.includes(r)}function J(n,r){return r.some(function(r){return n.endsWith(r)})}
var X=new Set(["агидель","гизель","жизель","нинель","рахиль","рашель"]),Y=new Set(["айхуа","арменуа","клаудиа"]),K=new Set(["бова","кучерна"]),Q=new Set(["алия","асия","галия","зульфия","гульфия","альфия"]),Z=new Set(["шенгелая"]),$=new Set(["абдул","абдоль","аль","бен","белиц","бонч","вар","ван","гасан","корвин","кристо","книппер","мелик","монте","призван","спасо","шолом","тер","сухово","фон","дюссар","дюмон"]),nn=function(){
function n(r){r instanceof n?(this._txt=r._txt,this._lc=r._lc,this._hash=r._hash,
this._flags=r._flags):(r.pluraleTantum?this._flags=5:this._flags=1+u.indexOf(r.gender),this._txt=r.text,
this._lc=k(r.text),this._hash=U(this._lc),this._flags|=8*(1&r.indeclinable),this._flags|=16*(1&r.animate),
this._flags|=32*(1&r.surname),this._flags|=64*(1&r.name),this._flags|=128*(1&r.patronymic),
this._flags|=256*(1&r.transport),
this._flags|=f(16)*(2+sn(this._lc,r.pluraleTantum,rn(this),r.indeclinable,(1&r.surname)+((1&r.name)<<1)+((1&r.animate)<<2))))
}n.create=function(n){if(n instanceof this)return n;var r=un(n);if(r)throw new Error(r)
;return Object.freeze(new this(n))},n.createOrNull=function(n){return null===un(n)?Object.freeze(new this(n)):null}
;var r=n.prototype;return r.equals=function(r){return r instanceof n&&this._flags===r._flags&&this.lower()===r.lower()},
r.text=function(){return this._txt},r.lower=function(){return this._lc},r.derive=function(r){
if(tn(r))throw new Error("A text is required.");var e=new n(this);e._txt=r,e._lc=k(r),e._hash=U(e._lc)
;var t=(e._flags>>5&1)+((e._flags>>6&1)<<1)+((e._flags>>4&1)<<2)
;return e._flags=65535&e._flags|f(16)*(2+sn(e._lc,this.isPluraleTantum(),rn(e),this.isIndeclinable(),t)),
Object.freeze(e)},r.isPluraleTantum=function(){return 5==(7&this._flags)},r.getGender=function(){var n=rn(this)
;if(n>=1&&n<=4)return u[n-1]},r.isIndeclinable=function(){return!!(8&this._flags)},r.isAnimate=function(){
return!!(16&this._flags)||this.isASurname()||this.isAName()||this.isAPatronymic()},r.isASurname=function(){
return!!(32&this._flags)},r.isAName=function(){return!!(64&this._flags)},r.isATransport=function(){
return!!(256&this._flags)},r.isAPatronymic=function(){return!!(128&this._flags)},r.getDeclension=function(){
return(this._flags>>16)-2},r.getSchoolDeclension=function(){var n=this.getDeclension();return 1===n?2:2===n?1:n},n}()
;function rn(n){return 7&n._flags}function en(n,r){var e=new nn(n);return e._txt=r,e._lc=k(r),e._hash=U(e.lower()),
Object.freeze(e)}var tn=function(n){return"string"!=typeof n||0===n.length};function un(n){
if(null==n)return"No parameters specified.";if("object"!==E(n))return"A text is required."
;for(var r=0,e=["pluraleTantum","indeclinable","animate","surname","name","patronymic","transport"];r<e.length;r++){
var t=e[r];if(function(n){return null!=n&&"boolean"!=typeof n}(n[t]))return t+" must be boolean."}
if(tn(n.text))return"A text is required.";if(!n.pluraleTantum){if(null==n.gender)return"A grammatical gender required."
;if(!u.includes(n.gender))return"Bad grammatical gender."}return null}function sn(n,r,e,t,i){if(r)return-2;if(t)return-1
;if(i){var u=!!(1&i),s=!!(2&i),a=B(n),f="а"===a||"я"===a;if(s&&O(I,a)&&!f)return-1
;if(s&&"а"===a&&O(I,F(n,2)[0])&&!Y.has(n))return-1;if((s||u)&&(1===e||4===e)){if(O(I,a)&&!f)return-1
;if(n.endsWith("ль")&&!X.has(n))return-1}if(u&&2===e&&("е"===a||"ё"===a||"э"===a||"и"===a))return-1}var c=B(n)
;switch(e){case 1:return"а"===c||"я"===c?2:O(N,c)?-1:3;case 2:return"а"===c||"я"===c?2:"путь"===n?0:1;case 3:
return["дитя","полудитя"].includes(n)?0:"мя"===F(n,2)?3:1;case 4:return"а"===c||"я"===c?2:"и"===c?-1:1;default:return-2}
}
var an=a([11720389,548,1024,1479,2622,2867,1222,2642,264,1328,137,123,397,65542229,212447047,31729170,8094836,1056,21701789,35520559,40358,21819,28248,119786,63892,31809,7356,74383,72369,5945,28902,90120738,21187517,91925642,3054826,1600765,65934,30948851,5569212,4205640,5412804,6787095,9749916,3940084,1511466,1303038,16090470,1376628,49919694,3827522,37915959,14032615,28701924,224587434,637275762,51079457,391103676,24108070,158999424,232633267,6058815,66599250,692781441,816204112,55209380,72754,90006,80058,45564,67845,42548,27193,21401,139393,750335,170896,4424,1566,6264,154969,17292,17229,175112,83011,117872,4183,13065,108972,108088,343663,66210,334,17090,380271,283272,59007,35796,230801,1067156,19992,157124,12433,252644,2626,23776,630482,531296,304718,90891,726,23116,47653,30493,167310,50156,123071,477118,241821,55660,908992,534269,205157,11218,2490,660,66391,46856,847526,68710,8450,36630,15642,109864,41716,354482,79820,51876,97325,5506,46436,191803,3957,40876,126323,2347821,338490,73216,475569,87602,29642,4220,10760,16896,50156,17424,35178,167244,126786,33643,30488,65045,35961,51453,55660,4,152461,138332,1958,34200,3709,61381,17424,30158,80591,11218,44099,260487]),fn=a([11720389,548,1024,1060,4,5904,1848,4404,330555234,4691346,3365076,1045362,7414584,960432,10564312,253286,16178203,4357,4355,11350,31120,5248,40591,62367,54057,50487,13069,3664,39764,10263,3002,5810,8844,24551,4091,56761,21785,30553,55147139,15960625,1933097,12258067,16302047,54210486,45688435,1659767,4813249,33577763,2501798,10056946,672528,14209351,2012340,1655412,4652736,62568,148698,21186,71129124,260014161,108045611,1007583269,2026464,22799532,750068913,1499532,1285428194,74598,22348,6599,132273,309821,156816,397448,179394,148036,100257,21779,11218,36631,345954,50442,104394,2724,112115,30690,10552,31377,11286,7168,14612,51480,116537,192258,163145,65604,97951,1363157,212810,431243,2622,425588,275284,150351,570568,244701,16659,26136,130134,11040,159389,728373,3476,726,1290392,224730,189158,11218,2490,10750,21608,143747,65974,664563,84036,16283,17424,5758,45080,33066,1782,90658,37101,56107,233163,14216,5518,179264,2525,146957,111342,80594,2309,4217,25432,26905,29980,518951,1458289,523705,4202,477865,149368,126310,47828,212678,22744,269176,179119,4399,35997,69696,41777,41,127336,4202,73153,46372,114255,126869,23630,11218]),cn=function(){
function n(){this._filter=new Uint8ClampedArray(512)}var r=n.prototype;return r.addInteger=function(n){
this._filter[ln(hn(n))]|=dn(hn(n)),this._filter[ln(on(n))]|=dn(on(n))},r.hasInteger=function(n){
return!!(this._filter[ln(hn(n))]&dn(hn(n)))&&!!(this._filter[ln(on(n))]&dn(on(n)))},r.clone=function(){var r=new n
;return r._filter=Uint8ClampedArray.from(this._filter),r},n}();function hn(n){return 4095&n}function on(n){
return 4095&(n>>>12^n>>>24)}function ln(n){return n>>>3}function dn(n){return 1<<7-(7&n)}var En,Sn=(En=new cn,
an.forEach(function(n){return En.addInteger(n)}),fn.forEach(function(n){return En.addInteger(n)}),Object.freeze(En))
;function vn(){var n,r,e,t,u,a,f,c=(r=new Map,e=Sn.clone(),t=function(n,r,e){return 4294967296*((511&n)<<8|255&r)+e},
u=function(n){return n.lower().indexOf("ё")+1&255},a=function(n){var e=n._hash,i=u(n),s=511&n._flags,a=r.get(t(s,i,e))
;return a!==undefined?a:r.get(t(31&s,i,e))},f=function(n){switch(n){case"E":return[!0];case"e":return[!0,!1];case"b":
case"s":return[!1,!0];default:return[!1]}},{put:function(n,i){var s=i.split("-"),a=function(n,r){
return n.length!==r||n.split("").some(function(n){return!"SsbeE".includes(n)})}
;if(2!==s.length||a(s[0],7)||a(s[1],6))throw new Error("Bad settings format.");var f=nn.create(n)
;r.set(t(511&f._flags,u(f),f._hash),i),e.addInteger(f._hash)},hasStressedEndingSingular:function(n,r){
if(e.hasInteger(n._hash)){var t=i(r);if(t>=1&&t<=7){var u=a(n);if(u){var s=u.split("-")[0];return f(s[t-1])}
if(2===rn(n)){if(an.has(n._hash))return f("SEESEEE"[t-1]);if(fn.has(n._hash))return f("SEEEEEE"[t-1])}}}return[]},
hasStressedEndingPlural:function(n,r){if(e.hasInteger(n._hash)){var t=i(r);if(t>=1&&t<=6){var u=a(n);if(u){
var s=u.split("-")[1];return f(s[t-1])}if(2===rn(n)&&(an.has(n._hash)||n.isAnimate()&&fn.has(n._hash)))return f("E")}}
return[]}});function h(r,e){for(var t=e.split(","),i=0;i<t.length;i++){var u=t[i];n.text=u,c.put(n,r)}}return n={
pluraleTantum:!0},h("SSSSSSS-SSSSSS","ножны"),n={gender:s.MASCULINE
},h("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),
h("SSSSSSS-EEEEEE","адрес,век,вечер,город,детдом,поезд,спецсчёт,субсчёт"),
h("SSSSSSE-EEEEEE","берег,бок,вес,лес,снег,дом,катер,счёт,мёд"),h("SSSSSSS-bbbbbb","вексель,ветер"),
h("SSSSSSE-ESEEEE","глаз"),h("SSSSSSE-bEEbEE","год"),h("SSSSSSb-bbbbbb","цех"),h("SbbSbbb-bbbbbb","грош,шприц"),
h("SssSsss-ssssss","кишмиш,кряж,слеш,слэш"),h("SEESeEE-EEEEEE","стеллаж"),h("SeeSeee-eeeeee","шиномонтаж"),n={
gender:s.MASCULINE,animate:!0},h("Sssssss-ssssss","паныч"),h("SSSSSSS-SSSSSS","балансёр,шофёр"),n={gender:s.NEUTER},
h("EEEEEEE-SsESEE","плечо"),
h("EEEEEEE-SSSSSS","тесло,стекло,автостекло,бронестекло,оргстекло,пеностекло,смарт-стекло,спецстекло,бедро,берцо,блесна,чело,стегно,стебло"),
n={gender:s.FEMININE},h("EEEbEEE-SSESEE","щека"),h("EEEEEEE-SSESEE","слеза"),h("EEEEEEE-SESSSS","семья,макросемья"),
h("EEEEEEE-SEESEE","вожжа,свеча"),h("EEESEEE-SSSSSS","душа"),h("EEEEEEE-eEeeee","скамья"),
h("EEEEEEE-EEEEEE","башка,кишка,ладья,лапша,моча,пыльца,статья"),n={gender:s.FEMININE,animate:!0},
h("EEEEEEE-SESESS","свинья,овца"),n={gender:s.COMMON,animate:!0},h("EEEEEEE-SSSSSS","судья"),
h("EEEEEEE-EEEEEE","левша"),c}function pn(n){
for(var r=new Map,e=0;e<n.length;e++)for(var t=n[e],i=r,u=t.length-1;u>=0;u--){var s=t.charCodeAt(u);if(u>0){
var a=i.get(s);if(0===a)break;a===undefined&&i.set(s,new Map),i=i.get(s)}else i.set(s,0)}return r}function gn(n,r){
for(var e=r,t=n.length-1;t>=0;t--){var i=n.charCodeAt(t);if(!e.has(i))return!1;var u=e.get(i);if(0===u)return!0;e=u}
return!1}
var mn=y("гжкхчшщ"),An=y("влмнстх"),Wn=y("клрс"),bn=y("бвклмнрстх"),wn=pn(["ое","нький","ский","ской","лстой","отой","утой","евой","овой","живой"]),_n=pn(["ее","ое","нький","ский","ской","лстой","отой","утой"]),Cn=pn(["евой","овой","отой","живой"]),On=pn(["шний","жний","щий","ший","жий","чий"]),yn=["божий","ажий","яжий","ужий","южий","бульдожий","кабарожий","медвежий","носорожий","миножий"],In=pn(yn),Nn=pn(yn.map(function(n){
return D(n,2)+"ьи"
})),xn=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(U)),Tn=new cn
;xn.forEach(function(n){return Tn.addInteger(n)})
;var Mn=pn(["овёс","ковёр","костёр","шатер","шатёр","козел","козёл","котел","котёл","орел","орёл","осел","осёл","узел","уголь","чок","ешок","хол"])
;function jn(n,r){var e=B(r);if(O(512|I,e)){if(O(I,G(r,2))){var t=D(n,2);return gn(r,In)?t+P("ь",t):t}
if("й"!==e)return q(n)}return n}var Un=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"]
;function Ln(n,r,e){var t,i=n.text(),u=B(r),s=C(u);return(9748|I|1<<28)&s&&((512|I)&s?t=function(n,r,e){var t=G(r,2)
;return"ь"===t||"о"===e&&O(An,t)?q(n):jn(n,r)}(i,r,u):"к"===u?t=function(n,r,e){
return n.length>=4&&J(r,["рёк","нёк","лёк"])&&!1!==e?D(n,2)+"ьк":r.endsWith("ёк")&&O(I,G(r,3))?D(n,2)+"йк":void 0
}(i,r,e):"ь"===u?t=function(n,r,e){
return xn.has(n._hash)||gn(e,Mn)?D(r,3)+G(r,2):e.endsWith("ень")&&2===rn(n)&&!J(e,Un)?D(r,3)+"н":q(r)
}(n,i,r):(["лёд","лед","лён"].includes(r)||"лев"===r&&n.isAnimate())&&(t=D(i,2)+P("ь",G(i,2))+B(i))),
t||(t=function(n,r,e){
return 0!==(Wn&e)&&gn(r,Mn)&&!["новосел","новосёл"].includes(r)||0!==(bn&e)&&(Tn.hasInteger(n._hash)&&xn.has(n._hash)||n.isAnimate()&&r.endsWith("посол"))
}(n,r,s)?D(i,2)+B(i):i),t}function kn(n,r){var e=q(n),t=q(r.lower());if("а"===B(t))return e
;if(J(t,["зне","жне","гре","спе","мудре"])||F(q(t),3).split("").every(function(n){return O(x,n)})||r.isAName())return e
;if("ле"===F(t,2)){var i=G(t,3);return O(I,i)||"л"===i?q(e)+"ь":e}
return O(I,B(t))&&"и"!==B(t)?O(I,B(q(t)))?D(n,2)+"й":J(r.lower(),["месяц"])?e:D(n,2):e}
var Pn=pn(["лапоток","желток","нишок","ришок","ишек"]),Vn=["поток","приток","переток","проток","биоток","электроток","восток","водосток","водоток","воток","знаток"],zn=pn(["пророк","обморок","волок"]),Rn=new Set(["инок","исток","порок","сток","урок","заток","зарок","морок","сулок","щелок","амок","диплодок","монокок","экивок","лежебок","ничевок","едок","седок","артишок","электрошок","белосток","быстроток","ливнесток","прямоток","фототок"]),Dn=["ушок"]
;function Fn(n){
return!!(J(n,["чек","шек"])&&n.length>=6)||(!!gn(n,Pn)||!(!n.endsWith("ок")||n.length<4)&&(!!J(n,Dn)||!Rn.has(n)&&(!gn(n,zn)&&(!J(n,Vn)&&(!O(I,G(n,3))&&(O(I,G(n,4))||J(D(n,2),["ст","рт"])))))))
}function qn(n,r,e){return(n.length?n:[!1]).map(function(n){return e(n?R(r):r,n)})}var Bn=1,Gn=4,Hn={"дочь":"дочерь",
"мать":"матерь"};function Jn(n,r,e){var t=r.text(),i=r.lower()
;if(![Bn,Gn].includes(e)&&Object.keys(Hn).includes(i))return Jn(n,en(r,Hn[i]),e);var u=Ln(r,i);if(function(n){
return n.endsWith("полночь")||n.startsWith("пол")&&O(Xn,B(n))&&M(n)>=2}(i)&&(u="полу"+u.substring(3)),
"мя"===F(i,2))switch(e){case Bn:case Gn:return t;case 2:case 3:case 6:case 7:return u+"ени";case 5:return u+"енем"
}else switch(e){case Bn:case Gn:return t;case 2:case 3:case 6:case 7:return u+"и";case 5:
return J(i,["вошь","рожь","церковь"])?t+"ю":u+"ью"}}var Xn=y("иы");function Yn(n,r,e){var t=r.text(),i=r.lower()
;if(i.endsWith("путь"))return 5===e?q(t)+"ём":Jn(n,r,e);if(!i.endsWith("дитя"))return t;switch(e){case Bn:case Gn:
return t;case 2:case 3:case 6:case 7:return t+"ти";case 5:return[t+"тей",t+"тею"]}}function Kn(n,r,e){
var t=r.text(),i=r.lower(),u=Ln(r,i),s=L(u),a=q(t),f=q(i),c=function(){return"я"===B(i)},h=function(){
return i.endsWith("ая")&&!(2===M(i)||O(I,B(s)))},o=function(){return i.endsWith("яя")&&!(2===M(i)||O(I,B(s)))
},l=["жая","шая"],d=r.isASurname()&&!K.has(i)&&(1===rn(r)||4===rn(r))&&(i.endsWith("ова")||i.endsWith("ева")||i.endsWith("ёва")||i.endsWith("на")),E=(r.isAName()||Z.has(i))&&i.endsWith("ая")&&!J(i,l)
;switch(e){case Bn:return t;case 2:
return E?a+"и":o()||J(i,l)?u+"ей":h()?u+"ой":d?a+"ой":i.endsWith("ничья")?a+"ей":c()||O(mn,B(s))?a+"и":a+"ы";case 3:
return E?a+"е":o()||J(i,l)?u+"ей":h()?u+"ой":d?a+"ой":r.isAName()&&Q.has(i)?a+"е":"ия"===F(i,2)?a+"и":i.endsWith("ничья")?a+"ей":a+"е"
;case Gn:return E?a+"ю":h()?u+"ую":o()?u+"юю":c()?a+"ю":a+"у";case 5:
return E?a+"ей":r.isAName()&&Q.has(i)?a+"ёй":o()||J(i,l)?u+"ею":h()?[u+"ой",u+"ою"]:c()||H("жшчщц",B(s))&&!n.sd.hasStressedEndingSingular(r,e).includes(!0)?"и"===B(f)?a+"ей":[a+"ей",a+"ею"]:[a+"ой",a+"ою"]
;case 6:case 7:
return E?a+"е":o()||J(i,l)?u+"ей":h()?u+"ой":d?a+"ой":r.isAName()&&Q.has(i)?a+"е":"ия"===F(i,2)?a+"и":i.endsWith("ничья")?a+"ей":a+"е"
}}var Qn=pn(["ов","ев","ёв","ин","ын"]),Zn=function(n,r){for(var e=r,t=0;t<n.length;t++){var i=n.charCodeAt(t),u=e
;(e=new Map).set(i,u)}return e}("ы",Qn);function $n(n){return n.filter(function(r,e){return n.indexOf(r)===e})}
function nr(n){var r=1&n.lower().includes("ё");return 4294967296*((65535&n._flags)<<1|r)+n._hash}
var rr=Object.freeze(function(){var n=new Map,r={gender:s.MASCULINE},e={gender:s.MASCULINE,animate:!0}
;function t(r,e,t,i,u){for(var s=i.split(","),a=u instanceof Array?u:[2],f=0;f<s.length;f++){var c=s[f];r.text=c
;var h=nr(nn.create(r)),o=n.get(h);o||(o=[],n.set(h,o));for(var d=0;d<t.length;d++)for(var E=t[d],S=0;S<a.length;S++){
var v=a[S];o.push(l(E,v,e))}}}var i=[o.V],u=[o.VO],a=[o.NA];t(r,f(0),i,"мозг,пруд,стог,таз,год"),t(r,f(0),u,"рот"),
t(r,f(4),i,"год"),
t(r,f(0),i,"гроб"),t(r,f(0),u,"гроб",[1]),t(r,f(1),i,"ад,бор,лес,порт,аэропорт,рай,сад,детсад,тыл,низ,хлев"),
t(r,f(2),i,"круг,полк,артполк,ряд,род,строй,лад"),t(r,f(3),a,"баз,берег,бережок,вал,кон,круг,луг,пол,яр"),
t(r,f(4),a,"век,день"),t(r,f(4),i,"час"),t(r,f(4),a,"корень"),t(e,f(5),a,"вор"),
t(r,f(5),a,"повод,бочок,борт,воз,горб,кол,мост,плот,сук,хуй"),t(r,f(5),a,"крюк,болт",[1,2]);var c=",мёд,мех,пар,пух"
;t(r,f(6),i,"дым,жир,мел,пушок"+c),t(r,f(7),a,"газ,клей,спирт"+c),t(r,f(8),i,"бой,бред,быт,долг,плен,пыл,сок,ход,лад"),
t(r,f(9),i.concat(a),"вид"),t(r,f(9),a,"слух,счёт,ветер,ветр,свет"),t(r,f(10),a,"ход,бег,вес"),t(r,f(10)|f(12),a,"шаг"),
t(r,f(11),a,"бал,пир"),t(r,f(8),a,"дух,плав"),t(r,f(10)|f(12),a,"газ"),t(r,f(0),i,"глаз,зоб,нос,шкаф"),
t(r,f(0),u,"лоб"),t(r,f(5),a,"глаз,лоб,нос,шкаф,холм");var h="бок,верх,зад,угол";return t(r,f(1),i,h),t(r,f(5),a,h),
t(r,f(1)|f(13),i,"край"),t(r,f(5)|f(13),a,"край"),t(r,f(3),a,"лёд,мох,снег"),t(r,f(6),u,"лёд,лён,мох"),
t(r,f(6),i,"снег"),n
}()),er=pn(["аговенье","агорье","адобье","ажье","алеванье","амье","апанье","арканье","ародье","асничанье","атишье","баханье","бежье","берье","бличье","борье","бровье","варканье","варье","вежье","виканье","вканье","влянье","водье","ворье","готанье","датье","дглавье","дглазье","длобье","дничанье","довье","долье","донье","ебесье","ебье","евье","езделье","ездумье","елканье","ельничанье","емелье","емье","енежье","ерганье","ережье","ерничанье","есчастье","еумье","жгорье","ждье","жичье","жничанье","звременье","зганье","згорье","здумье","зеканье","зерье","зничанье","зножье","зовье","зонье","ибрежье","иволье","ивье","иликанье","имье","иречье","ирканье","йканье","йничанье","калье","керье","кобитье","ковье","колье","косье","лаканье","латье","лачье","лесье","лечье","лиганье","лобитье","лопье","лыканье","ляденье","марье","мелье","местье","мканье","мничанье","мовье","молье","морье","мыханье","настье","нданье","нежье","нилье","нничанье","новье","носье","ноугодье","нутье","ныканье","ньканье","оверканье","огодье","огорье","одгорье","озговенье","озье","оконье","олованье","оловье","олянье","оманье","оровье","орье","оселье","остье","отье","паченье","печье","плянье","полосье","полье","порье","путье","раханье","релье","репье","ресенье","ретье","ржье","риканье","рисловье","ритье","ричье","ркованье","рожье","ронье","роречье","ротанье","рочье","рсканье","рсье","руканье","рупанье","ручье","рядье","селье","сничанье","солье","счестье","тарье","тачье","тепье","терье","тланье","тничанье","товье","тожье","толье","топанье","торужье","травье","тродье","туканье","убье","углазье","угорье","улье","ульканье","улянье","упанье","урачье","уречье","урканье","уровье","урье","усничанье","устье","фтанье","хиканье","ховье","холетье","хотанье","хтанье","церье","часье","челье","чканье","шлянье","шничанье","шуканье","щелье","ыбье","ыганье","ылье","ырканье","ырье","юдье","юканье","юпанье","юханье","яканье","янченье","япье","ярье","ястье","ятованье","яуканье","яхтенье"]),tr=new Set(["белье","варенье","вранье","жалованье","жилье","житье","зелье","копье","литье","мытье","нефтепродуктобеспеченье","несчастье","печенье","питье","продуктообеспеченье","промжилье","размытье","ружье","сельхозугодье","сеноугодье","сиденье","скопье","счастье","увечье","угодье","фоторужье","чутье","шитье"]),ir=new Set(["ажиотаж","аппетит","атлас","бархат","бензин","беспорядок","бисер","блеск","бок","брак","бред","бульон","бурьян","век","верх","вес","вздор","вид","визг","виноград","воздух","воск","газ","гипс","глаз","год","голос","горох","горошек","гравий","град","грохот","деготь","дёготь","джин","долг","дом","доход","дух","дым","дымок","жар","жемчуг","жир","загар","задор","запах","звон","известняк","изюм","ил","иней","йод","капитал","картон","квас","керосин","кефир","кипяток","кисель","клей","кокаин","компот","коньяк","корм","край","крахмал","крем","крик","крюк","ладан","лак","лед","лёд","лес","лет","лёт","ликер","ликёр","лимонад","лом","лук","лязг","мазут","майонез","мак","маринад","материал","мах","мед","мёд","мел","мех","мир","можжевельник","мозг","мороз","мох","мусор","мякиш","навоз","народ","низ","одеколон","отвар","пар","пепел","перец","песок","писк","покой","пол","помет","помёт","порох","порошок","портвейн","порядок","пот","правопорядок","промысел","простор","пух","пыл","раз","разбег","разгон","рассол","рис","риск","род","рокот","ром","рост","салат","самогон","сахар","свет","свист","сироп","скандал","скрежет","скрип","слух","смех","снег","снежок","сок","сор","соус","спирт","спор","срок","страх","стук","суп","сыр","табак","творог","товар","ток","толк","томат","топот","торф","трепет","треск","туман","убыток","уголек","уголёк","укроп","уксус","фарш","фосфор","характер","хворост","хлам","хмель","ход","холод","холодок","хохот","храп","хрен","хрип","хруст","цемент","чад","чай","час","чеснок","шаг","шарм","шелест","шелк","шёлк","шепот","шёпот","шик","шиповник","шоколад","шорох","шум","щебень","эфир","юмор","яд"]),ur=new cn
;ir.forEach(function(n){return ur.addInteger(U(n))})
;var sr=pn(["й","ие","иё"]),ar=pn(["воробей","муравей","ручей","соловей","улей"]),fr=pn(["мой","ной","дой","шой","жой","рзой","осой","хой","латой","витой","литой","питой","житой","отой","утой","ятой","лагой","рагой","огой","угой","лубой","любой","илой","ылой","злой","малой","овой","евой","живой","ской","акой","укой","нний","ский","йкий","цкий","зкий","ткий","лкий","мкий","хкий","оркий","аркий","яркий","ький","ёкий","бокий","оокий","сокий","токий","ликий","дикий","укий","ыкий","який","пкий","дкий","бкий","нкий","жкий","чкий","гкий","овкий","авкий"])
;function cr(n,r){return"ый"===F(r,2)||(r.endsWith("кривой")||gn(r,fr))&&M(r)>=2}
var hr=pn(["ий","ие","ье"]),or=pn(["вое","лое","мое","ное","рое","тое","той","ый"]);function lr(n,r,e){
var t=r.text(),i=r.lower(),u=B(i),s=n.sd.hasStressedEndingSingular(r,e),a=Ln(r,i,s[0]),f=q(t),c=vr(i)
;c&&(a="полу"+a.substring(3),f="полу"+f.substring(3));var h=L(a),o=c&&i.endsWith("я")||gr(i),l=gn(i,sr),E=function(){
return gn(i,ar)?q(f)+P("ь",B(f)):f
},S=r.isASurname()&&2===rn(r)&&(i.endsWith("ок")||i.endsWith("ек"))&&!i.endsWith("енок")&&!i.endsWith("ёнок")&&!i.endsWith("инок"),v=r.isAName()&&"павел"===i,p=q(q(t))+B(t),g=H("чщ",B(h)),m=function(){
return!r.isAnimate()&&ur.hasInteger(r._hash)&&ir.has(i)};function A(n){
return m()?("й"===u?n.push(q(t)+P("ю",B(t))):"ь"===u?i.endsWith("ень")||i.endsWith("оть")?n.push(t.slice(0,-3)+t.slice(-2,-1)+P("ю",B(t))):n.push(q(t)+P("ю",B(t))):n=n.concat(qn(s,a,function(n){
return n+P("у",B(n))})),n):n}switch(e){case Bn:return t;case 2:if(v)return p+"а";switch(u){case"и":case"ы":
if(c)return dr(n,r,e,i);break;case"й":case"е":if(l&&r.isASurname()||cr(0,i)||gn(i,wn))return a+"ого"
;if(gn(i,On)||i.endsWith("ее"))return a+"его";case"ё":case"я":case"ь":if(l)return A([E()+"я"])
;if(o&&!g)return A([a+"я"]);break;case"ц":var W=[kn(t,r)+"ца"];return m()&&W.push(kn(t,r)+"цу"),W;case"к":
if(S)return t+"а";if(Fn(i)){var b=[q(f)+"ка"];return m()&&b.push(q(f)+"ку"),b}break;case"о":
if(J(i,["шко"])&&2===rn(r))return f+"и"}return A(r.isASurname()||-1===h.indexOf("ё")?[a+"а"]:qn(s,a,function(n){
return n+"а"}));case 3:if(v)return p+"у";switch(u){case"и":case"ы":if(c)return dr(n,r,e,i);break;case"й":case"е":
if(l&&r.isASurname()||cr(0,i)||gn(i,wn))return a+"ому";if(gn(i,On)||i.endsWith("ее"))return a+"ему";case"ё":case"я":
case"ь":if(l)return E()+"ю";if(o&&!g)return a+"ю";break;case"ц":return kn(t,r)+"цу";case"к":if(S)return t+"у"
;if(Fn(i))return q(f)+"ку"}return r.isASurname()||-1===h.indexOf("ё")?a+"у":qn(s,a,function(n){return n+"у"});case Gn:
return S?t+"а":v?p+"а":3===rn(r)||H("иы",u)&&c?t:r.isAnimate()?lr(n,r,2):t;case 5:if(v)return p+"ом";switch(u){case"и":
case"ы":if(c)return dr(n,r,e,i);break;case"й":case"е":case"ё":case"я":case"ь":
if(l&&r.isASurname()||gn(i,_n))return gn(i,or)?a+"ым":a+"им"
;if(cr(0,i))return"и"===G(i,2)||i.endsWith("хой")?a+"им":a+"ым";if(gn(i,Cn))return a+"ым";if(gn(i,On))return a+"им"
;if(l)return E()+"ем";if(i.endsWith("це"))return t+"м";break;case"ц":return qn(s,t,function(n,e){
return e?kn(n,r)+"цом":kn(n,r)+"цем"});case"к":if(S)return t+"ом";if(Fn(i))return q(f)+"ком";break;case"н":case"в":
if(r.isASurname()&&gn(i,Qn))return t+"ым"}
return o||H("жшчщ",B(h))?(r.isAName()||r.isAPatronymic())&&i.endsWith("ч")&&!i.endsWith("вич")?a+"ом":qn(s,a,function(n,r){
return r?n+"ом":n+"ем"}):r.isASurname()||-1===h.indexOf("ё")?a+"ом":qn(s,a,function(n){return n+"ом"});case 7:
if("полпути"===i)return t;var w=rr.get(nr(r));if(w)return $n(w.map(function(n){return d(n)})).map(function(e){
return pr(n,r,e)});case 6:if(v)return p+"е";switch(u){case"и":if("полпути"===i)return t;case"ы":if(c)return dr(n,r,e,i)
;break;case"й":case"е":case"ё":case"я":case"ь":if(l&&r.isASurname()||cr(0,i)||gn(i,wn))return a+"ом"
;if(gn(i,On)||i.endsWith("ее"))return a+"ем";if(J(i,["воробей"])){var _=q(f);return _+P("ье",B(_))}
if(i.endsWith("ье")&&(tr.has(R(i))||gn(R(i),er)))break;if(gn(i,hr))return f+"и";if("й"===u||"иё"===F(i,2))return E()+"е"
;break;case"ц":return kn(t,r)+"це";case"к":if(S)return t+"е";if(Fn(i))return q(f)+"ке"}
return r.isASurname()||-1===h.indexOf("ё")?a+"е":qn(s,a,function(n){return n+"е"})}}function dr(n,r,e,t){
var i=function(){return"полминуты"!==t?"полу"+r.text().substring(3):r.text()}
;return"полпути"===t?Yn(n,en(r,q(i())+"ь"),e):t.endsWith("зни")||t.endsWith("сти")?Jn(n,en(r,q(i())+"ь"),e):Kn(n,en(r,q(i())+("ни"===F(t,2)?"я":"а")),e)
}var Er,Sr=y("аиыья");function vr(n){if(n.startsWith("пол")&&O(Sr,B(n))&&"л"!==n[3]&&M(n)>=2){
var r=n.substring(3),e=function(n,r){for(var e=0;e<n.length;e++)if(r(n.charCodeAt(e)))return e;return-1}(r,function(n){
return n>=S&&n<S+32||n===p});return e>=0&&O(N,r[e])}return!1}function pr(n,r,e){if(2===e){
var t=r.text(),i=r.lower(),u=Ln(r,i),s=q(t),a=vr(i)&&i.endsWith("я")||gr(i)
;return"й"===B(i)?R(s)+"ю":a?R(u)+"ю":Fn(i)?R(q(s))+"ку":R(u)+"у"}if(1===e)return lr(n,r,6)}function gr(n){
return"ь"===B(n)&&!n.endsWith("господь")||H("её",B(n))&&!J(n,["це","же"])}for(var mr=((Er={})[2]={all:{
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
"член-корреспондент":["член-корреспонденты","члены-корреспонденты"],"цыган":["цыгане","цыганы"]}},Er[1]={all:{
"гроздь":["грозди","гроздья"],"курица":["курицы","куры"],"стая":["стаи"],"щека":["щёки"],"береста":["берёсты"],
"верста":["вёрсты"],"десна":["дёсны"],"жена":["жёны"],"звезда":["звёзды"],"кинозвезда":["кинозвёзды"],
"медсестра":["медсёстры"],"метла":["мётлы"],"пчела":["пчёлы"],"сестра":["сёстры"],"слеза":["слёзы"]}},Er[3]={all:{
"брюхо":["брюхи"],"колено":["колена","колени","коленья"],"древо":["древа","древеса"],"ухо":["уши"],"око":["очи"],
"дно":["донья"],"чудо":["чудеса","чуда"],"небо":["небеса"],"бревно":["брёвна"],"ведро":["вёдра"],
"веретено":["веретёна"],"весло":["вёсла"],"гнездо":["гнёзда"],"зерно":["зёрна"],"знамя":["знамёна"],"колесо":["колёса"],
"облачко":["облачка"],"озеро":["озёра"],"полсотни":["полусотни"],"ребро":["рёбра"],"ремесло":["ремёсла"],
"седло":["сёдла"],"село":["сёла"]}
},Er),Ar=new cn,Wr=0,br=Object.values(mr);Wr<br.length;Wr++)for(var wr=br[Wr],_r=0,Cr=Object.values(wr);_r<Cr.length;_r++)for(var Or=Cr[_r],yr=0,Ir=Object.keys(Or);yr<Ir.length;yr++){
var Nr=Ir[yr];Ar.addInteger(U(Nr))}
var xr=["зять","деверь","друг","брат","собрат","стул","брус","обод","полоз","струп","подмастерье","якорь","перо","шило"],Tr=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),Mr=pn(["округ","остров","отпуск","паспорт","парус","поезд","погреб","рукав","цех"]),jr=pn(["повар","юнкер"]),Ur=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),Lr=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"]),kr=["крюк","лист","лоскут","повод","прут","сук","учитель","флигель","штабель"],Pr=["клин","колос","ком","край","соболь"],Vr=["дерево","звено","крыло"],zr=["безделье","варенье","воскресенье","жалованье","запястье","застолье","затишье","здоровье","зелье","изголовье","новоселье","одночасье","печенье","платье","побережье","поголовье","подворье","подземелье","подполье","поместье","предплечье","раздумье","сиденье","средневековье","увечье","угодье","устье"],Rr=["воробей","муравей","ручей","соловей","улей","жеребей","ирей","репей","чирей"]
;function Dr(n){return"барин"===n}var Fr=Bn;function qr(n,r,e,t,i){
var u=n.sd.hasStressedEndingPlural(r,Fr).map(function(n){return!n});return u.length?u.map(function(n){
return n?1===t.replace(/[^её]/g,"").length?i((r=e,u=t,s=Math.max(u.lastIndexOf("е"),u.lastIndexOf("ё")),
a=P("ё",r.substring(s,s+1)),r.substring(0,s)+a+r.substring(s+1))):i(e):i(R(e));var r,u,s,a}):[i(e)]}
function Br(n,r,e,t,i,u,s,a){var f=[],c=function(){return(u.endsWith("евич")||u.endsWith("евна"))&&u.indexOf("ье")>=0}
;function h(){var n=a,r=L(n).indexOf("ье"),e=P("и",n.substring(r,r+1));return n.substring(0,r)+e+n.substring(r+1)}
return O(mn,B(i))||H("яйь",B(u))||J(u,["сосед"])?c()?(f.push(h()+"и"),f.push(a+"и")):f.push.apply(f,qn(s,a,function(n){
return n+"и"})):"ц"===B(u)?f.push(kn(e,r)+"цы"):c()?(f.push(h()+"ы"),f.push(a+"ы")):f.push.apply(f,qn(s,a,function(n){
return n+"ы"})),f}function Gr(n,r){var e=r.text(),t=r.lower(),i=n.sd.hasStressedEndingPlural(r,Fr),u=Ln(r,t,i[0]),s=L(u)
;if(t.endsWith("яя"))return[D(e,2)+"ие"];var a=("й"===B(t)||O(I,B(t)))&&O(I,B(q(t)))?q(e):u,f=function(n,r){
if(!Ar.hasInteger(n._hash))return undefined;var e=rn(n),t=n.isAnimate(),i=mr[e];if(!i)return undefined
;var u=i.animateOnly;if(t&&u&&u.hasOwnProperty(r))return u[r].slice();var s=i.all
;return s&&s.hasOwnProperty(r)?s[r].slice():undefined}(r,t);if(f)return f;var c=rn(r),h=r.getDeclension()
;return-1===h?[e]:0===h?"путь"===t?["пути"]:t.endsWith("дитя")?[D(e,3)+"ети"]:[e]:1===h?function(n,r,e,t,i,u,s,a,f){
var c=[],h="ь"===B(u)?i:"к"===B(u)?q(i)+"чь":"г"===B(u)?q(i)+"зь":"й"===B(t)?q(e):J(t,["рь","ль"])?i:i+"ь"
;if(xr.includes(t))return c.push(h+"я"),$n(c);if(2===f){var o=function(n){
return"сын"===n?"сын":"человек"===n?"человек":null}(t);if("сын"===o)return c.push("сыновья"),
c.push.apply(c,Br(0,r,e,0,u,t,s,a)),$n(c);if("человек"===o)return c.push("люди"),c.push.apply(c,Br(0,r,e,0,u,t,s,a)),
$n(c);if(function(n,r){return!!kr.includes(n)||!("соболь"!==n||!r.isAnimate())
}(t,r))return c.push.apply(c,Br(0,r,e,0,u,t,s,a)),c.push(h+"я"),$n(c);if(function(n){return Pr.includes(n)
}(t))return c.push(h+"я"),$n(c);var l=function(n){return Tr.has(n)?1:Ur.has(n)?3:Lr.has(n)?4:0}(t),d=function(n,r){
var e=r.isAnimate();return!e&&gn(n,Mr)||e&&gn(n,jr)}(t,r);return 0!==l||d?(4===l&&c.push.apply(c,Br(0,r,e,0,u,t,s,a)),
gr(t)?c.push.apply(c,qr(n,r,i,u,function(n){return n+"я"})):s.includes(!0)?c.push(R(i)+"а"):c.push(i+"а"),
3===l&&c.push.apply(c,Br(0,r,e,0,u,t,s,a)),
$n(c)):r.isAnimate()&&(t.endsWith("анин")||t.endsWith("янин"))&&!r.isAName()||function(n){return"боярин"===n
}(t)||Dr(t)?(c.push(D(e,2)+"е"),Dr(t)&&c.push(D(e,2)+"ы"),$n(c)):function(n){return"цыган"===n}(t)?(c.push(e+"е"),
$n(c)):function(n){return"щенок"===n}(t)?(c.push(D(e,2)+"ки"),c.push(D(e,2)+"ята"),$n(c)):function(n){
return!(!n.endsWith("ребёнок")&&!n.endsWith("ребенок")||n.endsWith("жеребёнок")||n.endsWith("жеребенок")||n.endsWith("ястребёнок")||n.endsWith("ястребенок"))
}(t)?(c.push(D(e,7)+"дети"),$n(c)):function(n,r){return(n.endsWith("ёнок")||n.endsWith("енок"))&&r.isAnimate()
}(t,r)?(c.push(D(e,4)+"ята"),$n(c)):t.endsWith("ёночек")&&r.isAnimate()?(c.push(D(e,6)+"ятки"),$n(c)):function(n,r){
return n.endsWith("онок")&&H("жшч",G(n,5))&&r.isAnimate()}(t,r)?(c.push(D(e,4)+"ата"),$n(c)):Fn(t)?(c.push(D(e,2)+"ки"),
$n(c)):gn(t,On)?(J(t,yn)?c.push(D(e,2)+"ьи"):c.push(q(e)+"е"),
$n(c)):cr(0,t)?(t.endsWith("ый")||t.endsWith("ий")?c.push(q(e)+"е"):t.endsWith("ой")&&!J(t,["хой","ской"])?c.push(D(e,2)+"ые"):c.push(D(e,2)+"ие"),
$n(c)):t.endsWith("его")?(c.push(D(e,3)+"ие"),$n(c)):function(n){return Rr.includes(n)}(t)?(c.push(D(e,2)+"ьи"),
$n(c)):(c.push.apply(c,Br(0,r,e,0,u,t,s,a)),$n(c))}if(3===f){if(function(n){
return J(n,["ко","чо"])&&!J(n,["войско","облако"])}(t))return c.push(q(e)+"и"),$n(c);if(function(n){
return n.endsWith("имое")}(t))return c.push(i+"ые"),$n(c);if(function(n){return n.endsWith("ее")
}(t))return c.push(i+"ие"),$n(c);if(t.endsWith("ое"))return!function(n){return J(n,["г","к","ж","ш","х"])
}(u)?c.push(i+"ые"):c.push(i+"ие"),$n(c);if(function(n){return J(n,["ие","иё"])}(t))return c.push(D(e,2)+"ия"),$n(c)
;if(function(n){return J(n,["ье","ьё"])}(t)){var E=D(e,2);return"е"!==B(t)||function(n){return zr.includes(n)
}(t)||c.push(E+"ия"),c.push(E+"ья"),$n(c)}return function(n){return J(n,Vr)}(t)?(c.push(i+"ья"),$n(c)):function(n){
return J(n,["ле","ре"])}(t)?(c.push(i+"я"),$n(c)):function(n,r){return n.endsWith("судно")&&r.isATransport()
}(t,r)?(c.push(D(e,2)+"а"),$n(c)):(c.push.apply(c,qr(n,r,i,u,function(n){return n+"а"})),function(n){
return n.endsWith("щупальце")}(t)&&c.push.apply(c,Br(0,r,e,0,u,t,s,a)),$n(c))}return c.push(i+"и"),$n(c)
}(n,r,e,t,u,s,i,a,c):2===h?function(n,r,e,t,i,u,s,a){var f=[];if(function(n){return"заря"===n}(t))return f.push("зори"),
$n(f);if(function(n){return n.endsWith("ая")&&!n.endsWith("свая")
}(t))return H("жхчшщ",B(u))||J(u,["вк","гк","ск","цк","ньк"])?f.push(i+"ие"):f.push(i+"ые"),$n(f)
;return f.push.apply(f,Br(0,r,e,0,u,t,s,a)),$n(f)}(0,r,e,t,u,s,i,a):3===h?function(n,r,e,t,i,u,s,a,f){var c=[]
;if("мя"===F(t,2))return c.push(i+"ена"),$n(c);if(Object.keys(Hn).includes(t))return c.push(q(Hn[t])+"и"),$n(c)
;if(1===f)return c.push(a+"и"),$n(c);"и"===B(a)?c.push(a+"я"):c.push(a+"а");return $n(c)}(0,0,0,t,u,0,0,a,c):[e]}
var Hr=pn(["ли","си","би","ви","ди","ти","пи","ри","ни","фи","зи","ьи","ья","ия","ря","ля","ая","аи","ои","уи","эи","ыи","яи","ёи","юи","еи","ии"]),Jr=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],Xr=["головы","громадины","детины","деревенщины","дохлятины","дубины","ехидины","жадины","зверины","идиотины","кислятины","молодчины","орясины","остолопины","сиротины","скотины","старейшины","старины","старшины","уродины"],Yr=pn(Xr),Kr=["адреса","паспорта","поезда","цеха","снега","бункера","буфера","берега","вымпела","голоса","города","договора","жемчуга","колокола","короба","корпуса","крейсера","кузова","леса","мастера","номера","облачка","острова","отпуска","паруса","повара","погреба","пояса","провода","пропуска","рукава","сахара","свитера","сервера","счета","тормоза","холода","хутора","цвета","черепа","шторма","штуцера","юнкера","ястреба","суда","фельдшера","кучера","пристава"],Qr=pn([].concat(Kr,["ктора","хтера"])),Zr=new Set([].concat(Kr,["бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"])),$r=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),ne=new Set(["гектары","рельсы"]),re=new Set([].concat(Xr,["абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"])),ee=new cn
;Zr.forEach(function(n){return ee.addInteger(j(n))}),$r.forEach(function(n){return ee.addInteger(j(n))}),
ne.forEach(function(n){return ee.addInteger(j(n))});var te=new cn;re.forEach(function(n){return te.addInteger(j(n))})
;var ie=pn(["жи","ши","чи","ля","ли","чи","ри","ти","ди","сани","борщи","клещи","товарищи","плащи","прыщи","хрящи"]),ue=pn(["братья","брусья","деревья","донья","звенья","клинья","клочья","коленья","колосья","колья","комья","крылья","крючья","листья","лоскутья","лохмотья","перья","платья","поводья","прутья","стулья","сучья","хлопья","шилья"]),se=pn(["ишки","дружки","тки","папочки","дедушки","дядюшки","батюшки","катанки","петрушки","шестерки"]),ae=pn(["жки","шки","чки","рки","натки","хатки","ятки","етки","чётки","мки","нки","педки","илки"]),fe=pn(["шок","щок","жок","зок","аток","яток","еток"]),ce=pn(["вна","вца","вцы","пла","дца","дра","судна","рки","рцы","тлы","рна","тна","енца","десны","дёсны","рёбра","ребра","сёдла","сосны"])
;function he(n){return Jr.includes(n)}
var oe=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],le={2:0,3:1,4:2,5:3,6:4,7:4
},de=[["ям","ам"],["ями","ами"],["ях","ах"]],Ee={3:0,5:1,6:2,7:2
},Se=["жки","шки","чки","ножны"],ve=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],pe=["сестры","сёстры","серьги"],ge=["льц","сьм","деньг","ьк","йк","дьб","рьм"],me=pn(["земли","петли","бли","пли","вли","туфли","вафли"]),Ae=["зять","деверь"],We=y("иы")
;function be(n,r,e,t){var i=L(t),u=B(i),s=C(u);if(e===Bn||4===e&&!r.isAnimate())return t;if(We&s)if(2===e||4===e){
if(i.endsWith("овичи")||i.endsWith("евичи"))return q(t)+"ей"
;if((i.endsWith("вны")||i.endsWith("полусотни"))&&"овны"!==i)return D(t,2)+"ен";if("княжны"===i)return D(t,2)+"он"
}else if(5===e){if((i.endsWith("дети")||i.endsWith("люди"))&&!i.endsWith("нелюди"))return q(t)+"ьми"
;if(i.endsWith("вери")||i.endsWith("дочери"))return[q(t)+"ями",q(t)+"ьми"]}
var a=rn(r),f=i.endsWith("цы")?q(t):jn(t,i),c=gn(i,Zn)&&(r.isASurname()||4===a)&&!gn(i,Yr),h=oe[le[e]]
;if(c||i.endsWith("ничьи"))return t+h[0];if(i.endsWith("ые"))return D(t,2)+h[1]
;if(i.endsWith("ие")||gn(i,Nn))return f+h[2];if(e>2&&4!==e){var o=de[Ee[e]]
;return gn(i,Hr)?q(t)+o[0]:n.sd.hasStressedEndingPlural(r,e).includes(!0)?R(f)+o[1]:f+o[1]}
var l=r.getDeclension(),d=function(){var u=L(f)
;if(J(u,ve)&&!i.endsWith("сумерки")||"зл"===u||J(i,Se)&&n.sd.hasStressedEndingPlural(r,e).includes(!0)){var s=B(f)
;return q(f)+P("о",s)+s}if(gn(i,ce)&&!i.endsWith("недра")||J(i,Se)){var a=G(t,2);return D(t,2)+P("е",a)+a}if(J(i,pe)){
var c=G(t,2);return("ь"===G(i,3)?R(D(t,3)):R(D(t,2)))+P("ё",c)+c}if(J(u,ge)){var h=B(f);return D(f,2)+P("е",h)+h}
return i.endsWith("сла")||i.endsWith("слы")?q(f)+"ел":f};if([3,0].includes(l)){if(i.endsWith("и"))return q(t)+"ей"
;if(function(n){return"гроздья"===n}(i))return q(t)+"ев"}var E=G(i,3);if(1!==a){var p=function(n,r){
return r.hasInteger(j(n))}(i,ee);if(p&&function(n){return Zr.has(n)}(i))return q(t)+"ов";if(p&&function(n){
return $r.has(n)}(i)&&!r.isAName())return[d(),q(t)+"ов"];if(p&&function(n){return ne.has(n)}(i))return[q(t)+"ов",d()]
;if(4===a&&!he(i)&&!H("жшч",E)||function(n,r){return r.hasInteger(j(n))}(i,te)&&function(n){return re.has(n)
}(i)||r.isAName()&&2===a&&r.lower().endsWith("а")||"барин"===r.lower())return d();switch(u){case"и":case"я":
if(gn(i,ie)||"щи"===i||he(i)||r.lower().endsWith("ь")&&!J(r.lower(),Ae))return("ь"===B(q(i))?D(t,2):q(t))+"ей"
;if("и"===u)return function(n){return n.endsWith("ульи")
}(i)?q(t)+"ев":i.endsWith("ьи")?2===a?q(t)+"ёв":D(t,2)+"ей":function(n){
return["ча","кле","холу","ху"].includes(n.slice(0,-1))}(i)?q(t)+"ёв":i.endsWith("ищи")?d():function(n){
return n.endsWith("мессии")
}(i)?q(t)+"й":O(I,G(i,2))?q(t)+"ев":!gn(i,ae)||2===a&&!gn(R(i),se)||gn(r.lower(),fe)?q(t)+"ов":d()
;if(gn(i,ue))return q(t)+"ев";if(function(n){return J(n,["зятья","кумовья","деверья","края","острия"])
}(i))return q(t)+"ёв";if(function(n){return J(n,["ья","ия"])
}(i))return 2===a||"ружья"===i||"фоторужья"===i?D(t,2)+"ей":D(t,2)+"ий";break;case"а":var g=function(n){
return n.endsWith("семена")?"семена":n.endsWith("стремена")?"стремена":null}(i);return g?D(t,3)+"ян":function(n){
return!n.endsWith("мена")||n.endsWith("семена")||n.endsWith("стремена")?null:"мена"
}(i)?D(t,3)+"ён":r.lower().endsWith("яйцо")?P("яиц",q(t)):i.endsWith("нца")?[d(),q(t)+"ев"]:gn(i,Qr)?q(t)+"ов":d()
;case"ы":return function(n){
return n.endsWith("ницы")||n.endsWith("лицы")||n.endsWith("пицы")||n.endsWith("бицы")?n.slice(-3):null
}(i)?q(t):i.endsWith("цы")?q(t)+"ев":q(t)+"ов";default:if(function(n){return n.endsWith("не")}(i))return d()}}
if(function(n){return n.endsWith("йки")}(i))return D(t,3)+"ек";if(i.endsWith("ки")){if("ь"===E){var m=B(q(t))
;return D(t,3)+P("е",m)+m}if(H("жшч",E))return d();if(O(x,E))return D(t,2)+"ок"}if(he(i))return q(t)+"ей"
;if(function(n){return J(n,["аи","ои","еи","эи","уи"])}(i))return q(t)+"й";if(function(n){return"свечи"===n
}(i))return[q(t),q(t)+"ей"];if(function(n){return"пригоршни"===n}(i))return[q(t)+"ей",D(t,2)+"ен"];if(function(n){
return"тихони"===n}(i))return[D(t,2)+"нь",q(t)+"ей"];if(function(n){return J(n,["ьи","ии"])
}(i))return n.sd.hasStressedEndingSingular(r,e).includes(!0)?D(t,2)+"ей":D(t,2)+"ий";if(function(n){
return n.endsWith("ни")&&O(x,G(n,3))}(i))return function(n){return["барышни","боярышни","деревни"].includes(n)
}(i)?D(t,2)+"ень":function(n){return n.endsWith("кухни")}(i)?D(t,2)+"онь":function(n){return"сотни"===n
}(i)?[D(t,2),D(t,2)+"ен"]:D(t,2)+"ен";if(L(f).endsWith("ийк"))return D(f,2)+"ек";if(f.length===i.length-1&&gn(i,Hr)){
var A=G(f,2).charCodeAt(0);if(A!==S+9&&A!==S+28&&A!==v+9&&A!==v+28||r.isAnimate())return gn(i,me)?q(f)+"ель":f+"ь"
;var W=B(f);return D(f,2)+P("е",W)+W}return d()}var we=function(){function n(){this.sd=vn()}var r=n.prototype
;return r.decline=function(n,r,e){
var t=nn.create(n),i=e?L(e.charAt(0))!==e.charAt(0):t.lower().charCodeAt(0)!==t.text().charCodeAt(0),u=_e(this,t,r,e)
;return u[0]===undefined?u:z(i,u)},r.pluralize=function(n){var r=nn.create(n)
;return r.isPluraleTantum()?[r.text()]:z(r.lower().charCodeAt(0)!==r.text().charCodeAt(0),Gr(this,r))},
r.getLocativeForms=function(n){var r=this,e=nn.create(n),t=e.getDeclension();if(t>=0&&t<=3){var i=rr.get(nr(e))
;if(i instanceof Array)return i.map(function(n){return new c(function(n){switch(1+(n>>3&7)){case o.V:return"в"
;case o.VO:return"во";case o.NA:return"на"}}(n),function(n,r,e,t){switch(r){case 0:return Yn(n,e,6);case 1:
return pr(n,e,t);case 2:return Kn(n,e,6);case 3:return Jn(n,e,6)}}(r,t,e,d(n)),n>>6)})}return[]},n}()
;function _e(n,r,e,t){var i=Ce(n,r,e,t);return i instanceof Array?i:[i]}function Ce(n,r,e,t){var u=r.text(),s=i(e)
;if(!t&&r.isASurname()&&r.lower().includes("-"))return r.text().split("-").map(function(e){
if(""===e||$.has(e.toLowerCase()))return e;var t=Ce(n,r.derive(e),s,undefined);return Array.isArray(t)?t[0]:t
}).join("-");var a=r.getDeclension();if(r.isIndeclinable())return u;if(r.isPluraleTantum())return be(n,r,s,u)
;if(t)return be(n,r,s,t);switch(a){case-1:return u;case 0:return Yn(n,r,s);case 1:return lr(n,r,s);case 2:
return Kn(n,r,s);case 3:return Jn(n,r,s)}}return n.CASES=r,n.Case=e,n.Engine=we,n.Gender=s,n.Lemma=nn,n.LocativeForm=c,
n.LocativeFormAttribute=h,n.createLemma=function(n){return nn.create(n)},n.createLemmaOrNull=function(n){
return nn.createOrNull(n)},n}({});
//# sourceMappingURL=RussianNouns.es5.js.map
