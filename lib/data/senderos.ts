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

import { colors, landscape } from '@/lib/design-tokens/colors';

export type SenderoDifficulty = 'easy' | 'moderate' | 'hard';

export interface SenderoImage {
  src: string;
  /** Key under `senderos.blocks.<key>.images` in messages; falls back to the name */
  altKey?: string;
  /** Part the 2:1 crop keeps: an edge or a height in %; default: centre */
  focus?: 'top' | 'bottom' | `${number}%`;
  /** Part the 4:5 phone crop keeps, from left (0%) to right (100%); default: centre */
  focusX?: `${number}%`;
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
  /** Its own colour: name, route line, profile and icons in the detail block */
  color: string;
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
  /** Carousel photos for the detail block, in the order the copy tells the day; never the card photo */
  images: SenderoImage[];
  /** Named together with the start ("Start · Casa Tacay"), or with both on a loop */
  startPlace?: string;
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
  /** Kept here but not shown on the page or to search engines (Café, Luminoso) */
  hidden?: boolean;
}

/** Hash of the Casa Tacay rest day block (Sendero del Café) */
export const CASA_TACAY_REST_DAY_ANCHOR = 'casa-tacay-ruhetag';

/** Hash of the whole section, used by the header nav */
export const SENDEROS_ANCHOR = 'senderos';

/** Route drawing shared by the card hover and the detail block */
export function trailPathSrc(key: string): string {
  return `/svg/trails/elements/path-${key}.svg`;
}

/** Shorthand for a carousel photo `/images/senderos/<key>/<n>.webp` with its alt text key */
function photo(key: string, n: string, crop: Pick<SenderoImage, 'focus' | 'focusX'> = {}): SenderoImage {
  return { src: `/images/senderos/${key}/${n}.webp`, altKey: n, ...crop };
}

/** Itinerary order: the grid and the blocks both follow it. */
export const senderos: Sendero[] = [
  {
    key: 'tigre',
    anchor: 'sendero-tigre',
    color: landscape.naranjo.lava,
    // The palm avenue, cropped so that the rider stays clear of the title
    cardImage: '/images/senderos/tigre/35.webp',
    cardFocus: '35% center',
    figures: { distanceKm: 24.9, ascentM: 160 },
    overrides: { distanceKm: 24.9, ascentM: 160, descentM: 160 },
    difficulty: 'easy',
    images: [
      // The ride: monstera jungle, barrier and palms
      photo('tigre', '27', { focus: '10%', focusX: '95%' }),
      photo('tigre', '28', { focus: '60%', focusX: '27%' }),
      photo('tigre', '17', { focus: '36%', focusX: '20%' }),
      photo('tigre', '30', { focus: '80%', focusX: '32%' }),
      photo('tigre', '21'),
      photo('tigre', '18', { focusX: '65%' }),
      // Pollinating the guanábana by hand
      photo('tigre', '33', { focusX: '15%' }),
      // The card's photo, uncropped
      photo('tigre', '36', { focus: '45%', focusX: '30%' }),
      photo('tigre', '39', { focus: '85%', focusX: '47%' }),
      // The farm: kitchen, sancocho and hammock
      photo('tigre', '40', { focus: '40%', focusX: '50%' }),
      photo('tigre', '41', { focus: '20%', focusX: '100%' }),
      photo('tigre', '25', { focus: '60%' }),
      photo('tigre', '31', { focus: '80%', focusX: '70%' }),
      photo('tigre', '23', { focusX: '80%' }),
      photo('tigre', '38', { focus: '70%', focusX: '60%' }),
      photo('tigre', '32', { focus: '64%' }),
    ],
    hasBlock: true,
  },
  {
    key: 'cacao',
    anchor: 'sendero-cacao',
    color: landscape.cacao.pulpa,
    cardImage: '/tours/sendero_cacao.webp',
    cardFocus: '30% center',
    figures: { distanceKm: 11.7, ascentM: 130 },
    overrides: { distanceKm: 11.7, ascentM: 130, descentM: 150 },
    difficulty: 'moderate',
    images: [
      // The ride
      photo('cacao', '01', { focus: 'bottom' }),
      photo('cacao', '02', { focus: '70%', focusX: '60%' }),
      photo('cacao', '24', { focus: 'top', focusX: '100%' }),
      photo('cacao', '16', { focus: '70%', focusX: '47%' }),
      photo('cacao', '25', { focus: '65%', focusX: '50%' }),
      photo('cacao', '18', { focus: '45%', focusX: '47%' }),
      photo('cacao', '03', { focus: '15%', focusX: '15%' }),
      // Arriving at Finca El Turpial, from the tree to the chocolate
      photo('cacao', '26', { focus: '60%', focusX: '55%' }),
      photo('cacao', '07', { focus: 'top', focusX: '65%' }),
      photo('cacao', '22', { focusX: '5%' }),
      photo('cacao', '20', { focus: '55%', focusX: '26%' }),
      photo('cacao', '09', { focusX: '60%' }),
      photo('cacao', '14', { focus: 'top', focusX: '75%' }),
      photo('cacao', '10', { focus: 'bottom' }),
      photo('cacao', '11', { focusX: '48%' }),
      // A round of rana, the frog-toss game
      photo('cacao', '23', { focus: '60%', focusX: '58%' }),
      // The evening in the copy: stories around the fire
      photo('cacao', '15', { focus: '55%', focusX: '70%' }),
    ],
    startPlace: 'Casa Tacay',
    hasBlock: true,
  },
  {
    key: 'agua',
    anchor: 'sendero-agua',
    color: landscape.azul.niebla,
    cardImage: '/tours/sendero_agua.webp',
    cardFocus: '18% center',
    figures: { distanceKm: 28.5, ascentM: 800 },
    overrides: { distanceKm: 28.5, ascentM: 800, descentM: 680 },
    difficulty: 'moderate',
    images: [
      // The ride, in Julian's order
      photo('agua', '23', { focus: 'bottom' }),
      photo('agua', '21', { focus: '45%', focusX: '70%' }),
      photo('agua', '30', { focus: '55%', focusX: '30%' }),
      photo('agua', '04', { focus: '30%', focusX: '60%' }),
      photo('agua', '28', { focus: '45%', focusX: '14%' }),
      photo('agua', '27', { focus: '75%', focusX: '25%' }),
      photo('agua', '19', { focus: '70%', focusX: '65%' }),
      photo('agua', '31', { focus: '75%', focusX: '5%' }),
      photo('agua', '29', { focus: 'top', focusX: '25%' }),
      photo('agua', '39', { focus: '60%', focusX: '37%' }),
      photo('agua', '32', { focus: '80%', focusX: '62%' }),
      // Fruit and juice, fiambre, a hammock and the house
      photo('agua', '34', { focus: '80%', focusX: '60%' }),
      photo('agua', '40', { focus: '45%', focusX: '57%' }),
      photo('agua', '25', { focus: '90%', focusX: '60%' }),
      photo('agua', '20', { focus: '70%', focusX: '30%' }),
      photo('agua', '36', { focus: '80%', focusX: '65%' }),
      photo('agua', '35', { focus: '70%', focusX: '30%' }),
      // Ends by the river
      photo('agua', '41', { focus: '40%', focusX: '58%' }),
    ],
    hasBlock: true,
  },
  {
    key: 'cafe',
    anchor: 'sendero-cafe',
    color: landscape.cafe.arcilla,
    cardImage: '/tours/sendero_cafe.webp',
    cardFocus: '25% 35%',
    figures: { distanceKm: 27, ascentM: 520 },
    difficulty: 'moderate',
    images: [],
    cardTarget: CASA_TACAY_REST_DAY_ANCHOR,
    hasBlock: false,
    hidden: true,
  },
  {
    key: 'volcan',
    anchor: 'sendero-volcan',
    // The wooded slopes of Cerro Machín and La Carbonera
    color: landscape.verde.bosque,
    cardImage: '/tours/sendero_volcan.webp',
    cardFocus: '65% center',
    figures: { distanceKm: 42.7, ascentM: 1030 },
    overrides: { distanceKm: 42.7, ascentM: 1030, descentM: 2170 },
    difficulty: 'hard',
    images: [
      photo('volcan', '01', { focusX: '60%' }),
      // From Alto de La Línea through La Carbonera
      photo('volcan', '18', { focus: '30%', focusX: '65%' }),
      photo('volcan', '19', { focus: '65%', focusX: '60%' }),
      photo('volcan', '21', { focus: '85%', focusX: '65%' }),
      photo('volcan', '15', { focusX: '61%' }),
      photo('volcan', '34', { focus: '85%', focusX: '30%' }),
      photo('volcan', '13', { focusX: '62%' }),
      // On phones the crop leaves out the motorbike
      photo('volcan', '04', { focus: '60%', focusX: '43%' }),
      photo('volcan', '25', { focus: '60%', focusX: '60%' }),
      // Lunch, the waterfall, the last stretch and Salento
      photo('volcan', '26', { focusX: '60%' }),
      // Cropped as Julian framed it
      photo('volcan', '35', { focus: '80%', focusX: '80%' }),
      // On wide screens the people count more than the waterfall
      photo('volcan', '33', { focus: '66%' }),
      photo('volcan', '36', { focus: '85%', focusX: '65%' }),
      photo('volcan', '37', { focus: '85%', focusX: '50%' }),
      photo('volcan', '39', { focus: 'bottom', focusX: '37%' }),
      photo('volcan', '29', { focus: '60%', focusX: '55%' }),
    ],
    hasBlock: true,
  },
  {
    key: 'oro',
    anchor: 'sendero-oro',
    // Darker than the brand gold, which is too light on white
    color: colors['secondary-oro'][600],
    // Photos swapped with Luminoso (Julian, round 7)
    cardImage: '/tours/sendero_luminoso.webp',
    cardFocus: '25% center',
    figures: { distanceKm: 31.8, ascentM: 660 },
    overrides: { distanceKm: 31.8, ascentM: 660, descentM: 660 },
    difficulty: 'moderate',
    images: [
      photo('oro', '10'),
      photo('oro', '02', { focusX: '68%' }),
      photo('oro', '12', { focusX: '30%' }),
      photo('oro', '19', { focus: '92%', focusX: '70%' }),
      photo('oro', '14', { focusX: '5%' }),
      photo('oro', '03', { focusX: '85%' }),
      photo('oro', '06', { focus: 'bottom', focusX: '40%' }),
      photo('oro', '20', { focus: '65%', focusX: '30%' }),
      photo('oro', '15', { focus: '40%', focusX: '45%' }),
      photo('oro', '17', { focus: '45%', focusX: '65%' }),
      // The gold of the copy: the museum closes the day
      photo('oro', '18', { focus: '80%', focusX: '8%' }),
    ],
    startPlace: 'Casa Tacay',
    hasBlock: true,
  },
  {
    key: 'guadua',
    anchor: 'sendero-guadua',
    color: landscape.verde.musgo,
    cardImage: '/tours/sendero_guadua_2.webp',
    cardFocus: '82% center',
    figures: { distanceKm: 20.6, ascentM: 220 },
    overrides: { distanceKm: 20.6, ascentM: 220, descentM: 220 },
    difficulty: 'easy',
    images: [
      // The card photo again, on purpose: the best opener until there is another (Julian)
      photo('guadua', '10', { focus: '60%', focusX: '67%' }),
      photo('guadua', '11', { focus: '22%', focusX: '47%' }),
      photo('guadua', '18', { focus: '65%', focusX: '25%' }),
      // The rider with the red sleeves, from here on: bridge, sunscreen, his shoes on the stones, the way back
      photo('guadua', '19', { focus: '38%', focusX: '28%' }),
      photo('guadua', '06'),
      photo('guadua', '15', { focus: '10%', focusX: '45%' }),
      photo('guadua', '08'),
      photo('guadua', '14', { focus: '80%', focusX: '60%' }),
      photo('guadua', '09', { focusX: '25%' }),
      photo('guadua', '02', { focus: 'bottom', focusX: '70%' }),
      photo('guadua', '05', { focusX: '85%' }),
      photo('guadua', '16', { focus: 'bottom', focusX: '20%' }),
    ],
    // The GPX goes on to the north and back to the house
    finishKm: 7.1,
    startPlace: 'Casa Tacay',
    hasBlock: true,
  },
  {
    key: 'luminoso',
    anchor: 'sendero-luminoso',
    color: landscape.lila.flor,
    cardImage: '/images/senderos/luminoso/08.webp',
    cardFocus: '62% center',
    cardShade: 'light',
    figures: { distanceKm: 13.3, ascentM: 160 },
    overrides: { distanceKm: 13.3, ascentM: 160, descentM: 160 },
    difficulty: 'easy',
    images: [
      photo('luminoso', '01', { focus: 'bottom', focusX: '78%' }),
      photo('luminoso', '09', { focus: 'bottom', focusX: '26%' }),
      photo('luminoso', '03', { focus: 'bottom', focusX: '35%' }),
      photo('luminoso', '06', { focusX: '80%' }),
    ],
    tone: 'dusk',
    startPlace: 'Casa Tacay',
    hasBlock: true,
    // Not ridden with a group yet and short on photos (Julian, 2027-01-01). Remove to show it again.
    hidden: true,
  },
];

/** The detail blocks of the home page */
export const blockSenderos = senderos.filter((s) => s.hasBlock && !s.hidden);

/** The cards of the home page grid */
export const cardSenderos = senderos.filter((s) => !s.hidden);

/** Hash a grid card links to */
export function cardHref(sendero: Sendero): string {
  return `#${sendero.cardTarget ?? sendero.anchor}`;
}
