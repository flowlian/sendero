import { test, expect } from '@playwright/test';
import de from '../messages/de.json';
import en from '../messages/en.json';
import es from '../messages/es.json';
import { formatTerminRange, requestableTermine } from '../lib/data/termine';

/**
 * Trip request page (/anfragen): content per locale, level info overlay and form submit.
 * The API is mocked — no emails or sheet rows are created.
 */

const testimonialsHeading = { de: de.heroIntro.heading, en: en.heroIntro.heading, es: es.heroIntro.heading };
const pages = { de: de.anfragenPage, en: en.anfragenPage, es: es.anfragenPage };

test.describe('Anfragen page', () => {
  for (const [locale, copy] of Object.entries(pages)) {
    test(`renders hero, form and guest quotes (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/anfragen`);

      await expect(page.getByRole('heading', { level: 1, name: copy.hero.title })).toBeVisible();
      await expect(page.getByRole('heading', { name: copy.form.heading })).toBeVisible();
      await expect(page.getByRole('heading', { name: testimonialsHeading[locale as keyof typeof testimonialsHeading] })).toBeVisible();
      await expect(page.getByPlaceholder(copy.form.placeholders.firstName)).toBeVisible();
    });

    test(`keeps the order steps, form, Julian, guest quotes (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/anfragen`);

      await expect(page.locator('main h2')).toHaveText([
        copy.steps.heading,
        copy.form.heading,
        copy.intro.title,
        testimonialsHeading[locale as keyof typeof testimonialsHeading],
      ]);

      const section = page.getByRole('region', { name: copy.steps.heading });
      await expect(section.getByRole('heading', { level: 3 })).toHaveText(copy.steps.items.map((step) => step.title));
      await expect(section.getByRole('link')).toHaveCount(0);
    });
  }

  test('level info overlay opens on click, picks a level and closes', async ({ page }) => {
    const form = de.anfragenPage.form;
    await page.goto('/de/anfragen');

    const trigger = page.getByRole('button', { name: form.levelInfo.trigger });
    await trigger.scrollIntoViewIfNeeded();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    const dialog = page.getByRole('dialog', { name: form.levelInfo.title });
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.click();
    await dialog.getByRole('button', { name: new RegExp(form.levels['intermediate-light'].title) }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('button', { name: form.levels['intermediate-light'].title, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('shows validation errors and submits a valid request', async ({ page }) => {
    const form = de.anfragenPage.form;
    let payload: Record<string, unknown> | null = null;
    await page.route('**/api/anfragen', async (route) => {
      payload = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
    });

    await page.goto('/de/anfragen');
    const signatures = page.locator('main img[src*="signature"]').filter({ visible: true });
    // The signature belongs to the thank-you message only
    await expect(signatures).toHaveCount(0);
    await page.getByRole('button', { name: form.buttons.submit }).click();
    await expect(page.getByText(form.errors.firstNameRequired)).toBeVisible();

    await page.getByLabel(form.labels.firstName).fill('Anna');
    await page.getByLabel(form.labels.email).fill('anna@example.de');
    // The first date chip, taken from the same data as the form, so the test survives date changes
    const termin = requestableTermine()[0];
    test.skip(!termin, 'No requestable tour dates left in lib/data/termine.ts');
    await page.getByText(formatTerminRange(termin, 'de'), { exact: true }).click();
    await page.getByRole('button', { name: form.buttons.submit }).click();
    await expect(page.getByText(form.errors.travelersRequired)).toBeVisible();
    await page.getByRole('button', { name: '2', exact: true }).click();
    await page.getByRole('button', { name: form.diets.vegan, exact: true }).click();
    await page.getByRole('button', { name: form.buttons.submit }).click();

    await expect(page.getByRole('heading', { name: 'Danke, Anna!' })).toBeVisible();
    await expect(signatures).toHaveCount(1);
    expect(payload).toMatchObject({ firstName: 'Anna', email: 'anna@example.de', months: [termin.start], travelers: '2', diet: ['vegan'], locale: 'de' });
  });

  test('a date picked on the home page shows as picked, then opens the form at that date', async ({ page }) => {
    const termin = requestableTermine()[0];
    test.skip(!termin, 'No requestable tour dates left in lib/data/termine.ts');
    const range = formatTerminRange(termin, 'de');

    await page.goto('/de');
    const section = page.locator('#termine');
    await section.getByText(range, { exact: true }).click();
    await expect(section.getByRole('radio', { name: range })).toBeChecked();
    // Picking a date only shows its hints; the button leads to the form
    await expect(page).toHaveURL(/\/de$/);
    await section.getByRole('link', { name: de.termine.continue }).click();

    await expect(page).toHaveURL(new RegExp(`/de/anfragen\\?termin=${termin.start}#termin$`), { timeout: 20_000 });
    await expect(page.getByRole('radio', { name: range })).toBeChecked();
    const picked = page.locator('#termin').getByText(range, { exact: true });
    await expect(picked).toBeInViewport({ ratio: 1 });

    // The question sits right below the fixed header, not behind it
    const headerBottom = await page.locator('header').first().evaluate((el) => el.getBoundingClientRect().bottom);
    await expect
      .poll(() => page.locator('#termin').evaluate((el) => el.getBoundingClientRect().top))
      .toBeLessThan(headerBottom + 80);
    expect(await page.locator('#termin').evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(headerBottom);
  });
});
