"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { CONSENT_STORAGE_KEY, capturePageView, hasAnalyticsConsent, stopPostHog } from "@/lib/analytics";
import { OPEN_COOKIE_SETTINGS_EVENT } from "./CookieSettingsButton";
import { Container } from "@/components/ui/Container";

export const STORAGE_KEY = CONSENT_STORAGE_KEY;
/** Fired on window when the visitor accepts or declines, so other fixed UI can react */
export const CONSENT_EVENT = "cookie-consent-change";

export function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const locale = useLocale();
  const [visible, setVisible] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  /** The button that reopened the banner; gets the focus back once it closes */
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);

    const reopen = () => {
      openerRef.current = document.activeElement as HTMLElement | null;
      setVisible(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  // Only when reopened: on the first visit the banner must not steal the focus.
  useEffect(() => {
    if (visible && openerRef.current) bannerRef.current?.focus();
  }, [visible]);

  function close() {
    setVisible(false);
    openerRef.current?.focus();
    openerRef.current = null;
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }

  function handleAccept() {
    const alreadyAccepted = hasAnalyticsConsent();
    localStorage.setItem(STORAGE_KEY, "accepted");
    // This page's view was not recorded yet, because it happened before consent.
    if (!alreadyAccepted) capturePageView(window.location.href);
    close();
  }

  function handleDecline() {
    localStorage.setItem(STORAGE_KEY, "declined");
    stopPostHog();
    close();
  }

  if (!visible) return null;

  return (
    <div
      ref={bannerRef}
      tabIndex={-1}
      role="region"
      aria-label={t("ariaLabel")}
      className="outline-none fixed bottom-0 left-0 right-0 z-50 text-white py-4 shadow-lg backdrop-blur-sm bg-gray-950/80 border-t-[0.5px] border-white/25"
    >
      <Container className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
        <p className="text-sm leading-relaxed flex-1 text-gray-200">
          {t("text")}{" "}
          <Link
            href={`/${locale}/datenschutz`}
            className="underline underline-offset-2 hover:text-primary-500 transition-colors"
          >
            {t("learnMore")}
          </Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleDecline}
            className="px-4 py-2 text-sm border border-white/30 rounded hover:border-white/60 transition-colors"
          >
            {t("decline")}
          </button>
          <button
            onClick={handleAccept}
            className="px-4 py-2 text-sm bg-white hover:bg-white/90 text-gray-950 font-semibold rounded transition-colors"
          >
            {t("accept")}
          </button>
        </div>
      </Container>
    </div>
  );
}
