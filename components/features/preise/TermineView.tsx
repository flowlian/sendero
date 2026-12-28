'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarDays, ChevronLeft, ChevronRight, List } from 'lucide-react';
import { RequestTripCta } from '@/components/RequestTripCta';
import { formatTerminDate, formatTerminRange, type Season, type Termin, type TerminStatus } from '@/lib/data/termine';

const SEASONS: Season[] = ['spring', 'autumn'];

/** Status under the button, only when it tells something */
const STATUS_STYLE: Partial<Record<TerminStatus, string>> = {
  few: 'text-secondary-oro-600',
  soldOut: 'text-gray-700',
};

type View = 'list' | 'calendar';

/** Heading left, view toggle right; where the column is narrow (phones, small desktops) the toggle gets its own row on top */
const HEADER_ROW = 'flex min-h-8 flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between lg:flex-col-reverse lg:items-stretch xl:flex-row xl:items-center';

/* ---------- dates (UTC, like termine.ts) ---------- */

const DAY_MS = 86_400_000;

function utc(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** "2027-04" for every month a tour touches, in order */
export function tourMonths(termine: Termin[]): string[] {
  const months = new Set<string>();
  for (const t of termine) {
    for (let d = utc(t.start).getTime(); d <= utc(t.end).getTime(); d += DAY_MS) {
      months.add(iso(new Date(d)).slice(0, 7));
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

/* ---------- components ---------- */

/** Same look as the language switcher in the header; the active view is filled */
function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const t = useTranslations('preise.dates.view');
  const button = (value: View, Icon: typeof List) => (
    <button
      type="button"
      aria-pressed={view === value}
      onClick={() => onChange(value)}
      className={`flex cursor-pointer items-center gap-1.5 rounded-lg border border-foreground px-2.5 py-1 text-caption font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
        view === value ? 'bg-foreground text-white' : 'text-foreground hover:bg-foreground hover:text-white'
      }`}
    >
      <span>{t(value)}</span>
      <Icon className="h-4 w-4 flex-none" strokeWidth={2} aria-hidden="true" />
    </button>
  );
  return (
    <div className="flex items-center gap-1.5 self-end sm:self-auto lg:self-end xl:self-auto">
      {button('list', List)}
      {button('calendar', CalendarDays)}
    </div>
  );
}

function SeasonHeading({ season }: { season: Season }) {
  const t = useTranslations('preise.dates');
  return <h4 className="text-sm font-bold uppercase tracking-[0.08em] text-primary-500">{t(season)}</h4>;
}

function DateRow({ termin }: { termin: Termin }) {
  const t = useTranslations('preise.dates');
  const locale = useLocale();
  const range = formatTerminRange(termin, locale);
  const statusStyle = STATUS_STYLE[termin.status];
  return (
    <li className="flex items-center justify-between gap-4 py-[21px]">
      <p className="text-lg font-bold tabular-nums md:text-xl">
        {formatTerminDate(termin.start, locale)} – {formatTerminDate(termin.end, locale)}
      </p>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {termin.status !== 'soldOut' && (
          <RequestTripCta
            size="compact"
            label={t('request')}
            ariaLabel={t('requestLabel', { range })}
            source="home_preise_date"
            termin={termin.start}
          />
        )}
        {statusStyle && (
          <p className={`text-sm font-bold leading-5 ${statusStyle}`}>{t(`status.${termin.status}`)}</p>
        )}
      </div>
    </li>
  );
}

function TermineCalendar({
  termine,
  month,
  selected,
  onSelect,
}: {
  termine: Termin[];
  month: string;
  selected: Termin | undefined;
  onSelect: (t: Termin) => void;
}) {
  const t = useTranslations('preise.dates');
  const locale = useLocale();
  const intlLocale = locale === 'en' ? 'en-GB' : locale;
  const { offset, daysInMonth, rows, segments } = useMemo(() => monthLayout(month, termine), [month, termine]);

  // Monday-first weekday initials ("Mo", "Di" … / "Mo", "Tu" … / "lu", "ma" …)
  const weekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlLocale, { weekday: 'short', timeZone: 'UTC' });
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2027, 1, 1 + i))).replace('.', '').slice(0, 2));
  }, [intlLocale]);

  const inTour = (day: number) => {
    const d = Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, day);
    return termine.find((x) => utc(x.start).getTime() <= d && d <= utc(x.end).getTime());
  };

  return (
    <div>
      <div className="grid grid-cols-7 text-center text-xs font-bold uppercase tracking-[0.08em] text-gray-700">
        {weekdays.map((w) => (
          <span key={w} className="py-2">
            {w}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1.5" style={{ gridTemplateRows: `repeat(${rows}, 44px)` }}>
        {/* Bands first, so the day numbers sit on top */}
        {segments.map((seg, i) => {
          const isSelected = selected?.start === seg.termin.start;
          // A trip over two weeks has two bands: only the first is a stop for keyboards and screen readers
          const continuation = segments.findIndex((x) => x.termin.start === seg.termin.start) !== i;
          const soldOut = seg.termin.status === 'soldOut';
          const range = formatTerminRange(seg.termin, locale);
          return (
            <button
              key={`${seg.termin.start}-${seg.row}`}
              type="button"
              disabled={soldOut}
              aria-pressed={isSelected}
              aria-label={soldOut ? `${range}, ${t('status.soldOut')}` : range}
              aria-hidden={continuation || undefined}
              tabIndex={continuation ? -1 : undefined}
              onClick={() => onSelect(seg.termin)}
              style={{ gridRow: seg.row, gridColumn: `${seg.col} / span ${seg.span}` }}
              className={`relative my-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1 ${
                seg.isStart ? 'ml-1 rounded-l-full' : ''
              } ${seg.isEnd ? 'mr-1 rounded-r-full' : ''} ${
                soldOut
                  ? 'cursor-not-allowed bg-gray-200'
                  : isSelected
                    ? 'bg-primary-500'
                    : 'cursor-pointer bg-primary-500/15 hover:bg-primary-500/30'
              }`}
            >
              {seg.isStart && seg.termin.status === 'few' && (
                <span aria-hidden="true" className="absolute -top-0.5 left-1 h-2 w-2 rounded-full bg-secondary-oro-600" />
              )}
            </button>
          );
        })}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const cell = offset + i;
          const tour = inTour(day);
          const onSelected = tour && selected?.start === tour.start;
          return (
            <span
              key={day}
              aria-hidden="true"
              style={{ gridRow: Math.floor(cell / 7) + 1, gridColumn: (cell % 7) + 1 }}
              className={`pointer-events-none z-10 flex items-center justify-center text-base tabular-nums ${
                onSelected ? 'font-bold text-white' : tour ? 'font-bold text-river-forest' : 'text-foreground'
              } ${tour?.status === 'soldOut' ? 'text-gray-500' : ''}`}
            >
              {day}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The 2027 dates, as a list by season (default) or as a one month calendar.
 * Both lead to the request form with the date preselected.
 */
export function TermineView({ termine }: { termine: Termin[] }) {
  const t = useTranslations('preise.dates');
  const locale = useLocale();
  const intlLocale = locale === 'en' ? 'en-GB' : locale;
  const [view, setView] = useState<View>('list');

  const months = useMemo(() => tourMonths(termine), [termine]);
  const firstBookable = termine.find((x) => x.status !== 'soldOut');
  const [selected, setSelected] = useState<Termin | undefined>(firstBookable);
  const [monthIndex, setMonthIndex] = useState(() =>
    Math.max(0, months.indexOf((firstBookable ?? termine[0])?.start.slice(0, 7) ?? '')),
  );
  const month = months[monthIndex];

  const monthLabel = month
    ? new Intl.DateTimeFormat(intlLocale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(`${month}-01`))
    : '';

  const seasons = SEASONS.map((season) => ({ season, list: termine.filter((x) => x.season === season) })).filter(
    (s) => s.list.length > 0,
  );

  const arrow = (dir: -1 | 1) => {
    const target = monthIndex + dir;
    const Icon = dir < 0 ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        aria-label={t(dir < 0 ? 'calendar.previous' : 'calendar.next')}
        disabled={target < 0 || target >= months.length}
        onClick={() => setMonthIndex(target)}
        className="flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:text-lava disabled:cursor-default disabled:opacity-25 disabled:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </button>
    );
  };

  return (
    <div data-whatsapp-clear>
      <h3 className="sr-only">{t('heading')}</h3>

      {view === 'list' ? (
        <div className="flex flex-col gap-6">
          {seasons.map(({ season, list }, i) => (
            <div key={season}>
              <div className={HEADER_ROW}>
                <SeasonHeading season={season} />
                {i === 0 && <ViewToggle view={view} onChange={setView} />}
              </div>
              <ul className="mt-2 divide-y divide-foreground/15 border-y border-foreground/15">
                {list.map((termin) => (
                  <DateRow key={termin.start} termin={termin} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <div className={HEADER_ROW}>
            <div className="flex items-center gap-1">
              {arrow(-1)}
              <p aria-live="polite" className="min-w-[10rem] text-center text-sm font-bold uppercase tracking-[0.08em]">
                {monthLabel}
              </p>
              {arrow(1)}
            </div>
            <ViewToggle view={view} onChange={setView} />
          </div>
          <div className="mt-2 border-y border-foreground/15 py-3">
            {month && <TermineCalendar termine={termine} month={month} selected={selected} onSelect={setSelected} />}
          </div>
          {selected ? (
            <div className="flex items-center justify-between gap-4 border-b border-foreground/15 py-[18px]">
              <p className="text-lg font-bold tabular-nums md:text-xl">
                {formatTerminDate(selected.start, locale)} – {formatTerminDate(selected.end, locale)}
              </p>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <RequestTripCta
                  size="compact"
                  label={t('request')}
                  ariaLabel={t('requestLabel', { range: formatTerminRange(selected, locale) })}
                  source="home_preise_calendar"
                  termin={selected.start}
                />
                {selected.status === 'few' && (
                  <p className="text-sm font-bold leading-5 text-secondary-oro-600">{t('status.few')}</p>
                )}
              </div>
            </div>
          ) : (
            <p className="py-4 text-base text-gray-700">{t('calendar.hint')}</p>
          )}
        </div>
      )}
    </div>
  );
}
