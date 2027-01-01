import type { Episode, Span } from './types';

/**
 * Источник видео на странице аниме.
 *
 * - `files`  — серии играют во встроенном плеере: HLS от AniLiberty, MP4 от AnimeVost;
 * - `iframe` — чужой плеер целиком: трейлер YouTube или то, что вернул `/api/player`.
 *
 * Чтобы добавить источник, допишите его в список `sources` в <WatchSection/>.
 */
export type VideoSource = FilesSource | IframeSource;

interface SourceBase {
  id: string;
  /** Подпись на кнопке. */
  title: string;
}

export interface FilesSource extends SourceBase {
  kind: 'files';
  episodes: Episode[];
}

export interface IframeSource extends SourceBase {
  kind: 'iframe';
  /** Только https. */
  url: string;
  episodes?: BackendEpisode[];
}

/** Прямой поток от вашего бэкенда: играет во встроенном плеере, его можно скачать. */
export interface DirectSource extends SourceBase {
  kind: 'hls' | 'mp4';
  url: string;
  opening?: Span;
  ending?: Span;
  episodes?: BackendEpisode[];
}

/** Серия озвучки от бэкенда. */
export interface BackendEpisode {
  ordinal: number;
  url: string;
  name?: string | null;
  opening?: Span;
  ending?: Span;
}

/**
 * Ответ `GET /api/player?shikimori_id=64505&id=10354&episode=3`.
 * `id` необязателен: номер релиза AniLiberty или `s<номер Shikimori>`, если релиза там нет.
 *
 * Ваш бэкенд (PLAYER_BACKEND_URL) получает те же параметры и возвращает только sources:
 *
 *   {
 *     "sources": [
 *       { "kind": "iframe", "id": "main", "title": "Моя озвучка", "url": "https://video.example.com/embed/10354?ep=3" },
 *       { "kind": "hls", "id": "4k", "title": "Поток 4K", "url": "https://video.example.com/10354/3/master.m3u8",
 *         "opening": { "start": 62, "stop": 152 } }
 *     ]
 *   }
 *
 * Можно короче и сразу всем сезоном: `name` вместо `title`, `type` вместо `kind`, `episodes: [{ number, url }]` вместо `url`.
 * Каждая запись становится отдельной кнопкой озвучки.
 */
export interface PlayerResponse {
  configured: boolean;
  sources: (IframeSource | DirectSource)[];
}

export interface PlayerQuery {
  id: string;
  shikimori?: number;
  episode?: number;
}
