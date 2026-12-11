// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/nonogram-md/scripts/nonogram-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'nonogram-md.mjs');
const ENGINE = path.join(root, 'skills', 'nonogram-md', 'scripts', 'nonogram-md.mjs');
const example = path.join(root, 'examples', 'fox.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nonogram-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const heart = { title: 'Heart', grid: ['.#.#.', '#####', '#####', '.###.', '..#..'] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0 and reports the proof', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid: 1 puzzle, with exactly one solution/);
  const book = run(['validate', path.join(root, 'examples', 'first-puzzles.json')]);
  assert.match(book.stdout, /10 puzzles, each with exactly one solution \(10 solved by line logic alone\)/);
});

test('validate: a bad file exits 1 and lists every problem', () => {
  const bad = run(['validate', write('bad.json', { title: '', theme: 'neon', extra: 1, puzzles: [heart] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify({ title: 'T', puzzles: [heart] }))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate: several solutions exit 1 and name the ambiguous rows and columns', () => {
  const file = write('twin.json', { title: 'T', puzzles: [{ title: 'Twin', grid: ['#.', '.#'] }] });
  const r = run(['validate', file]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /puzzle 1 \("Twin"\): the clues have more than one solution/);
  assert.match(r.stderr, /rows 1 and 2 and columns 1 and 2/);
  // render refuses the same file and writes nothing.
  assert.equal(run(['render', file]).status, 1);
  assert.ok(!fs.existsSync(path.join(tmp, 'twin.html')));
});

test('render writes the HTML file; theme and paper flags apply', () => {
  const out = path.join(tmp, 'out', 'book.html');
  const r = run(['render', example, '--theme', 'arcade', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme arcade, paper US Letter, 2 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="page theme-arcade is-puzzles"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', { title: 'T', puzzles: [heart] });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders three themes by default, or the chosen ones', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 theme previews \(mint, gazette, arcade\)/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview"/g) || []).length, 3);
  const two = run(['preview', example, '--themes', 'indigo,playroom', '--out', out]);
  assert.equal(two.status, 0, two.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview"/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'mint,neon']).status, 2);
  assert.equal(run(['preview', example, '--themes']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
