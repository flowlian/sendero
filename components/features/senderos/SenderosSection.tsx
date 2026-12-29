import fs from 'node:fs';
import path from 'node:path';
import { useTranslations } from 'next-intl';
import { senderos, trailPathSrc, SENDEROS_ANCHOR } from '@/lib/data/senderos';
import { buildRouteMap, buildRouteProfile, resolveFigures, type RouteMap, type RouteProfile } from '@/lib/senderos/gpx';
import { SenderoBlock } from './SenderoBlock';

/** Definitive komoot exports: data/routes/<key>.gpx (read at build time) */
const ROUTES_DIR = path.join(process.cwd(), 'data', 'routes');

function loadRoute(key: string): { profile: RouteProfile | null; map: RouteMap | null } {
  const file = path.join(ROUTES_DIR, `${key}.gpx`);
  if (!fs.existsSync(file)) return { profile: null, map: null };
  const gpx = fs.readFileSync(file, 'utf8');
  return { profile: buildRouteProfile(gpx), map: buildRouteMap(gpx) };
}

/**
 * The detail blocks below the card grid, one per sendero in itinerary order.
 * No headline of its own: the grid above and the blocks speak for themselves.
 */
export function SenderosSection() {
  const t = useTranslations('senderos');
  const tCards = useTranslations('tourGrid.cards');

  return (
    <section id={SENDEROS_ANCHOR} aria-label={t('sectionLabel')} className="scroll-mt-(--header-height) bg-white">
      {senderos
        .filter((s) => s.hasBlock)
        .map((s) => {
          const { profile, map } = loadRoute(s.key);
          const name = tCards(`${s.key}.name`);
          return (
            <SenderoBlock
              key={s.key}
              senderoKey={s.key}
              anchor={s.anchor}
              pathSrc={trailPathSrc(s.key)}
              difficulty={s.difficulty}
              figures={resolveFigures(s.figures, profile, s.overrides)}
              profile={profile}
              routeMap={map}
              region={s.region}
              places={s.places}
              finishPlace={s.finishPlace}
              finishKm={s.finishKm}
              tone={s.tone}
              images={s.images.map((img) => ({
                src: img.src,
                focus: img.focus,
                alt: img.altKey ? t(`blocks.${s.key}.images.${img.altKey}`) : name,
              }))}
            />
          );
        })}
    </section>
  );
}
