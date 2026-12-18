import { getTranslations } from 'next-intl/server';
import { getSiteUrl } from '@/lib/seo/canonical';

export const dynamic = 'force-static';
export const revalidate = 86400; // 1 day

const LOCALE = 'en';

export async function GET() {
  const siteUrl = getSiteUrl();
  const tMeta = await getTranslations({ locale: LOCALE, namespace: 'metadata' });
  const tFaq = await getTranslations({ locale: LOCALE, namespace: 'faqPage' });
  const tAbout = await getTranslations({ locale: LOCALE, namespace: 'aboutPage' });
  const tContact = await getTranslations({ locale: LOCALE, namespace: 'contactPage' });

  const lines: string[] = [];

  lines.push(`# Sendero Bike Trails`);
  lines.push('');
  lines.push(`> ${tMeta('description')}`);
  lines.push('');
  lines.push(
    'Sendero offers beginner-friendly hike & bike tours through Colombia\'s Coffee Region (Eje Cafetero), based in Pereira. Tours are guided, eco-conscious, and designed for travelers new to cycling adventures.'
  );
  lines.push('');

  lines.push('## Core pages');
  lines.push(`- [Home](${siteUrl}/${LOCALE}): ${tMeta('description')}`);
  lines.push(`- [About](${siteUrl}/${LOCALE}/about): ${tAbout('description')}`);
  lines.push(`- [FAQ](${siteUrl}/${LOCALE}/faq): ${tFaq('subtitle')}`);
  lines.push(`- [Contact](${siteUrl}/${LOCALE}/contact): ${tContact('description')}`);
  lines.push('');

  lines.push('## Languages');
  lines.push(`- English: ${siteUrl}/en`);
  lines.push(`- Deutsch: ${siteUrl}/de`);
  lines.push(`- Español: ${siteUrl}/es`);
  lines.push('');

  lines.push('## Optional');
  lines.push(`- [Sitemap](${siteUrl}/sitemap.xml)`);
  lines.push(`- [Detailed reference](${siteUrl}/llms-full.txt)`);
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
