import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TripFaqSection } from '@/components/features/tripFaq/TripFaqSection';
import deMessages from '@/messages/de.json';

const faq = deMessages.tripFaq;

jest.mock('next-intl', () => {
  const messages = jest.requireActual('@/messages/de.json').tripFaq;
  const t = (key: string) => messages[key];
  t.raw = (key: string) => messages[key];
  return { useTranslations: () => t };
});

jest.mock('@/lib/i18n/routing', () => ({
  Link: ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

jest.mock('@/components/ui/Container', () => ({
  Container: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('TripFaqSection', () => {
  it('is a labelled section with the #fragen anchor', () => {
    render(<TripFaqSection />);
    const section = screen.getByRole('region', { name: faq.heading });
    expect(section).toHaveAttribute('id', 'fragen');
    expect(within(section).getByRole('heading', { level: 2, name: faq.heading })).toBeInTheDocument();
  });

  it('lists every question as an h3 button, closed by default', () => {
    render(<TripFaqSection />);
    const questions = screen.getAllByRole('heading', { level: 3 });
    expect(questions.map((h) => h.textContent)).toEqual(faq.items.map((item) => item.question));
    screen.getAllByRole('button').forEach((button) => {
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('opens an answer in place and keeps the others closed', async () => {
    const user = userEvent.setup();
    render(<TripFaqSection />);
    const [first, second] = faq.items;

    const trigger = screen.getByRole('button', { name: first.question });
    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('region', { name: first.question });
    first.paragraphs.forEach((p) => expect(within(panel).getByText(p)).toBeVisible());
    expect(screen.getByRole('button', { name: second.question })).toHaveAttribute('aria-expanded', 'false');
  });

  it('ends with a link to the request form', () => {
    render(<TripFaqSection />);
    expect(screen.getByRole('link', { name: faq.ctaLink })).toHaveAttribute('href', '/anfragen');
  });
});
