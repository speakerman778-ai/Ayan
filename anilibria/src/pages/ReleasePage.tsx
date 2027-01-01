import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Player, clock } from '../components/Player';
import { Poster } from '../components/Poster';
import { ReleaseCard } from '../components/ReleaseCard';
import { EmptyState, ErrorState } from '../components/States';
import { ApiError, franchises, picture, release as loadRelease, titleOf } from '../lib/api';
import { useLoad, useTitle } from '../lib/hooks';
import { setWatched, toggleFavorite, toggleStatus, useHistory, useLibrary, useProgress } from '../lib/store';
import type { Episode, Release, ReleaseFull } from '../lib/types';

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
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (!data) return <Skeleton />;
  return <Loaded key={data.id} release={data} />;
}

function Skeleton() {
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
  const episodes = useMemo(
    () => (r.episodes ?? []).toSorted((a, b) => (a.sort_order ?? a.ordinal) - (b.sort_order ?? b.ordinal)),
    [r],
  );
  const saved = useLibrary()[r.id];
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
            `Серий: ${episodes.length}${r.episodes_total && r.episodes_total !== episodes.length ? ` из ${r.episodes_total}` : ''}`,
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
          <button className="btn" aria-pressed={!!saved?.favorite} onClick={() => toggleFavorite(r)}>
            <Icon name="heart" size={18} fill={saved?.favorite} /> {saved?.favorite ? 'В избранном' : 'В избранное'}
          </button>
          <button className="btn" aria-pressed={saved?.status === 'watching'} onClick={() => toggleStatus(r, 'watching')}>
            Смотрю
          </button>
          <button className="btn" aria-pressed={saved?.status === 'planned'} onClick={() => toggleStatus(r, 'planned')}>
            {saved?.status === 'planned' ? 'В планах' : 'В планы'}
          </button>
        </div>
        {r.notification && <p className="notice">{r.notification}</p>}
        <p className="release__text">{r.description?.trim() || 'Описания пока нет.'}</p>
        {!!r.genres?.length && (
          <p className="release__genres">
            {r.genres.map((g) => (
              <Link key={g.id} to={`/?genres=${g.id}`}>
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
        {voices.length > 0 && <p className="muted">Озвучка: {voices.join(', ')}</p>}
      </div>
      {episodes.length ? (
        <Watch release={r} episodes={episodes} />
      ) : (
        <div className="watch">
          <div className="player player--none">
            <p>
              {r.is_blocked_by_geo || r.is_blocked_by_copyrights
                ? 'AniLiberty закрыла просмотр этого релиза в вашем регионе или по требованию правообладателя.'
                : 'Серий пока нет. Они появятся здесь сразу после выхода озвучки.'}
            </p>
          </div>
        </div>
      )}
      <Related release={r} />
    </div>
  );
}

function Watch({ release: r, episodes }: { release: ReleaseFull; episodes: Episode[] }) {
  const [params, setParams] = useSearchParams();
  const progress = useProgress();
  const history = useHistory();
  // Без номера в адресе открываем серию, на которой остановились.
  const [initial] = useState(() => {
    const i = episodes.findIndex((e) => e.id === history.find((h) => h.card.id === r.id)?.episodeId);
    if (i < 0) return 0;
    return progress[episodes[i]!.id]?.done && episodes[i + 1] ? i + 1 : i;
  });
  const asked = params.get('ep');
  const found = asked === null ? -1 : episodes.findIndex((e) => String(e.ordinal) === asked);
  const index = found >= 0 ? found : initial;
  const episode = episodes[index]!;
  const select = (e: Episode) => setParams({ ep: String(e.ordinal) }, { replace: true, preventScrollReset: true });

  const [find, setFind] = useState('');
  const shown = find.trim()
    ? episodes.filter((e) => String(e.ordinal) === find.trim() || e.name?.toLowerCase().includes(find.trim().toLowerCase()))
    : episodes;

  useEffect(() => {
    const list = document.querySelector<HTMLElement>('.episodes ul');
    const item = list?.querySelector<HTMLElement>('[aria-current]');
    if (list && item) list.scrollTop = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
  }, [episode.id]);

  return (
    <div className="watch">
      <div>
        <Player release={r} episode={episode} prev={episodes[index - 1]} next={episodes[index + 1]} onSelect={select} />
        <p className="watch__now">
          <b>{episode.ordinal} серия</b>
          {episode.name && ` · ${episode.name}`}
        </p>
      </div>
      <section className="episodes" aria-label="Серии">
        <div className="episodes__head">
          <h2>Серии</h2>
          {episodes.length > 24 && (
            <input
              className="field"
              value={find}
              onChange={(e) => setFind(e.target.value)}
              placeholder="Номер или название"
              aria-label="Найти серию"
            />
          )}
        </div>
        <ul>
          {shown.map((e) => {
            const p = progress[e.id];
            const thumb = picture(e.preview, 'thumbnail');
            return (
              <li key={e.id} aria-current={e === episode || undefined} className={p?.done ? 'is-done' : ''}>
                <button className="ep" onClick={() => select(e)}>
                  <span className="ep__art">
                    {thumb && <img src={thumb} alt="" loading="lazy" onError={(x) => x.currentTarget.remove()} />}
                    {p && !p.done && p.d > 0 && <i style={{ width: `${(p.t / p.d) * 100}%` }} />}
                  </span>
                  <span>
                    <b>{e.ordinal} серия</b>
                    <small>{[e.name, e.duration ? clock(e.duration) : null].filter(Boolean).join(' · ')}</small>
                  </span>
                </button>
                <button
                  className="ep__done"
                  aria-pressed={!!p?.done}
                  aria-label={`Серия ${e.ordinal} просмотрена`}
                  onClick={() => setWatched(e, !p?.done)}
                >
                  <Icon name="check" size={18} />
                </button>
              </li>
            );
          })}
          {!shown.length && <li className="muted">Такой серии нет.</li>}
        </ul>
      </section>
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
