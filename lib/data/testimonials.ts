export type TestimonialKey = 'nora' | 'isabella' | 'franzis' | 'matthew' | 'simeon' | 'julian';

export interface Testimonial {
  key: TestimonialKey;
  /** Stars the guest gave on Google, 1–5 */
  rating: 1 | 2 | 3 | 4 | 5;
  /** Square photo in /public, only with the guest's consent; without one: the initial */
  photo?: string;
}

/** One entry of `testimonials.items` in messages/*.json */
export interface TestimonialText {
  /** Without quotation marks: `testimonials.quoted` adds the ones of the language */
  quote: string;
  name: string;
  /** Shown after the name: "Franziska, Germany" */
  country: string;
}

/**
 * Excerpts from Google reviews on the home page (shown in random order). Real
 * reviews only, word for word: add the text to `testimonials.items.<key>` in all
 * three languages, then the guest here. While this is empty the home page shows
 * its intro paragraph instead.
 */
export const testimonials: Testimonial[] = [
  { key: 'nora', rating: 5, photo: '/images/testimonials/nora.webp' },
  { key: 'isabella', rating: 5, photo: '/images/testimonials/isabella.webp' },
  { key: 'franzis', rating: 5, photo: '/images/testimonials/franziska.webp' },
  { key: 'matthew', rating: 5, photo: '/images/testimonials/matthew.webp' },
  { key: 'simeon', rating: 5, photo: '/images/testimonials/simeon.webp' },
  { key: 'julian', rating: 5, photo: '/images/testimonials/julian.webp' },
];
