import type Hls from 'hls.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { picture, titleOf } from '../lib/api';
import { applyVolume, closeAudio, wakeAudio } from '../lib/audio';
import { openLocal, useDownload } from '../lib/downloads';
import { startSharpen } from '../lib/sharpen';
import { getProgress, getSettings, saveProgress, saveSettings, useNotes, useSettings, type Card } from '../lib/store';
import { codecName, fileOptions, levelOptions, masterPlaylist, optionId, optionName, pick, UPSCALE, type Option } from '../lib/stream';
import type { Episode, Span } from '../lib/types';
import { Icon } from './Icon';
import { PlayerMenu } from './PlayerMenu';
import { PlayerStats, traffic, useFps, type Meter } from './PlayerStats';

export const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const MP4_TRIES = 5;
// Запас видео держим коротким: меньше трафика впустую и меньше памяти на телефоне.
const RETRY = {
  maxNumRetry: 8,
  retryDelayMs: 1000,
  maxRetryDelayMs: 16_000,
  backoff: 'exponential' as const,
  // Сам hls.js при обрыве связи не повторяет, а ищет другое качество. Не повторяем только то, чего на сервере нет.
  shouldRetry: (c: { maxNumRetry: number } | null | undefined, n: number, _timeout: boolean, r?: { code?: number }) =>
    !!c && n < c.maxNumRetry && !(r?.code && r.code >= 400 && r.code < 500 && r.code !== 408 && r.code !== 429),
};
/**
 * Выбранное качество держим жёстко: остальные уровни для hls.js закрыты, даже при ошибках.
 * level = -1 — «Авто», уровни снова открыты.
 */
function pin(hls: Hls, level: number) {
  hls.autoLevelCapping = level;
  hls.config.minAutoBitrate = level < 0 ? 0 : (hls.levels[level]?.maxBitrate ?? 0);
}
const POLICY = { default: { maxTimeToFirstByteMs: 12_000, maxLoadTimeMs: 90_000, timeoutRetry: RETRY, errorRetry: RETRY } };

/** Таймер сна переживает смену серии и источника. */
export type Sleep = number | 'end' | null;
let sleepMemo: Sleep = null;

export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0');
  return `${h ? `${h}:` : ''}${mm}:${String(s % 60).padStart(2, '0')}`;
}

/** Таймкод годится, только если известен конец отрезка: в API бывают null. */
const span = (s?: Span | null) =>
  s && s.stop !== null && s.stop > (s.start ?? 0) ? { start: s.start ?? 0, stop: s.stop } : null;

interface Props {
  release: Card;
  episode: Episode;
  prev?: Episode;
  next?: Episode;
  onSelect: (e: Episode) => void;
  /** Для меню: серии и озвучки, чтобы переключать их на весь экран. */
  list?: Episode[];
  voices?: { id: string; title: string }[];
  voice?: string;
  onVoice?: (id: string) => void;
  /** Видео не началось за 8 секунд или сломалось, и есть чем заменить. */
  onFail?: () => void;
}

// Место просмотра для передачи другой озвучке той же серии.
const START_MS = 8000;
let spot = { release: 0, ordinal: 0, id: '', t: 0, on: false };
let handed = 0;
/** Вызвать перед сменой озвучки: новый плеер продолжит с той же секунды. */
export function handOver(play = false) {
  handed = Date.now();
  if (play) spot = { ...spot, on: true };
}
/** Айфон: поток играет сама система, а весь экран открывается в её плеере. */
const IPHONE = /iPhone|iPod/.test(navigator.userAgent);
const SYSTEM_HLS = IPHONE && !!document.createElement('video').canPlayType('application/vnd.apple.mpegurl');
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const handedTo = (r: Card, e: Episode) =>
  Date.now() - handed < 15_000 && spot.release === r.id && spot.ordinal === e.ordinal && spot.id !== e.id ? spot : null;

export function Player({ release, episode, prev, next, onSelect, list, voices, voice, onVoice, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const last = useRef({ episode, t: 0, d: 0, dirty: false });
  const savedAt = useRef(0);
  const releaseRef = useRef(release);
  releaseRef.current = release;

  const [started, setStarted] = useState(() => handedTo(release, episode)?.on ?? false);
  const alive = useRef(false);
  const failRef = useRef(onFail);
  failRef.current = onFail;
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
  const skipped = useRef(new Set<string>()); // отмотали назад после автопропуска — второй раз не пропускаем
  const [active, setActive] = useState(true);
  const [flash, setFlash] = useState<string | null>(null);

  const settings = useSettings();
  const autoSkip = settings.autoSkip ?? false;
  const autoNext = settings.autoNext ?? false; // сама следующая серия не включается, пока зритель не попросит
  const sharp = settings.sharp ?? 'off';
  const theater = settings.theater ?? false;
  const notes = useNotes(episode.id);
  const pic = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const meter = useRef<Meter>({});
  const [menu, setMenu] = useState(false);
  const [ended, setEnded] = useState(false);
  const [brightness, setBrightness] = useState(1);
  const [loop, setLoop] = useState<{ a?: number; b?: number }>({});
  const [sleep, setSleepState] = useState<Sleep>(sleepMemo);
  const setSleep = (v: Sleep) => {
    sleepMemo = v;
    setSleepState(v);
  };
  /** Сервер видео разрешает обработку кадров и звука (CORS). Без этого нет снимка, чёткости и усилителя. */
  const [open, setOpen] = useState(true);

  // Скачанная копия важнее сети, но переключиться на онлайн можно всегда.
  const saved = useDownload(episode.id);
  const hasLocal = saved?.status === 'done';
  const [online, setOnline] = useState(false);
  const local = hasLocal && !online;

  // Качество: у MP4 это отдельные файлы, у HLS — уровни одного манифеста.
  const files = fileOptions(episode);
  const [levels, setLevels] = useState<{ key: string; list: Option[]; auto: boolean }>({ key: '', list: [], auto: false });
  const [nativeHls, setNativeHls] = useState(SYSTEM_HLS);
  const sourceKey = local ? `local:${episode.id}` : (episode.stream ?? files.map((o) => o.url).join());
  const known = levels.key === sourceKey;
  const options = local ? [] : known ? levels.list : files;
  const canAuto = !local && !episode.direct && known && levels.auto;
  const auto = canAuto && settings.quality === 'auto';
  const wanted = typeof settings.quality === 'number' ? settings.quality : window.innerWidth < 700 ? 720 : 1080;
  const current = pick(options, wanted, settings.hfr ?? false);
  const fileUrl = (episode.direct || nativeHls) && !local ? (episode.stream ?? current?.url) : undefined;
  const src = local || episode.stream || files.length ? sourceKey : null;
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
      const from = handedTo(releaseRef.current, episode);
      at = from && from.t > 5 ? from.t : p && p.t > 10 && p.t < p.d * 0.92 ? p.t : 0;
      alive.current = false;
      spot = { release: releaseRef.current.id, ordinal: episode.ordinal, id: episode.id, t: at, on: true };
      last.current = { episode, t: at, d: p?.d ?? 0, dirty: false };
      setTime(at);
      setDuration(p?.d || episode.duration || 0);
    }
    setError(null);
    setWaiting(true);
    setBuffered(0);
    setEnded(false);
    meter.current = {};

    let cancelled = false;
    let hls: Hls | undefined;
    let closeLocal: (() => void) | undefined;
    const play = () =>
      v.play().catch((e: Error) => {
        if (cancelled) return;
        // Телефон не дал включить видео без нажатия: это не поломка, ждём кнопку.
        if (e.name === 'NotAllowedError') {
          alive.current = true;
          setPaused(true);
        }
        setWaiting(false);
      });
    const fail = (text: string) => {
      if (cancelled) return;
      if (!local && !alive.current && navigator.onLine && failRef.current) return failRef.current();
      setError(text);
      setWaiting(false);
    };
    const NETWORK = 'Видео не загрузилось. Проверьте интернет или выберите другое качество.';
    const off = new AbortController();
    const { signal } = off;

    /** Файл или манифест, который браузер играет сам. Обрыв — повтор с той же секунды через 1, 2, 4, 8 с. */
    const native = (url: string) => {
      let tries = 0;
      let cors = true;
      const load = () => {
        if (cancelled) return;
        v.crossOrigin = cors ? 'anonymous' : null;
        v.src = url;
        void play();
      };
      v.addEventListener('loadedmetadata', () => at > 0 && Math.abs(v.currentTime - at) > 1 && (v.currentTime = at), { signal });
      v.addEventListener('playing', () => (tries = 0), { signal });
      if (url.startsWith('blob:')) {
        v.addEventListener('loadedmetadata', () => (meter.current.bitrate = ((saved?.bytes ?? 0) * 8) / v.duration), { once: true, signal });
      } else if (episode.direct) {
        v.addEventListener('loadedmetadata', () => void probeFile(url, v, meter.current, signal), { once: true, signal });
      }
      v.addEventListener(
        'error',
        async () => {
          if (!v.error || cancelled) return;
          at = last.current.t || at;
          setWaiting(true);
          if (cors && v.readyState === 0 && !url.startsWith('blob:') && (await onlyCorsFails(url))) {
            cors = false;
            setOpen(false);
            return load();
          }
          if (++tries >= MP4_TRIES) return fail(NETWORK);
          setTimeout(load, 1000 * 2 ** (tries - 1));
        },
        { signal },
      );
      setOpen(true);
      load();
    };

    const stream = (url: string, made: boolean) =>
      import('hls.js').then(
        ({ default: HlsLib }) => {
          if (cancelled) return;
          if (!HlsLib.isSupported()) {
            if (!v.canPlayType('application/vnd.apple.mpegurl')) return fail('Этот браузер не умеет показывать HLS-видео.');
            // Старый iPhone: поток играет сама система, уровень выбираем адресом плейлиста.
            if (local) return fail('На этом устройстве скачанный поток не открывается. Смотрите онлайн или скачайте серию из AnimeVost (MP4).');
            setNativeHls(true);
            if (fileUrl) native(fileUrl);
            return;
          }
          let recovered = 0;
          setOpen(true);
          hls = hlsRef.current = new HlsLib({
            startPosition: at,
            autoStartLoad: false,
            maxBufferLength: 20,
            maxMaxBufferLength: 20,
            maxBufferSize: 30_000_000,
            backBufferLength: 15,
            preserveManualLevelOnError: true, // ошибка сети не повод менять выбранное качество
            capLevelToPlayerSize: false,
            fragLoadPolicy: POLICY,
            playlistLoadPolicy: POLICY,
            manifestLoadPolicy: POLICY,
          });
          const E = HlsLib.Events;
          hls.on(E.MANIFEST_PARSED, (_e, d) => {
            const list = levelOptions(d.levels);
            setLevels({ key: sourceKey, list, auto: d.levels.length > 1 });
            const s = getSettings();
            const level = s.quality === 'auto' && d.levels.length > 1 ? -1 : (pick(list, wanted, s.hfr ?? false)?.level ?? 0);
            pin(hls!, level);
            hls!.startLevel = level;
            if (level >= 0) hls!.loadLevel = level;
            hls!.startLoad(at);
            void play();
          });
          hls.on(E.BUFFER_CODECS, (_e, d) => {
            const c = d.video?.levelCodec || d.video?.codec;
            if (c) meter.current.codec = codecName(c) ?? undefined;
          });
          hls.on(E.FRAG_LOADED, (_e, d) => {
            const { total, loaded, loading } = d.frag.stats;
            const bytes = loaded || total;
            if (d.frag.duration) meter.current.bitrate = (bytes * 8) / d.frag.duration;
            if (local) return;
            traffic.bytes += bytes;
            const ms = loading.end - loading.start;
            if (ms > 0) meter.current.speed = (bytes * 8000) / ms;
          });
          hls.on(E.ERROR, (_e, data) => {
            if (!data.fatal) return;
            if (data.type === HlsLib.ErrorTypes.MEDIA_ERROR && recovered++ < 2) {
              hls?.recoverMediaError();
              return;
            }
            hls?.destroy();
            hlsRef.current = null;
            fail(data.type === HlsLib.ErrorTypes.NETWORK_ERROR ? NETWORK : 'Не получилось воспроизвести видео. Попробуйте другое качество.');
          });
          const link = made ? URL.createObjectURL(new Blob([masterPlaylist(files)], { type: 'application/vnd.apple.mpegurl' })) : url;
          if (made) signal.addEventListener('abort', () => URL.revokeObjectURL(link));
          hls.loadSource(link);
          hls.attachMedia(v);
        },
        () => fail('Плеер не загрузился. Проверьте интернет.'),
      );

    if (local) {
      openLocal(episode.id).then(
        (x) => {
          if (cancelled) return x.close();
          closeLocal = x.close;
          if (x.direct) native(x.url);
          else void stream(x.url, false);
        },
        (e: Error) => fail(e.message),
      );
    } else if (fileUrl) native(fileUrl);
    else void stream(episode.stream ?? '', !episode.stream);

    const stop = () => {
      cancelled = true;
      off.abort();
      hls?.destroy();
      hlsRef.current = null;
      v.removeAttribute('src');
      v.load();
      closeLocal?.();
    };
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.id, src, fileUrl, started, attempt]);

  // Сервер озвучки молчит: через 8 секунд переходим на следующую. Если видео уже шло, не вмешиваемся.
  const canSwitch = !!onFail;
  useEffect(() => {
    if (!started || local || !canSwitch) return;
    const t = setTimeout(() => !alive.current && navigator.onLine && failRef.current?.(), START_MS);
    return () => clearTimeout(t);
  }, [started, local, canSwitch, episode.id, attempt]);

  // Выбранное качество держим жёстко: менять его может только зритель.
  const level = auto ? -1 : current?.level;
  useEffect(() => {
    const hls = hlsRef.current;
    if (!hls || level === undefined || !hls.levels.length) return;
    pin(hls, level);
    if (level < 0) hls.loadLevel = -1;
    else if (hls.loadLevel !== level || hls.autoLevelEnabled) hls.currentLevel = level;
  }, [level, sourceKey]);

  // Связь вернулась после ошибки: продолжаем с того же места.
  useEffect(() => {
    if (!error) return;
    const back = () => setAttempt((n) => n + 1);
    window.addEventListener('online', back);
    return () => window.removeEventListener('online', back);
  }, [error]);

  useEffect(() => {
    setLoop({});
    setOnline(false);
  }, [episode.id]);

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
    v.muted = muted;
    if (started) applyVolume(v, volume, open);
    v.defaultPlaybackRate = rate;
    v.playbackRate = rate;
  }, [volume, muted, rate, started, open]);
  useEffect(() => {
    const v = video.current!;
    return () => closeAudio(v);
  }, []);

  // Чёткость и увеличение: шейдер рисует поверх видео.
  const best = options[0]?.height ?? saved?.height ?? 0;
  const bigger = best ? UPSCALE.filter(([h]) => h > best) : [];
  const upscale = bigger.some(([h]) => h === settings.upscale) ? settings.upscale! : 0;
  const lensMode = upscale ? 'high' : sharp;
  useEffect(() => {
    if (lensMode === 'off' || !started || !open || !video.current || !lens.current) return;
    return startSharpen(video.current, lens.current, lensMode, upscale, () => {
      saveSettings({ sharp: 'off', upscale: 0 });
      setFlash('Чёткость на этом устройстве недоступна');
    });
  }, [lensMode, upscale, started, open]);

  // Подсветка вокруг плеера в режиме кинотеатра.
  const lit = theater && (settings.glow ?? true) && started;
  useEffect(() => {
    if (!lit) return;
    const t = setInterval(() => {
      const v = video.current;
      const c = glow.current;
      if (v && c && !v.paused && v.readyState >= 2 && !document.hidden) c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
    }, 150);
    return () => clearInterval(t);
  }, [lit]);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-theater', theater);
    if (theater && started) box.current?.scrollIntoView({ block: 'center' });
    return () => document.documentElement.removeAttribute('data-theater');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theater]);

  // Таймер сна.
  useEffect(() => {
    if (typeof sleep !== 'number') return;
    const t = setInterval(() => {
      if (Date.now() < sleep) return;
      setSleep(null);
      video.current?.pause();
      setFlash('Таймер сна: пауза');
    }, 1000);
    return () => clearInterval(t);
  }, [sleep]);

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
  const lower = !local && !auto && current ? options.find((o) => o.height < current.height) : undefined;
  const choose = (o: Option | 'auto') => saveSettings(o === 'auto' ? { quality: 'auto', upscale: 0, saver: false } : { ...(o.height > 480 && { saver: false }), quality: o.height, hfr: o.hfr, upscale: 0 });
  /** Увеличение берёт за основу лучшее, что есть у источника. */
  const enlarge = (h: number) => saveSettings({ upscale: h, ...(options[0] ? { quality: options[0].height, hfr: options[0].hfr } : {}) });
  const fps = useFps(video, started && !error);

  const say = (t: string) => {
    setFlash(t);
    poke();
  };
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 900);
    return () => clearTimeout(t);
  }, [flash]);

  const begin = () => {
    // Само нажатие разрешает айфону звук и запуск: поток подключится позже, уже без нажатия.
    if (!started) video.current?.load();
    setStarted(true);
  };
  const toggle = () => {
    const v = video.current;
    if (!started) return begin();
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
    const x = Math.min(open && !nativeHls ? 2 : 1, Math.max(0, Math.round(n * 100) / 100));
    setVolume(x);
    setMuted(x === 0);
    saveSettings({ volume: x, muted: x === 0 });
  };
  const toggleMute = () => {
    saveSettings({ muted: !muted });
    setMuted(!muted);
    if (muted && volume === 0) changeVolume(0.5);
  };
  // Весь экран. iPhone не умеет разворачивать страницу, поэтому там растягиваем плеер сами.
  const [real, setReal] = useState(false);
  const [pseudo, setPseudo] = useState(false);
  const [portrait, setPortrait] = useState(() => matchMedia('(orientation: portrait)').matches);
  const full = real || pseudo;
  const rotated = pseudo && portrait;
  useEffect(() => {
    const change = () => setReal(document.fullscreenElement === box.current && !!box.current);
    const turn = matchMedia('(orientation: portrait)');
    const turned = () => setPortrait(turn.matches);
    document.addEventListener('fullscreenchange', change);
    turn.addEventListener('change', turned);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      turn.removeEventListener('change', turned);
    };
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-pseudo', pseudo);
    return () => document.documentElement.removeAttribute('data-pseudo');
  }, [pseudo]);
  const fullscreen = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    const v = video.current as IosVideo | null;
    if (IPHONE && v?.webkitEnterFullscreen && v.readyState > 0) {
      try {
        return v.webkitEnterFullscreen();
      } catch {
        /* система не пустила: разворачиваем сами */
      }
    }
    if (pseudo || !box.current?.requestFullscreen) return setPseudo(!pseudo);
    try {
      await box.current.requestFullscreen();
    } catch {
      return setPseudo(true);
    }
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    await o.lock?.('landscape').catch(() => {});
  };
  const shot = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    try {
      c.toBlob((b) => {
        if (!b) return say('Снимок не получился');
        saveFile(b, `${titleOf(release)} — ${episode.ordinal} серия ${clock(v.currentTime).replaceAll(':', '-')}.png`);
        say('Кадр сохранён');
      }, 'image/png');
    } catch {
      say('Сервер видео не разрешает снимки');
    }
  };
  const reload = () => {
    setStarted(true);
    setAttempt((n) => n + 1);
    say('Поток перезагружен');
  };
  const markLoop = () => {
    const t = video.current?.currentTime ?? 0;
    if (loop.a === undefined || (loop.b === undefined && t <= loop.a + 0.5)) {
      setLoop({ a: t });
      say(`Начало повтора ${clock(t)}`);
    } else if (loop.b === undefined) {
      setLoop({ a: loop.a, b: t });
      seek(loop.a);
      say('Отрезок повторяется');
    } else {
      setLoop({});
      say('Повтор выключен');
    }
  };
  const changeRate = (x: number) => {
    setRate(x);
    saveSettings({ rate: x });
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
      ArrowLeft: () => shift(-10),
      ArrowRight: () => shift(10),
      KeyJ: () => shift(-10),
      KeyL: () => shift(10),
      KeyF: () => void fullscreen(),
      KeyM: toggleMute,
      KeyN: () => go(next),
      KeyP: () => go(prev),
      KeyS: shot,
      KeyT: () => saveSettings({ theater: !theater }),
      KeyI: () => saveSettings({ stats: !settings.stats }),
      KeyB: markLoop,
      KeyO: () => setMenu(!menu),
      Comma: () => e.shiftKey && changeRate(RATES[Math.max(0, RATES.indexOf(rate) - 1)] ?? 1),
      Period: () => e.shiftKey && changeRate(RATES[Math.min(RATES.length - 1, RATES.indexOf(rate) + 1)] ?? 1),
      Escape: () => (menu ? setMenu(false) : setPseudo(false)),
    };
    // Стрелки вверх/вниз прокручивают страницу, громкостью управляют только внутри плеера.
    if (box.current?.contains(t) || full) {
      act.ArrowUp = () => changeVolume(volume + 0.05);
      act.ArrowDown = () => changeVolume(volume - 0.05);
    }
    const digit = /^Digit(\d)$/.exec(e.code);
    if (digit) act[e.code] = () => seek((duration * Number(digit[1])) / 10);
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
  // Запоминаем при касании: у клика в Safari вид указателя не указан, и тап принимался за мышь.
  const finger = useRef(false);
  // В повёрнутом плеере (iPhone) координаты экрана и плеера не совпадают.
  const place = (e: { clientX: number; clientY: number }) => {
    if (rotated) return { x: e.clientY / innerHeight, y: 1 - e.clientX / innerWidth };
    const r = pic.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  // Вертикальный свайп на весь экран: слева яркость, справа громкость. Вне полного экрана свайп листает страницу.
  const swipe = useRef<{ x: number; y: number; from: number; on: boolean } | null>(null);
  const swiped = useRef(false);
  const swipeStart = (e: React.PointerEvent) => {
    swiped.current = false;
    if (e.pointerType !== 'touch' || !full || !started || !e.isPrimary) return;
    const p = place(e);
    swipe.current = { ...p, from: p.x < 0.5 ? brightness : volume, on: false };
  };
  const swipeMove = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (!s || !e.isPrimary) return;
    const p = place(e);
    const dy = s.y - p.y;
    if (!s.on && (Math.abs(dy) < 0.05 || Math.abs(dy) < Math.abs(p.x - s.x))) return;
    s.on = swiped.current = true;
    if (s.x < 0.5) {
      const b = Math.min(1.5, Math.max(0.3, s.from + dy * 1.2));
      setBrightness(b);
      say(`Яркость ${Math.round(b * 100)}%`);
    } else {
      // Громче 100% — только из меню: случайный свайп не должен оглушить.
      const n = Math.min(Math.max(1, s.from), Math.max(0, s.from + dy * 1.2));
      changeVolume(n);
      say(`Громкость ${Math.round(n * 100)}%`);
    }
  };
  const swipeEnd = () => (swipe.current = null);

  const surface = (e: React.MouseEvent) => {
    if (swiped.current) return void (swiped.current = false);
    if (menu) return setMenu(false);
    if (!started) return begin();
    const touch = finger.current;
    const now = Date.now();
    const double = now - tap.current.at < 300 && Math.abs(e.clientX - tap.current.x) < 60;
    tap.current = { at: double ? 0 : now, x: e.clientX };
    if (!touch) {
      toggle();
      if (double) void fullscreen();
      return;
    }
    const side = place(e).x;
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
  const show = active || paused || !started || !!error || menu;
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
    <div className="stage">
    {lit && !full && <canvas ref={glow} className="stage__glow" width={32} height={18} aria-hidden="true" />}
    <div
      ref={box}
      className={`player${show ? ' player--show' : ''}${pseudo ? ' player--pseudo' : ''}${rotated ? ' player--turn' : ''}${full ? ' player--full' : ''}`}
      onPointerMove={(e) => e.pointerType !== 'touch' && poke()}
      onPointerLeave={(e) => e.pointerType !== 'touch' && setActive(false)}
    >
      <div
        ref={pic}
        className={`player__pic${settings.fill ? ' player__pic--fill' : ''}`}
        style={brightness === 1 ? undefined : { filter: `brightness(${brightness})` }}
        onPointerDown={(e) => {
          finger.current = e.pointerType === 'touch';
          swipeStart(e);
        }}
        onPointerMove={swipeMove}
        onPointerUp={swipeEnd}
        onPointerCancel={swipeEnd}
      >
      <video
        ref={video}
        playsInline
        preload="none"
        onLoadedMetadata={() => (alive.current = true)}
        onClick={surface}
        onPlay={() => {
          setPaused(false);
          setEnded(false);
          wakeAudio(video.current!);
          poke();
        }}
        onPause={(e) => {
          setPaused(true);
          // При закрытии плеера браузер тоже шлёт «паузу»: это не решение зрителя.
          if (e.currentTarget.isConnected && e.currentTarget.src) spot = { ...spot, on: false };
          flush();
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
        onProgress={(e) => {
          const { buffered: b, currentTime } = e.currentTarget;
          let sum = 0;
          for (let i = 0; i < b.length; i++) {
            sum += b.end(i) - b.start(i);
            if (b.start(i) <= currentTime + 0.5 && b.end(i) >= currentTime) setBuffered(b.end(i));
          }
          if (fileUrl) meterFile(meter.current, sum);
        }}
        onTimeUpdate={(e) => {
          const { currentTime: t, duration: d } = e.currentTarget;
          if (loop.a !== undefined && loop.b !== undefined && (t >= loop.b || t < loop.a - 1)) e.currentTarget.currentTime = loop.a;
          // Первые секунды и сброс потока не должны затирать сохранённое место.
          if (t < 2 || !Number.isFinite(d) || last.current.episode.id !== episode.id) return setTime(t);
          setTime(t);
          last.current = { episode, t, d, dirty: true };
          spot = { release: release.id, ordinal: episode.ordinal, id: episode.id, t, on: !e.currentTarget.paused };
          if (Date.now() - savedAt.current > 5000) flush();
        }}
        onEnded={() => {
          flush(true);
          setEnded(true);
          if (sleep === 'end') setSleep(null);
          else if (autoNext) go(next);
        }}
      />
      {lensMode !== 'off' && open && <canvas ref={lens} key={`${lensMode}${upscale}`} className="player__lens" aria-hidden="true" />}
      </div>

      {!started && (
        <button className="player__start" onClick={begin} style={poster ? { backgroundImage: `url("${poster}")` } : undefined}>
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
      {started && !error && !menu && (
        <div className="player__mid">
          <button aria-label="Назад на 10 секунд" onClick={() => shift(-10)}>
            −10
          </button>
          <button className="player__toggle" aria-label={paused ? 'Смотреть' : 'Пауза'} style={waiting ? { visibility: 'hidden' } : undefined} onClick={toggle}>
            <Icon name={paused ? 'play' : 'pause'} size={34} />
          </button>
          <button aria-label="Вперёд на 10 секунд" onClick={() => shift(10)}>
            +10
          </button>
        </div>
      )}
      {started && waiting && !error && <div className="player__spin" role="status" aria-label="Загрузка видео" />}
      {slow && lower && !error && (
        <div className="player__slow">
          <p>Сервер отвечает медленно.</p>
          <button className="btn" onClick={() => choose(lower)}>
            Включить {lower.height}p
          </button>
        </div>
      )}
      {flash && <div className="player__flash">{flash}</div>}
      {error && (
        <div className="player__error" role="alert">
          <p>{error}</p>
          <div className="player__choices">
            <button className="btn btn--accent" onClick={() => setAttempt((n) => n + 1)}>
              Повторить
            </button>
            {hasLocal && (
              <button className="btn" onClick={() => setOnline(!online)}>
                {local ? 'Смотреть онлайн' : 'Открыть скачанную'}
              </button>
            )}
          </div>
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

      {ended && next && !inside(ending) && !error && (
        <button className="player__skip" onClick={() => go(next)}>
          Следующая серия
        </button>
      )}
      {settings.stats && started && (
        <PlayerStats
          video={video}
          meter={meter}
          upscale={upscale}
          fps={fps}
          hls={hlsRef}
          source={local ? 'Скачанная копия' : episode.direct ? 'MP4' : 'HLS'}
          onClose={() => saveSettings({ stats: false })}
        />
      )}

      {started && (
        <div className="player__bar">
          <div className="player__seek">
            <i className="player__buf" style={{ width: pct(buffered) }} />
            <i className="player__pos" style={{ width: pct(time) }} />
            {[opening, ending].map(
              (s, i) => s && duration > 0 && <i key={i} className="player__mark" style={{ left: pct(s.start), width: pct(s.stop - s.start) }} />,
            )}
            {duration > 0 && loop.a !== undefined && (
              <i className="player__loop" style={{ left: pct(loop.a), width: loop.b === undefined ? 3 : pct(loop.b - loop.a) }} />
            )}
            {duration > 0 && notes.map((n) => <i key={n.t} className="player__note" style={{ left: pct(n.t) }} />)}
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
            <button className="player__wide" aria-label="Предыдущая серия" disabled={!prev} onClick={() => go(prev)}>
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
                value={muted ? 0 : Math.min(1, volume)}
                onChange={(e) => changeVolume(+e.target.value)}
                aria-label="Громкость"
              />
            </div>
            <span className="player__time">
              {clock(time)} / {clock(duration)}
            </span>
            <span className="player__gap" />
            <select className="player__wide" aria-label="Скорость" value={rate} onChange={(e) => changeRate(+e.target.value)}>
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
            {options.length > 0 && (
              <select
                className="player__wide"
                aria-label="Качество"
                value={upscale ? `up${upscale}` : auto || !current ? 'auto' : optionId(current)}
                onChange={(e) => {
                  const up = /^up(\d+)$/.exec(e.target.value);
                  if (up) enlarge(Number(up[1]));
                  else choose(options.find((o) => optionId(o) === e.target.value) ?? 'auto');
                }}
              >
                {canAuto && <option value="auto">Авто</option>}
                {open && bigger.toReversed().map(([h, name]) => (
                  <option key={h} value={`up${h}`}>
                    {name} · апскейл
                  </option>
                ))}
                {options.map((o) => (
                  <option key={optionId(o)} value={optionId(o)}>
                    {optionName(o)}
                  </option>
                ))}
              </select>
            )}
            <button className="player__wide" aria-label="Режим кинотеатра" aria-pressed={theater} onClick={() => saveSettings({ theater: !theater })}>
              <Icon name="theater" />
            </button>
            {document.pictureInPictureEnabled && (
              <button className="player__pip" aria-label="Картинка в картинке" onClick={pip}>
                <Icon name="pip" />
              </button>
            )}
            <button aria-label="Настройки" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <Icon name="gear" />
            </button>
            <button aria-label="На весь экран" onClick={() => void fullscreen()}>
              <Icon name="full" />
            </button>
          </div>
        </div>
      )}
      {menu && (
        <PlayerMenu
          options={options}
          current={auto ? 'auto' : current}
          bigger={open ? bigger : []}
          upscale={upscale}
          onUpscale={enlarge}
          canAuto={canAuto}
          onQuality={choose}
          measured={fps}
          rate={rate}
          onRate={changeRate}
          volume={muted ? 0 : volume}
          onVolume={changeVolume}
          canProcess={open}
          canBoost={open && !nativeHls}
          brightness={brightness}
          onBrightness={setBrightness}
          sleep={sleep}
          onSleep={setSleep}
          loop={loop}
          onLoop={markLoop}
          episodeId={episode.id}
          now={() => video.current?.currentTime ?? 0}
          onSeek={seek}
          onShot={shot}
          onReload={reload}
          onPip={document.pictureInPictureEnabled ? pip : undefined}
          local={hasLocal ? local : undefined}
          onLocal={() => setOnline(!online)}
          onClose={() => setMenu(false)}
          list={list}
          episode={episode}
          onEpisode={go}
          voices={voices}
          voice={voice}
          onVoice={onVoice}
        />
      )}
    </div>
    </div>
    {hasLocal && (
      <p className="player__copy">
        <span className="tag tag--accent">{local ? 'Скачанная копия' : 'Онлайн'}</span>
        <button className="link" onClick={() => setOnline(!online)}>
          {local ? 'Смотреть онлайн' : 'Смотреть скачанную'}
        </button>
      </p>
    )}
    <div className="player__opts">
      <Switch label="Автопропуск опенинга и эндинга" on={autoSkip} onChange={(v) => saveSettings({ autoSkip: v })} />
      <Switch label="Автоследующая серия" on={autoNext} onChange={(v) => saveSettings({ autoNext: v })} />
    </div>
    </>
  );
}

export function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function saveFile(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name.replace(/[\\/:*?"<>|]+/g, ' ').trim();
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}

/** Сервер отвечает, но не разрешает обработку: обычный запрос проходит, а запрос CORS — нет. */
async function onlyCorsFails(url: string) {
  try {
    await fetch(url, { method: 'HEAD' });
    return false;
  } catch {
    return fetch(url, { method: 'HEAD', mode: 'no-cors' }).then(
      () => true,
      () => false,
    );
  }
}

/** Битрейт MP4 — по размеру файла, кодек — по его заголовку (читаем только первые килобайты). */
async function probeFile(url: string, v: HTMLVideoElement, m: Meter, signal: AbortSignal) {
  try {
    const r = await fetch(url, { signal });
    const size = Number(r.headers.get('content-length'));
    if (size && v.duration) m.bitrate = (size * 8) / v.duration;
    let seconds = 0;
    for (let i = 0; i < v.buffered.length; i++) seconds += v.buffered.end(i) - v.buffered.start(i);
    meterFile(m, seconds);
    const reader = r.body!.getReader();
    let head = '';
    while (head.length < 256_000) {
      const { done, value } = await reader.read();
      if (done) break;
      head += Array.from(value, (b) => String.fromCharCode(b)).join('');
      const box = /avc1|avc3|hvc1|hev1|av01|vp09/.exec(head.slice(head.indexOf('stsd')))?.[0];
      if (head.includes('stsd') && box) {
        m.codec = codecName(box) ?? undefined;
        break;
      }
    }
    await reader.cancel();
  } catch {
    /* статистика необязательна */
  }
}

/** Браузер не говорит, сколько скачал для MP4: считаем по приросту буфера и битрейту файла. */
function meterFile(m: Meter, seconds: number) {
  const now = performance.now();
  const grown = seconds - (m.seconds ?? 0);
  if (m.bitrate && grown > 0) {
    const bytes = (grown * m.bitrate) / 8;
    traffic.bytes += bytes;
    traffic.approx = true;
    if (m.at && now > m.at) m.speed = (bytes * 8000) / (now - m.at);
  }
  m.at = now;
  // До того как узнали битрейт, прирост копим.
  if (m.bitrate) m.seconds = seconds;
}
