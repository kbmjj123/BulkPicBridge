<template>
  <div 
    class="w-[380px] min-h-[200px] 
           bg-[#0f0e0c] text-[#f5f5f4]
           transition-colors"
  >
    <!-- 头部品牌区 -->
    <header class="flex items-center justify-between px-4 py-3.5 border-b border-[rgba(255,255,255,0.06)]">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 bg-[#4f46e5] rounded-[6px] flex items-center justify-center text-white flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-4.5 h-4.5">
            <path d="M4 16L8.586 11.414a2 2 0 0 1 2.828 0L16 16m-2-2l1.586-1.586a2 2 0 0 1 2.828 0L20 14m-6-6h.01M6 20h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <div class="text-sm font-bold leading-tight">{{ t('popup.brandName') }}</div>
          <div class="text-xs text-[#78716c] leading-tight">{{ t('popup.brandTagline') }}</div>
        </div>
      </div>
      <div class="flex items-center gap-1.5">
        <button
          class="text-xs text-[#a8a29e] px-2 py-1 rounded-[6px] border border-[rgba(255,255,255,0.08)] hover:text-[#f5f5f4] hover:bg-[rgba(255,255,255,0.04)] transition-all"
          @click="openIntro"
        >
          {{ t('popup.intro') }}
        </button>
        <a href="https://bulkpictools.com" target="_blank" 
          class="text-xs text-[#818cf8] px-2 py-1 rounded-[6px] border border-[rgba(79,70,229,0.25)] hover:bg-[rgba(79,70,229,0.10)] transition-all">
          {{ t('popup.openSite') }} ↗
        </a>
      </div>
    </header>

    <!-- 状态指示器 -->
    <div class="flex items-center gap-1.5 px-4 py-2 bg-[#1c1917] border-b border-[rgba(255,255,255,0.06)]">
      <div class="w-1.5 h-1.5 rounded-full flex-shrink-0"
        :class="isActive ? 'bg-green-500 shadow-green-500/50 shadow-sm' : 'bg-[#78716c]'"></div>
      <span class="text-xs text-[#a8a29e]">
        {{ isActive ? t('popup.statusActive', [currentPlatform]) : t('popup.statusInactive') }}
      </span>
    </div>

    <!-- 核心操作区 -->
    <div class="p-2.5 flex flex-col gap-1.5">
      <!-- 操作 1：提取本页所有图片 -->
      <button class="flex items-center gap-3 p-3 bg-[#1c1917] border border-[rgba(255,255,255,0.06)] rounded-[8px] hover:bg-[#292524] hover:border-[rgba(255,255,255,0.10)] hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed w-full text-left"
        :class="isExtracting ? '' : 'group'"
        @click="extractAllImages" :disabled="isExtracting">
        <div class="w-8 h-8 bg-[rgba(79,70,229,0.12)] rounded-[6px] flex items-center justify-center text-[#6366f1] flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4">
            <path d="M4 6h16M4 12h16M4 18h7"/>
            <rect x="14" y="14" width="8" height="8" rx="1"/>
          </svg>
        </div>
        <div class="flex-1">
          <div class="text-sm font-semibold leading-tight">{{ t('popup.extractImages') }}</div>
          <div class="text-xs text-[#a8a29e] mt-0.5 leading-tight">{{ t('popup.extractDesc') }}</div>
        </div>
        <div class="text-[#78716c] flex-shrink-0">
          <svg v-if="!isExtracting" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4">
            <path d="M9 18l6-6-6-6"/>
          </svg>
          <div v-else class="w-4 h-4 border-2 border-[rgba(79,70,229,0.30)] border-t-[#6366f1] rounded-full animate-spin"></div>
        </div>
      </button>
    </div>

    <!-- 图片预览区 -->
    <transition name="slide">
      <div v-if="extractedImages.length > 0" class="px-3 pb-2">
        <div class="flex items-center justify-between text-xs text-[#a8a29e] pt-1 mb-2">
          <span>{{ t('popup.foundImages', [extractedImages.length]) }}</span>
          <button class="text-xs text-[#818cf8] bg-none border-none cursor-pointer p-0 disabled:opacity-50 disabled:cursor-not-allowed" :disabled="isSending" @click="sendAllImages">
            {{ isSending ? t('popup.sending') : (t('popup.sendAll') + ' ↗') }}
          </button>
        </div>
        <div class="grid grid-cols-5 gap-1">
          <div
            v-for="(img, i) in extractedImages.slice(0, 9)"
            :key="i"
            class="aspect-square rounded-[4px] overflow-hidden cursor-pointer relative border-2 border-transparent transition-colors"
            :class="selectedImages.has(i) ? 'border-[#4f46e5]' : ''"
            @click="toggleSelect(i)"
          >
            <img :src="img.thumbnail" :alt="`Image ${i + 1}`" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-[#4f46e5]/60 flex items-center justify-center text-white text-lg opacity-0 transition-opacity"
              :class="selectedImages.has(i) ? 'opacity-100' : ''">✓</div>
          </div>
          <div v-if="extractedImages.length > 9" class="aspect-square rounded-[4px] bg-[#1c1917] flex items-center justify-center text-xs text-[#78716c]">
            +{{ extractedImages.length - 9 }}
          </div>
        </div>
        <button
          v-if="selectedImages.size > 0"
          class="w-full mt-2 py-2 bg-[#4f46e5] hover:bg-[#6366f1] text-white font-semibold rounded-[6px] text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="isSending"
          @click="sendSelectedImages"
        >
          <span v-if="!isSending">{{ t('popup.sendSelected', [selectedImages.size]) }} ↗</span>
          <span v-else class="flex items-center justify-center gap-2">
            <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block"></span>
            {{ t('popup.sending') }}
          </span>
        </button>
      </div>
    </transition>

    <!-- 常用工具 -->
    <div class="px-3 pb-2">
      <div class="flex items-center justify-between text-xs text-[#a8a29e] pt-1 mb-2">
        <span>{{ t('popup.favoriteTools') }}</span>
        <button
          class="text-xs text-[#818cf8] bg-none border-none cursor-pointer p-0"
          @click="showToolPicker = !showToolPicker"
        >
          {{ showToolPicker ? t('popup.done') : t('popup.chooseTools') }}
        </button>
      </div>

      <div v-if="favoriteTools.length > 0" class="flex flex-wrap gap-1.5">
        <button
          v-for="tool in favoriteTools"
          :key="tool.slug"
          class="px-2 py-1 rounded-[5px] text-xs bg-[rgba(79,70,229,0.12)] text-[#a5b4fc] border border-[rgba(79,70,229,0.25)] hover:bg-[rgba(79,70,229,0.22)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="extractedImages.length === 0 || isSending"
          :title="extractedImages.length === 0 ? t('popup.noImagesHint') : toolLabel(tool)"
          @click="sendWithTool(tool.slug)"
        >
          {{ toolLabel(tool) }}
        </button>
      </div>
      <div v-else class="text-[11px] text-[#78716c]">
        {{ t('popup.noFavorites') }}
      </div>

      <!-- 工具选择器 -->
      <div v-if="showToolPicker" class="mt-2 border border-[rgba(255,255,255,0.06)] rounded-[8px] bg-[#1c1917] p-2">
        <input
          v-model="toolSearch"
          type="text"
          :placeholder="t('popup.searchTools')"
          class="w-full mb-2 px-2 py-1.5 rounded-[5px] bg-[#0f0e0c] border border-[rgba(255,255,255,0.08)] text-xs text-[#f5f5f4] outline-none focus:border-[#6366f1]"
        />
        <div class="max-h-[260px] overflow-y-auto flex flex-col gap-0.5">
          <button
            v-for="tool in filteredTools"
            :key="tool.slug"
            class="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-[5px] text-xs hover:bg-[#292524] transition-colors"
            @click="onToggleFavorite(tool.slug)"
          >
            <span
              class="w-3.5 h-3.5 rounded-[3px] border flex-shrink-0 flex items-center justify-center text-[10px]"
              :class="favoriteSlugs.includes(tool.slug) ? 'bg-[#4f46e5] border-[#4f46e5] text-white' : 'border-[#52525b] text-transparent'"
            >✓</span>
            <span class="flex-1 truncate" :class="favoriteSlugs.includes(tool.slug) ? 'text-[#f5f5f4]' : 'text-[#a8a29e]'">
              {{ toolLabel(tool) }}
            </span>
          </button>
          <div v-if="filteredTools.length === 0" class="text-[11px] text-[#78716c] py-2 text-center">
            {{ t('popup.noToolsFound') }}
          </div>
        </div>
        <div class="text-[10px] text-[#78716c] mt-2 pt-1.5 border-t border-[rgba(255,255,255,0.06)]">
          {{ t('popup.selectedCount', [favoriteSlugs.length]) }}
        </div>
      </div>
    </div>

    <!-- 隐私说明 -->
    <div class="flex items-center gap-1.5 px-4 py-2 text-[10px] text-[#78716c] border-t border-[rgba(255,255,255,0.06)]">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3 h-3 flex-shrink-0 text-[#78716c]">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
			<a 
				href="https://bulkpictools.com/privacy" 
				target="_blank" 
				class="hover:text-[#818cf8] transition-colors"
			>
				<span>{{ t('popup.privacyNote') }}</span>
			</a>
    </div>

    <!-- 支持/赞赏 -->
    <div class="px-4 pb-2.5 text-center">
      <a :href="KO_FI_URL" target="_blank" rel="noopener" @click="onKofi"
        class="text-[11px] text-[#d97757] hover:underline">
        ☕ {{ t('popup.support') }}
      </a>
    </div>

    <!-- 中文用户：微信 / 支付宝二维码 -->
    <div v-if="showQrModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60" @click.self="closeQr">
      <div class="relative w-[320px] max-w-[calc(100vw-32px)] rounded-[16px] bg-[#1e293b] text-[#e2e8f0] p-5 shadow-2xl text-center">
        <button type="button" aria-label="关闭" @click="closeQr"
          class="absolute top-2 right-2 text-[#94a3b8] text-xl leading-none px-1.5 py-0.5 rounded-md hover:bg-white/10 hover:text-[#cbd5e1]">×</button>
        <p class="text-sm font-bold">{{ t('popup.qrTitle') }}</p>
        <p class="text-[11px] text-[#94a3b8] mt-1 mb-4">{{ t('popup.qrSub') }}</p>
        <div class="flex gap-4 justify-center">
          <div v-if="wechatDataUrl" class="flex flex-col items-center gap-2">
            <img v-if="!qrErrorW" :src="wechatDataUrl" :alt="t('popup.wechat')" @error="qrErrorW = true"
              class="w-[132px] h-[132px] rounded-[10px] border border-[#334155] bg-white object-contain" />
            <span class="text-xs font-semibold">{{ t('popup.wechat') }}</span>
          </div>
          <div v-if="alipayDataUrl" class="flex flex-col items-center gap-2">
            <img v-if="!qrErrorA" :src="alipayDataUrl" :alt="t('popup.alipay')" @error="qrErrorA = true"
              class="w-[132px] h-[132px] rounded-[10px] border border-[#334155] bg-white object-contain" />
            <span class="text-xs font-semibold">{{ t('popup.alipay') }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { i18n } from '#i18n';
import wechatDataUrl from '../../public/qr/wechat-pay.png?inline';
import alipayDataUrl from '../../public/qr/alipay.png?inline';
const logger = createLogger('App')
const { t } = i18n;


// ── 状态 ──────────────────────────────────────────────────
const isActive = ref(false);
const currentPlatform = ref('');
const isExtracting = ref(false);
const isSending = ref(false);


interface ExtractedImage {
  url: string;
  thumbnail: string;
  width: number;
  height: number;
}

const extractedImages = ref<ExtractedImage[]>([]);
const selectedImages = ref(new Set<number>());

// ── 常用工具 ──────────────────────────────────────────────
const allTools = ref<ToolConfig[]>([]);
const favoriteSlugs = ref<string[]>([]);
const showToolPicker = ref(false);
const toolSearch = ref('');
const toolLang = (navigator.language || 'en').split('-')[0];

const favoriteTools = computed(() =>
  allTools.value.filter(tool => favoriteSlugs.value.includes(tool.slug))
);

const filteredTools = computed(() => {
  const q = toolSearch.value.trim().toLowerCase();
  if (!q) return allTools.value;
  return allTools.value.filter(tool =>
    tool.slug.includes(q) ||
    (tool.label.zh ?? '').includes(q) ||
    (tool.label.en ?? '').includes(q)
  );
});

function toolLabel(tool: ToolConfig): string {
  return getToolLabel(tool, toolLang);
}

async function onToggleFavorite(slug: string) {
  favoriteSlugs.value = await toggleFavoriteSlug(slug);
}

/** 用指定工具发送当前图片（优先选中的图片） */
function sendWithTool(slug: string) {
  const urls = selectedImages.value.size > 0
    ? Array.from(selectedImages.value).map(i => extractedImages.value[i].url)
    : extractedImages.value.map(img => img.url);
  sendImages(urls, slug);
}

// ── 初始化 ────────────────────────────────────────────────
onMounted(async () => {
  const config = await getConfig();
  allTools.value = config.tools
    .filter(tool => tool.enabled !== false)
    .sort((a, b) => a.order - b.order);
  favoriteSlugs.value = await getFavoriteSlugs();

  // 获取当前 Tab 信息
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab?.url) {
    try {
      const hostname = new URL(tab.url).hostname;
      const adapter = getAdapter(hostname);
      if (adapter.name !== 'Generic') {
        isActive.value = true;
        currentPlatform.value = adapter.name;
      }

    } catch {
      // 忽略解析错误
    }
  }
});

// ── 支持/赞赏 ────────────────────────────────────────────
const KO_FI_URL = 'https://ko-fi.com/kbmjj123';
const showQr = (browser.i18n.getUILanguage() || 'en').split('-')[0] === 'zh';
const showQrModal = ref(false);
const qrErrorW = ref(false);
const qrErrorA = ref(false);

function onKofi(e: Event) {
  if (showQr) {
    e.preventDefault();
    showQrModal.value = true;
  }
}

function closeQr() {
  showQrModal.value = false;
}

// ── 操作函数 ──────────────────────────────────────────────

function openIntro() {
  chrome.runtime.openOptionsPage();
}

/**
 * 提取当前页面所有图片
 */
async function extractAllImages() {
  isExtracting.value = true;
  extractedImages.value = [];
  selectedImages.value = new Set();

  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    // 向 content script 发送提取命令
    const response = await browser.tabs.sendMessage(tab.id, {
      type: 'EXTRACT_ALL_IMAGES',
    });
		console.info(response)

    if (response?.images) {
      extractedImages.value = response.images;
			logger.info('[Popup] Extracted images:', response.images);
    }
  } catch (err) {
    logger.error('[Popup] Extract error:', err);
  } finally {
    isExtracting.value = false;
  }
}


/**
 * 切换图片选中状态
 */
function toggleSelect(index: number) {
  const newSet = new Set(selectedImages.value);
  if (newSet.has(index)) {
    newSet.delete(index);
  } else {
    newSet.add(index);
  }
  selectedImages.value = newSet;
}

/**
 * 发送所有提取的图片
 */
function sendAllImages() {
	console.info(extractedImages.value)
  const urls = extractedImages.value.map(img => img.url);
  sendImages(urls);
}

/**
 * 发送选中的图片
 */
function sendSelectedImages() {
  const urls = Array.from(selectedImages.value).map(
    i => extractedImages.value[i].url
  );
  sendImages(urls);
}

async function sendImages(urls: string[], preset?: string) {
  if (urls.length === 0 || isSending.value) return;
  isSending.value = true;
  try {
    // 通过 background 处理大批量
    await browser.runtime.sendMessage({
      type: 'OPEN_BULK_IMPORT',
      urls,
      preset,
    });
    window.close();
  } catch (err) {
    logger.error('[Popup] 发送失败:', err);
    isSending.value = false;
  }
}
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif;
  width: 380px;
  background: #0f0e0c;
  color: #f5f5f4;
  -webkit-font-smoothing: antialiased;
}

.popup {
  width: 380px;
  min-height: 200px;
  background: #0f0e0c;
  padding-bottom: 8px;
}

/* ── Header ── */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: #4f46e5;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.logo-icon svg {
  width: 18px;
  height: 18px;
}

.brand-name {
  font-size: 15px;
  font-weight: 700;
  color: #f5f5f4;
  line-height: 1.2;
}

.brand-tagline {
  font-size: 11px;
  color: #78716c;
  line-height: 1.2;
}

.site-link {
  font-size: 12px;
  color: #818cf8;
  text-decoration: none;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid rgba(79, 70, 229, 0.25);
  transition: all 0.15s;
}

.site-link:hover {
  background: rgba(79, 70, 229, 0.10);
}

/* ── Status Bar ── */
.status-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #1c1917;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}
.status-dot.active { background: #22c55e; box-shadow: 0 0 6px #22c55e88; }
.status-dot.inactive { background: #78716c; }

.status-text {
  font-size: 12px;
  color: #a8a29e;
}

/* ── Actions ── */
.actions {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #1c1917;
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  width: 100%;
  text-align: left;
  color: inherit;
  font-family: inherit;
  min-height: 56px;
}

.action-btn:hover:not(:disabled) {
  background: #292524;
  border-color: rgba(255,255,255,0.10);
  transform: translateY(-1px);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.primary {
  background: rgba(79, 70, 229, 0.10);
  border-color: rgba(79, 70, 229, 0.25);
}

.action-btn.primary:hover:not(:disabled) {
  background: rgba(79, 70, 229, 0.18);
}

.btn-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: rgba(79, 70, 229, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6366f1;
  flex-shrink: 0;
}
.btn-icon svg { width: 16px; height: 16px; }

.btn-icon.teal,
.btn-icon.purple {
  background: rgba(79, 70, 229, 0.12);
  color: #6366f1;
}

.btn-content {
  flex: 1;
}

.btn-title {
  font-size: 13px;
  font-weight: 600;
  color: #f5f5f4;
  line-height: 1.3;
}

.btn-desc {
  font-size: 11px;
  color: #a8a29e;
  margin-top: 1px;
  line-height: 1.3;
}

.btn-arrow {
  color: #78716c;
  flex-shrink: 0;
}
.btn-arrow svg { width: 16px; height: 16px; }

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(79, 70, 229, 0.30);
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── Image List ── */
.image-list {
  padding: 0 12px 8px;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #a8a29e;
  margin-bottom: 8px;
  padding-top: 4px;
}

.send-all-btn {
  font-size: 12px;
  color: #818cf8;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  padding: 0;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
}

.image-thumb {
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  border: 2px solid transparent;
  transition: border-color 0.15s;
}

.image-thumb.selected {
  border-color: #4f46e5;
}

.image-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-check {
  position: absolute;
  inset: 0;
  background: rgba(79, 70, 229, 0.60);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
  opacity: 0;
  transition: opacity 0.15s;
}

.image-thumb.selected .thumb-check {
  opacity: 1;
}

.image-more {
  aspect-ratio: 1;
  border-radius: 4px;
  background: #1c1917;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #78716c;
}

.send-selected-btn {
  width: 100%;
  margin-top: 8px;
  padding: 9px;
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s;
}

.send-selected-btn:hover {
  background: #6366f1;
}

/* ── Slide Transition ── */
.slide-enter-active, .slide-leave-active {
  transition: all 0.2s ease;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ── Privacy Note ── */
.privacy-note {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 11px;
  color: #78716c;
  border-top: 1px solid rgba(255,255,255,0.06);
}

.privacy-note svg {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  color: #78716c;
}
</style>