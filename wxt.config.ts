import { defineConfig } from 'wxt';

const geckoSettings = {
  id: 'bulkpic-bridge@bulkpictools.com',
  data_collection_permissions: {
    required: ['none'],
    optional: [],
  },
};

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue', '@wxt-dev/i18n/module'],
	manifest: {
    name: '__MSG_extName__',
    description: '__MSG_extDescription__',
		default_locale: 'en',
		homepage_url: 'https://bulkpictools.com',
    version: '1.1.2',
    permissions: ['contextMenus', 'tabs', 'alarms', 'storage', 'sidePanel'],
    host_permissions: ['<all_urls>'],
    action: {
      default_popup: 'popup/index.html',
      default_icon: {
        '16': 'icon-16.png',
				'32': 'icon-32.png',
				'48': 'icon-48.png',
				'96': 'icon-96.png',
				'128': 'icon-128.png',
      },
    },
    icons: {
			'16': 'icon-16.png',
      '32': 'icon-32.png',
			'48': 'icon-48.png',
			'96': 'icon-96.png',
      '128': 'icon-128.png',
    },
		side_panel: {
      default_path: 'sidepanel/index.html',
    },
    // 允许 Content Script 注入所有页面
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'self'",
    },
		browser_specific_settings: {
      // AMO 自 2025-11-03 起要求声明 data_collection_permissions。
      // WXT 0.20 的 Gecko 类型尚未包含该字段，用变量承载以避免字面量多余属性检查。
      gecko: geckoSettings
    }
  },
  vite: () => ({
    css: {
      postcss: {
        plugins: [
          require('tailwindcss'),
          require('autoprefixer'),
        ],
      },
    },
  }),
});
