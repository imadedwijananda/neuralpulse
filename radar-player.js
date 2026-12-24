/* Use X Publish's on-demand official video embed in a modal outside the carousel. */
(() => {
  'use strict';
  let widgetsPromise;
  function getWidgets() {
    if (window.twttr?.widgets?.load) return Promise.resolve(window.twttr.widgets);
    if (widgetsPromise) return widgetsPromise;
    widgetsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://platform.x.com/widgets.js';
      s.async = true;
      s.charset = 'utf-8';
      let timer;
      function fail() { clearTimeout(timer); s.remove(); reject(new Error('X unavailable')); }
      function ready(t) { if (t?.widgets?.load) { clearTimeout(timer); resolve(t.widgets); } else fail(); }
      s.addEventListener('error', fail, {once:true});
      s.addEventListener('load', () => {
        if (window.twttr?.widgets?.load) ready(window.twttr);
        else if (typeof window.twttr?.ready === 'function') window.twttr.ready(ready);
        else fail();
      }, {once:true});
      timer = setTimeout(fail, 10000);
      document.head.append(s);
    }).catch(e => { widgetsPromise=undefined; throw e; });
    return widgetsPromise;
  }
  const buttons = document.querySelectorAll('button[data-video-trigger]');
  if (!buttons.length) return;
  const modal = document.createElement('dialog');
  modal.className = 'radar-video-player';
  modal.setAttribute('aria-labelledby','radar-video-title');
  modal.innerHTML = '<div class="radar-video-player-header"><h2 id="radar-video-title">Video X</h2><button type="button" class="radar-video-player-close" aria-label="Tutup pemutar video">×</button></div><p class="radar-video-player-status" role="status" aria-live="polite"></p><div class="radar-video-player-body"></div><a class="radar-video-player-link" target="_blank" rel="noopener noreferrer">Tonton langsung di X ↗</a>';
  document.body.append(modal);
  const title=modal.querySelector('h2'), close=modal.querySelector('button'), status=modal.querySelector('[role="status"]'), body=modal.querySelector('.radar-video-player-body'), source=modal.querySelector('a');
  let token=0, opener, previousOverflow, cleanup=()=>{};
  function reset() {
    token++;
    cleanup(); cleanup=()=>{};
    body.replaceChildren();
    if (previousOverflow!==undefined) { document.body.style.overflow=previousOverflow; previousOverflow=undefined; }
    if (opener?.isConnected) opener.focus({preventScroll:true});
    opener=undefined;
  }
  function dismiss() {
    if (typeof modal.close === 'function' && modal.open) { modal.close(); }
    else { modal.removeAttribute('open'); reset(); }
  }
  close.addEventListener('click',dismiss);
  modal.addEventListener('close',reset);
  modal.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  modal.addEventListener('click',e=>{if(e.target===modal)dismiss();});
  async function open(button) {
    const url=button.dataset.postUrl;
    if (!/^https:\/\/x\.com\/[A-Za-z0-9_]{1,30}\/status\/\d{5,25}$/.test(url)) return;
    if (modal.open) return;
    const current=++token;
    opener=button;
    title.textContent='Video X · '+button.dataset.companyName;
    source.href=url;
    status.textContent='Memuat pemutar resmi X…';
    body.replaceChildren();
    // Open synchronously in the user's tap event, before any network request.
    if (typeof modal.showModal==='function') modal.showModal(); else modal.setAttribute('open','');
    previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    close.focus({preventScroll:true});
    try {
      const widgets=await getWidgets();
      if(current!==token||!modal.open)return;
      const block=document.createElement('blockquote');
      block.className='twitter-video';
      block.dataset.dnt='true';
      block.dataset.theme='dark';
      const copy=document.createElement('p');
      copy.textContent=button.closest('.radar-x-card')?.querySelector('.radar-post-text')?.textContent||'Video dari X';
      const original=document.createElement('a');
      original.href=url; original.textContent='Video di X';
      block.append(copy,original); body.append(block);
      await new Promise((resolve,reject)=>{
        const check=()=>{
          const frame=body.querySelector('iframe');
          if (!frame)return;
          if (!frame.title)frame.title='Pemutar video resmi X';
          resolve();
        };
        const observer=new MutationObserver(check);
        observer.observe(body,{childList:true,subtree:true});
        const timer=setTimeout(()=>reject(new Error('X embed unavailable')),12000);
        cleanup=()=>{observer.disconnect();clearTimeout(timer);};
        widgets.load(body); check();
      });
      if(current===token&&modal.open)status.textContent='Tekan tombol play pada pemutar X. Jika gagal, gunakan tautan di bawah.';
    } catch {
      if(current===token&&modal.open) {
        body.replaceChildren();
        status.textContent='Pemutar X dibatasi atau tidak berhasil dimuat di browser ini. Tonton melalui postingan asli dengan tombol di bawah.';
      }
    } finally {
      if(current===token) {cleanup();cleanup=()=>{};}
    }
  }
  buttons.forEach(button=>{
    button.addEventListener('click',()=>{open(button);});
    button.hidden=false;
  });
})();
