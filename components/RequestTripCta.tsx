'use client';

import { Button } from '@/components/ui/Button';
import { Link } from '@/lib/i18n/routing';
import posthog from 'posthog-js';

interface RequestTripCtaProps {
  label: string;
  /** Where the CTA is placed, sent with the PostHog event */
  source: string;
  /** Tour start date to preselect in the form (`/anfragen?termin=2027-04-22`) */
  termin?: string;
  /** Accessible name when the visible label alone is ambiguous (one per date row) */
  ariaLabel?: string;
  /** compact: a small pill link for lists (the date rows); nav: the header pill, text like the nav links; default: the hero CTA button */
  size?: 'default' | 'compact' | 'nav';
}

export function RequestTripCta({ label, source, termin, ariaLabel, size = 'default' }: RequestTripCtaProps) {
  const href = termin ? { pathname: '/anfragen', query: { termin } } : '/anfragen';
  const track = () => posthog.capture('request_trip_cta_clicked', termin ? { source, termin } : { source });

  if (size !== 'default') {
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        onClick={track}
        className={`inline-flex items-center justify-center whitespace-nowrap rounded-component-button bg-primary-500 font-medium uppercase tracking-[0.06em] text-accent-400 transition-colors hover:bg-lava active:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
          size === 'nav' ? 'h-9 px-3 text-caption md:px-4' : 'h-8 px-4 text-[11px] leading-none'
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <Link href={href} aria-label={ariaLabel} onClick={track}>
      <Button variant="hero-cta" className="w-[260px]">
        {label}
      </Button>
    </Link>
  );
}
