export function cleanBaseName(name) {
  let value = String(name || '');
  try { value = decodeURIComponent(value); } catch { /* Keep literal percent signs. */ }
  return value
    .replace(/\.m3u8(?:\?.*)?$/i, '')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
    .replace(/[. ]+$/g, '')
    .slice(0, 120);
}

export function isAllowedResource(parsed) {
  return parsed.protocol === 'https:' || parsed.protocol === 'data:' ||
    (parsed.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname));
}

export function playlistUrlError(value) {
  if (!value) return 'missingM3u8';
  if (/^data:application\/(?:vnd\.apple\.mpegurl|x-mpegurl)[;,]/i.test(value)) return '';
  if (!/^https?:\/\/[^/?#]/i.test(value) || /[\s\\]/.test(value)) return 'invalidUrl';
  let parsed;
  try { parsed = new URL(value); } catch { return 'invalidUrl'; }
  if (parsed.username || parsed.password) return 'invalidUrl';
  // Signed playlist endpoints may omit the extension. Check #EXTM3U when fetching.
  return isAllowedResource(parsed) ? '' : 'securePlaylistOnly';
}

export function playlistFileName(url) {
  if (!url || playlistUrlError(url)) return '';
  const parsed = new URL(url);
  const leaf = parsed.protocol === 'data:' ? '' : parsed.pathname.split('/').pop();
  return (cleanBaseName(leaf) || 'stream') + '.mp4';
}

export function parseAttributes(line) {
  const result = {};
  const input = line.slice(line.indexOf(':') + 1);
  const regex = /([A-Z0-9-]+)=((?:"[^"]*")|[^,]*)/gi;
  let match;
  while ((match = regex.exec(input))) {
    const value = match[2];
    result[match[1].toUpperCase()] = value.startsWith('"') ? value.slice(1, -1) : value;
  }
  return result;
}

function resolveUri(uri, base) {
  return new URL(uri, base).href;
}

function nonCommentLines(text) {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export function parseMaster(text, baseUrl) {
  const lines = nonCommentLines(text);
  const variants = [];
  const audioGroups = new Map();
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].startsWith('#EXT-X-MEDIA:')) {
      const attrs = parseAttributes(lines[i]);
      if (attrs.TYPE === 'AUDIO' && attrs['GROUP-ID']) {
        if (!audioGroups.has(attrs['GROUP-ID'])) audioGroups.set(attrs['GROUP-ID'], []);
        audioGroups.get(attrs['GROUP-ID']).push({ ...attrs, uri: attrs.URI ? resolveUri(attrs.URI, baseUrl) : '' });
      }
    }
    if (!lines[i].startsWith('#EXT-X-STREAM-INF:')) continue;
    const attrs = parseAttributes(lines[i]);
    const uri = lines.slice(i + 1).find((line) => !line.startsWith('#'));
    if (!uri) continue;
    variants.push({
      uri: resolveUri(uri, baseUrl),
      bandwidth: Number(attrs['AVERAGE-BANDWIDTH'] || attrs.BANDWIDTH || 0),
      resolution: attrs.RESOLUTION || '',
      codecs: attrs.CODECS || '',
      audioGroup: attrs.AUDIO || ''
    });
  }
  return { variants, audioGroups };
}

function cloneKey(key, baseUrl) {
  if (!key) return null;
  const attrs = parseAttributes(key);
  return {
    method: (attrs.METHOD || '').toUpperCase(),
    uri: attrs.URI ? resolveUri(attrs.URI, baseUrl) : '',
    iv: attrs.IV || '',
    keyFormat: attrs.KEYFORMAT || 'identity'
  };
}

function parseByteRange(value, previousEnd = 0) {
  if (!value) return null;
  const [lengthText, offsetText] = value.split('@');
  const length = Number(lengthText);
  const start = offsetText === undefined ? previousEnd : Number(offsetText);
  if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(start) || start < 0) {
    throw new Error(`无效的 EXT-X-BYTERANGE：${value}`);
  }
  return { start, end: start + length - 1, next: start + length };
}

export function parseMedia(text, baseUrl) {
  const lines = nonCommentLines(text);
  const segments = [];
  let mediaSequence = 0;
  let key = null;
  let duration = 0;
  let title = '';
  let pendingRange = '';
  let rangeEnd = 0;
  let map = null;
  let ended = false;
  let discontinuity = false;

  for (const line of lines) {
    if (line.startsWith('#EXT-X-MEDIA-SEQUENCE:')) mediaSequence = Number(line.split(':')[1]) || 0;
    else if (line.startsWith('#EXT-X-KEY:')) key = cloneKey(line, baseUrl);
    else if (line.startsWith('#EXT-X-MAP:')) {
      const attrs = parseAttributes(line);
      if (!attrs.URI) throw new Error('EXT-X-MAP 缺少 URI');
      const range = parseByteRange(attrs.BYTERANGE);
      map = { uri: resolveUri(attrs.URI, baseUrl), range, key: key ? { ...key } : null };
    } else if (line.startsWith('#EXT-X-BYTERANGE:')) pendingRange = line.split(':').slice(1).join(':');
    else if (line.startsWith('#EXTINF:')) {
      const value = line.slice(8);
      const comma = value.indexOf(',');
      duration = Number(comma >= 0 ? value.slice(0, comma) : value) || 0;
      title = comma >= 0 ? value.slice(comma + 1) : '';
    } else if (line === '#EXT-X-DISCONTINUITY') discontinuity = true;
    else if (line === '#EXT-X-ENDLIST') ended = true;
    else if (!line.startsWith('#')) {
      const range = parseByteRange(pendingRange, rangeEnd);
      if (range) rangeEnd = range.next;
      else rangeEnd = 0;
      segments.push({
        uri: resolveUri(line, baseUrl),
        duration,
        title,
        sequence: mediaSequence + segments.length,
        key: key ? { ...key } : null,
        range,
        discontinuity
      });
      duration = 0;
      title = '';
      pendingRange = '';
      discontinuity = false;
    }
  }
  return { segments, map, ended };
}

export function ivBytes(value, sequence) {
  if (value) {
    const hex = value.replace(/^0x/i, '').padStart(32, '0');
    if (!/^[0-9a-f]{32}$/i.test(hex)) throw new Error(`无效的 AES IV：${value}`);
    return Uint8Array.from(hex.match(/../g), (pair) => parseInt(pair, 16));
  }
  const iv = new Uint8Array(16);
  let number = BigInt(sequence);
  for (let i = 15; i >= 0; i -= 1) {
    iv[i] = Number(number & 255n);
    number >>= 8n;
  }
  return iv;
}

export async function decryptAes128(bytes, rawKey, iv) {
  if (rawKey.byteLength !== 16) {
    throw new Error(`AES-128 密钥长度应为 16 字节，实际为 ${rawKey.byteLength}`);
  }
  const cryptoKey = await crypto.subtle.importKey('raw', rawKey, { name: 'AES-CBC' }, false, ['decrypt']);
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-CBC', iv }, cryptoKey, bytes);
  return new Uint8Array(decrypted);
}

export function looksLikeMp4(bytes) {
  if (bytes.length < 8) return false;
  const box = String.fromCharCode(...bytes.slice(4, 8));
  return ['ftyp', 'styp', 'moof', 'moov', 'sidx'].includes(box);
}
