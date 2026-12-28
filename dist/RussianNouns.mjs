/*!
  RussianNounsJS v3.0.0-alpha.3
  Copyright (c) 2011-2026 Georgy Ustinov
  Released under the MIT license
*/
const e=Object.freeze(["именительный","родительный","дательный","винительный","творительный","предложный","местный"]),t=Object.freeze({
NOMINATIVE:e[0],GENITIVE:e[1],DATIVE:e[2],ACCUSATIVE:e[3],INSTRUMENTAL:e[4],PREPOSITIONAL:e[5],LOCATIVE:e[6]
}),n=Object.fromEntries(e.map((e,t)=>[e,t+1]));function f(e){return"number"==typeof e?e:n[e]}
const a=Object.freeze(["женский","мужской","средний","общий"]),r=Object.freeze({FEMININE:a[0],MASCULINE:a[1],
NEUTER:a[2],COMMON:a[3]}),c=1,s=2,i=3
;const u="а".charCodeAt(0),d="А".charCodeAt(0),b="ё".charCodeAt(0),o="Ё".charCodeAt(0),h=1025===o,l=h?1024:o,E=h?1039:o,S=h?1104:b,g=h?1119:b,p=S-l
;function W(e){const t=e.charCodeAt(0),n=t-u;return t===b?32:n===(31&n)?1<<n:0}function A(e,t){return 0!==(e&W(t))}
function m(e){let t=0;for(let n=0;n<e.length;n++)t|=W(e[n]);return t}const _=m("аеиоуыэюя"),w=67108863&~_,O=512^w
;function C(e){return A(_,e)}function N(e){return e.split("").filter(C).length}let I=null;function x(e){switch(e){
case 45:return 33;case b:return 32;default:const t=e-u;return(31&t)===t?t:-1}}function T(e){return e=~(255&e)>>>0,
31-Math.clz32(e&-e)}function y(e,t,n){if("number"==typeof t){
if(null===I)throw new Error("endsWithSuffix: the data blob is not registered yet");return M(e,I,t,n)}return M(e,t,0,n)}
function M(e,t,n,f){f=!0===f;const a=n+2+(2*(t[n]|t[n+1]<<8)-1+7>>3);let r=0,c=0,s=0;for(let i=e.length-1;i>=0;i--){
const u=x(e.charCodeAt(i));if(u<0)return!1;let d=0,b=0,o=!1,h=c,l=n+2+(c>>3),E=7&c,S=t[l]>>>E;for(;1&S;){if(d++,!b){
const e=t[a+r+d-1],n=e>>1;if(n===u)b=r+d,o=1&e;else if(n>u){h++;break}}h++,7===E?(l++,E=0,S=t[l]):(E++,S>>>=1)}
if(!b)return!1;if(o&&(!f||0===i))return!0;s=h;const g=b-(c-r);let p=n+2+(s+1>>3),W=s+1&7,A=0,m=-1,_=0
;for(let e=1;e<=g;e++){let f,a;for(;;){if(a=(1<<8-W)-1,f=t[p]>>>W,f!==a)break;e<g&&(A+=8-W),p++,W=0}
const r=T(f),c=(p-n-2<<3)+W+r;e<g?(A+=r,m=c):_=c,W+=r+1,8===W&&(p++,W=0)}const w=1===g?s+1:m+1,O=r+(s-c)+A;s=_,c=w,r=O}
return!1}const j=function(e){const t="string"==typeof e?[e]:e;let n=0;for(let e=0;e<t.length;e++)n+=t[e].length
;const f=new Uint8Array(n>>1);let a=0;for(let e=0;e<t.length;e++){const n=t[e],r=n.length;for(let e=0;e<r;e+=2){
const t=n.charCodeAt(e),r=n.charCodeAt(e+1);f[a++]=(15&t)+9*((64&t)>>6)<<4|(15&r)+9*((64&r)>>6)}}return f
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
;I=j;class U{constructor(){this._filter=new Uint8ClampedArray(512)}addInteger(e){this._filter[D(P(e))]|=R(P(e)),
this._filter[D(v(e))]|=R(v(e))}hasInteger(e){return!!(this._filter[D(P(e))]&R(P(e)))&&!!(this._filter[D(v(e))]&R(v(e)))}
clone(){const e=new U;return e._filter=Uint8ClampedArray.from(this._filter),e}}function k(e,t,n){
return!!(e[t+D(P(n))]&R(P(n)))&&!!(e[t+D(v(n))]&R(v(n)))}function P(e){return 4095&e}function v(e){
return 4095&(e>>>12^e>>>24)}function D(e){return e>>>3}function R(e){return 1<<7-(7&e)}function z(e){
const t=e.replaceAll("ё","е");let n=t.length%2,f=1,a=5381;function r(){a=(33*a+(255&n))%4294967296,n>>=8,f-=8}
for(let e of t){const t=e.charCodeAt(0)-u;n|=(t>=0&&t<32?31&t:0)<<f,f+=5,f>=8&&r()}f>0&&r();const c=t.charCodeAt(0)%2
;return 2*(2147483647&a)+c}function V(e){for(let t=0;t<e.length;t++){const n=e.charCodeAt(t)
;if(n>=d&&n<=d+31||n>=l&&n<=E)break;if(t===e.length-1)return e}let t=new Array(e.length);for(let n=0;n<e.length;n++){
let f=e.charCodeAt(n);f>=d&&f<=d+31?f+=32:f>=l&&f<=E&&(f+=p),t[n]=f}return String.fromCharCode.apply(null,t)}
function L(e){if(h)return e.toLowerCase();let t=new Array(e.length);for(let n=0;n<e.length;n++){let f=e.charCodeAt(n)
;f>=d&&f<=d+31||f>=65&&f<=90?f+=32:f>=l&&f<=E&&(f+=p),t[n]=f}return String.fromCharCode.apply(null,t)}function F(e,t){
return t===L(t)?e:function(e){let t=new Array(e.length);for(let n=0;n<e.length;n++){let f=e.charCodeAt(n)
;f>=u&&f<=u+31?f-=32:f>=S&&f<=g&&(f-=p),t[n]=f}return String.fromCharCode.apply(null,t)}(e)}function B(e){
if(0===e.length)return"";const t=e.charCodeAt(0)
;return t>=u&&t<=u+31?String.fromCharCode(t-32)+e.slice(1):t>=S&&t<=g?String.fromCharCode(t-p)+e.slice(1):e}
function q(e,t){return e?t.map(B):t}function G(e){return e.replaceAll("ё","е").replaceAll("Ё","Е")}function H(e,t){
return e.substring(0,e.length-t)}function J(e,t){return e.substring(e.length-t)}function X(e){return H(e,1)}
function Y(e){return K(e,1)}function K(e,t){const n=e.length-t;return n>=0?e.substring(n,n+1):""}function Q(e,t){
return 1===t.length&&e.includes(t)}function Z(e,t){return t.some(t=>e.endsWith(t))}function $(e){return 1<<e}
const ee=3651;class te{constructor(e){e instanceof te?(this._txt=e._txt,this._lc=e._lc,this._hash=e._hash,
this._flags=e._flags):(e.pluraleTantum?this._flags=5:this._flags=1+a.indexOf(e.gender),this._txt=e.text,
this._lc=L(e.text),this._hash=z(this._lc),this._flags|=8*(1&e.indeclinable),this._flags|=16*(1&e.animate),
this._flags|=32*(1&e.surname),this._flags|=64*(1&e.name),this._flags|=128*(1&e.patronymic),
this._flags|=256*(1&e.transport),
this._flags|=$(16)*(2+ce(this._lc,e.pluraleTantum,ne(this),e.indeclinable,(1&e.surname)+((1&e.name)<<1)+((1&e.animate)<<2))))
}static create(e){if(e instanceof this)return e;const t=re(e);if(t)throw new Error(t);return Object.freeze(new this(e))}
static createOrNull(e){return null===re(e)?Object.freeze(new this(e)):null}equals(e){
return e instanceof te&&this._flags===e._flags&&this.lower()===e.lower()}text(){return this._txt}lower(){return this._lc
}derive(e){if(ae(e))throw new Error("A text is required.");const t=new te(this);t._txt=e,t._lc=L(e),t._hash=z(t._lc)
;const n=(t._flags>>5&1)+((t._flags>>6&1)<<1)+((t._flags>>4&1)<<2)
;return t._flags=65535&t._flags|$(16)*(2+ce(t._lc,this.isPluraleTantum(),ne(t),this.isIndeclinable(),n)),
Object.freeze(t)}isPluraleTantum(){return 5==(7&this._flags)}getGender(){const e=ne(this);if(e>=1&&e<=4)return a[e-1]}
isIndeclinable(){return!!(8&this._flags)}isAnimate(){
return!!(16&this._flags)||this.isASurname()||this.isAName()||this.isAPatronymic()}isASurname(){return!!(32&this._flags)}
isAName(){return!!(64&this._flags)}isATransport(){return!!(256&this._flags)}isAPatronymic(){return!!(128&this._flags)}
getDeclension(){return(this._flags>>16)-2}getSchoolDeclension(){const e=this.getDeclension();return 1===e?2:2===e?1:e}}
function ne(e){return 7&e._flags}function fe(e,t){const n=new te(e);return n._txt=t,n._lc=L(t),n._hash=z(n.lower()),
Object.freeze(n)}const ae=e=>"string"!=typeof e||0===e.length;function re(e){if(null==e)return"No parameters specified."
;if("object"!=typeof e)return"A text is required."
;for(let t of["pluraleTantum","indeclinable","animate","surname","name","patronymic","transport"]){
if((e=>null!=e&&"boolean"!=typeof e)(e[t]))return t+" must be boolean."}if(ae(e.text))return"A text is required."
;if(!e.pluraleTantum){if(null==e.gender)return"A grammatical gender required."
;if(!a.includes(e.gender))return"Bad grammatical gender."}return null}function ce(e,t,n,f,a){if(t)return-2;if(f)return-1
;if(a){const t=!!(1&a),f=!!(2&a),r=Y(e),c="а"===r||"я"===r;if(f&&A(_,r)&&!c)return-1
;if(f&&"а"===r&&A(_,J(e,2)[0])&&!y(e,3613,!0))return-1;if((f||t)&&(1===n||4===n)){if(A(_,r)&&!c)return-1
;if(e.endsWith("ль")&&!y(e,3584,!0))return-1}if(t&&2===n&&("е"===r||"ё"===r||"э"===r||"и"===r))return-1}const r=Y(e)
;switch(n){case 1:return"а"===r||"я"===r?2:A(w,r)?-1:3;case 2:return"а"===r||"я"===r?2:"путь"===e?0:1;case 3:
return["дитя","полудитя"].includes(e)?0:"мя"===J(e,2)?3:1;case 4:return"а"===r||"я"===r?2:"и"===r?-1:1;default:return-2}
}function se(e){return te.create(e)}function ie(e){return te.createOrNull(e)}const ue=Object.freeze({NO_DATA:-1,STEM:0,
STEM_MORE:1,ENDING_MORE:2,ENDING:3}),de={S:0,s:1,b:1,e:2,E:3},be=(e,t)=>e>>2*(13-t)&3,oe=(e,t)=>{
let n=0,f=(j[e]|j[e+1]<<8)-1;for(;n<=f;){const a=n+f>>1,r=e+2+4*a,c=(j[r]|j[r+1]<<8|j[r+2]<<16|j[r+3]<<24)>>>0
;if(c<t)n=a+1;else{if(!(c>t))return!0;f=a-1}}return!1};function he(){const e=new Map;let t=null
;const n=e=>k(j,5195,e)||null!==t&&t.has(e),a=(e,t,n)=>4294967296*((511&e)<<8|255&t)+n,r=e=>e.lower().indexOf("ё")+1&255,c=t=>{
const n=t._hash,f=r(t),c=511&t._flags,s=e.get(a(c,f,n));return void 0!==s?s:e.get(a(31&c,f,n))};return{put(n,f){
const c="number"==typeof f?f:(e=>{const t=e.split("-");let n=0;for(let e=0;e<2;e++){const f=0===e?7:6,a=t[e]
;if("string"!=typeof a||a.length!==f)throw new Error("Bad settings format.");for(let t=0;t<f;t++){const f=de[a[t]]
;if(void 0===f)throw new Error("Bad settings format.");n|=f<<2*(12-7*e-t)}}return n})(f)
;if(c<0||c>67108863||c!==(0|c))throw new Error("Bad settings format.");const s=te.create(n)
;e.set(a(511&s._flags,r(s),s._hash),c),null===t&&(t=new Set),t.add(s._hash)},hasStressedEndingSingular(e,t){
if(n(e._hash)){const n=f(t);if(n>=1&&n<=7){const t=c(e);if(void 0!==t)return be(t,n);if(2===ne(e)){
if(oe(3795,e._hash))return 3*(236>>n&1);if(oe(4505,e._hash))return 3*(252>>n&1)}}}return-1},
hasStressedEndingPlural(e,t){if(n(e._hash)){const n=f(t);if(n>=1&&n<=6){const t=c(e);if(void 0!==t)return be(t,n+7)
;if(2===ne(e)&&(oe(3795,e._hash)||e.isAnimate()&&oe(4505,e._hash)))return 3}}return-1}}}function le(e){
const t=1&e.lower().includes("ё");return 4294967296*((65535&e._flags)<<1|t)+e._hash}function Ee(e,t,n){
this.preposition=e,this.word=t,this.attributes=n}const Se=Object.freeze({CONTAINER:1,LOCATION:2,STRUCTURE:4,SURFACE:8,
WAY:16,OBJECT_WITH_FUNCTIONAL_SURFACE:32,SUBSTANCE:64,RESOURCE:128,CONDITION:256,EXPOSURE:$(9),MOTION:$(10),EVENT:$(11),
WITH_ADJECTIVE:$(12),WITHOUT_ADJECTIVE:$(13)}),ge=Object.freeze({V:1,VO:2,NA:3});function pe(e){return 1+(7&e)}
const We=m("гжкхчшщ"),Ae=m("влмнстх"),me=m("клрс"),_e=m("бвклмнрстх"),we=67,Oe=new Set(["бубен","бугор","ветер","вошь","вымысел","горшок","деготь","дёготь","дятел","домысел","замысел","кашель","коготь","лапоть","лоб","локоть","ломоть","молебен","мох","ноготь","овен","пепел","пес","пёс","петушок","помысел","порошок","промысел","псалом","пушок","ров","рожь","рот","сон","стебель","стишок","угол","умысел","хребет","церковь","шов","ковер","овес","костер"].map(z)),Ce=new U
;Oe.forEach(e=>Ce.addInteger(e));function Ne(e,t){const n=Y(t);if(A(512|_,n)){if(A(_,K(t,2))){const n=H(e,2)
;return t.endsWith("ий")&&y(H(t,2),81)?n+F("ь",n):n}if("й"!==n)return X(e)}return e}
const Ie=["ясень","бюллетень","олень","тюлень","гордень","пельмень","ячмень"];function xe(e,t,n){
const f=e.text(),a=Y(t),r=W(a);let c;return void 0===n&&(n=-1),(9748|_|1<<28)&r&&((512|_)&r?c=function(e,t,n){
const f=K(t,2);return"ь"===f||"о"===n&&A(Ae,f)?X(e):Ne(e,t)}(f,t,a):"к"===a?c=function(e,t,n){
return e.length>=4&&Z(t,["рёк","нёк","лёк"])&&(-1===n||n>=2)?H(e,2)+"ьк":t.endsWith("ёк")&&A(_,K(t,3))?H(e,2)+"йк":void 0
}(f,t,n):"ь"===a?c=function(e,t,n){
return Oe.has(e._hash)||y(n,120)?H(t,3)+K(t,2):n.endsWith("ень")&&2===ne(e)&&!Z(n,Ie)?H(t,3)+"н":X(t)
}(e,f,t):(["лёд","лед","лён"].includes(t)||"лев"===t&&e.isAnimate())&&(c=H(f,2)+F("ь",K(f,2))+Y(f))),
c||(c=function(e,t,n){
return 0!==(me&n)&&y(t,120)&&!["новосел","новосёл"].includes(t)||0!==(_e&n)&&(Ce.hasInteger(e._hash)&&Oe.has(e._hash)||e.isAnimate()&&t.endsWith("посол"))
}(e,t,r)?H(f,2)+Y(f):f),c}function Te(e,t){const n=X(e),f=X(t.lower());if("а"===Y(f))return n
;if(Z(f,["зне","жне","гре","спе","мудре"])||J(X(f),3).split("").every(e=>A(O,e))||t.isAName())return n
;if("ле"===J(f,2)){const e=K(f,3);return A(_,e)||"л"===e?X(n)+"ь":n}
return A(_,Y(f))&&"и"!==Y(f)?A(_,Y(X(f)))?H(e,2)+"й":Z(t.lower(),["месяц"])?n:H(e,2):n}const ye=["ушок"];function Me(e){
return!!(Z(e,["чек","шек"])&&e.length>=6)||(!!y(e,191)||!(!e.endsWith("ок")||e.length<4)&&(!!Z(e,ye)||!y(e,273,!0)&&(!y(e,215)&&(!A(_,K(e,3))&&(A(_,K(e,4))||Z(H(e,2),["ст","рт"]))))))
}function je(e,t,n){switch(e){case 3:return[n(G(t),!0)];case 2:return[n(G(t),!0),n(t,!1)];case 1:
return[n(t,!1),n(G(t),!0)];default:return[n(t,!1)]}}const Ue=1,ke=4,Pe={дочь:"дочерь",мать:"матерь"};function ve(e,t,n){
const f=t.text(),a=t.lower();if(![Ue,ke].includes(n)&&Object.keys(Pe).includes(a)){return ve(e,fe(t,Pe[a]),n)}
let r=xe(t,a);if(function(e){return e.endsWith("полночь")||e.startsWith("пол")&&A(De,Y(e))&&N(e)>=2
}(a)&&(r="полу"+r.substring(3)),"мя"===J(a,2))switch(n){case Ue:case ke:return f;case 2:case 3:case 6:case 7:
return r+"ени";case 5:return r+"енем"}else switch(n){case Ue:case ke:return f;case 2:case 3:case 6:case 7:return r+"и"
;case 5:return Z(a,["вошь","рожь","церковь"])?f+"ю":r+"ью"}}const De=m("иы");function Re(e,t,n){
const f=t.text(),a=t.lower();if(a.endsWith("путь"))return 5===n?X(f)+"ём":ve(e,t,n);if(!a.endsWith("дитя"))return f
;switch(n){case Ue:case ke:return f;case 2:case 3:case 6:case 7:return f+"ти";case 5:return[f+"тей",f+"тею"]}}
function ze(e,t,n){
const f=t.text(),a=t.lower(),r=xe(t,a),c=V(r),s=X(f),i=X(a),u=()=>"я"===Y(a),d=()=>a.endsWith("ая")&&!(2===N(a)||A(_,Y(c))),b=()=>a.endsWith("яя")&&!(2===N(a)||A(_,Y(c))),o=["жая","шая"],h=t.isASurname()&&!y(a,3636,!0)&&(1===ne(t)||4===ne(t))&&(a.endsWith("ова")||a.endsWith("ева")||a.endsWith("ёва")||a.endsWith("на")),l=(t.isAName()||y(a,3671,!0))&&a.endsWith("ая")&&!Z(a,o)
;switch(n){case Ue:return f;case 2:
return l?s+"и":b()||Z(a,o)?r+"ей":d()?r+"ой":h?s+"ой":a.endsWith("ничья")?s+"ей":u()||A(We,Y(c))?s+"и":s+"ы";case 3:
return l?s+"е":b()||Z(a,o)?r+"ей":d()?r+"ой":h?s+"ой":t.isAName()&&y(a,ee,!0)?s+"е":"ия"===J(a,2)?s+"и":a.endsWith("ничья")?s+"ей":s+"е"
;case ke:return l?s+"ю":d()?r+"ую":b()?r+"юю":u()?s+"ю":s+"у";case 5:
return l?s+"ей":t.isAName()&&y(a,ee,!0)?s+"ёй":b()||Z(a,o)?r+"ею":d()?[r+"ой",r+"ою"]:u()||Q("жшчщц",Y(c))&&e.sd.hasStressedEndingSingular(t,n)<=0?"и"===Y(i)?s+"ей":[s+"ей",s+"ею"]:[s+"ой",s+"ою"]
;case 6:case 7:
return l?s+"е":b()||Z(a,o)?r+"ей":d()?r+"ой":h?s+"ой":t.isAName()&&y(a,ee,!0)?s+"е":"ия"===J(a,2)?s+"и":a.endsWith("ничья")?s+"ей":s+"е"
}}function Ve(e){return e.filter((t,n)=>e.indexOf(t)===n)}function Le(e){
const t=5707,n=e/4294967296|0,f=(4294967295&e)>>>0;let a=0,r=(j[t]|j[5708]<<8)-1;for(;a<=r;){
const e=a+r>>1,t=5709+12*e,c=j[t]|j[t+1]<<8;if(c<n)a=e+1;else if(c>n)r=e-1;else{
const n=(j[t+2]|j[t+3]<<8|j[t+4]<<16|j[t+5]<<24)>>>0;if(n<f)a=e+1;else{if(!(n>f)){
const e=j[t+6]|j[t+7]<<8|j[t+8]<<16,n=j[t+9]|j[t+10]<<8|j[t+11]<<16;return n?[e,n]:[e]}r=e-1}}}}function Fe(e,t){
return"ый"===J(t,2)||(t.endsWith("кривой")||y(t,417))&&N(t)>=2}function Be(e,t,n){
const f=t.text(),a=t.lower(),r=Y(a),c=e.sd.hasStressedEndingSingular(t,n);let s=xe(t,a,c),i=X(f);const u=He(a)
;u&&(s="полу"+s.substring(3),i="полу"+i.substring(3));let d=V(s)
;const b=u&&a.endsWith("я")||Xe(a),o=y(a,379),h=()=>y(a,388)?X(i)+F("ь",Y(i)):i,l=t.isASurname()&&2===ne(t)&&(a.endsWith("ок")||a.endsWith("ек"))&&!a.endsWith("енок")&&!a.endsWith("ёнок")&&!a.endsWith("инок"),E=t.isAName()&&"павел"===a,S=X(X(f))+Y(f),g=Q("чщ",Y(d)),p=()=>!t.isAnimate()&&k(j,3072,t._hash)&&y(a,2267,!0)
;function W(e){
return p()?("й"===r?e.push(X(f)+F("ю",Y(f))):"ь"===r?a.endsWith("ень")||a.endsWith("оть")?e.push(f.slice(0,-3)+f.slice(-2,-1)+F("ю",Y(f))):e.push(X(f)+F("ю",Y(f))):e=e.concat(je(c,s,e=>e+F("у",Y(e)))),
e):e}switch(n){case Ue:return f;case 2:if(E)return S+"а";switch(r){case"и":case"ы":if(u)return qe(e,t,n,a);break
;case"й":case"е":if(o&&t.isASurname()||Fe(0,a)||y(a,0))return s+"ого";if(y(a,67)||a.endsWith("ее"))return s+"его"
;case"ё":case"я":case"ь":if(o){return W([h()+"я"])}if(b&&!g)return W([s+"я"]);break;case"ц":{let e=[Te(f,t)+"ца"]
;return p()&&e.push(Te(f,t)+"цу"),e}case"к":if(l)return f+"а";if(Me(a)){let e=[X(i)+"ка"];return p()&&e.push(X(i)+"ку"),
e}break;case"о":if(Z(a,["шко"])&&2===ne(t))return i+"и"}let A
;return A=t.isASurname()||-1===d.indexOf("ё")?[s+"а"]:je(c,s,e=>e+"а"),W(A);case 3:if(E)return S+"у";switch(r){case"и":
case"ы":if(u)return qe(e,t,n,a);break;case"й":case"е":if(o&&t.isASurname()||Fe(0,a)||y(a,0))return s+"ому"
;if(y(a,67)||a.endsWith("ее"))return s+"ему";case"ё":case"я":case"ь":if(o)return h()+"ю";if(b&&!g)return s+"ю";break
;case"ц":return Te(f,t)+"цу";case"к":if(l)return f+"у";if(Me(a))return X(i)+"ку"}
return t.isASurname()||-1===d.indexOf("ё")?s+"у":je(c,s,e=>e+"у");case ke:
return l?f+"а":E?S+"а":3===ne(t)||Q("иы",r)&&u?f:t.isAnimate()?Be(e,t,2):f;case 5:if(E)return S+"ом";switch(r){case"и":
case"ы":if(u)return qe(e,t,n,a);break;case"й":case"е":case"ё":case"я":case"ь":
if(o&&t.isASurname()||y(a,29))return y(a,539)?s+"ым":s+"им"
;if(Fe(0,a))return"и"===K(a,2)||a.endsWith("хой")?s+"им":s+"ым";if(y(a,53))return s+"ым";if(y(a,67))return s+"им"
;if(o)return h()+"ем";if(a.endsWith("це"))return f+"м";break;case"ц":return je(c,f,(e,n)=>n?Te(e,t)+"цом":Te(e,t)+"цем")
;case"к":if(l)return f+"ом";if(Me(a))return X(i)+"ком";break;case"н":case"в":if(t.isASurname()&&y(a,580))return f+"ым"}
return b||Q("жшчщ",Y(d))?(t.isAName()||t.isAPatronymic())&&a.endsWith("ч")&&!a.endsWith("вич")?s+"ом":je(c,s,(e,t)=>t?e+"ом":e+"ем"):t.isASurname()||-1===d.indexOf("ё")?s+"ом":je(c,s,e=>e+"ом")
;case 7:if("полпути"===a)return f;const m=Le(le(t));if(m){return Ve(m.map(e=>pe(e))).map(n=>Je(e,t,n))}case 6:
if(E)return S+"е";switch(r){case"и":if("полпути"===a)return f;case"ы":if(u)return qe(e,t,n,a);break;case"й":case"е":
case"ё":case"я":case"ь":if(o&&t.isASurname()||Fe(0,a)||y(a,0))return s+"ом";if(y(a,67)||a.endsWith("ее"))return s+"ем"
;if(Z(a,["воробей"])){const e=X(i);return e+F("ье",Y(e))}if(a.endsWith("ье")&&(y(G(a),2211,!0)||y(G(a),1763)))break
;if(y(a,530))return i+"и";if("й"===r||"иё"===J(a,2))return h()+"е";break;case"ц":return Te(f,t)+"це";case"к":
if(l)return f+"е";if(Me(a))return X(i)+"ке"}return t.isASurname()||-1===d.indexOf("ё")?s+"е":je(c,s,e=>e+"е")}}
function qe(e,t,n,f){const a=()=>"полминуты"!==f?"полу"+t.text().substring(3):t.text();if("полпути"===f){
return Re(e,fe(t,X(a())+"ь"),n)}if(f.endsWith("зни")||f.endsWith("сти")){return ve(e,fe(t,X(a())+"ь"),n)}
return ze(e,fe(t,X(a())+("ни"===J(f,2)?"я":"а")),n)}const Ge=m("аиыья");function He(e){
if(e.startsWith("пол")&&A(Ge,Y(e))&&"л"!==e[3]&&N(e)>=2){let t=e.substring(3),n=function(e,t){
for(let n=0;n<e.length;n++)if(t(e.charCodeAt(n)))return n;return-1}(t,e=>e>=u&&e<u+32||e===b);return n>=0&&A(w,t[n])}
return!1}function Je(e,t,n){if(2===n){const e=t.text(),n=t.lower();let f=xe(t,n),a=X(e)
;const r=He(n)&&n.endsWith("я")||Xe(n);return"й"===Y(n)?G(a)+"ю":r?G(f)+"ю":Me(n)?G(X(a))+"ку":G(f)+"у"}
if(1===n)return Be(e,t,6)}function Xe(e){return"ь"===Y(e)&&!e.endsWith("господь")||Q("её",Y(e))&&!Z(e,["це","же"])}
const Ye={[s]:{all:{болгарин:["болгары"],господин:["господа"],дядя:["дяди","дядья"],зуб:["зубы","зубья"],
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
"член-корреспондент":["член-корреспонденты","члены-корреспонденты"],цыган:["цыгане","цыганы"]}},[c]:{all:{
гроздь:["грозди","гроздья"],курица:["курицы","куры"],стая:["стаи"],щека:["щёки"],береста:["берёсты"],верста:["вёрсты"],
десна:["дёсны"],жена:["жёны"],звезда:["звёзды"],кинозвезда:["кинозвёзды"],медсестра:["медсёстры"],метла:["мётлы"],
пчела:["пчёлы"],сестра:["сёстры"],слеза:["слёзы"]}},[i]:{all:{брюхо:["брюхи"],колено:["колена","колени","коленья"],
древо:["древа","древеса"],ухо:["уши"],око:["очи"],дно:["донья"],чудо:["чудеса","чуда"],небо:["небеса"],
бревно:["брёвна"],ведро:["вёдра"],веретено:["веретёна"],весло:["вёсла"],гнездо:["гнёзда"],зерно:["зёрна"],
знамя:["знамёна"],колесо:["колёса"],облачко:["облачка"],озеро:["озёра"],полсотни:["полусотни"],ребро:["рёбра"],
ремесло:["ремёсла"],седло:["сёдла"],село:["сёла"]}}},Ke=new U
;for(const e of Object.values(Ye))for(const t of Object.values(e))for(const e of Object.keys(t))Ke.addInteger(z(e))
;const Qe=new Set(["берег","бок","борт","век","вес","веер","вексель","вечер","глаз","голос","город","директор","доктор","дом","детдом","егерь","жемчуг","катер","колокол","концлагерь","корм","короб","кузов","купол","кучер","лес","луг","мастер","номер","пояс","провод","рог","сахар","снег","сорт","стог","счет","счёт","спецсчет","спецсчёт","субсчет","субсчёт","терем","том","холод","хутор","цвет","череп"]),Ze=new Set(["адрес","договор","буфер","ворох","инспектор","инструктор","корпус","крейсер","орден","ордер","прожектор","пропуск","род","свитер","сектор","сервер","тенор","тон","трактор","тормоз","ветер","верх","китель","мех","хлеб","юнкер","ястреб"]),$e=new Set(["бункер","вымпел","год","лекарь","образ","омут","писарь","пудель","токарь","тополь","шторм","штуцер"])
;function et(e){return"барин"===e}const tt=Ue;function nt(e,t,n,f,a){
const r=()=>1===f.replace(/[^её]/g,"").length?a(((e,t)=>{
const n=Math.max(t.lastIndexOf("е"),t.lastIndexOf("ё")),f=F("ё",e.substring(n,n+1))
;return e.substring(0,n)+f+e.substring(n+1)})(n,f)):a(n);switch(e.sd.hasStressedEndingPlural(t,tt)){case 1:
return[r(),a(G(n))];case 2:return[a(G(n)),r()];case 3:return[a(G(n))];case 0:return[r()];default:return[a(n)]}}
function ft(e,t,n,f,a,r,c,s){const i=[],u=()=>(r.endsWith("евич")||r.endsWith("евна"))&&r.indexOf("ье")>=0;function d(){
const e=s,t=V(e).indexOf("ье"),n=F("и",e.substring(t,t+1));return e.substring(0,t)+n+e.substring(t+1)}
return A(We,Y(a))||Q("яйь",Y(r))||Z(r,["сосед"])?u()?(i.push(d()+"и"),
i.push(s+"и")):i.push(...je(c,s,e=>e+"и")):"ц"===Y(r)?i.push(Te(n,t)+"цы"):u()?(i.push(d()+"ы"),
i.push(s+"ы")):i.push(...je(c,s,e=>e+"ы")),i}function at(e,t){
const n=t.text(),f=t.lower(),a=e.sd.hasStressedEndingPlural(t,tt),r=xe(t,f,a),c=V(r)
;if(f.endsWith("яя"))return[H(n,2)+"ие"];const s=("й"===Y(f)||A(_,Y(f)))&&A(_,Y(X(f)))?X(n):r,i=function(e,t){
if(!Ke.hasInteger(e._hash))return;const n=ne(e),f=e.isAnimate(),a=Ye[n];if(!a)return;const r=a.animateOnly
;if(f&&r&&r.hasOwnProperty(t))return r[t].slice();const c=a.all;return c&&c.hasOwnProperty(t)?c[t].slice():void 0}(t,f)
;if(i)return i;const u=ne(t),d=t.getDeclension()
;return-1===d?[n]:0===d?"путь"===f?["пути"]:f.endsWith("дитя")?[H(n,3)+"ети"]:[n]:1===d?function(e,t,n,f,a,r,c,s,i){
const u=[],d="ь"===Y(r)?a:"к"===Y(r)?X(a)+"чь":"г"===Y(r)?X(a)+"зь":"й"===Y(f)?X(n):Z(f,["рь","ль"])?a:a+"ь"
;if(y(f,1298,!0))return u.push(d+"я"),Ve(u);if(2===i){const i=function(e){
return"сын"===e?"сын":"человек"===e?"человек":null}(f);if("сын"===i)return u.push("сыновья"),
u.push(...ft(0,t,n,0,r,f,c,s)),Ve(u);if("человек"===i)return u.push("люди"),u.push(...ft(0,t,n,0,r,f,c,s)),Ve(u)
;if(function(e,t){return!!y(e,1453,!0)||!("соболь"!==e||!t.isAnimate())}(f,t))return u.push(...ft(0,t,n,0,r,f,c,s)),
u.push(d+"я"),Ve(u);if(function(e){return y(e,1502,!0)}(f))return u.push(d+"я"),Ve(u);const b=function(e){
return Qe.has(e)?1:Ze.has(e)?3:$e.has(e)?4:0}(f),o=function(e,t){const n=t.isAnimate();return!n&&y(e,1378)||n&&y(e,1439)
}(f,t)
;return 0!==b||o?(4===b&&u.push(...ft(0,t,n,0,r,f,c,s)),Xe(f)?u.push(...nt(e,t,a,r,e=>e+"я")):c>0?u.push(G(a)+"а"):u.push(a+"а"),
3===b&&u.push(...ft(0,t,n,0,r,f,c,s)),
Ve(u)):t.isAnimate()&&(f.endsWith("анин")||f.endsWith("янин"))&&!t.isAName()||function(e){return"боярин"===e
}(f)||et(f)?(u.push(H(n,2)+"е"),et(f)&&u.push(H(n,2)+"ы"),Ve(u)):function(e){return"цыган"===e}(f)?(u.push(n+"е"),
Ve(u)):function(e){return"щенок"===e}(f)?(u.push(H(n,2)+"ки"),u.push(H(n,2)+"ята"),Ve(u)):function(e){
return!(!e.endsWith("ребёнок")&&!e.endsWith("ребенок")||e.endsWith("жеребёнок")||e.endsWith("жеребенок")||e.endsWith("ястребёнок")||e.endsWith("ястребенок"))
}(f)?(u.push(H(n,7)+"дети"),Ve(u)):function(e,t){return(e.endsWith("ёнок")||e.endsWith("енок"))&&t.isAnimate()
}(f,t)?(u.push(H(n,4)+"ята"),Ve(u)):f.endsWith("ёночек")&&t.isAnimate()?(u.push(H(n,6)+"ятки"),Ve(u)):function(e,t){
return e.endsWith("онок")&&Q("жшч",K(e,5))&&t.isAnimate()}(f,t)?(u.push(H(n,4)+"ата"),Ve(u)):Me(f)?(u.push(H(n,2)+"ки"),
Ve(u)):y(f,we)?(y(H(f,2),81)?u.push(H(n,2)+"ьи"):u.push(X(n)+"е"),
Ve(u)):Fe(0,f)?(f.endsWith("ый")||f.endsWith("ий")?u.push(X(n)+"е"):f.endsWith("ой")&&!Z(f,["хой","ской"])?u.push(H(n,2)+"ые"):u.push(H(n,2)+"ие"),
Ve(u)):f.endsWith("его")?(u.push(H(n,3)+"ие"),Ve(u)):function(e){return y(e,1722,!0)}(f)?(u.push(H(n,2)+"ьи"),
Ve(u)):(u.push(...ft(0,t,n,0,r,f,c,s)),Ve(u))}if(3===i){if(function(e){
return Z(e,["ко","чо"])&&!Z(e,["войско","облако"])}(f))return u.push(X(n)+"и"),Ve(u);if(function(e){
return e.endsWith("имое")}(f))return u.push(a+"ые"),Ve(u);if(function(e){return e.endsWith("ее")
}(f))return u.push(a+"ие"),Ve(u);if(f.endsWith("ое"))return!function(e){return Z(e,["г","к","ж","ш","х"])
}(r)?u.push(a+"ые"):u.push(a+"ие"),Ve(u);if(function(e){return Z(e,["ие","иё"])}(f))return u.push(H(n,2)+"ия"),Ve(u)
;if(function(e){return Z(e,["ье","ьё"])}(f)){const e=H(n,2);return"е"!==Y(f)||function(e){return y(e,1552,!0)
}(f)||u.push(e+"ия"),u.push(e+"ья"),Ve(u)}return function(e){return y(e,1532)}(f)?(u.push(a+"ья"),Ve(u)):function(e){
return Z(e,["ле","ре"])}(f)?(u.push(a+"я"),Ve(u)):function(e,t){return e.endsWith("судно")&&t.isATransport()
}(f,t)?(u.push(H(n,2)+"а"),Ve(u)):(u.push(...nt(e,t,a,r,e=>e+"а")),function(e){return e.endsWith("щупальце")
}(f)&&u.push(...ft(0,t,n,0,r,f,c,s)),Ve(u))}return u.push(a+"и"),Ve(u)
}(e,t,n,f,r,c,a,s,u):2===d?function(e,t,n,f,a,r,c,s){const i=[];if(function(e){return"заря"===e
}(f))return i.push("зори"),Ve(i);if(function(e){return e.endsWith("ая")&&!e.endsWith("свая")
}(f))return Q("жхчшщ",Y(r))||Z(r,["вк","гк","ск","цк","ньк"])?i.push(a+"ие"):i.push(a+"ые"),Ve(i)
;return i.push(...ft(0,t,n,0,r,f,c,s)),Ve(i)}(0,t,n,f,r,c,a,s):3===d?function(e,t,n,f,a,r,c,s,i){const u=[]
;if("мя"===J(f,2))return u.push(a+"ена"),Ve(u);if(Object.keys(Pe).includes(f))return u.push(X(Pe[f])+"и"),Ve(u)
;if(1===i)return u.push(s+"и"),Ve(u);"и"===Y(s)?u.push(s+"я"):u.push(s+"а");return Ve(u)}(0,0,0,f,r,0,0,s,u):[n]}
const rt=["беготни","болтовни","будни","вожжи","возни","доли","лапши","левши","люди","марли","моря","мощи","ноздри","пени","пятерни","распри","родни","сакли","сени","ступни","судьи","фигни","чукчи"],ct=new Set(["бега","беглецы","близнецы","бойцы","бока","борта","борцы","бруствера","брюшки","веера","века","венцы","верха","веса","весы","вечера","вороха","глупцы","года","гонцы","дворцы","дельцы","детдома","детдомы","дома","жеребцы","жильцы","жрецы","затишки","зубцы","излишки","истцы","катера","концы","корма","кузнецы","купола","купцы","лишки","луга","мертвецы","меха","мудрецы","облака","образа","образцы","огурцы","округа","омута","ордена","ордера","отцы","очки","певцы","песцы","пловцы","подлецы","продавцы","птенцы","резцы","рога","рода","рубцы","самцы","свинцы","сорта","соуса","спецы","стога","столбцы","стрельцы","творцы","тельцы","тенора","терема","тома","тона","торцы","хлеба","штришки","юнцы"]),st=new Set(["авары","аланы","аршины","баклажаны","буквы","гольфы","граммы","гусары","дела","кадеты","килограммы","омы","помидоры","рентгены","ботинки","человеки","чулки","шорты"]),it=new Set(["гектары","рельсы"]),ut=new Set(["абазины","авы","аввы","бедняги","бедолаги","болгары","бродяги","брызги","брюки","брюхи","будды","бусы","валенки","веки","вельможи","верзилы","вилы","владыки","воеводы","волосы","вояки","главы","грузины","задворки","задиры","железы","жилы","зануды","зеваки","именины","калеки","кальсоны","каникулы","колготки","коллеги","крохи","курицы","куры","ладоши","ламы","лыки","макароны","мужчины","нападки","нары","непоседы","носилки","ножны","папы","папаши","таты","падлы","партизаны","погоны","поминки","посиделки","похороны","предтечи","работяги","разы","ребятки","румыны","самоубийцы","санки","убийцы","сапоги","сатаны","сироты","сливки","слуги","солдаты","старосты","сумерки","сутки","татары","телеса","хитрюги","четвереньки","шляпы","шмотки","яблоки","дядьки","дяденьки","зайки","кроссовки","малютки","малолетки","попки","турки","узы","хлопоты","шахматы"])
;function dt(e){return rt.includes(e)}
const bt=[["х","ых","их"],["м","ым","им"],["х","ых","их"],["ми","ыми","ими"],["х","ых","их"]],ot={2:0,3:1,4:2,5:3,6:4,
7:4},ht=[["ям","ам"],["ями","ами"],["ях","ах"]],lt={3:0,5:1,6:2,7:2
},Et=["жки","шки","чки","ножны"],St=["кн","кл","дк","нк","пк","зк","рк","тк","вк","лк","мк"],gt=["сестры","сёстры","серьги"],pt=["льц","сьм","деньг","ьк","йк","дьб","рьм"],Wt=["зять","деверь"],At=m("иы")
;function mt(e,t,n,f){const a=V(f),r=Y(a),c=W(r);if(n===Ue||4===n&&!t.isAnimate())return f;if(At&c)if(2===n||4===n){
if(a.endsWith("овичи")||a.endsWith("евичи"))return X(f)+"ей"
;if((a.endsWith("вны")||a.endsWith("полусотни"))&&"овны"!==a)return H(f,2)+"ен";if("княжны"===a)return H(f,2)+"он"
}else if(5===n){if((a.endsWith("дети")||a.endsWith("люди"))&&!a.endsWith("нелюди"))return X(f)+"ьми"
;if(a.endsWith("вери")||a.endsWith("дочери"))return[X(f)+"ями",X(f)+"ьми"]}
const s=ne(t),i=a.endsWith("цы")?X(f):Ne(f,a),b=a.endsWith("ы")&&y(a.slice(0,-1),580)&&(t.isASurname()||4===s)&&!y(a,630),o=bt[ot[n]]
;if(b||a.endsWith("ничьи"))return f+o[0];if(a.endsWith("ые"))return H(f,2)+o[1]
;if(a.endsWith("ие")||a.endsWith("ьи")&&y(H(a,2),81))return i+o[2];if(n>2&&4!==n){const r=ht[lt[n]]
;return y(a,591)?X(f)+r[0]:e.sd.hasStressedEndingPlural(t,n)>0?G(i)+r[1]:i+r[1]}{const c=t.getDeclension(),b=()=>{
const r=V(i);if(Z(r,St)&&!a.endsWith("сумерки")||"зл"===r||Z(a,Et)&&e.sd.hasStressedEndingPlural(t,n)>0){const e=Y(i)
;return X(i)+F("о",e)+e}if(y(a,1243)&&!a.endsWith("недра")||Z(a,Et)){const e=K(f,2);return H(f,2)+F("е",e)+e}
if(Z(a,gt)){const e=K(f,2);return("ь"===K(a,3)?G(H(f,3)):G(H(f,2)))+F("ё",e)+e}if(Z(r,pt)){const e=Y(i)
;return H(i,2)+F("е",e)+e}return a.endsWith("сла")||a.endsWith("слы")?X(i)+"ел":i};if([3,0].includes(c)){
if(a.endsWith("и"))return X(f)+"ей";if(function(e){return"гроздья"===e}(a))return X(f)+"ев"}const o=K(a,3);if(1!==s){
if(function(e){return y(e,741,!0)||ct.has(e)}(a))return X(f)+"ов";if(function(e){return st.has(e)
}(a)&&!t.isAName())return[b(),X(f)+"ов"];if(function(e){return it.has(e)}(a))return[X(f)+"ов",b()]
;if(4===s&&!dt(a)&&!Q("жшч",o)||function(e){return y(e,630,!0)||ut.has(e)
}(a)||t.isAName()&&2===s&&t.lower().endsWith("а")||"барин"===t.lower())return b();switch(r){case"и":case"я":
if(y(a,994)||"щи"===a||dt(a)||t.lower().endsWith("ь")&&!Z(t.lower(),Wt)){return("ь"===Y(X(a))?H(f,2):X(f))+"ей"}
if("и"===r)return function(e){return e.endsWith("ульи")
}(a)?X(f)+"ев":a.endsWith("ьи")?2===s?X(f)+"ёв":H(f,2)+"ей":function(e){
return["ча","кле","холу","ху"].includes(e.slice(0,-1))}(a)?X(f)+"ёв":a.endsWith("ищи")?b():function(e){
return e.endsWith("мессии")
}(a)?X(f)+"й":A(_,K(a,2))?X(f)+"ев":!y(a,1199)||2===s&&!y(G(a),1146)||y(t.lower(),1228)?X(f)+"ов":b()
;if(y(a,1040))return X(f)+"ев";if(function(e){return Z(e,["зятья","кумовья","деверья","края","острия"])
}(a))return X(f)+"ёв";if(function(e){return Z(e,["ья","ия"])
}(a))return 2===s||"ружья"===a||"фоторужья"===a?H(f,2)+"ей":H(f,2)+"ий";break;case"а":const e=function(e){
return e.endsWith("семена")?"семена":e.endsWith("стремена")?"стремена":null}(a);return e?H(f,3)+"ян":function(e){
return!e.endsWith("мена")||e.endsWith("семена")||e.endsWith("стремена")?null:"мена"
}(a)?H(f,3)+"ён":t.lower().endsWith("яйцо")?F("яиц",X(f)):a.endsWith("нца")?[b(),X(f)+"ев"]:y(a,741)?X(f)+"ов":b()
;case"ы":return function(e){
return e.endsWith("ницы")||e.endsWith("лицы")||e.endsWith("пицы")||e.endsWith("бицы")?e.slice(-3):null
}(a)?X(f):a.endsWith("цы")?X(f)+"ев":X(f)+"ов";default:if(function(e){return e.endsWith("не")}(a))return b()}}
if(function(e){return e.endsWith("йки")}(a))return H(f,3)+"ек";if(a.endsWith("ки")){if("ь"===o){const e=Y(X(f))
;return H(f,3)+F("е",e)+e}if(Q("жшч",o))return b();if(A(O,o))return H(f,2)+"ок"}if(dt(a))return X(f)+"ей"
;if(function(e){return Z(e,["аи","ои","еи","эи","уи"])}(a))return X(f)+"й";if(function(e){return"свечи"===e
}(a))return[X(f),X(f)+"ей"];if(function(e){return"пригоршни"===e}(a))return[X(f)+"ей",H(f,2)+"ен"];if(function(e){
return"тихони"===e}(a))return[H(f,2)+"нь",X(f)+"ей"];if(function(e){return Z(e,["ьи","ии"])
}(a))return e.sd.hasStressedEndingSingular(t,n)>0?H(f,2)+"ей":H(f,2)+"ий";if(function(e){
return e.endsWith("ни")&&A(O,K(e,3))}(a))return function(e){return["барышни","боярышни","деревни"].includes(e)
}(a)?H(f,2)+"ень":function(e){return e.endsWith("кухни")}(a)?H(f,2)+"онь":function(e){return"сотни"===e
}(a)?[H(f,2),H(f,2)+"ен"]:H(f,2)+"ен";if(V(i).endsWith("ийк"))return H(i,2)+"ек";if(i.length===a.length-1&&y(a,591)){
const e=K(i,2).charCodeAt(0);if(e!==u+9&&e!==u+28&&e!==d+9&&e!==d+28||t.isAnimate())return y(a,557)?X(i)+"ель":i+"ь";{
const e=Y(i);return H(i,2)+F("е",e)+e}}return b()}}class _t{sd=function(){let e;const t=he();function n(n,f){
const a=f.split(",");for(let f of a)e.text=f,t.put(e,n)}return e={pluraleTantum:!0},n("SSSSSSS-SSSSSS","ножны"),e={
gender:r.MASCULINE
},n("SSSSSSS-SSSSSS","брёх,дёрн,идиш,имидж,мед,упрёк"),n("SSSSSSS-EEEEEE","адрес,век,вечер,город,детдом,поезд,спецсчёт,субсчёт"),
n("SSSSSSE-EEEEEE","берег,бок,вес,лес,снег,дом,катер,счёт,мёд"),n("SSSSSSS-bbbbbb","вексель,ветер"),
n("SSSSSSE-ESEEEE","глаз"),n("SSSSSSE-bEEbEE","год"),n("SSSSSSb-bbbbbb","цех"),n("SbbSbbb-bbbbbb","грош,шприц"),
n("SssSsss-ssssss","кишмиш,кряж,слеш,слэш"),n("SEESeEE-EEEEEE","стеллаж"),n("SeeSeee-eeeeee","шиномонтаж"),e={
gender:r.MASCULINE,animate:!0},n("Sssssss-ssssss","паныч"),n("SSSSSSS-SSSSSS","балансёр,шофёр"),e={gender:r.NEUTER},
n("EEEEEEE-SsESEE","плечо"),
n("EEEEEEE-SSSSSS","тесло,стекло,автостекло,бронестекло,оргстекло,пеностекло,смарт-стекло,спецстекло,бедро,берцо,блесна,чело,стегно,стебло"),
e={gender:r.FEMININE},n("EEEbEEE-SSESEE","щека"),n("EEEEEEE-SSESEE","слеза"),n("EEEEEEE-SESSSS","семья,макросемья"),
n("EEEEEEE-SEESEE","вожжа,свеча"),n("EEESEEE-SSSSSS","душа"),n("EEEEEEE-eEeeee","скамья"),
n("EEEEEEE-EEEEEE","башка,кишка,ладья,лапша,моча,пыльца,статья"),e={gender:r.FEMININE,animate:!0},
n("EEEEEEE-SESESS","свинья,овца"),e={gender:r.COMMON,animate:!0},n("EEEEEEE-SSSSSS","судья"),
n("EEEEEEE-EEEEEE","левша"),t}();decline(e,t,n){
const f=te.create(e),a=n?V(n.charAt(0))!==n.charAt(0):f.lower().charCodeAt(0)!==f.text().charCodeAt(0),r=function(e,t,n,f){
const a=wt(e,t,n,f);if(a instanceof Array)return a;return[a]}(this,f,t,n);return void 0===r[0]?r:q(a,r)}pluralize(e){
const t=te.create(e);if(t.isPluraleTantum())return[t.text()]
;return q(t.lower().charCodeAt(0)!==t.text().charCodeAt(0),at(this,t))}getLocativeForms(e){
const t=this,n=te.create(e),f=n.getDeclension();if(f>=0&&f<=3){const e=Le(le(n))
;if(e instanceof Array)return e.map(e=>new Ee(function(e){switch(1+(e>>3&7)){case ge.V:return"в";case ge.VO:return"во"
;case ge.NA:return"на"}}(e),function(e,t,n,f){switch(t){case 0:return Re(e,n,6);case 1:return Je(e,n,f);case 2:
return ze(e,n,6);case 3:return ve(e,n,6)}}(t,f,n,pe(e)),e>>6))}return[]}}function wt(e,t,n,a){const r=t.text(),c=f(n)
;if(!a&&t.isASurname()&&t.lower().includes("-"))return t.text().split("-").map(n=>{
if(""===n||y(n.toLowerCase(),3684,!0))return n;const f=wt(e,t.derive(n),c,void 0);return Array.isArray(f)?f[0]:f
}).join("-");const s=t.getDeclension();if(t.isIndeclinable())return r;if(t.isPluraleTantum())return mt(e,t,c,r)
;if(a)return mt(e,t,c,a);switch(s){case-1:return r;case 0:return Re(e,t,c);case 1:return Be(e,t,c);case 2:
return ze(e,t,c);case 3:return ve(e,t,c)}}
export{e as CASES,t as Case,_t as Engine,r as Gender,te as Lemma,Ee as LocativeForm,Se as LocativeFormAttribute,ue as Stress,se as createLemma,ie as createLemmaOrNull};
//# sourceMappingURL=RussianNouns.mjs.map
