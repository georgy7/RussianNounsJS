[![npm version][npm-shield]][npm-url]
[![MIT License][license-shield]][license-url]


<!-- PROJECT LOGO -->
<br />
<p align="center">
  <img src="logo.svg" alt="Logo" width="101" height="128">

  <h3 align="center">RussianNounsJS</h3>

  <p align="center">
    A JavaScript library that declines nouns.
    <br />
    <br />
    <a href="https://georgy7.github.io/RussianNounsJS/testing.html">Test it in your browser</a>
    ·
    <a href="https://github.com/georgy7/RussianNounsJS/issues">Report Bugs</a>
    ·
    <a href="https://github.com/georgy7/RussianNounsJS/wiki">Wiki</a>
  </p>
</p>
<br />


## Installation

### Browser, plain JS

```html
<script src="RussianNouns.umd.js"></script>
```

### Bundlers, backend

```shell
npm i --save russian-nouns-js
```

This installs the latest stable release.

```js
import { Case, Gender, Lemma, Engine } from "russian-nouns-js";
```

If you want to try the newest changes before they make it into a stable
release, install from the `next` delivery channel instead — it always
carries the newest (as yet not necessarily stable) state of the library:

```shell
npm i --save russian-nouns-js@next
```

The module itself and its import statement stay the same.

### Espuino

Upload these files to a board's storage.

1. `polyfills.js`
2. `RussianNouns.espruino.js`
3. `russian-nouns-data.bin`

The binary file stores settings that are read directly from storage, without consuming RAM.

Then, you can load the library like this:

```
const storage = require("Storage");
eval(storage.read('polyfills.js'));

const RussianNouns = require('RussianNouns.espruino.js');
```

The Espruino build supports only [Windows-1251](https://en.wikipedia.org/wiki/Windows-1251) encoding.

```
var Gender = RussianNouns.Gender;
var Case = RussianNouns.Case;
var Lemma = RussianNouns.Lemma;

var rne = new RussianNouns.Engine();

var mountain = RussianNouns.createLemma({
    text: '\xE3\xEE\xF0\xE0',
    gender: Gender.FEMININE
});

console.log(rne.decline(mountain, 5));
```

### jSH, DOjS

Please use build `RUSNOUNS.JS`.
See [the code example](https://github.com/georgy7/RussianNounsJS/tree/webdemo/js/dos).

## Usage

### The basics

```js
const rne = new Engine();

// Grammatical gender is a sort of noun class, related primarily to their sound.
// Although mostly native speakers just remember them.

rne.decline({text: 'имя', gender: Gender.NEUTER}, Case.GENITIVE);
// ◂ [ "имени" ]

rne.decline({text: 'имя', gender: Gender.NEUTER}, Case.INSTRUMENTAL);
// ◂ [ "именем" ]

// In these lines, each `decline` call implicitly creates a `Lemma`.
// When processing the same lemma multiple times, it is much faster
// to create it yourself once.

// A number of loan words are not declined.
// You should explicitly state this to prevent inflection.

let coat = Lemma.create({
    text: 'пальто',
    gender: Gender.NEUTER,
    indeclinable: true
});

rne.decline(coat, Case.GENITIVE);
// ◂ [ "пальто" ]

coat.getDeclension();
// ◂ -1


// Cases can be specified not only by constants (the `Case` values),
// but you can also iterate over them using the `CASES` array
// (as below) and even pass their numbers directly: 1 — nominative,
// 2 — genitive, …, 6 — prepositional, 7 — locative (the locative
// usually matches the prepositional one).
// `rne.decline(mountain, 2)` is the genitive.

let mountain = Lemma.create({
    text: 'гора',
    gender: Gender.FEMININE
});

CASES.map(c => {
    return rne.decline(mountain, c);
});

// ◂ [
//     ["гора"]
//     ["горы"]
//     ["горе"]
//     ["гору"]
//     ["горой", "горою"]
//     ["горе"],
//     ["горе"]
// ]


// This is how you can get a plural form in the nominative case.

rne.pluralize(mountain);
// ◂ [ "горы" ]


// When you have the plural form in the nominative case, pass it
// as the third argument of the decline function to decline in plural.

CASES.map(c => {
    return rne.decline(mountain, c, 'горы');
});

// ◂ [ 
//     [ 'горы' ]
//     [ 'гор' ]
//     [ 'горам' ]
//     [ 'горы' ]
//     [ 'горами' ]
//     [ 'горах' ]
//     [ 'горах' ]
// ]


// For words that are used only in plural, the original form
// of the word is the plural form in the nominative case.
// You should also explicitly state this.
// The concept of grammatical gender doesn't make sense for such words.

let scissors = Lemma.create({
    text: 'ножницы',
    pluraleTantum: true
});

rne.pluralize(scissors);
// ◂ [ 'ножницы' ]

CASES.map(c => {
    return rne.decline(scissors, c);
});

// ◂ [
//     [ 'ножницы' ]
//     [ 'ножниц' ]
//     [ 'ножницам' ]
//     [ 'ножницы' ]
//     [ 'ножницами' ]
//     [ 'ножницах' ]
//     [ 'ножницах' ] 
// ]
```

### A complex example

```js
const rne = new Engine();

function sg(lemma, caseNumber) {
    const c = CASES[caseNumber - 1];
    return rne.decline(lemma, c)[0];
}

function pl(lemma, caseNumber) {
    const c = CASES[caseNumber - 1];
    const pluralForm = rne.pluralize(lemma)[0];
    return rne.decline(lemma, c, pluralForm)[0];
}

function cap(str) {
    return str[0].toUpperCase() + str.substring(1);
}


// Николай Степанович Гумилев
// Рассказ девушки (фрагмент)

const ворота = Lemma.create({text: 'ворота', pluraleTantum: true});
const тень = Lemma.create({text: 'тень', gender: Gender.FEMININE});
const снег = Lemma.create({text: 'снег', gender: Gender.MASCULINE});

const милая = Lemma.create({text: 'милая', gender: Gender.FEMININE});
const старая = Lemma.create({text: 'старая', gender: Gender.FEMININE});
const ель = Lemma.create({text: 'ель', gender: Gender.FEMININE});

const неведомая = Lemma.create({text: 'неведомая', gender: Gender.FEMININE});
const высота = Lemma.create({text: 'высота', gender: Gender.FEMININE});

console.log(`* * *
Я отдыхала у ${pl(ворота, 2)}
Под ${sg(тень, 5)} ${sg(милая, 2)}, ${sg(старая, 2)} ${sg(ель, 2)},
А надо мною пламенели
${cap(pl(снег, 1))} ${pl(неведомая, 2)} ${pl(высота, 2)}.`);

// * * *
// Я отдыхала у ворот
// Под тенью милой, старой ели,
// А надо мною пламенели
// Снега неведомых высот.
```

### Surnames, names and patronymics

Surnames, first names and patronymics often break the regular noun
inflection, so the library can inflect them separately — flag the lemma
according to what the word is: `surname: true`, `name: true` or
`patronymic: true`.

```js
rne.decline({ text: 'Салтыкова', gender: Gender.FEMININE, surname: true }, Case.GENITIVE);
// ◂ [ "Салтыковой" ]

rne.decline({ text: 'Жванко', gender: Gender.FEMININE, surname: true }, Case.GENITIVE);
// ◂ [ "Жванко" ]

rne.decline({ text: 'Фомич', gender: Gender.MASCULINE, patronymic: true }, Case.INSTRUMENTAL);
// ◂ [ "Фомичом" ]
```

## Limitations

1. This library cannot automatically recognize grammatical gender.
2. This library does not prevent you from misusing [singularia tantum](https://en.wikipedia.org/wiki/Plurale_tantum#Singulare_tantum).

## References
- Современный русский язык. Морфология : Учебное пособие
  для студентов филологических факультетов государственных университетов /
  А. А. Камынина – Москва : Изд-во Моск. ун-та, 1999. – 240 с.;
  ISBN 5-211-04133-X
- [Russian grammar — Wikipedia](http://en.wikipedia.org/wiki/Russian_grammar)
- [OpenCorpora](http://opencorpora.org/)
- [Russian National Corpus](https://ruscorpora.ru/)
- [petrovich-eval](https://github.com/petrovich/petrovich-eval)
- К семантике русского локатива ("второго предложного" падежа) - Плунгян В. А., Семиотика и информатика. - Вып. 37. - М., 2002. - С. 229-254


<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[npm-shield]: https://img.shields.io/npm/v/russian-nouns-js.svg?style=for-the-badge
[npm-url]: https://www.npmjs.com/package/russian-nouns-js
[license-shield]: https://img.shields.io/github/license/georgy7/RussianNounsJS.svg?style=for-the-badge
[license-url]: https://github.com/georgy7/RussianNounsJS/blob/release/LICENSE.txt
