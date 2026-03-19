/**
 * CO3ER · api/chat.js — Secure Gemini AI Proxy
 * Tries multiple models in order if quota/not-found error
 */

const rateMap = new Map();

function checkRate(ip) {
  const now = Date.now();
  const r = rateMap.get(ip) || { n: 0, t: now };
  if (now - r.t > 60000) { r.n = 0; r.t = now; }
  r.n++;
  rateMap.set(ip, r);
  return r.n > 30;
}

// Current valid model IDs for Gemini API v1beta (March 2026)
const MODELS = [
  'gemini-2.0-flash-lite',   // cheapest, highest free quota
  'gemini-2.0-flash',        // standard
  'gemini-1.5-flash-latest', // fallback with -latest suffix
  'gemini-1.5-pro-latest',   // higher quality fallback
];

async function callGemini(apiKey, model, contents, sysText) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: sysText }] },
        contents,
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 1500,
          topP: 0.95
        }
      })
    }
  );
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'unknown';
  if (checkRate(ip)) return res.status(429).json({ error: 'Too many requests, slow down.' });

  // Parse body — manual fallback if Vercel doesn't auto-parse
  let body = req.body;
  if (!body || typeof body === 'string') {
    try {
      const raw = await new Promise((resolve, reject) => {
        let d = '';
        req.on('data', c => d += c);
        req.on('end', () => resolve(d));
        req.on('error', reject);
      });
      body = JSON.parse(raw);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const { messages, systemPrompt } = body || {};
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not set in Vercel environment variables' });
  }

  // Build Gemini contents — must be alternating user/model, starting with user
  let contents = messages.slice(-20).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 6000) }]
  }));

  // Drop leading model messages
  while (contents.length > 0 && contents[0].role === 'model') contents.shift();
  if (contents.length === 0) return res.status(400).json({ error: 'No valid user messages' });

  const sysText = systemPrompt || 'You are Co3er AI, a helpful assistant for developers.';

  // Try each model in order — skip on quota or not-found errors
  let lastError = 'No models available';

  for (const model of MODELS) {
    try {
      const { ok, status, data } = await callGemini(apiKey, model, contents, sysText);

      if (ok) {
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          console.log(`Responded using model: ${model}`);
          return res.status(200).json({ reply });
        }
        lastError = `Empty response from ${model}`;
        continue;
      }

      const errMsg = data?.error?.message || `HTTP ${status}`;
      const errCode = data?.error?.code || status;

      // Quota exceeded or model not found — try next
      if (
        status === 429 ||
        errCode === 429 ||
        errMsg.includes('quota') ||
        errMsg.includes('RESOURCE_EXHAUSTED') ||
        errMsg.includes('not found') ||
        errMsg.includes('not supported')
      ) {
        lastError = `${model}: ${errMsg.slice(0, 80)}`;
        console.warn(`Skipping ${model}: ${errMsg.slice(0, 80)}`);
        continue;
      }

      // Hard error (bad key, invalid request etc) — don't retry
      return res.status(502).json({ error: errMsg });

    } catch (err) {
      lastError = err.message;
      continue;
    }
  }

  return res.status(429).json({
    error: `All AI models are currently rate-limited. Please wait a minute and try again.`
  });
};
