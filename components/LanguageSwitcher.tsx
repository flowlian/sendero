'use client';

import { useState, useRef, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/lib/i18n/routing';
import { locales } from '@/lib/i18n/config';
import posthog from 'posthog-js';

export const localeLabels: Record<string, string> = {
  en: 'EN',
  de: 'DE',
  es: 'ES',
};

/** Switches to another locale on the current path, keeping the query (e.g. `?termin=`) and the scroll position. */
export function useSwitchLocale() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (newLocale: string) => {
    // PostHog only runs after cookie consent; capturing before that logs an error
    if (newLocale !== locale && posthog.__loaded) {
      posthog.capture('language_switched', { from: locale, to: newLocale });
    }
    sessionStorage.setItem('scrollAfterLocaleSwitch', window.scrollY.toString());
    const cleanPath = pathname.replace(new RegExp(`^/(${locales.join('|')})`), '') || '/';
    router.replace(`${cleanPath}${window.location.search}`, { locale: newLocale });
  };
}

export default function LanguageSwitcher() {
  const t = useTranslations('header');
  const locale = useLocale();
  const switchTo = useSwitchLocale();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const switchLocale = (newLocale: string) => {
    switchTo(newLocale);
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as HTMLElement)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on Escape and give the focus back to the button
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Dropdown Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 rounded-lg border border-foreground px-2.5 py-1 text-caption font-medium text-foreground transition-colors hover:bg-foreground hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 cursor-pointer"
        aria-label={`${t('mobileMenu.language')}: ${localeLabels[locale]}`}
        aria-expanded={isOpen}
      >
        <span>{localeLabels[locale]}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="w-4 h-4 flex-none"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-32 rounded-md bg-gray-950/95 border border-white/20 shadow-lg z-50">
          <div className="py-1" role="menu" aria-orientation="vertical">
            {locales.map((loc) => (
              <button
                key={loc}
                onClick={() => switchLocale(loc)}
                className={`block w-full text-left px-4 py-2 text-caption transition-colors cursor-pointer ${
                  locale === loc
                    ? 'bg-primary-500/20 text-white font-semibold'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
                role="menuitem"
              >
                {localeLabels[loc] ?? loc.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
