// Общая база аниме (Shikimori): русские названия, озвучки, трейлеры, легальные площадки.
import { cached, collectAll } from './upstream.js';

const BASE = (process.env.SHIKIMORI_URL || 'https://shikimori.io').replace(/\/+$/, '');
const LIMIT = 50;
const GAP_MS = 230; // у Shikimori лимит 5 запросов в секунду

let queue = Promise.resolve();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function slot() {
  const turn = queue;
  queue = queue.then(() => pause(GAP_MS));
  return turn;
}

async function gql(query, retry = true) {
  await slot();
  const res = await fetch(`${BASE}/api/graphql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': 'AniPolka' },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 429 && retry) {
    await pause(1500);
    return gql(query, false);
  }
  if (!res.ok) throw new Error(`Shikimori ответил ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(`Shikimori: ${json.errors[0].message}`);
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

const CARD = 'id russian name kind score status episodes episodesAired airedOn{year} rating poster{mainUrl main2xUrl}';

/** Какие аниме из общей базы есть в AniLiberty: id Shikimori → релиз. */
const libertyIndex = () =>
  cached('liberty-index', 15 * 60_000, async () => {
    const map = new Map();
    for (const r of await collectAll('')) {
      const id = r.shikimori?.id ?? r.mal?.id;
      if (id && !map.has(String(id))) map.set(String(id), { id: r.id, alias: r.alias });
    }
    return map;
  });

const toCard = (a, index) => ({
  id: -Number(a.id), // минус, чтобы не пересекаться с id релизов AniLiberty
  shiki: Number(a.id),
  alias: '',
  name: { main: a.russian || a.name, english: a.name },
  type: { value: a.kind, description: KINDS[a.kind] ?? null },
  year: a.airedOn?.year ?? null,
  poster: a.poster ? { preview: a.poster.mainUrl, src: a.poster.main2xUrl } : null,
  is_ongoing: a.status === 'ongoing',
  status: a.status,
  score: a.score || null,
  episodes_total: a.episodes || a.episodesAired || null,
  age_rating: a.rating === 'rx' ? { label: '18+', is_adult: true } : null,
  release: index.get(String(a.id)) ?? null,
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

export function allAnime(q) {
  const { args, page } = listArgs(q);
  return cached(`shiki:${args}`, 10 * 60_000, async () => {
    const [index, { animes }] = await Promise.all([libertyIndex(), gql(`{animes(${args}){${CARD}}}`)]);
    return {
      data: animes.map((a) => toCard(a, index)),
      // Общего числа API не отдаёт: полная страница значит «может быть ещё».
      meta: { pagination: { total: null, current_page: page, total_pages: animes.length === LIMIT ? page + 1 : page } },
    };
  });
}

/** Сколько всего аниме: двоичный поиск последней непустой страницы. */
export const totalAnime = () =>
  cached('shiki-total', 24 * 60 * 60_000, async () => {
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
    const [index, { animes }] = await Promise.all([
      libertyIndex(),
      gql(`{animes(ids:${str(id)},limit:1){${CARD} english url duration description fandubbers fansubbers genres{id russian} externalLinks{kind url} videos{id kind name playerUrl} related{relationText anime{${CARD}}}}}`),
    ]);
    const a = animes[0];
    if (!a) return null;
    const trailer = a.videos.find((v) => v.kind === 'pv' && /^(https?:)?\/\/(www\.)?youtube\.com\/embed\//.test(v.playerUrl || ''));
    return {
      ...toCard(a, index),
      name: { main: a.russian || a.name, english: a.name, alternative: a.english },
      url: a.url,
      duration: a.duration || null,
      description: cleanText(a.description),
      genres: a.genres.map((g) => ({ id: g.id, name: g.russian })),
      dubs: [...new Set(a.fandubbers)],
      subs: [...new Set(a.fansubbers)],
      watch: a.externalLinks.filter((l) => WATCH[l.kind] && https(l.url)).map((l) => ({ name: WATCH[l.kind], url: https(l.url) })),
      trailer: trailer ? https(trailer.playerUrl.replace(/^\/\//, 'https://')) : null,
      related: a.related.filter((r) => r.anime).map((r) => ({ relation: r.relationText, anime: toCard(r.anime, index) })),
    };
  });
}
