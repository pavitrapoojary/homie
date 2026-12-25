/* Homie Interactive Single-Persona Playgrounds — Zero DB Save, Private Per-Tab Sandbox */
(function () {
  'use strict';
  const H = window.Homie, esc = H.esc, $ = H.$, $$ = H.$$;

  const COOK_PHONE = '9000000999';
  const COOK_PHONE_2 = '9000000998';
  const CUST_PHONE = '9840009999';
  const CUST_PHONE_2 = '9840009998';
  const ADMIN_PHONE = '9000000001';

  const CITIES = {
    Pune: { lat: 18.5074, lng: 73.8077, area: 'Kothrud', city: 'Pune', state: 'Maharashtra' },
    Chennai: { lat: 12.9756, lng: 80.2207, area: 'Velachery', city: 'Chennai', state: 'Tamil Nadu' },
    Bengaluru: { lat: 12.9784, lng: 77.6408, area: 'Indiranagar', city: 'Bengaluru', state: 'Karnataka' },
    Mumbai: { lat: 19.0596, lng: 72.8295, area: 'Bandra West', city: 'Mumbai', state: 'Maharashtra' }
  };

  /* ---------- Isolated per-tab RAM sandbox (shared with iframe via window.parent.__homieDemoSandbox) ---------- */
  let sbId = 0;
  let sandboxDB = null, sandboxCore = null;
  let sandboxTokens = { cook: null, customer: null, admin: null };
  let sandboxPrefs = {};
  const sandboxListeners = new Set();

  const state = {
    role: 'customer',
    view: 'phone',
    loggedIn: { customer: false, cook: false, admin: false },
    bgTokens: { cook: null, customer: null, admin: null },
    kitchenId: null,
    dishId: null,
    lastOrderId: null,
    lastOrderCode: null,
    lastOrderStatus: null,
    cookStatus: 'draft',
    appCounter: 1,
    log: []
  };

  function emitSandbox(evt) {
    sandboxListeners.forEach(fn => { try { fn(evt); } catch (e) { console.error(e); } });
  }
  window.__homieDemoSandbox = {
    getCore: () => sandboxCore,
    getToken: role => sandboxTokens[role] || null,
    setToken: (role, tok) => {
      sandboxTokens[role] = tok || null;
      state.loggedIn[role] = !!tok;
      syncStateSoon();
    },
    getStore: k => (k in sandboxPrefs ? sandboxPrefs[k] : null),
    setStore: (k, v) => { sandboxPrefs[k] = v; },
    delStore: k => { delete sandboxPrefs[k]; },
    subscribe: fn => { sandboxListeners.add(fn); return () => sandboxListeners.delete(fn); },
    emit: emitSandbox
  };
  setInterval(() => { try { sandboxCore && sandboxCore.tick(); } catch (e) { } }, 10000);

  let syncTimer = null;
  function syncStateSoon() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { refreshSnapshot().then(renderDock).catch(() => { }); }, 180);
  }

  /* ---------- Sandbox API helpers ---------- */
  async function api(method, path, body, tok) {
    const r = await sandboxCore.api(method, path, body != null ? JSON.parse(JSON.stringify(body)) : null, tok || null);
    if (r.status !== 200) throw new Error((r.data && r.data.error) || `${method} ${path} failed (${r.status})`);
    return r.data;
  }
  async function bgLogin(role, phone, extra) {
    const otp = await api('POST', '/auth/otp', { phone, role });
    const v = await api('POST', '/auth/verify', Object.assign({ phone, code: otp.devCode, role }, extra || {}));
    state.bgTokens[role] = v.token;
    return v;
  }
  function sampleLicence(name, num) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#fff"/><rect x="10" y="10" width="380" height="240" fill="none" stroke="#1B6B43" stroke-width="3"/><text x="200" y="48" text-anchor="middle" font-family="Arial" font-weight="700" font-size="18" fill="#1B6B43">FSSAI REGISTRATION (DEMO)</text><text x="30" y="96" font-family="Arial" font-size="14" fill="#222">Kitchen: ${name}</text><text x="30" y="126" font-family="Arial" font-size="14" fill="#222">Reg. No: ${num}</text><text x="30" y="156" font-family="Arial" font-size="14" fill="#222">Category: Home Kitchen (Petty FBO)</text><text x="30" y="186" font-family="Arial" font-size="14" fill="#222">Area: Kothrud, Pune, Maharashtra</text><text x="200" y="228" text-anchor="middle" font-family="Arial" font-size="11" fill="#888">Sample licence for playground sandbox</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  function addLog(msg) {
    const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    state.log.unshift({ t, msg });
    state.log = state.log.slice(0, 14);
  }
  function toast(msg) { H.toast(msg); }

  /* ---------- Frame helpers ---------- */
  function loadFrame(hash, forceNew) {
    const f = $('#pgFrame');
    if (!f) return;
    const base = state.role + '.html';
    if (forceNew) {
      sbId++;
      f.src = `${base}?pg=${sbId}#${hash}`;
      return;
    }
    try {
      const win = f.contentWindow;
      if (win && win.location && win.location.pathname.endsWith(base)) {
        if (win.location.hash !== '#' + hash) win.location.hash = '#' + hash;
        else emitSandbox({ to: '*', type: 'change', roles: [state.role] });
        return;
      }
    } catch (e) { }
    sbId++;
    f.src = `${base}?pg=${sbId}#${hash}`;
  }

  function fitPhone() {
    const wrap = $('#frameWrap');
    const stage = wrap && wrap.parentElement;
    if (!wrap || !stage) return;
    if (state.view === 'wide') { wrap.style.transform = ''; return; }
    const availH = Math.max(360, stage.clientHeight - 16);
    const availW = Math.max(260, stage.clientWidth - 28);
    const scale = Math.min(1, availH / 864, availW / 410);
    wrap.style.transform = `scale(${scale.toFixed(4)})`;
  }
  window.addEventListener('resize', fitPhone);

  function applyViewMode() {
    const wrap = $('#frameWrap');
    wrap.classList.toggle('wide', state.view === 'wide');
    $$('#viewToggle button').forEach(b => b.classList.toggle('on', b.dataset.view === state.view));
    fitPhone();
  }

  /* ---------- Bootstrap fresh private sandbox for selected persona ---------- */
  async function initSandbox(role) {
    state.role = role;
    state.view = role === 'admin' ? 'wide' : 'phone';
    state.log = [];
    state.lastOrderId = null;
    state.lastOrderCode = null;
    state.lastOrderStatus = null;
    state.cookStatus = 'draft';
    state.dishId = null;
    state.appCounter = 1;
    sandboxDB = null;
    sandboxListeners.clear();
    sandboxTokens = { cook: null, customer: null, admin: null };
    sandboxPrefs = {
      'homie.k.lang': 'en',
      'homie.c.loc': JSON.stringify({ lat: CITIES.Pune.lat, lng: CITIES.Pune.lng, area: CITIES.Pune.area, city: CITIES.Pune.city }),
      'homie.c.home': 'Maharashtra'
    };
    sandboxCore = window.HomieCore.createCore({
      load: () => sandboxDB,
      save: s => { sandboxDB = s; },
      emit: evt => {
        emitSandbox(evt);
        if (evt && (evt.type === 'change' || evt.type === 'collected')) syncStateSoon();
      },
      mode: 'local'
    });

    // Background actors so any persona can simulate the other sides seamlessly
    await bgLogin('admin', ADMIN_PHONE);
    await bgLogin('cook', COOK_PHONE);
    await bgLogin('customer', CUST_PHONE, { homeState: 'Maharashtra' });
    await api('PATCH', '/me', { name: 'Priya', homeState: 'Maharashtra' }, state.bgTokens.customer);
    await api('PATCH', '/cook/me', { lang: 'en', firstName: 'Anjali' }, state.bgTokens.cook);
    state.kitchenId = (await api('GET', '/cook/me', null, state.bgTokens.cook)).id;

    // Default persona-ready setup
    if (role === 'customer') {
      await ensureCookLive(true);
      sandboxTokens.customer = state.bgTokens.customer;
      state.loggedIn.customer = true;
      addLog('Ready! Logged in as Priya (Pune). Order or simulate below.');
      loadFrame('/kitchens', true);
    } else if (role === 'cook') {
      await ensureCookLive(true);
      sandboxTokens.cook = state.bgTokens.cook;
      state.loggedIn.cook = true;
      addLog('Ready! Anjali\'s Kitchen is live. Simulate orders or reset to chat signup.');
      loadFrame('/orders', true);
    } else {
      sandboxTokens.admin = state.bgTokens.admin;
      state.loggedIn.admin = true;
      addLog('Ready! Logged in as Admin One (desktop view). Simulate marketplace activity.');
      loadFrame('/', true);
    }

    await refreshSnapshot();
    applyViewMode();
    $$('.ptab').forEach(b => b.classList.toggle('on', b.dataset.role === role));
    renderDock();
  }

  /* ---------- Ensure sandbox Cook kitchen is onboarded, approved & live ---------- */
  async function ensureCookSubmitted() {
    const k = await api('GET', '/cook/me', null, state.bgTokens.cook);
    if (k.status !== 'draft' && k.status !== 'rejected') return k;
    await api('PATCH', '/cook/me', {
      reopen: k.status === 'rejected',
      firstName: 'Anjali', title: 'Anjali didi', kitchenName: "Anjali's Kitchen",
      address: { flat: 'A-12, Sai Kripa Society', landmark: 'Near Kothrud Stand', area: 'Kothrud', city: 'Pune', lat: 18.5086, lng: 73.8091 },
      cuisines: ['Maharashtrian'], vegType: 'veg', years: 9,
      fssaiNumber: '21526041008821',
      fssaiPhoto: sampleLicence("Anjali's Kitchen", '21526041008821'),
      facePhoto: 'img/cook-kavitha.jpg', chatStep: 13
    }, state.bgTokens.cook);
    return api('POST', '/cook/submit', {}, state.bgTokens.cook);
  }
  async function ensureCookLive(silent) {
    let k = await api('GET', '/cook/me', null, state.bgTokens.cook);
    if (k.status === 'live') return k;
    if (k.status === 'draft' || k.status === 'rejected') k = await ensureCookSubmitted();
    if (k.status === 'in_review') {
      await api('POST', '/admin/applications/' + k.id + '/approve', { validUntil: '2028-12-31' }, state.bgTokens.admin);
    }
    const existing = await api('GET', '/cook/menu?date=' + H.C.dateKey(sandboxCore.now()), null, state.bgTokens.cook);
    if (!existing.dishes.length) {
      const d = await api('POST', '/cook/dishes', {
        name: 'Maharashtrian home thali',
        desc: '1 plate: 2 chapati, bhaji, varan bhaat, koshimbir',
        price: 95, veg: true, capacity: 15, meals: ['lunch', 'dinner'],
        photo: 'img/dish-varan-bhaat.jpg',
        options: { spice: true, lessOil: true, noOnion: true, noGarlic: true, extras: [{ name: 'Extra chapati', price: 10 }] }
      }, state.bgTokens.cook);
      state.dishId = d.id;
      await api('POST', '/cook/dishes', {
        name: 'Pithla bhakri with thecha',
        desc: '1 plate: warm pithla, 2 jowar bhakri, green thecha',
        price: 75, veg: true, capacity: 10, meals: ['lunch', 'dinner'],
        photo: 'img/dish-masale-bhaat.jpg',
        options: { spice: true, extras: [{ name: 'Extra bhakri', price: 10 }] }
      }, state.bgTokens.cook);
    } else if (!state.dishId) {
      state.dishId = existing.dishes[0].id;
    }
    await api('PATCH', '/cook/me', {
      cutoffs: { lunch: { day: 'same', time: '10:00' }, dinner: { day: 'same', time: '17:00' } },
      slots: [{ meal: 'lunch', start: '12:30', end: '13:30' }, { meal: 'lunch', start: '13:30', end: '14:30' }, { meal: 'dinner', start: '19:30', end: '20:30' }],
      upi: 'anjali@okaxis', contactPhone: COOK_PHONE, setupStep: 99
    }, state.bgTokens.cook);
    const live = await api('POST', '/cook/golive', {}, state.bgTokens.cook);
    if (!silent) addLog("Anjali's Kitchen went live with menu & UPI!");
    return live;
  }

  /* ---------- Keep dock synced with real orders/kitchen state inside sandbox ---------- */
  async function refreshSnapshot() {
    if (!sandboxCore) return;
    try {
      const k = await api('GET', '/cook/me', null, state.bgTokens.cook);
      state.cookStatus = k.status;
      state.kitchenId = k.id;
    } catch (e) { }
    try {
      if (state.role === 'customer') {
        const od = await api('GET', '/orders', null, state.bgTokens.customer);
        const latest = od.active[0] || od.past[0] || null;
        if (latest) {
          state.lastOrderId = latest.id;
          state.lastOrderStatus = latest.status;
          state.lastOrderCode = latest.code || null;
        }
      } else if (state.role === 'cook') {
        const today = H.C.dateKey(sandboxCore.now());
        const d1 = await api('GET', '/cook/orders?date=' + today, null, state.bgTokens.cook);
        const d2 = await api('GET', '/cook/orders?date=' + H.C.addDays(today, 1), null, state.bgTokens.cook);
        const all = [...d1.orders, ...d2.orders].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        const pick = all.find(o => ['waiting', 'confirmed', 'cooking', 'ready'].includes(o.status)) || all[0] || null;
        if (pick) {
          state.lastOrderId = pick.id;
          state.lastOrderStatus = pick.status;
          try {
            const full = await api('GET', '/orders/' + pick.id, null, pick.customerPhone === CUST_PHONE_2 ? state.bgTokens.customer2 || state.bgTokens.customer : state.bgTokens.customer);
            state.lastOrderCode = full.code || null;
          } catch (e) { }
        }
      } else {
        const w = await api('GET', '/admin/orders?tab=waiting', null, state.bgTokens.admin);
        const c = await api('GET', '/admin/orders?tab=confirmed', null, state.bgTokens.admin);
        const r = await api('GET', '/admin/orders?tab=ready', null, state.bgTokens.admin);
        const top = w.rows[0] || c.rows[0] || r.rows[0] || null;
        if (top) { state.lastOrderId = top.id; state.lastOrderStatus = top.status; }
      }
    } catch (e) { }
  }

  /* ---------- Create a real sandbox order ---------- */
  async function createOrder(custName, custPhone, dishIdx) {
    await ensureCookLive(true);
    let tok = state.bgTokens.customer;
    if (custPhone === CUST_PHONE_2) {
      if (!state.bgTokens.customer2) {
        const otp = await api('POST', '/auth/otp', { phone: CUST_PHONE_2, role: 'customer' });
        const v = await api('POST', '/auth/verify', { phone: CUST_PHONE_2, code: otp.devCode, role: 'customer', homeState: 'Maharashtra' });
        state.bgTokens.customer2 = v.token;
        await api('PATCH', '/me', { name: custName, homeState: 'Maharashtra' }, v.token);
      }
      tok = state.bgTokens.customer2;
    }
    const kd = await api('GET', `/kitchens/${state.kitchenId}?lat=${CITIES.Pune.lat}&lng=${CITIES.Pune.lng}`, null, tok);
    const sl = kd.slots.find(s => s.state === 'open') || kd.slots[0];
    if (!sl) throw new Error('No open meal slot. Try Reset or Go Live.');
    const dish = sl.dishes[dishIdx || 0] || sl.dishes[0];
    if (!dish || dish.left <= 0) throw new Error('No plates left in this slot. Add stock in Menu!');
    const created = await api('POST', '/orders', {
      cookId: state.kitchenId, date: sl.date, meal: sl.meal, slotId: sl.pickups[0].id,
      items: [{ dishId: dish.id, qty: 1, choices: ['Medium', 'Less oil'], extras: [], note: custPhone === CUST_PHONE_2 ? 'Extra spicy please' : 'Less salt please' }],
      lat: CITIES.Pune.lat, lng: CITIES.Pune.lng
    }, tok);
    await api('POST', '/orders/' + created.order.id + '/pay', { result: 'success', app: 'Google Pay' }, tok);
    state.lastOrderId = created.order.id;
    state.lastOrderStatus = 'waiting';
    return created.order;
  }

  /* ---------- Action runners (one clean try/catch wrapper) ---------- */
  async function act(fn) {
    H.unlockAudio();
    try {
      await fn();
      await refreshSnapshot();
      renderDock();
    } catch (e) {
      toast(e.message || 'Action failed');
      addLog('Note: ' + (e.message || 'Action failed'));
      renderDock();
    }
  }

  async function requireActiveOrder() {
    await refreshSnapshot();
    if (!state.lastOrderId) throw new Error('Place or send an order first.');
    return state.lastOrderId;
  }

  /* ---------- Simulator actions per persona ---------- */
  const A = {
    // Customer
    custLogin: () => act(async () => {
      sandboxTokens.customer = state.bgTokens.customer;
      state.loggedIn.customer = true;
      addLog('Logged in as Priya (pre-filled email + mobile, zero DB save).');
      loadFrame('/kitchens', true);
    }),
    custGuest: () => act(async () => {
      sandboxTokens.customer = null;
      state.loggedIn.customer = false;
      addLog('Showing real Customer login gate (Email OTP → Mobile number, no OTP).');
      loadFrame('/login', true);
    }),
    custCity: city => act(async () => {
      const c = CITIES[city];
      sandboxPrefs['homie.c.loc'] = JSON.stringify({ lat: c.lat, lng: c.lng, area: c.area, city: c.city });
      sandboxPrefs['homie.c.home'] = c.state;
      addLog(`Location switched to ${c.area}, ${c.city}.`);
      loadFrame('/kitchens', true);
    }),
    custOrder: () => act(async () => {
      if (!sandboxTokens.customer) { sandboxTokens.customer = state.bgTokens.customer; state.loggedIn.customer = true; }
      const o = await createOrder('Priya', CUST_PHONE, 0);
      H.play('homie_order');
      addLog(`Placed order ${o.id.slice(-4)} (₹${o.total}) — waiting for cook.`);
      loadFrame('/order/' + o.id);
    }),
    custAccept: () => act(async () => {
      const id = await requireActiveOrder();
      await api('POST', `/cook/orders/${id}/accept`, {}, state.bgTokens.cook);
      H.play('homie_tap');
      addLog('Simulated Cook: Accepted order! Address & directions unlocked.');
      loadFrame('/order/' + id);
    }),
    custDecline: () => act(async () => {
      const id = await requireActiveOrder();
      await api('POST', `/cook/orders/${id}/decline`, { reason: 'Sold out' }, state.bgTokens.cook);
      addLog('Simulated Cook: Declined ("Sold out") — full auto-refund triggered.');
      loadFrame('/order/' + id);
    }),
    custExpire: () => act(async () => {
      const id = await requireActiveOrder();
      await api('PATCH', '/admin/settings', { clockShift: 20 * 60e3 }, state.bgTokens.admin);
      sandboxCore.tick();
      addLog('Simulated: Cook missed reply window — expired & auto-refunded.');
      loadFrame('/order/' + id);
    }),
    custCooking: () => act(async () => {
      const id = await requireActiveOrder();
      const o = await api('GET', '/orders/' + id, null, state.bgTokens.customer);
      const shift = Math.max(0, o.cutoff - sandboxCore.now()) + 5 * 60e3;
      await api('PATCH', '/admin/settings', { clockShift: shift }, state.bgTokens.admin);
      sandboxCore.tick();
      addLog('Simulated: Cut-off passed — kitchen is cooking fresh (heart steam!).');
      loadFrame('/order/' + id);
    }),
    custReady: () => act(async () => {
      const id = await requireActiveOrder();
      const pre = await api('GET', '/orders/' + id, null, state.bgTokens.customer);
      if (pre.status === 'confirmed') {
        const shift = Math.max(0, pre.cutoff - sandboxCore.now()) + 5 * 60e3;
        await api('PATCH', '/admin/settings', { clockShift: shift }, state.bgTokens.admin);
        sandboxCore.tick();
      }
      await api('POST', `/cook/orders/${id}/ready`, {}, state.bgTokens.cook);
      const o = await api('GET', '/orders/' + id, null, state.bgTokens.customer);
      state.lastOrderCode = o.code;
      H.play('homie_ready');
      addLog(`Simulated Cook: Ready! Pickup code ${o.code}.`);
      loadFrame('/order/' + id);
    }),
    custHere: () => act(async () => {
      const id = await requireActiveOrder();
      await api('POST', `/orders/${id}/here`, {}, state.bgTokens.customer);
      addLog('Tapped "I\'m here" — cook alerted of arrival.');
      loadFrame('/order/' + id);
    }),
    custCollect: () => act(async () => {
      const id = await requireActiveOrder();
      const o = await api('GET', '/orders/' + id, null, state.bgTokens.customer);
      await api('POST', `/cook/orders/${id}/handover`, { code: o.code }, state.bgTokens.cook);
      H.play('homie_ok');
      addLog('Simulated Cook: Handed over & marked Collected! Rate it now.');
      loadFrame('/order/' + id);
    }),

    // Cook
    cookFresh: () => act(async () => {
      state.lastOrderId = null; state.lastOrderCode = null; state.lastOrderStatus = null;
      state.dishId = null;
      sandboxDB = null;
      sandboxListeners.clear();
      sandboxTokens = { cook: null, customer: null, admin: null };
      sandboxCore = window.HomieCore.createCore({
        load: () => sandboxDB, save: s => { sandboxDB = s; },
        emit: evt => { emitSandbox(evt); if (evt && evt.type === 'change') syncStateSoon(); },
        mode: 'local'
      });
      await bgLogin('admin', ADMIN_PHONE);
      await bgLogin('cook', COOK_PHONE);
      await bgLogin('customer', CUST_PHONE, { homeState: 'Maharashtra' });
      await api('PATCH', '/me', { name: 'Priya', homeState: 'Maharashtra' }, state.bgTokens.customer);
      await api('PATCH', '/cook/me', { lang: 'en', firstName: 'Anjali' }, state.bgTokens.cook);
      state.kitchenId = (await api('GET', '/cook/me', null, state.bgTokens.cook)).id;
      sandboxTokens.cook = state.bgTokens.cook;
      state.loggedIn.cook = true;
      addLog('Reset to fresh Cook chat onboarding! Complete or jump ahead below.');
      loadFrame('/join', true);
    }),
    cookOtpLogin: () => act(async () => {
      sandboxTokens.cook = null;
      state.loggedIn.cook = false;
      addLog('Showing real OTP login (demo code prints right on screen).');
      loadFrame('/join', true);
    }),
    cookSubmit: () => act(async () => {
      await ensureCookSubmitted();
      addLog('Submitted FSSAI & kitchen details → Waiting for review.');
      loadFrame('/waiting');
    }),
    cookReject: () => act(async () => {
      const k = await ensureCookSubmitted();
      await api('POST', `/admin/applications/${k.id}/reject`, { reason: 'FSSAI photo not clear', note: 'Please upload a daylight photo.' }, state.bgTokens.admin);
      addLog('Simulated Admin: Rejected ("FSSAI photo not clear").');
      loadFrame('/decision');
    }),
    cookApprove: () => act(async () => {
      const k = await ensureCookSubmitted();
      if (k.status === 'in_review') await api('POST', `/admin/applications/${k.id}/approve`, { validUntil: '2028-12-31' }, state.bgTokens.admin);
      H.play('homie_tap');
      addLog('Simulated Admin: Approved! Window lit up — tap Set up my kitchen.');
      loadFrame('/decision');
    }),
    cookGoLive: () => act(async () => {
      await ensureCookLive(false);
      H.play('homie_tap');
      loadFrame('/menu');
    }),
    cookSendOrder: (second) => act(async () => {
      const o = await createOrder(second ? 'Rohan' : 'Priya', second ? CUST_PHONE_2 : CUST_PHONE, second ? 1 : 0);
      H.play('homie_order_loud');
      addLog(`Incoming order from ${second ? 'Rohan' : 'Priya'} (₹${o.total}) — Accept or Decline!`);
      loadFrame('/orders');
    }),
    cookCutoff: () => act(async () => {
      const id = await requireActiveOrder();
      const o = await api('GET', '/orders/' + id, null, state.bgTokens.customer).catch(() => null);
      const shift = o ? (Math.max(0, o.cutoff - sandboxCore.now()) + 5 * 60e3) : 3 * 3600e3;
      await api('PATCH', '/admin/settings', { clockShift: shift }, state.bgTokens.admin);
      sandboxCore.tick();
      addLog('Clock moved past cut-off — open Prep list to mark Ready.');
      loadFrame('/orders');
    }),
    cookArrive: () => act(async () => {
      const id = await requireActiveOrder();
      await api('POST', `/orders/${id}/here`, {}, state.bgTokens.customer);
      addLog('Simulated Customer: Tapped "I\'m here" — pulsing badge active!');
      loadFrame('/orders');
    }),
    cookRate: () => act(async () => {
      const id = await requireActiveOrder();
      await api('POST', `/orders/${id}/feedback`, { taste: 'home', amount: 'right', tags: [] }, state.bgTokens.customer);
      H.play('homie_fav');
      addLog('Simulated Customer: Rated "Just like home!"');
      loadFrame('/earnings');
    }),
    cookPayout: () => act(async () => {
      await api('POST', '/admin/payouts', { cookId: state.kitchenId, utr: 'UTR2026PGDEMO' }, state.bgTokens.admin);
      addLog('Simulated Admin: Recorded weekly UPI payout (UTR2026PGDEMO).');
      loadFrame('/earnings');
    }),

    // Admin
    adminLogin: () => act(async () => {
      sandboxTokens.admin = state.bgTokens.admin;
      state.loggedIn.admin = true;
      addLog('Logged in as Admin One (zero DB save).');
      loadFrame('/', true);
    }),
    adminOtpLogin: () => act(async () => {
      sandboxTokens.admin = null;
      state.loggedIn.admin = false;
      addLog('Showing real Admin Email OTP login screen.');
      loadFrame('/', true);
    }),
    adminNewApp: () => act(async () => {
      state.appCounter++;
      const phone = String(9000000800 + state.appCounter);
      const otp = await api('POST', '/auth/otp', { phone, role: 'cook' });
      const v = await api('POST', '/auth/verify', { phone, code: otp.devCode, role: 'cook' });
      const names = [['Rekha', 'Rekha aunty', "Rekha's Rasoi", 'Pune', 'Kothrud', 'Maharashtrian', 'img/cook-sunita.jpg'], ['Deepa', 'Deepa didi', "Deepa's Tiffin", 'Chennai', 'Adyar', 'Tamil', 'img/cook-meena.jpg'], ['Nandini', 'Nandini akka', "Nandini's Kitchen", 'Bengaluru', 'Koramangala', 'Kannadiga', 'img/cook-savitha.jpg']];
      const n = names[state.appCounter % names.length];
      await api('PATCH', '/cook/me', {
        firstName: n[0], title: n[1], kitchenName: n[2],
        address: { flat: 'B-4, Green Park', landmark: 'Main Road', area: n[4], city: n[3], lat: CITIES[n[3]].lat + 0.005, lng: CITIES[n[3]].lng + 0.005 },
        cuisines: [n[5]], vegType: 'veg', years: 7, fssaiNumber: '215260410099' + String(state.appCounter).padStart(2, '0'),
        fssaiPhoto: sampleLicence(n[2], '215260410099' + state.appCounter), facePhoto: n[6], chatStep: 13
      }, v.token);
      await api('POST', '/cook/submit', {}, v.token);
      addLog(`New application added to Review: ${n[2]} (${n[3]}).`);
      loadFrame('/review');
    }),
    adminNewOrder: () => act(async () => {
      const o = await createOrder('Priya', CUST_PHONE, 0);
      addLog(`New incoming order ${o.id.slice(-4)} (₹${o.total}) added to Waiting.`);
      loadFrame('/orders?tab=waiting');
    }),
    adminCookAccept: () => act(async () => {
      const id = await requireActiveOrder();
      await api('POST', `/cook/orders/${id}/accept`, {}, state.bgTokens.cook);
      addLog('Simulated Cook: Accepted order → moved to Confirmed.');
      loadFrame('/orders?tab=confirmed');
    }),
    adminClock: (hrs) => act(async () => {
      await api('PATCH', '/admin/settings', { clockShift: hrs === 'reset' ? 'reset' : hrs * 3600e3 }, state.bgTokens.admin);
      sandboxCore.tick();
      addLog(hrs === 'reset' ? 'Demo clock reset to real time.' : `Moved demo clock forward +${hrs} hour(s).`);
      emitSandbox({ to: '*', type: 'change', roles: ['admin'] });
    }),
    adminReady: () => act(async () => {
      const id = await requireActiveOrder();
      const pre = await api('GET', '/orders/' + id, null, state.bgTokens.customer).catch(() => null);
      if (pre && pre.status === 'confirmed') {
        const shift = Math.max(0, pre.cutoff - sandboxCore.now()) + 5 * 60e3;
        await api('PATCH', '/admin/settings', { clockShift: shift }, state.bgTokens.admin);
        sandboxCore.tick();
      }
      await api('POST', `/cook/orders/${id}/ready`, {}, state.bgTokens.cook);
      addLog('Simulated Cook: Marked order Ready for pickup.');
      loadFrame('/orders?tab=ready');
    }),
    adminCollect: () => act(async () => {
      const id = await requireActiveOrder();
      const o = await api('GET', '/orders/' + id, null, state.bgTokens.customer);
      await api('POST', `/cook/orders/${id}/handover`, { code: o.code }, state.bgTokens.cook);
      addLog('Simulated Cook: Handed over & marked Collected.');
      loadFrame('/orders?tab=collected');
    }),
    adminDecline: () => act(async () => {
      const id = await requireActiveOrder();
      await api('POST', `/cook/orders/${id}/decline`, { reason: 'Sold out' }, state.bgTokens.cook);
      addLog('Simulated Cook: Declined order → auto-refunded & moved to Closed.');
      loadFrame('/orders?tab=closed');
    })
  };

  /* ---------- Render persona-specific left Simulator Dock ---------- */
  function renderDock() {
    const r = state.role;
    const statusLabel = {
      waiting: 'Waiting for cook', confirmed: 'Confirmed', cooking: 'Cooking fresh',
      ready: 'Ready for pickup', collected: 'Collected', declined: 'Declined / Refunded',
      expired: 'Expired / Refunded', cancelled: 'Cancelled'
    }[state.lastOrderStatus] || 'No order yet';

    let html = '';
    if (r === 'customer') {
      html = `
        <div class="dock-head">
          <div class="dh-title"><i class="ph-fill ph-fork-knife"></i> Customer Playground</div>
          <div class="dh-sub">Browse, favourite, order &amp; simulate what the cook does — zero DB save.</div>
          <div class="dh-status"><span class="live-dot"></span> ${state.loggedIn.customer ? 'Priya · Logged in' : 'Logged out (Login gate)'} · ${esc(statusLabel)}</div>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Session &amp; City</span><span>Instant</span></div>
          <div class="drow2">
            <button class="dbtn ${state.loggedIn.customer ? 'primary' : ''}" data-act="custLogin"><i class="ph-fill ph-user-circle"></i> Priya (In)</button>
            <button class="dbtn ${!state.loggedIn.customer ? 'primary' : ''}" data-act="custGuest"><i class="ph ph-envelope-simple"></i> Try Login</button>
          </div>
          <div class="dchips mt4">
            ${Object.keys(CITIES).map(c => `<button class="dchip" data-city="${c}">${c}${c === 'Mumbai' ? ' (waitlist)' : ''}</button>`).join('')}
          </div>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Order &amp; Simulate Cook</span><span>Live</span></div>
          <button class="dbtn accent" data-act="custOrder"><i class="ph-fill ph-shopping-bag"></i> Quick pre-order (₹95 thali)</button>
          <div class="drow2">
            <button class="dbtn" data-act="custAccept" ${state.lastOrderStatus !== 'waiting' ? 'disabled' : ''}><i class="ph-fill ph-check-circle"></i> Cook Accepts</button>
            <button class="dbtn danger" data-act="custDecline" ${state.lastOrderStatus !== 'waiting' ? 'disabled' : ''}><i class="ph-fill ph-x-circle"></i> Reject / Refund</button>
          </div>
          <div class="drow2">
            <button class="dbtn" data-act="custCooking" ${state.lastOrderStatus !== 'confirmed' ? 'disabled' : ''}><i class="ph-fill ph-cooking-pot"></i> Cut-off → Cook</button>
            <button class="dbtn" data-act="custReady" ${!['confirmed', 'cooking'].includes(state.lastOrderStatus) ? 'disabled' : ''}><i class="ph-fill ph-bag"></i> Mark Ready</button>
          </div>
          <div class="drow2">
            <button class="dbtn" data-act="custHere" ${state.lastOrderStatus !== 'ready' ? 'disabled' : ''}><i class="ph-fill ph-hand-waving"></i> I'm here</button>
            <button class="dbtn" data-act="custCollect" ${state.lastOrderStatus !== 'ready' ? 'disabled' : ''}><i class="ph-fill ph-seal-check"></i> Received</button>
          </div>
          <button class="dbtn danger" data-act="custExpire" ${state.lastOrderStatus !== 'waiting' ? 'disabled' : ''}><i class="ph ph-timer"></i> Simulate No-reply (Expired)</button>
          ${state.lastOrderCode && state.lastOrderStatus === 'ready' ? `<div class="code-pill"><span>Pickup code</span><span class="num">${esc(state.lastOrderCode)}</span></div>` : ''}
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Jump to screen</span></div>
          <div class="dchips">
            <button class="dchip" data-nav="/kitchens">Home</button>
            <button class="dchip" data-nav="/orders">Orders</button>
            <button class="dchip" data-nav="/favs">Favourites</button>
            <button class="dchip" data-nav="/profile">Profile</button>
          </div>
        </div>`;
    } else if (r === 'cook') {
      html = `
        <div class="dock-head">
          <div class="dh-title"><i class="ph-fill ph-storefront"></i> Cook Playground</div>
          <div class="dh-sub">Test onboarding, FSSAI approval, menu setup, live orders &amp; payouts.</div>
          <div class="dh-status"><span class="live-dot"></span> Kitchen: ${esc(state.cookStatus.replace('_', ' '))}</div>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Onboarding &amp; Setup</span><span>Stage</span></div>
          <div class="drow2">
            <button class="dbtn" data-act="cookFresh"><i class="ph ph-chat-circle-text"></i> Fresh signup</button>
            <button class="dbtn" data-act="cookOtpLogin"><i class="ph ph-key"></i> Try OTP</button>
          </div>
          <button class="dbtn" data-act="cookSubmit"><i class="ph-fill ph-paper-plane-tilt"></i> Send FSSAI → Waiting</button>
          <div class="drow2">
            <button class="dbtn danger" data-act="cookReject"><i class="ph-fill ph-warning-circle"></i> Admin Rejects</button>
            <button class="dbtn" data-act="cookApprove"><i class="ph-fill ph-check-circle"></i> Admin Approves</button>
          </div>
          <button class="dbtn primary" data-act="cookGoLive"><i class="ph-fill ph-storefront"></i> Set up menu &amp; Go Live</button>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Simulate Customer &amp; Payouts</span></div>
          <div class="drow2">
            <button class="dbtn accent" data-act="cookSendOrder"><i class="ph-fill ph-bell-ringing"></i> Priya · ₹95</button>
            <button class="dbtn" data-act="cookSendOrder2"><i class="ph-fill ph-plus-circle"></i> Rohan · ₹75</button>
          </div>
          <div class="drow2">
            <button class="dbtn" data-act="cookCutoff"><i class="ph ph-clock"></i> Past cut-off</button>
            <button class="dbtn" data-act="cookArrive"><i class="ph-fill ph-hand-waving"></i> "I'm here"</button>
          </div>
          ${state.lastOrderCode ? `<div class="code-pill"><span>Customer pickup code</span><span class="num">${esc(state.lastOrderCode)}</span></div>` : ''}
          <div class="drow2">
            <button class="dbtn" data-act="cookRate"><i class="ph-fill ph-heart"></i> Rate meal</button>
            <button class="dbtn" data-act="cookPayout"><i class="ph-fill ph-bank"></i> Send payout</button>
          </div>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Jump to screen</span></div>
          <div class="dchips">
            <button class="dchip" data-nav="/orders">Orders</button>
            <button class="dchip" data-nav="/menu">Menu</button>
            <button class="dchip" data-nav="/earnings">Earnings</button>
            <button class="dchip" data-nav="/me">Me</button>
          </div>
        </div>`;
    } else {
      html = `
        <div class="dock-head">
          <div class="dh-title"><i class="ph-fill ph-seal-check"></i> Admin Playground</div>
          <div class="dh-sub">Full-screen ops console: review FSSAI, manage live orders, clock &amp; insights.</div>
          <div class="dh-status"><span class="live-dot"></span> ${state.loggedIn.admin ? 'Admin One · Full desktop' : 'OTP Login view'}</div>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Session</span></div>
          <div class="drow2">
            <button class="dbtn ${state.loggedIn.admin ? 'primary' : ''}" data-act="adminLogin"><i class="ph-fill ph-shield-check"></i> Instant Login</button>
            <button class="dbtn ${!state.loggedIn.admin ? 'primary' : ''}" data-act="adminOtpLogin"><i class="ph ph-key"></i> OTP Screen</button>
          </div>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Simulate Marketplace</span><span>Live</span></div>
          <button class="dbtn accent" data-act="adminNewApp"><i class="ph-fill ph-user-plus"></i> Add new cook application</button>
          <button class="dbtn primary" data-act="adminNewOrder"><i class="ph-fill ph-shopping-bag"></i> Add incoming order (₹95)</button>
          <div class="drow2">
            <button class="dbtn" data-act="adminCookAccept" ${state.lastOrderStatus !== 'waiting' ? 'disabled' : ''}><i class="ph-fill ph-check"></i> Cook Accepts</button>
            <button class="dbtn danger" data-act="adminDecline" ${state.lastOrderStatus !== 'waiting' ? 'disabled' : ''}><i class="ph-fill ph-x"></i> Cook Declines</button>
          </div>
          <div class="drow2">
            <button class="dbtn" data-act="adminReady" ${!['confirmed', 'cooking'].includes(state.lastOrderStatus) ? 'disabled' : ''}><i class="ph-fill ph-bag"></i> Mark Ready</button>
            <button class="dbtn" data-act="adminCollect" ${state.lastOrderStatus !== 'ready' ? 'disabled' : ''}><i class="ph-fill ph-seal-check"></i> Collected</button>
          </div>
          <div class="drow2">
            <button class="dbtn" data-act="adminClk3"><i class="ph ph-clock-clockwise"></i> Clock +3h</button>
            <button class="dbtn" data-act="adminClk0"><i class="ph ph-arrow-counter-clockwise"></i> Reset clock</button>
          </div>
        </div>
        <div class="dgroup">
          <div class="dgroup-title"><span>Jump to screen</span></div>
          <div class="dchips">
            <button class="dchip" data-nav="/">Today</button>
            <button class="dchip" data-nav="/review">Review</button>
            <button class="dchip" data-nav="/orders">Orders</button>
            <button class="dchip" data-nav="/cooks">Cooks</button>
            <button class="dchip" data-nav="/payouts">Payouts</button>
            <button class="dchip" data-nav="/insights">Insights</button>
            <button class="dchip" data-nav="/settings">Settings</button>
          </div>
        </div>`;
    }

    html += `
      <div class="dgroup">
        <div class="dgroup-title"><span>Activity log</span><span>RAM only</span></div>
        <div class="act-log">${state.log.map(x => `<div class="li"><time>${esc(x.t)}</time><span>${esc(x.msg)}</span></div>`).join('')}</div>
      </div>`;

    const el = $('#dockBody');
    el.innerHTML = html;

    $$('[data-act]', el).forEach(b => b.onclick = () => {
      const k = b.dataset.act;
      if (k === 'cookSendOrder2') return A.cookSendOrder(true);
      if (k === 'adminClk3') return A.adminClock(3);
      if (k === 'adminClk0') return A.adminClock('reset');
      if (A[k]) A[k]();
    });
    $$('[data-city]', el).forEach(b => b.onclick = () => A.custCity(b.dataset.city));
    $$('[data-nav]', el).forEach(b => b.onclick = () => { loadFrame(b.dataset.nav); $('#dock').classList.remove('open'); });
  }

  /* ---------- Top bar & view controls ---------- */
  $$('.ptab').forEach(b => b.onclick = () => {
    const r = b.dataset.role;
    if (r === state.role) return;
    history.replaceState(null, '', '?role=' + r);
    initSandbox(r);
  });
  $$('#viewToggle button').forEach(b => b.onclick = () => { state.view = b.dataset.view; applyViewMode(); });
  $('#btnReset').onclick = () => initSandbox(state.role);
  $('#btnDock').onclick = () => $('#dock').classList.toggle('open');

  const initRole = ['customer', 'cook', 'admin'].includes(new URLSearchParams(location.search).get('role'))
    ? new URLSearchParams(location.search).get('role')
    : 'customer';
  initSandbox(initRole);
})();
