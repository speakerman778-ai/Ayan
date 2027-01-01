import { useEffect, useRef, type ReactNode } from 'react';
import { CardSkeletons } from './ReleaseCard';
import { ErrorState } from './States';

interface Props<T> {
  feed: {
    items: T[];
    page: number;
    total: number | null;
    error?: Error;
    done: boolean;
    loadMore: () => void;
  };
  render: (item: T) => ReactNode;
  empty: ReactNode;
}

/** Сетка с бесконечной подгрузкой до последней страницы. */
export function Feed<T>({ feed, render, empty }: Props<T>) {
  const end = useRef<HTMLDivElement>(null);
  const { items, page, error, done, loadMore } = feed;

  useEffect(() => {
    if (done || error || page === 0 || !end.current) return;
    // Наблюдатель пересоздаётся после каждой страницы: если низ всё ещё виден, грузим дальше.
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && loadMore(), {
      rootMargin: '1200px',
    });
    io.observe(end.current);
    return () => io.disconnect();
  }, [done, error, page, loadMore]);

  if (error && !items.length) return <ErrorState error={error} onRetry={loadMore} />;
  if (done && !items.length) return empty;
  return (
    <>
      <div className="grid" aria-busy={!done && !error}>
        {items.map(render)}
        {!done && !error && <CardSkeletons count={page === 0 ? 18 : 6} />}
      </div>
      {error && <ErrorState error={error} onRetry={loadMore} />}
      <div ref={end} />
      {done && (
        <p className="end">
          Это всё: показаны все релизы ({items.length.toLocaleString('ru')}).
        </p>
      )}
    </>
  );
}
