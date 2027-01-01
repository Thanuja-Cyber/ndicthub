function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const DB_KEY = 'nd_ict_hub_v3';

const initialData = {
    registered: false,
    studentName: 'Kavindu',
    studentGrade: 'Grade 11',
    studentAvatar: '👨‍💻',
    studentPhoto: '',
    lang: 'si',
    xp: 420,
    streak: 7,
    lastActiveDate: new Date().toDateString(),
    completedLessonIds: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'],
    quizAttempts: 12,
    quizCorrectTotal: 102,
    quizQuestionsTotal: 120,
    lessons:[], announcements:[], recordings:[], papers:[], posts:[], zoomUrl:'https://zoom.us', pcAsmDone:false
};
let store = loadProfile(initialData);
function saveStore(){try{saveProfile()}catch{showToast('Browser storage full.','error')}updateAllUI()}
async function completeStudentRegistration() {
    const name = document.getElementById('reg-name').value.trim();
    const grade = document.getElementById('reg-grade').value;
    const avatar = document.getElementById('reg-avatar').value;
    const code = document.getElementById('reg-code').value.trim().toUpperCase();

    if (!name) {
        showToast('කරුණාකර ඔබේ නම ඇතුළත් කරන්න.', 'error');
        return;
    }

    if(store.codeRequired)try{await api({op:'register',code})}catch(err){showToast(err.message,'error');return}
    store.registered = true;
    store.studentName = name;
    store.studentGrade = grade;
    store.studentAvatar = avatar;
    store.studentPhoto = "";
    saveStore();

    document.getElementById('auth-gate').classList.add('hidden');
    document.getElementById('auth-gate').classList.remove('flex');
    showToast(`ආයුබෝවන්, ${name}! ND ICT HUB වෙත සාදරයෙන් පිළිගනිමු.`, 'success');
}

function instantDemoLogin() {
    store.registered = true;
    store.studentName = 'Kavindu';
    store.studentGrade = 'Grade 11';
    store.studentAvatar = '👨‍💻';
    store.studentPhoto = '';
    saveStore();
    document.getElementById('auth-gate').classList.add('hidden');
    document.getElementById('auth-gate').classList.remove('flex');
    showToast('Logged in as Kavindu (Grade 11 Demo)', 'info');
}

function openAuthGateForSwitch() {
    document.getElementById('reg-name').value = store.studentName;
    document.getElementById('reg-grade').value = store.studentGrade;
    document.getElementById('reg-code').value = '';
    const gate = document.getElementById('auth-gate');
    gate.classList.remove('hidden');
    gate.classList.add('flex');
}

function toggleSidebar() {
    document.getElementById('left-sidebar').classList.toggle('-translate-x-full');
    document.getElementById('mobile-backdrop').classList.toggle('hidden');
}

let ndCurrent = 'dashboard';
const ndHistory = [];
function ndBack() {
    if (ndCurrent === 'quiz' && document.getElementById('quiz-lobby').classList.contains('hidden')) {
        if (!document.getElementById('quiz-stage').classList.contains('hidden') && !confirm('Leave this quiz? Current attempt will be lost.')) return;
        resetQuizArena(); return;
    }
    switchTab(ndHistory.pop() || 'dashboard', false);
}
function ndHome() {
    if (ndCurrent === 'quiz' && !document.getElementById('quiz-stage').classList.contains('hidden') && !confirm('Leave this quiz? Current attempt will be lost.')) return;
    if (ndCurrent === 'quiz') resetQuizArena();
    switchTab('dashboard');
}

async function switchTab(tabId,record=true){
    if(!await prepareView(tabId))return false;
    if (tabId !== ndCurrent) {
        if (record) ndHistory.push(ndCurrent);
        ndCurrent = tabId;
        window.scrollTo(0, 0);
    }
    document.querySelectorAll('.module-view').forEach(sec => sec.classList.add('hidden'));
    const activeSec = document.getElementById(`view-${tabId}`);
    if (activeSec) activeSec.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.className = 'nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition';
        if (btn.dataset.tab === tabId) {
            btn.className = 'nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold bg-[#0F172A] text-white transition';
        }
    });

    if (window.innerWidth < 1024 && !document.getElementById('left-sidebar').classList.contains('-translate-x-full')) {
        toggleSidebar();
    }

    enterView(tabId);
    return true;
}
function toggleLanguage() {
    store.lang = store.lang === 'si' ? 'en' : 'si';
    saveStore();
    document.querySelectorAll('[data-si]').forEach(el => {
        el.textContent = el.getAttribute(`data-${store.lang}`);
    });
    translatePage();
    showToast(store.lang === 'si' ? 'භාෂාව: සිංහල' : 'Language: English', 'info');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const bg = type === 'success' ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
             : type === 'error' ? 'bg-rose-900 text-rose-100 border-rose-700'
             : 'bg-[#0F172A] text-white border-slate-700';
    const el = document.createElement('div');
    el.className = `pointer-events-auto p-3.5 rounded-xl border shadow-xl text-xs font-semibold flex items-center gap-2 transition-all ${bg}`;
    el.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '⚠️' : '💡'}</span><span>${esc(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
}

function openModal(title, body, footer = '') {
    document.getElementById('modal-title').innerHTML = title;
    document.getElementById('modal-body').innerHTML = body;
    document.getElementById('modal-footer').innerHTML = footer;
    const m = document.getElementById('app-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeModal() {
    const m = document.getElementById('app-modal');
    m.classList.remove('nd-wide');
    document.getElementById('modal-body').replaceChildren();
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function joinZoomClass() {
    window.open(store.zoomUrl || 'https://zoom.us', '_blank','noopener');
}

function runGlobalSearch(val) {
    const drawer = document.getElementById('search-drawer');
    const grid = document.getElementById('search-results-grid');
    const q = val.trim().toLowerCase();
    if (!q) { drawer.classList.add('hidden'); return; }

    const results = [];
    store.lessons.forEach(l => {
        if (l.title.toLowerCase().includes(q) || l.si.toLowerCase().includes(q)) {
            results.push({ tag: l.grade, title: l.title, sub: l.si, action: `switchTab('lessons')` });
        }
    });


    drawer.classList.remove('hidden');
    grid.innerHTML = results.length
        ? results.map(r => `
            <button onclick="${r.action}; closeSearchDrawer();" class="p-3 rounded-xl border border-slate-200 hover:border-blue-500 bg-slate-50 text-left">
                <span class="text-[10px] font-bold text-blue-600 uppercase">${esc(r.tag)}</span>
                <p class="text-xs font-bold text-slate-900 mt-0.5">${esc(r.title)}</p>
                <p class="text-[11px] text-slate-500">${esc(r.sub)}</p>
            </button>`).join('')
        : `<p class="text-xs text-slate-500">No matching results found.</p>`;
}

function closeSearchDrawer() {
    document.getElementById('global-search').value = '';
    document.getElementById('search-drawer').classList.add('hidden');
}

/* =========================================================================
   4. LESSONS MODULE
   ========================================================================= */
let currentLessonFilter = 'All';
function filterLessons(grade) {
    currentLessonFilter = grade;
    document.querySelectorAll('.lesson-filter-btn').forEach(b => {
        b.className = 'lesson-filter-btn px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold';
    });
    event.target.className = 'lesson-filter-btn px-3.5 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold';
    renderLessonsGrid();
}

function renderLessonsGrid() {
    const list = currentLessonFilter === 'All' ? store.lessons : store.lessons.filter(l => l.grade==='Both'||l.grade === currentLessonFilter);
    document.getElementById('lessons-grid').innerHTML = list.map(l => {
        const done = store.completedLessonIds.includes(l.id);
        return `
            <div class="bg-white rounded-2xl border border-slate-200 border-t-4 ${l.grade === 'Grade 10' ? 'border-t-blue-600' : 'border-t-amber-500'} p-5 shadow-card flex flex-col justify-between space-y-4">
                <div>
                    <div class="flex items-center justify-between mb-2">
                        <span class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">${esc(l.grade)} • ${esc(l.unit)}</span>
                        <button onclick="toggleLessonDone('${l.id}')" class="text-xs font-bold ${done ? 'text-emerald-600' : 'text-slate-400 hover:text-blue-600'}">
                            ${done ? '✅ Completed' : '⭕ Mark Complete'}
                        </button>
                    </div>
                    <h3 class="font-extrabold text-sm text-slate-900">${esc(l.title)}</h3>
                    <p class="text-xs font-semibold text-blue-600 mt-0.5">${esc(l.si)}</p>
                    <p class="text-xs text-slate-500 mt-2 leading-relaxed">${esc(l.summary)}</p>
                </div>
                <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <a ${l.videoUrl?'':'hidden'} href="${esc(l.videoUrl)}" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-rose-600 hover:underline">▶ Watch Video</a>
                    <button onclick="switchTab('quiz')" class="text-xs font-bold text-slate-700 hover:text-blue-600">Practice Quiz →</button>
                </div>
            </div>
        `;
    }).join('');
}

function toggleLessonDone(id) {
    const idx = store.completedLessonIds.indexOf(id);
    if (idx > -1) store.completedLessonIds.splice(idx, 1);
    else {
        store.completedLessonIds.push(id);
        store.xp += 25;
        showToast('Lesson Completed! +25 XP', 'success');
    }
    saveStore();
    renderLessonsGrid();
}
let paperFilterGrade = 'All';
function filterPapers(g) {
    paperFilterGrade = g;
    document.querySelectorAll('.paper-filter').forEach(b => {
        b.className = 'paper-filter px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold';
    });
    event.target.className = 'paper-filter px-3.5 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold';
    renderPapersGrid();
}

function renderPapersGrid() {
    const list = paperFilterGrade === 'All' ? store.papers : store.papers.filter(p => p.grade==='Both'||p.grade === paperFilterGrade);
    document.getElementById('papers-list-grid').innerHTML = list.map(p => `
        <div class="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-rose-500 p-5 shadow-card flex flex-col justify-between space-y-4">
            <div>
                <div class="flex items-center justify-between mb-2">
                    <span class="px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 font-bold text-[11px]">${esc(p.grade)} • ${esc(p.category)}</span>
                    <span class="font-mono text-xs text-slate-500">⏱️ ${esc(p.duration)}</span>
                </div>
                <h3 class="font-extrabold text-sm text-slate-900">${esc(p.title)}</h3>
            </div>
            <div class="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                <button onclick="startTopicMockPaper('${p.topic}')" class="px-4 py-2 rounded-xl bg-[#0F172A] text-white font-bold text-xs">Start Timed Mock Exam</button>
                ${p.paperUrl?'<a class="nd-action" rel="noopener" target="_blank" href="'+esc(p.paperUrl)+'">Open paper ↗</a>':''}
                <a ${p.videoUrl?'':'hidden'} href="${esc(p.videoUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 font-bold text-xs">▶ Paper Discussion</a>
            </div>
        </div>
    `).join('');
}

function renderPersonalBadges() {
    const badges = [
        { icon: '🔥', name: '7-Day Streak', unlocked: store.streak >= 7 },
        { icon: '💻', name: 'Programming Master', unlocked: store.xp >= 300 },
        { icon: '🏆', name: 'Quiz Champion', unlocked: store.quizAttempts >= 5 },
        { icon: '💯', name: 'Perfect Score', unlocked: store.xp >= 500 }
    ];



    document.getElementById('dash-badges-preview').innerHTML = badges.slice(0, 3).map(b => `
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <span class="text-xl block">${b.icon}</span>
            <span class="text-[10px] font-bold text-slate-700 block mt-1 truncate">${b.name}</span>
        </div>
    `).join('');
}

function renderStudentAvatar(id) {
    const el = document.getElementById(id); el.textContent = store.studentAvatar;
    if (typeof store.studentPhoto !== 'string' || !/^data:image\/jpeg;base64,/.test(store.studentPhoto)) return;
    const img = document.createElement('img'); img.src = store.studentPhoto; img.alt = 'Student profile';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block';
    if(id === 'dash-big-avatar') img.style.cssText += ';width:64px;height:64px;border-radius:16px';
    el.replaceChildren(img);
}
async function changeStudentPhoto(input) {
    const file = input.files[0]; if (!file) return;
    try {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 15000000) throw Error('Invalid image');
        const bitmap = await createImageBitmap(file); const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 256; const size = Math.min(bitmap.width, bitmap.height);
        canvas.getContext('2d').drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,256,256); bitmap.close();
        const previous = store.studentPhoto; store.studentPhoto = canvas.toDataURL('image/jpeg',0.85);
        try { saveProfile(); } catch(e) { store.studentPhoto=previous; throw e; }
        ['top-avatar','dash-big-avatar','prof-avatar-display'].forEach(renderStudentAvatar); showToast('ඡායාරූපය සුරැකුණි.','success');
    } catch(e) { showToast('ඡායාරූපය සුරැකීමට නොහැකි විය. වෙනත් ඡායාරූපයක් තෝරන්න.','error'); } finally { input.value=''; }
}
function removeStudentPhoto() { const previous=store.studentPhoto; store.studentPhoto=''; try { saveProfile(); } catch(e) { store.studentPhoto=previous; showToast('සුරැකීමට නොහැකි විය.','error'); return; } ['top-avatar','dash-big-avatar','prof-avatar-display'].forEach(renderStudentAvatar); }
function saveProfileChanges() {
    const n = document.getElementById('prof-edit-name').value.trim();
    if (n) store.studentName = n;
    store.studentGrade = document.getElementById('prof-edit-grade').value;
    store.studentAvatar = document.getElementById('prof-edit-avatar').value;
    saveStore();
    if(typeof reloadHardware==='function')reloadHardware();
    showToast('Profile updated successfully!', 'success');
}
function updateAllUI() {
    document.getElementById('top-name').textContent = store.studentName;
    document.getElementById('top-grade').textContent = store.studentGrade;
    renderStudentAvatar('top-avatar');
    document.getElementById('top-xp').textContent = store.xp;
    document.getElementById('top-streak').textContent = store.streak;

    document.getElementById('dash-greeting-name').textContent = store.studentName;
    document.getElementById('dash-grade-badge').textContent = store.studentGrade;
    renderStudentAvatar('dash-big-avatar');
    document.getElementById('dash-xp-sub').textContent = store.xp;

    const completedCount = store.lessons.filter(l=>store.completedLessonIds.includes(l.id)).length;
    const totalLessons = store.lessons.length;
    document.getElementById('kpi-lessons').textContent = `${completedCount}/${totalLessons}`;

    const avgPct = store.quizQuestionsTotal > 0 ? Math.round((store.quizCorrectTotal / store.quizQuestionsTotal) * 100) : 85;
    document.getElementById('kpi-quiz-avg').textContent = `${avgPct}%`;



    document.getElementById('kpi-streak').textContent = `${store.streak} Days`;

    const sylPct = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;
    document.getElementById('syllabus-pct-badge').textContent = `${sylPct}%`;
    document.getElementById('syllabus-progress-bar').style.width = `${sylPct}%`;

    // Announcements Feed
    document.getElementById('announcements-feed').innerHTML = store.announcements.map(a => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold text-slate-900">${esc(a.title)}</span>
                <span class="text-[10px] font-bold text-blue-600">${esc(a.date)}</span>
            </div>
            <p class="text-[11px] text-slate-600 leading-relaxed">${esc(a.body)}</p>
        </div>
    `).join('');

    renderPersonalBadges();
    showPostNotice();
    if(!document.getElementById('view-profile')) return;
    renderStudentAvatar('prof-avatar-display');
    document.getElementById('prof-name-display').textContent = store.studentName;
    document.getElementById('prof-grade-display').textContent = `${store.studentGrade} • ND ICT HUB Student`;
    document.getElementById('prof-edit-name').value = store.studentName;
    document.getElementById('prof-edit-grade').value = store.studentGrade;
    document.getElementById('prof-edit-avatar').value = store.studentAvatar;

}
