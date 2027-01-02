import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import posthog from 'posthog-js';
import LanguageSwitcher from '@/components/LanguageSwitcher';

const mockReplace = jest.fn();

jest.mock('posthog-js', () => ({ __esModule: true, default: { __loaded: false, capture: jest.fn() } }));

jest.mock('next-intl', () => ({
  useLocale: () => 'de',
  useTranslations: () => (key: string) => (key === 'mobileMenu.language' ? 'Sprache' : key),
}));

jest.mock('@/lib/i18n/routing', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/anfragen',
}));

const mockPosthog = posthog as unknown as { __loaded: boolean; capture: jest.Mock };
const button = () => screen.getByRole('button', { name: 'Sprache: DE' });

describe('LanguageSwitcher', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPosthog.__loaded = false;
    window.history.replaceState(null, '', '/');
  });

  it('keeps the chosen tour date in the URL when the language changes', () => {
    window.history.replaceState(null, '', '/de/anfragen?termin=2027-04-29');
    render(<LanguageSwitcher />);

    fireEvent.click(button());
    fireEvent.click(screen.getByRole('menuitem', { name: 'EN' }));

    expect(mockReplace).toHaveBeenCalledWith('/anfragen?termin=2027-04-29', { locale: 'en' });
  });

  it('closes on Escape and returns the focus to the button', () => {
    render(<LanguageSwitcher />);

    fireEvent.click(button());
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
  });

  it('records the switch only once PostHog is running', () => {
    render(<LanguageSwitcher />);

    fireEvent.click(button());
    fireEvent.click(screen.getByRole('menuitem', { name: 'EN' }));
    expect(mockPosthog.capture).not.toHaveBeenCalled();

    mockPosthog.__loaded = true;
    fireEvent.click(button());
    fireEvent.click(screen.getByRole('menuitem', { name: 'EN' }));
    expect(mockPosthog.capture).toHaveBeenCalledWith('language_switched', { from: 'de', to: 'en' });
  });
});
