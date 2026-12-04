// Text helpers: HTML escaping, text direction, and small Markdown to HTML.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/**
 * Inline Markdown: **bold**, *italic*, `code` and [text](https://link).
 * The text is escaped first, so nothing the user types becomes markup.
 * Links keep only http, https and mailto addresses.
 */
export function inline(text) {
  let s = esc(String(text ?? '').replace(/\u0000/g, ''));
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s.replace(/\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^\s()]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*(?=\S)([^*\n]*?\S)\*(?![*\w])/g, '$1<em>$2</em>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
  return s.replace(/\u0000/g, '');
}

const BULLET = /^[-*•]\s+/;
const NUMBERED = /^\d+[.)]\s+/;

/**
 * Turn course text into safe HTML.
 * A blank line starts a new paragraph. A block where every line starts with
 * "- " becomes a list, and "1. " makes a numbered list. A single newline inside
 * a paragraph becomes a line break.
 */
export function blocksToHtml(text) {
  const blocks = String(text ?? '').replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n/);
  const out = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => BULLET.test(l))) {
      out.push(`<ul>${lines.map((l) => `<li dir="auto">${inline(l.replace(BULLET, ''))}</li>`).join('')}</ul>`);
    } else if (lines.every((l) => NUMBERED.test(l))) {
      out.push(`<ol>${lines.map((l) => `<li dir="auto">${inline(l.replace(NUMBERED, ''))}</li>`).join('')}</ol>`);
    } else {
      out.push(`<p dir="auto">${lines.map(inline).join('<br>')}</p>`);
    }
  }
  return out.join('');
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

/** A short, safe file name part from any text. */
export function slug(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}
