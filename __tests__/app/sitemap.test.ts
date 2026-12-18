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

  it('includes static routes like /anfragen, /mtb-reisen, /about, /faq and /contact', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://example.com/en/about');
    expect(urls).toContain('https://example.com/de/faq');
    expect(urls).toContain('https://example.com/en/contact');
    expect(urls).toContain('https://example.com/de/anfragen');
    expect(urls).toContain('https://example.com/es/anfragen');
    expect(urls).toContain('https://example.com/de/mtb-reisen');
    expect(urls).toContain('https://example.com/en/mtb-reisen');
  });

  it('leaves out the retired Trails pages', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.includes('/trails'))).toBe(false);
  });
});
