// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count.
// Every example x theme x paper must print on the pages the layout promises,
// and every clue digit must stay readable.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderBook } from '../skills/nonogram-md/scripts/lib/render.mjs';
import { validate } from '../skills/nonogram-md/scripts/lib/validate.mjs';
import { pageCount } from '../skills/nonogram-md/scripts/lib/layout.mjs';
import { PAPERS, PAPER_IDS } from '../skills/nonogram-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/nonogram-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** The smallest clue digit a page may print, in points. */
const MIN_CLUE_PT = 5.5;

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        yield {
          name: `${path.basename(file, '.json')}-${theme}-${paper}`,
          html: renderBook(doc, { theme, paper }),
          pages: pageCount(doc, PAPERS[paper]),
        };
      }
    }
  }
}

// The kit cannot know these: clue digits must be large enough to read, each
// drawing must sit inside its slot, and every puzzle needs its 5x5 guide lines.
export async function measure(page) {
  const found = await page.evaluate(() => {
    const out = { smallest: Infinity, outside: 0, unguided: 0, puzzles: 0 };
    for (const fig of document.querySelectorAll('.ng')) {
      const svg = fig.querySelector('svg');
      const box = fig.getBoundingClientRect();
      const s = svg.getBoundingClientRect();
      out.puzzles++;
      if (s.left < box.left - 1 || s.right > box.right + 1 || s.top < box.top - 1 || s.bottom > box.bottom + 1) out.outside++;
      for (const t of svg.querySelectorAll('.ng-clue')) out.smallest = Math.min(out.smallest, t.getBoundingClientRect().height);
      const frame = svg.querySelector('.ng-frame');
      const big = Number(frame.getAttribute('width')) > 50 || Number(frame.getAttribute('height')) > 50;
      if (big && !svg.querySelector('.ng-line5')) out.unguided++;
    }
    return out;
  });
  // getBoundingClientRect is in CSS pixels: 96 per inch, and a point is 1/72 inch.
  // The text box is about 1.2 times the digit size.
  const points = Number.isFinite(found.smallest) ? (found.smallest * 0.75) / 1.2 : 99;
  const ok = found.outside === 0 && found.unguided === 0 && points >= MIN_CLUE_PT;
  return {
    ok,
    note: `${found.puzzles} drawings, smallest clue ${points.toFixed(1)} pt${found.outside ? `, ${found.outside} outside their slot` : ''}${found.unguided ? `, ${found.unguided} without guide lines` : ''}`,
  };
}
