const messages = {
  en: {
    languageSwitch: "中文",
    brand: "Stream Catcher",
    privacy: "Privacy Policy",
    homeDescription: "Paste an M3U8 URL to download an MP4 in Chrome, or enable automatic capture to find HLS and magnet links.",
    homeTitle: "Stream Catcher · M3U8 to MP4",
    eyebrow: "Chrome extension",
    heroTitle: "Save M3U8 video",
    heroBody: "Paste a playlist URL in Stream Catcher to download and merge video on your device. You can also find HLS and magnet links as you browse.",
    defaultOffTitle: "Capture by tab",
    defaultOffBody: "Auto capture is off by default. Enable it to find links on a page, filter the results, or copy a magnet link. Pause it or clear records at any time.",
    localTitle: "Merge on your device",
    localBody: "Keep the download tab open. It processes HLS segments and standard AES-128 keys locally. Media is never uploaded to the developer.",
    boundaryBody: "Only save content you have permission to download. Stream Catcher does not bypass DRM or access controls.",
    supportTitle: "Need help?",
    supportBody: "Include the extension version and error message. Remove private URLs and tokens before sharing.",
    privacyTitle: "Privacy Policy · Stream Catcher",
    effective: "Effective July 25, 2026 · Updated December 12, 2026 · Applies to version 1.2.1 and later",
    privacyHeading: "Privacy Policy",
    privacyLead: "Stream Catcher runs on your device. You can paste a link or choose to capture links found on a web page. Downloads start only after you confirm the task.",
    dataTitle: "Data handled",
    dataP1: "Automatic capture is off by default. If you enable it, the extension processes page URLs and tab identifiers, network resource URLs, response content types, and M3U8 and magnet links found on the page.",
    dataP2: "Both pasted and captured URLs may contain temporary access tokens. The extension does not read cookie values. Chrome may attach existing site cookies to downloads according to the site’s rules.",
    purposeTitle: "Purpose",
    purposeBody: "Data is used only to display captured results and, at the user’s request, parse, decrypt, transmux, merge, and save media. It is not used for advertising, profiling, credit decisions, or any purpose unrelated to the disclosed product functionality.",
    retentionTitle: "Storage and retention",
    retention1: "Captured records are stored in Chrome session storage and are cleared when the browser closes.",
    retention2: "The download tab processes playlists, keys and media segments temporarily in memory. The MP4 saved by Chrome remains on your device until you remove it.",
    retention3: "Capture consent and preferences such as language and automatic clearing stay on your device until you change them, clear extension data or uninstall the extension.",
    sharingTitle: "Transmission and sharing",
    sharingBody: "The extension has no developer backend. Captured records, browsing activity, media content, and access tokens are not uploaded to the developer, sold, or made available for developer review. Only when the user selects download or opens a magnet link is relevant data sent as required to the source site or media CDN, Chrome’s local save mechanism, or the user’s chosen system magnet client.",
    securityTitle: "Security and controls",
    securityBody: "The store version downloads remote resources over HTTPS only, except local development addresses, and does not execute remote code. Capture is off by default and requires explicit consent. Users can pause capture, clear records, close Chrome to clear session data, or uninstall the extension.",
    limitedTitle: "Limited Use",
    limitedBody: "The extension’s use of information complies with the Chrome Web Store User Data Policy, including Limited Use requirements. User data is used only to provide and improve disclosed functionality, is not used for personalized advertising, is not sold or transferred to data brokers, and is not manually accessed.",
    rightsTitle: "Content rights",
    rightsBody: "The extension does not bypass DRM, paywalls, login restrictions, or other access controls. Users may only process content they own, are authorized to save, or may legally save, and must follow website terms and applicable law.",
    updatesTitle: "Updates and contact",
    updatesBody: "If data practices change, users will be clearly notified before the change takes effect and consent will be requested again when required. Contact the publisher through the Support section of the Chrome Web Store listing.",
    home: "Home",
    privacyDescription: "Learn how Stream Catcher handles pasted URLs, captured links and media downloads.",
    heroEnd: "as an MP4",
    store: "View in Chrome Web Store",
    preview1: "Paste a link",
    preview2: "Start download",
    popupAlt: "Stream Catcher popup showing the URL field and a list of captured links.",
    downloaderAlt: "MP4 download page showing the file name, progress, and task log.",
    manualTitle: "Paste a link directly",
    manualBody: "In version 1.2.3 and later, paste an HTTPS URL in the M3U8 tab and select “New task”. Check the file name, then select “Start download”.",
    supportLink: "Store support",
    dataManual: "Starting with version 1.2.3, you can paste an M3U8 URL with capture off. The extension checks the URL locally and suggests a file name. It does not request clipboard read permission.",
    dataDownload: "When you select “Start download”, the extension retrieves the selected playlist and the media segments, initialization segments and standard AES-128 keys it needs.",
    sitePreference: "This website stores your language preference in your browser when you switch languages. Its screenshots are examples. Enter playlist URLs only in the extension.",
    back: "Back to home"
  },
  zh: {
    languageSwitch: "English",
    brand: "流光捕手",
    privacy: "隐私政策",
    homeDescription: "流光捕手支持手动粘贴 M3U8 链接，在本机下载并合并为 MP4，也可以自动捕获网页中的 HLS 和磁力链接。",
    homeTitle: "流光捕手 · M3U8 转 MP4",
    eyebrow: "Chrome 扩展",
    heroTitle: "把 M3U8 视频",
    heroBody: "在扩展中粘贴链接，就能在本机下载并合并视频。也可以自动捕获网页中的 HLS 和磁力链接。",
    defaultOffTitle: "按标签页捕获",
    defaultOffBody: "自动捕获默认关闭。启用后可按标签页筛选和复制链接，或用系统下载工具打开磁力链接。随时可以暂停或清空记录。",
    localTitle: "本机合并视频",
    localBody: "下载期间请保持任务页打开。扩展在本机处理 HLS 片段和标准 AES-128 密钥，不会将媒体上传给开发者。",
    boundaryBody: "请仅保存你有权下载的内容。流光捕手不会绕过 DRM 或访问限制。",
    supportTitle: "需要帮助？",
    supportBody: "反馈时请附扩展版本与错误提示，并移除私人链接和访问令牌。",
    privacyTitle: "隐私政策 · 流光捕手",
    effective: "2026 年 7 月 25 日生效 · 2026 年 12 月 12 日更新 · 适用于 1.2.1 及以上版本",
    privacyHeading: "隐私政策",
    privacyLead: "流光捕手在本机运行。你可以手动粘贴链接，也可以选择自动捕获网页资源。只有确认开始下载后，扩展才会请求下载资源。",
    dataTitle: "处理的数据",
    dataP1: "自动捕获默认关闭。启用后，扩展在本机处理网页地址、标签页标识、网络资源地址、响应内容类型，以及页面中的 M3U8 和磁力链接。",
    dataP2: "手动粘贴或自动捕获的链接都可能包含临时访问令牌。扩展不主动读取 Cookie 值，Chrome 可能按照源站规则在下载请求中附带已有的 Cookie。",
    purposeTitle: "使用目的",
    purposeBody: "数据仅用于展示捕获结果，以及按用户指令解析、解密、转封装并保存媒体。不会用于广告、画像、信用评估或任何与产品功能无关的用途。",
    retentionTitle: "存储与保留",
    retention1: "捕获记录位于 Chrome 会话存储，关闭浏览器后自动清除。",
    retention2: "下载页在内存中临时处理播放列表、密钥和媒体片段。由 Chrome 保存的 MP4 文件保留在本机，直到你将它删除。",
    retention3: "捕获授权、语言和自动清空等偏好设置保存在本机，直到你更改设置、清除扩展数据或卸载扩展。",
    sharingTitle: "传输与共享",
    sharingBody: "扩展没有开发者后端，不会把捕获记录、浏览活动、媒体内容或访问令牌上传给开发者，不出售数据，也不允许开发者人工查看。只有用户点击下载或打开 magnet 链接时，相关数据才会按功能需要传递给原始网站或媒体 CDN、Chrome 本地下载机制、或用户系统中已关联的 magnet 客户端。",
    securityTitle: "安全与控制",
    securityBody: "商店版只从 HTTPS 地址下载远程资源，本机调试地址除外；不执行远程代码。捕获默认关闭，须经用户明确同意。用户可以暂停捕获、清除记录、关闭浏览器清除会话数据或卸载扩展。",
    limitedTitle: "Limited Use",
    limitedBody: "本扩展对信息的使用遵守 Chrome Web Store User Data Policy，包括 Limited Use 要求。用户数据仅用于提供和改进已披露功能，不用于个性化广告，不出售或转移给数据经纪商，也不允许人工读取。",
    rightsTitle: "内容权利",
    rightsBody: "扩展不绕过 DRM、付费墙、登录限制或其他访问控制。用户只能处理自己拥有、已获授权或法律允许保存的内容，并应遵守网站条款和适用法律。",
    updatesTitle: "更新与联系",
    updatesBody: "如数据处理方式变化，扩展会在实施前显著告知用户，并在需要时重新取得同意。用户可通过 Chrome Web Store 商品页面的“支持”区域联系发布者。",
    home: "首页",
    privacyDescription: "了解流光捕手如何处理手动粘贴的链接、自动捕获的记录和媒体下载。",
    heroEnd: "保存为 MP4",
    store: "在 Chrome 应用商店查看",
    preview1: "粘贴链接",
    preview2: "开始下载",
    popupAlt: "流光捕手扩展弹窗，包含手动链接输入框和捕获列表。",
    downloaderAlt: "下载页显示 MP4 文件名、下载进度和任务日志。",
    manualTitle: "手动下载",
    manualBody: "从 1.2.3 版起，在 M3U8 分栏粘贴 HTTPS 链接，点击「新建任务」。核对文件名后，点击「开始下载」。",
    supportLink: "商店支持",
    dataManual: "从 1.2.3 版起，即使关闭自动捕获，也可以手动粘贴 M3U8 链接。扩展在本机检查地址并生成建议文件名，不申请读取剪贴板的权限。",
    dataDownload: "点击「开始下载」后，扩展会请求你选择的播放列表，以及所需的媒体片段、初始化片段和标准 AES-128 密钥。",
    sitePreference: "本网站会在切换语言时将语言偏好保存在浏览器中。网站上的界面为示例截图，请在扩展中输入播放列表链接。",
    back: "返回首页"
  }
};

const preferenceKey = 'streamCatcherLanguagePreference';
let language = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
try {
  const saved = localStorage.getItem(preferenceKey);
  if (saved === 'zh' || saved === 'en') language = saved;
} catch { /* The site also works when storage is disabled. */ }

const preview = document.querySelector('#preview');
const steps = document.querySelectorAll('[data-preview]');
let currentView = 'popup';

function renderPreview() {
  if (!preview) return;
  for (const step of steps) {
    step.setAttribute('aria-pressed', String(step.dataset.preview === currentView));
  }
  preview.src = currentView + '-' + language + '.webp';
  preview.alt = messages[language][currentView + 'Alt'];
}

function applyLanguage() {
  const html = document.documentElement;
  const strings = messages[language];
  html.lang = language === 'zh' ? 'zh-CN' : 'en';
  document.title = strings[html.dataset.titleKey];
  document.querySelector('meta[name="description"]').content = strings[html.dataset.descriptionKey];
  document.querySelectorAll('[data-site-i18n]').forEach((element) => {
    element.textContent = strings[element.dataset.siteI18n];
  });
  renderPreview();
}

for (const step of steps) {
  step.addEventListener('click', () => {
    currentView = step.dataset.preview;
    renderPreview();
  });
}
document.querySelector('[data-language-toggle]').addEventListener('click', () => {
  language = language === 'en' ? 'zh' : 'en';
  try { localStorage.setItem(preferenceKey, language); } catch { /* Session-only selection. */ }
  applyLanguage();
});

applyLanguage();
