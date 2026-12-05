import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {playgamaBridge} from '@playgama/bridge/vite';
import fs from 'node:fs';
import path from 'node:path';
import {defineConfig, Plugin} from 'vite';

/**
 * Copies ONLY the live manifest assets referenced by App.tsx + audio + playgama config,
 * excluding unused ~100MB legacy multi-row raw PNG masters so the Playgama archive stays lean.
 */
function copyGameAssetsPlugin(): Plugin {
  return {
    name: 'copy-sheru-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0];
        if (cleanUrl === '/playgama-bridge.js') {
          const runtimePath = path.resolve(
            process.cwd(),
            'node_modules/@playgama/bridge/dist/playgama-bridge.js',
          );
          if (fs.existsSync(runtimePath)) {
            res.setHeader('Content-Type', 'application/javascript');
            fs.createReadStream(runtimePath).pipe(res);
            return;
          }
        }
        if (cleanUrl === '/playgama-bridge-config.json') {
          const cfgPath = path.resolve(process.cwd(), 'playgama-bridge-config.json');
          if (fs.existsSync(cfgPath)) {
            res.setHeader('Content-Type', 'application/json');
            fs.createReadStream(cfgPath).pipe(res);
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      const cwd = process.cwd();
      const dstRoot = path.resolve(cwd, 'dist');
      const srcAssets = path.resolve(cwd, 'assets');
      const dstAssets = path.resolve(dstRoot, 'assets');

      // 1. Copy audio directory cleanly
      const srcAudio = path.join(srcAssets, 'audio');
      const dstAudio = path.join(dstAssets, 'audio');
      if (fs.existsSync(srcAudio)) {
        fs.mkdirSync(dstAudio, {recursive: true});
        fs.cpSync(srcAudio, dstAudio, {recursive: true});
      }

      // 2. Parse App.tsx ASSETS_MANIFEST so unreferenced raw masters aren't packed into dist/
      const appPath = path.resolve(cwd, 'App.tsx');
      const manifestSet = new Set<string>();
      if (fs.existsSync(appPath)) {
        const appSrc = fs.readFileSync(appPath, 'utf8');
        const m = appSrc.match(/const ASSETS_MANIFEST[^=]*=\s*\{([\s\S]*?)\};/);
        if (m) {
          for (const [, relPath] of m[1].matchAll(/:\s*'([^']+)'/g)) {
            manifestSet.add(relPath.replace(/\\/g, '/'));
          }
        }
      }

      const srcImages = path.join(srcAssets, 'images');
      const dstImages = path.join(dstAssets, 'images');
      if (fs.existsSync(srcImages)) {
        fs.mkdirSync(dstImages, {recursive: true});
        for (const file of fs.readdirSync(srcImages)) {
          const rel = `assets/images/${file}`;
          if (manifestSet.size === 0 || manifestSet.has(rel)) {
            fs.copyFileSync(path.join(srcImages, file), path.join(dstImages, file));
          }
        }
      }

      // 3. Copy Playgama Bridge config file at dist root
      const bridgeCfgSrc = path.resolve(cwd, 'playgama-bridge-config.json');
      if (fs.existsSync(bridgeCfgSrc)) {
        fs.copyFileSync(bridgeCfgSrc, path.join(dstRoot, 'playgama-bridge-config.json'));
      }
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), tailwindcss(), playgamaBridge({mode: 'local'}), copyGameAssetsPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
  server: {
    port: 5173,
    fs: {allow: [path.resolve(process.cwd())]},
  },
});
