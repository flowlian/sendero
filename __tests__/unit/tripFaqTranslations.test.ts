import enMessages from '@/messages/en.json';
import deMessages from '@/messages/de.json';
import esMessages from '@/messages/es.json';

const locales = [
  ['en', enMessages.tripFaq],
  ['de', deMessages.tripFaq],
  ['es', esMessages.tripFaq],
] as const;

describe('tripFaq translations', () => {
  it.each(locales)('%s has the same groups, questions and paragraphs as en', (_, faq) => {
    const shape = (f: typeof faq) => f.groups.map((group) => group.items.map((item) => item.paragraphs.length));
    expect(shape(faq)).toEqual(shape(enMessages.tripFaq));
  });

  it.each(locales)('%s has non-empty heading, questions and answers', (_, faq) => {
    expect(faq.heading.trim()).not.toBe('');
    faq.groups.forEach((group) => {
      expect(group.title.trim()).not.toBe('');
      group.items.forEach((item) => {
        expect(item.question.trim()).not.toBe('');
        item.paragraphs.forEach((p) => expect(p.trim()).not.toBe(''));
      });
    });
  });

  it('German capitalises Du in every form', () => {
    const text = JSON.stringify(deMessages.tripFaq);
    expect(text).not.toMatch(/\b(du|dich|dir|dein|deine|deinen|deinem|deiner|deines)\b/);
  });

  it('answers as "wir", never as "ich"', () => {
    const answers = (faq: (typeof locales)[number][1]) =>
      faq.groups.flatMap((group) => group.items.flatMap((item) => item.paragraphs)).join(' ');
    expect(answers(deMessages.tripFaq)).not.toMatch(/\b(ich|mich|mir|mein\w*)\b/i);
    expect(answers(enMessages.tripFaq)).not.toMatch(/\b(I|me|my|myself)\b/);
    expect(answers(esMessages.tripFaq)).not.toMatch(/(^|\s)(yo|mi|mis|conmigo)(\s|[.,])/i);
  });

  it('prices only the single room in the add-ons, and says that all of them cost extra', () => {
    [enMessages, deMessages, esMessages].forEach((m) => {
      const { items, note } = m.preise.addons;
      const priced = items.filter((item) => /\d|€/.test(item));
      expect(priced).toEqual([items[items.length - 1]]);
      expect(priced[0]).toMatch(/\+(€280|280 €)/);
      expect(note).not.toMatch(/\d|€/);
    });
    expect(deMessages.preise.addons.note).toMatch(/Aufpreis/);
    expect(enMessages.preise.addons.note).toMatch(/additional cost/);
    expect(esMessages.preise.addons.note).toMatch(/costo adicional/);
  });
});
