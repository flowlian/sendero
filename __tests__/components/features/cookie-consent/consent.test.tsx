import { render, screen, fireEvent } from '@testing-library/react';

const mockPosthog = {
  __loaded: false,
  init: jest.fn(),
  capture: jest.fn(),
  opt_in_capturing: jest.fn(),
  has_opted_in_capturing: jest.fn(() => false),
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
});
