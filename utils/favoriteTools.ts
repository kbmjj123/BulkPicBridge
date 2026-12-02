/**
 * favoriteTools — 用户常用工具的本地缓存
 *
 * 只保存工具 slug，不保存标签/图标。渲染时用当前配置解析，
 * 远程清单变化或工具被禁用后自动失效，无需手动清理。
 */

const STORAGE_KEY = 'local:favorite_tools'
/** WXT storage 的 local: 前缀对应 chrome.storage.local 中的实际 key */
const STORAGE_CHANGE_KEY = 'favorite_tools'

/** 读取收藏的 slug 列表 */
export async function getFavoriteSlugs(): Promise<string[]> {
  try {
    const slugs = await storage.getItem<string[]>(STORAGE_KEY)
    return Array.isArray(slugs) ? slugs : []
  } catch {
    return []
  }
}

/** 覆盖收藏的 slug 列表（去重） */
export async function setFavoriteSlugs(slugs: string[]): Promise<void> {
  await storage.setItem(STORAGE_KEY, Array.from(new Set(slugs)))
}

/** 切换某个工具的收藏状态，返回最新列表 */
export async function toggleFavoriteSlug(slug: string): Promise<string[]> {
  const slugs = await getFavoriteSlugs()
  const next = slugs.includes(slug)
    ? slugs.filter(s => s !== slug)
    : [...slugs, slug]
  await setFavoriteSlugs(next)
  return next
}

/**
 * 监听收藏变化（Popup 改收藏后，侧栏/悬浮菜单可实时刷新）
 * 返回取消监听函数
 */
export function onFavoritesChanged(callback: () => void): () => void {
  const listener = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName === 'local' && changes[STORAGE_CHANGE_KEY]) callback();
  }
  chrome.storage.onChanged.addListener(listener)
  return () => chrome.storage.onChanged.removeListener(listener)
}

/** 把收藏的 slug 解析为当前配置中仍然可用的工具 */
export async function getFavoriteTools(config: RemoteConfig): Promise<ToolConfig[]> {
  const slugs = await getFavoriteSlugs()
  const available = new Map(
    config.tools
      .filter(tool => tool.enabled !== false)
      .map(tool => [tool.slug, tool] as const)
  )
  return slugs
    .map(slug => available.get(slug))
    .filter((tool): tool is ToolConfig => !!tool)
    .sort((a, b) => a.order - b.order)
}
