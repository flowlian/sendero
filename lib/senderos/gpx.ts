/**
 * GPX → elevation profile + figures for the sendero detail blocks.
 *
 * Pure functions (no fs) so they can be unit tested; the server component reads
 * the file and passes the text in. Expects komoot exports: <trkpt lat lon><ele>.
 */

import type { SenderoFigures } from '@/lib/data/senderos';

export interface ProfilePoint {
  /** Distance from the start, km */
  km: number;
  /** Elevation, metres */
  ele: number;
}

export interface RouteProfile extends Required<SenderoFigures> {
  points: ProfilePoint[];
  minEle: number;
  maxEle: number;
}

interface TrackPoint {
  lat: number;
  lon: number;
  ele: number;
}

const EARTH_RADIUS_KM = 6371;
/** Ignore elevation wiggles below this (GPS/DEM noise inflates ascent otherwise) */
const ELEVATION_THRESHOLD_M = 3;
/** Points kept for the chart */
const PROFILE_SAMPLES = 200;

export function parseTrackPoints(gpx: string): TrackPoint[] {
  const points: TrackPoint[] = [];
  const re = /<trkpt\b([^>]*)>([\s\S]*?)<\/trkpt>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(gpx)) !== null) {
    const attrs = match[1];
    const lat = Number(/lat="([-\d.]+)"/.exec(attrs)?.[1]);
    const lon = Number(/lon="([-\d.]+)"/.exec(attrs)?.[1]);
    const ele = Number(/<ele>([-\d.]+)<\/ele>/.exec(match[2])?.[1]);
    if (Number.isFinite(lat) && Number.isFinite(lon) && Number.isFinite(ele)) {
      points.push({ lat, lon, ele });
    }
  }
  return points;
}

function haversineKm(a: TrackPoint, b: TrackPoint): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Returns null when the file has fewer than two usable points. */
export function buildRouteProfile(gpx: string): RouteProfile | null {
  const track = parseTrackPoints(gpx);
  if (track.length < 2) return null;

  const full: ProfilePoint[] = [{ km: 0, ele: track[0].ele }];
  let km = 0;
  let ascent = 0;
  let descent = 0;
  // Hysteresis: count a climb/descent only once it exceeds the threshold
  let anchor = track[0].ele;

  for (let i = 1; i < track.length; i++) {
    km += haversineKm(track[i - 1], track[i]);
    full.push({ km, ele: track[i].ele });
    const diff = track[i].ele - anchor;
    if (diff >= ELEVATION_THRESHOLD_M) {
      ascent += diff;
      anchor = track[i].ele;
    } else if (diff <= -ELEVATION_THRESHOLD_M) {
      descent -= diff;
      anchor = track[i].ele;
    }
  }

  const step = Math.max(1, Math.floor(full.length / PROFILE_SAMPLES));
  const points = full.filter((_, i) => i % step === 0);
  if (points[points.length - 1] !== full[full.length - 1]) points.push(full[full.length - 1]);

  const elevations = full.map((p) => p.ele);
  return {
    points: points.map((p) => ({ km: round(p.km, 2), ele: Math.round(p.ele) })),
    distanceKm: round(km, 1),
    ascentM: Math.round(ascent),
    descentM: Math.round(descent),
    minEle: Math.round(Math.min(...elevations)),
    maxEle: Math.round(Math.max(...elevations)),
  };
}

function round(value: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

/** Overrides win, then the GPX, then the card figures. */
export function resolveFigures(
  card: SenderoFigures,
  profile: RouteProfile | null,
  overrides: SenderoFigures = {}
): SenderoFigures {
  return {
    distanceKm: overrides.distanceKm ?? profile?.distanceKm ?? card.distanceKm,
    ascentM: overrides.ascentM ?? profile?.ascentM ?? card.ascentM,
    descentM: overrides.descentM ?? profile?.descentM ?? card.descentM,
  };
}
