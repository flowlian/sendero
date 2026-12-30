/**
 * E2E Tests: Header across every page and locale
 *
 * Regression coverage for the dark outline logo (inline LogoMark) — confirms the header, logo, and language switcher all
 * still render correctly on every routed page, in all three locales.
 */

import { test, expect } from '@playwright/test';

const locales = ['en', 'de', 'es'] as const;

const languageLabel: Record<(typeof locales)[number], string> = {
  en: 'Language',
  de: 'Sprache',
  es: 'Idioma',
};

const menuToggle: Record<(typeof locales)[number], string> = {
  en: 'Toggle navigation menu',
  de: 'Navigationsmenü umschalten',
  es: 'Alternar menú de navegación',
};

const routes = [
  '',
  '/contact',
  '/thank-you',
  '/datenschutz',
  '/impressum',
  '/agb',
  '/anfragen',
];

test.describe('Header renders on every page and locale', () => {
  for (const locale of locales) {
    for (const path of routes) {
      test(`${locale}${path || '/'} shows the header with the dark logo and the languages`, async ({ page, isMobile }) => {
        await page.goto(`/${locale}${path}`);

        const header = page.locator('header');
        await expect(header).toBeVisible();

        const logo = header.locator('svg[role="img"]').first();
        await expect(logo).toBeVisible();

        const switcher = header.getByLabel(languageLabel[locale]);
        if (!isMobile) {
          await expect(switcher).toBeVisible();
          return;
        }

        // Below md the languages live in the burger menu instead of the bar
        await expect(switcher).toBeHidden();
        await header.getByRole('button', { name: menuToggle[locale] }).click();

        const languages = page.locator('#mobile-menu').getByRole('group', { name: languageLabel[locale] });
        for (const code of locales) {
          await expect(languages.getByRole('button', { name: code.toUpperCase() })).toBeVisible();
        }
        await expect(languages.locator('[aria-current="true"]')).toHaveText(locale.toUpperCase());
      });
    }
  }
});

test.describe('Header logo link', () => {
  for (const locale of locales) {
    test(`logo links home (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/trails`);

      const header = page.locator('header');
      const logoLink = header.locator('a').first();
      await logoLink.click();

      await expect(page).toHaveURL(new RegExp(`/${locale}/?$`));
    });
  }
});

const requestNavLabel: Record<(typeof locales)[number], string> = {
  en: 'Request',
  de: 'Anfragen',
  es: 'Quiero ir',
};

test.describe('Header "Anfragen" link', () => {
  for (const locale of locales) {
    test(`links to the trip request page (${locale})`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'nav is hidden below md');
      await page.goto(`/${locale}/trails`);

      const link = page.locator('header').getByRole('link', { name: requestNavLabel[locale], exact: true });
      await expect(link).toHaveAttribute('href', `/${locale}/anfragen`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/anfragen$`));
    });
  }
});

test.describe('Header scroll behavior', () => {
  test('toggles a solid background on scroll', async ({ page }) => {
    await page.goto('/en/trails');
    const header = page.locator('header');
    await expect(header).not.toHaveClass(/bg-white/);

    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(header).toHaveClass(/bg-white/);
  });
});

test.describe('Header background on scroll', () => {
  for (const route of ['']) {
    test(`de${route || '/'} is transparent at the top and white after scrolling`, async ({ page }) => {
      await page.goto(`/de${route}`);

      const header = page.locator('header');
      await expect(header).toHaveClass(/bg-transparent/);

      await page.evaluate(() => window.scrollTo(0, 400));
      await expect(header).toHaveClass(/bg-white/);
    });
  }
});

test.describe('Mobile menu', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  for (const locale of locales) {
    test(`burger menu opens /anfragen (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}`);

      const header = page.locator('header');
      await expect(header.getByLabel(languageLabel[locale])).toBeHidden();

      const toggle = header.getByRole('button', { name: menuToggle[locale] });
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      const menu = page.locator('#mobile-menu');
      await menu.getByRole('link', { name: requestNavLabel[locale] }).click();

      await expect(page).toHaveURL(new RegExp(`/${locale}/anfragen$`));
      await expect(menu).toBeHidden();
    });
  }

  test('switches language from the menu and stays on the page', async ({ page }) => {
    await page.goto('/de/anfragen');

    await page.getByRole('button', { name: menuToggle.de }).click();
    await page.locator('#mobile-menu').getByRole('button', { name: 'EN' }).click();

    await expect(page).toHaveURL(/\/en\/anfragen$/);
    await expect(page.locator('#mobile-menu')).toBeHidden();
  });

  test('closes with Escape', async ({ page }) => {
    await page.goto('/de');

    await page.getByRole('button', { name: menuToggle.de }).click();
    await expect(page.locator('#mobile-menu')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toBeHidden();
  });
});
