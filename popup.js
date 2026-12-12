import { initI18n, t } from './i18n.js';
import { bindPlaylistInput } from './playlist-input.js';

const LINK_KINDS = ['m3u8', 'magnet'];
const DEFAULT_LINK_TYPE_ORDER = [...LINK_KINDS];
const state = {
  tabId: null,
  pageHost: '',
  items: [],
  kind: DEFAULT_LINK_TYPE_ORDER[0],
  linkTypeOrder: [...DEFAULT_LINK_TYPE_ORDER],
  query: '',
  captureEnabled: false,
  consentVersion: 0
};
const extensionApi = globalThis.chrome?.runtime?.onMessage && globalThis.chrome?.tabs && globalThis.chrome?.storage ? chrome : null;

const els = {
  results: document.querySelector('#results'),
  template: document.querySelector('#itemTemplate'),
  tabList: document.querySelector('#tabList'),
  tabOrderButton: document.querySelector('#tabOrderButton'),
  pageHost: document.querySelector('#pageHost'),
  totalCount: document.querySelector('#totalCount'),
  m3u8Count: document.querySelector('#m3u8Count'),
  magnetCount: document.querySelector('#magnetCount'),
  searchInput: document.querySelector('#searchInput'),
  manualForm: document.querySelector('#manualForm'),
  listHead: document.querySelector('#listHead'),
  clearButton: document.querySelector('#clearButton'),
  captureStatus: document.querySelector('#captureStatus'),
  captureStatusText: document.querySelector('#captureStatusText'),
  captureToggle: document.querySelector('#captureToggle'),
  clearOnNavigation: document.querySelector('#clearOnNavigation'),
  clearAllButton: document.querySelector('#clearAllButton'),
  helpButton: document.querySelector('#helpButton')
};

const playlistInput = bindPlaylistInput(
  document.querySelector('#sourceUrl'), document.querySelector('#urlError'), document.querySelector('#clearUrl')
);

function openDownloader(url) {
  const path = 'downloader.html#' + new URLSearchParams({ url });
  if (extensionApi) return chrome.tabs.create({ url: chrome.runtime.getURL(path) });
  window.open(new URL(path, location.href), '_blank', 'noopener');
}

els.manualForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const url = playlistInput.read();
  if (url) openDownloader(url);
});

function normalizeLinkTypeOrder(value) {
  const requested = Array.isArray(value) ? value : [];
  const uniqueKinds = requested.filter((kind, index) => LINK_KINDS.includes(kind) && requested.indexOf(kind) === index);
  return [...uniqueKinds, ...LINK_KINDS.filter((kind) => !uniqueKinds.includes(kind))];
}

function applyLinkTypeOrder(value, activateFirst = false) {
  state.linkTypeOrder = normalizeLinkTypeOrder(value);
  for (const kind of state.linkTypeOrder) {
    const tab = els.tabList.querySelector(`[data-kind="${kind}"]`);
    if (tab) els.tabList.append(tab);
  }
  if (activateFirst) state.kind = state.linkTypeOrder[0];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[char]);
}

function hostOf(url) {
  try { return new URL(url).hostname; } catch { return ''; }
}

function relativeTime(timestamp) {
  const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 10) return t('justNow');
  if (seconds < 60) return t('secondsAgo', { count: seconds });
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? t('minutesAgo', { count: minutes }) : t('hoursAgo', { count: Math.floor(minutes / 60) });
}

async function copyText(text, button) {
  await navigator.clipboard.writeText(text);
  const old = button.textContent;
  button.textContent = t('copied');
  button.classList.add('success');
  setTimeout(() => { button.textContent = old; button.classList.remove('success'); }, 1200);
}

function actionButton(label, className, handler, title = '') {
  const button = document.createElement('button');
  button.className = `action-button ${className}`;
  button.textContent = label;
  button.title = title;
  button.addEventListener('click', handler);
  return button;
}

function render() {
  els.pageHost.textContent = state.pageHost || t('currentTab');
  els.manualForm.hidden = state.kind !== 'm3u8';
  els.listHead.hidden = !state.captureEnabled;
  document.querySelectorAll('.tab').forEach((tab) => {
    const active = tab.dataset.kind === state.kind;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  const query = state.query.toLowerCase();
  const m3u8Count = state.items.filter((item) => item.kind === 'm3u8').length;
  const magnetCount = state.items.filter((item) => item.kind === 'magnet').length;
  els.totalCount.textContent = state.captureEnabled ? t('totalCaptured', { count: state.items.length }) : '';
  els.m3u8Count.textContent = m3u8Count;
  els.magnetCount.textContent = magnetCount;
  els.captureStatus.classList.toggle('disabled', !state.captureEnabled);
  els.captureStatusText.textContent = state.captureEnabled ? t('captureActive') : t('capturePaused');
  els.captureToggle.textContent = state.captureEnabled ? t('pause') : t('enable');

  const filtered = state.items.filter((item) => {
    if (item.kind !== state.kind) return false;
    if (!query) return true;
    return `${item.name} ${item.url} ${hostOf(item.url)}`.toLowerCase().includes(query);
  });

  els.results.replaceChildren();
  if (!state.captureEnabled) {
    const detail = state.kind === 'm3u8' ? 'manualWhilePaused' : 'captureDisabledDetail';
    els.results.innerHTML = `<div class="empty-state disabled-state"><div class="empty-orbit"><i></i></div><h2>${escapeHtml(t('captureDisabledTitle'))}</h2><p>${escapeHtml(t(detail))}</p></div>`;
    return;
  }
  if (!filtered.length) {
    const title = state.query ? t('noMatches') : (state.kind === 'm3u8' ? t('noM3u8') : t('noMagnet'));
    const detail = state.query
      ? t('tryAnotherSearch')
      : (state.kind === 'm3u8' ? t('playVideoHint') : t('magnetHint'));
    els.results.innerHTML = `<div class="empty-state"><div class="empty-orbit"><i></i></div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(detail)}</p></div>`;
    return;
  }

  for (const item of filtered) {
    const node = els.template.content.firstElementChild.cloneNode(true);
    node.dataset.kind = item.kind;
    node.querySelector('.type-icon').innerHTML = item.kind === 'm3u8'
      ? '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 7a4 4 0 0 0 0 8h3m5-8a4 4 0 0 1 0 8h-3m-4-3h6"/></svg>';
    node.querySelector('.result-name').textContent = item.name;
    node.querySelector('.source-badge').textContent = item.source === 'network' || item.source === 'response' ? t('network') : t('page');
    node.querySelector('.result-url').textContent = item.url;
    node.querySelector('.result-url').title = item.url;
    node.querySelector('.result-meta').textContent = `${hostOf(item.url) || t('localData')} · ${relativeTime(item.discoveredAt)}${item.hits > 1 ? ` · ${t('hits', { count: item.hits })}` : ''}`;

    const actions = node.querySelector('.result-actions');
    actions.append(actionButton(t('copy'), 'secondary', (event) => copyText(item.url, event.currentTarget)));
    if (item.kind === 'm3u8') {
      actions.append(actionButton(t('downloadMp4'), 'primary', () => openDownloader(item.url)));
    } else {
      actions.append(actionButton(t('openDownload'), 'primary', () => extensionApi && chrome.tabs.create({ url: item.url }), t('openMagnetTitle')));
    }
    els.results.append(node);
  }
}

async function refresh() {
  if (state.tabId === null) return;
  const response = await chrome.runtime.sendMessage({ type: 'GET_CAPTURES', tabId: state.tabId });
  state.items = response?.items || [];
  render();
}

await initI18n({ onChange: () => { playlistInput.translateError(); render(); } });

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    state.kind = tab.dataset.kind;
    render();
  });
});

els.tabOrderButton.addEventListener('click', async () => {
  applyLinkTypeOrder([...state.linkTypeOrder].reverse());
  if (extensionApi) await chrome.storage.local.set({ linkTypeOrder: state.linkTypeOrder });
});

els.searchInput.addEventListener('input', () => { state.query = els.searchInput.value.trim(); render(); });
els.clearButton.addEventListener('click', async () => {
  if (extensionApi) {
    await chrome.runtime.sendMessage({ type: 'CLEAR_CAPTURES', tabId: state.tabId });
    await refresh();
  } else {
    state.items = [];
    render();
  }
});
els.captureToggle.addEventListener('click', async () => {
  if (!extensionApi) {
    state.captureEnabled = !state.captureEnabled;
    render();
    return;
  }
  if (!state.captureEnabled && state.consentVersion < 1) {
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
    return;
  }
  const response = await chrome.runtime.sendMessage({ type: 'SET_CAPTURE_STATUS', enabled: !state.captureEnabled });
  state.captureEnabled = response?.enabled === true;
  render();
});
els.clearAllButton.addEventListener('click', async () => {
  if (!extensionApi) {
    state.items = [];
  } else {
    await chrome.runtime.sendMessage({ type: 'CLEAR_ALL_CAPTURES' });
    state.items = [];
  }
  render();
});
els.clearOnNavigation.addEventListener('change', () => extensionApi && chrome.storage.local.set({ clearOnNavigation: els.clearOnNavigation.checked }));
els.helpButton.addEventListener('click', () => {
  const target = extensionApi ? chrome.runtime.getURL('help.html') : new URL('help.html', location.href).href;
  extensionApi ? chrome.tabs.create({ url: target }) : window.open(target, '_blank');
});

extensionApi?.runtime.onMessage.addListener((message) => {
  if (message.type === 'CAPTURES_UPDATED' && message.tabId === state.tabId) refresh();
  if (message.type === 'CAPTURES_UPDATED' && message.tabId === -1) refresh();
  if (message.type === 'CAPTURE_STATUS_UPDATED') {
    state.captureEnabled = message.enabled === true;
    render();
  }
});

(async () => {
  if (!extensionApi) {
    applyLinkTypeOrder(DEFAULT_LINK_TYPE_ORDER, true);
    state.pageHost = 'media.example';
    els.clearOnNavigation.checked = true;
    state.captureEnabled = true;
    state.consentVersion = 1;
    state.items = [
      { id: 'preview-1', kind: 'm3u8', name: 'master.m3u8', url: 'https://media.example/video/master.m3u8?token=preview', source: 'network', discoveredAt: Date.now() - 8000, hits: 3 },
      { id: 'preview-2', kind: 'm3u8', name: 'index_1080p.m3u8', url: 'https://cdn.example/hls/1080/index.m3u8', source: 'response', discoveredAt: Date.now() - 22000, hits: 1 },
      { id: 'preview-3', kind: 'magnet', name: 'Example download', url: 'magnet:?xt=urn:btih:0123456789ABCDEF&dn=Example+download', source: 'dom', discoveredAt: Date.now() - 45000, hits: 1 }
    ];
    render();
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  state.tabId = tab?.id ?? null;
  state.pageHost = tab?.url?.startsWith('chrome-extension:') ? '' : hostOf(tab?.url);
  const settings = await chrome.storage.local.get({
    clearOnNavigation: true,
    captureEnabled: false,
    consentVersion: 0,
    linkTypeOrder: DEFAULT_LINK_TYPE_ORDER
  });
  applyLinkTypeOrder(settings.linkTypeOrder, true);
  els.clearOnNavigation.checked = settings.clearOnNavigation;
  state.captureEnabled = settings.captureEnabled === true;
  state.consentVersion = settings.consentVersion || 0;
  await refresh();
})();
