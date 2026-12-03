# Release Notes — v1.2.0

## What's New（商店粘贴版：`store-assets/<语言>/whats-new.txt`）

9 种语言均有对应文案：`en / zh-CN / zh-TW / ja / de / es / id / hi / fr`，可直接粘贴到各商店后台的版本说明栏（全部在 Chrome Web Store 500 字符限制内，最高为法语 497 字符）。

### 🌐 九种语言
- 新增 7 种界面语言：繁体中文、日语、德语、西班牙语、印度尼西亚语、印地语、法语；加上原有的英文与简体中文，共 9 种。
- 界面文案统一走 `locales/` + 浏览器 i18n，Popup、Side Panel、悬浮菜单和介绍页全部本地化。

### 🧰 工具名称本地化
- `menu-config.json` 内置 57 个工具，全部补齐各语言名称（取自主站注册表）。
- 新增 `utils/lang.ts` 统一语言判断；Popup、Sidebar、悬浮菜单的工具名随浏览器语言自动切换（含 `zh-TW` / `zh-HK` 映射）。

### 🖼️ 介绍页与截图
- 扩展内介绍页（从 Popup 的「介绍」按钮打开）含主站外链与功能介绍。
- `public/screenshots/` 共 27 张 WebP 截图（9 语言 × popup / sidebar / overlay），按浏览器界面语言自动选择对应版本；改用 WebP 后截图总体积从 7.9MB 降至 1.1MB。

### ☕ 支持入口
- Popup 底部新增「请喝咖啡 / Buy me a coffee」入口：中文环境弹微信/支付宝二维码（图片以 data URI 内联），其他语言跳转 Ko-fi。

### 🔧 配置与隐私
- 工具清单改为仓库内 `menu-config.json`，不再读取远程配置；图片仍全程本地处理，30 分钟会话 TTL，不上传服务器。

## Files Changed

```
locales/                       — 新增 7 个语言文件，英文工具数文案修正
menu-config.json               — 57 个工具补齐 9 种语言标签
utils/lang.ts                  — 统一语言判断（含 zh-TW / zh-HK）
components/Overlaybuttonv2.ts  — 工具标签按语言取
entrypoints/popup/App.vue      — 语言判断、介绍页入口、捐款入口
entrypoints/sidepanel/SidebarApp.vue — 语言判断
entrypoints/options/App.vue    — 介绍页、按语言选择截图
public/screenshots/            — 27 张本地化截图
public/qr/                     — 微信/支付宝二维码
```

---

# Notes for Store Reviewers — v1.2.0

This release expands localization to 9 languages and localizes all 57 tool names. No new permissions or network behaviour are introduced.

**Key changes verified:**

1. **No new permissions.** APIs used (`contextMenus`, `tabs`, `alarms`, `storage`, `sidePanel`) and `host_permissions: <all_urls>` are unchanged from v1.1.2. `<all_urls>` is required for content-script injection and image fetching on arbitrary pages.
2. **No remote configuration.** Tool definitions are bundled in `menu-config.json`; the extension makes no CDN config requests.
3. **User data.** Images stay in IndexedDB sessions with a 30-minute TTL. EXIF inspection and image processing are local. Images are transferred to `bulkpictools.com` only when the user explicitly clicks a send button.
4. **External links.** The main-site link, Ko-fi link and privacy link open only on explicit user clicks. Chinese locales show bundled WeChat/Alipay QR images as data URIs; no personal or payment data is collected by the extension.
5. **Side Panel.** Used only on user action (image checkbox, popup button or context menu); the panel itself is a local Vue app.

**Test scenarios:**
- Change browser UI language (e.g. `de-DE`) → Popup/Sidebar/overlay text and tool names switch language; the intro page shows matching screenshots.
- Hover an image (≥200×200) → floating action buttons appear; click ⋮ → localized menu.
- Popup → "Extract All Images" → select → send; Sidebar → select tools → send.
- Popup → "About" → intro page → main-site link; Popup → support link → Ko-fi (or QR modal for Chinese locales).

**Contact:** bulkpictools.com support form.
