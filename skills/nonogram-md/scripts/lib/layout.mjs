// Page geometry and pagination. Everything is computed in millimetres before
// any HTML exists, so the page count and every cell size are known up front.

import { parseGrid, cluesOf } from './solver.mjs';

/** Fixed page furniture, in millimetres. */
export const GEOM = { mx: 14, mt: 12, mb: 11, head: 9, foot: 7, gap: 7, cap: 11, key: 7 };
/** One grid cell is 10 drawing units. */
export const UNIT = 10;
/** Below this cell size a clue number is too small to read (about 6 pt). validate warns. */
export const MIN_CELL = 3.3;
/** A puzzle shares a page only while its cells stay at least this large (digits of about 7.5 pt). */
export const SHARE_CELL = 4.2;
/** Clue digits are this share of a cell. */
export const CLUE_RATIO = 0.62;
const MAX_CELL = { 1: 14, 2: 13, 4: 13, 6: 9 };
const PT_PER_MM = 72 / 25.4;

/** Everything the drawing needs to know about one puzzle. */
export function buildModel(puzzle) {
  const { rows, cols, cells, colours, names, errors } = parseGrid(puzzle);
  if (errors.length) throw new Error(errors.join('; '));
  const clues = cluesOf(cells);
  const all = [...clues.rows, ...clues.cols];
  const maxNumber = Math.max(1, ...all.flatMap((line) => line.map((run) => run.n)));
  return {
    rows,
    cols,
    cells,
    colours,
    names,
    clues,
    colour: colours.some((c) => c !== null),
    rowDepth: Math.max(1, ...clues.rows.map((line) => line.length)),
    colDepth: Math.max(1, ...clues.cols.map((line) => line.length)),
    clueW: maxNumber >= 10 ? 10 : 8,
    clueH: 8,
    pad: 2,
  };
}

/** Size of the drawing in units. The clue area grows with the longest clue. */
export function drawingUnits(model, clues = true) {
  const left = clues ? model.rowDepth * model.clueW + model.pad : 0;
  const top = clues ? model.colDepth * model.clueH + model.pad : 0;
  return { left, top, w: left + model.cols * UNIT, h: top + model.rows * UNIT };
}

/** The area inside the margins, header and footer. */
export function contentBox(paper) {
  return { w: paper.w - 2 * GEOM.mx, h: paper.h - GEOM.mt - GEOM.mb - GEOM.head - GEOM.foot };
}

/** The slot one puzzle gets when k puzzles share a page (k is 1, 2, 4 or 6). */
export function slotBox(paper, k) {
  const box = contentBox(paper);
  const colsOf = k >= 4 ? 2 : 1;
  const rowsOf = k === 6 ? 3 : k >= 2 ? 2 : 1;
  return { w: (box.w - (colsOf - 1) * GEOM.gap) / colsOf, h: (box.h - (rowsOf - 1) * GEOM.gap) / rowsOf };
}

/** The cell size in millimetres for a puzzle in a slot. */
export function cellSize(model, paper, k, clues = true) {
  const slot = slotBox(paper, k);
  const units = drawingUnits(model, clues);
  const margin = 2; // room for the frame stroke
  const availH = slot.h - GEOM.cap - (model.colour ? GEOM.key : 0) - 2;
  const fit = Math.min(slot.w / (units.w + margin), availH / (units.h + margin)) * UNIT;
  return Math.min(fit, MAX_CELL[k]);
}

/** Clue digit height in points for a cell size. */
export const cluePoints = (cellMm) => cellMm * CLUE_RATIO * PT_PER_MM;

const STEPS = [4, 2, 1];

/** The most puzzles per page (up to perPage) at which this puzzle stays readable. */
export function readableShare(model, paper, perPage) {
  for (const k of STEPS) {
    if (k <= perPage && (k === 1 || cellSize(model, paper, k) >= SHARE_CELL)) return k;
  }
  return 1;
}

function solutionShare(count) {
  if (count <= 1) return 1;
  if (count <= 2) return 2;
  if (count <= 4) return 4;
  return 6;
}

/**
 * Lay the document out as pages:
 *   { type: 'cover' }
 *   { type: 'puzzles' | 'solutions', k, items: [puzzle index], clues, number }
 * Large puzzles take a page of their own, whatever perPage says.
 */
export function paginate(doc, models, paper) {
  const perPage = [1, 2, 4].includes(doc.perPage) ? doc.perPage : 1;
  const mode = doc.solutions || 'end';
  const pages = [];
  if (doc.cover) pages.push({ type: 'cover' });
  for (let i = 0; i < models.length; ) {
    let k = readableShare(models[i], paper, perPage);
    const items = [i];
    for (let j = i + 1; j < models.length; j++) {
      const share = Math.min(k, readableShare(models[j], paper, perPage));
      if (items.length + 1 > share) break;
      items.push(j);
      k = share;
    }
    // A page laid out for four that holds one or two puzzles uses the roomier layout.
    const used = items.length === 1 ? 1 : items.length === 2 ? 2 : k;
    pages.push({ type: 'puzzles', k: used, items, clues: true });
    if (mode === 'back') pages.push({ type: 'solutions', k: used, items, clues: true });
    i += items.length;
  }
  if (mode === 'end') {
    const k = solutionShare(models.length);
    for (let i = 0; i < models.length; i += k) {
      pages.push({ type: 'solutions', k, items: models.slice(i, i + k).map((_, j) => i + j), clues: k === 1 });
    }
  }
  pages.forEach((p, n) => (p.number = n + 1));
  return pages;
}

/** How many pages a valid document prints on. */
export function pageCount(doc, paper) {
  return paginate(doc, doc.puzzles.map(buildModel), paper).length;
}
