/* Salesplace · öffentliche Teilen-Seite (WhatsApp-Links). Erzeugt von Claude outputs/Teilen-Seiten/teilen-bauen.py – nicht von Hand ändern. */
(function(){
const SB='https://bzcnqggwyfocpbkwqhsy.supabase.co', KEY='sb_publishable_97FHvL7dI_g9ueRVwfhE6A_qv07CJ6D';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const abEsc=esc;
const CHSeal=(function(){
const GOLD=(id)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7A5606"/><stop offset=".22" stop-color="#C99A2E"/><stop offset=".42" stop-color="#F4DF9C"/><stop offset=".58" stop-color="#D2A947"/><stop offset=".8" stop-color="#9C7110"/><stop offset="1" stop-color="#6E4D05"/></linearGradient>`;
const GOLD2=(id)=>`<linearGradient id="${id}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A6508"/><stop offset=".45" stop-color="#E9CB78"/><stop offset="1" stop-color="#7A5606"/></linearGradient>`;
function rosette(r1,r2,n){let d='';for(let i=0;i<n*2;i++){const a=Math.PI*i/n-Math.PI/2,r=i%2?r2:r1;d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(2)+' '+(50+r*Math.sin(a)).toFixed(2);}return d+'Z';}
function scallop(r,n,b){let d='';for(let i=0;i<n;i++){const a0=2*Math.PI*i/n,a1=2*Math.PI*(i+1)/n,am=(a0+a1)/2;const p=(a,R)=>(50+R*Math.cos(a)).toFixed(2)+' '+(50+R*Math.sin(a)).toFixed(2);d+=(i?'':'M'+p(a0,r))+' Q'+p(am,r+b)+' '+p(a1,r);}return d+'Z';}
function rays(r0,r1,n){let d='';for(let i=0;i<n;i++){const a=2*Math.PI*i/n;d+=`M${(50+r0*Math.cos(a)).toFixed(2)} ${(50+r0*Math.sin(a)).toFixed(2)}L${(50+r1*Math.cos(a)).toFixed(2)} ${(50+r1*Math.sin(a)).toFixed(2)}`;}return d;}
const ENG='#4A3403';      // Prägung dunkel
const HI='rgba(255,246,214,.75)'; // Lichtkante
const emb=(svg)=>`<g transform="translate(0 .35)" fill="${HI}" stroke="${HI}">${svg}</g><g fill="${ENG}" stroke="${ENG}">${svg}</g>`;

const leaf=(x,y,rot)=>`<ellipse cx="${x}" cy="${y}" rx="1.25" ry="3" transform="rotate(${rot} ${x} ${y})"/>`;
function laurel(side){let s=`<path d="M${(50+33*Math.cos(Math.PI/2+side*0.3)).toFixed(2)} ${(50+33*Math.sin(Math.PI/2+side*0.3)).toFixed(2)}A33 33 0 0 ${side>0?1:0} ${(50+33*Math.cos(Math.PI/2+side*1.62)).toFixed(2)} ${(50+33*Math.sin(Math.PI/2+side*1.62)).toFixed(2)}" fill="none" stroke-width=".5"/>`;for(let i=0;i<7;i++){const t=Math.PI/2+side*(0.42+i*0.19);const deg=t*180/Math.PI;for(const k of[-1,1]){const r=33+k*1.9,x=50+r*Math.cos(t),y=50+r*Math.sin(t);s+=`<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="1" ry="2.6" stroke="none" transform="rotate(${(deg+side*k*-38).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`;}}return s;}

// Linien-Icons aus app.html (viewBox 24)
// Edle Symbole (viewBox 24). Linien setzen ihre Stärke selbst, Text und Flächen sind gefüllt.
const L=(w,d)=>`<path fill="none" stroke-width="${w}" d="${d}"/>`;
const IC={
 nr1:`<text x="12.4" y="17.6" text-anchor="middle" font-family="Lora" font-style="italic" font-weight="600" font-size="14.5" stroke="none">Nº1</text>`,
 crown:L(1.25,'M4.2 17.4 3 8.2l4.8 4L12 5.3l4.2 6.9L21 8.2l-1.2 9.2z')+L(1.25,'M4.6 20.2h14.8')+`<circle cx="3" cy="7.5" r="1.15" stroke="none"/><circle cx="12" cy="4.4" r="1.15" stroke="none"/><circle cx="21" cy="7.5" r="1.15" stroke="none"/><path stroke="none" d="m12 13 1.3 1.6L12 16.2l-1.3-1.6z"/>`,
 key:`<g transform="rotate(-35 12 12)"><circle cx="6.2" cy="12" r="3.9" fill="none" stroke-width="1.15"/><circle cx="6.2" cy="12" r="1.6" fill="none" stroke-width=".75"/>`+L(1.15,'M10.1 12h11.6')+L(1.05,'M18.4 12v3.4M21.2 12v2.4')+L(.7,'M12 10.9v2.2M13.3 10.9v2.2')+`</g>`,
 shield:L(1.25,'M12 2.6 4.4 5.5v5.7c0 4.6 3.1 8.4 7.6 10.2 4.5-1.8 7.6-5.6 7.6-10.2V5.5z')+L(.55,'M12 4.5 6.2 6.7v4.5c0 3.7 2.4 6.8 5.8 8.2 3.4-1.4 5.8-4.5 5.8-8.2V6.7z')+L(1.5,'m8.7 11.7 2.3 2.4 4.4-4.7'),
 diamond:L(1.2,'M7 5h10l4 5-9 10.5L3 10z')+L(.65,'M3 10h18M9.5 5 8 10l4 10.5L16 10l-1.5-5M8 10l4-5 4 5'),
 cap:L(1.2,'M2 9.4 12 5l10 4.4-10 4.5z')+L(1.2,'M6.5 11.5v4.3c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.3')+L(.9,'M20 10.3v5')+`<path stroke="none" d="M19.05 15.1h1.9l.6 3.1h-3.1z"/>`,
 nib:L(1.2,'M12 21.6 6.6 12.3 9 4.2h6l2.4 8.1z')+L(.85,'M12 21.6v-8.2')+`<circle cx="12" cy="11.7" r="1.35" fill="none" stroke-width="1"/>`+L(.9,'M8.4 2.5h7.2'),
 sparkle:`<path stroke="none" d="M11 2.4c.6 5 2.8 7.2 7.8 7.8-5 .6-7.2 2.8-7.8 7.8-.6-5-2.8-7.2-7.8-7.8 5-.6 7.2-2.8 7.8-7.8z"/><path stroke="none" d="M18.6 15.2c.3 2.1 1.2 3 3.3 3.3-2.1.3-3 1.2-3.3 3.3-.3-2.1-1.2-3-3.3-3.3 2.1-.3 3-1.2 3.3-3.3z"/>`,
 letter:`<rect x="2.6" y="5.6" width="18.8" height="12.8" rx="1.2" fill="none" stroke-width="1.2"/>`+L(.9,'m3 6.2 9 6.9 9-6.9')+`<circle cx="12" cy="13.6" r="2.7" stroke="none"/><path fill="none" stroke-width=".9" d="m11 16.1-.9 3M13 16.1l.9 3"/>`,
 rocket:`<g transform="rotate(42 12 12)">`+L(1.2,'M12 2.5c2.7 1.9 3.6 5 3.4 8.2l-.2 4.9H8.8l-.2-4.9C8.4 7.5 9.3 4.4 12 2.5z')+`<circle cx="12" cy="8.9" r="1.75" fill="none" stroke-width="1"/>`+L(1.1,'M8.7 11.6 6 14.4v3l2.8-1.8M15.3 11.6l2.7 2.8v3l-2.8-1.8')+`<path stroke="none" d="M10.2 15.6h3.6l-.45 1.3h-2.7z"/><path stroke="none" d="M12 17.5c1.3 1.5 1.5 3.1 0 4.9-1.5-1.8-1.3-3.4 0-4.9z"/></g>`,
 flag:L(1.2,'M2.4 19.6 8.8 9.6l3.1 4.4 3-4.5 6.7 10.1z')+L(.7,'M6.9 12.6l1.9 1.3 1.6-1.3')+L(1,'M14.9 9.6V2.8')+`<path stroke="none" d="M15.3 2.9h5.2l-1.5 1.9 1.5 1.9h-5.2z"/>`,
 bulb:L(1.2,'M9.2 17.2h5.6M10.2 20h3.6M12 3.4a5.6 5.6 0 0 0-3.4 10.1c.6.5.9 1.1.9 1.8v1.9h5v-1.9c0-.7.3-1.3.9-1.8A5.6 5.6 0 0 0 12 3.4z')+L(.75,'M10.4 14.8l.8-4.6.8 1.2.8-1.2.8 4.6')
};
// Emaille je Gruppe
const EN={gold:null,ink:['#2A3B58','#0B1524'],green:['#16A36A','#05583A'],blue:['#2A44A8','#0C1A5C']};
const BADGES=[
 ['Mitgliedschaft',[
  ['dayone','Day One','DAY ONE','nr1','gold','Einer der ersten 250 Member'],
  ['gruender','Liftoff','LIFTOFF','rocket','gold','Plus oder Premium in der ersten Woche nach dem Start'],
  ['premium','Premium','PREMIUM','crown','gold','Aktives Premium-Abo'],
  ['partner','Partner','PARTNER','logo','gold','Einer der 5 Partner'],
  ['innercircle','Inner Circle','INNER CIRCLE','key','gold','Unterstützungsteam von Salesplace']]],
 ['Geprüft',[
  ['identitaet','Verified','VERIFIED','shield','green','Ausweis bestätigt'],
  ['highticket','High-Ticket','HIGH-TICKET','diamond','green','Abschluss ab 5.000 € nachgewiesen'],
  ['ausgebildet','Trained by …','TRAINED BY','cap','green','Absolvent eines Ausbilders']]],
 ['Leistung',[
  ['hired','Hired via Salesplace','HIRED VIA SALESPLACE','nib','blue','Erster Job über die Plattform'],
  ['spotlight','Spotlight','SPOTLIGHT','sparkle','blue','Top 3 nach Punkten in einem Monat']]],
 ['Community',[
  ['challenger','Challenger','CHALLENGER','flag','ink','Start-Challenge erfolgreich absolviert'],
  ['recruiter','Recruiter','RECRUITER','letter','ink','3 Member geworben'],
  ['helpinghand','Helping Hand','HELPING HAND','bulb','ink','Verbesserungsvorschlag angenommen']]]];

function poly(r,n,rot){let d='';for(let i=0;i<n;i++){const a=2*Math.PI*i/n+rot;d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(2)+' '+(50+r*Math.sin(a)).toFixed(2);}return d+'Z';}
// Form je Gruppe
const SHAPE={Mitgliedschaft:'round',Geprüft:'rosette',Leistung:'star',Community:'scallop'};
// Eleganter Strahlenkranz: 16 schmale Strahlen, die nur knapp hinter dem Ring hervortreten
function starRays(){let full='',half='';for(let i=0;i<48;i++){const a=Math.PI*i/24-Math.PI/2,L=i%2===0,tip=L?49.9:48,d=(L?2.4:1.7)*Math.PI/180,r0=44;
 const P=(ang,r)=>(50+r*Math.cos(ang)).toFixed(2)+' '+(50+r*Math.sin(ang)).toFixed(2);
 full+=`M${P(a-d,r0)}L${P(a,tip)}L${P(a+d,r0)}Z`; half+=`M${P(a,r0)}L${P(a,tip)}L${P(a+d,r0)}Z`;}return [full,half];}
function medal(b,u,shape){
 const [key,name,arc,icon,en]=b;
 const n=arc.length, fs0=n<=9?7.4:n<=12?6.4:n<=15?5.6:4.9, ls0=n<=9?1.5:n<=12?1:n<=15?.6:.4;
 const enamel=EN[en];
 const ST=shape==='star', RING=ST?42.2:43.8, D1=ST?29.6:30.5, D2=ST?27.2:28, K=ST?.95:1;
 const outer={
  round:`<circle cx="50" cy="50" r="49.5" fill="url(#ga${u})"/><path d="${scallop(46.2,60,1.3)}" fill="none" stroke="${ENG}" stroke-width=".35" opacity=".5"/>`,
  rosette:`<path d="${rosette(49.8,45.6,32)}" fill="url(#ga${u})"/><path d="${rosette(49.8,45.6,32)}" fill="none" stroke="${ENG}" stroke-width=".3" opacity=".5"/>`,
  octagon:`<path d="${poly(49.8,8,Math.PI/8)}" fill="url(#ga${u})"/><path d="${poly(46.6,8,Math.PI/8)}" fill="none" stroke="${ENG}" stroke-width=".45" opacity=".55"/><path d="${poly(49.8,8,Math.PI/8)}" fill="none" stroke="${ENG}" stroke-width=".4" opacity=".6"/>`,
  star:`<radialGradient id="bd${u}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFF3C8"/><stop offset=".45" stop-color="#D9AE4A"/><stop offset="1" stop-color="#6E4D05"/></radialGradient><circle cx="50" cy="50" r="46.6" fill="url(#ga${u})"/>${Array.from({length:40},(_,i)=>{const a=2*Math.PI*i/40;return `<circle cx="${(50+47.4*Math.cos(a)).toFixed(2)}" cy="${(50+47.4*Math.sin(a)).toFixed(2)}" r="2.35" fill="url(#bd${u})"/>`}).join('')}<circle cx="50" cy="50" r="44.6" fill="url(#ga${u})"/><circle cx="50" cy="50" r="44.6" fill="none" stroke="${ENG}" stroke-width=".4" opacity=".6"/>`,
  scallop:`<path d="${scallop(46,24,3.4)}" fill="url(#ga${u})"/><path d="${scallop(46,24,3.4)}" fill="none" stroke="${ENG}" stroke-width=".35" opacity=".55"/>`
 }[shape];
 const inner = false
  ? `<path d="${poly(44,8,Math.PI/8)}" fill="url(#gb${u})"/><path d="${rays(30,44,160)}" stroke="${ENG}" stroke-width=".18" opacity=".3"/><path d="${poly(44,8,Math.PI/8)}" fill="none" stroke="${ENG}" stroke-width=".6"/>`
  : `${shape==='star'?`<circle cx="50" cy="50" r="${RING}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1.4"/>`:''}<circle cx="50" cy="50" r="${RING}" fill="url(#gb${u})"/><path d="${rays(D1,RING,170)}" stroke="${ENG}" stroke-width=".18" opacity=".3"/><circle cx="50" cy="50" r="${RING}" fill="none" stroke="${ENG}" stroke-width=".6"/>`;
 const defsEn = enamel ? `<radialGradient id="em${u}" cx=".5" cy=".28" r=".8"><stop offset="0" stop-color="${enamel[0]}"/><stop offset="1" stop-color="${enamel[1]}"/></radialGradient><linearGradient id="sh${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".25" stop-color="#000" stop-opacity="0"/></linearGradient>` : '';
 const disc = enamel
  ? `<circle cx="50" cy="50" r="${D1}" fill="url(#ga${u})"/><circle cx="50" cy="50" r="${D1}" fill="none" stroke="${ENG}" stroke-width=".5"/><circle cx="50" cy="50" r="${D2}" fill="url(#em${u})"/><circle cx="50" cy="50" r="${D2}" fill="url(#sh${u})"/>`
  : `<circle cx="50" cy="50" r="${D1}" fill="url(#ga${u})"/><circle cx="50" cy="50" r="${D1}" fill="none" stroke="${ENG}" stroke-width=".6"/><circle cx="50" cy="50" r="28.6" fill="none" stroke="${ENG}" stroke-width=".25" opacity=".6"/>`;
 const S=ST?1.38:1.42, T=(50-12*S).toFixed(2);
 const ico = icon==='logo'
  ? emb(`<text x="50" y="51.5" text-anchor="middle" font-family="Parisienne" font-size="13.5" stroke="none">Sales</text><text x="50" y="64.5" text-anchor="middle" font-family="Bebas Neue" font-size="12.5" letter-spacing="1" stroke="none">PLACE</text><text x="50" y="38" text-anchor="middle" font-family="Archivo" font-size="3.8" font-weight="700" letter-spacing="1" stroke="none">OFFIZIELL</text>`)
  : enamel
   ? `<g transform="translate(${T} ${T}) scale(${S})" stroke-linecap="round" stroke-linejoin="round"><g fill="#000" stroke="#000" opacity=".45" transform="translate(0 .4)">${IC[icon]}</g><g fill="url(#gi${u})" stroke="url(#gi${u})">${IC[icon]}</g></g>`
   : `<g transform="translate(${T} ${T}) scale(${S})" stroke-linecap="round" stroke-linejoin="round"><g fill="${HI}" stroke="${HI}" transform="translate(0 .3)">${IC[icon]}</g><g fill="${ENG}" stroke="${ENG}">${IC[icon]}</g></g>`;
 const iconGrad=`<linearGradient id="gi${u}" x1="0" y1="0" x2="0" y2="24" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FBEBB5"/><stop offset=".5" stop-color="#E2BC5C"/><stop offset="1" stop-color="#B8860B"/></linearGradient>`;
 const deco = shape==='round' ? `<g>${laurel(1)}${laurel(-1)}</g>` : (ST?`<circle cx="18.6" cy="60" r="1.2" stroke="none"/><circle cx="81.4" cy="60" r="1.2" stroke="none"/>`:`<circle cx="17.2" cy="62" r="1.3" stroke="none"/><circle cx="82.8" cy="62" r="1.3" stroke="none"/>`);
 const path = shape==='round' ? 'M13.5 50a36.5 36.5 0 0 1 73 0' : ST ? 'M14.6 51a35.4 35.4 0 0 1 70.8 0' : 'M13 52a37 37 0 0 1 74 0';
 return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Abzeichen ${name}"><defs>${GOLD('ga'+u)}${GOLD2('gb'+u)}${defsEn}${iconGrad}<path id="tp${u}" d="${path}"/></defs>
${outer}${inner}${disc}
${emb(`<text font-family="Archivo" font-size="${(fs0*K).toFixed(2)}" font-weight="800" text-anchor="middle" letter-spacing="${(ls0*K).toFixed(2)}" stroke="none"><textPath href="#tp${u}" startOffset="50%">${arc}</textPath></text>${deco}`)}
${ico}</svg>`;
}
const GRP={},BY={};BADGES.forEach(([g,l])=>l.forEach(b=>{GRP[b[0]]=g;BY[b[1]]=b}));let n=0;
return function(name,size){const b=BY[name];if(!b)return '';return medal(b,'s'+(++n),SHAPE[GRP[b[0]]]).replace('<svg ','<svg width="'+size+'" height="'+size+'" style="display:block;flex:none" ');};
})();
const CHMedal=(function(){
  const IC={
    'Dranbleiber':'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
    'Creator':'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    'Kommentator':'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
    'Helfer':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
    'Lernstunde':'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.5M22 9v6"/>',
    'Sozialisiert':'<circle cx="8.5" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M2.5 19v-.6a6 6 0 0 1 12 0v.6M15.5 14a5 5 0 0 1 6 4.6v.4"/>',
    'Punktejäger':'<path d="M3 17l5.5-5.5 4 4L21 7"/><path d="M15 7h6v6"/>',
    'Top-Beitrag':'<path d="M12 3c.6 3 4.5 4.6 4.5 9.2A4.5 4.5 0 0 1 12 17a4.5 4.5 0 0 1-4.5-4.800c0-1.800 1-3 1.800-3.700.200 1.400.900 2.200 1.700 2.500C10.600 8.400 10.800 5.500 12 3z"/><path d="M8 20.500h8"/>',
    'Vermittelt':'<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.500V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.500M3 13h18M11 13v1.500h2V13"/>',
    'Erfolgsnachweis':'<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M9.500 14l2 2 3.500-4"/>',
    'Werber':'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20v-.800a6.500 6.500 0 0 1 13 0V20M19 8v6M16 11h6"/>'
  };
  const EVENT={'Vermittelt':1,'Erfolgsnachweis':1,'Werber':1};
  let n=0;
  function medal(name,size){
    const id='chm'+(++n), ev=!!EVENT[name];
    const band=ev?['#0E1A2B','#1F3350','#B8860B']:['#087A4B','#0A9159','#E3F1EA'];
    const icon=(IC[name]||'<circle cx="12" cy="12" r="5"/>').replace(/(\d)\.(\d)00/g,'$1.$2');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="${size}" height="${Math.round(size*1.2)}" role="img" aria-label="Medaille ${name}">
<defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#D9DEE5"/><stop offset="1" stop-color="#9AA4B2"/></linearGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F9FB"/><stop offset="1" stop-color="#E3E8EE"/></linearGradient></defs>
<path d="M30 2h16l10 34H38z" fill="${band[0]}"/><path d="M70 2H54L44 36h18z" fill="${band[1]}"/>
<path d="M37 2h4l10 34h-4z" fill="${band[2]}" opacity=".9"/><path d="M63 2h-4L49 36h4z" fill="${band[2]}" opacity=".55"/>
<circle cx="50" cy="74" r="42" fill="url(#${id}a)" stroke="#7E8896" stroke-width="1.5"/>
<circle cx="50" cy="74" r="34" fill="url(#${id}b)" stroke="#AEB7C3" stroke-width="1.2"/>
<circle cx="50" cy="74" r="38" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-dasharray="1.5 4" opacity=".9"/>
<g transform="translate(26 50) scale(2)" fill="none" stroke="${ev?'#0E1A2B':'#087A4B'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
</svg>`;
  }
  return medal;
})();
function mdMedalHQ(name,W){ const id='mq'+Math.random().toString(36).slice(2,7), ev=/^(Vermittelt|Erfolgsnachweis|Werber)$/.test(name);
  const icRaw=(CHMedal(name,10).match(/<g transform="translate\(26 50\) scale\(2\)"[^>]*>([\s\S]*?)<\/g>/)||[])[1]||'<circle cx="12" cy="12" r="5"/>';
  const rb=ev?['#0B1626','#22395A','#C9A24A','#E9CF86']:['#06603B','#0A9159','#E3F1EA','#FFFFFF'];
  let reed=''; for(let k=0;k<160;k++){ const a=k/160*Math.PI*2, x1=50+42.6*Math.cos(a), y1=74+42.6*Math.sin(a), x2=50+45*Math.cos(a), y2=74+45*Math.sin(a); reed+=`M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`; }
  return `<svg viewBox="0 0 100 122" width="${W}" height="${Math.round(W*1.22)}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
<defs>
 <linearGradient id="${id}rb" x1="0" x2="1"><stop offset="0" stop-color="${rb[0]}"/><stop offset=".5" stop-color="${rb[1]}"/><stop offset="1" stop-color="${rb[0]}"/></linearGradient>
 <linearGradient id="${id}rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
 <pattern id="${id}tx" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="1.4" height="1.4" fill="none"/><path d="M0 .35h1.4" stroke="#fff" stroke-opacity=".07" stroke-width=".35"/></pattern>
 <radialGradient id="${id}rim" cx=".32" cy=".26" r=".95"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#E4E8EE"/><stop offset=".7" stop-color="#9AA3AF"/><stop offset="1" stop-color="#5E6773"/></radialGradient>
 <linearGradient id="${id}bev" x1=".2" y1=".1" x2=".8" y2=".95"><stop offset="0" stop-color="#6E7783"/><stop offset=".5" stop-color="#C9CFD7"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
 <radialGradient id="${id}fld" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#FBFCFD"/><stop offset=".55" stop-color="#E2E6EB"/><stop offset="1" stop-color="#B9C1CB"/></radialGradient>
 <radialGradient id="${id}sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
 <linearGradient id="${id}ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#9AA3AF"/><stop offset="1" stop-color="#4F5864"/></linearGradient>
 <path id="${id}arc" d="M50 74m-35.2 0a35.2 35.2 0 1 1 70.4 0"/>
 <clipPath id="${id}cc"><circle cx="50" cy="74" r="35"/></clipPath>
</defs>
<path d="M28 -2h18l9 38H39z" fill="url(#${id}rb)"/><path d="M72 -2H54l-9 38h18z" fill="url(#${id}rb)"/>
<path d="M35.5 -2h3.2l9 38h-3.2z" fill="${rb[2]}"/><path d="M64.5 -2h-3.2l-9 38h3.2z" fill="${rb[2]}" opacity=".85"/>
<path d="M28 -2h18l9 38H39zM72 -2H54l-9 38h18z" fill="url(#${id}tx)"/><path d="M28 -2h18l9 38H39zM72 -2H54l-9 38h18z" fill="url(#${id}rs)"/>
<rect x="43" y="28.5" width="14" height="6" rx="3" fill="url(#${id}ring)" stroke="#4F5864" stroke-width=".5"/>
<ellipse cx="50" cy="76.5" rx="45" ry="45" fill="url(#${id}sh)" opacity=".6"/>
<circle cx="50" cy="74" r="45" fill="url(#${id}rim)"/>
<path d="${reed}" stroke="#56606C" stroke-width=".45" opacity=".55"/>
<circle cx="50" cy="74" r="42.4" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width=".5"/>
<circle cx="50" cy="74" r="39" fill="url(#${id}bev)"/>
<circle cx="50" cy="74" r="36.4" fill="url(#${id}fld)"/>
<g clip-path="url(#${id}cc)" opacity=".5">${[...Array(46)].map((_,k)=>`<circle cx="50" cy="74" r="${(k*.78+.5).toFixed(2)}" fill="none" stroke="${k%2?'#FFFFFF':'#9AA3AF'}" stroke-opacity=".22" stroke-width=".28"/>`).join('')}</g>
<circle cx="50" cy="74" r="36.4" fill="none" stroke="#8A939F" stroke-width=".6"/>
<text font-family="Archivo,Arial,sans-serif" font-size="3.9" font-weight="700" letter-spacing="1.5" fill="#5F6A78"><textPath href="#${id}arc" startOffset="50%" text-anchor="middle">SALESPLACE</textPath></text>
<text x="50" y="104.5" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-size="3" letter-spacing="2" fill="#7A8491">★ ★ ★</text>
<g transform="translate(23 47) scale(2.25)" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(.28 .38)" stroke="#000" stroke-opacity=".28" stroke-width="2.1">${icRaw}</g>
 <g transform="translate(-.22 -.28)" stroke="#FFFFFF" stroke-opacity=".95" stroke-width="1.9">${icRaw}</g>
 <g stroke="${ev?'#24344B':'#0B6B44'}" stroke-width="1.6">${icRaw}</g></g>
</svg>`; }
function mdStage(name,n,txt){ const dust=[...Array(14)].map((_,i)=>`<i class="md-dust" style="left:${30+((i*37)%40)}%;top:${18+((i*53)%60)}%;--d:${9+(i%5)*2}s;--t:${-(i*1.3)}s;--s:${1+(i%3)}px"></i>`).join('');
  return `<div class="md-stage"><div class="md-beam"></div>${dust}<div class="md-grain"></div>
    <p class="md-kick"><span></span>Neue Medaille<span></span></p>
    <div class="md-wrap"><div class="md-floor"></div><div class="md-swing"><div class="md-coin">${mdMedalHQ(name,200)}<span class="md-spec"></span><span class="md-sweep"></span></div></div></div>
    <p class="md-name">${esc(name)}</p>${n>1?`<p class="md-n">${n}× verdient</p>`:''}${txt?`<p class="md-txt">${esc(txt)}</p>`:''}</div>`; }

const AB_DESC={'Day One':'Einer der ersten 250 Member','Liftoff':'Plus oder Premium in der ersten Woche nach dem Start','Premium':'Aktives Premium-Abo','Partner':'Einer der 5 Partner','Inner Circle':'Unterstützungsteam von Salesplace','Verified':'Ausweis bestätigt','High-Ticket':'Abschluss ab 5.000 € nachgewiesen','Trained by …':'Absolvent eines Ausbilders','Hired via Salesplace':'Erster Job über die Plattform','Spotlight':'Top 3 nach Punkten in einem Monat','Challenger':'Start-Challenge erfolgreich absolviert','Recruiter':'3 Member geworben','Helping Hand':'Verbesserungsvorschlag angenommen'};
function abStage(name,txt){
  const dust=[...Array(16)].map((_,i)=>`<i class="ab-dust" style="left:${22+((i*37)%56)}%;top:${16+((i*53)%64)}%;--d:${9+(i%5)*2}s;--t:${-(i*1.3)}s;--s:${1+(i%3)}px"></i>`).join('');
  const sparks=[...Array(30)].map((_,i)=>{ const a=(i*360/30+(i%2?6:0)).toFixed(1), dot=i%3===0, r=150+((i*47)%90), w=dot?(2+(i%2)):(18+((i*13)%26));
    return `<i class="ab-sp${dot?' dot':''}" style="--a:${a}deg;--r:${r}px;--w:${w}px;--dur:${(1+((i*7)%6)/10).toFixed(2)}s;--dl:${(1.72+((i*5)%4)/40).toFixed(3)}s"></i>`; }).join('');
  return `<div class="ab-stage"><div class="ab-rays"></div><div class="ab-beam"></div>${dust}<div class="ab-grain"></div>
    <p class="ab-kick"><span></span>Neues Abzeichen<span></span></p>
    <div class="ab-wrap"><div class="ab-halo"></div><div class="ab-floor"></div><div class="ab-flash"></div>${sparks}<div class="ab-ring"></div><div class="ab-ring r2"></div>
      <div class="ab-float"><div class="ab-tilt"><div class="ab-flip"><div class="ab-badge">${CHSeal(name,230)}</div><span class="ab-spec"></span><span class="ab-gloss"></span></div></div></div></div>
    <p class="ab-name">${abEsc(name)}</p>${AB_DESC[name]?`<p class="ab-desc">${abEsc(AB_DESC[name])}</p>`:''}${txt?`<p class="ab-txt">${abEsc(txt)}</p>`:''}</div>`;
}


const art=document.body.dataset.art, name=document.body.dataset.name, desc=document.body.dataset.desc||'';
const el=document.getElementById('tp');
function zeigen(vorname,titel,n){
  const was=art==='abzeichen'?'ein neues Abzeichen':'eine neue Medaille';
  const stage=art==='abzeichen'?abStage(name,'').replace('<p class="ab-name">'+esc(name)+'</p>','<p class="ab-name">'+esc(titel||name)+'</p>'):mdStage(name,n||1,'');
  el.innerHTML=`<p class="tp-kopf">${vorname?`<b>${esc(vorname)}</b> hat ${was} auf Salesplace bekommen.`:`${art==='abzeichen'?'Abzeichen':'Medaille'} auf Salesplace`}</p>
    <div class="tp-box">${stage}</div>
    <a class="tp-cta" href="https://www.salesplace.de/">Salesplace entdecken</a>
    <p class="tp-fuss">Salesplace ist die Plattform für Closer, Setter und Vertriebler: Jobs, Training und Community.</p>`; }
const c=new URLSearchParams(location.search).get('c');
if(!c||!/^[a-f0-9]{6,20}$/.test(c)){ zeigen('',name,1); return; }
fetch(SB+'/rest/v1/rpc/teilen_info',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({p_code:c})})
  .then(r=>r.ok?r.json():null).then(j=>{ if(j&&j.name===name) zeigen(j.vorname,j.titel,j.n); else zeigen('',name,1); })
  .catch(()=>zeigen('',name,1));
})();
