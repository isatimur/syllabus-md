// Engine tests: validation, grading sum, model, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, INSTRUCTOR_LIMITS, ROW_LIMITS, LIST_LIMITS, GRADING_LIMITS, POLICY_LIMITS } from '../skills/syllabus-md/scripts/lib/validate.mjs';
import { parseSource } from '../skills/syllabus-md/scripts/lib/source.mjs';
import { buildModel } from '../skills/syllabus-md/scripts/lib/model.mjs';
import { renderSyllabus, renderPreview } from '../skills/syllabus-md/scripts/lib/render.mjs';
import { blocksToHtml, inline, textDir, langDir, esc } from '../skills/syllabus-md/scripts/lib/text.mjs';
import { isIsoDate, addDays, shortDate } from '../skills/syllabus-md/scripts/lib/dates.mjs';
import { labelsFor } from '../skills/syllabus-md/scripts/lib/i18n.mjs';
import { PAPERS, PAPER_IDS } from '../skills/syllabus-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/syllabus-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md'));
const load = (f) => parseSource(fs.readFileSync(path.join(root, 'examples', f), 'utf8'), f);
const base = () => ({
  title: 'Intro to Pots',
  instructor: { name: 'Ada Reed' },
  start: '2027-09-06',
  schedule: [
    { topic: 'Clay', due: [{ item: 'Sketch', date: '2027-09-10' }] },
    { topic: 'Wheel', readings: ['Notes 1'] },
  ],
  grading: [
    { name: 'Work', weight: 60 },
    { name: 'Exam', weight: 40 },
  ],
});

test('there are five or more examples, and every one is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('examples cover all five themes, both papers, an RTL course and a glance page', () => {
  const docs = examples.map(load);
  assert.deepEqual(new Set(docs.map((d) => d.theme)), new Set(THEME_IDS));
  assert.ok(docs.some((d) => d.paper === 'letter') && docs.some((d) => d.paper === 'a4'));
  assert.ok(docs.some((d) => d.lang === 'ar'));
  assert.ok(docs.some((d) => d.glance === true));
});

test('validate: a small course is valid', () => {
  const { errors, warnings } = validate(base());
  assert.deepEqual(errors, []);
  assert.ok(warnings.some((w) => /no "description"/.test(w)));
});

test('validate: required fields, unknown fields, enums, limits', () => {
  assert.match(validate({ ...base(), title: '' }).errors.join(), /"title" is required/);
  const noInstructor = base();
  delete noInstructor.instructor;
  assert.match(validate(noInstructor).errors.join(), /"instructor" is required/);
  assert.match(validate({ ...base(), instructor: 'Ada' }).errors.join(), /"instructor" must be a map/);
  assert.match(validate({ ...base(), instructor: {} }).errors.join(), /"instructor.name" is required/);
  assert.match(validate({ ...base(), colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base(), theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base(), paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base(), lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base(), glance: 'yes' }).errors.join(), /"glance"/);
  assert.match(validate({ ...base(), title: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base(), term: 5 }).errors.join(), /"term" must be text/);
  assert.match(validate([]).errors.join(), /one course/);
  assert.match(validate(null).errors.join(), /one course/);
  assert.match(validate({ ...base(), schedule: [] }).errors.join(), /at least one week/);
  assert.match(validate({ ...base(), schedule: [{ topic: '' }] }).errors.join(), /schedule\[0\]\.topic/);
  assert.match(validate({ ...base(), schedule: [{ topic: 'x', extra: 1 }] }).errors.join(), /unknown field "schedule\[0\]\.extra"/);
});

test('validate: dates must be real calendar dates', () => {
  assert.equal(isIsoDate('2028-02-29'), true);
  assert.equal(isIsoDate('2027-02-29'), false);
  assert.equal(isIsoDate('2027-13-01'), false);
  assert.equal(isIsoDate('6 Sep 2027'), false);
  assert.match(validate({ ...base(), start: '2027-02-30' }).errors.join(), /"start"/);
  const d = base();
  d.schedule[0].due = [{ item: 'x', date: 'soon' }];
  assert.match(validate(d).errors.join(), /due\[0\]\.date/);
});

test('validate: grading weights must add up to 100', () => {
  const d = base();
  d.grading = [{ name: 'Work', weight: 60 }, { name: 'Exam', weight: 37 }];
  const { errors } = validate(d);
  assert.match(errors.join(), /add up to 97; they must add up to 100/);
  d.grading = [{ name: 'Work', weight: '60' }, { name: 'Exam', weight: '40' }];
  assert.deepEqual(validate(d).errors, [], 'numeric text from YAML counts');
  d.grading = [{ name: 'A', weight: 33.3 }, { name: 'B', weight: 33.3 }, { name: 'C', weight: 33.4 }];
  assert.deepEqual(validate(d).errors, []);
  d.grading = [{ name: 'A', weight: 0 }, { name: 'B', weight: 100 }];
  assert.match(validate(d).errors.join(), /grading\[0\]\.weight/);
  d.grading = [{ name: 'A', weight: 'lots' }];
  assert.match(validate(d).errors.join(), /grading\[0\]\.weight/);
  d.grading = [];
  assert.match(validate(d).errors.join(), /at least one part/);
});

test('validate: lists and their limits', () => {
  assert.match(validate({ ...base(), outcomes: 'x' }).errors.join(), /"outcomes" must be a list/);
  assert.match(validate({ ...base(), outcomes: Array(7).fill('x') }).errors.join(), /"outcomes" has 7 items; the limit is 6/);
  assert.match(validate({ ...base(), policies: [{ title: 'x' }] }).errors.join(), /policies\[0\]\.text/);
  assert.match(validate({ ...base(), dates: [{ date: '2027-12-01' }] }).errors.join(), /dates\[0\]\.label/);
  assert.match(validate({ ...base(), labels: { nope: 'x' } }).errors.join(), /unknown label "nope"/);
  const d = base();
  d.schedule[1].week = 1;
  d.schedule[0].week = 1;
  assert.ok(validate(d).warnings.some((w) => /week 1 appears twice/.test(w)));
  const u = base();
  u.schedule[0].due = ['Quiz'];
  assert.ok(validate(u).warnings.some((w) => /no date/.test(w)));
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base(), code: '🌱'.repeat(24) }).errors, []);
  assert.equal(validate({ ...base(), code: '🌱'.repeat(25) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/syllabus-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/syllabus-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/syllabus-md.schema.json to skills/syllabus-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(s.properties[k].maxLength, max, k);
  for (const [k, max] of Object.entries(INSTRUCTOR_LIMITS)) assert.equal(s.properties.instructor.properties[k].maxLength, max, `instructor.${k}`);
  const row = s.properties.schedule.items.properties;
  assert.equal(row.topic.maxLength, ROW_LIMITS.topic);
  assert.equal(row.readings.items.maxLength, ROW_LIMITS.reading);
  assert.equal(row.readings.maxItems, LIST_LIMITS.readings);
  assert.equal(row.due.maxItems, LIST_LIMITS.due);
  assert.equal(s.properties.schedule.maxItems, LIST_LIMITS.schedule);
  assert.equal(s.properties.outcomes.maxItems, LIST_LIMITS.outcomes);
  assert.equal(s.properties.outcomes.items.maxLength, LIST_LIMITS.outcome);
  assert.equal(s.properties.materials.maxItems, LIST_LIMITS.materials);
  assert.equal(s.properties.grading.maxItems, LIST_LIMITS.grading);
  assert.equal(s.properties.grading.items.properties.name.maxLength, GRADING_LIMITS.name);
  assert.equal(s.properties.policies.maxItems, LIST_LIMITS.policies);
  assert.equal(s.properties.policies.items.properties.text.maxLength, POLICY_LIMITS.text);
  assert.equal(s.properties.dates.maxItems, LIST_LIMITS.dates);
});

test('model: weeks get numbers and dates from start; key dates come from the marked items', () => {
  const m = buildModel(base());
  assert.deepEqual(m.weeks.map((w) => [w.n, w.date]), [[1, '2027-09-06'], [2, '2027-09-13']]);
  assert.equal(m.events.length, 1);
  assert.equal(m.keyDates.length, 1, 'no item is marked, so every dated item is a key date');
  const d = base();
  d.schedule[0].due.push({ item: 'Big one', date: '2027-09-20', key: true });
  const m2 = buildModel(d);
  assert.deepEqual(m2.keyDates.map((e) => e.label), ['Big one']);
  assert.equal(m2.events.length, 2);
  d.dates = [{ date: '2027-12-01', label: 'Exam' }];
  assert.deepEqual(buildModel(d).events.map((e) => e.label), ['Sketch', 'Big one', 'Exam']);
  assert.equal(addDays('2027-12-30', 5), '2028-01-04');
});

test('model: at most six key dates, and the sidebar says how many more', () => {
  const d = base();
  d.schedule = Array.from({ length: 12 }, (_, i) => ({ topic: `T${i}`, due: [{ item: `Due ${i}`, date: addDays('2027-09-10', i) }] }));
  const m = buildModel(d);
  assert.equal(m.keyDates.length, 6);
  assert.equal(m.moreDates, 6);
  assert.match(renderSyllabus(d), /\+6 more dates in the schedule/);
});

test('render: pages, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderSyllabus(base(), { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<section class="sheet cover"/g) || []).length, 1);
      assert.equal((html.match(/<section class="sheet flow"/g) || []).length, 1);
      assert.equal((html.match(/<section class="sheet glance"/g) || []).length, 0);
      assert.match(html, new RegExp(`class="doc theme-${theme}"`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Intro to Pots<\/title>/);
    }
  }
});

test('render: the grading bar, key dates and the schedule table', () => {
  const html = renderSyllabus(base());
  assert.match(html, /<div class="bar" role="img" aria-label="Work 60%, Exam 40%">/);
  assert.match(html, /style="flex:60 1 0%"/);
  assert.match(html, /<time datetime="2027-09-10" class="cal">/);
  assert.match(html, /<th scope="col">Week<\/th>/);
  assert.match(html, /<th class="c-wk" scope="row"><span class="n">2<\/span><\/th>/);
  assert.match(html, /<tr class="wk">/);
  const brk = base();
  brk.schedule[1] = { topic: 'Reading week', break: true };
  assert.match(renderSyllabus(brk), /<tr class="wk brk">/);
  const nodue = base();
  nodue.schedule = [{ topic: 'Only' }];
  assert.match(renderSyllabus(nodue), /table class="sched nord nodue"/);
});

test('render: the glance page is optional', () => {
  assert.match(renderSyllabus({ ...base(), glance: true }), /<section class="sheet glance"/);
  assert.doesNotMatch(renderSyllabus({ ...base(), glance: true }, { glance: false }), /<section class="sheet glance"/);
  assert.match(renderSyllabus(base(), { glance: true }), /<section class="sheet glance"/);
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderSyllabus({ ...base(), theme: 'grid' }), /theme-grid/);
  assert.match(renderSyllabus({ ...base(), theme: 'grid' }, { theme: 'press' }), /class="doc theme-press"/);
  assert.throws(() => renderSyllabus(base(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSyllabus(base(), { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderSyllabus(base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSyllabus(base()), /fonts\.googleapis/);
});

test('preview: one figure per theme, with labels', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['grid'] }).match(/<figure/g) || []).length, 1);
});

test('text: inline Markdown and blocks', () => {
  assert.equal(inline('a **b** and *c* and `d`'), 'a <strong>b</strong> and <em>c</em> and <code>d</code>');
  assert.equal(inline('see [the site](https://example.com/a?b=1&c=2)'), 'see <a href="https://example.com/a?b=1&amp;c=2">the site</a>');
  assert.equal(inline('[bad](javascript:alert(1))'), '[bad](javascript:alert(1))');
  assert.equal(inline('2 * 3 * 4'), '2 * 3 * 4');
  assert.equal(inline('`<b>`'), '<code>&lt;b&gt;</code>');
  const html = blocksToHtml('First line\nsecond line\n\n- one\n- two\n\n1. a\n2. b\n\nLast.');
  assert.equal(html, '<p dir="auto">First line<br>second line</p><ul><li dir="auto">one</li><li dir="auto">two</li></ul><ol><li dir="auto">a</li><li dir="auto">b</li></ol><p dir="auto">Last.</p>');
  assert.equal(blocksToHtml(''), '');
});

test('dates and labels follow the language', () => {
  assert.equal(shortDate('2027-09-06', 'en'), 'Sep 6');
  assert.match(shortDate('2027-09-06', 'es'), /6 sept/);
  assert.match(shortDate('2027-09-06', 'ar'), /^6 /, 'Latin digits in Arabic');
  assert.equal(shortDate('2027-09-06', 'not a tag!'), 'Sep 6', 'a bad tag falls back to English');
  assert.equal(labelsFor('ar').schedule, 'الجدول أسبوعًا بأسبوع');
  assert.equal(labelsFor('fr-CA').week, 'Semaine');
  assert.equal(labelsFor('ja').week, 'Week', 'other languages fall back to English');
  assert.equal(labelsFor('ja', { week: '週' }).week, '週');
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = load('arabic-for-beginners.md');
  const html = renderSyllabus(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 dir="auto">العربية الفصحى للمبتدئين<\/h1>/);
  assert.match(html, /<h2>المدرّس<\/h2>/);
  const cjk = base();
  cjk.title = '統計学入門';
  cjk.schedule[0].topic = 'Привет, мир — café';
  const out = renderSyllabus(cjk);
  assert.match(out, /統計学入門/);
  assert.match(out, /Привет, мир — café/);
  assert.match(out, /<html lang="en" dir="ltr"/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length > 0);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});

test('the five themes differ in type, not just colour', () => {
  const fonts = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(fonts).size, 5);
  const first = new Set(THEME_IDS.map((id) => /font-family:"([^"]+)"/.exec(THEMES[id].css)?.[1]));
  assert.equal(first.size, 5, 'each theme sets its own body font');
});
