/**
 * Date helpers. Dates travel as ISO `YYYY-MM-DD`, times as 24h `HH:mm`, date-times as `YYYY-MM-DDTHH:mm`
 * (all LOCAL time, no timezone) so a timezone can never shift the day the user picked.
 */
export const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12); // noon avoids DST edge cases
};

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const addMonths = (d: Date, n: number) => {
  const x = new Date(d.getFullYear(), d.getMonth() + n, 1, 12);
  x.setDate(Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
  return x;
};

export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1, 12);
export const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

/* ----- time ----- */
export interface Time { h: number; m: number }

export function parseTime(s: string | null | undefined): Time | null {
  if (!s) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h > 23 || m > 59 ? null : { h, m };
}
export const toTime = (t: Time) => `${String(t.h).padStart(2, '0')}:${String(t.m).padStart(2, '0')}`;

/** Does this locale use a 12-hour clock by default? */
export function localeUses12h(locale?: string): boolean {
  try {
    return new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 ?? false;
  } catch {
    return false;
  }
}

export function formatDate(iso: string | null | undefined, locale?: string): string | null {
  if (!iso) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(fromISO(iso));
}

export function formatTime(t: string | null | undefined, locale?: string, hour12 = false): string | null {
  const time = parseTime(t);
  if (!time) return null;
  const d = new Date(2000, 0, 1, time.h, time.m);
  return new Intl.DateTimeFormat(locale, {
    hour: hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hour12,
    ...(hour12 ? null : { hourCycle: 'h23' as const }),
  }).format(d);
}

/* ----- typed input (parse / format / hint) ----- */
type DatePart = 'day' | 'month' | 'year';

/** Order of day / month / year in the locale's numeric date, e.g. ['day','month','year'] for en-GB. */
function datePartOrder(locale?: string): DatePart[] {
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(2000, 10, 22));
  const order = parts.map((p) => p.type).filter((t): t is DatePart => t === 'day' || t === 'month' || t === 'year');
  return order.length === 3 ? order : ['day', 'month', 'year'];
}

/** Numeric, editable form of a date in the locale: 05/12/2026 (en-GB), 12/05/2026 (en-US). */
export function formatDateInput(iso: string | null | undefined, locale?: string): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(fromISO(iso));
}

/** Placeholder describing the expected typed format, e.g. DD/MM/YYYY. */
export function dateFormatHint(locale?: string): string {
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(2000, 10, 22));
  return parts.map((p) => (p.type === 'day' ? 'DD' : p.type === 'month' ? 'MM' : p.type === 'year' ? 'YYYY' : p.value)).join('');
}

const realDate = (y: number, m: number, d: number): string | null => {
  const x = new Date(y, m - 1, d, 12);
  if (x.getFullYear() !== y || x.getMonth() !== m - 1 || x.getDate() !== d) return null; // 31/02 never rolls over to March
  return toISO(x);
};

/** Typed text → `YYYY-MM-DD`, or null. Takes ISO, or d/m/y · m/d/y (locale order) split by / - . or space; 2-digit years mean 20xx. */
export function parseDateInput(text: string, locale?: string): string | null {
  const t = text.trim();
  if (!t) return null;
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  if (iso) return realDate(+iso[1], +iso[2], +iso[3]);
  const m = /^(\d{1,4})[/\-. ]+(\d{1,2})[/\-. ]+(\d{1,4})$/.exec(t);
  if (m) {
    const nums = [+m[1], +m[2], +m[3]];
    const order = datePartOrder(locale);
    const get = (k: DatePart) => nums[order.indexOf(k)];
    const yearText = m[order.indexOf('year') + 1];
    return realDate(get('year') + (yearText.length <= 2 ? 2000 : 0), get('month'), get('day'));
  }
  if (/[a-z]/i.test(t) && /\d{4}/.test(t)) { // "5 Dec 2026", "Dec 5, 2026"
    const d = new Date(`${t} 12:00`);
    if (!Number.isNaN(d.getTime())) return toISO(d);
  }
  return null;
}

/** Typed text → 24h `HH:mm`, or null. Accepts 930, 9:30, 9.30, 9pm, 9:30 pm, 21:30. */
export function parseTimeInput(text: string): string | null {
  const m = /^(\d{1,2})(?:[:.]?(\d{2}))?\s*([ap])?\.?m?\.?$/i.exec(text.trim());
  if (!m) return null;
  let h = +m[1];
  const min = m[2] ? +m[2] : 0;
  const mer = m[3]?.toLowerCase();
  if (min > 59) return null;
  if (mer) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (mer === 'p' ? 12 : 0);
  } else if (h > 23) return null;
  return toTime({ h, m: min });
}

/** Typed date + time → `YYYY-MM-DDTHH:mm`, or null. The time may be omitted (then `fallbackTime`). */
export function parseDateTimeInput(text: string, locale?: string, fallbackTime = '09:00'): string | null {
  const t = text.trim();
  const split = /^(.*?\d)(?:\s*[,T]\s*|\s+)(\d{1,2}(?:[:.]\d{2})?\s*(?:[ap]\.?m\.?)?)$/i.exec(t);
  const dateText = split ? split[1] : t;
  const date = parseDateInput(dateText, locale);
  if (!date) return null;
  const time = split ? parseTimeInput(split[2]) : fallbackTime;
  return time ? joinDateTime(date, time) : null;
}

/** Placeholder for a typed time, e.g. "hh:mm AM" or "HH:mm". */
export const timeFormatHint = (_locale?: string, hour12 = false) => (hour12 ? 'hh:mm AM' : 'HH:mm');

/* ----- date-time ----- */
export function splitDateTime(v: string | null | undefined): { date: string | null; time: string | null } {
  if (!v) return { date: null, time: null };
  const [date, time] = v.split('T');
  return { date: date || null, time: time || null };
}
export const joinDateTime = (date: string, time: string) => `${date}T${time}`;

export function formatDateTime(v: string | null | undefined, locale?: string, hour12 = false): string | null {
  const { date, time } = splitDateTime(v);
  if (!date) return null;
  const d = formatDate(date, locale);
  const t = formatTime(time ?? '00:00', locale, hour12);
  return `${d}, ${t}`;
}

/* ───────────── Rules & validation ───────────── */

/** Which days may be picked. Comparison props read like the operators: min ≥ · max ≤ · after > · before <. */
export interface DateRules {
  /** Earliest allowed day, inclusive (≥). `YYYY-MM-DD` (a date-time is accepted: only its day is used here). */
  min?: string;
  /** Latest allowed day, inclusive (≤). */
  max?: string;
  /** Allowed only AFTER this day, exclusive (>). */
  after?: string;
  /** Allowed only BEFORE this day, exclusive (<). */
  before?: string;
  /** Block every day before today. */
  disablePast?: boolean;
  /** Block every day after today. */
  disableFuture?: boolean;
  /** Block specific days (list of `YYYY-MM-DD`) or any day your function returns true for (holidays, fully booked…). */
  disabledDates?: string[] | ((iso: string) => boolean);
  /** Block weekdays: 0 = Sunday … 6 = Saturday, e.g. [0, 6] for weekends. */
  disabledWeekdays?: number[];
  /** The "current date" (`YYYY-MM-DD`). Defaults to the device's today. Set it from your server for consistency or in tests. */
  today?: string;
}

/** Which times may be picked, as 24h `HH:mm`. */
export interface TimeRules {
  /** Earliest time, inclusive (≥). */
  minTime?: string;
  /** Latest time, inclusive (≤). */
  maxTime?: string;
  /** Allowed only AFTER this time, exclusive (>). */
  afterTime?: string;
  /** Allowed only BEFORE this time, exclusive (<). */
  beforeTime?: string;
  /** Block specific times (list of `HH:mm`) or any your function returns true for (lunch break…). */
  disabledTimes?: string[] | ((hhmm: string) => boolean);
  /** The "current time" (`HH:mm`). Defaults to the device clock. */
  now?: string;
}

const day = (s?: string) => (s ? s.slice(0, 10) : undefined);
export const todayOf = (r?: { today?: string }) => day(r?.today) ?? toISO(new Date());
export const nowOf = (r?: { now?: string }) => {
  if (r?.now) return r.now.includes('T') ? r.now.split('T')[1] : r.now;
  const d = new Date();
  return toTime({ h: d.getHours(), m: d.getMinutes() });
};

/** The first rule a day breaks, as a human message — or null when the day is fine. */
export function dateViolation(iso: string, r: DateRules, locale?: string): string | null {
  const f = (s: string) => formatDate(day(s)!, locale);
  const today = todayOf(r);
  if (r.min && iso < day(r.min)!) return `Pick ${f(r.min)} or later.`;
  if (r.after && iso <= day(r.after)!) return `Pick a date after ${f(r.after)}.`;
  if (r.max && iso > day(r.max)!) return `Pick ${f(r.max)} or earlier.`;
  if (r.before && iso >= day(r.before)!) return `Pick a date before ${f(r.before)}.`;
  if (r.disablePast && iso < today) return "Dates in the past aren't available.";
  if (r.disableFuture && iso > today) return "Dates in the future aren't available.";
  if (r.disabledWeekdays?.includes(fromISO(iso).getDay())) return "That day of the week isn't available.";
  const blocked = Array.isArray(r.disabledDates) ? r.disabledDates.includes(iso) : r.disabledDates?.(iso);
  if (blocked) return "That date isn't available.";
  return null;
}
export const isDateDisabled = (iso: string, r: DateRules) => dateViolation(iso, r) !== null;

export function timeViolation(t: string, r: TimeRules, locale?: string, hour12 = false): string | null {
  const f = (s: string) => formatTime(s, locale, hour12);
  if (r.minTime && t < r.minTime) return `Pick ${f(r.minTime)} or later.`;
  if (r.afterTime && t <= r.afterTime) return `Pick a time after ${f(r.afterTime)}.`;
  if (r.maxTime && t > r.maxTime) return `Pick ${f(r.maxTime)} or earlier.`;
  if (r.beforeTime && t >= r.beforeTime) return `Pick a time before ${f(r.beforeTime)}.`;
  const blocked = Array.isArray(r.disabledTimes) ? r.disabledTimes.includes(t) : r.disabledTimes?.(t);
  if (blocked) return "That time isn't available.";
  return null;
}
export const isTimeDisabled = (t: string, r: TimeRules) => timeViolation(t, r) !== null;

/**
 * Time rules that apply on one particular day. A date-time boundary (`min="2026-12-05T09:00"`) only limits the
 * time on that exact day, and `disablePast` / `disableFuture` also block times before / after the current time today.
 */
export function timeRulesForDay(date: string | null, r: DateRules & TimeRules): TimeRules {
  const out: TimeRules = { ...r };
  if (!date) return out;
  const at = (s?: string) => (s && s.includes('T') && s.slice(0, 10) === date ? s.split('T')[1] : undefined);
  const hi = (a?: string, b?: string) => (a && b ? (a > b ? a : b) : (a ?? b));
  const lo = (a?: string, b?: string) => (a && b ? (a < b ? a : b) : (a ?? b));
  out.minTime = hi(out.minTime, at(r.min));
  out.afterTime = hi(out.afterTime, at(r.after));
  out.maxTime = lo(out.maxTime, at(r.max));
  out.beforeTime = lo(out.beforeTime, at(r.before));
  if (r.disablePast && date === todayOf(r)) out.minTime = hi(out.minTime, nowOf(r));
  if (r.disableFuture && date === todayOf(r)) out.maxTime = lo(out.maxTime, nowOf(r));
  return out;
}

/** Date-time `YYYY-MM-DDTHH:mm` against both rule sets. */
export function dateTimeViolation(v: string | null | undefined, r: DateRules & TimeRules, locale?: string, hour12 = false): string | null {
  const { date, time } = splitDateTime(v);
  if (!date) return null;
  const d = dateViolation(date, r, locale);
  if (d) return d;
  return time ? timeViolation(time, timeRulesForDay(date, r), locale, hour12) : null;
}

/** Days from start to end, counting both ends (same day = 1). */
export const spanDays = (a: string, b: string) => Math.round(Math.abs(fromISO(b).getTime() - fromISO(a).getTime()) / 86_400_000) + 1;
