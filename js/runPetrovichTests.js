#!/usr/bin/env node
'use strict';

/*
 * runPetrovichTests.js — CLI runner: RussianNounsJS vs petrovich-eval
 *
 * Runs the library against the petrovich-eval datasets (CC BY-SA,
 * https://github.com/petrovich/petrovich-eval — git submodule at the
 * repository root) the same way the reference implementations do it
 * (petrovich-ruby `rake evaluate:rules` / pytrovich `scripts/evaluate.py
 * rules`):
 *
 *   - one row of <namepart>.tsv (lemma, word, grammemes) is one check;
 *   - the inflection gender is MALE iff the grammeme list contains
 *     exactly 'мр'; everything else — including the androgynous
 *     'мр-жр' rows — is inflected as FEMALE. This is the stricter
 *     convention both references report their accuracy under.
 *   - an aptotic row (grammeme '0') is checked in all six cases:
 *     each one must equal the word;
 *   - comparison is case-insensitive (both sides are upcased, as the
 *     references do);
 *   - our `decline` may return several forms; a row counts as correct
 *     when the expected form is among them.
 *
 * The references' gender-*detection* statistics do not apply: our
 * library requires the gender to be supplied, so only inflection
 * accuracy is comparable. The published reference numbers live in
 * pytrovich's `eval-baseline.rules.json` (see the webdemo README,
 * section 1.1, and js/runPetrovichRef.sh to recompute them).
 *
 * Usage:
 *   node js/runPetrovichTests.js                 # all three name parts
 *   node js/runPetrovichTests.js --namepart surnames
 *   node js/runPetrovichTests.js --namepart firstnames --subset misc
 *   node js/runPetrovichTests.js --errors petrovich_errors.tsv
 *   node js/runPetrovichTests.js --warnings petrovich_warnings.tsv
 *
 * In addition to the errors file, a warnings file (petrovich_warnings.tsv
 * by default) lists the rows where our `decline` returned more than one
 * form: they are counted optimistically (correct when the expected form
 * is among the returned ones), so the file shows where the comparison
 * may be flattering to us.
 */

const path = require('path');
const fs = require('fs');

const RussianNouns = require(path.join(__dirname, 'dist', 'RussianNouns.umd.js'));

// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const opt = (name, dflt) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : dflt;
};

const NAMEPARTS = ['firstnames', 'surnames', 'midnames'];
const namepartArg = opt('--namepart', null);
const subset = opt('--subset', null);
const errorsPath = path.resolve(opt('--errors', 'petrovich_errors.tsv'));
const warningsPath = path.resolve(opt('--warnings', 'petrovich_warnings.tsv'));
const evalDir = path.join(__dirname, '..', 'petrovich-eval');

// The six Petrovich cases (the library's locative is not part of the
// eval and is not iterated by the references either).
// The case number in the library is 1-based and is equal to the index in this array plus one.
const CASES = [
    'nominative',
    'genitive',
    'dative',
    'accusative',
    'instrumental',
    'prepositional'
];

// namepart -> the Lemma flags our library needs to inflect it.
const FLAGS = {
    firstnames: { name: true },
    midnames: { animate: true, patronymic: true },
    surnames: { surname: true }
};

const rne = new RussianNouns.Engine();
const errors = [];
const warnings = [];
const perPart = {};
let aggregate = null;

// ---------------------------------------------------------------------------

function readTsv(file) {
    const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    const lines = raw.split(/\r?\n/).filter(l => l.length > 0);
    const header = lines[0].split('\t');
    return lines.slice(1).map(line => {
        const cells = line.split('\t');
        const row = {};
        header.forEach((h, i) => row[h] = cells[i]);
        return row;
    });
}

function bucketMap() {
    return new Map(); // 'gender|case' -> [correct, total]
}

function accumulate(map, gender, gcase, ok, extra) {
    const key = gender + '|' + gcase;
    const cell = map.get(key) || [0, 0];
    cell[0] += ok ? 1 : 0;
    cell[1] += 1;
    map.set(key, cell);
    if (extra) { extra(); }
}

function report(label, map) {
    if (label) { console.log(`${label}:`); }
    const keys = [...map.keys()].sort();
    for (const key of keys) {
        const [correct, total] = map.get(key);
        const accuracy = correct / total * 100;
        console.log(`\tAc(${key}) = ${accuracy.toFixed(4)}%`);
    }
    const correctSize = keys.reduce((s, k) => s + map.get(k)[0], 0);
    const totalSize = keys.reduce((s, k) => s + map.get(k)[1], 0);
    console.log(`Well, the accuracy on ${totalSize} examples is about ${(correctSize / totalSize * 100).toFixed(4)}%.`);
    console.log(`Sum of the ${correctSize} correct examples and ${totalSize - correctSize} mistakes is ${totalSize}.`);
    return [correctSize, totalSize];
}

function evaluateNamepart(namepart) {
    const suffix = subset ? '.' + subset : '';
    const file = path.join(evalDir, `${namepart}${suffix}.tsv`);
    if (!fs.existsSync(file)) {
        console.error(`File ${file} not found, skipping.`);
        return;
    }

    console.log(`Evaluating inflector on "${file}", errors -> "${errorsPath}".`);

    const map = bucketMap();
    let multiForm = 0;
    const flags = FLAGS[namepart];

    for (const row of readTsv(file)) {
        const lemma = row.lemma;
        const word = row.word;
        const tags = (row.grammemes || '').split(',');
        const gender = tags.includes('мр') ? 'male' : 'female';
        const genderConst = (gender === 'male')
            ? RussianNouns.Gender.MASCULINE
            : RussianNouns.Gender.FEMININE;

        const check = (caseNumber, gcase) => {
            const forms = rne.decline(Object.assign({ text: lemma, gender: genderConst }, flags), caseNumber);
            if (forms.length > 1) { multiForm++; }
            const normalized = forms.map(f => f === undefined ? '?' : f.toUpperCase());
            const ok = normalized.some(f => f === word.toUpperCase());
            accumulate(map, gender, gcase, ok);
            if (forms.length > 1) {
                warnings.push({
                    lemma,
                    expected: word.toUpperCase(),
                    actual: normalized.join('; '),
                    params: gender + ',' + gcase
                });
            }
            if (!ok) {
                errors.push({
                    lemma,
                    expected: word.toUpperCase(),
                    actual: forms.map(f => f === undefined ? '?' : f.toUpperCase()).join('; '),
                    params: gender + ',' + gcase
                });
            }
        };

        if (tags.includes('0')) {
            // Aptotic: every case must equal the word.
            for (const [i, gcase] of CASES.entries()) { check(i + 1, gcase); }
        } else {
            // One case tag per row; the first match wins (as in the references).
            const TAG_TO_CASE = { 'им': 1, 'рд': 2, 'дт': 3, 'вн': 4, 'тв': 5, 'пр': 6 };
            for (const [tag, caseNumber] of Object.entries(TAG_TO_CASE)) {
                if (tags.includes(tag)) {
                    check(caseNumber, CASES[caseNumber - 1]);
                    break;
                }
            }
        }
    }

    console.log(`\t(${multiForm} rows of this part returned more than one form; ` +
        `the row is correct when the expected form is among them)`);
    console.log('');
    report(`${namepart}`, map);
    console.log('');
    perPart[namepart] = map;
    if (!aggregate) { aggregate = bucketMap(); }
    for (const [k, [c, t]] of map) {
        const cell = aggregate.get(k) || [0, 0];
        cell[0] += c;
        cell[1] += t;
        aggregate.set(k, cell);
    }
}

// ---------------------------------------------------------------------------

if (!fs.existsSync(evalDir)) {
    console.error(
        `petrovich-eval not found at ${evalDir}. ` +
        'Run `git submodule update --init --recursive` from the repository root.'
    );
    process.exit(1);
}

const parts = namepartArg ? [namepartArg] : NAMEPARTS;
for (const p of parts) {
    if (!NAMEPARTS.includes(p)) {
        console.error(`Unknown namepart "${p}". Expected one of: ${NAMEPARTS.join(', ')}`);
        process.exit(1);
    }
    evaluateNamepart(p);
}

// Deterministic order for the errors file, as the references do it:
// by the reversed lemma (similar suffixes cluster) then by params.
const writeTsv = (file, rows) => {
    const lines = ['lemma\texpected\tactual\tparams'];
    for (const e of rows) {
        lines.push(`${e.lemma}\t${e.expected}\t${e.actual}\t${e.params}`);
    }
    fs.writeFileSync(file, lines.join('\n') + '\n', 'utf8');
};

// Deterministic order (as in the errors file above), same for both files.
const sortRows = rows => rows.sort((a, b) => {
    const ra = a.lemma.split('').reverse().join('');
    const rb = b.lemma.split('').reverse().join('');
    if (ra !== rb) { return ra < rb ? -1 : 1; }
    return a.params < b.params ? -1 : (a.params > b.params ? 1 : 0);
});

sortRows(errors);
writeTsv(errorsPath, errors);
console.log(`Errors written to "${errorsPath}" (${errors.length} rows).`);

sortRows(warnings);
writeTsv(warningsPath, warnings);
console.log(`Warnings (rows with more than one returned form) written to "${warningsPath}" (${warnings.length} rows).`);

if (aggregate) {
    console.log('');
    report('TOTAL (all name parts)', aggregate);
}
