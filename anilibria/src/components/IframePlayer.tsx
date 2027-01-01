import { useEffect, useState, type ReactNode } from 'react';

const TIMEOUT_MS = 15_000;

interface Props {
  url: string;
  title: string;
  /** Кнопки под сообщением, например возврат к AniLiberty. */
  fallback?: ReactNode;
}

/** Любой внешний плеер. Открывать окна и уводить с сайта ему запрещено. */
export function IframePlayer({ url, title, fallback }: Props) {
  const [state, setState] = useState<'loading' | 'ready' | 'slow'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setState('loading');
    const t = setTimeout(() => setState((s) => (s === 'loading' ? 'slow' : s)), TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [url, attempt]);

  return (
    <div className="player player--show">
      {state === 'slow' ? (
        <div className="player__error" role="alert">
          <p>Внешний плеер не ответил.</p>
          <div className="player__choices">
            <button className="btn btn--accent" onClick={() => setAttempt((n) => n + 1)}>
              Повторить
            </button>
            {fallback}
          </div>
        </div>
      ) : (
        <iframe
          key={`${url}#${attempt}`}
          src={url}
          title={title}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
          onLoad={() => setState('ready')}
        />
      )}
      {state === 'loading' && <div className="player__spin" role="status" aria-label="Загрузка плеера" />}
    </div>
  );
}
