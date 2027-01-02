import { useState } from 'react';
import { Icon } from '../components/Icon';
import { RandomPick } from '../components/RandomPick';
import { CardSkeletons, ReleaseCard } from '../components/ReleaseCard';
import { Shelf } from '../components/Shelf';
import { ErrorState } from '../components/States';
import { WatchCard } from '../components/WatchCard';
import { titleOf, watchList } from '../lib/api';
import { useLoad, useTitle } from '../lib/hooks';
import { removeFromHistory, useHistory, useLibrary, useProgress, type HistoryEntry } from '../lib/store';

/** Подборки — это готовые запросы к каталогу: «Все» открывает тот же запрос в поиске. */
const SHELVES: [title: string, query: string][] = [
  ['Сейчас выходят', `status=ongoing&from=${new Date().getFullYear() - 1}`],
  ['Романтика', `genres=${encodeURIComponent('Романтика')}`],
  ['Фильмы на вечер', 'types=movie'],
  ['Короткие, до 13 серий', 'types=tv&max=13&status=released'],
  ['Лучшее по оценкам', 'sort=ranked'],
  ['Недавно добавленные', 'sort=added'],
];

export function HomePage() {
  const [random, setRandom] = useState(false);
  const first = useLoad(`shelf:${SHELVES[0]![1]}`, (s) => watchList(SHELVES[0]![1], 1, s));
  useTitle();
  return (
    <>
      <div className="home">
        <h1>АниПолка</h1>
        <button className="btn btn--accent" onClick={() => setRandom(true)}>
          <Icon name="reload" size={18} /> Что посмотреть?
        </button>
      </div>
      <Continue />
      {first.error ? <ErrorState error={first.error} onRetry={first.retry} /> : SHELVES.map(([title, query]) => <Ready key={query} title={title} query={query} />)}
      {random && <RandomPick onClose={() => setRandom(false)} />}
    </>
  );
}

function Ready({ title, query }: { title: string; query: string }) {
  const { data, error } = useLoad(`shelf:${query}`, (s) => watchList(query, 1, s));
  if (error || data?.data.length === 0) return null;
  return (
    <Shelf title={title} all={`/search?${query}`}>
      {data ? data.data.slice(0, 15).map((a) => <WatchCard key={a.id} item={a} />) : <CardSkeletons count={8} />}
    </Shelf>
  );
}

function Continue() {
  const history = useHistory();
  const progress = useProgress();
  const library = useLibrary();
  const done = (h: HistoryEntry) => !!progress[h.episodeId]?.done;
  // Досмотренное до последней серии и отмеченное «Просмотрено» продолжать незачем.
  const list = history.filter(
    (h) => library[h.card.id]?.status !== 'done' && !(done(h) && !h.card.is_ongoing && h.ordinal >= (h.card.episodes_total ?? 1)),
  );
  if (!list.length) return null;
  return (
    <Shelf title="Продолжить просмотр" all="/my">
      {list.slice(0, 15).map((h) => (
        <ReleaseCard
          key={h.card.id}
          release={h.card}
          // Без номера страница сама откроет серию после досмотренной.
          ep={done(h) ? undefined : h.ordinal}
          note={
            done(h)
              ? `Досмотрена ${h.ordinal} серия`
              : `${h.ordinal} серия${h.duration ? `, ещё ${Math.max(1, Math.round((h.duration - h.time) / 60))} мин` : ''}`
          }
          watched={done(h) ? 1 : h.duration ? h.time / h.duration : 0}
          action={
            <button className="card__remove" aria-label={`Убрать из истории: ${titleOf(h.card)}`} onClick={() => removeFromHistory(h.card.id)}>
              <Icon name="close" size={16} />
            </button>
          }
        />
      ))}
    </Shelf>
  );
}
