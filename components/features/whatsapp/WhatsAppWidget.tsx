'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { FaWhatsapp } from 'react-icons/fa6';
import { X } from 'lucide-react';
import posthog from 'posthog-js';
import { usePathname } from '@/lib/i18n/routing';
import { buildWhatsAppUrl } from '@/lib/contact';
import { STORAGE_KEY, CONSENT_EVENT } from '@/components/features/cookie-consent/CookieBanner';

const PORTRAIT_SRC = '/images/anfragen/julian-portrait.jpg';

const ctaBase =
  'flex h-[42px] w-full items-center justify-center rounded-component-button px-6 text-caption font-medium uppercase leading-tight tracking-[0.06em] transition-[color,background-color,scale] duration-fast ease-out-strong motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

/**
 * WhatsApp welcome widget
 *
 * Floating button on every page that opens a short welcome from Julian and
 * one way in: a WhatsApp chat with a general opening line already typed in
 * the visitor's language. Stays hidden until the cookie banner has been
 * answered, since both share the bottom edge.
 */
export function WhatsAppWidget() {
  const t = useTranslations('whatsapp');
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const cardId = useId();
  const titleId = useId();

  useEffect(() => {
    const check = () => setReady(Boolean(localStorage.getItem(STORAGE_KEY)));
    check();
    window.addEventListener(CONSENT_EVENT, check);
    return () => window.removeEventListener(CONSENT_EVENT, check);
  }, []);

  useEffect(() => {
    if (!open) return;
    ctaRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  if (!ready) return null;

  const toggle = () => {
    if (!open) posthog.capture('whatsapp_widget_opened', { path: pathname });
    setOpen((value) => !value);
  };

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const startChat = () => {
    posthog.capture('whatsapp_chat_started', { path: pathname });
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      <div
        id={cardId}
        role="dialog"
        aria-labelledby={titleId}
        aria-hidden={!open}
        inert={!open}
        className={`absolute bottom-[72px] right-0 w-[min(320px,calc(100vw-48px))] origin-bottom-right rounded-md border border-gray-300 bg-white p-5 shadow-lg transition-[opacity,scale] duration-200 ease-out-strong motion-reduce:transition-opacity ${
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0 motion-reduce:scale-100'
        }`}
      >
        <div className="flex items-center gap-3">
          <Image
            src={PORTRAIT_SRC}
            alt=""
            width={40}
            height={40}
            sizes="40px"
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
          <p id={titleId} className="min-w-0 flex-1 text-sm font-bold text-foreground">
            {t('card.name')}
          </p>
          <button
            type="button"
            onClick={close}
            aria-label={t('card.close')}
            className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-silver transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-foreground">{t('card.greeting')}</p>

        <a
          ref={ctaRef}
          href={buildWhatsAppUrl(t('message.opening'))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={startChat}
          className={`${ctaBase} mt-5 bg-primary-500 text-accent-400 hover:bg-river-forest`}
        >
          {t('card.cta')}
        </a>

        <p className="mt-4 text-center text-xs text-silver">{t('card.hint')}</p>
      </div>

      <button
        ref={toggleRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={cardId}
        aria-label={t('button.ariaLabel')}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-accent-400 shadow-lg transition-[background-color,scale] duration-fast ease-out-strong hover:bg-river-forest motion-safe:active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
      >
        {open ? <X className="h-6 w-6" aria-hidden="true" /> : <FaWhatsapp className="h-7 w-7" aria-hidden="true" />}
      </button>
    </div>
  );
}
