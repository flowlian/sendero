'use client';

import { Button } from '@/components/ui/Button';
import { Link, useRouter } from '@/lib/i18n/routing';
import { LoaderCircle } from 'lucide-react';
import posthog from 'posthog-js';
import { useEffect, useRef, useState, useTransition, type MouseEvent, type ReactNode } from 'react';

/** Id of the dates in the request form, where the date links land */
export const TERMIN_ANCHOR = 'termin';
/** How long a picked date shows its selected state before the form opens */
const PICKED_MS = 400;

/** One date at a time: true from the first tap until the form has opened */
let picking = false;

interface TerminLinkProps {
  href: string;
  ariaLabel?: string;
  className?: string;
  onPick: () => void;
  children: ReactNode;
}

/**
 * Link to the form with a date. A plain click first shows the date as picked
 * (`data-pending`), then opens the form; new-tab clicks work as on any link.
 */
function TerminLink({ href, ariaLabel, className, onPick, children }: TerminLinkProps) {
  const router = useRouter();
  const [picked, setPicked] = useState(false);
  const [isNavigating, startTransition] = useTransition();
  const timer = useRef<number | undefined>(undefined);
  const pending = picked || isNavigating;

  useEffect(() => {
    if (!pending) return;
    return () => {
      picking = false;
    };
  }, [pending]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      onPick();
      return;
    }
    event.preventDefault();
    if (picking) return;
    picking = true;
    onPick();
    setPicked(true);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(
      () => {
        startTransition(() => router.push(href));
        setPicked(false);
      },
      reducedMotion ? 0 : PICKED_MS,
    );
  };

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-busy={pending || undefined}
      data-pending={pending || undefined}
      onClick={handleClick}
      className={className}
    >
      {children}
    </Link>
  );
}

interface RequestTripCtaProps {
  label: ReactNode;
  /** Where the CTA is placed, sent with the PostHog event */
  source: string;
  /** Tour start date to preselect in the form (`/anfragen?termin=2027-04-22#termin`) */
  termin?: string;
  /** Accessible name when the visible label alone is ambiguous (one per date row) */
  ariaLabel?: string;
  /** compact: a small pill link for lists (the date rows); nav: the header pill, text like the nav links; card: the bare link, styled by className (the date cards); default: the hero CTA button */
  size?: 'default' | 'compact' | 'nav' | 'card';
  /** Only for size "card" */
  className?: string;
}

export function RequestTripCta({ label, source, termin, ariaLabel, size = 'default', className }: RequestTripCtaProps) {
  const track = () => posthog.capture('request_trip_cta_clicked', termin ? { source, termin } : { source });

  const link = (linkClass: string | undefined, children: ReactNode) =>
    termin ? (
      <TerminLink
        href={`/anfragen?termin=${termin}#${TERMIN_ANCHOR}`}
        ariaLabel={ariaLabel}
        onPick={track}
        className={linkClass}
      >
        {children}
      </TerminLink>
    ) : (
      <Link href="/anfragen" aria-label={ariaLabel} onClick={track} className={linkClass}>
        {children}
      </Link>
    );

  if (size === 'card') return link(className, label);

  if (size !== 'default') {
    return link(
      `group relative inline-flex items-center justify-center whitespace-nowrap rounded-component-button bg-primary-500 font-medium uppercase tracking-[0.06em] text-accent-400 transition-colors hover:bg-lava active:bg-primary-700 data-pending:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
        size === 'nav' ? 'h-9 px-3 text-caption md:px-4' : 'h-8 px-4 text-[11px] leading-none'
      }`,
      termin ? (
        <>
          <span className="group-data-pending:opacity-0">{label}</span>
          <LoaderCircle aria-hidden="true" className="absolute hidden size-4 animate-spin group-data-pending:block" />
        </>
      ) : (
        label
      ),
    );
  }

  return link(
    undefined,
    <Button variant="hero-cta" className="w-[260px]">
      {label}
    </Button>,
  );
}
