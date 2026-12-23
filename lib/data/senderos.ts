/**
 * Senderos: the one source for the home page card grid and the detail blocks
 * below it, so names, photos and route figures never disagree between the two.
 *
 * Text lives in messages/*.json: card name/one-liner under `tourGrid.cards.<key>`,
 * the detail copy under `senderos.blocks.<key>`. Adding a sendero means one entry
 * here plus those messages (a unit test checks they match).
 *
 * Figures are the current card figures. Once a definitive komoot export sits at
 * `data/routes/<slug>.gpx`, distance/ascent/descent come from it instead (see
 * lib/senderos/gpx.ts) and the elevation profile appears. The figures below then
 * only act as overrides if set explicitly via `overrides`.
 *
 * Overrides hold komoot's own figures where they differ from the plain GPX
 * calculation (komoot uses its terrain model): guests see the same numbers here
 * as in the komoot link.
 */

export type SenderoDifficulty = 'easy' | 'moderate' | 'hard';

export interface SenderoImage {
  src: string;
  /** Key under `senderos.blocks.<key>.images` in messages; falls back to the name */
  altKey?: string;
}

export interface SenderoFigures {
  distanceKm?: number;
  ascentM?: number;
  descentM?: number;
}

export interface Sendero {
  /** Messages key and the `path-<key>.svg` route drawing */
  key: string;
  /** URL hash of the detail block: `#sendero-<key>` */
  anchor: string;
  /** Card photo in the grid */
  cardImage: string;
  /** Card photo focus point (CSS background-position) */
  cardFocus?: string;
  /** Facts strip figures, used until a GPX exists */
  figures: SenderoFigures;
  /** Explicit values that win over the GPX */
  overrides?: SenderoFigures;
  difficulty: SenderoDifficulty;
  /** Carousel photos for the detail block, `/images/senderos/<key>/01.webp` ... */
  images: SenderoImage[];
  /** Darker placeholder for night rides */
  tone?: 'day' | 'dusk';
  /**
   * Where the card leads. Default: its own detail block. The Café card has no ride
   * and points to the Casa Tacay rest day instead.
   */
  cardTarget?: string;
  /** false = card only, no detail block (Café) */
  hasBlock: boolean;
}

/** Hash of the Casa Tacay rest day block (Sendero del Café) */
export const CASA_TACAY_REST_DAY_ANCHOR = 'casa-tacay-ruhetag';

/** Hash of the whole section, used by the header nav */
export const SENDEROS_ANCHOR = 'senderos';

/** Route drawing shared by the card hover and the detail block */
export function trailPathSrc(key: string): string {
  return `/svg/trails/elements/path-${key}.svg`;
}

/** Itinerary order: the grid and the blocks both follow it. */
export const senderos: Sendero[] = [
  {
    key: 'tigre',
    anchor: 'sendero-tigre',
    // The palm avenue (also the Tigre carousel's 02, so it is left out there)
    cardImage: '/images/senderos/tigre/02.webp',
    cardFocus: '30% center',
    figures: { distanceKm: 20, ascentM: 320 },
    overrides: { ascentM: 160, descentM: 160 },
    difficulty: 'easy',
    images: [
      { src: '/images/senderos/tigre/01.webp', altKey: '01' },
      { src: '/images/senderos/tigre/03.webp', altKey: '03' },
      { src: '/images/senderos/tigre/04.webp', altKey: '04' },
      { src: '/images/senderos/tigre/05.webp', altKey: '05' },
      { src: '/images/senderos/tigre/06.webp', altKey: '06' },
      { src: '/images/senderos/tigre/07.webp', altKey: '07' },
      { src: '/images/senderos/tigre/08.webp', altKey: '08' },
      { src: '/images/senderos/tigre/09.webp', altKey: '09' },
      { src: '/images/senderos/tigre/10.webp', altKey: '10' },
      { src: '/images/senderos/tigre/11.webp', altKey: '11' },
      { src: '/images/senderos/tigre/12.webp', altKey: '12' },
      { src: '/images/senderos/tigre/13.webp', altKey: '13' },
      { src: '/images/senderos/tigre/14.webp', altKey: '14' },
      { src: '/images/senderos/tigre/15.webp', altKey: '15' },
    ],
    hasBlock: true,
  },
  {
    key: 'cacao',
    anchor: 'sendero-cacao',
    cardImage: '/tours/sendero_cacao.webp',
    cardFocus: '30% center',
    figures: { distanceKm: 37, ascentM: 450 },
    overrides: { distanceKm: 11.8, ascentM: 130, descentM: 150 },
    difficulty: 'moderate',
    images: [{ src: '/tours/sendero_cacao.webp' }],
    hasBlock: true,
  },
  {
    key: 'agua',
    anchor: 'sendero-agua',
    cardImage: '/tours/sendero_agua.webp',
    cardFocus: '40% center',
    figures: { distanceKm: 30, ascentM: 640 },
    difficulty: 'moderate',
    images: [{ src: '/tours/sendero_agua.webp' }],
    hasBlock: true,
  },
  {
    key: 'cafe',
    anchor: 'sendero-cafe',
    cardImage: '/tours/sendero_cafe.webp',
    cardFocus: '15% 35%',
    figures: { distanceKm: 27, ascentM: 520 },
    difficulty: 'moderate',
    images: [],
    cardTarget: CASA_TACAY_REST_DAY_ANCHOR,
    hasBlock: false,
  },
  {
    key: 'volcan',
    anchor: 'sendero-volcan',
    cardImage: '/tours/sendero_volcan.webp',
    cardFocus: '65% center',
    figures: { distanceKm: 45, ascentM: 1200 },
    difficulty: 'hard',
    images: [{ src: '/tours/sendero_volcan.webp' }],
    hasBlock: true,
  },
  {
    key: 'oro',
    anchor: 'sendero-oro',
    // Photos swapped with Luminoso (Julian, round 7)
    cardImage: '/tours/sendero_luminoso.webp',
    cardFocus: '60% center',
    figures: { distanceKm: 38, ascentM: 580 },
    difficulty: 'moderate',
    images: [{ src: '/tours/sendero_luminoso.webp' }],
    hasBlock: true,
  },
  {
    key: 'guadua',
    anchor: 'sendero-guadua',
    cardImage: '/tours/sendero_guadua.webp',
    cardFocus: '55% center',
    figures: { distanceKm: 20, ascentM: 240 },
    difficulty: 'easy',
    images: [{ src: '/tours/sendero_guadua.webp' }],
    hasBlock: true,
  },
  {
    key: 'luminoso',
    anchor: 'sendero-luminoso',
    cardImage: '/tours/sendero_oro.webp',
    figures: { distanceKm: 32, ascentM: 280 },
    difficulty: 'easy',
    images: [{ src: '/tours/sendero_oro.webp' }],
    tone: 'dusk',
    hasBlock: true,
  },
];

/** Hash a grid card links to */
export function cardHref(sendero: Sendero): string {
  return `#${sendero.cardTarget ?? sendero.anchor}`;
}
