import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TermineSection } from '@/components/features/termine/TermineSection';
import { upcomingTermine, type Termin } from '@/lib/data/termine';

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

jest.mock('@/lib/i18n/routing', () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

jest.mock('posthog-js', () => ({ capture: jest.fn() }));

jest.mock('@/components/ui/Container', () => ({
  Container: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

// The 2nd date "few", the 3rd "soldOut", to see both states
const STATUS = ['available', 'few', 'soldOut'] as const;
const termine: Termin[] = upcomingTermine('2027-01-01').map((t, i) => ({ ...t, status: STATUS[i] ?? 'available' }));

const APRIL = '29.04. – 07.05.2027';
const MAY = /^13\.05\. – 21\.05\.2027/;
const cta = () => screen.getByRole('link', { name: 'Weiter zum Formular' });

describe('TermineSection', () => {
  it('offers every date and "Ich bin flexibel" as one choice, nothing picked', () => {
    render(<TermineSection termine={termine} />);
    expect(screen.getByRole('region', { name: 'Termine 2027' })).toHaveAttribute('id', 'termine');
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(8);
    radios.forEach((radio) => expect(radio).not.toBeChecked());
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Ausgebucht/ })).toBeDisabled();
    expect(screen.getByRole('radio', { name: /Wenige Plätze/ })).toBeEnabled();
    expect(screen.getByText('Hier ist das ganze Jahr Frühling')).toBeInTheDocument();
    expect(screen.queryByText('Vor der Reise')).not.toBeInTheDocument();
    expect(cta()).toHaveAttribute('href', '/anfragen');
  });

  it('shows the hints of the picked date and takes it to the form', async () => {
    const user = userEvent.setup();
    render(<TermineSection termine={termine} />);
    await user.click(screen.getByRole('radio', { name: MAY }));
    for (const phase of ['Vor der Reise', 'Während der Reise']) expect(screen.getByText(phase)).toBeInTheDocument();
    expect(screen.queryByText('Nach der Reise')).not.toBeInTheDocument();
    expect(screen.getByText(/Pfingstmontag/)).toBeInTheDocument();
    expect(cta()).toHaveAttribute('href', '/anfragen?termin=2027-05-13#termin');

    // Another date replaces it; parts without a hint are left out
    await user.click(screen.getByRole('radio', { name: APRIL }));
    expect(screen.getByRole('radio', { name: MAY })).not.toBeChecked();
    expect(screen.queryByText('Vor der Reise')).not.toBeInTheDocument();
    expect(screen.getByText('Nach der Reise')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Ich bin flexibel' }));
    expect(screen.queryByText('Nach der Reise')).not.toBeInTheDocument();
    expect(cta()).toHaveAttribute('href', '/anfragen?termin=flexible#termin');
  });

  it('keeps the date and the same tip in the calendar', async () => {
    const user = userEvent.setup();
    const { container } = render(<TermineSection termine={termine} />);
    await user.click(screen.getByRole('radio', { name: MAY }));
    const tip = container.querySelector('.bg-accent-200')?.outerHTML;

    await user.click(screen.getByRole('button', { name: 'Kalender' }));
    expect(container.querySelector('div.bg-accent-200')?.outerHTML).toBe(tip);
    const dates = screen.getByRole('group', { name: 'Termine 2027' });
    expect(within(dates).getByText('Mai 2027')).toBeInTheDocument();
    expect(within(dates).getByRole('button', { name: MAY })).toHaveAttribute('aria-pressed', 'true');
    expect(within(dates).getByRole('button', { name: /Ausgebucht/ })).toBeDisabled();
    expect(container.querySelector('[data-special="2027-05-17"]')).toBeInTheDocument();

    // Months without tours are skipped: May → June → October
    await user.click(screen.getByRole('button', { name: 'Nächster Monat' }));
    await user.click(screen.getByRole('button', { name: 'Nächster Monat' }));
    await user.click(within(dates).getByRole('button', { name: '28.10. – 05.11.2027' }));
    expect(screen.getByText(/Kinder verkleidet/)).toBeInTheDocument();
    expect(cta()).toHaveAttribute('href', '/anfragen?termin=2027-10-28#termin');

    await user.click(screen.getByRole('button', { name: 'Liste' }));
    expect(screen.getByRole('radio', { name: '28.10. – 05.11.2027' })).toBeChecked();
  });
});
