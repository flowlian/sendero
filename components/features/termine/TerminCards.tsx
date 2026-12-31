'use client';

import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, Check, LoaderCircle } from 'lucide-react';
import { RequestTripCta } from '@/components/RequestTripCta';
import { toggleSelection, type ChipOption } from '@/components/features/anfragen/SelectChips';
import { formatTerminRange, type Termin } from '@/lib/data/termine';

/**
 * The tour dates as cards, the same on the home page (each card links to the
 * request form) and in the form (each card is a toggle with a check box).
 */

const GRID = 'grid gap-2 sm:grid-cols-2';
/** Same border and radius as the accordion */
const CARD =
  'flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-2 text-left text-base font-medium tabular-nums';
const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

function CardText({ children, status }: { children: ReactNode; status?: ReactNode }) {
  return (
    <span className="flex flex-col">
      <span>{children}</span>
      {status}
    </span>
  );
}

export function TerminLinkCards({ termine, source }: { termine: Termin[]; source: string }) {
  const t = useTranslations('preise.dates');
  const locale = useLocale();
  return (
    <ul className={GRID}>
      {termine.map((termin) => {
        const range = formatTerminRange(termin, locale);
        if (termin.status === 'soldOut') {
          return (
            <li key={termin.start} className={`${CARD} min-h-16 border-gray-300 bg-gray-50 text-gray-700`}>
              <CardText status={<span className="text-sm font-bold">{t('status.soldOut')}</span>}>{range}</CardText>
            </li>
          );
        }
        const few = termin.status === 'few';
        return (
          <li key={termin.start} className="flex">
            <RequestTripCta
              size="card"
              className={`group ${CARD} ${FOCUS} min-h-16 border-gray-300 bg-white transition-colors hover:border-primary-500 data-pending:border-primary-500 data-pending:bg-primary-50 data-pending:ring-1 data-pending:ring-inset data-pending:ring-primary-500`}
              ariaLabel={`${t('requestLabel', { range })}${few ? `, ${t('status.few')}` : ''}`}
              source={source}
              termin={termin.start}
              label={
                <>
                  <CardText
                    status={few && <span className="text-sm font-bold text-secondary-oro-700">{t('status.few')}</span>}
                  >
                    {range}
                  </CardText>
                  <ArrowRight
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="size-5 flex-none text-primary-500 transition-transform group-data-pending:hidden motion-safe:group-hover:translate-x-0.5"
                  />
                  <LoaderCircle
                    aria-hidden="true"
                    strokeWidth={2}
                    className="hidden size-5 flex-none animate-spin text-primary-500 group-data-pending:block"
                  />
                </>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}

interface TerminSelectCardsProps<T extends string> {
  options: ChipOption<T>[];
  selected: T[];
  onChange: (next: T[]) => void;
  disabled?: boolean;
}

export function TerminSelectCards<T extends string>({
  options,
  selected,
  onChange,
  disabled = false,
}: TerminSelectCardsProps<T>) {
  const exclusiveValues = options.filter((o) => o.exclusive).map((o) => o.value);
  return (
    <div className={GRID}>
      {options.map(({ value, label, exclusive }) => {
        const isOn = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isOn}
            disabled={disabled}
            onClick={() => onChange(toggleSelection(selected, value, { multi: true, exclusive, exclusiveValues }))}
            className={`${CARD} ${FOCUS} min-h-14 cursor-pointer transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isOn
                ? 'border-primary-500 bg-primary-50 ring-1 ring-inset ring-primary-500'
                : 'border-gray-300 bg-white hover:border-primary-500'
            }`}
          >
            {label}
            <span
              aria-hidden="true"
              className={`flex size-6 flex-none items-center justify-center rounded-md border ${
                isOn ? 'border-primary-500 bg-primary-500 text-white' : 'border-gray-500 bg-white'
              }`}
            >
              {isOn && <Check className="size-4" strokeWidth={2.5} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
