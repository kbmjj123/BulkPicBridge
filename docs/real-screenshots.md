# 截图与应用市场素材

`public/screenshots/` 下的 6 张图均为**真实浏览器截图**（Chromium 加载构建产物后实际交互抓取），不再是示意图。素材于 2026-12-02 更新。

## 扩展内介绍页截图

由 `entrypoints/options/App.vue` 按浏览器界面语言自动选择：

| 文件 | 内容 | 尺寸 |
|---|---|---|
| `public/screenshots/popup-en.png` | 英文 Popup：已提取 9 张图片 + 常用工具 | 约 760×900 |
| `public/screenshots/popup-zh-CN.png` | 中文 Popup，同上 | 约 760×900 |
| `public/screenshots/sidebar-en.png` | 英文 Side Panel：3 张已选图片 + 工具 | 约 840×780 |
| `public/screenshots/sidebar-zh-CN.png` | 中文 Side Panel，同上 | 约 840×780 |
| `public/screenshots/overlay-en.png` | 英文悬浮按钮 + 展开菜单 | 约 1040×1040 |
| `public/screenshots/overlay-zh-CN.png` | 中文悬浮菜单，同上 | 约 1040×1040 |

## 应用市场素材

`store-assets/{en,zh-CN}/` 各 6 个文件，**不打包进插件**，仅用于上传商店：

| 文件 | 用途 | 尺寸 |
|---|---|---|
| `screenshot-1-popup.png` | 商店截图 1：全页提取 | 1280×720 |
| `screenshot-2-sidebar.png` | 商店截图 2：侧栏批量处理 | 1280×720 |
| `screenshot-3-overlay.png` | 商店截图 3：悬浮菜单 | 1280×720 |
| `promo-small-440x280.png` | Chrome/Edge 小宣传图 | 440×280 |
| `promo-large-920x680.png` | Chrome/Edge 大宣传图 | 920×680 |
| `promo-marquee-1400x560.png` | Chrome/Edge 顶部横幅 | 1400×560 |

Chrome Web Store 最多上传 5 张截图，建议使用上述 3 张 1280×720 图；AMO（Firefox）同样接受这些截图，宣传图非必需。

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

## 注意事项

- 截图中的文字必须与语言对应：中文图不要出现英文按钮文案，反之亦然。
- 不要在截图里包含个人信息、Cookie、登录态或私有图片。
- 商店素材由真实 UI 截图拼版而成，背景照片来自公开占位图（picsum.photos），不含用户数据。
