import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import posthog from 'posthog-js';
import { RequestTripCta } from '@/components/RequestTripCta';

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: { capture: jest.fn() },
}));

jest.mock('@/lib/i18n/routing', () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; href: string }) => <a {...props}>{children}</a>,
}));

describe('RequestTripCta', () => {
  it('links to the booking form with the primary hero style', () => {
    render(<RequestTripCta label="Request a trip" source="home_next_trips" />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/anfragen');
    expect(screen.getByRole('button', { name: 'Request a trip' })).toHaveClass(
      'bg-primary-500',
      'text-accent-400',
      'min-w-[260px]'
    );
  });

  it('sets the header pill in the same text size as the nav links', () => {
    render(<RequestTripCta label="Request" source="header" size="nav" />);
    expect(screen.getByRole('link', { name: 'Request' })).toHaveClass('text-caption', 'font-medium', 'tracking-[0.06em]');
  });

  it('tracks the click in PostHog with its source', async () => {
    const user = userEvent.setup();
    render(<RequestTripCta label="Request a trip" source="home_next_trips" />);

    await user.click(screen.getByRole('button', { name: 'Request a trip' }));

    expect(posthog.capture).toHaveBeenCalledWith('request_trip_cta_clicked', {
      source: 'home_next_trips',
    });
  });

  it('takes the picked date to the dates in the form', async () => {
    const user = userEvent.setup();
    render(<RequestTripCta label="Continue" source="home_termine" termin="2027-04-22" />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/anfragen?termin=2027-04-22#termin');

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(posthog.capture).toHaveBeenCalledWith('request_trip_cta_clicked', { source: 'home_termine', termin: '2027-04-22' });
  });
});
