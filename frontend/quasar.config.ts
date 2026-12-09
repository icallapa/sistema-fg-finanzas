/* eslint-env node */
import { defineConfig } from '#q-app';

export default defineConfig(() => {
  return {
    boot: ['axios', 'directives'],

    css: ['app.css'],

    extras: [
      'roboto-font',
      'material-icons',
      'fontawesome-v6',
    ],

    build: {
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari14'],
        node: 'node20',
      },
      typescript: {
        strict: true,
        vueShim: true,
      },
      vueRouterMode: 'history',
      env: {
        clientPrefix: ['VITE_', 'QCLI_'],
      },
      defineEnv: {
        API_BASE_URL: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
      },
      extendViteConf(viteConf) {
        viteConf.server = viteConf.server || {};
        viteConf.server.watch = viteConf.server.watch || {};
        const existingIgnored = Array.isArray(viteConf.server.watch.ignored)
          ? viteConf.server.watch.ignored
          : viteConf.server.watch.ignored
            ? [viteConf.server.watch.ignored]
            : [];
        viteConf.server.watch.ignored = [
          ...existingIgnored,
          '**/dist/**',
          '**/.quasar/**',
        ];
      },
    },

    devServer: {
      open: true,
    },

    framework: {
      config: {
        brand: {
          primary: '#0f3460',
          secondary: '#FF7314',
          accent: '#9c27b0',
          dark: '#1d1d1d',
          'dark-page': '#121212',
          positive: '#21ba45',
          negative: '#c10015',
          info: '#31ccec',
          warning: '#f2c037',
        },
        notify: {
          position: 'bottom',
          timeout: 3000,
        },
        loading: {},
      },
      plugins: ['Notify', 'Loading', 'Dialog', 'LocalStorage'],
    },

    animations: 'all',
  };
});
