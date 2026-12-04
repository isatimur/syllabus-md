// Export due dates as an iCalendar (.ics) file: one all-day event for each dated item.
// The file follows RFC 5545: CRLF line ends, escaped text, lines folded at 75 bytes.

import { addDays, compact } from './dates.mjs';
import { slug } from './text.mjs';

/** Escape text for an iCalendar value. */
export function icsText(text) {
  return String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/** Fold a content line so that no line is longer than 75 bytes. Never splits a character. */
export function fold(line) {
  const enc = new TextEncoder();
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (bytes + n > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

/** The calendar text for a model. */
export function toIcs(model) {
  const tag = slug(model.code || model.title) || 'course';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//syllabus-md//syllabus-md//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsText(model.code ? `${model.code} ${model.title}` : model.title)}`,
  ];
  const seen = new Map();
  for (const e of model.events) {
    const base = `${tag}-${e.date}-${slug(e.label) || 'item'}`;
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    const summary = model.code ? `${e.label} (${model.code})` : e.label;
    const details = [model.title, e.week ? `Week ${e.week}: ${e.topic}` : ''].filter(Boolean).join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${base}${count > 1 ? `-${count}` : ''}@syllabus-md.example`,
      `DTSTAMP:${compact(e.date)}T000000Z`,
      `DTSTART;VALUE=DATE:${compact(e.date)}`,
      `DTEND;VALUE=DATE:${compact(addDays(e.date, 1))}`,
      `SUMMARY:${icsText(summary)}`,
      `DESCRIPTION:${icsText(details)}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
