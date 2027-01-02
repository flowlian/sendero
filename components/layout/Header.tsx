'use client';

import { LogoMark } from '@/components/ui/LogoMark';
import { useState, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Menu, X } from 'lucide-react';
import { Link } from '@/lib/i18n/routing';
import { locales } from '@/lib/i18n/config';
import LanguageSwitcher, { localeLabels, useSwitchLocale } from '@/components/LanguageSwitcher';
import { Container } from '@/components/ui/Container';
import { RequestTripCta } from '@/components/RequestTripCta';

/**
 * Header links, shared by the desktop nav and the mobile menu. On the bar
 * itself the trip request is a button (`RequestTripCta`), not a text link.
 */
const navItems = [
  // Home page section; the object form keeps the locale prefix and adds the hash
  { id: 'senderos', href: { pathname: '/', hash: 'senderos' }, labelKey: 'nav.senderos' },
  { id: 'unterkunft', href: { pathname: '/', hash: 'unterkunft' }, labelKey: 'nav.unterkunft' },
  { id: 'preise', href: { pathname: '/', hash: 'preise' }, labelKey: 'nav.preise' },
  { id: 'anfragen', href: '/anfragen', labelKey: 'nav.buchen' },
] as const;

interface HeaderProps {
  /** Translucent bar while at the top of the page, for hero media. */
  overlay?: boolean;
}

export function Header({ overlay = false }: HeaderProps) {
  const t = useTranslations('header');
  const locale = useLocale();
  const switchLocale = useSwitchLocale();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // While the mobile menu is open: lock page scroll, close on Escape or
  // when the viewport grows past the burger menu (lg).
  useEffect(() => {
    if (!menuOpen) return;

    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const handleResize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    desktop.addEventListener('change', handleResize);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
      desktop.removeEventListener('change', handleResize);
    };
  }, [menuOpen]);

  return (
    <>
      {/* Skip to content link for keyboard navigation */}
      <a
        href="#main-content"
        className="skip-to-content"
      >
        {t('skipToContent')}
      </a>

      <header
        className={`fixed top-0 left-0 w-full transition-colors duration-300 ${
          // Open menu sits above the cookie banner (z-50); the header stays on top of it.
          menuOpen
            ? 'z-[70] bg-background'
            : scrolled
              ? 'z-50 bg-white shadow-sm'
              : overlay
                ? 'z-50 bg-background/60'
                : 'z-50 bg-transparent'
        }`}
      >
        <Container>
          <div className="flex py-6 md:py-[34px] gap-3 max-[374px]:gap-2 md:gap-6 items-center justify-between">
            {/* Logo */}
            <Link
              href="/"
              className="group flex flex-none items-center gap-3 max-[374px]:gap-2 focus-visible:outline-none"
              aria-label={t('ariaLabel')}
            >
              <LogoMark
                label={t('logoAlt')}
                className="h-12 w-12 flex-none rounded-full text-foreground transition-colors group-hover:text-accent-400 group-active:text-accent-400 group-focus-visible:text-accent-400 group-focus-visible:ring-2 group-focus-visible:ring-primary-500 group-focus-visible:ring-offset-2"
                circleClassName="fill-transparent group-hover:fill-primary-500 group-hover:stroke-primary-500 group-active:fill-primary-500 group-active:stroke-primary-500 group-focus-visible:fill-primary-500 group-focus-visible:stroke-primary-500"
              />
              {/* Smaller, then hidden, on the narrowest phones so the bar never overflows */}
              <span className="whitespace-nowrap text-caption font-medium leading-tight tracking-[0.06em] uppercase text-foreground max-[374px]:text-[12px] max-[359px]:hidden">
                Sendero<br />Bike Trails
              </span>
            </Link>

            <div className="flex flex-none items-center gap-3 max-[374px]:gap-2 md:gap-5 lg:gap-8">
              {/* Nav */}
              <nav className="hidden lg:flex items-center gap-6" aria-label={t('ariaLabel')}>
                {navItems.filter((item) => item.id !== 'anfragen').map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="whitespace-nowrap text-caption font-medium tracking-[0.06em] uppercase text-foreground transition-colors hover:text-primary-500"
                  >
                    {t(item.labelKey)}
                  </Link>
                ))}
              </nav>

              {/* Trip request: the main CTA, visible at every breakpoint */}
              <RequestTripCta label={t('nav.buchen')} source="header" size="nav" />

              {/* Language Switcher */}
              <div className="hidden lg:block">
                <LanguageSwitcher />
              </div>

              {/* Mobile menu toggle */}
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden flex items-center justify-center rounded-lg border border-foreground p-1.5 text-foreground transition-colors hover:bg-foreground hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 cursor-pointer"
                aria-label={t('mobileMenu.toggle')}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                {menuOpen ? (
                  <X className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </Container>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-background px-6 pt-(--header-height) pb-10 sm:px-10 lg:hidden"
        >
          <nav className="flex flex-col gap-6 pt-8" aria-label={t('mobileMenu.ariaLabel')}>
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="text-h3 text-foreground transition-colors hover:text-primary-500"
              >
                {t(item.labelKey)}
              </Link>
            ))}
          </nav>

          <div
            className="mt-auto flex gap-3 border-t border-foreground/20 pt-6"
            role="group"
            aria-label={t('mobileMenu.language')}
          >
            {locales.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  switchLocale(loc);
                }}
                aria-current={locale === loc ? 'true' : undefined}
                className={`rounded-lg border border-foreground px-4 py-2 text-caption font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
                  locale === loc
                    ? 'bg-foreground text-white'
                    : 'text-foreground hover:bg-foreground hover:text-white'
                }`}
              >
                {localeLabels[loc] ?? loc.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
