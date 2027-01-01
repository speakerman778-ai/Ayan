import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ApiError, picture, playerSources, vostFind } from '../lib/api';
import { useLoad } from '../lib/hooks';
import { setWatched, useHistory, useProgress, useSettings, type Card } from '../lib/store';
import type { Episode } from '../lib/types';
import type { VideoSource } from '../lib/videoSource';
import { DownloadButton } from './DownloadButton';
import { Icon } from './Icon';
import { IframePlayer } from './IframePlayer';
import { Player, clock } from './Player';

interface Props {
  release: Card;
  /** Номер Shikimori: по нему ищутся AnimeVost и дополнительный источник. */
  shiki?: number | null;
  liberty?: Episode[];
  /** Серии AnimeVost, если они уже известны. */
  vost?: Episode[];
  trailer?: string | null;
  /** Что сказать, когда смотреть нечего. */
  empty: string;
}

const bySort = (a: Episode, b: Episode) => (a.sort_order ?? a.ordinal) - (b.sort_order ?? b.ordinal);

/** Плеер, переключатель источников и список серий. Показываются только найденные источники. */
export function WatchSection({ release, shiki, liberty, vost, trailer, empty }: Props) {
  const [params, setParams] = useSearchParams();
  const history = useHistory();
  const progress = useProgress();
  const { theater } = useSettings();
  const find = useLoad(shiki && !vost ? `vost:${shiki}` : null, (s) => vostFind(shiki!, s));

  const libertyList = useMemo(() => (liberty ?? []).toSorted(bySort), [liberty]);
  const vostList = vost ?? find.data?.episodes ?? [];

  // Серия, на которой остановились, и её источник.
  const [last] = useState(() => history.find((h) => h.card.id === release.id));
  const [picked, setPicked] = useState<string | null>(last?.episodeId.startsWith('vost:') ? 'animevost' : null);

  // Номер серии общий для всех источников, поэтому при переключении он сохраняется.
  const wanted = (list: Episode[]): Episode | undefined => {
    const asked = params.get('ep');
    const exact = asked === null ? undefined : list.find((e) => String(e.ordinal) === asked);
    if (exact || asked !== null) return exact ?? list[0];
    const i = last ? list.findIndex((e) => e.ordinal === last.ordinal) : -1;
    if (i < 0) return list[0];
    return last && progress[last.episodeId]?.done && list[i + 1] ? list[i + 1] : list[i];
  };
  // Дополнительному источнику список серий не известен: берём из соседних или по числу серий.
  const numbers = useMemo<Episode[]>(
    () => Array.from({ length: release.episodes_total || 1 }, (_, i) => ({ id: `extra:${release.id}:${i + 1}`, ordinal: i + 1 })),
    [release.id, release.episodes_total],
  );
  const extraList = libertyList.length ? libertyList : vostList.length ? vostList : numbers;
  const extraEpisode = wanted(extraList);
  const query = {
    id: release.id > 0 ? String(release.id) : `s${shiki ?? ''}`,
    shikimori: shiki ?? undefined,
    episode: extraEpisode?.ordinal,
  };
  const known = release.id > 0 || !!shiki;
  const extra = useLoad(known ? `player:${query.id}:${query.shikimori ?? ''}:${query.episode ?? ''}` : null, (s) => playerSources(query, s));
  // Ответ 502 значит «источник настроен, но молчит»: вкладку оставляем и говорим об этом.
  const extraBroken = extra.error instanceof ApiError && extra.error.status === 502;
  const [extraOn, setExtraOn] = useState(false);
  useEffect(() => {
    if (extra.data) setExtraOn(extra.data.configured);
    else if (extraBroken) setExtraOn(true);
  }, [extra.data, extraBroken]);
  const [voice, setVoice] = useState<string>();

  const sources: VideoSource[] = [];
  if (libertyList.length) sources.push({ kind: 'files', id: 'aniliberty', title: 'AniLiberty', episodes: libertyList });
  if (vostList.length) sources.push({ kind: 'files', id: 'animevost', title: 'AnimeVost', episodes: vostList });
  if (extraOn) sources.push({ kind: 'iframe', id: 'extra', title: 'Дополнительный источник', url: '' });
  if (trailer) sources.push({ kind: 'iframe', id: 'trailer', title: 'Трейлер', url: trailer });

  const searching = !!shiki && !vost && !find.data && !find.error;
  // Пока AnimeVost ищется, не подсовываем трейлер вместо серий.
  const hold = searching && !libertyList.length && (picked === null || picked === 'animevost');
  const source = hold ? undefined : (sources.find((s) => s.id === picked) ?? sources[0]);
  const list = source?.kind === 'files' ? source.episodes : source?.id === 'extra' ? extraList : [];
  const episode = wanted(list);
  const index = episode ? list.indexOf(episode) : -1;
  const select = (e: Episode) => setParams({ ep: String(e.ordinal) }, { replace: true, preventScrollReset: true });

  const voices = extra.data?.sources ?? [];
  const current = voices.find((v) => v.id === voice) ?? voices[0];
  // Прямой поток от своего бэкенда играет во встроенном плеере, как обычная серия.
  const stream: Episode | null =
    current && current.kind !== 'iframe' && extraEpisode
      ? {
          id: `extra:${query.id}:${current.id}:${extraEpisode.ordinal}`,
          ordinal: extraEpisode.ordinal,
          name: extraEpisode.name,
          preview: extraEpisode.preview,
          stream: current.url,
          direct: current.kind === 'mp4',
          opening: current.opening,
          ending: current.ending,
        }
      : null;
  const shownEpisode = source?.kind === 'files' ? episode : source?.id === 'extra' ? stream : null;
  const back = sources[0] && sources[0].id !== 'extra' && (
    <button className="btn" onClick={() => setPicked(sources[0]!.id)}>
      Вернуться: {sources[0].title}
    </button>
  );

  let view;
  if (hold) view = <div className="player skeleton" role="status" aria-label="Ищем серии" />;
  else if (!source) view = <Stub text={empty} />;
  else if (source.kind === 'files') {
    view = episode && (
      <Player key={source.id} release={release} episode={episode} prev={list[index - 1]} next={list[index + 1]} onSelect={select} />
    );
  } else if (source.id === 'trailer') view = <IframePlayer key={source.url} url={source.url} title="Трейлер" />;
  else if (extra.error) {
    view = (
      <Stub text="Дополнительный источник сейчас недоступен.">
        <button className="btn btn--accent" onClick={extra.retry}>
          Повторить
        </button>
        {back}
      </Stub>
    );
  } else if (!extra.data) view = <div className="player skeleton" />;
  else if (!current) view = <Stub text="В дополнительном источнике этой серии нет.">{back}</Stub>;
  else if (stream) {
    view = <Player key={`extra${current.id}`} release={release} episode={stream} prev={list[index - 1]} next={list[index + 1]} onSelect={select} />;
  } else view = <IframePlayer key={current.url} url={current.url} title={current.title} fallback={back} />;

  return (
    <div className={`watch${list.length ? '' : ' watch--one'}${theater && shownEpisode ? ' watch--theater' : ''}`}>
      <div>
        {sources.length > 0 && (
          <div className="sources" role="group" aria-label="Источник видео">
            {sources.map((s) => (
              <button key={s.id} aria-pressed={source?.id === s.id} onClick={() => setPicked(s.id)}>
                {s.title}
              </button>
            ))}
            {source?.id === 'extra' && voices.length > 1 && (
              <select className="field" aria-label="Озвучка" value={current?.id} onChange={(e) => setVoice(e.target.value)}>
                {voices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
        {view}
        {find.error && (
          <p className="watch__now">
            AnimeVost сейчас не отвечает.{' '}
            <button className="link" onClick={find.retry}>
              Повторить
            </button>
          </p>
        )}
        {episode && (
          <p className="watch__now">
            <b>{episode.ordinal} серия</b>
            {episode.name && ` · ${episode.name}`}
          </p>
        )}
        {shownEpisode && <DownloadButton key={shownEpisode.id} release={release} episode={shownEpisode} />}
        {source?.kind === 'iframe' && source.id === 'extra' && current && !stream && (
          <p className="muted">
            <button className="btn" disabled title="Видео идёт через чужой плеер, сайт не видит сам файл">
              <Icon name="download" size={18} /> Скачать
            </button>{' '}
            Из внешнего плеера скачать нельзя. Выберите AniLiberty или AnimeVost, если они есть.
          </p>
        )}
      </div>
      {episode && <EpisodeList key={source!.id} episodes={list} release={release} current={episode} onSelect={select} marks={source!.kind === 'files'} />}
    </div>
  );
}

function Stub({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="player player--none">
      <p>{text}</p>
      {children && <div className="player__choices">{children}</div>}
    </div>
  );
}

function EpisodeList({
  episodes,
  release,
  current,
  onSelect,
  marks,
}: {
  episodes: Episode[];
  release: Card;
  current: Episode;
  onSelect: (e: Episode) => void;
  marks: boolean;
}) {
  const progress = useProgress();
  const [find, setFind] = useState('');
  const q = find.trim().toLowerCase();
  const shown = q ? episodes.filter((e) => String(e.ordinal) === q || e.name?.toLowerCase().includes(q)) : episodes;

  useEffect(() => {
    const list = document.querySelector<HTMLElement>('.episodes ul');
    const item = list?.querySelector<HTMLElement>('[aria-current]');
    if (list && item) list.scrollTop = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
  }, [current.id]);

  return (
    <section className="episodes" aria-label="Серии">
      <div className="episodes__head">
        <h2>Серии</h2>
        {episodes.length > 24 && (
          <input
            className="field"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="Номер или название"
            aria-label="Найти серию"
          />
        )}
      </div>
      <ul>
        {shown.map((e) => {
          const p = progress[e.id];
          const thumb = picture(e.preview, 'thumbnail');
          return (
            <li key={e.id} aria-current={e === current || undefined} className={p?.done ? 'is-done' : ''}>
              <button className="ep" onClick={() => onSelect(e)}>
                <span className="ep__art">
                  {thumb && <img src={thumb} alt="" loading="lazy" onError={(x) => x.currentTarget.remove()} />}
                  {p && !p.done && p.d > 0 && <i style={{ width: `${(p.t / p.d) * 100}%` }} />}
                </span>
                <span>
                  <b>{e.ordinal} серия</b>
                  <small>{[e.name, e.duration ? clock(e.duration) : null].filter(Boolean).join(' · ')}</small>
                </span>
              </button>
              {marks && <DownloadButton compact release={release} episode={e} />}
              {marks && (
                <button
                  className="ep__done"
                  aria-pressed={!!p?.done}
                  aria-label={`Серия ${e.ordinal} просмотрена`}
                  onClick={() => setWatched(e, !p?.done)}
                >
                  <Icon name="check" size={18} />
                </button>
              )}
            </li>
          );
        })}
        {!shown.length && <li className="muted">Такой серии нет.</li>}
      </ul>
    </section>
  );
}
