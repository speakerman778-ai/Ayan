import type Hls from 'hls.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { picture } from '../lib/api';
import { getProgress, getSettings, saveProgress, saveSettings, type Card } from '../lib/store';
import type { Episode, Span } from '../lib/types';
import { Icon } from './Icon';

const QUALITIES = [1080, 720, 480] as const;
type Quality = (typeof QUALITIES)[number];
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const available = (e: Episode): Quality[] => QUALITIES.filter((q) => e[`hls_${q}`]);

/** Выбранное качество, а если его у серии нет, ближайшее снизу. */
function pickQuality(list: Quality[]): Quality | undefined {
  const want = getSettings().quality ?? (window.innerWidth < 700 ? 720 : 1080);
  return list.find((q) => q <= want) ?? list.at(-1);
}

export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0');
  return `${h ? `${h}:` : ''}${mm}:${String(s % 60).padStart(2, '0')}`;
}

/** Таймкод годится, только если известен конец отрезка: в API бывают null. */
const span = (s?: Span | null) =>
  s && s.stop !== null && s.stop > (s.start ?? 0) ? { start: s.start ?? 0, stop: s.stop } : null;

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

interface Props {
  release: Card;
  episode: Episode;
  prev?: Episode;
  next?: Episode;
  onSelect: (e: Episode) => void;
}

export function Player({ release, episode, prev, next, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<FullscreenVideo>(null);
  const last = useRef({ episode, t: 0, d: 0, dirty: false });
  const savedAt = useRef(0);
  const releaseRef = useRef(release);
  releaseRef.current = release;

  const [started, setStarted] = useState(false);
  const [quality, setQuality] = useState(() => pickQuality(available(episode)));
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(() => getSettings().volume ?? 1);
  const [muted, setMuted] = useState(() => getSettings().muted ?? false);
  const [rate, setRate] = useState(() => getSettings().rate ?? 1);
  const [autoSkip, setAutoSkip] = useState(() => getSettings().autoSkip ?? false);
  const [autoNext, setAutoNext] = useState(() => getSettings().autoNext ?? true);
  const skipped = useRef(new Set<string>()); // отмотали назад после автопропуска — второй раз не пропускаем
  const [active, setActive] = useState(true);
  const [flash, setFlash] = useState<string | null>(null);

  const qualities = available(episode);
  const current = quality && qualities.includes(quality) ? quality : pickQuality(qualities);
  const src = current ? episode[`hls_${current}`]! : null;
  const resume = getProgress(episode.id);

  const flush = useCallback((done = false) => {
    const l = last.current;
    if (!l.dirty && !done) return;
    l.dirty = false;
    savedAt.current = Date.now();
    const end = span(l.episode.ending);
    // Досмотрено: 90% серии или начался эндинг ближе к концу.
    const watched = done || l.t >= l.d * 0.9 || (!!end && end.start > l.d / 2 && l.t >= end.start);
    saveProgress(releaseRef.current, l.episode, l.t, l.d, watched || !!getProgress(l.episode.id)?.done);
  }, []);

  // Загрузка потока: новая серия, другое качество или повтор после ошибки.
  useEffect(() => {
    const v = video.current;
    if (!v || !src || !started) return;
    let at: number;
    if (last.current.episode.id === episode.id && last.current.t > 0) {
      at = last.current.t; // сменили качество: продолжаем с той же секунды
    } else {
      flush();
      const p = getProgress(episode.id);
      at = p && p.t > 10 && p.t < p.d * 0.92 ? p.t : 0;
      last.current = { episode, t: at, d: p?.d ?? 0, dirty: false };
      setTime(at);
      setDuration(p?.d || episode.duration || 0);
    }
    setError(null);
    setWaiting(true);
    setBuffered(0);

    let cancelled = false;
    let hls: Hls | undefined;
    const play = () => v.play().catch(() => !cancelled && setWaiting(false));
    const fail = (text: string) => {
      if (cancelled) return;
      setError(text);
      setWaiting(false);
    };
    const NETWORK = 'Видео не загрузилось. Проверьте интернет или выберите другое качество.';
    const native = () => {
      v.src = src;
      v.addEventListener('loadedmetadata', () => at > 0 && (v.currentTime = at), { once: true, signal: off.signal });
      v.addEventListener('error', () => v.error && fail(NETWORK), { signal: off.signal });
      void play();
    };
    const off = new AbortController();
    const stop = () => {
      cancelled = true;
      off.abort();
      hls?.destroy();
      v.removeAttribute('src');
      v.load();
    };
    if (episode.direct) {
      native(); // обычный MP4 браузер играет сам
      return stop;
    }

    import('hls.js').then(
      ({ default: HlsLib }) => {
        if (cancelled) return;
        if (!HlsLib.isSupported()) {
          if (v.canPlayType('application/vnd.apple.mpegurl')) native();
          else fail('Этот браузер не умеет показывать HLS-видео.');
          return;
        }
        let recovered = 0;
        hls = new HlsLib({ startPosition: at, maxBufferLength: 40, backBufferLength: 60 });
        hls.on(HlsLib.Events.MANIFEST_PARSED, () => void play());
        hls.on(HlsLib.Events.ERROR, (_e, data) => {
          if (!data.fatal) return;
          if (data.type === HlsLib.ErrorTypes.MEDIA_ERROR && recovered++ < 2) {
            hls?.recoverMediaError();
            return;
          }
          hls?.destroy();
          fail(data.type === HlsLib.ErrorTypes.NETWORK_ERROR ? NETWORK : 'Не получилось воспроизвести видео. Попробуйте другое качество.');
        });
        hls.loadSource(src);
        hls.attachMedia(v);
      },
      () => fail('Плеер не загрузился. Проверьте интернет.'),
    );

    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.id, src, started, attempt]);

  // Не теряем прогресс при закрытии вкладки и уходе со страницы.
  useEffect(() => {
    const hide = () => flush();
    window.addEventListener('pagehide', hide);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('pagehide', hide);
      document.removeEventListener('visibilitychange', hide);
      flush();
    };
  }, [flush]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
    v.defaultPlaybackRate = rate;
    v.playbackRate = rate;
  }, [volume, muted, rate]);

  // Автоскрытие панели.
  const hideTimer = useRef(0);
  const poke = useCallback(() => {
    setActive(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (!box.current?.querySelector('.player__bar select:focus')) setActive(false);
    }, 3000);
  }, []);
  useEffect(() => () => clearTimeout(hideTimer.current), []);

  // Серверы иногда отдают 1080p очень медленно: через 7 секунд ожидания предлагаем качество ниже.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!started || !waiting) return;
    const t = setTimeout(() => setSlow(true), 7000);
    return () => clearTimeout(t);
  }, [started, waiting, src]);
  const lower = qualities.find((q) => current && q < current);
  const changeQuality = (q: Quality) => {
    saveSettings({ quality: q });
    setQuality(q);
  };

  const say = (t: string) => {
    setFlash(t);
    poke();
  };
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 700);
    return () => clearTimeout(t);
  }, [flash]);

  const toggle = () => {
    const v = video.current;
    if (!started) return setStarted(true);
    if (!v || error) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
    poke();
  };
  const seek = (t: number) => {
    const v = video.current;
    if (!v || !started || !v.duration) return;
    const to = Math.min(v.duration - 0.5, Math.max(0, t));
    v.currentTime = to;
    setTime(to);
    poke();
  };
  const shift = (d: number) => {
    seek((video.current?.currentTime ?? 0) + d);
    say(d > 0 ? `+${d} с` : `−${-d} с`);
  };
  const go = (e?: Episode) => {
    if (!e) return;
    setStarted(true);
    onSelect(e);
  };
  const changeVolume = (n: number) => {
    const x = Math.min(1, Math.max(0, Math.round(n * 100) / 100));
    setVolume(x);
    setMuted(x === 0);
    saveSettings({ volume: x, muted: x === 0 });
  };
  const toggleMute = () => {
    saveSettings({ muted: !muted });
    setMuted(!muted);
    if (muted && volume === 0) changeVolume(0.5);
  };
  const fullscreen = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (!box.current?.requestFullscreen) return video.current?.webkitEnterFullscreen?.(); // iPhone
    await box.current.requestFullscreen();
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    await o.lock?.('landscape').catch(() => {});
  };
  const pip = () =>
    (document.pictureInPictureElement
      ? document.exitPictureInPicture()
      : video.current?.requestPictureInPicture()
    )?.catch(() => {});

  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const t = e.target as HTMLElement;
    if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input:not([type=range]), textarea, select')) return;
    if (!started && e.code !== 'Space' && e.code !== 'KeyK') return;
    if (e.code === 'Space' && t.closest('button, a')) return;
    const act: Record<string, () => void> = {
      Space: toggle,
      KeyK: toggle,
      ArrowLeft: () => shift(-5),
      ArrowRight: () => shift(5),
      KeyJ: () => shift(-10),
      KeyL: () => shift(10),
      KeyF: () => void fullscreen(),
      KeyM: toggleMute,
      KeyN: () => go(next),
      KeyP: () => go(prev),
    };
    // Стрелки вверх/вниз прокручивают страницу, громкостью управляют только внутри плеера.
    if (box.current?.contains(t) || document.fullscreenElement) {
      act.ArrowUp = () => changeVolume(volume + 0.05);
      act.ArrowDown = () => changeVolume(volume - 0.05);
    }
    const f = act[e.code];
    if (!f) return;
    e.preventDefault();
    f();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // Мышь: клик — пауза, двойной — весь экран. Палец: тап — панель, двойной по краям — ±10 с.
  const tap = useRef({ at: 0, x: 0 });
  const surface = (e: React.MouseEvent) => {
    if (!started) return setStarted(true);
    const touch = (e.nativeEvent as PointerEvent).pointerType === 'touch';
    const now = Date.now();
    const double = now - tap.current.at < 300 && Math.abs(e.clientX - tap.current.x) < 60;
    tap.current = { at: double ? 0 : now, x: e.clientX };
    if (!touch) {
      toggle();
      if (double) void fullscreen();
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const side = (e.clientX - r.left) / r.width;
    if (double && side < 0.35) shift(-10);
    else if (double && side > 0.65) shift(10);
    else if (active) setActive(false);
    else poke();
  };

  const opening = span(episode.opening);
  const ending = span(episode.ending);
  const inside = (s: typeof opening) => !!s && time >= s.start && time < s.stop - 1;
  const endsShow = !!ending && !!duration && ending.stop > duration - 15; // после эндинга ничего нет
  const skipEnding = () => {
    if (!endsShow) return seek(ending!.stop);
    flush(true);
    go(next);
  };
  const maybeSkip = () => {
    if (!autoSkip) return;
    const part = inside(opening) ? 'опенинг' : inside(ending) && (!endsShow || (next && autoNext)) ? 'эндинг' : null;
    const key = `${episode.id}:${part}`;
    if (!part || skipped.current.has(key)) return;
    skipped.current.add(key);
    if (part === 'опенинг') seek(opening!.stop);
    else skipEnding();
    say(`Пропущен ${part}`);
  };
  // После каждого обновления времени, но не во время загрузки новой серии.
  useEffect(() => {
    const v = video.current;
    if (started && !waiting && !error && v && !v.paused && Math.abs(v.currentTime - time) < 2) maybeSkip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, autoSkip, waiting]);
  const show = active || paused || !started || !!error;
  const pct = (t: number) => `${duration ? Math.min(100, (t / duration) * 100) : 0}%`;
  const poster = picture(episode.preview, 'preview');

  if (!src) {
    return (
      <div className="player player--none">
        <p>Для этой серии ещё нет видео.</p>
      </div>
    );
  }

  return (
    <>
    <div
      ref={box}
      className={`player${show ? ' player--show' : ''}`}
      onPointerMove={(e) => e.pointerType !== 'touch' && poke()}
      onPointerLeave={(e) => e.pointerType !== 'touch' && setActive(false)}
    >
      <video
        ref={video}
        playsInline
        onClick={surface}
        onPlay={() => {
          setPaused(false);
          poke();
        }}
        onPause={() => {
          setPaused(true);
          flush();
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
        onProgress={(e) => {
          const { buffered: b, currentTime } = e.currentTarget;
          for (let i = 0; i < b.length; i++) if (b.start(i) <= currentTime + 0.5 && b.end(i) >= currentTime) setBuffered(b.end(i));
        }}
        onTimeUpdate={(e) => {
          const { currentTime: t, duration: d } = e.currentTarget;
          // Первые секунды и сброс потока не должны затирать сохранённое место.
          if (t < 2 || !Number.isFinite(d) || last.current.episode.id !== episode.id) return setTime(t);
          setTime(t);
          last.current = { episode, t, d, dirty: true };
          if (Date.now() - savedAt.current > 5000) flush();
        }}
        onEnded={() => {
          flush(true);
          if (autoNext) go(next);
        }}
      />

      {!started && (
        <button className="player__start" onClick={() => setStarted(true)} style={poster ? { backgroundImage: `url("${poster}")` } : undefined}>
          <span className="player__big">
            <Icon name="play" size={34} />
          </span>
          <span className="player__cap">
            {resume && resume.t > 10 && resume.t < resume.d * 0.92
              ? `Продолжить ${episode.ordinal} серию с ${clock(resume.t)}`
              : `Смотреть ${episode.ordinal} серию`}
          </span>
        </button>
      )}
      {started && waiting && !error && <div className="player__spin" role="status" aria-label="Загрузка видео" />}
      {slow && lower && !error && (
        <div className="player__slow">
          <p>Сервер отвечает медленно.</p>
          <button className="btn" onClick={() => changeQuality(lower)}>
            Включить {lower}p
          </button>
        </div>
      )}
      {flash && <div className="player__flash">{flash}</div>}
      {error && (
        <div className="player__error" role="alert">
          <p>{error}</p>
          <button className="btn btn--accent" onClick={() => setAttempt((n) => n + 1)}>
            Повторить
          </button>
        </div>
      )}

      {started && !error && inside(opening) && (
        <button className="player__skip" onClick={() => seek(opening!.stop)}>
          Пропустить опенинг
        </button>
      )}
      {started && !error && inside(ending) && (!endsShow || next) && (
        <button
          className="player__skip"
          onClick={skipEnding}
        >
          {endsShow ? 'Следующая серия' : 'Пропустить эндинг'}
        </button>
      )}

      {started && (
        <div className="player__bar">
          <div className="player__seek">
            <i className="player__buf" style={{ width: pct(buffered) }} />
            <i className="player__pos" style={{ width: pct(time) }} />
            {[opening, ending].map(
              (s, i) => s && duration > 0 && <i key={i} className="player__mark" style={{ left: pct(s.start), width: pct(s.stop - s.start) }} />,
            )}
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={1}
              value={Math.min(time, duration || 1)}
              onChange={(e) => seek(+e.target.value)}
              aria-label="Перемотка"
              aria-valuetext={`${clock(time)} из ${clock(duration)}`}
            />
          </div>
          <div className="player__row">
            <button aria-label="Предыдущая серия" disabled={!prev} onClick={() => go(prev)}>
              <Icon name="prev" />
            </button>
            <button aria-label={paused ? 'Смотреть' : 'Пауза'} onClick={toggle}>
              <Icon name={paused ? 'play' : 'pause'} size={24} />
            </button>
            <button aria-label="Следующая серия" disabled={!next} onClick={() => go(next)}>
              <Icon name="next" />
            </button>
            <div className="player__vol">
              <button aria-label={muted ? 'Включить звук' : 'Выключить звук'} onClick={toggleMute}>
                <Icon name={muted ? 'mute' : 'volume'} />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => changeVolume(+e.target.value)}
                aria-label="Громкость"
              />
            </div>
            <span className="player__time">
              {clock(time)} / {clock(duration)}
            </span>
            <span className="player__gap" />
            <select
              aria-label="Скорость"
              value={rate}
              onChange={(e) => {
                setRate(+e.target.value);
                saveSettings({ rate: +e.target.value });
              }}
            >
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
            <select
              aria-label="Качество"
              value={current}
              onChange={(e) => changeQuality(+e.target.value as Quality)}
            >
              {qualities.map((q) => (
                <option key={q} value={q}>
                  {q}p
                </option>
              ))}
            </select>
            {document.pictureInPictureEnabled && (
              <button className="player__pip" aria-label="Картинка в картинке" onClick={pip}>
                <Icon name="pip" />
              </button>
            )}
            <button aria-label="На весь экран" onClick={() => void fullscreen()}>
              <Icon name="full" />
            </button>
          </div>
        </div>
      )}
    </div>
    <div className="player__opts">
      <label>
        <input
          type="checkbox"
          role="switch"
          checked={autoSkip}
          onChange={(e) => {
            setAutoSkip(e.target.checked);
            saveSettings({ autoSkip: e.target.checked });
          }}
        />
        Автопропуск опенинга и эндинга
      </label>
      <label>
        <input
          type="checkbox"
          role="switch"
          checked={autoNext}
          onChange={(e) => {
            setAutoNext(e.target.checked);
            saveSettings({ autoNext: e.target.checked });
          }}
        />
        Автоследующая серия
      </label>
    </div>
    </>
  );
}
