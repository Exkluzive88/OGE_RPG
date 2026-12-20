import { loadStorage, saveStorage } from './platform.js';

const DEFAULT_STATE = {
  userName: 'Ученик · 9 класс',
  xp: 250,
  coins: 120,
  streak: 1,
  streakFreeze: false,
  combo: 1,
  hearts: 5,
  isPro: false,
  solvedIds: [],
  completedLessons: [],
  mistakesQueue: [],
  bossesDefeated: 0,
  ownedSkins: ['starter'],
  activeSkin: 'starter'
};

export let state = { ...DEFAULT_STATE };

export async function initState() {
  const saved = await loadStorage();
  if (saved) state = { ...DEFAULT_STATE, ...saved };
  if (!Array.isArray(state.completedLessons)) state.completedLessons = [];
  return state;
}

export function persistState() { saveStorage(state); }

export function completeLesson(lessonId) {
  if (!state.completedLessons.includes(lessonId)) {
    state.completedLessons.push(lessonId);
    state.xp += 150;
    state.coins += 40;
    persistState();
    return true;
  }
  return false;
}

export function recordCorrect(task) {
  const bonus = Math.min(state.combo, 5);
  const gainedXp = Math.round((task.xp || 100) * (1 + (bonus - 1) * 0.2));
  const gainedCoins = state.isPro ? 30 : 15;
  state.xp += gainedXp;
  state.coins += gainedCoins;
  state.combo += 1;

  if (task.id && !task.id.startsWith('gen_') && !state.solvedIds.includes(task.id)) {
    state.solvedIds.push(task.id);
  }
  state.mistakesQueue = state.mistakesQueue.filter(id => id !== task.id);
  persistState();
  return { gainedXp, gainedCoins };
}

export function recordWrong(task) {
  if (!state.isPro) state.hearts = Math.max(0, state.hearts - 1);
  state.combo = 1;
  if (task.id && !task.id.startsWith('gen_') && !state.mistakesQueue.includes(task.id)) {
    state.mistakesQueue.push(task.id);
  }
  persistState();
}

export function buyStreakFreeze() {
  if (state.streakFreeze) return 'already';
  if (state.coins < 80) return 'no_coins';
  state.coins -= 80;
  state.streakFreeze = true;
  persistState();
  return 'ok';
}

export function buyOrEquipSkin(skin) {
  if (state.ownedSkins.includes(skin.id)) {
    state.activeSkin = skin.id;
    persistState();
    return 'equipped';
  }
  if (state.coins >= skin.priceCoins) {
    state.coins -= skin.priceCoins;
    state.ownedSkins.push(skin.id);
    state.activeSkin = skin.id;
    persistState();
    return 'bought';
  }
  return 'no_coins';
}
