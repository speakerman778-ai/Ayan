import { allOne } from '../lib/api';
import { useLoad } from '../lib/hooks';

const SHORT = 24;

/** Кто озвучивал и переводил: справочный список из общей базы. */
export function DubList({ dubs, subs }: { dubs: string[]; subs: string[] }) {
  if (!dubs.length && !subs.length) return null;
  return (
    <section className="related">
      <h2>Кто озвучивал</h2>
      <Names title="Озвучка" names={dubs} />
      <Names title="Субтитры" names={subs} />
    </section>
  );
}

function Names({ title, names }: { title: string; names: string[] }) {
  if (!names.length) return null;
  const line = names.slice(0, SHORT).join(', ');
  return (
    <div className="dubs">
      <b>
        {title} ({names.length}):
      </b>{' '}
      {names.length <= SHORT ? (
        line
      ) : (
        <details>
          <summary>{line}…</summary>
          {names.slice(SHORT).join(', ')}
        </details>
      )}
    </div>
  );
}

/** То же для релиза AniLiberty. Если база недоступна, блок просто не показываем. */
export function ReleaseDubs({ shiki }: { shiki: number }) {
  const { data } = useLoad(`all:${shiki}`, (s) => allOne(shiki, s));
  return data ? <DubList dubs={data.dubs} subs={data.subs} /> : null;
}
