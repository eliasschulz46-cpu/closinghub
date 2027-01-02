/* ===== Salesplace Zentrale-Plus =====
   Menü in Kategorien, rote Zähler, Live-Aktualisierung alle 4 Sekunden, globale Suche,
   KI-Mitteilungen (automatische Analyse) und Affiliate-Programm.
   Einbinden: in zentrale.html vor </body>, NACH zentrale-news.js:  <script src="zentrale-plus.js"></script>
   Braucht: closinghub-zentrale-plus.sql */
(function(){
  if(window.ZP) return;
  const ZP = window.ZP = { prev:{}, busy:false, first:true, last:0, err:0, typed:0, click:0, hl:null, kiAt:0, kiErr:false };
  const RPC = (fn,b={}) => api('rpc/'+fn,{method:'POST',body:b});
  const LS = { get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };

  /* ---------- Aussehen ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .side .bdg,.side a.on .bdg,.zp-grp .bdg{background:#e5484d!important;color:#fff!important;border-radius:999px;min-width:19px;height:19px;padding:0 6px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;line-height:1;margin-left:auto;box-shadow:0 0 0 2px var(--bg)}
  .zp-grp{display:flex;align-items:center;gap:6px;margin:14px 6px 4px;padding:4px 6px;border-radius:8px;cursor:pointer;user-select:none;font-size:11.5px;font-weight:700;letter-spacing:.04em;color:#7A8494}
  .zp-grp:hover{background:var(--bg2)}
  .zp-grp .zp-ch{font-size:10px;transition:transform .15s;opacity:.7}
  .zp-grp.zu .zp-ch{transform:rotate(-90deg)}
  .side .zp-items a{padding:8px 12px;font-size:14px}
  .side>.zp-grp:first-child{margin-top:2px}
  .zp-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);white-space:nowrap}
  .zp-live i{width:8px;height:8px;border-radius:50%;background:#2fb170;box-shadow:0 0 0 0 rgba(47,177,112,.6);animation:zpPuls 2s infinite}
  .zp-live.off i{background:#e0a100;animation:none}
  @keyframes zpPuls{0%{box-shadow:0 0 0 0 rgba(47,177,112,.55)}70%{box-shadow:0 0 0 7px rgba(47,177,112,0)}100%{box-shadow:0 0 0 0 rgba(47,177,112,0)}}
  .zp-sw{position:relative}
  .zp-sr{position:absolute;top:calc(100% + 6px);left:0;width:min(520px,92vw);max-height:70vh;overflow:auto;background:var(--bg);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.18);z-index:60;padding:6px;display:none}
  .zp-sr.open{display:block}
  .zp-sr .c{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:8px 10px 4px}
  .zp-sr .r{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:9px;cursor:pointer}
  .zp-sr .r:hover,.zp-sr .r.sel{background:var(--bg2)}
  .zp-sr .r b{font-weight:600;display:block;font-size:13.5px}
  .zp-sr .r span{font-size:12px;color:var(--muted)}
  .zp-sr .nix{padding:14px;color:var(--muted);font-size:13px}
  .zp-sr mark{background:#ffe08a;color:inherit;border-radius:3px;padding:0 1px}
  .zp-kbd{font-size:10.5px;border:1px solid var(--line);border-radius:5px;padding:0 5px;color:var(--muted);margin-left:6px}
  .zp-hl{outline:2px solid #e0a100!important;outline-offset:3px;border-radius:10px;animation:zpHl 2.6s ease}
  @keyframes zpHl{0%{background:rgba(255,224,138,.55)}100%{background:transparent}}
  .zp-kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:16px}
  .zp-tbl{width:100%;border-collapse:collapse;font-size:13px}
  .zp-tbl th{text-align:left;font-size:11.5px;color:var(--muted);font-weight:600;padding:8px 8px;border-bottom:1px solid var(--line);white-space:nowrap}
  .zp-tbl td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
  .zp-tbl tr.k{cursor:pointer} .zp-tbl tr.k:hover td{background:var(--bg2)} .zp-tbl tr.on td{background:var(--bg2)}
  .zp-new{display:inline-block;background:#e5484d;color:#fff;border-radius:99px;font-size:10.5px;font-weight:700;padding:1px 6px;margin-left:6px}
  @media(max-width:1100px){ .zp-kpis{grid-template-columns:repeat(3,1fr)} }
  @media(max-width:820px){ .zp-grp{display:none} .zp-items,.zp-items[hidden]{display:contents!important} .zp-live b{display:none} .zp-kpis{grid-template-columns:1fr 1fr} }`;
  document.head.appendChild(css);

  /* ---------- Icons ---------- */
  Object.assign(I, {
    gift:'<path d="M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/>',
    link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    news:'<path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2"/><path d="M8 8h5M8 12h5M8 16h3"/>',
    chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    star:'<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    x:'<path d="M18 6L6 18M6 6l12 12"/>',
    store:'<path d="M3 9l1.5-5h15L21 9M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7"/>'
  });

  /* ---------- Menüpunkte ---------- */
  const navItem = id => NAV.find(n=>n.length>1&&n[0]===id);
  const setNav = (id,patch) => { const n=navItem(id); if(n) patch.forEach((v,i)=>{ if(v!==undefined) n[i]=v; }); };
  setNav('mitteilungen',[undefined,'KI-Mitteilungen','spark',()=>(D.ai||[]).filter(a=>a.st==='neu').length]);
  setNav('moderation',[undefined,'Prüfen & Meldungen','shield',()=>(D.meld||[]).filter(m=>(m.status||'offen')==='offen').length+(D.queue||[]).length+(D.reports||[]).length]);
  setNav('mitmachx',[undefined,'Mitmach-Karten','star',()=>{ if(!Array.isArray(D.mkz)) return 0; return ['dc','wb','uf'].filter(t=>D.mkz.filter(c=>c.typ===t&&c.status==='warteschlange').length<3).length; }]);
  setNav('marktx',[undefined,'Forum','users',()=>0]);
  setNav('gewinnspiel',[undefined,'Start & Gewinnspiel','gift']);
  setNav('support',[undefined,'Support','support']);
  if(!navItem('affiliate')) NAV.push(['affiliate','Affiliates','link',()=>afNeu()]);
  if(!navItem('live')) NAV.push(['live','Live-Calls','bell',()=>lvOffen()]);

  const LAYOUT = [
    ['Übersicht',            ['dashboard','analyse','mitteilungen']],
    ['Launch & Wachstum',    ['gewinnspiel','affiliate','partner','news','anfragen']],
    ['Community & Feed',     ['live','feedx','mitmachx','marktx','punktex','moderation']],
    ['Mitglieder & Support', ['member','vorschlaege','support']],
    ['Geschäft',             ['auftraggeber','rechnungen','laufband']],
    ['System',               ['inhalte','einstellungen']]
  ];
  const bval = n => { try{ const v=n[3]?n[3]():0; return v==null?0:v; }catch(e){ return 0; } };
  const bshow = v => v==='!'?'!':(+v>99?'99+':v);
  ZP.tog = g => { const zu=new Set(LS.get('zp_zu',[])); zu.has(g)?zu.delete(g):zu.add(g); LS.set('zp_zu',[...zu]); drawNav(); };

  drawNav = function(){
    const r=route(), zu=new Set(LS.get('zp_zu',[])), used=new Set(); let html='', total=0;
    const link = n => { const v=bval(n); if(typeof v==='number') total+=v; return `<a href="#${n[0]}" class="${r===n[0]?'on':''}">${ic(n[2])}<span>${n[1]}</span>${v&&v!=='0'?`<span class="bdg">${bshow(v)}</span>`:''}</a>`; };
    const group = (g,items) => {
      if(!items.length) return '';
      const open = !zu.has(g) || items.some(n=>n[0]===r);
      let sum=0, bang=false; items.forEach(n=>{ const v=bval(n); if(v==='!') bang=true; else sum+=(+v||0); });
      return `<div class="zp-grp ${open?'':'zu'}" onclick="ZP.tog('${g}')"><span class="zp-ch">▾</span><span>${g}</span>${!open&&(sum||bang)?`<span class="bdg">${sum?bshow(sum):'!'}</span>`:''}</div><div class="zp-items" ${open?'':'hidden'}>${items.map(link).join('')}</div>`;
    };
    LAYOUT.forEach(([g,ids])=>{ const items=ids.map(navItem).filter(Boolean); items.forEach(n=>used.add(n[0])); html+=group(g,items); });
    html+=group('Weitere', NAV.filter(n=>n.length>1&&!used.has(n[0])));
    $('side').innerHTML=html;
    document.title=(total?`(${total>99?'99+':total}) `:'')+'Zentrale · Salesplace';
  };

  /* ---------- Live-Anzeige ---------- */
  const live = document.createElement('span'); live.className='zp-live'; live.innerHTML='<i></i><b>Live</b>';
  const top = document.querySelector('.top'), qIn = $('q');
  if(top && qIn) top.insertBefore(live, qIn);
  const liveDraw = () => { const ok=!ZP.err && Date.now()-ZP.last<15000; live.classList.toggle('off',!ok); live.title = ZP.last ? (ok?'Aktualisiert sich alle 4 Sekunden · zuletzt ':'Verbindung hakt · zuletzt ')+new Date(ZP.last).toLocaleTimeString('de-DE') : 'Wird geladen …'; live.style.visibility = SESSION?'':'hidden'; };

  /* ---------- Live-Aktualisierung ---------- */
  const fmtReq = r=>({ id:r.id, type:r.typ==='werbung'?'Werbung':r.typ==='sonstiges'?'Sonstiges':'Auftraggeber', name:r.firma ? `${r.firma} · ${r.name}` : r.name, email:r.email, text:r.nachricht||'', at:fmtAt(r.created_at), st:r.status });
  const SRC = [
    ['wl',   ()=>api('waitlist?select=*&order=created_at.desc'), r=>{ D.waitlist=r.map(w=>({ id:w.id, name:w.name, email:w.email, abo:w.abo, at:w.created_at, quelle:w.quelle||'', token:w.invite_token||null, member:w.member_id||null, gemailt:w.eingeladen_at||null })); }],
    ['cr',   ()=>api('contact_requests?select=*&order=created_at.desc'), r=>{ D.requests=r.map(fmtReq); }],
    ['tix',  ()=>api('tickets?select=*&order=created_at.desc'), r=>{ D.tickets=r.filter(t=>t.kategorie!=='Verbesserungsvorschlag'||!t.member_id||t.status==='gelöst').map(t=>({ id:t.id, from:t.from_name, email:t.email, topic:t.topic, prio:t.prio, st:t.status, msgs:t.messages||[] })); }],
    ['inv',  ()=>api('invoices?select=*&order=created_at.desc'), r=>{ D.invoices=r.map(i=>({ id:i.id, no:i.no, date:i.created_at.slice(0,10), cust:i.customer, email:i.email||'', item:i.item, net:+i.net, vat:+i.vat, st:i.status, client_id:i.client_id??null, kA:i.kunde_adresse||null, kL:i.kunde_land||null, kU:i.kunde_ust_id||null, top_lauf:i.top_lauf??null, gesendet_at:i.gesendet_at||null })); }],
    ['ai',   ()=>api('ai_suggestions?select=*&order=created_at.desc'), r=>{ D.ai=r.map(a=>({ id:a.id, area:a.area||'Allgemein', title:a.title, text:a.text||'', why:a.why||'', impact:a.impact||'', st:a.status, t:fmtAt(a.created_at), regel:a.regel||'' })); }],
    ['jobs', ()=>api('jobs?select=*&order=created_at.desc'), r=>{ D.jobs=r; }],
    ['cl',   ()=>api('clients?select=*&order=created_at.desc'), r=>{ D.clients=r; }],
    ['topl', ()=>api('top_laeufe?select=*&ende_at=is.null&order=gebucht_at.asc,id.asc'), r=>{ D.topl=r||[]; }, ()=>['auftraggeber','stellen'].includes(route())],
    ['chw',  ()=>api('client_hinweise?select=*&wichtig=is.true&mail_at=is.null&order=created_at.desc&limit=50'), r=>{ D.chw=r||[]; }, ()=>['auftraggeber','stellen'].includes(route())],
    ['mb',   ()=>api('members?select=*&order=created_at.desc'), r=>{ D.members=r; }],
    ['pf',   ()=>api('member_proofs?select=*&order=created_at.desc'), r=>{ D.proofs=r; }],
    ['meld', ()=>RPC('meldungen_liste'), r=>{ D.meld=r||[]; }],
    ['mx',   ()=>RPC('markt_antraege'), r=>{ D.mx=r||[]; }],
    ['pa',   ()=>RPC('partner_aufgaben_admin'), r=>{ D.pa=(r&&r.freigaben)?r:{off:1}; }],
    ['pv',   ()=>RPC('partner_auszahlungen_admin'), r=>{ if(r&&r.ok){ PV.d=r; PV.err=0; } }],
    ['ptz',  ()=>RPC('punkte_admin'), r=>{ if(r&&r.regeln){ D.ptz=r; D.ptzErr=0; } }],
    ['mkz',  ()=>RPC('mitmach_admin_liste'), r=>{ D.mkz=r||[]; D.mkzErr=0; }],
    ['gwW',  ()=>RPC('gewinnspiel_gewinner_liste'), r=>{ D.gwW=r||[]; }],
    ['gwT',  ()=>RPC('gewinnspiel_teilnehmer'), r=>{ D.gwT=r||[]; }, ()=>route()==='gewinnspiel'],
    ['grz',  ()=>RPC('gluecksrad_admin'), r=>{ D.grz=r||{}; }, ()=>['mitmachx','bonuslauf'].includes(route())],
    ['chz',  ()=>RPC('challenge_admin'), r=>{ D.chz=r||null; }, ()=>route()==='punktex'],
    ['news', ()=>api('news_ausgaben?select=*&order=nummer.desc'), r=>{ if(window.NEWS) NEWS.list=r; }, ()=>!!window.NEWS],
    ['aff',  ()=>RPC('affiliate_admin'), r=>{ if(r&&r.ok){ AF.d=r; AF.err=0; } }],
    ['pt',   ()=>api('partners?select=*&order=sort.asc,id.asc'), r=>{ ptSet(r); }, ()=>route()!=='partner'],
    ['live', ()=>RPC('live_admin'), r=>{ if(r&&r.ok){ ZLV.d=r; ZLV.err=0; } }],
    ['fp',   ()=>api('posts?select=id,kategorie,ki_kategorie,text,media_url,media_typ,thumb_url,created_at,member_id,versteckt&order=created_at.desc&limit=80'), r=>{ D.fposts=r||[]; }, ()=>route()==='feedx']
  ];
  const sig = v => { const s=JSON.stringify(v); let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return s.length+':'+h; };
  function formDirty(){
    for(const el of document.querySelectorAll('#main input, #main textarea, #main select')){
      if(el.type==='checkbox'||el.type==='radio'){ if(el.checked!==el.defaultChecked) return true; }
      else if(el.tagName==='SELECT'){ for(const o of el.options) if(o.selected!==o.defaultSelected) return true; }
      else if(el.type!=='file' && el.value!==el.defaultValue) return true;
    }
    return false;
  }
  function canRedraw(){
    if(document.querySelector('.modal.open')) return false;
    if(['einstellungen','inhalte','news'].includes(route())) return false;
    const a=document.activeElement; if(a && a.closest && a.closest('#main') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
    const s=window.getSelection && getSelection(); if(s && String(s).trim() && s.anchorNode && $('main').contains(s.anchorNode)) return false;
    if(Date.now()-ZP.typed<15000 || Date.now()-ZP.click<1500) return false;
    if(formDirty()) return false;
    return true;
  }
  function redraw(){
    const m=$('main'), y=window.scrollY, det=[...m.querySelectorAll('details')].map(d=>d.open);
    const box=[...m.querySelectorAll('*')].filter(e=>e.scrollTop>0||e.scrollLeft>0).map(e=>[[...m.querySelectorAll(e.tagName)].indexOf(e),e.tagName,e.scrollTop,e.scrollLeft]);
    m.innerHTML=(PAGES[route()]||dashboard)();
    m.querySelectorAll('details').forEach((d,i)=>{ if(det[i]) d.open=true; });
    box.forEach(([i,t,st,sl])=>{ const e=m.querySelectorAll(t)[i]; if(e){ e.scrollTop=st; e.scrollLeft=sl; } });
    window.scrollTo(0,y);
  }
  async function poll(force){
    if(ZP.busy || !SESSION || !LOADED || (document.hidden && !force) || document.querySelector('.modal.open')) { liveDraw(); return; }
    ZP.busy=true;
    try{
      if(Date.now()-ZP.kiAt>10*60*1000){ ZP.kiAt=Date.now(); RPC('ki_analyse').then(()=>{ ZP.kiErr=false; }).catch(()=>{ ZP.kiErr=true; }); }
      const list=SRC.filter(s=>!s[3]||s[3]());
      const res=await Promise.allSettled(list.map(s=>s[1]()));
      let changed=false, fails=0;
      res.forEach((r,i)=>{ const s=list[i]; if(r.status!=='fulfilled'||r.value===undefined){ fails++; if(s[0]==='aff') AF.err=AF.err||1; if(s[0]==='pv') PV.err=1; return; }
        const g=sig(r.value); if(ZP.prev[s[0]]===g) return; ZP.prev[s[0]]=g; try{ s[2](r.value); changed=true; }catch(e){} });
      ZP.err = fails>=list.length ? 1 : 0; ZP.last=Date.now();
      if(changed){ drawNav(); if(!ZP.first && canRedraw()) redraw(); }
      ZP.first=false;
    }catch(e){ ZP.err=1; }
    finally{ ZP.busy=false; liveDraw(); }
  }
  ZP.poll=poll;
  setInterval(poll, 4000);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) poll(); });
  document.addEventListener('input', e=>{ if(e.target.closest && e.target.closest('#main')) ZP.typed=Date.now(); }, true);
  document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('#main')) ZP.click=Date.now(); }, true);
  window.addEventListener('hashchange',()=>{ ZP.typed=0; });

  /* ---------- Nach jedem Rendern: Suchtreffer markieren ---------- */
  const _render = render;
  render = async function(){ const r=await _render.apply(this,arguments); try{ after(); }catch(e){} liveDraw(); return r; };
  function after(){
    if(route()==='affiliate') LS.set('zp_aff_seen', Date.now());
    if(!ZP.hl) return; const needle=String(ZP.hl).toLowerCase(); ZP.hl=null;
    setTimeout(()=>{
      const m=$('main'); let best=null;
      for(const sel of ['tr','.item','.card']){ for(const el of m.querySelectorAll(sel)){ if((el.textContent||'').toLowerCase().includes(needle)) best=el; } if(best) break; }
      if(best&&ZP.zeig67) try{ ZP.zeig67(best); }catch(e){}
      if(best){ best.scrollIntoView({block:'center',behavior:'smooth'}); best.classList.add('zp-hl'); setTimeout(()=>best.classList.remove('zp-hl'),2700); }
    },60);
  }
  const go = (r,needle,prep) => { try{ prep&&prep(); }catch(e){} ZP.hl=needle||null; if(route()===r){ render(); } else location.hash=r; };

  /* ---------- Suche ---------- */
  if(qIn){
    const q2=qIn.cloneNode(true); q2.placeholder='Suchen: Member, Warteliste, Rechnung, Ticket, Affiliate …'; q2.autocomplete='off';
    const wrap=document.createElement('div'); wrap.className='zp-sw'; qIn.replaceWith(wrap); wrap.appendChild(q2);
    const box=document.createElement('div'); box.className='zp-sr'; wrap.appendChild(box);
    let hits=[], sel=0, tmr=null;
    const low = v => String(v??'').toLowerCase();
    const mk = (s,txt) => { const t=String(txt??''); const i=t.toLowerCase().indexOf(s); return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+s.length))+'</mark>'+esc(t.slice(i+s.length)); };
    function find(s){
      const out=[], add=(cat,label,sub,fn,max=6)=>{ if(out.filter(h=>h.cat===cat).length<max) out.push({cat,label,sub,fn}); };
      const has=(...v)=>v.some(x=>low(x).includes(s));
      NAV.filter(n=>n.length>1).forEach(n=>{ if(has(n[1])) add('Bereiche',n[1],'Öffnen',()=>go(n[0])); });
      (D.members||[]).forEach(m=>{ if(has(m.name,m.email,m.instagram,m.ort)) add('Member',m.name||m.email,[m.email,m.abo].filter(Boolean).join(' · '),()=>go('member',m.email||m.name,()=>{ mbSel=m.id; mbQ=''; })); });
      (D.waitlist||[]).forEach(w=>{ if(has(w.name,w.email,w.quelle)) add('Warteliste',w.name,[w.email,w.abo,typeof quelleLabel==='function'?quelleLabel(w.quelle):w.quelle].filter(Boolean).join(' · '),()=>go('anfragen',w.email,()=>{ reqTab='warteliste'; })); });
      (D.requests||[]).forEach(r=>{ if(has(r.name,r.email,r.text)) add('Anfragen',r.name,[r.type,r.email,r.st].filter(Boolean).join(' · '),()=>go('anfragen',r.email,()=>{ reqTab='anfragen'; })); });
      (D.tickets||[]).forEach(t=>{ if(has(t.from,t.email,t.topic,(t.msgs||[]).map(x=>x&&x.text).join(' '))) add('Support',t.topic,[t.from,t.st].filter(Boolean).join(' · '),()=>go('support',t.topic,()=>{ tSel=t.id; })); });
      (D.invoices||[]).forEach(i=>{ if(has(i.no,i.cust,i.email,i.item)) add('Rechnungen',i.no+' · '+i.cust,[i.item,eur(gross(i)),i.st].join(' · '),()=>go('rechnungen',i.no,()=>{ invQ=i.no; invFilter='alle'; })); });
      (D.clients||[]).forEach(c=>{ if(has(c.firma,c.name,c.email,c.kontakt_name,c.ansprechpartner)) add('Auftraggeber',c.firma||c.name||c.email,[c.email,c.status].filter(Boolean).join(' · '),()=>go('auftraggeber',c.firma||c.name||c.email,()=>{ clSel=c.id; clQ=''; })); });
      (D.jobs||[]).forEach(j=>{ if(has(j.titel,j.firma,j.kontakt_name,j.kontakt_email,j.branche)) add('Stellen',j.titel||j.firma||'Anfrage',[j.firma,j.status].filter(Boolean).join(' · '),()=>go('auftraggeber',j.titel||j.firma,()=>{ if(['anfrage','entwurf','freigabe','live','beendet'].includes(j.status)) jobTab=j.status; })); });
      (D.partners||[]).forEach(p=>{ const n=p.n||p.name||(p._row&&p._row.invite_email)||''; if(has(n,p._row&&p._row.invite_email,p.firma)) add('Partner',n||'Partner',[p._st,p._row&&p._row.invite_email].filter(Boolean).join(' · '),()=>go('partner',n)); });
      ((AF.d&&AF.d.affiliates)||[]).forEach(a=>{ if(has(a.name,a.code,a.email,a.instagram,a.kanal)) add('Affiliates',a.name,['?ref='+a.code,a.anmeldungen+' Anmeldungen',a.status].join(' · '),()=>go('affiliate',null,()=>{ AF.sel=a.id; AF.edit=null; })); });
      (D.gwT||[]).forEach(t=>{ if(has(t.name,t.email,t.insta)) add('Gewinnspiel',t.name,['@'+(t.insta||'–'),t.voll?'im Lostopf':'unvollständig'].join(' · '),()=>go('gewinnspiel',t.insta||t.name)); });
      (D.mkz||[]).forEach(c=>{ const d=c.daten||{}, t=d.einwand||d.frage||d.a; if(has(t,d.b)) add('Mitmach-Karten',String(t).slice(0,80),[(typeof MKZ!=='undefined'?MKZ:{})[c.typ]||c.typ,c.status].join(' · '),()=>go('mitmachx',null,()=>{ D.mkTab=c.typ; D.mkEdit=null; })); });
      return out;
    }
    function draw(){
      const s=low(q2.value.trim());
      if(s.length<2){ box.classList.remove('open'); hits=[]; return; }
      hits=find(s); sel=Math.min(sel,Math.max(hits.length-1,0));
      if(!hits.length){ box.innerHTML='<div class="nix">Nichts gefunden für „'+esc(q2.value.trim())+'“</div>'; box.classList.add('open'); return; }
      let h='', cat='';
      hits.forEach((x,i)=>{ if(x.cat!==cat){ cat=x.cat; h+=`<div class="c">${esc(cat)}</div>`; } h+=`<div class="r ${i===sel?'sel':''}" data-i="${i}"><div style="min-width:0"><b>${mk(s,x.label)}</b><span>${mk(s,x.sub)}</span></div></div>`; });
      box.innerHTML=h; box.classList.add('open');
    }
    const pick = i => { const x=hits[i]; if(!x) return; box.classList.remove('open'); q2.value=''; hits=[]; q2.blur(); x.fn(); };
    q2.addEventListener('input',()=>{ sel=0; clearTimeout(tmr); tmr=setTimeout(draw,90); });
    q2.addEventListener('focus',draw);
    q2.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'){ e.preventDefault(); sel=Math.min(sel+1,hits.length-1); draw(); box.querySelector('.r.sel')?.scrollIntoView({block:'nearest'}); }
      else if(e.key==='ArrowUp'){ e.preventDefault(); sel=Math.max(sel-1,0); draw(); box.querySelector('.r.sel')?.scrollIntoView({block:'nearest'}); }
      else if(e.key==='Enter'){ e.preventDefault(); if(!hits.length) draw(); pick(sel); }
      else if(e.key==='Escape'){ box.classList.remove('open'); q2.blur(); }
    });
    box.addEventListener('mousedown',e=>{ const r=e.target.closest('.r'); if(r){ e.preventDefault(); pick(+r.dataset.i); } });
    document.addEventListener('click',e=>{ if(!wrap.contains(e.target)) box.classList.remove('open'); });
    document.addEventListener('keydown',e=>{ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&SESSION){ e.preventDefault(); q2.focus(); q2.select(); } });
  }

  /* ---------- KI-Mitteilungen ---------- */
  const KI_ZIEL = { support_offen:'support', anfragen_neu:'anfragen', jobs_anfrage:'auftraggeber', nachweise_offen:'member', meldungen_offen:'moderation', forum_offen:'marktx', markt_antraege:'marktx', mitmach_leer:'mitmachx', warteliste_rueckgang:'anfragen', warteliste_schub:'anfragen', launch_vorbereitung:'gewinnspiel', gewinnspiel_fast:'gewinnspiel', rechnungen_alt:'rechnungen', basic_upgrade:'member', feed_still:'feedx', affiliate_still:'affiliate', partner_freigabe:'partner', partner_auszahlung:'partner', partner_code:'partner' };
  ZP.kiJetzt = async b => { b.disabled=true; b.textContent='Analysiere …'; try{ const r=await RPC('ki_analyse'); ZP.kiErr=false; ZP.kiAt=Date.now(); await poll(true); render(); toast(r&&r.neu?r.neu+' neue Mitteilung'+(r.neu===1?'':'en'):'Analyse fertig – nichts Neues'); }catch(e){ ZP.kiErr=true; render(); toast('Analyse noch nicht eingerichtet: closinghub-zentrale-plus.sql ausführen'); } };
  PAGES.mitteilungen = function(){
    const F=['neu','später','übernommen','abgelehnt','erledigt','alle'];
    if(!F.includes(aiFilter)) aiFilter='neu';
    const list=(D.ai||[]).filter(a=>aiFilter==='alle'||a.st===aiFilter);
    const lbl=f=>({neu:'Neu',später:'Später',übernommen:'Erledigt',abgelehnt:'Ignoriert',erledigt:'Automatisch erledigt',alle:'Alle'})[f];
    return `<div class="row between" style="align-items:flex-start;gap:12px;flex-wrap:wrap"><div><h1 class="h1">KI-Mitteilungen</h1><p class="sub" style="max-width:720px">Die Zentrale prüft automatisch Support, Anfragen, Jobs, Nachweise, Community, Feed, Warteliste, Gewinnspiel, Affiliates und Partner und sagt dir, was gerade wichtig ist. Das läuft alle 15 Minuten und jedes Mal, wenn die Zentrale offen ist. Was sich erledigt hat, verschwindet von selbst.</p></div>
      <button class="btn gold-b" onclick="ZP.kiJetzt(this)">${ic('spark',15)} Jetzt analysieren</button></div>
    <div class="tabs">${F.map(f=>`<button class="${aiFilter===f?'on':''}" onclick="aiFilter='${f}';render()">${lbl(f)} ${f!=='alle'?`<span class="muted">${(D.ai||[]).filter(a=>a.st===f).length}</span>`:''}</button>`).join('')}</div>
    <div class="grid">${list.length?list.map(a=>{ const ziel=KI_ZIEL[a.regel]; return `<div class="card"><div class="row between"><div class="row"><span class="pill p-gold">${esc(a.area)}</span><span class="muted" style="font-size:12px">${esc(a.t)}</span></div>${pill(a.st)}</div>
      <h3 style="font-size:16px;margin:10px 0 4px">${esc(a.title)}</h3><p>${esc(a.text)}</p>${a.regel==='partner_auszahlung'&&['neu','später'].includes(a.st)?PV.liste():''}
      <div class="grid g2" style="margin-top:12px;gap:10px"><div style="background:var(--bg2);border-radius:10px;padding:10px 12px"><div class="muted" style="font-size:11px">WARUM</div>${esc(a.why)}</div><div style="background:var(--bg2);border-radius:10px;padding:10px 12px"><div class="muted" style="font-size:11px">ERWARTETE WIRKUNG</div><span class="up">${esc(a.impact)}</span></div></div>
      <div class="row" style="margin-top:14px;flex-wrap:wrap">${ziel?`<a class="btn sm" href="#${ziel}">Zum Bereich →</a>`:''}${a.st==='neu'||a.st==='später'?`<button class="btn gold-b sm" onclick="aiSet(${a.id},'übernommen')">${ic('check',14)} Erledigt</button><button class="btn sm" onclick="aiSet(${a.id},'später')">Später</button><button class="btn sm red" onclick="aiSet(${a.id},'abgelehnt')">${ic('x',14)} Ignorieren</button>`:`<button class="btn sm" onclick="aiSet(${a.id},'neu')">Zurück in „Neu“</button>`}</div>
    </div>`; }).join(''):`<div class="card empty">${ZP.kiErr&&!(D.ai||[]).length?'Die automatische Analyse ist noch nicht eingerichtet. Führe einmal <b>closinghub-zentrale-plus.sql</b> in Supabase aus.':aiFilter==='neu'?'Gerade gibt es nichts zu tun. 👌 Sobald etwas Wichtiges passiert, erscheint es hier.':'Keine Mitteilungen in diesem Bereich.'}</div>`}</div>`;
  };

  /* ---------- Provision der Kooperationspartner (Runde 66) ---------- */
  const PV = window.PV = { d:undefined, err:0 };
  const pvMon = d => new Date(d+'T12:00:00').toLocaleDateString('de-DE',{month:'long',year:'numeric'});
  const PV_FEHLT = { inhaber:'Kontoinhaber', iban:'IBAN', anschrift:'Anschrift', steuer:'Steuernummer', ust:'Angabe zur Umsatzsteuer', w8:'US-Formular W-8BEN' };
  const PV_UST = { regel:'umsatzsteuerpflichtig', klein:'Kleinunternehmer', andere:'nicht in Deutschland steuerpflichtig' };
  const ibanOk = v => { const s=String(v||'').replace(/\s/g,'').toUpperCase(); if(!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false; let r=0; for(const c of (s.slice(4)+s.slice(0,4)).replace(/[A-Z]/g,x=>x.charCodeAt(0)-55)) r=(r*10+ +c)%97; return r===1; };
  const feld = (l,v) => `<div style="min-width:0"><div class="muted" style="font-size:11.5px">${l}</div><div class="row" style="gap:6px;flex-wrap:nowrap"><b style="font-size:13.5px;overflow-wrap:anywhere">${v?esc(v):'<span style="color:#B42318">fehlt</span>'}</b>${v?`<button class="btn sm" style="padding:2px 8px;font-size:11.5px" data-c="${esc(v)}" onclick="PV.copy(this)">Kopieren</button>`:''}</div></div>`;
  PV.copy = async b => { try{ await navigator.clipboard.writeText(b.dataset.c); toast('Kopiert'); }catch(e){ prompt('Zum Kopieren:',b.dataset.c); } };
  PV.liste = function(){
    const o=(PV.d&&PV.d.offen)||[]; if(!o.length) return '';
    return `<div style="margin-top:12px">${o.map(a=>{ const f=(a.fehlt||[]).map(k=>PV_FEHLT[k]||k), falsch=a.iban&&!ibanOk(a.iban);
      return `<div style="border:1px solid var(--line);border-radius:12px;padding:14px;margin-top:10px"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><b style="font-size:15px">${esc(a.name||'Partner')}</b><div class="muted" style="font-size:12.5px">Abrechnung ${pvMon(a.monat)}, überweisen bis ${deDate(a.frist)}</div></div><b style="font-size:21px">${eur(a.betrag)}</b></div>
        <div class="grid g3" style="gap:12px;margin-top:12px">${feld('Kontoinhaber',a.inhaber||a.firma)}${feld('IBAN',a.iban)}${feld('Verwendungszweck','Gutschrift '+a.nr)}</div>
        ${falsch?`<p style="font-size:12.5px;margin:10px 0 0;color:#B42318"><b>Die IBAN hat einen Tippfehler.</b> Lass sie vor der Überweisung im Partnerportal korrigieren.</p>`:''}
        ${f.length?`<p style="font-size:12.5px;margin:10px 0 0;color:#8A5A00">Noch nicht vollständig: ${esc(f.join(', '))}. Bis die Angaben da sind, darfst du die Auszahlung zurückhalten (§ 5 Nr. 10).</p>`:''}
        <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn sm gold-b" ${a.iban&&!falsch?'':'disabled style="opacity:.45;cursor:not-allowed" title="Erst mit gültiger IBAN möglich"'} onclick="PV.paid(${a.id},this)">${ic('check',14)} Überwiesen</button><button class="btn sm" onclick="PV.gut(${a.id})">Gutschrift ansehen</button></div></div>`; }).join('')}</div>`;
  };
  PV.karte = function(){
    if(!PV.d) return PV.err?`<div class="card"><div class="demo">Die Provisionsabrechnung erscheint hier, sobald „salesplace-runde66-partner-provision.sql“ in Supabase ausgeführt ist.</div></div>`:'';
    const o=PV.d.offen||[], P=Object.values(PV.d.partner||{}), n1=P.reduce((s,x)=>s+ +x.vorschau[0].sicher+ +x.vorschau[0].erwartet,0), mo=P[0]&&P[0].vorschau[0].monat;
    return `<div class="card" ${o.length?'style="border-color:var(--gold)"':''}><div class="row between" style="flex-wrap:wrap;gap:8px"><h3 style="margin:0">Auszahlungen ${pvMon(PV.d.monat)}</h3>${o.length?`<span class="pill p-warn">${o.length} offen, zusammen ${eur(o.reduce((s,a)=>s+ +a.betrag,0))}</span>`:'<span class="pill p-ok">nichts offen</span>'}</div>
      <p class="muted" style="font-size:12.5px;margin-top:4px">Am 1. jedes Monats steht hier, wer wie viel bekommt. Abgerechnet werden die Zahlungen vom 15. des vorletzten bis zum 14. des letzten Monats, damit die Widerrufsfrist vorbei ist. Überweise bis zum 10.${mo?` Zum 1. ${pvMon(mo)} kommen voraussichtlich ${eur(n1)} zusammen.`:''}</p>${PV.liste()}</div>`;
  };
  PV.partner = function(p){
    const x=PV.d&&PV.d.partner&&PV.d.partner[p.id]; if(!x) return '';
    const aus=x.abrechnungen.filter(a=>a.status==='ausgezahlt'), off=x.abrechnungen.filter(a=>a.status==='offen'), zeile='border-top:1px solid var(--line);padding:7px 0;font-size:13px;gap:8px;flex-wrap:wrap', minus=x.vorschau[0].sicher<0;
    return `<div style="margin-top:14px;border-top:1px solid var(--line,#D5DAD3);padding-top:12px"><b>Provision</b>
      <div class="grid g2" style="gap:16px;margin-top:6px"><div><div class="muted" style="font-size:12.5px;margin-bottom:4px">Voraussichtliche Auszahlung</div>
        ${x.vorschau.map(v=>`<div class="row between" style="${zeile}"><span>${pvMon(v.monat)}</span><b>${eur(Math.max(0,+v.sicher+ +v.erwartet))}</b></div>`).join('')}
        ${minus?`<p class="muted" style="font-size:12px;margin-top:4px">Durch Erstattungen ist das Konto im Minus. Der Betrag wird mit den nächsten Auszahlungen verrechnet.</p>`:''}</div>
      <div><div class="muted" style="font-size:12.5px;margin-bottom:4px">Ausgezahlt, insgesamt ${eur(x.ausgezahlt)}</div>
        ${off.map(a=>`<div class="row between" style="${zeile}"><span>${pvMon(a.monat)} <span class="pill p-warn">offen</span></span><b>${eur(a.betrag)}</b></div>`).join('')}
        ${aus.map(a=>`<div class="row between" style="${zeile}"><span>${pvMon(a.monat)} <span class="muted">überwiesen am ${deDate(a.ausgezahlt_am)}</span></span><span class="row" style="gap:6px"><b>${eur(a.betrag)}</b><button class="btn sm" onclick="PV.gut(${a.id})">Gutschrift</button><button class="btn sm" onclick="PV.zurueck(${a.id},this)">Rückgängig</button></span></div>`).join('')||(off.length?'':'<p class="muted" style="font-size:13px;margin:6px 0 0">Noch keine Auszahlung.</p>')}</div></div>
      <label class="muted" style="font-size:13px;display:block;margin-top:10px"><input type="checkbox" ${x.w8?'checked':''} onchange="PV.w8('${esc(p.id)}',this)"> US-Formular W-8BEN liegt mir vor</label>
      ${p._st==='beendet'?`<label class="muted" style="font-size:13px;display:block;margin-top:6px"><input type="checkbox" ${x.nachlauf?'checked':''} onchange="PV.nachlauf('${esc(p.id)}',this)"> Provision läuft nach dem Vertragsende weiter (§ 10 Nr. 5). Nur ausschalten, wenn du aus wichtigem Grund fristlos gekündigt hast.</label>`:''}</div>`;
  };
  const pvNeu = async () => { const r=await RPC('partner_auszahlungen_admin'); if(r&&r.ok) PV.d=r; if(route()==='partner'&&typeof ptKeep==='function') ptKeep(); render(); };
  const pvTun = async (el,fn,body,ok) => { el.disabled=true; try{ const r=await RPC(fn,body); if(!r||!r.ok) throw new Error(r&&r.grund==='iban'?'Es fehlt noch die IBAN':'Das hat nicht geklappt'); await pvNeu(); toast(ok); return true; }catch(e){ el.disabled=false; if(el.type==='checkbox') el.checked=!el.checked; toast(e.message||'Das hat nicht geklappt'); return false; } };
  PV.paid = async (id,b) => { const a=((PV.d&&PV.d.offen)||[]).find(x=>x.id===id); if(!a||!confirm(`Hast du ${eur(a.betrag)} an ${a.name||'den Partner'} überwiesen? Der Partner sieht die Zahlung danach als ausgezahlt.`)) return;
    if(await pvTun(b,'partner_ueberwiesen',{p_id:id},'Als überwiesen vermerkt')&&!((PV.d&&PV.d.offen)||[]).length) RPC('ki_analyse').then(()=>poll(true)).catch(()=>{}); };
  PV.zurueck = (id,b) => { if(confirm('Diese Auszahlung wieder auf „offen“ setzen? Das ist nur für versehentliche Klicks gedacht.')) pvTun(b,'partner_ueberwiesen',{p_id:id,p_zurueck:true},'Wieder offen'); };
  PV.w8 = (id,c) => pvTun(c,'partner_w8',{p_partner:+id,p_da:c.checked},'Gespeichert');
  PV.nachlauf = (id,c) => pvTun(c,'partner_nachlauf',{p_partner:+id,p_an:c.checked},'Gespeichert');
  PV.gut = async id => { const w=window.open('','_blank'); if(!w) return toast('Bitte Pop-ups für die Zentrale erlauben'); try{ const g=await RPC('partner_gutschrift',{p_id:id}); if(!g||!g.ok) throw 0; w.document.write(PV.gutHtml(g)); w.document.close(); }catch(e){ w.close(); toast('Die Gutschrift konnte nicht geladen werden'); } };
  PV.gutHtml = g => { const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])), T=d=>d?String(d).slice(0,10).split('-').reverse().join('.'):'', M=n=>(+n).toLocaleString('de-DE',{style:'currency',currency:'EUR'}), e=g.empfaenger||{}, von=new Date(+String(g.monat).slice(0,4),+String(g.monat).slice(5,7)-3,15,12), bis=new Date(+String(g.monat).slice(0,4),+String(g.monat).slice(5,7)-2,14,12), D2=d=>[d.getDate(),d.getMonth()+1].map(x=>String(x).padStart(2,'0')).join('.')+'.'+d.getFullYear(), ab=[von.getFullYear(),String(von.getMonth()+1).padStart(2,'0'),'15'].join('-'), alt=(g.posten||[]).some(p=>p.tag<ab);
    return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gutschrift ${E(g.nr)}</title><style>body{font:14px/1.5 Archivo,system-ui,sans-serif;color:#0E1A2B;max-width:760px;margin:0 auto;padding:32px 20px}h1{font-size:26px;margin:34px 0 4px}.k{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}p{margin:0 0 10px}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{text-align:left;padding:7px 6px;border-bottom:1px solid #D5DAD3;font-variant-numeric:tabular-nums}th{color:#6B7584;font-size:12px}.r{text-align:right}tfoot td{font-weight:700;font-size:16px;border-bottom:0}.m{color:#6B7584;font-size:12.5px}button{font:inherit;font-weight:700;padding:9px 16px;border:0;border-radius:8px;background:#087A4B;color:#fff;cursor:pointer}@media print{button{display:none}body{padding:0}}</style></head><body>
<button onclick="print()">Als PDF sichern oder drucken</button>
<div class="k" style="margin-top:28px"><div><b>${E(e.firma||e.inhaber||'')}</b>${e.firma&&e.inhaber?'<br>'+E(e.inhaber):''}<br>${E(e.strasse||'')}<br>${E([e.plz,e.ort].filter(Boolean).join(' '))}<br>${E(e.land||'')}${e.steuer?'<br><span class="m">Steuernummer / USt-IdNr.: '+E(e.steuer)+'</span>':''}</div>
<div><b>New Wave Social LLC</b><br>handelnd unter „Salesplace“<br>30 N Gould St Ste N<br>Sheridan, WY 82801, USA<br>info@salesplace.de</div></div>
<h1>Gutschrift</h1><p class="m">Nummer ${E(g.nr)}, ausgestellt am ${T(g.datum)}</p>
<p><b>Abrechnungszeitraum: ${D2(von)} bis ${D2(bis)}</b></p><p>Provision nach § 5 des Kooperationsvertrags für alle Mitgliedsbeiträge aus diesem Zeitraum.${alt?' Enthalten sind auch Beträge oder Korrekturen aus früheren Zeiträumen.':''} Diese Gutschrift ersetzt eine Rechnung des Partners.</p>
<table><thead><tr><th>Bezahlt am</th><th>Mitgliedschaft</th><th class="r">Netto</th><th class="r">Satz</th><th class="r">Provision</th></tr></thead><tbody>${(g.posten||[]).map(p=>`<tr><td>${T(p.tag)}</td><td>${p.plan==='premium'?'Premium':'Plus'} ${p.zahlweise==='jaehrlich'?'jährlich':'monatlich'}${p.korrektur?' (Korrektur nach Erstattung)':''}</td><td class="r">${M(p.netto)}</td><td class="r">${+p.satz} %</td><td class="r">${M(p.betrag)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="4">Auszahlungsbetrag</td><td class="r">${M(g.betrag)}</td></tr></tfoot></table>
<p>Es ist keine Umsatzsteuer ausgewiesen.${e.ust==='klein'?' Der Partner nutzt die Kleinunternehmerregelung.':''}</p>
<p>${g.status==='ausgezahlt'?'Überwiesen am '+T(g.ausgezahlt_am):'Die Überweisung erfolgt bis zum 10.'+String(g.monat).slice(5,7)+'.'+String(g.monat).slice(0,4)}${e.iban?' auf das Konto '+E(e.iban):''}.</p>
<p class="m">Einwände gegen diese Abrechnung sind innerhalb von 8 Wochen nach Zugang in Textform möglich.</p><\/body><\/html>`; };

  /* ---------- Affiliate-Programm ---------- */
  const AF = window.AF = { d:undefined, sel:null, edit:null, err:0, pre:null };
  function afNeu(){ const seen=LS.get('zp_aff_seen', Date.now()-864e5); return ((AF.d&&AF.d.anmeldungen)||[]).filter(a=>new Date(a.created_at).getTime()>seen).length; }
  async function afLoad(){ try{ const r=await RPC('affiliate_admin'); if(r&&r.ok){ AF.d=r; AF.err=0; } else { AF.d={}; AF.err=1; } }catch(e){ AF.d={}; AF.err=1; } if(route()==='affiliate') render(); else drawNav(); }
  const SITE='https://www.salesplace.de/?ref=';
  const slug = s => String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'').slice(0,20);
  const num = v => (+v||0).toLocaleString('de-DE');
  const abo = a => ({plus:'Plus',premium:'Premium',dayone:'Day One',basic:'Basic'}[a]||a||'–');
  ZP.afCopy = c => { navigator.clipboard.writeText(SITE+c).then(()=>toast('Link kopiert')); };
  ZP.afSel = id => { AF.sel = AF.sel===id?null:id; AF.edit=null; render(); };
  ZP.afEdit = id => { AF.edit=id||0; AF.pre=null; render(); setTimeout(()=>{ const e=$('af-name'); if(e) e.focus(); },30); };
  ZP.afFromCode = c => { AF.edit=0; AF.pre={code:c}; render(); setTimeout(()=>{ const e=$('af-name'); if(e) e.focus(); },30); };
  ZP.afSlug = () => { const c=$('af-code'); if(c && !c.dataset.manual) c.value=slug($('af-name').value); };
  ZP.afSave = async b => {
    const v=k=>{ const e=$('af-'+k); return e?e.value.trim():''; };
    const p={ name:v('name'), code:v('code').toLowerCase(), email:v('email'), instagram:v('instagram').replace(/^@/,''), kanal:v('kanal'), provision_jahr1:v('p1'), provision_danach:v('p2'), status:v('status'), notiz:v('notiz') };
    if(p.name.length<2) return toast('Bitte einen Namen eintragen');
    if(!/^[a-z0-9_-]{2,24}$/.test(p.code)) return toast('Code: 2–24 Zeichen, nur a–z, 0–9, - und _');
    b.disabled=true;
    try{ const r=await RPC('affiliate_speichern',{p_id:AF.edit||null,p});
      if(!r||!r.ok){ toast(r&&r.grund==='vergeben'?'Dieser Code ist schon vergeben':r&&r.grund==='code'?'Code ungültig':'Speichern hat nicht geklappt'); b.disabled=false; return; }
      toast(AF.edit?'Gespeichert':'Affiliate angelegt – Link ist sofort aktiv'); AF.sel=r.id; AF.edit=null; AF.pre=null; ZP.typed=0; await afLoad(); }
    catch(e){ b.disabled=false; toast('Speichern hat nicht geklappt'); }
  };
  ZP.afPay = async (b,aid) => {
    const m=$('ap-monat').value, betrag=parseFloat(String($('ap-betrag').value).replace(',','.')), st=$('ap-status').value, n=$('ap-notiz').value;
    if(!m||!(betrag>=0)) return toast('Monat und Betrag eintragen');
    b.disabled=true;
    try{ const r=await RPC('affiliate_auszahlung_speichern',{p_id:null,p_affiliate:aid,p_monat:m+'-01',p_betrag:betrag,p_status:st,p_notiz:n}); if(!r||!r.ok) throw 0; toast('Auszahlung eingetragen'); ZP.typed=0; await afLoad(); }
    catch(e){ b.disabled=false; toast('Hat nicht geklappt'); }
  };
  ZP.afPaid = async (id,b) => { b.disabled=true; const z=((AF.d&&AF.d.auszahlungen)||[]).find(x=>x.id===id); if(!z) return;
    try{ const r=await RPC('affiliate_auszahlung_speichern',{p_id:id,p_affiliate:z.affiliate_id,p_monat:z.monat,p_betrag:+z.betrag,p_status:'ausgezahlt',p_notiz:z.notiz||''}); if(!r||!r.ok) throw 0; toast('Als ausgezahlt markiert'); await afLoad(); }catch(e){ b.disabled=false; toast('Hat nicht geklappt'); } };

  function afForm(a){
    a = a || AF.pre || {};
    const f=(k,l,val,ph,extra='')=>`<label class="f">${l}<input class="in" id="af-${k}" value="${esc(val??'')}" placeholder="${esc(ph||'')}" ${extra}></label>`;
    return `<div class="card"><h3 style="margin:0 0 10px">${AF.edit?'Affiliate bearbeiten':'Neuer Affiliate'}</h3>
      <div class="grid g2" style="gap:10px">
        ${f('name','Name *',a.name,'z. B. Max Mustermann','oninput="ZP.afSlug()"')}
        ${f('code','Code für den Link *',a.code||'','z. B. maxsales','oninput="this.dataset.manual=1;this.value=this.value.toLowerCase()" '+(a.code?'data-manual="1"':''))}
        ${f('email','E-Mail',a.email,'')}
        ${f('instagram','Instagram',a.instagram?'@'+a.instagram:'','@name')}
        ${f('kanal','Kanal / Reichweite',a.kanal,'z. B. Instagram, 25k Follower')}
        <label class="f">Status<select class="in" id="af-status">${['aktiv','pausiert','beendet'].map(s=>`<option value="${s}" ${(a.status||'aktiv')===s?'selected':''}>${s[0].toUpperCase()+s.slice(1)}</option>`).join('')}</select></label>
        ${f('p1','Provision 1. Jahr (%)',a.provision_jahr1??25,'','type="number" min="0" max="100" step="0.5"')}
        ${f('p2','Provision danach (%)',a.provision_danach??10,'','type="number" min="0" max="100" step="0.5"')}
      </div>
      <label class="f" style="margin-top:10px">Notiz (intern)<textarea class="in" id="af-notiz" rows="2">${esc(a.notiz||'')}</textarea></label>
      <p class="muted" style="font-size:12px;margin:8px 0 0">Link: <b>${SITE}${esc(a.code||'code')}</b> · Wer sich darüber auf der Warteliste einträgt, wird automatisch diesem Affiliate zugeordnet.</p>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">${AF.edit!==null?'<button class="btn" onclick="AF.edit=null;AF.pre=null;ZP.typed=0;render()">Abbrechen</button>':''}<button class="btn gold-b" onclick="ZP.afSave(this)">${AF.edit?'Speichern':'Affiliate anlegen'}</button></div></div>`;
  }
  function afDetail(a){
    const anm=((AF.d.anmeldungen)||[]).filter(x=>x.affiliate_id===a.id), pays=((AF.d.auszahlungen)||[]).filter(x=>x.affiliate_id===a.id);
    const monat=new Date().toISOString().slice(0,7);
    return `<div class="card" style="margin-top:16px;border-color:var(--gold)"><div class="row between" style="flex-wrap:wrap;gap:10px"><div><h3 style="margin:0">${esc(a.name)} <span class="pill ${a.status==='aktiv'?'p-ok':a.status==='pausiert'?'p-warn':'p-bad'}" style="margin-left:6px">${esc(a.status)}</span></h3>
        <p class="muted" style="font-size:12.5px;margin:4px 0 0">${[a.email,a.instagram?'@'+a.instagram:'',a.kanal].filter(Boolean).map(esc).join(' · ')||'Keine Kontaktdaten'}</p></div>
      <div class="row" style="gap:6px"><button class="btn sm" onclick="ZP.afCopy('${esc(a.code)}')">${ic('link',13)} Link kopieren</button><button class="btn sm" onclick="ZP.afEdit(${a.id})">${ic('pen',13)} Bearbeiten</button><button class="btn sm" onclick="ZP.afSel(${a.id})">Schließen</button></div></div>
      <p style="margin:10px 0 0;font-size:13px"><code>${SITE}${esc(a.code)}</code></p>
      ${a.notiz?`<p class="muted" style="font-size:12.5px;margin-top:6px;white-space:pre-wrap">${esc(a.notiz)}</p>`:''}
      <div class="grid g3" style="gap:10px;margin-top:12px">
        <div style="background:var(--bg2);border-radius:10px;padding:10px 12px"><div class="muted" style="font-size:11px">ANMELDUNGEN</div><b style="font-size:20px">${num(a.anmeldungen)}</b> <span class="muted" style="font-size:12px">· ${num(a.anmeldungen_7)} in 7 Tagen</span></div>
        <div style="background:var(--bg2);border-radius:10px;padding:10px 12px"><div class="muted" style="font-size:11px">MITGLIEDER / ZAHLEND</div><b style="font-size:20px">${num(a.mitglieder)} / ${num(a.zahlend)}</b> <span class="muted" style="font-size:12px">· ${num(a.dayone)} Day One</span></div>
        <div style="background:var(--bg2);border-radius:10px;padding:10px 12px"><div class="muted" style="font-size:11px">PROVISION / MONAT (GESCHÄTZT)</div><b style="font-size:20px">${eur(a.provision_monat)}</b> <span class="muted" style="font-size:12px">· ${num(a.provision_jahr1)} % / ${num(a.provision_danach)} %</span></div></div>
      <div class="grid g2" style="gap:16px;margin-top:16px">
        <div><h4 style="margin:0 0 6px">Anmeldungen über den Link</h4>${anm.length?`<div style="max-height:300px;overflow:auto"><table class="zp-tbl"><thead><tr><th>Name</th><th>Eingetragen</th><th>Status</th></tr></thead><tbody>${anm.map(x=>`<tr><td><b>${esc(x.name)}</b><div class="muted" style="font-size:11.5px">${esc(x.email)}</div></td><td>${new Date(x.created_at).toLocaleDateString('de-DE')}</td><td>${x.mitglied_abo?`<span class="pill ${['plus','premium'].includes(x.mitglied_abo)?'p-ok':''}">${abo(x.mitglied_abo)}</span>`:'<span class="muted">Warteliste</span>'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted" style="font-size:13px">Noch keine Anmeldungen über diesen Link.</p>'}</div>
        <div><h4 style="margin:0 0 6px">Auszahlungen</h4>
          ${pays.length?pays.map(z=>`<div class="item" style="align-items:center"><div style="flex:1"><b>${new Date(z.monat).toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</b> · ${eur(z.betrag)}${z.notiz?`<div class="muted" style="font-size:12px">${esc(z.notiz)}</div>`:''}</div>${z.status==='ausgezahlt'?'<span class="pill p-ok">ausgezahlt</span>':`<span class="pill p-warn">offen</span><button class="btn sm" style="margin-left:6px" onclick="ZP.afPaid(${z.id},this)">✓ Ausgezahlt</button>`}</div>`).join(''):'<p class="muted" style="font-size:13px">Noch keine Auszahlungen.</p>'}
          <div class="row" style="gap:8px;margin-top:10px;align-items:flex-end;flex-wrap:wrap">
            <label class="f" style="flex:1;min-width:120px">Monat<input class="in" type="month" id="ap-monat" value="${monat}"></label>
            <label class="f" style="flex:1;min-width:90px">Betrag (€)<input class="in" id="ap-betrag" value="${(+a.provision_monat||0).toFixed(2).replace('.',',')}"></label>
            <label class="f" style="flex:1;min-width:110px">Status<select class="in" id="ap-status"><option value="offen">Offen</option><option value="ausgezahlt">Ausgezahlt</option></select></label>
            <label class="f" style="flex:2;min-width:140px">Notiz<input class="in" id="ap-notiz" placeholder="optional"></label>
            <button class="btn gold-b" onclick="ZP.afPay(this,${a.id})">Eintragen</button></div>
          <p class="muted" style="font-size:11.5px;margin-top:6px">Vorschlag = geschätzte Provision dieses Monats.</p></div></div></div>`;
  }
  PAGES.affiliate = function(){
    if(AF.d===undefined){ AF.d=null; afLoad(); }
    const head=`<div class="row between" style="align-items:flex-start;gap:12px;flex-wrap:wrap"><div><h1 class="h1">Affiliate-Programm</h1><p class="sub" style="max-width:760px">Jeder Affiliate bekommt einen eigenen Link (<b>salesplace.de/?ref=CODE</b>). Wer sich darüber auf der Warteliste einträgt, wird automatisch zugeordnet. Provision: 25 % im ersten Jahr, danach dauerhaft 10 % (pro Affiliate änderbar).</p></div>
      <button class="btn gold-b" onclick="ZP.afEdit(0)">+ Affiliate anlegen</button></div>`;
    if(AF.d===null) return head+'<p class="muted">Lade …</p>';
    if(AF.err && !(AF.d.affiliates)) return head+'<div class="card empty">Fehlt noch: Führe einmal <b>closinghub-zentrale-plus.sql</b> in Supabase aus. Danach erscheint hier die Übersicht.</div>';
    const L=AF.d.affiliates||[], akt=L.filter(a=>a.status==='aktiv'), sum=k=>L.reduce((s,a)=>s+(+a[k]||0),0), pr=AF.d.preise||{}, seen=LS.get('zp_aff_seen',Date.now()-864e5);
    const neuVon=id=>((AF.d.anmeldungen)||[]).filter(x=>x.affiliate_id===id&&new Date(x.created_at).getTime()>seen).length;
    const kpi=(l,v,s)=>`<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div>${s?`<div class="muted" style="font-size:12px;margin-top:2px">${s}</div>`:''}</div>`;
    const sel=L.find(a=>a.id===AF.sel), ed=AF.edit?L.find(a=>a.id===AF.edit):null, free=AF.d.freie_codes||[];
    return head+`<div class="zp-kpis">
        ${kpi('Aktive Affiliates',num(akt.length),L.length-akt.length?`${L.length-akt.length} pausiert/beendet`:'')}
        ${kpi('Anmeldungen',num(sum('anmeldungen')),`${num(sum('anmeldungen_7'))} in den letzten 7 Tagen`)}
        ${kpi('Mitglieder / zahlend',num(sum('mitglieder'))+' / '+num(sum('zahlend')),`${num(sum('dayone'))} Day One · ${num(sum('basic'))} Basic`)}
        ${kpi('Provision / Monat',eur(sum('provision_monat')),'geschätzt aus aktuellen Plänen')}
        ${kpi('Offene Auszahlungen',eur(sum('offen')),`${eur(sum('ausgezahlt'))} schon ausgezahlt`)}</div>
      <div class="grid" style="grid-template-columns:${AF.edit!==null?'minmax(0,1.6fr) minmax(0,1fr)':'1fr'};gap:16px;align-items:start">
        <div class="card" style="padding:0;overflow:hidden">${L.length?`<div style="overflow:auto"><table class="zp-tbl"><thead><tr><th style="padding-left:16px">Affiliate</th><th>Link</th><th>Anmeldungen</th><th>Mitglieder</th><th>Zahlend</th><th>Provision/Monat</th><th>Status</th></tr></thead><tbody>
          ${L.map(a=>{ const n=neuVon(a.id); return `<tr class="k ${AF.sel===a.id?'on':''}" onclick="ZP.afSel(${a.id})"><td style="padding-left:16px"><b>${esc(a.name)}</b>${n?`<span class="zp-new">+${n} neu</span>`:''}<div class="muted" style="font-size:11.5px">${esc(a.instagram?'@'+a.instagram:a.kanal||a.email||'')}</div></td>
            <td><button class="btn sm" onclick="event.stopPropagation();ZP.afCopy('${esc(a.code)}')" title="${SITE}${esc(a.code)}">?ref=${esc(a.code)}</button></td>
            <td><b>${num(a.anmeldungen)}</b>${a.anmeldungen_24?`<span class="muted" style="font-size:11.5px"> · +${num(a.anmeldungen_24)} heute</span>`:''}</td><td>${num(a.mitglieder)}</td><td>${num(a.zahlend)}</td><td><b>${eur(a.provision_monat)}</b></td>
            <td><span class="pill ${a.status==='aktiv'?'p-ok':a.status==='pausiert'?'p-warn':'p-bad'}">${esc(a.status)}</span></td></tr>`; }).join('')}</tbody></table></div>`
          :'<div class="empty" style="padding:28px">Noch keine Affiliates. Leg den ersten mit „+ Affiliate anlegen“ an. Sein Link ist sofort aktiv.</div>'}</div>
        ${AF.edit!==null?afForm(ed):''}
      </div>
      ${sel?afDetail(sel):''}
      ${free.length?`<div class="card" style="margin-top:16px"><h3 style="margin:0 0 6px">Links ohne Affiliate</h3><p class="muted" style="font-size:12.5px;margin:0 0 10px">Über diese ?ref-Codes haben sich Leute eingetragen, es gibt aber noch keinen Affiliate dazu. Lege ihn an, dann werden die Anmeldungen automatisch nachgetragen.</p>
        ${free.map(c=>`<div class="item" style="align-items:center"><div style="flex:1"><b>?ref=${esc(c.code)}</b> <span class="muted" style="font-size:12.5px">· ${num(c.anzahl)} Anmeldung${+c.anzahl===1?'':'en'}</span></div><button class="btn sm" onclick="ZP.afFromCode('${esc(c.code)}')">Als Affiliate anlegen</button></div>`).join('')}</div>`:''}
      <p class="muted" style="font-size:12px;margin-top:14px">Provision geschätzt mit dem gespeicherten Preis jedes Mitglieds ohne 19 % Umsatzsteuer, bis die Zahlungen über den Zahlungsanbieter laufen. Wer neu abschließt, zahlt gerade ${eur(pr.plus||0)} für Plus oder ${eur(pr.premium||0)} für Premium. Day-One-Mitglieder zählen erst, wenn sie bezahlen.</p>`;
  };

  /* ---------- Live-Calls (Runde 22) ----------
     Partner-Vorträge (ab Plus, Fragen nur Premium) und Motivations-Call (ab Plus, ohne Chat).
     In der App erscheint 15 Minuten vor Start ein fester Balken oben, bis der Call vorbei ist. */
  const LV = window.ZLV = { d:undefined, edit:null, err:0 };
  const lvT = x => new Date(x).getTime();
  const lvDT = x => new Date(x).toLocaleString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const lvHM = x => new Date(x).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  const lvP2 = n => String(n).padStart(2,'0');
  const lvOffen = () => { const d=LV.d; if(!d||!d.fragen) return 0; const t=Date.now(); const lauf=new Set((d.termine||[]).filter(x=>lvT(x.s)-9e5<=t&&lvT(x.e)>t).map(x=>x.event_id+'|'+x.termin)); return d.fragen.filter(f=>f.status==='offen'&&lauf.has(f.event_id+'|'+f.termin)).length+(d.gast||[]).filter(g=>g.status==='neu').length; };
  async function lvLoad(){ try{ const r=await RPC('live_admin'); if(r&&r.ok){ LV.d=r; LV.err=0; } else { LV.d=LV.d||{}; LV.err=1; } }catch(e){ LV.d=LV.d||{}; LV.err=1; } if(route()==='live') render(); else drawNav(); }
  // Formular steht oben auf der Seite: nach dem Klick dorthin springen (vorher blieb man unten in der Tabelle)
  ZP.lvEdit = id => { LV.edit=id; LV.gastId=null; ZP.typed=0; Promise.resolve(render()).then(()=>{ const f=$('lv-titel'), c=f&&f.closest('.card'); if(c){ c.scrollIntoView({block:'start',behavior:'smooth'}); setTimeout(()=>{ try{ f.focus({preventScroll:true}); }catch(e){} },400); } }); };
  // Fragen im Live-Chat: beantwortet / ausblenden / wieder zeigen
  ZP.lvQ = async (id,st) => { const f=((LV.d&&LV.d.fragen)||[]).find(x=>x.id===id), alt=f&&f.status; if(f) f.status=st; render();
    try{ const r=await RPC('live_frage_status',{p_id:+id,p_status:st}); if(!r||!r.ok) throw new Error(r&&r.grund==='recht'?'keine Berechtigung (als Admin angemeldet?)':'nicht gespeichert'); toast(st==='versteckt'?'Ausgeblendet – nur du und der Sprecher sehen die Nachricht noch':st==='offen'?'Wieder sichtbar':'Als beantwortet markiert'); }
    catch(e){ if(f) f.status=alt; render(); toast('⚠️ Das hat nicht geklappt: '+((e&&e.message)||'Verbindung')); } lvLoad(); };
  function gastCard(){
    const G=(LV.d&&LV.d.gast)||[], neu=G.filter(g=>g.status==='neu'), an=G.filter(g=>g.status==='angenommen'&&(!g.event_id||g.termin)), ab=G.filter(g=>g.status==='abgelehnt').slice(0,6);
    const rk=r=>['Starter','Rising','Performer','Dealmaker','Rainmaker'][(+r||1)-1]||'';
    const tel=t=>t?`<a href="tel:${esc(String(t).replace(/[^0-9+]/g,''))}" class="gold" style="font-weight:600">${esc(t)}</a>`:'<span class="muted">keine Telefonnummer</span>';
    const wann=t=>new Date(t).toLocaleString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' Uhr';
    const wer=g=>`${esc(g.name)}${rk(g.rang)?' · '+rk(g.rang):''} · ${esc((g.abo||'').replace('dayone','Day One').replace(/^./,c=>c.toUpperCase()))}`;
    return `<div class="card" style="margin-top:16px"><h3 style="margin:0 0 4px">Gastbeitrag-Bewerbungen${neu.length?` <span class="zp-new">${neu.length} neu</span>`:''}</h3>
      <p class="muted" style="font-size:12.5px;margin:0 0 10px">Member bewerben sich in der App (Partner &amp; Live → Live-Calls). Nach „Annehmen“ rufst du an, stimmst den Termin ab und legst ihn mit „Termin anlegen“ an. Das Mitglied sieht den Termin dann in der App.</p>
      ${neu.length?neu.map(g=>`<div class="item" style="align-items:flex-start;gap:12px;padding:12px 0">
        <div style="flex:1;min-width:0"><b style="font-size:15px">${esc(g.thema)}</b>
          <div class="muted" style="font-size:12px;margin:2px 0 6px">${wer(g)} · ${esc(g.email||'')} · ${new Date(g.at).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}</div>
          <div style="font-size:13px;margin-bottom:6px">📞 ${tel(g.telefon)}</div>
          <div style="font-size:13.5px;white-space:pre-wrap">${esc(g.text)}</div>
          <div style="font-size:12.5px;margin-top:6px"><b>Erfahrung:</b> ${esc(g.erfahrung)}</div>
          ${g.wunsch?`<div style="font-size:12.5px;margin-top:2px"><b>Wunschtermin:</b> ${esc(g.wunsch)}</div>`:''}</div>
        <div class="row" style="gap:6px;flex:none"><button class="btn sm gold-b" onclick="ZP.gastOk(${g.id},this)">Annehmen</button><button class="btn sm" onclick="ZP.gastNein(${g.id},this)">Ablehnen</button></div></div>`).join('')
        :'<div class="empty" style="padding:14px">Keine offenen Bewerbungen.</div>'}
      ${an.length?`<h4 style="margin:16px 0 4px;font-size:13px">Angenommen</h4>${an.map(g=>`<div class="item" style="gap:12px;padding:10px 0;align-items:center">
        <div style="flex:1;min-width:0"><b>${esc(g.thema)}</b><div class="muted" style="font-size:12px;margin-top:2px">${wer(g)} · 📞 ${tel(g.telefon)} · ${esc(g.email||'')}</div></div>
        ${g.termin?`<span class="pill p-ok" style="flex:none">Termin: ${wann(g.termin)}</span>`
          :`<span class="pill p-warn" style="flex:none">Noch kein Termin</span><button class="btn sm gold-b" style="flex:none" onclick="ZP.gastTermin(${g.id})">Termin anlegen</button>`}</div>`).join('')}`:''}
      ${ab.length?`<div class="muted" style="font-size:12px;margin-top:10px">Zuletzt abgelehnt: ${ab.map(g=>`${esc(g.thema)} (${esc(g.name)})`).join(' · ')}</div>`:''}</div>`;
  }
  ZP.gastTermin = id => { const g=((LV.d&&LV.d.gast)||[]).find(x=>x.id===id); ZP.lvEdit(0); LV.gastId=id;
    setTimeout(()=>{ const t=$('lv-typ'), ti=$('lv-titel'), sp=$('lv-spr'), w=$('lv-wdh'); if(t) t.value='gast'; if(w) w.value='einmal'; if(ti&&g) ti.value=g.thema; if(sp&&g) sp.value=g.name; ZP.lvUpd(); const f=$('lv-titel'); if(f) f.scrollIntoView({block:'center'}); toast('Datum und Uhrzeit eintragen, dann speichern'); },60); };
  ZP.gastOk = async (id,b) => { b.disabled=true;
    try{ const j=await RPC('gast_entscheiden',{p_id:id,p_status:'angenommen'}); if(!j||!j.ok) throw 0; toast('Angenommen – jetzt anrufen und Termin anlegen'); await lvLoad(); }
    catch(e){ b.disabled=false; toast('Hat nicht geklappt'); } };
  ZP.gastNein = async (id,b) => { if(!confirm('Bewerbung ablehnen? Das Mitglied bekommt eine freundliche Absage als Mitteilung.')) return; b.disabled=true;
    try{ const j=await RPC('gast_entscheiden',{p_id:id,p_status:'abgelehnt'}); if(!j||!j.ok) throw 0; toast('Abgelehnt'); await lvLoad(); }
    catch(e){ b.disabled=false; toast('Hat nicht geklappt'); } };
  const LV_WT=['Mo','Di','Mi','Do','Fr','Sa','So'];
  const LV_NR={'1':'1.','2':'2.','3':'3.','4':'4.','-1':'letzten','0':'gleichen Datum'};
  const lvIso = d => { const x=new Date(d); return x.getFullYear()+'-'+lvP2(x.getMonth()+1)+'-'+lvP2(x.getDate()); };
  // Klartext der Wiederholung, z. B. "Jeden Di · alle 2 Wochen"
  function lvRegel(e){
    const wd0=((new Date(e.start_at).getDay()+6)%7)+1, tage=(e.tage&&e.tage.length?e.tage:[wd0]);
    let t = ({einmal:'Einmalig',taeglich:'Jeden Tag',werktags:'Mo–Fr'})[e.wiederholung];
    if(e.wiederholung==='woechentlich') t=(+e.alle_wochen>1?'Alle '+e.alle_wochen+' Wochen ':'Jeden ')+tage.map(n=>LV_WT[n-1]).join(', ');
    if(e.wiederholung==='monatlich') t= !+e.monat_nr ? 'Monatlich am '+new Date(e.start_at).getDate()+'.' : 'Jeden '+LV_NR[String(e.monat_nr)]+' '+LV_WT[(tage[0]||wd0)-1]+' im Monat';
    if(e.bis) t+=' bis '+new Date(e.bis).toLocaleDateString('de-DE');
    if(e.ausfall&&e.ausfall.length) t+=' · '+e.ausfall.length+' Ausfall'+(e.ausfall.length>1?'tage':'tag');
    return t||e.wiederholung;
  }
  // Gleiche Regeln wie live_termine in der Datenbank, für die Vorschau im Formular
  function lvVorschau(p,n){
    const s0=new Date(p.start_at); if(isNaN(s0)) return [];
    const d0=new Date(s0.getFullYear(),s0.getMonth(),s0.getDate()), bis=p.bis?new Date(p.bis+'T23:59'):null, out=[];
    const wd=d=>((d.getDay()+6)%7)+1, tage=p.tage&&p.tage.length?p.tage.map(Number):[wd(d0)], wk0=new Date(d0); wk0.setDate(d0.getDate()-(wd(d0)-1));
    const today=new Date(); today.setHours(0,0,0,0);
    for(let i=0;i<800&&out.length<n;i++){
      const d=new Date(d0); d.setDate(d0.getDate()+i); if(bis&&d>bis) break;
      const iso=lvIso(d); if((p.ausfall||[]).includes(iso)) continue;
      let ok=false; const w=wd(d);
      if(p.wiederholung==='einmal') ok=i===0;
      else if(p.wiederholung==='taeglich') ok=true;
      else if(p.wiederholung==='werktags') ok=w<6;
      else if(p.wiederholung==='woechentlich') ok=tage.includes(w) && (Math.floor(Math.round((d-wk0)/864e5)/7)%Math.max(1,+p.alle_wochen||1))===0;
      else if(p.wiederholung==='monatlich'){ const nr=+p.monat_nr||0; const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
        if(nr===0) ok=d.getDate()===Math.min(d0.getDate(),last); else if(nr===-1) ok=w===tage[0]&&d.getDate()+7>last; else ok=w===tage[0]&&Math.ceil(d.getDate()/7)===nr; }
      if(ok && d>=today){ const s=new Date(d); s.setHours(s0.getHours(),s0.getMinutes(),0,0); out.push(s); }
      if(p.wiederholung==='einmal') break;
    }
    return out;
  }
  function lvLesen(){
    const g=id=>{ const e=$(id); return e?(e.type==='checkbox'?e.checked:e.value.trim()):''; };
    const d=g('lv-d'), t=g('lv-t'), w=g('lv-wdh');
    return { typ:g('lv-typ'), titel:g('lv-titel'), sprecher:g('lv-spr'), partner_id:g('lv-pid'),
      start_at: d&&t ? new Date(d+'T'+t).toISOString() : null, dauer_min:g('lv-dauer')||60, wiederholung:w, bis:g('lv-bis'),
      yt_url:g('lv-yt'), aktiv:g('lv-akt'),
      tage: w==='woechentlich' ? [...document.querySelectorAll('.lv-wt.on')].map(b=>+b.dataset.t) : (w==='monatlich' ? [+g('lv-mwt')||1] : []),
      alle_wochen: w==='woechentlich' ? (+g('lv-alle')||1) : 1,
      monat_nr: w==='monatlich' ? g('lv-mnr') : '',
      ausfall: LV.aus||[] };
  }
  ZP.lvUpd = () => {
    try{ const dv=$('lv-d')&&$('lv-d').value; if(dv){ const wdx=((new Date(dv+'T12:00').getDay()+6)%7)+1;
      if(!LV.wtTouched) document.querySelectorAll('.lv-wt').forEach(b=>b.classList.toggle('on',+b.dataset.t===wdx));
      const m=$('lv-mwt'); if(m&&!LV.mwTouched) m.value=String(wdx); } }catch(e){}
    const p=lvLesen(), w=p.wiederholung;
    const show=(id,on)=>{ const e=$(id); if(e) e.style.display=on?'':'none'; };
    show('lv-box-woche', w==='woechentlich'); show('lv-box-monat', w==='monatlich'); show('lv-box-bis', w!=='einmal');
    const mw=$('lv-mwt-wrap'); if(mw) mw.style.display = w==='monatlich' && p.monat_nr!=='0' ? '' : 'none';
    const box=$('lv-vorschau'); if(!box) return;
    const L=lvVorschau(p,6);
    box.innerHTML = L.length ? L.map(s=>`<span class="pill" style="margin:0 6px 6px 0">${s.toLocaleString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'})} · ${lvHM(s)}</span>`).join('') : '<span class="muted">Keine kommenden Termine mit diesen Einstellungen.</span>';
    const a=$('lv-aus-list'); if(a) a.innerHTML=(LV.aus||[]).map(x=>`<span class="pill" style="margin:0 6px 6px 0">${new Date(x+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'})} <a href="javascript:void 0" onclick="ZP.lvAusWeg('${x}')" style="margin-left:4px">✕</a></span>`).join('') || '<span class="muted" style="font-size:12px">Keine</span>';
  };
  ZP.lvWt = b => { LV.wtTouched=1; b.classList.toggle('on'); ZP.lvUpd(); };
  ZP.lvAusDazu = () => { const e=$('lv-aus-d'); if(!e||!e.value) return; LV.aus=[...new Set([...(LV.aus||[]),e.value])].sort(); e.value=''; ZP.lvUpd(); };
  ZP.lvAusWeg = x => { LV.aus=(LV.aus||[]).filter(y=>y!==x); ZP.lvUpd(); };
  ZP.lvPartner = sel => { const P=(LV.d&&LV.d.partner)||[], p=P.find(x=>String(x.id)===sel.value), s=$('lv-spr'); if(p&&s&&!s.value) s.value=p.n||''; };
  ZP.lvDel = async (id,b) => { const e=((LV.d&&LV.d.events)||[]).find(x=>x.id===id); if(!e) return; const vorbei=Date.parse(e.start_at)<=Date.now();
    if(!confirm(vorbei?`„${e.titel}“ ausblenden? Der Termin hat schon stattgefunden. Er verschwindet aus der App, die Punkte der Teilnehmer bleiben.`:`„${e.titel}“ endgültig löschen? Das lässt sich nicht rückgängig machen.`)) return;
    b.disabled=true; try{ const j=await RPC('live_event_loeschen',{p_id:id}); if(!j||!j.ok) throw 0; toast(j.aktion==='geloescht'?'Gelöscht':'Ausgeblendet – Punkte bleiben erhalten'); LV.edit=null; ZP.typed=0; await lvLoad(); }
    catch(x){ b.disabled=false; toast('⚠️ Hat nicht geklappt. Ist salesplace-runde52 ausgeführt?'); } };
  ZP.lvSave = async b => {
    const p=lvLesen();
    if(!p.titel||!p.start_at){ toast('Titel, Datum und Uhrzeit fehlen'); return; }
    if(p.wiederholung==='woechentlich'&&!p.tage.length){ toast('Wähle mindestens einen Wochentag'); return; }
    b.disabled=true;
    try{ if(!LV.edit&&LV.gastId) p.gast_id=LV.gastId; const r=await RPC('live_event_speichern',{p_id:LV.edit||null,p}); if(!r||!r.ok) throw 0; LV.gastId=null;
      const n=lvVorschau(p,1)[0]; toast(n?'Gespeichert – nächster Termin '+n.toLocaleString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Gespeichert');
      LV.edit=null; ZP.typed=0; await lvLoad(); }
    catch(e){ b.disabled=false; toast('Hat nicht geklappt. Ist closinghub-runde23-live-termine-flexibel.sql ausgeführt?'); }
  };
  ZP.lvTyp = v => { const s=$('lv-titel'); if(s && !s.value) s.value = v==='motivation' ? 'Motivations-Call' : ''; const w=$('lv-wdh'); if(w && w.value==='einmal' && v!=='gast'){ w.value = v==='motivation' ? 'werktags' : 'woechentlich'; } ZP.lvUpd(); };
  function lvForm(e){
    const s=e?new Date(e.start_at):new Date(Math.ceil((Date.now()+5*6e4)/9e5)*9e5), P=(LV.d&&LV.d.partner)||[];
    const val=(x,d='')=>esc(x==null?d:x), wd0=((s.getDay()+6)%7)+1, w=e?e.wiederholung:'einmal';
    const tage=e&&e.tage&&e.tage.length?e.tage.map(Number):[wd0], mnr=e&&e.monat_nr!=null?String(e.monat_nr):'1';
    LV.aus=(e&&e.ausfall||[]).map(String);
    LV.wtTouched=!!(e&&e.tage&&e.tage.length); LV.mwTouched=!!(e&&e.wiederholung==='monatlich');
    setTimeout(ZP.lvUpd,0);
    const opt=(v,t,cur)=>`<option value="${v}" ${String(cur)===String(v)?'selected':''}>${t}</option>`;
    return `<div class="card" oninput="ZP.lvUpd()" onchange="ZP.lvUpd()"><h3 style="margin:0 0 10px">${e?'Live-Termin bearbeiten':'Neuer Live-Termin'}</h3>
      <style>.lv-wt{min-width:42px;padding:8px 0;border-radius:10px;border:1px solid var(--line,#ddd);font-weight:600;font-size:13px;background:transparent}.lv-wt.on{background:#B8892E;border-color:#B8892E;color:#111}</style>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">
        <label class="f">Art<select class="in" id="lv-typ" onchange="ZP.lvTyp(this.value)">${opt('vortrag','Partner-Vortrag (ab Plus, Fragen nur Premium)',e?e.typ:'vortrag')}${opt('motivation','Motivations-Call (ab Plus, ohne Chat)',e?e.typ:'')}${opt('gast','Gastbeitrag (ab Plus, mit Fragen)',e?e.typ:'')}</select></label>
        <label class="f">Titel<input class="in" id="lv-titel" maxlength="120" value="${val(e&&e.titel)}" placeholder="z. B. Einwandbehandlung live"></label>
        <label class="f">Partner<select class="in" id="lv-pid" onchange="ZP.lvPartner(this)"><option value="">kein Partner (z. B. Motivations-Call)</option>${P.map(p=>`<option value="${p.id}" ${e&&+e.partner_id===+p.id?'selected':''}>${esc(p.n||('Partner '+p.id))}</option>`).join('')}</select></label>
        <label class="f">Sprecher (Name in der App)<input class="in" id="lv-spr" maxlength="60" value="${val(e&&e.sprecher)}" placeholder="z. B. Paul"></label>
        <label class="f">Startdatum (erster Termin ab)<input class="in" type="date" id="lv-d" value="${lvIso(s)}"></label>
        <label class="f">Uhrzeit<input class="in" type="time" id="lv-t" value="${lvP2(s.getHours())+':'+lvP2(s.getMinutes())}"></label>
        <label class="f">Dauer in Minuten<input class="in" type="number" min="5" max="600" id="lv-dauer" value="${val(e&&e.dauer_min,60)}"></label>
        <label class="f">Wiederholen<select class="in" id="lv-wdh">${opt('einmal','Nur einmal',w)}${opt('woechentlich','Wöchentlich (Tage wählen)',w)}${opt('monatlich','Monatlich',w)}${opt('werktags','Jeden Werktag (Mo–Fr)',w)}${opt('taeglich','Jeden Tag',w)}</select></label>
        <div id="lv-box-woche" style="grid-column:1/-1;display:none"><div class="f" style="margin-bottom:6px">An diesen Tagen</div>
          <div class="row" style="gap:6px;flex-wrap:wrap">${LV_WT.map((t,i)=>`<button type="button" class="lv-wt ${tage.includes(i+1)?'on':''}" data-t="${i+1}" onclick="ZP.lvWt(this)">${t}</button>`).join('')}
          <select class="in" id="lv-alle" style="width:auto;margin-left:8px">${[1,2,3,4].map(n=>opt(n,n===1?'jede Woche':'alle '+n+' Wochen',e?e.alle_wochen||1:1)).join('')}</select></div></div>
        <div id="lv-box-monat" style="grid-column:1/-1;display:none"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="f" style="margin:0">Jeden</span>
          <select class="in" id="lv-mnr" style="width:auto">${['1','2','3','4','-1','0'].map(n=>opt(n,n==='0'?'Monat am gleichen Datum':LV_NR[n],mnr)).join('')}</select>
          <span id="lv-mwt-wrap"><select class="in" id="lv-mwt" style="width:auto" onchange="ZLV.mwTouched=1">${LV_WT.map((t,i)=>opt(i+1,['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'][i],tage[0])).join('')}</select> <span class="f" style="margin:0">im Monat</span></span></div></div>
        <label class="f" id="lv-box-bis">Wiederholen bis (leer = offen)<input class="in" type="date" id="lv-bis" value="${val(e&&e.bis)}"></label>
        <div class="f" style="grid-column:1/-1">Fällt aus am (z. B. Feiertage, Urlaub)<div class="row" style="gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap"><input class="in" type="date" id="lv-aus-d" style="width:auto"><button type="button" class="btn sm" onclick="ZP.lvAusDazu()">Hinzufügen</button><span id="lv-aus-list"></span></div></div>
        <label class="f" style="grid-column:1/-1">YouTube-Link (Livestream, „nicht gelistet“)<input class="in" id="lv-yt" value="${val(e&&e.yt_url)}" placeholder="https://youtube.com/live/…"></label>
        <label class="row" style="gap:8px;align-items:center;font-size:13px"><input type="checkbox" id="lv-akt" ${!e||e.aktiv?'checked':''}> Aktiv (in der App sichtbar)</label>
      </div>
      <div style="margin-top:12px;padding:10px 12px;border-radius:12px;background:rgba(184,137,46,.08)"><div class="f" style="margin-bottom:6px">Vorschau: die nächsten Termine</div><div id="lv-vorschau"></div></div>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">${e?`<button class="btn" style="color:#c0392b;margin-right:auto" onclick="ZP.lvDel(${e.id},this)">${Date.parse(e.start_at)<=Date.now()?'Ausblenden':'Löschen'}</button>`:''}<button class="btn" onclick="ZLV.edit=null;ZP.typed=0;render()">Abbrechen</button><button class="btn gold-b" onclick="ZP.lvSave(this)">${e?'Speichern':'Anlegen'}</button></div></div>`;
  }
  PAGES.live = function(){
    if(LV.d===undefined){ LV.d=null; lvLoad(); }
    const head=`<div class="row between" style="align-items:flex-start;gap:12px;flex-wrap:wrap"><div><h1 class="h1">Live-Calls</h1><p class="sub" style="max-width:760px">15 Minuten vor Start erscheint in der App oben ein fester Balken, bis der Call vorbei ist. <b>Partner-Vorträge</b> sehen alle ab Plus. Fragen an den Sprecher gibt es nur mit Premium (auch Day One in den Premium-Monaten). Den <b>Motivations-Call</b> sehen alle ab Plus, ohne Chat. <b>Gastbeiträge</b> von Membern sehen alle ab Plus, mit Fragen.</p></div>
      <button class="btn gold-b" onclick="ZP.lvEdit(0)">+ Live-Termin</button></div>`;
    if(LV.d===null) return head+'<p class="muted">Lade …</p>';
    if(LV.err && !LV.d.events) return head+'<div class="card empty">Fehlt noch: Führe einmal <b>closinghub-runde22-live-calls.sql</b> in Supabase aus.</div>';
    const E=LV.d.events||[], byId=Object.fromEntries(E.map(e=>[e.id,e])), t=Date.now();
    const T=(LV.d.termine||[]).filter(x=>byId[x.event_id]);
    const lauf=T.filter(x=>lvT(x.s)-9e5<=t&&lvT(x.e)>t), next=T.filter(x=>lvT(x.s)-9e5>t).slice(0,20), alt=T.filter(x=>lvT(x.e)<=t).slice(-6).reverse();
    const typP=e=>e.typ==='vortrag'?'<span class="pill p-gold">Vortrag · ab Plus</span>':e.typ==='gast'?'<span class="pill" style="background:rgba(64,98,168,.12);color:#3D5E9E">Gastbeitrag · ab Plus</span>':'<span class="pill p-ok">Motivation · ab Plus</span>';
    const wdh={einmal:'einmal',werktags:'Mo–Fr',taeglich:'täglich'};
    const row=(x,st)=>{ const e=byId[x.event_id]; return `<tr><td style="padding-left:16px"><b>${lvDT(x.s)}</b><div class="muted" style="font-size:11.5px">bis ${lvHM(x.e)}</div></td><td>${typP(e)}</td><td><b>${esc(e.titel)}</b><div class="muted" style="font-size:11.5px">${esc(e.sprecher||'')}</div></td><td>${st}</td><td>${num(x.dabei)}</td><td>${e.typ!=='motivation'?num(x.fragen):'–'}</td><td>${e.yt_url?'':'<span class="pill p-bad">Link fehlt</span>'}</td></tr>`; };
    const tbl=(L,st,leer)=>L.length?`<div style="overflow:auto"><table class="zp-tbl"><thead><tr><th style="padding-left:16px">Wann</th><th>Art</th><th>Titel</th><th>Status</th><th>Dabei</th><th>Fragen</th><th></th></tr></thead><tbody>${L.map(x=>row(x,typeof st==='function'?st(x):st)).join('')}</tbody></table></div>`:`<div class="empty" style="padding:18px">${leer}</div>`;
    const F=(LV.d.fragen||[]).filter(f=>lauf.some(x=>x.event_id===f.event_id&&x.termin===f.termin)||alt.slice(0,1).some(x=>x.event_id===f.event_id&&x.termin===f.termin));
    const ed=LV.edit===null?null:(LV.edit?byId[LV.edit]:0);
    return head+`
      ${ed!==null?lvForm(ed||null):''}
      ${gastCard()}
      <div class="card" style="padding:0;overflow:hidden;margin-top:16px"><h3 style="margin:14px 16px 6px">Jetzt (Balken in der App sichtbar)</h3>${tbl(lauf,x=>lvT(x.s)<=t?'<span class="pill p-bad">LIVE</span>':'<span class="pill p-warn">in '+Math.ceil((lvT(x.s)-t)/6e4)+' Min</span>','Gerade läuft nichts.')}</div>
      ${F.length?`<div class="card" style="margin-top:16px"><h3 style="margin:0 0 8px">Fragen aus dem Vortrag</h3>${F.map(f=>`<div class="item" style="align-items:flex-start;gap:10px;${f.status==='versteckt'?'opacity:.45':''}"><div style="flex:1"><b style="font-size:13px">${esc(f.name)}</b> <span class="muted" style="font-size:11.5px">${lvHM(f.at)} · ${esc((byId[f.event_id]||{}).titel||'')}</span><div style="font-size:14px;margin-top:2px">${esc(f.text)}</div></div>
          ${f.status!=='beantwortet'?`<button class="btn sm" onclick="ZP.lvQ(${f.id},'beantwortet')">Beantwortet</button>`:`<span class="pill p-ok">beantwortet</span>`}${f.status!=='versteckt'?`<button class="btn sm" onclick="ZP.lvQ(${f.id},'versteckt')">Ausblenden</button>`:`<button class="btn sm" onclick="ZP.lvQ(${f.id},'offen')">Wieder zeigen</button>`}</div>`).join('')}</div>`:''}
      <div class="card" style="padding:0;overflow:hidden;margin-top:16px"><h3 style="margin:14px 16px 6px">Nächste Termine</h3>${tbl(next,'<span class="pill">geplant</span>','Noch nichts geplant. Leg oben einen Live-Termin an.')}</div>
      <div class="card" style="padding:0;overflow:hidden;margin-top:16px"><h3 style="margin:14px 16px 6px">Alle Live-Termine</h3>${E.length?`<div style="overflow:auto"><table class="zp-tbl"><thead><tr><th style="padding-left:16px">Titel</th><th>Art</th><th>Start</th><th>Wiederholung</th><th>Status</th><th></th></tr></thead><tbody>
        ${E.map(e=>`<tr class="k" onclick="ZP.lvEdit(${e.id})"><td style="padding-left:16px"><b>${esc(e.titel)}</b><div class="muted" style="font-size:11.5px">${esc(e.sprecher||'')}${e.von_partner?' · <span style="color:#087A4B;font-weight:600">vom Partner eingetragen</span>':''}</div></td><td>${typP(e)}</td><td>${lvDT(e.start_at)} · ${num(e.dauer_min)} Min</td><td>${esc(lvRegel(e))}</td><td>${e.aktiv?'<span class="pill p-ok">aktiv</span>':'<span class="pill">aus</span>'}</td><td><button class="btn sm" onclick="event.stopPropagation();ZP.lvEdit(${e.id})">Bearbeiten</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty" style="padding:18px">Noch keine Live-Termine.</div>'}</div>
      ${alt.length?`<div class="card" style="padding:0;overflow:hidden;margin-top:16px"><h3 style="margin:14px 16px 6px">Zuletzt</h3>${tbl(alt,'<span class="pill">vorbei</span>','')}</div>`:''}
      <div class="card" style="margin-top:16px"><h3 style="margin:0 0 6px">So richtest du den Stream ein</h3><p class="muted" style="font-size:13px;margin:0">YouTube Studio → Livestream planen → Sichtbarkeit <b>„Nicht gelistet“</b> → unter Einstellungen <b>„Einbetten zulassen“</b> an → Link hier eintragen. Der Link wird nur an Member mit Zugang geschickt. Den täglichen Morgen-Call kannst du einmal als „Jeden Werktag“ anlegen; wechselt der Stream-Link, hier einfach aktualisieren.</p></div>`;
  };

  /* ---------- r24: Bonus-Lauf + Start-Challenge-Belohnungen ---------- */
  (function(){
    const zc = document.createElement('style');
    zc.textContent = `
    .bl-t{width:100%;border-collapse:collapse;font-size:13px}
    .bl-t th{text-align:left;font-size:11.5px;color:var(--muted);font-weight:600;padding:6px;border-bottom:1px solid var(--line);white-space:nowrap}
    .bl-t td{padding:6px;border-bottom:1px solid var(--line);vertical-align:middle}
    .bl-t .in{padding:7px 9px}
    .bl-t input[type=number]{width:74px}
    .bl-ck{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;margin-bottom:4px;cursor:pointer;white-space:nowrap}
    .bl-t input.in:disabled{opacity:.35}
    .bl-pc{display:block;font-size:11px;color:var(--muted);margin-top:3px;width:74px;text-align:center}
    .bl-art{display:inline-block;font-size:11px;font-weight:600;padding:2px 9px;border-radius:99px;white-space:nowrap}
    .bl-art.w{background:rgba(217,180,90,.22);color:#8a6a12}
    .bl-art.f{background:rgba(8,122,75,.12);color:#087A4B}
    .bl-sw{display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer}
    .bl-sw input{width:18px;height:18px}
    .bl-ms{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
    @media(max-width:820px){ .bl-ms{grid-template-columns:1fr 1fr} .bl-wrap{overflow-x:auto} }`;
    document.head.appendChild(zc);
    if(typeof MKZ==='object') delete MKZ.gr;
    if(!navItem('bonuslauf')) NAV.push(['bonuslauf','Bonus-Lauf','gift',()=>((D.grz||{}).drehs||[]).filter(d=>!d.erledigt).length]);
    { const g=LAYOUT.find(x=>x[0]==='Community & Feed'); if(g&&!g[1].includes('bonuslauf')) g[1].splice(g[1].indexOf('mitmachx')+1,0,'bonuslauf'); }
    const BL = { filter:'alle', tab:'gw_free' };
    const STUFEN=[['gw_free','Basic'],['gw_plus','Plus'],['gw_premium','Premium']];
    const v = id => { const e=$(id); return e?e.value.trim():''; };
    const reload = async () => { try{ D.grz=(await RPC('gluecksrad_admin'))||{}; }catch(e){} render(); };

    PAGES.bonuslauf = function(){
      if(D.grz===undefined){ D.grz=null; reload(); }
      const head=`<h1 class="h1">Bonus-Lauf</h1><p class="sub">Willkommens-Lauf am ersten Tag und jeden Freitag ab 8 Uhr ein Lauf pro Woche. Das Licht läuft über die Gewinnfelder und bleibt auf dem Gewinn stehen, den der Server zieht. Jedes Mitglied sieht und gewinnt nur die Gewinne seiner Stufe.</p>`;
      const g=D.grz||{}, l=g.gewinne||[], dr=g.drehs||[], cfg=g.cfg||{};
      if(D.grz===null) return head+'<p class="muted">Lade …</p>';
      if(l.length && l[0].gw_free===undefined || !g.cfg) return head+`<div class="card"><div class="empty">Fehlt noch: closinghub-runde24-start-challenge-bonuslauf.sql in Supabase ausführen.</div></div>`;
      const offen=dr.filter(d=>!d.erledigt).length, T=BL.tab;
      const tabs=[...STUFEN.map(([k,n])=>[k,`${n} <span style="font-weight:400;opacity:.7">${l.filter(x=>x.aktiv&&+x[k]>0).length}</span>`]),['laeufe',`Läufe${offen?` <span class="zp-new">${offen}</span>`:''}`]]
        .map(([k,t])=>`<button class="btn ${k===T?'gold-b':''}" onclick="ZP.blTab('${k}')">${t}</button>`).join('');
      const top=head+`<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:16px">${tabs}</div>`;
      if(T==='laeufe'){
        const runs=dr.filter(d=>BL.filter==='alle'||!d.erledigt), fmt=t=>new Date(t).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});
        return top+`<div class="grid g2"><div class="card"><h3>Wann gibt es einen Lauf?</h3>
          <p class="muted" style="font-size:12.5px">Jeden Freitag ab 8 Uhr einen Lauf pro Woche, für Basic, Plus und Premium. Dazu einmal den Willkommens-Lauf am ersten Tag, egal an welchem Wochentag. Fällt der erste Tag auf einen Freitag, gibt es beide.</p>
          <label class="bl-sw" style="margin-top:10px"><input type="checkbox" id="bl-wk" ${cfg.willkommen!==false?'checked':''} onchange="ZP.blWk(this)"> Willkommens-Lauf an Tag 1 aktiv</label></div>
          <div class="card"><h3>Läufe (letzte 45 Tage)</h3>
          <div class="row" style="gap:6px;margin-bottom:8px"><button class="btn sm ${BL.filter==='alle'?'gold-b':''}" onclick="ZP.blFil('alle')">Alle</button><button class="btn sm ${BL.filter==='offen'?'gold-b':''}" onclick="ZP.blFil('offen')">Nicht erledigt</button></div>
          ${runs.length?`<div class="bl-wrap"><table class="bl-t"><thead><tr><th>Wann</th><th>Mitglied</th><th>Art</th><th>Gewinn</th><th>Erledigt</th></tr></thead><tbody>${runs.map(d=>`<tr>
            <td style="white-space:nowrap">${fmt(d.created_at)}</td><td><b>${esc(d.name||'')}</b><div class="muted" style="font-size:11.5px">${esc(d.email||'')}${d.stufe?' · '+esc(d.stufe==='free'?'Basic':d.stufe[0].toUpperCase()+d.stufe.slice(1)):''}</div></td>
            <td><span class="bl-art ${d.art==='willkommen'?'w':'f'}">${d.art==='willkommen'?'Willkommen':'Freitag'}</span></td>
            <td>${esc(d.gewinn)}${+d.punkte>0?` <span class="muted" style="font-size:11.5px">· automatisch</span>`:''}</td>
            <td style="text-align:center"><input type="checkbox" ${d.erledigt?'checked':''} onchange="ZP.blDone(${d.id},this)"></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">${dr.length?'Alles erledigt.':'Noch kein Lauf.'}</div>`}</div></div>`;
      }
      const name=(STUFEN.find(s=>s[0]===T)||[])[1], drin=l.filter(x=>+x[T]>0), raus=l.filter(x=>!(+x[T]>0));
      const sum=drin.filter(x=>x.aktiv).reduce((a,x)=>a+(+x[T]||0),0);
      const auch=x=>STUFEN.filter(([k])=>k!==T&&+x[k]>0).map(([,n])=>n).join(', ');
      const row=x=>`<tr><td style="min-width:200px"><input class="in" id="bl-t${x.id}" maxlength="40" value="${esc(x.text)}"><div class="muted" style="font-size:11px;margin-top:3px">${auch(x)?'Auch bei: '+auch(x)+' (Text und Punkte gelten überall)':'Nur bei '+name}</div></td>
        <td><input class="in" id="bl-p${x.id}" type="number" min="0" max="10000" value="${+x.punkte||0}"></td>
        <td><select class="in" id="bl-ab${x.id}" title="Gewinnt ein Basic-Mitglied, ist es 24 Stunden lang Plus bzw. Premium">${[['','–'],['plus','1 Tag Plus'],['premium','1 Tag Premium']].map(([k,n])=>`<option value="${k}" ${(x.abo_tag||'')===k?'selected':''}>${n}</option>`).join('')}</select></td>
        <td><input class="in" id="bl-l${x.id}" placeholder="${+x.punkte>0?'– (Punkte)':'https://…'}" ${+x.punkte>0?'disabled':''} style="min-width:150px" value="${esc(x.link||'')}"></td>
        <td><input class="in" id="bl-w${x.id}" type="number" min="1" max="1000" value="${+x[T]}"></td>
        <td style="white-space:nowrap"><b>${x.aktiv&&sum?Math.round(+x[T]/sum*1000)/10:0} %</b></td>
        <td style="text-align:center"><input type="checkbox" id="bl-a${x.id}" ${x.aktiv?'checked':''}></td>
        <td style="white-space:nowrap"><button class="btn sm" onclick="ZP.blSave(${x.id},this)">Speichern</button> <button class="btn sm red" onclick="ZP.blRaus(${x.id},this)">Entfernen</button></td></tr>`;
      return top+`<div class="card"><h3>Gewinne für ${name}</h3>
        <p class="muted" style="font-size:12.5px">Das Gewicht bestimmt, wie oft ein Gewinn fällt, die Chance steht daneben in %. Gewinne mit Punkten werden sofort automatisch gutgeschrieben (auch „+50 Punkte“ ohne eingetragene Punkte). Für alle anderen kannst du einen Link hinterlegen: Das Mitglied bekommt ihn direkt als Knopf „Jetzt einlösen“ und als Mitteilung. Ohne Link landet der Gewinn unter „Läufe“ zum Einlösen. „Entfernen“ nimmt den Gewinn nur bei ${name} raus.${T==='gw_premium'?' Day One zählt in den Premium-Monaten als Premium.':T==='gw_plus'?' Day One zählt nach den Premium-Monaten als Plus.':''}</p>
        ${drin.length?`<div class="bl-wrap"><table class="bl-t"><thead><tr><th>Gewinn</th><th>Punkte</th><th>Gratis-Tag</th><th title="Bei Gewinnen ohne Punkte: Link zum Einlösen, das Mitglied bekommt ihn direkt">Link</th><th>Gewicht</th><th>Chance</th><th>Aktiv</th><th></th></tr></thead><tbody>${drin.map(row).join('')}</tbody></table></div>`:`<div class="empty">Noch kein Gewinn für ${name}. ${name}-Mitglieder bekommen dann keinen Bonus-Lauf.</div>`}</div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card"><h3>Neuer Gewinn</h3>
          <div class="row" style="gap:8px;align-items:flex-end"><label class="f" style="flex:3">Gewinn<input class="in" id="bl-t0" maxlength="40" placeholder="z. B. +50 Punkte"></label><label class="f" style="flex:1">Punkte<input class="in" id="bl-p0" type="number" min="0" value="0"></label><label class="f" style="flex:1.4">Gratis-Tag<select class="in" id="bl-ab0"><option value="">–</option><option value="plus">1 Tag Plus</option><option value="premium">1 Tag Premium</option></select></label><label class="f" style="flex:1">Gewicht<input class="in" id="bl-w0" type="number" min="1" value="10"></label></div>
          <label class="f" style="margin-top:8px">Link zum Einlösen (nur bei Gewinnen ohne Punkte, optional)<input class="in" id="bl-l0" placeholder="https://…"></label>
          <div class="row" style="gap:14px;margin-top:10px;flex-wrap:wrap">${STUFEN.map(([k,n])=>`<label class="bl-ck"><input type="checkbox" id="bl-n-${k}" ${k===T?'checked':''}> ${n}</label>`).join('')}</div>
          <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn gold-b" onclick="ZP.blSave(0,this)">Hinzufügen</button></div></div>
        <div class="card"><h3>Vorhandenen Gewinn übernehmen</h3>
          ${raus.length?`<p class="muted" style="font-size:12.5px">Gewinne aus den anderen Stufen, die bei ${name} noch fehlen.</p><div class="row" style="gap:8px;align-items:flex-end"><select class="in" id="bl-dazu" style="flex:1">${raus.map(x=>`<option value="${x.id}">${esc(x.text)}${auch(x)?' · '+auch(x):''}</option>`).join('')}</select><button class="btn gold-b" onclick="ZP.blDazu(this)">Zu ${name} hinzufügen</button></div>`:`<div class="empty">Alle Gewinne sind schon bei ${name} drin.</div>`}</div></div>`;
    };
    ZP.blTab = t => { BL.tab=t; render(); };
    const blSend = async (x,patch,b,msg) => { if(b) b.disabled=true; const n={...x,...patch};
      try{ const j=await RPC('bonuslauf_gewinn_speichern',{p_id:x.id||null,p_text:n.text,p_punkte:+n.punkte||0,p_aktiv:n.aktiv!==false,p_gw_free:+n.gw_free||0,p_gw_plus:+n.gw_plus||0,p_gw_premium:+n.gw_premium||0,p_abo_tag:n.abo_tag||null,p_link:n.link||''});
        if(j&&j.grund==='link') return (b&&(b.disabled=false), toast('Link muss mit https:// anfangen'));
        if(!j||!j.ok) throw 0; toast(msg); await reload(); }catch(e){ if(b) b.disabled=false; toast('Speichern hat nicht geklappt'); } };
    const blFind = id => ((D.grz||{}).gewinne||[]).find(x=>x.id===id);
    ZP.blFil = f => { BL.filter=f; render(); };
    ZP.blSave = (id,b) => { const t=v('bl-t'+id); if(!t) return toast('Bitte einen Gewinn eintragen');
      const w=Math.max(1,Math.round(+v('bl-w'+id)||10)), pk=Math.max(0,Math.round(+v('bl-p'+id)||0));
      if(!id){ const st={}; STUFEN.forEach(([k])=>{ st[k]=$('bl-n-'+k)&&$('bl-n-'+k).checked?w:0; });
        if(!STUFEN.some(([k])=>st[k]>0)) return toast('Hak mindestens eine Stufe an');
        return blSend({id:0,text:t,punkte:pk,aktiv:true,abo_tag:v('bl-ab0')||null,link:v('bl-l0'),...st},{},b,'Gewinn hinzugefügt'); }
      const x=blFind(id); if(!x) return; blSend(x,{text:t,punkte:pk,aktiv:$('bl-a'+id).checked,abo_tag:v('bl-ab'+id)||null,link:v('bl-l'+id),[BL.tab]:w},b,'Gespeichert'); };
    ZP.blRaus = (id,b) => { const x=blFind(id); if(!x) return; const n=(STUFEN.find(s=>s[0]===BL.tab)||[])[1];
      if(!confirm(`„${x.text}“ bei ${n} rausnehmen? In den anderen Stufen bleibt er.`)) return;
      blSend(x,{[BL.tab]:0},b,`Bei ${n} entfernt`); };
    ZP.blDazu = b => { const x=blFind(+v('bl-dazu')); if(!x) return; blSend(x,{[BL.tab]:10},b,'Hinzugefügt'); };
    ZP.blDone = async (id,cb) => { cb.disabled=true;
      try{ const j=await RPC('bonuslauf_erledigt',{p_id:id,p_wert:cb.checked}); if(!j||!j.ok) throw 0; const d=((D.grz||{}).drehs||[]).find(x=>x.id===id); if(d) d.erledigt=cb.checked; cb.defaultChecked=cb.checked; toast(cb.checked?'Als erledigt markiert':'Wieder offen'); render(); }
      catch(e){ cb.checked=!cb.checked; toast('Hat nicht geklappt'); } cb.disabled=false; };
    ZP.blWk = async cb => { cb.disabled=true;
      try{ const j=await RPC('start_challenge_speichern',{p_cfg:{willkommen:cb.checked}}); if(!j||!j.ok) throw 0; cb.defaultChecked=cb.checked; if(D.grz) D.grz.cfg=j.cfg; toast(cb.checked?'Willkommens-Lauf an':'Willkommens-Lauf aus'); }
      catch(e){ cb.checked=!cb.checked; toast('Hat nicht geklappt'); } cb.disabled=false; };

    /* Start-Challenge-Belohnungen im Punktesystem */
    const _pk = PAGES.punktex;
    if(typeof _pk==='function') PAGES.punktex = function(){
      const h=_pk.apply(this,arguments), c=D.chz; if(!c||!c.cfg) return h;
      const f=c.cfg, m=c.meilensteine||{}, tp=+c.tag_punkte||0;
      const fld=(k,lab,sub)=>`<label class="f">${lab}<input class="in" id="chc-${k}" type="number" min="0" max="10000" value="${+f[k]||0}"><span class="muted" style="font-size:11.5px;font-weight:400">${sub}</span></label>`;
      const card=`<div class="card" style="margin-bottom:16px"><h3>Start-Challenge: Belohnungen</h3>
        <p class="muted" style="font-size:12.5px">Jeder geschaffte Tag (2 von 2 Aufgaben) bringt <b>${tp} Punkte</b> (Regel „Start-Challenge: Tag geschafft“ unten). Dazu Meilensteine nach geschafften Tagen – jeder nur einmal pro Mitglied, mit Konfetti und Mitteilung in der App. Der Balken in der Challenge-Karte zeigt die Punkte seit dem ersten Tag, nur in den 14 Tagen. Monats-Medaillen laufen im persönlichen Monat ab dem ersten Tag jedes Mitglieds – Ranglisten und Spotlight bleiben beim Kalendermonat.</p>
        <div class="bl-ms">${fld('m3','3 Tage (Punkte)',`„Du bist drin“ · ${+m['3']||0}× erreicht`)}${fld('m7','7 Tage (Punkte)',`+ Wochenbilanz · ${+m['7']||0}× erreicht`)}
          <label class="f">10 Tage<input class="in" value="Abzeichen „Challenger“" disabled><span class="muted" style="font-size:11.5px;font-weight:400">${+m['10']||0}× erreicht</span></label>${fld('m14','14 Tage (Punkte)',`${+m['14']||0}× erreicht`)}</div>
        <div class="row" style="gap:10px;align-items:flex-end;margin-top:12px"><label class="f" style="max-width:220px">Ziel im Balken (Punkte)<input class="in" id="chc-ziel" type="number" min="0" max="100000" value="${+f.ziel||750}"></label>
          <button class="btn gold-b" style="margin-left:auto" onclick="ZP.chcSave(this)">Speichern</button></div></div>`;
      const i=h.indexOf('</p>'); return i<0?h:h.slice(0,i+4)+card+h.slice(i+4);
    };
    ZP.chcSave = async b => { const n=k=>Math.max(0,Math.round(+v('chc-'+k)||0)); b.disabled=true;
      try{ const j=await RPC('start_challenge_speichern',{p_cfg:{m3:n('m3'),m7:n('m7'),m14:n('m14'),ziel:n('ziel')}}); if(!j||!j.ok) throw 0; if(D.chz) D.chz.cfg=j.cfg;
        document.querySelectorAll('[id^=chc-]').forEach(e=>e.defaultValue=e.value); toast('Gespeichert'); render(); }catch(e){ toast('Speichern hat nicht geklappt'); } b.disabled=false; };
  })();

  /* ===== r49/r63 · Gewinnspiel: ein Lostopf, Status, Preise und Ergebnisliste ===== */
  if(typeof PAGES==='object' && typeof PAGES.gewinnspiel==='function'){
    const GWT=[['alle','Lostopf',14]];
    const GW={probe:null};
    const tag=d=>d?`${d.slice(8,10)}.${d.slice(5,7)}.`:'–';
    const zeit=t=>t?new Date(t).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):'';
    const gwA=async()=>{ try{ D.gwA=await RPC('gewinnspiel_auslosung'); }catch(e){ D.gwA={ok:false}; } if(route()==='gewinnspiel') render(); };
    const nachher=async()=>{ await gwA(); try{ if(typeof gwzLoad==='function') await gwzLoad(); }catch(e){} };
    const ig=u=>u?`<a href="https://instagram.com/${encodeURIComponent(u)}" target="_blank" rel="noopener">@${esc(u)}</a>`:'<span class="muted">kein Instagram-Name</span>';
    const gueltig=()=>((D.gwA||{}).gewinner||[]).filter(w=>w.status!=='ungueltig');
    /* Preis „Lebenslang Premium“: Knopf, sobald der Gewinner bestätigt ist (Runde 60) */
    const lebBtn=w=>{ if(w.status!=='bestaetigt'||!/lebenslang/i.test(w.preis||'')||!/premium/i.test(w.preis||'')) return '';
      const m=(D.members||[]).find(x=>x.id===w.member_id); return m&&m.premium_lebenslang?'<span style="font-size:12px;font-weight:700;color:#087A4B">Premium aktiv ✓</span>'
        :`<button class="btn sm gold" onclick="ZP.gwLebenslang(${w.id},${w.member_id},this)">Premium freischalten</button>`; };
    const stc={gezogen:['Prüfen','#B8892E'],bestaetigt:['Bestätigt','#087A4B'],ungueltig:['Ungültig','#c0392b']};

    function karte(){
      const A=D.gwA, box=c=>`<div class="card" style="margin-top:16px;border-color:#D9B45A">${c}</div>`;
      if(!A) return box('<h3 style="margin:0">Auslosung</h3><p class="muted">Lädt …</p>');
      if(!A.ok) return box('<h3 style="margin:0">Auslosung</h3><p class="muted">Fehlt noch: salesplace-runde49-block-b.sql in Supabase ausführen.</p>');
      if(!A.ein_topf) return box('<h3 style="margin:0">Auslosung</h3><p class="muted">Fehlt noch: salesplace-runde63-gewinnspiel-challenge.sql in Supabase ausführen.</p>');
      const pl=A.plaetze||{}, tp=A.toepfe||{}, W=A.gewinner||[], vorbei=!!A.stichtag_vorbei;
      const info=A.festgehalten
        ?`Lose festgehalten am ${zeit(A.festgehalten)}. Spätere Änderungen zählen nicht mehr.`
        :`Teilnahmeschluss ist der ${tag(A.ende)} um 23:59 Uhr. Direkt danach werden die Lose automatisch festgehalten. Bis dahin sind die Zahlen vorläufig, die Ziehung ist gesperrt und es geht nur die Probe.`;
      const topf=([k,n,basis])=>{ const t=tp[k]||{n:0,lose:0}, p=+pl[k]||0, mine=W.filter(w=>w.topf===k), ok=mine.filter(w=>w.status!=='ungueltig').length;
        const kann=vorbei&&ok<p&&mine.length<t.n, ersatz=ok>0||mine.length>0;
        return `<div style="border:1px solid var(--line,#e5e5e5);border-radius:12px;padding:12px">
          <div class="row between" style="gap:8px;flex-wrap:wrap"><b>${n}</b><span style="font-size:12px;font-weight:700">${ok} von ${p} gezogen</span></div>
          <div class="muted" style="font-size:12px;margin:4px 0 8px">${t.n} im Topf · ${t.lose} Lose · ${p} Preise</div>
          <button class="btn sm gold" ${kann?'':'disabled'} onclick="ZP.gwZiehen('${k}',this)">${ersatz?'Ersatz ziehen':`${p} Gewinner ziehen`}</button>
          ${mine.map(w=>{ const s=stc[w.status]||['',''];
            return `<div class="item" style="align-items:center;gap:8px;margin-top:8px;${w.status==='ungueltig'?'opacity:.55':''}"><div style="flex:1;min-width:0"><b>${esc(w.name||'Mitglied #'+w.member_id)}</b> <span class="muted" style="font-size:11.5px">${esc(w.email||'')}</span>
              <div style="font-size:12px">${ig(w.insta)} · ${w.lose||'?'} Lose${w.folgen_liken?' · sagt: folgt und Like':''}${w.story_beweis?` · <a href="${esc(w.story_beweis)}" target="_blank" rel="noopener" class="gold">Story ↗</a>`:''}${w.preis?` · <b>${esc(w.preis)}</b>`:''}</div></div>
              <span style="font-size:12px;font-weight:700;color:${s[1]}">${s[0]}</span>
              ${lebBtn(w)}${w.status==='gezogen'?`<button class="btn sm" onclick="ZP.gwSet(${w.id},'bestaetigt',this)">✓</button><button class="btn sm" style="color:#c0392b" onclick="ZP.gwSet(${w.id},'ungueltig',this)">Ungültig</button>`:''}</div>`; }).join('')}</div>`; };
      const probe=GW.probe?`<div style="margin-top:12px;padding:12px;border-radius:12px;background:rgba(217,180,90,.12)"><b>Probe-Ziehung</b> <span class="muted" style="font-size:12px">(nicht gespeichert, nur zum Ausprobieren)</span>
        ${GWT.map(([k,n])=>{ const r=GW.probe[k]||{}; return `<div style="font-size:12.5px;margin-top:6px"><b>${n}</b> (${r.plaetze||0} Preise): ${(r.gezogen||[]).length?(r.gezogen||[]).map(x=>`${esc(x.name)}${x.insta?' @'+esc(x.insta):''} (${x.lose})`).join(', '):'<span class="muted">niemand im Topf</span>'}</div>`; }).join('')}</div>`:'';
      const PA={ziehung:'Ziehung',ersatz:'Ersatz-Ziehung',eingeschaltet:'Eingeschaltet',ausgeschaltet:'Ausgeschaltet'};
      const prot=(A.protokoll||[]).length?`<details style="margin-top:16px;font-size:12.5px"><summary style="cursor:pointer;font-weight:700">Protokoll</summary>${A.protokoll.map(x=>`<div class="muted" style="margin-top:4px">${zeit(x.at)} · ${PA[x.art]||esc(x.art)}${x.teilnehmer!=null?` · ${x.gezogen} gezogen aus ${x.teilnehmer} Personen mit ${x.lose} Losen`:''}</div>`).join('')}</details>`:'';
      /* Kein Schalter: startet von selbst, sobald die fertigen Bedingungen eingetragen sind */
      const TS={ok:['Alles bereit',`Die Teilnahmebedingungen sind eingetragen. In der App zu sehen vom ${zeit(A.start)} Uhr bis ${tag(A.ende)}, 23:59 Uhr. Start und Ende laufen von selbst.`],
        fehlt:['Teilnahmebedingungen fehlen',`Trag die vom Anwalt freigegebene Fassung unter Einstellungen bei den Rechtstexten ein. Danach startet das Gewinnspiel von selbst (${zeit(A.start)} Uhr).`],
        entwurf:['Teilnahmebedingungen sind noch ein Entwurf','Im Text steht noch „ENTWURF“ oder eine offene Stelle mit [[ ]]. So lange startet das Gewinnspiel nicht.'],
        alt:['Teilnahmebedingungen sind veraltet','Im Text fehlt die Regel mit den höchstens 10 Losen. Trag die neue Fassung ein, sonst startet das Gewinnspiel nicht.']}[A.text_stand]||['Stand unbekannt','Führ salesplace-runde63-gewinnspiel-challenge.sql in Supabase aus.'];
      const schalter=`<div style="margin:12px 0 14px;padding-bottom:14px;border-bottom:1px solid var(--line,#e5e5e5)"><b style="color:${A.text_stand==='ok'?'#087A4B':'#9A6B12'}">${TS[0]}</b><div class="muted" style="font-size:12.5px;margin-top:2px">${TS[1]}</div></div>`;
      const ok=gueltig(), ohne=ok.filter(w=>!w.preis).length;
      const preise=`<div style="margin-top:16px"><h3 style="margin:0 0 6px">Preise</h3>
        <p class="muted" style="font-size:12.5px;margin:0 0 8px">Ein Preis pro Zeile (14 Stück: 4 Partner-Preise + 10× lebenslang Premium). Sie werden per Zufall auf die Gewinner verteilt. Wird ein Gewinner ungültig, geht sein Preis an den Ersatz.</p>
        <textarea class="in" id="gw-preise" rows="6" style="width:100%;font-size:13px">${esc((A.preise||[]).join('\n'))}</textarea>
        <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" onclick="ZP.gwPreiseSave(this)">Preise speichern</button>
        <button class="btn sm gold" ${ohne?'':'disabled'} onclick="ZP.gwPreise(this)">Preise zufällig verteilen${ohne?` (${ohne})`:''}</button></div></div>`;
      const erg=ok.length?`<div style="margin-top:16px"><h3 style="margin:0 0 6px">Ergebnis</h3>
        ${GWT.map(([k,n])=>{ const l=ok.filter(w=>w.topf===k); return l.length?`<div style="font-size:13px;margin-top:6px">${l.map((w,i)=>`<div>${i+1}. ${esc(w.name)} ${w.insta?'(@'+esc(w.insta)+')':''} – ${w.preis?esc(w.preis):'<span class="muted">Preis noch offen</span>'}</div>`).join('')}</div>`:''; }).join('')}
        <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm gold" onclick="ZP.gwVorlesen()">Vorlesen (Vollbild)</button><button class="btn sm" onclick="ZP.gwInsta()">Text für Instagram kopieren</button></div><p class="muted" style="font-size:12px;margin:8px 0 0">Veröffentliche Namen nur von Gewinnern, die vorher zugestimmt haben.</p></div>`:'';
      return box(`<div class="row between" style="flex-wrap:wrap;gap:10px"><h3 style="margin:0">Auslosung</h3><div class="row" style="gap:8px"><button class="btn sm" onclick="ZP.gwProbe(this)">Probe-Ziehung</button><button class="btn sm" onclick="ZP.gwReload(this)">Aktualisieren</button></div></div>
        ${schalter}
        <p class="muted" style="font-size:12.5px;margin:6px 0 4px">Alle Pakete liegen in einem Topf. Jedes Los hat dieselbe Chance, jede Person gewinnt höchstens einmal. So viele Gewinner, wie unten Preise stehen. Partner, Testkonten und dein eigenes Konto sind ausgeschlossen.</p>
        <p style="font-size:12.5px;margin:0 0 12px;color:${A.festgehalten?'#087A4B':'#B8892E'}">${info}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">${GWT.map(topf).join('')}</div>
        <p class="muted" style="font-size:12px;margin:8px 0 0">Prüf bei jedem Gewinner Alter und Wohnsitz und die Lose, die er über Instagram gesammelt hat (folgt er, Like und Story da, 2 echte Profile markiert). Passt etwas nicht: „Ungültig“, dann „Ersatz ziehen“.</p>
        ${probe}${preise}${erg}${prot}`);
    }

    const _gwPage=PAGES.gewinnspiel;
    PAGES.gewinnspiel=function(){
      if(D.gwA===undefined){ D.gwA=null; gwA(); }
      let h=_gwPage.apply(this,arguments);
      const i=h.lastIndexOf('<div class="card" style="margin-top:16px;border-color:#D9B45A">');
      return i<0?h+karte():h.slice(0,i)+karte()+'</div>';
    };

    ZP.gwReload=async b=>{ if(b) b.disabled=true; await nachher(); };
    ZP.gwProbe=async b=>{ b.disabled=true; try{ const r={}; for(const [k] of GWT){ r[k]=await RPC('gewinnspiel_topf_ziehen',{p_topf:k,p_probe:true}); } GW.probe=r; render(); }catch(e){ toast('Probe hat nicht geklappt'); b.disabled=false; } };
    ZP.gwZiehen=async(k,b)=>{ const n=(GWT.find(x=>x[0]===k)||[])[1];
      if(!confirm('Gewinner jetzt ziehen? Das wird gespeichert und lässt sich nicht wiederholen.')) return; b.disabled=true;
      try{ const j=await RPC('gewinnspiel_topf_ziehen',{p_topf:k,p_probe:false}); if(!j||!j.ok) throw new Error(j&&j.grund==='stichtag'?'Erst nach dem Stichtag möglich':'Ziehung hat nicht geklappt');
        toast(`✓ ${j.gezogen} gezogen`); GW.probe=null; await nachher(); }catch(e){ toast(e.message); b.disabled=false; } };
    ZP.gwSet=async(id,st,b)=>{ if(st==='ungueltig'&&!confirm('Als ungültig markieren? Der Preis wird wieder frei.')) return; b.disabled=true;
      try{ await RPC('gewinnspiel_gewinner_setzen',{p_id:id,p_status:st}); toast(st==='ungueltig'?'Ungültig – zieh jetzt einen Ersatz':'✓ Bestätigt'); await nachher(); }catch(e){ b.disabled=false; } };
    ZP.gwLebenslang=async(id,mid,b)=>{ const w=((D.gwA||{}).gewinner||[]).find(x=>x.id===id)||{};
      if(!confirm(`${w.name||'Diesem Mitglied'} lebenslang Premium freischalten? Das Mitglied bekommt sofort eine Mitteilung.`)) return; b.disabled=true;
      try{ const j=await RPC('gewinnspiel_premium_freischalten',{p_id:id});
        if(!j||!j.ok) throw new Error(({status:'Bestätige den Gewinner zuerst mit ✓',preis:'Dieser Preis ist kein lebenslanges Premium',fehlt:'Gewinner nicht gefunden'})[j&&j.grund]||'Freischalten hat nicht geklappt');
        const m=(D.members||[]).find(x=>x.id===mid); if(m) Object.assign(m,{premium_lebenslang:j.seit,abo:'premium',abo_test:false,test_bis:null,eingefroren:false});
        toast(j.schon?'War schon freigeschaltet':'✓ Premium ist lebenslang aktiv'); render(); }
      catch(e){ toast(/^(Bestätige|Dieser|Gewinner)/.test(e.message)?e.message:'⚠️ Freischalten hat nicht geklappt (SQL Runde 60 ausgeführt?)'); b.disabled=false; } };
    ZP.gwPreiseSave=async b=>{ const l=($('gw-preise').value||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,50);
      if(!l.length) return toast('Bitte mindestens einen Preis eintragen'); b.disabled=true;
      try{ const cur=(await api('settings?select=value&key=eq.launch'))||[]; const v={...((cur[0]&&cur[0].value)||D.launch||{}),preise:l};
        await setKey('launch',v); D.launch=v; toast(`${l.length} Preise gespeichert`); await gwA(); }catch(e){ toast('Speichern hat nicht geklappt'); b.disabled=false; } };
    ZP.gwPreise=async b=>{ if(!confirm('Preise jetzt per Zufall auf die Gewinner ohne Preis verteilen?')) return; b.disabled=true;
      try{ const j=await RPC('gewinnspiel_preise_verteilen'); toast(`✓ ${j&&j.verteilt||0} Preise verteilt`); await nachher(); }catch(e){ b.disabled=false; } };
    const text=()=>{ const ok=gueltig(); return GWT.map(([k,n])=>{ const l=ok.filter(w=>w.topf===k); return l.length?l.map(w=>`${w.insta?'@'+w.insta:w.name} – ${w.preis||'Preis folgt'}`).join('\n'):''; }).filter(Boolean).join('\n\n'); };
    ZP.gwInsta=()=>{ const acc=((D.launch||{}).insta||'getsalesplace').replace(/^@/,'');
      const t=`🏆 Das sind die Gewinner des Salesplace-Startgewinnspiels!\n\n${text()}\n\nHerzlichen Glückwunsch! Wir melden uns per DM bei euch, und zwar nur von @${acc}. Danke an alle, die mitgemacht haben 🙌`;
      navigator.clipboard.writeText(t).then(()=>toast('Text kopiert')).catch(()=>prompt('Zum Kopieren:',t)); };
    ZP.gwVorlesen=()=>{ const ok=gueltig(); const d=document.createElement('div');
      d.style.cssText='position:fixed;inset:0;z-index:9999;background:#111;color:#fff;overflow:auto;padding:40px 6vw;font-size:clamp(20px,3vw,34px);line-height:1.5;cursor:pointer';
      d.onclick=()=>d.remove();
      d.innerHTML=`<div style="font-size:.7em;opacity:.6;margin-bottom:20px">Salesplace-Startgewinnspiel · zum Schließen tippen</div>`+GWT.map(([k,n])=>{ const l=ok.filter(w=>w.topf===k); return l.length?`<div style="margin-bottom:28px"><div style="color:#D9B45A;font-weight:700">Die Gewinner</div>${l.map((w,i)=>`<div>${i+1}. ${esc(w.name)}${w.insta?` <span style="opacity:.7">@${esc(w.insta)}</span>`:''} – <b>${esc(w.preis||'Preis folgt')}</b></div>`).join('')}</div>`:''; }).join('');
      document.body.appendChild(d); };
  }

  /* ===== r50 · Block C: Mitmach-Karten per CSV, Stand je Format, Recycling-Hinweis, Salesplace-Beiträge mit Laufzeit ===== */
  if(typeof PAGES==='object' && typeof PAGES.mitmachx==='function'){
    const MKT={dc:'Daily Close',sd:'Schätz den Deal',wb:'Wisch-Battle',uf:'Umfrage'};
    const KOPF={
      dc:['einwand','antwort1','antwort2','antwort3','richtig','erklaerung'],
      sd:['frage','fakt1_name','fakt1_wert','fakt2_name','fakt2_wert','fakt3_name','fakt3_wert','fakt4_name','fakt4_wert','wert','max','erklaerung'],
      wb:['frage'],
      uf:['frage','option1','option2','option3','option4']};
    const MC={csv:null, stand:undefined, busy:false};
    const len=s=>Array.from(String(s||'')).length;
    const norm=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
    const tagTxt=d=>{ if(!d) return '–'; const x=new Date(d+'T12:00:00'); return x.toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'}); };

    // CSV lesen: UTF-8 (BOM erlaubt), Semikolon (Komma als Ersatz), "…" mit "" für Anführungszeichen, Zeilenumbrüche in Feldern
    function csvParse(txt){
      txt=String(txt||'').replace(/^\uFEFF/,'');
      let first='', q=false; for(const ch of txt){ if(ch==='"') q=!q; else if((ch==='\n'||ch==='\r')&&!q) break; first+=ch; }
      const zahl=c=>{ let q2=false,n=0; for(const ch of first){ if(ch==='"') q2=!q2; else if(ch===c&&!q2) n++; } return n; };
      const d = zahl(';')>0 ? ';' : zahl(',')>0 ? ',' : ';';
      const rows=[]; let row=[], f='', inQ=false;
      for(let i=0;i<txt.length;i++){ const c=txt[i];
        if(inQ){ if(c==='"'){ if(txt[i+1]==='"'){ f+='"'; i++; } else inQ=false; } else f+=c; }
        else if(c==='"') inQ=true;
        else if(c===d){ row.push(f); f=''; }
        else if(c==='\r'){ if(txt[i+1]!=='\n'){ row.push(f); rows.push(row); row=[]; f=''; } }
        else if(c==='\n'){ row.push(f); rows.push(row); row=[]; f=''; }
        else f+=c; }
      if(f!==''||row.length){ row.push(f); rows.push(row); }
      return {d, rows:rows.filter(r=>r.some(x=>String(x).trim()!==''))};
    }
    const kopfPasst=(h,t)=>{ const k=KOPF[t], x=h.map(v=>norm(v)); while(x.length>k.length&&x[x.length-1]==='') x.pop();
      if(t==='uf'&&x.length>=3&&x.length<=k.length) return x.every((v,i)=>k[i]===v);   // Umfrage: Option 3/4 dürfen fehlen
      return x.length===k.length&&k.every((v,i)=>x[i]===v); };
    function zeile(t,v){ const g=i=>String(v[i]==null?'':v[i]).trim(), F=[];
      const max=(n,s,m)=>{ if(len(s)>m) F.push(`${n} zu lang (${len(s)} von max. ${m} Zeichen)`); };
      const pflicht=(n,s)=>{ if(!s) F.push(n+' fehlt'); };
      let d=null;
      if(t==='dc'){ const e=g(0), a=[g(1),g(2),g(3)], r=g(4), x=g(5);
        pflicht('Einwand',e); max('Einwand',e,200); a.forEach((s,i)=>{ pflicht('Antwort '+(i+1),s); max('Antwort '+(i+1),s,160); });
        if(!/^[123]$/.test(r)) F.push('richtig muss 1, 2 oder 3 sein'); max('Erklärung',x,300);
        d={einwand:e,a,richtig:(+r||1)-1,erklaerung:x}; }
      if(t==='sd'){ const fr=g(0), x=g(11), w=g(9).replace(/\s/g,''), m=g(10).replace(/\s/g,''), fk=[];
        pflicht('Frage',fr); max('Frage',fr,140);
        for(let i=0;i<4;i++){ const n=g(1+i*2), wv=g(2+i*2); if(!n&&!wv) continue;
          if(!n||!wv){ F.push(`Fakt ${i+1} unvollständig (Name und Wert nötig)`); continue; }
          max(`Fakt ${i+1} Name`,n,24); max(`Fakt ${i+1} Wert`,wv,40); fk.push([n,wv]); }
        if(!/^\d+$/.test(w)) F.push('wert: nur ganze Zahl ohne Punkt und €');
        if(!/^\d+$/.test(m)) F.push('max: nur ganze Zahl ohne Punkt und €');
        else if(+m<100) F.push('max muss mindestens 100 sein'); else if(+m>1000000) F.push('max höchstens 1000000');
        if(/^\d+$/.test(w)&&/^\d+$/.test(m)&&+w>+m) F.push('wert ist größer als max');
        max('Erklärung',x,300);
        d={frage:fr,fakten:fk,wert:+w,max:+m,erklaerung:x}; }
      if(t==='wb'){ const fr=g(0);
        pflicht('Frage',fr); max('Frage',fr,140); if(fr&&len(fr)<5) F.push('Frage zu kurz');
        d={frage:fr}; }
      if(t==='uf'){ const fr=g(0), o=[g(1),g(2),g(3),g(4)].filter(Boolean);
        pflicht('Frage',fr); max('Frage',fr,140); o.forEach((s,i)=>max('Option '+(i+1),s,60)); if(o.length<2) F.push('mindestens 2 Optionen');
        d={frage:fr,a:o}; }
      return {d,F}; }
    const haupt=(t,d)=>t==='dc'?d.einwand:t==='sd'?d.frage+(d.fakten&&d.fakten.length?' · '+d.fakten.map(f=>f.join(': ')).join(' · '):''):t==='wb'?(d.a?d.a+' ↔ '+d.b:d.frage):d.frage;
    const schl=(t,d)=>norm(t==='dc'?d.einwand:t==='sd'?d.frage+' | '+(d.fakten||[]).map(f=>f[0]+':'+f[1]).join(' | '):t==='wb'?(d.a?d.a+' | '+d.b:d.frage):d.frage);

    async function standLaden(){ try{ MC.stand=await RPC('mitmach_admin_stand'); }catch(e){ MC.stand=null; } if(route()==='mitmachx') render(); }
    ZP.mcWahl=()=>{ const i=document.getElementById('mc-datei'); if(i){ i.value=''; i.click(); } };
    ZP.mcDatei=async inp=>{ const f=inp.files&&inp.files[0]; if(!f) return; const t=D.mkTab||'dc';
      let txt=''; try{ txt=await f.text(); }catch(e){ return toast('Datei konnte nicht gelesen werden'); }
      const p=csvParse(txt);
      if(!p.rows.length){ MC.csv={t,name:f.name,fehler:'Die Datei ist leer.'}; return render(); }
      const h=p.rows[0];
      if(!kopfPasst(h,t)){ const and=Object.keys(KOPF).find(k=>kopfPasst(h,k));
        MC.csv={t,name:f.name,fehler: and ? `Diese Datei gehört zum Reiter „${MKT[and]}“, du bist gerade bei „${MKT[t]}“. Wechsle oben den Reiter und importiere sie dort.`
          : `Die Spaltennamen passen nicht. Erste Zeile muss genau so lauten: ${KOPF[t].join(';')}`}; return render(); }
      const rows=p.rows.slice(1).map((v,i)=>{ const z=zeile(t,v); return {nr:i+2,d:z.d,F:z.F,st:z.F.length?'fehler':'ok'}; });
      const seen=new Set(); rows.forEach(r=>{ if(r.st!=='ok') return; const k=schl(t,r.d); if(seen.has(k)){ r.st='doppelt'; r.F=['steht doppelt in der Datei']; } else seen.add(k); });
      MC.csv={t,name:f.name,rows,trenn:p.d,pruef:true}; render();
      const ok=rows.filter(r=>r.st==='ok');
      if(ok.length){ try{ const j=await RPC('mitmach_admin_import',{p_typ:t,p_liste:ok.map(r=>r.d),p_probe:true});
          if(j&&j.ok){ (j.doppelt||[]).forEach(i=>{ ok[i].st='doppelt'; ok[i].F=['gibt es schon (Warteschlange, live oder gelaufen)']; });
            (j.ungueltig||[]).forEach(i=>{ ok[i].st='fehler'; ok[i].F=['von der Datenbank abgelehnt (Format prüfen)']; }); }
          else MC.csv.fehler='Prüfung in der Datenbank fehlgeschlagen. Ist salesplace-runde50-block-c.sql ausgeführt?';
        }catch(e){ MC.csv.fehler='Prüfung in der Datenbank fehlgeschlagen. Ist salesplace-runde50-block-c.sql ausgeführt?'; } }
      MC.csv.pruef=false; if(route()==='mitmachx') render(); };
    ZP.mcWeg=()=>{ MC.csv=null; render(); };
    ZP.mcImport=async b=>{ const c=MC.csv; if(!c||!c.rows) return; const ok=c.rows.filter(r=>r.st==='ok'); if(!ok.length) return;
      b.disabled=true; b.textContent='Speichert …';
      try{ const j=await RPC('mitmach_admin_import',{p_typ:c.t,p_liste:ok.map(r=>r.d),p_probe:false}); if(!j||!j.ok) throw 0;
        const ueber=(j.doppelt||[]).length+(j.ungueltig||[]).length;
        toast(`${j.neu} ${j.neu===1?'Karte':'Karten'} in der Warteschlange`+(ueber?` · ${ueber} übersprungen`:''));
        MC.csv=null; D.mkz=undefined; MC.stand=undefined; render();
      }catch(e){ b.disabled=false; b.textContent='Nochmal versuchen'; toast('⚠️ Import hat nicht geklappt'); } };

    function standBox(t){
      if(MC.stand===undefined){ MC.stand=null; standLaden(); }
      const s=(MC.stand||[]).find(x=>x.typ===t); if(!s) return '';
      const n=+s.warteschlange||0;
      const zeile1 = n ? `<b>${n} ${n===1?'Karte':'Karten'}</b> in der Warteschlange · reicht bis <b>${tagTxt(s.bis)}</b> (1 pro Tag, Wechsel um 0 Uhr)`
                       : `<b>Warteschlange leer.</b> ${+s.recycelbar?`Ab 0 Uhr kommt eine ältere Karte zurück (Recycling, ${s.recycelbar} verfügbar).`:'Nichts zum Recyceln (erst nach 60 Tagen), die aktuelle Karte bleibt stehen.'}`;
      const rec = s.live_recycelt ? `<div style="margin-top:6px;color:#B8892E;font-weight:600">♻️ Die Live-Karte läuft gerade aus dem Recycling. Lege neue Karten nach.</div>` : '';
      const alle=(MC.stand||[]).map(x=>`<span class="pill ${+x.warteschlange>=7?'p-ok':''}" style="${+x.warteschlange<3?'color:#e5484d':''}">${MKT[x.typ]}: ${x.warteschlange}${x.live_recycelt?' ♻️':''}</span>`).join(' ');
      return `<div class="card" style="margin-bottom:16px"><div class="row between" style="gap:10px;flex-wrap:wrap"><div style="font-size:13.5px">${zeile1}${rec}</div>
        <div class="row" style="gap:6px"><input type="file" id="mc-datei" accept=".csv,text/csv,text/plain" style="display:none" onchange="ZP.mcDatei(this)"><button class="btn sm gold-b" onclick="ZP.mcWahl()">CSV importieren</button></div></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${alle}</div></div>`;
    }
    function csvBox(t){ const c=MC.csv; if(!c) return '';
      if(c.t!==t) return `<div class="card" style="margin-bottom:16px;border-color:#D9B45A"><div class="row between"><span>Offener CSV-Import für „${MKT[c.t]}“ (${esc(c.name)}).</span><div class="row" style="gap:6px"><button class="btn sm" onclick="D.mkTab='${c.t}';render()">Dorthin wechseln</button><button class="btn sm" onclick="ZP.mcWeg()">Verwerfen</button></div></div></div>`;
      const kopf=`<div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><h3 style="margin:0">CSV-Vorschau · ${esc(c.name)}</h3><button class="btn sm" onclick="ZP.mcWeg()">Verwerfen</button></div>`;
      if(!c.rows) return `<div class="card" style="margin-bottom:16px;border-color:#e5484d">${kopf}<p style="margin:0">⚠️ ${esc(c.fehler)}</p></div>`;
      const ok=c.rows.filter(r=>r.st==='ok').length, fe=c.rows.filter(r=>r.st==='fehler').length, dp=c.rows.filter(r=>r.st==='doppelt').length;
      const st={ok:['✓ ok','#087A4B'],fehler:['✗ Fehler','#e5484d'],doppelt:['⟳ doppelt','#B8892E']};
      const tr=c.rows.map(r=>`<tr><td style="padding:6px 8px;color:#7A8494">${r.nr}</td><td style="padding:6px 8px;max-width:520px">${esc(haupt(c.t,r.d)).slice(0,220)}</td><td style="padding:6px 8px;white-space:nowrap;color:${st[r.st][1]};font-weight:700">${st[r.st][0]}</td><td style="padding:6px 8px;font-size:12.5px">${r.F.map(esc).join('<br>')}</td></tr>`).join('');
      return `<div class="card" style="margin-bottom:16px;border-color:#D9B45A">${kopf}
        <p class="muted" style="font-size:12.5px;margin:0 0 8px">Trennzeichen erkannt: „${c.trenn}“ · ${c.rows.length} Zeilen · ${ok} ok · ${fe} mit Fehler · ${dp} doppelt${c.pruef?' · prüfe Doppelte in der Datenbank …':''}</p>
        ${c.fehler?`<p style="color:#e5484d;font-size:13px">⚠️ ${esc(c.fehler)}</p>`:''}
        <div style="overflow:auto;max-height:420px;border:1px solid var(--line,#e5e5e5);border-radius:10px"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="text-align:left;background:var(--bg2)"><th style="padding:6px 8px">Zeile</th><th style="padding:6px 8px">Karte</th><th style="padding:6px 8px">Status</th><th style="padding:6px 8px">Grund</th></tr></thead><tbody>${tr}</tbody></table></div>
        <p class="muted" style="font-size:12px;margin:8px 0 0">Zeilen mit Fehler und doppelte Karten werden nicht importiert.</p>
        <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn gold-b" ${ok&&!c.pruef&&!c.fehler?'':'disabled'} onclick="ZP.mcImport(this)">${ok} ${ok===1?'Karte':'Karten'} in die Warteschlange</button></div></div>`; }

    const _mmx=PAGES.mitmachx;
    PAGES.mitmachx=function(){ let h=_mmx.apply(this,arguments); const t=D.mkTab||'dc'; if(typeof h!=='string'||!MKT[t]) return h;
      h=h.replace(/<p class="sub">Etwa jeder 10\. Post[\s\S]*?<\/p>/,'<p class="sub">Etwa jeder 15. Inhalt im Feed und im Player ist eine Mitmach-Karte. Jedes Mitglied sieht nur Karten, die es noch nicht beantwortet hat. Jeden Tag um 0 Uhr rückt pro Format die nächste Karte aus der Warteschlange nach. Ist die Warteschlange leer, kommt die Karte zurück, die am längsten nicht lief (frühestens nach 60 Tagen). Solange noch nichts eingestellt ist, zeigt die App Beispiel-Karten.</p>');
      const k='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:16px">', i=h.indexOf(k);
      if(i>=0){ const e=h.indexOf('</div>',i)+6; h=h.slice(0,e)+standBox(t)+csvBox(t)+h.slice(e); }
      return h; };
    ZP.mcCsv=csvParse; ZP.mcZeile=zeile;  // für Tests
  }

  if(typeof PAGES==='object' && typeof PAGES.feedx==='function'){
    const SPB={liste:undefined, media:null, up:false};
    const dl=d=>{ const x=new Date(d.getTime()-d.getTimezoneOffset()*6e4); return x.toISOString().slice(0,16); };
    const zt=t=>new Date(t).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});
    async function spLaden(){ try{ SPB.liste=await RPC('sp_beitrag_admin_liste'); SPB.err=0; }catch(e){ SPB.liste=[]; SPB.err=1; } if(route()==='feedx') render(); }
    ZP.spDatei=async inp=>{ const f=inp.files&&inp.files[0]; if(!f) return;
      const typ=/^video\//.test(f.type)?'video':/^image\//.test(f.type)?'bild':null; if(!typ) return toast('Bitte ein Bild oder Video wählen');
      if(f.size>50*1024*1024) return toast('Die Datei ist größer als 50 MB');
      SPB.up=true; const lab=document.getElementById('sp-up'); if(lab) lab.textContent='Lädt hoch …';
      try{ const ext=(f.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,''), path=`${zUid()}/salesplace/${Date.now()}.${ext}`;
        const r=await fetch(`${SB_URL}/storage/v1/object/medien/${path}`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+await zToken(),'Content-Type':f.type,'x-upsert':'false'},body:f});
        if(!r.ok) throw new Error('Hochladen fehlgeschlagen ('+r.status+')');
        SPB.media={url:`${SB_URL}/storage/v1/object/public/medien/${path}`,typ,name:f.name}; if(lab) lab.textContent='✓ '+f.name;
      }catch(e){ SPB.media=null; if(lab) lab.textContent='⚠️ '+e.message; }
      SPB.up=false; };
    ZP.spSave=async b=>{ if(SPB.up) return toast('Datei lädt noch hoch …');
      const t=(document.getElementById('sp-t')||{}).value||'', s=(document.getElementById('sp-s')||{}).value, e=(document.getElementById('sp-e')||{}).value;
      if(!t.trim()&&!SPB.media) return toast('Bitte Text oder Datei angeben'); if(!e) return toast('Bitte ein Ende wählen');
      b.disabled=true;
      try{ const j=await RPC('sp_beitrag_admin_speichern',{p_id:null,p_text:t,p_media_url:SPB.media?SPB.media.url:null,p_media_typ:SPB.media?SPB.media.typ:null,p_start:s?new Date(s).toISOString():null,p_ende:new Date(e).toISOString()});
        if(!j||!j.ok) throw new Error(j&&j.grund==='zeit'?'Das Ende muss nach dem Start liegen':'Speichern hat nicht geklappt');
        toast('Salesplace-Beitrag gespeichert'); SPB.media=null; ['sp-t','sp-s','sp-e'].forEach(id=>{ const x=document.getElementById(id); if(x){ x.value=x.defaultValue=''; } });
        SPB.liste=undefined; render();
      }catch(err){ b.disabled=false; toast('⚠️ '+err.message); } };
    ZP.spEnde=async(id,b)=>{ if(!confirm('Diesen Salesplace-Beitrag jetzt beenden? Er verschwindet aus Feed und Player.')) return; b.disabled=true;
      try{ await RPC('sp_beitrag_admin_beenden',{p_id:id}); toast('Beendet'); SPB.liste=undefined; render(); }catch(e){ b.disabled=false; } };
    ZP.spWeg=async(id,b)=>{ if(!confirm('Diesen Salesplace-Beitrag endgültig löschen? Er verschwindet sofort aus Feed, Player und dieser Liste. Das lässt sich nicht rückgängig machen.')) return; b.disabled=true;
      try{ const j=await RPC('sp_beitrag_admin_loeschen',{p_id:id}); if(!j||!j.ok) throw 0; toast('Gelöscht'); SPB.liste=undefined; render(); }
      catch(e){ b.disabled=false; toast('⚠️ Löschen hat nicht geklappt (SQL Runde 57 ausgeführt?)'); } };
    function spCard(){ if(SPB.liste===undefined){ SPB.liste=null; spLaden(); }
      const now=Date.now(), l=SPB.liste||[];
      const st=p=>new Date(p.start_at)>now?['Geplant','#B8892E']:new Date(p.ende_at)>now?['Läuft','#087A4B']:['Beendet','#7A8494'];
      const row=p=>{ const [s,c]=st(p); return `<div class="item"><div style="flex:1;min-width:0"><b style="display:block">${esc((p.text||'').slice(0,90))||(p.media_typ==='video'?'🎬 Video':'🖼️ Bild')}</b><span class="muted" style="font-size:12.5px">${p.media_typ?(p.media_typ==='video'?'🎬 Video · ':'🖼️ Bild · '):''}${zt(p.start_at)} bis ${zt(p.ende_at)}</span></div><span style="color:${c};font-weight:700;font-size:12.5px;margin-right:8px">${s}</span>${s!=='Beendet'?`<button class="btn sm" onclick="ZP.spEnde(${p.id},this)">Beenden</button>`:''}<button class="btn sm red" style="margin-left:6px" onclick="ZP.spWeg(${p.id},this)">Löschen</button></div>`; };
      const jetzt=new Date(), bis=new Date(jetzt.getTime()+7*864e5);
      return `<div class="card" style="margin-top:16px"><h3>Salesplace-Beiträge</h3>
        <p class="muted" style="font-size:12.5px;margin-top:0">Erscheinen nur, solange sie laufen: der neueste an 2. Stelle in Feed und Player, weitere etwa an jeder 20. Stelle. Ohne laufenden Beitrag gibt es keine Salesplace-Beiträge im Feed.</p>
        ${SPB.err?'<p style="color:#e5484d;font-size:13px">Fehlt noch: salesplace-runde50-block-c.sql in Supabase ausführen.</p>':''}
        <div class="grid g2" style="gap:12px">
          <div><label class="f">Text<textarea id="sp-t" class="in" rows="4" maxlength="2000" placeholder="Was soll die Community sehen?"></textarea></label>
            <p class="muted" style="font-size:12.5px;margin:10px 0 4px">Bild oder Video (optional)</p><div class="row" style="gap:8px"><input type="file" accept="image/*,video/*" onchange="ZP.spDatei(this)"><span id="sp-up" class="muted" style="font-size:12.5px">${SPB.media?'✓ '+esc(SPB.media.name):''}</span></div></div>
          <div><label class="f">Start<input id="sp-s" class="in" type="datetime-local" value="${dl(jetzt)}"></label>
            <label class="f" style="margin-top:10px">Ende<input id="sp-e" class="in" type="datetime-local" value="${dl(bis)}"></label>
            <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn gold-b" onclick="ZP.spSave(this)">Beitrag einstellen</button></div></div></div>
        <div style="margin-top:14px">${SPB.liste===null?'<p class="muted">Lädt …</p>':l.length?l.map(row).join(''):'<p class="muted" style="font-size:13px">Noch keine Salesplace-Beiträge.</p>'}</div></div>`; }
    const _fx=PAGES.feedx; PAGES.feedx=function(){ const h=_fx.apply(this,arguments); return typeof h==='string'?h+spCard():h; };
  }

  /* ---------- r51 · Block D: Blockierungen, Helping Hand, Top-Beitrag in Prozent, Monatsumsatz im Job ---------- */
  try{
    /* Job-Feld „Angestrebter Monatsumsatz“ (Auftraggeber gibt ihn an, Prüfung wie die übrigen Felder) */
    if(typeof JOB_FIELDS!=='undefined' && !JOB_FIELDS.some(f=>f[0]==='umsatz_ziel')) JOB_FIELDS.push(['umsatz_ziel','Angestrebter Monatsumsatz (optional)','text','z. B. 8.000 € pro Monat']);
    if(typeof SUM_KEYS!=='undefined' && !SUM_KEYS.includes('umsatz_ziel')) SUM_KEYS.push('umsatz_ziel');
    if(typeof jobDiff==='function'){ const _jd=jobDiff; jobDiff=function(){ return String(_jd.apply(this,arguments)).replace(/>umsatz_ziel</g,'>Angestrebter Monatsumsatz<'); }; }

    /* Top-Beitrag: Grenze ist jetzt „Prozent aller Mitglieder“ – alter Hinweis „auf 50 Likes erhöhen“ entfällt */
    const nv=(typeof NAV!=='undefined')&&NAV.find(n=>n[0]==='punktex');
    if(nv) nv[3]=()=>{ const P=D.ptz; if(!P||!P.gutscheine) return 0; return P.gutscheine.filter(g=>g.status==='eingeloest').length; };

    /* Helping Hand: Elias vergibt es für einen angenommenen Vorschlag */
    D.hh51=undefined;
    async function hhLoad(){ D.hh51=null; try{ D.hh51=await RPC('helping_hand_liste'); }catch(e){ D.hh51=[]; } if(route()==='punktex') render(); }
    ZP.hhSet=async function(id,an,btn){ if(btn) btn.disabled=true; const n=an?(($('hh-n')||{}).value||'').trim():null;
      try{ const j=await RPC('helping_hand_setzen',{p_member:+id,p_an:!!an,p_notiz:n||null}); if(!j||!j.ok) throw new Error('Nicht erlaubt');
        toast(an?'Helping Hand vergeben – das Mitglied bekommt eine Mitteilung':'Helping Hand entfernt'); hhLoad(); }
      catch(e){ if(btn) btn.disabled=false; toast('⚠️ '+e.message); } };
    ZP.hhAdd=function(btn){ const v=($('hh-m')||{}).value; if(!v){ toast('Bitte ein Mitglied wählen'); return; } ZP.hhSet(+v,true,btn); };
    const _pk51=PAGES.punktex;
    if(typeof _pk51==='function') PAGES.punktex=function(){
      let h=_pk51.apply(this,arguments);
      h=h.replace(/<div class="card" style="border-color:#D9B45A;margin-bottom:16px"><div class="row between"><span>🔔 <b>Ihr habt [\s\S]*?Top-Beitrag[\s\S]*?<\/div><\/div>/,'');
      if(D.hh51===undefined) hhLoad();
      const l=D.hh51||[], have=new Set(l.map(x=>+x.id)), mem=(D.members||[]).filter(m=>!have.has(+m.id)).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
      const card=`<div class="card" style="margin-bottom:16px"><h3>💡 Abzeichen „Helping Hand“</h3>
        <p class="muted" style="font-size:12.5px">Gibt es ab 1 Verbesserungsvorschlag, den ihr umsetzt (z. B. aus dem Feedback am 14. Challenge-Tag oder per Mail). Das Mitglied bekommt eine Mitteilung.</p>
        <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:flex-end"><label class="f" style="min-width:220px;flex:1">Mitglied<select class="in" id="hh-m"><option value="">– wählen –</option>${mem.map(m=>`<option value="${+m.id}">${esc(m.name||'')}</option>`).join('')}</select></label>
          <label class="f" style="min-width:220px;flex:2">Welcher Vorschlag? (nur intern)<input class="in" id="hh-n" maxlength="300" placeholder="z. B. Filter im Forum"></label>
          <button class="btn gold-b" onclick="ZP.hhAdd(this)">Vergeben</button></div>
        ${D.hh51===null?'<p class="muted" style="margin-top:10px">Lädt …</p>':l.length?l.map(x=>`<div class="row between" style="padding:7px 0;border-top:1px solid var(--line);margin-top:8px"><span><b>${esc(x.name)}</b> <span class="muted" style="font-size:12px">· ${new Date(x.at).toLocaleDateString('de-DE')}${x.notiz?' · '+esc(x.notiz):''}</span></span><button class="btn sm" onclick="if(confirm('Helping Hand bei ${esc(String(x.name).replace(/'/g,''))} entfernen?'))ZP.hhSet(${+x.id},false,this)">Entfernen</button></div>`).join(''):'<p class="muted" style="margin-top:10px;font-size:13px">Noch niemand.</p>'}</div>`;
      const i=h.indexOf('</p>'); return i<0?h+card:h.slice(0,i+4)+card+h.slice(i+4);
    };

    /* Blockierungen: wer wen blockiert hat */
    D.blk51=undefined;
    async function blkLoad(){ D.blk51=null; try{ const j=await RPC('blockierungen_admin'); D.blk51=(j&&j.liste)||[]; }catch(e){ D.blk51=[]; } if(route()==='moderation') render(); }
    ZP.blkReload=()=>blkLoad();
    const _mo51=PAGES.moderation;
    if(typeof _mo51==='function') PAGES.moderation=function(){
      const h=_mo51.apply(this,arguments); if(D.blk51===undefined) blkLoad(); const l=D.blk51||[];
      const card=`<div class="card" style="margin-top:16px"><div class="row between"><h3>Blockierungen</h3><button class="btn sm" onclick="ZP.blkReload()">Aktualisieren</button></div>
        <p class="muted" style="font-size:12.5px">Wer wen in der App blockiert hat. Blockierte sehen sich gegenseitig nicht mehr (Feed, Kommentare, Chats, Kontaktvorschläge). Häufen sich Blockierungen bei einer Person, lohnt ein Blick auf ihre Beiträge.</p>
        ${D.blk51===null?'<p class="muted">Lädt …</p>':l.length?`<div class="tw"><table><thead><tr><th>Wer</th><th>hat blockiert</th><th>seit</th></tr></thead><tbody>${l.map(x=>`<tr><td>${esc(x.von_name)}</td><td><b>${esc(x.blockiert_name)}</b>${x.gegenseitig?' <span class="muted" style="font-size:12px">(gegenseitig)</span>':''}</td><td class="muted">${new Date(x.at).toLocaleDateString('de-DE')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted" style="font-size:13px">Noch keine Blockierungen.</p>'}</div>`;
      return h+card;
    };

    /* Erster Auftrag eines Auftraggebers: Telefonnummer direkt daneben */
    if(typeof stellenBlock==='function'){ const _sb51=stellenBlock;
      stellenBlock=function(){ let h=_sb51.apply(this,arguments);
        try{ (D.jobs||[]).filter(j=>j.status==='anfrage'&&j.client_id).forEach(j=>{
            const frueher=(D.jobs||[]).some(x=>x.client_id===j.client_id&&x.id!==j.id&&new Date(x.created_at)<new Date(j.created_at));
            if(frueher) return; const c=clById(j.client_id)||{}; const tel=(c.telefon||'').trim();
            const box=`<div style="margin-top:8px;padding:8px 12px;border-radius:10px;background:#E6F4EC;border:1px solid #087A4B;font-size:13px"><b style="color:#087A4B">Neuer Auftraggeber · erster Auftrag</b> · ${tel?`Telefon <a href="tel:${esc(tel.replace(/[^\d+]/g,''))}" style="color:#087A4B;font-weight:700">${esc(tel)}</a>`:'<span class="muted">keine Telefonnummer hinterlegt</span>'}${c.kontakt_name?' · '+esc(c.kontakt_name):''}</div>`;
            const m=`editJob(${j.id})`, i=h.indexOf(m); if(i<0) return;
            const st=h.lastIndexOf('<div class="card"><div class="row between">',i); const mk='<div class="muted" style="font-size:12px;margin-top:4px">'; const at=h.indexOf(mk,st);
            if(st<0||at<0||at>i) return; const end=h.indexOf('</div>',at)+6; h=h.slice(0,end)+box+h.slice(end); });
        }catch(e){} return h; }; }
  }catch(e){ console.warn('r51', e); }

  /* ---------- r52 · Block E: Rainmaker-Regel, „Trained by [Name]“, Werbeprämien, Support-Infos ---------- */
  try{
    /* Rainmaker: 5 Jahre + 24 Monate Abrechnungen + High-Ticket (kein telefonisches Gegenprüfen mehr) */
    rankAuto=function(m){ const f=mbFacts(m); let r=1;
      if(f.mon>=6||f.ausb) r=2; if(f.mon>=12&&f.abr>=3) r=3; if(f.mon>=36&&f.abr>=12&&f.ht) r=4; if(f.mon>=60&&f.abr>=24&&f.ht) r=5; return r; };
    rankMissing=function(m){ const f=mbFacts(m), r=Math.max(m.rang,rankAuto(m)); if(r>=5) return [];
      const need={2:[[f.mon>=6||f.ausb,'6 Monate im Vertrieb oder ein bestätigtes Ausbildungszertifikat']],
        3:[[f.mon>=12,'1 Jahr im Vertrieb'],[f.abr>=3,'bestätigte Abrechnungen über mindestens 3 Monate']],
        4:[[f.mon>=36,'3 Jahre im Vertrieb'],[f.abr>=12,'bestätigte Abrechnungen über mindestens 12 Monate'],[f.ht,'ein bestätigter High-Ticket-Abschluss ab 5.000 €']],
        5:[[f.mon>=60,'5 Jahre im Vertrieb'],[f.abr>=24,'bestätigte Abrechnungen über mindestens 24 Monate'],[f.ht,'ein bestätigter High-Ticket-Abschluss ab 5.000 €']]}[r+1];
      return need.filter(x=>!x[0]).map(x=>x[1]); };

    /* Trained by: Fenster nach dem Freigeben eines Ausbildungszertifikats, Vorschlag aus der Texterkennung */
    const _rr52=rdRules; rdRules=function(words,lines,name){ try{ ZP.ocr={t:lines.map(li=>li.map(w=>w.t)),name:String(name||'')}; }catch(e){} return _rr52.apply(this,arguments); };
    const _re52=redEditor; redEditor=function(){ ZP.ocr=null; return _re52.apply(this,arguments); };
    function ausbVorschlag(){ const o=ZP.ocr; if(!o||!o.t) return '';
      const KW=/^(trainer|trainerin|ausbilder|ausbilderin|coach|dozent|dozentin|referent|referentin|mentor|mentorin|kursleiter|kursleiterin|lehrgangsleiter|lehrgangsleitung|geschäftsführer|geschäftsführerin|ceo|gründer|gründerin|founder|instructor)[:,]?$/i;
      const VON=/^(ausgestellt|verliehen|geschult|trainiert|ausgebildet|unterzeichnet)$/i;
      const me=o.name.toLowerCase().split(/\s+/).filter(x=>x.length>=2);
      const nm=w=>/^[A-ZÄÖÜ][a-zäöüßéèáàçñ'\-]+\.?$/.test(w)&&!KW.test(w)&&!me.includes(w.toLowerCase().replace(/[.,]$/,''));
      const grab=(L,i)=>{ const out=[]; for(let k=i;k<L.length&&out.length<3;k++){ const w=L[k].replace(/[,:;]$/,''); if(nm(w)) out.push(w); else if(out.length) break; } return out.length>=2?out.join(' '):''; };
      for(let li=0;li<o.t.length;li++){ const L=o.t[li];
        for(let i=0;i<L.length;i++){ const w=L[i]; let hit=KW.test(w)||(/^(von|durch)$/i.test(w)&&i>0&&VON.test(L[i-1]));
          if(!hit) continue; const s=grab(L,i+1)||(o.t[li+1]?grab(o.t[li+1],0):'')||(li>0?grab(o.t[li-1],0):''); if(s) return s; } }
      return ''; }
    ZP.ausbAsk=function(pid){ const p=(D.proofs||[]).find(x=>x.id===pid); if(!p) return; const m=(D.members||[]).find(x=>x.id===p.member_id)||{};
      const v=p.ausbilder_name||ausbVorschlag(), alt=[...new Set((D.proofs||[]).map(x=>x.ausbilder_name).filter(Boolean))];
      openModal(`<h3 style="font-size:18px;margin:0 0 6px">Trained by</h3>
        <p class="muted" style="font-size:13px;margin:0 0 12px">Wer hat <b>${esc(m.name||'das Mitglied')}</b> ausgebildet? Der Name steht dann im Abzeichen „Trained by …“ in der App und im Auftraggeber-Portal.${v&&!p.ausbilder_name?' Vorschlag aus dem Zertifikat, bitte prüfen.':''}</p>
        <input class="in" id="ausbN" list="ausbL" maxlength="80" value="${esc(v)}" placeholder="Vor- und Nachname oder Akademie"><datalist id="ausbL">${alt.map(a=>`<option value="${esc(a)}">`).join('')}</datalist>
        <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px"><button class="btn" onclick="closeModal()">${p.ausbilder_name?'Abbrechen':'Später'}</button><button class="btn gold-b" onclick="ZP.ausbSave(${pid},this)">Speichern</button></div>`);
      setTimeout(()=>{ const i=$('ausbN'); if(i){ i.focus(); i.select(); } },50); };
    ZP.ausbSave=async function(pid,b){ const v=(($('ausbN')||{}).value||'').trim().replace(/\s+/g,' ');
      b.disabled=true; try{ await api(`member_proofs?id=eq.${pid}`,{method:'PATCH',body:{ausbilder_name:v||null}});
        const p=(D.proofs||[]).find(x=>x.id===pid); if(p) p.ausbilder_name=v||null; closeModal(); render(); toast(v?'Gespeichert – Abzeichen zeigt „Trained by '+v+'“':'Name entfernt'); }
      catch(e){ b.disabled=false; toast('⚠️ Speichern hat nicht geklappt. Ist salesplace-runde52 ausgeführt?'); } };
    const _mps52=mbProofSet; mbProofSet=async function(pid,patch){ const p0=(D.proofs||[]).find(x=>x.id===pid), war=p0&&p0.status;
      const r=await _mps52.apply(this,arguments);
      try{ const p=(D.proofs||[]).find(x=>x.id===pid); if(p&&p.art==='ausbildung'&&p.status==='bestaetigt'&&patch&&patch.status==='bestaetigt'&&war!=='bestaetigt') setTimeout(()=>ZP.ausbAsk(pid),350); }catch(e){}
      return r; };
    if(typeof PAGES.member==='function'){ const _pm52=PAGES.member;
      PAGES.member=function(){ let h=_pm52.apply(this,arguments);
        h=h.replace(/<div class="row between" style="padding:8px 0;border-top:1px solid var\(--line\)"><span class="muted">Per Anruf gegengeprüft<\/span><span style="text-align:right">[^<]*<\/span><\/div>/,'');
        (D.proofs||[]).filter(p=>p.art==='ausbildung'&&p.status==='bestaetigt').forEach(p=>{
          const k=`onclick="redEditor(${p.id})">✎ Schwärzung bearbeiten</button> `;
          if(h.includes(k)) h=h.replace(k,k+`<button class="btn sm" onclick="ZP.ausbAsk(${p.id})">🎓 ${p.ausbilder_name?esc(p.ausbilder_name):'Ausbilder eintragen'}</button> `); });
        return h; }; }

    /* Mitglieder werben: Prämien oben in den KI-Mitteilungen */
    D.wb52=undefined;
    async function wbLoad(){ D.wb52=null; try{ D.wb52=await RPC('werbe_admin_liste'); }catch(e){ D.wb52=[]; } if(route()==='mitteilungen') render(); }
    ZP.wbDone=async function(id,premium,b){
      if(premium&&!confirm('6 Monate Premium jetzt zuordnen? Das Mitglied hat ab sofort Premium.')) return;
      b.disabled=true; try{ const j=await RPC('werbe_erledigen',{p_id:id,p_premium:!!premium}); if(!j||!j.ok) throw 0;
        toast(premium?'6 Monate Premium zugeordnet':'Als erledigt markiert'); await wbLoad(); try{ const ai=await api('ai_suggestions?select=*&order=created_at.desc'); D.ai=ai.map(a=>({ id:a.id, area:a.area||'Allgemein', title:a.title, text:a.text||'', why:a.why||'', impact:a.impact||'', st:a.status, t:fmtAt(a.created_at) })); render(); }catch(e){} }
      catch(e){ b.disabled=false; toast('⚠️ Hat nicht geklappt. Ist salesplace-runde52 ausgeführt?'); } };
    if(typeof PAGES.mitteilungen==='function'){ const _pmi52=PAGES.mitteilungen;
      PAGES.mitteilungen=function(){ let h=_pmi52.apply(this,arguments); if(D.wb52===undefined) wbLoad();
        const L=D.wb52||[], neu=L.filter(a=>a.status==='neu'), alt=L.filter(a=>a.status!=='neu').slice(0,8); if(!L.length) return h;
        const d=x=>new Date(x).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
        const card=`<div class="card" style="margin-bottom:16px;border-color:#087A4B"><h3 style="margin:0 0 4px">Werbeprämien${neu.length?` <span class="zp-new">${neu.length} neu</span>`:''}</h3>
          <p class="muted" style="font-size:12.5px;margin:0 0 10px">Ein Mitglied hat 3 geworbene Mitglieder, die je mindestens 6 Monate Plus oder Premium bezahlt haben, und fordert 90 € oder 6 Monate Premium. Bei Auszahlung schreibst du dem Mitglied wegen der Überweisung und hakst dann ab.</p>
          ${neu.map(a=>`<div class="item" style="align-items:flex-start;gap:12px;padding:10px 0"><div style="flex:1;min-width:0"><b>${esc(a.name)}</b> · <span class="pill ${a.art==='premium'?'p-gold':'p-ok'}">${a.art==='premium'?'6 Monate Premium':'Auszahlung '+a.betrag+' €'}</span>
              <div class="muted" style="font-size:12px;margin-top:3px">${d(a.at)} · Plan ${esc(a.abo||'')} · geworben: ${esc(a.mitglieder||'')}</div></div>
            <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${a.email?`<a class="btn sm" href="mailto:${esc(a.email)}?subject=${encodeURIComponent('Deine Werbeprämie bei Salesplace')}">✉ Schreiben</a>`:''}
              <button class="btn sm gold-b" onclick="ZP.wbDone(${a.id},true,this)">6 Monate Premium zuordnen</button><button class="btn sm" onclick="ZP.wbDone(${a.id},false,this)">✓ Überwiesen / erledigt</button></div></div>`).join('')||'<p class="muted" style="font-size:13px">Keine offenen Prämien.</p>'}
          ${alt.length?`<div class="muted" style="font-size:12px;margin-top:8px">Zuletzt erledigt: ${alt.map(a=>`${esc(a.name)} (${a.art==='premium'?'Premium'+(a.premium_bis?' bis '+d(a.premium_bis):''):'Auszahlung'}, ${d(a.erledigt_at||a.at)})`).join(' · ')}</div>`:''}</div>`;
        const k='<div class="tabs">'; return h.includes(k)?h.replace(k,card+k):card+h; }; }

    /* Support: Mitglieds-Infos am Ticket und „Helping Hand vergeben“ bei Verbesserungsvorschlägen */
    D.tk52=undefined;
    async function tkLoad(){ D.tk52=null; try{ const r=await api('tickets?select=id,member_id,kategorie,info'); D.tk52=Object.fromEntries((r||[]).map(x=>[x.id,x])); }catch(e){ D.tk52={__f:1}; } if(route()==='support') render(); }
    ZP.tkHH=async function(mid,tid,b){ b.disabled=true;
      try{ const j=await RPC('helping_hand_setzen',{p_member:+mid,p_an:true,p_notiz:'Verbesserungsvorschlag (Ticket #'+tid+')'}); if(!j||!j.ok) throw 0;
        toast('Helping Hand vergeben – das Mitglied bekommt eine Mitteilung'); b.textContent='✓ Helping Hand vergeben'; D.hh51=undefined; }
      catch(e){ b.disabled=false; toast('⚠️ Hat nicht geklappt'); } };
    if(typeof PAGES.support==='function'){ const _ps52=PAGES.support;
      PAGES.support=function(){ let h=_ps52.apply(this,arguments);
        if(D.tk52===undefined||(D.tk52&&!D.tk52.__f&&(D.tickets||[]).some(t=>!(t.id in D.tk52)))) tkLoad();
        const t=(D.tickets||[]).find(x=>x.id===tSel)||(D.tickets||[])[0]; const x=t&&D.tk52&&D.tk52[t.id]; if(!x||!x.info) return h;
        const i=x.info, AB={basic:'Basic',plus:'Plus',premium:'Premium',dayone:'Day One'};
        const box=`<div style="margin:0 0 12px;padding:10px 12px;border-radius:10px;background:var(--bg2);font-size:13px">
          ${x.kategorie?`<span class="pill ${x.kategorie==='Verbesserungsvorschlag'?'p-ok':x.kategorie==='Technischer Defekt'||x.kategorie==='Zahlung'?'p-bad':''}">${esc(x.kategorie)}</span> `:''}<b>${esc(i.name||'')}</b>
          <div class="muted" style="margin-top:4px">Beitritt ${i.beitritt?new Date(i.beitritt).toLocaleDateString('de-DE'):'–'} · Plan ${esc(AB[i.abo]||i.abo||'–')} · Rang ${esc(i.rang_name||i.rang||'–')} · ${esc(i.email||'')}</div>
          ${x.kategorie==='Verbesserungsvorschlag'&&x.member_id?`<button class="btn sm gold-b" style="margin-top:8px" onclick="ZP.tkHH(${x.member_id},${t.id},this)">🤝 Helping Hand vergeben</button>`:''}</div>`;
        const k='<div class="chat">'; return h.includes(k)?h.replace(k,box+k):h; }; }
  }catch(e){ console.warn('r52', e); }

  /* ---------- r53 · Inner Circle: Elias vergibt das Abzeichen (Seite Punkte & Abzeichen) ---------- */
  try{
    D.ic53=undefined;
    async function icLoad(){ D.ic53=null; try{ D.ic53=await RPC('inner_circle_liste'); }catch(e){ D.ic53=[]; } if(route()==='punktex') render(); }
    ZP.icSet=async function(id,an,btn){ if(btn) btn.disabled=true; const n=an?(($('ic-n')||{}).value||'').trim():null;
      try{ const j=await RPC('inner_circle_setzen',{p_member:+id,p_an:!!an,p_notiz:n||null}); if(!j||!j.ok) throw new Error(j&&j.grund==='recht'?'Nicht erlaubt':'Hat nicht geklappt. Ist salesplace-runde53 ausgeführt?');
        toast(an?'Inner Circle vergeben – das Mitglied bekommt eine Mitteilung':'Inner Circle entfernt'); icLoad(); }
      catch(e){ if(btn) btn.disabled=false; toast('⚠️ '+(e&&e.message||'Hat nicht geklappt. Ist salesplace-runde53 ausgeführt?')); } };
    ZP.icAdd=function(btn){ const v=($('ic-m')||{}).value; if(!v){ toast('Bitte ein Mitglied wählen'); return; } ZP.icSet(+v,true,btn); };
    const _pk53=PAGES.punktex;
    if(typeof _pk53==='function') PAGES.punktex=function(){
      let h=_pk53.apply(this,arguments);
      if(D.ic53===undefined) icLoad();
      const l=D.ic53||[], have=new Set(l.map(x=>+x.id)), mem=(D.members||[]).filter(m=>!have.has(+m.id)).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
      const card=`<div class="card" style="margin-bottom:16px"><h3>🔑 Abzeichen „Inner Circle“</h3>
        <p class="muted" style="font-size:12.5px">Für Mitglieder im Unterstützungsteam von Salesplace. Das Mitglied bekommt eine Mitteilung. Entfernen nimmt das Abzeichen wieder weg.</p>
        <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:flex-end"><label class="f" style="min-width:220px;flex:1">Mitglied<select class="in" id="ic-m"><option value="">– wählen –</option>${mem.map(m=>`<option value="${+m.id}">${esc(m.name||'')}</option>`).join('')}</select></label>
          <label class="f" style="min-width:220px;flex:2">Aufgabe (nur intern)<input class="in" id="ic-n" maxlength="300" placeholder="z. B. Support, Community"></label>
          <button class="btn gold-b" onclick="ZP.icAdd(this)">Vergeben</button></div>
        ${D.ic53===null?'<p class="muted" style="margin-top:10px">Lädt …</p>':l.length?l.map(x=>`<div class="row between" style="padding:7px 0;border-top:1px solid var(--line);margin-top:8px"><span><b>${esc(x.name)}</b> <span class="muted" style="font-size:12px">· ${new Date(x.at).toLocaleDateString('de-DE')}${x.notiz?' · '+esc(x.notiz):''}</span></span><button class="btn sm" onclick="if(confirm('Inner Circle bei ${esc(String(x.name).replace(/'/g,''))} entfernen?'))ZP.icSet(${+x.id},false,this)">Entfernen</button></div>`).join(''):'<p class="muted" style="margin-top:10px;font-size:13px">Noch niemand.</p>'}</div>`;
      const k='<h3>💡 Abzeichen „Helping Hand“</h3>', i=h.indexOf(k);
      if(i<0){ const j=h.indexOf('</p>'); return j<0?h+card:h.slice(0,j+4)+card+h.slice(j+4); }
      const st=h.lastIndexOf('<div class="card"',i); return h.slice(0,st)+card+h.slice(st);
    };
  }catch(e){ console.warn('r53', e); }

  /* ===== r54 · Mitmach: Schätz den Deal raus, Wisch-Battle „Würdest du …?“, Rate die Community, Historie · Laufband-Hinweise ===== */
  try{
    if(typeof MKZ==='object'){ const gr=MKZ.gr; delete MKZ.sd; delete MKZ.gr; MKZ.rc='Rate die Community'; if(gr) MKZ.gr=gr; MKZ.hi='Historie'; }
    const _mf=mkzForm, _md=mkzData, _mt=mkzTitle;
    mkzForm=function(t,c){ if(t!=='wb') return _mf.apply(this,arguments); const d=(c&&c.daten)||{};
      if(d.a) return `<p class="muted" style="font-size:13px">Das ist ein altes Wisch-Battle mit zwei Sätzen. Es läuft so weiter, wie es ist.</p>`+_mf.apply(this,arguments);
      return `<label class="f">Würde-Frage<textarea class="in" id="mz-f" rows="3" maxlength="140" placeholder="z. B. Würdest du für eine Bonuszahlung von 1.000 € cash deinen bisherigen Auftraggeber wechseln?">${esc(d.frage||'')}</textarea></label>
        <p class="muted" style="font-size:12.5px;margin-top:8px">Die Mitglieder wischen nach rechts (Würde ich) oder links (Würde ich nicht) und haben 30 Sekunden Zeit. Danach sehen sie, wie die anderen entschieden haben. Wer zu langsam ist, sieht die Karte erst morgen wieder mit der nächsten Frage.</p>`; };
    mkzData=function(t){ if(t!=='wb'||document.getElementById('mz-a')) return _md.apply(this,arguments); const f=mkzVal('mz-f'); if(f.length<5) return null; return {frage:f}; };
    mkzTitle=function(c){ if(c&&c.typ==='wb'&&!(c.daten||{}).a) return esc((c.daten||{}).frage||''); if(c&&c.typ==='rc'){ const d=c.daten||{}; return esc('„'+(d.option||'')+'“ bei „'+(d.frage||'')+'“'); } return _mt.apply(this,arguments); };

    const HI={rows:undefined, f:'alle'};
    async function hiLaden(){ try{ HI.rows=await RPC('mitmach_historie'); HI.err=0; }catch(e){ HI.rows=[]; HI.err=1; } if(route()==='mitmachx') render(); }
    ZP.hiF=f=>{ HI.f=f; render(); };
    ZP.hiNeu=()=>{ HI.rows=undefined; render(); };
    function optsOf(c){ const d=c.daten||{}; if(c.typ==='wb') return d.a?[d.a,d.b]:['Würde ich','Würde ich nicht']; return d.a||[]; }
    function hiPage(only,limit){
      if(HI.rows===undefined){ HI.rows=null; hiLaden(); }
      if(HI.rows===null) return '<p class="muted">Lade …</p>';
      if(HI.err) return '<div class="card"><div class="empty">Fehlt noch: salesplace-runde54-app-programmierung.sql in Supabase ausführen.</div></div>';
      const T={wb:'Wisch-Battle',uf:'Umfrage',rc:'Rate die Community'};
      const fl=only||HI.f, l0=HI.rows.filter(c=>fl==='alle'||c.typ===fl), l=limit?l0.slice(0,limit):l0;
      const chip=(k,n)=>`<button class="btn sm ${HI.f===k?'gold-b':''}" onclick="ZP.hiF('${k}')">${n}</button>`;
      const card=c=>{ const d=c.daten||{}, n=+c.n||0, w=c.wahl||{}, o=optsOf(c), r=c.typ==='rc'?+d.richtig:-1;
        const bars=o.map((t,i)=>{ const k=+w[i]||0, p=n?Math.round(k*100/n):0;
          return `<div style="margin-top:6px"><div class="row between" style="font-size:13px"><span>${esc(t)}${i===r?' <b style="color:#087A4B">✓ richtig</b>':''}</span><b>${p} % <span class="muted" style="font-weight:400">(${k})</span></b></div>
            <div style="height:7px;border-radius:4px;background:var(--bg2,#eee);overflow:hidden;margin-top:3px"><i style="display:block;height:100%;width:${p}%;background:${i===r?'#087A4B':'#D9B45A'}"></i></div></div>`; }).join('');
        const frage=c.typ==='rc'?`Wie viel % haben bei „${esc(d.frage)}“ „${esc(d.option)}“ gewählt? <span class="muted">(echt: ${+d.wert||0} %)</span>`:esc(d.frage||((d.a||'')+' ↔ '+(d.b||'')));
        return `<div class="card" style="margin-bottom:12px"><div class="row between" style="gap:8px;flex-wrap:wrap"><span class="pill">${T[c.typ]||c.typ}</span>
          <span class="muted" style="font-size:12.5px">${c.live_ab?new Date(c.live_ab).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'}):''} · ${c.status==='live'?'🟢 läuft gerade':'gelaufen'}${c.recycelt_von?' · ♻️ Wiederholung':''}</span></div>
          <p style="font-weight:600;margin:8px 0 2px">${frage}</p>${bars}
          <p class="muted" style="font-size:12.5px;margin-top:8px">${n} ${n===1?'Antwort':'Antworten'}${c.typ==='wb'?` · ${+c.verpasst||0} zu langsam`:''}</p></div>`; };
      const csv=()=>{ const rows=[['datum','format','frage','option','anteil_prozent','stimmen','antworten_gesamt','zu_langsam']];
        l0.forEach(c=>{ const d=c.daten||{}, n=+c.n||0, w=c.wahl||{}; optsOf(c).forEach((t,i)=>rows.push([(c.live_ab||'').slice(0,10),T[c.typ]||c.typ,c.typ==='rc'?d.frage+' → '+d.option:d.frage||'',t,n?Math.round((+w[i]||0)*100/n):0,+w[i]||0,n,c.typ==='wb'?+c.verpasst||0:''])); });
        return 'data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n')); };
      if(only) return `<div class="row between" style="gap:8px;flex-wrap:wrap;margin:22px 0 12px"><h3 style="margin:0">Historie · ${T[only]||''}</h3><div class="row" style="gap:6px"><button class="btn sm" onclick="ZP.hiNeu()">Aktualisieren</button><a class="btn sm" download="historie-${only}.csv" href="${csv()}">Als CSV laden</a>${l0.length>l.length?`<button class="btn sm gold-b" onclick="ZP.hiF('${only}');D.mkTab='hi';render();scrollTo(0,0)">Alle ${l0.length} ansehen</button>`:''}</div></div>
        ${l.map(card).join('')||'<div class="card"><div class="empty">Noch keine Ergebnisse. Sobald eine Karte live war, steht sie hier mit Prozenten.</div></div>'}`;
      return `<div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:14px"><div class="row" style="gap:6px;flex-wrap:wrap">${chip('alle','Alle')}${chip('wb','Wisch-Battle')}${chip('uf','Umfrage')}${chip('rc','Rate die Community')}</div>
        <div class="row" style="gap:6px"><button class="btn sm" onclick="ZP.hiNeu()">Aktualisieren</button><a class="btn sm" download="mitmach-historie.csv" href="${csv()}">Als CSV laden</a></div></div>
        ${l.map(card).join('')||'<div class="card"><div class="empty">Noch keine Ergebnisse. Sobald eine Karte live war, steht sie hier.</div></div>'}`;
    }
    function rcPage(){ const l=(D.mkz||[]).filter(c=>c.typ==='rc'), live=l.find(c=>c.status==='live'), d=(live&&live.daten)||{};
      return `<div class="card" style="margin-bottom:16px"><h3>So funktioniert „Rate die Community“</h3><p style="font-size:13.5px;margin:0">Diese Karte baut sich jeden Tag von selbst. Salesplace nimmt ein echtes Ergebnis aus einer gelaufenen Umfrage oder einem Wisch-Battle (mindestens 10 Stimmen) und fragt: „Wie viel Prozent haben X gewählt?“ Die Mitglieder tippen auf 0–25 %, 26–50 %, 51–75 % oder 76–100 % und sehen danach das echte Ergebnis. Du musst hier nichts einstellen. Je mehr Umfragen und Wisch-Battles laufen, desto mehr Stoff gibt es.</p></div>
        <div class="card"><h3>Heute live</h3>${live?`<p style="font-weight:600;margin:0">Wie viel % haben bei „${esc(d.frage)}“ „${esc(d.option)}“ gewählt?</p><p class="muted" style="font-size:12.5px;margin-top:6px">Echt: ${+d.wert||0} % von ${+d.n||0} Stimmen · bisher ${live.antworten||0} Tipps</p>`
          :'<div class="empty">Gerade keine Karte. Sie startet automatisch, sobald eine Umfrage oder ein Wisch-Battle mit mindestens 10 Stimmen fertig ist.</div>'}</div>`; }
    const _mx54=PAGES.mitmachx;
    PAGES.mitmachx=function(){ const t=D.mkTab||'dc';
      if(t==='sd'){ D.mkTab='dc'; return PAGES.mitmachx(); }
      if(t!=='rc'&&t!=='hi'){ let h=_mx54.apply(this,arguments);
        if(typeof h==='string') h=h.replace(/Etwa jeder 15\. Inhalt im Feed und im Player ist eine Mitmach-Karte\./,'Etwa jeder 15. Inhalt im Feed ist eine Mitmach-Karte, im Wechsel: Daily Close → Wisch-Battle → Umfrage → Rate die Community (baut sich selbst aus echten Ergebnissen).');
        if(typeof h==='string'&&(t==='wb'||t==='uf')) h+=hiPage(t,10);
        return h; }
      D.mkTab='gr'; let h; try{ h=_mx54.apply(this,arguments); } finally{ D.mkTab=t; }
      if(typeof h!=='string') return h;
      h=h.replace(/<p class="sub">[\s\S]*?<\/p>/,t==='hi'?'<p class="sub">Alle Ergebnisse von Wisch-Battles, Umfragen und Rate die Community: wie viel Prozent sich wofür entschieden haben, wie viele mitgemacht haben und wie viele beim Wisch-Battle zu langsam waren.</p>':'<p class="sub">Rate die Community läuft automatisch, du musst nichts einstellen.</p>');
      const k='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:16px">', i=h.indexOf(k); if(i<0) return h;
      const e=h.indexOf('</div>',i)+6;
      const tabs=Object.keys(MKZ).map(x=>`<button class="btn sm ${x===t?'gold-b':''}" onclick="D.mkTab='${x}';D.mkEdit=null;render()">${MKZ[x]}</button>`).join('');
      return h.slice(0,i)+k+tabs+'</div>'+(t==='hi'?hiPage():rcPage()); };
  }catch(e){ console.warn('r54 mitmach',e); }

  try{
    const LB={nur:undefined};
    async function lbNurLaden(){ try{ const r=await api('settings?select=value&key=eq.laufband'); const v=r&&r[0]&&r[0].value; LB.nur=!!(v&&v.nur_hinweise); LB.v=v||{}; }catch(e){ LB.nur=false; LB.v={}; } if(route()==='laufband') render(); }
    ZP.lbNur=async(on,el)=>{ el.disabled=true; try{ const v=Object.assign({aktiv:true},LB.v||{},{nur_hinweise:!!on}); await setKey('laufband',v); LB.v=v; LB.nur=!!on; if(typeof D==='object') D.lbAn=v.aktiv!==false;
        toast(on?'Es laufen jetzt nur noch Hinweise':'Angebote laufen wieder mit'); }catch(e){ el.checked=!on; toast('Hat nicht geklappt'); } el.disabled=false; render(); };
    // „Laufband an/aus“ darf den Hinweis-Schalter nicht überschreiben
    if(typeof lbSet==='function'){ lbSet=async function(on,el){ el.disabled=true; try{ const v=Object.assign({},LB.v||{},{aktiv:!!on}); await setKey('laufband',v); LB.v=v; D.lbAn=!!on; toast(on?'Laufband ist wieder an':'Laufband ist aus – in der App ausgeblendet'); }catch(e){ el.checked=!on; } el.disabled=false; render(); }; }
    // Art je Eintrag nachladen (Spalte „art“ aus Runde 54)
    async function artLaden(){ try{ const r=await api('ticker?select=id,art'); LB.art={}; (r||[]).forEach(x=>LB.art[x.id]=x.art); }catch(e){ LB.art={}; } if(route()==='laufband') render(); }
    const isH=t=>LB.art&&LB.art[t.id]==='hinweis';
    ZP.hwNeu=id=>{ const t=(D.ticker||[]).find(x=>x.id===id)||{title:'',offer:'',link:''};
      openModal(`<h3 style="font-size:18px">${id?'Hinweis bearbeiten':'Neuer Hinweis'}</h3><p class="muted" style="font-size:12.5px;margin-top:4px">Hinweise laufen ohne „Anzeige“-Schild. Ohne Link sind sie nicht anklickbar.</p>
        <div class="grid" style="gap:12px;margin-top:12px"><label class="f">Text<input class="in" id="hT" maxlength="120" value="${esc(t.title)}" placeholder="z. B. Neu: Rate die Community im Feed"></label>
        <label class="f">Zusatz in Gold (optional)<input class="in" id="hO" maxlength="60" value="${esc(t.offer||'')}" placeholder="z. B. Jetzt mitmachen"></label>
        <label class="f">Link (optional)<input class="in" id="hL" type="url" value="${esc(t.link||'')}" placeholder="https://… oder leer lassen"></label>
        <div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">Abbrechen</button><button class="btn gold-b" onclick="ZP.hwSave(${id||0},this)">Speichern</button></div></div>`); };
    ZP.hwSave=async(id,b)=>{ const v={title:$('hT').value.trim(),offer:$('hO').value.trim(),art:'hinweis'}; let L=$('hL').value.trim(); if(L&&!/^https?:\/\//i.test(L)) L='https://'+L;
      if(L&&!/^https?:\/\/[^\s"<>]+\.[^\s"<>]+$/i.test(L)) return toast('Der Link sieht nicht richtig aus'); v.link=L||null; if(!v.title) return toast('Bitte einen Text eingeben');
      b.disabled=true;
      try{ if(id){ await api(`ticker?id=eq.${id}`,{method:'PATCH',body:v}); Object.assign(D.ticker.find(x=>x.id===id),{title:v.title,offer:v.offer,link:v.link||''}); }
        else { const [r]=await api('ticker',{method:'POST',prefer:'return=representation',body:{...v,partner:'',price:0,active:true,sort:D.ticker.length+1}});
          D.ticker.push({id:r.id,title:r.title,offer:r.offer||'',partner:'',price:0,until:'',on:r.active,sort:r.sort,link:r.link||''}); }
        LB.art=undefined; closeModal(); render(); toast('Gespeichert – ist live'); }catch(e){ b.disabled=false; toast('Hat nicht geklappt. Ist Runde 54 ausgeführt?'); } };
    const _lb=PAGES.laufband;
    PAGES.laufband=function(){ let h=_lb.apply(this,arguments); if(typeof h!=='string') return h;
      if(LB.nur===undefined){ LB.nur=null; lbNurLaden(); } if(LB.art===undefined){ LB.art=null; artLaden(); }
      h=h.replace('<button class="btn gold-b" onclick="editTick()">+ Angebot</button>','<div class="row" style="gap:8px"><button class="btn" onclick="ZP.hwNeu()">+ Hinweis</button><button class="btn gold-b" onclick="editTick()">+ Angebot</button></div>');
      const sw=`<div class="card row between" style="margin-bottom:16px;${LB.nur?'border-color:var(--gold)':''}"><div><b style="font-size:15px">Nur Hinweise laufen lassen</b><div class="muted" style="font-size:12.5px">${LB.nur?'Angebote sind gerade pausiert. In der App laufen nur die Hinweise, die Leiste heißt dann „Hinweise“.':'An = Angebote pausieren, nur Hinweise (z. B. „Lade deine Freunde ein …“) laufen durch.'}</div></div><label class="switch"><input type="checkbox" ${LB.nur?'checked':''} ${LB.nur===null?'disabled':''} onchange="ZP.lbNur(this.checked,this)"><span></span></label></div>`;
      h=h.replace('<div class="card" style="margin-bottom:16px"><h3>Live-Vorschau</h3>',sw+'<div class="card" style="margin-bottom:16px"><h3>Live-Vorschau</h3>');
      if(LB.art) (D.ticker||[]).forEach(t=>{ if(!isH(t)) return;
        h=h.replace(`onclick="editTick(${t.id})"`,`onclick="ZP.hwNeu(${t.id})"`);
        h=h.replace(`<td><b>${esc(t.title)}</b>`,`<td><span class="pill" style="margin-right:6px">Hinweis</span><b>${esc(t.title)}</b>`); });
      return h; };
  }catch(e){ console.warn('r54 laufband',e); }

  /* ===== r61 · Preisstaffel nach aktiven Nutzern, Preis je Mitglied, neues Angebot 3 Tage nach Testende (26.12.2026) ===== */
  try{
    D.pr61=undefined;
    const pLoad=async()=>{ D.pr61=null; try{ D.pr61=await RPC('preis_admin'); }catch(e){ D.pr61={ok:false}; } if(['member','einstellungen'].includes(route())) render(); };
    const holen=()=>{ if(D.pr61===undefined) setTimeout(pLoad,0); return D.pr61; };
    ZP.p61=()=>{ D.pr61=undefined; render(); };
    const karte=lang=>{ const p=holen();
      if(!p) return '<div class="card" style="margin-bottom:14px"><h3>Plan-Preise</h3><p class="muted">Lädt …</p></div>';
      if(!p.ok) return '<div class="card" style="margin-bottom:14px"><h3>Plan-Preise</h3><p class="muted">Fehlt noch: salesplace-runde61-preisstaffel.sql in Supabase ausführen.</p></div>';
      const s=(p.stufen||[]).find(x=>x.stufe===p.stufe)||{};
      return `<div class="card" style="margin-bottom:14px"><div class="row between" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">Plan-Preise: Stufe ${p.stufe} von 4</h3><button class="btn sm" onclick="ZP.p61()">Aktualisieren</button></div>
        <p style="margin:8px 0 0;font-size:14px"><b>${num(p.aktive)}</b> aktive Nutzer · Plus <b>${eur(s.plus)}</b>, Premium <b>${eur(s.premium)}</b> im Monat · ${p.plaetze==null?'höchste Stufe erreicht':`noch <b>${num(p.plaetze)}</b> Plätze bis zur nächsten Stufe`}</p>
        <p class="muted" style="font-size:12.5px;margin:4px 0 0">Aktiv heißt: in den letzten 30 Tagen in der App angemeldet. Partner und Testkonten${+p.testkonten?` (${num(p.testkonten)})`:''} zählen nicht. Die Stufe steigt nur.</p>
        ${lang?`<div class="tw" style="margin-top:10px"><table><thead><tr><th>Stufe</th><th>Aktive Nutzer</th><th>Plus Monat / Jahr</th><th>Premium Monat / Jahr</th></tr></thead><tbody>${(p.stufen||[]).map(x=>`<tr${x.stufe===p.stufe?' style="font-weight:700"':''}><td>${x.stufe}${x.stufe===p.stufe?' (jetzt)':''}</td><td>${x.bis?`${num(x.ab)} bis ${num(x.bis-1)}`:`ab ${num(x.ab)}`}</td><td>${eur(x.plus)} / ${eur(x.plus_jahr)}</td><td>${eur(x.premium)} / ${eur(x.premium_jahr)}</td></tr>`).join('')}</tbody></table></div>`:''}</div>`; };
    const preisTxt=m=>{ const jetzt=Date.now();
      if(m.partner_id) return 'Partner, gratis';
      if(m.premium_lebenslang) return 'Premium lebenslang, gratis';
      if(m.preis_seit) return `${m.preis_plan==='premium'?'Premium':'Plus'} · ${eur(m.preis)} / ${m.zahlweise==='jaehrlich'?'Jahr':'Monat'}`;
      if(m.abo_test) return 'Premium-Test, gratis';
      if(m.abo_tag_bis&&Date.parse(m.abo_tag_bis)>jetzt) return '24 Stunden gewonnen, gratis';
      if(m.abo==='dayone') return 'Day One gratis, danach aktueller Preis';
      if(m.abo==='basic') return 'Basic, kostenlos';
      return (m.abo==='premium'?'Premium':'Plus')+', kein Preis gespeichert'; };
    const _m61=PAGES.member;
    PAGES.member=function(){ let h=_m61.apply(this,arguments); if(!D.members) return h;
      const m=D.members.find(x=>x.id===mbSel);
      if(m){ const z=(l,v)=>`<div class="row between" style="padding:8px 0;border-top:1px solid var(--line)"><span class="muted">${l}</span><span style="text-align:right">${v}</span></div>`;
        const k='<div class="row between" style="padding:8px 0;border-top:1px solid var(--line)"><span class="muted">Punkte diesen Monat</span>';
        const extra=z('Plan-Preis',esc(preisTxt(m)))+('testkonto' in m?z('Testkonto (zählt nicht als aktiver Nutzer)',`<label class="switch"><input type="checkbox" ${m.testkonto?'checked':''} onchange="ZP.testkonto(${m.id},this)"><span></span></label>`):'');
        return h.replace(k,()=>extra+k)
          .replace('<option value="tag14"','<option value="angebot"').replace('Test: Tag 14 (Angebot 24 h)','Test: Angebot 3 Tage nach Testende (Gratis-Monat)</option><option value="hinweis">Test: 3 Tage nach Testende (unter 50 Plätze, Testkonto)'); }
      h=h.replace('<th>Mahnungen</th>','<th>Mahnungen</th><th>Plan-Preis</th>').replace('colspan="9"','colspan="10"')
        .replace(/(onclick="mbSel=(\d+);render\(\)">[\s\S]*?<td>\d+\/3<\/td>)/g,(x,a,id)=>{ const y=D.members.find(q=>q.id===+id); return a+`<td class="muted" style="font-size:12.5px">${y?esc(preisTxt(y)):''}</td>`; });
      const i=h.indexOf('<div class="card tw">'); return i<0?h:h.slice(0,i)+karte(false)+h.slice(i); };
    ZP.testkonto=async(id,el)=>{ el.disabled=true; await mbSet(id,{testkonto:el.checked},el.checked?'Zählt nicht mehr mit':'Zählt wieder mit'); D.pr61=undefined; };
    /* Test-Zustände: Tag 14 gibt es nicht mehr, das Angebot kommt 3 Tage nach Testende */
    const _p61=mbAboPatch; mbAboPatch=function(v){ const t=d=>new Date(Date.now()+d*864e5).toISOString(), neu=(D.members||[]).some(m=>'angebot_art' in m);
      if(v==='angebot'||v==='hinweis') return {abo:'basic',abo_test:false,test_bis:t(-3-1/1440),angebot_ab:t(-1/1440),angebot_bis:t(1),eingefroren:true,...(neu?{angebot_art:v==='hinweis'?'hinweis':'gratis'}:{}),...(neu&&v==='hinweis'?{testkonto:true}:{})};
      const r=_p61.apply(this,arguments); if(neu) r.angebot_art=null; return r; };
    /* Einstellungen: Plan-Preise nicht mehr von Hand, sondern nach Stufe */
    const _e61=PAGES.einstellungen;
    PAGES.einstellungen=function(){ let h=_e61.apply(this,arguments);
      ['plus','plusY','premiumM','premiumY'].forEach(k=>{ h=h.replace(new RegExp(`<label class="f">[^<]*<div class="row" style="flex-wrap:nowrap"><input class="in" type="number" step="0\\.01" data-k="${k}"[\\s\\S]*?</label>`),''); });
      return h.replace('<div class="card"><h3>Pläne</h3>','<div class="card"><h3>Umsatzsteuer</h3>').replace('<div class="grid g2">',()=>karte(true)+'<div class="grid g2">'); };
  }catch(e){ console.warn('r61',e); }

  /* ===== r64 · Pläne & Zahlungen (Polar), Kündigungen, Widerrufe, Forum-Fragen löschen (27.12.2026) ===== */
  try{
    D.bz=undefined; D.bzP=undefined; D.fsp=undefined;
    const FEHLT='Fehlt noch: salesplace-runde64-bezahlung-plaene.sql in Supabase ausführen.';
    const bzLoad=async()=>{ D.bz=null; try{ D.bz=await RPC('bezahl_admin'); }catch(e){ D.bz={ok:false}; } drawNav(); if(route()==='bezahlung') render(); };
    const bzFn=async a=>{ const r=await fetch(`${SB_URL}/functions/v1/bezahlung`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+await zToken(),'Content-Type':'application/json'},body:JSON.stringify({aktion:a})}); return r.json(); };
    const prLoad=async()=>{ D.bzP=null; try{ D.bzP=await bzFn('pruefen'); }catch(e){ D.bzP={ok:false}; } if(route()==='bezahlung') render(); };
    ZP.bzNeu=()=>{ D.bz=undefined; D.bzP=undefined; render(); };
    ZP.bzSchalter=async el=>{ const an=el.checked; el.disabled=true; let j=null; try{ j=await RPC('bezahl_schalter',{p_an:an}); }catch(e){} if(!j||!j.ok) toast(j&&j.grund==='fehlt'?'Geht noch nicht: Es fehlen Texte oder Produkte (siehe Liste)':'Hat nicht geklappt'); else toast(an?'Pläne können jetzt gebucht werden':'Verkauf ist aus'); D.bz=undefined; render(); };
    ZP.bzProdukte=async b=>{ b.disabled=true; b.textContent='Wird angelegt …'; let j=null; try{ j=await bzFn('einrichten'); }catch(e){} toast(j&&j.ok?`Fertig: ${j.produkte} Produkte in Polar${j.neu?`, ${j.neu} neu`:''}`:'Hat nicht geklappt: '+((j&&j.text)||'Funktion „bezahlung“ nicht erreichbar')); D.bz=undefined; D.bzP=undefined; render(); };
    ZP.bzErledigt=async(id,b)=>{ b.disabled=true; try{ await RPC('erklaerung_erledigt',{p_id:id}); toast('Erledigt'); }catch(e){ toast('Hat nicht geklappt'); } D.bz=undefined; render(); };
    if(!navItem('bezahlung')) NAV.push(['bezahlung','Pläne & Zahlungen','invoice',()=>((D.bz||{}).erklaerungen||[]).filter(e=>e.status!=='erledigt').length]);
    { const g=LAYOUT.find(x=>x[0]==='Geschäft'); if(g&&!g[1].includes('bezahlung')) g[1].unshift('bezahlung'); }
    const dz=x=>x?new Date(x).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–', d0=x=>x?new Date(x).toLocaleDateString('de-DE'):'–';
    const PN={plus:'Plus',premium:'Premium'}, ST={trialing:'startet später',active:'läuft',past_due:'Zahlung offen'};
    PAGES.bezahlung=function(){
      if(D.bz===undefined) setTimeout(bzLoad,0); if(D.bzP===undefined) setTimeout(prLoad,0);
      const b=D.bz, p=D.bzP, kopf=`<div class="row between"><div><h1 class="h1">Pläne & Zahlungen</h1><p class="sub">Verkauf über Polar, Verträge, Kündigungen und Widerrufe.</p></div><button class="btn sm" onclick="ZP.bzNeu()">Aktualisieren</button></div>`;
      if(!b) return kopf+'<div class="card"><p class="muted">Lädt …</p></div>'; if(!b.ok) return kopf+`<div class="card"><p class="muted">${FEHLT}</p></div>`;
      const R=(p&&p.rechte)||{}, alle=p&&p.ok&&Object.values(R).every(Boolean), z=(ok,t,h)=>`<div class="row" style="gap:10px;padding:9px 0;border-top:1px solid var(--line);flex-wrap:nowrap;align-items:flex-start"><span class="pill ${ok?'p-ok':'p-warn'}" style="min-width:66px;justify-content:center">${ok===null?'…':ok?'Fertig':'Fehlt'}</span><div><b style="font-size:14px">${t}</b>${ok?'':`<div class="muted" style="font-size:12.5px">${h}</div>`}</div></div>`;
      const RN={produkte:'Products',vertraege:'Subscriptions',zahlungen:'Orders',erstattungen:'Refunds',rabatte:'Discounts'}, fehl=Object.keys(R).filter(k=>!R[k]).map(k=>RN[k]).join(', ');
      const V=b.vertraege||[], K=b.erklaerungen||[], offen=K.filter(e=>e.status!=='erledigt');
      return kopf+`${b.sandbox?'<div class="card" style="margin-bottom:14px;border-color:var(--gold)"><b>Testmodus:</b> Polar läuft in der Sandbox. Es fließt kein echtes Geld.</div>':''}
        <div class="card" style="margin-bottom:14px"><div class="row between"><div><h3 style="margin:0">Pläne verkaufen</h3><p class="muted" style="font-size:12.5px;margin:4px 0 0">${b.bereit?'An. Mitglieder können Plus und Premium buchen.':'Aus. In der App steht, dass Pläne in Kürze buchbar sind.'}</p></div><label class="switch"><input type="checkbox" ${b.an?'checked':''} onchange="ZP.bzSchalter(this)"><span></span></label></div>
          <div style="margin-top:12px">${z(b.agb,'AGB stehen in der Zentrale','Unter Einstellungen → Rechtstexte einfügen, ohne „Entwurf“ und ohne offene Stellen in [[ ]].')}${z(b.widerruf,'Widerrufsbelehrung steht in der Zentrale','Unter Einstellungen → Rechtstexte einfügen, ohne „Entwurf“ und ohne offene Stellen in [[ ]].')}
          ${z(p?!!(p.ok&&p.token&&alle):null,'Polar-Schlüssel mit allen Rechten',p&&p.ok?(p.token?`Diese Rechte fehlen im Schlüssel: ${fehl}`:'In Supabase das Secret POLAR_TOKEN eintragen.'):'Funktion „bezahlung“ in Supabase anlegen.')}
          ${z(p?!!(p.ok&&p.webhook):null,'Rückmeldung von Polar (Webhook)','In Supabase das Secret POLAR_WEBHOOK_SECRET eintragen.')}
          ${z(p?!!(p.ok&&p.mail):null,'Mailversand','In Supabase fehlen SMTP_USER und SMTP_PASS.')}
          ${z(b.produkte,'16 Produkte und Partner-Rabatt in Polar','Unten auf „Produkte anlegen“ tippen.')}</div>
          <div class="row" style="justify-content:space-between;margin-top:12px;gap:10px;flex-wrap:wrap"><span class="muted" style="font-size:12.5px">Letzte Meldung von Polar: ${dz(b.webhook_at)}${+b.webhook_fehler?` · <b style="color:#B42318">${b.webhook_fehler} nicht verarbeitet</b>`:''}</span><button class="btn sm" onclick="ZP.bzProdukte(this)">${b.produkte?'Produkte prüfen':'Produkte anlegen'}</button></div></div>
        <div class="card" style="margin-bottom:14px"><h3>Kündigungen und Widerrufe ${offen.length?`<span class="pill p-warn">${offen.length} offen</span>`:''}</h3>
          ${K.map(e=>`<div style="padding:11px 0;border-top:1px solid var(--line)"><div class="row between" style="gap:10px"><b>${e.art==='widerruf'?'Widerruf':'Kündigung'} · ${esc(e.name)}</b><span class="pill ${e.status==='erledigt'?'p-ok':'p-warn'}">${{offen:'läuft',erledigt:'erledigt',pruefen:'bitte prüfen'}[e.status]}</span></div>
            <div class="muted" style="font-size:12.5px;margin-top:3px">${dz(e.created_at)} · ${esc(e.email)} · Vertrag: ${esc(e.vertrag)}${e.kuendigungsart==='ausserordentlich'?' · außerordentlich':''}${e.zum?` · gewünscht zum ${esc(e.zum)}`:''}${e.endet_at?` · endet ${d0(e.endet_at)}`:''}${e.erstattet!=null?` · erstattet ${eur(e.erstattet)}`:''}</div>
            ${e.grund?`<p style="font-size:13px;margin:4px 0 0">Grund: ${esc(e.grund)}</p>`:''}${e.hinweis?`<p style="font-size:13px;margin:4px 0 0">${esc(e.hinweis)}</p>`:''}${!e.mail_at?`<p style="font-size:13px;margin:4px 0 0;color:#B42318">Bestätigungsmail noch nicht raus${e.mail_fehler?': '+esc(e.mail_fehler):''}</p>`:''}
            ${e.status==='pruefen'?`<div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn sm" onclick="ZP.bzErledigt(${e.id},this)">Als erledigt markieren</button></div>`:''}</div>`).join('')||'<p class="muted">Noch keine.</p>'}</div>
        <div class="card tw"><h3>Verträge (${V.filter(v=>!v.beendet_at).length} laufen)</h3><table><thead><tr><th>Name</th><th>Plan</th><th>Preis</th><th>Stand</th><th>Seit</th><th>Nächste Abbuchung</th></tr></thead><tbody>${V.map(v=>`<tr><td><b>${esc(v.name||'Gelöscht')}</b></td><td>${PN[v.plan]}${v.naechster_plan&&v.naechster_plan!==v.plan?` → ${PN[v.naechster_plan]}`:''}</td><td>${eur(v.preis)} / ${v.zahlweise==='jaehrlich'?'Jahr':'Monat'}</td><td>${v.beendet_at?'beendet '+d0(v.beendet_at):v.gekuendigt_at?'gekündigt zum '+d0(v.endet_at):ST[v.status]||esc(v.status)}</td><td>${d0(v.abgeschlossen_at)}</td><td>${v.beendet_at||v.gekuendigt_at?'–':d0(v.bis)}</td></tr>`).join('')||'<tr><td colspan="6" class="muted">Noch keine Verträge.</td></tr>'}</tbody></table></div>`; };

    /* Forum: eigene Fragen ansehen und löschen */
    const fLoad=async()=>{ D.fsp=null; try{ D.fsp=(await RPC('forum_sp_liste'))||[]; }catch(e){ D.fsp={fehlt:1}; } if(route()==='marktx') render(); };
    ZP.fspWeg=async(id,b)=>{ const f=(D.fsp||[]).find(x=>x.id===id); if(!f||!confirm(`Diese Frage aus dem Forum löschen?\n\n„${f.titel}“${+f.antworten?`\n\nDie ${f.antworten} Antworten verschwinden mit.`:''}`)) return; b.disabled=true;
      let j=null; try{ j=await RPC('forum_sp_loeschen',{p_id:id}); }catch(e){} toast(j&&j.ok?'Frage ist gelöscht':j&&j.grund==='challenge'?'Diese Frage gehört zur Start-Challenge und bleibt':'Hat nicht geklappt'); D.fsp=undefined; render(); };
    const _fq=fqSend; fqSend=async function(){ await _fq.apply(this,arguments); D.fsp=undefined; setTimeout(fLoad,0); };
    const _mx=PAGES.marktx; PAGES.marktx=function(){ let h=_mx.apply(this,arguments); if(D.fsp===undefined) setTimeout(fLoad,0); const l=D.fsp;
      const k=`<div class="card" style="max-width:640px;margin-top:14px"><h3>Deine Fragen als Salesplace</h3>${!l?'<p class="muted">Lädt …</p>':l.fehlt?`<p class="muted">${FEHLT}</p>`:l.map(f=>`<div class="row between" style="gap:12px;padding:10px 0;border-top:1px solid var(--line);flex-wrap:nowrap;align-items:flex-start"><div style="min-width:0"><b style="overflow-wrap:anywhere">${esc(f.titel)}</b><div class="muted" style="font-size:12.5px">${esc(f.kategorie||'')} · ${d0(f.created_at)} · ${+f.antworten===1?'1 Antwort':`${+f.antworten||0} Antworten`}</div></div>${f.challenge?'<span class="pill" title="Gehört zur Start-Challenge">Challenge</span>':`<button class="btn sm red" onclick="ZP.fspWeg(${f.id},this)">Löschen</button>`}</div>`).join('')||'<p class="muted">Noch keine Fragen.</p>'}</div>`;
      return h+k; };
    setTimeout(bzLoad,1500);
  }catch(e){ console.warn('r64',e); }

  /* ===== r67 · Zentrale aufgeräumt (27.12.2026) =====
     Nur Darstellung: Jede Seite wird wie bisher gebaut und danach sortiert. Alle Felder bleiben in der Seite,
     Eingeklapptes und andere Tabs sind nur ausgeblendet. So speichern alle Knöpfe weiter alles.
     Geht beim Sortieren etwas schief, erscheint die Seite wie vorher. */
  try{
    const st67=document.createElement('style');
    st67.textContent=`
    @media(min-width:821px){.main{padding:18px 24px 40px}}
    .main .h1{font-size:24px}
    .main .sub{margin:2px 0 12px;font-size:13px}
    .main .card{padding:12px 14px}
    .main .card.tw{padding:0} .main .card.tw>h3{padding:12px 14px 0}
    .main .card h3{font-size:14px;margin-bottom:8px}
    .main .card[style*="margin-top:16px"],.main .grid[style*="margin-top:16px"]{margin-top:10px!important}
    .main .card[style*="margin-top:14px"],.main .grid[style*="margin-top:14px"]{margin-top:10px!important}
    .main .card[style*="margin-bottom:16px"],.main .grid[style*="margin-bottom:16px"],.main .card[style*="margin-bottom:14px"]{margin-bottom:10px!important}
    .main>.row[style*="margin-bottom:16px"]{margin-bottom:10px!important}
    .main>.card+.card{margin-top:10px}
    .main .grid{gap:10px}
    .main .item{padding:8px 0;gap:10px}
    .main .tabs{margin-bottom:10px} .main .tabs button{padding:5px 12px}
    .main th{padding:7px 12px} .main td{padding:7px 12px}
    .main .empty{padding:16px}
    .main .ico{width:30px;height:30px}
    .main .kpi{padding:8px 14px} .main .kpi .l,.main .kpi .s{font-size:12px;line-height:1.3;margin-top:0} .main .kpi .v{font-size:23px;line-height:1.2;margin-top:1px}
    .main .zp-kpis{gap:10px;margin-bottom:10px}
    .zp-ex{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;margin:0 0 8px;font-size:12.5px;color:var(--muted)}
    .zp-ex.s{margin:2px 0 12px;font-size:13px}
    .row.between>div>.zp-ex{margin-bottom:4px}
    .zp-i summary{cursor:pointer;list-style:none;display:inline-block;font-size:12px;font-weight:600;color:var(--muted);white-space:nowrap}
    .zp-i summary::-webkit-details-marker{display:none}
    .zp-i summary:hover{color:var(--ink);text-decoration:underline}
    .zp-i[open]{flex-basis:100%}
    .zp-i>div{margin-top:4px;padding:8px 12px;border-radius:8px;background:var(--bg2);font-size:12.5px;line-height:1.5;color:var(--fg);max-width:760px}
    .zp-i>div p{margin:0 0 6px} .zp-i>div p:last-child{margin:0}
    .zp-hd{cursor:pointer;user-select:none}
    .zp-pf{display:inline-block;width:7px;height:7px;margin:0 4px 3px 10px;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .15s}
    .zp-zu .zp-pf{transform:rotate(-45deg)}
    .zp-zu>*:not(.zp-hd){display:none!important}
    .main .zp-zu h3,.main .zp-zu .zp-hd{margin:0!important}
    .main .zp-mehr{display:block;width:100%;margin-top:6px;padding:6px;border:0;border-top:1px solid var(--line);background:none;color:var(--deal);font-weight:600;font-size:12.5px;cursor:pointer}
    .main .zp-mehr:hover{text-decoration:underline}
    .zp-rest{display:none!important}
    .zp-top{align-items:start}
    .main .zp-eins{grid-template-columns:1fr!important}
    .zp-lage{display:flex;flex-wrap:wrap;align-items:center;gap:6px 22px} .zp-lage b{font-size:18px;font-weight:800;margin-right:4px}
    .zp-2sp{display:grid!important;grid-template-columns:1fr 1fr;gap:8px 14px!important;align-items:end}
    .zp-2sp>label{min-width:0!important} .zp-2sp .in{width:100%!important;margin-top:3px} .zp-2sp>button{justify-self:end;grid-column:1/-1}
    .zp-wahl>div{display:flex;align-items:center;gap:10px;margin:0 0 5px!important} .zp-wahl>div>.row{display:contents}
    .zp-wahl .row>span:first-child{width:66px;font-size:13px} .zp-wahl .bar{order:1;flex:1;margin:0!important} .zp-wahl .row>span:last-child{order:2;width:84px;text-align:right;font-size:12.5px}
    .main .zp-akt .item{padding:1px 0!important;align-items:center} .main .zp-akt .zp-mehr{margin-top:2px;padding:4px 0 0} .zp-akt .ico{width:22px!important;height:22px!important} .zp-akt .ico svg{width:12px;height:12px}
    .zp-akt .item>div:last-child{flex:1;min-width:0;display:flex;justify-content:space-between;gap:10px;align-items:baseline} .zp-akt .item>div:last-child>div:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .zp-akt .item .muted{white-space:nowrap}
    @media(max-width:560px){.zp-2sp{grid-template-columns:1fr}}`;
    document.head.appendChild(st67);

    const Z={ mehr:{}, info:{}, neu:false };
    const auf=()=>LS.get('zp67_auf',{}), tabVon=(r,std)=>LS.get('zp67_tab',{})[r]||std;
    const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
    const el=(tag,cls,html)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };

    /* 1) Erklärtexte: [Anfang des Textes, kurze Zeile, 1 = kurze Zeile sagt schon alles]. Der ganze Text steht unverändert im ⓘ. */
    const KURZ=[
      [/^Die Zentrale prüft automatisch Support/,'Was gerade wichtig ist. Wird alle 15 Minuten geprüft.'],
      [/^Launch-Datum, Liftoff-Abzeichen/,'Auslosung, Teilnehmer und Launch.',1],
      [/^Ab dem Startdatum läuft die 14-Tage-Challenge/,''],
      [/^Make liest alle 15 Minuten/,'Diese beiden Werte trägst du einmal in Make ein.'],
      [/^Im Lostopf ist, wer in der App/,'1 bis 10 Lose pro Person.'],
      [/^Ein Preis pro Zeile/,'Ein Preis pro Zeile.'],
      [/^Jeder Affiliate bekommt einen eigenen Link/,'Eigener Link je Affiliate, 25 % im ersten Jahr, danach 10 %.'],
      [/^Provision geschätzt mit dem gespeicherten Preis/,'Provision ist geschätzt, bis echte Zahlungen laufen.'],
      [/^Höchstens 5 Partner\./,'Profile, Freigaben und Provision. Änderungen gehen erst nach deiner Freigabe live.'],
      [/^Am 1\. jedes Monats steht hier/,t=>'Überweise bis zum 10.'+((t.match(/Zum 1\. .*zusammen\./)||[''])[0]).replace(/^Z/,' Z')],
      [/^In der App erscheinen nur aktive Partner/,'In der App stehen nur aktive Partner mit fertigem Profil.'],
      [/^Der Partner lädt seine Gäste selbst/,'Der Partner lädt seine Gäste selbst ein.'],
      [/^Beiträge über Salesplace gibst du innerhalb/,'Gib Beiträge innerhalb von 2 Werktagen frei.'],
      [/^Buchungen vermittelter Kunden/,'Buchungen vermittelter Kunden, 10 % Vermittlungsprovision.'],
      [/^15 Minuten vor Start erscheint in der App/,'Ein Balken in der App zeigt jeden Call ab 15 Minuten vor Start.'],
      [/^Member bewerben sich in der App/,'Annehmen, anrufen, Termin anlegen.'],
      [/^Einwand-Battle, Streak und Push-Mitteilungen steuern/,'Änderungen gelten nach „Speichern“ sofort in der App.',1],
      [/^Ablauf: Um \d+ Uhr geht der nächste/,t=>'Jeden Tag um '+(t.match(/Um (\d+) Uhr/)||[])[1]+' Uhr startet der nächste Einwand.'],
      [/^Standard: alles an\. Mitglieder können/,'Was du hier ausschaltest, verschwindet für alle.'],
      [/^Die KI schlägt beim Posten eine Kategorie vor/,'Falsche Kategorie? Hier mit einem Klick ändern.'],
      [/^Diese Kategorien wählen Mitglieder/,'Reihenfolge wie in der App.'],
      [/^Symbol · Name · kurze Beschreibung/,'Symbol, Name, kurze Beschreibung.'],
      [/^Erscheinen nur, solange sie laufen/,'Erscheinen nur zwischen Start und Ende.'],
      [/^Antworten, Likes, Stimmen und Streak laufen/,'Push kommt vorerst nur, solange die App offen ist.'],
      [/^Etwa jeder 15\. Inhalt/,'Jeden Tag um 0 Uhr rückt pro Format die nächste Karte nach.'],
      [/^Alle Ergebnisse von Wisch-Battles/,'So haben die Mitglieder entschieden.'],
      [/^Die Mitglieder wischen nach rechts/,'Rechts heißt „Würde ich“, links „Würde ich nicht“.'],
      [/^Willkommens-Lauf am ersten Tag und jeden Freitag/,'Ein Lauf am ersten Tag, danach jeden Freitag ab 8 Uhr.'],
      [/^Jeden Freitag ab 8 Uhr einen Lauf/,'Jeden Freitag, dazu einmal am ersten Tag.'],
      [/^Das Gewicht bestimmt, wie oft/,'Höheres Gewicht heißt höhere Chance.'],
      [/^Punkte pro Aktion, Medaillen und Partner-Call/,'Änderungen gelten sofort für neue Aktionen.'],
      [/^Für Mitglieder im Unterstützungsteam/,'Für Mitglieder im Unterstützungsteam.'],
      [/^Gibt es ab 1 Verbesserungsvorschlag/,'Für einen Vorschlag, den ihr umsetzt.'],
      [/^Jeder geschaffte Tag \(2 von 2/,t=>(t.match(/bringt (\d+ Punkte)/)||['','Punkte'])[1]+' pro geschafftem Tag, dazu Meilensteine.'],
      [/^Für Morgen-Calls, Vorträge, Battle-Finale/,'Für alles, was die App noch nicht selbst erkennt.'],
      [/^Mitglieder buchen einen freien Termin/,'Gutscheine gelten 6 Monate.'],
      [/^Limit leer = kein Limit/,'Limit leer heißt kein Limit.'],
      [/^„Grenze“ = ab wann/,'Ab der Grenze gibt es die Medaille.'],
      [/^Alles, was Mitglieder in der App melden/,'Entferne den Inhalt oder ignoriere die Meldung.',1],
      [/^Wer wen in der App blockiert hat/,'Wer wen blockiert hat.'],
      [/^Der Rang richtet sich nach der Erfahrung/,'Der Rang steigt automatisch mit den Nachweisen.'],
      [/^Alle Anfragen von Membern und Auftraggebern/,'Anfragen von Mitgliedern und Auftraggebern.'],
      [/^Alle registrierten Auftraggeber/,'Umsätze, Gebühren und Jobs.'],
      [/^Schreib Rechnungen, markiere/,'Rechnungen schreiben, Zahlungen markieren, exportieren.',1],
      [/^Jeder auf der Warteliste bekommt/,'Ein persönlicher Link pro Person, nur einmal gültig.'],
      [/^Ein Mitglied hat 3 geworbene/,'Auszahlen oder 6 Monate Premium zuordnen.'],
      [/^Solange die Sperre an ist/,'Die App öffnet sich dann nur mit Passwort.'],
      [/^Gespeichert wird nur ein Prüfwert/,'Ein neues Passwort meldet alle Geräte ab.'],
      [/^Aktiv heißt: in den letzten 30 Tagen/,'Die Stufe steigt nur.'],
      [/^Formatierung: Zeile mit/,'Leeres Feld heißt: Standardtext oder ausgeblendet.'],
      [/^Im Forum als Salesplace Fragen/,'Fragen als Salesplace stellen.',1],
      [/^Zum Start stellst du die ersten/,'']
    ];
    const info=(key,html)=>`<details class="zp-i" data-i="${key}" ${Z.info[key]?'open':''}><summary>ⓘ So funktioniert’s</summary><div>${html}</div></details>`;
    function kuerzen(root,r){
      root.querySelectorAll('p.sub,p.muted,.demo').forEach(p=>{
        const t=norm(p.textContent), k=KURZ.findIndex(x=>x[0].test(t)); if(k<0) return;
        const s=typeof KURZ[k][1]==='function'?KURZ[k][1](t):KURZ[k][1];
        p.replaceWith(el('div','zp-ex'+(p.classList.contains('sub')?' s':''),(s?`<span>${esc(s)}</span>`:'')+(KURZ[k][2]?'':info(r+k,p.innerHTML))));
      });
    }

    /* 3) Selten genutzte Karten: zu, bis man auf die Kopfzeile klickt. Der Zustand bleibt gespeichert. */
    const ZU=['Kommentar-Prüfung über Make','So richtest du den Stream ein','Beendete Partnerschaften','Gebühren','Verbindung','Rechtstexte','Streak & Flammen-Ring','Push-Mitteilungen','Feed-Kategorien','Punkte pro Aktion','Medaillen'];
    const titel=c=>{ const h=c.querySelector('h3'); return h&&(h.parentElement===c||(h.closest('.card')===c&&c.firstElementChild.contains(h)))?norm(h.textContent):''; };
    const karte=(root,t)=>[...root.querySelectorAll('.card')].find(c=>titel(c)===t);
    function klappen(root){
      root.querySelectorAll('.card').forEach(c=>{ const t=titel(c); if(!ZU.includes(t)) return;
        const h=c.querySelector('h3'), kopf=h.parentElement===c?h:c.firstElementChild, offen=!!auf()[t];
        h.append(el('span','zp-pf')); kopf.classList.add('zp-hd'); kopf.dataset.k=t; kopf.setAttribute('role','button'); kopf.setAttribute('tabindex','0'); kopf.setAttribute('aria-expanded',offen);
        c.classList.toggle('zp-zu',!offen); });
    }
    const klapp=(kopf,an)=>{ const c=kopf.closest('.card'), offen=an===undefined?c.classList.contains('zp-zu'):an; c.classList.toggle('zp-zu',!offen); kopf.setAttribute('aria-expanded',offen); const a=auf(); a[kopf.dataset.k]=offen; LS.set('zp67_auf',a); };
    document.addEventListener('click',e=>{ const k=e.target.closest&&e.target.closest('.zp-hd'); if(!k) return; const b=e.target.closest('button,a,input,select,label'); if(b&&k.contains(b)) return; klapp(k); });
    document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('zp-hd')){ e.preventDefault(); klapp(e.target); } });
    document.addEventListener('toggle',e=>{ const d=e.target; if(d.classList&&d.classList.contains('zp-i')&&d.isConnected) Z.info[d.dataset.i]=d.open; },true);
    window.addEventListener('hashchange',()=>{ Z.info={}; Z.mehr={}; Z.neu=false; });

    /* 4) Lange Listen: erst 5 Einträge */
    function liste(key,zeilen,nach){
      const rest=zeilen.slice(5); if(!rest.length) return;
      rest.forEach(z=>{ z.dataset.l=key; if(!Z.mehr[key]) z.classList.add('zp-rest'); });
      const b=el('button','zp-mehr',Z.mehr[key]?'Weniger anzeigen':`Alle ${zeilen.length} anzeigen`); b.type='button'; b.dataset.m=key; b.dataset.n=zeilen.length; b.setAttribute('onclick','ZP.mehr67(this)');
      (nach||zeilen[zeilen.length-1]).after(b);
    }
    ZP.mehr67=b=>{ const k=b.dataset.m, an=Z.mehr[k]=!Z.mehr[k]; document.querySelectorAll(`#main [data-l="${k}"]`).forEach(z=>z.classList.toggle('zp-rest',!an)); b.textContent=an?'Weniger anzeigen':`Alle ${b.dataset.n} anzeigen`; };

    /* 5 + 6) Tabs innerhalb einer Seite */
    function tabs(root,r,def,vor){
      let an=tabVon(r,def[0][0]); if(!def.some(d=>d[0]===an)) an=def[0][0];
      const leiste=el('div','tabs',def.map(([k,n])=>`<button type="button" class="${k===an?'on':''}" data-z="${k}" onclick="ZP.tab67('${r}','${k}')">${n}</button>`).join(''));
      const teile=def.map(([k,,karten])=>{ const d=el('div'); d.dataset.zt=k; if(k!==an) d.hidden=true; karten.filter(Boolean).forEach(x=>d.append(x)); return d; });
      vor.after(leiste,...teile);
    }
    ZP.tab67=(r,k)=>{ const a=LS.get('zp67_tab',{}); a[r]=k; LS.set('zp67_tab',a); document.querySelectorAll('#main [data-zt]').forEach(d=>d.hidden=d.dataset.zt!==k); document.querySelectorAll('#main .tabs [data-z]').forEach(b=>b.classList.toggle('on',b.dataset.z===k)); };

    /* Suchtreffer in eingeklappten Karten, Listen oder anderen Tabs sichtbar machen */
    ZP.zeig67=e=>{ const t=e.closest('[data-zt]'); if(t&&t.hidden) ZP.tab67(route(),t.dataset.zt); const c=e.closest('.zp-zu'); if(c) klapp(c.querySelector('.zp-hd'),true); if(e.dataset.l&&!Z.mehr[e.dataset.l]) ZP.mehr67(document.querySelector(`#main [data-m="${e.dataset.l}"]`)); };

    const luft=(...k)=>k.filter(Boolean).forEach(c=>{ c.style.marginTop='0'; c.style.marginBottom='10px'; });
    const kopfEnde=root=>{ const h=root.querySelector('.h1'); let x=h; while(x.parentElement&&x.parentElement!==root) x=x.parentElement; const n=x.nextElementSibling; return x===h&&n&&n.matches('.sub,.zp-ex')?n:x; };

    const SEITE={
      dashboard(root){
        const w=karte(root,'Plan-Wahl auf der Warteliste'), a=karte(root,'Letzte Aktivitäten');
        if(w) w.classList.add('zp-wahl'); if(a){ a.classList.add('zp-akt'); liste('akt',[...a.querySelectorAll('.item')]); }
        if(w) w.parentElement.classList.add('zp-top');
      },
      einstellungen(root){
        const f=root.querySelector('[data-k="maxPerCountry"]'); if(f) f.closest('label').remove();   // Limit abgeschafft, der gespeicherte Wert bleibt unverändert
        root.querySelectorAll('.grid.g2').forEach(g=>{ if(g.querySelector(':scope>.card')) g.classList.add('zp-top'); });
      },
      member(root){
        const su=root.querySelector('input[placeholder^="Member suchen"]'); if(su){ const k=su.parentElement; k.style.flexWrap='nowrap'; k.querySelectorAll('button').forEach(b=>b.style.whiteSpace='nowrap'); k.closest('.row.between').style.marginBottom='10px'; }
        const c=[...root.querySelectorAll('.card')].find(x=>/^Plan-Preise/.test(titel(x))), p=D.pr61; if(!c||!p||!p.ok) return;
        const s=(p.stufen||[]).find(x=>x.stufe===p.stufe)||{};
        c.replaceWith(el('p','muted',`Stufe ${p.stufe} · Plus ${eur(s.plus)} · Premium ${eur(s.premium)}`)); root.querySelectorAll('p.muted').forEach(x=>{ if(/^Stufe \d/.test(x.textContent)) x.style.cssText='font-size:13px;margin:0 0 8px'; });
      },
      live(root){ const c=karte(root,'Nächste Termine'); if(c){ const t=c.querySelector('table'); if(t) liste('live',[...t.querySelectorAll('tbody tr')],t.parentElement); } },
      punktex(root){
        const k=t=>karte(root,t), geben=k('Punkte vergeben'), gut=k('Partner-Call-Gutscheine'), top=k('Top 10 diesen Monat'), letzte=k('Letzte Punkte'), regeln=k('Punkte pro Aktion'), med=k('Medaillen');
        if(!geben||!gut||!top||!letzte||!regeln||!med) return;
        const zeilen=c=>[...c.querySelectorAll(':scope>.row.between')]; liste('top',zeilen(top)); liste('letzte',zeilen(letzte)); liste('gut',[...gut.querySelectorAll('.item')]);
        regeln.innerHTML=regeln.innerHTML.replaceAll('vergibst du oben per Hand','vergibst du unter „Punkte vergeben“');
        const g1=geben.parentElement, g2=top.parentElement; g2.classList.add('zp-top'); geben.style.maxWidth='640px';
        const chal=[k('Start-Challenge: Belohnungen'),k('Start-Challenge')], hinweis=[...root.children].filter(x=>x.matches('.card')&&!titel(x));
        g2.style.marginBottom='10px';
        tabs(root,'punktex',[['uebersicht','Übersicht',[...hinweis,g2,gut,chal[1]]],['vergeben','Punkte vergeben',[geben]],['regeln','Regeln',[regeln,med,k('🔑 Abzeichen „Inner Circle“'),k('💡 Abzeichen „Helping Hand“'),chal[0]]]],kopfEnde(root));
        luft(gut,chal[1]); if(!g1.children.length) g1.remove();
      },
      feedx(root){
        const k=t=>karte(root,t), bat=k('Einwand-Battle'), str=k('Streak & Flammen-Ring'), push=k('Push-Mitteilungen'), sp=k('Salesplace-Beiträge'), fp=k('Beiträge der Mitglieder · Kategorien'), kz=k('Feed-Kategorien')||k('Feed-Kategorien bearbeiten');
        const sich=root.querySelector('button[onclick^="fxSave"]'); if(!bat||!str||!push||!sich) return;
        const save=sich.parentElement, note=[...root.children].find(x=>x.matches('.demo,.zp-ex')&&/Push/.test(x.textContent)), g=str.parentElement;
        /* Warteschleife: ab heute 5 Einwände, Gelaufene stecken in „Alle anzeigen“ */
        const q=[...bat.querySelectorAll('input[id^="bx-q"]')].map(i=>i.parentElement), alt=q.filter(z=>/^gelaufen/.test(norm(z.textContent)));
        liste('battle',[...q.filter(z=>!alt.includes(z)).slice(0,5),...q.filter(z=>!alt.includes(z)).slice(5),...alt],q[q.length-1]);
        if(q.length-alt.length<5) alt.forEach(z=>{ if(!z.dataset.l){ z.dataset.l='battle'; if(!Z.mehr.battle&&q.length>5) z.classList.add('zp-rest'); } });
        if(fp) liste('fposts',[...fp.querySelectorAll('.item')]);
        const s2=save.cloneNode(true), s3=save.cloneNode(true); [save,s2,s3].forEach(s=>s.style.marginTop='10px'); str.append(s2); push.append(s3);
        tabs(root,'feedx',[['battle','Einwand-Battle',[bat,save]],['feed','Feed',[sp,fp,str,kz]],['push','Push',[push,note]]],kopfEnde(root));
        luft(bat,sp,fp,str,kz,push); if(!g.children.length) g.remove();
      },
      mitmachx(root){
        const rc=karte(root,'So funktioniert „Rate die Community“'); if(rc){ const p=rc.querySelector('p'); rc.replaceWith(el('div','zp-ex',info('rc',p.innerHTML))); return; }
        const c=karte(root,'Live & Warteschlange'); if(!c) return; const form=[...c.parentElement.children].find(x=>x!==c&&x.matches('.card')); if(!form) return;
        const wq=[...c.querySelectorAll('.item')].filter(z=>[...z.querySelectorAll('.muted')].some(m=>/^Kommt (als Nächstes|in )/.test(norm(m.textContent)))); liste('mk',wq);
        const an=!!(D.mkEdit||Z.neu); form.dataset.f='1'; form.hidden=!an; c.parentElement.classList.toggle('zp-eins',!an); c.parentElement.classList.add('zp-top');
        if(!D.mkEdit){ const h=c.querySelector('h3'), z=el('div','row between'); h.replaceWith(z); h.style.margin='0'; z.style.marginBottom='8px'; z.append(h,el('button','btn sm'+(an?'':' gold-b'),an?'Formular schließen':'+ Neue Karte')); z.lastChild.type='button'; z.lastChild.setAttribute('onclick','ZP.neu67(this)'); }
      },
      gewinnspiel(root){
        const box=root.firstElementChild, k=t=>karte(root,t), launch=k('Launch'), make=k('Kommentar-Prüfung über Make'), tn=k('Teilnehmer'), aus=k('Auslosung'); if(!launch||!tn||!aus) return;
        const lr=launch.querySelector('#ln-start'); if(lr){ const r=lr.closest('.row'); r.classList.add('zp-2sp'); r.querySelectorAll('br').forEach(b=>b.remove()); }
        const n=tn.querySelector('.row[style*="gap:28px"]'), teile=n?[...n.children].map(d=>`<span><b>${d.querySelector('b').innerHTML}</b><span class="muted">${esc({'Lose gesamt':'Lose','Gewinner gezogen':'gezogen'}[norm(d.querySelector('.muted').textContent)]||norm(d.querySelector('.muted').textContent))}</span></span>`):[];
        const A=D.gwA, st=[...aus.children].find(x=>/border-bottom/.test(x.getAttribute('style')||'')&&x.querySelector('b')), okA=A&&A.text_stand==='ok';
        if(A&&A.gewinner&&teile[3]) teile[3]=`<span><b>${A.gewinner.filter(w=>w.status!=='ungueltig').length}</b><span class="muted">gezogen</span></span>`;   // gleiche Zahl wie in der Auslosung
        const stand=st?`<span class="pill ${okA?'p-ok':'p-warn'}">${okA?'Teilnahmebedingungen: bereit':esc(norm(st.querySelector('b').textContent))}</span>${okA?'':`<span class="muted" style="font-size:12.5px;flex-basis:100%">${st.querySelector('.muted').innerHTML}</span>`}`:'';
        const lage=el('div','card zp-lage',[teile[0],teile[2],teile[3],teile[1]].filter(Boolean).join('')+stand);
        if(n) n.remove();
        if(st){
          const ps=[...aus.children].filter(x=>x.tagName==='P'), regel=ps.find(p=>/^Alle Pakete liegen/.test(norm(p.textContent))), frist=ps.find(p=>/^(Teilnahmeschluss|Lose festgehalten)/.test(norm(p.textContent))), pruef=ps.find(p=>/^Prüf bei jedem/.test(norm(p.textContent)));
          let mehr=''; if(frist){ const m=frist.innerHTML.match(/^\s*([\s\S]*?Uhr\.)\s([\s\S]+)$/); if(m){ frist.innerHTML=m[1]; mehr=`<p>${m[2]}</p>`; } frist.style.margin='0 0 4px'; }
          const texte=(okA?`<p>${st.querySelector('.muted').innerHTML}</p>`:'')+(regel?`<p>${regel.innerHTML}</p>`:'')+mehr+(pruef?`<p>${pruef.innerHTML}</p>`:'');
          const i=el('div','zp-ex',info('gw',texte)); (frist||st).after(i); st.remove(); if(regel) regel.remove(); if(pruef) pruef.remove();
          const ta=aus.querySelector('#gw-preise'), topf=[...aus.children].find(x=>/auto-fit/.test(x.getAttribute('style')||'')); 
          if(ta&&topf){ const pr=ta.parentElement, g=el('div','grid g2 zp-top'); topf.before(g); g.append(topf,pr); pr.style.marginTop='0'; topf.style.gridTemplateColumns='1fr'; ta.rows=5; }
        }
        box.append(aus,tn,launch); if(make) box.append(make); box.querySelector('.h1').parentElement===box&&aus.before(lage); luft(lage,aus,tn,launch,make);
      }
    };
    ZP.neu67=b=>{ const f=document.querySelector('#main [data-f]'); if(!f) return; Z.neu=!Z.neu; f.hidden=!Z.neu; f.parentElement.classList.toggle('zp-eins',!Z.neu); b.classList.toggle('gold-b',!Z.neu); b.textContent=Z.neu?'Formular schließen':'+ Neue Karte'; if(Z.neu){ const i=f.querySelector('input,textarea'); if(i) i.focus(); } };

    let tief=0;
    Object.keys(PAGES).forEach(r=>{ const alt=PAGES[r]; PAGES[r]=function(){
      tief++; let h; try{ h=alt.apply(this,arguments); } finally{ tief--; }
      if(tief||typeof h!=='string') return h;
      try{ const t=document.createElement('div'); const v=document.createElement('template'); v.innerHTML=h; t.append(v.content); if(SEITE[r]) SEITE[r](t); kuerzen(t,r); klappen(t); return t.innerHTML; }
      catch(e){ console.warn('r67 '+r,e); return h; } }; });
    if(LOADED) setTimeout(()=>render(),0);
  }catch(e){ console.warn('r67',e); }

  /* ---------- Start ---------- */
  drawNav(); liveDraw();
  if(LOADED){ if(['affiliate','mitteilungen','live','mitmachx','punktex','bonuslauf','moderation','auftraggeber','stellen','support','member'].includes(route())) render(); }
  setTimeout(()=>poll(true), 300);
})();

/* ===== r69 · Warteliste: noch nicht bestätigte Einträge und abgewehrte Versuche ===== */
(function(){
  if(typeof PAGES!=='object'||typeof PAGES.anfragen!=='function') return;
  let info=null, at=0; const alt=PAGES.anfragen;
  async function laden(){ at=Date.now(); try{ info=await api('rpc/waitlist_schutz_info',{method:'POST',body:{}}); }catch(e){ info=null; } if(route()==='anfragen'&&reqTab==='warteliste'){ const e=document.getElementById('wl69'); if(e) e.outerHTML=karte(); } }
  function karte(){ if(!info||!info.ok) return '<div id="wl69"></div>'; const o=info.offen||[];
    return `<div class="card" id="wl69" style="margin-bottom:12px"><h3 style="margin:0 0 6px">Schutz der Warteliste</h3>
      ${info.direkt_offen?'<p style="color:#C0392B;margin:0 0 6px"><b>Der alte Weg ist noch offen.</b> Führ Teil 2 der SQL aus.</p>':''}
      <p class="muted" style="margin:0">${o.length} warten auf ihre Bestätigung per Mail · ${+info.abgewehrt||0} Versuche in 24 Stunden abgewehrt${+info.mail_fehler?` · <b style="color:#C0392B">${+info.mail_fehler} Mails gingen nicht raus</b>`:''}</p>
      ${o.length?`<details style="margin-top:8px"><summary style="cursor:pointer">Noch nicht bestätigt</summary>${o.slice(0,100).map(x=>`<div class="row between" style="padding:6px 0;border-top:1px solid var(--line,#eee)"><span><b>${esc(x.name)}</b> <span class="muted">${esc(x.email)}${x.partner?`, über ${esc(x.partner)}`:''}</span></span><span class="muted">${fmtAt(x.at)}</span></div>`).join('')}</details>`:''}</div>`; }
  PAGES.anfragen=function(){ let h=alt.apply(this,arguments); if(reqTab!=='warteliste') return h; if(Date.now()-at>30000) setTimeout(laden,0);
    const k='<div class="card tw"><table><thead><tr><th>Name</th><th>E-Mail</th><th>Plan</th>'; return h.includes(k)?h.replace(k,()=>karte()+k):h; };
  if(typeof LOADED!=='undefined'&&LOADED&&route()==='anfragen') render();
})();

/* ===== r70 · Partner-Codes: Code je Partner, Nutzung, neuer Code bei Missbrauch ===== */
(function(){
  if(typeof PAGES!=='object'||typeof PAGES.partner!=='function') return;
  const PC=window.PC70={d:null,at:0,alle:false}, RPC=(f,b={})=>api('rpc/'+f,{method:'POST',body:b}), ABO={basic:'Basic',plus:'Plus',premium:'Premium',dayone:'Day One'};
  async function laden(){ PC.at=Date.now(); try{ const r=await RPC('partner_codes_admin'); PC.d=r&&r.ok?r:null; }catch(e){ PC.d=null; } neu(); }
  const neu=()=>{ const e=document.getElementById('pc70'); if(route()==='partner'&&e) e.outerHTML=karte(); };
  function karte(){ const d=PC.d; if(!d||!d.partner.length) return '<div id="pc70"></div>';
    return `<div class="card" id="pc70"><h3 style="margin:0">Partner-Codes</h3><p class="muted" style="font-size:12.5px;margin:4px 0 10px">Wer einen Code eingibt, wird dem Partner sofort zugeordnet und bekommt zusätzlich einen kostenlosen 10-Minuten-Call mit ihm. Taucht ein Code öffentlich auf, erstell einen neuen. Der alte gilt dann nicht mehr.</p>
      ${d.partner.map(p=>`<div class="row between" style="border-top:1px solid var(--line);padding:10px 0;gap:8px;flex-wrap:wrap"><div style="min-width:0"><b>${esc(p.name)}</b> <span style="font-weight:700;letter-spacing:.04em;margin-left:6px">${esc(p.code||'')}</span><div class="muted" style="font-size:12.5px;margin-top:2px">${+p.per_link} über den Link oder von dir zugeordnet, ${+p.per_code} über den Code${+p.tag?`, davon ${+p.tag} in 24 Stunden`:''}</div>${+p.tag>=15?'<div style="font-size:12.5px;color:#8A5A00">Ungewöhnlich viele an einem Tag. Prüf, ob der Code öffentlich steht.</div>':''}</div>
        <div class="row" style="gap:8px"><button class="btn sm" data-c="${esc(p.code||'')}" onclick="PC70.copy(this)">Kopieren</button><button class="btn sm" onclick="PC70.neu(${+p.id},this)">Neuer Code</button></div></div>`).join('')}
      ${d.liste.length?`<button class="btn sm" style="margin-top:6px" onclick="PC70.mehr()">${PC.alle?'Liste ausblenden':'Wer hat einen Code benutzt? ('+d.liste.length+')'}</button>${PC.alle?d.liste.map(x=>`<div class="row between" style="border-top:1px solid var(--line);padding:8px 0;margin-top:8px;gap:8px;flex-wrap:wrap"><div style="min-width:0"><b>${esc(x.name)}</b> <span class="muted">${esc(x.email||'')}</span><div class="muted" style="font-size:12.5px">${esc(x.partner||'')}, ${ABO[x.abo]||''}, ${fmtAt(x.at)}</div></div>${x.provision?'<span class="pill p-ok">zahlt</span>':`<button class="btn sm red" onclick="PC70.weg(${+x.id},this)">Zuordnung entfernen</button>`}</div>`).join(''):''}`:''}</div>`; }
  const tun=async(b,f,body,ok)=>{ b.disabled=true; try{ const r=await RPC(f,body); if(!r||!r.ok) throw new Error(r&&r.grund==='provision'?'Es gibt schon Provision, das geht nicht mehr':'Das hat nicht geklappt'); toast(ok); await laden(); }catch(e){ b.disabled=false; toast(e.message||'Das hat nicht geklappt'); } };
  PC.copy=async b=>{ try{ await navigator.clipboard.writeText(b.dataset.c); toast('Kopiert'); }catch(e){ prompt('Zum Kopieren:',b.dataset.c); } };
  PC.mehr=()=>{ PC.alle=!PC.alle; neu(); };
  PC.neu=(id,b)=>{ const p=PC.d.partner.find(x=>x.id===id); if(confirm(`Neuen Code für ${p.name} erstellen? ${p.code} gilt dann sofort nicht mehr. Schon zugeordnete Mitglieder bleiben. Der Partner sieht den neuen Code im Partnerportal.`)) tun(b,'partner_code_neu',{p_partner:id},'Neuer Code erstellt'); };
  PC.weg=(id,b)=>{ const x=PC.d.liste.find(y=>y.id===id); if(confirm(`${x.name} nicht mehr ${x.partner} zuordnen? Rabatt, Abzeichen und ein noch offener Partner-Call fallen weg, und das Mitglied kann keinen neuen Code eingeben.`)) tun(b,'partner_code_entfernen',{p_member:id},'Zuordnung entfernt'); };
  const alt=PAGES.partner; PAGES.partner=function(){ const h=alt.apply(this,arguments); if(Date.now()-PC.at>30000) setTimeout(laden,0); const m='<div class="card"><div class="row between"><div><h3>Partner ·', i=h.indexOf(m); return i<0?h:h.slice(0,i)+karte()+h.slice(i); };
  if(typeof LOADED!=='undefined'&&LOADED&&route()==='partner') render();
})();

/* ===== r76 · Mitglied oder Wartelisten-Eintrag von Hand einem Partner zuordnen ===== */
(function(){
  if(typeof PAGES!=='object'||typeof PAGES.member!=='function'||typeof PAGES.anfragen!=='function') return;
  const GRUND={ provision:'Für das Mitglied gibt es schon Provision. Der Partner bleibt deshalb', eigen:'Das geht nicht: Das ist der Partner selbst oder sein Gast-Konto', mitglied:'Das Mitglied kam über die Einladung eines anderen Mitglieds, nicht über einen Partner',
    affiliate:'Die Person kam über einen Einladungs- oder Affiliate-Link. Sonst würdest du doppelt zahlen', call:'Es ist gerade ein Geschenk-Call beim bisherigen Partner gebucht. Danach oder nach einer Absage kannst du wechseln', partner_weg:'Der Partner ist nicht mehr aktiv', konto:'Das Konto ist nicht aktiv', weg:'Den Eintrag gibt es nicht mehr', rechte:'Bitte melde dich neu an' };
  const P=()=>(D.partners||[]).filter(p=>p.n), name=id=>{ const p=P().find(x=>+x.id===+id); return p?p.n:'Partner #'+id; };
  const wahl=(art,id,akt)=>`<select class="in" aria-label="Partner" style="width:auto;max-width:210px;padding:6px 10px;font-size:13px" onchange="ZP.pz('${art}',${+id},this)"><option value="">Kein Partner</option>${P().filter(p=>p._st==='aktiv'||+p.id===+akt).map(p=>`<option value="${+p.id}" ${+p.id===+akt?'selected':''}>${esc(p.n)}${p._st==='aktiv'?'':' (nicht aktiv)'}</option>`).join('')}${akt&&!P().some(p=>+p.id===+akt)?`<option value="${+akt}" selected>Partner #${+akt}</option>`:''}</select>`;
  const wPartner=w=>{ const m=/^partner:(\d+)$/.exec(w.quelle||''); return m?+m[1]:null; };
  ZP.pz=async(art,id,el)=>{ const mit=art==='m', x=(mit?D.members:D.waitlist).find(y=>y.id===id); if(!x) return;
    const alt=mit?x.geworben_partner||null:wPartner(x), neu=el.value?+el.value:null, zurueck=()=>{ el.value=alt||''; el.disabled=false; }; if(neu===alt) return;
    const frage=neu?`${x.name} ${alt?'von '+name(alt)+' auf '+name(neu)+' umstellen':name(neu)+' zuordnen'}?\n\n${name(neu)} bekommt ab jetzt Provision, sobald das Mitglied bezahlt. Das zählt wie der Link des Partners: 10 % Rabatt im ersten Jahr (wenn noch nichts gebucht ist) und das Partner-Abzeichen. Einen Partner-Call gibt es nur mit dem Code des Partners.`
      :`Zuordnung von ${x.name} zu ${name(alt)} entfernen?\n\nProvision, Rabatt, Abzeichen und ein noch offener Geschenk-Call fallen weg.`;
    if(!confirm(frage)) return zurueck();
    el.disabled=true;
    try{ const r=await api('rpc/'+(mit?'partner_zuordnen_mitglied':'partner_zuordnen_warteliste'),{method:'POST',body:{[mit?'p_member':'p_id']:id,p_partner:neu}});
      if(!r||!r.ok){ zurueck(); return toast((r&&GRUND[r.grund])||'Das hat nicht geklappt'); }
      const mail=String(x.email||'').toLowerCase(), quelle=q=>neu?'partner:'+neu:/^partner:/.test(q||'')?'landingpage':q;
      (D.members||[]).forEach(m=>{ if(mit?m.id===id:m.id===r.member) Object.assign(m,{geworben_partner:neu,geworben_at:neu?new Date().toISOString():null}); });
      (D.waitlist||[]).forEach(w=>{ if(mit?(w.member===id||(mail&&String(w.email||'').toLowerCase()===mail))&&!/^einladung:/.test(w.quelle||''):w.id===id) w.quelle=quelle(w.quelle); });
      if(window.PC70) PC70.at=0;
      el.blur(); render(); toast(neu?`${x.name} gehört jetzt zu ${name(neu)}`:'Zuordnung entfernt');
    }catch(e){ zurueck(); toast('Das hat nicht geklappt. Lade die Seite neu und versuch es nochmal'); } };
  const _m=PAGES.member; PAGES.member=function(){ const h=_m.apply(this,arguments); if(!D.members) return h;
    const m=D.members.find(x=>x.id===mbSel); if(!m||!('geworben_partner' in m)||m.partner_id) return h;
    const k='<div class="row between" style="padding:8px 0;border-top:1px solid var(--line)"><span class="muted">Punkte diesen Monat</span>';
    return h.replace(k,()=>`<div class="row between" style="padding:8px 0;border-top:1px solid var(--line)"><span class="muted">Geworben von Partner${m.geworben_partner&&m.geworben_at?`<br><span style="font-size:12px">seit ${new Date(m.geworben_at).toLocaleDateString('de-DE')}</span>`:''}</span><span style="text-align:right">${wahl('m',m.id,m.geworben_partner)}</span></div>`+k); };
  const _a=PAGES.anfragen; PAGES.anfragen=function(){ const h=_a.apply(this,arguments); if(reqTab!=='warteliste') return h;
    return h.replace(/<td class="muted">([^<]*)<\/td>(<td class="muted">[^<]*<\/td><td style="text-align:right"><button class="btn sm red" onclick="delWait\((\d+)\))/g,(x,q,rest,id)=>{ const w=D.waitlist.find(y=>y.id===+id);
      if(!w||/^einladung:/.test(w.quelle||'')) return x; const p=wPartner(w); return `<td class="muted">${p?'':`<div style="font-size:12.5px;margin-bottom:4px">${q}</div>`}${wahl('w',w.id,p)}</td>${rest}`; }); };
  if(typeof LOADED!=='undefined'&&LOADED&&(route()==='member'||route()==='anfragen')) render();
})();

/* r78: Top-Job – Plätze, Warteliste, laufende Kosten und verschickte Rechnungen (braucht salesplace-runde78-top-job.sql) */
(function(){
  if(window.TOPZ) return; const T=window.TOPZ={};
  const KAT=['Closer','Setter','Vertrieb','Sonstiges'], tag=p=>Math.round((p/7+1e-9)*100)/100, sum=(p,t)=>t<=0?0:p+Math.max(0,t-7)*tag(p), tage=l=>Math.max(1,Math.ceil((Date.now()-new Date(l.start_at))/864e5));
  const kats=r=>({'Closer':['Closer'],'Setter':['Setter'],'Closer & Setter':['Closer','Setter'],'Vertrieb':['Vertrieb']}[r]||['Sonstiges']), L=id=>(D.topl||[]).find(l=>+l.job_id===+id), dd=x=>new Date(x).toLocaleDateString('de-DE');
  const laden=async()=>{ const [a,b,c,i]=await Promise.all([api('top_laeufe?select=*&ende_at=is.null&order=gebucht_at.asc,id.asc'),api('client_hinweise?select=*&wichtig=is.true&mail_at=is.null&order=created_at.desc&limit=50'),api('jobs?select=*&order=created_at.desc'),api('invoices?select=*&order=created_at.desc')]);
    D.topl=a||[]; D.chw=b||[]; D.jobs=c||D.jobs; if(i) D.invoices=i.map(i=>({ id:i.id, no:i.no, date:i.created_at.slice(0,10), cust:i.customer, email:i.email||'', item:i.item, net:+i.net, vat:+i.vat, st:i.status, client_id:i.client_id??null, kA:i.kunde_adresse||null, kL:i.kunde_land||null, kU:i.kunde_ust_id||null, top_lauf:i.top_lauf??null, gesendet_at:i.gesendet_at||null })); };
  const stand=l=>!l.start_at?'wartet, noch keine Kosten':+l.preis>0?`Tag ${tage(l)} · bisher ${eur(sum(+l.preis,tage(l)))} netto`:'kostenlos';
  T.zeile=j=>{ const l=L(j.id); return l?`<p class="gold" style="font-size:12.5px;margin-top:6px">★ ${l.start_at?'Top-Platz':'Warteliste'} in ${esc(l.kategorie)} seit ${dd(l.start_at||l.gebucht_at)} · ${stand(l)}</p>`:''; };
  T.auf=async id=>{ const j=D.jobs.find(x=>x.id===id); if(!j) return; try{ await laden(); }catch(e){ return toast('⚠️ Der Top-Job ist noch nicht eingerichtet: '+e.message); } const l=L(id);
    if(l){ const o=l.start_at&&+l.preis>0?sum(+l.preis,tage(l))-sum(+l.preis,l.abgerechnet):0;
      return openModal(`<h3 style="font-size:18px">${l.start_at?'Top-Platz beenden?':'Von der Warteliste nehmen?'}</h3><p style="margin-top:8px">${esc(j.titel||'Stellenangebot')} · ${esc(l.kategorie)} · ${stand(l)}</p><p class="muted" style="font-size:13px;margin-top:6px">Die Anzeige bleibt normal online. Der Nächste auf der Warteliste rückt automatisch nach.</p>
        ${o>0?`<label class="row" style="gap:10px;margin-top:12px;cursor:pointer"><input type="checkbox" id="tzR" checked style="width:18px;height:18px">Rechnung über ${eur(o)} netto erstellen</label>`:''}
        <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" onclick="closeModal()">Abbrechen</button><button class="btn red" onclick="TOPZ.los(${id},false,this)">${l.start_at?'Top-Platz beenden':'Von der Warteliste nehmen'}</button></div>`); }
    const c=j.client_id?clById(j.client_id):null, p=j.top_woche??(c?feeOf(c,'fee_top'):D.settings.topJob), K=kats(j.rolle), n=k=>(D.topl||[]).filter(x=>x.kategorie===k).length;
    openModal(`<h3 style="font-size:18px">Top-Platz starten</h3><p style="margin-top:8px">${esc(j.titel||'Stellenangebot')}</p>
      <div class="grid g2" style="gap:12px;margin-top:12px"><label class="f">Kategorie<select class="in" id="tzK">${K.map(k=>`<option value="${k}">${k} (${n(k)>=6?'voll, Warteliste':(6-n(k))+' frei'})</option>`).join('')}</select></label><label class="f">Preis für die erste Woche (€)<input class="in" id="tzP" type="number" min="0" step="0.01" value="${p}"></label></div>
      <p class="muted" style="font-size:12.5px;margin-top:10px">Ab Tag 8 kostet jeder Tag ein Siebtel davon. 0 € = kostenlos, dann entsteht keine Rechnung.${+p>0?' Starte einen bezahlten Platz nur, wenn der Auftraggeber zugestimmt hat. Im Portal kann er auch selbst buchen.':''}</p>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" onclick="closeModal()">Abbrechen</button><button class="btn gold-b" onclick="TOPZ.los(${id},true,this)">Top-Platz starten</button></div>`); };
  T.los=async(id,an,b)=>{ const P=an?parseFloat($('tzP').value):null; if(an&&!(P>=0)) return toast('Bitte einen Preis eintragen (0 = kostenlos)'); b.disabled=true;
    try{ const r=await api('rpc/job_top_setzen',{method:'POST',body:an?{p_id:id,p_an:true,p_kat:$('tzK').value,p_preis:P}:{p_id:id,p_an:false,p_rechnung:$('tzR')?$('tzR').checked:true}}); await laden(); closeModal(); render(); toast(r.stand==='wartet'?'Steht auf der Warteliste':r.stand==='laeuft'?'Top-Platz läuft':r.rechnung?'Beendet, die Rechnung liegt unter „Rechnungen“':'Beendet'); }
    catch(e){ b.disabled=false; toast('⚠️ '+e.message); } };
  T.raus=async(id,b)=>{ b.disabled=true; try{ const t=new Date().toISOString(); await api(`invoices?id=eq.${id}`,{method:'PATCH',body:{gesendet_at:t}}); const i=D.invoices.find(x=>x.id===id); if(i) i.gesendet_at=t; closeModal(); render(); toast('Gemerkt, die 14 Tage Zahlungsfrist laufen'); }catch(e){ b.disabled=false; toast('⚠️ '+e.message); } };
  T.info=async(id,b)=>{ b.disabled=true; try{ await api(`client_hinweise?id=eq.${id}`,{method:'PATCH',body:{mail_at:new Date().toISOString()}}); D.chw=(D.chw||[]).filter(h=>h.id!==id); render(); }catch(e){ b.disabled=false; toast('⚠️ '+e.message); } };
  /* Erstes Öffnen: Daten holen und Seite einmal neu zeichnen, ohne Eingaben oder offene Fenster zu stören */
  let lt=0; function holen(){ if(Date.now()-lt<15000) return; lt=Date.now();
    laden().then(()=>{ T.err=0; }).catch(()=>{ T.err=1; }).finally(()=>{ const e=$('topz'); if(!e) return; const a=document.activeElement;
      if(!T.err&&!document.querySelector('.modal.open')&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))){ const y=scrollY; Promise.resolve(render()).then(()=>scrollTo(0,y)); } else e.outerHTML=karte(); }); }
  function karte(){ const A=T.err?null:D.topl; if(!A||!lt) holen(); if(!A) return `<div class="card" id="topz" style="margin-top:22px"><h3>Top-Jobs</h3><p class="muted" style="font-size:13px">${T.err?'Noch nicht eingerichtet oder keine Verbindung. Bitte lade die Seite neu.':'Lädt …'}</p></div>`; const H=D.chw||[];
    const zeile=l=>`<div class="row between" style="padding:7px 0;border-top:1px solid var(--line);font-size:13px"><span><b>${esc(l.titel||'Stellenangebot')}</b> <span class="muted">${esc(l.firma||'')}</span></span><span class="muted">${stand(l)} <button class="btn sm" onclick="TOPZ.auf(${l.job_id})">Verwalten</button></span></div>`;
    return `<div class="card" id="topz" style="margin-top:22px"><h3>Top-Jobs</h3><p class="muted" style="font-size:12.5px">6 Plätze je Kategorie. Rechnungen entstehen automatisch beim Ende und alle 4 Wochen. Verschicken musst du sie selbst.</p>
      <div class="grid g2" style="gap:14px 22px;margin-top:12px">${KAT.map(k=>{ const a=A.filter(l=>l.kategorie===k), r=a.filter(l=>l.start_at), w=a.filter(l=>!l.start_at); return `<div><b>${k}</b> <span class="muted" style="font-size:12.5px">${r.length} von 6 belegt${w.length?` · ${w.length} auf der Warteliste`:''}</span>${[...r,...w].map(zeile).join('')}</div>`; }).join('')}</div>
      ${H.length?`<div style="margin-top:16px;border:1px solid var(--gold);border-radius:12px;padding:12px"><b class="gold">Bitte per E-Mail informieren (${H.length})</b><p class="muted" style="font-size:12px">Im Portal steht die Nachricht schon. Eine automatische E-Mail an Auftraggeber gibt es noch nicht.</p>${H.map(h=>{ const c=clById(h.client_id)||{}; return `<div class="row between" style="padding:8px 0;border-top:1px solid var(--line);font-size:13px;margin-top:6px"><span style="flex:1;min-width:220px"><b>${esc(c.firma||'Auftraggeber')}</b><br>${esc(h.text)}</span><span class="row" style="gap:6px">${c.email?`<a class="btn sm" href="mailto:${esc(c.email)}?subject=${encodeURIComponent('Neuigkeit zu deiner Anzeige bei Salesplace')}&body=${encodeURIComponent('Hallo'+(c.kontakt_name?' '+c.kontakt_name.split(' ')[0]:'')+',\n\n'+h.text+'\n\nDein Portal: https://www.salesplace.de/portal.html\n\nViele Grüße\nElias von Salesplace')}">Mail schreiben</a>`:''}<button class="btn sm" onclick="TOPZ.info(${h.id},this)">Erledigt</button></span></div>`; }).join('')}</div>`:''}</div>`; }
  { const _s=stellenBlock; stellenBlock=function(){ const h=_s.apply(this,arguments); try{ return karte()+h; }catch(e){ return h; } }; }
  { const _r=PAGES.rechnungen; PAGES.rechnungen=function(){ let h=_r.apply(this,arguments); try{ D.invoices.filter(i=>i.top_lauf&&!i.gesendet_at&&i.st==='offen').forEach(i=>{ h=h.replace(`<button class="btn sm" onclick="showInvoice(${i.id})">Ansehen</button>`,()=>`<span class="pill p-warn">noch nicht verschickt</span> <button class="btn sm" onclick="showInvoice(${i.id})">Ansehen</button>`); }); }catch(e){} return h; }; }
})();

/* r79: Auftraggeber ohne (gültige) USt-ID erkennen (ust_ok kommt aus salesplace-runde79-ust-id.sql) */
(function(){
  if(window.USTZ) return; window.USTZ=1;
  const bdg=c=>{ const t=!String(c.ust_id||'').trim()?'USt-ID fehlt':c.ust_ok===false?'USt-ID prüfen':''; return t?` <span class="pill" style="background:#FFE58A;border-color:#E3B92F;color:#5C4100">${t}</span>`:''; };
  for(const k of ['auftraggeber','stellen']){ const _a=PAGES[k]; if(_a) PAGES[k]=function(){ let h=_a.apply(this,arguments); try{ if(!(clSel&&clById(clSel))) (D.clients||[]).forEach(c=>{ const b=bdg(c), a=`onclick="clSel=${c.id};render()"><td><b>${esc(c.firma)}</b>`; if(b) h=h.replace(a,()=>a+b); }); }catch(e){} return h; }; }
  { const _p=clProfile; clProfile=function(c){ let h=_p.apply(this,arguments); try{ const b=bdg(c), a=pill(clStatus(c.status))+'</h1>'; if(b) h=h.replace(a,()=>a.slice(0,-5)+b+'</h1>'); }catch(e){} return h; }; }
})();

/* r89: Zweiter Code (Authenticator-App) beim Login der Zentrale. Durchgesetzt wird er in der Datenbank: salesplace-runde89-zentrale-sicher.sql */
(function(){
  if(window.ZR89) return; window.ZR89=1;
  const aal=tok=>{ try{ return JSON.parse(atob(tok.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aal||'aal1'; }catch(e){ return 'aal1'; } };
  const gaa=async(tok,path,method='GET',body)=>{ let r; try{ r=await fetch(`${SB_URL}/auth/v1/${path}`,{method,headers:{apikey:SB_KEY,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}); }catch(e){ throw new Error('Keine Verbindung. Bitte nochmal versuchen.'); }
    const j=await r.json().catch(()=>({})); if(!r.ok){ const e=new Error(j.msg||j.message||j.error_description||('Fehler '+r.status)); e.status=r.status; e.code=j.error_code||j.code||''; throw e; } return j; };
  const fertig=u=>((u&&u.factors)||[]).filter(f=>f.factor_type==='totp'&&f.status==='verified');
  const sitz=j=>({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||(Date.now()/1000+(j.expires_in||3600)),email:j.user&&j.user.email});
  const text=e=>e.status===429||/rate/i.test(e.code)?'Zu viele Versuche. Warte kurz und probier es dann nochmal.'
    :/mfa_verification_failed|invalid.*code/i.test(e.code+' '+e.message)?'Der Code stimmt nicht oder ist abgelaufen. Nimm den aktuellen Code aus der App.'
    :/challenge_expired/i.test(e.code)?'Das hat zu lange gedauert. Gib bitte den aktuellen Code ein.'
    :/session|jwt|refresh/i.test(e.code)||e.status===401||e.status===403?'Deine Anmeldung ist abgelaufen. Bitte melde dich neu an.':e.message;
  /* Code gegen alle eingerichteten Geräte prüfen */
  const pruefen=async(tok,fs,code)=>{ let letzter; for(const f of fs){ try{ const c=await gaa(tok,`factors/${f.id}/challenge`,'POST',{}); return await gaa(tok,`factors/${f.id}/verify`,'POST',{challenge_id:c.id,code}); }catch(e){ letzter=e; if(e.status===429||!e.status) throw e; } } throw letzter||new Error('Kein Gerät eingerichtet.'); };
  const feld=id=>`<label class="f">Code aus der App<input class="in" id="${id}" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="6 Ziffern" required style="font-size:22px;letter-spacing:.18em;text-align:center"></label>`;
  const nurZiffern=i=>{ i.addEventListener('input',()=>{ i.value=i.value.replace(/\D/g,'').slice(0,6); }); i.focus(); };

  /* ---------- Anmelden: nach dem Passwort den Code abfragen. Vorher wird keine Sitzung gespeichert. ---------- */
  const _auth=auth;
  auth=async function(grant,body){
    if(grant!=='password') return _auth.apply(this,arguments);
    const r=await fetch(`${SB_URL}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({})); if(!r.ok) throw new Error(j.error_description||j.msg||j.message||'Login fehlgeschlagen');
    const fs=fertig(await gaa(j.access_token,'user'));
    if(!fs.length||aal(j.access_token)==='aal2'){ keepSession(sitz(j)); return; }
    keepSession(await new Promise(ok=>{
      $('main').innerHTML=`<div style="max-width:380px;margin:8vh auto" class="card"><h2 style="margin:0 0 6px;font-size:20px">Zweiter Code</h2><p class="muted" style="font-size:13.5px;margin:0 0 14px">Öffne deine Authenticator-App und gib den Code für Salesplace ein.</p>
        <form id="cf89" class="grid" style="gap:12px">${feld('cf89c')}<p id="cf89e" class="down" role="alert" style="display:none;font-size:13px"></p><button class="btn gold-b" style="justify-content:center;padding:11px">Bestätigen</button><button type="button" id="cf89z" class="btn" style="justify-content:center">Zurück zur Anmeldung</button></form></div>`;
      nurZiffern($('cf89c')); $('cf89z').onclick=()=>{ keepSession(null); render(); };
      $('cf89').onsubmit=async e=>{ e.preventDefault(); const b=e.target.querySelector('button'),er=$('cf89e'),c=$('cf89c'); if(b.disabled) return; er.style.display='none';
        if(c.value.length!==6){ er.textContent='Der Code hat 6 Ziffern.'; er.style.display='block'; return; }
        b.disabled=true; b.textContent='Prüfe …';
        try{ const s=await pruefen(j.access_token,fs,c.value); if(document.contains(c)) ok(sitz(s)); }
        catch(x){ er.textContent=text(x); er.style.display='block'; b.disabled=false; b.textContent='Bestätigen'; c.value=''; c.focus(); } };
    }));
  };

  /* ---------- Einrichten und Geräte verwalten ---------- */
  const M={l:null,db:null,err:''}; let lauf=0;
  const laden=async()=>{ const t=await zToken(); M.l=fertig(await gaa(t,'user')); M.err=''; M.db=await api('rpc/admin_konto',{method:'POST',body:{}}).then(x=>x===true).catch(()=>false); };
  const neuZeichnen=()=>{ if(SESSION&&LOADED&&route()==='einstellungen'&&!document.querySelector('.modal.open')) render(); };
  const holen=()=>laden().catch(e=>{ M.err=text(e); }).then(neuZeichnen);
  window.z89Neu=async function(){
    const nr=++lauf; openModal('<h2 style="margin:0 0 8px">Zweiten Code einrichten</h2><p class="muted">Lade …</p>');
    try{ const t=await zToken(), u=await gaa(t,'user');
      for(const f of (u.factors||[]).filter(f=>f.factor_type==='totp'&&f.status!=='verified')) await gaa(t,'factors/'+f.id,'DELETE').catch(()=>{});
      const wann=new Date().toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
      const f=await gaa(t,'factors','POST',{factor_type:'totp',friendly_name:'Gerät vom '+wann,issuer:'Salesplace Zentrale'});
      if(nr!==lauf||!document.querySelector('.modal.open')) return;
      const q=String(f.totp.qr_code||''), src=/^data:/.test(q)?q:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q);
      openModal(`<h2 style="margin:0 0 8px">Zweiten Code einrichten</h2>
        <ol style="margin:0 0 14px;padding-left:20px;font-size:14px;line-height:1.6"><li>Öffne am Handy eine Authenticator-App, zum Beispiel „Passwörter“ auf dem iPhone oder Google Authenticator.</li><li>Füge dort einen neuen Code hinzu und scanne das Bild.</li><li>Gib unten den Code ein, den die App anzeigt.</li></ol>
        <div style="text-align:center"><img src="${esc(src)}" alt="QR-Code zum Scannen" width="200" height="200" style="background:#fff;padding:10px;border-radius:12px;border:1px solid #DDE2E9"></div>
        <details style="margin:10px 0 14px;font-size:13px"><summary>Scannen geht nicht?</summary><p class="muted" style="margin:8px 0 4px">Tippe diesen Schlüssel in der App ein. Zeig ihn niemandem.</p><code style="word-break:break-all;user-select:all">${esc(f.totp.secret)}</code></details>
        <form id="nf89" class="grid" style="gap:12px">${feld('nf89c')}<p id="nf89e" class="down" role="alert" style="display:none;font-size:13px"></p><button class="btn gold-b" style="justify-content:center;padding:11px">Code bestätigen</button></form>`);
      nurZiffern($('nf89c'));
      $('nf89').onsubmit=async e=>{ e.preventDefault(); const b=e.target.querySelector('button'),er=$('nf89e'),c=$('nf89c'); if(b.disabled) return; er.style.display='none'; b.disabled=true; b.textContent='Prüfe …';
        try{ const s=await pruefen(await zToken(),[f],c.value); keepSession({...sitz(s),email:(s.user&&s.user.email)||(SESSION&&SESSION.email)}); await laden().catch(()=>{}); closeModal(); toast('Zweiter Code ist aktiv'); render(); }
        catch(x){ er.textContent=text(x); er.style.display='block'; b.disabled=false; b.textContent='Code bestätigen'; c.value=''; c.focus(); } };
    }catch(e){ if(nr===lauf) openModal(`<h2 style="margin:0 0 8px">Das hat nicht geklappt</h2><p>${esc(/insufficient_aal/.test(e.code)?'Melde dich zuerst ab und mit deinem Code neu an. Danach kannst du ein weiteres Gerät hinzufügen.':text(e))}</p>`); }
  };
  window.z89Weg=async function(id){ if(!M.l||M.l.length<2) return; if(!confirm('Dieses Gerät entfernen? Seine Codes funktionieren danach nicht mehr.')) return;
    try{ await gaa(await zToken(),'factors/'+id,'DELETE'); await laden(); toast('Gerät entfernt'); render(); }catch(e){ toast('⚠️ '+text(e)); } };
  const karte=()=>{ const l=M.l; if(l===null) return `<div class="card" id="sich89"><h3>Zweiter Code beim Anmelden</h3><p class="muted">${M.err?esc(M.err):'Lade …'}</p></div>`;
    return `<div class="card" id="sich89"><h3>Zweiter Code beim Anmelden</h3><div class="row" style="margin-bottom:8px"><span class="pill ${l.length?'p-ok':'p-warn'}">${l.length?'Aktiv':'Noch nicht eingerichtet'}</span>${M.db?'':'<span class="pill p-warn">SQL von Runde 89 fehlt noch</span>'}</div>
      ${l.length?l.map(f=>`<div class="item" style="align-items:center;gap:10px"><span style="flex:1;min-width:0">${esc(f.friendly_name||'Gerät')}</span>${l.length>1?`<button class="btn sm" onclick="z89Weg('${esc(f.id)}')">Entfernen</button>`:''}</div>`).join(''):'<p class="muted" style="font-size:13px">Mit dem Code kommt niemand in die Zentrale, der nur dein Passwort kennt.</p>'}
      ${l.length===1?'<p class="muted" style="font-size:13px;margin-top:8px">Richte ein zweites Gerät ein. Dann kommst du auch rein, wenn dein Handy weg ist.</p>':''}
      <button class="btn ${l.length?'':'gold-b'}" style="margin-top:12px" onclick="z89Neu()">${l.length?'Weiteres Gerät hinzufügen':'Jetzt einrichten'}</button></div>`; };
  { const _e=PAGES.einstellungen; PAGES.einstellungen=function(){ let h=_e.apply(this,arguments); if(M.l===null&&!M.err) holen(); const a='<div class="card"><h3>Verbindung</h3>'; return h.includes(a)?h.replace(a,()=>karte()+a):h+karte(); }; }

  /* Einmal pro Sitzung daran erinnern, solange kein Code eingerichtet ist */
  const warte=setInterval(async()=>{ if(!SESSION||!LOADED||document.querySelector('.modal.open')) return; clearInterval(warte);
    try{ if(sessionStorage.getItem('z89')) return; await laden(); if(M.l.length||document.querySelector('.modal.open')) return; sessionStorage.setItem('z89','1');
      openModal(`<h2 style="margin:0 0 8px">Schütze die Zentrale mit einem zweiten Code</h2><p style="line-height:1.55">Beim Anmelden gibst du dann nach dem Passwort noch einen Code aus deinem Handy ein. Das Einrichten dauert etwa eine Minute.</p><div class="row" style="margin-top:16px;gap:10px"><button class="btn gold-b" onclick="z89Neu()">Jetzt einrichten</button><button class="btn" onclick="closeModal()">Später</button></div>`); }catch(e){} },1500);
})();

/* ===== r91 · Start-Mail mit Login-Knopf an die Warteliste (Function „warteliste“, Aktion „start“) ===== */
(function(){
  if(window.Z91||typeof invCard!=='function') return; window.Z91=1; let laeuft=false;
  const GR={zugang:'Bitte melde dich neu an.',gesperrt:'Die App ist noch mit dem App-Passwort gesperrt. Schalte die Sperre zuerst aus.',eingabe:'Die Function „warteliste“ ist noch nicht aktualisiert.',technik:'Das hat nicht geklappt. Bitte versuch es noch einmal.'};
  const ruf=async x=>{ const r=await fetch(`${SB_URL}/functions/v1/warteliste`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+await zToken(),'Content-Type':'application/json'},body:JSON.stringify({aktion:'start',...x})}); return r.json(); };
  const offen=()=>(D.waitlist||[]).filter(w=>!w.member&&!w.gemailt).length, raus=()=>(D.waitlist||[]).filter(w=>w.gemailt).length;
  const _c=invCard; invCard=function(){ const n=offen(), h=_c.apply(this,arguments), i=h.lastIndexOf('</div>'); if(i<0) return h;
    return h.slice(0,i)+`<div style="border-top:1px solid var(--line,#D5DAD3);margin-top:16px;padding-top:14px"><b>Start-Mail mit Login-Knopf</b><p class="muted" style="font-size:12.5px;margin:4px 0 10px">Jeder bekommt eine Mail mit seinem persönlichen Link und wählt in der App nur noch sein Passwort. ${raus()?`${raus()} schon verschickt, `:''}${n} noch offen.</p><div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn sm" onclick="z91Test(this)">Testmail an mich</button><button class="btn gold-b sm" onclick="z91Frage()" ${n?'':'disabled'}>Start-Mail verschicken</button></div></div>`+h.slice(i); };
  window.z91Test=async b=>{ b.disabled=true; try{ const j=await ruf({test:true}); toast(j.ok?'Testmail ist unterwegs an '+j.an:GR[j.grund]||GR.technik); }catch(e){ toast(GR.technik); } b.disabled=false; };
  window.z91Frage=()=>{ const n=offen(); openModal(`<h2 style="margin:0 0 8px">Start-Mail an ${n} ${n===1?'Person':'Personen'} schicken?</h2><p style="line-height:1.55">Die Mails gehen sofort raus und lassen sich nicht zurückholen. Lass dieses Fenster offen, bis alle verschickt sind.</p><p id="z91s" role="status" style="min-height:1.5em;margin-top:10px"></p><div class="row" style="margin-top:12px;gap:10px"><button class="btn gold-b" id="z91b" onclick="z91Los()">Jetzt verschicken</button><button class="btn" onclick="closeModal()">Abbrechen</button></div>`); };
  window.z91Los=async()=>{ if(laeuft) return; laeuft=true; const b=$('z91b'), s=x=>{ const e=$('z91s'); if(e) e.textContent=x; }; if(b) b.disabled=true; let ok=0, weg=0, ab=0, grund='';
    s('Mails werden verschickt …');
    try{ for(let i=0;i<200;i++){ const j=await ruf({ab}); if(!j.ok){ grund=GR[j.grund]||GR.technik; break; } ok+=j.gesendet; weg+=j.fehler; s(`${ok} verschickt …`); if(j.fertig||!(j.ab>ab)) break; ab=j.ab; } }catch(e){ grund=GR.technik; }
    laeuft=false; LOADED=false; try{ await render(); }catch(e){}
    s(`${ok} verschickt.${weg?` Bei ${weg} hat es nicht geklappt, sie bleiben offen. Versuch es später noch einmal.`:''}${grund?' '+grund:''}`); };
})();


/* ===== r92 · Vorschläge aus der App (Support) und von der Warteliste in einer Liste: Haken = umgesetzt (mit „Helping Hand“), X = wird nicht umgesetzt ===== */
(function(){
  if(window.Z92||typeof PAGES!=='object'||typeof PAGES.dashboard!=='function') return; const Z=window.Z92={l:null,fehlt:false,at:0,busy:false,nr:0,zu:new Set()};
  const rpc=(f,b={})=>api('rpc/'+f,{method:'POST',body:b}), key=x=>x.art+'-'+x.id, zahl=()=>(Z.l||[]).length;
  const wann=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const zeile=x=>`<div class="item" id="v92-${esc(key(x))}" style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start">
    <div style="flex:1 1 240px;min-width:0"><div style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5">${esc(x.text)}</div>
      <div class="muted" style="font-size:12px;margin-top:6px;overflow-wrap:anywhere"><span class="pill ${x.art==='app'?'p-ok':''}">${x.art==='app'?'Mitglied':'Warteliste'}</span> ${esc(x.name||'')}${x.email?` · <a href="mailto:${esc(x.email)}?subject=${encodeURIComponent('Dein Vorschlag für Salesplace')}">${esc(x.email)}</a>`:''} · ${wann(x.at)}</div></div>
    <div class="row" style="gap:8px;flex:none"><button class="btn sm gold-b" onclick="z92('${esc(key(x))}',true)">✓ Umgesetzt</button><button class="btn sm" onclick="z92('${esc(key(x))}',false)">✕ Nicht umsetzen</button></div></div>`;
  PAGES.vorschlaege=function(){ if(Z.l===null&&Date.now()-Z.at>15000) laden(true); const l=Z.l;
    return `<div><h1 class="h1">Vorschläge</h1><p class="sub">Verbesserungsvorschläge aus der App und Wünsche von der Warteliste. Das Älteste steht oben.</p></div>
      <div class="card" id="v92"><p class="muted" style="font-size:12.5px;margin-bottom:6px"><b>✓ Umgesetzt:</b> Die Person bekommt „Helping Hand“. Von der Warteliste kommt das Abzeichen, sobald das Konto angelegt ist.<br><b>✕ Nicht umsetzen:</b> Die Person bekommt eine Absage als Mitteilung in der App. Von der Warteliste kommt sie, sobald das Konto angelegt ist.</p>
      ${l===null?`<p class="muted" style="padding:14px 0">${Z.fehlt?'Die Vorschläge lassen sich gerade nicht laden.':'Lädt …'}</p>`:l.length?l.map(zeile).join(''):'<p class="muted" style="padding:14px 0">Gerade ist nichts offen.</p>'}</div>`; };
  const ruhig=()=>{ const a=document.activeElement; return !document.querySelector('.modal.open')&&!(a&&a.closest&&a.closest('#main')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
  const malen=()=>{ drawNav(); if(['vorschlaege','dashboard'].includes(route())&&ruhig()) render(); };
  async function laden(still){
    if(Z.busy||!SESSION||!LOADED) return; Z.busy=true; Z.at=Date.now(); const nr=Z.nr, vorher=Z.fehlt;
    try{ const r=await rpc('vorschlaege_liste'); if(!Array.isArray(r)) Z.fehlt=true; else if(nr===Z.nr){ const alt=Z.l, neu=r.filter(x=>!Z.zu.has(key(x))); Z.fehlt=false;
        if(JSON.stringify(alt)!==JSON.stringify(neu)){ Z.l=neu; const n=alt?neu.filter(x=>!alt.some(y=>key(y)===key(x))).length:0; if(n&&!still) toast(n===1?'Neuer Vorschlag':n+' neue Vorschläge'); malen(); } } }
    catch(e){ Z.fehlt=true; } finally{ Z.busy=false; if(Z.fehlt&&!vorher&&Z.l===null&&route()==='vorschlaege') malen(); }
  }
  window.z92=async(k,ja)=>{
    const x=(Z.l||[]).find(y=>key(y)===k); if(!x||x.los) return; const app=x.art==='app';
    if(!confirm(ja?`Vorschlag von ${x.name||'dieser Person'} als umgesetzt abhaken? ${app||x.konto?'„Helping Hand“ wird sofort vergeben.':'„Helping Hand“ kommt, sobald das Konto angelegt ist.'}`
      :`${x.name||'Die Person'} bekommt ${app||x.konto?'sofort':'in der App, sobald das Konto angelegt ist,'} die Mitteilung, dass der Vorschlag leider nicht umgesetzt wird. Fortfahren?`)) return;
    x.los=true; const kn=[...document.querySelectorAll('#v92-'+CSS.escape(k)+' button')]; kn.forEach(b=>b.disabled=true); Z.nr++;
    try{ const j=await rpc('vorschlag_entscheiden',{p_art:x.art,p_id:x.id,p_ja:ja}); if(!j||(!j.ok&&j.grund!=='weg')) throw 0;
      Z.nr++; Z.zu.add(k); Z.l=Z.l.filter(y=>key(y)!==k); if(ja) D.hh51=undefined;
      toast(!j.ok?'Dieser Vorschlag war schon erledigt':!ja?(app||x.konto?'Erledigt. Die Absage ist verschickt':'Erledigt. Die Absage kommt mit dem Konto'):j.abzeichen?'Umgesetzt. Helping Hand ist vergeben':app?'Umgesetzt. Helping Hand war schon da':'Umgesetzt. Helping Hand kommt mit dem Konto'); malen(); }
    catch(e){ delete x.los; kn.forEach(b=>b.disabled=false); toast('⚠️ Das hat nicht geklappt. Bitte versuch es noch einmal.'); }
  };
  { const _d=PAGES.dashboard; PAGES.dashboard=function(){ const h=_d.apply(this,arguments), i=h.indexOf('<div class="grid g4'); if(!zahl()||i<0) return h;
      return h.slice(0,i)+`<div class="card row between" id="v92d" style="margin-bottom:14px;gap:12px"><b>${zahl()===1?'Ein Vorschlag wartet':zahl()+' Vorschläge warten'} auf dich</b><a class="btn sm gold-b" href="#vorschlaege">Ansehen</a></div>`+h.slice(i); }; }
  if(!NAV.some(x=>x[0]==='vorschlaege')) NAV.push(['vorschlaege','Vorschläge','spark',()=>zahl()]);
  setInterval(()=>{ if(!document.hidden&&Date.now()-Z.at>(Z.l===null&&!Z.fehlt?0:30000)) laden(); },2000);
})();


/* ===== r93 · Analysedaten: wie lange und wo Mitglieder die App nutzen (nur Mitglieder, die zugestimmt haben) ===== */
(function(){
  if(window.Z93||typeof PAGES!=='object'||typeof api!=='function') return;
  const Z=window.Z93={d:null,key:'',at:0,nr:0,fehler:'',zr:'7',von:'',bis:'',ev:'',eb:'',paket:'',geraet:'',tag:null};
  const rpc=(f,b={})=>api('rpc/'+f,{method:'POST',body:b});
  const BER=[['feed','Feed'],['jobs','Jobbörse'],['player','Player (Videos)'],['moments','Moments'],['nachrichten','Nachrichten'],['forum','Forum'],['partner_live','Partner & Live'],['profil','Profil'],['einstellungen','Einstellungen'],['sonstiges','Sonstiges']], NAME=Object.fromEntries(BER);
  const PAK=[['','Alle Pakete'],['basic','Basic'],['plus','Plus'],['premium','Premium'],['dayone','Day One']], GER=[['','Alle Geräte'],['web','Web (Computer)'],['ios','iOS (iPhone)'],['android','Android']];
  const ZR=[['heute','Heute'],['gestern','Gestern'],['7','7 Tage'],['30','30 Tage'],['eigen','Eigener Zeitraum']];
  const heute=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const plus=(d,n)=>{ const x=new Date(d+'T12:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); };
  const dt=(d,j)=>d.slice(8,10)+'.'+d.slice(5,7)+'.'+(j?d.slice(0,4):'');
  const z1=(v,n=1)=>(+v||0).toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n});
  const minT=s=>{ const m=s/60; return m>=60?`${Math.floor(Math.round(m)/60).toLocaleString('de-DE')} Std. ${Math.round(m)%60} Min.`:`${z1(m,m>=10||m===0?0:1)} Min.`; };
  const spanne=()=>{ const h=heute(); return Z.zr==='heute'?[h,h]:Z.zr==='gestern'?[plus(h,-1),plus(h,-1)]:Z.zr==='eigen'?[Z.von,Z.bis]:[plus(h,1-Z.zr),h]; };
  const text=()=>{ const [v,b]=spanne(); return Z.zr==='heute'?'heute':Z.zr==='gestern'?'gestern':Z.zr==='eigen'?(v===b?`am ${dt(v,1)}`:`${dt(v,1)} bis ${dt(b,1)}`):`in den letzten ${Z.zr} Tagen`; };
  const frage=csv=>{ const [p_von,p_bis]=spanne(); return {p_von,p_bis,p_paket:Z.paket||null,p_geraet:Z.geraet||null,p_csv:!!csv}; };
  const malen=()=>{ if(route()==='analyse'&&!document.querySelector('.modal.open')&&!(document.activeElement&&document.activeElement.type==='date')) $('main').innerHTML=PAGES.analyse(); };

  async function laden(){
    if(!SESSION||!LOADED) return; const f=frage(), k=JSON.stringify(f), nr=++Z.nr; if(k!==Z.key){ Z.key=k; Z.d=null; Z.tag=null; } Z.at=Date.now();
    try{ const r=await rpc('analyse_daten',f); if(nr!==Z.nr) return; if(!r||!r.ok) throw 0; Z.d=r; Z.fehler=''; }
    catch(e){ if(nr!==Z.nr) return; if(!Z.d) Z.fehler='Die Analysedaten lassen sich gerade nicht laden.'; }
    malen();
  }
  const kachel=(l,v,s)=>`<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  const wahl=(n,k,o)=>`<label class="muted" style="font-size:12px;display:grid;gap:4px">${n}<select class="btn" style="font-size:13px" onchange="Z93_set('${k}',this.value)">${o.map(([w,t])=>`<option value="${w}" ${Z[k]===w?'selected':''}>${t}</option>`).join('')}</select></label>`;

  function balken(d){ const l=BER.map(([k,n])=>[n,+d.bereiche[k]||0]).sort((a,b)=>b[1]-a[1]), mx=l[0][1]||1, ges=+d.sek||0;
    return `<div class="card" style="margin-top:14px"><h3>Zeit je Bereich</h3>${ges?'':`<p class="muted" style="font-size:13px;margin:2px 0 8px">${d.an?'Für diesen Zeitraum gibt es keine Nutzungszeit.':'Noch keine Nutzungszeit. Sobald die Messung an ist, füllen sich die Balken.'}</p>`}${l.map(([n,s])=>`<div class="z93b"><span>${esc(n)}</span><span class="b"><i style="width:${s/mx*100}%"></i></span><span class="w"><b>${z1(s/60,s&&s<600?1:0)} Min.</b> <span class="muted">${z1(ges?s/ges*100:0)} %</span></span></div>`).join('')}</div>`; }

  function linie(d){ const t=d.tage||[], v=t.map(x=>x.nutzer?x.sek/x.nutzer/60:null), da=v.filter(x=>x!==null); if(!t.length) return '';
    const mx=Math.max(0,...da), roh=mx/4||1, p=10**Math.floor(Math.log10(roh)), st=[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=roh), top=st*4, eng=innerWidth<700, W=eng?380:1000, H=230, L=eng?34:48, R=eng?362:975, O=18, U=192;
    const X=i=>t.length===1?(L+R)/2:L+i*(R-L)/(t.length-1), Y=k=>U-k/top*(U-O), bw=t.length===1?R-L:(R-L)/(t.length-1), jede=Math.ceil(t.length/(eng?5:9)), sel=Z.tag===null||v[Z.tag]===null||Z.tag>=t.length?v.length-1-Math.max(0,[...v].reverse().findIndex(x=>x!==null)):Z.tag;
    let w='', auf=false; v.forEach((k,i)=>{ if(k===null){ auf=false; return; } w+=(auf?'L':'M')+X(i).toFixed(1)+','+Y(k).toFixed(1); auf=true; });
    return `<div class="card" style="margin-top:14px"><div class="row between" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">Ø Zeit pro Nutzer und Tag, in Minuten</h3><span class="muted" id="z93t" style="font-size:13px" aria-live="polite">${ablesen(t[sel])}</span></div>
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;margin-top:8px" role="img" aria-label="Verlauf der durchschnittlichen Nutzungszeit, ${esc(text())}">
      ${[0,1,2,3,4].map(g=>`<line x1="${L}" x2="${R}" y1="${Y(g*st)}" y2="${Y(g*st)}" stroke="#E1E5DF"/><text x="${L-10}" y="${Y(g*st)+4}" text-anchor="end" font-size="12" fill="#5B6576">${(g*st).toLocaleString('de-DE',{maximumFractionDigits:2})}</text>`).join('')}
      <path d="${w}" fill="none" stroke="#087A4B" stroke-width="2" stroke-linejoin="round"/>
      ${v.map((k,i)=>(k===null||t.length>45&&i!==sel&&!(v[i-1]==null&&v[i+1]==null)?'':`<circle cx="${X(i)}" cy="${Y(k)}" r="4.5" fill="#087A4B" stroke="#fff" stroke-width="2"/>`)+((t.length-1-i)%jede===0?`<text x="${X(i)}" y="216" text-anchor="middle" font-size="12" fill="#5B6576">${dt(t[i].tag)}</text>`:'')).join('')}
      <line id="z93l" x1="${X(sel)}" x2="${X(sel)}" y1="${O}" y2="${U}" stroke="#5B6576" stroke-dasharray="3 3"/>
      ${t.map((x,i)=>`<rect x="${X(i)-bw/2}" y="0" width="${bw}" height="${H}" fill="transparent" onmouseenter="Z93_tag(${i},${X(i)})" onclick="Z93_tag(${i},${X(i)})"/>`).join('')}</svg></div>`; }
  const ablesen=x=>x?`${dt(x.tag,1)}: <b style="color:var(--fg)">${x.nutzer?z1(x.sek/x.nutzer/60)+' Min.':'keine Nutzung'}</b>${x.nutzer?` · ${x.nutzer} ${x.nutzer===1?'aktive Person':'aktive Personen'}`:''}`:'';
  window.Z93_tag=(i,x)=>{ Z.tag=i; const t=$('z93t'), l=$('z93l'); if(t&&Z.d) t.innerHTML=ablesen(Z.d.tage[i]); if(l){ l.setAttribute('x1',x); l.setAttribute('x2',x); } };

  PAGES.analyse=function(){
    if(Z.key!==JSON.stringify(frage())||Date.now()-Z.at>60000) setTimeout(laden,0);
    const d=Z.key===JSON.stringify(frage())?Z.d:null, h=heute(), nt=d?+d.nutzertage:0;
    const kopf=`<style>.z93b{display:grid;grid-template-columns:130px 1fr 150px;gap:14px;align-items:center;font-size:13px;min-height:29px}.z93b .b{background:#EEF1EC;border-radius:0 4px 4px 0}.z93b .b,.z93b i{height:14px}.z93b i{display:block;height:14px;background:#087A4B;border-radius:0 4px 4px 0}.z93b .w{text-align:right;font-variant-numeric:tabular-nums}.z93b .w .muted{display:inline-block;width:56px}@media(max-width:640px){.z93b{grid-template-columns:1fr auto;gap:2px 10px;padding:6px 0}.z93b .b{grid-column:1/-1;grid-row:2}}</style>
      <div class="row between" style="gap:12px;flex-wrap:wrap;margin-bottom:14px"><div><h1 class="h1">Analysedaten</h1><p class="sub" style="margin-bottom:0">Wie lange und wo Mitglieder Salesplace nutzen. Gezählt werden nur Mitglieder, die zugestimmt haben.</p></div><button class="btn" onclick="Z93_csv(this)" ${nt?'':'disabled style="opacity:.5"'}>Als CSV laden</button></div>
      <div class="row between" style="gap:14px;flex-wrap:wrap;margin-bottom:14px;align-items:flex-end"><div class="tabs" style="margin:0">${ZR.map(([k,n])=>`<button class="${Z.zr===k?'on':''}" onclick="Z93_set('zr','${k}')">${n}</button>`).join('')}</div><div class="row" style="gap:10px">${wahl('Paket','paket',PAK)}${wahl('Gerät','geraet',GER)}</div></div>
      ${Z.zr==='eigen'?`<div class="card row" style="gap:12px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px"><label class="muted" style="font-size:12px;display:grid;gap:4px">Von<input class="btn" type="date" id="z93v" max="${h}" value="${Z.ev}" oninput="Z93.ev=this.value"></label><label class="muted" style="font-size:12px;display:grid;gap:4px">Bis<input class="btn" type="date" id="z93b" max="${h}" value="${Z.eb}" oninput="Z93.eb=this.value"></label><button class="btn gold-b" onclick="Z93_eigen()">Anzeigen</button></div>`:''}`;
    if(!d) return kopf+`<div class="card"><p class="muted" style="padding:14px 0">${Z.fehler||'Lädt …'}</p></div>`;
    const an=!!d.an, stand=`${d.ja} zugestimmt · ${d.nein} abgelehnt`;
    return kopf+`<div class="card row between" style="gap:12px;flex-wrap:wrap;margin-bottom:14px"><div><b>Messung ist ${an?'an':'aus'}</b><div class="muted" style="font-size:13px;margin-top:2px">${an?stand:`Erst einschalten, wenn der Anwalt freigegeben hat und der Absatz in der Datenschutzerklärung steht.${+d.ja||+d.nein?' '+stand:''}`}</div></div><button class="btn sm" onclick="Z93_schalter(${!an},this)">${an?'Ausschalten':'Einschalten'}</button></div>
      <div class="grid g4">${kachel('Aktive Nutzer heute',d.aktiv_heute,`7 Tage: ${d.aktiv_7} · 30 Tage: ${d.aktiv_30}`)}${kachel('Gesamtzeit heute',minT(+d.sek_heute),'alle zusammen')}${kachel('Ø Zeit pro Nutzer und Tag',nt?z1(d.sek/nt/60)+' Min.':'–',text())}${kachel('Ø Öffnungen pro Person und Tag',nt?z1(d.oeffnungen/nt):'–',text())}</div>
      ${balken(d)}${linie(d)}
      <p class="muted" style="font-size:12.5px;margin-top:12px">Grundlage ${esc(text())}: ${nt.toLocaleString('de-DE')} ${nt===1?'Nutzungstag':'Nutzungstage'}. Ein Nutzungstag ist ein Tag, an dem eine Person die App geöffnet hat. Schaltet jemand die Messung aus, bleiben die alten Werte anonym erhalten. Partner, Auftraggeber, Testkonten und dein Konto zählen nicht mit.</p>`;
  };
  window.Z93_set=(k,v)=>{ if(k==='zr'&&v==='eigen'&&Z.zr!=='eigen'){ const s=spanne(); Z.von=Z.ev=s[0]; Z.bis=Z.eb=s[1]; } Z[k]=v; Z.fehler=''; if(document.activeElement) document.activeElement.blur(); malen(); };
  window.Z93_eigen=()=>{ const v=$('z93v').value, b=$('z93b').value; if(!v||!b) return toast('Bitte beide Tage wählen'); if(v>b) return toast('„Von“ muss vor „Bis“ liegen'); if(b>heute()) return toast('„Bis“ darf nicht in der Zukunft liegen'); if((new Date(b)-new Date(v))/864e5>366) return toast('Höchstens ein Jahr auf einmal');
    Z.von=v; Z.bis=b; Z.fehler=''; if(document.activeElement) document.activeElement.blur(); malen(); };
  window.Z93_schalter=async(an,b)=>{ if(!confirm(an?'Messung einschalten? Mitglieder werden dann in der App nach ihrer Zustimmung gefragt. Bitte nur, wenn der Anwalt freigegeben hat und der Absatz in der Datenschutzerklärung steht.':'Messung ausschalten? Es wird nichts Neues mehr gezählt. Die bisherigen Zahlen bleiben.')) return;
    b.disabled=true; let ok=false; try{ const j=await rpc('analyse_schalter',{p_an:an}); ok=!!(j&&j.ok); }catch(e){} toast(ok?(an?'Messung ist an':'Messung ist aus'):'⚠️ Das hat nicht geklappt. Bitte versuch es noch einmal.'); b.disabled=false; if(ok) laden(); };
  window.Z93_csv=async b=>{ b.disabled=true; const f=frage(true), n=(l,k)=>(l.find(x=>x[0]===k)||l[0])[1], pak=n(PAK,Z.paket), ger=n(GER,Z.geraet);
    try{ const r=await rpc('analyse_daten',f); if(!r||!r.ok) throw 0; const k=x=>String(Math.round(x*100)/100).replace('.',',');
      const rows=[['Datum','Bereich','Aktive Nutzer','Minuten','Öffnungen','Paket','Gerät'],...r.zeilen.map(z=>[dt(z[0],1),NAME[z[1]]||z[1],z[2],k(z[3]/60),z[4],pak,ger])];
      const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(x=>x.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})); a.download=`salesplace-analysedaten-${f.p_von}-bis-${f.p_bis}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); }
    catch(e){ toast('⚠️ Die Datei ließ sich nicht erstellen. Bitte versuch es noch einmal.'); } b.disabled=false; };
  // Handy: die Knöpfe oben lassen sich seitlich wischen, statt die ganze Seite breiter zu machen
  document.head.insertAdjacentHTML('beforeend','<style id="z93css">@media(max-width:1100px){.top{overflow-x:auto;scrollbar-width:none}.top::-webkit-scrollbar{display:none}.top>*{flex:none}.top .sp{flex:1}.top .btn{white-space:nowrap}}</style>');
  if(typeof I==='object'&&!I.kurve) I.kurve='<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>';
  if(!NAV.some(x=>x[0]==='analyse')) NAV.push(['analyse','Analysedaten','kurve',()=>0]);
  setInterval(()=>{ if(!document.hidden&&route()==='analyse'&&Z.at&&Date.now()-Z.at>60000) laden(); },5000);
  if(SESSION&&LOADED){ drawNav(); if(route()==='analyse') render(); }
})();
