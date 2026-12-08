(() => {
  'use strict';
  const root = document.getElementById('gain-catalog');
  if (!root) return;
  const filters = document.getElementById('gain-filters'), results = document.getElementById('gain-results');
  const brandLogos = Object.freeze({"AJP":436,"Acura":236,"Alfa Romeo":7,"Alpina":8,"Alpine":330,"Aston Martin":12,"Audi":15,"BMW":24,"Bentley":21,"Buick":30,"CMC":45,"Cadillac":31,"Challenger":39,"Changan":255,"Chevrolet":41,"Chrysler":42,"Citroën":43,"Cupra":314,"DS":252,"Dacia":47,"Daewoo":49,"Dallara":294,"Dodge":56,"Donkervoort":57,"Ferrari":65,"Fiat":66,"Ford":67,"GMC":74,"GWM":75,"Geely":72,"Genesis":254,"Holden":80,"Honda":81,"Hummer":261,"Hyundai":85,"Infiniti":92,"Isuzu":94,"Iveco":289,"Jac":244,"Jaguar":98,"Jeep":100,"Kia":108,"Krone":449,"Lamborghini":115,"Lancia":117,"Land Rover":118,"Lexus":123,"Lincoln":124,"Lotus":127,"Luxgen":129,"Lynk & Co":297,"MAN":263,"MG":149,"Mack":131,"Mahindra":132,"Maserati":138,"Mazda":142,"McCormick":143,"McLaren":144,"Mercedes-Benz":145,"Mercury":147,"Mini":151,"Mitsubishi":152,"Moto Guzzi":155,"Moto Morini":156,"Nissan":159,"Opel":160,"Peugeot":164,"Piaggio":165,"Polaris":166,"Pontiac":167,"Porsche":168,"QJ Motors":428,"Quadro":172,"Renault":174,"Rolls Royce":256,"Rover":179,"Royal Enfield":299,"Saab":180,"Saturn":185,"Seat":190,"Segway Motors":345,"Skoda":193,"Smart":194,"SsangYong":196,"Steyr":197,"Subaru":198,"Suzuki":199,"Toyota":206,"Valtra":280,"Vauxhall":211,"Volkswagen":234,"Volvo":218,"WEY":296});
  const grayLogoIds = new Set([8, 12, 21, 30, 31, 41, 42, 43, 45, 49, 56, 65, 72, 80, 92, 98, 117, 118, 127, 129, 132, 138, 142, 145, 147, 149, 155, 159, 160, 167, 193, 194, 196, 252, 254, 256, 263, 294]);
  function brandLogo(brand, heading=false){
    if(!Object.prototype.hasOwnProperty.call(brandLogos,brand)) return "";
    return `<img class="gain-brand-logo${heading ? " gain-brand-logo--heading" : ""}${grayLogoIds.has(brandLogos[brand]) ? " gain-brand-logo--gray" : ""}" src="slike/brands/${brandLogos[brand]}.png" alt="" width="48" height="30" decoding="async"${heading ? "" : ' loading="lazy"'}>`;
  }
  const fields = ['brand','model','generation'];
  const visibleBrand = brand => Object.prototype.hasOwnProperty.call(brandLogos, brand);
  const state = {brand:'',model:'',generation:'',detail:null,sort:'engine',dir:1};
  let data = [], loaded = false, failed = false;
  const en = () => document.documentElement.lang === 'en';
  const t = (sr,eng) => en() ? eng : sr;
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const valid = v => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
  const fmt = v => valid(v) ? Number(v).toLocaleString(en()?'en-GB':'sr-Latn-RS') : '—';
  const delta = (a,b) => valid(a)&&valid(b) ? Number(b)-Number(a) : null;
  const signed = v => valid(v) ? (v>0?'+':'')+fmt(v) : '—';
  const collator = new Intl.Collator('sr-Latn',{numeric:true,sensitivity:'base'});
  const matching = n => data.filter(r=>fields.slice(0,n).every(k=>r[k]===state[k]));
  const options = n => [...new Set(matching(n).map(r=>r[fields[n]]).filter(Boolean))].sort(collator.compare);
  const columns = () => [['engine',t('Motor','Engine')],['stock_hp',t('Fabrički KS','Stock hp')],['stage1_hp',t('Stage 1 KS','Stage 1 hp')],['hp_gain',t('Δ KS','Δ hp')],['stock_nm',t('Fabrički Nm','Stock Nm')],['stage1_nm','Stage 1 Nm'],['nm_gain','Δ Nm']];
  let openSelect = null;
  function closeSelect(box, focusTrigger=false){
    if(!box) return;
    const panel = box.querySelector('.gain-select__panel'), trigger = box.querySelector('.gain-select__trigger');
    if(panel) panel.hidden = true;
    box.classList.remove('is-open');
    trigger?.setAttribute('aria-expanded','false');
    if(openSelect===box) openSelect = null;
    if(focusTrigger) trigger?.focus();
  }
  function openCustomSelect(box){
    if(!box || box.classList.contains('is-disabled')) return;
    if(openSelect && openSelect!==box) closeSelect(openSelect);
    const panel = box.querySelector('.gain-select__panel'), trigger = box.querySelector('.gain-select__trigger');
    if(!panel || !trigger) return;
    panel.hidden = false;
    box.classList.add('is-open');
    trigger.setAttribute('aria-expanded','true');
    openSelect = box;
    const search = panel.querySelector('input');
    search.value = '';
    search.dispatchEvent(new Event('input'));
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(any-pointer: coarse)').matches) search.focus({preventScroll:true});
    else trigger.focus({preventScroll:true});
  }
  function enhanceSelects(){
    const labels = filters.querySelectorAll('.gain-filter-select');
    labels.forEach(label => {
      const select = label.querySelector('select[data-field]');
      if(!select) return;
      label.classList.add('gain-filter-select');
      select.classList.add('gain-native-select');
      select.hidden = true;
      select.tabIndex = -1;
      let custom = label.querySelector('.gain-select');
      if(custom) custom.remove();
      custom = document.createElement('div');
      custom.className = 'gain-select' + (select.disabled ? ' is-disabled' : '');
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'gain-select__trigger';
      trigger.setAttribute('aria-haspopup','true');
      trigger.setAttribute('aria-label', label.firstChild.textContent.trim() + (select.value ? ': ' + (select.options[select.selectedIndex]?.textContent || '') : '')); 
      trigger.setAttribute('aria-expanded','false');
      trigger.textContent = select.options[select.selectedIndex]?.textContent || select.options[0]?.textContent || '';
      if(select.dataset.field==='brand' && select.value) trigger.insertAdjacentHTML('afterbegin',brandLogo(select.value));
      if(!select.value) trigger.classList.add('is-placeholder');
      if(select.disabled) trigger.disabled = true;
      const panel = document.createElement('div');
      panel.className = 'gain-select__panel';
      panel.hidden = true;
      panel.setAttribute('role','group');
      panel.id = 'gain-list-' + select.dataset.field;
      trigger.setAttribute('aria-controls', panel.id);
      panel.setAttribute('aria-label', label.firstChild?.textContent?.trim() || 'Options');
      const search = document.createElement('input');
      search.type = 'search';
      search.className = 'gain-select__search';
      search.placeholder = t('Pretraži…','Search…');
      search.setAttribute('aria-label', t('Pretraži opcije','Search options') + ': ' + label.firstChild.textContent.trim());
      search.autocomplete = 'off';
      const list = document.createElement('div');
      list.className = 'gain-select__list';
      list.setAttribute('role','listbox');
      list.setAttribute('aria-label',label.firstChild.textContent.trim());
      const empty = document.createElement('div');
      empty.className = 'gain-select__empty';
      empty.textContent = t('Nema rezultata.','No results.');
      empty.setAttribute('role','status');
      empty.hidden = true;
      panel.append(search,list,empty);
      const normalize = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj');
      search.addEventListener('input', () => {
        const q = normalize(search.value.trim());
        let count = 0;
        list.querySelectorAll('.gain-select__option').forEach(btn => {
          btn.hidden = !!q && (!btn.dataset.value || !q.split(/\s+/).every(word => normalize(btn.textContent).includes(word)));
          if(!btn.hidden && btn.dataset.value) count++;
        });
        empty.hidden = count !== 0;
        list.scrollTop = 0;
      });
      [...select.options].forEach((opt, idx) => {
        if (!opt.value) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gain-select__option' + (idx===0 ? ' is-placeholder' : '') + (opt.selected ? ' is-selected' : '');
        btn.textContent = opt.textContent;
        if(select.dataset.field==='brand') btn.insertAdjacentHTML('afterbegin',brandLogo(opt.value));
        btn.dataset.value = opt.value;
        btn.setAttribute('role','option');
        btn.tabIndex = -1;
        btn.setAttribute('aria-selected', opt.selected ? 'true' : 'false');
        btn.addEventListener('click', () => {
          if(select.value === opt.value){ closeSelect(custom, true); return; }
          select.value = opt.value;
          select.dispatchEvent(new Event('change', {bubbles:true}));
          closeSelect(custom);
        });
        list.appendChild(btn);
      });
      trigger.addEventListener('click', () => {
        if(custom.classList.contains('is-open')) closeSelect(custom, true);
        else openCustomSelect(custom);
      });
      trigger.addEventListener('keydown', (e) => {
        if(e.key==='ArrowDown' || e.key==='Enter' || e.key===' '){ e.preventDefault(); openCustomSelect(custom); }
      });
      panel.addEventListener('keydown', (e) => {
        const items = [...list.querySelectorAll('.gain-select__option:not([hidden])')];
        const index = items.indexOf(document.activeElement);
        if(e.key==='Escape'){ e.preventDefault(); closeSelect(custom, true); }
        if(e.target===search && e.key==='Enter'){ e.preventDefault(); items.find(btn=>btn.dataset.value)?.click(); return; }
        if(e.target===search && !['ArrowDown','ArrowUp','Escape'].includes(e.key)) return;
        if(e.key==='ArrowDown'){ e.preventDefault(); items[(index+1+items.length)%items.length]?.focus(); }
        if(e.key==='ArrowUp'){ e.preventDefault(); if(index<=0) search.focus(); else items[index-1]?.focus(); }
        if(e.key==='Home'){ e.preventDefault(); items[0]?.focus(); }
        if(e.key==='End'){ e.preventDefault(); items[items.length-1]?.focus(); }
      });
      custom.append(trigger, panel);
      select.insertAdjacentElement('afterend', custom);
    });
  }
  function renderFilters(){
    if(openSelect) closeSelect(openSelect);
    const previousFields = new Set([...filters.querySelectorAll('select[data-field]')].map(el=>el.dataset.field));
    filters.innerHTML=fields.map((k,i)=>!i||state[fields[i-1]]?`<div class="gain-filter-select"><span>${esc([t('Marka','Make'),t('Model','Model'),t('Generacija','Generation')][i])}</span><select data-field="${k}" ${!loaded||(i&&!state[fields[i-1]])?'disabled':''}><option value="">${esc([t('Marka','Make'),t('Model','Model'),t('Generacija','Generation')][i])}</option>${options(i).map(v=>`<option value="${esc(v)}" ${state[k]===v?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`:'').join('');
    enhanceSelects();
    filters.querySelectorAll('select[data-field]').forEach(el=>{if(!previousFields.has(el.dataset.field)) el.parentElement.classList.add('wolf-new');});
  }
  function value(r,k){return k==='hp_gain'?delta(r.stock_hp,r.stage1_hp):k==='nm_gain'?delta(r.stock_nm,r.stage1_nm):r[k];}
  function rows(){return matching(3).sort((a,b)=>{const x=value(a,state.sort),y=value(b,state.sort); if(x==null)return y==null?0:1;if(y==null)return -1;return state.dir*(typeof x==='number'&&typeof y==='number'?x-y:collator.compare(String(x),String(y)));});}
  const motor = r => `<button type="button" class="gain-engine" data-engine="${esc(r.id)}">${esc(r.engine)}<span aria-hidden="true">›</span></button>`;
  function table(rs){return `<div class="gain-table-wrap"><table class="gain-table"><thead><tr>${columns().map(([k,l])=>`<th scope="col" aria-sort="${state.sort===k?(state.dir===1?'ascending':'descending'):'none'}"><button type="button" data-sort="${k}">${esc(l)}${state.sort===k?(state.dir===1?' ↑':' ↓'):''}</button></th>`).join('')}</tr></thead><tbody>${rs.map(r=>`<tr><td>${motor(r)}</td><td>${fmt(r.stock_hp)}</td><td class="gain-accent">${fmt(r.stage1_hp)}</td><td>${signed(delta(r.stock_hp,r.stage1_hp))}</td><td>${fmt(r.stock_nm)}</td><td class="gain-accent">${fmt(r.stage1_nm)}</td><td>${signed(delta(r.stock_nm,r.stage1_nm))}</td></tr>`).join('')}</tbody></table></div>`;}
  function metric(label,v,accent=false){return `<div><small>${esc(label)}</small><strong${accent?' class="gain-accent"':''}>${v}</strong></div>`;}
  function cards(rs){return `<div class="gain-mobile"><div class="gain-sort"><label>${t('Sortiraj po','Sort by')}<select id="gain-sort">${columns().map(([k,l])=>`<option value="${k}" ${state.sort===k?'selected':''}>${esc(l)}</option>`).join('')}</select></label><button type="button" class="btn btn--ghost" data-direction aria-label="${t('Promeni smer sortiranja','Reverse sort direction')}">${state.dir===1?'↑':'↓'}</button></div>${rs.map(r=>`<article class="gain-card">${motor(r)}<div class="gain-metrics">${metric(t('Fabrički KS','Stock hp'),fmt(r.stock_hp))}${metric(t('Stage 1 KS','Stage 1 hp'),fmt(r.stage1_hp),true)}${metric(t('Δ KS','Δ hp'),signed(delta(r.stock_hp,r.stage1_hp)))}</div><div class="gain-metrics">${metric(t('Fabrički Nm','Stock Nm'),fmt(r.stock_nm))}${metric('Stage 1 Nm',fmt(r.stage1_nm),true)}${metric('Δ Nm',signed(delta(r.stock_nm,r.stage1_nm)))}</div></article>`).join('')}</div>`;}
  function chart(title,a,b,unit){const d=delta(a,b), max=Math.max(valid(a)?Number(a):0,valid(b)?Number(b):0,1);return `<article class="gain-card gain-chart"><h3>${esc(title)}</h3><div class="gain-metrics">${metric(t('Fabrički','Stock'),fmt(a)+' '+unit)}${metric('Stage 1',fmt(b)+' '+unit,true)}${metric(t('Razlika','Difference'),signed(d)+' '+unit)}</div>${valid(d)&&Number(a)>0?`<p class="gain-pct">${signed(d/Number(a)*100)}%</p>`:''}${[a,b].map((v,i)=>`<div class="gain-bar-label">${i?'Stage 1':t('Fabrički','Stock')}<span>${fmt(v)} ${unit}</span></div><div class="gain-track"><div class="gain-bar ${i?'is-stage':''}" style="width:${valid(v)?Math.max(0,Math.min(100,Number(v)/max*100)):0}%"></div></div>`).join('')}</article>`;}
  function render(){
    if(!loaded){results.innerHTML=`<p class="gain-message">${failed?t('Katalog nije dostupan. Osvežite stranicu.','Catalogue unavailable. Refresh the page.'):t('Učitavanje kataloga…','Loading catalogue…')}</p>`;return;}
    if(!state.generation){results.innerHTML=`<p class="gain-message">${t('Izaberite marku, model i generaciju vozila.','Select your vehicle make, model and generation.')}</p>`;return;}
    const rs=rows(), r=rs.find(x=>String(x.id)===state.detail);
    if(r){results.innerHTML=`<button type="button" class="btn btn--ghost gain-back" data-back>← ${t('Nazad na listu motora','Back to engine list')}</button><h2 class="gain-brand-heading">${brandLogo(r.brand,true)}<span>${esc(r.brand+' '+r.model+' — '+r.engine)}</span></h2><p class="gain-sub">${esc(r.generation)} · ${t('Stage 1 (procena)','Stage 1 (estimate)')}</p><div class="gain-detail">${chart(t('Snaga','Power'),r.stock_hp,r.stage1_hp,t('KS','hp'))}${chart(t('Obrtni moment','Torque'),r.stock_nm,r.stage1_nm,'Nm')}</div>`;return;}
    results.innerHTML=`<h2 class="gain-brand-heading">${brandLogo(state.brand,true)}<span>${esc(state.brand+' '+state.model)}</span></h2><p class="gain-sub">${esc(state.generation)} · ${rs.length} ${t(rs.length % 10 === 1 && rs.length % 100 !== 11 ? 'motor' : 'motora', rs.length === 1 ? 'engine' : 'engines')} · ${t('Stage 1 (procena)','Stage 1 (estimate)')}</p>${rs.length?table(rs)+cards(rs):`<p>${t('Nema podataka.','No data.')}</p>`}`;
  }
  filters.addEventListener('change',e=>{const k=e.target.dataset.field;if(!fields.includes(k))return;state[k]=e.target.value;fields.slice(fields.indexOf(k)+1).forEach(f=>state[f]='');state.detail=null;renderFilters();render();filters.querySelector(`[data-field="${k}"]`)?.nextElementSibling?.querySelector("button")?.focus({preventScroll:true});});
  results.addEventListener('change',e=>{if(e.target.id==='gain-sort'){state.sort=e.target.value;state.dir=1;render();document.getElementById('gain-sort')?.focus();}});
  results.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.engine){state.detail=b.dataset.engine;render();results.querySelector('[data-back]')?.focus({preventScroll:true});results.scrollIntoView({block:'start'});}else if(b.hasAttribute('data-back')){const id=state.detail;state.detail=null;render();[...results.querySelectorAll('[data-engine]')].find(el=>el.dataset.engine===id&&el.getClientRects().length)?.focus();}else if(b.dataset.sort){state.dir=state.sort===b.dataset.sort?-state.dir:1;state.sort=b.dataset.sort;render();results.querySelector(`[data-sort="${state.sort}"]`)?.focus();}else if(b.hasAttribute('data-direction')){state.dir=-state.dir;render();results.querySelector('[data-direction]')?.focus();}});
  document.addEventListener('click', e => { if(openSelect && !e.target.closest('.gain-select')) closeSelect(openSelect); });
  document.addEventListener('keydown', e => { if(e.key==='Escape' && openSelect) closeSelect(openSelect, true); });
  let renderedLanguage = document.documentElement.lang;
  new MutationObserver(()=>{
    const language = document.documentElement.lang;
    if(language === renderedLanguage) return;
    renderedLanguage = language;
    renderFilters();render();
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  renderFilters();render();fetch('data/vehicles_gain.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(v=>{if(!Array.isArray(v))throw Error('Invalid catalogue');data=v.filter(r=>visibleBrand(r.brand));loaded=true;renderFilters();render();}).catch(()=>{failed=true;render();});
})();
