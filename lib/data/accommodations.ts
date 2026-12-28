import { CASA_TACAY_REST_DAY_ANCHOR } from '@/lib/data/senderos';

/**
 * The houses a group can stay in. Texts live in messages/*.json under
 * `accommodation.houses.<key>`. A second house, Hacienda Caporal, waits in
 * content-drafts/hacienda-caporal.json.
 */
export interface AccommodationActivity {
  /** Messages key: `activities.<key>.title` and `.text` */
  key: string;
  /** Square photo; without one a neutral placeholder shows */
  photo?: string;
}

export interface AccommodationPhoto {
  src: string;
  /** Key under `photoAlts`; without one `photoAlt` is used */
  altKey?: string;
  /** Edge the 2:1 crop keeps; default: centre */
  focus?: 'top' | 'bottom';
}

export interface Accommodation {
  /** Messages key */
  key: string;
  /** URL hash of the house */
  anchor: string;
  /** URL hash of its activities row, when something links there */
  activitiesAnchor?: string;
  /** Carousel photos; empty = neutral placeholder */
  photos: AccommodationPhoto[];
  activities: AccommodationActivity[];
}

export const accommodations: Accommodation[] = [
  {
    key: 'casaTacay',
    anchor: 'casa-tacay',
    // The Café card in the grid leads here
    activitiesAnchor: CASA_TACAY_REST_DAY_ANCHOR,
    // The house first, then the Sendero del Café photos: that ride-free day happens here
    photos: [
      { src: '/images/casa-tacay/01.webp' },
      ...['02', '03', '04', '05', '06', '07', '08', '09'].map((n) => ({
        src: `/images/casa-tacay/${n}.webp`,
        altKey: n,
        // Keep the dog (02) and the hats in the picture
        ...(n === '02' && { focus: 'bottom' as const }),
        ...(['03', '05', '09'].includes(n) && { focus: 'top' as const }),
      })),
    ],
    activities: ['yoga', 'tasting', 'painting', 'birds'].map((key) => ({
      key,
      photo: `/images/casa-tacay/${key}.webp`,
    })),
  },
];
