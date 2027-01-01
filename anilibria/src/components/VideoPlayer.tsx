import { useState, type ReactNode } from 'react';
import { playerSources } from '../lib/api';
import { useLoad } from '../lib/hooks';
import type { HlsSource, PlayerQuery, VideoSource } from '../lib/videoSource';
import { IframePlayer } from './IframePlayer';

export const LIBERTY: HlsSource = { kind: 'hls', id: 'aniliberty', title: 'AniLiberty' };
const EXTERNAL = 'external';

interface Props {
  query: PlayerQuery;
  /** Источники, известные сразу: AniLiberty, трейлер. Первый выбран по умолчанию. */
  own: VideoSource[];
  /** Плеер для источника `hls`. */
  hls?: ReactNode;
}

/** Плеер с переключением источников. */
export function VideoPlayer({ query, own, hls }: Props) {
  const [picked, setPicked] = useState(own[0]?.id ?? EXTERNAL);
  const wantsExternal = !own.some((s) => s.id === picked);
  const key = `player:${query.id}:${query.shikimori ?? ''}:${query.episode ?? ''}`;
  const { data, error, retry } = useLoad(wantsExternal ? key : null, (s) => playerSources(query, s));

  const external = data?.sources ?? [];
  const source: VideoSource | undefined = wantsExternal
    ? (external.find((s) => `${EXTERNAL}:${s.id}` === picked) ?? external[0])
    : own.find((s) => s.id === picked);

  const back = own[0] && (
    <button className="btn" onClick={() => setPicked(own[0]!.id)}>
      {own[0].kind === 'hls' ? 'Вернуться к AniLiberty' : 'Открыть трейлер'}
    </button>
  );

  let view: ReactNode;
  if (source?.kind === 'hls') view = hls;
  else if (source) view = <IframePlayer key={source.url} url={source.url} title={source.title} fallback={wantsExternal && back} />;
  else if (error) {
    view = (
      <Stub text="Внешний плеер сейчас недоступен.">
        <button className="btn btn--accent" onClick={retry}>
          Повторить
        </button>
        {back}
      </Stub>
    );
  } else if (!data) view = <div className="player skeleton" />;
  else {
    view = (
      <Stub text={data.configured ? 'У внешнего источника нет этой серии.' : 'Внешний плеер пока не подключён.'}>{back}</Stub>
    );
  }

  return (
    <div>
      <div className="sources" role="group" aria-label="Источник видео">
        {own.map((s) => (
          <button key={s.id} aria-pressed={picked === s.id} onClick={() => setPicked(s.id)}>
            {s.title}
          </button>
        ))}
        <button aria-pressed={wantsExternal} onClick={() => setPicked(EXTERNAL)}>
          Внешний плеер
        </button>
        {wantsExternal && external.length > 1 && (
          <select
            className="field"
            aria-label="Озвучка внешнего плеера"
            value={source?.id}
            onChange={(e) => setPicked(`${EXTERNAL}:${e.target.value}`)}
          >
            {external.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        )}
      </div>
      {view}
    </div>
  );
}

function Stub({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="player player--none">
      <p>{text}</p>
      <div className="player__choices">{children}</div>
    </div>
  );
}
