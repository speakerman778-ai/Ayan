import { Link, useParams } from 'react-router-dom';
import { AnimeCard } from '../components/AnimeCard';
import { DubList } from '../components/Dubs';
import { LibraryButtons } from '../components/LibraryButtons';
import { Poster } from '../components/Poster';
import { releaseUrl } from '../components/ReleaseCard';
import { EmptyState, ErrorState } from '../components/States';
import { VideoPlayer } from '../components/VideoPlayer';
import { ApiError, allOne, titleOf } from '../lib/api';
import { useLoad, useTitle } from '../lib/hooks';
import type { VideoSource } from '../lib/videoSource';
import { ReleaseSkeleton } from './ReleasePage';

const STATUS = { anons: 'Анонс', ongoing: 'Выходит', released: 'Завершён' };

/** Аниме из общей базы, которого может не быть в AniLiberty. */
export default function AnimePage() {
  const { id = '' } = useParams();
  const { data: a, error, retry } = useLoad(`all:${id}`, (s) => allOne(id, s));
  useTitle(a && titleOf(a));
  if (error instanceof ApiError && error.status === 404) return <EmptyState title="Такого аниме нет в базе" />;
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (!a) return <ReleaseSkeleton />;

  const names = [...new Set([a.name.english, a.name.alternative])].filter((n) => n && n !== titleOf(a));
  const own: VideoSource[] = a.trailer ? [{ kind: 'iframe', id: 'trailer', title: 'Трейлер', url: a.trailer }] : [];
  return (
    <div className="release" key={a.id}>
      <aside className="release__poster">
        <Poster release={a} eager />
      </aside>
      <div className="release__info">
        <h1>{titleOf(a)}</h1>
        {names.map((n) => (
          <p className="release__alt" key={n}>
            {n}
          </p>
        ))}
        <p className="release__facts">
          <span className={`tag${a.is_ongoing ? ' tag--accent' : ''}`}>{STATUS[a.status] ?? a.status}</span>
          {[a.year, a.type?.description, a.episodes_total && `Серий: ${a.episodes_total}`, a.duration && `по ${a.duration} мин`]
            .filter(Boolean)
            .map((t) => (
              <span key={String(t)}>{t}</span>
            ))}
        </p>
        <div className="release__actions">
          {a.release && (
            <Link className="btn btn--accent" to={releaseUrl(a.release)}>
              Смотреть в озвучке AniLiberty
            </Link>
          )}
          <LibraryButtons release={a} />
        </div>
        {!a.release && (
          <div className="notice">
            <p>
              {a.status === 'anons'
                ? 'Аниме ещё не вышло.'
                : a.watch.length
                  ? 'В озвучке AniLiberty этого аниме нет. Официально серии можно посмотреть здесь:'
                  : 'В озвучке AniLiberty этого аниме нет, официальные площадки в базе не указаны.'}
            </p>
            {a.watch.length > 0 && (
              <p className="release__actions">
                {a.watch.map((w) => (
                  <a key={w.url} className="btn" href={w.url} target="_blank" rel="noreferrer">
                    {w.name}
                  </a>
                ))}
              </p>
            )}
          </div>
        )}
        <p className="release__text">{a.description || 'Описания пока нет.'}</p>
        {a.genres.length > 0 && (
          <p className="release__genres">
            {a.genres.map((g) => (
              <Link key={g.id} to={`/all?genres=${g.id}`}>
                {g.name}
              </Link>
            ))}
          </p>
        )}
        <p className="release__scores">
          {a.score && (
            <span>
              <b>{a.score}</b> Shikimori
            </span>
          )}
          <a className="link" href={a.url} target="_blank" rel="noreferrer">
            Страница на Shikimori
          </a>
        </p>
      </div>
      <div className="watch watch--one">
        <VideoPlayer query={{ id: a.release ? String(a.release.id) : `s${a.shiki}`, shikimori: a.shiki, episode: 1 }} own={own} />
      </div>
      <DubList dubs={a.dubs} subs={a.subs} />
      {a.related.length > 0 && (
        <section className="related">
          <h2>Связанные аниме</h2>
          <div className="grid">
            {a.related.map((r) => (
              <AnimeCard key={`${r.anime.id}${r.relation}`} anime={r.anime} note={[r.relation, r.anime.year].filter(Boolean).join(' · ')} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
