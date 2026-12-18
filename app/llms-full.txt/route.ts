import { getTranslations } from 'next-intl/server';
import { getSiteUrl, localizedUrl } from '@/lib/seo/canonical';
import { FAQ_SECTION_KEYS } from '@/lib/data/faq';
import { mtbReise } from '@/lib/data/mtbReisen';

export const dynamic = 'force-static';
export const revalidate = 86400;

const LOCALE = 'en';

type QA = { question: string; answer: string };
type DayCopy = { title: string; text: string; note?: string };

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
  const tAbout = await getTranslations({ locale: LOCALE, namespace: 'aboutPage' });
  const tFaq = await getTranslations({ locale: LOCALE, namespace: 'faqPage' });
  const tTrip = await getTranslations({ locale: LOCALE, namespace: 'mtbReisen' });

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

  out.push('## Mountain bike trip');
  out.push('');
  out.push(`URL: ${localizedUrl(LOCALE, '/mtb-reisen')}`);
  out.push('');
  out.push(clean(tTrip('seo.description')));
  out.push('');
  const price = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: mtbReise.currency,
    maximumFractionDigits: 0,
  });
  for (const variant of mtbReise.variants) {
    out.push(
      `- From ${price.format(variant.priceFrom)} for the ${variant.days}-day trip`
    );
  }
  out.push(`- Single room supplement: ${price.format(mtbReise.singleSupplement)}`);
  out.push('');

  out.push(`### ${clean(tTrip('region.heading'))}`);
  out.push('');
  for (const paragraph of tTrip.raw('region.paragraphs') as string[]) {
    out.push(clean(paragraph));
    out.push('');
  }

  out.push(`### ${clean(tTrip('facts.heading'))}`);
  out.push('');
  for (const fact of tTrip.raw('facts.items') as string[]) {
    out.push(`- ${clean(fact)}`);
  }
  out.push('');

  out.push(`### ${clean(tTrip('itinerary.heading'))}`);
  out.push('');
  out.push(clean(tTrip('itinerary.intro')));
  out.push('');
  const dayCopy = tTrip.raw('itinerary.days') as Record<string, DayCopy>;
  for (const day of mtbReise.days) {
    const copy = dayCopy[day.key];
    if (!copy) continue;
    const details = [
      day.distanceKm > 0 ? `${day.distanceKm} km, ${day.elevationGainM} m gain` : '',
      copy.note ?? '',
      day.nineDaysOnly ? '9-day trip only' : '',
    ].filter(Boolean);
    const suffix = details.length > 0 ? ` (${details.join(' · ')})` : '';
    out.push(`**${clean(copy.title)}**${suffix}: ${clean(copy.text)}`);
    out.push('');
  }

  out.push(`### ${clean(tTrip('inclusions.includedHeading'))}`);
  out.push('');
  for (const item of tTrip.raw('inclusions.includedItems') as string[]) {
    // The page is written in Julian's voice; this file doesn't name him.
    out.push(`- ${clean(item).replace(/ by me\b/, '')}`);
  }
  out.push('');
  out.push(`### ${clean(tTrip('inclusions.notIncludedHeading'))}`);
  out.push('');
  for (const item of tTrip.raw('inclusions.notIncludedItems') as string[]) {
    out.push(`- ${clean(item)}`);
  }
  out.push('');

  out.push('## About');
  out.push('');
  out.push(`URL: ${localizedUrl(LOCALE, '/about')}`);
  out.push('');
  for (const section of ['berlin', 'andes', 'journey'] as const) {
    out.push(`### ${clean(tAbout(`sections.${section}.heading`))}`);
    out.push('');
    out.push(clean(tAbout(`sections.${section}.content`)));
    out.push('');
  }

  out.push('## Frequently asked questions');
  out.push('');
  out.push(`URL: ${localizedUrl(LOCALE, '/faq')}`);
  out.push('');

  for (const sectionKey of FAQ_SECTION_KEYS) {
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
