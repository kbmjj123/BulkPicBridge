# CODEBUDDY.md

This file provides guidance to CodeBuddy Code when working with code in this repository.

## 项目概览

BulkPic Bridge 是一个 WXT 浏览器扩展（Chrome MV3 + Firefox）：在任意网页上识别/提取图片，一键送入 bulkpictools.com 的 29+ 个图片处理工具，并提供纯客户端的 EXIF 隐私体检。技术栈：WXT 0.20 + Vue 3 + TailwindCSS 3 + TypeScript（strict），包管理器为 pnpm，Node 版本见 `.nvmrc`（v22.16.0）。

## 常用命令

使用 pnpm（仓库有 `pnpm-lock.yaml`）：

```bash
nvm use                 # Node v22.16.0
pnpm install            # postinstall 自动执行 wxt prepare，生成 .wxt/ 类型与自动导入声明

pnpm dev                # Chrome 开发模式，端口 3001（见 wxt.config.ts）
pnpm dev:firefox        # Firefox 开发模式
pnpm build              # 生产构建，输出到 .output/
pnpm build:firefox
pnpm zip                # 打包 .zip（商店上传用）
pnpm zip:firefox

pnpm compile            # 类型检查：vue-tsc --noEmit（无 emit、无 lint 脚本）
```

- **没有测试框架**：仓库中没有 `*.test.*` / `*.spec.*`、vitest/jest 配置或 test 脚本，不要编造单测命令。类型检查是唯一的静态校验手段（`pnpm compile`）。
- `web-ext.config.ts` 当前为 `disabled: true`，WXT 不会自动打开浏览器。开发时需从 `.output/chrome-mv3` 以「加载已解压的扩展程序」方式手动安装；修改后 WXT 会热更新。
- 首次拉取依赖或切换分支后若类型/全局函数报错，先 `pnpm install`（即 `wxt prepare`）重新生成 `.wxt/types/`。

## 架构

### 入口（entrypoints/）

WXT 按目录约定生成扩展组件：

- `entrypoints/background.ts` — Service Worker（非持久化）。注册右键菜单、`chrome.runtime.onMessage` 中央消息路由、一个 `chrome.alarms`（`clean-sessions` 每 15 分钟）。
- `entrypoints/content.ts` — Content Script，匹配 `<all_urls>`、`document_idle`。跳过 iframe 与黑名单域名；在主站 `/import` 页走 `handleImportBridge()` 数据中转；初始化 `OverlayButtonManager`、EXIF 面板、各类消息/`CustomEvent` 监听。开发模式下挂载 `initDevTools()`。
- `entrypoints/popup/` — 工具栏弹窗（Vue 3，宽度 380px），触发全页提取 `EXTRACT_ALL_IMAGES`。
- `entrypoints/sidepanel/` — Chrome Side Panel（Vue 3），展示选中图片、批量发送，通过 background 转发与 content 通信。
- `entrypoints/options/` — 扩展介绍页（Vue 3），由 Popup 的「介绍」按钮通过 `chrome.runtime.openOptionsPage()` 打开；含主站外链及 `public/screenshots/` 下按浏览器语言选择的中英界面图。

### WXT 自动导入（关键）

`utils/` 和 `components/` 中**所有具名导出会被 WXT 自动注入为全局变量**，因此 `background.ts` / `content.ts` 中使用 `createLogger`、`getConfig`、`track`、`buildImportUrl`、`OverlayButtonManager`、`getSelectedImages`、`browser`、`storage`、`defineBackground`、`defineContentScript` 等均**无需 import**（声明见 `.wxt/types/imports.d.ts`）。新增工具函数直接 `export` 即可全局使用；不要试图显式 import 这些符号。Vue API 同样自动导入。i18n 例外：在 `.vue` 中用 `import { i18n } from '#i18n'` 再 `const { t } = i18n`，词条在 `locales/{en,zh-CN}.json`，由 `@wxt-dev/i18n` 处理。

### utils/ 分层

- `config.ts` — 内置兜底 `DEFAULT_CONFIG`（40+ 工具、20+ 站点、黑名单、`imageFilter`）。
- `favoriteTools.ts` — 用户收藏工具的 slug 数组存 `local:favorite_tools`，读取时用当前配置校验 enabled/存在性；Popup 的选择 UI 通过它读写，Overlay 悬浮菜单与 Sidebar 也会读取并优先展示。
- `remoteConfigService.ts` — 纯本地配置查询（保留旧函数名以兼容调用方）：`getConfig()` / `refreshConfig()` 均返回 `DEFAULT_CONFIG`；`getSiteConfig`（精确 → 去 www → 父域 → default）、`getMenuTools`、`getQuickTool` 会过滤 disabled，`isBlacklisted`、`getToolLabel`。
- `imageExtractor.ts` / `resolveImageSource.ts` — 全页图片提取（缩略图生成）与单图源识别；`isSignedCdnUrl` / `fetchWithPageContext` 处理签名 CDN。
- `indexedDBService.ts` — 图片 Blob 的 session 存储（DB `BulkPicPorter`，30 分钟 TTL，含 `cleanExpiredSessions`）。
- `urlBuilder.ts` — 主站跳转 URL 构建、语言前缀、`shouldUseBlobSession`、`buildExifCleanUrl`。
- `siteAdapter.ts` — 平台适配器 `SITE_ADAPTERS` 与 `getAdapter`；`exifReader.ts` — 零依赖 JPEG/TIFF EXIF 解析与风险报告；`analytics.ts` — Umami 无 Cookie `track()`（异步 fire-and-forget）；`logger.ts` — `createLogger()`，受 `WXT_CONSOLE_LOG` 控制；`devtools.ts` — 开发期 `BulkPicDev.*` 调试 API；`type.d.ts` — 核心类型 `RemoteConfig`/`ToolConfig`/`SiteConfig`/`ImageFilter`/`SiteAdapter`/`ExtractedImage`。
- `components/Overlaybuttonv2.ts` — `OverlayButtonManager`：原生 DOM + Shadow DOM 注入的三按钮悬浮组（快捷工具 + checkbox 多选 + 菜单），避免污染宿主页面样式；通过 `bulkpic:*` `CustomEvent` 与 content script 通信。

### 消息协议（background 为 Router）

| type | 方向 | 用途 |
|---|---|---|
| `SAVE_BLOB_SESSION` / `SAVE_BULK_SESSION` | content/sidebar → background | base64 数组转 Blob 存入 IDB，返回 `sid` |
| `FETCH_IMAGE_PROXY` | content → background | 代理 fetch（防盗链/Referer）；小图返回 dataUrl，大图返回 sid |
| `GET_BLOB_SESSION` / `DELETE_SESSION` | content → background | 读取（转 base64Array）/删除 session |
| `OPEN_IMPORT_URL` / `OPEN_BULK_IMPORT` | → background | 构建跳转 URL 并开新标签页 |
| `FORWARD_TO_SIDEBAR` | content → background → sidebar | 转发 `SELECTION_CHANGE` 等 |
| `OPEN_SIDEBAR` | popup/content → background | `chrome.sidePanel.open` |
| `SHOW_EXIF_PANEL` | background → content | 右键菜单触发 EXIF 体检 |
| `EXTRACT_ALL_IMAGES` | popup → content | 全页提取 |
| `FETCH_IMAGE_FOR_SIDEBAR` | sidebar → content | 签名 CDN 图片必须在页面上下文 fetch |
| `DESELECT_IMAGE` / `CLEAR_SELECTION` / `GET_SELECTION` | sidebar → content | 选中状态同步 |

Chrome 消息不能直接传 Blob，跨上下文统一用 base64（`utils/index.ts` 的 `arrayBufferToBase64`/`base64ToArrayBuffer`，background.ts 内也有一份内联实现）。

### 图片传输策略

`≤5 张且 URL 总长 ≤2000` → URL 参数直传；否则 → IndexedDB `sessionId` 中转（主站 `/import` 通过 `window.postMessage` 的 `SESSION_READY`/`PAGE_READY` 握手取回 Blob）。

## 关键约定

1. Overlay 按钮不使用 Vue，用原生 DOM + Shadow DOM 隔离样式。
2. 签名 CDN 图片（byteimg.com 等）必须在 content script 的页面上下文用 `fetchWithPageContext` 抓取，**不能**走 background 代理。
3. 日志统一 `createLogger('模块名')`；统计统一 `track()`，失败不影响主流程。
4. EXIF 零依赖手动解析二进制，图片不离开客户端。
5. 配置唯一来源是根目录 `menu-config.json`（`utils/config.ts` 导出为 `DEFAULT_CONFIG`），不读远程；session TTL 30 分钟，后台每 15 分钟清理。
6. 修改 `utils/` 或 `components/` 的导出会影响全局类型，确认 `pnpm compile` 通过。

## 环境变量（.env.local / .env.production）

| 变量 | 用途 | 本地默认 |
|---|---|---|
| `WXT_BRIDGE_BULKPICTOOLS_URL` | 主站地址 | `http://localhost:3000`（生产 `https://bulkpictools.com`） |
| `WXT_BRIDGE_UMAMI_WEBSITE_ID` | Umami 统计 ID | 空 |
| `WXT_BRIDGE_UMAMI_OPEN` | 启用统计 | `false` |
| `WXT_CONSOLE_LOG` | 日志开关 | 本地 `true` / 生产 `false` |

`.env.production` 与 `web-ext.config.ts` 均在 `.gitignore` 中；`public/menu-config.local.json` 仅为历史本地测试文件，插件已不再读取远程配置。
