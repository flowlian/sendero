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
  /** Edge the 2:1 crop keeps; default: centre */
  focus?: 'top' | 'bottom';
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
    // The entrance, the front door and a bedroom, picking coffee, the house, the coffee walk, then the painting workshop
    photos: [
      { src: '/images/casa-tacay/11.webp', altKey: '11', focusX: '75%' },
      { src: '/images/casa-tacay/14.webp', altKey: '14' },
      { src: '/images/casa-tacay/15.webp', altKey: '15', focusX: '75%' },
      { src: '/images/casa-tacay/10.webp', altKey: '10', focusX: '85%' },
      { src: '/images/casa-tacay/01.webp' },
      // Keep the dog (02) and the hat (05) in the picture
      { src: '/images/casa-tacay/02.webp', altKey: '02', focus: 'bottom', focusX: '40%' },
      { src: '/images/casa-tacay/04.webp', altKey: '04', focusX: '70%' },
      { src: '/images/casa-tacay/05.webp', altKey: '05', focus: 'top', focusX: '75%' },
      { src: '/images/casa-tacay/08.webp', altKey: '08' },
      { src: '/images/casa-tacay/12.webp', altKey: '12', focusX: '25%' },
      { src: '/images/casa-tacay/13.webp', altKey: '13', focusX: '45%' },
    ],
    activities: [
      { key: 'yoga', photo: '/images/casa-tacay/yoga-three.webp' },
      { key: 'tasting', photo: '/images/casa-tacay/tasting-bag.webp' },
      { key: 'painting', photo: '/images/casa-tacay/painting.webp' },
      { key: 'birds', photo: '/images/casa-tacay/birds.webp', focus: '75% center' },
    ],
  },
];
