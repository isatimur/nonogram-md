// Engine tests: the solver and its one-solution proof, validation, layout,
// rendering, text direction and schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseGrid, lineClue, cluesOf, solveLine, solve, checkUnique, hexColour } from '../skills/nonogram-md/scripts/lib/solver.mjs';
import { validate, LIMITS, REQUIRED, PER_PAGE, SOLUTIONS, LABEL_KEYS, DEFAULT_LABELS, PUZZLE_TITLE_MAX, MAX_PUZZLES, MAX_COLOURS, LABEL_MAX, COLOUR_NAME_MAX } from '../skills/nonogram-md/scripts/lib/validate.mjs';
import { buildModel, drawingUnits, cellSize, readableShare, paginate, pageCount, MIN_CELL } from '../skills/nonogram-md/scripts/lib/layout.mjs';
import { renderBook, renderPreview } from '../skills/nonogram-md/scripts/lib/render.mjs';
import { contrastOn } from '../skills/nonogram-md/scripts/lib/svg.mjs';
import { textDir, langDir, esc, listOf } from '../skills/nonogram-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/nonogram-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../skills/nonogram-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const heart = { title: 'Heart', grid: ['.#.#.', '#####', '#####', '.###.', '..#..'] };
const base = { title: 'Small pictures', puzzles: [heart] };
const cells = (grid, palette) => parseGrid({ grid, palette }).cells;

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) {
    const { errors, stats } = validate(load(f));
    assert.deepEqual(errors, [], f);
    assert.equal(stats.puzzles, load(f).puzzles.length, f);
  }
});

test('parseGrid reads "#" and ".", palettes, and reports bad grids', () => {
  assert.deepEqual(cells(['#.', '.#']), [[1, 0], [0, 1]]);
  assert.deepEqual(cells(['ab', '.a'], { a: '#ff0000', b: { colour: '#00F', name: 'Blue' } }), [[1, 2], [0, 1]]);
  const named = parseGrid({ grid: ['ab'], palette: { a: '#ff0000', b: { colour: '#00F', name: 'Blue' } } });
  assert.deepEqual(named.colours, ['#ff0000', '#00f']);
  assert.deepEqual(named.names, ['', 'Blue']);
  assert.match(parseGrid({ grid: ['#.', '#'] }).errors.join(), /row 2 has 1 cells; every row needs 2/);
  assert.match(parseGrid({ grid: ['#x'] }).errors.join(), /uses "x"/);
  assert.match(parseGrid({ grid: ['..', '..'] }).errors.join(), /no filled cells/);
  assert.match(parseGrid({ grid: ['#'.repeat(31)] }).errors.join(), /largest grid is 30x30/);
  assert.match(parseGrid({ grid: 'nope' }).errors.join(), /list of text rows/);
  assert.equal(hexColour('#12ab'), null);
  assert.equal(hexColour('red;}'), null);
});

test('clues: runs per line, with colours', () => {
  assert.deepEqual(lineClue([1, 1, 0, 1]), [{ n: 2, c: 1 }, { n: 1, c: 1 }]);
  assert.deepEqual(lineClue([1, 2, 2, 0]), [{ n: 1, c: 1 }, { n: 2, c: 2 }]);
  assert.deepEqual(lineClue([0, 0]), []);
  const clues = cluesOf(cells(heart.grid));
  assert.deepEqual(clues.rows.map((l) => l.map((r) => r.n)), [[1, 1], [5], [5], [3], [1]]);
  assert.deepEqual(clues.cols.map((l) => l.map((r) => r.n)), [[2], [4], [4], [4], [2]]);
});

test('the line solver fills what every placement shares', () => {
  // A run of 4 in 5 cells: the middle three are sure.
  assert.deepEqual(solveLine([3, 3, 3, 3, 3], [{ n: 4, c: 1 }]), [3, 2, 2, 2, 3]);
  // A full line and an empty line are decided at once.
  assert.deepEqual(solveLine([3, 3, 3], [{ n: 3, c: 1 }]), [2, 2, 2]);
  assert.deepEqual(solveLine([3, 3, 3], []), [1, 1, 1]);
  // A clue that cannot fit is a contradiction.
  assert.equal(solveLine([3, 3], [{ n: 3, c: 1 }]), null);
  // Two runs of different colours may touch; two of the same colour may not.
  assert.deepEqual(solveLine([7, 7], [{ n: 1, c: 1 }, { n: 1, c: 2 }]), [2, 4]);
  assert.equal(solveLine([3, 3], [{ n: 1, c: 1 }, { n: 1, c: 1 }]), null);
});

test('checkUnique: a picture with one solution passes, and solve gives it back', () => {
  const picture = cells(heart.grid);
  const proof = checkUnique(picture);
  assert.equal(proof.unique, true);
  assert.equal(proof.lineSolved, true);
  assert.deepEqual(solve(cluesOf(picture)).solutions, [picture]);
});

test('checkUnique: an ambiguous picture fails and names the rows and columns', () => {
  const proof = checkUnique(cells(['#.', '.#']));
  assert.equal(proof.unique, false);
  assert.deepEqual(proof.rows, [1, 2]);
  assert.deepEqual(proof.cols, [1, 2]);
  assert.deepEqual(proof.other, [[0, 1], [1, 0]]);
  // The swap sits in rows 3-4 and columns 3-4 of a larger picture.
  const bigger = checkUnique(cells(['##..', '##..', '..#.', '...#']));
  assert.equal(bigger.unique, false);
  // Which of the second pictures the search finds first does not matter: it must share the clues
  // and differ from the drawing in exactly the rows and columns reported.
  const g = cells(['##..', '##..', '..#.', '...#']);
  assert.deepEqual(cluesOf(bigger.other), cluesOf(g));
  const diff = [];
  g.forEach((row, r) => row.forEach((v, c) => { if (v !== bigger.other[r][c]) diff.push([r + 1, c + 1]); }));
  assert.deepEqual([...new Set(diff.map((d) => d[0]))], bigger.rows);
  assert.deepEqual([...new Set(diff.map((d) => d[1]))].sort(), bigger.cols);
});

test('checkUnique agrees with brute force on every 4x4 picture sampled', () => {
  // Count, for every 4x4 picture, how many pictures share its clues.
  const key = (grid) => JSON.stringify(cluesOf(grid));
  const all = [];
  const counts = new Map();
  for (let bits = 1; bits < 1 << 16; bits++) {
    const grid = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => (bits >> (r * 4 + c)) & 1));
    const k = key(grid);
    all.push([grid, k]);
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const r = rng(20261205);
  for (let i = 0; i < 400; i++) {
    const [grid, k] = all[Math.floor(r() * all.length)];
    assert.equal(checkUnique(grid).unique, counts.get(k) === 1, `picture ${JSON.stringify(grid)}`);
  }
});

test('checkUnique agrees with brute force on 3x3 pictures in two colours', () => {
  const key = (grid) => JSON.stringify(cluesOf(grid));
  const all = [];
  const counts = new Map();
  for (let n = 1; n < 3 ** 9; n++) {
    let rest = n;
    const grid = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => {
      const v = rest % 3;
      rest = Math.floor(rest / 3);
      return v;
    }));
    const k = key(grid);
    all.push([grid, k]);
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  for (const [grid, k] of all) {
    assert.equal(checkUnique(grid, { colours: 2 }).unique, counts.get(k) === 1, `picture ${JSON.stringify(grid)}`);
  }
});

test('the proof needs backtracking for some pictures, and says so', () => {
  // Line logic alone stalls here, yet the picture has one solution.
  const r = rng(7);
  let found = null;
  for (let i = 0; i < 4000 && !found; i++) {
    const grid = Array.from({ length: 6 }, () => Array.from({ length: 6 }, () => (r() < 0.5 ? 1 : 0)));
    if (grid.every((row) => row.every((v) => v === 0))) continue;
    const proof = checkUnique(grid);
    if (proof.unique && !proof.lineSolved) found = grid;
  }
  assert.ok(found, 'a picture that needs search exists in the sample');
  assert.deepEqual(solve(cluesOf(found)).solutions, [found]);
  const doc = { title: 'T', puzzles: [{ title: 'Hard', grid: found.map((row) => row.map((v) => (v ? '#' : '.')).join('')) }] };
  const { errors, warnings } = validate(doc);
  assert.deepEqual(errors, []);
  assert.match(warnings.join(), /line logic alone does not finish it/);
});

test('a search that runs out of budget is not called unique', () => {
  const proof = checkUnique(cells(load('ships-wheel.json').puzzles[0].grid), { budget: 0 });
  assert.equal(proof.unique, false);
  assert.equal(proof.exhausted, true);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base).errors, []);
  assert.deepEqual(validate(base).stats, { puzzles: 1, lineSolved: 1 });
  assert.match(validate({ puzzles: [heart] }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'T' }).errors.join(), /"puzzles" is required/);
  assert.match(validate({ title: 'T', puzzles: [] }).errors.join(), /"puzzles" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, author: 5 }).errors.join(), /"author" must be text/);
  assert.match(validate({ ...base, cover: 'yes' }).errors.join(), /"cover" must be true or false/);
  assert.match(validate({ ...base, perPage: 3 }).errors.join(), /"perPage" must be one of: 1, 2, 4/);
  assert.match(validate({ ...base, solutions: 'front' }).errors.join(), /"solutions" is "front"/);
  assert.match(validate({ ...base, labels: { puzle: 'x' } }).errors.join(), /unknown label "puzle"/);
  assert.match(validate({ ...base, labels: { puzzle: '' } }).errors.join(), /label "puzzle" must be text/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
  assert.match(validate({ title: 'T', puzzles: Array.from({ length: 61 }, () => heart) }).errors.join(), /61 puzzles; the limit is 60/);
});

test('validate: every puzzle problem names the puzzle', () => {
  const errors = (puzzle) => validate({ title: 'T', puzzles: [heart, puzzle] }).errors.join('\n');
  assert.match(errors({ grid: ['#'] }), /puzzle 2: "title" is required/);
  assert.match(errors({ title: 'A', grid: ['#'], hint: 'x' }), /puzzle 2 \("A"\): unknown field "hint"/);
  assert.match(errors({ title: 'A', grid: ['#.', '#'] }), /puzzle 2 \("A"\): grid row 2 has 1 cells/);
  assert.match(errors({ title: 'x'.repeat(61), grid: ['#'] }), /"title" has 61 characters; the limit is 60/);
  assert.match(errors({ title: 'A', grid: ['a'], palette: { a: 'red' } }), /palette colour for "a" must be a hex colour/);
  assert.match(errors({ title: 'A', grid: ['a'], palette: { ab: '#fff' } }), /palette key "ab" must be one character/);
  assert.match(errors({ title: 'A', grid: ['a'], palette: { '.': '#fff' } }), /palette key "\." must be one character/);
  assert.match(errors({ title: 'A', grid: ['a'], palette: {} }), /"palette" is empty/);
  assert.match(errors({ title: 'A', grid: ['a'], palette: { a: { colour: '#fff', tint: 1 } } }), /unknown field "tint"/);
  assert.match(errors({ title: 'A', grid: ['a'], palette: { a: { colour: '#fff', name: 'x'.repeat(21) } } }), /at most 20 characters/);
  assert.match(errors({ title: 'A', grid: ['abcdefg'], palette: Object.fromEntries([...'abcdefg'].map((k) => [k, '#123456'])) }), /7 colours; the limit is 6/);
  assert.match(errors('nope'), /puzzle 2 must be an object/);
});

test('validate fails a puzzle with several solutions and names its rows and columns', () => {
  const doc = { title: 'T', puzzles: [heart, { title: 'Checker', grid: ['##..', '##..', '..#.', '...#'] }] };
  const { errors, stats } = validate(doc);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /puzzle 2 \("Checker"\): the clues have more than one solution/);
  assert.match(errors[0], /differs in rows \d+ and \d+ and columns \d+ and \d+/);
  assert.equal(stats.lineSolved, 1);
  // The proof can be skipped, for callers that only need the shape checked.
  assert.deepEqual(validate(doc, { unique: false }).errors, []);
});

test('validate warns when the clue digits get too small for the paper', () => {
  // Thirty rows of fifteen single cells: the clue area is as deep as it gets.
  const stripes = { title: 'T', puzzles: [{ title: 'Stripes', grid: Array.from({ length: 30 }, () => '#.'.repeat(15)) }] };
  assert.deepEqual(validate({ ...stripes, paper: 'a4' }).errors, []);
  assert.deepEqual(validate({ ...stripes, paper: 'a4' }).warnings, []);
  assert.match(validate({ ...stripes, paper: 'a5' }).warnings.join(), /on A5 the clue digits print at/);
  assert.deepEqual(validate(load('ships-wheel.json')).warnings, []);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, author: '🦊'.repeat(80) }).errors, []);
  assert.equal(validate({ ...base, author: '🦊'.repeat(81) }).errors.length, 1);
});

test('layout: the clue area grows to fit the longest clue', () => {
  const short = buildModel(heart); // at most two runs per row, one per column
  assert.equal(short.rowDepth, 2);
  assert.equal(short.colDepth, 1);
  const long = buildModel({ grid: ['#.#.#.#.#.', '##########'] });
  assert.equal(long.rowDepth, 5);
  assert.ok(drawingUnits(long).left > drawingUnits(short).left);
  // Two-digit clues get wider lanes.
  assert.equal(short.clueW, 8);
  assert.equal(long.clueW, 10);
  // Without clues the drawing is the grid alone.
  assert.deepEqual(drawingUnits(short, false), { left: 0, top: 0, w: 50, h: 50 });
});

test('layout: a large puzzle gets a page of its own, so clues stay readable', () => {
  const big = buildModel(load('ships-wheel.json').puzzles[0]);
  const small = buildModel(heart);
  for (const id of PAPER_IDS) {
    assert.equal(readableShare(small, PAPERS[id], 4), 4, id);
    assert.equal(readableShare(big, PAPERS[id], 4), 1, id);
    assert.ok(cellSize(small, PAPERS[id], 4) >= MIN_CELL, id);
  }
  assert.equal(readableShare(small, PAPERS.a4, 2), 2);
  const doc = { title: 'T', perPage: 4, solutions: 'none', puzzles: [heart, heart, load('ships-wheel.json').puzzles[0], heart, heart, heart, heart, heart] };
  const pages = paginate(doc, doc.puzzles.map(buildModel), PAPERS.a4);
  assert.deepEqual(pages.map((p) => p.items), [[0, 1], [2], [3, 4, 5, 6], [7]]);
  assert.deepEqual(pages.map((p) => p.k), [2, 1, 4, 1]);
});

test('layout: page counts follow cover, perPage and solutions', () => {
  const ten = { title: 'T', puzzles: Array.from({ length: 10 }, () => heart) };
  const count = (extra) => pageCount({ ...ten, ...extra }, PAPERS.a4);
  assert.equal(count({}), 10 + 2); // one per page, six solutions per page
  assert.equal(count({ solutions: 'none' }), 10);
  assert.equal(count({ solutions: 'back' }), 20);
  assert.equal(count({ perPage: 4 }), 3 + 2);
  assert.equal(count({ perPage: 2, cover: true }), 1 + 5 + 2);
  assert.equal(pageCount(load('fox.json'), PAPERS.a4), 2);
  assert.equal(pageCount(load('first-puzzles.json'), PAPERS.a4), 6);
});

test('render: every theme renders every example on every paper', () => {
  assert.equal(THEME_IDS.length, 5);
  assert.ok(THEMES[DEFAULT_THEME]);
  for (const f of examples) {
    const doc = load(f);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        const html = renderBook(doc, { theme, paper });
        const pages = (html.match(/<section class="page /g) || []).length;
        assert.equal(pages, pageCount(doc, PAPERS[paper]), `${f} ${theme} ${paper}`);
        assert.ok(html.includes(`theme-${theme}`));
        assert.ok(html.includes(`@page{size:${PAPERS[paper].w}mm ${PAPERS[paper].h}mm`));
      }
    }
  }
});

test('render: clues, 5x5 guide lines, and the picture only in the solution', () => {
  const doc = { title: 'T', solutions: 'none', puzzles: [{ title: 'Ten', grid: load('first-puzzles.json').puzzles[8].grid }] };
  const puzzle = renderBook(doc);
  assert.match(puzzle, /class="ng-line5"/);
  assert.match(puzzle, /class="ng-clue"[^>]*>10</);
  assert.doesNotMatch(puzzle, /class="ng-fill/, 'a puzzle page shows no filled cell');
  assert.doesNotMatch(puzzle, /class="page[^"]*is-solutions/);
  const withBack = renderBook({ ...doc, solutions: 'back' });
  assert.match(withBack, /class="page[^"]*is-solutions/);
  assert.match(withBack, /class="ng-fill ng-ink"/);
  // A 5x5 grid has no inner line at a multiple of five.
  assert.doesNotMatch(renderBook({ ...base, solutions: 'none' }), /class="ng-line5"/);
  // An empty line shows a zero.
  assert.match(renderBook({ title: 'T', puzzles: [{ title: 'Gap', grid: ['#', '.', '#'] }] }), /class="ng-clue"[^>]*>0</);
});

test('render: colour puzzles draw coloured clue chips, fills and a key', () => {
  const html = renderBook(load('fox.json'));
  assert.match(html, /class="ng-chip"[^>]*fill="#f47b20"/);
  assert.match(html, /class="ng-fill"[^>]*fill="#22272b"/);
  assert.match(html, /<i style="background:#f47b20"><\/i>Orange/);
  assert.equal(contrastOn('#ffffff'), '#111111');
  assert.equal(contrastOn('#000'), '#ffffff');
});

test('render: labels can be translated', () => {
  const html = renderBook({ ...base, labels: { puzzle: 'Rätsel', solutions: 'Lösungen' } });
  assert.match(html, />Rätsel</);
  assert.match(html, />Lösungen</);
  assert.match(html, new RegExp(`>${DEFAULT_LABELS.solution}<`));
});

test('render: right-to-left and non-Latin text', () => {
  const ar = renderBook(load('small-pictures-ar.json'));
  assert.match(ar, /<html lang="ar" dir="rtl"/);
  assert.ok(ar.includes('ألغاز الصور الصغيرة'));
  assert.match(ar, /<svg[^>]*direction="ltr"/, 'the grid itself never mirrors');
  const ja = renderBook(load('oekaki-ja.json'));
  assert.match(ja, /<html lang="ja" dir="ltr"/);
  assert.ok(ja.includes('富士山') && ja.includes('問題'));
  assert.match(renderBook({ ...base, title: 'חידות', lang: 'he' }), /dir="rtl"/);
  assert.match(renderBook({ ...base, title: 'Żółw и Ёж' }), /Żółw и Ёж/);
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123'), 'auto');
  assert.equal(esc('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
  assert.equal(listOf([1, 2, 5]), '1, 2 and 5');
});

test('render: preview shows the first puzzle page in three themes by default', () => {
  const html = renderPreview(load('first-puzzles.json'));
  assert.equal((html.match(/<figure class="preview"/g) || []).length, 3);
  assert.ok(html.includes('theme-playroom'), "the document's own theme comes first");
  assert.equal((renderPreview(base, { themes: THEME_IDS }).match(/<figure class="preview"/g) || []).length, 5);
  assert.throws(() => renderBook(base, { theme: 'neon' }), /unknown theme "neon"/);
  assert.throws(() => renderBook(base, { paper: 'a3' }), /unknown paper "a3"/);
});

test('render: --no-webfonts leaves the font link out', () => {
  assert.match(renderBook(base), /fonts\.googleapis\.com/);
  assert.doesNotMatch(renderBook(base, { webfonts: false }), /fonts\.googleapis\.com/);
});

test('the schema, its copy in the skill, and the validator agree', () => {
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema', 'nonogram-md.schema.json'), 'utf8'));
  const copy = JSON.parse(fs.readFileSync(path.join(root, 'skills', 'nonogram-md', 'schema.json'), 'utf8'));
  assert.deepEqual(copy, schema);
  const p = schema.properties;
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(p.theme.enum, THEME_IDS);
  assert.equal(p.theme.default, DEFAULT_THEME);
  assert.deepEqual(p.paper.enum, PAPER_IDS);
  assert.deepEqual(p.perPage.enum, PER_PAGE);
  assert.deepEqual(p.solutions.enum, SOLUTIONS);
  for (const [key, max] of Object.entries(LIMITS)) assert.equal(p[key].maxLength, max, key);
  assert.deepEqual(Object.keys(p.labels.properties), LABEL_KEYS);
  for (const key of LABEL_KEYS) {
    assert.equal(p.labels.properties[key].maxLength, LABEL_MAX);
    assert.equal(p.labels.properties[key].default, DEFAULT_LABELS[key]);
  }
  const puzzle = p.puzzles.items.properties;
  assert.equal(p.puzzles.maxItems, MAX_PUZZLES);
  assert.equal(puzzle.title.maxLength, PUZZLE_TITLE_MAX);
  assert.equal(puzzle.grid.maxItems, 30);
  assert.equal(puzzle.grid.items.maxLength, 30);
  assert.equal(puzzle.palette.maxProperties, MAX_COLOURS);
  assert.equal(puzzle.palette.additionalProperties.anyOf[1].properties.name.maxLength, COLOUR_NAME_MAX);
  // Every field the validator knows is in the schema, and the other way round.
  const known = Object.keys(p);
  for (const key of known) assert.doesNotMatch(validate({ ...base, [key]: base[key] ?? undefined }).errors.join(), /unknown field/);
  assert.match(validate({ ...base, extra: 1 }).errors.join(), /unknown field "extra"/);
});
