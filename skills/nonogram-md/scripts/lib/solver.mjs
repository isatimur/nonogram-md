// Nonogram logic: read a picture, derive its clues, and prove the clues have
// exactly one solution. A line solver runs first; backtracking covers what
// line logic cannot decide. Colour puzzles follow the usual rule: runs of the
// same colour need a gap, runs of different colours may touch.

export const MAX_SIZE = 30;
export const EMPTY_CHARS = '. ';
export const INK_CHAR = '#';
/** Search steps the proof may spend on one puzzle before it gives up. */
export const DEFAULT_BUDGET = 20000;

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** A safe CSS colour: the value when it is a hex colour, or null. */
export function hexColour(value) {
  return typeof value === 'string' && HEX.test(value) ? value.toLowerCase() : null;
}

/**
 * Read a puzzle's text grid.
 * Returns { rows, cols, cells, colours, names, errors }. cells[r][c] is 0 for
 * empty or a colour number from 1. colours[n - 1] is the hex colour, or null
 * for the theme's own ink. A palette value is a hex colour, or an object
 * { colour, name }. errors is a list of plain messages.
 */
export function parseGrid(puzzle) {
  const errors = [];
  const grid = puzzle?.grid;
  const palette = puzzle?.palette;
  const hasPalette = palette && typeof palette === 'object' && !Array.isArray(palette);
  const keys = hasPalette ? Object.keys(palette) : [INK_CHAR];
  const entry = (k) => (palette[k] && typeof palette[k] === 'object' ? palette[k] : { colour: palette[k] });
  const colours = hasPalette ? keys.map((k) => hexColour(entry(k).colour)) : [null];
  const names = hasPalette ? keys.map((k) => (typeof entry(k).name === 'string' ? entry(k).name : '')) : [''];
  const empty = { rows: 0, cols: 0, cells: [], colours, names, errors };
  if (!Array.isArray(grid) || grid.length === 0 || grid.some((row) => typeof row !== 'string')) {
    errors.push('"grid" must be a list of text rows, such as ["#.#", ".#.", "#.#"]');
    return empty;
  }
  const lines = grid.map((row) => [...row]);
  const cols = Math.max(...lines.map((l) => l.length));
  if (grid.length > MAX_SIZE || cols > MAX_SIZE) {
    errors.push(`the grid is ${cols}x${grid.length}; the largest grid is ${MAX_SIZE}x${MAX_SIZE}`);
    return empty;
  }
  if (cols === 0) {
    errors.push('"grid" rows are empty; draw the picture with "#" for filled and "." for empty');
    return empty;
  }
  const cells = [];
  const unknown = new Set();
  lines.forEach((line, r) => {
    if (line.length !== cols) errors.push(`grid row ${r + 1} has ${line.length} cells; every row needs ${cols}`);
    const out = new Array(cols).fill(0);
    line.forEach((ch, c) => {
      if (EMPTY_CHARS.includes(ch)) return;
      const k = keys.indexOf(ch);
      if (k === -1) unknown.add(ch);
      else out[c] = k + 1;
    });
    cells.push(out);
  });
  if (unknown.size) {
    const allowed = hasPalette ? `the palette keys ${keys.map((k) => `"${k}"`).join(', ')}` : '"#" for filled';
    const shown = [...unknown].slice(0, 6).map((ch) => JSON.stringify(ch)).join(', ');
    errors.push(`the grid uses ${shown}; use "." for empty and ${allowed}`);
  }
  if (!errors.length && cells.every((row) => row.every((v) => v === 0))) {
    errors.push('the grid has no filled cells; fill at least one');
  }
  return { rows: cells.length, cols, cells, colours, names, errors };
}

/** The runs in one line: [{ n, c }] with length n and colour number c. */
export function lineClue(line) {
  const out = [];
  for (let i = 0; i < line.length; ) {
    const c = line[i];
    let j = i;
    while (j < line.length && line[j] === c) j++;
    if (c !== 0) out.push({ n: j - i, c });
    i = j;
  }
  return out;
}

/** Row and column clues of a filled grid. */
export function cluesOf(cells) {
  const cols = cells[0].length;
  return {
    rows: cells.map(lineClue),
    cols: Array.from({ length: cols }, (_, c) => lineClue(cells.map((row) => row[c]))),
  };
}

/**
 * Solve one line. dom[i] is a bit mask of the values cell i may still take
 * (bit 0 is empty, bit c is colour c). Returns the tightened masks, or null
 * when the clue cannot fit.
 */
export function solveLine(dom, clue) {
  const n = dom.length;
  const k = clue.length;
  const can = (i, v) => (dom[i] >> v) & 1;
  // free[j][s]: block j fits at cells s .. s + len - 1.
  const free = clue.map(({ n: len, c }) => {
    const row = new Uint8Array(n + 1);
    for (let s = 0; s + len <= n; s++) {
      let ok = 1;
      for (let i = s; i < s + len; i++) if (!can(i, c)) { ok = 0; break; }
      row[s] = ok;
    }
    return row;
  });
  const same = (j) => j > 0 && clue[j - 1].c === clue[j].c;
  // f[j][i]: the first j blocks fit in cells 0 .. i - 1.
  const f = Array.from({ length: k + 1 }, () => new Uint8Array(n + 1));
  f[0][0] = 1;
  for (let i = 1; i <= n; i++) f[0][i] = f[0][i - 1] && can(i - 1, 0);
  const pre = (j, s) => (same(j) ? s >= 1 && can(s - 1, 0) && f[j][s - 1] : f[j][s]);
  for (let j = 1; j <= k; j++) {
    const len = clue[j - 1].n;
    for (let i = 1; i <= n; i++) {
      let ok = f[j][i - 1] && can(i - 1, 0);
      if (!ok && i >= len && free[j - 1][i - len] && pre(j - 1, i - len)) ok = 1;
      f[j][i] = ok ? 1 : 0;
    }
  }
  if (!f[k][n]) return null;
  // g[j][i]: blocks j .. k - 1 fit in cells i .. n - 1.
  const g = Array.from({ length: k + 1 }, () => new Uint8Array(n + 2));
  g[k][n] = 1;
  for (let i = n - 1; i >= 0; i--) g[k][i] = g[k][i + 1] && can(i, 0);
  const post = (j, e) => (j < k - 1 && clue[j + 1].c === clue[j].c ? e < n && can(e, 0) && g[j + 1][e + 1] : g[j + 1][e]);
  for (let j = k - 1; j >= 0; j--) {
    const len = clue[j].n;
    for (let i = n - 1; i >= 0; i--) {
      let ok = g[j][i + 1] && can(i, 0);
      if (!ok && i + len <= n && free[j][i] && post(j, i + len)) ok = 1;
      g[j][i] = ok ? 1 : 0;
    }
  }
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    if (!can(i, 0)) continue;
    for (let j = 0; j <= k; j++) if (f[j][i] && g[j][i + 1]) { out[i] |= 1; break; }
  }
  for (let j = 0; j < k; j++) {
    const { n: len, c } = clue[j];
    for (let s = 0; s + len <= n; s++) {
      if (free[j][s] && pre(j, s) && post(j, s + len)) for (let i = s; i < s + len; i++) out[i] |= 1 << c;
    }
  }
  return out;
}

const single = (mask) => (mask & (mask - 1)) === 0;

/** Run the line solver over rows and columns until nothing changes. False on a contradiction. */
function propagate(dom, clues, R, C) {
  const dirtyRows = new Set(Array.from({ length: R }, (_, r) => r));
  const dirtyCols = new Set(Array.from({ length: C }, (_, c) => c));
  while (dirtyRows.size || dirtyCols.size) {
    for (const r of dirtyRows) {
      dirtyRows.delete(r);
      const next = solveLine(dom[r], clues.rows[r]);
      if (!next) return false;
      for (let c = 0; c < C; c++) {
        if (next[c] !== dom[r][c]) {
          dom[r][c] = next[c];
          dirtyCols.add(c);
        }
      }
    }
    for (const c of dirtyCols) {
      dirtyCols.delete(c);
      const line = dom.map((row) => row[c]);
      const next = solveLine(line, clues.cols[c]);
      if (!next) return false;
      for (let r = 0; r < R; r++) {
        if (next[r] !== dom[r][c]) {
          dom[r][c] = next[r];
          dirtyRows.add(r);
        }
      }
    }
  }
  return true;
}

/**
 * Find up to `limit` solutions of a set of clues.
 * Returns { solutions, lineSolved, exhausted }:
 *   lineSolved  line logic alone finished the grid;
 *   exhausted   the search ran out of budget, so the count is not proven.
 */
export function solve(clues, { colours = 1, limit = 2, budget = DEFAULT_BUDGET } = {}) {
  const R = clues.rows.length;
  const C = clues.cols.length;
  const all = (1 << (colours + 1)) - 1;
  const start = Array.from({ length: R }, () => new Array(C).fill(all));
  const solutions = [];
  let steps = 0;
  let exhausted = false;
  let lineSolved = false;

  const search = (dom, depth) => {
    if (solutions.length >= limit || exhausted) return;
    if (++steps > budget) {
      exhausted = true;
      return;
    }
    if (!propagate(dom, clues, R, C)) return;
    // Branch on the open cell with the fewest values left.
    let best = null;
    let bestBits = 99;
    for (let r = 0; r < R && bestBits > 2; r++) {
      for (let c = 0; c < C; c++) {
        const m = dom[r][c];
        if (single(m)) continue;
        let bits = 0;
        for (let v = m; v; v &= v - 1) bits++;
        if (bits < bestBits) {
          bestBits = bits;
          best = [r, c];
          if (bits === 2) break;
        }
      }
    }
    if (!best) {
      if (depth === 0) lineSolved = true;
      solutions.push(dom.map((row) => row.map((m) => 31 - Math.clz32(m))));
      return;
    }
    const [r, c] = best;
    for (let v = 0; v <= colours; v++) {
      if (!((dom[r][c] >> v) & 1)) continue;
      const next = dom.map((row) => row.slice());
      next[r][c] = 1 << v;
      search(next, depth + 1);
      if (solutions.length >= limit || exhausted) return;
    }
  };
  search(start, 0);
  return { solutions, lineSolved, exhausted };
}

/**
 * Prove that a picture's clues lead back to that picture and nothing else.
 * Returns { unique, lineSolved, exhausted, rows, cols, other }: rows and cols
 * are the 1-based lines where a second solution differs from the picture,
 * and other is that second solution.
 */
export function checkUnique(cells, { colours = 1, budget = DEFAULT_BUDGET } = {}) {
  const { solutions, lineSolved, exhausted } = solve(cluesOf(cells), { colours, limit: 2, budget });
  const differs = (grid) => grid.some((row, r) => row.some((v, c) => v !== cells[r][c]));
  const other = solutions.find(differs) || null;
  if (!other) return { unique: !exhausted, lineSolved, exhausted, rows: [], cols: [], other: null };
  const rows = new Set();
  const cols = new Set();
  other.forEach((row, r) => row.forEach((v, c) => {
    if (v !== cells[r][c]) {
      rows.add(r + 1);
      cols.add(c + 1);
    }
  }));
  const sorted = (set) => [...set].sort((a, b) => a - b);
  return { unique: false, lineSolved, exhausted, rows: sorted(rows), cols: sorted(cols), other };
}
