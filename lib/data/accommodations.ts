import { CASA_TACAY_REST_DAY_ANCHOR } from '@/lib/data/senderos';

/**
 * The houses a group can stay in. Texts live in messages/*.json under
 * `accommodation.houses.<key>`. A second house, Hacienda Caporal, waits in
 * content-drafts/hacienda-caporal.json.
 */
export interface AccommodationActivity {
  /** Messages key: `activities.<key>.title` and `.text` */
  key: string;
  /** Square slideshow of four; without photos a neutral placeholder shows */
  photos: AccommodationPhoto[];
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

/** `/images/casa-tacay/<name>.webp`, with the alt text under the same name */
function casaTacay(name: string, crop: Pick<AccommodationPhoto, 'focus' | 'focusX'> = {}): AccommodationPhoto {
  return { src: `/images/casa-tacay/${name}.webp`, altKey: name, ...crop };
}

export const accommodations: Accommodation[] = [
  {
    key: 'casaTacay',
    anchor: 'casa-tacay',
    // Old links and the hidden Café card lead here
    activitiesAnchor: CASA_TACAY_REST_DAY_ANCHOR,
    // Julian's order; from the day into the evening; the dog, the welcoming committee of the copy, comes last
    photos: [
      { src: '/images/casa-tacay/11.webp', altKey: '11', focusX: '75%' },
      { src: '/images/casa-tacay/14.webp', altKey: '14' },
      { src: '/images/casa-tacay/15.webp', altKey: '15', focusX: '75%' },
      casaTacay('21', { focusX: '35%' }),
      { src: '/images/casa-tacay/17.webp', altKey: '17', focus: '75%', focusX: '85%' },
      { src: '/images/casa-tacay/18.webp', altKey: '18', focus: '85%', focusX: '25%' },
      { src: '/images/casa-tacay/19.webp', altKey: '19', focus: '60%', focusX: '25%' },
      { src: '/images/casa-tacay/20.webp', altKey: '20', focus: '70%', focusX: '20%' },
      casaTacay('22', { focus: '55%' }),
      casaTacay('23', { focus: '62%' }),
      casaTacay('24', { focus: '55%', focusX: '70%' }),
      // A portrait photo: keep both faces in the 2:1 crop
      { src: '/images/casa-tacay/16.webp', altKey: '16', focus: '75%' },
    ],
    activities: [
      {
        key: 'yoga',
        photos: [casaTacay('yoga-stretch'), casaTacay('yoga-three'), casaTacay('yoga-group'), casaTacay('yoga-trees')],
      },
      {
        key: 'tasting',
        photos: [
          casaTacay('tasting-cherries'),
          casaTacay('tasting-kitchen'),
          casaTacay('tasting-pour'),
          casaTacay('tasting-bag'),
        ],
      },
      {
        key: 'painting',
        photos: [casaTacay('painting-easel'), casaTacay('13'), casaTacay('painting'), casaTacay('12', { focusX: '30%' })],
      },
      {
        key: 'birds',
        photos: [
          casaTacay('birds-red'),
          casaTacay('birds-rainbow'),
          casaTacay('birds-hummingbird'),
          casaTacay('birds-yellow'),
        ],
      },
    ],
  },
];
