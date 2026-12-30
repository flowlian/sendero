/**
 * @jest-environment node
 */
import de from '@/messages/de.json';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { legalMetadata, type LegalPage } from '@/lib/seo/legalMetadata';
import { getSiteUrl } from '@/lib/seo/canonical';

const messages = { de, en, es };

jest.mock('next-intl/server', () => ({
  getTranslations: async ({ locale, namespace }: { locale: 'de' | 'en' | 'es'; namespace: LegalPage }) =>
    (key: 'metaTitle' | 'metaDescription') => messages[locale][namespace][key],
}));

const pages: LegalPage[] = ['agb', 'impressum', 'datenschutz'];
const cases = (['de', 'en', 'es'] as const).flatMap((locale) => pages.map((page) => [locale, page] as const));

describe('legalMetadata', () => {
  it.each(cases)('/%s/%s has its own title, description and canonical, not the home page’s', async (locale, page) => {
    const meta = await legalMetadata(page, Promise.resolve({ locale }));
    const url = `${getSiteUrl()}/${locale}/${page}`;
    expect(meta.title).toMatch(/^\S.* – sendero bike trails$/);
    expect(meta.title).not.toBe(messages[locale].metadata.title);
    expect(meta.description).toBeTruthy();
    expect(meta.description).not.toBe(messages[locale].metadata.description);
    expect(meta.alternates?.canonical).toBe(url);
    expect(meta.alternates?.languages).toMatchObject({ de: `${getSiteUrl()}/de/${page}`, es: `${getSiteUrl()}/es/${page}` });
    expect(meta.openGraph).toMatchObject({ title: meta.title, url });
    expect(meta.twitter).toMatchObject({ title: meta.title });
  });
});
