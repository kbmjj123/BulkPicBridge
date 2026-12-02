/**
 * 语言判断：UI 文案由 Chrome i18n 处理，工具标签由 menu-config.json 提供。
 * 这里只负责选出工具标签应使用的 key。
 */

const SUPPORTED = ['zh', 'zh-TW', 'en', 'ja', 'ko', 'de', 'es', 'id', 'hi', 'fr'];

/** 浏览器/扩展界面语言，如 zh-TW、en-US */
export function getUILang(): string {
  return browser.i18n.getUILanguage() || navigator.language || 'en';
}

/** 工具标签使用的语言 key；繁体中文（含香港）映射到 zh-TW */
export function getToolLang(): string {
  const raw = getUILang();
  if (raw === 'zh-TW' || raw === 'zh-HK') return 'zh-TW';
  const base = raw.split('-')[0];
  return SUPPORTED.includes(base) ? base : 'en';
}
