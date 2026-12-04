// Read a course file: Markdown with YAML front matter, a YAML file, or JSON.
// The Markdown body can add to the front matter:
//   "# Title"       sets the title when the front matter has none;
//   text before the first "##" heading is the description when there is none;
//   each "## Heading" and the text under it becomes a course policy.

import { parseYaml } from './yaml.mjs';

const FRONT = /^---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n([\s\S]*))?$/;

/** Read the Markdown body into a title, a description and policies. */
export function readBody(body) {
  const out = { policies: [] };
  const text = String(body ?? '').replace(/\r\n?/g, '\n');
  const parts = text.split(/^##[ \t]+/m);
  let intro = parts.shift().trim();
  const h1 = /^#[ \t]+(.+)\n?/.exec(intro);
  if (h1) {
    out.title = h1[1].trim();
    intro = intro.slice(h1[0].length).trim();
  }
  if (intro) out.description = intro;
  for (const part of parts) {
    const nl = part.indexOf('\n');
    const title = (nl === -1 ? part : part.slice(0, nl)).trim();
    const bodyText = nl === -1 ? '' : part.slice(nl + 1).trim();
    if (title) out.policies.push({ title, text: bodyText });
  }
  return out;
}

/**
 * Parse the text of a course file. `file` only decides the format by its extension.
 * Throws an Error that says what to fix.
 */
export function parseSource(text, file = 'course.md') {
  const src = String(text).charCodeAt(0) === 0xfeff ? String(text).slice(1) : String(text);
  const ext = (/\.([a-z]+)$/i.exec(file) || [])[1]?.toLowerCase();
  if (ext === 'json') {
    try {
      return JSON.parse(src);
    } catch (e) {
      throw new Error(`${file} is not valid JSON: ${e.message}`);
    }
  }
  const norm = src.replace(/\r\n?/g, '\n');
  const m = FRONT.exec(norm);
  let doc;
  let body = '';
  try {
    if (m) {
      doc = parseYaml(m[1]);
      body = m[2] || '';
    } else if (ext === 'yaml' || ext === 'yml') {
      doc = parseYaml(norm);
    } else {
      throw new Error('start the file with a front matter block: a line "---", the course details, and a closing "---" line');
    }
  } catch (e) {
    throw new Error(`${file}: ${e.message}`);
  }
  if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new Error(`${file}: the front matter must be a map of course details, such as "title: Introduction to Statistics"`);
  }
  if (body.trim()) {
    const extra = readBody(body);
    if (extra.title && doc.title === undefined) doc.title = extra.title;
    if (extra.description && doc.description === undefined) doc.description = extra.description;
    if (extra.policies.length) doc.policies = [...(Array.isArray(doc.policies) ? doc.policies : []), ...extra.policies];
  }
  return doc;
}
