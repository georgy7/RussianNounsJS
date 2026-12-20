/*!
  RussianNounsJS v3.0.0-beta.0-SNAPSHOT
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
"use strict"
;const e=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),t=Object.freeze({
NOMINATIVE:e[0],GENITIVE:e[1],DATIVE:e[2],ACCUSATIVE:e[3],INSTRUMENTAL:e[4],PREPOSITIONAL:e[5],LOCATIVE:e[6]
}),n=Object.fromEntries(e.map((e,t)=>[e,t+1]));function r(e){return"number"==typeof e?e:n[e]}
const s=Object.freeze(["женский","мужской","средний","общий"]),i=Object.freeze({FEMININE:s[0],MASCULINE:s[1],
NEUTER:s[2],COMMON:s[3]}),u=1,c=2,a=3;function o(e){const t=new Set;let n=0;for(let r of e)n+=r,t.add(n);return t}
function f(e){return 1<<e}function h(e,t,n){this.preposition=e,this.word=t,this.attributes=n}const l=Object.freeze({
CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,RESOURCE:128,
CONDITION:256,EXPOSURE:f(9),MOTION:f(10),EVENT:f(11),WITH_ADJECTIVE:f(12),WITHOUT_ADJECTIVE:f(13)}),d=Object.freeze({
V:1,VO:2,NA:3});function E(e,t,n){return n<<6|(e-1&7)<<3|t-1&7}function S(e){return 1+(7&e)}
const g="а".charCodeAt(0),p="А".charCodeAt(0),A="ё".charCodeAt(0),W="Ё".charCodeAt(0),m=1025===W,b=m?1024:W,w=m?1039:W,_=m?1104:A,C=m?1119:A,O=_-b
;function I(e){const t=e.charCodeAt(0),n=t-g;return t===A?32:n===(31&n)?1<<n:0}function x(e,t){return 0!==(e&I(t))}
function N(e){let t=0;for(let n=0;n<e.length;n++)t|=I(e[n]);return t}const T=N("аеиоуыэюя"),y=67108863&~T,M=512^y
;function j(e){return x(T,e)}function U(e){return e.split("").filter(j).length}function L(e){let t=5381;const n=e.length
;for(let r=0;r<n;r++)t=33*t+e.charCodeAt(r)|0;return t>>>0}function k(e){const t=e.replaceAll("ё","е")
;let n=t.length%2,r=1,s=5381;function i(){s=(33*s+(255&n))%4294967296,n>>=8,r-=8}for(let e of t){
const t=e.charCodeAt(0)>=g&&e.charCodeAt(0)<g+32?e.charCodeAt(0)-g&31:e.charCodeAt(0)-1040&31;n|=t<<r,r+=5,r>=8&&i()}
r>0&&i();const u=t.charCodeAt(0)%2;return 2*(2147483647&s)+u}function P(e){for(let t=0;t<e.length;t++){
const n=e.charCodeAt(t);if(n>=p&&n<=p+31||n>=b&&n<=w)break;if(t===e.length-1)return e}let t=new Array(e.length)
;for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);r>=p&&r<=p+31?r+=32:r>=b&&r<=w&&(r+=O),t[n]=r}
return String.fromCharCode.apply(null,t)}function v(e){if(m)return e.toLowerCase();let t=new Array(e.length)
;for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);r>=p&&r<=p+31||r>=65&&r<=90?r+=32:r>=b&&r<=w&&(r+=O),t[n]=r}
return String.fromCharCode.apply(null,t)}function V(e,t){return t===v(t)?e:function(e){let t=new Array(e.length)
;for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);r>=g&&r<=g+31?r-=32:r>=_&&r<=C&&(r-=O),t[n]=r}
return String.fromCharCode.apply(null,t)}(e)}function z(e){if(0===e.length)return"";const t=e.charCodeAt(0)
;return t>=g&&t<=g+31?String.fromCharCode(t-32)+e.slice(1):t>=_&&t<=C?String.fromCharCode(t-O)+e.slice(1):e}
function R(e,t){return e?t.map(z):t}function D(e){return e.replaceAll("ё","е").replaceAll("Ё","Е")}function F(e,t){
return e.substring(0,e.length-t)}function q(e,t){return e.substring(e.length-t)}function B(e){return F(e,1)}
function G(e){return H(e,1)}function H(e,t){const n=e.length-t;return n>=0?e.substring(n,n+1):""}function J(e,t){
return 1===t.length&&e.includes(t)}function X(e,t){return t.some(t=>e.endsWith(t))}
const Y=new Set(["агидель","гизель","жизель","нинель","рахиль","рашель"]),K=new Set(["айхуа","арменуа","клаудиа"]),Q=new Set(["бова","кучерна"]),Z=new Set(["алия","асия","галия","зульфия","гульфия","альфия"]),$=new Set(["шенгелая"]),ee=new Set(["абдул","абдоль","аль","бен","белиц","бонч","вар","ван","гасан","корвин","кристо","книппер","мелик","монте","призван","спасо","шолом","тер","сухово","фон","дюссар","дюмон"])
;class te{constructor(e){e instanceof te?(this._txt=e._txt,this._lc=e._lc,this._hash=e._hash,
this._flags=e._flags):(e.pluraleTantum?this._flags=5:this._flags=1+s.indexOf(e.gender),this._txt=e.text,
this._lc=v(e.text),this._hash=k(this._lc),this._flags|=8*(1&e.indeclinable),this._flags|=16*(1&e.animate),
this._flags|=32*(1&e.surname),this._flags|=64*(1&e.name),this._flags|=128*(1&e.patronymic),
this._flags|=256*(1&e.transport),
this._flags|=f(16)*(2+ue(this._lc,e.pluraleTantum,ne(this),e.indeclinable,(1&e.surname)+((1&e.name)<<1)+((1&e.animate)<<2))))
}static create(e){if(e instanceof this)return e;const t=ie(e);if(t)throw new Error(t);return Object.freeze(new this(e))}
static createOrNull(e){return null===ie(e)?Object.freeze(new this(e)):null}equals(e){
return e instanceof te&&this._flags===e._flags&&this.lower()===e.lower()}text(){return this._txt}lower(){return this._lc
}derive(e){if(se(e))throw new Error("A text is required.");const t=new te(this);t._txt=e,t._lc=v(e),t._hash=k(t._lc)
;const n=(t._flags>>5&1)+((t._flags>>6&1)<<1)+((t._flags>>4&1)<<2)
;return t._flags=65535&t._flags|f(16)*(2+ue(t._lc,this.isPluraleTantum(),ne(t),this.isIndeclinable(),n)),
Object.freeze(t)}isPluraleTantum(){return 5==(7&this._flags)}getGender(){const e=ne(this);if(e>=1&&e<=4)return s[e-1]}
isIndeclinable(){return!!(8&this._flags)}isAnimate(){
return!!(16&this._flags)||this.isASurname()||this.isAName()||this.isAPatronymic()}isASurname(){return!!(32&this._flags)}
isAName(){return!!(64&this._flags)}isATransport(){return!!(256&this._flags)}isAPatronymic(){return!!(128&this._flags)}
getDeclension(){return(this._flags>>16)-2}getSchoolDeclension(){const e=this.getDeclension();return 1===e?2:2===e?1:e}}
function ne(e){return 7&e._flags}function re(e,t){const n=new te(e);return n._txt=t,n._lc=v(t),n._hash=k(n.lower()),
Object.freeze(n)}const se=e=>"string"!=typeof e||0===e.length;function ie(e){if(null==e)return"No parameters specified."
;if("object"!=typeof e)return"A text is required."
;for(let t of["pluraleTantum","indeclinable","animate","surname","name","patronymic","transport"]){
if((e=>null!=e&&"boolean"!=typeof e)(e[t]))return t+" must be boolean."}if(se(e.text))return"A text is required."
;if(!e.pluraleTantum){if(null==e.gender)return"A grammatical gender required."
;if(!s.includes(e.gender))return"Bad grammatical gender."}return null}function ue(e,t,n,r,s){if(t)return-2;if(r)return-1
;if(s){const t=!!(1&s),r=!!(2&s),i=G(e),u="а"===i||"я"===i;if(r&&x(T,i)&&!u)return-1
;if(r&&"а"===i&&x(T,q(e,2)[0])&&!K.has(e))return-1;if((r||t)&&(1===n||4===n)){if(x(T,i)&&!u)return-1
;if(e.endsWith("ль")&&!Y.has(e))return-1}if(t&&2===n&&("е"===i||"ё"===i||"э"===i||"и"===i))return-1}const i=G(e)
;switch(n){case 1:return"а"===i||"я"===i?2:x(y,i)?-1:3;case 2:return"а"===i||"я"===i?2:"путь"===e?0:1;case 3:
return["дитя","полудитя"].includes(e)?0:"мя"===q(e,2)?3:1;case 4:return"а"===i||"я"===i?2:"и"===i?-1:1;default:return-2}
}
const ce=o([11720389,548,1024,1479,2622,2867,1222,2642,264,1328,137,123,397,65542229,212447047,31729170,8094836,1056,21701789,35520559,40358,21819,28248,119786,63892,31809,7356,74383,72369,5945,28902,90120738,21187517,91925642,3054826,1600765,65934,30948851,5569212,4205640,5412804,6787095,9749916,3940084,1511466,1303038,16090470,1376628,49919694,3827522,37915959,14032615,28701924,224587434,637275762,51079457,391103676,24108070,158999424,232633267,6058815,66599250,692781441,816204112,55209380,72754,90006,80058,45564,67845,42548,27193,21401,139393,750335,170896,4424,1566,6264,154969,17292,17229,175112,83011,117872,4183,13065,108972,108088,343663,66210,334,17090,380271,283272,59007,35796,230801,1067156,19992,157124,12433,252644,2626,23776,630482,531296,304718,90891,726,23116,47653,30493,167310,50156,123071,477118,241821,55660,908992,534269,205157,11218,2490,660,66391,46856,847526,68710,8450,36630,15642,109864,41716,354482,79820,51876,97325,5506,46436,191803,3957,40876,126323,2347821,338490,73216,475569,87602,29642,4220,10760,16896,50156,17424,35178,167244,126786,33643,30488,65045,35961,51453,55660,4,152461,138332,1958,34200,3709,61381,17424,30158,80591,11218,44099,260487]),ae=o([11720389,548,1024,1060,4,5904,1848,4404,330555234,4691346,3365076,1045362,7414584,960432,10564312,253286,16178203,4357,4355,11350,31120,5248,40591,62367,54057,50487,13069,3664,39764,10263,3002,5810,8844,24551,4091,56761,21785,30553,55147139,15960625,1933097,12258067,16302047,54210486,45688435,1659767,4813249,33577763,2501798,10056946,672528,14209351,2012340,1655412,4652736,62568,148698,21186,71129124,260014161,108045611,1007583269,2026464,22799532,750068913,1499532,1285428194,74598,22348,6599,132273,309821,156816,397448,179394,148036,100257,21779,11218,36631,345954,50442,104394,2724,112115,30690,10552,31377,11286,7168,14612,51480,116537,192258,163145,65604,97951,1363157,212810,431243,2622,425588,275284,150351,570568,244701,16659,26136,130134,11040,159389,728373,3476,726,1290392,224730,189158,11218,2490,10750,21608,143747,65974,664563,84036,16283,17424,5758,45080,33066,1782,90658,37101,56107,233163,14216,5518,179264,2525,146957,111342,80594,2309,4217,25432,26905,29980,518951,1458289,523705,4202,477865,149368,126310,47828,212678,22744,269176,179119,4399,35997,69696,41777,41,127336,4202,73153,46372,114255,126869,23630,11218])
;class oe{constructor(){this._filter=new Uint8ClampedArray(512)}addInteger(e){this._filter[le(fe(e))]|=de(fe(e)),
this._filter[le(he(e))]|=de(he(e))}hasInteger(e){
return!!(this._filter[le(fe(e))]&de(fe(e)))&&!!(this._filter[le(he(e))]&de(he(e)))}clone(){const e=new oe
;return e._filter=Uint8ClampedArray.from(this._filter),e}}function fe(e){return 4095&e}function he(e){
return 4095&(e>>>12^e>>>24)}function le(e){return e>>>3}function de(e){return 1<<7-(7&e)}const Ee=function(){
const e=new oe;return ce.forEach(t=>e.addInteger(t)),ae.forEach(t=>e.addInteger(t)),Object.freeze(e)}();function Se(){
let e;const t=function(){
const e=new Map,t=Ee.clone(),n=(e,t,n)=>4294967296*((511&e)<<8|255&t)+n,s=e=>e.lower().indexOf("ё")+1&255,i=t=>{
const r=t._hash,i=s(t),u=511&t._flags,c=e.get(n(u,i,r));return void 0!==c?c:e.get(n(31&u,i,r))},u=e=>{switch(e){case"E":
return[!0];case"e":return[!0,!1];case"b":case"s":return[!1,!0];default:return[!1]}};return{put(r,i){
const u=i.split("-"),c=(e,t)=>e.length!==t||e.split("").some(e=>!"SsbeE".includes(e))
;if(2!==u.length||c(u[0],7)||c(u[1],6))throw new Error("Bad settings format.");const a=te.create(r)
;e.set(n(511&a._flags,s(a),a._hash),i),t.addInteger(a._hash)},hasStressedEndingSingular(e,n){if(t.hasInteger(e._hash)){
const t=r(n);if(t>=1&&t<=7){const n=i(e);if(n){const e=n.split("-")[0];return u(e[t-1])}if(2===ne(e)){
if(ce.has(e._hash))return u("SEESEEE"[t-1]);if(ae.has(e._hash))return u("SEEEEEE"[t-1])}}}return[]},
hasStressedEndingPlural(e,n){if(t.hasInteger(e._hash)){const t=r(n);if(t>=1&&t<=6){const n=i(e);if(n){
const e=n.split("-")[1];return u(e[t-1])}if(2===ne(e)&&(ce.has(e._hash)||e.isAnimate()&&ae.has(e._hash)))return u("E")}}
return[]}}}();function n(n,r){const s=r.split(",");for(let r of s)e.text=r,t.put(e,n)}return e={pluraleTantum:!0},
n("SSSSSSS-SSSSSS","ножны"),e={gender:i.MASCULINE},n("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),
n("SSSSSSS-EEEEEE","адрес,век,вечер,город,детдом,поезд,спецсчёт,субсчёт"),
n("SSSSSSE-EEEEEE","берег,бок,вес,лес,снег,дом,катер,счёт,мёд"),n("SSSSSSS-bbbbbb","вексель,ветер"),
n("SSSSSSE-ESEEEE","глаз"),n("SSSSSSE-bEEbEE","год"),n("SSSSSSb-bbbbbb","цех"),n("SbbSbbb-bbbbbb","грош,шприц"),
n("SssSsss-ssssss","кишмиш,кряж,слеш,слэш"),n("SEESeEE-EEEEEE","стеллаж"),n("SeeSeee-eeeeee","шиномонтаж"),e={
gender:i.MASCULINE,animate:!0},n("Sssssss-ssssss","паныч"),n("SSSSSSS-SSSSSS","балансёр,шофёр"),e={gender:i.NEUTER},
n("EEEEEEE-SsESEE","плечо"),
n("EEEEEEE-SSSSSS","тесло,стекло,автостекло,бронестекло,оргстекло,пеностекло,смарт-стекло,спецстекло,бедро,берцо,блесна,чело,стегно,стебло"),
e={gender:i.FEMININE},n("EEEbEEE-SSESEE","щека"),n("EEEEEEE-SSESEE","слеза"),n("EEEEEEE-SESSSS","семья,макросемья"),
n("EEEEEEE-SEESEE","вожжа,свеча"),n("EEESEEE-SSSSSS","душа"),n("EEEEEEE-eEeeee","скамья"),
n("EEEEEEE-EEEEEE","башка,кишка,ладья,лапша,моча,пыльца,статья"),e={gender:i.FEMININE,animate:!0},
n("EEEEEEE-SESESS","свинья,овца"),e={gender:i.COMMON,animate:!0},n("EEEEEEE-SSSSSS","судья"),
n("EEEEEEE-EEEEEE","левша"),t}function ge(e){let t=new Map;for(let n of e){let e=t;for(let t=n.length-1;t>=0;t--){
const r=n.charCodeAt(t);if(t>0){const t=e.get(r);if(0===t)break;void 0===t&&e.set(r,new Map),e=e.get(r)}else e.set(r,0)}
}return t}function pe(e,t){let n=t;for(let t=e.length-1;t>=0;t--){const r=e.charCodeAt(t);if(!n.has(r))return!1;{
const e=n.get(r);if(0===e)return!0;n=e}}return!1}
const Ae=N("гжкхчшщ"),We=N("влмнстх"),me=N("клрс"),be=N("бвклмнрстх"),we=ge(["ое","нький","ский","ской","лстой","отой","утой","евой","овой","живой"]),_e=ge(["ее","ое","нький","ский","ской","лстой","отой","утой"]),Ce=ge(["евой","овой","отой","живой"]),Oe=ge(["шний","жний","щий","ший","жий","чий"]),Ie=["божий","ажий","яжий","ужий","южий","бульдожий","кабарожий","медвежий","носорожий","миножий"],xe=ge(Ie),Ne=ge(Ie.map(e=>F(e,2)+"ьи")),Te=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(k)),ye=new oe
;Te.forEach(e=>ye.addInteger(e))
;const Me=ge(["овёс","ковёр","костёр","шатер","шатёр","козел","козёл","котел","котёл","орел","орёл","осел","осёл","узел","уголь","чок","ешок","хол"])
;function je(e,t){const n=G(t);if(x(512|T,n)){if(x(T,H(t,2))){const n=F(e,2);return pe(t,xe)?n+V("ь",n):n}
if("й"!==n)return B(e)}return e}const Ue=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"]
;function Le(e,t,n){const r=e.text(),s=G(t),i=I(s);let u;return(9748|T|1<<28)&i&&((512|T)&i?u=function(e,t,n){
const r=H(t,2);return"ь"===r||"о"===n&&x(We,r)?B(e):je(e,t)}(r,t,s):"к"===s?u=function(e,t,n){
return e.length>=4&&X(t,["рёк","нёк","лёк"])&&!1!==n?F(e,2)+"ьк":t.endsWith("ёк")&&x(T,H(t,3))?F(e,2)+"йк":void 0
}(r,t,n):"ь"===s?u=function(e,t,n){
return Te.has(e._hash)||pe(n,Me)?F(t,3)+H(t,2):n.endsWith("ень")&&2===ne(e)&&!X(n,Ue)?F(t,3)+"н":B(t)
}(e,r,t):(["лёд","лед","лён"].includes(t)||"лев"===t&&e.isAnimate())&&(u=F(r,2)+V("ь",H(r,2))+G(r))),
u||(u=function(e,t,n){
return 0!==(me&n)&&pe(t,Me)&&!["новосел","новосёл"].includes(t)||0!==(be&n)&&(ye.hasInteger(e._hash)&&Te.has(e._hash)||e.isAnimate()&&t.endsWith("посол"))
}(e,t,i)?F(r,2)+G(r):r),u}function ke(e,t){const n=B(e),r=B(t.lower());if("а"===G(r))return n
;if(X(r,["зне","жне","гре","спе","мудре"])||q(B(r),3).split("").every(e=>x(M,e))||t.isAName())return n
;if("ле"===q(r,2)){const e=H(r,3);return x(T,e)||"л"===e?B(n)+"ь":n}
return x(T,G(r))&&"и"!==G(r)?x(T,G(B(r)))?F(e,2)+"й":X(t.lower(),["месяц"])?n:F(e,2):n}
const Pe=ge(["лапоток","желток","нишок","ришок","ишек"]),ve=["поток","приток","переток","проток","биоток","электроток","восток","водосток","водоток","воток","знаток"],Ve=ge(["пророк","обморок","волок"]),ze=new Set(["инок","исток","порок","сток","урок","заток","зарок","морок","сулок","щелок","амок","диплодок","монокок","экивок","лежебок","ничевок","едок","седок","артишок","электрошок","белосток","быстроток","ливнесток","прямоток","фототок"]),Re=["ушок"]
;function De(e){
return!!(X(e,["чек","шек"])&&e.length>=6)||(!!pe(e,Pe)||!(!e.endsWith("ок")||e.length<4)&&(!!X(e,Re)||!ze.has(e)&&(!pe(e,Ve)&&(!X(e,ve)&&(!x(T,H(e,3))&&(x(T,H(e,4))||X(F(e,2),["ст","рт"])))))))
}function Fe(e,t,n){return(e.length?e:[!1]).map(e=>n(e?D(t):t,e))}const qe=1,Be=4,Ge={дочь:"дочерь",мать:"матерь"}
;function He(e,t,n){const r=t.text(),s=t.lower();if(![qe,Be].includes(n)&&Object.keys(Ge).includes(s)){
return He(e,re(t,Ge[s]),n)}let i=Le(t,s);if(function(e){
return e.endsWith("полночь")||e.startsWith("пол")&&x(Je,G(e))&&U(e)>=2}(s)&&(i="полу"+i.substring(3)),
"мя"===q(s,2))switch(n){case qe:case Be:return r;case 2:case 3:case 6:case 7:return i+"ени";case 5:return i+"енем"
}else switch(n){case qe:case Be:return r;case 2:case 3:case 6:case 7:return i+"и";case 5:
return X(s,["вошь","рожь","церковь"])?r+"ю":i+"ью"}}const Je=N("иы");function Xe(e,t,n){const r=t.text(),s=t.lower()
;if(s.endsWith("путь"))return 5===n?B(r)+"ём":He(e,t,n);if(!s.endsWith("дитя"))return r;switch(n){case qe:case Be:
return r;case 2:case 3:case 6:case 7:return r+"ти";case 5:return[r+"тей",r+"тею"]}}function Ye(e,t,n){
const r=t.text(),s=t.lower(),i=Le(t,s),u=P(i),c=B(r),a=B(s),o=()=>"я"===G(s),f=()=>s.endsWith("ая")&&!(2===U(s)||x(T,G(u))),h=()=>s.endsWith("яя")&&!(2===U(s)||x(T,G(u))),l=["жая","шая"],d=t.isASurname()&&!Q.has(s)&&(1===ne(t)||4===ne(t))&&(s.endsWith("ова")||s.endsWith("ева")||s.endsWith("ёва")||s.endsWith("на")),E=(t.isAName()||$.has(s))&&s.endsWith("ая")&&!X(s,l)
;switch(n){case qe:return r;case 2:
return E?c+"и":h()||X(s,l)?i+"ей":f()?i+"ой":d?c+"ой":s.endsWith("ничья")?c+"ей":o()||x(Ae,G(u))?c+"и":c+"ы";case 3:
return E?c+"е":h()||X(s,l)?i+"ей":f()?i+"ой":d?c+"ой":t.isAName()&&Z.has(s)?c+"е":"ия"===q(s,2)?c+"и":s.endsWith("ничья")?c+"ей":c+"е"
;case Be:return E?c+"ю":f()?i+"ую":h()?i+"юю":o()?c+"ю":c+"у";case 5:
return E?c+"ей":t.isAName()&&Z.has(s)?c+"ёй":h()||X(s,l)?i+"ею":f()?[i+"ой",i+"ою"]:o()||J("жшчщц",G(u))&&!e.sd.hasStressedEndingSingular(t,n).includes(!0)?"и"===G(a)?c+"ей":[c+"ей",c+"ею"]:[c+"ой",c+"ою"]
;case 6:case 7:
return E?c+"е":h()||X(s,l)?i+"ей":f()?i+"ой":d?c+"ой":t.isAName()&&Z.has(s)?c+"е":"ия"===q(s,2)?c+"и":s.endsWith("ничья")?c+"ей":c+"е"
}}const Ke=ge(["ов","ев","ёв","ин","ын"]),Qe=function(e,t){let n=t;for(let t=0;t<e.length;t++){
const r=e.charCodeAt(t),s=n;n=new Map,n.set(r,s)}return n}("ы",Ke);function Ze(e){
return e.filter((t,n)=>e.indexOf(t)===n)}function $e(e){const t=1&e.lower().includes("ё")
;return 4294967296*((65535&e._flags)<<1|t)+e._hash}const et=Object.freeze(function(){const e=new Map,t={
gender:i.MASCULINE},n={gender:i.MASCULINE,animate:!0};function r(t,n,r,s,i){
const u=s.split(","),c=i instanceof Array?i:[2];for(let s of u){t.text=s;const i=$e(te.create(t));let u=e.get(i)
;u||(u=[],e.set(i,u));for(let e of r)for(let t of c)u.push(E(e,t,n))}}const s=[d.V],u=[d.VO],c=[d.NA]
;r(t,f(0),s,"мозг,пруд,стог,таз,год"),r(t,f(0),u,"рот"),r(t,f(4),s,"год"),r(t,f(0),s,"гроб"),r(t,f(0),u,"гроб",[1]),
r(t,f(1),s,"ад,бор,лес,порт,аэропорт,рай,сад,детсад,тыл,низ,хлев"),r(t,f(2),s,"круг,полк,артполк,ряд,род,строй,лад"),
r(t,f(3),c,"баз,берег,бережок,вал,кон,круг,луг,пол,яр"),r(t,f(4),c,"век,день"),r(t,f(4),s,"час"),r(t,f(4),c,"корень"),
r(n,f(5),c,"вор"),r(t,f(5),c,"повод,бочок,борт,воз,горб,кол,мост,плот,сук,хуй"),r(t,f(5),c,"крюк,болт",[1,2])
;const a=",мёд,мех,пар,пух";r(t,f(6),s,"дым,жир,мел,пушок"+a),r(t,f(7),c,"газ,клей,спирт"+a),
r(t,f(8),s,"бой,бред,быт,долг,плен,пыл,сок,ход,лад"),r(t,f(9),s.concat(c),"вид"),
r(t,f(9),c,"слух,счёт,ветер,ветр,свет"),r(t,f(10),c,"ход,бег,вес"),r(t,f(10)|f(12),c,"шаг"),r(t,f(11),c,"бал,пир"),
r(t,f(8),c,"дух,плав"),r(t,f(10)|f(12),c,"газ"),r(t,f(0),s,"глаз,зоб,нос,шкаф"),r(t,f(0),u,"лоб"),
r(t,f(5),c,"глаз,лоб,нос,шкаф,холм");let o="бок,верх,зад,угол";return r(t,f(1),s,o),r(t,f(5),c,o),
r(t,f(1)|f(13),s,"край"),r(t,f(5)|f(13),c,"край"),r(t,f(3),c,"лёд,мох,снег"),r(t,f(6),u,"лёд,лён,мох"),
r(t,f(6),s,"снег"),e
}()),tt=ge(["аговенье","агорье","адобье","ажье","алеванье","амье","апанье","арканье","ародье","асничанье","атишье","баханье","бежье","берье","бличье","борье","бровье","варканье","варье","вежье","виканье","вканье","влянье","водье","ворье","готанье","датье","дглавье","дглазье","длобье","дничанье","довье","долье","донье","ебесье","ебье","евье","езделье","ездумье","елканье","ельничанье","емелье","емье","енежье","ерганье","ережье","ерничанье","есчастье","еумье","жгорье","ждье","жичье","жничанье","звременье","зганье","згорье","здумье","зеканье","зерье","зничанье","зножье","зовье","зонье","ибрежье","иволье","ивье","иликанье","имье","иречье","ирканье","йканье","йничанье","калье","керье","кобитье","ковье","колье","косье","лаканье","латье","лачье","лесье","лечье","лиганье","лобитье","лопье","лыканье","ляденье","марье","мелье","местье","мканье","мничанье","мовье","молье","морье","мыханье","настье","нданье","нежье","нилье","нничанье","новье","носье","ноугодье","нутье","ныканье","ньканье","оверканье","огодье","огорье","одгорье","озговенье","озье","оконье","олованье","оловье","олянье","оманье","оровье","орье","оселье","остье","отье","паченье","печье","плянье","полосье","полье","порье","путье","раханье","релье","репье","ресенье","ретье","ржье","риканье","рисловье","ритье","ричье","ркованье","рожье","ронье","роречье","ротанье","рочье","рсканье","рсье","руканье","рупанье","ручье","рядье","селье","сничанье","солье","счестье","тарье","тачье","тепье","терье","тланье","тничанье","товье","тожье","толье","топанье","торужье","травье","тродье","туканье","убье","углазье","угорье","улье","ульканье","улянье","упанье","урачье","уречье","урканье","уровье","урье","усничанье","устье","фтанье","хиканье","ховье","холетье","хотанье","хтанье","церье","часье","челье","чканье","шлянье","шничанье","шуканье","щелье","ыбье","ыганье","ылье","ырканье","ырье","юдье","юканье","юпанье","юханье","яканье","янченье","япье","ярье","ястье","ятованье","яуканье","яхтенье"]),nt=new Set(["белье","варенье","вранье","жалованье","жилье","житье","зелье","копье","литье","мытье","нефтепродуктобеспеченье","несчастье","печенье","питье","продуктообеспеченье","промжилье","размытье","ружье","сельхозугодье","сеноугодье","сиденье","скопье","счастье","увечье","угодье","фоторужье","чутье","шитье"]),rt=new Set(["ажиотаж","аппетит","атлас","бархат","бензин","беспорядок","бисер","блеск","бок","брак","бред","бульон","бурьян","век","верх","вес","вздор","вид","визг","виноград","воздух","воск","газ","гипс","глаз","год","голос","горох","горошек","гравий","град","грохот","деготь","дёготь","джин","долг","дом","доход","дух","дым","дымок","жар","жемчуг","жир","загар","задор","запах","звон","известняк","изюм","ил","иней","йод","капитал","картон","квас","керосин","кефир","кипяток","кисель","клей","кокаин","компот","коньяк","корм","край","крахмал","крем","крик","крюк","ладан","лак","лед","лёд","лес","лет","лёт","ликер","ликёр","лимонад","лом","лук","лязг","мазут","майонез","мак","маринад","материал","мах","мед","мёд","мел","мех","мир","можжевельник","мозг","мороз","мох","мусор","мякиш","навоз","народ","низ","одеколон","отвар","пар","пепел","перец","песок","писк","покой","пол","помет","помёт","порох","порошок","портвейн","порядок","пот","правопорядок","промысел","простор","пух","пыл","раз","разбег","разгон","рассол","рис","риск","род","рокот","ром","рост","салат","самогон","сахар","свет","свист","сироп","скандал","скрежет","скрип","слух","смех","снег","снежок","сок","сор","соус","спирт","спор","срок","страх","стук","суп","сыр","табак","творог","товар","ток","толк","томат","топот","торф","трепет","треск","туман","убыток","уголек","уголёк","укроп","уксус","фарш","фосфор","характер","хворост","хлам","хмель","ход","холод","холодок","хохот","храп","хрен","хрип","хруст","цемент","чад","чай","час","чеснок","шаг","шарм","шелест","шелк","шёлк","шепот","шёпот","шик","шиповник","шоколад","шорох","шум","щебень","эфир","юмор","яд"]),st=new oe
;rt.forEach(e=>st.addInteger(k(e)))
;const it=ge(["й","ие","иё"]),ut=ge(["воробей","муравей","ручей","соловей","улей"]),ct=ge(["мой","ной","дой","шой","жой","рзой","осой","хой","латой","витой","литой","питой","житой","отой","утой","ятой","лагой","рагой","огой","угой","лубой","любой","илой","ылой","злой","малой","овой","евой","живой","ской","акой","укой","нний","ский","йкий","цкий","зкий","ткий","лкий","мкий","хкий","оркий","аркий","яркий","ький","ёкий","бокий","оокий","сокий","токий","ликий","дикий","укий","ыкий","який","пкий","дкий","бкий","нкий","жкий","чкий","гкий","овкий","авкий"])
;function at(e,t){return"ый"===q(t,2)||(t.endsWith("кривой")||pe(t,ct))&&U(t)>=2}
const ot=ge(["ий","ие","ье"]),ft=ge(["вое","лое","мое","ное","рое","тое","той","ый"]);function ht(e,t,n){
const r=t.text(),s=t.lower(),i=G(s),u=e.sd.hasStressedEndingSingular(t,n);let c=Le(t,s,u[0]),a=B(r);const o=Et(s)
;o&&(c="полу"+c.substring(3),a="полу"+a.substring(3));let f=P(c)
;const h=o&&s.endsWith("я")||gt(s),l=pe(s,it),d=()=>pe(s,ut)?B(a)+V("ь",G(a)):a,E=t.isASurname()&&2===ne(t)&&(s.endsWith("ок")||s.endsWith("ек"))&&!s.endsWith("енок")&&!s.endsWith("ёнок")&&!s.endsWith("инок"),g=t.isAName()&&"павел"===s,p=B(B(r))+G(r),A=J("чщ",G(f)),W=()=>!t.isAnimate()&&st.hasInteger(t._hash)&&rt.has(s)
;function m(e){
return W()?("й"===i?e.push(B(r)+V("ю",G(r))):"ь"===i?s.endsWith("ень")||s.endsWith("оть")?e.push(r.slice(0,-3)+r.slice(-2,-1)+V("ю",G(r))):e.push(B(r)+V("ю",G(r))):e=e.concat(Fe(u,c,e=>e+V("у",G(e)))),
e):e}switch(n){case qe:return r;case 2:if(g)return p+"а";switch(i){case"и":case"ы":if(o)return lt(e,t,n,s);break
;case"й":case"е":if(l&&t.isASurname()||at(0,s)||pe(s,we))return c+"ого";if(pe(s,Oe)||s.endsWith("ее"))return c+"его"
;case"ё":case"я":case"ь":if(l){return m([d()+"я"])}if(h&&!A)return m([c+"я"]);break;case"ц":{let e=[ke(r,t)+"ца"]
;return W()&&e.push(ke(r,t)+"цу"),e}case"к":if(E)return r+"а";if(De(s)){let e=[B(a)+"ка"];return W()&&e.push(B(a)+"ку"),
e}break;case"о":if(X(s,["шко"])&&2===ne(t))return a+"и"}let b
;return b=t.isASurname()||-1===f.indexOf("ё")?[c+"а"]:Fe(u,c,e=>e+"а"),m(b);case 3:if(g)return p+"у";switch(i){case"и":
case"ы":if(o)return lt(e,t,n,s);break;case"й":case"е":if(l&&t.isASurname()||at(0,s)||pe(s,we))return c+"ому"
;if(pe(s,Oe)||s.endsWith("ее"))return c+"ему";case"ё":case"я":case"ь":if(l)return d()+"ю";if(h&&!A)return c+"ю";break
;case"ц":return ke(r,t)+"цу";case"к":if(E)return r+"у";if(De(s))return B(a)+"ку"}
return t.isASurname()||-1===f.indexOf("ё")?c+"у":Fe(u,c,e=>e+"у");case Be:
return E?r+"а":g?p+"а":3===ne(t)||J("иы",i)&&o?r:t.isAnimate()?ht(e,t,2):r;case 5:if(g)return p+"ом";switch(i){case"и":
case"ы":if(o)return lt(e,t,n,s);break;case"й":case"е":case"ё":case"я":case"ь":
if(l&&t.isASurname()||pe(s,_e))return pe(s,ft)?c+"ым":c+"им"
;if(at(0,s))return"и"===H(s,2)||s.endsWith("хой")?c+"им":c+"ым";if(pe(s,Ce))return c+"ым";if(pe(s,Oe))return c+"им"
;if(l)return d()+"ем";if(s.endsWith("це"))return r+"м";break;case"ц":return Fe(u,r,(e,n)=>n?ke(e,t)+"цом":ke(e,t)+"цем")
;case"к":if(E)return r+"ом";if(De(s))return B(a)+"ком";break;case"н":case"в":if(t.isASurname()&&pe(s,Ke))return r+"ым"}
return h||J("жшчщ",G(f))?(t.isAName()||t.isAPatronymic())&&s.endsWith("ч")&&!s.endsWith("вич")?c+"ом":Fe(u,c,(e,t)=>t?e+"ом":e+"ем"):t.isASurname()||-1===f.indexOf("ё")?c+"ом":Fe(u,c,e=>e+"ом")
;case 7:if("полпути"===s)return r;const w=et.get($e(t));if(w){return Ze(w.map(e=>S(e))).map(n=>St(e,t,n))}case 6:
if(g)return p+"е";switch(i){case"и":if("полпути"===s)return r;case"ы":if(o)return lt(e,t,n,s);break;case"й":case"е":
case"ё":case"я":case"ь":if(l&&t.isASurname()||at(0,s)||pe(s,we))return c+"ом"
;if(pe(s,Oe)||s.endsWith("ее"))return c+"ем";if(X(s,["воробей"])){const e=B(a);return e+V("ье",G(e))}
if(s.endsWith("ье")&&(nt.has(D(s))||pe(D(s),tt)))break;if(pe(s,ot))return a+"и";if("й"===i||"иё"===q(s,2))return d()+"е"
;break;case"ц":return ke(r,t)+"це";case"к":if(E)return r+"е";if(De(s))return B(a)+"ке"}
return t.isASurname()||-1===f.indexOf("ё")?c+"е":Fe(u,c,e=>e+"е")}}function lt(e,t,n,r){
const s=()=>"полминуты"!==r?"полу"+t.text().substring(3):t.text();if("полпути"===r){return Xe(e,re(t,B(s())+"ь"),n)}
if(r.endsWith("зни")||r.endsWith("сти")){return He(e,re(t,B(s())+"ь"),n)}
return Ye(e,re(t,B(s())+("ни"===q(r,2)?"я":"а")),n)}const dt=N("аиыья");function Et(e){
if(e.startsWith("пол")&&x(dt,G(e))&&"л"!==e[3]&&U(e)>=2){let t=e.substring(3),n=function(e,t){
for(let n=0;n<e.length;n++)if(t(e.charCodeAt(n)))return n;return-1}(t,e=>e>=g&&e<g+32||e===A);return n>=0&&x(y,t[n])}
return!1}function St(e,t,n){if(2===n){const e=t.text(),n=t.lower();let r=Le(t,n),s=B(e)
;const i=Et(n)&&n.endsWith("я")||gt(n);return"й"===G(n)?D(s)+"ю":i?D(r)+"ю":De(n)?D(B(s))+"ку":D(r)+"у"}
if(1===n)return ht(e,t,6)}function gt(e){return"ь"===G(e)&&!e.endsWith("господь")||J("её",G(e))&&!X(e,["це","же"])}
const pt={[c]:{all:{болгарин:["болгары"],господин:["господа"],дядя:["дяди","дядья"],зуб:["зубы","зубья"],
клок:["клочья","клоки"],князь:["князи","князья"],кол:["колы","колья"],месяц:["месяцы"],полдень:["полдни","полудни"],
татарин:["татары"],хозяин:["хозяева"],цветок:["цветки","цветы"],черт:["черти"],чёрт:["черти"],
электротрактор:["электротракторы","электротрактора"],"мини-трактор":["мини-трактора"]},animateOnly:{
авиаконструктор:["авиаконструктора","авиаконструкторы"],автоинспектор:["автоинспектора","автоинспекторы"],
"арт-директор":["арт-директора"],бесёнок:["бесенята"],"вице-директор":["вице-директора"],
госавтоинспектор:["госавтоинспектора","госавтоинспекторы"],госинспектор:["госинспектора"],
кондуктор:["кондуктора","кондукторы"],конструктор:["конструктора","конструкторы"],кум:["кумовья"],
корректор:["корректора","корректоры"],муж:["мужья","мужи"],охотинспектор:["охотинспектора"],
пристав:["пристава","приставы"],проспектор:["проспектора"],редактор:["редактора","редакторы"],
ректор:["ректора","ректоры"],санинструктор:["санинструктора","санинструкторы"],слесарь:["слесари","слесаря"],
сторож:["сторожа","сторожи"],вахтер:["вахтера","вахтёры"],фельдшер:["фельдшера","фельдшеры"],
"член-корреспондент":["член-корреспонденты","члены-корреспонденты"],цыган:["цыгане","цыганы"]}},[u]:{all:{
гроздь:["грозди","гроздья"],курица:["курицы","куры"],стая:["стаи"],щека:["щёки"],береста:["берёсты"],верста:["вёрсты"],
десна:["дёсны"],жена:["жёны"],звезда:["звёзды"],кинозвезда:["кинозвёзды"],медсестра:["медсёстры"],метла:["мётлы"],
пчела:["пчёлы"],сестра:["сёстры"],слеза:["слёзы"]}},[a]:{all:{брюхо:["брюхи"],колено:["колена","колени","коленья"],
древо:["древа","древеса"],ухо:["уши"],око:["очи"],дно:["донья"],чудо:["чудеса","чуда"],небо:["небеса"],
бревно:["брёвна"],ведро:["вёдра"],веретено:["веретёна"],весло:["вёсла"],гнездо:["гнёзда"],зерно:["зёрна"],
знамя:["знамёна"],колесо:["колёса"],облачко:["облачка"],озеро:["озёра"],полсотни:["полусотни"],ребро:["рёбра"],
ремесло:["ремёсла"],седло:["сёдла"],село:["сёла"]}}},At=new oe
;for(const e of Object.values(pt))for(const t of Object.values(e))for(const e of Object.keys(t))At.addInteger(k(e))
;const Wt=["зять","деверь","друг","брат","собрат","стул","брус","обод","полоз","струп","подмастерье","якорь","перо","шило"],mt=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),bt=ge(["округ","остров","отпуск","паспорт","парус","поезд","погреб","рукав","цех"]),wt=ge(["повар","юнкер"]),_t=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),Ct=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"]),Ot=["крюк","лист","лоскут","повод","прут","сук","учитель","флигель","штабель"],It=["клин","колос","ком","край","соболь"],xt=["дерево","звено","крыло"],Nt=["безделье","варенье","воскресенье","жалованье","запястье","застолье","затишье","здоровье","зелье","изголовье","новоселье","одночасье","печенье","платье","побережье","поголовье","подворье","подземелье","подполье","поместье","предплечье","раздумье","сиденье","средневековье","увечье","угодье","устье"],Tt=["воробей","муравей","ручей","соловей","улей","жеребей","ирей","репей","чирей"]
;function yt(e){return"барин"===e}const Mt=qe;function jt(e,t,n,r,s){
const i=e.sd.hasStressedEndingPlural(t,Mt).map(e=>!e)
;return i.length?i.map(e=>e?1===r.replace(/[^её]/g,"").length?s(((e,t)=>{
const n=Math.max(t.lastIndexOf("е"),t.lastIndexOf("ё")),r=V("ё",e.substring(n,n+1))
;return e.substring(0,n)+r+e.substring(n+1)})(n,r)):s(n):s(D(n))):[s(n)]}function Ut(e,t,n,r,s,i,u,c){
const a=[],o=()=>(i.endsWith("евич")||i.endsWith("евна"))&&i.indexOf("ье")>=0;function f(){
const e=c,t=P(e).indexOf("ье"),n=V("и",e.substring(t,t+1));return e.substring(0,t)+n+e.substring(t+1)}
return x(Ae,G(s))||J("яйь",G(i))||X(i,["сосед"])?o()?(a.push(f()+"и"),
a.push(c+"и")):a.push(...Fe(u,c,e=>e+"и")):"ц"===G(i)?a.push(ke(n,t)+"цы"):o()?(a.push(f()+"ы"),
a.push(c+"ы")):a.push(...Fe(u,c,e=>e+"ы")),a}function Lt(e,t){
const n=t.text(),r=t.lower(),s=e.sd.hasStressedEndingPlural(t,Mt),i=Le(t,r,s[0]),u=P(i)
;if(r.endsWith("яя"))return[F(n,2)+"ие"];const c=("й"===G(r)||x(T,G(r)))&&x(T,G(B(r)))?B(n):i,a=function(e,t){
if(!At.hasInteger(e._hash))return;const n=ne(e),r=e.isAnimate(),s=pt[n];if(!s)return;const i=s.animateOnly
;if(r&&i&&i.hasOwnProperty(t))return i[t].slice();const u=s.all;return u&&u.hasOwnProperty(t)?u[t].slice():void 0}(t,r)
;if(a)return a;const o=ne(t),f=t.getDeclension()
;return-1===f?[n]:0===f?"путь"===r?["пути"]:r.endsWith("дитя")?[F(n,3)+"ети"]:[n]:1===f?function(e,t,n,r,s,i,u,c,a){
const o=[],f="ь"===G(i)?s:"к"===G(i)?B(s)+"чь":"г"===G(i)?B(s)+"зь":"й"===G(r)?B(n):X(r,["рь","ль"])?s:s+"ь"
;if(Wt.includes(r))return o.push(f+"я"),Ze(o);if(2===a){const a=function(e){
return"сын"===e?"сын":"человек"===e?"человек":null}(r);if("сын"===a)return o.push("сыновья"),
o.push(...Ut(0,t,n,0,i,r,u,c)),Ze(o);if("человек"===a)return o.push("люди"),o.push(...Ut(0,t,n,0,i,r,u,c)),Ze(o)
;if(function(e,t){return!!Ot.includes(e)||!("соболь"!==e||!t.isAnimate())}(r,t))return o.push(...Ut(0,t,n,0,i,r,u,c)),
o.push(f+"я"),Ze(o);if(function(e){return It.includes(e)}(r))return o.push(f+"я"),Ze(o);const h=function(e){
return mt.has(e)?1:_t.has(e)?3:Ct.has(e)?4:0}(r),l=function(e,t){const n=t.isAnimate();return!n&&pe(e,bt)||n&&pe(e,wt)
}(r,t)
;return 0!==h||l?(4===h&&o.push(...Ut(0,t,n,0,i,r,u,c)),gt(r)?o.push(...jt(e,t,s,i,e=>e+"я")):u.includes(!0)?o.push(D(s)+"а"):o.push(s+"а"),
3===h&&o.push(...Ut(0,t,n,0,i,r,u,c)),
Ze(o)):t.isAnimate()&&(r.endsWith("анин")||r.endsWith("янин"))&&!t.isAName()||function(e){return"боярин"===e
}(r)||yt(r)?(o.push(F(n,2)+"е"),yt(r)&&o.push(F(n,2)+"ы"),Ze(o)):function(e){return"цыган"===e}(r)?(o.push(n+"е"),
Ze(o)):function(e){return"щенок"===e}(r)?(o.push(F(n,2)+"ки"),o.push(F(n,2)+"ята"),Ze(o)):function(e){
return!(!e.endsWith("ребёнок")&&!e.endsWith("ребенок")||e.endsWith("жеребёнок")||e.endsWith("жеребенок")||e.endsWith("ястребёнок")||e.endsWith("ястребенок"))
}(r)?(o.push(F(n,7)+"дети"),Ze(o)):function(e,t){return(e.endsWith("ёнок")||e.endsWith("енок"))&&t.isAnimate()
}(r,t)?(o.push(F(n,4)+"ята"),Ze(o)):r.endsWith("ёночек")&&t.isAnimate()?(o.push(F(n,6)+"ятки"),Ze(o)):function(e,t){
return e.endsWith("онок")&&J("жшч",H(e,5))&&t.isAnimate()}(r,t)?(o.push(F(n,4)+"ата"),Ze(o)):De(r)?(o.push(F(n,2)+"ки"),
Ze(o)):pe(r,Oe)?(X(r,Ie)?o.push(F(n,2)+"ьи"):o.push(B(n)+"е"),
Ze(o)):at(0,r)?(r.endsWith("ый")||r.endsWith("ий")?o.push(B(n)+"е"):r.endsWith("ой")&&!X(r,["хой","ской"])?o.push(F(n,2)+"ые"):o.push(F(n,2)+"ие"),
Ze(o)):r.endsWith("его")?(o.push(F(n,3)+"ие"),Ze(o)):function(e){return Tt.includes(e)}(r)?(o.push(F(n,2)+"ьи"),
Ze(o)):(o.push(...Ut(0,t,n,0,i,r,u,c)),Ze(o))}if(3===a){if(function(e){
return X(e,["ко","чо"])&&!X(e,["войско","облако"])}(r))return o.push(B(n)+"и"),Ze(o);if(function(e){
return e.endsWith("имое")}(r))return o.push(s+"ые"),Ze(o);if(function(e){return e.endsWith("ее")
}(r))return o.push(s+"ие"),Ze(o);if(r.endsWith("ое"))return!function(e){return X(e,["г","к","ж","ш","х"])
}(i)?o.push(s+"ые"):o.push(s+"ие"),Ze(o);if(function(e){return X(e,["ие","иё"])}(r))return o.push(F(n,2)+"ия"),Ze(o)
;if(function(e){return X(e,["ье","ьё"])}(r)){const e=F(n,2);return"е"!==G(r)||function(e){return Nt.includes(e)
}(r)||o.push(e+"ия"),o.push(e+"ья"),Ze(o)}return function(e){return X(e,xt)}(r)?(o.push(s+"ья"),Ze(o)):function(e){
return X(e,["ле","ре"])}(r)?(o.push(s+"я"),Ze(o)):function(e,t){return e.endsWith("судно")&&t.isATransport()
}(r,t)?(o.push(F(n,2)+"а"),Ze(o)):(o.push(...jt(e,t,s,i,e=>e+"а")),function(e){return e.endsWith("щупальце")
}(r)&&o.push(...Ut(0,t,n,0,i,r,u,c)),Ze(o))}return o.push(s+"и"),Ze(o)
}(e,t,n,r,i,u,s,c,o):2===f?function(e,t,n,r,s,i,u,c){const a=[];if(function(e){return"заря"===e
}(r))return a.push("зори"),Ze(a);if(function(e){return e.endsWith("ая")&&!e.endsWith("свая")
}(r))return J("жхчшщ",G(i))||X(i,["вк","гк","ск","цк","ньк"])?a.push(s+"ие"):a.push(s+"ые"),Ze(a)
;return a.push(...Ut(0,t,n,0,i,r,u,c)),Ze(a)}(0,t,n,r,i,u,s,c):3===f?function(e,t,n,r,s,i,u,c,a){const o=[]
;if("мя"===q(r,2))return o.push(s+"ена"),Ze(o);if(Object.keys(Ge).includes(r))return o.push(B(Ge[r])+"и"),Ze(o)
;if(1===a)return o.push(c+"и"),Ze(o);"и"===G(c)?o.push(c+"я"):o.push(c+"а");return Ze(o)}(0,0,0,r,i,0,0,c,o):[n]}
const kt=ge(["ли","си","би","ви","ди","ти","пи","ри","ни","фи","зи","ьи","ья","ия","ря","ля","ая","аи","ои","уи","эи","ыи","яи","ёи","юи","еи","ии"]),Pt=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],vt=["головы","громадины","детины","деревенщины","дохлятины","дубины","ехидины","жадины","зверины","идиотины","кислятины","молодчины","орясины","остолопины","сиротины","скотины","старейшины","старины","старшины","уродины"],Vt=ge(vt),zt=["адреса","паспорта","поезда","цеха","снега","бункера","буфера","берега","вымпела","голоса","города","договора","жемчуга","колокола","короба","корпуса","крейсера","кузова","леса","мастера","номера","облачка","острова","отпуска","паруса","повара","погреба","пояса","провода","пропуска","рукава","сахара","свитера","сервера","счета","тормоза","холода","хутора","цвета","черепа","шторма","штуцера","юнкера","ястреба","суда","фельдшера","кучера","пристава"],Rt=ge([...zt,"ктора","хтера"]),Dt=new Set([...zt,"бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"]),Ft=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),qt=new Set(["гектары","рельсы"]),Bt=new Set([...vt,"абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"]),Gt=new oe
;Dt.forEach(e=>Gt.addInteger(L(e))),Ft.forEach(e=>Gt.addInteger(L(e))),qt.forEach(e=>Gt.addInteger(L(e)))
;const Ht=new oe;Bt.forEach(e=>Ht.addInteger(L(e)))
;const Jt=ge(["жи","ши","чи","ля","ли","чи","ри","ти","ди","сани","борщи","клещи","товарищи","плащи","прыщи","хрящи"]),Xt=ge(["братья","брусья","деревья","донья","звенья","клинья","клочья","коленья","колосья","колья","комья","крылья","крючья","листья","лоскутья","лохмотья","перья","платья","поводья","прутья","стулья","сучья","хлопья","шилья"]),Yt=ge(["ишки","дружки","тки","папочки","дедушки","дядюшки","батюшки","катанки","петрушки","шестерки"]),Kt=ge(["жки","шки","чки","рки","натки","хатки","ятки","етки","чётки","мки","нки","педки","илки"]),Qt=ge(["шок","щок","жок","зок","аток","яток","еток"]),Zt=ge(["вна","вца","вцы","пла","дца","дра","судна","рки","рцы","тлы","рна","тна","енца","десны","дёсны","рёбра","ребра","сёдла","сосны"])
;function $t(e){return Pt.includes(e)}
const en=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],tn={2:0,3:1,4:2,5:3,6:4,
7:4},nn=[["ям","ам"],["ями","ами"],["ях","ах"]],rn={3:0,5:1,6:2,7:2
},sn=["жки","шки","чки","ножны"],un=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],cn=["сестры","сёстры","серьги"],an=["льц","сьм","деньг","ьк","йк","дьб","рьм"],on=ge(["земли","петли","бли","пли","вли","туфли","вафли"]),fn=["зять","деверь"],hn=N("иы")
;function ln(e,t,n,r){const s=P(r),i=G(s),u=I(i);if(n===qe||4===n&&!t.isAnimate())return r;if(hn&u)if(2===n||4===n){
if(s.endsWith("овичи")||s.endsWith("евичи"))return B(r)+"ей"
;if((s.endsWith("вны")||s.endsWith("полусотни"))&&"овны"!==s)return F(r,2)+"ен";if("княжны"===s)return F(r,2)+"он"
}else if(5===n){if((s.endsWith("дети")||s.endsWith("люди"))&&!s.endsWith("нелюди"))return B(r)+"ьми"
;if(s.endsWith("вери")||s.endsWith("дочери"))return[B(r)+"ями",B(r)+"ьми"]}
const c=ne(t),a=s.endsWith("цы")?B(r):je(r,s),o=pe(s,Qe)&&(t.isASurname()||4===c)&&!pe(s,Vt),f=en[tn[n]]
;if(o||s.endsWith("ничьи"))return r+f[0];if(s.endsWith("ые"))return F(r,2)+f[1]
;if(s.endsWith("ие")||pe(s,Ne))return a+f[2];if(n>2&&4!==n){const i=nn[rn[n]]
;return pe(s,kt)?B(r)+i[0]:e.sd.hasStressedEndingPlural(t,n).includes(!0)?D(a)+i[1]:a+i[1]}{
const u=t.getDeclension(),o=()=>{const i=P(a)
;if(X(i,un)&&!s.endsWith("сумерки")||"зл"===i||X(s,sn)&&e.sd.hasStressedEndingPlural(t,n).includes(!0)){const e=G(a)
;return B(a)+V("о",e)+e}if(pe(s,Zt)&&!s.endsWith("недра")||X(s,sn)){const e=H(r,2);return F(r,2)+V("е",e)+e}if(X(s,cn)){
const e=H(r,2);return("ь"===H(s,3)?D(F(r,3)):D(F(r,2)))+V("ё",e)+e}if(X(i,an)){const e=G(a);return F(a,2)+V("е",e)+e}
return s.endsWith("сла")||s.endsWith("слы")?B(a)+"ел":a};if([3,0].includes(u)){if(s.endsWith("и"))return B(r)+"ей"
;if(function(e){return"гроздья"===e}(s))return B(r)+"ев"}const f=H(s,3);if(1!==c){const e=function(e,t){
return t.hasInteger(L(e))}(s,Gt);if(e&&function(e){return Dt.has(e)}(s))return B(r)+"ов";if(e&&function(e){
return Ft.has(e)}(s)&&!t.isAName())return[o(),B(r)+"ов"];if(e&&function(e){return qt.has(e)}(s))return[B(r)+"ов",o()]
;if(4===c&&!$t(s)&&!J("жшч",f)||function(e,t){return t.hasInteger(L(e))}(s,Ht)&&function(e){return Bt.has(e)
}(s)||t.isAName()&&2===c&&t.lower().endsWith("а")||"барин"===t.lower())return o();switch(i){case"и":case"я":
if(pe(s,Jt)||"щи"===s||$t(s)||t.lower().endsWith("ь")&&!X(t.lower(),fn)){return("ь"===G(B(s))?F(r,2):B(r))+"ей"}
if("и"===i)return function(e){return e.endsWith("ульи")
}(s)?B(r)+"ев":s.endsWith("ьи")?2===c?B(r)+"ёв":F(r,2)+"ей":function(e){
return["ча","кле","холу","ху"].includes(e.slice(0,-1))}(s)?B(r)+"ёв":s.endsWith("ищи")?o():function(e){
return e.endsWith("мессии")
}(s)?B(r)+"й":x(T,H(s,2))?B(r)+"ев":!pe(s,Kt)||2===c&&!pe(D(s),Yt)||pe(t.lower(),Qt)?B(r)+"ов":o()
;if(pe(s,Xt))return B(r)+"ев";if(function(e){return X(e,["зятья","кумовья","деверья","края","острия"])
}(s))return B(r)+"ёв";if(function(e){return X(e,["ья","ия"])
}(s))return 2===c||"ружья"===s||"фоторужья"===s?F(r,2)+"ей":F(r,2)+"ий";break;case"а":const e=function(e){
return e.endsWith("семена")?"семена":e.endsWith("стремена")?"стремена":null}(s);return e?F(r,3)+"ян":function(e){
return!e.endsWith("мена")||e.endsWith("семена")||e.endsWith("стремена")?null:"мена"
}(s)?F(r,3)+"ён":t.lower().endsWith("яйцо")?V("яиц",B(r)):s.endsWith("нца")?[o(),B(r)+"ев"]:pe(s,Rt)?B(r)+"ов":o()
;case"ы":return function(e){
return e.endsWith("ницы")||e.endsWith("лицы")||e.endsWith("пицы")||e.endsWith("бицы")?e.slice(-3):null
}(s)?B(r):s.endsWith("цы")?B(r)+"ев":B(r)+"ов";default:if(function(e){return e.endsWith("не")}(s))return o()}}
if(function(e){return e.endsWith("йки")}(s))return F(r,3)+"ек";if(s.endsWith("ки")){if("ь"===f){const e=G(B(r))
;return F(r,3)+V("е",e)+e}if(J("жшч",f))return o();if(x(M,f))return F(r,2)+"ок"}if($t(s))return B(r)+"ей"
;if(function(e){return X(e,["аи","ои","еи","эи","уи"])}(s))return B(r)+"й";if(function(e){return"свечи"===e
}(s))return[B(r),B(r)+"ей"];if(function(e){return"пригоршни"===e}(s))return[B(r)+"ей",F(r,2)+"ен"];if(function(e){
return"тихони"===e}(s))return[F(r,2)+"нь",B(r)+"ей"];if(function(e){return X(e,["ьи","ии"])
}(s))return e.sd.hasStressedEndingSingular(t,n).includes(!0)?F(r,2)+"ей":F(r,2)+"ий";if(function(e){
return e.endsWith("ни")&&x(M,H(e,3))}(s))return function(e){return["барышни","боярышни","деревни"].includes(e)
}(s)?F(r,2)+"ень":function(e){return e.endsWith("кухни")}(s)?F(r,2)+"онь":function(e){return"сотни"===e
}(s)?[F(r,2),F(r,2)+"ен"]:F(r,2)+"ен";if(P(a).endsWith("ийк"))return F(a,2)+"ек";if(a.length===s.length-1&&pe(s,kt)){
const e=H(a,2).charCodeAt(0);if(e!==g+9&&e!==g+28&&e!==p+9&&e!==p+28||t.isAnimate())return pe(s,on)?B(a)+"ель":a+"ь";{
const e=G(a);return F(a,2)+V("е",e)+e}}return o()}}function dn(e,t,n,s){const i=t.text(),u=r(n)
;if(!s&&t.isASurname()&&t.lower().includes("-"))return t.text().split("-").map(n=>{
if(""===n||ee.has(n.toLowerCase()))return n;const r=dn(e,t.derive(n),u,void 0);return Array.isArray(r)?r[0]:r
}).join("-");const c=t.getDeclension();if(t.isIndeclinable())return i;if(t.isPluraleTantum())return ln(e,t,u,i)
;if(s)return ln(e,t,u,s);switch(c){case-1:return i;case 0:return Xe(e,t,u);case 1:return ht(e,t,u);case 2:
return Ye(e,t,u);case 3:return He(e,t,u)}}exports.CASES=e,exports.Case=t,exports.Engine=class{sd=Se();decline(e,t,n){
const r=te.create(e),s=n?P(n.charAt(0))!==n.charAt(0):r.lower().charCodeAt(0)!==r.text().charCodeAt(0),i=function(e,t,n,r){
const s=dn(e,t,n,r);if(s instanceof Array)return s;return[s]}(this,r,t,n);return void 0===i[0]?i:R(s,i)}pluralize(e){
const t=te.create(e);if(t.isPluraleTantum())return[t.text()]
;return R(t.lower().charCodeAt(0)!==t.text().charCodeAt(0),Lt(this,t))}getLocativeForms(e){
const t=this,n=te.create(e),r=n.getDeclension();if(r>=0&&r<=3){const e=et.get($e(n))
;if(e instanceof Array)return e.map(e=>new h(function(e){switch(1+(e>>3&7)){case d.V:return"в";case d.VO:return"во"
;case d.NA:return"на"}}(e),function(e,t,n,r){switch(t){case 0:return Xe(e,n,6);case 1:return St(e,n,r);case 2:
return Ye(e,n,6);case 3:return He(e,n,6)}}(t,r,n,S(e)),e>>6))}return[]}},exports.Gender=i,exports.Lemma=te,
exports.LocativeForm=h,exports.LocativeFormAttribute=l,exports.createLemma=function(e){return te.create(e)},
exports.createLemmaOrNull=function(e){return te.createOrNull(e)};
//# sourceMappingURL=RussianNouns.cjs.map
