import enMessages from '@/messages/en.json';
import deMessages from '@/messages/de.json';
import esMessages from '@/messages/es.json';

const locales = { de: deMessages.anfragenPage, en: enMessages.anfragenPage, es: esMessages.anfragenPage };

describe.each(Object.entries(locales))('anfragenPage copy (%s)', (_, copy) => {
  it('has four booking steps with texts of about the same length', () => {
    const lengths = copy.steps.items.map((step) => step.text.length);
    expect(lengths).toHaveLength(4);
    expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(3);
  });

  it('has a caption and description for each of the three gallery photos', () => {
    expect(copy.gallery.items).toHaveLength(3);
    for (const item of copy.gallery.items) {
      expect(item.caption).toBeTruthy();
      expect(item.alt).toBeTruthy();
    }
  });
});
