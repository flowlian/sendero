import en from '@/messages/en.json';
import de from '@/messages/de.json';
import es from '@/messages/es.json';
import {
  senderos,
  cardHref,
  trailPathSrc,
  CASA_TACAY_REST_DAY_ANCHOR,
} from '@/lib/data/senderos';
import { buildRouteProfile, parseTrackPoints, resolveFigures } from '@/lib/senderos/gpx';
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

  it.each(Object.entries(locales))('writes the detail copy in %s without dashes', (_, messages) => {
    const blocks = (messages as typeof en).senderos.blocks;
    for (const block of Object.values(blocks)) {
      expect(block.ride + block.experience).not.toMatch(/[–—]| - /);
    }
  });

  it.each(Object.entries(locales))('keeps the experience no longer than the ride (+10%) in %s', (_, messages) => {
    for (const s of senderos.filter((x) => x.hasBlock)) {
      const block = (messages as typeof en).senderos.blocks[s.key as keyof typeof en.senderos.blocks];
      expect(block.experience.length).toBeLessThanOrEqual(Math.ceil(block.ride.length * 1.1));
    }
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

  it('capitalises the informal address in German', () => {
    const text = [
      ...Object.values(de.senderos.blocks).map((b) => `${b.ride} ${b.experience}`),
      JSON.stringify(de.casaTacay),
    ].join(' ');
    expect(text).not.toMatch(/\b(du|dich|dir|dein|deine|deinen|deinem|deiner|deines)\b/);
  });
});

describe('Casa Tacay copy', () => {
  it.each(Object.entries(locales))('is complete in %s, names no hosts and has no dashes', (_, messages) => {
    const c = (messages as typeof en).casaTacay;
    for (const key of ['yoga', 'tasting', 'painting', 'birds'] as const) {
      expect(c.activities[key].title).toBeTruthy();
      // One sentence each: the tiles carry no title
      expect(c.activities[key].text).toMatch(/^[^.!?]+[.!?]$/);
    }
    expect(c.intro).toBeTruthy();
    expect(c.unwind).toBeTruthy();
    const text = JSON.stringify(c);
    expect(text).not.toMatch(/Pierre|Ana\b|Patricio/);
    expect(text).not.toMatch(/[–—]| - /);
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
