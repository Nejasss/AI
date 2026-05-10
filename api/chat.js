// api/chat.js
// Vercel Serverless Function — NVIDIA NIM Proxy
// Menghindari CORS dengan forward request dari server side

export default async function handler(req, res) {
  // ── CORS Headers ──
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Api-Key');

  // Preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // ── Ambil API Key dari header (dikirim frontend) ──
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || !apiKey.startsWith('nvapi-')) {
    return res.status(401).json({ error: 'Invalid or missing NVIDIA API key. Must start with nvapi-' });
  }

  // ── Validasi body ──
  const { model, messages, max_tokens, temperature, top_p } = req.body || {};

  if (!model || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Missing required fields: model, messages' });
  }

  // ── Forward ke NVIDIA NIM API ──
  try {
    const nimRes = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: max_tokens || 1024,
        temperature: temperature ?? 0.7,
        top_p: top_p ?? 0.95,
        stream: false,
      }),
    });

    // Forward status + body dari NVIDIA langsung
    const data = await nimRes.json();

    if (!nimRes.ok) {
      return res.status(nimRes.status).json({
        error: data?.detail || data?.message || `NVIDIA API error: ${nimRes.status}`,
        raw: data,
      });
    }

    return res.status(200).json(data);

  } catch (err) {
    console.error('[NIM Proxy Error]', err);
    return res.status(500).json({
      error: `Proxy internal error: ${err.message}`,
    });
  }
}
