'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import type { SenderoDifficulty, SenderoFigures } from '@/lib/data/senderos';
import type { RouteMap, RouteProfile } from '@/lib/senderos/gpx';
import { formatKm, formatNumber } from '@/lib/senderos/format';
import { SenderoCarousel, type CarouselImage } from './SenderoCarousel';
import { DifficultyBadge, SenderoStats, type SenderoStat } from './SenderoStats';
import { TrailPath } from './TrailPath';
import { ElevationProfile } from './ElevationProfile';
import { RouteMapLine } from './RouteMapLine';

/** Surface (topographic) pattern behind the route line: a seamless tile from Figma */
const SURFACE_PATTERN = '/svg/trails/surface.svg';

export interface SenderoBlockProps {
  /** Messages key under `senderos.blocks` and `tourGrid.cards` */
  senderoKey: string;
  anchor: string;
  images: CarouselImage[];
  pathSrc: string;
  figures: SenderoFigures;
  difficulty: SenderoDifficulty;
  profile: RouteProfile | null;
  /** Route line from the GPX; without it the drawn export (pathSrc) is shown */
  routeMap?: RouteMap | null;
  tone?: 'day' | 'dusk';
}

/** "Sendero del Tigre" → light "Sendero del" + bold "Tigre", like the grid cards */
function NameParts({ name }: { name: string }) {
  const cut = name.lastIndexOf(' ');
  if (cut === -1) return <strong className="font-bold">{name}</strong>;
  return (
    <>
      {name.slice(0, cut)} <strong className="font-bold">{name.slice(cut + 1)}</strong>
    </>
  );
}

/** komoot rounds highest and lowest point to 10 m; so do we */
const round10 = (m: number) => Math.round(m / 10) * 10;

/**
 * One sendero, everything at once: the photos edge to edge on top, then the ride and
 * the experience, then the elevation profile beside the route map. The two
 * columns match the card grid above, so the blocks line up with the cards.
 */
export function SenderoBlock({
  senderoKey,
  anchor,
  images,
  pathSrc,
  figures,
  difficulty,
  profile,
  routeMap = null,
  tone = 'day',
}: SenderoBlockProps) {
  const t = useTranslations('senderos');
  const tCards = useTranslations('tourGrid.cards');
  const locale = useLocale();
  const name = tCards(`${senderoKey}.name`);

  // Draw the route once, when its cell comes into view
  const mapRef = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = mapRef.current;
    if (!el || drawn) return;
    if (typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setDrawn(true);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [drawn]);

  // Hovering the map with a mouse replays the draw (touch keeps the one draw on view)
  const [drawKey, setDrawKey] = useState(0);
  const replayDraw = (e: PointerEvent) => {
    if (drawn && e.pointerType === 'mouse') setDrawKey((k) => k + 1);
  };

  // km under the profile cursor, shared with the map marker
  const [cursorKm, setCursorKm] = useState<number | null>(null);
  const cursorLabel = (km: number, ele: number) =>
    t('cursor', { km: formatKm(km, locale), ele: formatNumber(Math.round(ele), locale) });

  const m = (value: number) => `${formatNumber(value, locale)} m`;
  const stats: SenderoStat[] = profile
    ? [
        { key: 'ascent', label: t('stats.ascent'), value: figures.ascentM },
        { key: 'descent', label: t('stats.descent'), value: figures.descentM },
        { key: 'highest', label: t('stats.highest'), value: round10(profile.maxEle) },
        { key: 'lowest', label: t('stats.lowest'), value: round10(profile.minEle) },
      ]
        .filter((s): s is { key: string; label: string; value: number } => s.value !== undefined)
        .map((s) => ({ ...s, value: m(s.value) }))
    : [
        figures.distanceKm !== undefined && {
          key: 'distance',
          label: t('facts.distance'),
          value: `${formatKm(figures.distanceKm, locale)} km`,
        },
        figures.ascentM !== undefined && { key: 'ascent', label: t('stats.ascent'), value: m(figures.ascentM) },
        figures.descentM !== undefined && { key: 'descent', label: t('stats.descent'), value: m(figures.descentM) },
      ].filter((s): s is SenderoStat => Boolean(s));

  return (
    <article id={anchor} aria-labelledby={`${anchor}-title`} className="scroll-mt-[116px] py-14 md:py-20">
      <Container>
        <h2 id={`${anchor}-title`} className="text-h2 font-light leading-tight tracking-wide">
          <NameParts name={name} />
        </h2>
      </Container>

      {/* Edge to edge: whole 3:2 photos on phones, 2:1 from tablets up */}
      <SenderoCarousel
        images={images}
        name={name}
        tone={tone}
        autoplayMs={7000}
        labels={{
          carousel: t('carousel.carousel'),
          slide: t('carousel.slide'),
          previous: t('carousel.previous'),
          next: t('carousel.next'),
          position: t('carousel.position', { n: '{n}', total: '{total}' }),
        }}
        className="mt-6 aspect-[3/2] w-full md:mt-8 md:aspect-[2/1]"
      />

      <Container>
        {/* Same two columns and gap as the card grid */}
        <div className="mt-10 grid gap-x-8 gap-y-10 md:mt-14 md:grid-cols-2 md:gap-y-14">
          <section>
            <h3 className="mb-3 text-lg font-bold">{t('rideHeading')}</h3>
            <p className="max-w-text text-base leading-[26px]">{t(`blocks.${senderoKey}.ride`)}</p>
          </section>
          <section>
            <h3 className="mb-3 text-lg font-bold">{t('experienceHeading')}</h3>
            <p className="max-w-text text-base leading-[26px]">{t(`blocks.${senderoKey}.experience`)}</p>
          </section>

          <div className="flex flex-col gap-4">
            {profile && (
              <>
                <h3 className="text-base font-bold">{t('profileTitle')}</h3>
                <p className="sr-only">{t('profileHint')}</p>
                <ElevationProfile
                  cursorKm={routeMap ? cursorKm : null}
                  onCursorChange={routeMap ? setCursorKm : undefined}
                  cursorLabel={cursorLabel}
                  points={profile.points}
                  minEle={profile.minEle}
                  maxEle={profile.maxEle}
                  totalKm={figures.distanceKm}
                  locale={locale}
                  label={t('profile', {
                    min: formatNumber(round10(profile.minEle), locale),
                    max: formatNumber(round10(profile.maxEle), locale),
                    km: formatKm(figures.distanceKm ?? profile.distanceKm, locale),
                  })}
                />
              </>
            )}
            {/* Under a profile the figures spread across its x axis (plot inset 80 and 10 of 600) */}
            <SenderoStats
              items={stats}
              spread={Boolean(profile)}
              className={profile ? 'mt-2 ml-[13.333%] mr-[1.667%]' : ''}
            />
          </div>

          {/* Route map: as tall as the profile beside it, badge top left */}
          <div
            ref={mapRef}
            onPointerEnter={replayDraw}
            className="relative min-h-[260px] overflow-hidden bg-white bg-repeat bg-[length:245px_245px]"
            style={{ backgroundImage: `url('${SURFACE_PATTERN}')` }}
          >
            {/* Starts below the badge, so the label never covers the line */}
            <div className="absolute inset-x-6 bottom-6 top-12 flex items-center justify-center">
              {routeMap ? (
                <RouteMapLine
                  map={routeMap}
                  animate={drawn}
                  animKey={drawKey}
                  cursorKm={cursorKm}
                  className="h-full max-h-full w-full"
                />
              ) : (
                <TrailPath src={pathSrc} animate={drawn} animKey={drawKey} className="h-full w-auto max-w-full" />
              )}
            </div>
            <p className="absolute left-3 top-3">
              <span className="sr-only">{t('facts.difficulty')}: </span>
              <DifficultyBadge level={difficulty} label={t(`difficulty.${difficulty}`)} />
            </p>
          </div>
        </div>
      </Container>
    </article>
  );
}
