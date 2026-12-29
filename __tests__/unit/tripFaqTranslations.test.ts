import enMessages from '@/messages/en.json';
import deMessages from '@/messages/de.json';
import esMessages from '@/messages/es.json';

const locales = [
  ['en', enMessages.tripFaq],
  ['de', deMessages.tripFaq],
  ['es', esMessages.tripFaq],
] as const;

describe('tripFaq translations', () => {
  it.each(locales)('%s has the same number of questions and paragraphs as en', (_, faq) => {
    expect(faq.items.map((item) => item.paragraphs.length)).toEqual(
      enMessages.tripFaq.items.map((item) => item.paragraphs.length)
    );
  });

  it.each(locales)('%s has non-empty heading, questions, answers and call to action', (_, faq) => {
    [faq.heading, faq.ctaQuestion, faq.ctaLink].forEach((s) => expect(s.trim()).not.toBe(''));
    faq.items.forEach((item) => {
      expect(item.question.trim()).not.toBe('');
      item.paragraphs.forEach((p) => expect(p.trim()).not.toBe(''));
    });
  });

  it('German capitalises Du in every form', () => {
    const text = JSON.stringify(deMessages.tripFaq);
    expect(text).not.toMatch(/\b(du|dich|dir|dein|deine|deinen|deinem|deiner|deines)\b/);
  });

  it('states the single-room supplement in the FAQ and the add-ons', () => {
    locales.forEach(([, faq]) => expect(JSON.stringify(faq)).toMatch(/300/));
    [enMessages, deMessages, esMessages].forEach((m) =>
      expect(m.preise.addons.items.some((item) => item.includes('300'))).toBe(true)
    );
  });
});
