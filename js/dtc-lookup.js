/* Independent DTC page and dialog, no external API. */
(() => {
  'use strict';
  const script = document.currentScript;
  const databaseURL = new URL('../data/dtc-database.json', script.src);
  const detailBase = new URL('../data/dtc-details-v24/', script.src);
  const trigger = document.getElementById('adl-dtc-open');
  const standalone = document.getElementById('adl-dtc-page');
  const inline = document.getElementById('adl-dtc-inline');
  if (!trigger && !standalone && !inline) return;
  const copy = {
    sr: {languageNote:'Opisi DTC kodova i dijagnostičke smernice dostupni su na engleskom jeziku radi očuvanja stručne terminologije.', title:'Pretraga DTC kodova', lead:'Proverite značenje koda sa dijagnostičkog uređaja.', code:'Kod greške', make:'Marka vozila', any:'Opšti kod / bez odabrane marke', search:'Pretraži kod', close:'Zatvori', loading:'Učitavanje baze…', invalid:'Unesite ispravan kod, na primer P0299 ili U0100.', error:'Baza trenutno nije dostupna. Pokušajte ponovo.', missing:'Kod nije pronađen u DTC bazi.', choose:'Značenje ovog koda može zavisiti od proizvođača. Odaberite marku vozila.', generic:'Opšti OBD-II kod', caution:'Kod greške nije konačna dijagnoza. Za utvrđivanje uzroka potrebna je provera vozila.', contact:'Zakažite dijagnostiku', back:'Nazad na početnu', hint:'Primeri: P0299, P0401, U0100', unsupported:'Druga marka / nije u bazi'},
    en: {languageNote:'DTC descriptions and diagnostic guidance are provided in English to preserve technical terminology.', title:'DTC code lookup', lead:'Find the meaning of a fault code from your diagnostic tool.', code:'Fault code', make:'Vehicle make', any:'Generic code / no make selected', search:'Look up code', close:'Close', loading:'Loading database…', invalid:'Enter a valid code, for example P0299 or U0100.', error:'The database is unavailable. Please try again.', missing:'No definition found in the DTC database.', choose:'This code may vary by manufacturer. Select your vehicle make.', generic:'Generic OBD-II code', caution:'A fault code is not a diagnosis. The vehicle must be checked to identify the cause.', contact:'Book diagnostics', back:'Back to home', hint:'Examples: P0299, P0401, U0100', unsupported:'Other make / not in database'}
  };
  const lang = () => document.documentElement.lang.startsWith('en') ? 'en' : 'sr';
  const t = () => copy[lang()];
  let promise, db, sequence=0, last=null;
  function load(){return promise ||= fetch(databaseURL).then(r=>{if(!r.ok)throw Error('HTTP');return r.json();}).then(d=>{if(!d.generic||!d.manufacturers)throw Error('Invalid database');return db=d;}).catch(e=>{promise=null;throw e;});}
  async function lookup(data,code){
    let details={}; try {const r=await fetch(new URL(code.slice(0,3)+'.json',detailBase)); if(r.ok) details=(await r.json())[code]||{};} catch {}
    const rows=[];
    if(Object.hasOwn(data.generic,code)) rows.push({description:data.generic[code],brand:null,detail:details.generic});
    for(const [brand,values] of Object.entries(data.manufacturers).sort(([a],[b])=>a.localeCompare(b))) {
      if(Object.hasOwn(values,code)) rows.push({description:values[code],brand,detail:details[brand]});
    }
    return rows.length?{rows}:{message:'missing'};
  }
  const root=inline||standalone||document.createElement('dialog');
  root.classList.add('adl-dtc-lookup','notranslate');root.setAttribute('translate','no');root.setAttribute('aria-labelledby','dtc-lookup-title');
  root.innerHTML=`<div class="dtc-head"><span class="eyebrow">DTC / OBD-II</span>${inline?'<h2 id="dtc-lookup-title" data-dtc="title"></h2><span class="cluster-code dtc-cluster-code" aria-hidden="true">[ ADL / 02 ]</span>':'<h1 id="dtc-lookup-title" data-dtc="title"></h1>'}<p data-dtc="lead"></p>${(standalone||inline)?'':'<button type="button" class="dtc-close" data-close>×</button>'}</div><div class="dtc-body"><form><label for="dtc-code" data-dtc="code"></label><input id="dtc-code" name="code" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="P0299" required><small data-dtc="hint"></small><button class="btn btn--lamp" type="submit" data-dtc="search"></button></form><p class="dtc-language-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M12 11v5m0-8h.01"/></svg><span data-dtc="languageNote"></span></p><div class="dtc-result" role="status" aria-live="polite" tabindex="0" hidden></div><p class="dtc-note" data-dtc="caution"></p><a class="btn btn--ghost" href="kontakt.html" data-dtc="contact"></a>${standalone?'<a class="dtc-back" href="index.html" data-dtc="back"></a>':''}</div>`;
  if(!standalone&&!inline)document.body.append(root);
  const form=root.querySelector('form'), input=root.querySelector('input'), result=root.querySelector('.dtc-result'), close=root.querySelector('[data-close]');
  function labels(){root.querySelectorAll('[data-dtc]').forEach(e=>e.textContent=t()[e.dataset.dtc]);if(close)close.setAttribute('aria-label',t().close);if(last)render(last);}
  function render(value){
    last=value;result.hidden=false;result.replaceChildren();result.scrollTop=0;result.dataset.kind=value.message||'found';
    if(value.message){result.textContent=t()[value.message];return;}
    const code=document.createElement('strong');code.textContent=value.code;
    const count=document.createElement('small');count.textContent=lang()==='sr'?`Broj pronađenih zapisa: ${value.rows.length}`:`Matching entries: ${value.rows.length}`;
    const list=document.createElement('ul');list.className='dtc-matches';
    for(const row of value.rows){
      const item=document.createElement('li');const tag=document.createElement('small');
      tag.textContent=row.brand==='OTHER'?(lang()==='sr'?'Ostali proizvođači':'Other manufacturers'):row.brand==='CHEVY'?'Chevrolet':row.brand==='MERCEDES'?'Mercedes-Benz':row.brand||t().generic;
      const desc=document.createElement('p');desc.textContent=row.description;
      const d=row.detail, l='en', en=lang()==='en';
      if(d){desc.textContent=row.description;
        const fold=document.createElement('details');fold.className='dtc-detail';const summary=document.createElement('summary');summary.textContent=en?'Possible causes and checks':'Mogući uzroci i provere';fold.append(summary);

        for(const [key,srLabel,enLabel] of [['detail','Objašnjenje','Explanation'],['possible_causes','Mogući uzroci','Possible causes'],['possible_symptoms','Mogući simptomi','Possible symptoms'],['recommended_checks','Preporučene provere','Recommended checks']]){const vals=d[key]?.[l];if(!vals||!vals.length)continue;const h=document.createElement('h3');h.textContent=en?enLabel:srLabel;fold.append(h);for(const v of Array.isArray(vals)?vals:[vals]){const p=document.createElement('p');p.textContent=v;fold.append(p);}}
        if(d.safety){const p=document.createElement('p');p.className='dtc-safety';p.textContent=d.safety[l];fold.append(p);}
        const note=document.createElement('small');note.textContent=en?'Information is provided for guidance. Verify its accuracy and applicability to the specific vehicle.':'Podaci su informativnog karaktera. Njihovu tačnost i primenljivost potrebno je proveriti za konkretno vozilo.';fold.append(note);item.append(tag,desc,fold);
      }else item.append(tag,desc);list.append(item);
    }
    result.append(code,count,list);
  }
  async function prepare(){try{await load();}catch{/* submit retries */}}
  form.addEventListener('submit',async e=>{e.preventDefault();const id=++sequence;const code=input.value.toUpperCase().replace(/\s+/g,'');input.value=code;if(!/^[PBCU][0-3][0-9A-F]{3}$/.test(code)){render({message:'invalid'});return;}render({message:'loading'});try{await load();if(id!==sequence)return;const found=await lookup(db,code);if(id===sequence)render({code,...found});}catch{if(id===sequence)render({message:'error'});}});
  input.addEventListener('input',()=>{sequence++;last=null;result.hidden=true;});
  if(trigger){trigger.addEventListener('click',e=>{if(typeof root.showModal!=='function')return;e.preventDefault();root.showModal();document.documentElement.classList.add('adl-dtc-open');prepare();});close.addEventListener('click',()=>root.close());root.addEventListener('click',e=>{if(e.target===root){const r=root.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)root.close();}});root.addEventListener('close',()=>{document.documentElement.classList.remove('adl-dtc-open');trigger.focus();});}else if(!inline) prepare();
  new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});labels();
})();
