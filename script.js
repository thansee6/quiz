let quizData = {};
let currentQuestions = [];
let currentIdx = 0;
let score = 0;
let timeLeft = 45;
let timer;
let selected = null;
const mockLeaderboard = [
    { name: "Alex Pro", score: 5 },
    { name: "Sarah Dev", score: 4 },
    { name: "You", score: 0 } 
];
async function init() {
    try {
        const res = await fetch('questions.json');
        quizData =await res.json() ;
    } catch (error) {
        alert("Failed to load")
    }
    renderLanding();
}
function renderLanding() {
    const grid = document.getElementById('quiz-grid');
    const categories = [
        { id: 'javascript', title: 'JavaScript Mastery', level: 'ADVANCED', icon: '>_', color: 'blue' },
        { id: 'history', title: 'World History', level: 'INTERMEDIATE', icon: '🏰', color: 'blue' },
        { id: 'science', title: 'Quantum Physics', level: 'EXPERT', icon: '🔬', color: 'blue' }
    ];

    grid.innerHTML = categories.map(cat => `
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition hover:shadow-lg">
            <div class="bg-blue-600 h-32 flex items-center justify-center text-white text-4xl">
                ${cat.icon}
            </div>
            <div class="p-6">
                <span class="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded tracking-widest uppercase">${cat.id}</span>
                <h3 class="text-xl font-bold mt-3">${cat.title}</h3>
                <div class="flex justify-between items-center mt-6 text-[10px] font-bold uppercase text-slate-400">
                    <span>5 Questions</span>
                    <span class="${cat.level === 'EXPERT' ? 'text-red-500' : 'text-green-500'}">${cat.level}</span>
                </div>
                <button onclick="startQuiz('${cat.id}')" class="w-full mt-4 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition">Start Test</button>
            </div>
        </div>
    `).join('');
}
function showSection(id) {
    document.getElementById('landing').classList.add('hidden');
    document.getElementById('quiz-screen').classList.add('hidden');
    document.getElementById('leaderboard-section').classList.add('hidden');
    document.getElementById(id).classList.remove('hidden');
    
    if(id === 'leaderboard-section') updateLeaderboardUI();
}

function startQuiz(id) {
    currentQuestions = quizData[id] || fallbackData[id];
    currentIdx = 0;
    score = 0;
    showSection('quiz-screen');
    loadQuestion();
}

function loadQuestion() {
    const q = currentQuestions[currentIdx];
    selected = null;
    document.getElementById('current-idx').innerText = currentIdx + 1;
    document.getElementById('question-text').innerText = q.question;
    document.getElementById('difficulty-tag').innerText = "Difficulty: " + q.difficulty;
    document.getElementById('progress-bar').style.width = ((currentIdx + 1) / 5 * 100) + "%";

    const container = document.getElementById('options-container');
    container.innerHTML = q.options.map((opt, i) => `
        <button onclick="selectOption(this, '${opt}')" class="option-btn border-2 border-slate-100 p-5 rounded-2xl flex items-center gap-4 hover:border-blue-600 transition text-left group w-full">
            <span class="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition">
                ${String.fromCharCode(65 + i)}
            </span>
            <span class="font-semibold text-slate-700">${opt}</span>
        </button>
    `).join('');
    startTimer();
}

function selectOption(btn, val) {
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('active-selection'));
    btn.classList.add('active-selection');
    selected = val;
}

function handleNext() {
    if (selected === currentQuestions[currentIdx].answer) score++;
    
    if (currentIdx < 4) {
        currentIdx++;
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function startTimer() {
    clearInterval(timer);
    timeLeft = 45;
    document.getElementById('timer').innerText = timeLeft;
    timer = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').innerText = timeLeft;
        if (timeLeft <= 0) handleNext();
    }, 1000);
}

function finishQuiz() {
    clearInterval(timer);
    document.getElementById('final-score').innerText = score + "/5";
    mockLeaderboard.find(p => p.name === "You").score = score;
    showSection('leaderboard-section');
}

function updateLeaderboardUI() {
    const tableBody = document.getElementById('leaderboard-body');
    const sorted = [...mockLeaderboard].sort((a, b) => b.score - a.score);
    
    tableBody.innerHTML = sorted.map((player, i) => `
        <tr class="border-b border-slate-50">
            <td class="p-4 font-bold text-slate-400">#${i+1}</td>
            <td class="p-4 font-bold ${player.name === 'You' ? 'text-blue-600' : 'text-slate-700'}">${player.name}</td>
            <td class="p-4 font-black text-right">${player.score * 20}%</td>
        </tr>
    `).join('');
}
init();