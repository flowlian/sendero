import { CASA_TACAY_REST_DAY_ANCHOR } from '@/lib/data/senderos';

/**
 * The houses a group can stay in: one of them for the whole trip, depending on
 * availability. Texts live in messages/*.json under `accommodation.houses.<key>`.
 */
export interface AccommodationActivity {
  /** Messages key: `activities.<key>.title` and `.text` */
  key: string;
}

export interface Accommodation {
  /** Messages key */
  key: string;
  /** URL hash of the house */
  anchor: string;
  /** URL hash of its activities row, when something links there */
  activitiesAnchor?: string;
  /** Carousel photos (alt text: `photoAlt`); empty = neutral placeholder */
  photos: string[];
  activities: AccommodationActivity[];
}

export const accommodations: Accommodation[] = [
  {
    key: 'casaTacay',
    anchor: 'casa-tacay',
    // The Café card in the grid leads here
    activitiesAnchor: CASA_TACAY_REST_DAY_ANCHOR,
    photos: ['/images/casa-tacay/01.webp'],
    activities: [{ key: 'yoga' }, { key: 'tasting' }, { key: 'painting' }, { key: 'birds' }],
  },
  {
    // TODO: real text, photos and activities from Julian; the messages are marked placeholders
    key: 'haciendaCaporal',
    anchor: 'hacienda-caporal',
    photos: [],
    activities: [{ key: 'one' }, { key: 'two' }, { key: 'three' }, { key: 'four' }],
  },
];
