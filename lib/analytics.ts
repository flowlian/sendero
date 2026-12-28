import posthog from 'posthog-js';

export const CONSENT_STORAGE_KEY = 'cookie-consent';

export function hasAnalyticsConsent(): boolean {
  return localStorage.getItem(CONSENT_STORAGE_KEY) === 'accepted';
}

/**
 * Starts PostHog, but only if the visitor accepted the cookie banner: before that,
 * nothing may be stored on their device or sent to PostHog. Safe to call repeatedly.
 */
export function initPostHog(): void {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || posthog.__loaded || !hasAnalyticsConsent()) return;

  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || '/ingest',
    ui_host: 'https://eu.posthog.com',
    capture_pageview: false,
    capture_pageleave: true,
    capture_exceptions: true,
    persistence: 'localStorage+cookie',
    session_recording: {
      maskAllInputs: true,
    },
    loaded: (ph) => {
      if (process.env.NODE_ENV === 'development') ph.debug();
      // Clears an opt-out stored by an earlier version of the banner.
      if (!ph.has_opted_in_capturing()) ph.opt_in_capturing();
    },
  });
}

/** Records a page view, starting PostHog first if needed. Does nothing without consent. */
export function capturePageView(url: string): void {
  initPostHog();
  if (posthog.__loaded) posthog.capture('$pageview', { $current_url: url });
}
