// AnimeVost: второй источник видео. Серии лежат обычными MP4 (720p и 480p).
import { UA, env, inBrowser, snapshot } from './env.js';
import { bestMatch, key, shelf } from './match.js';
import { EXTRA, findShiki, libertyHit, shikiFacts } from './shikimori.js';
import { cached } from './upstream.js';
import { PARTS } from './vostParts.js';

const BASE = (env.ANIMEVOST_URL || 'https://api.animevost.org/v1').replace(/\/+$/, '');
export const PAGE = 40; // больше API не отдаёт
const HOUR = 60 * 60_000;

async function call(path, form) {
  const res = await fetch(`${BASE}/${path}`, {
    ...(form ? { method: 'POST', body: new URLSearchParams(form) } : {}),
    headers: { Accept: 'application/json', ...UA },
    signal: AbortSignal.timeout(10_000),
  });
  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error(`AnimeVost ответил ${res.status} не в JSON`);
  }
  // «Ничего не найдено» — обычный ответ, остальное — сбой.
  if (json?.error) {
    if (/не найден/i.test(json.error)) return null;
    throw new Error(`AnimeVost: ${json.error}`);
  }
  if (!res.ok) throw new Error(`AnimeVost ответил ${res.status}`);
  return json;
}

const https = (u) => (/^https?:\/\//.test(u || '') ? u.replace(/^http:/, 'https:') : null);

/** «Русское / Romaji [1-12 из 12]» → части названия и число серий. */
export function parseTitle(title) {
  const text = String(title || '');
  const bracket = text.indexOf(' [');
  const names = (bracket < 0 ? text : text.slice(0, bracket)).split(' / ');
  const total = /из\s+(\d+)(\+?)/.exec(text);
  return {
    russian: names[0].trim(),
    romaji: names.slice(1).join(' / ').trim(),
    progress: /\[([^\]]+)\]/.exec(text)?.[1] ?? null,
    episodes: total && !total[2] ? Number(total[1]) : null,
  };
}

function toCandidate(r) {
  const t = parseTitle(r.title);
  return {
    id: r.id,
    names: [t.romaji || t.russian],
    russian: t.russian,
    type: r.type || null,
    genres: String(r.genre || '').split(',').map((g) => g.trim()).filter(Boolean),
    poster: https(r.urlImagePreview),
    year: Number.parseInt(r.year, 10) || null,
    episodes: t.episodes,
    movie: /фильм/i.test(r.type || '') && !/коротк/i.test(r.type || ''),
  };
}

const toCard = (r) => {
  const t = parseTitle(r.title);
  return {
    id: -(1e9 + Number(r.id)), // не пересекается ни с AniLiberty, ни с общей базой
    vost: Number(r.id),
    alias: '',
    name: { main: t.russian, english: t.romaji || null },
    type: { value: null, description: r.type || null },
    year: Number.parseInt(r.year, 10) || null,
    poster: https(r.urlImagePreview) ? { preview: https(r.urlImagePreview) } : null,
    progress: t.progress,
    episodes_total: t.episodes,
  };
};

const lastPage = (page) => cached(`vost-last:${page}`, 5 * 60_000, () => call(`last?page=${page}&quantity=${PAGE}`));

/** Лента свежих релизов, дальше по страницам весь каталог AnimeVost. Тайтлы, которые уже есть в AniLiberty, пропускаем. */
export async function vostLast(query) {
  const page = Math.min(1000, Math.max(1, Number.parseInt(query.page, 10) || 1));
  // Без указателя AniLiberty лента важнее, чем отсутствие повторов.
  const [json, has] = await Promise.all([lastPage(page), libertyHit().catch(() => () => null)]);
  const total = json?.state?.count ?? 0;
  return {
    data: (json?.data ?? []).filter((r) => !has(toCandidate(r))).map(toCard),
    meta: { pagination: { total, current_page: page, total_pages: Math.max(1, Math.ceil(total / PAGE)) } },
  };
}

export function toEpisodes(vostId, list) {
  const number = (e) => Number(/^(\d+)(?:-\d+)?\s*серия/i.exec(e.name || '')?.[1]) || null;
  const sorted = list.filter((e) => https(e.hd) || https(e.std)).sort((a, b) => (number(a) ?? 1e6) - (number(b) ?? 1e6));
  const used = new Set(sorted.map(number).filter(Boolean));
  const taken = new Set();
  let extra = Math.max(0, ...used);
  const span = (m) => (Number.isFinite(m?.start) && Number.isFinite(m?.end) ? { start: m.start, stop: m.end } : null);
  return sorted.map((e) => {
    const n = number(e);
    const own = n && !taken.has(n);
    const ordinal = own ? n : ++extra; // «Фильм», «OVA» и повторы нумеруем после серий
    taken.add(ordinal);
    return {
      id: `vost:${vostId}:${ordinal}`,
      ordinal,
      name: own && /^\d+\s*серия$/i.test(e.name) ? null : e.name,
      direct: true,
      hls_720: https(e.hd),
      hls_480: https(e.std),
      preview: https(e.preview) ? { preview: https(e.preview), thumbnail: https(e.preview) } : null,
      opening: span(e.markers?.opening),
      ending: span(e.markers?.ending),
    };
  });
}

const playlist = (id) => cached(`vost-list:${id}`, 5 * 60_000, async () => toEpisodes(id, (await call('playlist', { id })) ?? []));

const search = (name) =>
  cached(`vost-search:${name}`, HOUR, async () => ((await call('search', { name }))?.data ?? []).map((r) => ({ ...toCandidate(r), title: r.title })));

/** Релиз AnimeVost по номеру Shikimori: ищем по названию и сверяем год, сезон и серии. */
async function lookup(shiki) {
  const part = PARTS[shiki];
  if (part) {
    const r = (await call('info', { id: part[0] }))?.data?.[0];
    if (r) return { id: part[0], title: r.title, from: part[1], to: part[2] };
  }
  const a = await shikiFacts(shiki);
  if (!a) return null;
  const known = () => bestMatch(a, candidates(a));
  // В браузере указатель уже готов, а на «ничего не найдено» AnimeVost отвечает ошибкой CORS.
  if (inBrowser) {
    await warmVost();
    return known();
  }
  const short = a.names[0].split(/[:(]/)[0].trim();
  const queries = [...new Set([a.names[0], short, a.russian].filter((q) => q && q.length > 1))];
  for (const q of queries) {
    const hit = bestMatch(a, await search(q));
    if (hit) return hit;
  }
  // Поиск AnimeVost спотыкается о знаки препинания («Re:Zero»): проверяем свой указатель.
  const spare = known();
  if (spare) return spare;
  if (!indexAt) void warmVost();
  return null;
}

export async function vostFor(shiki) {
  const hit = await cached(`vost-for:${shiki}`, HOUR, () => lookup(shiki));
  if (!hit) return { found: false, episodes: [] };
  let episodes = await playlist(hit.id);
  // Часть склеенного сезона показываем с первой серии, как отдельный тайтл.
  if (hit.from) episodes = episodes.filter((e) => e.ordinal >= hit.from && e.ordinal <= hit.to).map((e) => ({ ...e, ordinal: e.ordinal - hit.from + 1 }));
  return { found: episodes.length > 0, title: hit.title, episodes };
}

export async function vostRelease(id) {
  const episodes = await playlist(id);
  return { found: episodes.length > 0, episodes };
}

/** Страница релиза из ленты: находит тот же тайтл в общей базе. */
export const vostOne = (id) =>
  cached(`vost-one:${id}`, 5 * 60_000, async () => {
    const r = (await call('info', { id }))?.data?.[0];
    if (!r) return null;
    const c = toCandidate(r);
    const [shiki, episodes] = await Promise.all([findShiki(c).catch(() => null), playlist(id)]);
    const text = String(r.description || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/\n\s*\n\s*\n/g, '\n\n').trim();
    return { ...toCard(r), description: text, shiki, episodes };
  });

// Указатель «что есть в AnimeVost» для пометок в списках. Собирается в фоне,
// списки его не ждут: пока он не готов, пометок просто нет.
let index = new Map();
const candidates = (a) => [...a.names.map(key), key(a.russian), shelf(a)].flatMap((k) => (k && index.get(k)) || []);
let indexAt = 0;
let building = null;
async function build() {
  const first = await lastPage(1);
  const pages = Math.ceil(first.state.count / PAGE);
  const next = new Map();
  const seen = new Set();
  const put = (c) => {
    if (seen.has(c.id)) return;
    seen.add(c.id);
    for (const k of new Set([key(c.names[0]), key(c.russian), shelf(c)])) if (k) next.set(k, [...(next.get(k) ?? []), c]);
  };
  const add = (json) => (json?.data ?? []).forEach((r) => put({ ...toCandidate(r), title: r.title }));
  add(first);
  const saved = await snapshot();
  if (saved) {
    saved.vost.forEach(put);
    index = next;
    indexAt = Date.now();
    return;
  }
  let n = 2;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (n <= pages) add(await call(`last?page=${n++}&quantity=${PAGE}`));
    }),
  );
  index = next;
  indexAt = Date.now();
}
export function warmVost() {
  if (building || Date.now() - indexAt < 6 * HOUR) return building;
  building = build()
    .catch((e) => {
      console.error('Список AnimeVost:', e.message);
      indexAt = Date.now() - 6 * HOUR + 5 * 60_000; // повтор через 5 минут
    })
    .finally(() => (building = null));
  return building;
}
/** Всё содержимое указателя: для сборки без сервера. */
export const vostIndex = () => [...new Set([...index.values()].flat())];
/** Кандидат, который откроется у этого тайтла. */
export const vostHit = (card) => {
  const names = [card.name.english, card.name.alternative].filter(Boolean);
  const target = { names, russian: card.name.main, year: card.year, episodes: card.episodes_total, movie: card.type?.value === 'movie', extra: EXTRA.has(card.type?.value) };
  return bestMatch(target, candidates(target));
};
export const inVost = (card) => !!PARTS[card.shiki] || !!vostHit(card);
