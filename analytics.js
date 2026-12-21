(() => {
  'use strict';
  // Do not include preview deployments or personal form data in the production property.
  if (location.hostname !== 'www.neural-pulse.my.id') return;
  const id = 'G-Q1ZSY38X83';
  const key = 'neural-pulse-analytics-choice-v1';
  const preference = document.querySelector('[data-analytics-preferences]');
  const panel = document.querySelector('#analytics-choice');
  if (!preference || !panel) return;
  let stored;
  try { stored = localStorage.getItem(key); } catch {}
  let loaded = false, sent = false;
  function start() {
    window['ga-disable-' + id] = false;
    if (loaded) {
      window.gtag('consent', 'update', {analytics_storage:'granted'});
      if (!sent) record();
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent','default',{
      analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,ignore_referrer:false});
    record();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function record() {
    sent = true;
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch {}
    window.gtag('event','page_view',{
      send_to:id,page_location:location.origin + location.pathname,page_referrer:referrer,page_title:document.title
    });
  }
  function set(value) {
    const restoreFocus = panel.contains(document.activeElement);
    try { localStorage.setItem(key,value); } catch {}
    if (value === 'allow') start();
    else {
      window['ga-disable-' + id] = true;
      if (loaded) window.gtag('consent','update',{analytics_storage:'denied'});
      for (const name of document.cookie.split(';').map(s=>s.trim().split('=')[0]).filter(n=>/^_ga(?:_|$)/.test(n))) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=neural-pulse.my.id; Secure; SameSite=Lax';
      }
    }
    panel.hidden = true;
    preference.setAttribute('aria-expanded','false');
    if (restoreFocus) preference.focus();
  }
  preference.hidden = false;
  preference.addEventListener('click',()=>{
    panel.hidden = !panel.hidden;
    preference.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) panel.querySelector('button').focus();
  });
  panel.querySelector('[data-analytics-allow]').addEventListener('click',()=>set('allow'));
  panel.querySelector('[data-analytics-deny]').addEventListener('click',()=>set('deny'));
  if (stored === 'allow') start();
  else if (stored !== 'deny') {
    panel.hidden = false;
    preference.setAttribute('aria-expanded','true');
  }
})();
