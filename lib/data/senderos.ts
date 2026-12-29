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
  /** Edge the 2:1 crop keeps; default: centre */
  focus?: 'top' | 'bottom';
}

export interface SenderoFigures {
  distanceKm?: number;
  ascentM?: number;
  descentM?: number;
}

/** A named place on the route, put on the map line by its distance from the start */
export interface SenderoPlace {
  /** Proper name, the same in every language */
  name: string;
  /** GPX km */
  km: number;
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
  /** 'light' for photos that are dark already: less shading over the card photo */
  cardShade?: 'light';
  /** Facts strip figures, used until a GPX exists */
  figures: SenderoFigures;
  /** Explicit values that win over the GPX */
  overrides?: SenderoFigures;
  difficulty: SenderoDifficulty;
  /** Carousel photos for the detail block, `/images/senderos/<key>/01.webp` ... */
  images: SenderoImage[];
  /** Municipality and department, shown in the corner of the map */
  region?: string;
  /**
   * Places the ride passes, most important first (phones show only two).
   * Positions checked against GeoNames or by Julian; leave a place out rather than guess it.
   */
  places?: SenderoPlace[];
  /** Named together with the finish ("Ziel · Salento"), or with both on a loop */
  finishPlace?: string;
  /** GPX km of the finish, only when it isn't the end of the track */
  finishKm?: number;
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

/** Carousel photos `01` to `count` of a sendero, each with its alt text key and, where needed, its crop */
function photos(key: string, count: number, focus: Record<string, SenderoImage['focus']> = {}): SenderoImage[] {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { src: `/images/senderos/${key}/${n}.webp`, altKey: n, focus: focus[n] };
  });
}

/** Itinerary order: the grid and the blocks both follow it. */
export const senderos: Sendero[] = [
  {
    key: 'tigre',
    anchor: 'sendero-tigre',
    // The palm avenue (also the Tigre carousel's 02, so it is left out there)
    cardImage: '/images/senderos/tigre/02.webp',
    cardFocus: '30% center',
    figures: { distanceKm: 24.9, ascentM: 160 },
    overrides: { distanceKm: 24.9, ascentM: 160, descentM: 160 },
    difficulty: 'easy',
    images: [
      { src: '/images/senderos/tigre/01.webp', altKey: '01' },
      { src: '/images/senderos/tigre/03.webp', altKey: '03' },
      { src: '/images/senderos/tigre/04.webp', altKey: '04', focus: 'top' },
      { src: '/images/senderos/tigre/05.webp', altKey: '05' },
      { src: '/images/senderos/tigre/06.webp', altKey: '06' },
      { src: '/images/senderos/tigre/07.webp', altKey: '07', focus: 'bottom' },
      { src: '/images/senderos/tigre/08.webp', altKey: '08', focus: 'top' },
      { src: '/images/senderos/tigre/09.webp', altKey: '09', focus: 'top' },
      { src: '/images/senderos/tigre/10.webp', altKey: '10' },
      { src: '/images/senderos/tigre/11.webp', altKey: '11' },
      { src: '/images/senderos/tigre/12.webp', altKey: '12' },
      { src: '/images/senderos/tigre/13.webp', altKey: '13' },
      { src: '/images/senderos/tigre/14.webp', altKey: '14' },
      { src: '/images/senderos/tigre/15.webp', altKey: '15' },
    ],
    region: 'Pereira, Risaralda',
    places: [
      { name: 'Damasco', km: 15.3 },
      { name: 'Quebrada El Tigre', km: 0.8 },
    ],
    finishPlace: 'Finca Ganday',
    hasBlock: true,
  },
  {
    key: 'cacao',
    anchor: 'sendero-cacao',
    cardImage: '/tours/sendero_cacao.webp',
    cardFocus: '30% center',
    figures: { distanceKm: 11.7, ascentM: 130 },
    overrides: { distanceKm: 11.7, ascentM: 130, descentM: 150 },
    difficulty: 'moderate',
    images: [...photos('cacao', 12, { '01': 'bottom', '02': 'bottom', '04': 'bottom', '07': 'top', '08': 'top', '10': 'bottom' }), { src: '/tours/sendero_cacao.webp' }],
    region: 'Pereira, Risaralda',
    places: [
      { name: 'La Selva', km: 2.0 },
      { name: 'El Retiro', km: 6.5 },
    ],
    finishPlace: 'Finca El Turpial',
    hasBlock: true,
  },
  {
    key: 'agua',
    anchor: 'sendero-agua',
    cardImage: '/tours/sendero_agua.webp',
    cardFocus: '18% center',
    figures: { distanceKm: 28.5, ascentM: 800 },
    overrides: { distanceKm: 28.5, ascentM: 800, descentM: 680 },
    difficulty: 'moderate',
    images: [...photos('agua', 10, { '09': 'bottom' }), { src: '/tours/sendero_agua.webp', focus: 'bottom' }],
    region: 'Pereira, Risaralda',
    places: [
      { name: 'La Bella', km: 6.1 },
      { name: 'La Suiza', km: 20.6 },
    ],
    finishPlace: 'La Florida',
    hasBlock: true,
  },
  {
    key: 'cafe',
    anchor: 'sendero-cafe',
    cardImage: '/tours/sendero_cafe.webp',
    cardFocus: '25% 35%',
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
    figures: { distanceKm: 42.7, ascentM: 1030 },
    overrides: { distanceKm: 42.7, ascentM: 1030, descentM: 2170 },
    difficulty: 'hard',
    images: [...photos('volcan', 11, { '03': 'bottom', '04': 'bottom', '06': 'bottom', '07': 'bottom', '08': 'bottom', '10': 'top' }), { src: '/tours/sendero_volcan.webp' }],
    region: 'Salento, Quindío',
    // The highest point of the ride, passed twice (again at km 23.1)
    places: [{ name: 'Alto de La Línea', km: 2.71 }],
    finishPlace: 'Salento',
    hasBlock: true,
  },
  {
    key: 'oro',
    anchor: 'sendero-oro',
    // Photos swapped with Luminoso (Julian, round 7)
    cardImage: '/tours/sendero_luminoso.webp',
    cardFocus: '25% center',
    figures: { distanceKm: 31.8, ascentM: 660 },
    overrides: { distanceKm: 31.8, ascentM: 660, descentM: 660 },
    difficulty: 'moderate',
    images: [...photos('oro', 9, { '01': 'bottom', '05': 'bottom', '06': 'bottom' }), { src: '/tours/sendero_luminoso.webp', focus: 'top' }],
    region: 'Pereira, Risaralda',
    places: [
      { name: 'Arabia', km: 21.1 },
      { name: 'Altagracia', km: 6.3 },
      { name: 'Betulia', km: 27.2 },
      { name: 'Yarumal', km: 15.0 },
    ],
    hasBlock: true,
  },
  {
    key: 'guadua',
    anchor: 'sendero-guadua',
    cardImage: '/tours/sendero_guadua.webp',
    cardFocus: '82% center',
    figures: { distanceKm: 20.6, ascentM: 220 },
    overrides: { distanceKm: 20.6, ascentM: 220, descentM: 220 },
    difficulty: 'easy',
    images: [...photos('guadua', 9, { '01': 'bottom', '02': 'bottom', '04': 'bottom' }), { src: '/tours/sendero_guadua.webp' }],
    region: 'Pereira, Risaralda',
    places: [
      { name: 'Betulia', km: 4.8 },
      { name: 'La Selva', km: 13.2 },
      { name: 'Cestillal', km: 3.6 },
    ],
    finishPlace: 'Balneario Sucre',
    // The GPX goes on to the north and back to the house
    finishKm: 7.1,
    hasBlock: true,
  },
  {
    key: 'luminoso',
    anchor: 'sendero-luminoso',
    cardImage: '/images/senderos/luminoso/01.webp',
    cardFocus: '42% center',
    cardShade: 'light',
    figures: { distanceKm: 13.3, ascentM: 160 },
    overrides: { distanceKm: 13.3, ascentM: 160, descentM: 160 },
    difficulty: 'easy',
    images: photos('luminoso', 1, { '01': 'bottom' }),
    tone: 'dusk',
    region: 'Pereira, Risaralda',
    places: [
      { name: 'Betulia', km: 8.5 },
      { name: 'Cestillal', km: 9.8 },
    ],
    hasBlock: true,
  },
];

/** Hash a grid card links to */
export function cardHref(sendero: Sendero): string {
  return `#${sendero.cardTarget ?? sendero.anchor}`;
}
