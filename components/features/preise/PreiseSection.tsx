import { useTranslations } from 'next-intl';
import { Check, Plus, X } from 'lucide-react';
import { SenderoCarousel } from '@/components/features/senderos/SenderoCarousel';
import { Container } from '@/components/ui/Container';

/** Hash of the section, used by the header nav */
export const PREISE_ANCHOR = 'preise';

interface IncludedGroup {
  title: string;
  items: string[];
}

interface GroupPhoto {
  src: string;
  /** Full message key of the alt text; most photos already have one where they come from */
  alt: string;
  /** Part to keep in the square, from left to right; default: centre */
  focusX?: `${number}%`;
  focus?: `${number}%`;
}

const sendero = (key: string, photo: string, focusX?: `${number}%`): GroupPhoto => ({
  src: `/images/senderos/${key}/${photo}.webp`,
  alt: `senderos.blocks.${key}.images.${photo}`,
  focusX,
});
const house = (photo: string): GroupPhoto => ({
  src: `/images/casa-tacay/${photo}.webp`,
  alt: `accommodation.houses.casaTacay.photoAlts.${photo}`,
});

/** Four square photos per included group, in the order of the messages; the first says it best, as it stays where nothing moves */
const GROUP_PHOTOS: GroupPhoto[][] = [
  [
    { src: '/images/preise/fahrrad.webp', alt: 'preise.included.photoAlts.bike', focus: '42%' },
    { src: '/images/preise/helme.webp', alt: 'preise.included.photoAlts.helmets' },
    { src: '/images/preise/begleitfahrzeug-wald.webp', alt: 'preise.included.photoAlts.vehicle', focusX: '95%' },
    sendero('agua', '07', '30%'),
  ],
  [
    house('21'),
    { src: '/images/preise/zuhause.webp', alt: 'preise.included.photoAlts.home', focusX: '85%' },
    house('23'),
    house('19'),
  ],
  [
    { src: '/images/preise/kultur.webp', alt: 'preise.included.photoAlts.culture', focusX: '62%' },
    sendero('agua', '02'),
    house('04'),
    sendero('cacao', '12'),
  ],
];

/** Different for each slideshow, so the three never change at the same moment */
const AUTOPLAY_MS = [4500, 5200, 5900];

/** Square frame, 3:2 photos: each is drawn 1.5 times as wide as its frame */
const SIZES = '(min-width: 1024px) 400px, (min-width: 768px) 46vw, 140vw';

/** Check = included, cross = not included, plus = can be added */
const MARKS = {
  check: { Icon: Check, color: 'text-primary-500' },
  cross: { Icon: X, color: 'text-gray-400' },
  plus: { Icon: Plus, color: 'text-primary-500' },
};

/** List in the site's text size with a mark in front of every item; the heading says what the mark means */
function MarkedList({ items, mark }: { items: string[]; mark: keyof typeof MARKS }) {
  const { Icon, color } = MARKS[mark];
  return (
    <ul className="mt-3 flex flex-col gap-2 text-base leading-[24px]">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon className={`mt-0.5 size-5 shrink-0 ${color}`} data-mark={mark} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Preis: what the trip costs and what that covers. Phones and tablets read from top to
 * bottom: price, three groups with a slideshow each, then what isn't included and the
 * extras. On desktop price and both lists stand on the left, the groups on the right.
 */
export function PreiseSection() {
  const t = useTranslations('preise');
  const tAll = useTranslations();
  const tCarousel = useTranslations('senderos.carousel');

  const groups = t.raw('included.groups') as IncludedGroup[];

  return (
    <section id={PREISE_ANCHOR} aria-labelledby="preise-title" className="scroll-mt-(--header-height) bg-white py-14 md:py-20">
      <Container>
        <h2 id="preise-title" className="text-h2 font-bold leading-tight tracking-wide">
          {t('heading')}
        </h2>

        <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[5fr_7fr] lg:grid-rows-[auto_1fr] lg:gap-y-8">
          <article>
            <p className="text-h2 font-bold leading-tight">{t('card.price')}</p>
            <p className="mt-3 text-lg font-bold">{t('card.meta')}</p>
            <p className="mt-1 text-base leading-[26px] text-gray-700">{t('card.group')}</p>
            <MarkedList items={t.raw('card.highlights') as string[]} mark="check" />
          </article>

          <div className="grid gap-x-8 gap-y-8 md:grid-cols-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:grid-cols-1 lg:content-start">
            {groups.map((group, i) => (
              <div key={group.title} className="lg:grid lg:grid-cols-[minmax(0,15rem)_1fr] lg:items-center lg:gap-x-8">
                <SenderoCarousel
                  compact
                  images={GROUP_PHOTOS[i].map(({ src, alt, focus, focusX }) => ({ src, alt: tAll(alt), focus, focusX }))}
                  name={group.title}
                  autoplayMs={AUTOPLAY_MS[i]}
                  sizes={SIZES}
                  labels={{
                    carousel: tCarousel('carousel'),
                    slide: tCarousel('slide'),
                    previous: tCarousel('previous'),
                    next: tCarousel('next'),
                    position: tCarousel('position', { n: '{n}', total: '{total}' }),
                    pause: tCarousel('pause'),
                    play: tCarousel('play'),
                  }}
                  className="aspect-square w-full"
                />
                <div className="mt-4 lg:mt-0">
                  <h3 className="text-xl font-bold text-lava">{group.title}</h3>
                  <MarkedList items={group.items} mark="check" />
                </div>
              </div>
            ))}
          </div>

          <div className="grid content-start gap-x-8 gap-y-8 border-t border-gray-300 pt-8 md:grid-cols-2 lg:grid-cols-1">
            <div>
              <h3 className="text-xl font-bold text-primary-500">{t('excluded.heading')}</h3>
              <MarkedList items={t.raw('excluded.items') as string[]} mark="cross" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary-500">{t('addons.heading')}</h3>
              <MarkedList items={t.raw('addons.items') as string[]} mark="plus" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
