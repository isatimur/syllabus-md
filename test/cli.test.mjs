// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/syllabus-md/scripts/syllabus-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'syllabus-md.mjs');
const ENGINE = path.join(root, 'skills', 'syllabus-md', 'scripts', 'syllabus-md.mjs');
const example = path.join(root, 'examples', 'intro-statistics.md');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'syllabus-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const small = {
  title: 'Pots',
  instructor: { name: 'Ada' },
  schedule: [{ topic: 'Clay', due: [{ item: 'Sketch', date: '2027-09-10' }] }],
  grading: [{ name: 'All', weight: 100 }],
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /ics /);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', instructor: { name: 'A' }, theme: 'neon', schedule: [{ topic: 'x' }], grading: [{ name: 'A', weight: 90 }] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(bad.stderr, /add up to 90; they must add up to 100/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.md']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(small))]);
  assert.equal(bom.status, 0, bom.stderr);
  const yamlErr = run(['validate', write('oops.md', '---\ntitle: A\n  bad: indent\n---\n')]);
  assert.equal(yamlErr.status, 1);
  assert.match(yamlErr.stderr, /oops\.md: line 2/);
});

test('validate: warnings go to stderr and do not fail', () => {
  const r = run(['validate', write('warn.json', small)]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: no "description"/);
});

test('render writes the HTML file; theme, paper and glance flags apply', () => {
  const out = path.join(tmp, 'out', 'syllabus.html');
  const r = run(['render', example, '--theme', 'grid', '--paper', 'letter', '--glance', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme grid, paper US Letter, with an at-a-glance page/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="doc theme-grid"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /sheet glance/);
  const plain = path.join(tmp, 'plain.html');
  assert.equal(run(['render', example, '--out', plain]).status, 0);
  assert.doesNotMatch(fs.readFileSync(plain, 'utf8'), /<section class="sheet glance"/);
  assert.equal(run(['render', example, '--glance', '--no-glance']).status, 2);
});

test('render defaults the output next to the input file', () => {
  const input = write('course.json', small);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'course.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
  const md = write('outline.md', '---\ntitle: T\ninstructor:\n  name: A\nschedule:\n  - topic: x\ngrading:\n  - name: All\n    weight: 100\n---\n');
  assert.equal(run(['render', md]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'outline.html')));
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'press,grid,terminal', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  assert.equal(run(['preview', example, '--themes', 'press,neon']).status, 2);
});

test('ics writes a calendar file; no dated items is an error', () => {
  const out = path.join(tmp, 'due.ics');
  const r = run(['ics', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /wrote .*due\.ics: 10 events/);
  const text = fs.readFileSync(out, 'utf8');
  assert.match(text, /BEGIN:VCALENDAR/);
  assert.match(text, /SUMMARY:Midterm exam \(STAT 101\)/);
  assert.match(text, /SUMMARY:Final exam \(STAT 101\)/);
  const none = write('none.json', { ...small, schedule: [{ topic: 'x' }] });
  const e = run(['ics', none]);
  assert.equal(e.status, 1);
  assert.match(e.stderr, /nothing to export/);
  assert.equal(run(['ics']).status, 2);
});

test('every example validates, renders and exports through the CLI', () => {
  for (const f of fs.readdirSync(path.join(root, 'examples')).filter((x) => x.endsWith('.md'))) {
    const file = path.join(root, 'examples', f);
    assert.equal(run(['validate', file]).status, 0, f);
    assert.equal(run(['render', file, '--out', path.join(tmp, `${f}.html`)]).status, 0, f);
    assert.equal(run(['ics', file, '--out', path.join(tmp, `${f}.ics`)]).status, 0, f);
  }
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--paper', 'a3']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
