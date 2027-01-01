import { useSearchParams } from 'react-router-dom';
import { Feed } from '../components/Feed';
import { CardSkeletons, ReleaseCard } from '../components/ReleaseCard';
import { EmptyState, ErrorState } from '../components/States';
import { latest, scheduleWeek, vostLast } from '../lib/api';
import { useFeed, useLoad, useTitle } from '../lib/hooks';
import type { ScheduleItem } from '../lib/types';

const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

function when(iso?: string | null): string {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return '';
  const day = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);
  const diff = Math.round((day(Date.now()) - day(t)) / 86_400_000);
  if (diff <= 0) return `сегодня, ${new Date(t).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}`;
  if (diff === 1) return 'вчера';
  const sameYear = new Date(t).getFullYear() === new Date().getFullYear();
  return new Date(t).toLocaleDateString('ru', { day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) });
}

function Fresh() {
  const feed = useFeed('latest', latest);
  return (
    <Feed
      feed={feed}
      render={(r) => {
        const e = r.latest_episode;
        return (
          <ReleaseCard
            key={r.id}
            release={r}
            ep={e?.ordinal}
            badge={e ? `${e.ordinal} серия` : undefined}
            note={when(e?.published_at) || undefined}
          />
        );
      }}
      empty={<EmptyState title="Обновлений пока нет" />}
    />
  );
}

function FreshVost() {
  const feed = useFeed('vost-last', vostLast);
  return (
    <Feed
      feed={feed}
      render={(r) => <ReleaseCard key={r.id} release={r} note={r.progress ? `Серии: ${r.progress}` : undefined} />}
      empty={<EmptyState title="Обновлений пока нет" />}
    />
  );
}

function scheduleNote(i: ScheduleItem): string {
  if (i.published_release_episode) return `Вышла ${i.published_release_episode.ordinal} серия`;
  if (i.full_season_is_released) return 'Вышел весь сезон';
  if (i.next_release_episode_number) return `Ждём ${i.next_release_episode_number} серию`;
  return 'Дата следующей серии неизвестна';
}

function Schedule() {
  const { data, error, retry } = useLoad('week', scheduleWeek);
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (!data)
    return (
      <div className="grid">
        <CardSkeletons count={12} />
      </div>
    );
  if (!data.length) return <EmptyState title="Расписание на эту неделю пустое" />;
  const today = (new Date().getDay() + 6) % 7;
  const order = DAYS.map((_, i) => (today + i) % 7); // начинаем с сегодняшнего дня
  const groups = order.map((d) => ({
    title: DAYS[d]!,
    today: d === today,
    items: data.filter((i) => i.release.publish_day?.value === d + 1),
  }));
  const rest = data.filter((i) => !i.release.publish_day?.value);
  if (rest.length) groups.push({ title: 'День не указан', today: false, items: rest });
  return groups
    .filter((g) => g.items.length || g.today)
    .map((g) => (
      <section key={g.title} className="day">
        <h2>
          {g.title} {g.today && <span className="tag tag--accent">сегодня</span>}
        </h2>
        {g.items.length ? (
          <div className="grid">
            {g.items.map((i) => (
              <ReleaseCard
                key={i.release.id}
                release={i.release}
                note={scheduleNote(i)}
                ep={i.published_release_episode?.ordinal}
              />
            ))}
          </div>
        ) : (
          <p className="muted">Сегодня новых серий по плану нет.</p>
        )}
      </section>
    ));
}

const TABS = [
  { id: '', name: 'AniLiberty', title: 'Свежие серии AniLiberty', View: Fresh },
  { id: 'animevost', name: 'AnimeVost', title: 'Свежие серии AnimeVost', View: FreshVost },
  { id: 'schedule', name: 'Расписание', title: 'Расписание', View: Schedule },
];

export function UpdatesPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get('tab')) ?? TABS[0]!;
  useTitle(tab.title);
  return (
    <>
      <div className="head">
        <h1>Обновления</h1>
      </div>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} aria-pressed={t === tab} onClick={() => setParams(t.id ? { tab: t.id } : {}, { replace: true })}>
            {t.name}
          </button>
        ))}
      </div>
      <tab.View />
    </>
  );
}
