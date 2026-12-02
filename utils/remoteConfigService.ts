/**
 * 配置服务 — 纯本地配置
 *
 * 插件以 menu-config.json（经 utils/config.ts 导出为 DEFAULT_CONFIG）为准，
 * 不再从远程拉取、也不使用 chrome.storage 缓存。暴露的查询函数保持不变，
 * 调用方无需感知配置来源。
 */

import { DEFAULT_CONFIG } from './config'

/** 获取配置（保持 async 签名，调用方无需改动） */
export async function getConfig(): Promise<RemoteConfig> {
  return DEFAULT_CONFIG
}

/** 兼容旧的手动刷新入口：本地配置无需刷新 */
export async function refreshConfig(): Promise<RemoteConfig> {
  return DEFAULT_CONFIG
}

/**
 * 获取指定域名的站点配置，找不到时返回 default
 */
export function getSiteConfig(
  config: RemoteConfig,
  hostname: string
): SiteConfig & { minWidth: number; minHeight: number } {
  if (config.sites[hostname]) {
    return mergeSiteConfig(config, config.sites[hostname]);
  }

  const withoutWww = hostname.replace(/^www\./, '');
  if (config.sites[withoutWww]) {
    return mergeSiteConfig(config, config.sites[withoutWww]);
  }

  const parts = hostname.split('.');
  for (let i = 1; i < parts.length - 1; i++) {
    const parent = parts.slice(i).join('.');
    if (config.sites[parent]) {
      return mergeSiteConfig(config, config.sites[parent]);
    }
  }

  return mergeSiteConfig(config, config.sites['default'] ?? DEFAULT_CONFIG.sites['default']);
}

/**
 * 合并站点配置和全局 imageFilter，确保 minWidth/minHeight 有值
 */
function mergeSiteConfig(
  config: RemoteConfig,
  site: SiteConfig
): SiteConfig & { minWidth: number; minHeight: number } {
  return {
    ...site,
    minWidth: site.minWidth ?? config.imageFilter.minWidth,
    minHeight: site.minHeight ?? config.imageFilter.minHeight,
  };
}

/**
 * 获取 menuTools 对应的完整工具信息（过滤 disabled）
 */
export function getMenuTools(
  config: RemoteConfig,
  menuToolSlugs: string[]
): ToolConfig[] {
  const toolMap = new Map(config.tools.map(t => [t.slug, t]));
  return menuToolSlugs
    .map(slug => toolMap.get(slug))
    .filter((t): t is ToolConfig => !!t && t.enabled !== false)
    .sort((a, b) => a.order - b.order);
}

/**
 * 获取 quickTool 对应的工具信息（过滤 disabled）
 */
export function getQuickTool(
  config: RemoteConfig,
  slug: string
): ToolConfig | null {
  return config.tools.find(t => t.slug === slug && t.enabled !== false) ?? null;
}

/**
 * 检查域名是否在黑名单中，支持精确匹配和 *.example.com 通配符
 */
export function isBlacklisted(hostname: string, blacklist: string[]): boolean {
  const h = hostname.toLowerCase();
  return blacklist.some(pattern => {
    const p = pattern.toLowerCase();
    if (p.startsWith('*.')) {
      const domain = p.slice(2);
      return h === domain || h.endsWith('.' + domain);
    }
    return h === p || h.endsWith('.' + p);
  });
}

/**
 * 获取工具标签（多语言，回退 en → slug）
 */
export function getToolLabel(tool: ToolConfig, lang: string): string {
  return tool.label[lang] ?? tool.label['en'] ?? tool.slug;
}
