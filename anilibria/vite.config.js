import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** Кладёт в сборку /sw.js со списком её же файлов. */
function serviceWorker() {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const files = Object.keys(bundle).filter((f) => f.startsWith('assets/')).sort();
        const fixed = ['./', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.json'];
        const html = bundle['index.html'];
        const code = readFileSync('src/sw.js', 'utf8');
        const hash = createHash('sha256').update(code + files.join() + (html?.type === 'asset' ? String(html.source) : ''));
        const source = code
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace('__FILES__', JSON.stringify([...fixed, ...files]));
        this.emitFile({ type: 'asset', fileName: 'sw.js', source });
      },
    },
  };
}

// static — сайт без сервера: относительные пути, можно положить в любую папку любого хостинга.
export default defineConfig(({ mode }) => ({
  base: mode === 'static' ? './' : '/',
  plugins: [react(), serviceWorker()],
  build: { chunkSizeWarningLimit: 700 },
}));
