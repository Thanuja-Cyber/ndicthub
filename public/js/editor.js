/* ND ICT HUB • editor and console for classroom Python and Pascal exercises. */
function createLab(lang){
  'use strict';
  const py=lang==='python', ext=py?'.py':'.pas';
  const $ = id => document.getElementById((py?'py-':'pas-')+id);
  const editor = $('code'), output = $('output'), form = $('input-form');
  const highlight = $('highlight'), gutter = $('lines'), input = $('input');
  const example = $('example'), examples = py?window.NDPythonExamples:window.NDPascalExamples;
  const draftKey = 'nd_ict_hub_'+lang+'_v1';
  const maxSource = editor.maxLength;
  const palette = [
    '#101828','#6194ff','#4bc98d','#48ced9','#f66970','#df86ee','#e8a665','#d2d9e4',
    '#8b9cb3','#97bfff','#89f5a6','#80f5ff','#ffa1a8','#f5adff','#ffe371','#ffffff'
  ];
  let worker, job, deadline, errorLine, paintFrame, draftTimer;
  let cleanCode = '', edited = false, fileName = '', opening = 0;
  const changes = () => editor.value !== cleanCode && edited;

  function status(state, label) {
    $('status').dataset.state = state;
    $('status').textContent = label;
  }
  function cursor() {
    const before = editor.value.slice(0,editor.selectionStart);
    $('cursor').textContent = 'Ln ' + before.split('\n').length + ', Col ' + (before.length - before.lastIndexOf('\n'));
  }
  function scroll() {
    gutter.scrollTop = editor.scrollTop;
    highlight.scrollTop = editor.scrollTop;
    highlight.scrollLeft = editor.scrollLeft;
  }

  // Use text nodes only. The editor and program output can contain arbitrary HTML.
  const tokenPattern = py ? /(#.*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(\b(?:if|else|elif|in|for|while|def|return|class|import|as|from|with|try|except|finally|lambda|assert|break|continue|pass|yield|raise|True|False|None|not|and|or|is|global|del)\b)|(\b(?:input|print|int|str|list|tuple|dict|set|bool|range|sorted|float|round|sum|min|max|len|enumerate|zip|abs|type|open)\b)|(\b\d+(?:\.\d+)?\b)/g : /(\{[^}]*\}|\(\*[\s\S]*?\*\)|\/\/[^\n]*)|('(?:''|[^'\n])*')|(\b(?:program|const|uses|var|type|array|of|begin|end|if|then|else|for|to|downto|do|while|repeat|until|case|true|false|and|or|not|div|mod|procedure|function|integer|real|boolean|string|char|break|continue|exit)\b)|(\b(?:readln|writeln|read|write|readkey|clrscr|inc|dec|textcolor|textbackground|gotoxy|normvideo|sqr|sqrt|round|trunc|length|ord|chr|upcase|odd|randomize|random)\b)|(\b\d+(?:\.\d+)?\b)/gi;
  function paint() {
    cancelAnimationFrame(paintFrame);
    const code = editor.value, count = code.split('\n').length;
    const numbers = Array.from({length:count}, (_,i) => String(i+1));
    gutter.textContent = numbers.join('\n');
    if (errorLine && errorLine <= count) {
      const mark = document.createElement('b');
      mark.textContent = errorLine;
      gutter.replaceChildren(numbers.slice(0,errorLine-1).join('\n') + (errorLine>1 ? '\n' : ''),
        mark, '\n' + numbers.slice(errorLine).join('\n'));
    }
    editor.classList.remove('pas-painted');
    highlight.replaceChildren();
    if (code.length <= 24000 && CSS.supports('caret-color','white')) {
      const fragment = document.createDocumentFragment();
      tokenPattern.lastIndex = 0;
      let match, last = 0;
      while ((match = tokenPattern.exec(code))) {
        fragment.append(code.slice(last,match.index));
        const span = document.createElement('span');
        span.className = ['comment','str','kw','call','num'][match.slice(1).findIndex(s => s !== undefined)];
        span.textContent = match[0];
        fragment.append(span);
        last = tokenPattern.lastIndex;
      }
      fragment.append(code.slice(last) + '\n');
      highlight.append(fragment);
      highlight.style.width = editor.clientWidth ? editor.clientWidth + 'px' : '100%';
      highlight.style.height = editor.clientHeight ? editor.clientHeight + 'px' : '100%';
      editor.classList.add('pas-painted');
    }
    scroll();
    cursor();
  }
  function focusLine(n) {
    const lines = editor.value.split('\n');
    const i = Math.max(0,Math.min(n-1,lines.length-1));
    const from = lines.slice(0,i).reduce((len,line) => len+line.length+1,0);
    editor.focus({preventScroll:true});
    editor.setSelectionRange(from,from+lines[i].length);
    editor.scrollTop = Math.max(0,i*parseFloat(getComputedStyle(editor).lineHeight)-editor.clientHeight/3);
    editor.scrollLeft = 0;
    editor.scrollIntoView({block:'nearest'});
    scroll();
  }

  function persist() {
    clearTimeout(draftTimer);
    try {
      localStorage.setItem(draftKey,JSON.stringify({fileName,code:editor.value,edited:changes()}));
    } catch (_) {
      const note = document.querySelector('#nd-'+lang+' .ndp-note');
      note.textContent = 'Use Save to keep your draft.';
      note.removeAttribute('data-si');
    }
  }
  function stop() {
    token++;
    clearTimeout(deadline);
    if (worker) worker.terminate();
    worker = job = null;
    form.hidden = $('stop').hidden = true;
    $('run').hidden = false;
    $('check').disabled = false;
  }
  function reset() {
    stop();
    errorLine = null;
    $('message').hidden = true;
    $('empty').hidden = false;
    output.textContent = '';
    status('idle','Ready');
  }
  function load(code, name, dirty = false) {
    opening++;
    reset();
    fileName = name;
    $('name').textContent = name;
    editor.value = code;
    editor.scrollLeft = editor.scrollTop = 0;
    editor.setSelectionRange(0,0);
    cleanCode = dirty ? null : editor.value;
    edited = dirty;
    example.value = examples.some(x => x.code === code && x.name === name) ? name : '';
    paint();
    persist();
  }
  function canReplace() {
    return !changes() || confirm('දැනට ලියා ඇති code එක වෙනස් වේ. ඉදිරියට යන්නද?\nReplace the current draft? Use Save first to keep a copy.');
  }
  function changed() {
    opening++;
    if (worker || $('run').hidden || job || errorLine || $('empty').hidden) reset();
    edited = true;
    example.value = '';
    cancelAnimationFrame(paintFrame);
    paintFrame = requestAnimationFrame(paint);
    clearTimeout(draftTimer);
    draftTimer = setTimeout(persist,300);
  }
  function render(text, colors, backgrounds = []) {
    const lines = text.split('\n');
    if (!colors || lines.length > 3000 || (!colors.some(c => c >= 0) && !backgrounds.some(c => c >= 0))) {
      output.textContent = text;
    } else {
      const fragment = document.createDocumentFragment();
      lines.forEach((line,i) => {
        if (i) fragment.append('\n');
        if (!palette[colors[i]] && !palette[backgrounds[i]]) { fragment.append(line); return; }
        const span = document.createElement('span');
        if (palette[colors[i]]) span.style.color = palette[colors[i]];
        if (palette[backgrounds[i]]) span.style.backgroundColor = palette[backgrounds[i]];
        else if (colors[i] === 0) span.style.backgroundColor = '#cbd5e1';
        span.textContent = line;
        fragment.append(span);
      });
      output.replaceChildren(fragment);
    }
    output.scrollTop = output.scrollHeight;
  }
  function reveal(what) {
    if (!what.getClientRects().length) return;
    const box = what.getBoundingClientRect();
    if (box.bottom > innerHeight-12 || box.top < 0) what.scrollIntoView({block:'nearest'});
  }
  function fail(message, line) {
    stop();
    status('error','Error');
    $('empty').hidden = true;
    const box = $('message');
    box.hidden = false;
    box.textContent = message;
    errorLine = line;
    if (line) {
      const link = document.createElement('button');
      link.type = 'button';
      link.textContent = 'Go to line ' + line;
      link.onclick = () => focusLine(line);
      box.append(link);
    }
    paint();
    reveal(box);
  }
  function receive({data}) {
    if (data.stream){render(data.text);return}
    clearTimeout(deadline);
    render(data.text || '',data.colors,data.backgrounds);
    if (data.error) return fail(data.error,data.line);
    if (data.prompt) {
      status('waiting','Waiting for input');
      $('prompt').textContent = data.prompt + (data.remaining>1 && !['char','string'].includes(data.kind) ? '  (e.g. 15 25)' : '');
      input.placeholder = data.kind === 'boolean' ? 'TRUE / FALSE' : data.kind;
      input.value = '';
      form.hidden = false;
      output.scrollTop = output.scrollHeight;
      if (input.getClientRects().length) {
        input.focus({preventScroll:true});
        reveal(form);
      }
      return;
    }
    stop();
    status('ok',data.checked ? 'Syntax OK' : 'Finished');
    if (data.checked) output.textContent = 'Syntax OK. Select Run Program to execute.';
    else if (!data.text) output.textContent = 'Program finished without output.';
    reveal(output);
  }
  function send() {
    status('busy',job.checkOnly ? 'Checking…' : 'Running…');
    deadline = setTimeout(() => fail('Time limit reached. Check your loops.'),5000);
    if(py && job.shared && job.inputs.length){
      const flags=new Int32Array(job.shared,0,2);
      const bytes=new TextEncoder().encode(job.inputs[job.inputs.length-1]);
      new Uint8Array(job.shared,8).set(bytes);
      Atomics.store(flags,1,bytes.length);
      Atomics.store(flags,0,1);
      Atomics.notify(flags,0);
    }else{
      // Browsers without cross-origin isolation replay only the supplied inputs.
      if(py&&job.inputs.length)restartPython();
      worker.postMessage(job);
    }
  }
  let token=0;
  function restartPython(){
    worker?.terminate();
    worker=new Worker('js/python-worker.js',{type:'module'});
    worker.onmessage=receive;
    worker.onerror=e=>{e.preventDefault();fail('Python could not start. Open the site through its HTTP server in a modern browser.')};
  }
  async function run(checkOnly = false) {
    reset();
    paint();
    $('empty').hidden = true;
    const code = editor.value;
    if (!code.trim()) return fail('Open a '+ext+' file or choose an example first.');
    if (code.length > maxSource) return fail('Please use a smaller program.');
    try {
      const request=++token;
      let wasm,shared;
      if(py){
        status('busy','Loading Python…');
        $('run').hidden=true;
        $('stop').hidden=false;
        $('check').disabled=true;
        wasm=await once('micropython',async()=>{
          const res=await fetch('vendor/micropython.wasm');
          if(!res.ok)throw Error('Missing runtime');
          return res.arrayBuffer();
        });
        if(request!==token)return;
        if(self.crossOriginIsolated && typeof SharedArrayBuffer!=='undefined')shared=new SharedArrayBuffer(16400);
        restartPython();
      }else{
      worker = window.NDPascal.createWorker();
      worker.onmessage = receive;
      worker.onerror = event => {
        event.preventDefault();
        fail('The Pascal worker could not start. Open the site in a browser that supports Web Workers.');
      };
      }
      job = {code,wasm,shared,inputs:[],checkOnly,seed:Math.floor(Math.random()*4294967296)};
      $('run').hidden = true;
      $('stop').hidden = false;
      $('check').disabled = true;
      send();
    } catch (_) {
      fail('This interpreter is unavailable. Check the lab files and browser worker settings.');
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!job || form.hidden) return;
    if (job.inputs.length >= 1000) return fail('Input limit reached. Check your loop.');
    job.inputs.push(input.value);
    input.value = '';
    form.hidden = true;
    send();
  });
  $('run').onclick = () => run();
  $('check').onclick = () => run(true);
  $('stop').onclick = () => { stop(); status('idle','Stopped'); };
  $('open').onclick = () => $('file').click();
  $('file').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > maxSource * 4) return fail('Choose a smaller source file.');
    const token = ++opening;
    try {
      const bytes = await file.arrayBuffer();
      if (token !== opening) return;
      const view = new Uint8Array(bytes);
      const encoding = view[0]===255 && view[1]===254 ? 'utf-16le' :
                       view[0]===254 && view[1]===255 ? 'utf-16be' : 'utf-8';
      let code;
      try { code = new TextDecoder(encoding,{fatal:true}).decode(bytes); }
      catch (_) { code = new TextDecoder('windows-1252').decode(bytes); }
      if (code.length > maxSource || code.includes('\x00')) return fail('Choose a source text file under 100,000 characters.');
      if (canReplace()) load(code,file.name);
    } catch (_) { fail('Unable to open this file. Try a '+ext+' text file.'); }
  };
  $('save').onclick = () => {
    const program = !py && editor.value.match(/^\s*program\s+([a-z_]\w*)/im);
    const name = (program ? program[1] : fileName.replace(/\.[^.]*$/,'')) || 'Program';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([editor.value.replace(/\n/g,'\r\n')],{type:'text/plain;charset=utf-8'}));
    a.download = name + ext;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href),30000);
    cleanCode = editor.value;
    edited = false;
    fileName = $('name').textContent = a.download;
    persist();
  };
  example.add(new Option('Examples · උදාහරණ',''));
  example.options[0].disabled = true;
  examples.forEach(item => example.add(new Option(item.label,item.name)));
  example.onchange = () => {
    const item = examples.find(x => x.name === example.value);
    if (item && canReplace()) load(item.code,item.name);
    else example.value = '';
  };
  editor.addEventListener('scroll',scroll);
  editor.addEventListener('input',changed);
  for (const type of ['keyup','click','select','selectionchange']) editor.addEventListener(type,cursor);
  editor.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='s') {
      event.preventDefault(); $('save').click(); return;
    }
    if (event.key==='Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault(); run(); return;
    }
    if (event.key==='Tab' && !event.shiftKey || event.key==='Enter') {
      const before = editor.value.slice(0,editor.selectionStart);
      const line = before.slice(before.lastIndexOf('\n')+1);
      const indent = line.match(/^[ \t]*/)[0] + (py?(/:\s*(?:#.*)?$/.test(line)?'    ':''):(/\b(begin|then|do|repeat|else)\s*$/i.test(line) ? '  ' : ''));
      const insert = event.key==='Tab' ? (py?'    ':'  ') : '\n' + indent;
      if (editor.value.length+insert.length>maxSource) return;
      event.preventDefault();
      // Use the browser edit operation when available to retain native undo.
      if (!document.execCommand || !document.execCommand('insertText',false,insert)) {
        editor.setRangeText(insert,editor.selectionStart,editor.selectionEnd,'end');
        changed();
      }
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key==='F9' && editor.getClientRects().length) { event.preventDefault(); run(); }
  });
  window.addEventListener('pagehide',persist);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(editor);
  else window.addEventListener('resize',paint);
  window[py?'NDPython':'NDCharm'] = {
    pause(){if(worker||$('run').hidden){stop();status('idle','Stopped')}persist()},
    openProgram(code,name,execute) {
      if (!canReplace()) return;
      load(code,name,true);
      if (execute) run();
    },
    refresh:paint
  };
  let draft;
  try { draft = JSON.parse(localStorage.getItem(draftKey)); } catch (_) {}
  if (draft && typeof draft.code==='string' && typeof draft.fileName==='string' && draft.code.length <= maxSource)
    load(draft.code,draft.fileName,!!draft.edited);
  else load(examples[0].code,examples[0].name);
}
