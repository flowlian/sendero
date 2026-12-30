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

export interface MapPoint {
  /** Distance from the start, km (same scale as the profile) */
  km: number;
  x: number;
  y: number;
}

export interface RouteMap {
  /** viewBox size; the longer side is MAP_SIZE */
  width: number;
  height: number;
  /** Real distance of one viewBox unit */
  kmPerUnit: number;
  points: MapPoint[];
}

/** Longer side of the map viewBox, in user units (about the drawn size in px) */
const MAP_SIZE = 240;
/** Points kept for the map line */
const MAP_SAMPLES = 400;

/**
 * GPX → route line for the map cell, north up. Equirectangular projection with
 * the longitude scaled by cos(latitude), which is exact enough for a ride of a
 * few kilometres. Each point keeps its km so the profile cursor can find it.
 */
export function buildRouteMap(gpx: string): RouteMap | null {
  const track = parseTrackPoints(gpx);
  if (track.length < 2) return null;

  const lat0 = (track.reduce((sum, p) => sum + p.lat, 0) / track.length) * (Math.PI / 180);
  const projected = track.map((p) => ({ px: p.lon * Math.cos(lat0), py: -p.lat }));
  const xs = projected.map((p) => p.px);
  const ys = projected.map((p) => p.py);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX || 1e-9;
  const spanY = Math.max(...ys) - minY || 1e-9;
  const scale = MAP_SIZE / Math.max(spanX, spanY);

  let km = 0;
  const full: MapPoint[] = track.map((p, i) => {
    if (i > 0) km += haversineKm(track[i - 1], p);
    return { km, x: (projected[i].px - minX) * scale, y: (projected[i].py - minY) * scale };
  });

  const step = Math.max(1, Math.floor(full.length / MAP_SAMPLES));
  const points = full.filter((_, i) => i % step === 0);
  if (points[points.length - 1] !== full[full.length - 1]) points.push(full[full.length - 1]);

  return {
    width: round(spanX * scale, 1),
    height: round(spanY * scale, 1),
    // One projected unit is a degree of latitude
    kmPerUnit: (EARTH_RADIUS_KM * Math.PI) / 180 / scale,
    points: points.map((p) => ({ km: round(p.km, 3), x: round(p.x, 1), y: round(p.y, 1) })),
  };
}

/** Position on a km-ordered line at `km`, interpolated between its neighbours */
export function pointAtKm<T extends { km: number }>(points: T[], km: number, pick: (p: T) => number[]): number[] {
  if (points.length === 0) return [];
  if (km <= points[0].km) return pick(points[0]);
  const last = points[points.length - 1];
  if (km >= last.km) return pick(last);
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].km <= km) lo = mid;
    else hi = mid;
  }
  const a = points[lo];
  const b = points[hi];
  const t = b.km === a.km ? 0 : (km - a.km) / (b.km - a.km);
  const va = pick(a);
  const vb = pick(b);
  return va.map((v, i) => v + (vb[i] - v) * t);
}

/** Crossings closer together than this share of the route count as one */
const CROSSING_GAP = 0.02;

/** Every km at which the route passes the height `ele`; empty if it never does */
export function kmsAtElevation(points: ProfilePoint[], ele: number): number[] {
  if (points.length === 0) return [];
  const minGap = (points[points.length - 1].km - points[0].km) * CROSSING_GAP;
  const kms: number[] = [];
  const add = (km: number) => {
    if (kms.length === 0 || km - kms[kms.length - 1] >= minGap) kms.push(km);
  };
  points.forEach((p, i) => {
    if (p.ele === ele) return add(p.km);
    const next = points[i + 1];
    if (next && (p.ele - ele) * (next.ele - ele) < 0) {
      add(p.km + ((ele - p.ele) / (next.ele - p.ele)) * (next.km - p.km));
    }
  });
  return kms;
}

/** Start and finish closer than this are one spot on the map */
const LOOP_GAP_KM = 0.15;

/** Does the route end where it began? */
export function isLoop(map: RouteMap): boolean {
  const first = map.points[0];
  const last = map.points[map.points.length - 1];
  return Math.hypot(first.x - last.x, first.y - last.y) * map.kmPerUnit < LOOP_GAP_KM;
}
