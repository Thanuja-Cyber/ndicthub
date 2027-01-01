const sysUnitParts = {
    internal: [
        {
            id: 'cpu', short: 'CPU', name: 'මධ්‍ය සැකසුම් ඒකකය (CPU - Central Processing Unit)',
            func: 'පරිගණකයේ "මොළය" ලෙස ක්‍රියා කරමින් සියලුම දත්ත සැකසීම, ගණනය කිරීම් සහ පරිගණකයේ අනෙකුත් කොටස් පාලනය කිරීම සිදු කරයි.',
            exam: 'CPU ප්‍රධාන කොටස් 3කින් සමන්විත වේ: 1) ALU (අංක ගණිතමය හා තාර්කික ඒකකය), 2) CU (පාලන ඒකකය), 3) Registers (අධිවේගී තාවකාලික මතකය). වේගය GHz වලින් මනිනු ලැබේ.',
            analogy: 'පන්ති කාමරයක ගණන් හදමින් මුළු පන්තියම පාලනය කරන ගුරුවරයා වැනිය.'
        },
        {
            id: 'ram', short: 'RAM', name: 'සසම්භාවී ප්‍රවේශ මතකය (RAM - Random Access Memory)',
            func: 'පරිගණකය ක්‍රියාත්මක වන විට දැනට භාවිතා කරන වැඩසටහන් සහ දත්ත තාවකාලිකව රඳවා තබා ගනී.',
            exam: 'RAM යනු නශ්‍ය මතකයකි (Volatile Memory) — එනම් විදුලිය විසන්ධි වූ විට එහි ඇති සියලුම දත්ත මැකී යයි. කියවීමට සහ ලිවීමට (Read/Write) හැක.',
            analogy: 'ඔබ පාඩම් කරන විට පොත්පත් දිගහැර තබාගන්නා "පාඩම් මේසය" (Study Desk) වැනිය.'
        },
        {
            id: 'rom', short: 'ROM / BIOS', name: 'පඨන මාත්‍ර මතකය (ROM / BIOS Chip)',
            func: 'පරිගණකය පණ ගැන්වීමට (Booting) අවශ්‍ය මූලික උපදෙස් (Firmware / BIOS) ස්ථිරවම ගබඩා කර තබා ගනී.',
            exam: 'ROM යනු නශ්‍ය නොවන මතකයකි (Non-Volatile Memory). විදුලිය විසන්ධි වුවද දත්ත මැකී නොයයි. POST (Power-On Self-Test) ක්‍රියාවලිය සිදු කරයි.',
            analogy: 'පරිගණකය අවදි වූ විගස කියවන "උදෑසන උපදෙස් පොත" වැනිය.'
        },
        {
            id: 'motherboard', short: 'Motherboard', name: 'මව් පුවරුව (Motherboard / Mainboard)',
            func: 'CPU, RAM, Storage, Power Supply සහ අනෙකුත් සියලුම උපාංග එකිනෙකට සම්බන්ධ කරමින් දත්ත හා විදුලිය බෙදා හරින ප්‍රධාන පරිපථ පුවරුවයි.',
            exam: 'Data Bus, Address Bus සහ Control Bus හරහා කොටස් අතර දත්ත සන්නිවේදනය සිදු කරයි.',
            analogy: 'නගරයක සියලුම ගොඩනැගිලි එකිනෙකට යා කරන "ප්‍රධාන මාර්ග පද්ධතිය" වැනිය.'
        },
        {
            id: 'storage', short: 'HDD / SSD', name: 'ද්විතීයික ආචයනය (Storage Drive - HDD / SSD)',
            func: 'මෙහෙයුම් පද්ධතිය (OS), මෘදුකාංග, ඡායාරූප, වීඩියෝ සහ ලේඛන ස්ථිරවම ගබඩා කර තබා ගනී.',
            exam: 'Non-Volatile මතකයකි. HDD චුම්භක තැටි (Magnetic Platters) භාවිතා කරන අතර SSD ඉලෙක්ට්‍රොනික Flash Memory භාවිතා කරන නිසා ඉතා වේගවත්ය.',
            analogy: 'ඔබේ සියලුම පොත්පත් ස්ථිරවම අසුරා තබන "පොත් රාක්කය" (Bookshelf) වැනිය.'
        },
        {
            id: 'psu', short: 'PSU', name: 'ජව සැපයුම් ඒකකය (PSU - Power Supply Unit)',
            func: 'බිත්ති පේනුවෙන් ලැබෙන ප්‍රත්‍යාවර්ත ධාරාව (AC 230V), පරිගණකයේ කොටස්වලට අවශ්‍ය සරල ධාරාව (DC 3.3V, 5V, 12V) බවට පරිවර්තනය කරයි.',
            exam: 'AC (Alternating Current) → DC (Direct Current) බවට පරිවර්තනය කිරීම මෙහි ප්‍රධාන කාර්යයයි.',
            analogy: 'මුළු නිවසටම ආරක්ෂිතව විදුලිය බෙදා දෙන "ප්‍රධාන විදුලි පාලක පුවරුව" වැනිය.'
        },
        {
            id: 'fan', short: 'Cooling Fan', name: 'සිසිලන පංකාව (CPU Cooling Fan & Heatsink)',
            func: 'CPU සහ System Unit එක තුළ නිපදවෙන අධික තාපය පිටතට යවා පරිගණකය රත් වීමෙන් (Overheating) ආරක්ෂා කරයි.',
            exam: 'Heatsink මගින් තාපය උරාගෙන Cooling Fan මගින් එම තාපය ඉවත් කරයි.',
            analogy: 'දහඩිය දමන විට ඇඟ සිසිල් කරන "විදුලි පංකාවක්" වැනිය.'
        },
        {
            id: 'cmos', short: 'CMOS Battery', name: 'CMOS බැටරිය (CMOS Coin Cell Battery)',
            func: 'පරිගණකය නිවා දමා ඇති විට පවා පද්ධතියේ දිනය (Date), වේලාව (Time) සහ BIOS සැකසුම් මතකයේ තබා ගැනීමට කුඩා විදුලි බලයක් සපයයි.',
            exam: 'CMOS බැටරිය බැස ගියහොත් පරිගණකය පණ ගන්වන සෑම විටම දිනය හා වේලාව වැරදි ලෙස පෙන්වයි.',
            analogy: 'විදුලිය නැති වුණත් වෙලාව නිවැරදිව පෙන්වන "අත් ඔරලෝසුවක බැටරිය" වැනිය.'
        },
        {
            id: 'gpu', short: 'GPU / Slots', name: 'විස්තාරණ තව් සහ චිත්‍රක කාඩ්පත (Expansion Slots / GPU)',
            func: 'තිරය මත උසස් තත්ත්වයේ රූප, වීඩියෝ සහ ත්‍රිමාණ (3D) ග්‍රැෆික් දර්ශන නිර්මාණය කිරීමට සහ අමතර කාඩ්පත් (Sound/Network) සවි කිරීමට භාවිතා වේ.',
            exam: 'PCIe (PCI Express) විවර (Slots) හරහා Graphics Card (GPU) මව් පුවරුවට සම්බන්ධ කෙරේ.',
            analogy: 'චිත්‍ර ඇඳීමට පමණක් වෙන් වූ "දක්ෂ චිත්‍ර ශිල්පියෙකු" වැනිය.'
        }
    ],
    rear: [
        {
            id: 'usb', short: 'USB Ports', name: 'විශ්ව ශ්‍රේණිගත බස් කෙවෙනි (USB Ports)',
            func: 'Mouse, Keyboard, Pen Drive, Printer සහ External Hard Drive වැනි බාහිර උපාංග පරිගණකයට සම්බන්ධ කිරීමට භාවිතා කරයි.',
            exam: 'USB (Universal Serial Bus) හරහා Plug-and-Play පහසුකම ලැබෙන අතර දත්ත සමඟ විදුලි බලයද සපයයි.',
            analogy: 'ඕනෑම උපකරණයක් පහසුවෙන් සවි කළ හැකි "බහුකාර්ය පේනුවක්" වැනිය.'
        },
        {
            id: 'hdmi', short: 'HDMI / VGA', name: 'දෘශ්‍ය ප්‍රතිදාන කෙවෙනි (HDMI / VGA Ports)',
            func: 'System Unit එකේ සැකසූ දෘශ්‍ය තොරතුරු Monitor එකට හෝ Multimedia Projector එකට යැවීමට භාවිතා කරයි.',
            exam: 'VGA මගින් Analog වීඩියෝ සංඥා පමණක් යවන අතර HDMI මගින් උසස් තත්ත්වයේ Digital Audio සහ Video දෙකම එකවර යවයි.',
            analogy: 'පරිගණකයේ ඇස් පෙනීම තිරය වෙත ගෙන යන "රූපවාහිනී කේබලය" වැනිය.'
        },
        {
            id: 'rj45', short: 'RJ45 Network', name: 'ජාල කෙවෙනිය (RJ45 Ethernet / LAN Port)',
            func: 'Network Cable (UTP/STP) එකක් මගින් පරිගණකය Router එකකට, Switch එකකට හෝ අන්තර්ජාලයට සම්බන්ධ කිරීමට භාවිතා කරයි.',
            exam: 'NIC (Network Interface Card) එකට සම්බන්ධ වී ඇති අතර RJ45 සම්බන්ධකය භාවිතා වේ.',
            analogy: 'නිවසට අන්තර්ජාලය ගෙන එන "දුරකථන/ෆයිබර් රැහැන් සම්බන්ධතාවය" වැනිය.'
        },
        {
            id: 'audio', short: 'Audio Jacks', name: 'ශ්‍රව්‍ය කෙවෙනි (3.5mm Audio Ports)',
            func: 'Speaker / Headphone (කොළ පැහැති Out) සහ Microphone (රෝස පැහැති In) පරිගණකයට සම්බන්ධ කිරීමට භාවිතා කරයි.',
            exam: 'Green = Line Out (Speaker/Headphone), Pink = Microphone In, Blue = Line In.',
            analogy: 'පරිගණකයට ඇහුම්කන් දීමට (Mic) සහ කතා කිරීමට (Speaker) ඇති "කන් සහ කට" වැනිය.'
        }
    ]
};

const flowScenarios = {
    boot: {
        title: '1. පරිගණකය පණ ගැන්වීම (Boot Process)',
        steps: [
            { from: 'PSU', to: 'BIOS', text: '1. Power බොත්තම එබූ විගස PSU මගින් මව් පුවරුවට DC විදුලිය ලබා දෙයි.' },
            { from: 'BIOS', to: 'CPU', text: '2. ROM/BIOS චිපය ක්‍රියාත්මක වී POST (Power-On Self-Test) මගින් RAM හා Hardware පරීක්ෂා කරයි.' },
            { from: 'SSD', to: 'RAM', text: '3. ද්විතීයික ආචයනයේ (HDD/SSD) ඇති මෙහෙයුම් පද්ධතිය (Windows/Linux OS) RAM වෙත පූරණය (Load) වේ.' },
            { from: 'CPU', to: 'MON', text: '4. CPU මගින් OS උපදෙස් ක්‍රියාත්මක කර Monitor තිරය මත Desktop පෙන්වයි.' }
        ],
        en: { title: '1. Powering On the Computer (Boot Process)', steps: [
            '1. As soon as the power button is pressed, the PSU supplies DC power to the motherboard.',
            '2. The ROM/BIOS chip starts up and runs POST (Power-On Self-Test) to check the RAM and hardware.',
            '3. The operating system (Windows/Linux) on secondary storage (HDD/SSD) is loaded into RAM.',
            '4. The CPU executes the OS instructions and the Desktop appears on the monitor.' ] }
    },
    calc: {
        title: '2. ගණිතමය ගැටලුවක් විසඳීම (25 + 15 = 40)',
        steps: [
            { from: 'IN', to: 'RAM', text: '1. Keyboard මගින් ඇතුළත් කරන 25 සහ 15 යන දත්ත RAM මතකයේ තාවකාලිකව තැන්පත් වේ.' },
            { from: 'RAM', to: 'CPU', text: '2. Control Unit (CU) මගින් එම දත්ත RAM සිට CPU හි Registers වෙත ගෙන්වා ගනී.' },
            { from: 'CPU', to: 'RAM', text: '3. ALU (අංක ගණිතමය ඒකකය) මගින් 25 + 15 = 40 ලෙස ගණනය කර නැවත RAM වෙත යවයි.' },
            { from: 'RAM', to: 'MON', text: '4. පිළිතුර වන 40 ප්‍රතිදානයක් (Output) ලෙස Monitor තිරයේ දිස්වේ.' }
        ],
        en: { title: '2. Solving a Math Problem (25 + 15 = 40)', steps: [
            '1. The numbers 25 and 15 typed on the keyboard are temporarily stored in RAM.',
            '2. The Control Unit (CU) fetches the data from RAM into the CPU registers.',
            '3. The ALU (Arithmetic Logic Unit) calculates 25 + 15 = 40 and sends the result back to RAM.',
            '4. The answer, 40, appears on the monitor as output.' ] }
    },
    save: {
        title: '3. ගොනුවක් ස්ථිරව සුරැකීම (Save File)',
        steps: [
            { from: 'CPU', to: 'RAM', text: '1. ඔබ MS Word හෝ Python වල සකසන ලිපිය දැනට පවතින්නේ නශ්‍ය මතකයක් වන RAM තුළය.' },
            { from: 'CPU', to: 'RAM', text: '2. ඔබ Save (Ctrl + S) එබූ විට Control Unit මගින් දත්ත ගබඩා කිරීමේ විධානය නිකුත් කරයි.' },
            { from: 'RAM', to: 'SSD', text: '3. Data Bus හරහා එම ගොනුව RAM සිට ස්ථිර මතකය (HDD/SSD) වෙත පිටපත් වේ.' },
            { from: 'SSD', to: 'MON', text: '4. ගොනුව ස්ථිරව සුරැකුණු බව තහවුරු වේ — විදුලිය විසන්ධි වුවද දත්ත සුරක්ෂිතයි!' }
        ],
        en: { title: '3. Saving a File Permanently (Save File)', steps: [
            '1. The document you are editing in MS Word or Python currently lives in RAM, which is volatile memory.',
            '2. When you press Save (Ctrl + S), the Control Unit issues the command to store the data.',
            '3. The file is copied from RAM to permanent storage (HDD/SSD) over the data bus.',
            '4. The file is now permanently saved — your data is safe even if the power is cut!' ] }
    }
};


let sysUnitQuizData=[],labQuestions=[];
function reloadHardware(){
    labQuestions=bank.questions.filter(q=>q.source==='lab'&&(q.grade==='Both'||q.grade===store.studentGrade));
    sysUnitQuizData=new Array(labQuestions.length);
    suQuizIdx=suQuizScore=0; suQuizAnswered=false; suQuizPick=null;
    renderSysUnitQuiz();
}
let suQuizIdx = 0, suQuizScore = 0, suQuizAnswered = false, suQuizPick = null;
const suEn = () => store.lang === 'en';
function suItem(){
    if(!sysUnitQuizData[suQuizIdx]){
        const q=labQuestions[suQuizIdx], it=orderedQuestion(q);
        const version=x=>({q:x.question,opts:it.order.map(i=>x.options[i]),ans:it.answer,exp:x.explanation});
        sysUnitQuizData[suQuizIdx]={...version(q),en:q.en?version(q.en):null};
    }
    const it=sysUnitQuizData[suQuizIdx];
    return suEn() && it.en ? it.en : it;
}
const suTxt = { si: { score: 'ලකුණු', exp: 'පැහැදිලි කිරීම', next: 'ඊළඟ ප්‍රශ්නය →', again: 'නැවත ආරම්භ කරන්න ↻' }, en: { score: 'Score', exp: 'Explanation', next: 'Next question →', again: 'Restart ↻' } };

function renderSysUnitQuiz() {
    const panel = document.getElementById('su-q-options').parentElement;
    panel.hidden=!sysUnitQuizData.length;
    if(panel.hidden)return;
    const item = suItem(), keep = suQuizAnswered, pick = suQuizPick;
    suQuizAnswered = false;
    document.getElementById('su-q-score-lbl').textContent = `${suTxt[suEn() ? 'en' : 'si'].score}: ${suQuizScore} / ${sysUnitQuizData.length}`;
    document.getElementById('su-quiz-badge').textContent = `${suQuizIdx + 1} / ${sysUnitQuizData.length}`;
    document.getElementById('su-q-text').textContent = item.q;
    document.getElementById('su-q-exp').classList.add('hidden');
    document.getElementById('su-q-next').classList.add('hidden');
    document.getElementById('su-q-options').innerHTML = item.opts.map((o, i) => `
        <button onclick="answerSysUnitQuiz(${i})" class="su-q-opt w-full p-2.5 rounded-xl border border-slate-200 bg-white hover:border-blue-500 text-left text-xs font-bold text-slate-800 transition">
            ${esc(o)}
        </button>
    `).join('');
    if (keep) markSysUnitQuiz(pick);
}

function answerSysUnitQuiz(idx) {
    if (suQuizAnswered) return;
    if (idx === sysUnitQuizData[suQuizIdx].ans) {
        suQuizScore++;
        store.xp += 15;
        saveStore();
    }
    markSysUnitQuiz(idx);
}

function markSysUnitQuiz(idx) {
    suQuizAnswered = true; suQuizPick = idx;
    const item = suItem(), T = suTxt[suEn() ? 'en' : 'si'];
    document.querySelectorAll('.su-q-opt').forEach((b, i) => {
        b.disabled = true;
        if (i === item.ans) b.classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-900');
        else if (i === idx) b.classList.add('border-rose-500', 'bg-rose-50', 'text-rose-900');
    });
    document.getElementById('su-q-score-lbl').textContent = `${T.score}: ${suQuizScore} / ${sysUnitQuizData.length}`;
    const expEl = document.getElementById('su-q-exp');
    expEl.innerHTML = `<strong>${T.exp}:</strong> ${esc(item.exp)}`;
    expEl.classList.remove('hidden');
    document.getElementById('su-q-next').textContent = suQuizIdx < sysUnitQuizData.length - 1 ? T.next : T.again;
    document.getElementById('su-q-next').classList.remove('hidden');
}

function nextSysUnitQuiz() {
    suQuizAnswered = false; suQuizPick = null;
    if (suQuizIdx < sysUnitQuizData.length - 1) {
        suQuizIdx++;
    } else {
        suQuizIdx = 0;
        return reloadHardware();
    }
    renderSysUnitQuiz();
}

function switchSimTab(tab) {
    if(tab!=='sysunit') window.PCLAB?.pause(); else activateLab();
    document.querySelectorAll('.sim-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById(`sim-panel-${tab}`).classList.remove('hidden');
    document.querySelectorAll('.sim-nav').forEach(b => {
        b.className = 'sim-nav px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs';
    });
    document.getElementById(`sim-tab-${tab}`).className = 'sim-nav px-4 py-2.5 rounded-xl bg-[#0F172A] text-white font-bold text-xs';
}

let simState = { gate: 'AND', A: 0, B: 0 };
function calcGate(g, a, b) {
    if (g === 'AND') return a & b;
    if (g === 'OR') return a | b;
    if (g === 'NOT') return a ? 0 : 1;
    if (g === 'NAND') return (a & b) ? 0 : 1;
    if (g === 'NOR') return (a | b) ? 0 : 1;
    if (g === 'XOR') return a ^ b;
    if (g === 'XNOR') return (a ^ b) ? 0 : 1;
    return 0;
}
function chooseGate(g) {
    simState.gate = g;
    document.querySelectorAll('.gate-btn').forEach(b => {
        b.className = b.textContent === g ? 'gate-btn px-3 py-1.5 rounded-lg font-mono font-bold text-xs bg-blue-600 text-white' : 'gate-btn px-3 py-1.5 rounded-lg font-mono font-bold text-xs bg-slate-100 text-slate-700';
    });
    renderLogicSimulator();
}
function flipSimInput(pin) {
    simState[pin] = simState[pin] ? 0 : 1;
    renderLogicSimulator();
}
function renderLogicSimulator() {
    const { gate, A, B } = simState;
    const out = calcGate(gate, A, B);
    const isNot = gate === 'NOT';
    document.getElementById('sim-btn-A').textContent = `Input A = ${A}`;
    document.getElementById('sim-btn-B').textContent = `Input B = ${B}`;
    document.getElementById('sim-btn-B').classList.toggle('hidden', isNot);
    document.getElementById('tt-col-b').classList.toggle('hidden', isNot);

    const formulas = { AND: 'Q = A . B', OR: 'Q = A + B', NOT: 'Q = Ā', NAND: 'Q = (A . B)̄', NOR: 'Q = (A + B)̄', XOR: 'Q = A ⊕ B', XNOR: 'Q = (A ⊕ B)̄' };
    document.getElementById('sim-bool-formula').textContent = `Boolean Formula: ${formulas[gate]}`;

    document.getElementById('sim-svg-box').innerHTML = `
        <svg width="280" height="100" viewBox="0 0 280 100">
            ${isNot
                ? `<line x1="25" y1="50" x2="95" y2="50" stroke="${A ? '#10B981' : '#64748B'}" stroke-width="4"/>`
                : `<line x1="25" y1="32" x2="95" y2="32" stroke="${A ? '#10B981' : '#64748B'}" stroke-width="4"/><line x1="25" y1="68" x2="95" y2="68" stroke="${B ? '#10B981' : '#64748B'}" stroke-width="4"/>`
            }
            <rect x="95" y="15" width="85" height="70" rx="14" fill="#1E293B" stroke="#3B82F6" stroke-width="2.5"/>
            <text x="137" y="55" text-anchor="middle" fill="#FFF" font-family="monospace" font-weight="bold" font-size="15">${gate}</text>
            <line x1="180" y1="50" x2="235" y2="50" stroke="${out ? '#10B981' : '#64748B'}" stroke-width="4"/>
            <circle cx="255" cy="50" r="16" fill="${out ? '#10B981' : '#1E293B'}" stroke="${out ? '#34D399' : '#475569'}" stroke-width="2.5"/>
            <text x="255" y="55" text-anchor="middle" fill="#FFF" font-family="monospace" font-weight="bold" font-size="14">${out}</text>
        </svg>
    `;

    const combos = isNot ? [[0], [1]] : [[0,0],[0,1],[1,0],[1,1]];
    document.getElementById('tt-rows').innerHTML = combos.map(r => {
        const res = calcGate(gate, r[0], r[1] || 0);
        const match = isNot ? r[0] === A : (r[0] === A && r[1] === B);
        return `<tr class="border-b border-slate-100 ${match ? 'bg-blue-50 font-bold text-blue-700' : ''}">
            <td class="py-2">${r[0]}</td>${isNot ? '' : `<td class="py-2">${r[1]}</td>`}<td class="py-2">${res}</td>
        </tr>`;
    }).join('');
}

function runNumberConverter() {
    const raw = document.getElementById('conv-input').value.trim();
    const base = parseInt(document.getElementById('conv-base').value, 10);
    const dec = parseInt(raw, base);
    if (!raw || isNaN(dec) || dec < 0) return;

    document.getElementById('out-bin').textContent = dec.toString(2);
    document.getElementById('out-oct').textContent = dec.toString(8);
    document.getElementById('out-dec').textContent = dec.toString(10);
    document.getElementById('out-hex').textContent = dec.toString(16).toUpperCase();

    let temp = dec, steps = [`Step-by-Step Division by 2 for ${dec}₁₀:`];
    if (temp === 0) steps.push('0 ÷ 2 = 0 (Remainder: 0)');
    while (temp > 0) {
        steps.push(`${temp} ÷ 2 = ${Math.floor(temp / 2)}   | Remainder: ${temp % 2}`);
        temp = Math.floor(temp / 2);
    }
    steps.push(`\nBinary Result = ${dec.toString(2)}₂`);
    document.getElementById('conv-working').textContent = steps.join('\n');
}

const excelMarks = [85, 92, 68, 76, 94];
function setExcelPreset(f) {
    document.getElementById('excel-formula-input').value = f;
    evaluateExcelFormula();
}
function evaluateExcelFormula() {
    const f = document.getElementById('excel-formula-input').value.trim().toUpperCase();
    let ans = 'Invalid Formula';
    if (f === '=SUM(B2:B6)') ans = excelMarks.reduce((a, b) => a + b, 0);
    else if (f === '=AVERAGE(B2:B6)') ans = (excelMarks.reduce((a, b) => a + b, 0) / excelMarks.length).toFixed(1);
    else if (f === '=MAX(B2:B6)') ans = Math.max(...excelMarks);
    else if (f === '=MIN(B2:B6)') ans = Math.min(...excelMarks);
    else if (f === '=COUNT(B2:B6)') ans = excelMarks.length;
    document.getElementById('excel-result-val').textContent = ans;
}

const sqlRows = [
    { ID: 'S01', Name: 'Kavindu', Grade: 11, Marks: 88 },
    { ID: 'S02', Name: 'Sanduni', Grade: 11, Marks: 94 },
    { ID: 'S03', Name: 'Nimal', Grade: 10, Marks: 72 },
    { ID: 'S04', Name: 'Tharushi', Grade: 11, Marks: 82 },
    { ID: 'S05', Name: 'Dilshan', Grade: 10, Marks: 65 }
];
function runSqlPreset(q) {
    document.getElementById('sql-query-input').value = q;
    executeSqlQuery();
}
function executeSqlQuery() {
    const q = document.getElementById('sql-query-input').value.trim().toUpperCase();
    let filtered = [...sqlRows];
    if (q.includes('MARKS >= 80')) filtered = filtered.filter(r => r.Marks >= 80);
    else if (q.includes('GRADE = 11')) filtered = filtered.filter(r => r.Grade === 11);
    else if (q.includes('GRADE = 10')) filtered = filtered.filter(r => r.Grade === 10);

    const showOnlyNameMarks = q.startsWith('SELECT NAME, MARKS');
    document.getElementById('sql-output-table').innerHTML = `
        <table class="w-full border-collapse border border-slate-200 text-xs font-mono">
            <thead class="bg-slate-100">
                <tr>${showOnlyNameMarks ? '<th class="border p-2">Name</th><th class="border p-2">Marks</th>' : '<th class="border p-2">ID</th><th class="border p-2">Name</th><th class="border p-2">Grade</th><th class="border p-2">Marks</th>'}</tr>
            </thead>
            <tbody>
                ${filtered.map(r => `<tr>${showOnlyNameMarks ? `<td class="border p-2">${r.Name}</td><td class="border p-2 font-bold text-blue-600">${r.Marks}</td>` : `<td class="border p-2">${r.ID}</td><td class="border p-2">${r.Name}</td><td class="border p-2">${r.Grade}</td><td class="border p-2 font-bold text-blue-600">${r.Marks}</td>`}</tr>`).join('')}
            </tbody>
        </table>
    `;
}

function paintSheet(){
// spreadsheet preview for the formula simulator
const sh = el('excel-sheet');
if (sh && typeof excelMarks !== 'undefined') {
  const subj = ['ICT', 'Maths', 'Science', 'English', 'Sinhala'];
  sh.innerHTML = `<tr class="bg-slate-100/80"><th class="border p-2 w-10"></th><th class="border p-2">A</th><th class="border p-2">B</th></tr><tr><td class="border p-2 text-center bg-slate-100/80">1</td><td class="border p-2 font-bold">Subject</td><td class="border p-2 font-bold">Marks</td></tr>` +
    excelMarks.map((m, i) => `<tr><td class="border p-2 text-center bg-slate-100/80">${i + 2}</td><td class="border p-2">${subj[i] || 'Subject ' + (i + 1)}</td><td class="border p-2 font-mono font-bold text-blue-600">${m}</td></tr>`).join('');
}
}

let liteParts=[],wants3D=!liteDevice;
async function setupLab(){
  renderLogicSimulator();runNumberConverter();evaluateExcelFormula();paintSheet();executeSqlQuery();
  reloadHardware();
  const res=await fetch('data/components.json');
  liteParts=await res.json();
  const panel=el('lite-lab');
  panel.innerHTML='<select id="lite-select" aria-label="PC component"></select><p id="lite-detail"></p><button class="nd-action" type="button" id="enable-3d"></button><p id="lite-note" role="status"></p>';
  panel.hidden=false;
  el('enable-3d').onclick=()=>{wants3D=true;activateLab()};
  el('lite-select').onchange=refreshLite;
  refreshLite();
}
function refreshLite(){
  if(!el('lite-select'))return;
  const offset=store.lang==='en'?2:0,i=Number(el('lite-select').value||1);
  el('lite-select').replaceChildren(...liteParts.map((c,n)=>new Option(c[offset],n,false,i===n)));
  el('lite-detail').textContent=liteParts[i][offset+1];
  el('enable-3d').textContent=offset?'Load interactive 3D lab':'3D ආකෘතිය විවෘත කරන්න';
  if(!window.PCLAB){
    renderSysUnitQuiz();
    document.querySelectorAll('[data-lang-btn]').forEach(b=>b.classList.toggle('text-blue-600',b.dataset.langBtn===store.lang));
  }
}
window.setLabLang=language=>{if(store.lang!==language)toggleLanguage()};
async function activateLab(){
  if(!wants3D)return;
  const panel=el('sim-panel-sysunit');
  try{
    el('enable-3d').disabled=true;el('lite-note').textContent='Loading 3D…';
    await once('three',async()=>{
      await Promise.all([asset('js/pc-data.js'),asset('js/pc-data-si.js')]);
      await asset('js/pclab.min.js');
    });
    if(ndCurrent!=='simulator'||panel.classList.contains('hidden'))return;
    panel.removeAttribute('data-preview');el('lite-lab').hidden=true;
    window.PCLAB.activate();
  }catch(err){
    console.warn(err);panel.dataset.preview='true';wants3D=false;
    el('lite-lab').hidden=false;
    el('lite-note').textContent='3D unavailable. Check WebGL support. You can still use the component guide.';
  }finally{el('enable-3d').disabled=false}
}
