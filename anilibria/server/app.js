import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import express from 'express';
import compression from 'compression';
import { inVost, vostFor, vostLast, vostOne, warmVost } from './animevost.js';
import { playerSources } from './player.js';
import { allAnime, allFilters, oneAnime, totalAnime } from './shikimori.js';
import { vostForRelease, watchFilters, watchList, watchOne, watchRandom, watchSimilar } from './watch.js';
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

  const json = (load) => async (req, res) => {
    try {
      const data = await load(req);
      if (data) res.json(data);
      else res.status(404).json({ message: 'Не найдено' });
    } catch (e) {
      console.error(e.message);
      res.status(502).json({ message: 'Источник данных сейчас не отвечает' });
    }
  };
  app.get('/api/all', json(async (req) => {
    warmVost();
    const page = await allAnime(req.query);
    return { ...page, data: page.data.map((a) => ({ ...a, on_vost: inVost(a) })) };
  }));
  app.get('/api/watch', json((req) => watchList(req.query)));
  app.get('/api/watch/filters', json(watchFilters));
  app.get('/api/watch/random', json((req) => watchRandom(req.query)));
  app.get('/api/watch/one', json((req) => watchOne(String(req.query.id ?? ''))));
  app.get('/api/watch/similar', json((req) => watchSimilar(req.query)));
  app.get('/api/all/total', json(totalAnime));
  app.get('/api/all/filters', json(allFilters));
  app.get('/api/all/:id', json((req) => (/^\d{1,9}$/.test(req.params.id) ? oneAnime(req.params.id) : null)));

  const number = (v) => /^\d{1,9}$/.test(v ?? '');
  app.get('/api/vost/last', json((req) => vostLast(req.query)));
  app.get('/api/vost/find', json((req) => number(req.query.release) ? vostForRelease(req.query.release) : number(req.query.shikimori) ? vostFor(req.query.shikimori) : null));
  app.get('/api/vost/:id', json((req) => (number(req.params.id) ? vostOne(req.params.id) : null)));

  app.get('/api/player', (req, res) => {
    const q = (k, re) => (re.test(String(req.query[k] ?? '')) ? String(req.query[k]) : '');
    const shikimori = q('shikimori_id', /^\d{1,9}$/) || q('shikimori', /^\d{1,9}$/);
    const id = q('id', /^s?\d{1,9}$/) || (shikimori && `s${shikimori}`);
    if (!id) return res.status(400).json({ message: 'Нужен shikimori_id' });
    return json(() => playerSources({ id, shikimori, episode: q('episode', /^\d{1,5}(\.\d+)?$/) }))(req, res);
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

  // Докачка MP4 с середины: видеосервер AnimeVost не отвечает на проверочный запрос CORS,
  // поэтому старым браузерам отдаём остаток файла отсюда. Других адресов маршрут не знает.
  app.get('/api/media/vost/{*path}', async (req, res) => {
    const file = /^\/api\/media\/vost(\/(?:\d+\/)?\d+\.mp4)$/.exec(req.path)?.[1];
    const range = /^bytes=\d+-\d*$/.exec(req.headers.range ?? '')?.[0];
    if (!file || !range) return res.status(404).json({ message: 'Не найдено' });
    const ctrl = new AbortController();
    res.on('close', () => ctrl.abort());
    try {
      const r = await fetch(`https://video.animetop.info${file}`, { headers: { range }, signal: ctrl.signal });
      res.status(r.status);
      for (const h of ['content-type', 'content-length', 'content-range']) if (r.headers.has(h)) res.set(h, r.headers.get(h));
      await pipeline(Readable.fromWeb(r.body), res);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      console.error(e.message);
      if (!res.headersSent) res.sendStatus(502);
      else res.destroy();
    }
  });

  app.use('/api', (_req, res) => res.status(404).json({ message: 'Не найдено' }));
  return app;
}
