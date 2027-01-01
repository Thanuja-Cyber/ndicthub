// ND ICT HUB — 3D System Unit Explorer & Virtual PC Lab (Three.js)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const lite = document.documentElement.classList.contains('lite');
const D = window.PCDATA, $ = id => document.getElementById(id), V3 = THREE.Vector3;
const UNIT = 'models/system_unit_update.glb';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* ---------------- language (EN / සිංහල) ---------------- */
const lang = () => (typeof store !== 'undefined' && store.lang === 'en' ? 'en' : 'si');
const SI = () => (lang() === 'si' ? window.PCDATA_SI || null : null);
const UI = {
  si: { spinOn: '⏸ නවත්වන්න', spinOff: '▶ කරකවන්න', reset: '⟲ යළි සකසන්න', peel: '◫ ස්ථර ගලවන්න', assemble: '◫ එකලස් කරන්න',
    tSpin: 'ස්වයංක්‍රීය කරකැවීම', tReset: 'දසුන යළි සකසන්න', hint: 'ඇදගෙන කරකවන්න · Scroll කර zoom කරන්න · අංකයක් ඔබන්න',
    loading: '3D model එක load වෙමින්…', loadErr: '⚠ 3D model එක load වුණේ නැහැ. Site එක web server එකකින් (file:// නොවේ) open කරන්න — README බලන්න.',
    unitChip: 'පද්ධති ඒකකය (System Unit)', unitTitle: 'System Unit — පද්ධති ඒකකය', unitSub: 'සැබෑ 3D මාදිලිය • කරකවන්න, zoom කරන්න, ක්ලික් කරන්න',
    unitIntro: 'පරිගණකයේ අභ්‍යන්තර කොටස් 3D වලින් බලන්න. ඕනෑම අංකයක් (hotspot) මත ක්ලික් කර එම කොටසේ කාර්යය ඉගෙන ගන්න. ඉහළ ඇති chips වලින් වෙන් වෙන්ව CPU, GPU, RAM ආදිය ද පරීක්ෂා කළ හැක.',
    does: 'කරන කාර්යය', why: 'මෙය වැදගත් ඇයි?', problems: 'සාමාන්‍ය ගැටලු', prev: '‹ පෙර', next: 'ඊළඟ ›', overview: 'සමස්ත දසුන',
    parts: 'කොටස් (ක්ලික් කර අවධානය යොමු කරන්න)', real: 'සැබෑ ලෝකයේ:', funcs: 'කාර්යයන්', issues: 'සාමාන්‍ය ගැටලු', olTitle: '📘 සිංහලෙන් (O/L)',
    model: '3D model:', step: 'පියවර', optional: 'විකල්ප', check: 'පරීක්ෂා කරන්න:', back: '‹ ආපසු', nextStep: 'ඊළඟ පියවර ›', finish: 'අවසන් කරන්න (+50 XP) ✓',
    done: 'පරිගණකය එකලස් කිරීමේ පාඩම සම්පූර්ණයි! +50 XP', again: 'සුබ පැතුම්! ඔබ දැනටමත් මෙය සම්පූර්ණ කර ඇත.' },
  en: { spinOn: '⏸ Rotate', spinOff: '▶ Rotate', reset: '⟲ Reset', peel: '◫ Peel layers', assemble: '◫ Assemble',
    tSpin: 'Auto-rotate', tReset: 'Reset view', hint: 'Drag to rotate · Scroll to zoom · Tap a number',
    loading: 'Loading 3D model…', loadErr: '⚠ The 3D model could not be loaded. Open the site through a web server (not file://) — see the README.',
    unitChip: '🖥️ System Unit (Full)', unitTitle: 'System Unit', unitSub: 'Real 3D model • rotate, zoom & click',
    unitIntro: 'Explore the inside of a computer in 3D. Click any number (hotspot) to learn what that part does. Use the chips above to inspect the CPU, GPU, RAM and other parts one by one.',
    does: 'What it does', why: 'Why it matters', problems: 'Common problems', prev: '‹ Prev', next: 'Next ›', overview: 'Overview',
    parts: 'Parts (click to focus)', real: 'Real world:', funcs: 'Functions', issues: 'Common issues', olTitle: '',
    model: '3D model:', step: 'Step', optional: 'optional', check: 'Check:', back: '‹ Back', nextStep: 'Next step ›', finish: 'Finish (+50 XP) ✓',
    done: 'PC assembly lesson complete! +50 XP', again: 'Well done! You have already completed this.' }
};
const ui = k => UI[lang()][k];
const STATIC = { // static labels in index.html tagged with data-l="key"
  si: { title: 'පරිගණක පද්ධති ඒකකය (System Unit Explorer & Virtual PC Lab)', sub: 'පරිගණකයේ අභ්‍යන්තර කොටස්, දත්ත ගමන් කරන ආකාරය සහ පරිගණකයක් එකලස් කරන හැටි සිංහලෙන් ඉගෙන ගන්න.',
    m1: '1. කොටස් හඳුනාගැනීම', m2: '2. දත්ත ගමන් කරන හැටි', m3: '3. එකලස් කරමු & ප්‍රශ්න',
    f1: '1. පරිගණකය පණ ගැන්වීම (Boot Process)', f2: '2. ගණිතමය ගැටලුවක් විසඳීම (CPU + RAM)', f3: '3. ගොනුවක් සුරැකීම (RAM → Storage)',
    stepsLbl: 'පියවරෙන් පියවර විස්තරය', replay: '🔄 නැවත ක්‍රියාත්මක කරන්න (Replay)', quizH: '📝 O/L ICT දෘඪාංග ප්‍රශ්න' },
  en: { title: 'System Unit Explorer & Virtual PC Lab', sub: 'Learn the internal parts of a computer, how data flows, and how a PC is assembled — in English or Sinhala.',
    m1: '1. Identify the Parts', m2: '2. How Data Flows', m3: '3. Assemble & Quiz',
    f1: '1. Powering On (Boot Process)', f2: '2. Solving a Math Problem (CPU + RAM)', f3: '3. Saving a File (RAM → Storage)',
    stepsLbl: 'Step-by-step explanation', replay: '🔄 Replay', quizH: '📝 O/L ICT Hardware Quiz' }
};
/* localise content objects (Sinhala overlay from js/pc-data-si.js, matched by id) */
function locPart(p, kind) {
  const t = SI()?.[kind]?.[p.id];
  if (kind === 'cpuLayers') {
    return { id: p.id, number: p.number, name: t?.title || p.title, meshName: p.meshName, offset: p.hotspotOffset, description: t?.description || p.description,
      function: t?.purpose || p.purpose, importance: '', facts: t?.facts || p.facts, issues: t?.problems || p.problems };
  }
  return t ? { ...p, ...t } : p;
}
function locComp(c) {
  const t = SI()?.components?.[c.id]; if (!t) return c;
  const sl = window.PCDATA_SI.specLabels || {}, sv = window.PCDATA_SI.specValues || {};
  return { ...c, ...t, overview: { ...c.overview, ...t.overview }, specs: c.specs.map(x => ({ label: sl[x.label] || x.label, value: sv[x.value] || x.value })) };
}
const locAsm = a => { const t = SI()?.assembly?.[a.id]; return t ? { ...a, ...t } : a; };
const chipName = c => locComp(c).name;
const B = { ready: false, vis: false, spin: !lite, sel: null, parts: [], hl: [], tw: null, anims: [], tok: 0, model: null, url: '', over: null, hotsOn: true, pk: null, onPick: null, layers: null, exploded: false };
let frame=0, paused=false,lastRender=0, dirty=true;
function disposeModel(root){
  const resources=new Set();
  root.traverse(obj=>{
    if(obj.geometry)resources.add(obj.geometry);
    for(const material of [obj.material].flat().filter(Boolean)){
      resources.add(material);
      for(const value of Object.values(material))if(value?.isTexture)resources.add(value);
    }
  });
  resources.forEach(item=>{if(item.isTexture)item.image?.close?.();item.dispose()});
}
// Optimized models use Draco geometry compression (+ WebP textures); Meshopt kept for compatibility
const draco = new DRACOLoader().setDecoderPath('vendor/draco/').setWorkerLimit(lite?1:2);
const loader = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
let renderer, scene, camera, controls, stage, ring, floor, packet, clock;

/* ---------------- renderer / scene ---------------- */
function init() {
  if (B.ready) return;
  stage = document.createElement('div');
  stage.className = 'pcl-stage';
  stage.innerHTML = `<div class="pcl-hots"></div>
    <div class="pcl-hud"><button data-a="spin" title="${ui('tSpin')}">${ui(B.spin ? 'spinOn' : 'spinOff')}</button><button data-a="reset" title="${ui('tReset')}">${ui('reset')}</button><button data-a="explode" hidden>${ui('peel')}</button></div>
    <div class="pcl-hint">${ui('hint')}</div>
    <div class="pcl-load"><div class="pcl-bar"><i></i></div><span>${ui('loading')}</span></div>`;
  renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: lite?'low-power':'default' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite?1:1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  stage.prepend(renderer.domElement);
  scene = new THREE.Scene();
  if(!lite){
    const lights=new RoomEnvironment(), generator=new THREE.PMREMGenerator(renderer);
    scene.environment=generator.fromScene(lights,0.04).texture;
    generator.dispose();lights.dispose();
  }else scene.add(new THREE.HemisphereLight(0xffffff,0x8899bb,2.3));
  const key = new THREE.DirectionalLight(0xdbeafe, 1.5); key.position.set(2, 3, 2.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 1.1); rim.position.set(-3, 1.5, -2.5); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x8aa4d6, 0.35));
  camera = new THREE.PerspectiveCamera(40, 1, 0.02, 100);
  controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, autoRotateSpeed: 0.9 });
  controls.addEventListener('change',()=>{dirty=true});
  controls.addEventListener('start', () => { B.tw = null; });
  clock = new THREE.Clock();

  const c = document.createElement('canvas'); c.width = c.height = 128;
  const cx = c.getContext('2d'), g = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  cx.fillStyle = g; cx.fillRect(0, 0, 128, 128);
  floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 0.92, 64), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.6, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
  packet = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  packet.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.3, depthWrite: false })));
  packet.visible = false; scene.add(packet);

  B.hotsEl = stage.querySelector('.pcl-hots');
  B.loadEl = stage.querySelector('.pcl-load');
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(e => { B.vis = e[0].isIntersecting; }).observe(stage);
  stage.querySelector('.pcl-hud').addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'spin') { B.spin = !B.spin; e.target.textContent = ui(B.spin ? 'spinOn' : 'spinOff'); }
    if (a === 'reset') { clearSel(); B.onPick && B.onPick(null); }
    if (a === 'explode') toggleExplode(e.target);
  });
  B.ready = true;
  tick();
}
function resize() {
  if (!B.ready) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  dirty=true;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
function mount(slot) { init(); slot.appendChild(stage); resize(); }
function setLoad(on, p = 0, msg) {
  dirty=true;
  B.loadEl.classList.toggle('on', on);
  B.loadEl.querySelector('i').style.width = Math.max(8, p * 100) + '%';
  B.loadEl.querySelector('span').textContent = msg || ui('loading');
}

/* ---------------- model loading ---------------- */
async function showModel(url) {
  init();
  const tok=++B.tok;
  B.loadUrl=url;
  if(B.model && B.url===url){
    clearSel();overview(true);setLoad(false);return B.model;
  }
  clearAll();setLoad(true,0);
  let gltf;
  try {
    gltf=await loader.loadAsync(url,e=>{if(e.total&&tok===B.tok)setLoad(true,e.loaded/e.total)});
  } catch(e){
    if(tok===B.tok){console.error(e);setLoad(true,0,ui('loadErr'))}
    return null;
  }
  if(tok!==B.tok || paused){disposeModel(gltf.scene);return null}
  const root = gltf.scene;
  if (!root.userData.norm) {
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new V3()), c = box.getCenter(new V3());
    const s = 1 / Math.max(size.x, size.y, size.z, 1e-6);
    root.scale.multiplyScalar(s); root.position.set(-c.x * s, -c.y * s, -c.z * s); root.userData.norm = 1;
  }
  root.updateMatrixWorld(true);
  scene.add(root); B.model = root; B.url = url;
  const box = new THREE.Box3().setFromObject(root), sp = box.getBoundingSphere(new THREE.Sphere());
  B.over = { center: sp.center.clone(), radius: sp.radius };
  floor.position.set(sp.center.x, box.min.y - 0.004, sp.center.z); floor.scale.setScalar(sp.radius * 3.4);
  controls.minDistance = sp.radius * 0.3; controls.maxDistance = sp.radius * 8;
  overview(true); setLoad(false);
  return root;
}
function clearAll() {
  clearHL(); clearSel();
  if (B.layers && B.exploded) B.layers.forEach(l => { l.obj.position.y = l.from; });
  B.layers = null; B.exploded = false; B.anims = []; B.pk = null; packet.visible = false;
  if (B.model) {scene.remove(B.model);disposeModel(B.model);renderer.renderLists.dispose()}
  B.url="";B.over=null;B.list=null;B.tw=null;
  B.model = null; B.parts = []; B.hotsEl.replaceChildren();
  stage.querySelector('[data-a=explode]').hidden = true;
}

/* ---------------- parts / regions (same node-index lookup as the original PC Anatomy app) ---------------- */
function findNode(root, idx) {
  let c = 0; const st = [...root.children];
  while (st.length) {
    const n = st.pop();
    if (c === idx) return n;
    c++;
    for (let i = n.children.length - 1; i >= 0; i--) st.push(n.children[i]);
  }
  return null;
}
function byName(root, name) {
  return root.getObjectByName(name) || root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
}
function regionOf(root, p) {
  const objs = p.nodes ? p.nodes.map(i => findNode(root, i)).filter(Boolean) : [byName(root, p.meshName)].filter(Boolean);
  if (!objs.length) return null;
  const meshes = []; root.updateMatrixWorld(true);
  objs.forEach(o => o.traverse(m => m.isMesh && meshes.push(m)));
  const box = new THREE.Box3(); meshes.forEach(m => box.expandByObject(m));
  if (box.isEmpty()) return null;
  return { center: box.getCenter(new V3()), radius: box.getBoundingSphere(new THREE.Sphere()).radius, meshes };
}
function setParts(rawList, kind) {
  dirty=true;
  B.list = rawList; B.kind = kind;
  B.hotsEl.replaceChildren(); B.parts = [];
  if (!B.model) return;
  rawList.map(p => locPart(p, kind)).forEach((p, i) => {
    const reg = regionOf(B.model, p); if (!reg) return;
    const btn = document.createElement('button');
    btn.className = 'pcl-hot'; btn.dataset.label = p.name; btn.setAttribute('aria-label', p.name);
    btn.innerHTML = `<i>${p.number ?? i + 1}</i>`;
    btn.onclick = () => B.onPick && B.onPick(p.id);
    B.hotsEl.append(btn); B.parts.push({ p, reg, btn, pos: new V3() });
  });
  refreshPos();
}
function refreshPos() {
  B.parts.forEach(q => { const o = q.p.offset || [0, 1, 0.4]; q.pos.copy(q.reg.center).add(new V3(...o).multiplyScalar((q.reg.radius || 1) * 0.5)); });
}

/* ---------------- highlight / camera ---------------- */
const mats = m => (Array.isArray(m.material) ? m.material : [m.material]);
function setHL(meshes) {
  clearHL(); B.hl = meshes;
  meshes.forEach(m => {
    if (!m.userData.m0) { m.userData.m0 = m.material; m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone(); }
    mats(m).forEach(x => x.emissive && x.emissive.setHex(0x38bdf8));
  });
}
function clearHL() {
  dirty=true;
  B.hl.forEach(m => { if (m.userData.m0) { mats(m).forEach(x => x.dispose()); m.material = m.userData.m0; delete m.userData.m0; } });
  B.hl = [];
}
function flyTo(pos, tgt, dur = 1.1) {
  if (reduce) { camera.position.copy(pos); controls.target.copy(tgt); return; }
  B.tw = { t0: performance.now() / 1000, dur, p0: camera.position.clone(), q0: controls.target.clone(), p1: pos, q1: tgt };
}
function focus(reg, view) {
  const dir = new V3(...(view || [0.5, 0.4, 1])).normalize();
  flyTo(reg.center.clone().add(dir.multiplyScalar(Math.max(reg.radius * 3.2, 0.45))), reg.center.clone());
}
function overview(snap) {
  const o = B.over, pos = o.center.clone().add(new V3(0.55, 0.32, 1).normalize().multiplyScalar(o.radius * 3.3));
  if (snap) { camera.position.copy(pos); controls.target.copy(o.center); controls.update(); B.tw = null; } else flyTo(pos, o.center.clone());
}
function pick(id) {
  const q = B.parts.find(x => x.p.id === id); if (!q) return null;
  B.sel = id; setHL(q.reg.meshes); focus(q.reg, q.p.view);
  ring.visible = true; ring.position.copy(q.reg.center); ring.scale.setScalar(q.reg.radius * 0.55);
  return q;
}
function clearSel() { B.sel = null; clearHL(); if (ring) ring.visible = false; if (B.over && B.model) overview(false); }

/* CPU layer peel */
function toggleExplode(btn) {
  if (!B.layers) return;
  B.exploded = !B.exploded; const now = performance.now() / 1000;
  B.layers.forEach((l, i) => B.anims.push({ obj: l.obj, from: l.obj.position.y, to: B.exploded ? l.from + l.delta : l.from, t0: now + i * 0.09, dur: 1.2 }));
  if (btn) btn.textContent = ui(B.exploded ? 'assemble' : 'peel');
}
function setupLayers() {
  B.layers = D.cpuLayers.map(l => {
    const obj = byName(B.model, l.meshName); if (!obj) return null;
    const ps = new V3().setFromMatrixScale(obj.parent ? obj.parent.matrixWorld : new THREE.Matrix4()).y || 1;
    return { obj, from: obj.position.y, delta: l.lift / ps };
  }).filter(Boolean);
  stage.querySelector('[data-a=explode]').hidden = !B.layers.length;
  stage.querySelector('[data-a=explode]').textContent = ui('peel');
}

/* ---------------- render loop ---------------- */
const tv = new V3();
function tick() {
  if(paused)return;
  frame=requestAnimationFrame(tick);
  if(performance.now()-lastRender<(lite?48:30))return;
  lastRender=performance.now();
  if (!B.vis || document.hidden) return;
  if(B.tw||B.pk||B.anims.length)dirty=true;
  const t = clock.getElapsedTime(), now = performance.now() / 1000;
  if (B.tw) {
    const k = Math.min(1, (now - B.tw.t0) / B.tw.dur), e = ease(k);
    camera.position.lerpVectors(B.tw.p0, B.tw.p1, e); controls.target.lerpVectors(B.tw.q0, B.tw.q1, e);
    if (k >= 1) B.tw = null;
  }
  controls.autoRotate = B.spin && !B.sel && !B.tw && !reduce;
  controls.update();
  // Keep the last frame on screen when a lightweight device is idle.
  if ((lite || reduce) && !dirty && !controls.autoRotate) return;
  dirty=false;
  if (B.anims.length) {
    B.anims = B.anims.filter(a => {
      const k = Math.min(1, Math.max(0, (now - a.t0) / a.dur)); a.obj.position.y = a.from + (a.to - a.from) * ease(k); return k < 1;
    });
    B.parts.forEach(q => { q.reg = regionOf(B.model, q.p) || q.reg; }); refreshPos();
  }
  const pu = 0.3 + 0.22 * Math.sin(t * 3.4);
  B.hl.forEach(m => mats(m).forEach(x => { if (x.emissive) x.emissiveIntensity = pu; }));
  ring.material.opacity = 0.45 + 0.25 * Math.sin(t * 3);
  if (B.pk) {
    const k = (now - B.pk.t0) / B.pk.dur, e = ease(Math.min(1, Math.max(0, k)));
    packet.position.lerpVectors(B.pk.a, B.pk.b, e).y += Math.sin(Math.PI * e) * 0.09;
    packet.scale.setScalar(1 + 0.25 * Math.sin(t * 12));
    if (k > 1.25) { B.pk = null; packet.visible = false; }
  }
  const w = stage.clientWidth, h = stage.clientHeight;
  B.parts.forEach(q => {
    tv.copy(q.pos).project(camera);
    const off = !B.hotsOn || !!B.tw || tv.z > 1;
    q.btn.classList.toggle('off', off);
    if (!off) q.btn.style.transform = `translate3d(${(tv.x * 0.5 + 0.5) * w - 15}px,${(-tv.y * 0.5 + 0.5) * h - 15}px,0)`;
    q.btn.classList.toggle('on', q.p.id === B.sel);
    q.btn.classList.toggle('dim', !!B.sel && q.p.id !== B.sel);
  });
  renderer.render(scene, camera);
}

/* ================= MODE 1 : EXPLORER ================= */
const EMOJI = { cpu: '🧠', motherboard: '🧩', ram: '🧮', gpu: '🎮', ssd: '💾', 'm2-ssd': '⚡', hdd: '📀', 'power-supply': '🔌', 'cpu-cooler': '❄️', 'case-fans': '🌀', keyboard: '⌨️', mouse: '🖱️', monitor: '🖥️', ups: '🔋' };
const SIMAP = { cpu: 'cpu', ram: 'ram', motherboard: 'motherboard', psu: 'psu', gpu: 'gpu', 'm2-ssd': 'storage', ssd: 'storage' };
const X = { kind: 'unit', id: null, sel: null };

function buildChips() {
  const el = $('pcl-chips');
  const chips = [{ k: 'unit', id: null, t: ui('unitChip') }, ...D.components.filter(c => c.id !== 'pc-case').map(c => ({ k: 'comp', id: c.id, t: `${EMOJI[c.id] || '🔧'} ${chipName(c)}` }))];
  el.innerHTML = chips.map(c => `<button class="pcl-chip${c.k === X.kind && (c.id || null) === X.id ? ' on' : ''}" role="tab" data-k="${c.k}" data-id="${c.id || ''}">${esc(c.t)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('.pcl-chip'); if (b) loadEntry(b.dataset.k, b.dataset.id || null); };
}
async function loadEntry(kind, id) {
  X.kind = kind; X.id = id; X.sel = null;
  document.querySelectorAll('.pcl-chip').forEach(c => c.classList.toggle('on', c.dataset.k === kind && (c.dataset.id || null) === id));
  const comp = kind === 'comp' ? D.components.find(c => c.id === id) : null;
  renderInfo();
  const root = await showModel(kind === 'unit' ? UNIT : comp.model);
  if (!root) return;
  B.hotsOn = true; B.onPick = onExplorePick;
  if (kind === 'comp' && id === 'cpu') setupLayers();
  setParts(kind === 'unit' ? D.units : id === 'motherboard' ? D.mobo : id === 'cpu' ? D.cpuLayers : [], kind === 'unit' ? 'units' : id === 'motherboard' ? 'mobo' : 'cpuLayers');
  renderInfo();
}
function onExplorePick(id) {
  if (!id) { X.sel = null; clearSel(); } else { X.sel = id; pick(id); }
  renderInfo();
}
const list = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
// The supplied CPU GLB is a single mesh. Describe its internal layers separately.
function cpuNotes(){
  if(X.id!=='cpu'||B.layers?.length)return '';
  const labels=D.cpuLayers.map(layer=>locPart(layer,'cpuLayers'));
  return '<div class="cpu-notes"><b>'+(lang()==='si'?'සැකසුම් ඒකකයේ ස්ථර':'CPU package layers')+'</b>'+
    labels.map(x=>`<details><summary>${esc(x.name)}</summary><p>${esc(x.description)}</p></details>`).join('')+'</div>';
}
function renderInfo() {
  const el = $('pcl-info'), comp = X.kind === 'comp' ? locComp(D.components.find(c => c.id === X.id)) : null;
  const q = B.parts.find(x => x.p.id === X.sel), p = q?.p;
  let h = '';
  if (p) {
    const si = lang() === 'si' && X.kind === 'unit' && typeof sysUnitParts !== 'undefined' ? sysUnitParts.internal.find(s => s.id === SIMAP[p.id]) : null;
    h = `<div class="flex items-center gap-2"><span class="pcl-num">${p.number}</span><h3 class="text-base font-extrabold text-slate-900">${esc(p.name)}</h3></div>
      <p class="text-xs leading-relaxed text-slate-600">${esc(p.description)}</p>
      ${p.function ? `<div class="p-3 rounded-xl bg-blue-50/80 border border-blue-100 text-xs"><b class="text-blue-700">${ui('does')}</b><p class="mt-1 text-slate-700">${esc(p.function)}</p></div>` : ''}
      ${p.importance ? `<div class="p-3 rounded-xl bg-amber-50/80 border border-amber-100 text-xs"><b class="text-amber-700">${ui('why')}</b><p class="mt-1 text-slate-700">${esc(p.importance)}</p></div>` : ''}
      ${p.facts?.length ? `<ul class="list-disc pl-4 space-y-1 text-xs text-slate-600">${list(p.facts)}</ul>` : ''}
      ${p.issues?.length ? `<div class="text-xs"><b class="text-rose-600">${ui('problems')}</b><ul class="list-disc pl-4 mt-1 space-y-1 text-slate-600">${list(p.issues)}</ul></div>` : ''}
      ${si ? `<div class="p-3 rounded-xl bg-emerald-50/80 border border-emerald-100 text-xs space-y-1.5"><b class="text-emerald-700">${ui('olTitle')}</b><p class="text-slate-700">${si.func}</p><p class="text-slate-700">${si.exam}</p><p class="text-slate-500 italic">${si.analogy}</p></div>` : ''}
      <div class="flex gap-2 pt-1"><button data-act="prev" class="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold">${ui('prev')}</button><button data-act="next" class="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold">${ui('next')}</button><button data-act="back" class="ml-auto px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">${ui('overview')}</button></div>`;
  } else {
    const partsBtns = B.parts.length ? `<div class="text-xs font-bold text-slate-700 pt-1">${ui('parts')}</div><div class="grid grid-cols-2 gap-1.5">${B.parts.map(x => `<button data-act="pick" data-id="${x.p.id}" class="text-left px-2.5 py-2 rounded-xl bg-white/70 border border-slate-200 text-[11px] font-semibold hover:border-blue-400"><span class="pcl-num !w-5 !h-5 !text-[10px] mr-1">${x.p.number}</span>${esc(x.p.name)}</button>`).join('')}</div>` : '';
    if (comp) {
      h = `<div><h3 class="text-base font-extrabold text-slate-900">${esc(comp.name)}</h3><p class="text-[11px] font-bold text-blue-600">${esc(comp.tagline)}</p></div>
        <p class="text-xs leading-relaxed text-slate-600">${esc(comp.overview.description)}</p>${cpuNotes()}
        <p class="text-xs leading-relaxed text-slate-600"><b>${ui('real')}</b> ${esc(comp.overview.realWorld)}</p>
        <div class="p-3 rounded-xl bg-amber-50/80 border border-amber-100 text-xs text-slate-700">💡 ${esc(comp.overview.fact)}</div>
        <table class="w-full text-[11px] border-collapse">${comp.specs.map(s => `<tr class="border-b border-slate-200/70"><td class="py-1.5 pr-2 font-bold text-slate-500">${esc(s.label)}</td><td class="py-1.5 text-slate-800">${esc(s.value)}</td></tr>`).join('')}</table>
        <div class="text-xs"><b class="text-blue-700">${ui('funcs')}</b><ul class="list-disc pl-4 mt-1 space-y-1 text-slate-600">${list(comp.functions)}</ul></div>
        <div class="text-xs"><b class="text-rose-600">${ui('issues')}</b><ul class="list-disc pl-4 mt-1 space-y-1 text-slate-600">${list(comp.issues)}</ul></div>${partsBtns}
        ${comp.credits ? `<p class="text-[10px] text-slate-400 leading-snug">${ui('model')} ${esc(comp.credits)}</p>` : ''}`;
    } else {
      h = `<div><h3 class="text-base font-extrabold text-slate-900">${ui('unitTitle')}</h3><p class="text-[11px] font-bold text-blue-600">${ui('unitSub')}</p></div>
        <p class="text-xs leading-relaxed text-slate-600">${ui('unitIntro')}</p>${partsBtns}
        <p class="text-[10px] text-slate-400 leading-snug">${ui('model')} "Dream Computer Setup" by Daniel Cardona (CC BY 4.0).</p>`;
    }
  }
  el.innerHTML = `<div class="pcl-fade space-y-3">${h}</div>`;
}
function nav(d) {
  if (!B.parts.length) return; const i = B.parts.findIndex(x => x.p.id === X.sel);
  onExplorePick(B.parts[(i + d + B.parts.length) % B.parts.length].p.id);
}

/* ================= MODE 2 : DATA FLOW (3D) ================= */
const CODE = { PSU: 'psu', BIOS: 'motherboard', CPU: 'cpu', SSD: 'm2-ssd', RAM: 'ram', MON: 'gpu', IN: 'motherboard' };
const F = { type: 'boot', i: 0, timer: null };
const flowOf = type => { const sc = flowScenarios[type]; return lang() === 'en' && sc.en ? { ...sc, title: sc.en.title, steps: sc.steps.map((s, i) => ({ ...s, text: sc.en.steps[i] })) } : sc; };
const stopFlow = () => { clearInterval(F.timer); F.timer = null; };
async function startFlow(type = F.type) {
  stopFlow(); F.type = type;
  ['boot', 'calc', 'save'].forEach(k => { const b = $('sim-flow-btn-' + k); if (b) b.className = k === type ? 'p-3 rounded-xl border-2 border-blue-600 bg-blue-50 text-left transition' : 'p-3 rounded-xl border-2 border-slate-200 bg-white hover:border-blue-400 text-left transition'; });
  $('su-flow-title').textContent = flowOf(type).title;
  if (B.url !== UNIT || !B.parts.length) { const r = await showModel(UNIT); if (!r) return; setParts(D.units, 'units'); }
  B.hotsOn = false; B.onPick = null;
  goStep(0);
  F.timer = setInterval(() => { if (F.i < flowOf(F.type).steps.length - 1) goStep(F.i + 1); else stopFlow(); }, 3800);
}
function flowText(i) {
  const sc = flowOf(F.type);
  $('su-flow-title').textContent = sc.title;
  $('su-flow-step-badge').textContent = `${ui('step')} ${i + 1} / ${sc.steps.length}`;
  $('su-flow-steps-list').innerHTML = sc.steps.map((s, n) => `<button data-i="${n}" class="pcl-step ${n === i ? 'on' : ''}">${s.text}</button>`).join('');
}
function goStep(i) {
  F.i = i; const sc = flowOf(F.type), st = sc.steps[i];
  flowText(i);
  const a = B.parts.find(x => x.p.id === CODE[st.from]), b = B.parts.find(x => x.p.id === CODE[st.to]) || a;
  if (!b) return;
  B.sel = b.p.id; setHL(b.reg.meshes); ring.visible = true; ring.position.copy(b.reg.center); ring.scale.setScalar(b.reg.radius * 0.55);
  const A = a || b, mid = A.reg.center.clone().add(b.reg.center).multiplyScalar(0.5), r = A.reg.center.distanceTo(b.reg.center) / 2 + Math.max(A.reg.radius, b.reg.radius);
  flyTo(mid.clone().add(new V3(0.45, 0.5, 1).normalize().multiplyScalar(Math.max(r * 2.6, 0.7))), mid);
  if (a && a !== b) setTimeout(() => { if (F.i === i) { B.pk = { a: A.reg.center.clone(), b: b.reg.center.clone(), t0: performance.now() / 1000, dur: 1.5 }; packet.visible = true; } }, 900);
}

/* ================= MODE 3 : ASSEMBLY GUIDE ================= */
const A = { i: 0 };
function renderAsm(i) {
  const s = locAsm(D.assembly[i]), n = D.assembly.length;
  $('pcl-asm').innerHTML = `<div class="pcl-fade space-y-3">
    <div class="flex items-center justify-between gap-2"><span class="text-[11px] font-bold text-blue-600">${ui('step')} ${i + 1} / ${n}${s.optional ? ' • ' + ui('optional') : ''}</span>
      <div class="flex-1 max-w-[180px] h-1.5 rounded-full bg-slate-200 overflow-hidden"><i class="block h-full bg-gradient-to-r from-blue-600 to-sky-400" style="width:${((i + 1) / n) * 100}%"></i></div></div>
    <h3 class="text-base font-extrabold text-slate-900">${esc(s.title)}</h3><p class="text-xs text-slate-600 leading-relaxed">${esc(s.description)}</p>
    <ul class="list-disc pl-4 space-y-1 text-xs text-slate-600">${list(s.instructions)}</ul>
    <div class="p-3 rounded-xl bg-emerald-50/80 border border-emerald-100 text-xs text-slate-700">✅ <b>${ui('check')}</b> ${esc(s.check)}</div>
    <div class="flex flex-wrap gap-1.5">${D.assembly.map((x, k) => `<button data-i="${k}" class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${k === i ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}">${esc(locAsm(x).shortTitle)}</button>`).join('')}</div>
    <div class="flex gap-2"><button data-d="-1" ${i === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold disabled:opacity-40">${ui('back')}</button>
      <button data-d="1" class="ml-auto px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">${i === n - 1 ? ui('finish') : ui('nextStep')}</button></div></div>`;
}
async function showAsm(i) {
  A.i = i; const s = D.assembly[i], url = s.model || UNIT;
  renderAsm(i);
  B.hotsOn = false; B.onPick = null;
  if (B.url !== url || !B.model) { const r = await showModel(url); if (!r) return; } else clearSel();
  setParts([], '');
}
function finishAsm() {
  if (typeof store !== 'undefined' && !store.pcAsmDone) {
    store.pcAsmDone = true; store.xp += 50; saveStore(); updateAllUI();
    showToast(ui('done'), 'success');
  } else if (typeof showToast === 'function') showToast(ui('again'), 'info');
}

/* ================= wiring ================= */
const SLOT = { explore: 'pcl-slot-explore', flow: 'pcl-slot-flow', build: 'pcl-slot-build' };
const ACT = 'su-mode-btn px-3.5 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs', IDLE = 'su-mode-btn px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs';
let mode = 'explore', activated = false;
function setMode(m) {
  mode = m; stopFlow();
  ['explore', 'flow', 'build'].forEach(k => { $('su-view-' + k).classList.toggle('hidden', k !== m); $('su-mode-' + k).className = k === m ? ACT : IDLE; });
  mount($(SLOT[m])); buildChips();
  if (m === 'explore') loadEntry(X.kind, X.id); else if (m === 'flow') startFlow(F.type); else showAsm(A.i);
}
const leave = el => new Promise(r => {
  if (!el || reduce) return r();
  el.classList.add('is-leaving'); setTimeout(() => { el.classList.remove('is-leaving'); r(); }, 170);
});
function pause(){
  if(!B.ready||paused)return;
  paused=true;stopFlow();cancelAnimationFrame(frame);B.tok++;
  if(lite||!B.model){clearAll();activated=false;}
}
function activate(){
  if(paused){paused=false;tick()}
  if(!activated){setMode(mode);activated=true}
  else resize();
}
window.switchSysUnitMode = async m => {
  const cur = document.querySelector('[id^="su-view-"]:not(.hidden)');
  if (cur && cur.id !== 'su-view-' + m) await leave(cur);
  setMode(m);
};
window.runSysUnitSimulation = t => startFlow(t);
window.replayCurrentFlow = () => startFlow(F.type);

$('pcl-info').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'pick') onExplorePick(b.dataset.id); else if (a === 'back') onExplorePick(null); else nav(a === 'next' ? 1 : -1);
});
$('su-flow-steps-list').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { stopFlow(); goStep(+b.dataset.i); } });
$('pcl-asm').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.i) return showAsm(+b.dataset.i);
  if (b.dataset.d) { const n = A.i + +b.dataset.d; if (n >= D.assembly.length) finishAsm(); else showAsm(n); }
});
/* ---------------- language switch ---------------- */
function applyLang() {
  const L = lang();
  document.documentElement.lang = L === 'en' ? 'en' : 'si';
  document.querySelectorAll('[data-l]').forEach(el => { const v = STATIC[L][el.dataset.l]; if (v) el.textContent = v; });
  document.querySelectorAll('[data-lang-btn]').forEach(b => {
    const on = b.dataset.langBtn === L;
    b.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition ' + (on ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white');
    b.setAttribute('aria-pressed', on);
  });
  buildChips();
  if (B.ready) {
    const h = stage.querySelector('.pcl-hud').children;
    h[0].textContent = ui(B.spin ? 'spinOn' : 'spinOff'); h[0].title = ui('tSpin'); h[1].textContent = ui('reset'); h[1].title = ui('tReset');
    h[2].textContent = ui(B.exploded ? 'assemble' : 'peel');
    stage.querySelector('.pcl-hint').textContent = ui('hint');
    if (!B.loadEl.classList.contains('on')) B.loadEl.querySelector('span').textContent = ui('loading');
    if (B.list) setParts(B.list, B.kind);
  }
  if (mode === 'explore') renderInfo(); else if (mode === 'flow') flowText(F.i); else renderAsm(A.i);
  if (typeof renderSysUnitQuiz === 'function') renderSysUnitQuiz();
}
window.setLabLang = l => { if (lang() !== l && typeof toggleLanguage === 'function') toggleLanguage(); };
const _tl = window.toggleLanguage;
if (typeof _tl === 'function') window.toggleLanguage = function (...a) { const r = _tl.apply(this, a); applyLang(); return r; };
applyLang();
window.PCLAB = { activate,pause, setMode, B, applyLang };
