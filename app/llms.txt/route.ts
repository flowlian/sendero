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
  const tAnfragen = await getTranslations({ locale: LOCALE, namespace: 'anfragenPage' });
  const tTrip = await getTranslations({ locale: LOCALE, namespace: 'mtbReisen.seo' });

  const lines: string[] = [];

  lines.push(`# sendero bike trails`);
  lines.push('');
  lines.push(`> ${tMeta('description')}`);
  lines.push('');
  lines.push(
    [
      "sendero bike trails takes you on a mountain bike journey through the Colombian Andes, along ancient paths you won't find in any guidebook.",
      'Past colorful villages, through misty cloud forests and along lush fruit plantations.',
      'Planned for small groups and with great attention to detail, our trips cover 20–35 km a day through ever-changing landscapes, at an easy pace that leaves time to really get to know the land and its people.',
      'sendero bike trails is run by locals who grew up in these mountains, and every trip is carried by the local community: guides from the region, host families and the villages along the way.',
    ].join(' ')
  );
  lines.push('');

  lines.push('## Core pages');
  lines.push(`- [Home](${siteUrl}/${LOCALE}): ${tMeta('description')}`);
  lines.push(`- [${tTrip('title')}](${siteUrl}/${LOCALE}/mtb-reisen): ${tTrip('description')}`);
  lines.push(`- [Request a trip](${siteUrl}/${LOCALE}/anfragen): ${tAnfragen('description')}`);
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
