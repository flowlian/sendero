import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buildAlternates, ogImages } from '@/lib/seo/canonical';

/** The legal pages; each is the name of its route and of its messages namespace */
export type LegalPage = 'agb' | 'impressum' | 'datenschutz';

/**
 * Title, description and canonical of a legal page. Without its own, a page inherits the
 * home page's from the locale layout, canonical included.
 */
export async function legalMetadata(page: LegalPage, params: Promise<{ locale: string }>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: page });
  const title = t('metaTitle');
  const description = t('metaDescription');
  const alternates = buildAlternates(locale, `/${page}`);

  return {
    title,
    description,
    alternates,
    openGraph: { title, description, url: alternates.canonical, images: ogImages },
    twitter: { card: 'summary_large_image', title, description, images: ogImages },
  };
}
