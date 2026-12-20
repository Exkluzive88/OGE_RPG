import { initPlatform, loadStorage, saveStorage } from './platform.js';

const DEFAULT_STATE = {
  userName: 'Ученик · 9 класс',
  deviceId: null,
  orderCode: null,
  authProvider: null, // 'vk' | 'yandex' | 'tg' | 'email' | null
  xp: 0,
  coins: 20, // Стартовый баланс снижен, чтобы монеты имели ценность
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
  const { autoUser } = await initPlatform();
  const saved = await loadStorage();
  if (saved) state = { ...DEFAULT_STATE, ...saved };
  if (!Array.isArray(state.completedLessons)) state.completedLessons = [];
  if (!Array.isArray(state.solvedIds)) state.solvedIds = [];
  if (!state.deviceId) { state.deviceId = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9); saveStorage(state); }
  if (autoUser && !state.authProvider) {
    state.authProvider = autoUser.provider;
    state.userName = autoUser.name;
    saveStorage(state);
  }
  return state;
}

export function persistState() { saveStorage(state); }

export function setAuthProfile(provider, displayName) {
  state.authProvider = provider;
  if (displayName && displayName.trim()) {
    state.userName = displayName.trim();
  }
  persistState();
}

export function logoutProfile() {
  state.authProvider = null;
  state.userName = 'Ученик · 9 класс';
  persistState();
}

export function addCoins(amount) {
  state.coins += amount;
  persistState();
}

export function completeLesson(lessonId) {
  if (!state.completedLessons.includes(lessonId)) {
    state.completedLessons.push(lessonId);
    state.xp += 120;
    state.coins += state.isPro ? 15 : 10; // Сбалансированная награда за урок
    persistState();
    return true;
  }
  return false;
}

export function recordCorrect(task) {
  const bonus = Math.min(state.combo, 5);
  const gainedXp = Math.round((task.xp || 100) * (1 + (bonus - 1) * 0.15));
  const alreadySolved = task.id && !task.id.startsWith('gen_') && state.solvedIds.includes(task.id);

  // Сбалансированная выдача монет: за новое задание 3 (PRO: 5), за повтор/генератор 1
  const gainedCoins = alreadySolved ? 1 : (state.isPro ? 5 : 3);

  state.xp += gainedXp;
  state.coins += gainedCoins;
  state.combo += 1;

  if (task.id && !task.id.startsWith('gen_') && !alreadySolved) {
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
