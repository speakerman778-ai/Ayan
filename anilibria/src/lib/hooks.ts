import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { STATIC } from './api';
import type { Page } from './types';

export function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Параметры адреса прямо сейчас, а не на момент последней отрисовки. */
export const liveQuery = () => new URLSearchParams(STATIC ? (location.hash.split('?')[1] ?? '') : location.search);

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — АниПолка` : 'АниПолка';
  }, [title]);
}

interface Loaded<T> {
  key: string;
  data?: T;
  error?: Error;
}

/** Один запрос, привязанный к ключу. key === null — запрос не нужен. */
export function useLoad<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<Loaded<T>>({ key: '' });
  const [attempt, setAttempt] = useState(0);
  const fn = useRef(load);
  fn.current = load;

  useEffect(() => {
    if (key === null) return;
    const ctrl = new AbortController();
    setState({ key });
    fn.current(ctrl.signal).then(
      (data) => !ctrl.signal.aborted && setState({ key, data }),
      (error: Error) => !ctrl.signal.aborted && setState({ key, error }),
    );
    return () => ctrl.abort();
  }, [key, attempt]);

  const current = state.key === key ? state : undefined; // данные прошлого ключа не показываем
  return { data: current?.data, error: current?.error, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}

interface Feed<T> {
  items: T[];
  page: number;
  pages: number;
  total: number | null;
  source?: string;
  missing?: string[];
  at: number;
}

// Ленты живут вне компонентов: после возврата со страницы аниме
// каталог показывается сразу, на том же месте.
const feeds = new Map<string, Feed<unknown>>();
const FEED_TTL = 10 * 60_000;
const EMPTY: Feed<never> = { items: [], page: 0, pages: 1, total: null, at: 0 };

export function useFeed<T extends { id: number }>(
  key: string,
  load: (page: number, signal: AbortSignal) => Promise<Page<T>>,
) {
  const read = (): Feed<T> => {
    const f = feeds.get(key) as Feed<T> | undefined;
    return f && Date.now() - f.at < FEED_TTL ? f : EMPTY;
  };
  const [state, setState] = useState(() => ({ key, feed: read(), error: undefined as Error | undefined }));
  const fn = useRef(load);
  fn.current = load;
  const busy = useRef<AbortController | null>(null);

  const feed = state.key === key ? state.feed : read();
  const error = state.key === key ? state.error : undefined;

  const loadMore = useCallback(() => {
    if (busy.current) return;
    const now = read();
    if (now.page >= now.pages) return;
    const ctrl = new AbortController();
    busy.current = ctrl;
    setState({ key, feed: now, error: undefined });
    fn.current(now.page + 1, ctrl.signal).then(
      (res) => {
        if (ctrl.signal.aborted) return;
        busy.current = null;
        // Пока листали, вышла новая серия и список сдвинулся: повторы убираем.
        const seen = new Set(now.items.map((i) => i.id));
        const p = res.meta.pagination;
        const next: Feed<T> = {
          items: [...now.items, ...res.data.filter((i) => !seen.has(i.id))],
          page: now.page + 1,
          pages: p.total_pages,
          total: p.total,
          source: res.source,
          missing: res.missing,
          at: now.at || Date.now(),
        };
        feeds.delete(key);
        feeds.set(key, next);
        if (feeds.size > 20) feeds.delete(feeds.keys().next().value!);
        setState({ key, feed: next, error: undefined });
      },
      (e: Error) => {
        if (ctrl.signal.aborted) return;
        busy.current = null;
        setState({ key, feed: now, error: e });
      },
    );
    // read зависит только от key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (read().page === 0) loadMore();
    return () => {
      busy.current?.abort();
      busy.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { ...feed, error, loadMore, done: feed.page > 0 && feed.page >= feed.pages };
}

const positions = new Map<string, number>();

/** «Назад» возвращает на прежнее место, новая страница открывается сверху. */
export function useScrollMemory() {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  const prevPath = useRef('');
  useLayoutEffect(() => {
    if (type === 'POP') window.scrollTo(0, positions.get(key) ?? 0);
    else if (prevPath.current !== pathname) window.scrollTo(0, 0);
    prevPath.current = pathname;
    const save = () => positions.set(key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [key, pathname, type]);
}

/** Листаем вниз — шапка на телефоне уезжает и не занимает место, вверх — возвращается. */
export function useHideOnScroll() {
  useEffect(() => {
    let last = window.scrollY;
    const move = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      document.documentElement.toggleAttribute('data-down', y > last && y > 80);
      last = y;
    };
    window.addEventListener('scroll', move, { passive: true });
    return () => window.removeEventListener('scroll', move);
  }, []);
}
