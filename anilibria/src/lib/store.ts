import { useSyncExternalStore } from 'react';
import type { Sharpness } from './sharpen';
import type { Quality } from './stream';
import type { Episode, Release } from './types';

/** Значение в localStorage с подпиской; переживает битые данные и запрет на запись. */
function createStore<T extends object>(key: string, empty: T) {
  const parse = (raw: string | null): T => {
    try {
      const v: unknown = raw ? JSON.parse(raw) : null;
      return v && typeof v === 'object' && Array.isArray(v) === Array.isArray(empty) ? (v as T) : empty;
    } catch {
      return empty;
    }
  };
  let value = empty;
  try {
    value = parse(localStorage.getItem(key));
  } catch {
    /* хранилище закрыто: работаем в памяти до перезагрузки */
  }
  const subs = new Set<() => void>();
  const emit = () => subs.forEach((f) => f());
  window.addEventListener('storage', (e) => {
    if (e.key !== key && e.key !== null) return;
    value = parse(e.key === null ? null : e.newValue);
    emit();
  });
  return {
    get: () => value,
    set(next: T) {
      value = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* нет места или режим инкогнито */
      }
      emit();
    },
    subscribe(f: () => void) {
      subs.add(f);
      return () => void subs.delete(f);
    },
  };
}

/** Из релиза храним только то, что нужно карточке. */
export type Card = Pick<
  Release,
  'id' | 'alias' | 'name' | 'type' | 'year' | 'poster' | 'is_ongoing' | 'age_rating' | 'episodes_total'
> & { /** Номер в общей базе, если релиза нет в AniLiberty. */ shiki?: number; /** Номер в AnimeVost, если тайтл есть только там. */ vost?: number };
const toCard = (r: Card): Card => ({
  ...(r.shiki ? { shiki: r.shiki } : {}),
  ...(r.vost ? { vost: r.vost } : {}),
  id: r.id,
  alias: r.alias,
  name: r.name,
  type: r.type,
  year: r.year,
  poster: r.poster,
  is_ongoing: r.is_ongoing,
  age_rating: r.age_rating,
  episodes_total: r.episodes_total,
});

export type LibraryStatus = 'watching' | 'planned' | 'done';
export interface LibraryEntry {
  card: Card;
  favorite: boolean;
  status: LibraryStatus | null;
  at: number;
}
export interface HistoryEntry {
  card: Card;
  episodeId: string;
  ordinal: number;
  time: number;
  duration: number;
  at: number;
}
export interface Progress {
  t: number;
  d: number;
  done: boolean;
}

const library = createStore<Record<string, LibraryEntry>>('anipolka:library', {});
const history = createStore<HistoryEntry[]>('anipolka:history', []);
const progress = createStore<Record<string, Progress>>('anipolka:progress', {});
const settings = createStore<Settings>('anipolka:player', {});

export interface Settings {
  /** Высота кадра или «Авто». Меняется только рукой зрителя. */
  quality?: Quality;
  /** Предпочитать 60 кадров в секунду, если такой поток есть. */
  hfr?: boolean;
  sharp?: Sharpness;
  /** До какой высоты увеличивать картинку на устройстве; 0 — как в источнике. */
  upscale?: number;
  fill?: boolean;
  theater?: boolean;
  glow?: boolean;
  stats?: boolean;
  volume?: number;
  muted?: boolean;
  rate?: number;
  /** Дизайн сайта, см. look.ts. */
  theme?: string;
  /** Цвет «Сакуры». */
  tint?: string;
  /** Сколько аниме в ряд на телефоне. */
  cols?: number;
  /** Экономия трафика: 480p и без превью серий. */
  saver?: boolean;
  autoSkip?: boolean;
  autoNext?: boolean;
}

/** Заметка к моменту серии. */
export interface Note {
  t: number;
  text: string;
}
const notes = createStore<Record<string, Note[]>>('anipolka:notes', {});
const NO_NOTES: Note[] = [];
export const useNotes = (episodeId: string) => useSyncExternalStore(notes.subscribe, () => notes.get()[episodeId] ?? NO_NOTES);
export function setNotes(episodeId: string, next: Note[]) {
  const all = { ...notes.get() };
  if (next.length) all[episodeId] = next.toSorted((a, b) => a.t - b.t);
  else delete all[episodeId];
  notes.set(all);
}

export const useLibrary = () => useSyncExternalStore(library.subscribe, library.get);
export const useHistory = () => useSyncExternalStore(history.subscribe, history.get);
export const useProgress = () => useSyncExternalStore(progress.subscribe, progress.get);
export const useSettings = () => useSyncExternalStore(settings.subscribe, settings.get);
export const getSettings = settings.get;
export const saveSettings = (patch: Settings) => settings.set({ ...settings.get(), ...patch });
export const getProgress = (episodeId: string): Progress | undefined => progress.get()[episodeId];

function updateLibrary(r: Card, patch: Partial<LibraryEntry>) {
  const all = { ...library.get() };
  const next = { favorite: false, status: null, ...all[r.id], ...patch, card: toCard(r), at: Date.now() };
  if (next.favorite || next.status) all[r.id] = next;
  else delete all[r.id];
  library.set(all);
}
export const toggleFavorite = (r: Card) => updateLibrary(r, { favorite: !library.get()[r.id]?.favorite });
export const toggleStatus = (r: Card, s: LibraryStatus) =>
  updateLibrary(r, { status: library.get()[r.id]?.status === s ? null : s });

const HISTORY_LIMIT = 300;

export function saveProgress(r: Card, e: Episode, t: number, d: number, done: boolean) {
  progress.set({ ...progress.get(), [e.id]: { t: Math.floor(t), d: Math.floor(d), done } });
  const entry = { card: toCard(r), episodeId: e.id, ordinal: e.ordinal, time: t, duration: d, at: Date.now() };
  history.set([entry, ...history.get().filter((h) => h.card.id !== r.id)].slice(0, HISTORY_LIMIT));
}

export function setWatched(e: Episode, done: boolean) {
  const all = { ...progress.get() };
  if (done) all[e.id] = { t: 0, d: e.duration || 0, done: true };
  else delete all[e.id];
  progress.set(all);
}
export const removeFromHistory = (id: number) => history.set(history.get().filter((h) => h.card.id !== id));
export const clearHistory = () => history.set([]);
