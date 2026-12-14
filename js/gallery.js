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
    button.append(badge,action,icon);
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
    more.parentElement.hidden=matches.length<=limit;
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
    const p=active.photos[index];
    $('album-caption').textContent=lang() ? (p.captionEn || p.caption) : p.caption;
    dialog.setAttribute('aria-label',`${t('Pregled rada','Job photos')}: ${active.title.textContent}`);
    [...thumbs.children].forEach((b,i)=>b.setAttribute('aria-label',`${t('Fotografija','Photo')} ${i+1}`));
  }
  function show(i) {
    if (!active) return;
    index=(i+active.photos.length)%active.photos.length;
    const p=active.photos[index], token=++serial;
    image.alt=p.alt || active.title.textContent;
    image.src=p.thumb || p.full;
    image.onerror=()=>{if(image.getAttribute('src')!==p.full)image.src=p.full;};
    const full=new Image(); full.onload=()=>{if(token===serial)image.src=p.full;};full.src=p.full;
    labels();
    [...thumbs.children].forEach((b,j)=>b.setAttribute('aria-current',String(j===index)));
    const selected=thumbs.children[index];if(selected)thumbs.scrollLeft=selected.offsetLeft-(thumbs.clientWidth-selected.clientWidth)/2;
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
  dialog.querySelector('.lb-close').addEventListener('click',()=>dialog.close());
  prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
  dialog.addEventListener('close',()=>{serial++;active=null;image.onerror=null;image.removeAttribute('src');document.body.style.overflow=previousOverflow;if(opener&&!opener.closest('[hidden]'))opener.focus();});
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===stage)dialog.close();});
  dialog.addEventListener('keydown',e=>{if(!active||!['ArrowLeft','ArrowRight'].includes(e.key))return;const delta=e.key==='ArrowRight'?1:-1;if(e.shiftKey){e.preventDefault();moveJob(delta);}else if(active.photos.length>1){e.preventDefault();show(index+delta);}});
  let start=null;
  stage.addEventListener('touchstart',e=>{start=[e.changedTouches[0].clientX,e.changedTouches[0].clientY];},{passive:true});
  stage.addEventListener('touchend',e=>{if(start&&active?.photos.length>1){const dx=start[0]-e.changedTouches[0].clientX,dy=start[1]-e.changedTouches[0].clientY;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))show(index+(dx>0?1:-1));}start=null;},{passive:true});
  stage.addEventListener('touchcancel',()=>{start=null;},{passive:true});
  new MutationObserver(()=>{render();labels();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
  let hash=location.hash.slice(1);try{hash=decodeURIComponent(hash);}catch{}
  const linked=records.find(r=>r.id===hash);
  if(linked){limit=Math.max(pageSize,Math.ceil((records.indexOf(linked)+1)/pageSize)*pageSize);render();open(linked,linked.button);}
})();
