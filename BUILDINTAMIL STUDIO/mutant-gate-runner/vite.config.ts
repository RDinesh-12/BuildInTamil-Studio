import { defineConfig, Plugin } from 'vite';

function platformSdkPlugin(mode: string): Plugin {
  const target =
    mode === 'youtube'
      ? 'youtube'
      : mode === 'playgama'
        ? 'playgama'
        : mode === 'crazygames'
          ? 'crazygames'
          : 'standalone';

  return {
    name: 'platform-sdk-injector',
    transformIndexHtml(html) {
      if (target === 'youtube') {
        return html.replace(
          '<head>',
          `<head>\n  <script src="https://www.youtube.com/game_api/v1"></script>`
        );
      }
      if (target === 'playgama') {
        return html.replace(
          '<head>',
          `<head>\n  <script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>`
        );
      }
      if (target === 'crazygames') {
        // CrazyGames SDK v3 — must be first script in <head>
        return html.replace(
          '<head>',
          `<head>\n  <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>`
        );
      }
      return html;
    },
    generateBundle() {
      if (target === 'playgama') {
        const config = {
          advertisement: {
            interstitial: {
              preloadOnStart: true,
              autoShow: []
            },
            rewarded: {
              preloadOnStart: true
            },
            useBuiltInErrorPopup: true
          },
          sendAnalyticsEvents: true
        };
        this.emitFile({
          type: 'asset',
          fileName: 'playgama-bridge-config.json',
          source: JSON.stringify(config, null, 2)
        });
      }
    }
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [platformSdkPlugin(mode)],
  define: {
    __PLATFORM_TARGET__: JSON.stringify(
      mode === 'youtube'
        ? 'youtube'
        : mode === 'playgama'
          ? 'playgama'
          : mode === 'crazygames'
            ? 'crazygames'
            : 'standalone'
    )
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 8192,
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 1024,
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
}));
