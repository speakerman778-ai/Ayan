import { Link, useParams } from 'react-router-dom';
import { DubList } from '../components/Dubs';
import { LibraryButtons } from '../components/LibraryButtons';
import { Poster } from '../components/Poster';
import { ReleaseCard } from '../components/ReleaseCard';
import { EmptyState, ErrorState } from '../components/States';
import { Similar } from '../components/Shelf';
import { WatchSection } from '../components/WatchSection';
import { ApiError, allOne, franchises, release as loadRelease, titleOf, watchOne } from '../lib/api';
import { useLoad, useTitle } from '../lib/hooks';
import type { Release, ReleaseFull } from '../lib/types';

export default function ReleasePage() {
  const { id = '' } = useParams();
  const { data, error, retry } = useLoad(`r:${id}`, (s) => loadRelease(id, s));
  useTitle(data && titleOf(data));
  if (error instanceof ApiError && error.status === 404) {
    return (
      <EmptyState title="Такого релиза нет">
        <p>Возможно, ссылка устарела. Найдите аниме в каталоге.</p>
        <Link className="btn btn--accent" to="/">
          Открыть каталог
        </Link>
      </EmptyState>
    );
  }
  if (error) return <Spare id={id} error={error} onRetry={retry} />;
  if (!data) return <ReleaseSkeleton />;
  return <Loaded key={data.id} release={data} />;
}

/** AniLiberty у зрителя не открывается: показываем карточку из своего указателя и серии AnimeVost. */
function Spare({ id, error, onRetry }: { id: string; error: Error; onRetry: () => void }) {
  const { data: r, error: none } = useLoad(`spare:${id}`, (s) => watchOne(id, s));
  if (none) return <ErrorState error={error} onRetry={onRetry} />;
  if (!r) return <ReleaseSkeleton />;
  return (
    <div className="release">
      <aside className="release__poster">
        <Poster release={r} eager />
      </aside>
      <div className="release__info">
        <h1>{titleOf(r)}</h1>
        <p className="release__facts">
          {[r.year, r.type?.description, r.episodes_total && `Серий: ${r.episodes_total}`].filter(Boolean).map((t) => (
            <span key={String(t)}>{t}</span>
          ))}
        </p>
        <div className="release__actions">
          <LibraryButtons release={r} />
        </div>
        <p className="notice">
          AniLiberty сейчас не открывается в вашей сети.{' '}
          {r.voices.some((v) => v.name === 'AnimeVost') ? 'Ниже серии в озвучке AnimeVost, их можно смотреть и скачать.' : 'Другой озвучки у этого аниме нет.'}{' '}
          <button className="link" onClick={onRetry}>
            Повторить
          </button>
        </p>
      </div>
      <WatchSection release={r} empty="Серии этого аниме есть только в AniLiberty. Попробуйте другую сеть." />
      <Similar query={`release=${r.id}`} />
    </div>
  );
}

export function ReleaseSkeleton() {
  return (
    <div className="release" aria-busy="true">
      <div className="release__poster">
        <div className="poster skeleton" />
      </div>
      <div className="release__info">
        <div className="skeleton line line--title" />
        <div className="skeleton line line--short" />
        <div className="skeleton line" />
        <div className="skeleton line" />
        <div className="skeleton line" />
      </div>
      <div className="watch">
        <div className="player skeleton" />
      </div>
    </div>
  );
}

function Loaded({ release: r }: { release: ReleaseFull }) {
  const count = r.episodes?.length ?? 0;
  const shiki = r.shikimori?.id ?? r.mal?.id ?? null;
  // Озвучки и трейлер из общей базы — дополнение: без них страница работает.
  const all = useLoad(shiki ? `all:${shiki}` : null, (s) => allOne(shiki!, s));
  // В AniLiberty встречаются ссылки на другую версию тайтла (например, «Хантер» 2011 → 1999).
  const info = all.data && !(r.year && all.data.year && Math.abs(r.year - all.data.year) > 1) ? all.data : undefined;
  const names = [...new Set([r.name.english, r.name.alternative])].filter((n) => n && n !== titleOf(r));
  const scores = [
    { name: 'AniLiberty', value: r.rating?.average },
    { name: 'Shikimori', value: r.shikimori?.rating },
    { name: 'MyAnimeList', value: r.mal?.rating },
  ].filter((s) => s.value);
  const voices = (r.members ?? []).filter((m) => m.role?.value === 'voicing').map((m) => m.nickname);

  return (
    <div className="release">
      <aside className="release__poster">
        <Poster release={r} eager />
      </aside>
      <div className="release__info">
        <h1>{titleOf(r)}</h1>
        {names.map((n) => (
          <p className="release__alt" key={n}>
            {n}
          </p>
        ))}
        <p className="release__facts">
          <span className={`tag${r.is_ongoing ? ' tag--accent' : ''}`}>{r.is_ongoing ? 'Выходит' : 'Завершён'}</span>
          {[
            r.year && [r.season?.description, r.year].filter(Boolean).join(' '),
            r.type?.description,
            `Серий: ${count}${r.episodes_total && r.episodes_total !== count ? ` из ${r.episodes_total}` : ''}`,
            r.average_duration_of_episode && `по ${r.average_duration_of_episode} мин`,
            r.age_rating?.label,
            r.is_ongoing && r.publish_day?.description && `день выхода: ${r.publish_day.description.toLowerCase()}`,
          ]
            .filter(Boolean)
            .map((t) => (
              <span key={String(t)}>{t}</span>
            ))}
        </p>
        <div className="release__actions">
          <LibraryButtons release={r} />
        </div>
        {r.notification && <p className="notice">{r.notification}</p>}
        <p className="release__text">{r.description?.trim() || 'Описания пока нет.'}</p>
        {!!r.genres?.length && (
          <p className="release__genres">
            {r.genres.map((g) => (
              <Link key={g.id} to={`/search?genres=${encodeURIComponent(g.name)}`}>
                {g.name}
              </Link>
            ))}
          </p>
        )}
        {scores.length > 0 && (
          <p className="release__scores">
            {scores.map((s) => (
              <span key={s.name}>
                <b>{s.value}</b> {s.name}
              </span>
            ))}
          </p>
        )}
        {shiki && (
          <p>
            <a className="link" href={`https://shikimori.io/animes/${shiki}`} target="_blank" rel="noreferrer">
              Страница на Шикимори
            </a>
          </p>
        )}
        {voices.length > 0 && <p className="muted">Озвучка: {voices.join(', ')}</p>}
      </div>
      <WatchSection
        release={r}
        shiki={info?.shiki}
        liberty={r.episodes}
        trailer={info?.trailer}
        empty={
          r.is_blocked_by_geo || r.is_blocked_by_copyrights
            ? 'AniLiberty закрыла просмотр этого релиза в вашем регионе или по требованию правообладателя.'
            : 'Серий пока нет. Они появятся здесь сразу после выхода озвучки.'
        }
      />
      {info && <DubList dubs={info.dubs} subs={info.subs} />}
      <Related release={r} />
      <Similar query={`release=${r.id}`} />
    </div>
  );
}

function Related({ release }: { release: Release }) {
  const { data, error, retry } = useLoad(`f:${release.id}`, (s) => franchises(release.id, s));
  if (error) {
    return (
      <p className="related muted">
        Связанные релизы не загрузились.{' '}
        <button className="link" onClick={retry}>
          Повторить
        </button>
      </p>
    );
  }
  return data?.map((f) => {
    const items = f.franchise_releases.filter((x) => x.release).sort((a, b) => a.sort_order - b.sort_order);
    if (items.length < 2) return null;
    return (
      <section className="related" key={f.id}>
        <h2>Франшиза «{f.name}»</h2>
        <div className="grid">
          {items.map(({ release: x }) => (
            <ReleaseCard key={x!.id} release={x!} badge={x!.id === release.id ? 'Вы здесь' : undefined} />
          ))}
        </div>
      </section>
    );
  });
}
