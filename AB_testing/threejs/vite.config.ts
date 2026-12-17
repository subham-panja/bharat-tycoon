import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const SHARED_ASSETS_DIR = path.resolve(__dirname, '../../assets');

const MIME_MAP: Record<string, string> = {
  '.glb': 'model/gltf-binary',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
};

function sharedAssetsPlugin(): Plugin {
  return {
    name: 'bharat-shared-assets',
    configureServer(server) {
      server.middlewares.use('/assets', (req, res, next) => {
        const cleanUrl = (req.url || '/').split('?')[0];
        const target = path.join(SHARED_ASSETS_DIR, cleanUrl);
        if (target.startsWith(SHARED_ASSETS_DIR) && fs.existsSync(target) && fs.statSync(target).isFile()) {
          const ext = path.extname(target).toLowerCase();
          res.setHeader('Content-Type', MIME_MAP[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          fs.createReadStream(target).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      const distAssets = path.resolve(__dirname, 'dist/assets');
      if (fs.existsSync(SHARED_ASSETS_DIR)) {
        fs.cpSync(SHARED_ASSETS_DIR, distAssets, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [sharedAssetsPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
