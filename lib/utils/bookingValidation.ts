import {
  DIET_OPTIONS,
  REQUEST_DATES,
  RIDING_LEVELS,
  TRAVELER_OPTIONS,
  type BookingFormData,
  type Diet,
  type RequestDate,
  type RidingLevel,
  type Travelers,
} from '@/lib/types/database';
import { isValidEmail, MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH, type ValidationError } from './validation';

// Re-export ValidationError for use in components
export type { ValidationError };

/**
 * Validates a single requested tour date (a start date from termine.ts, or "flexible")
 */
export function isValidRequestDate(value: unknown): value is RequestDate {
  return value === 'flexible' || (REQUEST_DATES as readonly unknown[]).includes(value);
}

/**
 * Parses a `?termin=` query value (e.g. "2027-04-29" or "2027-04-29,2027-05-13") into a
 * valid date selection. Unknown values are dropped; "flexible" wins over specific dates.
 */
export function parseRequestDates(raw: string | null | undefined): RequestDate[] {
  const dates = (raw ?? '').split(',').map((m) => m.trim()).filter(isValidRequestDate);
  if (dates.includes('flexible')) return ['flexible'];
  return Array.from(new Set(dates));
}

/**
 * Validates a travelers value
 */
export function isValidTravelers(value: unknown): value is Travelers {
  return (TRAVELER_OPTIONS as readonly unknown[]).includes(value);
}

/**
 * Validates a riding level value
 */
export function isValidRidingLevel(value: unknown): value is RidingLevel {
  return (RIDING_LEVELS as readonly unknown[]).includes(value);
}

/**
 * Validates a food preference value
 */
export function isValidDiet(value: unknown): value is Diet {
  return (DIET_OPTIONS as readonly unknown[]).includes(value);
}

/**
 * Validates the entire trip request form data.
 * First name, email, dates and travelers are required; the rest is optional but must be well-formed.
 * Returns an array of validation errors (empty if valid)
 */
export function validateBookingForm(data: Partial<BookingFormData>): ValidationError[] {
  const errors: ValidationError[] = [];

  if (typeof data.firstName !== 'string' || !data.firstName.trim()) {
    errors.push({ field: 'firstName', message: 'firstNameRequired' });
  } else if (data.firstName.trim().length > MAX_NAME_LENGTH) {
    errors.push({ field: 'firstName', message: 'firstNameTooLong' });
  }

  if (typeof data.email !== 'string' || !data.email.trim()) {
    errors.push({ field: 'email', message: 'emailRequired' });
  } else if (!isValidEmail(data.email.trim())) {
    errors.push({ field: 'email', message: 'emailInvalid' });
  }

  if (data.months == null || (Array.isArray(data.months) && data.months.length === 0)) {
    errors.push({ field: 'months', message: 'monthsRequired' });
  } else if (!Array.isArray(data.months) || !data.months.every(isValidRequestDate)) {
    errors.push({ field: 'months', message: 'monthsInvalid' });
  } else if (data.months.includes('flexible') && data.months.length > 1) {
    errors.push({ field: 'months', message: 'monthsInvalid' });
  }

  if (data.travelers == null) {
    errors.push({ field: 'travelers', message: 'travelersRequired' });
  } else if (!isValidTravelers(data.travelers)) {
    errors.push({ field: 'travelers', message: 'travelersInvalid' });
  }

  if (data.level != null && !isValidRidingLevel(data.level)) {
    errors.push({ field: 'level', message: 'levelInvalid' });
  }

  if (data.diet !== undefined && (!Array.isArray(data.diet) || !data.diet.every(isValidDiet))) {
    errors.push({ field: 'diet', message: 'dietInvalid' });
  }

  if (data.message !== undefined) {
    if (typeof data.message !== 'string') {
      errors.push({ field: 'message', message: 'messageInvalid' });
    } else if (data.message.length > MAX_MESSAGE_LENGTH) {
      errors.push({ field: 'message', message: 'messageTooLong' });
    }
  }

  if (data.mailingList !== undefined && typeof data.mailingList !== 'boolean') {
    errors.push({ field: 'mailingList', message: 'mailingListInvalid' });
  }

  return errors;
}
