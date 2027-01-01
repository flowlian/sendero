import en from '@/messages/en.json';
import de from '@/messages/de.json';
import es from '@/messages/es.json';
import { accommodations } from '@/lib/data/accommodations';
import {
  senderos,
  blockSenderos,
  cardSenderos,
  cardHref,
  trailPathSrc,
  CASA_TACAY_REST_DAY_ANCHOR,
} from '@/lib/data/senderos';
import { buildRouteMap, buildRouteProfile, kmsAtElevation, parseTrackPoints, pointAtKm, resolveFigures } from '@/lib/senderos/gpx';
import { placeLabels } from '@/lib/senderos/labels';
import { formatKm, formatNumber } from '@/lib/senderos/format';
import fs from 'node:fs';
import path from 'node:path';

const locales = { en, de, es } as const;

function gpx(points: [number, number, number][]): string {
  const trkpts = points
    .map(([lat, lon, ele]) => `<trkpt lat="${lat}" lon="${lon}">\n  <ele>${ele}</ele>\n</trkpt>`)
    .join('\n');
  return `<?xml version="1.0"?><gpx><trk><trkseg>${trkpts}</trkseg></trk></gpx>`;
}

describe('sendero data', () => {
  it('follows the itinerary order of the home grid', () => {
    expect(senderos.map((s) => s.key)).toEqual([
      'tigre', 'cacao', 'agua', 'cafe', 'volcan', 'oro', 'guadua', 'luminoso',
    ]);
  });

  it('leaves Café and Luminoso off the page, as card and as block', () => {
    const shown = ['tigre', 'cacao', 'agua', 'volcan', 'oro', 'guadua'];
    expect(cardSenderos.map((s) => s.key)).toEqual(shown);
    expect(blockSenderos.map((s) => s.key)).toEqual(shown);
  });

  it('never repeats a card photo in the carousel below it', () => {
    for (const s of senderos) {
      expect(s.images.map((i) => i.src)).not.toContain(s.cardImage);
    }
  });

  it('uses the right card photos for Tigre, Oro and Luminoso', () => {
    expect(senderos.find((s) => s.key === 'tigre')?.cardImage).toBe('/images/senderos/tigre/35.webp');
    expect(senderos.find((s) => s.key === 'oro')?.cardImage).toBe('/tours/sendero_luminoso.webp');
    expect(senderos.find((s) => s.key === 'luminoso')?.cardImage).toBe('/images/senderos/luminoso/08.webp');
  });

  it('gives every sendero a colour of its own', () => {
    expect(new Set(senderos.map((s) => s.color)).size).toBe(senderos.length);
    senderos.forEach((s) => expect(s.color).toMatch(/^#[0-9a-f]{6}$/));
  });

  it('has unique anchors', () => {
    const anchors = senderos.map((s) => s.anchor);
    expect(new Set(anchors).size).toBe(anchors.length);
  });

  it('links every card to its own block, and the Café card to the Casa Tacay rest day', () => {
    for (const s of senderos) {
      expect(cardHref(s)).toBe(s.key === 'cafe' ? `#${CASA_TACAY_REST_DAY_ANCHOR}` : `#${s.anchor}`);
    }
    expect(senderos.find((s) => s.key === 'cafe')?.hasBlock).toBe(false);
  });

  it('has a route drawing for every sendero', () => {
    for (const s of senderos) {
      expect(fs.existsSync(path.join(process.cwd(), 'public', trailPathSrc(s.key)))).toBe(true);
    }
  });

  it.each(Object.entries(locales))('has all texts in %s', (_, messages) => {
    const m = messages as typeof en;
    expect(m.header.nav.senderos).toBeTruthy();
    for (const s of senderos) {
      const card = m.tourGrid.cards[s.key as keyof typeof m.tourGrid.cards];
      expect(card.name).toBeTruthy();
      expect(card.description).toBeTruthy();
      expect(m.senderos.difficulty[s.difficulty]).toBeTruthy();
      if (s.hasBlock) {
        const block = m.senderos.blocks[s.key as keyof typeof m.senderos.blocks] as {
          ride: string;
          experience: string;
          images?: Record<string, string>;
        };
        expect(block.ride).toBeTruthy();
        expect(block.experience).toBeTruthy();
        for (const img of s.images) {
          if (img.altKey) expect(block.images?.[img.altKey]).toBeTruthy();
        }
      }
    }
    // No blocks without data
    expect(Object.keys(m.senderos.blocks).sort()).toEqual(
      senderos.filter((s) => s.hasBlock).map((s) => s.key).sort()
    );
  });

  it.each(Object.entries(locales))('uses only spaced en dashes in the detail copy in %s', (_, messages) => {
    const blocks = (messages as typeof en).senderos.blocks;
    for (const block of Object.values(blocks)) {
      expect(block.ride + block.experience).not.toMatch(/—| - |\S–|–\S/);
    }
  });

  it.each(Object.entries(locales))('wraps all detail copy in paragraphs in %s', (_, messages) => {
    for (const block of Object.values((messages as typeof en).senderos.blocks)) {
      for (const text of [block.ride, block.experience]) expect(text).toMatch(/^(<p>((?!<\/?p>).)+<\/p>)+$/);
    }
  });

  it.each(Object.entries(locales))('marks the same number of keywords in %s as in English', (_, messages) => {
    const blocks = (messages as typeof en).senderos.blocks;
    for (const key of Object.keys(en.senderos.blocks) as (keyof typeof en.senderos.blocks)[]) {
      for (const field of ['ride', 'experience'] as const) {
        const count = (text: string, tag: string) => text.split(tag).length - 1;
        expect(count(blocks[key][field], '<b>')).toBe(count(en.senderos.blocks[key][field], '<b>'));
        expect(count(blocks[key][field], '<b>')).toBeGreaterThan(0);
        expect(count(blocks[key][field], '</b>')).toBe(count(blocks[key][field], '<b>'));
      }
    }
  });

  it.each(Object.entries(locales))('keeps Ride and Erlebnis about the same length in %s', (_, messages) => {
    for (const block of Object.values((messages as typeof en).senderos.blocks)) {
      const [ride, experience] = [block.ride, block.experience].map((text) => text.replace(/<[^>]+>/g, '').length);
      expect(Math.min(ride, experience) / Math.max(ride, experience)).toBeGreaterThan(0.8);
    }
  });

  it.each(Object.entries(locales))('names no house in the ride copy in %s: groups stay in one of two', (_, messages) => {
    expect(JSON.stringify((messages as typeof en).senderos.blocks)).not.toMatch(/Casa Tacay|Hacienda Caporal/);
  });

  it('uses three difficulty levels', () => {
    expect(Object.keys(de.senderos.difficulty)).toEqual(['easy', 'moderate', 'hard']);
    expect(de.senderos.difficulty).toEqual({ easy: 'Einfach', moderate: 'Mäßig', hard: 'Schwer' });
  });

  it('has every carousel photo on disk', () => {
    for (const s of senderos) {
      for (const img of s.images) {
        expect(fs.existsSync(path.join(process.cwd(), 'public', img.src))).toBe(true);
      }
    }
  });

  it('shows eight photos per sendero, unless it has its own number', () => {
    const own: Record<string, number> = { tigre: 16, cacao: 17, agua: 18, volcan: 16, oro: 11, guadua: 12, luminoso: 4 };
    for (const s of senderos.filter((x) => x.hasBlock)) {
      const count = own[s.key] ?? 8;
      expect(s.images).toHaveLength(count);
      expect(new Set(s.images.map((i) => i.src)).size).toBe(count);
    }
  });

  it('has a route for every ride, matching the fallback figures', () => {
    for (const s of senderos.filter((x) => x.hasBlock)) {
      const text = fs.readFileSync(path.join(process.cwd(), 'data', 'routes', `${s.key}.gpx`), 'utf8');
      const shown = resolveFigures(s.figures, buildRouteProfile(text), s.overrides);
      expect(shown).toMatchObject(s.figures);
      expect(shown.descentM).toBeGreaterThan(0);
      // komoot's distance belongs to this very track
      expect(Math.abs(buildRouteProfile(text)!.distanceKm - s.figures.distanceKm!)).toBeLessThan(0.5);
    }
  });

  it('has every Casa Tacay photo on disk, with alt texts in every language', () => {
    const casa = accommodations.find((a) => a.key === 'casaTacay')!;
    for (const src of [...casa.photos.map((p) => p.src), ...casa.activities.flatMap((a) => a.photos.map((p) => p.src))]) {
      expect(fs.existsSync(path.join(process.cwd(), 'public', src))).toBe(true);
    }
    for (const messages of Object.values(locales)) {
      const alts = (messages as typeof en).accommodation.houses.casaTacay.photoAlts as Record<string, string>;
      for (const { altKey } of [...casa.photos, ...casa.activities.flatMap((a) => a.photos)]) {
        if (altKey) expect(alts[altKey]).toBeTruthy();
      }
    }
  });

  it('capitalises the informal address in German', () => {
    const text = [
      ...Object.values(de.senderos.blocks).map((b) => `${b.ride} ${b.experience}`),
      JSON.stringify(de.accommodation),
    ].join(' ');
    expect(text).not.toMatch(/\b(du|dich|dir|dein|deine|deinen|deinem|deiner|deines)\b/);
  });
});

describe('Hacienda Caporal', () => {
  // Every message is sent to the browser, so a hidden house must not be in there at all
  it.each(Object.entries(locales))('stays out of the messages in %s, placeholders included', (_, messages) => {
    expect(JSON.stringify(messages)).not.toMatch(/Caporal|\[Platzhalter\]|\[Placeholder\]|\[Por completar\]/);
  });
});

describe('Casa Tacay copy', () => {
  it.each(Object.entries(locales))('is complete in %s and names who leads the activities', (_, messages) => {
    const c = (messages as typeof en).accommodation.houses.casaTacay;
    for (const key of ['yoga', 'tasting', 'painting', 'birds'] as const) {
      expect(c.activities[key].title).toBeTruthy();
      // Two sentences each, with the person who leads it
      expect(c.activities[key].text).toMatch(/^([^.!?]+[.!?]\s?){2}$/);
      expect(c.activities[key].text).toMatch(key === 'yoga' || key === 'tasting' ? /Ana María/ : /Alex/);
    }
    expect(c.paragraphs).toHaveLength(4);
    expect(c.activitiesHeading).toBeTruthy();
    expect(c.photoAlt).toBeTruthy();
    const text = JSON.stringify(c);
    expect(text).not.toMatch(/Pierre|Patricio/);
    expect(text).not.toMatch(/—| - /);
  });
});

describe('GPX profile', () => {
  // ~1.11 km per 0.01° latitude
  const route = gpx([
    [4.8, -75.7, 1200],
    [4.81, -75.7, 1250],
    [4.82, -75.7, 1251], // below the noise threshold
    [4.83, -75.7, 1220],
    [4.84, -75.7, 1200],
  ]);

  it('parses track points', () => {
    expect(parseTrackPoints(route)).toHaveLength(5);
  });

  it('computes distance, ascent, descent and range', () => {
    const profile = buildRouteProfile(route)!;
    expect(profile.distanceKm).toBeCloseTo(4.4, 1);
    expect(profile.ascentM).toBe(50);
    expect(profile.descentM).toBe(50); // the 1 m bump at 1251 is noise
    expect(profile.minEle).toBe(1200);
    expect(profile.maxEle).toBe(1251);
    expect(profile.points[0]).toEqual({ km: 0, ele: 1200 });
    expect(profile.points[profile.points.length - 1].km).toBeCloseTo(4.45, 1);
  });

  it('returns null for files without a usable track', () => {
    expect(buildRouteProfile('<gpx></gpx>')).toBeNull();
  });

  it('prefers overrides, then the GPX, then the card figures', () => {
    const card = { distanceKm: 20, ascentM: 320 };
    expect(resolveFigures(card, null)).toEqual({ distanceKm: 20, ascentM: 320, descentM: undefined });
    const profile = buildRouteProfile(route)!;
    expect(resolveFigures(card, profile)).toMatchObject({ distanceKm: 4.4, ascentM: 50, descentM: 50 });
    expect(resolveFigures(card, profile, { distanceKm: 22.2 }).distanceKm).toBe(22.2);
  });
});

describe('GPX route map', () => {
  it('fits the line into the viewBox, north up, with km along the way', () => {
    // A small L: north, then east
    const map = buildRouteMap(gpx([
      [4.8, -75.8, 1200],
      [4.81, -75.8, 1210],
      [4.81, -75.79, 1220],
    ]))!;
    expect(Math.max(map.width, map.height)).toBeCloseTo(240, 0);
    for (const p of map.points) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(map.width + 0.1);
      expect(p.y).toBeLessThanOrEqual(map.height + 0.1);
    }
    // North is up: the start (south) sits at the bottom
    expect(map.points[0].y).toBeCloseTo(map.height, 0);
    expect(map.points[1].y).toBeCloseTo(0, 0);
    const kms = map.points.map((p) => p.km);
    expect(kms).toEqual([...kms].sort((a, b) => a - b));
    expect(kms[kms.length - 1]).toBeCloseTo(2.2, 1);
  });

  it('closes the Tigre loop where it began, on the same km scale as its profile', () => {
    const text = fs.readFileSync(path.join(process.cwd(), 'data', 'routes', 'tigre.gpx'), 'utf8');
    const map = buildRouteMap(text)!;
    const profile = buildRouteProfile(text)!;
    const first = map.points[0];
    const last = map.points[map.points.length - 1];
    expect(Math.hypot(first.x - last.x, first.y - last.y)).toBeLessThan(1);
    expect(last.km).toBeCloseTo(profile.points[profile.points.length - 1].km, 1);
  });

  it('interpolates a position at any km', () => {
    const line = [
      { km: 0, x: 0, y: 0 },
      { km: 1, x: 10, y: 20 },
    ];
    expect(pointAtKm(line, 0.5, (p) => [p.x, p.y])).toEqual([5, 10]);
    expect(pointAtKm(line, -1, (p) => [p.x, p.y])).toEqual([0, 0]);
    expect(pointAtKm(line, 9, (p) => [p.x, p.y])).toEqual([10, 20]);
  });
});

describe('heights along the route', () => {
  const points = [{ km: 0, ele: 1000 }, { km: 5, ele: 1100 }, { km: 10, ele: 1000 }];

  it('finds every spot at a height', () => {
    expect(kmsAtElevation(points, 1050)).toEqual([2.5, 7.5]);
    expect(kmsAtElevation(points, 1100)).toEqual([5]);
  });

  it('is empty for a height the route never reaches', () => {
    expect(kmsAtElevation(points, 1200)).toEqual([]);
  });

  it('counts a wobble around the height once', () => {
    const wobble = [{ km: 0, ele: 1000 }, { km: 5, ele: 1051 }, { km: 5.05, ele: 1049 }, { km: 5.1, ele: 1051 }, { km: 10, ele: 1100 }];
    expect(kmsAtElevation(wobble, 1050)).toHaveLength(1);
  });
});

describe('map labels', () => {
  it('names Casa Tacay at the start of the rides that leave from the house', () => {
    expect(senderos.filter((s) => s.startPlace).map((s) => [s.key, s.startPlace])).toEqual(
      ['cacao', 'oro', 'guadua', 'luminoso'].map((key) => [key, 'Casa Tacay'])
    );
  });

  it('ends on the route', () => {
    const load = (key: string) =>
      buildRouteProfile(fs.readFileSync(path.join(process.cwd(), 'data', 'routes', `${key}.gpx`), 'utf8'))!;
    for (const s of senderos.filter((x) => x.finishKm)) {
      expect(s.finishKm).toBeGreaterThan(0);
      expect(s.finishKm).toBeLessThan(load(s.key).distanceKm);
    }
  });

  it('keeps labels inside the map and apart from each other', () => {
    const bounds = { x0: 0, y0: 0, x1: 300, y1: 200 };
    const [a, b] = placeLabels([{ text: 'Betulia', x: 295, y: 100 }, { text: 'Cestillal', x: 285, y: 104 }], [], bounds);
    for (const l of [a, b]) {
      expect(l.textX).toBeGreaterThanOrEqual(0);
      expect(l.textX).toBeLessThanOrEqual(300);
    }
    expect(Math.abs(a.middle - b.middle)).toBeGreaterThanOrEqual(16);
  });

  it.each(Object.entries(locales))('has the map texts in %s', (_, messages) => {
    const m = (messages as typeof en).senderos;
    for (const text of [m.swipeHint, ...Object.values(m.map)]) expect(text).toBeTruthy();
  });
});

describe('figure formatting', () => {
  it('groups thousands like the card copy in every language', () => {
    expect(formatNumber(1400, 'en')).toBe('1,400');
    expect(formatNumber(1400, 'de')).toBe('1.400');
    expect(formatNumber(1400, 'es')).toBe('1.400');
  });

  it('shows up to one decimal for distances', () => {
    expect(formatKm(20, 'de')).toBe('20');
    expect(formatKm(22.24, 'de')).toBe('22,2');
    expect(formatKm(22.24, 'en')).toBe('22.2');
  });
});
