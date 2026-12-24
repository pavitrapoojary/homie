/* Homie — PostHog + Microsoft Clarity analytics (auto-skips /demo & /playground sandboxes) */
(function () {
  'use strict';

  var POSTHOG_KEY = 'phc_sRTFNAjoN2985owf7WE4QV2chre3XnvADbbHLG3X8CcQ';
  // Change to 'https://eu.i.posthog.com' if your PostHog project is hosted in the EU region.
  var POSTHOG_HOST = 'https://us.i.posthog.com';
  var CLARITY_ID = 'zy54umseug';

  // Only run analytics on the production domain (skip localhost, preview URLs, /demo & /playground)
  var ALLOWED_HOST = 'homie-pink-five.vercel.app';
  var host = (window.location.hostname || '').toLowerCase();
  var p = window.location.pathname || '/';
  var isSandbox = (host !== ALLOWED_HOST) ||
    (window.self !== window.top) ||
    p.indexOf('/demo') === 0 ||
    p.indexOf('/playground') === 0 ||
    !!window.__homieDemoSandbox;

  if (isSandbox) {
    window.homieTrack = function () {};
    return;
  }

  // Official lightweight PostHog loader snippet
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group reset groups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags resetGroups onException startExceptionAutocapture stopExceptionAutocapture get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty clear_pending_revenue enableDebug frees tracking".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  var role = (document.body && document.body.getAttribute('data-role')) ||
    (p.indexOf('/customer') === 0 ? 'customer' :
     p.indexOf('/cook') === 0 ? 'cook' :
     p.indexOf('/admin') === 0 ? 'admin' : 'landing');

  window.posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: 'identified_only',
    autocapture: true,
    capture_pageview: false, // We fire $pageview manually below to cover SPA hash routes
    capture_pageleave: true,
    disable_session_recording: true // Clarity handles unlimited free session replays & heatmaps
  });

  window.posthog.register({ homie_app: role });

  // Official lightweight Microsoft Clarity loader snippet
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", CLARITY_ID);
  try { window.clarity('set', 'homie_app', role); } catch (_) {}

  // Track initial screen + every SPA hash route transition
  var lastRoute = '';
  function trackScreen() {
    var route = (window.location.pathname || '/') + (window.location.hash || '');
    if (route === lastRoute) return;
    lastRoute = route;
    window.posthog.capture('$pageview', {
      $current_url: window.location.href,
      homie_app: role,
      homie_route: route
    });
    try { window.clarity('set', 'homie_route', route); } catch (_) {}
  }

  trackScreen();
  window.addEventListener('hashchange', trackScreen);

  // Track meaningful semantic UI taps (data-a, data-nav, data-go)
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-a], [data-nav], [data-go]') : null;
    if (!el) return;
    var action = el.getAttribute('data-a') || el.getAttribute('data-nav') || el.getAttribute('data-go');
    if (!action) return;
    window.posthog.capture('ui_action', {
      homie_app: role,
      homie_route: lastRoute,
      action: action,
      label: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 60)
    });
  }, { capture: true, passive: true });

  window.homieTrack = function (eventName, props) {
    try {
      window.posthog.capture(eventName, Object.assign({ homie_app: role, homie_route: lastRoute }, props || {}));
    } catch (_) {}
  };
})();
