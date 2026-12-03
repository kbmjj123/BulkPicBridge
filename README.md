# BulkPic Bridge — 浏览器插件

> 从任意网页一键将图片送入 bulkpictools.com 的 57 个图片处理工具 · 图片全程本地处理，零上传 · 当前版本 v1.2.0

基于 WXT + Vue 3 的 Chrome MV3 / Firefox 扩展，包含悬浮图片操作按钮、全页批量提取、Chrome Side Panel 多选批量发送，以及纯客户端 EXIF 隐私体检。

---

## 项目结构

```
bulkpic-bridge/
├── package.json / pnpm-lock.yaml
├── menu-config.json           # 唯一配置源：工具/站点/黑名单（本地内置）
├── wxt.config.ts              # manifest：权限、图标、Side Panel、CSP
├── tailwind.config.js
├── tsconfig.json              # 继承 .wxt/tsconfig.json，@/* 指向项目根
├── .env.local / .env.production
│
├── entrypoints/
│   ├── background.ts          # Service Worker：消息路由、右键菜单、定时任务
│   ├── content.ts             # Content Script：页面注入、提取、EXIF 面板、主站桥接
│   ├── popup/                 # 工具栏弹窗（Vue 3，380px）：全页提取 + 发送
│   ├── sidepanel/             # Chrome Side Panel（Vue 3）：选中图片批量发送
│   └── options/               # 扩展介绍页（从 Popup 打开，含主站外链与双语截图）

> Popup 底部提供「请喝咖啡 / Buy me a coffee」入口：中文环境弹微信/支付宝二维码（`public/qr/`，以 data URI 内联），其他语言跳转 Ko-fi（`https://ko-fi.com/kbmjj123`）。

> 插件界面与工具标签支持 9 种语言：`en / zh-CN / zh-TW / ja / de / es / id / hi / fr`。界面文案在 `locales/`，工具标签在 `menu-config.json` 的 `label` 中，介绍页截图按浏览器语言自动选择对应版本。
│
├── utils/                     # 具名导出由 WXT 自动注入为全局，无需 import
│   ├── config.ts              # 内置配置（工具、站点、黑名单、图片过滤）
│   ├── remoteConfigService.ts # 本地配置查询（getConfig/getSiteConfig 等）
│   ├── favoriteTools.ts       # 用户收藏工具 slug 的本地存储（chrome.storage.local）
│   ├── imageExtractor.ts      # 全页图片智能提取（含缩略图）
│   ├── resolveImageSource.ts  # 单图源识别 + 签名 CDN 页面上下文 fetch
│   ├── indexedDBService.ts    # 大图 Blob 的 session 存储（30 分钟 TTL）
│   ├── urlBuilder.ts          # 主站跳转 URL 构建
│   ├── siteAdapter.ts         # 平台适配器定义
│   ├── exifReader.ts          # 零依赖 EXIF 解析与风险报告
│   ├── analytics.ts           # Umami 无 Cookie 统计
│   ├── logger.ts              # 带前缀的日志（WXT_CONSOLE_LOG 控制）
│   ├── devtools.ts            # 开发调试 API
│   ├── index.ts               # base64 ↔ ArrayBuffer
│   └── type.d.ts              # 核心类型定义
│
├── components/
│   └── Overlaybuttonv2.ts     # 悬浮三按钮（原生 DOM + Shadow DOM）
├── locales/                   # en.json / zh-CN.json
├── assets/                    # icon.svg / main.css
├── public/                    # 图标、menu-config.local.json、screenshots/（9 语言 WebP 截图，打包进插件）
├── store-assets/              # 应用市场素材：中英截图/宣传图 + 9 种语言的 whats-new.txt（不打包进插件）
└── docs/                      # 发行说明与设计文档
```

---

## 快速开始

需要 Node v22.16.0（见 `.nvmrc`），使用 pnpm：

```bash
nvm use
pnpm install                  # postinstall 会执行 wxt prepare，生成 .wxt/ 类型与自动导入声明

pnpm dev                      # Chrome 开发模式（端口 3001）
pnpm dev:firefox              # Firefox 开发模式

pnpm build                    # 生产构建，输出 .output/
pnpm zip                      # 打包 .zip，用于商店上传
pnpm compile                  # 类型检查：vue-tsc --noEmit
```

`web-ext.config.ts` 当前为 `disabled: true`，WXT 不会自动打开浏览器。开发时需把 `.output/chrome-mv3` 作为「已解压的扩展程序」手动加载到 Chrome；改动后 WXT 会热更新。Firefox 对应 `pnpm dev:firefox` / `pnpm build:firefox` / `pnpm zip:firefox`。

> 仓库没有测试框架与 lint 脚本，`pnpm compile` 是唯一的静态校验手段。

---

## 环境变量

在 `.env.local`（开发）/ `.env.production`（生产）中配置：

| 变量 | 用途 | 本地默认 |
|---|---|---|
| `WXT_BRIDGE_BULKPICTOOLS_URL` | 主站地址 | `http://localhost:3000` |
| `WXT_BRIDGE_UMAMI_WEBSITE_ID` | Umami 统计网站 ID | 空 |
| `WXT_BRIDGE_UMAMI_OPEN` | 是否启用统计 | `false` |
| `WXT_CONSOLE_LOG` | 是否输出日志 | `true` |

---

## 配置系统

配置的唯一来源是仓库根目录的 `menu-config.json`，由 `utils/config.ts` 导出为 `DEFAULT_CONFIG`；插件**不再读取远程配置**，也不再使用 chrome.storage 缓存。当前内置 57 个筛选后的工具（对齐 bulkpictools.com/tools 中可直接接收网页静态位图的工具），以及各站点的快捷工具/菜单工具、图片选择器、按钮位置、黑名单和图片过滤规则。

需要增删工具或改标签时，直接编辑 `menu-config.json`：`tools[].slug` 必须是主站工具注册表里的合法 slug（否则主站 `/import` 会跳回首页），`label` 支持 `zh/en/ja/ko`，`enabled: false` 的工具不会出现在菜单中。查询封装在 `utils/remoteConfigService.ts`（保留 `getConfig` 等旧函数名，调用方无需改动）。

`public/menu-config.local.json` 是历史本地测试文件，当前插件不会读取它。

### 平台 DOM 调研

`utils/siteAdapter.ts` 中 Midjourney、豆包、Bing、Leonardo.ai、ChatGPT、Stability AI 的 `imageSelector` 是按经验编写的，平台改版后需重新确认（图片是 `<img>` 还是 `<canvas>`、实际 class、Blob/签名 URL 格式）。`menu-config.json` 也支持按域名覆盖 `imageSelector`、`skipContainerSelector`、`minWidth/minHeight`、`buttonPosition`。调研后用 `BulkPicDev.testAdapter()` / `highlightTargets()` 验证，再更新 `menu-config.json` 或 `siteAdapter.ts`。

---

## 模块说明

### `utils/resolveImageSource.ts`

按优先级识别图源：`img.currentSrc/src`（data URL 转 Blob、签名 CDN 在页面上下文 fetch、Blob URL 与普通 URL 直接返回）→ `video` 同级封面图 → CSS `background-image` → 父容器 `data-*` 属性 → Canvas `toBlob()` → 子节点 `<img>` 兜底。

**签名 CDN 图片**（byteimg.com、含 `x-signature`/`x-expires` 等）必须在 content script 的页面上下文用 `fetchWithPageContext()` 抓取以携带页面 cookie，不能走 background 代理。

### `components/Overlaybuttonv2.ts`

悬浮按钮组为 `[⚡ 快捷工具] [☐ 选中] [⋮ 菜单]`：快捷工具直达单个处理工具，checkbox 选中图片后送入 Side Panel 批量处理，菜单展示多个工具。原生 DOM + **Shadow DOM** 隔离样式，避免被宿主页面 CSS 污染；配置来自远程 `RemoteConfig`，按钮位置可按域名配置。选中状态通过 `bulkpic:*` 自定义事件与 content script 同步。

### `entrypoints/background.ts`

注册右键菜单（「发送到 BulkPicTools」与「查看此图隐私风险」）、集中处理所有 `chrome.runtime.onMessage` 消息、代理抓取图片（`FETCH_IMAGE_PROXY`）、维护 IndexedDB session。定时任务为清理过期 session（每 15 分钟）。

### 图片传输策略

```
≤5 张 且 URL 总长 ≤2000 → URL 参数直传（url / sources）
否则                    → IndexedDB sessionId 中转（30 分钟 TTL）
```

Chrome 消息传递不支持 Blob，跨上下文统一走 base64。

---

## 主站集成

主站 `/import` 页的接收入口不在本仓库内，插件通过 content script 的 `handleImportBridge()` 与之握手：

1. 插件打开 `${WXT_BRIDGE_BULKPICTOOLS_URL}/import?sid=...&action=auto_run`（大图）或 `?url=...` / `?sources=...`（小图直传）。
2. 主站页面就绪后发送 `window.postMessage({ source: 'bulkpic-bridge-page', type: 'PAGE_READY' }, location.origin)`。
3. content script 用 `sid` 从 background 读取 session（转回 Blob），再以 `{ source: 'bulkpic-bridge', type: 'SESSION_READY', sid, blobs, mimeType }` 回传主站，并删除该 session。
4. 失败时回传 `SESSION_ERROR`（含 `error` 字段）。

主站拿到 `blobs` 后接入自己的处理队列即可；跳转 URL 的构建逻辑见 `utils/urlBuilder.ts`。

---

## 隐私设计

- 图片数据不上传任何外部服务器，EXIF 读取完全在客户端完成。
- IndexedDB session 有效期 30 分钟，后台每 15 分钟清理一次。
- 统计使用 Umami（无 Cookie，需显式开启），不包含图片内容或用户身份信息。

---

## 开发调试

开发模式（`import.meta.env.DEV`）下 `content.ts` 会自动调用 `initDevTools()`，无需手动加代码。在目标页面打开 DevTools Console：

```javascript
BulkPicDev.help()              // 查看全部命令
BulkPicDev.testAdapter()       // 查看当前平台适配器配置
BulkPicDev.highlightTargets()  // 高亮会注入按钮的图片（蓝框）
BulkPicDev.extractImages()     // 手动提取页面所有图片
BulkPicDev.testResolve(el)     // 测试某个元素的图源识别
BulkPicDev.testExif(url)       // 测试 EXIF 读取
BulkPicDev.listAllImages()     // 列出页面所有 <img>
BulkPicDev.getSession(sid)     // 查看 IndexedDB session
BulkPicDev.clearSessions()     // 清理过期 session
```

生产构建会自动 tree-shake 掉调试工具。日志由 `WXT_CONSOLE_LOG` 统一控制，统一使用 `createLogger('模块名')`。
