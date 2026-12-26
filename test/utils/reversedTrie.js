import { test } from "node:test";
import assert from "node:assert";

import { createReversedTrie, endsWithSuffix } from "../../src/utils/trie.js";
import { DATA } from "../../src/settings/_data.js";
import { uFormTrie, uFormBloom } from "../../src/settings/_uForm.js";
import { bloomHasBytes } from "../../src/utils/bloom.js";
import { calculateHash } from "../../src/utils/hash.js";

test("reversed trie offset mode (the shared data blob)", () => {
    // The generated _*.js modules export plain byte offsets into the
    // shared blob, not arrays.
    assert.strictEqual(typeof uFormTrie, 'number');
    assert.strictEqual(typeof uFormBloom, 'number');
    assert.ok(uFormTrie >= 0 && uFormTrie < DATA.length);
    assert.ok(uFormBloom + 512 <= DATA.length);

    // 'дом' is a uForm word: exact match through the blob offset.
    assert.ok(endsWithSuffix('дом', uFormTrie, true));
    // 'издом' ends in the stored word (the suffix mode finds it) but
    // is not stored as a whole.
    assert.ok(endsWithSuffix('издом', uFormTrie));
    assert.ok(!endsWithSuffix('издом', uFormTrie, true));
    assert.ok(!endsWithSuffix('домовой', uFormTrie, true));

    // The Bloom region in the blob agrees with the trie: 'дом' is in
    // the set, 'домовой' is not (and the filter is a 512-byte region,
    // so the offset + 512 must stay inside the blob).
    assert.ok(bloomHasBytes(DATA, uFormBloom, calculateHash('дом')));
    assert.ok(!bloomHasBytes(DATA, uFormBloom, calculateHash('домовой')));
});

test("reversed trie basic usage", () => {
    const x = createReversedTrie(['еший', 'ый', 'лая']);

    assert.ok(endsWithSuffix('леший', x));
    assert.ok(endsWithSuffix('пеший', x));
    assert.ok(endsWithSuffix('еший', x));
    assert.ok(!endsWithSuffix('ший', x));
    assert.ok(!endsWithSuffix('ий', x));
    assert.ok(!endsWithSuffix('й', x));

    assert.ok(endsWithSuffix('правильный', x));
    assert.ok(endsWithSuffix('типичный', x));
    assert.ok(endsWithSuffix('функциональный', x));
    assert.ok(!endsWithSuffix('излишние', x));
    assert.ok(!endsWithSuffix('ненужные', x));

    assert.ok(endsWithSuffix('обветшалая', x));
    assert.ok(endsWithSuffix('тяжёлая', x));
    assert.ok(!endsWithSuffix('похожая', x));

    // Exact match: using trie as a set
    assert.ok(!endsWithSuffix('тяжёлая', x, true));
    assert.ok(!endsWithSuffix('леший', x, true));
    assert.ok(!endsWithSuffix('ая', x, true));
    assert.ok(!endsWithSuffix('ий', x, true));
    assert.ok(endsWithSuffix('лая', x, true));
    assert.ok(endsWithSuffix('еший', x, true));

    // Exact match: a word stored as a whole that ends in another stored
    // word must be found (the builder keeps it, the walk continues past
    // the terminal node).
    const s = createReversedTrie(['сток', 'белосток'], true);

    assert.ok(endsWithSuffix('белосток', s, true));
    assert.ok(endsWithSuffix('сток', s, true));
    assert.ok(!endsWithSuffix('какойсток', s, true));
    assert.ok(!endsWithSuffix('стокбел', s, true));
    // and the plain suffix mode is unaffected
    assert.ok(endsWithSuffix('белосток', s));
    assert.ok(endsWithSuffix('какойсток', s));

    // The default (suffix) mode prunes the longer word: 'белосток'
    // is dropped because 'сток' covers it.
    const p = createReversedTrie(['сток', 'белосток']);

    assert.ok(endsWithSuffix('белосток', p));
    assert.ok(endsWithSuffix('какойсток', p));
    assert.ok(endsWithSuffix('сток', p, true));
    assert.ok(!endsWithSuffix('белосток', p, true));
});

test("the packed layout", () => {
    // {ов, ев} from the LOUDS format spec: N = 4, one bit byte,
    // letters в(2), е(5, terminal), о(14, terminal).
    const t = createReversedTrie(['ов', 'ев']);

    assert.ok(t instanceof Uint8Array);
    assert.strictEqual(t[0] | (t[1] << 8), 4);
    assert.strictEqual(t.length, 2 + 1 + 3);
    assert.deepStrictEqual([...t], [0x04, 0x00, 0x0D, 0x04, 0x0B, 0x1D]);

    assert.ok(endsWithSuffix('плов', t));
    assert.ok(endsWithSuffix('дедов', t));
    assert.ok(endsWithSuffix('распев', t));
    assert.ok(!endsWithSuffix('пловы', t));
    assert.ok(!endsWithSuffix('лово', t));

    // {й, ие}: N = 4 (root, е, й-terminal, и-terminal)
    const t2 = createReversedTrie(['й', 'ие']);
    assert.deepStrictEqual([...t2], [0x04, 0x00, 0x0B, 0x0A, 0x13, 0x11]);
    assert.ok(endsWithSuffix('павий', t2));
    assert.ok(endsWithSuffix('павие', t2));
    assert.ok(!endsWithSuffix('пав', t2));
});

test("a shorter listed suffix prunes the longer one", () => {
    // In both orders the result must equal the single 'ый' trie: any
    // word ending in 'итый' ends in 'ый' as well.
    const a = createReversedTrie(['ый', 'итый']);
    const b = createReversedTrie(['итый', 'ый']);
    const c = createReversedTrie(['ый']);

    assert.deepStrictEqual([...a], [...b]);
    assert.deepStrictEqual([...a], [...c]);
    assert.ok(endsWithSuffix('заметный', a));
    assert.ok(endsWithSuffix('прямый', c));
    assert.ok(!endsWithSuffix('заметным', a));
});

test("yo is not normalized: both spellings must be listed", () => {
    const t = createReversedTrie(['ёв', 'ов']);

    assert.ok(endsWithSuffix('сидорёв', t));
    assert.ok(endsWithSuffix('сидоров', t));
    assert.ok(!endsWithSuffix('сидерев', t));
});

test("single-letter and hyphen suffixes, foreign letters", () => {
    const t = createReversedTrie(['й', 'ие']);

    assert.ok(endsWithSuffix('павий', t));
    assert.ok(endsWithSuffix('павие', t));
    assert.ok(!endsWithSuffix('пав', t));
    assert.ok(!endsWithSuffix('pav', t));
    assert.ok(!endsWithSuffix('ПАВИЙ', t));
});

test("the plural surname check: ends in ы + the type-1 suffix", () => {
    // The extendAllSuffixes('ы', surnameType1) replacement: the word
    // must end in ы and the word without the last letter must end in
    // one of the surnameType1 suffixes.
    const t = createReversedTrie(['ов', 'ев', 'ёв', 'ин', 'ын']);

    const check = (w) => w.endsWith('ы') && endsWithSuffix(w.slice(0, -1), t);

    assert.ok(check('сидоровы'));
    assert.ok(check('иваныны'));
    assert.ok(!check('сидоров'));
    assert.ok(!check('сидорова'));
    assert.ok(!check('сидоровик'));
});

test("an empty suffix list never matches", () => {
    const t = createReversedTrie([]);

    assert.strictEqual(t[0] | (t[1] << 8), 1);
    assert.ok(!endsWithSuffix('плов', t));
    assert.ok(!endsWithSuffix('', t));
});
