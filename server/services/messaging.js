import { getDb, saveDb } from '../lib/store.js';

export function normalizeIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppLink(phone, message) {
  const norm = normalizeIndianPhone(phone);
  return `https://wa.me/${norm}?text=${encodeURIComponent(message)}`;
}

/**
 * Dispatches real confirmation messages using configured FREE APIs:
 * 1) Brevo Free Transactional Email REST API (300 emails/day free)
 * 2) Telegram Bot API (100% free & unlimited)
 * 3) CallMeBot Free WhatsApp API
 * Always logs message & generates a ready click-to-send WhatsApp confirmation URL.
 */
export async function sendFreeConfirmation({
  recipientPhone,
  recipientEmail,
  recipientName,
  subject,
  message,
  kitchenId = null,
}) {
  const db = getDb();
  const cfg = db.integrations || {};
  const results = [];

  // 1. Brevo Free Email REST API
  if (cfg.brevoApiKey && recipientEmail && recipientEmail.includes('@')) {
    try {
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': cfg.brevoApiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: {
            name: cfg.brevoSenderName || 'Reclaimo Sustainable Energy',
            email: cfg.brevoSenderEmail || 'reclaimo.energy@gmail.com',
          },
          to: [{ email: recipientEmail, name: recipientName || 'Partner Kitchen' }],
          subject: subject || 'Reclaimo Confirmation',
          textContent: message,
        }),
      });
      results.push({
        channel: 'Brevo Free Email API',
        status: resp.ok ? 'Sent' : `HTTP ${resp.status}`,
      });
    } catch (err) {
      results.push({ channel: 'Brevo Free Email API', status: `Error: ${err.message}` });
    }
  }

  // 2. Telegram Bot Free API (Ops / Partner Group Alert)
  if (cfg.telegramBotToken && cfg.telegramChatId) {
    try {
      const tgUrl = `https://api.telegram.org/bot${cfg.telegramBotToken}/sendMessage`;
      const resp = await fetch(tgUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: cfg.telegramChatId,
          text: `🔔 *${subject}*\nTo: ${recipientName || ''} (${recipientPhone || recipientEmail || ''})\n\n${message}`,
          parse_mode: 'Markdown',
        }),
      });
      results.push({
        channel: 'Telegram Bot API',
        status: resp.ok ? 'Sent' : `HTTP ${resp.status}`,
      });
    } catch (err) {
      results.push({ channel: 'Telegram Bot API', status: `Error: ${err.message}` });
    }
  }

  // 3. CallMeBot Free WhatsApp API
  const callmebotPhone = normalizeIndianPhone(recipientPhone || cfg.callmebotDefaultPhone);
  if (cfg.callmebotApiKey && callmebotPhone) {
    try {
      const cmbUrl = `https://api.callmebot.com/whatsapp.php?phone=${callmebotPhone}&text=${encodeURIComponent(
        `${subject}: ${message}`
      )}&apikey=${encodeURIComponent(cfg.callmebotApiKey)}`;
      const resp = await fetch(cmbUrl);
      results.push({
        channel: 'CallMeBot Free WhatsApp API',
        status: resp.ok ? 'Sent' : `HTTP ${resp.status}`,
      });
    } catch (err) {
      results.push({ channel: 'CallMeBot Free WhatsApp API', status: `Error: ${err.message}` });
    }
  }

  const waDirectUrl = recipientPhone ? buildWhatsAppLink(recipientPhone, `${subject}\n${message}`) : '';
  const summaryChannels =
    results.length > 0
      ? results.map((r) => `${r.channel}: ${r.status}`).join(' | ')
      : 'In-App Portal + WhatsApp Ready Link';

  const msgEntry = {
    id: `MSG-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    channel: summaryChannels,
    recipient: recipientPhone || recipientEmail || recipientName || 'Partner',
    subject,
    message,
    waDirectUrl,
    deliveryStatus: results.some((r) => r.status === 'Sent') ? 'Delivered via API' : 'Logged & WA Ready',
    timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
  };

  db.messageLogs = [msgEntry, ...(db.messageLogs || [])].slice(0, 120);

  if (kitchenId) {
    db.notifications = [
      {
        id: `NTF-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        targetKitchenId: kitchenId,
        title: subject,
        message,
        channel: summaryChannels,
        timestamp: 'Just now',
        read: false,
      },
      ...(db.notifications || []),
    ];
  }

  saveDb(db);
  return msgEntry;
}
