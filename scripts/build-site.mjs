// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>.html          every example in its own theme
//   site/examples/<example>.ics           the calendar file for every example
//   site/shots/<example>-<page>.jpg       a screenshot of each page worth showing
//   site/shots/preview.jpg                the three-theme preview the skill shows
//   site/sitemap.xml                      the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSyllabus, renderPreview } from '../skills/syllabus-md/scripts/lib/render.mjs';
import { validate } from '../skills/syllabus-md/scripts/lib/validate.mjs';
import { parseSource } from '../skills/syllabus-md/scripts/lib/source.mjs';
import { buildModel } from '../skills/syllabus-md/scripts/lib/model.mjs';
import { toIcs } from '../skills/syllabus-md/scripts/lib/ics.mjs';

const SITE_URL = 'https://isatimur.github.io/syllabus-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md')).sort();
const pages = [];
for (const file of files) {
  const name = path.basename(file, '.md');
  const doc = parseSource(readFileSync(path.join(root, 'examples', file), 'utf8'), file);
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const out = path.join(exDir, `${name}.html`);
  writeFileSync(out, renderSyllabus(doc));
  writeFileSync(path.join(exDir, `${name}.ics`), toIcs(buildModel(doc)));
  pages.push({ out, name, doc });
}
console.log(`rendered ${pages.length} pages and calendar files into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(
  pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`),
);
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1200 }, deviceScaleFactor: 1.5 });
  for (const p of pages) {
    await openCard(page, p.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
    const sheets = await page.$$('.sheet');
    const kinds = await page.evaluate(() => [...document.querySelectorAll('.sheet')].map((s) => s.classList[1]));
    let flows = 0;
    for (let i = 0; i < sheets.length; i++) {
      const kind = kinds[i];
      // Keep the cover, the first schedule page and the at-a-glance page.
      if (kind === 'flow' && flows++ > 0) continue;
      const label = kind === 'flow' ? 'schedule' : kind;
      await sheets[i].screenshot({ path: path.join(shotDir, `${p.name}-${label}.jpg`), type: 'jpeg', quality: 84 });
      console.log(`shot site/shots/${p.name}-${label}.jpg`);
    }
  }
  const first = pages.find((p) => p.name === 'intro-statistics') || pages[0];
  const previewFile = path.join(root, '.cache', 'preview.html');
  mkdirSync(path.dirname(previewFile), { recursive: true });
  writeFileSync(previewFile, renderPreview(first.doc, { themes: ['press', 'grid', 'friendly'] }));
  const wide = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1.5 });
  await openCard(wide, previewFile);
  await (await wide.$('.preview-row')).screenshot({ path: path.join(shotDir, 'preview.jpg'), type: 'jpeg', quality: 84 });
  console.log('shot site/shots/preview.jpg');
  await browser.close();
}
