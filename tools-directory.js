'use strict';
(() => {
 // Keep initials visible until the image actually loads. Also handle cached images.
 function bindLogo(img){
  const tile=img.closest('.td-icon');
  if(!tile)return;
  function loaded(){if(img.naturalWidth>0)tile.setAttribute('data-logo-loaded','');}
  function failed(){tile.removeAttribute('data-logo-loaded');}
  img.addEventListener('load',loaded);
  img.addEventListener('error',failed);
  if(img.complete){if(img.naturalWidth>0)loaded();else failed();}
 }
 document.querySelectorAll('[data-tool-logo]').forEach(bindLogo);
 const key='np-ai-tools-favorites-v1';
 let fav=new Set();
 try {const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))fav=new Set(saved.filter(x=>typeof x==='string'));}catch{}
 const buttons=[...document.querySelectorAll('[data-fav]')];
 const grid=document.querySelector('[data-grid]');
 const controls=document.querySelector('[data-controls]');
 let filter=()=>{};
 function updateFavorites(){
  buttons.forEach(b=>{const on=fav.has(b.dataset.fav);b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',String(on));b.hidden=false;});
 }
 buttons.forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.fav;fav.has(id)?fav.delete(id):fav.add(id);try{localStorage.setItem(key,JSON.stringify([...fav]));}catch{}updateFavorites();filter();}));
 updateFavorites();
 if(grid&&controls){
  const cards=[...grid.querySelectorAll('[data-tool]')],query=controls.querySelector('[data-query]'),price=controls.querySelector('[data-price-filter]'),sort=controls.querySelector('[data-sort]'),only=controls.querySelector('[data-only-fav]');
  const count=document.querySelector('[data-count]'),empty=document.querySelector('[data-empty]');
  filter=()=>{
   const terms=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
   const ordered=[...cards];if(sort.value==='az')ordered.sort((a,b)=>a.querySelector('h2').textContent.localeCompare(b.querySelector('h2').textContent,'id'));
   if(sort.value==='new')ordered.sort((a,b)=>(b.dataset.added||'').localeCompare(a.dataset.added||''));
   let n=0;const fragment=document.createDocumentFragment();
   ordered.forEach(c=>{const show=terms.every(t=>c.dataset.search.includes(t))&&(!price.value||c.dataset.price===price.value)&&(!only.checked||fav.has(c.dataset.tool));c.hidden=!show;if(show)n++;fragment.append(c);});
   grid.append(fragment);count.textContent=n+' dari '+cards.length+' tools';empty.hidden=n>0;
  };
  controls.hidden=false;controls.addEventListener('input',filter);controls.addEventListener('change',filter);filter();
 }
 const cmp=document.querySelector('[data-compare]');
 if(cmp){
  const selectors=[...cmp.querySelectorAll('[data-compare-select]')],output=cmp.querySelector('[data-compare-output]'),empty=cmp.querySelector('[data-compare-empty]');
  const element=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
  fetch('/tools-directory-data.json').then(r=>{if(!r.ok)throw Error('data');return r.json();}).then(data=>{
   const byId=new Map(data.map(t=>[t.id,t]));
   const params=new URLSearchParams(location.search);const selected=(params.get('tools')||'').split(',').filter((id,i,a)=>byId.has(id)&&a.indexOf(id)===i).slice(0,3);
   selectors.forEach((s,i)=>{s.value=selected[i]||'';});
   function createLogo(t){
    const tile=element('span','','td-icon');tile.setAttribute('aria-hidden','true');tile.dataset.category=t.category;
    const letters=element('span',t.initials||t.name.slice(0,2).toUpperCase(),'td-initial');tile.append(letters);
    if(t.logo){const img=element('img','','td-logo');img.alt='';img.width=50;img.height=50;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.dataset.toolLogo='';img.dataset.logoSource=t.logoSource||'favicon';tile.append(img);bindLogo(img);img.src=t.logo;}
    return tile;
   }
   function render(){
    const ids=[...new Set(selectors.map(s=>s.value).filter(Boolean))];output.replaceChildren();empty.hidden=ids.length>0;
    for(const id of ids){const t=byId.get(id);if(!t)continue;const a=element('article','','td-card'),h=element('h2',t.name),dl=element('dl');const header=element('div','','td-card-head');header.append(createLogo(t),h);a.append(header);
     for(const [k,v] of [['Kategori',t.categoryLabel],['Kegunaan',t.desc],['Untuk siapa',t.audience],['Model harga',t.priceLabel]])dl.append(element('dt',k),element('dd',v));
     const link=element('a','Lihat detail →');link.href=t.detail;a.append(dl,link);output.append(a);}
    const u=new URL(location.href);if(ids.length)u.searchParams.set('tools',ids.join(','));else u.searchParams.delete('tools');try{history.replaceState(null,'',u);}catch{}
   }
   selectors.forEach(s=>s.addEventListener('change',()=>{if(s.value&&selectors.some(o=>o!==s&&o.value===s.value))s.value='';render();}));
   cmp.querySelector('[data-compare-controls]').hidden=false;render();
  }).catch(()=>{empty.textContent='Data perbandingan tidak dapat dimuat. Muat ulang halaman untuk mencoba lagi.';});
 }
})();

