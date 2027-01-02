// Открывает сайт без интернета. Список файлов и версию подставляет сборка (vite.config.js).
// Видео, картинки и API сюда не попадают: скачанные серии лежат в IndexedDB, а не в этом кэше.
const VERSION = '6fb7ca44e2e4';
const FILES = ["./","icon.svg","icon-192.png","icon-512.png","manifest.json","assets/AnimePage-NZfgCA3e.js","assets/OfflinePage-C0uSTtFw.js","assets/ReleasePage-CJWF03w-.js","assets/VostPage-BFnWx8SH.js","assets/browserApi-BIkDQUwi.js","assets/hls-ZUpwRYS-.js","assets/index-BgGBi5UO.css","assets/index-YSFPazHb.js","assets/onest-cyrillic-ext-wght-normal-CkEkC8KF.woff2","assets/onest-cyrillic-wght-normal-B1unPqxC.woff2","assets/onest-latin-ext-wght-normal-DWBnN958.woff2","assets/onest-latin-wght-normal-PE9TtXDF.woff2","assets/onest-math-wght-normal-DO0yjht7.woff2","assets/onest-symbols-wght-normal-Da8XXiU7.woff2","assets/onest-vietnamese-wght-normal-BHgUdNt_.woff2"];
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
