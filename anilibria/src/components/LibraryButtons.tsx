import { toggleFavorite, toggleStatus, useLibrary, type Card } from '../lib/store';
import { Icon } from './Icon';

export function LibraryButtons({ release: r }: { release: Card }) {
  const saved = useLibrary()[r.id];
  return (
    <>
      <button className="btn" aria-pressed={!!saved?.favorite} onClick={() => toggleFavorite(r)}>
        <Icon name="heart" size={18} fill={saved?.favorite} /> {saved?.favorite ? 'В избранном' : 'В избранное'}
      </button>
      <button className="btn" aria-pressed={saved?.status === 'watching'} onClick={() => toggleStatus(r, 'watching')}>
        Смотрю
      </button>
      <button className="btn" aria-pressed={saved?.status === 'planned'} onClick={() => toggleStatus(r, 'planned')}>
        {saved?.status === 'planned' ? 'В планах' : 'В планы'}
      </button>
      <button className="btn" aria-pressed={saved?.status === 'done'} onClick={() => toggleStatus(r, 'done')}>
        Просмотрено
      </button>
    </>
  );
}
