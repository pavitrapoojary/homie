/* Homie core: all business rules. Runs in Node (server.js) and in the browser (demo mode). */
(function (root) {
  'use strict';
  const MIN = 60e3, HOUR = 36e5, DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const dateKey = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const atTime = (dk, hm) => { const [y, m, d] = dk.split('-').map(Number); const [H, M] = hm.split(':').map(Number); return new Date(y, m - 1, d, H, M).getTime(); };
  const addDays = (dk, n) => { const [y, m, d] = dk.split('-').map(Number); return dateKey(new Date(y, m - 1, d + n, 12).getTime()); };
  const rand = n => Math.floor(Math.random() * n);
  const uid = p => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7);
  const clone = o => JSON.parse(JSON.stringify(o));

  function fmtTime(x) {
    let H, M;
    if (typeof x === 'number') { const d = new Date(x); H = d.getHours(); M = d.getMinutes(); } else[H, M] = x.split(':').map(Number);
    return `${H % 12 || 12}:${pad(M)} ${H < 12 ? 'am' : 'pm'}`;
  }
  function fmtSlot(a, b) {
    const pa = +a.split(':')[0] < 12 ? 'am' : 'pm', pb = +b.split(':')[0] < 12 ? 'am' : 'pm';
    const s = t => { const [H, M] = t.split(':').map(Number); return `${H % 12 || 12}:${pad(M)}`; };
    return pa === pb ? `${s(a)}–${s(b)} ${pb}` : `${s(a)} ${pa}–${s(b)} ${pb}`;
  }
  function dayLabel(dk, now) {
    const t = dateKey(now);
    if (dk === t) return 'Today'; if (dk === addDays(t, 1)) return 'Tomorrow';
    const d = new Date(atTime(dk, '12:00'));
    return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]} ${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]}`;
  }
  function km(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return null;
    const R = 6371, r = x => x * Math.PI / 180;
    const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return Math.round(R * 2 * Math.asin(Math.sqrt(h)) * 10) / 10;
  }
  const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN');

  const STATES = ['Maharashtra', 'Tamil Nadu', 'Karnataka'];
  const CITIES = [
    { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, live: true },
    { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, live: true },
    { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946, live: true },
    { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777, live: false }
  ];
  const LOCALITIES = [
    // Maharashtra — Pune & Mumbai
    ['Kothrud', 'Pune', 18.5074, 73.8077], ['Karve Nagar', 'Pune', 18.49, 73.82], ['Shivajinagar', 'Pune', 18.5308, 73.8475],
    ['Baner', 'Pune', 18.559, 73.7868], ['Hinjewadi', 'Pune', 18.5913, 73.7389], ['Viman Nagar', 'Pune', 18.5679, 73.9143],
    ['Aundh', 'Pune', 18.558, 73.8075], ['Deccan Gymkhana', 'Pune', 18.5167, 73.8415], ['Koregaon Park', 'Pune', 18.5362, 73.8939],
    ['Andheri', 'Mumbai', 19.1136, 72.8697], ['Powai', 'Mumbai', 19.1176, 72.906], ['Bandra', 'Mumbai', 19.0596, 72.8295],
    ['Dadar', 'Mumbai', 19.0178, 72.8478], ['Thane West', 'Mumbai', 19.2183, 72.9781],
    // Tamil Nadu — Chennai
    ['Velachery', 'Chennai', 12.9815, 80.218], ['Adyar', 'Chennai', 13.0012, 80.2565], ['T Nagar', 'Chennai', 13.0418, 80.2341],
    ['Guindy', 'Chennai', 13.0067, 80.2206], ['Anna Nagar', 'Chennai', 13.085, 80.2101], ['Mylapore', 'Chennai', 13.0368, 80.2676],
    ['Porur', 'Chennai', 13.0382, 80.1565], ['Perungudi', 'Chennai', 12.9654, 80.2461],
    ['Thoraipakkam, OMR', 'Chennai', 12.9416, 80.2362], ['Sholinganallur', 'Chennai', 12.901, 80.2279],
    ['Tambaram', 'Chennai', 12.9249, 80.1], ['Nungambakkam', 'Chennai', 13.0569, 80.2425],
    ['Egmore', 'Chennai', 13.0732, 80.2609], ['Kodambakkam', 'Chennai', 13.0521, 80.2255],
    // Karnataka — Bengaluru
    ['Indiranagar', 'Bengaluru', 12.9719, 77.6412], ['Koramangala', 'Bengaluru', 12.9352, 77.6245],
    ['HSR Layout', 'Bengaluru', 12.9116, 77.6474], ['Whitefield', 'Bengaluru', 12.9698, 77.75],
    ['Jayanagar', 'Bengaluru', 12.9308, 77.5838], ['Malleshwaram', 'Bengaluru', 13.0031, 77.5643],
    ['BTM Layout', 'Bengaluru', 12.9166, 77.6101], ['JP Nagar', 'Bengaluru', 12.9077, 77.5851],
    ['Electronic City', 'Bengaluru', 12.8456, 77.6603], ['Bellandur', 'Bengaluru', 12.925, 77.6762]
  ].map(([area, city, lat, lng]) => ({ area, city, lat, lng }));

  function cityFor(p) {
    let best = null, bd = 1e9;
    for (const c of CITIES) { const d = km(p, c); if (d < bd) { bd = d; best = c; } }
    return bd <= 60 ? best.name : null;
  }
  function nearestArea(p) {
    let best = null, bd = 1e9;
    for (const l of LOCALITIES) { const d = km(p, l); if (d < bd) { bd = d; best = l; } }
    return bd <= 8 ? best.area : null;
  }

  const STATE_CUISINE = {
    'Maharashtra': 'Maharashtrian', 'Tamil Nadu': 'Tamil', 'Karnataka': 'Kannadiga'
  };
  const REJECT_TEXT = {
    'FSSAI photo not clear': 'The FSSAI photo is not clear enough to read.',
    "Name or number doesn't match": 'The name or number on the FSSAI paper does not match your kitchen details.',
    'Licence expired': 'The FSSAI licence has expired.',
    'Address not verified': 'We could not verify your address.',
    'Other': 'Other: {note}'
  };
  const PAID_STATES = ['waiting', 'confirmed', 'cooking', 'ready', 'collected', 'missed'];
  const OPEN_STATES = ['waiting', 'confirmed', 'cooking', 'ready'];

  /* ---------- illustrated placeholders for seed data (no stock photos) ---------- */
  function dishArt(main, sides, seed) {
    const bowls = sides.map((c, i) => { const a = (i / sides.length) * Math.PI * 2 + (seed || 0); return `<circle cx="${160 + Math.cos(a) * 52}" cy="${90 + Math.sin(a) * 52}" r="19" fill="${c}" stroke="#3B5321" stroke-width="2.5"/>`; }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#FBE3A0"/><rect x="0" y="0" width="320" height="180" fill="url(#g)"/><defs><radialGradient id="g"><stop offset="0" stop-color="#FFF1CC"/><stop offset="1" stop-color="#FBE3A0"/></radialGradient></defs><circle cx="160" cy="90" r="80" fill="#fff" stroke="#3B5321" stroke-width="3"/><circle cx="160" cy="90" r="30" fill="${main}" stroke="#3B5321" stroke-width="2.5"/>${bowls}<path d="M262 30c6-10 18-4 12 6l-12 12-12-12c-6-10 6-16 12-6z" fill="#D63F55" opacity=".85"/></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  function licenceArt(name, num) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><rect width="400" height="280" fill="#fff"/><rect x="10" y="10" width="380" height="260" fill="none" stroke="#1E5AA8" stroke-width="3"/><text x="200" y="50" text-anchor="middle" font-family="Arial" font-weight="700" font-size="18" fill="#1E5AA8">FSSAI REGISTRATION (SAMPLE)</text><text x="30" y="100" font-family="Arial" font-size="14" fill="#333">Name of business: ${name}</text><text x="30" y="130" font-family="Arial" font-size="14" fill="#333">Registration no: ${num}</text><text x="30" y="160" font-family="Arial" font-size="14" fill="#333">Kind of business: Petty food business (home kitchen)</text><text x="30" y="190" font-family="Arial" font-size="14" fill="#333">Valid up to: see licence</text><text x="200" y="250" text-anchor="middle" font-family="Arial" font-size="11" fill="#999">Demo data — not a real licence</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.replace(/&/g, 'and').replace(/'/g, ''));
  }
  function faceArt(initial, bg) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${bg}"/><circle cx="48" cy="38" r="18" fill="#FDF9E7"/><path d="M14 96c4-22 18-32 34-32s30 10 34 32z" fill="#FDF9E7"/><text x="48" y="45" text-anchor="middle" font-family="Arial" font-weight="700" font-size="18" fill="#3B5321">${initial}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /* ---------- seed ---------- */
  function seed(now, withDemo) {
    const s = {
      v: 5, users: [], sessions: {}, otps: {}, kitchens: [], dishes: [], menus: {}, orders: [], payouts: [], waitlist: [],
      audit: [], events: [], notes: [], outbox: [], favs: {}, flags: {}, cities: clone(CITIES),
      settings: { clockOffset: 0, acceptWindowMin: 15, commissionPct: 0, devOtp: true, outsideSpend: 150, pilotTarget: 50, allowlist: ['9000000001', '9000000002'], defaultLunchCutoff: { day: 'prev', time: '21:00' }, defaultDinnerCutoff: { day: 'same', time: '15:00' }, defaultSlots: ['12:30-13:30', '13:30-14:30', '19:30-20:30', '20:30-21:30'], templates: clone(REJECT_TEXT) },
      seq: 1000
    };
    s.settings.allowlist.forEach((p, i) => s.users.push({ id: 'U-admin' + i, phone: p, name: ['Admin One', 'Admin Two'][i], roles: ['admin'], createdAt: now }));
    if (!withDemo) return s;
    const today = dateKey(now);
    const K = (o) => {
      const id = 'K-' + o.key;
      const u = { id: 'U-' + o.key, phone: o.phone, name: o.first, roles: ['cook'], createdAt: now - 30 * DAY, lang: 'en' };
      s.users.push(u);
      const k = {
        id, userId: u.id, firstName: o.first, title: o.title, kitchenName: o.kname, address: o.addr, cuisines: o.cuisines, vegType: o.veg,
        fssaiNumber: o.fssai, fssaiPhoto: licenceArt(o.kname, o.fssai), facePhoto: o.face || faceArt(o.first[0], o.bg), kitchenPhoto: null,
        years: o.years, status: o.status || 'live', isOpen: true, cutoffs: o.cutoffs, slots: o.slots.map((x, i) => ({ id: id + '-s' + i, meal: x[0], start: x[1], end: x[2] })),
        upi: o.first.toLowerCase() + '@okaxis', contactPhone: o.phone, submittedAt: o.submitted || now - 20 * DAY, decidedAt: o.status === 'in_review' ? null : now - 19 * DAY,
        reviewer: o.status === 'in_review' ? null : 'Admin One', autoRepeat: true, chatStep: 99, setupStep: 99, licenceValidUntil: o.validUntil || addDays(today, 300), lang: 'en', pausedUntil: null, misses: [], createdAt: now - 21 * DAY
      };
      s.kitchens.push(k);
      o.dishes.forEach((d, i) => s.dishes.push({ id: id + '-d' + i, cookId: id, name: d[0], desc: d[1], price: d[2], veg: d[3], capacity: d[4], meals: d[5], photo: d[6] || dishArt(d[7] || '#F7B127', d[8] || ['#6B8E3A'], i), options: d[9] || {}, active: true, createdAt: now - 20 * DAY }));
      if (k.status === 'live') { publish(s, k, today, null, true); publish(s, k, addDays(today, 1), null, true); }
      return k;
    };
    const lunchPrev = { lunch: { day: 'prev', time: '21:00' }, dinner: { day: 'same', time: '17:00' } };
    const lunchSame = { lunch: { day: 'same', time: '10:00' }, dinner: { day: 'same', time: '17:00' } };
    const sp = { spice: true, noOnion: true, noGarlic: true, lessOil: true };

    // Tamil Nadu — Chennai
    K({
      key: 'lakshmi', first: 'Lakshmi', title: 'Lakshmi aunty', kname: "Lakshmi's Kitchen", phone: '9000000101', bg: '#6B8E3A', face: 'img/cook-lakshmi.jpg', years: 12, cuisines: ['Tamil'], veg: 'veg', fssai: '22419014000123',
      addr: { flat: 'Flat 4B, Lotus Apartments', landmark: 'Near Phoenix Mall', area: 'Velachery', city: 'Chennai', lat: 12.9842, lng: 80.2201 }, cutoffs: lunchSame,
      slots: [['lunch', '12:30', '13:30'], ['lunch', '13:30', '14:30'], ['dinner', '19:30', '20:30']],
      dishes: [
        ['Rasam rice with beans poriyal', '1 plate: 1 bowl rice, 1 cup rasam, 1 poriyal, 1 papad', 70, true, 10, ['lunch', 'dinner'], 'img/dish-rasam-rice.jpg', null, null, { ...sp, extras: [{ name: 'Extra papad', price: 5 }] }],
        ['Curd rice with mango pickle', '1 plate: 1 bowl curd rice, pickle, 1 vadam', 60, true, 8, ['lunch'], 'img/dish-curd-rice.jpg', null, null, { lessOil: true }],
        ['Lemon sevai with coconut chutney', '1 plate: sevai, chutney, 1 vada', 65, true, 6, ['dinner'], 'img/dish-lemon-sevai.jpg', null, null, { spice: true }]
      ]
    });
    K({
      key: 'meena', first: 'Meena', title: 'Meena didi', kname: "Meena's Home Kitchen", phone: '9000000102', bg: '#F7B127', face: 'img/cook-meena.jpg', years: 7, cuisines: ['Tamil', 'Maharashtrian'], veg: 'both', fssai: '21519027000456',
      addr: { flat: '12, Gandhi Nagar 2nd Street', landmark: 'Opposite the temple', area: 'Adyar', city: 'Chennai', lat: 13.0049, lng: 80.2551 }, cutoffs: lunchPrev,
      slots: [['lunch', '12:30', '13:30'], ['lunch', '13:30', '14:30'], ['dinner', '19:30', '20:30'], ['dinner', '20:30', '21:30']],
      dishes: [
        ['Sambar sadam with appalam', '1 plate: rice, sambar, beans poriyal, crisp appalam', 75, true, 10, ['lunch', 'dinner'], 'img/dish-sambar-sadam.jpg', null, null, sp],
        ['Chettinad chicken curry with rice', '1 plate: spicy Chettinad gravy, steamed rice, onion', 120, false, 6, ['lunch', 'dinner'], 'img/dish-chettinad-chicken.jpg', null, null, { spice: true, extras: [{ name: 'Extra rice', price: 15 }] }]
      ]
    });

    // Maharashtra — Pune
    K({
      key: 'sunita', first: 'Sunita', title: 'Sunita aunty', kname: "Sunita's Kitchen", phone: '9000000104', bg: '#3B5321', face: 'img/cook-sunita.jpg', years: 18, cuisines: ['Maharashtrian'], veg: 'veg', fssai: '21519041000321',
      addr: { flat: 'B-3, Shanti Niwas', landmark: 'Near Karishma Society', area: 'Kothrud', city: 'Pune', lat: 18.5052, lng: 73.8121 }, cutoffs: lunchSame,
      slots: [['lunch', '12:30', '13:30'], ['lunch', '13:30', '14:30'], ['dinner', '19:30', '20:30']],
      dishes: [
        ['Maharashtrian veg thali', '1 plate: 2 chapati, bhaji, varan, rice, koshimbir', 110, true, 12, ['lunch', 'dinner'], 'img/dish-maharashtrian-thali.jpg', null, null, { ...sp, extras: [{ name: 'Extra chapati', price: 10 }] }],
        ['Pithla bhakri with thecha', '1 plate: warm pithla, 2 jowar bhakri, green thecha', 75, true, 8, ['lunch'], 'img/dish-pithla-bhakri.jpg', null, null, { spice: true, extras: [{ name: 'Extra bhakri', price: 10 }] }],
        ['Masale bhaat with kadhi', '1 plate: masale bhaat, kadhi, papad', 85, true, 8, ['dinner'], 'img/dish-masale-bhaat.jpg', null, null, { spice: true }]
      ]
    });
    K({
      key: 'prashant', first: 'Prashant', title: 'Prashant bhaiya', kname: 'Gharguti Chav', phone: '9000000105', bg: '#B32D43', face: 'img/cook-prashant.jpg', years: 8, cuisines: ['Maharashtrian', 'Kannadiga'], veg: 'both', fssai: '21519052000654',
      addr: { flat: 'Flat 502, Sai Heights', landmark: 'Baner Road', area: 'Baner', city: 'Pune', lat: 18.5615, lng: 73.7849 }, cutoffs: lunchSame,
      slots: [['lunch', '13:00', '14:00'], ['dinner', '20:00', '21:00']],
      dishes: [
        ['Varan bhaat with tup', '1 plate: steamed rice, dal varan, ghee, bhaji, lemon', 80, true, 10, ['lunch', 'dinner'], 'img/dish-varan-bhaat.jpg', null, null, sp],
        ['Kolhapuri chicken rassa with bhakri', '1 plate: fiery Kolhapuri rassa, 2 bhakri, onion, lemon', 125, false, 6, ['lunch', 'dinner'], 'img/dish-kolhapuri-chicken.jpg', null, null, { spice: true, extras: [{ name: 'Extra bhakri', price: 10 }] }]
      ]
    });

    // Karnataka — Bengaluru
    K({
      key: 'kavya', first: 'Kavya', title: 'Kavya didi', kname: "Kavya's Mane Oota", phone: '9000000103', bg: '#D63F55', face: 'img/cook-kavya.jpg', years: 6, cuisines: ['Kannadiga'], veg: 'veg', fssai: '21223014000789',
      addr: { flat: 'No. 18, 12th Main Road', landmark: 'Near ESI Hospital', area: 'Indiranagar', city: 'Bengaluru', lat: 12.9712, lng: 77.6435 }, cutoffs: lunchSame,
      slots: [['lunch', '12:30', '13:30'], ['lunch', '13:30', '14:30'], ['dinner', '19:30', '20:30']],
      dishes: [
        ['Bisi bele bath with boondi', '1 plate: hot bisi bele bath, ghee, crunchy boondi, papad', 75, true, 10, ['lunch', 'dinner'], 'img/dish-bisi-bele-bath.jpg', null, null, { ...sp, extras: [{ name: 'Extra boondi', price: 10 }] }],
        ['Ragi mudde with bassaru', '1 plate: 2 ragi mudde, bassaru, greens palya', 80, true, 8, ['lunch'], 'img/dish-ragi-mudde.jpg', null, null, { spice: true }],
        ['Chitranna with coconut chutney', '1 plate: lemon chitranna, peanut crunch, chutney', 65, true, 8, ['dinner'], 'img/dish-chitranna.jpg', null, null, { lessOil: true }]
      ]
    });
    K({
      key: 'savitha', first: 'Savitha', title: 'Savitha aunty', kname: "Savitha's Kitchen", phone: '9000000108', bg: '#6B8E3A', face: 'img/cook-savitha.jpg', years: 15, cuisines: ['Kannadiga', 'Tamil'], veg: 'both', fssai: '21223029000412',
      addr: { flat: '41, 4th Block, 7th Cross', landmark: 'Near Sony World Signal', area: 'Koramangala', city: 'Bengaluru', lat: 12.9368, lng: 77.6261 }, cutoffs: lunchSame,
      slots: [['lunch', '13:00', '14:00'], ['dinner', '20:00', '21:00']],
      dishes: [
        ['Mysore style veg oota', '1 plate: rice, sambar, rasam, palya, curd, papad', 105, true, 10, ['lunch', 'dinner'], 'img/dish-mysore-oota.jpg', null, null, { ...sp, extras: [{ name: 'Extra papad', price: 5 }] }],
        ['Nati koli saaru with ragi mudde', '1 plate: country chicken saaru, 2 ragi mudde, rice', 130, false, 6, ['lunch', 'dinner'], 'img/dish-nati-koli.jpg', null, null, { spice: true }]
      ]
    });

    // Waiting in Admin Review Queue
    K({
      key: 'kavitha', first: 'Kavitha', title: 'Kavitha didi', kname: "Kavitha's Tiffin", phone: '9000000106', bg: '#6B8E3A', face: 'img/cook-kavitha.jpg', years: 4, cuisines: ['Tamil', 'Kannadiga'], veg: 'veg', fssai: '22419066000111', status: 'in_review', submitted: now - 3 * HOUR,
      addr: { flat: '21, Lakshmi Nagar', landmark: 'Near Porur junction', area: 'Porur', city: 'Chennai', lat: 13.0359, lng: 80.1589 }, cutoffs: lunchPrev, slots: [], dishes: []
    });
    K({
      key: 'ramesh', first: 'Ramesh', title: 'Ramesh uncle', kname: "Ramesh's Tiffin Centre", phone: '9000000107', bg: '#F7B127', face: 'img/cook-ramesh.jpg', years: 9, cuisines: ['Kannadiga'], veg: 'veg', fssai: '21223077001234', status: 'in_review', submitted: now - 26 * HOUR,
      addr: { flat: '14, 27th Main, Sector 1', landmark: 'Near BDA Complex', area: 'HSR Layout', city: 'Bengaluru', lat: 12.9122, lng: 77.6446 }, cutoffs: lunchPrev, slots: [], dishes: []
    });

    // past pilot activity so dashboards have something to show; cleared from Admin > Settings
    const names = ['Arjun', 'Priya', 'Karthik', 'Sneha', 'Rahul', 'Divya', 'Vikram', 'Ananya', 'Rohit'];
    const custs = names.map((n, i) => { const u = { id: 'U-c' + i, phone: '98' + String(40000000 + i * 1371).slice(0, 8), name: n, roles: ['customer'], homeState: ['Tamil Nadu', 'Maharashtra', 'Karnataka'][i % 3], createdAt: now - 6 * DAY, demo: true }; s.users.push(u); return u; });
    const live = s.kitchens.filter(k => k.status === 'live');
    let n = 0;
    for (let back = 5; back >= 1; back--) {
      const dk = addDays(today, -back);
      custs.forEach((c, ci) => {
        if ((ci + back) % 4 === 0) return;
        const targetCity = ci < 3 ? 'Chennai' : ci < 6 ? 'Pune' : 'Bengaluru';
        const cityPool = live.filter(k => k.address.city === targetCity);
        const k = cityPool[(ci + back) % cityPool.length];
        const dish = s.dishes.find(d => d.cookId === k.id && d.meals.includes('lunch')) || s.dishes.find(d => d.cookId === k.id);
        const slot = k.slots.find(x => x.meal === 'lunch') || k.slots[0];
        const paidAt = atTime(addDays(dk, -1), '19:' + pad(10 + rand(40)));
        const o = baseOrder(s, c, k, dk, 'lunch', slot, [{ dishId: dish.id, name: dish.name, qty: 1, price: dish.price, unit: dish.price, choices: [], extras: [], note: '' }]);
        o.demo = true; o.status = 'collected'; o.createdAt = paidAt - 60e3; o.paidAt = paidAt; o.repliedAt = paidAt + (3 + rand(9)) * MIN;
        o.readyAt = atTime(dk, slot.start) - (5 + rand(20)) * MIN; o.collectedAt = atTime(dk, slot.start) + rand(50) * MIN; o.distanceKm = Math.round((0.3 + Math.random() * 3.5) * 10) / 10;
        const r = Math.random();
        o.feedback = n % 5 === 4 ? null : { taste: r < 0.78 ? 'home' : r < 0.94 ? 'good' : 'notyet', amount: Math.random() < 0.85 ? 'right' : 'little', tags: r >= 0.94 ? ['Too spicy'] : [], at: o.collectedAt + HOUR };
        if (o.feedback && o.feedback.amount === 'little' && !o.feedback.tags.length) o.feedback.tags = ['Taste'];
        s.orders.push(o); n++;
        ['menu_viewed', 'plate_added', 'payment_succeeded', 'order_accepted', 'order_collected'].forEach((e, j) => s.events.push({ name: e, userId: c.id, role: 'customer', city: k.address.city, at: paidAt - (5 - j) * MIN, data: { cook: k.id } }));
      });
      for (let i = 0; i < 6; i++) s.events.push({ name: 'menu_viewed', userId: 'U-anon' + back + i, role: 'customer', city: ['Chennai', 'Pune', 'Bengaluru'][i % 3], at: atTime(dk, '18:00') - i * MIN, data: {} });
    }
    s.payouts.push({ id: 'P-1', cookId: 'K-lakshmi', amount: 420, utr: 'UTR4419823301', paidAt: now - 2 * DAY, by: 'Admin One' });
    s.payouts.push({ id: 'P-2', cookId: 'K-sunita', amount: 330, utr: 'UTR4419823389', paidAt: now - 1 * DAY, by: 'Admin One' });
    s.waitlist.push({ phone: '9876500011', city: 'Mumbai', at: now - 2 * DAY });
    return s;
  }

  function publish(s, k, dk, fromDk, silent) {
    const items = {};
    const src = fromDk && s.menus[k.id + '|' + fromDk];
    s.dishes.filter(d => d.cookId === k.id && d.active).forEach(d => {
      const prev = src && src.items[d.id];
      items[d.id] = { on: prev ? prev.on : true, left: d.capacity, cap: d.capacity };
    });
    s.menus[k.id + '|' + dk] = { published: true, at: Date.now(), items };
    return s.menus[k.id + '|' + dk];
  }

  function baseOrder(s, user, k, dk, meal, slot, items) {
    s.seq++;
    return {
      id: 'HM' + s.seq.toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(), code: String(1000 + rand(9000)),
      customerId: user.id, customerName: user.name || 'Customer', cookId: k.id, date: dk, meal, slotId: slot.id, slot: { start: slot.start, end: slot.end },
      items, total: items.reduce((a, i) => a + i.price, 0), status: 'pending_payment', createdAt: Date.now(), refunds: [], issues: [], codeTries: 0, sent: {}, city: k.address.city
    };
  }

  /* ---------- the core ---------- */
  function createCore(opts) {
    const realNow = opts.now || (() => Date.now());
    const P = opts.providers || {};
    let S = null;
    const st = () => { S = opts.load() || null; if (!S || S.v !== 5) { S = seed(realNow(), opts.demo !== false); opts.save(S); } return S; };
    const now = () => realNow() + ((S && S.settings.clockOffset) || 0);
    const emit = (to, evt) => opts.emit && opts.emit(Object.assign({ to }, evt));
    const fail = (status, msg) => { const e = new Error(msg); e.status = status; throw e; };

    const user = id => S.users.find(u => u.id === id);
    const kitchen = id => S.kitchens.find(k => k.id === id);
    const kitchenOfUser = uid => S.kitchens.find(k => k.userId === uid);
    const order = id => S.orders.find(o => o.id === id) || fail(404, 'Order not found');
    const fullAddress = a => [a.flat, a.landmark, a.area, a.city].filter(Boolean).join(', ');
    const store = img => (img && /^data:/.test(img) && P.storeImage) ? P.storeImage(img) : img;

    function audit(by, action, target, why) { S.audit.unshift({ at: now(), by: by ? (by.name || by.phone) : 'system', action, target, why: why || '' }); S.audit.length > 3000 && (S.audit.length = 3000); }
    function track(name, u, data) { S.events.push({ name, userId: u ? u.id : (data && data.anon) || null, role: u ? (u.roles || [])[0] : 'customer', city: (data && data.city) || null, at: now(), data: data || {} }); if (S.events.length > 30000) S.events.splice(0, 5000); }
    function message(u, channel, text) {
      if (!u) return;
      const m = { at: now(), to: u.phone, name: u.name, channel, text, status: 'queued' };
      S.outbox.unshift(m); S.outbox.length > 2000 && (S.outbox.length = 2000);
      const fn = channel === 'WhatsApp' ? P.whatsapp : P.sms;
      if (fn) Promise.resolve(fn(u.phone, text)).then(ok => { m.status = ok ? 'sent' : 'logged'; }).catch(() => { m.status = 'failed'; });
      else m.status = 'logged (no provider)';
    }
    function notify(uid, body, o) {
      o = o || {};
      const n = { id: uid + '-' + Date.now().toString(36) + rand(1e4), userId: uid, at: now(), body, sound: o.sound || null, kind: o.kind || 'info', orderId: o.orderId || null, read: false };
      S.notes.unshift(n); if (S.notes.length > 4000) S.notes.length = 4000;
      emit(uid, { type: 'note', note: n });
      const u = user(uid);
      (o.channels || []).forEach(c => message(u, c, body));
    }

    /* kitchens, slots, menus */
    function cutoffTs(k, dk, meal) { const c = (k.cutoffs || {})[meal] || (meal === 'lunch' ? S.settings.defaultLunchCutoff : S.settings.defaultDinnerCutoff); return atTime(c.day === 'prev' ? addDays(dk, -1) : dk, c.time); }
    function menu(k, dk) { return S.menus[k.id + '|' + dk]; }
    function dishesFor(k, dk, meal) {
      const m = menu(k, dk); if (!m) return [];
      return S.dishes.filter(d => d.cookId === k.id && d.active && d.meals.includes(meal) && m.items[d.id] && m.items[d.id].on)
        .map(d => Object.assign({}, d, { left: m.items[d.id].left }));
    }
    function slotState(k, dk, meal) {
      if (k.status !== 'live' || !k.isOpen || k.pausedUntil) return 'hidden';
      const ds = dishesFor(k, dk, meal); if (!ds.length) return 'hidden';
      const t = now(); if (t >= cutoffTs(k, dk, meal)) return 'closed';
      if (!k.slots.some(x => x.meal === meal && atTime(dk, x.start) > t)) return 'closed';
      return ds.some(d => d.left > 0) ? 'open' : 'soldout';
    }
    function slotKeys() { const t = dateKey(now()), m = addDays(t, 1); return [[t, 'lunch'], [t, 'dinner'], [m, 'lunch'], [m, 'dinner']]; }
    const slotLabel = (dk, meal) => `${dayLabel(dk, now())} ${meal}`;
    function stats(k) {
      const done = S.orders.filter(o => o.cookId === k.id && o.status === 'collected');
      const rated = done.filter(o => o.feedback);
      const home = rated.filter(o => o.feedback.taste === 'home').length;
      return { meals: done.length, rated: rated.length, homePct: rated.length ? Math.round(home * 100 / rated.length) : null };
    }
    function cuisineLabel(k, u) {
      const c = (k.cuisines || [])[0]; if (!c || c === 'Other') return null;
      const mine = u && u.homeState && STATE_CUISINE[u.homeState] && (k.cuisines || []).includes(STATE_CUISINE[u.homeState]);
      return { text: mine ? `Your home food: ${STATE_CUISINE[u.homeState]}` : `${c} home food`, mine: !!mine };
    }
    function pubKitchen(k, loc, dk, meal, u, full) {
      const st = stats(k), ds = dk ? dishesFor(k, dk, meal) : [];
      const out = {
        id: k.id, kitchenName: k.kitchenName, cook: k.title || k.firstName, firstName: k.firstName, face: k.facePhoto || 'img/cook-lakshmi.jpg', years: k.years || null,
        area: k.address.area, city: k.address.city, distanceKm: km(loc, k.address), cuisines: k.cuisines, cuisine: cuisineLabel(k, u), vegOnly: k.vegType === 'veg',
        stats: st, fssai: true, hero: (ds.find(d => d.photo) || S.dishes.find(d => d.cookId === k.id && d.photo) || {}).photo || k.kitchenPhoto || 'img/dish-rasam-rice.jpg',
        paused: !!k.pausedUntil || k.status === 'paused', fav: !!(u && (S.favs[u.id] || []).includes(k.id))
      };
      if (dk) {
        out.state = slotState(k, dk, meal); out.cutoff = cutoffTs(k, dk, meal);
        out.hasVeg = ds.some(d => d.veg); out.hasNonVeg = ds.some(d => !d.veg); out.dishNames = ds.map(d => d.name).slice(0, 3);
        out.minPrice = ds.length ? Math.min(...ds.map(d => d.price)) : null; out.platesLeft = ds.reduce((a, d) => a + Math.max(0, d.left), 0);
      }
      if (full) {
        out.photos = S.dishes.filter(d => d.cookId === k.id && d.active && d.photo).map(d => d.photo).slice(0, 5);
        if (k.kitchenPhoto) out.photos.push(k.kitchenPhoto);
        out.slots = slotKeys().map(([d, m]) => {
          const state = slotState(k, d, m);
          return {
            key: d + '|' + m, date: d, meal: m, label: slotLabel(d, m), state, cutoff: cutoffTs(k, d, m),
            pickups: k.slots.filter(x => x.meal === m && atTime(d, x.start) > now()).map(x => ({ id: x.id, start: x.start, end: x.end, label: fmtSlot(x.start, x.end) })),
            dishes: dishesFor(k, d, m).map(dd => ({ id: dd.id, name: dd.name, desc: dd.desc, price: dd.price, veg: dd.veg, photo: dd.photo || 'img/dish-rasam-rice.jpg', left: dd.left, options: dd.options || {} }))
          };
        }).filter(x => x.state === 'open' || x.state === 'soldout');
      }
      return out;
    }

    /* orders */
    function restoreStock(o) {
      if (!o.stockTaken) return; const m = S.menus[o.cookId + '|' + o.date];
      if (m) o.items.forEach(i => { if (m.items[i.dishId]) m.items[i.dishId].left += i.qty; });
      o.stockTaken = false;
    }
    function refund(o, amount, reason, by) {
      const paid = o.total - o.refunds.reduce((a, r) => a + r.amount, 0);
      amount = Math.min(Math.round(amount), paid); if (amount <= 0) return 0;
      const r = { amount, reason, by: by ? (by.name || by.phone) : 'system', at: now(), ref: 'RF' + rand(1e8) };
      o.refunds.push(r);
      if (P.refund && o.payment && o.payment.paymentId) Promise.resolve(P.refund(o, amount)).then(x => { if (x) r.ref = x; }).catch(() => { r.failed = true; });
      notify(o.customerId, `Your refund of ${rupees(amount)} has been sent to your account.`, { kind: 'refund', orderId: o.id, channels: ['SMS'] });
      return amount;
    }
    function custView(o) {
      const k = kitchen(o.cookId), t = now(), cut = cutoffTs(k, o.date, o.meal);
      const revealed = ['confirmed', 'cooking', 'ready', 'collected', 'missed'].includes(o.status);
      return {
        id: o.id, status: o.status, items: o.items, total: o.total, date: o.date, dayLabel: dayLabel(o.date, t), meal: o.meal, slot: o.slot, slotLabel: fmtSlot(o.slot.start, o.slot.end),
        code: ['ready', 'collected'].includes(o.status) ? o.code : null, createdAt: o.createdAt, paidAt: o.paidAt, arrivedAt: o.arrivedAt || null, feedback: o.feedback || null,
        canCancel: ['waiting', 'confirmed'].includes(o.status) && t < cut, cutoff: cut, refunded: o.refunds.reduce((a, r) => a + r.amount, 0),
        declineReason: o.declineReason === 'Sold out' ? 'Sold out' : null, distanceKm: o.distanceKm,
        kitchen: {
          id: k.id, name: k.kitchenName, cook: k.title || k.firstName, face: k.facePhoto, area: k.address.area, city: k.address.city,
          address: revealed ? [k.address.flat, k.address.landmark, k.address.area].filter(Boolean).join(', ') : null, lat: revealed ? k.address.lat : null, lng: revealed ? k.address.lng : null, phone: revealed ? k.contactPhone : null
        }
      };
    }
    function cookView(o) {
      const c = user(o.customerId);
      return {
        id: o.id, short: o.id.slice(-4), customerName: o.customerName, customerPhone: ['confirmed', 'cooking', 'ready'].includes(o.status) && c ? c.phone : null,
        firstOrder: !S.orders.some(x => x.id !== o.id && x.customerId === o.customerId && x.cookId === o.cookId && PAID_STATES.includes(x.status) && x.createdAt < o.createdAt),
        items: o.items, total: o.total, date: o.date, meal: o.meal, slot: o.slot, slotLabel: fmtSlot(o.slot.start, o.slot.end), status: o.status, acceptBy: o.acceptBy,
        arrivedAt: o.arrivedAt || null, codeTries: o.codeTries, paidAt: o.paidAt, declineReason: o.declineReason || null, cooked: !!o.cooked, feedback: o.feedback || null
      };
    }
    function flag(o, type) { if (!o.issues.some(i => i.type === type)) { o.issues.push({ type, at: now(), resolved: false }); } }
    function slotEndTs(o) { return atTime(o.date, o.slot.end); }

    function goCooking(k, dk, meal) {
      const key = 'cook|' + k.id + '|' + dk + '|' + meal;
      const list = S.orders.filter(o => o.cookId === k.id && o.date === dk && o.meal === meal && o.status === 'confirmed');
      list.forEach(o => { o.status = 'cooking'; o.cookingAt = now(); emit(o.customerId, { type: 'change' }); });
      if (list.length && !S.flags[key]) {
        S.flags[key] = 1;
        const plates = list.reduce((a, o) => a + o.items.reduce((b, i) => b + i.qty, 0), 0);
        notify(k.userId, `Kitchen's closed for ${meal}. ${plates} ${plates === 1 ? 'plate' : 'plates'} to cook. Tap to see your list.`, { sound: 'homie_tap', kind: 'prep', meal, date: dk });
      }
    }

    function tick() {
      const t = now(); let changed = false;
      for (const o of S.orders) {
        const k = kitchen(o.cookId); if (!k) continue;
        if (o.status === 'pending_payment' && t - o.createdAt > 30 * MIN) { o.status = 'abandoned'; changed = true; continue; }
        if (o.status === 'waiting') {
          if (!o.sent.remind && t > o.acceptBy - 5 * MIN) { o.sent.remind = 1; notify(k.userId, `Reply to ${o.customerName}'s order in 5 minutes or it will be cancelled.`, { sound: 'homie_tap', orderId: o.id }); changed = true; }
          if (t - o.paidAt > 10 * MIN) { flag(o, 'Waiting for cook over 10 minutes'); }
          if (t > o.acceptBy) {
            o.status = 'expired'; o.repliedAt = t; restoreStock(o); refund(o, o.total, 'Cook did not reply');
            k.misses = (k.misses || []).concat(t);
            notify(k.userId, `You missed ${o.customerName}'s order. We've refunded them.`, { sound: 'homie_tap', orderId: o.id });
            notify(o.customerId, `${k.title} didn't reply in time. Your money is on its way back. Tap to see other kitchens.`, { sound: 'homie_tap', orderId: o.id, kind: 'status', channels: ['WhatsApp'] });
            track('order_expired', null, { cook: k.id, anon: o.customerId }); changed = true;
          }
        }
        if (o.status === 'confirmed' && t >= cutoffTs(k, o.date, o.meal)) { goCooking(k, o.date, o.meal); changed = true; }
        if (['confirmed', 'cooking'].includes(o.status) && !o.sent.hour && t >= atTime(o.date, o.slot.start) - HOUR && t < atTime(o.date, o.slot.start)) {
          o.sent.hour = 1; notify(o.customerId, `Your plate from ${k.kitchenName} will be ready at ${fmtTime(o.slot.start)}.`, { orderId: o.id }); changed = true;
        }
        if (o.status === 'ready') {
          const end = slotEndTs(o);
          if (!o.sent.ending && t >= end - 15 * MIN && t < end) { o.sent.ending = 1; notify(o.customerId, `Your pickup time ends in 15 minutes. ${k.title} is waiting.`, { sound: 'homie_tap', orderId: o.id }); changed = true; }
          if (t > end + 30 * MIN) { flag(o, 'Ready but not collected 30 minutes after the slot'); changed = true; }
        }
        if (o.status === 'collected' && !o.feedback && !o.sent.fb && t >= o.collectedAt + 45 * MIN) { o.sent.fb = 1; notify(o.customerId, `Tasted like home? Tell ${k.title} in one tap.`, { kind: 'feedback', orderId: o.id }); changed = true; }
      }
      const today = dateKey(t), tom = addDays(today, 1);
      for (const k of S.kitchens) {
        if (k.pausedUntil && k.pausedUntil !== 'indefinite' && t >= atTime(k.pausedUntil, '00:00')) { k.pausedUntil = null; changed = true; }
        if (k.status === 'live' && k.autoRepeat) for (const d of [today, tom]) if (!menu(k, d)) { const prev = Object.keys(S.menus).filter(x => x.startsWith(k.id + '|')).sort().pop(); publish(S, k, d, prev && prev.split('|')[1], true); changed = true; }
      }
      // 6 pm "same plate tomorrow?" nudge
      if (new Date(t).getHours() >= 18) {
        const key = 'nudge|' + today;
        if (!S.flags[key]) {
          S.flags[key] = 1;
          const seen = new Set();
          S.orders.filter(o => !o.demo && (o.date === today || o.date === addDays(today, -1)) && PAID_STATES.includes(o.status)).sort((a, b) => b.createdAt - a.createdAt).forEach(o => {
            if (seen.has(o.customerId)) return; seen.add(o.customerId);
            const k = kitchen(o.cookId); if (!k || slotState(k, tom, 'lunch') !== 'open') return;
            notify(o.customerId, `Same plate tomorrow? ${k.title}'s ${o.items[0].name} is open till ${fmtTime(cutoffTs(k, tom, 'lunch'))}.`, { kind: 'reorder', orderId: o.id });
          });
          changed = true;
        }
      }
      return changed;
    }

    /* ---------- auth ---------- */
    function session(token) { const x = token && S.sessions[token]; if (!x) return null; const u = user(x.userId); return u ? { user: u, role: x.role } : null; }
    function need(ctx, role) {
      if (!ctx.sess) fail(401, "You've been logged out. Please log in again.");
      if (role && ctx.sess.role !== role) fail(403, "This number doesn't have access.");
      return ctx.sess.user;
    }
    const cleanPhone = p => String(p || '').replace(/\D/g, '').slice(-10);

    /* ---------- routes ---------- */
    const R = [];
    const on = (m, p, fn) => R.push({ m, re: new RegExp('^' + p.replace(/:(\w+)/g, '([^/]+)') + '$'), keys: (p.match(/:(\w+)/g) || []).map(x => x.slice(1)), fn });

    on('GET', '/ping', () => ({ ok: true, mode: opts.mode || 'local', now: now(), payments: P.createPayment ? 'razorpay' : 'sim' }));
    on('GET', '/meta', () => ({ now: now(), today: dateKey(now()), states: STATES, cities: S.cities, localities: LOCALITIES, stateCuisine: STATE_CUISINE, templates: S.settings.templates, devOtp: S.settings.devOtp, emailOtp: !!P.email, payments: P.createPayment ? 'razorpay' : 'sim', rzpKey: P.rzpKey || null }));

    const cleanEmail = v => String(v || '').trim().toLowerCase();
    const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    const isAdminEmailAllowed = em => {
      const list = Array.isArray(P.adminEmails) ? P.adminEmails : [];
      const localList = Array.isArray(S.settings.emailAllowlist) ? S.settings.emailAllowlist : [];
      return list.includes(em) || localList.includes(em);
    };
    const otpEmailHtml = code => `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:440px;margin:0 auto;padding:28px 24px;background:#FDF9E7;border-radius:16px;color:#243B1B">
      <h2 style="margin:0 0 8px;font-size:22px;color:#243B1B">Your Homie verification code</h2>
      <p style="margin:0 0 20px;font-size:15px;color:#4E5746">Enter this 6-digit code to sign in to Homie:</p>
      <div style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;padding:16px 20px;background:#FFFFFF;border:2px solid #E5DEC6;border-radius:12px;color:#1C3820">${code}</div>
      <p style="margin:18px 0 0;font-size:13px;color:#6E7565">This code expires in 5 minutes. Do not share it with anyone.</p>
    </div>`;

    on('POST', '/auth/otp', (c, b) => {
      const isEmail = !!(b.email && String(b.email).trim());
      if (isEmail) {
        const email = cleanEmail(b.email);
        if (!validEmail(email)) fail(400, 'Enter a valid email address.');
        if (b.role === 'admin' && !isAdminEmailAllowed(email)) fail(403, "This email doesn't have admin access.");
        const key = 'e:' + email;
        const o = S.otps[key];
        if (o && o.lockedUntil && o.lockedUntil > now()) fail(429, 'Too many tries. Please wait 10 minutes and try again.');
        const showDev = !P.email && S.settings.devOtp;
        if (o && o.sentAt && now() - o.sentAt < 25e3 && !b.resend) return { sent: true, channel: 'email', devCode: showDev ? o.code : undefined, resendIn: 30 };
        const code = String(100000 + rand(900000));
        S.otps[key] = { code, sentAt: now(), expires: now() + 5 * MIN, tries: 0, sends: ((o && o.sends) || 0) + 1 };
        const text = `${code} is your Homie code. It expires in 5 minutes. Do not share it.`;
        if (P.email) Promise.resolve(P.email(email, `${code} is your Homie code`, text, otpEmailHtml(code))).catch(() => { });
        S.outbox.unshift({ at: now(), to: email, channel: 'Email', text: 'OTP sent (code hidden)', status: P.email ? 'sent' : 'logged (no provider)' });
        return { sent: true, channel: 'email', devCode: showDev ? code : undefined, resendIn: 30 };
      }
      const phone = cleanPhone(b.phone); if (phone.length !== 10) fail(400, 'Enter a 10-digit mobile number.');
      if (b.role === 'admin' && !S.settings.allowlist.includes(phone)) fail(403, "This number doesn't have access.");
      const o = S.otps[phone];
      if (o && o.lockedUntil && o.lockedUntil > now()) fail(429, 'Too many tries. Please wait 10 minutes and try again.');
      if (o && o.sentAt && now() - o.sentAt < 25e3 && !b.resend) return { sent: true, channel: 'phone', devCode: S.settings.devOtp ? o.code : undefined, resendIn: 30 };
      const code = String(100000 + rand(900000));
      S.otps[phone] = { code, sentAt: now(), expires: now() + 5 * MIN, tries: 0, sends: ((o && o.sends) || 0) + 1 };
      const text = `${code} is your Homie code. It expires in 5 minutes. Do not share it.`;
      if (P.sms) Promise.resolve(P.sms(phone, text)).catch(() => { });
      S.outbox.unshift({ at: now(), to: phone, channel: 'SMS', text: 'OTP sent (code hidden)', status: P.sms ? 'sent' : 'logged (no provider)' });
      return { sent: true, channel: 'phone', devCode: S.settings.devOtp ? code : undefined, resendIn: 30 };
    });
    on('POST', '/auth/verify', (c, b) => {
      const isEmail = !!(b.email && String(b.email).trim());
      const email = isEmail ? cleanEmail(b.email) : '';
      const phone = isEmail ? '' : cleanPhone(b.phone);
      const key = isEmail ? ('e:' + email) : phone;
      const o = S.otps[key];
      if (!o) fail(400, "That code didn't match. Try again.");
      if (o.lockedUntil && o.lockedUntil > now()) fail(429, 'Too many tries. Please wait 10 minutes and try again.');
      if (now() > o.expires) {
        const code = String(100000 + rand(900000)); Object.assign(o, { code, sentAt: now(), expires: now() + 5 * MIN, tries: 0 });
        if (isEmail && P.email) Promise.resolve(P.email(email, `${code} is your Homie code`, `${code} is your Homie code.`, otpEmailHtml(code))).catch(() => { });
        else if (!isEmail && P.sms) Promise.resolve(P.sms(phone, `${code} is your Homie code.`)).catch(() => { });
        const showDev = isEmail ? (!P.email && S.settings.devOtp) : S.settings.devOtp;
        const e = new Error("That code has expired. We've sent you a new one."); e.status = 400; e.data = { devCode: showDev ? code : undefined }; throw e;
      }
      if (String(b.code) !== o.code) { o.tries++; if (o.tries >= 5) { o.lockedUntil = now() + 10 * MIN; fail(429, 'Too many tries. Please wait 10 minutes and try again.'); } fail(400, "That code didn't match. Try again."); }
      delete S.otps[key];
      const role = ['customer', 'cook', 'admin'].includes(b.role) ? b.role : 'customer';
      if (role === 'admin') {
        if (isEmail && !isAdminEmailAllowed(email)) fail(403, "This email doesn't have admin access.");
        if (!isEmail && !S.settings.allowlist.includes(phone)) fail(403, "This number doesn't have access.");
      }
      let u = isEmail
        ? S.users.find(x => x.email === email && !x.deleted)
        : S.users.find(x => x.phone === phone && !x.deleted);
      let isNew = false;
      if (!u) { u = { id: uid('U-'), phone: phone || '', email: email || '', name: '', roles: [], createdAt: now() }; S.users.push(u); isNew = true; }
      if (!u.roles.includes(role)) u.roles.push(role);
      if (role === 'customer' && b.homeState && !u.homeState) u.homeState = b.homeState;
      const token = uid('t') + uid('') + uid('');
      S.sessions[token] = { userId: u.id, role, at: now() };
      if (role === 'customer') track('otp_verified', u);
      if (role === 'admin') audit(u, 'Logged in', 'admin');
      return { token, user: meView(u, role), isNew: isNew || !u.name };
    });
    on('POST', '/auth/logout', c => { if (c.token) delete S.sessions[c.token]; return { ok: true }; });
    const meView = (u, role) => ({ id: u.id, phone: u.phone || '', email: u.email || '', name: u.name, homeState: u.homeState || null, prefs: u.prefs || {}, role, lang: u.lang || 'en' });
    on('GET', '/me', c => meView(need(c), c.sess.role));
    on('PATCH', '/me', (c, b) => {
      const u = need(c);
      if (b.name != null) u.name = String(b.name).trim().slice(0, 40);
      if (b.phone != null) {
        const ph = cleanPhone(b.phone);
        if (ph.length !== 10) fail(400, 'Enter a 10-digit mobile number.');
        u.phone = ph;
      }
      if (b.homeState !== undefined) { u.homeState = b.homeState; if (b.homeState) track('home_state_chosen', u, { state: b.homeState }); }
      if (b.prefs) u.prefs = Object.assign(u.prefs || {}, b.prefs);
      if (b.lang) u.lang = b.lang;
      return meView(u, c.sess.role);
    });
    on('DELETE', '/me', c => {
      const u = need(c);
      S.orders.filter(o => o.customerId === u.id && OPEN_STATES.includes(o.status)).length && fail(400, 'You have an open order. Cancel it or collect it first.');
      Object.keys(S.sessions).forEach(t => S.sessions[t].userId === u.id && delete S.sessions[t]);
      u.deleted = true; u.name = 'Deleted user'; u.phone = 'deleted-' + u.id; delete S.favs[u.id];
      return { ok: true };
    });

    /* ---------- discovery (no login) ---------- */
    on('GET', '/localities', (c, b, q) => {
      const s = (q.q || '').toLowerCase().trim(); if (!s) return [];
      return LOCALITIES.filter(l => (l.area + ' ' + l.city).toLowerCase().includes(s)).slice(0, 8);
    });
    on('POST', '/locate', (c, b) => {
      const p = { lat: +b.lat, lng: +b.lng }; const city = cityFor(p);
      return { city, area: nearestArea(p) || city || 'your area', live: !!(city && (S.cities.find(x => x.name === city) || {}).live) };
    });
    on('GET', '/kitchens', (c, b, q) => {
      const u = c.sess && c.sess.user, loc = { lat: +q.lat, lng: +q.lng }, city = q.city || cityFor(loc);
      const cityRow = S.cities.find(x => x.name === city);
      const inCity = S.kitchens.filter(k => k.address.city === city && k.status === 'live');
      if (!city || !cityRow || !cityRow.live || !inCity.length) return { city, live: false, slots: [], kitchens: [] };
      const slots = slotKeys().map(([d, m]) => ({ key: d + '|' + m, date: d, meal: m, label: slotLabel(d, m), open: inCity.some(k => slotState(k, d, m) === 'open') }));
      let sel = slots.find(x => x.key === q.slot && x.open) || slots.find(x => x.open) || null;
      const kitchens = sel ? inCity.map(k => pubKitchen(k, loc, sel.date, sel.meal, u)).filter(k => k.state === 'open' || k.state === 'soldout')
        .sort((a, b) => (a.state === 'soldout') - (b.state === 'soldout') || (a.distanceKm ?? 999) - (b.distanceKm ?? 999)) : [];
      const next = slots.find(x => x.open);
      const hr = new Date(now()).getHours();
      const todayKey = dateKey(now());
      const todayLunchOpen = slots.some(x => x.date === todayKey && x.meal === 'lunch' && x.open);
      const todayDinnerOpen = slots.some(x => x.date === todayKey && x.meal === 'dinner' && x.open);
      let mealHint = null;
      if (hr >= 5 && hr < 15 && !todayLunchOpen && sel && sel.meal === 'dinner') mealHint = "Today's lunch orders closed · showing dinner";
      else if (hr >= 15 && hr < 22 && !todayDinnerOpen && sel && sel.date !== todayKey) mealHint = "Tonight's dinner orders closed · showing tomorrow's lunch";
      return { city, live: true, slots: slots.filter(x => x.open), selected: sel && sel.key, mealHint, next: next ? next.label : null, kitchens, homeCuisine: u && u.homeState ? STATE_CUISINE[u.homeState] || null : (q.home ? STATE_CUISINE[q.home] || null : null) };
    });
    on('GET', '/kitchens/:id', (c, b, q, p) => {
      const k = kitchen(p.id); if (!k || !['live', 'paused'].includes(k.status)) fail(404, 'We couldn\'t load this. Try again.');
      return pubKitchen(k, { lat: +q.lat, lng: +q.lng }, null, null, c.sess && c.sess.user, true);
    });
    on('POST', '/waitlist', (c, b) => {
      const phone = cleanPhone(b.phone || (c.sess && c.sess.user.phone)); if (phone.length !== 10) fail(400, 'Enter a 10-digit mobile number.');
      if (!S.waitlist.some(w => w.phone === phone && w.city === b.city)) S.waitlist.push({ phone, city: b.city || 'Unknown', at: now(), lat: b.lat, lng: b.lng });
      return { ok: true };
    });
    on('POST', '/events', (c, b) => {
      const allowed = ['app_opened', 'location_set', 'home_list_viewed', 'cook_card_tapped', 'menu_viewed', 'plate_added', 'checkout_started', 'reorder_tapped', 'code_shared', 'menu_shared', 'favourite_added'];
      if (allowed.includes(b.name)) track(b.name, c.sess && c.sess.user, Object.assign({}, b.data, { anon: b.anon }));
      return { ok: true };
    });

    /* ---------- customer ---------- */
    on('POST', '/orders', async (c, b) => {
      const u = need(c, 'customer'), k = kitchen(b.cookId) || fail(404, 'Kitchen not found');
      const { date: dk, meal } = b;
      const state = slotState(k, dk, meal);
      if (state === 'closed') fail(409, `The kitchen has just closed for ${slotLabel(dk, meal).toLowerCase()}. Try tomorrow, or another kitchen.`);
      if (state !== 'open') fail(409, 'Sorry, the last plate just went. Try another kitchen.');
      const slot = k.slots.find(x => x.id === b.slotId && x.meal === meal) || fail(400, 'Choose a pickup time.');
      if (atTime(dk, slot.start) <= now()) fail(400, 'Choose a later pickup time.');
      const avail = dishesFor(k, dk, meal);
      const qtyByDish = {};
      const items = (b.items || []).map(i => {
        const d = avail.find(x => x.id === i.dishId) || fail(409, 'Sorry, the last plate just went. Try another kitchen.');
        const qty = Math.max(1, Math.min(3, i.qty | 0));
        qtyByDish[d.id] = (qtyByDish[d.id] || 0) + qty;
        if (qtyByDish[d.id] > 3) fail(400, 'You can take up to 3 plates of a dish.');
        if (d.left < qtyByDish[d.id]) fail(409, 'Sorry, the last plate just went. Try another kitchen.');
        const ex = (i.extras || []).map(e => { const de = ((d.options || {}).extras || []).find(x => x.name === e.name); return de ? { name: de.name, price: de.price, qty: Math.min(5, Math.max(1, e.qty | 0)) } : null; }).filter(Boolean);
        const unit = d.price + ex.reduce((a, e) => a + e.price * e.qty, 0);
        return { dishId: d.id, name: d.name, veg: d.veg, qty, unit, price: unit * qty, choices: (i.choices || []).slice(0, 6).map(String), extras: ex, note: String(i.note || '').slice(0, 80) };
      });
      if (!items.length) fail(400, 'Add a plate first.');
      const o = baseOrder(S, u, k, dk, meal, slot, items);
      o.distanceKm = km({ lat: +b.lat, lng: +b.lng }, k.address);
      o.payment = { mode: P.createPayment ? 'razorpay' : 'sim' };
      if (P.createPayment) { const x = await P.createPayment(o); o.payment.rzpOrderId = x.id; }
      S.orders.push(o);
      track('checkout_started', u, { cook: k.id, total: o.total, city: k.address.city });
      return { order: custView(o), payment: Object.assign({ key: P.rzpKey || null, amount: o.total * 100 }, o.payment), phone: u.phone, name: u.name };
    });
    on('POST', '/orders/:id/pay', async (c, b, q, p) => {
      const u = need(c, 'customer'), o = order(p.id); if (o.customerId !== u.id) fail(403, 'Not your order');
      if (o.status !== 'pending_payment' && o.status !== 'abandoned') return custView(o);
      let ok = false;
      if (o.payment.mode === 'razorpay') { ok = await P.verifyPayment(o, b); if (ok) o.payment.paymentId = b.razorpay_payment_id; }
      else ok = b.result === 'success';
      if (!ok) { track('payment_failed', u, { amount: o.total, method: b.app || 'upi' }); fail(402, "That payment didn't go through. If any money was taken, it will come back to you."); }
      const k = kitchen(o.cookId), m = menu(k, o.date);
      o.paidAt = now(); o.payment.ref = o.payment.paymentId || ('UPI' + rand(1e10)); o.payment.app = b.app || 'UPI';
      track('payment_succeeded', u, { amount: o.total, method: b.app || 'upi', cook: k.id, city: k.address.city });
      const needByDish = {};
      o.items.forEach(i => { needByDish[i.dishId] = (needByDish[i.dishId] || 0) + i.qty; });
      const short = Object.entries(needByDish).some(([dishId, qty]) => !m || !m.items[dishId] || m.items[dishId].left < qty);
      if (short) { o.status = 'declined'; o.declineReason = 'Sold out'; o.repliedAt = now(); refund(o, o.total, 'Sold out before payment completed'); return custView(o); }
      o.items.forEach(i => { m.items[i.dishId].left -= i.qty; }); o.stockTaken = true;
      o.status = 'waiting'; o.acceptBy = now() + S.settings.acceptWindowMin * MIN;
      const qty = o.items.reduce((a, i) => a + i.qty, 0);
      notify(k.userId, `New plate order! ${o.customerName} wants ${qty} × ${o.items[0].name}${o.items.length > 1 ? ' and more' : ''}. Reply within ${S.settings.acceptWindowMin} minutes.`, { sound: 'homie_order_loud', kind: 'new_order', orderId: o.id });
      notify(u.id, `Payment done. Waiting for ${k.title} to say yes.`, { orderId: o.id, kind: 'status' });
      return custView(o);
    });
    on('GET', '/orders', c => {
      const u = need(c, 'customer');
      const mine = S.orders.filter(o => o.customerId === u.id && o.status !== 'pending_payment' && o.status !== 'abandoned').sort((a, b) => b.createdAt - a.createdAt).map(custView);
      return { active: mine.filter(o => OPEN_STATES.includes(o.status)), past: mine.filter(o => !OPEN_STATES.includes(o.status)), feedbackDue: mine.filter(o => o.status === 'collected' && !o.feedback && now() - (S.orders.find(x => x.id === o.id).collectedAt) < 3 * DAY) };
    });
    on('GET', '/orders/:id', (c, b, q, p) => { const u = need(c, 'customer'), o = order(p.id); if (o.customerId !== u.id) fail(403, 'Not your order'); return custView(o); });
    on('POST', '/orders/:id/cancel', (c, b, q, p) => {
      const u = need(c, 'customer'), o = order(p.id); if (o.customerId !== u.id) fail(403, 'Not your order');
      const k = kitchen(o.cookId);
      if (!['waiting', 'confirmed'].includes(o.status) || now() >= cutoffTs(k, o.date, o.meal)) fail(409, 'Cancelling is closed now. The kitchen is cooking for you.');
      o.status = 'cancelled'; o.cancelledAt = now(); restoreStock(o); refund(o, o.total, 'Customer request');
      notify(k.userId, `${o.customerName} cancelled their ${o.items[0].name}. The plate is back on your menu.`, { sound: 'homie_tap', orderId: o.id });
      return custView(o);
    });
    on('POST', '/orders/:id/here', (c, b, q, p) => {
      const u = need(c, 'customer'), o = order(p.id); if (o.customerId !== u.id) fail(403, 'Not your order');
      if (o.status !== 'ready') fail(409, 'Your plate is not ready yet.');
      if (!o.arrivedAt) { o.arrivedAt = now(); notify(kitchen(o.cookId).userId, `${o.customerName} is here for pickup.`, { sound: 'homie_tap', orderId: o.id, kind: 'here' }); track('customer_arrived', u, {}); }
      return custView(o);
    });
    on('POST', '/orders/:id/feedback', (c, b, q, p) => {
      const u = need(c, 'customer'), o = order(p.id); if (o.customerId !== u.id) fail(403, 'Not your order');
      if (o.status !== 'collected') fail(409, 'You can rate a plate after you collect it.');
      o.feedback = { taste: ['home', 'good', 'notyet'].includes(b.taste) ? b.taste : null, amount: ['little', 'right', 'much'].includes(b.amount) ? b.amount : null, tags: (b.tags || []).slice(0, 6), at: now() };
      if (o.feedback.taste === 'notyet' || o.feedback.tags.length) flag(o, 'Complaint: ' + (o.feedback.tags.join(', ') || 'Not yet like home'));
      track('feedback_submitted', u, { taste: o.feedback.taste, amount: o.feedback.amount, tags: o.feedback.tags, cook: o.cookId });
      return custView(o);
    });
    on('POST', '/orders/:id/reorder', (c, b, q, p) => {
      const u = need(c, 'customer'), o = order(p.id); if (o.customerId !== u.id) fail(403, 'Not your order');
      const k = kitchen(o.cookId);
      track('reorder_tapped', u, { source: b.source || 'orders tab', cook: k.id });
      const open = slotKeys().find(([d, m]) => slotState(k, d, m) === 'open' && dishesFor(k, d, m).some(x => o.items.some(i => i.dishId === x.id && x.left >= i.qty)));
      if (!open) {
        const t = now(); let when = null;
        for (let i = 1; i < 8 && !when; i++) { const d = addDays(dateKey(t), i); for (const m of ['lunch', 'dinner']) if (S.dishes.some(x => x.cookId === k.id && x.active && x.meals.includes(m))) { when = slotLabel(d, m); break; } }
        fail(409, `${k.kitchenName} isn't taking orders right now. Here's when it opens: ${k.pausedUntil ? 'after a short break' : (when || 'soon')}.`);
      }
      const [d, m] = open; const ds = dishesFor(k, d, m);
      return { cookId: k.id, date: d, meal: m, items: o.items.filter(i => ds.some(x => x.id === i.dishId)).map(i => ({ dishId: i.dishId, qty: i.qty, choices: i.choices, extras: i.extras, note: i.note })) };
    });
    on('GET', '/favs', (c, b, q) => {
      const u = need(c, 'customer'); const loc = { lat: +q.lat, lng: +q.lng }; const [d, m] = slotKeys()[2];
      return (S.favs[u.id] || []).map(id => kitchen(id)).filter(Boolean).map(k => {
        const open = slotKeys().find(([dd, mm]) => slotState(k, dd, mm) === 'open');
        return Object.assign(pubKitchen(k, loc, open ? open[0] : d, open ? open[1] : m, u), { statusLine: open ? `Open for ${dayLabel(open[0], now()) === 'Today' ? "today's" : dayLabel(open[0], now()) === 'Tomorrow' ? "tomorrow's" : dayLabel(open[0], now()) + "'s"} ${open[1]}` : 'Not taking orders yet', openNow: !!open });
      });
    });
    on('POST', '/favs/:id', (c, b, q, p) => { const u = need(c, 'customer'); S.favs[u.id] = S.favs[u.id] || []; if (!S.favs[u.id].includes(p.id)) { S.favs[u.id].push(p.id); track('favourite_added', u, { cook: p.id }); } return { ok: true }; });
    on('DELETE', '/favs/:id', (c, b, q, p) => { const u = need(c, 'customer'); S.favs[u.id] = (S.favs[u.id] || []).filter(x => x !== p.id); return { ok: true }; });
    on('GET', '/notes', c => { const u = need(c); return S.notes.filter(n => n.userId === u.id).slice(0, 50); });
    on('POST', '/notes/read', c => { const u = need(c); S.notes.forEach(n => { if (n.userId === u.id) n.read = true; }); return { ok: true }; });

    /* ---------- cook ---------- */
    const myKitchen = c => {
      const u = need(c, 'cook'); let k = kitchenOfUser(u.id);
      if (!k) { k = { id: uid('K-'), userId: u.id, firstName: u.name || '', title: '', kitchenName: '', address: { flat: '', landmark: '', area: '', city: '', lat: null, lng: null }, cuisines: [], vegType: '', fssaiNumber: '', fssaiPhoto: null, facePhoto: null, kitchenPhoto: null, years: null, status: 'draft', isOpen: false, cutoffs: { lunch: clone(S.settings.defaultLunchCutoff), dinner: clone(S.settings.defaultDinnerCutoff) }, slots: [], upi: '', contactPhone: u.phone, chatStep: 0, setupStep: 0, autoRepeat: true, misses: [], createdAt: now(), lang: u.lang || 'en' }; S.kitchens.push(k); }
      return [u, k];
    };
    const cookSelf = (k) => Object.assign(clone(k), { dishes: S.dishes.filter(d => d.cookId === k.id && d.active), stats: stats(k), phone: user(k.userId).phone, rejectText: k.rejectReason ? (S.settings.templates[k.rejectReason] || k.rejectReason).replace('{note}', k.rejectNote || '') : null, liveReady: liveCheck(k) });
    function liveCheck(k) {
      const ds = S.dishes.filter(d => d.cookId === k.id && d.active);
      const meals = [...new Set(ds.flatMap(d => d.meals))];
      if (!ds.some(d => d.price > 0 && d.capacity > 0)) return 'your first plate';
      if (!k.slots.length || !meals.every(m => k.slots.some(s => s.meal === m))) return 'pickup times';
      if (!meals.every(m => k.cutoffs && k.cutoffs[m])) return 'kitchen timings';
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(k.upi || '')) return 'your UPI ID';
      return null;
    }
    on('GET', '/cook/me', c => { const [, k] = myKitchen(c); return cookSelf(k); });
    on('PATCH', '/cook/me', (c, b) => {
      const [u, k] = myKitchen(c);
      const f = ['firstName', 'title', 'kitchenName', 'cuisines', 'vegType', 'fssaiNumber', 'years', 'upi', 'contactPhone', 'chatStep', 'setupStep', 'autoRepeat', 'lang', 'cutoffs'];
      f.forEach(x => { if (b[x] !== undefined) k[x] = b[x]; });
      if (b.fssaiNumber !== undefined && !/^\d{14}$/.test(String(b.fssaiNumber))) fail(400, 'The number should have 14 digits.');
      if (b.upi !== undefined && b.upi && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(b.upi)) fail(400, "That UPI ID doesn't look right. Please check it.");
      if (b.address) { k.address = Object.assign(k.address, b.address); if (k.address.lat != null && !b.address.city) k.address.city = cityFor(k.address) || k.address.city; }
      ['fssaiPhoto', 'facePhoto', 'kitchenPhoto'].forEach(x => { if (b[x] !== undefined) k[x] = store(b[x]); });
      if (b.slots) k.slots = b.slots.filter(x => x.start && x.end && x.start < x.end).map((x, i) => ({ id: x.id || k.id + '-s' + Date.now().toString(36) + i, meal: x.meal, start: x.start, end: x.end }));
      if (b.reopen && k.status === 'rejected') k.status = 'draft';
      if (b.firstName) u.name = b.firstName;
      if (b.lang) u.lang = b.lang;
      return cookSelf(k);
    });
    on('POST', '/cook/submit', c => {
      const [u, k] = myKitchen(c);
      if (!k.kitchenName || !k.address.area || !k.fssaiPhoto || !/^\d{14}$/.test(k.fssaiNumber || '')) fail(400, 'Please finish every question first.');
      k.status = 'in_review'; k.submittedAt = now(); k.rejectReason = null; k.rejectNote = null;
      track('cook_application_submitted', u, { city: k.address.city });
      return cookSelf(k);
    });
    on('POST', '/cook/dishes', (c, b) => {
      const [, k] = myKitchen(c);
      if (!b.name || !(b.price > 0)) fail(400, 'Add a name and a price.');
      const d = { id: uid('D-'), cookId: k.id, name: String(b.name).slice(0, 60), desc: String(b.desc || '').slice(0, 80), price: Math.round(b.price), veg: b.veg !== false, capacity: Math.max(1, Math.min(200, b.capacity | 0 || 10)), meals: (b.meals && b.meals.length ? b.meals : ['lunch']), photo: store(b.photo || null), options: b.options || {}, active: true, createdAt: now() };
      S.dishes.push(d);
      for (const dk of [dateKey(now()), addDays(dateKey(now()), 1)]) { const m = menu(k, dk); if (m) m.items[d.id] = { on: true, left: d.capacity, cap: d.capacity }; }
      return d;
    });
    on('PATCH', '/cook/dishes/:id', (c, b, q, p) => {
      const [, k] = myKitchen(c); const d = S.dishes.find(x => x.id === p.id && x.cookId === k.id) || fail(404, 'Plate not found');
      ['name', 'desc', 'price', 'veg', 'capacity', 'meals', 'options'].forEach(x => { if (b[x] !== undefined) d[x] = b[x]; });
      if (b.photo !== undefined) d.photo = store(b.photo);
      return d;
    });
    on('DELETE', '/cook/dishes/:id', (c, b, q, p) => { const [, k] = myKitchen(c); const d = S.dishes.find(x => x.id === p.id && x.cookId === k.id) || fail(404, 'Plate not found'); d.active = false; return { ok: true }; });
    on('POST', '/cook/golive', c => {
      const [u, k] = myKitchen(c);
      if (!['approved', 'live', 'paused'].includes(k.status)) fail(403, 'Your kitchen is not approved yet.');
      const miss = liveCheck(k); if (miss) fail(400, `Finish ${miss} first`);
      const first = k.status === 'approved';
      k.status = 'live'; k.isOpen = true; k.pausedUntil = null; k.setupStep = 99;
      const t = dateKey(now());
      [t, addDays(t, 1)].forEach(d => { if (!menu(k, d)) publish(S, k, d, null, true); });
      track('kitchen_toggled', u, { open: true });
      if (first) {
        S.waitlist.filter(w => w.city === k.address.city && !w.notified).forEach(w => {
          w.notified = now(); const wu = S.users.find(x => x.phone === w.phone);
          const text = "A home kitchen has opened near you. Come and see what's cooking.";
          if (wu) notify(wu.id, text, { sound: 'homie_tap', channels: ['WhatsApp'] }); else S.outbox.unshift({ at: now(), to: w.phone, channel: 'WhatsApp', text, status: P.whatsapp ? 'sent' : 'logged (no provider)' }), P.whatsapp && P.whatsapp(w.phone, text);
        });
      }
      return cookSelf(k);
    });
    on('POST', '/cook/toggle', (c, b) => {
      const [u, k] = myKitchen(c);
      if (k.status !== 'live') fail(403, 'Your kitchen is not live.');
      k.isOpen = !!b.open; if (b.open) k.pausedUntil = null;
      track('kitchen_toggled', u, { open: k.isOpen });
      return cookSelf(k);
    });
    on('POST', '/cook/pause', (c, b) => {
      const [u, k] = myKitchen(c);
      k.pausedUntil = b.until || (b.pause === false ? null : 'indefinite'); if (b.pause === false) k.pausedUntil = null;
      return cookSelf(k);
    });
    on('GET', '/cook/orders', (c, b, q) => {
      const [, k] = myKitchen(c); const dk = q.date || dateKey(now());
      const list = S.orders.filter(o => o.cookId === k.id && o.date === dk && PAID_STATES.concat(['declined', 'expired', 'cancelled']).includes(o.status)).sort((a, b) => a.paidAt - b.paidAt).map(cookView);
      const plates = list.filter(o => !['declined', 'expired', 'cancelled'].includes(o.status)).reduce((a, o) => a + o.items.reduce((b, i) => b + i.qty, 0), 0);
      const pendingAll = S.orders.filter(o => o.cookId === k.id && o.status === 'waiting').map(cookView);
      return {
        date: dk, label: dayLabel(dk, now()), orders: list, plates, needReply: pendingAll, now: now(),
        cutoffs: { lunch: cutoffTs(k, dk, 'lunch'), dinner: cutoffTs(k, dk, 'dinner') }
      };
    });
    const cookOrder = (c, id) => { const [u, k] = myKitchen(c); const o = order(id); if (o.cookId !== k.id) fail(403, 'Not your order'); return [u, k, o]; };
    on('POST', '/cook/orders/:id/accept', (c, b, q, p) => {
      const [u, k, o] = cookOrder(c, p.id);
      if (o.status !== 'waiting') fail(409, o.status === 'expired' ? `You missed ${o.customerName}'s order. We've refunded them.` : 'This order was already handled.');
      o.status = 'confirmed'; o.repliedAt = now();
      notify(o.customerId, `${k.title} has your plate! Pick up ${dayLabel(o.date, now()).toLowerCase()}, ${fmtSlot(o.slot.start, o.slot.end)}. Tap for the address.`, { sound: 'homie_tap', orderId: o.id, kind: 'status', channels: ['WhatsApp'] });
      track('order_accepted', u, { cook: k.id, seconds: Math.round((now() - o.paidAt) / 1000) });
      if (now() >= cutoffTs(k, o.date, o.meal)) goCooking(k, o.date, o.meal);
      return cookView(o);
    });
    on('POST', '/cook/orders/:id/decline', (c, b, q, p) => {
      const [u, k, o] = cookOrder(c, p.id);
      if (o.status !== 'waiting') fail(409, 'This order was already handled.');
      o.status = 'declined'; o.declineReason = b.reason || 'Other'; o.repliedAt = now(); restoreStock(o); refund(o, o.total, 'Cook cancelled');
      if (o.declineReason === 'Sold out') { const m = menu(k, o.date); o.items.forEach(i => { if (m && m.items[i.dishId]) m.items[i.dishId].left = 0; }); }
      if (o.declineReason === 'Kitchen closed') k.isOpen = false;
      notify(o.customerId, `${k.title} couldn't make this one. Your money is on its way back. Tap to see other kitchens.`, { sound: 'homie_tap', orderId: o.id, kind: 'status', channels: ['WhatsApp'] });
      track('order_declined', u, { cook: k.id, seconds: Math.round((now() - o.paidAt) / 1000), reason: o.declineReason });
      return cookView(o);
    });
    on('POST', '/cook/orders/:id/cooked', (c, b, q, p) => { const [, , o] = cookOrder(c, p.id); o.cooked = !!b.cooked; return cookView(o); });
    on('POST', '/cook/orders/:id/ready', (c, b, q, p) => {
      const [u, k, o] = cookOrder(c, p.id);
      if (o.status === 'confirmed' && now() >= cutoffTs(k, o.date, o.meal)) goCooking(k, o.date, o.meal);
      if (o.status === 'confirmed') fail(409, `Orders close at ${fmtTime(cutoffTs(k, o.date, o.meal))}. Cook after that, so every plate is fresh.`);
      if (o.status !== 'cooking') fail(409, 'This order was already handled.');
      o.status = 'ready'; o.readyAt = now();
      notify(o.customerId, `Your plate is hot and waiting! Your pickup code is ${o.code}.`, { sound: 'homie_ready', orderId: o.id, kind: 'status', channels: ['WhatsApp'] });
      track('order_ready', u, { cook: k.id });
      return cookView(o);
    });
    on('POST', '/cook/orders/:id/handover', (c, b, q, p) => {
      const [u, k, o] = cookOrder(c, p.id);
      if (o.status !== 'ready') fail(409, 'This plate is not marked ready.');
      if (String(b.code) !== o.code) { o.codeTries++; if (o.codeTries >= 3) flag(o, 'Wrong pickup code 3 times'); const e = new Error(`That code doesn't match. Ask ${o.customerName} to show it again.`); e.status = 400; e.data = { tries: o.codeTries }; throw e; }
      o.status = 'collected'; o.collectedAt = now();
      emit(o.customerId, { type: 'collected', orderId: o.id });
      track('order_collected', user(o.customerId), { cook: k.id, lateMin: Math.round((now() - atTime(o.date, o.slot.start)) / MIN) });
      return cookView(o);
    });
    on('POST', '/cook/orders/:id/noshow', (c, b, q, p) => {
      const [, k, o] = cookOrder(c, p.id);
      if (o.status !== 'ready') fail(409, 'This plate is not marked ready.');
      if (now() < slotEndTs(o)) fail(409, 'You can mark a no-show after the pickup time ends.');
      o.status = 'missed'; o.missedAt = now(); flag(o, 'Customer did not collect (no-show)');
      notify(o.customerId, `You missed your pickup time. Your plate was cooked fresh for you, so we can't refund this one.`, { orderId: o.id, kind: 'status' });
      return cookView(o);
    });
    on('GET', '/cook/menu', (c, b, q) => {
      const [, k] = myKitchen(c); const dk = q.date || dateKey(now()); const m = menu(k, dk);
      const prevKey = Object.keys(S.menus).filter(x => x.startsWith(k.id + '|') && x.split('|')[1] < dk).sort().pop();
      return {
        date: dk, label: dayLabel(dk, now()), published: !!m, canCopy: !!prevKey,
        dishes: S.dishes.filter(d => d.cookId === k.id && d.active).map(d => Object.assign({}, d, m && m.items[d.id] ? { on: m.items[d.id].on, left: m.items[d.id].left } : { on: false, left: d.capacity }))
      };
    });
    on('POST', '/cook/menu/publish', (c, b) => {
      const [, k] = myKitchen(c); const dk = b.date || dateKey(now());
      const prevKey = Object.keys(S.menus).filter(x => x.startsWith(k.id + '|') && x.split('|')[1] < dk).sort().pop();
      publish(S, k, dk, b.copy && prevKey ? prevKey.split('|')[1] : null);
      if (b.copy && prevKey) { const src = S.menus[prevKey], m = menu(k, dk); Object.keys(m.items).forEach(id => { if (src.items[id]) { m.items[id].on = src.items[id].on; m.items[id].left = src.items[id].cap || m.items[id].left; } }); }
      // tell customers who saved this kitchen
      for (const meal of ['lunch', 'dinner']) {
        if (slotState(k, dk, meal) !== 'open') continue;
        const n = dishesFor(k, dk, meal).reduce((a, d) => a + d.left, 0);
        Object.keys(S.favs).filter(cid => S.favs[cid].includes(k.id)).forEach(cid => notify(cid, `${k.title} just posted ${dayLabel(dk, now()).toLowerCase()} ${meal}'s menu. ${n} plates up for grabs.`, { kind: 'menu' }));
        break;
      }
      return { ok: true };
    });
    on('POST', '/cook/menu/item', (c, b) => {
      const [, k] = myKitchen(c); const dk = b.date || dateKey(now()); const m = menu(k, dk) || publish(S, k, dk);
      const it = m.items[b.dishId] || (m.items[b.dishId] = { on: true, left: 0, cap: 0 });
      if (b.on !== undefined) it.on = !!b.on;
      if (b.left !== undefined) { it.left = Math.max(0, Math.min(500, b.left | 0)); it.cap = Math.max(it.cap || 0, it.left); }
      return it;
    });
    on('GET', '/cook/earnings', c => {
      const [, k] = myKitchen(c);
      const t = new Date(now()); const mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - ((t.getDay() + 6) % 7)).getTime();
      const done = S.orders.filter(o => o.cookId === k.id && ['collected', 'missed'].includes(o.status));
      const net = o => o.total - o.refunds.reduce((a, r) => a + r.amount, 0);
      const week = done.filter(o => (o.collectedAt || o.missedAt) >= mon);
      const byDay = {}; done.forEach(o => { const d = o.date; byDay[d] = byDay[d] || { date: d, label: dayLabel(d, now()), plates: 0, amount: 0 }; byDay[d].plates += o.items.reduce((a, i) => a + i.qty, 0); byDay[d].amount += net(o); });
      const bal = balance(k);
      const rated = done.filter(o => o.feedback), tags = {};
      rated.forEach(o => o.feedback.tags.forEach(x => { tags[x] = (tags[x] || 0) + 1; }));
      return {
        week: week.reduce((a, o) => a + net(o), 0), weekPlates: week.reduce((a, o) => a + o.items.reduce((b, i) => b + i.qty, 0), 0), days: Object.values(byDay).sort((a, b) => b.date < a.date ? -1 : 1).slice(0, 14),
        onTheWay: bal, paid: S.payouts.filter(p => p.cookId === k.id).sort((a, b) => b.paidAt - a.paidAt), homePct: stats(k).homePct, rated: rated.length, tags: Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 4)
      };
    });
    function balance(k) {
      const done = S.orders.filter(o => o.cookId === k.id && ['collected', 'missed'].includes(o.status));
      const gross = done.reduce((a, o) => a + o.total - o.refunds.reduce((x, r) => x + r.amount, 0), 0);
      const comm = Math.round(gross * (S.settings.commissionPct || 0) / 100);
      return Math.max(0, gross - comm - S.payouts.filter(p => p.cookId === k.id).reduce((a, p) => a + p.amount, 0));
    }

    /* ---------- admin ---------- */
    const A = c => need(c, 'admin');
    function issuesOpen() { return S.orders.filter(o => o.issues.some(i => !i.resolved)); }
    on('GET', '/admin/today', c => {
      A(c); const t = now(), today = dateKey(t);
      const apps = S.kitchens.filter(k => k.status === 'in_review');
      const waiting = S.orders.filter(o => o.status === 'waiting');
      const issues = issuesOpen();
      const attention = [];
      apps.forEach(k => attention.push({ at: k.submittedAt, kind: 'application', id: k.id, text: `${k.kitchenName}: application waiting ${Math.floor((t - k.submittedAt) / HOUR)} h`, red: t - k.submittedAt > DAY }));
      waiting.forEach(o => attention.push({ at: o.paidAt, kind: 'order', id: o.id, text: `${kitchen(o.cookId).kitchenName}: order ${o.id.slice(-4)} waiting for cook ${Math.floor((t - o.paidAt) / MIN)} min`, red: t - o.paidAt > 10 * MIN }));
      issues.forEach(o => o.issues.filter(i => !i.resolved).forEach(i => attention.push({ at: i.at, kind: 'order', id: o.id, text: `${o.id.slice(-4)}: ${i.type}`, red: true })));
      return {
        now: t, tiles: { applications: apps.length, ordersToday: S.orders.filter(o => o.date === today && PAID_STATES.includes(o.status)).length, waiting: waiting.length, issues: issues.length, live: S.kitchens.filter(k => k.status === 'live' && k.isOpen && !k.pausedUntil).length },
        red: { applications: apps.some(k => t - k.submittedAt > DAY), waiting: waiting.some(o => t - o.paidAt > 10 * MIN), issues: issues.length > 0 },
        attention: attention.sort((a, b) => a.at - b.at).slice(0, 5)
      };
    });
    on('GET', '/admin/applications', c => { A(c); return S.kitchens.filter(k => k.status === 'in_review').sort((a, b) => a.submittedAt - b.submittedAt).map(k => ({ id: k.id, kitchenName: k.kitchenName, cook: k.title || k.firstName, face: k.facePhoto || 'img/cook-lakshmi.jpg', area: k.address.area, city: k.address.city, submittedAt: k.submittedAt, ageH: Math.floor((now() - k.submittedAt) / HOUR) })); });
    on('GET', '/admin/applications/:id', (c, b, q, p) => { A(c); const k = kitchen(p.id) || fail(404, 'Not found'); return Object.assign(clone(k), { phone: user(k.userId).phone, fullAddress: fullAddress(k.address), history: S.audit.filter(a => a.target === k.id) }); });
    on('POST', '/admin/applications/:id/approve', (c, b, q, p) => {
      const a = A(c), k = kitchen(p.id) || fail(404, 'Not found');
      if (k.status !== 'in_review') fail(409, 'This application was already decided.');
      k.status = 'approved'; k.decidedAt = now(); k.reviewer = a.name || a.phone; k.licenceValidUntil = b.validUntil || null; k.rejectReason = null;
      audit(a, 'Approved application', k.id, 'Checklist complete');
      const u = user(k.userId);
      notify(u.id, `Good news, ${k.firstName}! You're approved on Homie. 🏠 Open the app to set up your menu.`, { sound: 'homie_tap', kind: 'approved', channels: ['WhatsApp', 'SMS'] });
      track('cook_application_approved', u, { hours: Math.round((now() - k.submittedAt) / HOUR) });
      return { ok: true };
    });
    on('POST', '/admin/applications/:id/reject', (c, b, q, p) => {
      const a = A(c), k = kitchen(p.id) || fail(404, 'Not found');
      if (k.status !== 'in_review') fail(409, 'This application was already decided.');
      if (!b.reason) fail(400, 'Pick a reason.');
      k.status = 'rejected'; k.decidedAt = now(); k.reviewer = a.name || a.phone; k.rejectReason = b.reason; k.rejectNote = b.note || '';
      const text = (S.settings.templates[b.reason] || b.reason).replace('{note}', b.note || '');
      audit(a, 'Rejected application', k.id, b.reason + (b.note ? ': ' + b.note : ''));
      const u = user(k.userId);
      notify(u.id, `Hi ${k.firstName}, we couldn't approve your application yet. Reason: ${text} Please fix it and send it again. Need help? Reply here.`, { sound: 'homie_tap', kind: 'rejected', channels: ['WhatsApp', 'SMS'] });
      track('cook_application_rejected', u, { hours: Math.round((now() - k.submittedAt) / HOUR), reason: b.reason });
      return { ok: true };
    });
    function adminOrderRow(o) {
      const k = kitchen(o.cookId);
      return {
        id: o.id, short: o.id.slice(-4), kitchen: k.kitchenName, customer: o.customerName, dish: o.items.map(i => i.qty + ' × ' + i.name).join(', '), date: o.date, dayLabel: dayLabel(o.date, now()), slot: fmtSlot(o.slot.start, o.slot.end), meal: o.meal,
        total: o.total, status: o.status, ageMin: Math.floor((now() - (o.paidAt || o.createdAt)) / MIN), issues: o.issues.filter(i => !i.resolved).map(i => i.type), refunded: o.refunds.reduce((a, r) => a + r.amount, 0)
      };
    }
    on('GET', '/admin/orders', (c, b, q) => {
      A(c); const tab = q.tab || 'waiting';
      const map = { waiting: ['waiting'], confirmed: ['confirmed'], cooking: ['cooking'], ready: ['ready'], collected: ['collected'], closed: ['declined', 'expired', 'cancelled', 'missed'] };
      let list = tab === 'issues' ? issuesOpen() : S.orders.filter(o => (map[tab] || []).includes(o.status));
      if (tab === 'collected' || tab === 'closed') list = list.sort((a, b) => (b.paidAt || 0) - (a.paidAt || 0)).slice(0, 100); else list = list.sort((a, b) => (a.paidAt || 0) - (b.paidAt || 0));
      const counts = {}; Object.keys(map).forEach(t => counts[t] = S.orders.filter(o => map[t].includes(o.status)).length); counts.issues = issuesOpen().length;
      return { tab, counts, rows: list.map(adminOrderRow) };
    });
    on('GET', '/admin/orders/:id', (c, b, q, p) => {
      A(c); const o = order(p.id), k = kitchen(o.cookId), cu = user(o.customerId);
      return Object.assign(adminOrderRow(o), {
        items: o.items, customerPhone: cu ? cu.phone : '', cook: k.title, cookPhone: k.contactPhone, cookId: k.id, payment: o.payment, refunds: o.refunds, feedback: o.feedback, allIssues: o.issues, distanceKm: o.distanceKm,
        timeline: [['Paid', o.paidAt], ['Cook replied', o.repliedAt], ['Kitchen closed', o.cookingAt || (['cooking', 'ready', 'collected', 'missed'].includes(o.status) ? cutoffTs(k, o.date, o.meal) : null)], ['Cooking', o.cookingAt], ['Ready', o.readyAt], ["I'm here", o.arrivedAt], ['Collected', o.collectedAt], o.cancelledAt && ['Cancelled', o.cancelledAt], o.missedAt && ['Missed pickup', o.missedAt]].filter(Boolean).map(([l, t]) => ({ label: l, at: t || null })),
        log: S.audit.filter(a => a.target === o.id)
      });
    });
    on('POST', '/admin/orders/:id/refund', (c, b, q, p) => {
      const a = A(c), o = order(p.id); if (!b.reason) fail(400, 'Pick a reason.');
      const paid = o.total - o.refunds.reduce((x, r) => x + r.amount, 0);
      const amt = b.type === 'full' ? paid : Math.round(+b.amount);
      if (!(amt > 0) || amt > paid) fail(400, `Enter an amount up to ${rupees(paid)}.`);
      const done = refund(o, amt, b.reason, a);
      if (b.type === 'full' && OPEN_STATES.includes(o.status)) { o.status = 'cancelled'; o.cancelledAt = now(); restoreStock(o); notify(kitchen(o.cookId).userId, `Homie cancelled ${o.customerName}'s order (${o.id.slice(-4)}).`, { sound: 'homie_tap', orderId: o.id }); }
      audit(a, `Refund ${rupees(done)}`, o.id, b.reason + (b.note ? ': ' + b.note : ''));
      return { ok: true, amount: done };
    });
    on('POST', '/admin/orders/:id/collect', (c, b, q, p) => {
      const a = A(c), o = order(p.id); if (!b.reason) fail(400, 'A reason is needed.');
      if (!['ready', 'cooking', 'confirmed', 'missed'].includes(o.status)) fail(409, 'This order cannot be marked collected.');
      o.status = 'collected'; o.collectedAt = now(); audit(a, 'Marked collected', o.id, b.reason);
      emit(o.customerId, { type: 'collected', orderId: o.id }); return { ok: true };
    });
    on('POST', '/admin/orders/:id/resolve', (c, b, q, p) => { const a = A(c), o = order(p.id); o.issues.forEach(i => { i.resolved = true; }); audit(a, 'Resolved issue', o.id, b.note || ''); return { ok: true }; });
    on('GET', '/admin/cooks', c => {
      A(c); const t = now(), wk = t - 7 * DAY;
      return S.kitchens.filter(k => k.status !== 'draft').map(k => {
        const mine = S.orders.filter(o => o.cookId === k.id); const st = stats(k);
        const comp = mine.filter(o => o.feedback && o.feedback.at > wk && (o.feedback.taste === 'notyet' || o.feedback.tags.length)).length;
        const coll = mine.filter(o => o.status === 'collected').length, compAll = mine.filter(o => o.feedback && (o.feedback.taste === 'notyet' || o.feedback.tags.length)).length;
        const alerts = [];
        if (k.licenceValidUntil && atTime(k.licenceValidUntil, '00:00') - t < 30 * DAY) alerts.push('FSSAI expires ' + dayLabel(k.licenceValidUntil, t));
        if (comp >= 3) alerts.push(comp + ' complaints this week');
        const miss = (k.misses || []).filter(x => x > wk).length; if (miss >= 2) alerts.push(miss + ' missed replies this week');
        const label = { live: k.isOpen && !k.pausedUntil ? 'Live' : 'Paused', paused: 'Paused', suspended: 'Suspended', in_review: 'In review', approved: 'Approved, setting up', rejected: 'Rejected' }[k.status] || k.status;
        return {
          id: k.id, kitchenName: k.kitchenName || '(no name yet)', cook: k.title || k.firstName, face: k.facePhoto || 'img/cook-lakshmi.jpg',
          submittedAt: k.submittedAt || k.createdAt || null, area: k.address.area, city: k.address.city, status: k.status, label,
          ordersWeek: mine.filter(o => PAID_STATES.includes(o.status) && o.paidAt > wk).length, homePct: st.homePct, per10: coll ? Math.round(compAll * 100 / coll) / 10 : 0, alerts
        };
      }).sort((a, b) => b.alerts.length - a.alerts.length || a.kitchenName.localeCompare(b.kitchenName));
    });
    on('GET', '/admin/cooks/:id', (c, b, q, p) => {
      A(c); const k = kitchen(p.id) || fail(404, 'Not found'); const mine = S.orders.filter(o => o.cookId === k.id);
      return Object.assign(clone(k), {
        phone: user(k.userId).phone, fullAddress: fullAddress(k.address), stats: stats(k), balance: balance(k), dishes: S.dishes.filter(d => d.cookId === k.id && d.active),
        complaints: mine.filter(o => o.feedback && (o.feedback.taste === 'notyet' || o.feedback.tags.length)).slice(-10).reverse().map(o => ({ id: o.id, date: o.date, tags: o.feedback.tags, taste: o.feedback.taste })),
        perf: { orders: mine.filter(o => PAID_STATES.includes(o.status)).length, declined: mine.filter(o => o.status === 'declined').length, expired: mine.filter(o => o.status === 'expired').length, missed: mine.filter(o => o.status === 'missed').length },
        history: S.audit.filter(a => a.target === k.id)
      });
    });
    on('POST', '/admin/cooks/:id/status', (c, b, q, p) => {
      const a = A(c), k = kitchen(p.id) || fail(404, 'Not found');
      if (!b.reason) fail(400, 'A reason is needed.');
      if (b.status === 'paused') { k.status = 'paused'; k.isOpen = false; }
      else if (b.status === 'suspended') {
        k.status = 'suspended'; k.isOpen = false;
        S.orders.filter(o => o.cookId === k.id && OPEN_STATES.includes(o.status)).forEach(o => { o.status = 'cancelled'; o.cancelledAt = now(); restoreStock(o); refund(o, o.total, 'Cook suspended', a); notify(o.customerId, `${k.title} couldn't make this one. Your money is on its way back. Tap to see other kitchens.`, { sound: 'homie_tap', orderId: o.id, channels: ['WhatsApp'] }); });
      } else if (b.status === 'live') { k.status = 'live'; k.isOpen = true; k.pausedUntil = null; }
      audit(a, { paused: 'Paused kitchen', suspended: 'Suspended cook', live: 'Reinstated' }[b.status] || b.status, k.id, b.reason);
      return { ok: true };
    });
    on('GET', '/admin/payouts', c => {
      A(c);
      return {
        due: S.kitchens.filter(k => balance(k) > 0).map(k => ({ cookId: k.id, kitchen: k.kitchenName, upi: k.upi, amount: balance(k) })),
        history: S.payouts.slice().sort((a, b) => b.paidAt - a.paidAt).map(p => Object.assign({}, p, { kitchen: (kitchen(p.cookId) || {}).kitchenName })), commissionPct: S.settings.commissionPct
      };
    });
    on('POST', '/admin/payouts', (c, b) => {
      const a = A(c), k = kitchen(b.cookId) || fail(404, 'Not found');
      if (!String(b.utr || '').trim()) fail(400, 'The UTR or reference number is required.');
      const amt = balance(k); if (amt <= 0) fail(409, 'Nothing is due.');
      const pay = { id: uid('P-'), cookId: k.id, amount: amt, utr: String(b.utr).trim(), paidAt: now(), by: a.name || a.phone };
      S.payouts.push(pay); audit(a, `Paid ${rupees(amt)}`, k.id, 'UTR ' + pay.utr);
      notify(k.userId, `${rupees(amt)} is on its way to your UPI. 🙏`, { sound: 'homie_tap', kind: 'payout' });
      return pay;
    });
    on('GET', '/admin/insights', (c, b, q) => {
      A(c); const t = now();
      const real = q.demo === '0' ? S.orders.filter(o => !o.demo) : S.orders;
      const coll = real.filter(o => o.status === 'collected');
      const people = new Set(coll.map(o => o.customerId));
      const ev = n => new Set(S.events.filter(e => e.name === n).map(e => e.userId)).size;
      const paidSet = new Set(real.filter(o => PAID_STATES.includes(o.status) || ['declined', 'expired', 'cancelled'].includes(o.status)).map(o => o.customerId));
      const accSet = new Set(real.filter(o => o.repliedAt && PAID_STATES.includes(o.status)).map(o => o.customerId));
      const ratedSet = new Set(real.filter(o => o.feedback).map(o => o.customerId));
      const mon = (() => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime(); })();
      const byCust = {}; coll.slice().sort((a, b) => a.collectedAt - b.collectedAt).forEach(o => { byCust[o.customerId] = (byCust[o.customerId] || 0) + 1; o._nth = byCust[o.customerId]; });
      const repeatWeek = coll.filter(o => o._nth >= 2 && o.collectedAt >= mon).length;
      const repeat7 = (() => { let n = 0; Object.keys(byCust).forEach(cid => { const l = coll.filter(o => o.customerId === cid).sort((a, b) => a.collectedAt - b.collectedAt); if (l.some((o, i) => i && o.collectedAt - l[i - 1].collectedAt <= 7 * DAY)) n++; }); return n; })();
      const viewsPerDay = new Set(S.events.filter(e => e.name === 'menu_viewed').map(e => e.userId + dateKey(e.at))).size;
      const paidOrders = real.filter(o => o.paidAt).length;
      const today = dateKey(t);
      const rated = coll.filter(o => o.feedback);
      const complaints = rated.filter(o => o.feedback.taste === 'notyet' || o.feedback.tags.length).length;
      const tags = {}; rated.forEach(o => o.feedback.tags.forEach(x => tags[x] = (tags[x] || 0) + 1));
      const dists = real.filter(o => o.distanceKm != null && o.paidAt).map(o => o.distanceKm).sort((a, b) => a - b);
      const hist = [0, 0, 0, 0, 0, 0]; dists.forEach(d => hist[Math.min(5, Math.floor(d))]++);
      const onTime = coll.filter(o => o.readyAt && o.readyAt <= atTime(o.date, o.slot.start)).length;
      const avgPrice = coll.length ? Math.round(coll.reduce((a, o) => a + o.total / o.items.reduce((b, i) => b + i.qty, 0), 0) / coll.length) : 0;
      return {
        paidCollected: people.size, target: S.settings.pilotTarget,
        funnel: [['Menu viewed', ev('menu_viewed')], ['Plate added', ev('plate_added')], ['Paid', paidSet.size], ['Accepted', accSet.size], ['Collected', people.size], ['Rated', ratedSet.size]],
        repeatWeek, repeat7, menuToOrder: viewsPerDay ? Math.round(paidOrders * 100 / viewsPerDay) : 0,
        cooksLiveToday: S.kitchens.filter(k => k.status === 'live' && k.isOpen && !k.pausedUntil && (menu(k, today) || menu(k, addDays(today, 1)))).length,
        onTimePct: coll.length ? Math.round(onTime * 100 / coll.length) : 0, per10: coll.length ? Math.round(complaints * 100 / coll.length) / 10 : 0,
        avgPrice, outsideSpend: S.settings.outsideSpend, homePct: rated.length ? Math.round(rated.filter(o => o.feedback.taste === 'home').length * 100 / rated.length) : 0,
        rightPct: rated.length ? Math.round(rated.filter(o => o.feedback.amount === 'right').length * 100 / rated.length) : 0,
        tags: Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 5), medianKm: dists.length ? dists[Math.floor(dists.length / 2)] : null, hist, hasDemo: S.orders.some(o => o.demo)
      };
    });
    on('GET', '/admin/export', c => {
      A(c);
      const head = ['order_id', 'created_at', 'pickup_date', 'meal', 'slot', 'kitchen', 'city', 'customer_id', 'items', 'plates', 'total', 'status', 'paid_at', 'replied_at', 'ready_at', 'collected_at', 'distance_km', 'taste', 'amount', 'tags', 'refunded', 'menu_views_by_customer', 'repeat_within_7_days'];
      const iso = x => x ? new Date(x).toISOString() : '';
      const rows = S.orders.filter(o => o.status !== 'pending_payment' && o.status !== 'abandoned').map(o => {
        const k = kitchen(o.cookId); const prev = S.orders.filter(x => x.customerId === o.customerId && x.status === 'collected' && x.collectedAt && o.collectedAt && x.collectedAt < o.collectedAt && o.collectedAt - x.collectedAt <= 7 * DAY);
        return [o.id, iso(o.createdAt), o.date, o.meal, fmtSlot(o.slot.start, o.slot.end), k.kitchenName, o.city, o.customerId, o.items.map(i => i.qty + 'x ' + i.name + (i.choices.length ? ' (' + i.choices.join('; ') + ')' : '')).join(' | '), o.items.reduce((a, i) => a + i.qty, 0), o.total, o.status,
        iso(o.paidAt), iso(o.repliedAt), iso(o.readyAt), iso(o.collectedAt), o.distanceKm ?? '', o.feedback ? o.feedback.taste : '', o.feedback ? o.feedback.amount : '', o.feedback ? o.feedback.tags.join('; ') : '', o.refunds.reduce((a, r) => a + r.amount, 0),
        S.events.filter(e => e.name === 'menu_viewed' && e.userId === o.customerId).length, prev.length ? 'yes' : 'no'];
      });
      return { csv: [head].concat(rows).map(r => r.map(v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(',')).join('\n') };
    });
    on('GET', '/admin/settings', c => { A(c); return { settings: S.settings, cities: S.cities, waitlist: S.waitlist.slice(-50).reverse(), realNow: realNow(), now: now() }; });
    on('PATCH', '/admin/settings', (c, b) => {
      const a = A(c); const s = S.settings;
      ['acceptWindowMin', 'commissionPct', 'outsideSpend', 'pilotTarget', 'devOtp', 'allowlist', 'defaultLunchCutoff', 'defaultDinnerCutoff', 'templates'].forEach(k => { if (b[k] !== undefined) s[k] = b[k]; });
      if (b.allowlist) s.allowlist = b.allowlist.map(cleanPhone).filter(x => x.length === 10);
      if (b.clockShift !== undefined) s.clockOffset = b.clockShift === 'reset' ? 0 : s.clockOffset + (+b.clockShift);
      audit(a, 'Changed settings', 'settings', Object.keys(b).join(', '));
      return { settings: s, now: now() };
    });
    on('POST', '/admin/cities', (c, b) => {
      const a = A(c); const row = S.cities.find(x => x.name.toLowerCase() === String(b.name || '').toLowerCase());
      if (row) row.live = !!b.live; else { if (!b.name) fail(400, 'Enter a city name.'); S.cities.push({ name: b.name, lat: +b.lat || null, lng: +b.lng || null, live: !!b.live }); }
      audit(a, `City ${b.name} set ${b.live ? 'Live' : 'Not yet'}`, 'cities'); return S.cities;
    });
    on('POST', '/admin/invite', (c, b) => {
      const a = A(c); const phone = cleanPhone(b.phone); if (phone.length !== 10) fail(400, 'Enter a 10-digit mobile number.');
      const text = `Namaste! Homie helps home cooks sell single plates to students and workers nearby. Join here: ${b.link || 'https://homie.app/cook'}`;
      S.outbox.unshift({ at: now(), to: phone, channel: 'WhatsApp', text, status: P.whatsapp ? 'sent' : 'logged (no provider)' }); if (P.whatsapp) P.whatsapp(phone, text);
      audit(a, 'Invited cook', phone, b.city || ''); return { ok: true };
    });
    on('POST', '/admin/clear-demo', c => {
      const a = A(c); S.orders = S.orders.filter(o => !o.demo); S.events = S.events.filter(e => !/^U-(c\d|anon)/.test(e.userId || '')); S.users = S.users.filter(u => !u.demo);
      audit(a, 'Cleared demo orders', 'settings'); return { ok: true };
    });
    on('POST', '/admin/reset', c => { A(c); S = seed(realNow(), true); opts.save(S); return { ok: true, reset: true }; });
    on('GET', '/admin/audit', c => { A(c); return S.audit.slice(0, 300); });
    on('GET', '/admin/messages', c => { A(c); return S.outbox.slice(0, 200); });

    /* ---------- dispatcher ---------- */
    async function api(method, url, body, token) {
      st();
      const [path, qs] = url.split('?');
      const q = {}; (qs || '').split('&').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent((v || '').replace(/\+/g, ' ')); });
      const ctx = { token, sess: session(token) };
      for (const r of R) {
        if (r.m !== method) continue; const m = path.match(r.re); if (!m) continue;
        const p = {}; r.keys.forEach((k, i) => p[k] = decodeURIComponent(m[i + 1]));
        try {
          tick();
          const data = await r.fn(ctx, body || {}, q, p);
          if (method !== 'GET' || /\/ping|\/meta/.test(path) === false) opts.save(S);
          if (method !== 'GET' && !/^\/(events|notes\/read|auth\/otp|locate|cook\/orders\/[^/]+\/cooked)$/.test(path)) emit('*', { type: 'change', path });
          return { status: 200, data };
        } catch (e) {
          opts.save(S);
          return { status: e.status || 500, data: Object.assign({ error: e.status ? e.message : "We couldn't load this. Try again." }, e.data || {}), debug: e.status ? undefined : String(e.stack) };
        }
      }
      return { status: 404, data: { error: 'Not found' } };
    }
    function runTick() { st(); const ch = tick(); if (ch) { opts.save(S); emit('*', { type: 'change' }); } return ch; }
    return { api, tick: runTick, now: () => { st(); return now(); } };
  }

  const exp = { createCore, seed, fmtTime, fmtSlot, dayLabel, dateKey, addDays, atTime, km, rupees, CITIES, LOCALITIES, STATE_CUISINE, REJECT_TEXT };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else root.HomieCore = exp;
})(typeof window !== 'undefined' ? window : globalThis);
