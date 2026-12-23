'use client';

import { Button } from '@/components/ui/Button';
import { Link } from '@/lib/i18n/routing';
import posthog from 'posthog-js';

interface RequestTripCtaProps {
  label: string;
  /** Where the CTA is placed, sent with the PostHog event */
  source: string;
  /** compact: a small pill link (the header bar); default: the hero CTA button */
  size?: 'default' | 'compact';
}

export function RequestTripCta({ label, source, size = 'default' }: RequestTripCtaProps) {
  const track = () => posthog.capture('request_trip_cta_clicked', { source });

  if (size === 'compact') {
    return (
      <Link
        href="/anfragen"
        onClick={track}
        className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-component-button bg-primary-500 px-4 text-[11px] font-medium uppercase leading-none tracking-[0.06em] text-accent-400 transition-colors hover:bg-river-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
      >
        {label}
      </Link>
    );
  }

  return (
    <Link href="/anfragen" onClick={track}>
      <Button variant="hero-cta" className="w-[260px]">
        {label}
      </Button>
    </Link>
  );
}
