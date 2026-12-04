// Validate a syllabus document. Zero dependencies: this mirrors schema/syllabus-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { isIsoDate } from './dates.mjs';
import { LABEL_KEYS } from './i18n.mjs';

/** Top-level text limits, in characters. */
export const LIMITS = {
  title: 120, code: 24, term: 40, institution: 80, meets: 120, credits: 40,
  prerequisites: 160, website: 80, description: 900,
};
export const INSTRUCTOR_LIMITS = { name: 80, role: 80, email: 80, office: 60, hours: 120 };
export const ROW_LIMITS = { topic: 120, reading: 120, dueItem: 80 };
export const LIST_LIMITS = { outcomes: 6, outcome: 160, materials: 5, material: 100, schedule: 20, due: 4, readings: 4, grading: 8, policies: 8, dates: 8 };
export const GRADING_LIMITS = { name: 40, detail: 120 };
export const POLICY_LIMITS = { title: 40, text: 600 };
export const DATE_LIMITS = { label: 80 };
export const REQUIRED = ['title', 'instructor', 'schedule', 'grading'];

const FIELDS = [
  '$schema', 'title', 'code', 'term', 'institution', 'meets', 'credits', 'prerequisites', 'website', 'lang', 'theme', 'paper',
  'glance', 'start', 'instructor', 'description', 'outcomes', 'materials', 'schedule', 'grading', 'policies', 'dates', 'labels',
];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const TEXT_FIELDS = ['$schema', 'code', 'term', 'institution', 'meets', 'credits', 'prerequisites', 'website', 'description', 'theme', 'paper', 'lang'];
const WEIGHT_TOLERANCE = 0.001;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string';
const blank = (v) => !isText(v) || v.trim() === '';

/** A whole number from a number or from numeric text; NaN otherwise. */
export function toNumber(v) {
  if (typeof v === 'number') return v;
  if (isText(v) && /^\s*-?\d+(\.\d+)?\s*$/.test(v)) return Number(v);
  return NaN;
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const limit = (path, value, max) => {
    if (isText(value) && charCount(value) > max) err(`"${path}" has ${charCount(value)} characters; the limit is ${max}`);
  };
  if (!isObj(doc)) return { errors: ['the file must hold one course: front matter between "---" lines, or one JSON object'], warnings };

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (blank(doc.title)) err('"title" is required and must be non-empty text');
  for (const key of TEXT_FIELDS) if (doc[key] !== undefined && !isText(doc[key])) err(`"${key}" must be text`);
  for (const [key, max] of Object.entries(LIMITS)) limit(key, doc[key], max);

  if (isText(doc.theme) && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (isText(doc.paper) && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (isText(doc.lang) && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.glance !== undefined && typeof doc.glance !== 'boolean') err('"glance" must be true or false');
  if (doc.start !== undefined && !isIsoDate(doc.start)) err(`"start" is ${JSON.stringify(doc.start)}; write a real date as YYYY-MM-DD, such as 2027-09-06`);

  // Instructor
  if (doc.instructor === undefined) err('"instructor" is required: a map with at least a name');
  else if (!isObj(doc.instructor)) err('"instructor" must be a map such as { name: "Dr Mara Okafor", email: "mokafor@example.edu" }');
  else {
    for (const key of Object.keys(doc.instructor)) {
      if (!(key in INSTRUCTOR_LIMITS)) err(`unknown field "instructor.${key}" (allowed: ${Object.keys(INSTRUCTOR_LIMITS).join(', ')})`);
    }
    if (blank(doc.instructor.name)) err('"instructor.name" is required and must be non-empty text');
    for (const [key, max] of Object.entries(INSTRUCTOR_LIMITS)) {
      const v = doc.instructor[key];
      if (v !== undefined && !isText(v)) err(`"instructor.${key}" must be text`);
      limit(`instructor.${key}`, v, max);
    }
  }

  // Lists of plain text
  const textList = (key, maxItems, maxChars, noun) => {
    const v = doc[key];
    if (v === undefined) return;
    if (!Array.isArray(v)) return err(`"${key}" must be a list, one "- " line for each ${noun}`);
    if (v.length > maxItems) err(`"${key}" has ${v.length} items; the limit is ${maxItems}`);
    v.forEach((item, i) => {
      if (blank(item)) err(`"${key}[${i}]" must be non-empty text`);
      else limit(`${key}[${i}]`, item, maxChars);
    });
  };
  textList('outcomes', LIST_LIMITS.outcomes, LIST_LIMITS.outcome, 'outcome');
  textList('materials', LIST_LIMITS.materials, LIST_LIMITS.material, 'item');

  // Schedule
  const dueDates = [];
  if (doc.schedule === undefined) err('"schedule" is required: a list with one entry for each week');
  else if (!Array.isArray(doc.schedule)) err('"schedule" must be a list, one "- " entry for each week');
  else {
    if (!doc.schedule.length) err('"schedule" needs at least one week');
    if (doc.schedule.length > LIST_LIMITS.schedule) err(`"schedule" has ${doc.schedule.length} weeks; the limit is ${LIST_LIMITS.schedule}`);
    const seen = new Set();
    doc.schedule.forEach((row, i) => {
      const at = `schedule[${i}]`;
      if (!isObj(row)) return err(`"${at}" must be a map with a topic`);
      for (const key of Object.keys(row)) {
        if (!['week', 'date', 'topic', 'readings', 'due', 'break'].includes(key)) err(`unknown field "${at}.${key}" (allowed: week, date, topic, readings, due, break)`);
      }
      if (blank(row.topic)) err(`"${at}.topic" is required and must be non-empty text`);
      else limit(`${at}.topic`, row.topic, ROW_LIMITS.topic);
      if (row.week !== undefined) {
        const n = toNumber(row.week);
        if (!Number.isInteger(n) || n < 1 || n > 60) err(`"${at}.week" is ${JSON.stringify(row.week)}; use a whole number from 1 to 60`);
        else if (seen.has(n)) warnings.push(`week ${n} appears twice in the schedule`);
        else seen.add(n);
      }
      if (row.date !== undefined && !isIsoDate(row.date)) err(`"${at}.date" is ${JSON.stringify(row.date)}; write a real date as YYYY-MM-DD`);
      if (row.break !== undefined && typeof row.break !== 'boolean') err(`"${at}.break" must be true or false`);
      if (row.readings !== undefined) {
        if (!Array.isArray(row.readings)) err(`"${at}.readings" must be a list`);
        else {
          if (row.readings.length > LIST_LIMITS.readings) err(`"${at}.readings" has ${row.readings.length} items; the limit is ${LIST_LIMITS.readings}`);
          row.readings.forEach((r, j) => {
            if (blank(r)) err(`"${at}.readings[${j}]" must be non-empty text`);
            else limit(`${at}.readings[${j}]`, r, ROW_LIMITS.reading);
          });
        }
      }
      if (row.due !== undefined) {
        if (!Array.isArray(row.due)) err(`"${at}.due" must be a list`);
        else {
          if (row.due.length > LIST_LIMITS.due) err(`"${at}.due" has ${row.due.length} items; the limit is ${LIST_LIMITS.due}`);
          row.due.forEach((d, j) => {
            const dat = `${at}.due[${j}]`;
            if (isText(d)) {
              if (blank(d)) err(`"${dat}" must be non-empty text`);
              else {
                limit(dat, d, ROW_LIMITS.dueItem);
                warnings.push(`"${dat}" has no date, so it stays out of the calendar file. Write it as { item: "...", date: YYYY-MM-DD }.`);
              }
            } else if (isObj(d)) {
              for (const key of Object.keys(d)) if (!['item', 'date', 'key'].includes(key)) err(`unknown field "${dat}.${key}" (allowed: item, date, key)`);
              if (blank(d.item)) err(`"${dat}.item" is required and must be non-empty text`);
              else limit(`${dat}.item`, d.item, ROW_LIMITS.dueItem);
              if (d.date !== undefined && !isIsoDate(d.date)) err(`"${dat}.date" is ${JSON.stringify(d.date)}; write a real date as YYYY-MM-DD`);
              else if (d.date === undefined) warnings.push(`"${dat}" has no date, so it stays out of the calendar file.`);
              else dueDates.push(d.date);
              if (d.key !== undefined && typeof d.key !== 'boolean') err(`"${dat}.key" must be true or false`);
            } else err(`"${dat}" must be text or a map with an item and a date`);
          });
        }
      }
    });
    const needsDates = doc.schedule.some((r) => isObj(r) && r.date === undefined) && doc.start === undefined;
    if (needsDates && doc.schedule.some((r) => isObj(r) && r.date !== undefined)) {
      warnings.push('some weeks have a date and some do not; give every week a date, or set "start" and drop the dates');
    }
  }

  // Grading
  if (doc.grading === undefined) err('"grading" is required: a list of parts with a name and a weight; the weights add up to 100');
  else if (!Array.isArray(doc.grading)) err('"grading" must be a list, one "- " entry for each graded part');
  else {
    if (!doc.grading.length) err('"grading" needs at least one part');
    if (doc.grading.length > LIST_LIMITS.grading) err(`"grading" has ${doc.grading.length} parts; the limit is ${LIST_LIMITS.grading}`);
    let sum = 0;
    let numeric = true;
    doc.grading.forEach((g, i) => {
      const at = `grading[${i}]`;
      if (!isObj(g)) {
        numeric = false;
        return err(`"${at}" must be a map such as { name: "Homework", weight: 30 }`);
      }
      for (const key of Object.keys(g)) if (!['name', 'weight', 'detail'].includes(key)) err(`unknown field "${at}.${key}" (allowed: name, weight, detail)`);
      if (blank(g.name)) err(`"${at}.name" is required and must be non-empty text`);
      else limit(`${at}.name`, g.name, GRADING_LIMITS.name);
      if (g.detail !== undefined && !isText(g.detail)) err(`"${at}.detail" must be text`);
      limit(`${at}.detail`, g.detail, GRADING_LIMITS.detail);
      const w = toNumber(g.weight);
      if (!Number.isFinite(w) || w <= 0 || w > 100) {
        numeric = false;
        err(`"${at}.weight" is ${JSON.stringify(g.weight)}; use a number above 0 and up to 100`);
      } else sum += w;
    });
    if (numeric && doc.grading.length && Math.abs(sum - 100) > WEIGHT_TOLERANCE) {
      err(`the grading weights add up to ${Math.round(sum * 1000) / 1000}; they must add up to 100`);
    }
  }

  // Policies
  if (doc.policies !== undefined) {
    if (!Array.isArray(doc.policies)) err('"policies" must be a list, one "- " entry for each policy');
    else {
      if (doc.policies.length > LIST_LIMITS.policies) err(`"policies" has ${doc.policies.length} entries; the limit is ${LIST_LIMITS.policies}`);
      doc.policies.forEach((p, i) => {
        const at = `policies[${i}]`;
        if (!isObj(p)) return err(`"${at}" must be a map with a title and a text`);
        for (const key of Object.keys(p)) if (!['title', 'text'].includes(key)) err(`unknown field "${at}.${key}" (allowed: title, text)`);
        for (const [key, max] of Object.entries(POLICY_LIMITS)) {
          if (blank(p[key])) err(`"${at}.${key}" is required and must be non-empty text`);
          else limit(`${at}.${key}`, p[key], max);
        }
      });
    }
  }

  // Extra key dates
  if (doc.dates !== undefined) {
    if (!Array.isArray(doc.dates)) err('"dates" must be a list of { date, label } entries');
    else {
      if (doc.dates.length > LIST_LIMITS.dates) err(`"dates" has ${doc.dates.length} entries; the limit is ${LIST_LIMITS.dates}`);
      doc.dates.forEach((d, i) => {
        const at = `dates[${i}]`;
        if (!isObj(d)) return err(`"${at}" must be a map such as { date: 2027-12-10, label: "Final exam" }`);
        for (const key of Object.keys(d)) if (!['date', 'label'].includes(key)) err(`unknown field "${at}.${key}" (allowed: date, label)`);
        if (!isIsoDate(d.date)) err(`"${at}.date" is ${JSON.stringify(d.date)}; write a real date as YYYY-MM-DD`);
        if (blank(d.label)) err(`"${at}.label" is required and must be non-empty text`);
        else limit(`${at}.label`, d.label, DATE_LIMITS.label);
      });
    }
  }

  // Label overrides
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) err('"labels" must be a map of label names to text');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) err(`unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (!isText(v)) err(`"labels.${k}" must be text`);
        else limit(`labels.${k}`, v, 60);
      }
    }
  }

  // Advice that does not block rendering
  if (!doc.description || blank(doc.description)) warnings.push('no "description"; the first page has more room, but students read the course summary first');
  if (!Array.isArray(doc.outcomes) || !doc.outcomes.length) warnings.push('no "outcomes"; list what a student can do at the end of the course');
  if (isText(doc.description) && charCount(doc.description) > 650) warnings.push(`the description has ${charCount(doc.description)} characters; on page one the text shrinks to fit. Cut it to about 500.`);
  if (Array.isArray(doc.schedule) && Array.isArray(doc.dates) === false && !doc.schedule.some((r) => isObj(r) && Array.isArray(r.due) && r.due.some((d) => isObj(d) && d.date))) {
    warnings.push('no due dates found; the key-dates sidebar and the calendar file will be empty');
  }
  return { errors, warnings };
}
