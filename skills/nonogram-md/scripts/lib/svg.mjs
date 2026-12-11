// Draw one puzzle as inline SVG: clues, grid, 5x5 guide lines and, for a
// solution, the filled cells. Themes style it through the ng-* classes.

import { esc } from './text.mjs';
import { UNIT, CLUE_RATIO, drawingUnits } from './layout.mjs';

const n2 = (v) => String(Math.round(v * 100) / 100);

/** Black or white, whichever reads better on a hex colour. */
export function contrastOn(hex) {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#111111' : '#ffffff';
}

/**
 * The SVG for one puzzle.
 *   cellMm  size of one cell on paper, which sets the printed size and the line weights
 *   clues   draw the clue area
 *   solved  fill the picture in
 *   label   accessible name (plain text, escaped here)
 */
export function puzzleSvg(model, { cellMm, clues = true, solved = false, label = '' }) {
  const { rows, cols, clueW, clueH, pad } = model;
  const { left, top, w, h } = drawingUnits(model, clues);
  const m = 1;
  const mm = (units) => n2((units / UNIT) * cellMm);
  const stroke = (millimetres) => n2((millimetres / cellMm) * UNIT);
  const out = [];
  out.push(
    `<svg class="ng-svg${model.colour ? ' ng-colour' : ''}${solved ? ' ng-solved' : ''}" xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${w + 2 * m} ${h + 2 * m}"` +
      ` width="${mm(w + 2 * m)}mm" height="${mm(h + 2 * m)}mm" style="--t:${stroke(0.16)};--b:${stroke(0.42)};--f:${stroke(0.62)}" direction="ltr" role="img" aria-label="${esc(label)}">`,
  );
  out.push(`<rect class="ng-paper" x="${left}" y="${top}" width="${cols * UNIT}" height="${rows * UNIT}"/>`);

  if (clues) {
    // Alternate lanes behind the clues, so the eye can follow a long row.
    for (let r = 0; r < rows; r++) {
      out.push(`<rect class="ng-band${r % 2 ? ' ng-band-odd' : ''}" x="0" y="${top + r * UNIT}" width="${left - pad}" height="${UNIT}"/>`);
    }
    for (let c = 0; c < cols; c++) {
      out.push(`<rect class="ng-band${c % 2 ? ' ng-band-odd' : ''}" x="${left + c * UNIT}" y="0" width="${UNIT}" height="${top - pad}"/>`);
    }
    const size = n2(UNIT * CLUE_RATIO);
    const number = (run, x, y) => {
      const hex = model.colours[run.c - 1];
      if (!hex) return `<text class="ng-clue" x="${n2(x)}" y="${n2(y)}" font-size="${size}">${run.n}</text>`;
      const cw = clueW - 1.4;
      const ch = clueH - 1.4;
      return (
        `<rect class="ng-chip" x="${n2(x - cw / 2)}" y="${n2(y - ch / 2)}" width="${n2(cw)}" height="${n2(ch)}" rx="1.3" fill="${hex}"/>` +
        `<text class="ng-clue ng-clue-chip" x="${n2(x)}" y="${n2(y)}" font-size="${n2(size * 0.92)}" style="fill:${contrastOn(hex)}">${run.n}</text>`
      );
    };
    const zero = { n: 0, c: 0 };
    model.clues.rows.forEach((line, r) => {
      const runs = line.length ? line : [zero];
      runs.forEach((run, i) => {
        const x = left - pad - (runs.length - 1 - i + 0.5) * clueW;
        out.push(number(run, x, top + r * UNIT + UNIT / 2));
      });
    });
    model.clues.cols.forEach((line, c) => {
      const runs = line.length ? line : [zero];
      runs.forEach((run, i) => {
        const y = top - pad - (runs.length - 1 - i + 0.5) * clueH;
        out.push(number(run, left + c * UNIT + UNIT / 2, y));
      });
    });
  }

  if (solved) {
    model.cells.forEach((row, r) => {
      for (let c = 0; c < cols; ) {
        const v = row[c];
        let e = c;
        while (e < cols && row[e] === v) e++;
        if (v) {
          const hex = model.colours[v - 1];
          out.push(
            `<rect class="ng-fill${hex ? '' : ' ng-ink'}" x="${left + c * UNIT}" y="${top + r * UNIT}" width="${(e - c) * UNIT}" height="${UNIT}"${hex ? ` fill="${hex}"` : ''}/>`,
          );
        }
        c = e;
      }
    });
  }

  let thin = '';
  let bold = '';
  for (let c = 1; c < cols; c++) {
    const d = `M${left + c * UNIT} ${top}v${rows * UNIT}`;
    if (c % 5 === 0) bold += d;
    else thin += d;
  }
  for (let r = 1; r < rows; r++) {
    const d = `M${left} ${top + r * UNIT}h${cols * UNIT}`;
    if (r % 5 === 0) bold += d;
    else thin += d;
  }
  if (thin) out.push(`<path class="ng-line" d="${thin}"/>`);
  if (bold) out.push(`<path class="ng-line5" d="${bold}"/>`);
  out.push(`<rect class="ng-frame" x="${left}" y="${top}" width="${cols * UNIT}" height="${rows * UNIT}"/>`);
  out.push('</svg>');
  return { svg: out.join(''), widthMm: ((w + 2 * m) / UNIT) * cellMm, heightMm: ((h + 2 * m) / UNIT) * cellMm };
}

/** A small symmetric pixel ornament drawn from a seed text. It reveals no puzzle. */
export function ornamentSvg(seed, { cols = 21, rows = 5 } = {}) {
  let a = 2166136261;
  for (const ch of String(seed)) a = Math.imul(a ^ ch.codePointAt(0), 16777619) >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const half = Math.ceil(cols / 2);
  const out = [`<svg class="orn" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * UNIT} ${rows * UNIT}" aria-hidden="true">`];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < half; c++) {
      const roll = next();
      if (roll > 0.52) continue;
      const cls = roll < 0.14 ? 'orn-b' : 'orn-a';
      for (const x of new Set([c, cols - 1 - c])) {
        out.push(`<rect class="${cls}" x="${x * UNIT + 0.6}" y="${r * UNIT + 0.6}" width="${UNIT - 1.2}" height="${UNIT - 1.2}"/>`);
      }
    }
  }
  out.push('</svg>');
  return out.join('');
}
