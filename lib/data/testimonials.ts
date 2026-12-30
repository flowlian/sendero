export type TestimonialKey = 'nora' | 'isabella' | 'franzis' | 'matthew' | 'simeon' | 'julian';

/** The page a quote is shown on */
export type TestimonialPage = 'home' | 'anfragen';

export interface Testimonial {
  key: TestimonialKey;
  /** Each quote is shown on one page only, so both pages have their own voices */
  page: TestimonialPage;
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
 * Excerpts from Google reviews, split between the home page and /anfragen (shown
 * in random order). Real reviews only, word for word: add the text to
 * `testimonials.items.<key>` in all three languages, then the guest here. A page
 * without any shows the intro paragraph instead.
 */
export const testimonials: Testimonial[] = [
  { key: 'nora', page: 'home', rating: 5, photo: '/images/testimonials/nora.webp' },
  { key: 'isabella', page: 'anfragen', rating: 5, photo: '/images/testimonials/isabella.webp' },
  { key: 'franzis', page: 'anfragen', rating: 5, photo: '/images/testimonials/franziska.webp' },
  { key: 'matthew', page: 'home', rating: 5, photo: '/images/testimonials/matthew.webp' },
  { key: 'simeon', page: 'home', rating: 5, photo: '/images/testimonials/simeon.webp' },
  { key: 'julian', page: 'anfragen', rating: 5, photo: '/images/testimonials/julian.webp' },
];
