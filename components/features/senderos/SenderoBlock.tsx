'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Pointer } from 'lucide-react';
import { ACCORDION_SURFACE, ACCORDION_TRIGGER, PlusMinus } from '@/components/ui/Accordion';
import { Container } from '@/components/ui/Container';
import type { SenderoFigures } from '@/lib/data/senderos';
import { kmsAtElevation, type RouteMap, type RouteProfile } from '@/lib/senderos/gpx';
import { formatKm, formatNumber } from '@/lib/senderos/format';
import { SenderoCarousel, type CarouselImage } from './SenderoCarousel';
import { SenderoStats, type SenderoStat } from './SenderoStats';
import { TrailPath } from './TrailPath';
import { ElevationProfile } from './ElevationProfile';
import { RouteMapLine } from './RouteMapLine';
import { useProfileSweep } from './useProfileSweep';

/** Surface (topographic) pattern behind the route line: a seamless tile from Figma */
const SURFACE_PATTERN = '/svg/trails/surface.svg';

export interface SenderoBlockProps {
  /** Messages key under `senderos.blocks` and `tourGrid.cards` */
  senderoKey: string;
  anchor: string;
  /** The sendero's own colour, for the name, the route line, the profile and the icons */
  color: string;
  images: CarouselImage[];
  pathSrc: string;
  figures: SenderoFigures;
  profile: RouteProfile | null;
  /** Route line from the GPX; without it the drawn export (pathSrc) is shown */
  routeMap?: RouteMap | null;
  /** Named beside the start on the map */
  startPlace?: string;
  finishKm?: number;
  tone?: 'day' | 'dusk';
}

/** "Sendero del Tigre" → light "Sendero del" + bold "Tigre" in its colour */
function NameParts({ name }: { name: string }) {
  const cut = name.lastIndexOf(' ');
  if (cut === -1) return <strong className="font-bold text-(--sendero-color)">{name}</strong>;
  return (
    <>
      {name.slice(0, cut)} <strong className="font-bold text-(--sendero-color)">{name.slice(cut + 1)}</strong>
    </>
  );
}

/** Paragraphs and keywords in the copy: `<p>` and `<b>` in the messages */
const copyTags = {
  p: (chunks: ReactNode) => <p>{chunks}</p>,
  b: (chunks: ReactNode) => <strong className="font-bold">{chunks}</strong>,
};
const COPY = 'flex max-w-text flex-col gap-4 text-base leading-[26px]';

/** komoot rounds highest and lowest point to 10 m; so do we */
const round10 = (m: number) => Math.round(m / 10) * 10;

/**
 * One sendero, everything at once: the photos edge to edge on top, then the name, the ride
 * and the experience, then the elevation profile beside the route map. The two
 * columns match the card grid above, so the blocks line up with the cards.
 * On phones the profile and map start closed behind a button, to keep the page short.
 */
export function SenderoBlock({
  senderoKey,
  anchor,
  color,
  images,
  pathSrc,
  figures,
  profile,
  routeMap = null,
  startPlace,
  finishKm,
  tone = 'day',
}: SenderoBlockProps) {
  const t = useTranslations('senderos');
  const tCards = useTranslations('tourGrid.cards');
  const locale = useLocale();
  const name = tCards(`${senderoKey}.name`);

  // Phones only: from md up the profile and map are always shown (CSS)
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsVisibility = detailsOpen ? '' : 'max-md:hidden';
  const profileId = `${anchor}-profile`;
  const mapId = `${anchor}-map`;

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

  return (
    <article
      id={anchor}
      aria-labelledby={`${anchor}-title`}
      className="scroll-mt-(--header-height) pb-14 md:pb-20"
      style={{ '--sendero-color': color } as CSSProperties}
    >
      {/* Edge to edge: tall 4:5 photos on phones, 2:1 from tablets up */}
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
          pause: t('carousel.pause'),
          play: t('carousel.play'),
        }}
        className="aspect-[4/5] w-full md:aspect-[2/1]"
      />

      <Container>
        <h2 id={`${anchor}-title`} className="mt-10 text-h2 font-light leading-tight tracking-wide md:mt-14">
          <NameParts name={name} />
        </h2>

        {/* Same two columns and gap as the card grid */}
        <div className="mt-6 grid gap-x-8 gap-y-10 md:mt-8 md:grid-cols-2 md:gap-y-14">
          <section>
            <h3 className="mb-3 text-lg font-bold">{t('rideHeading')}</h3>
            <div className={COPY}>{t.rich(`blocks.${senderoKey}.ride`, copyTags)}</div>
          </section>
          <section>
            <h3 className="mb-3 text-lg font-bold">{t('experienceHeading')}</h3>
            <div className={COPY}>{t.rich(`blocks.${senderoKey}.experience`, copyTags)}</div>
          </section>

          <div className="md:hidden">
            <button
              type="button"
              aria-expanded={detailsOpen}
              aria-controls={`${profileId} ${mapId}`}
              onClick={() => setDetailsOpen((open) => !open)}
              className={`${ACCORDION_SURFACE} ${ACCORDION_TRIGGER} text-body font-medium text-foreground`}
            >
              {t('detailsToggle')}
              <PlusMinus open={detailsOpen} />
            </button>
          </div>

          {profile ? (
            <div id={profileId} className={`@container flex flex-col ${detailsVisibility}`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3">
                <h3 className="text-lg font-bold">{t('profileTitle')}</h3>
                {routeMap && (
                  <p
                    aria-hidden="true"
                    className={`hidden items-center gap-1 text-xs text-gray-700 transition-opacity duration-300 [@media(pointer:coarse)]:flex ${touched ? 'opacity-0' : ''}`}
                  >
                    <Pointer className="size-3.5" />
                    {t('swipeHint')}
                  </p>
                )}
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
              <div className="mt-6">
                <SenderoStats items={stats} />
              </div>
            </div>
          ) : (
            <div id={profileId} className={`@container ${detailsVisibility}`}>
              <SenderoStats items={stats} />
            </div>
          )}

          {/* Route map: just the line with its start and finish, on contour lines that fade into the page */}
          <div
            id={mapId}
            ref={mapRef}
            onPointerEnter={replayDraw}
            className={`relative min-h-[300px] overflow-hidden ${detailsVisibility}`}
          >
            <div
              aria-hidden="true"
              data-testid="map-surface"
              className="map-surface-fade absolute inset-0 bg-repeat bg-[length:245px_245px]"
              style={{ backgroundImage: `url('${SURFACE_PATTERN}')` }}
            />
            <div className="absolute inset-x-4 inset-y-8 flex items-center justify-center md:inset-x-6">
              {routeMap ? (
                <RouteMapLine
                  map={routeMap}
                  animate={drawn}
                  animKey={drawKey}
                  cursorKm={cursorKm}
                  crossingKms={crossingKms}
                  finishKm={finishKm}
                  labels={{
                    start: { text: t('map.start'), place: startPlace },
                    finish: { text: t('map.finish') },
                    loop: { text: t('map.loop'), place: startPlace },
                  }}
                  className="h-full max-h-full w-full"
                />
              ) : (
                <TrailPath src={pathSrc} animate={drawn} animKey={drawKey} className="h-full w-auto max-w-full" />
              )}
            </div>
          </div>
        </div>
      </Container>
    </article>
  );
}
