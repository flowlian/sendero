import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { SenderoCarousel } from '@/components/features/senderos/SenderoCarousel';
import { accommodations, type Accommodation } from '@/lib/data/accommodations';

/**
 * One house, built like a sendero block: the photos edge to edge on top, two paragraphs
 * below, then its activities as square photos with one sentence each.
 */
function House({ house }: { house: Accommodation }) {
  const t = useTranslations(`accommodation.houses.${house.key}`);
  const tCarousel = useTranslations('senderos.carousel');
  const titleId = `${house.anchor}-title`;

  return (
    <article id={house.anchor} aria-labelledby={titleId} className="scroll-mt-[148px]">
      <Container>
        <h3 id={titleId} className="text-h3 font-bold leading-tight tracking-wide">
          {t('name')}
        </h3>
      </Container>

      <SenderoCarousel
        images={house.photos.map(({ src, altKey, focus }) => ({
          src,
          focus,
          alt: altKey ? t(`photoAlts.${altKey}`) : t('photoAlt'),
        }))}
        name={t('name')}
        autoplayMs={7000}
        labels={{
          carousel: tCarousel('carousel'),
          slide: tCarousel('slide'),
          previous: tCarousel('previous'),
          next: tCarousel('next'),
          position: tCarousel('position', { n: '{n}', total: '{total}' }),
        }}
        className="mt-6 aspect-[3/2] w-full md:aspect-[2/1]"
      />

      <Container>
        {/* Two paragraphs, in the same columns as Ride | Erlebnis */}
        <div className="mt-10 grid gap-x-8 gap-y-6 md:mt-14 md:grid-cols-2">
          <p className="max-w-text text-base leading-[26px]">{t('intro')}</p>
          <p className="max-w-text text-base leading-[26px]">{t('unwind')}</p>
        </div>

        <ul
          id={house.activitiesAnchor}
          className="mt-12 grid scroll-mt-[148px] grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-8"
        >
          {house.activities.map(({ key, photo }) => (
            <li key={key} className="flex flex-col gap-3">
              {photo ? (
                <div className="relative aspect-square w-full overflow-hidden bg-gray-200">
                  <Image
                    src={photo}
                    alt={t(`activities.${key}.title`)}
                    fill
                    sizes="(min-width: 1280px) 264px, (min-width: 768px) 25vw, 50vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div
                  role="img"
                  aria-label={t(`activities.${key}.title`)}
                  className="aspect-square w-full bg-[linear-gradient(160deg,#f6f0e7_0%,#cfb384_60%,#725d40_100%)]"
                />
              )}
              <p className="text-base leading-[24px]">{t(`activities.${key}.text`)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </article>
  );
}

/** Where the group stays for the whole trip, and what happens when the house is not available. */
export function AccommodationSection() {
  const t = useTranslations('accommodation');

  return (
    <section id="unterkunft" aria-labelledby="unterkunft-title" className="scroll-mt-[116px] bg-gray-100 py-14 md:py-20">
      <Container>
        <h2 id="unterkunft-title" className="text-h2 font-bold leading-tight tracking-wide text-balance">
          {t('heading')}
        </h2>
        <p className="mt-4 max-w-text text-base leading-[26px]">{t('availability')}</p>
      </Container>

      <div className="mt-12 flex flex-col gap-20 md:mt-14 md:gap-28">
        {accommodations.map((house) => (
          <House key={house.key} house={house} />
        ))}
      </div>
    </section>
  );
}
