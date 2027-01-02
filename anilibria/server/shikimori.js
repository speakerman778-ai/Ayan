// Общая база аниме (Shikimori): русские названия, озвучки, трейлеры, легальные площадки.
import { UA, env, snapshot } from './env.js';
import { spareList, spareOne } from './fallback.js';
import { bestMatch, key, shelf } from './match.js';
import { cached, collectAll, getJson } from './upstream.js';

const BASE = (env.SHIKIMORI_URL || 'https://shikimori.io').replace(/\/+$/, '');
const PATHS = ['/api/v3/titles/graphql', '/api/graphql']; // второй адрес — прежний, на случай переезда
const LIMIT = 50;
const GAP_MS = 230; // у Shikimori лимит 5 запросов в секунду

let queue = Promise.resolve();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function slot() {
  const turn = queue;
  queue = queue.then(() => pause(GAP_MS));
  return turn;
}

let path = 0;
let downUntil = 0; // после сбоя минуту не ждём Shikimori, а сразу идём в запасной источник

async function gql(query) {
  if (Date.now() < downUntil) throw new Error('Shikimori недавно не отвечал');
  try {
    return await ask(query);
  } catch (e) {
    if (!e.query) downUntil = Date.now() + 60_000;
    throw e;
  }
}

async function ask(query, retry = true) {
  await slot();
  const res = await fetch(BASE + PATHS[path], {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...UA },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 429 && retry) {
    await pause(1500);
    return ask(query, false);
  }
  if ([404, 410].includes(res.status) && path + 1 < PATHS.length) {
    path++;
    return ask(query, retry);
  }
  if (!res.ok) throw new Error(`Shikimori ответил ${res.status}`);
  const json = await res.json();
  if (json.errors) throw Object.assign(new Error(`Shikimori: ${json.errors[0].message}`), { query: true });
  return json.data;
}

const KINDS = {
  tv: 'ТВ', movie: 'Фильм', ova: 'OVA', ona: 'ONA', special: 'Спешл', tv_special: 'ТВ-спешл',
  music: 'Клип', pv: 'Промо', cm: 'Реклама',
};
const ORDERS = ['popularity', 'ranked', 'aired_on', 'id_desc'];
// Только площадки с лицензией; пиратские ссылки из базы отбрасываем.
const WATCH = {
  kinopoisk_hd: 'Кинопоиск', ivi: 'Иви', okko: 'Okko', wink: 'Wink', amediateka: 'Амедиатека',
  crunchyroll: 'Crunchyroll', netflix: 'Netflix', amazon: 'Prime Video', hidive: 'HIDIVE', hulu: 'Hulu',
};

export const EXTRA = new Set(['ova', 'special', 'tv_special']);

const CARD = 'id russian name english kind score status episodes episodesAired airedOn{year} rating poster{mainUrl main2xUrl}';

/** Из релиза AniLiberty — только приметы для поиска. */
export const toItem = (r) => ({
  id: r.id,
  alias: r.alias,
  names: [r.name?.english, r.name?.alternative].filter(Boolean),
  russian: r.name?.main,
  year: r.year,
  episodes: r.episodes_total,
  movie: r.type?.value === 'MOVIE',
  shiki: r.shikimori?.id ?? r.mal?.id ?? null,
  type: r.type?.value,
  genres: (r.genres ?? []).map((g) => g.name),
  poster: r.poster?.optimized?.preview ?? r.poster?.preview ?? null,
  ongoing: !!r.is_ongoing,
  adult: !!r.age_rating?.is_adult,
  score: r.shikimori?.rating ?? null,
  added: Date.parse(r.created_at) || 0,
});
/** Все релизы AniLiberty в кратком виде. */
export const libertyItems = async () => (await ready()) ?? (await collectAll('')).map(toItem);
/** Готовый указатель плюс свежая страница каталога: новинки могли выйти уже после сборки. */
async function ready() {
  const saved = await snapshot();
  if (!saved) return null;
  const late = new Promise((r) => setTimeout(r, 4000, []));
  const load = getJson('/api/v1/anime/catalog/releases?limit=50&page=1&f%5Bsorting%5D=FRESH_AT_DESC')
    .then((r) => JSON.parse(r.body).data.map(toItem))
    .catch(() => []);
  const fresh = await Promise.race([load, late]);
  return [...new Map([...saved.liberty, ...fresh].map((x) => [x.id, x])).values()];
}

/** Релизы AniLiberty: по номеру Shikimori и по названию (у части релизов номера нет). */
const libertyIndex = () =>
  cached('liberty-index', 15 * 60_000, async () => {
    const list = await libertyItems();
    const byId = new Map();
    const byName = new Map();
    const push = (map, k, v) => map.set(k, [...(map.get(k) ?? []), v]);
    for (const item of list) {
      if (item.shiki) push(byId, String(item.shiki), item);
      for (const k of new Set([...item.names.map(key), key(item.russian), shelf(item)])) if (k) push(byName, k, item);
    }
    return { byId, byName };
  });

/** Поиск релиза AniLiberty, который соответствует релизу другой базы. */
export async function libertyHit() {
  const { byName } = await libertyIndex();
  return (c) => bestMatch(c, [...c.names.map(key), key(c.russian), shelf(c)].flatMap((k) => (k && byName.get(k)) || []));
}

/** Номеру верим, только если сходится год: в AniLiberty есть ссылки на другую версию тайтла. */
function inLiberty(a, { byId, byName }) {
  const year = a.airedOn?.year;
  const hit =
    (byId.get(String(a.id)) ?? []).find((r) => !year || !r.year || Math.abs(r.year - year) <= 1) ??
    bestMatch(
      { names: [a.name], russian: a.russian, year, episodes: a.episodes || a.episodesAired, movie: a.kind === 'movie', extra: EXTRA.has(a.kind) },
      [a.name, a.russian].flatMap((n) => (key(n) && byName.get(key(n))) || []),
    );
  return hit ? { id: hit.id, alias: hit.alias } : null;
}

const toCard = (a, index) => ({
  id: -Number(a.id), // минус, чтобы не пересекаться с id релизов AniLiberty
  shiki: Number(a.id),
  alias: '',
  name: { main: a.russian || a.name, english: a.name, alternative: a.english },
  type: { value: a.kind, description: KINDS[a.kind] ?? null },
  year: a.airedOn?.year ?? null,
  poster: a.poster ? { preview: a.poster.mainUrl, src: a.poster.main2xUrl } : null,
  is_ongoing: a.status === 'ongoing',
  status: a.status,
  score: a.score || null,
  episodes_total: a.episodes || a.episodesAired || null,
  age_rating: a.rating === 'rx' ? { label: '18+', is_adult: true } : null,
  release: inLiberty(a, index),
});

const str = (v) => JSON.stringify(String(v));
const pick = (v, ok) => String(v ?? '').split(',').filter((x) => ok(x)).join();

export function listArgs(q) {
  const args = [`limit:${LIMIT}`, 'censored:true'];
  const page = Math.min(2000, Math.max(1, Number.parseInt(q.page, 10) || 1));
  args.push(`page:${page}`);
  const search = String(q.q ?? '').trim().slice(0, 100);
  if (search) args.push(`search:${str(search)}`);
  // При поиске без явной сортировки оставляем порядок «по совпадению».
  if (ORDERS.includes(q.sort)) args.push(`order:${q.sort}`);
  else if (!search) args.push('order:popularity');
  const kind = pick(q.types, (x) => Object.hasOwn(KINDS, x));
  if (kind) args.push(`kind:${str(kind)}`);
  const genre = pick(q.genres, (x) => /^\d+$/.test(x));
  if (genre) args.push(`genre:${str(genre)}`);
  if (['anons', 'ongoing', 'released'].includes(q.status)) args.push(`status:${str(q.status)}`);
  const year = (v) => (/^\d{4}$/.test(v ?? '') ? v : null);
  if (year(q.from) || year(q.to)) args.push(`season:${str(`${year(q.from) ?? 1900}_${year(q.to) ?? 2100}`)}`);
  return { args: args.join(), page };
}

async function orSpare(main, spare) {
  try {
    return await main();
  } catch (e) {
    if (e.query) throw e;
    console.error(e.message);
    return spare();
  }
}

export function allAnime(q) {
  const { args, page } = listArgs(q);
  return cached(`shiki:${args}`, 10 * 60_000, async () => {
    const main = () => gql(`{animes(${args}){${CARD}}}`);
    const [index, { animes, source = 'Shikimori', more }] = await Promise.all([libertyIndex(), orSpare(main, () => spareList(q, page))]);
    return {
      source,
      data: animes.map((a) => toCard(a, index)),
      // Общего числа API не отдаёт: полная страница значит «может быть ещё».
      meta: { pagination: { total: null, current_page: page, total_pages: (more ?? animes.length === LIMIT) ? page + 1 : page } },
    };
  });
}

/** Сколько всего аниме: двоичный поиск последней непустой страницы. */
export const totalAnime = () =>
  cached('shiki-total', 24 * 60 * 60_000, async () => {
    const saved = await snapshot();
    if (saved) return { total: saved.total };
    const size = async (p) => (await gql(`{animes(limit:${LIMIT},page:${p},censored:true,order:id){id}}`)).animes.length;
    let lo = 1;
    let hi = 1000;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (await size(mid)) lo = mid;
      else hi = mid - 1;
    }
    return { total: (lo - 1) * LIMIT + (await size(lo)) };
  });

export const allFilters = () =>
  cached('shiki-filters', 24 * 60 * 60_000, async () => {
    const { genres } = await gql('{genres(entryType:Anime){id russian kind}}');
    return {
      genres: genres
        .filter((g) => g.id !== '12') // каталог идёт без хентая
        .map((g) => ({ id: g.id, name: g.russian }))
        .sort((a, b) => a.name.localeCompare(b.name, 'ru')),
      types: Object.entries(KINDS).map(([id, name]) => ({ id, name })),
    };
  });

/** Разметку вида [character=1]Имя[/character] и японские пояснения убираем. */
export const cleanText = (s) =>
  (s || '')
    .replace(/\[\[(.*?)\]\]/g, '$1')
    .replace(/\[\/?[a-z_]+(?:=[^\]]*)?\]/gi, '')
    .replace(/\s*\[[^\]]*[\u3040-\u30ff\u4e00-\u9fff][^\]]*\]/g, '')
    .trim();

const https = (u) => (/^https?:\/\//.test(u || '') ? u.replace(/^http:/, 'https:') : null);

export function oneAnime(id) {
  return cached(`shiki-one:${id}`, 30 * 60_000, async () => {
    const [index, found] = await Promise.all([
      libertyIndex(),
      orSpare(async () => ({ source: 'Shikimori', anime: (await gql(`{animes(ids:${str(id)},limit:1){${CARD} english synonyms url duration description fandubbers fansubbers genres{id russian} externalLinks{kind url} videos{id kind name playerUrl} related{relationText anime{${CARD}}}}}`)).animes[0] }), () => spareOne(id)),
    ]);
    if (!found?.anime) return null;
    // В запасных источниках нет озвучек, площадок и связей.
    const a = { fandubbers: [], fansubbers: [], externalLinks: [], related: [], ...found.anime };
    const trailer = a.videos.find((v) => v.kind === 'pv' && /^(https?:)?\/\/(www\.)?youtube\.com\/embed\//.test(v.playerUrl || ''));
    return {
      ...toCard(a, index),
      source: found.source,
      synonyms: a.synonyms,
      name: { main: a.russian || a.name, english: a.name, alternative: a.english },
      url: a.url,
      duration: a.duration || null,
      description: cleanText(a.description),
      genres: a.genres.map((g) => ({ id: g.id, name: g.russian })),
      dubs: [...new Set(a.fandubbers)],
      subs: [...new Set(a.fansubbers)],
      watch: a.externalLinks.filter((l) => WATCH[l.kind] && https(l.url)).map((l) => ({ name: WATCH[l.kind], url: https(l.url) })),
      trailer: trailer ? `https://www.youtube-nocookie.com/embed/${trailer.playerUrl.split('/embed/')[1]}` : null,
      related: a.related.filter((r) => r.anime).map((r) => ({ relation: r.relationText, anime: toCard(r.anime, index) })),
    };
  });
}

/** Приметы тайтла для поиска в других базах. Первое имя — ромадзи. */
export async function shikiFacts(id) {
  const a = await oneAnime(id);
  if (!a) return null;
  return {
    names: [...new Set([a.name.english, a.name.alternative, ...a.synonyms].filter(Boolean))],
    russian: a.name.main,
    year: a.year,
    episodes: a.episodes_total,
    movie: a.type.value === 'movie',
    extra: EXTRA.has(a.type.value),
  };
}

/** Обратный поиск: номер Shikimori по приметам релиза из другой базы. */
export async function findShiki(c) {
  const { animes } = await gql(`{animes(limit:20,censored:true,search:${str(c.names[0].slice(0, 100))}){id russian name english synonyms kind episodes episodesAired airedOn{year}}}`);
  const hit = bestMatch(
    c,
    animes.map((a) => ({
      id: Number(a.id),
      names: [a.name, a.english, ...a.synonyms].filter(Boolean),
      russian: a.russian,
      year: a.airedOn?.year,
      episodes: a.episodes || a.episodesAired,
      movie: a.kind === 'movie',
      extra: EXTRA.has(a.kind),
    })),
  );
  return hit?.id ?? null;
}
