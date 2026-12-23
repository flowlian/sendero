import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { PreiseSection } from '@/components/features/preise/PreiseSection';

jest.mock('next-intl', () => {
  const messages = require('@/messages/de.json');
  const resolve = (path: string): unknown =>
    path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)?.[key], messages);
  return {
    useLocale: () => 'de',
    useTranslations: (ns: string) => {
      const t = (key: string, values: Record<string, string> = {}) =>
        String(resolve(`${ns}.${key}`) ?? key).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
      t.raw = (key: string) => resolve(`${ns}.${key}`);
      return t;
    },
  };
});

// Pin "today" before the first tour so every date shows, whenever the suite runs;
// mark the 2nd date "few" and the 3rd "soldOut" to see the status chips
jest.mock('@/lib/data/termine', () => {
  const actual = jest.requireActual('@/lib/data/termine');
  const status = ['available', 'few', 'soldOut'];
  return {
    ...actual,
    upcomingTermine: () =>
      actual.upcomingTermine('2027-01-01').map((t: { status: string }, i: number) => ({ ...t, status: status[i] ?? t.status })),
  };
});

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _fill, ...props }: Record<string, unknown>) => <img {...props} />,
}));

jest.mock('@/lib/i18n/routing', () => ({
  Link: ({ href, children, ...props }: { href: string | { pathname: string; query?: Record<string, string> }; children: React.ReactNode }) => {
    const url = typeof href === 'string' ? href : `${href.pathname}?${new globalThis.URLSearchParams(href.query).toString()}`;
    return (
      <a href={url} {...props}>
        {children}
      </a>
    );
  },
}));

jest.mock('posthog-js', () => ({ capture: jest.fn() }));

jest.mock('@/components/ui/Container', () => ({
  Container: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('PreiseSection', () => {
  it('is the #preise section with a square photo, the meta line, the price and the 7 day line', () => {
    render(<PreiseSection />);
    expect(screen.getByRole('region', { name: 'Preise & Termine' })).toHaveAttribute('id', 'preise');
    const card = screen.getByRole('article');
    expect(within(card).getByRole('img').parentElement).toHaveClass('aspect-square');
    const meta = within(card).getByText('9 Tage · 8 Nächte · 6 bis 7 Rides');
    expect(meta.parentElement).not.toHaveClass('border-t');
    expect(within(card).getByText('ab 3.890 € p. P.')).toBeInTheDocument();
    expect(within(card).getByText('Auch möglich: 7-Tage-Version.')).toBeInTheDocument();
    expect(within(card).queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText(/\*/)).not.toBeInTheDocument();
  });

  it('lists the dates by season as "vom … bis …" with a "Buchen" link carrying the date', () => {
    render(<PreiseSection />);
    const spring = screen.getByRole('heading', { name: 'Frühling' }).nextElementSibling as HTMLElement;
    const autumn = screen.getByRole('heading', { name: 'Herbst' }).nextElementSibling as HTMLElement;
    expect(within(spring).getAllByRole('listitem')).toHaveLength(4);
    expect(within(autumn).getAllByRole('listitem')).toHaveLength(3);
    const first = within(spring).getAllByRole('listitem')[0];
    expect(first).toHaveTextContent('vom 08.04.2027 bis 16.04.2027');
    const link = within(first).getByRole('link', { name: 'Termin 08.04. – 16.04.2027 buchen' });
    expect(link).toHaveAttribute('href', '/anfragen?termin=2027-04-08');
    expect(link).toHaveTextContent('Buchen');
    expect(link.querySelector('button')).toBeNull();
  });

  it('shows the status under each button: free places in green, few in oro, sold out without a link', () => {
    render(<PreiseSection />);
    expect(screen.getAllByText('freie Plätze')).toHaveLength(5);
    expect(screen.getAllByText('freie Plätze')[0]).toHaveClass('text-landscape-verde-musgo');
    expect(screen.getByText('Wenige Plätze')).toHaveClass('text-secondary-oro-600');
    const soldOut = screen.getByText('Ausgebucht').closest('li') as HTMLElement;
    expect(within(soldOut).queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows six photos, then included, not included and the add-ons as bullet lists', () => {
    const { container } = render(<PreiseSection />);
    expect(container.querySelectorAll('li.aspect-square img')).toHaveLength(6);
    expect(screen.getByText('Doppelzimmer mit eigenem Bad').closest('ul')).toHaveClass('list-disc');
    expect(screen.getByText('Ausgewählte Mahlzeiten (6 Abendessen, 5 Mittagessen)')).toBeInTheDocument();
    expect(screen.queryByText(/Einzel- oder Doppelzimmer/)).not.toBeInTheDocument();
    expect(screen.getByText('Reiseversicherung (verpflichtend)').closest('ul')).toHaveClass('list-disc');
    const addons = screen.getByRole('heading', { name: 'Extras nach Absprache' }).nextElementSibling as HTMLElement;
    expect(within(addons).getAllByRole('listitem')).toHaveLength(7);
    expect(within(addons).getByText('Einzelzimmer (+300 €)')).toBeInTheDocument();
  });
});
