import { validateBookingForm, parseRequestDates } from '@/lib/utils/bookingValidation';
import type { BookingFormData } from '@/lib/types/database';

const valid: BookingFormData = {
  firstName: 'Anna',
  email: 'anna@example.de',
  months: ['2027-05-06', '2027-04-22'],
  travelers: '1',
  level: 'intermediate-light',
  message: 'Schwarz, bitte.',
  mailingList: true,
};

const fields = (data: Partial<BookingFormData>) => validateBookingForm(data).map((e) => e.field);

describe('validateBookingForm', () => {
  it('accepts a complete request', () => {
    expect(validateBookingForm(valid)).toEqual([]);
  });

  it('accepts a minimal request with name, email, date and people', () => {
    expect(
      validateBookingForm({ firstName: 'Anna', email: 'anna@example.de', months: ['flexible'], travelers: '2' })
    ).toEqual([]);
  });

  it('requires a date and the number of people', () => {
    expect(validateBookingForm({ ...valid, months: [], travelers: null })).toEqual([
      { field: 'months', message: 'monthsRequired' },
      { field: 'travelers', message: 'travelersRequired' },
    ]);
    expect(fields({ firstName: 'Anna', email: 'anna@example.de' })).toEqual(['months', 'travelers']);
  });

  it('accepts known food preferences only', () => {
    expect(fields({ ...valid, diet: ['vegetarian', 'other'] })).toEqual([]);
    expect(fields({ ...valid, diet: ['nuts' as never] })).toEqual(['diet']);
    expect(fields({ ...valid, diet: 'vegan' as never })).toEqual(['diet']);
  });

  it('requires a first name', () => {
    expect(fields({ ...valid, firstName: '   ' })).toEqual(['firstName']);
  });

  it('requires a valid email', () => {
    expect(validateBookingForm({ ...valid, email: '' })).toEqual([{ field: 'email', message: 'emailRequired' }]);
    expect(validateBookingForm({ ...valid, email: 'anna@' })).toEqual([{ field: 'email', message: 'emailInvalid' }]);
  });

  it('rejects unknown dates and flexible combined with dates', () => {
    expect(fields({ ...valid, months: ['2027-04' as never] })).toEqual(['months']);
    expect(fields({ ...valid, months: ['2027-04-09' as never] })).toEqual(['months']);
    expect(fields({ ...valid, months: ['flexible', '2027-04-22'] })).toEqual(['months']);
    expect(fields({ ...valid, months: ['flexible'] })).toEqual([]);
  });

  it('rejects unknown travelers and level values', () => {
    expect(fields({ ...valid, travelers: '7' as never })).toEqual(['travelers']);
    expect(fields({ ...valid, level: 'expert' as never })).toEqual(['level']);
    expect(fields({ ...valid, level: null })).toEqual([]);
  });

  it('caps the message length', () => {
    expect(fields({ ...valid, message: 'x'.repeat(5001) })).toEqual(['message']);
  });
});

describe('parseRequestDates', () => {
  it('keeps tour start dates and drops anything else', () => {
    expect(parseRequestDates('2027-04-22')).toEqual(['2027-04-22']);
    expect(parseRequestDates('2027-05-06,2027-04,2027-05-06')).toEqual(['2027-05-06']);
    expect(parseRequestDates(null)).toEqual([]);
  });

  it('lets flexible win', () => {
    expect(parseRequestDates('2027-04-22,flexible')).toEqual(['flexible']);
  });
});
