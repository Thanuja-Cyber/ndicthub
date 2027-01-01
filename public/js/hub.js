'use strict';
const el=id=>document.getElementById(id);
const profileKeys=['registered','studentName','studentGrade','studentAvatar','studentPhoto','lang','xp','streak','lastActiveDate','completedLessonIds','quizAttempts','quizCorrectTotal','quizQuestionsTotal','pcAsmDone'];
const profileKey='nd_ict_hub_v4';
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function loadProfile(defaults){
  const saved=readLocal(profileKey,null)||readLocal(DB_KEY,{});
  const profile={...defaults};
  for(const k of profileKeys)if(typeof saved[k]===typeof defaults[k] && (!Array.isArray(defaults[k])||Array.isArray(saved[k])))profile[k]=saved[k];
  return profile;
}
function saveProfile(){
  localStorage.setItem(profileKey,JSON.stringify(Object.fromEntries(profileKeys.map(k=>[k,store[k]]))));
}
const modules=new Map();
function once(key,handler){
  if(!modules.has(key))modules.set(key,Promise.resolve().then(handler).catch(err=>{modules.delete(key);throw err}));
  return modules.get(key);
}
function asset(path){
  return once(path,()=>new Promise((resolve,reject)=>{
    const css=path.endsWith('.css'),tag=document.createElement(css?'link':'script');
    if(css){tag.rel='stylesheet';tag.href=path}else tag.src=path;
    tag.onload=resolve;
    tag.onerror=()=>{tag.remove();reject(Error('Could not load '+path))};
    document.head.append(tag);
  }));
}
async function fragment(name){
  const response=await fetch('views/'+name+'.html');
  if(!response.ok)throw Error('Unable to open this section.');
  return response.text();
}
async function api(op){
  const get=typeof op==='string',controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const res=await fetch('/api/hub'+(get?'?op='+op:''),{signal:controller.signal,cache:'no-store',...get?{}:{
      method:'POST',headers:{'Content-Type':'application/json','X-ND-Hub':'1'},body:JSON.stringify(op)
    }});
    if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Start server.py or deploy the API to use Teacher Admin.');
    const data=await res.json();
    if(!res.ok)throw Error(data.error||'Request failed.');
    return data;
  }finally{clearTimeout(timeout)}
}
let bank=null, catalogReady, online=false, navId=0;
async function getData(name,strict=false){
  try{return await api(name)}catch(e){
    if(strict||online)throw e;
    const res=await fetch('data/'+name+'.json');
    if(!res.ok)throw e;
    return res.json();
  }
}
function useCatalog(data){
  Object.assign(store,data);
  el('reg-code').parentElement.hidden=!store.codeRequired;
  el('demo-btn').hidden=store.codeRequired;
  updateAllUI();
  renderContent(ndCurrent);
}
async function fetchCatalog(){
  try{
    const data=await api('catalog');
    online=true;
    useCatalog(data);
  }catch(err){
    const res=await fetch('data/catalog.json');
    useCatalog(await res.json());
    el('view-status').textContent='Offline preview · default content';
  }
}
function useBank(data){
  const changed=bank?.revision!==data.revision;
  bank=data;
  if(changed&&el('lite-select')&&typeof reloadHardware==='function')reloadHardware();
}
async function ensureBank(){
  if(!bank)await once('bank',async()=>useBank(await getData('questions')));
}
function translatePage(){
  document.documentElement.lang=store.lang;
  document.querySelectorAll('[data-si][data-en]').forEach(node=>node.textContent=node.dataset[store.lang]);
  paintSeason();
  if(typeof refreshLite==='function')refreshLite();
}
async function prepareView(name){
  const token=++navId;
  if(!['dashboard','quiz','lessons','coding','simulator','papers','profile','recordings','posts'].includes(name))return false;
  if(ndCurrent==='quiz'&&name!=='quiz'&&!el('quiz-stage').classList.contains('hidden')){
    if(!confirm('Leave this quiz? Current attempt will be lost.'))return false;
    resetQuizArena();
  }
  el('view-status').textContent='Loading…';
  try{
    await catalogReady;
    await once('view/'+name,async()=>{
      if(!el('view-'+name))document.querySelector('main').insertAdjacentHTML('beforeend',await fragment(name));
      if(['quiz','simulator','coding'].includes(name))await asset('js/'+name+'.js');
      if(name==='quiz'||name==='simulator')await Promise.all([asset('js/orders.js'),ensureBank()]);
      if(name==='simulator')await setupLab();
      if(name==='coding'){loadWebTemplate('hello');await switchCodingMode('web')}
    });
    if(token!==navId)return false;
    if(ndCurrent==='simulator'&&name!==ndCurrent)window.PCLAB?.pause();
    if(ndCurrent==='posts'&&name!==ndCurrent)el('posts-grid').replaceChildren();
    if(ndCurrent==='recordings'&&name!==ndCurrent)el('recordings-grid').replaceChildren();
    if(ndCurrent==='coding'&&name!==ndCurrent){window.NDPython?.pause();window.NDCharm?.pause()}
    return true;
  }catch(e){showToast(e.message,'error');console.error(e);return false}
  finally{if(token===navId)el('view-status').textContent=online?'':'Offline preview · default content'}
}
function enterView(name){
  if(ndHistory.length>40)ndHistory.shift();
  translatePage();
  if(name==='simulator'&&!el('sim-panel-sysunit').classList.contains('hidden'))activateLab();
  if(name==='profile')updateAllUI();
  if(name==='coding'){window.NDPython?.refresh();window.NDCharm?.refresh()}
  renderContent(name);
}
function renderContent(name){
  if(name==='lessons')renderLessonsGrid();
  if(name==='papers')renderPapersGrid();
  if(name==='recordings')renderRecordings();
  if(name==='posts')renderPosts();
}
async function startDailyFiveChallenge(){
  if(!await switchTab('quiz'))return;
  el('q-topic').value='all';el('q-type').value='mixed';el('q-count').value='5';el('q-timer-mode').value='timed';
  launchQuiz(true);
}
async function startTopicMockPaper(topic){
  if(!await switchTab('quiz'))return;
  el('q-topic').value=topic;el('q-type').value='mixed';el('q-count').value='10';el('q-timer-mode').value='timed';
  launchQuiz();
}
function showPostNotice(){
  const box=el('post-notice'),post=store.posts[0];
  box.hidden=!post;
  if(post)box.innerHTML=`<button class="post-link" onclick="switchTab('posts')"><b>Class Posts · ${store.posts.length}</b><span>${esc(post.caption)}</span><strong>→</strong></button>`;
}
const photoPath=id=>'/api/hub?op=image&id='+encodeURIComponent(id);
function renderPosts(){
  const grid=el('posts-grid'),more=el('posts-more');
  let n=0;
  grid.innerHTML=store.posts.length?'':'<p>No class posts yet.</p>';
  function add(){
    grid.insertAdjacentHTML('beforeend',store.posts.slice(n,n+6).map(p=>`<article class="bg-white border rounded-2xl p-4 shadow-card post"><img loading="lazy" decoding="async" alt="Class post" src="${photoPath(p.image)}"><p>${esc(p.caption)}</p><small>${esc(p.date)}</small></article>`).join(''));
    n+=6;
    more.hidden=n>=store.posts.length;
  }
  more.onclick=add;
  add();
}
document.addEventListener('error',event=>{
  if(!event.target?.classList?.contains('nd-thumb'))return;
  const fallback=document.createElement('div');
  fallback.className='thumb-placeholder';fallback.textContent='▶ YouTube';
  event.target.replaceWith(fallback);
},true);
function renderRecordings(){
  el('recordings-grid').innerHTML=store.recordings.map(v=>`<article class="bg-white rounded-2xl border border-slate-200 p-4 shadow-card space-y-3 post">
    ${v.videoId?`<img class="thumb nd-thumb" src="/api/hub?op=thumbnail&amp;id=${esc(v.videoId)}" alt="" loading="lazy" decoding="async">`:'<div class="h-32 rounded-xl bg-[#0F172A] text-white flex items-center justify-center text-3xl">▶</div>'}
    <small>${esc(v.grade)} · ${esc(v.date)}</small>
    <h3 class="font-extrabold text-sm text-slate-900">${esc(v.title)}</h3>
    <p>${esc(v.channel)}</p>
    <a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" class="inline-block w-full text-center py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs">Watch on YouTube ↗</a>
  </article>`).join('')||'<p>No recordings yet.</p>';
}
async function openTeacherAdminAuth(){
  try{await Promise.all([asset('css/admin.css'),asset('js/admin.js'),catalogReady]);await NDAdmin.open()}
  catch(err){showToast(err.message,'error')}
}
document.addEventListener('DOMContentLoaded',()=>{
  applyTheme(ndRoot.dataset.theme);
  translatePage();
  setInterval(()=>{if(!document.hidden)paintSeason()},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)paintSeason()});
  if(!store.registered){
    el('auth-gate').classList.remove('hidden');el('auth-gate').classList.add('flex');
  }
  const entry=document.querySelector('[onclick="completeStudentRegistration()"]');
  entry.disabled=el('demo-btn').disabled=true;
  catalogReady=fetchCatalog().then(()=>{entry.disabled=el('demo-btn').disabled=false});
  if(location.hash==='#admin'){
    history.replaceState(null,'',location.pathname);openTeacherAdminAuth();
  }else if(!liteDevice&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    try{
      if(!sessionStorage.getItem('nd-intro-shown')){
        sessionStorage.setItem('nd-intro-shown','1');
        asset('css/intro.css').then(()=>{
          if(ndCurrent==='dashboard'&&el('app-modal').classList.contains('hidden'))return asset('js/intro.js')
        }).catch(()=>ndRoot.classList.remove('nd-intro-lock'));
      }
    }catch{}
  }
});
