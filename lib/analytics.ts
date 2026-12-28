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
  if (!key || !hasAnalyticsConsent()) return;

  if (posthog.__loaded) {
    // The visitor declined earlier on this page and has now accepted again.
    if (posthog.has_opted_out_capturing()) {
      posthog.opt_in_capturing();
      posthog.startSessionRecording();
    }
    return;
  }

  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || '/ingest',
    ui_host: 'https://eu.posthog.com',
    capture_pageview: false,
    capture_pageleave: true,
    capture_exceptions: true,
    persistence: 'localStorage+cookie',
    // Withdrawing consent also deletes the cookie and turns storage off.
    opt_out_persistence_by_default: true,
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

/** Stops tracking and recording and deletes what PostHog stored on the device. */
export function stopPostHog(): void {
  if (posthog.__loaded) {
    posthog.stopSessionRecording();
    posthog.opt_out_capturing();
    posthog.reset();
  }
  Object.keys(sessionStorage)
    .filter((name) => name.startsWith('ph_'))
    .forEach((name) => sessionStorage.removeItem(name));
}

/** Records a page view, starting PostHog first if needed. Does nothing without consent. */
export function capturePageView(url: string): void {
  initPostHog();
  if (posthog.__loaded && hasAnalyticsConsent()) posthog.capture('$pageview', { $current_url: url });
}
