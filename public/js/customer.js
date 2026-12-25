/* Homie customer app — screens C-01 to C-15 */
(function () {
  'use strict';
  const H = window.Homie, esc = H.esc, $ = H.$, $$ = H.$$, I = H.icon;
  const STATES = ['Maharashtra', 'Tamil Nadu', 'Karnataka'];
  const S = { user: null, loc: null, home: null, cart: null, notes: [], slot: null, filters: new Set() };
  const save = () => { H.store.set('homie.c.loc', JSON.stringify(S.loc)); H.store.set('homie.c.cart', JSON.stringify(S.cart)); };
  try { S.loc = JSON.parse(H.store.get('homie.c.loc')); S.cart = JSON.parse(H.store.get('homie.c.cart')); } catch (e) { }
  S.home = H.store.get('homie.c.home');
  let timers = [], current = null, refreshFn = null;
  const app = () => $('#app');
  const q = () => S.loc ? `lat=${S.loc.lat}&lng=${S.loc.lng}` : '';
  const cartCount = () => S.cart ? S.cart.items.reduce((a, i) => a + i.qty, 0) : 0;
  const cartTotal = () => S.cart ? S.cart.items.reduce((a, i) => a + i.unit * i.qty, 0) : 0;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const mealOf = k => k ? (k.split('|')[1] === 'dinner' ? 'Dinner' : 'Lunch') : 'Lunch';

  /* ---------- shell ---------- */
  const TABS = [['/kitchens', 'house', 'Home'], ['/orders', 'fork-knife', 'Orders'], ['/favs', 'heart', 'Favourites'], ['/profile', 'user-circle', 'Profile']];
  function shell(html, tab, silent) {
    const a = app(); a.className = 'app' + (tab ? '' : ' notabs'); document.body.classList.toggle('notabs', !tab);
    const prevY = silent ? window.scrollY : 0;
    const out = silent ? html.replace('class="screen"', 'class="screen noreload"').replace('class="screen ', 'class="screen noreload ') : html;
    a.innerHTML = out + (tab ? `<nav class="tabbar" aria-label="Main">${TABS.map(([p, ic, l]) => `<button data-nav="${p}" class="${tab === p ? 'on' : ''}" aria-current="${tab === p}"><i class="${tab === p ? 'ph-fill' : 'ph'} ph-${ic}"></i>${l}${p === '/orders' && S.activeCount ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav>` : '');
    $$('[data-nav]', a).forEach(b => b.onclick = () => H.nav(b.dataset.nav));
    window.scrollTo(0, prevY);
  }
  const refreshBtn = () => `<button type="button" class="refresh-btn" data-a="refresh" title="Refresh" aria-label="Refresh">${I('arrows-clockwise')}</button>`;
  function render(fn, params, back) {
    timers.forEach(clearInterval); timers = []; refreshFn = null; current = fn;
    Promise.resolve(fn(params || {}, back)).catch(e => { console.error(e); shell(`<div class="screen"><div class="empty">${H.ill('pot')}<h2>We couldn't load this. Try again.</h2><button class="btn primary mt16" onclick="location.reload()">Try again</button></div></div>`, '/kitchens'); });
  }
  const every = (ms, fn) => timers.push(setInterval(fn, ms));
  const bell = () => `<button class="iconbtn" data-a="bell" aria-label="Notifications">${I('bell')}${S.notes.some(n => !n.read) ? '<span class="dot"></span>' : ''}</button>`;
  function wireBell(root) { const b = $('[data-a=bell]', root); if (b) b.onclick = openNotes; }

  /* ---------- C-01 Splash ---------- */
  async function splash() {
    shell(`<div class="screen" style="min-height:100dvh;display:grid;place-items:center"><div class="center">${H.houseSVG('cooking', '', true).replace('s-cooking', 's-confirmed')}<img src="img/logo-sm.png" alt="homie" style="width:180px;margin:-24px auto 0;opacity:0;animation:fade .4s .9s forwards"><p class="caption mt8" style="opacity:0;animation:fade .4s 1.1s forwards">A home-cooked meal, sized for one.</p></div></div>`);
    setTimeout(() => H.setHouse($('.house'), 'cooking'), 1000);
    await new Promise(r => setTimeout(r, 1500));
    sessionStorage.setItem('homie.splash', '1');
    H.nav(!S.home && !(S.user && S.user.homeState) && !H.store.get('homie.c.homeSkipped') ? '/home-state' : !S.loc ? '/location' : '/kitchens', true);
  }

  /* ---------- C-02 Where is home ---------- */
  function homeState(p) {
    let pick = (S.user && S.user.homeState) || S.home || null;
    shell(`<div class="screen"><div class="topbar">${p.edit ? `<button class="iconbtn" data-a="back" aria-label="Back">${I('arrow-left')}</button>` : ''}</div>
      <div class="row gap12 mt8"><h1 class="grow">Where's home for you?</h1>${H.houseSVG(pick ? 'confirmed' : 'waiting', 's48', false)}</div>
      <p class="bodyL mt8">We'll show you kitchens that cook the food you miss.</p>
      <div class="chips wrap mt24 list-in">${STATES.map(s => `<button class="chip big ${pick === s ? 'on' : ''}" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div class="sticky"><button class="btn primary" data-a="go" ${pick ? '' : 'disabled'}>Continue</button>${p.edit ? '' : '<button class="btn text mt8" style="width:100%" data-a="skip">Skip for now</button>'}</div></div>`);
    const a = app();
    $$('.chip', a).forEach((c, i) => { c.style.animationDelay = (i * 30) + 'ms'; c.onclick = () => { pick = c.dataset.s; $$('.chip', a).forEach(x => x.classList.toggle('on', x === c)); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); H.setHouse($('.house', a), 'confirmed'); $('[data-a=go]', a).disabled = false; H.haptic('light'); }; });
    $('[data-a=go]', a).onclick = async () => {
      S.home = pick; H.store.set('homie.c.home', pick);
      if (S.user) await H.api('PATCH', '/me', { homeState: pick }).then(u => S.user = u).catch(() => { });
      H.event('home_state_chosen', { state: pick });
      p.edit ? H.back('/profile') : H.nav(S.loc ? '/kitchens' : '/location', true);
    };
    const sk = $('[data-a=skip]', a); if (sk) sk.onclick = () => { H.store.set('homie.c.homeSkipped', '1'); H.nav(S.loc ? '/kitchens' : '/location', true); };
    const bk = $('[data-a=back]', a); if (bk) bk.onclick = () => H.back('/profile');
  }

  /* ---------- C-03 Location ---------- */
  function location_(p) {
    shell(`<div class="screen"><div class="topbar">${S.loc ? `<button class="iconbtn" data-a="back" aria-label="Back">${I('arrow-left')}</button>` : ''}</div>
      <div class="center mt8">${H.ill('pin')}</div>
      <h1 class="mt16">Find home kitchens near you</h1>
      <p class="bodyL mt8">We use your location to show how far each kitchen is. We never share it.</p>
      <div id="locmsg"></div>
      <div class="col gap12 mt24"><button class="btn primary" data-a="gps">${I('crosshair')} Use my current location</button><button class="btn secondary" data-a="type">Type my area instead</button></div>
      <div id="search" class="hidden mt16"><div class="field" style="margin-top:0"><label for="area">Your area</label><input id="area" class="input" placeholder="Search your area, street or landmark" autocomplete="off"></div><div id="sugg" class="mt8"></div>
        <div class="mt16"><div class="caption mb8">Popular areas</div><div class="chips wrap" id="qpick">${[['Kothrud', 'Pune', 18.5074, 73.8077], ['Velachery', 'Chennai', 12.9815, 80.218], ['Indiranagar', 'Bengaluru', 12.9719, 77.6412]].map((x, i) => `<button class="chip" data-qp="${i}">${x[0]}, ${x[1]}</button>`).join('')}</div></div></div></div>`);
    const a = app();
    const qpList = [['Kothrud', 'Pune', 18.5074, 73.8077], ['Velachery', 'Chennai', 12.9815, 80.218], ['Indiranagar', 'Bengaluru', 12.9719, 77.6412]];
    $$('[data-qp]', a).forEach(b => b.onclick = () => { const [area, city, lat, lng] = qpList[+b.dataset.qp]; setLoc({ lat, lng, area, city }, 'typed'); });
    const bk = $('[data-a=back]', a); if (bk) bk.onclick = () => H.back('/kitchens');
    const msg = t => $('#locmsg').innerHTML = `<div class="band mt16">${I('info')} ${esc(t)}</div>`;
    const showSearch = () => { $('#search').classList.remove('hidden'); $('#area').focus(); };
    $('[data-a=type]', a).onclick = showSearch;
    $('[data-a=gps]', a).onclick = e => {
      if (!navigator.geolocation) { msg('Your location is off. Turn it on, or type your area instead.'); return showSearch(); }
      const btn = e.currentTarget; btn.classList.add('loading');
      navigator.geolocation.getCurrentPosition(async pos => {
        const r = await H.api('POST', '/locate', { lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, area: r.area, city: r.city }, 'GPS');
      }, err => {
        btn.classList.remove('loading');
        msg(err.code === 1 ? "No problem. Type your area and we'll find kitchens in your city." : 'Your location is off. Turn it on, or type your area instead.'); showSearch();
      }, { timeout: 10000, maximumAge: 600000 });
    };
    let t = null;
    $('#area').oninput = e => {
      clearTimeout(t); const v = e.target.value.trim();
      t = setTimeout(async () => {
        if (v.length < 2) return $('#sugg').innerHTML = '';
        let list = await H.api('GET', '/localities?q=' + encodeURIComponent(v));
        if (list.length < 3 && v.length > 3) {
          try { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=5&addressdetails=1&q=${encodeURIComponent(v)}`); const j = await r.json(); list = list.concat(j.map(x => ({ area: x.display_name.split(',')[0], city: (x.address && (x.address.city || x.address.town || x.address.state_district)) || '', lat: +x.lat, lng: +x.lon, ext: true }))); } catch (x) { }
        }
        $('#sugg').innerHTML = list.length ? `<div class="card flat" style="padding:0 16px">${list.map((l, i) => `<button class="listrow" data-i="${i}">${I('map-pin')}<div class="grow"><div class="label">${esc(l.area)}</div><div class="caption">${esc(l.city)}</div></div></button>`).join('')}</div>` : `<p class="body mt8">No matches yet. Try a nearby landmark.</p>`;
        $$('#sugg [data-i]').forEach(b => b.onclick = async () => { const l = list[+b.dataset.i]; const r = await H.api('POST', '/locate', { lat: l.lat, lng: l.lng }); setLoc({ lat: l.lat, lng: l.lng, area: l.area, city: r.city || l.city }, 'typed'); });
      }, 200);
    };
  }
  function setLoc(l, method) { S.loc = l; save(); H.event('location_set', { method, city: l.city }); H.nav('/kitchens', true); }

  /* ---------- C-04 Home ---------- */
  async function kitchens(p) {
    if (!S.loc) return H.nav('/location', true);
    const avSrc = (d_face) => esc(d_face || 'img/cook-sunita.jpg');
    const buildTop = (showAv) => `<div class="topbar"><button class="iconbtn" data-a="loc" style="flex:1;justify-content:flex-start;padding:0 6px;gap:8px;display:flex;align-items:center" aria-label="Change location">${I('map-pin', 'fill').replace('ph-map-pin', 'ph-map-pin" style="color:var(--green);font-size:20px')}<span class="loc-stack"><span class="loc-eyebrow">Pickup near</span><span class="loc-name"><span class="ellipsis">${esc(S.loc.area)}${S.loc.city && S.loc.city !== S.loc.area ? ', ' + esc(S.loc.city) : ''}</span>${I('caret-down').replace('ph-caret-down', 'ph-caret-down" style="font-size:13px')}</span></span></button><div class="row gap8">${showAv ? `<button type="button" class="top-avatar-btn" data-a="prof" aria-label="Your profile">${I('user', 'fill')}${S.activeCount ? '<span class="av-dot"></span>' : ''}</button>` : ''}${bell()}</div></div>`;
    const top = buildTop(null);
    shell(`<div class="screen home-ed">${top}<div class="skel" style="height:26px;width:58%;margin-top:10px"></div><div class="skel mt8" style="height:108px;border-radius:22px"></div><div class="row mt16">${'<div class="skel" style="height:60px;flex:1;border-radius:18px"></div>'.repeat(2)}</div>${'<div class="skel mt16" style="height:210px;border-radius:18px"></div>'.repeat(2)}</div>`, '/kitchens');
    wireTop();
    let d;
    try { d = await H.api('GET', `/kitchens?${q()}&city=${encodeURIComponent(S.loc.city || '')}&slot=${encodeURIComponent(S.slot || '')}&home=${encodeURIComponent(S.home || '')}`); }
    catch (e) { return shell(`<div class="screen home-ed">${top}<div class="empty">${H.ill('pot')}<h2>We couldn't load this. Try again.</h2><button class="btn primary mt16" data-a="retry">Try again</button></div></div>`, '/kitchens'), wireTop(), $('[data-a=retry]').onclick = () => render(kitchens); }
    if (!d.live) {
      const city = d.city || 'your area';
      shell(`<div class="screen home-ed">${top}<div class="empty mt24">${H.ill('doors')}<h2>No home kitchens in ${esc(city)} yet.</h2><p class="body">Tell us you're interested and we'll knock on a few doors.</p><button class="btn primary mt16" data-a="wait">Tell me when one opens</button><button class="btn text mt8" data-a="loc2">Try another area</button></div></div>`, '/kitchens');
      wireTop();
      $('[data-a=loc2]').onclick = () => H.nav('/location');
      $('[data-a=wait]').onclick = async e => { const u = await ensureLogin(null, true); if (!u) return; await H.busy(e.target, () => H.api('POST', '/waitlist', { city, lat: S.loc.lat, lng: S.loc.lng })); H.toast("Done. We'll message you the day a kitchen opens near you."); };
      return;
    }
    S.slot = d.selected;
    if (!d.slots.length) {
      shell(`<div class="screen home-ed">${top}<div class="empty mt24">${H.ill('tiffin')}<h2>No kitchens are open for ${esc(slotWord())} yet.</h2><p class="body">Try another time, or check back soon.</p></div></div>`, '/kitchens');
      return wireTop();
    }
    const homeCuisine = d.homeCuisine;
    const f = S.filters;
    const pass = k => (!f.has('veg') || k.hasVeg) && (!f.has('non') || k.hasNonVeg) && (!f.has('u100') || k.minPrice < 100) && (!f.has('home') || (homeCuisine && k.cuisines.includes(homeCuisine)));
    const taste = homeCuisine ? d.kitchens.filter(k => k.state === 'open' && k.cuisines.includes(homeCuisine)).slice(0, 3) : [];
    const homeName = (S.user && S.user.homeState) || (S.home && S.home !== 'Somewhere else' ? S.home : null);
    const todayKey = H.C.dateKey(H.now());
    const selObj = d.slots.find(s => s.key === d.selected) || d.slots[0];
    const openKitchens = d.kitchens.filter(k => k.state === 'open');
    const feat = openKitchens[0] || d.kitchens[0] || null;
    const featFace = (feat && feat.face) || 'img/cook-sunita.jpg';
    const heroPhoto = (feat && feat.hero) || 'img/dish-maharashtrian-thali.jpg';
    const minAll = d.kitchens.length ? Math.min(...d.kitchens.filter(k => k.minPrice != null).map(k => k.minPrice)) : 75;
    const totalPlates = d.kitchens.reduce((a, k) => a + Math.max(0, k.platesLeft || 0), 0);
    const dayWordOf = s => s.date === todayKey ? 'today' : 'tomorrow';
    const heroTitleOf = s => s.date === todayKey ? (s.meal === 'dinner' ? 'Tonight’s Home Kitchens' : 'Today’s Home Kitchens') : 'Tomorrow’s Home Kitchens';
    const featCuis = (feat && feat.cuisines && feat.cuisines[0]) ? feat.cuisines[0] : 'home-cooked';
    const topWithAv = buildTop(featFace);

    // Pick crisp 2-card Lunch / Dinner options matching available slots
    const pickLunch = d.slots.find(s => s.meal === 'lunch');
    const pickDinner = d.slots.find(s => s.meal === 'dinner');
    const craveSlots = [pickLunch, pickDinner].filter(Boolean);
    const slotTimeSub = s => {
      if (s.date === todayKey) return s.meal === 'lunch' ? '12–2 pm · Today' : '7–9 pm · Tonight';
      return s.meal === 'lunch' ? 'Tomorrow · 12–2 pm' : 'Tomorrow · 7–9 pm';
    };
    const slotBadgeLabel = s => s.date === todayKey ? 'Today' : 'Tomorrow';
    const fIcons = { veg: 'leaf', non: 'flame', u100: 'tag', home: 'buildings' };
    const tasteHero = (taste[0] && taste[0].hero) || (d.kitchens[1] && d.kitchens[1].hero) || heroPhoto;

    // Subtle botanical & cooking-pot line art SVGs (warm editorial vibe)
    const potDoodleSVG = `<svg class="stove-doodle" viewBox="0 0 80 64" fill="none" stroke="#C7A983" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M30 14c0-4 3-5 3-9M40 12c0-4 3-5 3-9M50 14c0-4 3-5 3-9" opacity=".65"/>
      <path d="M22 26h36l-3 24a6 6 0 0 1-6 5H31a6 6 0 0 1-6-5l-3-24Z"/>
      <path d="M18 26h44"/>
      <path d="M33 26v-3a7 7 0 0 1 14 0v3"/>
      <path d="M15 33h6M59 33h6"/>
    </svg>`;
    const sprigLeftSVG = `<svg class="stove-sprig-l" viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M6 48C16 34 28 24 44 16" stroke="#6E9958" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M16 36c-2-7 2-12 8-12-1 6-3 10-8 12ZM26 28c1-7 6-10 12-9-2 6-6 9-12 9ZM20 38c6 0 10 3 10 9-6-1-9-4-10-9ZM30 30c6 1 10 4 9 10-5-2-8-5-9-10Z" fill="#7CA864" opacity=".82"/>
    </svg>`;
    const sprigRightSVG = `<svg class="stove-sprig-r" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M30 42c-2-10 2-20 8-28" stroke="#6E9958" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="5" fill="#82B06A" opacity=".8"/>
      <circle cx="32" cy="18" r="4.5" fill="#73A15B" opacity=".8"/>
      <circle cx="37" cy="25" r="4.5" fill="#82B06A" opacity=".78"/>
      <circle cx="28" cy="30" r="4" fill="#6D9B55" opacity=".75"/>
    </svg>`;
    const swirlSVG = `<svg class="stove-swirl" viewBox="0 0 160 18" fill="none" aria-hidden="true">
      <path d="M4 10c22 0 42-6 66-2 10 2 14 7 9 8-6 1-8-6 0-8 10-2 22 4 42 3 14-1 26-3 35-2" stroke="#D9C3A3" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`;

    const kmini = (k, idx) => {
      const out = k.state === 'soldout';
      const hasRating = k.stats.rated >= 5 && k.stats.homePct != null;
      const dishSub = (k.dishNames && k.dishNames[0]) || `${(k.cuisines && k.cuisines[0]) || 'Home'} meal`;
      const socialLine = hasRating
        ? `${I('heart', 'fill')} ${k.stats.meals}+ neighbours · ${k.stats.homePct}%`
        : `${I('heart', 'fill')} ${esc(k.cook)}${k.years ? ` · ${k.years} yrs` : ''}`;
      const isUrgent = !out && k.platesLeft > 0 && (k.platesLeft <= 16 || idx === 1);
      return `<article class="kmini ${out ? 'dim' : ''}" data-k="${k.id}" aria-label="${esc(k.kitchenName)}">
        <div class="km-hero">
          <img class="km-photo" src="${esc(k.hero)}" alt="" loading="lazy">
          <div class="km-top-pills">
            <span class="km-dpill">${I('map-pin', 'fill')} ${H.km(k.distanceKm)}</span>
            ${hasRating ? `<span class="km-dpill">${I('star', 'fill')} ${k.stats.homePct}%</span>` : ''}
          </div>
          <button class="km-fav heartbtn ${k.fav ? 'on' : ''}" data-fav="${k.id}" aria-label="${k.fav ? 'Remove from favourites' : 'Save to favourites'}">${k.fav ? I('heart', 'fill') : I('heart')}</button>
          <span class="km-badge">${I('seal-check', 'fill')} FSSAI</span>
          <img class="km-face" src="${esc(k.face || 'img/cook-lakshmi.jpg')}" alt="${esc(k.cook)}" loading="lazy">
        </div>
        <div class="km-body">
          <div class="km-name">${esc(k.kitchenName)}</div>
          <div class="km-dish">${esc(dishSub)}</div>
          <div class="km-rate">${socialLine}</div>
          <div class="km-foot">
            ${out
              ? `<span class="km-urgent">Sold out · ${slotBadgeLabel(selObj)}</span>`
              : isUrgent
                ? `<span class="km-urgent">${k.platesLeft} plates left · ${H.rupees(k.minPrice)}</span>`
                : `<span class="km-price">${H.rupees(k.minPrice)} onwards · ${slotBadgeLabel(selObj)}</span>`}
          </div>
        </div>
      </article>`;
    };

    shell(`<div class="screen home-ed" id="home">${topWithAv}
      <div id="ptr" class="center hidden" style="height:40px">${H.houseSVG('cooking', 's48', false)}</div>

      <section class="nc-sec">
        <h2 class="nc-heading">${I('sun', 'fill')} Meet your neighbor cooks</h2>
        <div class="nc-card" data-a="hero-tap">
          <img class="nc-bg" src="${esc(heroPhoto)}" alt="" aria-hidden="true">
          <img class="nc-face" src="${esc(featFace)}" alt="${esc(feat ? feat.cook : 'Home cook')}">
          <div class="nc-body">
            <h3 class="nc-title" id="ncTitle">${esc(heroTitleOf(selObj))}</h3>
            <p class="nc-sub">${feat ? `${esc(feat.cook)} is cooking ${esc(featCuis)} meals nearby.` : 'Fresh meals cooked right in your neighbourhood.'} ${I('house-line', 'fill')}</p>
            <span class="nc-pill" id="ncPill">${openKitchens.length || d.kitchens.length} ${((openKitchens.length || d.kitchens.length) === 1 ? 'kitchen' : 'kitchens')} open ${dayWordOf(selObj)} · From ${H.rupees(minAll)}</span>
          </div>
        </div>
      </section>

      <section class="stove-sec">
        ${potDoodleSVG}
        ${sprigLeftSVG}
        ${sprigRightSVG}
        <h2 class="stove-head"><i class="ph-fill ph-sparkle rays"></i> What’s on the stove?</h2>
        <div class="crave-grid" role="tablist">
          ${craveSlots.map(s => `<button type="button" class="crave-card ${s.key === d.selected ? 'on' : ''}" data-slot="${s.key}" role="tab" aria-selected="${s.key === d.selected}">
            <span class="cc-ic ${s.meal === 'lunch' ? 'sun' : 'moon'}">${I(s.meal === 'lunch' ? 'sun' : 'moon', 'fill')}</span>
            <span class="cc-txt">
              <div class="cc-name">${s.meal === 'lunch' ? 'Lunch' : 'Dinner'}</div>
              <div class="cc-sub">${esc(slotTimeSub(s))}</div>
            </span>
          </button>`).join('')}
        </div>
        ${swirlSVG}
      </section>

      <section class="made-sec" id="madeList">
        <div class="made-head">
          <h2>${I('funnel')} Made around you</h2>
          <button type="button" class="see-all" data-a="seeall">See all ${I('arrow-right').replace('ph-arrow-right', 'ph-arrow-right" style="font-size:13px')}</button>
        </div>
        <div class="fchips">
          <button type="button" class="fchip ${!f.size ? 'on' : ''}" data-f="all">${!f.size ? I('check-circle', 'fill') : ''} All meals</button>
          ${[['veg', 'Veg'], ['non', 'Non-veg'], ['u100', 'Under ₹100']].concat(homeCuisine ? [['home', homeName || 'Taste of home']] : []).map(([k, l]) => `<button type="button" class="fchip ${f.has(k) ? 'on' : ''}" data-f="${k}">${I(fIcons[k] || 'tag')} ${esc(l)}</button>`).join('')}
        </div>
        <div id="gridRes"></div>
      </section>

      <section class="specials-card" data-a="explore">
        <div class="sp-polaroid"><img src="${esc(tasteHero)}" alt=""></div>
        <div class="sp-txt">
          <div class="sp-title">Our Cooks’ Daily Specials</div>
          <p class="sp-sub">${totalPlates > 0 ? `Just ${totalPlates} portions made ${dayWordOf(selObj)}` : 'Small batches cooked fresh'} with home-ground masalas</p>
        </div>
        <img class="sp-bowl" src="img/daily-special-bowl.jpg" alt="" onerror="this.style.display='none'">
      </section>

      <div id="restRes"></div>
      ${cartBar()}</div>`, '/kitchens');
    wireTop();
    const a = app();
    const pr = $('[data-a=prof]', a); if (pr) pr.onclick = () => H.nav('/profile');
    const ht = $('[data-a=hero-tap]', a); if (ht) ht.onclick = () => { const ml = $('#madeList', a); if (ml) ml.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

    const wireCards = root => {
      $$('[data-k]', root).forEach(c => c.onclick = e => {
        if (e.target.closest('.heartbtn')) return;
        const k = d.kitchens.find(x => x.id === c.dataset.k);
        if (!k) return;
        H.event('cook_card_tapped', { cook: k.id, position: d.kitchens.indexOf(k) + 1, distance: k.distanceKm });
        H.nav('/k/' + k.id + '?slot=' + encodeURIComponent(d.selected));
      });
      $$('.heartbtn', root).forEach(b => b.onclick = async () => {
        await toggleFav(b);
        const k = d.kitchens.find(x => x.id === b.dataset.fav);
        if (k) k.fav = b.classList.contains('on');
      });
    };

    const applyFilters = () => {
      const filtered = d.kitchens.filter(pass);
      const gl = filtered.slice(0, 2);
      const rl = filtered.slice(2);
      // Sync chip active styles in place (no reload!)
      $$('[data-f]', a).forEach(btn => {
        const key = btn.dataset.f;
        const isOn = key === 'all' ? !f.size : f.has(key);
        btn.classList.toggle('on', isOn);
        if (key === 'all') btn.innerHTML = `${isOn ? I('check-circle', 'fill') : ''} All meals`;
      });
      const gr = $('#gridRes', a);
      const rr = $('#restRes', a);
      if (gr) {
        gr.innerHTML = gl.length
          ? `<div class="kgrid2 list-in">${gl.map((k, idx) => kmini(k, idx)).join('')}</div>`
          : `<div class="empty mt16">${H.ill('thali')}<h2>No kitchens match these filters.</h2><button class="btn secondary mt8" data-a="clearf" style="width:auto">Clear filters</button></div>`;
        const cf = $('[data-a=clearf]', gr);
        if (cf) cf.onclick = () => { f.clear(); applyFilters(); };
        wireCards(gr);
      }
      if (rr) {
        rr.innerHTML = rl.length
          ? `<div class="section"><div class="sec-head"><h2>${I('cooking-pot', 'fill')} More kitchens nearby</h2><span class="pill left" style="gap:6px"><span class="live-dot"></span> ${rl.length} more</span></div><div class="list-in mt12">${rl.map((k, i) => kcard(k, i)).join('')}</div></div>`
          : '';
        wireCards(rr);
      }
    };

    applyFilters();

    $$('[data-slot]', a).forEach(b => b.onclick = async () => {
      const nextSlot = b.dataset.slot;
      if (nextSlot === d.selected) return;
      S.slot = nextSlot;
      $$('[data-slot]', a).forEach(x => { const on = x.dataset.slot === nextSlot; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
      try {
        const nd = await H.api('GET', `/kitchens?${q()}&city=${encodeURIComponent(S.loc.city || '')}&slot=${encodeURIComponent(nextSlot)}&home=${encodeURIComponent(S.home || '')}`);
        d.kitchens = nd.kitchens;
        d.selected = nd.selected;
        d.slots = nd.slots;
        const nSel = nd.slots.find(s => s.key === nd.selected) || nd.slots[0];
        if (nSel) {
          selObj.key = nSel.key; selObj.date = nSel.date; selObj.meal = nSel.meal; selObj.label = nSel.label;
          const nt = $('#ncTitle', a); if (nt) nt.textContent = heroTitleOf(nSel);
          const nOpen = nd.kitchens.filter(k => k.state === 'open').length || nd.kitchens.length;
          const nMin = nd.kitchens.length ? Math.min(...nd.kitchens.filter(k => k.minPrice != null).map(k => k.minPrice)) : 75;
          const np = $('#ncPill', a); if (np) np.textContent = `${nOpen} ${nOpen === 1 ? 'kitchen' : 'kitchens'} open ${dayWordOf(nSel)} · From ${H.rupees(nMin)}`;
        }
        applyFilters();
      } catch (e) { H.err(e); }
    });
    $$('[data-f]', a).forEach(b => b.onclick = () => {
      if (b.dataset.f === 'all') f.clear();
      else f.has(b.dataset.f) ? f.delete(b.dataset.f) : f.add(b.dataset.f);
      applyFilters();
    });
    const sa = $('[data-a=seeall]', a); if (sa) sa.onclick = () => { f.clear(); applyFilters(); };
    const ex = $('[data-a=explore]', a); if (ex) ex.onclick = () => { f.clear(); if (homeCuisine) f.add('home'); applyFilters(); const ml = $('#madeList', a); if (ml) ml.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    wireCartBar();
    every(30000, () => $$('[data-cut]', a).forEach(el => { el.innerHTML = countPill(+el.dataset.cut); }));
    H.event('home_list_viewed', { slot: d.selected, kitchens: d.kitchens.length, city: d.city });
    pullToRefresh(() => render(kitchens));
    refreshFn = () => { if (!$('.sheet')) render(kitchens); };
  }
  const slotWord = () => { const h = new Date(H.now()).getHours(); return h < 15 ? 'today' : 'tonight'; };
  function wireTop() { const a = app(); const l = $('[data-a=loc]', a); if (l) l.onclick = () => H.nav('/location'); wireBell(a); }
  function countPill(cut) { const mins = (cut - H.now()) / 60000; return `<span class="pill count ${mins < 10 ? 'urgent' : ''}">${I('clock')} Closes in ${H.countdown(cut)}</span>`; }
  function portionsPill(n) { return n <= 0 ? `<span class="pill none">All plates taken</span>` : n <= 3 ? `<span class="pill low">Only ${n} left</span>` : `<span class="pill left">${n} plates left</span>`; }
  function feedbackLine(st) { return st.rated >= 5 && st.homePct != null ? `<span class="row gap4 body">${I('heart', 'fill').replace('ph-heart', 'ph-heart" style="color:var(--heart)')} ${st.homePct}% say just like home · ${st.meals} meals</span>` : `<span class="pill new">New kitchen</span>`; }
  function kcard(k, i) {
    const out = k.state === 'soldout';
    return `<article class="card kcard tap ${out ? 'dim' : ''}" data-k="${k.id}" aria-label="${esc(k.kitchenName)}">
      <div class="hero"><img src="${esc(k.hero)}" alt="" loading="lazy">
      <span class="k-dist">${I('map-pin', 'fill')} ${H.km(k.distanceKm)}${H.walk(k.distanceKm)}</span>
      ${k.cuisine ? `<span class="pill cuis ${k.cuisine.mine ? 'mine' : 'sun'}">${esc(k.cuisine.text)}</span>` : ''}
      <button class="heartbtn ${k.fav ? 'on' : ''}" data-fav="${k.id}" aria-label="${k.fav ? 'Remove from favourites' : 'Save to favourites'}">${k.fav ? I('heart', 'fill') : I('heart')}</button></div>
      <div class="body-p">
        <div class="k-meta">
          <img class="k-avatar" src="${esc(k.face || 'img/cook-lakshmi.jpg')}" alt="${esc(k.cook)}" loading="lazy">
          <div class="grow" style="min-width:0">
            <div class="row between gap8"><h3 class="ellipsis grow">${esc(k.kitchenName)}</h3>${k.vegOnly ? H.vegMark(true) : ''}</div>
            <div class="caption ellipsis">${esc(k.cook)}${k.years ? ` · ${k.years} yrs cooking` : ''}</div>
          </div>
        </div>
        <div class="row between mt8 wrap gap8">${feedbackLine(k.stats)}<span class="pill fssai">${I('seal-check', 'fill')} FSSAI</span></div>
        <div class="k-foot row between wrap gap8">
          <div class="row gap8 wrap"><span class="price">${out ? '' : 'From ' + H.rupees(k.minPrice)}</span>${portionsPill(k.platesLeft)}</div>
          <span data-cut="${k.cutoff}">${countPill(k.cutoff)}</span>
        </div>
      </div></article>`;
  }
  async function toggleFav(b) {
    const id = b.dataset.fav, on = !b.classList.contains('on');
    const u = await ensureLogin(null, true); if (!u) return;
    try {
      await H.api(on ? 'POST' : 'DELETE', '/favs/' + id);
      b.classList.toggle('on', on); b.innerHTML = on ? I('heart', 'fill') : I('heart'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); H.haptic('light');
      if (on) { H.play('homie_fav'); H.burst(b, 'fav'); H.toast('Saved to your favourites'); }
    } catch (e) { H.err(e); }
  }
  function pullToRefresh(fn) {
    let y0 = null; const ptr = $('#ptr');
    const st = e => { if (window.scrollY <= 0) y0 = e.touches[0].clientY; };
    const mv = e => { if (y0 != null && e.touches[0].clientY - y0 > 30) ptr && ptr.classList.remove('hidden'); };
    const en = e => { if (y0 != null && e.changedTouches[0].clientY - y0 > 80) fn(); else ptr && ptr.classList.add('hidden'); y0 = null; };
    const a = app(); a.addEventListener('touchstart', st, { passive: true }); a.addEventListener('touchmove', mv, { passive: true }); a.addEventListener('touchend', en);
  }

  /* ---------- cart bar ---------- */
  function cartBar() { const n = cartCount(); return n ? `<div class="sticky" id="cartbar"><button class="btn primary" data-a="plate">View plate · ${plural(n, 'item')} · ${H.rupees(cartTotal())}</button></div>` : '<div id="cartbar"></div>'; }
  function wireCartBar() { const b = $('[data-a=plate]'); if (b) b.onclick = () => H.nav('/plate'); }
  function refreshCartBar(fly) {
    const old = $('#cartbar'); if (!old) return;
    const tmp = document.createElement('div'); tmp.innerHTML = cartBar(); const nu = tmp.firstElementChild;
    if (!old.children.length && nu.children.length) nu.style.animation = 'fadeUp .3s var(--ease)';
    old.replaceWith(nu); wireCartBar();
    if (fly && nu.children.length) {
      const r1 = fly.getBoundingClientRect(), r2 = nu.getBoundingClientRect();
      const g = fly.cloneNode(); Object.assign(g.style, { position: 'fixed', left: r1.left + 'px', top: r1.top + 'px', width: r1.width + 'px', height: r1.height + 'px', zIndex: 70, transition: 'all .4s cubic-bezier(.2,0,0,1)', borderRadius: '12px' });
      document.body.appendChild(g); requestAnimationFrame(() => Object.assign(g.style, { left: (r2.left + r2.width / 2 - 12) + 'px', top: (r2.top + 20) + 'px', width: '24px', height: '24px', opacity: '.4' }));
      setTimeout(() => g.remove(), 420);
    }
  }

  /* ---------- C-05 Cook page ---------- */
  async function cookPage(p) {
    let k;
    try { k = await H.api('GET', `/kitchens/${p.id}?${q()}`); } catch (e) { return shell(`<div class="screen"><div class="topbar"><button class="iconbtn" data-a="back">${I('arrow-left')}</button></div><div class="empty">${H.ill('doors')}<h2>We couldn't load this. Try again.</h2></div></div>`), $('[data-a=back]').onclick = () => H.back('/kitchens'); }
    const slotKey = (k.slots.find(s => s.key === (p.slot || S.slot) && s.state === 'open') || k.slots.find(s => s.state === 'open') || k.slots[0] || {}).key;
    const sl = k.slots.find(s => s.key === slotKey);
    H.event('menu_viewed', { cook: k.id, slot: slotKey, city: k.city });
    const inCart = id => S.cart && S.cart.cookId === k.id && S.cart.slotKey === slotKey ? S.cart.items.filter(i => i.dishId === id).reduce((a, i) => a + i.qty, 0) : 0;
    const hasChoices = d => { const o = d.options || {}; return o.spice || o.noOnion || o.noGarlic || o.lessOil || (o.extras && o.extras.length); };
    const row = d => {
      const n = inCart(d.id), out = d.left <= 0;
      return `<div class="dish ${out ? 'out' : ''}" data-d="${d.id}"><img class="thumb" src="${esc(d.photo)}" alt="" loading="lazy"><div class="grow"><div class="row between gap8"><div class="row gap8" style="align-items:flex-start">${H.vegMark(d.veg)}<h3>${esc(d.name)}</h3></div><span class="price">${H.rupees(d.price)}</span></div>
        <div class="body mt4 clamp2">${esc(d.desc)}</div><div class="row between mt8">${portionsPill(d.left)}
        ${out ? '' : n && !hasChoices(d) ? `<div class="stepper"><button data-m="-" aria-label="Remove one">−</button><span>${n}</span><button data-m="+" aria-label="Add one">+</button></div>` : `<button class="btn secondary small" data-add>${n ? `Add · ${n} on plate` : 'Add'}</button>`}</div></div></div>`;
    };
    shell(`<div class="screen" style="padding:0"><div style="position:relative">
      <div class="carousel" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;aspect-ratio:16/9;scrollbar-width:none">${(k.photos.length ? k.photos : [k.hero]).map(ph => `<img src="${esc(ph)}" alt="" style="flex:0 0 100%;scroll-snap-align:start;object-fit:cover;width:100%">`).join('')}</div>
      <div class="row" style="position:absolute;top:8px;left:8px;right:8px;justify-content:space-between"><button class="iconbtn" style="background:rgba(255,255,255,.9)" data-a="back" aria-label="Back">${I('arrow-left')}</button><div class="row gap8"><button class="iconbtn heartbtn2 ${k.fav ? 'on' : ''}" style="background:rgba(255,255,255,.9);color:${k.fav ? 'var(--heart)' : 'inherit'}" data-a="fav" aria-label="Save kitchen">${k.fav ? I('heart', 'fill') : I('heart')}</button><button class="iconbtn" style="background:rgba(255,255,255,.9)" data-a="share" aria-label="Share">${I('share-network')}</button></div></div>
      <div class="row" style="position:absolute;bottom:8px;right:12px;gap:4px" id="dots">${(k.photos.length > 1 ? k.photos : []).map((_, i) => `<i style="width:7px;height:7px;border-radius:7px;background:${i ? 'rgba(255,255,255,.6)' : '#fff'}"></i>`).join('')}</div></div>
      <div style="padding:0 16px"><div class="row gap12" style="margin-top:-28px;position:relative"><img class="face" src="${esc(k.face)}" alt="Photo of ${esc(k.cook)}"><div class="grow" style="padding-top:28px"><h2>${esc(k.cook)}</h2><div class="body">${esc(k.kitchenName)}</div></div></div>
      <div class="body mt12">${k.cuisines[0] && k.cuisines[0] !== 'Other' ? esc(k.cuisines[0]) + ' home food · ' : ''}${esc(k.area)} · ${H.km(k.distanceKm)}</div>
      <div class="row wrap mt8 gap8"><span class="pill fssai">${I('seal-check', 'fill')} FSSAI verified</span>${feedbackLine(k.stats)}</div>
      <p class="bodyL mt12">${k.years ? `${k.years} years of home cooking. ` : ''}Cooked fresh for you, after the kitchen closes.</p><hr>
      ${k.paused || !k.slots.length ? `<div class="empty">${H.ill('pot')}<h2>${k.paused ? `${esc(k.cook)} is taking a short break. Try another kitchen.` : `${esc(k.kitchenName)} isn't taking orders right now.`}</h2><button class="btn primary mt16" data-a="others">See other kitchens</button></div>` : `
      <div class="chips">${k.slots.map(s => `<button class="chip ${s.key === slotKey ? 'on' : ''}" data-slot="${s.key}">${esc(s.label)}</button>`).join('')}</div>
      <div class="band mt12" id="cutband">${I('clock')} Kitchen closes for ${esc(sl.meal)} in ${H.countdown(sl.cutoff)}</div>
      <div class="mt8" id="dishes">${sl.dishes.map(row).join('')}</div>`}
      ${cartBar()}</div></div>`);
    const a = app();
    $('[data-a=back]', a).onclick = () => H.back('/kitchens');
    const ot = $('[data-a=others]', a); if (ot) ot.onclick = () => H.nav('/kitchens');
    $('[data-a=share]', a).onclick = () => { H.event('menu_shared', { cook: k.id }); H.share(`${k.kitchenName} on Homie: home-cooked plates near ${k.area}.`, shareLink(k.id)); };
    $('[data-a=fav]', a).onclick = async e => { const b = e.currentTarget; b.dataset.fav = k.id; b.classList.add('heartbtn'); await toggleFav(b); b.style.color = b.classList.contains('on') ? 'var(--heart)' : 'inherit'; };
    const car = $('.carousel', a); car.onscroll = () => { const i = Math.round(car.scrollLeft / car.clientWidth); $$('#dots i', a).forEach((d, j) => d.style.background = j === i ? '#fff' : 'rgba(255,255,255,.6)'); };
    $$('[data-slot]', a).forEach(b => b.onclick = () => H.nav(`/k/${k.id}?slot=${encodeURIComponent(b.dataset.slot)}`, true));
    if (!sl) return;
    every(30000, () => { const b = $('#cutband'); if (b) b.innerHTML = `${I('clock')} Kitchen closes for ${esc(sl.meal)} in ${H.countdown(sl.cutoff)}`; });
    const redraw = () => { $('#dishes').innerHTML = sl.dishes.map(row).join(''); wireDishes(); refreshCartBar(); };
    const wireDishes = () => $$('#dishes .dish', a).forEach(el => {
      const d = sl.dishes.find(x => x.id === el.dataset.d);
      const add = $('[data-add]', el); if (add) add.onclick = async () => {
        if (!(await sameCart(k, sl))) return;
        if (hasChoices(d)) return customise(k, sl, d, () => { redraw(); });
        addItem(k, sl, d, { choices: [], extras: [], note: '' }); redraw(); refreshCartBar($('#dishes [data-d="' + d.id + '"] .thumb'));
      };
      $$('[data-m]', el).forEach(m => m.onclick = () => {
        const it = S.cart.items.find(i => i.dishId === d.id);
        if (m.dataset.m === '+') { if (inCart(d.id) >= Math.min(3, d.left)) return H.toast(d.left <= inCart(d.id) ? `Only ${d.left} left` : 'You can take up to 3 plates of a dish.'); it.qty++; }
        else { it.qty--; if (!it.qty) S.cart.items = S.cart.items.filter(x => x !== it); if (!S.cart.items.length) S.cart = null; }
        save(); redraw(); H.haptic('light');
      });
    });
    wireDishes();
    refreshFn = async () => {
      try {
        const k2 = await H.api('GET', `/kitchens/${k.id}?${q()}`);
        const fb = $('[data-a="fav"]');
        if (fb && k2.fav !== k.fav) {
          k.fav = k2.fav;
          fb.innerHTML = I('heart', k.fav ? 'fill' : '');
          fb.style.color = k.fav ? 'var(--heart)' : '';
        }
        const s2 = k2.slots.find(x => x.key === slotKey);
        if (s2) { sl.dishes = s2.dishes; redraw(); }
      } catch (e) { }
    };
  }
  const shareLink = id => H.mode === 'server' ? `${location.origin}/k/${id}` : `${location.href.split('#')[0]}#/k/${id}`;
  async function sameCart(k, sl) {
    if (!S.cart || (S.cart.cookId === k.id && S.cart.slotKey === sl.key)) return true;
    const v = await H.dialog({ title: 'Start a new plate?', sub: `Your plate has dishes from ${S.cart.kitchenName} for ${S.cart.slotLabel.toLowerCase()}. One plate can come from one kitchen and one meal.`, buttons: [{ label: 'Start a new plate', value: 1 }, { label: 'Keep my plate', kind: 'secondary', value: 0 }] });
    if (v) { S.cart = null; save(); return true; } return false;
  }
  function addItem(k, sl, d, opt) {
    if (!S.cart) S.cart = { cookId: k.id, kitchenName: k.kitchenName, cook: k.cook, face: k.face, area: k.area, distanceKm: k.distanceKm, slotKey: sl.key, slotLabel: sl.label, date: sl.date, meal: sl.meal, items: [], slotId: null };
    const sum = S.cart.items.filter(i => i.dishId === d.id).reduce((a, i) => a + i.qty, 0);
    if (sum >= 3) { H.toast('You can take up to 3 plates of a dish.'); return false; }
    if (sum >= d.left) { H.toast(`Only ${d.left} left`); return false; }
    const unit = d.price + opt.extras.reduce((a, e) => a + e.price * e.qty, 0);
    const key = d.id + '|' + opt.choices.join(',') + '|' + opt.extras.map(e => e.name + e.qty).join(',') + '|' + opt.note;
    const ex = S.cart.items.find(i => i.key === key);
    if (ex) ex.qty++; else S.cart.items.push({ key, dishId: d.id, name: d.name, veg: d.veg, price: d.price, unit, qty: 1, choices: opt.choices, extras: opt.extras, note: opt.note });
    save(); H.haptic('light'); H.event('plate_added', { cook: k.id, dish: d.id });
    return true;
  }

  /* ---------- C-06 Customise sheet ---------- */
  function customise(k, sl, d, done) {
    const o = d.options || {};
    const ways = [o.noOnion && 'No onion', o.noGarlic && 'No garlic', o.lessOil && 'Less oil'].filter(Boolean);
    let spice = o.spice ? 'Medium' : null; const pick = new Set(); const ex = {}; (o.extras || []).forEach(e => ex[e.name] = 0);
    const price = () => d.price + (o.extras || []).reduce((a, e) => a + e.price * ex[e.name], 0);
    H.sheet(`<div class="row between"><h2 class="grow">${esc(d.name)}</h2><span class="price">${H.rupees(d.price)}</span></div>
      ${o.spice ? `<div class="label mt16">Spice level</div><div class="chips wrap mt8" data-g="spice">${['Mild', 'Medium', 'Spicy'].map(x => `<button class="chip ${x === spice ? 'on' : ''}" data-v="${x}">${x}</button>`).join('')}</div>` : ''}
      ${ways.length ? `<div class="label mt16">Make it your way</div><div class="chips wrap mt8" data-g="way">${ways.map(x => `<button class="chip" data-v="${x}">${x}</button>`).join('')}</div>` : ''}
      ${(o.extras || []).length ? `<div class="label mt16">Extras</div>${o.extras.map(e => `<div class="row between mt8"><span class="bodyL">${esc(e.name)} <span class="muted">+${H.rupees(e.price)}</span></span><div class="stepper" data-e="${esc(e.name)}"><button data-m="-" aria-label="Less">−</button><span>0</span><button data-m="+" aria-label="More">+</button></div></div>`).join('')}` : ''}
      <div class="field"><label for="note">Anything else for the cook?</label><input id="note" class="input" maxlength="80" placeholder="For example: less salt, please"></div>
      <button class="btn primary mt24" data-a="add">Add to plate · ${H.rupees(price())}</button>`, {
      mount(el, api) {
        const upd = () => $('[data-a=add]', el).textContent = `Add to plate · ${H.rupees(price())}`;
        $$('[data-g=spice] .chip', el).forEach(c => c.onclick = () => { spice = c.dataset.v; $$('[data-g=spice] .chip', el).forEach(x => x.classList.toggle('on', x === c)); });
        $$('[data-g=way] .chip', el).forEach(c => c.onclick = () => { pick.has(c.dataset.v) ? pick.delete(c.dataset.v) : pick.add(c.dataset.v); c.classList.toggle('on'); });
        $$('[data-e]', el).forEach(s => $$('[data-m]', s).forEach(b => b.onclick = () => { const n = s.dataset.e; ex[n] = Math.max(0, Math.min(5, ex[n] + (b.dataset.m === '+' ? 1 : -1))); $('span', s).textContent = ex[n]; upd(); }));
        $('[data-a=add]', el).onclick = () => {
          const ok = addItem(k, sl, d, { choices: [spice, ...pick].filter(Boolean), extras: (o.extras || []).filter(e => ex[e.name]).map(e => ({ name: e.name, price: e.price, qty: ex[e.name] })), note: $('#note', el).value.trim() });
          api.close(); if (ok) { done(); refreshCartBar($(`#dishes [data-d="${d.id}"] .thumb`)); }
        };
      }
    });
  }

  /* ---------- C-07 Your plate ---------- */
  async function plate() {
    if (!S.cart || !S.cart.items.length) { S.cart = null; save(); return shell(`<div class="screen"><div class="topbar"><button class="iconbtn" data-a="back">${I('arrow-left')}</button><span class="title">Your plate</span></div><div class="empty">${H.ill('thali')}<h2>Your plate is empty.</h2><button class="btn primary mt16" data-a="find" style="width:auto">Find a kitchen</button></div></div>`), $('[data-a=back]').onclick = () => H.back('/kitchens'), $('[data-a=find]').onclick = () => H.nav('/kitchens'); }
    const c = S.cart;
    let k = null, sl = null, problem = null;
    try { k = await H.api('GET', `/kitchens/${c.cookId}?${q()}`); sl = k.slots.find(s => s.key === c.slotKey); } catch (e) { }
    if (!sl || sl.state === 'closed') problem = `The kitchen has just closed for ${c.slotLabel.toLowerCase()}. Try tomorrow, or another kitchen.`;
    else if (c.items.some(i => { const d = sl.dishes.find(x => x.id === i.dishId); return !d || d.left < c.items.filter(x => x.dishId === i.dishId).reduce((a, x) => a + x.qty, 0); })) problem = 'Sorry, the last plate just went. Try another kitchen.';
    const picks = sl ? sl.pickups : [];
    if (!picks.some(x => x.id === c.slotId)) c.slotId = picks[0] && picks[0].id;
    const cutoff = sl ? sl.cutoff : null;
    const day = H.dayLabel(c.date).toLowerCase();
    shell(`<div class="screen"><div class="topbar"><button class="iconbtn" data-a="back" aria-label="Back">${I('arrow-left')}</button><span class="title">Your plate</span></div>
      <div class="row gap12"><img class="face s" src="${esc(c.face)}" alt=""><h3>${esc(c.kitchenName)}</h3></div>
      <div class="card mt12" id="items">${c.items.map((i, n) => `<div class="row between ${n ? 'mt12' : ''}" data-i="${n}"><div class="grow"><div class="row gap8">${H.vegMark(i.veg)}<span class="label">${esc(i.name)}</span></div>${i.choices.length || i.extras.length || i.note ? `<div class="body mt4">${esc([...i.choices, ...i.extras.map(e => `${e.name}${e.qty > 1 ? ' × ' + e.qty : ''}`), i.note && `"${i.note}"`].filter(Boolean).join(' · '))}</div>` : ''}</div>
        <div class="stepper"><button data-m="-" aria-label="Remove one">−</button><span>${i.qty}</span><button data-m="+" aria-label="Add one">+</button></div><span class="price" style="min-width:56px;text-align:right">${H.rupees(i.unit * i.qty)}</span></div>`).join('')}</div>
      <h2 class="mt24">Pick up ${esc(day)}</h2>
      <div class="chips mt8">${picks.map(x => `<button class="chip ${x.id === c.slotId ? 'on' : ''}" data-p="${x.id}">${esc(x.label)}</button>`).join('')}</div>
      <div class="body mt12 row gap4">${I('map-pin')} ${esc(c.area)}${k ? ', ' + esc(k.city) : ''} · ${H.km(c.distanceKm)}</div>
      <p class="body mt4">We'll share the exact address once ${esc(c.cook)} has your plate.</p><hr>
      <div class="row between"><span class="bodyL">Meal</span><span class="price">${H.rupees(cartTotal())}</span></div>
      <div class="row between mt8"><span class="bodyL">Delivery</span><span class="bodyL">No fee. You pick up.</span></div>
      <div class="row between mt8"><span class="h3">Total</span><span class="price" style="font-size:18px">${H.rupees(cartTotal())}</span></div>
      ${cutoff ? `<p class="body mt8">Free to cancel until ${H.fmtTime(cutoff)}.</p>` : ''}
      ${problem ? `<div class="band pink mt16">${I('warning-circle')} ${esc(problem)}</div>` : ''}
      <div class="sticky">${problem ? `<button class="btn primary" data-a="others">See other kitchens</button>` : `<button class="btn primary" data-a="save">Save my plate · ${H.rupees(cartTotal())}</button>`}</div></div>`);
    const a = app();
    $('[data-a=back]', a).onclick = () => H.back('/k/' + c.cookId);
    $$('[data-p]', a).forEach(b => b.onclick = () => { c.slotId = b.dataset.p; save(); $$('[data-p]', a).forEach(x => x.classList.toggle('on', x === b)); });
    $$('[data-i]', a).forEach(r => $$('[data-m]', r).forEach(b => b.onclick = () => {
      const it = c.items[+r.dataset.i];
      if (b.dataset.m === '+') {
        const tot = c.items.filter(x => x.dishId === it.dishId).reduce((s, x) => s + x.qty, 0);
        const dObj = sl && sl.dishes.find(x => x.id === it.dishId);
        if (dObj && tot >= dObj.left) return H.toast(`Only ${dObj.left} left`);
        if (tot >= 3) return H.toast('You can take up to 3 plates of a dish.');
        it.qty++;
      } else { it.qty--; if (!it.qty) c.items.splice(+r.dataset.i, 1); }
      if (!c.items.length) S.cart = null; save(); render(plate);
    }));
    const ot = $('[data-a=others]', a); if (ot) ot.onclick = () => { S.cart = null; save(); H.nav('/kitchens'); };
    const sv = $('[data-a=save]', a); if (sv) sv.onclick = async () => {
      const u = await ensureLogin(c.cook); if (!u) return;
      H.busy(sv, async () => {
        try {
          const r = await H.api('POST', '/orders', { cookId: c.cookId, date: c.date, meal: c.meal, slotId: c.slotId, items: c.items.map(i => ({ dishId: i.dishId, qty: i.qty, choices: i.choices, extras: i.extras, note: i.note })), lat: S.loc.lat, lng: S.loc.lng });
          payment(r);
        } catch (e) { H.err(e); if (e.status === 409) render(plate); }
      });
    };
    refreshFn = () => { if (!$('.sheet')) render(plate); };
  }

  /* ---------- C-08 Full-Screen Login Gate (Email OTP -> Mobile Number, no OTP) ---------- */
  const hasPhone = u => !!(u && String(u.phone || '').replace(/\D/g, '').length === 10);
  const isReady = () => !!(S.user && H.token() && hasPhone(S.user));
  const afterAuthRoute = () => {
    const nxt = S.nextHash;
    S.nextHash = null;
    if (nxt && nxt !== '/login' && nxt !== '/') return nxt;
    return !S.home && !(S.user && S.user.homeState) && !H.store.get('homie.c.homeSkipped') ? '/home-state' : !S.loc ? '/location' : '/kitchens';
  };
  function loginGate() {
    if (isReady()) { H.nav(afterAuthRoute(), true); return; }
    const a = app(); a.className = 'app notabs';
    let step = (S.user && H.token() && !hasPhone(S.user)) ? 3 : 1;
    let email = (S.user && S.user.email) || '';
    let devCode = null;
    const draw = () => {
      if (step === 1) {
        a.innerHTML = `<div class="screen" style="max-width:420px;margin:0 auto;padding:44px 20px 32px">
          <div style="text-align:center;margin-bottom:24px"><img src="img/logo-sm.png" alt="homie" style="width:156px;mix-blend-mode:multiply"></div>
          <h1 style="text-align:center">Welcome home</h1>
          <p class="bodyL mt8" style="text-align:center">Sign in with your email to explore home-cooked meals near you.</p>
          <div class="card mt24" style="padding:20px">
            <div class="field" style="margin-top:0">
              <label for="lgEm">Email address</label>
              <input id="lgEm" class="input" type="email" inputmode="email" placeholder="you@example.com" autocomplete="email" value="${esc(email)}">
              <div class="msg hidden" id="lgErr"></div>
            </div>
            <button type="button" class="btn primary mt16" data-a="send">Send code ${I('arrow-right')}</button>
          </div>
          <p class="caption center mt16">We'll email you a 6-digit verification code. No password needed.</p>
        </div>`;
        const inp = $('#lgEm', a); setTimeout(() => { try { inp.focus(); } catch (e) { } }, 80);
        const go = () => H.busy($('[data-a=send]', a), async () => {
          email = inp.value.trim().toLowerCase();
          $('#lgErr', a).classList.add('hidden');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            $('#lgErr', a).innerHTML = I('warning-circle') + ' Enter a valid email address.';
            $('#lgErr', a).classList.remove('hidden'); return;
          }
          try {
            const r = await H.api('POST', '/auth/otp', { email, role: 'customer' });
            devCode = r.devCode; step = 2; draw();
          } catch (e) {
            $('#lgErr', a).innerHTML = I('warning-circle') + ' ' + esc(e.message);
            $('#lgErr', a).classList.remove('hidden');
          }
        });
        $('[data-a=send]', a).onclick = go;
        inp.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } };
      } else if (step === 2) {
        a.innerHTML = `<div class="screen" style="max-width:420px;margin:0 auto;padding:44px 20px 32px">
          <div style="text-align:center;margin-bottom:20px"><img src="img/logo-sm.png" alt="homie" style="width:136px;mix-blend-mode:multiply"></div>
          <h1 style="text-align:center">Check your email</h1>
          <p class="bodyL mt8" style="text-align:center">Enter the 6-digit code sent to <b>${esc(email)}</b><br><span class="caption">(Check Spam / Promotions if not seen)</span></p>
          <div class="card mt24" style="padding:20px">
            <div class="otp" id="lgOtp"></div>
            <div class="msg mt8 hidden center" id="lgErr" style="justify-content:center"></div>
            ${H.devHint(devCode)}
            <p class="body center mt16" id="lgRs"></p>
            <button type="button" class="btn text mt8" style="width:100%" data-a="chg">Change email</button>
          </div>
        </div>`;
        const box = H.otpBoxes($('#lgOtp', a), async code => {
          try {
            const r = await H.api('POST', '/auth/verify', { email, code, role: 'customer', homeState: S.home });
            H.setToken(r.token); S.user = r.user; afterLogin();
            if (!hasPhone(S.user) || !S.user.name) { step = 3; draw(); }
            else { H.haptic('success'); H.nav(afterAuthRoute(), true); }
          } catch (e) {
            const m = $('#lgErr', a); m.innerHTML = I('warning-circle') + ' ' + esc(e.message); m.classList.remove('hidden');
            box.clear(); H.haptic('warning');
            if (e.data && e.data.devCode) { devCode = e.data.devCode; const k = $('.demo-hint .kbd', a); if (k) k.textContent = devCode; }
          }
        });
        let s = 30; const rs = $('#lgRs', a);
        const tk = () => {
          if (!rs.isConnected) return clearInterval(iv);
          rs.innerHTML = s > 0 ? `Resend code in 0:${String(s).padStart(2, '0')}` : `<button type="button" class="btn text" data-a="re">Resend code</button>`;
          if (s <= 0) {
            clearInterval(iv);
            $('[data-a=re]', a).onclick = async () => {
              try { const r = await H.api('POST', '/auth/otp', { email, role: 'customer', resend: true }); devCode = r.devCode; draw(); } catch (e) { H.err(e); }
            };
          }
          s--;
        };
        const iv = setInterval(tk, 1000); tk();
        $('[data-a=chg]', a).onclick = () => { clearInterval(iv); step = 1; draw(); };
      } else {
        a.innerHTML = `<div class="screen" style="max-width:420px;margin:0 auto;padding:44px 20px 32px">
          <div style="text-align:center;margin-bottom:20px"><img src="img/logo-sm.png" alt="homie" style="width:136px;mix-blend-mode:multiply"></div>
          <h1 style="text-align:center">One last quick step</h1>
          <p class="bodyL mt8" style="text-align:center">Share your mobile number so home cooks can coordinate your pickup. No OTP needed.</p>
          <div class="card mt24" style="padding:20px">
            ${!S.user || !S.user.name ? `<div class="field" style="margin-top:0"><label for="lgNm">Your first name</label><input id="lgNm" class="input" autocomplete="given-name" maxlength="30" placeholder="e.g. Priya" value="${esc((S.user && S.user.name) || '')}"></div>` : ''}
            <div class="field" style="${!S.user || !S.user.name ? '' : 'margin-top:0'}">
              <label for="lgPh">Mobile number</label>
              <div class="prefix"><span>+91</span><input id="lgPh" type="tel" inputmode="numeric" maxlength="10" placeholder="9876543210" autocomplete="tel-national" value="${esc((S.user && S.user.phone) || '')}"></div>
              <div class="msg hidden" id="lgErr"></div>
              <p class="help">No verification code will be sent to this number.</p>
            </div>
            <button type="button" class="btn primary mt16" data-a="save">Continue to kitchens ${I('arrow-right')}</button>
          </div>
        </div>`;
        const ph = $('#lgPh', a);
        const nm = $('#lgNm', a);
        ph.oninput = () => { const c = ph.value.replace(/\D/g, '').slice(-10); if (ph.value !== c) ph.value = c; };
        setTimeout(() => { try { (nm || ph).focus(); } catch (e) { } }, 80);
        const go = () => H.busy($('[data-a=save]', a), async () => {
          const phone = ph.value.replace(/\D/g, '');
          const nameVal = nm ? nm.value.trim() : (S.user && S.user.name) || '';
          $('#lgErr', a).classList.add('hidden');
          if (nm && !nameVal) { nm.classList.add('bad'); nm.focus(); return; }
          if (phone.length !== 10) {
            $('#lgErr', a).innerHTML = I('warning-circle') + ' Enter a 10-digit mobile number.';
            $('#lgErr', a).classList.remove('hidden'); ph.focus(); return;
          }
          try {
            const payload = { phone };
            if (nm) payload.name = nameVal;
            S.user = await H.api('PATCH', '/me', payload);
            H.haptic('success');
            H.nav(afterAuthRoute(), true);
          } catch (e) {
            $('#lgErr', a).innerHTML = I('warning-circle') + ' ' + esc(e.message);
            $('#lgErr', a).classList.remove('hidden');
          }
        });
        $('[data-a=save]', a).onclick = go;
        ph.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } };
      }
    };
    draw();
  }

  /* ---------- C-08 Email OTP Modal (fallback when invoked directly) ---------- */
  function ensureLogin(cookTitle, phoneOnly) {
    if (isReady()) return Promise.resolve(S.user);
    return new Promise(res => {
      let email = (S.user && S.user.email) || '', done = false;
      const sh = H.sheet('<div id="lg"></div>', { onClose: () => { if (!done) res(null); } });
      const el = $('#lg', sh.el);
      const step1 = () => {
        el.innerHTML = `<h2>Almost there. Let's sign you in</h2>
          <p class="bodyL mt8">We'll email you a 6-digit verification code.</p>
          <div class="field"><label for="em">Email address</label><input id="em" class="input" type="email" inputmode="email" placeholder="you@example.com" autocomplete="email" value="${esc(email)}"><div class="msg hidden" id="pe"></div></div>
          <button class="btn primary mt24" data-a="send">Send code</button>`;
        const inp = $('#em', el); setTimeout(() => inp.focus(), 100);
        const go = e => {
          email = inp.value.trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $('#pe', el).innerHTML = I('warning-circle') + ' Enter a valid email address.'; $('#pe', el).classList.remove('hidden'); return; }
          H.busy(e.target || $('[data-a=send]', el), () => sendCode());
        };
        $('[data-a=send]', el).onclick = go;
        inp.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(ev); } };
      };
      const sendCode = async (resend) => {
        try {
          const r = await H.api('POST', '/auth/otp', { email, role: 'customer', resend });
          step2(r.devCode);
        } catch (e) { H.err(e); }
      };
      const step2 = (dev) => {
        el.innerHTML = `<h2>Enter the 6-digit code</h2><p class="bodyL mt8">Sent to ${esc(email)} <span class="caption">(check Spam if not seen)</span></p><div class="otp mt16" id="otp"></div><div class="msg mt8 hidden center" id="oe" style="justify-content:center"></div>
          <p class="body center mt16" id="rs"></p>${H.devHint(dev)}<button class="btn text mt8" style="width:100%" data-a="chg">Change email</button>`;
        const box = H.otpBoxes($('#otp', el), async code => {
          try {
            const r = await H.api('POST', '/auth/verify', { email, code, role: 'customer', homeState: S.home });
            H.setToken(r.token); S.user = r.user; afterLogin();
            if (!hasPhone(S.user) || !r.user.name) step3(); else finish();
          } catch (e) { const m = $('#oe', el); m.innerHTML = I('warning-circle') + ' ' + esc(e.message); m.classList.remove('hidden'); box.clear(); H.haptic('warning'); if (e.data && e.data.devCode) $('.demo-hint .kbd', el) && ($('.demo-hint .kbd', el).textContent = e.data.devCode); }
        });
        let s = 30; const rs = $('#rs', el);
        const tk = () => { if (!rs.isConnected) return clearInterval(iv); rs.innerHTML = s > 0 ? `Resend code in 0:${String(s).padStart(2, '0')}` : `<button class="btn text" data-a="re">Resend code</button>`; if (s <= 0) { clearInterval(iv); $('[data-a=re]', el).onclick = () => sendCode(true); } s--; };
        const iv = setInterval(tk, 1000); tk();
        $('[data-a=chg]', el).onclick = step1;
      };
      const step3 = () => {
        el.innerHTML = `<h2>Add your details</h2><p class="bodyL mt8">No OTP will be sent to your mobile number.</p>
          ${!S.user || !S.user.name ? `<div class="field"><label for="nm">Your first name</label><input id="nm" class="input" autocomplete="given-name" maxlength="30"></div>` : ''}
          <div class="field"><label for="ph2">Mobile number</label><div class="prefix"><span>+91</span><input id="ph2" type="tel" inputmode="numeric" maxlength="10" placeholder="9876543210" value="${esc((S.user && S.user.phone) || '')}"></div></div>
          <button class="btn primary mt24" data-a="ok">Continue</button>`;
        const nm = $('#nm', el), ph = $('#ph2', el);
        ph.oninput = () => ph.value = ph.value.replace(/\D/g, '').slice(-10);
        setTimeout(() => (nm || ph).focus(), 100);
        $('[data-a=ok]', el).onclick = async () => {
          if (nm && !nm.value.trim()) return nm.classList.add('bad');
          if (ph.value.length !== 10) return ph.classList.add('bad');
          const payload = { phone: ph.value };
          if (nm) payload.name = nm.value.trim();
          S.user = await H.api('PATCH', '/me', payload); finish();
        };
      };
      const finish = () => { done = true; sh.close(); H.haptic('success'); res(S.user); };
      if (S.user && H.token() && !hasPhone(S.user)) step3(); else step1();
    });
  }
  function afterLogin() {
    H.listen(S.user.id, onEvent); loadNotes(); H.askNotify();
    if (S.user.homeState) { S.home = S.user.homeState; H.store.set('homie.c.home', S.home); }
    else if (S.home) H.api('PATCH', '/me', { homeState: S.home }).then(u => S.user = u).catch(() => { });
  }

  /* ---------- C-09 Payment ---------- */
  function payment(r) {
    const o = r.order;
    if (r.payment.mode === 'razorpay') return razorpay(r);
    let app = null;
    const sh = H.sheet('<div id="pay"></div>', { locked: false, onClose: v => { if (v !== 'ok') H.toast('Your plate is not saved until you pay.'); } });
    const el = $('#pay', sh.el);
    const choose = () => {
      el.innerHTML = `<h2>Pay ${H.rupees(o.total)}</h2><p class="body mt4">${esc(o.kitchen.name)} · ${esc(o.dayLabel)} ${esc(o.slotLabel)}</p>
        <div class="mt16">${[['Google Pay', 'google-logo'], ['PhonePe', 'device-mobile'], ['Paytm', 'wallet'], ['Other UPI app', 'squares-four'], ['Enter UPI ID', 'at']].map(([n, ic]) => `<button class="listrow" data-app="${n}">${I(ic)}<span class="label grow">${n}</span>${I('caret-right')}</button>`).join('')}</div>
        ${H.mode === 'local' || r.payment.mode === 'sim' ? `<div class="demo-hint mt12">${I('info')} Test payments: no real money moves. Add Razorpay keys on the server for live UPI.</div>` : ''}`;
      $$('[data-app]', el).forEach(b => b.onclick = () => { app = b.dataset.app; if (app === 'Enter UPI ID') upiId(); else waiting(); });
    };
    const upiId = () => {
      el.innerHTML = `<h2>Pay ${H.rupees(o.total)}</h2><div class="field"><label for="vpa">UPI ID</label><input id="vpa" class="input" placeholder="name@bank" autocapitalize="none"><div class="msg hidden" id="ve"></div></div><button class="btn primary mt24" data-a="go">Pay ${H.rupees(o.total)}</button>`;
      $('[data-a=go]', el).onclick = () => { const v = $('#vpa', el).value.trim(); if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v)) { $('#ve', el).innerHTML = I('warning-circle') + " That UPI ID doesn't look right. Please check it."; return $('#ve', el).classList.remove('hidden'); } app = 'UPI ID'; waiting(); };
    };
    const waiting = () => {
      el.innerHTML = `${H.houseSVG('waiting', 's140')}<p class="bodyL center">Waiting for your payment…</p>
        <div class="card flat mt16"><div class="label">${esc(app)}</div><p class="body mt4">Pay ${H.rupees(o.total)} to Homie (${esc(o.kitchen.name)})</p><div class="row mt12"><button class="btn secondary grow" data-a="no">Decline</button><button class="btn primary grow" data-a="yes">Approve</button></div><p class="caption mt8">Test UPI screen. In the live app your UPI app opens here.</p></div>`;
      $('[data-a=yes]', el).onclick = e => H.busy(e.target, () => confirm('success'));
      $('[data-a=no]', el).onclick = e => H.busy(e.target, () => confirm('fail'));
    };
    const confirm = async (result) => {
      try { const v = await H.api('POST', `/orders/${o.id}/pay`, { result, app }); success(v); }
      catch (e) {
        H.haptic('warning');
        el.innerHTML = `<div class="center">${H.ill('pot')}</div><h2 class="center">That payment didn't go through.</h2><p class="bodyL center mt8">If any money was taken, it will come back to you.</p><div class="col mt24"><button class="btn primary" data-a="again">Try again</button><button class="btn secondary" data-a="other">Use another app</button></div>`;
        $('[data-a=again]', el).onclick = waiting; $('[data-a=other]', el).onclick = choose;
      }
    };
    const success = (v) => { H.play('homie_order'); H.haptic('success'); S.cart = null; save(); sh.close('ok'); H.nav('/order/' + v.id); };
    choose();
  }
  function razorpay(r) {
    const go = () => {
      const rz = new window.Razorpay({
        key: r.payment.key, order_id: r.payment.rzpOrderId, amount: r.payment.amount, currency: 'INR', name: 'Homie', description: r.order.kitchen.name,
        prefill: { contact: '+91' + r.phone, name: r.name }, theme: { color: '#3B5321' }, config: { display: { preferences: { show_default_blocks: true }, sequence: ['block.upi'], blocks: { upi: { name: 'UPI', instruments: [{ method: 'upi' }] } } } },
        handler: async resp => {
          const sh = H.sheet(`${H.houseSVG('waiting', 's140')}<p class="bodyL center">We're confirming your payment. This can take a minute. Please don't pay again.</p>`, { locked: true });
          try { const v = await H.api('POST', `/orders/${r.order.id}/pay`, resp); S.cart = null; save(); sh.close(); H.play('homie_order'); H.haptic('success'); H.nav('/order/' + v.id); }
          catch (e) { sh.close(); H.err(e); }
        }
      });
      rz.on('payment.failed', () => { H.haptic('warning'); H.toast("That payment didn't go through. If any money was taken, it will come back to you."); });
      rz.open();
    };
    if (window.Razorpay) return go();
    const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = go; s.onerror = () => H.toast("We couldn't load this. Try again."); document.head.appendChild(s);
  }

  /* ---------- C-10 / C-11 Order status ---------- */
  const HOUSE = { waiting: 'waiting', confirmed: 'confirmed', cooking: 'cooking', ready: 'ready', collected: 'collected', declined: 'declined', expired: 'declined', cancelled: 'declined', missed: 'declined' };
  async function orderPage(p, back) {
    if (!S.user) { const u = await ensureLogin(null, true); if (!u) return H.nav('/kitchens', true); }
    let o; try { o = await H.api('GET', '/orders/' + p.id); } catch (e) { return H.nav('/orders', true); }
    const cook = o.kitchen.cook, st = o.status;
    const copy = {
      waiting: [`Waiting for ${cook} to say yes`, `This usually takes a few minutes. If ${cook} can't make it, you get your money back.`],
      confirmed: [`${cook} has your plate!`, `${cook} will start cooking once the kitchen closes at ${H.fmtTime(o.cutoff)}.`],
      cooking: ['Your plate is being cooked', `Made fresh for pickup between ${o.slotLabel}.`],
      ready: ['Your plate is hot and waiting', 'Head over any time in your slot.'],
      collected: ['Enjoy your plate!', "We'll ask how it tasted in a little while."],
      declined: [`${cook} couldn't make this one`, 'Your money is on its way back to you. Here are other kitchens near you.'],
      expired: [`${cook} didn't reply in time`, 'Your money is on its way back to you. Here are other kitchens near you.'],
      cancelled: ['Your plate is cancelled', `Your refund of ${H.rupees(o.refunded || o.total)} has been sent to your account.`],
      missed: ['You missed your pickup time', "Your plate was cooked fresh for you, so we can't refund this one."]
    }[st];
    const stepN = { waiting: 1, confirmed: 2, cooking: 3, ready: 4, collected: 4 }[st] || 0;
    const prev = S.lastStatus && S.lastStatus[o.id];
    S.lastStatus = Object.assign(S.lastStatus || {}, { [o.id]: st });
    const firstView = !prev && !back;
    const showSteps = stepN > 0;
    const dirs = o.kitchen.lat ? `https://www.google.com/maps/dir/?api=1&destination=${o.kitchen.lat},${o.kitchen.lng}` : null;
    const isSilent = back === 'silent';
    shell(`<div class="screen"><div class="topbar"><button class="iconbtn" data-a="back" aria-label="Back">${I('arrow-left')}</button><span class="title">Your plate</span>${showSteps ? refreshBtn() : ''}${bell()}</div>
      <div id="hs">${H.houseSVG(HOUSE[st], '', firstView ? true : false)}</div>
      <h1 class="center">${esc(copy[0])}</h1><p class="bodyL center mt8">${esc(copy[1])}${st === 'declined' && o.declineReason ? ' Reason: Sold out.' : ''}</p>
      ${showSteps ? `<div class="steps" aria-label="Progress"><div class="bar" style="width:${(stepN - 1) / 3 * 75}%"></div>${[['Saved', 'receipt'], ['Confirmed', 'check-fat'], ['Cooking', 'cooking-pot'], ['Ready', 'bag']].map(([l, ic], i) => `<div class="st ${i < stepN ? 'on' : ''} ${i === stepN - 1 ? 'cur' : ''}"><i>${I(ic, i < stepN ? 'fill' : '')}</i>${l}</div>`).join('')}</div>` : ''}
      ${st === 'ready' ? pickupCard(o) : ''}
      <div class="card mt24"><div class="label">${o.items.map(i => `${esc(i.name)} × ${i.qty}${i.choices.length ? ' · ' + esc(i.choices.join(', ')) : ''}`).join('<br>')}</div>
        <div class="body mt8">Pick up ${esc(o.dayLabel.toLowerCase())}, ${esc(o.slotLabel)}</div>
        <div class="row between mt8"><span class="body row gap4">${I('map-pin')} ${o.kitchen.address ? esc(o.kitchen.address) : esc(o.kitchen.area) + ' · ' + H.km(o.distanceKm)}</span>${dirs && ['confirmed', 'cooking', 'ready'].includes(st) ? `<a class="btn small secondary" href="${dirs}" target="_blank" rel="noopener">${I('navigation-arrow')} Directions</a>` : ''}</div>
        ${o.kitchen.phone && ['confirmed', 'cooking', 'ready'].includes(st) ? `<a class="btn secondary mt12" href="tel:+91${o.kitchen.phone}">${I('phone')} Call ${esc(cook)}</a>` : ''}
        <div class="row between mt12"><span class="body">Paid</span><span class="price">${H.rupees(o.total)}</span></div>
        ${o.refunded ? `<div class="row between mt4"><span class="body ok">Refunded</span><span class="price ok">${H.rupees(o.refunded)}</span></div>` : ''}</div>
      ${['waiting', 'confirmed'].includes(st) ? (o.canCancel ? `<button class="btn dangertext mt16" data-a="cancel" style="width:100%">Cancel this plate</button>` : `<p class="body center mt16">Cancelling is closed now. The kitchen is cooking for you.</p>`) : ''}
      ${st === 'cooking' ? `<p class="body center mt16">Cancelling is closed now. The kitchen is cooking for you.</p>` : ''}
      ${st === 'collected' && !o.feedback ? `<button class="btn secondary mt16" data-a="rate">Tasted like home? Tell us</button>` : ''}
      ${st === 'collected' && o.feedback ? `<p class="body center mt16">Thanks for telling ${esc(cook)} how it tasted.</p><button class="btn primary mt12" data-a="again">Order again</button>` : ''}
      ${st === 'missed' ? `<button class="btn primary mt16" data-a="again">Order for tomorrow</button>` : ''}
      ${['declined', 'expired'].includes(st) ? '<div id="alts" class="mt16"></div>' : ''}
      </div>`, null, isSilent);
    const a = app(); wireBell(a);
    $('[data-a=back]', a).onclick = () => H.back('/orders');
    const rf = $('[data-a=refresh]', a);
    if (rf) rf.onclick = async () => { rf.classList.add('spin'); try { await orderPage(p, 'silent'); } finally { const r2 = $('[data-a=refresh]'); if (r2) setTimeout(() => r2.classList.remove('spin'), 450); } };
    if (prev && prev !== st) {
      if (st === 'confirmed') { H.play('homie_tap'); H.haptic('success'); H.burst($('#hs'), 'order'); }
      if (st === 'ready') { H.play('homie_ready'); H.haptic('ready'); H.burst($('#hs'), 'order'); }
      if (st === 'collected') { H.play('homie_ok'); H.haptic('success'); }
      if (['declined', 'expired'].includes(st)) H.haptic('warning');
    }
    const cb = $('[data-a=cancel]', a); if (cb) cb.onclick = async () => {
      const v = await H.dialog({ title: 'Cancel this plate?', sub: "You'll get a full refund because the kitchen hasn't closed yet.", buttons: [{ label: 'Keep my plate', value: 0 }, { label: 'Cancel plate', kind: 'dangertext', value: 1 }] });
      if (v) try { await H.api('POST', `/orders/${o.id}/cancel`); orderPage(p, 'silent'); } catch (e) { H.err(e); orderPage(p, 'silent'); }
    };
    const rb = $('[data-a=rate]', a); if (rb) rb.onclick = () => feedback(o);
    $$('[data-a=again]', a).forEach(b => b.onclick = () => reorder(o.id, 'orders tab'));
    if (st === 'ready') wirePickup(o, a);
    if ($('#alts')) alternatives(o.kitchen.id);
    if (st === 'collected' && !o.feedback && prev === 'ready') { /* fresh collect; ask later */ }
    S.curOrderStatus = st;
    refreshFn = () => orderPage(p, 'silent');
    if (!isSilent) every(20000, () => { if (['waiting', 'confirmed', 'cooking', 'ready'].includes(S.curOrderStatus)) orderPage(p, 'silent'); });
  }
  function pickupCard(o) {
    return `<div class="ticket mt24"><div class="label row center gap4" style="justify-content:center">${I('ticket', 'fill')} Your pickup code</div><div class="codebig mt8">${o.code.split('').join(' ')}</div><div class="t-dash"></div><p class="caption" style="margin:0">Show this to <b>${esc(o.kitchen.cook)}</b> when you collect.</p></div>
      <div class="mt16">${o.arrivedAt ? `<button class="btn accent" disabled>${I('check-circle', 'fill')} ${esc(o.kitchen.cook)} knows you're here.</button>` : `<button class="btn accent" data-a="here">${I('hand-waving', 'fill')} I'm here</button>`}</div>
      <div class="row mt12"><a class="btn secondary grow" href="https://www.google.com/maps/dir/?api=1&destination=${o.kitchen.lat},${o.kitchen.lng}" target="_blank" rel="noopener">${I('navigation-arrow')} Get directions</a><button class="btn secondary grow" data-a="sharecode">${I('whatsapp-logo')} Share code</button></div>`;
  }
  function wirePickup(o, a) {
    const h = $('[data-a=here]', a); if (h) h.onclick = e => H.busy(e.target, async () => { try { await H.api('POST', `/orders/${o.id}/here`); H.haptic('success'); orderPage({ id: o.id }, 'silent'); } catch (x) { H.err(x); } });
    $('[data-a=sharecode]', a).onclick = () => { H.event('code_shared', {}); H.share(`Hi! Please collect my plate from ${o.kitchen.name}, ${o.kitchen.area}. Pickup code: ${o.code}. Thanks! – ${(S.user && S.user.name) || 'Customer'}, via Homie`); };
  }
  async function alternatives(exclude) {
    try {
      const d = await H.api('GET', `/kitchens?${q()}&city=${encodeURIComponent(S.loc ? S.loc.city : '')}`);
      const ks = d.kitchens.filter(k => k.id !== exclude && k.state === 'open').slice(0, 3);
      $('#alts').innerHTML = ks.length ? `<h2 class="mb12">Kitchens near you</h2>${ks.map(kcard).join('')}` : '';
      $$('#alts [data-k]').forEach(c => c.onclick = e => { if (!e.target.closest('.heartbtn')) H.nav('/k/' + c.dataset.k); });
      $$('#alts .heartbtn').forEach(b => b.onclick = () => toggleFav(b));
    } catch (e) { }
  }

  /* ---------- C-12 Tasted like home? ---------- */
  function feedback(o) {
    let taste = null, amount = null; const tags = new Set();
    const sh = H.sheet(`<h2 class="center">Tasted like home?</h2><div class="tiles mt16" data-g="t">
      <button class="tile heart" data-v="home">${I('heart', 'fill')}Just like home</button><button class="tile" data-v="good">${I('thumbs-up')}Good</button><button class="tile" data-v="notyet">${I('smiley-meh')}Not yet</button></div>
      <div id="q2" class="hidden"><h3 class="center mt24">Was the amount right?</h3><div class="chips wrap mt12" style="justify-content:center" data-g="a">${[['little', 'Too little'], ['right', 'Just right'], ['much', 'Too much']].map(([v, l]) => `<button class="chip big" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div id="q3" class="hidden"><h3 class="center mt24">What went wrong?</h3><div class="chips wrap mt12" style="justify-content:center" data-g="w">${['Taste', 'Too oily', 'Too spicy', "Wasn't hot", "Wasn't ready on time", 'Something else'].map(x => `<button class="chip" data-v="${x}">${x}</button>`).join('')}</div></div>
      <button class="btn primary mt24" data-a="done" disabled>Done</button><button class="btn text mt8" style="width:100%" data-a="skip">Not now</button>`, {
      mount(el, api) {
        const upd = () => { $('#q2', el).classList.toggle('hidden', !taste); $('#q3', el).classList.toggle('hidden', !(taste === 'notyet' || amount === 'little' || amount === 'much')); $('[data-a=done]', el).disabled = !taste; };
        $$('[data-g=t] .tile', el).forEach(t => t.onclick = () => { taste = t.dataset.v; $$('[data-g=t] .tile', el).forEach(x => x.classList.toggle('on', x === t)); H.haptic('light'); upd(); });
        $$('[data-g=a] .chip', el).forEach(t => t.onclick = () => { amount = t.dataset.v; $$('[data-g=a] .chip', el).forEach(x => x.classList.toggle('on', x === t)); upd(); });
        $$('[data-g=w] .chip', el).forEach(t => t.onclick = () => { tags.has(t.dataset.v) ? tags.delete(t.dataset.v) : tags.add(t.dataset.v); t.classList.toggle('on'); });
        $('[data-a=skip]', el).onclick = () => api.close();
        $('[data-a=done]', el).onclick = async e => {
          try {
            await H.busy(e.target, () => H.api('POST', `/orders/${o.id}/feedback`, { taste, amount, tags: [...tags] }));
            api.close(); H.toast(`Thanks. ${o.kitchen.cook} will see this.`, { heart: taste === 'home' }); H.play('homie_ok');
            setTimeout(() => againCard(o), 500);
          } catch (x) { H.err(x); }
        };
      }
    });
  }
  function againCard(o) {
    H.sheet(`<div class="center">${H.ill('thali')}</div><h2 class="center">Want this again tomorrow?</h2><p class="body center mt4">${esc(o.items[0].name)} from ${esc(o.kitchen.name)}</p>
      <div class="row mt24"><button class="btn primary grow" data-a="again">Order again</button><button class="iconbtn" data-a="fav" style="border:1.5px solid var(--green);border-radius:14px;height:52px;width:52px;color:var(--heart)" aria-label="Save kitchen">${I('heart')}</button></div>`, {
      mount(el, api) {
        $('[data-a=again]', el).onclick = () => { api.close(); reorder(o.id, 'feedback card'); };
        $('[data-a=fav]', el).onclick = async e => { const b = e.currentTarget; b.dataset.fav = o.kitchen.id; await toggleFav(b); };
      }
    });
  }
  async function reorder(id, source) {
    try {
      const r = await H.api('POST', `/orders/${id}/reorder`, { source });
      const k = await H.api('GET', `/kitchens/${r.cookId}?${q()}`);
      const sl = k.slots.find(s => s.date === r.date && s.meal === r.meal);
      if (!sl) { H.toast(`${k.kitchenName} isn't taking orders right now.`); return; }
      const nextCart = { cookId: k.id, kitchenName: k.kitchenName, cook: k.cook, face: k.face, area: k.area, distanceKm: k.distanceKm, slotKey: sl.key, slotLabel: sl.label, date: sl.date, meal: sl.meal, slotId: null, items: [] };
      r.items.forEach(i => {
        const d = sl.dishes.find(x => x.id === i.dishId);
        if (!d || d.left <= 0) return;
        const unit = d.price + (i.extras || []).reduce((a, e) => a + e.price * e.qty, 0);
        const key = d.id + '|' + (i.choices || []).join(',') + '|' + (i.extras || []).map(e => e.name + e.qty).join(',') + '|' + (i.note || '');
        nextCart.items.push({ key, dishId: d.id, name: d.name, veg: d.veg, price: d.price, unit, qty: Math.min(i.qty, d.left, 3), choices: i.choices || [], extras: i.extras || [], note: i.note || '' });
      });
      if (!nextCart.items.length) { H.toast('Sorry, those plates are sold out for the next slot.'); return; }
      S.cart = nextCart;
      save(); H.nav('/plate');
    } catch (e) { H.err(e); }
  }

  /* ---------- C-13 Orders ---------- */
  const emptyPlatesHTML = (showLogin) => `<div class="empty-plates">
    <div class="ep-stage">
      <img class="ep-img" src="img/empty-no-plates.jpg" alt="Smiling Homie cooking pot mascot waving">
      <div class="ep-bubble">Order a <i class="ph-fill ph-heart eh"></i><br>homely meal!</div>
    </div>
    <h2>No plates yet.</h2>
    <p>Your first home-cooked meal is just a few taps away.</p>
    <button type="button" class="ep-cta" data-a="find">Find a kitchen ${I('arrow-right').replace('ph-arrow-right', 'ph-arrow-right" style="font-size:17px')}</button>
    ${showLogin ? `<button class="btn text mt12" data-a="login">I've ordered before. Log in</button>` : ''}
  </div>`;
  async function orders(p, silent) {
    if (!S.user) {
      shell(`<div class="screen"><div class="topbar"><span class="title">Orders</span>${refreshBtn()}${bell()}</div>${emptyPlatesHTML(true)}</div>`, '/orders', !!silent);
      const a = app(); wireBell(a);
      const rf = $('[data-a=refresh]', a);
      if (rf) rf.onclick = () => { rf.classList.add('spin'); setTimeout(() => rf.classList.remove('spin'), 450); };
      $('[data-a=find]', a).onclick = () => H.nav('/kitchens');
      $('[data-a=login]', a).onclick = async () => { if (await ensureLogin(null, true)) orders(p, true); };
      return;
    }
    const d = await H.api('GET', '/orders');
    S.activeCount = d.active.length;
    const stLabel = { waiting: ['Waiting for cook', 'count'], confirmed: ['Confirmed', 'green'], cooking: ['Cooking', 'green'], ready: ['Ready for pickup', 'sun'], collected: ['Collected', 'green'], declined: ['Not accepted', 'pink'], expired: ['No reply', 'pink'], cancelled: ['Cancelled', 'grey'], missed: ['Missed pickup', 'pink'] };
    const pill = s => `<span class="pill ${stLabel[s][1]}">${stLabel[s][0]}</span>`;
    shell(`<div class="screen"><div class="topbar"><span class="title">Orders</span>${refreshBtn()}${bell()}</div>
      ${d.active.length ? `<div class="sec-head mt8 mb8"><h2>${I('clock-countdown', 'fill')} Active now</h2><span class="pill sun">${d.active.length}</span></div>` : ''}
      ${d.active.map(o => `<div class="card tap mb12" data-o="${o.id}"><div class="row gap12"><span class="ic-tile ${o.status === 'ready' ? 'sun' : 'green'}">${I(o.status === 'ready' ? 'bag' : o.status === 'cooking' ? 'cooking-pot' : o.status === 'confirmed' ? 'check-circle' : 'hourglass-medium', 'fill')}</span><div class="grow" style="min-width:0"><div class="row between gap8"><h3 class="ellipsis">${esc(o.kitchen.name)}</h3>${pill(o.status)}</div><div class="body mt4 ellipsis">${esc(o.items.map(i => i.name + ' × ' + i.qty).join(', '))}</div><div class="caption mt4">${esc(o.dayLabel)}, ${esc(o.slotLabel)}</div></div></div></div>`).join('')}
      ${d.feedbackDue.map(o => `<div class="card mb12" style="background:linear-gradient(135deg,#FFF8E1,#FFF1CC);border-color:rgba(247,177,39,.5)"><div class="row between gap12"><span class="ic-tile sun">${I('heart', 'fill')}</span><div class="grow"><div class="label">How was your plate from ${esc(o.kitchen.name)}?</div></div><button class="btn small primary" data-fb="${o.id}">Tell us</button></div></div>`).join('')}
      ${d.past.length ? `<div class="sec-head mt24 mb12"><h2>${I('clock-counter-clockwise')} Past orders</h2><span class="caption">${d.past.length} total</span></div>${d.past.map(o => `<div class="card mb12"><div class="row between tap gap12" data-o="${o.id}"><span class="ic-tile leaf">${I(o.status === 'collected' ? 'check-circle' : 'receipt', 'fill')}</span><div class="grow" style="min-width:0"><div class="caption">${esc(o.dayLabel)} · ${esc(o.meal)}</div><h3 class="mt4 ellipsis">${esc(o.kitchen.name)}</h3><div class="body mt4 ellipsis">${esc(o.items.map(i => i.name).join(', '))}</div></div><div class="col" style="align-items:flex-end;gap:4px">${pill(o.status)}<span class="price">${H.rupees(o.total)}</span></div></div><button class="btn secondary small mt12" data-again="${o.id}">${I('arrow-counter-clockwise')} Order again</button></div>`).join('')}` : ''}
      ${!d.active.length && !d.past.length ? emptyPlatesHTML(false) : ''}</div>`, '/orders', !!silent);
    const a = app(); wireBell(a);
    const rf = $('[data-a=refresh]', a);
    if (rf) rf.onclick = async () => { rf.classList.add('spin'); try { await orders(p, true); } finally { const r2 = $('[data-a=refresh]'); if (r2) setTimeout(() => r2.classList.remove('spin'), 450); } };
    $$('[data-o]', a).forEach(c => c.onclick = () => H.nav('/order/' + c.dataset.o));
    $$('[data-fb]', a).forEach(b => b.onclick = async () => feedback(await H.api('GET', '/orders/' + b.dataset.fb)));
    $$('[data-again]', a).forEach(b => b.onclick = () => reorder(b.dataset.again, 'orders tab'));
    const f = $('[data-a=find]', a); if (f) f.onclick = () => H.nav('/kitchens');
    refreshFn = () => { if (!$('.sheet')) orders(p, true); };
    if (!silent) every(20000, () => { if (!$('.sheet')) orders(p, true); });
  }

  /* ---------- C-14 Favourites ---------- */
  const emptyFavsHTML = () => `<div class="empty-plates">
    <div class="ep-stage">
      <img class="ep-img" src="img/empty-favs.jpg" alt="Smiling terracotta cooking pot mascot hugging a heart">
      <div class="ep-bubble" style="text-align:center"><i class="ph-fill ph-cooking-pot" style="color:#E07A3F;font-size:15px"></i><br>Save your<br>favourite kitchens!</div>
    </div>
    <h2>Save the kitchens you love.</h2>
    <p>Tap the heart on any kitchen and we'll tell you when it posts a menu.</p>
    <button type="button" class="ep-cta" data-a="explore">Explore kitchens ${I('arrow-right').replace('ph-arrow-right', 'ph-arrow-right" style="font-size:17px')}</button>
  </div>`;
  async function favs() {
    if (!S.user) {
      shell(`<div class="screen"><div class="topbar"><span class="title">Favourites</span>${bell()}</div>${emptyFavsHTML()}</div>`, '/favs');
      const a = app(); wireBell(a);
      $('[data-a=explore]', a).onclick = () => H.nav('/kitchens');
      return;
    }
    const list = await H.api('GET', '/favs?' + q());
    shell(`<div class="screen"><div class="topbar"><span class="title">Favourites</span>${bell()}</div>${list.length ? `<div class="list-in">${list.map(k => `<div class="card tap row gap12 mb12" data-k="${k.id}"><img class="thumb" src="${esc(k.hero)}" alt=""><div class="grow"><h3>${esc(k.kitchenName)}</h3><div class="body">${esc(k.cook)} · ${H.km(k.distanceKm)}</div><div class="label mt4 ${k.openNow ? 'ok' : 'muted'}">${esc(k.statusLine)}</div></div><button class="heartbtn on" style="position:static" data-fav="${k.id}" aria-label="Remove from favourites">${I('heart', 'fill')}</button></div>`).join('')}</div>` : emptyFavsHTML()}</div>`, '/favs');
    const a = app(); wireBell(a);
    const ex = $('[data-a=explore]', a); if (ex) ex.onclick = () => H.nav('/kitchens');
    $$('[data-k]', a).forEach(c => c.onclick = e => { if (!e.target.closest('.heartbtn')) H.nav('/k/' + c.dataset.k); });
    $$('.heartbtn', a).forEach(b => b.onclick = async () => {
      await toggleFav(b);
      const card = b.closest('[data-k]');
      if (card) { card.style.transition = 'opacity .2s, transform .2s'; card.style.opacity = '0'; card.style.transform = 'scale(.96)'; setTimeout(() => { card.remove(); if (!$('[data-k]', a)) { $('.screen', a).innerHTML = `<div class="topbar"><span class="title">Favourites</span>${bell()}</div>${emptyFavsHTML()}`; wireBell(a); const ex2 = $('[data-a=explore]', a); if (ex2) ex2.onclick = () => H.nav('/kitchens'); } }, 200); }
    });
  }

  /* ---------- C-15 Profile ---------- */
  function profile() {
    const u = S.user, pr = (u && u.prefs) || {};
    const sw = (k, on, dis) => `<button class="switch ${on ? 'on' : ''}" data-sw="${k}" ${dis ? 'disabled' : ''} role="switch" aria-checked="${on}"></button>`;
    shell(`<div class="screen"><div class="topbar"><span class="title">Profile</span></div>
      ${u ? `<div class="card"><div class="field" style="margin-top:0"><label for="nm">Name</label><input id="nm" class="input" value="${esc(u.name)}" maxlength="30"></div>${u.email ? `<div class="field"><label>Email</label><div class="input" style="display:flex;align-items:center;background:var(--cream)">${esc(u.email)}</div></div>` : ''}<div class="field"><label for="ph">Phone</label><div class="prefix"><span>+91</span><input id="ph" type="tel" inputmode="numeric" maxlength="10" value="${esc(u.phone || '')}"></div></div></div>` : `<div class="card"><h3>Log in to see your plates</h3><p class="body mt4">Sign in with your email OTP to browse kitchens.</p><button class="btn primary mt12" data-a="login">Log in</button></div>`}
      <div class="card mt12" style="padding:0 16px">
        <button class="listrow" data-a="home">${I('house')}<span class="grow label">Home state</span><span class="body">${esc((u && u.homeState) || S.home || 'Not set')}</span><span class="green label">Change</span></button>
        <button class="listrow" data-a="loc">${I('map-pin')}<span class="grow label">Location</span><span class="body ellipsis" style="max-width:40%">${esc(S.loc ? S.loc.area : 'Not set')}</span><span class="green label">Change</span></button></div>
      <h2 class="mt24 mb8">Notifications</h2><div class="card" style="padding:0 16px">
        <div class="listrow" style="cursor:default"><span class="grow label">Order updates</span>${sw('orders', true, true)}</div>
        <div class="listrow" style="cursor:default"><span class="grow label">Menu alerts from favourites</span>${sw('menuAlerts', pr.menuAlerts !== false, !u)}</div>
        <div class="listrow" style="cursor:default"><span class="grow label">WhatsApp updates</span>${sw('whatsapp', pr.whatsapp !== false, !u)}</div>
        <div class="listrow" style="cursor:default"><span class="grow label">Sounds</span>${sw('sounds', H.soundsOn())}</div></div>
      <div class="card mt12" style="padding:0 16px">
        <div class="listrow" style="cursor:default"><span class="grow label">Language</span><div class="row gap8"><button class="chip ${(H.store.get('homie.c.lang') || 'en') === 'en' ? 'on' : ''}" data-lang="en">English</button><button class="chip ${H.store.get('homie.c.lang') === 'hi' ? 'on' : ''}" data-lang="hi">हिन्दी</button></div></div>
        <a class="listrow" href="https://wa.me/917499197779?text=${encodeURIComponent('Hi Homie, I need help.')}" target="_blank" rel="noopener" style="color:inherit;font-weight:400">${I('question')}<span class="grow label">Help</span>${I('whatsapp-logo')}</a>
        <button class="listrow" data-a="refunds">${I('receipt')}<span class="grow label">Refunds and cancelling</span>${I('caret-right')}</button>
        <button class="listrow" data-a="terms">${I('shield-check')}<span class="grow label">Terms and privacy</span>${I('caret-right')}</button></div>
      ${u ? `<div class="col mt24"><button class="btn secondary" data-a="logout">Log out</button><button class="btn dangertext" style="width:100%" data-a="delete">Delete my account</button></div>` : ''}
      <p class="caption center mt24">Homie · A home-cooked meal, sized for one.</p></div>`, '/profile');
    const a = app();
    const l = $('[data-a=login]', a); if (l) l.onclick = async () => { if (await ensureLogin(null)) render(profile); };
    const nm = $('#nm', a); if (nm) nm.onchange = async () => { if (!nm.value.trim()) return; S.user = await H.api('PATCH', '/me', { name: nm.value.trim() }); H.toast('Saved'); };
    const ph = $('#ph', a); if (ph) {
      ph.oninput = () => { const c = ph.value.replace(/\D/g, '').slice(-10); if (ph.value !== c) ph.value = c; };
      ph.onchange = async () => { if (ph.value.length !== 10) return H.toast('Enter a 10-digit mobile number.'); try { S.user = await H.api('PATCH', '/me', { phone: ph.value }); H.toast('Saved'); } catch (e) { H.err(e); } };
    }
    $('[data-a=home]', a).onclick = () => H.nav('/home-state?edit=1');
    $('[data-a=loc]', a).onclick = () => H.nav('/location');
    $$('[data-sw]', a).forEach(b => b.onclick = async () => {
      if (b.disabled) return; const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
      if (b.dataset.sw === 'sounds') { H.store.set('homie.sounds.customer', on ? '1' : '0'); if (on) H.play('homie_tap'); return; }
      S.user = await H.api('PATCH', '/me', { prefs: { [b.dataset.sw]: on } });
    });
    $$('[data-lang]', a).forEach(b => b.onclick = () => { H.store.set('homie.c.lang', b.dataset.lang); if (S.user) H.api('PATCH', '/me', { lang: b.dataset.lang }); $$('[data-lang]', a).forEach(x => x.classList.toggle('on', x === b)); if (b.dataset.lang === 'hi') H.toast('हिन्दी जल्द आ रही है। Hindi is coming soon.'); });
    $('[data-a=refunds]', a).onclick = () => H.sheet(`<h2>Refunds and cancelling</h2><div class="bodyL mt12 col gap12"><p style="margin:0">Cancel any time before the kitchen closes. You get a full refund.</p><p style="margin:0">If the cook can't make your plate, or doesn't reply in time, you get a full refund.</p><p style="margin:0">After the kitchen closes, your plate is cooked fresh for you. Cancelling is closed then.</p><p style="margin:0">If you miss your pickup time, we can't refund the plate.</p><p style="margin:0">Refunds go back to the account you paid from. Banks take 3 to 5 working days.</p><p style="margin:0">Something wrong with your plate? Tap Help and tell us.</p></div>`);
    $('[data-a=terms]', a).onclick = () => H.sheet(`<h2>Terms and privacy</h2><div class="bodyL mt12 col gap12"><p style="margin:0">Homie connects you with home cooks. Each cook has an FSSAI licence or registration that we check by hand.</p><p style="margin:0">We use your phone number to send order updates. We use your location only to show how far kitchens are. We never share it.</p><p style="margin:0">Cooks see your first name and your order. They see your number only after they accept.</p><p style="margin:0">You can delete your account at any time from this screen.</p></div>`);
    const lo = $('[data-a=logout]', a); if (lo) lo.onclick = async () => { await H.api('POST', '/auth/logout').catch(() => { }); H.setToken(null); S.user = null; H.nav('/login', true); };
    const de = $('[data-a=delete]', a); if (de) de.onclick = async () => {
      const v = await H.dialog({ title: 'Delete your account?', sub: 'Your name, number and favourites will be removed. This cannot be undone.', buttons: [{ label: 'Keep my account', value: 0 }, { label: 'Delete my account', kind: 'dangertext', value: 1 }] });
      if (v) try { await H.api('DELETE', '/me'); H.setToken(null); S.user = null; H.toast('Your account is deleted.'); H.nav('/login', true); } catch (e) { H.err(e); }
    };
  }

  /* ---------- notifications ---------- */
  async function loadNotes() { try { S.notes = await H.api('GET', '/notes'); } catch (e) { } }
  function openNotes() {
    H.sheet(`<h2>Updates</h2><div class="mt12">${S.notes.length ? S.notes.slice(0, 30).map(n => `<button class="listrow" data-o="${n.orderId || ''}" style="align-items:flex-start">${n.read ? I('bell') : '<i class="ph-fill ph-bell" style="color:var(--heart)"></i>'}<div class="grow"><div class="bodyL">${esc(n.body)}</div><div class="caption mt4">${H.ago(n.at)} ago</div></div></button>`).join('') : `<div class="empty">${H.ill('pot')}<p class="body">No updates yet.</p></div>`}</div>`, {
      mount(el, api) { $$('[data-o]', el).forEach(b => b.onclick = () => { api.close(); if (b.dataset.o) H.nav('/order/' + b.dataset.o); else H.nav('/kitchens'); }); }
    });
    H.api('POST', '/notes/read').then(() => { S.notes.forEach(n => n.read = true); $$('[data-a=bell] .dot').forEach(d => d.remove()); }).catch(() => { });
  }
  let rt = null;
  function onEvent(e) {
    if (e.type === 'note') {
      S.notes.unshift(e.note);
      if (e.note.sound) H.play(e.note.sound);
      const onOrder = location.hash.includes('/order/' + e.note.orderId);
      if (!onOrder) H.banner(e.note.body, () => e.note.kind === 'feedback' && e.note.orderId ? H.api('GET', '/orders/' + e.note.orderId).then(feedback) : e.note.orderId ? H.nav('/order/' + e.note.orderId) : null);
      $$('[data-a=bell]').forEach(b => !$('.dot', b) && b.insertAdjacentHTML('beforeend', '<span class="dot"></span>'));
    }
    if (e.type === 'change' || e.type === 'note' || e.type === 'collected') { clearTimeout(rt); rt = setTimeout(() => refreshFn && refreshFn(), 250); }
  }

  /* ---------- boot ---------- */
  async function boot() {
    await H.init();
    H.onLogout = () => { S.user = null; H.nav('/login', true); };
    if (H.token()) { try { S.user = await H.api('GET', '/me'); if (S.user.role !== 'customer') { H.setToken(null); S.user = null; } } catch (e) { S.user = null; } }
    if (S.user) afterLogin(); else H.listen('anon', onEvent);
    H.event('app_opened', {});
    const m = location.pathname.match(/\/k\/([\w-]+)/); if (m) location.hash = '#/k/' + m[1];
    const kq = new URLSearchParams(location.search).get('k'); if (kq) location.hash = '#/k/' + kq;
    if (S.user) { try { const d = await H.api('GET', '/orders'); S.activeCount = d.active.length; const due = d.feedbackDue.find(o => H.now() - (o.paidAt || 0) > 0); } catch (e) { } }
    const guard = (fn, path) => p => {
      if (!isReady()) {
        S.nextHash = path && p && p.id ? path.replace(':id', p.id) : (path || location.hash.slice(1) || '/kitchens');
        H.nav('/login', true);
        return;
      }
      return fn(p);
    };
    const routes = {
      '/': () => {
        if (!sessionStorage.getItem('homie.splash')) return splash();
        return H.nav(isReady() ? afterAuthRoute() : '/login', true);
      },
      '/login': loginGate,
      '/home-state': guard(homeState, '/home-state'),
      '/location': guard(location_, '/location'),
      '/kitchens': guard(kitchens, '/kitchens'),
      '/k/:id': guard(cookPage, '/k/:id'),
      '/plate': guard(plate, '/plate'),
      '/order/:id': guard(orderPage, '/order/:id'),
      '/orders': guard(orders, '/orders'),
      '/favs': guard(favs, '/favs'),
      '/profile': guard(profile, '/profile')
    };
    if (!location.hash && !sessionStorage.getItem('homie.splash')) location.hash = '#/';
    H.router(routes, render);
    setInterval(() => H.syncClock && H.syncClock().catch(() => { }), 60000); H.syncClock().catch(() => { });
  }
  boot();
})();
