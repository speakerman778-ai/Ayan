import { useEffect, useRef, useState } from 'react';
import {
  downloadOptions, estimate, freeSpace, megabytes, mp4Blob, pauseDownload, removeDownload, resumeDownload, startDownload, useDownload, type Download,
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
