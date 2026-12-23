import type { Metadata } from 'next';
import { useLocale, useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import HeroVideo from '@/components/HeroVideo';
import HeroTitle from '@/components/HeroTitle';
import ScrollReveal from '@/components/ScrollReveal';
import BottomEmailCapture from '@/components/BottomEmailCapture';
import { RequestTripCta } from '@/components/RequestTripCta';
import { TourGrid } from '@/components/features/tourGrid/TourGrid';
import { SenderosSection } from '@/components/features/senderos/SenderosSection';
import { CasaTacaySection } from '@/components/features/casaTacay/CasaTacaySection';
import { PreiseSection } from '@/components/features/preise/PreiseSection';
import { TripFaqSection } from '@/components/features/tripFaq/TripFaqSection';
import { senderos, cardHref } from '@/lib/data/senderos';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema } from '@/lib/seo/jsonLd';
import { buildAlternates, ogImages } from '@/lib/seo/canonical';

// Rebuild daily so tour dates that have started drop out of Preise & Termine
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  const alternates = buildAlternates(locale, '');
  return {
    title: t('title'),
    description: t('description'),
    alternates,
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: alternates.canonical,
      images: ogImages,
    },
  };
}

/** Card descriptions are "Kicker. One-liner."; the card shows the one-liner. */
function oneLiner(description: string): string {
  const cut = description.indexOf('. ');
  return cut === -1 ? description : description.slice(cut + 2);
}

export default function HomePage() {
  const locale = useLocale();
  const tHero = useTranslations('hero');
  const tHeroIntro = useTranslations('heroIntro');
  const tNextTrips = useTranslations('nextTrips');
  const tTourGrid = useTranslations('tourGrid');
  const tHeader = useTranslations('header');
  const tTrails = useTranslations('trails.master');

  const breadcrumbs = breadcrumbSchema(locale, [
    { name: tHeader('brandName'), path: '' },
  ]);
  // ItemList of all surfaced tours so AI/SEO crawlers can discover trail names.
  const tourCardKeys = senderos.map((s) => s.key);
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: tTrails('title'),
    itemListElement: tourCardKeys.map((key, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: tTourGrid(`cards.${key}.name`),
    })),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={[breadcrumbs, itemList]} />
      <Header />
      <main id="main-content" className="flex-1">
        {/* Hero Section - Full Screen */}
        <section className="relative h-[100svh] min-h-[100svh] bg-black flex flex-col overflow-hidden hero-section">
          {/* Background Video */}
          <HeroVideo />

          {/* Content: sits at the optical centre, a little above the geometric middle
              (the bold title outweighs the subline, so dead centre reads low) */}
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-6 pb-[10svh] text-center sm:px-10 lg:px-16">
            <HeroTitle title={tHero('title')} />
            {/* Trip in a nutshell: "9 Tage | Kleine Gruppen | Uralte Pfade" (screen readers hear the sentences) */}
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-lg font-bold text-white">
              {tHeroIntro('subheading')
                .split(/\.\s*/)
                .map((part) => part.trim())
                .filter(Boolean)
                .map((part, i) => (
                  <span key={part} className="contents">
                    {i > 0 && (
                      <span aria-hidden="true" className="font-light text-white/70">
                        |
                      </span>
                    )}
                    <span>
                      {part}
                      <span className="sr-only">.</span>
                    </span>
                  </span>
                ))}
            </p>
          </div>
        </section>

        {/* Hero Intro Section */}
        <ScrollReveal>
          <section className="self-stretch bg-foreground py-20">
            <Container className="flex flex-col items-center justify-center gap-8">
              <h2 className="text-h2 font-bold text-white text-center max-w-heading">
                {tHeroIntro('heading')}
              </h2>
              <svg width="72" height="16" viewBox="0 0 72 16" fill="none" aria-hidden="true" className="text-accent-400">
                <path
                  d="M2 10 C10 2, 18 14, 26 10 C34 6, 42 2, 50 10 C58 14, 66 6, 70 10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="text-center max-w-heading">
                <p className="text-h3 font-light leading-8 tracking-wide text-background">
                  {tHeroIntro('subtitle')}
                </p>
              </div>
            </Container>
          </section>
        </ScrollReveal>

        {/* Tour Grid Section */}
        <ScrollReveal>
          <section className="bg-gray-100 py-16 md:py-24">
            <Container>
              <TourGrid
                cards={senderos.map((s) => ({
                  id: s.key,
                  title: tTourGrid(`cards.${s.key}.name`),
                  subtitle: oneLiner(tTourGrid(`cards.${s.key}.description`)),
                  imageSrc: s.cardImage,
                  imageAlt: tTourGrid(`cards.${s.key}.name`),
                  imagePosition: s.cardFocus,
                  href: cardHref(s),
                }))}
              />
            </Container>
          </section>
        </ScrollReveal>

        {/* Sendero detail blocks: the grid cards above link into them. Not wrapped
            in ScrollReveal: its transform/opacity would fight the sticky stages. */}
        <SenderosSection />
        <CasaTacaySection />
        <PreiseSection />
        <TripFaqSection />

        {/* Next Trips + Waitlist Section - Bottom of Page */}
        <ScrollReveal delay={200}>
          <section id="waitlist" className="relative min-h-[100svh] py-20 flex flex-col items-center justify-center overflow-hidden cta-section">
            {/* Background image */}
            <div className="absolute inset-0 -z-10">
              <Image
                src="/cta-pioneer.png"
                alt=""
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/70" />
            </div>

            {/* Content */}
            <Container className="relative z-10 text-center flex flex-col items-center">
              <h2 className="text-h1 font-bold text-white mb-10">
                {tNextTrips('heading')}
              </h2>

              <p className="mb-10 max-w-heading text-h3 font-light leading-8 tracking-wide text-background">
                {tNextTrips('continuesText')}
              </p>

              {/* CTAs: trip inquiry (primary) + waitlist email capture (secondary) */}
              <div className="max-w-md mx-auto flex flex-col items-center gap-12">
                <RequestTripCta label={tNextTrips('requestCta')} source="home_next_trips" />
                <BottomEmailCapture
                  buttonLabel={tNextTrips('waitlistCta')}
                  buttonVariant="hero-cta-secondary"
                  buttonClassName="w-[260px]"
                />
              </div>
            </Container>
          </section>
        </ScrollReveal>
      </main>
      <Footer />
    </div>
  );
}
