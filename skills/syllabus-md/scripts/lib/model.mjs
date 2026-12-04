// Turn a valid document into the shape the renderer and the calendar export use.
// Fills in week numbers and dates, and works out the key dates.

import { addDays } from './dates.mjs';
import { toNumber } from './validate.mjs';
import { langDir } from './text.mjs';
import { labelsFor } from './i18n.mjs';

export const MAX_KEY_DATES = 6;
const clean = (v) => (typeof v === 'string' ? v.trim() : '');

/** Build the model. Call it only on a document that passed validate(). */
export function buildModel(doc) {
  const lang = doc.lang || 'en';
  const ins = doc.instructor || {};
  const weeks = doc.schedule.map((row, i) => {
    const n = row.week !== undefined ? toNumber(row.week) : i + 1;
    const date = row.date || (doc.start ? addDays(doc.start, 7 * (n - 1)) : null);
    const due = (row.due || []).map((d) => (typeof d === 'string' ? { item: clean(d), date: null, key: false } : { item: clean(d.item), date: d.date || null, key: d.key === true }));
    return { n, date, topic: clean(row.topic), readings: (row.readings || []).map(clean), due, brk: row.break === true };
  });

  // Every dated item, for the calendar file.
  const events = [];
  for (const w of weeks) for (const d of w.due) if (d.date) events.push({ date: d.date, label: d.item, week: w.n, topic: w.topic, key: d.key });
  for (const d of doc.dates || []) events.push({ date: d.date, label: clean(d.label), week: null, topic: '', key: true });
  events.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  // The sidebar shows the dates the author marked, or every dated item when none is marked.
  const marked = events.filter((e) => e.key);
  const keyAll = marked.length ? marked : events;
  const keyDates = keyAll.slice(0, MAX_KEY_DATES);

  return {
    title: clean(doc.title),
    code: clean(doc.code),
    term: clean(doc.term),
    institution: clean(doc.institution),
    meets: clean(doc.meets),
    credits: clean(doc.credits),
    prerequisites: clean(doc.prerequisites),
    website: clean(doc.website),
    lang,
    dir: langDir(lang),
    labels: labelsFor(lang, doc.labels),
    instructor: { name: clean(ins.name), role: clean(ins.role), email: clean(ins.email), office: clean(ins.office), hours: clean(ins.hours) },
    description: clean(doc.description),
    outcomes: (doc.outcomes || []).map(clean),
    materials: (doc.materials || []).map(clean),
    weeks,
    hasDates: weeks.some((w) => w.date),
    grading: doc.grading.map((g) => ({ name: clean(g.name), weight: toNumber(g.weight), detail: clean(g.detail) })),
    policies: (doc.policies || []).map((p) => ({ title: clean(p.title), text: clean(p.text) })),
    events,
    keyDates,
    moreDates: Math.max(0, keyAll.length - keyDates.length),
    glance: doc.glance === true,
  };
}
