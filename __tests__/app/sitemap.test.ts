import sitemap from '@/app/sitemap';

jest.mock('@/lib/seo/canonical', () => ({
  getSiteUrl: () => 'https://example.com',
}));

jest.mock('@/lib/i18n/config', () => ({
  locales: ['en', 'de', 'es'],
  defaultLocale: 'de',
}));

describe('sitemap()', () => {
  it('generates entries for all three locales per route', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://example.com/en');
    expect(urls).toContain('https://example.com/de');
    expect(urls).toContain('https://example.com/es');
  });

  it('includes hreflang alternates on each entry', () => {
    const entries = sitemap();
    const entry = entries.find((e) => e.url === 'https://example.com/en');
    expect(entry!.alternates!.languages!['en']).toBe('https://example.com/en');
    expect(entry!.alternates!.languages!['de']).toBe('https://example.com/de');
    expect(entry!.alternates!.languages!['es']).toBe('https://example.com/es');
    expect(entry!.alternates!.languages!['x-default']).toBe('https://example.com/de');
  });

  it('includes static routes like /anfragen, /contact and /impressum', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://example.com/de/impressum');
    expect(urls).toContain('https://example.com/en/contact');
    expect(urls).toContain('https://example.com/de/anfragen');
    expect(urls).toContain('https://example.com/es/anfragen');
  });

  it('leaves out the retired About, Trails and FAQ pages', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.includes('/about'))).toBe(false);
    expect(urls.some((u) => u.includes('/trails'))).toBe(false);
    expect(urls.some((u) => u.includes('/faq'))).toBe(false);
  });
});
