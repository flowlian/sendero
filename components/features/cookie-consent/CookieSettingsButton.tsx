'use client';

import { useTranslations } from 'next-intl';

/** Fired on window to show the cookie banner again, so visitors can change their choice */
export const OPEN_COOKIE_SETTINGS_EVENT = 'cookie-settings-open';

export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations('footer');

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
      className={className}
    >
      {t('legal.cookies')}
    </button>
  );
}
