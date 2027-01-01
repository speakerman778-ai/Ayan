import type { Anime } from '../lib/types';
import { ReleaseCard } from './ReleaseCard';

/** Карточка из общей базы: пометка «Смотреть», если серии есть в AniLiberty или AnimeVost. */
export function AnimeCard({ anime: a, note }: { anime: Anime; note?: string }) {
  const badge = a.release || a.on_vost ? 'Смотреть' : a.status === 'anons' ? 'Анонс' : undefined;
  return <ReleaseCard release={a.release ? { ...a, ...a.release, shiki: undefined } : a} badge={badge} note={note} />;
}
