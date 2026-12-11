// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html   every example book in every theme
//   site/shots/<theme>.jpg                  the puzzle page of one picture, per theme
//   site/shots/hero-puzzle.jpg, hero-solved.jpg   the default theme's puzzle and solution pages
//   site/sitemap.xml                        the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderBook } from '../skills/nonogram-md/scripts/lib/render.mjs';
import { validate } from '../skills/nonogram-md/scripts/lib/validate.mjs';
import { THEME_IDS, DEFAULT_THEME } from '../skills/nonogram-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/nonogram-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
const tmpDir = path.join(root, '.cache', 'site-build');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir, tmpDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderBook(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  const first = JSON.parse(readFileSync(path.join(root, 'examples', 'first-puzzles.json'), 'utf8'));
  const cat = first.puzzles.find((p) => p.title === 'Cat');
  const doc = { title: 'Nonogram', cover: false, perPage: 1, solutions: 'back', puzzles: [cat] };
  await withBrowser(async ({ page, open }) => {
    for (const theme of THEME_IDS) {
      const file = path.join(tmpDir, `hero-${theme}.html`);
      writeFileSync(file, renderBook(doc, { theme }));
      await open(file);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${theme}: the text does not fit the page`);
      const sheets = await page.$$('.page');
      await sheets[0].screenshot({ path: path.join(shotDir, `${theme}.jpg`), type: 'jpeg', quality: 86 });
      console.log(`shot site/shots/${theme}.jpg`);
      if (theme === DEFAULT_THEME) {
        await sheets[0].screenshot({ path: path.join(shotDir, 'hero-puzzle.jpg'), type: 'jpeg', quality: 88 });
        await sheets[1].screenshot({ path: path.join(shotDir, 'hero-solved.jpg'), type: 'jpeg', quality: 88 });
        console.log('shot site/shots/hero-puzzle.jpg and hero-solved.jpg');
      }
    }
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.6 });
}
