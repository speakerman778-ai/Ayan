import type { Anime } from '../lib/types';
import { ReleaseCard } from './ReleaseCard';

/** Карточка из общей базы: если аниме есть в AniLiberty, ведёт сразу к просмотру. */
export function AnimeCard({ anime: a, note }: { anime: Anime; note?: string }) {
  const badge = a.release ? 'Смотреть' : a.status === 'anons' ? 'Анонс' : undefined;
  return <ReleaseCard release={a.release ? { ...a, ...a.release, shiki: undefined } : a} badge={badge} note={note} />;
}
