import fs from 'fs';
import { generateBookingConfirmationEmail, greetingName } from '@/lib/email/bookingConfirmationEmail';
import { generateWaitlistEmail } from '@/lib/email/waitlistEmail';
import { locales } from '@/lib/i18n/config';
import type { BookingFormData } from '@/lib/types/database';

const request: BookingFormData = {
  firstName: 'Anna Maria',
  email: 'anna@example.de',
  months: ['2027-05-13', '2027-10-28'],
  travelers: '2',
  level: 'beginner',
  diet: ['vegan'],
  message: 'Schwarz, mit Panela.',
  mailingList: true,
};

const allEmails = locales.flatMap((locale) => [
  { locale, ...generateBookingConfirmationEmail(request, locale) },
  { locale, ...generateWaitlistEmail(locale) },
]);

describe('emails to visitors', () => {
  it.each(allEmails)('keeps the brand voice ($locale: $subject)', ({ locale, subject, html, text }) => {
    for (const body of [html, text]) {
      expect(body).toContain('sendero bike trails');
      expect(body).not.toMatch(/Sendero Bike Trails|SENDERO|Kaffeeregion|Coffee Region|Región Cafetera/);
      expect(body).toContain(`/${locale}/impressum`);
      expect(body).toContain(`/${locale}/datenschutz`);
      expect(body).not.toContain('undefined');
    }
    expect(html).toContain(`<html lang="${locale}">`);
    expect(subject).not.toBe('');
  });

  it('always capitalises "Du" in German', () => {
    for (const { locale, subject, text } of allEmails) {
      if (locale === 'de') expect(`${subject}\n${text}`).not.toMatch(/\b(du|dich|dir|dein|deine[nmrs]?)\b/);
    }
  });

  it('falls back to English for an unknown locale', () => {
    for (const locale of ['fr', 'toString']) {
      expect(generateBookingConfirmationEmail(request, locale).subject).toBe('Your request has arrived');
      expect(generateWaitlistEmail(locale).subject).toBe('Good to have you with us');
    }
  });
});

describe('generateBookingConfirmationEmail', () => {
  it('sums up dates and travellers', () => {
    const { html, text } = generateBookingConfirmationEmail(request, 'de');

    expect(text).toContain('Hola Anna,');
    expect(text).toContain('Termine: 13.05. – 21.05.2027, 28.10. – 05.11.2027');
    expect(text).toContain('Reisende: 2');
    expect(html).toContain('13.05. – 21.05.2027<br>28.10. – 05.11.2027');
  });

  it('shows a flexible request in every language', () => {
    const flexible = { ...request, months: ['flexible' as const] };

    expect(generateBookingConfirmationEmail(flexible, 'de').text).toContain('Termin: Du bist flexibel');
    expect(generateBookingConfirmationEmail(flexible, 'en').text).toContain("Dates: You're flexible");
    expect(generateBookingConfirmationEmail(flexible, 'es').text).toContain('Fecha: Fechas flexibles');
  });

  it('links three Instagram photos', () => {
    const { html } = generateBookingConfirmationEmail(request, 'de');

    expect(html.match(/instagram-\w+\.jpg/g)).toHaveLength(3);
    expect(html.match(/href="https:\/\/www\.instagram\.com\/sendero\.bike\.trails\/"/g)).toHaveLength(4);
  });

  it('only uses images that exist', () => {
    const files = allEmails.flatMap(({ html }) => html.match(/\/images\/email\/[\w-]+\.\w+/g) ?? []);

    expect(files.length).toBeGreaterThan(0);
    for (const file of new Set(files)) expect(fs.existsSync(`public${file}`)).toBe(true);
  });

  it('leaves out the message, level and food', () => {
    const { html, text } = generateBookingConfirmationEmail(request, 'de');

    for (const body of [html, text]) expect(body).not.toMatch(/Panela|beginner|Entspannt|vegan/);
  });

  it.each(locales)('ends with Instagram and leaves out what Julian removed (%s)', (locale) => {
    const { html, text } = generateBookingConfirmationEmail(request, locale);

    for (const body of [html, text]) {
      expect(body).toContain('https://www.instagram.com/sendero.bike.trails/');
      expect(body).not.toMatch(/WhatsApp|Sicherungsschein|insolven|neue Reisen buchbar|new trips can be booked|nuevos viajes/i);
    }
  });

  it.each(['<b>Anna</b>', 'www.evil.example', 'https://evil.example', 'a@b.de', 'A'.repeat(31), '123'])(
    'greets without a name when it looks wrong: %s',
    (firstName) => {
      const { html, text } = generateBookingConfirmationEmail({ ...request, firstName }, 'de');

      expect(text).toContain('Hola,');
      expect(html + text).not.toContain(firstName);
    }
  );

  it.each([
    ['Zoë', 'Zoë'],
    ["D'Arcy", "D'Arcy"],
    ['Anne-Marie Schmidt', 'Anne-Marie'],
    ['  José ', 'José'],
  ])('keeps the real name %s', (input, expected) => {
    expect(greetingName(input)).toBe(expected);
  });
});
