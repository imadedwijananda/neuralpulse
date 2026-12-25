'use strict';
(()=>{
 const controls=document.querySelector('[data-ml-controls]');
 if(!controls)return;
 const q=controls.querySelector('[data-ml-query]'),lab=controls.querySelector('[data-ml-lab]'),rows=[...document.querySelectorAll('[data-model]')];
 const count=document.querySelector('[data-ml-count]'),empty=document.querySelector('[data-ml-empty]');
 function update(){
  const terms=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let visible=0;for(const row of rows){const match=terms.every(t=>row.dataset.search.includes(t))&&(!lab.value||row.dataset.lab===lab.value);row.hidden=!match;if(match)visible++;}
  count.textContent=visible+' dari '+rows.length+' model ditampilkan';empty.hidden=visible!==0;
 }
 controls.hidden=false;controls.addEventListener('input',update);controls.addEventListener('change',update);update();
})();
