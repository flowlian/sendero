import { render, screen, fireEvent } from '@testing-library/react';

const mockPosthog = {
  __loaded: false,
  init: jest.fn(),
  capture: jest.fn(),
  opt_in_capturing: jest.fn(),
  has_opted_in_capturing: jest.fn(() => false),
  has_opted_out_capturing: jest.fn(() => false),
  opt_out_capturing: jest.fn(),
  startSessionRecording: jest.fn(),
  stopSessionRecording: jest.fn(),
  reset: jest.fn(),
};
jest.mock('posthog-js', () => ({ __esModule: true, default: mockPosthog }));
jest.mock('posthog-js/react', () => ({
  PostHogProvider: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('next/navigation', () => ({
  usePathname: () => '/de',
  useSearchParams: () => null,
}));
jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => 'de',
}));

const { PostHogProvider } = require('@/components/PostHogProvider');
const { PostHogPageView } = require('@/components/PostHogPageView');
const { CookieBanner, STORAGE_KEY } = require('@/components/features/cookie-consent/CookieBanner');

const { CookieSettingsButton } = require('@/components/features/cookie-consent/CookieSettingsButton');

const renderApp = () => {
  mockPosthog.init.mockImplementation((_key, config) => {
    mockPosthog.__loaded = true;
    config.loaded(mockPosthog);
  });
  return render(
    <>
      <PostHogProvider>
        <PostHogPageView />
      </PostHogProvider>
      <CookieBanner />
      <CookieSettingsButton />
    </>
  );
};

describe('PostHog consent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPosthog.__loaded = false;
    localStorage.clear();
    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_test';
  });
  afterAll(() => {
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
  });

  it('does not start PostHog until the visitor decides', () => {
    renderApp();
    expect(screen.getByText('accept')).toBeInTheDocument();
    expect(mockPosthog.init).not.toHaveBeenCalled();
    expect(mockPosthog.capture).not.toHaveBeenCalled();
  });

  it('starts PostHog and records the current page on accept', () => {
    renderApp();
    fireEvent.click(screen.getByText('accept'));
    expect(localStorage.getItem(STORAGE_KEY)).toBe('accepted');
    expect(mockPosthog.init).toHaveBeenCalledTimes(1);
    expect(mockPosthog.opt_in_capturing).toHaveBeenCalledTimes(1);
    expect(mockPosthog.capture).toHaveBeenCalledTimes(1);
    expect(mockPosthog.capture).toHaveBeenCalledWith('$pageview', expect.any(Object));
  });

  it('never starts PostHog on decline, also on later visits', () => {
    const { unmount } = renderApp();
    fireEvent.click(screen.getByText('decline'));
    unmount();
    renderApp();
    expect(mockPosthog.init).not.toHaveBeenCalled();
  });

  it('starts PostHog right away, with a single page view, for visitors who accepted before', () => {
    localStorage.setItem(STORAGE_KEY, 'accepted');
    renderApp();
    expect(mockPosthog.init).toHaveBeenCalledTimes(1);
    expect(mockPosthog.capture).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('accept')).not.toBeInTheDocument();
  });

  it('lets visitors withdraw their consent and give it again', () => {
    renderApp();
    fireEvent.click(screen.getByText('accept'));
    expect(screen.queryByText('decline')).not.toBeInTheDocument();

    const settings = screen.getByRole('button', { name: 'legal.cookies' });
    settings.focus();
    fireEvent.click(settings);
    expect(screen.getByRole('region')).toHaveFocus();

    fireEvent.click(screen.getByText('decline'));
    expect(settings).toHaveFocus();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('declined');
    expect(mockPosthog.stopSessionRecording).toHaveBeenCalled();
    expect(mockPosthog.opt_out_capturing).toHaveBeenCalled();
    expect(mockPosthog.reset).toHaveBeenCalled();

    mockPosthog.has_opted_out_capturing.mockReturnValueOnce(true);
    fireEvent.click(settings);
    fireEvent.click(screen.getByText('accept'));
    expect(mockPosthog.init).toHaveBeenCalledTimes(1);
    expect(mockPosthog.opt_in_capturing).toHaveBeenCalledTimes(2);
    expect(mockPosthog.startSessionRecording).toHaveBeenCalled();
  });

  it('does not count the page twice when a visitor confirms an earlier yes', () => {
    localStorage.setItem(STORAGE_KEY, 'accepted');
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'legal.cookies' }));
    fireEvent.click(screen.getByText('accept'));
    expect(mockPosthog.capture).toHaveBeenCalledTimes(1);
  });
});
