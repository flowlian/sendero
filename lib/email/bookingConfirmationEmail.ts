import type { Locale } from '@/lib/i18n/config';
import type { BookingFormData } from '@/lib/types/database';
import { addDays, formatTerminRange, TRIP_DAYS } from '@/lib/data/termine';
import {
  button,
  escapeHtml,
  heading,
  numberedList,
  panel,
  paragraph,
  photoRow,
  renderLayout,
  resolveEmailLocale,
  textFooter,
  type EmailContent,
} from './layout';

const INSTAGRAM_HANDLE = '@sendero.bike.trails';
const INSTAGRAM_URL = 'https://www.instagram.com/sendero.bike.trails/';
/** Photos from the Instagram profile. They don't update by themselves: replace the files to change them. */
const INSTAGRAM_PHOTOS = ['trail', 'fruit', 'bird'] as const;

/** The last step repeats the payment terms of the AGB (2.2, 2.3) and of the steps on /anfragen. */
interface Copy {
  subject: string;
  preheader: string;
  greeting: (name: string | null) => string;
  intro: string;
  summary: { heading: string; date: string; dates: string; flexible: string; travelers: string; correction: string };
  steps: { heading: string; items: string[] };
  instagram: string;
  instagramAlt: Record<(typeof INSTAGRAM_PHOTOS)[number], string>;
  signOff: string;
}

const content: Record<Locale, Copy> = {
  de: {
    subject: 'Deine Anfrage ist angekommen',
    preheader: 'Ich melde mich innerhalb der nächsten 48 Stunden bei Dir.',
    greeting: (name) => (name ? `Hola ${name},` : 'Hola,'),
    intro:
      'danke für Deine Anfrage. Ich freue mich, dass Du mit uns durch die kolumbianischen Anden fahren möchtest: durch Nebelwald und Täler, zu den Menschen, die dort leben.',
    summary: {
      heading: 'Deine Anfrage',
      date: 'Termin',
      dates: 'Termine',
      flexible: 'Du bist flexibel',
      travelers: 'Reisende',
      correction: 'Stimmt etwas nicht? Antworte einfach auf diese E-Mail.',
    },
    steps: {
      heading: 'Wie es weitergeht',
      items: [
        'Ich melde mich innerhalb der nächsten 48 Stunden und schicke Dir einen Kalendertermin.',
        'In einem kurzen Videocall besprechen wir Deine Erwartungen.',
        'Du bekommst Dein passendes Angebot mit allen Konditionen.',
        'Sagst Du zu, bekommst Du Deine Reisebestätigung und unsere Bankdaten. Mit 30 % Anzahlung innerhalb von 7 Tagen sicherst Du Dir Deinen Platz, den Rest zahlst Du bis 30 Tage vor der Reise. Wenn Du möchtest, kannst Du auch alles auf einmal zahlen.',
      ],
    },
    instagram: 'Folge uns auf Instagram und bleib auf dem Laufenden.',
    instagramAlt: {
      trail: 'Radfahrer auf einem Weg am grünen Berghang',
      fruit: 'Zwei Radfahrer teilen eine frische Frucht',
      bird: 'Bunter Vogel auf einem Ast',
    },
    signOff: 'Bis bald',
  },
  en: {
    subject: 'Your request has arrived',
    preheader: "I'll reply to you personally within the next 48 hours.",
    greeting: (name) => (name ? `Hola ${name},` : 'Hola,'),
    intro:
      "Thank you for your request. I'm so glad you'd like to ride through the Colombian Andes with us: through cloud forest and valleys, to the people who live there.",
    summary: {
      heading: 'Your request',
      date: 'Dates',
      dates: 'Dates',
      flexible: "You're flexible",
      travelers: 'Travellers',
      correction: 'Something not right? Just reply to this email.',
    },
    steps: {
      heading: 'What happens next',
      items: [
        "I'll reply within the next 48 hours and send you a calendar invite.",
        'On a short video call, we talk about your expectations.',
        'You receive a quote that suits you, with all the terms.',
        'If you say yes, you receive your booking confirmation and our bank details. A 30% deposit within 7 days secures your place, and the rest is due 30 days before the trip. If you prefer, you can also pay everything at once.',
      ],
    },
    instagram: 'Follow us on Instagram to stay in the loop.',
    instagramAlt: {
      trail: 'Riders on a path along a green mountainside',
      fruit: 'Two riders share a fresh fruit',
      bird: 'Colourful bird on a branch',
    },
    signOff: 'See you soon',
  },
  es: {
    subject: 'Solicitud recibida',
    preheader: 'Te respondo en las próximas 48 horas.',
    greeting: (name) => (name ? `Hola, ${name}:` : 'Hola:'),
    intro:
      'Gracias por escribirme. Me alegra mucho que quieras recorrer con nosotros los Andes colombianos: entre bosque de niebla y valles, hasta la gente que vive allí.',
    summary: {
      heading: 'Tu solicitud',
      date: 'Fecha',
      dates: 'Fechas',
      flexible: 'Fechas flexibles',
      travelers: 'Viajeros',
      correction: '¿Hay algo por corregir? Responde a este correo.',
    },
    steps: {
      heading: 'Lo que sigue',
      items: [
        'Te respondo en las próximas 48 horas y te envío una invitación de calendario.',
        'En una videollamada corta hablamos de tus expectativas.',
        'Recibes una propuesta a tu medida, con todas las condiciones.',
        'Si dices que sí, recibes la confirmación del viaje y nuestros datos bancarios. Con un anticipo del 30 % en los 7 días siguientes aseguras tu lugar, y el resto lo pagas a más tardar 30 días antes del viaje. Si prefieres, también puedes pagar todo de una vez.',
      ],
    },
    instagram: 'Síguenos en Instagram para estar al tanto.',
    instagramAlt: {
      trail: 'Ciclistas en un camino por la montaña verde',
      fruit: 'Dos ciclistas comparten una fruta fresca',
      bird: 'Pájaro de colores en una rama',
    },
    signOff: 'Nos vemos pronto,',
  },
};

/**
 * First word of the name, or null if it doesn't look like one. Anyone can enter
 * someone else's address, so the name must not carry a link or a message to them.
 */
export function greetingName(firstName: string): string | null {
  const word = firstName.trim().split(/\s+/)[0] ?? '';
  return /^\p{L}[\p{L}\p{M}'’-]{0,29}$/u.test(word) ? word : null;
}

type ConfirmationData = Pick<BookingFormData, 'firstName' | 'months' | 'travelers'>;

/**
 * Confirmation the visitor receives after a trip request. The free-text message,
 * level and food are left out on purpose; Julian gets them in bookingEmail.ts.
 */
export function generateBookingConfirmationEmail(data: ConfirmationData, requestedLocale: string): EmailContent {
  const locale = resolveEmailLocale(requestedLocale);
  const copy = content[locale];

  const greeting = copy.greeting(greetingName(data.firstName));
  const dates = data.months.map((d) =>
    d === 'flexible' ? copy.summary.flexible : formatTerminRange({ start: d, end: addDays(d, TRIP_DAYS - 1) }, locale)
  );
  const datesLabel = dates.length > 1 ? copy.summary.dates : copy.summary.date;

  const summary = [
    dates.length > 0 && `<strong>${datesLabel}:</strong>${dates.length > 1 ? '<br>' : ' '}${dates.map(escapeHtml).join('<br>')}`,
    data.travelers && `<strong>${copy.summary.travelers}:</strong> ${escapeHtml(data.travelers)}`,
  ].filter((line): line is string => Boolean(line));

  const html = renderLayout({
    locale,
    title: copy.subject,
    preheader: copy.preheader,
    signOff: copy.signOff,
    body: [
      paragraph(escapeHtml(greeting)),
      paragraph(escapeHtml(copy.intro)),
      panel(heading(copy.summary.heading) + summary.map(paragraph).join('') + paragraph(escapeHtml(copy.summary.correction))),
      heading(copy.steps.heading),
      numberedList(copy.steps.items),
      paragraph(escapeHtml(copy.instagram)),
      photoRow(
        INSTAGRAM_PHOTOS.map((name) => ({ file: `instagram-${name}.jpg`, alt: copy.instagramAlt[name] })),
        INSTAGRAM_URL
      ),
      button(INSTAGRAM_HANDLE, INSTAGRAM_URL),
    ].join('\n'),
  });

  const text = [
    greeting,
    copy.intro,
    [
      copy.summary.heading,
      dates.length > 0 && `${datesLabel}: ${dates.join(', ')}`,
      data.travelers && `${copy.summary.travelers}: ${data.travelers}`,
      copy.summary.correction,
    ]
      .filter(Boolean)
      .join('\n'),
    [copy.steps.heading, ...copy.steps.items.map((item, i) => `${i + 1}. ${item}`)].join('\n'),
    `${copy.instagram}
${INSTAGRAM_URL}`,
    `${copy.signOff}\nJulian`,
    textFooter(locale),
  ]
    .filter(Boolean)
    .join('\n\n');

  return { subject: copy.subject, html, text };
}
