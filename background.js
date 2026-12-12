const SESSION_KEY = 'capturesByTab';
const MAX_ITEMS_PER_TAB = 300;
const HLS_CONTENT_TYPES = [
  'application/vnd.apple.mpegurl',
  'application/x-mpegurl',
  'audio/mpegurl',
  'audio/x-mpegurl'
];

let cachePromise = null;
let captureEnabled = false;

chrome.storage.local.get({ captureEnabled: false })
  .then((settings) => { captureEnabled = settings.captureEnabled === true; });

function loadCache() {
  if (!cachePromise) {
    cachePromise = chrome.storage.session.get(SESSION_KEY)
      .then((result) => result[SESSION_KEY] || {})
      .catch(() => ({}));
  }
  return cachePromise;
}

async function persist(cache) {
  await chrome.storage.session.set({ [SESSION_KEY]: cache });
}

function isM3u8Url(url = '') {
  return /(?:\.m3u8)(?:$|[?#])/i.test(url) || /^data:application\/(?:vnd\.apple\.mpegurl|x-mpegurl)/i.test(url);
}

function isMagnetUrl(url = '') {
  return /^magnet:\?/i.test(url);
}

function stableId(kind, value) {
  let hash = 2166136261;
  const input = `${kind}:${value}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${kind}-${(hash >>> 0).toString(16)}`;
}

function displayName(url, kind) {
  if (kind === 'magnet') {
    try {
      const name = new URL(url).searchParams.get('dn');
      if (name) return decodeURIComponent(name.replace(/\+/g, ' '));
    } catch {}
    const hash = url.match(/xt=urn:btih:([^&]+)/i)?.[1];
    return hash ? `磁力任务 ${hash.slice(0, 10)}…` : '磁力链接';
  }
  try {
    const parsed = new URL(url);
    const leaf = parsed.pathname.split('/').filter(Boolean).pop();
    return leaf ? decodeURIComponent(leaf) : parsed.hostname;
  } catch {
    return 'HLS 播放列表';
  }
}

async function addCapture({ tabId, url, kind, source = 'page', pageUrl = '', contentType = '' }) {
  if (!captureEnabled) return false;
  if (!Number.isInteger(tabId) || tabId < 0 || !url) return false;
  if (!kind) kind = isMagnetUrl(url) ? 'magnet' : (isM3u8Url(url) ? 'm3u8' : '');
  if (!kind) return false;

  const cache = await loadCache();
  const tabItems = cache[tabId] || [];
  const id = stableId(kind, url);
  const existing = tabItems.find((item) => item.id === id);
  if (existing) {
    existing.lastSeenAt = Date.now();
    existing.hits = (existing.hits || 1) + 1;
    existing.contentType ||= contentType;
  } else {
    tabItems.unshift({
      id,
      kind,
      url,
      name: displayName(url, kind),
      source,
      pageUrl,
      contentType,
      discoveredAt: Date.now(),
      lastSeenAt: Date.now(),
      hits: 1
    });
  }
  cache[tabId] = tabItems.slice(0, MAX_ITEMS_PER_TAB);
  await persist(cache);
  await updateBadge(tabId, cache[tabId]);
  chrome.runtime.sendMessage({ type: 'CAPTURES_UPDATED', tabId }).catch(() => {});
  return true;
}

async function updateBadge(tabId, items) {
  const count = items?.length || 0;
  await chrome.action.setBadgeText({ tabId, text: count ? String(Math.min(count, 999)) : '' }).catch(() => {});
  await chrome.action.setBadgeBackgroundColor({ tabId, color: '#7259ff' }).catch(() => {});
}

chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    if (captureEnabled && details.tabId >= 0 && isM3u8Url(details.url)) {
      addCapture({
        tabId: details.tabId,
        url: details.url,
        kind: 'm3u8',
        source: details.type === 'xmlhttprequest' ? 'network' : details.type
      });
    }
  },
  { urls: ['<all_urls>'] }
);

chrome.webRequest.onHeadersReceived.addListener(
  (details) => {
    if (!captureEnabled || details.tabId < 0) return;
    const contentType = details.responseHeaders
      ?.find((header) => header.name.toLowerCase() === 'content-type')?.value
      ?.split(';')[0].trim().toLowerCase();
    if (contentType && HLS_CONTENT_TYPES.includes(contentType)) {
      addCapture({ tabId: details.tabId, url: details.url, kind: 'm3u8', source: 'response', contentType });
    }
  },
  { urls: ['<all_urls>'] },
  ['responseHeaders']
);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    if (message.type === 'RESOURCE_BATCH') {
      if (!captureEnabled) return { ok: true, ignored: true };
      const tabId = sender.tab?.id;
      for (const item of message.items || []) {
        await addCapture({ ...item, tabId, pageUrl: sender.tab?.url || '' });
      }
      return { ok: true };
    }

    if (message.type === 'GET_CAPTURES') {
      const cache = await loadCache();
      return { items: cache[message.tabId] || [] };
    }

    if (message.type === 'GET_CAPTURE_STATUS') {
      return { enabled: captureEnabled };
    }

    if (message.type === 'SET_CAPTURE_STATUS') {
      captureEnabled = message.enabled === true;
      await chrome.storage.local.set({ captureEnabled });
      if (!captureEnabled) {
        const tabs = await chrome.tabs.query({});
        await Promise.all(
          tabs
            .map((tab) => tab.id)
            .filter(Number.isInteger)
            .map((tabId) => updateBadge(tabId, []))
        );
      }
      chrome.runtime.sendMessage({ type: 'CAPTURE_STATUS_UPDATED', enabled: captureEnabled }).catch(() => {});
      return { ok: true, enabled: captureEnabled };
    }

    if (message.type === 'CLEAR_ALL_CAPTURES') {
      const cache = await loadCache();
      for (const tabId of Object.keys(cache)) await updateBadge(Number(tabId), []);
      cachePromise = Promise.resolve({});
      await chrome.storage.session.set({ [SESSION_KEY]: {} });
      chrome.runtime.sendMessage({ type: 'CAPTURES_UPDATED', tabId: -1 }).catch(() => {});
      return { ok: true };
    }

    if (message.type === 'CLEAR_CAPTURES') {
      const cache = await loadCache();
      cache[message.tabId] = [];
      await persist(cache);
      await updateBadge(message.tabId, []);
      chrome.runtime.sendMessage({ type: 'CAPTURES_UPDATED', tabId: message.tabId }).catch(() => {});
      return { ok: true };
    }

    if (message.type === 'REMOVE_CAPTURE') {
      const cache = await loadCache();
      cache[message.tabId] = (cache[message.tabId] || []).filter((item) => item.id !== message.id);
      await persist(cache);
      await updateBadge(message.tabId, cache[message.tabId]);
      return { ok: true };
    }

    return { ok: false };
  })().then(sendResponse).catch((error) => sendResponse({ ok: false, error: error.message }));
  return true;
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (changeInfo.status !== 'loading' || !changeInfo.url) return;
  const { clearOnNavigation = true } = await chrome.storage.local.get({ clearOnNavigation: true });
  if (!clearOnNavigation) return;
  const cache = await loadCache();
  cache[tabId] = [];
  await persist(cache);
  await updateBadge(tabId, []);
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const cache = await loadCache();
  delete cache[tabId];
  await persist(cache);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.captureEnabled) {
    captureEnabled = changes.captureEnabled.newValue === true;
  }
});

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason !== 'install') return;
  await chrome.storage.local.set({
    captureEnabled: false,
    consentVersion: 0,
    uiLanguage: 'auto',
    uiLanguageSource: 'auto',
    clearOnNavigation: true,
    preferredQuality: 'highest'
  });
  await chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
});
