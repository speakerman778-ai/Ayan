import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DownloadRow } from '../components/DownloadButton';
import { offlineUrl } from '../components/OfflineList';
import { Player } from '../components/Player';
import { releaseUrl } from '../components/ReleaseCard';
import { EmptyState } from '../components/States';
import { titleOf } from '../lib/api';
import { downloadsReady, useDownloads } from '../lib/downloads';
import { useTitle } from '../lib/hooks';

/** Скачанная серия. Ни одного запроса в сеть, пока зритель сам не переключится на онлайн. */
export default function OfflinePage() {
  const { id = '' } = useParams();
  const go = useNavigate();
  const all = useDownloads();
  const [ready, setReady] = useState(false);
  useEffect(() => void downloadsReady.then(() => setReady(true)), []);
  const d = all.find((x) => x.id === id);
  useTitle(d && `${titleOf(d.card)}, ${d.episode.ordinal} серия`);
  if (!d || d.status !== 'done') {
    if (!ready) return null;
    return (
      <EmptyState title="Этой серии нет среди скачанных">
        <Link className="btn btn--accent" to="/my?tab=offline">
          Открыть скачанные
        </Link>
      </EmptyState>
    );
  }
  const list = all.filter((x) => x.card.id === d.card.id && x.status === 'done').sort((a, b) => a.episode.ordinal - b.episode.ordinal);
  const i = list.indexOf(d);
  return (
    <div className="offline">
      <p>
        <Link className="link" to="/my?tab=offline">
          Все скачанные
        </Link>
      </p>
      <h1>{titleOf(d.card)}</h1>
      <p className="muted">{d.episode.ordinal} серия</p>
      <Player
        release={d.card}
        episode={d.episode}
        prev={list[i - 1]?.episode}
        next={list[i + 1]?.episode}
        onSelect={(e) => {
          const to = list.find((x) => x.id === e.id);
          if (to) void go(offlineUrl(to), { replace: true });
        }}
      />
      <DownloadRow d={d} />
      <p>
        <Link className="link" to={releaseUrl(d.card, d.episode.ordinal)}>
          Страница аниме (нужен интернет)
        </Link>
      </p>
    </div>
  );
}
