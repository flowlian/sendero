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

  it('prices every add-on the same in each language: 25, 25, 30, 30 and the single room 280', () => {
    [enMessages, deMessages, esMessages].forEach((m) => {
      const prices = m.preise.addons.items.map((item) => item.match(/\+(?:€(\d+)|(\d+) €)/)?.slice(1).find(Boolean));
      expect(prices).toEqual(['25', '25', '30', '30', '280']);
    });
  });

  it('gives the flight price in the FAQ only', () => {
    [enMessages, deMessages, esMessages].forEach((m) => {
      expect(JSON.stringify(m.tripFaq)).toMatch(/800.*1[.,]100/);
      expect(JSON.stringify(m.preise)).not.toMatch(/800|1[.,]100/);
    });
  });
});
