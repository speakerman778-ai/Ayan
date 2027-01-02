import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { OfflineList } from '../components/OfflineList';
import { ReleaseCard } from '../components/ReleaseCard';
import { SettingsTab } from '../components/SettingsTab';
import { EmptyState } from '../components/States';
import { titleOf } from '../lib/api';
import { useDownloads } from '../lib/downloads';
import { useTitle } from '../lib/hooks';
import { clearHistory, removeFromHistory, useHistory, useLibrary, type LibraryEntry } from '../lib/store';

const TABS: { id: string; name: string; test?: (e: LibraryEntry) => boolean; hint: string }[] = [
  { id: 'history', name: 'История', hint: 'Включите любую серию, и она появится здесь.' },
  { id: 'offline', name: 'Скачанные', hint: '' },
  { id: 'settings', name: 'Настройки', hint: '' },
  { id: 'favorite', name: 'Избранное', test: (e) => e.favorite, hint: 'Нажмите «В избранное» на странице аниме.' },
  { id: 'watching', name: 'Смотрю', test: (e) => e.status === 'watching', hint: 'Нажмите «Смотрю» на странице аниме.' },
  { id: 'planned', name: 'В планах', test: (e) => e.status === 'planned', hint: 'Нажмите «В планы» на странице аниме.' },
  { id: 'done', name: 'Просмотрено', test: (e) => e.status === 'done', hint: 'Нажмите «Просмотрено» на странице аниме.' },
];

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get('tab')) ?? TABS[0]!;
  const library = Object.values(useLibrary()).sort((a, b) => b.at - a.at);
  const history = useHistory();
  const downloads = useDownloads();
  useTitle(tab.name);
  const count = (t: (typeof TABS)[number]) => (t.test ? library.filter(t.test).length : t.id === 'offline' ? downloads.length : history.length);

  return (
    <>
      <div className="head">
        <h1>Профиль</h1>
        <p>Списки хранятся только в этом браузере.</p>
      </div>
      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            aria-pressed={t === tab}
            onClick={() => setParams(t.id === 'history' ? {} : { tab: t.id }, { replace: true })}
          >
            {t.name} {t.id !== 'settings' && <small>{count(t)}</small>}
          </button>
        ))}
      </div>

      {tab.id === 'settings' ? (
        <SettingsTab />
      ) : tab.id === 'offline' ? (
        <OfflineList />
      ) : count(tab) === 0 ? (
        <EmptyState title="Здесь пока пусто">
          <p>{tab.hint}</p>
          <Link className="btn btn--accent" to="/">
            Открыть каталог
          </Link>
        </EmptyState>
      ) : tab.test ? (
        <div className="grid">
          {library.filter(tab.test).map((e) => (
            <ReleaseCard key={e.card.id} release={e.card} />
          ))}
        </div>
      ) : (
        <>
          <div className="grid">
            {history.map((h) => (
              <ReleaseCard
                key={h.card.id}
                release={h.card}
                ep={h.ordinal}
                note={`${h.ordinal} серия · ${new Date(h.at).toLocaleDateString('ru', { day: 'numeric', month: 'short' })}`}
                watched={h.duration ? h.time / h.duration : 0}
                action={
                  <button
                    className="card__remove"
                    aria-label={`Убрать из истории: ${titleOf(h.card)}`}
                    onClick={() => removeFromHistory(h.card.id)}
                  >
                    <Icon name="close" size={16} />
                  </button>
                }
              />
            ))}
          </div>
          <p className="end">
            <button
              className="btn btn--ghost"
              onClick={() => confirm('Очистить всю историю просмотров?') && clearHistory()}
            >
              Очистить историю
            </button>
          </p>
        </>
      )}
    </>
  );
}
