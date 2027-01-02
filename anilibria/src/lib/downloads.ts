import { useSyncExternalStore } from 'react';
import { picture, STATIC } from './api';
import type { Card } from './store';
import { fileOptions, parseMaster, parseMedia, pick, type Option, type Segment } from './stream';
import type { Episode } from './types';

/**
 * Скачанные серии. Видео лежит кусками (Blob) в IndexedDB: она, в отличие от Cache Storage и OPFS,
 * работает и без https. Загрузка идёт, пока открыт сайт; после закрытия её можно продолжить с того же места.
 */
export type DownloadStatus = 'queued' | 'active' | 'paused' | 'error' | 'done';
export interface Download {
  /** Совпадает с id серии: у серии одна скачанная копия. */
  id: string;
  card: Card;
  episode: Episode;
  kind: 'hls' | 'mp4';
  height: number;
  hfr: boolean;
  url: string;
  status: DownloadStatus;
  bytes: number;
  /** Полный размер; у HLS это оценка, пока всё не скачано. */
  total: number | null;
  /** Сколько кусков уже лежит в базе. */
  have: number;
  init?: string;
  segments?: Segment[];
  poster?: Blob;
  error?: string;
  at: number;
}

const PART = 4 * 1024 * 1024;
const WORKERS = 3;
const TRIES = 7;
const INIT = -1; // номер куска с заголовком fMP4

let dbPromise: Promise<IDBDatabase> | undefined;
function db() {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open('anipolka-offline', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('items', { keyPath: 'id' });
      r.result.createObjectStore('parts');
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }).catch((e) => {
    dbPromise = undefined;
    throw e;
  });
  return dbPromise;
}
const ask = <T,>(r: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
async function write(fn: (items: IDBObjectStore, parts: IDBObjectStore) => void) {
  const tx = (await db()).transaction(['items', 'parts'], 'readwrite');
  const end = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
  fn(tx.objectStore('items'), tx.objectStore('parts'));
  await end;
}
const partsOf = (id: string) => IDBKeyRange.bound([id, INIT], [id, Infinity]);

let list: Download[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const find = (id: string) => list.find((d) => d.id === id);
function patch(id: string, p: Partial<Download>) {
  list = list.map((d) => (d.id === id ? { ...d, ...p } : d));
  emit();
  return find(id);
}

export const downloadsReady: Promise<void> = (async () => {
  try {
    const saved = await ask<Download[]>((await db()).transaction('items').objectStore('items').getAll());
    // Вкладку закрыли посреди загрузки: сама она не возобновляется, только по кнопке.
    list = saved.map((d) => (d.status === 'active' || d.status === 'queued' ? { ...d, status: 'paused' as const } : d));
    emit();
  } catch {
    /* хранилище закрыто (частный режим): просто нет скачанных */
  }
})();

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
export const useDownloads = () => useSyncExternalStore(subscribe, () => list);
export const useDownload = (id: string) => useSyncExternalStore(subscribe, () => find(id));

/** Свободное место для сайта; null — браузер не говорит. */
export async function freeSpace(): Promise<{ free: number; used: number } | null> {
  const e = await navigator.storage?.estimate?.().catch(() => null);
  return e?.quota ? { free: Math.max(0, e.quota - (e.usage ?? 0)), used: e.usage ?? 0 } : null;
}

export const megabytes = (b: number) =>
  b >= 1e9 ? `${(b / 1e9).toFixed(1).replace('.', ',')} ГБ` : `${Math.max(1, Math.round(b / 1e6))} МБ`;

const SILENT = 'Серверы AniLiberty не отвечают. Выберите над плеером озвучку AnimeVost и скачайте серию там.';
/** fetch, который не висит вечно: сервер обязан начать отвечать за 15 секунд. */
async function request(url: string, signal?: AbortSignal) {
  const ctrl = new AbortController();
  const stop = () => ctrl.abort(signal?.reason);
  if (signal?.aborted) stop();
  signal?.addEventListener('abort', stop);
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new TypeError(SILENT);
  } finally {
    clearTimeout(timer);
  }
}

async function text(url: string, signal?: AbortSignal) {
  const r = await request(url, signal);
  if (!r.ok) throw new Error(`Сервер видео ответил ${r.status}.`);
  return { body: await r.text(), url: r.url };
}
async function sizeOf(url: string, signal?: AbortSignal): Promise<number | null> {
  try {
    const r = await fetch(url, { method: 'HEAD', signal });
    return (r.ok && Number(r.headers.get('content-length'))) || null;
  } catch {
    return null;
  }
}

/** Что можно скачать у серии. */
export async function downloadOptions(e: Episode, signal?: AbortSignal): Promise<Option[]> {
  if (!e.stream) return fileOptions(e);
  const single: Option[] = [{ height: 0, hfr: false, url: e.stream }];
  if (e.direct) return single;
  const r = await text(e.stream, signal);
  return parseMaster(r.body, r.url) ?? single;
}

/** Примерный размер: у MP4 точный, у HLS по трём сегментам из разных мест. */
export async function estimate(o: Option, direct: boolean | undefined, signal?: AbortSignal): Promise<number | null> {
  if (direct) return sizeOf(o.url!, signal);
  const r = await text(o.url!, signal);
  const { segments } = parseMedia(r.body, r.url);
  const n = segments.length;
  const probe = [...new Set([0.2, 0.5, 0.8].map((x) => Math.floor(n * x)))].map((i) => segments[i]!);
  const sizes = await Promise.all(probe.map((s) => sizeOf(s.url, signal)));
  let bytes = 0;
  let sec = 0;
  sizes.forEach((b, i) => {
    if (b) {
      bytes += b;
      sec += probe[i]!.d;
    }
  });
  return sec ? (bytes / sec) * segments.reduce((a, s) => a + s.d, 0) : null;
}

const running = new Map<string, AbortController>();

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => (clearTimeout(t), reject(signal.reason)), { once: true });
  });
class Final extends Error {}
/** Повторы с растущей паузой: 1, 2, 4, 8, 16, 30 с. Удачный кусок сбрасывает счётчик. */
async function retrying<T>(signal: AbortSignal, job: (ok: () => void) => Promise<T>, limit = () => TRIES): Promise<T> {
  let tries = 0;
  for (;;) {
    try {
      return await job(() => (tries = 0));
    } catch (e) {
      const full = e instanceof DOMException && e.name === 'QuotaExceededError';
      if (signal.aborted || full || e instanceof Final || ++tries >= limit()) throw e;
      await wait(Math.min(30_000, 1000 * 2 ** (tries - 1)), signal);
    }
  }
}
const check = (r: Response) => {
  if ([401, 403, 404, 410].includes(r.status)) throw new Final(`Файл на сервере больше недоступен (код ${r.status}).`);
  if (!r.ok) throw new Error(`Сервер видео ответил ${r.status}.`);
};

const save = (d: Download, n: number, blob: Blob) =>
  write((items, parts) => {
    parts.put(blob, [d.id, n]);
    items.put(d);
  });

async function runMp4(id: string, signal: AbortSignal) {
  let proxy = false;
  let whole = false; // докачка невозможна: качаем сначала, но уже сохранённое пропускаем
  await retrying(signal, async (ok) => {
    const d = find(id)!;
    const from = d.bytes;
    const headers: Record<string, string> = from && !whole ? { Range: `bytes=${from}-` } : {};
    const u = new URL(d.url);
    const spare = !STATIC && u.hostname === 'video.animetop.info' ? `/api/media/vost${u.pathname}` : null;
    let r: Response;
    try {
      r = await fetch(proxy ? spare! : d.url, { signal, headers });
    } catch (e) {
      // Браузер не пустил докачку напрямую: берём остаток через свой сервер или файл заново.
      if (from && !signal.aborted && navigator.onLine) {
        if (spare) proxy = !proxy;
        else whole = true;
      }
      throw e;
    }
    check(r);
    const partial = r.status === 206;
    let skip = partial ? 0 : from;
    const length = Number(r.headers.get('content-length')) || 0;
    const total = length ? (partial ? from : 0) + length : d.total;
    const reader = r.body!.getReader();
    let chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    const flush = async () => {
      if (!size) return;
      const now = find(id)!;
      const next = { ...now, bytes: now.bytes + size, have: now.have + 1, total };
      await save(next, now.have, new Blob(chunks));
      chunks = [];
      size = 0;
      patch(id, { bytes: next.bytes, have: next.have, total });
      ok();
    };
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const part = skip ? value.subarray(Math.min(skip, value.length)) : value;
        skip -= value.length - part.length;
        if (!part.length) continue;
        chunks.push(part);
        size += part.length;
        if (size >= PART) await flush();
      }
    } catch (e) {
      // Оборвалось посреди куска: сохраняем то, что успело прийти.
      if (find(id)) await flush();
      throw e;
    }
    await flush();
    if (total && find(id)!.bytes < total) throw new Error('Загрузка оборвалась.');
  });
}

async function runHls(id: string, signal: AbortSignal) {
  const first = () => (find(id)?.have ? TRIES : 2); // ещё ничего не пришло: не держим зрителя минуту на нуле
  let d = find(id)!;
  if (!d.segments) {
    const { init, segments } = await retrying(signal, async () => {
      const r = await text(d.url, signal);
      try {
        return parseMedia(r.body, r.url);
      } catch (e) {
        throw new Final((e as Error).message);
      }
    }, first);
    d = patch(id, { init, segments })!;
  }
  const keys = await ask((await db()).transaction('parts').objectStore('parts').getAllKeys(partsOf(id)));
  const stored = new Set(keys.map((k) => (k as [string, number])[1]));
  const todo = d.segments!.map((s, n) => ({ n, url: s.url })).filter((s) => !stored.has(s.n));
  if (d.init && !stored.has(INIT)) todo.unshift({ n: INIT, url: d.init });
  const seconds = d.segments!.reduce((a, s) => a + s.d, 0);
  let doneSec = d.segments!.reduce((a, s, n) => a + (stored.has(n) ? s.d : 0), 0);
  let chain = Promise.resolve(); // запись по одному: счётчики не разъедутся

  const worker = async () => {
    for (let job = todo.shift(); job; job = todo.shift()) {
      const { n, url } = job;
      const blob = await retrying(signal, async () => {
        const r = await request(url, signal);
        check(r);
        return r.blob();
      }, first);
      const put = chain.then(async () => {
        const now = find(id);
        if (!now || signal.aborted) return;
        doneSec += d.segments![n]?.d ?? 0;
        const bytes = now.bytes + blob.size;
        const next = { ...now, bytes, have: now.have + 1, total: doneSec ? (bytes / doneSec) * seconds : now.total };
        await save(next, n, blob);
        patch(id, { bytes, have: next.have, total: next.total });
      });
      chain = put.catch(() => {});
      await put;
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
}

async function run(id: string) {
  const ctrl = new AbortController();
  running.set(id, ctrl);
  const d = patch(id, { status: 'active', error: undefined })!;
  const settle = async (p: Partial<Download>) => {
    const now = find(id) && patch(id, p);
    if (now) await write((items) => void items.put(now)).catch(() => {});
  };
  try {
    await (d.kind === 'mp4' ? runMp4 : runHls)(id, ctrl.signal);
    if (!ctrl.signal.aborted) await settle({ status: 'done', total: find(id)!.bytes });
  } catch (e) {
    const aborted = ctrl.signal.aborted;
    ctrl.abort(); // остальные потоки этой же серии
    if (!aborted) {
      const err = e as Error;
      const error = err.name === 'QuotaExceededError' ? 'На устройстве не хватает места.' : err instanceof TypeError ? (d.kind === 'hls' && navigator.onLine ? SILENT : 'Нет связи с сервером видео.') : err.message;
      await settle({ status: 'error', error });
      // Места нет — остальные серии тоже не влезут.
      if (err.name === 'QuotaExceededError') pauseAll(list.map((x) => x.id));
    }
  } finally {
    running.delete(id);
    next();
  }
}
/** Качаем по одной серии, остальные ждут очереди. */
function next() {
  if (running.size) return;
  const d = list.filter((x) => x.status === 'queued').sort((a, b) => a.at - b.at)[0];
  void keepAwake(!!d);
  if (d) void run(d.id);
}

// Пока идёт загрузка, экран не гаснет: заблокированный телефон останавливает сайт.
let awake: WakeLockSentinel | null = null;
let wantAwake = false;
async function keepAwake(on: boolean) {
  wantAwake = on;
  try {
    if (!on) {
      await awake?.release();
      awake = null;
    } else if (!awake || awake.released) {
      awake = (await navigator.wakeLock?.request('screen')) ?? null;
      if (!wantAwake) await awake?.release();
    }
  } catch {
    /* браузер не умеет или экономит заряд */
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wantAwake) void keepAwake(true);
});

async function posterBlob(card: Card): Promise<Blob | undefined> {
  const p = card.poster;
  const url = picture(p, 'preview');
  if (!url) return;
  try {
    const r = await fetch(url);
    const b = await r.blob();
    return r.ok && b.type.startsWith('image/') ? b : undefined;
  } catch {
    return undefined; // чужой сервер картинок не разрешил копию
  }
}

export async function startDownload(card: Card, episode: Episode, o: Option, total: number | null) {
  if (find(episode.id)) return;
  const d: Download = {
    id: episode.id,
    card,
    episode,
    kind: episode.direct ? 'mp4' : 'hls',
    height: o.height,
    hfr: o.hfr,
    url: o.url!,
    status: 'queued',
    bytes: 0,
    total,
    have: 0,
    at: Date.now(),
  };
  list = [...list, d];
  emit();
  void navigator.storage?.persist?.().catch(() => {}); // просим браузер не чистить скачанное
  try {
    await write((items) => void items.put(d));
  } catch {
    patch(d.id, { status: 'error', error: 'Браузер не даёт хранить файлы (частный режим?).' });
    return;
  }
  void posterBlob(card).then((poster) => {
    const now = poster && patch(d.id, { poster });
    if (now) void write((items) => void items.put(now)).catch(() => {});
  });
  next();
}

export function pauseDownload(id: string) {
  running.get(id)?.abort();
  const d = patch(id, { status: 'paused' });
  if (d) void write((items) => void items.put(d)).catch(() => {});
}
export function resumeDownload(id: string) {
  if (running.has(id)) return void setTimeout(() => resumeDownload(id), 100); // прошлая попытка ещё закрывается
  patch(id, { status: 'queued', error: undefined });
  next();
}
export const isWaiting = (d: Download) => d.status === 'active' || d.status === 'queued';
export const isStopped = (d: Download) => d.status === 'paused' || d.status === 'error';
/** Сначала снимаем с очереди всех, потом обрываем текущую: иначе вместо неё начнётся следующая. */
export function pauseAll(ids: string[]) {
  const mine = list.filter((d) => ids.includes(d.id) && isWaiting(d)).sort((a, b) => Number(a.status === 'active') - Number(b.status === 'active'));
  for (const d of mine) pauseDownload(d.id);
}
export function resumeAll(ids: string[]) {
  for (const d of list.filter((x) => ids.includes(x.id) && isStopped(x)).sort((a, b) => a.at - b.at)) resumeDownload(d.id);
}

/** Ставит серии в очередь по порядку. Уже скачанные пропускает, остановленные продолжает. Возвращает номера, которые не удалось добавить. */
export async function startSeason(card: Card, episodes: Episode[], height: number, hfr: boolean): Promise<number[]> {
  resumeAll(episodes.map((e) => e.id));
  const failed: number[] = [];
  for (const e of episodes) {
    if (find(e.id)) continue;
    const o = await downloadOptions(e).then((l) => pick(l, height || 9999, hfr), () => undefined);
    if (o) await startDownload(card, e, o, null);
    else failed.push(e.ordinal);
  }
  return failed;
}

export async function removeDownload(id: string) {
  running.get(id)?.abort();
  list = list.filter((d) => d.id !== id);
  emit();
  await write((items, parts) => {
    items.delete(id);
    parts.delete(partsOf(id));
  });
}

const blobs = async (id: string) =>
  ask<Blob[]>((await db()).transaction('parts').objectStore('parts').getAll(partsOf(id)));

export async function mp4Blob(id: string) {
  return new Blob(await blobs(id), { type: 'video/mp4' });
}

/** Локальная копия для плеера. Сами данные остаются на диске, в память идут только ссылки на них. */
export async function openLocal(id: string): Promise<{ url: string; direct: boolean; close: () => void }> {
  await downloadsReady;
  const d = find(id);
  if (d?.status !== 'done') throw new Error('Серия ещё не скачана.');
  const urls: string[] = [];
  const link = (b: Blob) => {
    const u = URL.createObjectURL(b);
    urls.push(u);
    return u;
  };
  const close = () => urls.forEach((u) => URL.revokeObjectURL(u));
  if (d.kind === 'mp4') return { url: link(await mp4Blob(id)), direct: true, close };
  const parts = await blobs(id);
  const init = d.init ? parts.shift() : undefined;
  const segments = d.segments!;
  if (parts.length !== segments.length) throw new Error('Скачанная копия повреждена. Удалите её и скачайте заново.');
  const lines = [
    '#EXTM3U',
    '#EXT-X-VERSION:7',
    '#EXT-X-PLAYLIST-TYPE:VOD',
    `#EXT-X-TARGETDURATION:${Math.ceil(Math.max(...segments.map((s) => s.d)))}`,
    ...(init ? [`#EXT-X-MAP:URI="${link(init)}"`] : []),
    ...segments.flatMap((s, i) => [...(s.cut ? ['#EXT-X-DISCONTINUITY'] : []), `#EXTINF:${s.d},`, link(parts[i]!)]),
    '#EXT-X-ENDLIST',
  ];
  return { url: link(new Blob([lines.join('\n')], { type: 'application/vnd.apple.mpegurl' })), direct: false, close };
}
