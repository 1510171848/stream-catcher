import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import sharp from 'sharp';
import { cleanBaseName, decryptAes128, isAllowedResource, ivBytes, looksLikeMp4, parseMaster, parseMedia, playlistFileName, playlistUrlError } from '../hls-core.js';
import { messages as uiMessages } from '../i18n.js';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));
assert.equal(manifest.manifest_version, 3);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const lock = JSON.parse(readFileSync(new URL('package-lock.json', root), 'utf8'));
assert.equal(manifest.version, pkg.version);
assert.equal(manifest.version, lock.version);
assert.equal(manifest.version, lock.packages[''].version);
assert.equal(manifest.default_locale, 'en');
assert.ok(manifest.permissions.includes('webRequest'));
assert.ok(manifest.host_permissions.includes('<all_urls>'));
assert.ok(!manifest.permissions.includes('tabs'));
assert.ok(!manifest.permissions.includes('downloads'));
assert.equal(manifest.web_accessible_resources, undefined);

const requiredFiles = [
  manifest.background.service_worker,
  manifest.action.default_popup,
  'content.js',
  'downloader.html',
  'downloader.js',
  'help.html',
  'onboarding.html',
  'onboarding.js',
  'i18n.js',
  'static-page.js',
  'privacy.html',
  'hls-core.js',
  'playlist-input.js',
  'styles.css',
  'vendor/mux-mp4.js',
  'vendor/MUX-LICENSE.txt',
  '_locales/en/messages.json',
  '_locales/zh_CN/messages.json',
  ...Object.values(manifest.icons)
];
for (const file of requiredFiles) assert.ok(existsSync(new URL(file, root)), `Missing ${file}`);

for (const file of ['store-assets/screenshot-01-capture.png', 'store-assets/screenshot-02-download.png', 'store-assets/screenshot-03-consent.png']) {
  const metadata = await sharp(fileURLToPath(new URL(file, root))).metadata();
  assert.equal(metadata.width, 1280, `${file}: wrong width`);
  assert.equal(metadata.height, 800, `${file}: wrong height`);
  assert.equal(metadata.format, 'png', `${file}: must be PNG`);
  assert.equal(metadata.channels, 3, `${file}: must be 24-bit RGB`);
  assert.equal(metadata.hasAlpha, false, `${file}: alpha channel is not allowed`);
}

for (const file of ['background.js', 'content.js', 'popup.js', 'downloader.js', 'hls-core.js', 'playlist-input.js', 'onboarding.js', 'i18n.js', 'static-page.js', 'store-site/site-i18n.js']) {
  const result = spawnSync(process.execPath, ['--check', fileURLToPath(new URL(file, root))], { encoding: 'utf8' });
  assert.equal(result.status, 0, `${file}: ${result.stderr}`);
}

const muxContext = { window: {}, globalThis: null, self: null };
muxContext.globalThis = muxContext;
muxContext.self = muxContext;
vm.createContext(muxContext);
vm.runInContext(readFileSync(new URL('vendor/mux-mp4.js', root), 'utf8'), muxContext);
assert.equal(typeof (muxContext.muxjs?.mp4?.Transmuxer || muxContext.muxjs?.Transmuxer), 'function');

const backgroundSource = readFileSync(new URL('background.js', root), 'utf8');
const contentSource = readFileSync(new URL('content.js', root), 'utf8');
const downloaderSource = readFileSync(new URL('downloader.js', root), 'utf8');
const i18nSource = readFileSync(new URL('i18n.js', root), 'utf8');
const popupSource = readFileSync(new URL('popup.js', root), 'utf8');
const popupHtmlSource = readFileSync(new URL('popup.html', root), 'utf8');
const stylesSource = readFileSync(new URL('styles.css', root), 'utf8');
assert.match(backgroundSource, /captureEnabled:\s*false/);
assert.match(backgroundSource, /uiLanguage:\s*'auto'/);
assert.match(i18nSource, /chrome\.i18n\?\.getUILanguage/);
assert.match(i18nSource, /uiLanguageSource:\s*'manual'/);
assert.match(contentSource, /if \(settings\.captureEnabled\) start\(\)/);
assert.match(downloaderSource, /!isAllowedResource\(parsed\)/);
assert.equal(isAllowedResource(new URL('http://cdn.example/seg.ts')), false);
assert.equal(isAllowedResource(new URL('https://cdn.example/seg.ts')), true);
assert.equal(playlistUrlError(''), 'missingM3u8');
assert.equal(playlistUrlError('http://media.example/movie.m3u8'), 'securePlaylistOnly');
for (const url of ['invalid', 'https://', 'ftp://media.example/a', 'javascript:void(0)', 'data:text/html,test', 'https://bad host/test', 'https://user:pass@media.example/']) {
  assert.equal(playlistUrlError(url), 'invalidUrl', url);
}
for (const url of ['https://cdn.example/play?id=22&token=a+b%2Fc', 'http://localhost:3000/a.m3u8', 'http://[::1]:8000/playlist', 'http://127.0.0.1/stream.m3u8']) {
  assert.equal(playlistUrlError(url), '', url);
}
assert.equal(playlistFileName('https://cdn.example/a/%E6%B5%81%E5%85%89.M3U8?token=a%2Bb#fragment'), '流光.mp4');
assert.equal(playlistFileName('https://cdn.example/a/100%.m3u8'), '100%.mp4');
assert.equal(playlistFileName('https://cdn.example/'), 'stream.mp4');
assert.equal(playlistFileName('not a url'), '');
assert.doesNotMatch(downloaderSource, /chrome\.downloads/);
assert.match(popupSource, /linkTypeOrder/);
assert.match(popupSource, /chrome\.storage\.local\.set\(\{ linkTypeOrder:/);
assert.match(popupHtmlSource, /id="tabOrderButton"/);
assert.match(stylesSource, /\.popup-body\s*\{[^}]*overflow:\s*hidden/);
assert.match(stylesSource, /\.results\s*\{[^}]*min-height:\s*0;[^}]*overflow-y:\s*auto/);

const localizedSources = ['popup.html', 'popup.js', 'downloader.html', 'downloader.js', 'playlist-input.js', 'help.html', 'onboarding.html', 'onboarding.js', 'privacy.html']
  .map((file) => readFileSync(new URL(file, root), 'utf8'))
  .join('\n');
const translationKeys = new Set([
  ...localizedSources.matchAll(/data-i18n(?:-placeholder|-title)?="([^"]+)"/g),
  ...localizedSources.matchAll(/\bt\('([^']+)'/g)
].map((match) => match[1]));
for (const key of [...Object.keys(uiMessages.en), ...Object.keys(uiMessages.zh)]) translationKeys.add(key);
for (const key of translationKeys) {
  assert.ok(uiMessages.en[key], `Missing English translation: ${key}`);
  assert.ok(uiMessages.zh[key], `Missing Chinese translation: ${key}`);
}

for (const locale of ['en', 'zh_CN']) {
  const localeMessages = JSON.parse(readFileSync(new URL(`_locales/${locale}/messages.json`, root), 'utf8'));
  for (const key of ['extensionName', 'extensionShortName', 'extensionDescription', 'actionTitle']) {
    assert.ok(localeMessages[key]?.message, `Missing ${locale} manifest translation: ${key}`);
  }
}

const siteSource = readFileSync(new URL('store-site/site-i18n.js', root), 'utf8');
assert.match(siteSource, /navigator\.language/);
for (const file of ['store-site/index.html', 'store-site/privacy.html']) {
  const source = readFileSync(new URL(file, root), 'utf8');
  assert.match(source, /<html lang="en"/);
  for (const match of source.matchAll(/data-site-i18n="([^"]+)"/g)) {
    const occurrences = siteSource.match(new RegExp(`\\b${match[1]}\\s*:`, 'g'))?.length || 0;
    assert.ok(occurrences >= 2, `Missing bilingual site translation: ${match[1]}`);
  }
}

const masterText = `#EXTM3U
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="stereo",NAME="中文, 立体声",URI="audio/index.m3u8"
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=854x480,CODECS="avc1.4d401f,mp4a.40.2",AUDIO="stereo"
480/index.m3u8
#EXT-X-STREAM-INF:AVERAGE-BANDWIDTH=2200000,RESOLUTION=1920x1080
1080/index.m3u8`;
const master = parseMaster(masterText, 'https://media.example/path/master.m3u8?token=x');
assert.equal(master.variants.length, 2);
assert.equal(master.variants[1].uri, 'https://media.example/path/1080/index.m3u8');
assert.equal(master.variants[0].codecs, 'avc1.4d401f,mp4a.40.2');
assert.equal(master.audioGroups.get('stereo')[0].uri, 'https://media.example/path/audio/index.m3u8');

const mediaText = `#EXTM3U
#EXT-X-MEDIA-SEQUENCE:42
#EXT-X-KEY:METHOD=AES-128,URI="keys/key.bin",IV=0x0000000000000000000000000000002A
#EXTINF:6.0,first
#EXT-X-BYTERANGE:100@5
seg.ts
#EXTINF:4.0,second
#EXT-X-BYTERANGE:90
seg.ts
#EXT-X-ENDLIST`;
const media = parseMedia(mediaText, 'https://media.example/hls/index.m3u8');
assert.equal(media.segments.length, 2);
assert.equal(media.segments[0].sequence, 42);
assert.deepEqual(media.segments[0].range, { start: 5, end: 104, next: 105 });
assert.deepEqual(media.segments[1].range, { start: 105, end: 194, next: 195 });
assert.equal(media.segments[0].key.uri, 'https://media.example/hls/keys/key.bin');
assert.equal(media.ended, true);

assert.equal(ivBytes('', 42)[15], 42);
assert.equal(ivBytes('0x2a', 0)[15], 42);
const aesKey = Uint8Array.from({ length: 16 }, (_, index) => index);
const aesIv = ivBytes('', 42);
const clearText = new TextEncoder().encode('standard AES-128 HLS segment');
const importedKey = await crypto.subtle.importKey('raw', aesKey, { name: 'AES-CBC' }, false, ['encrypt']);
const cipherText = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv: aesIv }, importedKey, clearText));
const decryptedText = await decryptAes128(cipherText, aesKey, aesIv);
assert.equal(new TextDecoder().decode(decryptedText), 'standard AES-128 HLS segment');
assert.equal(looksLikeMp4(Uint8Array.from([0, 0, 0, 24, 102, 116, 121, 112])), true);
assert.equal(cleanBaseName('movie.m3u8?token=x'), 'movie');

console.log(`OK: ${requiredFiles.length} assets, syntax checks and HLS parser tests passed.`);
