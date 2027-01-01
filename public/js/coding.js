async function switchCodingMode(mode) {
    for (const item of ['web', 'algo', 'pascal']) {
        const active = item === mode;
        document.getElementById('coding-' + item + '-panel').classList.toggle('hidden', !active);
        const tab = document.getElementById('code-tab-' + item);
        tab.setAttribute('aria-pressed', String(active));
        tab.className = active ? 'px-4 py-2.5 rounded-xl bg-[#0F172A] text-white font-bold text-xs' : 'px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs';
    }
    await loadEditor(mode);
}
const webTemplates = {
    hello: `<!DOCTYPE html>\n<html>\n<body style="font-family:sans-serif; padding:16px;">\n  <h1 style="color:#2563EB;">Hello World! 👋</h1>\n  <p>Welcome to <b>ND ICT HUB</b> Coding Lab.</p>\n</body>\n</html>`,
    styled: `<!DOCTYPE html>\n<html>\n<head>\n<style>\n  .card { background:#0F172A; color:white; padding:20px; border-radius:14px; font-family:sans-serif; }\n  .btn { background:#2563EB; color:white; border:none; padding:8px 14px; border-radius:8px; }\n</style>\n</head>\n<body>\n  <div class="card">\n    <h2>G.C.E. O/L ICT</h2>\n    <p>Styled with CSS inside ND ICT HUB!</p>\n    <button class="btn">Click Me</button>\n  </div>\n</body>\n</html>`,
    js: `<!DOCTYPE html>\n<html>\n<body style="font-family:sans-serif; padding:16px;">\n  <h3>JS Simple Adder</h3>\n  <button onclick="document.getElementById('out').innerText = 25 + 40">Calculate 25 + 40</button>\n  <p id="out" style="font-weight:bold; color:#10B981;"></p>\n</body>\n</html>`,
    table: `<!DOCTYPE html>\n<html>\n<body style="font-family:sans-serif; padding:16px;">\n  <table border="1" cellpadding="8" style="border-collapse:collapse; width:100%;">\n    <tr style="background:#2563EB; color:white;"><th>Subject</th><th>Grade</th></tr>\n    <tr><td>ICT</td><td>A</td></tr>\n    <tr><td>Mathematics</td><td>A</td></tr>\n  </table>\n</body>\n</html>`
};

function loadWebTemplate(key) {
    document.getElementById('web-code-input').value = webTemplates[key];
    runWebCode();
}
function runWebCode() {
    document.getElementById('web-code-preview').srcdoc = document.getElementById('web-code-input').value;
}


async function loadEditor(mode){
  if(mode!=='algo')window.NDPython?.pause();
  if(mode!=='pascal')window.NDCharm?.pause();
  if(mode==='web')return;
  const lang=mode==='algo'?'python':'pascal', panel=el('coding-'+mode+'-panel');
  try{
    await once('editor/'+lang,async()=>{
      panel.textContent='Loading editor…';
      const [html]=await Promise.all([fragment(lang),asset('css/pascal.css'),asset('js/editor.js'),asset('js/'+lang+'-examples.js'),lang==='pascal'?asset('js/pascal-engine.js'):null]);
      panel.innerHTML=html;
      createLab(lang);
      translatePage();
    });
    (lang==='python'?window.NDPython:window.NDCharm).refresh();
  }catch(e){panel.textContent='Editor unavailable. Select this tab to try again.';console.error(e)}
}
