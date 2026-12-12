import { cleanBaseName, decryptAes128, isAllowedResource, parseMaster, parseMedia, ivBytes, looksLikeMp4, playlistFileName } from './hls-core.js';
import { getLanguage, initI18n, t } from './i18n.js';
import { bindPlaylistInput } from './playlist-input.js';

const ui = {
  form: document.querySelector('#downloadForm'),
  sourceUrl: document.querySelector('#sourceUrl'),
  filename: document.querySelector('#filename'),
  filePreview: document.querySelector('#filePreview'),
  panel: document.querySelector('#taskPanel'),
  quality: document.querySelector('#quality'),
  segments: document.querySelector('#segments'),
  encryption: document.querySelector('#encryption'),
  progressBar: document.querySelector('#progressBar'),
  progressText: document.querySelector('#progressText'),
  phase: document.querySelector('#phase'),
  log: document.querySelector('#log'),
  startButton: document.querySelector('#startButton'),
  startLabel: document.querySelector('#startLabel'),
  cancelButton: document.querySelector('#cancelButton')
};

const playlistInput = bindPlaylistInput(
  ui.sourceUrl, document.querySelector('#urlError'), document.querySelector('#clearUrl')
);
// Read older query-string links too. Keep the signed URL out of the address bar.
const params = new URLSearchParams(location.hash.slice(1) || location.search);
const initialUrl = params.get('url') || '';
ui.sourceUrl.value = initialUrl;
if (initialUrl) history.replaceState(null, '', location.pathname);

let abortController = null;
let task = {};

function renderTask() {
  ui.panel.dataset.status = task.status;
  ui.startLabel.textContent = t(task.status === 'complete' ? 'downloadAgain' : task.status === 'error' ? 'retryDownload' : 'startDownload');
  ui.quality.textContent = task.quality || t(task.playlistRead ? 'originalPlaylist' : 'pendingAnalysis');
  ui.encryption.textContent = t(task.encryption || 'pendingAnalysis');
  ui.segments.textContent = task.count == null ? '—' : t('segmentCount', { count: task.count });
  if (task.duration) ui.segments.textContent += ' · ' + t('durationSeconds', { count: task.duration });
  ui.phase.textContent = t(task.phase, task.values);
  if (task.status === 'idle') ui.log.textContent = t(ui.filename.textContent ? 'taskCreated' : 'waitingForLink');
}

function resetTask() {
  if (abortController) return;
  const url = ui.sourceUrl.value.trim();
  const name = url === initialUrl && params.get('name') ? cleanBaseName(params.get('name')) : '';
  ui.filename.textContent = name ? name + '.mp4' : playlistFileName(url);
  ui.filePreview.hidden = !ui.filename.textContent;
  task = { status: 'idle' };
  progress(0, 'waiting');
  renderTask();
}

await initI18n({ onChange: () => { playlistInput.translateError(); renderTask(); } });
ui.sourceUrl.addEventListener('input', resetTask);
resetTask();

function log(message, type = '') {
  const row = document.createElement('div');
  row.className = type;
  const time = document.createElement('time');
  time.textContent = new Date().toLocaleTimeString(getLanguage() === 'zh' ? 'zh-CN' : 'en-US', { hour12: false });
  row.append(time, message);
  ui.log.append(row);
  ui.log.scrollTop = ui.log.scrollHeight;
}

function progress(percent, phase, values) {
  const value = Math.max(0, Math.min(100, percent));
  ui.progressBar.style.width = `${value}%`;
  ui.progressText.textContent = `${Math.round(value)}%`;
  task.phase = phase;
  task.values = values;
  ui.phase.textContent = t(phase, values);
}

async function fetchWithRetry(url, options = {}, attempts = 3) {
  assertSecureResource(url);
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        credentials: 'include',
        cache: 'no-store',
        signal: abortController.signal,
        ...options
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
      return response;
    } catch (error) {
      lastError = error;
      if (error.name === 'AbortError' || attempt === attempts) throw error;
      log(t('retrying', { attempt, retries: attempts - 1, error: error.message }));
      await new Promise((resolve) => setTimeout(resolve, attempt * 500));
    }
  }
  throw lastError;
}

function assertSecureResource(url) {
  const parsed = new URL(url);
  if (!isAllowedResource(parsed)) {
    throw new Error(t('httpsOnly', { origin: parsed.origin }));
  }
}

async function fetchText(url) {
  return (await fetchWithRetry(url)).text();
}

async function fetchBytes(url, range) {
  const headers = range ? { Range: `bytes=${range.start}-${range.end}` } : {};
  return new Uint8Array(await (await fetchWithRetry(url, { headers })).arrayBuffer());
}

const keyCache = new Map();
async function decryptIfNeeded(bytes, keyInfo, sequence) {
  if (!keyInfo || keyInfo.method === 'NONE') return bytes;
  if (keyInfo.keyFormat !== 'identity') throw new Error(t('protectedKeyFormat', { format: keyInfo.keyFormat }));
  if (keyInfo.method !== 'AES-128') throw new Error(t('unsupportedEncryption', { method: keyInfo.method }));
  if (!keyInfo.uri) throw new Error(t('missingKeyUrl'));
  if (!keyCache.has(keyInfo.uri)) keyCache.set(keyInfo.uri, fetchBytes(keyInfo.uri));
  const rawKey = await keyCache.get(keyInfo.uri);
  return decryptAes128(bytes, rawKey, ivBytes(keyInfo.iv, sequence));
}

function transmuxSegments(segmentBytes) {
  const Transmuxer = globalThis.muxjs?.mp4?.Transmuxer || globalThis.muxjs?.Transmuxer;
  if (!Transmuxer) throw new Error(t('muxUnavailable'));
  const output = [];
  let wroteInit = false;
  const transmuxer = new Transmuxer({ keepOriginalTimestamps: true });
  transmuxer.on('data', (segment) => {
    if (!wroteInit && segment.initSegment?.byteLength) {
      output.push(segment.initSegment);
      wroteInit = true;
    }
    if (segment.data?.byteLength) output.push(segment.data);
  });
  transmuxer.on('error', (error) => { throw error; });
  for (const bytes of segmentBytes) {
    transmuxer.push(bytes);
    transmuxer.flush();
  }
  if (!output.length) throw new Error(t('noTracks'));
  return output;
}

function humanBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

async function selectMediaPlaylist(url) {
  let currentUrl = url;
  for (let depth = 0; depth < 5; depth += 1) {
    log(t('readingPlaylist', { name: new URL(currentUrl).pathname.split('/').pop() || currentUrl }));
    const text = await fetchText(currentUrl);
    if (!text.trimStart().startsWith('#EXTM3U')) throw new Error(t('invalidPlaylist'));
    const master = parseMaster(text, currentUrl);
    if (!master.variants.length) return { text, url: currentUrl };
    const variant = master.variants.sort((a, b) => b.bandwidth - a.bandwidth)[0];
    task.quality = variant.resolution || (variant.bandwidth ? `${Math.round(variant.bandwidth / 1000)} kbps` : t('auto'));
    renderTask();
    log(t('variantsFound', { count: master.variants.length, quality: variant.resolution || t('highestBitrate'), bitrate: variant.bandwidth ? ` · ${Math.round(variant.bandwidth / 1000)} kbps` : '' }));
    if (variant.audioGroup && master.audioGroups.get(variant.audioGroup)?.some((audio) => audio.uri)) {
      log(t('externalAudioWarning'));
    }
    currentUrl = variant.uri;
  }
  throw new Error(t('playlistTooDeep'));
}

async function downloadAll(media) {
  const encrypted = media.segments.some((segment) => segment.key && segment.key.method !== 'NONE');
  task.encryption = encrypted ? 'aesPending' : 'unencrypted';
  task.count = media.segments.length;
  task.duration = Math.round(media.segments.reduce((sum, segment) => sum + segment.duration, 0));
  renderTask();
  if (!media.segments.length) throw new Error(t('noSegments'));
  if (!media.ended) log(t('liveSnapshot'));

  let initBytes = null;
  if (media.map) {
    log(t('downloadingInit'));
    initBytes = await fetchBytes(media.map.uri, media.map.range);
    if (media.map.key && media.map.key.method !== 'NONE') {
      if (!media.map.key.iv) throw new Error(t('mapIvRequired'));
      initBytes = await decryptIfNeeded(initBytes, media.map.key, 0);
    }
  }

  const results = new Array(media.segments.length);
  let completed = 0;
  let totalBytes = initBytes?.byteLength || 0;
  const workers = Math.min(5, media.segments.length);
  let cursor = 0;
  async function worker() {
    while (cursor < media.segments.length) {
      const index = cursor++;
      const segment = media.segments[index];
      let bytes = await fetchBytes(segment.uri, segment.range);
      bytes = await decryptIfNeeded(bytes, segment.key, segment.sequence);
      results[index] = bytes;
      totalBytes += bytes.byteLength;
      completed += 1;
      progress(8 + (completed / media.segments.length) * 72, 'downloadingSegments', { done: completed, total: media.segments.length, size: humanBytes(totalBytes) });
    }
  }
  const downloads = Array.from({ length: workers }, worker);
  try {
    await Promise.all(downloads);
  } catch (error) {
    // Settle the previous workers before allowing a new URL or retry.
    abortController.abort();
    await Promise.allSettled(downloads);
    throw error;
  }
  if (encrypted) {
    task.encryption = 'aesDecrypted';
    renderTask();
    log(t('allDecrypted'), 'success');
  }
  return { initBytes, results, totalBytes };
}

async function saveMp4(parts, totalBytes, filename) {
  progress(94, 'generatingMp4', { size: humanBytes(totalBytes) });
  const blob = new Blob(parts, { type: 'video/mp4' });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  progress(100, 'handedToChrome');
  log(t('generatedFile', { name: filename, size: humanBytes(blob.size) }), 'success');
}

async function run(sourceUrl) {
  resetTask();
  const filename = ui.filename.textContent;
  task.status = 'running';
  abortController = new AbortController();
  ui.sourceUrl.disabled = true;
  ui.startButton.hidden = true;
  ui.cancelButton.hidden = false;
  ui.log.replaceChildren();
  progress(2, 'readingPlaylistPhase');
  renderTask();
  try {
    const selected = await selectMediaPlaylist(sourceUrl);
    task.playlistRead = true;
    const media = parseMedia(selected.text, selected.url);
    log(t('parsedSegments', { count: media.segments.length }));
    progress(8, 'startSegments');
    const { initBytes, results, totalBytes } = await downloadAll(media);

    abortController.signal.throwIfAborted();
    progress(84, 'merging');
    let outputParts;
    if (initBytes || looksLikeMp4(results[0])) {
      outputParts = initBytes ? [initBytes, ...results] : results;
      log(t('detectedFmp4'));
    } else {
      log(t('detectedTs'));
      outputParts = transmuxSegments(results);
    }
    await saveMp4(outputParts, totalBytes, filename);
    task.status = 'complete';
  } catch (error) {
    if (error.name === 'AbortError') {
      task.status = 'cancelled';
      progress(0, 'taskCancelled');
      log(t('userCancelled'));
    } else {
      task.status = 'error';
      progress(0, 'downloadFailed');
      log(error.message || String(error), 'error');
    }
  } finally {
    keyCache.clear();
    abortController = null;
    ui.sourceUrl.disabled = false;
    ui.startButton.hidden = false;
    ui.cancelButton.hidden = true;
    ui.cancelButton.disabled = false;
    renderTask();
  }
}

ui.form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (abortController) return;
  const url = playlistInput.read();
  if (url) run(url);
});

ui.cancelButton.addEventListener('click', () => {
  ui.cancelButton.disabled = true;
  abortController?.abort();
});
