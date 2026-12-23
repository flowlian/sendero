/**
 * E2E Tests: retired pages redirect to the home page
 *
 * The old About, Trails and FAQ pages are outdated, so next.config.ts sends them to home with a 308.
 * The MTB Reisen page was replaced by the home page; it redirects with a temporary 307.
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

  for (const [from, to] of [
    ['/de/mtb-reisen', '/de'],
    ['/en/mtb-reisen', '/en'],
    ['/es/mtb-reisen-7-tage', '/es'],
    ['/mtb-reisen', '/'],
    ['/mtb-reisen-7-tage', '/'],
  ]) {
    test(`${from} redirects temporarily to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      expect(response.headers()['location']).toBe(to);
    });
  }
});
