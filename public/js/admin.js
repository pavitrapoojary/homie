/* Homie admin — screens A-01 to A-10. Plain, direct copy. */
(function () {
  'use strict';
  const H = window.Homie, esc = H.esc, $ = H.$, $$ = H.$$, I = H.icon;
  const S = { user: null, tab: 'waiting', ptab: 'due' };
  let refreshFn = null, timers = [];
  const app = () => $('#app');
  const TABS = [['/', 'squares-four', 'Today'], ['/review', 'seal-check', 'Review'], ['/orders', 'fork-knife', 'Orders'], ['/cooks', 'storefront', 'Cooks'], ['/more', 'dots-three-circle', 'More']];
  function shell(html, tab, silent) {
    const a = app(); a.className = 'app';
    const prevY = silent ? window.scrollY : 0;
    const out = silent ? html.replace('class="screen"', 'class="screen noreload"').replace('class="screen ', 'class="screen noreload ') : html;
    a.innerHTML = out + `<nav class="tabbar">${TABS.map(([p, ic, l]) => `<button data-nav="${p}" class="${tab === p ? 'on' : ''}"><i class="${tab === p ? 'ph-fill' : 'ph'} ph-${ic}"></i>${l}${S.dots && S.dots[p] ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav>`;
    $$('[data-nav]', a).forEach(b => b.onclick = () => H.nav(b.dataset.nav));
    if (silent) window.scrollTo(0, prevY);
  }
  const refreshBtn = () => `<button type="button" class="refresh-btn" data-a="refresh" title="Refresh" aria-label="Refresh">${I('arrows-clockwise')}</button>`;
  const every = (ms, fn) => timers.push(setInterval(fn, ms));
  function wireRefresh(fn) {
    const rf = $('[data-a=refresh]');
    if (!rf) return;
    rf.onclick = async () => { rf.classList.add('spin'); try { await fn(); } finally { const r2 = $('[data-a=refresh]'); if (r2) setTimeout(() => r2.classList.remove('spin'), 450); } };
  }
  function render(fn, p) { timers.forEach(clearInterval); timers = []; refreshFn = null; Promise.resolve(fn(p || {})).catch(e => { console.error(e); H.err(e); }); }
  const head = (title, extra) => `<div class="topbar" style="padding-left:16px"><span class="title">${esc(title)}</span>${extra || ''}<span class="caption" id="clk"></span></div>`;
  const pill = s => { const m = { waiting: ['Waiting', 'count'], confirmed: ['Confirmed', 'green'], cooking: ['Cooking', 'green'], ready: ['Ready', 'sun'], collected: ['Collected', 'green'], declined: ['Not accepted', 'pink'], expired: ['Expired', 'pink'], missed: ['Missed', 'pink'], cancelled: ['Cancelled', 'grey'], pending_payment: ['Unpaid', 'grey'], abandoned: ['Abandoned', 'grey'] }[s] || [s, 'grey']; return `<span class="pill ${m[1]}">${m[0]}</span>`; };
  const tickClock = () => { const c = $('#clk'); if (c) c.textContent = H.dt(H.now()); };

  /* ---------- A-01 Login ---------- */
  function login() {
    const a = app(); a.className = 'app notabs';
    a.innerHTML = `<div class="screen" style="max-width:420px;margin:0 auto;padding-top:48px"><img src="img/logo-sm.png" alt="homie" style="width:160px"><h1 class="mt16">Homie admin</h1><div id="lg"></div></div>`;
    let mode = 'email', email = '', phone = '';
    const s1 = () => {
      const showDemo = H.mode === 'local' || (H.meta && H.meta.devOtp);
      $('#lg').innerHTML = `<div class="seg mt12" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--cream2,#F2ECE0);padding:4px;border-radius:12px">
          <button type="button" class="btn ${mode === 'email' ? 'primary' : 'text'}" style="height:36px;font-size:13px;border-radius:9px" data-m="email">Email OTP</button>
          <button type="button" class="btn ${mode === 'phone' ? 'primary' : 'text'}" style="height:36px;font-size:13px;border-radius:9px" data-m="phone">Mobile</button>
        </div>
        ${mode === 'email'
          ? `<div class="field"><label for="em">Admin email</label><input id="em" class="input" type="email" inputmode="email" placeholder="hommmmmmie@gmail.com" autocomplete="email" value="${esc(email)}"><div class="msg hidden" id="er"></div></div>`
          : `<div class="field"><label for="ph">Mobile number</label><div class="prefix" id="phwrap"><span>+91</span><input id="ph" type="tel" inputmode="numeric" placeholder="9000000001" autocomplete="tel-national" value="${esc(phone)}"></div><div class="msg hidden" id="er"></div></div>`}
        <button class="btn primary mt24" data-a="send">Send code</button>
        ${mode === 'phone' && showDemo ? `<div class="demo-hint mt16">${I('info')} Demo admin numbers: <button type="button" class="kbd tap" style="border:0;cursor:pointer" data-fill="9000000001">9000000001</button> or <button type="button" class="kbd tap" style="border:0;cursor:pointer" data-fill="9000000002">9000000002</button></div>` : ''}`;
      $$('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; s1(); });
      if (mode === 'email') {
        const inp = $('#em');
        setTimeout(() => { try { inp.focus(); } catch (e) { } }, 50);
        const go = () => H.busy($('[data-a=send]'), async () => {
          email = inp.value.trim().toLowerCase();
          $('#er').classList.add('hidden');
          try { const r = await H.api('POST', '/auth/otp', { email, role: 'admin' }); s2(r.devCode); }
          catch (x) { $('#er').innerHTML = I('warning-circle') + ' ' + esc(x.message); $('#er').classList.remove('hidden'); }
        });
        $('[data-a=send]').onclick = go;
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      } else {
        const inp = $('#ph');
        $('#phwrap').onclick = e => { if (e.target !== inp) inp.focus(); };
        setTimeout(() => { try { inp.focus(); } catch (e) { } }, 50);
        inp.oninput = () => {
          const clean = inp.value.replace(/\D/g, '').slice(-10);
          if (inp.value !== clean) inp.value = clean;
        };
        $$('[data-fill]').forEach(b => b.onclick = () => { inp.value = b.dataset.fill; phone = b.dataset.fill; inp.focus(); });
        const go = () => H.busy($('[data-a=send]'), async () => {
          phone = inp.value.replace(/\D/g, '').slice(-10);
          inp.value = phone;
          $('#er').classList.add('hidden');
          try { const r = await H.api('POST', '/auth/otp', { phone, role: 'admin' }); s2(r.devCode); }
          catch (x) { $('#er').innerHTML = I('warning-circle') + ' ' + esc(x.message); $('#er').classList.remove('hidden'); }
        });
        $('[data-a=send]').onclick = go;
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      }
    };
    const s2 = dev => {
      const sentTo = mode === 'email' ? esc(email) : `+91 ${phone.slice(0, 2)}••• ••${phone.slice(-3)}`;
      $('#lg').innerHTML = `<p class="bodyL mt16">Enter the 6-digit code sent to ${sentTo}${mode === 'email' ? ' <span class="caption">(check Spam if not seen)</span>' : ''}</p><div class="otp mt12" id="otp"></div><p class="msg hidden mt8" id="er"></p>${H.devHint(dev)}<button class="btn text mt8" data-a="b">${mode === 'email' ? 'Change email' : 'Change number'}</button>`;
      const box = H.otpBoxes($('#otp'), async code => {
        try {
          const payload = mode === 'email' ? { email, code, role: 'admin' } : { phone, code, role: 'admin' };
          const r = await H.api('POST', '/auth/verify', payload);
          H.setToken(r.token); S.user = r.user; start(); startRouter();
        }
        catch (x) { $('#er').innerHTML = I('warning-circle') + ' ' + esc(x.message); $('#er').classList.remove('hidden'); box.clear(); }
      });
      $('[data-a=b]').onclick = s1;
    };
    s1();
  }

  /* ---------- A-02 Today ---------- */
  async function today(p, silent) {
    const d = await H.api('GET', '/admin/today');
    S.dots = { '/review': d.red.applications, '/orders': d.red.waiting || d.red.issues };
    const tiles = [
      ['applications', 'Applications waiting', '/review', 'seal-check', 'sun'],
      ['ordersToday', 'Orders today', '/orders?tab=confirmed', 'receipt', 'green'],
      ['waiting', 'Waiting for cook', '/orders?tab=waiting', 'hourglass-medium', 'sun'],
      ['issues', 'Issues to handle', '/orders?tab=issues', 'warning-circle', 'pink'],
      ['live', 'Cooks live now', '/cooks', 'storefront', 'leaf']
    ];
    shell(`<div class="screen">${head('Today', refreshBtn())}
      <div class="dash-hero">
        <div class="dh-label">${I('shield-check', 'fill')} Homie Ops · ${esc(S.user.name || S.user.phone)}</div>
        <div class="dh-val">${d.tiles.ordersToday} ${d.tiles.ordersToday === 1 ? 'order' : 'orders'} today</div>
        <div class="dh-sub">${d.tiles.live} live kitchens · ${d.tiles.applications} to review · ${d.tiles.issues} issues</div>
      </div>
      <div class="tiles5 mt16">${tiles.map(([k, l, p, ic, tone]) => `<div class="card tile5 tap ${d.red[k] ? 'alert' : ''}" data-go="${p}"><div class="thead"><span class="ic-tile ${d.red[k] ? 'pink' : tone}">${I(ic, 'fill')}</span>${d.red[k] ? `<span class="pill pink" style="height:20px;font-size:10px;padding:0 6px">Alert</span>` : (k === 'live' ? '<span class="live-dot"></span>' : '')}</div><div class="n">${d.tiles[k]}</div><div class="label">${l}</div></div>`).join('')}</div>
      <div class="sec-head mt24"><h2>${I('bell-ringing', 'fill')} Needs attention</h2>${d.attention.length ? `<span class="pill count">${d.attention.length}</span>` : ''}</div>
      <div class="card mt12" style="padding:0 14px">${d.attention.length ? d.attention.map(x => `<button class="listrow" data-go="${x.kind === 'application' ? '/review/' + x.id : '/orders/' + x.id}"><span class="ic-tile ${x.red ? 'pink' : x.kind === 'application' ? 'sun' : 'green'}">${I(x.red ? 'warning-circle' : x.kind === 'application' ? 'seal-check' : 'clock', 'fill')}</span><span class="grow" style="font-size:14px">${esc(x.text)}</span>${I('caret-right')}</button>`).join('') : `<div class="row gap8" style="padding:16px 2px;color:var(--success)">${I('check-circle', 'fill')}<span class="body" style="color:var(--ink);margin:0">All clear — nothing needs you right now.</span></div>`}</div></div>`, '/', !!silent);
    $$('[data-go]').forEach(b => b.onclick = () => H.nav(b.dataset.go));
    wireRefresh(() => today(p, true));
    tickClock();
    refreshFn = () => today(p, true);
    if (!silent) every(20000, () => today(p, true));
  }

  /* ---------- A-03 / A-04 Review ---------- */
  async function review(p, silent) {
    const list = await H.api('GET', '/admin/applications');
    shell(`<div class="screen">${head('Review', refreshBtn())}<div class="split ${p.id ? 'has-detail' : ''}"><div class="listpane"><p class="body">Oldest first. Target: every application reviewed within 24 hours.</p>
      <div class="col gap12 mt12">${list.length ? list.map(x => `<div class="card tap ${p.id === x.id ? 'flat' : ''}" data-id="${x.id}" style="${p.id === x.id ? 'border:1.5px solid var(--green)' : ''}"><div class="row gap12"><img class="stat-av" src="${esc(x.face || 'img/cook-lakshmi.jpg')}" alt=""><div class="grow" style="min-width:0"><div class="row between gap8"><h3 class="ellipsis">${esc(x.kitchenName)}</h3><span class="pill ${x.ageH >= 24 ? 'pink' : 'count'}">${I('clock')} ${x.ageH}h</span></div><div class="caption mt4 ellipsis">${esc(x.cook)} · ${esc(x.area)}, ${esc(x.city)}</div></div></div></div>`).join('') : `<div class="empty">${H.ill('house')}<h2>Nothing waiting. Good.</h2></div>`}</div></div><div class="detail" id="det"></div></div></div>`, '/review', !!silent);
    $$('[data-id]').forEach(c => c.onclick = () => H.nav('/review/' + c.dataset.id));
    if (p.id) appDetail(p.id);
    wireRefresh(() => review(p, true));
    tickClock();
    refreshFn = () => { if (!$('.sheet') && !$('.dialog') && !(p.id && $$('[data-ck]:checked').length)) review(p, true); };
    if (!silent) every(20000, () => { if (!$('.sheet') && !$('.dialog') && !(p.id && $$('[data-ck]:checked').length)) review(p, true); });
  }
  async function appDetail(id) {
    const k = await H.api('GET', '/admin/applications/' + id);
    const det = $('#det'); const decided = k.status !== 'in_review';
    const checks = ['Number is readable', 'Name matches the kitchen or owner', 'Not expired', 'Address looks right'];
    det.innerHTML = `<button class="btn text" data-a="back" style="padding-left:0">${I('arrow-left')} Back to queue</button>
      <div class="card mt8 row gap12"><img class="face" src="${esc(k.facePhoto || '')}" alt=""><div class="grow"><h2>${esc(k.firstName)} <span class="body">(${esc(k.title)})</span></h2><div class="body"><a href="tel:+91${esc(k.phone)}">+91 ${esc(k.phone)}</a></div><div class="body">${esc((k.cuisines || []).join(', '))} · ${k.vegType === 'veg' ? 'Only veg' : 'Veg and non-veg'}</div></div></div>
      <div class="card"><div class="label">Kitchen</div><h3 class="mt4">${esc(k.kitchenName)}</h3><p class="body mt4">${esc(k.fullAddress)}</p>${k.address.lat ? `<a class="btn small secondary mt8" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${k.address.lat},${k.address.lng}">${I('map-pin')} Open map pin</a>` : ''}</div>
      <div class="card"><div class="label">FSSAI</div>${/^data:application\/pdf/.test(k.fssaiPhoto) ? `<a class="btn secondary mt8" href="${k.fssaiPhoto}" download="fssai.pdf">${I('file-pdf')} Open PDF</a>` : `<img class="zoom mt8" src="${esc(k.fssaiPhoto)}" alt="FSSAI licence" data-a="zoom">`}
        <div class="row between mt12"><span class="h3" style="letter-spacing:1px">${esc(k.fssaiNumber)}</span><button class="btn small secondary" data-a="copy">${I('copy')} Copy</button></div>
        <a class="mt8" style="display:inline-block" href="https://foscos.fssai.gov.in/" target="_blank" rel="noopener">Open the FSSAI portal to check the number</a></div>
      ${decided ? `<div class="band ${k.status === 'rejected' ? 'pink' : 'green'}">${esc(k.status === 'rejected' ? 'Rejected: ' + k.rejectReason : 'Approved')} by ${esc(k.reviewer || '')}</div>` : `<div class="card"><div class="label">Checklist</div>${checks.map((c, i) => `<label class="row gap12 mt12" style="cursor:pointer"><input type="checkbox" data-ck="${i}" style="width:24px;height:24px;accent-color:var(--green)"><span class="bodyL">${c}</span></label>`).join('')}
        <div class="field"><label for="vu">Licence valid until (optional)</label><input type="date" class="input" id="vu"></div></div>
      <div class="sticky" style="bottom:0"><div class="row"><button class="btn primary grow" data-a="ok" disabled>Approve</button><button class="btn secondary grow" data-a="no">Reject</button><a class="btn text" href="tel:+91${esc(k.phone)}">${I('phone')} Call cook</a></div></div>`}
      ${k.history.length ? `<div class="card"><div class="label">Audit log</div>${k.history.map(h => `<p class="caption mt8">${esc(H.dt(h.at))} · ${esc(h.by)}: ${esc(h.action)} ${h.why ? '(' + esc(h.why) + ')' : ''}</p>`).join('')}</div>` : ''}`;
    $('[data-a=back]', det).onclick = () => H.nav('/review');
    $('[data-a=copy]', det).onclick = () => H.copy(k.fssaiNumber);
    const z = $('[data-a=zoom]', det); if (z) z.onclick = () => H.sheet(`<img src="${esc(k.fssaiPhoto)}" alt="FSSAI licence" style="width:100%;touch-action:pinch-zoom">`);
    if (decided) return;
    const okb = $('[data-a=ok]', det);
    $$('[data-ck]', det).forEach(c => c.onchange = () => okb.disabled = !$$('[data-ck]', det).every(x => x.checked));
    okb.onclick = async () => {
      const v = await H.dialog({ title: `Approve ${k.kitchenName}?`, sub: `${k.firstName} will be told straight away.`, buttons: [{ label: 'Approve', value: 1 }, { label: 'Cancel', kind: 'secondary', value: 0 }] });
      if (!v) return;
      try { await H.api('POST', `/admin/applications/${k.id}/approve`, { validUntil: $('#vu', det).value || null }); H.toast('Approved. The cook has been told.'); H.nav('/review'); } catch (e) { H.err(e); }
    };
    $('[data-a=no]', det).onclick = () => {
      let reason = null;
      const reasons = (H.meta && H.meta.templates && Object.keys(H.meta.templates).length) ? H.meta.templates : { 'FSSAI photo not clear': 'The FSSAI photo is not clear enough to read.', "Name or number doesn't match": 'The name or number on the FSSAI paper does not match your kitchen details.', 'Licence expired': 'The FSSAI licence has expired.', 'Address not verified': 'We could not verify your address.', 'Other': 'Other: {note}' };
      H.sheet(`<h2>Why are you rejecting this?</h2><div class="chips wrap mt12">${Object.keys(reasons).map(r => `<button class="chip" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>
        <div class="field"><label for="nt">Note (optional)</label><textarea class="input" id="nt" maxlength="200"></textarea></div>
        <div class="label mt16">The cook will receive</div><div class="card flat mt8" id="pv" style="background:var(--cream)"><p class="body">Pick a reason to see the message.</p></div>
        <button class="btn danger mt16" data-a="send" disabled>Send rejection</button>`, {
        mount(el, api) {
          const pv = () => { if (!reason) return; const txt = reasons[reason].replace('{note}', $('#nt', el).value); $('#pv', el).innerHTML = `<p class="bodyL" style="margin:0">Hi ${esc(k.firstName)}, we couldn't approve your application yet. Reason: ${esc(txt)} Please fix it and send it again. Need help? Reply here.</p>`; };
          $$('[data-r]', el).forEach(b => b.onclick = () => { reason = b.dataset.r; $$('[data-r]', el).forEach(x => x.classList.toggle('on', x === b)); $('[data-a=send]', el).disabled = false; pv(); });
          $('#nt', el).oninput = pv;
          $('[data-a=send]', el).onclick = e => H.busy(e.target, async () => { try { await H.api('POST', `/admin/applications/${k.id}/reject`, { reason, note: $('#nt', el).value.trim() }); api.close(); H.toast('Rejection sent. The cook can fix and resubmit.'); H.nav('/review'); } catch (x) { H.err(x); } });
        }
      });
    };
  }

  /* ---------- A-05 / A-06 Orders ---------- */
  async function orders(p, silent) {
    if (p.tab) S.tab = p.tab;
    const d = await H.api('GET', '/admin/orders?tab=' + S.tab);
    const tabs = [['waiting', 'Waiting for cook'], ['confirmed', 'Confirmed'], ['cooking', 'Cooking'], ['ready', 'Ready'], ['collected', 'Collected'], ['issues', 'Issues'], ['closed', 'Closed']];
    shell(`<div class="screen">${head('Live orders', refreshBtn())}<div class="chips">${tabs.map(([k, l]) => `<button class="chip ${S.tab === k ? 'on' : ''}" data-t="${k}">${l} · ${d.counts[k] || 0}</button>`).join('')}</div>
      <div class="split mt16 ${p.id ? 'has-detail' : ''}"><div class="listpane">${d.rows.length ? `<div class="ord-mob">${d.rows.map(r => `<div class="card tap ord-mcard" data-id="${r.id}" style="${p.id === r.id ? 'border:1.5px solid var(--green);background:var(--butter-soft)' : ''}"><div class="om-top"><span class="om-code">${esc(r.short)}</span>${pill(r.status)}</div><div class="om-mid"><b>${esc(r.kitchen)}</b> <span class="muted">→ ${esc(r.customer)}</span></div><div class="caption">${esc(r.dish)}</div>${r.issues.length ? `<div class="caption err">${I('warning-circle')} ${esc(r.issues[0])}</div>` : ''}<div class="om-foot"><span>${I('clock')} ${esc(r.dayLabel)} · ${esc(r.slot)}</span><span class="price" style="font-size:15px">₹${r.total}</span></div></div>`).join('')}</div><div class="card tbl-desk" style="padding:0;overflow:auto"><table class="tbl"><thead><tr><th>Order</th><th>Kitchen</th><th>Customer</th><th>Dish</th><th>Slot</th><th>₹</th><th>Status</th><th>Age</th></tr></thead><tbody>${d.rows.map(r => `<tr class="tap" data-id="${r.id}" style="${p.id === r.id ? 'background:var(--butter-soft)' : ''}"><td><b>${esc(r.short)}</b></td><td>${esc(r.kitchen)}</td><td>${esc(r.customer)}</td><td>${esc(r.dish)}</td><td>${esc(r.dayLabel)}<br><span class="caption">${esc(r.slot)}</span></td><td>${r.total}</td><td>${pill(r.status)}${r.issues.length ? `<div class="caption err mt4">${esc(r.issues[0])}</div>` : ''}</td><td>${r.ageMin < 60 ? r.ageMin + 'm' : Math.floor(r.ageMin / 60) + 'h'}</td></tr>`).join('')}</tbody></table></div>` : `<div class="card empty"><p class="body">No orders here.</p></div>`}</div><div class="detail" id="det"></div></div></div>`, '/orders', !!silent);
    $$('[data-t]').forEach(b => b.onclick = () => {
      S.tab = b.dataset.t;
      try { history.replaceState(null, '', '#/orders?tab=' + S.tab); } catch (e) { }
      orders({ tab: S.tab }, true);
    });
    const activeChip = $('[data-t].on'); if (activeChip) activeChip.scrollIntoView({ inline: 'center', block: 'nearest' });
    $$('[data-id]').forEach(r => r.onclick = () => H.nav('/orders/' + r.dataset.id));
    if (p.id) orderDetail(p.id, p);
    wireRefresh(() => orders(p, true));
    tickClock();
    refreshFn = () => { if (!$('.sheet') && !$('.dialog')) orders(p, true); };
    if (!silent) every(20000, () => { if (!$('.sheet') && !$('.dialog')) orders(p, true); });
  }
  async function orderDetail(id, p) {
    const o = await H.api('GET', '/admin/orders/' + id);
    const det = $('#det');
    const paid = o.total - o.refunded;
    det.innerHTML = `<button class="btn text" data-a="back" style="padding-left:0">${I('arrow-left')} Back to orders</button>
      <div class="card mt8"><div class="row between"><h2>Order ${esc(o.short)}</h2>${pill(o.status)}</div><p class="caption">${esc(o.id)}</p>
        ${o.allIssues.filter(i => !i.resolved).map(i => `<div class="band pink mt8">${I('warning-circle')} ${esc(i.type)}</div>`).join('')}</div>
      <div class="card"><div class="label">Timeline</div>${o.timeline.map(t => `<div class="row gap12 mt8"><i style="width:12px;height:12px;border-radius:12px;background:${t.at ? 'var(--green)' : 'var(--line)'};display:inline-block"></i><span class="grow ${t.at ? '' : 'muted'}">${esc(t.label)}</span><span class="caption">${t.at ? esc(H.dt(t.at)) : '—'}</span></div>`).join('')}</div>
      <div class="card"><div class="label">Details</div>
        <p class="bodyL mt8" style="margin-bottom:0">${o.items.map(i => `${i.qty} × ${esc(i.name)}${i.choices.length ? ' (' + esc(i.choices.join(', ')) + ')' : ''}${i.note ? ` "${esc(i.note)}"` : ''}`).join('<br>')}</p>
        <p class="body mt8">Customer: ${esc(o.customer)} · <a href="tel:+91${esc(o.customerPhone)}">+91 ${esc(o.customerPhone)}</a><br>Cook: ${esc(o.cook)}, ${esc(o.kitchen)} · <a href="tel:+91${esc(o.cookPhone)}">+91 ${esc(o.cookPhone)}</a><br>Slot: ${esc(o.dayLabel)} ${esc(o.meal)}, ${esc(o.slot)}${o.distanceKm != null ? ` · ${o.distanceKm} km` : ''}<br>
        Amount: ₹${o.total}${o.refunded ? ` · refunded ₹${o.refunded}` : ''}<br>Payment: ${esc((o.payment && (o.payment.ref || o.payment.mode)) || '—')}${o.payment && o.payment.app ? ' via ' + esc(o.payment.app) : ''}</p>
        ${o.feedback ? `<p class="body">Feedback: ${esc({ home: 'Just like home', good: 'Good', notyet: 'Not yet' }[o.feedback.taste] || '—')} · amount ${esc(o.feedback.amount || '—')}${o.feedback.tags.length ? ' · ' + esc(o.feedback.tags.join(', ')) : ''}</p>` : ''}
        ${o.refunds.map(r => `<p class="caption">Refund ₹${r.amount} · ${esc(r.reason)} · ${esc(r.by)} · ${esc(H.dt(r.at))} · ${esc(r.ref)}</p>`).join('')}</div>
      <div class="card"><div class="row wrap gap8"><a class="btn small secondary" href="tel:+91${esc(o.customerPhone)}">${I('phone')} Call customer</a><a class="btn small secondary" href="tel:+91${esc(o.cookPhone)}">${I('phone')} Call cook</a>
        ${paid > 0 ? `<button class="btn small secondary" data-a="refund">${I('arrow-counter-clockwise')} Refund</button>` : ''}
        ${['ready', 'cooking', 'confirmed', 'missed'].includes(o.status) ? `<button class="btn small secondary" data-a="collect">${I('check')} Mark collected</button>` : ''}
        ${o.allIssues.some(i => !i.resolved) ? `<button class="btn small primary" data-a="resolve">Mark issue handled</button>` : ''}</div></div>
      ${o.log.length ? `<div class="card"><div class="label">Audit log</div>${o.log.map(h => `<p class="caption mt8">${esc(H.dt(h.at))} · ${esc(h.by)}: ${esc(h.action)} ${h.why ? '(' + esc(h.why) + ')' : ''}</p>`).join('')}</div>` : ''}`;
    $('[data-a=back]', det).onclick = () => H.nav('/orders');
    const rf = $('[data-a=refund]', det); if (rf) rf.onclick = () => {
      let type = 'full', reason = null;
      H.sheet(`<h2>Refund</h2><div class="chips wrap mt12"><button class="chip on" data-ty="full">Full refund</button><button class="chip" data-ty="partial">Partial refund</button></div>
        <div class="field hidden" id="amf"><label for="am">Amount (up to ₹${paid})</label><input class="input" id="am" inputmode="numeric"></div>
        <div class="label mt16">Reason (required)</div><div class="chips wrap mt8">${['Cook did not reply', 'Cook cancelled', 'Quality complaint', 'Customer request', 'Other'].map(r => `<button class="chip" data-r="${r}">${r}</button>`).join('')}</div>
        <div class="field"><label for="nt">Note</label><input class="input" id="nt"></div>${['waiting', 'confirmed', 'cooking', 'ready'].includes(o.status) ? '<p class="caption mt8">A full refund also cancels this order and tells the cook.</p>' : ''}
        <button class="btn danger mt16" data-a="go" disabled>Refund ₹${paid}</button>`, {
        mount(el, api) {
          const btn = $('[data-a=go]', el);
          const upd = () => { const amt = type === 'full' ? paid : (+$('#am', el).value || 0); btn.textContent = `Refund ₹${amt}`; btn.disabled = !reason || !(amt > 0) || amt > paid; };
          $$('[data-ty]', el).forEach(b => b.onclick = () => { type = b.dataset.ty; $$('[data-ty]', el).forEach(x => x.classList.toggle('on', x === b)); $('#amf', el).classList.toggle('hidden', type === 'full'); upd(); });
          $$('[data-r]', el).forEach(b => b.onclick = () => { reason = b.dataset.r; $$('[data-r]', el).forEach(x => x.classList.toggle('on', x === b)); upd(); });
          $('#am', el).oninput = upd;
          btn.onclick = () => H.busy(btn, async () => { try { const r = await H.api('POST', `/admin/orders/${o.id}/refund`, { type, amount: +$('#am', el).value, reason, note: $('#nt', el).value }); api.close(); H.toast(`Refund of ₹${r.amount} sent.`); render(orders, p); } catch (x) { H.err(x); } });
        }
      });
    };
    const co = $('[data-a=collect]', det); if (co) co.onclick = async () => {
      let reason = '';
      const v = await H.dialog({ title: 'Mark collected?', sub: 'A reason is needed. It goes in the audit log.', html: '<input class="input mt12" id="why" placeholder="For example: cook confirmed by phone">', buttons: [{ label: 'Mark collected', value: 1 }, { label: 'Cancel', kind: 'secondary', value: 0 }], mount: d => $('#why', d).oninput = e => reason = e.target.value });
      if (v) try { await H.api('POST', `/admin/orders/${o.id}/collect`, { reason }); H.toast('Marked collected.'); render(orders, p); } catch (e) { H.err(e); }
    };
    const rs = $('[data-a=resolve]', det); if (rs) rs.onclick = async () => { await H.api('POST', `/admin/orders/${o.id}/resolve`, {}); H.toast('Issue marked handled.'); render(orders, p); };
  }

  /* ---------- A-07 Cooks ---------- */
  async function cooks(p, silent) {
    const list = await H.api('GET', '/admin/cooks');
    const reviewList = list.filter(c => c.status === 'in_review');
    const liveList = list.filter(c => c.label === 'Live');
    const otherList = list.filter(c => c.status !== 'in_review' && c.label !== 'Live');
    const totalOrders = list.reduce((a, c) => a + (c.ordersWeek || 0), 0);
    const ratedCooks = list.filter(c => c.homePct != null);
    const avgHome = ratedCooks.length ? Math.round(ratedCooks.reduce((a, c) => a + c.homePct, 0) / ratedCooks.length) : null;
    const nowTs = H.now();
    const ago = ts => {
      if (!ts) return 'Recently';
      const hrs = Math.max(0, Math.round((nowTs - ts) / 3600000));
      if (hrs < 1) return Math.max(1, Math.round((nowTs - ts) / 60000)) + 'm ago';
      return hrs < 48 ? hrs + 'h ago' : Math.round(hrs / 24) + 'd ago';
    };
    const nowTime = new Date(nowTs).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
    const stp = s => ({ Live: 'green', Paused: 'count', Suspended: 'pink', 'In review': 'count', Rejected: 'pink' }[s] || 'grey');
    const heartPill = pct => {
      if (pct == null) return `<span class="ck-hpill mute">New</span>`;
      const good = pct >= 80;
      return `<span class="ck-hpill ${good ? 'good' : 'warm'}">${I('heart', 'fill')} ${pct}%</span>`;
    };
    const headRight = `<div class="row gap8" style="align-items:center;flex-wrap:nowrap">
      <button type="button" class="ck-invite-btn" data-a="invite">${I('plus')} Invite</button>
      <span class="ck-time">${esc(nowTime)}</span>
      ${refreshBtn()}
    </div>`;
    const bodyHtml = `
      <div class="ck-kpis">
        <div class="ck-kpi live"><div class="ck-kv"><span class="ck-ldot"></span>${liveList.length}</div><div class="ck-kl">Live</div></div>
        <div class="ck-kpi rev"><div class="ck-kv">${I('hourglass-medium', 'fill')}${reviewList.length}</div><div class="ck-kl">In Review</div></div>
        <div class="ck-kpi ord"><div class="ck-kv">${I('cube', 'fill')}${totalOrders}</div><div class="ck-kl">Orders</div></div>
        <div class="ck-kpi home"><div class="ck-kv">${I('heart', 'fill')}${avgHome == null ? '—' : avgHome + '%'}</div><div class="ck-kl">Like Home</div></div>
      </div>

      ${reviewList.length ? `<section class="ck-sec">
        <div class="ck-sec-h">${I('hourglass-medium', 'fill')} <span>Review required</span> <span class="ck-cnt">(${reviewList.length})</span></div>
        <div class="col gap8">${reviewList.map(c => `<article class="ck-card" data-id="${c.id}">
          <div class="ck-av-wrap"><img class="ck-av" src="${esc(c.face || 'img/cook-lakshmi.jpg')}" alt="${esc(c.cook)}"></div>
          <div class="ck-info">
            <div class="ck-name">${esc(c.kitchenName)}</div>
            <div class="ck-meta">${esc(c.area)}, ${esc(c.city)} · ${esc(ago(c.submittedAt))}</div>
            ${c.alerts.length ? `<div class="caption err mt4">${I('warning-circle')} ${esc(c.alerts[0])}</div>` : ''}
          </div>
          <button type="button" class="ck-rev-btn" data-rev="${c.id}">Review ${I('arrow-right')}</button>
        </article>`).join('')}</div>
      </section>` : ''}

      <section class="ck-sec">
        <div class="ck-sec-h"><span class="ck-ldot"></span> <span>Live kitchens</span> <span class="ck-cnt">(${liveList.length})</span></div>
        ${liveList.length ? `<div class="col gap8">${liveList.map((c, idx) => `<article class="ck-card tap" data-id="${c.id}" style="${p.id === c.id ? 'border-color:var(--green);background:#F7FCF8' : ''}">
          <div class="ck-av-wrap"><img class="ck-av" src="${esc(c.face || 'img/cook-lakshmi.jpg')}" alt="${esc(c.cook)}"><span class="ck-av-dot"></span></div>
          <div class="ck-info">
            <div class="ck-name">${esc(c.kitchenName)}</div>
            <div class="ck-meta">${esc(c.area)}, ${esc(c.city)} · ${c.ordersWeek} ${c.ordersWeek === 1 ? 'order' : 'orders'}${idx === 0 ? ' (7d)' : ''}</div>
            ${c.alerts.length ? `<div class="caption err mt4">${I('warning-circle')} ${esc(c.alerts[0])}</div>` : ''}
          </div>
          ${heartPill(c.homePct)}
        </article>`).join('')}</div>` : `<div class="card flat"><p class="body" style="margin:0">No live kitchens right now.</p></div>`}
      </section>

      ${otherList.length ? `<section class="ck-sec">
        <div class="ck-sec-h">${I('pause-circle', 'fill')} <span>Other kitchens</span> <span class="ck-cnt">(${otherList.length})</span></div>
        <div class="col gap8">${otherList.map(c => `<article class="ck-card tap" data-id="${c.id}" style="${p.id === c.id ? 'border-color:var(--green);background:#F7FCF8' : ''}">
          <div class="ck-av-wrap"><img class="ck-av" src="${esc(c.face || 'img/cook-lakshmi.jpg')}" alt="${esc(c.cook)}"></div>
          <div class="ck-info">
            <div class="ck-name">${esc(c.kitchenName)}</div>
            <div class="ck-meta">${esc(c.area)}, ${esc(c.city)} · ${c.ordersWeek} ${c.ordersWeek === 1 ? 'order' : 'orders'}</div>
            ${c.alerts.length ? `<div class="caption err mt4">${I('warning-circle')} ${esc(c.alerts[0])}</div>` : ''}
          </div>
          <span class="pill ${stp(c.label)}">${esc(c.label)}</span>
        </article>`).join('')}</div>
      </section>` : ''}`;

    shell(`<div class="screen ck-screen">
      <div class="ck-top">
        <div class="row gap8" style="align-items:center"><h1 class="ck-h1">Cooks</h1><span class="ck-total">${list.length}</span></div>
        ${headRight}
      </div>
      <div class="split ${p.id ? 'has-detail' : ''}"><div class="listpane">${bodyHtml}</div><div class="detail" id="det"></div></div>
    </div>`, '/cooks', !!silent);
    const a = app();
    $$('[data-rev]', a).forEach(b => b.onclick = e => { e.stopPropagation(); H.nav('/review/' + b.dataset.rev); });
    $$('[data-id]', a).forEach(r => r.onclick = () => H.nav('/cooks/' + r.dataset.id));
    $('[data-a=invite]', a).onclick = inviteSheet;
    wireRefresh(() => cooks(p, true));
    if (p.id) cookDetail(p.id, p);
    refreshFn = () => { if (!$('.sheet') && !$('.dialog')) cooks(p, true); };
  }
  async function cookDetail(id, p) {
    const k = await H.api('GET', '/admin/cooks/' + id); const det = $('#det');
    det.innerHTML = `<button class="btn text" data-a="back" style="padding-left:0">${I('arrow-left')} Back to cooks</button>
      <div class="card mt8 row gap12"><img class="face" src="${esc(k.facePhoto || '')}" alt=""><div class="grow"><h2>${esc(k.kitchenName)}</h2><div class="body">${esc(k.title)} · <a href="tel:+91${esc(k.phone)}">+91 ${esc(k.phone)}</a></div><div class="body">${esc(k.fullAddress)}</div></div></div>
      <div class="card"><div class="label">Performance</div><div class="tiles5 mt8" style="grid-template-columns:repeat(3,1fr)">${[['Orders', k.perf.orders], ['Collected', k.stats.meals], ['% like home', k.stats.homePct == null ? '—' : k.stats.homePct + '%'], ['Declined', k.perf.declined], ['Missed replies', k.perf.expired], ['No-shows', k.perf.missed]].map(([l, v]) => `<div><div class="h2">${v}</div><div class="caption">${l}</div></div>`).join('')}</div>
        <p class="body mt12">FSSAI ${esc(k.fssaiNumber)}${k.licenceValidUntil ? ' · valid until ' + esc(k.licenceValidUntil) : ''} · UPI ${esc(k.upi || '—')} · balance due ₹${k.balance}</p></div>
      <div class="card"><div class="label">Plates</div>${k.dishes.map(d => `<div class="row gap8 mt8">${H.vegMark(d.veg)}<span class="grow">${esc(d.name)}</span><span class="price">₹${d.price}</span><span class="caption">${d.capacity}/day</span></div>`).join('') || '<p class="body">No plates yet.</p>'}</div>
      <div class="card"><div class="label">Recent complaints</div>${k.complaints.length ? k.complaints.map(c => `<p class="body mt8">${esc(c.date)} · ${esc(c.taste === 'notyet' ? 'Not yet' : '')} ${esc(c.tags.join(', '))} <a href="#/orders/${c.id}">open</a></p>`).join('') : '<p class="body mt8">None.</p>'}</div>
      <div class="card"><div class="row wrap gap8">${k.status === 'live' ? `<button class="btn small secondary" data-st="paused">Pause kitchen</button>` : ''}${k.status !== 'suspended' && ['live', 'paused', 'approved'].includes(k.status) ? `<button class="btn small danger" data-st="suspended">Suspend cook</button>` : ''}${['paused', 'suspended'].includes(k.status) ? `<button class="btn small primary" data-st="live">Reinstate</button>` : ''}${k.status === 'in_review' ? `<button class="btn small primary" data-go="/review/${k.id}">Review application</button>` : ''}</div></div>
      ${k.history.length ? `<div class="card"><div class="label">Audit log</div>${k.history.map(h => `<p class="caption mt8">${esc(H.dt(h.at))} · ${esc(h.by)}: ${esc(h.action)} ${h.why ? '(' + esc(h.why) + ')' : ''}</p>`).join('')}</div>` : ''}`;
    $('[data-a=back]', det).onclick = () => H.nav('/cooks');
    $$('[data-go]', det).forEach(b => b.onclick = () => H.nav(b.dataset.go));
    $$('[data-st]', det).forEach(b => b.onclick = async () => {
      const st = b.dataset.st; let reason = '';
      const title = { paused: 'Pause kitchen?', suspended: 'Suspend cook?', live: 'Reinstate?' }[st];
      const sub = st === 'suspended' ? `Suspending hides ${k.kitchenName} from customers and refunds any open orders. Continue?` : st === 'paused' ? `${k.kitchenName} will be hidden from customers. Accepted orders stay.` : `${k.kitchenName} will be live again.`;
      const v = await H.dialog({ title, sub, html: '<input class="input mt12" id="why" placeholder="Reason (required)">', buttons: [{ label: st === 'suspended' ? 'Suspend' : st === 'paused' ? 'Pause' : 'Reinstate', value: 1, kind: st === 'suspended' ? 'danger' : 'primary' }, { label: 'Cancel', kind: 'secondary', value: 0 }], mount: d => $('#why', d).oninput = e => reason = e.target.value });
      if (!v) return; if (!reason.trim()) return H.toast('A reason is needed.');
      try { await H.api('POST', `/admin/cooks/${k.id}/status`, { status: st, reason }); H.toast('Done.'); render(cooks, p); } catch (e) { H.err(e); }
    });
  }
  function inviteSheet() {
    H.sheet(`<h2>Invite a cook</h2><p class="body mt4">Sends a WhatsApp invite with the cook app link.</p><div class="field"><label for="iph">Cook's mobile number</label><div class="prefix"><span>+91</span><input id="iph" type="tel" inputmode="numeric" placeholder="9876543210"></div></div><div class="field"><label for="ct">City</label><input class="input" id="ct" placeholder="Chennai"></div><button class="btn primary mt16" data-a="go">Send invite</button>`, {
      mount(el, api) {
        const iph = $('#iph', el);
        iph.oninput = () => { const c = iph.value.replace(/\D/g, '').slice(-10); if (iph.value !== c) iph.value = c; };
        $('[data-a=go]', el).onclick = async e => { try { await H.api('POST', '/admin/invite', { phone: iph.value, city: $('#ct', el).value, link: H.mode === 'server' ? location.origin + '/cook' : location.href.split('admin.html')[0] + 'cook.html' }); api.close(); H.toast('Invite sent.'); } catch (x) { H.err(x); } };
      }
    });
  }

  /* ---------- More ---------- */
  function more() {
    shell(`<div class="screen">${head('More')}<div class="card" style="padding:0 16px">${[['/payouts', 'wallet', 'Payouts'], ['/insights', 'chart-bar', 'Insights and pilot scorecard'], ['/settings', 'gear', 'Settings'], ['/messages', 'chat-text', 'Messages sent (SMS, WhatsApp)'], ['/audit', 'list-checks', 'Audit log']].map(([p, ic, l]) => `<button class="listrow" data-go="${p}">${I(ic)}<span class="grow label">${l}</span>${I('caret-right')}</button>`).join('')}</div>
      <button class="btn secondary mt24" data-a="out">Log out</button></div>`, '/more');
    $$('[data-go]').forEach(b => b.onclick = () => H.nav(b.dataset.go));
    $('[data-a=out]').onclick = async () => { await H.api('POST', '/auth/logout').catch(() => { }); H.setToken(null); S.user = null; login(); };
  }

  /* ---------- A-08 Payouts ---------- */
  async function payouts(p, silent) {
    const d = await H.api('GET', '/admin/payouts');
    shell(`<div class="screen">${head('Payouts', refreshBtn())}<p class="body">Balance = collected orders − refunds − Homie's commission (${d.commissionPct}%). Paid by hand in the MVP.</p>
      <div class="chips mt12"><button class="chip ${S.ptab === 'due' ? 'on' : ''}" data-pt="due">To pay · ${d.due.length}</button><button class="chip ${S.ptab === 'hist' ? 'on' : ''}" data-pt="hist">History</button></div>
      <div class="card mt12" style="padding:0;overflow:auto">${S.ptab === 'due' ? (d.due.length ? `<table class="tbl"><thead><tr><th>Kitchen</th><th>UPI ID</th><th>Amount</th><th></th></tr></thead><tbody>${d.due.map(r => `<tr><td><b>${esc(r.kitchen)}</b></td><td>${esc(r.upi)} <button class="btn text" style="height:32px" data-copy="${esc(r.upi)}">${I('copy')}</button></td><td class="price">₹${r.amount}</td><td><button class="btn small primary" data-pay="${r.cookId}" data-amt="${r.amount}" data-k="${esc(r.kitchen)}">Mark as paid</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty"><p class="body">Nothing to pay.</p></div>')
        : (d.history.length ? `<table class="tbl"><thead><tr><th>Date</th><th>Kitchen</th><th>Amount</th><th>UTR</th><th>By</th></tr></thead><tbody>${d.history.map(r => `<tr><td>${esc(H.dt(r.paidAt))}</td><td>${esc(r.kitchen)}</td><td>₹${r.amount}</td><td>${esc(r.utr)}</td><td>${esc(r.by)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty"><p class="body">No payouts yet.</p></div>')}</div></div>`, '/more', !!silent);
    $$('[data-pt]').forEach(b => b.onclick = () => { S.ptab = b.dataset.pt; payouts(p, true); });
    $$('[data-copy]').forEach(b => b.onclick = () => H.copy(b.dataset.copy));
    $$('[data-pay]').forEach(b => b.onclick = () => H.sheet(`<h2>Mark ₹${b.dataset.amt} as paid</h2><p class="body mt4">${esc(b.dataset.k)}</p><div class="field"><label for="utr">UTR or reference number</label><input class="input" id="utr" autocomplete="off"></div><button class="btn primary mt16" data-a="ok" disabled>Confirm</button>`, {
      mount(el, api) { const u = $('#utr', el), ok = $('[data-a=ok]', el); u.oninput = () => ok.disabled = !u.value.trim(); ok.onclick = () => H.busy(ok, async () => { try { await H.api('POST', '/admin/payouts', { cookId: b.dataset.pay, utr: u.value }); api.close(); H.toast('Marked as paid. The cook has been told.'); payouts(p, true); } catch (x) { H.err(x); } }); }
    }));
    wireRefresh(() => payouts(p, true));
    refreshFn = () => { if (!$('.sheet')) payouts(p, true); };
  }

  /* ---------- A-09 Insights ---------- */
  async function insights(p, silent) {
    const demo = H.store.get('homie.a.demo') !== '0';
    const d = await H.api('GET', '/admin/insights?demo=' + (demo ? '1' : '0'));
    const n = d.paidCollected, T = d.target, col = n >= 15 ? 'var(--success)' : n >= 5 ? 'var(--sun)' : 'var(--berry)';
    const verdict = n >= 15 ? 'Go ahead' : n >= 5 ? 'Change the offer' : 'Drop this model';
    const fmax = Math.max(1, ...d.funnel.map(f => f[1])), hmax = Math.max(1, ...d.hist);
    const stat = (l, v, sub, ic, tone) => `<div class="card" style="padding:14px"><div class="row gap8">${ic ? `<span class="ic-tile ${tone || 'green'}" style="width:30px;height:30px;font-size:16px">${I(ic, 'fill')}</span>` : ''}<div class="caption grow">${l}</div></div><div class="h1 mt8" style="font-size:24px">${v}</div>${sub ? `<div class="caption mt4">${sub}</div>` : ''}</div>`;
    shell(`<div class="screen">${head('Insights', refreshBtn())}
      ${d.hasDemo ? `<label class="row gap8 body mb8"><input type="checkbox" id="dm" ${demo ? 'checked' : ''} style="accent-color:var(--green)"> Include demo orders</label>` : ''}
      <div class="dash-hero">
        <div class="dh-row">
          <div class="grow" style="min-width:0">
            <span class="dh-label">${I('rocket-launch', 'fill')} Did the pilot pass?</span>
            <div class="dh-val mt4" style="font-size:24px;line-height:28px">${n} of ${T} plates</div>
            <div class="mt8"><span class="pill ${n >= 15 ? 'green' : n >= 5 ? 'sun' : 'pink'}">${verdict}</span></div>
          </div>
          <div class="ring3d" style="background:conic-gradient(#FF9F1C 0% ${Math.min(100, Math.round(n / T * 100))}%, rgba(255,255,255,.18) ${Math.min(100, Math.round(n / T * 100))}%)"><span>${Math.round(n / T * 100)}%</span></div>
        </div>
        <div class="dh-sub mt8">15+: go ahead · 5–14: change the offer · under 5: drop</div>
      </div>
      <div class="sec-head mt24"><h2>${I('funnel', 'fill')} Funnel</h2><span class="caption">Step conversion</span></div>
      <div class="card mt12">${d.funnel.map(([l, v]) => `<div class="row gap8 mt8"><span class="label" style="width:104px;font-size:12.5px">${l}</span><div class="bar-h grow"><i style="width:${Math.max(v ? 4 : 0, v / fmax * 100)}%"></i></div><span class="price" style="width:34px;text-align:right;font-size:14px">${v}</span></div>`).join('')}</div>
      <div class="sec-head mt24"><h2>${I('star', 'fill')} North Star</h2></div><div class="tiles5 mt12">${stat('Repeat meals this week', d.repeatWeek, "Customer's 2nd+ collected meal", 'arrows-clockwise', 'leaf')}${stat('Came back in 7 days', d.repeat7, 'Returning customers', 'users-three', 'sun')}</div>
      <div class="sec-head mt24"><h2>${I('sliders-horizontal', 'fill')} Inputs</h2></div><div class="tiles5 mt12">${stat('Menu-to-order', d.menuToOrder + '%', 'Paid ÷ daily views', 'chart-line-up', 'green')}${stat('Live kitchens today', d.cooksLiveToday, 'With active menu', 'storefront', 'sun')}${stat('Ready on time', d.onTimePct + '%', 'Before slot starts', 'timer', 'leaf')}</div>
      <div class="sec-head mt24"><h2>${I('shield-check', 'fill')} Guardrails</h2></div><div class="tiles5 mt12">${stat('Complaints / 10 meals', d.per10, 'Quality check', 'warning-circle', 'pink')}${stat('Avg price / meal', '₹' + d.avgPrice, `Outside spend: ₹${d.outsideSpend}`, 'currency-inr', 'sun')}</div>
      <div class="sec-head mt24"><h2>${I('heart', 'fill')} Feedback</h2></div><div class="tiles5 mt12">${stat('Just like home', d.homePct + '%', 'Positive taste share', 'heart', 'pink')}${stat('Right amount', d.rightPct + '%', 'Portion satisfaction', 'check-circle', 'leaf')}<div class="card" style="padding:14px"><div class="caption">Top complaint tags</div><div class="chips wrap mt8">${d.tags.map(([t, c]) => `<span class="pill new">${esc(t)} × ${c}</span>`).join('') || '<span class="body">None yet</span>'}</div></div></div>
      <div class="sec-head mt24"><h2>${I('map-pin', 'fill')} Distance</h2></div><div class="card mt12"><div class="label">Median pickup distance: ${d.medianKm == null ? '—' : d.medianKm + ' km'}</div><div class="hist mt16" style="margin-bottom:24px">${d.hist.map((v, i) => `<div style="height:${v / hmax * 100}%" title="${v} orders"><span>${i === 5 ? '5+' : i + '–' + (i + 1)} km</span></div>`).join('')}</div><p class="caption">Helps decide if a delivery radius is needed later.</p></div>
      <button class="btn primary mt24" data-a="csv">${I('download-simple')} Download order log (CSV)</button></div>`, '/more', !!silent);
    wireRefresh(() => insights(p, true));
    const dm = $('#dm'); if (dm) dm.onchange = () => { H.store.set('homie.a.demo', dm.checked ? '1' : '0'); insights(p, true); };
    $('[data-a=csv]').onclick = async e => {
      let csv;
      if (H.mode === 'server') {
        const r = await fetch('/api/admin/export', { headers: { Authorization: 'Bearer ' + H.token() } });
        if (!r.ok) return H.toast("We couldn't download the CSV. Try again.");
        csv = await r.text();
      } else csv = (await H.api('GET', '/admin/export')).csv;
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `homie-order-log-${H.C.dateKey(H.now())}.csv`; a.click();
    };
  }

  /* ---------- A-10 Settings ---------- */
  async function settings() {
    const d = await H.api('GET', '/admin/settings'); const s = d.settings;
    const offH = Math.round(s.clockOffset / 36e5 * 10) / 10;
    shell(`<div class="screen">${head('Settings')}
      <h2>Cities</h2><div class="card mt12" style="padding:0 16px">${d.cities.map(c => `<div class="listrow" style="cursor:default"><span class="grow label">${esc(c.name)}</span><span class="caption">${d.waitlist.filter(w => w.city === c.name).length} on waitlist</span><button class="chip ${c.live ? 'on' : ''}" data-city="${esc(c.name)}" data-live="${c.live ? 0 : 1}">${c.live ? 'Live' : 'Not yet'}</button></div>`).join('')}
        <div class="row gap8" style="padding:12px 0"><input class="input grow" id="nc" placeholder="Add a city"><button class="btn small primary" data-a="addcity">Add</button></div></div>
      <h2 class="mt24">Orders</h2><div class="card mt12">
        <div class="row gap12"><div class="field grow" style="margin-top:0"><label>Cook reply window (minutes)</label><input class="input" id="aw" inputmode="numeric" value="${s.acceptWindowMin}"></div><div class="field grow" style="margin-top:0"><label>Homie commission (%)</label><input class="input" id="cm" inputmode="numeric" value="${s.commissionPct}"></div></div>
        <div class="row gap12"><div class="field grow"><label>Average spend outside the mess (₹)</label><input class="input" id="os" inputmode="numeric" value="${s.outsideSpend}"></div><div class="field grow"><label>Pilot: people shown the menu</label><input class="input" id="pt" inputmode="numeric" value="${s.pilotTarget}"></div></div>
        <div class="label mt16">Default cut-off for new cooks</div><div class="row gap8 mt8"><span class="body" style="width:60px">Lunch</span><select class="input" id="ld"><option value="prev" ${s.defaultLunchCutoff.day === 'prev' ? 'selected' : ''}>Night before</option><option value="same" ${s.defaultLunchCutoff.day === 'same' ? 'selected' : ''}>Same day</option></select><input type="time" class="input" id="lt" value="${s.defaultLunchCutoff.time}"></div>
        <div class="row gap8 mt8"><span class="body" style="width:60px">Dinner</span><select class="input" id="dd"><option value="prev" ${s.defaultDinnerCutoff.day === 'prev' ? 'selected' : ''}>Night before</option><option value="same" ${s.defaultDinnerCutoff.day === 'same' ? 'selected' : ''}>Same day</option></select><input type="time" class="input" id="dt" value="${s.defaultDinnerCutoff.time}"></div>
        <button class="btn primary mt16" data-a="saveo">Save</button></div>
      <h2 class="mt24">Reject reason messages</h2><div class="card mt12">${Object.entries(s.templates).map(([k, v]) => `<div class="field" style="margin-top:8px"><label>${esc(k)}</label><input class="input" data-tpl="${esc(k)}" value="${esc(v)}"></div>`).join('')}<button class="btn primary mt16" data-a="savet">Save messages</button></div>
      <h2 class="mt24">Allow-list</h2><div class="card mt12"><p class="body">Only these numbers can log in to admin. One per line.</p><textarea class="input mt8" id="al">${esc(s.allowlist.join('\n'))}</textarea><button class="btn primary mt12" data-a="saveal">Save allow-list</button></div>
      <h2 class="mt24">Pilot testing</h2><div class="card mt12"><div class="label">Demo clock</div><p class="body">Move time forward to test cut-offs, cooking, pickup and feedback. Now: <b>${esc(H.dt(d.now))}</b>${offH ? ` (shifted ${offH} h)` : ''}</p>
        <div class="row wrap gap8 mt8">${[['+30 min', 18e5], ['+1 hour', 36e5], ['+3 hours', 108e5], ['+12 hours', 432e5]].map(([l, v]) => `<button class="btn small secondary" data-clk="${v}">${l}</button>`).join('')}<button class="btn small text" data-clk="reset">Back to real time</button></div>
        <div class="row between mt16"><div><div class="label">Show OTP on screen</div><div class="caption">Turn off once SMS is connected</div></div><button class="switch ${s.devOtp ? 'on' : ''}" data-a="otp"></button></div>
        <div class="row wrap gap8 mt16"><button class="btn small secondary" data-a="clear">Clear demo orders</button><button class="btn small dangertext" data-a="reset">Reset all data</button></div></div>
      <p class="caption mt16">Running in ${H.mode === 'server' ? 'server mode: data is saved on the server.' : 'demo mode: data is saved in this browser.'}</p></div>`, '/more');
    const save = async b => { try { await H.api('PATCH', '/admin/settings', b); H.toast('Saved'); render(settings); } catch (e) { H.err(e); } };
    $$('[data-city]').forEach(b => b.onclick = async () => { await H.api('POST', '/admin/cities', { name: b.dataset.city, live: b.dataset.live === '1' }); render(settings); });
    $('[data-a=addcity]').onclick = async () => { const n = $('#nc').value.trim(); if (!n) return; const c = H.meta.localities.find(l => l.city.toLowerCase() === n.toLowerCase()); await H.api('POST', '/admin/cities', { name: n, live: false, lat: c && c.lat, lng: c && c.lng }); render(settings); };
    $('[data-a=saveo]').onclick = () => save({ acceptWindowMin: +$('#aw').value || 15, commissionPct: +$('#cm').value || 0, outsideSpend: +$('#os').value || 0, pilotTarget: +$('#pt').value || 50, defaultLunchCutoff: { day: $('#ld').value, time: $('#lt').value }, defaultDinnerCutoff: { day: $('#dd').value, time: $('#dt').value } });
    $('[data-a=savet]').onclick = () => { const t = {}; $$('[data-tpl]').forEach(i => t[i.dataset.tpl] = i.value); save({ templates: t }); };
    $('[data-a=saveal]').onclick = () => save({ allowlist: $('#al').value.split(/\s+/).filter(Boolean) });
    $$('[data-clk]').forEach(b => b.onclick = async () => { await H.api('PATCH', '/admin/settings', { clockShift: b.dataset.clk === 'reset' ? 'reset' : +b.dataset.clk }); await H.syncClock().catch(() => { }); H.toast('Clock moved.'); render(settings); });
    $('[data-a=otp]').onclick = () => save({ devOtp: !s.devOtp });
    $('[data-a=clear]').onclick = async () => { const v = await H.dialog({ title: 'Clear demo orders?', sub: 'Removes the sample orders and sample customers. Cooks stay.', buttons: [{ label: 'Clear', value: 1, kind: 'danger' }, { label: 'Cancel', value: 0, kind: 'secondary' }] }); if (v) { await H.api('POST', '/admin/clear-demo'); H.toast('Demo orders cleared.'); render(settings); } };
    $('[data-a=reset]').onclick = async () => { const v = await H.dialog({ title: 'Reset all data?', sub: 'Everything goes back to the starting sample data. This cannot be undone.', buttons: [{ label: 'Reset', value: 1, kind: 'danger' }, { label: 'Cancel', value: 0, kind: 'secondary' }] }); if (v) { await H.api('POST', '/admin/reset'); H.setToken(null); location.reload(); } };
  }
  async function messages() {
    const list = await H.api('GET', '/admin/messages');
    shell(`<div class="screen">${head('Messages sent')}<p class="body">Every SMS and WhatsApp message the system sent or queued.</p><div class="card mt12" style="padding:0;overflow:auto"><table class="tbl"><thead><tr><th>Time</th><th>To</th><th>Channel</th><th>Message</th><th>Status</th></tr></thead><tbody>${list.map(m => `<tr><td>${esc(H.dt(m.at))}</td><td>${esc(m.name ? m.name + ' ' : '')}<span class="caption">${esc(m.to)}</span></td><td>${esc(m.channel)}</td><td>${esc(m.text)}</td><td class="caption">${esc(m.status)}</td></tr>`).join('')}</tbody></table></div></div>`, '/more');
  }
  async function auditLog() {
    const list = await H.api('GET', '/admin/audit');
    shell(`<div class="screen">${head('Audit log')}<p class="body">Who did what, when and why.</p><div class="card mt12" style="padding:0;overflow:auto"><table class="tbl"><thead><tr><th>Time</th><th>Who</th><th>What</th><th>Target</th><th>Why</th></tr></thead><tbody>${list.map(a => `<tr><td>${esc(H.dt(a.at))}</td><td>${esc(a.by)}</td><td>${esc(a.action)}</td><td>${esc(a.target)}</td><td>${esc(a.why)}</td></tr>`).join('')}</tbody></table></div></div>`, '/more');
  }

  function start() { H.listen(S.user.id, () => { clearTimeout(S.rt); S.rt = setTimeout(() => refreshFn && refreshFn(), 400); }); setInterval(tickClock, 30000); }
  async function boot() {
    await H.init();
    clockSync();
    H.onLogout = () => { S.user = null; login(); };
    if (H.token()) { try { S.user = await H.api('GET', '/me'); if (S.user.role !== 'admin') throw 0; } catch (e) { H.setToken(null); S.user = null; } }
    if (!S.user) return login();
    start(); startRouter();
  }
  let routed = false;
  function startRouter() {
    if (routed) { H.nav('/', true); return; } routed = true;
    H.router({ '/': today, '/review': review, '/review/:id': review, '/orders': orders, '/orders/:id': orders, '/cooks': cooks, '/cooks/:id': cooks, '/more': more, '/payouts': payouts, '/insights': insights, '/settings': settings, '/messages': messages, '/audit': auditLog }, (fn, p) => { if (!S.user) return login(); render(fn, p); });
  }
  let clockStarted = false;
  function clockSync() {
    if (clockStarted) return; clockStarted = true;
    setInterval(() => H.syncClock().catch(() => { }), 60000); H.syncClock().catch(() => { });
  }
  boot();
})();
