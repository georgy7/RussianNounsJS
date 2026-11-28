/*
 * zaliznyakPrepositional.js — prepositional-case (П1) endings of Russian
 * neuter words in -ье/-ьё, extracted from the "Grammatical Dictionary" of
 * A. A. Zaliznyak (2010).
 *
 * Source data:
 *   repository: https://github.com/gramdict/zalizniak-2010.git
 *   files:      dictionary/Нарицательные/*.txt
 *
 * License of the source data: CC BY-NC 4.0
 * (Creative Commons Attribution-NonCommercial 4.0 International,
 * https://creativecommons.org/licenses/by-nc/4.0/).
 * Attribution: А. А. Зализняк, "Грамматический словарь русского языка"
 * (2010); data prepared by the gramdict project (gramdict.ru).
 *
 * NOTE: because of the NC clause this data must NOT be bundled into the
 * MIT-licensed library itself (RussianNounsJS). It lives here in the
 * test/webdemo area, where mixing licenses is acceptable, and is used as
 * the source of truth for the е/и choice in the prepositional/locative
 * case of -ье words when comparing library output against the test corpus.
 *
 * Extraction notes:
 * - Keys are normalized lemmas (lowercase, ё -> е), all ending in -ье,
 *   listed exactly as the dictionary headwords (including its variant
 *   spellings, e.g. айканье/аиканье) plus the headword variants given in
 *   [// ...] (e.g. мсьё/месье/мосье).
 * - Entries are grouped by the dictionary's declension type; the groups
 *   are merged into the flat `endings` map (O(1) lookup) at load time.
 * - Verdicts:
 *     'e'    the prepositional form ends in -е (invariant) — all 6*
 *            types, the <мс 6*a> variant, and indeclinable type-0 words
 *            (indeclinable -> the form is the lemma itself).
 *     'i'    the prepositional form ends in -и. No headword spelled -ье
 *            has type 7a in the dictionary (7a words are spelled -ие,
 *            e.g. управле́ние: (об) управлениИ); the only -ье words with
 *            a prepositional -и are за́бытье and полуза́бытье (see below).
 *     'both' both -е and -и prepositional forms are attested. Currently
 *            unused, kept for completeness.
 * - за́бытье and полуза́бытье are marked 'i': the normative prepositional
 *   form is -и ("о забыти́"), confirmed by cross-checking against several
 *   reference dictionaries, including the Lopatin-Ivanova stress
 *   dictionary ("забытьё, —я́, предл. в забыти́"). Zaliznyak's dictionary
 *   attests the -е variant as well (the pair is noted under an explicit
 *   "П. ед." marker), which is treated here as non-normative.
 * - The prepositional form used here is the first prepositional case
 *   (П1, with any preposition: о, в, на, при…; e.g. о бега́нье). The second
 *   prepositional case (П2, the locative proper, answering "where?":
 *   в лесу́, на берегу́) is NOT used: for neuter nouns the dictionary does
 *   not mark a separate П2 form, and the only case-form annotation present
 *   in the -ье entries is the explicit "П. ед." (prepositional singular)
 *   note for the за́бытье pair above.
 */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.zaliznyakPrepositional = factory();
    }
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Grouped by the dictionary's declension type.
    var groups = {
    // 6*a (373 words) — neuter -ье nouns (concrete actions/states and others);
    //       the prepositional form is invariant -е (о бега́нье, в здоро́вье).
        '6*a': {
            'агуканье': 'e', 'аиканье': 'e', 'аканье': 'e', 'атуканье': 'e', 'ауканье': 'e', 'аханье': 'e',
            'бабаханье': 'e', 'балаканье': 'e', 'барахтанье': 'e', 'баханье': 'e', 'баюканье': 'e', 'беганье': 'e',
            'безводье': 'e', 'безвременье': 'e', 'безделье': 'e', 'бездельничанье': 'e', 'безденежье': 'e', 'бездождье': 'e',
            'бездолье': 'e', 'бездорожье': 'e', 'бездумье': 'e', 'безземелье': 'e', 'безлесье': 'e', 'безлюдье': 'e',
            'безрыбье': 'e', 'бескультурье': 'e', 'беспутье': 'e', 'бессезонье': 'e', 'бесснежье': 'e', 'бестоварье': 'e',
            'бесхлебье': 'e', 'бесчестье': 'e', 'богомолье': 'e', 'бортничанье': 'e', 'бражничанье': 'e', 'брызганье': 'e',
            'бряканье': 'e', 'бульканье': 'e', 'бурканье': 'e', 'буханье': 'e', 'важничанье': 'e', 'валанданье': 'e',
            'варенье': 'e', 'веретье': 'e', 'веселье': 'e', 'взгорье': 'e', 'взморье': 'e', 'вишенье': 'e',
            'водополье': 'e', 'воркованье': 'e', 'воскресенье': 'e', 'восьмиборье': 'e', 'выданье': 'e', 'выканье': 'e',
            'высокогорье': 'e', 'вязанье': 'e', 'вяканье': 'e', 'гавканье': 'e', 'гиканье': 'e', 'глаженье': 'e',
            'глубоководье': 'e', 'гнездовье': 'e', 'говенье': 'e', 'гоготанье': 'e', 'гонянье': 'e', 'гримасничанье': 'e',
            'громыханье': 'e', 'грохотанье': 'e', 'гуканье': 'e', 'гулянье': 'e', 'даканье': 'e', 'дальноземелье': 'e',
            'двоеборье': 'e', 'двуполье': 'e', 'деликатничанье': 'e', 'дерганье': 'e', 'десятиборье': 'e', 'дзеканье': 'e',
            'дзиньканье': 'e', 'еканье': 'e', 'жалованье': 'e', 'жаренье': 'e', 'жеманничанье': 'e', 'загляденье': 'e',
            'заговенье': 'e', 'загорье': 'e', 'зазеркалье': 'e', 'зазимье': 'e', 'залесье': 'e', 'заморье': 'e',
            'заозерье': 'e', 'запечье': 'e', 'заплечье': 'e', 'заполье': 'e', 'заполярье': 'e', 'запястье': 'e',
            'заречье': 'e', 'зарубежье': 'e', 'зарядье': 'e', 'засилье': 'e', 'застолье': 'e', 'затишье': 'e',
            'захолустье': 'e', 'звяканье': 'e', 'здоровье': 'e', 'зеванье': 'e', 'зелье': 'e', 'зимовье': 'e',
            'изголовье': 'e', 'изножье': 'e', 'иканье': 'e', 'капризничанье': 'e', 'карканье': 'e', 'катанье': 'e',
            'кашлянье': 'e', 'кваканье': 'e', 'квохтанье': 'e', 'клохтанье': 'e', 'клянченье': 'e', 'коверканье': 'e',
            'кокетничанье': 'e', 'конопаченье': 'e', 'коротанье': 'e', 'косогорье': 'e', 'кочевье': 'e', 'краснолесье': 'e',
            'кривлянье': 'e', 'кровохарканье': 'e', 'крутобережье': 'e', 'кряканье': 'e', 'кряхтенье': 'e', 'кувырканье': 'e',
            'кудахтанье': 'e', 'кукареканье': 'e', 'купанье': 'e', 'курлыканье': 'e', 'кушанье': 'e', 'лазанье': 'e',
            'левобережье': 'e', 'лихолетье': 'e', 'ломанье': 'e', 'лукоморье': 'e', 'малеванье': 'e', 'маловодье': 'e',
            'малоземелье': 'e', 'малолесье': 'e', 'малолюдье': 'e', 'манерничанье': 'e', 'маранье': 'e', 'маянье': 'e',
            'межбровье': 'e', 'межгорье': 'e', 'междуглазье': 'e', 'междугорье': 'e', 'междупутье': 'e', 'междуречье': 'e',
            'междурядье': 'e', 'межеумье': 'e', 'межполосье': 'e', 'межсезонье': 'e', 'мелководье': 'e', 'мелколесье': 'e',
            'мелкотемье': 'e', 'милованье': 'e', 'многоборье': 'e', 'многоводье': 'e', 'многоземелье': 'e', 'многолюдье': 'e',
            'многополье': 'e', 'модничанье': 'e', 'мокропогодье': 'e', 'мурлыканье': 'e', 'мыканье': 'e', 'мяуканье': 'e',
            'нагорье': 'e', 'надбровье': 'e', 'надворье': 'e', 'надглавье': 'e', 'надлобье': 'e', 'надпереносье': 'e',
            'надхвостье': 'e', 'наушничанье': 'e', 'нездоровье': 'e', 'ненастье': 'e', 'несчастье': 'e', 'нечерноземье': 'e',
            'новоселье': 'e', 'нюханье': 'e', 'нянченье': 'e', 'обезьянничанье': 'e', 'обличье': 'e', 'оголовье': 'e',
            'огребье': 'e', 'одночасье': 'e', 'ожерелье': 'e', 'оканье': 'e', 'оплечье': 'e', 'оранье': 'e',
            'остроумничанье': 'e', 'отродье': 'e', 'оханье': 'e', 'охвостье': 'e', 'очелье': 'e', 'памятованье': 'e',
            'пахтанье': 'e', 'пачканье': 'e', 'паясничанье': 'e', 'пенье': 'e', 'первозимье': 'e', 'первопутье': 'e',
            'перелесье': 'e', 'перепутье': 'e', 'пеховье': 'e', 'печенье': 'e', 'пиликанье': 'e', 'плоскогорье': 'e',
            'побережье': 'e', 'поверье': 'e', 'поголовье': 'e', 'пограничье': 'e', 'подбережье': 'e', 'подверстачье': 'e',
            'подворье': 'e', 'подглазье': 'e', 'подголовье': 'e', 'подгорье': 'e', 'подземелье': 'e', 'подкрылье': 'e',
            'подлесье': 'e', 'поднебесье': 'e', 'подоконье': 'e', 'подолье': 'e', 'подперсье': 'e', 'подреберье': 'e',
            'подспорье': 'e', 'подстепье': 'e', 'подстожье': 'e', 'подторжье': 'e', 'полесье': 'e', 'полноводье': 'e',
            'половодье': 'e', 'полукафтанье': 'e', 'полюдье': 'e', 'поместье': 'e', 'поморье': 'e', 'понизовье': 'e',
            'попрошаиничанье': 'e', 'поречье': 'e', 'порсканье': 'e', 'похмелье': 'e', 'правобережье': 'e', 'предгорье': 'e',
            'предгрозье': 'e', 'предзимье': 'e', 'предместье': 'e', 'предмостье': 'e', 'предплечье': 'e', 'предполье': 'e',
            'предпястье': 'e', 'предстепье': 'e', 'прибережье': 'e', 'прибрежье': 'e', 'приволье': 'e', 'приморье': 'e',
            'приовражье': 'e', 'приозерье': 'e', 'приречье': 'e', 'присловье': 'e', 'простонародье': 'e', 'прыганье': 'e',
            'пятиборье': 'e', 'разгулье': 'e', 'раздолье': 'e', 'раздумье': 'e', 'разнотравье': 'e', 'раменье': 'e',
            'распутье': 'e', 'редколесье': 'e', 'розговенье': 'e', 'рукобитье': 'e', 'рыганье': 'e', 'рыканье': 'e',
            'рявканье': 'e', 'ряженье': 'e', 'сватанье': 'e', 'семиборье': 'e', 'семиполье': 'e', 'сеноугодье': 'e',
            'сиденье': 'e', 'сипенье': 'e', 'снадобье': 'e', 'соленье': 'e', 'соустье': 'e', 'средневековье': 'e',
            'становье': 'e', 'староречье': 'e', 'столованье': 'e', 'стуканье': 'e', 'суголовье': 'e', 'сухопутье': 'e',
            'счастье': 'e', 'сюсюканье': 'e', 'тиканье': 'e', 'тисканье': 'e', 'топанье': 'e', 'тпруканье': 'e',
            'травополье': 'e', 'треньканье': 'e', 'трехполье': 'e', 'троеборье': 'e', 'тыканье': 'e', 'тявканье': 'e',
            'увечье': 'e', 'угодье': 'e', 'угорье': 'e', 'удушье': 'e', 'узорочье': 'e', 'улюлюканье': 'e',
            'умничанье': 'e', 'усолье': 'e', 'уханье': 'e', 'ущелье': 'e', 'фокусничанье': 'e', 'фуканье': 'e',
            'фырканье': 'e', 'харканье': 'e', 'хихиканье': 'e', 'хлопанье': 'e', 'хлюпанье': 'e', 'хмыканье': 'e',
            'хныканье': 'e', 'хозяиничанье': 'e', 'хорканье': 'e', 'хрумканье': 'e', 'хрупанье': 'e', 'хрюканье': 'e',
            'хряпанье': 'e', 'царапанье': 'e', 'цеплянье': 'e', 'цоканье': 'e', 'цокотанье': 'e', 'цыканье': 'e',
            'чавканье': 'e', 'чаиничанье': 'e', 'челобитье': 'e', 'чернобылье': 'e', 'чернолесье': 'e', 'четырехполье': 'e',
            'чивиканье': 'e', 'чиканье': 'e', 'чиликанье': 'e', 'чириканье': 'e', 'чирканье': 'e', 'чиханье': 'e',
            'чмоканье': 'e', 'чоканье': 'e', 'шамканье': 'e', 'шараханье': 'e', 'шарканье': 'e', 'шастанье': 'e',
            'шварканье': 'e', 'шестиполье': 'e', 'шиканье': 'e', 'шлепанье': 'e', 'шмяканье': 'e', 'шорканье': 'e',
            'штопанье': 'e', 'шушуканье': 'e', 'щеголянье': 'e', 'щелканье': 'e', 'щупанье': 'e', 'яканье': 'e',
            'ятовье': 'e',
        },

    // 6*a② (20 words) — the same invariable -е prepositional form with a different
    //       plural pattern (-ья/-ьи). Includes headwords with a masculine sense and a
    //       neuter dependent form (подмастерье, полудурье).
        '6*a②': {
            'верховье': 'e', 'всполье': 'e', 'дреколье': 'e', 'колотье': 'e', 'низовье': 'e', 'обручье': 'e',
            'одонье': 'e', 'окосье': 'e', 'отребье': 'e', 'отрепье': 'e', 'охлопье': 'e', 'переносье': 'e',
            'платье': 'e', 'подмастерье': 'e', 'подполье': 'e', 'подстолье': 'e', 'полудурье': 'e', 'предустье': 'e',
            'разводье': 'e', 'устье': 'e',
        },

    // 6*b (3 words) — invariable -е prepositional form.
        '6*b': {
            'лганье': 'e', 'питье': 'e', 'цевье': 'e',
        },

    // 6*b— (65 words) — the prepositional form is defective/avoided (the —
    //       marker); the natural form is the invariant -е. Includes за́бытье and
    //       полуза́бытье, whose normative prepositional form is instead -и
    //       (see the header note).
        '6*b—': {
            'бабье': 'e', 'батожье': 'e', 'белье': 'e', 'битье': 'e', 'бритье': 'e', 'былье': 'e',
            'витье': 'e', 'воронье': 'e', 'вранье': 'e', 'вторсырье': 'e', 'вытье': 'e', 'гнилье': 'e',
            'гнутье': 'e', 'голье': 'e', 'дранье': 'e', 'дубье': 'e', 'дурачье': 'e', 'дутье': 'e',
            'жилье': 'e', 'житье': 'e', 'житье-бытье': 'e', 'жранье': 'e', 'жулье': 'e', 'забытье': 'i',
            'зверье': 'e', 'кожсырье': 'e', 'комарье': 'e', 'копье': 'e', 'корье': 'e', 'кулачье': 'e',
            'литье': 'e', 'малье': 'e', 'мостовье': 'e', 'мужичье': 'e', 'мытье': 'e', 'мятье': 'e',
            'нытье': 'e', 'офицерье': 'e', 'пенье': 'e', 'полузабытье': 'i', 'полусырье': 'e', 'рванье': 'e',
            'репье': 'e', 'рытье': 'e', 'свежевье': 'e', 'свежье': 'e', 'смолье': 'e', 'солдатье': 'e',
            'спанье': 'e', 'старичье': 'e', 'старье': 'e', 'стланье': 'e', 'суровье': 'e', 'сырье': 'e',
            'тканье': 'e', 'тряпье': 'e', 'утильсырье': 'e', 'хамье': 'e', 'хламье': 'e', 'хулиганье': 'e',
            'чутье': 'e', 'шитье': 'e', 'шмотье': 'e', 'щепье': 'e', 'юнкерье': 'e',
        },

    // 6*d (3 words) — invariable -е prepositional form (ружьё, копьё, фоторужьё).
        '6*d': {
            'копье': 'e', 'ружье': 'e', 'фоторужье': 'e',
        },

    // 6*d② (1 word) — invariable -е prepositional form (жнивье).
        '6*d②': {
            'жнивье': 'e',
        },

    // <мс 6*a> (1 word) — the same 6*a pattern with a defective masculine form (третье).
        'мс 6*a': {
            'третье': 'e',
        },

    // 0 (26 words) — indeclinable words (mostly foreign); the prepositional form
    //       is the lemma itself. Includes the headword variants (мсьё/месье/мосье).
        '0': {
            'ателье': 'e', 'дезабилье': 'e', 'денье': 'e', 'досье': 'e', 'канотье': 'e', 'киноателье': 'e',
            'колье': 'e', 'конферансье': 'e', 'крупье': 'e', 'курабье': 'e', 'кутюрье': 'e', 'лансье': 'e',
            'лье': 'e', 'монпансье': 'e', 'мосье': 'e', 'мсье': 'e', 'портье': 'e', 'пресс-папье': 'e',
            'радиоателье': 'e', 'рамбулье': 'e', 'рантье': 'e', 'ришелье': 'e', 'телеателье': 'e', 'фотоателье': 'e',
            'шансонье': 'e', 'шевалье': 'e',
        },

    // unmarked (1 word) — no type marker in the dictionary (впросонье); the
    //       prepositional form is the invariant -е ((в) впро́сонье).
        'unmarked': {
            'впросонье': 'e',
        },
    };

    // Flat lemma -> verdict map, merged from the groups above.
    var endings = {};
    for (var g in groups) {
        for (var k in groups[g]) endings[k] = groups[g][k];
    }

    /**
     * Returns the Zaliznyak prepositional (П1) ending for a lemma:
     *   'e'    -> the prepositional form must end in -е
     *   'i'    -> the prepositional form must end in -и
     *   'both' -> both -е and -и are attested by the dictionary
     *   null   -> the lemma is not covered by the dictionary data
     * @param {string} lemma
     * @returns {'e'|'i'|'both'|null}
     */
    function getEnding(lemma) {
        if (typeof lemma !== 'string') return null;
        var key = lemma.toLowerCase().replaceAll('ё', 'е');
        return Object.prototype.hasOwnProperty.call(endings, key) ? endings[key] : null;
    }

    return {
        getEnding: getEnding,
        endings: endings,
        size: Object.keys(endings).length
    };
});
