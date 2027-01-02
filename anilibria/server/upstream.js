// Доступ к API AniLiberty: зеркала, таймауты, кэш и сбор полных выборок.

import { env } from './env.js';

export const MIRRORS = (
  env.ANILIBERTY_MIRRORS ||
  'https://anilibria.top,https://aniliberty.top,https://api.anilibria.app'
)
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const TIMEOUT_MS = 10_000;
const PAGE_LIMIT = 50; // больше API не отдаёт
const CONCURRENCY = 5;

const toBody = (x) => (globalThis.Buffer ? Buffer.from(x) : typeof x === 'string' ? x : new TextDecoder().decode(x));

let preferred = 0; // последнее ответившее зеркало, с него и начинаем

/**
 * Запрос по всем зеркалам по очереди. `accept` решает, годится ли ответ;
 * 4xx (кроме 403/408/429) считаются настоящим ответом API и не повторяются.
 */
export async function fetchMirrored(path, accept) {
  if (!globalThis.Buffer) return hedged(path, accept);
  let lastError;
  const start = preferred;
  for (let i = 0; i < MIRRORS.length; i++) {
    const index = (start + i) % MIRRORS.length;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(MIRRORS[index] + path, {
        headers: { Accept: 'application/json, image/*;q=0.9' },
        signal: ctrl.signal,
      });
      const retryable = res.status >= 500 || [403, 408, 429].includes(res.status);
      if (retryable || (res.ok && !accept(res))) {
        await res.body?.cancel();
        throw new Error(`${MIRRORS[index]} ответил ${res.status}`);
      }
      const body = toBody(await res.arrayBuffer());
      preferred = index;
      return { status: res.status, type: res.headers.get('content-type') || '', body };
    } catch (e) {
      lastError = e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`Ни одно зеркало AniLiberty не ответило: ${lastError?.message}`);
}

/** В браузере зрителя адрес может молчать из-за провайдера: через 2 с подключаем следующее зеркало, берём первый ответ. */
let deadUntil = 0;
async function hedged(path, accept) {
  const dead = () => new Error('Серверы AniLiberty не отвечают.');
  if (Date.now() < deadUntil) throw dead();
  const all = new AbortController();
  const order = MIRRORS.map((_, i) => (preferred + i) % MIRRORS.length);
  const ask = async (index, n) => {
    await new Promise((r) => setTimeout(r, n * 2000));
    if (all.signal.aborted) throw dead();
    const ctrl = new AbortController();
    const stop = () => ctrl.abort();
    all.signal.addEventListener('abort', stop);
    const timer = setTimeout(stop, 7000);
    try {
      const res = await fetch(MIRRORS[index] + path, { headers: { Accept: 'application/json, image/*;q=0.9' }, signal: ctrl.signal });
      if (res.status >= 500 || [403, 408, 429].includes(res.status) || (res.ok && !accept(res))) throw new Error(`${MIRRORS[index]} ответил ${res.status}`);
      const body = toBody(await res.arrayBuffer());
      preferred = index;
      return { status: res.status, type: res.headers.get('content-type') || '', body };
    } finally {
      clearTimeout(timer);
    }
  };
  try {
    return await Promise.any(order.map(ask));
  } catch {
    deadUntil = Date.now() + 20_000; // остальные запросы страницы не ждут того же самого
    throw dead();
  } finally {
    all.abort();
  }
}

const cache = new Map(); // ключ → { expires, promise }
const MAX_ENTRIES = 500;

/** Кэш с общим ожиданием: одинаковые одновременные запросы уходят один раз. */
export function cached(key, ttl, load) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.promise;
  const entry = { expires: Date.now() + ttl, promise: load() };
  cache.delete(key);
  cache.set(key, entry);
  entry.promise.catch(() => cache.get(key) === entry && cache.delete(key));
  if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value);
  return entry.promise;
}

function ttlFor(path) {
  if (path.includes('/references/')) return 60 * 60_000;
  if (path.includes('/schedule/')) return 5 * 60_000;
  return 60_000;
}

export function getJson(path) {
  return cached(path, ttlFor(path), async () => {
    const res = await fetchMirrored(path, (r) => (r.headers.get('content-type') || '').includes('json'));
    // 404 приходит HTML-страницей, поэтому ошибкам даём единый вид.
    const json = res.type.includes('json');
    if (!json) return { status: res.status, body: toBody(JSON.stringify({ message: 'Не найдено' })) };
    return { status: res.status, body: res.body };
  });
}

class UpstreamError extends Error {
  constructor(status, body) {
    super(`API ответил ${status}`);
    this.status = status;
    this.body = body;
  }
}

/** Все релизы, подходящие под фильтры: проходит каждую страницу каталога. */
export function collectAll(query) {
  const key = new URLSearchParams(query);
  key.sort();
  return cached('all:' + key, 15 * 60_000, async () => {
    const page = async (n, sorting) => {
      const q = new URLSearchParams(key);
      q.set('f[sorting]', sorting);
      q.set('limit', String(PAGE_LIMIT));
      q.set('page', String(n));
      const res = await getJson(`/api/v1/anime/catalog/releases?${q}`);
      if (res.status !== 200) throw new UpstreamError(res.status, res.body);
      return JSON.parse(res.body);
    };
    const found = new Map();
    // Сортировку задаём явно: без неё API перемешивает страницы и часть релизов теряется.
    // Второй проход нужен, только если во время первого список успел сдвинуться.
    for (const sorting of ['FRESH_AT_DESC', 'YEAR_DESC']) {
      const first = await page(1, sorting);
      const { total, total_pages: last } = first.meta.pagination;
      const add = (p) => p.data.forEach((r) => found.set(r.id, r));
      add(first);
      let next = 2;
      await Promise.all(
        Array.from({ length: CONCURRENCY }, async () => {
          while (next <= last) add(await page(next++, sorting));
        }),
      );
      if (found.size >= total) break;
    }
    return [...found.values()];
  });
}

const collator = new Intl.Collator('ru', { numeric: true, ignorePunctuation: true });
const byName = (a, b) => collator.compare(a.name?.main || '', b.name?.main || '');

/** Сортировки, которых нет в самом API. */
export const LOCAL_SORTS = {
  POPULAR_DESC: (a, b) =>
    (b.added_in_users_favorites || 0) - (a.added_in_users_favorites || 0) || byName(a, b),
  NAME_ASC: byName,
  NAME_DESC: (a, b) => byName(b, a),
};

/** Страница каталога в том же формате, что у API, но с локальной сортировкой. */
export async function sortedCatalog(search) {
  const q = new URLSearchParams(search);
  const compare = LOCAL_SORTS[q.get('sort')];
  const page = Math.max(1, Number.parseInt(q.get('page') || '1', 10) || 1);
  const limit = Math.min(PAGE_LIMIT, Math.max(1, Number.parseInt(q.get('limit') || '50', 10) || PAGE_LIMIT));
  for (const k of ['sort', 'page', 'limit', 'f[sorting]']) q.delete(k);

  const all = (await collectAll(q)).toSorted(compare);
  const data = all.slice((page - 1) * limit, page * limit);
  return {
    data,
    meta: {
      pagination: {
        total: all.length,
        count: data.length,
        per_page: limit,
        current_page: page,
        total_pages: Math.max(1, Math.ceil(all.length / limit)),
      },
    },
  };
}
