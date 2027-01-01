import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

const TIMEOUT_MS = 8000;

interface Props {
  url: string;
  title: string;
  /** Кнопки под сообщением, например возврат к AniLiberty. */
  fallback?: ReactNode;
  /** Плеер не ответил: включить следующий источник. */
  onFail?: () => void;
}

/** Любой внешний плеер. Открывать окна и уводить с сайта ему запрещено, грузится он только по нажатию. */
export function IframePlayer({ url, title, fallback, onFail }: Props) {
  const [state, setState] = useState<'loading' | 'ready' | 'slow'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [started, setStarted] = useState(false);
  // Страница с нашего же адреса смогла бы снять с себя sandbox.
  const own = new URL(url, location.href).origin === location.origin;

  useEffect(() => {
    if (!started) return;
    setState('loading');
    const t = setTimeout(() => setState((s) => (s === 'loading' ? 'slow' : s)), TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [url, attempt, started]);
  useEffect(() => {
    if (state === 'slow' && navigator.onLine) onFail?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (own) return <div className="player player--none">Этот источник настроен неверно.</div>;
  if (!started) {
    return (
      <div className="player player--show">
        <button className="player__start" onClick={() => setStarted(true)}>
          <span className="player__big">
            <Icon name="play" size={34} />
          </span>
          <span className="player__cap">
            {title} <span className="tag">Внешний плеер</span>
          </span>
        </button>
      </div>
    );
  }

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
          sandbox="allow-scripts allow-same-origin allow-presentation"
          onLoad={() => setState('ready')}
        />
      )}
      {state === 'loading' && <div className="player__spin" role="status" aria-label="Загрузка плеера" />}
    </div>
  );
}
