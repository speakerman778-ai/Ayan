import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimeCard } from '../components/AnimeCard';
import { Chips } from '../components/Chips';
import { Feed } from '../components/Feed';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/States';
import { WatchCard } from '../components/WatchCard';
import { allAnime, allFilters, allTotal, watchFilters, watchList } from '../lib/api';
import type { Anime, Watchable } from '../lib/types';
import { liveQuery, useDebounced, useFeed, useLoad, useTitle } from '../lib/hooks';

const KEYS = ['q', 'sort', 'status', 'types', 'genres', 'voices', 'from', 'to', 'max'] as const;
type Key = (typeof KEYS)[number];
const SORTS = [
  ['', 'Популярное'],
  ['ranked', 'По рейтингу'],
  ['aired_on', 'По дате выхода'],
  ['id_desc', 'Недавно добавленные'],
];
const WATCH_SORTS = [
  ['', 'Популярное'],
  ['ranked', 'По рейтингу'],
  ['added', 'Недавно добавленные'],
  ['year', 'По году'],
  ['name', 'По алфавиту'],
];
const YEARS = Array.from({ length: new Date().getFullYear() - 1959 }, (_, i) => String(new Date().getFullYear() + 1 - i));

type Filters = Partial<Record<'voices', Choice[]>> & Record<'genres' | 'types', Choice[]>;
type Choice = { id: string; name: string };

const clean = (p: URLSearchParams) => {
  const out = new URLSearchParams();
  for (const k of KEYS) if (p.get(k)) out.set(k, p.get(k)!);
  return out;
};

/** Поиск и весь каталог. «Можно смотреть» — только тайтлы с видео, «Вся база» — всё, что знает Shikimori. */
export function AllPage({ watch = false }: { watch?: boolean }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const get = (k: Key) => params.get(k) ?? '';
  const many = (k: Key) => get(k).split(',').filter(Boolean);
  const [opened, setOpened] = useState(false);
  const [text, setText] = useState(get('q'));
  const debounced = useDebounced(text.trim(), 400);
  const sent = useRef(get('q'));
  const filters = useLoad(opened ? (watch ? 'watch-filters' : 'all-filters') : null, async (s): Promise<Filters> => (watch ? watchFilters(s) : allFilters(s)));
  const total = useLoad(watch ? null : 'all-total', allTotal);
  useTitle(watch ? 'Поиск' : 'Вся база аниме');

  const apply = (k: Key, change: (now: string) => string) => {
    const p = clean(liveQuery());
    p.set(k, change(p.get(k) ?? ''));
    setParams(clean(p), { replace: true, preventScrollReset: true });
  };
  const toggle = (k: Key, v: string) =>
    apply(k, (now) => {
      const a = now.split(',').filter(Boolean);
      return (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]).join();
    });

  useEffect(() => {
    if (debounced === sent.current) return;
    sent.current = debounced;
    apply('q', () => debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);
  const q = get('q');
  useEffect(() => {
    if (q === sent.current) return;
    sent.current = q;
    setText(q);
  }, [q]);

  const query = clean(params).toString();
  const feed = useFeed<Watchable | Anime>(`${watch ? 'watch' : 'all'}?${query}`, (page, signal) =>
    watch ? watchList(query, page, signal) : allAnime(query, page, signal),
  );
  const extra = ['status', 'from', 'to', 'max'].filter((k) => get(k as Key)).length + many('types').length + many('genres').length + many('voices').length;
  const num = (n: number) => n.toLocaleString('ru');
  const reset = () => {
    setText('');
    sent.current = '';
    setParams({}, { replace: true });
  };
  const year = (k: 'from' | 'to', label: string) => (
    <label>
      {label}
      <select className="field" value={get(k)} onChange={(e) => apply(k, () => e.target.value)}>
        <option value="">Любой</option>
        {YEARS.map((y) => (
          <option key={y}>{y}</option>
        ))}
      </select>
    </label>
  );

  const empty = (
    <EmptyState title="Ничего не нашлось">
      <p>{watch && q ? 'Видео с таким названием нет. Посмотрите описание во всей базе.' : 'Попробуйте другое написание или уберите часть фильтров.'}</p>
      {watch && q && (
        <button className="btn btn--accent" onClick={() => navigate(`/all?q=${encodeURIComponent(q)}`)}>
          Искать во всей базе
        </button>
      )}
      <button className="btn" onClick={reset}>
        Сбросить поиск и фильтры
      </button>
    </EmptyState>
  );

  return (
    <>
      <div className="head">
        <h1>{watch ? 'Поиск' : 'Вся база'}</h1>
        <p aria-live="polite">
          {watch && feed.total !== null && feed.page > 0 ? (
            <>
              {q ? 'Найдено' : 'Можно смотреть'}: <b>{num(feed.total)}</b>, загружено {num(feed.items.length)}
            </>
          ) : !watch && !q && !extra && total.data ? (
            <>
              В базе: <b>{num(total.data.total)}</b>, загружено {num(feed.items.length)}
            </>
          ) : feed.page > 0 ? (
            `${feed.done ? 'Найдено' : 'Загружено'}: ${num(feed.items.length)}`
          ) : (
            'Загружаем…'
          )}
        </p>
      </div>
      <div className="sources modes" role="group" aria-label="Что показывать">
        {([['/search', 'Можно смотреть', true], ['/all', 'Вся база (включая без видео)', false]] as const).map(([path, name, on]) => (
          <button key={path} aria-pressed={watch === on} onClick={() => watch !== on && navigate(q ? `${path}?q=${encodeURIComponent(q)}` : path)}>
            {name}
          </button>
        ))}
      </div>
      {watch && !!feed.missing?.length && <p className="notice">{feed.missing.join(' и ')} сейчас не отвечает, поэтому список неполный.</p>}
      {feed.source && feed.source !== 'Shikimori' && (
        <p className="notice">Shikimori сейчас не отвечает. Данные взяты из {feed.source}: русских названий меньше, часть фильтров может не сработать.</p>
      )}
      <div className="tools">
        <label className="field tools__q">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Русское или оригинальное название"
            aria-label={watch ? 'Поиск по аниме с видео' : 'Поиск по всей базе'}
          />
        </label>
        <select className="field" aria-label="Сортировка" value={get('sort')} onChange={(e) => apply('sort', () => e.target.value)}>
          {(watch ? WATCH_SORTS : SORTS).map(([v, l]) => (
            <option key={v} value={v}>
              {!v && q ? 'По совпадению' : l}
            </option>
          ))}
        </select>
        <button className="btn" aria-expanded={opened} onClick={() => setOpened(!opened)}>
          <Icon name="filter" size={18} /> Фильтры{extra > 0 && ` · ${extra}`}
        </button>
        {(q || extra > 0) && (
          <button className="btn btn--ghost" onClick={reset}>
            Сбросить
          </button>
        )}
      </div>
      {opened && (
        <div className="filters">
          <div className="filters__row">
            <label>
              Статус
              <select className="field" value={get('status')} onChange={(e) => apply('status', () => e.target.value)}>
                <option value="">Любой</option>
                <option value="ongoing">Выходит</option>
                <option value="released">Завершён</option>
                {!watch && <option value="anons">Анонс</option>}
              </select>
            </label>
            {year('from', 'Год с')}
            {year('to', 'по')}
            {watch && (
              <label>
                Серий
                <select className="field" value={get('max')} onChange={(e) => apply('max', () => e.target.value)}>
                  <option value="">Сколько угодно</option>
                  <option value="13">До 13</option>
                  <option value="26">До 26</option>
                </select>
              </label>
            )}
          </div>
          {filters.error ? (
            <p>
              {filters.error.message}{' '}
              <button className="link" onClick={filters.retry}>
                Повторить
              </button>
            </p>
          ) : !filters.data ? (
            <div className="skeleton filters__wait" />
          ) : (
            <>
              {filters.data.voices && <Chips label="Озвучка" options={filters.data.voices} value={many('voices')} onToggle={(v) => toggle('voices', v)} />}
              <Chips label="Тип" options={filters.data.types} value={many('types')} onToggle={(v) => toggle('types', v)} />
              <Chips label="Жанры и темы" options={filters.data.genres} value={many('genres')} onToggle={(v) => toggle('genres', v)} />
            </>
          )}
        </div>
      )}
      <Feed feed={feed} render={(a) => ('voices' in a ? <WatchCard key={a.id} item={a} /> : <AnimeCard key={a.id} anime={a} />)} empty={empty} />
    </>
  );
}
