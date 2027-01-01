'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { RequestTripCta } from '@/components/RequestTripCta';
import { Container } from '@/components/ui/Container';
import type { Termin } from '@/lib/data/termine';
import type { RequestDate } from '@/lib/types/database';
import { TerminPicker } from './TerminPicker';

/** Termine: pick a date here, then go on to the request form with it. Nothing is sent from this page. */
export function TermineSection({ termine }: { termine: Termin[] }) {
  const t = useTranslations('termine');
  const [date, setDate] = useState<RequestDate | null>(null);

  return (
    <section id="termine" aria-labelledby="termine-title" className="scroll-mt-(--header-height) bg-gray-100 py-14 md:py-20">
      <Container>
        <TerminPicker
          termine={termine}
          value={date}
          onChange={setDate}
          label={t('heading')}
          heading={
            <h2 id="termine-title" className="text-h2 font-bold leading-tight tracking-wide">
              {t('heading')}
            </h2>
          }
        />
        <div className="mt-6 flex justify-center md:justify-start">
          <RequestTripCta label={t('continue')} source="home_termine" termin={date ?? undefined} />
        </div>
      </Container>
    </section>
  );
}
