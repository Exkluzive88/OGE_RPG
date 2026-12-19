import { state, initState, recordCorrect, recordWrong, buyOrEquipSkin, buyStreakFreeze, persistState } from './state.js';
import { getLevelInfo, calcSubjectStats, buildLeagueTop } from './rpg.js';
import { generateMathTask } from './math-generator.js';

let subjects = [];
let tasks = [];
let skins = [];
let flashcards = [];

let activeSubjectId = 'math';
let cardSubjectId = 'math';
let currentTaskIndex = 0;
let cardIndex = 0;
let cardFlipped = false;

let mode = 'normal'; // 'normal' | 'mistakes' | 'generator'
let taskLocked = false;
let skinGenderFilter = 'ALL';

// Спринт 60 сек
let sprintActive = false;
let sprintSeconds = 60;
let sprintScore = 0;
let sprintTimerId = null;

// Босс
let bossHp = 100;
let bossStep = 0;
let bossPool = [];

async function bootstrap() {
  await initState();

  const [subjRes, taskRes, skinRes, cardRes] = await Promise.all([
    fetch('./data/subjects.json'),
    fetch('./data/tasks.json'),
    fetch('./data/skins.json'),
    fetch('./data/flashcards.json')
  ]);

  subjects = await subjRes.json();
  tasks = await taskRes.json();
  skins = await skinRes.json();
  flashcards = await cardRes.json();

  bindNavigation();
  bindControls();
  renderAll();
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
    e.target.classList.toggle('active', mode === 'generator');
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

  document.getElementById('btnBuyFreeze').addEventListener('click', () => {
    const res = buyStreakFreeze();
    const btn = document.getElementById('btnBuyFreeze');
    if (res === 'ok') { btn.textContent = '❄️ Активно'; renderHUD(); }
    else if (res === 'already') { btn.textContent = 'Уже куплено'; }
    else { btn.textContent = 'Нужно 80 🪙'; setTimeout(() => btn.textContent = 'Купить · 80 🪙', 1000); }
  });

  document.getElementById('btnActivatePro').addEventListener('click', () => {
    state.isPro = true;
    state.hearts = 99;
    persistState();
    renderHUD();
    const fb = document.getElementById('proFb');
    fb.className = 'fb show ok';
    fb.innerHTML = '<b class="accent-gold">PRO активирован (демо-режим)!</b><br>Бесконечные сердечки и двойные монеты включены.';
  });

  document.getElementById('btnAskParents').addEventListener('click', () => {
    const mathSubj = subjects.find(s => s.id === 'math');
    const st = calcSubjectStats(mathSubj, tasks, state.solvedIds);
    const text = `Мам/пап, я готовлюсь к ОГЭ в тренажёре «ОГЭ Стратег». Уже набрал ${state.xp} XP, решил ${state.solvedIds.length} заданий (прогноз по математике: оценка «${st.grade}»). Открой мне полный PRO-доступ до экзамена за 299 ₽: ${window.location.href}`;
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

  if (viewId === 'dash') renderDashboard();
  if (viewId === 'trainer') { renderSubjectTabs(); renderTask(); }
  if (viewId === 'boss') startBossBattle();
  if (viewId === 'cards') { renderCardTabs(); renderFlashcard(); }
  if (viewId === 'skins') renderSkins();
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

  document.getElementById('hudStreak').textContent = state.streakFreeze ? `${state.streak} ❄️` : state.streak;
  document.getElementById('hudCombo').textContent = `x${state.combo}`;
  document.getElementById('hudHearts').textContent = state.isPro ? '∞' : state.hearts;
  document.getElementById('hudCoins').textContent = state.coins;
  document.getElementById('userName').textContent = state.isPro ? 'PRO · 9 класс' : state.userName;

  if (state.streakFreeze) document.getElementById('btnBuyFreeze').textContent = '❄️ Активно';

  const activeSkinObj = skins.find(s => s.id === state.activeSkin) || skins[0];
  if (activeSkinObj) {
    document.getElementById('userAva').textContent = activeSkinObj.emoji;
    document.getElementById('sidebarSkinRing').style.background =
      `conic-gradient(from 0deg, ${activeSkinObj.accent}, var(--magenta), var(--indigo), ${activeSkinObj.accent})`;
  }
}

function renderDashboard() {
  const ringsEl = document.getElementById('forecastRings');
  ringsEl.innerHTML = subjects.slice(0, 2).map((subj, idx) => {
    const st = calcSubjectStats(subj, tasks, state.solvedIds);
    const dashOffset = Math.round(251 - (251 * st.pct) / 100);
    const color = idx === 0 ? 'var(--gold)' : 'var(--indigo)';
    const btnClass = idx === 0 ? 'gold' : 'indigo';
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
      barsHtml += `<div class="eq-seg" style="${i <= activeBars ? `background:${subj.color}` : ''}"></div>`;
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
      ${s.icon} ${s.name}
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
  const subj = subjects.find(s => s.id === task.subject);
  const container = document.getElementById('taskContainer');

  container.innerHTML = `
    <div class="panel-title">
      <span>${mode === 'mistakes' ? 'Работа над ошибками · ' : mode === 'generator' ? '∞ Генератор · ' : ''}${subj.name} · №${task.ogeNumber}</span>
      <span class="accent-gold">+${task.xp} XP</span>
    </div>
    <h2 class="task-question">${task.question}</h2>
    ${task.expression ? `<div class="task-stage">${task.expression}</div>` : ''}
    <div class="opts">
      ${task.options.map((opt, idx) => `<button class="opt" data-idx="${idx}">${opt}</button>`).join('')}
    </div>
    <div class="task-actions">
      <button class="pill-cta indigo" id="btnHint">💡 Подсказка</button>
      <button class="pill-cta gold" id="btnNext">Дальше →</button>
    </div>
    <div class="fb" id="taskFb"></div>
  `;

  container.querySelectorAll('.opt').forEach(btn => {
    btn.addEventListener('click', () => {
      if (taskLocked) return;
      const idx = Number(btn.dataset.idx);
      const fb = document.getElementById('taskFb');
      if (idx === task.correctIndex) {
        taskLocked = true;
        btn.classList.add('ok');
        const { gainedXp, gainedCoins } = recordCorrect(task);
        renderHUD();
        if (sprintActive) {
          sprintScore++;
          document.getElementById('sprintScore').textContent = sprintScore;
          setTimeout(() => { currentTaskIndex++; renderTask(); }, 350);
          return;
        }
        fb.className = 'fb show ok';
        fb.innerHTML = `<b class="accent-gold">Верно! +${gainedXp} XP и +${gainedCoins} 🪙</b><br>${task.explanation}`;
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

// ===== БИТВА С БОССОМ =====
function startBossBattle() {
  bossHp = 100;
  bossStep = 0;
  bossPool = [...tasks].sort(() => Math.random() - 0.5).slice(0, 5);
  renderBoss();
}

function renderBoss() {
  const box = document.getElementById('bossContainer');
  if (bossHp <= 0) {
    state.coins += 100;
    state.xp += 250;
    state.bossesDefeated++;
    persistState();
    renderHUD();
    box.innerHTML = `
      <div style="text-align:center; padding:20px 10px;">
        <div style="font-size:48px; margin-bottom:10px;">🏆</div>
        <h2 style="font-family:var(--font-head); margin-bottom:8px;">Босс повержен!</h2>
        <p class="muted-text" style="margin-bottom:18px;">Награда: +250 XP и +100 🪙 монет.</p>
        <button class="pill-cta gold" id="btnBossAgain">Сразиться снова</button>
      </div>
    `;
    document.getElementById('btnBossAgain').addEventListener('click', startBossBattle);
    return;
  }

  const task = bossPool[bossStep % bossPool.length];
  box.innerHTML = `
    <div class="boss-header">
      <div class="boss-avatar">👹</div>
      <div style="flex:1;">
        <div style="display:flex; justify-content:space-between; font-family:var(--font-head); font-size:14px;">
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
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      if (idx === task.correctIndex) {
        btn.classList.add('ok');
        bossHp = Math.max(0, bossHp - 25);
        bossStep++;
        setTimeout(renderBoss, 450);
      } else {
        btn.classList.add('bad');
        recordWrong(task);
        renderHUD();
        const fb = document.getElementById('bossFb');
        fb.className = 'fb show bad';
        fb.innerHTML = `<b class="accent-magenta">Босс контратаковал! −1 ❤️</b><br>${task.trap}`;
      }
    });
  });
}

// ===== ФЛЭШ-КАРТОЧКИ =====
function renderCardTabs() {
  const el = document.getElementById('cardSubjectTabs');
  el.innerHTML = subjects.map(s => `
    <button class="subj-tab ${s.id === cardSubjectId ? 'active' : ''}" data-csubj="${s.id}">${s.icon} ${s.name}</button>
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
  const card = pool[cardIndex % pool.length];
  const box = document.getElementById('flashcardContainer');
  box.innerHTML = `
    <div class="panel-title">
      <span>Флэш-карточка ${(cardIndex % pool.length) + 1} / ${pool.length}</span>
      <span class="accent-gold">Нажми, чтобы перевернуть</span>
    </div>
    <div class="flashcard" id="fcFlip">
      <div class="flashcard-side">${cardFlipped ? 'Ответ / Правило' : 'Вопрос / Термин'}</div>
      <div class="flashcard-body ${cardFlipped ? 'answer' : ''}">${cardFlipped ? card.back : card.front}</div>
    </div>
    <div class="task-actions">
      <button class="pill-cta indigo" id="fcPrev">← Назад</button>
      <button class="pill-cta gold" id="fcNext">Следующая →</button>
    </div>
  `;
  document.getElementById('fcFlip').addEventListener('click', () => { cardFlipped = !cardFlipped; renderFlashcard(); });
  document.getElementById('fcPrev').addEventListener('click', () => { cardIndex = (cardIndex - 1 + pool.length) % pool.length; cardFlipped = false; renderFlashcard(); });
  document.getElementById('fcNext').addEventListener('click', () => { cardIndex = (cardIndex + 1) % pool.length; cardFlipped = false; renderFlashcard(); });
}

// ===== СКИНЫ =====
function renderSkins() {
  const grid = document.getElementById('skinsGrid');
  const filtered = skins.filter(s => skinGenderFilter === 'ALL' || s.gender === skinGenderFilter || s.gender === 'U');
  grid.innerHTML = filtered.map(skin => {
    const owned = state.ownedSkins.includes(skin.id);
    const equipped = state.activeSkin === skin.id;
    const btnText = equipped ? 'Надето' : owned ? 'Надеть' : `Купить · ${skin.priceCoins} 🪙`;
    return `
      <div class="skin-card ${equipped ? 'equipped' : ''}">
        <div class="skin-preview" style="background: linear-gradient(135deg, ${skin.accent}, #1b1036)">
          <div class="skin-preview-inner">${skin.emoji}</div>
        </div>
        <div>
          <div class="skin-name">${skin.name}</div>
          <div class="skin-meta">${skin.vibe} · ${skin.rarity}</div>
        </div>
        <button class="pill-cta ${equipped ? 'gold' : 'indigo'}" data-skin-id="${skin.id}">${btnText}</button>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('[data-skin-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const skin = skins.find(s => s.id === btn.dataset.skinId);
      const res = buyOrEquipSkin(skin);
      if (res === 'no_coins') { btn.textContent = 'Мало монет'; setTimeout(renderSkins, 800); return; }
      renderHUD();
      renderSkins();
    });
  });
}

bootstrap();
