import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { PreiseSection } from '@/components/features/preise/PreiseSection';

jest.mock('next-intl', () => {
  const messages = require('@/messages/de.json');
  const resolve = (path: string): unknown =>
    path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)?.[key], messages);
  return {
    useLocale: () => 'de',
    useTranslations: (ns?: string) => {
      const t = (key: string, values: Record<string, string> = {}) =>
        String(resolve(ns ? `${ns}.${key}` : key) ?? key).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
      t.raw = (key: string) => resolve(ns ? `${ns}.${key}` : key);
      return t;
    },
  };
});

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _fill, ...props }: Record<string, unknown>) => <img {...props} />,
}));

jest.mock('@/components/ui/Container', () => ({
  Container: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('PreiseSection', () => {
  it('starts with the price, the trip facts and what it covers', () => {
    render(<PreiseSection />);
    expect(screen.getByRole('region', { name: 'Preis' })).toHaveAttribute('id', 'preise');
    const card = screen.getByRole('article');
    expect(card.firstElementChild).toHaveTextContent('3.890 € p. P.');
    expect(card).toHaveTextContent('9 Tage · 8 Nächte · 6 bis 7 Strecken · 1 Ruhetag');
    expect(within(card).getAllByRole('listitem')).toHaveLength(5);
    expect(card).toHaveTextContent('Einzelzimmer +280 €');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows each included group with a square slideshow of four photos that have alt texts', () => {
    render(<PreiseSection />);
    for (const name of ['Fahrrad & Team', 'Dein Zuhause', 'Menschen & Kultur']) {
      expect(screen.getByRole('heading', { level: 3, name })).toHaveClass('text-lava');
      const show = screen.getByRole('region', { name });
      expect(show).toHaveClass('aspect-square');
      expect(within(show).getByText('Foto 1 von 4', { selector: '[aria-live]' })).toBeInTheDocument();
      // No arrows or dots on the small squares, just pause
      expect(within(show).getAllByRole('button')).toHaveLength(1);
      expect(within(show).getByRole('button', { name: 'Automatischen Wechsel anhalten' })).toBeInTheDocument();
      for (const img of show.querySelectorAll('img')) expect(img.getAttribute('alt')).toMatch(/ /);
    }
  });

  it('puts "Nicht dabei" above the extras, both titles green, no brackets in the extras', () => {
    render(<PreiseSection />);
    const excluded = screen.getByRole('heading', { name: 'Nicht dabei' });
    const addons = screen.getByRole('heading', { name: 'Extras auf Wunsch' });
    expect(excluded.compareDocumentPosition(addons) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const heading of [excluded, addons]) expect(heading).toHaveClass('text-primary-500');
    const list = addons.nextElementSibling as HTMLElement;
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    expect(list).not.toHaveTextContent(/[()]/);
    expect(list.querySelectorAll('[data-mark="plus"]')).toHaveLength(4);
    expect(excluded.nextElementSibling?.querySelectorAll('[data-mark="cross"]')).toHaveLength(5);
  });
});
