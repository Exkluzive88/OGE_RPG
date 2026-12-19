const STORAGE_KEY = 'oge_strateg_full_v1';

export function detectPlatform() {
  if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) return 'telegram';
  if (window.location.search.includes('vk_user_id=')) return 'vk';
  return 'web';
}

export async function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function saveStorage(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch (e) { console.warn('Storage error:', e); }
}
