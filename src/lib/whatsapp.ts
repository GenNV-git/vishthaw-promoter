/**
 * The number behind every WhatsApp button on the site. It is also the main
 * call number (the first phone in site settings), but kept separate so
 * calls and WhatsApp could go to different phones later.
 */
export const WHATSAPP_NUMBER = '+91 93616 34916';

/** Digits only, with the country code, as wa.me links need them. */
export const WHATSAPP_DIGITS = WHATSAPP_NUMBER.replace(/\D/g, '');

export function whatsappUrl(text?: string): string {
  return `https://wa.me/${WHATSAPP_DIGITS}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
