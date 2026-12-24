/* X Publish video-only embed. Keep the cached post and source link usable if X is blocked. */
(() => {
  'use strict';
  let widgetsPromise;
  function getWidgets() {
    if (window.twttr?.widgets?.load) return Promise.resolve(window.twttr.widgets);
    if (widgetsPromise) return widgetsPromise;
    widgetsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://platform.x.com/widgets.js';
      script.async = true;
      script.charset = 'utf-8';
      let timer;
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        reject(new Error('X player unavailable'));
      };
      const finish = () => {
        if (window.twttr?.widgets?.load) {
          clearTimeout(timer);
          resolve(window.twttr.widgets);
        } else if (typeof window.twttr?.ready === 'function') {
          window.twttr.ready(t => {
            if (t?.widgets?.load) {
              clearTimeout(timer);
              resolve(t.widgets);
            } else fail();
          });
        } else fail();
      };
      script.addEventListener('load', finish, {once: true});
      script.addEventListener('error', fail, {once: true});
      timer = setTimeout(fail, 10000);
      document.head.append(script);
    }).catch(error => { widgetsPromise = undefined; throw error; });
    return widgetsPromise;
  }

  document.addEventListener('click', async event => {
    const link = event.target.closest?.('[data-video-trigger]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const video = link.closest('[data-radar-video]');
    const target = video?.querySelector('[data-video-embed]');
    const status = video?.querySelector('[data-video-status]');
    if (!target || !status) return; // Normal source link remains functional without JavaScript.
    const postUrl = link.href;
    if (!/^https:\/\/x\.com\/[A-Za-z0-9_]{1,30}\/status\/\d{5,25}$/.test(postUrl)) return;
    event.preventDefault();
    if (video.dataset.loading === 'true') return;
    video.dataset.loading = 'true';
    link.setAttribute('aria-busy','true');
    status.hidden = false;
    status.textContent = 'Membuka pemutar resmi X…';
    let observer, timeout;
    try {
      const widgets = await getWidgets();
      const block = document.createElement('blockquote');
      block.className = 'twitter-video';
      block.dataset.dnt = 'true';
      block.dataset.theme = 'dark';
      const original = document.createElement('a');
      original.href = postUrl;
      original.textContent = 'Video di X';
      const copy = document.createElement('p');
      copy.textContent = video.closest('.radar-x-card')?.querySelector('.radar-post-text')?.textContent || 'Video dari X';
      block.append(copy, original);
      target.replaceChildren(block);
      target.hidden = false;
      // The X Publish widget replaces the blockquote with its own cross-origin player.
      await new Promise((resolve, reject) => {
        const check = () => {
          const frame = target.querySelector('iframe');
          if (!frame) return;
          if (!frame.title) frame.title = 'Pemutar video resmi X';
          resolve();
        };
        observer = new MutationObserver(check);
        observer.observe(target, {childList:true,subtree:true});
        timeout = setTimeout(() => reject(new Error('Embed unavailable')), 12000);
        widgets.load(target);
        check();
      });
      link.hidden = true;
      status.hidden = true;
    } catch {
      target.hidden = true;
      target.replaceChildren();
      status.textContent = 'Pemutar X tidak tersedia di browser ini. Gunakan Tonton langsung di X.';
    } finally {
      observer?.disconnect();
      clearTimeout(timeout);
      link.removeAttribute('aria-busy');
      delete video.dataset.loading;
    }
  });
})();
