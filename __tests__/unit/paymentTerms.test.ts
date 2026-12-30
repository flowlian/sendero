import enMessages from '@/messages/en.json';
import deMessages from '@/messages/de.json';
import esMessages from '@/messages/es.json';
import { generateBookingConfirmationEmail } from '@/lib/email/bookingConfirmationEmail';

const messages = { de: deMessages, en: enMessages, es: esMessages };

/** The AGB and the confirmation email must state the same payment terms; the steps on /anfragen leave them out. */
describe.each(Object.entries(messages))('payment terms (%s)', (locale, copy) => {
  const clause = (number: string) =>
    copy.agb.sections.flatMap((section) => section.clauses).find((c) => 'number' in c && c.number === number)!.text;
  const lastStep = copy.anfragenPage.steps.items[3].text;
  const email = generateBookingConfirmationEmail({ firstName: 'Anna', months: ['flexible'], travelers: '2' }, locale).text;
  const emailStep = email.split('\n').find((line) => line.startsWith('4. '))!;

  const deposit = /(\d+)\s?%/;
  const depositDays = /\b7 (Tagen|days|días)/;
  const balanceDays = /\b30 (Tage|days|días)/;

  it('names the same deposit everywhere', () => {
    expect(clause('2.2').match(deposit)?.[1]).toBe('30');
    expect(emailStep.match(deposit)?.[1]).toBe('30');
  });

  it('names the same deadlines everywhere', () => {
    expect(clause('2.2')).toMatch(depositDays);
    expect(clause('2.3')).toMatch(balanceDays);
    expect(emailStep).toMatch(depositDays);
    expect(emailStep).toMatch(balanceDays);
  });

  it('leaves the figures out of the steps on /anfragen', () => {
    expect(lastStep).not.toMatch(/\d/);
  });
});
