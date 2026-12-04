// The YAML reader, the course file reader, and the calendar export.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseYaml } from '../skills/syllabus-md/scripts/lib/yaml.mjs';
import { parseSource, readBody } from '../skills/syllabus-md/scripts/lib/source.mjs';
import { buildModel } from '../skills/syllabus-md/scripts/lib/model.mjs';
import { toIcs, icsText, fold } from '../skills/syllabus-md/scripts/lib/ics.mjs';
import { validate } from '../skills/syllabus-md/scripts/lib/validate.mjs';

test('yaml: maps, lists, nesting and comments', () => {
  const doc = parseYaml(`
# a comment
title: Intro   # trailing comment
code: "STAT 101"
nested:
  a: 1
  b: [x, y, "z, w"]
  c: {k: v, n: 2}
items:
  - one
  - two: 2
    three: 3
  -
    four: 4
same:
- a
- b
empty:
flag: true
no: false
nothing: null
single: 'it''s'
`);
  assert.deepEqual(doc, {
    title: 'Intro',
    code: 'STAT 101',
    nested: { a: '1', b: ['x', 'y', 'z, w'], c: { k: 'v', n: '2' } },
    items: ['one', { two: '2', three: '3' }, { four: '4' }],
    same: ['a', 'b'],
    empty: null,
    flag: true,
    no: false,
    nothing: null,
    single: "it's",
  });
});

test('yaml: block text keeps paragraphs, and folded text joins lines', () => {
  const doc = parseYaml('a: |\n  one\n  two\n\n  three\nb: >\n  joined\n  lines\n\n  next\nc: end\n');
  assert.equal(doc.a, 'one\ntwo\n\nthree');
  assert.equal(doc.b, 'joined lines\n\nnext');
  assert.equal(doc.c, 'end');
});

test('yaml: colons, hashes and quotes inside values', () => {
  const doc = parseYaml('time: 14:00 to 15:00\nurl: https://example.com/a#b\nq: "say \\"hi\\" # not a comment"\nlist: [a:b, "c # d"]\n');
  assert.equal(doc.time, '14:00 to 15:00');
  assert.equal(doc.url, 'https://example.com/a#b');
  assert.equal(doc.q, 'say "hi" # not a comment');
  assert.deepEqual(doc.list, ['a:b', 'c # d']);
});

test('yaml: errors name the line and say how to fix it', () => {
  assert.throws(() => parseYaml('a: 1\na: 2'), /line 2: the key "a" appears twice/);
  assert.throws(() => parseYaml('a: 1\n\tb: 2'), /line 2: indent with spaces/);
  assert.throws(() => parseYaml('a: "open'), /line 1: cannot read the quoted text/);
  assert.throws(() => parseYaml('a: [1, 2'), /line 1: a list is missing its closing "\]"/);
  assert.throws(() => parseYaml('a: 1\n  b: 2'), /line 2: this line is indented more than its parent/);
  assert.throws(() => parseYaml('just text'), /line 1: expected "key: value"/);
  assert.deepEqual(parseYaml(''), {});
});

test('source: front matter plus a Markdown body', () => {
  const text = '---\ninstructor:\n  name: Ada\n---\n# From the body\n\nIntro text.\n\n## Late work\nTen percent a day.\n\n## Honesty\nWrite your own.\n';
  const doc = parseSource(text, 'c.md');
  assert.equal(doc.title, 'From the body');
  assert.equal(doc.description, 'Intro text.');
  assert.deepEqual(doc.policies, [
    { title: 'Late work', text: 'Ten percent a day.' },
    { title: 'Honesty', text: 'Write your own.' },
  ]);
  const own = parseSource('---\ntitle: Mine\ndescription: Kept\n---\n# Other\n\nBody text.\n', 'c.md');
  assert.equal(own.title, 'Mine');
  assert.equal(own.description, 'Kept');
  assert.deepEqual(readBody('no headings').policies, []);
});

test('source: yaml, json, a BOM and Windows line ends', () => {
  assert.deepEqual(parseSource('title: A\n', 'c.yaml'), { title: 'A' });
  assert.deepEqual(parseSource('{"title":"A"}', 'c.json'), { title: 'A' });
  assert.deepEqual(parseSource(String.fromCharCode(0xfeff) + '---\r\ntitle: A\r\n---\r\n', 'c.md'), { title: 'A' });
  assert.throws(() => parseSource('{"title":', 'c.json'), /c\.json is not valid JSON/);
  assert.throws(() => parseSource('Just prose.', 'c.md'), /start the file with a front matter block/);
  assert.throws(() => parseSource('---\n- a\n---\n', 'c.md'), /must be a map/);
  assert.throws(() => parseSource('---\na: [1\n---\n', 'c.md'), /c\.md: line 1/);
});

const course = () => ({
  title: 'Pots, Part 1; the sequel',
  code: 'CER 1',
  instructor: { name: 'Ada' },
  schedule: [
    { topic: 'Clay', due: [{ item: 'Sketch, one', date: '2027-09-10' }, { item: 'Sketch, one', date: '2027-09-10' }] },
    { topic: 'Wheel', due: [{ item: 'Ünïcode and a long name that needs folding because it is long', date: '2027-12-31' }] },
  ],
  grading: [{ name: 'All', weight: 100 }],
  dates: [{ date: '2027-11-01', label: 'Break' }],
});

test('ics: valid calendar text with one all-day event for each dated item', () => {
  assert.deepEqual(validate(course()).errors, []);
  const ics = toIcs(buildModel(course()));
  assert.match(ics, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 4);
  assert.equal((ics.match(/END:VEVENT/g) || []).length, 4);
  assert.match(ics, /DTSTART;VALUE=DATE:20270910\r\nDTEND;VALUE=DATE:20270911\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101\r\n/, 'the end date rolls over the year');
  assert.match(ics, /SUMMARY:Sketch\\, one \(CER 1\)/);
  assert.match(ics, /X-WR-CALNAME:CER 1 Pots\\, Part 1\\; the sequel/);
  assert.ok(!/[^\r]\n/.test(ics), 'every line ends with CRLF');
});

test('ics: unique ids, even for repeated items', () => {
  const ics = toIcs(buildModel(course()));
  const uids = [...ics.matchAll(/UID:(.+)\r\n/g)].map((m) => m[1]);
  assert.equal(new Set(uids).size, uids.length);
  assert.equal(toIcs(buildModel(course())), ics, 'the output is the same every time');
});

test('ics: text is escaped and long lines fold at 75 bytes without splitting a character', () => {
  assert.equal(icsText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
  const ics = toIcs(buildModel(course()));
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line);
  const unfolded = ics.replace(/\r\n /g, '');
  assert.match(unfolded, /SUMMARY:Ünïcode and a long name that needs folding because it is long \(CER 1\)/);
  assert.ok(ics.includes('\r\n '), 'a long line is folded');
  assert.equal(fold('é'.repeat(60)).split('\r\n').length, 2);
});
