import { buildWhatsAppUrl, WHATSAPP_NUMBER } from '@/lib/contact';

describe('buildWhatsAppUrl', () => {
  it('links to Julian\'s number', () => {
    expect(buildWhatsAppUrl('Hola')).toBe(`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=Hola`);
  });

  it('keeps emoji intact (wa.me would turn them into "�")', () => {
    const url = buildWhatsAppUrl('Hi! 🚲⛰️🍃');

    expect(url).not.toContain('wa.me');
    expect(new URL(url).searchParams.get('text')).toBe('Hi! 🚲⛰️🍃');
    expect(url).toContain('%F0%9F%9A%B2%E2%9B%B0%EF%B8%8F%F0%9F%8D%83');
  });

  it('encodes umlauts, inverted punctuation and line breaks', () => {
    const url = buildWhatsAppUrl('¡Hola! Größe?\nNächste Zeile & mehr');
    const text = new URL(url).searchParams.get('text');

    expect(text).toBe('¡Hola! Größe?\nNächste Zeile & mehr');
    expect(url).toContain('%0A');
    expect(url).not.toContain(' ');
  });
});
