/* Homie — Shared beginning logo animation with slow steam-rising hearts & Pacifico wordmark */
(function () {
  'use strict';
  if (window.__homieLogoIntro) return;
  window.__homieLogoIntro = true;

  // Never block embedded demo/playground iframes
  try { if (window.self !== window.top) return; } catch (_) { return; }
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  // Ensure Pacifico font is loaded on every app page
  if (!document.querySelector('link[href*="family=Pacifico"]')) {
    const fl = document.createElement('link');
    fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Pacifico&display=swap';
    document.head.appendChild(fl);
  }

  // Inject CSS once
  if (!document.getElementById('homie-logo-intro-css')) {
    const st = document.createElement('style');
    st.id = 'homie-logo-intro-css';
    st.textContent = `
      .hli-ov {
        position: fixed; inset: 0; z-index: 9999;
        background: #FDF9E7;
        display: grid; place-items: center;
        cursor: pointer;
        transition: opacity .45s ease;
      }
      .hli-ov.fade { opacity: 0; pointer-events: none; }
      .hli-wrap {
        width: 280px;
        display: flex; flex-direction: column; align-items: center;
        transform-origin: center center;
        transition: transform .45s cubic-bezier(.32, .05, .25, 1), opacity .4s ease;
      }
      .hli-house path.hli-stroke {
        stroke-dasharray: 980; stroke-dashoffset: 980;
        animation: hliDraw .5s .08s cubic-bezier(.22, .68, .28, 1) forwards;
      }
      @keyframes hliDraw { to { stroke-dashoffset: 0; } }
      .hli-win {
        fill: #EEF4E1;
        animation: hliLight .25s .58s ease forwards;
      }
      @keyframes hliLight { to { fill: #F7B127; } }

      /* Hearts float slowly upward & drift softly like real steam */
      .hli-heart {
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        animation: hliSteamFloat 2.6s ease-in-out infinite;
      }
      .hli-heart.h1 { animation-delay: .82s; }
      .hli-heart.h2 { animation-delay: 1.25s; }
      .hli-heart.h3 { animation-delay: 1.68s; }
      @keyframes hliSteamFloat {
        0%   { opacity: 0;   transform: translate(0px, 6px) scale(.62) rotate(-6deg); }
        22%  { opacity: .95; transform: translate(-3px, -10px) scale(.92) rotate(4deg); }
        52%  { opacity: .88; transform: translate(4px, -28px) scale(1.06) rotate(-5deg); }
        82%  { opacity: .45; transform: translate(-2px, -46px) scale(1.12) rotate(5deg); }
        100% { opacity: 0;   transform: translate(2px, -62px) scale(1.18) rotate(-3deg); }
      }

      .hli-word-wrap {
        position: relative;
        display: inline-flex; flex-direction: column; align-items: center;
        margin-top: 12px;
      }
      .hli-word {
        position: relative;
        font: 400 66px/1.12 'Pacifico', 'Lobster Two', cursive;
        color: #344D1B;
        padding: 0 10px 4px;
        white-space: nowrap;
        clip-path: inset(0 100% 0 0);
        animation: hliType .78s .58s cubic-bezier(.35, .15, .3, 1) forwards;
      }
      @keyframes hliType {
        from { clip-path: inset(0 100% 0 0); }
        to   { clip-path: inset(0 0% 0 0); }
      }
      .hli-smile {
        width: 158px; height: 16px; margin-top: -6px; overflow: visible;
      }
      .hli-smile path {
        stroke-dasharray: 180; stroke-dashoffset: 180;
        animation: hliSmileDraw .45s 1.25s ease-out forwards;
      }
      @keyframes hliSmileDraw { to { stroke-dashoffset: 0; } }
    `;
    document.head.appendChild(st);
  }

  function show() {
    if (document.getElementById('logoIntro')) return;
    const ov = document.createElement('div');
    ov.className = 'hli-ov';
    ov.id = 'logoIntro';
    ov.setAttribute('role', 'presentation');
    ov.title = 'Click to skip';
    ov.innerHTML = `
      <div class="hli-wrap" id="liWrap">
        <svg class="hli-house" viewBox="0 0 260 230" width="280" height="220" fill="none" style="overflow:visible">
          <rect x="166" y="64" width="22" height="40" rx="4" fill="#3B5321"/>
          <path class="hli-heart h1" d="M177 56c-4-5-11-10-11-17 0-5 3-8 7-8 2 0 4 1 4 4 0-3 2-4 4-4 4 0 7 3 7 8 0 7-7 12-11 17Z" fill="#FD4754"/>
          <path class="hli-heart h2" d="M198 52c-3-4-9-8-9-14 0-4 3-7 6-7 2 0 3 1 3 3 0-2 1-3 3-3 3 0 6 3 6 7 0 6-6 10-9 14Z" fill="#FD4754"/>
          <path class="hli-heart h3" d="M158 50c-3-4-8-7-8-12 0-4 2-6 5-6 2 0 3 1 3 3 0-2 1-3 3-3 3 0 5 2 5 6 0 5-5 8-8 12Z" fill="#FD4754"/>
          <path class="hli-stroke" d="M40 132 L130 58 L220 132 L206 132 L206 208 Q206 218 196 218 L64 218 Q54 218 54 208 L54 132 Z" fill="#FFFFFF" stroke="#3B5321" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
          <rect class="hli-win" x="94" y="134" width="72" height="62" rx="8" stroke="#3B5321" stroke-width="7"/>
          <line x1="130" y1="134" x2="130" y2="196" stroke="#3B5321" stroke-width="6"/>
          <line x1="94" y1="165" x2="166" y2="165" stroke="#3B5321" stroke-width="6"/>
        </svg>
        <div class="hli-word-wrap">
          <div class="hli-word">homie</div>
          <svg class="hli-smile" viewBox="0 0 160 18" fill="none" aria-hidden="true">
            <path d="M10 13 Q80 1 150 13" stroke="#F7B127" stroke-width="5.5" stroke-linecap="round"/>
          </svg>
        </div>
      </div>
    `;
    document.body.prepend(ov);

    const wrap = ov.querySelector('#liWrap');
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const target = document.getElementById('hdrLogo');
      if (target) {
        const from = wrap.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
        const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
        const sc = Math.max(0.22, to.height / from.height);
        wrap.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
        wrap.style.opacity = '0.2';
      } else {
        wrap.style.transform = 'scale(0.92)';
        wrap.style.opacity = '0';
      }
      ov.classList.add('fade');
      setTimeout(() => ov.remove(), 460);
    };
    const t = setTimeout(finish, 2900);
    ov.onclick = () => { clearTimeout(t); finish(); };
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
