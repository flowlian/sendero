import type { Locale } from '@/lib/i18n/config';
import { localizedUrl } from '@/lib/seo/canonical';
import { button, escapeHtml, paragraph, renderLayout, resolveEmailLocale, textFooter, type EmailContent } from './layout';

interface Copy {
  subject: string;
  preheader: string;
  greeting: string;
  paragraphs: string[];
  cta: string;
  signOff: string;
  unsubscribe: string;
}

const content: Record<Locale, Copy> = {
  de: {
    subject: 'Schön, dass Du dabei bist',
    preheader: 'Sobald neue Reisen buchbar sind, schreiben wir Dir.',
    greeting: 'Hola!',
    paragraphs: [
      'Danke, dass Du Dich eingetragen hast. Sobald neue Reisen buchbar sind, schreiben wir Dir.',
      'Bis dahin kannst Du Dir die Senderos schon ansehen: alte Pfade durch die kolumbianischen Anden, neun Tage, in einer kleinen Gruppe und in Deinem Tempo.',
    ],
    cta: 'Senderos und Termine ansehen',
    signOff: 'Bis bald',
    unsubscribe: 'Du möchtest keine Nachrichten mehr? Antworte mit „Abmelden“, und wir nehmen Dich von der Liste.',
  },
  en: {
    subject: 'Good to have you with us',
    preheader: "As soon as new trips can be booked, we'll write to you.",
    greeting: 'Hola!',
    paragraphs: [
      "Thank you for signing up. As soon as new trips can be booked, we'll write to you.",
      'Until then, have a look at the senderos: old paths through the Colombian Andes, nine days, in a small group and at your own pace.',
    ],
    cta: 'See the senderos and dates',
    signOff: 'See you soon',
    unsubscribe: "No more messages? Reply with “Unsubscribe” and we'll take you off the list.",
  },
  es: {
    subject: 'Qué bueno tenerte aquí',
    preheader: 'Apenas se puedan reservar nuevos viajes, te escribimos.',
    greeting: '¡Hola!',
    paragraphs: [
      'Gracias por inscribirte. Apenas se puedan reservar nuevos viajes, te escribimos.',
      'Mientras tanto, puedes conocer los senderos: caminos antiguos por los Andes colombianos, nueve días, en un grupo pequeño y a tu ritmo.',
    ],
    cta: 'Ver senderos y fechas',
    signOff: 'Nos vemos pronto,',
    unsubscribe: '¿No quieres más mensajes? Responde “Cancelar” y te sacamos de la lista.',
  },
};

/**
 * Generates the mailing list confirmation email for a given locale,
 * falling back to English for unrecognized locales.
 */
export function generateWaitlistEmail(requestedLocale: string): EmailContent {
  const locale = resolveEmailLocale(requestedLocale);
  const copy = content[locale];
  const homeUrl = localizedUrl(locale);

  return {
    subject: copy.subject,
    html: renderLayout({
      locale,
      title: copy.subject,
      preheader: copy.preheader,
      signOff: copy.signOff,
      footerNote: copy.unsubscribe,
      body: [
        ...[copy.greeting, ...copy.paragraphs].map((p) => paragraph(escapeHtml(p))),
        button(copy.cta, homeUrl),
      ].join('\n'),
    }),
    text: [
      copy.greeting,
      ...copy.paragraphs,
      `${copy.cta}: ${homeUrl}`,
      `${copy.signOff}\nJulian`,
      textFooter(locale, copy.unsubscribe),
    ].join('\n\n'),
  };
}
