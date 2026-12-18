/**
 * E2E Tests: retired pages redirect to the home page
 *
 * The old About, Trails and FAQ pages are outdated, so next.config.ts sends them to home with a 308.
 */

import { test, expect } from '@playwright/test';

const cases: Array<[from: string, to: string]> = [
  ['/de/about', '/de'],
  ['/en/about', '/en'],
  ['/en/trails', '/en'],
  ['/es/trails', '/es'],
  ['/es/trails/sendero-del-tigre', '/es'],
  ['/de/trails/sendero-del-tigre', '/de'],
  ['/en/faq', '/en'],
  ['/de/faq', '/de'],
  ['/es/faq', '/es'],
];

test.describe('Retired pages redirect to home', () => {
  for (const [from, to] of cases) {
    test(`${from} redirects permanently to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers()['location']).toBe(to);
    });
  }

  for (const from of ['/about', '/trails', '/trails/sendero-del-tigre', '/faq']) {
    test(`${from} without a locale redirects permanently to /`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers()['location']).toBe('/');
    });
  }
});
