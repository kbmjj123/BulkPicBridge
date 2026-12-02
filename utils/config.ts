/**
 * 插件内置配置 — 唯一配置源
 *
 * 数据来自仓库根目录的 menu-config.json（57 个筛选后的工具、站点配置、
 * 黑名单与图片过滤规则）。插件不再读取远程配置，新增/调整工具直接改 JSON。
 */
import type { RemoteConfig } from './type'
import menuConfig from '../menu-config.json'

export const DEFAULT_CONFIG: RemoteConfig = menuConfig as unknown as RemoteConfig
