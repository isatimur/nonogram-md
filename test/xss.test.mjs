// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderBook, renderPreview } from '../skills/nonogram-md/scripts/lib/render.mjs';
import { validate } from '../skills/nonogram-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/nonogram-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/nonogram-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</text></svg><b onmouseover=alert(1)>x</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const GRID = ['ab.', '.ab', 'bba'];
const PALETTE = { a: '#e0263c', b: '#2438d6' };

/** A document with one hostile string in one place. */
const SLOTS = {
  title: (s) => ({ title: s }),
  subtitle: (s) => ({ subtitle: s }),
  author: (s) => ({ author: s }),
  intro: (s) => ({ intro: s }),
  'puzzle title': (s) => ({ puzzles: [{ title: s, grid: GRID, palette: PALETTE }] }),
  'colour name': (s) => ({ puzzles: [{ title: 'P', grid: GRID, palette: { a: { colour: '#e0263c', name: s }, b: '#2438d6' } }] }),
  'palette colour': (s) => ({ puzzles: [{ title: 'P', grid: GRID, palette: { a: s, b: `#fff" onload="${s}` } }] }),
  'label puzzle': (s) => ({ labels: { puzzle: s } }),
  'label solution': (s) => ({ labels: { solution: s } }),
  'label solutions': (s) => ({ labels: { solutions: s } }),
  'label contents': (s) => ({ labels: { contents: s } }),
  'label colours': (s) => ({ labels: { colours: s } }),
};
const base = () => ({ title: 'T', cover: true, solutions: 'back', puzzles: [{ title: 'P', grid: GRID, palette: PALETTE }, { title: 'Q', grid: ['#.', '##'] }] });

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b|object|embed|a)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html.replace(/"[^"]*"/g, '""'), /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
  // Each drawing is one <svg> the engine wrote: none can be opened or closed by user text.
  assert.equal((html.match(/<svg\b/g) || []).length, (html.match(/<\/svg>/g) || []).length, `${label}: balanced svg`);
  assert.doesNotMatch(html, /<svg(?! class="(ng-svg|orn)[ "])/, `${label}: a foreign svg`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [slot, make] of Object.entries(SLOTS)) {
      const doc = { ...base(), ...make(attack) };
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderBook(doc, { theme, paper }), `${slot}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('a palette colour that is not a hex colour never reaches the page', () => {
  const doc = { ...base(), puzzles: [{ title: 'P', grid: ['a'], palette: { a: 'red" onload="alert(1)' } }] };
  assert.match(validate(doc).errors.join(), /must be a hex colour/);
  const html = renderBook(doc);
  assert.doesNotMatch(html, /onload/);
  assert.doesNotMatch(html, /fill="red/);
  assertSafe(html, 'palette');
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderBook({ ...base(), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  const doc = { ...base(), title: ATTACKS[0], author: ATTACKS[2], puzzles: [{ title: ATTACKS[1], grid: GRID, palette: { a: { colour: '#e0263c', name: ATTACKS[6] }, b: '#2438d6' } }] };
  assertSafe(renderPreview(doc, { themes: THEME_IDS }), 'preview');
});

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

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', 'svg', ' ', '\n', '\n\n', '#', 'مرحبا', 'שלום', '種', '🦊', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261205;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(12),
      subtitle: text(12),
      author: text(8),
      intro: text(40),
      cover: true,
      labels: { puzzle: text(4), solution: text(4), solutions: text(4), contents: text(4), colours: text(4) },
      puzzles: [
        { title: text(10), grid: GRID, palette: { a: { colour: '#e0263c', name: text(4) }, b: text(3) } },
        { title: text(10), grid: ['#.', '##'] },
      ],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderBook(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
