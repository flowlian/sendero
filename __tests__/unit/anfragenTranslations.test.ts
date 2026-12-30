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

  it('has two paragraphs next to the portrait', () => {
    expect(copy.intro.paragraphs).toHaveLength(2);
  });
});
