const STORAGE_KEY = 'oge_2027_state_v2';

export function detectPlatform() {
  if (window.Telegram && window.Telegram.WebApp && (window.Telegram.WebApp.initData || (window.Telegram.WebApp.platform && window.Telegram.WebApp.platform !== 'unknown'))) return 'telegram';
  if (window.location.search.includes('vk_user_id=') || window.location.search.includes('vk_app_id=') || (window.vkBridge && window.vkBridge.isWebView && window.vkBridge.isWebView())) return 'vk';
  return 'web';
}

export async function initPlatform() {
  const plat = detectPlatform();
  let autoUser = null;

  if (plat === 'telegram' && window.Telegram && window.Telegram.WebApp) {
    document.body.classList.add('is-tg-miniapp');
    try {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor('#140D24');
      if (tg.setBackgroundColor) tg.setBackgroundColor('#140D24');
      const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
      if (u && u.first_name) {
        autoUser = { provider: 'tg', name: u.first_name + (u.last_name ? ' ' + u.last_name[0] + '.' : '') };
      }
    } catch (e) { console.warn('TG init:', e); }
  }

  if (plat === 'vk' && window.vkBridge) {
    document.body.classList.add('is-vk-miniapp');
    try {
      await window.vkBridge.send('VKWebAppInit');
      const info = await window.vkBridge.send('VKWebAppGetUserInfo').catch(() => null);
      if (info && info.first_name) {
        autoUser = { provider: 'vk', name: info.first_name + (info.last_name ? ' ' + info.last_name[0] + '.' : '') };
      }
    } catch (e) { console.warn('VK init:', e); }
  }

  return { platform: plat, autoUser };
}

export function openExternalUrl(url) {
  if (!url || !/^https?:\/\//i.test(url)) return;
  if (document.body.classList.contains('is-vk-miniapp') && window.vkBridge && typeof window.vkBridge.send === 'function') {
    window.vkBridge.send('VKWebAppOpenURL', { url }).catch(() => window.open(url, '_blank', 'noopener'));
    return;
  }
  const tg = window.Telegram && window.Telegram.WebApp;
  if (document.body.classList.contains('is-tg-miniapp') && tg) {
    if (/^https:\/\/t\.me\//i.test(url) && typeof tg.openTelegramLink === 'function') {
      tg.openTelegramLink(url);
      return;
    }
    if (typeof tg.openLink === 'function') {
      tg.openLink(url);
      return;
    }
  }
  const win = window.open(url, '_blank');
  if (win) { try { win.opener = null; } catch (e) {} return; }
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
}

export async function copyToClipboard(text) {
  const out = String(text || '');
  if (document.body.classList.contains('is-vk-miniapp') && window.vkBridge && typeof window.vkBridge.send === 'function') {
    try { await window.vkBridge.send('VKWebAppCopyText', { text: out }); return true; } catch {}
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(out); return true; } catch {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = out; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); document.body.removeChild(ta);
    return true;
  } catch { return false; }
}

export async function loadStorage() {
  const plat = detectPlatform();

  if (plat === 'telegram' && window.Telegram?.WebApp?.CloudStorage) {
    const cloudVal = await new Promise((resolve) => {
      try {
        window.Telegram.WebApp.CloudStorage.getItem(STORAGE_KEY, (err, val) => {
          if (!err && val) resolve(val);
          else resolve(null);
        });
      } catch { resolve(null); }
    });
    if (cloudVal) { try { return JSON.parse(cloudVal); } catch {} }
  }

  if (plat === 'vk' && window.vkBridge) {
    try {
      const res = await window.vkBridge.send('VKWebAppStorageGet', { keys: [STORAGE_KEY] });
      const item = res?.keys?.find(k => k.key === STORAGE_KEY);
      if (item && item.value) return JSON.parse(item.value);
    } catch (e) { console.warn('VK storage load:', e); }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('oge_strateg_full_v1');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function saveStorage(data) {
  const json = JSON.stringify(data);
  try { localStorage.setItem(STORAGE_KEY, json); } catch {}

  const plat = detectPlatform();
  if (plat === 'telegram' && window.Telegram?.WebApp?.CloudStorage) {
    try { if (json.length <= 4000) window.Telegram.WebApp.CloudStorage.setItem(STORAGE_KEY, json); } catch {}
  }
  if (plat === 'vk' && window.vkBridge) {
    try { if (json.length <= 4000) await window.vkBridge.send('VKWebAppStorageSet', { key: STORAGE_KEY, value: json }); } catch {}
  }
}
