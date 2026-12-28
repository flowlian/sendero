import en from '@/messages/en.json';
import de from '@/messages/de.json';
import es from '@/messages/es.json';
import { testimonials, type TestimonialText } from '@/lib/data/testimonials';

const locales = [
  ['en', en.testimonials],
  ['de', de.testimonials],
  ['es', es.testimonials],
] as const;

describe('testimonials translations', () => {
  it.each(locales)('%s has a finished text for every listed guest', (_, block) => {
    const items = block.items as Record<string, TestimonialText>;
    testimonials.forEach(({ key }) => {
      const { quote, name, country } = items[key];
      [quote, name, country].forEach((s) => {
        expect(s.trim()).not.toBe('');
        expect(s).not.toMatch(/[[\]]/); // no [placeholders]
      });
    });
  });

  it.each(locales)('%s keeps the placeholders of the labels', (_, block) => {
    expect(block.position).toMatch(/\{n\}.*\{total\}/);
    expect(block.quoted).toContain('{quote}');
    expect(block.rating).toContain('{rating}');
    expect(block.photoAlt).toContain('{name}');
  });
});
