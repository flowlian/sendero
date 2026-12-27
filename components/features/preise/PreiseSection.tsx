import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { upcomingTermine } from '@/lib/data/termine';
import { TermineView } from './TermineView';

/** Hash of the section, used by the header nav */
export const PREISE_ANCHOR = 'preise';

/** Stand-in photos from the Tigre shoot until dedicated ones exist (alt texts live with the Tigre photos) */
const CARD_PHOTO = { src: '/images/senderos/tigre/05.webp', altKey: '05' };
const INCLUDED_PHOTOS = ['06', '08', '09', '12', '14', '15'].map((n) => ({
  src: `/images/senderos/tigre/${n}.webp`,
  altKey: n,
}));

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

          {/* Dates 2027: a list by season, or a calendar */}
          <TermineView termine={dates} />
        </div>

        {/* What's included, then a grid of photos */}
        <div className="mt-20 md:mt-28">
          <div className="grid items-start gap-x-8 gap-y-12 md:grid-cols-2">
            <div>
              <h3 className="text-h3 font-bold">{t('included.heading')}</h3>
              <div className="mt-6 flex flex-col gap-6">
                {groups.map((group) => (
                  <div key={group.title}>
                    <h4 className="text-base font-bold text-primary-500">{group.title}</h4>
                    <Bullets items={group.items} className="mt-2" />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-h3 font-bold">{t('excluded.heading')}</h3>
              <Bullets items={excluded} className="mt-6" />
              <h3 className="mt-12 text-h3 font-bold">{t('addons.heading')}</h3>
              <Bullets items={addons} className="mt-6" />
              <p className="mt-4 max-w-text text-caption text-gray-700">{t('addons.note')}</p>
            </div>
          </div>
          <ul className="mt-16 grid grid-cols-2 gap-4 md:mt-20 md:grid-cols-3 md:gap-8">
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
        </div>
      </Container>
    </section>
  );
}
