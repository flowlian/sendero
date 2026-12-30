import { CASA_TACAY_REST_DAY_ANCHOR } from '@/lib/data/senderos';

/**
 * The houses a group can stay in. Texts live in messages/*.json under
 * `accommodation.houses.<key>`. A second house, Hacienda Caporal, waits in
 * content-drafts/hacienda-caporal.json.
 */
export interface AccommodationActivity {
  /** Messages key: `activities.<key>.title` and `.text` */
  key: string;
  /** Photo, cut to a square; without one a neutral placeholder shows */
  photo?: string;
  /** CSS object-position of the cut; default: centre */
  focus?: string;
}

export interface AccommodationPhoto {
  src: string;
  /** Key under `photoAlts`; without one `photoAlt` is used */
  altKey?: string;
  /** Part the 2:1 crop keeps: an edge or a height in %; default: centre */
  focus?: 'top' | 'bottom' | `${number}%`;
  /** Part the 4:5 phone crop keeps, from left (0%) to right (100%); default: centre */
  focusX?: `${number}%`;
}

export interface Accommodation {
  /** Messages key */
  key: string;
  /** URL hash of the house */
  anchor: string;
  /** URL hash of its activities, when something links there */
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
    // Julian's order; the dog, the welcoming committee of the copy, comes last
    photos: [
      { src: '/images/casa-tacay/11.webp', altKey: '11', focusX: '75%' },
      { src: '/images/casa-tacay/14.webp', altKey: '14' },
      { src: '/images/casa-tacay/15.webp', altKey: '15', focusX: '75%' },
      { src: '/images/casa-tacay/17.webp', altKey: '17', focus: '75%', focusX: '85%' },
      { src: '/images/casa-tacay/18.webp', altKey: '18', focus: '85%', focusX: '25%' },
      { src: '/images/casa-tacay/08.webp', altKey: '08' },
      { src: '/images/casa-tacay/19.webp', altKey: '19', focus: '60%', focusX: '25%' },
      { src: '/images/casa-tacay/20.webp', altKey: '20', focus: '70%', focusX: '20%' },
      // A portrait photo: keep both faces in the 2:1 crop
      { src: '/images/casa-tacay/16.webp', altKey: '16', focus: '75%' },
    ],
    activities: [
      { key: 'yoga', photo: '/images/casa-tacay/yoga-stretch.webp' },
      { key: 'tasting', photo: '/images/casa-tacay/tasting-cherries.webp' },
      { key: 'painting', photo: '/images/casa-tacay/painting-easel.webp' },
      { key: 'birds', photo: '/images/casa-tacay/birds.webp', focus: '75% center' },
    ],
  },
];
