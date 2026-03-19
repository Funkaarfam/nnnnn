/**
 * ═══════════════════════════════════════════════════════════════════
 *  CO3ER DEVELOPMENT  ·  api/contact.js  ·  v3.0
 *  Vercel Serverless Function — POST /api/contact
 *
 *  Handles contact form submissions.
 *  Supports three delivery channels (all optional):
 *    1. Discord webhook  → DISCORD_WEBHOOK_URL
 *    2. Resend email     → RESEND_API_KEY + RESEND_TO_EMAIL
 *    3. Vercel logs      → always (fallback)
 *
 *  Rate limiting:
 *    Basic in-memory rate limit (per serverless instance).
 *    For production, add Upstash Redis or Vercel KV.
 *
 *  Set environment variables in Vercel → Project → Settings:
 *    DISCORD_WEBHOOK_URL   Your Discord channel webhook URL
 *    RESEND_API_KEY        API key from resend.com
 *    RESEND_TO_EMAIL       Destination email (e.g. co3er@gmail.com)
 *    RESEND_FROM_EMAIL     Sender address (e.g. noreply@co3er.dev)
 *    ALLOWED_ORIGIN        CORS origin (defaults to *)
 * ═══════════════════════════════════════════════════════════════════
 */

/* ─────────────────────────────────────────────────
   RATE LIMITING (in-memory, per serverless instance)
───────────────────────────────────────────────── */
const rateMap = new Map();
const RATE_WINDOW_MS  = 60 * 1000;  // 1 minute
const RATE_MAX_HITS   = 5;          // max 5 submissions per minute per IP

function isRateLimited(ip) {
  const now  = Date.now();
  const key  = ip || 'unknown';
  const hits = rateMap.get(key) || [];

  // Clean up old hits outside the window
  const recent = hits.filter(t => now - t < RATE_WINDOW_MS);

  if (recent.length >= RATE_MAX_HITS) {
    return true;
  }

  recent.push(now);
  rateMap.set(key, recent);
  return false;
}

/* ─────────────────────────────────────────────────
   INPUT SANITIZATION
───────────────────────────────────────────────── */
function sanitize(str, maxLen = 2000) {
  if (typeof str !== 'string') return '';
  return str
    .trim()
    .slice(0, maxLen)
    .replace(/[<>]/g, c => ({ '<': '&lt;', '>': '&gt;' })[c]);
}

/* ─────────────────────────────────────────────────
   VALIDATION
───────────────────────────────────────────────── */
function validatePayload(body) {
  const errors = [];

  const { name, email, message } = body;

  if (!name || typeof name !== 'string' || name.trim().length < 1) {
    errors.push('name is required');
  } else if (name.trim().length > 100) {
    errors.push('name is too long (max 100 chars)');
  }

  if (!email || typeof email !== 'string') {
    errors.push('email is required');
  } else {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email.trim())) {
      errors.push('email is invalid');
    }
  }

  if (!message || typeof message !== 'string' || message.trim().length < 5) {
    errors.push('message is required (min 5 chars)');
  } else if (message.trim().length > 5000) {
    errors.push('message is too long (max 5000 chars)');
  }

  return errors;
}

/* ─────────────────────────────────────────────────
   DISCORD WEBHOOK DELIVERY
───────────────────────────────────────────────── */
async function sendToDiscord({ name, email, service, budget, message, ip, timestamp }) {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return { ok: false, reason: 'no webhook url configured' };

  const serviceLabel = service
    ? { web: 'Web Development', bot: 'Discord Bot', portfolio: 'Portfolio', tool: 'Tool/TempMail', other: 'Other' }[service] || service
    : 'Not specified';

  const budgetLabel = budget
    ? { small: 'Under $100', mid: '$100–$500', large: '$500–$2,000', enterprise: '$2,000+' }[budget] || budget
    : 'Not specified';

  const payload = {
    username: 'Co3er Contact Form',
    avatar_url: 'https://co3er.dev/favicon.png',
    embeds: [
      {
        title: '📬 New Contact Form Submission',
        color: 0x0066ff,
        timestamp: timestamp,
        fields: [
          { name: '👤 Name',     value: name,         inline: true  },
          { name: '📧 Email',    value: email,         inline: true  },
          { name: '\u200B',      value: '\u200B',      inline: false },
          { name: '🛠 Service',  value: serviceLabel,  inline: true  },
          { name: '💰 Budget',   value: budgetLabel,   inline: true  },
          { name: '💬 Message',  value: message.slice(0, 1000) + (message.length > 1000 ? '…' : ''), inline: false },
        ],
        footer: {
          text: `Co3er Development · IP: ${ip || 'unknown'}`,
        },
      },
    ],
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error('[contact/discord] HTTP', res.status, text);
      return { ok: false, reason: `discord returned ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error('[contact/discord] error:', err.message);
    return { ok: false, reason: err.message };
  }
}

/* ─────────────────────────────────────────────────
   EMAIL DELIVERY VIA RESEND
───────────────────────────────────────────────── */
async function sendEmail({ name, email, service, budget, message, timestamp }) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail   = process.env.RESEND_TO_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Co3er Contact <noreply@co3er.dev>';

  if (!apiKey || !toEmail) return { ok: false, reason: 'resend not configured' };

  const serviceLabel = service
    ? { web: 'Web Development', bot: 'Discord Bot', portfolio: 'Portfolio', tool: 'Tool/TempMail', other: 'Other' }[service] || service
    : 'Not specified';

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width" />
      <title>New Inquiry from ${sanitize(name)}</title>
      <style>
        body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; color: #0a0a0a; }
        .wrap { max-width: 560px; margin: 40px auto; background: #fff; border-radius: 12px; border: 1px solid #e8e8e8; overflow: hidden; }
        .header { background: #0a0a0a; padding: 24px 32px; }
        .header-logo { color: #fff; font-weight: 800; font-size: 18px; letter-spacing: -0.03em; }
        .header-logo span { opacity: 0.5; font-weight: 400; }
        .body { padding: 28px 32px; }
        .title { font-size: 20px; font-weight: 700; letter-spacing: -0.03em; margin-bottom: 20px; }
        .field { margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid #f0f0f0; }
        .field:last-of-type { border-bottom: none; }
        .field-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #888; margin-bottom: 5px; }
        .field-value { font-size: 15px; color: #0a0a0a; line-height: 1.6; white-space: pre-wrap; }
        .footer { background: #fafafa; padding: 16px 32px; border-top: 1px solid #e8e8e8; font-size: 12px; color: #888; }
      </style>
    </head>
    <body>
      <div class="wrap">
        <div class="header">
          <div class="header-logo">Co3er <span>Development</span></div>
        </div>
        <div class="body">
          <div class="title">New inquiry from ${sanitize(name)}</div>
          <div class="field">
            <div class="field-label">Name</div>
            <div class="field-value">${sanitize(name)}</div>
          </div>
          <div class="field">
            <div class="field-label">Email</div>
            <div class="field-value">${sanitize(email)}</div>
          </div>
          <div class="field">
            <div class="field-label">Service Requested</div>
            <div class="field-value">${sanitize(serviceLabel)}</div>
          </div>
          <div class="field">
            <div class="field-label">Budget</div>
            <div class="field-value">${sanitize(budget || 'Not specified')}</div>
          </div>
          <div class="field">
            <div class="field-label">Message</div>
            <div class="field-value">${sanitize(message)}</div>
          </div>
        </div>
        <div class="footer">
          Received at ${new Date(timestamp).toUTCString()} via co3er.dev/contact
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from:    fromEmail,
        to:      [toEmail],
        reply_to: email,
        subject: `New inquiry from ${name} — Co3er Development`,
        html,
      }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      console.error('[contact/resend] HTTP', res.status, body);
      return { ok: false, reason: `resend returned ${res.status}` };
    }

    return { ok: true };
  } catch (err) {
    console.error('[contact/resend] error:', err.message);
    return { ok: false, reason: err.message };
  }
}

/* ─────────────────────────────────────────────────
   CORS HEADERS
───────────────────────────────────────────────── */
function getCorsHeaders(req) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
  const origin        = req.headers['origin'] || req.headers['Origin'];

  return {
    'Access-Control-Allow-Origin':  allowedOrigin === '*' ? '*' : (origin || '*'),
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'X-Content-Type-Options':       'nosniff',
    'X-Frame-Options':              'DENY',
  };
}

/* ─────────────────────────────────────────────────
   MAIN HANDLER
───────────────────────────────────────────────── */
module.exports = async function handler(req, res) {
  const cors = getCorsHeaders(req);

  // Preflight
  if (req.method === 'OPTIONS') {
    return res.status(204).set(cors).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limiting
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
            || req.headers['x-real-ip']
            || req.socket?.remoteAddress
            || 'unknown';

  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
  }

  // Parse body
  const body = req.body;
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid request body.' });
  }

  // Validate
  const errors = validatePayload(body);
  if (errors.length > 0) {
    return res.status(422).json({ error: errors.join(', ') });
  }

  // Sanitize fields
  const data = {
    name:      sanitize(body.name,      100),
    email:     sanitize(body.email,     254),
    service:   sanitize(body.service,    50),
    budget:    sanitize(body.budget,     50),
    message:   sanitize(body.message,  5000),
    ip,
    timestamp: new Date().toISOString(),
  };

  // Log to Vercel function logs (always)
  console.log('[contact] submission', {
    name:    data.name,
    email:   data.email,
    service: data.service,
    budget:  data.budget,
    ip:      data.ip,
    ts:      data.timestamp,
  });

  // Fire deliveries in parallel (don't block response on them)
  const deliveries = await Promise.allSettled([
    sendToDiscord(data),
    sendEmail(data),
  ]);

  deliveries.forEach((result, i) => {
    const channel = ['discord', 'email'][i];
    if (result.status === 'rejected') {
      console.error(`[contact/${channel}] rejected:`, result.reason);
    } else if (!result.value.ok) {
      console.warn(`[contact/${channel}] not delivered:`, result.value.reason);
    } else {
      console.log(`[contact/${channel}] delivered OK`);
    }
  });

  return res.status(200).json({
    ok:      true,
    message: "Thanks! We'll get back to you within 24 hours.",
  });
}
