import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import playgamaBridge from '@playgama/bridge/vite';
import {defineConfig, type Plugin} from 'vite';

function copyDirRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, {recursive: true});
  for (const entry of fs.readdirSync(src, {withFileTypes: true})) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function hueStudioAssetsAndConfigPlugin(mode: string): Plugin {
  const target = mode === 'playgama' ? 'playgama' : mode === 'playground' ? 'playground' : 'standalone';
  let outDir = 'dist';
  let rootDir = process.cwd();

  return {
    name: 'hue-studio-assets-and-config',
    configResolved(config) {
      outDir = config.build.outDir;
      rootDir = config.root;
    },
    configureServer(server) {
      server.middlewares.use('/assets', (req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0].replace(/^\/+/, '');
        const filePath = path.join(rootDir, 'assets', cleanUrl);
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const ext = path.extname(filePath).toLowerCase();
          const mime =
            ext === '.png'
              ? 'image/png'
              : ext === '.jpg' || ext === '.jpeg'
                ? 'image/jpeg'
                : ext === '.mp3'
                  ? 'audio/mpeg'
                  : ext === '.json'
                    ? 'application/json'
                    : 'application/octet-stream';
          res.setHeader('Content-Type', mime);
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        next();
      });
    },
    generateBundle() {
      if (target === 'playgama') {
        const config = {
          advertisement: {
            interstitial: {
              preloadOnStart: true,
              autoShow: [],
            },
            rewarded: {
              preloadOnStart: true,
            },
            useBuiltInErrorPopup: true,
          },
          sendAnalyticsEvents: true,
        };
        this.emitFile({
          type: 'asset',
          fileName: 'playgama-bridge-config.json',
          source: JSON.stringify(config, null, 2),
        });
      }
    },
    closeBundle() {
      const resolvedOut = path.resolve(rootDir, outDir);
      copyDirRecursive(
        path.resolve(rootDir, 'assets'),
        path.join(resolvedOut, 'assets'),
      );
    },
  };
}

export default defineConfig(({mode}) => {
  const target = mode === 'playgama' ? 'playgama' : mode === 'playground' ? 'playground' : 'standalone';
  const plugins = [
    react(),
    tailwindcss(),
    hueStudioAssetsAndConfigPlugin(mode),
  ];
  if (target === 'playgama') {
    plugins.push(playgamaBridge({mode: 'local'}));
  }
  return {
    base: './',
    plugins,
    define: {
      __PLATFORM_TARGET__: JSON.stringify(target),
    },
    build: {
      target: 'es2020',
      assetsInlineLimit: 4096,
      sourcemap: false,
      minify: 'esbuild',
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
    },
  };
});
