/*!
  RussianNounsJS v3.0.0-beta.0-SNAPSHOT
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
const e=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),n=Object.freeze({
NOMINATIVE:e[0],GENITIVE:e[1],DATIVE:e[2],ACCUSATIVE:e[3],INSTRUMENTAL:e[4],PREPOSITIONAL:e[5],LOCATIVE:e[6]
}),t=Object.fromEntries(e.map((e,n)=>[e,n]));function r(e){return"number"==typeof e?e:t[e]}
const s=Object.freeze(["женский","мужской","средний","общий"]),i=Object.freeze({FEMININE:s[0],MASCULINE:s[1],
NEUTER:s[2],COMMON:s[3]}),u=1,c=2,a=3;function o(e){const n=new Set;let t=0;for(let r of e)t+=r,n.add(t);return n}
function f(e){return 1<<e}function h(e,n,t){this.preposition=e,this.word=n,this.attributes=t}const l=Object.freeze({
CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,RESOURCE:128,
CONDITION:256,EXPOSURE:f(9),MOTION:f(10),EVENT:f(11),WITH_ADJECTIVE:f(12),WITHOUT_ADJECTIVE:f(13)}),d=Object.freeze({
V:1,VO:2,NA:3});function E(e,n,t){return t<<6|(e-1&7)<<3|n-1&7}function S(e){return 1+(7&e)}
const g="а".charCodeAt(0),p="А".charCodeAt(0),W="ё".charCodeAt(0),A="Ё".charCodeAt(0),m=1025===A,w=m?1024:A,b=m?1039:A,_=m?1104:W,C=m?1119:W,O=_-w
;function I(e){const n=e.charCodeAt(0),t=n-g;return n===W?32:t===(31&t)?1<<t:0}function N(e,n){return 0!==(e&I(n))}
const x=function(e){let n=0;for(let t=0;t<e.length;t++)n|=I(e[t]);return n}("аеиоуыэюя"),T=67108863&~x,y=512^T
;function M(e){return N(x,e)}function U(e){return e.split("").filter(M).length}function j(e){let n=5381;const t=e.length
;for(let r=0;r<t;r++)n=33*n+e.charCodeAt(r)|0;return n>>>0}function k(e){const n=e.replaceAll("ё","е")
;let t=n.length%2,r=1,s=5381;function i(){s=(33*s+(255&t))%4294967296,t>>=8,r-=8}for(let e of n){
const n=e.charCodeAt(0)-g&31;t|=n<<r,r+=5,r>=8&&i()}r>0&&i();const u=n.charCodeAt(0)%2;return 2*(2147483647&s)+u}
function V(e){for(let n=0;n<e.length;n++){const t=e.charCodeAt(n);if(t>=p&&t<=p+31||t>=w&&t<=b)break
;if(n===e.length-1)return e}let n=new Array(e.length);for(let t=0;t<e.length;t++){let r=e.charCodeAt(t)
;r>=p&&r<=p+31?r+=32:r>=w&&r<=b&&(r+=O),n[t]=r}return String.fromCharCode.apply(null,n)}function P(e){
if(m)return e.toLowerCase();let n=new Array(e.length);for(let t=0;t<e.length;t++){let r=e.charCodeAt(t)
;r>=p&&r<=p+31||r>=65&&r<=90?r+=32:r>=w&&r<=b&&(r+=O),n[t]=r}return String.fromCharCode.apply(null,n)}function z(e,n){
return n===P(n)?e:function(e){let n=new Array(e.length);for(let t=0;t<e.length;t++){let r=e.charCodeAt(t)
;r>=g&&r<=g+31?r-=32:r>=_&&r<=C&&(r-=O),n[t]=r}return String.fromCharCode.apply(null,n)}(e)}function L(e){
if(0===e.length)return"";const n=e.charCodeAt(0)
;return n>=g&&n<=g+31?String.fromCharCode(n-32)+e.slice(1):n>=_&&n<=C?String.fromCharCode(n-O)+e.slice(1):e}
function R(e,n){return e?n.map(L):n}function D(e){return e.replaceAll("ё","е").replaceAll("Ё","Е")}function v(e,n){
return e.substring(0,e.length-n)}function F(e,n){return e.substring(e.length-n)}function B(e){return v(e,1)}
function q(e){return H(e,1)}function H(e,n){return e[e.length-n]||""}function J(e,n){return 1===n.length&&e.includes(n)}
function G(e,n){return n.some(n=>e.endsWith(n))}class X{constructor(e){e instanceof X?(this._txt=e._txt,this._lc=e._lc,
this._hash=e._hash,this._flags=e._flags):(e.pluraleTantum?this._flags=5:this._flags=1+s.indexOf(e.gender),
this._txt=e.text,this._lc=P(e.text),this._hash=k(this._lc),this._flags|=8*(1&e.indeclinable),
this._flags|=16*(1&e.animate),this._flags|=32*(1&e.surname),this._flags|=64*(1&e.name),this._flags|=128*(1&e.transport),
this._flags|=f(16)*(2+function(e,n,t,r){if(n)return-2;if(r)return-1;const s=q(e);switch(t){case 1:
return"а"===s||"я"===s?2:N(T,s)?-1:3;case 2:return"а"===s||"я"===s?2:"путь"===e?0:1;case 3:
return["дитя","полудитя"].includes(e)?0:"мя"===F(e,2)?3:1;case 4:return"а"===s||"я"===s?2:"и"===s?-1:1;default:return-2}
}(this._lc,e.pluraleTantum,Y(this),e.indeclinable)))}static create(e){if(e instanceof this)return e;const n=Q(e)
;if(n)throw new Error(n);return Object.freeze(new this(e))}static createOrNull(e){
return null===Q(e)?Object.freeze(new this(e)):null}equals(e){
return e instanceof X&&this._flags===e._flags&&this.lower()===e.lower()}text(){return this._txt}lower(){return this._lc}
isPluraleTantum(){return 5==(7&this._flags)}getGender(){const e=Y(this);if(e>=1&&e<=4)return s[e-1]}isIndeclinable(){
return!!(8&this._flags)}isAnimate(){return!!(16&this._flags)||this.isASurname()||this.isAName()}isASurname(){
return!!(32&this._flags)}isAName(){return!!(64&this._flags)}isATransport(){return!!(128&this._flags)}getDeclension(){
return(this._flags>>16)-2}getSchoolDeclension(){const e=this.getDeclension();return 1===e?2:2===e?1:e}}function Y(e){
return 7&e._flags}function K(e,n){const t=new X(e);return t._txt=n,t._lc=P(n),t._hash=k(t.lower()),Object.freeze(t)}
function Q(e){if(null==e)return"No parameters specified."
;for(let n of["pluraleTantum","indeclinable","animate","surname","name","transport"]){
if((e=>null!=e&&"boolean"!=typeof e)(e[n]))return n+" must be boolean."}
if(null==e.text)return"A cyrillic word required.";if(!e.pluraleTantum){
if(null==e.gender)return"A grammatical gender required.";if(!s.includes(e.gender))return"Bad grammatical gender."}
return null}function Z(e){return X.create(e)}function $(e){return X.createOrNull(e)}
const ee=o([11720389,548,1024,1479,2622,2867,1222,2642,264,1328,137,123,397,65542229,212447047,31729170,8094836,1056,21701789,35520559,40358,21819,28248,119786,63892,31809,7356,74383,72369,5945,28902,90120738,21187517,91925642,3054826,1600765,65934,30948851,5569212,4205640,5412804,6787095,9749916,3940084,1511466,1303038,16090470,1376628,49919694,3827522,37915959,14032615,28701924,224587434,637275762,51079457,391103676,24108070,158999424,232633267,6058815,66599250,692781441,816204112,55209380,72754,90006,80058,45564,67845,42548,27193,21401,139393,750335,170896,4424,1566,6264,154969,17292,17229,175112,83011,117872,4183,13065,108972,108088,343663,66210,334,17090,380271,283272,59007,35796,230801,1067156,19992,157124,12433,252644,2626,23776,630482,531296,304718,90891,726,23116,47653,30493,167310,50156,123071,477118,241821,55660,908992,534269,205157,11218,2490,660,66391,46856,847526,68710,8450,36630,15642,109864,41716,354482,79820,51876,97325,5506,46436,191803,3957,40876,126323,2347821,338490,73216,475569,87602,29642,4220,10760,16896,50156,17424,35178,167244,126786,33643,30488,65045,35961,51453,55660,4,152461,138332,1958,34200,3709,61381,17424,30158,80591,11218,44099,260487]),ne=o([11720389,548,1024,1060,4,5904,1848,4404,330555234,4691346,3365076,1045362,7414584,960432,10564312,253286,16178203,4357,4355,11350,31120,5248,40591,62367,54057,50487,13069,3664,39764,10263,3002,5810,8844,24551,4091,56761,21785,30553,55147139,15960625,1933097,12258067,16302047,54210486,45688435,1659767,4813249,33577763,2501798,10056946,672528,14209351,2012340,1655412,4652736,62568,148698,21186,71129124,260014161,108045611,1007583269,2026464,22799532,750068913,1499532,1285428194,74598,22348,6599,132273,309821,156816,397448,179394,148036,100257,21779,11218,36631,345954,50442,104394,2724,112115,30690,10552,31377,11286,7168,14612,51480,116537,192258,163145,65604,97951,1363157,212810,431243,2622,425588,275284,150351,570568,244701,16659,26136,130134,11040,159389,728373,3476,726,1290392,224730,189158,11218,2490,10750,21608,143747,65974,664563,84036,16283,17424,5758,45080,33066,1782,90658,37101,56107,233163,14216,5518,179264,2525,146957,111342,80594,2309,4217,25432,26905,29980,518951,1458289,523705,4202,477865,149368,126310,47828,212678,22744,269176,179119,4399,35997,69696,41777,41,127336,4202,73153,46372,114255,126869,23630,11218])
;class te{constructor(){this._filter=new Uint8ClampedArray(512)}addInteger(e){this._filter[ie(re(e))]|=ue(re(e)),
this._filter[ie(se(e))]|=ue(se(e))}hasInteger(e){
return!!(this._filter[ie(re(e))]&ue(re(e)))&&!!(this._filter[ie(se(e))]&ue(se(e)))}clone(){const e=new te
;return e._filter=Uint8ClampedArray.from(this._filter),e}}function re(e){return 4095&e}function se(e){
return 4095&(e>>>12^e>>>24)}function ie(e){return e>>>3}function ue(e){return 1<<7-(7&e)}const ce=function(){
const e=new te;return ee.forEach(n=>e.addInteger(n)),ne.forEach(n=>e.addInteger(n)),Object.freeze(e)}();function ae(){
const e=new Map,n=ce.clone(),t=e=>4294967296*(31&e._flags)+e._hash,s=e=>e.lower().indexOf("ё")+1&255,i=n=>{
const r=65504&n._flags,i=(n=>{const r=e.get(t(n));return r instanceof Array?r:[]
})(n).filter(e=>(e[0]&r)<=r),u=i.filter(e=>e[0]>>16===s(n));return u.length?u[0][1]:i.length?i[0][1]:void 0},u=e=>{
switch(e){case"E":return[!0];case"e":return[!0,!1];case"b":case"s":return[!1,!0];default:return[!1]}};return{put(r,i){
const u=i.split("-"),c=(e,n)=>e.length!==n||e.split("").some(e=>!"SsbeE".includes(e))
;if(2!==u.length||c(u[0],7)||c(u[1],6))throw new Error("Bad settings format.");const a=X.create(r),o=t(a);let f=e.get(o)
;f instanceof Array||(f=[],e.set(o,f));const h=65535&a._flags|s(a)<<16,l=f.find(e=>h===e[0]);l?l[1]=i:f.push([h,i]),
n.addInteger(a._hash)},hasStressedEndingSingular(e,t){if(n.hasInteger(e._hash)){const n=r(t);if(n>=0){const t=i(e)
;if(t){const e=t.split("-")[0];return u(e[n])}if(2===Y(e)){if(ee.has(e._hash))return u("SEESEEE"[n])
;if(ne.has(e._hash))return u("SEEEEEE"[n])}}}return[]},hasStressedEndingPlural(e,t){if(n.hasInteger(e._hash)){
const n=r(t);if(n>=0&&n<6){const t=i(e);if(t){const e=t.split("-")[1];return u(e[n])}
if(2===Y(e)&&(ee.has(e._hash)||e.isAnimate()&&ne.has(e._hash)))return u("E")}}return[]}}}function oe(e){let n=new Map
;for(let t of e){let e=n;for(let n=t.length-1;n>=0;n--){const r=t.charCodeAt(n);if(n>0){const n=e.get(r);if(0===n)break
;void 0===n&&e.set(r,new Map),e=e.get(r)}else e.set(r,0)}}return n}function fe(e,n){let t=n
;for(let n=e.length-1;n>=0;n--){const r=e.charCodeAt(n);if(!t.has(r))return!1;{const e=t.get(r);if(0===e)return!0;t=e}}
return!1}
const he=oe(["ое","нький","ский","ской","лстой","отой","утой","евой","овой","живой"]),le=oe(["ее","ое","нький","ский","ской","лстой","отой","утой"]),de=oe(["евой","овой","отой","живой"]),Ee=oe(["шний","жний","щий","ший","жий","чий"]),Se=["божий","ажий","яжий","ужий","южий","бульдожий","кабарожий","медвежий","носорожий","миножий"],ge=oe(Se),pe=oe(Se.map(e=>v(e,2)+"ьи")),We=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(k)),Ae=new te
;We.forEach(e=>Ae.addInteger(e))
;const me=oe(["овёс","ковёр","костёр","шатер","шатёр","козел","козёл","котел","котёл","орел","орёл","осел","осёл","узел","уголь","чок","ешок","хол"])
;function we(e,n){const t=q(n);if(N(512|x,t)){if(N(x,H(n,2))){const t=v(e,2);return fe(n,ge)?t+z("ь",t):t}
if("й"!==t)return B(e)}return e}const be=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"]
;function _e(e,n,t){const r=e.text(),s=q(n),i=I(s);let u;return(9748|x|1<<28)&i&&((512|x)&i?u=function(e,n,t){
const r=H(n,2);return"ь"===r||"о"===t&&N(2504708,r)?B(e):we(e,n)}(r,n,s):"к"===s?u=function(e,n,t){
return e.length>=4&&G(n,["рёк","нёк","лёк"])&&!1!==t?v(e,2)+"ьк":n.endsWith("ёк")&&N(x,H(n,3))?v(e,2)+"йк":void 0
}(r,n,t):"ь"===s?u=function(e,n,t){
return We.has(e._hash)||fe(t,me)?v(n,3)+H(n,2):t.endsWith("ень")&&2===Y(e)&&!G(t,be)?v(n,3)+"н":B(n)
}(e,r,n):(["лёд","лед","лён"].includes(n)||"лев"===n&&e.isAnimate())&&(u=v(r,2)+z("ь",H(r,2))+q(r))),
u||(u=function(e,n,t){
return!!(199680&t)&&fe(n,me)&&!["новосел","новосёл"].includes(n)||!!(2571270&t)&&(Ae.hasInteger(e._hash)&&We.has(e._hash)||e.isAnimate()&&n.endsWith("посол"))
}(e,n,i)?v(r,2)+q(r):r),u}function Ce(e,n){const t=B(e),r=B(n.lower());if("а"===q(r))return t
;if(G(r,["зне","жне","гре","спе","мудре"])||F(B(r),3).split("").every(e=>N(y,e))||n.isAName())return t
;if("ле"===F(r,2)){const e=H(r,3);return N(x,e)||"л"===e?B(t)+"ь":t}
return N(x,q(r))&&"и"!==q(r)?N(x,q(B(r)))?v(e,2)+"й":G(n.lower(),["месяц"])?t:v(e,2):t}
const Oe=oe(["лапоток","желток","нишок","ришок","ишек"]),Ie=["поток","приток","переток","проток","биоток","электроток","восток","водосток","водоток","воток","знаток"],Ne=oe(["пророк","обморок","волок"]),xe=new Set(["инок","исток","порок","сток","урок","заток","зарок","морок","сулок","щелок","амок","диплодок","монокок","экивок","лежебок","ничевок","едок","седок","артишок","электрошок","белосток","быстроток","ливнесток","прямоток","фототок"]),Te=["ушок"]
;function ye(e){
return!!(G(e,["чек","шек"])&&e.length>=6)||(!!fe(e,Oe)||!(!e.endsWith("ок")||e.length<4)&&(!!G(e,Te)||!xe.has(e)&&(!fe(e,Ne)&&(!G(e,Ie)&&(!N(x,H(e,3))&&(N(x,H(e,4))||G(v(e,2),["ст","рт"])))))))
}function Me(e,n,t){return(e.length?e:[!1]).map(e=>t(e?D(n):n,e))}const Ue=0,je=3,ke={дочь:"дочерь",мать:"матерь"}
;function Ve(e,n,t){const r=n.text(),s=n.lower();if(![Ue,je].includes(t)&&Object.keys(ke).includes(s)){
return Ve(e,K(n,ke[s]),t)}let i=_e(n,s);if(function(e){
return e.endsWith("полночь")||e.startsWith("пол")&&N(134217984,q(e))&&U(e)>=2}(s)&&(i="полу"+i.substring(3)),
"мя"===F(s,2))switch(t){case Ue:case je:return r;case 1:case 2:case 5:case 6:return i+"ени";case 4:return i+"енем"
}else switch(t){case Ue:case je:return r;case 1:case 2:case 5:case 6:return i+"и";case 4:
return G(s,["вошь","рожь","церковь"])?r+"ю":i+"ью"}}function Pe(e,n,t){const r=n.text(),s=n.lower()
;if(s.endsWith("путь"))return 4===t?B(r)+"ём":Ve(e,n,t);if(!s.endsWith("дитя"))throw new Error("unsupported");switch(t){
case 0:case 3:return r;case 1:case 2:case 5:case 6:return r+"ти";case 4:return[r+"тей",r+"тею"]}}function ze(e,n,t){
const r=n.text(),s=n.lower(),i=_e(n,s),u=V(i),c=B(r),a=B(s),o=()=>"я"===q(s),f=()=>s.endsWith("ая")&&!(2===U(s)||N(x,q(u))),h=()=>s.endsWith("яя")&&!(2===U(s)||N(x,q(u))),l=["жая","шая"]
;switch(t){case 0:return r;case 1:
return h()||G(s,l)?i+"ей":f()?i+"ой":n.isASurname()&&!s.endsWith("да")?c+"ой":s.endsWith("ничья")?c+"ей":o()||N(60818504,q(u))?c+"и":c+"ы"
;case 2:case 5:case 6:
return h()||G(s,l)?i+"ей":f()?i+"ой":n.isASurname()&&!s.endsWith("да")?c+"ой":"ия"===F(s,2)?c+"и":s.endsWith("ничья")?c+"ей":c+"е"
;case 3:return f()?i+"ую":h()?i+"юю":o()?c+"ю":c+"у";case 4:
return h()||G(s,l)?i+"ею":f()?[i+"ой",i+"ою"]:o()||J("жшчщц",q(u))&&!e.sd.hasStressedEndingSingular(n,t).includes(!0)?"и"===q(a)?c+"ей":[c+"ей",c+"ею"]:[c+"ой",c+"ою"]
}}const Le=oe(["ов","ев","ёв","ин","ын"]),Re=function(e,n){let t=n;for(let n=0;n<e.length;n++){
const r=e.charCodeAt(n),s=t;t=new Map,t.set(r,s)}return t}("ы",Le);function De(e){
return e.filter((n,t)=>e.indexOf(n)===t)}function ve(e){const n=1&e.lower().includes("ё")
;return 4294967296*((65535&e._flags)<<1|n)+e._hash}const Fe=Object.freeze(function(){const e=new Map,n={
gender:i.MASCULINE},t={gender:i.MASCULINE,animate:!0};function r(n,t,r,s,i){
const u=s.split(","),c=i instanceof Array?i:[2];for(let s of u){n.text=s;const i=ve(X.create(n));let u=e.get(i)
;u||(u=[],e.set(i,u));for(let e of r)for(let n of c)u.push(E(e,n,t))}}const s=[d.V],u=[d.VO],c=[d.NA]
;r(n,f(0),s,"мозг,пруд,стог,таз,год"),r(n,f(0),u,"рот"),r(n,f(4),s,"год"),r(n,f(0),s,"гроб"),r(n,f(0),u,"гроб",[1]),
r(n,f(1),s,"ад,бор,лес,порт,аэропорт,рай,сад,детсад,тыл,низ,хлев"),r(n,f(2),s,"круг,полк,артполк,ряд,род,строй,лад"),
r(n,f(3),c,"баз,берег,бережок,вал,кон,круг,луг,пол,яр"),r(n,f(4),c,"век,день"),r(n,f(4),s,"час"),r(n,f(4),c,"корень"),
r(t,f(5),c,"вор"),r(n,f(5),c,"повод,бочок,борт,воз,горб,кол,мост,плот,сук,хуй"),r(n,f(5),c,"крюк,болт",[1,2])
;const a=",мёд,мех,пар,пух";r(n,f(6),s,"дым,жир,мел,пушок"+a),r(n,f(7),c,"газ,клей,спирт"+a),
r(n,f(8),s,"бой,бред,быт,долг,плен,пыл,сок,ход,лад"),r(n,f(9),s.concat(c),"вид"),
r(n,f(9),c,"слух,счёт,ветер,ветр,свет"),r(n,f(10),c,"ход,бег,вес"),r(n,f(10)|f(12),c,"шаг"),r(n,f(11),c,"бал,пир"),
r(n,f(8),c,"дух,плав"),r(n,f(10)|f(12),c,"газ"),r(n,f(0),s,"глаз,зоб,нос,шкаф"),r(n,f(0),u,"лоб"),
r(n,f(5),c,"глаз,лоб,нос,шкаф,холм");let o="бок,верх,зад,угол";return r(n,f(1),s,o),r(n,f(5),c,o),
r(n,f(1)|f(13),s,"край"),r(n,f(5)|f(13),c,"край"),r(n,f(3),c,"лёд,мох,снег"),r(n,f(6),u,"лёд,лён,мох"),
r(n,f(6),s,"снег"),e
}()),Be=oe(["аговенье","агорье","адобье","ажье","алеванье","амье","апанье","арканье","ародье","асничанье","атишье","баханье","бежье","берье","бличье","борье","бровье","варканье","варье","вежье","виканье","вканье","влянье","водье","ворье","готанье","датье","дглавье","дглазье","длобье","дничанье","довье","долье","донье","ебесье","ебье","евье","езделье","ездумье","елканье","ельничанье","емелье","емье","енежье","ерганье","ережье","ерничанье","есчастье","еумье","жгорье","ждье","жичье","жничанье","звременье","зганье","згорье","здумье","зеканье","зерье","зничанье","зножье","зовье","зонье","ибрежье","иволье","ивье","иликанье","имье","иречье","ирканье","йканье","йничанье","калье","керье","кобитье","ковье","колье","косье","лаканье","латье","лачье","лесье","лечье","лиганье","лобитье","лопье","лыканье","ляденье","марье","мелье","местье","мканье","мничанье","мовье","молье","морье","мыханье","настье","нданье","нежье","нилье","нничанье","новье","носье","ноугодье","нутье","ныканье","ньканье","оверканье","огодье","огорье","одгорье","озговенье","озье","оконье","олованье","оловье","олянье","оманье","оровье","орье","оселье","остье","отье","паченье","печье","плянье","полосье","полье","порье","путье","раханье","релье","репье","ресенье","ретье","ржье","риканье","рисловье","ритье","ричье","ркованье","рожье","ронье","роречье","ротанье","рочье","рсканье","рсье","руканье","рупанье","ручье","рядье","селье","сничанье","солье","счестье","тарье","тачье","тепье","терье","тланье","тничанье","товье","тожье","толье","топанье","торужье","травье","тродье","туканье","убье","углазье","угорье","улье","ульканье","улянье","упанье","урачье","уречье","урканье","уровье","урье","усничанье","устье","фтанье","хиканье","ховье","холетье","хотанье","хтанье","церье","часье","челье","чканье","шлянье","шничанье","шуканье","щелье","ыбье","ыганье","ылье","ырканье","ырье","юдье","юканье","юпанье","юханье","яканье","янченье","япье","ярье","ястье","ятованье","яуканье","яхтенье"]),qe=new Set(["белье","варенье","вранье","жалованье","жилье","житье","зелье","копье","литье","мытье","нефтепродуктобеспеченье","несчастье","печенье","питье","продуктообеспеченье","промжилье","размытье","ружье","сельхозугодье","сеноугодье","сиденье","скопье","счастье","увечье","угодье","фоторужье","чутье","шитье"]),He=new Set(["ажиотаж","аппетит","атлас","бархат","бензин","беспорядок","бисер","блеск","бок","брак","бред","бульон","бурьян","век","верх","вес","вздор","вид","визг","виноград","воздух","воск","газ","гипс","глаз","год","голос","горох","горошек","гравий","град","грохот","деготь","дёготь","джин","долг","дом","доход","дух","дым","дымок","жар","жемчуг","жир","загар","задор","запах","звон","известняк","изюм","ил","иней","йод","капитал","картон","квас","керосин","кефир","кипяток","кисель","клей","кокаин","компот","коньяк","корм","край","крахмал","крем","крик","крюк","ладан","лак","лед","лёд","лес","лет","лёт","ликер","ликёр","лимонад","лом","лук","лязг","мазут","майонез","мак","маринад","материал","мах","мед","мёд","мел","мех","мир","можжевельник","мозг","мороз","мох","мусор","мякиш","навоз","народ","низ","одеколон","отвар","пар","пепел","перец","песок","писк","покой","пол","помет","помёт","порох","порошок","портвейн","порядок","пот","правопорядок","промысел","простор","пух","пыл","раз","разбег","разгон","рассол","рис","риск","род","рокот","ром","рост","салат","самогон","сахар","свет","свист","сироп","скандал","скрежет","скрип","слух","смех","снег","снежок","сок","сор","соус","спирт","спор","срок","страх","стук","суп","сыр","табак","творог","товар","ток","толк","томат","топот","торф","трепет","треск","туман","убыток","уголек","уголёк","укроп","уксус","фарш","фосфор","характер","хворост","хлам","хмель","ход","холод","холодок","хохот","храп","хрен","хрип","хруст","цемент","чад","чай","час","чеснок","шаг","шарм","шелест","шелк","шёлк","шепот","шёпот","шик","шиповник","шоколад","шорох","шум","щебень","эфир","юмор","яд"]),Je=new te
;He.forEach(e=>Je.addInteger(k(e)))
;const Ge=oe(["й","ие","иё"]),Xe=oe(["воробей","муравей","ручей","соловей","улей"]),Ye=oe(["мой","ной","дой","шой","жой","рзой","осой","хой","латой","витой","литой","питой","житой","отой","утой","ятой","лагой","рагой","огой","угой","лубой","любой","илой","ылой","злой","малой","овой","евой","живой","ской","акой","укой","нний","ский","йкий","цкий","зкий","ткий","лкий","мкий","хкий","оркий","аркий","яркий","ький","ёкий","бокий","оокий","cокий","токий","ликий","дикий","укий","ыкий","який","пкий","дкий","бкий","нкий","жкий","чкий","гкий","овкий","авкий"])
;function Ke(e,n){return"ый"===F(n,2)||(n.endsWith("кривой")||fe(n,Ye))&&U(n)>=2}
const Qe=oe(["ий","ие","чье","тье","дье","вье","бье","жалованье","енье","ружье","божье","верье","мужье"]),Ze=oe(["вое","лое","мое","ное","рое","тое","той","ый"])
;function $e(e,n,t){const r=n.text(),s=n.lower(),i=q(s),u=e.sd.hasStressedEndingSingular(n,t);let c=_e(n,s,u[0]),a=B(r)
;const o=nn(s);o&&(c="полу"+c.substring(3),a="полу"+a.substring(3));let f=V(c)
;const h=()=>o&&s.endsWith("я")||rn(s),l=fe(s,Ge),d=()=>fe(s,Xe)?B(a)+z("ь",q(a)):a,E=()=>J("чщ",q(f)),g=()=>!n.isAnimate()&&Je.hasInteger(n._hash)&&He.has(s)
;function p(e){
return g()?("й"===i?e.push(B(r)+z("ю",q(r))):"ь"===i?s.endsWith("ень")||s.endsWith("оть")?e.push(r.slice(0,-3)+r.slice(-2,-1)+z("ю",q(r))):e.push(B(r)+z("ю",q(r))):e=e.concat(Me(u,c,e=>e+z("у",q(e)))),
e):e}switch(t){case 0:return r;case 1:switch(i){case"и":case"ы":if(o)return en(e,n,t,s);break;case"й":case"е":
if(l&&n.isASurname()||Ke(0,s)||fe(s,he))return c+"ого";if(fe(s,Ee)||s.endsWith("ее"))return c+"его";case"ё":case"я":
case"ь":if(l){return p([d()+"я"])}if(h()&&!E())return p([c+"я"]);break;case"ц":{let e=[Ce(r,n)+"ца"]
;return g()&&e.push(Ce(r,n)+"цу"),e}case"к":if(ye(s)){let e=[B(a)+"ка"];return g()&&e.push(B(a)+"ку"),e}break;case"о":
if(G(s,["шко"])&&2===Y(n))return a+"и"}let W;return W=n.isASurname()||-1===f.indexOf("ё")?[c+"а"]:Me(u,c,e=>e+"а"),p(W)
;case 2:switch(i){case"и":case"ы":if(o)return en(e,n,t,s);break;case"й":case"е":
if(l&&n.isASurname()||Ke(0,s)||fe(s,he))return c+"ому";if(fe(s,Ee)||s.endsWith("ее"))return c+"ему";case"ё":case"я":
case"ь":if(l)return d()+"ю";if(h()&&!E())return c+"ю";break;case"ц":return Ce(r,n)+"цу";case"к":
if(ye(s))return B(a)+"ку"}return n.isASurname()||-1===f.indexOf("ё")?c+"у":Me(u,c,e=>e+"у");case 3:
return 3===Y(n)||J("иы",i)&&o?r:n.isAnimate()?$e(e,n,1):r;case 4:switch(i){case"и":case"ы":if(o)return en(e,n,t,s);break
;case"й":case"е":case"ё":case"я":case"ь":if(l&&n.isASurname()||fe(s,le))return fe(s,Ze)?c+"ым":c+"им"
;if(Ke(0,s))return"и"===H(s,2)||s.endsWith("хой")?c+"им":c+"ым";if(fe(s,de))return c+"ым";if(fe(s,Ee))return c+"им"
;if(l)return d()+"ем";if(s.endsWith("це"))return r+"м";break;case"ц":return Me(u,r,(e,t)=>t?Ce(e,n)+"цом":Ce(e,n)+"цем")
;case"к":if(ye(s))return B(a)+"ком";break;case"н":case"в":if(n.isASurname()&&fe(s,Le))return r+"ым"}
return h()||J("жшчщ",q(f))?Me(u,c,(e,n)=>n?e+"ом":e+"ем"):n.isASurname()||-1===f.indexOf("ё")?c+"ом":Me(u,c,e=>e+"ом")
;case 6:if("полпути"===s)return r;const A=Fe.get(ve(n));if(A){return De(A.map(e=>S(e))).map(t=>tn(e,n,t))}case 5:
switch(i){case"и":if("полпути"===s)return r;case"ы":if(o)return en(e,n,t,s);break;case"й":case"е":case"ё":case"я":
case"ь":if(l&&n.isASurname()||Ke(0,s)||fe(s,he))return c+"ом";if(fe(s,Ee)||s.endsWith("ее"))return c+"ем"
;if(G(s,["воробей"])){const e=B(a);return e+z("ье",q(e))}if(s.endsWith("ье")&&(qe.has(D(s))||fe(D(s),Be)))break
;if(fe(s,Qe)||s.endsWith("ье"))return a+"и";if("й"===i||"иё"===F(s,2))return d()+"е";break;case"ц":return Ce(r,n)+"це"
;case"к":if(ye(s))return B(a)+"ке"}return n.isASurname()||-1===f.indexOf("ё")?c+"е":Me(u,c,e=>e+"е")}}
function en(e,n,t,r){const s=()=>"полминуты"!==r?"полу"+n.text().substring(3):n.text();if("полпути"===r){
return Pe(e,K(n,B(s())+"ь"),t)}if(r.endsWith("зни")||r.endsWith("сти")){return Ve(e,K(n,B(s())+"ь"),t)}
return ze(e,K(n,B(s())+("ни"===F(r,2)?"я":"а")),t)}function nn(e){
if(e.startsWith("пол")&&N(2550137089,q(e))&&"л"!==e[3]&&U(e)>=2){let n=e.substring(3),t=n.search(/[а-яё]/)
;return t>=0&&N(T,n[t])}return!1}function tn(e,n,t){if(2===t){const e=n.text(),t=n.lower();let r=_e(n,t),s=B(e)
;const i=nn(t)&&t.endsWith("я")||rn(t);return"й"===q(t)?D(s)+"ю":i?D(r)+"ю":ye(t)?D(B(s))+"ку":D(r)+"у"}
if(1===t)return $e(e,n,5)}function rn(e){return"ь"===q(e)&&!e.endsWith("господь")||J("её",q(e))&&!G(e,["це","же"])}
const sn={[c]:{all:{болгарин:["болгары"],господин:["господа"],дядя:["дяди","дядья"],зуб:["зубы","зубья"],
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
ремесло:["ремёсла"],седло:["сёдла"],село:["сёла"]}}},un=new te
;for(const e of Object.values(sn))for(const n of Object.values(e))for(const e of Object.keys(n))un.addInteger(k(e))
;const cn=["зять","деверь","друг","брат","собрат","стул","брус","обод","полоз","струп","подмастерье","якорь","перо","шило"],an=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),on=oe(["округ","остров","отпуск","паспорт","парус","поезд","погреб","рукав","цех"]),fn=oe(["повар","юнкер"]),hn=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),ln=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"]),dn=["крюк","лист","лоскут","повод","прут","сук","учитель","флигель","штабель"],En=["клин","колос","ком","край","соболь"],Sn=["дерево","звено","крыло"],gn=["безделье","варенье","воскресенье","жалованье","запястье","застолье","затишье","здоровье","зелье","изголовье","новоселье","одночасье","печенье","платье","побережье","поголовье","подворье","подземелье","подполье","поместье","предплечье","раздумье","сиденье","средневековье","увечье","угодье","устье"],pn=["воробей","муравей","ручей","соловей","улей","жеребей","ирей","репей","чирей"]
;function Wn(e){return"барин"===e}function An(e,n,t,r,s){const i=e.sd.hasStressedEndingPlural(n,0).map(e=>!e)
;return i.length?i.map(e=>e?1===r.replace(/[^её]/g,"").length?s(((e,n)=>{
const t=Math.max(n.lastIndexOf("е"),n.lastIndexOf("ё")),r=z("ё",e[t]);return e.substring(0,t)+r+e.substring(t+1)
})(t,r)):s(t):s(D(t))):[s(t)]}function mn(e,n,t,r,s,i,u,c){
const a=[],o=()=>(i.endsWith("евич")||i.endsWith("евна"))&&i.indexOf("ье")>=0;function f(){
const e=c,n=V(e).indexOf("ье"),t=z("и",e[n]);return e.substring(0,n)+t+e.substring(n+1)}
return N(60818504,q(s))||J("яйь",q(i))||G(i,["сосед"])?o()?(a.push(f()+"и"),
a.push(c+"и")):a.push(...Me(u,c,e=>e+"и")):"ц"===q(i)?a.push(Ce(t,n)+"цы"):o()?(a.push(f()+"ы"),
a.push(c+"ы")):a.push(...Me(u,c,e=>e+"ы")),a}function wn(e,n){
const t=n.text(),r=n.lower(),s=e.sd.hasStressedEndingPlural(n,0),i=_e(n,r,s[0]),u=V(i)
;if(r.endsWith("яя"))return[v(t,2)+"ие"];const c=("й"===q(r)||N(x,q(r)))&&N(x,q(B(r)))?B(t):i,a=function(e,n){
if(!un.hasInteger(e._hash))return;const t=Y(e),r=e.isAnimate(),s=sn[t];if(!s)return;const i=s.animateOnly
;if(r&&i&&i.hasOwnProperty(n))return i[n].slice();const u=s.all;return u&&u.hasOwnProperty(n)?u[n].slice():void 0}(n,r)
;if(a)return a;const o=Y(n),f=n.getDeclension();if(-1===f)return[t];if(0===f){if("путь"===r)return["пути"]
;if(r.endsWith("дитя"))return[v(t,3)+"ети"];throw new Error("unsupported mixed declension word")}
return 1===f?function(e,n,t,r,s,i,u,c,a){
const o=[],f="ь"===q(i)?s:"к"===q(i)?B(s)+"чь":"г"===q(i)?B(s)+"зь":"й"===q(r)?B(t):G(r,["рь","ль"])?s:s+"ь"
;if(cn.includes(r))return o.push(f+"я"),De(o);if(2===a){const a=function(e){
return"сын"===e?"сын":"человек"===e?"человек":null}(r);if("сын"===a)return o.push("сыновья"),
o.push(...mn(0,n,t,0,i,r,u,c)),De(o);if("человек"===a)return o.push("люди"),o.push(...mn(0,n,t,0,i,r,u,c)),De(o)
;if(function(e,n){return!!dn.includes(e)||!("соболь"!==e||!n.isAnimate())}(r,n))return o.push(...mn(0,n,t,0,i,r,u,c)),
o.push(f+"я"),De(o);if(function(e){return En.includes(e)}(r))return o.push(f+"я"),De(o);const h=function(e){
return an.has(e)?1:hn.has(e)?3:ln.has(e)?4:0}(r),l=function(e,n){const t=n.isAnimate();return!t&&fe(e,on)||t&&fe(e,fn)
}(r,n)
;return 0!==h||l?(4===h&&o.push(...mn(0,n,t,0,i,r,u,c)),rn(r)?o.push(...An(e,n,s,i,e=>e+"я")):u.includes(!0)?o.push(D(s)+"а"):o.push(s+"а"),
3===h&&o.push(...mn(0,n,t,0,i,r,u,c)),
De(o)):n.isAnimate()&&(r.endsWith("анин")||r.endsWith("янин"))&&!n.isAName()||function(e){return"боярин"===e
}(r)||Wn(r)?(o.push(v(t,2)+"е"),Wn(r)&&o.push(v(t,2)+"ы"),De(o)):function(e){return"цыган"===e}(r)?(o.push(t+"е"),
De(o)):function(e){return"щенок"===e}(r)?(o.push(v(t,2)+"ки"),o.push(v(t,2)+"ята"),De(o)):function(e){
return!(!e.endsWith("ребёнок")&&!e.endsWith("ребенок")||e.endsWith("жеребёнок")||e.endsWith("жеребенок")||e.endsWith("ястребёнок")||e.endsWith("ястребенок"))
}(r)?(o.push(v(t,7)+"дети"),De(o)):function(e,n){return(e.endsWith("ёнок")||e.endsWith("енок"))&&n.isAnimate()
}(r,n)?(o.push(v(t,4)+"ята"),De(o)):r.endsWith("ёночек")&&n.isAnimate()?(o.push(v(t,6)+"ятки"),De(o)):function(e,n){
return e.endsWith("онок")&&J("жшч",H(e,5))&&n.isAnimate()}(r,n)?(o.push(v(t,4)+"ата"),De(o)):ye(r)?(o.push(v(t,2)+"ки"),
De(o)):fe(r,Ee)?(G(r,Se)?o.push(v(t,2)+"ьи"):o.push(B(t)+"е"),
De(o)):Ke(0,r)?(r.endsWith("ый")||r.endsWith("ий")?o.push(B(t)+"е"):r.endsWith("ой")&&!G(r,["хой","ской"])?o.push(v(t,2)+"ые"):o.push(v(t,2)+"ие"),
De(o)):r.endsWith("его")?(o.push(v(t,3)+"ие"),De(o)):function(e){return pn.includes(e)}(r)?(o.push(v(t,2)+"ьи"),
De(o)):(o.push(...mn(0,n,t,0,i,r,u,c)),De(o))}if(3===a){if(function(e){
return G(e,["ко","чо"])&&!G(e,["войско","облако"])}(r))return o.push(B(t)+"и"),De(o);if(function(e){
return e.endsWith("имое")}(r))return o.push(s+"ые"),De(o);if(function(e){return e.endsWith("ее")
}(r))return o.push(s+"ие"),De(o);if(r.endsWith("ое"))return!function(e){return G(e,["г","к","ж","ш","х"])
}(i)?o.push(s+"ые"):o.push(s+"ие"),De(o);if(function(e){return G(e,["ие","иё"])}(r))return o.push(v(t,2)+"ия"),De(o)
;if(function(e){return G(e,["ье","ьё"])}(r)){const e=v(t,2);return"е"!==q(r)||function(e){return gn.includes(e)
}(r)||o.push(e+"ия"),o.push(e+"ья"),De(o)}return function(e){return G(e,Sn)}(r)?(o.push(s+"ья"),De(o)):function(e){
return G(e,["ле","ре"])}(r)?(o.push(s+"я"),De(o)):function(e,n){return e.endsWith("судно")&&n.isATransport()
}(r,n)?(o.push(v(t,2)+"а"),De(o)):(o.push(...An(e,n,s,i,e=>e+"а")),function(e){return e.endsWith("щупальце")
}(r)&&o.push(...mn(0,n,t,0,i,r,u,c)),De(o))}return o.push(s+"и"),De(o)
}(e,n,t,r,i,u,s,c,o):2===f?function(e,n,t,r,s,i,u,c){const a=[];if(function(e){return"заря"===e
}(r))return a.push("зори"),De(a);if(function(e){return e.endsWith("ая")&&!e.endsWith("свая")
}(r))return J("жхчшщ",q(i))||G(i,["вк","гк","ск","цк","ньк"])?a.push(s+"ие"):a.push(s+"ые"),De(a)
;return a.push(...mn(0,n,t,0,i,r,u,c)),De(a)}(0,n,t,r,i,u,s,c):3===f?function(e,n,t,r,s,i,u,c,a){const o=[]
;if("мя"===F(r,2))return o.push(s+"ена"),De(o);if(Object.keys(ke).includes(r))return o.push(B(ke[r])+"и"),De(o)
;if(1===a)return o.push(c+"и"),De(o);"и"===q(c)?o.push(c+"я"):o.push(c+"а");return De(o)}(0,0,0,r,i,0,0,c,o):[t]}
const bn=oe(["ли","си","би","ви","ди","ти","пи","ри","ни","фи","зи","ьи","ья","ия","ря","ля","ая","аи","ои","уи","эи","ыи","яи","ёи","юи","еи","ии"]),_n=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],Cn=["головы","громадины","детины","деревенщины","дохлятины","дубины","ехидины","жадины","зверины","идиотины","кислятины","молодчины","орясины","остолопины","сиротины","скотины","старейшины","старины","старшины","уродины"],On=oe(Cn),In=["адреса","паспорта","поезда","цеха","снега","бункера","буфера","берега","вымпела","голоса","города","договора","жемчуга","колокола","короба","корпуса","крейсера","кузова","леса","мастера","номера","облачка","острова","отпуска","паруса","повара","погреба","пояса","провода","пропуска","рукава","сахара","свитера","сервера","счета","тормоза","холода","хутора","цвета","черепа","шторма","штуцера","юнкера","ястреба","суда","фельдшера","кучера","пристава"],Nn=oe([...In,"ктора","хтера"]),xn=new Set([...In,"бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"]),Tn=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),yn=new Set(["гектары","рельсы"]),Mn=new Set([...Cn,"абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"]),Un=new te
;xn.forEach(e=>Un.addInteger(j(e))),Tn.forEach(e=>Un.addInteger(j(e))),yn.forEach(e=>Un.addInteger(j(e)))
;const jn=new te;Mn.forEach(e=>jn.addInteger(j(e)))
;const kn=oe(["жи","ши","чи","ля","ли","чи","ри","ти","ди","сани","борщи","клещи","товарищи","плащи","прыщи","хрящи"]),Vn=oe(["братья","брусья","деревья","донья","звенья","клинья","клочья","коленья","колосья","колья","комья","крылья","крючья","листья","лоскутья","лохмотья","перья","платья","поводья","прутья","стулья","сучья","хлопья","шилья"]),Pn=oe(["ишки","дружки","тки","папочки","дедушки","дядюшки","батюшки","катанки","петрушки","шестерки"]),zn=oe(["жки","шки","чки","рки","натки","хатки","ятки","етки","чётки","мки","нки","педки","илки"]),Ln=oe(["шок","щок","жок","зок","аток","яток","еток"]),Rn=oe(["вна","вца","вцы","пла","дца","дра","судна","рки","рцы","тлы","рна","тна","енца","десны","дёсны","рёбра","ребра","сёдла","сосны"])
;function Dn(e){return _n.includes(e)}
const vn=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],Fn={2:0,3:1,4:2,5:3,6:4,
7:4},Bn=[["ям","ам"],["ями","ами"],["ях","ах"]],qn={3:0,5:1,6:2,7:2
},Hn=["жки","шки","чки","ножны"],Jn=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],Gn=["сестры","сёстры","серьги"],Xn=["льц","сьм","деньг","ьк","йк","дьб","рьм"],Yn=oe(["земли","петли","бли","пли","вли","туфли","вафли"]),Kn=["зять","деверь"]
;function Qn(e,n,t,r){const s=V(r),i=q(s),u=I(i),c=t+1;if(1===c||4===c&&!n.isAnimate())return r
;if(134217984&u)if(2===c||4===c){if(s.endsWith("овичи")||s.endsWith("евичи"))return B(r)+"ей"
;if((s.endsWith("вны")||s.endsWith("полусотни"))&&"овны"!==s)return v(r,2)+"ен";if("княжны"===s)return v(r,2)+"он"
}else if(5===c){if((s.endsWith("дети")||s.endsWith("люди"))&&!s.endsWith("нелюди"))return B(r)+"ьми"
;if(s.endsWith("вери")||s.endsWith("дочери"))return[B(r)+"ями",B(r)+"ьми"]}
const a=Y(n),o=s.endsWith("цы")?B(r):we(r,s),f=fe(s,Re)&&(n.isASurname()||4===a)&&!fe(s,On),h=vn[Fn[c]]
;if(f||s.endsWith("ничьи"))return r+h[0];if(s.endsWith("ые"))return v(r,2)+h[1]
;if(s.endsWith("ие")||fe(s,pe))return o+h[2];if(c>2&&4!==c){const i=Bn[qn[c]]
;return fe(s,bn)?B(r)+i[0]:e.sd.hasStressedEndingPlural(n,t).includes(!0)?D(o)+i[1]:o+i[1]}{
const u=n.getDeclension(),c=()=>{const i=V(o)
;if(G(i,Jn)&&!s.endsWith("сумерки")||"зл"===i||G(s,Hn)&&e.sd.hasStressedEndingPlural(n,t).includes(!0)){const e=q(o)
;return B(o)+z("о",e)+e}if(fe(s,Rn)&&!s.endsWith("недра")||G(s,Hn)){const e=H(r,2);return v(r,2)+z("е",e)+e}if(G(s,Gn)){
const e=H(r,2);return("ь"===H(s,3)?D(v(r,3)):D(v(r,2)))+z("ё",e)+e}if(G(i,Xn)){const e=q(o);return v(o,2)+z("е",e)+e}
return s.endsWith("сла")||s.endsWith("слы")?B(o)+"ел":o};if([3,0].includes(u)){if(s.endsWith("и"))return B(r)+"ей"
;if(function(e){return"гроздья"===e}(s))return B(r)+"ев"}const f=H(s,3);if(1!==a){const e=function(e,n){
return n.hasInteger(j(e))}(s,Un);if(e&&function(e){return xn.has(e)}(s))return B(r)+"ов";if(e&&function(e){
return Tn.has(e)}(s)&&!n.isAName())return[c(),B(r)+"ов"];if(e&&function(e){return yn.has(e)}(s))return[B(r)+"ов",c()]
;if(4===a&&!Dn(s)&&!J("жшч",f)||function(e,n){return n.hasInteger(j(e))}(s,jn)&&function(e){return Mn.has(e)
}(s)||n.isAName()&&2===a&&n.lower().endsWith("а")||"барин"===n.lower())return c();switch(i){case"и":case"я":
if(fe(s,kn)||"щи"===s||Dn(s)||n.lower().endsWith("ь")&&!G(n.lower(),Kn)){return("ь"===q(B(s))?v(r,2):B(r))+"ей"}
if("и"===i)return function(e){return e.endsWith("ульи")
}(s)?B(r)+"ев":s.endsWith("ьи")?2===a?B(r)+"ёв":v(r,2)+"ей":function(e){
return["ча","кле","холу","ху"].includes(e.slice(0,-1))}(s)?B(r)+"ёв":s.endsWith("ищи")?c():function(e){
return e.endsWith("мессии")
}(s)?B(r)+"й":N(x,H(s,2))?B(r)+"ев":!fe(s,zn)||2===a&&!fe(D(s),Pn)||fe(n.lower(),Ln)?B(r)+"ов":c()
;if(fe(s,Vn))return B(r)+"ев";if(function(e){return G(e,["зятья","кумовья","деверья","края","острия"])
}(s))return B(r)+"ёв";if(function(e){return G(e,["ья","ия"])
}(s))return 2===a||"ружья"===s||"фоторужья"===s?v(r,2)+"ей":v(r,2)+"ий";break;case"а":const e=function(e){
return e.endsWith("семена")?"семена":e.endsWith("стремена")?"стремена":null}(s);return e?v(r,3)+"ян":function(e){
return!e.endsWith("мена")||e.endsWith("семена")||e.endsWith("стремена")?null:"мена"
}(s)?v(r,3)+"ён":n.lower().endsWith("яйцо")?z("яиц",B(r)):s.endsWith("нца")?[c(),B(r)+"ев"]:fe(s,Nn)?B(r)+"ов":c()
;case"ы":return function(e){
return e.endsWith("ницы")||e.endsWith("лицы")||e.endsWith("пицы")||e.endsWith("бицы")?e.slice(-3):null
}(s)?B(r):s.endsWith("цы")?B(r)+"ев":B(r)+"ов";default:if(function(e){return e.endsWith("не")}(s))return c()}}
if(function(e){return e.endsWith("йки")}(s))return v(r,3)+"ек";if(s.endsWith("ки")){if("ь"===f){const e=q(B(r))
;return v(r,3)+z("е",e)+e}if(J("жшч",f))return c();if(N(y,f))return v(r,2)+"ок"}if(Dn(s))return B(r)+"ей"
;if(function(e){return G(e,["аи","ои","еи","эи","уи"])}(s))return B(r)+"й";if(function(e){return"свечи"===e
}(s))return[B(r),B(r)+"ей"];if(function(e){return"пригоршни"===e}(s))return[B(r)+"ей",v(r,2)+"ен"];if(function(e){
return"тихони"===e}(s))return[v(r,2)+"нь",B(r)+"ей"];if(function(e){return G(e,["ьи","ии"])
}(s))return e.sd.hasStressedEndingSingular(n,t).includes(!0)?v(r,2)+"ей":v(r,2)+"ий";if(function(e){
return e.endsWith("ни")&&N(y,H(e,3))}(s))return function(e){return["барышни","боярышни","деревни"].includes(e)
}(s)?v(r,2)+"ень":function(e){return e.endsWith("кухни")}(s)?v(r,2)+"онь":function(e){return"сотни"===e
}(s)?[v(r,2),v(r,2)+"ен"]:v(r,2)+"ен";if(V(o).endsWith("ийк"))return v(o,2)+"ек";if(o.length===s.length-1&&fe(s,bn)){
const e=H(o,2).charCodeAt(0);if(e!==g+9&&e!==g+28&&e!==p+9&&e!==p+28||n.isAnimate())return fe(s,Yn)?B(o)+"ель":o+"ь";{
const e=q(o);return v(o,2)+z("е",e)+e}}return c()}}class Zn{sd=function(){let e;const n=ae();function t(t,r){
const s=r.split(",");for(let r of s)e.text=r,n.put(e,t)}return e={pluraleTantum:!0},t("SSSSSSS-SSSSSS","ножны"),e={
gender:i.MASCULINE
},t("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),t("SSSSSSS-EEEEEE","адрес,век,вечер,город,детдом,поезд,спецсчёт,субсчёт"),
t("SSSSSSE-EEEEEE","берег,бок,вес,лес,снег,дом,катер,счёт,мёд"),t("SSSSSSS-bbbbbb","вексель,ветер"),
t("SSSSSSE-ESEEEE","глаз"),t("SSSSSSE-bEEbEE","год"),t("SSSSSSb-bbbbbb","цех"),t("SbbSbbb-bbbbbb","грош,шприц"),
t("SssSsss-ssssss","кишмиш,кряж,слеш,слэш"),t("SEESeEE-EEEEEE","стеллаж"),t("SeeSeee-eeeeee","шиномонтаж"),e={
gender:i.MASCULINE,animate:!0},t("Sssssss-ssssss","паныч"),t("SSSSSSS-SSSSSS","балансёр,шофёр"),e={gender:i.NEUTER},
t("EEEEEEE-SsESEE","плечо"),
t("EEEEEEE-SSSSSS","тесло,стекло,автостекло,бронестекло,оргстекло,пеностекло,смарт-стекло,спецстекло,бедро,берцо,блесна,чело,стегно,стебло"),
e={gender:i.FEMININE},t("EEEbEEE-SSESEE","щека"),t("EEEEEEE-SSESEE","слеза"),t("EEEEEEE-SESSSS","семья,макросемья"),
t("EEEEEEE-SEESEE","вожжа,свеча"),t("EEESEEE-SSSSSS","душа"),t("EEEEEEE-eEeeee","скамья"),
t("EEEEEEE-EEEEEE","башка,кишка,ладья,лапша,моча,пыльца,статья"),e={gender:i.FEMININE,animate:!0},
t("EEEEEEE-SESESS","свинья,овца"),e={gender:i.COMMON,animate:!0},t("EEEEEEE-SSSSSS","судья"),
t("EEEEEEE-EEEEEE","левша"),n}();decline(e,n,t){
const s=X.create(e),i=t?V(t.charAt(0))!==t.charAt(0):s.lower().charCodeAt(0)!==s.text().charCodeAt(0),u=function(e,n,t,s){
const i=function(e,n,t,s){const i=n.text(),u=r(t),c=n.getDeclension();if(n.isIndeclinable())return i
;if(n.isPluraleTantum())return Qn(e,n,u,i);if(s)return Qn(e,n,u,s);switch(c){case-1:return i;case 0:return Pe(e,n,u)
;case 1:return $e(e,n,u);case 2:return ze(e,n,u);case 3:return Ve(e,n,u)}}(e,n,t,s);if(i instanceof Array)return i
;return[i]}(this,s,n,t);return void 0===u[0]?u:R(i,u)}pluralize(e){const n=X.create(e)
;if(n.isPluraleTantum())return[n.text()];return R(n.lower().charCodeAt(0)!==n.text().charCodeAt(0),wn(this,n))}
getLocativeForms(e){const n=this,t=X.create(e),r=t.getDeclension();if(r&&r>=0){const e=Fe.get(ve(t))
;if(e instanceof Array)return e.map(e=>new h(function(e){switch(1+(e>>3&7)){case d.V:return"в";case d.VO:return"во"
;case d.NA:return"на"}}(e),function(e,n,t,r){const s=5;switch(n){case 0:return Pe(e,t,s);case 1:return tn(e,t,r);case 2:
return ze(e,t,s);case 3:return Ve(e,t,s)}}(n,r,t,S(e)),e>>6))}return[]}}
export{e as CASES,n as Case,Zn as Engine,i as Gender,X as Lemma,h as LocativeForm,l as LocativeFormAttribute,Z as createLemma,$ as createLemmaOrNull};
//# sourceMappingURL=RussianNouns.mjs.map
