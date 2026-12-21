/* Shared runtime for all three apps: API client, live updates, sounds, haptics, house animation, UI components */
(function () {
  'use strict';
  const C = window.HomieCore;
  const H = window.Homie = { C, mode: 'local' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  H.esc = esc;
  H.$ = (s, r) => (r || document).querySelector(s);
  H.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- storage (safe; isolated in-memory inside /demo sandbox) ---------- */
  function getDemoSandbox() { try { return (window.parent && window.parent !== window && window.parent.__homieDemoSandbox) || null; } catch (e) { return null; } }
  const mem = {};
  const LS = {
    get(k) { const sb = getDemoSandbox(); if (sb) return sb.getStore(k); try { return localStorage.getItem(k); } catch (e) { return mem[k] ?? null; } },
    set(k, v) { const sb = getDemoSandbox(); if (sb) { sb.setStore(k, v); return; } try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; if (e && e.name === 'QuotaExceededError') H.toast && H.toast('Storage is full. Run the server version for photos.'); } },
    del(k) { const sb = getDemoSandbox(); if (sb) { sb.delStore(k); return; } try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  H.store = LS;

  /* ---------- API ---------- */
  let core = null, bc = null; const listeners = new Set();
  H.role = document.body.dataset.role;
  H.token = () => { const sb = getDemoSandbox(); return sb ? sb.getToken(H.role) : LS.get('homie.token.' + H.role); };
  H.setToken = t => { const sb = getDemoSandbox(); if (sb) { sb.setToken(H.role, t); return; } t ? LS.set('homie.token.' + H.role, t) : LS.del('homie.token.' + H.role); };
  H.init = async function () {
    const sb = getDemoSandbox();
    if (sb) {
      // Isolated per-tab sandbox inside /demo: never hits server /admin/reset or real localStorage
      H.mode = 'local';
      core = sb.getCore();
    } else {
      try {
        const ctl = new AbortController(); setTimeout(() => ctl.abort(), 1500);
        const r = await fetch('/api/ping', { signal: ctl.signal });
        if (r.ok) { const j = await r.json(); if (j.ok) H.mode = 'server'; }
      } catch (e) { }
      if (H.mode === 'local') {
        try { bc = new BroadcastChannel('homie'); bc.onmessage = e => deliver(e.data); } catch (e) { }
        core = C.createCore({
          load: () => { const raw = LS.get('homie.db'); try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; } },
          save: s => LS.set('homie.db', JSON.stringify(s)),
          emit: evt => { deliver(evt); try { bc && bc.postMessage(evt); } catch (e) { } },
          mode: 'local'
        });
        setInterval(() => core.tick(), 10000);
      }
    }
    H.meta = await H.api('GET', '/meta');
    window.addEventListener('online', () => H.offline(false)); window.addEventListener('offline', () => H.offline(true));
    if (!navigator.onLine && H.mode === 'server') H.offline(true);
    document.addEventListener('pointerdown', H.unlockAudio, { once: true });
    if (H.mode === 'local' && LS.get('homie.reduce') === '1') document.body.classList.add('reduce');
  };
  const isDataMutation = (m, p) => m !== 'GET' && !/^\/(events|notes\/read|auth\/otp|auth\/verify|locate|cook\/orders\/[^/]+\/cooked)(\?|$)/.test(p);
  H.api = async function (method, path, body) {
    const sb = getDemoSandbox();
    if (sb && core && core !== sb.getCore()) return new Promise(() => { });
    let r;
    if (H.mode === 'server') {
      try {
        const res = await fetch('/api' + path, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, H.token() ? { Authorization: 'Bearer ' + H.token() } : {}), body: body ? JSON.stringify(body) : undefined });
        r = { status: res.status, data: await res.json() };
        if (r.status === 200 && isDataMutation(method, path) && inDemoHost()) H.broadcastDemoChange();
      } catch (e) { r = { status: 0, data: { error: navigator.onLine ? "We couldn't load this. Try again." : "No internet. We'll reconnect as soon as we can." } }; }
    } else r = await core.api(method, path, body ? JSON.parse(JSON.stringify(body)) : null, H.token());
    if (sb && core && core !== sb.getCore()) return new Promise(() => { });
    if (r.status !== 200) {
      if (r.status === 401 && H.token() && !sb) { H.setToken(null); H.onLogout && H.onLogout(); }
      const e = new Error(r.data.error || "We couldn't load this. Try again."); e.status = r.status; e.data = r.data; throw e;
    }
    return r.data;
  };
  H.now = () => H.mode === 'local' ? core.now() : Date.now() + (H.offset || 0);
  H.event = (name, data) => H.api('POST', '/events', { name, data, anon: H.anonId() }).catch(() => { });
  H.anonId = () => { let a = LS.get('homie.anon'); if (!a) { a = 'anon-' + Math.random().toString(36).slice(2, 10); LS.set('homie.anon', a); } return a; };

  /* ---------- live updates ---------- */
  let es = null, myId = null, demoBC = null, sbUnsub = null;
  function inDemoHost() { try { return window.parent && window.parent !== window && !!window.parent.__homieDemo; } catch (e) { return false; } }
  function getDemoBC() {
    if (!demoBC && 'BroadcastChannel' in window) {
      demoBC = new BroadcastChannel('homie_demo_evt');
      demoBC.onmessage = e => deliver(e.data);
    }
    return demoBC;
  }
  function deliver(evt) {
    if (!evt) return;
    if (evt.to !== '*' && evt.to !== myId) return;
    if (evt.roles && !evt.roles.includes(H.role)) return;
    listeners.forEach(fn => { try { fn(evt); } catch (e) { console.error(e); } });
  }
  H.listen = function (userId, fn) {
    myId = userId; listeners.clear(); listeners.add(fn);
    const sb = getDemoSandbox();
    if (sb) {
      if (sbUnsub) { sbUnsub(); sbUnsub = null; }
      sbUnsub = sb.subscribe(deliver);
      return;
    }
    if (H.mode === 'server') {
      if (es) { es.close(); es = null; }
      if (inDemoHost()) {
        // Avoid exhausting the browser's 6-connection HTTP/1.1 limit across 3 iframes in /demo
        getDemoBC();
        return;
      }
      es = new EventSource('/api/stream?token=' + encodeURIComponent(H.token() || ''));
      es.onmessage = e => { try { deliver(JSON.parse(e.data)); } catch (x) { } };
    }
  };
  H.broadcastDemoChange = () => {
    const sb = getDemoSandbox();
    if (sb) { sb.emit({ to: '*', type: 'change' }); return; }
    try { const ch = getDemoBC(); ch && ch.postMessage({ to: '*', type: 'change' }); } catch (e) { }
  };
  // keep server clock offset (demo clock) in sync
  H.syncClock = async () => { if (H.mode === 'server') { const m = await H.api('GET', '/ping'); H.offset = m.now - Date.now(); } };

  /* ---------- sound (4.7 brief: steel tiffin lid tap + warm rising chime) ---------- */
  let ac = null;
  H.unlockAudio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } };
  function note(f, t, dur, vol, type) {
    const o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator(), g2 = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 4; // marimba-like overtone
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(vol * 0.18, t + 0.003); g2.gain.exponentialRampToValueAtTime(0.0005, t + dur * 0.35);
    o.connect(g).connect(ac.destination); o2.connect(g2).connect(ac.destination); o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur);
  }
  function lid(t, vol) {
    const len = Math.floor(ac.sampleRate * 0.05), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 4; g.gain.value = vol;
    src.connect(bp).connect(g).connect(ac.destination); src.start(t);
    [2350, 3710, 5120].forEach((f, i) => note(f, t, 0.09 - i * 0.02, vol * 0.08, 'sine'));
  }
  const SOUNDS = {
    homie_tap: t => { lid(t, .5); note(523.25, t + .12, .32, .22); note(783.99, t + .3, .38, .2); },
    homie_ready: t => { lid(t, .5); note(523.25, t + .12, .3, .22); note(783.99, t + .3, .3, .2); note(1046.5, t + .48, .5, .2); },
    homie_order: t => { lid(t, .58); note(523.25, t + .1, .28, .2); note(659.25, t + .22, .28, .2); note(783.99, t + .34, .42, .22); note(1046.5, t + .48, .38, .12); },
    homie_fav: t => { lid(t, .32); note(783.99, t + .07, .22, .16); note(987.77, t + .17, .3, .16); },
    homie_order_loud: t => { for (let r = 0; r < 2; r++) { const s = t + r * 0.95; lid(s, .9); note(523.25, s + .1, .3, .42, 'triangle'); note(783.99, s + .26, .3, .42, 'triangle'); note(1046.5, s + .42, .45, .42, 'triangle'); } },
    homie_ok: t => note(1318.5, t, .12, .12)
  };
  H.soundsOn = () => LS.get('homie.sounds.' + H.role) !== '0';
  H.play = function (name, force) {
    if (!name || (!force && !H.soundsOn()) || !SOUNDS[name]) return;
    try {
      H.unlockAudio();
      if (!ac) return;
      const run = () => { try { SOUNDS[name](ac.currentTime + 0.02); } catch (e) { } };
      if (ac.state === 'suspended') ac.resume().then(run).catch(() => { });
      else run();
    } catch (e) { }
  };
  H.haptic = kind => { try { navigator.vibrate && navigator.vibrate({ light: 10, medium: 20, success: 35, warning: [30, 60, 30], ready: [40, 80, 40], order: [400, 120, 120, 120, 400] }[kind] || 10); } catch (e) { } };

  /* ---------- the house (matches the Homie logo: open rounded roof, nestled chimney, 2x2 window, heart steam swirl, warm arc) ---------- */
  const HEART = 'M0 6 C-7 0 -9 -6 -5 -9 C-2 -11 0 -9 0 -7 C0 -9 2 -11 5 -9 C9 -6 7 0 0 6Z';
  const LOGO_HEART = 'M167 98 C166 90 175 84 186 76 C199 66 203 52 194 46 C185 40 175 47 171 57 C171 45 162 36 153 41 C143 47 146 63 158 75 C163 80 165 82 162 84';
  H.houseSVG = function (state, cls, anim) {
    return `<div class="house ${cls || ''} s-${state} ${anim === false ? '' : 'anim draw'}" role="img" aria-label="${esc(H.houseLabel(state))}"><svg viewBox="0 0 240 220" aria-hidden="true">
      <circle class="glow" cx="120" cy="140" r="46"/>
      <g class="steam">
        <path class="wisp w1" d="M167 100 C164 90 173 83 169 72"/>
        <path class="wisp w2" d="M167 100 C174 91 163 81 171 67"/>
        <path class="lheart" d="${LOGO_HEART}"/>
      </g>
      <g class="roofg">
        <rect class="chim" x="155" y="102" width="24" height="32" rx="6"/>
        <path class="ln roof" d="M36 146 Q41 148 49 143 L109 107 Q120 100 131 107 L191 143 Q199 148 204 146"/>
      </g>
      <path class="arc" d="M54 196 Q120 174 186 196"/>
      <rect class="inside" x="99" y="124" width="42" height="42" rx="7"/>
      <g class="win">
        <g class="lp">
          <rect class="pane" x="99" y="124" width="18" height="18" rx="4.5"/>
          <rect class="pane" x="99" y="148" width="18" height="18" rx="4.5"/>
        </g>
        <g class="rp">
          <rect class="pane" x="123" y="124" width="18" height="18" rx="4.5"/>
          <rect class="pane" x="123" y="148" width="18" height="18" rx="4.5"/>
        </g>
      </g>
      <g transform="translate(120 144) scale(2)"><path class="hrt bh" d="${HEART}"/></g>
      <g transform="translate(120 128)"><path class="hrt sh sh1" d="${HEART}"/><path class="hrt sh sh2" d="${HEART}"/><path class="hrt sh sh3" d="${HEART}"/></g>
    </svg></div>`;
  };
  H.houseLabel = s => ({ waiting: 'Waiting for the cook. Window is dark.', confirmed: 'Confirmed. Window is lit.', cooking: 'Cooking. Steam is rising.', ready: 'Ready. Window is open.', collected: 'Collected. Window is lit.', declined: 'Not accepted. Window is dark.' }[s] || 'Homie');
  H.setHouse = function (el, state) {
    if (!el) return; const h = el.classList.contains('house') ? el : el.querySelector('.house'); if (!h) return;
    if (h.classList.contains('s-' + state)) return;
    h.className = h.className.replace(/\bs-\w+/g, '').replace(/\banim\b|\bdraw\b/g, '').trim() + ' s-' + state;
    void h.offsetWidth; h.classList.add('anim'); h.setAttribute('aria-label', H.houseLabel(state));
  };

  /* ---------- small illustrations (6 for MVP) ---------- */
  const ILL = {
    house: H.houseSVG('confirmed', 's96', false),
    thali: '<svg viewBox="0 0 96 96" class="ill"><circle cx="48" cy="52" r="36" fill="#FDF9E7" stroke="#3B5321" stroke-width="3"/><circle cx="48" cy="52" r="12" fill="#F7B127" stroke="#3B5321" stroke-width="2.5"/><circle cx="28" cy="40" r="8" fill="#FBE3A0" stroke="#3B5321" stroke-width="2.5"/><circle cx="68" cy="40" r="8" fill="#6B8E3A" stroke="#3B5321" stroke-width="2.5"/><circle cx="34" cy="70" r="8" fill="#FFF1CC" stroke="#3B5321" stroke-width="2.5"/><circle cx="62" cy="70" r="8" fill="#F7B127" stroke="#3B5321" stroke-width="2.5"/><path d="M48 12c-3-5 3-8 3-3" stroke="#FD4754" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    tiffin: '<svg viewBox="0 0 96 96" class="ill"><path d="M34 20 Q48 6 62 20" fill="none" stroke="#3B5321" stroke-width="3"/><rect x="28" y="22" width="40" height="18" rx="5" fill="#FBE3A0" stroke="#3B5321" stroke-width="3"/><rect x="28" y="42" width="40" height="18" rx="5" fill="#F7B127" stroke="#3B5321" stroke-width="3"/><rect x="28" y="62" width="40" height="18" rx="5" fill="#FBE3A0" stroke="#3B5321" stroke-width="3"/><path d="M24 30v42M72 30v42" stroke="#3B5321" stroke-width="3" stroke-linecap="round"/></svg>',
    pot: '<svg viewBox="0 0 96 96" class="ill"><path d="M20 46h56v18a16 16 0 0 1-16 16H36a16 16 0 0 1-16-16z" fill="#F7B127" stroke="#3B5321" stroke-width="3"/><rect x="16" y="40" width="64" height="8" rx="4" fill="#FBE3A0" stroke="#3B5321" stroke-width="3"/><path d="M38 32c-5-6 5-9 0-16M50 32c-5-6 5-9 0-16M62 32c-5-6 5-9 0-16" stroke="#FD4754" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    doors: '<svg viewBox="0 0 96 96" class="ill"><path d="M8 80h80" stroke="#3B5321" stroke-width="3"/><rect x="12" y="38" width="20" height="42" rx="3" fill="#FBE3A0" stroke="#3B5321" stroke-width="3"/><rect x="38" y="30" width="20" height="50" rx="3" fill="#F7B127" stroke="#3B5321" stroke-width="3"/><rect x="64" y="38" width="20" height="42" rx="3" fill="#FBE3A0" stroke="#3B5321" stroke-width="3"/><circle cx="28" cy="60" r="2" fill="#3B5321"/><circle cx="54" cy="56" r="2" fill="#3B5321"/><circle cx="80" cy="60" r="2" fill="#3B5321"/><path d="M48 20c-4-4 0-8 4-5" stroke="#FD4754" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    pin: '<svg viewBox="0 0 96 96" class="ill"><path d="M48 86s-26-24-26-44a26 26 0 0 1 52 0c0 20-26 44-26 44z" fill="#FBE3A0" stroke="#3B5321" stroke-width="3"/><path d="M34 46l14-11 14 11" fill="none" stroke="#3B5321" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="43" y="44" width="10" height="10" rx="2" fill="#F7B127"/></svg>'
  };
  H.ill = n => ILL[n] || '';

  /* ---------- formatting ---------- */
  H.fmtTime = C.fmtTime; H.fmtSlot = C.fmtSlot; H.rupees = C.rupees;
  H.dayLabel = dk => C.dayLabel(dk, H.now());
  H.countdown = function (ts) {
    let m = Math.max(0, Math.round((ts - H.now()) / 60000)); const h = Math.floor(m / 60); m %= 60;
    return h ? `${h}h ${m}m` : `${m}m`;
  };
  H.km = d => d == null ? '' : (d < 10 ? d.toFixed(1) : Math.round(d)) + ' km';
  H.walk = d => d != null && d <= 1.5 ? ` · ${Math.max(1, Math.round(d * 12))} min walk` : '';
  H.ago = ts => { const m = Math.round((H.now() - ts) / 60000); return m < 60 ? m + ' min' : m < 1440 ? Math.floor(m / 60) + ' h' : Math.floor(m / 1440) + ' d'; };
  H.clock = ts => H.fmtTime(ts);
  H.dt = ts => ts ? `${H.dayLabel(C.dateKey(ts))}, ${H.fmtTime(ts)}` : '—';
  H.vegMark = v => `<span class="veg ${v ? '' : 'non'}" role="img" aria-label="${v ? 'Veg' : 'Non-veg'}"></span>`;
  H.icon = (n, w) => `<i class="ph${w ? '-' + w : ''} ph-${n}" aria-hidden="true"></i>`;

  /* ---------- toast, sheet, dialog ---------- */
  let toastT = null;
  H.toast = function (msg, opt) {
    H.$$('.toast').forEach(x => x.remove()); clearTimeout(toastT);
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = (opt && opt.heart ? '<i class="ph-fill ph-heart hp"></i>' : '') + esc(msg);
    document.body.appendChild(t); toastT = setTimeout(() => t.remove(), (opt && opt.ms) || 3000);
  };
  H.sheet = function (html, opt) {
    opt = opt || {};
    const scrim = document.createElement('div'); scrim.className = 'scrim';
    const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    sh.innerHTML = '<div class="grab"></div>' + html;
    document.body.append(scrim, sh);
    let closed = false;
    const close = (v) => { if (closed) return; closed = true; sh.classList.add('closing'); scrim.classList.add('closing'); setTimeout(() => { sh.remove(); scrim.remove(); }, 200); opt.onClose && opt.onClose(v); };
    if (!opt.locked) scrim.onclick = () => close();
    // drag down to close
    let y0 = null; const g = sh.querySelector('.grab');
    sh.addEventListener('touchstart', e => { if (sh.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
    sh.addEventListener('touchmove', e => { if (y0 == null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = `translate(-50%, ${dy}px)`; }, { passive: true });
    sh.addEventListener('touchend', e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (dy > 100 && !opt.locked) close(); else sh.style.transform = ''; });
    g.onclick = () => !opt.locked && close();
    const api = { el: sh, close };
    opt.mount && opt.mount(sh, api);
    return api;
  };
  H.dialog = function (o) {
    return new Promise(res => {
      const scrim = document.createElement('div'); scrim.className = 'scrim';
      const d = document.createElement('div'); d.className = 'dialog'; d.setAttribute('role', 'alertdialog');
      d.innerHTML = `<h2>${esc(o.title)}</h2>${o.sub ? `<p class="bodyL mt8">${esc(o.sub)}</p>` : ''}${o.html || ''}<div class="col mt24">${o.buttons.map((b, i) => `<button class="btn ${b.kind || 'primary'}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>`;
      document.body.append(scrim, d);
      const done = v => { d.remove(); scrim.remove(); res(v); };
      scrim.onclick = () => done(null);
      d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => done(o.buttons[+b.dataset.i].value ?? +b.dataset.i));
      o.mount && o.mount(d);
    });
  };
  H.closeAll = () => H.$$('.sheet, .scrim, .dialog').forEach(x => x.remove());
  H.offline = function (on) {
    let b = H.$('.offline');
    if (on && !b) { b = document.createElement('div'); b.className = 'offline'; b.textContent = "No internet. We'll reconnect as soon as we can."; document.body.appendChild(b); }
    if (!on && b) b.remove();
  };
  H.busy = async function (btn, fn) {
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }
    try { return await fn(); } finally { if (btn && btn.isConnected) { btn.classList.remove('loading'); btn.disabled = false; } }
  };
  H.err = e => { H.toast(e.message || "We couldn't load this. Try again."); H.haptic('warning'); };

  /* in-app notification banner + system notification */
  H.banner = function (text, onTap) {
    H.$$('.banner-note').forEach(x => x.remove());
    const b = document.createElement('div'); b.className = 'banner-note'; b.setAttribute('role', 'alert');
    b.innerHTML = `<img src="img/icon-192.png" alt="" style="width:32px;height:32px;border-radius:8px"><div class="grow"><div class="label">Homie</div><div class="body" style="color:var(--ink)">${esc(text)}</div></div>`;
    b.onclick = () => { b.remove(); onTap && onTap(); };
    document.body.appendChild(b); setTimeout(() => b.remove(), 6000);
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') { try { new Notification('Homie', { body: text, icon: 'img/icon-192.png', tag: 'homie' }); } catch (e) { } }
  };
  H.askNotify = () => { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) { } };

  /* ---------- OTP boxes ---------- */
  H.otpBoxes = function (el, onDone) {
    el.innerHTML = Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" autocomplete="${i ? 'off' : 'one-time-code'}" maxlength="${i ? 1 : 6}" aria-label="Digit ${i + 1}">`).join('');
    const ins = H.$$('input', el);
    const val = () => ins.map(i => i.value).join('');
    ins.forEach((inp, i) => {
      inp.addEventListener('input', () => {
        const v = inp.value.replace(/\D/g, '');
        if (v.length > 1) { v.split('').slice(0, 6 - i).forEach((c, j) => ins[i + j].value = c); ins[Math.min(5, i + v.length - 1)].focus(); }
        else { inp.value = v; if (v && i < 5) ins[i + 1].focus(); }
        if (val().length === 6) onDone(val());
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && i) { ins[i - 1].value = ''; ins[i - 1].focus(); } });
    });
    // auto-read via WebOTP where supported
    if ('OTPCredential' in window) { try { const ac2 = new AbortController(); navigator.credentials.get({ otp: { transport: ['sms'] }, signal: ac2.signal }).then(o => { if (o && o.code) { o.code.split('').forEach((c, j) => ins[j] && (ins[j].value = c)); onDone(o.code); } }).catch(() => { }); } catch (e) { } }
    setTimeout(() => ins[0].focus(), 50);
    return { clear() { ins.forEach(i => i.value = ''); ins[0].focus(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }, fill(c) { c.split('').forEach((x, j) => ins[j].value = x); } };
  };

  /* ---------- images ---------- */
  H.pickImage = function (opt) {
    return new Promise(res => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = opt && opt.pdf ? 'image/*,application/pdf' : 'image/*';
      if (opt && opt.capture) i.setAttribute('capture', opt.capture);
      i.onchange = () => { const f = i.files[0]; if (!f) return res(null); H.compress(f, opt && opt.max).then(res); };
      i.click();
    });
  };
  H.compress = function (file, max) {
    max = max || (H.mode === 'local' ? 640 : 1280);
    return new Promise((res) => {
      if (file.type === 'application/pdf') { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); return; }
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        let out = c.toDataURL('image/webp', .78); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', .8);
        URL.revokeObjectURL(url); res(out);
      };
      img.onerror = () => res(null); img.src = url;
    });
  };
  /* camera with framing overlay; falls back to file picker */
  H.camera = function (opt) {
    opt = opt || {};
    return new Promise(res => {
      let stream = null;
      const sh = H.sheet(`<h2>${esc(opt.title || 'Take a photo')}</h2><div class="camframe mt12"><video playsinline autoplay muted></video>${opt.ring ? '<div class="ring"></div>' : ''}${opt.overlay ? `<div class="over">${esc(opt.overlay)}</div>` : ''}</div>
        <div class="row mt16"><button class="btn secondary grow" data-a="gal">${H.icon('image')} Gallery</button><button class="btn primary grow" data-a="snap">${H.icon('camera')} Take photo</button></div>`, {
        onClose: v => { stream && stream.getTracks().forEach(t => t.stop()); res(v || null); },
        mount(el, api) {
          const v = el.querySelector('video');
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) navigator.mediaDevices.getUserMedia({ video: { facingMode: opt.front ? 'user' : 'environment' } }).then(s => { stream = s; v.srcObject = s; }).catch(() => { v.replaceWith(Object.assign(document.createElement('div'), { className: 'body', style: 'color:#fff;padding:16px;text-align:center', textContent: 'Camera is off. Use Gallery, or turn the camera on in Settings.' })); });
          el.querySelector('[data-a=gal]').onclick = async () => { const d = await H.pickImage({ pdf: opt.pdf }); if (d) api.close(d); };
          el.querySelector('[data-a=snap]').onclick = () => {
            if (!stream) return H.toast('We need your camera to take this photo. Turn it on in Settings.');
            const c = document.createElement('canvas'), s = Math.min(1, (H.mode === 'local' ? 640 : 1280) / Math.max(v.videoWidth, v.videoHeight));
            c.width = v.videoWidth * s; c.height = v.videoHeight * s; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
            api.close(c.toDataURL('image/jpeg', .8));
          };
        }
      });
    });
  };

  /* ---------- tiny hash router ---------- */
  H.router = function (routes, render) {
    let last = null;
    const go = () => {
      const h = location.hash.slice(1) || '/';
      const [p, qs] = h.split('?');
      for (const [pat, fn] of Object.entries(routes)) {
        const keys = []; const re = new RegExp('^' + pat.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
        const m = p.match(re);
        if (m) { const params = {}; keys.forEach((k, i) => params[k] = decodeURIComponent(m[i + 1])); new URLSearchParams(qs || '').forEach((v, k) => params[k] = v); const back = H._back; H._back = false; last = p; H.closeAll(); render(fn, params, back); return; }
      }
      location.hash = '#/';
    };
    window.addEventListener('hashchange', go);
    H.nav = (p, replace) => { if (replace) { history.replaceState(null, '', '#' + p); go(); } else location.hash = p; };
    H.back = (fallback) => { H._back = true; if (history.length > 1 && H._depth > 0) { H._depth--; history.back(); } else H.nav(fallback || '/', true); };
    window.addEventListener('hashchange', () => { if (!H._back) H._depth = (H._depth || 0) + 1; });
    go();
  };
  H.share = async function (text, url) {
    try { if (navigator.share) { await navigator.share({ text, url }); return true; } } catch (e) { return false; }
    window.open('https://wa.me/?text=' + encodeURIComponent(text + (url && !text.includes(url) ? ' ' + url : '')), '_blank');
    return true;
  };
  H.copy = async t => { try { await navigator.clipboard.writeText(t); H.toast('Copied'); } catch (e) { H.toast(t); } };
  H.devHint = code => code ? `<div class="demo-hint mt12">${H.icon('info')} Demo mode, no SMS sent. Your code is <span class="kbd">${esc(code)}</span></div>` : '';
  /* Delighter: subtle heart/sparkle burst from an element */
  H.burst = function (el, kind) {
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const glyphs = kind === 'fav' ? ['❤', '✨', '❤', '💛', '✨'] : ['✨', '🎉', '💛', '🌿', '✨', '🧡'];
    glyphs.forEach((g, i) => {
      const sp = document.createElement('span');
      sp.className = 'h-burst';
      sp.textContent = g;
      const ang = (Math.PI * 2 * i) / glyphs.length + (Math.random() - .5) * .4;
      const dist = 34 + Math.random() * 28;
      sp.style.left = (cx - 8) + 'px';
      sp.style.top = (cy - 8) + 'px';
      sp.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      sp.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 14) + 'px');
      sp.style.setProperty('--rot', Math.round((Math.random() - .5) * 90) + 'deg');
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 800);
    });
  };
})();
