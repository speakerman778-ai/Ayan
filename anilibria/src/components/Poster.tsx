import { useState } from 'react';
import { picture, titleOf } from '../lib/api';
import type { Release } from '../lib/types';

/** Постер; если его нет или он не загрузился, показывает заглушку с названием. */
export function Poster({
  release,
  eager,
}: {
  release: Pick<Release, 'id' | 'name' | 'poster'>;
  eager?: boolean;
}) {
  const src = picture(release.poster, 'preview'); // thumbnail у постеров слишком мелкий, выходит мыло
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) {
    return (
      <div className="poster poster--empty" style={{ '--h': (release.id * 47) % 360 } as React.CSSProperties}>
        <span>{titleOf(release)}</span>
      </div>
    );
  }
  return (
    <div className="poster">
      <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(src)} />
    </div>
  );
}
