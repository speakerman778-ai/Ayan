import { useSyncExternalStore, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="state" role="alert">
      <h2>Не получилось загрузить</h2>
      <p>{error.message}</p>
      <button className="btn btn--accent" onClick={onRetry}>
        Повторить
      </button>
      {!navigator.onLine && (
        <Link className="btn" to="/my?tab=offline">
          Скачанные серии
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="state">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

const watchNet = (f: () => void) => {
  window.addEventListener('online', f);
  window.addEventListener('offline', f);
  return () => {
    window.removeEventListener('online', f);
    window.removeEventListener('offline', f);
  };
};
export function OfflineBanner() {
  const online = useSyncExternalStore(watchNet, () => navigator.onLine);
  if (online) return null;
  return (
    <p className="netoff" role="status">
      Нет интернета — доступны <Link to="/my?tab=offline">скачанные аниме</Link>
    </p>
  );
}
