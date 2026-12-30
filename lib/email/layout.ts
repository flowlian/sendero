import { locales, type Locale } from '@/lib/i18n/config';
import { getSiteUrl, localizedUrl } from '@/lib/seo/canonical';

/** Sender of every email that goes to a visitor. Replies land in Julian's inbox. */
export const SENDER_NAME = 'Julian · sendero bike trails';
export const JULIAN_EMAIL = 'julian@senderobiketrails.com';

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const COLOR = { text: '#232323', muted: '#5f5d5b', green: '#006d62', page: '#f2f2f2' };

const shared: Record<Locale, { photoAlt: string; imprint: string; privacy: string }> = {
  de: {
    photoAlt: 'Ein grünes Tal in den kolumbianischen Anden, mit Fluss und tiefen Wolken',
    imprint: 'Impressum',
    privacy: 'Datenschutz',
  },
  en: {
    photoAlt: 'A green valley in the Colombian Andes, with a river and low clouds',
    imprint: 'Imprint',
    privacy: 'Privacy policy',
  },
  es: {
    photoAlt: 'Un valle verde en los Andes colombianos, con un río y nubes bajas',
    imprint: 'Aviso legal',
    privacy: 'Privacidad',
  },
};

/** The locale comes from the URL; anything unknown falls back to English. */
export function resolveEmailLocale(locale: string): Locale {
  return locales.find((known) => known === locale) ?? 'en';
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Body paragraph. `html` must already be escaped. */
export function paragraph(html: string): string {
  return `<p style="margin:0 0 20px;font-family:${FONT};font-size:16px;line-height:26px;color:${COLOR.text};">${html}</p>`;
}

export function heading(text: string): string {
  return `<h2 style="margin:0 0 12px;font-family:${FONT};font-size:18px;line-height:26px;font-weight:700;color:${COLOR.text};">${escapeHtml(text)}</h2>`;
}

/** The colour sits on the table cell, because Outlook ignores padding on links. */
export function button(label: string, href: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;"><tr><td bgcolor="${COLOR.green}" style="border-radius:6px;background-color:${COLOR.green};mso-padding-alt:16px 28px;"><a href="${escapeHtml(href)}" style="display:inline-block;padding:16px 28px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;">${escapeHtml(label)}</a></td></tr></table>`;
}

/** Row of square photos from `public/images/email/`, all linking to the same page. Stays in one row on phones. */
export function photoRow(photos: { file: string; alt: string }[], href: string): string {
  const cells = photos
    .map(
      ({ file, alt }) =>
        `<td style="vertical-align:top;font-family:${FONT};font-size:12px;line-height:16px;"><a href="${escapeHtml(href)}" style="color:${COLOR.muted};text-decoration:none;"><img src="${getSiteUrl()}/images/email/${file}" width="168" alt="${escapeHtml(alt)}" style="display:block;width:100%;height:auto;border:0;border-radius:6px;"></a></td>`
    )
    // Gaps are cells of their own, so the fixed layout gives every photo the same width
    .join('<td width="8" style="width:8px;font-size:0;">&nbsp;</td>');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;table-layout:fixed;"><tr>${cells}</tr></table>`;
}

/** Grey box around already rendered HTML. */
export function panel(html: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 32px;"><tr><td bgcolor="${COLOR.page}" style="padding:24px 24px 4px;border-radius:8px;background-color:${COLOR.page};">${html}</td></tr></table>`;
}

export function numberedList(items: string[]): string {
  const cell = `padding:0 0 14px;font-family:${FONT};font-size:16px;line-height:26px;vertical-align:top;`;
  const rows = items
    .map(
      (item, i) =>
        `<tr><td width="32" style="${cell}font-weight:700;color:${COLOR.green};">${i + 1}.</td><td style="${cell}color:${COLOR.text};">${escapeHtml(item)}</td></tr>`
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;">${rows}</table>`;
}

interface LayoutOptions {
  locale: Locale;
  title: string;
  /** Inbox preview line, hidden in the email itself */
  preheader: string;
  /** Already rendered and escaped HTML */
  body: string;
  signOff: string;
  /** Extra line in the footer, e.g. how to leave the list */
  footerNote?: string;
}

/**
 * Shared frame of the emails to visitors: tables and inline styles, because Gmail
 * and Outlook drop most of the rest. The email has to read well with images blocked.
 */
export function renderLayout({ locale, title, preheader, body, signOff, footerNote }: LayoutOptions): string {
  const copy = shared[locale];
  const images = `${getSiteUrl()}/images/email`;
  const small = `margin:0 0 8px;font-family:${FONT};font-size:13px;line-height:20px;color:${COLOR.muted};`;
  const footerLink = (label: string, path: string) =>
    `<a href="${localizedUrl(locale, path)}" style="color:${COLOR.muted};text-decoration:underline;">${label}</a>`;

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<style>@media (max-width:480px){.content{padding-left:24px !important;padding-right:24px !important;}}</style>
</head>
<body style="margin:0;padding:0;background-color:${COLOR.page};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}${'&#847;&zwnj;&nbsp;'.repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.page}">
<tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;background-color:#ffffff;">
<tr><td class="content" style="padding:24px 40px;">
<img src="${images}/logo.png" width="156" height="48" alt="sendero bike trails" style="display:block;border:0;font-family:${FONT};font-size:16px;line-height:24px;color:${COLOR.text};">
</td></tr>
<tr><td style="font-family:${FONT};font-size:14px;line-height:20px;color:${COLOR.muted};"><img src="${images}/valley.jpg" width="600" alt="${copy.photoAlt}" style="display:block;width:100%;height:auto;border:0;"></td></tr>
<tr><td class="content" style="padding:40px 40px 32px;">
<h1 style="margin:0 0 24px;font-family:${FONT};font-size:30px;line-height:38px;font-weight:700;color:${COLOR.text};">${escapeHtml(title)}</h1>
${body}
<p style="margin:0 0 8px;font-family:${FONT};font-size:16px;line-height:26px;color:${COLOR.text};">${escapeHtml(signOff)}</p>
<img src="${images}/signature.png" width="64" alt="Julian" style="display:block;border:0;font-family:${FONT};font-size:16px;line-height:26px;color:${COLOR.text};">
</td></tr>
<tr><td class="content" style="padding:24px 40px 28px;border-top:1px solid #e3e3e3;">
${footerNote ? `<p style="${small}">${escapeHtml(footerNote)}</p>` : ''}
<p style="${small}">sendero bike trails · ${footerLink(copy.imprint, '/impressum')} · ${footerLink(copy.privacy, '/datenschutz')}</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}

/** Footer of the plain-text version */
export function textFooter(locale: Locale, footerNote?: string): string {
  const copy = shared[locale];
  return [
    '---',
    footerNote,
    'sendero bike trails',
    `${copy.imprint}: ${localizedUrl(locale, '/impressum')}`,
    `${copy.privacy}: ${localizedUrl(locale, '/datenschutz')}`,
  ]
    .filter(Boolean)
    .join('\n');
}
