/* Teacher tools are loaded only on request. Every write is authorised on the server. */
window.NDAdmin=(()=>{
  const labels={questions:'Question',recordings:'YouTube video',posts:'Image post',lessons:'Lesson',papers:'Paper',announcements:'Announcement',settings:'Class code & Zoom'};
  const sources={teacher:'Teacher',practice:'Practice',lab:'3D quiz'};
  const today=()=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Colombo',day:'2-digit',month:'short',year:'numeric'}).format(new Date());
  let category='questions',editing=null,page=0,busy=false,generation=0;
  const rows=()=>category==='questions'?bank.questions:store[category]||[];
  const opts=(arr,value)=>arr.map(x=>{
    const [key,text]=Array.isArray(x)?x:[x,x];
    return `<option value="${esc(key)}" ${key===value?'selected':''}>${esc(text)}</option>`;
  }).join('');
  const get=name=>el('adm-'+name);
  const msg=(text,bad=false)=>{
    if(!get('note'))return;
    get('note').textContent=text;
    get('note').classList.toggle('adm-error',bad);
  };
  async function open(){
    if(innerWidth<1024&&!el('left-sidebar').classList.contains('-translate-x-full'))toggleSidebar();
    if(!(await api({op:'session'})).ok){
      openModal('Teacher Admin',`<form id="adm-login" class="adm">
        <label>Admin code<input id="admin-pin-input" type="password" required autocomplete="current-password" maxlength="512"></label>
        <div id="adm-note" role="status"></div>
        <button class="nd-action" type="submit">Unlock Admin</button></form>`);
      get('login').onsubmit=async e=>{
        e.preventDefault();
        const btn=e.target.querySelector('button');btn.disabled=true;
        try{await api({op:'login',password:el('admin-pin-input').value});if(get('login'))await dashboard()}
        catch(err){msg(err.message,true)}finally{btn.disabled=false}
      };
      el('admin-pin-input').focus();return;
    }
    await dashboard();
  }
  async function dashboard(){
    const [catalog,questions]=await Promise.all([api('catalog'),api('questions')]);
    online=true;useCatalog(catalog);useBank(questions);
    category='questions';busy=false;
    openModal('Teacher Admin',`<div class="adm">
      <div class="adm-head"><label>Category · අංශය<select id="adm-category">${opts(Object.entries(labels),category)}</select></label>
      <button id="adm-out" class="adm-plain">Sign out</button></div>
      <button id="adm-jump" class="adm-plain" type="button"></button><div id="adm-note" role="status"></div>
      <div class="adm-grid"><div><form id="adm-form"></form><div id="adm-extra"></div></div>
        <section id="adm-library"><div class="adm-head"><h3 id="adm-count"></h3><button id="adm-new" class="adm-plain">+ New</button></div>
          <input id="adm-search" type="search" placeholder="Search · සොයන්න" aria-label="Search content">
          <select id="adm-filter" aria-label="Question source">${opts([['','All questions'],...Object.entries(sources)],'')}</select>
          <div id="adm-list"></div><div class="adm-head"><button class="adm-plain" id="adm-prev">← Previous</button><small id="adm-page"></small><button class="adm-plain" id="adm-next">Next →</button></div>
        </section>
      </div></div>`);
    el('app-modal').classList.add('nd-wide');
    get('out').onclick=async()=>{try{await api({op:'logout'});closeModal()}catch(e){msg(e.message,true)}};
    get('jump').onclick=()=>get('library').scrollIntoView({block:'start'});
    get('category').onchange=change;
    get('search').oninput=get('filter').onchange=()=>{page=0;listing()};
    get('new').onclick=()=>edit(null,true);
    get('prev').onclick=()=>{page--;listing()};
    get('next').onclick=()=>{page++;listing()};
    get('form').onsubmit=submit;
    get('list').onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn||busy)return;
      const row=rows().find(x=>x.id===btn.dataset.id);
      if(!row)return;
      if(btn.dataset.action==='edit')edit(row,true);
      if(btn.dataset.action==='delete'&&confirm('Remove this item from the site?\n'+(row.question||row.title||row.caption).slice(0,140)))save({op:'delete',id:row.id});
    };
    change();
  }
  function change(){
    category=get('category').value;
    page=0;
    get('search').value=get('filter').value='';
    get('filter').hidden=category!=='questions';
    get('jump').hidden=get('library').hidden=category==='settings';
    get('extra').replaceChildren();
    if(category==='questions')importTools();
    msg('');edit();listing();
  }
  function listing(){
    if(category==='settings')return;
    get('jump').textContent=(category==='questions'?'View questions':'View published items')+' ('+rows().length+') ↓';
    const filter=get('filter').value, keyword=get('search').value.trim().toLowerCase();
    const all=rows().filter(x=>(!filter||x.source===filter)&&[x.title,x.question,x.caption,x.topic,x.grade,x.channel,x.body,x.si,...(x.options||[])].join(' ').toLowerCase().includes(keyword));
    const pages=Math.max(1,Math.ceil(all.length/6));
    page=Math.max(0,Math.min(pages-1,page));
    get('count').textContent=`Published · ${all.length} / ${rows().length}`;
    get('list').innerHTML=all.slice(page*6,page*6+6).map(x=>`<article>
       <small>${esc([sources[x.source],x.grade,x.topic,x.date].filter(Boolean).join(' · '))}</small>
       <h4>${esc(x.question||x.caption||x.title)}</h4>
       ${x.options?'<ol>'+x.options.map((o,i)=>`<li class="${i===x.answer?'correct':''}">${i===x.answer?'✓ ':''}${esc(o)}</li>`).join('')+'</ol>':''}
       ${x.image?`<img loading="lazy" class="adm-mini" src="${photoPath(x.image)}" alt="">`:''}
       <div><button type="button" data-action="edit" data-id="${esc(x.id)}">Edit</button>
         <button type="button" data-action="delete" data-id="${esc(x.id)}">Delete</button></div></article>`).join('')||'<small>No matching items.</small>';
    get('page').textContent=(page+1)+' / '+pages;
    get('prev').disabled=page===0;
    get('next').disabled=page+1>=pages;
  }
  function edit(row=null,up=false){
    const gen=++generation;
    editing=row;msg('');
    const v=row||{}, form=get('form');
    const field=(name,label,type='text',optional=false,defaultValue='',limit=300)=>{
      const value=esc(v[name]??defaultValue);
      const attr=`id="adm-${name}" name="${name}" maxlength="${limit}" ${optional?'':'required'}`;
      return `<label>${label}${type==='area'?`<textarea rows="3" ${attr}>${value}</textarea>`:`<input type="${type}" ${attr} value="${value}">`}</label>`;
    };
    const select=(name,label,arr)=>`<label>${label}<select name="${name}" id="adm-${name}">${opts(arr,v[name])}</select></label>`;
    const grade=select('grade','Grade',['Both','Grade 10','Grade 11']);
    const date=field('date','Date','text',false,today(),60);
    const title=field('title','Title');
    const video=field('videoUrl','Video link · optional','url',true,'',2048);
    let html='';
    if(category==='questions'){
      html=`<div class="adm-pair">${grade}${select('type','Type',[['mcq','MCQ · 4'],['tf','True / False']])}</div>
      ${field('topic','Topic · පාඩම','text',false,'General ICT',100)}
      ${field('question','Question · ප්‍රශ්නය','area',false,'',3000)}
      <fieldset><legend>Select the correct answer · නිවැරදි පිළිතුර</legend><div id="adm-options"></div></fieldset>
      ${field('explanation','Explanation · optional','area',true,'',3000)}`;
      if(v.en)html+='<small>Changing this bilingual question replaces both language versions with your new text.</small>';
    }else if(category==='recordings'){
      html=field('url','YouTube link · මෙතැනට paste කරන්න','url',false,'',2048)+'<div id="adm-preview"></div><small id="adm-video-state"></small>'+title+field('channel','Channel','text',true)+grade+date;
    }else if(category==='posts'){
      html=`<label>Image · JPEG, PNG, WebP<input id="adm-image" type="file" accept="image/png,image/jpeg,image/webp" ${row?'':'required'}></label><div id="adm-preview">${v.image?`<img src="${photoPath(v.image)}" alt="">`:''}</div>`+field('caption','Caption · විස්තරය','area',false,'',3000)+date;
    }else if(category==='announcements'){
      html=title+field('body','Announcement · නිවේදනය','area',false,'',3000)+date;
    }else if(category==='lessons'){
      html=grade+field('unit','Unit')+title+field('si','සිංහල මාතෘකාව')+field('summary','Lesson summary','area',false,'',3000)+video;
    }else if(category==='papers'){
      html=title+grade+field('category','Paper type','text',false,'Past Paper')+field('duration','Duration','text',false,'60 Mins')+select('topic','Mock quiz topic',[['all','All topics'],['numbers','Number systems'],['logic','Logic gates'],['programming','Programming'],['hardware','Hardware'],['teacher','Teacher questions']])+field('paperUrl','Paper / PDF link · optional','url',true,'',2048)+video;
    }else{
      html=field('zoomUrl','Live Zoom link','url',false,store.zoomUrl,2048)+field('code','New class code · blank keeps current','password',true,'',80)+`<small>Registration code is ${store.codeRequired?'on':'off'}. Practice materials are public.</small><label class="adm-check"><input type="checkbox" name="clearCode"> Remove class code</label><button class="adm-plain" id="adm-share" type="button">Copy student link</button>`;
    }
    form.innerHTML=`<h3>${row?'Edit ':category==='settings'?'':'New '}${labels[category]}</h3>${html}
      <div class="adm-head"><button class="nd-action" id="adm-submit" type="submit">${row?'Update':'Submit'} · සුරකින්න</button>${row?'<button id="adm-cancel" type="button" class="adm-plain">Cancel</button>':''}</div>`;
    if(row)get('cancel').onclick=()=>edit();
    if(category==='questions'){
      const draw=()=>{
        const type=get('type').value;
        const choices=type===v.type?v.options:(type==='tf'?['True (සත්‍යයි)','False (අසත්‍යයි)']:['','','','']);
        get('options').innerHTML=choices.map((o,i)=>`<div class="adm-option">
          <input aria-label="Correct answer ${i+1}" type="radio" name="answer" value="${i}" required ${type===v.type&&v.answer===i?'checked':''}>
          <input type="text" required id="adm-o${i}" maxlength="800" placeholder="Answer ${i+1}" aria-label="Answer ${i+1}" value="${esc(o)}"></div>`).join('');
      };
      get('type').onchange=draw;draw();
    }
    if(category==='settings')get('share').onclick=async()=>{
      try{await navigator.clipboard.writeText(location.origin+'/');msg('Student link copied.')}catch{msg(location.origin+'/')}
    };
    if(category==='recordings')videoForm(gen,v);
    if(category==='posts')imageForm(gen);
    if(up)el('modal-body').scrollTop=0;
  }
  function videoForm(gen,v){
    const url=get('url'),title=get('title'),channel=get('channel'),note=get('video-state'),preview=get('preview');
    let seq=0,timer;
    function thumb(id){preview.innerHTML=id?`<img class="nd-thumb" src="/api/hub?op=thumbnail&amp;id=${esc(id)}" alt="">`:''}
    thumb(v.videoId);
    url.oninput=()=>{
      const id=++seq;
      clearTimeout(timer);
      title.value=channel.value='';thumb();
      note.textContent=url.value?'Looking up video…':'';
      get('submit').disabled=!!url.value;
      if(!url.value)return;
      timer=setTimeout(async()=>{
        try{
          const data=await api({op:'video',url:url.value.trim()});
          if(gen!==generation||id!==seq)return;
          title.value=data.title;channel.value=data.channel;thumb(data.videoId);
          note.textContent='Video details added. Check them before submitting.';
        }catch(e){if(id===seq)note.textContent=e.message}
        finally{if(gen===generation&&id===seq&&get('submit'))get('submit').disabled=false}
      },350);
    };
  }
  function imageForm(gen){
    const input=get('image');
    let seq=0;
    input.onchange=async()=>{
      const id=++seq;
      const file=input.files[0];
      input.jpeg='';get('preview').replaceChildren();
      if(!file)return;
      get('submit').disabled=true;msg('');
      try{
        if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15000000)throw Error('Choose a JPEG, PNG or WebP under 15 MB.');
        const bitmap=await createImageBitmap(file);
        const canvas=document.createElement('canvas');
        const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
        canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
        let data=canvas.toDataURL('image/jpeg',.82);
        if(data.length>790000)data=canvas.toDataURL('image/jpeg',.58);
        if(data.length>790000)throw Error('Choose a smaller image.');
        if(gen!==generation||id!==seq||!get('preview'))return;
        input.jpeg=data.split(',')[1];
        const img=new Image();img.src=data;img.alt='Preview';get('preview').append(img);
      }catch(e){input.value='';if(gen===generation)msg(e.message,true)}
      finally{if(gen===generation&&id===seq&&get('submit'))get('submit').disabled=false}
    };
  }
  function submit(e){
    e.preventDefault();
    if(get('submit').disabled||busy)return;
    const item=Object.fromEntries(new FormData(e.currentTarget));
    if(category==='questions'){
      item.options=[...get('options').querySelectorAll('[type=text]')].map(x=>x.value.trim());
      item.answer=Number(item.answer);
      if(new Set(item.options).size!==item.options.length)return msg('Use distinct answers.',true);
    }
    if(category==='posts')item.imageData=get('image').jpeg||'';
    save({op:'save',id:editing?.id||'',...category==='settings'?item:{item}});
  }
  async function save(payload){
    if(busy)return;
    const q=category==='questions',gen=generation;
    busy=true;get('form').inert=true;get('new').disabled=true;get('category').disabled=get('submit').disabled=true;msg('Saving…');
    try{
      const result=await api({...payload,category,revision:q?bank.revision:store.revision});
      if(q){useBank(result);if(get('extra'))importTools()}else useCatalog(result);
      if(gen!==generation||!get('form'))return;
      if(payload.op!=='delete'){page=0;get('filter').value=get('search').value=''}
      if(payload.op!=='delete'||editing?.id===payload.id)edit();
      listing();
      msg(payload.op==='delete'?'Removed from the site.':'Saved · සුරැකුණි');
      el('modal-body').scrollTop=0;
    }catch(e){msg(e.message,true);showToast(e.message,'error')}
    finally{busy=false;if(get('form'))get('form').inert=get('new').disabled=get('category').disabled=get('submit').disabled=false}
  }
  function importTools(){
    const legacy=readLocal(DB_KEY,{}).teacherQuestions||[];
    const extra=Array.isArray(legacy)?legacy.filter(q=>q?.question&&!bank.questions.some(v=>v.question===q.question)):[];
    get('extra').innerHTML=`<details><summary>Import / Export questions</summary>
      <button class="adm-plain" type="button" id="adm-export">Export JSON</button>
      <label>Merge JSON · duplicates skipped<input id="adm-import" type="file" accept=".json"></label>
      ${extra.length?`<button id="adm-migrate" class="adm-plain">Import previous local questions (${extra.length})</button>`:''}</details>`;
    get('export').onclick=()=>{
      const link=document.createElement('a');
      link.download='ND-questions.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(bank.questions,null,2)],{type:'application/json'}));
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
    function merge(items){
      if(!Array.isArray(items))throw Error('Choose a question bank JSON array.');
      if(confirm('Merge '+items.length+' questions into the published bank?'))save({op:'import',items:items.map(q=>({grade:'Both',type:'mcq',...q}))});
    }
    if(extra.length)get('migrate').onclick=()=>merge(extra);
    get('import').onchange=async e=>{
      try{const file=e.target.files[0];if(!file||file.size>1900000)throw Error('Choose a smaller file.');merge(JSON.parse(await file.text()))}
      catch(err){msg(err.message,true)}finally{e.target.value=''}
    };
  }
  return {open};
})();
