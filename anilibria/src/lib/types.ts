// Формы ответов AniLiberty API v1. Почти все поля могут прийти пустыми,
// поэтому интерфейс нигде не рассчитывает на их наличие.
export interface Ref<T extends string | number = string> {
  value: T | null;
  label?: string | null;
  description?: string | null;
}

export interface Picture {
  src?: string | null;
  preview?: string | null;
  thumbnail?: string | null;
  /** Такой же постер из другой базы: на случай, если AniLiberty не открывается. */
  spare?: string | null;
  optimized?: { src?: string | null; preview?: string | null; thumbnail?: string | null } | null;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Release {
  id: number;
  alias: string;
  name: { main: string | null; english?: string | null; alternative?: string | null };
  type?: Ref | null;
  year?: number | null;
  season?: Ref | null;
  poster?: Picture | null;
  rating?: { average: number | null; votes: number } | null;
  shikimori?: { id?: number | null; url: string; rating: number | null } | null;
  mal?: { id?: number | null; url: string; rating: number | null } | null;
  is_ongoing?: boolean;
  is_in_production?: boolean;
  is_blocked_by_geo?: boolean;
  is_blocked_by_copyrights?: boolean;
  age_rating?: { label: string; is_adult: boolean } | null;
  publish_day?: Ref<number> | null;
  description?: string | null;
  notification?: string | null;
  episodes_total?: number | null;
  average_duration_of_episode?: number | null;
  genres?: Genre[];
}

export interface Span {
  start: number | null;
  stop: number | null;
}

export interface Episode {
  id: string;
  name?: string | null;
  ordinal: number;
  opening?: Span | null;
  ending?: Span | null;
  preview?: Picture | null;
  hls_480?: string | null;
  hls_720?: string | null;
  hls_1080?: string | null;
  hls_1440?: string | null;
  hls_2160?: string | null;
  /** Один адрес без разбивки по качеству: HLS-манифест, уровни внутри него, или MP4 при `direct`. */
  stream?: string | null;
  /** Ссылки ведут на готовые MP4, а не на HLS-плейлисты. */
  direct?: boolean;
  duration?: number | null;
  sort_order?: number;
}

export interface Member {
  id: string;
  nickname: string;
  role?: Ref | null;
}

export interface ReleaseFull extends Release {
  episodes?: Episode[];
  members?: Member[];
}

export interface LatestRelease extends Release {
  latest_episode?: (Episode & { published_at?: string | null }) | null;
}

export interface Franchise {
  id: string;
  name: string;
  franchise_releases: { id: string; sort_order: number; release: Release | null }[];
}

export interface ScheduleItem {
  release: Release;
  full_season_is_released: boolean;
  published_release_episode: Episode | null;
  next_release_episode_number: number | null;
}

export interface Page<T> {
  data: T[];
  /** Откуда взяты данные, если основной источник не ответил. */
  source?: string;
  /** Видеоисточники, которые не ответили. */
  missing?: string[];
  meta: { pagination: { total: number | null; current_page: number; total_pages: number } };
}

/** Тайтл, у которого есть видео (`/api/watch`). */
export interface Watchable extends Pick<Release, 'id' | 'alias' | 'name' | 'type' | 'year' | 'poster' | 'is_ongoing' | 'age_rating' | 'episodes_total'> {
  shiki?: number;
  vost?: number;
  score: number | null;
  /** Озвучки и сколько серий в каждой можно включить сейчас; null — точное число неизвестно. */
  voices: { name: string; episodes: number | null }[];
}

/** Аниме из общей базы (`/api/all`). У таких id отрицательный, настоящий номер лежит в shiki. */
export interface Anime extends Pick<Release, 'id' | 'alias' | 'name' | 'type' | 'year' | 'poster' | 'is_ongoing' | 'age_rating' | 'episodes_total'> {
  shiki: number;
  status: 'anons' | 'ongoing' | 'released';
  score: number | null;
  /** Тот же тайтл в AniLiberty, если он там есть. */
  release: { id: number; alias: string } | null;
  /** Есть в AnimeVost (по указателю сервера). */
  on_vost?: boolean;
}

export interface AnimeFull extends Anime {
  source: string;
  url: string;
  duration: number | null;
  description: string;
  genres: { id: string; name: string }[];
  dubs: string[];
  subs: string[];
  watch: { name: string; url: string }[];
  trailer: string | null;
  related: { relation: string | null; anime: Anime }[];
}

/** Релиз из ленты AnimeVost. */
export interface VostRelease extends Pick<Release, 'id' | 'alias' | 'name' | 'type' | 'year' | 'poster' | 'episodes_total'> {
  vost: number;
  /** Например «1-10 из 12+». */
  progress: string | null;
}

export interface VostFull extends VostRelease {
  description: string;
  /** Номер Shikimori, если тайтл узнан. */
  shiki: number | null;
  episodes: Episode[];
}
