/*!
  RussianNounsJS v3.0.0-beta.0-SNAPSHOT
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
"use strict"
;const e=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),t=Object.freeze({
NOMINATIVE:e[0],GENITIVE:e[1],DATIVE:e[2],ACCUSATIVE:e[3],INSTRUMENTAL:e[4],PREPOSITIONAL:e[5],LOCATIVE:e[6]
}),n=Object.fromEntries(e.map((e,t)=>[e,t]));function r(e){return"number"==typeof e?e:n[e]}
const s=Object.freeze(["женский","мужской","средний","общий"]),i=Object.freeze({FEMININE:s[0],MASCULINE:s[1],
NEUTER:s[2],COMMON:s[3]}),u=1,c=2,o=3;function a(e){const t=new Set;let n=0;for(let r of e)n+=r,t.add(n);return t}
function f(e){return 1<<e}function h(e,t,n){this.preposition=e,this.word=t,this.attributes=n}const l=Object.freeze({
CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,RESOURCE:128,
CONDITION:256,EXPOSURE:f(9),MOTION:f(10),EVENT:f(11),WITH_ADJECTIVE:f(12),WITHOUT_ADJECTIVE:f(13)}),d=Object.freeze({
V:1,VO:2,NA:3});function E(e,t,n){return n<<6|(e-1&7)<<3|t-1&7}function S(e){return 1+(7&e)}
const g="а".charCodeAt(0),p="А".charCodeAt(0),W="ё".charCodeAt(0),A="Ё".charCodeAt(0),m=1025===A,w=m?1024:A,b=m?1039:A,_=m?1104:W,C=m?1119:W,O=_-w
;function I(e){const t=e.charCodeAt(0),n=t-g;return t===W?32:n===(31&n)?1<<n:0}function x(e,t){return 0!==(e&I(t))}
const N=function(e){let t=0;for(let n=0;n<e.length;n++)t|=I(e[n]);return t}("аеиоуыэюя"),T=67108863&~N,y=512^T
;function M(e){return x(N,e)}function U(e){return e.split("").filter(M).length}function j(e){let t=5381;const n=e.length
;for(let r=0;r<n;r++)t=33*t+e.charCodeAt(r)|0;return t>>>0}function k(e){const t=e.replaceAll("ё","е")
;let n=t.length%2,r=1,s=5381;function i(){s=(33*s+(255&n))%4294967296,n>>=8,r-=8}for(let e of t){
const t=e.charCodeAt(0)-g&31;n|=t<<r,r+=5,r>=8&&i()}r>0&&i();const u=t.charCodeAt(0)%2;return 2*(2147483647&s)+u}
function L(e){for(let t=0;t<e.length;t++){const n=e.charCodeAt(t);if(n>=p&&n<=p+31||n>=w&&n<=b)break
;if(t===e.length-1)return e}let t=new Array(e.length);for(let n=0;n<e.length;n++){let r=e.charCodeAt(n)
;r>=p&&r<=p+31?r+=32:r>=w&&r<=b&&(r+=O),t[n]=r}return String.fromCharCode.apply(null,t)}function V(e){
if(m)return e.toLowerCase();let t=new Array(e.length);for(let n=0;n<e.length;n++){let r=e.charCodeAt(n)
;r>=p&&r<=p+31||r>=65&&r<=90?r+=32:r>=w&&r<=b&&(r+=O),t[n]=r}return String.fromCharCode.apply(null,t)}function P(e,t){
return t===V(t)?e:function(e){let t=new Array(e.length);for(let n=0;n<e.length;n++){let r=e.charCodeAt(n)
;r>=g&&r<=g+31?r-=32:r>=_&&r<=C&&(r-=O),t[n]=r}return String.fromCharCode.apply(null,t)}(e)}function z(e){
if(0===e.length)return"";const t=e.charCodeAt(0)
;return t>=g&&t<=g+31?String.fromCharCode(t-32)+e.slice(1):t>=_&&t<=C?String.fromCharCode(t-O)+e.slice(1):e}
function R(e,t){return e?t.map(z):t}function v(e){return e.replaceAll("ё","е").replaceAll("Ё","Е")}function D(e,t){
return e.substring(0,e.length-t)}function F(e,t){return e.substring(e.length-t)}function B(e){return D(e,1)}
function q(e){return G(e,1)}function G(e,t){return e[e.length-t]||""}function H(e,t){return 1===t.length&&e.includes(t)}
function J(e,t){return t.some(t=>e.endsWith(t))}class X{constructor(e){e instanceof X?(this._txt=e._txt,this._lc=e._lc,
this._hash=e._hash,this._flags=e._flags):(e.pluraleTantum?this._flags=5:this._flags=1+s.indexOf(e.gender),
this._txt=e.text,this._lc=V(e.text),this._hash=k(this._lc),this._flags|=8*(1&e.indeclinable),
this._flags|=16*(1&e.animate),this._flags|=32*(1&e.surname),this._flags|=64*(1&e.name),this._flags|=128*(1&e.transport),
this._flags|=f(16)*(2+function(e,t,n,r){if(t)return-2;if(r)return-1;const s=q(e);switch(n){case 1:
return"а"===s||"я"===s?2:x(T,s)?-1:3;case 2:return"а"===s||"я"===s?2:"путь"===e?0:1;case 3:
return["дитя","полудитя"].includes(e)?0:"мя"===F(e,2)?3:1;case 4:return"а"===s||"я"===s?2:"и"===s?-1:1;default:return-2}
}(this._lc,e.pluraleTantum,Y(this),e.indeclinable)))}static create(e){if(e instanceof this)return e;const t=Q(e)
;if(t)throw new Error(t);return Object.freeze(new this(e))}static createOrNull(e){
return null===Q(e)?Object.freeze(new this(e)):null}equals(e){
return e instanceof X&&this._flags===e._flags&&this.lower()===e.lower()}text(){return this._txt}lower(){return this._lc}
isPluraleTantum(){return 5==(7&this._flags)}getGender(){const e=Y(this);if(e>=1&&e<=4)return s[e-1]}isIndeclinable(){
return!!(8&this._flags)}isAnimate(){return!!(16&this._flags)||this.isASurname()||this.isAName()}isASurname(){
return!!(32&this._flags)}isAName(){return!!(64&this._flags)}isATransport(){return!!(128&this._flags)}getDeclension(){
return(this._flags>>16)-2}getSchoolDeclension(){const e=this.getDeclension();return 1===e?2:2===e?1:e}}function Y(e){
return 7&e._flags}function K(e,t){const n=new X(e);return n._txt=t,n._lc=V(t),n._hash=k(n.lower()),Object.freeze(n)}
function Q(e){if(null==e)return"No parameters specified."
;for(let t of["pluraleTantum","indeclinable","animate","surname","name","transport"]){
if((e=>null!=e&&"boolean"!=typeof e)(e[t]))return t+" must be boolean."}
if(null==e.text)return"A cyrillic word required.";if(!e.pluraleTantum){
if(null==e.gender)return"A grammatical gender required.";if(!s.includes(e.gender))return"Bad grammatical gender."}
return null}
const Z=a([11720389,548,1024,1479,2622,2867,1222,2642,264,1328,137,123,397,65542229,212447047,31729170,8094836,1056,21701789,35520559,40358,21819,28248,119786,63892,31809,7356,74383,72369,5945,28902,90120738,21187517,91925642,3054826,1600765,65934,30948851,5569212,4205640,5412804,6787095,9749916,3940084,1511466,1303038,16090470,1376628,49919694,3827522,37915959,14032615,28701924,224587434,637275762,51079457,391103676,24108070,158999424,232633267,6058815,66599250,692781441,816204112,55209380,72754,90006,80058,45564,67845,42548,27193,21401,139393,750335,170896,4424,1566,6264,154969,17292,17229,175112,83011,117872,4183,13065,108972,108088,343663,66210,334,17090,380271,283272,59007,35796,230801,1067156,19992,157124,12433,252644,2626,23776,630482,531296,304718,90891,726,23116,47653,30493,167310,50156,123071,477118,241821,55660,908992,534269,205157,11218,2490,660,66391,46856,847526,68710,8450,36630,15642,109864,41716,354482,79820,51876,97325,5506,46436,191803,3957,40876,126323,2347821,338490,73216,475569,87602,29642,4220,10760,16896,50156,17424,35178,167244,126786,33643,30488,65045,35961,51453,55660,4,152461,138332,1958,34200,3709,61381,17424,30158,80591,11218,44099,260487]),$=a([11720389,548,1024,1060,4,5904,1848,4404,330555234,4691346,3365076,1045362,7414584,960432,10564312,253286,16178203,4357,4355,11350,31120,5248,40591,62367,54057,50487,13069,3664,39764,10263,3002,5810,8844,24551,4091,56761,21785,30553,55147139,15960625,1933097,12258067,16302047,54210486,45688435,1659767,4813249,33577763,2501798,10056946,672528,14209351,2012340,1655412,4652736,62568,148698,21186,71129124,260014161,108045611,1007583269,2026464,22799532,750068913,1499532,1285428194,74598,22348,6599,132273,309821,156816,397448,179394,148036,100257,21779,11218,36631,345954,50442,104394,2724,112115,30690,10552,31377,11286,7168,14612,51480,116537,192258,163145,65604,97951,1363157,212810,431243,2622,425588,275284,150351,570568,244701,16659,26136,130134,11040,159389,728373,3476,726,1290392,224730,189158,11218,2490,10750,21608,143747,65974,664563,84036,16283,17424,5758,45080,33066,1782,90658,37101,56107,233163,14216,5518,179264,2525,146957,111342,80594,2309,4217,25432,26905,29980,518951,1458289,523705,4202,477865,149368,126310,47828,212678,22744,269176,179119,4399,35997,69696,41777,41,127336,4202,73153,46372,114255,126869,23630,11218])
;class ee{constructor(){this._filter=new Uint8ClampedArray(512)}addInteger(e){this._filter[re(te(e))]|=se(te(e)),
this._filter[re(ne(e))]|=se(ne(e))}hasInteger(e){
return!!(this._filter[re(te(e))]&se(te(e)))&&!!(this._filter[re(ne(e))]&se(ne(e)))}clone(){const e=new ee
;return e._filter=Uint8ClampedArray.from(this._filter),e}}function te(e){return 4095&e}function ne(e){
return 4095&(e>>>12^e>>>24)}function re(e){return e>>>3}function se(e){return 1<<7-(7&e)}const ie=function(){
const e=new ee;return Z.forEach(t=>e.addInteger(t)),$.forEach(t=>e.addInteger(t)),Object.freeze(e)}();function ue(){
const e=new Map,t=ie.clone(),n=e=>4294967296*(31&e._flags)+e._hash,s=e=>e.lower().indexOf("ё")+1&255,i=t=>{
const r=65504&t._flags,i=(t=>{const r=e.get(n(t));return r instanceof Array?r:[]
})(t).filter(e=>(e[0]&r)<=r),u=i.filter(e=>e[0]>>16===s(t));return u.length?u[0][1]:i.length?i[0][1]:void 0},u=e=>{
switch(e){case"E":return[!0];case"e":return[!0,!1];case"b":case"s":return[!1,!0];default:return[!1]}};return{put(r,i){
const u=i.split("-"),c=(e,t)=>e.length!==t||e.split("").some(e=>!"SsbeE".includes(e))
;if(2!==u.length||c(u[0],7)||c(u[1],6))throw new Error("Bad settings format.");const o=X.create(r),a=n(o);let f=e.get(a)
;f instanceof Array||(f=[],e.set(a,f));const h=65535&o._flags|s(o)<<16,l=f.find(e=>h===e[0]);l?l[1]=i:f.push([h,i]),
t.addInteger(o._hash)},hasStressedEndingSingular(e,n){if(t.hasInteger(e._hash)){const t=r(n);if(t>=0){const n=i(e)
;if(n){const e=n.split("-")[0];return u(e[t])}if(2===Y(e)){if(Z.has(e._hash))return u("SEESEEE"[t])
;if($.has(e._hash))return u("SEEEEEE"[t])}}}return[]},hasStressedEndingPlural(e,n){if(t.hasInteger(e._hash)){
const t=r(n);if(t>=0&&t<6){const n=i(e);if(n){const e=n.split("-")[1];return u(e[t])}
if(2===Y(e)&&(Z.has(e._hash)||e.isAnimate()&&$.has(e._hash)))return u("E")}}return[]}}}function ce(e){let t=new Map
;for(let n of e){let e=t;for(let t=n.length-1;t>=0;t--){const r=n.charCodeAt(t);if(t>0){const t=e.get(r);if(0===t)break
;void 0===t&&e.set(r,new Map),e=e.get(r)}else e.set(r,0)}}return t}function oe(e,t){let n=t
;for(let t=e.length-1;t>=0;t--){const r=e.charCodeAt(t);if(!n.has(r))return!1;{const e=n.get(r);if(0===e)return!0;n=e}}
return!1}
const ae=ce(["ое","нький","ский","ской","лстой","отой","утой","евой","овой","живой"]),fe=ce(["ее","ое","нький","ский","ской","лстой","отой","утой"]),he=ce(["евой","овой","отой","живой"]),le=ce(["шний","жний","щий","ший","жий","чий"]),de=["божий","ажий","яжий","ужий","южий","бульдожий","кабарожий","медвежий","носорожий","миножий"],Ee=ce(de),Se=ce(de.map(e=>D(e,2)+"ьи")),ge=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(k)),pe=new ee
;ge.forEach(e=>pe.addInteger(e))
;const We=ce(["овёс","ковёр","костёр","шатер","шатёр","козел","козёл","котел","котёл","орел","орёл","осел","осёл","узел","уголь","чок","ешок","хол"])
;function Ae(e,t){const n=q(t);if(x(512|N,n)){if(x(N,G(t,2))){const n=D(e,2);return oe(t,Ee)?n+P("ь",n):n}
if("й"!==n)return B(e)}return e}const me=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"]
;function we(e,t,n){const r=e.text(),s=q(t),i=I(s);let u;return(9748|N|1<<28)&i&&((512|N)&i?u=function(e,t,n){
const r=G(t,2);return"ь"===r||"о"===n&&x(2504708,r)?B(e):Ae(e,t)}(r,t,s):"к"===s?u=function(e,t,n){
return e.length>=4&&J(t,["рёк","нёк","лёк"])&&!1!==n?D(e,2)+"ьк":t.endsWith("ёк")&&x(N,G(t,3))?D(e,2)+"йк":void 0
}(r,t,n):"ь"===s?u=function(e,t,n){
return ge.has(e._hash)||oe(n,We)?D(t,3)+G(t,2):n.endsWith("ень")&&2===Y(e)&&!J(n,me)?D(t,3)+"н":B(t)
}(e,r,t):(["лёд","лед","лён"].includes(t)||"лев"===t&&e.isAnimate())&&(u=D(r,2)+P("ь",G(r,2))+q(r))),
u||(u=function(e,t,n){
return!!(199680&n)&&oe(t,We)&&!["новосел","новосёл"].includes(t)||!!(2571270&n)&&(pe.hasInteger(e._hash)&&ge.has(e._hash)||e.isAnimate()&&t.endsWith("посол"))
}(e,t,i)?D(r,2)+q(r):r),u}function be(e,t){const n=B(e),r=B(t.lower());if("а"===q(r))return n
;if(J(r,["зне","жне","гре","спе","мудре"])||F(B(r),3).split("").every(e=>x(y,e))||t.isAName())return n
;if("ле"===F(r,2)){const e=G(r,3);return x(N,e)||"л"===e?B(n)+"ь":n}
return x(N,q(r))&&"и"!==q(r)?x(N,q(B(r)))?D(e,2)+"й":J(t.lower(),["месяц"])?n:D(e,2):n}
const _e=ce(["лапоток","желток","нишок","ришок","ишек"]),Ce=["поток","приток","переток","проток","биоток","электроток","восток","водосток","водоток","воток","знаток"],Oe=ce(["пророк","обморок","волок"]),Ie=new Set(["инок","исток","порок","сток","урок","заток","зарок","морок","сулок","щелок","амок","диплодок","монокок","экивок","лежебок","ничевок","едок","седок","артишок","электрошок","белосток","быстроток","ливнесток","прямоток","фототок"]),xe=["ушок"]
;function Ne(e){
return!!(J(e,["чек","шек"])&&e.length>=6)||(!!oe(e,_e)||!(!e.endsWith("ок")||e.length<4)&&(!!J(e,xe)||!Ie.has(e)&&(!oe(e,Oe)&&(!J(e,Ce)&&(!x(N,G(e,3))&&(x(N,G(e,4))||J(D(e,2),["ст","рт"])))))))
}function Te(e,t,n){return(e.length?e:[!1]).map(e=>n(e?v(t):t,e))}const ye=0,Me=3,Ue={дочь:"дочерь",мать:"матерь"}
;function je(e,t,n){const r=t.text(),s=t.lower();if(![ye,Me].includes(n)&&Object.keys(Ue).includes(s)){
return je(e,K(t,Ue[s]),n)}let i=we(t,s);if(function(e){
return e.endsWith("полночь")||e.startsWith("пол")&&x(134217984,q(e))&&U(e)>=2}(s)&&(i="полу"+i.substring(3)),
"мя"===F(s,2))switch(n){case ye:case Me:return r;case 1:case 2:case 5:case 6:return i+"ени";case 4:return i+"енем"
}else switch(n){case ye:case Me:return r;case 1:case 2:case 5:case 6:return i+"и";case 4:
return J(s,["вошь","рожь","церковь"])?r+"ю":i+"ью"}}function ke(e,t,n){const r=t.text(),s=t.lower()
;if(s.endsWith("путь"))return 4===n?B(r)+"ём":je(e,t,n);if(!s.endsWith("дитя"))throw new Error("unsupported");switch(n){
case 0:case 3:return r;case 1:case 2:case 5:case 6:return r+"ти";case 4:return[r+"тей",r+"тею"]}}function Le(e,t,n){
const r=t.text(),s=t.lower(),i=we(t,s),u=L(i),c=B(r),o=B(s),a=()=>"я"===q(s),f=()=>s.endsWith("ая")&&!(2===U(s)||x(N,q(u))),h=()=>s.endsWith("яя")&&!(2===U(s)||x(N,q(u))),l=["жая","шая"]
;switch(n){case 0:return r;case 1:
return h()||J(s,l)?i+"ей":f()?i+"ой":t.isASurname()&&!s.endsWith("да")?c+"ой":s.endsWith("ничья")?c+"ей":a()||x(60818504,q(u))?c+"и":c+"ы"
;case 2:case 5:case 6:
return h()||J(s,l)?i+"ей":f()?i+"ой":t.isASurname()&&!s.endsWith("да")?c+"ой":"ия"===F(s,2)?c+"и":s.endsWith("ничья")?c+"ей":c+"е"
;case 3:return f()?i+"ую":h()?i+"юю":a()?c+"ю":c+"у";case 4:
return h()||J(s,l)?i+"ею":f()?[i+"ой",i+"ою"]:a()||H("жшчщц",q(u))&&!e.sd.hasStressedEndingSingular(t,n).includes(!0)?"и"===q(o)?c+"ей":[c+"ей",c+"ею"]:[c+"ой",c+"ою"]
}}const Ve=ce(["ов","ев","ёв","ин","ын"]),Pe=function(e,t){let n=t;for(let t=0;t<e.length;t++){
const r=e.charCodeAt(t),s=n;n=new Map,n.set(r,s)}return n}("ы",Ve);function ze(e){
return e.filter((t,n)=>e.indexOf(t)===n)}function Re(e){const t=1&e.lower().includes("ё")
;return 4294967296*((65535&e._flags)<<1|t)+e._hash}const ve=Object.freeze(function(){const e=new Map,t={
gender:i.MASCULINE},n={gender:i.MASCULINE,animate:!0};function r(t,n,r,s,i){
const u=s.split(","),c=i instanceof Array?i:[2];for(let s of u){t.text=s;const i=Re(X.create(t));let u=e.get(i)
;u||(u=[],e.set(i,u));for(let e of r)for(let t of c)u.push(E(e,t,n))}}const s=[d.V],u=[d.VO],c=[d.NA]
;r(t,f(0),s,"мозг,пруд,стог,таз,год"),r(t,f(0),u,"рот"),r(t,f(4),s,"год"),r(t,f(0),s,"гроб"),r(t,f(0),u,"гроб",[1]),
r(t,f(1),s,"ад,бор,лес,порт,аэропорт,рай,сад,детсад,тыл,низ,хлев"),r(t,f(2),s,"круг,полк,артполк,ряд,род,строй,лад"),
r(t,f(3),c,"баз,берег,бережок,вал,кон,круг,луг,пол,яр"),r(t,f(4),c,"век,день"),r(t,f(4),s,"час"),r(t,f(4),c,"корень"),
r(n,f(5),c,"вор"),r(t,f(5),c,"повод,бочок,борт,воз,горб,кол,мост,плот,сук,хуй"),r(t,f(5),c,"крюк,болт",[1,2])
;const o=",мёд,мех,пар,пух";r(t,f(6),s,"дым,жир,мел,пушок"+o),r(t,f(7),c,"газ,клей,спирт"+o),
r(t,f(8),s,"бой,бред,быт,долг,плен,пыл,сок,ход,лад"),r(t,f(9),s.concat(c),"вид"),
r(t,f(9),c,"слух,счёт,ветер,ветр,свет"),r(t,f(10),c,"ход,бег,вес"),r(t,f(10)|f(12),c,"шаг"),r(t,f(11),c,"бал,пир"),
r(t,f(8),c,"дух,плав"),r(t,f(10)|f(12),c,"газ"),r(t,f(0),s,"глаз,зоб,нос,шкаф"),r(t,f(0),u,"лоб"),
r(t,f(5),c,"глаз,лоб,нос,шкаф,холм");let a="бок,верх,зад,угол";return r(t,f(1),s,a),r(t,f(5),c,a),
r(t,f(1)|f(13),s,"край"),r(t,f(5)|f(13),c,"край"),r(t,f(3),c,"лёд,мох,снег"),r(t,f(6),u,"лёд,лён,мох"),
r(t,f(6),s,"снег"),e
}()),De=ce(["аговенье","агорье","адобье","ажье","алеванье","амье","апанье","арканье","ародье","асничанье","атишье","баханье","бежье","берье","бличье","борье","бровье","варканье","варье","вежье","виканье","вканье","влянье","водье","ворье","готанье","датье","дглавье","дглазье","длобье","дничанье","довье","долье","донье","ебесье","ебье","евье","езделье","ездумье","елканье","ельничанье","емелье","емье","енежье","ерганье","ережье","ерничанье","есчастье","еумье","жгорье","ждье","жичье","жничанье","звременье","зганье","згорье","здумье","зеканье","зерье","зничанье","зножье","зовье","зонье","ибрежье","иволье","ивье","иликанье","имье","иречье","ирканье","йканье","йничанье","калье","керье","кобитье","ковье","колье","косье","лаканье","латье","лачье","лесье","лечье","лиганье","лобитье","лопье","лыканье","ляденье","марье","мелье","местье","мканье","мничанье","мовье","молье","морье","мыханье","настье","нданье","нежье","нилье","нничанье","новье","носье","ноугодье","нутье","ныканье","ньканье","оверканье","огодье","огорье","одгорье","озговенье","озье","оконье","олованье","оловье","олянье","оманье","оровье","орье","оселье","остье","отье","паченье","печье","плянье","полосье","полье","порье","путье","раханье","релье","репье","ресенье","ретье","ржье","риканье","рисловье","ритье","ричье","ркованье","рожье","ронье","роречье","ротанье","рочье","рсканье","рсье","руканье","рупанье","ручье","рядье","селье","сничанье","солье","счестье","тарье","тачье","тепье","терье","тланье","тничанье","товье","тожье","толье","топанье","торужье","травье","тродье","туканье","убье","углазье","угорье","улье","ульканье","улянье","упанье","урачье","уречье","урканье","уровье","урье","усничанье","устье","фтанье","хиканье","ховье","холетье","хотанье","хтанье","церье","часье","челье","чканье","шлянье","шничанье","шуканье","щелье","ыбье","ыганье","ылье","ырканье","ырье","юдье","юканье","юпанье","юханье","яканье","янченье","япье","ярье","ястье","ятованье","яуканье","яхтенье"]),Fe=new Set(["белье","варенье","вранье","жалованье","жилье","житье","зелье","копье","литье","мытье","нефтепродуктобеспеченье","несчастье","печенье","питье","продуктообеспеченье","промжилье","размытье","ружье","сельхозугодье","сеноугодье","сиденье","скопье","счастье","увечье","угодье","фоторужье","чутье","шитье"]),Be=new Set(["ажиотаж","аппетит","атлас","бархат","бензин","беспорядок","бисер","блеск","бок","брак","бред","бульон","бурьян","век","верх","вес","вздор","вид","визг","виноград","воздух","воск","газ","гипс","глаз","год","голос","горох","горошек","гравий","град","грохот","деготь","дёготь","джин","долг","дом","доход","дух","дым","дымок","жар","жемчуг","жир","загар","задор","запах","звон","известняк","изюм","ил","иней","йод","капитал","картон","квас","керосин","кефир","кипяток","кисель","клей","кокаин","компот","коньяк","корм","край","крахмал","крем","крик","крюк","ладан","лак","лед","лёд","лес","лет","лёт","ликер","ликёр","лимонад","лом","лук","лязг","мазут","майонез","мак","маринад","материал","мах","мед","мёд","мел","мех","мир","можжевельник","мозг","мороз","мох","мусор","мякиш","навоз","народ","низ","одеколон","отвар","пар","пепел","перец","песок","писк","покой","пол","помет","помёт","порох","порошок","портвейн","порядок","пот","правопорядок","промысел","простор","пух","пыл","раз","разбег","разгон","рассол","рис","риск","род","рокот","ром","рост","салат","самогон","сахар","свет","свист","сироп","скандал","скрежет","скрип","слух","смех","снег","снежок","сок","сор","соус","спирт","спор","срок","страх","стук","суп","сыр","табак","творог","товар","ток","толк","томат","топот","торф","трепет","треск","туман","убыток","уголек","уголёк","укроп","уксус","фарш","фосфор","характер","хворост","хлам","хмель","ход","холод","холодок","хохот","храп","хрен","хрип","хруст","цемент","чад","чай","час","чеснок","шаг","шарм","шелест","шелк","шёлк","шепот","шёпот","шик","шиповник","шоколад","шорох","шум","щебень","эфир","юмор","яд"]),qe=new ee
;Be.forEach(e=>qe.addInteger(k(e)))
;const Ge=ce(["й","ие","иё"]),He=ce(["воробей","муравей","ручей","соловей","улей"]),Je=ce(["мой","ной","дой","шой","жой","рзой","осой","хой","латой","витой","литой","питой","житой","отой","утой","ятой","лагой","рагой","огой","угой","лубой","любой","илой","ылой","злой","малой","овой","евой","живой","ской","акой","укой","нний","ский","йкий","цкий","зкий","ткий","лкий","мкий","хкий","оркий","аркий","яркий","ький","ёкий","бокий","оокий","cокий","токий","ликий","дикий","укий","ыкий","який","пкий","дкий","бкий","нкий","жкий","чкий","гкий","овкий","авкий"])
;function Xe(e,t){return"ый"===F(t,2)||(t.endsWith("кривой")||oe(t,Je))&&U(t)>=2}
const Ye=ce(["ий","ие","чье","тье","дье","вье","бье","жалованье","енье","ружье","божье","верье","мужье"]),Ke=ce(["вое","лое","мое","ное","рое","тое","той","ый"])
;function Qe(e,t,n){const r=t.text(),s=t.lower(),i=q(s),u=e.sd.hasStressedEndingSingular(t,n);let c=we(t,s,u[0]),o=B(r)
;const a=$e(s);a&&(c="полу"+c.substring(3),o="полу"+o.substring(3));let f=L(c)
;const h=()=>a&&s.endsWith("я")||tt(s),l=oe(s,Ge),d=()=>oe(s,He)?B(o)+P("ь",q(o)):o,E=()=>H("чщ",q(f)),g=()=>!t.isAnimate()&&qe.hasInteger(t._hash)&&Be.has(s)
;function p(e){
return g()?("й"===i?e.push(B(r)+P("ю",q(r))):"ь"===i?s.endsWith("ень")||s.endsWith("оть")?e.push(r.slice(0,-3)+r.slice(-2,-1)+P("ю",q(r))):e.push(B(r)+P("ю",q(r))):e=e.concat(Te(u,c,e=>e+P("у",q(e)))),
e):e}switch(n){case 0:return r;case 1:switch(i){case"и":case"ы":if(a)return Ze(e,t,n,s);break;case"й":case"е":
if(l&&t.isASurname()||Xe(0,s)||oe(s,ae))return c+"ого";if(oe(s,le)||s.endsWith("ее"))return c+"его";case"ё":case"я":
case"ь":if(l){return p([d()+"я"])}if(h()&&!E())return p([c+"я"]);break;case"ц":{let e=[be(r,t)+"ца"]
;return g()&&e.push(be(r,t)+"цу"),e}case"к":if(Ne(s)){let e=[B(o)+"ка"];return g()&&e.push(B(o)+"ку"),e}break;case"о":
if(J(s,["шко"])&&2===Y(t))return o+"и"}let W;return W=t.isASurname()||-1===f.indexOf("ё")?[c+"а"]:Te(u,c,e=>e+"а"),p(W)
;case 2:switch(i){case"и":case"ы":if(a)return Ze(e,t,n,s);break;case"й":case"е":
if(l&&t.isASurname()||Xe(0,s)||oe(s,ae))return c+"ому";if(oe(s,le)||s.endsWith("ее"))return c+"ему";case"ё":case"я":
case"ь":if(l)return d()+"ю";if(h()&&!E())return c+"ю";break;case"ц":return be(r,t)+"цу";case"к":
if(Ne(s))return B(o)+"ку"}return t.isASurname()||-1===f.indexOf("ё")?c+"у":Te(u,c,e=>e+"у");case 3:
return 3===Y(t)||H("иы",i)&&a?r:t.isAnimate()?Qe(e,t,1):r;case 4:switch(i){case"и":case"ы":if(a)return Ze(e,t,n,s);break
;case"й":case"е":case"ё":case"я":case"ь":if(l&&t.isASurname()||oe(s,fe))return oe(s,Ke)?c+"ым":c+"им"
;if(Xe(0,s))return"и"===G(s,2)||s.endsWith("хой")?c+"им":c+"ым";if(oe(s,he))return c+"ым";if(oe(s,le))return c+"им"
;if(l)return d()+"ем";if(s.endsWith("це"))return r+"м";break;case"ц":return Te(u,r,(e,n)=>n?be(e,t)+"цом":be(e,t)+"цем")
;case"к":if(Ne(s))return B(o)+"ком";break;case"н":case"в":if(t.isASurname()&&oe(s,Ve))return r+"ым"}
return h()||H("жшчщ",q(f))?Te(u,c,(e,t)=>t?e+"ом":e+"ем"):t.isASurname()||-1===f.indexOf("ё")?c+"ом":Te(u,c,e=>e+"ом")
;case 6:if("полпути"===s)return r;const A=ve.get(Re(t));if(A){return ze(A.map(e=>S(e))).map(n=>et(e,t,n))}case 5:
switch(i){case"и":if("полпути"===s)return r;case"ы":if(a)return Ze(e,t,n,s);break;case"й":case"е":case"ё":case"я":
case"ь":if(l&&t.isASurname()||Xe(0,s)||oe(s,ae))return c+"ом";if(oe(s,le)||s.endsWith("ее"))return c+"ем"
;if(J(s,["воробей"])){const e=B(o);return e+P("ье",q(e))}if(s.endsWith("ье")&&(Fe.has(v(s))||oe(v(s),De)))break
;if(oe(s,Ye)||s.endsWith("ье"))return o+"и";if("й"===i||"иё"===F(s,2))return d()+"е";break;case"ц":return be(r,t)+"це"
;case"к":if(Ne(s))return B(o)+"ке"}return t.isASurname()||-1===f.indexOf("ё")?c+"е":Te(u,c,e=>e+"е")}}
function Ze(e,t,n,r){const s=()=>"полминуты"!==r?"полу"+t.text().substring(3):t.text();if("полпути"===r){
return ke(e,K(t,B(s())+"ь"),n)}if(r.endsWith("зни")||r.endsWith("сти")){return je(e,K(t,B(s())+"ь"),n)}
return Le(e,K(t,B(s())+("ни"===F(r,2)?"я":"а")),n)}function $e(e){
if(e.startsWith("пол")&&x(2550137089,q(e))&&"л"!==e[3]&&U(e)>=2){let t=e.substring(3),n=t.search(/[а-яё]/)
;return n>=0&&x(T,t[n])}return!1}function et(e,t,n){if(2===n){const e=t.text(),n=t.lower();let r=we(t,n),s=B(e)
;const i=$e(n)&&n.endsWith("я")||tt(n);return"й"===q(n)?v(s)+"ю":i?v(r)+"ю":Ne(n)?v(B(s))+"ку":v(r)+"у"}
if(1===n)return Qe(e,t,5)}function tt(e){return"ь"===q(e)&&!e.endsWith("господь")||H("её",q(e))&&!J(e,["це","же"])}
const nt={[c]:{all:{болгарин:["болгары"],господин:["господа"],дядя:["дяди","дядья"],зуб:["зубы","зубья"],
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
пчела:["пчёлы"],сестра:["сёстры"],слеза:["слёзы"]}},[o]:{all:{брюхо:["брюхи"],колено:["колена","колени","коленья"],
древо:["древа","древеса"],ухо:["уши"],око:["очи"],дно:["донья"],чудо:["чудеса","чуда"],небо:["небеса"],
бревно:["брёвна"],ведро:["вёдра"],веретено:["веретёна"],весло:["вёсла"],гнездо:["гнёзда"],зерно:["зёрна"],
знамя:["знамёна"],колесо:["колёса"],облачко:["облачка"],озеро:["озёра"],полсотни:["полусотни"],ребро:["рёбра"],
ремесло:["ремёсла"],седло:["сёдла"],село:["сёла"]}}},rt=new ee
;for(const e of Object.values(nt))for(const t of Object.values(e))for(const e of Object.keys(t))rt.addInteger(k(e))
;const st=["зять","деверь","друг","брат","собрат","стул","брус","обод","полоз","струп","подмастерье","якорь","перо","шило"],it=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),ut=ce(["округ","остров","отпуск","паспорт","парус","поезд","погреб","рукав","цех"]),ct=ce(["повар","юнкер"]),ot=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),at=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"]),ft=["крюк","лист","лоскут","повод","прут","сук","учитель","флигель","штабель"],ht=["клин","колос","ком","край","соболь"],lt=["дерево","звено","крыло"],dt=["безделье","варенье","воскресенье","жалованье","запястье","застолье","затишье","здоровье","зелье","изголовье","новоселье","одночасье","печенье","платье","побережье","поголовье","подворье","подземелье","подполье","поместье","предплечье","раздумье","сиденье","средневековье","увечье","угодье","устье"],Et=["воробей","муравей","ручей","соловей","улей","жеребей","ирей","репей","чирей"]
;function St(e){return"барин"===e}function gt(e,t,n,r,s){const i=e.sd.hasStressedEndingPlural(t,0).map(e=>!e)
;return i.length?i.map(e=>e?1===r.replace(/[^её]/g,"").length?s(((e,t)=>{
const n=Math.max(t.lastIndexOf("е"),t.lastIndexOf("ё")),r=P("ё",e[n]);return e.substring(0,n)+r+e.substring(n+1)
})(n,r)):s(n):s(v(n))):[s(n)]}function pt(e,t,n,r,s,i,u,c){
const o=[],a=()=>(i.endsWith("евич")||i.endsWith("евна"))&&i.indexOf("ье")>=0;function f(){
const e=c,t=L(e).indexOf("ье"),n=P("и",e[t]);return e.substring(0,t)+n+e.substring(t+1)}
return x(60818504,q(s))||H("яйь",q(i))||J(i,["сосед"])?a()?(o.push(f()+"и"),
o.push(c+"и")):o.push(...Te(u,c,e=>e+"и")):"ц"===q(i)?o.push(be(n,t)+"цы"):a()?(o.push(f()+"ы"),
o.push(c+"ы")):o.push(...Te(u,c,e=>e+"ы")),o}function Wt(e,t){
const n=t.text(),r=t.lower(),s=e.sd.hasStressedEndingPlural(t,0),i=we(t,r,s[0]),u=L(i)
;if(r.endsWith("яя"))return[D(n,2)+"ие"];const c=("й"===q(r)||x(N,q(r)))&&x(N,q(B(r)))?B(n):i,o=function(e,t){
if(!rt.hasInteger(e._hash))return;const n=Y(e),r=e.isAnimate(),s=nt[n];if(!s)return;const i=s.animateOnly
;if(r&&i&&i.hasOwnProperty(t))return i[t].slice();const u=s.all;return u&&u.hasOwnProperty(t)?u[t].slice():void 0}(t,r)
;if(o)return o;const a=Y(t),f=t.getDeclension();if(-1===f)return[n];if(0===f){if("путь"===r)return["пути"]
;if(r.endsWith("дитя"))return[D(n,3)+"ети"];throw new Error("unsupported mixed declension word")}
return 1===f?function(e,t,n,r,s,i,u,c,o){
const a=[],f="ь"===q(i)?s:"к"===q(i)?B(s)+"чь":"г"===q(i)?B(s)+"зь":"й"===q(r)?B(n):J(r,["рь","ль"])?s:s+"ь"
;if(st.includes(r))return a.push(f+"я"),ze(a);if(2===o){const o=function(e){
return"сын"===e?"сын":"человек"===e?"человек":null}(r);if("сын"===o)return a.push("сыновья"),
a.push(...pt(0,t,n,0,i,r,u,c)),ze(a);if("человек"===o)return a.push("люди"),a.push(...pt(0,t,n,0,i,r,u,c)),ze(a)
;if(function(e,t){return!!ft.includes(e)||!("соболь"!==e||!t.isAnimate())}(r,t))return a.push(...pt(0,t,n,0,i,r,u,c)),
a.push(f+"я"),ze(a);if(function(e){return ht.includes(e)}(r))return a.push(f+"я"),ze(a);const h=function(e){
return it.has(e)?1:ot.has(e)?3:at.has(e)?4:0}(r),l=function(e,t){const n=t.isAnimate();return!n&&oe(e,ut)||n&&oe(e,ct)
}(r,t)
;return 0!==h||l?(4===h&&a.push(...pt(0,t,n,0,i,r,u,c)),tt(r)?a.push(...gt(e,t,s,i,e=>e+"я")):u.includes(!0)?a.push(v(s)+"а"):a.push(s+"а"),
3===h&&a.push(...pt(0,t,n,0,i,r,u,c)),
ze(a)):t.isAnimate()&&(r.endsWith("анин")||r.endsWith("янин"))&&!t.isAName()||function(e){return"боярин"===e
}(r)||St(r)?(a.push(D(n,2)+"е"),St(r)&&a.push(D(n,2)+"ы"),ze(a)):function(e){return"цыган"===e}(r)?(a.push(n+"е"),
ze(a)):function(e){return"щенок"===e}(r)?(a.push(D(n,2)+"ки"),a.push(D(n,2)+"ята"),ze(a)):function(e){
return!(!e.endsWith("ребёнок")&&!e.endsWith("ребенок")||e.endsWith("жеребёнок")||e.endsWith("жеребенок")||e.endsWith("ястребёнок")||e.endsWith("ястребенок"))
}(r)?(a.push(D(n,7)+"дети"),ze(a)):function(e,t){return(e.endsWith("ёнок")||e.endsWith("енок"))&&t.isAnimate()
}(r,t)?(a.push(D(n,4)+"ята"),ze(a)):r.endsWith("ёночек")&&t.isAnimate()?(a.push(D(n,6)+"ятки"),ze(a)):function(e,t){
return e.endsWith("онок")&&H("жшч",G(e,5))&&t.isAnimate()}(r,t)?(a.push(D(n,4)+"ата"),ze(a)):Ne(r)?(a.push(D(n,2)+"ки"),
ze(a)):oe(r,le)?(J(r,de)?a.push(D(n,2)+"ьи"):a.push(B(n)+"е"),
ze(a)):Xe(0,r)?(r.endsWith("ый")||r.endsWith("ий")?a.push(B(n)+"е"):r.endsWith("ой")&&!J(r,["хой","ской"])?a.push(D(n,2)+"ые"):a.push(D(n,2)+"ие"),
ze(a)):r.endsWith("его")?(a.push(D(n,3)+"ие"),ze(a)):function(e){return Et.includes(e)}(r)?(a.push(D(n,2)+"ьи"),
ze(a)):(a.push(...pt(0,t,n,0,i,r,u,c)),ze(a))}if(3===o){if(function(e){
return J(e,["ко","чо"])&&!J(e,["войско","облако"])}(r))return a.push(B(n)+"и"),ze(a);if(function(e){
return e.endsWith("имое")}(r))return a.push(s+"ые"),ze(a);if(function(e){return e.endsWith("ее")
}(r))return a.push(s+"ие"),ze(a);if(r.endsWith("ое"))return!function(e){return J(e,["г","к","ж","ш","х"])
}(i)?a.push(s+"ые"):a.push(s+"ие"),ze(a);if(function(e){return J(e,["ие","иё"])}(r))return a.push(D(n,2)+"ия"),ze(a)
;if(function(e){return J(e,["ье","ьё"])}(r)){const e=D(n,2);return"е"!==q(r)||function(e){return dt.includes(e)
}(r)||a.push(e+"ия"),a.push(e+"ья"),ze(a)}return function(e){return J(e,lt)}(r)?(a.push(s+"ья"),ze(a)):function(e){
return J(e,["ле","ре"])}(r)?(a.push(s+"я"),ze(a)):function(e,t){return e.endsWith("судно")&&t.isATransport()
}(r,t)?(a.push(D(n,2)+"а"),ze(a)):(a.push(...gt(e,t,s,i,e=>e+"а")),function(e){return e.endsWith("щупальце")
}(r)&&a.push(...pt(0,t,n,0,i,r,u,c)),ze(a))}return a.push(s+"и"),ze(a)
}(e,t,n,r,i,u,s,c,a):2===f?function(e,t,n,r,s,i,u,c){const o=[];if(function(e){return"заря"===e
}(r))return o.push("зори"),ze(o);if(function(e){return e.endsWith("ая")&&!e.endsWith("свая")
}(r))return H("жхчшщ",q(i))||J(i,["вк","гк","ск","цк","ньк"])?o.push(s+"ие"):o.push(s+"ые"),ze(o)
;return o.push(...pt(0,t,n,0,i,r,u,c)),ze(o)}(0,t,n,r,i,u,s,c):3===f?function(e,t,n,r,s,i,u,c,o){const a=[]
;if("мя"===F(r,2))return a.push(s+"ена"),ze(a);if(Object.keys(Ue).includes(r))return a.push(B(Ue[r])+"и"),ze(a)
;if(1===o)return a.push(c+"и"),ze(a);"и"===q(c)?a.push(c+"я"):a.push(c+"а");return ze(a)}(0,0,0,r,i,0,0,c,a):[n]}
const At=ce(["ли","си","би","ви","ди","ти","пи","ри","ни","фи","зи","ьи","ья","ия","ря","ля","ая","аи","ои","уи","эи","ыи","яи","ёи","юи","еи","ии"]),mt=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],wt=["головы","громадины","детины","деревенщины","дохлятины","дубины","ехидины","жадины","зверины","идиотины","кислятины","молодчины","орясины","остолопины","сиротины","скотины","старейшины","старины","старшины","уродины"],bt=ce(wt),_t=["адреса","паспорта","поезда","цеха","снега","бункера","буфера","берега","вымпела","голоса","города","договора","жемчуга","колокола","короба","корпуса","крейсера","кузова","леса","мастера","номера","облачка","острова","отпуска","паруса","повара","погреба","пояса","провода","пропуска","рукава","сахара","свитера","сервера","счета","тормоза","холода","хутора","цвета","черепа","шторма","штуцера","юнкера","ястреба","суда","фельдшера","кучера","пристава"],Ct=ce([..._t,"ктора","хтера"]),Ot=new Set([..._t,"бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"]),It=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),xt=new Set(["гектары","рельсы"]),Nt=new Set([...wt,"абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"]),Tt=new ee
;Ot.forEach(e=>Tt.addInteger(j(e))),It.forEach(e=>Tt.addInteger(j(e))),xt.forEach(e=>Tt.addInteger(j(e)))
;const yt=new ee;Nt.forEach(e=>yt.addInteger(j(e)))
;const Mt=ce(["жи","ши","чи","ля","ли","чи","ри","ти","ди","сани","борщи","клещи","товарищи","плащи","прыщи","хрящи"]),Ut=ce(["братья","брусья","деревья","донья","звенья","клинья","клочья","коленья","колосья","колья","комья","крылья","крючья","листья","лоскутья","лохмотья","перья","платья","поводья","прутья","стулья","сучья","хлопья","шилья"]),jt=ce(["ишки","дружки","тки","папочки","дедушки","дядюшки","батюшки","катанки","петрушки","шестерки"]),kt=ce(["жки","шки","чки","рки","натки","хатки","ятки","етки","чётки","мки","нки","педки","илки"]),Lt=ce(["шок","щок","жок","зок","аток","яток","еток"]),Vt=ce(["вна","вца","вцы","пла","дца","дра","судна","рки","рцы","тлы","рна","тна","енца","десны","дёсны","рёбра","ребра","сёдла","сосны"])
;function Pt(e){return mt.includes(e)}
const zt=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],Rt={2:0,3:1,4:2,5:3,6:4,
7:4},vt=[["ям","ам"],["ями","ами"],["ях","ах"]],Dt={3:0,5:1,6:2,7:2
},Ft=["жки","шки","чки","ножны"],Bt=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],qt=["сестры","сёстры","серьги"],Gt=["льц","сьм","деньг","ьк","йк","дьб","рьм"],Ht=ce(["земли","петли","бли","пли","вли","туфли","вафли"]),Jt=["зять","деверь"]
;function Xt(e,t,n,r){const s=L(r),i=q(s),u=I(i),c=n+1;if(1===c||4===c&&!t.isAnimate())return r
;if(134217984&u)if(2===c||4===c){if(s.endsWith("овичи")||s.endsWith("евичи"))return B(r)+"ей"
;if((s.endsWith("вны")||s.endsWith("полусотни"))&&"овны"!==s)return D(r,2)+"ен";if("княжны"===s)return D(r,2)+"он"
}else if(5===c){if((s.endsWith("дети")||s.endsWith("люди"))&&!s.endsWith("нелюди"))return B(r)+"ьми"
;if(s.endsWith("вери")||s.endsWith("дочери"))return[B(r)+"ями",B(r)+"ьми"]}
const o=Y(t),a=s.endsWith("цы")?B(r):Ae(r,s),f=oe(s,Pe)&&(t.isASurname()||4===o)&&!oe(s,bt),h=zt[Rt[c]]
;if(f||s.endsWith("ничьи"))return r+h[0];if(s.endsWith("ые"))return D(r,2)+h[1]
;if(s.endsWith("ие")||oe(s,Se))return a+h[2];if(c>2&&4!==c){const i=vt[Dt[c]]
;return oe(s,At)?B(r)+i[0]:e.sd.hasStressedEndingPlural(t,n).includes(!0)?v(a)+i[1]:a+i[1]}{
const u=t.getDeclension(),c=()=>{const i=L(a)
;if(J(i,Bt)&&!s.endsWith("сумерки")||"зл"===i||J(s,Ft)&&e.sd.hasStressedEndingPlural(t,n).includes(!0)){const e=q(a)
;return B(a)+P("о",e)+e}if(oe(s,Vt)&&!s.endsWith("недра")||J(s,Ft)){const e=G(r,2);return D(r,2)+P("е",e)+e}if(J(s,qt)){
const e=G(r,2);return("ь"===G(s,3)?v(D(r,3)):v(D(r,2)))+P("ё",e)+e}if(J(i,Gt)){const e=q(a);return D(a,2)+P("е",e)+e}
return s.endsWith("сла")||s.endsWith("слы")?B(a)+"ел":a};if([3,0].includes(u)){if(s.endsWith("и"))return B(r)+"ей"
;if(function(e){return"гроздья"===e}(s))return B(r)+"ев"}const f=G(s,3);if(1!==o){const e=function(e,t){
return t.hasInteger(j(e))}(s,Tt);if(e&&function(e){return Ot.has(e)}(s))return B(r)+"ов";if(e&&function(e){
return It.has(e)}(s)&&!t.isAName())return[c(),B(r)+"ов"];if(e&&function(e){return xt.has(e)}(s))return[B(r)+"ов",c()]
;if(4===o&&!Pt(s)&&!H("жшч",f)||function(e,t){return t.hasInteger(j(e))}(s,yt)&&function(e){return Nt.has(e)
}(s)||t.isAName()&&2===o&&t.lower().endsWith("а")||"барин"===t.lower())return c();switch(i){case"и":case"я":
if(oe(s,Mt)||"щи"===s||Pt(s)||t.lower().endsWith("ь")&&!J(t.lower(),Jt)){return("ь"===q(B(s))?D(r,2):B(r))+"ей"}
if("и"===i)return function(e){return e.endsWith("ульи")
}(s)?B(r)+"ев":s.endsWith("ьи")?2===o?B(r)+"ёв":D(r,2)+"ей":function(e){
return["ча","кле","холу","ху"].includes(e.slice(0,-1))}(s)?B(r)+"ёв":s.endsWith("ищи")?c():function(e){
return e.endsWith("мессии")
}(s)?B(r)+"й":x(N,G(s,2))?B(r)+"ев":!oe(s,kt)||2===o&&!oe(v(s),jt)||oe(t.lower(),Lt)?B(r)+"ов":c()
;if(oe(s,Ut))return B(r)+"ев";if(function(e){return J(e,["зятья","кумовья","деверья","края","острия"])
}(s))return B(r)+"ёв";if(function(e){return J(e,["ья","ия"])
}(s))return 2===o||"ружья"===s||"фоторужья"===s?D(r,2)+"ей":D(r,2)+"ий";break;case"а":const e=function(e){
return e.endsWith("семена")?"семена":e.endsWith("стремена")?"стремена":null}(s);return e?D(r,3)+"ян":function(e){
return!e.endsWith("мена")||e.endsWith("семена")||e.endsWith("стремена")?null:"мена"
}(s)?D(r,3)+"ён":t.lower().endsWith("яйцо")?P("яиц",B(r)):s.endsWith("нца")?[c(),B(r)+"ев"]:oe(s,Ct)?B(r)+"ов":c()
;case"ы":return function(e){
return e.endsWith("ницы")||e.endsWith("лицы")||e.endsWith("пицы")||e.endsWith("бицы")?e.slice(-3):null
}(s)?B(r):s.endsWith("цы")?B(r)+"ев":B(r)+"ов";default:if(function(e){return e.endsWith("не")}(s))return c()}}
if(function(e){return e.endsWith("йки")}(s))return D(r,3)+"ек";if(s.endsWith("ки")){if("ь"===f){const e=q(B(r))
;return D(r,3)+P("е",e)+e}if(H("жшч",f))return c();if(x(y,f))return D(r,2)+"ок"}if(Pt(s))return B(r)+"ей"
;if(function(e){return J(e,["аи","ои","еи","эи","уи"])}(s))return B(r)+"й";if(function(e){return"свечи"===e
}(s))return[B(r),B(r)+"ей"];if(function(e){return"пригоршни"===e}(s))return[B(r)+"ей",D(r,2)+"ен"];if(function(e){
return"тихони"===e}(s))return[D(r,2)+"нь",B(r)+"ей"];if(function(e){return J(e,["ьи","ии"])
}(s))return e.sd.hasStressedEndingSingular(t,n).includes(!0)?D(r,2)+"ей":D(r,2)+"ий";if(function(e){
return e.endsWith("ни")&&x(y,G(e,3))}(s))return function(e){return["барышни","боярышни","деревни"].includes(e)
}(s)?D(r,2)+"ень":function(e){return e.endsWith("кухни")}(s)?D(r,2)+"онь":function(e){return"сотни"===e
}(s)?[D(r,2),D(r,2)+"ен"]:D(r,2)+"ен";if(L(a).endsWith("ийк"))return D(a,2)+"ек";if(a.length===s.length-1&&oe(s,At)){
const e=G(a,2).charCodeAt(0);if(e!==g+9&&e!==g+28&&e!==p+9&&e!==p+28||t.isAnimate())return oe(s,Ht)?B(a)+"ель":a+"ь";{
const e=q(a);return D(a,2)+P("е",e)+e}}return c()}}exports.CASES=e,exports.Case=t,exports.Engine=class{sd=function(){
let e;const t=ue();function n(n,r){const s=r.split(",");for(let r of s)e.text=r,t.put(e,n)}return e={pluraleTantum:!0},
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
n("EEEEEEE-EEEEEE","левша"),t}();decline(e,t,n){
const s=X.create(e),i=n?L(n.charAt(0))!==n.charAt(0):s.lower().charCodeAt(0)!==s.text().charCodeAt(0),u=function(e,t,n,s){
const i=function(e,t,n,s){const i=t.text(),u=r(n),c=t.getDeclension();if(t.isIndeclinable())return i
;if(t.isPluraleTantum())return Xt(e,t,u,i);if(s)return Xt(e,t,u,s);switch(c){case-1:return i;case 0:return ke(e,t,u)
;case 1:return Qe(e,t,u);case 2:return Le(e,t,u);case 3:return je(e,t,u)}}(e,t,n,s);if(i instanceof Array)return i
;return[i]}(this,s,t,n);return void 0===u[0]?u:R(i,u)}pluralize(e){const t=X.create(e)
;if(t.isPluraleTantum())return[t.text()];return R(t.lower().charCodeAt(0)!==t.text().charCodeAt(0),Wt(this,t))}
getLocativeForms(e){const t=this,n=X.create(e),r=n.getDeclension();if(r&&r>=0){const e=ve.get(Re(n))
;if(e instanceof Array)return e.map(e=>new h(function(e){switch(1+(e>>3&7)){case d.V:return"в";case d.VO:return"во"
;case d.NA:return"на"}}(e),function(e,t,n,r){const s=5;switch(t){case 0:return ke(e,n,s);case 1:return et(e,n,r);case 2:
return Le(e,n,s);case 3:return je(e,n,s)}}(t,r,n,S(e)),e>>6))}return[]}},exports.Gender=i,exports.Lemma=X,
exports.LocativeForm=h,exports.LocativeFormAttribute=l,exports.createLemma=function(e){return X.create(e)},
exports.createLemmaOrNull=function(e){return X.createOrNull(e)};
//# sourceMappingURL=RussianNouns.cjs.map
