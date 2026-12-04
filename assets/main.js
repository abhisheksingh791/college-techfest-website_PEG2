
document.addEventListener('DOMContentLoaded',()=>{
 // Navigation menu, active links and scroll-spy are handled in assets/navbar.js
 document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{const code=btn.parentElement.querySelector('code')?.textContent||'';try{await navigator.clipboard.writeText(code);btn.textContent='Copied ✓'}catch{const r=document.createRange();r.selectNodeContents(btn.parentElement.querySelector('code'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);btn.textContent='Press Ctrl+C'}setTimeout(()=>btn.textContent='Copy',1600)}));
 const reg=document.querySelector('#registration-form');if(reg)reg.addEventListener('submit',e=>{e.preventDefault();const msg=document.querySelector('#form-message');msg.textContent='Thanks! This is a front-end demo. Your details have not been saved because the project has no database yet.';msg.className='form-note ok';reg.reset()});
 const contact=document.querySelector('#contact-form');if(contact)contact.addEventListener('submit',e=>{e.preventDefault();document.querySelector('#contact-message').textContent='Message preview submitted locally. No data was stored.';contact.reset()});
 const taskGrid=document.querySelector('#task-grid');if(taskGrid){
  const cards=[...taskGrid.querySelectorAll('.task')],search=document.querySelector('#task-search'),filters=[...document.querySelectorAll('[data-filter]')];
  let active='all';const update=()=>{const q=(search?.value||'').toLowerCase();cards.forEach(c=>{const show=(active==='all'||c.dataset.category===active)&&c.innerText.toLowerCase().includes(q);c.hidden=!show});const vis=cards.some(c=>!c.hidden);let em=document.querySelector('.empty');if(!vis&&!em){em=document.createElement('div');em.className='empty';em.textContent='No tasks match your search.';taskGrid.appendChild(em)}else if(vis&&em)em.remove()};
  search?.addEventListener('input',update);filters.forEach(f=>f.addEventListener('click',()=>{active=f.dataset.filter;filters.forEach(x=>x.classList.toggle('active',x===f));update()}));
  const boxes=[...document.querySelectorAll('.task-check')],key='techfest-task-checks-v1';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
  const render=()=>{let n=0;boxes.forEach(b=>{b.checked=!!saved[b.value];b.closest('.task').classList.toggle('done',b.checked);if(b.checked)n++});const count=document.querySelector('#done-count');if(count)count.textContent=`${n} / 34 completed`;const bar=document.querySelector('#progress-bar');if(bar)bar.style.width=(n/34*100)+'%'};
  boxes.forEach(b=>b.addEventListener('change',()=>{saved[b.value]=b.checked;localStorage.setItem(key,JSON.stringify(saved));render()}));render();
 }
 // preselect event from card
 document.querySelectorAll('[data-event]').forEach(a=>a.addEventListener('click',()=>{const sel=document.querySelector('#event');if(sel)sel.value=a.dataset.event}));
 // back to top
 const bt=document.createElement('button');bt.className='backtop';bt.setAttribute('aria-label','Back to top');bt.textContent='↑';bt.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.appendChild(bt);
 addEventListener('scroll',()=>bt.classList.toggle('show',scrollY>700),{passive:true});
});
