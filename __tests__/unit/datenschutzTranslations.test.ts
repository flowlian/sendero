import en from '@/messages/en.json';
import de from '@/messages/de.json';
import es from '@/messages/es.json';

const flatten = (node: unknown, prefix = ''): [string, unknown][] =>
  typeof node === 'object' && node !== null
    ? Object.entries(node).flatMap(([key, value]) => flatten(value, `${prefix}.${key}`))
    : [[prefix, node]];

describe('datenschutz translations', () => {
  const keys = flatten(en.datenschutz).map(([key]) => key);

  it.each([
    ['en', en],
    ['de', de],
    ['es', es],
  ])('%s is complete and has no open placeholders', (_, messages) => {
    const entries = flatten(messages.datenschutz);
    expect(entries.map(([key]) => key)).toEqual(keys);
    entries.forEach(([, text]) => {
      expect(String(text).trim()).not.toBe('');
      expect(text).not.toMatch(/[[\]{}<>]/);
    });
    expect(messages.footer.legal.cookies).toBeTruthy();
    expect(messages.cookieBanner.ariaLabel).toBeTruthy();
    expect(messages.impressum.legalInfo).toContain('§ 5 DDG');
  });

  it('always capitalises "Du" in German', () => {
    const text = JSON.stringify([de.datenschutz, de.cookieBanner]);
    expect(text).not.toMatch(/\b(du|dich|dir|dein|deine|deinen|deinem|deiner|deines)\b/);
  });

  it('speaks as sendero bike trails, never in the first person singular', () => {
    expect(JSON.stringify([de.datenschutz, de.cookieBanner])).not.toMatch(/\b(ich|mir|mich|mein\w*)\b/i);
    expect(JSON.stringify([en.datenschutz, en.cookieBanner])).not.toMatch(/\b(I|me|my)\b/);
    expect(JSON.stringify([es.datenschutz, es.cookieBanner])).not.toMatch(/\b(yo|me|mi|mis)\b/i);
  });

  it('names the statistics tool in the privacy policy, not in the cookie banner', () => {
    for (const messages of [en, de, es]) {
      expect(JSON.stringify(messages.cookieBanner)).not.toMatch(/posthog/i);
      expect(messages.datenschutz.cookies.text).toContain('PostHog');
    }
  });
});
