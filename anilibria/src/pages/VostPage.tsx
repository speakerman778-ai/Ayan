import { Navigate, useLocation, useParams } from 'react-router-dom';
import { LibraryButtons } from '../components/LibraryButtons';
import { Poster } from '../components/Poster';
import { EmptyState, ErrorState } from '../components/States';
import { Similar } from '../components/Shelf';
import { WatchSection } from '../components/WatchSection';
import { ApiError, titleOf, vostOne } from '../lib/api';
import { useLoad, useTitle } from '../lib/hooks';
import { ReleaseSkeleton } from './ReleasePage';

/** Релиз из ленты AnimeVost. Если тайтл узнан, открываем его полную страницу. */
export default function VostPage() {
  const { id = '' } = useParams();
  const { search } = useLocation();
  const { data: r, error, retry } = useLoad(`vost-one:${id}`, (s) => vostOne(id, s));
  useTitle(r && titleOf(r));
  if (error instanceof ApiError && error.status === 404) return <EmptyState title="Такого релиза нет" />;
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (!r) return <ReleaseSkeleton />;
  if (r.shiki) return <Navigate replace to={`/anime/${r.shiki}${search}`} />;
  const card = { ...r, shiki: undefined };
  return (
    <div className="release">
      <aside className="release__poster">
        <Poster release={r} eager />
      </aside>
      <div className="release__info">
        <h1>{titleOf(r)}</h1>
        {r.name.english && <p className="release__alt">{r.name.english}</p>}
        <p className="release__facts">
          {[r.year, r.type?.description, `Серий: ${r.episodes.length}`].filter(Boolean).map((t) => (
            <span key={String(t)}>{t}</span>
          ))}
        </p>
        <div className="release__actions">
          <LibraryButtons release={card} />
        </div>
        <p className="release__text">{r.description || 'Описания пока нет.'}</p>
        <p>
          <a className="link" href={`https://shikimori.io/animes?search=${encodeURIComponent(r.name.english || titleOf(r))}`} target="_blank" rel="noreferrer">
            Найти на Шикимори
          </a>
        </p>
      </div>
      <WatchSection release={card} vost={r.episodes} empty="Серий пока нет." />
      <Similar query={`vost=${id}`} />
    </div>
  );
}
