import React from 'react';
import { render, screen, within } from '@testing-library/react';
import HomePage from '@/app/[locale]/page';

jest.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { rich: (key: string) => key }),
  useLocale: () => 'en',
}));

jest.mock('next-intl/server', () => ({
  getTranslations: jest.fn(),
}));

jest.mock('@/lib/seo/jsonLd', () => ({
  breadcrumbSchema: () => ({}),
}));

jest.mock('@/lib/seo/canonical', () => ({
  buildAlternates: () => ({ canonical: '/', languages: {} }),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => <img {...props} />,
}));

jest.mock('@/lib/i18n/routing', () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

jest.mock('@/components/layout/Header', () => ({
  Header: () => <div data-testid="header" />,
}));

jest.mock('@/components/layout/Footer', () => ({
  Footer: () => <div data-testid="footer" />,
}));

jest.mock('@/components/ui/Container', () => ({
  Container: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="container">{children}</div>
  ),
}));

jest.mock('@/components/HeroVideo', () => () => <div data-testid="hero-video" />);
jest.mock('@/components/HeroStill', () => () => <div data-testid="hero-still" />);
jest.mock('@/components/ScrollIndicator', () => () => <div data-testid="scroll-indicator" />);
jest.mock('@/components/ScrollReveal', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('@/components/BottomEmailCapture', () => () => <div data-testid="bottom-email" />);

jest.mock('@/components/features/testimonials/TestimonialsSection', () => ({
  TestimonialsSection: () => <div data-testid="testimonials-section" />,
}));

jest.mock('@/components/features/tourGrid/TourGrid', () => ({
  TourGrid: () => <div data-testid="tour-grid" />,
}));

jest.mock('@/components/features/senderos/SenderosSection', () => ({
  SenderosSection: () => <div data-testid="senderos-section" />,
}));

jest.mock('@/components/features/accommodation/AccommodationSection', () => ({
  AccommodationSection: () => <div data-testid="accommodation-section" />,
}));

jest.mock('@/components/features/termine/TermineSection', () => ({
  TermineSection: () => <div data-testid="termine-section" />,
}));
jest.mock('@/components/features/preise/PreiseVideo', () => ({ PreiseVideo: () => null }));
jest.mock('@/components/features/preise/PreiseSection', () => ({
  PreiseSection: () => <div data-testid="preise-section" />,
}));

jest.mock('@/components/features/tripFaq/TripFaqSection', () => ({
  TripFaqSection: () => <div data-testid="trip-faq-section" />,
}));

jest.mock('@/components/seo/JsonLd', () => ({
  JsonLd: () => null,
}));

describe('HomePage section flow', () => {
  it('renders the trip summary under the headline in the video hero, before the tour grid', () => {
    const { container } = render(<HomePage />);
    const hero = container.querySelector('.hero-section') as HTMLElement;

    expect(within(hero).getByRole('heading', { level: 1, name: 'title' })).toBeInTheDocument();
    // "9 Tage | Kleine Gruppen | Uralte Pfade": pipes for the eye, sentences for screen readers
    expect(within(hero).getByText((_, el) => el?.tagName === 'P' && el.textContent === 'subheading.')).toBeInTheDocument();
    // The trip request CTA lives in the header now
    expect(within(hero).queryByRole('link')).not.toBeInTheDocument();
    expect(within(hero).queryByTestId('bottom-email')).not.toBeInTheDocument();

    const tourGrid = screen.getByTestId('tour-grid');
    const DOCUMENT_POSITION_PRECEDING = 2;
    expect(tourGrid.compareDocumentPosition(hero) & DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  });

  it('places the guest quotes between the hero and the tour grid', () => {
    const { container } = render(<HomePage />);
    const hero = container.querySelector('.hero-section') as HTMLElement;
    const quotes = screen.getByTestId('testimonials-section');
    const FOLLOWING = 4;

    expect(hero.compareDocumentPosition(quotes) & FOLLOWING).toBeTruthy();
    expect(quotes.compareDocumentPosition(screen.getByTestId('tour-grid')) & FOLLOWING).toBeTruthy();
  });

  it('renders the next trip announcement in the waitlist section', () => {
    const { container } = render(<HomePage />);
    const waitlist = container.querySelector('#waitlist') as HTMLElement;

    expect(within(waitlist).getByRole('heading', { name: 'heading' })).toBeInTheDocument();
    expect(within(waitlist).getByText('continuesText')).toBeInTheDocument();
  });

  it('offers both the request-trip CTA and the waitlist capture in the waitlist section', () => {
    const { container } = render(<HomePage />);
    const waitlist = container.querySelector('#waitlist') as HTMLElement;

    expect(within(waitlist).getByRole('link', { name: 'requestCta' })).toHaveAttribute('href', '/anfragen');
    expect(within(waitlist).getByTestId('bottom-email')).toBeInTheDocument();
  });

  it('places the sendero blocks, the accommodation, the price, the dates and the trip FAQ between the tour grid and the waitlist section', () => {
    const { container } = render(<HomePage />);
    const grid = screen.getByTestId('tour-grid');
    const senderos = screen.getByTestId('senderos-section');
    const accommodation = screen.getByTestId('accommodation-section');
    const preise = screen.getByTestId('preise-section');
    const faq = screen.getByTestId('trip-faq-section');
    const waitlist = container.querySelector('#waitlist') as HTMLElement;
    const FOLLOWING = 4;

    expect(grid.compareDocumentPosition(senderos) & FOLLOWING).toBeTruthy();
    expect(senderos.compareDocumentPosition(accommodation) & FOLLOWING).toBeTruthy();
    expect(accommodation.compareDocumentPosition(preise) & FOLLOWING).toBeTruthy();
    const termine = screen.getByTestId('termine-section');
    expect(preise.compareDocumentPosition(termine) & FOLLOWING).toBeTruthy();
    expect(termine.compareDocumentPosition(faq) & FOLLOWING).toBeTruthy();
    expect(faq.compareDocumentPosition(waitlist) & FOLLOWING).toBeTruthy();
  });
});
