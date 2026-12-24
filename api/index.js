/* Vercel Serverless Function for Homie API — zero dependencies, backed by Upstash Redis / Vercel KV */
process.env.TZ = process.env.TZ || 'Asia/Kolkata';
const https = require('https');
const crypto = require('crypto');
const { createCore } = require('../public/js/core.js');

const DB_KEY = process.env.HOMIE_DB_KEY || 'homie:db:v5';
const KV_URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

/* ---------- Upstash Redis REST helpers ---------- */
async function kvCmd(cmd) {
  if (!KV_URL || !KV_TOKEN) return null;
  const res = await fetch(KV_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cmd)
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Upstash KV ${res.status}: ${txt}`);
  }
  const j = await res.json();
  if (j.error) throw new Error(`Upstash KV error: ${j.error}`);
  return j.result;
}

async function loadState() {
  if (!KV_URL || !KV_TOKEN) return mem;
  const raw = await kvCmd(['GET', DB_KEY]);
  if (!raw) return null;
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch (e) {
    console.error('Failed to parse state from KV:', e.message);
    return null;
  }
}

async function saveState(state) {
  mem = state;
  if (!KV_URL || !KV_TOKEN) return;
  await kvCmd(['SET', DB_KEY, JSON.stringify(state)]);
}

/* ---------- Optional external providers (Razorpay / Twilio / WhatsApp) ---------- */
function postHttps(host, pth, body, headers) {
  return new Promise((res, rej) => {
    const data = typeof body === 'string' ? body : JSON.stringify(body);
    const r = https.request(
      { host, path: pth, method: 'POST', headers: Object.assign({ 'Content-Length': Buffer.byteLength(data) }, headers) },
      x => {
        let b = '';
        x.on('data', c => b += c);
        x.on('end', () => {
          try {
            const j = JSON.parse(b || '{}');
            x.statusCode < 300 ? res(j) : rej(new Error(b));
          } catch (e) { rej(e); }
        });
      }
    );
    r.on('error', rej);
    r.end(data);
  });
}

const E = process.env;
const providers = {};
// On Vercel, keep uploaded images as data URLs inside the JSON state (no writable local filesystem)
providers.storeImage = (dataUrl) => dataUrl;

if (E.RAZORPAY_KEY_ID && E.RAZORPAY_KEY_SECRET) {
  const auth = 'Basic ' + Buffer.from(E.RAZORPAY_KEY_ID + ':' + E.RAZORPAY_KEY_SECRET).toString('base64');
  providers.rzpKey = E.RAZORPAY_KEY_ID;
  providers.createPayment = o => postHttps('api.razorpay.com', '/v1/orders', { amount: o.total * 100, currency: 'INR', receipt: o.id }, { Authorization: auth, 'Content-Type': 'application/json' });
  providers.verifyPayment = (o, b) => {
    if (!b.razorpay_payment_id || !b.razorpay_signature) return false;
    const sig = crypto.createHmac('sha256', E.RAZORPAY_KEY_SECRET).update(o.payment.rzpOrderId + '|' + b.razorpay_payment_id).digest('hex');
    return sig === b.razorpay_signature;
  };
  providers.refund = (o, amount) => postHttps('api.razorpay.com', `/v1/payments/${o.payment.paymentId}/refund`, { amount: amount * 100 }, { Authorization: auth, 'Content-Type': 'application/json' }).then(r => r.id);
}
if (E.TWILIO_SID && E.TWILIO_TOKEN && E.TWILIO_FROM) {
  const auth = 'Basic ' + Buffer.from(E.TWILIO_SID + ':' + E.TWILIO_TOKEN).toString('base64');
  providers.sms = (to, text) => postHttps('api.twilio.com', `/2010-04-01/Accounts/${E.TWILIO_SID}/Messages.json`, new URLSearchParams({ To: '+91' + to, From: E.TWILIO_FROM, Body: text }).toString(), { Authorization: auth, 'Content-Type': 'application/x-www-form-urlencoded' }).then(() => true);
}
if (E.WHATSAPP_TOKEN && E.WHATSAPP_PHONE_ID) {
  providers.whatsapp = (to, text) => postHttps('graph.facebook.com', `/v20.0/${E.WHATSAPP_PHONE_ID}/messages`, { messaging_product: 'whatsapp', to: '91' + to, type: 'text', text: { body: text } }, { Authorization: 'Bearer ' + E.WHATSAPP_TOKEN, 'Content-Type': 'application/json' }).then(() => true);
}

/* ---------- Core instance per invocation cycle ---------- */
let mem = null;
let dirty = false;
let lastTick = 0;
let pendingAsync = [];
let lastEmailError = null;

if (E.BREVO_API_KEY && E.BREVO_FROM_EMAIL) {
  const fromEmail = E.BREVO_FROM_EMAIL.trim();
  const fromName = (E.BREVO_FROM_NAME || 'Homie').trim();
  providers.email = (to, subject, text, html) => {
    const p = fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': E.BREVO_API_KEY.trim(),
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html
      })
    }).then(async res => {
      if (!res.ok) {
        const err = await res.text().catch(() => '');
        lastEmailError = `Brevo ${res.status}: ${err.slice(0, 240)}`;
        console.error(lastEmailError);
        return false;
      }
      lastEmailError = null;
      return true;
    }).catch(err => {
      lastEmailError = `Brevo fetch failed: ${err.message}`;
      console.error(lastEmailError);
      return false;
    });
    pendingAsync.push(p);
    return p;
  };
}
if (E.ADMIN_EMAILS || E.BREVO_FROM_EMAIL) {
  providers.adminEmails = (E.ADMIN_EMAILS || E.BREVO_FROM_EMAIL || '')
    .split(',')
    .map(x => x.trim().toLowerCase())
    .filter(Boolean);
}

const core = createCore({
  load: () => mem,
  save: (s) => { mem = s; dirty = true; },
  emit: () => { /* Serverless functions cannot hold global SSE maps; clients auto-refresh every 20s */ },
  providers,
  mode: 'server',
  demo: E.HOMIE_DEMO !== '0'
});

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try { return Promise.resolve(req.body ? JSON.parse(req.body) : null); } catch (_) { return Promise.resolve(null); }
  }
  return new Promise((resolve) => {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 12e6) req.destroy(); });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : null); } catch (_) { resolve(null); }
    });
    req.on('error', () => resolve(null));
  });
}

module.exports = async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  // Handle Vercel rewrite forwarding /api/<path> -> /api/index.js?__path=<path>
  if (url.searchParams.has('__path')) {
    const rawPath = url.searchParams.get('__path') || '';
    url.searchParams.delete('__path');
    url.pathname = '/api/' + rawPath.replace(/^\/+/, '');
  } else if (url.pathname === '/health') {
    url.pathname = '/api/health';
  }
  res.setHeader('X-Homie-Store', (KV_URL && KV_TOKEN) ? 'upstash-kv' : 'memory');

  // Lightweight SSE endpoint for serverless (avoids hanging function timeouts; clients use 20s auto-refresh)
  if (url.pathname === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'close'
    });
    res.write('retry: 20000\n: ok\n\n');
    return res.end();
  }

  // Health check endpoint to verify KV connectivity quickly
  if (url.pathname === '/api/health' || url.pathname === '/health') {
    const kvConfigured = !!(KV_URL && KV_TOKEN);
    let kvOk = false;
    let errMsg = null;
    if (kvConfigured) {
      try {
        const pong = await kvCmd(['PING']);
        kvOk = pong === 'PONG';
      } catch (e) {
        errMsg = e.message;
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      ok: true,
      kvConfigured,
      kvOk,
      emailConfigured: !!providers.email,
      hasBrevoKey: !!(E.BREVO_API_KEY && E.BREVO_API_KEY.trim()),
      hasBrevoFrom: !!(E.BREVO_FROM_EMAIL && E.BREVO_FROM_EMAIL.trim()),
      lastEmailError,
      error: errMsg,
      demo: E.HOMIE_DEMO !== '0'
    }));
  }

  if (!url.pathname.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }

  try {
    mem = await loadState();
    dirty = false;
    pendingAsync = [];

    // Ensure core initializes/seeds when KV is empty
    const nowTs = Date.now();
    if (!mem || mem.v !== 5) {
      core.now();
    } else if (nowTs - lastTick > 15000) {
      lastTick = nowTs;
      core.tick();
    }

    if ((providers.sms || providers.email) && E.HOMIE_DEV_OTP !== '1' && mem && mem.settings && mem.settings.devOtp) {
      mem.settings.devOtp = false;
      dirty = true;
    }

    const json = await readBody(req);
    const token = (req.headers.authorization || '').replace(/^Bearer /, '') || null;
    const r = await core.api(req.method, url.pathname.slice(4) + url.search, json, token);
    if (r.debug) console.error(r.debug);

    // Always await Redis write and any outbound OTP email before returning on serverless
    if (pendingAsync.length) {
      await Promise.allSettled(pendingAsync);
      pendingAsync = [];
    }
    if (dirty && mem) {
      await saveState(mem);
      dirty = false;
    }

    if (url.pathname === '/api/admin/export' && r.status === 200) {
      res.writeHead(200, { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="homie-order-log.csv"' });
      return res.end(r.data.csv);
    }

    res.writeHead(r.status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(r.data));
  } catch (e) {
    console.error('Homie API error:', e);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: e.message || 'Internal server error' }));
  }
};
