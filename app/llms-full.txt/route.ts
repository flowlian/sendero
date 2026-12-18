import { getTranslations } from 'next-intl/server';
import { getSiteUrl, localizedUrl } from '@/lib/seo/canonical';

export const dynamic = 'force-static';
export const revalidate = 86400;

const LOCALE = 'en';

const FAQ_SECTIONS = [
  'safety',
  'weather',
  'fitness',
  'transport',
  'gear',
  'insurance',
  'payments',
] as const;

type QA = { question: string; answer: string };

function clean(text: string): string {
  return text
    .replace('[PLACEHOLDER] ', '')
    .replace(/\[TODO:.*?\]\s*/g, '')
    .trim();
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const tMeta = await getTranslations({ locale: LOCALE, namespace: 'metadata' });
  const tHero = await getTranslations({ locale: LOCALE, namespace: 'hero' });
  const tHeroIntro = await getTranslations({ locale: LOCALE, namespace: 'heroIntro' });
  const tFaq = await getTranslations({ locale: LOCALE, namespace: 'faqPage' });

  const out: string[] = [];

  out.push(`# sendero bike trails — Full Reference`);
  out.push('');
  out.push(`> ${tMeta('description')}`);
  out.push('');
  out.push(`Site: ${siteUrl}`);
  out.push(`Languages: English (/en), Deutsch (/de), Español (/es)`);
  out.push(`Default locale: de`);
  out.push('');

  out.push('## What sendero bike trails is');
  out.push('');
  out.push(clean(tHero('title')));
  out.push('');
  out.push(clean(tHeroIntro('heading')));
  out.push(clean(tHeroIntro('subheading')));
  out.push(clean(tHeroIntro('subtitle')));
  out.push('');

  out.push('## Frequently asked questions');
  out.push('');
  out.push(`URL: ${localizedUrl(LOCALE, '/faq')}`);
  out.push('');

  for (const sectionKey of FAQ_SECTIONS) {
    const heading = clean(tFaq(`sections.${sectionKey}.title`));
    out.push(`### ${heading}`);
    out.push('');
    const questions = tFaq.raw(`sections.${sectionKey}.questions`) as QA[] | undefined;
    if (Array.isArray(questions)) {
      for (const qa of questions) {
        out.push(`**Q: ${clean(qa.question)}**`);
        out.push('');
        out.push(`A: ${clean(qa.answer)}`);
        out.push('');
      }
    }
  }

  out.push('## Contact');
  out.push('');
  out.push(`- Website: ${siteUrl}`);
  out.push(`- Email: info@senderobiketrails.com`);
  out.push(`- Instagram: https://www.instagram.com/sendero.bike.trails/`);
  out.push('');

  return new Response(out.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
