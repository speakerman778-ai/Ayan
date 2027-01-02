import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { allAnime, titleOf, watchList } from '../lib/api';
import { useDebounced, useLoad } from '../lib/hooks';
import type { Card } from '../lib/store';
import { Icon } from './Icon';
import { Poster } from './Poster';
import { releaseUrl } from './ReleaseCard';

/** Быстрый поиск в шапке: каждый запрос уходит в API. */
export function SearchBox() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const typed = text.trim();
  const q = useDebounced(typed, 350);
  const active = open && typed.length > 1;
  const { data, error, retry } = useLoad(active && q.length > 1 ? `s:${q}` : null, (s) => watchList(new URLSearchParams({ q }).toString(), 1, s));
  // Общая база — дополнение: показываем из неё то, чего нет в озвучках.
  const more = useLoad(active && q.length > 1 ? `sa:${q}` : null, (s) => allAnime(new URLSearchParams({ q }).toString(), 1, s));

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);

  const all = `/search?q=${encodeURIComponent(typed)}`;
  const settled = more.data || more.error;
  const found = q === typed && data && (data.data.length || settled) ? data : undefined;
  const fresh = found && [
    ...found.data.slice(0, 7).map((r) => ({ card: r as Card, has: true })),
    ...(more.data?.data ?? []).filter((a) => !a.release && !a.on_vost).slice(0, 3).map((a) => ({ card: a as Card, has: false })),
  ];
  return (
    <form
      className="search"
      role="search"
      ref={box}
      onSubmit={(e) => {
        e.preventDefault();
        if (!typed) return;
        setOpen(false);
        navigate(all);
      }}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <Icon name="search" size={18} />
      <input
        type="search"
        placeholder="Найти аниме"
        aria-label="Поиск по русскому или оригинальному названию"
        value={text}
        enterKeyHint="search"
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
      />
      {active && (
        <div className="search__drop">
          {error ? (
            <p>
              {error.message}{' '}
              <button type="button" className="link" onClick={retry}>
                Повторить
              </button>
            </p>
          ) : !fresh ? (
            <p>Ищем…</p>
          ) : !fresh.length ? (
            <p>По запросу «{typed}» ничего нет.</p>
          ) : (
            <>
              <ul>
                {fresh.map(({ card: r, has }) => (
                  <li key={r.id}>
                    <Link to={releaseUrl(r)}>
                      <Poster release={r} />
                      <span>
                        <b>{titleOf(r)}</b>
                        <small>{[r.name.english, r.year, !has && 'без видео'].filter(Boolean).join(' · ')}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to={all} className="search__all">
                {found.meta.pagination.total ? `Все с видео: ${found.meta.pagination.total}` : 'Открыть в каталоге'}
              </Link>
            </>
          )}
        </div>
      )}
    </form>
  );
}
