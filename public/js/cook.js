/* Homie cook app — screens K-01 to K-13. Strings run through t(); Hindi is a first draft for native review. */
(function () {
  'use strict';
  const H = window.Homie, esc = H.esc, $ = H.$, $$ = H.$$, I = H.icon;
  const HI = {
    'Choose your language': 'अपनी भाषा चुनें', "Let's start": 'शुरू करें', 'Orders': 'ऑर्डर', 'Menu': 'मेन्यू', 'Earnings': 'कमाई', 'Me': 'मैं',
    "Namaste! 🙏 I'm Homie. Let's set up your kitchen. It takes about 5 minutes.": 'नमस्ते! 🙏 मैं Homie हूँ। चलिए आपकी रसोई सेट करते हैं। इसमें लगभग 5 मिनट लगेंगे।',
    "What's your mobile number?": 'आपका मोबाइल नंबर क्या है?', "I've sent a 6-digit code to {phone}. Type it here.": 'मैंने {phone} पर 6 अंकों का कोड भेजा है। यहाँ लिखिए।',
    "That code didn't match. Please try again.": 'कोड मेल नहीं खाया। फिर से कोशिश करें।', 'Send the code again': 'कोड फिर से भेजें',
    "Thank you. What's your first name?": 'धन्यवाद। आपका पहला नाम क्या है?', 'Nice to meet you, {name}. What should customers call you?': '{name} जी, आपसे मिलकर अच्छा लगा। ग्राहक आपको क्या बुलाएँ?',
    "What's your kitchen called?": 'आपकी रसोई का नाम क्या है?', 'Where is your kitchen? Customers will pick up their food here.': 'आपकी रसोई कहाँ है? ग्राहक यहीं से खाना लेंगे।',
    'Is this right? {address}': 'क्या यह सही है? {address}', "Yes, that's right": 'हाँ, सही है', 'Change': 'बदलें',
    'Customers only see your area until they order. We share your exact address after you accept an order.': 'ऑर्डर से पहले ग्राहक सिर्फ़ आपका इलाका देखते हैं। आपके ऑर्डर मानने के बाद ही पूरा पता दिखता है।',
    'Which home food do you cook best?': 'आप कौन सा घर का खाना सबसे अच्छा बनाती/बनाते हैं?', 'Is your food veg, non-veg or both?': 'आपका खाना शाकाहारी है, मांसाहारी या दोनों?',
    'Only veg': 'सिर्फ़ शाकाहारी', 'Veg and non-veg': 'शाकाहारी और मांसाहारी', 'Please send a photo of your FSSAI licence or registration.': 'कृपया अपने FSSAI लाइसेंस या रजिस्ट्रेशन की फ़ोटो भेजें।',
    'Keep the paper flat, in good light. We must be able to read the number.': 'कागज़ सीधा रखें, अच्छी रोशनी में। नंबर साफ़ दिखना चाहिए।', 'Can you type the 14-digit number too?': 'क्या आप 14 अंकों का नंबर भी लिख सकती/सकते हैं?',
    'The number should have 14 digits.': 'नंबर में 14 अंक होने चाहिए।', 'Last one. A photo of you, so customers know who is cooking for them.': 'आख़िरी सवाल। आपकी एक फ़ोटो, ताकि ग्राहक जानें कौन खाना बना रहा है।',
    'A photo of your kitchen helps too. You can add it later.': 'रसोई की फ़ोटो से भी भरोसा बढ़ता है। आप बाद में जोड़ सकते हैं।', "Here's what I have, {name}.": '{name} जी, मेरे पास यह जानकारी है।',
    'Send for checking': 'जाँच के लिए भेजें', "Thank you, {name}! 🙏 We're checking your papers. It usually takes a day. We'll message you on WhatsApp and SMS the moment it's done.": 'धन्यवाद, {name} जी! 🙏 हम आपके कागज़ जाँच रहे हैं। आमतौर पर एक दिन लगता है। पूरा होते ही WhatsApp और SMS पर बताएँगे।',
    "We're checking your papers": 'हम आपके कागज़ जाँच रहे हैं', "It usually takes a day. We'll message you the moment it's done.": 'आमतौर पर एक दिन लगता है। पूरा होते ही हम आपको बताएँगे।',
    'Sent': 'भेजा', 'Being checked': 'जाँच हो रही है', 'Decision': 'फ़ैसला', 'Message us on WhatsApp': 'WhatsApp पर मैसेज करें',
    "You're approved, {name}!": '{name} जी, आप मंज़ूर हो गए!', "Let's set up your menu.": 'चलिए अपना मेन्यू बनाते हैं।', 'Set up my kitchen': 'मेरी रसोई सेट करें',
    "We couldn't approve this yet": 'हम अभी इसे मंज़ूर नहीं कर सके', 'Please fix it and send it again. It takes two minutes.': 'कृपया इसे ठीक करके फिर भेजें। दो मिनट लगेंगे।', 'Fix and send again': 'ठीक करके फिर भेजें',
    "Welcome back, {name}! Let's add your first plate.": 'वापसी पर स्वागत है, {name} जी! चलिए पहली प्लेट जोड़ते हैं।', 'Take a photo of your dish from above, in daylight.': 'दिन की रोशनी में ऊपर से अपनी डिश की फ़ोटो लें।',
    "What's it called?": 'इसका नाम क्या है?', 'What comes in one plate?': 'एक प्लेट में क्या-क्या आता है?', 'Veg or non-veg?': 'शाकाहारी या मांसाहारी?',
    "What's the price for one plate?": 'एक प्लेट की कीमत क्या है?', 'How many plates can you cook each day?': 'आप रोज़ कितनी प्लेट बना सकती/सकते हैं?', 'Start small. You can change this any day.': 'कम से शुरू करें। आप इसे कभी भी बदल सकते हैं।',
    'Which meal is this for?': 'यह किस खाने के लिए है?', 'Lunch': 'दोपहर का खाना', 'Dinner': 'रात का खाना', 'Want to give choices?': 'क्या ग्राहक को विकल्प देने हैं?',
    'Plate added! 🍛 Want to add another?': 'प्लेट जुड़ गई! 🍛 एक और जोड़ें?', 'Add another plate': 'एक और प्लेट जोड़ें', "That's enough for now": 'अभी के लिए काफ़ी है',
    'When should orders close for lunch?': 'दोपहर के खाने के ऑर्डर कब बंद हों?', 'And for dinner?': 'और रात के खाने के?', 'When can customers pick up?': 'ग्राहक कब खाना ले सकते हैं?',
    'How should customers pay you?': 'ग्राहक आपको पैसे कैसे दें?', "We'll send your earnings to this UPI ID every week.": 'हम हर हफ़्ते आपकी कमाई इस UPI ID पर भेजेंगे।',
    'Should customers call this number if they need you?': 'ज़रूरत पड़ने पर क्या ग्राहक इसी नंबर पर फ़ोन करें?', 'Use another number': 'दूसरा नंबर दें', 'Add a photo of your kitchen. It builds trust.': 'अपनी रसोई की फ़ोटो जोड़ें। इससे भरोसा बढ़ता है।',
    'Skip for now': 'अभी छोड़ें', "You're ready, {name}!": '{name} जी, आप तैयार हैं!', 'Open my kitchen': 'मेरी रसोई खोलें', 'Done': 'हो गया',
    'Your kitchen is open. Customers nearby can see you now.': 'आपकी रसोई खुल गई है। आस-पास के ग्राहक अब आपको देख सकते हैं।',
    'Hello, {name}': 'नमस्ते, {name}', 'Today': 'आज', 'Tomorrow': 'कल', '{n} plates booked · {m} need your reply': '{n} प्लेट बुक · {m} को आपका जवाब चाहिए',
    'Needs your reply': 'आपका जवाब चाहिए', 'To cook': 'बनाना है', 'Ready for pickup': 'लेने के लिए तैयार', 'No orders yet.': 'अभी कोई ऑर्डर नहीं।', 'Share your menu to get the first one.': 'पहला ऑर्डर पाने के लिए अपना मेन्यू शेयर करें।',
    'Share my menu': 'मेरा मेन्यू शेयर करें', "Can't do it": 'नहीं हो पाएगा', 'Accept': 'मंज़ूर', 'Reply in {t}': '{t} में जवाब दें', 'First order': 'पहला ऑर्डर', 'Pick up {slot}': '{slot} पर लेना',
    'Accepted. {name} has been told.': 'मंज़ूर। {name} को बता दिया गया है।', "Why can't you make it?": 'आप क्यों नहीं बना पाएँगे?', 'Sold out': 'सब बिक गया', 'Kitchen closed': 'रसोई बंद', 'Something came up': 'कुछ काम आ गया', 'Other': 'अन्य', 'Tell {name}': '{name} को बताएँ',
    'Time to cook': 'खाना बनाने का समय', 'Cooked': 'बन गया', 'Mark ready': 'तैयार है', 'All plates are ready': 'सारी प्लेटें तैयार हैं', '{name} has been told.': '{name} को बता दिया गया है।',
    'Hand over to {name}': '{name} को सौंपें', 'Ask for the 4-digit code': '4 अंकों का कोड पूछें', 'Handed over to {name}': '{name} को सौंप दिया', "That code doesn't match. Ask {name} to show it again.": 'कोड मेल नहीं खाया। {name} से फिर दिखाने को कहें।',
    'Call {name}': '{name} को फ़ोन करें', 'Contact Homie': 'Homie से संपर्क करें', 'Here now': 'आ गए हैं', "Copy yesterday's menu": 'कल का मेन्यू कॉपी करें', 'Add a plate': 'प्लेट जोड़ें', 'On for today': 'आज के लिए चालू',
    'All plates taken': 'सारी प्लेटें बिक गईं', 'Add 3 more plates?': '3 और प्लेट जोड़ें?', 'This week · {n} plates': 'इस हफ़्ते · {n} प्लेट', 'On the way': 'रास्ते में', 'Paid': 'भुगतान हुआ',
    'Questions about a payout? Message us on WhatsApp.': 'भुगतान के बारे में सवाल? WhatsApp पर मैसेज करें।', 'Close your kitchen? New orders will stop. Orders you\'ve already accepted stay.': 'रसोई बंद करें? नए ऑर्डर रुक जाएँगे। माने हुए ऑर्डर रहेंगे।',
    'Close kitchen': 'रसोई बंद करें', 'Keep open': 'खुली रखें', 'Open': 'खुली', 'Closed': 'बंद', 'Pause my kitchen': 'रसोई कुछ दिन रोकें', 'Help': 'मदद', 'Log out': 'लॉग आउट', 'Language': 'भाषा', 'Sounds': 'आवाज़',
    'Welcome back, {name}. Let\'s carry on.': 'वापसी पर स्वागत है, {name} जी। चलिए आगे बढ़ते हैं।', 'Step {n} of 9': 'चरण {n} / 9', 'Use my location': 'मेरी लोकेशन लें', 'Flat or house number': 'फ़्लैट या मकान नंबर', 'Landmark (optional)': 'पास की जगह (ज़रूरी नहीं)',
    'Take photo': 'फ़ोटो लें', 'Gallery': 'गैलरी', 'Send': 'भेजें', 'Mark no-show': 'ग्राहक नहीं आया'
  };
  let LANG = H.store.get('homie.k.lang') || 'en';
  const t = (s, v) => { let x = (LANG === 'hi' && HI[s]) || s; if (v) Object.keys(v).forEach(k => x = x.split('{' + k + '}').join(v[k])); return x; };
  const S = { user: null, k: null, notes: [], day: 'today', alarms: {}, chat: null };
  let timers = [], refreshFn = null;
  const app = () => $('#app');
  const every = (ms, fn) => timers.push(setInterval(fn, ms));
  const masked = p => `+91 ${p.slice(0, 2)}••• ••${p.slice(-3)}`;
  const CUISINES = ['Maharashtrian', 'Gujarati', 'Punjabi', 'Rajasthani', 'North Indian', 'Bengali', 'Odia', 'Tamil', 'Kerala', 'Kannadiga', 'Telugu', 'Other'];

  function shell(html, tab) {
    const a = app(); a.className = 'app' + (tab ? '' : ' notabs'); document.body.classList.toggle('notabs', !tab);
    const tabs = [['/orders', 'fork-knife', 'Orders'], ['/menu', 'storefront', 'Menu'], ['/earnings', 'wallet', 'Earnings'], ['/me', 'user-circle', 'Me']];
    a.innerHTML = html + (tab ? `<nav class="tabbar">${tabs.map(([p, ic, l]) => `<button data-nav="${p}" class="${tab === p ? 'on' : ''}"><i class="${tab === p ? 'ph-fill' : 'ph'} ph-${ic}"></i>${t(l)}${p === '/orders' && S.waitingCount ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav>` : '');
    $$('[data-nav]', a).forEach(b => b.onclick = () => H.nav(b.dataset.nav));
  }
  function render(fn, params) {
    timers.forEach(clearInterval); timers = []; refreshFn = null;
    Promise.resolve(fn(params || {})).catch(e => { console.error(e); shell(`<div class="screen"><div class="empty">${H.ill('pot')}<h2>We couldn't load this. Try again.</h2><button class="btn primary mt16" onclick="location.reload()">Try again</button></div></div>`); });
  }
  async function loadK() { S.k = await H.api('GET', '/cook/me'); return S.k; }
  function routeByStatus(replace) {
    const k = S.k;
    if (!k || k.status === 'draft') return H.nav('/join', replace);
    if (k.status === 'in_review') return H.nav('/waiting', replace);
    if (k.status === 'rejected') return H.nav('/decision', replace);
    if (k.status === 'approved') return H.nav(k.setupStep > 0 ? '/setup' : '/decision', replace);
    return H.nav('/orders', replace);
  }

  /* ---------- K-01 Language ---------- */
  function language() {
    shell(`<div class="screen" style="min-height:100dvh;display:flex;flex-direction:column;justify-content:center">
      <div class="center"><img src="img/logo-sm.png" alt="homie" style="width:180px;margin:0 auto"></div>
      <h1 class="center mt24">Choose your language</h1><h1 class="center">अपनी भाषा चुनें</h1>
      <div class="col gap12 mt32"><button class="btn primary" style="height:64px;font-size:20px" data-l="en">English</button><button class="btn primary" style="height:64px;font-size:20px" data-l="hi">हिन्दी</button></div></div>`);
    $$('[data-l]').forEach(b => b.onclick = () => { LANG = b.dataset.l; H.store.set('homie.k.lang', LANG); if (S.user) H.api('PATCH', '/cook/me', { lang: LANG }); H.unlockAudio(); S.user ? routeByStatus(true) : H.nav('/join', true); });
  }

  /* ---------- chat engine (K-02, K-05) ---------- */
  function chatScreen(c) {
    S.chat = c;
    const draw = () => {
      const q = c.qs[c.i];
      const pct = c.progress ? c.progress() : null;
      shell(`<div class="screen"><div class="chathead">${pct ? `<div class="progress"><i style="width:${pct.n / 9 * 100}%"></i></div><div class="row between mt8"><span class="label green">${esc(c.title)}</span><span class="caption">${t('Step {n} of 9', { n: pct.n })}</span></div>` : `<div class="row mt8"><span class="label green">${esc(c.title)}</span></div>`}</div>
        <div class="chat" id="log">${c.log.map((m, j) => m.who === 'h' ? `<div class="hrow"><div class="av ${c.log[j - 1] && c.log[j - 1].who === 'h' ? 'blank' : ''}">${H.houseSVG('confirmed', 'xs', false).replace('class="house', 'style="width:24px;height:24px" class="house')}</div><div class="bub h" style="${m.fresh ? '' : 'animation:none'}">${m.html}</div></div>` : `<div class="bub me" data-q="${m.qi ?? ''}" style="${m.fresh ? '' : 'animation:none'}">${m.html}${m.qi != null && c.qs[m.qi] && !c.qs[m.qi].noEdit ? I('pencil-simple') : ''}</div>`).join('')}
        ${c.typing ? `<div class="hrow"><div class="av">${H.houseSVG('waiting', '', false).replace('class="house', 'style="width:24px;height:24px" class="house')}</div><div class="bub h typing"><i></i><i></i><i></i></div></div>` : ''}</div>
        <div class="composer ${c.typing || !q ? 'hidden' : ''}" id="comp"></div></div>`);
      c.log.forEach(m => m.fresh = false);
      $$('.bub.me[data-q]').forEach(b => b.onclick = () => { const qi = +b.dataset.q; if (isNaN(qi) || c.qs[qi].noEdit || c.typing) return; c.ret = c.ret ?? c.i; ask(qi); });
      if (!c.typing && q) composer(q);
      requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight));
    };
    const say = (txt) => c.log.push({ who: 'h', html: txt, fresh: true });
    const ask = async (i) => {
      c.i = i; const q = c.qs[i]; if (!q) return;
      if (q.skip && q.skip()) return ask(i + 1);
      c.typing = true; draw(); await new Promise(r => setTimeout(r, 600)); c.typing = false;
      const lines = [].concat(typeof q.say === 'function' ? q.say() : q.say);
      lines.forEach(l => say(l));
      if (q.save) c.persist && c.persist(i);
      if (q.auto) { draw(); await new Promise(r => setTimeout(r, 400)); return q.auto(); }
      draw();
    };
    const answer = async (value, display, extra) => {
      const q = c.qs[c.i];
      try { if (q.save) await q.save(value); }
      catch (e) { H.haptic('warning'); c.log.push({ who: 'h', html: esc(e.message), fresh: true }); draw(); return false; }
      c.log.push({ who: 'me', html: display, qi: c.i, fresh: true });
      if (q.after) [].concat(typeof q.after === 'function' ? q.after(value) : q.after).filter(Boolean).forEach(l => c.log.push({ who: 'h', html: l, fresh: true }));
      H.haptic('light');
      let next = q.next ? q.next(value) : c.i + 1;
      if (c.ret != null && !q.next) { next = c.ret; c.ret = null; }
      ask(next); return true;
    };
    c.say = say; c.ask = ask; c.answer = answer; c.draw = draw;
    const composer = q => {
      const el = $('#comp');
      const w = q.input;
      if (w === 'chips' || w === 'multi') {
        const sel = new Set(q.value ? [].concat(q.value()) : []);
        const opts = typeof q.options === 'function' ? q.options() : q.options;
        el.innerHTML = `<div class="chips wrap">${opts.map((o, j) => `<button class="chip big ${sel.has(o.v ?? o) ? 'on' : ''}" data-j="${j}">${o.html || esc(t(o.l ?? o))}</button>`).join('')}</div>${w === 'multi' ? `<button class="btn primary mt12" data-a="ok">${t('Done')}</button>` : ''}`;
        $$('[data-j]', el).forEach(b => b.onclick = () => {
          const o = opts[+b.dataset.j], v = o.v ?? o;
          if (w === 'chips') return answer(v, esc(t(o.l ?? o)));
          if (sel.has(v)) sel.delete(v); else { if (q.max && sel.size >= q.max) return H.toast(`Pick up to ${q.max}.`); sel.add(v); }
          b.classList.toggle('on');
        });
        if (w === 'multi') $('[data-a=ok]', el).onclick = () => { if (q.min && sel.size < q.min) return H.toast('Pick at least one.'); const arr = [...sel]; answer(arr, esc(arr.map(v => t((opts.find(o => (o.v ?? o) === v) || {}).l ?? v)).join(', ') || 'None')); };
      } else if (w === 'text') {
        el.innerHTML = `<div class="row"><input class="input grow" id="ti" maxlength="${q.max || 60}" placeholder="${esc(q.ph ? q.ph() : '')}" value="${esc(q.value ? q.value() || '' : '')}" ${q.type ? `inputmode="${q.type}"` : ''} autocapitalize="${q.nocap ? 'none' : 'sentences'}"><button class="btn primary" style="width:56px;padding:0" data-a="ok" aria-label="${t('Send')}">${I('paper-plane-right', 'fill')}</button></div>${q.help ? `<p class="caption mt8">${esc(t(q.help))}</p>` : ''}`;
        const inp = $('#ti', el); setTimeout(() => inp.focus(), 50);
        const go = () => { const v = inp.value.trim(); if (!v && !q.optional) return inp.classList.add('bad'); answer(v, esc(v)); };
        $('[data-a=ok]', el).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
      } else if (w === 'numpad') {
        let v = q.value ? String(q.value() || '') : '';
        el.innerHTML = `<div class="numdisp" id="nd"></div><div class="numpad mt8">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(x => `<button data-k="${x}" ${x === '✓' ? 'style="background:var(--green);color:var(--cream)"' : ''} aria-label="${x === '⌫' ? 'Delete' : x === '✓' ? 'Done' : x}">${x}</button>`).join('')}</div>`;
        const disp = () => $('#nd', el).textContent = (q.prefix || '') + (v || (q.hint || '').replace(/./g, '–'));
        disp();
        $$('[data-k]', el).forEach(b => b.onclick = () => {
          const k = b.dataset.k;
          if (k === '⌫') v = v.slice(0, -1);
          else if (k === '✓') { const err = q.check && q.check(v); if (err) { H.toast(t(err)); H.haptic('warning'); return; } answer(v, esc((q.prefix || '') + (q.show ? q.show(v) : v))); return; }
          else if (v.length < (q.len || 10)) v += k;
          disp(); H.haptic('light');
        });
      } else if (w === 'otp') {
        el.innerHTML = `<div class="otp" id="otpb"></div>${H.devHint(S.devCode)}<p class="center mt8" id="rs"></p>`;
        const box = H.otpBoxes($('#otpb', el), async code => { const ok = await answer(code, '••••••'); if (!ok) box.clear(); });
        let s = 30; const rs = $('#rs', el);
        const tk = () => { if (!rs.isConnected) return clearInterval(iv); rs.innerHTML = s > 0 ? `<span class="caption">${t('Send the code again')} · 0:${String(s).padStart(2, '0')}</span>` : `<button class="btn text" data-a="re">${t('Send the code again')}</button>`; if (s <= 0) { clearInterval(iv); $('[data-a=re]', el).onclick = async () => { const r = await H.api('POST', '/auth/otp', { phone: S.phone, role: 'cook', resend: true }); S.devCode = r.devCode; draw(); }; } s--; };
        const iv = setInterval(tk, 1000); tk();
      } else if (w === 'photo') {
        el.innerHTML = `<div class="row">${q.skippable ? `<button class="btn secondary grow" data-a="skip">${t('Skip for now')}</button>` : ''}<button class="btn primary grow" data-a="cam">${I('camera')} ${t('Take photo')}</button></div>`;
        $('[data-a=cam]', el).onclick = async () => {
          const img = await H.camera({ title: q.camTitle ? t(q.camTitle) : t('Take photo'), overlay: q.overlay ? t(q.overlay) : null, ring: q.ring, front: q.front, pdf: q.pdf });
          if (!img) return;
          if (q.checkImg) { const bad = await q.checkImg(img); if (bad) { c.log.push({ who: 'h', html: esc(t(bad)), fresh: true }); draw(); return; } }
          answer(img, img.startsWith('data:application/pdf') ? `${I('file-pdf')} PDF` : `<img src="${img}" alt="">`);
        };
        const sk = $('[data-a=skip]', el); if (sk) sk.onclick = () => answer(null, esc(t('Skip for now')));
      } else if (w === 'stepper') {
        let v = q.value ? q.value() : 10;
        el.innerHTML = `<div class="row between"><div class="stepper"><button data-m="-">−</button><span id="sv">${v}</span><button data-m="+">+</button></div><button class="btn primary" style="width:auto" data-a="ok">${t('Done')}</button></div><p class="caption mt8">${esc(t(q.help || ''))}</p>`;
        $$('[data-m]', el).forEach(b => b.onclick = () => { v = Math.max(1, Math.min(200, v + (b.dataset.m === '+' ? 1 : -1))); $('#sv', el).textContent = v; });
        $('[data-a=ok]', el).onclick = () => answer(v, String(v));
      } else if (w === 'custom') q.ui(el, answer);
    };
    return { start: (i) => { draw(); ask(i || 0); } };
  }

  /* ---------- K-02 Onboarding chat ---------- */
  async function join() {
    const k = () => S.k || {};
    const pd = () => ({ n: [1, 2, 2, 3, 4, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9][S.chat.i] || 9 });
    const qs = [
      { say: () => t("Namaste! 🙏 I'm Homie. Let's set up your kitchen. It takes about 5 minutes."), input: 'chips', options: ["Let's start"], noEdit: true },
      { say: () => t("What's your mobile number?"), input: 'numpad', len: 10, hint: '9876543210', check: v => v.length === 10 ? null : 'Enter a 10-digit mobile number.', show: v => v.replace(/(\d{5})(\d{5})/, '$1 $2'),
        save: async v => { S.phone = v; const r = await H.api('POST', '/auth/otp', { phone: v, role: 'cook' }); S.devCode = r.devCode; } },
      { say: () => t("I've sent a 6-digit code to {phone}. Type it here.", { phone: masked(S.phone) }), input: 'otp', noEdit: true,
        save: async code => {
          try { const r = await H.api('POST', '/auth/verify', { phone: S.phone, code, role: 'cook' }); H.setToken(r.token); S.user = r.user; }
          catch (e) { if (e.data && e.data.devCode) S.devCode = e.data.devCode; throw new Error(e.status === 400 && /match/.test(e.message) ? t("That code didn't match. Please try again.") : e.message); }
          await loadK(); afterLogin();
          if (S.k.status !== 'draft') { setTimeout(() => routeByStatus(true), 300); throw Object.assign(new Error(t('Welcome back, {name}. Let\'s carry on.', { name: S.k.firstName || '' })), { silent: true }); }
          if (S.k.chatStep > 3) { S.resumeAt = S.k.chatStep; }
          await H.api('PATCH', '/cook/me', { lang: LANG });
        }, next: () => S.resumeAt || 3, after: () => S.resumeAt ? t('Welcome back, {name}. Let\'s carry on.', { name: esc(S.k.firstName) }) : null },
      { say: () => t("Thank you. What's your first name?"), input: 'text', max: 30, value: () => k().firstName, save: async v => { S.k = await H.api('PATCH', '/cook/me', { firstName: v, chatStep: 4 }); } },
      { say: () => t('Nice to meet you, {name}. What should customers call you?', { name: esc(k().firstName) }), input: 'chips',
        options: () => { const n = k().firstName; return [`${n} aunty`, `${n} didi`, `${n} bhaiya`, `${n} uncle`].map(x => ({ v: x, l: x })).concat([{ v: n, l: `Just ${n}` }]); },
        save: async v => { S.k = await H.api('PATCH', '/cook/me', { title: v, chatStep: 5 }); } },
      { say: () => t("What's your kitchen called?"), input: 'text', max: 40, ph: () => `For example: ${k().firstName || 'Lakshmi'}'s Kitchen`, value: () => k().kitchenName, save: async v => { S.k = await H.api('PATCH', '/cook/me', { kitchenName: v, chatStep: 6 }); } },
      { say: () => t('Where is your kitchen? Customers will pick up their food here.'), input: 'custom', ui: addressUI, save: async v => { S.k = await H.api('PATCH', '/cook/me', { address: v, chatStep: 7 }); } },
      { say: () => t('Is this right? {address}', { address: esc([k().address.flat, k().address.landmark, k().address.area, k().address.city].filter(Boolean).join(', ')) }), input: 'chips', options: [{ v: 'yes', l: "Yes, that's right" }, { v: 'change', l: 'Change' }],
        next: v => v === 'change' ? 6 : 8, after: v => v === 'yes' ? t('Customers only see your area until they order. We share your exact address after you accept an order.') : null, save: async v => { if (v === 'yes') await H.api('PATCH', '/cook/me', { chatStep: 8 }); } },
      { say: () => t('Which home food do you cook best?'), input: 'multi', max: 2, min: 1, options: CUISINES, value: () => k().cuisines, save: async v => { S.k = await H.api('PATCH', '/cook/me', { cuisines: v, chatStep: 9 }); } },
      { say: () => t('Is your food veg, non-veg or both?'), input: 'chips', options: [{ v: 'veg', l: 'Only veg', html: `${H.vegMark(true)} ${t('Only veg')}` }, { v: 'both', l: 'Veg and non-veg', html: `${H.vegMark(true)}${H.vegMark(false)} ${t('Veg and non-veg')}` }], save: async v => { S.k = await H.api('PATCH', '/cook/me', { vegType: v, chatStep: 10 }); } },
      { say: () => t('Please send a photo of your FSSAI licence or registration.'), input: 'photo', overlay: 'Keep the paper flat, in good light. We must be able to read the number.', pdf: true, checkImg: readable, save: async v => { S.k = await H.api('PATCH', '/cook/me', { fssaiPhoto: v, chatStep: 11 }); } },
      { say: () => t('Can you type the 14-digit number too?'), input: 'numpad', len: 14, hint: '12345678901234', check: v => v.length === 14 ? null : 'The number should have 14 digits.', value: () => k().fssaiNumber, save: async v => { S.k = await H.api('PATCH', '/cook/me', { fssaiNumber: v, chatStep: 12 }); } },
      { say: () => t('Last one. A photo of you, so customers know who is cooking for them.'), input: 'photo', front: true, ring: true, after: () => t('A photo of your kitchen helps too. You can add it later.'), save: async v => { S.k = await H.api('PATCH', '/cook/me', { facePhoto: v, chatStep: 13 }); } },
      { say: () => [t("Here's what I have, {name}.", { name: esc(k().firstName) }), summaryCard()], input: 'custom', noEdit: true, ui: (el, ans) => {
          el.innerHTML = `<button class="btn primary" data-a="send">${t('Send for checking')}</button>`;
          $('[data-a=send]', el).onclick = e => H.busy(e.target, () => ans(true, esc(t('Send for checking'))));
          $$('#log [data-ch]').forEach(b => b.onclick = () => { S.chat.ret = 13; S.chat.ask(+b.dataset.ch); });
        }, save: async () => { S.k = await H.api('POST', '/cook/submit'); }, after: () => t("Thank you, {name}! 🙏 We're checking your papers. It usually takes a day. We'll message you on WhatsApp and SMS the moment it's done.", { name: esc(k().firstName) }) },
      { say: () => [], auto: () => setTimeout(() => H.nav('/waiting', true), 1800) }
    ];
    const c = { title: 'Homie', qs, log: [], i: 0, progress: pd };
    const ch = chatScreen(c);
    if (S.user && S.k && S.k.status === 'draft') { c.log.push({ who: 'h', html: t('Welcome back, {name}. Let\'s carry on.', { name: esc(S.k.firstName || '') }) }); ch.start(Math.max(3, S.k.chatStep || 3)); }
    else ch.start(0);
  }
  function summaryCard() {
    const k = S.k, a = k.address;
    const line = (l, v, qi) => `<div class="row between mt8" style="gap:8px"><div class="grow"><div class="caption">${l}</div><div>${v}</div></div><button class="btn text" style="height:40px" data-ch="${qi}">${t('Change')}</button></div>`;
    return `<div>${line('Kitchen', esc(k.kitchenName), 5)}${line('Address', esc([a.flat, a.landmark, a.area, a.city].filter(Boolean).join(', ')), 6)}${line('Home food', esc((k.cuisines || []).join(', ')), 8)}
      ${line('FSSAI', `<img src="${esc(k.fssaiPhoto)}" alt="FSSAI" style="max-width:90px;border-radius:8px" onerror="this.replaceWith('PDF')"> ${esc(k.fssaiNumber)}`, 10)}${line('Your photo', `<img src="${esc(k.facePhoto)}" alt="" style="width:56px;height:56px;border-radius:56px;object-fit:cover">`, 12)}</div>`;
  }
  function readable(img) {
    return new Promise(res => {
      if (img.startsWith('data:application/pdf')) return res(null);
      const im = new Image(); im.onload = () => {
        if (im.width < 300 && im.height < 300) return res("We couldn't read that photo. Try again in better light.");
        const c = document.createElement('canvas'); c.width = 40; c.height = 40; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 40, 40);
        const d = x.getImageData(0, 0, 40, 40).data; let s = 0, s2 = 0; for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; s += l; s2 += l * l; }
        const n = d.length / 4, m = s / n, sd = Math.sqrt(s2 / n - m * m);
        res(m < 45 || sd < 8 ? "We couldn't read that photo. Try again in better light." : null);
      }; im.onerror = () => res(null); im.src = img;
    });
  }
  function addressUI(el, ans) {
    const a = Object.assign({ flat: '', landmark: '', area: '', city: '', lat: null, lng: null }, (S.k && S.k.address) || {});
    el.innerHTML = `<div class="map" id="map"><div class="center body" style="padding-top:70px" id="mapmsg">${a.lat ? esc(a.area + ', ' + a.city) : 'Tap "Use my location" or search your area'}</div></div>
      <div class="row mt8"><button class="btn secondary grow" data-a="gps">${I('crosshair')} ${t('Use my location')}</button></div>
      <div class="field" style="margin-top:8px"><input class="input" id="area" placeholder="Search your area" value="${esc(a.area)}" autocomplete="off"><div id="sg"></div></div>
      <div class="field" style="margin-top:8px"><input class="input" id="flat" placeholder="${esc(t('Flat or house number'))}" value="${esc(a.flat)}"></div>
      <div class="field" style="margin-top:8px"><input class="input" id="lm" placeholder="${esc(t('Landmark (optional)'))}" value="${esc(a.landmark)}"></div>
      <button class="btn primary mt12" data-a="ok">${t('Done')}</button>`;
    let map = null, mk = null;
    const setPin = (lat, lng, label) => {
      a.lat = lat; a.lng = lng;
      if (window.L) {
        if (!map) { $('#mapmsg', el) && $('#mapmsg', el).remove(); map = L.map($('#map', el), { zoomControl: false, attributionControl: false }).setView([lat, lng], 16); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map); mk = L.marker([lat, lng], { draggable: true }).addTo(map); mk.on('dragend', () => { const p = mk.getLatLng(); a.lat = p.lat; a.lng = p.lng; locate(); }); }
        else { map.setView([lat, lng], 16); mk.setLatLng([lat, lng]); }
      } else $('#mapmsg', el).textContent = (label || '') + ` (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    };
    const locate = async () => { const r = await H.api('POST', '/locate', { lat: a.lat, lng: a.lng }); a.city = r.city || a.city; if (!a.area || a.area === 'your area') a.area = r.area; $('#area', el).value = a.area; };
    if (a.lat) setPin(a.lat, a.lng, a.area);
    $('[data-a=gps]', el).onclick = e => {
      if (!navigator.geolocation) return H.toast('Your location is off. Turn it on, or type your area instead.');
      e.target.classList.add('loading');
      navigator.geolocation.getCurrentPosition(async p => { e.target.classList.remove('loading'); a.area = ''; setPin(p.coords.latitude, p.coords.longitude); await locate(); }, () => { e.target.classList.remove('loading'); H.toast('Your location is off. Turn it on, or type your area instead.'); }, { timeout: 10000 });
    };
    let tm = null;
    $('#area', el).oninput = e => { clearTimeout(tm); const v = e.target.value.trim(); a.area = v; tm = setTimeout(async () => {
      if (v.length < 2) return $('#sg', el).innerHTML = '';
      const list = await H.api('GET', '/localities?q=' + encodeURIComponent(v));
      $('#sg', el).innerHTML = list.map((l, i) => `<button class="listrow" data-i="${i}">${I('map-pin')}<span class="label grow">${esc(l.area)}, ${esc(l.city)}</span></button>`).join('');
      $$('#sg [data-i]', el).forEach(b => b.onclick = () => { const l = list[+b.dataset.i]; a.area = l.area; a.city = l.city; $('#area', el).value = l.area; $('#sg', el).innerHTML = ''; setPin(l.lat + (Math.random() - .5) * .004, l.lng + (Math.random() - .5) * .004, l.area); });
    }, 200); };
    $('[data-a=ok]', el).onclick = () => {
      a.flat = $('#flat', el).value.trim(); a.landmark = $('#lm', el).value.trim(); a.area = $('#area', el).value.trim() || a.area;
      if (!a.flat) return $('#flat', el).classList.add('bad');
      if (!a.lat || !a.city) return H.toast('Use your location, or pick your area from the list.');
      ans(a, esc([a.flat, a.landmark, a.area].filter(Boolean).join(', ')));
    };
  }

  /* ---------- K-03 Waiting ---------- */
  async function waiting() {
    await loadK(); if (S.k.status !== 'in_review') return routeByStatus(true);
    shell(`<div class="screen" style="padding-top:32px">${H.houseSVG('waiting')}<h1 class="center">${t("We're checking your papers")}</h1><p class="bodyL center mt8">${t("It usually takes a day. We'll message you the moment it's done.")}</p>
      <div class="steps" style="margin-top:32px"><div class="bar" style="width:calc(50% - 12px)"></div><div class="st on"><i></i>${t('Sent')}</div><div class="st on"><i></i>${t('Being checked')}</div><div class="st"><i></i>${t('Decision')}</div></div>
      <a class="btn secondary mt32" href="https://wa.me/919000000001?text=${encodeURIComponent('Hi Homie, I sent my kitchen for checking.')}" target="_blank" rel="noopener">${I('whatsapp-logo')} ${t('Message us on WhatsApp')}</a>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" class="mt16"><button class="btn text" style="width:100%" data-a="lang">${I('translate')} ${t('Language')}</button><button class="btn text" style="width:100%" data-a="out">${t('Log out')}</button></div></div>`);
    $('[data-a=lang]').onclick = () => H.nav('/lang'); $('[data-a=out]').onclick = logout;
    refreshFn = async () => { await loadK(); if (S.k.status !== 'in_review') routeByStatus(true); };
    every(20000, refreshFn);
  }

  /* ---------- K-04 Decision ---------- */
  async function decision() {
    await loadK();
    if (S.k.status === 'approved') {
      shell(`<div class="screen" style="padding-top:32px">${H.houseSVG('confirmed')}<h1 class="center">${t("You're approved, {name}!", { name: esc(S.k.firstName) })}</h1><p class="bodyL center mt8">${t("Let's set up your menu.")}</p><div class="sticky"><button class="btn primary" data-a="go">${t('Set up my kitchen')}</button></div></div>`);
      H.play('homie_tap'); H.haptic('success');
      $('[data-a=go]').onclick = async () => { S.k = await H.api('PATCH', '/cook/me', { setupStep: 1 }); H.nav('/setup'); };
      return;
    }
    if (S.k.status !== 'rejected') return routeByStatus(true);
    const jump = { 'FSSAI photo not clear': 10, "Name or number doesn't match": 11, 'Licence expired': 10, 'Address not verified': 6 }[S.k.rejectReason] || 10;
    shell(`<div class="screen" style="padding-top:32px">${H.houseSVG('declined', '', true)}<h1 class="center">${t("We couldn't approve this yet")}</h1>
      <div class="card mt16" style="background:var(--tint-pink);box-shadow:none"><div class="label err">Reason: ${esc(S.k.rejectText)}</div></div>
      <p class="bodyL center mt16">${t('Please fix it and send it again. It takes two minutes.')}</p>
      <div class="col mt24"><button class="btn primary" data-a="fix">${t('Fix and send again')}</button><a class="btn secondary" href="https://wa.me/919000000001" target="_blank" rel="noopener">${I('whatsapp-logo')} ${t('Message us on WhatsApp')}</a></div></div>`);
    $('[data-a=fix]').onclick = async () => { S.k = await H.api('PATCH', '/cook/me', { chatStep: jump }); S.k.status = 'draft'; S.k.chatStep = jump; H.nav('/join'); };
  }

  /* ---------- K-05 Set-up chat ---------- */
  async function setup() {
    await loadK(); if (S.k.status !== 'approved' && !['live', 'paused'].includes(S.k.status)) return routeByStatus(true);
    let d = {};
    const name = () => esc(S.k.firstName);
    const dishes = () => S.k.dishes || [];
    const meals = () => [...new Set(dishes().flatMap(x => x.meals))];
    const SLOTS = [['lunch', '12:30', '13:30'], ['lunch', '13:30', '14:30'], ['dinner', '19:30', '20:30'], ['dinner', '20:30', '21:30']];
    const timePick = (el, ans, meal) => {
      el.innerHTML = `<div class="row"><select class="input grow" id="day"><option value="prev">Night before</option><option value="same" ${meal === 'dinner' ? 'selected' : ''}>Same day</option></select><input type="time" class="input grow" id="tm" value="${meal === 'dinner' ? '16:00' : '21:00'}"></div><button class="btn primary mt8" data-a="ok">${t('Done')}</button>`;
      $('[data-a=ok]', el).onclick = () => { const v = { day: $('#day', el).value, time: $('#tm', el).value }; ans(v, `${v.day === 'prev' ? 'Night before' : 'Same day'}, ${H.fmtTime(v.time)}`); };
    };
    const qs = [
      { say: () => t("Welcome back, {name}! Let's add your first plate.", { name: name() }), auto: () => S.chat.ask(1) },
      /*1 a*/ { say: () => t('Take a photo of your dish from above, in daylight.'), input: 'photo', ring: true, overlay: 'Frame your plate here', camTitle: 'Frame your plate here', save: v => { d = { photo: v }; } },
      /*2 b*/ { say: () => t("What's it called?"), input: 'text', max: 60, ph: () => 'For example: Rasam rice with beans poriyal', save: v => { d.name = v; } },
      /*3 c*/ { say: () => t('What comes in one plate?'), input: 'text', max: 80, ph: () => 'For example: 1 bowl rice, 1 cup rasam, 1 poriyal, 1 papad', save: v => { d.desc = v; } },
      /*4 d*/ { say: () => t('Veg or non-veg?'), input: 'chips', options: [{ v: true, l: 'Veg', html: `${H.vegMark(true)} Veg` }, { v: false, l: 'Non-veg', html: `${H.vegMark(false)} Non-veg` }], skip: () => { if (S.k.vegType === 'veg') { d.veg = true; return true; } }, save: v => { d.veg = v; } },
      /*5 e*/ { say: () => t("What's the price for one plate?"), input: 'numpad', len: 4, prefix: '₹', hint: '70', check: v => +v > 0 ? null : 'Enter a price.', save: v => { d.price = +v; } },
      /*6 f*/ { say: () => t('How many plates can you cook each day?'), input: 'stepper', help: 'Start small. You can change this any day.', value: () => 10, save: v => { d.capacity = v; } },
      /*7 g*/ { say: () => t('Which meal is this for?'), input: 'multi', min: 1, options: [{ v: 'lunch', l: 'Lunch' }, { v: 'dinner', l: 'Dinner' }], save: v => { d.meals = v; } },
      /*8 h*/ { say: () => t('Want to give choices?'), input: 'custom', ui: (el, ans) => {
          const opts = ['Spice level', 'No onion or garlic', 'Less oil', 'Extra roti +₹10', 'Add my own']; const sel = new Set(); const own = [];
          el.innerHTML = `<div class="chips wrap">${opts.map((o, j) => `<button class="chip big" data-j="${j}">${esc(o)}</button>`).join('')}</div><div id="own" class="hidden mt8"><div class="row"><input class="input grow" id="on" placeholder="Extra name, e.g. Extra rice"><input class="input" style="width:96px" id="op" inputmode="numeric" placeholder="₹"></div><button class="btn secondary mt8" data-a="addown">Add</button><div id="ol" class="body mt4"></div></div><button class="btn primary mt12" data-a="ok">${t('Done')}</button>`;
          $$('[data-j]', el).forEach(b => b.onclick = () => { const o = opts[+b.dataset.j]; if (o === 'Add my own') { $('#own', el).classList.toggle('hidden'); return; } sel.has(o) ? sel.delete(o) : sel.add(o); b.classList.toggle('on'); });
          $('[data-a=addown]', el).onclick = () => { const n = $('#on', el).value.trim(), p = +$('#op', el).value; if (!n || !(p >= 0)) return; own.push({ name: n, price: p }); $('#ol', el).textContent = own.map(x => `${x.name} +₹${x.price}`).join(' · '); $('#on', el).value = ''; $('#op', el).value = ''; };
          $('[data-a=ok]', el).onclick = () => ans({ sel: [...sel], own }, esc([...sel, ...own.map(x => `${x.name} +₹${x.price}`)].join(', ') || 'No choices'));
        }, save: async v => {
          d.options = { spice: v.sel.includes('Spice level'), noOnion: v.sel.includes('No onion or garlic'), noGarlic: v.sel.includes('No onion or garlic'), lessOil: v.sel.includes('Less oil'), extras: (v.sel.includes('Extra roti +₹10') ? [{ name: 'Extra roti', price: 10 }] : []).concat(v.own) };
          await H.api('POST', '/cook/dishes', d); await loadK(); await H.api('PATCH', '/cook/me', { setupStep: 9 });
        } },
      /*9 i*/ { say: () => t('Plate added! 🍛 Want to add another?'), input: 'chips', noEdit: true, options: [{ v: 'more', l: 'Add another plate' }, { v: 'enough', l: "That's enough for now" }], next: v => v === 'more' ? 1 : 10 },
      /*10 j*/ { say: () => t('When should orders close for lunch?'), skip: () => !meals().includes('lunch'), input: 'custom', ui: (el, ans) => {
          el.innerHTML = `<div class="chips wrap"><button class="chip big" data-v="prev|21:00">Night before, 9 pm</button><button class="chip big" data-v="same|08:00">Same day, 8 am</button><button class="chip big" data-v="pick">Choose a time</button></div>`;
          $$('[data-v]', el).forEach(b => b.onclick = () => { if (b.dataset.v === 'pick') return timePick(el, ans, 'lunch'); const [day, time] = b.dataset.v.split('|'); ans({ day, time }, esc(b.textContent)); });
        }, save: async v => { S.k = await H.api('PATCH', '/cook/me', { cutoffs: Object.assign({}, S.k.cutoffs, { lunch: v }), setupStep: 11 }); } },
      /*11 j2*/ { say: () => meals().includes('lunch') ? t('And for dinner?') : t('When should orders close for dinner?'), skip: () => !meals().includes('dinner'), input: 'custom', ui: (el, ans) => {
          el.innerHTML = `<div class="chips wrap"><button class="chip big" data-v="same|15:00">Same day, 3 pm</button><button class="chip big" data-v="same|17:00">Same day, 5 pm</button><button class="chip big" data-v="pick">Choose a time</button></div>`;
          $$('[data-v]', el).forEach(b => b.onclick = () => { if (b.dataset.v === 'pick') return timePick(el, ans, 'dinner'); const [day, time] = b.dataset.v.split('|'); ans({ day, time }, esc(b.textContent)); });
        }, save: async v => { S.k = await H.api('PATCH', '/cook/me', { cutoffs: Object.assign({}, S.k.cutoffs, { dinner: v }), setupStep: 12 }); } },
      /*12 k*/ { say: () => t('When can customers pick up?'), input: 'custom', ui: (el, ans) => {
          const avail = SLOTS.filter(s => meals().includes(s[0])); const sel = new Set(), own = [];
          el.innerHTML = `<div class="chips wrap">${avail.map((s, j) => `<button class="chip big" data-j="${j}">${H.fmtSlot(s[1], s[2])}</button>`).join('')}<button class="chip big" data-a="own">Add my own</button></div><div id="ow" class="hidden mt8"><div class="row">${meals().length > 1 ? '<select class="input" id="om" style="width:110px"><option value="lunch">Lunch</option><option value="dinner">Dinner</option></select>' : ''}<input type="time" class="input grow" id="os" value="12:00"><input type="time" class="input grow" id="oe" value="13:00"></div><button class="btn secondary mt8" data-a="add">Add</button><div class="body mt4" id="ol"></div></div><button class="btn primary mt12" data-a="ok">${t('Done')}</button>`;
          $$('[data-j]', el).forEach(b => b.onclick = () => { const j = +b.dataset.j; sel.has(j) ? sel.delete(j) : sel.add(j); b.classList.toggle('on'); });
          $('[data-a=own]', el).onclick = () => $('#ow', el).classList.toggle('hidden');
          $('[data-a=add]', el).onclick = () => { const st = $('#os', el).value, en = $('#oe', el).value; if (!st || !en || st >= en) return H.toast('The end time should be after the start.'); const m = $('#om', el) ? $('#om', el).value : meals()[0]; own.push([m, st, en]); $('#ol', el).textContent = own.map(x => H.fmtSlot(x[1], x[2])).join(' · '); };
          $('[data-a=ok]', el).onclick = () => { const all = [...sel].map(j => avail[j]).concat(own); if (!meals().every(m => all.some(s => s[0] === m))) return H.toast('Add at least one pickup time for each meal.'); ans(all, esc(all.map(s => H.fmtSlot(s[1], s[2])).join(', '))); };
        }, save: async v => { S.k = await H.api('PATCH', '/cook/me', { slots: v.map(s => ({ meal: s[0], start: s[1], end: s[2] })), setupStep: 13 }); } },
      /*13 l*/ { say: () => t('How should customers pay you?'), input: 'text', max: 50, nocap: true, ph: () => 'yourname@okaxis', help: "We'll send your earnings to this UPI ID every week.", value: () => S.k.upi, save: async v => { S.k = await H.api('PATCH', '/cook/me', { upi: v, setupStep: 14 }); } },
      /*14 m*/ { say: () => t('Should customers call this number if they need you?'), input: 'chips', options: () => [{ v: 'same', l: `Yes, use ${masked(S.k.phone)}` }, { v: 'other', l: 'Use another number' }], next: v => v === 'other' ? 15 : 16, save: async v => { if (v === 'same') S.k = await H.api('PATCH', '/cook/me', { contactPhone: S.k.phone, setupStep: 16 }); } },
      /*15*/ { say: () => t("What's your mobile number?"), input: 'numpad', len: 10, check: v => v.length === 10 ? null : 'Enter a 10-digit mobile number.', save: async v => { S.k = await H.api('PATCH', '/cook/me', { contactPhone: v, setupStep: 16 }); } },
      /*16 n*/ { say: () => t('Add a photo of your kitchen. It builds trust.'), input: 'photo', skippable: true, save: async v => { if (v) S.k = await H.api('PATCH', '/cook/me', { kitchenPhoto: v }); await H.api('PATCH', '/cook/me', { setupStep: 17 }); } },
      /*17 o*/ { say: () => t("You're ready, {name}!", { name: name() }), input: 'custom', noEdit: true, ui: async (el) => {
          await loadK(); const miss = S.k.liveReady;
          const jump = { 'your first plate': 1, 'pickup times': 12, 'kitchen timings': 10, 'your UPI ID': 13 }[miss];
          el.innerHTML = miss ? `<button class="btn primary" data-a="fix">Finish ${esc(miss)} first</button>` : `<button class="btn accent" data-a="open">${t('Open my kitchen')}</button>`;
          if (miss) $('[data-a=fix]', el).onclick = () => { S.chat.ret = 17; S.chat.ask(jump); };
          else $('[data-a=open]', el).onclick = e => H.busy(e.target, async () => {
            try { S.k = await H.api('POST', '/cook/golive'); H.play('homie_tap', true); H.haptic('success'); H.toast(t('Your kitchen is open. Customers nearby can see you now.')); H.nav('/orders', true); } catch (x) { H.err(x); }
          });
        } }
    ];
    const c = { title: S.k.kitchenName, qs, log: [], i: 0 };
    const ch = chatScreen(c);
    const step = S.k.setupStep || 1;
    if (step > 1 && step < 99) { c.log.push({ who: 'h', html: t('Welcome back, {name}. Let\'s carry on.', { name: name() }) }); ch.start(step === 9 ? 9 : Math.min(step, 17)); }
    else ch.start(dishes().length && step >= 99 ? 1 : 0);
  }

  /* ---------- K-06 Orders home ---------- */
  function kToggle() { const open = S.k.isOpen && !S.k.pausedUntil && S.k.status === 'live'; return `<button class="toggle-k ${open ? 'on' : ''}" data-a="ktog" aria-label="Kitchen ${open ? 'open' : 'closed'}">${t(open ? 'Open' : 'Closed')} ${H.houseSVG(open ? 'confirmed' : 'waiting', 'h', false).replace('class="house', 'style="width:28px;height:28px" class="house')}</button>`; }
  function wireToggle(a) {
    const b = $('[data-a=ktog]', a); if (!b) return;
    b.onclick = async () => {
      if (S.k.status !== 'live') return H.toast(S.k.status === 'suspended' ? 'Your kitchen is suspended. Message us on WhatsApp.' : 'Homie has paused your kitchen. Message us on WhatsApp.');
      const open = S.k.isOpen && !S.k.pausedUntil;
      if (open) { const v = await H.dialog({ title: t('Close kitchen') + '?', sub: t("Close your kitchen? New orders will stop. Orders you've already accepted stay."), buttons: [{ label: t('Close kitchen'), value: 1, kind: 'danger' }, { label: t('Keep open'), value: 0, kind: 'secondary' }] }); if (!v) return; }
      S.k = await H.api('POST', '/cook/toggle', { open: !open }); if (!open) { H.toast(t('Your kitchen is open. Customers nearby can see you now.')); H.haptic('success'); }
      refreshFn && refreshFn();
    };
  }
  async function orders() {
    await loadK(); if (!['live', 'paused', 'suspended'].includes(S.k.status)) return routeByStatus(true);
    const today = H.C.dateKey(H.now()), date = S.day === 'today' ? today : H.C.addDays(today, 1);
    const d = await H.api('GET', '/cook/orders?date=' + date);
    S.waitingCount = d.needReply.length;
    const live = d.orders.filter(o => !['declined', 'expired', 'cancelled'].includes(o.status));
    const toCook = live.filter(o => ['confirmed', 'cooking'].includes(o.status));
    const ready = live.filter(o => o.status === 'ready');
    const done = d.orders.filter(o => ['collected', 'missed', 'declined', 'expired', 'cancelled'].includes(o.status));
    const groups = {}; toCook.forEach(o => { const key = o.meal + '|' + o.slot.start; (groups[key] = groups[key] || { meal: o.meal, label: o.slotLabel, n: 0, cooking: false }).n += o.items.reduce((a, i) => a + i.qty, 0); if (o.status === 'cooking') groups[key].cooking = true; });
    const doneLabel = { collected: ['Collected', 'green'], missed: ['No-show', 'pink'], declined: ["Can't do it", 'grey'], expired: ['Expired', 'pink'], cancelled: ['Cancelled', 'grey'] };
    shell(`<div class="screen"><div class="topbar" style="padding-left:16px"><h2 class="grow ellipsis">${t('Hello, {name}', { name: esc(S.k.title || S.k.firstName) })}</h2>${kToggle()}<button class="iconbtn" data-a="bell" aria-label="Notifications">${I('bell')}${S.notes.some(n => !n.read) ? '<span class="dot"></span>' : ''}</button></div>
      ${S.k.status === 'suspended' ? `<div class="band pink mb12">${I('warning-circle')} Your kitchen is suspended. Message us on WhatsApp.</div>` : S.k.status === 'paused' ? `<div class="band mb12">${I('pause-circle')} Homie has paused your kitchen. Message us on WhatsApp.</div>` : S.k.pausedUntil ? `<div class="band mb12">${I('pause-circle')} Your kitchen is paused${S.k.pausedUntil !== 'indefinite' ? ' until ' + esc(H.dayLabel(S.k.pausedUntil)) : ''}.</div>` : ''}
      <div class="chips"><button class="chip big ${S.day === 'today' ? 'on' : ''}" data-day="today">${t('Today')}</button><button class="chip big ${S.day === 'tomorrow' ? 'on' : ''}" data-day="tomorrow">${t('Tomorrow')}</button></div>
      <div class="band mt12">${t(d.plates === 1 ? '{n} plate booked · {m} need your reply' : '{n} plates booked · {m} need your reply', { n: d.plates, m: d.needReply.length })}</div>
      ${d.needReply.length ? `<div class="section"><h2 class="row">${t('Needs your reply')} <span style="width:10px;height:10px;border-radius:10px;background:var(--heart);display:inline-block"></span></h2><div class="col gap12 mt12">${d.needReply.map(swipeCard).join('')}</div></div>` : ''}
      ${Object.keys(groups).length ? `<div class="section"><h2>${t('To cook')}</h2><div class="card mt12" style="padding:0 16px">${Object.entries(groups).sort().map(([key, g]) => `<button class="listrow" data-prep="${g.meal}"><div class="grow"><div class="label" style="font-size:16px">${esc(g.label)} · ${g.n} ${g.n === 1 ? 'plate' : 'plates'}</div><div class="caption">${g.cooking ? 'Kitchen closed. Time to cook.' : `Orders close at ${H.fmtTime(d.cutoffs[g.meal])}`}</div></div>${I('caret-right')}</button>`).join('')}</div></div>` : ''}
      ${ready.length ? `<div class="section"><h2>${t('Ready for pickup')}</h2><div class="col gap12 mt12">${ready.map(o => `<div class="card tap" data-hand="${o.id}"><div class="row between"><h3>${esc(o.customerName)}</h3>${o.arrivedAt ? `<span class="pill sun">${I('hand-waving')} ${t('Here now')}</span>` : `<span class="body">${esc(o.slotLabel)}</span>`}</div><div class="body mt4">${esc(o.items.map(i => i.qty + ' × ' + i.name).join(', '))}</div></div>`).join('')}</div></div>` : ''}
      ${done.length ? `<div class="section"><h2>${t('Done')}</h2><div class="card mt12" style="padding:0 16px">${done.map(o => `<div class="listrow" style="cursor:default"><div class="grow"><div class="label">${esc(o.customerName)}</div><div class="caption">${esc(o.items.map(i => i.qty + ' × ' + i.name).join(', '))}</div></div><span class="pill ${doneLabel[o.status][1]}">${doneLabel[o.status][0]}</span></div>`).join('')}</div></div>` : ''}
      ${!d.orders.length && !d.needReply.length ? `<div class="empty">${H.ill('thali')}<h2>${t('No orders yet.')}</h2><p class="body">${t('Share your menu to get the first one.')}</p><button class="btn primary mt16" data-a="share" style="width:auto">${I('whatsapp-logo')} ${t('Share my menu')}</button></div>` : ''}
      </div>`, '/orders');
    const a = app(); wireToggle(a);
    $('[data-a=bell]', a).onclick = openNotes;
    $$('[data-day]', a).forEach(b => b.onclick = () => { S.day = b.dataset.day; render(orders); });
    $$('[data-prep]', a).forEach(b => b.onclick = () => H.nav(`/prep/${date}/${b.dataset.prep}`));
    $$('[data-hand]', a).forEach(b => b.onclick = () => H.nav('/handover/' + b.dataset.hand));
    const sh = $('[data-a=share]', a); if (sh) sh.onclick = shareMenu;
    d.needReply.forEach(o => wireSwipe(o));
    every(1000, () => d.needReply.forEach(o => { const el = $(`[data-timer="${o.id}"]`); if (!el) return; const ms = o.acceptBy - H.now(); const s = Math.max(0, Math.floor(ms / 1000)); el.innerHTML = `${I('timer')} ${t('Reply in {t}', { t: Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') })}`; el.classList.toggle('low', ms < 180000); if (ms <= 0) render(orders); }));
    refreshFn = () => { if (!$('.sheet') && !$('.swipe .drag')) render(orders); };
    alarmCheck(d.needReply);
  }
  function swipeCard(o) {
    return `<div class="swipe" data-sw="${o.id}"><div class="under acc">${I('check-circle', 'fill')} ${t('Accept')}</div><div class="card" style="min-height:160px">
      <div class="row between"><div class="row gap8"><h3>${esc(o.customerName)}</h3>${o.firstOrder ? `<span class="pill new">${t('First order')}</span>` : ''}</div><span class="price">${H.rupees(o.total)}</span></div>
      <div class="bodyL mt4">${o.items.map(i => `${i.qty} × ${esc(i.name)}`).join('<br>')}</div>
      ${o.items.some(i => i.choices.length || i.extras.length || i.note) ? `<div class="chips wrap mt8">${o.items.flatMap(i => [...i.choices, ...i.extras.map(e => e.name + (e.qty > 1 ? ' × ' + e.qty : '')), i.note && '"' + i.note + '"']).filter(Boolean).map(x => `<span class="pill new">${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="row between mt8"><span class="body">${t('Pick up {slot}', { slot: (o.date !== H.C.dateKey(H.now()) ? H.dayLabel(o.date) + ', ' : '') + o.slotLabel })}</span><span class="label timer" data-timer="${o.id}"></span></div>
      <div class="row mt12"><button class="btn secondary grow" data-dec="${o.id}">${t("Can't do it")}</button><button class="btn primary grow" data-acc="${o.id}">${t('Accept')}</button></div></div></div>`;
  }
  function wireSwipe(o) {
    const wrap = $(`[data-sw="${o.id}"]`); if (!wrap) return;
    const card = $('.card', wrap), under = $('.under', wrap);
    $('[data-acc]', wrap).onclick = () => accept(o, wrap);
    $('[data-dec]', wrap).onclick = () => decline(o);
    let x0 = null, dx = 0, passed = false;
    card.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; dx = 0; passed = false; card.classList.add('drag'); card.setPointerCapture(e.pointerId); });
    card.addEventListener('pointermove', e => {
      if (x0 == null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px)`;
      under.className = 'under ' + (dx >= 0 ? 'acc' : 'dec'); under.innerHTML = dx >= 0 ? `${I('check-circle', 'fill')} ${t('Accept')}` : `${t("Can't do it")} ${I('x-circle', 'fill')}`;
      const over = Math.abs(dx) > card.offsetWidth * .4; if (over !== passed) { passed = over; if (over) H.haptic('medium'); }
    });
    const end = () => { if (x0 == null) return; x0 = null; card.classList.remove('drag'); card.style.transform = ''; if (passed) dx > 0 ? accept(o, wrap) : decline(o); };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  }
  async function accept(o, wrap) {
    try {
      await H.api('POST', `/cook/orders/${o.id}/accept`); stopAlarm(o.id);
      wrap.classList.add('out'); H.play('homie_ok'); H.haptic('success');
      H.toast(t('Accepted. {name} has been told.', { name: o.customerName }));
      setTimeout(() => render(orders), 260);
    } catch (e) { H.err(e); render(orders); }
  }
  function decline(o) {
    let reason = null;
    H.sheet(`<h2>${t("Why can't you make it?")}</h2><div class="chips wrap mt16">${['Sold out', 'Kitchen closed', 'Something came up', 'Other'].map(r => `<button class="chip big" data-r="${r}">${t(r)}</button>`).join('')}</div>
      <p class="body mt12">${esc(o.customerName)} gets a full refund straight away.</p><button class="btn danger mt24" data-a="go" disabled>${t('Tell {name}', { name: esc(o.customerName) })}</button>`, {
      mount(el, api) {
        $$('[data-r]', el).forEach(b => b.onclick = () => { reason = b.dataset.r; $$('[data-r]', el).forEach(x => x.classList.toggle('on', x === b)); $('[data-a=go]', el).disabled = false; });
        $('[data-a=go]', el).onclick = e => H.busy(e.target, async () => { try { await H.api('POST', `/cook/orders/${o.id}/decline`, { reason }); stopAlarm(o.id); api.close(); H.toast(`${o.customerName} has been told and refunded.`); render(orders); } catch (x) { H.err(x); } });
      }
    });
  }
  /* new-order alarm: repeats every 15 s, up to 4 times, until the cook acts */
  function alarmCheck(waiting) {
    const ids = new Set(waiting.map(o => o.id));
    Object.keys(S.alarms).forEach(id => { if (!ids.has(id)) stopAlarm(id); });
    waiting.forEach(o => { if (!S.alarms[o.id]) startAlarm(o.id); });
  }
  function startAlarm(id) {
    if (S.alarms[id]) return; let n = 0;
    const ring = () => { if (n >= 4) return stopAlarm(id, true); n++; H.play('homie_order_loud', true); H.haptic('order'); };
    ring(); S.alarms[id] = setInterval(ring, 15000);
  }
  function stopAlarm(id, keep) { clearInterval(S.alarms[id]); if (keep) S.alarms[id] = -1; else delete S.alarms[id]; }

  /* ---------- K-08 Prep list ---------- */
  async function prep(p) {
    const d = await H.api('GET', '/cook/orders?date=' + p.date);
    const list = d.orders.filter(o => o.meal === p.meal && ['confirmed', 'cooking', 'ready'].includes(o.status));
    const totals = {}; list.forEach(o => o.items.forEach(i => { const x = totals[i.name] = totals[i.name] || { n: 0, ch: {} }; x.n += i.qty; [...i.choices, ...i.extras.map(e => e.name)].forEach(c => x.ch[c] = (x.ch[c] || 0) + i.qty); }));
    const before = list.some(o => o.status === 'confirmed') && H.now() < d.cutoffs[p.meal];
    const bySlot = {}; list.forEach(o => (bySlot[o.slotLabel] = bySlot[o.slotLabel] || []).push(o));
    shell(`<div class="screen"><div class="topbar"><button class="iconbtn" data-a="back">${I('arrow-left')}</button><span class="title">${esc(H.dayLabel(p.date))} ${esc(t(p.meal === 'lunch' ? 'Lunch' : 'Dinner')).toLowerCase()}</span></div>
      <h1>${t('Time to cook')}</h1>
      ${before ? `<div class="band mt12">${I('clock')} Orders close at ${H.fmtTime(d.cutoffs[p.meal])}. Cook after that, so every plate is fresh.</div>` : ''}
      <div class="card mt16">${Object.entries(totals).map(([n, x]) => `<h2>${esc(n)} × ${x.n}</h2>${Object.keys(x.ch).length ? `<p class="body">${esc(Object.entries(x.ch).map(([c, k]) => `${k} ${c.toLowerCase()}`).join(' · '))}</p>` : ''}`).join('<div class="mt8"></div>') || '<p class="body">Nothing to cook for this meal.</p>'}</div>
      ${Object.entries(bySlot).map(([sl, os]) => `<h2 class="mt24">${esc(sl)}</h2>${os.map(o => `<div class="card mt12"><div class="row between"><h3>${esc(o.customerName)}</h3>${o.status === 'ready' ? `<span class="pill sun">${t('Ready for pickup')}</span>` : ''}</div>
        <div class="bodyL mt4">${o.items.map(i => `${i.qty} × ${esc(i.name)}${i.choices.length || i.extras.length ? ` <span class="muted">(${esc([...i.choices, ...i.extras.map(e => e.name)].join(', '))})</span>` : ''}${i.note ? `<br><span class="muted">"${esc(i.note)}"</span>` : ''}`).join('<br>')}</div>
        ${o.status !== 'ready' ? `<div class="row between mt12"><label class="row gap8 label" style="cursor:pointer"><input type="checkbox" data-ck="${o.id}" ${o.cooked ? 'checked' : ''} style="width:24px;height:24px;accent-color:var(--green)"> ${t('Cooked')}</label><button class="btn secondary small" data-ready="${o.id}" ${before ? 'disabled' : ''}>${t('Mark ready')}</button></div>` : ''}</div>`).join('')}`).join('')}
      ${list.some(o => o.status === 'cooking') ? `<div class="sticky"><button class="btn primary" data-a="all">${t('All plates are ready')}</button></div>` : ''}</div>`);
    const a = app();
    $('[data-a=back]', a).onclick = () => H.back('/orders');
    $$('[data-ck]', a).forEach(c => c.onchange = () => H.api('POST', `/cook/orders/${c.dataset.ck}/cooked`, { cooked: c.checked }));
    $$('[data-ready]', a).forEach(b => b.onclick = () => H.busy(b, async () => { const o = list.find(x => x.id === b.dataset.ready); try { await H.api('POST', `/cook/orders/${o.id}/ready`); H.haptic('success'); H.play('homie_ok'); H.toast(t('{name} has been told.', { name: o.customerName })); render(prep, p); } catch (e) { H.err(e); } }));
    const all = $('[data-a=all]', a); if (all) all.onclick = () => H.busy(all, async () => { for (const o of list.filter(x => x.status === 'cooking')) await H.api('POST', `/cook/orders/${o.id}/ready`).catch(() => { }); H.haptic('success'); H.toast('Everyone has been told.'); render(prep, p); });
    refreshFn = () => render(prep, p);
  }

  /* ---------- K-09 Handover ---------- */
  async function handover(p) {
    const today = H.C.dateKey(H.now());
    let o = null; for (const dd of [today, H.C.addDays(today, -1), H.C.addDays(today, 1)]) { const d = await H.api('GET', '/cook/orders?date=' + dd); o = d.orders.find(x => x.id === p.id); if (o) break; }
    if (!o) return H.nav('/orders', true);
    let code = '';
    const slotOver = H.now() > H.C.atTime(o.date, o.slot.end);
    shell(`<div class="screen"><div class="topbar"><button class="iconbtn" data-a="back">${I('arrow-left')}</button></div>
      <div id="ho"><h1 class="center">${t('Hand over to {name}', { name: esc(o.customerName) })}</h1><p class="body center mt4">${esc(o.items.map(i => i.qty + ' × ' + i.name).join(', '))}</p>
      <p class="label center mt16">${t('Ask for the 4-digit code')}</p><div class="otp mt8" id="cb">${'<input readonly tabindex="-1">'.repeat(4)}</div><p class="center err mt8 hidden" id="cm"></p>
      <div class="numpad mt16">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, ''].map(x => x === '' ? '<span></span>' : `<button data-k="${x}">${x}</button>`).join('')}</div>
      <div class="row mt16 wrap" style="justify-content:center">${o.customerPhone ? `<a class="btn text" href="tel:+91${o.customerPhone}">${I('phone')} ${t('Call {name}', { name: esc(o.customerName) })}</a>` : ''}<a class="btn text hidden" id="ch" href="https://wa.me/919000000001?text=${encodeURIComponent('Pickup code problem for order ' + o.short)}" target="_blank" rel="noopener">${I('whatsapp-logo')} ${t('Contact Homie')}</a>
      ${slotOver ? `<button class="btn dangertext" data-a="noshow">${t('Mark no-show')}</button>` : ''}</div></div></div>`);
    const a = app(); $('[data-a=back]', a).onclick = () => H.back('/orders');
    if (o.codeTries >= 3) $('#ch').classList.remove('hidden');
    const boxes = $$('#cb input', a);
    const show = () => boxes.forEach((b, i) => b.value = code[i] || '');
    $$('[data-k]', a).forEach(b => b.onclick = async () => {
      const k = b.dataset.k; if (k === '⌫') code = code.slice(0, -1); else if (code.length < 4) code += k; show(); H.haptic('light');
      if (code.length === 4) {
        try {
          await H.api('POST', `/cook/orders/${o.id}/handover`, { code });
          $('#ho').innerHTML = `<div style="padding-top:32px">${H.houseSVG('collected', 's96')}</div><h1 class="center mt16">${t('Handed over to {name}', { name: esc(o.customerName) })}</h1><div class="sticky"><button class="btn primary" data-a="ok">${t('Done')}</button></div>`;
          H.haptic('success'); H.play('homie_ok', true); $('[data-a=ok]').onclick = () => H.nav('/orders', true);
        } catch (e) {
          const cb = $('#cb'); cb.classList.remove('shake'); void cb.offsetWidth; cb.classList.add('shake'); H.haptic('warning');
          $('#cm').textContent = e.message; $('#cm').classList.remove('hidden'); code = ''; show();
          if (e.data && e.data.tries >= 3) $('#ch').classList.remove('hidden');
        }
      }
    });
    const ns = $('[data-a=noshow]', a); if (ns) ns.onclick = async () => {
      const v = await H.dialog({ title: `${o.customerName} didn't come?`, sub: 'We\'ll log it. You still get paid for this plate.', buttons: [{ label: t('Mark no-show'), value: 1, kind: 'danger' }, { label: 'Wait a bit longer', value: 0, kind: 'secondary' }] });
      if (v) try { await H.api('POST', `/cook/orders/${o.id}/noshow`); H.nav('/orders', true); } catch (e) { H.err(e); }
    };
  }

  /* ---------- K-10 Menu ---------- */
  async function menu() {
    await loadK();
    const today = H.C.dateKey(H.now()), date = S.day === 'today' ? today : H.C.addDays(today, 1);
    const m = await H.api('GET', '/cook/menu?date=' + date);
    shell(`<div class="screen"><div class="topbar" style="padding-left:16px"><span class="title">${t('Menu')}</span>${kToggle()}</div>
      <div class="chips"><button class="chip big ${S.day === 'today' ? 'on' : ''}" data-day="today">${t('Today')}</button><button class="chip big ${S.day === 'tomorrow' ? 'on' : ''}" data-day="tomorrow">${t('Tomorrow')}</button></div>
      ${!m.published ? `<div class="empty">${H.ill('thali')}<h2>${esc(m.label)}'s menu is empty.</h2>${m.canCopy ? `<button class="btn primary mt16" data-a="copy">${t("Copy yesterday's menu")}</button>` : `<button class="btn primary mt16" data-a="pub">Publish my plates</button>`}<button class="btn secondary mt8" data-a="add">${t('Add a plate')}</button></div>` : `
      <div class="col gap12 mt16">${m.dishes.map(d => `<div class="card" data-d="${d.id}"><div class="row gap12"><img class="thumb" src="${esc(d.photo || '')}" alt="" onerror="this.style.visibility='hidden'"><div class="grow"><div class="row gap8">${H.vegMark(d.veg)}<h3 class="clamp2">${esc(d.name)}</h3></div><div class="price mt4">${H.rupees(d.price)}</div><div class="caption">${esc(d.meals.map(x => t(x === 'lunch' ? 'Lunch' : 'Dinner')).join(' · '))}</div></div><button class="iconbtn" data-edit="${d.id}" aria-label="Edit plate">${I('pencil-simple')}</button></div>
        <div class="row between mt12"><span class="label">${t('On for today')}</span><button class="switch ${d.on ? 'on' : ''}" data-on="${d.id}" role="switch" aria-checked="${d.on}"></button></div>
        <div class="row between mt12"><span class="label">${d.left <= 0 ? `<span class="pill none">${t('All plates taken')}</span>` : 'Plates left'}</span><div class="stepper"><button data-m="-" data-id="${d.id}">−</button><span>${d.left}</span><button data-m="+" data-id="${d.id}">+</button></div></div>
        ${d.left <= 0 ? `<button class="chip mt8" data-more="${d.id}">${t('Add 3 more plates?')}</button>` : ''}</div>`).join('')}</div>
      <div class="col gap8 mt16"><button class="btn secondary" data-a="add">${I('plus')} ${t('Add a plate')}</button><button class="btn secondary" data-a="share">${I('whatsapp-logo')} ${t('Share my menu')}</button></div>`}</div>`, '/menu');
    const a = app(); wireToggle(a);
    $$('[data-day]', a).forEach(b => b.onclick = () => { S.day = b.dataset.day; render(menu); });
    const cp = $('[data-a=copy]', a); if (cp) cp.onclick = () => H.busy(cp, async () => { await H.api('POST', '/cook/menu/publish', { date, copy: true }); H.toast('Menu is up. Change what differs today.'); render(menu); });
    const pb = $('[data-a=pub]', a); if (pb) pb.onclick = () => H.busy(pb, async () => { await H.api('POST', '/cook/menu/publish', { date }); render(menu); });
    $$('[data-a=add]', a).forEach(b => b.onclick = () => plateEditor(null));
    const sh = $('[data-a=share]', a); if (sh) sh.onclick = shareMenu;
    $$('[data-on]', a).forEach(b => b.onclick = async () => { const on = !b.classList.contains('on'); await H.api('POST', '/cook/menu/item', { date, dishId: b.dataset.on, on }); b.classList.toggle('on', on); });
    $$('[data-m]', a).forEach(b => b.onclick = async () => { const d = m.dishes.find(x => x.id === b.dataset.id); d.left = Math.max(0, d.left + (b.dataset.m === '+' ? 1 : -1)); await H.api('POST', '/cook/menu/item', { date, dishId: d.id, left: d.left }); render(menu); });
    $$('[data-more]', a).forEach(b => b.onclick = async () => { await H.api('POST', '/cook/menu/item', { date, dishId: b.dataset.more, left: 3 }); H.toast('3 more plates added.'); render(menu); });
    $$('[data-edit]', a).forEach(b => b.onclick = () => plateEditor(m.dishes.find(x => x.id === b.dataset.edit)));
  }
  function plateEditor(d) {
    const o = (d && d.options) || {}; let photo = d ? d.photo : null;
    H.sheet(`<h2>${d ? 'Edit plate' : t('Add a plate')}</h2>
      <div class="row gap12 mt12"><img class="thumb" id="ph" src="${esc(photo || '')}" alt="" style="${photo ? '' : 'visibility:hidden'}"><button class="btn secondary grow" data-a="photo">${I('camera')} ${photo ? 'Change photo' : t('Take photo')}</button></div>
      <div class="field"><label>${t("What's it called?")}</label><input class="input" id="n" value="${esc(d ? d.name : '')}" maxlength="60"></div>
      <div class="field"><label>${t('What comes in one plate?')}</label><input class="input" id="ds" value="${esc(d ? d.desc : '')}" maxlength="80" placeholder="For example: 1 bowl rice, 1 cup rasam, 1 poriyal, 1 papad"></div>
      <div class="row gap12"><div class="field grow"><label>Price (₹)</label><input class="input" id="pr" inputmode="numeric" value="${d ? d.price : ''}"></div><div class="field grow"><label>Plates each day</label><input class="input" id="cap" inputmode="numeric" value="${d ? d.capacity : 10}"></div></div>
      <div class="label mt16">${t('Veg or non-veg?')}</div><div class="chips wrap mt8" data-g="veg"><button class="chip big ${!d || d.veg ? 'on' : ''}" data-v="1">${H.vegMark(true)} Veg</button><button class="chip big ${d && !d.veg ? 'on' : ''}" data-v="0">${H.vegMark(false)} Non-veg</button></div>
      <div class="label mt16">${t('Which meal is this for?')}</div><div class="chips wrap mt8" data-g="meal"><button class="chip big ${!d || d.meals.includes('lunch') ? 'on' : ''}" data-v="lunch">${t('Lunch')}</button><button class="chip big ${d && d.meals.includes('dinner') ? 'on' : ''}" data-v="dinner">${t('Dinner')}</button></div>
      <div class="label mt16">${t('Want to give choices?')}</div><div class="chips wrap mt8" data-g="opt"><button class="chip ${o.spice ? 'on' : ''}" data-v="spice">Spice level</button><button class="chip ${o.noOnion ? 'on' : ''}" data-v="noOnion">No onion or garlic</button><button class="chip ${o.lessOil ? 'on' : ''}" data-v="lessOil">Less oil</button></div>
      <div class="field"><label>Extras (one per line, like "Extra roti 10")</label><textarea class="input" id="ex">${esc((o.extras || []).map(e => `${e.name} ${e.price}`).join('\n'))}</textarea></div>
      <button class="btn primary mt24" data-a="save">Save plate</button>${d ? '<button class="btn dangertext mt8" style="width:100%" data-a="del">Remove this plate</button>' : ''}`, {
      mount(el, api) {
        $$('[data-g=veg] .chip', el).forEach(c => c.onclick = () => $$('[data-g=veg] .chip', el).forEach(x => x.classList.toggle('on', x === c)));
        $$('[data-g=meal] .chip, [data-g=opt] .chip', el).forEach(c => c.onclick = () => c.classList.toggle('on'));
        $('[data-a=photo]', el).onclick = async () => { const p = await H.camera({ ring: true, overlay: 'Frame your plate here' }); if (p) { photo = p; $('#ph', el).src = p; $('#ph', el).style.visibility = ''; } };
        $('[data-a=save]', el).onclick = e => H.busy(e.target, async () => {
          const on = g => $$(`[data-g=${g}] .chip.on`, el).map(c => c.dataset.v);
          const body = { name: $('#n', el).value.trim(), desc: $('#ds', el).value.trim(), price: +$('#pr', el).value, capacity: +$('#cap', el).value, veg: on('veg')[0] !== '0', meals: on('meal'), photo,
            options: { spice: on('opt').includes('spice'), noOnion: on('opt').includes('noOnion'), noGarlic: on('opt').includes('noOnion'), lessOil: on('opt').includes('lessOil'), extras: $('#ex', el).value.split('\n').map(l => { const m = l.trim().match(/^(.*?)\s*\+?₹?\s*(\d+)$/); return m ? { name: m[1].trim(), price: +m[2] } : null; }).filter(Boolean) } };
          if (!body.name || !(body.price > 0) || !body.meals.length) return H.toast('Add a name, a price and a meal.');
          try { if (d) { if (photo === d.photo) delete body.photo; await H.api('PATCH', '/cook/dishes/' + d.id, body); } else await H.api('POST', '/cook/dishes', body); api.close(); H.toast('Saved'); render(menu); } catch (x) { H.err(x); }
        });
        const del = $('[data-a=del]', el); if (del) del.onclick = async () => { await H.api('DELETE', '/cook/dishes/' + d.id); api.close(); render(menu); };
      }
    });
  }

  /* ---------- K-11 Earnings ---------- */
  async function earnings() {
    await loadK();
    const e = await H.api('GET', '/cook/earnings');
    shell(`<div class="screen"><div class="topbar" style="padding-left:16px"><span class="title">${t('Earnings')}</span></div>
      <div class="card"><div class="display">${H.rupees(e.week)}</div><div class="label mt4">${t('This week · {n} plates', { n: e.weekPlates })}</div></div>
      <h2 class="mt24">By day</h2><div class="card mt12" style="padding:0 16px">${e.days.length ? e.days.map(x => `<div class="listrow" style="cursor:default"><span class="grow label">${esc(x.label)}</span><span class="body">${x.plates} ${x.plates === 1 ? "plate" : "plates"}</span><span class="price" style="min-width:72px;text-align:right">${H.rupees(x.amount)}</span></div>`).join('') : '<p class="body" style="padding:16px 0">Your first earnings show here.</p>'}</div>
      <h2 class="mt24">Payouts</h2><div class="card mt12"><div class="row between"><span class="label">${t('On the way')}</span><span class="price">${H.rupees(e.onTheWay)}</span></div><p class="caption mt4">Sent to ${esc(S.k.upi || 'your UPI ID')} every week.</p>
        ${e.paid.length ? `<div class="label mt16">${t('Paid')}</div>${e.paid.map(p => `<div class="row between mt8"><div><div class="body" style="color:var(--ink)">${esc(H.dt(p.paidAt))}</div><div class="caption">UTR ${esc(p.utr)}</div></div><span class="price">${H.rupees(p.amount)}</span></div>`).join('')}` : ''}</div>
      ${e.rated ? `<h2 class="mt24">How it tasted</h2><div class="card mt12"><div class="label">${e.homePct}% said just like home</div><div class="bar-h mt8"><i style="width:${e.homePct}%;background:var(--heart)"></i></div>${e.tags.length ? `<div class="chips wrap mt12">${e.tags.map(([x, n]) => `<span class="pill new">${esc(x)} × ${n}</span>`).join('')}</div>` : ''}<p class="caption mt8">From ${e.rated} ratings</p></div>` : ''}
      <p class="body center mt24"><a href="https://wa.me/919000000001?text=${encodeURIComponent('Hi Homie, I have a question about a payout.')}" target="_blank" rel="noopener">${t('Questions about a payout? Message us on WhatsApp.')}</a></p></div>`, '/earnings');
  }

  /* ---------- K-12 Share my menu ---------- */
  async function shareMenu() {
    await loadK(); H.event('menu_shared', { cook: S.k.id });
    const today = H.C.dateKey(H.now()), tom = H.C.addDays(today, 1);
    const m = await H.api('GET', '/cook/menu?date=' + tom);
    const dishes = (m.published ? m.dishes.filter(d => d.on) : m.dishes).slice(0, 4);
    const meal = dishes.some(d => d.meals.includes('lunch')) ? 'lunch' : 'dinner';
    const cut = S.k.cutoffs[meal], slot = S.k.slots.find(s => s.meal === meal);
    const link = H.mode === 'server' ? `${location.origin}/k/${S.k.id}` : `${location.href.split('cook.html')[0]}customer.html?k=${S.k.id}`;
    const cutText = cut ? H.fmtTime(cut.time) : '9:00 pm';
    const msg = `Hi! Tomorrow's menu from ${S.k.kitchenName} is up 🍛 Book your plate here: ${link}. Closes at ${cutText}.`;
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
    const load = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
    try { await document.fonts.load('700 64px "Baloo 2"'); } catch (e) { }
    x.fillStyle = '#FDF9E7'; x.fillRect(0, 0, 1080, 1350);
    const logo = await load('img/logo-sm.png'); if (logo) x.drawImage(logo, 48, 32, 220, 145);
    x.fillStyle = '#3B5321'; x.font = '700 64px "Baloo 2", sans-serif'; x.fillText(S.k.kitchenName, 60, 260);
    const face = await load(S.k.facePhoto); x.save(); x.beginPath(); x.arc(140, 380, 80, 0, Math.PI * 2); x.clip(); if (face) x.drawImage(face, 60, 300, 160, 160); else { x.fillStyle = '#FBE3A0'; x.fillRect(60, 300, 160, 160); } x.restore();
    x.fillStyle = '#2A2A1C'; x.font = '600 40px "Noto Sans", sans-serif'; x.fillText(`Cooked by ${S.k.title || S.k.firstName}, ${S.k.address.area}`, 250, 392);
    for (let i = 0; i < dishes.length; i++) {
      const d = dishes[i], col = i % 2, row = Math.floor(i / 2), X = 60 + col * 500, Y = 500 + row * 320;
      const im = await load(d.photo); x.save(); x.beginPath(); x.roundRect ? x.roundRect(X, Y, 160, 160, 20) : x.rect(X, Y, 160, 160); x.clip(); if (im) x.drawImage(im, X - 40, Y, 240, 160); x.restore();
      x.strokeStyle = d.veg ? '#1E8B3A' : '#8B3A1E'; x.lineWidth = 4; x.strokeRect(X, Y + 180, 30, 30); x.fillStyle = d.veg ? '#1E8B3A' : '#8B3A1E'; x.beginPath(); x.arc(X + 15, Y + 195, 8, 0, 7); x.fill();
      x.fillStyle = '#2A2A1C'; x.font = '600 32px "Noto Sans", sans-serif'; const words = d.name.split(' '); let line = '', ly = Y + 206;
      words.forEach(w => { if (x.measureText(line + w).width > 380) { x.fillText(line, X + 44, ly); line = ''; ly += 38; } line += w + ' '; }); x.fillText(line, X + 44, ly);
      x.font = '700 36px "Noto Sans", sans-serif'; x.fillStyle = '#3B5321'; x.fillText(H.rupees(d.price), X + 180, Y + 100);
    }
    x.fillStyle = '#F7B127'; const pill = `Order by ${cutText} · Pick up ${slot ? H.fmtSlot(slot.start, slot.end) : ''}`; x.font = '700 38px "Noto Sans", sans-serif'; const w = x.measureText(pill).width + 80;
    x.beginPath(); x.roundRect ? x.roundRect(60, 1150, w, 76, 38) : x.rect(60, 1150, w, 76); x.fill(); x.fillStyle = '#2A2A1C'; x.fillText(pill, 100, 1201);
    x.fillStyle = '#3B5321'; x.font = '600 30px "Noto Sans", sans-serif'; x.fillText('Order on Homie: ' + link.replace(/^https?:\/\//, '').slice(0, 52), 60, 1290);
    const url = c.toDataURL('image/png');
    H.sheet(`<h2>${t('Share my menu')}</h2><img src="${url}" alt="Menu image" style="border-radius:12px;margin-top:12px;max-height:50dvh;margin-inline:auto">
      <div class="col mt16"><button class="btn primary" data-a="wa">${I('whatsapp-logo')} Share on WhatsApp</button><div class="row"><button class="btn secondary grow" data-a="save">${I('download-simple')} Save image</button><button class="btn secondary grow" data-a="copy">${I('copy')} Copy link</button></div></div>`, {
      mount(el) {
        $('[data-a=wa]', el).onclick = async () => {
          try { const blob = await (await fetch(url)).blob(); const f = new File([blob], 'menu.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: msg }); return; } } catch (e) { }
          window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
        };
        $('[data-a=save]', el).onclick = () => { const l = document.createElement('a'); l.href = url; l.download = 'homie-menu.png'; l.click(); };
        $('[data-a=copy]', el).onclick = () => H.copy(link);
      }
    });
  }

  /* ---------- K-13 Me ---------- */
  async function me() {
    await loadK(); const k = S.k;
    const sw = (key, on, dis) => `<button class="switch ${on ? 'on' : ''}" data-sw="${key}" ${dis ? 'disabled' : ''} role="switch" aria-checked="${on}"></button>`;
    shell(`<div class="screen"><div class="topbar" style="padding-left:16px"><span class="title">${t('Me')}</span></div>
      <div class="card row gap12"><img class="face" src="${esc(k.facePhoto)}" alt=""><div class="grow"><h2>${esc(k.title || k.firstName)}</h2><div class="body">${esc(k.kitchenName)}</div></div><button class="iconbtn" data-a="face" aria-label="Change photo">${I('camera')}</button></div>
      <div class="card mt12" style="padding:0 16px">
        <button class="listrow" data-a="addr">${I('map-pin')}<div class="grow"><div class="label">Kitchen address</div><div class="caption">${esc([k.address.flat, k.address.area, k.address.city].filter(Boolean).join(', '))}</div></div><span class="label green">${t('Change')}</span></button>
        <button class="listrow" data-a="time">${I('clock')}<div class="grow"><div class="label">Timings</div><div class="caption">${esc(Object.entries(k.cutoffs || {}).map(([m, c]) => `${m}: closes ${c.day === 'prev' ? 'night before' : 'same day'} ${H.fmtTime(c.time)}`).join(' · '))}</div></div><span class="label green">${t('Change')}</span></button>
        <button class="listrow" data-a="upi">${I('wallet')}<div class="grow"><div class="label">Payout UPI ID</div><div class="caption">${esc(k.upi || 'Not set')}</div></div><span class="label green">${t('Change')}</span></button>
        <button class="listrow" data-a="phone">${I('phone')}<div class="grow"><div class="label">Phone shown to customers</div><div class="caption">+91 ${esc(k.contactPhone)}</div></div><span class="label green">${t('Change')}</span></button>
        <button class="listrow" data-a="kphoto">${I('image')}<div class="grow"><div class="label">Kitchen photo</div><div class="caption">${k.kitchenPhoto ? 'Added' : 'It builds trust'}</div></div><span class="label green">${k.kitchenPhoto ? t('Change') : 'Add'}</span></button></div>
      <div class="card mt12" style="padding:0 16px">
        <button class="listrow" data-a="lang">${I('translate')}<span class="grow label">${t('Language')}</span><span class="body">${LANG === 'hi' ? 'हिन्दी' : 'English'}</span></button>
        <div class="listrow" style="cursor:default">${I('speaker-high')}<span class="grow label">${t('Sounds')}</span>${sw('sounds', H.soundsOn())}</div>
        <div class="listrow" style="cursor:default">${I('bell-ringing')}<div class="grow"><div class="label">New order alerts</div><div class="caption">Always on, so you never miss an order</div></div>${sw('alerts', true, true)}</div>
        <div class="listrow" style="cursor:default">${I('repeat')}<div class="grow"><div class="label">Repeat my menu every day</div><div class="caption">Puts up the same plates each morning</div></div>${sw('repeat', k.autoRepeat)}</div>
        <button class="listrow" data-a="test">${I('speaker-simple-high')}<span class="grow label">Test the new-order sound</span></button></div>
      <div class="card mt12" style="padding:0 16px">
        <button class="listrow" data-a="pause">${I('pause-circle')}<div class="grow"><div class="label">${t('Pause my kitchen')}</div><div class="caption">${k.pausedUntil ? 'Paused' + (k.pausedUntil !== 'indefinite' ? ' until ' + esc(H.dayLabel(k.pausedUntil)) : '') : 'Going away? Stop orders for a while'}</div></div></button>
        <a class="listrow" style="color:inherit;font-weight:400" href="https://wa.me/919000000001?text=${encodeURIComponent('Hi Homie, I need help with my kitchen.')}" target="_blank" rel="noopener">${I('question')}<span class="grow label">${t('Help')}</span>${I('whatsapp-logo')}</a></div>
      <button class="btn secondary mt24" data-a="out">${t('Log out')}</button></div>`, '/me');
    const a = app();
    const patch = async b => { try { S.k = await H.api('PATCH', '/cook/me', b); H.toast('Saved'); render(me); } catch (e) { H.err(e); } };
    $('[data-a=face]', a).onclick = async () => { const p = await H.camera({ front: true, ring: true }); if (p) patch({ facePhoto: p }); };
    $('[data-a=kphoto]', a).onclick = async () => { const p = await H.camera({}); if (p) patch({ kitchenPhoto: p }); };
    $('[data-a=addr]', a).onclick = () => H.sheet(`<h2>Kitchen address</h2><div id="au" class="mt12"></div>`, { mount(el, api) { addressUI($('#au', el), v => { api.close(); patch({ address: v }); }); } });
    $('[data-a=upi]', a).onclick = () => H.sheet(`<h2>Payout UPI ID</h2><div class="field"><input class="input" id="u" value="${esc(k.upi)}" autocapitalize="none"></div><p class="caption mt8">${t("We'll send your earnings to this UPI ID every week.")}</p><button class="btn primary mt16" data-a="s">Save</button>`, { mount(el, api) { $('[data-a=s]', el).onclick = () => { api.close(); patch({ upi: $('#u', el).value.trim() }); }; } });
    $('[data-a=phone]', a).onclick = () => H.sheet(`<h2>Phone shown to customers</h2><div class="field"><div class="prefix"><span>+91</span><input id="p" inputmode="numeric" maxlength="10" value="${esc(k.contactPhone)}"></div></div><button class="btn primary mt16" data-a="s">Save</button>`, { mount(el, api) { $('[data-a=s]', el).onclick = () => { const v = $('#p', el).value.replace(/\D/g, ''); if (v.length !== 10) return H.toast('Enter a 10-digit mobile number.'); api.close(); patch({ contactPhone: v }); }; } });
    $('[data-a=time]', a).onclick = timingsSheet;
    $('[data-a=lang]', a).onclick = () => H.nav('/lang');
    $('[data-a=test]', a).onclick = () => { H.play('homie_order_loud', true); H.haptic('order'); };
    $$('[data-sw]', a).forEach(b => b.onclick = async () => {
      if (b.disabled) return; const on = !b.classList.contains('on'); b.classList.toggle('on', on);
      if (b.dataset.sw === 'sounds') { H.store.set('homie.sounds.cook', on ? '1' : '0'); if (!on) H.toast('Sounds are off. New-order alerts still ring.'); }
      if (b.dataset.sw === 'repeat') S.k = await H.api('PATCH', '/cook/me', { autoRepeat: on });
    });
    $('[data-a=pause]', a).onclick = () => {
      if (k.pausedUntil) return H.api('POST', '/cook/pause', { pause: false }).then(() => { H.toast(t('Your kitchen is open. Customers nearby can see you now.')); render(me); });
      H.sheet(`<h2>${t('Pause my kitchen')}</h2><p class="bodyL mt8">New orders stop. Orders you've already accepted stay.</p><div class="field"><label>Back on (optional)</label><input type="date" class="input" id="d" min="${H.C.addDays(H.C.dateKey(H.now()), 1)}"></div><button class="btn primary mt24" data-a="p">Pause my kitchen</button>`, { mount(el, api) { $('[data-a=p]', el).onclick = async () => { await H.api('POST', '/cook/pause', { until: $('#d', el).value || null }); api.close(); H.toast('Your kitchen is paused.'); render(me); }; } });
    };
    $('[data-a=out]', a).onclick = logout;
  }
  function timingsSheet() {
    const k = S.k; const c = k.cutoffs || {};
    const row = (m, l) => `<div class="label mt16">${l}: orders close</div><div class="row mt8"><select class="input grow" data-d="${m}"><option value="prev" ${c[m] && c[m].day === 'prev' ? 'selected' : ''}>Night before</option><option value="same" ${!c[m] || c[m].day === 'same' ? 'selected' : ''}>Same day</option></select><input type="time" class="input grow" data-t="${m}" value="${c[m] ? c[m].time : (m === 'lunch' ? '21:00' : '15:00')}"></div>`;
    H.sheet(`<h2>Timings</h2>${row('lunch', 'Lunch')}${row('dinner', 'Dinner')}<div class="label mt24">Pickup times</div><div id="sl" class="mt8"></div><button class="btn text" data-a="add">${I('plus')} Add a pickup time</button><button class="btn primary mt16" data-a="s">Save</button>`, {
      mount(el, api) {
        let slots = k.slots.map(s => Object.assign({}, s));
        const draw = () => { $('#sl', el).innerHTML = slots.map((s, i) => `<div class="row mt8"><select class="input" style="width:110px" data-i="${i}" data-f="meal"><option value="lunch" ${s.meal === 'lunch' ? 'selected' : ''}>Lunch</option><option value="dinner" ${s.meal === 'dinner' ? 'selected' : ''}>Dinner</option></select><input type="time" class="input grow" data-i="${i}" data-f="start" value="${s.start}"><input type="time" class="input grow" data-i="${i}" data-f="end" value="${s.end}"><button class="iconbtn" data-x="${i}" aria-label="Remove">${I('trash')}</button></div>`).join(''); $$('[data-f]', el).forEach(x => x.onchange = () => slots[+x.dataset.i][x.dataset.f] = x.value); $$('[data-x]', el).forEach(x => x.onclick = () => { slots.splice(+x.dataset.x, 1); draw(); }); };
        draw();
        $('[data-a=add]', el).onclick = () => { slots.push({ meal: 'lunch', start: '12:30', end: '13:30' }); draw(); };
        $('[data-a=s]', el).onclick = async () => {
          const cut = {}; ['lunch', 'dinner'].forEach(m => cut[m] = { day: $(`[data-d=${m}]`, el).value, time: $(`[data-t=${m}]`, el).value });
          try { S.k = await H.api('PATCH', '/cook/me', { cutoffs: cut, slots }); api.close(); H.toast('Saved'); render(me); } catch (e) { H.err(e); }
        };
      }
    });
  }
  async function logout() { await H.api('POST', '/auth/logout').catch(() => { }); H.setToken(null); S.user = null; S.k = null; H.nav('/join', true); }

  /* ---------- notifications ---------- */
  function openNotes() {
    H.sheet(`<h2>Updates</h2><div class="mt12">${S.notes.length ? S.notes.slice(0, 30).map(n => `<div class="listrow" style="align-items:flex-start;cursor:default">${I('bell')}<div class="grow"><div class="bodyL">${esc(n.body)}</div><div class="caption mt4">${H.ago(n.at)} ago</div></div></div>`).join('') : '<p class="body">No updates yet.</p>'}</div>`);
    H.api('POST', '/notes/read').then(() => S.notes.forEach(n => n.read = true)).catch(() => { });
  }
  let rt = null;
  function onEvent(e) {
    if (e.type === 'note') {
      S.notes.unshift(e.note);
      if (e.note.kind === 'new_order') { startAlarm(e.note.orderId); if (!location.hash.startsWith('#/orders')) H.banner(e.note.body, () => H.nav('/orders')); }
      else { if (e.note.sound) H.play(e.note.sound); H.banner(e.note.body, () => { if (e.note.kind === 'prep') H.nav(`/prep/${e.note.date || H.C.dateKey(H.now())}/${e.note.meal || 'lunch'}`); else if (e.note.kind === 'here') H.nav('/handover/' + e.note.orderId); else if (['approved', 'rejected'].includes(e.note.kind)) loadK().then(() => routeByStatus(true)); }); }
      if (['approved', 'rejected'].includes(e.note.kind)) loadK().then(() => routeByStatus(true));
    }
    clearTimeout(rt); rt = setTimeout(() => refreshFn && refreshFn(), 250);
  }
  function afterLogin() { H.listen(S.user.id, onEvent); H.api('GET', '/notes').then(n => S.notes = n).catch(() => { }); H.askNotify(); }

  /* ---------- boot ---------- */
  async function boot() {
    await H.init();
    H.onLogout = () => { S.user = null; H.nav('/join', true); };
    if (H.token()) { try { S.user = await H.api('GET', '/me'); if (S.user.role !== 'cook') throw 0; await loadK(); afterLogin(); if (S.user.lang) { LANG = S.user.lang; H.store.set('homie.k.lang', LANG); } } catch (e) { H.setToken(null); S.user = null; } }
    document.documentElement.lang = LANG;
    const routes = {
      '/': () => !H.store.get('homie.k.lang') ? H.nav('/lang', true) : S.user ? routeByStatus(true) : H.nav('/join', true),
      '/lang': language, '/join': () => (S.user && S.k && S.k.status !== 'draft') ? routeByStatus(true) : join(), '/waiting': waiting, '/decision': decision, '/setup': setup,
      '/orders': orders, '/prep/:date/:meal': prep, '/handover/:id': handover, '/menu': menu, '/earnings': earnings, '/me': me
    };
    if (!H.store.get('homie.k.lang')) location.hash = '#/lang';
    H.router(routes, render);
    setInterval(() => { H.syncClock().catch(() => { }); }, 60000); H.syncClock().catch(() => { });
  }
  boot();
})();
