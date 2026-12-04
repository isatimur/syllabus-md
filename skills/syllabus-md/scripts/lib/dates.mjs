// Calendar dates as plain ISO text (YYYY-MM-DD). All maths runs in UTC,
// so a date never shifts with the reader's time zone.

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True when the text is a real calendar date such as 2027-09-06. */
export function isIsoDate(text) {
  const m = typeof text === 'string' ? ISO.exec(text) : null;
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

const toUtc = (iso) => {
  const m = ISO.exec(iso);
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
};

export const toIso = (d) => d.toISOString().slice(0, 10);

/** Add days to an ISO date. */
export function addDays(iso, days) {
  const d = toUtc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}

/** The compact form for iCalendar: 20270906. */
export const compact = (iso) => iso.replace(/-/g, '');

function locale(lang) {
  const tag = `${String(lang || 'en').replace(/-u-.*$/, '')}-u-nu-latn`;
  try {
    return new Intl.DateTimeFormat(tag).resolvedOptions().locale;
  } catch {
    return 'en-u-nu-latn';
  }
}

/** Date pieces in the course language: { weekday, day, month, long }. Latin digits throughout. */
export function dateParts(iso, lang) {
  const d = toUtc(iso);
  const loc = locale(lang);
  const f = (opts) => new Intl.DateTimeFormat(loc, { timeZone: 'UTC', ...opts }).format(d);
  return {
    weekday: f({ weekday: 'short' }),
    day: f({ day: 'numeric' }),
    month: f({ month: 'short' }),
    long: f({ weekday: 'short', day: 'numeric', month: 'short' }),
  };
}

/** A short date for table cells: "6 Sep". */
export function shortDate(iso, lang) {
  const d = toUtc(iso);
  return new Intl.DateTimeFormat(locale(lang), { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(d);
}
