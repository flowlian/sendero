'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Pointer } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import type { SenderoDifficulty, SenderoFigures, SenderoPlace } from '@/lib/data/senderos';
import { kmsAtElevation, type RouteMap, type RouteProfile } from '@/lib/senderos/gpx';
import { formatKm, formatNumber } from '@/lib/senderos/format';
import { SenderoCarousel, type CarouselImage } from './SenderoCarousel';
import { DifficultyBadge, SenderoStats, type SenderoStat } from './SenderoStats';
import { TrailPath } from './TrailPath';
import { AXIS_MARGINS, ElevationProfile } from './ElevationProfile';
import { RouteMapLine } from './RouteMapLine';
import { useProfileSweep } from './useProfileSweep';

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
  /** Municipality and department, bottom left of the map */
  region?: string;
  places?: SenderoPlace[];
  finishPlace?: string;
  finishKm?: number;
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
  region,
  places = [],
  finishPlace,
  finishKm,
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
  // Height picked on the profile axis; it and the cursor take turns
  const [activeEle, setActiveEle] = useState<number | null>(null);
  const crossingKms = profile && activeEle !== null ? kmsAtElevation(profile.points, activeEle) : [];

  // Touch: the cursor runs a stretch by itself once, then waits to be dragged
  const profileRef = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState(false);
  const stopSweep = useProfileSweep(
    profileRef,
    profile && routeMap ? profile.points[profile.points.length - 1].km : 0,
    setCursorKm
  );
  const moveCursor = (km: number | null) => {
    stopSweep();
    setTouched(true);
    setActiveEle(null);
    setCursorKm(km);
  };
  const pickEle = (ele: number | null) => {
    stopSweep();
    setTouched(true);
    setCursorKm(null);
    setActiveEle(ele);
  };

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
        .flatMap((s) => (s.value === undefined ? [] : [{ ...s, value: m(s.value) } as SenderoStat]))
    : [
        figures.distanceKm !== undefined && {
          key: 'distance',
          label: t('facts.distance'),
          value: `${formatKm(figures.distanceKm, locale)} km`,
        },
        figures.ascentM !== undefined && { key: 'ascent', label: t('stats.ascent'), value: m(figures.ascentM) },
        figures.descentM !== undefined && { key: 'descent', label: t('stats.descent'), value: m(figures.descentM) },
      ].filter((s): s is SenderoStat => Boolean(s));

  const difficultyBadge = (className = '') => (
    <p className={className || undefined}>
      <span className="sr-only">{t('facts.difficulty')}: </span>
      <DifficultyBadge level={difficulty} label={t(`difficulty.${difficulty}`)} className="block" />
    </p>
  );

  // The map is hidden from screen readers, so they get its places as a list, in riding order
  const placeNames = [...places].sort((a, b) => a.km - b.km).map((p) => p.name);
  if (finishPlace) placeNames.push(finishPlace);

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

          {profile ? (
            <div className="@container flex flex-col">
              {/* The pill lines up with the x axis. A narrow column has no room for the
                  difficulty in it, so there it sits beside the heading (only one is shown) */}
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-bold">{t('profileTitle')}</h3>
                {difficultyBadge('@md:hidden')}
              </div>
              <div className="mt-3" style={AXIS_MARGINS}>
                <SenderoStats items={stats} badge={difficultyBadge('hidden @md:block')} />
              </div>
              <p className="sr-only">{t('profileHint')}</p>
              {/* The margin leaves room for the cursor label above the chart */}
              <div ref={profileRef} className="mt-8">
                <ElevationProfile
                  cursorKm={routeMap ? cursorKm : null}
                  onCursorChange={routeMap ? moveCursor : undefined}
                  cursorLabel={cursorLabel}
                  activeEle={activeEle}
                  onEleChange={routeMap ? pickEle : undefined}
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
              </div>
              {routeMap && (
                <p
                  aria-hidden="true"
                  style={AXIS_MARGINS}
                  className={`mt-3 hidden items-center justify-center gap-1 text-xs text-gray-700 transition-opacity duration-300 [@media(pointer:coarse)]:flex ${touched ? 'opacity-0' : ''}`}
                >
                  <Pointer className="size-3.5" />
                  {t('swipeHint')}
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap content-start items-center gap-2">
              {difficultyBadge()}
              <SenderoStats items={stats} />
            </div>
          )}

          {/* Route map: only the route and its places, region bottom left */}
          <div
            ref={mapRef}
            onPointerEnter={replayDraw}
            className="relative min-h-[300px] overflow-hidden bg-white bg-repeat bg-[length:245px_245px]"
            style={{ backgroundImage: `url('${SURFACE_PATTERN}')` }}
          >
            <div className="absolute inset-x-4 bottom-10 top-6 flex md:inset-x-6 items-center justify-center">
              {routeMap ? (
                <RouteMapLine
                  map={routeMap}
                  animate={drawn}
                  animKey={drawKey}
                  cursorKm={cursorKm}
                  crossingKms={crossingKms}
                  places={places}
                  finishKm={finishKm}
                  labels={{
                    start: { text: t('map.start') },
                    finish: { text: t('map.finish'), place: finishPlace },
                    loop: { text: t('map.loop'), place: finishPlace },
                  }}
                  className="h-full max-h-full w-full"
                />
              ) : (
                <TrailPath src={pathSrc} animate={drawn} animKey={drawKey} className="h-full w-auto max-w-full" />
              )}
            </div>
            {region && (
              <p className="absolute bottom-3 left-3 rounded-sm bg-white/80 px-1 text-xs text-gray-700">{region}</p>
            )}
            {routeMap && placeNames.length > 0 && (
              <div className="sr-only">
                <p>{t('map.places')}</p>
                <ul>
                  {placeNames.map((place) => (
                    <li key={place}>{place}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Container>
    </article>
  );
}
