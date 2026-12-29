/**
 * WhatsAppWidget Test Suite
 *
 * Uses the real German copy from messages/de.json through a tiny next-intl mock.
 *
 * @see components/features/whatsapp/WhatsAppWidget.tsx
 */

import React from 'react';
import { act, render, screen, within } from '@testing-library/react';
import posthog from 'posthog-js';
import userEvent from '@testing-library/user-event';
import { WhatsAppWidget } from '@/components/features/whatsapp/WhatsAppWidget';
import { STORAGE_KEY, CONSENT_EVENT } from '@/components/features/cookie-consent/CookieBanner';
import de from '@/messages/de.json';

jest.mock('next-intl', () => {
  const messages = require('@/messages/de.json');
  const resolve = (path: string): unknown =>
    path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)?.[key], messages);

  return {
    useLocale: () => 'de',
    useTranslations: (namespace: string) => (key: string, values: Record<string, string> = {}) =>
      String(resolve(`${namespace}.${key}`) ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? ''),
  };
});

let mockPathname = '/anfragen';
jest.mock('@/lib/i18n/routing', () => ({ usePathname: () => mockPathname }));

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />,
}));

jest.mock('posthog-js', () => ({ capture: jest.fn() }));

const copy = de.whatsapp;
const textOf = (link: HTMLElement) => new URL(link.getAttribute('href')!).searchParams.get('text');

const renderReady = () => {
  localStorage.setItem(STORAGE_KEY, 'accepted');
  return render(<WhatsAppWidget />);
};

describe('WhatsAppWidget', () => {
  beforeEach(() => {
    localStorage.clear();
    mockPathname = '/anfragen';
  });

  it('stays hidden until the cookie banner is answered', () => {
    render(<WhatsAppWidget />);
    expect(screen.queryByRole('button', { name: copy.button.ariaLabel })).not.toBeInTheDocument();

    act(() => {
      localStorage.setItem(STORAGE_KEY, 'declined');
      window.dispatchEvent(new Event(CONSENT_EVENT));
    });

    expect(screen.getByRole('button', { name: copy.button.ariaLabel })).toBeInTheDocument();
  });

  it('opens the welcome card and focuses the chat link', async () => {
    renderReady();
    const toggle = screen.getByRole('button', { name: copy.button.ariaLabel });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const dialog = screen.getByRole('dialog', { name: copy.card.name });
    expect(dialog).toBeVisible();
    expect(dialog).toHaveAccessibleDescription(copy.card.greeting);
    expect(within(dialog).getByText(copy.card.greeting)).toBeInTheDocument();
    expect(within(dialog).queryByText(copy.card.name)).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/Öffnet WhatsApp/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: copy.card.cta })).toHaveFocus();
  });

  it('offers one chat link with the general opening line', async () => {
    renderReady();
    await userEvent.click(screen.getByRole('button', { name: copy.button.ariaLabel }));

    const links = within(screen.getByRole('dialog', { name: copy.card.name })).getAllByRole('link');
    expect(links).toHaveLength(1);

    const [cta] = links;
    expect(cta).toHaveAccessibleName(copy.card.cta);
    expect(cta).toHaveAttribute('href', expect.stringMatching(/^https:\/\/api\.whatsapp\.com\/send\?phone=4917631470193&text=/));
    expect(cta).toHaveAttribute('target', '_blank');
    expect(textOf(cta)).toBe(copy.message.opening);
  });

  it('uses the same opening line on every page', async () => {
    mockPathname = '/impressum';
    renderReady();
    await userEvent.click(screen.getByRole('button', { name: copy.button.ariaLabel }));

    expect(textOf(screen.getByRole('link', { name: copy.card.cta }))).toBe(copy.message.opening);
  });

  it('tracks the chat start with the current path', async () => {
    renderReady();
    await userEvent.click(screen.getByRole('button', { name: copy.button.ariaLabel }));
    await userEvent.click(screen.getByRole('link', { name: copy.card.cta }));

    expect(posthog.capture).toHaveBeenCalledWith('whatsapp_chat_started', { path: '/anfragen' });
  });

  it('closes on Escape and returns focus to the button', async () => {
    renderReady();
    const toggle = screen.getByRole('button', { name: copy.button.ariaLabel });
    await userEvent.click(toggle);

    await userEvent.keyboard('{Escape}');

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    renderReady();
    const toggle = screen.getByRole('button', { name: copy.button.ariaLabel });
    await userEvent.click(toggle);

    await userEvent.click(document.body);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  describe('next to the date list or the request form (phones)', () => {
    let notify: (isIntersecting: boolean) => void;
    const original = global.IntersectionObserver;

    beforeEach(() => {
      global.IntersectionObserver = class {
        targets: HTMLElement[] = [];
        constructor(callback: (entries: { target: HTMLElement; isIntersecting: boolean }[]) => void) {
          notify = (isIntersecting) =>
            act(() =>
              callback(this.targets.map((target) => ({ target, isIntersecting }))),
            );
        }
        observe(el: HTMLElement) {
          this.targets.push(el);
        }
        disconnect() {}
      } as unknown as typeof IntersectionObserver;
    });

    afterEach(() => {
      global.IntersectionObserver = original;
    });

    const renderBesideList = () => {
      localStorage.setItem(STORAGE_KEY, 'accepted');
      render(
        <>
          <div data-whatsapp-clear />
          <WhatsAppWidget />
        </>,
      );
      const toggle = screen.getByRole('button', { name: copy.button.ariaLabel });
      return { toggle, root: toggle.parentElement! };
    };

    it('steps aside while a marked element is on screen and comes back after', () => {
      const { root } = renderBesideList();
      expect(root).not.toHaveClass('max-md:invisible');

      notify(true);
      expect(root).toHaveClass('max-md:invisible');

      notify(false);
      expect(root).not.toHaveClass('max-md:invisible');
    });

    it('stays while the welcome card is open', async () => {
      const { toggle, root } = renderBesideList();
      await userEvent.click(toggle);

      notify(true);
      expect(root).not.toHaveClass('max-md:invisible');
    });
  });
});
