'use client';

import { useId, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarDays, CloudSun, List } from 'lucide-react';
import { TrailTip } from '@/components/ui/TrailTip';
import { formatTerminRange, type Termin } from '@/lib/data/termine';
import type { RequestDate } from '@/lib/types/database';
import { TerminCalendar } from './TerminCalendar';

type View = 'list' | 'calendar';
type Phase = 'before' | 'during' | 'after';

const PHASES: Phase[] = ['before', 'during', 'after'];

/** Same look as the language switcher in the header; the active view is filled */
function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const t = useTranslations('termine.view');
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
      <Icon className="size-4 flex-none" strokeWidth={2} aria-hidden="true" />
    </button>
  );
  return (
    <div className="ml-auto flex items-center gap-1.5">
      {button('list', List)}
      {button('calendar', CalendarDays)}
    </div>
  );
}

/** One date as a card: the whole card is the radio button */
function DateCard({
  name,
  checked,
  disabled,
  onSelect,
  status,
  children,
}: {
  name: string;
  checked: boolean;
  disabled: boolean;
  onSelect: () => void;
  status?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label
      className={`relative flex min-h-14 flex-col justify-center rounded-lg border px-2.5 py-2 text-sm font-medium tabular-nums transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary-500 has-focus-visible:ring-offset-2 @md:px-4 @md:text-base ${
        checked
          ? 'border-primary-500 bg-primary-50 inset-ring inset-ring-primary-500'
          : disabled
            ? 'cursor-not-allowed border-gray-300 bg-gray-50 text-gray-700'
            : 'cursor-pointer border-gray-300 bg-white hover:border-primary-500'
      }`}
    >
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onSelect} className="sr-only" />
      <span>{children}</span>
      {status}
    </label>
  );
}

interface TerminPickerProps {
  termine: Termin[];
  value: RequestDate | null;
  onChange: (next: RequestDate) => void;
  /** Left of the view toggle */
  heading?: ReactNode;
  /** Accessible name of the dates, where no fieldset around them gives one */
  label?: string;
  /** Between the dates and the tip, e.g. the form's error */
  note?: ReactNode;
  disabled?: boolean;
}

/**
 * Picks one tour date (or "I'm flexible"), as cards or in a calendar; the same on the
 * home page and in the request form. Below both views sits the same yellow card: the
 * climate, and for the picked date what happens before, during and after the trip.
 */
export function TerminPicker({ termine, value, onChange, heading, label, note, disabled = false }: TerminPickerProps) {
  const t = useTranslations('termine');
  const locale = useLocale();
  const name = useId();
  const [view, setView] = useState<View>('list');

  const hints = value && value !== 'flexible' ? (t.raw(`hints.${value}`) as Partial<Record<Phase, string>>) : {};
  const phases = PHASES.filter((phase) => hints[phase]);

  return (
    <div className="@container" data-whatsapp-clear>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        {heading}
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div role={label ? 'group' : undefined} aria-label={label} className="mt-4">
        {view === 'calendar' && (
          <div className="mb-2">
            <TerminCalendar termine={termine} value={value} onChange={onChange} disabled={disabled} />
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 @3xl:grid-cols-4">
          {view === 'list' &&
            termine.map((termin) => {
              const { start, status } = termin;
              return (
                <DateCard
                  key={start}
                  name={name}
                  checked={value === start}
                  disabled={disabled || status === 'soldOut'}
                  onSelect={() => onChange(start)}
                  status={
                    status !== 'available' && (
                      <span className={`text-sm font-bold ${status === 'few' ? 'text-secondary-oro-700' : ''}`}>
                        {t(`status.${status}`)}
                      </span>
                    )
                  }
                >
                  {formatTerminRange(termin, locale)}
                </DateCard>
              );
            })}
          <DateCard
            name={name}
            checked={value === 'flexible'}
            disabled={disabled}
            onSelect={() => onChange('flexible')}
          >
            {t('flexible')}
          </DateCard>
        </div>
      </div>

      {note}

      <div className="mt-3" aria-live="polite">
        <TrailTip
          icon={CloudSun}
          title={t('climate.title')}
          details={
            phases.length > 0 && (
              <dl className="mt-3.5 grid gap-x-6 gap-y-3 border-t border-foreground/15 pt-3.5 @3xl:auto-cols-fr @3xl:grid-flow-col">
                {phases.map((phase) => (
                  <div key={phase}>
                    <dt className="font-bold text-[#b23c00]">{t(`phases.${phase}`)}</dt>
                    <dd>{hints[phase]}</dd>
                  </div>
                ))}
              </dl>
            )
          }
        >
          {t('climate.text')}
        </TrailTip>
      </div>
    </div>
  );
}
