import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { titleOf } from '../lib/api';
import { freeSpace, megabytes, removeDownload, useDownloads, type Download } from '../lib/downloads';
import { DownloadRow, GroupButtons } from './DownloadButton';
import { Icon } from './Icon';
import { releaseUrl } from './ReleaseCard';
import { EmptyState } from './States';

export const offlineUrl = (d: Download) => `/offline/${encodeURIComponent(d.id)}`;

/** «Профиль → Скачанные». Берёт всё из памяти устройства, интернет не нужен. */
export function OfflineList() {
  const all = useDownloads();
  const [space, setSpace] = useState<{ free: number; used: number } | null>(null);
  const done = all.filter((d) => d.status === 'done').length;
  useEffect(() => void freeSpace().then(setSpace), [all.length, done]);
  const groups = useMemo(() => {
    const m = new Map<number, Download[]>();
    for (const d of all) m.set(d.card.id, [...(m.get(d.card.id) ?? []), d]);
    return [...m.values()].map((l) => l.toSorted((a, b) => a.episode.ordinal - b.episode.ordinal));
  }, [all]);

  if (!all.length) {
    return (
      <EmptyState title="Скачанных серий пока нет">
        <p>Нажмите «Скачать» у любой серии, и она откроется здесь даже без интернета.</p>
      </EmptyState>
    );
  }
  return (
    <>
      <p className="lead">
        Занято {megabytes(all.reduce((a, d) => a + d.bytes, 0))}
        {space && `, свободно ${megabytes(space.free)}`}. Серии лежат в этом браузере: если очистить его данные, они пропадут.
      </p>
      {groups.map((list) => (
        <section className="off" key={list[0]!.card.id}>
          <Cover d={list.find((x) => x.poster) ?? list[0]!} />
          <div>
            <h2>
              <Link to={releaseUrl(list[0]!.card)}>{titleOf(list[0]!.card)}</Link>
            </h2>
            <p className="muted">
              {megabytes(list.reduce((a, d) => a + d.bytes, 0))}{' '}
              <button
                className="link"
                onClick={() => confirm(`Удалить все скачанные серии «${titleOf(list[0]!.card)}»?`) && list.forEach((d) => void removeDownload(d.id))}
              >
                Удалить всё
              </button>
            </p>
            {list.length > 1 && (
              <div className="dl__row">
                <GroupButtons list={list} />
              </div>
            )}
            <ul>
              {list.map((d) => (
                <li key={d.id}>
                  {d.status === 'done' ? (
                    <Link className="off__play" to={offlineUrl(d)}>
                      <Icon name="play" size={18} /> {d.episode.ordinal} серия
                    </Link>
                  ) : (
                    <span className="off__play">{d.episode.ordinal} серия</span>
                  )}
                  <DownloadRow d={d} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}

function Cover({ d }: { d: Download }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!d.poster) return setUrl(undefined);
    const u = URL.createObjectURL(d.poster);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [d.poster]);
  return <div className="poster off__art">{url && <img src={url} alt="" />}</div>;
}
