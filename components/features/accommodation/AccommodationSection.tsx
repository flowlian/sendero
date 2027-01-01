import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { SenderoCarousel } from '@/components/features/senderos/SenderoCarousel';
import { accommodations, type Accommodation, type AccommodationPhoto } from '@/lib/data/accommodations';

/** Keywords in the copy: `<b>` in the messages */
const copyTags = {
  b: (chunks: ReactNode) => <strong className="font-bold">{chunks}</strong>,
};

/**
 * One house, built like a sendero block: the photos edge to edge on top, the section
 * heading and the text below, then its activities as square slideshows with a title and one sentence each.
 */
function House({ house }: { house: Accommodation }) {
  const tSection = useTranslations('accommodation');
  const t = useTranslations(`accommodation.houses.${house.key}`);
  const tCarousel = useTranslations('senderos.carousel');
  // Numbers, not the texts: t.rich needs the key of each paragraph
  const paragraphs = (t.raw('paragraphs') as string[]).map((_, i) => i);
  const half = Math.ceil(paragraphs.length / 2);
  const toImage = ({ src, altKey, focus, focusX }: AccommodationPhoto) => ({
    src,
    focus,
    focusX,
    alt: altKey ? t(`photoAlts.${altKey}`) : t('photoAlt'),
  });
  const labels = {
    carousel: tCarousel('carousel'),
    slide: tCarousel('slide'),
    previous: tCarousel('previous'),
    next: tCarousel('next'),
    position: tCarousel('position', { n: '{n}', total: '{total}' }),
    pause: tCarousel('pause'),
    play: tCarousel('play'),
  };

  return (
    <article id={house.anchor} aria-label={t('name')} className="scroll-mt-(--header-height)">
      <SenderoCarousel
        images={house.photos.map(toImage)}
        name={t('name')}
        autoplayMs={7000}
        labels={labels}
        className="aspect-[4/5] w-full md:aspect-[2/1]"
      />

      <Container>
        <h2
          id="unterkunft-title"
          className="mt-10 text-h2 font-bold leading-tight tracking-wide text-balance md:mt-14"
        >
          {tSection('heading')}
        </h2>

        {/* The text in the same two columns as Ride | Erlebnis */}
        <div className="mt-6 grid gap-x-8 gap-y-4 md:mt-8 md:grid-cols-2">
          {[paragraphs.slice(0, half), paragraphs.slice(half)].map((column, i) => (
            <div key={i} className="flex max-w-text flex-col gap-4 text-base leading-[26px]">
              {column.map((n) => (
                <p key={n}>{t.rich(`paragraphs.${n}`, copyTags)}</p>
              ))}
            </div>
          ))}
        </div>

        <h3 id={house.activitiesAnchor} className="mt-12 scroll-mt-[calc(var(--header-height)+32px)] text-lg font-bold md:mt-14">
          {t('activitiesHeading')}
        </h3>

        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-8">
          {house.activities.map(({ key, photos }, i) => (
            <li key={key} className="flex flex-col gap-4">
              {photos.length > 0 ? (
                <SenderoCarousel
                  compact
                  images={photos.map(toImage)}
                  name={t(`activities.${key}.title`)}
                  // Different for each, so the four never change at the same moment
                  autoplayMs={4500 + i * 600}
                  sizes="(min-width: 1280px) 400px, (min-width: 768px) 38vw, 75vw"
                  labels={labels}
                  className="aspect-square w-full"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="aspect-square w-full bg-[linear-gradient(160deg,#f6f0e7_0%,#cfb384_60%,#725d40_100%)]"
                />
              )}
              <div>
                <h4 className="text-base font-bold leading-[24px]">{t(`activities.${key}.title`)}</h4>
                <p className="mt-1 text-base leading-[24px]">{t(`activities.${key}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>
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
    <section id="unterkunft" aria-labelledby="unterkunft-title" className="scroll-mt-(--header-height) bg-gray-100 pb-14 md:pb-20">
      <div className="flex flex-col gap-20 md:gap-28">
        {accommodations.map((house) => (
          <House key={house.key} house={house} />
        ))}
      </div>
    </section>
  );
}
