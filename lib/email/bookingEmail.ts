import type { BookingFormData, Diet } from '@/lib/types/database';
import { addDays, formatTerminRange, TRIP_DAYS } from '@/lib/data/termine';

const DIET_LABELS: Record<Diet, string> = {
  vegetarian: 'vegetarisch',
  vegan: 'vegan',
  other: 'etwas anderes',
};

interface BookingEmailData extends BookingFormData {
  locale: string;
}

/**
 * Generates the notification email Julian receives for trip request submissions
 */
export function generateBookingEmail(data: BookingEmailData) {
  const firstName = data.firstName.trim();
  const termine =
    data.months.length > 0
      ? data.months
          .map((d) => (d === 'flexible' ? 'flexibel' : formatTerminRange({ start: d, end: addDays(d, TRIP_DAYS - 1) }, 'de')))
          .join(', ')
      : '–';

  const emailBody = `
Neue Reiseanfrage über senderobiketrails.com:

Vorname: ${firstName}
E-Mail: ${data.email.trim()}
Termine: ${termine}
Reisende: ${data.travelers ?? '–'}
Level: ${data.level ?? '–'}
Essen: ${data.diet?.map((d) => DIET_LABELS[d]).join(', ') || '–'}
Mailingliste: ${data.mailingList ? 'ja' : 'nein'}
Sprache: ${data.locale}
Quelle: ${data.source ?? '–'}

Nachricht:
${data.message?.trim() || '–'}

---
Eingegangen: ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}
`.trim();

  return {
    subject: `Neue Reiseanfrage – ${firstName}`,
    text: emailBody,
  };
}
