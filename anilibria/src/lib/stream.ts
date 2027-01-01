import type { Level } from 'hls.js';
import type { Episode } from './types';

const HEIGHTS = [2160, 1440, 1080, 720, 480] as const;
// Примерные битрейты: нужны только режиму «Авто», пока не измерены настоящие.
const GUESS: Record<number, number> = { 2160: 16e6, 1440: 9e6, 1080: 5e6, 720: 2.5e6, 480: 1.2e6 };

/** Вариант качества. У MP4 это отдельный файл, у HLS — уровень манифеста. */
export interface Option {
  height: number;
  /** Поток заявлен как 50–60 кадров в секунду. */
  hfr: boolean;
  url?: string;
  level?: number;
}
export type Quality = number | 'auto';

export const optionId = (o: Option) => `${o.height}${o.hfr ? '@60' : ''}`;
export const optionName = (o: Option) =>
  `${o.height}p${o.height >= 2160 ? ' · 4K' : o.height >= 1440 ? ' · 2K' : ''}${o.hfr ? ' · 60 FPS' : ''}`;

/** До чего можно увеличить картинку, если такого качества у источника нет. */
export const UPSCALE: [height: number, name: string][] = [
  [1080, '1080p'],
  [1440, '2K'],
  [2160, '4K'],
];

/** Качества, известные ещё до загрузки: по отдельным ссылкам из API. */
export const fileOptions = (e: Episode): Option[] =>
  HEIGHTS.flatMap((height) => {
    const url = e[`hls_${height}`];
    return url ? [{ height, hfr: false, url }] : [];
  });

export const codecName = (c?: string | null): string | null => {
  if (!c) return null;
  if (/^av01/i.test(c)) return 'AV1';
  if (/^(hvc1|hev1|dvh)/i.test(c)) return 'HEVC';
  if (/^avc/i.test(c)) return 'H.264';
  if (/^vp0?9/i.test(c)) return 'VP9';
  return c;
};
const codecRank = (c?: string) => ({ AV1: 2, HEVC: 1 })[codecName(c) ?? ''] ?? 0;

/**
 * Уровни из манифеста, включая 1440p и 2160p. Неподдерживаемые кодеки hls.js уже убрал,
 * из одинаковых по размеру берём AV1, затем HEVC, затем больший битрейт.
 */
export function levelOptions(levels: Level[]): Option[] {
  const best = new Map<string, { o: Option; l: Level }>();
  levels.forEach((l, level) => {
    if (!l.height) return;
    const o: Option = { height: l.height, hfr: l.frameRate >= 48, level };
    const old = best.get(optionId(o));
    const rank = codecRank(l.videoCodec) - codecRank(old?.l.videoCodec);
    if (!old || rank > 0 || (rank === 0 && l.bitrate > old.l.bitrate)) best.set(optionId(o), { o, l });
  });
  return [...best.values()].map((x) => x.o).sort((a, b) => b.height - a.height || Number(b.hfr) - Number(a.hfr));
}

/** Сохранённый выбор, а если такого качества нет — ближайшее снизу. */
export function pick(list: Option[], want: number, hfr: boolean): Option | undefined {
  const height = (list.find((o) => o.height <= want) ?? list.at(-1))?.height;
  const same = list.filter((o) => o.height === height);
  return same.find((o) => o.hfr === hfr) ?? same[0];
}

/** AniLiberty отдаёт каждое качество отдельным плейлистом. Собираем из них один манифест с уровнями. */
export function masterPlaylist(list: Option[]): string {
  return [
    '#EXTM3U',
    ...list.flatMap((o) => [
      `#EXT-X-STREAM-INF:BANDWIDTH=${GUESS[o.height] ?? 2e6},RESOLUTION=${Math.round((o.height * 16) / 9)}x${o.height}`,
      new URL(o.url!, location.href).href,
    ]),
  ].join('\n');
}

export interface Segment {
  url: string;
  d: number;
  /** Разрыв потока перед сегментом. */
  cut?: boolean;
}
export interface MediaPlaylist {
  init?: string;
  segments: Segment[];
}

const attr = (line: string, name: string) => new RegExp(`[:,]${name}=(?:"([^"]*)"|([^,]*))`).exec(line)?.slice(1).find(Boolean);

/** Варианты главного манифеста или null, если это уже плейлист с сегментами. */
export function parseMaster(text: string, base: string): Option[] | null {
  if (!text.includes('#EXT-X-STREAM-INF')) return null;
  const lines = text.split(/\r?\n/);
  // Отдельная звуковая дорожка: склеить её с видео в браузере нельзя.
  if (lines.some((l) => l.startsWith('#EXT-X-MEDIA:') && attr(l, 'TYPE') === 'AUDIO' && attr(l, 'URI'))) {
    throw new Error('Этот поток хранит звук отдельно, скачать его нельзя.');
  }
  const list: Option[] = [];
  lines.forEach((l, i) => {
    if (!l.startsWith('#EXT-X-STREAM-INF')) return;
    const uri = lines.slice(i + 1).find((x) => x && !x.startsWith('#'));
    const height = Number(attr(l, 'RESOLUTION')?.split('x')[1]);
    const codec = attr(l, 'CODECS');
    const ok = !codec || !globalThis.MediaSource || MediaSource.isTypeSupported(`video/mp4; codecs="${codec}"`);
    if (uri && height && ok) list.push({ height, hfr: Number(attr(l, 'FRAME-RATE')) >= 48, url: new URL(uri, base).href });
  });
  const unique = new Map(list.map((o) => [optionId(o), o]));
  return [...unique.values()].sort((a, b) => b.height - a.height);
}

export function parseMedia(text: string, base: string): MediaPlaylist {
  if (!text.startsWith('#EXTM3U')) throw new Error('Сервер прислал не видеопоток.');
  if (!text.includes('#EXT-X-ENDLIST')) throw new Error('Это прямой эфир, скачать его нельзя.');
  if (/#EXT-X-KEY:(?!.*METHOD=NONE)/.test(text)) throw new Error('Поток зашифрован, скачать его нельзя.');
  if (text.includes('#EXT-X-BYTERANGE') || /#EXT-X-MAP:.*BYTERANGE/.test(text)) throw new Error('Формат этого потока не поддерживает скачивание.');
  const out: MediaPlaylist = { segments: [] };
  let d = 0;
  let cut = false;
  for (const raw of text.split('\n')) {
    const l = raw.trim();
    if (l.startsWith('#EXTINF:')) d = Number.parseFloat(l.slice(8));
    else if (l === '#EXT-X-DISCONTINUITY') cut = true;
    else if (l.startsWith('#EXT-X-MAP:')) out.init = new URL(attr(l, 'URI')!, base).href;
    else if (l && !l.startsWith('#')) {
      out.segments.push({ url: new URL(l, base).href, d, ...(cut ? { cut } : {}) });
      cut = false;
    }
  }
  if (!out.segments.length) throw new Error('В потоке нет видео.');
  return out;
}
