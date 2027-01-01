import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

// Три «зеркала»: первое лежит, второе отдаёт HTML-заглушку, третье работает.
const TOTAL = 120;
const realFetch = globalThis.fetch;
const hits = [];
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

globalThis.fetch = async (input, init) => {
  const url = new URL(input);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  hits.push(url.href);
  if (url.hostname === 'down.test') throw new TypeError('fetch failed');
  if (url.hostname === 'html.test') return new Response('<html>', { headers: { 'content-type': 'text/html' } });
  if (url.pathname.endsWith('/missing')) return new Response('<html>', { status: 404, headers: { 'content-type': 'text/html' } });
  const page = Number(url.searchParams.get('page') || 1);
  const limit = Number(url.searchParams.get('limit') || 15);
  if (limit > 50) return json({ errors: { limit: ['max 50'] } }, 422);
  const data = [];
  for (let id = (page - 1) * limit + 1; id <= Math.min(TOTAL, page * limit); id++) {
    data.push({ id, name: { main: `Аниме ${id}` }, added_in_users_favorites: id % 7 });
  }
  // Как настоящее API: без явной сортировки страницы пересекаются.
  if (!url.searchParams.has('f[sorting]') && page > 1) data.splice(0, 5);
  return json({ data, meta: { pagination: { total: TOTAL, total_pages: Math.ceil(TOTAL / limit) } } });
};
process.env.ANILIBERTY_MIRRORS = 'https://down.test,https://html.test,https://ok.test';

let server, base;
before(async () => {
  const { createApp } = await import('./app.js');
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
const get = async (p) => {
  const r = await realFetch(base + p);
  return { status: r.status, body: await r.json() };
};

test('переходит на живое зеркало и запоминает его', async () => {
  const r = await get('/api/v1/anime/catalog/releases?page=1&limit=50');
  assert.equal(r.status, 200);
  assert.equal(r.body.meta.pagination.total, TOTAL);
  hits.length = 0;
  await get('/api/v1/anime/catalog/releases?page=2&limit=50');
  assert.deepEqual(hits.map((h) => new URL(h).hostname), ['ok.test']);
});

test('сортировка по названию охватывает всю базу', async () => {
  const ids = [];
  for (const p of [1, 2, 3]) {
    const r = await get(`/api/catalog/sorted?sort=NAME_ASC&limit=50&page=${p}`);
    assert.equal(r.body.meta.pagination.total, TOTAL);
    ids.push(...r.body.data.map((x) => x.id));
  }
  assert.deepEqual(ids, Array.from({ length: TOTAL }, (_, i) => i + 1));
});

test('популярное идёт по убыванию числа добавлений', async () => {
  const r = await get('/api/catalog/sorted?sort=POPULAR_DESC&limit=50');
  const f = r.body.data.map((x) => x.added_in_users_favorites);
  assert.deepEqual(f, f.toSorted((a, b) => b - a));
  assert.equal(f[0], 6);
});

test('ошибки API сохраняют код, неизвестные пути закрыты', async () => {
  assert.equal((await get('/api/v1/anime/releases/missing')).status, 404);
  assert.equal((await get('/api/v1/anime/catalog/releases?limit=51')).status, 422);
  assert.equal((await get('/api/v1/accounts/users/me')).status, 404);
  assert.equal((await get('/api/catalog/sorted?sort=constructor')).status, 400);
});
