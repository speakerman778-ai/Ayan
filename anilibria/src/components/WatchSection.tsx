import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { picture, playerSources, vostFind } from '../lib/api';
import { useLoad } from '../lib/hooks';
import { setWatched, useHistory, useProgress, useSettings, type Card } from '../lib/store';
import type { Episode } from '../lib/types';
import type { PlayerResponse } from '../lib/videoSource';
import { DownloadButton, SeasonButton } from './DownloadButton';
import { Icon } from './Icon';
import { IframePlayer } from './IframePlayer';
import { Player, clock, handOver } from './Player';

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

interface Voice {
  id: string;
  title: string;
  episodes: Episode[];
  /** Чужой плеер вместо файлов. */
  iframe?: string;
  /** У бэкенда есть адрес только для текущей серии. */
  single?: boolean;
}

/** AniLiberty не ответила: до перезапуска сайта начинаем с другой озвучки. */
let libertyDown = false;

const bySort = (a: Episode, b: Episode) => (a.sort_order ?? a.ordinal) - (b.sort_order ?? b.ordinal);

/** Плеер, переключатель источников и список серий. Показываются только найденные источники. */
export function WatchSection({ release, shiki, liberty, vost, trailer, empty }: Props) {
  const [params, setParams] = useSearchParams();
  const history = useHistory();
  const progress = useProgress();
  const { theater } = useSettings();
  // У релиза AniLiberty пара из AnimeVost известна по его номеру, остальные ищутся по номеру Shikimori.
  const pair = vost ? null : release.id > 0 ? { release: release.id } : shiki ? { shikimori: shiki } : null;
  const find = useLoad(pair && `vost:${JSON.stringify(pair)}`, (s) => vostFind(pair!, s));

  const libertyList = useMemo(() => (liberty ?? []).toSorted(bySort), [liberty]);
  const vostList = vost ?? find.data?.episodes ?? [];

  // Серия, на которой остановились, и её источник.
  const [last] = useState(() => history.find((h) => h.card.id === release.id));
  const [picked, setPicked] = useState<string | null>(libertyDown || last?.episodeId.startsWith('vost:') ? 'animevost' : null);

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
  const extraWait = known && !extra.data && !extra.error;
  // Пока грузится ответ для следующей серии, кнопки озвучек остаются на месте.
  const lastExtra = useRef<PlayerResponse['sources']>([]);
  if (extra.data) lastExtra.current = extra.data.sources;
  const fromBackend: Voice[] = lastExtra.current.map((v) => {
    const direct = v.kind === 'mp4';
    const make = (ordinal: number, url: string, more: Partial<Episode>): Episode => ({ id: `extra:${query.id}:${v.id}:${ordinal}`, ordinal, stream: url, direct, ...more });
    const id = `extra:${v.id}`;
    if (v.episodes) {
      const own = v.episodes.map((e) => make(e.ordinal, e.url, { name: e.name, opening: e.opening, ending: e.ending })).sort(bySort);
      return { id, title: v.title, episodes: own, iframe: v.kind === 'iframe' ? (wanted(own)?.stream ?? v.url) : undefined };
    }
    const marks = v.kind === 'iframe' ? {} : { opening: v.opening, ending: v.ending };
    return {
      id,
      title: v.title,
      episodes: extraList.map((e) => (e === extraEpisode ? make(e.ordinal, v.url, { name: e.name, preview: e.preview, ...marks }) : e)),
      iframe: v.kind === 'iframe' ? v.url : undefined,
      single: true,
    };
  });

  const voices: Voice[] = [];
  if (libertyList.length) voices.push({ id: 'aniliberty', title: 'AniLiberty', episodes: libertyList });
  if (vostList.length) voices.push({ id: 'animevost', title: 'AnimeVost', episodes: vostList });
  voices.push(...fromBackend);
  const playable = voices.length;
  if (trailer) voices.push({ id: 'trailer', title: 'Трейлер', episodes: [], iframe: trailer });

  const searching = (!!pair && !find.data && !find.error) || (!libertyList.length && extraWait);
  // Пока озвучки ищутся, не подсовываем трейлер вместо серий.
  const hold = searching && (picked ? !voices.some((v) => v.id === picked) && !libertyList.length : !playable);
  const source = hold ? undefined : (voices.find((s) => s.id === picked) ?? voices[0]);
  const list = source?.episodes ?? [];
  const episode = wanted(list);
  const index = episode ? list.indexOf(episode) : -1;
  const select = (e: Episode) => setParams({ ep: String(e.ordinal) }, { replace: true, preventScrollReset: true });

  // Озвучка не ответила — включаем следующую, где есть эта серия. Вернувшемуся вручную не мешаем.
  const [failed, setFailed] = useState<string[]>([]);
  const mark = (id: string) => `${id}:${episode?.ordinal}`;
  const spare =
    source && source.id !== 'trailer' && !failed.includes(mark(source.id))
      ? voices.find((v) => v !== source && v.id !== 'trailer' && !failed.includes(mark(v.id)) && v.episodes.some((e) => e.ordinal === episode?.ordinal))
      : undefined;
  const [notice, setNotice] = useState<string>();
  const change = (id: string) => {
    setNotice(undefined);
    handOver();
    setPicked(id);
  };
  const onFail =
    spare &&
    (() => {
      if (source!.id === 'aniliberty') libertyDown = true;
      setFailed([...failed, mark(source!.id)]);
      setNotice(`${source!.title} не отвечает, включили ${spare.title}.`);
      handOver(true);
      setPicked(spare.id);
    });
  const loadingUrl = !!source?.single && !extra.data;
  const isFile = !!source && !source.iframe;

  let view;
  if (hold || (loadingUrl && extraWait)) view = <div className="player skeleton" role="status" aria-label="Ищем серии" />;
  else if (!source) view = <Stub text={empty} />;
  else if (source.iframe) {
    view = (
      <IframePlayer
        key={source.iframe}
        url={source.iframe}
        title={source.id === 'trailer' ? 'Трейлер' : `${source.title}, ${episode?.ordinal ?? 1} серия`}
        onFail={onFail}
      />
    );
  } else if (episode) {
    view = (
      <Player
        key={source.id}
        release={release}
        episode={episode}
        prev={list[index - 1]}
        next={list[index + 1]}
        list={list}
        voices={voices.filter((v) => v.id !== 'trailer')}
        voice={source.id}
        onVoice={change}
        onSelect={select}
        onFail={onFail}
      />
    );
  }

  return (
    <div className={`watch${list.length ? '' : ' watch--one'}${theater && isFile ? ' watch--theater' : ''}`}>
      <div>
        {voices.length > 0 && (
          <div className="sources" role="group" aria-label="Озвучка">
            {voices.map((s) => (
              <button key={s.id} aria-pressed={source?.id === s.id} onClick={() => source?.id !== s.id && change(s.id)}>
                {s.title}
                {s.iframe && s.id !== 'trailer' && <span className="tag">Внешний плеер</span>}
              </button>
            ))}
          </div>
        )}
        {notice && (
          <p className="notice watch__notice" role="status">
            {notice}
          </p>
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
        {extra.error && (
          <p className="watch__now">
            Дополнительные озвучки сейчас не отвечают.{' '}
            <button className="link" onClick={extra.retry}>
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
        {isFile && episode && !loadingUrl && (
          <div className="dl__row">
            <DownloadButton key={episode.id} release={release} episode={episode} />
            {list.length > 1 && !source!.single && <SeasonButton key={source!.id} release={release} episodes={list} />}
          </div>
        )}
        {source?.iframe && source.id !== 'trailer' && (
          <p className="muted">
            <button className="btn" disabled title="Видео идёт через чужой плеер, сайт не видит сам файл">
              <Icon name="download" size={18} /> Скачать
            </button>{' '}
            Из внешнего плеера скачать нельзя. Выберите другую озвучку, если она есть.
          </p>
        )}
      </div>
      {episode && <EpisodeList key={source!.id} episodes={list} release={release} current={episode} onSelect={select} marks={isFile && !source!.single} />}
    </div>
  );
}

function Stub({ text }: { text: string }) {
  return (
    <div className="player player--none">
      <p>{text}</p>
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
  const { saver } = useSettings();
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
          const thumb = saver ? null : picture(e.preview, 'thumbnail');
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
