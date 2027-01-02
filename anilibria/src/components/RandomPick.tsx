import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { titleOf, watchFilters, watchRandom } from '../lib/api';
import { useLoad } from '../lib/hooks';
import { useHistory, useLibrary } from '../lib/store';
import type { Watchable } from '../lib/types';
import { Icon } from './Icon';
import { Poster } from './Poster';
import { releaseUrl } from './ReleaseCard';

/** «Что посмотреть?»: случайное аниме с хорошей оценкой, которого ещё нет в истории. */
export function RandomPick({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const history = useHistory();
  const library = useLibrary();
  const filters = useLoad('watch-filters', watchFilters);
  const [genre, setGenre] = useState('');
  const [pick, setPick] = useState<Watchable | null>();
  const [error, setError] = useState<Error>();
  const [busy, setBusy] = useState(false);
  const shown = useRef<number[]>([]);

  const roll = async (g: string) => {
    setBusy(true);
    setError(undefined);
    const watched = Object.values(library).filter((e) => e.status === 'done').map((e) => e.card.id);
    try {
      const a = await watchRandom(g, [...history.map((h) => h.card.id), ...watched, ...shown.current]);
      if (a) shown.current.push(a.id);
      setPick(a);
    } catch (e) {
      setError(e as Error);
    }
    setBusy(false);
  };
  useEffect(() => {
    ref.current?.showModal();
    void roll('');
    // Окно создаётся заново на каждое открытие.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="dialog__in">
        <header>
          <h2>Что посмотреть?</h2>
          <button className="sheet__close" aria-label="Закрыть" onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        <select
          className="field"
          aria-label="Жанр"
          value={genre}
          onChange={(e) => {
            setGenre(e.target.value);
            void roll(e.target.value);
          }}
        >
          <option value="">Любой жанр</option>
          {filters.data?.genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        {error ? (
          <p role="alert">{error.message}</p>
        ) : pick === undefined ? (
          <div className="skeleton dialog__wait" />
        ) : pick === null ? (
          <p>В этом жанре ничего подходящего. Попробуйте другой.</p>
        ) : (
          <div className="pick" aria-live="polite">
            <Poster release={pick} eager />
            <div>
              <h3>{titleOf(pick)}</h3>
              <p className="muted">{[pick.year, pick.type?.description, pick.episodes_total && `${pick.episodes_total} эп.`].filter(Boolean).join(' · ')}</p>
              {pick.score && <p>Оценка {pick.score.toFixed(1).replace('.', ',')}</p>}
              <p className="muted">{pick.voices.map((v) => v.name).join(', ')}</p>
            </div>
          </div>
        )}
        <div className="pick__row">
          {pick && (
            <Link className="btn btn--accent" to={releaseUrl(pick)}>
              <Icon name="play" size={18} /> Смотреть
            </Link>
          )}
          <button className="btn" disabled={busy} onClick={() => void roll(genre)}>
            <Icon name="reload" size={18} /> Другое
          </button>
        </div>
      </div>
    </dialog>
  );
}
