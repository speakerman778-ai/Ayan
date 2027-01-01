import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { titleOf } from '../lib/api';
import type { Card } from '../lib/store';
import type { Watchable } from '../lib/types';
import { Poster } from './Poster';

export const releaseUrl = (r: Pick<Card, 'alias' | 'id' | 'shiki' | 'vost'>, ep?: number) =>
  `/${r.shiki ? `anime/${r.shiki}` : r.vost ? `vost/${r.vost}` : `release/${encodeURIComponent(r.alias || r.id)}`}${ep === undefined ? '' : `?ep=${ep}`}`;

interface Props {
  release: Card;
  badge?: ReactNode;
  note?: ReactNode;
  ep?: number;
  /** Доля просмотренного, 0–1. */
  watched?: number;
  action?: ReactNode;
  voices?: Watchable['voices'];
}

export function ReleaseCard({ release: r, badge, note, ep, watched, action, voices }: Props) {
  const facts = [r.year, r.type?.description, r.episodes_total ? `${r.episodes_total} эп.` : null].filter(Boolean);
  return (
    <article className="card">
      <Link to={releaseUrl(r, ep)} className="card__link">
        <div className="card__art">
          <Poster release={r} />
          {badge && <span className="tag tag--accent card__badge">{badge}</span>}
          {r.age_rating?.is_adult && <span className="tag card__age">18+</span>}
          {voices && (
            <span className="card__voices">
              {voices.map((v) => (
                <span className="tag" key={v.name}>
                  {v.name}
                  {v.episodes !== null && ` · ${v.episodes}`}
                </span>
              ))}
            </span>
          )}
          {watched !== undefined && (
            <span className="card__bar">
              <i style={{ width: `${Math.min(100, Math.max(3, watched * 100))}%` }} />
            </span>
          )}
        </div>
        <h3>{titleOf(r)}</h3>
        <p>{note ?? facts.join(' · ')}</p>
      </Link>
      {action}
    </article>
  );
}

export function CardSkeletons({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <div className="card" key={i} aria-hidden="true">
      <div className="poster skeleton" />
      <div className="skeleton line" />
      <div className="skeleton line line--short" />
    </div>
  ));
}
