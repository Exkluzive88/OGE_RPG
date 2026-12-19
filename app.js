import { state, initState, recordCorrect, recordWrong, buyOrEquipSkin, buyStreakFreeze, persistState } from './state.js';
import { getLevelInfo, calcSubjectStats, buildLeagueTop } from './rpg.js';
import { generateMathTask } from './math-generator.js';

// Дизайнерские векторные иконки (без системных эмодзи)
const ICONS = {
  math: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 20h16L4 4v16z"/><path d="M8 16h3v-3"/></svg>',
  russian: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  social: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3v18M3 7h18M5 7l-2 7h4l-2-7zM19 7l-2 7h4l-2-7z"/></svg>',
  info: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  hint: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
  boss: '<svg class="ico ico-xl" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 2L4 5v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V5l-8-3z"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 0 5 0"/></svg>',
  trophy: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="1.8"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>',
  skin: {
    starter: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
    cyber_m: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l9 4v6c0 5-3.8 9.7-9 11-5.2-1.3-9-6-9-11V6l9-4z"/><path d="M8 11h8"/></svg>',
    cyber_f: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    anime_m: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/></svg>',
    anime_f: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>',
    blog_m: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/></svg>',
    acad_f: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    toon_f: '<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6.5L4 20a1 1 0 0 0 .85 1.5h14.3A1 1 0 0 0 20 20l-6-10.5V3"/></svg>'
  }
};

let subjects = [];
let tasks = [];
let skins = [];
let flashcards = [];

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

async function bootstrap() {
  // Навигацию подключаем СРАЗУ, чтобы кнопки всегда работали
  bindNavigation();
  bindControls();

  await initState();

  try {
    const [subjRes, taskRes, skinRes, cardRes] = await Promise.all([
      fetch('./subjects.json'),
      fetch('./tasks.json'),
      fetch('./skins.json'),
      fetch('./flashcards.json')
    ]);

    if (!subjRes.ok || !taskRes.ok) throw new Error('JSON load failed');

    subjects = await subjRes.json();
    tasks = await taskRes.json();
    skins = await skinRes.json();
    flashcards = await cardRes.json();

    renderAll();
  } catch (err) {
    console.error('Ошибка загрузки данных:', err);
    document.getElementById('forecastRings').innerHTML =
      '<p class="muted-text">Не удалось загрузить базу JSON. Проверьте файлы subjects.json и tasks.json в корне репозитория.</p>';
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

  document.getElementById('btnBuyFreeze').addEventListener('click', () => {
    const res = buyStreakFreeze();
    const btn = document.getElementById('btnBuyFreeze');
    if (res === 'ok') { btn.textContent = 'Активно'; renderHUD(); }
    else if (res === 'already') { btn.textContent = 'Уже куплено'; }
    else { btn.textContent = 'Нужно 80 монет'; setTimeout(() => btn.textContent = 'Купить · 80', 1000); }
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
    const grade = mathSubj ? calcSubjectStats(mathSubj, tasks, state.solvedIds).grade : '4';
    const text = `Мам/пап, я готовлюсь к ОГЭ в тренажёре «ОГЭ Стратег». Уже набрал ${state.xp} XP, решил ${state.solvedIds.length} заданий (прогноз по математике: оценка «${grade}»). Открой мне полный PRO-доступ до экзамена за 299 ₽: ${window.location.href}`;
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
    document.getElementById('userAva').innerHTML = ICONS.skin[activeSkinObj.id] || ICONS.skin.starter;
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
    state.coins += 100;
    state.xp += 250;
    state.bossesDefeated++;
    persistState();
    renderHUD();
    box.innerHTML = `
      <div style="text-align:center; padding:20px 10px;">
        <div style="margin-bottom:12px;">${ICONS.trophy}</div>
        <h2 style="font-family:var(--font-head); margin-bottom:8px;">Босс повержен!</h2>
        <p class="muted-text" style="margin-bottom:18px;">Награда: +250 XP и +100 монет.</p>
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

function renderSkins() {
  const grid = document.getElementById('skinsGrid');
  const filtered = skins.filter(s => skinGenderFilter === 'ALL' || s.gender === skinGenderFilter || s.gender === 'U');
  grid.innerHTML = filtered.map(skin => {
    const owned = state.ownedSkins.includes(skin.id);
    const equipped = state.activeSkin === skin.id;
    const btnText = equipped ? 'Надето' : owned ? 'Надеть' : `Купить · ${skin.priceCoins}`;
    return `
      <div class="skin-card ${equipped ? 'equipped' : ''}">
        <div class="skin-preview" style="background: linear-gradient(135deg, ${skin.accent}, #1b1036); color:${skin.accent}">
          <div class="skin-preview-inner">${ICONS.skin[skin.id] || ICONS.skin.starter}</div>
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
