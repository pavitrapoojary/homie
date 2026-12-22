#!/usr/bin/env node
/* Homie server: zero dependencies. Run `node server.js` and open http://localhost:3000 */
process.env.TZ = process.env.TZ || 'Asia/Kolkata';
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { createCore } = require('./public/js/core.js');

const PORT = +process.env.PORT || 3000;
const IS_VERCEL = !!process.env.VERCEL;
const DATA = path.join(__dirname, 'data'), DB = path.join(DATA, 'db.json'), UP = path.join(DATA, 'uploads');
if (!IS_VERCEL) {
  try { fs.mkdirSync(UP, { recursive: true }); } catch (e) { console.warn('Uploads dir unavailable:', e.message); }
}

/* If Vercel auto-bundles server.js as a serverless function, delegate directly to api/index.js */
if (IS_VERCEL) {
  const apiHandler = require('./api/index.js');
  module.exports = (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/health') {
      req.url = '/api/health';
      return apiHandler(req, res);
    }
    if (url.pathname.startsWith('/api/')) {
      return apiHandler(req, res);
    }
    // Serve static files from public/ cleanly as a fallback
    const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
    let p = decodeURIComponent(url.pathname);
    if (p === '/playground/customer' || p === '/playground/cook' || p === '/playground/admin') {
      res.writeHead(302, { Location: '/playground.html?role=' + p.split('/').pop() });
      return res.end();
    }
    const alias = { '/': '/index.html', '/demo': '/demo.html', '/playground': '/playground.html', '/customer': '/customer.html', '/cook': '/cook.html', '/admin': '/admin.html' };
    p = alias[p] || p;
    if (/^\/k\/[\w-]+$/.test(p)) p = '/customer.html';
    const file = path.join(__dirname, 'public', path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
    if (!file.startsWith(path.join(__dirname, 'public'))) { res.writeHead(403); return res.end(); }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': /\.(png|svg|jpg|webp)$/.test(file) ? 'public, max-age=86400' : 'no-cache' });
      fs.createReadStream(file).pipe(res);
    });
  };
  return;
}

/* ---------- persistence ---------- */
let mem = null, timer = null;
try { mem = JSON.parse(fs.readFileSync(DB, 'utf8')); } catch (e) { mem = null; }
function writeNow() {
  if (!mem) return;
  const tmp = DB + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(mem));
  fs.renameSync(tmp, DB);
}
function save(s) {
  mem = s; clearTimeout(timer);
  timer = setTimeout(writeNow, 300);
}
process.on('SIGINT', () => { clearTimeout(timer); writeNow(); process.exit(0); });
process.on('SIGTERM', () => { clearTimeout(timer); writeNow(); process.exit(0); });

/* ---------- optional providers (set env vars to switch on) ---------- */
function post(host, pth, body, headers) {
  return new Promise((res, rej) => {
    const data = typeof body === 'string' ? body : JSON.stringify(body);
    const r = https.request({ host, path: pth, method: 'POST', headers: Object.assign({ 'Content-Length': Buffer.byteLength(data) }, headers) }, x => {
      let b = ''; x.on('data', c => b += c); x.on('end', () => { try { const j = JSON.parse(b || '{}'); x.statusCode < 300 ? res(j) : rej(new Error(b)); } catch (e) { rej(e); } });
    });
    r.on('error', rej); r.end(data);
  });
}
const E = process.env, providers = {};
providers.storeImage = (dataUrl) => {
  const m = /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,(.+)$/.exec(dataUrl); if (!m) return dataUrl;
  const ext = { 'svg+xml': 'svg', jpeg: 'jpg' }[m[1]] || m[1];
  const name = crypto.randomBytes(9).toString('hex') + '.' + ext;
  fs.writeFileSync(path.join(UP, name), Buffer.from(m[2], 'base64'));
  return '/uploads/' + name;
};
if (E.RAZORPAY_KEY_ID && E.RAZORPAY_KEY_SECRET) {
  const auth = 'Basic ' + Buffer.from(E.RAZORPAY_KEY_ID + ':' + E.RAZORPAY_KEY_SECRET).toString('base64');
  providers.rzpKey = E.RAZORPAY_KEY_ID;
  providers.createPayment = o => post('api.razorpay.com', '/v1/orders', { amount: o.total * 100, currency: 'INR', receipt: o.id }, { Authorization: auth, 'Content-Type': 'application/json' });
  providers.verifyPayment = (o, b) => {
    if (!b.razorpay_payment_id || !b.razorpay_signature) return false;
    const sig = crypto.createHmac('sha256', E.RAZORPAY_KEY_SECRET).update(o.payment.rzpOrderId + '|' + b.razorpay_payment_id).digest('hex');
    return sig === b.razorpay_signature;
  };
  providers.refund = (o, amount) => post('api.razorpay.com', `/v1/payments/${o.payment.paymentId}/refund`, { amount: amount * 100 }, { Authorization: auth, 'Content-Type': 'application/json' }).then(r => r.id);
  console.log('Payments: Razorpay (UPI first)');
} else console.log('Payments: simulated UPI (set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET for real payments)');
if (E.TWILIO_SID && E.TWILIO_TOKEN && E.TWILIO_FROM) {
  const auth = 'Basic ' + Buffer.from(E.TWILIO_SID + ':' + E.TWILIO_TOKEN).toString('base64');
  providers.sms = (to, text) => post('api.twilio.com', `/2010-04-01/Accounts/${E.TWILIO_SID}/Messages.json`, new URLSearchParams({ To: '+91' + to, From: E.TWILIO_FROM, Body: text }).toString(), { Authorization: auth, 'Content-Type': 'application/x-www-form-urlencoded' }).then(() => true);
  console.log('SMS: Twilio');
}
if (E.WHATSAPP_TOKEN && E.WHATSAPP_PHONE_ID) {
  providers.whatsapp = (to, text) => post('graph.facebook.com', `/v20.0/${E.WHATSAPP_PHONE_ID}/messages`, { messaging_product: 'whatsapp', to: '91' + to, type: 'text', text: { body: text } }, { Authorization: 'Bearer ' + E.WHATSAPP_TOKEN, 'Content-Type': 'application/json' }).then(() => true);
  console.log('WhatsApp: Cloud API');
}

/* ---------- live updates (Server-Sent Events) ---------- */
const streams = new Map(); // userId -> Set(res)
let core;
function emit(evt) {
  const line = 'data: ' + JSON.stringify(evt) + '\n\n';
  const send = set => { for (const r of set) { try { r.write(line); } catch (e) { set.delete(r); } } };
  if (evt.to === '*') { for (const [k, set] of streams) { send(set); if (!set.size) streams.delete(k); } }
  else { const set = streams.get(evt.to); if (set) { send(set); if (!set.size) streams.delete(evt.to); } }
}
core = createCore({ load: () => mem, save, emit, providers, mode: 'server', demo: E.HOMIE_DEMO !== '0' });
core.now();
if (providers.sms && E.HOMIE_DEV_OTP !== '1' && mem) { mem.settings.devOtp = false; save(mem); }
setInterval(() => core.tick(), 15000);

/* ---------- http ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
function serveFile(res, file, cache) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': cache ? 'public, max-age=86400' : 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/stream') {
    const r = core.api('GET', '/me', null, url.searchParams.get('token'));
    return r.then(x => {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write('retry: 3000\n\n');
      const id = x.status === 200 ? x.data.id : 'anon-' + Math.random();
      if (!streams.has(id)) streams.set(id, new Set()); streams.get(id).add(res);
      const ping = setInterval(() => res.write(': ping\n\n'), 25000);
      req.on('close', () => { clearInterval(ping); const s = streams.get(id); if (s) { s.delete(res); if (!s.size) streams.delete(id); } });
    });
  }
  if (url.pathname.startsWith('/api/')) {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 12e6) req.destroy(); });
    req.on('end', async () => {
      let json = null; try { json = body ? JSON.parse(body) : null; } catch (e) { }
      const token = (req.headers.authorization || '').replace(/^Bearer /, '') || null;
      const r = await core.api(req.method, url.pathname.slice(4) + url.search, json, token);
      if (r.debug) console.error(r.debug);
      if (url.pathname === '/api/admin/export' && r.status === 200) {
        res.writeHead(200, { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="homie-order-log.csv"' }); return res.end(r.data.csv);
      }
      res.writeHead(r.status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(r.data));
    });
    return;
  }
  if (url.pathname.startsWith('/uploads/')) return serveFile(res, path.join(UP, path.basename(url.pathname)), true);
  let p = decodeURIComponent(url.pathname);
  if (p === '/playground/customer' || p === '/playground/cook' || p === '/playground/admin') {
    const role = p.split('/').pop();
    res.writeHead(302, { Location: '/playground.html?role=' + role });
    return res.end();
  }
  const alias = { '/': '/index.html', '/demo': '/demo.html', '/playground': '/playground.html', '/customer': '/customer.html', '/cook': '/cook.html', '/admin': '/admin.html' };
  p = alias[p] || p;
  if (/^\/k\/[\w-]+$/.test(p)) p = '/customer.html'; // shared kitchen link
  const file = path.join(__dirname, 'public', path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  if (!file.startsWith(path.join(__dirname, 'public'))) { res.writeHead(403); return res.end(); }
  serveFile(res, file, /\.(png|svg|jpg|webp)$/.test(file));
}).listen(PORT, () => console.log(`\nHomie is running:\n  Customer app  http://localhost:${PORT}/customer\n  Cook app      http://localhost:${PORT}/cook\n  Admin         http://localhost:${PORT}/admin\n  All three     http://localhost:${PORT}/\n`));
