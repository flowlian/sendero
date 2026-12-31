import React from 'react';
import { act, createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import posthog from 'posthog-js';
import { RequestTripCta } from '@/components/RequestTripCta';

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: { capture: jest.fn() },
}));

const mockPush = jest.fn();
jest.mock('@/lib/i18n/routing', () => ({
  useRouter: () => ({ push: mockPush }),
  Link: ({ children, ...props }: { children: React.ReactNode; href: string }) => <a {...props}>{children}</a>,
}));

describe('RequestTripCta', () => {
  it('links to the booking form with the primary hero style', () => {
    render(<RequestTripCta label="Request a trip" source="home_next_trips" />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/anfragen');
    expect(screen.getByRole('button', { name: 'Request a trip' })).toHaveClass(
      'bg-primary-500',
      'text-accent-400',
      'w-[260px]'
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

  describe('with a date', () => {
    const href = '/anfragen?termin=2027-04-22#termin';
    const dates = (
      <>
        <RequestTripCta label="April" source="dates" size="card" termin="2027-04-22" />
        <RequestTripCta label="May" source="dates" size="card" termin="2027-05-06" />
      </>
    );
    const setReducedMotion = (matches: boolean) => {
      window.matchMedia = jest.fn().mockReturnValue({ matches });
    };

    beforeEach(() => {
      jest.useFakeTimers();
      jest.clearAllMocks();
      setReducedMotion(false);
    });
    afterEach(() => jest.useRealTimers());

    it('shows the date as picked first, then opens the form at the dates', () => {
      render(dates);
      const link = screen.getByRole('link', { name: 'April' });
      expect(link).toHaveAttribute('href', href);
      expect(link).not.toHaveAttribute('data-pending');

      fireEvent.click(link);
      expect(link).toHaveAttribute('data-pending', 'true');
      expect(link).toHaveAttribute('aria-busy', 'true');
      expect(mockPush).not.toHaveBeenCalled();

      act(() => jest.advanceTimersByTime(400));
      expect(mockPush).toHaveBeenCalledWith(href);
      expect(posthog.capture).toHaveBeenCalledWith('request_trip_cta_clicked', { source: 'dates', termin: '2027-04-22' });
    });

    it('ignores further taps while a date is opening, and takes new ones afterwards', () => {
      render(dates);
      fireEvent.click(screen.getByRole('link', { name: 'April' }));
      fireEvent.click(screen.getByRole('link', { name: 'April' }));
      fireEvent.click(screen.getByRole('link', { name: 'May' }));
      act(() => jest.advanceTimersByTime(1000));
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(posthog.capture).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole('link', { name: 'May' }));
      act(() => jest.advanceTimersByTime(400));
      expect(mockPush).toHaveBeenLastCalledWith('/anfragen?termin=2027-05-06#termin');
    });

    it('does not navigate, and frees the next date, when the page is left meanwhile', () => {
      const { unmount } = render(dates);
      fireEvent.click(screen.getByRole('link', { name: 'April' }));
      unmount();
      act(() => jest.advanceTimersByTime(1000));
      expect(mockPush).not.toHaveBeenCalled();

      render(dates);
      fireEvent.click(screen.getByRole('link', { name: 'May' }));
      act(() => jest.advanceTimersByTime(400));
      expect(mockPush).toHaveBeenCalledTimes(1);
    });

    it('leaves new-tab clicks to the browser', () => {
      render(dates);
      const link = screen.getByRole('link', { name: 'April' });
      const click = createEvent.click(link, { metaKey: true });
      fireEvent(link, click);
      act(() => jest.advanceTimersByTime(1000));
      expect(click.defaultPrevented).toBe(false);
      expect(link).not.toHaveAttribute('data-pending');
      expect(mockPush).not.toHaveBeenCalled();
    });

    it('does not wait with reduced motion', () => {
      setReducedMotion(true);
      render(dates);
      fireEvent.click(screen.getByRole('link', { name: 'April' }));
      act(() => jest.advanceTimersByTime(0));
      expect(mockPush).toHaveBeenCalledWith(href);
    });
  });
});
