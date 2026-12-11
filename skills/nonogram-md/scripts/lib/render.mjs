// Render a nonogram document to one self-contained HTML file.
// The output is print-ready: @page matches the paper, every page is a fixed
// box in millimetres, and each puzzle is inline SVG sized before it is drawn.

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { GEOM, buildModel, paginate, cellSize, contentBox } from './layout.mjs';
import { puzzleSvg, ornamentSvg } from './svg.mjs';
import { DEFAULT_LABELS } from './validate.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dfe3e1;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:32px;padding:32px 16px}
body.is-preview{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-start}
.page{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  padding:${GEOM.mt}mm ${GEOM.mx}mm ${GEOM.mb}mm;background:var(--paper,#fff);color:var(--ink,#111);
  font-family:var(--body);font-size:calc(var(--k) * 10pt);line-height:1.3;box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 36px rgba(0,0,0,.14)}
.pg-head{flex:none;height:${GEOM.head}mm;display:flex;justify-content:space-between;align-items:flex-start;gap:6mm}
.pg-head span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pg-sec{flex:none;max-width:45%}
.slots{flex:none;display:grid;gap:${GEOM.gap}mm}
.slots-1{grid-template:1fr/1fr}
.slots-2{grid-template:1fr 1fr/1fr}
.slots-4{grid-template:1fr 1fr/1fr 1fr}
.slots-6{grid-template:1fr 1fr 1fr/1fr 1fr}
.ng{min-width:0;min-height:0;overflow:hidden;display:flex;align-items:flex-start;justify-content:center}
.ng-k1{align-items:center}
.ng-in{max-width:100%;display:flex;flex-direction:column}
.ng-cap{flex:none;height:${GEOM.cap}mm;display:flex;align-items:baseline;gap:.6em;white-space:nowrap;overflow:hidden}
.ng-title{min-width:0;overflow:hidden;text-overflow:ellipsis}
.ng-kind,.ng-size{flex:none}
.ng-svg{display:block;flex:none;margin:0 auto;overflow:visible}
.ng-paper{fill:var(--cell,#fff)}
.ng-band{fill:none}
.ng-line{fill:none;stroke:var(--line,#555);stroke-width:var(--t)}
.ng-line5{fill:none;stroke:var(--line5,#111);stroke-width:var(--b)}
.ng-frame{fill:none;stroke:var(--frame,#111);stroke-width:var(--f)}
.ng-ink{fill:var(--fill,#111)}
.ng-clue{fill:var(--clue,#111);font-family:var(--num);font-weight:var(--num-weight,600);text-anchor:middle;dominant-baseline:central;font-variant-numeric:tabular-nums}
.ng-key{flex:none;height:${GEOM.key}mm;display:flex;align-items:flex-end;gap:1em;white-space:nowrap;overflow:hidden;font-size:.8em}
.ng-key i{display:inline-block;width:1em;height:1em;border-radius:.2em;vertical-align:-.14em;margin-inline-end:.35em;border:.5pt solid rgba(0,0,0,.35)}
.ng-key span{flex:none}
.pg-foot{flex:none;height:${GEOM.foot}mm;display:flex;justify-content:center;align-items:flex-end}
.cover{padding:0}
.cover-in{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding:20mm 18mm 16mm;overflow:hidden}
.cover h1{overflow-wrap:anywhere}
.cover-intro{white-space:pre-line;overflow-wrap:anywhere}
.orn{display:block;width:100%;height:auto}
.toc{list-style:none;margin-top:auto;column-gap:10mm}
.toc.toc-2{columns:2}
.toc li{display:flex;align-items:baseline;gap:.6em;break-inside:avoid}
.toc-t{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.toc-dots{flex:1 1 auto;min-width:1em;border-bottom:1pt dotted currentColor;opacity:.45;transform:translateY(-.25em)}
.toc-n,.toc-s,.toc-p{flex:none;font-variant-numeric:tabular-nums}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .page{zoom:.5}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w)}
  body,body.is-preview{background:none;padding:0;display:block;min-height:0}
  .page{box-shadow:none;break-after:page;break-inside:avoid}
  .page:last-of-type{break-after:auto}
  .preview .page{zoom:1}
  .preview figcaption{display:none}
}`;

// Report whether every page holds its content. Runs again after web fonts
// load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.page,.cover-in,.ng').forEach(function(p){if(p.scrollHeight>p.clientHeight+1||p.scrollWidth>p.clientWidth+1)bad++;});var d=document.documentElement;d.setAttribute('data-pages',String(document.querySelectorAll('.page').length));d.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  // The two Noto faces cover Arabic and Hebrew. A browser fetches them only
  // when the page holds such text (Google Fonts splits files by script).
  const families = [...new Set([...themes.flatMap((t) => t.fonts || []), 'Noto+Sans+Arabic:wght@400;700', 'Noto+Sans+Hebrew:wght@400;700'])];
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const text = (value) => (typeof value === 'string' ? value : '');

function labelsOf(doc) {
  const own = doc.labels && typeof doc.labels === 'object' ? doc.labels : {};
  const out = { ...DEFAULT_LABELS };
  for (const key of Object.keys(DEFAULT_LABELS)) if (typeof own[key] === 'string' && own[key].trim()) out[key] = own[key];
  return out;
}

/** One puzzle or solution in its slot. Every user string is escaped here. */
function figure(puzzle, model, index, { paper, k, clues, solved, labels }) {
  const cellMm = cellSize(model, paper, k, clues);
  const kind = solved ? labels.solution : labels.puzzle;
  const size = `${model.cols}×${model.rows}`;
  const { svg, widthMm } = puzzleSvg(model, { cellMm, clues, solved, label: `${kind} ${index + 1}: ${text(puzzle.title)}, ${size}` });
  const key = model.colour
    ? `<p class="ng-key"><span class="ng-key-label" dir="auto">${esc(labels.colours)}</span>${model.colours
        .map((hex, n) => (hex ? `<span dir="auto"><i style="background:${hex}"></i>${esc(model.names[n] || hex)}</span>` : ''))
        .join('')}</p>`
    : '';
  return `<figure class="ng ng-k${k}${solved ? ' is-solution' : ''}"><div class="ng-in" style="width:${Math.max(widthMm, 60).toFixed(2)}mm">
<figcaption class="ng-cap"><span class="ng-kind"><span class="ng-kind-word" dir="auto">${esc(kind)}</span> <span class="ng-num">${index + 1}</span></span><span class="ng-title" dir="auto">${esc(text(puzzle.title))}</span><span class="ng-size">${size}</span></figcaption>
${svg}
${key}</div></figure>`;
}

function coverPage(doc, models, pages, style, theme, labels) {
  const first = new Map();
  for (const p of pages) if (p.type === 'puzzles') for (const i of p.items) first.set(i, p.number);
  const showToc = models.length > 1 && models.length <= 30;
  const toc = showToc
    ? `<p class="toc-head" dir="auto">${esc(labels.contents)}</p><ol class="toc${models.length > 8 ? ' toc-2' : ''}">${doc.puzzles
        .map(
          (puzzle, i) =>
            `<li><span class="toc-n">${String(i + 1).padStart(2, '0')}</span><span class="toc-t" dir="auto">${esc(text(puzzle.title))}</span><span class="toc-dots"></span><span class="toc-s">${models[i].cols}×${models[i].rows}</span><span class="toc-p">${first.get(i)}</span></li>`,
        )
        .join('')}</ol>`
    : '';
  return `<section class="page cover theme-${theme.id}" style="${style}"><div class="cover-in">
<div class="cover-orn">${ornamentSvg(text(doc.title))}</div>
<div class="cover-text"><h1 class="cover-title" dir="auto">${esc(text(doc.title))}</h1>
${doc.subtitle ? `<p class="cover-sub" dir="auto">${esc(text(doc.subtitle))}</p>` : ''}
${doc.author ? `<p class="cover-author" dir="auto">${esc(text(doc.author))}</p>` : ''}</div>
${doc.intro ? `<p class="cover-intro" dir="auto">${esc(text(doc.intro))}</p>` : ''}
${toc}</div></section>`;
}

/** Every page of the document as HTML sections. */
function pagesHtml(doc, theme, paper, { only } = {}) {
  const models = doc.puzzles.map(buildModel);
  const pages = paginate(doc, models, paper);
  const labels = labelsOf(doc);
  const box = contentBox(paper);
  const style = `--w:${paper.w}mm;--h:${paper.h}mm;--k:${(paper.w / 210).toFixed(4)}`;
  const list = only ? pages.filter(only).slice(0, 1) : pages;
  return list
    .map((p) => {
      if (p.type === 'cover') return coverPage(doc, models, pages, style, theme, labels);
      const solved = p.type === 'solutions';
      const figures = p.items.map((i) => figure(doc.puzzles[i], models[i], i, { paper, k: p.k, clues: p.clues, solved, labels })).join('\n');
      return `<section class="page theme-${theme.id} is-${p.type}" style="${style}">
<header class="pg-head"><span class="pg-title" dir="auto">${esc(text(doc.title))}</span><span class="pg-sec" dir="auto">${esc(solved ? labels.solutions : text(doc.author))}</span></header>
<div class="slots slots-${p.k}" style="height:${box.h.toFixed(2)}mm">
${figures}
</div>
<footer class="pg-foot"><span class="pg-no">${p.number}</span></footer>
</section>`;
    })
    .join('\n');
}

function page({ doc, themes, paper, body, webfonts, preview = false }) {
  const lang = text(doc.lang) || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(text(doc.title))}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${preview ? ' class="is-preview"' : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render the whole print-ready document. Options override the document's theme and paper. */
export function renderBook(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return page({ doc, themes: [t], paper: p, body: pagesHtml(doc, t, p), webfonts });
}

/** Render the first puzzle page in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes, paper, webfonts = true } = {}) {
  const ids = themes || [...new Set([doc.theme, ...THEME_IDS].filter((id) => THEMES[id]))].slice(0, 3);
  const list = ids.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const body = list
    .map((t) => `<figure class="preview">${pagesHtml(doc, t, p, { only: (pg) => pg.type === 'puzzles' })}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts, preview: true });
}
