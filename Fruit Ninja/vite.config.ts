import fs from 'node:fs';
import path from 'node:path';
import {defineConfig, type Plugin} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import playgamaBridge from '@playgama/bridge/vite';

/**
 * Ensures `/playgama-bridge.js` also resolves during `vite dev` when `base` is `'./'`.
 */
function playgamaDevAliasPlugin(): Plugin {
  const runtimePath = path.resolve(
    process.cwd(),
    'node_modules/@playgama/bridge/dist/playgama-bridge.js',
  );
  return {
    name: 'playgama-dev-alias',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0];
        if (cleanUrl === '/playgama-bridge.js' && fs.existsSync(runtimePath)) {
          res.setHeader('Content-Type', 'application/javascript');
          fs.createReadStream(runtimePath).pipe(res);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    playgamaBridge({mode: 'local'}),
    playgamaDevAliasPlugin(),
  ],
  build: {
    outDir: 'dist-playgama',
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
});
