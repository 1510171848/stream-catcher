# Chrome Web Store 提交资料 · 1.2.3

以下内容可直接复制到 Chrome Web Store Developer Dashboard。正式提交前，需要先把 `store-site/` 部署到公开 HTTPS 网站，并将下方隐私政策 URL 替换为实际地址。

商店默认语言选择：English，然后在 Store listing 的本地化设置中添加“中文（简体）”。扩展界面首次使用时跟随 Chrome 界面语言：中文环境显示简体中文，其他语言显示英文；用户手动切换后会在本机记住选择。

## English listing (default)

Name:

> Stream Catcher · M3U8 & Magnet

Summary:

> Paste an M3U8 URL or capture HLS and magnet links on web pages. Download supported HLS streams as MP4 on your device.

Category: Productivity

Detailed description:

> Paste an HTTPS playlist URL in the M3U8 tab and choose “New task”. Check the URL and filename, then choose “Start download”. This works even when automatic capture is off.
>
> After capture is enabled, the extension groups M3U8/HLS and magnet links by tab and provides search, copy, clear, and pause controls. When the user starts a download, the extension locally parses the playlist, selects the highest bitrate, downloads media segments, processes standard AES-128 HLS, and transmuxes common MPEG-TS/AAC or merges fragmented MP4 into an MP4 file.
>
> Privacy first: capture is off by default and starts only after explicit consent. Captured records remain in the current Chrome session. Playlists, keys, and media segments are processed only in the download tab’s memory. The extension has no developer backend, telemetry, advertising, or remote code.
>
> Supported: unencrypted HLS, standard AES-128, explicit and implicit IVs, key rotation, master playlists, EXT-X-MAP, EXT-X-BYTERANGE, MPEG-TS/AAC, and common fMP4.
>
> Stream Catcher does not support or bypass Widevine, FairPlay, SAMPLE-AES, paywalls, login restrictions, or other DRM/access controls. Only process content you own, are authorized to save, or may legally save. Follow website terms and applicable law.

Purpose and why users should install it:

> Stream Catcher is designed for users who need to inspect or save media resources they are authorized to handle. Many web players hide their M3U8/HLS playlist URLs inside network requests, making them time-consuming and error-prone to locate manually with developer tools. After the user explicitly enables capture, Stream Catcher automatically collects M3U8/HLS and magnet links from the current tab in one clear list.
>
> Users should install it to save time when identifying media links, copy complete URLs without searching through request logs, and turn supported HLS streams into MP4 files through a user-initiated local workflow. Standard AES-128 HLS can be processed when the source provides an accessible key; unsupported DRM and access controls are never bypassed.
>
> The extension is especially useful for content owners, website operators, developers, testers, educators, and users archiving content they have permission to keep. Unlike cloud download services, captured URLs, playlists, keys, and media segments are processed on the user’s device. Capture is off by default and can be paused or cleared at any time.

Single purpose statement:

> After the user explicitly enables capture, identify M3U8/HLS and magnet media resource links on the current web page and provide local viewing, copying, and user-initiated saving or opening actions.

Reviewer instructions:

> Capture is off when the extension is first installed. On the automatically opened onboarding page, review the disclosure, select the consent checkbox, and choose “Agree and enable capture.” Then visit a test page that actually requests an M3U8 playlist, start playback, and open the extension popup to view captured results. Capture can be paused at the top of the popup and all session records can be cleared from the footer.
>
> To test manual input without enabling capture, paste an HTTPS playlist URL in the M3U8 tab and select “New task”. The extension contacts the source only after you select “Start download” in the new tab. Standard AES-128 HLS is supported. If SAMPLE-AES, a non-identity KEYFORMAT, or other DRM is detected, the extension stops and displays an error. Remote media downloads require HTTPS.
>
> `vendor/mux-mp4.js` is an Apache-2.0 dependency included in the package; its license is at `vendor/MUX-LICENSE.txt`. The extension does not download or execute remote code.

## 中文（简体）商品信息

名称：

> 流光捕手 · M3U8 与磁力链接

简短说明（Manifest，132 字符以内）：

> 粘贴 M3U8 链接或捕获网页中的 HLS 与磁力链接，在本机将支持的 HLS 视频下载为 MP4。

建议分类：生产力工具

本地化语言：中文（简体）

详细说明：

> 在 M3U8 分栏粘贴 HTTPS 地址，点击「新建任务」，核对链接和文件名后点击「开始下载」。手动下载无需开启自动捕获。
>
> 启用捕获后，扩展会按标签页汇总 M3U8/HLS 和 magnet 链接，并提供搜索、复制、清空和暂停控制。用户点击下载后，扩展在本机解析播放列表、选择最高码率、下载片段、处理标准 AES-128 HLS，并将常见 MPEG-TS/AAC 转封装或将 fragmented MP4 合并为 MP4。
>
> 隐私优先：捕获默认关闭，只有用户明确同意后才会启用；捕获记录只保存在 Chrome 当前会话中；播放列表、密钥和片段只在下载任务页内存中处理；扩展没有开发者后端、遥测、广告或远程代码。
>
> 支持：未加密 HLS、标准 AES-128、显式/隐式 IV、密钥轮换、主播放列表、EXT-X-MAP、EXT-X-BYTERANGE、MPEG-TS/AAC 和常见 fMP4。
>
> 不支持且不会绕过 Widevine、FairPlay、SAMPLE-AES、付费墙、登录限制或其他 DRM/访问控制。请只处理你拥有、已获授权或法律允许保存的内容，并遵守网站条款与适用法律。

用途以及用户为何应该安装：

> 流光捕手面向需要检查或保存已获授权媒体资源的用户。许多网页播放器不会直接显示 M3U8/HLS 播放列表地址，这些链接通常隐藏在大量网络请求中，手动通过开发者工具查找既耗时又容易遗漏。用户明确启用捕获后，流光捕手会将当前标签页中的 M3U8/HLS 与 magnet 链接自动汇总到一个清晰的列表中。
>
> 用户安装它，可以更快识别媒体链接，无需翻查网络日志即可复制完整地址，并通过用户主动发起的本地流程，将受支持的 HLS 内容处理为 MP4。对于源站正常提供可访问密钥的标准 AES-128 HLS，扩展能够在本机完成解密处理；不会绕过不受支持的 DRM 或其他访问控制。
>
> 本扩展尤其适合内容所有者、网站运营者、开发者、测试人员、教育工作者，以及需要保存自己有权留存内容的用户。与云端下载服务不同，捕获地址、播放列表、密钥和媒体片段均在用户设备上处理。捕获默认关闭，并可随时暂停或清除记录。

## 单一用途说明

> 在用户明确启用后，识别当前网页中的 M3U8/HLS 与 magnet 媒体资源链接，并提供本地查看、复制和由用户主动发起的保存处理。

## 权限说明

`storage`：

> 用于在 Chrome 当前会话中按标签页保存捕获到的资源地址，并在本机保存用户是否授权捕获、自动清空等设置。捕获记录不会同步或上传。

`webRequest`：

> 用于观察网络请求的 URL 和响应 Content-Type，以识别网页实际请求的 HLS/M3U8 播放列表。扩展不会修改、阻止或重定向请求，也不会读取请求或响应正文。

`<all_urls>` 主机权限：

> 视频网页、HLS 播放列表、AES 密钥和媒体片段通常由不同的 CDN 域名提供。该权限用于在用户启用捕获后识别这些跨域播放列表，并仅在用户点击下载后读取其选择的 HTTPS 播放列表、密钥和媒体片段。捕获结果仅保存在本机会话中。

内容脚本：

> 在用户启用捕获后，扫描页面中可见资源属性里的 M3U8 与 magnet 链接，并观察随后动态加入的链接。暂停捕获时不会扫描或发送页面资源信息。

## 远程代码

选择：

> No, I am not using remote code.

补充说明：

> 所有 JavaScript 和 mux.js 转封装代码都包含在扩展安装包中。远程 M3U8、AES 密钥和媒体片段仅作为用户请求处理的数据，不会作为代码执行。

## 数据使用披露

建议勾选的数据类型：

- Web history / 浏览活动：网页地址和实际请求的资源地址；
- Website content / 网站内容：页面中出现的 M3U8 与 magnet 链接；
- Authentication information / 身份验证信息：资源 URL 可能含源站生成的临时访问令牌。扩展不读取 Cookie 值，但 Chrome 可能向原始网站附带已有 Cookie。

用途仅选择“核心功能”。不要选择广告、分析、个性化或信用评估。

应确认：

- 不向无关第三方出售或转移用户数据；
- 不将数据用于与核心功能无关的用途；
- 不将数据用于信用评估或借贷；
- 遵守 Chrome Web Store Limited Use 要求。

隐私政策 URL：

> https://你的公开域名/privacy.html

主页 URL：

> https://你的公开域名/

## 审核人员说明

> 捕获功能首次安装时默认关闭。请在自动打开的说明页勾选确认并点击“同意并启用捕获”。之后访问一个会实际请求 M3U8 的测试页面并开始播放，点击扩展图标即可看到捕获结果。弹窗顶部可暂停捕获，底部可清除全部会话记录。
>
> 测试手动下载时，可以保持捕获关闭，在 M3U8 分栏粘贴 HTTPS 播放列表地址并点击「新建任务」。只有在新页面点击「开始下载」后才会请求源站。扩展支持标准 AES-128 HLS，但在检测到 SAMPLE-AES、非 identity KEYFORMAT 或其他 DRM 时会停止并显示错误。远程下载只允许 HTTPS。
>
> `vendor/mux-mp4.js` 是随包提供的 Apache-2.0 依赖，许可证位于 `vendor/MUX-LICENSE.txt`；扩展不下载或执行远程代码。

## 图形素材

- 商店图标：`store-assets/store-icon-128.png`
- 全球通用截图（3 张，均为 1280×800、24 位 RGB PNG、无透明层）：`store-assets/screenshot-01-capture.png`、`screenshot-02-download.png`、`screenshot-03-consent.png`
- 小宣传图：`store-assets/small-promo-440x280.png`
- 可选横幅：`store-assets/marquee-1400x560.png`

## 分发与账号

- 首次建议使用 Private + trusted testers 验证，通过后再改为 Public；所有可见性仍会接受相同政策审核。
- 发布账号需要验证联系邮箱并启用两步验证。
- 商品页支持区域应保持启用并定期响应用户问题。
