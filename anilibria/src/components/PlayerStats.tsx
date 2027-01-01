import type Hls from 'hls.js';
import { useEffect, useReducer, useState, type RefObject } from 'react';
import { megabytes } from '../lib/downloads';

/** Измерения текущего потока. Заполняет плеер, читает панель статистики. */
export interface Meter {
  bitrate?: number;
  codec?: string;
  speed?: number;
  seconds?: number;
  at?: number;
}
/** Расход видео с момента открытия сайта. */
export const traffic = { bytes: 0, approx: false };

/** Настоящая частота кадров: сколько кадров браузер показал за последние секунды. */
export function useFps(video: RefObject<HTMLVideoElement | null>, on: boolean): number | null {
  const [fps, setFps] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return setFps(null);
    let last: { n: number; t: number } | null = null;
    const timer = setInterval(() => {
      const v = video.current;
      const n = v?.getVideoPlaybackQuality?.().totalVideoFrames;
      const t = performance.now();
      if (!v || n === undefined || v.paused || v.seeking || v.readyState < 3 || document.hidden) {
        last = null;
        return;
      }
      if (last && n > last.n) setFps(((n - last.n) * 1000) / (t - last.t) / v.playbackRate);
      last = { n, t };
    }, 2000);
    return () => clearInterval(timer);
  }, [on, video]);
  return fps;
}

const mbit = (b?: number) => (b ? `${(b / 1e6).toFixed(1).replace('.', ',')} Мбит/с` : '—');

export function PlayerStats({
  video,
  meter,
  fps,
  upscale,
  hls,
  source,
  onClose,
}: {
  video: RefObject<HTMLVideoElement | null>;
  meter: RefObject<Meter>;
  fps: number | null;
  upscale: number;
  hls: RefObject<Hls | null>;
  source: string;
  onClose: () => void;
}) {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  const v = video.current;
  const q = v?.getVideoPlaybackQuality?.();
  const m = meter.current;
  const b = v?.buffered;
  let ahead = 0;
  if (v && b) for (let i = 0; i < b.length; i++) if (b.start(i) <= v.currentTime + 0.5 && b.end(i) >= v.currentTime) ahead = b.end(i) - v.currentTime;
  const rows: [string, string][] = [
    ['Источник', source],
    ['Разрешение', v?.videoWidth ? `${v.videoWidth}×${v.videoHeight}` : '—'],
    ...(upscale ? [['На экране', `${upscale}p, увеличено`] as [string, string]] : []),
    ['Кадров в секунду', fps ? fps.toFixed(1).replace('.', ',') : '—'],
    ['Потеряно кадров', q ? `${q.droppedVideoFrames} из ${q.totalVideoFrames}` : '—'],
    ['Битрейт', mbit(m.bitrate)],
    ['Кодек', m.codec ?? '—'],
    ['Скорость сети', source === 'Скачанная копия' ? 'не нужна' : mbit(m.speed ?? hls.current?.bandwidthEstimate)],
    ['Запас видео', `${Math.round(ahead)} с`],
    ['Расход за сессию', traffic.bytes ? `${traffic.approx ? '≈ ' : ''}${megabytes(traffic.bytes)}` : '0 МБ'],
  ];
  return (
    <div className="player__stats">
      <button aria-label="Закрыть статистику" onClick={onClose}>
        ×
      </button>
      <dl>
        {rows.map(([k, x]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{x}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
