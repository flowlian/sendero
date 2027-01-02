/**
 * Tour dates: the one source for the date picker on the home page and in the
 * /anfragen form.
 *
 * Every tour runs 9 days, Thursday to Friday, with five nights' pause between two
 * tours. Only the start date and the status are kept here; the end date, the
 * season and the formatting are derived.
 */

/** Days per tour, arrival and departure day included (8 nights) */
export const TRIP_DAYS = 9;

export const TERMIN_STARTS = [
  '2027-04-29',
  '2027-05-13',
  '2027-05-27',
  '2027-06-10',
  '2027-10-28',
  '2027-11-11',
  '2027-11-25',
] as const;

export type TerminStart = (typeof TERMIN_STARTS)[number];
export type TerminStatus = 'available' | 'few' | 'soldOut';
export type Season = 'spring' | 'autumn';

/** Set a date to 'few' or 'soldOut' here; every date not listed is available. */
const STATUS: Partial<Record<TerminStart, TerminStatus>> = {};

export interface Termin {
  start: TerminStart;
  /** ISO date of the last day (start + 8 days) */
  end: string;
  status: TerminStatus;
  season: Season;
}

/** UTC throughout, so no time zone moves a date by a day. */
function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const date = parseIso(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

export const termine: Termin[] = TERMIN_STARTS.map((start) => ({
  start,
  end: addDays(start, TRIP_DAYS - 1),
  status: STATUS[start] ?? 'available',
  season: parseIso(start).getUTCMonth() < 6 ? 'spring' : 'autumn',
}));

/** Dates that have not started yet. `today` is an ISO date or a Date. */
export function upcomingTermine(today: string | Date = new Date()): Termin[] {
  const todayIso = typeof today === 'string' ? today : toIso(today);
  return termine.filter((t) => t.start >= todayIso);
}

/**
 * Public holidays and celebrations around the tours, marked with a dot in the calendar.
 * What they are is in the messages (`termine.hints`), per tour. Checked for 2027: Colombian
 * holidays on festivos.com.co; Ascension 6 May, Whit Monday 17 May, Corpus Christi
 * 27 May, Colombian Father's Day 20 June, first Advent 28 Nov.
 */
export const SPECIAL_DAYS: ReadonlySet<string> = new Set([
  '2027-05-01',
  '2027-05-06',
  '2027-05-09',
  '2027-05-10',
  '2027-05-17',
  '2027-05-27',
  '2027-05-31',
  '2027-06-07',
  '2027-06-20',
  '2027-10-18',
  '2027-10-31',
  '2027-11-01',
  '2027-11-15',
  '2027-11-28',
  '2027-12-07',
  '2027-12-08',
]);

/** Upcoming dates that can still be requested (the /anfragen form). */
export function requestableTermine(today?: string | Date): Termin[] {
  return upcomingTermine(today).filter((t) => t.status !== 'soldOut');
}

/**
 * "08.04. – 16.04.2027" (de), "8 – 16 Apr 2027" (en, UK English), "8 – 16 abr 2027" (es).
 * Month names come from Intl, so they follow the locale.
 */
export function formatTerminRange(termin: Pick<Termin, 'start' | 'end'>, locale: string): string {
  const s = parseIso(termin.start);
  const e = parseIso(termin.end);
  const year = e.getUTCFullYear();
  const pad = (n: number) => String(n).padStart(2, '0');
  const monthLocale = locale === 'en' ? 'en-GB' : locale;
  const month = (d: Date) => new Intl.DateTimeFormat(monthLocale, { month: 'short', timeZone: 'UTC' }).format(d);
  const sameMonth = s.getUTCMonth() === e.getUTCMonth();

  if (locale === 'de') {
    return `${pad(s.getUTCDate())}.${pad(s.getUTCMonth() + 1)}. – ${pad(e.getUTCDate())}.${pad(e.getUTCMonth() + 1)}.${year}`;
  }
  // en (UK English) and es: day before month, "8 – 16 Apr 2027", "28 oct – 5 nov 2027"
  const start = sameMonth ? `${s.getUTCDate()}` : `${s.getUTCDate()} ${month(s)}`;
  return `${start} – ${e.getUTCDate()} ${month(e)} ${year}`;
}
