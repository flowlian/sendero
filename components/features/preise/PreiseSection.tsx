import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Check, Plus, X } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { upcomingTermine } from '@/lib/data/termine';
import { PreiseVideo } from './PreiseVideo';
import { TermineView } from './TermineView';

/** Hash of the section, used by the header nav */
export const PREISE_ANCHOR = 'preise';

interface IncludedGroup {
  title: string;
  imageAlt: string;
  items: string[];
}

/** One photo per included group, in the order of the messages; `crop` keeps the subject in the frame */
const GROUP_PHOTOS = [
  { src: '/images/preise/fahrrad.webp', crop: 'object-[50%_42%]' },
  // The phone thumbnail zooms in on the guest
  {
    src: '/images/preise/zuhause.webp',
    crop: 'object-[85%_100%] max-md:object-[90%_50%] max-md:origin-[48%_89%] max-md:scale-[1.39]',
  },
  { src: '/images/preise/kultur.webp', crop: 'object-[62%_40%]' },
];

/** Check = included, cross = not included, plus = can be added */
const MARKS = {
  check: { Icon: Check, color: 'text-primary-500' },
  cross: { Icon: X, color: 'text-gray-400' },
  plus: { Icon: Plus, color: 'text-primary-500' },
};

/** List in the site's text size with a mark in front of every item; the heading says what the mark means */
function MarkedList({ items, mark, className = '' }: { items: string[]; mark: keyof typeof MARKS; className?: string }) {
  const { Icon, color } = MARKS[mark];
  return (
    <ul className={`flex flex-col gap-2.5 text-base leading-[24px] ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} data-mark={mark} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Termine & Preise: the price and trip facts, the 2027 dates (past ones
 * hidden) each linking to the request form with that date preselected, then
 * what is included with a photo per group, the add-ons beside what isn't
 * included, and a landscape video.
 */
export function PreiseSection() {
  const t = useTranslations('preise');
  const dates = upcomingTermine();

  const groups = t.raw('included.groups') as IncludedGroup[];
  const highlights = t.raw('card.highlights') as string[];
  const excluded = t.raw('excluded.items') as string[];
  const addons = t.raw('addons.items') as string[];

  return (
    <section id={PREISE_ANCHOR} aria-labelledby="preise-title" className="scroll-mt-(--header-height) bg-white pt-20 md:pt-28">
      <Container>
        <h2 id="preise-title" className="text-h2 font-bold leading-tight tracking-wide">
          {t('heading')}
        </h2>

        {/* Same two columns and gap as the card grid */}
        <div className="mt-10 grid items-start gap-x-8 gap-y-14 lg:grid-cols-2">
          {/* Price first, then the trip facts. Stays in view beside the dates on desktop (header 116px + 32px). */}
          <article className="flex flex-col lg:sticky lg:top-[148px]">
            <p className="text-h2 font-bold leading-tight">{t('card.price')}</p>
            <p className="mt-4 text-lg font-bold">{t('card.meta')}</p>
            <p className="mt-1 text-base leading-[26px] text-gray-700">{t('card.group')}</p>
            <MarkedList items={highlights} mark="check" className="mt-5" />
          </article>

          {/* Dates 2027: a list by season, or a calendar */}
          <div>
            <TermineView termine={dates} />
            <p className="mt-6 text-base leading-[26px]">
              <strong className="font-bold">{t('dates.noteTitle')}</strong> {t('dates.noteText')}
            </p>
          </div>
        </div>

        {/* What's included: photo cards side by side; on phones a small photo beside each title */}
        <div className="mt-20 md:mt-28">
          <h3 className="text-h2 font-bold leading-tight tracking-wide">{t('included.heading')}</h3>
          <div className="mt-6 grid gap-x-8 gap-y-8 md:grid-cols-3">
            {groups.map((group, i) => (
              <div
                key={group.title}
                className="grid grid-cols-[112px_1fr] content-start items-center gap-4 md:grid-cols-1 md:gap-y-0"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-200 md:aspect-[4/3]">
                  <Image
                    src={GROUP_PHOTOS[i].src}
                    alt={group.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 440px, (min-width: 768px) 36vw, 240px"
                    className={`object-cover ${GROUP_PHOTOS[i].crop}`}
                  />
                </div>
                {/* w-min breaks the title into two lines beside the thumbnail */}
                <h4 className="text-xl font-bold text-lava max-md:w-min md:mt-5">{group.title}</h4>
                <MarkedList items={group.items} mark="check" className="max-md:col-span-full md:mt-3" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid items-start gap-x-8 gap-y-14 md:mt-24 md:grid-cols-2">
          <div>
            <h3 className="text-h2 font-bold leading-tight tracking-wide">{t('addons.heading')}</h3>
            <MarkedList items={addons} mark="plus" className="mt-6" />
          </div>
          <div>
            <h3 className="text-h2 font-bold leading-tight tracking-wide">{t('excluded.heading')}</h3>
            <MarkedList items={excluded} mark="cross" className="mt-6" />
          </div>
        </div>
      </Container>

      <div className="mt-20 md:mt-28">
        <PreiseVideo />
      </div>
    </section>
  );
}
