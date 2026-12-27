export const DEFAULT_PHONE_DISPLAY = '+91 62070 79618';
export const DEFAULT_PHONE_TEL = '+916207079618';
export const DEFAULT_WHATSAPP_NUMBER = '916207079618';
export const DEFAULT_WHATSAPP_DRAFT =
  'Namaste Reclaimo Sustainable Energy Team! We would like to connect regarding Used Cooking Oil (UCO) pickup, free sealed drums, or FSSAI RUCO compliance.';

export function normalizeWhatsAppDigits(phone) {
  const digits = String(phone || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  if (!digits) return DEFAULT_WHATSAPP_NUMBER;
  return digits.length === 10 ? `91${digits}` : digits;
}

export function buildOfficialWhatsAppUrl(whatsappNumber, draftMessage = DEFAULT_WHATSAPP_DRAFT) {
  const num = normalizeWhatsAppDigits(whatsappNumber);
  const msg = String(draftMessage || DEFAULT_WHATSAPP_DRAFT).trim();
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}
