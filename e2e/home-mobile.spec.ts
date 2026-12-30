import { test, expect } from '@playwright/test';

test.describe('Home page on phones', () => {
  test.use({ viewport: { width: 390, height: 664 } });

  test('profile and map of a sendero open and close with the keyboard', async ({ page }) => {
    await page.goto('/de');
    const block = page.locator('#sendero-tigre');
    const toggle = block.getByRole('button', { name: 'Höhenprofil & Karte' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#sendero-tigre-profile')).toBeHidden();
    await expect(page.locator('#sendero-tigre-map')).toBeHidden();

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#sendero-tigre-profile')).toBeVisible();
    await expect(page.locator('#sendero-tigre-map')).toBeVisible();

    await page.keyboard.press('Space');
    await expect(page.locator('#sendero-tigre-map')).toBeHidden();
  });

  test('WhatsApp button steps aside at the questions', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
    await page.goto('/de');
    const whatsapp = page.locator('button[aria-controls].rounded-full.bg-primary-500');
    await expect(whatsapp).toBeVisible();

    await page.locator('#fragen [data-whatsapp-clear]').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(whatsapp).toBeHidden();

    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect(whatsapp).toBeVisible();
  });
});

test('from tablets up profile and map are always shown, without a button', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 954 });
  await page.goto('/de');
  await expect(page.locator('#sendero-tigre-profile')).toBeVisible();
  await expect(page.locator('#sendero-tigre-map')).toBeVisible();
  await expect(page.locator('#sendero-tigre button[aria-expanded]')).toBeHidden();
});
