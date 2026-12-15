(() => {
  'use strict';
  const grid = document.getElementById('gallery');
  if (!grid) return;
  const $ = id => document.getElementById(id);
  const dialog = $('lightbox'), stage = dialog.querySelector('.lb-stage'), image = stage.querySelector('img');
  const thumbs = $('portfolio-thumbs'), more = $('more'), toolbar = $('album-toolbar'), search = $('album-search');
  const prev = dialog.querySelector('.lb-prev'), next = dialog.querySelector('.lb-next');
  const lang = () => document.documentElement.lang === 'en';
  const t = (sr,en) => lang() ? en : sr;
  const normalize = text => text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj');
  const pageSize = 12;
  let limit = pageSize, category = 'all', active = null, index = 0, serial = 0, opener = null, previousOverflow = '';
  // One figure = one job. Extra photos are listed in a template within that figure.
  const records = [...grid.querySelectorAll('figure.shot')].reverse().map((card) => {
    const cover = card.querySelector('button img'), button = card.querySelector('button');
    const title = card.querySelector('figcaption b'), service = card.querySelector('figcaption span');
    const sources = [cover, ...Array.from(card.querySelector('template.album-photos')?.content.querySelectorAll('img') || [])];
    const photos = sources.map(el => ({thumb:el.getAttribute('src'), full:el.dataset.full || el.getAttribute('src'), alt:el.alt, caption:el.dataset.caption || '', captionEn:el.dataset.captionEn || ''}));
    const id = card.id || photos[0].full.split('/').pop().replace(/\.[^.]+$/, '');
    card.id = id;
    const badge = document.createElement('span'); badge.className = 'album-count'; badge.setAttribute('translate','no');
    const action = document.createElement('span'); action.className = 'album-action'; action.setAttribute('translate','no');
    const icon = document.createElement('span'); icon.className = 'album-arrow'; icon.textContent = '↗'; icon.setAttribute('aria-hidden','true');
    button.append(badge); const caption=card.querySelector("figcaption"); caption.append(action,icon); button.setAttribute("aria-describedby", id+"-caption"); caption.id=id+"-caption"; caption.addEventListener("click",()=>button.click());
    cover.addEventListener('error', () => { if(cover.getAttribute('src') !== photos[0].full) cover.src = photos[0].full; });
    button.setAttribute('translate','no');
    return {card,button,title,service,photos,id,badge,action,category:card.dataset.category,searchText:normalize(title.textContent+' '+service.textContent)};
  });
  records.forEach(r => grid.append(r.card));
  const labelCount = n => lang() ? `${n} ${n===1?'photo':'photos'}` : `${n} ${n%10===1&&n%100!==11?'fotografija':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'fotografije':'fotografija'}`;
  function matchingRecords() {
    const query = normalize(search.value.trim());
    return records.filter(r => (category==='all'||category===r.category) && (!query || query.split(/\s+/).every(q=>normalize(r.searchText+' '+r.service.textContent).includes(q))));
  }
  function render() {
    const matches = matchingRecords();
    const visible = new Set(matches.slice(0,limit));
    records.forEach(r=>{r.card.hidden=!visible.has(r);r.badge.textContent=labelCount(r.photos.length);r.action.textContent=t('Pogledaj rad','View work');r.button.setAttribute('aria-label',`${t('Pogledaj rad','View work')}: ${r.title.textContent} · ${labelCount(r.photos.length)}`);});
    $('album-results').textContent=t(`${matches.length} od ${records.length} radova`,`${matches.length} of ${records.length} jobs`);
    $('album-empty').hidden=matches.length!==0;
    $('album-empty').textContent=t('Nema radova koji odgovaraju pretrazi.','No jobs match your search.');
    more.parentElement.hidden=matches.length<=limit;more.textContent=t(`Prikaži još (${Math.min(pageSize,Math.max(0,matches.length-limit))})`,`Show more (${Math.min(pageSize,Math.max(0,matches.length-limit))})`);
    toolbar.querySelector('[data-filter=all]').textContent=t('Svi radovi','All jobs');
    toolbar.querySelector('[data-filter=dijagnostika]').textContent=t('Dijagnostika','Diagnostics');
    toolbar.querySelector('.album-filter').setAttribute('aria-label',t('Kategorije radova','Job categories'));
    search.placeholder=t('Pretraži vozilo ili uslugu','Search vehicle or service');
    search.setAttribute('aria-label',t('Pretraži radove','Search jobs'));
  }
  function labels() {
    if (!active) return;
    $('album-title').textContent=active.title.textContent;
    $('album-service').textContent=active.service.textContent;
    $('album-position').textContent=labelCount(active.photos.length);
    $('album-photo-position').textContent=`${index+1} / ${active.photos.length}`;
    const jobs=matchingRecords(), position=jobs.indexOf(active);
    $('job-position').textContent=t(`Rad ${position+1} / ${jobs.length}`,`Job ${position+1} / ${jobs.length}`);
    $('job-prev').disabled=position<=0;
    $('job-next').disabled=position<0||position>=jobs.length-1;
    $('job-prev').querySelector('.job-label').textContent=t('Prethodni rad','Previous job');
    $('job-next').querySelector('.job-label').textContent=t('Sledeći rad','Next job');
    $('job-prev').title=jobs[position-1]?.title.textContent||'';
    $('job-next').title=jobs[position+1]?.title.textContent||'';
    $('job-position').parentElement.setAttribute('aria-label',t('Navigacija između radova','Job navigation'));
    prev.setAttribute('aria-label',t('Prethodna fotografija','Previous photo'));
    next.setAttribute('aria-label',t('Sledeća fotografija','Next photo'));
    dialog.querySelector('.lb-close').setAttribute('aria-label',t('Zatvori','Close'));
    minus.setAttribute('aria-label',t('Umanji','Zoom out'));plus.setAttribute('aria-label',t('Uvećaj','Zoom in'));reset.setAttribute('aria-label',t('Vrati originalni prikaz','Reset zoom'));
    $('viewer-back-label').textContent=t('Nazad na galeriju','Back to gallery'); $('viewer-kicker').textContent=t('Detalji rada','Job details'); $('zoom-hint').textContent=scale>1?t('Prevuci za pomeranje','Drag to move'):t('Dva prsta / točkić za zum','Pinch / scroll to zoom');
    const p=active.photos[index]; $('album-caption').textContent=lang() ? (p.captionEn || p.caption) : p.caption; $('album-caption').parentElement.hidden=!$('album-caption').textContent;
    dialog.setAttribute('aria-label',`${t('Pregled rada','Job photos')}: ${active.title.textContent}`);
    [...thumbs.children].forEach((b,i)=>b.setAttribute('aria-label',`${t('Fotografija','Photo')} ${i+1}`));
  }
  const minus=$('zoom-out'), plus=$('zoom-in'), reset=$('zoom-reset');
  let scale=1, x=0, y=0, gesture=null, lastTap=null;
  const points=new Map();
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function paint(){
    const bx=Math.max(0,(image.clientWidth*scale-stage.clientWidth)/2), by=Math.max(0,(image.clientHeight*scale-stage.clientHeight)/2);
    x=clamp(x,-bx,bx); y=clamp(y,-by,by);
    image.style.transform=`translate(${x}px,${y}px) scale(${scale})`;
    stage.classList.toggle('is-zoomed',scale>1);
    reset.classList.toggle('zoom-active',scale>1); reset.disabled=scale<=1; reset.setAttribute('aria-label',t('Vrati originalni prikaz','Reset zoom')); $('zoom-hint').textContent=scale>1?t('Prevuci za pomeranje','Drag to move'):t('Dva prsta / točkić za zum','Pinch / scroll to zoom');
    minus.disabled=scale<=1; plus.disabled=scale>=5;
  }
  function zoom(value,cx=0,cy=0){
    const z=clamp(value,1,5), ratio=z/scale;
    x=cx-(cx-x)*ratio; y=cy-(cy-y)*ratio; scale=z;
    if(scale===1)x=y=0;
    paint();
  }
  function local(p){const r=stage.getBoundingClientRect();return {x:p.clientX-r.left-r.width/2,y:p.clientY-r.top-r.height/2};}
  function resetView(){scale=1;x=y=0;points.clear();gesture=null;lastTap=null;paint();}
  minus.addEventListener('click',()=>zoom(scale/1.5));
  plus.addEventListener('click',()=>zoom(scale*1.5));
  reset.addEventListener('click',()=>zoom(1));
  image.addEventListener('load',paint);
  new ResizeObserver(paint).observe(stage);
  stage.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();const p=local(e);zoom(scale*Math.exp(-clamp(e.deltaY,-100,100)*.004),p.x,p.y);},{passive:false});
  stage.addEventListener('dblclick',e=>{const p=local(e);zoom(scale>1?1:2.5,p.x,p.y);});
  function pair(){const [a,b]=[...points.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};}
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0||!active)return;
    const p=local(e);points.set(e.pointerId,p);stage.setPointerCapture(e.pointerId);
    if(points.size===1)gesture={start:p,last:p,moved:false,multi:false};
    else if(points.size===2){gesture={multi:true,pair:pair()};lastTap=null;}
  });
  stage.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId)||!gesture)return;
    const p=local(e);points.set(e.pointerId,p);
    if(points.size===2){const a=gesture.pair,b=pair();if(a){x+=b.x-a.x;y+=b.y-a.y;zoom(scale*b.d/a.d,b.x,b.y);}gesture.pair=b;}
    else if(points.size===1&&!gesture.multi){
      if(Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)>8)gesture.moved=true;
      if(scale>1){x+=p.x-gesture.last.x;y+=p.y-gesture.last.y;paint();}gesture.last=p;
    }
  });
  function finish(e,cancel=false){
    if(!points.has(e.pointerId))return;
    points.delete(e.pointerId);
    if(points.size){gesture={multi:true};return;}
    const g=gesture;gesture=null;if(cancel||!g||g.multi)return;
    const p=local(e),dx=p.x-g.start.x,dy=p.y-g.start.y;
    if(scale===1&&active?.photos.length>1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){show(index+(dx<0?1:-1));return;}
    if(e.pointerType!=='mouse'&&!g.moved){const now=Date.now();if(lastTap&&now-lastTap.time<330&&Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<35){zoom(scale>1?1:2.5,p.x,p.y);lastTap=null;}else lastTap={...p,time:now};}
  }
  stage.addEventListener('pointerup',e=>finish(e));
  stage.addEventListener('pointercancel',e=>finish(e,true));
  stage.addEventListener('lostpointercapture',e=>finish(e,true));
  function show(i) {
    if (!active) return;
    resetView();
    index=(i+active.photos.length)%active.photos.length;
    const p=active.photos[index], token=++serial;
    image.alt=p.alt || active.title.textContent;
    image.src=p.thumb || p.full;
    image.onerror=()=>{if(image.getAttribute('src')!==p.full)image.src=p.full;};
    const full=new Image(); full.onload=()=>{if(token===serial)image.src=p.full;};full.src=p.full;
    labels();
    [...thumbs.children].forEach((b,j)=>b.setAttribute('aria-current',String(j===index)));
    const selected=thumbs.children[index];if(selected)selected.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function open(r,button) {
    if (!r) return;
    const alreadyOpen=dialog.open;
    active=r; opener=button||r.button;
    thumbs.replaceChildren(...r.photos.map((p,i)=>{const b=document.createElement('button'),im=document.createElement('img');b.type='button';im.alt='';im.src=p.thumb||p.full;im.onerror=()=>{if(im.getAttribute('src')!==p.full)im.src=p.full;};b.append(im);b.addEventListener('click',()=>show(i));return b;}));
    prev.hidden=next.hidden=thumbs.hidden=r.photos.length<2;
    if(!alreadyOpen){previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();}
    show(0);
    if(!alreadyOpen||document.activeElement?.disabled)dialog.querySelector('.lb-close').focus();
  }
  function moveJob(delta) {
    if(!active)return;
    const jobs=matchingRecords(), target=jobs[jobs.indexOf(active)+delta];
    if(!target)return;
    const targetIndex=jobs.indexOf(target);
    if(targetIndex>=limit){limit=Math.ceil((targetIndex+1)/pageSize)*pageSize;render();}
    open(target,target.button);
  }
  $('job-prev').addEventListener('click',()=>moveJob(-1));
  $('job-next').addEventListener('click',()=>moveJob(1));
  toolbar.hidden=false;
  toolbar.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;limit=pageSize;toolbar.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
  search.addEventListener('input',()=>{limit=pageSize;render();});
  more.addEventListener('click',()=>{limit+=pageSize;render();});
  grid.addEventListener('click',e=>{const b=e.target.closest('.shot button');if(b)open(records.find(r=>r.button===b),b);});
  dialog.querySelector('.viewer-back').addEventListener('click',()=>dialog.close());
  prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
  dialog.addEventListener('close',()=>{serial++;resetView();active=null;image.onerror=null;image.removeAttribute('src');document.body.style.overflow=previousOverflow;if(opener&&!opener.closest('[hidden]'))opener.focus();});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{if(!active)return;if(['+','=','-','0'].includes(e.key)){e.preventDefault();zoom(e.key==='0'?1:e.key==='-'?scale/1.5:scale*1.5);return;}if(!['ArrowLeft','ArrowRight'].includes(e.key))return;const delta=e.key==='ArrowRight'?1:-1;if(e.shiftKey){e.preventDefault();moveJob(delta);}else if(active.photos.length>1){e.preventDefault();show(index+delta);}});
  new MutationObserver(()=>{render();labels();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
  let hash=location.hash.slice(1);try{hash=decodeURIComponent(hash);}catch{}
  const linked=records.find(r=>r.id===hash);
  if(linked){limit=Math.max(pageSize,Math.ceil((records.indexOf(linked)+1)/pageSize)*pageSize);render();open(linked,linked.button);}
})();
