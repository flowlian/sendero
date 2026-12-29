import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TripFaqSection } from '@/components/features/tripFaq/TripFaqSection';
import deMessages from '@/messages/de.json';

const faq = deMessages.tripFaq;
const items = faq.groups.flatMap((group) => group.items);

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

  it('lists every question as an h4 button under the h3 of its group, closed by default', () => {
    render(<TripFaqSection />);
    const names = (level: number) => screen.getAllByRole('heading', { level }).map((h) => h.textContent);
    expect(names(3)).toEqual(['Die Reise', 'Sicherheit', 'Vorbereitung']);
    expect(names(4)).toEqual(items.map((item) => item.question));
    screen.getAllByRole('button').forEach((button) => {
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('opens an answer in place and keeps the others closed', async () => {
    const user = userEvent.setup();
    render(<TripFaqSection />);
    const [first, second] = items;

    const trigger = screen.getByRole('button', { name: first.question });
    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('region', { name: first.question });
    first.paragraphs.forEach((p) => expect(within(panel).getByText(p)).toBeVisible());
    expect(screen.getByRole('button', { name: second.question })).toHaveAttribute('aria-expanded', 'false');
  });

  it('ends with a link that opens an email to Julian', () => {
    render(<TripFaqSection />);
    expect(screen.getByRole('link', { name: faq.ctaLink })).toHaveAttribute('href', 'mailto:julian@senderobiketrails.com');
  });

  it('marks the questions with a + that turns into a −', async () => {
    const user = userEvent.setup();
    const { container } = render(<TripFaqSection />);
    expect(container.querySelectorAll('svg[data-icon="plus"]')).toHaveLength(items.length);
    const first = screen.getAllByRole('button')[0];
    const bar = first.querySelectorAll('path')[1];
    expect(bar).not.toHaveClass('rotate-90');
    await user.click(first);
    expect(bar).toHaveClass('rotate-90', 'opacity-0');
  });
});
