import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { watchSimilar } from '../lib/api';
import { useLoad } from '../lib/hooks';
import { CardSkeletons } from './ReleaseCard';
import { WatchCard } from './WatchCard';

/** Полка: заголовок и ряд карточек, который листается вбок. */
export function Shelf({ title, all, children }: { title: string; all?: string; children: ReactNode }) {
  return (
    <section className="strip">
      <div className="strip__head">
        <h2>{title}</h2>
        {all && <Link to={all}>Все</Link>}
      </div>
      <div className="strip__row">{children}</div>
    </section>
  );
}

/** «Похожие аниме» на странице тайтла. Дополнение: при ошибке или пустом ответе просто не показываем. */
export function Similar({ query }: { query: string }) {
  const { data, error } = useLoad(`similar:${query}`, (s) => watchSimilar(query, s));
  if (error || data?.length === 0) return null;
  return (
    <div className="related">
      <Shelf title="Похожие аниме">{data ? data.map((a) => <WatchCard key={a.id} item={a} />) : <CardSkeletons count={6} />}</Shelf>
    </div>
  );
}
