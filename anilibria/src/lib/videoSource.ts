/**
 * Источник видео на странице аниме.
 *
 * - `hls`    — встроенный плеер на ссылках официального API AniLiberty v1;
 * - `iframe` — любой внешний плеер, адрес которого отдал `/api/player`.
 *
 * Чтобы добавить новый вид источника, допишите его сюда и в <VideoPlayer/>.
 */
export type VideoSource = HlsSource | IframeSource;

interface SourceBase {
  /** Уникален в пределах одной серии. */
  id: string;
  /** Название на кнопке: «AniLiberty», «Дубляж студии…». */
  title: string;
}

export interface HlsSource extends SourceBase {
  kind: 'hls';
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
 * Ваш бэкенд (PLAYER_ENDPOINT) получает те же параметры и возвращает только sources:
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
