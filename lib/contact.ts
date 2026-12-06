/** Julian's WhatsApp number in international format, without "+" or spaces */
export const WHATSAPP_NUMBER = '4917631470193';

/**
 * A link that opens a chat with Julian with `text` already typed.
 *
 * Goes straight to api.whatsapp.com rather than wa.me: the wa.me redirect
 * turns every emoji in `text` into "�" (U+FFFD), while api.whatsapp.com
 * passes them through to the app and WhatsApp Web unchanged.
 */
export function buildWhatsAppUrl(text: string): string {
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(text)}`;
}
