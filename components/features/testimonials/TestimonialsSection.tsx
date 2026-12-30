import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { testimonials, type TestimonialPage, type TestimonialText } from '@/lib/data/testimonials';
import { TestimonialRotator } from './TestimonialRotator';

function WaveLine() {
  return (
    <svg width="72" height="16" viewBox="0 0 72 16" fill="none" aria-hidden="true" className="text-accent-400">
      <path
        d="M2 10 C10 2, 18 14, 26 10 C34 6, 42 2, 50 10 C58 14, 66 6, 70 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * "Kolumbien erwartet Dich!" with the Google review excerpts of the given
 * page. Without any it shows the intro paragraph under the headline.
 */
export function TestimonialsSection({ page }: { page: TestimonialPage }) {
  const tIntro = useTranslations('heroIntro');
  const t = useTranslations('testimonials');

  // "Kolumbien" on its own line on phones, the rest below it
  const [firstWord, ...restWords] = tIntro('heading').split(' ');

  const texts = t.raw('items') as Record<string, TestimonialText>;
  const items = testimonials.filter((item) => item.page === page).map(({ key, rating, photo }) => {
    const { name, country, quote } = texts[key];
    return {
      key,
      name,
      country,
      quote: t('quoted', { quote }),
      rating,
      ratingLabel: t('rating', { rating }),
      photo,
      photoAlt: t('photoAlt', { name }),
    };
  });

  return (
    <section className="self-stretch bg-foreground py-12 lg:py-16">
      <Container className="flex flex-col items-center justify-center gap-6">
        <h2 className="max-w-heading text-center text-h2 font-bold text-white">
          {firstWord} <br className="md:hidden" />
          {restWords.join(' ')}
        </h2>
        <WaveLine />
        {items.length === 0 ? (
          <div className="max-w-heading text-center">
            <p className="text-h3 font-light leading-8 tracking-wide text-background">{tIntro('subtitle')}</p>
          </div>
        ) : (
          <TestimonialRotator
            items={items}
            labels={{
              region: t('region'),
              carousel: t('carousel'),
              slide: t('slide'),
              position: t.raw('position') as string,
            }}
          />
        )}
      </Container>
    </section>
  );
}
