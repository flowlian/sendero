import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { SenderoCarousel } from '@/components/features/senderos/SenderoCarousel';
import { CASA_TACAY_REST_DAY_ANCHOR } from '@/lib/data/senderos';

/** Rest day options (booked as add-ons, listed under Preise), in this order (messages: casaTacay.activities.<key>) */
const ACTIVITIES = ['yoga', 'tasting', 'painting', 'birds'] as const;

/** Photos of Casa Tacay for the carousel (alt texts: casaTacay.photoAlt) */
const CASA_TACAY_PHOTOS = ['/images/casa-tacay/01.webp'];

/**
 * Casa Tacay, built like a sendero block: the photos large on top, two
 * paragraphs below (the house, a place to unwind). Then the rest day options
 * as square photos with one sentence each. The Café card in the grid lands there.
 */
export function CasaTacaySection() {
  const t = useTranslations('casaTacay');
  const tCarousel = useTranslations('senderos.carousel');

  return (
    <section id="casa-tacay" aria-labelledby="casa-tacay-title" className="scroll-mt-[116px] bg-gray-100 py-14 md:py-20">
      <Container>
        <h2 id="casa-tacay-title" className="text-h2 leading-tight tracking-wide text-balance">
          <strong className="font-bold">{t('headingName')}</strong>{' '}
          <span className="font-light">{t('headingRest')}</span>
        </h2>

        <SenderoCarousel
          images={CASA_TACAY_PHOTOS.map((src) => ({ src, alt: t('photoAlt') }))}
          name="Casa Tacay"
          autoplayMs={7000}
          labels={{
            carousel: tCarousel('carousel'),
            slide: tCarousel('slide'),
            previous: tCarousel('previous'),
            next: tCarousel('next'),
            position: tCarousel('position', { n: '{n}', total: '{total}' }),
          }}
          className="mt-6 aspect-[3/2] w-full md:mt-8"
        />

        {/* Two paragraphs, in the same columns as Ride | Erlebnis */}
        <div className="mt-10 grid gap-x-8 gap-y-6 md:mt-14 md:grid-cols-2">
          <p className="max-w-text text-base leading-[26px]">{t('intro')}</p>
          <p className="max-w-text text-base leading-[26px]">{t('unwind')}</p>
        </div>

        {/* The rest day options: where the Café card in the grid leads */}
        <ul
          id={CASA_TACAY_REST_DAY_ANCHOR}
          className="mt-12 grid scroll-mt-[148px] grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-8"
        >
          {ACTIVITIES.map((key) => (
            <li key={key} className="flex flex-col gap-3">
              {/* TODO(image): one square photo per activity */}
              <div
                role="img"
                aria-label={t(`activities.${key}.title`)}
                className="aspect-square w-full bg-[linear-gradient(160deg,#f6f0e7_0%,#cfb384_60%,#725d40_100%)]"
              />
              <p className="text-base leading-[24px]">{t(`activities.${key}.text`)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
