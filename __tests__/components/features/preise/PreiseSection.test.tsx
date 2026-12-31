import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  useRouter: () => ({ push: jest.fn() }),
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
  it('is the #preise section with the price first, the trip facts and what it covers, without a photo', () => {
    render(<PreiseSection />);
    expect(screen.getByRole('region', { name: 'Termine & Preise' })).toHaveAttribute('id', 'preise');
    const card = screen.getByRole('article');
    expect(within(card).queryByRole('img')).not.toBeInTheDocument();
    expect(card.firstElementChild).toHaveTextContent(/^3\.890 € p\. P\./);
    expect(within(card).getByText('9 Tage · 8 Nächte · 6 bis 7 Strecken · 1 Ruhetag')).toBeInTheDocument();
    expect(within(card).getByText('3.890 € p. P.')).toBeInTheDocument();
    expect(within(card).getByText('Kleine Gruppe, 5 bis 8 Gäste')).toBeInTheDocument();
    expect(within(card).getAllByRole('listitem')).toHaveLength(4);
    // The shorter trip is gone and private trips live in the FAQ
    expect(card).not.toHaveTextContent(/7 Tage|Privat/);
    expect(screen.getByText('Deine Anfrage ist unverbindlich.').parentElement).toHaveTextContent(/48 Stunden persönlich bei Dir/);
    expect(within(card).queryByRole('link')).not.toBeInTheDocument();
  });

  it('lists the dates by season as cards, each a link carrying the date', () => {
    render(<PreiseSection />);
    const spring = screen.getByRole('heading', { name: 'Frühling' }).parentElement?.nextElementSibling as HTMLElement;
    const autumn = screen.getByRole('heading', { name: 'Herbst' }).parentElement?.nextElementSibling as HTMLElement;
    expect(within(spring).getAllByRole('listitem')).toHaveLength(4);
    expect(within(autumn).getAllByRole('listitem')).toHaveLength(3);
    const first = within(spring).getAllByRole('listitem')[0];
    expect(within(first).getByText('22.04. – 30.04.2027')).toBeInTheDocument();
    expect(first).not.toHaveTextContent(/vom|bis/);
    const link = within(first).getByRole('link', { name: 'Termin 22.04. – 30.04.2027 anfragen' });
    expect(link).toHaveAttribute('href', '/anfragen?termin=2027-04-22#termin');
  });

  it('shows a status only when places are few or sold out, and no link when sold out', () => {
    render(<PreiseSection />);
    expect(screen.queryByText('freie Plätze')).not.toBeInTheDocument();
    expect(screen.getByText('Wenige Plätze')).toHaveClass('text-secondary-oro-700');
    const soldOut = screen.getByText('Ausgebucht').closest('li') as HTMLElement;
    expect(within(soldOut).queryByRole('link')).not.toBeInTheDocument();
  });

  it('switches to a calendar: pick a trip band, then request it', async () => {
    const user = userEvent.setup();
    render(<PreiseSection />);
    const list = screen.getByRole('button', { name: 'Liste' });
    expect(list).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Kalender' }));
    expect(screen.queryByRole('heading', { name: 'Frühling' })).not.toBeInTheDocument();
    expect(screen.getByText('April 2027')).toBeInTheDocument();

    // The first bookable trip is preselected; the sold-out one can't be picked
    expect(screen.getByRole('button', { name: '22.04. – 30.04.2027' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: 'Termin 22.04. – 30.04.2027 anfragen' })).toHaveAttribute(
      'href',
      '/anfragen?termin=2027-04-22#termin',
    );
    await user.click(screen.getByRole('button', { name: 'Nächster Monat' }));
    expect(screen.getByText('Mai 2027')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '06.05. – 14.05.2027' }));
    expect(screen.getByRole('link', { name: 'Termin 06.05. – 14.05.2027 anfragen' })).toHaveAttribute(
      'href',
      '/anfragen?termin=2027-05-06#termin',
    );
    expect(screen.getByRole('button', { name: /20\.05\. – 28\.05\.2027, Ausgebucht/ })).toBeDisabled();

    // Months without tours are skipped: April → May → June → October
    await user.click(screen.getByRole('button', { name: 'Nächster Monat' }));
    expect(screen.getByText('Juni 2027')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '03.06. – 11.06.2027' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Nächster Monat' }));
    expect(screen.getByText('Oktober 2027')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vorheriger Monat' })).toBeEnabled();
  });

  it('shows included, not included and the add-ons with their marks, then the video instead of a photo grid', () => {
    const { container } = render(<PreiseSection />);
    const video = screen.getByTestId('preise-video');
    const included = screen.getByRole('heading', { name: 'Das ist dabei' });
    expect(included.compareDocumentPosition(video) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('Flüge nach und von Pereira').closest('ul')).not.toHaveClass('text-gray-700');
    expect(container.querySelectorAll('li.aspect-square')).toHaveLength(0);
    // Only the poster until the band is near: the video must not load with the page
    expect(container.querySelector('video')).toBeNull();
    const marks = (list: HTMLElement | null) => new Set([...(list?.querySelectorAll('[data-mark]') ?? [])].map((m) => m.getAttribute('data-mark')));
    expect(marks(screen.getByText('8 Nächte im Doppelzimmer mit eigenem Bad').closest('ul'))).toEqual(new Set(['check']));
    expect(screen.getByText('Waschservice und WLAN')).toBeInTheDocument();
    expect(screen.queryByText('Waschmaschine')).not.toBeInTheDocument();
    const groups = within(included.parentElement as HTMLElement).getAllByRole('heading', { level: 4 });
    // The no-break space keeps the title to two lines on phones
    expect(groups.map((g) => g.textContent)).toEqual(['Fahrrad\u00a0& Begleitung', 'Dein Zuhause', 'Menschen\u00a0& Kultur']);
    const photos = within(included.parentElement as HTMLElement).getAllByRole('img');
    expect(photos.map((p) => p.getAttribute('src'))).toEqual([
      '/images/preise/fahrrad.webp',
      '/images/preise/zuhause.webp',
      '/images/preise/kultur.webp',
    ]);
    photos.forEach((p) => expect(p).toHaveAccessibleName());
    groups.forEach((g) => expect(g).toHaveClass('text-lava'));
    expect(screen.getByText('Auf Wunsch vegan oder glutenfrei')).toBeInTheDocument();
    expect(screen.queryByText(/Einzel- oder Doppelzimmer/)).not.toBeInTheDocument();
    expect(marks(screen.getByText('Auslandsreisekrankenversicherung (brauchst Du für die Reise)').closest('ul'))).toEqual(new Set(['cross']));
    const addons = screen.getByRole('heading', { name: 'Extras auf Wunsch' }).nextElementSibling as HTMLElement;
    expect(within(addons).getAllByRole('listitem')).toHaveLength(5);
    expect(screen.queryByText(/Fotobegleitung/)).not.toBeInTheDocument();
    expect(within(addons).getByText('Yoga & Atemarbeit (+25 € p. P.)')).toBeInTheDocument();
    expect(marks(addons)).toEqual(new Set(['plus']));
    // Same look as "Nicht dabei", only the mark differs
    const excluded = screen.getByRole('heading', { name: 'Nicht dabei' }).nextElementSibling as HTMLElement;
    expect(addons.className).toBe(excluded.className);
    expect(within(addons).queryByText(/Termales/)).not.toBeInTheDocument();
  });
});
