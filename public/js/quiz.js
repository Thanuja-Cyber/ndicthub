let quizSession = { list: [], index: 0, picks: [], timer: null, seconds: 0, isDaily: false };

function gateDiagram(id){
    const match = /^gate-(AND|OR|NAND|NOR|XOR)([01])([01])$/.exec(id);
    if(!match)return '';
    const [,g,A,B]=match;
    return `<svg width="240" height="85" viewBox="0 0 240 85"><text x="10" y="28" fill="#60A5FA" font-family="monospace" font-size="12">A=${A}</text><text x="10" y="64" fill="#60A5FA" font-family="monospace" font-size="12">B=${B}</text><line x1="48" y1="24" x2="88" y2="24" stroke="#10B981" stroke-width="2.5"/><line x1="48" y1="60" x2="88" y2="60" stroke="#10B981" stroke-width="2.5"/><rect x="88" y="12" width="65" height="60" rx="12" fill="#1E293B" stroke="#3B82F6" stroke-width="2"/><text x="120" y="47" text-anchor="middle" fill="#FFF" font-family="monospace" font-weight="bold" font-size="13">${g}</text><line x1="153" y1="42" x2="195" y2="42" stroke="#F59E0B" stroke-width="2.5"/><text x="202" y="46" fill="#F59E0B" font-family="monospace" font-weight="bold" font-size="13">Q=?</text></svg>`;
}
function launchQuiz(isDaily = false) {
    const topic = document.getElementById('q-topic').value;
    const type = document.getElementById('q-type').value;
    let count = parseInt(document.getElementById('q-count').value, 10);
    const timed = document.getElementById('q-timer-mode').value === 'timed';


    const items=pickQuestions(topic,type,count);
    if(!items.length)return showToast("No matching questions. Change the topic or question type.","info");
    beginQuiz(items,isDaily,timed);
}
function beginQuiz(items,isDaily,timed){
    clearInterval(quizSession.timer);
    const qs=items.map(q=>store.lang==='en'&&q.en?{...q,...q.en}:q);
    const count=qs.length;
    quizSession = { items,timed,list: qs, index: 0, picks: new Array(count).fill(null), timer: null, seconds: count * 45, isDaily };
    document.getElementById('quiz-lobby').classList.add('hidden');
    document.getElementById('quiz-summary').classList.add('hidden');
    document.getElementById('quiz-stage').classList.remove('hidden');

    const clock = document.getElementById('q-clock-box');
    if (timed) {
        clock.classList.remove('hidden');
        refreshQuizClock();
        quizSession.timer = setInterval(() => {
            quizSession.seconds--;
            refreshQuizClock();
            if (quizSession.seconds <= 0) finishQuizSession();
        }, 1000);
    } else {
        clock.classList.add('hidden');
    }
    renderQuizQuestion();
}


function retrySameQuiz(){beginQuiz(quizSession.items,quizSession.isDaily,quizSession.timed)}
function refreshQuizClock() {
    const m = Math.floor(quizSession.seconds / 60).toString().padStart(2, '0');
    const s = (quizSession.seconds % 60).toString().padStart(2, '0');
    document.getElementById('q-clock-box').textContent = `⏱️ ${m}:${s}`;
}

function renderQuizQuestion() {
    // Reserve an order only when the student reaches this question.
    const {list,index}=quizSession;
    if(!list[index].order){
        const raw=list[index];
        list[index]={...orderedQuestion(raw),diagram:raw.edited?'':gateDiagram(raw.id)};
    }
    const q = list[index];
    document.getElementById('q-step-badge').textContent = `${quizSession.index + 1} / ${quizSession.list.length}`;
    document.getElementById('q-cat-badge').textContent = q.topic;
    document.getElementById('q-prompt').textContent = q.question;

    const diag = document.getElementById('q-diagram');
    if (q.diagram) { diag.innerHTML = q.diagram; diag.classList.remove('hidden'); }
    else diag.classList.add('hidden');

    document.getElementById('q-explanation-card').classList.add('hidden');
    document.getElementById('q-feedback-msg').textContent = '';
    document.getElementById('q-next-btn').classList.add('hidden');

    document.getElementById('q-choices').innerHTML = q.options.map((opt, idx) => `
        <button onclick="selectQuizAnswer(${idx})" class="quiz-choice-btn p-4 rounded-xl border-2 border-slate-200 hover:border-blue-500 bg-slate-50 text-left text-xs sm:text-sm font-bold text-slate-800 transition">
            ${esc(opt)}
        </button>
    `).join('');
}

function selectQuizAnswer(idx) {
    if (quizSession.picks[quizSession.index] !== null) return;
    quizSession.picks[quizSession.index] = idx;
    const q = quizSession.list[quizSession.index];

    document.querySelectorAll('.quiz-choice-btn').forEach((btn, i) => {
        btn.disabled = true;
        if (i === q.answer) btn.classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-900');
        else if (i === idx) btn.classList.add('border-rose-500', 'bg-rose-50', 'text-rose-900');
    });

    const fb = document.getElementById('q-feedback-msg');
    fb.innerHTML = idx === q.answer
        ? '<span class="text-emerald-600">✅ නිවැරදියි! (+20 XP)</span>'
        : '<span class="text-rose-600">❌ වැරදියි! පහත පැහැදිලි කිරීම කියවන්න.</span>';

    document.getElementById('q-explanation-text').textContent = q.explanation;
    document.getElementById('q-explanation-card').classList.remove('hidden');
    document.getElementById('q-next-btn').classList.remove('hidden');
}

function nextQuizQuestion() {
    if (quizSession.index < quizSession.list.length - 1) {
        quizSession.index++;
        renderQuizQuestion();
    } else {
        finishQuizSession();
    }
}

function resetQuizArena() {
    if (quizSession.timer) clearInterval(quizSession.timer);
    document.getElementById('quiz-stage').classList.add('hidden');
    document.getElementById('quiz-summary').classList.add('hidden');
    document.getElementById('quiz-lobby').classList.remove('hidden');
}

function finishQuizSession() {
    if (quizSession.timer) clearInterval(quizSession.timer);
    let correct = 0;
    quizSession.list.forEach((q, i) => { if (quizSession.picks[i] === q.answer) correct++; });
    const total = quizSession.list.length;
    const pct = Math.round((correct / total) * 100);
    const xpGain = correct * 20 + (quizSession.isDaily ? 40 : 0);

    store.xp += xpGain;
    store.quizAttempts += 1;
    store.quizCorrectTotal += correct;
    store.quizQuestionsTotal += total;
    saveStore();

    document.getElementById('sum-score').textContent = `${correct}/${total}`;
    document.getElementById('sum-pct').textContent = `${pct}%`;
    document.getElementById('sum-xp').textContent = `+${xpGain}`;

    document.getElementById('sum-review-list').innerHTML = quizSession.list.map((q, i) => {
        const ok = quizSession.picks[i] === q.answer;
        return `<div class="p-3 rounded-xl border ${ok ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'} text-xs">
            <p class="font-bold text-slate-900">Q${i+1}: ${esc(q.question)}</p>
            <p class="text-slate-600 mt-0.5">Correct: <strong class="text-emerald-700">${esc(q.options[q.answer])}</strong> — ${esc(q.explanation)}</p>
        </div>`;
    }).join('');

    document.getElementById('quiz-stage').classList.add('hidden');
    document.getElementById('quiz-summary').classList.remove('hidden');
}
