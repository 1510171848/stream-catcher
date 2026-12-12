import { cleanBaseName, decryptAes128, parseMaster, parseMedia, ivBytes, looksLikeMp4 } from './hls-core.js';
import { getLanguage, initI18n, t } from './i18n.js';

const params = new URLSearchParams(location.search);
const sourceUrl = params.get('url') || '';
const suggestedName = params.get('name') || 'stream.m3u8';

const ui = {
  title: document.querySelector('#title'),
  sourceUrl: document.querySelector('#sourceUrl'),
  quality: document.querySelector('#quality'),
  segments: document.querySelector('#segments'),
  encryption: document.querySelector('#encryption'),
  progressBar: document.querySelector('#progressBar'),
  progressText: document.querySelector('#progressText'),
  phase: document.querySelector('#phase'),
  log: document.querySelector('#log'),
  startButton: document.querySelector('#startButton')
};

let running = false;
let abortController = null;

function applyIdleLanguage() {
  ui.title.textContent = cleanBaseName(suggestedName) || t('hlsVideo');
  ui.sourceUrl.textContent = sourceUrl || t('missingM3u8');
  if (running) return;
  ui.quality.textContent = t('pendingAnalysis');
  ui.encryption.textContent = t('pendingAnalysis');
  ui.phase.textContent = t('clickToAnalyze');
  ui.log.firstElementChild.textContent = t('taskCreated');
  ui.startButton.textContent = t('startDownload');
}

await initI18n({ onChange: applyIdleLanguage });
applyIdleLanguage();
if (!sourceUrl) ui.startButton.disabled = true;

function log(message, type = '') {
  const row = document.createElement('div');
  row.className = type;
  row.textContent = `[${new Date().toLocaleTimeString(getLanguage() === 'zh' ? 'zh-CN' : 'en-US', { hour12: false })}] ${message}`;
  ui.log.append(row);
  ui.log.scrollTop = ui.log.scrollHeight;
}

function progress(percent, phase) {
  const value = Math.max(0, Math.min(100, percent));
  ui.progressBar.style.width = `${value}%`;
  ui.progressText.textContent = `${Math.round(value)}%`;
  if (phase) ui.phase.textContent = phase;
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
  const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'data:' && !localHttp) {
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
    if (!master.variants.length) return { text, url: currentUrl, variant: null };
    const variant = master.variants.sort((a, b) => b.bandwidth - a.bandwidth)[0];
    ui.quality.textContent = variant.resolution || (variant.bandwidth ? `${Math.round(variant.bandwidth / 1000)} kbps` : t('auto'));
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
  ui.encryption.textContent = encrypted ? t('aesPending') : t('unencrypted');
  ui.segments.textContent = t('segmentCount', { count: media.segments.length });
  if (!media.segments.length) throw new Error(t('noSegments'));
  if (!media.ended) log(t('liveSnapshot'));

  const totalDuration = media.segments.reduce((sum, segment) => sum + segment.duration, 0);
  if (totalDuration) ui.segments.textContent += ` · ${t('durationSeconds', { count: Math.round(totalDuration) })}`;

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
      progress(8 + (completed / media.segments.length) * 72, t('downloadingSegments', { done: completed, total: media.segments.length, size: humanBytes(totalBytes) }));
    }
  }
  await Promise.all(Array.from({ length: workers }, worker));
  if (encrypted) {
    ui.encryption.textContent = t('aesDecrypted');
    log(t('allDecrypted'), 'success');
  }
  return { initBytes, results, totalBytes };
}

async function saveMp4(parts, totalBytes) {
  progress(94, t('generatingMp4', { size: humanBytes(totalBytes) }));
  const blob = new Blob(parts, { type: 'video/mp4' });
  const blobUrl = URL.createObjectURL(blob);
  const filename = `${cleanBaseName(suggestedName) || `hls-${Date.now()}`}.mp4`;
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  progress(100, t('handedToChrome'));
  log(t('generatedFile', { name: filename, size: humanBytes(blob.size) }), 'success');
}

async function run() {
  running = true;
  abortController = new AbortController();
  ui.startButton.textContent = t('cancelTask');
  ui.log.replaceChildren();
  progress(2, t('readingPlaylistPhase'));
  try {
    const selected = await selectMediaPlaylist(sourceUrl);
    if (!selected.variant) ui.quality.textContent = t('originalPlaylist');
    const media = parseMedia(selected.text, selected.url);
    log(t('parsedSegments', { count: media.segments.length }));
    progress(8, t('startSegments'));
    const { initBytes, results, totalBytes } = await downloadAll(media);

    progress(84, t('merging'));
    let outputParts;
    if (initBytes || looksLikeMp4(results[0])) {
      outputParts = initBytes ? [initBytes, ...results] : results;
      log(t('detectedFmp4'));
    } else {
      log(t('detectedTs'));
      outputParts = transmuxSegments(results);
    }
    await saveMp4(outputParts, totalBytes);
    ui.startButton.textContent = t('downloadAgain');
  } catch (error) {
    if (error.name === 'AbortError') {
      progress(0, t('taskCancelled'));
      log(t('userCancelled'));
    } else {
      progress(0, t('downloadFailed'));
      log(error.message || String(error), 'error');
      ui.startButton.textContent = t('retryDownload');
    }
  } finally {
    running = false;
    abortController = null;
    ui.startButton.disabled = false;
  }
}

ui.startButton.addEventListener('click', () => {
  if (running) {
    ui.startButton.disabled = true;
    abortController?.abort();
  } else {
    run();
  }
});
