# 如何替换为真实浏览器截图

`public/screenshots/` 下目前的 6 张图是用 Playwright 渲染的 UI 示意图，不是真实浏览器抓图。本文件记录如何自行截取真实截图并替换。

## 目标文件

| 文件 | 内容 | 建议尺寸 |
|---|---|---|
| `public/screenshots/popup-en.png` | 英文 Popup：已提取图片 + 常用工具 | 380px 宽 |
| `public/screenshots/popup-zh-CN.png` | 中文 Popup，同上 | 380px 宽 |
| `public/screenshots/sidebar-en.png` | 英文 Side Panel：已选图片 + 工具 | 420px 宽 |
| `public/screenshots/sidebar-zh-CN.png` | 中文 Side Panel，同上 | 420px 宽 |
| `public/screenshots/overlay-en.png` | 英文悬浮三按钮 + 展开的菜单 | 440px 左右宽 |
| `public/screenshots/overlay-zh-CN.png` | 中文悬浮菜单，同上 | 440px 左右宽 |

## 1. 构建并加载扩展

```bash
cd /Users/kbmjj123/Desktop/fullstack/BulkPicBridge
pnpm build
```

产物在 `.output/chrome-mv3`。在 Chrome 中：

1. 打开 `chrome://extensions`。
2. 开启右上角的「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择 `.output/chrome-mv3`。

## 2. 准备一张适合演示的页面

内容脚本只在图片显示尺寸 ≥ 200×200 时注入悬浮按钮（`utils/config.ts` 的 `imageFilter`）。建议用本地演示页保证效果稳定：

```bash
mkdir -p /tmp/bpt-demo
cat > /tmp/bpt-demo/index.html <<'EOF'
<!doctype html>
<html><body style="margin:0;background:#171514;display:flex;gap:24px;padding:24px">
  <img src="https://picsum.photos/seed/a/600/600" style="width:420px;height:420px;border-radius:10px">
  <img src="https://picsum.photos/seed/b/600/600" style="width:420px;height:420px;border-radius:10px">
</body></html>
EOF
python3 -m http.server 8080 --directory /tmp/bpt-demo
```

然后访问 `http://localhost:8080`。也可以直接用 Unsplash / Pinterest 等图片较大的页面（这些站点已在 `menu-config.json` 的 `sites` 中）。

## 3. 切换扩展语言

介绍页和截图文案跟随浏览器 UI 语言（`browser.i18n.getUILanguage()`）：

- 中文：`chrome://settings/languages` → 把「中文（简体）」移到首位 → 重启 Chrome。
- 英文：把 `English` 移到首位 → 重启 Chrome。

切换后建议到 `chrome://extensions` 对扩展点一次「重新加载」。

## 4. 截图步骤

### Popup

1. 在演示页点击工具栏中的扩展图标，打开 Popup。
2. 点「提取本页所有图片」，等缩略图区域出现图片。
3. 如果「常用工具」为空，点「选择工具」勾选 2-3 个常用工具。
4. 截图：
   - 方式 A（推荐）：在 Popup 上右键 → 检查 → 在 Elements 面板选中 `#app > div` → 右键 → `Capture node screenshot`。
   - 方式 B：macOS `Shift+Command+4` 手动框选 Popup。
5. 分别保存为 `popup-en.png` / `popup-zh-CN.png`。

### Side Panel

1. 回到演示页，把鼠标悬停在大图上，出现悬浮按钮组。
2. 点击中间的 ☐ 按钮选中图片 —— 侧栏会自动打开（`content.ts` 的 `bulkpic:selectionChange` 会触发 `OPEN_SIDEBAR`）。
3. 选中 2-3 张图，确认工具按钮和常用工具分组都已显示。
4. 在 Side Panel 上右键 → 检查 → 选中 `#app` → `Capture node screenshot`。
5. 保存为 `sidebar-en.png` / `sidebar-zh-CN.png`。

### 悬浮菜单

1. 鼠标悬停在大图上，等待三按钮出现。
2. 点击 ⋮ 打开下拉菜单，让菜单保持展开状态。
3. macOS `Shift+Command+4` 框选「图片 + 三按钮 + 菜单」区域；或在 DevTools 中选中 `div[data-bulkpic-host]` 的 shadow DOM 内容截图。
4. 保存为 `overlay-en.png` / `overlay-zh-CN.png`。

## 5. 替换与验证

1. 用上述 6 张真实截图覆盖 `public/screenshots/` 下的同名文件。
2. 重新构建：

   ```bash
   pnpm build
   ```

3. 在 Popup 点「介绍」打开介绍页，确认截图按当前浏览器语言正确显示。
4. 提交变更：`git add public/screenshots && git commit -m "docs: 替换介绍页截图为真实浏览器截图"`。

## 注意事项

- 截图里的文字必须与语言对应：中文图不要出现英文按钮文案，反之亦然。
- 不要在截图里包含个人信息、Cookie、登录态或私有图片。
- 建议保持 2x 设备像素比（Retina）截图，在介绍页中更清晰。
- 如果换图后介绍页仍显示旧图，强制刷新 `chrome://extensions` 中的扩展并重新打开介绍页。
