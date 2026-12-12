export const messages = {
  en: {
    totalCaptured: '{count} total',
    capturedLinks: 'Captured links',
    playlistUrl: 'M3U8 URL',
    pastePlaylist: 'Paste an HTTPS M3U8 URL',
    clearUrl: 'Clear URL',
    createTask: 'New task',
    manualWhilePaused: 'Paste a link above to download without enabling capture, or select Enable to find links on this page.',
    invalidUrl: 'Enter a complete URL, such as https://example.com/video.m3u8',
    securePlaylistOnly: 'Remote playlists require HTTPS. HTTP is only allowed on localhost.',
    convertTitle: 'M3U8 to MP4',
    downloadIntro: 'Merge HLS segments locally, with support for standard AES-128.',
    saveAs: 'Save as',
    progressTitle: 'Download progress',
    logTitle: 'Task log',
    waiting: 'Waiting to start',
    waitingForLink: 'Paste a playlist URL above to start a download.',
    helpManual: 'Already have a link? Paste its HTTPS URL in the M3U8 tab and select “New task”. Review or edit the link, then select “Start download”. Auto capture can stay off.',
    helpCapture: 'To use an automatically captured link, follow these steps.',
    brand: 'Stream Catcher',
    languageSwitch: '中文',
    popupTitle: 'Stream Catcher',
    clearCurrent: 'Clear captures for this page',
    captureActive: 'Auto capture is on',
    capturePaused: 'Auto capture is off',
    pause: 'Pause',
    enable: 'Enable',
    searchPlaceholder: 'Filter by name or URL',
    linkTypes: 'Link types',
    reorderLinkTypes: 'Switch M3U8 and magnet link order',
    magnetLinks: 'Magnet links',
    clearOnNavigation: 'Clear when navigating',
    clearAll: 'Clear all',
    help: 'Help',
    captureDisabledTitle: 'Auto capture is paused',
    captureDisabledDetail: 'Select “Enable” above and review the data notice before page resources are read.',
    noMatches: 'No matching results',
    noM3u8: 'No M3U8 captured yet',
    noMagnet: 'No magnet links found yet',
    tryAnotherSearch: 'Try a different search term.',
    playVideoHint: 'Play a video on the page and its playlist will appear here.',
    magnetHint: 'Magnet links found on the page will be collected here.',
    justNow: 'just now',
    secondsAgo: '{count}s ago',
    minutesAgo: '{count}m ago',
    hoursAgo: '{count}h ago',
    copied: 'Copied',
    network: 'Network',
    page: 'Page',
    localData: 'local data',
    hits: '{count} hits',
    copy: 'Copy',
    downloadMp4: 'Download MP4',
    openDownload: 'Open download',
    openMagnetTitle: 'Open with your system magnet client',
    currentTab: 'Current tab',

    downloaderDocumentTitle: 'M3U8 Download · Stream Catcher',
    quality: 'Quality',
    segments: 'Segments',
    encryption: 'Encryption',
    pendingAnalysis: 'Pending',
    taskCreated: 'Ready. The source will be contacted when you start the download.',
    startDownload: 'Start download',
    downloadNotice: 'Keep this tab open during the download. DRM-protected streams are not supported.',
    missingM3u8: 'Paste an M3U8 URL to continue.',
    retrying: 'Request failed; retrying ({attempt}/{retries}): {error}',
    httpsOnly: 'To protect access tokens in URLs, the store version only downloads HTTPS resources: {origin}',
    protectedKeyFormat: 'Protected KEYFORMAT detected ({format}); download is unavailable',
    unsupportedEncryption: 'Unsupported encryption method: {method} (only standard AES-128 is supported)',
    missingKeyUrl: 'The AES-128 key URL is missing',
    muxUnavailable: 'The MP4 transmuxing component failed to load',
    noTracks: 'No compatible audio or video tracks were found in the media segments',
    readingPlaylist: 'Reading playlist: {name}',
    invalidPlaylist: 'The response is not a valid M3U8 playlist',
    auto: 'Auto',
    highestBitrate: 'highest bitrate',
    variantsFound: 'Found {count} variants; selected {quality}{bitrate}',
    externalAudioWarning: 'This variant references a separate audio track. The current version processes tracks inside the variant playlist, so external audio may be missing.',
    playlistTooDeep: 'The playlist nesting is too deep',
    aesPending: 'AES-128 / checking',
    unencrypted: 'Unencrypted',
    segmentCount: '{count}',
    noSegments: 'The playlist contains no downloadable media segments',
    liveSnapshot: 'This is a live or unfinished playlist. The current snapshot will be downloaded.',
    durationSeconds: '{count}s',
    downloadingInit: 'Downloading the fMP4 initialization segment',
    mapIvRequired: 'An encrypted EXT-X-MAP requires an explicit IV',
    downloadingSegments: 'Downloading segment {done}/{total} · {size}',
    aesDecrypted: 'AES-128 · decrypted',
    allDecrypted: 'All AES-128 segments were decrypted successfully',
    generatingMp4: 'Generating MP4 · {size}',
    handedToChrome: 'Sent to Chrome for saving',
    generatedFile: 'Generated {name} ({size})',
    cancelTask: 'Cancel task',
    readingPlaylistPhase: 'Reading playlist',
    originalPlaylist: 'Original playlist',
    parsedSegments: 'Parsed {count} media segments',
    startSegments: 'Starting media download',
    merging: 'Merging and transmuxing',
    detectedFmp4: 'Detected fragmented MP4; merging in sequence',
    detectedTs: 'Detected MPEG-TS/AAC; transmuxing to MP4',
    downloadAgain: 'Download again',
    taskCancelled: 'Task cancelled',
    userCancelled: 'The download task was cancelled',
    downloadFailed: 'Download failed',
    retryDownload: 'Retry download',

    helpDocumentTitle: 'Help · Stream Catcher',
    helpBrand: 'Stream Catcher · Help',
    helpEnableTitle: 'Enable before capturing',
    helpEnableBody: 'The extension does not read page resources by default. Review the data notice and explicitly enable capture after installation. You can pause or resume it from the popup at any time. While paused, the extension does not scan pages or record network resources.',
    helpM3u8Title: 'Download M3U8 as MP4',
    helpM3u8Step1: 'Open a page containing video and start playback so the page requests its playlist.',
    helpM3u8Step2: 'Open the extension and select the target link under M3U8.',
    helpM3u8Step3: 'Select “Download MP4,” start the task in the new tab, and keep it open.',
    helpM3u8Step4: 'The extension selects the highest bitrate, downloads segments, processes standard AES-128, and transmuxes TS or merges fMP4 into MP4.',
    helpMagnetTitle: 'Use magnet links',
    helpMagnetBody: '“Copy” copies the full magnet URI. “Open download” sends it to the magnet client registered on your system. If nothing happens, install a compatible client and associate it with the magnet protocol.',
    helpDataTitle: 'Control your data',
    helpDataBody: 'The trash button clears only the current page. “Clear all” removes session records for every tab. Closing Chrome also clears captured data. Full details are available in the',
    privacyPolicy: 'Privacy Policy',
    helpScopeTitle: 'Supported formats and responsible use',
    helpScope1: 'Supports unencrypted HLS, standard AES-128, common MPEG-TS/AAC, and fragmented MP4.',
    helpScope2: 'Does not support or bypass Widevine, FairPlay, SAMPLE-AES, paywalls, login restrictions, or other DRM.',
    helpScope3: 'The store version downloads remote media over HTTPS only, except local development addresses.',
    helpScope4: 'Only process content you own, are authorized to save, or may legally save. Follow website terms and applicable law.',

    onboardingDocumentTitle: 'Get started · Stream Catcher',
    welcome: 'WELCOME TO STREAM CATCHER',
    onboardingTitle: 'You decide when capture begins',
    onboardingIntro: 'Page resources are read only after you enable capture. You can paste an M3U8 URL without enabling it.',
    readsTitle: 'What it reads',
    readsBody: 'The current tab’s page URL, M3U8 request URLs, and M3U8 or magnet links in the page. URLs may contain temporary access tokens generated by the source site.',
    processingTitle: 'How data is processed',
    processingBody: 'Captured records stay in the current Chrome session and are not uploaded to the developer. Playlists, AES keys, and media segments are processed only in the download tab’s memory.',
    controlTitle: 'Your controls',
    controlBody: 'Pause capture, clear records, or close Chrome to delete session data at any time. The extension does not bypass DRM, paywalls, or access restrictions.',
    consentText: 'I have read and understand the data practices above and will only download content I own or am authorized to process.',
    agreeEnable: 'Agree and enable capture',
    notNow: 'Not now',
    fullPrivacy: 'Full Privacy Policy',
    featuresLimits: 'Features and limitations',
    captureEnabledResult: 'Capture is enabled. Open a video page and start playback.',
    captureEnabledButton: 'Capture enabled',
    closePage: 'Close this page',

    privacyDocumentTitle: 'Privacy Policy · Stream Catcher',
    privacyBrand: 'Stream Catcher · Privacy Policy',
    effectiveDate: 'Effective July 25, 2026',
    privacyTitle: 'Your data stays on your device and under your control',
    privacyIntro: 'Stream Catcher identifies M3U8/HLS and magnet links on web pages and processes downloads only after an explicit user action. Capture is off by default and starts only after consent.',
    dataHandledTitle: 'Data handled',
    dataHandled1: 'The current tab’s page URL, network resource URLs, response content type, and M3U8 or magnet links found on the page.',
    dataHandled2: 'Playlists, media segments, initialization segments, and standard AES-128 keys selected by the user for download.',
    dataHandled3: 'Local settings such as capture status and automatic clearing.',
    tokenCookieNotice: 'Resource URLs may include temporary access tokens generated by the source site. The extension does not read Cookie values; Chrome may attach existing site Cookies to download requests according to the source site’s rules.',
    storageUseTitle: 'Storage, use, and sharing',
    storageUse1: 'Captured records are stored only in Chrome session storage and are cleared when the browser closes. Playlists, keys, and media are processed temporarily in the download tab’s memory. The extension has no developer backend, does not upload or sell data, does not use data for advertising or profiling, and does not allow developer access.',
    storageUse2: 'Only when the user selects download or opens a magnet link is relevant data sent as required to the source site or media CDN, Chrome’s local save mechanism, or the user’s chosen system magnet client.',
    securityControlTitle: 'Security and user controls',
    securityControlBody: 'The store version downloads remote media over HTTPS only, except local development addresses, and all executable code is included in the extension package. You can pause capture, clear records for one or all pages, close Chrome to clear session data, or uninstall the extension to remove settings.',
    limitedUseTitle: 'Limited Use and content rights',
    limitedUseBody: 'The extension’s use of information complies with the Chrome Web Store User Data Policy, including Limited Use requirements. It does not bypass DRM, paywalls, or access restrictions. Only process content you own, are authorized to save, or may legally save.',
    policyContact: 'Policy applies to version 1.2.1 and later · Contact the publisher through the Support section of the Chrome Web Store listing.'
  },
  zh: {
    totalCaptured: '共 {count} 条',
    capturedLinks: '捕获列表',
    playlistUrl: 'M3U8 链接',
    pastePlaylist: '粘贴 M3U8 链接（HTTPS）',
    clearUrl: '清空链接',
    createTask: '新建任务',
    manualWhilePaused: '仍可粘贴链接下载。点击「启用」可自动查找网页中的资源。',
    invalidUrl: '请输入完整的 M3U8 链接，例如 https://example.com/video.m3u8',
    securePlaylistOnly: '远程链接请使用 HTTPS，仅本机调试地址支持 HTTP。',
    convertTitle: 'M3U8 转 MP4',
    downloadIntro: '本地合并 HLS 片段，支持标准 AES-128 加密。',
    saveAs: '保存为',
    progressTitle: '下载进度',
    logTitle: '任务日志',
    waiting: '等待开始',
    waitingForLink: '在上方粘贴播放列表链接，即可开始下载。',
    helpManual: '已有链接时，在 M3U8 分栏粘贴 HTTPS 地址，点击「新建任务」。在下载页确认或修改链接后，点击「开始下载」。手动下载无需开启自动捕获。',
    helpCapture: '如需下载网页自动捕获的资源，请按以下步骤操作。',
    brand: '流光捕手', languageSwitch: 'English', popupTitle: '流光捕手', clearCurrent: '清空当前页记录', captureActive: '自动捕获已开启', capturePaused: '自动捕获已关闭', pause: '暂停', enable: '启用', searchPlaceholder: '搜索文件名或链接', linkTypes: '链接类型', reorderLinkTypes: '切换 M3U8 与磁力链接的显示顺序', magnetLinks: '磁力链接', clearOnNavigation: '切换网页时自动清空', clearAll: '清除全部', help: '使用说明', captureDisabledTitle: '自动捕获已暂停', captureDisabledDetail: '点击上方“启用”并确认数据处理方式后，才会开始读取网页资源。', noMatches: '没有匹配结果', noM3u8: '还没有捕获到 M3U8', noMagnet: '还没有发现磁力链接', tryAnotherSearch: '换个关键词试试', playVideoHint: '播放网页中的视频后，链接会自动出现在这里', magnetHint: '页面中的 magnet 链接会自动汇总在这里', justNow: '刚刚', secondsAgo: '{count} 秒前', minutesAgo: '{count} 分钟前', hoursAgo: '{count} 小时前', copied: '已复制', network: '网络', page: '页面', localData: '本地数据', hits: '命中 {count} 次', copy: '复制', downloadMp4: '下载 MP4', openDownload: '打开下载', openMagnetTitle: '交给系统中的磁力下载工具', currentTab: '当前标签页',
    downloaderDocumentTitle: 'M3U8 下载 · 流光捕手', quality: '清晰度', segments: '片段', encryption: '加密', pendingAnalysis: '待分析', taskCreated: '任务已就绪，点击「开始下载」后才会访问源站。', startDownload: '开始下载', downloadNotice: '下载期间请保持此标签页打开。暂不支持受 DRM 保护的媒体。', missingM3u8: '请粘贴 M3U8 链接。', retrying: '请求失败，正在重试 ({attempt}/{retries})：{error}', httpsOnly: '为保护链接中的访问令牌，商店版仅下载 HTTPS 资源：{origin}', protectedKeyFormat: '检测到受保护的 KEYFORMAT ({format})，无法下载', unsupportedEncryption: '不支持的加密方式：{method}（仅支持标准 AES-128）', missingKeyUrl: 'AES-128 密钥地址缺失', muxUnavailable: 'MP4 转封装组件加载失败', noTracks: '未能从媒体片段中识别出可转封装的音视频轨道', readingPlaylist: '读取播放列表：{name}', invalidPlaylist: '返回内容不是有效的 M3U8 播放列表', auto: '自动', highestBitrate: '最高码率', variantsFound: '发现 {count} 个清晰度，已选择 {quality}{bitrate}', externalAudioWarning: '此清晰度引用独立音轨；当前版本将处理变体播放列表内的轨道，结果可能不含外置音轨。', playlistTooDeep: '播放列表嵌套层级过深', aesPending: 'AES-128 / 待校验', unencrypted: '未加密', segmentCount: '{count} 个', noSegments: '播放列表中没有可下载的媒体片段', liveSnapshot: '这是直播或尚未结束的列表，将下载当前快照中的片段。', durationSeconds: '{count} 秒', downloadingInit: '下载 fMP4 初始化片段', mapIvRequired: '加密的 EXT-X-MAP 必须提供显式 IV', downloadingSegments: '正在下载片段 {done}/{total} · {size}', aesDecrypted: 'AES-128 · 已解密', allDecrypted: '所有 AES-128 片段已成功解密', generatingMp4: '生成 MP4 文件 · {size}', handedToChrome: '已交给 Chrome 保存', generatedFile: '已生成 {name}（{size}）', cancelTask: '取消任务', readingPlaylistPhase: '正在读取播放列表', originalPlaylist: '原始列表', parsedSegments: '解析完成：{count} 个媒体片段', startSegments: '开始下载媒体片段', merging: '正在合并并转封装', detectedFmp4: '检测到 fragmented MP4，正在顺序合并', detectedTs: '检测到 MPEG-TS/AAC，正在转封装为 MP4', downloadAgain: '重新下载', taskCancelled: '任务已取消', userCancelled: '用户取消了下载任务', downloadFailed: '下载失败', retryDownload: '重试下载',
    helpDocumentTitle: '使用说明 · 流光捕手', helpBrand: '流光捕手 · 使用说明', helpEnableTitle: '先启用，再捕获', helpEnableBody: '扩展默认不会读取网页资源。首次安装时请阅读数据说明并明确启用；之后可以在弹窗顶部随时暂停或重新开启。暂停时不会扫描页面或记录网络资源。', helpM3u8Title: '下载 M3U8 并保存为 MP4', helpM3u8Step1: '打开含有视频的网页并开始播放，让网页实际请求播放列表。', helpM3u8Step2: '点击扩展图标，在 M3U8 分栏选择目标链接。', helpM3u8Step3: '点击“下载 MP4”，在新标签页中开始任务并保持该页打开。', helpM3u8Step4: '扩展会选择最高码率、下载片段、处理标准 AES-128，并将 TS 转封装或将 fMP4 合并为 MP4。', helpMagnetTitle: '使用磁力链接', helpMagnetBody: '“复制”会复制完整 magnet URI；“打开下载”会交给系统已注册的 magnet 客户端。如果没有反应，请先安装并关联支持 magnet 协议的工具。', helpDataTitle: '数据控制', helpDataBody: '垃圾桶按钮只清除当前页记录；“清除全部”删除所有标签页会话记录。关闭浏览器也会自动清除捕获数据。完整说明请查看', privacyPolicy: '隐私政策', helpScopeTitle: '支持范围与合规', helpScope1: '支持未加密 HLS、标准 AES-128、常见 MPEG-TS/AAC 和 fragmented MP4。', helpScope2: '不支持也不会绕过 Widevine、FairPlay、SAMPLE-AES、付费墙、登录限制或其他 DRM。', helpScope3: '商店版只下载 HTTPS 远程媒体资源，本机调试地址除外。', helpScope4: '请只处理你拥有、已获授权或法律允许保存的内容，并遵守网站条款和适用法律。',
    onboardingDocumentTitle: '开始使用 · 流光捕手', welcome: '欢迎使用流光捕手', onboardingTitle: '由你决定何时开始捕获', onboardingIntro: '启用捕获后，扩展才会读取网页资源。只想粘贴 M3U8 链接下载时，可以选择「暂不启用」。', readsTitle: '会读取什么', readsBody: '当前浏览器标签页访问的网页地址、M3U8 请求地址，以及页面中的 M3U8 和 magnet 链接。链接中可能包含源站生成的临时访问令牌。', processingTitle: '数据如何处理', processingBody: '捕获记录只保存在 Chrome 当前会话中，不上传给开发者。下载时，播放列表、AES 密钥和媒体片段仅在任务页内存中处理。', controlTitle: '你的控制权', controlBody: '可以随时在扩展弹窗中暂停捕获、清除记录或关闭浏览器来删除会话数据。扩展不会绕过 DRM、付费墙或访问限制。', consentText: '我已阅读并理解上述数据处理方式，只会下载我拥有或获授权处理的内容。', agreeEnable: '同意并启用捕获', notNow: '暂不启用', fullPrivacy: '完整隐私政策', featuresLimits: '功能与限制', captureEnabledResult: '捕获已启用。现在可以打开视频网页并开始播放。', captureEnabledButton: '已启用捕获', closePage: '关闭此页面',
    privacyDocumentTitle: '隐私政策 · 流光捕手', privacyBrand: '流光捕手 · 隐私政策', effectiveDate: '生效日期 · 2026 年 7 月 25 日', privacyTitle: '数据在你的设备上，由你控制', privacyIntro: '流光捕手用于识别网页中的 M3U8/HLS 与 magnet 链接，并在用户明确操作后处理下载任务。捕获功能默认关闭，只有你同意后才会启用。', dataHandledTitle: '处理的数据', dataHandled1: '当前标签页的网页地址、网络资源地址、响应内容类型，以及页面中的 M3U8 和 magnet 链接。', dataHandled2: '用户主动选择下载的播放列表、媒体片段、初始化片段和标准 AES-128 密钥。', dataHandled3: '捕获开关、自动清空等本地设置。', tokenCookieNotice: '资源地址可能包含源站生成的临时访问令牌。扩展不读取 Cookie 内容；下载请求可能由 Chrome 按源站规则附带该网站已有的 Cookie。', storageUseTitle: '存储、使用与共享', storageUse1: '捕获记录只保存在 Chrome 会话存储中，关闭浏览器后清除。播放列表、密钥和媒体只在下载任务页内存中临时处理。扩展没有开发者后端，不上传、不出售数据，不用于广告或用户画像，也不允许开发者人工查看。', storageUse2: '只有在用户点击下载或打开 magnet 链接时，数据才会按功能需要发送给原始网站/媒体 CDN、Chrome 本地下载机制或用户选择的系统 magnet 客户端。', securityControlTitle: '安全与用户控制', securityControlBody: '商店版只从 HTTPS 地址下载远程媒体，本机调试地址除外；所有运行代码均包含在扩展包中。你可以随时暂停捕获、清除当前页或全部记录、关闭浏览器清除会话数据，或卸载扩展删除设置。', limitedUseTitle: 'Limited Use 与内容权利', limitedUseBody: '本扩展对信息的使用遵守 Chrome Web Store User Data Policy，包括 Limited Use 要求。扩展不绕过 DRM、付费墙或访问限制。请只处理你拥有、获授权或法律允许保存的内容。', policyContact: '政策适用版本：1.2.1 及以上 · 可通过 Chrome Web Store 商品页面的“支持”区域联系发布者。'
  }
};

let language = 'en';

export function t(key, values = {}) {
  const template = messages[language]?.[key] ?? messages.en[key] ?? key;
  return String(template).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? `{${name}}`);
}

export function getLanguage() {
  return language;
}

function applyTranslations(root = document) {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  root.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((element) => {
    const value = t(element.dataset.i18nTitle);
    element.title = value;
    if (element.hasAttribute('aria-label')) element.setAttribute('aria-label', value);
  });
  const titleKey = document.documentElement.dataset.titleKey;
  if (titleKey) document.title = t(titleKey);
}

async function readLanguage() {
  if (globalThis.chrome?.storage?.local) {
    const result = await chrome.storage.local.get({ uiLanguage: 'auto', uiLanguageSource: 'auto' });
    if (result.uiLanguageSource === 'manual' && ['en', 'zh'].includes(result.uiLanguage)) {
      return result.uiLanguage;
    }
    const chromeLanguage = chrome.i18n?.getUILanguage?.() || navigator.language || 'en';
    return chromeLanguage.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }
  const preference = localStorage.getItem('streamCatcherLanguagePreference');
  if (preference === 'zh' || preference === 'en') return preference;
  return (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

async function writeLanguage(value) {
  if (globalThis.chrome?.storage?.local) await chrome.storage.local.set({ uiLanguage: value, uiLanguageSource: 'manual' });
  else localStorage.setItem('streamCatcherLanguagePreference', value);
}

export async function initI18n({ onChange } = {}) {
  language = await readLanguage();
  applyTranslations();
  document.querySelectorAll('[data-language-toggle]').forEach((button) => {
    button.addEventListener('click', async () => {
      language = language === 'en' ? 'zh' : 'en';
      await writeLanguage(language);
      applyTranslations();
      onChange?.(language);
    });
  });
  return language;
}
