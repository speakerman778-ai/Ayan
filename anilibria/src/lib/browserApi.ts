// Сборка без сервера: те же маршруты /api, но работают прямо в браузере.
// Все источники разрешают такие запросы (CORS).
// @ts-expect-error модули сервера написаны на обычном JS
import { inVost, vostFor, vostLast, vostOne, warmVost } from '../../server/animevost.js';
// @ts-expect-error
import { setSnapshot } from '../../server/env.js';
// @ts-expect-error
import { allAnime, allFilters, oneAnime, totalAnime } from '../../server/shikimori.js';
// @ts-expect-error
import { getJson, sortedCatalog } from '../../server/upstream.js';
// @ts-expect-error
import { playerSources } from '../../server/player.js';
// @ts-expect-error
import { vostForRelease, watchFilters, watchList, watchOne, watchRandom, watchSimilar } from '../../server/watch.js';

let saved: Promise<unknown> | undefined;
setSnapshot(
  () =>
    (saved ??= fetch(`${import.meta.env.BASE_URL}data.json`)
      .then((r) => r.json())
      .catch((e) => {
        saved = undefined;
        throw e;
      })),
);

export async function browserApi(url: string): Promise<{ status: number; data?: unknown }> {
  const u = new URL(url, 'https://local');
  const q = Object.fromEntries(u.searchParams);
  const ok = (data: unknown) => (data ? { status: 200, data } : { status: 404 });
  try {
    const path = u.pathname;
    if (path.startsWith('/api/v1/')) {
      const r = await getJson(path + u.search);
      return { status: r.status, data: JSON.parse(r.body) };
    }
    if (path === '/api/catalog/sorted') return ok(await sortedCatalog(u.search.slice(1)));
    if (path === '/api/all') {
      const [page] = await Promise.all([allAnime(q), warmVost()]);
      return ok({ ...page, data: page.data.map((a: object) => ({ ...a, on_vost: inVost(a) })) });
    }
    if (path === '/api/all/total') return ok(await totalAnime());
    if (path === '/api/all/filters') return ok(await allFilters());
    if (path === '/api/vost/last') return ok(await vostLast(q));
    if (path === '/api/vost/find') return ok(await (q.release ? vostForRelease(q.release) : vostFor(q.shikimori)));
    // Без сервера к бэкенду плееров обращается сам браузер, поэтому бэкенд должен разрешать CORS.
    if (path === '/api/player') {
      const env = { PLAYER_BACKEND_URL: import.meta.env.VITE_PLAYER_BACKEND_URL };
      return ok(await playerSources({ id: q.id, shikimori: q.shikimori, episode: q.episode }, env));
    }
    if (path === '/api/watch') return ok(await watchList(q));
    if (path === '/api/watch/filters') return ok(await watchFilters());
    if (path === '/api/watch/random') return ok(await watchRandom(q));
    if (path === '/api/watch/one') return ok(await watchOne(q.id ?? ''));
    if (path === '/api/watch/similar') return ok(await watchSimilar(q));
    const one = /^\/api\/(all|vost)\/(\d{1,9})$/.exec(path);
    if (one) return ok(await (one[1] === 'all' ? oneAnime : vostOne)(one[2]));
    return { status: 404 };
  } catch (e) {
    console.warn((e as Error).message);
    return { status: (e as { status?: number }).status ?? 502 };
  }
}
