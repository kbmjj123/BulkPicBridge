<template>
  <div class="min-h-screen bg-[#0f0e0c] text-[#f5f5f4]">
    <header class="border-b border-white/5">
      <div class="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 bg-[#4f46e5] rounded-[6px] flex items-center justify-center font-bold text-white">B</div>
          <span class="font-bold text-sm">BulkPic Bridge</span>
        </div>
        <a :href="mainSite" target="_blank"
          class="text-xs text-[#818cf8] px-3 py-1.5 rounded-[6px] border border-[rgba(79,70,229,0.25)] hover:bg-[rgba(79,70,229,0.10)] transition-colors">
          {{ t('intro.openSite') }} ↗
        </a>
      </div>
    </header>

    <main class="max-w-5xl mx-auto px-6 py-14">
      <section class="text-center">
        <span class="inline-block text-[11px] tracking-wider text-[#818cf8] bg-[rgba(79,70,229,0.10)] border border-[rgba(79,70,229,0.25)] rounded-full px-3 py-1">
          {{ t('intro.badge') }}
        </span>
        <h1 class="text-3xl md:text-4xl font-bold mt-5">{{ t('intro.title') }}</h1>
        <p class="text-[#a8a29e] mt-4 max-w-2xl mx-auto leading-relaxed">{{ t('intro.subtitle') }}</p>
        <a :href="mainSite" target="_blank"
          class="inline-flex items-center gap-2 mt-7 px-5 py-2.5 bg-[#4f46e5] hover:bg-[#6366f1] text-white rounded-[6px] text-sm font-semibold transition-colors">
          {{ t('intro.openSite') }} ↗
        </a>
      </section>

      <section class="grid md:grid-cols-3 gap-4 mt-16">
        <div v-for="f in features" :key="f.title"
          class="bg-[#1c1917] border border-white/5 rounded-[10px] p-5">
          <div class="w-9 h-9 rounded-[6px] bg-[rgba(79,70,229,0.12)] flex items-center justify-center text-lg">{{ f.icon }}</div>
          <h3 class="text-sm font-semibold mt-3">{{ f.title }}</h3>
          <p class="text-xs text-[#a8a29e] mt-2 leading-relaxed">{{ f.desc }}</p>
        </div>
      </section>

      <section class="mt-16">
        <h2 class="text-xl font-semibold">{{ t('intro.screenshotsTitle') }}</h2>
        <p class="text-sm text-[#78716c] mt-1">{{ t('intro.screenshotsDesc') }}</p>
        <div class="grid md:grid-cols-2 gap-6 mt-6">
          <figure v-for="s in shots" :key="s.src">
            <img :src="s.src" :alt="s.caption"
              class="w-full rounded-[10px] border border-white/10 bg-[#1c1917]" />
            <figcaption class="text-xs text-[#78716c] mt-2">{{ s.caption }}</figcaption>
          </figure>
        </div>
      </section>

      <footer class="mt-16 border-t border-white/5 pt-6 text-center text-xs text-[#78716c]">
        {{ t('intro.footer') }} · v1.2.0 ·
        <a :href="mainSite" target="_blank" class="text-[#818cf8] hover:underline">bulkpictools.com</a>
      </footer>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { i18n } from '#i18n';
const { t } = i18n;

const mainSite = 'https://bulkpictools.com';
const uiLang = getUILang();
const shotLang = uiLang === 'zh-TW' || uiLang === 'zh-HK'
  ? 'zh-TW'
  : uiLang.startsWith('zh') ? 'zh-CN'
  : uiLang.startsWith('ja') ? 'ja'
  : uiLang.startsWith('de') ? 'de'
  : uiLang.startsWith('es') ? 'es'
  : uiLang.startsWith('id') ? 'id'
  : uiLang.startsWith('hi') ? 'hi'
  : uiLang.startsWith('fr') ? 'fr' : 'en';

const screenshots = {
  en: {
    popup: browser.runtime.getURL('/screenshots/popup-en.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-en.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-en.webp'),
  },
  'zh-CN': {
    popup: browser.runtime.getURL('/screenshots/popup-zh-CN.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-zh-CN.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-zh-CN.webp'),
  },
  'zh-TW': {
    popup: browser.runtime.getURL('/screenshots/popup-zh-TW.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-zh-TW.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-zh-TW.webp'),
  },
  ja: {
    popup: browser.runtime.getURL('/screenshots/popup-ja.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-ja.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-ja.webp'),
  },
  de: {
    popup: browser.runtime.getURL('/screenshots/popup-de.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-de.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-de.webp'),
  },
  es: {
    popup: browser.runtime.getURL('/screenshots/popup-es.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-es.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-es.webp'),
  },
  id: {
    popup: browser.runtime.getURL('/screenshots/popup-id.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-id.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-id.webp'),
  },
  hi: {
    popup: browser.runtime.getURL('/screenshots/popup-hi.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-hi.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-hi.webp'),
  },
  fr: {
    popup: browser.runtime.getURL('/screenshots/popup-fr.webp'),
    sidebar: browser.runtime.getURL('/screenshots/sidebar-fr.webp'),
    overlay: browser.runtime.getURL('/screenshots/overlay-fr.webp'),
  },
};

const features = computed(() => [
  { icon: '⚡', title: t('intro.feature1Title'), desc: t('intro.feature1Desc') },
  { icon: '☰', title: t('intro.feature2Title'), desc: t('intro.feature2Desc') },
  { icon: '🛡', title: t('intro.feature3Title'), desc: t('intro.feature3Desc') },
]);

const shots = computed(() => {
  const set = screenshots[shotLang];
  return [
    { src: set.popup, caption: t('intro.shotPopup') },
    { src: set.sidebar, caption: t('intro.shotSidebar') },
    { src: set.overlay, caption: t('intro.shotOverlay') },
  ];
});
</script>
