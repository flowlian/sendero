'use client';

import { Button } from '@/components/ui/Button';
import { Link } from '@/lib/i18n/routing';
import posthog from 'posthog-js';

/** Id of the dates in the request form, where the links with a date land */
export const TERMIN_ANCHOR = 'termin';

interface RequestTripCtaProps {
  label: string;
  /** Where the CTA is placed, sent with the PostHog event */
  source: string;
  /** Tour start date (or "flexible") to preselect in the form (`/anfragen?termin=2027-04-22#termin`) */
  termin?: string;
  /** nav: the header pill, text like the nav links; default: the hero CTA button */
  size?: 'default' | 'nav';
}

export function RequestTripCta({ label, source, termin, size = 'default' }: RequestTripCtaProps) {
  return (
    <Link
      href={termin ? `/anfragen?termin=${termin}#${TERMIN_ANCHOR}` : '/anfragen'}
      onClick={() => posthog.capture('request_trip_cta_clicked', termin ? { source, termin } : { source })}
      className={
        size === 'nav'
          ? 'inline-flex h-9 items-center justify-center whitespace-nowrap rounded-component-button bg-primary-500 px-3 text-caption font-medium uppercase tracking-[0.06em] text-accent-400 transition-colors hover:bg-lava active:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 md:px-4'
          : undefined
      }
    >
      {size === 'nav' ? (
        label
      ) : (
        <Button variant="hero-cta" className="min-w-[260px]">
          {label}
        </Button>
      )}
    </Link>
  );
}
