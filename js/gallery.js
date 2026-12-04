(() => {
 const grid=document.querySelector('#gallery'); if(!grid)return;
 const $=id=>document.getElementById(id), shots=[...grid.querySelectorAll('.shot')].reverse(), page=12;
 const more=$('more'), lb=$('lightbox'), stage=lb.querySelector('.lb-stage'), img=stage.querySelector('img'), cap=lb.querySelector('.lb-cap'), thumbs=$('portfolio-thumbs');
 let shown=page,current=[],idx=0,serial=0,opener=null;
 const records=shots.map(s=>{const photo=s.querySelector('img'),name=s.querySelector('b').textContent.trim(),id=photo.dataset.full.split('/').pop().split('.')[0];return {s,photo,name,id};});
 function render(){records.forEach((r,i)=>{r.s.hidden=i>=shown;grid.append(r.s);});more.parentElement.hidden=shown>=records.length;}
 more.addEventListener('click',()=>{shown+=page;render();});
 records.forEach(r=>r.photo.addEventListener('error',()=>{if(!r.photo.dataset.fallback){r.photo.dataset.fallback='1';r.photo.src=r.photo.dataset.full;}}));
 function show(i){if(!current.length)return;idx=(i+current.length)%current.length;const r=current[idx],token=++serial;img.alt=r.photo.alt;img.src=r.photo.src;const full=new Image();full.onload=()=>{if(token===serial)img.src=full.src;};full.src=r.photo.dataset.full;cap.querySelector('b').textContent=r.name;cap.querySelector('span').textContent=r.s.querySelector('figcaption span').textContent;cap.querySelector('small').textContent=`${idx+1} / ${current.length}`;thumbs.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',String(j===idx)));const active=thumbs.children[idx];if(active)thumbs.scrollLeft=active.offsetLeft-thumbs.clientWidth/2+active.clientWidth/2;}
 function open(r){current=records.slice();opener=r.s.querySelector('button');thumbs.replaceChildren(...current.map((x,i)=>{const b=document.createElement('button'),im=document.createElement('img');b.type='button';b.setAttribute('aria-label',x.name);im.src=x.photo.src;im.alt='';im.loading='lazy';b.append(im);b.addEventListener('click',()=>show(i));return b;}));lb.showModal();document.body.style.overflow='hidden';show(current.indexOf(r));}
 grid.addEventListener('click',e=>{const s=e.target.closest('.shot button');if(s)open(records.find(r=>r.s===s.closest('.shot')));});lb.querySelector('.lb-close').addEventListener('click',()=>lb.close());lb.querySelector('.lb-prev').addEventListener('click',()=>show(idx-1));lb.querySelector('.lb-next').addEventListener('click',()=>show(idx+1));lb.addEventListener('close',()=>{serial++;document.body.style.overflow='';if(opener&&!opener.closest('[hidden]'))opener.focus();});lb.addEventListener('click',e=>{if(e.target===lb||e.target===stage)lb.close();});lb.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(idx+(e.key==='ArrowRight'?1:-1));}});
 let x=null;stage.addEventListener('touchstart',e=>{x=e.changedTouches[0].screenX;},{passive:true});stage.addEventListener('touchend',e=>{if(x!==null){const d=x-e.changedTouches[0].screenX;if(Math.abs(d)>50)show(idx+(d>0?1:-1));}x=null;},{passive:true});
 render();
 const linked=records.find(r=>r.id===location.hash.slice(1));if(linked)open(linked);
})();
