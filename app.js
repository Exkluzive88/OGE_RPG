import { state, initState, recordCorrect, recordWrong, buyOrEquipSkin, buyStreakFreeze, persistState, completeLesson, setAuthProfile, logoutProfile, addCoins } from './state.js';
import { getLevelInfo, calcSubjectStats, buildLeagueTop } from './rpg.js';
import { generateMathTask } from './math-generator.js';
import { openExternalUrl, copyToClipboard } from './platform.js';

// Многоцветная игровая векторная графика (аватары скинов и босс)
const ICONS = {
  math: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 20h16L4 4v16z"/><path d="M8 16h3v-3"/></svg>',
  russian: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  social: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3v18M3 7h18M5 7l-2 7h4l-2-7zM19 7l-2 7h4l-2-7z"/></svg>',
  info: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  hint: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
  boss: `<svg viewBox="0 0 64 64" width="46" height="46">
    <defs><linearGradient id="bgBoss" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#f43f5e"/></linearGradient></defs>
    <path d="M12 20 L6 8 L22 14 L32 8 L42 14 L58 8 L52 20 C56 30 52 48 32 56 C12 48 8 30 12 20 Z" fill="#1e0b2e" stroke="url(#bgBoss)" stroke-width="3"/>
    <path d="M18 28 L28 33 L20 36 Z" fill="#fbbf24"/>
    <path d="M46 28 L36 33 L44 36 Z" fill="#fbbf24"/>
    <path d="M22 44 Q32 39 42 44" stroke="#f43f5e" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`,
  trophy: `<svg width="64" height="64" viewBox="0 0 64 64">
    <defs><linearGradient id="trG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs>
    <circle cx="32" cy="32" r="30" fill="rgba(251,191,36,0.12)"/>
    <path d="M20 14h24v14c0 8-5 14-12 14s-12-6-12-14V14z" fill="url(#trG)"/>
    <path d="M20 18h-6c0 8 3 12 6 12M44 18h6c0 8-3 12-6 12" fill="none" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="28" y="42" width="8" height="8" fill="#d97706"/>
    <rect x="20" y="50" width="24" height="5" rx="2.5" fill="url(#trG)"/>
  </svg>`,
  skin: {
    starter: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
      <circle cx="40" cy="40" r="34" fill="#1f1142" stroke="url(#s1)" stroke-width="3"/>
      <polygon points="44,12 20,44 38,44 34,68 60,34 42,34" fill="url(#s1)"/>
    </svg>`,
    cyber_m: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs>
      <path d="M16 58 C16 38 24 22 40 22 C56 22 64 38 64 58 L56 68 L24 68 Z" fill="#111827" stroke="#22d3ee" stroke-width="2.5"/>
      <circle cx="40" cy="36" r="16" fill="#1e293b"/>
      <rect x="24" y="30" width="32" height="10" rx="5" fill="url(#s2)"/>
      <path d="M28 54 L40 60 L52 54" stroke="#22d3ee" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`,
    cyber_f: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f9a8d4"/><stop offset="100%" stop-color="#db2777"/></linearGradient></defs>
      <path d="M22 24 L16 10 L30 18 M58 24 L64 10 L50 18" fill="url(#s3)"/>
      <path d="M16 44 C16 26 26 16 40 16 C54 16 64 26 64 44" fill="none" stroke="url(#s3)" stroke-width="5" stroke-linecap="round"/>
      <rect x="11" y="36" width="10" height="20" rx="5" fill="#f472b6"/>
      <rect x="59" y="36" width="10" height="20" rx="5" fill="#f472b6"/>
      <circle cx="40" cy="44" r="16" fill="#1e1138" stroke="#f472b6" stroke-width="2"/>
      <circle cx="34" cy="43" r="3" fill="#67e8f9"/><circle cx="46" cy="43" r="3" fill="#67e8f9"/>
      <path d="M35 51 Q40 55 45 51" stroke="#f472b6" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </svg>`,
    anime_m: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a5b4fc"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs>
      <circle cx="40" cy="40" r="32" fill="#0f0a24" stroke="url(#s4)" stroke-width="2.5"/>
      <path d="M20 60 L58 22" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
      <path d="M26 48 L36 58" stroke="#818cf8" stroke-width="5" stroke-linecap="round"/>
      <path d="M24 26 Q40 16 56 26" stroke="#c084fc" stroke-width="2.5" fill="none"/>
      <circle cx="33" cy="36" r="3.5" fill="#818cf8"/><circle cx="47" cy="36" r="3.5" fill="#818cf8"/>
    </svg>`,
    anime_f: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e879f9"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs>
      <circle cx="40" cy="40" r="28" fill="url(#s5)" opacity="0.25"/>
      <circle cx="40" cy="40" r="22" fill="#1e1038" stroke="url(#s5)" stroke-width="3"/>
      <path d="M40 12 L44 34 L66 40 L44 46 L40 68 L36 46 L14 40 L36 34 Z" fill="url(#s5)"/>
      <circle cx="40" cy="40" r="6" fill="#fef08a"/>
    </svg>`,
    blog_m: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fdba74"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs>
      <circle cx="40" cy="44" r="20" fill="#1c1917" stroke="#fb923c" stroke-width="2.5"/>
      <path d="M18 38 C18 22 62 22 62 38 Z" fill="url(#s6)"/>
      <rect x="44" y="34" width="24" height="6" rx="3" fill="#ea580c"/>
      <rect x="27" y="42" width="11" height="6" rx="2" fill="#fb923c"/>
      <rect x="42" y="42" width="11" height="6" rx="2" fill="#fb923c"/>
    </svg>`,
    acad_f: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient></defs>
      <path d="M40 16 L66 28 L40 40 L14 28 Z" fill="url(#s7)"/>
      <path d="M24 34 V50 C24 56 56 56 56 50 V34" fill="#1e293b" stroke="#cbd5e1" stroke-width="2.5"/>
      <path d="M62 30 V48" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="62" cy="50" r="3.5" fill="#fbbf24"/>
    </svg>`,
    toon_f: `<svg viewBox="0 0 80 80">
      <defs><linearGradient id="s8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs>
      <path d="M32 14 H48 M35 14 V28 L18 58 C16 62 19 66 24 66 H56 C61 66 64 62 62 58 L45 28 V14" fill="#064e3b" stroke="#34d399" stroke-width="3" stroke-linejoin="round"/>
      <path d="M25 48 H55 L60 58 C61 61 59 63 55 63 H25 C21 63 19 61 20 58 Z" fill="url(#s8)"/>
      <circle cx="34" cy="54" r="3" fill="#fef08a"/><circle cx="46" cy="50" r="2.5" fill="#fef08a"/>
    </svg>`
  }
};

let subjects = [];
let tasks = [];
let skins = [];
let flashcards = [];
let lessons = [];
let studySubjectId = 'math';
let activeLesson = null;
let lessonStep = 'theory';

let activeSubjectId = 'math';
let cardSubjectId = 'math';
let currentTaskIndex = 0;
let cardIndex = 0;
let cardFlipped = false;

let mode = 'normal';
let taskLocked = false;
let skinGenderFilter = 'ALL';

let sprintActive = false;
let sprintSeconds = 60;
let sprintScore = 0;
let sprintTimerId = null;

let bossHp = 100;
let bossStep = 0;
let bossPool = [];

// Эффект салюта / искр при правильном ответе
function spawnSparks(x, y, colors = ['#fbbf24', '#e843f5', '#6366f1', '#34d399']) {
  for (let i = 0; i < 18; i++) {
    const el = document.createElement('div');
    el.className = 'spark';
    const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.4;
    const dist = 40 + Math.random() * 75;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.background = colors[i % colors.length];
    el.style.boxShadow = `0 0 10px ${colors[i % colors.length]}`;
    el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    el.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 850);
  }
}

async function bootstrap() {
  bindNavigation();
  bindControls();
  initV2Modules();

  await initState();

  try {
    const [subjRes, taskRes, skinRes, cardRes, lessRes] = await Promise.all([
      fetch('./subjects.json'),
      fetch('./tasks.json'),
      fetch('./skins.json'),
      fetch('./flashcards.json'),
      fetch('./lessons.json').catch(() => null)
    ]);

    if (!subjRes.ok || !taskRes.ok) throw new Error('JSON load failed');

    subjects = await subjRes.json();
    tasks = await taskRes.json();
    skins = await skinRes.json();
    flashcards = await cardRes.json();
    lessons = (lessRes && lessRes.ok) ? await lessRes.json() : [];

    renderAll();
  } catch (err) {
    console.error('Ошибка загрузки данных:', err);
    document.getElementById('forecastRings').innerHTML =
      '<p class="muted-text">Не удалось загрузить базу JSON. Проверьте файлы в корне репозитория.</p>';
  }
}

function bindNavigation() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
}

function bindControls() {
  document.getElementById('btnMistakes').addEventListener('click', () => {
    stopSprint();
    mode = state.mistakesQueue.length ? 'mistakes' : 'normal';
    currentTaskIndex = 0;
    switchView('trainer');
  });

  document.getElementById('btnBossQuick').addEventListener('click', () => switchView('boss'));

  document.getElementById('btnGenMath').addEventListener('click', (e) => {
    stopSprint();
    mode = mode === 'generator' ? 'normal' : 'generator';
    e.currentTarget.classList.toggle('active', mode === 'generator');
    if (mode === 'generator') activeSubjectId = 'math';
    renderSubjectTabs();
    renderTask();
  });

  document.getElementById('btnSprint').addEventListener('click', () => {
    if (sprintActive) stopSprint();
    else startSprint();
  });

  document.querySelectorAll('#skinFilters .f-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      skinGenderFilter = btn.dataset.gender;
      document.querySelectorAll('#skinFilters .f-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSkins();
    });
  });

  document.getElementById('btnBuyFreeze').addEventListener('click', (e) => {
    const res = buyStreakFreeze();
    const btn = e.currentTarget;
    if (res === 'ok') {
      btn.textContent = 'Активно';
      spawnSparks(e.clientX, e.clientY, ['#38bdf8', '#fbbf24']);
      renderHUD();
    } else if (res === 'already') {
      btn.textContent = 'Уже куплено';
    } else {
      btn.textContent = 'Нужно 80 монет';
      setTimeout(() => btn.textContent = 'Купить · 80', 1000);
    }
  });

  document.getElementById('btnActivatePro').addEventListener('click', () => {
    openPayModal({
      title: 'ОГЭ 2027 PRO · 299 ₽',
      desc: 'Безлимитные сердечки, все Босс-битвы и повышенные награды до конца учебного года.',
      onSuccess: () => {
        state.isPro = true;
        state.hearts = 99;
        persistState();
        renderHUD();
        const fb = document.getElementById('proFb');
        fb.className = 'fb show ok';
        fb.innerHTML = '<b class="accent-gold">PRO активирован!</b><br>Бесконечные сердечки и повышенные монеты включены.';
      }
    });
  });

  document.getElementById('btnAskParents').addEventListener('click', () => {
    const mathSubj = subjects.find(s => s.id === 'math');
    const grade = mathSubj ? calcSubjectStats(mathSubj, tasks, state.solvedIds).grade : '4';
    const text = `Мам/пап, я готовлюсь к ОГЭ в тренажёре «ОГЭ 2027». Уже набрал ${state.xp} XP, решил ${state.solvedIds.length} заданий (прогноз по математике: оценка «${grade}»). Открой мне полный PRO-доступ до экзамена за 299 ₽: ${window.location.href}`;
    if (navigator.clipboard) navigator.clipboard.writeText(text);
    const fb = document.getElementById('proFb');
    fb.className = 'fb show hint';
    fb.innerHTML = `<b class="accent-indigo">Сообщение скопировано!</b><br>Отправь его маме или папе в мессенджер:<br><i>«${text}»</i>`;
  });
}

function startSprint() {
  sprintActive = true;
  sprintSeconds = 60;
  sprintScore = 0;
  document.getElementById('btnSprint').classList.add('active');
  document.getElementById('sprintBar').style.display = 'flex';
  document.getElementById('sprintTimer').textContent = '60с';
  document.getElementById('sprintScore').textContent = '0';

  sprintTimerId = setInterval(() => {
    sprintSeconds--;
    document.getElementById('sprintTimer').textContent = `${sprintSeconds}с`;
    if (sprintSeconds <= 0) {
      stopSprint();
      alert(`Время вышло! За 60 секунд ты решил(а) задач: ${sprintScore}`);
    }
  }, 1000);
}

function stopSprint() {
  sprintActive = false;
  clearInterval(sprintTimerId);
  document.getElementById('btnSprint').classList.remove('active');
  document.getElementById('sprintBar').style.display = 'none';
}

function switchView(viewId) {
  stopSprint();
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${viewId}`).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewId));

  if (viewId === 'dash' && subjects.length) renderDashboard();
  if (viewId === 'study' && subjects.length) { activeLesson = null; renderStudyTabs(); renderStudyMap(); }
  if (viewId === 'trainer' && subjects.length) { renderSubjectTabs(); renderTask(); }
  if (viewId === 'boss' && tasks.length) startBossBattle();
  if (viewId === 'cards' && flashcards.length) { renderCardTabs(); renderFlashcard(); }
  if (viewId === 'skins' && skins.length) renderSkins();
}

function renderAll() {
  renderHUD();
  renderDashboard();
  renderSubjectTabs();
  renderTask();
  renderSkins();
}

function renderHUD() {
  const { level, league } = getLevelInfo(state.xp);
  document.getElementById('sideXp').textContent = state.xp.toLocaleString('ru-RU');
  document.getElementById('sideLvl').textContent = `XP · LVL ${level}`;
  document.getElementById('sideLeague').textContent = `Лига: ${league}`;
  document.getElementById('leagueName').textContent = `${league} лига`;

  document.getElementById('hudStreak').textContent = state.streakFreeze ? `${state.streak} (защита)` : state.streak;
  document.getElementById('hudCombo').textContent = `x${state.combo}`;
  document.getElementById('hudHearts').textContent = state.isPro ? '∞' : state.hearts;
  document.getElementById('hudCoins').textContent = state.coins;
  document.getElementById('userName').textContent = state.isPro ? 'PRO · 9 класс' : state.userName;

  if (state.streakFreeze) document.getElementById('btnBuyFreeze').textContent = 'Активно';

  const activeSkinObj = skins.find(s => s.id === state.activeSkin) || skins[0];
  if (activeSkinObj) {
    document.getElementById('userAva').innerHTML = activeSkinObj.image
      ? `<img src="${activeSkinObj.image}" alt="${activeSkinObj.name}" />`
      : (ICONS.skin[activeSkinObj.id] || ICONS.skin.starter);
    document.getElementById('sidebarSkinRing').style.background =
      `conic-gradient(from 0deg, ${activeSkinObj.accent}, var(--magenta), var(--cyan), ${activeSkinObj.accent})`;
  }
}

function renderDashboard() {
  const ringsEl = document.getElementById('forecastRings');
  ringsEl.innerHTML = subjects.map((subj, idx) => {
    const st = calcSubjectStats(subj, tasks, state.solvedIds);
    const dashOffset = Math.round(251 - (251 * st.pct) / 100);
    const color = subj.color || (idx % 2 === 0 ? 'var(--gold)' : 'var(--indigo)');
    const btnClass = idx % 2 === 0 ? 'gold' : 'indigo';
    return `
      <div class="ring-box">
        <div class="ring-svg">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#2c1c54" stroke-width="10"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke="${color}" stroke-width="10"
              stroke-linecap="round" stroke-dasharray="251" stroke-dashoffset="${dashOffset}"/>
          </svg>
          <span class="ring-val" style="color:${color}">${st.pct}%</span>
        </div>
        <div class="ring-label">${subj.name}</div>
        <div class="ring-sub">Оценка «${st.grade}» · ${st.predictedPoints}/${subj.maxPoints} б.</div>
        <button class="pill-cta ${btnClass}" data-open-subj="${subj.id}">Решать →</button>
      </div>
    `;
  }).join('');

  ringsEl.querySelectorAll('[data-open-subj]').forEach(btn => {
    btn.addEventListener('click', () => {
      mode = 'normal';
      activeSubjectId = btn.dataset.openSubj;
      currentTaskIndex = 0;
      switchView('trainer');
    });
  });

  const top3 = buildLeagueTop(state.xp);
  const maxXp = Math.max(...top3.map(p => p.xp), 100);
  document.getElementById('leagueList').innerHTML = top3.map((p, i) => {
    const width = Math.max(38, Math.round((p.xp / maxXp) * 100));
    return `
      <div class="cyl-track">
        <div class="cyl-fill c${i + 1}" style="width:${width}%">
          <span>#0${i + 1} · ${p.name}</span>
          <span>${p.xp.toLocaleString('ru-RU')} XP</span>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('mistakesCount').textContent = state.mistakesQueue.length;
  const totalPct = tasks.length ? Math.round((state.solvedIds.length / tasks.length) * 100) : 0;
  document.getElementById('bossProgress').textContent = `${totalPct}%`;

  const eqEl = document.getElementById('subjectsEqualizer');
  eqEl.innerHTML = subjects.map(subj => {
    const st = calcSubjectStats(subj, tasks, state.solvedIds);
    const activeBars = Math.round((st.pct / 100) * 7);
    let barsHtml = '';
    for (let i = 7; i >= 1; i--) {
      barsHtml += `<div class="eq-seg" style="${i <= activeBars ? `background:${subj.color}; box-shadow: 0 0 8px ${subj.color}` : ''}"></div>`;
    }
    return `
      <div class="eq-col" data-open-subj="${subj.id}">
        <span class="eq-badge" style="background:${subj.color}; color:#120926">${subj.shortName}</span>
        <div class="eq-bars">${barsHtml}</div>
        <span class="eq-pct">${st.pct}%</span>
      </div>
    `;
  }).join('');

  eqEl.querySelectorAll('[data-open-subj]').forEach(col => {
    col.addEventListener('click', () => {
      mode = 'normal';
      activeSubjectId = col.dataset.openSubj;
      currentTaskIndex = 0;
      switchView('trainer');
    });
  });
}

function renderSubjectTabs() {
  const tabsEl = document.getElementById('subjectTabs');
  tabsEl.innerHTML = subjects.map(s => `
    <button class="subj-tab ${s.id === activeSubjectId && mode === 'normal' ? 'active' : ''}" data-subj="${s.id}">
      ${ICONS[s.id] || ''} ${s.name}
    </button>
  `).join('');

  tabsEl.querySelectorAll('.subj-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      mode = 'normal';
      document.getElementById('btnGenMath').classList.remove('active');
      activeSubjectId = btn.dataset.subj;
      currentTaskIndex = 0;
      renderSubjectTabs();
      renderTask();
    });
  });
}

function getCurrentTask() {
  if (mode === 'generator') return generateMathTask();
  if (mode === 'mistakes') {
    const pool = tasks.filter(t => state.mistakesQueue.includes(t.id));
    if (pool.length) return pool[currentTaskIndex % pool.length];
    mode = 'normal';
  }
  const pool = tasks.filter(t => t.subject === activeSubjectId);
  return pool[currentTaskIndex % pool.length];
}

function renderTask() {
  taskLocked = false;
  const task = getCurrentTask();
  if (!task) return;
  const subj = subjects.find(s => s.id === task.subject);
  const container = document.getElementById('taskContainer');

  container.innerHTML = `
    <div class="panel-title">
      <span>${mode === 'mistakes' ? 'Работа над ошибками · ' : mode === 'generator' ? 'Генератор · ' : ''}${subj.name} · №${task.ogeNumber}</span>
      <span class="accent-gold">+${task.xp} XP</span>
    </div>
    <h2 class="task-question">${task.question}</h2>
    ${task.expression ? `<div class="task-stage">${task.expression}</div>` : ''}
    <div class="opts">
      ${task.options.map((opt, idx) => `<button class="opt" data-idx="${idx}">${opt}</button>`).join('')}
    </div>
    <div class="task-actions">
      <button class="pill-cta indigo" id="btnHint">${ICONS.hint} Подсказка</button>
      <button class="pill-cta gold" id="btnNext">Дальше →</button>
    </div>
    <div class="fb" id="taskFb"></div>
  `;

  container.querySelectorAll('.opt').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (taskLocked) return;
      const idx = Number(btn.dataset.idx);
      const fb = document.getElementById('taskFb');
      if (idx === task.correctIndex) {
        taskLocked = true;
        btn.classList.add('ok');
        spawnSparks(e.clientX, e.clientY);
        const { gainedXp, gainedCoins } = recordCorrect(task);
        renderHUD();
        if (sprintActive) {
          sprintScore++;
          document.getElementById('sprintScore').textContent = sprintScore;
          setTimeout(() => { currentTaskIndex++; renderTask(); }, 350);
          return;
        }
        fb.className = 'fb show ok';
        fb.innerHTML = `<b class="accent-gold">Верно! +${gainedXp} XP и +${gainedCoins} монет</b><br>${task.explanation}`;
      } else {
        btn.classList.add('bad');
        recordWrong(task);
        renderHUD();
        fb.className = 'fb show bad';
        fb.innerHTML = `<b class="accent-magenta">Ловушка ОГЭ!</b><br>${task.trap}`;
      }
    });
  });

  document.getElementById('btnHint').addEventListener('click', () => {
    const fb = document.getElementById('taskFb');
    fb.className = 'fb show hint';
    fb.innerHTML = `<b class="accent-indigo">Подсказка:</b><br>${task.hint}`;
  });

  document.getElementById('btnNext').addEventListener('click', () => {
    currentTaskIndex++;
    renderTask();
  });
}

function startBossBattle() {
  bossHp = 100;
  bossStep = 0;
  bossPool = [...tasks].sort(() => Math.random() - 0.5).slice(0, 5);
  renderBoss();
}

function renderBoss() {
  const box = document.getElementById('bossContainer');
  if (bossHp <= 0) {
    state.coins += 15;
    state.xp += 250;
    state.bossesDefeated++;
    persistState();
    renderHUD();
    spawnSparks(window.innerWidth / 2, window.innerHeight / 2);
    box.innerHTML = `
      <div style="text-align:center; padding:24px 10px;">
        <div style="margin-bottom:14px;">${ICONS.trophy}</div>
        <h2 style="font-family:var(--font-head); font-size:24px; margin-bottom:8px;">Босс повержен!</h2>
        <p class="muted-text" style="margin-bottom:20px;">Награда: <b class="accent-gold">+250 XP</b> и <b class="accent-gold">+15 монет</b>.</p>
        <button class="pill-cta gold" id="btnBossAgain">Сразиться снова</button>
      </div>
    `;
    document.getElementById('btnBossAgain').addEventListener('click', startBossBattle);
    return;
  }

  const task = bossPool[bossStep % bossPool.length];
  box.innerHTML = `
    <div class="boss-header">
      <div class="boss-avatar">${ICONS.boss}</div>
      <div style="flex:1;">
        <div style="display:flex; justify-content:space-between; font-family:var(--font-head); font-size:15px;">
          <b>Демон ОГЭ · ФИПИ</b>
          <span class="accent-magenta">${bossHp} / 100 HP</span>
        </div>
        <div class="hp-bar-wrap"><div class="hp-bar-fill" style="width:${bossHp}%"></div></div>
      </div>
    </div>
    <h3 class="task-question">${task.question}</h3>
    ${task.expression ? `<div class="task-stage">${task.expression}</div>` : ''}
    <div class="opts">
      ${task.options.map((opt, idx) => `<button class="opt" data-idx="${idx}">${opt}</button>`).join('')}
    </div>
    <div class="fb" id="bossFb"></div>
  `;

  box.querySelectorAll('.opt').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = Number(btn.dataset.idx);
      if (idx === task.correctIndex) {
        btn.classList.add('ok');
        spawnSparks(e.clientX, e.clientY, ['#fbbf24', '#f43f5e']);
        bossHp = Math.max(0, bossHp - 25);
        bossStep++;
        setTimeout(renderBoss, 450);
      } else {
        btn.classList.add('bad');
        recordWrong(task);
        renderHUD();
        const fb = document.getElementById('bossFb');
        fb.className = 'fb show bad';
        fb.innerHTML = `<b class="accent-magenta">Босс контратаковал! −1 жизнь</b><br>${task.trap}`;
      }
    });
  });
}

function renderCardTabs() {
  const el = document.getElementById('cardSubjectTabs');
  el.innerHTML = subjects.map(s => `
    <button class="subj-tab ${s.id === cardSubjectId ? 'active' : ''}" data-csubj="${s.id}">${ICONS[s.id] || ''} ${s.name}</button>
  `).join('');
  el.querySelectorAll('.subj-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      cardSubjectId = btn.dataset.csubj;
      cardIndex = 0;
      cardFlipped = false;
      renderCardTabs();
      renderFlashcard();
    });
  });
}

function renderFlashcard() {
  const pool = flashcards.filter(c => c.subject === cardSubjectId);
  if (!pool.length) return;
  const card = pool[cardIndex % pool.length];
  const box = document.getElementById('flashcardContainer');
  box.innerHTML = `
    <div class="panel-title">
      <span>Флэш-карточка ${(cardIndex % pool.length) + 1} / ${pool.length}</span>
      <span class="accent-gold">Нажми, чтобы перевернуть</span>
    </div>
    <div class="fc-scene">
      <div class="fc-card ${cardFlipped ? 'is-flipped' : ''}" id="fcFlip">
        <div class="fc-face fc-front">
          <div class="flashcard-side">Вопрос / Термин</div>
          <div class="flashcard-body">${card.front}</div>
        </div>
        <div class="fc-face fc-back">
          <div class="flashcard-side" style="color:var(--gold);">Ответ / Правило</div>
          <div class="flashcard-body answer">${card.back}</div>
        </div>
      </div>
    </div>
    <div class="task-actions">
      <button class="pill-cta indigo" id="fcPrev">← Назад</button>
      <button class="pill-cta gold" id="fcNext">Следующая →</button>
    </div>
  `;
  document.getElementById('fcFlip').addEventListener('click', (e) => {
    cardFlipped = !cardFlipped;
    e.currentTarget.classList.toggle('is-flipped', cardFlipped);
  });
  document.getElementById('fcPrev').addEventListener('click', () => { cardIndex = (cardIndex - 1 + pool.length) % pool.length; cardFlipped = false; renderFlashcard(); });
  document.getElementById('fcNext').addEventListener('click', () => { cardIndex = (cardIndex + 1) % pool.length; cardFlipped = false; renderFlashcard(); });
}

function renderSkins() {
  const grid = document.getElementById('skinsGrid');
  const filtered = skins.filter(s => skinGenderFilter === 'ALL' || s.gender === skinGenderFilter || s.gender === 'U');
  grid.innerHTML = filtered.map(skin => {
    const owned = state.ownedSkins.includes(skin.id);
    const equipped = state.activeSkin === skin.id;
    const btnText = equipped ? 'Надето' : owned ? 'Надеть' : `Купить · ${skin.priceCoins}`;
    const btnClass = equipped ? 'equipped-gold' : owned ? 'indigo' : 'buy-purple';
    const isEpic = skin.rarity === 'Epic' ? 'epic' : '';
    const artHtml = skin.image
      ? `<img class="skin-img" src="${skin.image}" alt="${skin.name}" loading="lazy" />`
      : (ICONS.skin[skin.id] || ICONS.skin.starter);
    return `
      <div class="skin-card ${equipped ? 'equipped' : ''} ${isEpic}" style="--skin-accent:${skin.accent}">
        <span class="skin-rarity ${skin.rarity}">${skin.rarity}</span>
        <div class="skin-art-stage">${artHtml}</div>
        <div class="skin-body">
          <div>
            <div class="skin-name">${skin.name}</div>
            <div class="skin-meta">${skin.vibe} · ${skin.rarity}</div>
          </div>
          <button class="pill-cta ${btnClass}" data-skin-id="${skin.id}">${btnText}</button>
        </div>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('[data-skin-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const skin = skins.find(s => s.id === btn.dataset.skinId);
      const res = buyOrEquipSkin(skin);
      if (res === 'no_coins') { btn.textContent = 'Мало монет'; setTimeout(renderSkins, 800); return; }
      spawnSparks(e.clientX, e.clientY, [skin.accent, '#fbbf24', '#ffffff']);
      renderHUD();
      renderSkins();
    });
  });
}


// ===== КАРТА КУРСА (DUOLINGO) + ТЕОРИЯ И ЭКЗАМЕН (ПОСТУПАЙ) =====
function renderStudyTabs() {
  const el = document.getElementById('studySubjectTabs');
  if (!el) return;
  el.innerHTML = subjects.map(s => `
    <button class="subj-tab ${s.id === studySubjectId ? 'active' : ''}" data-ssubj="${s.id}">
      ${ICONS[s.id] || ''} ${s.name}
    </button>
  `).join('');
  el.querySelectorAll('.subj-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      studySubjectId = btn.dataset.ssubj;
      activeLesson = null;
      renderStudyTabs();
      renderStudyMap();
    });
  });
}

function renderStudyMap() {
  const mapBox = document.getElementById('studyMapContainer');
  const lessBox = document.getElementById('studyLessonContainer');
  mapBox.style.display = 'block';
  lessBox.style.display = 'none';

  const pool = lessons.filter(l => l.subject === studySubjectId);
  if (!pool.length) {
    mapBox.innerHTML = '<div class="panel"><p class="muted-text">Уроки для этого предмета скоро появятся.</p></div>';
    return;
  }

  const modules = [...new Set(pool.map(l => l.module))];
  let globalIdx = 0;
  const totalDone = pool.filter(l => state.completedLessons.includes(l.id)).length;

  mapBox.innerHTML = modules.map(modName => {
    const modLessons = pool.filter(l => l.module === modName);
    const modDone = modLessons.filter(l => state.completedLessons.includes(l.id)).length;
    return `
      <div class="duo-module">
        <div>
          <b>${modName}</b>
          <span>Пройдено уровней: ${modDone} из ${modLessons.length}</span>
        </div>
        <span class="accent-gold" style="font-family:var(--font-num); font-weight:800;">${Math.round((modDone / modLessons.length) * 100)}%</span>
      </div>
      <div class="duo-path">
        ${modLessons.map(les => {
          const idx = globalIdx++;
          const isDone = state.completedLessons.includes(les.id);
          const isCurrent = !isDone && idx === totalDone;
          const cls = isDone ? 'done' : isCurrent ? 'current' : '';
          return `
            <div class="duo-node-wrap">
              <button class="duo-node ${cls}" data-lesson-id="${les.id}">${isDone ? '✓' : idx + 1}</button>
              <div class="duo-node-label">${les.title}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }).join('');

  mapBox.querySelectorAll('[data-lesson-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLesson = lessons.find(l => l.id === btn.dataset.lessonId);
      lessonStep = 'theory';
      renderActiveLesson();
    });
  });
}

function renderActiveLesson() {
  const mapBox = document.getElementById('studyMapContainer');
  const lessBox = document.getElementById('studyLessonContainer');
  mapBox.style.display = 'none';
  lessBox.style.display = 'block';

  const les = activeLesson;
  const stepsHtml = `
    <button class="step-btn ${lessonStep === 'theory' ? 'active' : ''}" data-step="theory" title="Теория">📖</button>
    ${les.practice.map((t, i) => {
      const solved = state.solvedIds.includes(t.id);
      return `<button class="step-btn ${lessonStep === i ? 'active' : ''} ${solved ? 'solved' : ''}" data-step="${i}">${i + 1}</button>`;
    }).join('')}
  `;

  let bodyHtml = '';
  if (lessonStep === 'theory') {
    bodyHtml = `
      ${les.theory.map(b => `
        <div class="theory-block">
          <h3>${b.heading}</h3>
          <ol class="theory-rules">${b.rules.map(r => `<li>${r}</li>`).join('')}</ol>
          ${b.svg ? `<div class="theory-svg-box">${b.svg}</div>` : ''}
        </div>
      `).join('')}
      <button class="btn-pro-main" style="width:100%;" id="btnStartPractice">Перейти к практике (как на ОГЭ) →</button>
    `;
  } else {
    const task = les.practice[lessonStep];
    if (task.type === 'input') {
      bodyHtml = `
        <div class="task-card">
          <div class="panel-title"><span>ФИПИ · Задание ${lessonStep + 1}</span><span class="accent-gold">+${task.xp} XP</span></div>
          <h3 class="task-question">${task.question}</h3>
          ${task.expression ? `<div class="task-stage">${task.expression}</div>` : ''}
          <div class="exam-input-wrap">
            <input type="text" class="exam-input" id="examAnsInput" placeholder="Введи ответ..." autocomplete="off" />
            <span class="exam-input-note">Как на экзамене: дробь через запятую, без лишних пробелов.</span>
          </div>
          <div class="task-actions">
            <button class="pill-cta indigo" id="btnLessHint">${ICONS.hint} Подсказка</button>
            <button class="pill-cta gold" id="btnCheckExam">Проверить ответ</button>
          </div>
          <div class="fb" id="lessFb"></div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="task-card">
          <div class="panel-title"><span>ФИПИ · Задание ${lessonStep + 1}</span><span class="accent-gold">+${task.xp} XP</span></div>
          <h3 class="task-question">${task.question}</h3>
          ${task.expression ? `<div class="task-stage">${task.expression}</div>` : ''}
          <div class="opts">
            ${task.options.map((opt, idx) => `<button class="opt" data-lidx="${idx}">${opt}</button>`).join('')}
          </div>
          <div class="task-actions">
            <button class="pill-cta indigo" id="btnLessHint">${ICONS.hint} Подсказка</button>
            <button class="pill-cta gold" id="btnLessNext">Дальше →</button>
          </div>
          <div class="fb" id="lessFb"></div>
        </div>
      `;
    }
  }

  lessBox.innerHTML = `
    <div class="panel">
      <div class="lesson-head">
        <div>
          <b style="font-family:var(--font-head); font-size:17px;">${les.title}</b>
          <div class="muted-text">${les.subtitle}</div>
        </div>
        <button class="f-pill" id="btnBackToMap">← К карте</button>
      </div>
      <div class="step-strip">${stepsHtml}</div>
      ${bodyHtml}
    </div>
  `;

  document.getElementById('btnBackToMap').addEventListener('click', renderStudyMap);
  lessBox.querySelectorAll('.step-btn').forEach(b => {
    b.addEventListener('click', () => {
      lessonStep = b.dataset.step === 'theory' ? 'theory' : Number(b.dataset.step);
      renderActiveLesson();
    });
  });

  if (lessonStep === 'theory') {
    document.getElementById('btnStartPractice').addEventListener('click', () => {
      lessonStep = 0;
      renderActiveLesson();
    });
  } else {
    const task = les.practice[lessonStep];
    const fb = document.getElementById('lessFb');

    const goNextOrFinish = () => {
      if (lessonStep + 1 < les.practice.length) {
        lessonStep++;
        renderActiveLesson();
      } else {
        completeLesson(les.id);
        renderHUD();
        renderStudyMap();
      }
    };

    document.getElementById('btnLessHint').addEventListener('click', () => {
      fb.className = 'fb show hint';
      fb.innerHTML = `<b class="accent-indigo">Подсказка:</b><br>${task.hint}`;
    });

    if (task.type === 'input') {
      document.getElementById('btnCheckExam').addEventListener('click', (e) => {
        const raw = document.getElementById('examAnsInput').value.trim().toLowerCase().replace('.', ',');
        const expected = String(task.answer).trim().toLowerCase().replace('.', ',');
        if (raw === expected) {
          spawnSparks(e.clientX, e.clientY);
          const { gainedXp, gainedCoins } = recordCorrect(task);
          renderHUD();
          fb.className = 'fb show ok';
          fb.innerHTML = `<b class="accent-gold">Верно! +${gainedXp} XP и +${gainedCoins} монет</b><br>${task.explanation}<br><button class="pill-cta gold" style="margin-top:10px;" id="btnAfterInputNext">Дальше →</button>`;
          document.getElementById('btnAfterInputNext').addEventListener('click', goNextOrFinish);
        } else {
          recordWrong(task);
          renderHUD();
          fb.className = 'fb show bad';
          fb.innerHTML = `<b class="accent-magenta">Неверно!</b> Попробуй ещё раз или нажми «Подсказка».`;
        }
      });
    } else {
      lessBox.querySelectorAll('[data-lidx]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = Number(btn.dataset.lidx);
          if (idx === task.correctIndex) {
            btn.classList.add('ok');
            spawnSparks(e.clientX, e.clientY);
            const { gainedXp, gainedCoins } = recordCorrect(task);
            renderHUD();
            fb.className = 'fb show ok';
            fb.innerHTML = `<b class="accent-gold">Верно! +${gainedXp} XP и +${gainedCoins} монет</b><br>${task.explanation}`;
          } else {
            btn.classList.add('bad');
            recordWrong(task);
            renderHUD();
            fb.className = 'fb show bad';
            fb.innerHTML = `<b class="accent-magenta">Ошибка!</b> ${task.hint}`;
          }
        });
      });
      document.getElementById('btnLessNext').addEventListener('click', goNextOrFinish);
    }
  }
}


// ===== БОЕВАЯ КОНФИГУРАЦИЯ APPLAB (РЕКВИЗИТЫ, ЮKASSA, МЕТРИКА, ПАРТНЁРЫ) =====
const CONFIG = {
  ymId: 114958647,
  tgUsername: "exkluzive",
  tgCommunityUrl: "https://t.me/applab_tools",
  vkLink: "https://vk.ru/applab_tools",
  ipotekaUrl: "https://exkluzive88.github.io/ipoteka-strateg/",
  rassrochkaUrl: "https://exkluzive88.github.io/rassrochka-strateg/",
  email: "Exklusive8@yandex.ru",
  authWorkerUrl: "https://falling-cell-4ae4.iaprogdev.workers.dev",
  yookassaEnabled: true,
  sbpPhone: "+7 (965) 615-78-11",
  recipientName: "Хардиков Станислав Андреевич",
  inn: "165047136409",
  yoomoneyUrl: "https://yoomoney.ru/to/4100116359897456",
  cryptoBtc: "bc1qgw7x47ds7877vxsy2f6j3a4f44mrxt2usupg4kqg4cd48zxdmymst5pg4q",
  cryptoUsdt: "0xbb9b2fb5b1c1cee2deabea0857ccfbd6b7fc50cb"
};

const BANK_URLS = {
  sber:  { name: "Сбербанк", url: "https://online.sberbank.ru/" },
  tbank: { name: "Т-Банк", url: "https://www.tbank.ru/mybank/" },
  ozon:  { name: "Озон Банк", url: "https://finance.ozon.ru/" },
  yapay: { name: "Яндекс Пэй", url: "https://bank.yandex.ru/" }
};

function trackGoal(goalName, params) {
  try {
    if (typeof window.ym === 'function' && CONFIG.ymId) {
      window.ym(CONFIG.ymId, 'reachGoal', goalName, params || {});
    }
  } catch (e) {}
}

function showToast(msg) {
  const el = document.getElementById('toastBar');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(window._ogeToastTimer);
  window._ogeToastTimer = setTimeout(() => { el.style.display = 'none'; }, 3200);
}

// Партнёрские предложения с реальной маркировкой erid
const PARTNER_OFFERS = [
  {
    tag: 'Яндекс Банк · До 15,5%',
    title: 'Накопительный «Сейв» на поступление и репетиторов',
    desc: 'Откладывайте на подготовку к экзаменам или цели с ежедневным начислением процентов и снятием в любой момент.',
    cta: 'Открыть «Сейв» →',
    url: 'https://trk.ppdu.ru/click/czxqVwe2?erid=2SDnjck9Tog&siteId=31560',
    erid: 'Реклама · АО «Яндекс Банк», лиц. ЦБ РФ № 3027 · erid: 2SDnjck9Tog'
  },
  {
    tag: 'Альфа-Банк · Финансы семьи',
    title: 'Рефинансирование и снижение платежей для родителей',
    desc: 'Объедините кредиты в один платёж, чтобы освободить семейный бюджет на образование и курсы.',
    cta: 'Рассчитать онлайн →',
    url: 'https://trk.ppdu.ru/click/ppag76Lo?erid=2SDnjdZvBDW&siteId=31998',
    erid: 'Реклама · АО «Альфа-Банк», ген. лицензия ЦБ РФ № 1326 · erid: 2SDnjdZvBDW'
  }
];

const LEGAL_DOCS = {
  privacy: {
    title: 'Политика конфиденциальности (152-ФЗ)',
    html: `<p>Сервис «ОГЭ 2027» (экосистема AppLab) не требует обязательной регистрации и не передаёт персональные данные третьим лицам.</p>
           <p>Игровой прогресс (XP, пройденные уровни, скины) хранится локально в браузере или в облачном хранилище вашей платформы (VK Mini Apps / Telegram Mini Apps).</p>
           <p>В разделе «Полезные бонусы» размещены партнёрские (рекламные) предложения с обязательной маркировкой в соответствии со ст. 18.1 ФЗ «О рекламе».</p>
           <p>Обращения по удалению данных: <a href="mailto:${CONFIG.email}" style="color:var(--gold);">${CONFIG.email}</a> · Telegram: <b>@${CONFIG.tgUsername}</b>.</p>`
  },
  offer: {
    title: 'Пользовательское соглашение и оферта',
    html: `<p><b>Исполнитель:</b> ${CONFIG.recipientName} (Самозанятый, НПД, ИНН ${CONFIG.inn}).</p>
           <p>Сервис «ОГЭ 2027» предоставляет интерактивный тренажёр по открытым материалам ФИПИ, а также платный PRO-доступ и пакеты игровой валюты (монет).</p>
           <p><b>Срок предоставления:</b> доступ и монеты начисляются автоматически сразу после подтверждения оплаты. Электронный чек формируется по 54-ФЗ / 422-ФЗ.</p>
           <p><b>Возврат:</b> при техническом сбое возврат осуществляется в течение 3–5 рабочих дней по обращению на <b>${CONFIG.email}</b> или в Telegram <b>@${CONFIG.tgUsername}</b>.</p>`
  },
  details: {
    title: 'Реквизиты и контакты',
    html: `<p><b>Исполнитель:</b> ${CONFIG.recipientName}<br>
              <b>Статус:</b> Самозанятый (НПД)<br>
              <b>ИНН:</b> <span style="font-family:var(--font-num);">${CONFIG.inn}</span><br>
              <b>Телефон (СБП):</b> ${CONFIG.sbpPhone}<br>
              <b>Email:</b> ${CONFIG.email}<br>
              <b>Поддержка Telegram:</b> @${CONFIG.tgUsername}</p>
           <p><b>Сообщества AppLab:</b> <a href="${CONFIG.vkLink}" target="_blank" style="color:var(--gold);">vk.ru/applab_tools</a> · <a href="${CONFIG.tgCommunityUrl}" target="_blank" style="color:var(--gold);">t.me/applab_tools</a></p>`
  }
};

let pendingPayment = null;

function openPayModal(cfg) {
  pendingPayment = cfg;
  trackGoal('oge_pay_open', { item: cfg.modId, price: cfg.price });
  document.getElementById('payModalTitle').textContent = cfg.title;
  document.getElementById('payModalDesc').textContent = cfg.desc;
  const ykBtn = document.getElementById('btnPayYooKassa');
  if (ykBtn) ykBtn.textContent = `Оплатить по СБП / Картой (${cfg.price} ₽)`;
  document.getElementById('payModal').classList.add('open');
}

async function requestYooKassaCheckout(modId, payMethod, amount) {
  const baseUrl = String(CONFIG.authWorkerUrl || '').replace(/\/+$/, '');
  const payload = {
    modId,
    payMethod,
    amount,
    deviceId: state.deviceId,
    returnUrl: window.location.origin + window.location.pathname
  };
  const resp = await fetch(baseUrl + '/create-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await resp.json().catch(() => ({}));
  return { resp, data };
}

async function startRealPayment(payMethod = null) {
  if (!pendingPayment) return;
  const { modId, price, coinsAmount } = pendingPayment;
  trackGoal('oge_pay_click', { modId, price, payMethod: payMethod || 'sbp' });

  const ymUrl = `${CONFIG.yoomoneyUrl}?sum=${encodeURIComponent(price)}`;

  if (payMethod === 'yoomoney') {
    openExternalUrl(ymUrl);
    showToast(`Открыта оплата ЮMoney (${price} ₽)`);
    return;
  }
  if (payMethod === 'btc') {
    await copyToClipboard(CONFIG.cryptoBtc);
    showToast(`BTC-адрес скопирован (${price} ₽)`);
    return;
  }
  if (payMethod === 'usdt') {
    await copyToClipboard(CONFIG.cryptoUsdt);
    showToast(`USDT-адрес скопирован (${price} ₽)`);
    return;
  }

  // Попытка оплаты через Cloudflare Worker + ЮKassa
  const btn = document.getElementById('btnPayYooKassa');
  const origTxt = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Открываем оплату...'; }

  try {
    let { resp, data } = await requestYooKassaCheckout(modId, payMethod, price);
    if ((!resp.ok || !data.ok || !data.confirmationUrl) && payMethod) {
      ({ resp, data } = await requestYooKassaCheckout(modId, null, price));
    }
    if (resp.ok && data.ok && data.confirmationUrl && /^https:\/\//i.test(data.confirmationUrl)) {
      if (data.orderCode) {
        try {
          localStorage.setItem('oge_pending_yk_order', JSON.stringify({
            orderCode: String(data.orderCode),
            modId,
            coinsAmount: coinsAmount || 0
          }));
        } catch {}
      }
      document.getElementById('payModal').classList.remove('open');
      openExternalUrl(data.confirmationUrl);
      showToast('Оплата открыта — после подтверждения вернитесь сюда');
      return;
    }
    // Если Worker ещё не знает новый modId — плавный переход на ЮMoney с точной суммой
    openExternalUrl(ymUrl);
    showToast(`Открыта оплата ${price} ₽ через ЮMoney`);
  } catch (e) {
    await copyToClipboard(CONFIG.sbpPhone);
    showToast(`Номер СБП скопирован: ${CONFIG.sbpPhone} (${price} ₽)`);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = origTxt; }
  }
}

async function checkReturnedYooKassaOrder() {
  const params = new URLSearchParams(window.location.search);
  let ykOrder = params.get('yk_order') || params.get('key');
  let pendingMeta = null;

  try {
    const raw = localStorage.getItem('oge_pending_yk_order');
    if (raw) pendingMeta = JSON.parse(raw);
  } catch {}

  if (!ykOrder && pendingMeta && pendingMeta.orderCode) ykOrder = pendingMeta.orderCode;
  if (!ykOrder || !/^[A-Z0-9_-]{6,64}$/i.test(ykOrder)) return;

  const baseUrl = String(CONFIG.authWorkerUrl || '').replace(/\/+$/, '');
  try {
    const resp = await fetch(baseUrl + '/check-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderCode: ykOrder.toUpperCase(), deviceId: state.deviceId })
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data.ok) {
      try { localStorage.removeItem('oge_pending_yk_order'); } catch {}
      const mod = data.modId || (pendingMeta && pendingMeta.modId) || 'oge_pro';
      if (mod.startsWith('coins_') && pendingMeta && pendingMeta.coinsAmount) {
        addCoins(pendingMeta.coinsAmount);
        showToast(`✓ Зачислено +${pendingMeta.coinsAmount} монет!`);
      } else {
        state.isPro = true;
        state.hearts = 99;
        state.orderCode = data.orderCode || ykOrder.toUpperCase();
        persistState();
        showToast('✓ Оплата подтверждена — PRO активирован!');
      }
      renderHUD();
      renderSkins();
      if (params.has('yk_order') || params.has('key')) {
        params.delete('yk_order'); params.delete('key');
        const qs = params.toString();
        window.history.replaceState({}, document.title, window.location.pathname + (qs ? '?' + qs : ''));
      }
    }
  } catch {}
}

async function restoreAccessByCode() {
  const input = document.getElementById('restoreCodeInput');
  const btn = document.getElementById('btnRestoreCode');
  const code = String(input ? input.value : '').trim().toUpperCase();
  if (!code || code.length < 4) { showToast('Введите код заказа или промокод'); return; }

  const baseUrl = String(CONFIG.authWorkerUrl || '').replace(/\/+$/, '');
  if (btn) { btn.disabled = true; btn.textContent = 'Проверяем...'; }

  try {
    let resp = await fetch(baseUrl + '/check-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderCode: code, deviceId: state.deviceId })
    });
    let data = await resp.json().catch(() => ({}));

    if (resp.status === 404) {
      resp = await fetch(baseUrl + '/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, modId: 'auto', deviceId: state.deviceId })
      });
      data = await resp.json().catch(() => ({}));
    }

    if (resp.ok && data.ok) {
      state.isPro = true;
      state.hearts = 99;
      state.orderCode = code;
      persistState();
      renderHUD();
      document.getElementById('restoreModal').classList.remove('open');
      showToast('✓ PRO-доступ успешно восстановлен!');
      return;
    }
    showToast(data.error || 'Код не найден или оплата ещё не подтверждена');
  } catch {
    showToast('Нет связи с сервером проверки');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Активировать доступ'; }
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') checkReturnedYooKassaOrder();
});

function initV2Modules() {
  // Перехват внешних ссылок внутри VK / Telegram Mini Apps
  document.addEventListener('click', (ev) => {
    const link = ev.target && ev.target.closest ? ev.target.closest('a[target="_blank"][href]') : null;
    if (!link) return;
    if (document.body.classList.contains('is-vk-miniapp') || document.body.classList.contains('is-tg-miniapp')) {
      const href = link.getAttribute('href');
      if (href && /^https?:\/\//i.test(href)) {
        ev.preventDefault();
        openExternalUrl(href);
      }
    }
  });

  // Партнёры с маркировкой erid
  const pGrid = document.getElementById('partnerGrid');
  if (pGrid) {
    pGrid.innerHTML = PARTNER_OFFERS.map(o => `
      <div class="partner-card">
        <div>
          <span class="partner-tag">${o.tag}</span>
          <b style="display:block; margin:4px 0;">${o.title}</b>
          <p>${o.desc}</p>
        </div>
        <div>
          <a href="${o.url}" target="_blank" rel="noopener noreferrer nofollow" class="pill-cta indigo" style="text-decoration:none; width:100%;">${o.cta}</a>
          <div class="erid-note">${o.erid}</div>
        </div>
      </div>
    `).join('');
  }

  // Переопределяем кнопку PRO на реальную оплату 299 ₽
  const proBtn = document.getElementById('btnActivatePro');
  if (proBtn) {
    const newBtn = proBtn.cloneNode(true);
    proBtn.parentNode.replaceChild(newBtn, proBtn);
    newBtn.addEventListener('click', () => {
      openPayModal({
        modId: 'oge_pro',
        price: 299,
        title: 'ОГЭ 2027 PRO · 299 ₽',
        desc: 'Безлимитные сердечки, все Босс-битвы и повышенные награды до конца учебного года.'
      });
    });
  }

  // Пакеты монет
  document.querySelectorAll('[data-buy-coins]').forEach(btn => {
    btn.addEventListener('click', () => {
      const amount = Number(btn.dataset.buyCoins);
      const price = Number(btn.dataset.price);
      openPayModal({
        modId: `coins_${amount}`,
        price,
        coinsAmount: amount,
        title: `Пакет ${amount} монет · ${price} ₽`,
        desc: 'Монеты зачислятся на баланс для покупки скинов и заморозки серии.'
      });
    });
  });

  // Быстрые кнопки банков в модалке оплаты
  document.querySelectorAll('[data-pay-bank]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.payBank;
      const b = BANK_URLS[key] || BANK_URLS.sber;
      const price = pendingPayment ? pendingPayment.price : 299;
      if (key === 'sber' || key === 'tbank') {
        const map = { sber: 'sberbank', tbank: 'tinkoff_bank' };
        startRealPayment(map[key]);
      } else {
        await copyToClipboard(CONFIG.sbpPhone);
        showToast(`Номер СБП скопирован (${price} ₽) — переведите в ${b.name}`);
        openExternalUrl(b.url);
      }
    });
  });

  // Способы оплаты
  document.querySelectorAll('[data-pay-method]').forEach(btn => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.payMethod;
      startRealPayment(m === 'sbp' ? null : m);
    });
  });

  // Восстановление доступа
  ['btnOpenRestore', 'btnProRestoreLink'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => {
      document.getElementById('payModal').classList.remove('open');
      document.getElementById('restoreModal').classList.add('open');
    });
  });
  document.getElementById('btnRestoreCode')?.addEventListener('click', restoreAccessByCode);

  // Модалка авторизации
  document.getElementById('btnOpenAuth').addEventListener('click', () => {
    document.getElementById('quickNameInput').value = state.authProvider ? state.userName : '';
    document.getElementById('btnLogout').style.display = state.authProvider ? 'inline-block' : 'none';
    document.getElementById('authModal').classList.add('open');
  });

  document.querySelectorAll('[data-auth-provider]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const prov = btn.dataset.authProvider;
      const labels = { vk: 'VK · Ученик', yandex: 'Яндекс · Ученик', tg: 'Telegram · Ученик' };
      setAuthProfile(prov, labels[prov]);
      renderHUD();
      spawnSparks(e.clientX, e.clientY);
      document.getElementById('authModal').classList.remove('open');
      showToast('Профиль сохранён');
    });
  });

  document.getElementById('btnSaveQuickName').addEventListener('click', (e) => {
    const val = document.getElementById('quickNameInput').value.trim();
    if (!val) return;
    setAuthProfile('email', val);
    renderHUD();
    spawnSparks(e.clientX, e.clientY);
    document.getElementById('authModal').classList.remove('open');
    showToast('Имя сохранено');
  });

  document.getElementById('btnLogout').addEventListener('click', () => {
    logoutProfile();
    renderHUD();
    document.getElementById('authModal').classList.remove('open');
    showToast('Вы вышли из профиля');
  });

  // Юридические документы
  document.querySelectorAll('[data-legal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const doc = LEGAL_DOCS[btn.dataset.legal];
      document.getElementById('legalModalTitle').textContent = doc.title;
      document.getElementById('legalModalBody').innerHTML = doc.html;
      document.getElementById('legalModal').classList.add('open');
    });
  });

  // Закрытие всех модалок
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal).classList.remove('open');
    });
  });
  document.querySelectorAll('.modal-backdrop').forEach(bg => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.classList.remove('open');
    });
  });

  checkReturnedYooKassaOrder();
}

bootstrap();
