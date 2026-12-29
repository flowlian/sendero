import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { SenderoCarousel } from '@/components/features/senderos/SenderoCarousel';
import { accommodations, type Accommodation } from '@/lib/data/accommodations';

/**
 * One house, built like a sendero block: the photos edge to edge on top, the section
 * heading and two paragraphs below, then its activities as square photos with one sentence each.
 */
function House({ house }: { house: Accommodation }) {
  const tSection = useTranslations('accommodation');
  const t = useTranslations(`accommodation.houses.${house.key}`);
  const tCarousel = useTranslations('senderos.carousel');

  return (
    <article id={house.anchor} aria-label={t('name')} className="scroll-mt-(--header-height)">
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
        className="aspect-[3/2] w-full md:aspect-[2/1]"
      />

      <Container>
        <h2
          id="unterkunft-title"
          className="mt-10 text-h2 font-bold leading-tight tracking-wide text-balance md:mt-14"
        >
          {tSection('heading')}
        </h2>

        {/* Two paragraphs, in the same columns as Ride | Erlebnis */}
        <div className="mt-6 grid gap-x-8 gap-y-6 md:mt-8 md:grid-cols-2">
          <p className="max-w-text text-base leading-[26px]">{t('intro')}</p>
          <p className="max-w-text text-base leading-[26px]">{t('unwind')}</p>
        </div>

        <ul
          id={house.activitiesAnchor}
          className="mt-12 grid scroll-mt-[calc(var(--header-height)+32px)] grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-8"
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
        {/* The activities are add-ons; their prices are in Preise & Termine */}
        <p className="mt-8 max-w-text text-base leading-[26px]">{t('activitiesNote')}</p>
      </Container>
    </article>
  );
}

/**
 * Where the group stays for the whole trip. The section heading sits inside the house, under
 * its photos, so a second house would need a heading of its own.
 */
export function AccommodationSection() {
  return (
    <section id="unterkunft" aria-labelledby="unterkunft-title" className="scroll-mt-(--header-height) bg-gray-100 py-14 md:py-20">
      <div className="flex flex-col gap-20 md:gap-28">
        {accommodations.map((house) => (
          <House key={house.key} house={house} />
        ))}
      </div>
    </section>
  );
}
