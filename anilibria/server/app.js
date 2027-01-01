import express from 'express';
import compression from 'compression';
import { LOCAL_SORTS, fetchMirrored, getJson, sortedCatalog } from './upstream.js';

// Наружу открыты только публичные чтения, нужные сайту: это не открытый прокси.
const ALLOWED = [
  /^\/api\/v1\/anime\/catalog\/(releases|references\/[a-z-]+)$/,
  /^\/api\/v1\/anime\/releases\/latest$/,
  /^\/api\/v1\/anime\/releases\/[\w-]+$/,
  /^\/api\/v1\/anime\/franchises\/release\/\d+$/,
  /^\/api\/v1\/anime\/schedule\/week$/,
  /^\/api\/v1\/app\/search\/releases$/,
];
const IMAGE = /^\/storage\/[\w./-]+$/;

const fail = (res, e) => {
  if (e.status) return res.status(e.status).type('json').send(e.body);
  console.error(e.message);
  res.status(502).json({ message: 'Серверы AniLiberty сейчас не отвечают' });
};

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(compression());

  app.get('/api/catalog/sorted', async (req, res) => {
    if (!Object.hasOwn(LOCAL_SORTS, String(req.query.sort))) {
      return res.status(400).json({ message: 'Неизвестная сортировка' });
    }
    try {
      res.json(await sortedCatalog(req.originalUrl.split('?')[1]));
    } catch (e) {
      fail(res, e);
    }
  });

  app.get('/api/v1/{*path}', async (req, res) => {
    if (!ALLOWED.some((re) => re.test(req.path))) return res.status(404).json({ message: 'Не найдено' });
    try {
      const r = await getJson(req.originalUrl);
      res.status(r.status).type('json').send(r.body);
    } catch (e) {
      fail(res, e);
    }
  });

  // Картинки тоже идут через зеркала: если основной домен закрыт, постеры не пропадут.
  app.get('/storage/{*path}', async (req, res) => {
    if (!IMAGE.test(req.path) || req.path.includes('..')) return res.sendStatus(404);
    try {
      const r = await fetchMirrored(req.path, (x) => /^image\//.test(x.headers.get('content-type') || ''));
      if (r.status !== 200) return res.sendStatus(r.status);
      res.set({
        'Cache-Control': 'public, max-age=604800, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      });
      res.type(r.type).send(r.body);
    } catch {
      res.sendStatus(502);
    }
  });

  app.use('/api', (_req, res) => res.status(404).json({ message: 'Не найдено' }));
  return app;
}
