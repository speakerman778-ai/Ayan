// Открывает сайт без интернета. Список файлов и версию подставляет сборка (vite.config.js).
// Видео, картинки и API сюда не попадают: скачанные серии лежат в IndexedDB, а не в этом кэше.
const VERSION = '__VERSION__';
const FILES = __FILES__;
const HOME = new URL('./', location).href;
const URLS = new Set(FILES.map((f) => new URL(f, HOME).href));
const CACHE = `anipolka-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([...URLS].map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('anipolka-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Страница: свежая из сети, а без сети (или если сервер завис) — сохранённая. */
async function page(request) {
  const cached = async () => (await caches.match(HOME, { cacheName: CACHE })) ?? Response.error();
  try {
    const r = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000)),
    ]);
    return r.status >= 500 ? cached() : r;
  } catch {
    return cached();
  }
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') return e.respondWith(page(request));
  if (URLS.has(url.href)) {
    e.respondWith(caches.match(request, { cacheName: CACHE, ignoreVary: true }).then((r) => r ?? fetch(request)));
  }
});
