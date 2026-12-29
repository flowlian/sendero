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

  it.each(locales)('%s has non-empty heading, questions, answers and call to action', (_, faq) => {
    [faq.heading, faq.ctaQuestion, faq.ctaLink].forEach((s) => expect(s.trim()).not.toBe(''));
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

  it('states the single-room supplement in the add-ons', () => {
    [enMessages, deMessages, esMessages].forEach((m) =>
      expect(m.preise.addons.items.some((item) => item.includes('300'))).toBe(true)
    );
  });
});
