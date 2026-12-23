import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { RequestTripCta } from '@/components/RequestTripCta';
import { formatTerminDate, formatTerminRange, upcomingTermine, type Season, type TerminStatus } from '@/lib/data/termine';

/** Hash of the section, used by the header nav */
export const PREISE_ANCHOR = 'preise';

/** Stand-in photos from the Tigre shoot until dedicated ones exist (alt texts live with the Tigre photos) */
const CARD_PHOTO = { src: '/images/senderos/tigre/05.webp', altKey: '05' };
const INCLUDED_PHOTOS = ['06', '08', '09', '12', '14', '15'].map((n) => ({
  src: `/images/senderos/tigre/${n}.webp`,
  altKey: n,
}));

const SEASONS: Season[] = ['spring', 'autumn'];

/** Status under the button: green while places are free, oro when few are left, grey when sold out */
const STATUS_STYLE: Record<TerminStatus, string> = {
  available: 'text-landscape-verde-musgo',
  few: 'text-secondary-oro-600',
  soldOut: 'text-gray-700',
};

interface IncludedGroup {
  title: string;
  items: string[];
}

/** Bullet list in the site's text size */
function Bullets({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex list-disc flex-col gap-1.5 pl-5 text-base leading-[24px] marker:text-gray-400 ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/**
 * Preise & Termine: the trip card with the price, the 2027 dates (past ones
 * hidden) each linking to the request form with that date preselected, then
 * what is and isn't included, and the add-ons.
 */
export function PreiseSection() {
  const t = useTranslations('preise');
  const tTigre = useTranslations('senderos.blocks.tigre.images');
  const locale = useLocale();
  const dates = upcomingTermine();

  const groups = t.raw('included.groups') as IncludedGroup[];
  const excluded = t.raw('excluded.items') as string[];
  const addons = t.raw('addons.items') as string[];

  return (
    <section id={PREISE_ANCHOR} aria-labelledby="preise-title" className="scroll-mt-[116px] bg-white py-20 md:py-28">
      <Container>
        <h2 id="preise-title" className="text-h2 font-bold leading-tight tracking-wide">
          {t('heading')}
        </h2>

        {/* Same two columns and gap as the card grid */}
        <div className="mt-10 grid items-start gap-x-8 gap-y-14 lg:grid-cols-2">
          {/* The trip card: a square photo, then the meta row. No name: the 9 day trip is the one. */}
          <article className="flex flex-col">
            <div className="relative aspect-square w-full overflow-hidden bg-gray-200">
              <Image
                src={CARD_PHOTO.src}
                alt={tTigre(CARD_PHOTO.altKey)}
                fill
                sizes="(min-width: 1280px) 560px, (min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <p className="text-lg font-bold">{t('card.meta')}</p>
              <p className="whitespace-nowrap text-xl font-bold">{t('card.price')}</p>
            </div>
            <p className="mt-1 text-base leading-[26px] text-gray-700">{t('card.sevenDay')}</p>
          </article>

          {/* Dates 2027, by season */}
          <div className="flex flex-col gap-5">
            <h3 className="sr-only">{t('dates.heading')}</h3>
            {SEASONS.map((season) => {
              const list = dates.filter((d) => d.season === season);
              if (list.length === 0) return null;
              return (
                <div key={season}>
                  <h4 className="text-sm font-bold uppercase tracking-[0.08em] text-gray-700">{t(`dates.${season}`)}</h4>
                  <ul className="mt-2 divide-y divide-foreground/15 border-y border-foreground/15">
                    {list.map((termin) => {
                      const range = formatTerminRange(termin, locale);
                      return (
                        <li key={termin.start} className="flex items-center justify-between gap-4 py-3">
                          <p className="text-base tabular-nums">
                            <span className="text-gray-700">{t('dates.from')}</span>{' '}
                            <strong className="font-bold">{formatTerminDate(termin.start, locale)}</strong>{' '}
                            <span className="text-gray-700">{t('dates.to')}</span>{' '}
                            <strong className="font-bold">{formatTerminDate(termin.end, locale)}</strong>
                          </p>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            {termin.status !== 'soldOut' && (
                              <RequestTripCta
                                size="compact"
                                label={t('dates.request')}
                                ariaLabel={t('dates.requestLabel', { range })}
                                source="home_preise_date"
                                termin={termin.start}
                              />
                            )}
                            <p className={`text-sm font-bold leading-5 ${STATUS_STYLE[termin.status]}`}>
                              {t(`dates.status.${termin.status}`)}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* What's included: a grid of photos, then the two lists side by side */}
        <div className="mt-20 md:mt-28">
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-8">
            {INCLUDED_PHOTOS.map((photo) => (
              <li key={photo.src} className="relative aspect-square overflow-hidden bg-gray-200">
                <Image
                  src={photo.src}
                  alt={tTigre(photo.altKey)}
                  fill
                  sizes="(min-width: 1280px) 363px, (min-width: 768px) 33vw, 50vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>

          <div className="mt-12 grid items-start gap-x-8 gap-y-12 md:mt-14 md:grid-cols-2">
            <div>
              <h3 className="text-h3 font-bold">{t('included.heading')}</h3>
              <div className="mt-6 flex flex-col gap-6">
                {groups.map((group) => (
                  <div key={group.title}>
                    <h4 className="text-base font-bold text-lava">{group.title}</h4>
                    <Bullets items={group.items} className="mt-2" />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-h3 font-bold">{t('excluded.heading')}</h3>
              <Bullets items={excluded} className="mt-6 text-gray-700" />
              <h3 className="mt-12 text-h3 font-bold">{t('addons.heading')}</h3>
              <Bullets items={addons} className="mt-6" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
