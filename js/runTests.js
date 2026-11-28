#!/usr/bin/env node
'use strict';

/*
 * runTests.js — CLI test runner for RussianNounsJS
 *
 * Loads the UMD bundle, reads all OpenCorpora JSON test data,
 * runs declension + pluralization tests, and outputs metrics.
 *
 * Usage:
 *   node js/runTests.js            # metrics only
 *   node js/runTests.js --logs     # also write all_errors.log + frequent_errors.log
 *                                 #   and all_warnings.log + frequent_warnings.log
 *                                 #   (warnings are logged per form, so a word
 *                                 #   with errors can appear in both logs)
 */

const path = require('path');
const fs = require('fs');

const RussianNouns = require(path.join(__dirname, 'dist', 'RussianNouns.umd.js'));
const tc = require(path.join(__dirname, 'testCore.js'));
const mostFrequent = new Set(
    JSON.parse(fs.readFileSync(path.join(__dirname, 'mostFrequent.json'), 'utf8'))
);

const args = process.argv.slice(2);
const writeLogs = args.includes('--logs');

const testDataDir = path.join(__dirname, '..', 'opencorpora-testing');

// All 30 Cyrillic letters (matching the Ruby script order)
const letters = [
    'а', 'б', 'в', 'г', 'д',
    'е', 'ж', 'з', 'и', 'й',
    'к', 'л', 'м', 'н', 'о',
    'п', 'р', 'с', 'т', 'у',
    'ф', 'х', 'ц', 'ч', 'ш',
    'щ', 'ъ', 'ы', 'ь',
    'э', 'ю', 'я'
];

const genderMap = [
    { key: 'm', gender: RussianNouns.Gender.MASCULINE, label: 'M' },
    { key: 'f', gender: RussianNouns.Gender.FEMININE, label: 'F' },
    { key: 'n', gender: RussianNouns.Gender.NEUTER, label: 'N' },
    { key: 'c', gender: RussianNouns.Gender.COMMON, label: 'C' },
    { key: 'p', gender: null, label: 'P' }
];

// Collect all errors for log output
const allErrors = [];

const counters = tc.createCounters();
const results = [];
const rne = new RussianNouns.Engine();

let totalFiles = 0;
let totalLemmas = 0;

for (const letter of letters) {
    const filePath = path.join(testDataDir, `nouns_${letter}.json`);
    if (!fs.existsSync(filePath)) {
        console.error(`Missing: ${filePath}`);
        process.exit(1);
    }

    totalFiles++;
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const dictionary = tc.knowThyself(data.dict);

    const fileLemmaCount = data.m.length + data.f.length + data.n.length + data.c.length + data.p.length;
    totalLemmas += fileLemmaCount;

    process.stdout.write(`\rLetter ${letter} (${totalFiles}/${letters.length}), ${fileLemmaCount} lemmas, dict=${data.dict.length}   `);
    process.stdout.flush && process.stdout.flush();

    for (const { key, gender, label } of genderMap) {
        tc.testGender(rne, data[key], dictionary, gender, RussianNouns, mostFrequent, counters, results);
    }
}

console.log('\n');

// ---- Summary metrics ----
// NOTE: two different warning metrics are reported (and to the web UI):
//   "Правильные слова с предупреждениями" (correctWordsWithWarningsSingular)
//     = words with a singular warning and no singular error (a plural error
//       is still allowed). This is the number shown by testing.html
//       ("Слова с предупреждениями в ед. ч.").
//   "предупреждений" (results with status 'hasWarnings')
//     = words with no errors at all and at least one warning (singular or
//       plural). Hence the two numbers differ: words with a singular warning
//       plus an error are excluded from the latter but counted in the former,
//       while words with a plural-only warning are the opposite.
const wrongResults = results.filter(r => r.status === 'wrong');
const warnResults = results.filter(r => r.status === 'hasWarnings');

const singularPct = counters.totalWordsSingular > 0
    ? ((counters.totalWordsSingular - counters.wrongWordsSingular) / counters.totalWordsSingular * 100).toFixed(2)
    : '100.00';
const formsPct = counters.totalCases > 0
    ? ((counters.totalCases - counters.wrongCases) / counters.totalCases * 100).toFixed(2)
    : '100.00';
const warningsPct = counters.totalWordsSingular > 0
    ? (counters.correctWordsWithWarningsSingular / counters.totalWordsSingular * 100).toFixed(2)
    : '0.00';
const pluralizePct = counters.pluralizeTotal > 0
    ? ((counters.pluralizeTotal - counters.pluralizeWrong) / counters.pluralizeTotal * 100).toFixed(2)
    : '100.00';
const pluralFormsPct = counters.totalCasesPluralExceptTheNominativeCase > 0
    ? ((counters.totalCasesPluralExceptTheNominativeCase - counters.wrongCasesPluralExceptTheNominativeCase)
       / counters.totalCasesPluralExceptTheNominativeCase * 100).toFixed(2)
    : '100.00';

console.log('Правильные слова в единственном числе:',
    `${counters.totalWordsSingular - counters.wrongWordsSingular}/${counters.totalWordsSingular} (${singularPct}%)`);
console.log('Правильные формы в единственном числе:',
    `${counters.totalCases - counters.wrongCases}/${counters.totalCases} (${formsPct}%)`);
console.log('Правильные слова с предупреждениями:',
    `${counters.correctWordsWithWarningsSingular}/${counters.totalWordsSingular} (${warningsPct}%)`);
console.log('Правильное образование множественного числа:',
    `${counters.pluralizeTotal - counters.pluralizeWrong}/${counters.pluralizeTotal} (${pluralizePct}%)`);
console.log('Правильные формы во множественном числе (кроме им.п.):',
    `${counters.totalCasesPluralExceptTheNominativeCase - counters.wrongCasesPluralExceptTheNominativeCase}/${counters.totalCasesPluralExceptTheNominativeCase} (${pluralFormsPct}%)`);

console.log(`\nВсего слов: ${counters.totalWords}, файлов: ${totalFiles}, лемм: ${totalLemmas}`);
console.log(`Ошибок: ${wrongResults.length}, предупреждений: ${warnResults.length}`);

// ---- Logs (errors + warnings) ----
if (writeLogs) {
    const caseNames = ['им.п.', 'род.п.', 'дат.п.', 'вин.п.', 'твор.п.', 'предл.п.', 'мест.п.'];
    const pCaseNames = ['им.п.', 'род.п.', 'дат.п.', 'вин.п.', 'твор.п.', 'предл.п.'];

    function buildEntry(r, field) {
        const items = [];
        for (let j = 0; j < r.wordForms.length; j++) {
            const wf = r.wordForms[j];
            if (wf && wf[field]) {
                items.push(`  синг ${caseNames[j]}: ожидал «${wf.expected}», получил «${wf.actual}»`);
            }
        }
        for (let j = 0; j < r.pluralForms.length; j++) {
            const pf = r.pluralForms[j];
            if (pf && pf[field]) {
                items.push(`  мн. ${pCaseNames[j]}: ожидал «${pf.expected}», получил «${pf.actual}»`);
            }
        }
        return {
            row: r.rowNumber,
            lemma: r.lemma,
            gender: r.gender || '—',
            pluraleTantum: r.pluraleTantum,
            indeclinable: r.indeclinable,
            animate: r.animate,
            declension: r.declension || '—',
            frequent: r.frequent,
            items
        };
    }

    function formatEntry(e) {
        let s = `${e.lemma} | #${e.row} | род: ${e.gender} | склон: ${e.declension} | `;
        s += `pltm=${e.pluraleTantum} fixd=${e.indeclinable} anim=${e.animate} freq=${e.frequent}\n`;
        for (const f of e.items) s += f + '\n';
        s += '\n';
        return s;
    }

    function hasWarningForm(r) {
        return r.wordForms.some(wf => wf && wf.warning)
            || r.pluralForms.some(pf => pf && pf.warning);
    }

    function writeLogs(predicate, field, allLogName, freqLogName, labelAll, labelFreq) {
        // Collect ALL entries matching the predicate
        const allEntries = [];
        for (const r of results) {
            if (!predicate(r)) continue;
            allEntries.push(buildEntry(r, field));
        }

        // Sort alphabetically by lemma (Russian locale)
        allEntries.sort((a, b) => a.lemma.localeCompare(b.lemma, 'ru'));

        // Write all log
        const allLogPath = path.join(__dirname, '..', allLogName);
        fs.writeFileSync(allLogPath, allEntries.map(formatEntry).join(''), 'utf8');
        console.log(`\n${labelAll}: ${allLogPath} (${allEntries.length} слов)`);

        // Write frequent-only log (inherits sorted order)
        const freqEntries = allEntries.filter(e => e.frequent);
        const freqLogPath = path.join(__dirname, '..', freqLogName);
        fs.writeFileSync(freqLogPath, freqEntries.map(formatEntry).join(''), 'utf8');
        console.log(`${labelFreq}: ${freqLogPath} (${freqEntries.length} слов)`);
    }

    writeLogs(r => r.status === 'wrong', 'failure', 'all_errors.log', 'frequent_errors.log', 'Все ошибки', 'Частотные ошибки');
    // Warnings are collected per form, not per word: a word whose overall
    // status is 'wrong' may still have warning forms, and those must show
    // up in the warnings log too.
    writeLogs(hasWarningForm, 'warning', 'all_warnings.log', 'frequent_warnings.log', 'Все предупреждения', 'Частотные предупреждения');
}
