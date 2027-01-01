'use strict';
const ndRoot=document.documentElement;
const liteDevice=(navigator.deviceMemory||8)<=2 || (navigator.hardwareConcurrency||8)<=2 || !!navigator.connection?.saveData || (!navigator.deviceMemory && matchMedia('(max-width:600px)').matches);
ndRoot.classList.toggle('lite',liteDevice);
let preferredTheme;
try { preferredTheme=localStorage.getItem('nd-theme'); } catch {}
function applyTheme(theme) {
  ndRoot.dataset.theme=theme;
  const b=document.getElementById('mode-toggle');
  if(!b)return;
  const dark=theme==='dark';
  b.title=b.ariaLabel=dark?'Switch to light mode':'Switch to dark mode';
  b.setAttribute('aria-pressed',String(dark));
  b.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" fill="none" stroke-width="1.8">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M20.8 14A9.1 9.1 0 0110 3.2 9 9 0 1020.8 14Z"/>')+'</svg>';
  document.querySelector('meta[name="theme-color"]').content=dark?'#0B1224':'#f1f5fd';
}
applyTheme(preferredTheme==='dark'||(!preferredTheme&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light');
function toggleTheme(){
  applyTheme(ndRoot.dataset.theme==='light'?'dark':'light');
  try{ localStorage.setItem('nd-theme',ndRoot.dataset.theme); }catch{}
}
function seasonAt(date){
  const local=new Date(+date+19800000); // Colombo, UTC+05:30
  const month=local.getUTCMonth()+1, day=local.getUTCDate(),year=local.getUTCFullYear();
  if(month===12&&day>=15&&day<=26)return ['christmas','සුබ නත්තලක් වේවා!','Merry Christmas!'];
  if(month===12&&day>=27||month===1&&day<=7)return ['year','සුබ නව වසරක් වේවා!','Happy New Year!',month===12?year+1:year];
  if(month===4&&day>=10&&day<=16)return ['avurudu','සුබ සිංහල හා දෙමළ අලුත් අවුරුද්දක් වේවා!','Happy Sinhala & Tamil New Year!'];
  return [];
}
function paintSeason(date=new Date()){
  const [kind,si,en,year]=seasonAt(date),el=document.getElementById('season');
  const entry=document.getElementById('season-entry');
  ndRoot.dataset.season=kind||'';
  entry.hidden=el.hidden=!kind;
  const glow=document.querySelector('.hero-glow');
  if(!kind){ el.replaceChildren();entry.replaceChildren();glow.replaceChildren();return }
  const art={
    christmas:'<path d="M15 2v26M3 8l24 14M3 22 27 8M11 5l4 4 4-4M11 25l4-4 4 4M4 13l6-1-2-6M22 24l-2-6 6-1M8 24l2-6-6-1M26 13l-6-1 2-6"/>',
    year:'<path d="M9 28q4-11 10-14M4 28q2-8 0-13M21 2v5m-8-2 4 4m-6 3h5m10 0h3m-7 4v6m2-6 4 4M25 8l3-3M3 4v6M0 7h6"/>',
    avurudu:'<circle cx="15" cy="15" r="8"/><path d="M15 1v3m0 22v3M1 15h3m22 0h3M5 5l3 3m14 14 3 3M5 25l3-3M22 8l3-3"/>'};
  el.innerHTML=`<svg aria-hidden="true" width="26" height="26" viewBox="0 0 30 30" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none">${art[kind]}</svg><span>${store.lang==='en'?en:si}</span>${year?'<b>'+year+'</b>':''}`;
  entry.innerHTML=el.innerHTML;
  glow.innerHTML=[0,1,2].map(i=>`<svg aria-hidden="true" class="festival-mark mark-${i}" viewBox="-1 -1 32 32" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round">${art[kind]}</svg>`).join('');
}
// Shortcut deterrence is independent of loading the optional intro.
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,[contenteditable],pre,code'))e.preventDefault()});
document.addEventListener('keydown',e=>{
  const mod=e.ctrlKey||e.metaKey;
  if(e.code==='F12'||(mod&&(e.shiftKey||e.altKey)&&['KeyI','KeyJ','KeyC'].includes(e.code))||mod&&e.code==='KeyU')e.preventDefault();
},true);
