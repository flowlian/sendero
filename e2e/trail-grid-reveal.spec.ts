import { test, expect } from '@playwright/test';

/**
 * The trail grid fades in as one block. On phones it is many screens tall, so
 * the fade must start with its first pixels, not with a share of its height.
 */
const phones = [
  { name: 'upright', width: 390, height: 664 },
  { name: 'sideways', width: 750, height: 342 },
];

for (const { name, width, height } of phones) {
  test(`trail cards appear as the grid scrolls in on a phone held ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/de');

    const reveal = page.locator('div.transition-all', { has: page.locator('.tour-card') });
    await expect(reveal).toHaveCSS('opacity', '0');

    // Bring just the top 120px of the grid block onto the screen
    await reveal.evaluate((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - window.innerHeight + 120, behavior: 'instant' });
    });

    await expect(reveal).toHaveCSS('opacity', '1');
  });
}
