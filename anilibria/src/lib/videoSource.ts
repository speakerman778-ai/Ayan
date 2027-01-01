import type { Episode } from './types';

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
}

/**
 * Ответ `GET /api/player?id=10354&shikimori=64505&episode=3`.
 * `id` — номер релиза AniLiberty или `s<номер Shikimori>`, если релиза там нет.
 *
 * Ваш бэкенд (PLAYER_BACKEND_URL) получает те же параметры и возвращает только sources:
 *
 *   {
 *     "sources": [
 *       { "kind": "iframe", "id": "main", "title": "Моя озвучка", "url": "https://video.example.com/embed/10354?ep=3" }
 *     ]
 *   }
 */
export interface PlayerResponse {
  configured: boolean;
  sources: IframeSource[];
}

export interface PlayerQuery {
  id: string;
  shikimori?: number;
  episode?: number;
}
