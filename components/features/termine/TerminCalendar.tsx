'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatTerminRange, SPECIAL_DAYS, type Termin } from '@/lib/data/termine';
import type { RequestDate } from '@/lib/types/database';
import { monthLayout, tourMonths, utc } from './calendar';

interface MonthProps {
  termine: Termin[];
  month: string;
  /** The month shown to the left: tours that started there are already announced there */
  after?: string;
  value: RequestDate | null;
  onChange: (start: RequestDate) => void;
  disabled: boolean;
}

function Month({ termine, month, after, value, onChange, disabled }: MonthProps) {
  const t = useTranslations('termine');
  const locale = useLocale();
  const intlLocale = locale === 'en' ? 'en-GB' : locale;
  const { offset, daysInMonth, rows, segments } = useMemo(() => monthLayout(month, termine), [month, termine]);

  // Monday-first weekday initials ("Mo", "Di" … / "Mo", "Tu" … / "lu", "ma" …)
  const weekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlLocale, { weekday: 'short', timeZone: 'UTC' });
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2027, 1, 1 + i))).replace('.', '').slice(0, 2));
  }, [intlLocale]);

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
          const { start, status } = seg.termin;
          // A trip over several weeks has several bands: only one is a stop for keyboards and screen readers
          const continuation =
            segments.findIndex((x) => x.termin.start === start) !== i || (after !== undefined && start.startsWith(after));
          const soldOut = status === 'soldOut';
          const range = formatTerminRange(seg.termin, locale);
          return (
            <button
              key={`${start}-${seg.row}`}
              type="button"
              disabled={soldOut || disabled}
              aria-pressed={value === start}
              aria-label={status === 'available' ? range : `${range}, ${t(`status.${status}`)}`}
              aria-hidden={continuation || undefined}
              tabIndex={continuation ? -1 : undefined}
              onClick={() => onChange(start)}
              style={{ gridRow: seg.row, gridColumn: `${seg.col} / span ${seg.span}` }}
              className={`my-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1 ${
                seg.isStart ? 'ml-1 rounded-l-full' : ''
              } ${seg.isEnd ? 'mr-1 rounded-r-full' : ''} ${
                soldOut
                  ? 'cursor-not-allowed bg-gray-200'
                  : value === start
                    ? 'bg-primary-500'
                    : 'cursor-pointer bg-primary-500/15 hover:bg-primary-500/30'
              }`}
            />
          );
        })}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const cell = offset + i;
          const iso = `${month}-${String(day).padStart(2, '0')}`;
          const tour = termine.find((x) => x.start <= iso && iso <= x.end);
          const onSelected = tour !== undefined && value === tour.start;
          return (
            <span
              key={day}
              aria-hidden="true"
              style={{ gridRow: Math.floor(cell / 7) + 1, gridColumn: (cell % 7) + 1 }}
              className={`pointer-events-none relative z-10 flex items-center justify-center text-base tabular-nums ${
                onSelected
                  ? 'font-bold text-accent-400'
                  : tour?.status === 'soldOut'
                    ? 'text-gray-700'
                    : tour
                      ? 'font-bold text-river-forest'
                      : 'text-foreground'
              }`}
            >
              {day}
              {SPECIAL_DAYS.has(iso) && (
                <span
                  data-special={iso}
                  className={`absolute bottom-1.5 size-1.5 rounded-full ${onSelected ? 'bg-accent-400' : 'bg-lava'}`}
                />
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The tour dates in a calendar: one month on phones, two side by side where there is
 * room. Months without tours are skipped. Dots mark holidays and celebrations.
 */
export function TerminCalendar({ termine, value, onChange, disabled }: Omit<MonthProps, 'month' | 'after'>) {
  const t = useTranslations('termine');
  const locale = useLocale();
  const months = useMemo(() => tourMonths(termine), [termine]);
  const last = months.length - 1;
  const [index, setIndex] = useState(() => {
    const open = termine.find((x) => x.start === value) ?? termine.find((x) => x.status !== 'soldOut') ?? termine[0];
    return Math.max(0, months.indexOf(open?.start.slice(0, 7) ?? ''));
  });
  const left = Math.max(0, Math.min(index, last - 1));
  const label = (month: string) =>
    new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      utc(`${month}-01`)
    );

  const arrow = (dir: -1 | 1) => {
    const target = index + dir;
    const Icon = dir < 0 ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        aria-label={t(dir < 0 ? 'calendar.previous' : 'calendar.next')}
        disabled={target < 0 || target > last}
        onClick={() => setIndex(target)}
        className={`absolute top-0 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:text-lava focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-default disabled:opacity-25 disabled:hover:text-foreground ${
          dir < 0 ? 'left-0' : 'right-0'
        } ${
          // Two months on screen: the last one is already showing
          dir > 0 && target >= last ? '@3xl:hidden' : ''
        }`}
      >
        <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
      </button>
    );
  };

  return (
    <div className="rounded-lg border border-gray-300 bg-white p-3 @md:p-5">
      <div className="relative grid gap-x-10 @3xl:grid-cols-2">
        {arrow(-1)}
        {arrow(1)}
        {months.slice(left, left + 2).map((month, i) => (
          <div key={month} className={left + i === index ? '' : 'hidden @3xl:block'}>
            <p
              aria-live="polite"
              className="flex h-11 items-center justify-center text-sm font-bold uppercase tracking-[0.08em]"
            >
              {label(month)}
            </p>
            <Month
              termine={termine}
              month={month}
              after={i > 0 ? months[left] : undefined}
              value={value}
              onChange={onChange}
              disabled={disabled}
            />
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm text-gray-700">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-lava" />
        {t('calendar.special')}
      </p>
    </div>
  );
}
