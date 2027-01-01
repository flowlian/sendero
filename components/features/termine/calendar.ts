import type { Termin } from '@/lib/data/termine';

/* Month grid of the tour dates. UTC, like termine.ts. */

const DAY_MS = 86_400_000;

export function utc(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** "2027-04" for every month a tour touches, in order */
export function tourMonths(termine: Termin[]): string[] {
  const months = new Set<string>();
  for (const t of termine) {
    for (let d = utc(t.start).getTime(); d <= utc(t.end).getTime(); d += DAY_MS) {
      months.add(new Date(d).toISOString().slice(0, 7));
    }
  }
  return [...months].sort();
}

interface Segment {
  termin: Termin;
  row: number;
  /** 1-based grid column, Monday = 1 */
  col: number;
  span: number;
  isStart: boolean;
  isEnd: boolean;
}

/** The month as weeks (Monday first) plus the band segments of the tours in it */
export function monthLayout(month: string, termine: Termin[]) {
  const first = utc(`${month}-01`);
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7; // Monday = 0
  const cellOf = (day: number) => offset + day - 1;
  const rows = Math.ceil((offset + daysInMonth) / 7);

  const segments: Segment[] = [];
  for (const termin of termine) {
    const start = utc(termin.start);
    const end = utc(termin.end);
    const monthStart = first.getTime();
    const monthEnd = monthStart + (daysInMonth - 1) * DAY_MS;
    const from = Math.max(start.getTime(), monthStart);
    const to = Math.min(end.getTime(), monthEnd);
    if (from > to) continue;
    let day = new Date(from).getUTCDate();
    const lastDay = new Date(to).getUTCDate();
    while (day <= lastDay) {
      const cell = cellOf(day);
      const row = Math.floor(cell / 7);
      const col = (cell % 7) + 1;
      const span = Math.min(8 - col, lastDay - day + 1);
      const segStart = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), day);
      const segEnd = segStart + (span - 1) * DAY_MS;
      segments.push({
        termin,
        row: row + 1,
        col,
        span,
        isStart: segStart === start.getTime(),
        isEnd: segEnd === end.getTime(),
      });
      day += span;
    }
  }
  return { offset, daysInMonth, rows, segments };
}
