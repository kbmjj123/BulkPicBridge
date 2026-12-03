# 截图与应用市场素材

`public/screenshots/` 下共 27 张图，覆盖 9 种语言 × 3 个场景（popup / sidebar / overlay），均为**真实 Chromium 渲染的扩展界面截图**，不再是示意图。素材于 2026-12-02 更新。截图以 WebP 格式打包（由原始 PNG 经 `cwebp -q 80` 转换，总体积约 7.9MB → 1.1MB），以控制扩展包体积；应用市场上传仍使用 `store-assets/` 下的 PNG。

- `en` / `zh-CN`：由 Chromium 加载扩展后真实交互抓取（见下方步骤）。
- `zh-TW` / `ja` / `de` / `es` / `id` / `hi` / `fr`：用同样的 Chromium 渲染真实扩展页面，文案与工具标签先固定为对应语言，再注入示例图片/工具节点后截取；悬浮菜单为真实悬停点击所得。

## 扩展内介绍页截图

由 `entrypoints/options/App.vue` 按浏览器界面语言自动选择：

每个语言 `lang` 都有三张：

| 文件 | 内容 |
|---|---|
| `public/screenshots/popup-<lang>.webp` | Popup：已提取 9 张图片 + 常用工具 |
| `public/screenshots/sidebar-<lang>.webp` | Side Panel：6 张已选图片 + 工具 + 发送按钮 |
| `public/screenshots/overlay-<lang>.webp` | 悬浮按钮 + 展开菜单 |

`lang` 取值：`en / zh-CN / zh-TW / ja / de / es / id / hi / fr`。介绍页按 `browser.i18n.getUILanguage()` 自动选择对应版本。

## 应用市场素材

`store-assets/<语言>/` 共 9 种语言，每种语言都有 3 张 1280×800 商店截图；其中 `en` / `zh-CN` 额外有 3 张宣传图。**均不打包进插件**，仅用于上传商店：

| 文件 | 用途 | 尺寸 |
|---|---|---|
| `screenshot-1-popup.png` | 商店截图 1：全页提取 | 1280×800 |
| `screenshot-2-sidebar.png` | 商店截图 2：侧栏批量处理 | 1280×800 |
| `screenshot-3-overlay.png` | 商店截图 3：悬浮菜单 | 1280×800 |
| `promo-small-440x280.png` | Chrome/Edge 小宣传图 | 440×280 |
| `promo-large-920x680.png` | Chrome/Edge 大宣传图 | 920×680 |
| `promo-marquee-1400x560.png` | Chrome/Edge 顶部横幅 | 1400×560 |

Chrome Web Store / Edge 官方推荐截图尺寸为 1280×800（16:10），最多上传 5 张；上述 3 张均符合。AMO（Firefox）接受 1280×800 或 640×400，同样可用；宣传图非必需。

## 商店文案

`store-assets/<语言>/` 下每个语言目录还有 3 个纯文本文案文件，直接复制粘贴到各商店后台对应栏位：

| 文件 | 用途 | 限制 |
|---|---|---|
| `short-description.txt` | 简短描述 / Summary（搜索结果中显示） | ≤132 字符 |
| `description.txt` | 详细描述 / Description（商店详情页） | ≤16384 字符 |
| `whats-new.txt` | 版本更新说明 | ≤500 字符 |

覆盖 9 种语言：`en / zh-CN / zh-TW / ja / de / es / id / hi / fr`。文案内容涵盖悬浮操作、批量提取、侧栏、常用工具、EXIF 隐私体检、57 个工具、站点适配、隐私说明与权限说明，各语言独立撰写，均通过字符数校验（用 Python `len()` 统计真实字符数，勿用 `wc -m`——后者在非 UTF-8 locale 下按字节计，中文/日文/印地文会虚高）。

## 重新截取扩展内截图

1. 构建并加载扩展：

   ```bash
   nvm use && pnpm build
   ```

   在 Chromium 中打开 `chrome://extensions` → 开启开发者模式 → 加载已解压的扩展程序，选择 `.output/chrome-mv3`。
   注意：Google Chrome 稳定版从 137 起忽略 `--load-extension`，命令行自动化加载扩展需使用 Chromium 或 Chrome for Testing。

2. 准备演示页：把 9 张 ≥200×200 的图片放到本地页面（悬浮按钮与提取功能都依赖这个尺寸阈值）。本仓库截图中使用的演示页位于 `/tmp/bpw-demo/`，可自行重建：

   ```html
   <main style="display:grid;grid-template-columns:repeat(3,420px);gap:22px">
     <img src="img/1.jpg" style="width:420px;height:420px"> ...
   </main>
   ```

   用 `python3 -m http.server 8080 --directory <目录>` 启动。

3. 交互与截图：
   - **Popup**：点扩展图标打开弹窗 → 点「提取本页所有图片」→ 等待缩略图出现 → 截取弹窗根节点。
   - **Side Panel**：鼠标悬停大图 → 点击三按钮中间的 ☐ 依次选中 2–3 张 → 侧栏自动打开并显示已选图片 → 截取侧栏页面。
   - **Overlay**：悬停大图 → 点击 ⋮ 展开菜单 → 框选「图片 + 三按钮 + 菜单」区域。

4. 中英文分别截取：界面文案跟随 `browser.i18n.getUILanguage()`；演示机若固定为中文，可在临时副本中把 `en/messages.json` 覆盖到 `zh_CN/messages.json` 来渲染英文界面（仅用于截图，不改仓库配置）。

5. 覆盖 `public/screenshots/` 同名文件后重新 `pnpm build`。

### 批量生成其余七种语言（2026-12-02 做法）

`zh-TW / ja / de / es / id / hi / fr` 共 21 张由自动化脚本生成，要点：

1. 使用 Playwright 1.49 自带的 Chromium（本机 Chrome 稳定版会忽略 `--load-extension`；Playwright 1.65 又不支持 macOS 12）。
2. 每种语言复制一份 `.output/chrome-mv3` 到临时目录：
   - 把 `_locales/<lang>/messages.json` 覆盖到 `_locales/zh_CN/messages.json`（该环境 Chrome 实际取 zh_CN 词条）。
   - 把 bundle 里 `xxx.i18n.getUILanguage()` 替换为固定语言码，让 `getToolLang()` 取到对应工具标签。
3. 加载临时扩展后：
   - **Overlay**：在演示页真实悬停 + 点击 ⋮，截取图片与菜单区域。
   - **Popup / Side Panel**：作为扩展标签页打开，向真实页面注入与模板同款的图片/工具节点（Vue 的 `v-if` 节点在未提取状态下不存在），再截取页面根节点。
4. 覆盖 `public/screenshots/` 同名文件后重新 `pnpm build`。

## 注意事项

- 截图中的文字必须与语言对应：中文图不要出现英文按钮文案，反之亦然。
- 不要在截图里包含个人信息、Cookie、登录态或私有图片。
- 商店素材由真实 UI 截图拼版而成，背景照片来自公开占位图（picsum.photos），不含用户数据。
