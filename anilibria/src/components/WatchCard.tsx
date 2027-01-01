import type { Watchable } from '../lib/types';
import { ReleaseCard } from './ReleaseCard';

/** Карточка тайтла с видео: озвучки и сколько серий можно включить. */
export function WatchCard({ item: a }: { item: Watchable }) {
  const ready = Math.max(0, ...a.voices.map((v) => v.episodes ?? 0));
  const count = ready && a.episodes_total && ready < a.episodes_total ? `${ready} из ${a.episodes_total} эп.` : ready ? `${ready} эп.` : null;
  return (
    <ReleaseCard
      release={a}
      badge={a.is_ongoing ? 'Выходит' : undefined}
      voices={a.voices}
      note={[a.year, a.type?.description, count].filter(Boolean).join(' · ')}
    />
  );
}
