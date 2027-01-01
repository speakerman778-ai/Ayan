import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimeCard } from '../components/AnimeCard';
import { Chips } from '../components/Chips';
import { Feed } from '../components/Feed';
import { Icon } from '../components/Icon';
import { ReleaseCard } from '../components/ReleaseCard';
import { EmptyState } from '../components/States';
import { DEFAULT_SORT, SORTS, allAnime, catalog, references, type Filters } from '../lib/api';
import { useDebounced, useFeed, useLoad, useTitle } from '../lib/hooks';
import { useHistory } from '../lib/store';

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : []);
const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function readFilters(p: URLSearchParams): Filters {
  const sort = p.get('sort') ?? '';
  return {
    q: p.get('q') ?? '',
    genres: list(p.get('genres')),
    types: list(p.get('types')),
    seasons: list(p.get('seasons')),
    from: p.get('from') ?? '',
    to: p.get('to') ?? '',
    status: p.get('status') ?? '',
    sort: SORTS.some(([v]) => v === sort) ? sort : DEFAULT_SORT,
  };
}

function writeFilters(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f) as [string, string | string[]][]) {
    const s = Array.isArray(v) ? v.join() : v;
    if (s && !(k === 'sort' && s === DEFAULT_SORT)) p.set(k, s);
  }
  return p;
}

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const f = readFilters(params);
  const [opened, setOpened] = useState(false);
  const [text, setText] = useState(f.q);
  const debounced = useDebounced(text.trim(), 350);
  const sentQ = useRef(f.q);
  const refs = useLoad('refs', references);
  const history = useHistory();
  useTitle(f.q ? `Поиск: ${f.q}` : undefined);

  // Отталкиваемся от адреса, а не от последнего рендера: иначе из двух быстрых кликов останется один.
  const apply = (patch: Partial<Filters> | ((now: Filters) => Partial<Filters>)) => {
    const now = readFilters(new URLSearchParams(window.location.search));
    setParams(writeFilters({ ...now, ...(typeof patch === 'function' ? patch(now) : patch) }), {
      replace: true,
      preventScrollReset: true,
    });
  };

  // Ввод → адрес страницы → запрос в API.
  useEffect(() => {
    if (debounced === sentQ.current) return;
    sentQ.current = debounced;
    apply({ q: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);
  // Запрос изменился извне: поиск в шапке, «назад», логотип.
  useEffect(() => {
    if (f.q === sentQ.current) return;
    sentQ.current = f.q;
    setText(f.q);
  }, [f.q]);

  const feed = useFeed(writeFilters(f).toString(), (page, signal) => catalog(f, page, signal));
  const extra =
    f.genres.length + f.types.length + f.seasons.length + (f.from ? 1 : 0) + (f.to ? 1 : 0) + (f.status ? 1 : 0);
  const clean = !extra && !f.q;
  const reset = () => {
    setText('');
    sentQ.current = '';
    setParams(writeFilters({ ...readFilters(new URLSearchParams()), sort: f.sort }), { replace: true });
  };
  const years = refs.data?.years ?? [];

  return (
    <>
      {clean && history.length > 0 && (
        <section className="strip">
          <div className="strip__head">
            <h2>Продолжить просмотр</h2>
            <Link to="/my">Вся история</Link>
          </div>
          <div className="strip__row">
            {history.slice(0, 12).map((h) => (
              <ReleaseCard
                key={h.card.id}
                release={h.card}
                ep={h.ordinal}
                note={`${h.ordinal} серия`}
                watched={h.duration ? h.time / h.duration : 0}
              />
            ))}
          </div>
        </section>
      )}

      <div className="head">
        <h1>{f.q ? `«${f.q}»` : 'Каталог'}</h1>
        <p aria-live="polite">
          {feed.total === null ? (
            feed.error ? '' : 'Загружаем базу…'
          ) : (
            <>
              Найдено релизов: <b>{feed.total.toLocaleString('ru')}</b>, загружено {feed.items.length.toLocaleString('ru')}
            </>
          )}
        </p>
      </div>

      <div className="tools">
        <label className="field tools__q">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Русское или оригинальное название"
            aria-label="Поиск в каталоге"
          />
        </label>
        <select className="field" aria-label="Сортировка" value={f.sort} onChange={(e) => apply({ sort: e.target.value })}>
          {SORTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <button className="btn" aria-expanded={opened} onClick={() => setOpened(!opened)}>
          <Icon name="filter" size={18} /> Фильтры{extra > 0 && ` · ${extra}`}
        </button>
        {!clean && (
          <button className="btn btn--ghost" onClick={reset}>
            Сбросить
          </button>
        )}
      </div>

      {opened && (
        <div className="filters">
          {refs.error ? (
            <p>
              {refs.error.message}{' '}
              <button className="link" onClick={refs.retry}>
                Повторить
              </button>
            </p>
          ) : !refs.data ? (
            <div className="skeleton filters__wait" />
          ) : (
            <>
              <div className="filters__row">
                <label>
                  Статус
                  <select className="field" value={f.status} onChange={(e) => apply({ status: e.target.value })}>
                    <option value="">Любой</option>
                    <option value="IS_ONGOING">Выходит</option>
                    <option value="IS_NOT_ONGOING">Завершён</option>
                  </select>
                </label>
                <label>
                  Год с
                  <select
                    className="field"
                    value={f.from}
                    onChange={(e) => {
                      const from = e.target.value;
                      apply({ from, ...(from && f.to && +f.to < +from ? { to: from } : {}) });
                    }}
                  >
                    <option value="">Любой</option>
                    {years.map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                </label>
                <label>
                  по
                  <select
                    className="field"
                    value={f.to}
                    onChange={(e) => {
                      const to = e.target.value;
                      apply({ to, ...(to && f.from && +f.from > +to ? { from: to } : {}) });
                    }}
                  >
                    <option value="">Любой</option>
                    {years.map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                </label>
              </div>
              <Chips
                label="Сезон"
                options={refs.data.seasons.map((s) => ({ id: s.value!, name: s.description ?? s.value! }))}
                value={f.seasons}
                onToggle={(v) => apply((now) => ({ seasons: toggle(now.seasons, v) }))}
              />
              <Chips
                label="Тип"
                options={refs.data.types.map((s) => ({ id: s.value!, name: s.description ?? s.value! }))}
                value={f.types}
                onToggle={(v) => apply((now) => ({ types: toggle(now.types, v) }))}
              />
              <Chips
                label="Жанры (релиз подходит, если в нём есть все выбранные)"
                options={refs.data.genres.map((g) => ({ id: String(g.id), name: g.name }))}
                value={f.genres}
                onToggle={(v) => apply((now) => ({ genres: toggle(now.genres, v) }))}
              />
            </>
          )}
        </div>
      )}

      <Feed
        feed={feed}
        render={(r) => (
          <ReleaseCard key={r.id} release={r} badge={r.is_ongoing ? 'Выходит' : undefined} />
        )}
        empty={
          <EmptyState title="Ничего не нашлось">
            <p>В AniLiberty такого нет. Попробуйте другое написание или уберите часть фильтров.</p>
            <button className="btn btn--accent" onClick={reset}>
              Показать весь каталог
            </button>
          </EmptyState>
        }
      />
      {f.q.length > 1 && (feed.done || feed.error) && <MoreFromAll q={f.q} />}
    </>
  );
}

/** Под результатами поиска: то же название в общей базе, чего нет в AniLiberty. */
function MoreFromAll({ q }: { q: string }) {
  const { data } = useLoad(`more:${q}`, (s) => allAnime(new URLSearchParams({ q }).toString(), 1, s));
  const items = data?.data.filter((a) => !a.release).slice(0, 12) ?? [];
  if (!items.length) return null;
  return (
    <section className="more">
      <div className="strip__head">
        <h2>Ещё в разделе «Все аниме»</h2>
        <Link to={`/all?q=${encodeURIComponent(q)}`}>Показать все</Link>
      </div>
      <div className="grid">
        {items.map((a) => (
          <AnimeCard key={a.id} anime={a} />
        ))}
      </div>
    </section>
  );
}
