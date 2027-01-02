/* ===== Salesplace App-Plus (r26 · Partner-Angebote ohne 3er-Grenze, Suche findet Partner-Angebote, Follower-Listen) =====
   Stories (Kontrastfarben, Halten = Pause, links ausgerichtet), Spotlight aufklappbar rechts,
   Ränge im Player passend zum Hintergrund, Pause-Symbol kurz einblenden, Partner-Siegel im Marktplatz,
   geteilte Beiträge im Chat, Vorschau vor dem Hochladen von Nachweisen, eigene Story über das Profilbild,
   Mitteilungen und Nachrichten links, Highlights beim Posten, Profil mit Highlights zuerst,
   Einstellungen als Kacheln mit Unterseiten.
   Einbinden: in app.html direkt vor </body>:  <script src="app-plus.js"></script> */
(function(){
  if(window.APLUS) return; window.APLUS = 1;
  const $ = id => document.getElementById(id);
  const esc2 = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* ---------- CSS ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .left-3{left:.75rem}
  .ht{color:#087A4B;font-weight:600;cursor:pointer;border-radius:4px}
  .ht:hover{text-decoration:underline}
  html:not(.light) .ht{color:#3FCF8E}
  #modal .ht{color:#7FE6B5}
  .ht-chips{display:flex;flex-wrap:wrap;gap:8px}
  .ht-chip{display:inline-flex;align-items:center;gap:4px;padding:7px 12px;border-radius:999px;border:1px solid rgb(var(--line,128 128 128) / .35);background:rgb(var(--panel,128 128 128) / .5);font-size:14px;line-height:1}
  .ht-chip b{color:#087A4B} html:not(.light) .ht-chip b{color:#3FCF8E}
  .ht-chip span{font-size:11px;opacity:.55;margin-left:4px}
  .ht-chip:hover{border-color:#087A4B}
  .ht-hint{font-size:11px;opacity:0;max-height:0;overflow:hidden;transition:opacity .2s,max-height .2s;color:#B4690E;margin:0}
  .ht-hint.on{opacity:.9;max-height:20px;margin-top:4px}
  .sr-box{position:relative}
  .sr-box .sr-ic{position:absolute;left:12px;top:50%;transform:translateY(-50%);opacity:.5;pointer-events:none}
  .sr-box .input{padding-left:38px;padding-right:36px}
  .sr-box input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none}
  .sr-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:50%;font-size:18px;line-height:1;opacity:.55}
  .object-contain{-o-object-fit:contain;object-fit:contain}
  .pl-fit{object-fit:contain!important;background:transparent!important}
  #modal .bg-gradient-to-t{z-index:25}
  .pl-acts{margin-left:auto;display:inline-flex;align-items:center;gap:10px;position:relative}
  .pl-menu{display:none;position:absolute;right:0;bottom:calc(100% + 10px);min-width:200px;background:rgba(14,26,43,.96);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:6px;z-index:40;box-shadow:0 12px 30px rgba(0,0,0,.4)}
  .pl-menu.open{display:block}
  .pl-mi{display:flex!important;align-items:center;gap:8px;width:100%;text-align:left;padding:10px 12px!important;border-radius:10px;font-size:14px!important;color:#fff!important;margin:0!important;background:none}
  .pl-mi:hover{background:rgba(255,255,255,.08)}
  .pl-bd{position:absolute;inset:-6%;width:112%;height:112%;object-fit:cover;filter:blur(28px) brightness(.55) saturate(1.2);pointer-events:none}
  /* Handy: Profil, Laufband */
  .pf-set{display:none}
  @media(max-width:767px){
    html[data-r="profile"] #app .flex-1.space-y-2 a[href="#create"]{display:none!important}
    .pf-set{display:flex;position:absolute;top:14px;right:14px;width:40px;height:40px;border-radius:50%;align-items:center;justify-content:center;border:1px solid rgb(var(--line));background:rgb(var(--panel));color:rgb(var(--fg));z-index:5}
    .adlane{display:none!important}
    .admarq{display:block!important;position:relative;width:100%;height:24px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent);mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)}
    .admarq-track{display:flex;align-items:center;height:100%;width:max-content;animation-name:admarq;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform}
    .admarq-it{display:inline-flex;align-items:center;gap:.45rem;white-space:nowrap;padding:0 1.25rem;height:100%;font-size:13px}
  }
  /* Player: Wischen + Aktionen rechts (Handy) */
  html.pl-open,html.pl-open body{overflow:hidden!important;overscroll-behavior:none}
  html.pl-open #modal{touch-action:none;overscroll-behavior:contain}
  html.pl-open #modal #psheet,html.pl-open #modal #plMenu{touch-action:auto}
  #pbar{transition:width .1s linear}
  @keyframes plUp{from{transform:translateY(100%)}to{transform:none}}
  @keyframes plDown{from{transform:translateY(-100%)}to{transform:none}}
  #modal .slide-up{animation:plUp .3s cubic-bezier(.2,.8,.2,1)!important}
  #modal .slide-down{animation:plDown .3s cubic-bezier(.2,.8,.2,1)!important}
  html.pl-open #modal > div{background:#000}
  .pl-side{position:absolute;right:8px;bottom:22px;display:flex;flex-direction:column;align-items:center;gap:16px;z-index:30}
  .pl-side>button{display:flex!important;flex-direction:column;align-items:center;gap:3px!important;margin:0!important;color:#fff}
  .pl-side .icbox{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(10,14,22,.38);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
  .pl-side .icbox svg{color:#fff;stroke:#fff}
  .pl-side .icon-on .icbox svg,.pl-side .icon-on .icbox svg *{color:#ff3b5c!important;stroke:#ff3b5c!important;fill:#ff3b5c!important}
  .pl-side .text-sm{font-size:12px;font-weight:700;text-shadow:0 1px 3px rgba(0,0,0,.6)}
  .pl-av{position:relative;margin-bottom:6px}
  .pl-av>span{display:block;border-radius:50%;box-shadow:0 0 0 2px #fff}
  .pl-av button{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);width:20px;height:20px;border-radius:50%;background:#e5484d;color:#fff;font-weight:800;font-size:15px;line-height:1;display:flex;align-items:center;justify-content:center;border:0}
  .pl-av button.on{background:#fff;color:#087A4B}
  .pl-side #plMenu{right:56px;bottom:0}
  @media(max-width:767px){ #modal .pl-has-side{padding-right:74px!important} #modal .pl-has-side .pl-acts{display:none} }
  /* Stories */
  .st-hd{left:12px!important;right:12px!important;justify-content:flex-start}
  .st-hd>button{flex:1 1 auto;justify-content:flex-start;text-align:left}
  .st-ui,.st-ui *{transition:color .2s}
  .st-hell .st-hd b,.st-hell .st-hd button,.st-hell .st-hd span{color:#111!important;text-shadow:0 0 6px rgba(255,255,255,.55)}
  .st-hell .st-hd .text-\\[11px\\]{color:rgba(0,0,0,.62)!important}
  .st-dunkel .st-hd b,.st-dunkel .st-hd button,.st-dunkel .st-hd span{text-shadow:0 1px 4px rgba(0,0,0,.55)}
  .st-hell .st-hd .rounded-full span{color:#C9D3E3!important;text-shadow:none}
  .st-schleier::before{content:"";position:absolute;left:0;right:0;top:0;height:120px;z-index:2;pointer-events:none;background:linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.6) 55%,transparent)}
  .st-ui .tpl-zitat>i:first-of-type{transform:translateY(56px)}
  .st-hell .st-bars>div{background:rgba(0,0,0,.2)!important}
  .st-hell .st-bars>div>div{background:#111!important}
  #modal .st-ui form .input{background:rgba(0,0,0,.5)!important;border-color:rgba(255,255,255,.3)!important;color:#fff!important}
  #modal .st-ui form .input::placeholder{color:rgba(255,255,255,.75)}
  .st-nav{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .st-pz{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:4;opacity:0;transition:opacity .15s}
  .st-halt .st-pz{opacity:1}
  .st-halt .st-hd,.st-halt .st-bars,.st-halt form{opacity:.25;transition:opacity .2s}
  /* Spotlight */
  .sp-card{background:#0E1A2B;border:1px solid #22324A;border-radius:14px;color:#fff;margin-bottom:10px;overflow:hidden}
  aside .sp-card{margin-bottom:0}
  .sp-h{width:100%;display:flex;align-items:center;gap:8px;padding:10px 14px;text-align:left;color:#fff}
  .sp-cr{color:#F1D58A;width:16px;height:16px}
  .sp-k{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#3FBF86}
  .sp-n{display:flex;align-items:center;gap:6px;margin-left:auto;min-width:0;font-size:13px}
  .sp-n b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px}
  .sp-ch{flex-shrink:0;opacity:.7;transition:transform .2s}
  .sp-card.open .sp-ch{transform:rotate(180deg)}
  .sp-b{display:none;padding:0 14px 12px}
  .sp-card.open .sp-b{display:block}
  .sp-a{font-size:14.5px;line-height:1.5;margin:0;white-space:pre-line;overflow-wrap:anywhere}
  .sp-q{font-size:12px;color:#8A9BB0;margin:6px 0 0}
  /* Geteilte Beiträge im Chat */
  .lkp{position:relative;display:block;width:min(300px,72vw);border-radius:14px;overflow:hidden;background:#0E1A2B;padding:0;border:1px solid rgb(var(--line));cursor:pointer}
  .lkp .m{display:block;width:100%;height:auto;max-height:420px;object-fit:contain;filter:blur(3px) saturate(1.05);transform:scale(1.04)}
  .lkp .tx{display:block;padding:22px 18px;min-height:150px;font-family:Georgia,serif;font-size:17px;line-height:1.45;color:#fff;white-space:pre-line;overflow-wrap:anywhere;filter:blur(2.2px);text-align:left}
  .lkp .lab{position:absolute;top:8px;left:8px;z-index:2;font-size:11px;font-weight:600;color:#fff;background:rgba(0,0,0,.5);padding:3px 8px;border-radius:999px;max-width:calc(100% - 16px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .lkp .go{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center}
  .lkp .go span{display:inline-flex;align-items:center;gap:6px;background:rgba(0,0,0,.6);color:#fff;font-weight:700;font-size:14px;padding:9px 18px;border-radius:999px;backdrop-filter:blur(4px)}
  .lkp:hover .go span{background:#087A4B}
  /* Nachweise: Vorschau */
  .nw-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
  .nw-t{position:relative;aspect-ratio:3/4;border-radius:10px;overflow:hidden;border:1px solid rgb(var(--line));background:rgb(var(--bg));display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;color:rgb(var(--muted));cursor:pointer;padding:0}
  .nw-t img{width:100%;height:100%;object-fit:cover}
  .nw-t .st{position:absolute;left:4px;right:4px;bottom:4px;font-size:10px;font-weight:700;border-radius:6px;padding:2px 4px;background:rgba(0,0,0,.62);color:#fff}
  .nw-ov{position:fixed;inset:0;z-index:80;background:rgba(4,8,14,.7);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
  .nw-box{background:rgb(var(--panel));border-radius:18px;width:min(520px,100%);max-height:92vh;overflow:auto;padding:18px}
  .nw-pv{border-radius:12px;overflow:hidden;border:1px solid rgb(var(--line));background:rgb(var(--bg));display:flex;align-items:center;justify-content:center;min-height:180px}
  .nw-pv img{max-width:100%;max-height:60vh;display:block}
  .nw-pv iframe{width:100%;height:60vh;border:0}
  /* Profil: eigene Story */
  .pf-st{cursor:pointer;border-radius:50%;padding:3px;background:conic-gradient(#D9B45A,#087A4B,#D9B45A)}
  .pf-st>*{box-shadow:0 0 0 3px rgb(var(--bg));border-radius:50%}
  /* Pause-Symbol im Player: kurz einblenden */
  .pz-flash{animation:pzFlash 1s ease forwards}
  @keyframes pzFlash{0%{opacity:0;transform:scale(.7)}18%{opacity:1;transform:scale(1)}70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.15)}}
  /* Mitteilungen + Nachrichten links */
  html[data-r="notifications"] #app .max-w-lg.mx-auto{max-width:calc(36rem + 2rem);margin-left:max(0px,calc((100% - 72rem)/2));margin-right:auto}
  .cmbox{margin:0!important;border-left:0!important;max-width:none!important}
  @media(max-width:767px){.cmbox{border-right:0!important}}
  /* Einstellungen */
  .set-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  @media(min-width:900px){.set-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
  .set-t{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;padding:14px;border-radius:16px;border:1px solid rgb(var(--line));background:rgb(var(--panel));transition:border-color .15s,transform .15s;min-height:112px}
  .set-t:hover{border-color:#087A4B}
  .set-t:active{transform:scale(.98)}
  .set-t .i{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(8,122,75,.1);color:#087A4B;font-size:18px}
  .set-t b{font-size:14.5px;display:block}
  .set-t span.s{font-size:12px;color:rgb(var(--muted));line-height:1.35}
  .set-back{display:inline-flex;align-items:center;gap:6px;font-size:14px;color:rgb(var(--muted));margin-bottom:10px}
  .set-back:hover{color:rgb(var(--fg))}
  .hl-opt{display:flex;align-items:flex-start;gap:12px;margin-top:14px;padding:12px 14px;border:1px solid rgb(var(--line));border-radius:14px;cursor:pointer}
  .hl-opt input{accent-color:#087A4B;width:18px;height:18px;margin-top:2px}`;
  document.head.appendChild(css);

  /* ---------- Route-Markierung + Nachbearbeitung nach jedem Rendern ---------- */
  const _render = render;
  render = function(){ const r=route(); if(r!=='einstellungen') S.setSub=null; document.documentElement.dataset.r=r; try{ htFix(); }catch(e){} const out=_render.apply(this,arguments); fixAll(); return out; };
  let fixQ=0; const fixSoon=()=>{ if(fixQ) return; fixQ=requestAnimationFrame(()=>{ fixQ=0; fixAll(); }); };
  const lvOwn=m=>{ const t=m.target.nodeType===1?m.target:m.target.parentElement; return !!(t&&t.closest&&t.closest('.chlv,#chlvo')); };
  new MutationObserver(ms=>{ if(ms.every(lvOwn)) return; fixSoon(); }).observe(document.body,{childList:true,subtree:true});
  function fixAll(){ try{ fixJobs(); }catch(e){}  try{ fixSeen(); }catch(e){} try{ fixOrt(); }catch(e){}   try{ fixNav(); }catch(e){} try{ fixProfil(); }catch(e){} try{ fixPartners(); }catch(e){} try{ fixSpot(); }catch(e){} try{ fixProfilStory(); }catch(e){} try{ fixPlayerRk(); }catch(e){} try{ fixNwThumbs(); }catch(e){} }

  /* ---------- Handy: Nachrichten unten, Profil aufgeräumt, Einstellungen im Profil ---------- */
  function fixNav(){
    const bar=document.querySelector('nav.fixed.bottom-0 .flex.justify-around'); if(!bar) return;
    let pl=bar.querySelector('.bn-msg');
    if(!pl){ bar.insertAdjacentHTML('beforeend',`<a href="#${S.user||window.CH_DEMO?'messages':'login'}" class="p-2 bn-msg ${S.user||window.CH_DEMO?'':'opacity-30'}" aria-label="Nachrichten"><span>${ic('chat')}</span></a>`); pl=bar.querySelector('.bn-msg'); const prof=bar.querySelector('a[href="#profile"]'); if(prof) bar.insertBefore(pl,prof); try{ markMsgs(); }catch(e){} }
    pl.firstElementChild.classList.toggle('icon-on', route()==='messages');
    let sr=bar.querySelector('.bn-search');
    if(!sr){ bar.insertAdjacentHTML('beforeend',`<a href="#search" class="p-2 bn-search" aria-label="Suche"><span>${ic('search')}</span></a>`); sr=bar.querySelector('.bn-search'); }
    const prof=bar.querySelector('a[href="#profile"],a[href="#login"]:last-child'); if(prof && sr.nextElementSibling!==prof) bar.insertBefore(sr,prof);
    if(pl.nextElementSibling!==sr) bar.insertBefore(pl,sr);
    sr.firstElementChild.classList.toggle('icon-on', route()==='search');
    document.querySelectorAll('header.md\\:hidden a[href="#search"]').forEach(a=>a.remove());
  }
  function fixProfil(){
    const r=route(), mob=window.innerWidth<768;
    const perk=document.querySelector('.perk-label'); const strip=perk&&perk.parentElement; if(strip) strip.style.display=(mob&&r==='profile')?'none':'';
    if(r!=='profile' || !S.member || S.member.partner) return;
    const head=document.querySelector('#app .flex.items-center.gap-5'); if(!head) return; const box=head.parentElement;
    const desc=[...box.children].find(c=>c.classList.contains('mt-5')&&c.classList.contains('space-y-2')&&c.classList.contains('text-left'));
    if(desc && desc.previousElementSibling!==head){ head.after(desc); desc.classList.remove('mt-5'); desc.style.marginTop='16px'; desc.style.marginBottom='4px'; }
    if(!box.querySelector('.pf-set')){ if(getComputedStyle(box).position==='static') box.style.position='relative'; box.insertAdjacentHTML('afterbegin',`<a href="#einstellungen" class="pf-set" aria-label="Einstellungen"><svg class="ci" style="width:20px;height:20px"><use href="#i-einstellungen"/></svg></a>`); }
  }

  /* ---------- Marktplatz: Siegel am Partnerbild, im Partner-Fenster nur einmal ---------- */
  function fixPartners(){
    document.querySelectorAll('#app button[onclick^="personModal"]').forEach(b=>{
      if(b.dataset.sl) return; b.dataset.sl='1';
      const av=b.firstElementChild; if(!av || av.querySelector('img[alt^="Siegel"]')) return;
      const w=document.createElement('span'); w.style.cssText='position:relative;display:inline-block;line-height:0';
      av.replaceWith(w); w.appendChild(av);
      w.insertAdjacentHTML('beforeend', SEAL.replace('width="26" height="26"','width="30" height="30"').replace('right:-6px;bottom:-2px','right:-2px;bottom:0'));
    });
  }
  if(typeof partnerModal==='function'){
    const _pm = partnerModal;
    partnerModal = function(){ const r=_pm.apply(this,arguments); try{ const s=document.querySelector('#modal .-mt-6 .relative.shrink-0 > img[alt^="Siegel"]'); if(s) s.remove(); }catch(e){} return r; };
  }

  /* ---------- Spotlight: kleines, aufklappbares Fenster (Desktop rechts über „Neueste Jobs“) ---------- */
  const DESK = () => window.matchMedia('(min-width:1024px)').matches;
  function spotData(){ try{ const b=bState(); const i=b?b.i-1:-1; const w=i>=0&&b.q&&b.q[i]?bWinner(i):null; return w?{w,q:b.q[i]}:null; }catch(e){ return null; } }
  window.APLUS_sp = () => { S.spOpen=!S.spOpen; try{ localStorage.setItem('ch_sp_open',S.spOpen?'1':'0'); }catch(e){} document.querySelectorAll('.sp-card').forEach(c=>c.classList.toggle('open',S.spOpen)); };
  try{ S.spOpen = localStorage.getItem('ch_sp_open')==='1'; }catch(e){}
  function spotCard(){ const d=spotData(); if(!d) return '';
    return `<div class="sp-card ${S.spOpen?'open':''}"><button class="sp-h" onclick="APLUS_sp()" aria-label="Spotlight aufklappen"><svg class="ci sp-cr"><use href="#i-krone"/></svg><span class="sp-k">Spotlight</span><span class="sp-n">${skAv(d.w.n,22,avatar(d.w.n),'shrink-0')}<b>${esc2(d.w.n)}</b></span><svg class="sp-ch" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
      <div class="sp-b"><p class="sp-a">„${esc2(d.w.t)}“</p><p class="sp-q">Sieger des letzten Einwand-Battles · auf „${esc2(d.q)}“</p></div></div>`; }
  function fixSpot(){
    const old=document.querySelector('#battle .bt-spot, #battle .bt-spot2, #battle .bt-spot-x'); if(!old) return;
    if(DESK()){ old.remove(); return; }
    const h=spotCard(); if(h) old.outerHTML=h; else old.remove();
  }
  if(typeof rightRail==='function'){
    const _rr = rightRail;
    rightRail = function(){ let h=_rr.apply(this,arguments); try{ const c=spotCard(); if(c){ const k='<div class="card p-4"><div class="flex justify-between mb-2"><p class="text-xs uppercase tracking-wider text-muted">Neueste Jobs'; const i=h.indexOf(k);
      h = i>0 ? h.slice(0,i)+c+h.slice(i) : h.replace(/(<aside[^>]*>)/, '$1'+c); } }catch(e){} return h; };
  }

  /* ---------- Player: Pause-Symbol nur kurz einblenden ---------- */
  if(typeof drawPlayer==='function' && typeof togglePause==='function'){
    const _dp = drawPlayer;
    drawPlayer = function(){ try{ htFix(); }catch(e){} const ov=document.querySelector('#modal video[autoplay]'); const keep=ov?{src:ov.currentSrc||ov.src,t:ov.currentTime}:null;
      const r=_dp.apply(this,arguments); try{ plSwap(); }catch(e){} plOpen(true); try{ plFit(); }catch(e){} try{ plMenu(); }catch(e){} try{ plSide(); }catch(e){} try{ plSound(keep); }catch(e){} try{
      const pz=document.querySelector('[aria-label="Pausiert"]'); const box=pz&&pz.parentElement;
      const p=S.player, dt=p&&p.pzAt?Date.now()-p.pzAt:99999;
      if(box){ if(dt<1000){ box.classList.add('pz-flash'); box.style.animationDelay=(-dt)+'ms'; } else box.remove(); }
      if(p && !p.paused && p.pzAt && dt<1000 && p.pzPlay){ const host=document.querySelector('.select-none[onclick*="togglePause"]'); if(host && !host.querySelector('.pl-flash')){ host.insertAdjacentHTML('beforeend',`<div class="pl-flash pz-flash absolute inset-0 flex items-center justify-center pointer-events-none" style="animation-delay:${-dt}ms"><svg width="64" height="64" viewBox="0 0 64 64" style="filter:drop-shadow(0 2px 10px rgba(0,0,0,.45))"><path d="M22 14l28 18-28 18z" fill="#fff"/></svg></div>`); } }
    }catch(e){} return r; };
    const _tp = togglePause;
    togglePause = function(){ if(S.player){ S.player.pzAt=Date.now(); S.player.pzPlay=!!S.player.paused; } return _tp.apply(this,arguments); };
  }

  /* ---------- Player: Bilder und Videos im richtigen Seitenverhältnis (nichts gestreckt oder beschnitten) ---------- */
  function plFit(){
    document.querySelectorAll('#modal img.absolute.inset-0, #modal video.absolute.inset-0').forEach(m=>{
      if(m.classList.contains('vidimg') || m.classList.contains('pl-bd') || m.dataset.fit) return;
      const r=m.getBoundingClientRect(); if(r.width<200) return;
      m.dataset.fit='1'; m.classList.add('pl-fit');
      const host=m.parentElement; if(!host) return; if(getComputedStyle(host).position==='static') host.style.position='relative'; host.style.overflow='hidden';
      if(m.tagName==='IMG' && !host.querySelector('.pl-bd')){ const bd=document.createElement('img'); bd.className='pl-bd'; bd.src=m.currentSrc||m.src; bd.alt=''; bd.setAttribute('aria-hidden','true'); host.insertBefore(bd,m); }
      if(m.tagName==='IMG'){ const fit=()=>plBand(m,host); if(m.complete&&m.naturalWidth) fit(); else m.addEventListener('load',fit,{once:true}); }
      if(m.tagName==='VIDEO'){ host.style.background='#000'; }
    });
  }

  // Bild genau auf seine sichtbare Fläche setzen und die Kanten weich in den Hintergrund auslaufen lassen
  function plBand(m,host){
    const W=host.clientWidth, H=host.clientHeight, nw=m.naturalWidth, nh=m.naturalHeight; if(!W||!H||!nw||!nh) return;
    const sc=Math.min(W/nw,H/nh), w=nw*sc, h=nh*sc, top=(H-h)/2, left=(W-w)/2;
    Object.assign(m.style,{inset:'auto',top:top+'px',left:left+'px',width:w+'px',height:h+'px',objectFit:'fill'});
    const g = h<H-4 ? 'linear-gradient(to bottom,transparent 0,#000 9%,#000 91%,transparent 100%)' : w<W-4 ? 'linear-gradient(to right,transparent 0,#000 9%,#000 91%,transparent 100%)' : 'none';
    m.style.webkitMaskImage=g; m.style.maskImage=g;
  }
  window.addEventListener('resize',()=>{ document.querySelectorAll('#modal img.pl-fit').forEach(m=>plBand(m,m.parentElement)); });

  /* ---------- Player: Highlight, Nur im Feed, Bearbeiten, Zurückziehen bzw. Melden im Menü neben „Senden“ ---------- */
  window.APLUS_plm = e => { if(e) e.stopPropagation(); const mn=$('plMenu'); if(mn) mn.classList.toggle('open'); };
  document.addEventListener('pointerdown', e=>{ const mn=$('plMenu'); if(mn && mn.classList.contains('open') && !e.target.closest('#plMenu') && !e.target.closest('.pl-more')) mn.classList.remove('open'); }, true);
  function plMenu(){
    const ov=document.querySelector('#modal .bg-gradient-to-t'); if(!ov || ov.querySelector('.pl-more')) return;
    const row=ov.querySelector('span.flex.gap-4.mt-1'), rep=ov.querySelector('button[onclick*="reportPost"]'), share=ov.querySelector('[aria-label="Teilen"]');
    if(!share || (!row && !rep)) return;
    const items=row?[...row.children]:[rep];
    const mn=document.createElement('div'); mn.id='plMenu'; mn.className='pl-menu';
    items.forEach(b=>{ b.className='pl-mi'; b.style.color=''; const f=b.getAttribute('onclick')||''; b.setAttribute('onclick',f+';var m=document.getElementById(\'plMenu\');if(m)m.classList.remove(\'open\')'); mn.appendChild(b); });
    if(row) row.remove();
    const wrap=document.createElement('span'); wrap.className='pl-acts'; share.replaceWith(wrap); share.classList.remove('ml-auto');
    wrap.insertAdjacentHTML('beforeend',`<button class="pl-more" onclick="APLUS_plm(event)" aria-label="Einstellungen zum Beitrag"><span class="icbox"><svg class="ci" style="width:20px;height:20px"><use href="#i-einstellungen"/></svg></span></button>`);
    wrap.appendChild(share); wrap.appendChild(mn);
  }

  /* ---------- Player: Kurzvideos mit Ton (im Feed bleiben sie stumm) ---------- */
  const SPK_ON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const SPK_OFF='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';
  window.APLUS_snd = e => { if(e) e.stopPropagation(); const v=document.querySelector('#modal video[autoplay]'); if(!v) return; S.muted=!v.muted; v.muted=S.muted; if(!S.muted){ v.volume=1; v.play().catch(()=>{}); } const b=$('plSnd'); if(b) b.innerHTML=v.muted?SPK_OFF:SPK_ON; };
  function plSound(keep){
    const v=document.querySelector('#modal video[autoplay]'); if(!v) return;
    v.removeAttribute('onclick'); v.onclick=null;
    if(keep && keep.src && v.src===keep.src.split('#')[0] || keep && keep.src && (v.currentSrc||v.src)===keep.src){ if(keep.t>0){ const st=()=>{ try{ v.currentTime=keep.t; }catch(e){} }; if(v.readyState>=1) st(); else v.addEventListener('loadedmetadata',st,{once:true}); } }
    v.muted = S.muted===true; v.volume=1;
    if(S.player && S.player.paused){ v.pause(); }
    else { const p=v.play(); if(p) p.catch(()=>{ v.muted=true; v.play().catch(()=>{}); const b=$('plSnd'); if(b) b.innerHTML=SPK_OFF; }); }
    if(!$('plSnd')){ const host=v.closest('.relative')||v.parentElement; host.insertAdjacentHTML('beforeend',`<button id="plSnd" onclick="APLUS_snd(event)" aria-label="Ton an oder aus" style="position:absolute;top:58px;right:14px;z-index:30;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);color:#fff">${v.muted?SPK_OFF:SPK_ON}</button>`); }
  }

  /* ---------- Player: Zeit und Fortschritt passend zum Kurzvideo ---------- */
  if(typeof updBar==='function'){
    const _ub = updBar;
    updBar = function(){ const v=document.querySelector('#modal video[autoplay]');
      if(!v || !isFinite(v.duration) || !v.duration) return _ub.apply(this,arguments);
      const b=$('pbar'), t=$('ptime'); if(b){ b.style.transition='none'; b.style.width=(v.currentTime/v.duration*100)+'%'; } if(t) t.textContent=Math.max(0,Math.ceil(v.duration-v.currentTime))+'s'; };
  }
  // flüssig: Balken bei jedem Bild neu setzen, solange ein Video im Player läuft
  let rafOn=false;
  function plRaf(){ const v=document.querySelector('#modal video[autoplay]');
    if(!v){ rafOn=false; return; }
    if(!v.paused && isFinite(v.duration) && v.duration){ const bb=$('pbar'); if(bb){ bb.style.transition='none'; bb.style.width=(v.currentTime/v.duration*100)+'%'; } const t=$('ptime'); if(t) t.textContent=Math.max(0,Math.ceil(v.duration-v.currentTime))+'s'; }
    requestAnimationFrame(plRaf); }
  document.addEventListener('play', e=>{ if(e.target && e.target.matches && e.target.matches('#modal video[autoplay]') && !rafOn){ rafOn=true; requestAnimationFrame(plRaf); } }, true);
  document.addEventListener('timeupdate', e=>{ if(e.target && e.target.matches && e.target.matches('#modal video[autoplay]')) try{ updBar(); }catch(x){} }, true);
  document.addEventListener('loadedmetadata', e=>{ if(e.target && e.target.matches && e.target.matches('#modal video[autoplay]')) try{ updBar(); }catch(x){} }, true);

  /* ---------- Player: Wischen wie bei TikTok (folgt dem Finger, gleitet weich weiter, lädt nach) ---------- */
  const plBox = () => { const f=document.querySelector('#modal > div'); return f && f.firstElementChild; };
  const plBlocked = t => !!(t.closest && (t.closest('#psheet') || t.closest('#plMenu') || t.closest('#chatwrap') || t.closest('.nw-ov') || t.closest('input,textarea,select')));
  const plOpen = on => document.documentElement.classList.toggle('pl-open', !!on);
  function canNext(){ const p=S.player; if(!p) return false; return p.i < PL().length-1 || (S.user && S.rpMore && (S.plist===S.feedList||(S.plist&&S.plist===S.plItems))); }
  function plMore(){ if(S._plLoad || !S.rpMore || !(S.plist===S.feedList||(S.plist&&S.plist===S.plItems))) return Promise.resolve(false); S._plLoad=true; const n0=(S.feedList||[]).length;
    return feedLoad(true).then(()=>{ S._plLoad=false; if(S.plist&&S.plist===S.plItems&&window.APLUS_plRebuild) return APLUS_plRebuild(); if(route()==='feed' && S.feedList && S.feedList.length>n0){ S.plist=S.feedList; return true; } return false; }).catch(()=>{ S._plLoad=false; return false; }); }
  function plBump(dir){ const b=plBox(); if(!b) return; b.style.transition='transform .18s ease-out'; b.style.transform=`translateY(${dir*-36}px)`; setTimeout(()=>{ b.style.transform=''; },180);
    if(dir>0 && S.user && !$('plEnd')){ b.insertAdjacentHTML('beforeend','<div id="plEnd" style="position:absolute;left:50%;bottom:110px;transform:translateX(-50%);z-index:40;background:rgba(14,26,43,.92);color:#fff;font-size:13px;font-weight:600;padding:9px 16px;border-radius:999px;white-space:nowrap">Du bist durch – das waren alle Beiträge</div>'); setTimeout(()=>{ const e=$('plEnd'); if(e) e.remove(); },1800); } }
  if(typeof nextP==='function'){
    const _np = nextP;
    nextP = function(){ const p=S.player; if(!p) return; const n=PL().length;
      if(S.user && p.i>=n-4) plMore();                     // rechtzeitig nachladen
      if(S.user && p.i>=n-1){ plMore().then(ok=>{ if(ok && S.player) _np(); else plBump(1); }); return; }
      return _np.apply(this,arguments); };
  }
  if(typeof stopPlayer==='function'){ const _sp=stopPlayer; stopPlayer=function(){ plOpen(false); return _sp.apply(this,arguments); }; }
  if(typeof closeModal==='function'){ const _cm=closeModal; closeModal=function(){ const r=_cm.apply(this,arguments); if(!S.player) plOpen(false); return r; }; }
  setInterval(()=>{ if(!S.player && document.documentElement.classList.contains('pl-open')) plOpen(false); },1000);
  let dg=null;
  document.addEventListener('touchstart', e=>{ if(!S.player || e.touches.length>1 || plBlocked(e.target) || S.breath) { dg=null; return; }
    dg={y:e.touches[0].clientY, x:e.touches[0].clientX, t:Date.now(), dy:0, dir:null}; const b=plBox(); if(b) b.style.transition='none'; }, {capture:true, passive:true});
  document.addEventListener('touchmove', e=>{ if(!S.player) return; if(!dg){ if(!plBlocked(e.target)) e.preventDefault(); return; }
    const dy=e.touches[0].clientY-dg.y, dx=e.touches[0].clientX-dg.x;
    if(!dg.dir && (Math.abs(dy)>8 || Math.abs(dx)>8)) dg.dir = Math.abs(dy)>Math.abs(dx) ? 'v' : 'h';
    if(dg.dir!=='h') e.preventDefault();               // kein Scrollen der Seite dahinter, kein Scrollbalken
    if(dg.dir==='v'){ dg.dy=dy; const b=plBox(); const edge=(dy<0&&!canNext())||(dy>0&&S.player.i===0); if(b) b.style.transform=`translateY(${edge?dy*.22:dy}px)`; }
  }, {capture:true, passive:false});
  window.addEventListener('touchend', e=>{ if(!dg) return; const d=dg; dg=null; if(d.dir!=='v' || !S.player) return;
    e.stopPropagation();                                 // alte Wisch-Erkennung nicht zusätzlich auslösen
    const b=plBox(), H=window.innerHeight, v=Math.abs(d.dy)/Math.max(1,Date.now()-d.t), go=Math.abs(d.dy)>H*.16 || (v>.45 && Math.abs(d.dy)>30);
    const out=(dir,fn)=>{ if(!b) return fn(); b.style.transition='transform .22s cubic-bezier(.3,.7,.4,1)'; b.style.transform=`translateY(${dir*105}%)`; setTimeout(()=>{ S._plSwipe=true; fn(); S._plSwipe=false; },200); };
    if(go && d.dy<0 && canNext()){ if(S.player.i>=PL().length-1){ if(b){ b.style.transition='transform .2s'; b.style.transform=''; } nextP(); } else out(-1,()=>nextP()); }
    else if(go && d.dy>0 && S.player.i>0) out(1,()=>prevP());
    else if(b){ b.style.transition='transform .26s cubic-bezier(.2,.8,.2,1)'; b.style.transform=''; if(go && d.dy<0) plBump(1); }
  }, {capture:true});

  /* ---------- Handy: Aktionen im Player rechts übereinander (wie TikTok / Instagram) ---------- */
  window.APLUS_fol = async (mid,btn) => { if(btn) btn.disabled=true; try{ const j=await rpc('folgen_umschalten',{p_member:mid}); if(j&&j.ok){ (PL()||[]).forEach(x=>{ if(x&&x.mid===mid) x.folge=j.folge; }); const b=$('plFol'); if(b){ b.classList.toggle('on',!!j.folge); b.innerHTML=j.folge?'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>':'+'; } } }catch(e){} if(btn) btn.disabled=false; };
  function plSide(){
    if(window.innerWidth>=768) return; const ov=document.querySelector('#modal .bg-gradient-to-t'); if(!ov || ov.querySelector('.pl-side')) return;
    const p=S.player, post=p&&PL()[p.i]; if(!post) return;
    const like=ov.querySelector('[onclick*="toggleLike"]'), com=ov.querySelector('[onclick*="commentsP"]'), share=ov.querySelector('[aria-label="Teilen"]'), more=ov.querySelector('.pl-more'); if(!like) return;
    const col=document.createElement('div'); col.className='pl-side';
    if(post.real && !post.mine && post.mid){ col.insertAdjacentHTML('beforeend',`<div class="pl-av"><span onclick="event.stopPropagation();closeModal();stopPlayer();openProfile(${post.mid})">${(()=>{ const av=avatar(post.a); if(window.APLUS_skCtx) APLUS_skCtx(post.mid); return skAv(post.a,46,av,'shrink-0'); })()}</span><button id="plFol" class="${post.folge?'on':''}" onclick="event.stopPropagation();APLUS_fol(${post.mid},this)" aria-label="Folgen">${post.folge?'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>':'+'}</button></div>`); }
    [like,com,share,more].filter(Boolean).forEach(b=>{ b.classList.remove('ml-auto'); col.appendChild(b); });
    ov.appendChild(col); ov.classList.add('pl-has-side');
    const pm=$('plMenu'); if(pm) col.appendChild(pm);
  }

  /* ---------- Stories ---------- */
  function lum(r,g,b){ const f=v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return .2126*f(r)+.7152*f(g)+.0722*f(b); }
  function colorsIn(str){ const out=[]; String(str||'').replace(/#([0-9a-f]{3,8})\b/gi,(m,h)=>{ if(h.length===3) h=h.split('').map(c=>c+c).join(''); out.push([parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]); }).replace(/rgba?\(([^)]+)\)/g,(m,a)=>{ const p=a.split(/[ ,/]+/).map(parseFloat); if(p.length>=3&&!(p[3]===0)) out.push(p.slice(0,3)); }); return out; }
  function setTone(box,light){ box.classList.toggle('st-hell',!!light); box.classList.toggle('st-dunkel',!light); }
  function stTone(box,hd){
    const it=(()=>{ try{ return S.st[S.sv.g].items[S.sv.i]; }catch(e){ return null; } })()||{};
    box.classList.remove('st-schleier');
    if(it.medaille||it.abzeichen) return setTone(box,false);   // Bühne für Medaillen und Abzeichen ist immer dunkel
    if(!it.media_url){   // Vorlage oder Farbe: Die Vorlage weiß selbst, ob sie hell oder dunkel ist
      const v=it.vorlage&&TPLS.find(x=>x.id===it.vorlage);
      if(v){ const c=colorsIn(v.c)[0]; return setTone(box, !!c&&lum(...c)<.4); }
      if(!it.vorlage) return setTone(box, it.farbe===2);
    }
    const media=box.querySelector('.absolute.inset-0 img, .absolute.inset-0 video');
    const hr=hd.getBoundingClientRect(), br=box.getBoundingClientRect();
    const fromBg = () => { // Hintergrund an der Stelle der Kopfzeile
      const x=hr.left+Math.min(60,hr.width/2), y=hr.top+hr.height/2; let light=false, found=false;
      for(const el of document.elementsFromPoint(x,y)){ if(hd.contains(el)) continue; const cs=getComputedStyle(el); const c=colorsIn(cs.backgroundImage!=='none'?cs.backgroundImage:'').concat(cs.backgroundColor&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='transparent'?colorsIn(cs.backgroundColor):[]);
        if(c.length){ const L=c.reduce((s,v)=>s+lum(...v),0)/c.length; light=L>.45; found=true; break; } if(el===box) break; }
      setTone(box, found?light:false);
    };
    if(!media || media.tagName==='VIDEO'){ if(media){ try{ sampleEl(media); return; }catch(e){} } return fromBg(); }
    const go = () => {
      const nw=media.naturalWidth, nh=media.naturalHeight; if(!nw||!nh) return fromBg();
      const sc=Math.min(br.width/nw, br.height/nh), dw=nw*sc, dh=nh*sc, dx=br.left+(br.width-dw)/2, dy=br.top+(br.height-dh)/2;
      const top=Math.max(hr.top,dy), bot=Math.min(hr.bottom,dy+dh), share=Math.max(0,bot-top)/Math.max(1,hr.height);
      if(share<.02) return setTone(box,false); // Kopfzeile liegt (fast) nur auf dem schwarzen Rand
      const im=new Image(); im.crossOrigin='anonymous';
      im.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=64; c.height=16; const x=c.getContext('2d');
          const sy=(top-dy)/sc, sh=Math.max(1,(bot-top)/sc), sx=Math.max(0,(hr.left-dx)/sc), sw=Math.max(1,Math.min(nw-sx,hr.width/sc));
          x.drawImage(im,sx,sy,sw,sh,0,0,64,16); const d=x.getImageData(0,0,64,16).data; let L=0,n=0; for(let k=0;k<d.length;k+=4){ L+=lum(d[k],d[k+1],d[k+2]); n++; }
          const l=[]; for(let k=0;k<d.length;k+=4) l.push(lum(d[k],d[k+1],d[k+2])); l.sort((a,b)=>a-b);
          const breit=dx<=hr.left+1&&dx+dw>=hr.right-1, hell=breit&&share>.95&&l[Math.floor(l.length*.05)]>.32; setTone(box,hell); box.classList.toggle('st-schleier',!hell&&l[Math.floor(l.length*.95)]>.18); }catch(e){ setTone(box,false); box.classList.add('st-schleier'); } };
      im.onerror=()=>{ setTone(box,false); box.classList.add('st-schleier'); };
      im.src=media.currentSrc||media.src; if(im.complete&&im.naturalWidth) im.onload();
    };
    if(media.complete) go(); else media.addEventListener('load',go,{once:true});
    function sampleEl(v){ const c=document.createElement('canvas'); c.width=32; c.height=8; const x=c.getContext('2d'); const run=()=>{ try{ x.drawImage(v,0,0,v.videoWidth,v.videoHeight*.15,0,0,32,8); const d=x.getImageData(0,0,32,8).data; let L=0,n=0; for(let k=0;k<d.length;k+=4){ L+=lum(d[k],d[k+1],d[k+2]); n++; } setTone(box,false); box.classList.add('st-schleier'); }catch(e){ setTone(box,false); box.classList.add('st-schleier'); } }; if(v.readyState>=2) run(); else v.addEventListener('loadeddata',run,{once:true}); }
  }
  function stHold(box){
    const nav=[...box.querySelectorAll(':scope > .absolute.inset-x-0.flex')].find(d=>d.querySelector('[onclick*="stNext"]')); if(!nav) return;
    nav.classList.add('st-nav'); box.insertAdjacentHTML('beforeend','<div class="st-pz"><svg width="56" height="56" viewBox="0 0 64 64" style="filter:drop-shadow(0 2px 10px rgba(0,0,0,.45))"><rect x="17" y="12" width="10" height="40" rx="3" fill="#fff"/><rect x="37" y="12" width="10" height="40" rx="3" fill="#fff"/></svg></div>');
    let tmr=null, held=false, eat=false;
    const start=e=>{ if(e.button>0) return; eat=false; clearTimeout(tmr); tmr=setTimeout(()=>{ const s=S.sv; if(!s) return; held=true; eat=true; if(s.hold==null) s.hold=Date.now()-s.t0; const v=$('stv'); if(v) v.pause(); box.classList.add('st-halt'); },220); };
    const end=()=>{ clearTimeout(tmr); if(!held) return; held=false; const s=S.sv; if(s&&s.hold!=null){ s.t0=Date.now()-s.hold; s.hold=null; } const v=$('stv'); if(v) v.play().catch(()=>{}); box.classList.remove('st-halt'); };
    nav.addEventListener('pointerdown',start); ['pointerup','pointercancel','pointerleave'].forEach(t=>nav.addEventListener(t,end));
    nav.addEventListener('click',e=>{ if(eat){ e.stopPropagation(); e.preventDefault(); eat=false; } },true);
    nav.addEventListener('contextmenu',e=>e.preventDefault());
  }
  if(typeof stDraw==='function'){
    const _sd = stDraw;
    stDraw = function(){ const r=_sd.apply(this,arguments); try{
      const box=document.querySelector('#modal .dark-zone > div.relative'); if(!box) return r;
      const hd=[...box.children].find(d=>d.querySelector&&d.querySelector('[onclick*="stClose"]')&&d.style.top==='16px');
      const bars=[...box.children].find(d=>d.querySelector&&d.querySelector('[id^="stb"]'));
      if(hd){ hd.classList.add('st-hd'); } if(bars) bars.classList.add('st-bars');
      box.classList.add('st-ui'); if(hd) stTone(box,hd); stHold(box);
      document.onkeydown = e=>{ if(!S.sv) return; if(e.key==='ArrowRight') stNext(); else if(e.key==='ArrowLeft') stPrev(); else if(e.key==='Escape') stClose(); };
    }catch(e){} return r; };
  }

  /* ---------- Posten: selbst entscheiden, ob der Beitrag in die Highlights kommt ---------- */
  if(typeof cfKatOpen==='function'){
    const _ko = cfKatOpen;
    cfKatOpen = function(){ const r=_ko.apply(this,arguments); try{
      const go=$('cfGo'); if(go && !$('cfHl')){ const f=S.cf||{};
        go.insertAdjacentHTML('beforebegin',`<label class="hl-opt"><input type="checkbox" id="cfHl" ${f.hl?'checked':''} onchange="S.cf&&(S.cf.hl=this.checked)"><span><b class="block text-sm"><svg class="ci"><use href="#i-stern_voll"/></svg> In meinen Highlights zeigen</b><span class="block text-xs text-muted mt-0.5">Highlights stehen ganz vorne in deinem Profil. Bis zu 3 Highlights stehen ganz oben in deinem Profil. Auftraggeber sehen sie nach der Freischaltung.</span></span></label>`); }
    }catch(e){} return r; };
  }
  const _rpc = rpc;
  rpc = async function(fn,args){
    const wantHl = fn==='post_neu' && S.cf && S.cf.hl;
    const res = await _rpc.apply(this,arguments);
    if(wantHl && res && res.ok && res.id){
      try{ const j=await _rpc('post_highlight',{p_id:res.id,p_an:true});
        if(j&&j.ok){ if(S.member) delete S.hl[S.member.id]; }
        else if(j&&j.grund==='max') setTimeout(()=>alert('Dein Beitrag ist online. In die Highlights konnte er nicht, weil du schon 3 hast. Nimm erst eines raus.'),300);
      }catch(e){}
    }
    return res;
  };

  /* ---------- Profil: Highlights zuerst, Beiträge rechts daneben ---------- */
  profTabs = function(mid,posts,own){
    if(S.member){ if(S.hl[mid]===undefined){ S.hl[mid]=null; hlLoad(mid); } const hl=(S.hl[mid]||[]).slice(0,3);
      const strip = S.hl[mid]===null ? '' : hl.length ? `<div class="mt-8"><p class="text-xs uppercase tracking-wider text-gold font-semibold mb-2"><svg class="ci"><use href="#i-stern_voll"/></svg> Highlights</p>${(S.hlListe=S.hlListe||{},S.hlListe[mid]=hl,postGrid(hl,false)).replace('mt-8 ','').replace(/S\.plist=S\.plistReal/g,`S.plist=S.hlListe[${+mid}]`)}</div>`
        : own ? `<div class="mt-8 rounded-xl border border-dashed border-line p-4 text-sm text-muted"><b class="text-gold"><svg class="ci"><use href="#i-stern_voll"/></svg> Highlights</b> · Pinne bis zu 3 Beiträge ganz oben in dein Profil: Beitrag öffnen und auf „<svg class="ci"><use href="#i-stern"/></svg> Highlight“ tippen.</div>` : '';
      const ids=new Set(hl.map(x=>x.id)), rest=(posts||[]).filter(x=>!ids.has(x.id));
      return `${strip}<div class="flex gap-6 border-b border-line mt-8"><span class="pb-2 text-sm font-semibold" style="border-bottom:2px solid #087A4B">Beiträge</span></div>${rest.length||!hl.length?postGrid(rest,own).replace('mt-8 ','mt-3 '):'<p class="mt-6 text-sm text-muted text-center">Weitere Beiträge erscheinen hier.</p>'}`; }
    const t=S.ptab[mid]||'hl'; if(t==='hl'&&S.hl[mid]===undefined){ S.hl[mid]=null; hlLoad(mid); }
    const tab=(k,l)=>`<button onclick="S.ptab[${mid}]='${k}';render()" class="pb-2 text-sm font-semibold" style="border-bottom:2px solid ${t===k?'#087A4B':'transparent'};color:${t===k?'rgb(var(--fg))':'rgb(var(--muted))'}">${l}</button>`;
    const hl=S.hl[mid];
    return `<div class="flex gap-6 border-b border-line mt-8">${tab('hl','<svg class="ci"><use href="#i-stern_voll"/></svg> Highlights')}${tab('alle','Beiträge')}</div>
      ${t==='hl'?`${own?`<p class="text-xs text-muted mt-3">Deine besten Beiträge, maximal 6. Auftraggeber sehen nach der Freischaltung nur diese. Beim Posten kannst du direkt „In meinen Highlights zeigen“ wählen, oder du öffnest einen Beitrag und tippst auf „<svg class="ci"><use href="#i-stern"/></svg> Highlight“.</p>`:''}${hl===null?'<p class="mt-6 text-sm text-muted text-center">Lädt …</p>':hl&&hl.length?postGrid(hl,false).replace('mt-8 ','mt-3 '):`<div class="mt-6 text-sm text-muted text-center">${own?'Noch keine Highlights.':'Noch keine Highlights.'} <button class="text-gold font-semibold" onclick="S.ptab[${mid}]='alle';render()">Alle Beiträge ansehen →</button></div>`}`
        :postGrid(posts,own).replace('mt-8 ','mt-3 ')}`;
  };

  /* ---------- Einstellungen: Kacheln mit Unterseiten ---------- */
  const SET = [
    ['mitgliedschaft','Mitgliedschaft','Dein Plan, Rechnungen und Kündigung','siegel',t=>/^Mitgliedschaft/.test(t)],
    ['profil','Profil bearbeiten','Bild, Angaben und Profiltext','profil',t=>/^(Profilbild|Über dich|Profiltext|Angaben)/.test(t)],
    ['cv','Ausweis & Nachweise','Verifizierung, Lebenslauf und Zertifikate','dokument',t=>/^(Verifizierung|Lebenslauf|Nachweise)/.test(t)],
    ['feed','Feed','Themen, Atempause und Timer','feedeinstellungen',t=>/^Feed/.test(t)],
    ['abzeichen','Abzeichen','Was in deinem Profil zu sehen ist','medaille',t=>/^(Welche Abzeichen|Abzeichen mit Partner)/.test(t)],
    ['einladen','Freunde einladen','Dein persönlicher Einladungslink','handschlag',t=>/^Member einladen/.test(t)],
    ['benachrichtigungen','Benachrichtigungen','Was du mitbekommst','mitteilungen',t=>/^Benachrichtigung/.test(t)],
    ['blockiert','Blockiert','Mitglieder, die du blockiert hast','verboten',t=>/^Blockiert/.test(t)],
    ['support','Support','Fragen, Fehler und Ideen','hilfe',t=>/^Support/.test(t)],
    ['konto','Konto','Abmelden und Rechtliches','einstellungen',t=>/^Konto/.test(t)]
  ];
  const _settings = PAGES.einstellungen;
  function setCards(){
    const d=document.createElement('div'); d.innerHTML=_settings(); const root=d.firstElementChild||d;
    const groups={}; [...root.children].forEach(c=>{ if(/^H1$/.test(c.tagName)) return;
      const tt=c.querySelector('.font-semibold'); const t=((tt||c).textContent||'').replace(/\s+/g,' ').trim(); if(/^Darstellung/.test(t)) return; const g=(SET.find(s=>s[4](t))||['weitere'])[0];
      (groups[g]=groups[g]||[]).push(c.outerHTML); });
    return groups;
  }
  PAGES.einstellungen = function(){
    const G=setCards(), sub=S.setSub, def=SET.find(s=>s[0]===sub);
    if(sub && (G[sub]||sub==='konto'||sub==='support'||(sub==='mitgliedschaft'&&S.member))){
      const title=def?def[1]:'Weitere Einstellungen';
      let extra='';
      if(sub==='mitgliedschaft') extra=typeof APLUS_mgCard==='function'?APLUS_mgCard():'';
      if(sub==='konto'){
        extra=`<div class="card p-4 text-sm space-y-2"><p class="font-semibold">Rechtliches</p><p class="text-muted">${typeof LEGAL==='function'?LEGAL():''} · <button class="hover:underline" onclick="legalOpen('widerruf')">Widerruf</button></p></div>
          ${S.user?`<button onclick="doLogout()" class="btn-ghost w-full">Abmelden</button>`:''}`; }
      if(sub==='support') extra=typeof APLUS_supCard==='function'?APLUS_supCard():'';
      return `<div class="ch-left sm px-4 py-6 space-y-4"><button class="set-back" onclick="S.setSub=null;render();scrollTo(0,0)">‹ Einstellungen</button>
        <h1 class="font-serif text-2xl" style="margin-top:0">${esc2(title)}</h1>${(G[sub]||[]).filter(h=>!(sub==='konto'&&/Sprache · Datenschutz/.test(h))).join('')}${extra}</div>`;
    }
    const tiles=SET.filter(s=>G[s[0]]||s[0]==='konto'||((s[0]==='support'||s[0]==='mitgliedschaft')&&S.member));
    if(G.weitere) tiles.push(['weitere','Weitere','Alle übrigen Einstellungen','menue']);
    return `<div class="ch-left sm px-4 py-6">${window.innerWidth<768?'<a class="set-back" href="#profile">‹ Profil</a>':''}<h1 class="font-serif text-2xl mb-4">Einstellungen</h1>
      <div class="set-grid">${tiles.map(s=>`<button class="set-t" onclick="S.setSub='${s[0]}';render();scrollTo(0,0)"><span class="i"><svg class="ci" style="width:20px;height:20px"><use href="#i-${s[3]}"/></svg></span><span><b>${s[1]}</b><span class="s">${s[2]}</span></span></button>`).join('')}</div></div>`;
  };

  /* ---------- Player: Ränge passend zum Hintergrund ---------- */
  function lumOf(css){ const c=colorsIn(css)[0]; return c?lum(...c):0; }
  function mix(c,t,a){ return c.map((v,i)=>Math.round(v*(1-a)+t[i]*a)); }
  function fixPlayerRk(){
    const ov=document.querySelector('#modal .bg-gradient-to-t'); if(!ov || ov.dataset.rk) return; ov.dataset.rk='1';
    // Hintergrund der Namenszeile: Bild darunter, abgedunkelt durch den Verlauf
    let bg=0.05; const img=document.querySelector('#modal img.vidimg, #modal img.object-cover, #modal img');
    try{ if(img && img.complete && img.naturalWidth){ const c=document.createElement('canvas'); c.width=24; c.height=8; const x=c.getContext('2d'); x.drawImage(img,0,img.naturalHeight*.82,img.naturalWidth,img.naturalHeight*.18,0,0,24,8); const d=x.getImageData(0,0,24,8).data; let L=0,n=0; for(let k=0;k<d.length;k+=4){ L+=lum(d[k],d[k+1],d[k+2]); n++; } bg=(L/n)*0.18; } }catch(e){}
    const light = bg>0.5;
    ov.querySelectorAll('.rk').forEach(rk=>{
      const c=colorsIn(getComputedStyle(rk).color)[0]||[200,200,200], L=lum(...c);
      let nc=c; if(!light && L<0.5) nc=mix(c,[255,255,255],0.62); if(light && L>0.25) nc=mix(c,[0,0,0],0.65);
      const col=`rgb(${nc.join(',')})`;
      rk.style.setProperty('color',col,'important'); rk.style.setProperty('border-color',`rgba(${nc.join(',')},.7)`,'important');
      rk.style.setProperty('background',light?'rgba(255,255,255,.55)':'rgba(0,0,0,.28)','important');
    });
  }

  /* ---------- Profil: eigene Story über das Profilbild ---------- */
  function fixProfilStory(){
    if(route()!=='profile' || !S.member || S.member.partner) return;
    const av=document.querySelector('#app .flex.items-center.gap-5 > .relative.shrink-0'); if(!av || av.dataset.st) return; av.dataset.st='1';
    if(S.st===undefined){ S.st=null; stLoad().then(()=>{ av.dataset.st=''; fixProfilStory(); }); return; }
    const l=S.st||[], own=l.findIndex(g=>g.ich);
    av.style.cursor='pointer'; av.title=own>=0?'Deinen Moment ansehen':'Moment posten';
    if(own>=0) av.classList.add('pf-st');
    av.onclick=()=>{ if(own>=0) stOpen(own); else if(typeof postMode==='function') postMode('status'); };
  }

  /* ---------- Nachrichten: geteilte Beiträge ganz zeigen, leicht verpixelt, „Ansehen“ in der Mitte ---------- */
  if(typeof lkData==='function' && typeof linkCard==='function'){
    const _lkd = lkData, _lkc = linkCard;
    lkData = async function(k,id){
      if(k!=='p') return _lkd.apply(this,arguments);
      const key=k+id; if(key in S.lkc) return S.lkc[key]; S.lkc[key]=null; let d=null;
      try{ const r=await rpc('post_laden',{p_id:id}); if(r) d={t:'Beitrag von '+String(r.name||'').split(' ')[0],full:r.text||'',img:r.media_typ==='bild'?(r.media_url||r.thumb_url):(r.thumb_url||null),vid:!r.thumb_url&&r.media_typ==='video'?r.media_url:null,s:(r.text||'').slice(0,140)}; }catch(e){}
      S.lkc[key]=d||{gone:1}; document.querySelectorAll(`[data-lk="${key}"]`).forEach(el=>{ el.outerHTML=linkCard(k,id); }); try{ cmStick(); }catch(e){} return S.lkc[key];
    };
    linkCard = function(k,id){
      if(k!=='p') return _lkc.apply(this,arguments);
      const key=k+id, d=S.lkc[key]; if(d===undefined) setTimeout(()=>lkData(k,id),0);
      if(!d || d.gone || d.full===undefined) return _lkc.apply(this,arguments);
      const media = d.img?`<img class="m" src="${esc2(d.img)}" alt="" onload="try{cmStick()}catch(e){}">`:d.vid?`<video class="m" src="${esc2(d.vid)}#t=0.1" muted playsinline preload="metadata" onloadedmetadata="try{cmStick()}catch(e){}"></video>`:`<span class="tx">${esc2(d.full||'Beitrag')}</span>`;
      return `<button type="button" class="lkp" onclick="openLink('p',${id})">${media}<span class="lab">${esc2(d.t)}</span><span class="go"><span><svg class="ci"><use href="#i-ansehen"/></svg> Ansehen</span></span></button>`;
    };
  }

  /* ---------- Lebenslauf & Nachweise: Vorschau vor dem Absenden + hochgeladene Dateien als Bild ---------- */
  const NW_ST={offen:'In Prüfung',bestaetigt:'Geprüft',abgelehnt:'Abgelehnt'};
  S.nwUrl=S.nwUrl||{};
  async function nwSign(path){ if(S.nwUrl[path]) return S.nwUrl[path]; const t=await sesToken(); const r=await fetch(`${SB_URL}/storage/v1/object/sign/nachweise/${path}`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:3600})});
    const j=await r.json().catch(()=>({})); const u=j.signedURL||j.signedUrl; if(!r.ok||!u) throw 0; S.nwUrl[path]=/^https?:/.test(u)?u:`${SB_URL}/storage/v1${u.startsWith('/')?'':'/'}${u}`; return S.nwUrl[path]; }
  window.APLUS_nwOpen = async (path) => { try{ const u=await nwSign(path); if(/\.pdf$/i.test(path)) window.open(u,'_blank','noopener'); else if(typeof lightbox==='function') lightbox(u); else window.open(u,'_blank','noopener'); }catch(e){ alert('Die Datei konnte nicht geladen werden.'); } };
  function nwGallery(list){ if(!list.length) return '';
    return `<div class="nw-g">${list.map(p=>{ const pdf=/\.pdf$/i.test(p.datei_url||''); return `<button type="button" class="nw-t" ${p.datei_url?`data-nwp="${esc2(p.datei_url)}" onclick="APLUS_nwOpen('${esc2(p.datei_url)}')"`:''} title="${esc2((PROOF_ART&&PROOF_ART[p.art])||p.titel||'')}">${pdf||!p.datei_url?`<span><svg class="ci" style="width:26px;height:26px"><use href="#i-dokument"/></svg><br>${pdf?'PDF':'Datei'}</span>`:'<span>Lädt …</span>'}<span class="st">${esc2(NW_ST[p.status]||p.status)}</span></button>`; }).join('')}</div>`; }
  function fixNwThumbs(){
    document.querySelectorAll('.nw-t[data-nwp]').forEach(b=>{ const p=b.dataset.nwp; if(b.dataset.ld||/\.pdf$/i.test(p)) return; b.dataset.ld='1';
      nwSign(p).then(u=>{ const sp=b.querySelector('span:not(.st)'); if(sp) sp.outerHTML=`<img src="${esc2(u)}" alt="" loading="lazy">`; }).catch(()=>{ const sp=b.querySelector('span:not(.st)'); if(sp) sp.textContent='Vorschau nicht verfügbar'; }); });
  }
  const injectGallery = (html, list) => { if(!list.length) return html; const i=html.indexOf('</p></div>'); return i>0 ? html.slice(0,i+10)+nwGallery(list)+html.slice(i+10) : html; };
  if(typeof cvCard==='function'){ const _cv=cvCard; cvCard=function(){ const h=_cv.apply(this,arguments); if(!h) return h; return injectGallery(h,(S.proofs||[]).filter(p=>p.art==='lebenslauf').slice(0,3)); }; }
  if(typeof nachweiseCard==='function'){ const _nw=nachweiseCard; nachweiseCard=function(){ const h=_nw.apply(this,arguments); if(!h) return h; return injectGallery(h,(S.proofs||[]).filter(p=>p.art!=='lebenslauf'&&p.art!=='ausweis')); }; }
  function nwPreview(file, title, onOk){
    const url=URL.createObjectURL(file), pdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name);
    const ov=document.createElement('div'); ov.className='nw-ov';
    ov.innerHTML=`<div class="nw-box"><div class="flex items-start justify-between gap-3 mb-3"><div><p class="font-serif text-xl leading-tight">${esc2(title)} prüfen</p><p class="text-xs text-muted mt-1">Schau dir die Datei an, bevor du sie abschickst. Ist alles gut lesbar?</p></div><button class="text-muted text-xl leading-none" data-x aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
      <div class="nw-pv">${pdf?`<iframe src="${url}" title="Vorschau"></iframe>`:file.type.startsWith('image/')?`<img src="${url}" alt="Vorschau">`:`<p class="text-sm text-muted p-6">${esc2(file.name)}</p>`}</div>
      <p class="text-xs text-muted mt-2">${esc2(file.name)} · ${(file.size/1024/1024).toFixed(1).replace('.',',')} MB</p>
      <div class="grid grid-cols-2 gap-2 mt-4"><button class="btn-ghost" data-x>Andere Datei</button><button class="btn-gold" data-ok>Jetzt absenden</button></div></div>`;
    const close=()=>{ ov.remove(); URL.revokeObjectURL(url); };
    ov.addEventListener('click',e=>{ if(e.target===ov||e.target.closest('[data-x]')) close(); if(e.target.closest('[data-ok]')){ close(); onOk(); } });
    document.body.appendChild(ov);
  }
  if(typeof cvSend==='function'){ const _cs=cvSend; cvSend=function(inp){ const f=inp.files&&inp.files[0]; if(!f) return; inp.value='';
      if(f.size>15*1024*1024){ const e=$('cvErr'); if(e) e.textContent='Die Datei ist größer als 15 MB.'; return; }
      nwPreview(f,'Lebenslauf',()=>_cs({files:[f]})); }; }
  if(typeof nwSend==='function'){ const _ns=nwSend; nwSend=function(inp){ const f=inp.files&&inp.files[0]; if(!f) return; inp.value='';
      if(f.size>15*1024*1024){ const e=$('nwErr'); if(e) e.textContent='Die Datei ist größer als 15 MB.'; return; }
      const art=$('nwArt'); nwPreview(f,(art&&art.selectedOptions[0]&&art.selectedOptions[0].textContent)||'Nachweis',()=>_ns({files:[f]})); }; }

  /* ---------- Hashtags & Suche (r11) ----------
     Gleiche Regel wie in der Datenbank (closinghub-hashtags.sql · ch_hashtags): max. 5 verschiedene Hashtags pro Beitrag. */
  const HT_C='0-9A-Za-z_À-ÖØ-öø-ÿ';
  const HT_RE=()=>new RegExp('(?<!['+HT_C+'&/#])#(['+HT_C+']{1,40})(?!['+HT_C+'])','g');
  const HT_SLOT=()=>new RegExp('(?<!['+HT_C+'&/#])#(['+HT_C+']*)','g');
  const htNorm=t=>String(t||'').replace(/^#+/,'').toLowerCase().replace(new RegExp('[^'+HT_C+']','g'),'').slice(0,40);
  const htList=raw=>{ const out=[]; for(const m of String(raw||'').matchAll(HT_RE())){ const n=m[1].toLowerCase(); if(!out.includes(n)){ out.push(n); if(out.length===5) break; } } return out; };
  const htSlots=v=>{ const s=new Set(); let empty=0; for(const m of String(v||'').matchAll(HT_SLOT())){ if(m[1]) s.add(m[1].toLowerCase()); else empty++; } return s.size+empty; };
  window.htHtml=function(raw){ raw=String(raw||''); const ok=htList(raw); let out='', last=0;
    for(const m of raw.matchAll(HT_RE())){ const n=m[1].toLowerCase(); if(!ok.includes(n)) continue;
      out+=esc(raw.slice(last,m.index))+`<span class="ht" role="link" tabindex="0" data-ht="${esc2(n)}">#${esc(m[1])}</span>`; last=m.index+m[0].length; }
    return (out+esc(raw.slice(last))).replace(/\n/g,'<br>'); };
  const _mapPost=mapPost;
  mapPost=function(p){ const o=_mapPost.apply(this,arguments); try{ if(o&&p&&p.thumb_url&&!o.thumb) o.thumb=p.thumb_url; }catch(e){} try{ if(o&&p&&p.text&&p.text.includes('#')){ o.t=htHtml(p.text); o._ht=p.text; } }catch(e){} return o; };
  function htFix(){ try{ [S.rp,S.myPosts,S.plist,S.plistReal,S.feedList,S.htList,S.mp&&S.mp.posts,S.onePost&&[S.onePost],...Object.values(S.hl||{})].forEach(a=>(a||[]).forEach(p=>{ if(p&&p.real&&typeof p.raw==='string'&&p._ht!==p.raw&&(p.raw.includes('#')||p._ht)){ p.t=htHtml(p.raw); p._ht=p.raw; } })); }catch(e){} }
  window.APLUS_htFix=htFix;
  function htOpen(tag){ tag=htNorm(tag); if(!tag) return;
    try{ if(S.player){ stopPlayer(); closeModal(); } }catch(e){} try{ document.getElementById('peEd')?.remove(); }catch(e){}
    S.sq='#'+tag; S._srNoFocus=1; S._noRestore=true; if(route()==='search'){ const i=$('srIn'); if(i) i.value=S.sq; srRun(); } else go('search'); window.scrollTo(0,0); }
  window.htOpen=htOpen;
  document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-ht]'); if(!t) return;
    if(t.closest('.grid-cols-3')) return;                       // Kachel im Raster: Beitrag öffnen wie bisher
    e.preventDefault(); e.stopPropagation(); htOpen(t.dataset.ht); },true);
  document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.matches&&e.target.matches('.ht[data-ht]')){ e.preventDefault(); htOpen(e.target.dataset.ht); } },true);

  // Schreiben: das 6. Hashtag-Zeichen wird nicht übernommen, dezenter Hinweis
  const HT_FIELDS='#cfText,#peTx';
  function htHint(el,on){ let h=el.parentElement&&el.parentElement.querySelector(':scope > .ht-hint');
    if(on&&!h){ el.insertAdjacentHTML('afterend','<p class="ht-hint">Hashtag-Limit erreicht · max. 5</p>'); h=el.nextElementSibling; }
    if(h){ h.classList.toggle('on',!!on); clearTimeout(h._t); if(on) h._t=setTimeout(()=>{ if(htSlots(el.value)<5) h.classList.remove('on'); },2600); } }
  document.addEventListener('beforeinput',e=>{ const el=e.target; if(!el.matches||!el.matches(HT_FIELDS)) return;
    const d=e.data||(e.dataTransfer&&e.dataTransfer.getData('text/plain'))||''; if(!d.includes('#')) return;
    const v=el.value, nv=v.slice(0,el.selectionStart)+d+v.slice(el.selectionEnd), n=htSlots(nv);
    if(n>5 && n>htSlots(v)){ e.preventDefault(); htHint(el,true);
      if(d.length>1){ const keep=htTrim(nv); const pos=el.selectionStart+d.length-(nv.length-keep.length); el.value=keep; try{ el.setSelectionRange(pos,pos); }catch(x){} el.dispatchEvent(new Event('input',{bubbles:true})); } } },true);
  function htTrim(v){ let seen=new Set(), empty=0; return String(v).replace(HT_SLOT(),(m,t)=>{ const k=t?t.toLowerCase():null; if(k&&seen.has(k)) return m; if(seen.size+empty<5){ if(k) seen.add(k); else empty++; return m; } return t; }); }
  document.addEventListener('input',e=>{ const el=e.target; if(!el.matches||!el.matches(HT_FIELDS)) return;
    const n=htSlots(el.value), was=el._htN==null?5:el._htN;
    if(n>5 && n>was){ const p=el.selectionStart, v=el.value, nv=htTrim(v); el.value=nv; const q=Math.max(0,p-(v.length-nv.length)); try{ el.setSelectionRange(q,q); }catch(x){} htHint(el,true); }
    else if(n<5) htHint(el,false);
    el._htN=htSlots(el.value); },true);
  document.addEventListener('focusin',e=>{ const el=e.target; if(el.matches&&el.matches(HT_FIELDS)) el._htN=htSlots(el.value); },true);

  // Suche: Mitglieder, Hashtags, Beiträge, Jobs, Marktplatz
  S.htCache=S.htCache||{};
  async function htGet(fn,args,key){ const c=S.htCache[key]; if(c&&Date.now()-c.at<20000) return c.v; let v=[]; try{ v=(await rpc(fn,args))||[]; }catch(e){ return c?c.v:[]; } S.htCache[key]={at:Date.now(),v}; return v; }
  const chip=(t,n)=>`<button type="button" class="ht-chip" onclick="htOpen('${esc2(t)}')"><b>#</b>${esc2(t)}${n?`<span>${n}</span>`:''}</button>`;
  function htGrid(list){ const keep=S.plistReal; S.htList=list; let h=postGrid(list,false); S.plistReal=keep;
    return h.replace(/S\.plist=S\.plistReal/g,'S.plist=S.htList').replace('mt-8 grid','grid'); }
  search=function(){ const nf=S._srNoFocus; S._srNoFocus=0;
    setTimeout(()=>{ const i=$('srIn'); if(!i) return; if(!nf && !(window.innerWidth<768 && S.sq)) i.focus(); srRun(); },0);
    return `<div class="ch-left sm px-4 py-6 space-y-4"><h1 class="font-serif text-2xl">Suche</h1>
      <div class="sr-box"><svg class="sr-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="srIn" class="input" type="search" enterkeyhint="search" placeholder="Name, Job, Angebot oder #Hashtag …" value="${esc(S.sq)}" oninput="S.sq=this.value;clearTimeout(S._srT);S._srT=setTimeout(srRun,250)" autocomplete="off" autocapitalize="off" spellcheck="false">
      <button type="button" class="sr-x" aria-label="Leeren" style="${S.sq?'':'display:none'}" onclick="S.sq='';const i=document.getElementById('srIn');i.value='';i.focus();srRun()">×</button></div>
      <div id="srRes">${S._srHtml||''}</div></div>`; };
  try{ PAGES.search=search; }catch(e){}
  srRun=async function(){ const q=(S.sq||'').trim(), box=$('srRes'); if(!box) return;
    const sec=(t,h)=>`<p class="text-xs uppercase tracking-wider text-muted mt-5 mb-2">${t}</p>${h}`, still=()=>(S.sq||'').trim()===q && $('srRes')===box;
    const put=h=>{ if(!still()) return; S._srHtml=h; box.innerHTML=h; };
    const x=box.parentElement&&box.parentElement.querySelector('.sr-x'); if(x) x.style.display=q?'':'none';
    if(!q || q==='#'){ const top=await htGet('hashtags_beliebt',{p_q:null,p_limit:15},'top');
      put(sec('Beliebte Hashtags',top.length?`<div class="ht-chips">${top.map(t=>chip(t.tag,t.n)).join('')}</div>`:'<p class="text-sm text-muted">Noch keine Hashtags. Schreib z. B. <b>#Kaltakquise</b> in deinen Beitrag.</p>')
        +'<p class="text-xs text-muted mt-4">Tipp: Mit <b>#</b> vorne suchst du nach Hashtags, sonst nach Mitgliedern, Jobs und Angeboten.</p>'); return; }
    if(q.startsWith('#')){ const t=htNorm(q); if(!t){ put('<p class="text-sm text-muted">Nach dem # bitte Buchstaben oder Zahlen.</p>'); return; }
      if(!S._srHtml||!S._srHtml.includes('data-q="'+esc2(t)+'"')) box.innerHTML='<p class="text-sm text-muted">Sucht …</p>';
      const [posts,sug]=await Promise.all([htGet('hashtag_beitraege',{p_tag:t,p_vor:null,p_limit:60},'p:'+t),htGet('hashtags_beliebt',{p_q:t,p_limit:10},'s:'+t)]);
      if(!still()) return; const list=posts.map(mapPost), more=sug.filter(s=>s.tag!==t);
      put(`<div data-q="${esc2(t)}"><p class="font-serif text-xl mt-2">#${esc2(t)} <span class="text-sm text-muted font-sans">${list.length?list.length+(list.length===60?'+':'')+' Beiträge':''}</span></p>`
        +(list.length?`<div class="mt-3">${htGrid(list)}</div>`:`<p class="text-sm text-muted mt-2">Noch keine Beiträge mit #${esc2(t)}.</p>`)
        +(more.length?sec('Ähnliche Hashtags',`<div class="ht-chips">${more.map(s=>chip(s.tag,s.n)).join('')}</div>`):'')+'</div>'); return; }
    if(q.length<2){ put('<p class="text-sm text-muted">Tipp mindestens 2 Buchstaben ein.</p>'); return; }
    if(!S._srHtml||!S._srHtml.includes('data-q="~'+esc2(q)+'"')) box.innerHTML='<p class="text-sm text-muted">Sucht …</p>';
    const t=htNorm(q);
    const [mem,sug]=await Promise.all([S.member?htGet('mitglieder_suchen',{p_q:q},'m:'+q.toLowerCase()):Promise.resolve([]), t?htGet('hashtags_beliebt',{p_q:t,p_limit:8},'s:'+t):Promise.resolve([])]);
    const exact=sug.find(s=>s.tag===t); const posts=exact?await htGet('hashtag_beitraege',{p_tag:t,p_vor:null,p_limit:60},'p:'+t):[];
    if(!still()) return;
    const ql=q.toLowerCase(), jobs=(JOBS||[]).filter(j=>(j.live||!S.member)&&[j.t,j.ind,j.p,j.reg,j.roles].join(' ').toLowerCase().includes(ql)).slice(0,6);
    const offs=[]; try{ (PARTNERS||[]).filter(p=>p.real).forEach(p=>{ ((S.ptAll&&S.ptAll[p.n])||p.offers||[]).forEach(o=>{ if([o.t,p.s,p.n].join(' ').toLowerCase().includes(ql)) offs.push({p,o}); }); }); }catch(e){}
    const list=posts.map(mapPost);
    put(`<div data-q="~${esc2(q)}"></div>`+(S.member?sec('Mitglieder',mem.length?mem.map(m=>`<button class="w-full flex items-center gap-3 text-left p-3 rounded-xl hover:bg-panel" onclick="openProfile(${m.id})"><span class="w-11 h-11 rounded-full overflow-hidden shrink-0">${m.avatar_url?`<img src="${esc(m.avatar_url)}" class="w-full h-full object-cover">`:initAv(m.name)}</span><span class="min-w-0"><span class="block text-sm">${nameRank(esc(m.name),RANKS[(m.rang||1)-1],null,m.id)}</span><span class="text-xs text-muted">${esc([m.rolle,m.land].filter(Boolean).join(' · '))}</span></span></button>`).join(''):'<p class="text-sm text-muted">Kein Mitglied gefunden.</p>'):sec('Mitglieder','<p class="text-sm text-muted"><a href="#login" class="text-gold">Melde dich an</a>, um Mitglieder zu finden.</p>'))
      +(sug.length?sec('Hashtags',`<div class="ht-chips">${sug.map(s=>chip(s.tag,s.n)).join('')}</div>`):'')
      +(list.length?sec(`Beiträge mit #${esc2(t)}`,htGrid(list.slice(0,9))+(list.length>9?`<button class="text-sm text-gold mt-2" onclick="htOpen('${esc2(t)}')">Alle ${list.length} Beiträge ansehen</button>`:'')):'')
      +(offs.length?sec('Angebote der Partner',offs.slice(0,8).map(({p,o})=>`<button class="w-full text-left p-3 rounded-xl hover:bg-panel" onclick="APLUS_ptOpen('${esc(p.n).replace(/'/g,'')}')"><b class="text-sm block">${esc(o.t)}</b><span class="text-xs text-muted">${esc(p.n)} · ${esc(p.s)}${o.pr?' · '+esc(o.pr)+(/€|[a-zA-Z]/.test(String(o.pr))?'':' €'):''}</span></button>`).join('')):'')
      +sec('Jobs',jobs.length?jobs.map(j=>`<button class="w-full text-left p-3 rounded-xl hover:bg-panel" onclick="S.job=${j.id};S.jopen=1;go('jobs')"><b class="text-sm block">${esc(j.t)}</b><span class="text-xs text-muted">${esc([j.ind,j.reg,j.pay].filter(Boolean).join(' · '))}</span></button>`).join(''):'<p class="text-sm text-muted">Kein Job gefunden.</p>')
      ); };
  // Neuer/geänderter Beitrag: Hashtag-Listen frisch laden
  const _rpcH=rpc; rpc=async function(fn){ const r=await _rpcH.apply(this,arguments); if((fn==='post_neu'||fn==='post_bearbeiten'||fn==='post_loeschen'||fn==='post_zurueckziehen')&&r&&r.ok){ S.htCache={}; S._srHtml=''; } return r; };

  /* ---------- Inhaltsfilter (r12) – gleiche Regeln wie nachricht_pruefen in der Datenbank ---------- */
  const W='[\\p{L}\\p{N}_]', B='(?<!'+W+')', E='(?!'+W+')';
  const SOC='(insta|instagram|ig|tiktok|tik tok|linkedin|linked in|facebook|fb|twitter|youtube|snapchat|snap)';
  const R=(s)=>new RegExp(s,'u');
  window.chFilter=function(t){
    let u=' '+String(t||'').toLowerCase()+' ';
    u=u.replace(/(https?:\/\/)?(www\.)?(getclosinghub\.com|salesplace\.de)[^\s]*/g,' ');
    if(/(closerportal|yeahbase|top[ -]?closer|remote sales army)/.test(u)) return 'Werbung für andere Plattformen ist auf Salesplace nicht erlaubt.';
    if(/(https?:\/\/|www\.)/.test(u)||/[a-z0-9-]+\.(de|com|net|org|io|at|ch|eu|info|biz|me|co|app|ly|gl|to|tv|shop|online|site|link|xyz|ee|gg|page|club|pro|digital|agency|academy|es|it|fr|nl|uk|us)([/?#:]|[\s.,!;)]|$)/.test(u)) return 'Links zu anderen Seiten sind auf Salesplace nicht erlaubt.';
    if(/[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]{2,}/.test(u)) return 'E-Mail-Adressen dürfen hier nicht geteilt werden. Bleibt bitte im Salesplace-Chat.';
    for(const m of u.matchAll(/(?:^|[^0-9])((?:\+ ?|00 ?|\(?0|(?:49|43|41) ?(?=(?:[ /()-]*[0-9]){9}))[1-9][0-9 /()-]{6,}[0-9])/g)) if(m[1].replace(/[^0-9]/g,'').length>=9) return 'Telefonnummern dürfen hier nicht geteilt werden. Bleibt bitte im Salesplace-Chat.';
    if(R(B+'(whats ?app|whatsapp|telegram|discord|threema|snapchat)'+E).test(u)||/(wa\.me|t\.me|chat\.whatsapp)/.test(u)) return 'Bitte bleibt im Salesplace-Chat – Wechsel zu anderen Messengern ist nicht erlaubt.';
    if((R(B+SOC+E).test(u)&&/(^|[\s(:])@[a-z0-9._]{3,30}/.test(u))||R(B+SOC+E+'\\s*[:@]').test(u)||R('(folg|add|abonnier|schreib)'+W+'*\\s+(mir|mich|uns)\\s+(auf|bei|über|ueber)\\s+'+SOC).test(u)) return 'Bitte teile hier keine Social-Media-Profile. Folgen geht direkt über Salesplace.';
    if(R(B+'(komm|wechsel|steig)'+W+'*\\s(\\S+\\s){0,5}(zu uns|bei uns ein|in (mein|unser)'+W+'* team|zu mir ins team)').test(u)||/willst du (zu uns|bei uns anfangen|in (mein|unser)\S* team)/.test(u)
      ||/wir (zahlen|bieten|geben) (dir |euch )?(mehr|bessere|höhere|hoehere)/.test(u)||R('(höhere|hoehere|bessere|mehr) provisions?'+W+'* (bei|von) (uns|mir)').test(u)
      ||/(an|ohne) (closinghub|salesplace) vorbei/.test(u)||/außerhalb (von |der )?(closinghub|salesplace|plattform|app)/.test(u)
      ||R('(schreib|meld|kontaktier)'+W+'* (mir|dich|mich|uns) (mal )?(privat|direkt außerhalb)').test(u)||/(lass|lasst) uns (privat|woanders|außerhalb)/.test(u)
      ||/(direkt|privat) (bei|über|ueber) (mir|uns) (buchen|kaufen|bezahlen|zahlen|abschließen|abschliessen)/.test(u)
      ||R('(buch|kauf|bezahl|zahl)'+W+'*\\s(\\S+\\s){0,2}(direkt|privat) (bei|über|ueber) (mir|uns)').test(u)
      ||/(handy)?nummern? (austauschen|tauschen)/.test(u)||/gib mir (mal )?(deine|eure) (handy)?(nummer|mail|e-mail|kontaktdaten)/.test(u)) return 'Abwerbung und Kontakt außerhalb von Salesplace sind nicht erlaubt.';
    return null; };
  const FTXT={post_neu:1,post_bearbeiten:1,story_neu:1,kommentar_neu:1,kommentar_antwort:1};
  let chSupp=0; const _alert=window.alert.bind(window);
  window.alert=function(m){ if(Date.now()-chSupp<1500 && /nicht geklappt|nochmal/.test(String(m||''))) return; return _alert(m); };
  const _rpcFi=rpc;
  rpc=async function(fn,body){
    if(FTXT[fn] && body && body.p_text){ const f=chFilter(body.p_text);
      if(f){ if(fn==='post_neu'||fn==='story_neu') throw new Error(f);
        if(fn==='post_bearbeiten') setTimeout(()=>{ const e=document.getElementById('peErr'); if(e) e.textContent=f; },0);
        else { _alert(f); chSupp=Date.now(); }
        return {ok:false,grund:'filter',text:f}; } }
    return _rpcFi.apply(this,arguments); };

  /* ---------- Top-Job-Preis aus den Einstellungen, Kategorie der Top-Plätze (6 je Kategorie) ---------- */
  let TOPP=null;
  (async()=>{ try{ const r=await fetch(SB_URL+'/rest/v1/settings?select=value&key=eq.preise',{headers:{apikey:SB_KEY}}); const j=await r.json();
    const v=j&&j[0]&&j[0].value&&j[0].value.topJob; if(v!=null){ TOPP=(+v).toLocaleString('de-DE',{maximumFractionDigits:2})+' €'; if(route()==='jobs') render(); } }catch(e){} })();
  const TKAT={}; (async()=>{ try{ const r=await fetch(SB_URL+'/rest/v1/jobs_public?select=id,top_kategorie&top=is.true',{headers:{apikey:SB_KEY}}); if(!r.ok) return; for(const x of await r.json()) TKAT[100000+x.id]=x.top_kategorie; if(route()==='jobs') render(); }catch(e){} })();
  const topKat=x=>TKAT[x.id]||(s=>/closer/i.test(s)?'Closer':/setter/i.test(s)?'Setter':/vertrieb/i.test(s)?'Vertrieb':'Sonstiges')(x.roles||''), topHier=x=>x.top&&(!S.jrole||topKat(x)===S.jrole);
  const topFrei=()=>{ const n=S.jrole?6-JOBS.filter(x=>x.top&&topKat(x)===S.jrole).length:0; if(S.jrole&&n<=0) return ''; const p=TOPP&&!window.CH_NATIVE_IOS?` · <span class="text-gold">${TOPP} pro Woche</span>`:'';
    return `<div class="card p-4 text-sm text-muted" data-topfrei style="border-style:dashed">${S.jrole?`Noch ${n} von 6 Top-Plätzen frei`:'6 Top-Plätze je Kategorie'}${p}<br><span class="text-xs">Für Auftraggeber. Top-Jobs sind bezahlte Anzeigen.</span></div>`; };
  window.topHier=topHier; window.topFrei=topFrei;
  /* Handy: Top-Jobs nur in ihrer Kategorie oben, eine Zeile statt einzelner freier Plätze */
  try{ const _pj78=PAGES.jobs; PAGES.jobs=function(){ const weg=JOBS.filter(x=>x.top&&!topHier(x)); weg.forEach(x=>x.top=0); let h; try{ h=_pj78.apply(this,arguments); }finally{ weg.forEach(x=>x.top=1); }
    return h.replace(/<div class="card p-4 text-sm text-muted border-dashed" style="border-style:dashed">Freier Top-Platz[\s\S]*?<\/div>/g,()=>'').replace('<p class="text-xs uppercase tracking-wider text-muted pt-2">Alle Jobs</p>',m=>topFrei()+m); }; }catch(e){}
  try{ const _jd78=jobDetail; jobDetail=function(j){ const h=_jd78.apply(this,arguments).replace(/ · noch \d+ Tage? online/,''); return j&&j.top?h.replace('</svg> Top-Job</span>','</svg> Top-Job · Anzeige</span>'):h; }; }catch(e){}

  /* ---------- Like in Feed und Player ohne Neuzeichnen (kein Flackern bei Videos) ---------- */
  const _tl=toggleLike;
  toggleLike=function(id,ctx){
    if(!S.user) return _tl.apply(this,arguments);   // Feed UND Player: nur Herz + Zahl aktualisieren
    const btns=[...document.querySelectorAll('[onclick*="toggleLike('+id+',"]')];
    if(!btns.length) return _tl.apply(this,arguments);
    const paint=(on)=>btns.forEach(b=>{ const was=b.classList.contains('icon-on'); b.classList.toggle('icon-on',!!on);
      const s=[...b.querySelectorAll('span')].filter(x=>!x.classList.contains('icbox')&&!x.closest('.icbox')&&/^\s*\d+\s*$/.test(x.textContent)).pop();
      if(s && was!==!!on){ const n=parseInt(s.textContent,10)||0; s.textContent=Math.max(0,n+(on?1:-1)); } });
    S.liked[id]=!S.liked[id]; paint(S.liked[id]);
    if(id>=1e6 && S.member) rpc('post_like',{p_post:id-1e6}).then(j=>{ if(j&&j.ok&&j.liked!==S.liked[id]){ S.liked[id]=j.liked; paint(j.liked); } }).catch(()=>{});
  };

  /* ---------- Feed-Logik (r15) ----------
     Stellen zählen über alle Karten: Mitmach 10/20/30 …, Kontaktvorschlag 17/34 …, Salesplace-Beitrag 7/14 …,
     beliebter ungesehener Beitrag 1/3/6/9 …, sonst neueste. Gleiche Stelle: Mitmach > Kontakt > Salesplace > beliebt;
     Verdrängtes rutscht auf die nächste freie Stelle. Gilt für Feed und Player (mkSlot/mkPL/mkIdx). */
  const FL_PRIO=['mk','kv','ed','pop'];
  function flRules(k){ const r=[]; if(k%10===0) r.push('mk'); if(k%17===0) r.push('kv'); if(k%7===0) r.push('ed'); if(k===1||k%3===0) r.push('pop'); return r; }
  window.APLUS_flPlan=function(news,pop,ed,kvN,mkOn,more){
    const items=[], after=[]; let ni=0,pi=0,ei=0,kvi=0,mki=0,carry=[];
    const have={pop:()=>pi<pop.length, ed:()=>ei<ed.length, kv:()=>kvi<kvN, mk:()=>!!mkOn};
    const left=()=>ni<news.length||pi<pop.length;   // Salesplace-Beiträge nur auf ihren 7er-Stellen, nie als Lückenfüller
    for(let k=1;k<5000;k++){
      if(!left()) break;
      const want=[...new Set([...carry,...flRules(k)])].filter(t=>have[t]());
      let pick=FL_PRIO.find(t=>want.includes(t)); carry=want.filter(t=>t!==pick);
      if(pick==='mk'||pick==='kv'){ if(!items.length){ carry.push(pick); pick=null; } else { (after[items.length-1]=after[items.length-1]||[]).push(pick==='mk'?{t:'mk',slot:mki++}:{t:'kv',i:kvi++}); continue; } }
      if(pick==='pop') items.push(pop[pi++]);
      else if(pick==='ed') items.push(ed[ei++]);
      else if(ni<news.length) items.push(news[ni++]);
      else if(pi<pop.length) items.push(pop[pi++]);
      else break;
    }
    if(mkOn && items.length && !after.some(a=>a&&a.some(x=>x.t==='mk'))) (after[items.length-1]=after[items.length-1]||[]).push({t:'mk',slot:0});
    return {items,after};
  };
  function flLoadExtras(force){
    const kats=S.ptopics||S.topics||null, jobs=[];
    if(force||(S.pop===undefined&&!S._popL)){ S._popL=1; jobs.push(rpc('feed_beliebt',{p_kats:kats&&kats.length?kats:null,p_limit:30}).then(r=>{ S.pop=(r||[]).map(mapPost); }).catch(()=>{ S.pop=S.pop||[]; }).finally(()=>{ S._popL=0; })); }
    if(S.member&&(force||(S.kv===undefined&&!S._kvL))){ S._kvL=1; jobs.push(rpc('kontakt_vorschlaege',{p_limit:10}).then(r=>{ S.kv=(r&&r.liste)||[]; S.kvMe=r||null; }).catch(()=>{ S.kv=S.kv||[]; }).finally(()=>{ S._kvL=0; })); }
    return Promise.all(jobs);
  }
  feedPool=function(){
    if(!S.rp) return null;
    if(S.pop===undefined||(S.member&&S.kv===undefined)){ if(!S._popL&&!S._kvL) flLoadExtras().then(()=>{ if(route()==='feed'&&!S.player) render(); }); }
    if(!S.rp.length&&!S.member&&!(S.pop||[]).length) return null;
    const ft=S.ptopics||S.topics, okK=p=>!ft||ft.includes(p.k);
    const pop=(S.pop||[]).filter(okK), popIds=new Set(pop.map(p=>p.id));
    const news=S.rp.filter(p=>okK(p)&&!popIds.has(p.id)), ed=EDIT_POSTS.filter(okK);
    const mkOn=typeof mkCards==='function'&&mkCards().length>0;
    const plan=APLUS_flPlan(news,pop,ed,(S.kv||[]).length,mkOn,!!S.rpMore);
    S.flAfter=plan.after; S.flItems=plan.items; return plan.items;
  };
  function kvHtml(m,big){
    const av=m.avatar_url?`<img src="${esc(m.avatar_url)}" class="w-full h-full object-cover" loading="lazy">`:initAv(m.name);
    const sz=big?84:52, ort=[m.rolle,m.stadt||m.land].filter(Boolean).map(esc).join(' · ');
    return `<article class="card p-4 kv-card"${big?' style="background:transparent;border:0;box-shadow:none"':''}>
      <p class="text-xs uppercase tracking-wider ${big?'':'text-muted'} mb-3"${big?' style="color:#C9D3E3"':''}>Kontaktvorschlag · ${m.gleiche_stadt?'aus deiner Stadt':'aus deinem Land'}</p>
      <div class="flex ${big?'flex-col text-center':''} items-center gap-3">
        <span class="rounded-full overflow-hidden shrink-0 cursor-pointer" style="width:${sz}px;height:${sz}px" onclick="event.stopPropagation();${big?'closeModal();stopPlayer();':''}memberModal(${m.id})">${av}</span>
        <span class="min-w-0 flex-1"${big?' style="color:#fff"':''}><span class="block">${nameRank(esc(m.name),RANKS[(m.rang||1)-1],null,m.id)}</span><span class="text-xs ${big?'':'text-muted'}"${big?' style="color:#C9D3E3"':''}>${ort}</span></span>
        <button class="btn-gold text-sm kv-fol" style="padding:7px 16px" onclick="event.stopPropagation();APLUS_kvFol(${m.id},this)">Folgen</button>
      </div></article>`;
  }
  window.APLUS_kvFol=async(mid,btn)=>{ btn.disabled=true; try{ const j=await rpc('folgen_umschalten',{p_member:mid}); if(j&&j.ok){ document.querySelectorAll('.kv-fol[onclick*="APLUS_kvFol('+mid+',"]').forEach(b=>{ b.textContent=j.folge?'Folge ich ✓':'Folgen'; b.classList.toggle('btn-gold',!j.folge); b.classList.toggle('btn-ghost',!!j.folge); }); } }catch(e){} btn.disabled=false; };
  const _mkSlot=mkSlot;
  mkSlot=function(i,n){
    if(!S.flAfter||S.feedList!==S.flItems&&!(S.feedList&&S.flItems&&S.feedList.length<=S.flItems.length&&S.feedList[0]===S.flItems[0])) return _mkSlot.apply(this,arguments);
    return (S.flAfter[i]||[]).map(c=>c.t==='mk'?mitmachCard(c.slot):(S.kv&&S.kv[c.i]?kvHtml(S.kv[c.i]):'')).join('');
  };
  const _mkPL=mkPL;
  mkPL=function(base){
    if(!S.plMk||!base||!base.length) return base;
    if(!S.flAfter||base!==S.feedList) return _mkPL.apply(this,arguments);
    const out=[]; base.forEach((p,i)=>{ out.push(p); (S.flAfter[i]||[]).forEach(c=>{ if(c.t==='mk') out.push({mk:1,slot:c.slot}); else if(S.kv&&S.kv[c.i]) out.push({mk:1,kv:1,m:S.kv[c.i]}); }); });
    return out;
  };
  const _mkIdx=mkIdx;
  mkIdx=function(i){
    if(!S.plMk) return i; if(!S.flAfter||S.plist!==S.feedList) return _mkIdx.apply(this,arguments);
    let n=i; for(let k=0;k<i;k++) n+=(S.flAfter[k]||[]).filter(c=>c.t==='mk'||(S.kv&&S.kv[c.i])).length; return n;
  };
  const _dms=drawMkSlide;
  drawMkSlide=function(p,post){
    if(!post||!post.kv) return _dms.apply(this,arguments);
    const _mc=mitmachCard; mitmachCard=()=>kvHtml(post.m,true);
    try{ _dms.apply(this,arguments); } finally { mitmachCard=_mc; }
    const t=[...document.querySelectorAll('#modal p')].find(x=>x.textContent.trim()==='Mitmachen'); if(t) t.textContent='Kontakte';
  };
  // Laden: beliebte (ungesehene) Beiträge + Kontaktvorschläge, einmal pro frischem Feed-Laden (nicht bei "Mehr laden")
  const _fl=feedLoad;
  feedLoad=async function(more){
    if(!more) await flLoadExtras(true);
    return _fl.apply(this,arguments);
  };
  // Gesehen: Beitrag mind. 1 s zu 60 % sichtbar im Feed oder im Player angezeigt
  const flSeen=new Set(), flQ=new Set(); let flT={};
  function flMark(id){ if(!S.member||!(id>=1e6)) return; const pid=id-1e6; if(flSeen.has(pid)) return; flSeen.add(pid); flQ.add(pid); }
  function flFlush(){ if(!flQ.size||!S.member) return; const ids=[...flQ].slice(0,100); ids.forEach(i=>flQ.delete(i)); rpc('posts_gesehen',{p_ids:ids}).catch(()=>ids.forEach(i=>flQ.add(i))); }
  setInterval(flFlush,5000); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') flFlush(); });
  const flIO='IntersectionObserver' in window ? new IntersectionObserver(es=>es.forEach(e=>{ const id=+e.target.dataset.flid;
    if(e.isIntersecting&&e.intersectionRatio>=.6){ flT[id]=setTimeout(()=>flMark(id),1000); } else { clearTimeout(flT[id]); } }),{threshold:[0,.6]}) : null;
  function fixSeen(){ if(!flIO||route()!=='feed') return; document.querySelectorAll('#app article.card').forEach(a=>{ if(a.dataset.flid) return; const b=a.querySelector('[onclick*="toggleLike("]'); if(!b) return;
    const m=(b.getAttribute('onclick')||'').match(/toggleLike\((\d+),/); if(!m) return; a.dataset.flid=m[1]; flIO.observe(a); }); }
  const _dpFl=drawPlayer; drawPlayer=function(){ const r=_dpFl.apply(this,arguments); try{ const post=PL()[S.player.i]; if(post&&!post.mk&&post.real) flMark(post.id); }catch(e){} return r; };
  // Profil: Stadt (freiwillig) + "In Vorschlägen anzeigen"
  function fixOrt(){ const land=document.getElementById('pfLand'); if(!land||document.getElementById('pfStadt')) return;
    const me=S.kvMe||{}; const lab=land.closest('label');
    lab.insertAdjacentHTML('afterend',`<label class="text-xs text-muted">Stadt <span class="opacity-70">(freiwillig)</span><input id="pfStadt" class="input text-sm mt-1" maxlength="60" value="${esc(me.stadt||'')}" placeholder="z. B. Köln"></label>`);
    const grid=land.closest('.grid'); if(grid) grid.insertAdjacentHTML('afterend',`<label class="flex items-start gap-2 text-sm"><input id="pfVor" type="checkbox" class="mt-1" ${me.sichtbar===false?'':'checked'}><span>In Kontaktvorschlägen anzeigen<span class="block text-xs text-muted">Für Mitglieder aus deiner Stadt bzw. deinem Land</span></span></label>`);
    if(!S.kvMe&&S.member) rpc('kontakt_vorschlaege',{p_limit:1}).then(r=>{ S.kvMe=r; const s=document.getElementById('pfStadt'), v=document.getElementById('pfVor'); if(s&&!s.value) s.value=r.stadt||''; if(v) v.checked=r.sichtbar!==false; }).catch(()=>{}); }
  const _spd=saveProfilDb;
  saveProfilDb=async function(p){ const s=document.getElementById('pfStadt'), v=document.getElementById('pfVor');
    if(p&&('land' in p)&&s){ const st=s.value, sv=v?v.checked:true; const r=await _spd.apply(this,arguments);
      const j=await rpc('profil_ort_speichern',{p_stadt:st,p_sichtbar:sv}); if(!j||!j.ok) throw new Error('Stadt konnte nicht gespeichert werden.');
      S.kvMe=Object.assign(S.kvMe||{},{stadt:st.trim()||null,sichtbar:sv}); S.myOrt=Object.assign(S.myOrt||{},{stadt:st.trim()||null}); return r; }
    return _spd.apply(this,arguments); };

  /* ---------- Stadt im Profil anzeigen (r16) ---------- */
  const _pLine=profLine;
  profLine=function(){
    if(!S.member) return _pLine.apply(this,arguments);
    if(S.myOrt===undefined&&!S._myOrtL){ S._myOrtL=1; rpc('profil_ort',{p_member:S.member.id}).then(o=>{ S.myOrt=o||{}; if(route()==='profile') render(); }).catch(()=>{ S.myOrt={}; }); }
    const st=S.myOrt&&S.myOrt.stadt, ort=[st,ME.country].filter(Boolean).map(x=>esc(String(x))).join(', ');
    const l=[ME.role+' <svg class="ci"><use href="#i-stern_voll"/></svg>']; if(ME.years) l.push(ME.years+' Jahre Erfahrung'); if(ort) l.push(ort); if(ME.langs) l.push(ME.langs); return l.join(' · ');
  };
  const _rpcOrt=rpc;
  rpc=async function(fn,body){ const r=await _rpcOrt.apply(this,arguments);
    if(fn==='profil_laden'&&r&&body&&body.p_member){ try{ const o=await _rpcOrt('profil_ort',{p_member:body.p_member}); if(o&&o.stadt) r.land=[o.stadt,r.land].filter(Boolean).join(', '); }catch(e){} }
    return r; };

  /* ---------- Jobs am Handy (r17): sauberes Layout + Glocke für Job-Benachrichtigungen ---------- */
  (function(){ const st=document.createElement('style'); st.textContent=`
    .jbell{display:none}
    @media (max-width:767px){
      html[data-r="jobs"] #app{overflow-x:hidden}
      html[data-r="jobs"] #app .jobs-grid{display:block}
      html[data-r="jobs"] #app .jobs-grid > .jobs-detail{display:none}
      html[data-r="jobs"] #app .jsub-card{display:none}
      html[data-r="jobs"] #app .jobs-grid > div:first-child > * + *{margin-top:12px}
      html[data-r="jobs"] #app .jrole-wrap{display:flex;align-items:center;gap:8px}
      html[data-r="jobs"] #app .jrole-row{flex:1;min-width:0;flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;padding-bottom:0!important}
      html[data-r="jobs"] #app .jrole-row::-webkit-scrollbar{display:none}
      html[data-r="jobs"] #app .jrole-row > button{flex:none;padding:6px 12px!important;font-size:13px!important}
      .jbell{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgb(var(--line));background:rgb(var(--panel));position:relative;color:inherit}
      .jbell.on{border-color:#087A4B;color:#087A4B}
      .jbell b{position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#087A4B;color:#fff;font-size:10px;line-height:17px;font-weight:700}
      html[data-r="jobs"] #app .jd-wrap{padding-top:18px!important;padding-bottom:24px}
      html[data-r="jobs"] #app .jd-wrap > button:first-child{display:inline-flex;margin-bottom:12px}
      .jd-card .p-5{padding:16px!important}
      .jd-card h1{font-size:23px!important;line-height:1.22!important}
      .jd-card .font-serif.mt-0\\.5{font-size:20px!important}
      .jd-card *{overflow-wrap:anywhere;min-width:0}
      .jd-card .grid.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
      .jd-card .grid.grid-cols-2 > .jd-wide{grid-column:1/-1}
      .jd-card .grid.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}
      .jd-card .grid.grid-cols-3 > *{padding-left:6px!important;padding-right:6px!important}
      html[data-r="jobs"] #app .jobs-list-card{overflow-wrap:anywhere}
      .jd-card .flex.justify-between.items-center.gap-3{flex-wrap:wrap}
      .jd-card .flex.justify-between.items-center.gap-3 > button{flex:1 1 100%;white-space:normal}
    }
    .jb-sheet{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
    .jb-box{width:100%;max-width:480px;background:rgb(var(--bg));border-radius:20px 20px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.25)}
    @media (min-width:768px){ .jb-sheet{align-items:center} .jb-box{border-radius:20px} }
    .jb-row{display:flex;align-items:center;justify-content:space-between;padding:12px 2px;border-top:1px solid rgb(var(--line) / .6)}
    .jb-sw{width:44px;height:26px;border-radius:13px;background:rgb(var(--line));position:relative;transition:background .15s;flex:none}
    .jb-sw::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
    .jb-sw.on{background:#087A4B} .jb-sw.on::after{left:21px}
  `; document.head.appendChild(st); })();
  const BELL='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
  // Auswahl aus der Datenbank laden und Änderungen speichern (auch die Chips am PC)
  function jsLoad(){ if(!S.member||S._jsL!==undefined) return; S._jsL=1; rpc('job_abos_laden').then(r=>{ if(r&&Array.isArray(r.abos)){ S.jsubs=r.abos.slice(); S._jsSaved=JSON.stringify(S.jsubs); if(route()==='jobs') render(); } }).catch(()=>{}); }
  let jsT=null; function jsSave(){ if(!S.member||S._jsSaved===undefined) return; const cur=JSON.stringify(S.jsubs||[]); if(cur===S._jsSaved) return;
    clearTimeout(jsT); jsT=setTimeout(()=>{ const v=(S.jsubs||[]).slice(); rpc('job_abos_speichern',{p_abos:v}).then(j=>{ if(j&&j.ok) S._jsSaved=JSON.stringify(v); }).catch(()=>{}); },400); }
  window.APLUS_jbell=function(){
    if(!S.user){ go('login'); return; }
    const m=document.getElementById('modal'); const on=c=>(S.jsubs||[]).includes(c);
    const draw=()=>{ m.innerHTML=`<div class="jb-sheet" onclick="if(event.target===this)APLUS_jbClose()"><div class="jb-box">
      <div class="flex items-center justify-between mb-1"><p class="font-semibold text-lg">Job-Benachrichtigungen</p><button onclick="APLUS_jbClose()" class="text-muted text-2xl leading-none" aria-label="Schließen">×</button></div>
      <p class="text-sm text-muted mb-3">Wähle, über welche neuen Jobs du sofort eine Mitteilung bekommst.</p>
      ${JROLES.map(c=>`<button type="button" class="jb-row w-full text-left" onclick="APLUS_jbTog('${c}')"><span class="text-[15px]">${c}</span><span class="jb-sw ${on(c)?'on':''}"></span></button>`).join('')}
      <button class="btn-gold w-full mt-4" onclick="APLUS_jbClose()">Fertig</button></div></div>`; };
    window.APLUS_jbTog=c=>{ if(!on(c)&&typeof chEv==='function') chEv('jobabo'); S.jsubs=on(c)?S.jsubs.filter(x=>x!==c):[...(S.jsubs||[]),c]; jsSave(); draw(); };
    window.APLUS_jbClose=()=>{ m.innerHTML=''; render(); };
    draw();
  };
  function fixJobs(){
    if(route()!=='jobs') return; jsLoad(); jsSave();
    const grid=[...document.querySelectorAll('#app .grid')].find(g=>/grid-cols-\[340px_1fr\]/.test(g.className));
    if(grid){ grid.classList.add('jobs-grid'); const col=grid.children[0], det=grid.children[1]; if(det) det.classList.add('jobs-detail');
      if(col){ [...col.children].forEach(c=>{ if(c.classList.contains('card')&&/Job-Benachrichtigungen/.test(c.textContent)) c.classList.add('jsub-card'); });
        const row=[...col.children].find(c=>c.classList.contains('flex')&&c.classList.contains('flex-wrap')&&c.querySelector('button')&&JROLES.some(r=>c.textContent.includes(r))&&!c.classList.contains('card'));
        if(row&&!row.classList.contains('jrole-row')){ row.classList.add('jrole-row'); const w=document.createElement('div'); w.className='jrole-wrap'; row.before(w); w.appendChild(row);
          w.insertAdjacentHTML('beforeend',`<button class="jbell" onclick="APLUS_jbell()" aria-label="Job-Benachrichtigungen">${BELL}</button>`); }
        [...col.querySelectorAll(':scope > button')].forEach(b=>b.classList.add('jobs-list-card'));
        col.querySelectorAll('p,span').forEach(s=>{ if(s.childNodes.length===1&&s.firstChild.nodeType===3&&/(^–\s·\s)|(\s·\s–$)/.test(s.textContent)){ const t=s.textContent.replace(/^(–\s·\s)+/,'').replace(/(\s·\s–)+$/,''); if(t!==s.textContent) s.textContent=t; } }); } }
    const b=document.querySelector('#app .jbell'); if(b){ const n=(S.jsubs||[]).length; if(b.classList.contains('on')!==(n>0)) b.classList.toggle('on',n>0); const old=b.querySelector('b'); const want=n?String(n):''; if((old?old.textContent:'')!==want){ if(old) old.remove(); if(n) b.insertAdjacentHTML('beforeend',`<b>${n}</b>`); } }
    document.querySelectorAll('#app .card.overflow-hidden.h-fit').forEach(c=>{ c.classList.add('jd-card');
      c.querySelectorAll('.grid.grid-cols-2 > div').forEach(f=>{ const v=f.querySelector('p.text-sm'); const wide=!!v&&v.textContent.trim().length>38; if(f.classList.contains('jd-wide')!==wide) f.classList.toggle('jd-wide',wide); }); });
    const back=[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='← Alle Jobs'); if(back&&back.parentElement) back.parentElement.classList.add('jd-wrap');
  }

  /* ---------- Player flüssig wie Instagram (r18): nächste Videos vorladen und beim Wischen das fertige Video einsetzen ---------- */
  const PRE=new Map(); let preBox=null;
  function preHost(){ if(!preBox){ preBox=document.createElement('div'); preBox.setAttribute('aria-hidden','true'); preBox.style.cssText='position:fixed;left:-9999px;top:0;width:2px;height:2px;overflow:hidden;opacity:0;pointer-events:none'; document.body.appendChild(preBox); } return preBox; }
  function preGet(post){
    if(!post||post.mk||!post.video) return null; const url=post.video; if(PRE.has(url)) return PRE.get(url);
    const v=document.createElement('video'); v.muted=true; v.playsInline=true; v.setAttribute('playsinline',''); v.setAttribute('muted',''); v.preload='auto'; v.loop=true;
    if(post.thumb) v.poster=post.thumb; v.src=url; preHost().appendChild(v);
    try{ v.load(); const pr=v.play(); if(pr&&pr.then) pr.then(()=>{ if(v.parentElement===preBox){ v.pause(); } }).catch(()=>{}); }catch(e){}
    PRE.set(url,v); return v;
  }
  function plPreload(){
    const p=S.player; if(!p) return; const list=PL(); const want=new Set();
    [p.i+1,p.i+2,p.i-1].forEach(k=>{ const post=list[k]; if(post&&!post.mk&&post.video){ want.add(post.video); preGet(post); } });
    const cur=list[p.i]; if(cur&&cur.video) want.add(cur.video);
    for(const [u,v] of PRE){ if(!want.has(u)&&v.parentElement===preBox){ try{ v.pause(); v.removeAttribute('src'); v.load(); }catch(e){} v.remove(); PRE.delete(u); } }
  }
  function plSwap(){
    const p=S.player; if(!p) return; const post=PL()[p.i];
    const nv=document.querySelector('#modal video[autoplay]');
    if(nv&&post&&!post.mk&&post.video){
      if(post.thumb&&!nv.poster) nv.poster=post.thumb;
      const pre=PRE.get(post.video);
      if(pre&&pre!==nv&&pre.parentElement===preBox&&pre.readyState>=2){
        [...nv.attributes].forEach(a=>{ if(a.name!=='src') pre.setAttribute(a.name,a.value); });
        pre.removeAttribute('preload'); pre.style.cssText=nv.style.cssText; pre.className=nv.className;
        nv.replaceWith(pre); PRE.delete(post.video);
        try{ const pr=pre.play(); if(pr&&pr.catch) pr.catch(()=>{}); }catch(e){}
      }
    }
    setTimeout(plPreload,60);
  }
  const _stopPre=stopPlayer; stopPlayer=function(){ const r=_stopPre.apply(this,arguments); for(const [u,v] of PRE){ try{ v.pause(); v.removeAttribute('src'); v.load(); }catch(e){} v.remove(); } PRE.clear(); return r; };


  /* ---------- Player: Vorschaubild statt Schwarz (r22) ----------
     Videos zeigen sofort ihr Vorschaubild, bis das erste Bild geladen ist. Beiträge, die vor dem Laden
     von app-plus.js geholt wurden, bekommen ihr Vorschaubild hier nachgetragen. */
  const THB={};
  async function thumbFor(post){ if(!post||!post.video||post.thumb) return post&&post.thumb; const id=post.id-1e6; if(!(id>0)) return null;
    if(THB[id]===undefined){ THB[id]=rpc('post_laden',{p_id:id}).then(r=>r&&r.thumb_url||null).catch(()=>null); }
    const t=await THB[id]; if(t) post.thumb=t; return t; }
  function thumbsFill(){ try{ [S.feedList,S.plist,S.pop].forEach(L=>(L||[]).forEach(p=>{ if(p&&p.video&&!p.thumb) thumbFor(p); })); }catch(e){} }
  setTimeout(thumbsFill,1500); setInterval(thumbsFill,15000);
  const _dpT=drawPlayer; drawPlayer=function(){ const r=_dpT.apply(this,arguments);
    try{ const post=PL()[S.player.i], v=document.querySelector('#modal video[autoplay]');
      if(v&&post&&post.video){ v.style.background='#000'; if(post.thumb){ if(!v.poster) v.poster=post.thumb; } else thumbFor(post).then(t=>{ if(t&&v.isConnected&&!v.poster) v.poster=t; }); } }catch(e){}
    return r; };
  /* ---------- Handy: Buttons reagieren beim ersten Tippen (r19) ----------
     iOS behandelt den ersten Tipp als "Hover", wenn dabei etwas sichtbar animiert oder eingeblendet wird.
     Die Strich-Animation der Icons (drawGold) und die nur per Hover sichtbaren Kommentar-Aktionen
     haben deshalb einen zweiten Tipp verlangt. Auf Touch-Geräten sind diese Hover-Effekte jetzt aus. */
  (function(){ const st=document.createElement('style'); st.textContent=`
    button,a,[onclick],[role="button"],label,summary,.ht,.ht-chip{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    @media (hover:none),(pointer:coarse){
      a:hover .icbox svg *,button:hover .icbox svg *,.icbox:hover svg *,button:hover>svg *,a:hover>svg *{animation:none!important;stroke-dasharray:none!important}
      a:hover .icbox,button:hover .icbox,.icbox:hover{box-shadow:none!important}
      .cm-row .cm-act{opacity:1!important}
      .admarq:hover .admarq-track{animation-play-state:running!important}
    }`; document.head.appendChild(st); })();

  /* ---------- Live-Calls (r20) ----------
     Fester Balken oben ab 15 Minuten vor Start bis zum Ende. Stream direkt in der App (YouTube, ohne Cookies).
     Partner-Vortrag: ab Plus zuschauen, Fragen an den Sprecher nur Premium (17.12.2026). Motivations-Call: ab Plus, ohne Chat.
     Termine pflegt Elias in der Zentrale unter "Live". Braucht closinghub-runde22-live-calls.sql. */
  (function(){
    try{ if(typeof PLUS_LIST!=='undefined' && !PLUS_LIST.some(t=>/Motivations/.test(t))) PLUS_LIST.push('Motivations-Call jeden Morgen live'); }catch(e){}
    const st=document.createElement('style'); st.textContent=`
    .chlv{position:sticky;top:56px;z-index:29;display:flex;align-items:center;gap:10px;padding:9px 12px;margin:0;cursor:pointer;
      background:linear-gradient(90deg,rgba(184,137,46,.16),rgba(184,137,46,.05));border-bottom:1px solid rgba(184,137,46,.45);contain:layout paint}
    @media(min-width:768px){.chlv{top:0;padding:10px 18px}}
    html:not(.light) .chlv{background:linear-gradient(90deg,rgba(40,30,12,.92),rgba(20,17,12,.92))}
    html.light .chlv,.light .chlv{background:linear-gradient(90deg,rgba(255,246,226,.96),rgba(255,251,242,.96))}
    .chlv .lv-dot{flex:none;display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.06em;padding:4px 8px;border-radius:999px;color:#fff;background:#e5484d}
    .chlv .lv-dot i{width:7px;height:7px;border-radius:50%;background:#fff;animation:lvP 1.4s infinite}
    .chlv .lv-dot.bald{background:#B8892E}
    .chlv .lv-dot.bald i{animation:none;opacity:.85}
    @keyframes lvP{0%,100%{opacity:1}50%{opacity:.25}}
    .chlv .lv-t{min-width:0;flex:1;line-height:1.2}
    .chlv .lv-t b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .chlv .lv-t span{display:block;font-size:12px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .chlv .lv-b{flex:none;font-size:12.5px;font-weight:700;padding:8px 12px;border-radius:999px;background:#B8892E;color:#111;white-space:nowrap}
    .chlv .lv-b.lock{background:transparent;color:#B8892E;border:1px solid #B8892E}
    .chlv .lv-more{flex:none;font-size:11px;opacity:.7}
    #chlvo{position:fixed;inset:0;z-index:300;display:flex;align-items:stretch;justify-content:center;background:rgba(4,6,10,.86)}
    #chlvo .lvo-in{width:100%;max-width:980px;display:flex;flex-direction:column;background:rgb(var(--bg,12 12 14));color:rgb(var(--fg,240 240 240));overflow:hidden}
    @media(min-width:768px){#chlvo{align-items:center;padding:24px} #chlvo .lvo-in{border-radius:20px;max-height:92vh;border:1px solid rgba(184,137,46,.4)}}
    #chlvo .lvo-h{display:flex;align-items:center;gap:10px;padding:12px 14px;padding-top:max(12px,env(safe-area-inset-top))}
    #chlvo .lvo-h b{font-size:15px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #chlvo .lvo-h small{font-size:12px;opacity:.65}
    #chlvo .lvo-x{margin-left:auto;flex:none;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;background:rgba(127,127,127,.15)}
    #chlvo .lvo-v{position:relative;width:100%;aspect-ratio:16/9;background:#000;flex:none}
    #chlvo .lvo-v iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
    #chlvo .lvo-yt{display:block;text-align:center;font-size:12.5px;font-weight:600;padding:8px 12px;color:#3FCF8E;border-bottom:1px solid rgb(var(--line,128 128 128) / .3);flex:none}
    #chlvo .lvo-v .lvo-wait{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#fff;text-align:center;padding:20px}
    #chlvo .lvo-v .lvo-wait b{font-size:34px;font-variant-numeric:tabular-nums;color:#E3B85C}
    #chlvo .lvo-q{flex:1;min-height:0;display:flex;flex-direction:column;border-top:1px solid rgba(127,127,127,.2)}
    #chlvo .lvo-ql{flex:1;min-height:120px;overflow-y:auto;padding:10px 14px;display:flex;flex-direction:column;gap:8px}
    #chlvo .lvo-qi{font-size:14px;line-height:1.35;padding:8px 11px;border-radius:12px;background:rgba(127,127,127,.1)}
    #chlvo .lvo-qi.me{background:rgba(184,137,46,.14)}
    #chlvo .lvo-qi.ok{opacity:.55}
    #chlvo .lvo-qi.hid{opacity:.4;text-decoration:line-through}
    #chlvo .lvo-qi b{font-size:12px;display:block;opacity:.75;margin-bottom:2px}
    #chlvo .lvo-qi .lvo-qa{display:flex;gap:6px;margin-top:6px}
    #chlvo .lvo-qi .lvo-qa button{font-size:11.5px;padding:4px 9px;border-radius:999px;border:1px solid rgba(127,127,127,.35)}
    #chlvo .lvo-f{display:flex;gap:8px;padding:10px 12px;padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid rgba(127,127,127,.2)}
    #chlvo .lvo-f input{flex:1;min-width:0;font-size:16px;padding:10px 14px;border-radius:999px;background:rgba(127,127,127,.12);border:1px solid rgba(127,127,127,.25);color:inherit;outline:none}
    #chlvo .lvo-f button{flex:none;font-weight:700;padding:0 16px;border-radius:999px;background:#B8892E;color:#111}
    #chlvo .lvo-err{font-size:12px;color:#e5484d;padding:0 14px 6px}
    #chlvo .lvo-note{padding:16px 16px max(16px,env(safe-area-inset-bottom));font-size:14px;opacity:.75;text-align:center}
    #chlvo .lvo-empty{margin:auto;font-size:13px;opacity:.6;text-align:center;padding:12px}`;
    document.head.appendChild(st);

    const LV = window.APLUS_LV = { ev:[], at:0, off:0, open:null, qt:0, seenT:0, sent:0 };
    const now = () => Date.now()+LV.off;
    const T = x => new Date(x).getTime();
    const hm = x => new Date(x).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
    const cd = ms => { ms=Math.max(0,ms); const m=Math.floor(ms/60000), s=Math.floor(ms/1000)%60; return m+':'+String(s).padStart(2,'0'); };
    const ytId = u => { u=String(u||'').trim(); const m=u.match(/(?:youtu\.be\/|[?&]v=|\/live\/|\/embed\/|\/shorts\/|\/v\/)([A-Za-z0-9_-]{11})/)||u.match(/^([A-Za-z0-9_-]{11})$/); if(m) return m[1]; const c=u.match(/\/channel\/(UC[A-Za-z0-9_-]{22})/); return c?'ch:'+c[1]:null; };
    const ytSrc = id => (String(id).startsWith('ch:') ? `https://www.youtube-nocookie.com/embed/live_stream?channel=${id.slice(3)}&` : `https://www.youtube-nocookie.com/embed/${id}?`) + `autoplay=1&playsinline=1&rel=0&modestbranding=1&origin=${encodeURIComponent(location.origin)}`;
    const ytOpen = id => String(id).startsWith('ch:') ? `https://www.youtube.com/channel/${id.slice(3)}/live` : `https://www.youtube.com/watch?v=${id}`;
    const label = e => e.typ==='vortrag' ? ('Partner-Vortrag'+(e.sprecher?' · '+e.sprecher:'')) : e.typ==='gast' ? ('Gastbeitrag'+(e.sprecher?' · '+e.sprecher:'')) : ('Motivations-Call'+(e.sprecher?' mit '+e.sprecher:''));
    const lockTxt = e => 'Mit Plus live dabei';
    const cur = () => { const t=now(); const L=LV.ev.filter(e=>T(e.e)>t && T(e.s)-15*60000<=t); L.sort((a,b)=>((T(a.s)<=t)?0:1)-((T(b.s)<=t)?0:1) || T(a.s)-T(b.s)); return L; };

    async function load(){
      if(!S.member){ LV.ev=[]; draw(); return; }
      try{ const j=await rpc('live_aktuell',{}); if(j&&j.ok){ LV.ev=j.events||[]; if(j.jetzt) LV.off=T(j.jetzt)-Date.now(); } }catch(e){ }
      LV.at=Date.now(); draw();
    }

    function barHtml(L){
      const e=L[0], t=now(), live=T(e.s)<=t;
      const tag = live ? '<span class="lv-dot"><i></i>LIVE</span>' : `<span class="lv-dot bald"><i></i><span data-lvcd>${cd(T(e.s)-t)}</span></span>`;
      const btn = e.zugang ? `<span class="lv-b">${live?'Jetzt ansehen':'Öffnen'}</span>` : `<span class="lv-b lock">${lockTxt(e)}</span>`;
      return `${tag}<span class="lv-t"><b>${esc2(e.titel)}</b><span>${esc2(label(e))} · ${live?'bis '+hm(e.e):'ab '+hm(e.s)}</span></span>${L.length>1?`<span class="lv-more">+${L.length-1}</span>`:''}${btn}`;
    }
    function draw(){
      const L=S.member?cur():[];
      document.querySelectorAll('.chlv').forEach(b=>{ if(!L.length) b.remove(); });
      if(!L.length) return;
      const head=document.querySelector('header.md\\:hidden.sticky'); if(!head||!head.parentNode) return;
      let bar=head.nextElementSibling; if(!bar||!bar.classList.contains('chlv')){ bar=document.createElement('div'); bar.className='chlv'; bar.setAttribute('role','button'); head.after(bar); }
      const k=L.map(e=>e.id+':'+e.termin+':'+(T(e.s)<=now())+':'+e.zugang).join('|');
      if(bar.dataset.k!==k){ bar.dataset.k=k; bar.innerHTML=barHtml(L); bar.onclick=()=>openLive(L[0].id,L[0].termin); }
    }
    function tick(){
      if(Date.now()-LV.at>60000) load();
      if(S.player && !LV.open) return;   // Player offen: nichts am Balken ändern, damit Videos flüssig laufen
      const L=S.member?cur():[];
      const bar=document.querySelector('.chlv');
      if(bar&&L.length){ const c=bar.querySelector('[data-lvcd]'); if(c){ const v=cd(T(L[0].s)-now()); if(c.textContent!==v) c.textContent=v; } }
      if(!!bar!==!!L.length || (bar&&L.length&&!bar.dataset.k.startsWith(L[0].id+':'))) draw();
      else if(bar&&L.length&&bar.dataset.k.split('|')[0].split(':')[2]!==String(T(L[0].s)<=now())) draw();
      if(LV.open) ovTick();
    }

    /* ----- Fenster mit Stream ----- */
    function find(id,termin){ return LV.ev.find(e=>e.id===id&&e.termin===termin); }
    window.APLUS_lvOpen = openLive;
    window.APLUS_lvLock = e => (typeof plusModal==='function') ? plusModal(e.typ==='gast'?'bei Gastbeiträgen live dabei sein':e.typ==='vortrag'?'bei Partner-Vorträgen live dabei sein':'beim Motivations-Call live dabei sein') : lockSheet(e);
    function openLive(id,termin){
      const e=find(id,termin); if(!e) return;
      if(!e.zugang){
        if(typeof plusModal==='function') return plusModal(e.typ==='gast'?'bei Gastbeiträgen live dabei sein':e.typ==='vortrag'?'bei Partner-Vorträgen live dabei sein':'beim Motivations-Call live dabei sein');
        return lockSheet(e);
      }
      LV.open={id,termin}; LV.sent=0; LV.seenT=Date.now(); LV.t0=0; LV.hb=0;
      let o=$('chlvo'); if(o) o.remove();
      o=document.createElement('div'); o.id='chlvo';
      o.innerHTML=`<div class="lvo-in"><div class="lvo-h"><span class="lv-dot" style="display:none"></span><span style="min-width:0"><b>${esc2(e.titel)}</b><small>${esc2(label(e))} · ${hm(e.s)}–${hm(e.e)}</small></span><button class="lvo-x" aria-label="Schließen" onclick="APLUS_lvClose()">×</button></div>
        <div class="lvo-v" id="lvo-v"></div>
        ${e.fragen?`<div class="lvo-q"><div class="lvo-ql" id="lvo-ql"><div class="lvo-empty">Noch keine Fragen. Stell die erste!</div></div><div class="lvo-err" id="lvo-err" hidden></div>
          <form class="lvo-f" onsubmit="event.preventDefault();APLUS_lvAsk()"><input id="lvo-in" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Frage an ${esc2(e.sprecher||'den Sprecher')} …"><button type="submit">Senden</button></form></div>`
        :`<div class="lvo-note">Kein Chat – einfach zuhören, mitmachen und stark in den Tag starten.</div>`}</div>`;
      o.onclick=ev=>{ if(ev.target===o) APLUS_lvClose(); };
      document.body.appendChild(o); document.documentElement.style.overflow='hidden';
      try{ if(S.player) S.player.paused=true; document.querySelectorAll('video').forEach(v=>{ if(!v.closest('#chlvo')) v.pause(); }); }catch(err){}
      drawVideo(true); if(e.fragen) loadQ();
    }
    window.APLUS_lvYt=()=>{ const e=LV.open&&find(LV.open.id,LV.open.termin); if(e){ LV.ytOk=e.id; drawVideo(true); } };
    function drawVideo(force){
      const e=LV.open&&find(LV.open.id,LV.open.termin), box=$('lvo-v'); if(!e||!box) return;
      const t=now(), id=ytId(e.yt), started=T(e.s)<=t;
      const want = id ? (started||T(e.s)-t<5*60000 ? (LV.ytOk===e.id ? 'yt' : 'klick') : 'wait') : 'nolink';   // Runde 64: YouTube erst nach dem Klick (§ 25 TDDDG)
      if(!force && box.dataset.m===want) return; box.dataset.m=want;
      if(want==='yt'){ box.innerHTML=`<iframe src="${ytSrc(id)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="${esc2(e.titel)}"></iframe>`;
        let ob=document.getElementById('lvo-yt'); if(!ob){ box.insertAdjacentHTML('afterend',`<a id="lvo-yt" class="lvo-yt" target="_blank" rel="noopener">Stream startet nicht? In YouTube öffnen ↗</a>`); ob=document.getElementById('lvo-yt'); } ob.href=ytOpen(id,e.yt); }
      else { const ob=document.getElementById('lvo-yt'); if(ob) ob.remove(); }
      if(want==='yt'){}
      else if(want==='klick') box.innerHTML=`<button type="button" class="yt-klick" onclick="APLUS_lvYt()"><span class="yt-p" aria-hidden="true"></span><b>${esc2(e.titel)}</b><span class="yt-h">Beim Start wird YouTube geladen, dabei gehen Daten an Google.</span></button>`;
      else if(want==='wait') box.innerHTML=`<div class="lvo-wait"><span style="opacity:.75;font-size:13px">Startet in</span><b data-lvo-cd>${cd(T(e.s)-t)}</b><span style="opacity:.6;font-size:12px">Lass das Fenster offen, der Stream startet hier.</span></div>`;
      else box.innerHTML=`<div class="lvo-wait"><span style="opacity:.75;font-size:13px">${started?'Gleich geht\'s los':'Startet in'}</span>${started?'':`<b data-lvo-cd>${cd(T(e.s)-t)}</b>`}<span style="opacity:.6;font-size:12px">Der Stream erscheint hier automatisch.</span></div>`;
    }
    function ovTick(){
      const e=find(LV.open.id,LV.open.termin);
      if(!e || T(e.e)<=now()){ const b=$('lvo-v'); if(b&&b.dataset.m!=='end'){ b.dataset.m='end'; b.innerHTML='<div class="lvo-wait"><b style="font-size:20px;color:#fff">Danke fürs Dabeisein!</b><span style="opacity:.7;font-size:13px">Der Call ist vorbei.</span></div>'; } return; }
      const c=document.querySelector('[data-lvo-cd]'); if(c) c.textContent=cd(T(e.s)-now());
      drawVideo(false);
      /* r51: Lernstunde – der Server misst die Zeit (Morgen-Call ab 5 Min., Vortrag/Gastbeitrag ab 15 Min.) */
      const an=!ytId(e.yt)||LV.ytOk===e.id;   // Zeit zählt erst, wenn der Stream gestartet ist
      if(an && T(e.s)<=now() && Date.now()-(LV.hb||0)>60000){ LV.hb=Date.now(); if(!LV.t0) LV.t0=Date.now(); rpc('live_offen',{p_event:e.id}).catch(()=>{}); }
      { const need=(e.typ==='motivation'?5:15)*60000+20000;
        if(!LV.sent && LV.t0 && Date.now()-LV.t0>need){ LV.sent=1; rpc('live_dabei',{p_event:e.id}).then(j=>{ if(!j||!j.ok){ LV.sent=0; LV.t0=Date.now()-need+60000; } }).catch(()=>{ LV.sent=0; }); } }
      if(e.fragen && Date.now()-LV.qt>6000) loadQ();
    }
    window.APLUS_lvClose=function(){ const o=$('chlvo'); if(o) o.remove(); LV.open=null; document.documentElement.style.overflow=''; try{ if(S.player){ S.player.paused=false; } }catch(e){} };
    async function loadQ(){
      LV.qt=Date.now(); const e=LV.open&&find(LV.open.id,LV.open.termin); if(!e) return;
      try{ const j=await rpc('live_fragen_laden',{p_event:e.id}); if(!j||!j.ok) return; drawQ(j.liste||[],e); }catch(err){}
    }
    function drawQ(L,e){
      const box=$('lvo-ql'); if(!box) return; const atEnd=box.scrollHeight-box.scrollTop-box.clientHeight<40;
      const k=JSON.stringify(L.map(q=>[q.id,q.status])); if(box.dataset.k===k) return; box.dataset.k=k;
      box.innerHTML = L.length ? L.map(q=>`<div class="lvo-qi ${q.eigene?'me':''} ${q.status==='beantwortet'?'ok':''} ${q.status==='versteckt'?'hid':''}"><b>${esc2(q.name)}${q.eigene?' (du)':''}${q.status==='beantwortet'?' · beantwortet':''}</b>${esc2(q.text)}${e.speaker?`<div class="lvo-qa">${q.status!=='beantwortet'?`<button onclick="APLUS_lvQs(${q.id},'beantwortet')">Beantwortet</button>`:`<button onclick="APLUS_lvQs(${q.id},'offen')">Wieder offen</button>`}${q.status!=='versteckt'?`<button onclick="APLUS_lvQs(${q.id},'versteckt')">Ausblenden</button>`:`<button onclick="APLUS_lvQs(${q.id},'offen')">Wieder zeigen</button>`}</div>`:''}</div>`).join('') : '<div class="lvo-empty">Noch keine Fragen. Stell die erste!</div>';
      if(atEnd) box.scrollTop=box.scrollHeight;
    }
    window.APLUS_lvQs=async(id,s)=>{ try{ await rpc('live_frage_status',{p_id:id,p_status:s}); }catch(e){} loadQ(); };
    window.APLUS_lvAsk=async function(){
      const i=$('lvo-in'), er=$('lvo-err'), e=LV.open&&find(LV.open.id,LV.open.termin); if(!i||!e) return;
      const t=i.value.trim(); if(t.length<2) return;
      const show=m=>{ er.textContent=m; er.hidden=!m; };
      try{ if(window.chFilter){ const f=window.chFilter(t); if(f) return show(f); } }catch(x){}
      const b=i.form.querySelector('button'); b.disabled=true;
      try{ const j=await rpc('live_frage_neu',{p_event:e.id,p_text:t});
        if(j&&j.ok){ i.value=''; show(''); LV.qt=0; loadQ(); }
        else show(({filter:j&&j.text,tempo:'Kurz warten, dann kannst du die nächste Frage stellen.',limit:'Du hast schon 10 Fragen gestellt.',vorbei:'Der Vortrag ist vorbei.',premium:'Fragen an den Sprecher stellst du mit Premium. Zuschauen geht mit Plus.'})[j&&j.grund]||'Hat nicht geklappt. Versuch es nochmal.');
      }catch(x){ show('Hat nicht geklappt. Versuch es nochmal.'); }
      b.disabled=false;
    };
    function lockSheet(e){
      const html=`<div class="text-center space-y-3"><p class="font-serif text-2xl leading-tight">Ab Plus live dabei</p>
        <p class="text-sm text-muted">„${esc2(e.titel)}“${e.sprecher?' mit '+esc2(e.sprecher):''} ist ein Partner-Vortrag. Live zuschauen geht ab Plus, Fragen an den Sprecher stellst du mit Premium.</p></div>
        <ul class="space-y-2 text-sm my-2">${['Wöchentliche Live-Vorträge von unseren Partnern','Fragen direkt an den Sprecher','Neue Jobs 24 h vor allen anderen','10 statt 5 Bewerbungen pro Monat'].map(t=>`<li class="flex items-center gap-2"><span style="color:#B8892E;font-weight:800">✓</span>${t}</li>`).join('')}</ul>
        <a class="btn-gold w-full block text-center" style="padding:12px" href="https://www.salesplace.de/#preise" target="_blank" rel="noopener">Premium ansehen</a>
        <button class="text-sm text-muted w-full" onclick="closeSheet()">Später</button>`;
      if(typeof sheet==='function') sheet(html);
    }

    new MutationObserver(()=>{ if(S.player) return; if(LV.ev.length && !document.querySelector('.chlv') && cur().length) draw(); }).observe(document.body,{childList:true,subtree:true});
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden && Date.now()-LV.at>15000) load(); });
    setInterval(tick,1000);
    let tries=0; const boot=setInterval(()=>{ tries++; if(S.member||tries>40){ clearInterval(boot); load(); } },500);
  })();

  /* ---------- r23: Start-Challenge 750 + Bonus-Lauf ---------- */
  (function(){
    const st = document.createElement('style');
    st.textContent = `
    .chp{margin-top:12px}
    .chp-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12px}
    .chp-top b{font-size:15px;color:#087A4B} html:not(.light) .chp-top b{color:#3FCF8E}
    .chp-bar{height:8px;border-radius:99px;background:rgb(var(--line,128 128 128) / .35);overflow:hidden;margin-top:6px}
    .chp-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#087A4B,#D9B45A);transition:width .8s ease}
    .chm{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px}
    .chm div{border:1px solid rgb(var(--line,128 128 128) / .6);border-radius:10px;padding:6px 4px;text-align:center;font-size:10.5px;line-height:1.25;color:rgb(var(--muted,120 120 120))}
    .chm div b{display:block;font-size:12px;color:inherit}
    .chm div.on{background:#087A4B;border-color:#087A4B;color:#fff}
    .chm div.nx{border-color:#D9B45A;color:inherit}
    .bl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px;margin-top:14px}
    .bl-f{position:relative;min-height:58px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px 6px;border-radius:12px;border:1px solid rgb(var(--line,128 128 128) / .7);background:rgb(var(--panel,255 255 255));font:600 12.5px/1.25 Inter,sans-serif;transition:background .12s,color .12s,box-shadow .12s,transform .12s}
    .bl-f.on{background:#087A4B;color:#fff;border-color:#087A4B;box-shadow:0 0 0 2px #D9B45A,0 0 18px rgba(217,180,90,.55);transform:scale(1.04)}
    .bl-f.win{background:linear-gradient(135deg,#D9B45A,#F0D88C);color:#0E1A2B;border-color:#D9B45A;box-shadow:0 0 0 2px #087A4B,0 0 22px rgba(217,180,90,.7);animation:blWin 1.1s ease-in-out 3}
    .bl-f.off{opacity:.45}
    @keyframes blWin{0%,100%{transform:scale(1.04)}50%{transform:scale(1.1)}}
    .bl-res{margin-top:14px;padding:14px;border-radius:12px;background:linear-gradient(135deg,rgba(217,180,90,.18),rgba(8,122,75,.12));text-align:center}
    .bl-res b{display:block;font:600 21px Lora,serif;margin:2px 0}
    .bl-go{margin-top:14px;width:100%;padding:12px!important}
    .chf-ic{width:64px;height:64px;border-radius:50%;margin:0 auto 6px;display:grid;place-items:center;background:linear-gradient(135deg,#087A4B,#0b9a5f);color:#fff;font-size:28px;box-shadow:0 0 0 4px rgba(217,180,90,.5)}
    .chf-ic .ci{width:30px;height:30px}
    @media (prefers-reduced-motion:reduce){ .bl-f,.chp-bar i{transition:none} .bl-f.win{animation:none} }`;
    document.head.appendChild(st);

    const ic = n => `<svg class="ci"><use href="#i-${n}"/></svg>`;
    const de = n => (+n||0).toLocaleString('de-DE');

    /* Konfetti */
    window.APLUS_konfetti = function(stark){
      try{ if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(e){}
      const c=document.createElement('canvas'); c.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999';
      document.body.appendChild(c); const x=c.getContext('2d'), W=c.width=innerWidth, H=c.height=innerHeight;
      const col=['#087A4B','#D9B45A','#F0D88C','#3FCF8E','#ffffff'], n=stark?170:90;
      const P=Array.from({length:n},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.38,vx:(Math.random()-.5)*13,vy:-Math.random()*13-4,s:5+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.35,c:col[Math.floor(Math.random()*col.length)]}));
      const t0=performance.now();
      (function f(t){ const k=(t-t0)/2600; x.clearRect(0,0,W,H);
        P.forEach(p=>{ p.vy+=.32; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; x.save(); x.globalAlpha=Math.max(0,1-k); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66); x.restore(); });
        if(k<1) requestAnimationFrame(f); else c.remove(); })(t0);
    };

    /* ===== Start-Challenge-Karte ===== */
    const _chReal = window.challengeReal;
    window.challengeReal = function(){
      const c=S.chs; if(!c || c.ziel==null) return _chReal();
      const T=chToday(); if(!T) return '<div id="chcard"></div>';
      const bas=typeof isBasic==='function'&&isBasic(), bo=c.boost||{};
      const full=v=>v===3, cnt=c.geschafft||0, d=T.d, tp=+c.tag_punkte||0, ms=c.ms||{}, er=c.erreicht||[];
      const dot=i=>{ const v=c.tage[i]||0; const s=full(v)?'background:#087A4B;border-color:#087A4B;color:#fff':(i===d-1?'border-color:#087A4B;color:#087A4B':(i<d-1?'color:rgb(var(--muted));opacity:.5':'color:rgb(var(--muted))')); return `<span class="aspect-square rounded-full border border-line flex items-center justify-center text-[9px] font-semibold" style="${s}">${full(v)?ic('erledigt'):i+1}</span>`; };
      const row=(a,i)=>{ const done=!!(T.bits&(1<<i)); return `<div class="flex items-center justify-between gap-3 py-2.5 border-t border-line"><span class="text-sm ${done?'text-muted line-through':''}" style="line-height:1.4">${done?ic('erledigt')+' ':''}${esc(a.t)}</span>${done?'<span class="text-xs text-gold font-semibold whitespace-nowrap">Erledigt</span>':`<button onclick="chGo(${i})" class="btn-gold text-xs whitespace-nowrap" style="padding:.35rem .8rem">${a.typ==='selbst'?'Abhaken':'Los'}</button>`}</div>`; };
      const ziel=+c.ziel||750, p=Math.max(0,+c.punkte14||0), pct=Math.min(100,Math.round(p/ziel*100));
      const stufen=[[3,ms['3']?'+'+ms['3']:'Tag 3'],[7,ms['7']?'+'+ms['7']:'Woche'],[10,'Abzeichen'],[14,ms['14']?'+'+ms['14']:'Finale']];
      const nx=stufen.find(s=>!er.includes(s[0]));
      return `<div id="chcard" class="card p-4" style="border-color:#087A4B">
        <div class="flex items-center justify-between gap-2"><p class="text-xs uppercase tracking-wider text-gold font-semibold">Start-Challenge</p><span class="text-xs text-muted">Tag ${d} von 14</span></div>
        <p class="font-semibold mt-1">Deine Aufgaben für heute</p>
        <div class="chp"><div class="chp-top"><span><b>${de(p)}</b> von ${de(ziel)} Punkten</span><span class="text-muted">${p>=ziel?'Ziel geknackt! '+ic('feier'):'in deinen ersten 14 Tagen'}</span></div><div class="chp-bar"><i style="width:${pct}%"></i></div></div>
        <div class="mt-3" style="display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:3px">${Array.from({length:14},(_,i)=>dot(i)).join('')}</div>
        <div class="mt-3">${T.t.map(row).join('')}</div>
        <p class="text-xs mt-2 ${full(T.bits)?'text-gold font-semibold':'text-muted'}">${full(T.bits)?ic('feier')+(bas?` Tag geschafft! +${tp} Punkte für deinen Punkte-Boost`:` Tag geschafft! +${tp} Punkte`):bas?`Belohnung heute: +${tp} Punkte für deinen Punkte-Boost, wenn du beide Aufgaben schaffst`:`Belohnung heute: +${tp} Punkte, wenn du beide Aufgaben schaffst`}</p>
        <div class="chm">${stufen.map(s=>`<div class="${er.includes(s[0])?'on':(nx&&nx[0]===s[0]?'nx':'')}"><b>${er.includes(s[0])?ic('erledigt'):s[0]+' Tage'}</b>${s[1]}</div>`).join('')}</div>
        <p class="text-xs text-muted mt-2 border-t border-line pt-2">${cnt} von 14 Tagen geschafft.${cnt<10?' Schaffe 10 der 14 Tage und sichere dir das Abzeichen „Challenger“.':''}</p>${bas?`<p class="text-xs mt-2 border-t border-line pt-2" style="line-height:1.5"><b>Dein Punkte-Boost: ${de(+bo.offen||0)} Punkte.</b> <span class="text-muted">Mit Basic ist er eingefroren. Gutgeschrieben wird er mit Plus oder Premium${bo.bis?`, wenn du bis ${new Date(bo.bis).toLocaleDateString('de-DE',{day:'numeric',month:'long',timeZone:'Europe/Berlin'})} wechselst`:''}. Abzeichen und Medaillen werden dann auch in deinem Profil angezeigt.</span>${window.CH_NATIVE_IOS?'':' <button type="button" class="text-gold font-semibold" onclick="APLUS_abOffer()">Pläne ansehen</button>'}</p>`:''}${typeof gwChHint==='function'?gwChHint():''}</div>`;
    };

    /* Erfolgsmoment bei Meilensteinen */
    const gut=p=>p?(isBasic()?` +${p} Punkte liegen in deinem Punkte-Boost.`:` +${p} Punkte sind gutgeschrieben.`):'';
    const FEIER={
      3:['flamme','Du bist drin!',p=>`3 Challenge-Tage geschafft.${gut(p)} Bleib dran!`],
      7:['staerke','Eine Woche durchgezogen!',p=>`7 Challenge-Tage geschafft.${gut(p)}`],
      10:['medaille','Abzeichen „Challenger“!',()=>isBasic()?'10 von 14 Tagen. Das Abzeichen gehört dir. Es erscheint in deinem Profil, sobald Plus oder Premium aktiv ist.':'10 von 14 Tagen. Das Abzeichen steht jetzt in deinem Profil.'],
      14:['pokal','Alle 14 Tage geschafft!',p=>`Du hast die Start-Challenge komplett durchgezogen.${gut(p)}`]};
    let feierAn=false;
    function feiern(){
      const l=(S.chs&&S.chs.feiern)||[]; if(!l.length || feierAn) return;
      const m=$('modal'); if(!m || m.innerHTML.trim() || S.player) return;
      const f=l[l.length-1], F=FEIER[f.stufe]; if(!F) return; feierAn=true;
      m.innerHTML=`<div class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onclick="APLUS_chfZu()"><div class="card w-full max-w-sm p-6 relative text-center space-y-3" onclick="event.stopPropagation()">
        <div class="chf-ic">${ic(F[0])}</div><p class="text-xs uppercase tracking-wider text-gold font-semibold">Start-Challenge</p>
        <p class="font-serif" style="font-size:26px;line-height:1.2">${F[1]}</p><p class="text-sm text-muted">${F[2](+f.punkte||0)}</p>
        ${f.stufe===7?`<button class="btn-gold w-full" onclick="APLUS_chfZu();setTimeout(()=>chBilanz(),50)">Wochenbilanz ansehen</button><button class="text-sm text-muted w-full" onclick="APLUS_chfZu()">Weiter</button>`:`<button class="btn-gold w-full" onclick="APLUS_chfZu()">Weiter geht's</button>`}</div></div>`;
      APLUS_konfetti(f.stufe>=10);
      rpc('challenge_gefeiert',{p_stufe:f.stufe}).catch(()=>{});
      S.chs.feiern=[];
    }
    window.APLUS_chfZu=()=>{ feierAn=false; closeModal(); };
    const _chLoad=window.chLoad;
    window.chLoad=async function(){ const r=await _chLoad.apply(this,arguments); try{ feiern(); }catch(e){} return r; };
    let chAt=0; const chAgain=()=>{ if(!S.member||document.hidden||Date.now()-chAt<15000) return; chAt=Date.now(); chLoad(); };
    window.addEventListener('hashchange',chAgain); document.addEventListener('visibilitychange',chAgain);

    /* Punkte im eigenen Monat (Ranglisten bleiben beim Kalendermonat) */
    if(typeof window.ptCard==='function'){ const _pt=window.ptCard;
      window.ptCard=function(){ let h=_pt.apply(this,arguments); const p=S.pt; if(!h||!p||p.pm_punkte==null||!p.pm_ab) return h;
        const ab=new Date(p.pm_ab+'T12:00:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'});
        return h.replace(/(<p class="text-xs text-muted">)diesen Monat(<\/p><p class="font-semibold text-gold">)[^<]*/,`$1dein Monat seit ${ab}$2${de(p.pm_punkte)}`); }; }

    /* ===== Bonus-Lauf (statt Glücksrad) ===== */
    const BL_DEMO=['+25 Punkte','+50 Punkte','+1 Bewerbung','1 Tag Premium','+100 Punkte','Partner-Rabatt'];
    const blDemo = () => !(S.gr&&S.gr.felder&&S.gr.felder.length);
    const blFelder = () => blDemo()?BL_DEMO.map((t,i)=>({id:'d'+i,t,demo:1})):S.gr.felder;
    const blDemoDone = () => { try{ return localStorage.getItem('ch_gr_demo')===grWeek(); }catch(e){ return false; } };
    function blArt(){
      const g=S.gr;
      if(g && g.w_offen && !blDemo()) return 'willkommen';
      if(blDemo()) return grFriday()&&!blDemoDone()?'freitag':null;
      return g.offen && !g.gedreht ? 'freitag' : null;
    }
    window.wheelCard=function(){
      const R=S.blRun, art=R?R.art:blArt(); if(!art) return '<div id="grcard" hidden></div>';
      const f=R?R.f:blFelder(), demo=!!(f[0]&&f[0].demo), w=art==='willkommen';
      const done=R&&R.done, lit=R?R.i:-1;
      const tiles=f.map((x,i)=>`<div class="bl-f${done?(i===R.k?' win':' off'):(i===lit?' on':'')}">${esc(x.t)}</div>`).join('');
      const res=done?`<div class="bl-res"><span class="mk-t">${w?'Dein Willkommens-Gewinn':'Dein Freitags-Gewinn'}</span><b>${esc(R.t)}</b><span class="mk-t">${demo?'Beispiel – echte Gewinne kommen bald.':(+R.p>0?`+${de(R.p)} Punkte sind gutgeschrieben.`:R.l?'Den Link findest du auch in deinen Mitteilungen.':'Wir melden uns bei dir zum Einlösen.')}</span>${R.l&&!demo?`<a class="btn-gold bl-go" style="display:inline-block;margin-top:10px;text-decoration:none" href="${esc(R.l)}" target="_blank" rel="noopener">Jetzt einlösen</a>`:''}</div>`:'';
      return `<article class="card mk" id="grcard"><div class="mk-hd"><div class="mk-logo">SP</div><div><div class="mk-n">Salesplace${demo?'<span class="mk-demo">Beispiel</span>':''}</div><div class="mk-t">${w?'Willkommen · dein erster Lauf':'Freitag · 1 Lauf pro Woche'}</div></div><span class="mk-chip" style="background:rgba(217,180,90,.2);color:#8a6a12">Bonus-Lauf</span></div>
        <div class="mk-bd" style="text-align:center"><p class="mk-q">${done?(w?'Willkommen bei Salesplace!':'Starker Freitag!')+' '+ic('feier'):(w?'Dein Willkommens-Lauf wartet':'Dein Freitags-Lauf wartet')+' '+ic('geschenk')}</p>
        <p class="mk-t" style="margin-top:4px">${done?(w?'Ab jetzt gibt es jeden Freitag ab 8 Uhr einen neuen Lauf.':'Nächsten Freitag ab 8 Uhr gibt es den nächsten Lauf.'):(w?'Ein Geschenk zum Start: Das Licht läuft über die Felder und bleibt auf deinem Gewinn stehen.':'Einmal pro Woche, nur heute bis 23:59 Uhr.')}</p>
        <div class="bl-grid">${tiles}</div>
        ${R?'':`<button class="btn-gold bl-go" onclick="APLUS_blGo(this)">Lauf starten</button>`}${res}</div></article>`;
    };
    window.grRefresh=function(){ const e=$('grcard'); if(e) e.outerHTML=wheelCard(); };
    const blPaint=()=>{ const t=document.querySelectorAll('#grcard .bl-f'); t.forEach((e,i)=>e.classList.toggle('on',i===S.blRun.i)); };
    window.APLUS_blGo=async function(b){
      if(S.blRun) return; const art=blArt(); if(!art) return; b.disabled=true; b.textContent='Läuft …';
      const f=blFelder(), demo=!!(f[0]&&f[0].demo); let k,t,p=0;
      if(demo){ k=Math.floor(Math.random()*f.length); t=f[k].t; try{ localStorage.setItem('ch_gr_demo',grWeek()); }catch(e){} }
      else{ const j=await rpc('bonuslauf_starten',{p_art:art}).catch(()=>null);
        if(!j||!j.ok){ b.disabled=false; b.textContent='Lauf starten'; const g=j&&j.grund; alert(g==='gedreht'?'Den Lauf hast du schon gemacht.':g==='zu'?'Der Lauf ist gerade nicht offen.':'Das hat gerade nicht geklappt. Versuch es gleich nochmal.'); return; }
        k=Math.max(0,f.findIndex(x=>x.id===j.id)); t=j.t; p=+j.punkte||0; S.blJ=j; }
      S.blRun={art,f,k,t,p,l:(!demo&&S.blJ&&/^https:\/\//.test(S.blJ.link||''))?S.blJ.link:'',i:0,done:false}; grRefresh();
      const n=f.length, fast=55, slow=420, mehr=Math.max(1,Math.round(5000/(fast+(slow-fast)/4)/n))*n, steps=n*3+k+mehr; let s=0;
      const step=()=>{ if(!S.blRun) return; S.blRun.i=s%n; blPaint();
        if(s>=steps){ setTimeout(fertig,350); return; }
        const q=s/steps; s++; setTimeout(step, fast+(slow-fast)*q*q*q); };
      step();
      function fertig(){
        if(!S.blRun) return; S.blRun.done=true;
        if(!demo&&S.gr){ if(art==='willkommen'){ S.gr.w_offen=false; S.gr.w_gedreht=true; S.gr.w_gewinn=t; } else { S.gr.gedreht=true; S.gr.gewinn=t; } }
        grRefresh(); APLUS_konfetti(false); try{ if(!demo&&window.APLUS_blNach) APLUS_blNach(S.blJ,p); }catch(e){}
        if(p>0 && typeof ptLoad==='function') ptLoad();
        if(art==='willkommen' && typeof chLoad==='function') setTimeout(()=>chLoad(),400);
        if(S.blRun.l) return;
        setTimeout(()=>{ const c=$('grcard'); S.blRun=null; const nxt=wheelCard();
          if(!c) return; if(!/hidden><\/div>$/.test(nxt)){ c.outerHTML=nxt; return; }
          c.style.transition='opacity .6s,max-height .6s,margin .6s'; c.style.overflow='hidden'; c.style.maxHeight=c.offsetHeight+'px';
          requestAnimationFrame(()=>{ c.style.opacity=0; c.style.maxHeight='0px'; c.style.margin='0'; }); setTimeout(()=>{ c.outerHTML=nxt; },700); }, 9000);
      }
    };
    window.grSpin=window.APLUS_blGo;
    if(typeof route==='function'&&route()==='feed') setTimeout(()=>{ try{ grRefresh(); }catch(e){} },0);
  })();

  /* ---------- r24: Nachrichten von Auftraggebern (nach der Freischaltung) ---------- */
  (function(){
    if(typeof window.chatsLoad!=='function' || typeof window.convHead!=='function') return;
    S.ka = S.ka || [];
    const kaUn = () => (S.ka||[]).reduce((a,c)=>a+(+c.ungelesen||0),0);
    const kaFind = k => (S.ka||[]).find(x=>'a'+x.id===k);
    async function kaLoad(){ try{ const r=await rpc('kandidat_postfach',{}); if(Array.isArray(r)) S.ka=r; }catch(e){} }

    const _cl = window.chatsLoad;
    window.chatsLoad = async function(){
      const [r] = await Promise.all([_cl.apply(this,arguments), S.member?kaLoad():null]);
      if(S.member && kaUn()){ S.unreadMsg=(+S.unreadMsg||0)+kaUn(); try{ markBell(); }catch(e){} }
      if(route()==='messages') try{ drawMsgs(); }catch(e){}
      return r;
    };
    const kaItems = () => { const q=(S.cq||'').trim().toLowerCase();
      return (S.ka||[]).filter(x=>!q||(x.firma+' '+x.job).toLowerCase().includes(q)).map(x=>({k:'a'+x.id,name:x.firma,av:null,last:x.letzte,at:x.last_at,un:+x.ungelesen||0,sub:'Auftraggeber · '+esc(x.job)})); };
    if(typeof window.cxItems==='function'){ const _ci=window.cxItems;
      window.cxItems = function(items){ const ka=kaItems(); if(!ka.length||S.cl===null) return _ci.apply(this,arguments);
        return _ci.call(this,[...(items||[]),...ka].sort((a,b)=>new Date(b.at)-new Date(a.at))); };
    }
    const _ch = window.convHead;
    window.convHead = function(){
      const k=S.cur; if(k && k[0]==='a'){ const x=kaFind(k); return {name:x?x.firma:'Auftraggeber', av:null, auftraggeber:true, job:x?x.job:''}; }
      return _ch.apply(this,arguments);
    };
    const _cv = window.convHtml;
    window.convHtml = function(){
      let h=_cv.apply(this,arguments); const k=S.cur; if(!k||k[0]!=='a') return h;
      const x=kaFind(k)||{};
      return h.replace(/(<b class="block truncate" style="font-size:15px">[^<]*<\/b><span class="text-muted" style="font-size:12px">)/, `$1Auftraggeber · ${esc(x.job||'')}`)
              .replace(/placeholder="Nachricht schreiben …"/,'placeholder="Antwort an den Auftraggeber …"');
    };
    const _mh = window.msgsHtml;
    window.msgsHtml = function(){
      const h=_mh.apply(this,arguments); if(!S.cur||S.cur[0]!=='a') return h;
      return h.replace(/<span class="cm-act">(?:(?!<\/span>)[\s\S])*<\/span>/g,'');
    };
    const _lc = window.convLoad;
    window.convLoad = async function(){
      const k=S.cur; if(!k||k[0]!=='a') return _lc.apply(this,arguments);
      try{ const r=await rpc('kandidat_nachrichten_laden',{p_bewerbung:+k.slice(1)}); if(S.cur===k){ const first=S.cmsg===null; S.cmsg=Array.isArray(r)?r:[]; drawMsgs(first); } }catch(e){}
    };
    const _cs = window.cSend;
    window.cSend = async function(){
      if(!S.cur||S.cur[0]!=='a') return _cs.apply(this,arguments);
      const i=document.getElementById('cminput'), v=(i&&i.value||'').trim(); if(!v) return; i.value=''; S.cdraft=''; S.cerr='';
      try{ const j=await rpc('kandidat_nachricht_senden',{p_bewerbung:+S.cur.slice(1),p_text:v});
        if(!j||!j.ok){ S.cerr=j&&j.grund==='tempo'?'Kurze Pause: zu viele Nachrichten in der letzten Stunde.':j&&j.grund==='zu'?'Dieses Gespräch ist nicht mehr offen.':'Senden hat nicht geklappt.'; if(i) i.value=v; drawMsgs(); return; }
      }catch(e){ S.cerr='Senden hat nicht geklappt.'; if(i) i.value=v; drawMsgs(); return; }
      S._keepFocus=true; await convLoad(); chatsLoad();
    };
    let kaT=0; const kaKick=()=>{ if(!S.member||Date.now()-kaT<3000) return; kaT=Date.now(); kaLoad().then(()=>{ if(route()==='messages') try{ drawMsgs(); }catch(e){} }); };
    window.addEventListener('hashchange',()=>{ if(route()==='messages') kaKick(); });
    { let n=0; const t=setInterval(()=>{ n++; if(S.member){ clearInterval(t); kaKick(); } else if(n>40) clearInterval(t); },500); }
  })();

  /* ---------- r25: Partner statt Marktplatz – Partnerübersicht + Wochenkalender der Live-Calls ---------- */
  (function(){
    if(typeof PAGES!=='object' || typeof NAV==='undefined') return;
    const st=document.createElement('style'); st.textContent=`
    .pk-week{margin-top:26px}
    .pk-wh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:10px}
    .pk-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
    .pk-day{border:1px solid rgb(var(--line));border-radius:14px;padding:8px;min-height:140px;background:rgb(var(--panel));min-width:0}
    .pk-day.today{border-color:#087A4B;box-shadow:inset 0 0 0 1px #087A4B}
    .pk-dh{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:12px;font-weight:600;margin-bottom:2px}
    .pk-dh small{font-weight:500;color:rgb(var(--muted))}
    .pk-today{background:#087A4B;color:#fff;border-radius:99px;font-size:10px;font-weight:700;padding:1px 7px}
    .pk-ev{display:block;width:100%;text-align:left;border-radius:10px;padding:7px 8px;margin-top:6px;border:1px solid transparent;font-size:11.5px;line-height:1.3;color:inherit}
    .pk-ev.vortrag{background:rgba(217,180,90,.13);border-color:rgba(217,180,90,.38)}
    .pk-ev.motivation{background:rgba(8,122,75,.09);border-color:rgba(8,122,75,.28)}
    .pk-ev.gast{background:rgba(64,98,168,.09);border-color:rgba(64,98,168,.30)}
    .pk-ev.past{opacity:.45}
    .pk-ev.live{box-shadow:0 0 0 2px #087A4B}
    .pk-t{display:flex;align-items:center;gap:5px;font-weight:600;color:rgb(var(--muted));white-space:nowrap}
    .pk-live{background:#087A4B;color:#fff;font-size:9.5px;font-weight:700;border-radius:99px;padding:1px 6px;animation:pkPulse 1.6s ease-in-out infinite}
    @keyframes pkPulse{50%{opacity:.55}}
    .pk-ti{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-weight:600;font-size:12.5px;margin:3px 0 4px}
    .pk-sp{display:flex;align-items:center;gap:5px;font-size:11px;color:rgb(var(--muted));min-width:0}
    .pk-sp span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .pk-av{width:18px;height:18px;border-radius:50%;overflow:hidden;flex:none;display:inline-flex}
    .pk-av>*{width:100%!important;height:100%!important;font-size:8px!important}
    .pk-tag{display:inline-flex;align-items:center;gap:3px;margin-top:5px;font-size:10px;font-weight:700;letter-spacing:.02em}
    .pk-tag.v{color:#8a6a12} .pk-tag.m{color:#087A4B} .pk-tag.g{color:#3D5E9E}
    html:not(.light) .pk-tag.v{color:#D9B45A} html:not(.light) .pk-tag.m{color:#3FCF8E} html:not(.light) .pk-tag.g{color:#9DB4E3}
    .pk-gast{display:flex;align-items:center;gap:14px;margin-top:22px;padding:16px;border-radius:16px;border:1px dashed rgb(var(--line));background:rgb(var(--panel))}
    .pk-gic{width:44px;height:44px;border-radius:12px;flex:none;display:grid;place-items:center;background:rgba(217,180,90,.18);color:#B8892E}
    .pk-gic .ci{width:22px;height:22px}
    .pk-f{display:block;font-size:12.5px;font-weight:600;margin-bottom:5px}
    .pk-f small{font-weight:400;color:rgb(var(--muted))}
    @media (max-width:767px){ .pk-gast{flex-wrap:wrap} .pk-gast .btn-gold{width:100%;text-align:center} }
    .pk-gast-ok{border:1px solid rgba(8,122,75,.45);background:rgba(8,122,75,.07)} .pk-gast-ok .pk-gic{background:#087A4B;color:#fff}
    .pk-tag .ci{width:11px;height:11px}
    .pk-none{font-size:11.5px;color:rgb(var(--muted));margin-top:8px}
    .pk-legend{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:12px;color:rgb(var(--muted));margin-top:14px}
    .pk-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
    @media (max-width:767px){
      .pk-prow{flex-wrap:wrap;justify-content:center;row-gap:18px}
      .pk-grid{grid-template-columns:1fr;gap:8px}
      .pk-day{display:grid;grid-template-columns:46px minmax(0,1fr);gap:10px;min-height:0;padding:10px}
      .pk-day.empty:not(.today){display:none}
      .pk-dh{flex-direction:column;align-items:center;justify-content:flex-start;margin:0;padding-top:2px;font-size:11px;color:rgb(var(--muted))}
      .pk-dh b{font-size:20px;line-height:1.1;color:rgb(var(--fg))}
      .pk-dh small{display:none}
      .pk-dh>span:first-child{display:flex;flex-direction:column;align-items:center;gap:1px;font-weight:600}
      .pk-day.today .pk-dh b{color:#087A4B} html:not(.light) .pk-day.today .pk-dh b{color:#3FCF8E}
      .pk-ev{margin-top:0;margin-bottom:6px;font-size:12px} .pk-ev:last-child{margin-bottom:0}
      .pk-ti{font-size:13.5px;-webkit-line-clamp:2}
      .pk-none{margin-top:6px}
    }
    @media (min-width:768px){ .pk-dh b{font-weight:600} .pk-dh .pk-dnum{display:none} }`;
    document.head.appendChild(st);

    try{ IC.partner='<circle cx="9" cy="8" r="3.2"/><path d="M3.2 19.5c.8-3.4 3.1-5.2 5.8-5.2s5 1.8 5.8 5.2"/><circle cx="16.8" cy="9" r="2.6"/><path d="M15.6 14.5c2.5-.3 4.5 1.4 5.2 4.6"/>'; }catch(e){}
    const ni=NAV.findIndex(x=>x[0]==='markt'); if(ni>=0) NAV[ni]=['partner','partner','Partner & Live'];
    try{ const ri=REVIEWS.findIndex(g=>g.t==='Marktplatz'); if(ri>=0) REVIEWS.splice(ri,1); }catch(e){}

    // Alte Links (#markt) führen jetzt zur Partner-Seite
    const toP=()=>{ if(/^#markt(\b|$)/.test(location.hash)) location.replace('#partner'); };
    window.addEventListener('hashchange',toP); toP();
    PAGES.markt=()=>{ setTimeout(toP,0); return '<div class="px-4 py-16 text-center text-sm text-muted">Lädt …</div>'; };
    // Reiter über Jobs und Forum
    const tab=h=>typeof h==='string'?h.replace('<a href="#markt" class="btn-ghost">Marktplatz</a>','<a href="#partner" class="btn-ghost">Partner &amp; Live</a>'):h;
    ['jobs','forum'].forEach(k=>{ const f=PAGES[k]; if(typeof f==='function') PAGES[k]=function(){ return tab(f.apply(this,arguments)); }; });
    // Unten im Handy-Menü: Partner gehört wie Forum zum Bereich „Jobs“
    if(typeof window.shell==='function'){ const _sh=window.shell; window.shell=function(){ let h=_sh.apply(this,arguments); if(route()==='partner') h=h.replace(/(<a href="#jobs" class="p-2 [^"]*"><span class=")(")/,'$1icon-on$2'); return h; }; }

    S.pk={d:null,at:0,busy:0};
    const WD=['Mo','Di','Mi','Do','Fr','Sa','So'];
    const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const berlin=()=>{ const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); return new Date(p+'T12:00:00'); };
    const wk=off=>{ const d=berlin(); d.setDate(d.getDate()-((d.getDay()+6)%7)+7*off); return d; };
    const hm=t=>new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'});
    const dm=d=>d.toLocaleDateString('de-DE',{day:'numeric',month:'long'});
    async function pkLoad(){ if(S.pk.busy) return; S.pk.busy=1; const a=wk(0), e=wk(1); e.setDate(e.getDate()+6);
      try{ const r=await rpc('live_kalender',{p_von:ymd(a),p_bis:ymd(e)}); S.pk.d=Array.isArray(r)?r:[]; }catch(x){ if(!S.pk.d) S.pk.d=[]; }
      S.pk.at=Date.now(); S.pk.busy=0; const el=document.getElementById('pkcal'); if(el&&route()==='partner') el.innerHTML=pkCal(); }
    function pkEv(x,i){
      const now=Date.now(), s=new Date(x.start).getTime(), e=new Date(x.ende).getTime(), live=s<=now&&now<e, past=e<=now, v=x.typ==='vortrag', g=x.typ==='gast', who=x.sprecher||x.partner||'';
      return `<button class="pk-ev ${x.typ} ${past?'past':''} ${live?'live':''}" onclick="APLUS_pkEv(${i})">
        <span class="pk-t">${hm(x.start)} – ${hm(x.ende)}${live?'<span class="pk-live">LIVE</span>':''}</span>
        <span class="pk-ti">${esc(x.titel)}</span>
        ${who?`<span class="pk-sp"><span class="pk-av">${avatar(who)}</span><span>${esc(who)}</span></span>`:''}
        <span class="pk-tag ${v?'v':g?'g':'m'}">${v?'Vortrag · Plus':g?'Gastbeitrag · Plus':'Motivations-Call · Plus'}${x.zugang?'':' <svg class="ci"><use href="#i-sperren"/></svg>'}</span></button>`;
    }
    function pkWeek(off){
      const a=wk(off), today=ymd(berlin()), L=S.pk.d||[];
      const days=[...Array(7)].map((_,k)=>{ const d=new Date(a); d.setDate(a.getDate()+k); return d; });
      const e=days[6], any=days.some(d=>L.some(x=>x.termin===ymd(d)));
      return `<section class="pk-week"><div class="pk-wh"><p class="font-semibold">${off?'Nächste Woche':'Diese Woche'}</p><span class="text-xs text-muted">${a.getDate()}.${a.getMonth()!==e.getMonth()?' '+a.toLocaleDateString('de-DE',{month:'long'}):''} – ${dm(e)}</span></div>
        <div class="pk-grid">${days.map((d,k)=>{ const id=ymd(d), ev=L.map((x,i)=>[x,i]).filter(([x])=>x.termin===id), t=id===today;
          return `<div class="pk-day ${t?'today':''} ${ev.length?'':'empty'}"><div class="pk-dh"><span>${WD[k]} <b class="pk-dnum">${d.getDate()}</b><small>${d.getDate()}.${d.getMonth()+1}.</small></span>${t?'<span class="pk-today">Heute</span>':''}</div>
            <div class="min-w-0">${ev.length?ev.map(([x,i])=>pkEv(x,i)).join(''):`<p class="pk-none">${t?'Heute keine Calls':'–'}</p>`}</div></div>`; }).join('')}</div>
        ${any?'':`<p class="text-sm text-muted mt-2">${off?'Nächste Woche':'Diese Woche'} sind noch keine Calls geplant.</p>`}</section>`;
    }
    function pkCal(){
      if(S.pk.d===null){ pkLoad(); return '<p class="text-sm text-muted mt-8">Live-Calls laden …</p>'; }
      if(Date.now()-S.pk.at>60000) setTimeout(pkLoad,0);
      return `<div class="mt-8"><h2 class="font-serif text-2xl">Live-Calls</h2><p class="text-muted text-sm">15 Minuten vor Beginn erscheint oben in der App der Live-Hinweis – ein Tipp, und du bist dabei.</p>
        <div class="card p-4 mt-4" style="max-width:640px"><p class="font-semibold">Motivations-Call mit Paul</p>${(()=>{ const n=(S.pk.d||[]).filter(x=>x.typ==='motivation'&&new Date(x.ende)>new Date()).sort((a,b)=>new Date(a.start)-new Date(b.start))[0];   // r82: Zeiten aus dem Live-Kalender
          return `<p class="text-sm mt-1">Montag bis Freitag${n?` von ${hm(n.start)} bis ${hm(n.ende)} Uhr`:''}, außer an deutschen Feiertagen.</p>${n?`<p class="text-sm text-muted mt-1">Nächster Call: ${new Date(n.start).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Berlin'})}</p>`:''}`; })()}</div></div>
        ${pkWeek(0)}${pkWeek(1)}
        <div class="pk-legend"><span><i style="background:rgba(217,180,90,.55)"></i>Vortrag mit Partner · ab Plus, Fragen mit Premium</span><span><i style="background:rgba(8,122,75,.45)"></i>Motivations-Call · ab Plus</span><span><i style="background:rgba(64,98,168,.45)"></i>Gastbeitrag · ab Plus</span></div>
        ${pkGastCard()}`;
    }
    S.gast=S.gast||{m:undefined};
    async function gastLoad(){ if(!S.member) return; try{ const r=await rpc('gast_meine'); S.gast.m=r||{}; if(r&&r.angenommen&&r.angenommen.termin) pkLoad(); }catch(e){ S.gast.m={}; } const el=document.getElementById('pkgast'); if(el) el.outerHTML=pkGastCard(); }
    function pkGastCard(){
      if(S.member && S.gast.m===undefined){ S.gast.m=null; gastLoad(); }
      const o=S.gast.m&&S.gast.m.offen, an=S.gast.m&&S.gast.m.angenommen;
      const wann=t=>{ const d=new Date(t); return d.toLocaleDateString('de-DE',{weekday:'long',day:'2-digit',month:'2-digit'})+' um '+d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr'; };
      const txt=o?`<p class="font-semibold">Deine Bewerbung ist eingereicht</p><p class="text-sm text-muted">„${esc(o.thema)}“ – wir schauen sie uns an und melden uns bei dir.</p>`
        :an&&an.termin?`<p class="font-semibold">Dein Gastbeitrag steht!</p><p class="text-sm text-muted">„${esc(an.thema)}“ · <b style="color:rgb(var(--fg))">${wann(an.termin)}</b>. Du findest ihn oben im Kalender.</p>`
        :an?`<p class="font-semibold">Deine Bewerbung ist angenommen!</p><p class="text-sm text-muted">„${esc(an.thema)}“ – wir rufen dich an, um den Termin abzustimmen.</p>`
        :`<p class="font-semibold">Du willst selbst einen Live-Call halten?</p><p class="text-sm text-muted">Bewirb dich für einen Gastbeitrag und teil dein Wissen mit der Community.</p>`;
      return `<div class="pk-gast${an&&!o?' pk-gast-ok':''}" id="pkgast"><span class="pk-gic"><svg class="ci"><use href="#i-${an&&!o?'erledigt':'mikrofon'}"/></svg></span>
        <div class="flex-1 min-w-0">${txt}</div>
        ${o||an?'':`<button class="btn-gold text-sm whitespace-nowrap" onclick="APLUS_gastForm()">Gastbeitrag vorschlagen</button>`}</div>`;
    }
    window.APLUS_gastForm=function(){
      if(!S.user||!S.member) return go('login');
      const f=(id,lab,sub,tag,ph,max,h)=>`<label class="block"><span class="pk-f">${lab}${sub?` <small>${sub}</small>`:''}</span>${tag==='ta'?`<textarea id="${id}" class="input text-sm" style="height:${h}px" maxlength="${max}" placeholder="${ph}"></textarea>`:`<input id="${id}" class="input text-sm" maxlength="${max}" placeholder="${ph}">`}</label>`;
      sheet(`<div class="text-center"><p class="font-serif text-2xl leading-tight">Gastbeitrag vorschlagen</p><p class="text-sm text-muted mt-1">Halte selbst einen Live-Call für die Salesplace-Community.</p></div>
        ${f('gb-thema','Thema','','in','z. B. Einwände am Telefon knacken',120)}
        ${f('gb-text','Worum geht’s?','2–3 Sätze','ta','Was lernen die Zuschauer bei dir?',800,92)}
        ${f('gb-erf','Deine Erfahrung im Vertrieb','','ta','z. B. 4 Jahre Closer im Solar-Vertrieb, 300 Abschlüsse',400,64)}
        ${f('gb-tel','Telefonnummer','für die Terminabsprache','in','z. B. +49 171 2345678',30)}
        ${f('gb-wunsch','Wann passt es dir?','optional','in','z. B. dienstags ab 18 Uhr',200)}
        <p id="gb-err" class="text-sm" style="color:#C0392B;display:none"></p>
        <button class="btn-gold w-full" style="padding:12px" onclick="APLUS_gastSend(this)">Bewerbung senden</button>
        <button class="text-sm text-muted w-full" onclick="closeSheet()">Abbrechen</button>`);
      { const t=document.getElementById('gb-tel'); if(t){ t.type='tel'; t.inputMode='tel'; t.autocomplete='tel'; } }
      setTimeout(()=>{ const e=document.getElementById('gb-thema'); if(e) e.focus(); },50);
    };
    window.APLUS_gastSend=async function(b){
      const v=id=>(document.getElementById(id)||{}).value||'', err=t=>{ const e=document.getElementById('gb-err'); if(e){ e.textContent=t; e.style.display=''; } };
      const th=v('gb-thema').trim(), tx=v('gb-text').trim(), er=v('gb-erf').trim();
      if(th.length<3) return err('Bitte gib ein Thema an.'); if(tx.length<10) return err('Beschreib kurz, worum es geht.'); if(er.length<3) return err('Erzähl kurz von deiner Erfahrung.');
      const tel=v('gb-tel').trim(); if(!/^\+?[0-9 ()\/.-]+$/.test(tel)||tel.replace(/\D/g,'').length<7||tel.replace(/\D/g,'').length>15) return err('Bitte gib deine Telefonnummer an, damit wir den Termin mit dir abstimmen können.');
      b.disabled=true; b.textContent='Wird gesendet …';
      try{ const j=await rpc('gast_bewerben',{p_thema:th,p_text:tx,p_erfahrung:er,p_telefon:tel,p_wunsch:v('gb-wunsch').trim()});
        if(!j||!j.ok){ b.disabled=false; b.textContent='Bewerbung senden'; return err(j&&j.grund==='offen'?'Du hast schon eine offene Bewerbung. Wir melden uns bald.':j&&j.grund==='tempo'?'Du hast in den letzten 30 Tagen schon 3 Bewerbungen geschickt.':j&&j.grund==='telefon'?'Bitte prüf deine Telefonnummer.':'Senden hat nicht geklappt. Versuch es gleich nochmal.'); }
        S.gast.m={offen:{thema:th,at:new Date().toISOString()}};
        sheet(`<div class="text-center space-y-3"><div style="width:60px;height:60px;border-radius:50%;margin:0 auto;display:grid;place-items:center;background:#087A4B;color:#fff"><svg class="ci" style="width:28px;height:28px"><use href="#i-erledigt"/></svg></div>
          <p class="font-serif text-2xl leading-tight">Danke für deine Bewerbung!</p><p class="text-sm text-muted">Wir schauen uns dein Thema an und melden uns per Mitteilung bei dir.</p></div>
          <button class="btn-gold w-full" style="padding:12px" onclick="closeSheet()">Alles klar</button>`);
        const el=document.getElementById('pkgast'); if(el) el.outerHTML=pkGastCard();
      }catch(e){ b.disabled=false; b.textContent='Bewerbung senden'; err('Senden hat nicht geklappt. Versuch es gleich nochmal.'); }
    };
    window.APLUS_pkEv=function(i){
      const x=(S.pk.d||[])[i]; if(!x) return;
      if(!S.user) return go('login');
      const now=Date.now(), live=new Date(x.start)<=now&&now<new Date(x.ende);
      if(!x.zugang){ if(typeof APLUS_lvLock==='function') return APLUS_lvLock({typ:x.typ,titel:x.titel,sprecher:x.sprecher||x.partner}); return; }
      if(live && typeof APLUS_lvOpen==='function'){ APLUS_lvOpen(x.id,x.termin); return; }
      const d=new Date(x.start), past=new Date(x.ende)<=now;
      toastMsg(past?'Dieser Call ist schon vorbei.':`Startet ${d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'numeric',timeZone:'Europe/Berlin'})} um ${hm(x.start)} Uhr. 15 Minuten vorher erscheint oben der Live-Hinweis.`);
    };
    PAGES.partner=function(){
      if(S.member&&S.chs) setTimeout(()=>chEv('markt'),300);
      return `<div class="px-4 py-6 max-w-6xl mx-auto">
        <div class="flex gap-2 mb-5 hubtabs"><a href="#jobs" class="btn-ghost">Jobs</a><a href="#forum" class="btn-ghost">Forum</a><span class="btn-gold">Partner &amp; Live</span></div>
        <div class="mb-4"><h1 class="font-serif text-3xl">Partner</h1><p class="text-muted text-sm">Erfahrene Vertriebsprofis an deiner Seite – lern von ihnen live in den Calls.</p></div>
        ${partnersRow().replace('flex gap-4 overflow-x-auto noscroll pb-1','pk-prow flex gap-4 pb-1')}
        <div id="pkcal">${pkCal()}</div></div>`;
    };
    // Partnerliste kommt etwas später aus der Datenbank: dann einmal neu zeichnen
    { let n=0, was=!!S._ptOk; const t=setInterval(()=>{ n++; if(!was&&S._ptOk&&route()==='partner') render(); was=!!S._ptOk; if(was||n>30) clearInterval(t); },400); }
    setInterval(()=>{ if(route()==='partner'&&!document.hidden){ const el=document.getElementById('pkcal'); if(el&&!S.pk.busy){ if(Date.now()-S.pk.at>60000) pkLoad(); else el.innerHTML=pkCal(); } } },30000);
  })();

  /* ---------- r26: Partner-Angebote ohne 3er-Grenze (bis 20), lange Listen klappen auf ---------- */
  (function(){
    S.ptAll=S.ptAll||{};
    const c=(x,m)=>String(x??'').replace(/[<>"'`]/g,'').trim().slice(0,m);
    fetch('https://bzcnqggwyfocpbkwqhsy.supabase.co/rest/v1/rpc/partner_liste',{method:'POST',headers:{apikey:'sb_publishable_97FHvL7dI_g9ueRVwfhE6A_qv07CJ6D','Content-Type':'application/json'},body:'{}'})
      .then(r=>r.ok?r.json():null).then(l=>{ if(!Array.isArray(l)) return;
        l.forEach(p=>{ const n=c(p&&p.n,40); if(!n) return; S.ptAll[n]=(Array.isArray(p.offers)?p.offers:[]).slice(0,20).map(x=>({t:c(x&&x.t,70),pr:c(x&&x.pr,12)})).filter(x=>x.t); });
      }).catch(()=>{});
    const SHOW=5;
    window.APLUS_ptOpen=n=>{ try{ personModal(n); }catch(e){} };
    window.APLUS_ofAll=b=>{ const box=b.previousElementSibling; if(box) box.querySelectorAll('[data-ofx]').forEach(e=>e.style.display=''); b.remove(); };
    if(typeof partnerModal==='function'){
      const _pm=partnerModal;
      partnerModal=function(p,offers,r,rt){
        try{ const full=p&&p.real&&S.ptAll[p.n]; if(full&&full.length>=(offers||[]).length) offers=full.map(o=>({t:o.t,pr:o.pr,cat:p.s,n:0,st:0})); }catch(e){}
        const res=_pm.call(this,p,offers,r,rt);
        try{
          const lab=[...document.querySelectorAll('#modal p')].find(e=>e.textContent.trim()==='Leistungen'), box=lab&&lab.nextElementSibling;
          if(box){ const rows=[...box.children]; rows.forEach(e=>{ const t=e.querySelector('.truncate'); if(t){ t.classList.remove('truncate'); t.style.overflowWrap='anywhere'; } });
            if(rows.length>SHOW+1){ rows.slice(SHOW).forEach(e=>{ e.dataset.ofx=1; e.style.display='none'; });
              box.insertAdjacentHTML('afterend',`<button class="text-sm font-semibold mt-2" style="color:#087A4B" onclick="APLUS_ofAll(this)">Alle ${rows.length} Leistungen anzeigen</button>`); } }
        }catch(e){}
        return res;
      };
    }
  })();

  /* ---------- r26: Follower- und Gefolgt-Listen (Tipp auf die Zahlen im Profil) ---------- */
  (function(){
    const FL={mid:0,art:'follower',q:'',off:0,list:[],n:{},mehr:false,busy:false,name:''};
    if(typeof memberModal==='function'){ const _mm=memberModal; memberModal=function(mid){ S.flModal=+mid||0; return _mm.apply(this,arguments); }; }
    const ctxMid=el=>{ if(el.closest('#modal')) return S.flModal||0; const r=route(); if(r==='mitglied') return +S.mpid||0; if(r==='profile') return S.member?S.member.id:0; return 0; };
    const ctxName=mid=>{ try{ if(S.member&&mid===S.member.id) return S.member.name||''; if(S.mp&&S.mp.p&&+S.mpid===mid) return S.mp.p.name||''; }catch(e){} return ''; };
    function mark(){
      document.querySelectorAll('#app span, #modal span').forEach(sp=>{
        if(sp.dataset.fl) return; const t=sp.textContent.replace(/\s+/g,' ').trim(), m=t.match(/^[\d.]+ (Follower|gefolgt)$/); if(!m) return;
        const mid=ctxMid(sp); if(!mid) return;
        sp.dataset.fl=m[1]==='Follower'?'follower':'gefolgt'; sp.dataset.mid=mid; sp.setAttribute('role','button'); sp.tabIndex=0; sp.classList.add('fl-cnt');
      });
    }
    let q=0; new MutationObserver(()=>{ if(q) return; q=requestAnimationFrame(()=>{ q=0; try{ mark(); }catch(e){} }); }).observe(document.body,{childList:true,subtree:true});
    const st=document.createElement('style'); st.textContent='.fl-cnt{cursor:pointer;border-radius:8px}.fl-cnt:hover{text-decoration:underline;text-underline-offset:3px}.fl-cnt:focus-visible{outline:2px solid #087A4B;outline-offset:2px}'; document.head.appendChild(st);
    const open=(mid,art)=>{ if(!S.member){ go('login'); return; } Object.assign(FL,{mid,art,q:'',off:0,list:[],mehr:false,name:ctxName(mid),n:{}}); try{ document.querySelectorAll(`[data-fl][data-mid="${mid}"]`).forEach(e=>{ const z=parseInt(e.textContent.replace(/\D/g,''),10); if(!isNaN(z)) FL.n[e.dataset.fl]=z; }); }catch(e){} draw(true); load(); };
    document.addEventListener('click',e=>{ const sp=e.target.closest&&e.target.closest('[data-fl]'); if(!sp) return; e.preventDefault(); e.stopPropagation(); open(+sp.dataset.mid,sp.dataset.fl); },true);
    document.addEventListener('keydown',e=>{ if(e.key!=='Enter') return; const sp=e.target.closest&&e.target.closest('[data-fl]'); if(sp) open(+sp.dataset.mid,sp.dataset.fl); });
    async function load(more){
      if(FL.busy) return; FL.busy=true; const key=FL.mid+FL.art+FL.q;
      let r=null; try{ r=await rpc('folgen_liste',{p_member:FL.mid,p_art:FL.art,p_q:FL.q||null,p_offset:more?FL.off:0}); }catch(e){}
      FL.busy=false; if(key!==FL.mid+FL.art+FL.q) return load(more);
      if(!r||!r.ok){ FL.err=true; FL.list=more?FL.list:[]; draw(); return; }
      FL.err=false; FL.list=more?FL.list.concat(r.liste||[]):(r.liste||[]); FL.off=(more?FL.off:0)+30; FL.mehr=!!r.mehr; if(!FL.q) FL.n[FL.art]=r.anzahl; draw();
    }
    const row=m=>`<div class="flex items-center gap-3 py-2">
      <button class="flex items-center gap-3 min-w-0 flex-1 text-left" onclick="closeSheet();openProfile(${+m.id})">
        <span class="w-11 h-11 rounded-full overflow-hidden shrink-0">${m.avatar_url?`<img src="${esc(m.avatar_url)}" alt="" class="w-full h-full object-cover">`:initAv(m.name||'?')}</span>
        <span class="min-w-0"><span class="block text-sm truncate">${nameRank(esc(m.name||''),RANKS[(m.rang||1)-1],null,m.id)}</span><span class="block text-xs text-muted truncate">${esc([m.rolle,m.stadt].filter(Boolean).join(' · '))}</span></span></button>
      ${m.ich?'<span class="text-xs text-muted pr-1">Du</span>':`<button class="${m.folge?'btn-ghost':'btn-gold'} text-sm shrink-0" style="padding:6px 14px;min-width:92px" onclick="APLUS_flTog(${+m.id},this)">${m.folge?'Gefolgt':'Folgen'}</button>`}</div>`;
    function draw(first){
      const tab=(a,l)=>`<button class="${FL.art===a?'btn-gold':'btn-ghost'} flex-1 text-sm" onclick="APLUS_flArt('${a}')">${l}${FL.n[a]!=null?' · '+FL.n[a]:''}</button>`;
      const body=FL.busy&&!FL.list.length?'<p class="text-sm text-muted py-6 text-center">Lädt …</p>'
        :FL.err?'<p class="text-sm text-muted py-6 text-center">Die Liste konnte gerade nicht geladen werden.</p>'
        :!FL.list.length?`<p class="text-sm text-muted py-6 text-center">${FL.q?'Niemand mit diesem Namen.':FL.art==='follower'?'Noch keine Follower.':'Folgt noch niemandem.'}</p>`
        :FL.list.map(row).join('')+(FL.mehr?`<button class="btn-ghost w-full text-sm mt-2" onclick="APLUS_flMore()">Mehr laden</button>`:'');
      const html=`<div class="flex items-center justify-between"><p class="font-semibold">${esc(FL.name?String(FL.name).split(' ')[0]:'Profil')}</p><button onclick="closeSheet()" class="text-muted text-xl" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
        <div class="flex gap-2">${tab('follower','Follower')}${tab('gefolgt','Gefolgt')}</div>
        ${(FL.n[FL.art]||0)>12||FL.q?`<input id="flQ" class="input text-sm" type="search" placeholder="Name suchen …" value="${esc(FL.q)}" oninput="APLUS_flQ(this.value)">`:''}
        <div id="flBody">${body}</div>`;
      const box=document.querySelector('#psheet > div');
      if(first||!box){ sheet(html); return; }
      const f=document.activeElement&&document.activeElement.id==='flQ', pos=f?document.activeElement.selectionStart:0;
      box.innerHTML=html; if(f){ const i=document.getElementById('flQ'); if(i){ i.focus(); try{ i.setSelectionRange(pos,pos); }catch(e){} } }
    }
    let qt=0;
    window.APLUS_flArt=a=>{ if(FL.art===a) return; Object.assign(FL,{art:a,q:'',off:0,list:[],mehr:false}); draw(); load(); };
    window.APLUS_flQ=v=>{ FL.q=String(v||'').slice(0,40); clearTimeout(qt); qt=setTimeout(()=>{ FL.off=0; load(); },250); };
    window.APLUS_flMore=()=>load(true);
    window.APLUS_flTog=async(id,b)=>{ b.disabled=true; let r=null; try{ r=await rpc('folgen_umschalten',{p_member:id}); }catch(e){} b.disabled=false;
      if(!r||!r.ok){ toastMsg&&toastMsg('Hat nicht geklappt. Versuch es gleich nochmal.'); return; }
      const m=FL.list.find(x=>+x.id===+id); if(m) m.folge=!!r.folge;
      if(S.member&&ME){ ME.following=Math.max(0,(+ME.following||0)+(r.folge?1:-1)); if(FL.mid===S.member.id) FL.n.gefolgt=Math.max(0,(+FL.n.gefolgt||0)+(r.folge?1:-1)); }
      S.flDirty=1; draw(); };
    const _cs=closeSheet; closeSheet=function(){ const r=_cs.apply(this,arguments); if(S.flDirty){ S.flDirty=0; if(route()==='mitglied'){ S.mp=null; } try{ render(); }catch(e){} } return r; };
  })();

  /* ---------- r26: Fremde Profile ohne Punkte- und Streak-Karte (Streak steht schon am Profilbild) ---------- */
  try{ if(typeof mpStats==='function') mpStats=function(){ return ''; }; }catch(e){}

  /* ---------- r27/r36: Premium-Test (7 Tage), ab Tag 8 Basic, Angebot 3 Tage nach Testende (24 h, Runde 61), angesparte Punkte bei Basic (Runde 63) ---------- */
  (function(){
    const eur=v=>(+v).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
    /* Runde 61: Preise kommen vom Server (Stufe nach aktiven Nutzern, eigener garantierter Preis). Ohne Verbindung: Stufe 1 */
    const PR=()=>(S.member&&S.member.preise)||S.abPr||{plus:7.99,plus_jahr:86.29,premium:9.99,premium_jahr:107.89,stufe:1};
    const prLoad=async()=>{ if((S.member&&S.member.preise)||S.abPr||S.abPrBusy) return; S.abPrBusy=1; try{ const r=await rpc('preise_aktuell',{}); if(r&&r.plus) S.abPr=r; }catch(e){} S.abPrBusy=0; if(S.abPr&&document.getElementById('abMd')) APLUS_abOffer(S.abWas); };
    const NAME={plus:'Plus',premium:'Premium'}, platz=n=>(+n).toLocaleString('de-DE')+(+n===1?' Platz':' Plätze');
    const NATIVE_IOS=()=>!!window.CH_NATIVE_IOS;
    /* Runde 62: Day One – 3 Monate Premium, dann Plus bis zum Ende des Gratis-Jahres. Gekauft wird erst, was nicht mehr gratis ist */
    const dayOne=()=>{ const m=S.member, x=m&&m.abo==='dayone'&&m.preise&&m.preise.day_one; if(!x) return null; const p=Date.parse(x.premium_bis), b=Date.parse(x.bis), t=v=>new Date(v).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
      return {gratis:Date.now()<p, ende:b-Date.now()<=30*864e5, pBis:t(p), bis:t(b)}; };
    window.APLUS_dayOne=dayOne;
    const AB=()=>{ const m=S.member; if(!m||m.partner) return {phase:'aus'}; const now=Date.now(), tb=m.test_bis?Date.parse(m.test_bis):0, ab=m.angebot_bis?Date.parse(m.angebot_bis):0, aa=m.angebot_ab?Date.parse(m.angebot_ab):0, tg=m.abo_tag_bis?Date.parse(m.abo_tag_bis):0;
      if(tg>now) return {phase:'tag',bis:tg};
      if((m.abo_test!==false)&&tb>now){ const rest=Math.ceil((tb-now)/864e5); return {phase:'test',rest,tag:Math.max(1,Math.min(7,8-rest))}; }
      if(m.abo==='basic'&&ab>now&&(!aa||aa<=now)){ if(m.angebot_art==='gratis') return {phase:'angebot',bis:ab}; if(m.angebot_art==='hinweis'&&m.preise&&m.preise.hinweis) return {phase:'basic',hinweis:1,bis:ab}; }
      if(m.abo==='basic') return {phase:'basic'}; return {phase:'abo'}; };
    window.APLUS_AB=AB;
    const cd=bis=>{ const t=Math.max(0,Math.floor((bis-Date.now())/1000)), h=Math.floor(t/3600), mi=Math.floor(t%3600/60), se=t%60; return [h,mi,se].map(x=>String(x).padStart(2,'0')).join(':'); };
    setInterval(()=>document.querySelectorAll('[data-abcd]').forEach(e=>{ const v=cd(+e.dataset.abcd), f=e.firstChild; if(f&&f.nodeType===3&&!f.nextSibling){ if(f.nodeValue!==v) f.nodeValue=v; } else if(e.textContent!==v) e.textContent=v; }),1000);
    const st=document.createElement('style'); st.textContent=`
      .ab-bar{display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 14px;font-size:13px;border-bottom:1px solid rgb(var(--line));text-align:center;flex-wrap:wrap}
      .ab-test{background:linear-gradient(90deg,rgba(8,122,75,.10),rgba(217,180,90,.16))}
      .ab-test b{color:#087A4B} .ab-dots{display:inline-flex;gap:3px;vertical-align:middle} .ab-dots i{width:7px;height:7px;border-radius:50%;background:rgb(var(--line))} .ab-dots i.on{background:#087A4B}
      .ab-off{position:absolute;inset:0;z-index:20;width:100%;display:flex;align-items:center;justify-content:center;gap:14px;padding:0 14px;background:#B3261E;color:#fff;font-size:13px;line-height:1.3;text-align:left} .ab-off .ab-cd{color:#fff} .ab-off i{font-style:normal;flex-shrink:0;background:#fff;color:#8E1C16;border-radius:999px;padding:4px 13px;font-weight:700;font-size:12px}
      @media (max-width:767px){ .ab-off{justify-content:space-between} .ab-off .ab-l2{display:block} }
      .ab-sheet{width:100%;max-width:460px} .ab-cd{font-variant-numeric:tabular-nums;font-weight:800}
      .ab-plan{border:1px solid rgb(var(--line));border-radius:16px;padding:14px;text-align:left;position:relative}
      .ab-plan.top{border:2px solid #D9B45A;background:rgba(217,180,90,.07)}
      .ab-tag{position:absolute;top:-10px;right:12px;background:#D9B45A;color:#111;font-size:11px;font-weight:800;border-radius:999px;padding:2px 9px}
      .ab-zahl{display:flex;gap:4px;padding:4px;border-radius:999px;background:rgb(var(--line) / .5);width:max-content;margin:14px auto 0} .ab-zahl button{padding:6px 14px;border-radius:999px;font-size:13px;font-weight:600;color:rgb(var(--muted))} .ab-zahl button.on{background:rgb(var(--panel));color:rgb(var(--fg));box-shadow:0 1px 3px rgba(0,0,0,.14)}
      .ab-plus1{font-size:13px;font-weight:700;color:#3ECB8B;margin-top:4px} .ab-rest{font-size:12px;margin-top:6px;color:#FF8A80;font-weight:600}
      html.light .ab-plus1{color:#087A4B} html.light .ab-rest{color:#B3261E}
      .ab-loss{display:flex;gap:10px;align-items:center;border-radius:14px;padding:10px 12px;background:rgba(220,60,60,.08);border:1px solid rgba(220,60,60,.25);font-size:13px;text-align:left}
      .ab-frz{background:rgb(var(--panel))} .ab-frz .ab-g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px;filter:grayscale(1);opacity:.55}
      .ab-frz .ab-g b{display:block;font-size:18px;line-height:1.2} .ab-frz .ab-g span{font-size:11px;color:rgb(var(--muted))}
      .ab-pill{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:rgb(var(--muted))}
      body.ab-basic .bm-row{filter:grayscale(1);opacity:.45} body.ab-basic .bm-own{filter:grayscale(1)}`;
    document.head.appendChild(st);
    function bar(){
      const a=AB();
      if(a.phase==='test') return `<div class="ab-bar ab-test"><span><svg class="ci"><use href="#i-stern"/></svg> <b>Premium-Test</b> · Tag ${a.tag} von 7</span><span class="ab-dots">${Array.from({length:7},(_,i)=>`<i class="${i<a.tag?'on':''}"></i>`).join('')}</span><span class="text-muted">noch ${a.rest} ${a.rest===1?'Tag':'Tage'} alles frei</span></div>`;
      if(a.phase==='tag') return `<div class="ab-bar ab-test"><span>🎉 <b>Gewonnen: 1 Tag ${S.member.abo==='plus'?'Plus':'Premium'}</b> · noch <span class="ab-cd" data-abcd="${a.bis}">${cd(a.bis)}</span></span></div>`;
      if(NATIVE_IOS()) return '';   // Store-App: keine Preise, keine Kauf-Knöpfe
      if(a.phase==='angebot') return `<button type="button" class="ab-off" onclick="APLUS_abOffer()"><span><b>Nur heute: 1 Monat Premium gratis</b> <span class="ab-l2">noch <span class="ab-cd" data-abcd="${a.bis}">${cd(a.bis)}</span></span></span><i>Ansehen</i></button>`;
      if(a.hinweis&&PR().plaetze&&PR().naechste) return `<button type="button" class="ab-off" onclick="APLUS_abOffer()"><span><b>Nur noch ${platz(PR().plaetze)} zu ${eur(PR().plus)}</b> <span class="ab-l2">danach kostet Plus ${eur(PR().naechste.plus)}</span></span><i>Ansehen</i></button>`;
      return '';
    }
    if(typeof shell==='function'){ const _sh=shell; shell=function(c){ if(S.member&&!S.abAt) setTimeout(()=>window.APLUS_abLoad&&APLUS_abLoad(false),0); const h=_sh.apply(this,arguments); try{ document.body.classList.toggle('ab-basic',['basic','angebot'].includes(AB().phase)); }catch(e){} const b=bar(); try{ document.body.classList.toggle('ab-24',b.includes('ab-off')); }catch(e){} if(b.includes('ab-off')) return h.replace(/<span class="[^"]*perk-label"/,m=>b+m); return b?h.replace('<main>',b+'<main>'):h; }; }
    /* Runde 62: Das Laufband wird 24 Stunden lang rot und zeigt nur den Hinweis (gleiche Höhe). Danach ist es sofort wieder normal */
    setInterval(()=>{ if(!document.body.classList.contains('ab-24')||bar().includes('ab-off')) return; document.body.classList.remove('ab-24'); document.querySelectorAll('.ab-off').forEach(e=>e.remove()); if(document.getElementById('abMd')) APLUS_abOffer(S.abWas); },1000);
    const planCard=(k,top,a)=>{ const p=PR(), j=!!S.abJahr, vt=S.member&&S.member.vertrag, f=j?k+'_jahr':k, n=p[f], nx=p.naechste, nat=NATIVE_IOS();
      const extra=nat?'':a.phase==='angebot'?(k==='plus'?'1 Monat Premium gratis dazu':'Der erste Monat ist gratis'):(a.phase==='test'&&k==='plus'?'1 Monat Premium inklusive':'');
      const rest=!nat&&(p.zaehler||a.hinweis)&&p.plaetze&&nx?`Noch ${platz(p.plaetze)} zu ${eur(n)} – danach kostet ${NAME[k]} ${eur(nx[f])}`:'';
      return `<div class="ab-plan ${top?'top':''}">${top?'<span class="ab-tag">Beliebt</span>':''}
      <p class="font-semibold">${NAME[k]}</p>
      ${nat?'':`<p class="mt-1"><span class="font-serif" style="font-size:26px">${eur(n)}</span><span class="text-sm text-muted"> / ${j?'Jahr':'Monat'}, inkl. USt.</span></p>`}
      ${extra?`<p class="ab-plus1">${extra}</p>`:''}
      <p class="text-xs text-muted mt-1">${k==='plus'?'5 Bewerbungen pro Monat, Partner-Vorträge, Motivations-Calls, Punkte, Medaillen und Abzeichen im Profil':'10 Bewerbungen pro Monat, alles aus Plus + Fragen an die Sprecher und Offline-Event'}</p>
      ${rest?`<p class="ab-rest">${rest}</p>`:''}
      ${nat?'':vt&&vt.plan===k&&(vt.zahlweise==='jaehrlich')===j?'<p class="text-sm font-semibold mt-3" style="color:#087A4B">Dein aktueller Plan</p>'
        :`<button class="${top?'btn-gold':'btn-ghost'} w-full mt-3" style="padding:10px" onclick="APLUS_abKauf('${k}','${j?'jaehrlich':'monatlich'}')">${vt&&vt.plan===k?(j?'Auf jährlich umstellen':'Auf monatlich umstellen'):vt?`Zu ${NAME[k]} wechseln`:`${NAME[k]} wählen`}</button>`}</div>`; };
    const boostOffen=()=>{ const b=S.member&&S.member.ab_boost; return b&&Date.parse(b.bis)>Date.now()?+b.offen||0:0; };
    window.APLUS_abZahl=j=>{ S.abJahr=!!j; APLUS_abOffer(S.abWas); };
    window.APLUS_abOffer=(was)=>{ S.abWas=was; prLoad(); if(S.abJahr===undefined&&S.member&&S.member.vertrag) S.abJahr=S.member.vertrag.zahlweise==='jaehrlich';
      const a=AB(), nat=NATIVE_IOS(), off=a.phase==='angebot'&&!nat, hin=!!a.hinweis&&!nat, bis=a.bis, fest=PR().fest, dO=dayOne(), p={punkte:(S.pt&&+S.pt.punkte)||(S.member&&S.member.ab_punkte)||0}, med=(ME.medals||[]).reduce((x,m)=>x+(+m[1]||0),0)||(S.member&&S.member.ab_med)||0, abz=(ME.badges||[]).filter(b=>b!=='Day One'&&b!=='Partner').length;
      const loss=[(+p.punkte||0)?`<b>${(+p.punkte).toLocaleString('de-DE')} Punkte</b>`:'',med?`<b>${med} ${med===1?'Medaille':'Medaillen'}</b>`:'',abz?`<b>${abz} ${abz===1?'Abzeichen':'Abzeichen'}</b>`:''].filter(Boolean);
      const old=document.getElementById('abMd'), sc=old&&old.firstElementChild?old.firstElementChild.scrollTop:0; if(old) old.remove();
      const d=document.createElement('div'); d.id='abMd'; d.className='fixed inset-0 flex justify-center ks-wrap'; d.style.cssText='z-index:320;background:rgba(4,8,14,.62);backdrop-filter:blur(3px)';
      d.onclick=e=>{ if(e.target===d) d.remove(); };
      d.innerHTML=`<div class="bg-panel ks-sheet ab-sheet"${old?' style="animation:none"':''}><div class="flex justify-end -mb-2"><button class="text-muted text-xl" onclick="document.getElementById('abMd').remove()" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
        ${off?`<div class="text-center space-y-2"><p class="text-xs uppercase tracking-wider text-gold font-semibold">Nur heute · einmalig</p>
          <p class="font-serif text-2xl leading-tight">1 Monat Premium gratis</p>
          <p class="text-sm text-muted">Bei Plus und Premium, egal ob monatlich oder jährlich. Das Angebot endet in <span class="ab-cd" style="color:#C0392B" data-abcd="${bis}">${cd(bis)}</span></p></div>`
          :hin?`<div class="text-center space-y-2"><p class="text-xs uppercase tracking-wider text-gold font-semibold">Der Preis steigt bald</p>
          <p class="font-serif text-2xl leading-tight">Nur noch ${platz(PR().plaetze||1)} zum aktuellen Preis</p>
          <p class="text-sm text-muted">Danach gilt der nächste Preis. Wer jetzt abschließt, behält seinen.</p></div>`
          :dO?`<div class="text-center space-y-2"><p class="text-xs uppercase tracking-wider text-gold font-semibold">Day One</p>
          <p class="font-serif text-2xl leading-tight">${dO.gratis?'Du hast Premium gratis':dO.ende?'Dein Day-One-Jahr endet bald':'Hol dir Premium zurück'}</p>
          <p class="text-sm text-muted">${dO.gratis?`Premium läuft bis ${dO.pBis}. Danach hast du Plus, weiter gratis bis ${dO.bis}.`:dO.ende?`Plus ist noch bis ${dO.bis} gratis. Danach bist du bei Basic, wenn du keinen Plan wählst.`:`Deine gratis Premium-Monate sind vorbei. Plus bleibt gratis bis ${dO.bis}.`}</p></div>`
          :`<div class="text-center space-y-2"><p class="text-xs uppercase tracking-wider text-gold font-semibold">${S.member&&S.member.vertrag?'Mitgliedschaft':'Upgrade'}</p>
          <p class="font-serif text-2xl leading-tight">${S.member&&S.member.vertrag?'Plan wechseln':'Wähle deinen Plan'}</p>
          <p class="text-sm text-muted"${S.member&&S.member.vertrag?' hidden':''}>Mit Plus oder Premium kannst du ${esc(typeof was==='string'&&was?was:'alle Funktionen nutzen')}.</p></div>`}
        ${loss.length&&['basic','angebot'].includes(a.phase)?`<div class="ab-loss mt-4"><span style="font-size:20px;color:#C0392B"><svg class="ci"><use href="#i-sanduhr"/></svg></span><span>Deine ${loss.join(', ').replace(/, ([^,]*)$/,' und $1')} ${loss.length===1&&(+p.punkte||0)===0&&med+abz===1?'ist':'sind'} eingefroren. Angezeigt werden sie, sobald Plus oder Premium aktiv ist.${boostOffen()?` Dazu kommen <b>${boostOffen().toLocaleString('de-DE')} Punkte</b> aus deinem Punkte-Boost.`:''}</span></div>`:''}
        ${nat||(dO&&dO.gratis)?'':`<div class="ab-zahl"><button class="${S.abJahr?'':'on'}" onclick="APLUS_abZahl(0)">Monatlich</button><button class="${S.abJahr?'on':''}" onclick="APLUS_abZahl(1)">Jährlich, 10 % günstiger</button></div>`}
        <div class="grid gap-3 mt-4">${dO&&dO.gratis?'':planCard('premium',true,a)}${dO&&!dO.ende?'':planCard('plus',false,a)}</div>
        <p class="text-[11px] text-muted mt-3 text-center">${dO&&dO.gratis?'Du musst nichts tun. Es wird nichts abgebucht.':nat?'In der App lässt sich kein Plan abschließen.':`${fest?'Das ist dein fester Preis. Er':'Dein Preis'} bleibt, solange du nicht kündigst. ${S.abJahr?'Zahlung einmal im Jahr, danach monatlich kündbar.':'Monatlich kündbar.'} Alle Preise inkl. USt. Bezahlt wird über Polar.`}</p>
        <button class="text-sm text-muted w-full mt-2" onclick="document.getElementById('abMd').remove()">${off||hin?'Nein danke, ich bleibe bei Basic':dO&&dO.gratis?'Schließen':'Später'}</button></div>`;
      document.body.appendChild(d); if(sc&&d.firstElementChild) d.firstElementChild.scrollTop=sc; };
    if(typeof basicBanner==='function'){ basicBanner=function(){ if(!isBasic()||S.bbOff||AB().phase==='angebot'||AB().hinweis) return '';
      return `<div class="card p-3 flex items-center gap-3" style="border-color:rgba(8,122,75,.45);background:rgba(8,122,75,.06)"><span style="font-size:20px"><svg class="ci"><use href="#i-entsperrt"/></svg></span><p class="text-sm flex-1">Du nutzt <b>Basic</b>. Mit Premium genießt du Motivations-Calls, Partner-Vorträge, Offline-Event, Bewerbungen uvm.</p><button class="btn-gold text-xs whitespace-nowrap" style="padding:6px 12px" onclick="APLUS_abOffer()">Ansehen</button><button class="text-muted" onclick="S.bbOff=1;render()" aria-label="Ausblenden"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>`; }; }
    try{ if(Array.isArray(PLUS_LIST)) PLUS_LIST.splice(0,PLUS_LIST.length,'5 statt 1 Bewerbung pro Monat und Nachweise hochladen','Punkte, Medaillen und Abzeichen im Profil zeigen','Motivations-Call Mo–Fr um 7:30 Uhr, Partner-Vorträge und Gastbeiträge live','Punkte-Boost aus der Start-Challenge','Member-Rabatte unserer Partner'); }catch(e){}

    /* Abo-Stand vom Server (Test, Angebot, eingefroren, Glücksrad-Tag) */
    window.APLUS_abLoad=async force=>{ if(!S.member||S.abBusy) return; if(!force&&S.abAt&&Date.now()-S.abAt<300000) return; S.abBusy=1;
      let r=null; try{ r=await rpc('abo_status',{}); }catch(e){} S.abBusy=0; S.abAt=Date.now(); if(!r||!r.ok||!S.member) return;
      const vor=JSON.stringify([S.member.abo,S.member.test_bis,S.member.angebot_bis,S.member.angebot_ab,S.member.eingefroren,S.member.abo_tag_bis,S.member.angebot_art,S.member.preise&&[S.member.preise.stufe,S.member.preise.plaetze,S.member.preise.mein],S.member.vertrag||null]);
      Object.assign(S.member,{ab_boost:r.boost||null,ab_punkte:+r.punkte||0,ab_med:+r.medaillen||0,abo:r.abo,abo_test:!!r.abo_test,test_bis:r.test_bis,angebot_bis:r.angebot_bis,angebot_ab:r.angebot_ab||null,angebot_art:r.angebot_art||null,preise:r.preise||null,eingefroren:!!r.eingefroren,abo_tag_bis:r.abo_tag_bis,test_bewerbung:!!r.test_bewerbung,vertrag:r.vertrag||null,kauf:!!r.kauf});
      if(JSON.stringify([S.member.abo,S.member.test_bis,S.member.angebot_bis,S.member.angebot_ab,S.member.eingefroren,S.member.abo_tag_bis,S.member.angebot_art,S.member.preise&&[S.member.preise.stufe,S.member.preise.plaetze,S.member.preise.mein],S.member.vertrag||null])!==vor){ S.pt=null; try{ render(); }catch(e){} if(document.getElementById('abMd')) APLUS_abOffer(S.abWas); } };
    setInterval(()=>{ if(S.member&&!document.hidden){ const a=AB(); if((a.bis&&a.bis<Date.now())||(S.member.test_bis&&Date.parse(S.member.test_bis)<Date.now()&&S.member.abo_test)) APLUS_abLoad(true); else APLUS_abLoad(false); } },20000);
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) APLUS_abLoad(false); });

    /* Basic darf jetzt: posten, Status, Chats starten/antworten, Bio */
    try{ ['post_neu','story_neu','nachricht_senden','chat_starten','partner_nachricht'].forEach(k=>{ delete BASIC_BLOCK[k]; }); BASIC_BLOCK.story_medaille='deine Medaillen und Abzeichen zeigen'; }catch(e){}
    try{ if(typeof _create14==='function'){ create=_create14; if(PAGES.create&&PAGES.create!==_create14) PAGES.create=_create14; } }catch(e){}
    try{ if(typeof _messages14==='function'){ messages=_messages14; if(PAGES.messages&&PAGES.messages!==_messages14) PAGES.messages=_messages14; } }catch(e){}
    try{ if(typeof _pf14==='function') profilFelderCard=function(){ const h=_pf14(); return isBasic()?h+`<p class="text-xs text-muted mt-2">Erfahrung, Land und Sprachen sowie Lebenslauf und weitere Nachweise gibt es ab Plus.</p>`:h; }; }catch(e){}
    { const _rpcAB=rpc; rpc=async function(fn,body){
        if(fn==='bewerbung_neu'&&AB().phase==='test'&&S.member&&S.member.test_bewerbung){ APLUS_abTestLimit(); return {ok:false,grund:'test_limit'}; }
        let r; try{ r=await _rpcAB.apply(this,arguments); }
        catch(e){ const st=String(e&&e.message||'');
          if(fn==='bewerbung_neu'&&/ 400$/.test(st)&&AB().phase==='test'){ APLUS_abTestLimit(); return {ok:false,grund:'test_limit'}; }
          if(fn==='partner_nachricht'&&/ 400$/.test(st)&&isBasic()){ plusModal('Partner direkt anschreiben'); return {ok:false,grund:'basic'}; }
          throw e; }
        if(fn==='bewerbung_neu'&&r&&r.ok&&S.member&&AB().phase==='test') S.member.test_bewerbung=true;
        if(fn==='profil_speichern'&&isBasic()&&body&&body.p&&Object.prototype.hasOwnProperty.call(body.p,'bio')){ try{ await _rpc0('profil_speichern',{p:{bio:body.p.bio}}); }catch(e){} }
        return r; }; }
    window.APLUS_abTestLimit=()=>sheet(`<div class="text-center space-y-2"><p class="font-serif text-2xl">Deine Test-Bewerbung ist vergeben</p>
      <p class="text-sm text-muted">Im Premium-Test ist <b>1 Bewerbung</b> dabei. Mit Plus bewirbst du dich 5-mal in 30 Tagen, mit Premium 10-mal.</p></div>
      ${window.CH_NATIVE_IOS?'':'<button class="btn-gold w-full mt-4" style="padding:12px" onclick="closeSheet();plusModal()">Mehr Bewerbungen freischalten</button>'}`);

    /* Bewerbungen zählen je 30 Tage ab Abo-Beginn (Runde 45): Hinweis mit Datum statt „Am 1.“ */
    if(typeof memberJobAction==='function'){ const _mja=memberJobAction; memberJobAction=function(){ let h=_mja.apply(this,arguments);
      try{ if(h&&h.indexOf('Bewerbungen für diesen Monat aufgebraucht')>-1){
        const d=S.mb&&S.mb.neu_ab?new Date(S.mb.neu_ab):null, ab=d&&!isNaN(d)?'Ab '+d.toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' kannst du dich wieder bewerben':'In ein paar Tagen kannst du dich wieder bewerben';
        const lim=S.mb?+S.mb.limit:0, mehr=lim<10&&!window.CH_NATIVE_IOS?(lim<=1?' – mit Plus 5, mit Premium 10 in 30 Tagen':' – mit Premium 10 in 30 Tagen'):'';
        h=h.replace('Bewerbungen für diesen Monat aufgebraucht','Deine Bewerbungen sind aufgebraucht').replace(/Am 1\. geht es weiter[^<]*\./,ab+mehr+'.'); } }catch(e){}
      return h; }; }

    /* Streak-Karte: Medaillen-Hinweis für Basic */
    if(typeof streakCard==='function'){ const _sc=streakCard; streakCard=function(){ const h=_sc.apply(this,arguments); return ['basic','angebot'].includes(AB().phase)?h.replace(/Noch \d+ Tage? bis zur Medaille[^.]*\./,'Deine Medaillen sind mit Basic eingefroren. Angezeigt werden sie mit Plus oder Premium.'):h; }; }

    /* Rang: ausgeblendet (vom Server als 6 geliefert) -> nur Name zeigen */
    if(typeof nameRank==='function'){ const _nr=nameRank; nameRank=function(n,r,medals){ if((r===undefined||r===null)&&n!=='Salesplace'&&!(typeof isPartnerName==='function'&&isPartnerName(n))) return `<span class="inline-flex items-center gap-[.4em]"><span class="font-semibold">${n}</span></span>`; return _nr.apply(this,arguments); }; }

    if(typeof mapPost==='function'){ const _mpR=mapPost; mapPost=function(p){ const r=_mpR.apply(this,arguments); try{ if(p&&+p.rang===6&&r) r.r=null; }catch(e){} return r; }; }
    /* Glücksrad: Ergebnis für Basic und Gewinn-Tag */
    window.APLUS_blNach=(j,p)=>{ if(!j) return;
      if(j.abo_tag){ APLUS_abLoad(true); toastMsg&&toastMsg('🎉 '+(j.abo_tag==='premium'?'1 Tag Premium':'1 Tag Plus')+' ist aktiv – 24 Stunden alles freigeschaltet!'); }
      else if(j.basic&&p>0) setTimeout(()=>sheet(`<p class="font-serif text-2xl text-center">+${p} Punkte, eingefroren</p><div class="mt-3">${APLUS_abHinweis()}</div>`),1200); };

    /* Partner-Leistungen buchen (auch Basic); freie Nachricht an Partner nur ab Plus */
    window.APLUS_bk={};
    window.APLUS_bkOpen=(pid,i)=>{ const B=APLUS_bk[pid]; if(!B) return; if(!S.member){ closeModal&&closeModal(); go('login'); return; }
      sheet(`<p class="font-serif text-2xl text-center">Leistung buchen</p><p class="text-sm text-muted text-center mb-3">bei ${esc(B.n)} · ${esc(B.n.split(' ')[0])} meldet sich mit Termin und Zahlung bei dir.</p>
        <label class="block text-sm font-semibold mb-1">Leistung</label><select id="bkL" class="input w-full mb-3">${B.o.map((o,k)=>`<option value="${k}" ${k===(i||0)?'selected':''}>${esc(o.t)}${o.pr?' · '+esc(o.pr)+(/€|[a-zA-Z]/.test(o.pr)?'':' €'):''}</option>`).join('')}</select>
        <label class="block text-sm font-semibold mb-1">Wunschtermin <span class="text-muted font-normal">optional</span></label><input id="bkW" class="input w-full mb-3" maxlength="120" placeholder="z. B. Dienstag ab 18 Uhr">
        <label class="block text-sm font-semibold mb-1">Notiz <span class="text-muted font-normal">optional</span></label><textarea id="bkN" class="input w-full h-20" maxlength="600" placeholder="Worum geht es dir?"></textarea>
        <p id="bkE" class="text-sm mt-2" style="color:#C0392B"></p>
        <button class="btn-gold w-full mt-2" style="padding:12px" onclick="APLUS_bkSend(${+pid},this)">Buchungsanfrage senden</button>`); };
    window.APLUS_bkSend=async(pid,b)=>{ const B=APLUS_bk[pid], o=B&&B.o[+document.getElementById('bkL').value]; if(!o) return; b.disabled=true;
      let j=null; try{ j=await rpc('partner_buchen',{p_partner:pid,p_leistung:o.t,p_wunsch:document.getElementById('bkW').value.trim()||null,p_notiz:document.getElementById('bkN').value.trim()||null}); }catch(e){}
      if(!j||!j.ok){ b.disabled=false; document.getElementById('bkE').textContent=j&&j.grund==='tempo'?'Du hast heute schon 5 Anfragen geschickt.':'Das hat nicht geklappt. Versuch es gleich nochmal.'; return; }
      sheet(`<div class="text-center space-y-2"><div style="font-size:34px;color:#087A4B"><svg class="ci"><use href="#i-erledigt"/></svg></div><p class="font-serif text-2xl">Anfrage ist raus</p>
        <p class="text-sm text-muted">${esc(B.n.split(' ')[0])} bekommt deine Buchung für „${esc(o.t)}“ und antwortet dir in deinen Nachrichten. Dort kannst du auch zurückschreiben.</p></div>
        <button class="btn-ghost w-full mt-4" onclick="closeSheet()">Fertig</button>`); };
    if(typeof partnerModal==='function'){ const _pmB=partnerModal; partnerModal=function(p,offers){ const res=_pmB.apply(this,arguments);
      try{ if(!p||!p.real||!p.pid) return res; const o=((S.ptAll&&S.ptAll[p.n])||offers||[]).filter(x=>x&&x.t); APLUS_bk[p.pid]={n:p.n,o};
        const lab=[...document.querySelectorAll('#modal p')].find(e=>e.textContent.trim()==='Leistungen'), box=lab&&lab.nextElementSibling;
        if(box&&o.length) [...box.children].forEach((row,k)=>{ if(k<o.length&&!row.querySelector('.bk-b')) row.insertAdjacentHTML('beforeend',`<button class="bk-b btn-ghost text-xs shrink-0" style="padding:4px 12px;margin-left:8px" onclick="event.stopPropagation();APLUS_bkOpen(${+p.pid},${k})">Buchen</button>`); });
        const main=[...document.querySelectorAll('#modal button.btn-gold')].find(b=>/pmtxt/.test(b.getAttribute('onclick')||''));
        if(main&&o.length) main.setAttribute('onclick',`APLUS_bkOpen(${+p.pid},0)`);
        if(isBasic()){ const pm=document.getElementById('pmsg'); if(pm) pm.innerHTML=`<div class="rounded-xl p-3 text-sm" style="background:rgba(217,180,90,.12);border:1px solid rgba(217,180,90,.4)">Leistungen kannst du auch mit Basic buchen. Mit Plus oder Premium kannst du ${esc(p.n.split(' ')[0])} direkt anschreiben.</div>`;
          const nb=[...document.querySelectorAll('#modal button')].find(b=>b.textContent.trim()==='Nachricht'); if(nb) nb.style.display='none';
          document.querySelectorAll('#modal button[onclick*="clipboard"]').forEach(b=>{ b.outerHTML=`<div class="w-full mt-3 rounded-lg px-3 py-2 text-xs text-muted" style="border:1px dashed rgb(var(--line))"><svg class="ci"><use href="#i-sperren"/></svg> Member-Rabatt mit Plus oder Premium</div>`; }); }
      }catch(e){} return res; }; }
    try{ window.plusModal=plusModal=function(was){ const o=document.getElementById('plusMd'); if(o) o.remove(); return APLUS_abOffer(was); }; }catch(e){}
    /* Bestellen: Block r64 am Ende dieser Datei */
    window.APLUS_abHinweis=()=>`<div class="rounded-xl p-3 text-sm" style="background:rgba(217,180,90,.12);border:1px solid rgba(217,180,90,.4)"><svg class="ci"><use href="#i-entsperrt"/></svg> Punkte, Medaillen und Abzeichen sind mit Basic eingefroren. Angezeigt werden sie, sobald Plus oder Premium aktiv ist.${NATIVE_IOS()?'':` <button class="text-gold font-semibold" onclick="APLUS_abOffer()">Jetzt wechseln</button>`}</div>`;
    if(typeof ptCard==='function'){ const _pc=ptCard; ptCard=function(){ const a=AB(); if(!(a.phase==='basic'||a.phase==='angebot')||!S.pt) return _pc.apply(this,arguments);
      const p=S.pt, med=(ME.medals||[]).reduce((x,m)=>x+(+m[1]||0),0), abz=(ME.badges||[]).length;
      return `<div class="card p-4 mt-5 ab-frz"><span class="ab-pill"><svg class="ci"><use href="#i-sperren"/></svg> Eingefroren, nur für dich sichtbar</span>
        <div class="ab-g"><div><b>${(+p.punkte||0).toLocaleString('de-DE')}</b><span>Punkte</span></div><div><b>${esc(ME.rank||'Starter')}</b><span>Rang</span></div><div><b>${med}</b><span>Medaillen</span></div><div><b>${abz}</b><span>Abzeichen</span></div></div>
        <p class="text-sm mt-3">Du sammelst mit Basic weiter. In deinem Profil erscheint alles, sobald Plus oder Premium aktiv ist.${boostOffen()?` In deinem Punkte-Boost aus der Start-Challenge liegen <b>${boostOffen().toLocaleString('de-DE')} Punkte</b>. Sie werden gutgeschrieben, wenn du bis ${new Date(S.member.ab_boost.bis).toLocaleDateString('de-DE',{day:'numeric',month:'long',timeZone:'Europe/Berlin'})} wechselst.`:''}</p>
        ${NATIVE_IOS()?'':`<button class="btn-gold text-sm mt-3" style="padding:8px 16px" onclick="APLUS_abOffer()">Pläne ansehen</button>`}</div>`; }; }
  })();

  /* ---------- Start ---------- */
  document.documentElement.dataset.r=route();
  try{ render(); }catch(e){}
})();

/* r28: Bewerbung „vergeben“ (Person wurde über einen anderen Job eingestellt) */
try{ if(typeof MB_ST!=='undefined' && !MB_ST.vergeben) MB_ST.vergeben=['Geschlossen','Du wurdest über einen anderen Job eingestellt. Diese Bewerbung ist damit automatisch geschlossen.']; }catch(e){}

/* ===================== r35: Bugfixes aus der Website-Prüfung (26.11.) ===================== */
(function(){
  if(window.APLUS35) return; window.APLUS35=1;
  const $=id=>document.getElementById(id);
  const e2=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const css=document.createElement('style');
  css.textContent=`
  /* Forum: lange Texte umbrechen, Zeilenumbrüche behalten */
  [id^="fq"]{min-width:0}
  [id^="fq"] h2{overflow-wrap:anywhere;word-break:break-word;min-width:0}
  [id^="fq"] > p.text-sm.text-muted{overflow-wrap:anywhere;word-break:break-word;white-space:pre-line}
  /* Eingabezeilen: Senden-/Antworten-Knöpfe nie abschneiden */
  #app form .flex > .input, #app form.flex > .input, #psheet form .flex > .input, #modal form .flex > .input{min-width:0;flex:1 1 auto}
  #app form .flex > button, #app form.flex > button, #psheet form .flex > button, #modal form .flex > button{flex:none;white-space:nowrap}
  #app form[onsubmit*="fReplySend"]{flex-wrap:wrap;margin-left:12px!important;row-gap:8px}
  #app form[onsubmit*="fReplySend"] > .input{flex:1 1 100%;width:100%}
  @media(min-width:640px){ #app form[onsubmit*="fReplySend"]{margin-left:36px!important} }
  /* Handy: grüne Zahl neben dem Wischbalken weg – ungelesene Nachrichten stehen jetzt am Nachrichten-Symbol oben */
  #chathandle > span{display:none!important}
  /* Feed flüssiger am Handy: keine Unschärfe-Effekte über dem scrollenden Feed, Karten außerhalb des Bildschirms nicht zeichnen */
  @media (max-width:767px){
    header.sticky, nav.fixed.bottom-0{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:rgb(var(--bg))!important}
  }
  #app section > article.card{content-visibility:auto;contain-intrinsic-size:auto 620px}
  /* Laufband in der Zentrale ausgeschaltet */
  html.lb-aus body:not(.ab-24) div:has(> .perk-label){display:none!important}
  /* Rechtstexte */
  .lg-ov{position:fixed;inset:0;z-index:70;background:rgba(8,8,9,.6);display:flex;align-items:center;justify-content:center;padding:16px}
  .lg-box{width:100%;max-width:680px;max-height:86vh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:rgb(var(--panel));border:1px solid rgb(var(--line))}
  .lg-h{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px 12px 20px;border-bottom:1px solid rgb(var(--line));flex:none}
  .lg-x{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;flex:none;border:1px solid rgb(var(--line))}
  .lg-b{padding:16px 20px 8px;overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1 1 auto}
  .lg-f{padding:12px 20px calc(14px + env(safe-area-inset-bottom));border-top:1px solid rgb(var(--line));flex:none}
  @media (max-width:767px){ .lg-ov{padding:0;align-items:stretch} .lg-box{max-width:none;max-height:none;height:100%;border-radius:0;border:0} .lg-h{padding-top:calc(14px + env(safe-area-inset-top))} }
  /* Bewertungen */
  .rv-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px}
  .rv-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid rgb(var(--line));border-radius:999px;padding:6px 12px;font-size:13px;line-height:1}
  .rv-chip:hover{border-color:#087A4B}
  .rv-chip .rvkl{display:inline-flex;align-items:center;gap:inherit}.rv-chip .rvgr{display:none}
  .rv-st{color:#E0A82E;letter-spacing:1px;white-space:nowrap}
  .rv-pick{display:flex;gap:6px;justify-content:center;margin:6px 0 2px}
  .rv-pick button{font-size:34px;line-height:1;color:rgb(var(--line));transition:transform .1s}
  .rv-pick button.on{color:#E0A82E}
  .rv-pick button:active{transform:scale(.9)}
  /* Jobbörse am PC: breite Übersicht, Job öffnet sich im Fenster */
  .jw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}
  .jw-card{text-align:left;border-radius:16px;padding:16px;border:1px solid rgb(var(--line));background:rgb(var(--panel));transition:border-color .15s,transform .15s,box-shadow .15s;display:flex;flex-direction:column;gap:4px;min-height:132px}
  .jw-card:hover{border-color:#087A4B;transform:translateY(-2px);box-shadow:0 12px 28px -18px rgba(8,122,75,.6)}
  .jw-top{background:linear-gradient(135deg,rgba(217,180,90,.14),rgba(8,122,75,.10) 60%),rgb(var(--panel));border-color:#D9B45A}
  .jw-ov{position:fixed;inset:0;z-index:55;background:rgba(8,8,9,.62);overflow-y:auto;padding:28px 16px}
  .jw-in{max-width:760px;margin:0 auto;position:relative}
  .jw-in .md\\:sticky{position:static!important}
  .jw-x{position:absolute;right:-6px;top:-6px;z-index:3;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgb(var(--panel));border:1px solid rgb(var(--line));box-shadow:0 6px 16px rgba(0,0,0,.25)}
  `;
  document.head.appendChild(css);

  /* ---------- Forum: Kategorie „Sonstiges“ ---------- */
  try{ if(typeof FCATS!=='undefined' && !FCATS.some(g=>g[1].some(c=>c[1]==='Sonstiges'))) FCATS.push(['Sonstiges',[['<svg class="ci"><use href="#i-idee"/></svg>','Sonstiges',0]]]); }catch(e){}

  /* ---------- Handy: Plus oben neben der Glocke (r89, Nachrichten sind jetzt unten) ---------- */
  try{ const _sh=shell; shell=function(){ let h=_sh.apply(this,arguments);
    if(typeof h==='string' && S.user && h.indexOf('id="hdrplus"')<0) h=h.replace('<a href="#notifications">',`<a href="#create" id="hdrplus" onclick="S.cmode='beitrag'" aria-label="Beitrag posten"><span class="icbox"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></a><a href="#notifications">`);
    setTimeout(()=>{ try{ markBell(); }catch(e){} },0);
    return h; }; }catch(e){}

  /* ---------- Rechtstexte: Schließen immer sichtbar (oben fest + unten), am Handy als ganze Seite ---------- */
  window.legalOpen=legalOpen=async function(k){ const T={impressum:'Impressum',datenschutz:'Datenschutz',agb:'AGB',widerruf:'Widerruf',gewinnspiel:'Teilnahmebedingungen Gewinnspiel'};
    const close=()=>{ const o=$('lgov'); if(o) o.remove(); document.removeEventListener('keydown',onKey); };
    const onKey=ev=>{ if(ev.key==='Escape') close(); };
    window.APLUS_lgClose=close;
    const show=txt=>{ let o=$('lgov'); if(!o){ o=document.createElement('div'); o.id='lgov'; o.className='lg-ov'; o.onclick=ev=>{ if(ev.target===o) close(); }; document.body.appendChild(o); document.addEventListener('keydown',onKey); }
      o.innerHTML=`<div class="lg-box" role="dialog" aria-modal="true"><div class="lg-h"><h2 class="font-serif text-2xl" style="min-width:0">${T[k]||''}</h2><button type="button" class="lg-x" onclick="APLUS_lgClose()" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
        <div class="lg-b"><div class="text-sm" style="white-space:pre-line;line-height:1.6;overflow-wrap:anywhere">${txt?esc_(txt):'<span class="text-muted">Dieser Text wird gerade vorbereitet.</span>'}</div>
        <div class="flex flex-wrap gap-3 mt-6 mb-2 text-xs text-muted">${Object.keys(T).filter(x=>x!==k).map(x=>`<button class="underline" onclick="legalOpen('${x}')">${T[x]}</button>`).join('')}</div></div>
        <div class="lg-f"><button type="button" class="btn-gold w-full" onclick="APLUS_lgClose()">Schließen</button></div></div>`; };
    const esc_=t=>(typeof esc==='function'?esc(t):e2(t));
    if(S.recht){ show(S.recht[k]); return; } show(null);
    try{ const r=await fetch(`${SB_URL}/rest/v1/settings?select=value&key=eq.recht`,{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY}}); const j=await r.json(); S.recht=(j&&j[0]&&j[0].value)||{}; if($('lgov')) show(S.recht[k]); }catch(e){} };
  window.addEventListener('hashchange',()=>{ const o=$('lgov'); if(o) o.remove(); });

  /* ---------- Streak: überall dieselbe Zahl (vom Server), keine Schätzwerte für echte Mitglieder ---------- */
  try{ const _ms=myStreak; myStreak=function(){ if(S.sk) return +S.sk.streak||0; if(S.member) return (S.skMap&&S.skMap[ME.name]!=null)?(+S.skMap[ME.name]||0):0; return _ms.apply(this,arguments); }; }catch(e){}
  try{ const _so=streakOf; streakOf=function(n){ if(!S.member) return _so.apply(this,arguments);
      if(!n||n==='Salesplace') return 0; if(typeof isPartnerName==='function'&&isPartnerName(n)) return 0;
      if(n===ME.name) return myStreak(); return (S.skMap&&S.skMap[n]!==undefined)?(+S.skMap[n]||0):0; }; }catch(e){}
  { let n=0; const t=setInterval(()=>{ n++; if(S.member){ clearInterval(t); if(!S.sk&&typeof skPing==='function') skPing(0); } else if(n>60) clearInterval(t); },500); }

  /* ---------- Feed: Videos erst kurz vor dem Bildschirm laden ---------- */
  const lzIO=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting){ const v=en.target; lzIO.unobserve(v); v.preload='metadata'; try{ v.load(); }catch(e){} } }),{rootMargin:'900px 0px'}):null;
  const lzScan=()=>{ if(!lzIO) return; document.querySelectorAll('#app video[data-lzv]').forEach(v=>{ if(!v.dataset.lzo){ v.dataset.lzo=1; lzIO.observe(v); } }); };
  try{ const _pf=PAGES.feed; PAGES.feed=function(){ let h=_pf.apply(this,arguments); if(typeof h==='string'&&lzIO) h=h.replace(/(<video src="[^"]*" class="absolute inset-0 w-full h-full object-cover" muted playsinline loop) preload="metadata"><\/video>/g,'$1 preload="none" data-lzv="1"></video>'); setTimeout(lzScan,0); return h; }; }catch(e){}

  /* ---------- Laufband: in der Zentrale mit einem Klick an/aus ---------- */
  const lbCheck=()=>fetch(`${SB_URL}/rest/v1/settings?select=value&key=eq.laufband`,{headers:{apikey:SB_KEY},cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{ const v=j&&j[0]&&j[0].value; document.documentElement.classList.toggle('lb-aus',!!v&&v.aktiv===false); }).catch(()=>{});
  lbCheck(); setInterval(()=>{ if(!document.hidden) lbCheck(); },120000);

  /* ---------- Highlights: höchstens 3 ---------- */
  try{ const _hl=hlToggle; hlToggle=async function(id,btn){ const _al=window.alert; window.alert=m=>_al(String(m).replace('Du hast schon 6 Highlights.','Du hast schon 3 Highlights.')); try{ return await _hl.apply(this,arguments); } finally { window.alert=_al; } }; }catch(e){}

  /* ---------- Bewertungen: Mitglieder bewerten Mitglieder ---------- */
  S.rv=S.rv||{};
  const stars=(n,big)=>{ n=Math.round(+n||0); return `<span class="rv-st"${big?' style="font-size:18px"':''}>${'★'.repeat(n)}<span style="opacity:.28">${'★'.repeat(5-n)}</span></span>`; };
  async function rvLoad(mid,force){ if(!force&&S.rv[mid]&&S.rv[mid]!=='l') return S.rv[mid]; S.rv[mid]='l'; let r=null; try{ r=await rpc('bewertungen_laden',{p_member:mid}); }catch(e){} S.rv[mid]=r||{anzahl:0,liste:[]}; return S.rv[mid]; }
  // r99: kurze Fassung, steht im Profilkopf rechts neben den Punkten
  const rvLine=(mid,own)=>{ const r=S.rv[mid]; if(!r||r==='l'){ if(!r) rvLoad(mid).then(()=>{ const el=$('rvrow'+mid); if(el) el.outerHTML=rvLine(mid,own); }); return `<div id="rvrow${mid}" class="rv-row"><span class="rv-chip" style="visibility:hidden" aria-hidden="true">…</span></div>`; }
    const n=+r.anzahl||0, st='<svg class="ci" aria-hidden="true"><use href="#i-stern_voll"/></svg>', da=n>=5&&r.schnitt!=null, note=da?String(r.schnitt).replace('.',','):'', bew=!own&&S.member&&!n;
    const lab=da?`${note} von 5 Sternen, ${n} Bewertungen ansehen`:n?`${n} ${n===1?'Bewertung':'Bewertungen'}, Sterne ab 5. Ansehen`:bew?'Mitglied bewerten':'Noch keine Bewertungen';
    return `<div id="rvrow${mid}" class="rv-row"><button type="button" class="rv-chip" aria-label="${lab}" title="${lab}" onclick="APLUS_rvOpen(${mid}${bew?',1':''})"><span class="rvkl">${st}${da?`<b>${note}</b><span class="text-muted">(${n}) ›</span>`:n?`<span class="text-muted">${n} ${n===1?'Stimme':'Stimmen'} ›</span>`:bew?'<b>Bewerten</b>':'<span class="text-muted">Noch keine</span>'}</span><span class="rvgr"><b>${da?st+note:n||(bew?st:'0')}</b><span>${bew&&!n?'Bewerten':(da?n+' ':'')+(n===1?'Bewertung':'Bewertungen')}</span></span></button></div>`; };
  window.APLUS_rvLine=rvLine;
  window.APLUS_rvOpen=async function(mid,form){ const r=await rvLoad(mid,true), own=S.member&&mid===S.member.id, n=+r.anzahl||0;
    const blockBasic=!own&&typeof isBasic==='function'&&isBasic();
    S.rvPick=(r.meine&&r.meine.sterne)||0;
    const list=n>=5?(r.liste||[]).map(x=>`<div class="py-3 border-t border-line"><div class="flex items-center justify-between gap-2">${stars(x.sterne)}<span class="text-[11px] text-muted">${new Date(x.at).toLocaleDateString('de-DE')}${x.eigene?' · deine':''}</span></div>${x.text?`<p class="text-sm mt-1" style="overflow-wrap:anywhere">„${e2(x.text)}“</p>`:''}${S.member&&!x.eigene&&!own?`<button class="text-[11px] text-muted mt-1" onclick="fReport('bewertung',${x.id})">Melden</button>`:''}${own?`<button class="text-[11px] text-muted mt-1" onclick="fReport('bewertung',${x.id})">Melden</button>`:''}</div>`).join('')
      :`<p class="text-sm text-muted">${n?`${n} von 5 Bewertungen – die Sterne und Texte erscheinen ab 5 Bewertungen, damit sie fair und aussagekräftig sind.`:'Noch keine Bewertungen.'}</p>`;
    const frm=own||!S.member?'':blockBasic?`<div class="rounded-xl p-3 text-sm" style="background:rgba(217,180,90,.12);border:1px solid rgba(217,180,90,.4)">Mit Plus oder Premium kannst du andere Mitglieder bewerten.</div>`
      :`<div class="rounded-2xl p-4" style="background:rgba(8,122,75,.06);border:1px solid rgba(8,122,75,.25)"><p class="font-semibold text-sm text-center">${r.meine?'Deine Bewertung ändern':'Wie war deine Erfahrung?'}</p>
        <div class="rv-pick" id="rvpick">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=S.rvPick?'on':''}" onclick="APLUS_rvSet(${i})" aria-label="${i} Sterne">★</button>`).join('')}</div>
        <textarea id="rvtxt" maxlength="500" class="input text-sm mt-2" rows="3" placeholder="Optional: Was war gut, was nicht? (anonym)">${e2(r.meine&&r.meine.text||'')}</textarea>
        <p id="rverr" class="text-xs mt-1" style="color:#e5484d;display:none"></p>
        <button type="button" class="btn-gold w-full mt-2" onclick="APLUS_rvSend(${mid},this)">${r.meine?'Änderung speichern':'Bewertung abgeben'}</button>
        <p class="text-[11px] text-muted mt-2 text-center">Anonym für alle Mitglieder · jede Person nur einmal · Missbrauch wird geprüft</p></div>`;
    sheet(`<div class="flex justify-between items-center"><p class="font-semibold">Bewertungen</p><button onclick="closeSheet()" class="text-muted text-xl" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
      ${n>=5&&r.schnitt!=null?`<div class="flex items-center gap-3">${stars(r.schnitt,1)}<b class="text-xl">${String(r.schnitt).replace('.',',')}</b><span class="text-sm text-muted">aus ${n} Bewertungen</span></div>`:''}
      ${form?frm+`<div>${list}</div>`:`<div>${list}</div>`+frm}`);
    if(form){ const t=$('rvtxt'); if(t&&!S.rvPick) setTimeout(()=>{ const p=$('rvpick'); p&&p.scrollIntoView({block:'center'}); },50); } };
  window.APLUS_rvSet=i=>{ S.rvPick=i; document.querySelectorAll('#rvpick button').forEach((b,k)=>b.classList.toggle('on',k<i)); };
  window.APLUS_rvSend=async function(mid,b){ const er=$('rverr'), say=t=>{ er.textContent=t; er.style.display='block'; };
    if(!S.rvPick) return say('Bitte wähle 1 bis 5 Sterne.');
    b.disabled=true; let j=null; try{ j=await rpc('bewertung_abgeben',{p_member:mid,p_sterne:S.rvPick,p_text:($('rvtxt')||{}).value||''}); }catch(e){}
    if(!j||!j.ok){ b.disabled=false; const g=j&&j.grund; return say(g==='filter'?(j.text||'Bitte keine Kontaktdaten oder Werbung.'):g==='tempo'?'Für heute hast du schon viele Mitglieder bewertet. Morgen geht es weiter.':g==='basic'?'Mit Plus oder Premium kannst du bewerten.':g==='selbst'?'Dich selbst kannst du nicht bewerten.':'Das hat nicht geklappt. Bitte versuch es noch einmal.'); }
    await rvLoad(mid,true); closeSheet(); toastMsg(j.neu?'Danke für deine Bewertung!':'Bewertung geändert');
    const el=$('rvrow'+mid); if(el) el.outerHTML=rvLine(mid,false); };
  // Fremdes Profil: Bewertungen unter der Profilzeile
  try{ const _mps=mpStats; mpStats=function(p){ const h=_mps.apply(this,arguments)||''; return h+(S.member&&p&&p.id?rvLine(+p.id,S.member.id===+p.id):''); }; }catch(e){}
  // Eigenes Profil: echte Bewertungen statt Beispielwerten
  try{ const _pp=PAGES.profile; PAGES.profile=function(){ const h=_pp.apply(this,arguments);
      if(S.member&&!(S.member.partner)) setTimeout(()=>{ if(route()!=='profile'||$('rvrow'+S.member.id)) return; const b=[...document.querySelectorAll('#app b')].find(x=>/gefolgt/.test((x.parentElement&&x.parentElement.textContent)||'')); const row=b&&b.closest('div.flex'); if(row) row.insertAdjacentHTML('afterend',rvLine(S.member.id,true)); },0);
      return h; }; }catch(e){}

  /* ---------- Mitteilungen aufs Handy (Web-Push) ---------- */
  const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const standalone=()=>window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  (function head(){ const add=(tag,attrs)=>{ const el=document.createElement(tag); Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v)); document.head.appendChild(el); };
    if(!document.querySelector('link[rel="manifest"]')) add('link',{rel:'manifest',href:'/manifest.webmanifest'});
    if(!document.querySelector('link[rel="apple-touch-icon"]')) add('link',{rel:'apple-touch-icon',href:'/apple-touch-icon.png'});
    if(!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) add('meta',{name:'apple-mobile-web-app-capable',content:'yes'});
    if(!document.querySelector('meta[name="mobile-web-app-capable"]')) add('meta',{name:'mobile-web-app-capable',content:'yes'});
    if(!document.querySelector('meta[name="apple-mobile-web-app-title"]')) add('meta',{name:'apple-mobile-web-app-title',content:'Salesplace'}); })();
  const u8=b64=>{ const p='='.repeat((4-b64.length%4)%4), s=atob((b64+p).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from([...s].map(c=>c.charCodeAt(0))); };
  async function vapid(){ let k=null; try{ k=await rpc('push_key',{}); }catch(e){}
    if(!k){ try{ const tok=(JSON.parse(localStorage.getItem('ch_app_session')||'{}')||{}).access_token; await fetch(`${SB_URL}/functions/v1/push-senden`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+(tok||SB_KEY),'Content-Type':'application/json'},body:JSON.stringify({setup:true})}); k=await rpc('push_key',{}); }catch(e){} }
    return k||null; }
  async function pushSub(ask){
    if(window.CH_DEMO||!S.member) return {ok:false,grund:'konto'};
    if(isIOS&&!standalone()) return {ok:false,grund:'ios'};
    if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)) return {ok:false,grund:'browser'};
    const reg=await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
    let perm=Notification.permission; if(perm==='default'&&ask) perm=await Notification.requestPermission();
    if(perm!=='granted') return {ok:false,grund:perm==='denied'?'blockiert':'offen'};
    const key=await vapid(); if(!key) return {ok:false,grund:'key'};
    let sub=await reg.pushManager.getSubscription();
    if(sub&&sub.options&&sub.options.applicationServerKey){ try{ const a=new Uint8Array(sub.options.applicationServerKey), b=u8(key); if(a.length!==b.length||a.some((x,i)=>x!==b[i])){ await sub.unsubscribe(); sub=null; } }catch(e){} }
    if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(key)});
    const j=sub.toJSON(); const r=await rpc('push_abo_speichern',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_prefs:S.notif||{},p_geraet:(isIOS?'iPhone/iPad':/Android/.test(navigator.userAgent)?'Android':'Computer')}).catch(()=>null);
    return r&&r.ok?{ok:true}:{ok:false,grund:'speichern'}; }
  window.askPush=askPush=async function(btn){ const set=t=>{ if(btn) btn.innerHTML=t; };
    set('Einen Moment …'); let r={ok:false}; try{ r=await pushSub(true); }catch(e){ r={ok:false,grund:'fehler'}; }
    if(r.ok){ set('<svg class="ci"><use href="#i-erledigt"/></svg> Mitteilungen auf diesem Gerät sind an'); return; }
    const T={ios:'Auf dem iPhone: unten auf „Teilen“ tippen → „Zum Home-Bildschirm“, Salesplace von dort öffnen und hier nochmal tippen.',
      blockiert:'Mitteilungen sind blockiert. Erlaube sie in den Einstellungen deines Handys bzw. Browsers für Salesplace.',
      offen:'Bitte tippe im Fenster auf „Erlauben“.',browser:'Dieser Browser kann keine Mitteilungen empfangen. Nutze Chrome, Safari (ab iOS 16.4 über den Home-Bildschirm) oder Edge.',
      key:'Mitteilungen werden gerade eingerichtet. Bitte versuch es gleich noch einmal.'};
    set(T[r.grund]||'Das hat nicht geklappt. Bitte versuch es noch einmal.'); };
  try{ const _tn=toggleNotif; toggleNotif=function(){ const res=_tn.apply(this,arguments); if(S.member&&'Notification' in window&&Notification.permission==='granted') rpc('push_prefs_speichern',{p_prefs:S.notif||{}}).catch(()=>{}); return res; }; }catch(e){}
  // Wenn schon erlaubt: Gerät beim Start still neu anmelden (z. B. nach neuem Schlüssel)
  { let n=0; const t=setInterval(()=>{ n++; if(S.member){ clearInterval(t); try{ if('Notification' in window&&Notification.permission==='granted') pushSub(false).catch(()=>{}); }catch(e){} } else if(n>60) clearInterval(t); },1000); }
  try{ navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',ev=>{ const d=ev.data||{}; if(d.ch==='open'&&d.url){ try{ const u=new URL(d.url,location.origin); if(u.hash) location.hash=u.hash; }catch(e){} } }); }catch(e){}
  // Hinweis-Text in den Einstellungen anpassen, wenn Mitteilungen schon an sind
  try{ const _nc=notifCard; notifCard=function(){ let h=_nc.apply(this,arguments); if(window.Notification&&Notification.permission==='granted'&&!(isIOS&&!standalone())) h=h.replace('Mitteilungen auf diesem Gerät erlauben','Mitteilungen auf diesem Gerät sind an · neu verbinden'); else if(isIOS&&!standalone()) h=h.replace('Mitteilungen auf diesem Gerät erlauben','Mitteilungen aufs iPhone einrichten'); return h; }; }catch(e){}

  /* ---------- Jobbörse am PC: breite Übersicht, Klick öffnet den Job im Fenster ---------- */
  const wide=()=>innerWidth>=768;
  const jAction=j=>{ if(S.member&&j.live) return memberJobAction(j); if(!S.user) return `<a href="#login" class="btn-gold"><svg class="ci"><use href="#i-sperren"/></svg> Anmelden zum Bewerben</a>`; return `<p class="text-sm text-muted">Bewerben ist mit deinem Mitgliedskonto möglich.</p>`; };
  const jSig=j=>{ try{ const a=typeof myApp==='function'?myApp(j):null; return j.id+'|'+(a?a.status+(a.member_meldet_at||''):'-')+'|'+(S.mb?S.mb.genutzt:''); }catch(e){ return String(j.id); } };
  window.APLUS_jClose=function(){ const o=$('jwov'); if(o) o.remove(); S.jopen=0; S.jwSig=null; document.documentElement.style.overflow=''; };
  window.APLUS_jOpen=function(id){ S.job=id; S.sent=false; S.jopen=1; try{ chEv('job'); }catch(e){} jDraw(true); };
  function jDraw(force){ if(!wide()||route()!=='jobs'||!S.jopen) return; const j=JOBS.find(x=>x.id===S.job); if(!j){ APLUS_jClose(); return; }
    const sig=jSig(j); let o=$('jwov'); if(o&&!force&&S.jwSig===sig) return; S.jwSig=sig;
    if(!o){ o=document.createElement('div'); o.id='jwov'; o.className='jw-ov'; o.onclick=ev=>{ if(ev.target===o) APLUS_jClose(); }; document.body.appendChild(o); document.documentElement.style.overflow='hidden'; }
    o.innerHTML=`<div class="jw-in"><button type="button" class="jw-x" onclick="APLUS_jClose()" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button>${jobDetail(j,jAction(j))}</div>`; }
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape'&&$('jwov')) APLUS_jClose(); });
  window.addEventListener('hashchange',()=>{ if(route()!=='jobs'&&$('jwov')) APLUS_jClose(); });
  try{ const _pj=PAGES.jobs; PAGES.jobs=function(){
      if(!wide()||(S.member&&!JOBS.some(x=>x.live))){ if($('jwov')&&!wide()) { const o=$('jwov'); o.remove(); document.documentElement.style.overflow=''; } return _pj.apply(this,arguments); }
      const card=x=>`<button type="button" onclick="APLUS_jOpen(${x.id})" class="jw-card ${x.top?'jw-top':''}">
          <span class="flex items-center justify-between gap-2">${x.top?'<span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full" style="background:#087A4B;color:#fff"><svg class="ci"><use href="#i-stern_voll"/></svg> Top-Job</span>':'<span></span>'}<span class="text-[11px] text-muted">${x.top?'Anzeige · ':''}${x.d===0?'Heute':x.d===1?'Gestern':'vor '+x.d+' Tagen'}</span></span>
          <span class="block font-semibold text-[15px] leading-snug mt-1">${x.t}</span><span class="block text-sm text-muted">${[x.ind,x.reg].filter(Boolean).join(' · ')}</span>
          <span class="flex items-center justify-between mt-auto pt-2"><span class="text-sm font-semibold text-gold">${x.pay||''}</span><span class="text-xs text-gold">Ansehen →</span></span></button>`;
      const top=JOBS.filter(topHier), rest=JOBS.filter(x=>!topHier(x)).filter(jobFits);
      let h=`<div class="px-6 py-6 max-w-7xl mx-auto">
        <div class="flex gap-2 mb-5 hubtabs"><span class="btn-gold">Jobs</span><a href="#forum" class="btn-ghost">Forum</a><a href="#partner" class="btn-ghost">Partner &amp; Live</a></div>
        <div class="flex flex-wrap items-center gap-2 mb-3">${[null,...JROLES].map(r=>{ const a=(S.jrole||null)===r; return `<button onclick="S.jrole=${r?`'${r}'`:'null'};render()" class="px-3.5 py-1.5 rounded-full border text-sm ${a?'font-semibold':'text-muted'}" style="${a?'background:#087A4B;border-color:#087A4B;color:#fff':'border-color:rgb(var(--line))'}">${r||'Alles'}</button>`; }).join('')}</div>
        <div class="grid gap-4 mb-6 jw-top2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:stretch"><div>${typeof jobSubBar==='function'?jobSubBar():''}</div><div>${S.member&&typeof myAppsCard==='function'?myAppsCard():''}</div></div>
        <p class="text-xs uppercase tracking-wider text-gold font-semibold mb-3"><svg class="ci"><use href="#i-stern_voll"/></svg> Top-Jobs</p>
        <div class="jw-grid mb-8">${top.map(card).join('')}${topFrei()}</div>
        <p class="text-xs uppercase tracking-wider text-muted mb-3">Alle Jobs</p>
        <div class="jw-grid">${rest.map(card).join('')||'<p class="text-sm text-muted">Gerade keine Jobs in dieser Kategorie.</p>'}</div></div>`;
      setTimeout(()=>jDraw(false),0);
      return h; }; }catch(e){}
  window.addEventListener('resize',()=>{ if(route()==='jobs'){ clearTimeout(S._jwR); S._jwR=setTimeout(()=>{ if(!wide()&&$('jwov')){ $('jwov').remove(); document.documentElement.style.overflow=''; } try{ render(); }catch(e){} },250); } });

  try{ render(); }catch(e){}
})();

/* r37: Jede Mitteilung (in der App und als Push) führt zur passenden Stelle */
(function(){
  const strip=l=>String(l||'').trim().replace(/^#+/,'').replace(/[^a-zA-Z0-9:_-]/g,'');
  const okRoute=r=>!!(r&&typeof PAGES==='object'&&PAGES[r]);
  const FALL={job:'jobs',bewerbung:'jobs',nachricht:'messages',forum:'forum',markt:'markt',like:'feed',kommentar:'feed',folgen:'profile',erfolg:'profile',konto:'profile',community:'messages'};
  const DEEP=/^(post:\d+(:k)?|mitglied:\d+|forum:\d+|job:\d+|bewerbung:\d+|chat:[apm]?\d+)$/;
  function openJob(dbId){ const t0=Date.now(), id=100000+dbId;
    (function w(){ const da=JOBS.some(x=>x.id===id);
      if(!da && !JOBS.some(x=>x.live) && Date.now()-t0<4000) return setTimeout(w,150);
      if(da) return openLink('j',id);
      S.jopen=0; go('jobs'); })(); }
  window.APLUS_noteOpen=function(l,typ){ l=strip(l); let m;
    if(l==='gewinnspiel'&&typeof gwGo==='function') return gwGo();
    if(l==='ausweis'){ S.setSub='cv'; return go('einstellungen'); }
    if((m=/^post:(\d+)(:k)?$/.exec(l))) return openPost(+m[1],!!m[2]);
    if((m=/^mitglied:(\d+)$/.exec(l))) return openProfile(+m[1]);
    if((m=/^forum:(\d+)$/.exec(l))) return openLink('f',+m[1]);
    if((m=/^(job|bewerbung):(\d+)$/.exec(l))) return openJob(+m[2]);
    if((m=/^chat:([apm]?)(\d+)$/.exec(l))) return openConv((m[1]||'m')+m[2]);
    const r=okRoute(l)?l:(FALL[typ]||'notifications'); if(r==='jobs') S.jopen=0; if(r==='forum') S.thread=null; go(r); };
  try{ window.noteHref=noteHref=function(n){ return `href="javascript:void(0)" onclick="event.preventDefault();APLUS_noteOpen('${strip(n.link)}','${strip(n.typ)}')"`; }; }catch(e){}
  try{ window.noteGo=noteGo=function(l){ APLUS_noteOpen(l); }; }catch(e){}
  // Push-Links (#job:12, #post:5, #chat:p3 …) und doppelte Rauten (##jobs)
  function hashDeep(){ const raw=location.hash||''; let l; try{ l=strip(decodeURIComponent(raw)); }catch(e){ l=strip(raw); }
    if(DEEP.test(l)){ try{ history.replaceState(null,'',location.pathname+location.search+'#feed'); }catch(e){} S.route='feed';
      const t0=Date.now(); (function w(){ if(S.member||Date.now()-t0>10000) APLUS_noteOpen(l); else setTimeout(w,200); })(); return; }
    if(/^##/.test(raw)&&okRoute(l)){ try{ history.replaceState(null,'',location.pathname+location.search+'#'+l); }catch(e){} S.route=l; render(); } }
  hashDeep(); window.addEventListener('hashchange',hashDeep);
  try{ if(route()==='notifications') render(); }catch(e){}
})();

/* ===== r48 · Block A (20.12.2026): Partnerprofil ohne Instagram + „Call buchen“, eine Streak-Quelle, flüssiger Player, Mitteilungen testen ===== */
(function(){
  if(window.APLUS_R48) return; window.APLUS_R48=1;
  const $=id=>document.getElementById(id);
  const e3=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SBU='https://bzcnqggwyfocpbkwqhsy.supabase.co', SBK='sb_publishable_97FHvL7dI_g9ueRVwfhE6A_qv07CJ6D';

  /* ---------- Partner: Buchungslink (Calendly / YouCanBookMe), kein Instagram-Link mehr ---------- */
  const calOk=u=>/^https:\/\/([a-z0-9-]+\.)*(calendly\.com|youcanbook\.me|ycb\.me)(\/|$)/i.test(String(u||''))&&!/[\s<>"'`]/.test(String(u));
  S.ptCal=S.ptCal||{};   // Schlüssel: 'p'+Partner-ID, 'm'+Mitglieds-ID, 'n'+Name
  fetch(SBU+'/rest/v1/rpc/partner_liste',{method:'POST',headers:{apikey:SBK,'Content-Type':'application/json'},body:'{}'})
    .then(r=>r.ok?r.json():null).then(l=>{ if(!Array.isArray(l)) return;
      try{ (PARTNERS||[]).forEach(x=>{ if(x&&x.real) x.link=''; }); }catch(e){}
      l.forEach(p=>{ if(p&&p.pid) (S.ptCal10=S.ptCal10||{})[p.pid]=!!p.cal10; const u=calOk(p&&p.cal)?String(p.cal):''; if(!u) return; if(p.pid) S.ptCal['p'+p.pid]=u; if(p.mid) S.ptCal['m'+p.mid]=u; if(p.n) S.ptCal['n'+String(p.n).trim()]=u; });
    }).catch(()=>{});
  const calBtn=(u,n,full)=>`<a href="${e3(u)}" target="_blank" rel="noopener" class="btn-gold ${full?'w-full block text-center mt-2':''}" style="${full?'':'display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;padding:7px 14px;border-radius:6px;line-height:1.2;white-space:nowrap'}" onclick="event.stopPropagation()"><svg class="ci"><use href="#i-kalender"/></svg> Call buchen${n?' bei '+e3(n):''}</a>`;
  // Kein Instagram/Website-Link mehr in der Partnerliste der App
  if(typeof applyPartners==='function'){ const _ap=applyPartners; applyPartners=function(list){ try{ if(Array.isArray(list)) list=list.map(p=>p&&typeof p==='object'?Object.assign({},p,{link:''}):p); }catch(e){} return _ap.call(this,list); }; }
  try{ (PARTNERS||[]).forEach(p=>{ if(p&&p.real) p.link=''; }); }catch(e){}
  if(typeof partnerModal==='function'){
    const _pmC=partnerModal;
    partnerModal=function(p){ try{ if(p&&p.real) p.link=''; }catch(e){} const res=_pmC.apply(this,arguments);
      try{
        document.querySelectorAll('#modal a[title^="Profil von"]').forEach(a=>{ const sep=a.nextElementSibling; if(sep&&sep.tagName==='SPAN'&&sep.classList.contains('w-px')) sep.remove(); a.remove(); });
        // Echter Partner ohne verknüpftes App-Konto: kein Schein-Folgen-Knopf (zeigte „Gefolgt“, speicherte aber nichts)
        if(p&&p.real&&!p.mid) document.querySelectorAll('#modal button[onclick*="Gefolgt\':\'Folgen"]').forEach(b=>b.remove());
        const u=p&&p.real&&(S.ptCal['p'+p.pid]||S.ptCal['m'+p.mid]||S.ptCal['n'+String(p.n||'').trim()]);
        if(u&&!document.querySelector('#modal .r48-cal')){ const grid=[...document.querySelectorAll('#modal .grid.grid-cols-2')].pop();
          if(grid) grid.insertAdjacentHTML('afterend',`<div class="r48-cal">${calBtn(u,'',true)}</div>`); }
      }catch(e){}
      return res; };
  }
  if(typeof partnerView==='function'){
    const _pvC=partnerView;
    partnerView=function(p,posts,self){ let h=_pvC.apply(this,arguments);
      try{ const u=!self&&p&&(S.ptCal['m'+p.id]||S.ptCal['n'+String((p.partner_info&&p.partner_info.n)||p.name||'').trim()]);
        if(u&&typeof h==='string'&&!h.includes('r48-cal')){
          const btn=`<div class="r48-cal mt-3">${calBtn(u,'',false)}</div>`, k=h.indexOf('<button class="text-[11px] mt-3"');
          if(k>0) h=h.slice(0,k)+btn+h.slice(k);
        } }catch(e){}
      return h; };
  }

  /* ---------- Streak: eine Quelle für alle Stellen (Server-Wert je Mitglied, eigener Wert live) ---------- */
  S.skId=S.skId||{};
  const meId=()=>S.member&&S.member.id;
  const mine=()=>(S.sk&&S.sk.streak!=null)?(+S.sk.streak||0):null;
  // Zahlen je Mitglieds-ID merken (statt nur je Vorname – gleiche Vornamen haben sich gegenseitig überschrieben)
  if(typeof mapPost==='function'){ const _mpS=mapPost; mapPost=function(p){ try{ if(p&&p.member_id!=null){ if(p.member_id===meId()&&mine()!=null) p.streak=mine(); if(p.streak!=null) S.skId[p.member_id]=+p.streak||0; } }catch(e){} return _mpS.apply(this,arguments); }; }
  if(typeof rpc==='function'){ const _rpS=rpc; rpc=async function(fn){ const r=await _rpS.apply(this,arguments);
      try{ if(fn==='profil_laden'&&r&&r.id!=null){ if(r.id===meId()&&mine()!=null) r.streak=mine(); if(r.streak!=null) S.skId[r.id]=+r.streak||0; }
           if(fn==='streak_ping'&&r&&r.ok&&meId()) S.skId[meId()]=+r.streak||0; }catch(e){}
      return r; }; }
  // Welche Person gehört zum Profilbild, das gerade gezeichnet wird? (pAv/fAv laufen direkt vor skAv)
  let ctx=0;
  if(typeof pAv==='function'){ const _pa=pAv; pAv=function(p){ const h=_pa.apply(this,arguments); ctx=(p&&p.real&&p.mid)?+p.mid:0; return h; }; }
  if(typeof fAv==='function'){ const _fa=fAv; fAv=function(x){ const h=_fa.apply(this,arguments); ctx=(x&&x.member_id)?+x.member_id:0; return h; }; }
  if(typeof avatar==='function'){ const _av=avatar; avatar=function(){ const h=_av.apply(this,arguments); ctx=0; return h; }; }
  window.APLUS_skCtx=mid=>{ ctx=+mid||0; };
  let forMid=0;
  if(typeof skAv==='function'){ const _sa=skAv; skAv=function(){ forMid=ctx; ctx=0; try{ return _sa.apply(this,arguments); } finally { forMid=0; } }; }
  if(typeof streakOf==='function'){ const _so2=streakOf; streakOf=function(n){
      if(S.member){ if(forMid){ if(forMid===meId()) return myStreak(); if(S.skId[forMid]!=null) return S.skId[forMid]; }
        if(typeof isPartnerName==='function'&&isPartnerName(n)) return 0; }
      return _so2.apply(this,arguments); }; }
  // Eigenes Profil: Zahl unter dem Profilbild und Streak-Karte = derselbe Live-Wert
  if(typeof mpStats==='function'){ const _ms2=mpStats; mpStats=function(p){ try{ if(p&&p.id===meId()&&mine()!=null) p=Object.assign({},p,{streak:mine()}); }catch(e){} return _ms2.call(this,p); }; }

  /* ---------- Player/Feed flüssiger: Fortschritt ändern, ohne die Seiten-Beobachter 10× pro Sekunde auszulösen ---------- */
  if(typeof updBar==='function'){ updBar=function(){ const P=S.player; if(!P) return; const b=document.getElementById('pbar'), s=document.getElementById('ptime');
      if(b) b.style.width=(P.t/DUR*100)+'%';
      if(s){ const v=Math.ceil(DUR-P.t)+'s', f=s.firstChild; if(f&&f.nodeType===3&&!f.nextSibling){ if(f.nodeValue!==v) f.nodeValue=v; } else if(s.textContent!==v) s.textContent=v; } }; }
  // Wischen: Grafikkarte vorwarnen, damit das Mitziehen nicht ruckelt
  const plB=()=>{ const f=document.querySelector('#modal > div'); return f&&f.firstElementChild; };
  document.addEventListener('touchstart',()=>{ if(S.player){ const b=plB(); if(b) b.style.willChange='transform'; } },{capture:true,passive:true});
  window.addEventListener('touchend',()=>{ setTimeout(()=>{ const b=plB(); if(b) b.style.willChange=''; },400); },{capture:true,passive:true});
  const css=document.createElement('style'); css.textContent='#modal video{transform:translateZ(0)} .pl-side{contain:layout style}'; document.head.appendChild(css);

  /* ---------- Mitteilungen: Test-Knopf in den Einstellungen ---------- */
  window.APLUS_pushTest=async function(b){ b.disabled=true; const t0=b.innerHTML; b.textContent='Einen Moment …';
    try{ let j=null; try{ j=await rpc('push_test',{}); }catch(e){}
      b.innerHTML=j&&j.ok?'<svg class="ci"><use href="#i-erledigt"/></svg> Test geschickt – kommt in wenigen Sekunden':({tempo:'Bitte 1 Minute warten',kein_geraet:'Dieses Gerät ist noch nicht verbunden – erst oben „Mitteilungen erlauben“ tippen',konto:'Bitte anmelden'})[j&&j.grund]||'Das hat nicht geklappt';
    }catch(e){ b.textContent='Das hat nicht geklappt'; }
    setTimeout(()=>{ b.disabled=false; b.innerHTML=t0; },8000); };
  if(typeof notifCard==='function'){ const _nc2=notifCard; notifCard=function(){ let h=_nc2.apply(this,arguments);
      try{ if(S.member&&'Notification' in window&&Notification.permission==='granted'&&!h.includes('APLUS_pushTest'))
        h=h.replace(/(onclick="askPush\(this\)"[\s\S]*?<\/button>)/,'$1<button type="button" onclick="APLUS_pushTest(this)" class="w-full text-sm text-muted border-t border-line py-2.5 text-left"><svg class="ci"><use href="#i-mitteilungen"/></svg> Test-Mitteilung an mich schicken</button>'); }catch(e){}
      return h; }; }
  try{ render(); }catch(e){}
})();

/* ===== r49 · Block B: Challenge-Wege (das Gewinnspiel steht seit Runde 63 komplett in app.html) ===== */
(function(){
  /* Challenge: Status-Aufgabe öffnet direkt den Status */
  if(typeof chGo==='function'){ const _go=chGo;
    chGo=function(i){ const t=typeof chToday==='function'&&chToday(); const a=t&&t.t&&t.t[i];
      if(a&&a.k==='story'){ S.cmode='status'; return go('create'); }
      if(a&&a.h==='post'){ S.cmode='beitrag'; }
      return _go.apply(this,arguments); }; }
})();

/* ===== r50 · Block C: neuer Feed & Player, Mitmach nur unbeantwortet, Kontaktvorschläge zu dritt, Forum, Jobs, Spotlight,
   Video-Reihe (einziger Weg in den Player), Salesplace-Beiträge aus der Zentrale, „Feed & Player anpassen“, Bundesland, Forum-Unterthema ===== */
(function(){
  if(typeof feedPool!=='function'||typeof mkSlot!=='function') return;
  const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const FE=k=>!(S.fe&&S.fe[k]===false);            // Einstellungen: alles an, solange nicht ausgeschaltet
  const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];

  /* ---------- Daten: Salesplace-Beiträge, Forum, Jobs, Spotlight, Einstellungen ---------- */
  function fxLoad(){ if(S._fxL) return S._fxL;
    S._fxL=rpc('feed_extras',{}).then(r=>{ S.fx=r||{}; if(r&&r.einst) S.fe=Object.assign({},r.einst); }).catch(()=>{ S.fx=S.fx||{}; }).finally(()=>{ S._fxL=null; });
    return S._fxL; }
  const _fl50=feedLoad;
  feedLoad=async function(more){ if(!more){ S.mkSnap=null; await fxLoad(); } return _fl50.apply(this,arguments); };
  if(typeof mkLoad==='function'){ const _mkl=mkLoad; mkLoad=async function(){ const r=await _mkl.apply(this,arguments); S.mkSnap=null; try{ if(route()==='feed'&&!S.player) render(); }catch(e){} return r; }; }

  /* ---------- Mitmach: nur Karten, die beim Laden des Feeds noch offen waren ---------- */
  const _mkc50=mkCards;
  window.APLUS_mkAlle=()=>_mkc50();
  mkCards=function(){ const l=_mkc50.apply(this,arguments);
    if(S.mkAll||!S.member||!l.length||l.some(c=>c.demo)) return l;
    if(!S.mkSnap) S.mkSnap=new Set(l.filter(c=>mkAns(c)==null).map(c=>c.id));
    return l.filter(c=>S.mkSnap.has(c.id)); };
  if(typeof mkHtml==='function'){ const _mh=mkHtml; mkHtml=function(){ const h=_mh.apply(this,arguments); return typeof h==='string'?h.replace('Morgen ab 6 Uhr: neue Runde','Ab Mitternacht: neue Runde'):h; }; }

  /* ---------- Salesplace-Beiträge als Feed-Beitrag ---------- */
  function spPost(b){ const t=String(b.text||'');
    return {id:3e6+b.id, sp:1, k:'Salesplace', a:'Salesplace', r:'', t:E(t).replace(/\n/g,'<br>'), raw:t, l:0, c:0,
      img:b.media_typ==='bild'?b.media_url:null, video:b.media_typ==='video'?b.media_url:null}; }

  /* ---------- Planer: Stellen zählen über alle Karten. Zwischen zwei besonderen Inhalten mind. 2 Mitglieder-Beiträge.
     Salesplace 2 / ~20 · Video-Reihe ~4 / ~20 · Mitmach ~15 · Kontakte 30 · Forum ~12 · Job ~18 · Spotlight ~25 (einmal).
     Zusammenstoß: nach Rang (Reihenfolge unten), der Rest rutscht auf die nächste freie Stelle. Ohne Inhalt: normaler Beitrag. ---------- */
  const SPEC={ed:[2,20],vr:[4,20],mk:[15,15],kv:[25,30],fo:[12,12],job:[18,18],spot:[30,0]};   // r54: Kontakte 25, dann alle 30 · Spotlight einmal an 30
  const RANG=['ed','vr','mk','kv','fo','job','spot'];
  function plan(news,pop,cnt,endlos,more){
    const items=[], after=[], next={}, used={}; RANG.forEach(t=>{ next[t]=SPEC[t][0]; used[t]=0; });
    let ni=0, pi=0, gap=1e9, pos=0;
    const have=t=>t==='mk'&&endlos ? cnt.mk>0 : used[t]<(cnt[t]||0);
    const put=t=>{ if(t==='ed'){ items.push(cnt.edL[used.ed]); } else (after[items.length-1]=after[items.length-1]||[]).push({t,i:used[t]}); used[t]++; gap=0; };
    while(ni<news.length||pi<pop.length){
      pos++;
      if(gap>=2){ const t=RANG.find(x=>next[x]<=pos&&have(x)&&(x==='ed'||items.length));
        if(t){ put(t); next[t]=SPEC[t][1]?next[t]+SPEC[t][1]:1e9; while(next[t]<=pos) next[t]+=SPEC[t][1]||1e9; continue; } }
      if((pos===1||pos%3===0)&&pi<pop.length) items.push(pop[pi++]);
      else if(ni<news.length) items.push(news[ni++]);
      else items.push(pop[pi++]);
      gap++;
    }
    // Kurzer Feed (alles geladen): was noch nicht dran war, kommt einmal ans Ende
    if(!more&&items.length) RANG.forEach(t=>{ if(!used[t]&&have(t)&&t!=='ed') put(t); });
    return {items,after};
  }
  const isVid=p=>!!(p&&(p.video||p.vid!==undefined));   // r54: Demo-Videos (vid) zählen auch
  function lists(){ const ft=S.ptopics||S.topics, ok=p=>!ft||ft.includes(p.k);
    if(!S.user&&typeof POSTS!=='undefined') return {ok, pop:[], news:POSTS.filter(ok)};   // r54: Gäste-Vorschau läuft über denselben Algorithmus
    const pop=(S.pop||[]).filter(ok), popIds=new Set(pop.map(p=>p.id));
    return {ok, pop, news:(S.rp||[]).filter(p=>ok(p)&&!popIds.has(p.id))}; }
  const spList=()=>((S.fx&&S.fx.sp)||[]).map(spPost);
  const D54=k=>(window.APLUS_demo54&&window.APLUS_demo54[k])||[];   // r54: Gäste sehen Beispiel-Inhalte an denselben Stellen
  const GX=k=>S.member?((S.fx&&S.fx[k])||[]):D54(k);
  const kvKarten=()=>(S.member&&S.kvMe&&Array.isArray(S.kvMe.karten))?S.kvMe.karten.filter(k=>k&&k.length):(S.member?[]:D54('kv'));
  function vids(){ const L=lists(), seen=new Set(), out=[]; [...L.news,...L.pop].filter(isVid).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))).forEach(p=>{ if(!seen.has(p.id)){ seen.add(p.id); out.push(p); } }); return out; }

  const _fp50=feedPool;
  feedPool=function(){
    const base=_fp50.apply(this,arguments); if(!base&&S.user) return base;
    if(S.fx===undefined&&!S._fxL) fxLoad().then(()=>{ if(route()==='feed'&&!S.player) render(); });
    const L=lists(), mk=typeof mkCards==='function'?mkCards():[], demo=mk.some(c=>c.demo), V=vids();
    const cnt={ edL:spList(), ed:spList().length,
      mk:FE('f_mk')||!S.member?mk.length:0, kv:FE('f_kv')?kvKarten().length:0,
      fo:FE('f_fo')?GX('forum').length:0, job:FE('f_job')?GX('jobs').length:0,
      spot:FE('f_sp')&&(typeof window.APLUS_sp54==='function'?!!window.APLUS_sp54():GX('spot').length)?1:0, vr:FE('f_vr')?Math.ceil(V.length/4):0 };
    const p=plan(L.news.filter(x=>!isVid(x)),L.pop.filter(x=>!isVid(x)),cnt,demo||!S.member,!!S.rpMore);
    S.flAfter=p.after; S.flItems=p.items; return p.items;
  };

  /* ---------- Karten im Feed ---------- */
  const avHtml=(m,sz)=>`<span class="rounded-full overflow-hidden inline-block shrink-0" style="width:${sz}px;height:${sz}px">${m.avatar_url?`<img src="${E(m.avatar_url)}" class="w-full h-full object-cover" loading="lazy" alt="">`:initAv(m.name||'?')}</span>`;
  const vorname=n=>E(String(n||'').split(' ')[0]);
  function kvKarte(k,big){ const ids=k.map(m=>m.id).join(',');
    const fg=big?'color:#fff':'', mu=big?'color:#C9D3E3':'';
    return `<article class="card p-4 kv3"${big?' style="background:transparent;border:0;box-shadow:none"':''} data-fz="kv:${ids}">
      <p class="text-xs uppercase tracking-wider ${big?'':'text-muted'} mb-4" style="${mu}">Kontaktvorschläge</p>
      <div class="grid grid-cols-3 gap-3">${k.map(m=>`<div class="flex flex-col items-center text-center min-w-0">
        <button class="rounded-full" onclick="event.stopPropagation();${big?'closeModal();':''}${S.member?`memberModal(${+m.id})`:`go('login')`}" aria-label="Profil von ${E(m.name)}">${avHtml(m,big?72:60)}</button>
        <span class="text-sm font-semibold mt-2 w-full truncate" style="${fg}">${vorname(m.name)}</span>${(m.stadt||m.bundesland||m.land)?`<span class="text-[11px] w-full truncate" style="${big?mu:'color:rgb(var(--muted))'}">${E(String(m.stadt||m.bundesland||m.land).trim())}</span>`:''}
        <button class="text-xs rounded-full mt-2" style="padding:4px 14px;border:1px solid ${big?'rgba(255,255,255,.35)':'rgb(var(--line))'};${fg}" onclick="event.stopPropagation();${big?'closeModal();':''}${S.member?`memberModal(${+m.id})`:`go('login')`}">Profil</button></div>`).join('')}</div></article>`; }
  function foKarte(f){ return `<article class="card p-4" data-fz="forum:${+f.id}">
      <p class="text-xs uppercase tracking-wider text-muted mb-3">Neu im Forum · ${E(f.kategorie)}</p>
      <div class="flex items-center gap-2 mb-2">${f.member_id?avHtml(f,28):'<span class="w-7 h-7 rounded-full inline-flex items-center justify-center" style="background:#0E1A2B;color:#fff;font:400 12px/1 Bebas Neue,Arial Narrow,sans-serif">SP</span>'}<span class="text-sm">${vorname(f.name)}</span></div>
      ${f.unterthema?`<p class="text-[11px] uppercase tracking-wider text-gold font-semibold mb-1">${E(f.unterthema)}</p>`:''}
      <p class="font-serif text-lg leading-snug mb-3">${E(f.titel)}</p>
      <div class="flex items-center justify-between gap-3"><span class="text-xs text-muted">${+f.antworten?f.antworten+(+f.antworten===1?' Antwort':' Antworten'):'Noch keine Antwort'}</span>
      <button class="btn-gold text-sm" style="padding:7px 16px" onclick="${S.member?`APLUS_foGo(${+f.id},'${E(String(f.kategorie).replace(/'/g,''))}')`:`go('login')`}">Antworten</button></div></article>`; }
  function jobKarte(j){ return `<article class="card p-4" data-fz="job:${+j.id}">
      <p class="text-xs uppercase tracking-wider text-muted mb-2">Neuer Job für dich</p>
      <p class="font-semibold">${E(j.titel)}</p><p class="text-xs text-muted mt-1">${[j.rolle,j.branche,j.region].filter(Boolean).map(E).join(' · ')}</p>
      <div class="flex items-center justify-between gap-3 mt-3"><span class="text-sm text-gold">${E([j.provision,j.fixum&&('+ '+j.fixum)].filter(Boolean).join(' '))}</span>
      <button class="btn-gold text-sm" style="padding:7px 16px" onclick="${S.member?`S.job=${100000+(+j.id)};`:''}go('jobs')">Ansehen</button></div></article>`; }
  function spotKarte(){ const l=(S.fx&&S.fx.spot)||[], m=+((S.fx&&S.fx.spot_monat)||0);
    return `<article class="card p-4"><p class="text-xs uppercase tracking-wider text-muted mb-1"><svg class="ci"><use href="#i-krone"/></svg> Spotlight${m?' · '+MON[m-1]:''}</p>
      <p class="text-xs text-muted mb-3">Die 3 Mitglieder mit den meisten Punkten im letzten Monat</p>
      ${l.map(x=>`<button class="w-full flex items-center gap-3 py-2 border-t border-line text-left first:border-0" onclick="memberModal(${+x.id})">${avHtml(x,36)}<span class="min-w-0 flex-1"><span class="block text-sm font-semibold truncate">${E(x.name)}</span><span class="text-xs text-muted">${E(RANKS[(x.rang||1)-1]||'')}</span></span><span class="text-sm text-gold font-semibold">${(+x.punkte).toLocaleString('de-DE')} P.</span></button>`).join('')}</article>`; }
  function vrKarte(i){ const l=vids().slice(i*4,i*4+4); if(!l.length) return '';
    return `<article class="card p-4"><div class="flex justify-between items-center mb-3"><p style="font-family:Parisienne,cursive;font-weight:400;font-size:30px;line-height:1;margin:-2px 0 -4px">swipees</p>${l.length>2?'<span class="text-xs text-muted">Wischen →</span>':''}</div>
      <div class="flex gap-3 overflow-x-auto" style="scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch">${l.map(p=>`<button class="relative shrink-0 rounded-xl overflow-hidden" style="width:40%;aspect-ratio:9/16;background:#0E1A2B;scroll-snap-align:start" onclick="APLUS_vrOpen(${+p.id})" aria-label="Video von ${E(p.full||p.a)} abspielen">
        ${(p.thumb||(p.vid!==undefined&&typeof VIDS!=='undefined'&&VIDS[p.vid]))?`<img src="${E(p.thumb||VIDS[p.vid])}" class="absolute inset-0 w-full h-full object-cover" loading="lazy" alt="">`:`<video src="${E(p.video)}#t=0.1" class="absolute inset-0 w-full h-full object-cover" muted playsinline preload="metadata"></video>`}
        <span class="absolute inset-x-0 bottom-0 h-1/2" style="background:linear-gradient(transparent,rgba(0,0,0,.7))"></span>
        <span class="text-sm" style="position:absolute;top:8px;right:10px;color:#fff">▶</span><span class="text-xs truncate" style="position:absolute;left:8px;right:8px;bottom:8px;color:#fff;text-align:left;display:block">${p.a}</span></button>`).join('')}</div></article>`; }
  function karte(c){ const x=S.fx||{};
    if(c.t==='mk') return mitmachCard(c.i);
    if(c.t==='kv'){ const k=kvKarten()[c.i]; return k?kvKarte(k):''; }
    if(c.t==='fo'){ const f=GX('forum')[c.i]; return f?foKarte(f):''; }
    if(c.t==='job'){ const j=GX('jobs')[c.i]; return j?jobKarte(j):''; }
    if(c.t==='spot') return typeof window.APLUS_sp54==='function'?window.APLUS_sp54():spotKarte();
    if(c.t==='vr') return vrKarte(c.i);
    return ''; }
  const _mks50=mkSlot;
  mkSlot=function(i,n){
    if(!S.flAfter||S.feedList!==S.flItems&&!(S.feedList&&S.flItems&&S.feedList.length<=S.flItems.length&&S.feedList[0]===S.flItems[0])) return _mks50.apply(this,arguments);
    return (S.flAfter[i]||[]).map(karte).join(''); };

  window.APLUS_foGo=(id,kat)=>{ S.thread=kat; go('forum'); let n=0;
    const t=setInterval(()=>{ const el=document.getElementById('fq'+id); if(el||++n>40){ clearInterval(t); if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); const i=document.getElementById('fin'+id); if(i) setTimeout(()=>i.focus(),400); } } },150); };

  /* ---------- „Schon gezeigt“ merken (Kontakte 4 Wochen Pause, Forum/Job einmal) ---------- */
  const FZ=new Set(), FZQ={kv:new Set(),forum:new Set(),job:new Set()};
  function fzMark(art,ids){ if(!S.member) return; ids.forEach(id=>{ const k=art+':'+id; if(FZ.has(k)) return; FZ.add(k); FZQ[art].add(+id); }); }
  function fzFlush(){ Object.keys(FZQ).forEach(a=>{ const s=FZQ[a]; if(!s.size) return; const ids=[...s]; s.clear(); rpc('feed_gezeigt_setzen',{p_art:a,p_refs:ids}).catch(()=>ids.forEach(i=>s.add(i))); }); }
  setInterval(fzFlush,6000); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') fzFlush(); });
  const fzIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting&&e.intersectionRatio>=.5){ const [a,l]=String(e.target.dataset.fz).split(':'); fzMark(a,l.split(',')); fzIO.unobserve(e.target); } }),{threshold:[.5]}):null;
  function fzScan(){ if(!fzIO) return; document.querySelectorAll('#app [data-fz]:not([data-fzo])').forEach(el=>{ el.dataset.fzo=1; fzIO.observe(el); }); }

  /* ---------- Player: Beiträge, Videos, Mitmach, Kontakte, Salesplace (nur über die Video-Reihe) ---------- */
  function plBuild(startId){
    const L=lists(), all=[...L.news], seen=new Set(all.map(p=>p.id)); L.pop.forEach(p=>{ if(!seen.has(p.id)){ seen.add(p.id); all.push(p); } });
    all.sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));
    let list=all; if(!FE('p_vid')){ const s=all.find(p=>p.id===startId); list=[...(s?[s]:[]),...all.filter(p=>!isVid(p))]; }
    else { const i=list.findIndex(p=>p.id===startId); if(i>0) list=[...list.slice(i),...list.slice(0,i)]; }
    const mk=mkCards(), cnt={edL:spList(),ed:spList().length,mk:FE('p_mk')||!S.member?mk.length:0,kv:FE('p_kv')?kvKarten().length:0,fo:0,job:0,spot:0,vr:0};
    // Start-Video zuerst, danach wie im Feed verteilt
    const first=list[0], p=plan(list.slice(1),[],cnt,mk.some(c=>c.demo)||!S.member,!!S.rpMore);
    const items=first?[first,...p.items]:p.items, after=first?[[],...p.after]:p.after;
    S.plItems=items; S.plAfter=after; S.plStart=startId; return items; }
  window.APLUS_plRebuild=()=>{ const n0=(S.plItems||[]).length, old=S.plItems; plBuild(S.plStart); if(S.plist===old) S.plist=S.plItems; return S.plItems.length>n0; };
  window.APLUS_vrOpen=id=>{ const items=plBuild(id); const i=items.findIndex(p=>p.id===id); S.plist=S.plItems; S.plMk=1; startPlayer(Math.max(0,i)); };
  const plSlides=k=>(S.plAfter[k]||[]).filter(c=>c.t==='mk'||(c.t==='kv'&&kvKarten()[c.i]));
  const _mkPL50=mkPL;
  mkPL=function(base){ if(!S.plMk||!base||base!==S.plItems||!S.plAfter) return _mkPL50.apply(this,arguments);
    const out=[]; base.forEach((p,i)=>{ out.push(p); plSlides(i).forEach(c=>out.push(c.t==='mk'?{mk:1,slot:c.i}:{mk:1,kv3:1,karte:kvKarten()[c.i]})); }); return out; };
  const _mkIdx50=mkIdx;
  mkIdx=function(i){ if(!S.plMk||S.plist!==S.plItems||!S.plAfter) return _mkIdx50.apply(this,arguments);
    let n=i; for(let k=0;k<i;k++) n+=plSlides(k).length; return n; };
  const _dms50=drawMkSlide;
  drawMkSlide=function(p,post){ if(!post||!post.kv3) return _dms50.apply(this,arguments);
    const _mc=mitmachCard; mitmachCard=()=>kvKarte(post.karte,true);
    try{ _dms50.apply(this,arguments); } finally { mitmachCard=_mc; }
    fzMark('kv',(post.karte||[]).map(m=>m.id));
    const t=[...document.querySelectorAll('#modal p')].find(x=>x.textContent.trim()==='Mitmachen'); if(t) t.textContent='Kontakte'; };

  /* ---------- Feed: Antippen eines Beitrags öffnet den Player nicht mehr; Salesplace-Beiträge trotz Themen-Filter ---------- */
  if(typeof PAGES==='object'&&typeof PAGES.feed==='function'){ const _pf50=PAGES.feed;
    PAGES.feed=function(){ const a=S.ptopics, b=S.topics; if(a) S.ptopics=[...a,'Salesplace']; if(b) S.topics=b===a?S.ptopics:[...b,'Salesplace'];
      let h; try{ h=_pf50.apply(this,arguments); } finally { S.ptopics=a; S.topics=b; }
      if(typeof h==='string'&&!S.onePost) h=h.replace(/ cursor-pointer( border-y border-line overflow-hidden") onclick="S\.plist=S\.feedList;S\.plMk=1;startPlayer\(\d+\)"/g,'$1');
      return h; }; }

  /* ---------- Challenge Tag 10: die 4 Mitmach-Karten direkt öffnen (auch wenn im Feed ausgeblendet) ---------- */
  window.APLUS_mk4=()=>{ S.mkAll=true; const l=_mkc50();
    document.getElementById('modal').innerHTML=`<div class="fixed inset-0 z-50 bg-black/70 flex items-start justify-center p-4 overflow-y-auto" onclick="closeModal()"><div class="w-full max-w-[480px] space-y-4 my-6" onclick="event.stopPropagation()">
      <div class="card p-4 flex items-center justify-between"><p class="font-semibold">Die 4 Mitmach-Karten von heute</p><button onclick="closeModal()" class="text-xl text-muted" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
      ${l.map(c=>mkHtml(c)).join('')}</div></div>`; };
  const _cm50=closeModal; closeModal=function(){ if(S.mkAll){ S.mkAll=false; } return _cm50.apply(this,arguments); };
  if(typeof chGo==='function'){ const _cg50=chGo;
    chGo=function(i){ const t=typeof chToday==='function'&&chToday(); const a=t&&t.t&&t.t[i]; if(a&&a.k==='mitmach4') return APLUS_mk4(); return _cg50.apply(this,arguments); }; }

  /* ---------- Einstellungen: Feed & Player anpassen (im Konto gespeichert) ---------- */
  const SW=[['Im Feed',[['f_mk','Mitmach-Karten'],['f_kv','Kontaktvorschläge'],['f_fo','Neue Forum-Fragen'],['f_job','Passende Jobs'],['f_sp','Spotlight des Monats'],['f_vr','Video-Reihe „swipees“']]],
            ['Im Player',[['p_vid','Weitere Videos'],['p_mk','Mitmach-Karten'],['p_kv','Kontaktvorschläge']]]];
  window.APLUS_feSet=async k=>{ S.fe=Object.assign({},S.fe||{}); S.fe[k]=!FE(k); render();
    try{ const j=await rpc('feed_einst_speichern',{p_einst:S.fe}); if(!j||!j.ok) throw 0; if(j.einst) S.fe=j.einst; }catch(e){ alert('Speichern hat nicht geklappt. Bitte versuch es gleich nochmal.'); } };
  function feCard(){ if(!S.member) return '';
    const sw=(k,n)=>{ const on=FE(k); return `<div class="flex items-center justify-between gap-4 py-2"><span class="text-sm">${n}</span><button role="switch" aria-checked="${on}" aria-label="${E(n)}" onclick="APLUS_feSet('${k}')" class="relative rounded-full shrink-0" style="width:44px;height:24px;background:${on?'#087A4B':'rgb(var(--line))'}"><span class="absolute rounded-full bg-white" style="top:4px;width:16px;height:16px;left:${on?'24px':'4px'};transition:left .15s"></span></button></div>`; };
    return `<div class="card p-4 space-y-3" id="feset"><div><p class="font-semibold">Feed & Player anpassen</p><p class="text-xs text-muted">Beiträge der Mitglieder und Salesplace-Beiträge siehst du immer. Den Player öffnest du über die Video-Reihe im Feed. Gilt auf allen deinen Geräten.</p></div>
      ${SW.map(([g,l])=>`<div class="border-t border-line pt-3"><p class="text-xs uppercase tracking-wider text-muted mb-1">${g}</p>${l.map(([k,n])=>sw(k,n)).join('')}</div>`).join('')}</div>`; }
  if(typeof feedSetCard==='function'){ const _fsc=feedSetCard; feedSetCard=function(){ return _fsc.apply(this,arguments)+feCard(); }; }

  /* ---------- Profil: Bundesland / Kanton (freiwillig) ---------- */
  const BL=[['Deutschland',['Baden-Württemberg','Bayern','Berlin','Brandenburg','Bremen','Hamburg','Hessen','Mecklenburg-Vorpommern','Niedersachsen','Nordrhein-Westfalen','Rheinland-Pfalz','Saarland','Sachsen','Sachsen-Anhalt','Schleswig-Holstein','Thüringen']],
    ['Österreich',['Burgenland','Kärnten','Niederösterreich','Oberösterreich','Salzburg','Steiermark','Tirol','Vorarlberg','Wien']],
    ['Schweiz',['Aargau','Appenzell Ausserrhoden','Appenzell Innerrhoden','Basel-Landschaft','Basel-Stadt','Bern','Freiburg','Genf','Glarus','Graubünden','Jura','Luzern','Neuenburg','Nidwalden','Obwalden','Schaffhausen','Schwyz','Solothurn','St. Gallen','Tessin','Thurgau','Uri','Waadt','Wallis','Zug','Zürich']]];
  function fixBl(){ const st=document.getElementById('pfStadt'); if(!st||document.getElementById('pfBl')) return;
    const cur=(S.kvMe&&S.kvMe.bundesland)||(S.fx&&S.fx.bundesland)||'';
    st.closest('label').insertAdjacentHTML('afterend',`<label class="text-xs text-muted">Bundesland / Kanton <span class="opacity-70">(freiwillig)</span><select id="pfBl" class="input text-sm mt-1"><option value="">– keine Angabe –</option>${BL.map(([l,a])=>`<optgroup label="${l}">${a.map(b=>`<option ${b===cur?'selected':''}>${b}</option>`).join('')}</optgroup>`).join('')}</select></label>`);
    const v=document.getElementById('pfVor'); if(v){ const s=v.parentNode.querySelector('.text-muted'); if(s) s.textContent='Für Mitglieder aus deiner Stadt bzw. deinem Bundesland'; } }
  if(typeof saveProfilDb==='function'){ const _spd50=saveProfilDb;
    saveProfilDb=async function(p){ const b=document.getElementById('pfBl'); const r=await _spd50.apply(this,arguments);
      if(b&&p&&('land' in p)){ const j=await rpc('profil_bundesland_speichern',{p_bundesland:b.value}).catch(()=>null); if(!j||!j.ok) throw new Error('Bundesland konnte nicht gespeichert werden.');
        S.kvMe=Object.assign(S.kvMe||{},{bundesland:b.value||null}); if(S.fx) S.fx.bundesland=b.value||null; }
      return r; }; }

  /* ---------- Forum: Hauptthema → Frage → zuletzt das Unterthema (Vorschlag aus dem Text) ---------- */
  const UT=[['Einwände','Kunde zögert, Bedenken, keine Zeit, Partner fragen'],['Preis & Angebot','Preis nennen, Rabatt, Ticket, Angebot'],['Erstgespräch','Bedarfsanalyse, Opener, Einstieg ins Gespräch'],
    ['Abschluss','Closing, Abschlussfrage, Zusage'],['Follow-up','Nachfassen, Kunde meldet sich nicht'],['Kaltakquise','Kaltanruf, Cold Call, Neukunden'],['Setting','Termine legen, Setter, DMs'],
    ['Tools','CRM, Software, KI, Skripte, Vorlagen'],['Routine','Tagesablauf, Struktur, Zeitmanagement'],['Motivation','Mindset, Durchhalten, Nervosität, Rückschläge'],
    ['Karriere','Einstieg, Jobwechsel, Bewerbung, Quereinstieg'],['Provision & Geld','Provision, Verdienst, Fixum'],['Sonstiges','alles andere']];
  const UTW={'Einwände':['einwand','zu teuer','kunde sagt','bedenk','überleg','ueberleg','keine zeit','frau','partner','muss nachdenken'],'Preis & Angebot':['preis','teuer','rabatt','angebot','ticket','kosten'],
    'Erstgespräch':['erstgespräch','bedarfsanalyse','opener','gesprächseinstieg','discovery'],'Abschluss':['abschluss','closing','close','unterschrift','zusage'],
    'Follow-up':['follow','nachfass','meldet sich nicht','ghost'],'Kaltakquise':['kalt','cold','akquise','neukunden'],'Setting':['setting','setter','termin','dm '],
    'Tools':['tool','crm','software','app','skript','vorlage',' ki'],'Routine':['routine','tagesablauf','morgen','struktur','zeitmanagement'],
    'Motivation':['motivation','mindset','aufgeben','durchhalten','angst','nervös','rückschlag'],'Karriere':['karriere','bewerb','quereinst','jobwechsel','einstieg'],'Provision & Geld':['provision','verdien','gehalt','geld','fixum']};
  function utRaten(t){ t=' '+String(t||'').toLowerCase()+' '; let best=null, bn=0; Object.entries(UTW).forEach(([k,w])=>{ const n=w.filter(x=>t.includes(x)).length; if(n>bn){ bn=n; best=k; } }); return best; }
  function utDraw(){ const b=document.getElementById('utChips'); if(!b) return;
    b.innerHTML=UT.map(([n])=>{ const on=S.ut&&S.ut.sel===n; return `<button type="button" onclick="APLUS_utPick('${n}')" class="text-sm px-3 py-1.5 rounded-full border" style="${on?'border-color:#087A4B;background:#087A4B;color:#fff':'border-color:rgb(var(--line))'}">${n}${S.ut&&S.ut.vor===n&&!on?' ✦':''}</button>`; }).join('');
    const k=document.getElementById('utKi'); if(k) k.textContent=S.ut&&S.ut.vor?(S.ut.manual?'Vorschlag: '+S.ut.vor+' ✦':'Vorschlag aus deinem Text: '+S.ut.vor):'Tipp: Schreib zuerst deine Frage, dann schlagen wir ein Unterthema vor.'; }
  window.APLUS_utPick=n=>{ S.ut.sel=n; S.ut.manual=true; utDraw(); const e=document.getElementById('ntErr'); if(e) e.style.display='none'; };
  let utT=null;
  function utVorschlag(){ const f=document.querySelector('#modal form'); if(!f||!f.q) return; const txt=(f.q.value+' '+(f.t?f.t.value:'')).trim(); if(txt.length<8) return;
    const v=utRaten(txt); if(v){ S.ut.vor=v; if(!S.ut.manual) S.ut.sel=v; utDraw(); }
    if(txt.length<15||!S.member||typeof _fetch0!=='function'||S.ut.kiKey===txt) return; S.ut.kiKey=txt; const my=S.ut;
    sesToken().then(tok=>_fetch0(`${SB_URL}/functions/v1/ki-kategorie`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({text:txt,bilder:[],typ:'text',kategorien:UT.map(([n,d])=>({n,d}))})}))
      .then(r=>r.ok?r.json():null).then(j=>{ if(!j||S.ut!==my||!UT.some(([n])=>n===j.kategorie)) return; S.ut.vor=j.kategorie; if(!S.ut.manual) S.ut.sel=j.kategorie; utDraw(); }).catch(()=>{}); }
  if(typeof newThread==='function'){ const _nt50=newThread;
    newThread=function(){ const r=_nt50.apply(this,arguments); if(!S.member) return r;
      try{ const f=document.querySelector('#modal form'); if(!f||!f.cat||!f.q) return r; S.ut={sel:null,vor:null,manual:false};
        const lc=f.cat.closest('label'); if(lc&&lc.firstChild&&lc.firstChild.nodeType===3) lc.firstChild.textContent='Hauptthema';
        const lt=f.t?f.t.closest('label'):f.q.closest('label');
        lt.insertAdjacentHTML('afterend',`<div><p class="text-sm">Unterthema <span class="text-xs text-muted">(kurze Überschrift, wählst du zum Schluss)</span></p><div id="utChips" class="flex flex-wrap gap-2 mt-2"></div><p id="utKi" class="text-xs text-muted mt-2"></p></div>`);
        utDraw(); const on=()=>{ clearTimeout(utT); utT=setTimeout(utVorschlag,700); }; f.q.addEventListener('input',on); if(f.t) f.t.addEventListener('input',on);
      }catch(e){}
      return r; }; }
  if(typeof saveThreadReal==='function'){ const _st50=saveThreadReal;
    saveThreadReal=async function(f){ const ut=S.ut&&S.ut.sel, titel=f&&f.q?f.q.value.trim():'';
      if(S.ut&&!ut&&document.getElementById('utChips')){ const e=document.getElementById('ntErr'); if(e){ e.textContent='Bitte wähle noch ein Unterthema.'; e.style.display='block'; } return; }
      const cat=f&&f.cat?f.cat.value:null; const r=await _st50.apply(this,arguments);
      if(ut&&f&&!f.isConnected){ try{ await rpc('forum_unterthema_setzen',{p_titel:titel,p_unterthema:ut}); }catch(e){} if(cat){ delete S.fl[cat]; } S.ut=null; render(); }
      return r; }; }
  if(typeof threadReal==='function'){ const _tr50=threadReal;
    threadReal=function(){ let h=_tr50.apply(this,arguments); try{ (S.fl[S.thread]||[]).forEach(t=>{ if(!t.unterthema) return; const k=`<div id="fq${t.id}" class="card p-5 mb-3">`;
      h=h.replace(k,k+`<p class="text-[11px] uppercase tracking-wider text-gold font-semibold mb-2">${E(t.unterthema)}</p>`); }); }catch(e){} return h; }; }

  /* ---------- Nach jedem Zeichnen ---------- */
  const _rd50=render; render=function(){ const r=_rd50.apply(this,arguments); try{ fzScan(); fixBl(); }catch(e){} return r; };
  setInterval(()=>{ try{ fzScan(); fixBl(); }catch(e){} },1500);
  try{ if(route()==='feed') render(); }catch(e){}
})();

/* ===== r51 · Block D: Posten oben im Feed, Feed-Reihenfolge, Blockieren, Monatsumsatz im Job, Medaillen-Texte, Beispielprofil ===== */
(function(){
  const E=s=>esc(String(s??'')), $=id=>document.getElementById(id), msg=t=>{ try{ toastMsg(t); }catch(e){ alert(t); } };
  const vn=n=>String(n||'').trim().split(/\s+/)[0]||'';
  const meAv=(px)=>`<span class="rounded-full overflow-hidden shrink-0 inline-block" style="width:${px}px;height:${px}px">${avatar(ME.name)}</span>`;

  /* ---------- 1) Feld „Was gibt's Neues?“ + Fenster mit Bestätigung ---------- */
  const THEMEN=['Erfolg','Learning','Frage','Alltag'];
  let CP=null;
  function cpBox(){ if(!S.member||S.onePost) return '';
    return `<div class="card p-3 flex items-center gap-3" id="cpBox">${meAv(40)}
      <button type="button" class="flex-1 text-left rounded-full border border-line px-4 py-2.5 text-sm text-muted" style="background:rgb(var(--panel))" onclick="APLUS_cpOpen()">Teile etwas als Note …</button>
      <button type="button" class="p-2 text-muted" title="Bild hinzufügen" aria-label="Bild hinzufügen" onclick="APLUS_cpOpen(1)"><svg class="ci"><use href="#i-bild"/></svg></button></div>`; }
  function cpShell(inner){ $('modal').innerHTML=`<div class="cp58 fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onclick="APLUS_cpClose()">
      <div class="card w-full max-w-md p-5 relative max-h-[92vh] overflow-y-auto" onclick="event.stopPropagation()">${inner}</div></div>`; }
  function cpDraw(){ if(!CP) return;
    if(CP.step===2){
      cpShell(`<p class="font-semibold mb-1">Bereit zum Veröffentlichen?</p><p class="text-xs text-muted mb-4">So sehen alle Mitglieder deinen Beitrag. Er ist sofort online.</p>
        <div class="rounded-xl border border-line overflow-hidden"><div class="p-3 flex items-center justify-between gap-2"><span class="inline-flex items-center gap-2">${meAv(32)}<b class="text-sm">${E(vn(ME.name))}</b></span>
          <span class="text-[10px] uppercase tracking-wider text-gold border border-line rounded-full px-2 py-0.5">${E(CP.kat)}</span></div>
          ${CP.prev?`<img src="${CP.prev}" class="w-full block" style="max-height:340px;object-fit:cover">`:''}
          ${CP.voll||CP.text?`<p class="p-3 text-sm" style="overflow-wrap:anywhere">${typeof htHtml==='function'?htHtml(CP.voll||CP.text):E(CP.text)}</p>`:''}</div>
        <p id="cpErr" class="text-sm mt-3" style="color:#e5484d;min-height:1em"></p>
        <div class="grid grid-cols-2 gap-2 mt-1"><button type="button" class="btn-ghost" onclick="APLUS_cpBack()">Zurück</button>
          <button type="button" class="btn-gold" id="cpGo" onclick="APLUS_cpPost(this)">Jetzt veröffentlichen</button></div>`);
      return; }
    cpShell(`<div class="flex items-center justify-between mb-3"><span class="inline-flex items-center gap-2">${meAv(36)}<b>${E(vn(ME.name))}</b></span>
        <button type="button" class="text-muted text-xl" onclick="APLUS_cpClose()" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
      <textarea id="cpT" maxlength="1000" class="input text-sm w-full" style="min-height:130px" placeholder="Teile etwas als Note …" oninput="APLUS_cpIn(this)">${E(CP.text)}</textarea>
      <div class="flex justify-end text-[11px] text-muted mt-1"><span id="cpN">${CP.text.length} / 1000</span></div>
      ${CP.prev?`<div class="relative mt-2"><img src="${CP.prev}" class="w-full rounded-xl block" style="max-height:260px;object-fit:cover"><button type="button" onclick="APLUS_cpNoImg()" class="absolute top-2 right-2 rounded-full px-2 py-1 text-xs" style="background:rgba(0,0,0,.7);color:#fff" aria-label="Bild entfernen">✕</button></div>`:''}
      <div class="mt-3">${window.R96_cpKarte?R96_cpKarte():''}</div><p class="text-xs text-muted mt-3 mb-2">Kategorie</p>${katField('cpK',CP.kat||'',{cb:"APLUS_cpKatIn(this.value)",top:['Erfolg','Learning','Frage','Alltag','Tipp','Mindset']})}
      <p id="cpErr" class="text-sm mt-3" style="color:#e5484d;min-height:1em"></p>
      <div class="flex items-center justify-between gap-3 mt-1">
        <label class="btn-ghost text-sm cursor-pointer inline-flex items-center gap-1.5"><svg class="ci"><use href="#i-bild"/></svg> ${CP.prev?'Anderes Bild':'Bild'}<input id="cpF" type="file" accept="image/*" class="hidden" onchange="APLUS_cpImg(this)"></label>
        <span class="flex gap-2">${window.R96_cpV?R96_cpV():''}<button type="button" class="btn-gold" id="cpWe" onclick="APLUS_cpNext()">Weiter</button></span></div>
      <p class="text-[11px] text-muted mt-3">Höchstens 2 Beiträge pro Tag. Bitte keine Kontaktdaten, keine Werbung und keine KI-Beiträge.</p>`);
    const t=$('cpT'); if(t){ t.focus(); t.setSelectionRange(t.value.length,t.value.length); } }
  window.APLUS_cpOpen=function(img){ if(!S.member){ go('login'); return; } if(!CP&&window.R96_cpNeu) R96_cpNeu(); CP=CP||{text:'',kat:'',file:null,prev:null,step:1}; CP.step=1; cpDraw();
    if(img){ const f=$('cpF'); if(f) f.click(); } };
  window.APLUS_cpClose=function(){ if(CP&&CP.step===1&&(CP.text.trim()||CP.file)&&!confirm('Entwurf verwerfen?')) return; if(CP&&CP.prev) URL.revokeObjectURL(CP.prev); CP=null; $('modal').innerHTML=''; };
  window.APLUS_cpIn=function(t){ CP.text=t.value; const n=$('cpN'); if(n) n.textContent=t.value.length+' / 1000'; };
  window.APLUS_cpKat=function(k){ CP.kat=kwNorm(k); cpDraw(); };
  window.APLUS_cpKatIn=function(v){ if(CP) CP.kat=kwNorm(v); };  // r59: Kategorie frei eintippen
  window.APLUS_cpImg=function(inp){ const f=inp.files&&inp.files[0]; if(!f) return;
    if(!/^image\//.test(f.type)){ const e=$('cpErr'); if(e) e.textContent='Bitte ein Bild auswählen.'; return; }
    if(f.size>15*1024*1024){ const e=$('cpErr'); if(e) e.textContent='Das Bild ist größer als 15 MB.'; return; }
    if(CP.prev) URL.revokeObjectURL(CP.prev); CP.file=f; CP.prev=URL.createObjectURL(f); cpDraw(); };
  window.APLUS_cpNoImg=function(){ if(CP.prev) URL.revokeObjectURL(CP.prev); CP.file=null; CP.prev=null; cpDraw(); };
  window.APLUS_cpNext=function(){ const e=$('cpErr'); CP.text=($('cpT')||{}).value||CP.text;
    if(!CP.text.trim()&&!CP.file){ e.textContent='Schreib etwas oder füge ein Bild hinzu.'; return; }
    CP.kat=kwNorm((($('cpK')||{}).value)||CP.kat); if(!CP.kat||CP.kat.length<2){ e.textContent='Bitte tipp eine Kategorie ein, z. B. Erfolg.'; return; }
    CP.text=CP.text.trim(); const h=window.R96_cpFertig?R96_cpFertig(CP.text):{text:CP.text}; if(h.err){ e.textContent=h.err; return; } CP.voll=h.text; CP.step=2; cpDraw(); };
  window.APLUS_cpBack=function(){ CP.step=1; cpDraw(); };
  window.APLUS_cpPost=async function(b){ if(!CP||CP.busy) return; CP.busy=1; const e=$('cpErr'); b.disabled=true; b.textContent=CP.file?'Lädt hoch … 0 %':'Wird veröffentlicht …';
    try{ let url=null; if(CP.file) url=await upload(CP.file,pr=>{ b.textContent='Lädt hoch … '+Math.round(pr*100)+' %'; });
      const j=await rpc('post_neu',{p_kategorie:CP.kat,p_text:CP.voll||CP.text,p_media_url:url,p_media_typ:url?'bild':null});
      if(!j||!j.ok) throw new Error(j&&j.grund==='limit'?APLUS_limTxt(j):j&&j.grund==='kategorie'?'Dieses Thema ist noch nicht freigeschaltet. Bitte versuch es später noch einmal.':'Veröffentlichen hat nicht geklappt. Bitte versuch es noch einmal.');
      if(CP.prev) URL.revokeObjectURL(CP.prev); CP=null; $('modal').innerHTML=''; S.myPosts=null; try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(x){}
      await feedLoad(); msg('Note geteilt ✓');
    }catch(x){ CP.busy=0; b.disabled=false; b.textContent='Jetzt veröffentlichen'; if(e) e.textContent=x.message||'Veröffentlichen hat nicht geklappt.'; } };

  /* ---------- 2) Feed-Reihenfolge: Gefolgte + Entdecken (Server) ---------- */
  const _rpc51=rpc;
  rpc=async function(fn,body){
    if(fn==='feed_laden'&&S.member&&body&&body.p_member==null&&!S.onePost){
      const more=!!body.p_vor, have=new Set((more?(S.rp||[]):[]).map(p=>p.rid));
      const r=await _rpc51.call(this,'feed_mix',{p_offset:more?(S.rp||[]).length:0,p_limit:body.p_limit||20,p_kats:body.p_kats||null});
      return Array.isArray(r)?r.filter(p=>!have.has(p.id)):r;
    }
    const r=await _rpc51.apply(this,arguments);
    if(fn==='profil_laden'&&body&&r){ S.pl51=S.pl51||{}; S.pl51[+body.p_member]=r; }
    if((fn==='chat_starten'||fn==='kommentar_neu'||fn==='kommentar_antwort')&&r&&r.grund==='blockiert') throw new Error('Das geht nicht: Ihr habt euch blockiert.');
    return r;
  };

  /* ---------- 3) Blockieren ---------- */
  window.APLUS_blk=async function(mid,name){ if(!S.member) return;
    const n=vn(name)||'dieses Mitglied';
    if(!confirm(`${n} blockieren?\n\nIhr seht euch dann gegenseitig nicht mehr: keine Beiträge, Moments, Kommentare, Forum-Beiträge, Nachrichten und Vorschläge. ${n} erfährt davon nichts. Aufheben kannst du das jederzeit in den Einstellungen unter „Blockiert“.`)) return;
    try{ const j=await rpc('block_umschalten',{p_member:+mid}); if(!j||!j.ok) throw 0;
      if(j.blockiert===false){ await rpc('block_umschalten',{p_member:+mid}); }
      S.rp=(S.rp||[]).filter(p=>+p.mid!==+mid); if(Array.isArray(S.kv)) S.kv=S.kv.filter(m=>+m.id!==+mid); S.bl51=null; if(window.APLUS_blkNeu) APLUS_blkNeu(+mid);
      try{ closeSheet(); }catch(e){} try{ closeModal(); }catch(e){} render(); msg(n+' ist blockiert.'); feedLoad();
    }catch(e){ msg('Blockieren hat nicht geklappt. Bitte versuch es noch einmal.'); } };
  window.APLUS_unblk=async function(mid,btn){ if(btn) btn.disabled=true;
    try{ const j=await rpc('block_umschalten',{p_member:+mid}); if(!j||!j.ok) throw 0; if(j.blockiert===true) await rpc('block_umschalten',{p_member:+mid});
      S.bl51=null; if(window.APLUS_blkNeu) APLUS_blkNeu(+mid); msg('Blockierung aufgehoben'); try{ closeModal(); }catch(e){} render(); feedLoad();
    }catch(e){ if(btn) btn.disabled=false; msg('Aufheben hat nicht geklappt.'); } };
  window.APLUS_postMenu=function(id){ const p=(S.feedList||S.rp||[]).find(x=>x.id===id)||(S.rp||[]).find(x=>x.id===id); if(!p) return;
    sheet(`<div class="flex justify-between items-center"><p class="font-semibold">Beitrag von ${E(vn(p.full||p.a))}</p><button onclick="closeSheet()" class="text-muted text-xl"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
      <div class="mt-3 space-y-2"><button class="btn-ghost w-full text-left" onclick="closeSheet();reportPost(${id})"><svg class="ci"><use href="#i-hinweis"/></svg> Beitrag melden</button>
      <button class="btn-ghost w-full text-left" style="color:#e5484d" onclick="APLUS_blk(${+p.mid},'${E(String(p.full||p.a).replace(/'/g,''))}')"><svg class="ci"><use href="#i-verboten"/></svg> ${E(vn(p.full||p.a))} blockieren</button></div>`); };
  function decoFeed(){ if(!S.member||route()!=='feed') return;
    document.querySelectorAll('#app article.card').forEach(a=>{ if(a.dataset.bm51) return; const b=a.querySelector('[onclick*="toggleLike("]'); if(!b) return;
      const m=(b.getAttribute('onclick')||'').match(/toggleLike\((\d+),/); if(!m) return; a.dataset.bm51='1'; const id=+m[1];
      const p=(S.feedList||[]).find(x=>x.id===id)||(S.rp||[]).find(x=>x.id===id); if(!p||!p.real||p.mine) return;
      const head=a.firstElementChild, right=head&&head.lastElementChild; if(!right) return;
      right.insertAdjacentHTML('beforeend',`<button type="button" class="text-muted px-1" style="font-size:18px;line-height:1" title="Mehr" aria-label="Mehr Optionen" onclick="event.stopPropagation();APLUS_postMenu(${id})">⋯</button>`); }); }
  // Profil-Fenster: Melden / Blockieren bzw. Blockierung aufheben
  if(typeof memberModal==='function'){ const _mm51=memberModal;
    memberModal=async function(mid){ const r=await _mm51.apply(this,arguments);
      try{ if(!S.member||+mid===+S.member.id) return r; const p=(S.pl51||{})[+mid]; const box=document.querySelector('#modal .card'); if(!p||!box||box.querySelector('[data-blk51]')) return r;
        const n=vn(p.name);
        if(p.blockiert){ box.querySelectorAll('#mmBtn,[onclick^="startChat"]').forEach(x=>x.style.display='none');
          box.insertAdjacentHTML('afterbegin',`<div data-blk51 class="rounded-xl p-3 mb-3 text-sm" style="background:rgba(229,72,77,.08);border:1px solid rgba(229,72,77,.35)">Du hast ${E(n)} blockiert. Ihr seht euch gegenseitig nicht. <button class="text-gold underline" onclick="APLUS_unblk(${+mid},this)">Aufheben</button></div>`); }
        else box.insertAdjacentHTML('beforeend',`<div data-blk51 class="flex justify-center gap-5 mt-4 text-xs text-muted"><button onclick="mReport('member',${+mid},'dieses Profil')">Profil melden</button><button onclick="APLUS_blk(${+mid},'${E(String(p.name).replace(/'/g,''))}')">${E(n)} blockieren</button></div>`);
      }catch(e){} return r; }; }
  // Einstellungen: Liste „Blockiert“
  function blkCard(){ if(!S.member) return '';
    if(S.bl51===undefined||S.bl51===null){ if(!S._bl51L){ S._bl51L=1; rpc('blockiert_liste',{}).then(l=>{ S.bl51=Array.isArray(l)?l:[]; }).catch(()=>{ S.bl51=[]; }).finally(()=>{ S._bl51L=0; if(route()==='einstellungen'&&S.setSub==='blockiert') render(); }); } }
    const l=S.bl51||[];
    return `<div class="card p-4"><p class="font-semibold mb-1">Blockiert</p><p class="text-xs text-muted mb-2">Mit blockierten Mitgliedern seht ihr euch gegenseitig nicht: keine Beiträge, Kommentare, Nachrichten oder Vorschläge.</p>
      ${S.bl51==null?'<p class="text-sm text-muted">Lädt …</p>':l.length?l.map(m=>`<div class="flex items-center justify-between gap-3 py-2 border-t border-line"><span class="inline-flex items-center gap-2 min-w-0"><span class="w-8 h-8 rounded-full overflow-hidden shrink-0">${m.avatar_url?`<img src="${E(m.avatar_url)}" class="w-full h-full object-cover">`:initAv(m.name)}</span><span class="text-sm truncate">${E(m.name)}</span></span><button class="btn-ghost text-xs" onclick="APLUS_unblk(${+m.id},this)">Aufheben</button></div>`).join(''):'<p class="text-sm text-muted">Du hast niemanden blockiert.</p>'}</div>`; }
  if(typeof notifCard==='function'){ const _nc51=notifCard; notifCard=function(){ return _nc51.apply(this,arguments)+blkCard(); }; }

  /* ---------- 4) Job: „Angestrebter Monatsumsatz“ ---------- */
  S.ums51={};
  fetch(`${SB_URL}/rest/v1/jobs_public?select=id,umsatz_ziel`,{headers:{apikey:SB_KEY}}).then(r=>r.ok?r.json():[]).then(l=>{ (l||[]).forEach(x=>{ if(x.umsatz_ziel) S.ums51[100000+x.id]=x.umsatz_ziel; }); if(route()==='jobs') render(); }).catch(()=>{});
  if(typeof jobDetail==='function'){ const _jd51=jobDetail;
    jobDetail=function(j){ let h=_jd51.apply(this,arguments); const u=j&&S.ums51[j.id];
      if(u){ const fact=`<div class="rounded-xl px-3 py-2.5 border border-line" style="background:rgb(var(--panel))"><p class="text-[10px] uppercase tracking-wider text-muted">Angestrebter Monatsumsatz</p><p class="text-sm font-semibold mt-0.5 leading-snug">${E(u)}</p></div>`;
        const k='<div class="grid grid-cols-2 gap-2 mt-3">'; h=h.includes(k)?h.replace(k,k+fact):h; }
      return h; }; }

  /* ---------- 5) Medaillen- und Abzeichen-Texte ---------- */
  try{ const set=(n,t)=>{ const m=MEDALS.find(x=>x[0]===n); if(m) m[1]=t; };
    set('Top-Beitrag','Ein Beitrag, den 25 % aller Mitglieder geliked haben'); set('Sozialisiert','5 Mitglieder im Monat bewertet (1 pro Tag zählt)');
    set('Lernstunde','12 Morgen-Calls (ab 5 Min.) oder 3 Livevorträge (ab 15 Min.) im Monat');
    BADGES.forEach(g=>g[1].forEach(b=>{ if(b[0]==='Helping Hand') b[1]='Ein Verbesserungsvorschlag, den Salesplace umsetzt'; })); }catch(e){}

  /* ---------- 6) Beispielprofil vor der Anmeldung (keine echte Person) ---------- */
  const DEMO={ name:'David', rank:'Rainmaker', role:'Closer', years:7, country:'Deutschland', langs:'DE, EN', bio:'High-Ticket Closer für Coaching & B2B-Software · Remote · Fokus auf ehrliche Gespräche statt Druck', followers:1284, following:211, rating:4.9,
    badges:['Day One','Premium','Verified','High-Ticket','Hired via Salesplace','Challenger'],
    medals:[['Dranbleiber',6],['Creator',4],['Kommentator',5],['Helfer',3],['Lernstunde',4],['Top-Beitrag',2],['Punktejäger',3],['Vermittelt',2],['Erfolgsnachweis',3]] };
  function demoMe(){ if(S.user) return; Object.assign(ME,DEMO,{badges:DEMO.badges.slice(),medals:DEMO.medals.map(m=>m.slice())}); S.badgesShown=DEMO.badges.slice(0,5); }
  const NW_DEMO=[['Provisionsabrechnungen','12 Monate, geprüft'],['High-Ticket-Abschluss','ab 5.000 €, geprüft'],['Ausbildungszertifikat','geprüft'],['Identität','Ausweis geprüft']];
  if(PAGES&&typeof PAGES.profile==='function'){ const _pp51=PAGES.profile;
    PAGES.profile=function(){ demoMe(); let h=_pp51.apply(this,arguments);
      if(!S.user){ const k='<div class="mt-7"><p class="text-xs uppercase tracking-wider text-muted mb-3">Abzeichen und Medaillen</p>';
        const nw=`<div class="mt-7"><p class="text-xs uppercase tracking-wider text-muted mb-3">Geprüfte Nachweise</p><div class="grid grid-cols-2 gap-2">${NW_DEMO.map(([t,d])=>`<div class="rounded-xl border border-line p-3" style="background:rgb(var(--panel))"><p class="text-sm font-semibold"><svg class="ci" style="color:#087A4B"><use href="#i-erledigt"/></svg> ${t}</p><p class="text-xs text-muted mt-0.5">${d}</p></div>`).join('')}</div></div>`;
        /* r58: keine Nachweise im Profil anzeigen */ }
      return h; }; }
  demoMe();

  /* ---------- Feed: Feld oben + „⋯“ an Beiträgen ---------- */
  if(PAGES&&typeof PAGES.feed==='function'){ const _pf51=PAGES.feed;
    PAGES.feed=function(){ const h=_pf51.apply(this,arguments); const k='<section class="w-full max-w-[480px] py-6 space-y-6">';
      return h.includes(k)?h.replace(k,k+cpBox()):h; }; }
  const _rd51=render; render=function(){ const r=_rd51.apply(this,arguments); try{ decoFeed(); }catch(e){} return r; };
  setInterval(()=>{ try{ decoFeed(); }catch(e){} },1500);
  try{ if(route()==='feed'||route()==='profile') render(); }catch(e){}
})();

/* ===== r51b · Bestätigungs-Mail: Vorname, Abo und Einladung mitschicken (für die passende Anrede) ===== */
(function(){
  if(typeof authCall!=='function') return; const _ac=authCall;
  authCall=function(path,body){
    try{ if(path==='signup'&&body){ const d=Object.assign({},body.data||{}); const v=S.invite&&S.invite.st==='ok'?S.invite:null;
        if(v){ if(!d.name&&v.name) d.name=v.name; d.einladung=v.token; if(v.abo) d.abo=v.abo; }
        if(d.name&&!d.vorname) d.vorname=String(d.name).trim().split(/\s+/)[0];
        body=Object.assign({},body,{data:d}); } }catch(e){}
    return _ac.call(this,path,body);
  };
  // Abo aus der Einladung merken (member_einladung liefert es mit)
  if(S.invite&&typeof rpc==='function') rpc('member_einladung',{p_token:S.invite.token}).then(j=>{ if(j&&j.ok&&S.invite) S.invite.abo=j.abo; }).catch(()=>{});
})();

/* ===== r51c · Helping Hand: neuer Text auch in der Abzeichen-Galerie ===== */
(function(){
  const P=[['3 Verbesserungsvorschläge für Salesplace gegeben','Ein Verbesserungsvorschlag, den Salesplace umsetzt'],['Aktives Premium-Abo','Aktives Premium']];
  function fix(){ const r=document.body, t=r&&r.textContent||''; const X=P.filter(p=>t.includes(p[0])); if(!X.length) return;
    const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)?2:1}); let n; while((n=w.nextNode())) for(const [a,b] of X) if(n.nodeValue.includes(a)) n.nodeValue=n.nodeValue.split(a).join(b); }
  const _rd=render; render=function(){ const x=_rd.apply(this,arguments); try{ fix(); }catch(e){} return x; };
  setInterval(()=>{ try{ fix(); }catch(e){} },1500);
})();

/* ===== r52 · Block E: Mitglieder werben (30 € je Mitglied), Support, „Trained by [Name]“, Abzeichen-Texte ===== */
(function(){
  const E=s=>esc(String(s??'')), $=id=>document.getElementById(id), msg=t=>{ try{ toastMsg(t); }catch(e){ alert(t); } };
  const dt=x=>{ const d=new Date(x); return isNaN(d)?'':d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}); };
  function shell(inner){ $('modal').innerHTML=`<div class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onclick="APLUS_m52Close()">
      <div class="card w-full max-w-md p-5 relative max-h-[92vh] overflow-y-auto" onclick="event.stopPropagation()">${inner}</div></div>`; }
  window.APLUS_m52Close=function(){ $('modal').innerHTML=''; };

  /* ---------- 1) Abzeichen- und Medaillen-Texte ---------- */
  try{ BADGES.forEach(g=>g[1].forEach(b=>{ if(b[0]==='Recruiter') b[1]='3 Mitglieder geworben und die erste Prämie eingefordert'; }));
    const m=MEDALS.find(x=>x[0]==='Werber'); if(m) m[1]='Das erste zahlende Mitglied über den eigenen Einladungslink geworben'; }catch(e){}
  const TX=[['3 Member über deinen Einladungslink geworben','3 Mitglieder geworben und die erste Prämie eingefordert'],['3 Member geworben','Erste Werbeprämie eingefordert'],
    ['Je 3 geworbene Mitglieder','Das erste zahlende Mitglied über den eigenen Einladungslink geworben'],['Jede weitere eingeforderte Werbeprämie (3 geworbene Mitglieder)','Das erste zahlende Mitglied über den eigenen Einladungslink geworben']];
  function fixTx(){ [$('app')||document.body,$('modal')].forEach(r=>{ if(!r) return; const all=r.textContent||''; if(!TX.some(([a])=>all.includes(a))) return;
    const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ let v=n.nodeValue; TX.forEach(([a,b])=>{ if(v.includes(a)) v=v.split(a).join(b); }); if(v!==n.nodeValue) n.nodeValue=v; } }); }

  /* ---------- 2) „Trained by [Name]“ je Mitglied (Name trägt Elias beim Freigeben ein) ---------- */
  let AN=null, CTX=null;
  function anLoad(){ if(AN||!S.user||typeof rpc!=='function') return; AN={}; rpc('ausbilder_namen').then(j=>{ AN=j||{}; if(Object.keys(AN).length) try{ render(); }catch(e){} }).catch(()=>{}); }
  try{ AUSB=function(){ return ''; }; }catch(e){}
  try{ const _bi=badgeIcon; badgeIcon=function(b,act){ const m=/openMedalsFor\((\d+)\)/.exec(act||''); CTX=m?+m[1]:(S.member&&S.member.id); try{ return _bi.apply(this,arguments); } finally{ CTX=null; } }; }catch(e){}
  try{ const _om=openMedals; openMedals=function(){ CTX=S.member&&S.member.id; try{ return _om.apply(this,arguments); } finally{ CTX=null; } }; }catch(e){}
  try{ const _omf=openMedalsFor; openMedalsFor=function(mid){ CTX=+mid; try{ return _omf.apply(this,arguments); } finally{ CTX=null; } }; }catch(e){}
  try{ const _an=abzName; abzName=function(b){ if(b==='Trained by …'&&CTX!=null&&AN&&AN[CTX]) return E('Trained by '+AN[CTX]); return _an.apply(this,arguments); }; }catch(e){}

  /* ---------- 3) Mitglieder werben ---------- */
  /* r84: Es zählt der zuletzt angeklickte Link, entweder der eines Partners oder der eines Mitglieds */
  try{ const u=new URLSearchParams(location.search), q=u.get('ref'), M=/^m\d{1,12}$/i;
    if(/^\d{1,6}$/.test(u.get('partner')||'')){ if(M.test(localStorage.getItem('ch_ref')||'')) localStorage.removeItem('ch_ref'); }
    else if(q&&M.test(q)){ localStorage.setItem('ch_ref',q.toLowerCase()); localStorage.removeItem('ch_partner'); localStorage.removeItem('ch_partner_at'); } }catch(e){}
  function refSend(){ try{ if(!S.member||S.member.partner||typeof rpc!=='function') return; const c=(localStorage.getItem('ch_ref')||'').toLowerCase();
    if(!/^m\d{1,12}$/.test(c)||localStorage.getItem('ch_ref_done')===c) return; localStorage.setItem('ch_ref_done',c);
    rpc('werben_zuordnen',{p_code:c}).catch(()=>{}); }catch(e){} }
  let WB=null;
  function wbLoad(force){ if(!S.member||typeof rpc!=='function') return; if(WB&&!force) return; WB=WB||{lade:1};
    rpc('werben_status').then(j=>{ WB=j||{}; if(route()==='einstellungen') render(); }).catch(()=>{ WB={fehler:1}; }); }
  function wbCard(){
    const w=WB||{}, link=inviteLink(), g=+w.geworben||0, r=+w.reif||0, o=+w.offen||0, A=w.anforderungen||[];
    const ST={neu:'wird bearbeitet',erledigt:'erledigt'};
    return `<div class="card p-4"><p class="font-semibold mb-1">Member einladen</p><p class="text-xs text-muted mb-3">Für jedes Mitglied, das über deinen Link kommt und mindestens 6 Monate Plus oder Premium bezahlt, bekommst du <b>30&nbsp;€</b>. Sobald 3 geworbene Mitglieder je mindestens 6 Monate Plus oder Premium bezahlt haben, kannst du hier deine Prämie einfordern: <b>90&nbsp;€ Auszahlung</b> oder <b>6 Monate Premium</b>. Für dein erstes zahlendes Mitglied bekommst du die Medaille „Werber“, mit der ersten Prämie das Abzeichen „Recruiter“.</p>
      <div class="flex gap-2"><input id="invLink" readonly value="${E(link)}" onclick="this.select()" class="flex-1 min-w-0 rounded-lg border border-line bg-panel px-3 py-2 text-sm"><button onclick="copyInvite(this)" class="btn-gold text-sm whitespace-nowrap">Kopieren</button></div>
      <div class="flex items-center justify-between gap-3 mt-3 flex-wrap"><a class="btn-ghost text-sm" onclick="try{chEv('einladen')}catch(e){}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Schau dir Salesplace an, die Plattform für Closer, Setter und Vertriebler. Hier ist mein Einladungslink: '+link)}">Per WhatsApp teilen</a>
        <span class="text-xs text-muted">${w.lade?'Lädt …':`Bisher geworben: <b>${g}</b>${o?` · für die nächste Prämie: <b>${Math.min(r,3)} von 3</b> bereit`:''}`}</span></div>
      ${r>=3?`<button onclick="APLUS_wbAsk()" class="w-full mt-3 rounded-xl py-3 font-semibold text-white" style="background:#087A4B">Einfordern</button>`:''}
      ${w.premium_bis?`<p class="text-xs mt-3" style="color:#087A4B">Premium aus deiner Prämie bis ${dt(w.premium_bis)}</p>`:''}
      ${A.length?`<div class="mt-3 border-t border-line pt-2">${A.map(a=>`<div class="flex justify-between text-xs py-1"><span>${dt(a.at)} · ${a.art==='premium'?'6 Monate Premium':'Auszahlung '+(+a.betrag||90)+' €'}</span><span class="${a.status==='erledigt'?'':'text-muted'}" style="${a.status==='erledigt'?'color:#087A4B':''}">${ST[a.status]||E(a.status)}</span></div>`).join('')}</div>`:''}</div>`;
  }
  window.APLUS_wbAsk=function(){ shell(`<h3 class="font-serif text-xl mb-1">Prämie einfordern</h3><p class="text-sm text-muted mb-4">3 deiner geworbenen Mitglieder haben je mindestens 6 Monate Plus oder Premium bezahlt. Wie möchtest du deine Prämie haben?</p>
      <div class="space-y-2"><button class="w-full rounded-xl border border-line p-4 text-left" onclick="APLUS_wbGo('auszahlung',this)"><b>Auszahlung · 90 €</b><span class="block text-xs text-muted mt-1">Wir melden uns bei dir wegen der Überweisung.</span></button>
      <button class="w-full rounded-xl border border-line p-4 text-left" onclick="APLUS_wbGo('premium',this)"><b>6 Monate Premium</b><span class="block text-xs text-muted mt-1">Ein halbes Jahr alles freigeschaltet.</span></button></div>
      <button class="btn-ghost w-full mt-3" onclick="APLUS_m52Close()">Abbrechen</button>`); };
  window.APLUS_wbGo=async function(art,b){ document.querySelectorAll('#modal button').forEach(x=>x.disabled=true);
    try{ const j=await rpc('werben_einfordern',{p_art:art});
      if(!j||!j.ok) throw new Error(j&&j.grund==='zu_wenig'?'Gerade sind noch keine 3 geworbenen Mitglieder bereit.':'Das hat nicht geklappt. Bitte versuch es später noch einmal.');
      APLUS_m52Close(); msg(j.recruiter?'🎉 Eingefordert! Du hast das Abzeichen „Recruiter“ bekommen. Wir melden uns bei dir.':'🎉 Eingefordert! Wir melden uns bei dir.');
      WB=null; wbLoad(true); try{ if(typeof mbLoad==='function') mbLoad(); }catch(e){}
    }catch(e){ document.querySelectorAll('#modal button').forEach(x=>x.disabled=false); msg('⚠️ '+e.message); } };

  /* ---------- 4) Support ---------- */
  let TK=null;
  const KAT=[['Verbesserungsvorschlag','Verbesserungsvorschlag'],['Technischer Defekt','Technischer Defekt'],['Zahlung','Zahlung'],['Mitglied','Mitglied (z. B. Verhalten eines Mitglieds)'],['Sonstiges','Sonstiges']];
  window.APLUS_supCard=function(){
    if(!S.member) return '<div class="card p-4 text-sm text-muted">Melde dich an, um uns zu schreiben.</div>';
    if(TK===null&&typeof rpc==='function'){ TK=undefined; rpc('meine_tickets').then(j=>{ TK=j||[]; if(route()==='einstellungen') render(); }).catch(()=>{ TK=[]; }); }
    const SL={offen:['Offen',''],wartet:['Beantwortet','color:#087A4B'],'gelöst':['Erledigt','color:#087A4B']};
    const L=Array.isArray(TK)?TK:[];
    return `<div class="card p-4"><p class="font-semibold mb-1">Support</p><p class="text-xs text-muted mb-3">Schreib uns, was dir auffällt, was nicht funktioniert oder was du dir wünschst. Wir melden uns bei dir per Mail. Gute Verbesserungsvorschläge, die wir umsetzen, bringen dir das Abzeichen „Helping Hand“.</p>
      <label class="text-xs text-muted" for="supK">Worum geht es?</label>
      <select id="supK" class="w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm mt-1 mb-3">${KAT.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>
      <label class="text-xs text-muted" for="supT">Deine Nachricht</label>
      <textarea id="supT" rows="5" maxlength="2000" placeholder="Beschreib kurz dein Anliegen …" class="w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm mt-1"></textarea>
      <button onclick="APLUS_supSend(this)" class="btn-gold w-full mt-3">Absenden</button></div>
      ${L.length?`<div class="card p-4"><p class="font-semibold mb-2">Deine Anfragen</p>${L.map(t=>{ const s=SL[t.status]||[E(t.status),'']; const an=(t.messages||[]).filter(m=>m&&m.me);
        return `<div class="py-2 border-t border-line first:border-0"><div class="flex justify-between text-xs"><span><b>${E(t.kategorie||'Anfrage')}</b> · ${dt(t.at)}</span><span style="${s[1]}">${s[0]}</span></div>
          ${an.map(m=>`<p class="text-sm mt-1" style="white-space:pre-wrap"><span class="text-xs text-muted">Antwort von Salesplace:</span><br>${E(m.t)}</p>`).join('')}</div>`; }).join('')}</div>`:''}`;
  };
  window.APLUS_supSend=async function(b){ const k=$('supK').value, t=($('supT').value||'').trim();
    if(t.length<10){ msg('Bitte schreib ein paar Worte mehr (mindestens 10 Zeichen).'); return; }
    b.disabled=true;
    try{ const j=await rpc('ticket_erstellen',{p_kategorie:k,p_text:t});
      if(!j||!j.ok) throw new Error(j&&j.grund==='limit_vorschlag'?'Du kannst höchstens 3 Vorschläge am Tag schicken. Bitte schick uns den nächsten morgen.':j&&j.grund==='limit'?'Du hast heute schon 5 Anfragen geschickt. Bitte schreib uns morgen wieder.':'Senden hat nicht geklappt. Bitte versuch es später noch einmal.');
      msg('✓ Danke! Deine Anfrage ist bei uns angekommen.'); TK=null; render();
    }catch(e){ b.disabled=false; msg('⚠️ '+e.message); } };

  /* ---------- Einhängen ---------- */
  if(PAGES&&typeof PAGES.einstellungen==='function'){ const _pe52=PAGES.einstellungen;
    PAGES.einstellungen=function(){ let h=_pe52.apply(this,arguments);
      const re=/<div class="card p-4"><p class="font-semibold mb-1">Member einladen<\/p>[\s\S]*?von 3<\/b><\/span><\/div><\/div>/;
      if(re.test(h)){ if(S.member&&!S.member.partner) wbLoad(); h=h.replace(re,()=>wbCard()); }
      return h; }; }
  const _rd52=render; render=function(){ const x=_rd52.apply(this,arguments); try{ fixTx(); refSend(); anLoad(); }catch(e){} return x; };
  setInterval(()=>{ try{ fixTx(); refSend(); }catch(e){} },1500);
})();

/* ===== r53 · Abzeichen fertig: Spotlight (Top 3 des Monats) festhalten, Gäste-Ansicht angleichen ===== */
(function(){
  let SPF=false;
  function spFest(){ if(SPF||!S.member||typeof rpc!=='function') return; SPF=true; rpc('spotlight_festhalten').catch(()=>{}); }
  const SPOT_DEMO=[['Lena','Dealmaker','2.480'],['Marco','Rising','1.920'],['Sofia','Performer','1.640']];
  function spotDemo(){ return SPOT_DEMO.map(([n,r,p])=>`<div class="flex items-center justify-between gap-2 py-1.5">${nameRank(n,r)}<span class="text-xs text-gold font-semibold whitespace-nowrap">${p} P.</span></div>`).join(''); }
  try{ spotlightBanner=function(){ if(S.member) return '';
    return `<div class="card p-4 lg:hidden"><p class="text-xs uppercase tracking-wider text-muted mb-1">Spotlight des Monats</p><p class="text-xs text-muted mb-2">Die 3 Mitglieder mit den meisten Punkten im letzten Monat</p>${spotDemo()}</div>`; }; }catch(e){}
  try{ const _rr=rightRail; rightRail=function(){ const h=_rr.apply(this,arguments);
    return h.replace(/(<div class="card p-4" style="[^"]*"><p class="text-xs uppercase tracking-wider text-muted mb-3">Spotlight des Monats<\/p>)[\s\S]*?(<\/div>\s*<div class="card p-4"><div class="flex justify-between mb-2">)/,
      (m,a,b)=>a+`<p class="text-xs text-muted mb-2" style="margin-top:-6px">Die 3 Mitglieder mit den meisten Punkten im letzten Monat</p>${spotDemo()}`+b); }; }catch(e){}
  try{ const _rd53=render; render=function(){ const x=_rd53.apply(this,arguments); try{ spFest(); }catch(e){} return x; }; }catch(e){}
})();

/* ===== r54 · Feed-Kopf (Status → Spotlight → Was gibt's Neues → Einwand-Battle), Mitmach neu (Rate die Community,
   Wisch-Battle „Würdest du …?“ mit 30-Sekunden-Timer), Start-Challenge-Knöpfe, Laufband-Hinweise, volle Demo für Gäste ===== */
(function(){
  const E=s=>esc(String(s??'')), $=id=>document.getElementById(id), de=n=>(+n||0).toLocaleString('de-DE');
  const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  const IC=k=>`<svg class="ci"><use href="#i-${k}"/></svg>`;
  (function(){ if($('css54')) return; const st=document.createElement('style'); st.id='css54'; st.textContent=`
.sp54{border-color:rgba(217,180,90,.55)}
.sp54-win{display:flex;gap:12px;align-items:flex-start;margin-top:10px;padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,rgba(217,180,90,.14),rgba(8,122,75,.08))}
.sp54-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.sp54-p{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;padding:8px 4px;border-radius:12px;border:1px solid rgb(var(--line));background:none;color:inherit}
.sp54-av{position:relative;width:46px;height:46px;border-radius:50%;overflow:hidden;display:block}
.sp54-av img{width:100%;height:100%;object-fit:cover}
/* r59 · Spotlight als Siegertreppchen */
.sp54-win{background:rgba(8,122,75,.07)!important;border-left:3px solid #087A4B}
html:not(.light) .sp54-win{background:rgba(92,199,149,.1)!important;border-left-color:#5CC795}
.sp54-tag{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#087A4B}html:not(.light) .sp54-tag{color:#5CC795}
.sp54-pod{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:end;gap:8px;margin-top:6px}
.sp54-pp{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;background:none;border:0;padding:0;color:inherit;cursor:pointer}
.sp54-cr{color:#C49628;line-height:1;margin-bottom:3px;font-size:18px}
.sp54-ring{border-radius:50%;padding:3px;display:inline-block;line-height:0}
.sp54-pp .sp54-av{width:50px;height:50px;border:2px solid rgb(var(--panel))}
.sp54-g .sp54-av{width:60px;height:60px}
.sp54-nm{font-weight:700;font-size:14px;margin-top:7px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp54-pt{font-size:11.5px;font-weight:600;color:#087A4B;margin-bottom:7px}html:not(.light) .sp54-pt{color:#5CC795}
.sp54-blk{width:100%;border-radius:10px 10px 4px 4px;display:flex;justify-content:center;padding-top:6px;font:800 22px/1 Archivo,sans-serif;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.18)}
.sp54-g .sp54-ring,.sp54-g .sp54-blk{background:linear-gradient(180deg,#E0B444,#B8892E)}.sp54-g .sp54-blk{height:72px}
.sp54-s .sp54-ring,.sp54-s .sp54-blk{background:linear-gradient(180deg,#C9D0D6,#98A2AB)}.sp54-s .sp54-blk{height:50px}
.sp54-b .sp54-ring,.sp54-b .sp54-blk{background:linear-gradient(180deg,#D9925B,#A8622F)}.sp54-b .sp54-blk{height:36px}
.sp54-pl{position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:800 10px Inter,sans-serif;color:#1a1405;background:linear-gradient(135deg,#F1D58A,#D9B45A);box-shadow:0 0 0 2px rgb(var(--panel))}
.wb54-timer{height:6px;border-radius:3px;background:rgb(var(--line));overflow:hidden;margin:2px 0 12px}
.wb54-timer i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#087A4B,#D9B45A);transform-origin:left;transition:transform .25s linear}
.wb54-timer.warn i{background:#E5484D}
.wb54-stack{position:relative;height:250px}
.mk-sw.wb54-card{border:0;border-radius:20px;padding:26px 22px;background:linear-gradient(160deg,#0E1A2B 0%,#13324A 55%,#087A4B 130%);color:#fff;box-shadow:0 18px 40px -18px rgba(14,26,43,.7);align-items:center;text-align:center}
.mk-sw.wb54-card small{color:rgba(255,255,255,.65)}
.wb54-q{font:600 21px/1.35 Lora,serif}
.wb54-sec{position:absolute;top:14px;left:50%;transform:translateX(-50%);font:800 12px Inter,sans-serif;letter-spacing:.06em;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff}
.wb54-card .mk-stamp{top:46px;font-size:12px;background:rgba(255,255,255,.92)}
.wb54-btns{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px}
.wb54-btns button{width:58px;height:58px;border-radius:50%;font:700 24px/1 Inter,sans-serif;background:rgb(var(--panel));box-shadow:0 6px 18px -8px rgba(0,0,0,.45)}
.wb54-no{color:#E5484D;border:2px solid #E5484D}.wb54-yes{color:#087A4B;border:2px solid #087A4B}
.wb54-late{text-align:center;padding:34px 10px}.wb54-late b{display:block;font-size:34px}.wb54-late p{font:600 17px/1.4 Lora,serif;margin-top:6px}
.wb54-late span{display:block;font-size:13px;color:rgb(var(--muted));margin-top:4px}
.mk.wb54-gone{transition:opacity .6s,max-height .6s,margin .6s,padding .6s;overflow:hidden}
.jw-top2>div>.card{margin-top:0!important;height:100%}
`; document.head.appendChild(st); })();

  /* ---------- 1) Spotlight: Battle-Sieger (24 h) + Top 3 des letzten Monats ---------- */
  const SPD=[['Lena','Dealmaker',2480],['Marco','Rising',1920],['Sofia','Performer',1640]];
  function spWin(){ try{ const b=bState(); if(!b||!b.q) return null; const i=b.i-1; if(!(i>=0)||!b.q[i]) return null; const w=bWinner(i); return w?{w,q:b.q[i]}:null; }catch(e){ return null; } }
  function avOf(x){ if(x.av) return `<img src="${E(x.av)}" alt="" loading="lazy">`; if(x.id&&typeof initAv==='function'&&x.av!==undefined) return initAv(x.n); return avatar(x.n); }
  function sp54(){
    if(S.onePost) return '';
    if(S.member&&S.fe&&S.fe.f_sp===false) return '';
    const win=spWin();
    const top=S.member?((S.fx&&S.fx.spot)||[]).slice(0,3).map(x=>({id:+x.id,n:x.name,av:x.avatar_url||null,r:RANKS[(x.rang||1)-1]||'',p:+x.punkte||0}))
                      :SPD.map(([n,r,p])=>({n,r,p}));
    if(!win&&!top.length) return '';
    const m=S.member?+((S.fx&&S.fx.spot_monat)||0):(new Date().getMonth()+11)%12+1;
    return `<article id="sp54" class="card p-4 sp54">
      <div class="flex items-center justify-between gap-2"><p class="text-xs uppercase tracking-wider font-semibold" style="color:#B8892E">${IC('krone')} Spotlight</p>${m?`<span class="text-[11px] text-muted">${MON[m-1]}</span>`:''}</div>
      ${win?`<div class="sp54-win">${skAv(win.w.n,40,avatar(win.w.n),'shrink-0')}<div class="min-w-0"><p class="sp54-tag">Gewinnt das Einwand-Battle</p>
        <p class="text-sm mt-0.5"><b>${E(win.w.n)}</b> <span class="text-muted">auf „${E(win.q)}“</span></p><p class="text-sm mt-1" style="font-family:Lora,serif;font-style:italic">„${E(win.w.t)}“</p></div></div>`:''}
      ${top.length?`<p class="text-[11px] uppercase tracking-wider text-muted mt-3 mb-2">Top 3 mit den meisten Punkten${m?' im '+MON[m-1]:''}</p>
      <div class="sp54-pod">${[1,0,2].filter(i=>top[i]).map(i=>{ const x=top[i], c=['g','s','b'][i];
        return `<button type="button" class="sp54-pp sp54-${c}" ${x.id?`onclick="memberModal(${x.id})"`:(S.user?'':`onclick="go('login')"`)}>${i===0?`<span class="sp54-cr">${IC('krone')}</span>`:''}<span class="sp54-ring"><span class="sp54-av">${avOf(x)}</span></span>
        <span class="sp54-nm">${E(String(x.n||'').split(' ')[0])}</span><span class="sp54-pt">${de(x.p)} P.</span><span class="sp54-blk">${i+1}</span></button>`; }).join('')}</div>`:''}</article>`;
  }
  window.APLUS_sp54=sp54;
  function spRefresh(){ const e=$('sp54'); if(!e) return; const h=sp54(); if(h) e.outerHTML=h; else e.remove(); }

  /* ---------- 2) Gäste: Feld „Was gibt's Neues?“ und ein laufendes Einwand-Battle als Vorschau ---------- */
  function cpGuest(){ if(S.user||S.onePost) return '';
    return `<div class="card p-3 flex items-center gap-3" id="cpBox"><span class="rounded-full overflow-hidden shrink-0 inline-block" style="width:40px;height:40px;background:rgb(var(--line))">${avatar(ME.name)}</span>
      <button type="button" class="flex-1 text-left rounded-full border border-line px-4 py-2.5 text-sm text-muted" style="background:rgb(var(--panel))" onclick="go(window.CH_DEMO?'create':'login')">Teile etwas als Note …</button>
      <button type="button" class="p-2 text-muted" aria-label="Bild hinzufügen" onclick="go(window.CH_DEMO?'create':'login')">${IC('bild')}</button></div>`; }
  function btDemo(){ if(S.user) return; try{ if(bState()) return; const d=new Date(); d.setDate(d.getDate()-1);
    FX.battle=Object.assign({},FX.battle,{on:true,hour:0,start:d.toLocaleDateString('sv-SE'),
      queue:['Meine Katze ist dagegen.','Ich entscheide nichts vor meinem dritten Kaffee.','Kann ich auch in Pokémon-Karten zahlen?']}); }catch(e){} }

  /* ---------- 3) Reihenfolge oben im Feed + alte Spotlight-Stellen weg ---------- */
  function head54(){
    if(route()!=='feed'||S.onePost) return;
    document.querySelectorAll('#battle .bt-spot, #battle .bt-spot2, #battle .bt-spot-x, #battle .sp-card, aside .sp-card').forEach(e=>e.remove());
    document.querySelectorAll('aside .card, section .card').forEach(c=>{ if(c.id==='sp54') return; const p=c.querySelector('p');
      if(p&&/^Spotlight des Monats/.test(p.textContent.trim())) c.remove();
      else if(c.tagName==='ARTICLE'&&/Die 3 Mitglieder mit den meisten Punkten im letzten Monat/.test(c.textContent)&&!c.closest('#sp54')) c.remove(); });
    const any=document.querySelector('.storyrow')||$('cpBox')||$('battle'); const sec=any&&any.closest('section'); if(!sec) return;
    // Vor dem ersten Beitrag: Status → Start-Challenge → Was gibt's Neues → Bonus-Lauf → Einwand-Battle (was fehlt, wird übersprungen)
    const sr=document.querySelector('.storyrow');
    const want=[sr&&sr.closest('section')===sec?sr:null,$('chcard')||$('chcard54'),$('cpBox'),$('grcard'),$('battle')].filter(Boolean);
    let ref=sec.firstChild;
    want.forEach(el=>{ let n=el; while(n.parentNode&&n.parentNode!==sec) n=n.parentNode; if(n.parentNode!==sec) return; if(n!==ref) sec.insertBefore(n,ref); ref=n.nextSibling; });
  }
  if(typeof bRedraw==='function'){ const _br=bRedraw; bRedraw=function(){ const r=_br.apply(this,arguments); try{ head54(); }catch(e){} return r; }; }

  /* ---------- 4) Feed: Spotlight + Gäste-Feld einsetzen, volle Vorschau für Gäste ---------- */
  /* Beispiel-Inhalte für Gäste: kommen über den Feed-Algorithmus an ihre festen Stellen (Forum 12, Job 18, Kontakte 25, Spotlight 30) */
  const avSrc=n=>{ try{ const m=/src="([^"]+)"/.exec(avatar(n)); return m?m[1]:null; }catch(e){ return null; } };
  const dm=(id,name,stadt)=>({id,name,stadt,avatar_url:avSrc(name)});
  window.APLUS_demo54={
    kv:[[dm(-1,'Jonas','München'),dm(-2,'Amira','Hamburg'),dm(-3,'Felix','Wien')],[dm(-4,'Hannah','Köln'),dm(-5,'Tobias','Zürich'),dm(-6,'Lena','Berlin')]],
    forum:[{id:-1,member_id:-7,name:'Sofia',avatar_url:avSrc('Sofia'),kategorie:'Einwandbehandlung',unterthema:'Partner-Einwand',titel:'Wie reagiert ihr auf „Ich muss das erst mit meinem Partner besprechen“?',antworten:12},
           {id:-2,member_id:-8,name:'Marco',avatar_url:avSrc('Marco'),kategorie:'Setting & Terminierung',titel:'Wie viele Wählversuche braucht ihr im Schnitt für einen Termin?',antworten:7}],
    jobs:[{id:-1,titel:'Closer (m/w/d) für High-Ticket-Coaching',rolle:'Closer',branche:'Coaching',region:'Remote',provision:'15 % Provision',fixum:'Fixum'},
          {id:-2,titel:'Setter Outbound B2B',rolle:'Setter',branche:'Software',region:'Deutschland',provision:'80 € pro gehaltenem Termin'}]};
  // Gäste sehen 36 statt 5 Beiträge, danach „Du willst mehr sehen?“
  if(typeof feedPool==='function'){ const _fp54=feedPool; feedPool=function(){ let a=_fp54.apply(this,arguments);
      if(!S.user&&!S.onePost){ const ft=S.ptopics||S.topics; if(!a) a=(ft?POSTS.filter(p=>ft.includes(p.k)):POSTS).slice();
        if(Array.isArray(a)){ const sl=Array.prototype.slice; Object.defineProperty(a,'slice',{value:function(x,y){ return sl.call(this,x,(x===0&&y===GUEST)?36:y); },configurable:true}); } }
      return a; }; }
  if(PAGES&&typeof PAGES.feed==='function'){ const _pf54=PAGES.feed;
    PAGES.feed=function(){ btDemo(); let h=_pf54.apply(this,arguments); if(typeof h!=='string'||S.onePost) return h;
      const k='<section class="w-full max-w-[480px] py-6 space-y-6">';
      if(h.includes(k)) h=h.replace(k,k+cpGuest());
      return h; }; }
  const _rd54=render; render=function(){ const r=_rd54.apply(this,arguments); try{ head54(); }catch(e){} return r; };
  setInterval(()=>{ try{ if(route()==='feed'&&!S.player){ if($('sp54')) spRefresh(); head54(); } }catch(e){} },4000);

  /* ---------- 5) Mitmach-Karten: Schätz den Deal raus, Rate die Community neu, Wisch-Battle „Würdest du …?“ ---------- */
  const R4=['0–25 %','26–50 %','51–75 %','76–100 %'];
  try{ MK_ORDER.splice(0,MK_ORDER.length,'dc','wb','uf','rc'); MK_NAME.rc='Rate die Community'; delete MK_NAME.sd; delete MK_DEMO.sd;
    MK_DEMO.wb={id:'d3',typ:'wb',demo:1,daten:{frage:'Würdest du für eine Bonuszahlung von 1.000 € cash deinen bisherigen Auftraggeber wechseln?'},stats:{n:412,wahl:{0:251,1:161}}};
    MK_DEMO.rc={id:'d5',typ:'rc',demo:1,daten:{frage:'Wann closed ihr am besten?',option:'🌆 Abends ab 18 Uhr',qtyp:'uf',n:2031,a:R4,richtig:1,wert:38,erklaerung:'38 % von 2.031 Mitgliedern haben „🌆 Abends ab 18 Uhr“ gewählt.'},stats:{n:684,wahl:{0:96,1:301,2:211,3:76}}};
  }catch(e){}
  const MISS={}, TM={};
  if(typeof mkCards==='function'){ const _mkc54=mkCards; mkCards=function(){ const l=_mkc54.apply(this,arguments)||[];
      return l.filter(c=>c&&c.typ!=='sd'&&!(c.typ==='wb'&&(MISS[c.id]==='weg'||(c.verpasst&&!MISS[c.id])))); }; }
  function wbHtml(c){ const d=c.daten||{}, a=mkAns(c), id=JSON.stringify(c.id), n=de(c.stats&&c.stats.n);
    const wrap=(sub,body,x)=>`<article class="card mk${x||''}" data-mk="wb">${mkHead(c,sub)}<div class="mk-bd">${body}</div></article>`;
    if(MISS[c.id]) return wrap('Heute · 30 Sekunden',`<div class="wb54-late"><b>⏱️</b><p>Leider warst du zu langsam.</p><p>Beim nächsten Mal wird's was.</p><span>Morgen wartet eine neue Frage.</span></div>`,' wb54-miss');
    if(a==null){ const left=Math.max(0,30-Math.floor((Date.now()-(TM[c.id]||Date.now()))/1000));
      return wrap('Heute · Du hast 30 Sekunden',`<div class="wb54-timer"><i data-wbt='${id}' style="transform:scaleX(${left/30})"></i></div>
        <div class="wb54-stack"><div class="mk-sw wb54-card" data-wb='${id}'><span class="wb54-sec" data-wbs='${id}'>${TM[c.id]?left+' s':'30 s'}</span><span class="mk-stamp l">WÜRDE ICH NICHT</span><span class="mk-stamp r">WÜRDE ICH</span><small>Würdest du …?</small><p class="wb54-q">${E(d.frage)}</p></div></div>
        <div class="wb54-btns"><button type="button" class="wb54-no" onclick='mkPick(${id},"wb",1)' aria-label="Würde ich nicht">✕</button><span class="text-xs text-muted text-center">← Würde ich nicht · Würde ich →</span><button type="button" class="wb54-yes" onclick='mkPick(${id},"wb",0)' aria-label="Würde ich">✓</button></div>`); }
    const p0=mkPct(c,0), p1=100-p0;
    return wrap('Heute · So hat die Community entschieden',`<p class="mk-q">${E(d.frage)}</p><div class="mk-opts">${[['Würde ich',p0],['Würde ich nicht',p1]].map(([t,p],i)=>`<div class="mk-opt${i===a?' mine':''}${p===Math.max(p0,p1)?' win':''}" style="cursor:default"><i class="mk-bar" style="width:${p}%"></i><span>${t}<em>${p} %</em></span></div>`).join('')}</div>
      <div class="mk-ft"><span>${IC('duell')} ${n} Stimmen</span><span>Ab Mitternacht: neue Frage</span></div>`);
  }
  function rcHtml(c){ const d=c.daten||{}, a=mkAns(c), done=a!=null, id=JSON.stringify(c.id), r=+d.richtig, n=de(c.stats&&c.stats.n);
    const src=d.qtyp==='wb'?'aus einem Wisch-Battle':'aus einer Umfrage';
    return `<article class="card mk" data-mk="rc">${mkHead(c,'Heute · Echte Zahlen')}<div class="mk-bd">
      <p class="mk-q">Wie viel Prozent haben bei „${E(d.frage)}“ <span style="color:#087A4B">„${E(d.option)}“</span> gewählt?</p><p class="mk-t" style="margin-top:4px">Echtes Ergebnis ${src} · ${de(d.n)} Stimmen</p>
      <div class="mk-opts">${(d.a||R4).map((t,i)=>`<button class="mk-opt${done?(i===r?' win':i===a?' lose':'')+(i===a?' mine':''):''}" ${done?'disabled':`onclick='mkPick(${id},"rc",${i})'`}><i class="mk-bar" style="width:${done?mkPct(c,i):0}%"></i><span>${E(t)}${done?`<em>${mkPct(c,i)} %</em>`:''}</span></button>`).join('')}</div>
      ${done?`<div class="mk-res"><b>${a===r?'Richtig getippt!':'Daneben!'}</b> ${E(d.erklaerung||'')}</div><div class="mk-ft"><span>${IC('gruppe')} ${n} haben geraten</span><span>Ab Mitternacht: neue Runde</span></div>`
            :`<div class="mk-ft"><span>${n&&n!=='0'?IC('gruppe')+' '+n+' haben schon geraten':'Sei der Erste'}</span></div>`}</div></article>`; }
  if(typeof mkHtml==='function'){ const _mh54=mkHtml; mkHtml=function(c){ try{ if(c&&c.typ==='wb'&&!(c.daten&&(c.daten.a||c.daten.b))) return wbHtml(c); if(c&&c.typ==='rc') return rcHtml(c); }catch(e){} return _mh54.apply(this,arguments); }; }
  // Timer: startet, sobald die Karte zur Hälfte zu sehen ist, und läuft dann weiter
  const wbIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting&&e.intersectionRatio>=.5){ try{ const id=JSON.parse(e.target.dataset.wbo||e.target.dataset.wbt); if(!TM[id]) TM[id]=Date.now(); }catch(x){} } }),{threshold:[.5]}):null;
  function wbMiss(id){ if(MISS[id]) return; MISS[id]=Date.now();
    if(typeof id!=='string'&&S.member&&typeof rpc==='function') rpc('mitmach_verpasst_melden',{p_karte:id}).catch(()=>{});
    try{ mkRefresh('wb'); }catch(e){}
    setTimeout(()=>{ MISS[id]='weg'; document.querySelectorAll('[data-mk="wb"].wb54-miss').forEach(el=>{ el.classList.add('wb54-gone'); el.style.maxHeight=el.offsetHeight+'px';
      requestAnimationFrame(()=>{ el.style.opacity=0; el.style.maxHeight='0px'; el.style.marginTop='0'; el.style.paddingTop='0'; el.style.paddingBottom='0'; }); setTimeout(()=>el.remove(),700); }); },7000); }
  setInterval(()=>{ document.querySelectorAll('i[data-wbt]').forEach(el=>{ let id; try{ id=JSON.parse(el.dataset.wbt); }catch(e){ return; }
      if(!el.dataset.o&&wbIO){ el.dataset.o=1; wbIO.observe(el.closest('.mk')||el); el.closest('.mk')&&(el.closest('.mk').dataset.wbo=el.dataset.wbt); }
      if(!TM[id]) return; const c=(typeof mkCards==='function'?mkCards():[]).find(x=>x.id===id); if(c&&mkAns(c)!=null) return;
      const left=Math.max(0,30-(Date.now()-TM[id])/1000); el.style.transform=`scaleX(${left/30})`; el.parentNode.classList.toggle('warn',left<=10);
      const s=document.querySelector(`[data-wbs='${el.dataset.wbt}']`); if(s) s.textContent=Math.ceil(left)+' s';
      if(left<=0) wbMiss(id); }); },250);

  /* ---------- 6) Start-Challenge: „Los“ führt direkt dorthin, wo die Aufgabe erledigt wird ---------- */
  let FCQ=null;
  function fcLoad(){ if(FCQ) return Promise.resolve(FCQ); if(!S.member||typeof rpc!=='function') return Promise.resolve({}); return rpc('forum_challenge_fragen',{}).then(j=>(FCQ=j||{})).catch(()=>({})); }
  function toFeed(sel){ go('feed'); let n=0; const t=setInterval(()=>{ const e=typeof sel==='function'?sel():document.querySelector(sel); if(e||++n>30){ clearInterval(t); if(e){ e.scrollIntoView({behavior:'smooth',block:'center'}); } } },150); }
  function cpGo(kat,txt){ go('feed'); setTimeout(()=>{ if(typeof APLUS_cpOpen!=='function') return; APLUS_cpOpen(); if(kat&&typeof APLUS_cpKat==='function') APLUS_cpKat(kat);
      const ta=$('cpT'); if(ta){ if(txt&&!ta.value){ ta.value=txt; try{ APLUS_cpIn(ta); }catch(e){} } ta.focus(); } },300); }
  if(typeof chGo==='function'){ const _cg54=chGo;
    chGo=function(i){ const t=typeof chToday==='function'&&chToday(); const a=t&&t.t&&t.t[i]; if(!a) return _cg54.apply(this,arguments);
      const h=a.h, k=a.k;
      if(k==='story'||k==='mitmach4'||k==='bilanz'||h==='gewinnspiel'||h==='buddy'||a.typ==='selbst') return _cg54.apply(this,arguments);
      if(h==='post_alltag') return cpGo('Alltag');
      if(h==='post_ziele') return cpGo(null,'Meine Ziele für '+new Date().getFullYear()+': ');
      if(h==='post') return cpGo(null);
      if(/^fo_/.test(h)) return fcLoad().then(m=>{ const q=m&&m[h.slice(3)]; if(q&&q.id&&typeof APLUS_foGo==='function') APLUS_foGo(+q.id,q.kat); else go('forum'); });
      if(h==='forum') return go('forum');
      if(h==='jobabo'){ go('jobs'); return setTimeout(()=>{ if(window.matchMedia('(min-width:1024px)').matches){ const e=document.querySelector('.jsub-card, .jw-top2'); if(e) e.scrollIntoView({behavior:'smooth',block:'center'}); } else if(typeof APLUS_jbell==='function') APLUS_jbell(); },400); }
      if(h==='einladen'){ S.setSub='einladen'; go('einstellungen'); return setTimeout(()=>{ const e=$('invLink'); if(e){ e.scrollIntoView({behavior:'smooth',block:'center'}); e.select(); } },400); }
      if(h==='ausweis') return awWahl();
      if(h==='einstellungen'&&k==='nachweis'){ S.setSub='cv'; return go('einstellungen'); }
      if(h==='einstellungen'&&(k==='bio'||k==='avatar')){ S.setSub='profil'; return go('einstellungen'); }
      if(k==='battle'||k==='battle_stimme') return toFeed('#battle');
      if(k==='likes3'||k==='komm3') return toFeed(()=>[...document.querySelectorAll('section > article.card')].find(x=>!x.classList.contains('mk')));
      return _cg54.apply(this,arguments); }; }

  /* Gäste: dieselbe Challenge-Karte mit Beispieldaten (Tag 3) */
  const DCH={tag:3,tage:[3,3,1,0,0,0,0,0,0,0,0,0,0,0],geschafft:2,ziel:750,punkte14:212,tag_punkte:25,ms:{3:10,7:15,14:25},erreicht:[],
    plan:[null,null,[{t:'Knüpfe den ersten Kontakt per Nachricht',k:'nachricht',typ:'auto',h:'suche'},{t:'Teile deine Ziele für das Jahr als Note',k:'post',typ:'auto',h:'post_ziele'}]]};
  if(typeof challengeCard==='function'){ const _cc54=challengeCard;
    challengeCard=function(){ if(S.member||typeof challengeReal!=='function') return _cc54.apply(this,arguments); const k=S.chs; S.chs=DCH;
      try{ const h=String(challengeReal()); if(!/chGo\(/.test(h)) return _cc54.apply(this,arguments); return h.replace(/onclick="chGo\(\d+\)"/g,`onclick="go('login')"`).replace('id="chcard"','id="chcard54"'); }
      catch(e){ return _cc54.apply(this,arguments); } finally{ S.chs=k; } }; }

  /* ---------- 7) Laufband: Hinweise ohne „Anzeige“, nur mit Link anklickbar ---------- */
  const HW=new Set();
  const isHw=p=>!!p&&(p[4]==='hinweis'||HW.has(p[0]));
  if(typeof adItem==='function'){ const _ai=adItem; adItem=function(i,cls){ const p=PERKS[i%PERKS.length]; if(!isHw(p)) return _ai.apply(this,arguments);
      const inner=`<span class="pointer-events-auto flex items-center gap-2" style="max-width:100%;overflow:hidden;text-overflow:ellipsis"><span class="truncate">${E(p[0])}</span>${p[1]?`<span class="text-gold whitespace-nowrap">· ${E(p[1])}</span>`:''}</span>`;
      return p[3]?`<a id="adcur" href="${p[3]}" target="_blank" rel="noopener" class="absolute inset-0 flex items-center justify-center gap-2 whitespace-nowrap px-3 ${cls}">${inner}</a>`
                 :`<div id="adcur" class="absolute inset-0 flex items-center justify-center gap-2 whitespace-nowrap px-3 ${cls}" style="cursor:default">${inner}</div>`; }; }
  if(typeof adTrack==='function'){ const _at=adTrack; adTrack=function(){ if(!PERKS.some(isHw)) return _at.apply(this,arguments);
      const n=PERKS.length; if(!n) return ''; const k=Math.max(1,Math.ceil(8/n)), half=[]; for(let j=0;j<k;j++) for(let i=0;i<n;i++) half.push(i);
      const it=i=>{ const p=PERKS[i]; if(!isHw(p)) return `<a class="admarq-it" ${p[3]?`href="${p[3]}" target="_blank" rel="noopener sponsored"`:'href="#vorteile"'}><span class="text-[10px] uppercase tracking-wide text-muted border border-line rounded px-1.5">Anzeige</span><span class="admarq-t">${p[0]}</span><span class="text-gold">· ${p[1]}</span></a>`;
        const inner=`<span class="admarq-t">${E(p[0])}</span>${p[1]?`<span class="text-gold">· ${E(p[1])}</span>`:''}`;
        return p[3]?`<a class="admarq-it" href="${p[3]}" target="_blank" rel="noopener">${inner}</a>`:`<span class="admarq-it" style="cursor:default">${inner}</span>`; };
      const dur=half.length*9; return `<div class="admarq-track" style="animation-duration:${dur}s;animation-delay:-${((Date.now()/1000)%dur).toFixed(2)}s">${half.concat(half).map(it).join('')}</div>`; }; }
  function lbLabel(){ const all=PERKS.length&&PERKS.every(isHw); document.querySelectorAll('.perk-label').forEach(l=>{ const want=all?'Hinweise':'Member-Vorteile'; if(l.dataset.l54===want) return;
      if(all){ l.dataset.l54=want; l.innerHTML=`${IC('megafon')} Hinweise`; } }); }
  function lbRedraw(){ const c=$('adcur'); if(c&&c.parentElement) c.parentElement.innerHTML=adItem(S.adIdx||0,''); const mq=$('admarq'); if(mq) mq.innerHTML=adTrack(); lbLabel(); }
  if(!window.CH_DEMO&&typeof SB_URL!=='undefined') fetch(`${SB_URL}/rest/v1/ticker_public?select=title,offer,link,art&order=sort.asc`,{headers:{apikey:SB_KEY},cache:'no-store'})
    .then(r=>r.ok?r.json():null).then(rows=>{ if(!Array.isArray(rows)||!rows.length||!rows.some(r=>r.art)) return;
      rows.forEach(r=>{ if(r.art==='hinweis') HW.add(r.title); });
      PERKS.splice(0,PERKS.length,...rows.map(r=>[r.title,r.offer||'','Anzeige',adLink(r.link),r.art||'angebot'])); lbRedraw(); }).catch(()=>{});
  const _rd54b=render; render=function(){ const r=_rd54b.apply(this,arguments); try{ lbLabel(); }catch(e){} return r; };

  /* ---------- Einwand-Battle klein, sobald man geantwortet oder abgestimmt hat ---------- */
  (function(){ if($('css54b')) return; const st=document.createElement('style'); st.id='css54b'; st.textContent=`
#battle .bt54m{border-radius:16px;padding:12px 14px;background:linear-gradient(135deg,#0E1A2B,#13324A);color:#fff}
.bt54m .k{display:flex;justify-content:space-between;align-items:center;gap:8px;font:700 10.5px/1 Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#3FBF86}
.bt54m .k span{font-weight:500;letter-spacing:0;text-transform:none;color:#8A9BB0;font-size:11px}.bt54m .k b{color:#C9D3E3;font-weight:600;font-variant-numeric:tabular-nums}
.bt54m .e{font:600 15px/1.35 Lora,serif;margin-top:7px}
.bt54m .a{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.07);font-size:13px;line-height:1.4;display:flex;gap:8px;align-items:flex-start}
.bt54m .a small{display:block;color:#8A9BB0;font-size:11px;margin-bottom:2px}
.bt54m .x{margin-top:7px;font-size:11.5px;color:#8A9BB0;text-decoration:underline;background:none}`; document.head.appendChild(st); })();
  if(typeof battleCard==='function'){ const _bc54=battleCard;
    battleCard=function(){ try{ const b=bState();
        if(b){ const key=b.phase+b.i; if(S.bt54K!==key){ S.bt54K=key; S.bt54Open=0; } }
        if(b&&b.cur&&S.user&&!S.bt54Open){ const d=bData(b.i), T=`<b id="btT">${bFmt(b.end-new Date())}</b>`;
          const box=(k,t,a)=>`<div id="battle"><div class="bt54m"><div class="k">Einwand-Battle<span>${t} ${T}</span></div><p class="e">„${E(b.cur)}“</p>${a}
            <button type="button" class="x" onclick="S.bt54Open=1;bRedraw()">${k}</button></div></div>`;
          if(b.phase==='antworten'){ const mine=(d.ans||[]).find(a=>a.mine);
            if(mine) return box('Alle Antworten ansehen','Abstimmung startet in',`<div class="a"><span>✓</span><span><small>Deine Antwort</small>${E(mine.t)}</span></div>`); }
          else if(d.vote!==null&&d.vote!==undefined){ const t=bTop2(d)[d.vote];
            if(t) return box('Abstimmung ansehen','Ergebnis in',`<div class="a"><span>✓</span><span><small>Deine Stimme · ${E(t.n)}</small>${E(t.t)}</span></div>`); } }
      }catch(e){}
      let h=_bc54.apply(this,arguments);
      if(S.bt54Open&&typeof h==='string'&&h.includes('class="bt-ui"')) h=h.replace('<div class="bt-ui">','<div class="bt-ui"><button type="button" onclick="S.bt54Open=0;bRedraw()" style="float:right;font-size:11.5px;color:#8A9BB0;text-decoration:underline;background:none">Kleiner</button>');
      return h; }; }

  try{ if(route()==='feed') render(); }catch(e){}
})();

/* ===== r55 · Grüner Verified-Haken neben dem Namen (Ausweis bestätigt = Abzeichen „Verified“) ===== */
(function(){
  let VER=null, VL=false;
  function verLaden(){ if(VL||!S.member||typeof rpc!=='function') return; VL=true;
    rpc('verifizierte_ids').then(a=>{ VER=new Set((Array.isArray(a)?a:[]).map(Number)); try{ render(); }catch(e){} }).catch(()=>{ VL=false; }); }
  // Gäste sehen in den Beispielen, wie der Haken aussieht
  const DEMO=['Marco','Sofia','Lena','Tobias','Felix','Hannah','Jonas','Kevin','Daniel','Laura','Minh','Stefan','David'];   // r58: 3/4 der Demo-Mitglieder verifiziert
  function aktiv(mid,n){ if(mid!=null&&mid!==false) return !!(VER&&VER.has(+mid)); return !S.member&&DEMO.includes(String(n)); }
  const HAKEN='<sup class="vk" title="Verifiziert: Ausweis von Salesplace geprüft">Verified</sup>';   // r59: Wort statt Haken
  try{ const st=document.createElement('style'); st.textContent='.vk{font-size:max(9px,.55em);font-weight:600;letter-spacing:.03em;margin-left:.22em;vertical-align:.1em;line-height:0;color:#087A4B}html:not(.light) .vk,.dark-zone .vk,#modal .bg-gradient-to-t .vk{color:#5CC795}'; document.head.appendChild(st); }catch(e){}
  try{ const _nr55=nameRank; nameRank=function(n,r,medals,mid){ const h=_nr55.apply(this,arguments);
    if(n==='Salesplace'||!aktiv(mid,n)) return h; const i=h.indexOf('</span>'); return i<0?h:h.slice(0,i)+HAKEN+h.slice(i); }; }catch(e){}
  try{ const _rd55=render; render=function(){ const x=_rd55.apply(this,arguments); try{ verLaden(); }catch(e){} return x; }; }catch(e){}
  window.APLUS_vk=(mid,n)=>(n&&n!=='Salesplace'&&aktiv(mid,n))?HAKEN:'';   // r59: Verified-Wort einzeln, z. B. für die Beitragsbeschreibung
})();


/* ===== r56 · Abzeichen und Medaillen teilen: Animation beim Öffnen, Salesplace-Story, WhatsApp ===== */
(function(){
  if(window.APLUS_R56) return; window.APLUS_R56=1;
  try{ const st=document.createElement('style'); st.textContent=`/* ===== Abzeichen im Status: Bühne ===== */
.ab-stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden;color:#fff;padding:28px;
  background:radial-gradient(70% 55% at 50% 40%,#1B2D47 0%,#0F1D31 45%,#070D17 100%)}
.ab-rays{position:absolute;left:50%;top:40%;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;
  background:repeating-conic-gradient(from 0deg,rgba(246,227,166,.10) 0deg 2.2deg,transparent 2.2deg 15deg);
  -webkit-mask:radial-gradient(closest-side,#000 18%,rgba(0,0,0,.55) 42%,transparent 70%);mask:radial-gradient(closest-side,#000 18%,rgba(0,0,0,.55) 42%,transparent 70%);
  opacity:0;animation:abfade 1.6s ease-out 1.75s both,abspinbg 80s linear infinite}
.ab-beam{position:absolute;left:50%;top:-12%;width:560px;height:92%;margin-left:-280px;background:radial-gradient(50% 100% at 50% 0%,rgba(255,236,196,.17),rgba(255,236,196,.05) 45%,transparent 75%);filter:blur(6px);animation:abfade 2.4s ease-out both}
.ab-grain{position:absolute;inset:-50%;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E");opacity:.08;mix-blend-mode:overlay;pointer-events:none;animation:abgrain 1s steps(4) infinite}
.ab-dust{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#FFF0C8;filter:blur(.6px);opacity:0;animation:abdust var(--d) linear var(--t) infinite}

.ab-kick{position:relative;display:flex;white-space:nowrap;align-items:center;gap:14px;font:600 10.5px/1 Archivo,system-ui,sans-serif;letter-spacing:.5em;text-transform:uppercase;color:#D9BF7E;animation:abtrack 1.6s cubic-bezier(.2,.7,.2,1) 1.9s both}
.ab-kick span{width:34px;height:1px;background:linear-gradient(90deg,transparent,#D9BF7E)}
.ab-kick span:last-child{background:linear-gradient(90deg,#D9BF7E,transparent)}

.ab-wrap{position:relative;width:230px;height:230px;margin:34px 0 30px;perspective:1000px}
.ab-halo{position:absolute;inset:-40%;border-radius:50%;background:radial-gradient(closest-side,rgba(233,198,110,.34),rgba(233,198,110,.10) 45%,transparent 72%);opacity:0;animation:abhalo 2.2s ease-out 1.7s both,abpulse 5s ease-in-out 3.9s infinite}
.ab-floor{position:absolute;left:50%;bottom:-30px;width:170px;height:24px;margin-left:-85px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.6),transparent);filter:blur(5px);opacity:0;animation:abfade 1s ease-out 1.6s both,abfloor 6s ease-in-out 3.6s infinite}
.ab-ring{position:absolute;inset:6%;border-radius:50%;border:2px solid rgba(246,227,166,.9);box-shadow:0 0 18px rgba(246,227,166,.6),inset 0 0 18px rgba(246,227,166,.35);opacity:0;animation:abring 1.3s cubic-bezier(.15,.7,.3,1) 1.72s both}
.ab-ring.r2{border-width:1px;animation-delay:1.86s;animation-duration:1.6s}
.ab-flash{position:absolute;inset:-25%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,250,232,.95),rgba(255,226,150,.35) 35%,transparent 70%);opacity:0;mix-blend-mode:screen;animation:abflash .9s ease-out 1.68s both}
.ab-sp{position:absolute;left:50%;top:50%;width:var(--w);height:2px;margin:-1px 0 0 0;border-radius:99px;transform-origin:0 50%;
  background:linear-gradient(90deg,rgba(255,246,214,0),#FFF2C4 40%,#E8C66C);opacity:0;transform:rotate(var(--a)) translateX(40px) scaleX(.2);animation:abspark var(--dur) cubic-bezier(.1,.7,.2,1) var(--dl) both}
.ab-sp.dot{width:var(--w);height:var(--w);border-radius:50%;background:#FFF0C4;box-shadow:0 0 6px #F3D58A}

.ab-float{position:absolute;inset:0;transform-style:preserve-3d;animation:abfloat 6s ease-in-out 3.4s infinite}
.ab-flip{position:absolute;inset:0;transform-style:preserve-3d;animation:abspin 1.65s cubic-bezier(.16,.72,.24,1) .25s both}
.ab-tilt{position:absolute;inset:0;transform-style:preserve-3d;animation:abtilt 9s ease-in-out 3.4s infinite}
.ab-badge{position:absolute;inset:0;line-height:0;filter:drop-shadow(0 24px 26px rgba(0,0,0,.55)) drop-shadow(0 3px 5px rgba(0,0,0,.4));animation:ablight 1.65s linear .25s both}
.ab-badge svg{width:100%!important;height:100%!important}
.ab-gloss{position:absolute;inset:7%;border-radius:50%;overflow:hidden;pointer-events:none;mix-blend-mode:screen}
.ab-gloss::before{content:"";position:absolute;top:-20%;bottom:-20%;width:38%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,250,232,.0) 20%,rgba(255,250,232,.85) 50%,rgba(255,250,232,0) 80%,transparent);transform:skewX(-14deg);animation:absweep 5.5s cubic-bezier(.45,.05,.3,1) 2.3s infinite}
.ab-spec{position:absolute;inset:7%;border-radius:50%;pointer-events:none;background:radial-gradient(36% 28% at 33% 25%,rgba(255,255,255,.55),rgba(255,255,255,0) 70%);mix-blend-mode:screen;opacity:0;animation:abfade 1s ease-out 1.9s both,abspec 9s ease-in-out 3.4s infinite}

.ab-name{position:relative;font-family:Lora,Georgia,serif;font-weight:600;font-size:31px;line-height:1.3;letter-spacing:.02em;padding:.12em .2em .18em;margin:-.12em 0 -.18em;max-width:330px;text-wrap:balance;
  background:linear-gradient(100deg,#B8913A 0%,#F6E3A6 22%,#D9B45A 40%,#FFF3CF 52%,#C49A3E 70%,#E9CF86 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
  animation:abup 1.2s cubic-bezier(.2,.7,.2,1) 2.05s both,abfoil 6s ease-in-out 3.2s infinite}
.ab-desc{position:relative;color:#8D9DB3;font-size:11px;letter-spacing:.22em;text-transform:uppercase;margin-top:12px;max-width:300px;line-height:1.6;animation:abup 1.2s cubic-bezier(.2,.7,.2,1) 2.3s both}
.ab-txt{position:relative;margin-top:20px;max-width:310px;font-family:Lora,Georgia,serif;font-style:italic;font-size:16px;line-height:1.5;color:#E6ECF3;animation:abup 1.2s cubic-bezier(.2,.7,.2,1) 2.55s both}

@keyframes abspin{
  0%{transform:translateY(-60px) scale(.42) rotateY(-900deg) rotateX(18deg);opacity:0}
  12%{opacity:1}
  70%{transform:translateY(6px) scale(1.04) rotateY(-12deg) rotateX(0)}
  84%{transform:translateY(-2px) scale(.99) rotateY(5deg)}
  100%{transform:none}}
@keyframes ablight{0%,100%{filter:drop-shadow(0 24px 26px rgba(0,0,0,.55)) drop-shadow(0 3px 5px rgba(0,0,0,.4)) brightness(1)}
  15%,35%,55%{filter:drop-shadow(0 24px 26px rgba(0,0,0,.55)) drop-shadow(0 3px 5px rgba(0,0,0,.4)) brightness(1.35)}
  25%,45%,62%{filter:drop-shadow(0 24px 26px rgba(0,0,0,.55)) drop-shadow(0 3px 5px rgba(0,0,0,.4)) brightness(.7)}}
@keyframes abfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes abtilt{0%,100%{transform:rotateY(0) rotateX(0)}30%{transform:rotateY(11deg) rotateX(-3deg)}70%{transform:rotateY(-9deg) rotateX(2deg)}}
@keyframes abspec{0%,100%{transform:translate(0,0);opacity:.85}30%{transform:translate(-8%,3%);opacity:.55}70%{transform:translate(8%,-2%);opacity:1}}
@keyframes absweep{0%{left:-60%}34%,100%{left:130%}}
@keyframes abring{0%{transform:scale(.7);opacity:0}12%{opacity:1}100%{transform:scale(2.3);opacity:0}}
@keyframes abflash{0%{opacity:0;transform:scale(.6)}25%{opacity:1}100%{opacity:0;transform:scale(1.3)}}
@keyframes abspark{0%{opacity:0;transform:rotate(var(--a)) translateX(60px) scaleX(.2)}15%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(var(--r)) scaleX(1)}}
@keyframes abhalo{0%{opacity:0;transform:scale(.6)}40%{opacity:1;transform:scale(1.08)}100%{opacity:.75;transform:scale(1)}}
@keyframes abpulse{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}
@keyframes abfloor{0%,100%{transform:scaleX(1);opacity:1}50%{transform:scaleX(.9);opacity:.8}}
@keyframes abspinbg{to{rotate:360deg}}
@keyframes abdust{0%{opacity:0;transform:translate(0,0)}20%{opacity:.55}80%{opacity:.35}100%{opacity:0;transform:translate(14px,-90px)}}
@keyframes abgrain{0%{transform:translate(0,0)}25%{transform:translate(-3%,2%)}50%{transform:translate(2%,-3%)}75%{transform:translate(-2%,-1%)}}
@keyframes abfoil{0%,100%{background-position:0% 0}50%{background-position:100% 0}}
@keyframes abtrack{from{opacity:0;letter-spacing:.9em}to{opacity:1;letter-spacing:.5em}}
@keyframes abfade{from{opacity:0}to{opacity:1}}
@keyframes abup{from{opacity:0;transform:translateY(12px);filter:blur(4px)}to{opacity:1;transform:none;filter:blur(0)}}
@media (prefers-reduced-motion:reduce){.ab-stage *{animation-duration:.01s!important;animation-iteration-count:1!important;animation-delay:0s!important}}
#abOv{position:fixed;inset:0;z-index:9990;background:#05090F;display:flex;align-items:center;justify-content:center}
#abOv .abov-box{position:relative;width:min(100vw,460px);height:min(100dvh,860px);overflow:hidden}
#abOv .abov-ui{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:16px 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;background:linear-gradient(transparent,rgba(5,9,15,.85) 35%);opacity:0;pointer-events:none;transition:opacity .6s}
#abOv .abov-ui.on{opacity:1;pointer-events:auto}
#abOv .abov-b{font:600 15px/1 Archivo,system-ui,sans-serif;border-radius:10px;padding:14px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);color:#fff;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}
#abOv .abov-b.g{background:#087A4B;border-color:#087A4B}
#abOv .abov-b.wa{background:#1F7A4C;border-color:#1F7A4C}
#abOv .abov-b[disabled]{opacity:.45;cursor:default}
#abOv .abov-x{position:absolute;top:12px;right:14px;z-index:7;color:#fff;font-size:26px;line-height:1;background:none;border:0;cursor:pointer;opacity:.85}
#abOv .abov-h{font:600 13px Archivo,system-ui,sans-serif;color:#C9D3E3;text-align:center;margin:0 0 2px}
#abOv .ab-stage{padding-bottom:120px}
#abOv .md-stage{position:absolute;inset:0;padding-bottom:120px}`; document.head.appendChild(st); }catch(e){}

  const AB_DESC={'Day One':'Einer der ersten 250 Member','Liftoff':'Plus oder Premium in der ersten Woche nach dem Start','Premium':'Aktives Premium','Partner':'Einer der 5 Partner','Inner Circle':'Unterstützungsteam von Salesplace','Verified':'Ausweis bestätigt','High-Ticket':'Abschluss ab 5.000 € nachgewiesen','Trained by …':'Absolvent eines Ausbilders','Hired via Salesplace':'Erster Job über die Plattform','Spotlight':'Top 3 nach Punkten in einem Monat','Challenger':'Start-Challenge erfolgreich absolviert','Recruiter':'3 Member geworben','Helping Hand':'Verbesserungsvorschlag angenommen'};
  const AB_TXT={
 'Day One':'Ich habe das Potenzial von Salesplace gesehen und mich vor dem Start eingetragen.',
 'Liftoff':'Ich habe mich direkt in der ersten Woche entschieden, alle Inhalte zu bekommen.',
 'Premium':'Ich habe vollen Zugriff auf alle Inhalte von Salesplace.',
 'Partner':'Ich bin stolzer Partner von Salesplace.',
 'Inner Circle':'Ich bin stolzer Unterstützungspartner und helfe, die Plattform zu verbessern.',
 'Verified':'Ich bin jetzt verifiziertes Mitglied.',
 'High-Ticket':'Mein Abschluss über 5.000 €, nachgewiesen. Die Arbeit zahlt sich aus.',
 'Trained by …':'Ausbildung abgeschlossen. Jetzt wird umgesetzt.',
 'Hired via Salesplace':'Ich habe einen Job über Salesplace gefunden. Jetzt wird gefeiert!',
 'Spotlight':'Ich bin unter den Top 3 mit den meisten Punkten eines Monats. Dranbleiben zahlt sich aus!',
 'Challenger':'Ich habe die Start-Challenge mit mindestens 10 Tagen durchgezogen.',
 'Recruiter':'Ich habe 3 Leute zu Salesplace geholt. Zusammen macht es mehr Spaß.',
 'Helping Hand':'Ich hatte eine Idee für Salesplace und habe geholfen, Mehrwert zu schaffen.'
};
  window.AB_TXT=AB_TXT; window.AB_DESC=AB_DESC;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const Q=s=>String(s??'').replace(/&/g,'&amp;').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;');
  const SITE='https://www.salesplace.de';
  const key=t=>/^Trained by /.test(String(t||''))?'Trained by …':String(t||'');

  // Abzeichen-Bühne (gleiche Animation wie die Story-Vorlage)
  window.abStage=function(name,txt,titel,ohneDesc){
    const dust=[...Array(16)].map((_,i)=>`<i class="ab-dust" style="left:${22+((i*37)%56)}%;top:${16+((i*53)%64)}%;--d:${9+(i%5)*2}s;--t:${-(i*1.3)}s;--s:${1+(i%3)}px"></i>`).join('');
    const sparks=[...Array(30)].map((_,i)=>{ const a=(i*360/30+(i%2?6:0)).toFixed(1), dot=i%3===0, r=150+((i*47)%90), w=dot?(2+(i%2)):(18+((i*13)%26));
      return `<i class="ab-sp${dot?' dot':''}" style="--a:${a}deg;--r:${r}px;--w:${w}px;--dur:${(1+((i*7)%6)/10).toFixed(2)}s;--dl:${(1.72+((i*5)%4)/40).toFixed(3)}s"></i>`; }).join('');
    const seal=(typeof CHSeal==='function'&&CHSeal(name,230))||'';
    return `<div class="ab-stage"><div class="ab-rays"></div><div class="ab-beam"></div>${dust}<div class="ab-grain"></div>
      <p class="ab-kick"><span></span>Neues Abzeichen<span></span></p>
      <div class="ab-wrap"><div class="ab-halo"></div><div class="ab-floor"></div><div class="ab-flash"></div>${sparks}<div class="ab-ring"></div><div class="ab-ring r2"></div>
        <div class="ab-float"><div class="ab-tilt"><div class="ab-flip"><div class="ab-badge">${seal}</div><span class="ab-spec"></span><span class="ab-gloss"></span></div></div></div></div>
      <p class="ab-name">${E(titel||name)}</p>${!ohneDesc&&AB_DESC[name]?`<p class="ab-desc">${E(AB_DESC[name])}</p>`:''}${txt?`<p class="ab-txt">${E(txt)}</p>`:''}</div>`; };

  // Was wurde schon geteilt?
  let TS=null;
  function tsLaden(){ if(!S.member||typeof rpc!=='function') return Promise.resolve(TS={abzeichen:{},medaillen:{}});
    return rpc('mein_teilen_status').then(j=>(TS=j&&typeof j==='object'?{abzeichen:j.abzeichen||{},medaillen:j.medaillen||{}}:{abzeichen:{},medaillen:{}})).catch(()=>(TS={abzeichen:{},medaillen:{}})); }
  function mdAnzahl(n){ const m=(ME.medals||[]).find(x=>x[0]===n); const t=TS&&TS.medaillen&&TS.medaillen[n]; return Math.max(m?+m[1]||0:0, t?+t.n||0:0); }
  function frei(art,name,k){ if(!TS) return true;
    if(art==='abzeichen'){ const a=TS.abzeichen[name]; return !(Array.isArray(a)&&a.includes(k)); }
    const t=TS.medaillen[name]||{}; return (+t[k]||0)<mdAnzahl(name); }
  function merken(art,name,k){ if(!TS) TS={abzeichen:{},medaillen:{}};
    if(art==='abzeichen'){ (TS.abzeichen[name]=TS.abzeichen[name]||[]).push(k); }
    else { const t=TS.medaillen[name]=TS.medaillen[name]||{n:mdAnzahl(name),story:0,whatsapp:0}; t[k]=(+t[k]||0)+1; }
    if(art==='medaille'&&k==='story'&&Array.isArray(S.mdShared)&&!frei('medaille',name,'story')&&!S.mdShared.includes(name)) S.mdShared.push(name); }
  const slug=s=>String(s).toLowerCase().replace(/…/g,'').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');

  // Overlay: Animation + Teilen-Karte. zwang = neues Abzeichen beim Öffnen (nicht überspringbar)
  let Q_AB=[], AKTIV=false;
  function ovZu(){ const o=document.getElementById('abOv'); if(o) o.remove(); document.documentElement.style.overflow=''; AKTIV=false; }
  function buehne(art,name,titel){ return art==='abzeichen'?abStage(name,'',titel):(typeof mdStage==='function'?mdStage(name,mdAnzahl(name),''):''); }
  function karte(art,name,titel,weiter){
    const st=frei(art,name,'story'), wa=frei(art,name,'whatsapp');
    return `<p class="abov-h">${art==='abzeichen'?'Abzeichen':'Medaille'} teilen</p>
      <button class="abov-b g" ${st?`onclick="APLUS_teilen('story','${art}','${Q(name)}','${Q(titel)}',this)"`:'disabled'}>${st?'In deiner Salesplace-Story teilen':'✓ In deiner Story geteilt'}</button>
      <button class="abov-b wa" ${wa?`onclick="APLUS_teilen('whatsapp','${art}','${Q(name)}','${Q(titel)}',this)"`:'disabled'}>${wa?'Per WhatsApp teilen':'✓ Per WhatsApp geteilt'}</button>
      <button class="abov-b" onclick="${weiter}">${weiter==='APLUS_abWeiter()'?'Weiter':'Schließen'}</button>`; }
  function zeigen(art,name,titel,zwang){
    ovZu(); AKTIV=true;
    const o=document.createElement('div'); o.id='abOv'; o.className='dark-zone'; o.setAttribute('role','dialog'); o.setAttribute('aria-label',(art==='abzeichen'?'Neues Abzeichen: ':'Medaille: ')+(titel||name));
    o.innerHTML=`<div class="abov-box">${buehne(art,name,titel)}${zwang?'':`<button class="abov-x" aria-label="Schließen" onclick="APLUS_abZu()">×</button>`}
      <div class="abov-ui" id="abUi">${zwang?`<button class="abov-b g" onclick="APLUS_abKarte()">Teilen</button><button class="abov-b" onclick="APLUS_abWeiter()">Weiter</button>`:karte(art,name,titel,'APLUS_abZu()')}</div></div>`;
    document.body.appendChild(o); document.documentElement.style.overflow='hidden';
    o._d={art,name,titel,zwang};
    setTimeout(()=>{ const u=document.getElementById('abUi'); if(u) u.classList.add('on'); }, zwang?3600:1400); }
  window.APLUS_abZu=ovZu;
  window.APLUS_abKarte=function(){ const o=document.getElementById('abOv'); if(!o||!o._d) return; const d=o._d;
    gesehen(d.name); const u=document.getElementById('abUi'); if(u) u.innerHTML=karte(d.art,d.name,d.titel,'APLUS_abWeiter()'); };
  window.APLUS_abWeiter=function(){ const o=document.getElementById('abOv'); if(o&&o._d) gesehen(o._d.name); ovZu(); setTimeout(naechstes,350); };
  const GES={};
  function gesehen(n){ if(GES[n]) return; GES[n]=1; rpc('abzeichen_gesehen_setzen',{p_name:n}).catch(()=>{ GES[n]=0; }); }
  function naechstes(){ if(AKTIV) return; const a=Q_AB.shift(); if(!a) return; zeigen('abzeichen',a.name,a.titel||a.name,true); }

  // Teilen: Salesplace-Story oder WhatsApp
  window.APLUS_teilen=async function(k,art,name,titel,btn){
    if(!S.member) return;
    if(k==='whatsapp'){
      let w=null; try{ w=window.open('','_blank'); }catch(e){}
      btn.disabled=true; const alt=btn.textContent; btn.textContent='Link wird erstellt …';
      const j=await rpc('teilen_link',{p_art:art,p_name:name}).catch(()=>null);
      if(!j||!j.ok){ try{ w&&w.close(); }catch(e){} btn.disabled=false; btn.textContent=alt; alert(j&&j.grund==='schon'?'Das hast du schon per WhatsApp geteilt.':'Teilen hat nicht geklappt. Bitte versuch es nochmal.'); return; }
      const url=`${SITE}/teilen/${art==='abzeichen'?'a':'m'}-${slug(name)}?c=${encodeURIComponent(j.code)}`;
      const text=art==='abzeichen'?`${AB_TXT[name]||'Neues Abzeichen!'} Mein Abzeichen „${titel||name}“ auf Salesplace: ${url}`:`Neue Medaille „${name}“ auf Salesplace 🏅 ${url}`;
      const wa='https://wa.me/?text='+encodeURIComponent(text);
      if(w&&!w.closed){ try{ w.location.href=wa; }catch(e){ location.href=wa; } } else location.href=wa;
      merken(art,name,'whatsapp'); btn.textContent='✓ Per WhatsApp geteilt'; return; }
    btn.disabled=true; const alt=btn.textContent; btn.textContent='Wird geteilt …';
    const j=art==='abzeichen'?await rpc('story_abzeichen',{p_name:name}).catch(()=>null):await rpc('story_medaille',{p_name:name,p_text:''}).catch(()=>null);
    if(!j||!j.ok){ btn.disabled=false; btn.textContent=alt; alert(j&&j.grund==='limit'?'Du hast heute schon 10 Moments gepostet.':j&&j.grund==='schon'?'Das hast du schon in deiner Story geteilt.':'Teilen hat nicht geklappt. Bitte versuch es nochmal.'); return; }
    merken(art,name,'story'); btn.textContent='✓ In deiner Story geteilt'; S.st=undefined;
    try{ toast('In deiner Salesplace-Story geteilt · 24 Std. sichtbar'); }catch(e){} };

  // Von außen öffnen (Mitteilungen, Story-Screen, Medaillen)
  window.APLUS_teilenOeffnen=async function(art,name,titel){ if(!S.member) return; if(isBasic()) return plusModal('deine Medaillen und Abzeichen zeigen'); if(!TS) await tsLaden(); zeigen(art,name,titel||name,false); };
  try{ window.medalShare=medalShare=function(name){ APLUS_teilenOeffnen('medaille',name,name); }; }catch(e){}

  // Neue Abzeichen beim Öffnen der App
  let geprueft=0;
  function pruefen(){ if(!S.member||typeof rpc!=='function'||Date.now()-geprueft<10*60*1000) return; geprueft=Date.now();
    Promise.all([rpc('abzeichen_offen'),tsLaden()]).then(([a])=>{ if(!Array.isArray(a)||!a.length) return;
      const da=new Set(Q_AB.map(x=>x.name)); a.forEach(x=>{ if(x&&x.name&&!da.has(x.name)&&!GES[x.name]) Q_AB.push(x); }); naechstes(); }).catch(()=>{ geprueft=0; }); }
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') pruefen(); });

  // Mitteilungen: Knopf „Teilen“ bei neuen Abzeichen und Medaillen
  function teilBar(n){ if(!n||n.typ!=='erfolg') return null; const t=String(n.text||''); let m;
    if((m=/Neues Abzeichen: (.+?)!?$/.exec(t))) return {art:'abzeichen',name:key(m[1]),titel:m[1]};
    if((m=/Neue Medaille: (.+?)!?$/.exec(t))) return {art:'medaille',name:m[1],titel:m[1]};
    return null; }
  try{ const _nr56=notesReal; notesReal=function(){ const h=_nr56.apply(this,arguments); if(!Array.isArray(S.notes)||!S.notes.length) return h;
    let i=0; return h.replace(/<a ([^>]*?)class="card p-4 text-sm flex gap-3 items-start[\s\S]*?<\/a>/g,(blk)=>{ const n=S.notes[i++]; const t=teilBar(n); if(!t) return blk;
      return `<div class="card p-0 flex items-center" style="${n.gelesen?'':'border-color:#087A4B'}">${blk.replace('class="card p-4','class="p-4 flex-1 min-w-0').replace(/style="[^"]*"/,'')}<button class="btn-gold text-xs inline-flex items-center gap-1.5 shrink-0" style="padding:7px 13px;margin-right:14px;border-radius:999px" onclick="APLUS_teilenOeffnen('${t.art}','${Q(t.name)}','${Q(t.titel)}')">${typeof SHARE_IC!=='undefined'?SHARE_IC:''}Teilen</button></div>`; /* r59: Teilen rechts in der Zeile */ }); }; }catch(e){}

  // Story erstellen: Abzeichen zum Teilen anbieten
  try{ const _sc56=statusCreate; statusCreate=function(){ let h=_sc56.apply(this,arguments); if(!S.member) return h;
    if(!TS){ tsLaden().then(()=>{ if(route()==='create'&&!(document.activeElement&&document.activeElement.value)) render(); }); }
    const own=(isBasic()?[]:ME.badges||[]).filter(b=>b!=='Partner'&&typeof CHSeal==='function');
    if(!own.length) return h;
    const titelVon=b=>(typeof abzName==='function'?String(abzName(b)).replace(/<[^>]*>/g,''):b);
    const strip=`<section class="card p-4 space-y-3"><p class="text-[11px] uppercase tracking-wider text-muted font-semibold">Oder ein Abzeichen teilen</p><div class="flex gap-3 overflow-x-auto pb-1" style="scrollbar-width:none">${own.map(b=>{ const done=TS&&!frei('abzeichen',b,'story')&&!frei('abzeichen',b,'whatsapp');
      return `<button class="shrink-0 flex flex-col items-center gap-1 ${done?'opacity-40':''}" style="width:68px" ${done?'disabled title="Schon geteilt"':`onclick="APLUS_teilenOeffnen('abzeichen','${Q(b)}','${Q(titelVon(b))}')"`}>${CHSeal(b,46)}<span class="text-[10px] text-center leading-tight">${E(titelVon(b))}${done?'<br>✓ geteilt':''}</span></button>`; }).join('')}</div></section>`;
    const i=h.indexOf('<p id="sfErr"'); return i<0?h:h.slice(0,i)+strip+h.slice(i); }; }catch(e){}

  try{ const _rd56=render; render=function(){ const x=_rd56.apply(this,arguments); try{ pruefen(); }catch(e){} return x; }; }catch(e){}
})();


/* ===== r57 · Demo-Profile: Namen in Beispiel-Beiträgen und Kommentaren öffnen ein passendes Profil ===== */
(function(){
  const DP={
    Marco:['Closer',2,'Deutschland','Closer für Coaching-Programme · Remote · Burger-Tag nach dem ersten Abschluss der Woche 🍔',214,163,['Day One','Verified']],
    Sofia:['Setterin',3,'Deutschland','Setterin für Instagram-Leads · diese Woche remote am Meer 🌊',486,203,['Day One','Premium','Verified']],
    Lena:['Closerin & Teamleiterin',6,'Deutschland','Teamleiterin Closing · High-Ticket B2B · 312 Calls analysiert',1240,310,['Day One','Premium','Verified','High-Ticket']],
    Tobias:['Sales-Lead',12,'Schweiz','Baut Vertriebsteams und Funnels · Skripte, die nicht nach Skript klingen',982,141,['Premium','Verified','High-Ticket']],
    Amira:['Setterin',0,'Deutschland','Setterin seit drei Wochen · 80 Calls am Tag, sonntags Tee und Serie ☕',58,121,['Day One']],
    Felix:['Closer',4,'Österreich','Remote Closer aus Wien · 6 Uhr Gym, 9 Uhr erster Call',402,188,['Day One','Premium','Verified']],
    Hannah:['Setterin',1,'Deutschland','Setterin nebenberuflich, jeden Abend 18 bis 20 Uhr · höre jeden Call nach',176,149,['Day One','Verified']],
    Mia:['Setterin',0,'Deutschland','Starterin · erste Freischaltung geschafft · Kater als Einwand-Trainer 🐈',73,96,['Day One']],
    Jonas:['Closer',3,'Deutschland','Remote Closer · Einwände im Rollenspiel · Pitch-Training vor dem Spiegel 🪥',521,232,['Day One','Premium','Verified']],
    Kevin:['Closer',1,'Deutschland','Closer · Follow-up ist alles · auch um 20:40 noch am Telefon',133,117,['Day One','Verified']],
    Selin:['Setterin',0,'Deutschland','Setterin · am Wochenende bleibt das Handy drinnen ☀️',61,88,['Day One']],
    Daniel:['Außendienst',5,'Deutschland','Vertrieb vor Ort, B2B · Termine lieber persönlich als per Zoom',248,134,['Premium','Verified']],
    Laura:['Setterin',2,'Österreich','Setterin · eine Woche im Jahr Ski statt Headset ⛷️',197,175,['Day One','Verified']],
    Minh:['Closer',3,'Deutschland','Closer · 6:30 Gym, 9:00 erster Call · Energie kommt vom Training',309,142,['Day One','Premium','Verified']],
    Stefan:['Key-Account-Manager',9,'Deutschland','Key-Account im Mittelstand · Kundenbeziehungen über Jahre ❤️',764,201,['Premium','Verified','High-Ticket']],
    Niklas:['Closer',0,'Deutschland','Junior Closer · erster Deal im Großraumbüro 🔥',47,93,[]]
  };
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function rangVon(n){ const p=(POSTS||[]).find(x=>x.a===n); if(p) return p.r; for(const x of POSTS||[]) for(const c of (x.cm||[])) if(c[0]===n) return c[1]; return 'Starter'; }
  // Medaillen und Punkte passend zu Rang und Beiträgen
  const MED={Lena:[['Dranbleiber',5],['Creator',3],['Kommentator',4],['Helfer',4],['Top-Beitrag',1],['Erfolgsnachweis',2]],Tobias:[['Dranbleiber',4],['Helfer',5],['Lernstunde',3],['Erfolgsnachweis',3]],
    Stefan:[['Dranbleiber',3],['Erfolgsnachweis',2],['Helfer',2]],Sofia:[['Dranbleiber',2],['Creator',2],['Kommentator',1]],Jonas:[['Creator',3],['Kommentator',2],['Top-Beitrag',1]],
    Felix:[['Dranbleiber',3],['Creator',1]],Daniel:[['Dranbleiber',2],['Erfolgsnachweis',1]],Minh:[['Dranbleiber',2]],Marco:[['Creator',1]],Laura:[['Kommentator',1]],Hannah:[['Lernstunde',2]],Kevin:[['Dranbleiber',1]]};
  const PKT={Starter:[180,60],Rising:[1150,240],Performer:[3400,610],Dealmaker:[8900,1320]};
  window.APLUS_DP={DP,MED,PKT,rangVon};   // r98: für die Demo als angemeldetes Mitglied
  window.APLUS_demoProfil=function(n){
    if(!S.user&&n===ME.name){ closeModal(); go('profile'); return; }
    if(!DP[n]){ if(!S.user) go('login'); return; }
    try{ stopPlayer(); }catch(e){} closeModal(); try{ closeSheet(); }catch(e){}
    S.mpDemo=n; S._noRestore=true; if(route()==='mitglied'){ render(); window.scrollTo(0,0); } else go('mitglied'); };
  function seite(n){
    const [rolle,jahre,land,bio,fo,ge,bad]=DP[n], list=(POSTS||[]).filter(p=>p.a===n&&(p.img||p.imgs)), rang=rangVon(n), [pg,pm]=PKT[rang]||PKT.Starter;
    const s=typeof streakOf==='function'?streakOf(n):0, med=MED[n]||[];
    const back=`<button onclick="history.length>1?history.back():go('feed')" class="inline-flex items-center gap-1 text-sm font-semibold mb-4" style="color:#087A4B"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>Zurück</button>`;
    const line=[rolle, jahre?jahre+(jahre===1?' Jahr':' Jahre')+' Erfahrung':'Neu im Vertrieb', land, 'DE'+(jahre>2?', EN':'')];
    const mrow=med.map(([m,c])=>`<span class="relative" title="${m}: ${c}×" style="line-height:0">${CHMedal(m,34)}<span class="absolute -bottom-1 -right-1 text-[10px] font-bold text-gold bg-panel rounded-full px-1" style="line-height:1.4">${c}</span></span>`).join('');
    const bm=(bad.length||mrow)?`<div class="bm-row mt-4"><div class="bm-b">${bad.map(b=>badgeIcon(b,"go('login')")).join('')}</div>${mrow?`<div class="bm-m">${mrow}</div>`:''}</div>`:'';
    const stats=`<div class="card p-4 mt-4"><div class="grid grid-cols-3 text-center"><div><p class="font-serif" style="font-size:24px;line-height:1.1">${pg.toLocaleString('de-DE')}</p><p class="text-[11px] text-muted">Punkte gesamt</p></div><div class="border-l border-line"><p class="font-serif text-gold" style="font-size:24px;line-height:1.1">${pm.toLocaleString('de-DE')}</p><p class="text-[11px] text-muted">diesen Monat</p></div><div class="border-l border-line"><p class="font-serif" style="font-size:24px;line-height:1.1"><svg class="ci"><use href="#i-flamme"/></svg> ${s}</p><p class="text-[11px] text-muted">Tage in Folge</p></div></div></div>`;
    return `<div class="max-w-2xl mx-auto px-4 py-6">${back}
      <div class="card p-5 md:p-6"><div class="flex items-center gap-5">${skAv(n,96,avatar(n),'shrink-0')}
        <div class="min-w-0"><div class="text-xl">${nameRank(n,rang)}</div>
          <div class="flex gap-5 text-sm mt-2"><span><b>${fo}</b> Follower</span><span><b>${ge}</b> gefolgt</span><span><b>${list.length}</b> Beiträge</span></div></div></div>
        <p class="text-sm mt-4">${line.join(' · ')}</p><p class="text-sm text-muted mt-1">${E(bio)}</p>
        ${stats}${bm}
        <div class="grid grid-cols-3 gap-2 mt-5"><a href="#login" class="btn-gold text-center">Folgen</a><a href="#login" class="btn-ghost text-center">Nachricht</a><a href="#login" class="btn-ghost text-center">Teilen</a></div></div>
      <div class="flex gap-6 border-b border-line mt-8"><span class="pb-2 text-sm font-semibold" style="border-bottom:2px solid #087A4B">Beiträge</span></div>
      ${postGrid(list,false).replace('mt-8 grid','mt-4 grid')}</div>`; }
  if(typeof PAGES==='object'&&typeof PAGES.mitglied==='function'){ const _pm57=PAGES.mitglied;
    PAGES.mitglied=function(){ if(!S.member&&S.mpDemo&&DP[S.mpDemo]) return seite(S.mpDemo); return _pm57.apply(this,arguments); }; }
  try{ const _op57=openProfile; openProfile=function(){ S.mpDemo=null; return _op57.apply(this,arguments); }; }catch(e){}
})();


/* ===== r58 · Handy-App: kein Flackern mehr (nur Geändertes wird erneuert), Inhalte vorladen, flüssige Abstimmungen,
   Status-Hinweis neben dem Profilbild, kein Zoom beim Tippen, Beitragstext unter dem Bild, Zahnrad für eigene Beiträge ===== */
(function(){
  if(window.APLUS_R58) return; window.APLUS_R58=1;
  const APP=document.getElementById('app'); if(!APP) return;
  const IH=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'), OH=Object.getOwnPropertyDescriptor(Element.prototype,'outerHTML');

  /* ---------- 1) Schonend aktualisieren: gleiche Elemente bleiben stehen, nur Änderungen werden übernommen.
     Bilder laden dadurch nicht neu, Videos laufen weiter, Balken gleiten statt zu springen. ---------- */
  function parse(html){ const t=document.createElement('template'); IH.set.call(t,String(html)); return t.content; }
  function same(a,b){
    if(a.nodeType!==b.nodeType) return false; if(a.nodeType!==1) return a.nodeType===3||a.nodeType===8;
    if(a.tagName!==b.tagName) return false;
    if((a.id||b.id)&&a.id!==b.id) return false;
    if(/^(IMG|VIDEO|IFRAME|SOURCE|AUDIO)$/.test(a.tagName)&&a.getAttribute('src')!==b.getAttribute('src')) return false;
    if(a.tagName==='INPUT'&&a.type!==b.type) return false;
    return true; }
  const strong=(a,b)=>same(a,b)&&(a.nodeType!==1||a.getAttribute('class')===b.getAttribute('class'));
  function attrs(a,b){ const keep=a.tagName==='VIDEO';   // Videos: eigene Lade-Markierungen behalten (sonst lädt das Video neu)
    for(const at of [...a.attributes]){ if(b.hasAttribute(at.name)) continue; if(keep&&/^data-/.test(at.name)) continue;
      if(at.namespaceURI) a.removeAttributeNS(at.namespaceURI,at.localName); else a.removeAttribute(at.name); }
    for(const at of [...b.attributes]){ if(a.getAttribute(at.name)===at.value) continue;
      if(at.namespaceURI) a.setAttributeNS(at.namespaceURI,at.name,at.value); else a.setAttribute(at.name,at.value); } }
  function kids(a,b){
    const ids=new Map(), used=new Set(); for(let c=a.firstChild;c;c=c.nextSibling) if(c.nodeType===1&&c.id) ids.set(c.id,c);
    let cur=a.firstChild;
    for(const n of [...b.childNodes]){
      let m=null;
      if(n.nodeType===1&&n.id){ const o=ids.get(n.id); if(o&&!used.has(o)&&o.parentNode===a&&same(o,n)) m=o; }
      else { if(cur&&strong(cur,n)) m=cur;
        else { for(let c=cur;c;c=c.nextSibling){ if(c.nodeType===1&&c.id) continue; if(strong(c,n)){ m=c; break; } }
          if(!m&&cur&&!(cur.nodeType===1&&cur.id)&&same(cur,n)) m=cur; } }
      if(m){ used.add(m); if(m===cur) cur=cur.nextSibling; else a.insertBefore(m,cur); patch(m,n); }
      else a.insertBefore(n,cur);
    }
    while(cur){ const nx=cur.nextSibling; a.removeChild(cur); cur=nx; } }
  function patch(a,b){
    if(a.nodeType!==1){ if(a.nodeValue!==b.nodeValue) a.nodeValue=b.nodeValue; return; }
    attrs(a,b); const t=a.tagName;
    if(t==='TEXTAREA'){ const v=b.defaultValue; if(a.defaultValue!==v) a.defaultValue=v; if(a.value!==v) a.value=v; return; }
    if(t==='INPUT'){ if(a.type==='checkbox'||a.type==='radio') a.checked=b.defaultChecked; else if(a.type!=='file'){ const v=b.getAttribute('value')||''; if(a.value!==v) a.value=v; } return; }
    kids(a,b);
    if(t==='SELECT'){ const o=[...b.querySelectorAll('option')].find(x=>x.hasAttribute('selected')); const v=o?o.value:(a.options[0]&&a.options[0].value); if(v!=null&&a.value!==v) a.value=v; } }
  window.APLUS_morph=function(el,html){ kids(el,parse(html)); };
  // #app: beim Wechsel auf eine andere Seite wie bisher komplett neu, auf derselben Seite nur die Änderungen
  try{ Object.defineProperty(APP,'innerHTML',{configurable:true,get(){ return IH.get.call(this); },
    set(v){ let ok=false; try{ if(S._lastR===route()&&!S._r58full&&this.firstChild){ kids(this,parse(v)); ok=true; } }catch(e){ ok=false; }
      if(!ok) IH.set.call(this,v); S._r58full=false; }}); }catch(e){}
  // Einzelne Karten (Battle, Mitmach, Spotlight, Status-Leiste …) innerhalb der App ebenfalls schonend
  try{ Object.defineProperty(Element.prototype,'outerHTML',{configurable:true,get(){ return OH.get.call(this); },
    set(v){ try{ if(this!==APP&&this.isConnected&&APP.contains(this)){ const f=parse(v), real=[...f.childNodes].filter(n=>!(n.nodeType===3&&!n.nodeValue.trim()));
          if(real.length===1&&real[0].nodeType===1&&same(this,real[0])){ patch(this,real[0]); return; } } }catch(e){}
      OH.set.call(this,v); }}); }catch(e){}

  /* ---------- 2) Inhalte vorladen: Bilder der nächsten Beiträge und Profilbilder liegen schon bereit ---------- */
  const PRE=new Set();
  function pre(u){ if(!u||PRE.has(u)||PRE.size>400||!/^(https?:|\/)/.test(u)) return; PRE.add(u); const i=new Image(); i.decoding='async'; i.src=u; }
  function preFeed(){ try{ (S.rp||[]).slice(0,40).forEach(p=>{ pre(p.img); (p.imgs||[]).forEach(pre); pre(p.thumb); pre(p.av); });
      (S.st||[]).forEach(g=>pre(g.avatar_url)); }catch(e){} }
  if(typeof feedLoad==='function'){ const _fl58=feedLoad; feedLoad=function(){ const r=_fl58.apply(this,arguments); Promise.resolve(r).then(preFeed).catch(()=>{}); return r; }; }
  if(typeof stLoad==='function'){ const _sl58=stLoad; stLoad=function(){ const r=_sl58.apply(this,arguments); Promise.resolve(r).then(preFeed).catch(()=>{}); return r; }; }
  setTimeout(preFeed,1500);

  /* ---------- 3) Beitragstext unter das Bild (wie in der Demo), eigene Beiträge mit Zahnrad ---------- */
  if(typeof mapPost==='function'){ const _mp58=mapPost; mapPost=function(p){ const o=_mp58.apply(this,arguments);
      try{ if(o&&o.real&&(o.img||o.video||o.imgs)&&!o.vor) o.foto=true; }catch(e){} return o; }; }
  const GEAR=id=>`<button type="button" onclick="event.stopPropagation();APLUS_myPostMenu(${id})" class="text-muted p-1 -m-1 inline-flex items-center" title="Beitrag bearbeiten oder löschen" aria-label="Beitrag bearbeiten oder löschen"><svg class="ci" style="width:18px;height:18px"><use href="#i-einstellungen"/></svg></button>`;
  function gearHtml(h){ if(typeof h!=='string'||h.indexOf('postEdit(')<0&&h.indexOf('delPost(')<0) return h;
    return h.replace(/(?:<button onclick="event\.stopPropagation\(\);postEdit\((\d+)\)" class="text-muted text-xs">Bearbeiten<\/button>)?<button onclick="event\.stopPropagation\(\);delPost\((\d+)\)" class="text-muted text-xs" aria-label="Beitrag löschen">Löschen<\/button>/g,(m,a,b)=>GEAR(b)); }
  window.APLUS_myPostMenu=function(id){
    const all=[...(S.rp||[]),...(S.myPosts||[]),...(S.feedList||[]),...((S.mp&&S.mp.posts)||[]),...(S.onePost?[S.onePost]:[])], p=all.find(x=>x&&x.id===id);
    const canEdit=!!(p&&p.real&&typeof postEdit==='function');
    sheet(`<div class="flex justify-between items-center"><p class="font-semibold">Dein Beitrag</p><button onclick="closeSheet()" class="text-muted text-xl" aria-label="Schließen"><svg class="ci"><use href="#i-schliessen"/></svg></button></div>
      <div class="mt-3 space-y-2">${canEdit?`<button class="btn-ghost w-full text-left" onclick="closeSheet();postEdit(${id})"><svg class="ci"><use href="#i-bearbeiten"/></svg> Bearbeiten</button>`:''}
      <button class="btn-ghost w-full text-left" style="color:#e5484d" onclick="closeSheet();delPost(${id})"><svg class="ci"><use href="#i-loeschen"/></svg> Löschen</button></div>`); };
  ['feed','profile','mitglied'].forEach(k=>{ if(PAGES&&typeof PAGES[k]==='function'){ const _p=PAGES[k]; PAGES[k]=function(){ return gearHtml(_p.apply(this,arguments)); }; } });
  if(typeof onePostView==='function'){ const _ov58=onePostView; onePostView=function(h){ return _ov58.call(this,gearHtml(h)); }; }
  // Bilder im Feed nicht erst beim Hinscrollen anfordern (sind ohnehin vorgeladen)
  if(PAGES&&typeof PAGES.feed==='function'){ const _pf58=PAGES.feed; PAGES.feed=function(){ const h=_pf58.apply(this,arguments);
      return typeof h==='string'?h.replace(/(<img src="[^"]*" class="absolute inset-0 w-full h-full object-cover") loading="lazy">/g,'$1 decoding="async">'):h; }; }

  /* ---------- 4) Kein Zoom beim Tippen (iPhone), Feld „Was gibt's Neues?“ weiter oben ---------- */
  try{ const vp=document.querySelector('meta[name="viewport"]'); if(vp&&!/maximum-scale/.test(vp.content)) vp.content=vp.content+', maximum-scale=1'; }catch(e){}

  /* ---------- 5) Aussehen: Status-Hinweis mittig neben dem Profilbild, weiche Übergänge ---------- */
  try{ const st=document.createElement('style'); st.textContent=`
#strow > span.text-xs{align-self:flex-start!important;height:68px;display:flex!important;align-items:center;line-height:1.35}
@media (max-width:767px){ #cpT{font-size:16px!important} }
.mk-opt{transition:border-color .3s ease,background-color .3s ease,transform .15s ease}
.mk-opt:not([disabled]):active,.bt-c:active,.wb54-btns button:active{transform:scale(.97)}
.mk-bar{will-change:width}
@keyframes r58grow{from{width:0}}
.mk-opt.win .mk-bar,.mk-opt.mine .mk-bar,div.mk-opt .mk-bar{animation:r58grow .8s cubic-bezier(.2,.8,.2,1)}
.gw-bar i{transition:width .8s cubic-bezier(.2,.8,.2,1)}
#app article.card img{background:rgb(var(--line) / .35)}
html,body{-webkit-tap-highlight-color:transparent}
@media (max-width:767px){ .cp58{align-items:flex-start!important;padding-top:calc(env(safe-area-inset-top) + 18px)!important} }
`; document.head.appendChild(st); }catch(e){}
  try{ if(route()==='feed') render(); }catch(e){}
})();

/* ===== r60 · Abo-Hinweise (25.12.2026): Mitteilung „abo“ mit Knopf „Abo ansehen“, Link #abo aus Push und Mail öffnet das Abo-Fenster ===== */
(function(){
  if(window.APLUS_R60) return; window.APLUS_R60=1;
  const offen=()=>{ if(typeof plusModal==='function') plusModal('alle Funktionen nutzen'); };
  try{ if(typeof N_IC==='object') N_IC.abo='<svg class="ci"><use href="#i-sanduhr"/></svg>'; }catch(e){}
  // Antippen der Mitteilung öffnet das Abo-Fenster
  const _no=window.APLUS_noteOpen;
  window.APLUS_noteOpen=function(l,typ){ if(String(l||'').replace(/^#+/,'')==='abo') return offen(); return _no?_no.apply(this,arguments):undefined; };
  window.APLUS_aboOeffnen=offen;
  // Knopf „Abo ansehen“ unter dem Text
  try{ const _nr60=notesReal; notesReal=function(){ const h=_nr60.apply(this,arguments); if(!Array.isArray(S.notes)||!S.notes.some(n=>n&&n.typ==='abo')) return h;
    let i=0; return h.replace(/<a ([^>]*?)class="[^"]*text-sm flex gap-3 items-start[\s\S]*?<\/a>/g,(blk)=>{ const n=S.notes[i++]; if(!n||n.typ!=='abo'||!/class="card p-4/.test(blk)) return blk;
      return `<div class="card p-0" style="${n.gelesen?'':'border-color:#087A4B'}">${blk.replace('class="card p-4','class="p-4 pb-2').replace(/style="[^"]*"/,'')}<div style="padding:0 16px 14px 48px"><button class="btn-gold text-xs" style="padding:7px 14px;border-radius:999px" onclick="APLUS_aboOeffnen()">Plan ansehen</button></div></div>`; }); }; }catch(e){}
  // salesplace.de/app#abo (Push, Mail): Feed zeigen und Abo-Fenster öffnen, sobald angemeldet
  function hashAbo(){ if(String(location.hash||'').replace(/^#+/,'')!=='abo') return;
    try{ history.replaceState(null,'',location.pathname+location.search+'#feed'); }catch(e){}
    try{ S.route='feed'; render(); }catch(e){}
    const t0=Date.now(); (function w(){ if(S.member) return offen(); if(Date.now()-t0<600000) setTimeout(w,500); })(); }
  hashAbo(); window.addEventListener('hashchange',hashAbo);
})();

/* ===== r64 · Bezahlung über Polar (27.12.2026): Bestellübersicht, Mitgliedschaft, Kündigung, Widerruf, Mindestalter, Video erst nach Klick ===== */
(function(){
  if(window.APLUS_R64) return; window.APLUS_R64=1;
  const E=s=>esc(String(s??'')), $=id=>document.getElementById(id), nat=()=>!!window.CH_NATIVE_IOS, msg=t=>{ try{ toastMsg(t); }catch(e){ alert(t); } };
  const eur=v=>(+v).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
  const dt=x=>{ const d=new Date(x); return isNaN(d)?'':d.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Berlin'}); };
  const NAME={plus:'Plus',premium:'Premium',basic:'Basic',dayone:'Day One'};
  const css=document.createElement('style'); css.textContent=`
    .bz-t{width:100%;border-collapse:collapse;font-size:14px;margin-top:14px;border:1px solid rgb(var(--line));border-radius:14px;border-spacing:0;border-collapse:separate;overflow:hidden}
    .bz-t td{padding:9px 12px;vertical-align:top;border-top:1px solid rgb(var(--line))} .bz-t tr:first-child td{border-top:0} .bz-t td:first-child{color:rgb(var(--muted));width:34%} .bz-t td:last-child{font-weight:600}
    .bz-c{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.45;margin-top:12px;cursor:pointer;text-align:left} .bz-c input{width:20px;height:20px;flex:none;margin-top:1px;accent-color:#087A4B}
    .bz-err{color:#e5484d;font-size:13px;font-weight:600;margin:10px 0} .mg-t{border:0;border-radius:0;margin:0}
    .mg-l{display:block;width:100%;text-align:left;padding:13px 0;border-top:1px solid rgb(var(--line));font-size:14px;font-weight:600} .mg-l:first-child{border-top:0}
    .yt-klick{position:absolute;inset:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;color:#fff;background:radial-gradient(circle at 50% 35%,#0f3d2a,#07130d)} .yt-klick b{font-size:17px;line-height:1.25} .yt-h{font-size:12.5px;line-height:1.4;opacity:.8;max-width:300px}
    .yt-p{width:62px;height:62px;border-radius:50%;background:#fff;position:relative;flex:none} .yt-p:after{content:'';position:absolute;left:25px;top:19px;border-left:19px solid #087A4B;border-top:12px solid transparent;border-bottom:12px solid transparent}
    .sp-recht{font-size:12px;line-height:2;text-align:center;color:rgb(var(--muted))} .sp-recht a:hover,.sp-recht button:hover{text-decoration:underline}`;
  document.head.appendChild(css);

  async function bz(aktion,d){ const tok=typeof sesToken==='function'?await sesToken():SB_KEY;
    const r=await fetch(`${SB_URL}/functions/v1/bezahlung`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({aktion,...(d||{})})}); return r.json(); }
  const GRUND=r=>({noch_gratis:`Das hast du gerade gratis. Buchen kannst du ab ${dt(r.bis)}.`,gratis:'Du hast Premium schon gratis. Du musst nichts buchen.',schon:'Diesen Plan hast du schon.',
    gekuendigt:`Dein Plan ist gekündigt und läuft noch bis ${dt(r.bis)}. Danach kannst du neu buchen.`,warten:`Dein gebuchter Plan startet am ${dt(r.bis)}. Wechseln kannst du danach.`,
    einzeln:'Bitte nacheinander: erst den Plan wechseln, danach die Zahlweise.',automatisch:`Dein Jahr läuft bis ${dt(r.bis)}. Danach geht es automatisch monatlich weiter.`,geplant:`Der Wechsel zum ${dt(r.bis)} ist schon vorgemerkt.`,
    zahlung:'Die Zahlung hat nicht geklappt. Prüfe bitte deine Zahlungsart unter Einstellungen → Mitgliedschaft → Rechnungen und Zahlungsart.',zustimmung:'Bitte bestätige beide Punkte.',tempo:'Das waren viele Versuche. Probier es in einer Stunde noch einmal.',
    zu:'Pläne lassen sich noch nicht buchen. Wir schalten das in Kürze frei.',anmelden:'Bitte melde dich neu an.'})[r&&r.grund]||'Das hat nicht geklappt. Versuch es gleich noch einmal.';

  /* ---------- Bestellübersicht ---------- */
  let B=null;
  window.APLUS_abKauf=async function(k,z){ if(nat()) return; if(!S.member){ go('login'); return; }
    let r=null; try{ r=await rpc('plan_vorschau',{p_plan:k,p_zahlweise:z}); }catch(e){}
    if(!r) return msg('Pläne lassen sich noch nicht buchen. Wir schalten das in Kürze frei.');
    if(!r.ok) return msg(GRUND(r)); if(!r.kauf) return msg(GRUND({grund:'zu'}));
    B={r,z,agb:0,beginn:0}; bestell(); };
  function bestell(){ const r=B.r, jahr=r.zahlweise==='jaehrlich', je=jahr?'Jahr':'Monat', neu=r.art==='neu', run=r.art==='runter', spaet=Date.parse(r.start)-Date.now()>36e5, x=[];
    x.push(['Plan',`Salesplace ${NAME[r.plan]}${r.gratis_monat&&r.plan==='plus'?'<br><span class="font-normal">inklusive 1 Monat Premium, danach Plus</span>':''}`]);
    x.push(['Preis',`${eur(r.preis)} pro ${je}, inkl. USt.${r.rabatt?`<br><span class="font-normal">In den ersten 12 Monaten ${eur(r.preis_rabatt)} (10 % Partner-Rabatt)</span>`:''}${r.rabatt_weg?'<br><span class="font-normal">Der Gratis-Monat ersetzt den Partner-Rabatt.</span>':''}`]);
    x.push(['Zeitraum',jahr?'12 Monate, Zahlung einmal im Voraus':'1 Monat, Zahlung jeden Monat im Voraus']);
    if(neu) x.push([spaet?'Erste Zahlung':'Heute',spaet?`${dt(r.start)}${r.gratis_monat?', der erste Monat ist gratis':', bis dahin bleibt alles gratis'}`:`${eur(r.heute)} inkl. USt.`]);
    else if(r.art==='hoch') x.push(['Heute',`rund ${eur(r.heute)} inkl. USt.<br><span class="font-normal">Unterschied für den laufenden Zeitraum. Premium gilt sofort.</span>`]);
    else x.push(['Gilt ab',`${dt(r.start)}. Heute zahlst du nichts.`]);
    x.push(['Verlängerung',jahr?`Nach 12 Monaten monatlich für ${eur(r.preis_monat)} inkl. USt.`:'Jeden Monat um 1 Monat, bis du kündigst']);
    x.push(['Kündigung',jahr?'Jederzeit zum Ende der 12 Monate, danach jederzeit mit 1 Monat Frist':'Jederzeit zum Ende des laufenden Monats']);
    const o=$('abMd'); if(o) o.remove();
    const cb=(k,t)=>`<label class="bz-c"><input type="checkbox" id="bz-${k}" ${B[k]?'checked':''} onchange="APLUS_bzC('${k}',this.checked)"><span>${E(t)}</span></label>`;
    sheet(`<p class="font-serif text-2xl text-center">${run?'Zu Plus wechseln':neu?'Deine Bestellung':'Dein Wechsel'}</p>
      ${run?'':`<div class="mt-3">${cb('agb',r.texte.agb)}<p class="text-xs mt-1" style="margin-left:30px"><button class="text-gold font-semibold underline" onclick="legalOpen('agb')">AGB lesen</button> · <button class="text-gold font-semibold underline" onclick="legalOpen('widerruf')">Widerrufsbelehrung lesen</button></p>${cb('beginn',r.texte.beginn)}</div>`}
      <table class="bz-t">${x.map(z=>`<tr><td>${z[0]}</td><td>${z[1]}</td></tr>`).join('')}</table>
      <p id="bzErr" class="bz-err" role="alert"></p>
      <button id="bzGo" class="btn-gold w-full" style="padding:14px;font-size:16px" onclick="APLUS_bzGo(this)">${run?'Zu Plus wechseln':'zahlungspflichtig bestellen'}</button>
      <p class="text-[11px] text-muted text-center mt-2">${neu?'Im nächsten Schritt gibst du bei Polar deine Zahlungsart an.':'Bezahlt wird mit deiner hinterlegten Zahlungsart.'}</p>
      <button class="text-sm text-muted w-full mt-2" onclick="closeSheet();APLUS_abOffer()">Zurück</button>`); }
  window.APLUS_bzC=(k,v)=>{ if(B) B[k]=v?1:0; const e=$('bzErr'); if(e) e.textContent=''; };
  window.APLUS_bzGo=async function(b){ if(!B||b.disabled) return; const r=B.r, er=$('bzErr');
    if(r.art!=='runter'&&(!B.agb||!B.beginn)){ er.textContent='Bitte bestätige beide Punkte.'; return; }
    const t=b.textContent; b.disabled=true; b.textContent='Einen Moment …'; let j=null; try{ j=await bz('bestellen',{plan:r.plan,zahlweise:B.z,preis:+r.preis,agb:!!B.agb,beginn:!!B.beginn}); }catch(e){}
    if(j&&j.ok&&j.url&&/^https:\/\/([a-z0-9-]+\.)*polar\.sh\//.test(j.url)){ location.href=j.url; return; }
    if(j&&j.ok&&j.fertig){ const run=r.art==='runter'; sheet(`<div class="text-center space-y-2"><div style="font-size:34px;color:#087A4B"><svg class="ci"><use href="#i-erledigt"/></svg></div><p class="font-serif text-2xl">${r.art==='hoch'?'Willkommen bei Premium':'Dein Wechsel ist vorgemerkt'}</p><p class="text-sm text-muted">${r.art==='hoch'?'Alles ist sofort freigeschaltet.':run?`Ab ${dt(r.start)} hast du Plus.`:`Ab ${dt(r.start)} zahlst du jährlich.`} Die Bestätigung kommt per Mail.</p></div><button class="btn-gold w-full mt-4" onclick="closeSheet()">Fertig</button>`); MG=null; APLUS_abLoad(true); return; }
    if(j&&j.grund==='preis'){ er.textContent='Der Preis hat sich gerade geändert. Schau dir die Übersicht bitte noch einmal an.'; let n=null; try{ n=await rpc('plan_vorschau',{p_plan:r.plan,p_zahlweise:B.z}); }catch(e){} if(n&&n.ok){ B.r=n; bestell(); $('bzErr').textContent='Der Preis hat sich geändert. Das ist die neue Übersicht.'; } return; }
    b.disabled=false; b.textContent=t; er.textContent=GRUND(j||{}); };

  /* Zurück von Polar: warten, bis die Zahlung bestätigt ist */
  try{ const q=new URLSearchParams(location.search); if(q.get('bezahlt')==='1'){ history.replaceState(null,'',location.pathname+'#einstellungen'); S.route='einstellungen'; S.setSub='mitgliedschaft';
      const t0=Date.now(); let gesagt=0; (async function w(){ if(S.member){ if(!gesagt){ gesagt=1; msg('Danke! Wir prüfen gerade deine Zahlung.'); } S.abAt=0; await APLUS_abLoad(true);
          if(S.member.vertrag){ MG=null; render(); sheet(`<div class="text-center space-y-2"><div style="font-size:34px;color:#087A4B"><svg class="ci"><use href="#i-erledigt"/></svg></div><p class="font-serif text-2xl">Danke für dein Vertrauen</p><p class="text-sm text-muted">Dein Plan ${NAME[S.member.vertrag.plan]} ist aktiv. Die Bestätigung mit allen Angaben kommt per Mail.</p></div><button class="btn-gold w-full mt-4" onclick="closeSheet()">Los geht's</button>`); return; } }
        if(Date.now()-t0<120000) setTimeout(w,S.member?3000:500); else if(S.member) msg('Die Bestätigung dauert etwas länger. Du bekommst eine Mail, sobald dein Plan aktiv ist.'); })(); } }catch(e){}

  /* ---------- Fenster „Mitgliedschaft“ ---------- */
  let MG=null, mgAt=0, mgBusy=0;
  async function mgLoad(){ if(mgBusy) return; mgBusy=1; let j=null; try{ j=await rpc('mitgliedschaft',{}); }catch(e){} mgBusy=0; mgAt=Date.now(); MG=j&&j.ok?j:{fehler:1}; if(route()==='einstellungen'&&S.setSub==='mitgliedschaft') render(); }
  const rechtZeile=()=>`<a href="/kuendigen">Verträge hier kündigen</a> · <a href="/widerrufen">Vertrag widerrufen</a>`;
  window.APLUS_mgCard=function(){ if(!MG||Date.now()-mgAt>60000) setTimeout(mgLoad,0); const m=MG; if(!m) return '<div class="card p-4 text-sm text-muted">Lädt …</div>';
    const fuss=`<div class="card p-4"><p class="text-sm text-muted"><button class="hover:underline" onclick="legalOpen('agb')">AGB</button> · <button class="hover:underline" onclick="legalOpen('widerruf')">Widerruf</button> · <button class="hover:underline" onclick="legalOpen('datenschutz')">Datenschutz</button></p></div>`;
    if(m.fehler) return `<div class="card p-4 text-sm">Deine Mitgliedschaft lässt sich gerade nicht laden. <button class="text-gold font-semibold" onclick="APLUS_mgNeu()">Noch einmal versuchen</button></div><div class="card p-4"><a class="mg-l" href="/kuendigen">Verträge hier kündigen</a></div>${fuss}`;
    const v=m.vertrag, x=[], z=(a,b)=>x.push(`<tr><td>${a}</td><td>${b}</td></tr>`), je=v&&v.zahlweise==='jaehrlich'?'Jahr':'Monat';
    z('Plan',m.partner?'Premium als Partner':m.lebenslang?'Premium, lebenslang gratis':m.test_bis?'Testphase mit Premium':m.day_one&&m.abo==='dayone'?'Day One':NAME[m.abo]||'–');
    if(m.test_bis) z('Premium gratis bis',dt(m.test_bis)+' (Test)');
    if(m.tag_bis&&Date.parse(m.tag_bis)>Date.now()) z('Gewonnen',`${NAME[m.abo]} bis ${dt(m.tag_bis)}`);
    if(m.gratis_bis) z('Premium gratis bis',`${dt(m.gratis_bis)}, danach Plus`);
    if(m.werbe_bis&&Date.parse(m.werbe_bis)>Date.now()) z('Premium gratis bis',`${dt(m.werbe_bis)} (deine Prämie)`);
    if(m.day_one&&m.abo==='dayone') z('Gratis',Date.parse(m.day_one.premium_bis)>Date.now()?`Premium bis ${dt(m.day_one.premium_bis)}, danach Plus bis ${dt(m.day_one.bis)}`:`Plus bis ${dt(m.day_one.bis)}`);
    if(v){ if(m.abo!==v.plan) z('Gebucht',NAME[v.plan]);
      if(!nat()){ z('Preis',`${eur(v.preis)} pro ${je}, inkl. USt.<br><span class="font-normal">Dein fester Preis, solange du nicht kündigst${v.rabatt_bis&&Date.parse(v.rabatt_bis)>Date.now()?`. 10 % Partner-Rabatt bis ${dt(v.rabatt_bis)}`:''}</span>`); }
      z('Zahlweise',je==='Jahr'?'Jährlich':'Monatlich');
      if(v.gekuendigt) z('Gekündigt',`Läuft bis ${dt(v.endet_at)}, danach wird nichts mehr abgebucht`);
      else { const np=v.naechster_plan||v.plan, um=v.naechste_zahlweise&&v.naechste_zahlweise!==v.zahlweise;
        z(v.status==='trialing'?'Erste Abbuchung':'Nächste Abbuchung',dt(v.bis)+(!nat()&&!um&&np===v.plan?` · ${eur(v.preis_rabatt||v.preis)}`:''));
        if(np!==v.plan) z('Danach',`${NAME[np]}${nat()?'':` für ${eur(v.preis_monat)} im Monat`}`); else if(je==='Jahr') z('Danach',`Monatlich${nat()?'':` für ${eur(v.preis_monat)}`}, jederzeit kündbar`); }
      if(v.status==='past_due') z('Zahlung','<span style="color:#C0392B">Die letzte Zahlung ist fehlgeschlagen. Prüfe bitte deine Zahlungsart.</span>'); }
    z('Bewerbungen',`${+m.bewerbungen||0} von ${+m.limit||0} in diesem 30-Tage-Zeitraum<br><span class="font-normal">Neu ab ${dt(m.neu_ab)}</span>`);
    const kn=[]; if(!nat()&&!m.lebenslang&&!m.partner&&!(v&&v.gekuendigt)) kn.push(`<button class="mg-l" onclick="APLUS_mgPlan()">${v?'Plan wechseln':'Plan wählen'}</button>`);
    if(v&&v.naechster_plan&&v.naechster_plan!==v.plan&&!v.gekuendigt) kn.push(`<button class="mg-l" onclick="APLUS_mgBleib(this)">Bei ${NAME[v.plan]} bleiben, Wechsel zurücknehmen</button>`);
    if(v&&!nat()) kn.push('<button class="mg-l" onclick="APLUS_mgPortal(this)">Rechnungen und Zahlungsart</button>');
    if(v&&v.widerruf_bis) kn.push(`<a class="mg-l" href="/widerrufen" onclick="APLUS_mgWeiter()">Vertrag widerrufen <span class="font-normal text-muted">(möglich bis ${dt(v.widerruf_bis)})</span></a>`);
    kn.push('<a class="mg-l" href="/kuendigen" onclick="APLUS_mgWeiter()">Verträge hier kündigen</a>');
    return `<div class="card px-1 py-1"><table class="bz-t mg-t">${x.join('')}</table></div><div class="card px-4 py-1">${kn.join('')}</div>${fuss}`; };
  window.APLUS_mgNeu=()=>{ MG=null; render(); };
  window.APLUS_mgPlan=()=>APLUS_abOffer();
  // Angaben für die Formulare mitnehmen (nur in diesem Tab, nie in der Adresse)
  window.APLUS_mgWeiter=()=>{ try{ sessionStorage.setItem('sp_vertrag',JSON.stringify({name:ME.name||'',email:(S.member&&S.member.email)||'',nr:(MG&&MG.vertrag&&MG.vertrag.nr)||''})); }catch(e){} };
  window.APLUS_mgPortal=async b=>{ const t=b.textContent; b.disabled=true; b.textContent='Wird geöffnet …'; let j=null; try{ j=await bz('portal'); }catch(e){} if(j&&j.ok&&/^https:\/\/([a-z0-9-]+\.)*polar\.sh\//.test(j.url||'')){ location.href=j.url; return; } b.disabled=false; b.textContent=t; msg(GRUND(j||{})); };
  window.APLUS_mgBleib=async b=>{ b.disabled=true; let j=null; try{ j=await bz('behalten'); }catch(e){} if(j&&j.ok) msg('Der Wechsel ist zurückgenommen.'); else msg(GRUND(j||{})); MG=null; APLUS_abLoad(true); render(); };
  function hashMg(){ if(String(location.hash||'').replace(/^#+/,'')!=='mitgliedschaft') return; try{ history.replaceState(null,'',location.pathname+location.search+'#einstellungen'); }catch(e){} S.setSub='mitgliedschaft'; S.route='einstellungen'; try{ render(); }catch(e){} }
  hashMg(); window.addEventListener('hashchange',hashMg);

  /* ---------- Rechtliche Links überall, auch ohne Anmeldung ---------- */
  function links(){ const app=$('app'); if(!app) return;
    app.querySelectorAll(`button[onclick="legalOpen('agb')"]`).forEach(b=>{ const p=b.parentNode; if(!p||p.querySelector('a[href="/kuendigen"]')||p.closest('#lgov')||p.dataset.o||S.setSub==='mitgliedschaft'&&route()==='einstellungen'||b.closest('.sp-an')) return;
      p.insertAdjacentHTML('beforeend',`${p.querySelector(`button[onclick="legalOpen('widerruf')"]`)?'':` · <button class="hover:underline" onclick="legalOpen('widerruf')">Widerruf</button>`} · ${rechtZeile()}`); });
    if((route()==='login'||S.signup||S.invite)&&!S.member&&!app.querySelector('.sp-recht')){ const c=app.querySelector('.card'); if(c) c.insertAdjacentHTML('beforeend',`<p class="sp-recht">${LEGAL()} · <button onclick="legalOpen('widerruf')">Widerruf</button><br>${rechtZeile()}</p>`); } }
  try{ const _r=render; render=function(){ const x=_r.apply(this,arguments); try{ links(); }catch(e){} return x; }; }catch(e){}

  /* ---------- Mindestalter 18 bei jeder Registrierung ---------- */
  const alt18=`<label class="bz-c sp-an"><input type="checkbox" id="su18"><span>Ich bin mindestens 18 Jahre alt.</span></label>`;
  const ok18=er=>{ const c=$('su18'); if(c&&c.checked) return true; const e=$(er); if(e) e.textContent='Bitte bestätige, dass du mindestens 18 Jahre alt bist.'; return false; };
  try{ const _sv=signupView; signupView=function(){ return _sv.apply(this,arguments).replace('<p id="suErr"',alt18+'<p id="suErr"').replace('Mit dem Erstellen akzeptierst du AGB und Datenschutz.',`<span class="sp-an">Mit dem Erstellen gelten unsere <button class="underline" onclick="legalOpen('agb')">AGB</button>. Wie wir mit Daten umgehen, steht im <button class="underline" onclick="legalOpen('datenschutz')">Datenschutz</button>.</span>`); };
    const _sg=signupGo; signupGo=async function(){ if(!ok18('suErr')) return; return _sg.apply(this,arguments); };
    const _iv=inviteView; inviteView=function(){ return _iv.apply(this,arguments).replace('<p id="ivErr"',alt18+'<p id="ivErr"'); };
    const _ig=inviteGo; inviteGo=async function(){ if(!ok18('ivErr')) return; return _ig.apply(this,arguments); };
    const _ac=authCall; authCall=function(path,body){ if(path==='signup'&&body) body={...body,data:{...(body.data||{}),ab18_bestaetigt_at:new Date().toISOString()}}; return _ac.call(this,path,body); }; }catch(e){}

  /* ---------- Willkommens-Video: YouTube erst nach dem Klick ---------- */
  try{ const _vc=vidCard; vidCard=function(){ return _vc.apply(this,arguments).replace(/<iframe src="https:\/\/www\.youtube\.com\/embed\/([\w-]{11})[^>]*><\/iframe>/,(m,id)=>S.vidAn?`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="Video von Elias" style="width:100%;aspect-ratio:9/16;max-height:72vh;border:0;display:block;background:#000" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      :`<div style="position:relative;width:100%;aspect-ratio:9/16;max-height:72vh"><button type="button" class="yt-klick" onclick="S.vidAn=1;render()"><span class="yt-p" aria-hidden="true"></span><b>Video von Elias ansehen</b><span class="yt-h">Beim Start wird YouTube geladen, dabei gehen Daten an Google.</span></button></div>`); }; }catch(e){}

  try{ render(); }catch(e){}
})();

/* ===== r68 · Fehler aus der Demo (27.12.2026): Bewertung im Job-Detail, „Elite+“, Vorträge ab Plus, Live-Kalender in der Demo, Beispiel-Beitrag ===== */
(function(){
  // 1) Job-Detail: Stern als Symbol statt als Code. Nur genau dieser feste Baustein wird umgewandelt, alles andere bleibt maskiert.
  if(typeof jobDetail==='function'){ const _jd68=jobDetail;
    const ROH=esc('<svg class="ci"><use href="#i-stern_voll"/></svg> ');
    jobDetail=function(){ const h=_jd68.apply(this,arguments); return typeof h!=='string'?h:h.split(ROH).map((s,i)=>i?'<svg class="ci" aria-hidden="true"><use href="#i-stern_voll"/></svg> '+s.replace(/^(\d)\.(\d)/,'$1,$2'):s).join(''); }; }
  // 2) Ein Paket „Elite+“ gibt es nicht (Basic, Plus, Premium)
  try{ PERKS.forEach(x=>{ if(x[1]==='Exklusiv für Elite+') x[1]='Exklusiv für Premium'; }); }catch(e){}
  // 3) Partner-Vorträge laufen ab Plus, Fragen an den Sprecher nur mit Premium
  if(typeof partnerModal==='function'){ const _pm68=partnerModal; partnerModal=function(){ const r=_pm68.apply(this,arguments);
    try{ document.querySelectorAll('#modal p').forEach(e=>{ if(e.textContent.trim()==='Nächster Live-Vortrag, für Premium-Member') e.textContent='Nächster Live-Vortrag, ab Plus'; }); }catch(e){} return r; }; }
  // 4) Demo: der Live-Kalender ist öffentlich lesbar und wird auch in der Demo echt geladen (sonst nichts aus der Datenbank)
  if(window.CH_DEMO&&typeof rpc==='function'){ const _rp68=rpc; rpc=function(fn,body){
    if(fn!=='live_kalender') return _rp68.apply(this,arguments);
    return new Promise((ok,no)=>{ const x=new XMLHttpRequest(); x.open('POST',SB_URL+'/rest/v1/rpc/live_kalender'); x.setRequestHeader('apikey',SB_KEY); x.setRequestHeader('Content-Type','application/json');
      x.onload=()=>{ try{ x.status===200?ok(JSON.parse(x.responseText)):no(new Error('live_kalender '+x.status)); }catch(e){ no(e); } }; x.onerror=()=>no(new Error('live_kalender')); x.send(JSON.stringify(body||{})); }); };
    setTimeout(()=>{ if(S.pk&&!(S.pk.d||[]).length){ S.pk.d=null; S.pk.at=0; if(route()==='partner') render(); } },300); }   // Partner-Seite direkt geöffnet: der erste Abruf lief vor dieser Zeile ins Leere
  // 6) Beispiel-Beitrag ohne Aussage zu Geld oder Besitz
  try{ const p=POSTS.find(x=>x.id===201); if(p){ delete p.foto; delete p.img; p.tg=['Dranbleiben','Team'];
    p.t='Vor zwei Jahren hatte ich vor jedem Call Herzklopfen. Heute habe ich zum ersten Mal einen neuen Kollegen eingearbeitet, und er hat seinen ersten Termin gesetzt. 🙌';
    p.cm=[['Jonas','Performer','Stark! Womit habt ihr angefangen?'],['Lena','Dealmaker','Ich weiß noch, wie du angefangen hast 👏'],['Kevin','Rising','Das Herzklopfen kenne ich. Gut zu wissen, dass es besser wird.']]; } }catch(e){}
  try{ render(); }catch(e){}
})();

/* ===== r70 · Freiwilliger Partner-Code: bei der Anmeldung und unter „Mitgliedschaft“. Bonus wie beim Partner-Link, dazu der 10-Minuten-Call (r77: nur mit Code) ===== */
(function(){
  const E=s=>esc(String(s??'')), $=id=>document.getElementById(id), KEY='sp_pcode'; let ST=null, at=0, busy=0, lief=0;
  { const st=document.createElement('style'); st.textContent='.pc-in:not(:placeholder-shown){text-transform:uppercase}'; document.head.appendChild(st); }
  const nat=()=>!!window.CH_NATIVE_IOS, msg=t=>{ const v=$('pcMsg'); if(v) v.remove(); const d=document.createElement('div'); d.id='pcMsg'; d.setAttribute('role','status'); d.style.cssText='position:fixed;left:16px;right:16px;bottom:100px;z-index:80;max-width:420px;margin:0 auto;background:#0E1A2B;color:#fff;padding:13px 16px;border-radius:12px;font-size:14px;line-height:1.45;text-align:center'; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),6000); }, norm=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,24);
  const GR={leer:'Gib bitte deinen Code ein.',falsch:'Diesen Code gibt es nicht. Prüf ihn bitte noch einmal.',zu_oft:'Das waren zu viele falsche Versuche. Morgen geht es wieder.',zugeordnet:'Du bist schon einem Partner zugeordnet.',anderer:'Dieser Code gehört zu einem anderen Partner. Für dich gilt nur der Code des Partners, über den du gekommen bist.',mitglied:'Du bist über den Link eines Mitglieds gekommen. Dann gilt kein Partner-Code.',schon:'Du hast schon einen Code benutzt.',zu_spaet:'Ein Partner-Code gilt nur bei der Anmeldung und in den 7 Tagen danach.',gebucht:'Ein Partner-Code gilt nur, bevor du einen Plan buchst.',affiliate:'Du bist schon über einen anderen Empfehlungslink gekommen. Dann gilt kein Partner-Code.',eigen:'Diesen Code kannst du nicht benutzen.',partner:'Als Partner kannst du keinen Code benutzen.'};
  const BONUS=()=>(nat()?'':'10 % Rabatt auf dein erstes bezahltes Jahr, ')+'das Abzeichen deines Partners fürs Profil und einen kostenlosen 10-Minuten-Call mit ihm', WO='Noch keinen? Melde dich bei der Person, durch die du von Salesplace gehört hast. Ist sie Partner, gibt sie dir ihren Code.';
  const da=()=>{ try{ return route()==='einstellungen'&&S.setSub==='mitgliedschaft'; }catch(e){ return false; } };
  async function laden(){ if(busy) return; busy=1; let j=null; try{ j=await rpc('partner_code_stand',{}); }catch(e){} busy=0; at=Date.now(); ST=j&&j.ok?j:{}; if(da()&&!($('pcI')&&$('pcI').value)) render(); }
  async function einloesen(c){ let j=null; try{ j=await rpc('partner_code_einloesen',{p_code:c}); }catch(e){} if(j&&j.ok){ ST=null; at=0; try{ const m=await rpc('member_ich'); if(m&&m.id&&S.member) Object.assign(S.member,m); }catch(e){} try{ ptLoad(); }catch(e){} } return j; }
  function karte(){ if(!S.member||S.member.partner) return ''; if(!ST||Date.now()-at>60000) setTimeout(laden,0); const s=ST||{};
    if(s.partner) return `<div class="card p-4"><p class="font-semibold">Partner-Code von ${E(s.partner)}</p><p class="text-sm text-muted mt-1">Dein Code ist aktiv. Das Abzeichen und deinen Partner-Call findest du in deinem Profil.${nat()?'':' Der Rabatt wird bei der Buchung automatisch abgezogen.'}</p></div>`;
    if(!s.moeglich) return '';
    return `<div class="card p-4"><label class="font-semibold block" for="pcI">Partner-Code</label><p class="text-sm text-muted mt-1">${s.zu?`Du bist über ${E(s.zu)} gekommen. Mit dem Code dieses Partners bekommst du zusätzlich einen kostenlosen 10-Minuten-Call. Frag einfach danach.`:`Damit gibt es ${BONUS()}. ${WO}`} Du kannst ihn eingeben bis ${new Date(s.bis).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'})}${nat()||s.zu?'.':' und nur vor deiner ersten Buchung.'}</p>
      <div class="flex gap-2 mt-3"><input id="pcI" class="input text-sm pc-in" style="flex:1;min-width:0" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Zum Beispiel NAME-AB12" onkeydown="if(event.key==='Enter')APLUS_pcGo($('pcB'))"><button id="pcB" class="btn-gold text-sm" onclick="APLUS_pcGo(this)">Einlösen</button></div>
      <p id="pcE" class="bz-err" role="alert" style="margin:8px 0 0"></p>${nat()||s.zu?'':'<p class="text-xs text-muted mt-1">Der Rabatt ist nicht mit anderen Aktionen kombinierbar.</p>'}</div>`.replace("APLUS_pcGo($('pcB'))","APLUS_pcGo(document.getElementById('pcB'))"); }
  try{ const _mg=APLUS_mgCard; window.APLUS_mgCard=function(){ const h=_mg.apply(this,arguments); try{ return h+karte(); }catch(e){ return h; } }; }catch(e){}
  window.APLUS_pcGo=async b=>{ const c=norm($('pcI').value), er=x=>{ const e=$('pcE'); if(e) e.textContent=x; }; if(!c) return er(GR.leer); if(b.disabled) return; b.disabled=true; er('');
    const j=await einloesen(c); if(j&&j.ok){ msg('Dein Code ist aktiv.'); $('pcI').value=''; await laden(); return; } b.disabled=false; er(GR[j&&j.grund]||'Das hat nicht geklappt. Versuch es bitte noch einmal.'); };
  /* Feld bei der Anmeldung: wird gemerkt und nach dem ersten Login eingelöst */
  const feld=id=>`<label class="text-sm block" for="${id}">Partner-Code <span class="text-muted">(freiwillig)</span></label><input class="input pc-in" id="${id}" style="margin-top:6px" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Zum Beispiel NAME-AB12"><p class="text-xs text-muted" style="margin-top:6px">Damit gibt es ${BONUS()}. ${WO}</p>`;
  const merken=id=>{ const e=$(id), c=e?norm(e.value):''; try{ if(c) localStorage.setItem(KEY,JSON.stringify({c,at:Date.now()})); else localStorage.removeItem(KEY); }catch(x){} };
  try{ const _sv=signupView; signupView=function(){ return _sv.apply(this,arguments).replace('<label class="bz-c sp-an">',m=>`<div>${feld('suC')}</div>${m}`); }; const _sg=signupGo; signupGo=async function(){ merken('suC'); return _sg.apply(this,arguments); };
    const _iv=inviteView; inviteView=function(){ return _iv.apply(this,arguments).replace('<label class="bz-c sp-an">',m=>`<div>${feld('ivC')}</div>${m}`); }; const _ig=inviteGo; inviteGo=async function(){ merken('ivC'); return _ig.apply(this,arguments); }; }catch(e){}
  async function offen(){ if(lief||!S.member||S.member.partner) return; let o=null; try{ o=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){} if(!o||!o.c) return; lief=1;
    if(Date.now()-o.at>7*864e5){ try{ localStorage.removeItem(KEY); }catch(e){} return; }
    await new Promise(r=>setTimeout(r,3000)); const j=await einloesen(o.c); if(!j) return; try{ localStorage.removeItem(KEY); }catch(e){}
    if(j.ok) msg(`Dein Partner-Code von ${j.partner||'deinem Partner'} ist aktiv.`); else if(j.grund==='falsch') msg('Dein Partner-Code hat nicht gestimmt. Du kannst ihn unter Einstellungen, Mitgliedschaft noch einmal eingeben.'); else if(j.grund==='mitglied'||j.grund==='anderer') msg(GR[j.grund]); }
  try{ const _r=render; render=function(){ const x=_r.apply(this,arguments); if(!lief&&S.member) setTimeout(offen,0); return x; }; }catch(e){}
})();

/* ===== r75 · Geschenk-Call: Wer den Code eines Partners eingibt (r77), darf einmal 10 Minuten mit ihm sprechen. Hinweis einmal beim Login, danach Karte im Profil ===== */
(function(){
  const E=s=>esc(String(s??'')), vor=n=>String(n||'').trim().split(/\s+/)[0]||'deinem Partner'; let G=null, wartet=0;
  const bild=(n,px,rand)=>`<span style="width:${px}px;height:${px}px;border-radius:50%;overflow:hidden;flex:none;display:block${rand?';border:2px solid #D9B45A':''}">${avatar(n)}</span>`;
  const akt=()=>!!(G&&G.id&&S.member&&!S.member.partner);
  async function laden(){ let j=null; try{ j=await rpc('mein_geschenk_call',{}); }catch(e){} G=j&&j.ok&&j.id?j:(j&&j.ok?null:G); if(akt()&&G.status==='offen'&&!G.gesehen&&!G.frei) zeigen(); }
  try{ const _pl=ptLoad; ptLoad=async function(){ if(S.member&&!window.CH_DEMO) await laden(); return _pl.apply(this,arguments); }; }catch(e){}
  /* Punkte-Gutscheine: das Geschenk hat eine eigene Karte */
  try{ const _gl=gsList; gsList=function(l){ return _gl.call(this,G&&G.id?(l||[]).filter(v=>v.id!==G.id):l); }; }catch(e){}
  const bis=()=>G.gueltig_bis?GS_D(G.gueltig_bis):'';
  /* Hinweis erst zeigen, wenn kein anderes Fenster offen ist und niemand tippt */
  function ruhig(){ try{ if(document.hidden||document.getElementById('chsplash')||document.getElementById('pcMsg')||document.getElementById('psheet')||S.player) return false; const m=document.getElementById('modal'); if(!m||m.innerHTML) return false;
    if(!['feed','profile','forum','jobs','markt','live'].includes(route())) return false; if(document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return false;
    const e=document.elementFromPoint(innerWidth/2,innerHeight/2); return !!e&&(e===document.body||e===document.documentElement||!!e.closest('#app')); }catch(e){ return false; } }
  function zeigen(){ if(wartet) return; wartet=1; const t=setInterval(()=>{ if(!akt()||G.status!=='offen'||G.gesehen||G.frei){ clearInterval(t); wartet=0; return; } if(!ruhig()) return; clearInterval(t); wartet=0; G.gesehen=true; rpc('geschenk_call_gesehen',{}).catch(()=>{});
    const n=G.partner, v=E(vor(n));
    ptModal(`<div id="gcHin" style="text-align:center" class="space-y-3"><div style="display:flex;justify-content:center">${bild(n,84,1)}</div><h3 class="font-serif" style="font-size:24px;line-height:1.2">Dein Geschenk von ${v}</h3>
      <p class="text-sm">Du bist über <b>${E(n)}</b> beigetreten und darfst einen <b>Partner-Call</b> einlösen: 10 Minuten persönlich mit ${v}, kostenlos.</p>
      <button class="btn-gold w-full" onclick="APLUS_gc()">Termin aussuchen</button><button class="btn-ghost w-full" onclick="closeModal()">Später</button>
      <p class="text-xs text-muted">Du findest das Geschenk auch in deinem Profil.${bis()?` Gültig bis ${bis()}.`:''}</p></div>`); },1500); }
  const leer=n=>ptModal(`<h3 class="font-serif text-xl">Noch keine Termine</h3><p class="text-sm text-muted">${E(n||'Dein Partner')} hat noch keine Zeiten eingetragen. Dein Geschenk bleibt gespeichert${bis()?` und ist bis ${bis()} gültig`:''}. Schau bald noch einmal in dein Profil.</p><button class="btn-gold w-full" onclick="closeModal()">Alles klar</button>`);
  /* Das Geschenk wird nur über feste Termine eingelöst, nie „per Nachricht“ */
  try{ const _ps=ptSlots; ptSlots=async function(id,pid){ const r=await _ps.apply(this,arguments); if(G&&G.id===id){ const m=document.getElementById('modal'); if(m&&/ptRedeemGo\(/.test(m.innerHTML)) leer((PARTNERS.find(p=>p.pid===pid)||{}).n||G.partner); } return r; }; }catch(e){}
  window.APLUS_gcId=()=>G&&G.id||null;
  window.APLUS_gc=()=>{ if(!akt()) return; if(!G.frei) return ptSlots(G.id,G.pid);
    const ps=PARTNERS.filter(p=>p.real&&p.pid&&(p.calls||(S.ptCal10||{})[p.pid])); if(!ps.length) return leer('Zurzeit');
    ptModal(`<h3 class="font-serif text-xl">Geschenk-Call einlösen</h3><p class="text-sm text-muted">Wähl einen Partner für deinen 10-Minuten-Call.</p>${ps.map(p=>`<button class="w-full flex items-center gap-3 p-3 rounded-xl border border-line text-left hover:border-gold" onclick="ptSlots(${G.id},${p.pid})">${bild(p.n,40)}<span><b class="block text-sm">${E(p.n)}</b><span class="text-xs text-muted">${E(p.bereich||p.s)}</span></span></button>`).join('')}`); };
  function karte(){ if(!akt()) return ''; const n=G.partner||G.wahl, t=G.termin, w=(titel,text,knopf)=>`<div id="gcKarte" class="card p-4 mt-5" style="background:linear-gradient(135deg,rgba(217,180,90,.18),rgba(8,122,75,.10));border-color:rgba(217,180,90,.6)"><div class="flex items-center gap-3">${t||n?bild((t&&t.partner)||n,52):''}<div class="min-w-0"><p class="font-semibold">${titel}</p><p class="text-xs text-muted">${text}</p></div></div>${knopf}</div>`,
      kn=x=>`<button class="btn-gold w-full text-sm mt-3" onclick="APLUS_gc()">${x}</button>`, g=bis()?`<br>gültig bis ${bis()}`:'';
    if(G.status==='offen') return G.frei?w('Dein Geschenk-Call','10 Minuten mit einem Partner deiner Wahl'+g,kn('Partner aussuchen')):w(`Dein Geschenk von ${E(vor(n))}`,`10-Minuten-Call mit ${E(n)}${g}`,kn('Termin aussuchen'));
    if(G.status==='warteschlange') return w(`Warteliste bei ${E(G.wahl||n||'deinem Partner')}`,'Sobald ein Termin frei ist, kannst du ihn hier buchen.'+g,kn(G.frei?'Partner aussuchen':'Termine ansehen'));
    if(G.status==='eingeloest'&&G.kalender&&Date.now()-new Date(G.kalender)<30*864e5) return w(`Dein Call mit ${E(G.wahl||n||'deinem Partner')} ist gebucht`,'Termin und Link stehen in der E-Mail aus dem Kalender.','');   // r86
    if(G.status==='gebucht'&&t&&new Date(t.start).getTime()>Date.now()-36e5) return w(`Call mit ${E(t.partner)}`,GS_DT(t.start),`<div class="flex gap-2 mt-3">${t.link?`<a class="btn-gold text-sm text-center" style="flex:1" href="${E(t.link)}" target="_blank" rel="noopener">Link zum Call</a>`:''}${new Date(t.start)-Date.now()>24*3600e3?`<button class="btn-ghost text-sm" style="flex:1" onclick="ptCancel(${+t.id},this)">Absagen</button>`:''}</div>${t.link?'':'<p class="text-xs text-muted mt-2">Den Link schickt dir dein Partner im Chat.</p>'}`);
    return ''; }
  try{ const _pp=PAGES.profile; PAGES.profile=function(){ const h=_pp.apply(this,arguments); try{ const k=karte(); if(!k) return h; const i=h.indexOf('<div class="card p-4 mt-5" id="skcard">'); return i<0?h.replace('<div class="mt-7">',()=>k+'<div class="mt-7">'):h.slice(0,i)+k+h.slice(i); }catch(e){ return h; } }; }catch(e){}
})();

/* ===== r81 · Blockieren überall, Basic-Hinweis im Partnerfenster, Mitteilungen für Partner, Beitrags-Limit mit Uhrzeit ===== */
(function(){
  const E=s=>esc(String(s??'')), msg=t=>{ try{ toastMsg(t); }catch(e){ alert(t); } }, vor=n=>String(n||'').trim().split(/\s+/)[0]||'dieses Mitglied';
  const X='<svg class="ci"><use href="#i-schliessen"/></svg>';

  /* ---------- 1) Limit: 2 Beiträge in 24 Stunden, gezählt ab dem ersten ---------- */
  window.APLUS_limTxt=function(j){ const n=+(j&&j.max)||2, d=j&&j.ab?new Date(j.ab):null, satz=`Du hast in den letzten 24 Stunden schon ${n} ${n===1?'Beitrag':'Beiträge'} gepostet.`;
    if(!d||isNaN(d)) return satz+' Der nächste geht, sobald dein ältester davon 24 Stunden alt ist.';
    d.setSeconds(59,999); const uhr=new Date(d.getTime()+1).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}), heute=new Date(d.getTime()+1).toDateString()===new Date().toDateString();
    return `${satz} Der nächste geht ${heute?'heute':'morgen'} ab ${uhr} Uhr.`; };

  const BL='Das geht nicht: Ihr habt euch blockiert.', _rpc81=rpc;
  rpc=async function(fn){ const r=await _rpc81.apply(this,arguments);
    if(r&&r.ok===false){
      if(fn==='post_neu'&&r.grund==='limit') throw new Error(APLUS_limTxt(r));
      if(r.grund==='blockiert'){
        if(fn==='nachricht_senden') r.text=BL;
        else if(/^(folgen_umschalten|forum_antwort_neu|forum_antwort_auf|forum_hilfreich_umschalten|post_like)$/.test(fn)) msg(BL); }
    }
    return r; };

  /* ---------- 2) Blockieren: auch auf der Profilseite und im Chat; danach alles neu laden ---------- */
  window.APLUS_blkNeu=function(mid){
    try{ const h=S.cur&&S.cur[0]==='m'?convHead():null; if(h&&+h.mid===mid){ S.cur=null; S.cmsg=null; } }catch(e){}
    S.st=undefined; S.mp=null; S.fl={}; S.htCache={}; S._srHtml=''; S.bd=null; S.kontakte=null; if(S.hl) S.hl={}; if(S.pl51) delete S.pl51[mid];
    [()=>chatsLoad(),()=>bLoad(),()=>notesLoad(),()=>S.thread&&forumList(S.thread)].forEach(f=>{ try{ const p=f(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }); };
  const knopf=(id,name,st)=>` <button type="button" class="text-[11px] ${st?'':'text-muted '}mt-3" style="margin-left:14px${st?';color:#8FA0B8':''}" onclick="APLUS_blk(${+id},'${E(String(name||'').replace(/['\\]/g,''))}')">${E(vor(name))} blockieren</button>`;
  try{ const _mg=PAGES.mitglied; PAGES.mitglied=function(){ let h=_mg.apply(this,arguments);
    try{ const p=S.mp&&S.mp.p; if(!p||!S.member||+p.id===+S.member.id||typeof h!=='string') return h;
      if(p.blockiert) return h.replace(/<div class="(?:grid grid-cols-3|flex flex-wrap) gap-2 mt-5"><button id="mmBtn"[\s\S]*?<\/div>/,()=>`<div class="rounded-xl p-3 mt-5 text-sm" style="background:rgba(229,72,77,.08);border:1px solid rgba(229,72,77,.35)">Du hast ${E(vor(p.name))} blockiert. Ihr seht euch gegenseitig nicht. <button type="button" class="text-gold underline" onclick="APLUS_unblk(${+p.id},this)">Aufheben</button></div>`);
      const k=`fReport('member',${p.id})">Profil melden</button>`; return h.replace(k,()=>k+knopf(p.id,p.name,!!p.partner_info));
    }catch(e){ return h; } }; }catch(e){}
  window.APLUS_chatMenu=function(){ const h=convHead(); if(!h||!h.mid) return;
    sheet(`<div class="flex justify-between items-center"><p class="font-semibold">Chat mit ${E(vor(h.name))}</p><button onclick="closeSheet()" class="text-muted text-xl" aria-label="Schließen">${X}</button></div>
      <div class="mt-3 space-y-2"><button class="btn-ghost w-full text-left" onclick="closeSheet();fReport('member',${+h.mid})"><svg class="ci"><use href="#i-hinweis"/></svg> Profil melden</button>
      <button class="btn-ghost w-full text-left" style="color:#e5484d" onclick="APLUS_blk(${+h.mid},'${E(String(h.name||'').replace(/['\\]/g,''))}')"><svg class="ci"><use href="#i-verboten"/></svg> ${E(vor(h.name))} blockieren</button></div>`); };
  try{ const _cv81=convHtml; convHtml=window.convHtml=function(){ const h=_cv81.apply(this,arguments);
    try{ const c=S.cur&&S.cur[0]==='m'?convHead():null; if(!c||!c.mid||!S.member) return h;
      return h.replace(/(<button class="cx-hb" onclick="openProfile\(\d+\)"[\s\S]*?<\/button>)/,(m)=>m+`<button type="button" class="cx-hb" onclick="APLUS_chatMenu()" title="Mehr" aria-label="Mehr Optionen" style="font-size:20px;line-height:1">⋯</button>`);
    }catch(e){ return h; } }; }catch(e){}

  /* ---------- 3) Basic und Partner: Buchen geht (ohne Rabatt), Schreiben ab Plus. Hinweis als kleines Fenster mit x ---------- */
  const basic=()=>!!(S.member&&typeof isBasic==='function'&&isBasic());
  window.APLUS_pkZu=()=>{ const d=document.getElementById('pkMd'); if(d) d.remove(); };
  window.APLUS_pkInfo=function(pid,name){ APLUS_pkZu(); const n=vor(name), B=window.APLUS_bk&&APLUS_bk[pid], hat=!!(B&&B.o&&B.o.length), nat=!!window.CH_NATIVE_IOS;
    const d=document.createElement('div'); d.id='pkMd'; d.className='fixed inset-0 flex items-center justify-center p-4'; d.style.cssText='z-index:310;background:rgba(4,8,14,.55)'; d.onclick=e=>{ if(e.target===d) APLUS_pkZu(); };
    d.innerHTML=`<div class="card w-full p-5 relative" role="dialog" aria-modal="true" aria-label="Nachricht an ${E(n)}" style="max-width:340px">
      <button type="button" class="absolute text-muted text-xl" style="top:6px;right:8px;width:40px;height:40px" onclick="APLUS_pkZu()" aria-label="Schließen">${X}</button>
      <p class="font-serif text-xl" style="padding-right:36px">Schreiben geht ab Plus</p>
      <p class="text-sm text-muted mt-2">${nat?`Mit deinem Plan kannst du ${E(n)} nicht direkt anschreiben.`:`Mit Plus oder Premium kannst du ${E(n)} direkt anschreiben.`} ${hat?'Leistungen kannst du auch mit Basic buchen, nur ohne Member-Rabatt. Nach der Buchung könnt ihr euch in deinen Nachrichten schreiben.':`Leistungen zum Buchen hat ${E(n)} gerade nicht eingetragen.`}</p>
      ${hat?`<button type="button" class="btn-gold w-full mt-4" onclick="APLUS_pkZu();APLUS_bkOpen(${+pid},0)">Leistung buchen</button>`:''}
      ${nat?'':`<button type="button" class="${hat?'btn-ghost':'btn-gold'} w-full ${hat?'mt-2':'mt-4'}" onclick="APLUS_pkZu();APLUS_abOffer('Partner direkt anschreiben')">Pläne ansehen</button>`}</div>`;
    document.body.appendChild(d); };
  try{ const _pm81=partnerModal; partnerModal=window.partnerModal=function(p){ const res=_pm81.apply(this,arguments);
    try{ if(!p||!p.real||!p.pid||!basic()) return res; const f=`APLUS_pkInfo(${+p.pid},'${E(String(p.n).replace(/['\\]/g,''))}')`, B=APLUS_bk[p.pid], hat=!!(B&&B.o&&B.o.length);
      const pm=document.getElementById('pmsg'); if(pm) pm.innerHTML=`<button type="button" class="input text-sm w-full text-left text-muted" style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:46px" onclick="${f}"><span>Schreib ${E(vor(p.n))} eine Nachricht …</span><svg class="ci"><use href="#i-sperren"/></svg></button>`;
      document.querySelectorAll('#modal button').forEach(b=>{ const o=b.getAttribute('onclick')||'';
        if(b.textContent.trim()==='Nachricht'){ b.style.display=''; b.setAttribute('onclick',f); }
        else if(b.classList.contains('btn-gold')&&!hat&&/pmtxt/.test(o)) b.setAttribute('onclick',f); });
    }catch(e){} return res; }; }catch(e){}
  /* Partner-Profilseite: „Nachricht“ mit Basic öffnet dasselbe Fenster */
  try{ const _sc81=startChat; startChat=window.startChat=function(mid){
    if(basic()){ const pt=(typeof PARTNERS!=='undefined'?PARTNERS:[]).find(x=>x&&x.real&&x.mid&&+x.mid===+mid&&x.pid);
      if(pt){ window.APLUS_bk=window.APLUS_bk||{}; if(!APLUS_bk[pt.pid]) APLUS_bk[pt.pid]={n:pt.n,o:((S.ptAll&&S.ptAll[pt.n])||[]).filter(x=>x&&x.t)}; return APLUS_pkInfo(pt.pid,pt.n); } }
    return _sc81.apply(this,arguments); }; }catch(e){}

  /* ---------- 4) Mitteilungen für Partner führen ins Partnerportal ---------- */
  const portal=()=>{ location.href='/partner'; };
  try{ const _no81=window.APLUS_noteOpen; window.APLUS_noteOpen=function(l){ if(String(l||'').replace(/^#+/,'')==='partnerportal') return portal(); return _no81.apply(this,arguments); }; }catch(e){}
  const ziel=()=>{ if(location.hash.replace(/^#+/,'')!=='partnerportal') return; try{ history.replaceState(null,'',location.pathname+location.search+'#feed'); }catch(e){} portal(); };
  window.addEventListener('hashchange',ziel); ziel();

  /* ---------- 5) Geschenk-Karte: fehlte nach dem Neuladen, wenn die Punkte schneller da waren als diese Datei ---------- */
  try{ if(S.member&&!window.CH_DEMO) ptLoad(); }catch(e){}
  try{ render(); }catch(e){}
})();

/* ===== r82 · Chat-Text bleibt bei Verbindungsabbruch, Bild-Links erneuern, HEIC-Fotos, Gast-Platz der Partner ===== */
(function(){
  if(window.APLUS_r82) return; window.APLUS_r82=1;

  /* 1) Bricht das Senden ab, steht der Text wieder im Feld */
  try{ const _cs=window.cSend; window.cSend=async function(){
    const i=document.getElementById('cminput'), v=(i&&i.value||'').trim(), k=S.cur; const r=await _cs.apply(this,arguments);
    if(v&&S.cur===k&&S.cerr==='Keine Verbindung.'){ const n=document.getElementById('cminput'); if(n&&!n.value.trim()){ n.value=v; S.cdraft=v; } }
    return r; }; }catch(e){}

  /* 2) Links zu Chat-Bildern gelten 1 Stunde: nach 50 Minuten neu holen */
  try{ const at={}, _su=window.signUrl; window.signUrl=async function(p){ const alt=S.surl[p]; const u=await _su.apply(this,arguments); if(!alt||!at[p]) at[p]=Date.now(); return u; };
    const weg=()=>{ const g=Date.now()-50*60000; Object.keys(S.surl||{}).forEach(p=>{ if(!at[p]) at[p]=Date.now(); else if(at[p]<g){ delete S.surl[p]; delete at[p]; } }); };
    setInterval(weg,60000); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') weg(); });
    window.APLUS_surlAlt=ms=>{ Object.keys(at).forEach(p=>at[p]-=ms); weg(); }; }catch(e){}

  /* 3) iPhone-Fotos (HEIC): umwandeln, wenn der Browser sie lesen kann, sonst klar sagen */
  const HEIC='Dieses Fotoformat (HEIC) kann dein Browser nicht lesen. Speichere das Foto als JPG oder mach einen Screenshot davon und wähl den aus.';
  const istHeic=f=>!!f&&(/^image\/hei[cf]/i.test(f.type||'')||/\.hei[cf]$/i.test(f.name||''));
  async function jpg(f){ const url=URL.createObjectURL(f);
    try{ const im=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>no(new Error(HEIC)); i.src=url; });
      const k=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.round(im.naturalWidth*k); c.height=Math.round(im.naturalHeight*k); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.9)); if(!b) throw new Error(HEIC); return new File([b],String(f.name||'foto').replace(/\.[^.]*$/,'')+'.jpg',{type:'image/jpeg'});
    } finally { URL.revokeObjectURL(url); } }
  try{ const _up=window.upload; window.upload=async function(f){ const a=[...arguments]; if(istHeic(f)) a[0]=await jpg(f); return _up.apply(this,a); }; }catch(e){}
  try{ const _sh=window.shrinkImg; window.shrinkImg=async function(f){ const a=[...arguments]; if(istHeic(f)) a[0]=await jpg(f); return _sh.apply(this,a); }; }catch(e){}

  /* 4) Gast eines Partners: Link von der Website mit dem Konto verbinden */
  async function gast(){ let t=null; try{ t=localStorage.getItem('ch_gast'); }catch(e){} if(!t||!S.member||window.CH_DEMO) return;
    try{ const j=await rpc('gast_einloesen',{p_token:t}); try{ localStorage.removeItem('ch_gast'); }catch(e){}
      if(j&&j.ok&&j.dabei){ try{ const m=await rpc('member_ich'); if(m&&m.id&&S.member) Object.assign(S.member,m); }catch(e){} try{ render(); }catch(e){}
        setTimeout(()=>alert('Willkommen als Gast von '+(j.partner||'einem Salesplace-Partner')+'! '+(S.member&&S.member.abo==='plus'?'Du hast jetzt Plus, kostenlos.':'Nach deinem Premium-Test hast du Plus, kostenlos.')),400); } }catch(e){} }
  { let n=0; const t=setInterval(()=>{ n++; if(S.member){ clearInterval(t); gast(); } else if(n>1200) clearInterval(t); },1000); }
})();

/* ===== r86 · Partner-Call (29.12.2026): Moments liken + Superlike, Mitteilungen mit Profilbild, Partner-Kalender in der App, kein Beitrags-Limit für Partner ===== */
(function(){
  if(window.APLUS_R86) return; window.APLUS_R86=1;
  const E=s=>esc(String(s??'')), vor=n=>String(n||'').trim().split(/\s+/)[0]||'', $=id=>document.getElementById(id), demo=()=>!!window.CH_DEMO;
  const X='<svg class="ci"><use href="#i-schliessen"/></svg>', HERZ='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><use href="#i-gefaellt"/></svg>';
  const STERN=(z,g)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" aria-hidden="true"><path d="m12 3.2 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.6l-5.3 2.8 1.1-5.9L3.5 9.4l5.9-.8z" fill="${g?'#D9B45A':'none'}" stroke="#F1D58A" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const bild=(n,b,px,rand)=>`<span style="width:${px}px;height:${px}px;border-radius:50%;overflow:hidden;flex:none;display:block${rand?`;box-shadow:0 0 0 ${rand}px #D9B45A`:''}">${b?`<img src="${E(b)}" alt="" class="w-full h-full object-cover">`:initAv(n||'?')}</span>`;
  const css=document.createElement('style'); css.textContent=`
  .r86-b{width:46px;height:46px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.4);color:#fff}
  .r86-b svg{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.r86-b.an{color:#FF5A6E;border-color:#FF5A6E}.r86-b.an svg{fill:#FF5A6E}.r86-b.st{border-color:#D9B45A}.r86-b.st svg{fill:none}.r86-b.st.an{background:rgba(217,180,90,.28)}
  .r86-b:active{transform:scale(.9)}.r86-b.pop{animation:r86pop .35s ease}@keyframes r86pop{50%{transform:scale(1.25)}}
  form.r86-f>.btn-gold{display:none}form.r86-f.hat>.btn-gold{display:block}form.r86-f.hat>.r86-b{display:none}form.r86-f>input{min-width:0;flex:1}
  .r86-q{position:absolute;left:12px;right:12px;bottom:76px;z-index:4;background:#0E1A2B;border:1px solid #D9B45A;border-radius:16px;padding:16px;color:#fff;text-align:center}
  .r86-l{position:absolute;left:12px;right:12px;bottom:12px;z-index:4;background:rgba(0,0,0,.62);border-radius:16px;padding:12px 14px;color:#fff}.r86-l .li{max-height:92px;overflow:hidden}.r86-l.auf .li{max-height:46vh;overflow-y:auto}
  #slOv{position:fixed;inset:0;z-index:2147482000;background:radial-gradient(90% 60% at 50% 36%,#22375A 0%,#111E35 45%,#070D18 100%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;overflow:hidden;animation:r86in .3s ease}
  #slOv canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}#slOv .tx{position:relative;z-index:4;width:100%;display:flex;flex-direction:column;align-items:center}
  #slOv .bu{position:relative;width:184px;height:184px;margin:20px 0 78px;z-index:2}#slOv .bu>*{position:absolute}
  #slOv .li{inset:-210px;border-radius:50%;background:conic-gradient(from 8deg,transparent 0 3%,rgba(241,213,138,.34) 5%,transparent 9% 15%,rgba(241,213,138,.2) 18%,transparent 21% 29%,rgba(255,240,196,.36) 32%,transparent 36% 44%,rgba(241,213,138,.2) 47%,transparent 50% 58%,rgba(241,213,138,.32) 61%,transparent 65% 73%,rgba(255,240,196,.22) 76%,transparent 79% 87%,rgba(241,213,138,.28) 91%,transparent 95%);-webkit-mask:radial-gradient(circle,#000 22%,rgba(0,0,0,.45) 45%,transparent 69%);mask:radial-gradient(circle,#000 22%,rgba(0,0,0,.45) 45%,transparent 69%);filter:blur(7px);animation:r86licht 1s ease-out .35s backwards,r86dreh 70s linear infinite}
  #slOv .sc{inset:-46px;border-radius:50%;background:radial-gradient(circle,rgba(241,213,138,.5),rgba(217,180,90,.14) 55%,transparent 70%);animation:r86licht .8s ease-out .3s backwards}
  #slOv .bi{inset:9px;border-radius:50%;overflow:hidden;background:#0E1A2B;animation:r86bild .65s cubic-bezier(.16,1,.3,1) .08s backwards}#slOv .bi>span{width:100%!important;height:100%!important}
  #slOv .bi::after{content:"";position:absolute;inset:0;background:linear-gradient(112deg,transparent 36%,rgba(255,246,218,.75) 50%,transparent 64%);transform:translateX(130%);animation:r86glanz .75s cubic-bezier(.4,0,.2,1) .5s backwards}
  #slOv .bi::before{content:"";position:absolute;inset:0;z-index:1;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35),inset 0 6px 18px rgba(0,0,0,.45)}
  #slOv .ri{inset:0;border-radius:50%;background:conic-gradient(from 210deg,#8A6419,#F9E7B2 12%,#C99B3B 24%,#FFF6DA 33%,#B98A2E 45%,#7A5714 56%,#F1D58A 68%,#FFF3CF 76%,#B4852B 88%,#8A6419);-webkit-mask:radial-gradient(circle,transparent 83px,#000 84px);mask:radial-gradient(circle,transparent 83px,#000 84px);animation:r86ring .7s cubic-bezier(.16,1,.3,1)}
  #slOv svg.kr{inset:-16px;width:216px;height:216px;transform:rotate(-90deg);animation:none;fill:none}#slOv svg.kr circle{stroke-dasharray:100;stroke-dashoffset:0;animation:r86linie .85s cubic-bezier(.4,0,.2,1) .1s backwards}
  #slOv .st{left:50%;bottom:-43px;margin-left:-43px;width:86px;height:86px;z-index:2;filter:drop-shadow(0 8px 14px rgba(0,0,0,.55));animation:r86stern .5s cubic-bezier(.3,0,.2,1) .4s backwards}
  #slOv .bl{left:50%;bottom:-50px;margin-left:-50px;width:100px;height:100px;border-radius:50%;border:1.5px solid #FFF0C4;opacity:0;animation:r86welle .7s cubic-bezier(.16,1,.3,1) .84s}
  #slOv .fl{left:50%;bottom:-1px;margin-left:-130px;width:260px;height:3px;border-radius:50%;background:radial-gradient(closest-side,#fff,rgba(255,240,196,.7) 25%,transparent);opacity:0;z-index:3;animation:r86blitz .55s ease-out .82s backwards}
  #slOv h2{font-size:42px;line-height:1.15;letter-spacing:.01em;background:linear-gradient(100deg,#D9B45A 0%,#F1D58A 28%,#FFFBEC 46%,#F1D58A 62%,#C99B3B 100%);background-size:240% 100%;background-position:20% 0;-webkit-background-clip:text;background-clip:text;color:transparent;animation:r86titel .7s cubic-bezier(.16,1,.3,1) .72s backwards,r86schein 1.5s cubic-bezier(.4,0,.2,1) .9s backwards}
  #slOv .t2{animation:r86hoch .5s cubic-bezier(.16,1,.3,1) .9s backwards}#slOv .t3{animation:r86hoch .5s cubic-bezier(.16,1,.3,1) 1.02s backwards}
  @keyframes r86in{from{opacity:0}}@keyframes r86licht{from{opacity:0}}@keyframes r86dreh{to{transform:rotate(360deg)}}@keyframes r86bild{from{transform:scale(.72);opacity:0}}@keyframes r86glanz{from{transform:translateX(-130%)}}
  @keyframes r86ring{from{transform:rotate(-170deg) scale(1.22);opacity:0}}@keyframes r86linie{from{stroke-dashoffset:100}}@keyframes r86stern{0%{transform:translateY(-190px) perspective(500px) rotateY(-420deg) scale(1.9);opacity:0}35%{opacity:1}82%{transform:translateY(5px) perspective(500px) rotateY(12deg) scale(.96)}}
  @keyframes r86welle{from{transform:scale(.4);opacity:.95}to{transform:scale(3.1);opacity:0}}@keyframes r86blitz{0%{transform:scaleX(.1);opacity:0}30%{opacity:1}to{transform:scaleX(1.5);opacity:0}}
  @keyframes r86titel{from{opacity:0;letter-spacing:.14em}}@keyframes r86schein{from{background-position:100% 0}}@keyframes r86hoch{from{opacity:0;transform:translateY(14px)}}
  @media (max-height:640px){#slOv .bu{margin:0 0 62px;scale:.86}}
  @media (prefers-reduced-motion:reduce){#slOv,#slOv *,#slOv *::before,#slOv *::after,.r86-b.pop{animation:none!important}}
  #calOv{position:fixed;inset:0;z-index:2147481000;background:rgb(var(--bg));color:rgb(var(--fg));display:flex;flex-direction:column;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}#calOv iframe{flex:1;width:100%;border:0;background:#fff;min-height:0}`;
  document.head.appendChild(css);

  /* ---------- Moments: Herz und Superlike ---------- */
  const halt=an=>{ const s=S.sv; if(!s) return; const v=$('stv'); if(an){ if(s.hold==null) s.hold=Date.now()-s.t0; if(v) v.pause(); } else { if(s.hold!=null){ s.t0=Date.now()-s.hold; s.hold=null; } if(v) v.play().catch(()=>{}); } };
  const akt=()=>{ const s=S.sv, g=s&&(S.st||[])[s.g]; return g?{g,it:g.items[s.i]}:null; };
  function knoepfe(it,pop){ const h=$('r86h'), s=$('r86s'); if(!h||!s) return; const a=it.mein_like||null;
    h.className='r86-b'+(a==='like'?' an':'')+(pop==='h'?' pop':''); h.setAttribute('aria-pressed',a==='like'); h.style.display=a==='super'?'none':'';
    s.className='r86-b st'+(a==='super'?' an':'')+(pop==='s'?' pop':''); s.innerHTML=STERN(25,a==='super'); }
  const hinweis=(t,k)=>{ const box=document.querySelector('#modal .dark-zone > div.relative'); if(!box) return; box.querySelectorAll('.r86-q').forEach(x=>x.remove()); halt(true);
    box.insertAdjacentHTML('beforeend',`<div class="r86-q" role="dialog"><div style="display:flex;justify-content:center;margin-bottom:8px">${STERN(38,1)}</div>${t}<div class="flex gap-2 mt-3">${k||''}<button class="btn-ghost text-sm" style="flex:1;color:#fff;border-color:rgba(255,255,255,.4)" onclick="APLUS_slZu()">${k?'Abbrechen':'Alles klar'}</button></div></div>`); };
  window.APLUS_slZu=()=>{ document.querySelectorAll('.r86-q').forEach(x=>x.remove()); halt(false); };
  window.APLUS_stLike=async()=>{ const a=akt(); if(!a||a.g.ich||a.it.mein_like==='super'||a.it._lk) return; const it=a.it, alt=it.mein_like||null; it.mein_like=alt?null:'like'; knoepfe(it,alt?'':'h'); if(demo()) return;
    it._lk=1; let j=null; try{ j=await rpc('story_like',{p_id:it.id}); }catch(e){} it._lk=0; it.mein_like=j&&j.ok?(j.art||null):alt; const n=akt(); if(n&&n.it===it) knoepfe(it); };
  const LIMIT='<b>Dein Superlike für heute ist schon vergeben.</b><p class="text-sm mt-1" style="color:#C9D3E3">Morgen hast du wieder einen.</p>';
  window.APLUS_stSuper=()=>{ const a=akt(); if(!a||a.g.ich||a.it.mein_like==='super') return; if(SL.frei===false) return hinweis(LIMIT);
    hinweis(`<b>Superlike für ${E(vor(a.g.name))}?</b><p class="text-sm mt-1" style="color:#C9D3E3">Du hast einen pro Tag. ${E(vor(a.g.name))} sieht ihn als große Animation.</p>`,'<button class="btn-gold text-sm" style="flex:1" onclick="APLUS_stSuperJa(this)">Superlike geben</button>'); };
  window.APLUS_stSuperJa=async b=>{ const a=akt(); if(!a) return; b.disabled=true; const it=a.it; let j=null; if(demo()) j={ok:true}; else try{ j=await rpc('story_superlike',{p_id:it.id}); }catch(e){}
    const n=akt(), da=n&&n.it===it;
    if(j&&j.ok){ it.mein_like='super'; SL.frei=false; if(da){ APLUS_slZu(); knoepfe(it,'s'); } return; }
    if(j&&j.grund==='limit') SL.frei=false;
    if(da) hinweis(j&&j.grund==='limit'?LIMIT:j&&j.grund==='weg'?'<b>Dieser Moment ist nicht mehr da.</b>':'<b>Das hat nicht geklappt.</b><p class="text-sm mt-1" style="color:#C9D3E3">Versuch es gleich nochmal.</p>'); };
  window.APLUS_stListe=()=>{ const l=document.querySelector('.r86-l'); if(!l) return; const auf=l.classList.toggle('auf'); halt(auf); const b=l.querySelector('[data-mehr]'); if(b) b.textContent=auf?'Weniger':'Alle ansehen'; };
  if(typeof stDraw==='function'){ const _sd=stDraw; stDraw=function(){ const r=_sd.apply(this,arguments);
    try{ const a=akt(), box=document.querySelector('#modal .dark-zone > div.relative'); if(!a||!box) return r;
      if(a.g.ich){ const l=a.it.liker||[]; if(!l.length) return r; const su=l.filter(x=>x.art==='super').length, li=l.length-su;
        box.insertAdjacentHTML('beforeend',`<div class="r86-l"><div class="flex items-center gap-4 text-sm font-semibold">${li?`<span><svg class="ci"><use href="#i-gefaellt"/></svg> ${li}</span>`:''}${su?`<span class="inline-flex items-center gap-1">${STERN(18,1)} ${su}</span>`:''}${l.length>2?'<button data-mehr class="ml-auto text-xs underline" style="color:#fff" onclick="APLUS_stListe()">Alle ansehen</button>':''}</div>
          <div class="li">${l.map(x=>`<button class="flex items-center gap-3 mt-2 text-sm text-left w-full" style="padding:2px;color:#fff" onclick="stClose();openProfile(${+x.id})">${bild(x.name,x.bild,34,x.art==='super'?2:0)}<span><b>${E(vor(x.name))}</b>${x.art==='super'?' · Superlike':' gefällt das'}</span></button>`).join('')}</div></div>`);
        return r; }
      const f=$('stIn')&&$('stIn').form; if(!f) return r; f.classList.add('r86-f');
      f.insertAdjacentHTML('beforeend',`<button type="button" id="r86h" class="r86-b" aria-label="Gefällt mir" onclick="APLUS_stLike()">${HERZ}</button><button type="button" id="r86s" class="r86-b st" aria-label="Superlike geben" onclick="APLUS_stSuper()"></button>`);
      $('stIn').addEventListener('input',e=>f.classList.toggle('hat',!!e.target.value.trim())); knoepfe(a.it);
    }catch(e){} return r; }; }

  /* ---------- Superlike bekommen: Animation beim Öffnen oder sofort; läuft ein Video, dann beim nächsten Wischen ---------- */
  const SL={neu:[],frei:null,laedt:0,letzte:0}; window.APLUS_SL=SL;
  async function slLaden(){ if(!S.member||demo()||SL.laedt) return; SL.laedt=1; try{ const j=await rpc('superlikes_neu',{}); if(j&&j.ok){ SL.frei=!!j.frei; if(!$('slOv')) SL.neu=j.neu||[]; } }catch(e){} SL.laedt=0; slVersuch(); }
  const laeuft=()=>[...document.querySelectorAll('video')].filter(v=>!v.paused&&!v.ended&&v.readyState>1&&v.getBoundingClientRect().width>0);
  function darf(wisch){ try{
    if(!SL.neu.length||!S.member||document.hidden||$('slOv')||$('calOv')||$('chsplash')||$('pcMsg')||$('psheet')||S.sv||route()==='live'||route()==='create') return false;
    const ae=document.activeElement; if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return false;
    const m=$('modal'); if(!S.player&&m&&m.innerHTML) return false;
    if([...document.body.children].some(e=>{ if(e.id==='app'||e.id==='modal'||e.tagName==='SCRIPT') return false; const c=getComputedStyle(e); if(c.position!=='fixed'||c.visibility==='hidden'||+c.opacity===0||c.pointerEvents==='none') return false; const r=e.getBoundingClientRect(); return r.width>innerWidth*.6&&r.height>innerHeight*.6; })) return false;   // Abzeichen, Anmeldung und andere große Fenster zuerst
    if([...document.querySelectorAll('iframe')].some(f=>f.getBoundingClientRect().width>200)) return false;   // eingebettetes Video
    return wisch||!laeuft().length; }catch(e){ return false; } }
  function slVersuch(wisch){ if(darf(wisch)) slZeigen(); }
  /* SL-Bühne Anfang */
  function slStern(){ const P=(r,w)=>[50+r*Math.sin(w),52-r*Math.cos(w)], n=Math.PI/5; let f='';   // geschliffener Stern: 10 Flächen, Licht von links oben
    const F=['#FFF6DA','#C2902F','#F6DF9E','#8A6419','#E6C063','#7A5714','#D9B45A','#A97F22','#FBEBBB','#B98A2E'];
    for(let k=0;k<10;k++){ const a=P(k%2?20.5:47,k*n), b=P(k%2?47:20.5,(k+1)*n); f+=`<path d="M50 52L${a.map(x=>x.toFixed(1)).join(' ')}L${b.map(x=>x.toFixed(1)).join(' ')}z" fill="${F[(k+9)%10]}" stroke="${F[(k+9)%10]}" stroke-width=".5"/>`; }
    const r=Array.from({length:10},(_,k)=>P(k%2?20.5:47,k*n).map(x=>x.toFixed(1)).join(' ')).join('L');
    return `<svg viewBox="0 0 100 100" width="86" height="86" aria-hidden="true">${f}<path d="M${r}z" fill="none" stroke="#FFF3CF" stroke-width="1.3" stroke-linejoin="round"/></svg>`; }
  function slBuehne(o,portrait,satz,knopf){
    o.innerHTML=`<canvas aria-hidden="true"></canvas><div class="bu"><span class="li"></span><span class="sc"></span><span class="bi">${portrait}</span><span class="ri"></span>
      <svg class="kr" viewBox="0 0 216 216" aria-hidden="true"><circle cx="108" cy="108" r="106" pathLength="100" stroke="#D9B45A" stroke-opacity=".75" stroke-width="1"/></svg><span class="bl"></span><span class="st">${slStern()}</span><span class="fl"></span></div>
      <div class="tx"><h2 class="font-serif">Superlike</h2><p class="t2" style="font-size:18px;line-height:1.45;margin:8px 0 28px;color:#E8ECF3">${satz}</p>
      <div class="t3" style="width:100%;max-width:320px">${knopf}<button class="w-full" style="padding:14px;width:100%;color:#C9D3E3" data-z="1">Weiter</button></div></div>`;
    // Goldstaub: jede Position ist aus der Zeit berechnet, so bleibt es auf jedem Handy gleich schnell
    const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches; if(ruhig) return;
    requestAnimationFrame(()=>{ const c=o.querySelector('canvas'), x=c.getContext('2d'); if(!x) return; const q=Math.min(2,devicePixelRatio||1), R=o.getBoundingClientRect(), W=R.width, H=R.height, s=o.querySelector('.bu').getBoundingClientRect();
      c.width=W*q; c.height=H*q; x.scale(q,q); const X=s.left-R.left+s.width/2, Y=s.top-R.top+s.height, z=(a,b)=>a+Math.random()*(b-a), G=['#FFF6DA','#F1D58A','#D9B45A','#C99B3B'];
      const T=Array.from({length:170},()=>{ const w=z(-Math.PI,Math.PI), v=z(110,820)*(Math.sin(w)<0?1:.62); return {vx:Math.cos(w)*v,vy:Math.sin(w)*v,g:z(.6,2.5),l:z(.9,2.4),f:G[Math.random()*4|0],p:z(0,6),k:z(9,20)}; });
      const D=Array.from({length:26},()=>({x:z(0,W),y:z(0,H),g:z(.4,1.3),v:z(5,14),p:z(0,6)})), t0=performance.now();
      const punkt=(a,b,g,al,f)=>{ if(al<=0) return; x.globalAlpha=Math.min(1,al); x.fillStyle=f; x.beginPath(); x.arc(a,b,g,0,7); x.fill(); };
      const malen=t=>{ x.clearRect(0,0,W,H); const e=t-.82;
        if(e>0) T.forEach(p=>{ if(e>p.l) return; const d=(1-Math.exp(-3.4*e))/3.4, al=(1-e/p.l)*(.62+.38*Math.sin(e*p.k+p.p)); const a=X+p.vx*d, b=Y+p.vy*d+34*e*e; punkt(a,b,p.g*2.6,al*.16,p.f); punkt(a,b,p.g,al,p.f); });
        D.forEach(p=>{ const b=((p.y-p.v*t)%H+H)%H; punkt(p.x+Math.sin(t*.5+p.p)*9,b,p.g,Math.min(1,t)*(.2+.2*Math.sin(t*1.4+p.p)),'#F1D58A'); }); x.globalAlpha=1; };
      o.slMalen=malen; (function lauf(){ if(!o.isConnected) return; if(!o.slHalt) malen((performance.now()-t0)/1000); requestAnimationFrame(lauf); })(); }); }
  /* SL-Bühne Ende */
  function slZeigen(){ const l=SL.neu.slice(), a=l[0], w=new Set(l.map(x=>x.mid)).size-1; SL.neu=[]; rpc('superlikes_gesehen',{p_bis:a.at}).catch(()=>{});
    const an=laeuft(); an.forEach(v=>v.pause()); const pl=S.player, war=pl&&pl.paused; if(pl) pl.paused=true;
    const o=document.createElement('div'); o.id='slOv'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Superlike');
    slBuehne(o,bild(a.name,a.bild,184,0),`<b>${E(vor(a.name))}</b>${w>0?` und ${w} ${w===1?'weitere Person feiern':'weitere feiern'}`:' feiert'} deinen ${a.post?'Beitrag':'Moment'}.`,a.post?'<button class="btn-gold w-full" data-s="1">Beitrag ansehen</button>':a.aktiv?'<button class="btn-gold w-full" data-s="1">Moment ansehen</button>':'');
    const zu=()=>{ o.remove(); document.removeEventListener('keydown',ta,true); if(pl&&S.player===pl) pl.paused=war; an.forEach(v=>{ if(v.isConnected) v.play().catch(()=>{}); }); };
    const ta=e=>{ if(e.key==='Escape'){ e.stopPropagation(); zu(); } }; document.addEventListener('keydown',ta,true);
    o.querySelector('[data-z]').onclick=zu; const s=o.querySelector('[data-s]'); if(s) s.onclick=async()=>{ s.disabled=true; an.length=0; if(a.post){ if(S.player){ stopPlayer(); closeModal(); } zu(); return APLUS_noteOpen('post:'+a.post,'like'); } try{ if(S.player){ stopPlayer(); closeModal(); } await stLoad(); }catch(e){} zu();
      const gi=(S.st||[]).findIndex(g=>g.ich), g=S.st&&S.st[gi]; if(!g) return; stOpen(gi); const i=g.items.findIndex(x=>+x.id===+a.story); if(i>0&&S.sv){ S.sv.i=i; S.sv.t0=Date.now(); stDraw(); } };
    document.body.appendChild(o); (s||o.querySelector('[data-z]')).focus({preventScroll:true}); }
  if(typeof drawPlayer==='function'){ let wo=null; const _dp=drawPlayer; drawPlayer=function(){ const r=_dp.apply(this,arguments); try{ const p=S.player; if(p&&wo&&wo.p===p&&wo.i!==p.i) setTimeout(()=>slVersuch(true),0); wo=p?{p,i:p.i}:null; }catch(e){} return r; }; }
  { const _r=rpc; rpc=async function(fn){ const vorher=S.unread, r=await _r.apply(this,arguments); try{ if(fn==='mitteilungen_ungelesen'){ if(+r>0&&(+r>SL.letzte||!vorher)) slLaden(); SL.letzte=+r||0; } }catch(e){} return r; }; }
  { let id=null; setInterval(()=>{ const m=S.member&&S.member.id; if(m&&m!==id){ id=m; SL.neu=[]; SL.frei=null; slLaden(); } else if(!m) id=null; if(SL.neu.length) slVersuch(); },1200); }
  { let tag=new Date().toDateString(); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&(SL.frei===false||tag!==new Date().toDateString())){ tag=new Date().toDateString(); slLaden(); } }); }

  /* ---------- Mitteilungen: Profilbild der Person, sonst das Salesplace-Logo ---------- */
  const LOGO='<span style="width:40px;height:40px;border-radius:50%;overflow:hidden;flex:none;display:block"><img src="/icon-192.png" alt="Salesplace" class="w-full h-full object-cover"></span>';
  function nBild(n){ if(!n) return LOGO; const t=String(n.text||'');
    if(n.von) return bild(n.von_name,n.von_bild,40,/Superlike/.test(t)?2:0);
    const m=/^([\p{L}-]{2,30}) (gefällt|hat|folgt) /u.exec(t); return m&&m[1]!=='Salesplace'&&/^(like|kommentar|forum|folgen|nachricht|markt)$/.test(n.typ)?bild(m[1],null,40):LOGO; }
  try{ const _nr=notesReal; notesReal=function(){ const h=_nr.apply(this,arguments); if(!Array.isArray(S.notes)||!S.notes.length) return h; let i=0;
    return h.replace(/<span class="text-lg leading-none">[\s\S]*?<\/span>(?=<span class="min-w-0">)/g,()=>nBild(S.notes[i++])).replace(/flex gap-3 items-start/g,'flex gap-3 items-center').replace(/padding:0 16px 14px 48px/g,'padding:0 16px 14px 68px'); }; }catch(e){}

  /* ---------- Partner-Kalender in der App: „Call buchen“ und die 10-Minuten-Calls mit Gutschein (eigener Link des Partners) ---------- */
  const calOk=u=>/^https:\/\/([a-z0-9-]+\.)*(calendly\.com|youcanbook\.me|ycb\.me)(\/|$)/i.test(String(u||''))&&!/[\s<>"'`]/.test(String(u));
  const pVon=pid=>(PARTNERS||[]).find(p=>p.real&&+p.pid===+pid), hat10=pid=>!!(S.ptCal10||{})[pid];
  const anb=u=>/calendly\.com/i.test(new URL(u).hostname)?'Calendly':'YouCanBookMe', erlaubt={}; let C=null;
  const rahmen=u=>{ const x=new URL(u); if(anb(u)==='Calendly'){ x.searchParams.set('embed_type','Inline'); x.searchParams.set('embed_domain',location.hostname); } else { x.searchParams.set('embed','true'); x.searchParams.set('contentMode','all'); x.searchParams.set('displayMode','light'); } return x.href; };
  function calDraw(){ const o=$('calOv'); if(!o||!C) return; const a=anb(C.u), v=E(vor(C.n)||'dem Partner');
    const kopf=`<div class="flex items-center gap-3 px-4 py-3 border-b border-line"><b class="font-serif text-xl min-w-0 truncate">Call mit ${E(C.n||'Partner')}</b><button class="ml-auto text-xl text-muted" style="padding:6px" aria-label="Schließen" onclick="APLUS_calZu()">${X}</button></div>`;
    const mitte=h=>`<div class="flex-1 flex items-center justify-center p-5 overflow-y-auto"><div class="card p-5 w-full max-w-md space-y-3">${h}</div></div>`;
    if(C.fertig) o.innerHTML=kopf+mitte(`<h3 class="font-serif text-xl">Dein Call ist gebucht <svg class="ci"><use href="#i-erledigt"/></svg></h3><p class="text-sm">Den Termin und den Link zum Call bekommst du per E-Mail von ${a}. Verschieben oder absagen kannst du über diese E-Mail, bitte spätestens 24 Stunden vorher.</p><button class="btn-gold w-full" onclick="APLUS_calZu(1)">Fertig</button>`);
    else if(C.frage) o.innerHTML=kopf+mitte(`<h3 class="font-serif text-xl">Hast du einen Termin gebucht?</h3><p class="text-sm text-muted">Dann gilt dein ${C.gs?'Geschenk-Call':'Gutschein'} als eingelöst und ${v} bekommt Bescheid.</p><p id="calErr" class="text-sm" style="color:#e5484d"></p><button class="btn-gold w-full" onclick="APLUS_calJa(this)">Ja, Termin ist gebucht</button><button class="btn-ghost w-full" onclick="APLUS_calZurueck()">Zurück zum Kalender</button><button class="btn-ghost w-full" onclick="APLUS_calZu(1)">Nein, nicht gebucht</button>`);
    else if(!erlaubt[a]) o.innerHTML=kopf+mitte(`<h3 class="font-serif text-xl">Termin aussuchen</h3><p class="text-sm">Der Kalender von ${v} kommt von ${a}. Beim Öffnen werden Daten wie deine IP-Adresse an ${a} übertragen, und ${a} kann Cookies setzen.</p>${C.g?`<p class="text-sm">Such dir einen Termin für deinen <b>10-Minuten-Call</b> aus und bestätige danach hier in der App, dass du gebucht hast.</p>`:''}<button class="btn-gold w-full" onclick="APLUS_calAuf()">Kalender öffnen</button><p class="text-xs text-muted">Mehr dazu in der <a class="underline" href="/#datenschutz" target="_blank" rel="noopener">Datenschutzerklärung</a>.</p>`);
    else { o.innerHTML=kopf+`<iframe title="Kalender von ${E(C.n||'Partner')}" src="${E(rahmen(C.u))}" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="px-4 py-3 border-t border-line flex items-center gap-3">${C.g?'<button class="btn-gold text-sm flex-1" onclick="APLUS_calFrage()">Ich habe gebucht</button>':''}<a class="text-xs text-muted underline ${C.g?'':'mx-auto'}" href="${E(C.u)}" target="_blank" rel="noopener">Im Browser öffnen</a></div>`; C.offen=1; } }
  window.APLUS_cal=(u,n,g,pid,gs)=>{ if(!calOk(u)) return; if(typeof closeModal==='function'&&g) closeModal(); $('calOv')&&$('calOv').remove(); C={u,n,g:g||null,pid,gs}; const o=document.createElement('div'); o.id='calOv'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Kalender'); document.body.appendChild(o); calDraw(); };
  window.APLUS_calAuf=()=>{ erlaubt[anb(C.u)]=1; calDraw(); };
  window.APLUS_calFrage=()=>{ C.frage=1; calDraw(); }; window.APLUS_calZurueck=()=>{ C.frage=0; calDraw(); };
  window.APLUS_calZu=sicher=>{ if(C&&C.g&&C.offen&&!C.fertig&&!sicher&&!C.frage) return APLUS_calFrage(); const neu=C&&C.fertig; C=null; const o=$('calOv'); if(o) o.remove(); if(neu) try{ render(); }catch(e){} };
  async function einloesen(){ const c=C; if(!c||!c.g||c.fertig||c.laedt) return null; c.laedt=1; let j=null; try{ j=await rpc('gutschein_kalender',{p_id:c.g,p_partner:c.pid}); }catch(e){} c.laedt=0;
    if(j&&j.ok){ c.fertig=1; if(C===c) calDraw(); try{ await ptLoad(); }catch(e){} } return j; }
  window.APLUS_calJa=async b=>{ b.disabled=true; const j=await einloesen(); if(!(j&&j.ok)){ b.disabled=false; const e=$('calErr'); if(e) e.textContent=j&&j.grund==='gutschein'?'Dieser Gutschein ist schon eingelöst oder abgelaufen.':'Das hat nicht geklappt. Versuch es gleich nochmal.'; } };
  // Calendly meldet die fertige Buchung selbst
  window.addEventListener('message',async e=>{ if(!C||e.origin!=='https://calendly.com'||!e.data||e.data.event!=='calendly.event_scheduled') return; const f=document.querySelector('#calOv iframe'); if(!f||e.source!==f.contentWindow) return; C.gebucht=1; if(C.g){ const j=await einloesen(); if(!(j&&j.ok)&&C) APLUS_calFrage(); } });
  // „Call buchen“ im Partnerprofil
  document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('.r48-cal a[href]'); if(!a||e.metaKey||e.ctrlKey||!calOk(a.href)) return; e.preventDefault(); e.stopPropagation();
    const k=Object.keys(S.ptCal||{}).find(x=>/^p\d+$/.test(x)&&S.ptCal[x]===a.getAttribute('href')), p=k&&pVon(k.slice(1)); APLUS_cal(a.getAttribute('href'),p?p.n:'Partner'); },true);
  // Gutscheine und Geschenk-Calls
  let wdh=0; const geschenk=()=>window.APLUS_gcId?APLUS_gcId():null;
  try{ const _ps=ptSlots; ptSlots=async function(id,pid){ let u=null; if(hat10(pid)) try{ u=await rpc('gutschein_kalender_link',{p_id:id,p_partner:pid}); }catch(e){} if(!calOk(u)) return _ps.apply(this,arguments); APLUS_cal(u,(pVon(pid)||{}).n,id,pid,geschenk()===id); }; }catch(e){}
  try{ const _pr=ptRedeemGo; ptRedeemGo=async function(id,pid){ if(hat10(pid)&&!wdh){ wdh=1; try{ return await ptSlots(id,pid); }finally{ wdh=0; } } return _pr.apply(this,arguments); }; }catch(e){}
  try{ const _gl=gsList; gsList=function(l){ const k=(l||[]).filter(v=>v.status==='eingeloest'&&v.kalender), h=_gl.call(this,l); if(!k.length) return h;
    return h.replace(/Eingelöst bei ([^<]*)<\/b><br><span class="text-xs text-muted">Den Termin macht ihr im Chat aus\./g,(m,n)=>k.some(v=>E(v.partner||'Partner')===n)?`Call mit ${n} gebucht</b><br><span class="text-xs text-muted">Termin und Link stehen in der E-Mail aus dem Kalender.`:m); }; }catch(e){}

  /* ---------- Partner: Hinweis auf das Beitrags-Limit gilt für sie nicht ---------- */
  new MutationObserver(()=>{ if(!(S.member&&S.member.partner)) return; const t=$('cpT'), p=t&&t.parentElement&&[...t.parentElement.querySelectorAll('p')].find(x=>x.textContent.startsWith('Höchstens 2 Beiträge')); if(p) p.textContent='Bitte keine Kontaktdaten, keine Werbung und keine KI-Beiträge.'; }).observe(document.body,{childList:true,subtree:true});
})();

/* ===== r87 · Sicherheit: verständliche Meldungen bei E-Mail-Bestätigung und zu vielen Versuchen ===== */
(function(){
  try{ const _ac87=authCall; authCall=async function(){ try{ return await _ac87.apply(this,arguments); }catch(x){ const m=String(x&&x.message||'');
    if(/not confirmed/i.test(m)) throw new Error('Bitte bestätige zuerst deine E-Mail. Der Link liegt in deinem Postfach, schau auch im Spam-Ordner nach.');
    if(/rate limit|too many|security purposes/i.test(m)) throw new Error('Gerade gab es zu viele Versuche. Bitte warte ein paar Minuten und probier es dann noch einmal.');
    throw x; } }; }catch(e){}
  // Forum: Themen-Namen mit Zeichen, die als Code gelesen werden könnten, werden nie angezeigt (die Datenbank säubert sie zusätzlich)
  try{ const _tr87=threadReal; threadReal=function(){ if(/[<>"'`\\]|&\S/.test(String(S.thread||''))) return '<div class="ch-left px-4 py-6"><button onclick="S.thread=null;render()" class="text-sm text-muted mb-4">← Forum</button><p class="text-sm text-muted">Dieses Thema gibt es nicht.</p></div>'; return _tr87.apply(this,arguments); }; }catch(e){}
  // Link „Passwort zurücksetzen“: Konto zeigen und erst nach dem neuen Passwort dauerhaft anmelden, damit dir niemand sein eigenes Konto unterschiebt
  try{ if(S.recover){ localStorage.removeItem(AUTH_LS);
    const mail=()=>{ try{ return String(JSON.parse(decodeURIComponent(escape(atob(SES.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))))).email||''); }catch(e){ return ''; } };
    const _rv87=recoverView; recoverView=function(){ const m=mail(); return _rv87.apply(this,arguments).replace('Wähle dein neues Passwort.',()=>`Wähle dein neues Passwort${m?` für <b style="overflow-wrap:anywhere">${esc(m)}</b>`:''}.<br><button type="button" class="text-xs text-muted underline mt-2" onclick="S.recover=false;dropSes();go('login')">Das ist nicht mein Konto</button>`); };
    const _rg87=recoverGo; recoverGo=async function(){ const r=await _rg87.apply(this,arguments); if(!S.recover&&SES) try{ localStorage.setItem(AUTH_LS,JSON.stringify(SES)); }catch(e){} return r; };
    if(typeof render==='function') render(); } }catch(e){}
})();


/* ===== r88 · Ausweis & Nachweise: Vorschaubild je Dokument, Großansicht (auch PDF), Nachfrage vor dem Zurückziehen ===== */
(function(){
  if(typeof cvCard!=='function'||typeof nachweiseCard!=='function'||typeof nwDel!=='function') return;
  const st=document.createElement('style'); st.textContent=`
  .n88-r{display:flex;gap:10px;align-items:flex-start;padding:14px 0;border-top:1px solid rgb(var(--line))}.n88-r:last-child{padding-bottom:2px}
  .n88-t{position:relative;flex:none;width:68px;height:88px;padding:0;border:1px solid rgb(var(--line));border-radius:8px;overflow:hidden;background:rgb(var(--bg));color:rgb(var(--muted));font-size:11px;line-height:1.3;display:flex;align-items:center;justify-content:center;text-align:center}
  button.n88-t{cursor:zoom-in}button.n88-t:hover{border-color:rgb(var(--fg))}
  .n88-t.weg{border-style:dashed}
  .n88-t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;background:#fff}
  .n88-t .lu{position:absolute;right:3px;bottom:3px;width:21px;height:21px;border-radius:6px;background:rgba(14,26,43,.86);color:#fff;display:flex;align-items:center;justify-content:center}
  .n88-t .pd{position:absolute;left:3px;bottom:3px;font-size:9.5px;font-weight:700;line-height:1;padding:3px 4px;border-radius:4px;background:#fff;color:#0E1A2B;border:1px solid #CBD3DC}
  .n88-x{flex:1;min-width:0;overflow-wrap:anywhere}.n88-x b{display:block;font-size:14px;line-height:1.3;font-weight:600}
  .n88-x .m{display:block;font-size:12px;line-height:1.4;color:rgb(var(--muted));margin-top:2px}.n88-x .g{display:block;font-size:12.5px;line-height:1.4;margin-top:6px}
  .n88-s{display:inline-block;font-size:11.5px;font-weight:700;line-height:1.3;border-radius:5px;padding:3px 7px;margin-top:6px}
  .n88-s.ok{background:#E0F2E9;color:#06603B}.n88-s.wa{background:#FFF1D6;color:#7A4D00}.n88-s.no{background:#FBE4E1;color:#A32A1D}
  html.js:not(.light) .n88-s.ok{background:rgba(127,209,168,.16);color:#8FDDB6}html.js:not(.light) .n88-s.wa{background:rgba(242,205,107,.16);color:#F2CD6B}html.js:not(.light) .n88-s.no{background:rgba(255,138,122,.16);color:#FFA79B}
  .n88-z{flex:none;font-size:12px;font-weight:600;padding:0 8px;min-height:36px;border:1px solid rgb(var(--line));border-radius:6px;background:transparent;color:inherit}.n88-z:hover{border-color:rgb(var(--fg))}
  @media (max-width:359px){.n88-r{flex-wrap:wrap}.n88-x{flex:1 0 calc(100% - 78px);max-width:calc(100% - 78px)}.n88-z{margin-left:78px}}
  #n88M{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:350;width:max-content;max-width:calc(100vw - 32px);background:#0E1A2B;color:#fff;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:11px 16px;font-size:14px;font-weight:600;box-shadow:0 10px 28px -10px rgba(4,8,14,.6)}
  .n88-d{width:78px;height:100px;margin-bottom:14px;cursor:default}
  .n88-ja{background:#B3261E;color:#fff;font-weight:700;border-radius:6px;padding:.55rem .6rem}.n88-ja:hover{background:#962019}.n88-ja:disabled,.n88-nein:disabled{opacity:.6;cursor:default}
  #n88G{position:fixed;inset:0;z-index:340;background:#0B1523;color:#fff;display:flex;flex-direction:column}
  #n88G .k{display:flex;align-items:center;gap:6px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px 18px;border-bottom:1px solid rgba(255,255,255,.12)}
  #n88G .k>span{flex:1;min-width:0;font-size:12.5px;line-height:1.35;color:#C3CDD9}#n88G .k b{display:block;font-size:15px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #n88G .k button{flex:none;width:42px;height:42px;border-radius:8px;font-size:22px;line-height:1;display:flex;align-items:center;justify-content:center;color:#fff;background:transparent}#n88G .k button:hover{background:rgba(255,255,255,.1)}
  #n88G .k button:disabled{opacity:.35}#n88G :focus-visible{outline-color:#7FD1A8}
  #n88G .f{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;display:flex}
  #n88G .i{margin:auto;width:calc(var(--b,min(100vw - 32px,820px))*var(--z,1));flex:none;padding:16px 0 calc(24px + env(safe-area-inset-bottom))}
  #n88G .i img{display:block;width:100%;height:auto;background:#fff;border-radius:4px}#n88G .i img+img{margin-top:12px}
  #n88G .n{font-size:14px;line-height:1.5;text-align:center;color:#C3CDD9;padding:18px 0}#n88G .n button{text-decoration:underline;color:#fff;padding:8px}`;
  document.head.appendChild(st);

  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const X='<svg class="ci"><use href="#i-schliessen"/></svg>', LU='<span class="lu"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></span>';
  const ST={offen:['In Prüfung','wa'],bestaetigt:['Geprüft','ok'],abgelehnt:['Abgelehnt','no']};
  const tag=d=>{ const x=new Date(d); return isNaN(x)?'':x.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Berlin'}); };
  const name=p=>p.art==='ausweis'?'Ausweis':p.art==='lebenslauf'?'Lebenslauf':String((typeof PROOF_ART==='object'&&PROOF_ART[p.art])||'Nachweis').replace(' (ab 5.000 €)','');
  const info=p=>[p.monate?p.monate+(+p.monate===1?' Monat':' Monate'):'',p.art!=='lebenslauf'&&p.titel?p.titel:''].filter(Boolean).join(' · '), zeile=p=>[info(p),tag(p.created_at)].filter(Boolean).join(' · ');
  const istPdf=p=>/\.pdf$/i.test(p.datei_url||''), sauber=u=>/^nachweise\/[0-9a-f-]{36}\/[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(u||'')&&!/\.\./.test(u);
  const finde=id=>(S.proofs||[]).find(x=>x.id===id);

  /* ---------- Dateien: einmal laden, dann für Vorschaubild und Großansicht nutzen ---------- */
  const DA={}, KL={};   // Pfad → Datei (Versprechen) / fertiges Vorschaubild
  function datei(u){ if(!sauber(u)) return Promise.reject(new Error('pfad'));
    return DA[u]||(DA[u]=(async()=>{ const r=await fetch(`${SB_URL}/storage/v1/object/authenticated/${u}`,{headers:{apikey:SB_KEY,Authorization:'Bearer '+await sesToken()}}); if(!r.ok) throw new Error('laden'); return r.blob(); })().catch(e=>{ delete DA[u]; throw e; })); }
  let PJ=null;
  const pdfLib=()=>PJ||(PJ=new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='/assets/pdf/pdf.min.js'; s.onload=()=>{ if(!window.pdfjsLib) return no(new Error('pdf')); pdfjsLib.GlobalWorkerOptions.workerSrc='/assets/pdf/pdf.worker.min.js'; ok(pdfjsLib); }; s.onerror=()=>{ s.remove(); no(new Error('pdf')); }; document.head.appendChild(s); }).catch(e=>{ PJ=null; throw e; }));
  async function pdfSeiten(blob,breite,max,je){ const lib=await pdfLib(), auf=lib.getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false,enableXfa:false});
    try{ const doc=await auf.promise, n=Math.min(doc.numPages,max);
      for(let i=1;i<=n;i++){ const pg=await doc.getPage(i), v0=pg.getViewport({scale:1}), v=pg.getViewport({scale:Math.min(breite/v0.width,3200/v0.height)}), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(v.width)); c.height=Math.max(1,Math.round(v.height));
        const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); await pg.render({canvasContext:x,viewport:v,intent:'print'}).promise;
        const b=await new Promise(o=>c.toBlob(o,'image/jpeg',.9)); c.width=c.height=0; if(!b) throw new Error('bild'); if(je(URL.createObjectURL(b),i,doc.numPages)===false) break; }
      return doc.numPages; } finally{ try{ await auf.destroy(); }catch(e){} } }
  function vorschau(p){ const u=p.datei_url; return KL[u]||(KL[u]=(async()=>{ const b=await datei(u); if(!istPdf(p)) return URL.createObjectURL(b); let r=''; await pdfSeiten(b,260,1,x=>{ r=x; }); return r; })().then(x=>{ KL[u].fertig=x; return x; }).catch(e=>{ delete KL[u]; throw e; })); }
  function bilder(){ document.querySelectorAll('.n88-t[data-p]:not([data-ld])').forEach(b=>{ const p=finde(+b.dataset.p); b.dataset.ld='1'; if(!p||!p.datei_url||b.querySelector('img')) return;
      const leer=()=>{ const l=b.querySelector('.la'); if(l) l.innerHTML='<svg class="ci" style="width:24px;height:24px"><use href="#i-dokument"/></svg>'; };
      vorschau(p).then(u=>{ const i=new Image(); i.alt=''; i.onload=()=>{ const l=b.querySelector('.la'); if(l) l.remove(); b.prepend(i); }; i.onerror=leer; i.src=u; }).catch(leer); }); }
  const bild=(p,dlg)=>{ if(!p.datei_url) return `<span class="n88-t weg${dlg?' n88-d':''}">Datei gelöscht</span>`;
    const da=KL[p.datei_url]&&KL[p.datei_url].fertig, in1=(da?`<img src="${E(da)}" alt="">`:'<span class="la">Lädt …</span>')+(istPdf(p)?'<span class="pd">PDF</span>':'');
    return dlg?`<span class="n88-t n88-d" data-p="${+p.id}">${in1}</span>`:`<button type="button" class="n88-t" data-p="${+p.id}" onclick="APLUS_n88Gross(${+p.id})" aria-label="${E(name(p))} groß ansehen">${in1}${LU}</button>`; };

  /* ---------- Eine Zeile je Dokument ---------- */
  function reihe(p){ const s=ST[p.status]||[p.status,'wa'], cv=p.art==='lebenslauf'&&p.status==='bestaetigt';
    return `<div class="n88-r">${bild(p)}<div class="n88-x"><b>${E(name(p)).replace('Provisionsabrechnung','Provisions&shy;abrechnung').replace('Ausbildungszertifikat','Ausbildungs&shy;zertifikat')}</b>${info(p)?`<span class="m">${E(info(p))}</span>`:''}<span class="m">${tag(p.created_at)}</span><span class="n88-s ${s[1]}">${E(s[0])}</span>${
      cv&&p.sichtbar&&p.vorschau_url?'<span class="m">Auftraggeber sehen die geschwärzte Version</span>':cv&&p.sichtbar===false?'<span class="m">Ältere Version. Auftraggeber sehen sie nicht.</span>':''}${
      p.status==='abgelehnt'&&p.grund?`<span class="g">Grund: ${E(p.grund)}</span>`:''}</div><button type="button" class="n88-z" onclick="nwDel(${+p.id})">${p.datei_url?'Zurückziehen':'Entfernen'}</button></div>`; }

  let war=false, at=0, auf=false, hoch=0;
  function frisch(){ if(S.setSub!=='cv'){ war=false; auf=false; return; }
    if(!war){ war=true; if(Array.isArray(S.proofs)&&Date.now()-at>5000){ at=Date.now(); setTimeout(()=>{ proofsLoad(); },0); } }
    if(Array.isArray(S.proofs)){ const m=S.proofs.reduce((a,p)=>Math.max(a,+p.id||0),0); if(hoch&&m>hoch) auf=false; hoch=Math.max(hoch,m); } }
  const laden=()=>{ if(S.proofs===null){ S.proofs=undefined; at=Date.now(); proofsLoad(); } frisch(); };
  const LADT='<p class="text-xs text-muted">Lädt …</p>';

  cvCard=function(){ if(!S.member) return ''; laden(); const l=(S.proofs||[]).filter(p=>p.art==='lebenslauf'), darf=nwDarf(); if(!darf&&!l.length) return '';
    return `<div class="card p-4 space-y-3"><div><p class="font-semibold">Lebenslauf</p><p class="text-xs text-muted">Wenn du dich auf einen Job bewirbst, sieht der Auftraggeber deinen Lebenslauf geschwärzt, also ohne Namen, Foto, Telefon, E-Mail und Adresse. Erst nach der Freischaltung bekommt er deine Kontaktdaten.</p></div>
      ${S.proofs===undefined?LADT:l.length?`<div>${l.map(reihe).join('')}</div>`:''}
      ${darf?`<p id="cvErr" class="text-sm" style="color:#e5484d" role="alert"></p>
      <label class="${l.length?'btn-ghost':'btn-gold'} w-full block text-center cursor-pointer" id="cvBtn">${l.length?'Neue Version hochladen':'Lebenslauf hochladen'}<input type="file" accept="application/pdf,image/*" class="hidden" onchange="cvSend(this)"></label>
      <p class="text-[11px] text-muted">PDF oder Bild, max. 15 MB. Das Original sieht nur das Salesplace-Team.</p>`:'<p class="text-xs text-muted">Eine neue Version kannst du mit Plus oder Premium hochladen.</p>'}</div>`; };

  nachweiseCard=function(){ if(!S.member) return ''; laden(); const l=(S.proofs||[]).filter(p=>p.art!=='ausweis'&&p.art!=='lebenslauf'), darf=nwDarf(), A=typeof AUSB==='function'?AUSB():'';
    if(!darf&&!l.length) return !isBasic()&&(S.member.abo_test||S.member.abo_tag_bis)?`<div class="card p-4"><p class="font-semibold">Nachweise</p><p class="text-xs text-muted mt-1">Lebenslauf, Abrechnungen und Zertifikate kannst du mit Plus oder Premium hochladen. Deinen Ausweis schon jetzt.</p></div>`:'';
    return `<div class="card p-4 space-y-3"><div><p class="font-semibold">Nachweise</p><p class="text-xs text-muted">${darf?'':'Neue Nachweise kannst du mit Plus oder Premium hochladen. '}Lade Abrechnungen oder Zertifikate hoch. Wir prüfen sie und geben sie frei. Damit steigt dein Rang, du bekommst Abzeichen, und Auftraggeber sehen eine geschwärzte Version. Deine Daten bleiben geschützt.</p></div>
      ${S.proofs===undefined?LADT:l.length?`<div>${l.map(reihe).join('')}</div>`:''}${!darf?'':l.length&&!auf?`<button type="button" class="btn-gold w-full" onclick="APLUS_n88Neu()">Neuen Nachweis hochladen</button>`:`
      <div class="grid grid-cols-2 gap-2${l.length?' border-t border-line pt-3':''}"><label class="text-xs text-muted col-span-2">Art<select id="nwArt" class="input text-sm mt-1" onchange="document.getElementById('nwMonW').style.display=this.value==='abrechnung'?'':'none'">${Object.entries(PROOF_ART).filter(([k])=>k!=='ausweis'&&k!=='lebenslauf').map(([k,v])=>`<option value="${E(k)}">${E(v)}</option>`).join('')}</select></label>
        <label class="text-xs text-muted">Beschreibung<input id="nwTitel" maxlength="120" class="input text-sm mt-1" placeholder="z. B. Provision Solar"></label>
        <label class="text-xs text-muted" id="nwMonW">Zeitraum (Monate)<input id="nwMon" type="number" min="1" max="60" class="input text-sm mt-1" value="1"></label></div>
      <p id="nwErr" class="text-sm" style="color:#e5484d" role="alert"></p>
      <label class="btn-gold w-full block text-center cursor-pointer" id="nwBtn">Datei auswählen & einreichen<input type="file" accept="image/*,application/pdf" class="hidden" onchange="nwSend(this)"></label>
      <p class="text-[11px] text-muted">Bild oder PDF, max. 15 MB. Das Original sieht nur das Salesplace-Team.${A?` Für das Abzeichen „Trained by ${E(A)}“ zählen nur Zertifikate von ${E(A)}, unserem offiziellen Ausbilder-Partner.`:''}</p>`}</div>`; };
  window.APLUS_n88Neu=()=>{ auf=true; render(); const a=document.getElementById('nwArt'); if(a) a.focus(); };

  if(typeof ausweisCard==='function'){ const _aw88=ausweisCard; ausweisCard=function(){ let h=_aw88.apply(this,arguments); if(!h) return h; const p=typeof awProof==='function'?awProof():null; if(!p) return h;
    if(p.status==='offen') h=h.replace(/<button type="button"[^>]*onclick="nwDel\(\d+\)">Zurückziehen<\/button>/,()=>reihe(p));
    if(p.status==='abgelehnt'&&p.grund) h=h.replace('Dein letztes Bild konnten wir nicht bestätigen.',()=>`Dein letztes Bild konnten wir nicht bestätigen. Grund: ${E(String(p.grund).replace(/\.+$/,''))}.`);
    return h; }; }

  function melde(t){ const v=document.getElementById('n88M'); if(v) v.remove(); const d=document.createElement('div'); d.id='n88M'; d.setAttribute('role','status'); d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),3500); }

  /* ---------- Fenster: Fokus, Esc und Zurück-Taste ---------- */
  function fenster(o,zu,halt){ const vor=document.activeElement, sperre=document.documentElement.style.overflow; document.documentElement.style.overflow='hidden';
    const weg=()=>{ if(!o.isConnected||(halt&&halt())) return; o.remove(); document.documentElement.style.overflow=sperre; document.removeEventListener('keydown',ta,true); removeEventListener('hashchange',weg); if(zu) zu(); try{ if(vor&&vor.isConnected) vor.focus(); }catch(e){} };
    const ta=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); weg(); } else if(e.key==='Tab'){ const f=[...o.querySelectorAll('button:not(:disabled)')]; if(!f.length) return; const a=document.activeElement, i=f.indexOf(a); if(i<0||(e.shiftKey?i===0:i===f.length-1)){ e.preventDefault(); f[e.shiftKey?f.length-1:0].focus(); } } };
    document.addEventListener('keydown',ta,true); addEventListener('hashchange',weg); document.body.appendChild(o); return weg; }

  /* ---------- Großansicht ---------- */
  window.APLUS_n88Gross=async function(id){ const p=finde(id); if(!p||!p.datei_url||document.getElementById('n88G')) return;
    const o=document.createElement('div'); o.id='n88G'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label',name(p));
    o.innerHTML=`<div class="k"><span><b>${E(name(p))}</b>${E(zeile(p))}</span><button type="button" data-m aria-label="Verkleinern" disabled>−</button><button type="button" data-g aria-label="Vergrößern">+</button><button type="button" data-x aria-label="Schließen">${X}</button></div><div class="f"><div class="i"><p class="n" role="status">Lädt …</p></div></div>`;
    const urls=[]; let zu=false; const weg=fenster(o,()=>{ zu=true; urls.forEach(u=>URL.revokeObjectURL(u)); }); const f=o.querySelector('.f'), i=o.querySelector('.i'), n=o.querySelector('.n'); let z=1;
    const zoom=(neu,cx,cy)=>{ neu=Math.max(1,Math.min(4,neu)); if(neu===z) return; const r=f.getBoundingClientRect(), a=i.getBoundingClientRect(); cx=cx??r.left+r.width/2; cy=cy??r.top+r.height/2; const px=(cx-a.left)/a.width, py=(cy-a.top)/a.height; z=neu; i.style.setProperty('--z',z);
      const b=i.getBoundingClientRect(); f.scrollLeft+=b.left+px*b.width-cx; f.scrollTop+=b.top+py*b.height-cy; o.querySelector('[data-m]').disabled=z<=1; o.querySelector('[data-g]').disabled=z>=4; };
    o.querySelector('[data-x]').onclick=weg; o.querySelector('[data-g]').onclick=()=>zoom(z*1.5); o.querySelector('[data-m]').onclick=()=>zoom(z/1.5); o.querySelector('[data-x]').focus();
    f.ondblclick=e=>zoom(z>1?1:2.2,e.clientX,e.clientY); f.onclick=e=>{ if(e.target===f&&z===1) weg(); };
    let ab=0, z0=1; const abst=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    f.addEventListener('touchstart',e=>{ if(e.touches.length===2){ ab=abst(e.touches); z0=z; } },{passive:true});
    f.addEventListener('touchmove',e=>{ if(e.touches.length!==2||!ab) return; e.preventDefault(); const t=e.touches; zoom(z0*abst(t)/ab,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2); },{passive:false});
    f.addEventListener('touchend',e=>{ if(e.touches.length<2) ab=0; },{passive:true});
    const dazu=(u,k)=>{ const g=new Image(); g.alt=name(p)+(k?', Seite '+k:''); g.src=u; i.insertBefore(g,n); return g; };
    try{ const b=await datei(p.datei_url); if(zu) return;
      if(istPdf(p)){ const MAX=10, ges=await pdfSeiten(b,1500,MAX,(u,k,g)=>{ if(zu){ URL.revokeObjectURL(u); return false; } urls.push(u); dazu(u,k); n.textContent=k<Math.min(g,MAX)?`Seite ${k+1} von ${g} lädt …`:''; }); if(zu) return;
        if(ges>MAX) n.textContent=`Das sind die ersten ${MAX} von ${ges} Seiten.`; else n.remove(); }
      else{ const u=URL.createObjectURL(b); urls.push(u); const g=dazu(u); await new Promise((ok,no)=>{ g.onload=ok; g.onerror=()=>{ g.remove(); no(new Error('bild')); }; });
        if(g.naturalHeight&&g.naturalWidth){ const b0=Math.min(innerWidth-32,820,Math.max(240,(f.clientHeight-44)*g.naturalWidth/g.naturalHeight)); i.style.setProperty('--b',b0+'px'); } n.remove(); } }
    catch(e){ if(!zu){ n.textContent=e&&e.message==='laden'?'Die Datei konnte nicht geladen werden. Prüf deine Verbindung und versuch es noch einmal.':'Für diese Datei gibt es keine Vorschau. Sie ist trotzdem bei uns angekommen.'; } } };

  /* ---------- Zurückziehen: Nachfrage, dann erst die Dateien, dann der Eintrag ---------- */
  async function dateiWeg(u,v){ if(sauber(u)) await nwFileDel(u);
    const m=/\/medien\/([0-9a-f-]{36}\/geschwaerzt\/[A-Za-z0-9_-][A-Za-z0-9._-]*)$/.exec(v||''); if(m){ const r=await fetch(`${SB_URL}/storage/v1/object/medien/${m[1]}`,{method:'DELETE',headers:{apikey:SB_KEY,Authorization:'Bearer '+await sesToken()}}); if(!r.ok&&r.status!==404&&r.status!==400) throw new Error('datei'); } }
  nwDel=function(id){ const p=finde(id); if(!p||document.getElementById('n88D')) return; const da=!!p.datei_url, best=p.status==='bestaetigt';
    const alt=p.art==='lebenslauf'&&p.sichtbar&&(S.proofs||[]).some(x=>x.id!==p.id&&x.art==='lebenslauf'&&x.status==='bestaetigt');
    const folge=!da?'Der Eintrag verschwindet aus deiner Liste.':'Wir löschen die Datei endgültig.'+(best?p.art==='lebenslauf'?p.sichtbar===false?'':alt?' Auftraggeber sehen dann wieder deine ältere Version.':' Auftraggeber sehen sie dann nicht mehr.':' Auftraggeber sehen sie dann nicht mehr.'+(p.art==='high_ticket'||p.art==='ausbildung'?' Ein Abzeichen, das nur daran hängt, fällt weg.':''):p.status==='offen'?' Wir prüfen sie dann nicht mehr.':'');
    const o=document.createElement('div'); o.id='n88D'; o.className='nw-ov'; o.style.zIndex=335; o.setAttribute('role','alertdialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-labelledby','n88T'); o.setAttribute('aria-describedby','n88P'); let busy=false;
    o.innerHTML=`<div class="nw-box" style="width:min(420px,100%)">${bild(p,1)}<p class="font-serif text-xl leading-tight" id="n88T">${da?'Willst du das hochgeladene Dokument wirklich zurückziehen?':'Willst du diesen Eintrag entfernen?'}</p>
      <p class="text-sm font-semibold mt-3" style="overflow-wrap:anywhere">${E(name(p))}<span class="block text-xs text-muted" style="font-weight:400">${E(zeile(p))}</span></p><p class="text-sm mt-2" id="n88P" style="line-height:1.5">${folge}</p>
      <p class="text-sm mt-2" style="color:#e5484d" role="alert"></p><div class="grid grid-cols-2 gap-2 mt-3"><button type="button" class="btn-ghost n88-nein">Behalten</button><button type="button" class="n88-ja">${da?'Ja, zurückziehen':'Ja, entfernen'}</button></div></div>`;
    const weg=fenster(o,null,()=>busy), ja=o.querySelector('.n88-ja'), nein=o.querySelector('.n88-nein'), er=o.querySelector('[role=alert]'), txt=ja.textContent; o.onclick=e=>{ if(e.target===o) weg(); }; nein.onclick=weg; nein.focus(); bilder();
    ja.onclick=async()=>{ if(busy) return; busy=true; ja.disabled=nein.disabled=true; ja.textContent='Einen Moment …'; er.textContent='';
      try{ await dateiWeg(p.datei_url,p.vorschau_url); let j=await rpc('nachweis_loeschen',{p_id:p.id});
        if(j&&!j.ok&&j.grund==='datei'){ await dateiWeg(j.datei_url,j.vorschau_url); j=await rpc('nachweis_loeschen',{p_id:p.id}); }   // wurde gerade erst geprüft: jetzt gibt es auch eine geschwärzte Version
        if(!j||!j.ok) throw new Error('nein');
        const k=KL[p.datei_url]; if(k&&k.fertig) URL.revokeObjectURL(k.fertig); delete KL[p.datei_url]; delete DA[p.datei_url];
        S.proofs=(S.proofs||[]).filter(x=>x.id!==p.id); busy=false; weg(); render(); melde(da?'Dokument zurückgezogen und gelöscht.':'Eintrag entfernt.');
        at=Date.now(); await proofsLoad(); if(best&&typeof loadMember==='function') try{ await loadMember(); }catch(e){} }
      catch(e){ busy=false; ja.disabled=nein.disabled=false; ja.textContent=txt; er.textContent='Das hat nicht geklappt. Prüf deine Verbindung und versuch es noch einmal.'; } }; };

  const _rd88=render; render=function(){ const r=_rd88.apply(this,arguments); try{ if(S.setSub==='cv') bilder(); }catch(e){} return r; };
  try{ if(route()==='einstellungen') render(); }catch(e){}
})();

/* r89: In der App reicht für das Admin-Konto das Passwort. Der zweite Code gilt nur für die Zentrale (salesplace-runde89-zentrale-sicher.sql). */
(function(){
  if(window.R89) return; window.R89=1;
  const _r=rpc; rpc=async function(fn){
    if(fn==='is_admin'){ try{ return (await _r('admin_konto'))===true; }catch(e){} }   // vor der SQL gibt es admin_konto noch nicht: dann wie bisher
    return _r.apply(this,arguments); };
})();

/* r90: Link aus der Bestätigungs-Mail (#access_token…&type=signup) landet in der App. Angemeldet wird erst mit dem Passwort, damit Einladung und Partner sauber zugeordnet bleiben. */
(function(){
  if(window.R90) return; window.R90=1;
  try{ const h=location.hash||'', mail=/type=signup/.test(h)&&/access_token=/.test(h), fehl=/(^#|&)error(_code)?=/.test(h); if(!mail&&!fehl) return;
    let d={}; if(mail) try{ const t=new URLSearchParams(h.slice(1)).get('access_token').split('.')[1].replace(/-/g,'+').replace(/_/g,'/'); d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0))))||{}; }catch(e){}
    const u=d.user_metadata||{}, ziel=SES?'feed':'login';
    history.replaceState(null,'',location.pathname+location.search+'#'+ziel); S.route=ziel;
    if(mail&&u.rolle==='auftraggeber'){ location.replace('/portal'); return; }
    if(mail&&!SES&&/^[a-f0-9]{32}$/.test(u.einladung||'')){ location.replace(location.pathname+'?einladung='+u.einladung); return; }
    if(!SES){ if(mail){ S.loginMail=String(d.email||'').slice(0,120); S.loginErr=''; S.loginInfo='Deine E-Mail ist bestätigt. Melde dich jetzt mit deinem Passwort an.'; }
      else S.loginErr='Dieser Link ist abgelaufen oder wurde schon benutzt. Melde dich an oder lass dir über „Passwort vergessen?“ einen neuen schicken.'; }
    render();
  }catch(e){}
})();

/* ===== r91 · Login zum Start: Aus der Start-Mail direkt in die App, ohne zweite Bestätigungs-Mail =====
   Die Function „warteliste“ legt das Konto über den persönlichen Link an. Kennt sie das noch nicht, läuft alles wie bisher. */
(function(){
  if(window.R91||typeof inviteView!=='function'||typeof inviteGo!=='function') return; window.R91=1;
  const $=i=>document.getElementById(i), KNOPF='Zur App'; let schon=false;
  if(!$('r91css')) document.head.insertAdjacentHTML('beforeend',`<style id="r91css">.r91 .chlogo{font-size:1.9rem}.r91 .input,.r91 .btn-gold{padding:15px 16px;font-size:17px;border-radius:12px}.r91 .btn-gold{border-radius:12px;font-size:18px}.r91 .bz-c{font-size:15px;line-height:1.4;gap:12px;margin:0}.r91 .bz-c input{width:23px;height:23px}.r91 .bz-c button{text-decoration:underline;text-underline-offset:2px}.r91 details summary{cursor:pointer;font-size:14px;padding:6px 0;color:rgb(var(--muted))}</style>`);
  const _ac=authCall; authCall=async function(path,body){
    const v=S.invite; if(path!=='signup'||!v||v.st!=='ok'||!body||body.email!==v.email) return _ac.apply(this,arguments);
    let j=null; schon=false;
    try{ const r=await fetch(`${SB_URL}/functions/v1/warteliste`,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({aktion:'konto',token:v.token,passwort:body.password,zustimmung:true})}); j=await r.json(); }catch(e){}
    if(j&&(j.ok||j.grund==='konto')){ schon=!j.ok; return _ac.call(this,'token?grant_type=password',{email:v.email,password:body.password}); }
    if(j&&j.grund==='passwort') throw new Error('Dieses Passwort ist zu schwach. Nimm mindestens 8 Zeichen, die niemand leicht errät.');
    if(j&&j.grund==='passwort_lang') throw new Error('Das Passwort ist zu lang. Nimm höchstens 72 Zeichen.');
    if(j&&j.grund==='link') throw new Error('Dieser Link gilt nicht mehr. Schreib uns an support@salesplace.de, dann helfen wir dir.');
    return _ac.apply(this,arguments);
  };
  const _iv=inviteView; inviteView=function(){ const h=_iv.apply(this,arguments), v=S.invite; if(!v||v.st!=='ok') return h;
    const d=document.createElement('div'); d.innerHTML=h; const c=d.querySelector('.card'), p=d.querySelector('#ivP'), k=d.querySelector('#su18'); if(!c||!p||!k) return h;
    c.classList.add('r91'); const l=c.querySelector('h1'); if(l) l.classList.remove('text-center');
    const t=c.querySelector('.font-serif'); if(t) t.parentNode.outerHTML=`<div><p style="font-size:30px;line-height:1.12;letter-spacing:-.03em;font-weight:800;overflow-wrap:anywhere">Willkommen, ${esc(String(v.name||'').trim().split(/\s+/)[0])}.</p><p class="text-muted" style="font-size:17px;margin-top:12px">Wähle dein Passwort, dann bist du drin.</p></div>`;
    c.querySelector('input[type=email]').setAttribute('aria-label','Deine E-Mail'); p.setAttribute('aria-label','Passwort, mindestens 8 Zeichen'); d.querySelector('#ivP2').setAttribute('aria-label','Passwort wiederholen'); d.querySelector('#ivErr').setAttribute('role','alert');
    const pc=d.querySelector('#ivC'); if(pc){ const f=pc.parentNode, x=document.createElement('details'); f.replaceWith(x); x.innerHTML='<summary>Partner-Code eingeben (freiwillig)</summary>'; x.appendChild(f); }
    const s=k.parentNode.querySelector('span'); if(s) s.innerHTML=`Ich bin mindestens 18 und stimme den <button type="button" onclick="legalOpen('agb')">AGB</button> zu. Die <button type="button" onclick="legalOpen('datenschutz')">Datenschutzerklärung</button> habe ich gelesen.`;
    d.querySelector('#ivBtn').textContent=KNOPF; return d.innerHTML; };
  const _ig=inviteGo; inviteGo=async function(){ const er=$('ivErr'), b=$('ivBtn'), k=$('su18'), p=$('ivP'), p2=$('ivP2'), sag=x=>{ if(er) er.textContent=x; };
    if(!b||b.disabled) return; sag('');
    if(p&&p.value.length<8){ p.focus(); return sag('Nimm mindestens 8 Zeichen.'); } if(p&&p2&&p.value!==p2.value){ p2.focus(); return sag('Die Passwörter stimmen nicht überein.'); }
    if(k&&!k.checked){ k.focus(); return sag('Bitte setz das Häkchen. Ohne deine Zustimmung können wir dein Konto nicht anlegen.'); }
    schon=false; await _ig.apply(this,arguments);
    const e2=$('ivErr'), b2=$('ivBtn'); if(!S.invite||!e2) return; if(b2) b2.textContent=KNOPF;
    if(schon&&/falsch/i.test(e2.textContent)) e2.innerHTML='Zu dieser E-Mail gibt es schon ein Konto. Gib dein bisheriges Passwort zweimal ein oder <button type="button" class="underline" onclick="R91_neu(this)">setz es zurück</button>.'; };
  window.R91_neu=async b=>{ const v=S.invite, e=$('ivErr'); if(!v||b.disabled) return; b.disabled=true;
    try{ const r=await fetch(`${SB_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(location.origin+location.pathname)}`,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:v.email})}); if(!r.ok) throw 0;
      if(e){ e.style.color='#087A4B'; e.textContent='Der Link ist unterwegs. Wähle dort ein neues Passwort und tipp danach noch einmal auf „Login“ in unserer Mail.'; } }
    catch(x){ if(e) e.textContent='Das hat nicht geklappt. Bitte warte ein paar Minuten und versuch es noch einmal.'; } };
  if(S.invite&&S.invite.st==='ok') render();
})();


/* ===== r92 · Absage zu einem Vorschlag: Mitteilung mit Knopf „Weiteren Vorschlag geben“, öffnet Einstellungen → Support ===== */
(function(){
  if(window.APLUS_r92||typeof window.APLUS_noteOpen!=='function') return; window.APLUS_r92=1; const _n=window.APLUS_noteOpen;
  window.APLUS_noteOpen=function(l){ if(String(l||'').replace(/^#+/,'')==='support') return APLUS_vorschlag(); return _n.apply(this,arguments); };
  window.APLUS_vorschlag=function(){ S.setSub='support'; go('einstellungen'); setTimeout(()=>{ const k=document.getElementById('supK'), t=document.getElementById('supT'); if(!k||!t||t.value) return; k.value='Verbesserungsvorschlag'; t.scrollIntoView({block:'center'}); t.focus({preventScroll:true}); },80); };
  // salesplace.de/app#support (Push): Support öffnen, sobald angemeldet
  function hashSup(){ if(String(location.hash||'').replace(/^#+/,'')!=='support') return;
    try{ history.replaceState(null,'',location.pathname+location.search+'#feed'); }catch(e){}
    try{ S.route='feed'; render(); }catch(e){}
    const t0=Date.now(); (function w(){ if(S.member) return APLUS_vorschlag(); if(Date.now()-t0<600000) setTimeout(w,500); })(); }
  hashSup(); window.addEventListener('hashchange',hashSup);
  try{ const _nr=notesReal; notesReal=function(){ const h=_nr.apply(this,arguments); if(!Array.isArray(S.notes)||!S.notes.some(n=>n&&n.link==='support')) return h;
    let i=0; return h.replace(/<a ([^>]*?)class="[^"]*text-sm flex gap-3 items-(?:start|center)[\s\S]*?<\/a>/g,blk=>{ const n=S.notes[i++]; if(!n||n.link!=='support'||!/class="card p-4/.test(blk)) return blk;
      return `<div class="card p-0" style="${n.gelesen?'':'border-color:#087A4B'}">${blk.replace('class="card p-4','class="p-4 pb-2').replace(/style="(?:border-color:#087A4B)?"/,'')}<div style="padding:0 16px 14px 68px"><button class="btn-gold text-xs" style="padding:9px 14px;border-radius:999px" onclick="APLUS_vorschlag()">Weiteren Vorschlag geben</button></div></div>`; }); }; }catch(e){}
})();


/* ===== r93 · Nutzungsmessung: nur mit Zustimmung und nur, wenn sie in der Zentrale eingeschaltet ist =====
   Gezählt wird, solange die App sichtbar ist. 15 Sekunden ohne Tippen, Wischen oder Mausbewegung: Pause. Laufende Videos und Live-Calls zählen weiter.
   Gemeldet werden nur Sekunden und Öffnungen je Bereich. Auf dem Gerät wird dafür nichts gespeichert. */
(function(){
  if(window.R93||typeof rpc!=='function'||typeof PAGES!=='object'||window.CH_DEMO) return;
  const PAUSE=15000, MELDEN=60000, $=i=>document.getElementById(i);
  const A=window.R93={id:null,st:null,um:0,laedt:false,z:{},o:{},vor:0,letzte:Date.now(),da:Date.now(),an:0,v:null,vAb:0,busy:false,nr:0,stopp:false};
  const misst=()=>!!(!A.stopp&&A.st&&A.st.an&&A.st.zaehlt&&A.st.antwort===true&&S.member&&S.member.id===A.id);
  const ORT={feed:'feed',jobs:'jobs',forum:'forum',messages:'nachrichten',partner:'partner_live',markt:'partner_live',profile:'profil',mitglied:'profil',einstellungen:'einstellungen'};
  const offen=()=>!!(($('modal')||{}).childElementCount);
  const schreibt=()=>{ const a=document.activeElement; return !!a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable); };
  const bereich=()=>$('chlvo')?'partner_live':(S.sv||S.story)&&offen()?'moments':S.player?'player':ORT[route()]||'sonstiges';

  /* Eingaben. Mausbewegung nur, wenn sich die Maus wirklich bewegt: Browser melden sie auch, wenn sich nur die Seite darunter ändert. */
  let mx=null,my=null; const da=()=>{ A.letzte=Date.now(); };
  ['pointerdown','touchstart','touchmove','wheel','keydown','input'].forEach(e=>document.addEventListener(e,da,{passive:true,capture:true}));
  document.addEventListener('pointermove',e=>{ if(e.screenX===mx&&e.screenY===my) return; mx=e.screenX; my=e.screenY; da(); },{passive:true,capture:true});

  /* Läuft gerade ein Video? Endlosschleifen zählen nach der letzten Eingabe nur einen Durchlauf. */
  function video(jetzt){
    if(document.querySelector('#chlvo #lvo-v iframe')) return true;
    const v=[...document.querySelectorAll('video')].find(x=>!x.paused&&!x.ended&&x.readyState>2&&(x.closest('#modal')||!x.muted)&&x.getClientRects().length);
    const k=v?v.currentSrc:null; if(k!==A.v){ A.v=k; A.vAb=jetzt; }
    return !!v&&(!v.loop||jetzt-Math.max(A.letzte,A.vAb)<(isFinite(v.duration)?v.duration*1000:0)+PAUSE);
  }
  const summe=()=>Object.values(A.z).reduce((a,b)=>a+b,0);
  function oeffnung(){ if(document.hidden||!misst()) return; const b=bereich(); A.o[b]=(A.o[b]||0)+1; A.an=Date.now()-MELDEN+5000; }   // erste Meldung nach 5 Sekunden, damit auch kurze Besuche ankommen

  async function status(){
    if(A.laedt||!S.member) return; A.laedt=true; const id=S.member.id, war=misst(), nr=A.nr; A.um=Date.now();
    try{ const j=await rpc('analyse_status'); if(S.member&&S.member.id===id&&nr===A.nr&&j&&typeof j==='object'){ A.st=j; if(!war&&misst()){ A.an=Date.now(); A.vor=performance.now(); oeffnung(); } } }catch(e){}
    A.laedt=false;
  }
  async function melden(ende){
    if(!misst()||A.busy) return; const id=A.id, z={}, o=A.o; let n=0;
    for(const k in A.z){ const s=Math.floor(A.z[k]); if(s>0){ z[k]=s; n+=s; } } if(!n&&!Object.keys(o).length) return;
    A.an=Date.now(); A.busy=true; for(const k in z) A.z[k]-=z[k]; A.o={};
    try{ const t=ende?(SES&&Date.now()<SES.exp?SES.access_token:null):await sesToken(); if(!t) throw 0; if(A.id!==id||!S.member||S.member.id!==id) return;
      const r=await fetch(`${SB_URL}/rest/v1/rpc/analyse_melden`,{method:'POST',keepalive:true,headers:{apikey:SB_KEY,'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({p_zeiten:z,p_oeffnungen:o})});
      if(!r.ok) throw 0; const j=await r.json(); if(j&&j.ok===false&&A.id===id){ A.st=null; A.z={}; A.o={}; status(); } }
    catch(e){ if(A.id===id){ if(summe()+n<=180) for(const k in z) A.z[k]=(A.z[k]||0)+z[k]; for(const k in o) A.o[k]=(A.o[k]||0)+o[k]; } }
    finally{ A.busy=false; }
  }
  setInterval(()=>{ const jetzt=Date.now(), p=performance.now(), s=Math.min(3,Math.max(0,(p-A.vor)/1000)); A.vor=p;
    const id=S.member?S.member.id:null; if(id!==A.id){ A.id=id; A.st=null; A.z={}; A.o={}; A.da=Date.now(); A.stopp=false; if(id) status(); }
    else if(id&&!A.st&&jetzt-A.um>60000) status();   // Abfrage gescheitert: jede Minute noch einmal
    karte(); if(document.hidden||!misst()) return;
    const lauf=video(jetzt); if(lauf||jetzt-A.letzte<PAUSE){ const b=bereich(); A.z[b]=(A.z[b]||0)+s; }
    if(jetzt-A.an>=MELDEN) melden(false); },1000);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ melden(true); return; } A.vor=performance.now(); da(); if(misst()) oeffnung(); if(A.id&&Date.now()-A.um>600000) status(); });
  window.addEventListener('pagehide',()=>melden(true));

  /* Frage: klein, unten im Feed, erst nach 45 Sekunden. Beide Knöpfe gleich, „Später“ gibt 7 Tage Ruhe. Sie blockiert nichts. */
  document.head.insertAdjacentHTML('beforeend',`<style id="r93css">#r93{position:fixed;z-index:42;left:12px;right:12px;bottom:calc(92px + env(safe-area-inset-bottom));max-width:420px;max-height:calc(100vh - 170px);overflow:auto;margin:0 auto;padding:16px;background:rgb(var(--panel));color:rgb(var(--fg));border:1px solid rgb(var(--line));border-radius:12px;box-shadow:0 14px 40px rgba(14,26,43,.22);font-size:14px;line-height:1.45}
    #r93 b{display:block;font-size:16px;line-height:1.3;margin-bottom:4px;padding-right:64px} #r93 .x{position:absolute;top:4px;right:4px;min-height:44px;padding:0 12px;font-size:14px;text-decoration:underline;text-underline-offset:2px} #r93 .k{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px} #r93 .k button{min-height:44px;border:1px solid rgb(var(--fg));border-radius:8px;font-weight:700;font-size:15px} #r93 .k button:disabled{opacity:.5} #r93 .l,#r93e .l{text-decoration:underline;text-underline-offset:2px}
    @media(min-width:768px){#r93{left:auto;right:24px;bottom:24px;margin:0;width:400px;max-height:calc(100vh - 48px)}}</style>`);
  const WARTEN=45000;   // erst ankommen lassen, dann fragen
  const TEXT='Wenn du zustimmst, zählen wir, wie lange und in welchen Bereichen du Salesplace nutzt, mit welcher Geräteart und welchem Plan. So verbessern wir die App und nennen in der Werbung echte Durchschnittszahlen. Inhalte und einzelne Klicks erfassen wir nicht. In der Werbung steht nie dein Name.';
  const MEHR='<button type="button" class="l" onclick="legalOpen(\'datenschutz\')">Datenschutzerklärung</button>';
  function karte(){ const frei=A.st&&A.st.fragen&&S.member&&Date.now()-A.da>WARTEN&&route()==='feed'&&!S.player&&!S.sv&&!$('chlvo')&&!offen(), e=$('r93');
    if(!frei||schreibt()){ if(e) e.remove(); return; } if(e) return;
    const d=document.createElement('section'); d.id='r93'; d.setAttribute('aria-label','Nutzungsmessung');
    d.innerHTML=`<button type="button" class="x" onclick="R93_antwort(null)">Später</button><b>Dürfen wir deine Nutzungszeit messen?</b>Für eine bessere App und echte Durchschnittszahlen in unserer Werbung. Freiwillig und jederzeit änderbar. <button type="button" class="l" aria-expanded="false" onclick="this.nextElementSibling.hidden=false;this.remove()">Was genau?</button><p hidden style="margin-top:8px">${TEXT} Ändern kannst du es unter Einstellungen → Konto. ${MEHR}</p><div class="k"><button type="button" onclick="R93_antwort(false)">Ablehnen</button><button type="button" onclick="R93_antwort(true)">Zustimmen</button></div>`;
    document.body.appendChild(d); }
  window.R93_antwort=async ja=>{ if(A.sendet||!A.st) return; A.sendet=true; A.nr++; const id=A.id, alt=Object.assign({},A.st); document.querySelectorAll('#r93 .k button,#r93e button.a').forEach(b=>b.disabled=true); let j=null;
    if(ja===null){ A.st.fragen=false; karte(); try{ await rpc('analyse_antwort',{p_ja:null}); }catch(e){} A.sendet=false; return; }
    if(!ja){ A.stopp=true; A.st.antwort=A.st.antwort===null?null:false; A.z={}; A.o={}; }
    try{ j=await rpc('analyse_antwort',{p_ja:ja}); }catch(e){} A.sendet=false; if(A.id!==id) return;
    if(j&&j.ok){ A.st=Object.assign({},A.st,{antwort:ja,fragen:false}); A.stopp=false; if(ja){ A.z={}; A.o={}; A.an=Date.now(); da(); oeffnung(); } karte(); if(route()==='einstellungen') render(); }
    else { A.st=null; await status(); if(!A.st) A.st=alt;   // ohne Netz: Karte und Fehlertext bleiben stehen
      if(route()==='einstellungen') render(); document.querySelectorAll('#r93 .k button,#r93e button.a').forEach(b=>b.disabled=false);
      document.querySelectorAll('#r93,#r93e').forEach(e=>{ if(!e.querySelector('.f')) e.insertAdjacentHTML('beforeend','<p class="f" role="alert" style="margin-top:10px;color:#C0392B">Das hat nicht geklappt. Bitte versuch es noch einmal.</p>'); }); } };

  /* Einstellungen → Konto: jederzeit ändern */
  const _e=PAGES.einstellungen; PAGES.einstellungen=function(){ const h=_e.apply(this,arguments); if(S.setSub!=='konto'||!A.st||!A.st.zaehlt||!(A.st.an||A.st.antwort===true)) return h;
    const d=document.createElement('div'); d.innerHTML=h; const c=d.firstElementChild, ja=A.st.antwort===true; if(!c) return h;
    c.insertAdjacentHTML('beforeend',`<div class="card p-4 text-sm space-y-3" id="r93e"><p class="font-semibold">Nutzungsmessung: ${ja?'an':'aus'}</p><p class="text-muted">${ja?'Wir zählen, wie lange und in welchen Bereichen du Salesplace nutzt. Schaltest du sie aus, trennen wir deine bisherigen Zeiten sofort von deinem Konto. Es bleiben nur anonyme Tageswerte.':TEXT} ${MEHR}</p><button type="button" class="btn-ghost w-full a" onclick="R93_antwort(${!ja})">${ja?'Ausschalten':'Zustimmen'}</button></div>`);
    return d.innerHTML; };
})();


/* ===== r95 · Messenger (nur eine Sprachnachricht gleichzeitig, Haken), Moments (Balken, Pause-Zeichen), rechte Spalte ===== */
(function(){
  if(window.R95||typeof window.msgsHtml!=='function') return;
  const $=i=>document.getElementById(i), R=window.R95={el:null,an:false}, ART='audio.chat-aud,video.chat-media';
  document.addEventListener('play',e=>{ const n=e.target; if(!n.matches||!n.matches(ART)) return;
    if(R.el&&R.el!==n) R.el.pause(); document.querySelectorAll(ART).forEach(x=>{ if(x!==n&&!x.paused) x.pause(); }); R.el=n; R.an=true; },true);
  ['pause','ended'].forEach(t=>document.addEventListener(t,e=>{ if(e.target===R.el&&R.el.paused) R.an=false; },true));
  /* Kommt eine neue Nachricht, zeichnet der Chat neu. Was gerade läuft, spielt dann an derselben Stelle weiter. Chat verlassen: Stopp. */
  new MutationObserver(()=>{ const a=R.el; if(!a||a.isConnected) return; const lief=R.an, neu=[...document.querySelectorAll(ART)].find(x=>x.src===a.src);
    if(neu){ neu.replaceWith(a); if(lief){ const p=a.play(); if(p) p.catch(()=>{}); } } else { a.pause(); R.el=null; R.an=false; } }).observe(document.body,{childList:true,subtree:true});

  /* Haken: gesendet = einer, gelesen = zwei, die ineinandergreifen */
  const H=(b,p)=>`<svg viewBox="0 0 ${b} 11" width="${b}" height="11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const EINS=H(12,'<path d="M1.2 6.1 4.3 9.2 10.8 1.8"/>'), ZWEI=H(17,'<path d="M1.2 6.1 4.3 9.2 10.8 1.8"/><path d="M8.2 8.1 9.3 9.2 15.8 1.8"/>');
  const _m=window.msgsHtml; window.msgsHtml=function(){ return _m.apply(this,arguments).replace(/<span class="cx-r( on)?" title="(Gelesen|Gesendet)">[\s\S]*?<\/span>/g,(x,on,t)=>`<span class="cx-r${on||''}" role="img" title="${t}" aria-label="${t}">${on?ZWEI:EINS}</span>`); };
  /* Wird die Seite neu gezeichnet, während ein Chat offen ist (z. B. Nacht-Modus), wurde der Chat leer: gemerkten Stand verwerfen */
  const _dm=window.drawMsgs; window.drawMsgs=function(scroll){ const c=$('cmc'), l=$('cml'), leer=!!S.cur&&!$('cmlist'); if(c&&c._k&&leer){ c._k=null; c._s=null; } if(l&&l._h&&!l.firstElementChild) l._h=null;
    const oben=leer&&R.cur===S.cur&&!R.unten&&S.cmsg?R.top:0, letzte=S.cmsg&&S.cmsg.length?S.cmsg[S.cmsg.length-1].id:0;
    _dm.call(this,scroll&&!(R.cur===S.cur&&!R.unten&&R.letzte===letzte)); R.letzte=letzte; liste(oben); };
  /* Der Chat steht beim Öffnen ganz unten und bleibt dort, auch wenn Bilder, Audios oder die Tastatur die Höhe nachträglich ändern. Nur wer selbst hochwischt, bleibt oben. */
  R.unten=true; R.top=0; R.cur=null;
  const runter=()=>{ const l=$('cmlist'); if(l&&R.unten){ l.scrollTop=l.scrollHeight; R.top=l.scrollTop; R.h=l.scrollHeight; R.ch=l.clientHeight; } };
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(runter):null;
  function liste(oben){ const l=$('cmlist'); if(!l){ if(!S.cur) R.cur=null; return; }
    if(R.cur!==S.cur){ R.cur=S.cur; R.unten=true; }
    if(l!==R.l||l.firstElementChild!==R.erst||l.childElementCount!==R.anz){ R.l=l; R.erst=l.firstElementChild; R.anz=l.childElementCount; l.onscroll=null;
      if(ro){ ro.disconnect(); ro.observe(l); [...l.children].forEach(x=>ro.observe(x)); } }
    if(oben) l.scrollTop=R.top=oben; else if(!R.unten&&l.scrollHeight-l.scrollTop-l.clientHeight<4) R.unten=true;
    R.h=l.scrollHeight; R.ch=l.clientHeight; l.dataset.atBottom=R.unten?'1':'0'; runter(); }
  document.addEventListener('scroll',e=>{ const l=e.target; if(!l||l.id!=='cmlist') return; const y=l.scrollTop, rest=l.scrollHeight-y-l.clientHeight;
    if(rest<40) R.unten=true; else if(y<R.top-1&&l.scrollHeight===R.h&&l.clientHeight===R.ch) R.unten=false;
    R.top=y; R.h=l.scrollHeight; R.ch=l.clientHeight; l.dataset.atBottom=R.unten?'1':'0'; },true);

  /* Chat-Kopf: Tipp auf Bild oder Name öffnet das Profil, auch bei Partnern und bei ganz neuen Chats */
  if(typeof startChat==='function'){ const _sc=startChat; startChat=function(mid){ R.neuMid=+mid||0; return _sc.apply(this,arguments); }; }
  { const _ch=window.convHead; window.convHead=function(){ const h=_ch.apply(this,arguments); if(!h||h.mid||h.auftraggeber||h.partner||!R.neuMid||S.cur!=='m'+S.newChat) return h;
      const p=S.mp&&S.mp.p&&+S.mp.p.id===R.neuMid?S.mp.p:null; return Object.assign({},h,{mid:R.neuMid},p?{name:p.name,av:p.avatar_url,rang:p.rang}:{}); }; }
  { const _cv=window.convHtml; window.convHtml=function(){ const h=_cv.apply(this,arguments); if(!S.cur||S.cur[0]!=='p') return h; const p=(PARTNERS||[]).find(x=>'p'+x.pid===S.cur), m=p&&+p.mid;
      const w=m?`openProfile(${m})`:"go('partner')"; return h.replace('<span class="cx-av sm pt "',()=>`<span class="cx-av sm pt cursor-pointer" onclick="${w}"`).replace('<span class="flex-1 min-w-0 "',()=>`<span class="flex-1 min-w-0 cursor-pointer" onclick="${w}"`); }; }

  /* Wisch am unteren Balken öffnet die Nachrichten. Bricht das iPhone den Wisch ab (Entsperren, App-Wechsel), darf er nicht beim nächsten Tipp nachwirken. */
  const griffWeg=()=>{ try{ hY=null; }catch(e){} };
  document.addEventListener('touchstart',griffWeg,{capture:true,passive:true}); document.addEventListener('touchcancel',griffWeg,true);
  ['pagehide','pageshow','blur'].forEach(t=>window.addEventListener(t,griffWeg)); document.addEventListener('visibilitychange',griffWeg);

  /* Symbole oben und unten: ein Tipp reicht immer, auch wenn die Seite im selben Moment neu zeichnet oder noch ausrollt */
  let tippAt=0; const LEISTE='nav.fixed a[href^="#"],header a[href^="#"]';
  document.addEventListener('touchstart',e=>{ const a=e.touches.length===1&&e.target.closest&&e.target.closest(LEISTE); if(!a) return;
    const z=e.target, t=e.touches[0], x=t.clientX, y=t.clientY, um=Date.now(), h=a.getAttribute('href').slice(1);
    const aus=()=>{ z.removeEventListener('touchend',ende); z.removeEventListener('touchcancel',aus); };
    const ende=v=>{ aus(); const p=v.changedTouches[0]; if(v.touches.length||Date.now()-um>700||Math.abs(p.clientX-x)>12||Math.abs(p.clientY-y)>12) return;
      if(v.cancelable) v.preventDefault(); tippAt=Date.now(); if(a.isConnected) a.click(); else { S._act=Date.now(); go(h||'feed'); } };
    z.addEventListener('touchend',ende,{passive:false}); z.addEventListener('touchcancel',aus); },{capture:true,passive:true});
  document.addEventListener('click',e=>{ if(e.isTrusted&&Date.now()-tippAt<500&&e.target.closest&&e.target.closest(LEISTE)){ e.preventDefault(); e.stopPropagation(); } },true);

  /* Moments: Balken läuft mit jedem Bild statt in Sprüngen. Weiterblättern macht wie bisher der alte Takt. */
  const DAUER=10000;   // Bild, Text, Abzeichen: 10 Sekunden. Videos laufen bis zum Ende.
  if(typeof stDraw==='function'){ const _sd=stDraw; stDraw=function(){ const r=_sd.apply(this,arguments), nr=R.st=(R.st||0)+1; let alt=-1, ab=0, max=0;
    clearInterval(S.svT); const film=$('stv');
    S.svT=setInterval(()=>{ const s=S.sv; if(!s) return clearInterval(S.svT); if(s.hold!=null||Date.now()-s.t0<DAUER) return; if(!film||film.error||film.readyState<2) stNext(); },60);   // Video lädt nicht: nach 10 Sekunden weiter
    if(film){ const p=film.play(); if(p) p.catch(()=>{ if(film.isConnected&&S.sv&&S.sv.hold==null&&!film.error){ film.muted=true; film.play().catch(()=>{}); } }); }
    const lauf=()=>{ const s=S.sv, b=s&&nr===R.st&&$('stb'+s.i); if(!b) return; const v=$('stv'), jetzt=performance.now();
      if(s.hold==null||!max){ let p; if(v){ if(v.currentTime!==alt){ alt=v.currentTime; ab=jetzt; } p=v.duration>0?(alt+(v.paused?0:Math.min(.3,(jetzt-ab)/1000)))/v.duration:0; } else p=((s.hold!=null?s.hold:Date.now()-s.t0))/DAUER;
        max=Math.max(max,Math.min(1,p)); }
      b.classList.add('r95l'); b.style.transform=`scaleX(${max})`; requestAnimationFrame(lauf); }; lauf(); return r; }; }
  /* Moments wie bei Instagram: nach dem letzten Moment geht es zur nächsten Person mit ungesehenen Moments, sonst schließt das Fenster.
     Alles gesehen: Person rückt nach rechts, ohne Ring und in Grau. Sortiert wird nie, während gerade ein Moment offen ist. */
  if(typeof stNext==='function'&&typeof storiesReal==='function'){
    const platz=g=>g.ich?0:g.ungesehen?1:2, sortiere=()=>{ if(!S.sv&&Array.isArray(S.st)) S.st.sort((a,b)=>platz(a)-platz(b)); };
    stNext=function(){ const s=S.sv; if(!s) return; const g=S.st[s.g]; if(s.i<g.items.length-1) s.i++;
      else { const n=S.st.findIndex((x,k)=>k>s.g&&!x.ich&&x.ungesehen); if(n<0) return stClose(); s.g=n; s.i=Math.max(0,S.st[n].items.findIndex(x=>!x.gesehen)); }
      s.t0=Date.now(); s.p=0; s.hold=null; stDraw(); };
    const _sr=storiesReal; storiesReal=function(){ sortiere(); return _sr.apply(this,arguments).replace(/<button onclick="stOpen\((\d+)\)" class="flex/g,(m,i)=>S.st&&S.st[i]&&!S.st[i].ich&&!S.st[i].ungesehen?m.replace('class="','class="r95g '):m); };
    const _sl=stLoad; stLoad=function(){ return Promise.resolve(_sl.apply(this,arguments)).then(x=>{ sortiere(); return x; }); };
    /* App im Hintergrund: Zeit steht, damit nichts ungesehen durchläuft */
    let weg=null; document.addEventListener('visibilitychange',()=>{ const s=S.sv, v=$('stv'); if(document.hidden){ if(s&&s.hold==null){ s.hold=Date.now()-s.t0; weg=s; if(v) v.pause(); } }
      else { if(weg&&weg===s&&s.hold!=null){ s.t0=Date.now()-s.hold; s.hold=null; if(v) v.play().catch(()=>{}); } weg=null; } });
  }
  if(typeof openStory==='function') openStory=function(i){ S.story={i,t:0}; drawStory(); clearInterval(STT); STT=setInterval(()=>{ if(!S.story) return clearInterval(STT); S.story.t+=.1; if(S.story.t>=10) return nextStory(); const b=$('sb'+S.story.i); if(b) b.style.width=S.story.t*10+'%'; },100); };

  /* Beiträge: Zeitbalken und Sekunden nur bei Videos */
  if(typeof drawPlayer==='function'){ const _dp=drawPlayer; drawPlayer=function(){ const r=_dp.apply(this,arguments); try{ const p=S.player, x=p&&PL()[p.i];
      if(p&&!(x&&p.i<limit()&&(x.video||x.vid!==undefined))) ['pbar','ptime'].forEach(k=>{ const e=$(k); if(e) e.parentElement.style.display='none'; }); }catch(e){} return r; }; }

  /* Laufband nur im Feed (auch der rote Hinweis darin). Der Chat nutzt den frei gewordenen Platz. */
  if(typeof shell==='function'){ const _sh=shell; shell=function(){ document.documentElement.classList.toggle('r95nl',route()!=='feed'); return _sh.apply(this,arguments); }; }
  document.documentElement.classList.toggle('r95nl',route()!=='feed');

  if(typeof drawStory==='function'){ const _ds=drawStory; drawStory=function(){ const r=_ds.apply(this,arguments), b=S.story&&$('sb'+S.story.i); if(b) b.style.transition='width .11s linear'; return r; }; }

  /* Rechte Spalte: Impressum, Datenschutz und AGB nur noch dort zeigen, wo sie nicht schon links stehen */
  if(typeof rightRail==='function'){ const _rr=rightRail; rightRail=function(){ const l=LEGAL()+' · '; return _rr.apply(this,arguments).replace(l,()=>`<span class="xl:hidden">${l}</span>`); }; }

  /* Jobbörse am Handy: „Meine Bewerbungen“ ist zugeklappt, damit die Top-Jobs weiter oben stehen. Freischaltung und Einstellung stehen auch zugeklappt da. */
  if(typeof myAppsCard==='function'){ const _ma=myAppsCard, KOPF='<p class="text-xs uppercase tracking-wider text-muted mb-2">Meine Bewerbungen</p>';
    myAppsCard=function(){ const h=_ma.apply(this,arguments), i=h.indexOf(KOPF); if(i<0||innerWidth>=768||!JOBS.some(x=>x.live)) return h;
      const l=(S.mb&&S.mb.liste)||[], n=k=>l.filter(x=>x.status===k).length, gut=[[n('eingestellt'),'eingestellt'],[n('freigeschaltet'),'freigeschaltet']].filter(x=>x[0]).map(x=>x.join(' ')).join(' · ');
      return `<div class="card mt-4 mb95"><button type="button" class="mb95k" aria-expanded="${!!S.mbAuf}" aria-controls="mb95l" onclick="R95_mb(this)"><span class="min-w-0"><b>Meine Bewerbungen</b> <span class="text-muted">${l.length}</span>${gut?`<span class="block text-xs text-gold font-semibold">${gut}</span>`:''}</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div id="mb95l" class="px-4 pb-2" ${S.mbAuf?'':'hidden'}>${h.slice(i+KOPF.length,h.lastIndexOf('</div>'))}</div></div>`; };
    window.R95_mb=b=>{ S.mbAuf=!S.mbAuf; b.setAttribute('aria-expanded',S.mbAuf); const l=$('mb95l'); if(l) l.hidden=!S.mbAuf; }; }

  document.head.insertAdjacentHTML('beforeend','<style id="r95css">.cx-row.me .cx-m{opacity:1;color:rgba(255,255,255,.8)}.cx-r{display:inline-block;letter-spacing:0;margin-left:3px;line-height:0;vertical-align:-1px}.cx-r svg{display:block}.cx-r.on{color:#A8F0CD}.r95l{width:100%!important;transform-origin:left center;will-change:transform}.st-pz svg{box-sizing:content-box;width:34px;height:34px;padding:21px;border-radius:50%;background:rgba(14,26,43,.66);filter:none!important}@media(hover:none){a:hover>span:not(.icon-on)>.icbox:not(.navava),button:not(.icon-on):hover>.icbox{border-color:rgb(var(--icl))}}html.r95nl div:has(> .perk-label){display:none!important}html.r95nl .cmbox{height:calc(100dvh - 143px)}@media(max-width:767px){html[data-r=messages] #app .pb-24{padding-bottom:86px}}@media(min-width:768px){html.r95nl .cmbox{height:100vh}}.r95g>div:first-child{background:none!important}.r95g>div:first-child>div{filter:grayscale(1);opacity:.75}.mb95k{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:50px;padding:10px 16px;text-align:left;font-size:14px}.mb95k svg{flex:none;transition:transform .2s}.mb95k[aria-expanded=true] svg{transform:rotate(180deg)}@media(prefers-reduced-motion:reduce){.mb95k svg{transition:none}}</style>');
})();

/* ===== r96 · 31.12.2026: Superlike auf Beiträge, Moments nach unten schließen, Profil-Reihenfolge, Suche als Bilderwand, 5 Hashtags, Partner-Bühne, Live-Calls in den eigenen Kalender ===== */
(function(){
  if(window.APLUS_R96||typeof PAGES!=='object'||typeof rpc!=='function') return; window.APLUS_R96=1;
  const $=id=>document.getElementById(id), E=s=>esc(String(s??'')).replace(/"/g,'&quot;'), vor=n=>String(n||'').trim().split(/\s+/)[0]||'', demo=()=>!!window.CH_DEMO, nat=()=>!!window.CH_NATIVE_IOS;
  let mT=0; const msg=t=>{ const v=document.getElementById('pcMsg'); if(v) v.remove(); clearTimeout(mT); const d=document.createElement('div'); d.id='pcMsg'; d.className='ms96'; d.setAttribute('role','status'); d.textContent=t; document.body.appendChild(d); mT=setTimeout(()=>d.remove(),4000); }, I=n=>`<svg class="ci"><use href="#i-${n}"/></svg>`, handy=()=>innerWidth<768, SLs=()=>window.APLUS_SL||{};
  const seite=(k,f)=>{ const alt=PAGES[k]; if(typeof alt==='function') PAGES[k]=function(){ const h=alt.apply(this,arguments); try{ return typeof h==='string'?f(h):h; }catch(e){ return h; } }; };
  const divEnde=(h,i)=>{ const re=/<div\b|<\/div>/g; re.lastIndex=i; let n=0,m; while((m=re.exec(h))){ n+=m[0]==='</div>'?-1:1; if(!n) return re.lastIndex; } return -1; };
  const HTZ='0-9A-Za-z_À-ÖØ-öø-ÿ';

  /* ---------- 1) Superlike auf Beiträge ----------
     2 Sekunden halten. Gesendet wird erst nach 4 Sekunden, so lange geht „Rückgängig“. Ein Superlike pro Tag, gemeinsam mit den Moments. */
  const SU={d:{},da:demo()?true:null,q:new Set(),t:0,w:null}; window.APLUS_SU=SU;
  const SVGS=z=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" aria-hidden="true"><path d="m12 3.2 2.6 5.4 5.9.8-4.300 4.100 1.100 5.900L12 16.600l-5.300 2.800 1.100-5.900L3.500 9.400l5.900-.8z" fill="#D9B45A" stroke="#C39A3C" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  const suN=id=>{ const w=SU.w&&SU.w.id===id?1:0; if(id>=1e6){ const x=SU.d[id]; return (x?x.n:0)+(w&&!(x&&x.ich)?1:0); } if(!demo()) return 0; const x=SU.d[id]||(SU.d[id]={n:id%11===5?2:id%7===3?1:0,ich:false}); return x.n+w; };
  const suIch=id=>!!((SU.w&&SU.w.id===id)||(SU.d[id]&&SU.d[id].ich));
  const suTitel=n=>`${n} ${n===1?'Superlike':'Superlikes'}`;
  function suHol(id){ if(demo()||SU.da===false||!S.member||!(id>=1e6)) return; const x=SU.d[id]; if(x&&Date.now()-x.at<90000) return; SU.q.add(id-1e6); if(!SU.t) SU.t=setTimeout(suLaden,120); }
  async function suLaden(){ SU.t=0; const ids=[...SU.q].slice(0,300); ids.forEach(i=>SU.q.delete(i)); if(!ids.length||!S.member) return; const at=Date.now(); ids.forEach(i=>{ const k=i+1e6; SU.d[k]=Object.assign({n:0,ich:false},SU.d[k],{at}); });
    try{ const r=await rpc('post_supers',{p_ids:ids}); if(!Array.isArray(r)) throw new Error('0'); SU.da=true; ids.forEach(i=>{ SU.d[i+1e6]={n:0,ich:false,at}; }); r.forEach(x=>{ SU.d[+x.id+1e6]={n:+x.n||0,ich:!!x.ich,at}; }); ids.forEach(i=>suMal(i+1e6)); }
    catch(e){ if(/ 404$/.test(String(e&&e.message))) SU.da=false; else ids.forEach(i=>{ const x=SU.d[i+1e6]; if(x) x.at=Date.now()-75000; }); }
    if(SU.q.size&&!SU.t) SU.t=setTimeout(suLaden,120); }
  function suMal(id,still){ const n=suN(id); document.querySelectorAll(`.sl96[data-p="${id}"]`).forEach(b=>{ if(still) b.style.transition='none'; b.classList.toggle('an',n>0); b.setAttribute('aria-hidden',n<1); b.title=n?suTitel(n):''; const z=b.querySelector('b'); if(z&&(n>0||still)) z.textContent=n; if(still){ void b.offsetWidth; b.style.transition=''; } }); }
  { const _ab=actionBar; actionBar=function(p,ctx){ let h=_ab.apply(this,arguments); try{ if(!p||p.id==null) return h; suHol(p.id); const n=suN(p.id);
      h=h.replace(/<\/button>/,()=>`</button><span class="sl96${n?' an':''}" data-p="${p.id}" role="img" aria-label="Superlikes" aria-hidden="${n<1}" title="${n?suTitel(n):''}"><span class="icbox">${SVGS(21)}</span><b class="text-sm">${n}</b></span>`);
      if(p.vor&&p.raw){ const m=zerlegt(p.raw); if(m) h=`<p class="htz htz-v">${htHtml(m[2])}</p>`+h; } }catch(e){} return h; }; }
  if(typeof drawPlayer==='function'){ const _dp=drawPlayer; drawPlayer=function(){ const r=_dp.apply(this,arguments); try{ document.querySelectorAll('.pl-side').forEach(s=>{ const st=s.querySelector('.sl96')||(s.parentElement&&s.parentElement.querySelector('.sl96')), l=s.querySelector('[onclick*="toggleLike"]'); if(st&&l&&l.nextElementSibling!==st) l.after(st); }); lgStart(); }catch(e){} return r; }; }

  // Zeichnung: jede Position kommt aus der Zeit, so läuft es auf jedem Gerät gleich schnell
  const TAU=Math.PI*2,HALT=2000,ENDE=1500,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,aus=t=>1-Math.pow(1-t,3),back=t=>1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2);
  let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const STAUB=[...Array(30)].map(()=>({w:rnd()*TAU,r:34+rnd()*46,o:rnd(),d:.75+rnd()*.5,s:.8+rnd()*1.5,b:(rnd()-.5)*110})), FUNK=[...Array(38)].map(()=>({w:rnd()*TAU,v:70+rnd()*150,s:.8+rnd()*1.9,d:.55+rnd()*.45,st:rnd()>.72}));
  let g=null, A=null;   // A: laufende Animation {c,B,CH,Y0,HB,KY,ZX,ZY,fx,fy,bild,ziel}
  function gold(r){ const a=g.createLinearGradient(-r,-r,r,r); a.addColorStop(0,'#FFF6D8'); a.addColorStop(.42,'#E9C66C'); a.addColorStop(1,'#B07F1E'); return a; }
  function stern(x,y,r,dreh,f,al=1){ g.save(); g.translate(x,y); g.rotate(dreh); g.globalAlpha*=al; g.beginPath(); for(let i=0;i<10;i++){ const w=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r; g[i?'lineTo':'moveTo'](Math.cos(w)*q,Math.sin(w)*q); } g.closePath(); g.lineJoin='round'; g.lineWidth=r*.22; g.strokeStyle=g.fillStyle=f||gold(r); g.stroke(); g.fill(); g.restore(); }
  function schein(x,y,r,al,f='255,226,150'){ const a=g.createRadialGradient(x,y,0,x,y,r); a.addColorStop(0,`rgba(${f},${al})`); a.addColorStop(1,`rgba(${f},0)`); g.fillStyle=a; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
  function blitz(x,y,r,al){ g.save(); g.globalAlpha=al; g.fillStyle='#FFFBEA'; for(const [a,b] of [[r,1],[1,r]]){ g.beginPath(); g.moveTo(x-a,y); g.quadraticCurveTo(x,y,x,y-b); g.quadraticCurveTo(x,y,x+a,y); g.quadraticCurveTo(x,y,x,y+b); g.quadraticCurveTo(x,y,x-a,y); g.fill(); } g.restore(); }
  const rund=(x,y,w,h,r)=>{ g.beginPath(); if(g.roundRect) g.roundRect(x,y,w,h,r); else { r=Math.min(r,w/2,h/2); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); } };
  function kapsel(cx,cy,w,h,t,al){ g.save(); g.globalAlpha=al; g.shadowColor='rgba(5,10,20,.45)'; g.shadowBlur=18; g.shadowOffsetY=8; const f=g.createLinearGradient(0,cy-h/2,0,cy+h/2); f.addColorStop(0,'rgba(30,49,80,.95)'); f.addColorStop(1,'rgba(10,19,34,.95)'); g.fillStyle=f; rund(cx-w/2,cy-h/2,w,h,h/2); g.fill(); g.shadowColor='transparent';
    let k='rgba(241,213,138,.8)'; if(g.createConicGradient){ k=g.createConicGradient(t/420,cx,cy); k.addColorStop(0,'rgba(241,213,138,.18)'); k.addColorStop(.12,'rgba(255,246,216,1)'); k.addColorStop(.3,'rgba(217,180,90,.35)'); k.addColorStop(.62,'rgba(241,213,138,.8)'); k.addColorStop(1,'rgba(241,213,138,.18)'); } g.strokeStyle=k; g.lineWidth=1.2; g.stroke(); g.restore(); }
  const gross=x=>{ if(A.bild) A.bild.style.transform=x>1.0005?`scale(${x})`:''; };
  function halten(t){ const {B,CH,HB,KY,fx,fy}=A, p=cl(t/HALT),cx=B/2,cy=KY,auf=back(cl(t/340)),al=cl(t/160),zit=p>.82?Math.sin(t/16)*(p-.82)*5:0; g.clearRect(0,0,B,CH);
    g.save(); g.beginPath(); g.rect(0,0,B,HB); g.clip(); const v=g.createRadialGradient(fx,fy,60,fx,fy,430); v.addColorStop(0,'rgba(8,14,26,0)'); v.addColorStop(1,`rgba(8,14,26,${.5*aus(p)})`); g.fillStyle=v; g.fillRect(0,0,B,HB);
    schein(fx,fy,70+34*p,.2+.3*p); for(let i=0;i<2;i++){ const q=((t/820)+i/2)%1; g.strokeStyle=`rgba(255,236,180,${.75*q*al})`; g.lineWidth=1.3; g.beginPath(); g.arc(fx,fy,mix(78,28,aus(q)),0,TAU); g.stroke(); }
    const L=cx-50+zit,hx=L+100*p,hy=cy-10;
    for(const s of STAUB){ const q=((t/900/s.d)+s.o)%1,e=q*q*(3-2*q),x0=fx+Math.cos(s.w)*s.r,y0=fy+Math.sin(s.w)*s.r,x=mix(x0,hx,e)+Math.sin(q*Math.PI)*s.b*.5,y=mix(y0,hy,e),o=Math.sin(q*Math.PI)*al*(.35+.65*p); schein(x,y,s.s*3.4,o*.8); g.fillStyle=`rgba(255,247,220,${o})`; g.beginPath(); g.arc(x,y,s.s*.95,0,TAU); g.fill(); }
    g.translate(cx,cy); g.scale(auf,auf); g.translate(-cx,-cy); kapsel(cx+zit,cy,132,46,t,al);
    g.globalAlpha=al; g.fillStyle='rgba(255,255,255,.16)'; rund(L,hy-1.5,100,3,2); g.fill(); if(p>0){ const f=g.createLinearGradient(L,0,hx,0); f.addColorStop(0,'#8A6419'); f.addColorStop(.6,'#E2BC5C'); f.addColorStop(1,'#FFF8E0'); g.fillStyle=f; rund(L,hy-1.5,Math.max(3,100*p),3,2); g.fill();
      for(let i=1;i<6;i++){ const q=(t/300+i*.37)%1; g.fillStyle=`rgba(255,240,190,${(1-q)*.8})`; g.beginPath(); g.arc(hx-q*18,hy+Math.sin(i*9+q*5)*4*q,1.1*(1-q)+.3,0,TAU); g.fill(); } schein(hx,hy,11+3*Math.sin(t/70),.85); blitz(hx,hy,8+3*Math.sin(t/90),1); }
    g.font='600 13.5px Lora,serif'; g.textBaseline='middle'; const bt=g.measureText('Superlike').width,sx=cx+zit-(bt+19)/2; stern(sx+6,cy+8,5.4+.9*Math.sin(t/140)*p,p*TAU/5*2,0);
    const lx=sx+19,q=g.createLinearGradient(lx-20,0,lx+bt+20,0),m=((t/1000)%1); q.addColorStop(0,'#F4E3B4'); q.addColorStop(cl(m-.16,.001,.99),'#F4E3B4'); q.addColorStop(cl(m,.002,.995),'#FFFFFF'); q.addColorStop(cl(m+.16,.003,.999),'#F4E3B4'); q.addColorStop(1,'#F4E3B4'); g.fillStyle=q; g.fillText('Superlike',lx,cy+8.5); g.restore(); gross(1+.035*aus(p)); }
  function senden(t){ const {B,CH,HB,KY,ZX:zx,ZY:zy}=A, cx=B/2,cy=KY; g.clearRect(0,0,B,CH); const ab=cl((1150-t)/500); g.save(); g.beginPath(); g.rect(0,0,B,HB); g.clip(); const v=g.createRadialGradient(cx,cy,30,cx,cy,460); v.addColorStop(0,'rgba(8,14,26,0)'); v.addColorStop(1,`rgba(8,14,26,${.5*ab})`); g.fillStyle=v; g.fillRect(0,0,B,HB); g.restore();
    const z=aus(cl(t/230)),e=cl((t-150)/760),fl=cl((t-560)/520),fe=fl*fl*(3-2*fl);
    if(t<520) kapsel(cx,cy,mix(132,46,z),46,t*3,1-cl((t-300)/220));
    if(e>0&&e<1){ for(let i=0;i<14;i++){ const w=i/14*TAU+.1,a=mix(20,60,aus(e)),n=mix(26,92+(i%2)*26,aus(e)); g.strokeStyle=`rgba(255,238,184,${(1-e)*.85})`; g.lineWidth=i%2?1:1.8; g.lineCap='round'; g.beginPath(); g.moveTo(cx+Math.cos(w)*a,cy+Math.sin(w)*a); g.lineTo(cx+Math.cos(w)*n,cy+Math.sin(w)*n); g.stroke(); }
      for(let i=0;i<2;i++){ const q=cl(e*1.25-i*.2); if(q>0){ g.strokeStyle=`rgba(241,213,138,${(1-q)*.9})`; g.lineWidth=2.4*(1-q)+.3; g.beginPath(); g.arc(cx,cy,mix(20,104,aus(q)),0,TAU); g.stroke(); } }
      for(const f of FUNK){ const q=cl(e/f.d); if(q<1){ const d=f.v*aus(q),x=cx+Math.cos(f.w)*d,y=cy+Math.sin(f.w)*d*.8+90*q*q,o=1-q*q; if(f.st) stern(x,y,f.s*2.1*(1-q*.6),q*6+f.w,'#F1D58A',o); else { schein(x,y,f.s*4,o*.5); g.fillStyle=`rgba(255,246,214,${o})`; g.beginPath(); g.arc(x,y,f.s*(1-q*.5),0,TAU); g.fill(); } } } }
    const pf=q=>{ const k=q*q*(3-2*q); return [mix(mix(cx,cx+70,k),mix(cx+70,zx,k),k),mix(mix(cy,cy+190,k),mix(cy+190,zy,k),k)]; };
    if(fl<1){ const [x,y]=pf(fl); if(fl>0) for(let i=1;i<16;i++){ const q=fl-i*.022; if(q>0){ const [a,b]=pf(q); schein(a,b,9*(1-i/16)+1,.42*(1-i/16)); } } const gr=t<300?mix(6,17,back(cl(t/300))):mix(17,7.5,fe); schein(x,y,mix(40,22,fe),.7*cl(t/120)); stern(x,y,gr,mix(0,TAU*1.2,aus(cl(t/900)))+fe*TAU,0); if(t<420) blitz(x,y,44*Math.sin(cl(t/420)*Math.PI),.9); }
    else { const q=cl((t-1080)/420),s=7.5*(1+.55*Math.sin(q*Math.PI)*(1-q)); g.strokeStyle=`rgba(217,180,90,${1-q})`; g.lineWidth=2*(1-q)+.2; g.beginPath(); g.arc(zx,zy,mix(9,27,aus(q)),0,TAU); g.stroke(); for(let i=0;i<8;i++){ const w=i/8*TAU,d=mix(10,25,aus(q)); g.fillStyle=`rgba(201,155,59,${1-q})`; g.beginPath(); g.arc(zx+Math.cos(w)*d,zy+Math.sin(w)*d,1.5*(1-q)+.2,0,TAU); g.fill(); } if(q<.6) stern(zx,zy,s,0,0,1-q/.6); }
    gross(1+.035*(1-aus(cl((t-500)/500)))); }
  function hinweis(t){ const {B,CH,KY,txt}=A, al=cl(t/160)*cl((1900-t)/220),cx=B/2,y=KY-10+10*aus(cl(t/260)); g.clearRect(0,0,B,CH); g.save(); g.font='600 13.5px Archivo,sans-serif'; const w=g.measureText(txt).width+36; kapsel(cx,y,w,38,900,al); g.globalAlpha=al; g.textBaseline='middle'; g.textAlign='center'; g.fillStyle='#F4F1E6'; g.fillText(txt,cx,y+1); g.restore(); }

  /* Welcher Beitrag liegt unter dem Finger? Feld = Bildfläche im Feed oder die ganze Ansicht im Player */
  const NICHT='button,a,input,textarea,select,[data-ht],label,.gal-a,.pl-side,#plMenu,#psheet,.pl-ab';
  function feld(el){ if(!el||!el.closest||el.closest(NICHT)) return null;
    const pl=el.closest('#modal'); if(pl){ const p=S.player, post=p&&PL()[p.i], box=document.querySelector('#modal > div > div'); if(!post||post.mk||post.kv||!box||!box.contains(el)||p.i>=limit()) return null;
      const unten=el.closest('.bg-gradient-to-t'); if(unten) return null; return {id:post.id,post,feld:box,rahmen:box,pl:true}; }
    const a=el.closest('#app article.card'); if(!a) return null; const b=a.querySelector('[onclick*="toggleLike("]'), m=b&&/toggleLike\((\d+),/.exec(b.getAttribute('onclick')||''); if(!m) return null;
    const f=[...a.children].find(x=>x.contains(el)&&(x.classList.contains('pmo')||x.classList.contains('border-y'))); if(!f) return null; const id=+m[1], post=[S.onePost,...(S.feedList||[]),...(S.rp||[]),...(typeof POSTS!=='undefined'?POSTS:[])].find(x=>x&&x.id===id); if(!post) return null;
    return {id,post,feld:f,rahmen:f.classList.contains('pmo')?a:f,art:a,pl:false}; }
  const sternVon=z=>[...(z.pl?document.querySelectorAll('#modal .sl96'):z.art.querySelectorAll('.sl96'))].find(x=>+x.dataset.p===z.id);
  function buehne(z,e){ weg(); const r=z.rahmen.getBoundingClientRect(), f=z.feld.getBoundingClientRect(), st=sternVon(z); if(!r.width) return false; let zx=r.width/2, zy=f.bottom-r.top;
    if(st){ const an=st.classList.contains('an'); st.style.transition='none'; st.classList.add('an'); const q=st.querySelector('.icbox').getBoundingClientRect(); zx=q.left+q.width/2-r.left; zy=q.top+q.height/2-r.top; if(!an) st.classList.remove('an'); void st.offsetWidth; st.style.transition=''; }
    const HB=f.bottom-r.top, CH=Math.max(HB,zy+34), q=Math.min(2.5,devicePixelRatio||1), kopf=document.querySelector('#app header'), kr=kopf&&!z.pl&&kopf.getBoundingClientRect(), ob=kr&&kr.height?kr.bottom:0, c=document.createElement('canvas'); c.id='sl96c'; c.width=Math.round(r.width*q); c.height=Math.round(CH*q); c.setAttribute('aria-hidden','true');
    c.style.cssText=`position:${z.pl?'fixed':'absolute'};left:${r.left+(z.pl?0:scrollX)}px;top:${r.top+(z.pl?0:scrollY)}px;width:${r.width}px;height:${CH}px;pointer-events:none;z-index:${z.pl?58:25}`; document.body.appendChild(c); g=c.getContext('2d'); if(!g){ c.remove(); return false; } g.setTransform(q,0,0,q,0,0);
    A={c,B:r.width,CH,HB,KY:Math.max(40,z.pl?118:Math.min(ob-r.top+40,HB-30)),ZX:zx,ZY:zy,fx:e.clientX-r.left,fy:e.clientY-r.top,z,bild:z.pl?z.feld.querySelector(':scope>img:not(.pl-bd),:scope>video'):z.feld.classList.contains('pmo')?null:z.feld.querySelector(':scope>img,:scope>video,:scope>.gal,:scope>div')};
    if(A.bild){ A.bild.style.transformOrigin='50% 60%'; } return true; }
  function weg(){ if(!A) return; cancelAnimationFrame(raf); gross(1); if(A.bild) A.bild.style.transformOrigin=''; A.c.remove(); A=null; modus=''; }
  let raf=0, modus='', t0=0, war=0, x0=0, y0=0, iss=0, tap=null, pausiert=0, klick=0; const ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pl=an=>{ const p=S.player; if(!p) return; if(an&&!p.paused){ p.paused=true; pausiert=1; } else if(!an&&pausiert){ p.paused=false; pausiert=0; } };
  function lauf(){ if(!A) return; const t=performance.now()-t0;
    if(modus==='h'){ if(!A.z.feld.isConnected){ pl(false); return weg(); } if(t<HALT){ halten(t); raf=requestAnimationFrame(lauf); return; }
      pl(false); suGib(A.z); modus='s'; t0=performance.now()-(ruhig()?ENDE:0); try{ if(navigator.vibrate) navigator.vibrate(30); }catch(e){} raf=requestAnimationFrame(lauf); return; }
    if(modus==='s'){ if(t<ENDE){ if(t>820&&!A.da){ A.da=1; suMal(A.z.id); } senden(t); raf=requestAnimationFrame(lauf); return; } const z=A.z; weg(); suMal(z.id); zurueck(z); return; }
    if(modus==='n'){ if(t<1900){ hinweis(t); raf=requestAnimationFrame(lauf); return; } weg(); } }
  const start=(m,z,e,txt)=>{ if(!buehne(z,e)) return; A.txt=txt||''; modus=m; t0=performance.now(); lauf(); };
  const stopp=()=>{ clearTimeout(war); if(modus==='h'){ pl(false); weg(); } };
  function darf(z){ if(!S.member&&!demo()) return ''; const p=z.post; if(p.mine) return 'Das ist dein eigener Beitrag'; if(!demo()&&!p.real) return 'Superlikes gehen an Mitglieder'; if(SU.da!==true){ suHol(z.id); return ''; }
    if(suIch(z.id)||SU.w||SLs().frei===false) return 'Morgen hast du wieder einen'; return null; }

  /* Vergeben: lokal sofort sichtbar, an die Datenbank nach 4 Sekunden oder sobald die App in den Hintergrund geht */
  function suGib(z){ SU.w={id:z.id,frei:SLs().frei}; }
  function zurueck(z){ const w=SU.w; if(!w||w.id!==z.id) return; w.t=setTimeout(suSenden,4000); const st=sternVon(z); if(!st) return; const zeile=st.parentElement, q=st.getBoundingClientRect(), r=zeile.getBoundingClientRect(), side=z.pl&&handy(), b=document.createElement('button'); b.type='button'; b.id='sl96r'; b.textContent='Rückgängig'; b.className=z.pl?'dk':'';
    b.style.cssText=`position:${z.pl?'fixed':'absolute'};z-index:${z.pl?59:26};`+(side?`right:${innerWidth-q.left+12}px;top:${q.top}px`:`right:${document.documentElement.clientWidth-r.right-(z.pl?0:scrollX)}px;top:${q.top+q.height/2-22+(z.pl?0:scrollY)}px`); b.onclick=e=>{ e.stopPropagation(); suZurueck(); }; document.body.appendChild(b); }
  const knopfWeg=()=>{ const b=$('sl96r'); if(b) b.remove(); };
  function suZurueck(txt){ const w=SU.w; if(!w) return; clearTimeout(w.t); knopfWeg(); SU.w=null; if(!txt&&w.frei!=null) SLs().frei=w.frei; suMal(w.id); if(txt) msg(txt); }
  async function suSenden(){ const w=SU.w; if(!w||w.los) return; w.los=1; clearTimeout(w.t); knopfWeg(); const fest=()=>{ const x=SU.d[w.id]||{n:0}; SU.d[w.id]={n:x.n+(x.ich?0:1),ich:true,at:Date.now()}; SU.w=null; SLs().frei=false; suMal(w.id); };
    if(demo()) return fest(); let j=null; try{ j=await rpc('post_superlike',{p_post:w.id-1e6}); }catch(e){}
    if(SU.w!==w) return; if(j&&j.ok) return fest();
    if(j&&j.grund==='limit') SLs().frei=false; else SLs().frei=w.frei;
    suZurueckFehler(w,j&&j.grund==='limit'?'Dein Superlike für heute ist schon vergeben. Morgen hast du wieder einen.':j&&j.grund==='weg'?'Dieser Beitrag ist nicht mehr da.':'Der Superlike ist nicht angekommen. Versuch es gleich nochmal.'); }
  function suZurueckFehler(w,t){ SU.w=null; const x=SU.d[w.id]; if(x) x.at=0; suMal(w.id); suHol(w.id); msg(t); }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden&&SU.w&&SU.w.t) suSenden(); }); window.addEventListener('pagehide',()=>{ if(SU.w&&SU.w.t) suSenden(); });
  window.addEventListener('hashchange',()=>{ knopfWeg(); if(A) { stopp(); weg(); } });
  { const _r=render; render=function(){ const r=_r.apply(this,arguments); try{ if($('sl96r')&&SU.w&&route()!=='feed'&&!S.player) knopfWeg(); }catch(e){} return r; }; }
  if(typeof closeModal==='function'){ const _cm=closeModal; closeModal=function(){ if(A&&A.z.pl){ stopp(); weg(); } const b=$('sl96r'); if(b&&b.className==='dk') b.remove(); return _cm.apply(this,arguments); }; }

  /* Doppelt tippen = Like. Einfach tippen hält nur noch Videos an. */
  function herz(z,e){ const r=z.feld.getBoundingClientRect(), h=document.createElement('div'), y=Math.min(Math.max(r.top+r.height/2,120),innerHeight-140); h.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${y}px;translate:-50% -50%;pointer-events:none;z-index:58;filter:drop-shadow(0 4px 16px rgba(0,0,0,.4))`;
    h.innerHTML='<svg viewBox="0 0 24 24" width="92" height="92" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20s-7.500-4.600-9.200-9.100C1.500 7.500 3.500 4.500 6.700 4.500c2.200 0 4 1.200 5.300 3.100 1.300-1.900 3.100-3.100 5.300-3.100 3.200 0 5.200 3 3.900 6.400C19.500 15.400 12 20 12 20z"/></svg>'; document.body.append(h);
    const a=h.animate&&h.animate([{opacity:0,scale:.4},{opacity:1,scale:1.15,offset:.3},{opacity:1,scale:1,offset:.7},{opacity:0,scale:1}],850); if(a) a.onfinish=()=>h.remove(); setTimeout(()=>h.remove(),900); }
  const istVideo=p=>!!(p&&(p.video||p.vid!==undefined));
  if(typeof togglePause==='function'){ const _tp=togglePause; togglePause=function(){ const p=S.player, x=p&&PL()[p.i]; if(x&&!x.mk&&!x.kv&&!istVideo(x)&&!p.paused) return; return _tp.apply(this,arguments); }; }
  document.addEventListener('pointerdown',e=>{ if(!e.isPrimary||e.button>0) return stopp(); clearTimeout(war); iss=0; if(modus==='s') return; if(modus==='n') weg(); const ht=e.target.closest&&e.target.closest('[data-ht]'), z=feld(ht?ht.parentElement:e.target); if(!z) return; x0=e.clientX; y0=e.clientY; const p={target:e.target,clientX:e.clientX,clientY:e.clientY};
    war=setTimeout(()=>{ if(!z.feld.isConnected||document.querySelector('#psheet')) return; const d=darf(z); if(d==='') return; iss=1; if(d) start('n',z,p,d); else { pl(true); start('h',z,p); } },250); },{capture:true,passive:true});
  document.addEventListener('pointermove',e=>{ if((war||modus==='h')&&Math.hypot(e.clientX-x0,e.clientY-y0)>12){ stopp(); war=0; } },{capture:true,passive:true});
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>{ stopp(); war=0; if(iss) klick=Date.now(); },{capture:true,passive:true})); window.addEventListener('blur',stopp);
  window.addEventListener('click',e=>{ if(iss&&Date.now()-klick<600&&e.target.closest&&e.target.closest('[data-ht]')){ iss=0; e.preventDefault(); e.stopImmediatePropagation(); } },true);   // auf einem Hashtag gehalten: nicht öffnen
  document.addEventListener('click',e=>{ if(iss&&Date.now()-klick<600){ iss=0; if(feld(e.target)){ e.preventDefault(); e.stopPropagation(); } return; }
    if(!e.isTrusted&&!window.R96_TEST) return; const z=feld(e.target); if(!z){ tap=null; return; } const jetzt=Date.now(), dop=tap&&tap.id===z.id&&jetzt-tap.at<320&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<60;
    if(z.pl){ e.stopPropagation(); e.preventDefault(); }
    if(dop){ clearTimeout(tap.t); tap=null; if(!S.user&&!window.CH_DEMO){ if(!z.pl) return; return go('login'); } if(!S.liked[z.id]) toggleLike(z.id,z.pl?'player':'feed'); herz(z,e); return; }
    tap={id:z.id,at:jetzt,x:e.clientX,y:e.clientY,t:z.pl&&istVideo(z.post)?setTimeout(()=>{ if(S.player&&PL()[S.player.i]===z.post) togglePause(); },325):0}; },true);
  document.addEventListener('contextmenu',e=>{ if((matchMedia('(pointer:coarse)').matches||modus==='h')&&(feld(e.target)||(e.target.closest&&e.target.closest('.wa96')))) e.preventDefault(); },true);
  document.addEventListener('dragstart',e=>{ if(e.target.closest&&(feld(e.target)||e.target.closest('.wa96'))) e.preventDefault(); },true);

  /* Superlikes in den Mitteilungen führen zum Beitrag (r86 zeigt die Animation) */

  /* ---------- 2) Moments: nach unten wischen schließt ---------- */
  let mo=null;
  const mBox=()=>S.sv||S.story?document.querySelector('#modal .dark-zone > div.relative'):null;
  const mHalt=an=>{ if(S.sv){ const s=S.sv, v=$('stv'); if(an){ if(s.hold==null) s.hold=Date.now()-s.t0; if(v) v.pause(); } else { if(s.hold!=null){ s.t0=Date.now()-s.hold; s.hold=null; } if(v) v.play().catch(()=>{}); } } else if(S.story){ if(an) S.story.halt=S.story.t; else S.story.halt=null; } };
  setInterval(()=>{ if(S.story&&S.story.halt!=null) S.story.t=S.story.halt; },90);
  document.addEventListener('touchstart',e=>{ mo=null; if(e.touches.length!==1) return; const b=mBox(); if(!b||!b.contains(e.target)||e.target.closest('input,textarea,.r86-q,.r86-l.auf')||document.activeElement&&document.activeElement.id==='stIn') return; const t=e.touches[0]; mo={b,x:t.clientX,y:t.clientY,at:Date.now(),d:0,r:null}; },{capture:true,passive:true});
  document.addEventListener('touchmove',e=>{ if(!mo) return; if(e.touches.length!==1){ return mZurueck(); } const t=e.touches[0], dx=t.clientX-mo.x, dy=t.clientY-mo.y;
    if(!mo.r){ if(Math.hypot(dx,dy)<10) return; mo.r=dy>0&&dy>Math.abs(dx)*1.2?'u':'x'; if(mo.r==='x'){ mo=null; return; } const n=mo.b.querySelector('.st-nav'); if(n) try{ n.dispatchEvent(new PointerEvent('pointercancel')); }catch(x){} mHalt(true); mo.b.style.transition='none'; mo.b.style.willChange='transform'; mo.b.parentElement.style.transition='none'; }
    if(e.cancelable) e.preventDefault(); mo.d=Math.max(0,dy-10); const p=cl(mo.d/innerHeight); mo.b.style.transform=`translate(${dx*.35}px,${mo.d}px) scale(${1-p*.42})`; mo.b.style.borderRadius=Math.min(28,mo.d*.3)+'px'; mo.b.parentElement.style.background=`rgba(0,0,0,${Math.max(.25,1-p*2.2)})`; },{capture:true,passive:false});
  function mZurueck(){ const m=mo; mo=null; if(!m||m.r!=='u') return; const b=m.b, z=b.parentElement; b.style.transition='transform .24s cubic-bezier(.2,.8,.2,1),border-radius .24s'; b.style.transform=''; b.style.borderRadius=''; if(z){ z.style.transition='background .24s'; z.style.background='#000'; } mHalt(false); }
  document.addEventListener('touchend',e=>{ const m=mo; if(!m||m.r!=='u') { mo=null; return; } const v=m.d/Math.max(1,Date.now()-m.at); if(e.cancelable) e.preventDefault(); if(!(m.d>110||(v>.5&&m.d>40))) return mZurueck();
    mo=null; const b=m.b, z=b.parentElement, sv=S.sv, so=S.story; b.style.transition='transform .2s ease-in,opacity .2s'; b.style.transform='translateY(105%) scale(.6)'; b.style.opacity='.4'; if(z){ z.style.transition='background .2s'; z.style.background='rgba(0,0,0,0)'; }
    setTimeout(()=>{ if(sv&&S.sv===sv) stClose(); else if(so&&S.story===so) closeStory(); },190); },{capture:true,passive:false});
  document.addEventListener('touchcancel',()=>mZurueck(),true);

  /* ---------- 3) Signale für die Suche: länger als 5 Sekunden angesehen, Video bis zum Ende. Nur für die eigene Bilderwand. ---------- */
  const LG={an:!demo(),lang:new Set(),ende:new Set(),da:new Set(),t:{},pl:0};
  const lgPost=id=>[...(S.player?[PL()[S.player.i]]:[]),...(S.feedList||[]),...(S.rp||[])].find(x=>x&&x.id===id);
  function lgSetz(art,id){ const k=art+id; if(!LG.an||!S.member||!(id>=1e6)||LG.da.has(k)) return; const p=lgPost(id); if(p&&p.mine) return; LG.da.add(k); LG[art].add(id-1e6); }
  async function lgSenden(){ if(!LG.an||!S.member) return; for(const art of ['lang','ende']){ const ids=[...LG[art]].slice(0,50); if(!ids.length) continue; ids.forEach(i=>LG[art].delete(i));
      try{ await rpc('thema_signal',{p_posts:ids,p_art:art}); }catch(e){ if(/ 404$/.test(String(e&&e.message))) LG.an=false; else ids.forEach(i=>LG[art].add(i)); } } }
  function lgStart(){ clearTimeout(LG.pl); const p=S.player, x=p&&PL()[p.i]; if(!x||!x.real||x.mk||x.kv) return; LG.pl=setTimeout(()=>{ const q=S.player; if(q&&!document.hidden&&PL()[q.i]===x) lgSetz('lang',x.id); },5000); }
  setInterval(lgSenden,15000); document.addEventListener('visibilitychange',()=>{ if(document.hidden) lgSenden(); });
  const lgIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{ const id=+e.target.dataset.flid; clearTimeout(LG.t[id]); if(e.isIntersecting&&e.intersectionRatio>=.6) LG.t[id]=setTimeout(()=>{ if(e.target.isConnected&&!document.hidden&&!S.player) lgSetz('lang',id); },5000); }),{threshold:[0,.6]}):null;
  setInterval(()=>{ if(!lgIO||!LG.an||!S.member||route()!=='feed') return; document.querySelectorAll('#app article.card[data-flid]').forEach(a=>{ if(a.lg96) return; a.lg96=1; lgIO.observe(a); }); },1500);
  document.addEventListener('timeupdate',e=>{ const v=e.target; if(!LG.an||!v||!(v.duration>1)||v.duration-v.currentTime>.45) return; const a=v.closest&&v.closest('#app article.card'); if(a) return lgSetz('ende',+a.dataset.flid); if(v.closest('#modal')&&S.player){ const x=PL()[S.player.i]; if(x&&x.video) lgSetz('ende',x.id); } },true);

  /* ---------- 4) Profil: Abzeichen und Medaillen vor Streak und Punkten, Zahnrad oben in der Leiste ---------- */
  seite('profile',h=>{ const M='<div class="mt-7"><p class="text-xs uppercase tracking-wider text-muted mb-3">Abzeichen und Medaillen</p>', a=h.indexOf(M), e=a<0?-1:divEnde(h,a); if(e<0) return h;
    const block=h.slice(a,e), rest=h.slice(0,a)+h.slice(e), z=['<div id="gcKarte"','<div class="card p-4 mt-5" id="skcard">'].map(x=>rest.indexOf(x)).filter(x=>x>=0).sort((x,y)=>x-y)[0]; return z===undefined?h:rest.slice(0,z)+block+rest.slice(z); });
  if(typeof mpStats==='function'){ const _mp=mpStats; mpStats=function(){ return '<!--st96-->'+(_mp.apply(this,arguments)||''); }; }
  seite('mitglied',h=>{ let z=h.indexOf('<!--st96-->'); if(z<0) z=h.indexOf('<div class="card p-4 mt-4"><div class="grid grid-cols-3 text-center">'); const a=h.indexOf('<div class="bm-row mt-4">'); if(z<0||a<z) return h.replace('<!--st96-->',''); const e=divEnde(h,a); if(e<0) return h; return (h.slice(0,z)+h.slice(a,e)+h.slice(z,a)+h.slice(e)).replace('<!--st96-->',''); });
  if(typeof shell==='function'){ const _sh=shell; shell=function(){ const h=_sh.apply(this,arguments); if(typeof h!=='string'||!S.user||route()!=='profile') return h; return h.replace('<div class="flex gap-2"><button onclick="toggleTheme()"',()=>`<div class="flex gap-2"><a href="#einstellungen" id="hdrset" aria-label="Einstellungen">${ic('gear')}</a><button onclick="toggleTheme()"`); }; }

  /* ---------- 5) Forum ---------- */
  seite('forum',h=>h.replace(' · Moderatoren ab Rang 4 Dealmaker',''));

  /* ---------- 6) Genau 5 Hashtags je Beitrag ----------
     Sie hängen als eigene Zeile am Text (so findet sie auch die Suche) und stehen im Feed klein unter dem Text. */
  const HBLOCK=new RegExp('^([\\s\\S]*?)(\\s*)((?:#['+HTZ+']{1,40}(?:\\s+|$))+)$');
  function zerlegt(raw){ const m=HBLOCK.exec(String(raw||'').trimEnd()); if(!m) return null; const n=(m[3].match(/#/g)||[]).length; if(m[1]&&!m[2]) return null; return !m[1]||m[2].includes('\n')||n>=3?[raw,m[1].trimEnd(),m[3].trim()]:null; }
  { const _ht=window.htHtml; if(typeof _ht==='function') window.htHtml=function(raw){ const m=zerlegt(raw); return m?_ht(m[1])+`<span class="htz"${m[1]?'':' style="margin-top:0"'}>${_ht(m[2])}</span>`:_ht(raw); }; }
  // Beiträge, die schon vor dieser Zeile geladen waren, bekommen die neue Darstellung auch
  try{ [S.rp,S.myPosts,S.plist,S.feedList,S.mp&&S.mp.posts,S.onePost&&[S.onePost]].forEach(l=>(l||[]).forEach(p=>{ if(p&&p._ht) p._ht='-'; })); if(window.APLUS_htFix){ APLUS_htFix(); if(S.rp&&route()==='feed') setTimeout(()=>render(),0); } }catch(e){}
  let imPl=0;
  { const _t=tplHtml; tplHtml=function(id,text,fmt){ const m=(fmt==='sq'||imPl)&&zerlegt(text); return _t.call(this,id,m&&m[1]?m[1]:text,fmt); }; }
  { const _dp=drawPlayer; drawPlayer=function(){ imPl=1; try{ return _dp.apply(this,arguments); } finally { imPl=0; } }; }

  const TH={Finanzen:'Geld Sparen Steuern Provision Cashflow',Auto:'Cars Traumauto Fahrspaß',Investment:'ETF Aktien Immobilien Vermögen',Krypto:'Bitcoin Crypto Blockchain',Lifestyle:'Alltag Reisen Freiheit Genuss',Vertrieb:'Sales Closing Setting Kunden Akquise',Erfolg:'Mindset Motivation Ziele Wachstum',Sport:'Fitness Training Gesundheit',Humor:'Spaß Vertriebshumor',Homeoffice:'Remote Büro Arbeitsplatz'};
  const WO={};   // Wortanfang → [Hashtag, Thema]. Ein * am Ende heißt: auch längere Wörter.
  [['Finanzen','provision*:Provision geld:Geld steuer*:Steuern gespart:Sparen sparen:Sparen sparplan:Sparplan rente:Altersvorsorge altersvorsorge:Altersvorsorge versicherung*:Versicherung kredit:Kredit gehalt*:Gehalt einkommen:Einkommen cashflow:Cashflow finanz*:Finanzen schulden*:Schulden budget:Budget'],
   ['Auto','auto:Auto autos:Auto wagen:Auto bmw:BMW audi:Audi mercedes:Mercedes porsche:Porsche tesla:Tesla ferrari:Ferrari lamborghini:Lamborghini führerschein:Führerschein motorrad:Motorrad roadtrip:Roadtrip firmenwagen:Firmenwagen fahrzeug*:Fahrzeug'],
   ['Investment','etf:ETF etfs:ETF aktie*:Aktien börse:Börse dividende*:Dividende immobilie*:Immobilien rendite*:Rendite depot:Depot investier*:Investieren investment*:Investment trading:Trading gold:Gold vermögen*:Vermögen startup*:Startup'],
   ['Krypto','krypto*:Krypto crypto*:Krypto bitcoin*:Bitcoin btc:Bitcoin ethereum:Ethereum blockchain:Blockchain wallet:Wallet'],
   ['Lifestyle','reise*:Reisen urlaub*:Urlaub uhr:Uhren uhren:Uhren rolex:Rolex restaurant:Restaurant kaffee:Kaffee kochen:Kochen essen:Essen strand:Strand meer:Meer sonntag*:Sonntag wochenende:Wochenende familie:Familie freunde*:Freunde hotel:Hotel musik:Musik frühstück*:Frühstück freizeit:Freizeit burger*:Burger belohn*:Belohnung barber:Style feierabend:Feierabend'],
   ['Vertrieb','closing:Closing closer*:Closer setter*:Setter setting:Setting einwand*:Einwandbehandlung einwänd*:Einwandbehandlung kaltakquise:Kaltakquise akquise:Akquise pitch*:Pitch deal:Deal deals:Deal termin:Termine termine:Termine terminier*:Termine abschluss*:Abschluss abschlüsse:Abschluss kunde*:Kunden interessent*:Kunden lead*:Leads pipeline:Pipeline crm:CRM nachfass*:Nachfassen verhandl*:Verhandlung call:SalesCall calls:SalesCall telefon*:Telefonakquise skript*:Skript verkauf*:Verkaufen vertrieb*:Vertrieb team:Team opener:Opener quote:Abschlussquote'],
   ['Erfolg','erfolg*:Erfolg ziel:Ziele ziele*:Ziele motivation*:Motivation mindset:Mindset disziplin*:Disziplin fokus*:Fokus routine*:Routine gewohnheit*:Gewohnheiten morgenroutine:Morgenroutine learning*:Learning gelernt:Learning buch:Buchtipp gelesen:Buchtipp karriere*:Karriere meilenstein*:Meilenstein stolz:Stolz dranbleiben:Dranbleiben durchhalt*:Durchhalten selbstvertrauen:Selbstvertrauen'],
   ['Sport','sport*:Sport gym:Gym fitness*:Fitness training:Training trainiert:Training fußball*:Fußball laufen:Laufen joggen:Laufen marathon:Marathon ernährung*:Ernährung gesund*:Gesundheit boxen:Boxen tennis:Tennis yoga:Yoga skifahr*:Ski schnee:Winter'],
   ['Humor','lustig*:Humor witz*:Humor meme*:Meme fail*:Fail lachen:Humor spaß:Spaß'],
   ['Homeoffice','homeoffice:Homeoffice remote*:Remote büro*:Büro laptop:Laptop headset:Headset schreibtisch*:Setup arbeitsplatz:Arbeitsplatz zoom:Zoom']].forEach(([t,l])=>l.split(' ').forEach(x=>{ const i=x.indexOf(':'); WO[x.slice(0,i)]=[x.slice(i+1),t]; }));
  const WOS=Object.keys(WO).filter(k=>k.endsWith('*')).map(k=>k.slice(0,-1)).sort((a,b)=>b.length-a.length);
  const KATTH={erfolg:'Erfolg',mindset:'Erfolg',motivation:'Erfolg',zitat:'Erfolg',learning:'Erfolg',tipp:'Vertrieb',frage:'Vertrieb',alltag:'Lifestyle',story:'Erfolg',gedicht:'Erfolg',fail:'Humor','member-video':'Vertrieb','seminar-ausschnitt':'Vertrieb'};
  const tagRein=t=>String(t||'').replace(/^#+/,'').replace(new RegExp('[^'+HTZ+']','g'),'').slice(0,40);
  const textTags=t=>{ const o=[]; for(const m of String(t||'').matchAll(new RegExp('(?<!['+HTZ+'&/#])#(['+HTZ+']{1,40})(?!['+HTZ+'])','g'))) if(!o.some(x=>x.toLowerCase()===m[1].toLowerCase())) o.push(m[1]); return o.slice(0,5); };
  function wortTag(w){ const a=WO[w]; if(a) return a; const s=WOS.find(k=>w.startsWith(k)); return s?WO[s+'*']:null; }
  function vorschlag(text,kat,ohne){ const o=[], th=[], nein=new Set((ohne||[]).map(x=>x.toLowerCase())), dazu=t=>{ t=tagRein(t); if(t&&!nein.has(t.toLowerCase())){ nein.add(t.toLowerCase()); o.push(t); } };
    const w=String(text||'').toLowerCase().split(new RegExp('[^'+HTZ+']+')).filter(Boolean); w.forEach(x=>{ const a=wortTag(x); if(a){ if(o.length<4) dazu(a[0]); if(!th.includes(a[1])) th.push(a[1]); } });
    const k=String(kat||'').trim(), kt=KATTH[k.toLowerCase()]||(TH[k]?k:(wortTag(k.toLowerCase())||[])[1]); th.forEach(dazu); if(k&&!/[\s-]/.test(k)) dazu(k); if(kt&&!th.includes(kt)){ dazu(kt); th.push(kt); }
    if(!th.includes('Vertrieb')) dazu('Vertrieb'); th.forEach(t=>dazu(TH[t].split(' ')[0])); th.forEach(t=>TH[t].split(' ').slice(1).forEach(dazu)); 'Vertrieb Sales Closing Erfolg Motivation Team Community Mindset'.split(' ').forEach(dazu); return o; }
  // art: cf = Posten-Seite, cp = Fenster „Note“, pe = Beitrag bearbeiten
  const HX={cp:null,pe:null}, hz=a=>a==='cf'?(S.cf?S.cf.h96||(S.cf.h96={l:[],ed:false,weg:[]}):{l:[],weg:[]}):HX[a]||(HX[a]={l:[],ed:false,weg:[]});
  const hText=a=>a==='cf'?(S.cf&&S.cf.text)||'':($(a==='cp'?'cpT':'peTx')||{}).value??HX[a+'T']??'', hKat=a=>a==='cf'?S.cf&&(S.cf.kat||S.cf.ki):a==='cp'?($('cpK')||{}).value:HX.peK, hFoto=a=>a==='cf'?!!(S.cf&&S.cf.file):a==='cp'?!!document.querySelector('.cp58 img[src^="blob:"]'):true;
  const hAlle=a=>{ const t=textTags(hText(a)); return [...t,...hz(a).l.filter(x=>!t.some(y=>y.toLowerCase()===x.toLowerCase()))].slice(0,5); };
  const hLeer=a=>!hText(a).trim()&&!hFoto(a);
  function hFuell(a,alles){ const h=hz(a), t=textTags(hText(a)); if(hLeer(a)&&!h.ed){ h.l=[]; return; } if(!h.ed||alles===1){ if(!h.ed) h.l=[]; const da=[...t,...h.l]; h.l=[...h.l,...vorschlag(hText(a),hKat(a),[...da,...h.weg])].slice(0,Math.max(0,5-t.length)); } }
  function hKarte(a){ hFuell(a); return `<section class="card p-4 space-y-3 h96" id="h96_${a}">${hInnen(a)}</section>`; }
  function hInnen(a){ const l=hAlle(a), n=l.length, h=hz(a), leer=hLeer(a)&&!n; return `<div class="flex justify-between items-center"><p class="text-[11px] uppercase tracking-wider text-muted font-semibold">Hashtags</p>${leer?'':`<b class="text-sm ${n<5?'rot':'gut'}">${n} von 5</b>`}</div>${leer?'<p class="text-xs text-muted">Schreib deinen Text, dann schlägt dir die App 5 passende Hashtags vor.</p>':`<div class="htg">${l.map(t=>`<span>#${E(t)}<button type="button" onclick="R96_h('${a}','x','${E(t)}')" aria-label="#${E(t)} entfernen">×</button></span>`).join('')}${Array.from({length:5-n},(_,i)=>i===0&&h.neu?`<input id="h96n_${a}" maxlength="41" autocapitalize="off" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="Hashtag" aria-label="Neuer Hashtag" onkeydown="if(event.key==='Enter'||event.key===' '||event.key===','){event.preventDefault();R96_h('${a}','n',this.value,1)}else if(event.key==='Escape'){event.stopPropagation();R96_h('${a}','n','')}" onblur="R96_h('${a}','n',this.value)">`:`<button type="button" class="neu" onclick="R96_h('${a}','auf')">＋ Hashtag</button>`).join('')}</div><p class="text-xs text-muted">${n<5?'Jeder Beitrag braucht genau 5 Hashtags.':h.ed?'Du kannst jeden Hashtag ersetzen.':'Vorschlag der App. Du kannst jeden Hashtag ersetzen.'}</p>`}`; }
  const KNOPF={cf:['cfBtn','Weiter'],cp:['cpWe','Weiter'],pe:['peBtn','Speichern']};
  function hKnopf(a){ const b=$(KNOPF[a][0]), v=$('h96v_'+a); if(!b||/^(Lädt|Wird|Vorschau|Speichert)/.test(b.textContent)) return; const n=5-hAlle(a).length, zu=n>0&&!(hLeer(a)&&!hz(a).ed); b.classList.toggle('zu96',zu); if(b.disabled!==zu) b.disabled=zu; const t=zu?`Noch ${n} ${n===1?'Hashtag':'Hashtags'}`:b.textContent.startsWith('Noch ')?KNOPF[a][1]:b.textContent; if(b.textContent!==t) b.textContent=t; if(v) v.hidden=!zu; }
  function hMal(a){ const k=$('h96_'+a); if(k){ const h=hInnen(a); if(k.innerHTML!==h) k.innerHTML=h; } hKnopf(a); }
  window.R96_h=function(a,was,w,weiter){ const h=hz(a); if(was==='x'){ h.ed=true; h.weg.push(w); h.l=hAlle(a).filter(t=>t!==w&&!textTags(hText(a)).includes(t)); if(textTags(hText(a)).includes(w)){ const f=$({cf:'cfText',cp:'cpT',pe:'peTx'}[a]); if(f){ f.value=f.value.replace(new RegExp('#('+w+')(?!['+HTZ+'])','gi'),'$1'); f.dispatchEvent(new Event('input',{bubbles:true})); } } }
    else if(was==='auf'){ h.ed=true; h.l=hAlle(a).filter(t=>!textTags(hText(a)).includes(t)); h.neu=1; hMal(a); const i=$('h96n_'+a); if(i) i.focus(); return; }
    else if(was==='n'){ if(!h.neu) return; h.neu=0; const t=tagRein(w); if(t&&!hAlle(a).some(x=>x.toLowerCase()===t.toLowerCase())) h.l.push(t); if(t&&weiter&&hAlle(a).length<5) h.neu=1; hMal(a); if(h.neu){ const i=$('h96n_'+a); if(i) i.focus(); } return; }
    else if(was==='v'){ hFuell(a,1); if(hAlle(a).length<5){ h.weg=[]; hFuell(a,1); } } hMal(a); };
  const V=a=>`<button type="button" id="h96v_${a}" class="btn-ghost" hidden onclick="R96_h('${a}','v')">Vorschlagen</button>`;
  // Text + fehlende Hashtags als letzte Zeile. Zu lang: Meldung statt Fehler beim Senden.
  function hFertig(a,text){ text=String(text||'').trim(); const n=hAlle(a); if(n.length<5) return {err:`Es ${5-n.length===1?'fehlt noch 1 Hashtag':`fehlen noch ${5-n.length} Hashtags`}. Jeder Beitrag braucht genau 5.`}; const im=textTags(text).map(x=>x.toLowerCase()), r=n.filter(t=>!im.includes(t.toLowerCase())), voll=r.length?text+(text?'\n\n':'')+r.map(t=>'#'+t).join(' '):text;
    return voll.length>1000?{err:`Text und Hashtags sind zusammen ${voll.length-1000} Zeichen zu lang. Bitte kürz deinen Text etwas.`}:{text:voll}; }
  seite('create',h=>{ if(!S.member||S.cmode==='status'||!S.cf||h.indexOf('id="cfBtn"')<0) return h; const a=h.indexOf('<section',h.indexOf('id="cfText"')); if(a<0) return h; h=h.slice(0,a)+hKarte('cf')+h.slice(a); setTimeout(()=>hKnopf('cf'),0);
    return h.replace(/<button class="btn-gold w-full" style="padding:12px" id="cfBtn"([^>]*)>([^<]*)<\/button>/,(m,x,t)=>`<div class="h96z">${V('cf')}<button class="btn-gold" style="padding:12px" id="cfBtn"${x}>${t}</button></div>`); });
  { let t=0; document.addEventListener('input',e=>{ const a={cfText:'cf',cpT:'cp',peTx:'pe'}[e.target&&e.target.id]; if(!a||a==='cf'&&S.cmode==='status') { if(e.target&&e.target.id==='cpK'){ clearTimeout(t); t=setTimeout(()=>{ hFuell('cp'); hMal('cp'); },400); } return; } if(a==='pe') HX.peT=e.target.value; clearTimeout(t); t=setTimeout(()=>{ if(a==='cf'&&!S.cf) return; hFuell(a); hMal(a); },350); }); }
  { const _c=cfCatDraw; cfCatDraw=function(){ const r=_c.apply(this,arguments); if(S.cf&&!$('cfCat')&&$('h96_cf')){ hFuell('cf'); hMal('cf'); } return r; }; }
  { const _k=cfKatOpen; cfKatOpen=function(){ const t=($('cfText')||{}).value||'', err=$('cfErr'); if(S.cf) S.cf.text=t; if(S.cf&&(t.trim()||S.cf.file)){ hFuell('cf'); hMal('cf'); const f=hFertig('cf',t); if(f.err){ if(err) err.textContent=f.err; return; } } return _k.apply(this,arguments); }; }
  { const _p=cfPost; cfPost=function(){ const i=$('cfText'), f=i&&S.cf&&hFertig('cf',i.value); if(!f||f.err) { const e=$('cfErr'); if(f&&e) e.textContent=f.err; return Promise.resolve(); } const alt=i.value; i.value=f.text; const r=_p.apply(this,arguments); i.value=alt; return r; }; }
  // Fenster „Note“ (r51 ruft diese beiden auf)
  window.R96_cpNeu=()=>{ HX.cp=null; HX.cpT=undefined; };
  window.R96_cpKarte=()=>{ const v=hKarte('cp'); setTimeout(()=>hMal('cp'),0); return v; }; window.R96_cpV=()=>V('cp');
  window.R96_cpFertig=t=>{ HX.cpT=t; hFuell('cp'); hMal('cp'); return hFertig('cp',t); };
  // Beitrag bearbeiten
  { const _e=postEdit; postEdit=function(id){ const r=_e.apply(this,arguments), i=$('peTx'); if(!i) return r; const p=lgPost(id)||[S.onePost,...(S.myPosts||[]),...(S.plist||[]),...((S.mp&&S.mp.posts)||[])].find(x=>x&&x.id===id)||{}, m=zerlegt(i.value); HX.pe=null; HX.peK=p.k; if(m){ i.value=m[1]; const c=$('peCnt'); if(c) c.textContent=i.value.length; } HX.peT=i.value; const im=textTags(i.value).length, l=m?textTags(m[2]):[]; hz('pe').l=l; hz('pe').ed=im+l.length>=5; if(!hz('pe').ed) hz('pe').l=[...l,...vorschlag(i.value,p.k,[...textTags(i.value),...l])].slice(0,5-im), hz('pe').ed=true;
      i.parentElement.querySelector('.grid').insertAdjacentHTML('beforebegin',`<div class="mt-3">${hKarte('pe')}</div>`); $('peBtn').previousElementSibling.insertAdjacentHTML('afterend',V('pe')); hMal('pe'); return r; };
    const _s=postEditSave; postEditSave=function(){ const i=$('peTx'), f=i&&hFertig('pe',i.value); if(!f||f.err){ const e=$('peErr'); if(f&&e) e.textContent=f.err; return Promise.resolve(); } const alt=i.value; i.value=f.text; const r=_s.apply(this,arguments); i.value=alt; return r; }; }
  if(demo()) try{ POSTS.forEach(p=>{ if(p.foto) p.tg=[...(p.tg||[]).map(tagRein),...vorschlag(String(p.t).replace(/<[^>]+>/g,' '),p.k,(p.tg||[]).map(tagRein))].slice(0,5); }); }catch(e){}

  /* ---------- 7) Suche: Bilderwand vor dem Tippen ---------- */
  const SW={da:null,th:null,chips:['Finanzen','Auto','Lifestyle','Investment','Krypto'],p:[],at:0,busy:0,ende:false,err:false,nr:0}; window.APLUS_SW=SW;
  const kann=()=>demo()||(!!S.member&&SW.da!==false);
  const themaVon=p=>{ const s=new Set(); [...(p.tg||[]),...textTags(p.raw||'')].forEach(t=>{ const l=t.toLowerCase(), a=TH[t]?t:(wortTag(l)||[])[1]; if(a) s.add(a); }); if(!s.size&&KATTH[String(p.k||'').toLowerCase()]) s.add(KATTH[p.k.toLowerCase()]); return s; };
  const satz=p=>{ const r=p.raw!=null?p.raw:String(p.t||'').replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,''), m=zerlegt(r); return m&&m[1]?m[1]:r; };
  const istBild=p=>!!(p.img||p.imgs||p.thumb||p.video||p.vid!==undefined);
  function ordne(l){ l=l.slice(); for(let i=0;i<l.length;i+=11){ let k=-1; for(let j=i;j<Math.min(i+6,l.length);j++) if(istBild(l[j])){ k=j; break; } if(k>i) l.splice(i,0,l.splice(k,1)[0]); } return l; }
  async function swLaden(mehr){ if(SW.busy&&mehr) return; if(!mehr){ SW.p=[]; SW.ende=false; } SW.err=false; const nr=++SW.nr; SW.busy=1; swMal();
    if(demo()){ const l=POSTS.filter(p=>p.a!=='Salesplace'&&(p.foto||p.vid!==undefined||p.img)&&(!SW.th||themaVon(p).has(SW.th))); SW.p=ordne(l); SW.ende=true; SW.busy=0; SW.at=Date.now(); return swMal(); }
    try{ const r=await rpc('suche_wand',{p_thema:SW.th,p_weg:SW.p.map(x=>x.rid),p_limit:30}); if(nr!==SW.nr) return; if(!r||!r.ok) throw new Error('0'); SW.da=true; if(!mehr&&!SW.th&&Array.isArray(r.chips)&&r.chips.length===5) SW.chips=r.chips; const da=new Set(SW.p.map(x=>x.id)), l=(r.posts||[]).map(mapPost).filter(x=>!da.has(x.id)); SW.p=[...SW.p,...ordne(l)]; SW.ende=(r.posts||[]).length<30; SW.at=Date.now(); }
    catch(e){ if(nr!==SW.nr) return; if(/ 404$/.test(String(e&&e.message))){ SW.da=false; SW.busy=0; if(route()==='search'&&!(S.sq||'').trim()) srRun(); return; } SW.err=true; }
    SW.busy=0; swMal(); }
  function kachel(p,i){ const g=i%11===0, v=istVideo(p), hoch=!g&&v&&i%11!==1, bild=p.thumb||p.img||(p.imgs&&p.imgs[0])||(p.vid!==undefined?VIDS[p.vid]:''), t=satz(p), text=!bild&&!p.video&&!p.vor;
    return `<div class="${g?'g2':hoch?'h2':''}${text?' t':''}" data-i="${i}" role="button" tabindex="0" aria-label="${E((p.full?vor(p.full):p.a)+': '+t.slice(0,80))}">${p.vor&&!bild?`<span class="vo">${tplHtml(p.vor,p.raw,'sq')}</span>`:bild?`<img src="${E(bild)}" alt="" loading="lazy" draggable="false">`:p.video?`<video src="${E(p.video)}#t=0.1" muted playsinline preload="metadata" tabindex="-1"></video>`:`<b>${E(t)}</b>`}${v?'<svg class="ci"><use href="#i-video"/></svg>':p.imgs?`<i class="ga">${GAL_IC}</i>`:''}${S.member||demo()?`<button type="button" class="pu" aria-label="Mehr oder weniger davon" aria-haspopup="menu" onclick="event.stopPropagation();R96_menue(${i},this)">⋯</button>`:''}</div>`; }
  function wandHtml(){ return `<div class="chp96 noscroll" role="group" aria-label="Themen">${['Für dich',...SW.chips].map((c,i)=>{ const an=i?SW.th===c:!SW.th; return `<button type="button" class="${an?'an':''}" aria-pressed="${an}" onclick="R96_th(${i})">${E(c)}</button>`; }).join('')}</div>${SW.p.length?`<div class="wa96">${SW.p.map(kachel).join('')}</div>`:SW.busy?`<div class="wa96 lad" aria-label="Lädt">${'<div class="g2"></div>'+'<div></div>'.repeat(9)}</div>`:SW.err?'':`<p class="text-sm text-muted py-6">${SW.th?`Zu „${E(SW.th)}“ gibt es noch keine Beiträge.`:'Noch keine Beiträge. Sobald die ersten Mitglieder posten, siehst du sie hier.'}</p>`}${SW.err?'<div class="py-6 text-center"><p class="text-sm text-muted mb-3">Die Beiträge konnten nicht geladen werden.</p><button type="button" class="btn-ghost text-sm" onclick="R96_neu()">Nochmal versuchen</button></div>':''}<div id="wa96e" style="height:1px"></div>`; }
  function swMal(){ const b=$('srRes'); if((S.sq||'').trim()||!kann()) return; S._srHtml=wandHtml(); if(!b||route()!=='search') return; const c=b.querySelector('.chp96'), x=c?c.scrollLeft:0; b.innerHTML=S._srHtml; const n=b.querySelector('.chp96'); if(n) n.scrollLeft=x; const e=$('wa96e'); if(e&&swIO){ swIO.disconnect(); swIO.observe(e); } }
  const swIO='IntersectionObserver' in window?new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)&&route()==='search'&&SW.p.length&&!SW.ende&&!SW.busy&&!SW.err&&!(S.sq||'').trim()) swLaden(true); },{rootMargin:'700px 0px'}):null;
  window.R96_th=i=>{ const t=i?SW.chips[i-1]:null; if(t===SW.th&&!SW.err) return; SW.th=t; swLaden(); }; window.R96_neu=()=>swLaden(SW.p.length>0);
  { const _s=PAGES.search; PAGES.search=function(){ const leer=!(S.sq||'').trim(), wand=leer&&kann(); if(leer&&handy()) S._srNoFocus=1; if(wand) S._srHtml=wandHtml(); return _s.apply(this,arguments).replace('class="ch-left sm',`class="su96${wand?' wand':''} ch-left sm`); };
    const _r=srRun; srRun=async function(){ const leer=!(S.sq||'').trim(), wand=leer&&kann(), s=document.querySelector('.su96'); if(s) s.classList.toggle('wand',wand); if(!wand) return _r.apply(this,arguments); const x=document.querySelector('.su96 .sr-x'); if(x) x.style.display='none'; if(!SW.busy&&(!SW.at||Date.now()-SW.at>3e5)) return swLaden(); swMal(); }; }
  const swAuf=i=>{ if(!SW.p[i]) return; S.plist=SW.p; S.plMk=0; startPlayer(i); };
  let ld=null, ldAt=0; const kz=e=>{ const k=e.target.closest&&e.target.closest('.wa96:not(.lad) [data-i]'); return k&&!e.target.closest('.pu,.me96')?k:null; };
  document.addEventListener('pointerdown',e=>{ if(ld) clearTimeout(ld.t); ld=null; const k=e.pointerType!=='mouse'&&e.isPrimary&&(S.member||demo())&&kz(e); if(!k) return; ld={x:e.clientX,y:e.clientY,t:setTimeout(()=>{ ldAt=Date.now(); ld=null; try{ if(navigator.vibrate) navigator.vibrate(15); }catch(x){} swBlatt(+k.dataset.i); },450)}; },{capture:true,passive:true});
  document.addEventListener('pointermove',e=>{ if(ld&&Math.hypot(e.clientX-ld.x,e.clientY-ld.y)>10){ clearTimeout(ld.t); ld=null; } },{capture:true,passive:true}); ['pointerup','pointercancel','scroll'].forEach(t=>document.addEventListener(t,()=>{ if(ld){ clearTimeout(ld.t); ld=null; } if(ldAt&&t==='pointerup') ldAt=Date.now(); },{capture:true,passive:true}));
  document.addEventListener('click',e=>{ if(ldAt&&Date.now()-ldAt<450){ ldAt=0; e.preventDefault(); e.stopPropagation(); return; } if(!e.target.closest||!e.target.closest('.me96')) document.querySelectorAll('.me96').forEach(m=>m.remove()); const k=kz(e); if(k) swAuf(+k.dataset.i); },true);
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') document.querySelectorAll('.me96').forEach(m=>m.remove()); if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.wa96 [data-i]')){ e.preventDefault(); swAuf(+e.target.dataset.i); } });
  window.R96_menue=(i,b)=>{ const k=b.parentElement, da=k.querySelector('.me96'); document.querySelectorAll('.me96').forEach(m=>m.remove()); if(da) return; k.insertAdjacentHTML('beforeend',`<div class="me96" role="menu"><button type="button" role="menuitem" onclick="event.stopPropagation();R96_mw(${i},1)">Mehr davon</button><button type="button" role="menuitem" onclick="event.stopPropagation();R96_mw(${i},0)">Weniger davon</button></div>`); };
  function swBlatt(i){ const p=SW.p[i]; if(!p||route()!=='search') return; const b=p.thumb||p.img||(p.imgs&&p.imgs[0])||(p.vid!==undefined?VIDS[p.vid]:''), t=satz(p).trim(); sheet(`<span class="gr96"></span><div class="flex items-center gap-4">${b?`<img src="${E(b)}" alt="" style="width:60px;height:76px;object-fit:cover;border-radius:8px;flex:none">`:''}<div class="min-w-0"><p class="font-semibold" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${E(t||'Beitrag')}</p><p class="text-sm text-muted">${E(p.full?vor(p.full):p.a)}, ${E(p.k||'')}</p></div></div><div class="space-y-2"><button type="button" class="btn-gold w-full" style="padding:12px" onclick="R96_mw(${i},1)">Mehr davon</button><button type="button" class="btn-ghost w-full" style="padding:12px" onclick="R96_mw(${i},0)">Weniger davon</button></div>`); }
  window.R96_mw=async(i,mehr)=>{ const p=SW.p[i]; if($('psheet')) closeSheet(); document.querySelectorAll('.me96').forEach(m=>m.remove()); if(!p) return; if(!demo()){ let j=null; try{ j=await rpc('thema_signal',{p_posts:[p.rid],p_art:mehr?'mehr':'weniger'}); }catch(e){} if(!j||!j.ok) return msg('Das hat nicht geklappt. Versuch es gleich nochmal.'); }
    if(!mehr){ SW.p=SW.p.filter(x=>x!==p); swMal(); } else SW.at=1; msg(mehr?'Alles klar, davon zeigen wir dir mehr.':'Alles klar, davon zeigen wir dir weniger.'); };

  /* ---------- 8) Partner: groß, wer als Nächstes live ist ---------- */
  const BZ='Europe/Berlin', BU={v:null,at:0,busy:0}; window.APLUS_BU=BU;
  /* r97: zuletzt geladene Termine merken, damit die große Kachel beim Neuladen nicht von Paul auf den nächsten Vortrag springt */
  try{ const c=JSON.parse(localStorage.getItem('sp_bu96')||'null'); if(c&&Array.isArray(c.v)&&Date.now()-c.t<14*864e5) BU.v=c.v; }catch(e){}
  const tg=(d,o)=>new Date(d).toLocaleDateString('de-DE',Object.assign({timeZone:BZ},o)), wt=d=>tg(d,{weekday:'short'}).replace('.','')+'.', uhr=d=>{ const t=new Date(d).toLocaleTimeString('de-DE',{hour:'numeric',minute:'2-digit',timeZone:BZ}); return t.replace(/^0(\d)/,'$1'); }, uhrK=d=>uhr(d).replace(':00','');
  const datL=d=>`${wt(d)}, ${tg(d,{day:'numeric',month:'long'})}`, datK=d=>`${wt(d)}, ${tg(d,{day:'numeric',month:'short'})}`;
  const jetzt=()=>Date.now(), tagP=n=>new Intl.DateTimeFormat('en-CA',{timeZone:BZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(jetzt()+n*864e5));
  async function buLaden(){ if(BU.busy) return; BU.busy=1; BU.at=jetzt(); try{ const r=await Promise.all([0,1,2].map(i=>rpc('live_kalender',{p_von:tagP(i*21),p_bis:tagP(i*21+20)}))); const da=new Set(); BU.v=r.flatMap(x=>Array.isArray(x)?x:[]).filter(x=>{ const k=x.typ+x.id+x.termin; if(da.has(k)) return false; da.add(k); return true; }).sort((a,b)=>new Date(a.start)-new Date(b.start)); try{ localStorage.setItem('sp_bu96',JSON.stringify({t:Date.now(),v:BU.v})); }catch(e){} }catch(e){ if(!BU.v) BU.v=[]; BU.at=jetzt()-45000; } BU.busy=0; buMal(); }
  const norm=s=>String(s||'').toLowerCase().normalize('NFC').trim(), istVon=(x,p)=>[x.partner,x.sprecher].some(n=>{ n=norm(n); const m=norm(p.n); return n&&(n===m||n.startsWith(m+' ')||m.startsWith(n+' ')); });
  // Steht im Titel nur der Fachbereich des Partners, ist das Thema noch offen
  function thema(x,p){ const w=s=>norm(s).split(/[^a-zà-öø-ÿ]+/).filter(t=>t.length>4), b=w(p.s+' '+(p.bereich||'')), t=w(x.titel); if(!norm(x.titel)) return 'Thema folgt'; const n=t.filter(a=>b.some(c=>c.startsWith(a.slice(0,Math.max(5,a.length-2)))||a.startsWith(c.slice(0,Math.max(5,c.length-2))))).length; return t.length&&n/t.length>.5?'Thema folgt':String(x.titel).trim(); }
  function buListe(){ const t=jetzt(), v=(BU.v||[]).filter(x=>new Date(x.ende)>t); return PARTNERS.filter(p=>p.real).map((p,i)=>{ const x=v.find(e=>e.typ==='vortrag'&&istVon(e,p)), m=!x&&v.find(e=>e.typ==='motivation'&&istVon(e,p)); return {p,x,m,s:x?new Date(x.start).getTime():m?9e15:9.1e15+i}; }).sort((a,b)=>a.s-b.s); }
  const foto=p=>p.img?`<img src="${E(p.img)}" alt="" class="n${norm(p.n).split(' ')[0].replace(/[^a-z]/g,'')}">`:`<span class="in">${initAv(p.n)}</span>`;
  function buHtml(){ const l=buListe(); if(!l.length) return ''; if(!BU.v) return `<div class="ptb96 ld96" aria-busy="true"><div class="pth"></div>${l.length>1?`<div class="ptr">${l.slice(1).map(()=>'<button type="button" disabled tabindex="-1" aria-hidden="true"></button>').join('')}</div>`:''}</div>`; const [a,...r]=l, laeuft=a.x&&new Date(a.x.start)<=jetzt(), lad=!BU.v, k=x=>(BU.v||[]).indexOf(x), pi=p=>PARTNERS.indexOf(p);
    const zeile=(e,kurz)=>e.x?(new Date(e.x.start)<=jetzt()?'Jetzt live':kurz?datK(e.x.start):`${datL(e.x.start)}, ${uhrK(e.x.start)} Uhr`):e.m?`Mo. bis Fr.${kurz?'':`, ${uhrK(e.m.start)} Uhr`}`:lad?'&nbsp;':'Termin folgt', was=e=>e.x?E(thema(e.x,e.p)):e.m?'Motivations-Call':lad?'&nbsp;':'Thema folgt';
    return `<div class="ptb96"><div class="pth">${foto(a.p)}<div class="tx"><p class="da">${a.x?laeuft?'<span class="li"></span>Jetzt live':`Nächster Vortrag: ${zeile(a)}`:zeile(a)}</p><p class="na font-serif">${E(a.p.n)}</p><p class="th">${was(a)}</p><div class="kn">${a.x||a.m?`<button type="button" class="btn-gold" onclick="R96_kal(${k(a.x||a.m)})">${laeuft?'Zuschauen':'In den Kalender'}</button>`:''}<button type="button" class="pr" onclick="R96_pp(${pi(a.p)})">Profil</button></div></div></div>
      ${r.length?`<div class="ptr">${r.map(e=>`<button type="button" onclick="R96_pp(${pi(e.p)})" aria-label="Profil von ${E(e.p.n)}">${foto(e.p)}<span class="tx"><span class="da"><span class="gr">${zeile(e)}</span><span class="kl">${zeile(e,1)}</span></span><span class="na font-serif"><span class="gr">${E(e.p.n)}</span><span class="kl">${E(vor(e.p.n))}</span></span><span class="th">${was(e)}</span></span></button>`).join('')}</div>`:''}</div>`; }
  function buMal(){ const b=$('bu96'); if(!b) return; const h=buHtml(); if(h&&b.h96!==h){ b.h96=h; b.innerHTML=h; } }
  window.R96_pp=i=>{ const p=PARTNERS[i]; if(p) personModal(p.n); };
  seite('partner',h=>{ const inn=buHtml(); if(!inn) return h; if(!BU.v||jetzt()-BU.at>6e4) setTimeout(buLaden,0); h=h.replace('<div class="mb-4"><h1 class="font-serif text-3xl">Partner</h1>','<div class="mb-4 h96p"><h1 class="font-serif text-3xl">Partner</h1>');
    const m=h.indexOf('<p class="font-semibold">Unsere Partner</p>'), a=m<0?-1:h.lastIndexOf('<div class="mb-6">',m), e=a<0?-1:divEnde(h,a), neu=`<div id="bu96" class="mb-6">${inn}</div>`; return e>0?h.slice(0,a)+neu+h.slice(e):h.replace('<div id="pkcal">',()=>neu+'<div id="pkcal">'); });
  setInterval(()=>{ if(route()!=='partner'||document.hidden) return; if(jetzt()-BU.at>6e4) buLaden(); else buMal(); },15000);

  /* ---------- 9) Live-Call in den eigenen Kalender ---------- */
  let KA=null; const LINK='https://www.salesplace.de/app#partner';
  window.R96_kal=i=>kalAuf((BU.v||[])[i]); window.APLUS_pkEv=i=>kalAuf(((S.pk&&S.pk.d)||[])[i]);
  function kalAuf(x){ if(!x) return; if(!S.user) return go('login'); const t=jetzt(), live=new Date(x.start)<=t&&t<new Date(x.ende); if(new Date(x.ende)<=t) return msg('Dieser Call ist schon vorbei.'); if(live&&x.zugang&&typeof APLUS_lvOpen==='function') return APLUS_lvOpen(x.id,x.termin); KA={x,alle:x.typ==='motivation'}; kalMal(); }
  const kTitel=x=>x.typ==='motivation'?`Motivations-Call mit ${vor(x.sprecher||x.partner||'Paul')}`:String(x.titel||'Live-Call');
  function kalMal(){ if(!KA) return; const x=KA.x, mot=x.typ==='motivation', wer=x.sprecher||x.partner||'', p=PARTNERS.find(q=>q.real&&istVon(x,q)), b=p&&p.img||(/^(https:|data:image\/)/.test(String(x.bild||''))?x.bild:''), wann=`${datL(x.start)}, ${uhr(x.start)} bis ${uhr(x.ende)} Uhr`, art=mot?'Motivations-Calls':x.typ==='gast'?'Gastbeiträge':'Vorträge', zeile=(n,t)=>`<button type="button" class="kz" onclick="R96_ein('${n}')">${I('kalender')}<span>${t}</span></button>`;
    $('modal').innerHTML=`<div class="kl96 fixed inset-0 z-50" onclick="closeModal()"><div class="bl" role="dialog" aria-modal="true" aria-label="${E(kTitel(x))}" onclick="event.stopPropagation()"><span class="gr96"></span><button type="button" class="zu text-muted" onclick="closeModal()" aria-label="Schließen">${I('schliessen')}</button>
      <div class="ko"><span class="bi">${b?`<img src="${E(b)}" alt="">`:avatar(wer||'?')}</span><div class="min-w-0"><p class="font-serif ti">${E(kTitel(x))}</p><p class="text-sm text-muted mt-1">${wer&&!mot?`<span class="wer"><span class="gr">${E(p?p.n:wer)}</span><span class="kl">${E(vor(p?p.n:wer))}</span></span>`:''}${wann}</p></div></div>
      ${x.zugang?`${mot?`<div class="um" role="group" aria-label="Zeitraum"><button type="button" class="${KA.alle?'':'an'}" aria-pressed="${!KA.alle}" onclick="R96_alle(0)">Nur dieser Tag</button><button type="button" class="${KA.alle?'an':''}" aria-pressed="${KA.alle}" onclick="R96_alle(1)">Mo. bis Fr.</button></div>`:'<p class="font-semibold" style="margin:20px 0 10px">In den Kalender eintragen</p>'}${zeile('g','Google Kalender')}${zeile('a','Apple Kalender')}<p class="text-sm text-muted hi">${mot&&KA.alle?'An deutschen Feiertagen findet kein Call statt. ':''}Ändert sich der Termin, gilt die Zeit in der App. Dein Kalender ändert sich nicht mit.</p>`
        :`<div class="pl"><b>${I('sperren')} ${art} sind ab Plus dabei</b><p class="text-sm text-muted">Mit Plus kannst du live zuschauen und den Termin in deinen Kalender übernehmen.</p></div>${nat()?'':`<button type="button" class="btn-gold w-full" style="padding:12px;margin-top:14px" onclick="R96_plus()">Plus ansehen</button>`}<button type="button" class="btn-ghost w-full" style="padding:12px;margin-top:8px" onclick="closeModal()">Schließen</button>`}</div></div>`; try{ navSync(); }catch(e){} }
  window.R96_alle=j=>{ if(KA){ KA.alle=!!j; const o=document.querySelector('.kl96'); kalMal(); const n=document.querySelector('.kl96'); if(o&&n) n.classList.add('ru'); } };
  window.R96_plus=()=>{ const x=KA&&KA.x; closeModal(); if(!x) return; if(typeof APLUS_lvLock==='function') APLUS_lvLock({typ:x.typ,titel:x.titel,sprecher:x.sprecher||x.partner}); else plusModal('bei den Live-Calls dabei sein'); };
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.querySelector('.kl96')) closeModal(); });
  const lok=d=>{ const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:BZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(d)).map(q=>[q.type,q.value])); return `${p.year}${p.month}${p.day}T${p.hour}${p.minute}00`; };
  const REGEL='FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', kText=x=>`${x.sprecher||x.partner?`Mit ${x.sprecher||x.partner}. `:''}Live in der Salesplace-App: ${LINK}`;
  function gLink(x,alle){ return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(kTitel(x))+'&dates='+lok(x.start)+'/'+lok(x.ende)+'&ctz=Europe/Berlin&details='+encodeURIComponent(kText(x))+'&location='+encodeURIComponent(LINK)+(alle?'&recur='+encodeURIComponent('RRULE:'+REGEL):''); }
  function icsDatei(x,alle){ const e=s=>String(s).replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/\r?\n/g,'\\n'), falt=l=>{ const o=[]; let z='', n=0; for(const c of l){ const b=new TextEncoder().encode(c).length; if(n+b>73){ o.push(z); z=' '; n=1; } z+=c; n+=b; } o.push(z); return o.join('\r\n'); };
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Salesplace//Live-Calls//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VTIMEZONE','TZID:Europe/Berlin','BEGIN:DAYLIGHT','TZOFFSETFROM:+0100','TZOFFSETTO:+0200','TZNAME:CEST','DTSTART:19700329T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU','END:DAYLIGHT','BEGIN:STANDARD','TZOFFSETFROM:+0200','TZOFFSETTO:+0100','TZNAME:CET','DTSTART:19701025T030000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU','END:STANDARD','END:VTIMEZONE','BEGIN:VEVENT',
      `UID:live-${x.id}-${alle?'serie':x.termin}@salesplace.de`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART;TZID=Europe/Berlin:'+lok(x.start),'DTEND;TZID=Europe/Berlin:'+lok(x.ende),...(alle?['RRULE:'+REGEL]:[]),'SUMMARY:'+e(kTitel(x)),'DESCRIPTION:'+e(kText(x)),'LOCATION:'+e(LINK),'URL:'+LINK,'END:VEVENT','END:VCALENDAR',''].map(falt).join('\r\n'); }
  window.R96_kalender={gLink,icsDatei};
  window.R96_ein=n=>{ if(!KA||!KA.x.zugang) return; const x=KA.x, alle=x.typ==='motivation'&&KA.alle, a=document.createElement('a'); if(n==='g'){ a.href=gLink(x,alle); a.target='_blank'; a.rel='noopener'; } else { const u=URL.createObjectURL(new Blob([icsDatei(x,alle)],{type:'text/calendar;charset=utf-8'})); a.href=u; const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1); if(ios&&!matchMedia('(display-mode:standalone)').matches&&!navigator.standalone) a.target='_self'; else a.download='salesplace-live-call.ics'; setTimeout(()=>URL.revokeObjectURL(u),60000); } document.body.appendChild(a); a.click(); a.remove(); };

  document.head.insertAdjacentHTML('beforeend',`<style id="r96css">
  .sl96{display:inline-flex;align-items:center;gap:8px;overflow:hidden;width:0;opacity:0;margin-left:-16px;white-space:nowrap;transition:width .38s cubic-bezier(.2,.8,.2,1),opacity .2s,margin .38s}.sl96.an{width:auto;min-width:58px;opacity:1;margin-left:0}.sl96 .icbox{border-color:#D9B45A!important;background:#FFFAEC!important;flex:none}html:not(.light) .sl96 .icbox,.dark-zone .sl96 .icbox{background:rgba(217,180,90,.13)!important}.sl96 b{font-weight:400}
  .pl-side .sl96{margin:0;height:0;width:auto;min-width:0;transition:height .38s cubic-bezier(.2,.8,.2,1),opacity .2s}.pl-side .sl96:not(.an){display:none}.pl-side .sl96.an{height:auto;flex-direction:column;gap:4px;overflow:visible}
  #sl96r{height:44px;padding:0 4px;background:rgb(var(--panel));color:#7A5606;font-weight:600;font-size:14px;border-radius:8px}html:not(.light) #sl96r{color:#F1D58A}#sl96r.dk{background:rgba(14,26,43,.92);color:#F1D58A;padding:0 14px}#sl96r:after{content:"";position:absolute;left:4px;right:4px;bottom:8px;height:2px;border-radius:2px;background:#D9B45A;transform-origin:0 0;animation:sl96z 4s linear forwards}@keyframes sl96z{to{transform:scaleX(0)}}
  #app article.card .border-y,#app article.card .pmo{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:pan-x pan-y}#app article.card .border-y img{-webkit-user-drag:none}
  html.r96m #app{pointer-events:none}
  .ms96{position:fixed;left:16px;right:16px;bottom:100px;z-index:80;max-width:420px;margin:0 auto;background:#0E1A2B;color:#fff;padding:13px 16px;border-radius:12px;font-size:14px;line-height:1.45;text-align:center;border:1px solid rgba(255,255,255,.14)}
  #app article p.absolute .ht,#app article p.absolute .htz,#modal .pl-cap .ht{color:#7FE3B4!important}
  .htz{display:block;margin-top:8px;font-size:14px;line-height:1.5;font-weight:600;font-family:Archivo,sans-serif;color:#087A4B}html:not(.light) .htz,.dark-zone .htz{color:#3FCF8E}#app .aspect-square>.p-3 .htz,#modal .aspect-square>.p-3 .htz{display:none}#modal .cp58 .ht{color:#087A4B}html:not(.light) #modal .cp58 .ht{color:#3FCF8E}p.htz-v{margin:0 0 12px}.ptg{color:#087A4B!important;font-weight:600;font-size:14px!important}html:not(.light) .ptg{color:#3FCF8E!important}
  .h96 .rot{color:#B3382C}html:not(.light) .h96 .rot{color:#FF9C85}.h96 .gut{color:#087A4B}html:not(.light) .h96 .gut{color:#3FCF8E}.htg{display:flex;flex-wrap:wrap;gap:8px}.htg span{display:inline-flex;align-items:center;background:rgba(8,122,75,.12);color:#087A4B;font-weight:600;font-size:14px;border-radius:99px;padding-left:13px;overflow-wrap:anywhere}html:not(.light) .htg span{color:#3FCF8E;background:rgba(63,207,142,.13)}.htg span button{padding:7px 12px 7px 7px;opacity:.65;font-size:15px;line-height:1.2}.htg span button:hover{opacity:1}
  .htg .neu,.htg input{border:1.5px dashed #9AA6B6;color:rgb(var(--muted));font-weight:600;font-size:14px;border-radius:99px;padding:6px 14px;background:none}.htg input{font-size:16px;width:150px;border-style:solid;border-color:#087A4B;color:rgb(var(--fg));outline:none;padding:4px 14px}
  .h96z{display:flex;gap:8px}.h96z>button{flex:1 1 0;min-width:0}.h96z [hidden]{display:none}.zu96{background:#C9D1DB!important;color:#4A5669!important;opacity:1!important;cursor:not-allowed}html:not(.light) .zu96{background:#2C4163!important;color:#B9C6DA!important}#peEd .grid:has(#h96v_pe:not([hidden])){grid-template-columns:repeat(3,1fr)}#peEd .grid button{padding-left:6px;padding-right:6px}#peEd .ks-sheet{max-height:92vh;overflow-y:auto}
  .su96.wand{max-width:1184px}.chp96{display:flex;gap:8px;overflow-x:auto}.chp96 button{flex:none;border:1px solid rgb(var(--line));border-radius:99px;padding:8px 16px;font-size:14px;font-weight:600}.chp96 .an{background:#087A4B;border-color:#087A4B;color:#fff}
  .wa96{display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:196px;grid-auto-flow:dense;gap:4px;margin-top:16px}.wa96>div{position:relative;overflow:hidden;border-radius:4px;cursor:pointer;background:rgb(var(--panel));-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:pan-y}.wa96>div>img,.wa96>div>video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}.wa96 .g2{grid-row:span 2;grid-column:span 2}.wa96 .h2{grid-row:span 2}
  .wa96 .t{background:#0E1A2B;color:#fff;padding:16px;display:flex;align-items:flex-end}html:not(.light) .wa96 .t{background:#1B2D48}.wa96 .t b{font:600 17px/1.35 Lora,serif;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.wa96 .g2.t b{font-size:26px;-webkit-line-clamp:8}.wa96>div>.ci,.wa96 .ga{position:absolute;right:10px;top:10px;color:#fff;width:20px;height:20px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))}.wa96 .vo{position:absolute;left:50%;top:50%;height:100%;min-width:100%;aspect-ratio:1;transform:translate(-50%,-50%)}
  .wa96.lad>div{cursor:default;background:rgb(var(--line));opacity:.6;animation:wa96 1.4s ease-in-out infinite}@keyframes wa96{50%{opacity:.3}}
  .wa96 .pu{position:absolute;right:8px;top:8px;width:34px;height:34px;border-radius:50%;background:#fff;color:#0E1A2B;font-weight:700;letter-spacing:1px;opacity:0;z-index:2;box-shadow:0 2px 8px rgba(0,0,0,.25)}@media(hover:hover){.wa96>div:hover .pu{opacity:1}.wa96>div:hover>.ci,.wa96>div:hover .ga{opacity:0}}.wa96 .pu:focus-visible{opacity:1}.wa96>div:has(.me96){overflow:visible;z-index:5}.wa96>div:has(.me96) .pu{opacity:1}@media(hover:none){.wa96 .pu{display:none}}
  .me96{position:absolute;right:8px;top:50px;width:190px;background:rgb(var(--panel));color:rgb(var(--fg));border:1px solid rgb(var(--line));border-radius:12px;box-shadow:0 18px 40px -14px rgba(0,0,0,.4);padding:6px;font-size:14.5px;font-weight:600;z-index:6}.me96 button{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:8px}.me96 button:hover,.me96 button:focus-visible{background:rgba(8,122,75,.1);color:#087A4B}html:not(.light) .me96 button:hover{color:#3FCF8E;background:rgba(63,207,142,.12)}
  .gr96{display:block;width:44px;height:4px;border-radius:9px;background:rgb(var(--line));margin:-6px auto 14px}@media(min-width:768px){.gr96{display:none}}
  .ptb96{display:grid;grid-template-columns:1.45fr 1fr;gap:16px}.ptb96 .pth{position:relative;min-height:384px;border-radius:20px;overflow:hidden;background:#0A1322;color:#fff;border:1px solid rgb(var(--line))}.ptb96 .pth>img,.ptb96 .pth>.in{position:absolute;right:0;top:0;height:100%;width:56%;object-fit:cover;object-position:50% 20%}.ptb96 .pth:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0A1322 44%,rgba(10,19,34,.55) 62%,transparent 82%)}
  .ptb96 .pth .tx{position:absolute;z-index:2;left:30px;bottom:30px;width:min(330px,calc(100% - 60px))}.pth .da{color:#F1D58A;font-weight:700;font-size:14.5px}.pth .na{font-size:38px;font-weight:600;line-height:1.15;margin:8px 0 6px}.pth .th{font-size:19px;line-height:1.35;font-weight:600;margin-bottom:20px}.pth .kn{display:flex;gap:8px}.pth .kn button{padding:11px 18px}.pth .pr{border:1px solid rgba(255,255,255,.4);border-radius:6px;font-weight:600;color:#fff;background:none}.pth .li{display:inline-block;width:9px;height:9px;border-radius:50%;background:#3FCF8E;margin-right:7px}
  .ld96 .pth,.ld96 .ptr>button{animation:ld96 1.4s ease-in-out infinite}@keyframes ld96{50%{opacity:.55}}@media(prefers-reduced-motion:reduce){.ld96 .pth,.ld96 .ptr>button{animation:none}}
  .ptb96 .ptr{display:grid;gap:12px;align-content:start}.ptb96 .ptr>button{height:120px;display:flex;gap:16px;align-items:center;text-align:left;border-radius:16px;overflow:hidden;border:1px solid rgb(var(--line));background:rgb(var(--panel))}.ptr>button>img,.ptr>button>.in{width:112px;height:120px;flex:none;object-fit:cover;object-position:50% 20%}.ptb96 .in>*{width:100%!important;height:100%!important;border-radius:0!important}.ptr .tx{min-width:0;padding-right:12px}.ptr .tx>span{display:block}.ptr .da{font-size:13.5px;font-weight:700;color:#087A4B}html:not(.light) .ptr .da{color:#F1D58A}.ptr .na{font-size:21px;font-weight:600;margin:2px 0;line-height:1.25}.ptr .th{font-size:15px;line-height:1.35;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ptr .kl{display:none}
  @media(min-width:768px) and (max-width:1180px){.ptr .gr{display:none}.ptr .kl{display:inline}}
  @media(max-width:767px){.ptb96{display:block}.ptb96 .pth{min-height:0;height:384px}.ptb96 .pth>img,.ptb96 .pth>.in{width:100%;object-position:50% 18%}.ptb96 .pth>img.nchristopher{object-position:50% 12%}.ptb96 .pth:after{background:linear-gradient(180deg,transparent 30%,rgba(7,13,24,.95) 76%)}.ptb96 .pth .tx{left:18px;right:18px;bottom:18px;width:auto}.pth .da{font-size:14px}.pth .na{font-size:29px;margin:3px 0 4px}.pth .th{font-size:17px;margin-bottom:14px}.pth .kn button{flex:1 1 0;min-width:0;padding:11px 8px}
    .ptb96 .ptr{grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:10px}.ptb96 .ptr>button{position:relative;display:block;height:182px;border-radius:14px;color:#fff;background:#0A1322}.ptr>button>img,.ptr>button>.in{position:absolute;inset:0;width:100%;height:100%}.ptr>button:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 24%,rgba(7,13,24,.95) 70%)}.ptr .tx{position:absolute;z-index:2;left:10px;right:8px;bottom:10px;padding:0}.ptr .da,html:not(.light) .ptr .da{font-size:11.5px;color:#F1D58A}.ptr .na{font-size:16px;margin:1px 0 2px}.ptr .th{font-size:11.5px;line-height:1.28;color:#E3E9F1;-webkit-line-clamp:3}.ptr .gr{display:none}.ptr .kl{display:inline}}
  html:not(.light) .pk-ev{background:#1B2D48;border-color:#2C4163;padding-left:12px}html:not(.light) .pk-ev.motivation{box-shadow:inset 4px 0 0 #FF9C85}html:not(.light) .pk-ev.gast{box-shadow:inset 4px 0 0 #C3B0FF}html:not(.light) .pk-ev.vortrag{box-shadow:inset 4px 0 0 #E2BE66}html:not(.light) .pk-ev.live{outline:2px solid #3FCF8E}html:not(.light) .pk-tag.m{color:#FF9C85}html:not(.light) .pk-tag.g{color:#C3B0FF}html:not(.light) .pk-tag.v{color:#E2BE66}html:not(.light) .pk-legend span:nth-child(1) i{background:#E2BE66!important}html:not(.light) .pk-legend span:nth-child(2) i{background:#FF9C85!important}html:not(.light) .pk-legend span:nth-child(3) i{background:#C3B0FF!important}
  @media(max-width:767px){.h96p,.pf-set{display:none!important}html:not(.light) .pk-ev{padding-left:15px}html:not(.light) .pk-ev.motivation{box-shadow:inset 5px 0 0 #FF9C85}html:not(.light) .pk-ev.gast{box-shadow:inset 5px 0 0 #C3B0FF}html:not(.light) .pk-ev.vortrag{box-shadow:inset 5px 0 0 #E2BE66}.wa96{grid-template-columns:repeat(3,1fr);grid-auto-rows:calc((100vw - 6px)/3*.95);gap:3px;margin:14px -16px 0}.wa96>div{border-radius:0}.wa96 .t{padding:12px}.wa96 .t b{font-size:14px;line-height:1.3}.wa96 .g2.t b{font-size:21px}.chp96{margin-right:-16px;padding-right:16px}.chp96 button{padding:8px 14px}}
  .kl96{background:rgba(5,10,20,.62);display:grid;place-items:center}.kl96 .bl{position:relative;width:min(440px,calc(100vw - 32px));max-height:92vh;overflow-y:auto;background:rgb(var(--panel));border:1px solid rgb(var(--line));border-radius:20px;padding:24px;animation:kl96 .22s ease-out}.kl96 .zu{position:absolute;right:8px;top:8px;width:44px;height:44px}.kl96 .ko{display:flex;align-items:center;gap:16px;padding-right:22px}.kl96 .bi{width:60px;height:60px;border-radius:50%;overflow:hidden;flex:none}.kl96 .bi>*{width:100%!important;height:100%!important;object-fit:cover}.kl96 .ti{font-size:20px;font-weight:600;line-height:1.2;overflow-wrap:anywhere}.kl96 .wer{display:block}.kl96 .kl{display:none}
  .kl96 .kz{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid rgb(var(--line));border-radius:10px;padding:14px 16px;font-weight:600;margin-top:8px}.kl96 .kz:hover{border-color:#087A4B}.kl96 .hi{margin-top:16px;line-height:1.45}.kl96 .um{display:flex;background:rgb(var(--line) / .55);border-radius:11px;padding:4px;font-weight:600;font-size:14.5px;margin:18px 0 12px}.kl96 .um button{flex:1;padding:10px;border-radius:8px}.kl96 .um .an{background:#087A4B;color:#fff}.kl96 .pl{background:rgb(var(--bg));border:1px solid rgb(var(--line));border-radius:14px;padding:16px;margin-top:18px}.kl96 .pl p{margin-top:6px;line-height:1.5}@keyframes kl96{from{opacity:0;transform:translateY(14px)}}.kl96.ru .bl{animation:none}
  @media(max-width:767px){.kl96{place-items:end center}.kl96 .bl{width:100%;border-radius:28px 28px 0 0;border-width:1px 0 0;padding:18px 20px calc(24px + env(safe-area-inset-bottom));animation-name:kl96h}.kl96 .zu{display:none}.kl96 .bi{width:56px;height:56px}.kl96 .ko{padding-right:0}.kl96 .wer{display:inline}.kl96 .gr{display:none}.kl96 .kl{display:inline}.kl96 .wer:after{content:", "}@keyframes kl96h{from{transform:translateY(60%)}}}
  @media(prefers-reduced-motion:reduce){.sl96,.kl96 .bl,.wa96.lad>div{transition:none!important;animation:none!important}}
  </style>`);
})();

/* ===== r99 · Profile: fremde Profile im selben Aufbau wie das eigene (ohne Rahmen). Kopf überall gleich: Rang als Wort vor dem Namen,
   darunter Follower und gefolgt, dann Punkte und rechts daneben die Bewertungen. Partnerprofile bleiben, wie sie sind ===== */
(function(){
  if(window.APLUS_R99||typeof PAGES!=='object'||!window.APLUS_rvLine) return; window.APLUS_R99=1;
  const ende=(h,i)=>{ const re=/<div\b|<\/div>/g; re.lastIndex=i; let n=0,m; while((m=re.exec(h))){ n+=m[0]==='</div>'?-1:1; if(!n) return re.lastIndex; } return -1; };
  const teil=(h,s)=>{ const a=h.indexOf(s), e=a<0?-1:ende(h,a); return e<0?[h,'']:[h.slice(0,a)+h.slice(e),h.slice(a,e)]; };
  const z=n=>(+n||0).toLocaleString('de-DE'), E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const zahl=(id,art,n,wort)=>`<span data-fl="${art}" data-mid="${+id}" role="button" tabindex="0" class="fl-cnt"><b>${z(n)}</b> ${wort}</span>`;
  /* Folgen und Nachricht als runde Knöpfe mit Symbol, Teilen nur als Symbol. Wer schon folgt, sieht den hellen Knopf */
  const sym=d=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC={plus:sym('<circle cx="10" cy="8" r="4"/><path d="M3 20c.6-4 3.3-6 7-6 1.6 0 3 .4 4.1 1.1M18.5 14v6M15.5 17h6"/>'),ok:sym('<circle cx="10" cy="8" r="4"/><path d="M3 20c.6-4 3.3-6 7-6 1.3 0 2.5.25 3.5.75M15.5 18l2 2 4-4.5"/>'),chat:sym('<path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.5a8 8 0 1 1 15.1-4z"/>'),teil:sym('<path d="M12 15V4M8 7.5l4-4 4 4M5 12.5V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-5.5"/>')};
  function knoepfe(h,p){ const s='<div class="grid grid-cols-3 gap-2 mt-5">', a=h.indexOf(s), e=a<0?-1:ende(h,a); if(e<0||h.slice(a,e).indexOf('id="mmBtn"')<0) return h; const id=+p.id, an=!!p.folge;
    return h.slice(0,a)+`<div class="k99b mt-5"><button type="button" id="mmBtn" class="${an?'an':''}" aria-pressed="${an}" onclick="mpFollow(${id},this)">${an?IC.ok+'Gefolgt':IC.plus+'Folgen'}</button><button type="button" onclick="startChat(${id},this)">${IC.chat}Nachricht</button><button type="button" class="k99t" aria-label="Profil teilen" title="Profil teilen" onclick="shareAny('m',${id})">${IC.teil}</button></div>`+h.slice(e); }
  function kopf(o){ const k=RANKS.indexOf(o.rang)+1;
    return `<div class="k99n text-xl">${k?`<span class="rkb r${k}" title="Rang ${k} von 5: ${o.rang}"><span class="t">${o.rang}</span></span>`:''}${nameRank(E(o.name),null,null,o.id)}</div>
      <div class="k99z text-sm">${zahl(o.id,'follower',o.fo,'Follower')}${zahl(o.id,'gefolgt',o.ge,'gefolgt')}<span><b>${z(o.pu)}</b> Punkte</span>${APLUS_rvLine(+o.id,!!o.eigen)}</div>`; }
  document.head.insertAdjacentHTML('beforeend',`<style id="r99css">
    .k99n{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 7px;line-height:1.3}.k99n .rkb{font-size:1em;line-height:inherit}.k99n>span{min-width:0;overflow-wrap:anywhere}
    /* Große Zahlen mit Beschriftung darunter, Bewertung im selben Stil. Handy: Reihe über die ganze Breite unter Bild und Name. PC: Reihe neben dem Bild mit feinen Linien */
    .k99k{display:grid!important;grid-template-columns:auto minmax(0,1fr);row-gap:20px!important}.k99k>.flex-1{display:contents}.k99k .k99n{font-size:22px}
    .k99z{grid-column:1/-1;display:flex;justify-content:space-between;margin:0!important;white-space:nowrap}
    .k99z>*{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;margin:0;border-radius:3px;font-size:12px;line-height:1.35;color:rgb(var(--fg) / .68)}
    .k99z>*>b,.k99z .rvgr>b{display:flex;align-items:center;gap:4px;min-height:23px;font-size:18px;line-height:1.25;font-weight:700;color:rgb(var(--fg));font-variant-numeric:tabular-nums}
    .k99z .rv-chip{display:block;padding:0;border:0;border-radius:3px;font-size:inherit;line-height:inherit;text-align:left;color:inherit}.k99z .rvkl{display:none}.k99z .rvgr{display:block}.k99z .rvgr .ci{width:.85em;height:.85em;margin:0;color:#E0A82E}
    .k99z .rv-chip:hover .rvgr>span,.k99z .fl-cnt:hover{text-decoration:underline;text-underline-offset:3px}.k99z .rv-chip:focus-visible{outline:2px solid #087A4B;outline-offset:4px}
    @media (min-width:768px){.k99k{display:flex!important}.k99k>.flex-1{display:block}.k99k .k99n{font-size:24px}
      .k99z{justify-content:flex-start;align-items:stretch;margin-top:16px!important}.k99z>*{padding:0 26px;border-radius:0;border-left:1px solid rgb(var(--fg) / .14);font-size:13px}.k99z>*:first-child{padding-left:0;border-left:0}.k99z .rv-row{padding-right:0}
      .k99z>*>b,.k99z .rvgr>b{gap:5px;min-height:25px;font-size:20px}}
    @media (min-width:768px) and (max-width:900px){.k99z>*{padding:0 16px}}
    .k99b{display:flex;gap:8px;max-width:480px}.k99b button{flex:1 1 0;min-width:0;height:46px;padding:0 10px;border:0;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:600;line-height:1;white-space:nowrap;color:rgb(var(--fg));background:rgb(var(--fg) / .07);transition:background-color .15s,transform .15s}
    .k99b svg{flex:none}.k99b .k99t{flex:0 0 46px;padding:0}.k99b #mmBtn{background:#087A4B;color:#fff}.k99b #mmBtn.an{background:rgba(8,122,75,.12);color:#087A4B}html:not(.light) .k99b #mmBtn.an{background:rgba(76,195,138,.16);color:#5FD39B}
    .k99b button:active{transform:scale(.97)}.k99b button:disabled{opacity:.6}.k99b button:focus-visible{outline:2px solid #087A4B;outline-offset:2px}
    @media (hover:hover){.k99b button:hover{background:rgb(var(--fg) / .12)}.k99b #mmBtn:hover{background:#066B41}.k99b #mmBtn.an:hover{background:rgba(8,122,75,.18)}}
    @media (prefers-reduced-motion:reduce){.k99b button{transition:none}.k99b button:active{transform:none}}
    @media (max-width:374px){.k99z>*{font-size:11.5px}.k99z>*>b,.k99z .rvgr>b{font-size:16px}.k99k{column-gap:12px!important}.k99k .sk{--s:92px!important}}
  </style>`);

  /* Follower-Zahl nach „Folgen“ neu zeichnen, sobald die Antwort da ist */
  if(typeof mpFollow==='function'){ const _mf=mpFollow; mpFollow=function(){ const p=S.mp&&S.mp.p, alt=p&&p.follower, r=_mf.apply(this,arguments); let i=0; const t=setInterval(()=>{ if(++i>240||!p||S.mp&&S.mp.p!==p) return clearInterval(t); if(p.follower!==alt){ clearInterval(t); if(route()==='mitglied') render(); } },25); return r; }; }

  const _mg=PAGES.mitglied; PAGES.mitglied=function(){ const h=_mg.apply(this,arguments);
    try{ const p=S.mp&&S.mp.p; if(typeof h!=='string'||!S.member||!p||p.partner_info) return h;
      const c0=h.indexOf('<div class="card p-5 md:p-6"'), c1=c0<0?-1:ende(h,c0); if(c1<0) return h;
      let innen=h.slice(h.indexOf('>',c0)+1,c1-6), kopfAlt, abz, tail=h.slice(c1).replace(/<\/div>\s*$/,'');
      [innen,kopfAlt]=teil(innen,'<div class="flex items-center gap-5">'); if(!kopfAlt) return h;
      [innen,abz]=teil(innen,'<div class="bm-row mt-4">'); [innen]=teil(innen,'<div id="rvrow'); innen=innen.replace(/<p class="text-xs text-muted mt-2">Dabei seit [\s\S]*?<\/p>/,'');
      const bild=kopfAlt.slice(kopfAlt.indexOf('>')+1,kopfAlt.indexOf('<div class="min-w-0">')).replace('--s:96px','--s:112px');
      const m=innen.indexOf('<button class="text-[11px] text-muted mt-3" onclick="fReport('), melden=m<0?'':innen.slice(m); if(m>=0) innen=innen.slice(0,m);
      return h.slice(0,c0).replace('max-w-2xl','max-w-3xl')+`<div class="flex items-center gap-5 k99k"><div class="relative shrink-0">${bild}</div><div class="flex-1 min-w-0">${kopf({id:p.id,name:String(p.name||'').split(' ')[0],rang:RANKS[(p.rang||1)-1],fo:p.follower,ge:p.gefolgt,pu:p.punkte})}</div></div>`
        +knoepfe(innen,p)
        +(abz?`<div class="mt-7"><p class="text-xs uppercase tracking-wider text-muted mb-3">Abzeichen und Medaillen</p>${abz.replace('bm-row mt-4','bm-row')}</div>`:'')
        +tail+(melden?`<div class="mt-6">${melden}</div>`:'')+'</div>';
    }catch(e){ return h; } };

  const _pr=PAGES.profile; PAGES.profile=function(){ const h=_pr.apply(this,arguments);
    try{ const m=S.member; if(typeof h!=='string'||!m||m.partner) return h;
      const s='<div class="flex-1 space-y-2 min-w-0">', a=h.indexOf(s), e=a<0?-1:ende(h,a); if(e<0) return h;
      return h.slice(0,a).replace(/<div class="flex items-center gap-5">(?![\s\S]*<div class="flex items-center gap-5">)/,'<div class="flex items-center gap-5 k99k">')+s+kopf({id:m.id,name:ME.name,rang:ME.rank,fo:ME.followers,ge:ME.following,pu:S.pt?S.pt.punkte:m.punkte,eigen:1})+'</div>'+h.slice(e);
    }catch(e){ return h; } };
})();

/* ===== r98 · „Dein Moment“ rutscht am PC nicht mehr links aus der Moments-Leiste ===== */
document.head.insertAdjacentHTML('beforeend','<style>#strow>div{scroll-snap-align:start}</style>');

/* ===== r98 · Demo wie die echte App: „David“ ist als Beispiel-Mitglied angemeldet (Nachrichten, Posten, Profil, Einstellungen,
   Mitteilungen, Mitgliederprofile, Forum, Moments). Alle Inhalte sind die bisherigen Demo-Inhalte. Nichts geht an die Datenbank.
   Läuft nur mit ?demo=1, die echte App bleibt unberührt ===== */
if(window.CH_DEMO) (function(){
  if(window.APLUS_R98||typeof rpc!=='function'||typeof PAGES!=='object'||!window.APLUS_DP) return; window.APLUS_R98=1;
  const $=id=>document.getElementById(id), {DP,MED,PKT,rangVon}=APLUS_DP, ICH=499, NAMEN=Object.keys(DP), STD=36e5;
  const idVon=n=>n===ME.name?ICH:NAMEN.includes(n)?500+NAMEN.indexOf(n):null, nameVon=i=>+i===ICH?ME.name:NAMEN[+i-500]||null;
  const AV=n=>n==='Salesplace'?null:(typeof DEMO_AV==='object'&&DEMO_AV[n])||(PROFIL.includes(n)?`assets/app/profil/${n.toLowerCase()}.jpg`:null);
  const rg=r=>Math.max(1,RANKS.indexOf(r)+1), vor=h=>new Date(Date.now()-h*STD).toISOString(), ok=x=>Object.assign({ok:true},x||{});
  const BEW={anzahl:REVIEWS.reduce((s,g)=>s+g.n,0),schnitt:ME.rating||4.9}; ME.rating=null;
  const BEW_L=[['','Top Closer, sehr strukturiert!',5],...REVIEWS.flatMap(g=>g.list)].map((x,i)=>({id:i+1,sterne:x[2],text:x[1],at:new Date(Date.now()-(2+i*120)*STD).toISOString()}));
  const STREAK=47, MPKT=[15400,1980];
  const DM={id:ICH,name:ME.name,email:'',rolle:ME.role,abo:'premium',status:'aktiv',rang:rg(ME.rank),punkte:MPKT[0],erfahrung:ME.years,land:ME.country,sprachen:ME.langs,bio:ME.bio,follower:ME.followers,gefolgt:ME.following,avatar_url:AV(ME.name),abzeichen:ME.badges.slice(),partner:null};
  S.avatar=DM.avatar_url;

  /* ---------- Angemeldet: auf den Mitglieder-Seiten und in der Leiste. Feed, Suche, Partner und Vorteile bleiben wie bisher ---------- */
  const MITGL=['messages','create','profile','einstellungen','notifications','mitglied','forum']; let zwang=null;
  const an=()=>zwang!==null?zwang===true:(!!S.sv||MITGL.includes(route()));
  const wert=(k,get)=>Object.defineProperty(S,k,{configurable:true,enumerable:true,get,set(){}});
  const mit=(z,f)=>{ const a=zwang; zwang=z; try{ return f(); } finally{ zwang=a; } };
  ['feed','search','partner','markt','vorteile','live'].forEach(r=>{ const f=PAGES[r]; if(typeof f==='function') PAGES[r]=function(){ return mit(false,()=>f.apply(this,arguments)); }; });
  { const f=shell; shell=function(c){ return mit(true,()=>f.call(this,c)); }; }
  S.abAt=Date.now()+9e9; S._mDone=true; S.unread=3;
  wert('member',()=>an()?DM:null); wert('user',()=>an()||zwang==='lokal'||(zwang===null&&route()==='jobs'));
  /* Battle und Kommentare im Feed: mitmachen klappt, bleibt aber nur in diesem Gerät */
  const lok=f=>typeof f==='function'?function(){ return mit('lokal',()=>f.apply(this,arguments)); }:f;
  { const f=battleCard; battleCard=lok(function(){ const b=bState(); if(b&&!S._bt98){ S._bt98=1; S.bt54K=b.phase+b.i; S.bt54Open=1; } return f.apply(this,arguments); }); }
  bRedraw=lok(bRedraw); bSend=lok(bSend); bLike=lok(bLike); bVote=lok(bVote); { const f=commentsP, l=lok(f); commentsP=function(id){ return (id>=1e6?f:l).apply(this,arguments); }; }
  dropSes=function(){}; doLogout=function(){ go('login'); }; openChat=function(){ go('messages'); };

  const SER=mit(false,()=>Object.fromEntries(NAMEN.map(n=>[n,streakOf(n)]))); S.skMap=Object.assign({},S.skMap,SER,{[ME.name]:STREAK});   // Tage-Serien der Beispiel-Mitglieder

  /* ---------- Hinweis, wenn etwas ein eigenes Konto braucht ---------- */
  let hinAt=0, knopf=null;
  const merk=b=>{ if(b&&!b.closest('#dh98')&&!b.disabled) knopf={b,h:b.innerHTML}; };
  document.addEventListener('click',e=>merk(e.target.closest&&e.target.closest('button')),true); document.addEventListener('submit',e=>merk(e.submitter||e.target.querySelector('button:not([type=button])')),true);
  const zu=()=>{ const o=$('dh98'); if(o) o.remove(); const m=$('pcMsg'); if(m) m.remove(); document.removeEventListener('keydown',esc98); };
  const esc98=e=>{ if(e.key==='Escape') APLUS_dh98Zu(); };
  function hinweis(){ hinAt=Date.now(); if($('dh98')) return;
    document.body.insertAdjacentHTML('beforeend',`<div id="dh98" onclick="if(event.target===this)APLUS_dh98Zu()"><div class="card" role="dialog" aria-modal="true" aria-labelledby="dh98t"><p class="font-serif" id="dh98t">Das geht mit deinem Konto</p>
      <p class="text-sm text-muted">In der Demo wird nichts veröffentlicht, verschickt oder gespeichert. Mit deinem eigenen Konto funktioniert es genau so, wie du es hier siehst.</p>
      <a href="/#vertrag" target="_top" onclick="return APLUS_dh98Los()" class="btn-gold block text-center w-full">Jetzt kostenlos registrieren</a><button type="button" class="btn-ghost w-full" onclick="APLUS_dh98Zu()">Weiter ausprobieren</button></div></div>`);
    document.addEventListener('keydown',esc98); $('dh98').querySelector('button').focus({preventScroll:true}); }
  window.APLUS_dh98Zu=()=>{ zu(); if(knopf&&knopf.b.isConnected&&knopf.b.disabled){ knopf.b.disabled=false; knopf.b.innerHTML=knopf.h; } };
  window.APLUS_dh98Los=()=>{ try{ const v=parent!==window&&parent.document.getElementById('vertrag'); if(v){ zu(); v.scrollIntoView({behavior:'smooth'}); return false; } }catch(e){} return true; };
  { const a=window.alert.bind(window); window.alert=t=>{ if(Date.now()-hinAt>1500) a(t); }; }
  document.head.insertAdjacentHTML('beforeend',`<style id="r98css">#dh98{position:fixed;inset:0;z-index:2147483000;background:rgba(4,8,14,.6);display:flex;align-items:center;justify-content:center;padding:20px}#dh98>.card{width:100%;max-width:360px;padding:22px}#dh98t{font-size:23px;line-height:1.2}#dh98 .text-sm{margin:10px 0 18px;line-height:1.55}#dh98 .btn-gold{padding:13px 16px}#dh98 .btn-ghost{margin-top:10px;padding:12px 16px}</style>`);
  /* Seiten außerhalb der Demo (Kündigen, Widerruf) nicht im Demo-Handy öffnen */
  document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href^="/kuendigen"],a[href^="/widerrufen"]'); if(a){ e.preventDefault(); e.stopPropagation(); hinweis(); } },true);

  /* ---------- Daten: bisherige Demo-Inhalte im Format der echten App ---------- */
  const person=n=>({member_id:idVon(n),name:n,rang:n===ME.name?DM.rang:rg(rangVon(n)),avatar_url:AV(n)});
  const roh=(p,i)=>({id:+p.id,...person(p.a),kategorie:p.k,text:String(p.t||'').replace(/<br\s*\/?>/g,'\n').replace(/<[^>]*>/g,''),media_url:p.img||null,media_typ:p.img?'bild':null,medien:p.imgs?p.imgs.slice(1):null,thumb_url:null,created_at:vor(5+i*9),im_profil:true,highlight:false,vorlage:p.img?null:'papier',likes:+p.l||0,kommentare:(p.cm||[]).length,liked:false,folge:false,mine:p.a===ME.name,streak:p.a===ME.name?STREAK:SER[p.a]||0});
  const alle=()=>POSTS.filter(p=>!p.ad&&p.vid==null&&p.a&&p.a!=='Salesplace').map(roh), beitraege=mid=>alle().filter(p=>p.member_id===+mid);
  const FOLGE={}, KOM={}, kom=pid=>KOM[pid]||(KOM[pid]=((POSTS.find(p=>+p.id===+pid)||{}).cm||[]).map((c,i)=>({id:pid*100+i,post_id:pid,...person(c[0]),rang:rg(c[1]),text:c[2],created_at:vor(4-i),mine:c[0]===ME.name,parent_id:null,likes:0,liked:false})));
  function profil(mid){ const n=nameVon(mid); if(!n||n===ME.name) return n?{...DM,streak:STREAK,punkte_monat:MPKT[1],beitraege:beitraege(ICH).length,medaillen:ME.medals}:null;
    const [rolle,jahre,land,bio,fo,ge,bad]=DP[n], r=rangVon(n), [pg,pm]=PKT[r]||PKT.Starter;
    return {id:+mid,name:n,rolle,erfahrung:jahre||null,land,sprachen:'DE'+(jahre>2?', EN':''),bio,rang:rg(r),avatar_url:AV(n),follower:fo+(FOLGE[mid]?1:0),gefolgt:ge,beitraege:beitraege(mid).length,abzeichen:bad,medaillen:MED[n]||[],dabei_seit:'2026-12-01',streak:SER[n]||0,punkte:pg,punkte_monat:pm,folge:!!FOLGE[mid]}; }
  const kurz=n=>({id:idVon(n),member_id:idVon(n),name:n,rang:n===ME.name?DM.rang:rg(rangVon(n)),rolle:n===ME.name?DM.rolle:DP[n][0],avatar_url:AV(n),folge:!!FOLGE[idVon(n)],ich:n===ME.name});

  let nr=9000; const N=(h,mine,text,gelesen=true)=>({id:++nr,mine,text,created_at:vor(h),gelesen,zurueckgerufen:false,media_pfad:null,media_typ:null});
  const CH={ m1:{n:'Lena',un:1,l:[N(27,true,'Kleiner Tipp für dein nächstes Closing: Nach dem Preis drei Sekunden nichts sagen.'),N(26.8,false,'Das probiere ich morgen direkt aus.'),N(1.2,false,'Danke für den Tipp mit der Pause!')]},
    a2:{firma:'Auftraggeber #A-2041',job:'High-Ticket Closer (Remote)',un:0,l:[N(29,false,'Kontakt freigeschaltet ✓ – Lass uns Dienstag telefonieren.'),N(28.5,true,'Sehr gern. Passt dir 10 Uhr?')]},
    m3:{n:'Jonas',un:1,l:[N(50,false,'Lust auf ein Testgespräch?')]} };
  const letzte=c=>{ const m=c.l[c.l.length-1]; return m?{text:m.text,typ:m.media_typ,mine:m.mine,zurueck:m.zurueckgerufen}:null; }, am=c=>c.l.length?c.l[c.l.length-1].created_at:new Date().toISOString();
  const lesen=k=>{ const c=CH[k]; if(!c) return []; c.un=0; return c.l.map(m=>({...m})); };
  const schreib=(k,t,mp,mt)=>{ const c=CH[k]; if(!c) return {ok:false}; c.l.push(Object.assign(N(0,true,t||'',false),{media_pfad:mp||null,media_typ:mt||null})); return ok(); };
  cSendMedia=async function(blob,typ){ const k=S.cur, p='demo/'+(++nr); S.surl[p]=URL.createObjectURL(blob); schreib(k,'',p,typ); S.cerr=''; await convLoad(); chatsLoad(); };

  const FO={}; let fnr=100;
  const forum=cat=>FO[cat]||(FO[cat]=FTHREADS.filter(t=>t.cat===cat).map((t,i)=>({id:++fnr,titel:t.q,text:t.t,kategorie:cat,unterthema:null,...person(t.a),rang:rg(t.r),mine:t.a===ME.name,created_at:vor(6+i*21),antworten:(FANS[cat+'|'+t.q]||[]).map((a,j)=>({id:++fnr,parent_id:null,...person(a.a),rang:rg(a.r),text:a.t,created_at:vor(5+i*21-j),hilfreich:[7,4,3,2][j]||1,ich_hilfreich:false,beste:false,mine:a.a===ME.name}))})));
  const antwort=id=>{ for(const c in FO) for(const t of FO[c]){ const a=t.antworten.find(x=>x.id===+id); if(a) return {t,a}; } return null; }, frage=id=>{ for(const c in FO){ const t=FO[c].find(x=>x.id===+id); if(t) return t; } return null; };
  const neuA=(t,text,parent)=>{ t.antworten.push({id:++fnr,parent_id:parent||null,...person(ME.name),text,created_at:new Date().toISOString(),hilfreich:0,ich_hilfreich:false,beste:false,mine:true}); return ok(); };

  const von=n=>({von:idVon(n),von_name:n,von_bild:AV(n)}), MT=[
    {id:1,typ:'like',text:'Lena hat dir einen Superlike gegeben.',link:'profile',gelesen:false,created_at:vor(.4),...von('Lena')},
    {id:2,typ:'bewertung',text:'⭐ Du hast eine neue Bewertung bekommen: „Top Closer, sehr strukturiert!“',link:'profile',gelesen:false,created_at:vor(2)},
    {id:3,typ:'erfolg',text:'Neue Medaille: Kommentator!',link:'profile',gelesen:false,created_at:vor(5)},
    {id:4,typ:'kommentar',text:'Jonas hat deinen Beitrag kommentiert: „Stark! Womit habt ihr angefangen?“',link:'profile',gelesen:true,created_at:vor(9),...von('Jonas')},
    {id:5,typ:'bewerbung',text:'Ist der Job „High-Ticket Closer“ zustande gekommen?',link:'jobs',gelesen:true,created_at:vor(26)},
    {id:6,typ:'folgen',text:'Sofia folgt dir jetzt.',link:'mitglied:'+idVon('Sofia'),gelesen:true,created_at:vor(31),...von('Sofia')}];
  const NW=[['ausweis',null,null,1],['lebenslauf',null,null,2],['abrechnung','Geprüft für 12 Monate',12,3],['highticket','High-Ticket-Abschluss ab 5.000 €',null,4],['zertifikat','Ausbildungszertifikat',null,5]].map(([art,titel,monate,i])=>({id:700+i,art:art in PROOF_ART||art==='ausweis'||art==='lebenslauf'?art:Object.keys(PROOF_ART).find(k=>new RegExp(art==='highticket'?'High':'ertifikat','i').test(PROOF_ART[k]))||art,titel,monate,status:'bestaetigt',datei_url:art==='ausweis'?null:'demo',sichtbar:true,vorschau_url:null,created_at:'2026-12-0'+(i+1)+'T10:00:00Z',geprueft_at:'2026-12-0'+(i+2)+'T10:00:00Z'}));

  const A={
    member_ich:()=>({...DM}), chats_laden:()=>({chats:Object.entries(CH).filter(([k])=>k[0]==='m').map(([k,c])=>({id:+k.slice(1),member_id:idVon(c.n),name:c.n,avatar_url:AV(c.n),rang:rg(rangVon(c.n)),letzte:letzte(c),last_at:am(c),ungelesen:c.un})),partner:[]}),
    kandidat_postfach:()=>Object.entries(CH).filter(([k])=>k[0]==='a').map(([k,c])=>({id:+k.slice(1),firma:c.firma,job:c.job,letzte:letzte(c),last_at:am(c),ungelesen:c.un})),
    nachrichten_laden:b=>lesen('m'+b.p_chat), kandidat_nachrichten_laden:b=>lesen('a'+b.p_bewerbung), nachricht_senden:b=>schreib('m'+b.p_chat,b.p_text,b.p_media_pfad,b.p_media_typ), kandidat_nachricht_senden:b=>schreib('a'+b.p_bewerbung,b.p_text),
    nachricht_zurueckrufen:b=>{ for(const k in CH){ const m=CH[k].l.find(x=>x.id===b.p_id); if(m){ m.zurueckgerufen=true; m.media_pfad=null; } } return ok(); },
    chat_starten:b=>{ const n=nameVon(b.p_member); if(!n) return {ok:false}; let k=Object.keys(CH).find(x=>CH[x].n===n); if(!k){ k='m'+(++nr); CH[k]={n,un:0,l:[]}; } return ok({chat:+k.slice(1)}); },
    nachrichten_ungelesen:()=>Object.values(CH).reduce((a,c)=>a+c.un,0),
    mitteilungen_laden:()=>MT.map(x=>({...x})), mitteilungen_gelesen:()=>{ MT.forEach(x=>{ x.gelesen=true; }); return ok(); }, mitteilungen_ungelesen:()=>MT.filter(x=>!x.gelesen).length,
    feed_laden:b=>b.p_vor?[]:b.p_member?beitraege(b.p_member):alle(), highlights_laden:b=>beitraege(b.p_member).filter(p=>p.media_url).slice(0,3).map(p=>({...p,highlight:true})), profil_laden:b=>profil(b.p_member), post_laden:b=>alle().find(p=>p.id===+b.p_id)||null,
    kommentare_laden:b=>kom(b.p_post).map(x=>({...x})), kommentar_neu:b=>{ kom(b.p_post).push({id:++nr,post_id:b.p_post,...person(ME.name),text:b.p_text,created_at:new Date().toISOString(),mine:true,parent_id:null,likes:0,liked:false}); return ok(); },
    kommentar_antwort:b=>{ for(const p in KOM){ if(KOM[p].some(x=>x.id===b.p_kommentar)){ KOM[p].push({id:++nr,post_id:+p,...person(ME.name),text:b.p_text,created_at:new Date().toISOString(),mine:true,parent_id:b.p_kommentar,likes:0,liked:false}); } } return ok(); },
    folgen_umschalten:b=>{ const i=+b.p_member; FOLGE[i]=!FOLGE[i]; return ok({folge:FOLGE[i]}); },
    folgen_liste:b=>{ const ich=+b.p_member===ICH, q=String(b.p_q||'').toLowerCase(), p=profil(b.p_member)||{}, l=(ich?NAMEN:[ME.name,...NAMEN].filter(n=>idVon(n)!==+b.p_member)).filter((n,i)=>(b.p_art==='follower'?i%4!==3:i%4!==1)&&(!q||n.toLowerCase().includes(q))); return ok({anzahl:b.p_art==='follower'?p.follower:p.gefolgt,mehr:false,liste:l.map(kurz)}); },
    mitglieder_suchen:b=>{ const q=String(b.p_q||'').toLowerCase(); return NAMEN.filter(n=>n.toLowerCase().includes(q)).map(kurz); }, meine_kontakte:()=>NAMEN.slice(0,8).map(kurz), kontakt_vorschlaege:()=>ok({liste:[],karten:[],sichtbar:true}),
    bewertungen_laden:b=>+b.p_member===ICH?{...BEW,meine:null,liste:BEW_L.map(x=>({...x}))}:(x=>x?{anzahl:x[1],schnitt:x[0],meine:null,liste:[5,5,4,5].map((st,i)=>({id:900+i,sterne:st,text:null,at:vor(60+i*130)}))}:{anzahl:0,liste:[]})({Lena:[4.8,9],Tobias:[4.7,11],Stefan:[4.9,7]}[nameVon(b.p_member)]),
    mein_punktestand:()=>({punkte:MPKT[0],punkte_monat:MPKT[1],naechster:16500,gutschein_punkte:1500,gutscheine:[{id:1,status:'offen',gueltig_bis:new Date(Date.now()+60*864e5).toISOString()}],medaillen:ME.medals,verlauf:[{t:'Kommentator-Medaille',p:50},{t:'Beitrag veröffentlicht',p:10},{t:'Antwort im Forum war hilfreich',p:5}]}),
    streak_ping:()=>ok({streak:STREAK,heute:900,best:STREAK}), forum_zaehlen:()=>FCATS.flatMap(g=>g[1].map(c=>c[1])).reduce((o,c)=>(o[c]=forum(c).length,o),{}), forum_laden:b=>forum(b.p_kat).map(t=>({...t,antworten:t.antworten.map(a=>({...a}))})),
    forum_frage_neu:b=>{ const l=forum(b.p_kat), t={id:++fnr,titel:b.p_titel,text:b.p_text||'',kategorie:b.p_kat,unterthema:null,...person(ME.name),mine:true,created_at:new Date().toISOString(),antworten:[]}; l.unshift(t); return ok({id:t.id}); },
    forum_antwort_neu:b=>{ const t=frage(b.p_frage); return t?neuA(t,b.p_text):{ok:false}; }, forum_antwort_auf:b=>{ const x=antwort(b.p_antwort||b.p_parent); return x?neuA(x.t,b.p_text,x.a.parent_id||x.a.id):{ok:false}; },
    forum_hilfreich_umschalten:b=>{ const x=antwort(b.p_antwort); if(!x||x.a.mine) return {ok:false}; x.a.ich_hilfreich=!x.a.ich_hilfreich; x.a.hilfreich+=x.a.ich_hilfreich?1:-1; return ok(); }, forum_frage_info:b=>{ const t=frage(b.p_id); return t?{id:t.id,titel:t.titel,kategorie:t.kategorie}:null; }, forum_challenge_fragen:()=>({}),
    forum_antwort_loeschen:b=>{ const x=antwort(b.p_antwort||b.p_id); if(x) x.t.antworten=x.t.antworten.filter(a=>a!==x.a&&a.parent_id!==x.a.id); return ok(); },
    meine_nachweise:()=>NW.map(x=>({...x})), blockiert_liste:()=>[], meine_tickets:()=>[], werben_status:()=>({geworben:2,reif:0,offen:2,anforderungen:[]}), partner_code_stand:()=>ok(), mein_geschenk_call:()=>ok(), abzeichen_offen:()=>[], mein_teilen_status:()=>({abzeichen:{},medaillen:{}}), meine_geteilten_medaillen:()=>[], ausbilder_namen:()=>[], verifizierte_ids:()=>[ICH,...NAMEN.filter(n=>DP[n][6].includes('Verified')).map(idVon)],
    mitgliedschaft:()=>ok({abo:'premium',bewerbungen:1,limit:10,neu_ab:new Date(Date.now()+18*864e5).toISOString(),vertrag:{plan:'premium',preis:9.99,preis_monat:9.99,zahlweise:'monatlich',status:'active',bis:new Date(Date.now()+18*864e5).toISOString()}}),
    stories_laden:()=>S.st||[], post_supers:()=>[], superlikes_neu:()=>ok({frei:true,neu:[]}), profil_ort:()=>({}), markt_liste:()=>[], meine_angebote:()=>[], meine_bewerbungen:()=>({liste:[]}),
    profil_speichern:b=>{ const p=b.p_daten||b; if(typeof p.p_bio==='string'||typeof p.bio==='string') DM.bio=ME.bio=p.p_bio??p.bio; return ok(); }, feed_einst_speichern:b=>ok({einst:b.p_einst}) };
  const STILL=/^(spotlight_festhalten|challenge_gefeiert|forum_unterthema_setzen|push_key|post_meta_setzen|story_gesehen_setzen|story_like|story_superlike|post_like|post_superlike|posts_gesehen|thema_signal|push_prefs_speichern|superlikes_gesehen|abzeichen_gesehen_setzen|feed_gezeigt_setzen|job_abos_speichern|challenge_klick|geschenk_call_gesehen|partner_abzeichen_zeigen)$/;
  const LESEN=/(_laden|_status|_liste|_offen|_aktuell|_meine|_info|_daten|_extras|_beliebt|_heute|_vorschau|^live_|^partner_liste|^mein_|^meine_|^is_|^analyse_|^forum_z|^gluecksrad_status|^suche_)/;
  { const _r=rpc; rpc=async function(fn,b){
      if(fn==='live_kalender'||fn==='partner_liste') return _r.apply(this,arguments);
      const f=Object.prototype.hasOwnProperty.call(A,fn)&&A[fn]; if(f) return f(b||{});
      if(STILL.test(fn)) return ok(fn==='post_like'?{liked:!!S.liked[1e6+(+(b||{}).p_post)]}:{});
      if(!LESEN.test(fn)){ (window.__dh=window.__dh||[]).push(fn); hinweis(); return new Promise(()=>{}); }
      throw new Error('Demo'); }; }
  cfPost=sfPost=async function(){ hinweis(); }; applyJob=function(){ hinweis(); };
  if(typeof APLUS_n88Gross==='function') window.APLUS_n88Gross=hinweis; cvSend=nwSend=awOpen=function(i){ if(i&&'value' in i) i.value=''; hinweis(); }; nwDel=function(){ hinweis(); };
  if(typeof APLUS_mgPortal==='function') window.APLUS_mgPortal=hinweis; window.APLUS_abKauf=async()=>hinweis(); askPush=function(){ hinweis(); };
  saveProfilDb=async function(){ return {ok:true}; };

  /* ---------- Profile: jedes Beispiel-Mitglied öffnet die echte Profilseite ---------- */
  window.APLUS_demoProfil=function(n){ const i=idVon(n); if(!i) return; try{ stopPlayer(); closeSheet(); }catch(e){} closeModal(); if(i===ICH) return go('profile'); S._noRestore=true; S.mpDemo=null; const da=route()==='mitglied'; openProfile(i); if(da) render(); };

  /* ---------- Moments: bisherige Demo-Moments im neuen Betrachter, dazu „Dein Moment“ ---------- */
  const EM={Marco:'🔥',Lena:'🏆',Amira:'🚀',Jonas:'📞',Sofia:'💎',Tobias:'⭐'}, VL=TPLS.map(t=>t.id);
  S.st=STORIES.filter(s=>!s.ad).map((s,i)=>({id:idVon(s.n),name:s.n,rang:rg(s.r),avatar_url:AV(s.n),ich:false,ungesehen:true,items:[{id:800+i,text:`${s.t.replace('Rang Elite','Rang Dealmaker')} ${EM[s.n]||''}`.trim(),media_url:null,media_typ:null,vorlage:VL[(i*3+1)%VL.length],farbe:i%6,created_at:new Date(Date.now()-(14+i*41)*6e4).toISOString(),gesehen:false,mein_like:null}]}));
  stLoad=async function(){};
  { const sr=storiesReal; storiesReal=function(){ return mit(true,()=>sr.apply(this,arguments)); }; storiesRow=function(){ return storiesReal(); }; }
  const _so=stOpen; openStory=function(i){ const s=STORIES[i], k=s?S.st.findIndex(g=>g.name===s.n):-1; if(k>=0) _so(k); }; closeStory=function(){ if(S.sv) stClose(); };
  Object.defineProperty(S,'story',{configurable:true,get:()=>S.sv||null,set(v){ if(!v&&S.sv) stClose(); }});

  /* Rundgang auf der Startseite steuert die Demo hierüber (eval ist durch die Sicherheitsregeln gesperrt) */
  window.APLUS_tour={thread:t=>{ S.thread=t||null; },auf:i=>openStory(i),zu:()=>closeStory()};

  ptLoad(); skPing(0); S.cl=A.chats_laden(); S.ka=A.kandidat_postfach(); S.unreadMsg=A.nachrichten_ungelesen(); S.fz=null; S.fl={}; S.fdb=null;
  try{ render(); }catch(e){}
})();
