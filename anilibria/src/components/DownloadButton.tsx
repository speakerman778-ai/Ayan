import { useEffect, useRef, useState } from 'react';
import {
  downloadOptions, estimate, freeSpace, isStopped, isWaiting, megabytes, mp4Blob, pauseAll, pauseDownload, removeDownload, resumeAll, resumeDownload,
  startDownload, startSeason, useDownload, useDownloads, type Download,
} from '../lib/downloads';
import { titleOf } from '../lib/api';
import { getSettings, type Card } from '../lib/store';
import { optionId, optionName, pick, type Option } from '../lib/stream';
import type { Episode } from '../lib/types';
import { Icon } from './Icon';
import { saveFile } from './Player';

const share = (d: Download) => (d.status === 'done' ? 1 : d.segments?.length ? d.have / d.segments.length : d.total ? Math.min(1, d.bytes / d.total) : 0);
const STATUS = { queued: 'В очереди', active: 'Скачивается', paused: 'Пауза', error: 'Остановлено', done: 'Скачано' };

/** «Скачать» у серии: значок в списке или кнопка под плеером. Открывает окно с выбором качества. */
export function DownloadButton({ release, episode, compact }: { release: Card; episode: Episode; compact?: boolean }) {
  const d = useDownload(episode.id);
  const [open, setOpen] = useState(false);
  const pct = d && d.status !== 'done' ? `${Math.floor(share(d) * 100)}%` : null;
  const label = d ? `${STATUS[d.status]}${pct ? ` ${pct}` : ''}` : 'Скачать';
  return (
    <>
      {compact ? (
        <button className="ep__done" aria-pressed={d?.status === 'done'} aria-label={`${label}: серия ${episode.ordinal}`} title={label} onClick={() => setOpen(true)}>
          {pct ? <small>{pct}</small> : <Icon name="download" size={18} />}
        </button>
      ) : (
        <button className="btn" onClick={() => setOpen(true)}>
          <Icon name="download" size={18} /> {label}
        </button>
      )}
      {open && <DownloadDialog release={release} episode={episode} onClose={() => setOpen(false)} />}
    </>
  );
}

function DownloadDialog({ release, episode, onClose }: { release: Card; episode: Episode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const d = useDownload(episode.id);
  const [options, setOptions] = useState<Option[]>();
  const [sizes, setSizes] = useState<Record<string, number | null>>({});
  const [chosen, setChosen] = useState<string>();
  const [space, setSpace] = useState<{ free: number } | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    ref.current?.showModal();
    if (d) return;
    const ctrl = new AbortController();
    void freeSpace().then(setSpace);
    downloadOptions(episode, ctrl.signal).then(
      (list) => {
        if (ctrl.signal.aborted) return;
        const s = getSettings();
        const first = pick(list, typeof s.quality === 'number' ? s.quality : 720, s.hfr ?? false);
        setOptions(list);
        setChosen(first && optionId(first));
        for (const o of list) {
          estimate(o, episode.direct, ctrl.signal).then(
            (b) => setSizes((x) => ({ ...x, [optionId(o)]: b })),
            (e: Error) => !ctrl.signal.aborted && setError(e.message),
          );
        }
      },
      (e: Error) => !ctrl.signal.aborted && setError(e.message),
    );
    return () => ctrl.abort();
    // Окно создаётся заново на каждое открытие.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const o = options?.find((x) => optionId(x) === chosen);
  const size = chosen ? sizes[chosen] : undefined;
  const tight = !!size && !!space && size * 1.05 > space.free;

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="dialog__in">
        <header>
          <h2>{episode.ordinal} серия</h2>
          <button className="sheet__close" aria-label="Закрыть" onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        {d ? (
          <DownloadRow d={d} />
        ) : error ? (
          <p role="alert">{error}</p>
        ) : !options ? (
          <div className="skeleton dialog__wait" />
        ) : (
          <>
            <fieldset className="dialog__list">
              <legend>Качество и примерный размер</legend>
              {options.map((x) => {
                const id = optionId(x);
                const b = sizes[id];
                return (
                  <label key={id}>
                    <input type="radio" name="q" checked={id === chosen} onChange={() => setChosen(id)} />
                    <b>{x.height ? optionName(x) : 'Как на сервере'}</b>
                    <span>{b ? `${episode.direct ? '' : '≈ '}${megabytes(b)}` : b === null ? 'размер неизвестен' : 'считаем…'}</span>
                  </label>
                );
              })}
            </fieldset>
            <p className={tight ? 'dialog__warn' : 'muted'}>
              {tight ? 'Не хватает места: ' : ''}
              {space ? `свободно ${megabytes(space.free)}` : 'Браузер не сообщает, сколько места свободно.'}
            </p>
            <button className="btn btn--accent" disabled={!o || tight} onClick={() => o && void startDownload(release, episode, o, size ?? null)}>
              <Icon name="download" size={18} /> Скачать
            </button>
            <p className="muted">Серия сохранится в этом браузере. Пока идёт загрузка, сайт должен быть открыт.</p>
          </>
        )}
      </div>
    </dialog>
  );
}

/** «Скачать весь сезон»: серии встают в очередь и качаются по одной. */
export function SeasonButton({ release, episodes }: { release: Card; episodes: Episode[] }) {
  const [open, setOpen] = useState(false);
  const mine = useSeason(episodes);
  const done = mine.filter((d) => d.status === 'done').length;
  const all = done === episodes.length;
  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}>
        <Icon name={all ? 'check' : 'download'} size={18} /> {all ? 'Сезон скачан' : mine.length > 1 ? `Сезон: ${done} из ${episodes.length}` : 'Скачать весь сезон'}
      </button>
      {open && <SeasonDialog release={release} episodes={episodes} onClose={() => setOpen(false)} />}
    </>
  );
}

function useSeason(episodes: Episode[]) {
  const ids = new Set(episodes.map((e) => e.id));
  return useDownloads().filter((d) => ids.has(d.id));
}

/** Общие «Пауза» и «Продолжить» для нескольких серий. */
export function GroupButtons({ list }: { list: Download[] }) {
  const ids = list.map((d) => d.id);
  return (
    <>
      {list.some(isWaiting) && (
        <button className="btn" onClick={() => pauseAll(ids)}>
          <Icon name="pause" size={16} /> Остановить все
        </button>
      )}
      {list.some(isStopped) && (
        <button className="btn" onClick={() => resumeAll(ids)}>
          <Icon name="play" size={16} /> Продолжить все
        </button>
      )}
    </>
  );
}

function SeasonDialog({ release, episodes, onClose }: { release: Card; episodes: Episode[]; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const mine = useSeason(episodes);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(episodes.length - 1);
  const [options, setOptions] = useState<Option[]>();
  const [sizes, setSizes] = useState<Record<string, number | null>>({});
  const [chosen, setChosen] = useState<string>();
  const [space, setSpace] = useState<{ free: number } | null>(null);
  const [error, setError] = useState<string>();
  const [adding, setAdding] = useState(false);

  // Качества и размер берём у одной серии из середины: у первой и последней длина бывает особенной.
  const sample = episodes[Math.floor(episodes.length / 2)]!;
  useEffect(() => {
    ref.current?.showModal();
    const ctrl = new AbortController();
    void freeSpace().then(setSpace);
    downloadOptions(sample, ctrl.signal).then(
      (list) => {
        if (ctrl.signal.aborted) return;
        const s = getSettings();
        const first = pick(list, typeof s.quality === 'number' ? s.quality : 720, s.hfr ?? false);
        setOptions(list);
        setChosen(first && optionId(first));
        for (const o of list) {
          const put = (b: number | null) => setSizes((x) => ({ ...x, [optionId(o)]: b }));
          estimate(o, sample.direct, ctrl.signal).then(put, () => !ctrl.signal.aborted && put(null));
        }
      },
      (e: Error) => !ctrl.signal.aborted && setError(e.message),
    );
    return () => ctrl.abort();
    // Окно создаётся заново на каждое открытие.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const range = episodes.slice(from, to + 1);
  const have = new Set(mine.map((d) => d.id));
  const left = range.filter((e) => !have.has(e.id));
  const o = options?.find((x) => optionId(x) === chosen);
  const one = chosen ? sizes[chosen] : undefined;
  const tight = !!one && !!space && one * left.length * 1.05 > space.free;
  const done = mine.filter((d) => d.status === 'done').length;
  const start = async () => {
    if (!o) return;
    setAdding(true);
    setError(undefined);
    const failed = await startSeason(release, range, o.height, o.hfr);
    setAdding(false);
    if (failed.length) setError(`Не удалось добавить серии: ${failed.join(', ')}. Нажмите «Скачать» ещё раз.`);
  };
  const ends = (value: number, set: (n: number) => void, label: string, off: (i: number) => boolean) => (
    <select className="field" aria-label={label} value={value} onChange={(e) => set(Number(e.target.value))}>
      {episodes.map((e, i) => (
        <option key={e.id} value={i} disabled={off(i)}>
          {e.ordinal}
        </option>
      ))}
    </select>
  );

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="dialog__in">
        <header>
          <h2>Скачать сезон</h2>
          <button className="sheet__close" aria-label="Закрыть" onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        {mine.length > 0 && (
          <div className="dl">
            <p>
              <b>Скачано {done}</b> <span>из {episodes.length}</span>
            </p>
            <progress max={episodes.length} value={mine.reduce((a, d) => a + share(d), 0)} aria-label="Загрузка сезона" />
            <div className="dl__row">
              <GroupButtons list={mine} />
            </div>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        {!options ? (
          !error && <div className="skeleton dialog__wait" />
        ) : mine.length < episodes.length ? (
          <>
            <p className="dialog__range">
              Серии с {ends(from, setFrom, 'С какой серии', (i) => i > to)} по {ends(to, setTo, 'По какую серию', (i) => i < from)}
            </p>
            <fieldset className="dialog__list">
              <legend>Качество и размер за {left.length} сер.</legend>
              {options.map((x) => {
                const id = optionId(x);
                const b = sizes[id];
                return (
                  <label key={id}>
                    <input type="radio" name="sq" checked={id === chosen} onChange={() => setChosen(id)} />
                    <b>{x.height ? optionName(x) : 'Как на сервере'}</b>
                    <span>{b ? `≈ ${megabytes(b * left.length)}` : b === null ? 'размер неизвестен' : 'считаем…'}</span>
                  </label>
                );
              })}
            </fieldset>
            <p className={tight ? 'dialog__warn' : 'muted'}>
              {tight ? 'Не хватает места, возьмите меньше серий или качество ниже: ' : ''}
              {space ? `свободно ${megabytes(space.free)}` : 'Браузер не сообщает, сколько места свободно.'}
            </p>
            <button className="btn btn--accent" disabled={!o || tight || adding || !left.length} onClick={() => void start()}>
              <Icon name="download" size={18} /> {adding ? 'Добавляем…' : left.length ? `Скачать ${left.length} сер.` : 'Эти серии уже добавлены'}
            </button>
            <p className="muted">Серии качаются по одной и появляются в «Профиль → Скачанные». Сайт должен быть открыт, экран не блокируйте.</p>
          </>
        ) : null}
      </div>
    </dialog>
  );
}

/** Полоска загрузки с кнопками: в окне и в разделе «Скачанные». */
export function DownloadRow({ d }: { d: Download }) {
  const [busy, setBusy] = useState(false);
  const pct = Math.floor(share(d) * 100);
  const save = async () => {
    setBusy(true);
    try {
      saveFile(await mp4Blob(d.id), `${titleOf(d.card)} — ${d.episode.ordinal} серия.mp4`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="dl">
      <p>
        <b>{STATUS[d.status]}</b>{' '}
        <span>
          {[
            d.status !== 'done' && `${pct}%`,
            d.status === 'done' ? megabytes(d.bytes) : `${d.bytes ? megabytes(d.bytes) : '0 МБ'}${d.total ? ` из ${d.kind === 'hls' ? '≈ ' : ''}${megabytes(d.total)}` : ''}`,
            d.height > 0 && `${d.height}p`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </p>
      {d.status !== 'done' && <progress max={100} value={pct} aria-label="Загрузка серии" />}
      {d.error && <p className="dialog__warn">{d.error}</p>}
      <div className="dl__row">
        {(d.status === 'active' || d.status === 'queued') && (
          <button className="btn" onClick={() => pauseDownload(d.id)}>
            <Icon name="pause" size={16} /> Пауза
          </button>
        )}
        {(d.status === 'paused' || d.status === 'error') && (
          <button className="btn" onClick={() => resumeDownload(d.id)}>
            <Icon name="play" size={16} /> Продолжить
          </button>
        )}
        {d.status === 'done' && d.kind === 'mp4' && (
          <button className="btn" disabled={busy} onClick={() => void save()}>
            <Icon name="download" size={16} /> Сохранить файл на устройство
          </button>
        )}
        <button
          className="btn btn--ghost"
          onClick={() => (d.status !== 'done' || confirm(`Удалить скачанную ${d.episode.ordinal} серию?`)) && void removeDownload(d.id)}
        >
          <Icon name="trash" size={16} /> {d.status === 'done' ? 'Удалить' : 'Отменить'}
        </button>
      </div>
    </div>
  );
}
