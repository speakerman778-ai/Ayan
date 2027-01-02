import type { PlayerQuery, PlayerResponse } from './videoSource';
import type { Anime, AnimeFull, Franchise, Genre, LatestRelease, Page, Picture, Ref, Release, ReleaseFull, ScheduleItem, VostFull, VostRelease, Watchable, Episode } from './types';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Сайт собран без сервера (npm run build:static). */
export const STATIC = import.meta.env.MODE === 'static';

async function get<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Pick<Response, 'ok' | 'status' | 'json'>;
  try {
    if (STATIC) {
      const { status, data } = await (await import('./browserApi')).browserApi(url);
      signal?.throwIfAborted();
      if (status === 502 && !navigator.onLine) throw new Error('offline');
      res = { status, ok: status === 200, json: async () => data };
    } else res = await fetch(url, { signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError('Нет связи с сервером. Проверьте интернет.', 0);
  }
  if (!res.ok) {
    throw new ApiError(
      res.status === 404
        ? 'Такой страницы в базе нет.'
        : res.status === 429
          ? 'Слишком много запросов подряд. Подождите минуту.'
          : `Сервер с данными сейчас не отвечает (код ${res.status}).`,
      res.status,
    );
  }
  return (await res.json()) as T;
}

const V1 = '/api/v1';
export const PAGE_SIZE = 50; // максимум, который разрешает API

export interface Filters {
  q: string;
  genres: string[];
  types: string[];
  seasons: string[];
  from: string;
  to: string;
  status: string;
  sort: string;
}

export const DEFAULT_SORT = 'FRESH_AT_DESC';
export const SORTS: [value: string, label: string][] = [
  ['FRESH_AT_DESC', 'Новинки'],
  ['POPULAR_DESC', 'Популярное'],
  ['RATING_DESC', 'По рейтингу'],
  ['YEAR_DESC', 'Год: сначала новые'],
  ['YEAR_ASC', 'Год: сначала старые'],
  ['NAME_ASC', 'По названию: А–Я'],
  ['NAME_DESC', 'По названию: Я–А'],
];
// Таких сортировок в API нет: их считает наш сервер по всей базе.
const LOCAL_SORTS = new Set(['POPULAR_DESC', 'NAME_ASC', 'NAME_DESC']);

export function catalog(f: Filters, page: number, signal?: AbortSignal) {
  const p = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (f.q) p.set('f[search]', f.q);
  if (f.genres.length) p.set('f[genres]', f.genres.join());
  f.types.forEach((t) => p.append('f[types][]', t));
  f.seasons.forEach((s) => p.append('f[seasons][]', s));
  if (f.from) p.set('f[years][from_year]', f.from);
  if (f.to) p.set('f[years][to_year]', f.to);
  if (f.status) p.append('f[publish_statuses][]', f.status);
  const local = LOCAL_SORTS.has(f.sort);
  p.set(local ? 'sort' : 'f[sorting]', f.sort);
  return get<Page<Release>>(`${local ? '/api/catalog/sorted' : `${V1}/anime/catalog/releases`}?${p}`, signal);
}

export interface References {
  genres: Genre[];
  types: Ref[];
  seasons: Ref[];
  years: number[];
}

export async function references(signal?: AbortSignal): Promise<References> {
  const ref = <T,>(name: string) => get<T>(`${V1}/anime/catalog/references/${name}`, signal);
  const [genres, types, seasons, years] = await Promise.all([
    ref<Genre[]>('genres'),
    ref<Ref[]>('types'),
    ref<Ref[]>('seasons'),
    ref<number[]>('years'),
  ]);
  return { genres, types, seasons, years: years.toSorted((a, b) => b - a) };
}

export const quickSearch = (q: string, signal?: AbortSignal) =>
  get<Release[]>(`${V1}/app/search/releases?${new URLSearchParams({ query: q })}`, signal);
export const release = (idOrAlias: string, signal?: AbortSignal) =>
  get<ReleaseFull>(`${V1}/anime/releases/${encodeURIComponent(idOrAlias)}`, signal);
export const franchises = (id: number, signal?: AbortSignal) =>
  get<Franchise[]>(`${V1}/anime/franchises/release/${id}`, signal);
export const latest = (page: number, signal?: AbortSignal) =>
  get<Page<LatestRelease>>(`${V1}/anime/releases/latest?page=${page}&limit=${PAGE_SIZE}`, signal);
export const scheduleWeek = (signal?: AbortSignal) => get<ScheduleItem[]>(`${V1}/anime/schedule/week`, signal);

export const watchList = (query: string, page: number, signal?: AbortSignal) =>
  get<Page<Watchable>>(`/api/watch?${query}${query && '&'}page=${page}`, signal);
export const watchRandom = (genre: string, skip: number[]) =>
  get<{ data: Watchable | null }>(`/api/watch/random?${new URLSearchParams({ genres: genre, skip: skip.join() })}`).then((r) => r.data);
export const watchSimilar = (query: string, signal?: AbortSignal) => get<{ data: Watchable[] }>(`/api/watch/similar?${query}`, signal).then((r) => r.data);
export const watchOne = (id: string, signal?: AbortSignal) => get<Watchable>(`/api/watch/one?id=${encodeURIComponent(id)}`, signal);
export const watchFilters = (signal?: AbortSignal) =>
  get<Record<'genres' | 'types' | 'voices', { id: string; name: string }[]>>('/api/watch/filters', signal);
export const allAnime = (query: string, page: number, signal?: AbortSignal) =>
  get<Page<Anime>>(`/api/all?${query}${query && '&'}page=${page}`, signal);
export const allOne = (id: string | number, signal?: AbortSignal) =>
  get<AnimeFull>(`/api/all/${encodeURIComponent(id)}`, signal);
export const allTotal = (signal?: AbortSignal) => get<{ total: number }>('/api/all/total', signal);
export const allFilters = (signal?: AbortSignal) =>
  get<Record<'genres' | 'types', { id: string; name: string }[]>>('/api/all/filters', signal);
export const vostLast = (page: number, signal?: AbortSignal) => get<Page<VostRelease>>(`/api/vost/last?page=${page}`, signal);
export const vostOne = (id: string, signal?: AbortSignal) => get<VostFull>(`/api/vost/${encodeURIComponent(id)}`, signal);
export const vostFind = (q: { release: number } | { shikimori: number }, signal?: AbortSignal) =>
  get<{ found: boolean; title?: string; episodes: Episode[] }>(`/api/vost/find?${new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)]))}`, signal);
export function playerSources(q: PlayerQuery, signal?: AbortSignal) {
  const p = new URLSearchParams({ id: q.id });
  if (q.shikimori) p.set('shikimori_id', String(q.shikimori));
  if (q.episode !== undefined) p.set('episode', String(q.episode));
  return get<PlayerResponse>(`/api/player?${p}`, signal);
}

export function picture(p: Picture | null | undefined, size: 'preview' | 'thumbnail'): string | null {
  const url = p?.optimized?.[size] || p?.[size] || p?.optimized?.src || p?.src || null;
  if (!STATIC || !url?.startsWith('/')) return url;
  probe(url);
  return host ? host + url : (p?.spare ?? null);
}

/** Картинки AniLiberty: если основной адрес у зрителя молчит, берём зеркало, а без них запасной постер из другой базы. */
const HOSTS = ['https://anilibria.top', 'https://aniliberty.top', 'https://api.anilibria.app'];
let host: string | null = HOSTS[0]!;
let probed = false;
const hostSubs = new Set<() => void>();
export const onHost = (f: () => void) => (hostSubs.add(f), () => void hostSubs.delete(f));
export const imageHost = () => host;
function probe(path: string) {
  if (probed) return;
  probed = true;
  const open = (h: string) =>
    new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(h);
      img.onerror = reject;
      setTimeout(reject, 6000);
      img.src = h + path;
    });
  const set = (h: string | null) => {
    host = h;
    hostSubs.forEach((f) => f());
  };
  open(HOSTS[0]!).catch(() => Promise.any(HOSTS.slice(1).map(open)).then(set, () => set(null)));
}

export const titleOf = (r: Pick<Release, 'name' | 'id'>) =>
  r.name?.main || r.name?.english || r.name?.alternative || `Релиз № ${r.id}`;
