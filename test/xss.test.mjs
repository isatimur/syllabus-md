// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
// The calendar export gets the same care: no field can add a line to the .ics file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSyllabus, renderPreview } from '../skills/syllabus-md/scripts/lib/render.mjs';
import { buildModel } from '../skills/syllabus-md/scripts/lib/model.mjs';
import { toIcs } from '../skills/syllabus-md/scripts/lib/ics.mjs';
import { validate } from '../skills/syllabus-md/scripts/lib/validate.mjs';
import { parseSource } from '../skills/syllabus-md/scripts/lib/source.mjs';
import { THEME_IDS } from '../skills/syllabus-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/syllabus-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '[click](javascript:alert(1))',
  '**<b onmouseover=alert(1)>bold</b>** and `<i>`',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A course with the attack in every text field. */
function hostile(a) {
  return {
    title: a, code: a, term: a, institution: a, meets: a, credits: a, prerequisites: a, website: a,
    start: '2027-09-06',
    instructor: { name: a, role: a, email: a, office: a, hours: a },
    description: `${a}\n\n- ${a}\n\n1. ${a}`,
    outcomes: [a, `- ${a}`],
    materials: [a],
    schedule: [
      { topic: a, readings: [a], due: [a, { item: a, date: '2027-09-10', key: true }] },
      { topic: a, break: true },
    ],
    grading: [{ name: a, weight: 50, detail: a }, { name: a, weight: 50 }],
    policies: [{ title: a, text: `${a}\n\n${a}` }],
    dates: [{ date: '2027-12-01', label: a }],
    labels: { week: a, schedule: a, due: a, page: a },
  };
}

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  const body = html.replace(/<script>[\s\S]*?<\/script>/, '').replace(/<style>[\s\S]*?<\/style>/, '');
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of body.matchAll(/<[a-z][^>]*>/gi)) {
    const bare = tag.replace(/"[^"]*"/g, '""');
    assert.doesNotMatch(bare, /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
    assert.doesNotMatch(bare, /javascript:/i, `${label}: javascript: outside quotes in ${tag.slice(0, 80)}`);
    assert.doesNotMatch(tag, /\s(?:href|src|action)\s*=\s*"\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(body, /<(img|svg|iframe|b|i)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(body, /<a\b(?![^>]*href="(?:https?:|mailto:))/i, `${label}: a link without a safe address`);
}

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = hostile(attack);
    assert.deepEqual(validate({ ...doc, title: 'T', labels: undefined }).errors.filter((e) => !/characters; the limit/.test(e)), [], 'the hostile course is still valid');
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) assertSafe(renderSyllabus(doc, { theme, paper, glance: true }), `${theme}/${paper}: ${attack}`);
    }
  }
});

test('one attack in one field at a time', () => {
  const fields = [
    (d, a) => (d.title = a), (d, a) => (d.code = a), (d, a) => (d.term = a), (d, a) => (d.institution = a), (d, a) => (d.meets = a),
    (d, a) => (d.instructor.name = a), (d, a) => (d.instructor.email = a), (d, a) => (d.description = a),
    (d, a) => (d.outcomes = [a]), (d, a) => (d.schedule[0].topic = a), (d, a) => (d.schedule[0].readings = [a]),
    (d, a) => (d.schedule[0].due = [a]), (d, a) => (d.grading[0].name = a), (d, a) => (d.policies = [{ title: a, text: a }]),
    (d, a) => (d.dates = [{ date: '2027-12-01', label: a }]), (d, a) => (d.labels = { topic: a }),
  ];
  for (const attack of ATTACKS) {
    for (const set of fields) {
      const doc = { title: 'T', instructor: { name: 'A' }, schedule: [{ topic: 'x' }], grading: [{ name: 'All', weight: 100 }] };
      set(doc, attack);
      for (const theme of THEME_IDS) assertSafe(renderSyllabus(doc, { theme, glance: true }), `${set}/${theme}/${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSyllabus({ ...hostile('x'), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('a hostile date or number cannot reach the page', () => {
  const doc = hostile('x');
  assert.match(validate({ ...doc, start: '<script>' }).errors.join(), /"start"/);
  assert.match(validate({ ...doc, grading: [{ name: 'x', weight: '<b>' }] }).errors.join(), /weight/);
});

test('safe links keep working, unsafe ones show as text', () => {
  const html = renderSyllabus({ ...hostile('x'), description: 'Read [the notes](https://example.com/n?a=1&b=2) now. [bad](javascript:alert(1)) [mail](mailto:a@example.com)' });
  assert.match(html, /<a href="https:\/\/example\.com\/n\?a=1&amp;b=2">the notes<\/a>/);
  assert.match(html, /<a href="mailto:a@example\.com">mail<\/a>/);
  assert.match(html, /\[bad\]\(javascript:alert\(1\)\)/);
});

test('preview escapes too', () => {
  assertSafe(renderPreview(hostile(ATTACKS[0])), 'preview');
});

test('the calendar file cannot be given extra lines', () => {
  const a = 'x\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nSUMMARY:injected';
  const model = buildModel({ ...hostile(a), title: a, code: a });
  const ics = toIcs(model);
  assert.equal((ics.match(/^BEGIN:VEVENT\r$/gm) || []).length, model.events.length);
  assert.equal((ics.match(/^END:VEVENT\r$/gm) || []).length, model.events.length);
  assert.doesNotMatch(ics.replace(/\r\n /g, ''), /\r\nSUMMARY:injected/);
  assert.ok(!/[^\r]\n/.test(ics));
});

test('a course file cannot smuggle markup through YAML either', () => {
  const doc = parseSource('---\ntitle: "<script>alert(1)</script>"\ninstructor: {name: "<img src=x onerror=alert(1)>"}\nschedule:\n  - topic: "</style><script>1</script>"\ngrading:\n  - {name: "\\"><svg onload=1>", weight: 100}\n---\n', 'c.md');
  assertSafe(renderSyllabus(doc), 'yaml');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', '**', '*', '`', '[x](', 'https://example.com', 'javascript:', ')', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261204;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(10), code: text(4), instructor: { name: text(6), email: text(6) }, description: text(40),
      outcomes: [text(10)], schedule: [{ topic: text(10), readings: [text(8)], due: [text(6), { item: text(6), date: '2027-09-10' }] }],
      grading: [{ name: text(6), weight: 100, detail: text(8) }], policies: [{ title: text(5), text: text(30) }],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSyllabus(doc, { theme, glance: i % 2 === 0 }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
