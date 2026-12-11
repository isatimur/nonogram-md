// Validate a nonogram document. Zero dependencies: this mirrors
// schema/nonogram-md.schema.json, and test/engine.test.mjs keeps the two in step.
// On top of the schema it proves that every puzzle has exactly one solution.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './papers.mjs';
import { charCount, listOf } from './text.mjs';
import { parseGrid, checkUnique, hexColour, MAX_SIZE, EMPTY_CHARS } from './solver.mjs';
import { buildModel, cellSize, cluePoints, MIN_CELL } from './layout.mjs';

export const LIMITS = { title: 80, subtitle: 120, author: 80, intro: 500 };
export const PUZZLE_TITLE_MAX = 60;
export const LABEL_MAX = 30;
export const COLOUR_NAME_MAX = 20;
export const MAX_PUZZLES = 60;
export const MAX_COLOURS = 6;
export const REQUIRED = ['title', 'puzzles'];
export const PER_PAGE = [1, 2, 4];
export const SOLUTIONS = ['end', 'back', 'none'];
export const LABEL_KEYS = ['puzzle', 'solution', 'solutions', 'contents', 'colours'];
export const DEFAULT_LABELS = { puzzle: 'Puzzle', solution: 'Solution', solutions: 'Solutions', contents: 'Puzzles', colours: 'Colours' };
const FIELDS = ['$schema', 'title', 'subtitle', 'author', 'intro', 'theme', 'paper', 'lang', 'cover', 'perPage', 'solutions', 'labels', 'puzzles'];
const PUZZLE_FIELDS = ['title', 'grid', 'palette'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

function checkPalette(palette, where, errors) {
  if (!isObject(palette)) {
    errors.push(`${where}: "palette" must be an object such as { "o": "#f47b20", "k": "#22262a" }`);
    return false;
  }
  const keys = Object.keys(palette);
  let ok = true;
  const fail = (msg) => {
    errors.push(`${where}: ${msg}`);
    ok = false;
  };
  if (keys.length === 0) fail('"palette" is empty; give at least one colour, or remove it and draw with "#"');
  if (keys.length > MAX_COLOURS) fail(`"palette" has ${keys.length} colours; the limit is ${MAX_COLOURS}`);
  for (const key of keys) {
    if (charCount(key) !== 1 || EMPTY_CHARS.includes(key)) {
      fail(`palette key ${JSON.stringify(key)} must be one character, and not "." or a space`);
      continue;
    }
    const value = palette[key];
    const colour = isObject(value) ? value.colour : value;
    if (!hexColour(colour)) fail(`palette colour for "${key}" must be a hex colour such as "#f47b20"`);
    if (isObject(value)) {
      for (const k of Object.keys(value)) if (k !== 'colour' && k !== 'name') fail(`palette entry "${key}" has an unknown field "${k}" (allowed: colour, name)`);
      if (value.name !== undefined && (typeof value.name !== 'string' || charCount(value.name) > COLOUR_NAME_MAX)) {
        fail(`palette name for "${key}" must be text of at most ${COLOUR_NAME_MAX} characters`);
      }
    }
  }
  return ok;
}

/**
 * Check a document. Returns { errors, warnings, stats }; errors block rendering.
 * Pass { unique: false } to skip the one-solution proof.
 */
export function validate(doc, { unique = true, budget } = {}) {
  const errors = [];
  const warnings = [];
  const stats = { puzzles: 0, lineSolved: 0 };
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings, stats };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.title !== 'string' || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'subtitle', 'author', 'intro', 'theme', 'paper', 'lang', 'solutions']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) {
      errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
    }
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) {
    errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  }
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) {
    errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  }
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) {
    errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  }
  if (doc.cover !== undefined && typeof doc.cover !== 'boolean') errors.push('"cover" must be true or false');
  if (doc.perPage !== undefined && !PER_PAGE.includes(doc.perPage)) errors.push(`"perPage" must be one of: ${PER_PAGE.join(', ')}`);
  if (typeof doc.solutions === 'string' && !SOLUTIONS.includes(doc.solutions)) {
    errors.push(`"solutions" is "${doc.solutions}"; use one of: ${SOLUTIONS.join(', ')}`);
  }
  if (doc.labels !== undefined) {
    if (!isObject(doc.labels)) errors.push('"labels" must be an object such as { "puzzle": "Puzzle", "solution": "Solution" }');
    else {
      for (const [key, value] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(key)) errors.push(`unknown label "${key}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof value !== 'string' || value.trim() === '' || charCount(value) > LABEL_MAX) {
          errors.push(`label "${key}" must be text of 1 to ${LABEL_MAX} characters`);
        }
      }
    }
  }

  if (!Array.isArray(doc.puzzles) || doc.puzzles.length === 0) {
    errors.push('"puzzles" is required: a list with at least one puzzle, each with a "title" and a "grid"');
    return { errors, warnings, stats };
  }
  if (doc.puzzles.length > MAX_PUZZLES) errors.push(`"puzzles" has ${doc.puzzles.length} puzzles; the limit is ${MAX_PUZZLES}`);
  const paper = PAPERS[doc.paper] || PAPERS[DEFAULT_PAPER];

  doc.puzzles.slice(0, MAX_PUZZLES).forEach((puzzle, i) => {
    const name = typeof puzzle?.title === 'string' && puzzle.title.trim() ? ` ("${puzzle.title.trim().slice(0, 40)}")` : '';
    const where = `puzzle ${i + 1}${name}`;
    if (!isObject(puzzle)) return void errors.push(`puzzle ${i + 1} must be an object with a "title" and a "grid"`);
    const before = errors.length;
    for (const key of Object.keys(puzzle)) {
      if (!PUZZLE_FIELDS.includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: ${PUZZLE_FIELDS.join(', ')})`);
    }
    if (typeof puzzle.title !== 'string' || puzzle.title.trim() === '') errors.push(`${where}: "title" is required and must be non-empty text`);
    else if (charCount(puzzle.title) > PUZZLE_TITLE_MAX) errors.push(`${where}: "title" has ${charCount(puzzle.title)} characters; the limit is ${PUZZLE_TITLE_MAX}`);
    if (puzzle.palette !== undefined && !checkPalette(puzzle.palette, where, errors)) return;
    const parsed = parseGrid(puzzle);
    for (const e of parsed.errors) errors.push(`${where}: ${e}`);
    if (errors.length > before) return;
    stats.puzzles++;

    if (unique) {
      const proof = checkUnique(parsed.cells, { colours: parsed.colours.length, ...(budget ? { budget } : {}) });
      if (proof.other) {
        errors.push(
          `${where}: the clues have more than one solution. A second picture differs in row${proof.rows.length > 1 ? 's' : ''} ${listOf(proof.rows)} ` +
            `and column${proof.cols.length > 1 ? 's' : ''} ${listOf(proof.cols)}. Change a cell in those lines and validate again.`,
        );
      } else if (proof.exhausted) {
        errors.push(`${where}: the search could not prove one solution within its budget. Give the picture larger solid areas and validate again.`);
      } else if (proof.lineSolved) stats.lineSolved++;
      else warnings.push(`${where} has one solution, but line logic alone does not finish it: the solver needs trial and error.`);
    }
    const cell = cellSize(buildModel(puzzle), paper, 1);
    if (cell < MIN_CELL) {
      warnings.push(`${where}: on ${paper.label} the clue digits print at ${cluePoints(cell).toFixed(1)} pt. Use a larger paper or a smaller grid (the largest is ${MAX_SIZE}x${MAX_SIZE}).`);
    }
  });
  return { errors, warnings, stats };
}
