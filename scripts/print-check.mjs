// Prove the print layout: render every example (and one long stress course) in every theme
// on every paper, print each to PDF in Chromium, and require that:
//   - the PDF has exactly as many pages as the page script made sheets;
//   - every sheet fits (data-fit="ok") and the cover text stays at a readable size;
//   - the page count stays small enough to be a real handout.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderSyllabus } from '../skills/syllabus-md/scripts/lib/render.mjs';
import { validate } from '../skills/syllabus-md/scripts/lib/validate.mjs';
import { parseSource } from '../skills/syllabus-md/scripts/lib/source.mjs';
import { PAPER_IDS } from '../skills/syllabus-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/syllabus-md/scripts/themes/index.mjs';
import { addDays } from '../skills/syllabus-md/scripts/lib/dates.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the cover text too far to read.
const MIN_SCALE = 0.7;
const MAX_PAGES = 7;

/** A long course: 20 weeks with readings and due dates, long text and eight policies. */
function stress() {
  const long = 'The quick brown fox jumps over the lazy dog while the teacher explains the next idea with care and patience. ';
  return {
    title: 'A Rather Long Course Title for Testing How Headings Wrap Across Several Lines',
    code: 'LONG 999', term: 'Autumn 2027', institution: 'Fictional Institute of Long Names', theme: 'press',
    start: '2027-09-06', glance: true,
    instructor: { name: 'Professor Alexandra Montgomery-Fitzgerald', role: 'Distinguished Professor of Everything', email: 'a.montgomery-fitzgerald@example.edu', office: 'North Building, room 4120', hours: 'Monday to Friday, 09:00 to 17:00' },
    meets: 'Monday, Wednesday and Friday, 10:00 to 11:50, Building 7, Lecture Hall B', credits: '5 credits', prerequisites: 'Two earlier courses or the instructor\'s consent',
    description: (long.repeat(7)).slice(0, 700),
    outcomes: Array.from({ length: 6 }, (_, i) => `${i + 1}. ${long.slice(0, 110)}`),
    materials: Array.from({ length: 5 }, (_, i) => `Material ${i + 1}: ${long.slice(0, 60)}`),
    schedule: Array.from({ length: 20 }, (_, i) => ({
      topic: `Week ${i + 1}: ${long.slice(0, 70)}`,
      readings: ['Reading one of the week, long title here', 'Reading two of the week, a longer title here'],
      due: [{ item: `Assignment ${i + 1} with a long name`, date: addDays('2027-09-10', 7 * i), key: i % 3 === 0 }, { item: `Quiz ${i + 1}`, date: addDays('2027-09-09', 7 * i) }],
    })),
    grading: Array.from({ length: 8 }, (_, i) => ({ name: `Part ${i + 1} with a long name`, weight: 12.5, detail: 'A short note about this part' })),
    policies: Array.from({ length: 8 }, (_, i) => ({ title: `Policy number ${i + 1}`, text: long.repeat(4).slice(0, 560) })),
    dates: Array.from({ length: 4 }, (_, i) => ({ date: addDays('2027-12-10', i), label: `Exam day ${i + 1}` })),
  };
}

const files = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md')).sort();
if (!files.length) throw new Error('no examples/*.md to check');
const cases = files.map((f) => ({ name: path.basename(f, '.md'), doc: parseSource(readFileSync(path.join(root, 'examples', f), 'utf8'), f) }));
cases.push({ name: 'stress-long-course', doc: stress() });

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const { name: base, doc } of cases) {
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${base}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${base}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderSyllabus(doc, { theme, paper }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const info = await page.evaluate(() => ({
        fit: document.documentElement.dataset.fit,
        sheets: document.querySelectorAll('.sheet').length,
        scale: Math.min(...[...document.querySelectorAll('.sheet.cover, .sheet.glance')].map((s) => Number(s.dataset.scale || 0))),
      }));
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const ok = pages === info.sheets && pages >= 2 && pages <= MAX_PAGES && info.fit === 'ok' && info.scale >= MIN_SCALE;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} pdf pages, ${info.sheets} sheets, fit=${info.fit}, cover scale=${info.scale}`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print with one PDF page for each sheet, every sheet fits, at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
