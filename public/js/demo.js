/* Homie Interactive Prototype Walkthrough — smooth atomic steps, live SSE sync & element spotlights */
(function () {
  'use strict';
  const H = window.Homie, esc = H.esc, $ = H.$, $$ = H.$$;
  const COOK_PHONE = '9000000999';
  const CUST_PHONE = '9840009999';
  const ADMIN_PHONE = '9000000001';
  const PUNE_LOC = { lat: 18.5074, lng: 73.8077, area: 'Kothrud', city: 'Pune' };

  const state = {
    scenario: 'happy',
    step: 0,
    tokens: { cook: null, customer: null, admin: null },
    kitchenId: null,
    dishId: null,
    slotId: null,
    orderId: null,
    orderCode: null,
    orderDate: null,
    orderMeal: 'lunch',
    framesReady: false,
    busy: false,
    spotToken: 0
  };

  /* ---------- Fit all 3 390x780 phones vertically with ZERO scrolling ---------- */
  function fitPhones() {
    const wrap = $('#stageWrap');
    if (!wrap) return;
    const availH = Math.max(260, wrap.clientHeight - 12);
    const availW = Math.max(400, wrap.clientWidth - 32);
    const gap = Math.max(14, Math.min(36, availW * 0.024));
    const headAndNote = 24 + 31; // phead + pnote + margins
    const scaleByH = (availH - headAndNote) / 780;
    const scaleByW = ((availW - gap * 2) / 3) / 390;
    const s = Math.max(0.42, Math.min(0.92, Math.min(scaleByH, scaleByW)));
    const w = Math.round(390 * s);
    const h = Math.round(780 * s);
    $('#stage').style.gap = Math.round(gap) + 'px';
    ['cook', 'customer', 'admin'].forEach(r => {
      const slot = $('#slot-' + r);
      const bez = $('#bez-' + r);
      const col = $('#col-' + r);
      if (!slot || !bez || !col) return;
      slot.style.width = w + 'px';
      slot.style.height = h + 'px';
      col.style.width = w + 'px';
      bez.style.transform = `scale(${s.toFixed(4)})`;
    });
  }
  window.addEventListener('resize', fitPhones);
  fitPhones();

  /* ---------- Sample FSSAI SVG ---------- */
  function sampleLicence(name, num) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#fff"/><rect x="10" y="10" width="380" height="240" fill="none" stroke="#1E5AA8" stroke-width="3"/><text x="200" y="48" text-anchor="middle" font-family="Arial" font-weight="700" font-size="18" fill="#1E5AA8">FSSAI REGISTRATION (DEMO)</text><text x="30" y="96" font-family="Arial" font-size="14" fill="#222">Kitchen: ${name}</text><text x="30" y="126" font-family="Arial" font-size="14" fill="#222">Reg. No: ${num}</text><text x="30" y="156" font-family="Arial" font-size="14" fill="#222">Category: Home Kitchen (Petty FBO)</text><text x="30" y="186" font-family="Arial" font-size="14" fill="#222">Area: Kothrud, Pune, Maharashtra</text><text x="200" y="228" text-anchor="middle" font-family="Arial" font-size="11" fill="#888">Sample licence for walkthrough demo</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /* ---------- Isolated per-tab sandbox (zero logouts, zero cross-tab/server collisions!) ---------- */
  let sbId = 0;
  let sandboxDB = null, sandboxCore = null;
  let sandboxTokens = { cook: null, customer: null, admin: null };
  let sandboxPrefs = {};
  const sandboxListeners = new Set();
  const isDataMutation = (m, p) => m !== 'GET' && !/^\/(events|notes\/read|auth\/otp|auth\/verify|locate|cook\/orders\/[^/]+\/cooked)(\?|$)/.test(p);
  let inStep = false, stepMutated = false, stepNavigated = new Set(), stepForceRefresh = new Set();

  function emitSandbox(evt) {
    sandboxListeners.forEach(fn => { try { fn(evt); } catch (e) { console.error(e); } });
  }
  window.__homieDemoSandbox = {
    getCore: () => sandboxCore,
    getToken: role => sandboxTokens[role] || null,
    setToken: (role, tok) => { sandboxTokens[role] = tok || null; },
    getStore: k => (k in sandboxPrefs ? sandboxPrefs[k] : null),
    setStore: (k, v) => { sandboxPrefs[k] = v; },
    delStore: k => { delete sandboxPrefs[k]; },
    subscribe: fn => { sandboxListeners.add(fn); return () => sandboxListeners.delete(fn); },
    emit: emitSandbox
  };
  setInterval(() => { try { sandboxCore && sandboxCore.tick(); } catch (e) { } }, 10000);

  async function api(method, path, body, role) {
    const tok = role ? state.tokens[role] : null;
    const r = await sandboxCore.api(method, path, body != null ? JSON.parse(JSON.stringify(body)) : null, tok);
    if (r.status !== 200) throw new Error((r.data && r.data.error) || (method + ' ' + path + ' failed (' + r.status + ')'));
    if (isDataMutation(method, path)) {
      if (inStep) stepMutated = true;
    }
    return r.data;
  }

  async function loginRole(role, phone, extra) {
    const otp = await api('POST', '/auth/otp', { phone, role });
    if (!otp.devCode) throw new Error('Demo OTP is disabled in this sandbox.');
    const v = await api('POST', '/auth/verify', Object.assign({ phone, code: otp.devCode, role }, extra || {}));
    state.tokens[role] = v.token;
    sandboxTokens[role] = v.token;
    return v;
  }

  async function bootstrapFresh() {
    sbId++;
    sandboxDB = null;
    sandboxListeners.clear();
    sandboxTokens = { cook: null, customer: null, admin: null };
    sandboxPrefs = {
      'homie.k.lang': 'en',
      'homie.c.loc': JSON.stringify(PUNE_LOC),
      'homie.c.home': 'Maharashtra'
    };
    sandboxCore = window.HomieCore.createCore({
      load: () => sandboxDB,
      save: s => { sandboxDB = s; },
      emit: evt => {
        if (inStep) {
          if (evt && evt.type === 'change') stepMutated = true;
          return;
        }
        emitSandbox(evt);
      },
      mode: 'local'
    });
    inStep = true;
    try {
      await loginRole('admin', ADMIN_PHONE);
      await loginRole('cook', COOK_PHONE);
      await loginRole('customer', CUST_PHONE, { homeState: 'Maharashtra' });
      await api('PATCH', '/me', { name: 'Priya', homeState: 'Maharashtra' }, 'customer');
      await api('PATCH', '/cook/me', { lang: 'en', firstName: 'Anjali' }, 'cook');
      const k = await api('GET', '/cook/me', null, 'cook');
      state.kitchenId = k.id;
    } finally {
      inStep = false;
      stepMutated = false;
    }
    state.dishId = null;
    state.slotId = null;
    state.orderId = null;
    state.orderCode = null;
    state.framesReady = false;
  }

  let spotTimer = null;
  const spotSubTimers = [];

  /* ---------- Smooth iframe navigation (no jarring full reloads!) ---------- */
  const expectHash = { cook: '', customer: '', admin: '' };
  function navFrame(role, hash, forceReload) {
    const f = $('#f-' + role);
    if (!f) return;
    const base = role + '.html';
    expectHash[role] = '#' + hash;
    try {
      const win = f.contentWindow;
      if (state.framesReady && win && win.location && win.location.pathname.endsWith(base)) {
        if (win.location.hash !== '#' + hash) {
          win.location.hash = '#' + hash;
          stepNavigated.add(role);
        } else if (forceReload) {
          if (inStep) stepForceRefresh.add(role);
          else emitSandbox({ to: '*', type: 'change', roles: [role] });
        }
        return;
      }
    } catch (e) { }
    stepNavigated.add(role);
    f.src = base + '?demo=' + sbId + '#' + hash;
  }

  function initFrames(hashes) {
    ['cook', 'customer', 'admin'].forEach(r => {
      const f = $('#f-' + r);
      expectHash[r] = '#' + hashes[r];
      if (f) f.src = r + '.html?demo=' + sbId + '#' + hashes[r];
    });
    state.framesReady = true;
  }

  /* ---------- Live "Updated" pulse badge ---------- */
  const updTimers = {};
  function markUpdated(roles) {
    (roles || []).forEach(r => {
      const el = $('#upd-' + r);
      if (!el) return;
      clearTimeout(updTimers[r]);
      el.classList.add('show');
      updTimers[r] = setTimeout(() => el.classList.remove('show'), 2200);
    });
  }

  /* ---------- In-Phone Element Spotlight Engine ---------- */
  function clearSpotlights() {
    if (spotTimer) { clearTimeout(spotTimer); spotTimer = null; }
    while (spotSubTimers.length) clearTimeout(spotSubTimers.pop());
    state.spotToken++;
    ['cook', 'customer', 'admin'].forEach(r => {
      try {
        const doc = $('#f-' + r)?.contentDocument;
        if (!doc) return;
        doc.getElementById('__homie_spot')?.remove();
      } catch (e) { }
    });
  }

  function trackSpotTimer(fn, ms) {
    const id = setTimeout(() => {
      const idx = spotSubTimers.indexOf(id);
      if (idx >= 0) spotSubTimers.splice(idx, 1);
      fn();
    }, ms);
    spotSubTimers.push(id);
    return id;
  }

  function injectSpotStyle(doc) {
    if (doc.getElementById('__homie_spot_css')) return;
    const st = doc.createElement('style');
    st.id = '__homie_spot_css';
    st.textContent = `
      #__homie_spot {
        position: fixed; inset: 0; z-index: 9999;
        pointer-events: auto; cursor: pointer;
        opacity: 0; transition: opacity .28s ease;
      }
      #__homie_spot.on { opacity: 1; }
      #__homie_spot .hs-ring {
        position: fixed; border-radius: 16px;
        border: 3px solid #FF9F1C;
        box-shadow: 0 0 0 9999px rgba(17, 36, 26, 0.34), 0 0 22px rgba(255, 159, 28, 0.85);
        transition: left .28s cubic-bezier(.2, 0, 0, 1), top .28s cubic-bezier(.2, 0, 0, 1), width .28s cubic-bezier(.2, 0, 0, 1), height .28s cubic-bezier(.2, 0, 0, 1);
        animation: hsPulse 1.6s ease-in-out infinite;
      }
      @keyframes hsPulse {
        0%, 100% { border-color: #FF9F1C; }
        50% { border-color: #FFF5DC; }
      }
      #__homie_spot .hs-tag {
        position: fixed;
        background: #1B6B43; color: #FFFDF7;
        font: 700 12.5px/16px "Noto Sans", system-ui, sans-serif;
        padding: 7px 13px; border-radius: 999px;
        box-shadow: 0 8px 20px rgba(17, 36, 26, .30);
        white-space: nowrap; max-width: 340px;
        overflow: hidden; text-overflow: ellipsis;
        border: 1.5px solid #FF9F1C;
        transform: translateX(-50%);
        transition: left .28s cubic-bezier(.2, 0, 0, 1), top .28s cubic-bezier(.2, 0, 0, 1);
      }
    `;
    doc.head.appendChild(st);
  }

  function applySpotlight(role, spec, tok) {
    if (!spec || !spec.sel) return;
    const myTok = tok != null ? tok : state.spotToken;
    if (myTok !== state.spotToken) return;
    const wantPath = (expectHash[role] || '').split('?')[0];

    const positionOverlay = (doc, el) => {
      if (myTok !== state.spotToken) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return false;
      const pad = 6;
      const vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
      const left = Math.max(4, r.left - pad);
      const top = Math.max(4, r.top - pad);
      const width = Math.min(vw - left - 4, r.width + pad * 2);
      const height = Math.min(vh - top - 4, r.height + pad * 2);
      const cx = Math.max(100, Math.min(vw - 100, left + width / 2));
      const placeAbove = top > 58;
      const tagTop = placeAbove ? (top - 44) : Math.min(vh - 44, top + height + 10);

      let ov = doc.getElementById('__homie_spot');
      if (!ov) {
        ov = doc.createElement('div');
        ov.id = '__homie_spot';
        ov.innerHTML = `<div class="hs-ring"></div>${spec.label ? `<div class="hs-tag"></div>` : ''}`;
        ov.onclick = () => { ov.classList.remove('on'); trackSpotTimer(() => ov.remove(), 220); };
        doc.body.appendChild(ov);
        requestAnimationFrame(() => { if (myTok === state.spotToken) ov.classList.add('on'); });
      }
      const ring = ov.querySelector('.hs-ring');
      if (ring) {
        ring.style.left = left + 'px';
        ring.style.top = top + 'px';
        ring.style.width = width + 'px';
        ring.style.height = height + 'px';
      }
      const tag = ov.querySelector('.hs-tag');
      if (tag && spec.label) {
        tag.textContent = spec.label;
        tag.style.left = cx + 'px';
        tag.style.top = tagTop + 'px';
      }
      return true;
    };

    const tryDraw = (attempts) => {
      if (myTok !== state.spotToken) return;
      let doc, win;
      try {
        const f = $('#f-' + role);
        doc = f?.contentDocument;
        win = f?.contentWindow;
      } catch (e) { return; }
      if (!doc || !doc.body || (wantPath && win && (win.location.hash || '').split('?')[0] !== wantPath)) {
        if (attempts < 36) trackSpotTimer(() => tryDraw(attempts + 1), 100);
        return;
      }
      const el = typeof spec.sel === 'function' ? spec.sel(doc) : doc.querySelector(spec.sel);
      if (!el) {
        if (attempts < 36) trackSpotTimer(() => tryDraw(attempts + 1), 100);
        return;
      }
      injectSpotStyle(doc);
      try { el.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' }); } catch (e) { }
      trackSpotTimer(() => {
        if (myTok !== state.spotToken) return;
        if (!positionOverlay(doc, el)) {
          if (attempts < 36) trackSpotTimer(() => tryDraw(attempts + 1), 120);
          return;
        }
        // Re-measure gently in-place after screen transition / images settle (no remove/flicker!)
        trackSpotTimer(() => {
          if (myTok !== state.spotToken) return;
          const liveEl = (typeof spec.sel === 'function' ? spec.sel(doc) : doc.querySelector(spec.sel)) || el;
          if (liveEl && liveEl.isConnected && doc.getElementById('__homie_spot')) {
            positionOverlay(doc, liveEl);
          }
        }, 420);
      }, 120);
    };
    tryDraw(0);
  }

  /* ---------- Atomic real API actions ---------- */
  async function actCookOnboard(silent) {
    await api('PATCH', '/cook/me', {
      firstName: 'Anjali', title: 'Anjali didi', kitchenName: "Anjali's Kitchen",
      address: { flat: 'A-12, Sai Kripa Society', landmark: 'Near Kothrud Stand', area: 'Kothrud', city: 'Pune', lat: 18.5086, lng: 73.8091 },
      cuisines: ['Maharashtrian'], vegType: 'veg', years: 9,
      fssaiNumber: '21526041008821',
      fssaiPhoto: sampleLicence("Anjali's Kitchen", '21526041008821'),
      facePhoto: 'img/cook-kavitha.jpg', chatStep: 13
    }, 'cook');
    const k = await api('POST', '/cook/submit', {}, 'cook');
    state.kitchenId = k.id;
    if (!silent) H.play('homie_tap');
  }

  async function actAdminApprove(silent) {
    await api('POST', '/admin/applications/' + state.kitchenId + '/approve', { validUntil: '2028-12-31' }, 'admin');
    if (!silent) H.play('homie_tap');
  }

  async function actCookSetupAndGoLive(silent) {
    const d = await api('POST', '/cook/dishes', {
      name: 'Maharashtrian home thali',
      desc: '1 plate: 2 chapati, bhaji, varan bhaat, koshimbir',
      price: 95, veg: true, capacity: 10, meals: ['lunch', 'dinner'],
      photo: 'img/dish-maharashtrian-thali.jpg',
      options: { spice: true, lessOil: true, noOnion: true, noGarlic: true, extras: [{ name: 'Extra chapati', price: 10 }] }
    }, 'cook');
    state.dishId = d.id;
    await api('POST', '/cook/dishes', {
      name: 'Pithla bhakri with thecha',
      desc: '1 plate: warm pithla, 2 jowar bhakri, green thecha',
      price: 75, veg: true, capacity: 8, meals: ['lunch'],
      photo: 'img/dish-pithla-bhakri.jpg',
      options: { spice: true, extras: [{ name: 'Extra bhakri', price: 10 }] }
    }, 'cook');
    await api('PATCH', '/cook/me', {
      cutoffs: { lunch: { day: 'same', time: '10:00' }, dinner: { day: 'same', time: '17:00' } },
      slots: [{ meal: 'lunch', start: '12:30', end: '13:30' }, { meal: 'lunch', start: '13:30', end: '14:30' }, { meal: 'dinner', start: '19:30', end: '20:30' }],
      upi: 'anjali@okaxis', contactPhone: COOK_PHONE, setupStep: 99
    }, 'cook');
    const live = await api('POST', '/cook/golive', {}, 'cook');
    state.slotId = (live.slots.find(s => s.meal === 'lunch') || live.slots[0]).id;
    if (!silent) H.play('homie_tap');
  }

  async function actCustomerFav(silent) {
    await api('POST', '/favs/' + state.kitchenId, {}, 'customer');
    if (!silent) H.play('homie_fav');
  }

  async function actCustomerOrder(silent) {
    const kd = await api('GET', `/kitchens/${state.kitchenId}?lat=${PUNE_LOC.lat}&lng=${PUNE_LOC.lng}`, null, 'customer');
    const sl = kd.slots.find(s => s.state === 'open') || kd.slots[0];
    if (!sl) throw new Error('No open slot for Anjali\'s Kitchen');
    state.orderDate = sl.date;
    state.orderMeal = sl.meal;
    state.slotId = sl.pickups[0].id;
    const created = await api('POST', '/orders', {
      cookId: state.kitchenId, date: sl.date, meal: sl.meal, slotId: state.slotId,
      items: [{ dishId: state.dishId, qty: 1, choices: ['Medium', 'Less oil'], extras: [], note: 'Less salt please' }],
      lat: PUNE_LOC.lat, lng: PUNE_LOC.lng
    }, 'customer');
    state.orderId = created.order.id;
    await api('POST', '/orders/' + state.orderId + '/pay', { result: 'success', app: 'Google Pay' }, 'customer');
    if (!silent) H.play('homie_order');
  }

  async function actCookAccept(silent) {
    await api('POST', '/cook/orders/' + state.orderId + '/accept', {}, 'cook');
    if (!silent) H.play('homie_tap');
  }

  async function actClockPastCutoff(silent) {
    const o = await api('GET', '/orders/' + state.orderId, null, 'customer');
    const ping = await api('GET', '/ping');
    const shift = Math.max(0, o.cutoff - ping.now) + 5 * 60e3;
    await api('PATCH', '/admin/settings', { clockShift: shift }, 'admin');
    await api('GET', '/orders/' + state.orderId, null, 'customer');
    if (!silent) H.play('homie_tap');
  }

  async function actCookMarkReady(silent) {
    await api('POST', '/cook/orders/' + state.orderId + '/ready', {}, 'cook');
    const c = await api('GET', '/orders/' + state.orderId, null, 'customer');
    state.orderCode = c.code;
    if (!silent) H.play('homie_ready');
  }

  async function actCustomerArrived(silent) {
    await api('POST', '/orders/' + state.orderId + '/here', {}, 'customer');
    if (!silent) H.play('homie_tap');
  }

  async function actCookHandover(silent) {
    if (!state.orderCode) state.orderCode = (await api('GET', '/orders/' + state.orderId, null, 'customer')).code;
    await api('POST', '/cook/orders/' + state.orderId + '/handover', { code: state.orderCode }, 'cook');
    if (!silent) H.play('homie_ok');
  }

  async function actCustomerFeedback(silent) {
    await api('POST', '/orders/' + state.orderId + '/feedback', { taste: 'home', amount: 'right', tags: [] }, 'customer');
    if (!silent) H.play('homie_fav');
  }

  async function actAdminPayout(silent) {
    await api('POST', '/admin/payouts', { cookId: state.kitchenId, utr: 'UTR20261221DEMO' }, 'admin');
    if (!silent) H.play('homie_tap');
  }

  async function actCookDecline(silent) {
    await api('POST', '/cook/orders/' + state.orderId + '/decline', { reason: 'Sold out' }, 'cook');
    if (!silent) H.play('homie_tap');
  }

  async function actAdminReject(silent) {
    await api('POST', '/admin/applications/' + state.kitchenId + '/reject', {
      reason: 'FSSAI photo not clear', note: 'Please upload a clearer photo in daylight.'
    }, 'admin');
    if (!silent) H.play('homie_tap');
  }

  async function actCookReopenAndResubmit(silent) {
    await api('PATCH', '/cook/me', { reopen: true, chatStep: 10, fssaiPhoto: sampleLicence("Anjali's Kitchen (Clear)", '21526041008821') }, 'cook');
    await api('POST', '/cook/submit', {}, 'cook');
    if (!silent) H.play('homie_tap');
  }

  /* ---------- Scenarios (one crisp, clear action per tap!) ---------- */
  const SCENARIOS = {
    happy: [
      {
        focus: 'all', title: 'All 3 apps logged in & ready',
        desc: 'Cook (Anjali didi), Customer (Priya, Pune), and Admin One are signed in. Tap Next for one crisp action per step.',
        notes: { cook: 'New cook ready to onboard', customer: 'Browsing Pune kitchens', admin: 'Live overview' },
        run: async () => initFrames({ cook: '/join', customer: '/kitchens', admin: '/' })
      },
      {
        focus: 'cook', title: 'Cook submits onboarding & FSSAI',
        desc: 'Anjali submits her kitchen address, Maharashtrian cuisine, 14-digit FSSAI registration & face photo.',
        notes: { cook: 'Waiting for approval', customer: 'Not listed yet', admin: 'New app in Review' },
        changed: ['cook', 'admin'],
        spot: () => ({ role: 'cook', sel: '.steps', label: 'Status: Being checked' }),
        run: async (s) => { await actCookOnboard(s); navFrame('cook', '/waiting'); navFrame('admin', '/review'); }
      },
      {
        focus: 'admin', title: 'Admin opens application in Review',
        desc: 'Admin One checks the submitted FSSAI licence & kitchen address in the review queue.',
        notes: { cook: 'Still waiting…', customer: 'Not listed yet', admin: 'Inspecting FSSAI & photo' },
        changed: ['admin'],
        spot: () => ({ role: 'admin', sel: '[data-a="copy"]', label: 'Verify 14-digit FSSAI' }),
        run: async () => { navFrame('admin', '/review/' + state.kitchenId); }
      },
      {
        focus: 'admin', title: 'Admin approves Anjali\'s Kitchen',
        desc: 'All 4 checklist items verified. Admin clicks Approve — Anjali is notified straight away.',
        notes: { cook: 'Approval alert sent!', customer: 'Hidden until menu is live', admin: 'Approved & logged' },
        changed: ['admin', 'cook'],
        spot: () => ({ role: 'admin', sel: '.band.green', label: 'Approved & audited' }),
        run: async (s) => { await actAdminApprove(s); navFrame('admin', '/review/' + state.kitchenId, true); }
      },
      {
        focus: 'cook', title: 'Cook\'s window lights up!',
        desc: 'Anjali receives the approval — the Homie logo window lights up warm yellow.',
        notes: { cook: 'Approved! Ready for setup', customer: 'Hidden until menu is live', admin: 'Application closed' },
        changed: ['cook'],
        spot: () => ({ role: 'cook', sel: '.house', label: 'Window lit — approved!' }),
        run: async () => { navFrame('cook', '/decision'); }
      },
      {
        focus: 'cook', title: 'Cook adds menu & opens kitchen',
        desc: 'Anjali adds Maharashtrian home thali (₹95) & Pithla bhakri (₹75), sets timings & UPI, and toggles Open.',
        notes: { cook: 'Kitchen Open · Menu live', customer: 'New kitchen appeared!', admin: 'Live count increased' },
        changed: ['cook', 'admin'],
        spot: () => ({ role: 'cook', sel: '[data-a="ktog"]', label: 'Kitchen is now Open!' }),
        run: async (s) => { await actCookSetupAndGoLive(s); navFrame('cook', '/menu'); navFrame('admin', '/cooks'); }
      },
      {
        focus: 'customer', title: 'Customer discovers Anjali\'s Kitchen',
        desc: 'Priya refreshes her Kothrud feed — Anjali\'s Kitchen appears right at the top (closest first).',
        notes: { cook: 'Waiting for first order', customer: 'Closest kitchen · 0.2 km', admin: '7 kitchens live' },
        changed: ['customer'],
        spot: () => ({ role: 'customer', sel: `[data-k="${state.kitchenId}"]`, label: 'Anjali\'s Kitchen is live!' }),
        run: async () => { navFrame('customer', '/kitchens', true); }
      },
      {
        focus: 'customer', title: 'Customer opens menu (address hidden)',
        desc: 'Priya sees real dishes, cook photo & FSSAI badge. Exact flat address stays hidden for cook privacy.',
        notes: { cook: 'Waiting for first order', customer: 'Exact address still hidden', admin: 'Tracking menu_viewed' },
        changed: ['customer'],
        spot: () => ({ role: 'customer', sel: '.pill.fssai', label: 'FSSAI verified · area only' }),
        run: async () => { navFrame('customer', '/k/' + state.kitchenId); }
      },
      {
        focus: 'customer', title: 'Customer saves kitchen as favourite',
        desc: 'Priya taps the heart icon — soft brand chime plays! She\'ll get alerts whenever Anjali posts a menu.',
        notes: { cook: 'New favourite saved', customer: 'Heart filled + brand chime', admin: 'Tracking favourite_added' },
        changed: ['customer'],
        spot: () => ({ role: 'customer', sel: '[data-a="fav"]', label: 'Saved to favourites' }),
        run: async (s) => { await actCustomerFav(s); navFrame('customer', '/k/' + state.kitchenId, true); }
      },
      {
        focus: 'customer', title: 'Customer places & pays ₹95 order',
        desc: 'Priya pre-orders 1 × Maharashtrian home thali via UPI. Brand order sound plays — dark window breathes.',
        notes: { cook: 'New order alert ringing!', customer: 'Waiting (dark window)', admin: 'New order in Waiting' },
        changed: ['customer', 'cook', 'admin'],
        spot: () => ({ role: 'customer', sel: '.house', label: 'Dark window breathing' }),
        run: async (s) => { await actCustomerOrder(s); navFrame('customer', '/order/' + state.orderId); navFrame('cook', '/orders'); navFrame('admin', '/orders?tab=waiting'); }
      },
      {
        focus: 'cook', title: 'New order card lands on Cook',
        desc: 'Anjali sees Priya\'s order with customisations ("Medium · Less oil"), "First order" badge & 15-min timer.',
        notes: { cook: 'Swipe right or tap Accept', customer: 'Waiting for reply…', admin: 'In "Waiting for cook"' },
        changed: ['cook'],
        spot: () => ({ role: 'cook', sel: `[data-acc="${state.orderId}"]`, label: 'Tap Accept (or swipe)' }),
        run: async () => { navFrame('cook', '/orders', true); }
      },
      {
        focus: 'cook', title: 'Cook accepts the order',
        desc: 'Anjali taps Accept! The order moves to "To cook" and Priya gets notified immediately.',
        notes: { cook: 'Moved to "To cook"', customer: 'Confirmed! Address unlocked', admin: 'Moved to "Confirmed"' },
        changed: ['cook', 'admin'],
        spot: () => ({ role: 'cook', sel: '[data-prep]', label: 'Grouped under "To cook"' }),
        run: async (s) => { await actCookAccept(s); navFrame('cook', '/orders', true); navFrame('admin', '/orders?tab=confirmed'); }
      },
      {
        focus: 'customer', title: 'Customer window lights up + address!',
        desc: 'Priya\'s logo window lights up warm yellow! Exact kitchen address, Directions & Call buttons unlock.',
        notes: { cook: 'In "To cook" list', customer: 'Window lit · address shown', admin: 'Order confirmed' },
        changed: ['customer'],
        spot: () => ({ role: 'customer', sel: '.house', label: 'Window lit! Confirmed' }),
        run: async () => { navFrame('customer', '/order/' + state.orderId, true); }
      },
      {
        focus: 'customer', title: 'Cut-off passes → Cooking fresh!',
        desc: 'Clock advances past cut-off. All confirmed orders turn "Cooking" — pink heart steam rises continuously!',
        notes: { cook: 'Ready to cook fresh', customer: 'Pink heart steam rising!', admin: 'Moved to "Cooking"' },
        changed: ['customer', 'admin'],
        spot: () => ({ role: 'customer', sel: '.house', label: 'Pink heart steam rising' }),
        run: async (s) => { await actClockPastCutoff(s); navFrame('customer', '/order/' + state.orderId, true); navFrame('admin', '/orders?tab=cooking'); }
      },
      {
        focus: 'cook', title: 'Cook opens the Prep list',
        desc: 'Anjali sees exact dish totals & customisations (e.g. Less oil) so every box is packed right.',
        notes: { cook: 'Dish totals & Mark ready', customer: 'Still cooking fresh…', admin: 'Order cooking' },
        changed: ['cook'],
        spot: () => ({ role: 'cook', sel: `[data-ready="${state.orderId}"]`, label: 'Tap Mark ready' }),
        run: async () => { navFrame('cook', `/prep/${state.orderDate}/${state.orderMeal}`); }
      },
      {
        focus: 'customer', title: 'Ready! Shutters open & pickup code',
        desc: 'Anjali marks Ready. 3-note ready chime plays, shutters swing OPEN, and the 4-digit code appears.',
        notes: { cook: 'Moved to "Ready for pickup"', customer: () => 'Pickup code: ' + (state.orderCode || '••••'), admin: 'Moved to "Ready"' },
        changed: ['customer', 'cook', 'admin'],
        spot: () => ({ role: 'customer', sel: '.ticket', label: 'Show this 4-digit code' }),
        run: async (s) => { await actCookMarkReady(s); navFrame('customer', '/order/' + state.orderId, true); navFrame('cook', '/orders'); navFrame('admin', '/orders?tab=ready'); }
      },
      {
        focus: 'customer', title: 'Customer taps "I\'m here"',
        desc: 'Priya reaches Anjali\'s kitchen and taps "I\'m here". Cook immediately gets the "Here now" alert.',
        notes: { cook: '"Here now" badge pulsing!', customer: 'Anjali knows you\'re here', admin: 'Arrival timestamp logged' },
        changed: ['customer', 'cook'],
        spot: () => ({ role: 'customer', sel: '[data-a="here"]', label: 'Cook alerted you arrived' }),
        run: async (s) => { await actCustomerArrived(s); navFrame('customer', '/order/' + state.orderId, true); navFrame('cook', '/handover/' + state.orderId); }
      },
      {
        focus: 'cook', title: 'Cook enters code & hands over',
        desc: () => 'Anjali enters Priya\'s pickup code (' + (state.orderCode || '----') + '). Both apps mark the plate Collected!',
        notes: { cook: 'Collected & added to pay', customer: 'Enjoy your plate!', admin: 'Moved to "Collected"' },
        changed: ['cook', 'customer', 'admin'],
        spot: () => ({ role: 'cook', sel: '.pill.green', label: 'Handed over & collected' }),
        run: async (s) => { await actCookHandover(s); navFrame('cook', '/orders', true); navFrame('customer', '/order/' + state.orderId, true); navFrame('admin', '/orders?tab=collected'); }
      },
      {
        focus: 'customer', title: 'Customer rates "Just like home!"',
        desc: 'Priya taps "Just like home" in one tap. Past order is ready for 3-tap "Order again" tomorrow.',
        notes: { cook: '100% rating updated', customer: 'Rated + Order again ready', admin: 'Scorecard updated' },
        changed: ['customer'],
        spot: () => ({ role: 'customer', sel: '[data-again]', label: '3-tap Order again' }),
        run: async (s) => { await actCustomerFeedback(s); navFrame('customer', '/orders', true); }
      },
      {
        focus: 'cook', title: 'Admin sends payout · Loop complete!',
        desc: 'Admin records the weekly UPI payout with UTR. Anjali sees ₹95 Paid + 100% "just like home" in Earnings!',
        notes: { cook: '₹95 Paid (UTR) + 100%', customer: 'Ready to order again', admin: 'Pilot scorecard updated' },
        changed: ['cook', 'admin'],
        spot: () => ({ role: 'cook', sel: '.dash-hero', label: 'Earnings & UTR paid!' }),
        run: async (s) => { await actAdminPayout(s); navFrame('cook', '/earnings'); navFrame('admin', '/insights'); }
      }
    ],

    decline: [
      {
        focus: 'all', title: 'Live kitchen ready for order',
        desc: 'Anjali\'s Kitchen is live in Kothrud, Pune. Priya is viewing her menu.',
        notes: { cook: 'Kitchen Open', customer: 'Viewing menu', admin: 'Live orders monitor' },
        run: async () => { await actCookOnboard(true); await actAdminApprove(true); await actCookSetupAndGoLive(true); initFrames({ cook: '/orders', customer: '/k/' + state.kitchenId, admin: '/orders?tab=waiting' }); }
      },
      {
        focus: 'customer', title: 'Customer places & pays ₹95',
        desc: 'Priya pays via UPI. The dark window breathes while Cook receives the new order card.',
        notes: { cook: 'New order swipe card', customer: 'Waiting (dark window)', admin: 'In "Waiting for cook"' },
        changed: ['customer', 'cook', 'admin'],
        spot: () => ({ role: 'customer', sel: '.house', label: 'Waiting for reply' }),
        run: async (s) => { await actCustomerOrder(s); navFrame('customer', '/order/' + state.orderId); navFrame('cook', '/orders', true); navFrame('admin', '/orders?tab=waiting'); }
      },
      {
        focus: 'cook', title: 'Cook declines ("Sold out")',
        desc: 'Anjali taps "Can\'t do it" → "Sold out". System automatically refunds Priya ₹95 and sets stock to 0.',
        notes: { cook: 'Moved to Done', customer: 'Auto-refund triggered!', admin: 'Moved to Closed' },
        changed: ['cook', 'customer', 'admin'],
        spot: () => ({ role: 'cook', sel: '.pill.grey', label: 'Declined · auto-refunded' }),
        run: async (s) => { await actCookDecline(s); navFrame('cook', '/orders', true); navFrame('admin', '/orders?tab=closed'); }
      },
      {
        focus: 'customer', title: 'Customer sees refund + alternatives',
        desc: 'Calm muted house (no sad face, no red). Refund message + nearby open kitchens appear below.',
        notes: { cook: 'Dish marked 0 left', customer: 'Refunded + alternatives', admin: 'Audit trail logged' },
        changed: ['customer'],
        spot: () => ({ role: 'customer', sel: '.house', label: 'Muted house · refunded' }),
        run: async () => { navFrame('customer', '/order/' + state.orderId, true); }
      },
      {
        focus: 'admin', title: 'Admin verifies refund & timeline',
        desc: 'Admin sees the exact refund reference, reason, and complete order timeline automatically recorded.',
        notes: { cook: 'Menu updated to 0 left', customer: 'Refund update in inbox', admin: 'Full audit trail' },
        changed: ['admin'],
        spot: () => ({ role: 'admin', sel: '.pill.pink', label: 'Declined & refunded' }),
        run: async () => { navFrame('admin', '/orders/' + state.orderId); }
      }
    ],

    reject: [
      {
        focus: 'cook', title: 'Cook submits blurry FSSAI photo',
        desc: 'Anjali finishes chat onboarding and sends her application for checking.',
        notes: { cook: 'Waiting for decision', customer: 'Not visible yet', admin: 'New app in Review' },
        spot: () => ({ role: 'cook', sel: '.steps', label: 'Being checked' }),
        run: async (s) => { await actCookOnboard(s); initFrames({ cook: '/waiting', customer: '/kitchens', admin: '/review/' + state.kitchenId }); }
      },
      {
        focus: 'admin', title: 'Admin rejects ("FSSAI not clear")',
        desc: 'Admin chooses a template reason & note. Exact message is logged and sent to Anjali.',
        notes: { cook: 'Rejection sent', customer: 'Still hidden', admin: 'Logged in Audit log' },
        changed: ['admin', 'cook'],
        spot: () => ({ role: 'admin', sel: '.band.pink', label: 'Rejected with reason' }),
        run: async (s) => { await actAdminReject(s); navFrame('admin', '/review/' + state.kitchenId, true); }
      },
      {
        focus: 'cook', title: 'Cook sees exact reason',
        desc: 'Anjali reads why her application couldn\'t be approved and taps "Fix and send again".',
        notes: { cook: 'Reason + Fix button', customer: 'Still hidden', admin: 'Awaiting resubmission' },
        changed: ['cook'],
        spot: () => ({ role: 'cook', sel: '[data-a="fix"]', label: 'Tap Fix and send again' }),
        run: async () => { navFrame('cook', '/decision'); }
      },
      {
        focus: 'cook', title: 'Cook uploads clearer photo & resubmits',
        desc: 'Anjali re-uploads a daylight FSSAI photo and resubmits — status persists cleanly on server.',
        notes: { cook: 'Back to Waiting', customer: 'Still hidden', admin: 'Back in Review queue!' },
        changed: ['cook', 'admin'],
        spot: () => ({ role: 'cook', sel: '.steps', label: 'Resubmitted!' }),
        run: async (s) => { await actCookReopenAndResubmit(s); navFrame('cook', '/waiting'); navFrame('admin', '/review/' + state.kitchenId, true); }
      },
      {
        focus: 'admin', title: 'Admin approves updated kitchen',
        desc: 'Admin verifies the clear photo and approves. Anjali\'s window lights up and she can add her menu!',
        notes: { cook: 'Approved! Window lit', customer: 'Ready once live', admin: 'Approved & audited' },
        changed: ['admin', 'cook'],
        spot: () => ({ role: 'cook', sel: '.house', label: 'Approved!' }),
        run: async (s) => { await actAdminApprove(s); navFrame('admin', '/review/' + state.kitchenId, true); navFrame('cook', '/decision'); }
      }
    ]
  };

  /* ---------- UI paint ---------- */
  function setLoader(msg) {
    $('#loader').classList.remove('hidden');
    if (msg) $('#loadmsg').textContent = msg;
  }
  function hideLoader() { $('#loader').classList.add('hidden'); }

  function paintUI() {
    const steps = SCENARIOS[state.scenario];
    const st = steps[state.step];
    const total = steps.length;
    $('#counter').textContent = `${state.step + 1} / ${total}`;
    $('#prog').style.width = ((state.step + 1) / total * 100) + '%';
    $('#wNum').textContent = state.step + 1;
    $('#wTitle').textContent = st.title;
    $('#wDesc').textContent = typeof st.desc === 'function' ? st.desc() : st.desc;

    // Gentle bump feedback on step change
    const wm = $('#walkme');
    wm.classList.remove('bump'); void wm.offsetWidth; wm.classList.add('bump');

    const rBadge = $('#wRole');
    rBadge.className = 'role-badge ' + st.focus;
    rBadge.textContent = { cook: 'Cook', customer: 'Customer', admin: 'Admin', all: 'All 3' }[st.focus];

    const isLast = state.step >= total - 1;
    $('#btnPrev').disabled = state.step === 0 || state.busy;
    $('#btnNext').disabled = state.busy;
    $('#btnNext').classList.toggle('loading', state.busy);
    $('#btnReset').disabled = state.busy;
    $('#btnNext').innerHTML = isLast ? 'Replay <i class="ph ph-arrow-counter-clockwise"></i>' : 'Next <i class="ph ph-arrow-right"></i>';

    $('#dots').innerHTML = steps.map((x, i) => `<button class="sdot ${i < state.step ? 'done' : i === state.step ? 'on' : ''}" data-i="${i}" title="${i + 1}. ${esc(x.title)}" aria-label="Step ${i + 1}"></button>`).join('');
    $$('#dots .sdot').forEach(b => b.onclick = () => jumpTo(+b.dataset.i));

    ['cook', 'customer', 'admin'].forEach(r => {
      const col = $('#col-' + r);
      col.classList.toggle('focus', st.focus === r || st.focus === 'all');
      col.classList.toggle('dim', st.focus !== r && st.focus !== 'all');
      const note = $('#note-' + r);
      const txt = typeof st.notes[r] === 'function' ? st.notes[r]() : (st.notes[r] || '');
      note.textContent = txt;
    });

    $$('#scenarios .chip').forEach(b => b.classList.toggle('on', b.dataset.sc === state.scenario));
  }

  async function runStep(idx, silent) {
    const steps = SCENARIOS[state.scenario];
    const st = steps[idx];
    if (!st) return;
    clearSpotlights();
    state.step = idx;
    inStep = true; stepMutated = false; stepNavigated = new Set(); stepForceRefresh = new Set();
    try {
      await st.run(silent);
    } finally {
      inStep = false;
    }
    if (stepMutated || stepForceRefresh.size) {
      const targetRoles = ['cook', 'customer', 'admin'].filter(r =>
        stepForceRefresh.has(r) || (stepMutated && !stepNavigated.has(r))
      );
      if (targetRoles.length) emitSandbox({ to: '*', type: 'change', roles: targetRoles });
    }
    paintUI();
    if (st.changed && !silent) markUpdated(st.changed);
    if (st.spot) {
      const sp = st.spot();
      const myTok = state.spotToken;
      if (sp) spotTimer = setTimeout(() => {
        spotTimer = null;
        if (myTok === state.spotToken) applySpotlight(sp.role, sp, myTok);
      }, 360);
    }
  }

  async function next() {
    if (state.busy) return;
    H.unlockAudio();
    const steps = SCENARIOS[state.scenario];
    if (state.step >= steps.length - 1) return startScenario(state.scenario);
    state.busy = true; paintUI();
    try { await runStep(state.step + 1, false); }
    catch (e) { console.error(e); H.toast(e.message || 'Step failed. Try Reset.'); }
    finally { state.busy = false; paintUI(); }
  }

  async function runSilentDataOnly(idx) {
    const sc = state.scenario;
    if (sc === 'happy') {
      if (idx === 1) await actCookOnboard(true);
      if (idx === 3) await actAdminApprove(true);
      if (idx === 5) await actCookSetupAndGoLive(true);
      if (idx === 8) await actCustomerFav(true);
      if (idx === 9) await actCustomerOrder(true);
      if (idx === 11) await actCookAccept(true);
      if (idx === 13) await actClockPastCutoff(true);
      if (idx === 15) await actCookMarkReady(true);
      if (idx === 16) await actCustomerArrived(true);
      if (idx === 17) await actCookHandover(true);
      if (idx === 18) await actCustomerFeedback(true);
      if (idx === 19) await actAdminPayout(true);
    } else if (sc === 'decline') {
      if (idx === 0) { await actCookOnboard(true); await actAdminApprove(true); await actCookSetupAndGoLive(true); }
      if (idx === 1) await actCustomerOrder(true);
      if (idx === 2) await actCookDecline(true);
    } else if (sc === 'reject') {
      if (idx === 0) await actCookOnboard(true);
      if (idx === 1) await actAdminReject(true);
      if (idx === 3) await actCookReopenAndResubmit(true);
      if (idx === 4) await actAdminApprove(true);
    }
  }

  function frameHashesFor(sc, target) {
    if (sc === 'happy') {
      const k = state.kitchenId, o = state.orderId;
      return {
        cook: target === 0 ? '/join' : target < 4 ? '/waiting' : target === 4 ? '/decision' : target === 5 ? '/menu' : target < 14 ? '/orders' : target === 14 ? `/prep/${state.orderDate}/${state.orderMeal}` : target === 16 ? '/handover/' + o : target === 19 ? '/earnings' : '/orders',
        customer: target < 7 ? '/kitchens' : target < 9 ? '/k/' + k : target < 18 ? '/order/' + o : '/orders',
        admin: target < 2 ? '/' : target < 5 ? '/review/' + k : target < 9 ? '/cooks' : target === 9 || target === 10 ? '/orders?tab=waiting' : target < 13 ? '/orders?tab=confirmed' : target < 15 ? '/orders?tab=cooking' : target < 17 ? '/orders?tab=ready' : target < 19 ? '/orders?tab=collected' : '/insights'
      };
    }
    if (sc === 'decline') {
      const k = state.kitchenId, o = state.orderId;
      return {
        cook: '/orders',
        customer: target === 0 ? '/k/' + k : '/order/' + o,
        admin: target < 2 ? '/orders?tab=waiting' : target === 2 ? '/orders?tab=closed' : '/orders/' + o
      };
    }
    const k = state.kitchenId;
    return {
      cook: target === 0 || target === 3 ? '/waiting' : '/decision',
      customer: '/kitchens',
      admin: '/review/' + k
    };
  }

  async function jumpTo(target) {
    if (state.busy) return;
    const steps = SCENARIOS[state.scenario];
    if (target < 0 || target >= steps.length || target === state.step) return;
    if (target === state.step + 1) return next();
    state.busy = true;
    clearSpotlights();
    setLoader(`Jumping to Step ${target + 1}…`);
    try {
      await bootstrapFresh();
      for (let i = 0; i < target; i++) await runSilentDataOnly(i);
      state.step = target;
      const hashes = frameHashesFor(state.scenario, target);
      initFrames(hashes);
      paintUI();
      const sp = steps[target].spot && steps[target].spot();
      const myTok = state.spotToken;
      if (sp) spotTimer = setTimeout(() => {
        spotTimer = null;
        if (myTok === state.spotToken) applySpotlight(sp.role, sp, myTok);
      }, 900);
    } catch (e) { console.error(e); H.toast(e.message || 'Could not jump to step.'); }
    finally { state.busy = false; hideLoader(); paintUI(); }
  }

  async function startScenario(sc) {
    if (state.busy) return;
    state.busy = true;
    state.scenario = sc;
    clearSpotlights();
    setLoader('Preparing scenario…');
    try {
      await bootstrapFresh();
      await runStep(0, true);
    } catch (e) {
      console.error(e);
      $('#loadmsg').innerHTML = `<span class="err">${esc(e.message)}</span><br>Make sure <code>node server.js</code> is running.`;
      return;
    } finally {
      state.busy = false;
      paintUI();
      fitPhones();
    }
    hideLoader();
  }

  /* ---------- Controls ---------- */
  $('#btnNext').onclick = next;
  $('#btnPrev').onclick = () => jumpTo(state.step - 1);
  $('#btnReset').onclick = () => startScenario(state.scenario);
  $$('#scenarios .chip').forEach(b => b.onclick = () => { if (b.dataset.sc !== state.scenario) startScenario(b.dataset.sc); });
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft' && state.step > 0) jumpTo(state.step - 1);
  });

  startScenario('happy');
})();
