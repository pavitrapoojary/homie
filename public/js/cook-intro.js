/* Homie — Randomized playful cooking intro overlay when launching /cook */
(function () {
  'use strict';
  if (window.__homieCookIntro) return;
  window.__homieCookIntro = true;

  const STYLE_ID = 'homie-cook-intro-css';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .hci-ov {
        position: fixed; inset: 0; z-index: 9999;
        background:
          radial-gradient(circle at 20% 20%, rgba(252, 233, 159, .55) 0%, transparent 45%),
          radial-gradient(circle at 82% 80%, rgba(230, 242, 234, .6) 0%, transparent 48%),
          #FDF9E7;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 14px; padding: 24px; text-align: center;
        opacity: 0; animation: hciFadeIn .22s ease forwards;
        font-family: 'Noto Sans', system-ui, sans-serif; color: #2A2A1C;
      }
      @keyframes hciFadeIn { to { opacity: 1; } }
      .hci-logo { height: 92px; width: auto; mix-blend-mode: multiply; border-radius: 12px; animation: hciPop .45s cubic-bezier(.22,1,.36,1) both; }
      @keyframes hciPop { from { transform: scale(.86); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      .hci-stage {
        width: 220px; height: 180px; border-radius: 32px;
        background: #FFFFFF; border: 2px solid #EFE6D3;
        box-shadow: 0 18px 42px rgba(42, 42, 28, .12);
        display: grid; place-items: center; position: relative; overflow: hidden;
      }
      .hci-title {
        font: 700 22px/28px 'Baloo 2', system-ui, sans-serif; color: #3B5321; margin: 4px 0 0;
      }
      .hci-sub { font: 500 13.5px/18px 'Noto Sans', system-ui, sans-serif; color: #5E5B48; margin: 0; }
      .hci-skip {
        margin-top: 8px; border: 1.5px solid #DDD5C4; background: rgba(255,255,255,.85);
        color: #3B5321; border-radius: 999px; height: 34px; padding: 0 16px;
        font: 700 12.5px/14px 'Noto Sans', system-ui, sans-serif; cursor: pointer;
      }
      .hci-bar {
        width: 180px; height: 5px; border-radius: 999px; background: #EAE2D0; overflow: hidden; margin-top: 4px;
      }
      .hci-bar i {
        display: block; height: 100%; width: 0; border-radius: 999px;
        background: linear-gradient(90deg, #6B8E3A, #3B5321);
        animation: hciLoad 1.75s linear forwards;
      }
      @keyframes hciLoad { to { width: 100%; } }

      /* Scene 1: Chopping veggies */
      .hci-knife { transform-origin: 148px 82px; animation: hciChop .38s ease-in-out infinite; }
      @keyframes hciChop {
        0%, 100% { transform: rotate(-18deg) translateY(-10px); }
        50% { transform: rotate(4deg) translateY(10px); }
      }
      .hci-dice { animation: hciBounce .38s ease-in-out infinite alternate; }
      .hci-dice.d2 { animation-delay: .12s; }
      @keyframes hciBounce { from { transform: translateY(0); } to { transform: translateY(-7px); } }

      /* Scene 2: Gas flame & handi */
      .hci-flame { transform-origin: center bottom; animation: hciFlicker .28s ease-in-out infinite alternate; }
      @keyframes hciFlicker { from { transform: scaleY(.88) scaleX(.95); } to { transform: scaleY(1.14) scaleX(1.05); } }
      .hci-pot { animation: hciSimmer .48s ease-in-out infinite alternate; transform-origin: center bottom; }
      @keyframes hciSimmer { from { transform: translateY(0); } to { transform: translateY(-2px) rotate(.8deg); } }
      .hci-heart { animation: hciSteam 1.4s ease-in-out infinite; }
      .hci-heart.h2 { animation-delay: .45s; }
      @keyframes hciSteam {
        0% { opacity: 0; transform: translateY(8px) scale(.7); }
        40% { opacity: .95; }
        100% { opacity: 0; transform: translateY(-22px) scale(1.05); }
      }

      /* Scene 3: Mascot cooking */
      .hci-mascot {
        width: 168px; height: 168px; object-fit: contain; mix-blend-mode: multiply;
        -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 44%, transparent 72%);
        mask-image: radial-gradient(circle at 50% 50%, #000 44%, transparent 72%);
        animation: hciBob .55s ease-in-out infinite alternate;
      }
      @keyframes hciBob { from { transform: translateY(2px) rotate(-3deg); } to { transform: translateY(-6px) rotate(3deg); } }

      /* Scene 4: Puffing roti on tawa */
      .hci-roti { transform-origin: 110px 92px; animation: hciPuff .9s ease-in-out infinite alternate; }
      @keyframes hciPuff { from { transform: scaleY(.88) scaleX(1.02); } to { transform: scaleY(1.28) scaleX(.96); } }
    `;
    document.head.appendChild(st);
  }

  const VEGGIES = [
    { name: 'tomatoes', color: '#E53935', accent: '#6B8E3A' },
    { name: 'green capsicum', color: '#43A047', accent: '#2E7D32' },
    { name: 'purple onions', color: '#9C4D97', accent: '#E6B8E4' },
    { name: 'golden pumpkin', color: '#F7B127', accent: '#D89216' }
  ];

  const SCENES = [
    () => {
      const v = VEGGIES[Math.floor(Math.random() * VEGGIES.length)];
      return {
        id: 'chop-' + v.name,
        title: `Chopping fresh ${v.name}…`,
        sub: 'Setting up your Homie kitchen',
        html: `<svg viewBox="0 0 200 150" width="190" height="145" fill="none">
          <rect x="26" y="102" width="148" height="20" rx="8" fill="#D9B482" stroke="#9B7242" stroke-width="3"/>
          <circle cx="88" cy="90" r="14" fill="${v.color}"/>
          <circle cx="84" cy="86" r="4" fill="#FFFFFF" opacity=".35"/>
          <path d="M88 76c2-5 6-7 10-6" stroke="${v.accent}" stroke-width="3" stroke-linecap="round"/>
          <rect class="hci-dice" x="56" y="92" width="10" height="10" rx="3" fill="${v.color}"/>
          <rect class="hci-dice d2" x="42" y="94" width="9" height="9" rx="3" fill="${v.color}"/>
          <g class="hci-knife">
            <rect x="116" y="64" width="38" height="12" rx="5" fill="#4A3A28"/>
            <path d="M72 64h46v18H82a14 14 0 0 1-10-18Z" fill="#DFE6EC" stroke="#8C9AA6" stroke-width="2.5"/>
          </g>
        </svg>`
      };
    },
    () => ({
      id: 'flame',
      title: 'Lighting the stove…',
      sub: 'Warm flames & fresh tadka ahead',
      html: `<svg viewBox="0 0 200 150" width="190" height="145" fill="none">
        <path class="hci-heart" d="M100 36c-2-3-7-7-7-11 0-3 2-5 5-5 1 0 2 1 2 2 0-1 1-2 2-2 3 0 5 2 5 5 0 4-5 8-7 11Z" fill="#FD4754"/>
        <path class="hci-heart h2" d="M114 42c-2-3-6-5-6-9 0-2 2-4 4-4 1 0 2 1 2 2 0-1 1-2 2-2 2 0 4 2 4 4 0 4-4 6-6 9Z" fill="#FD4754"/>
        <g class="hci-pot">
          <path d="M56 64h88l-8 32a14 14 0 0 1-14 12H78a14 14 0 0 1-14-12l-8-32Z" fill="#3B5321"/>
          <path d="M48 64h104" stroke="#2C3F18" stroke-width="6" stroke-linecap="round"/>
          <path d="M84 64v-6a16 16 0 0 1 32 0v6" stroke="#2C3F18" stroke-width="5"/>
        </g>
        <g class="hci-flame">
          <path d="M74 126c0-10 8-18 8-18s8 8 8 18a8 8 0 0 1-16 0Z" fill="#3B82F6"/>
          <path d="M92 126c0-12 8-22 8-22s8 10 8 22a8 8 0 0 1-16 0Z" fill="#F7B127"/>
          <path d="M110 126c0-10 8-18 8-18s8 8 8 18a8 8 0 0 1-16 0Z" fill="#3B82F6"/>
        </g>
        <rect x="46" y="126" width="108" height="8" rx="4" fill="#3E4440"/>
      </svg>`
    }),
    () => ({
      id: 'mascot',
      title: 'Tying the apron…',
      sub: 'Your kitchen dashboard is warming up',
      html: `<img class="hci-mascot" src="img/empty-cook-orders.jpg" alt="">`
    }),
    () => ({
      id: 'roti',
      title: 'Puffing fresh rotis…',
      sub: 'Warm plates, happy neighbours',
      html: `<svg viewBox="0 0 200 150" width="190" height="145" fill="none">
        <path class="hci-heart" d="M86 44c-2-3-6-6-6-10 0-2 2-4 4-4 1 0 2 1 2 2 0-1 1-2 2-2 2 0 4 2 4 4 0 4-4 7-6 10Z" fill="#FD4754"/>
        <path class="hci-heart h2" d="M116 40c-2-3-6-5-6-9 0-2 2-4 4-4 1 0 2 1 2 2 0-1 1-2 2-2 2 0 4 2 4 4 0 4-4 6-6 9Z" fill="#FD4754"/>
        <ellipse class="hci-roti" cx="100" cy="90" rx="44" ry="20" fill="#F4C97A" stroke="#C9923A" stroke-width="3"/>
        <circle cx="88" cy="88" r="3" fill="#B57B27" opacity=".6"/>
        <circle cx="110" cy="94" r="4" fill="#B57B27" opacity=".5"/>
        <circle cx="102" cy="82" r="2.5" fill="#B57B27" opacity=".55"/>
        <path d="M36 112h128l-10 10H46l-10-10Z" fill="#2A2A1C"/>
        <rect x="148" y="106" width="34" height="8" rx="4" fill="#4A3A28"/>
      </svg>`
    })
  ];

  function pickScene() {
    let last = '';
    try { last = sessionStorage.getItem('homie.lastCookIntro') || ''; } catch (_) { }
    let pool = SCENES.map((fn, i) => ({ fn, i }));
    let choice = pool[Math.floor(Math.random() * pool.length)];
    let data = choice.fn();
    if (data.id === last && pool.length > 1) {
      choice = pool[(choice.i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
      data = choice.fn();
    }
    try { sessionStorage.setItem('homie.lastCookIntro', data.id); } catch (_) { }
    return data;
  }

  function playCookIntro(href) {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { location.href = href; return; }
    const sc = pickScene();
    const ov = document.createElement('div');
    ov.className = 'hci-ov';
    ov.setAttribute('role', 'status');
    ov.innerHTML = `
      <img class="hci-logo" src="img/logo-sm.png" alt="Homie">
      <div class="hci-stage">${sc.html}</div>
      <div class="hci-title">${sc.title}</div>
      <p class="hci-sub">${sc.sub}</p>
      <div class="hci-bar"><i></i></div>
      <button type="button" class="hci-skip">Skip →</button>
    `;
    document.body.appendChild(ov);
    let done = false;
    const go = () => { if (done) return; done = true; location.href = href; };
    const timer = setTimeout(go, 1750);
    ov.querySelector('.hci-skip').onclick = () => { clearTimeout(timer); go(); };
    ov.addEventListener('click', e => { if (e.target === ov) { clearTimeout(timer); go(); } });
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="/cook"], a[href="cook.html"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    e.preventDefault();
    playCookIntro(a.getAttribute('href'));
  });
})();
