// A small YAML reader for course files. Zero dependencies.
// It reads the part of YAML that syllabus files use:
//   maps, lists, nested blocks, "- key: value" list items, quoted strings,
//   block text ("|" and ">"), flow lists "[a, b]" and flow maps "{a: b}", comments.
// Not supported: anchors, tags, multi-line flow lists, multiple documents.
// Plain values stay text, except true, false and null. The validator reads numbers.

class YamlError extends Error {}

const fail = (n, msg) => {
  throw new YamlError(`line ${n + 1}: ${msg}`);
};

/** Remove a trailing " # comment" that sits outside quotes. */
function stripComment(s) {
  let quote = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === '\\' && quote === '"') i++;
      else if (c === quote) quote = null;
    } else if ((c === '"' || c === "'") && (i === 0 || /[\s[{,:]/.test(s[i - 1]))) quote = c;
    else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i).trimEnd();
  }
  return s.trimEnd();
}

function quoted(s, n) {
  if (s[0] === '"') {
    try {
      return JSON.parse(s);
    } catch {
      return fail(n, `cannot read the quoted text ${s.slice(0, 40)}; check the closing quote and the backslashes`);
    }
  }
  if (s.length < 2 || s[s.length - 1] !== "'") return fail(n, `the quoted text ${s.slice(0, 40)} has no closing quote`);
  return s.slice(1, -1).replace(/''/g, "'");
}

function plain(s) {
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  return s;
}

/** Read one value written on a single line: quoted, flow list, flow map or plain. */
function scalar(s, n) {
  s = s.trim();
  if (s[0] === '"' || s[0] === "'") return quoted(s, n);
  if (s[0] === '[' || s[0] === '{') {
    const state = { s, i: 0, n };
    const v = flow(state);
    skip(state);
    if (state.i < s.length) fail(n, `unexpected text after the closing bracket: ${s.slice(state.i, state.i + 20)}`);
    return v;
  }
  return plain(s);
}

function skip(st) {
  while (st.i < st.s.length && /\s/.test(st.s[st.i])) st.i++;
}

function flow(st) {
  skip(st);
  const c = st.s[st.i];
  if (c === '[') {
    st.i++;
    const out = [];
    for (;;) {
      skip(st);
      if (st.i >= st.s.length) return fail(st.n, 'a list is missing its closing "]"; write long lists as a block with "- " lines');
      if (st.s[st.i] === ']') {
        st.i++;
        return out;
      }
      out.push(flow(st));
      skip(st);
      if (st.i >= st.s.length) return fail(st.n, 'a list is missing its closing "]"; write long lists as a block with "- " lines');
      if (st.s[st.i] === ',') st.i++;
      else if (st.s[st.i] !== ']') return fail(st.n, 'expected "," or "]" in the list');
    }
  }
  if (c === '{') {
    st.i++;
    const out = {};
    for (;;) {
      skip(st);
      if (st.i >= st.s.length) return fail(st.n, 'a map is missing its closing "}"');
      if (st.s[st.i] === '}') {
        st.i++;
        return out;
      }
      const key = flowText(st, ':');
      skip(st);
      if (st.s[st.i] !== ':') return fail(st.n, `expected ":" after "${key}" in the map`);
      st.i++;
      out[key] = flow(st);
      skip(st);
      if (st.s[st.i] === ',') st.i++;
      else if (st.s[st.i] !== '}') return fail(st.n, 'expected "," or "}" in the map');
    }
  }
  if (c === '"' || c === "'") {
    let j = st.i + 1;
    while (j < st.s.length && !(st.s[j] === c && (c === '"' ? st.s[j - 1] !== '\\' : st.s[j + 1] !== "'"))) {
      if (c === "'" && st.s[j] === "'" && st.s[j + 1] === "'") j++;
      j++;
    }
    const text = quoted(st.s.slice(st.i, j + 1), st.n);
    st.i = j + 1;
    return text;
  }
  return plain(flowText(st, ''));
}

/** Plain text inside a flow collection: up to a comma, a bracket, or the stop character. */
function flowText(st, stop) {
  skip(st);
  if (st.s[st.i] === '"' || st.s[st.i] === "'") return flow(st);
  let j = st.i;
  while (j < st.s.length && !',]}'.includes(st.s[j]) && !(stop && st.s[j] === stop && /\s|$/.test(st.s[j + 1] ?? ' '))) j++;
  const text = st.s.slice(st.i, j).trim();
  st.i = j;
  return text;
}

/** Split "key: value" at the first colon outside quotes. Null when the line is not a map entry. */
function splitEntry(text, n) {
  let key;
  let rest;
  if (text[0] === '"' || text[0] === "'") {
    const q = text[0];
    let j = 1;
    while (j < text.length && !(text[j] === q && (q === '"' ? text[j - 1] !== '\\' : text[j + 1] !== "'"))) {
      if (q === "'" && text[j] === "'" && text[j + 1] === "'") j++;
      j++;
    }
    if (text[j + 1] !== ':' || (text[j + 2] !== undefined && !/\s/.test(text[j + 2]))) return null;
    key = quoted(text.slice(0, j + 1), n);
    rest = text.slice(j + 2);
  } else {
    if (text[0] === '[' || text[0] === '{') return null;
    const m = /:(\s|$)/.exec(text);
    if (!m) return null;
    key = text.slice(0, m.index).trim();
    rest = text.slice(m.index + 1);
    if (!key) return null;
  }
  return { key, rest: rest.trim() };
}

/** Parse YAML text into plain objects, arrays and strings. Throws an Error that names the line. */
export function parseYaml(src) {
  const lines = String(src)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((raw, n) => {
      const indent = raw.length - raw.trimStart().length;
      if (/^\s*\t/.test(raw) || /^ *\t/.test(raw)) fail(n, 'indent with spaces, not tabs');
      const text = raw.trim();
      return { n, raw, indent, text, skip: text === '' || text.startsWith('#') };
    });
  let pos = 0;

  const peek = () => {
    while (pos < lines.length && lines[pos].skip) pos++;
    return pos < lines.length ? lines[pos] : null;
  };
  const isDash = (t) => t === '-' || t.startsWith('- ');

  function node(minIndent) {
    const l = peek();
    if (!l || l.indent < minIndent) return null;
    return isDash(l.text) ? seq(l.indent) : map(l.indent);
  }

  function seq(ind) {
    const out = [];
    for (let l = peek(); l && l.indent === ind && isDash(l.text); l = peek()) {
      const body = l.text === '-' ? '' : l.text.slice(2);
      const lead = body.length - body.trimStart().length;
      const rest = stripComment(body.trimStart());
      if (rest === '') {
        pos++;
        out.push(node(ind + 1));
      } else if (isDash(rest)) {
        // "- - x": a list inside a list
        lines[pos] = { ...l, indent: ind + 2 + lead, text: rest };
        out.push(seq(ind + 2 + lead));
      } else if (splitEntry(rest, l.n)) {
        // "- key: value": the item is a map whose first entry sits on the dash line
        lines[pos] = { ...l, indent: ind + 2 + lead, text: body.trimStart() };
        out.push(map(ind + 2 + lead));
      } else {
        pos++;
        out.push(scalar(rest, l.n));
      }
    }
    const next = peek();
    if (next && next.indent > ind) fail(next.n, 'this line is indented more than its list; check the spaces');
    return out;
  }

  function block(ind, style, n) {
    const body = [];
    while (pos < lines.length && (lines[pos].text === '' || lines[pos].indent > ind)) body.push(lines[pos++]);
    while (body.length && body[body.length - 1].text === '') body.pop();
    const filled = body.filter((l) => l.text !== '');
    if (!filled.length) return '';
    const base = Math.min(...filled.map((l) => l.indent));
    const text = body.map((l) => (l.text === '' ? '' : l.raw.slice(base).trimEnd()));
    if (style === '|') return text.join('\n');
    const paras = [];
    let cur = [];
    for (const t of text) {
      if (t === '') {
        if (cur.length) paras.push(cur.join(' '));
        cur = [];
        paras.push('');
      } else cur.push(t);
    }
    if (cur.length) paras.push(cur.join(' '));
    void n;
    return paras.join('\n').replace(/\n\n+/g, '\n\n');
  }

  function map(ind) {
    const out = {};
    for (let l = peek(); l && l.indent === ind && !isDash(l.text); l = peek()) {
      const entry = splitEntry(stripComment(l.text), l.n);
      if (!entry) fail(l.n, `expected "key: value", found "${l.text.slice(0, 40)}"`);
      if (Object.hasOwn(out, entry.key)) fail(l.n, `the key "${entry.key}" appears twice`);
      pos++;
      const { key, rest } = entry;
      if (rest === '') {
        const next = peek();
        if (next && next.indent > ind) out[key] = node(next.indent);
        else if (next && next.indent === ind && isDash(next.text)) out[key] = seq(ind);
        else out[key] = null;
      } else if (/^[|>][+-]?\s*$/.test(rest)) {
        out[key] = block(ind, rest[0], l.n);
      } else out[key] = scalar(rest, l.n);
    }
    const next = peek();
    if (next && next.indent > ind) fail(next.n, 'this line is indented more than its parent; check the spaces');
    return out;
  }

  const first = peek();
  if (!first) return {};
  const value = node(first.indent);
  const rest = peek();
  if (rest) fail(rest.n, 'this line is not part of the document; check its indent');
  return value;
}

export { YamlError };
