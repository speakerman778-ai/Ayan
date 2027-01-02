// «Можно смотреть»: всё, у чего есть серии в AniLiberty или AnimeVost, одним списком без повторов.
// Shikimori только дополняет карточки: номер, оценка, популярность, постер (links.json).
import { parseTitle, vostFor, vostIndex, vostRelease, warmVost } from './animevost.js';
import links from './links.json' with { type: 'json' };
import { normal } from './match.js';
import { allAnime, libertyHit, libertyItems } from './shikimori.js';
import { cached, getJson } from './upstream.js';

const LIMIT = 50;
const TYPES = [
  ['tv', 'ТВ', /^(tv|тв)$/i],
  ['movie', 'Фильм', /movie|полнометраж/i],
  ['short', 'Короткий метр', /короткометраж/i],
  ['ova', 'OVA', /ova|oad/i],
  ['ona', 'ONA', /ona|web/i],
  ['special', 'Спешл', /special|спэшл|спешл/i],
];
const typeOf = (t) => TYPES.find(([, , re]) => re.test(t ?? '')) ?? [null, t ?? null];

// В AnimeVost жанры набраны вручную: сводим к написанию AniLiberty.
const GENRES = {
  сёнэн: 'Сёнен', сенен: 'Сёнен', сенэн: 'Сёнен', сёдзё: 'Сёдзе', седзе: 'Сёдзе', 'сёдзё-ай': 'Сёдзе-ай', 'сёнэн-ай': 'Сёнен-ай',
  музыкальный: 'Музыка', музыкальное: 'Музыка', история: 'Исторический', приключение: 'Приключения', романитка: 'Романтика',
  повседневость: 'Повседневность', роматика: 'Романтика',
};
const genreOf = (g) => GENRES[g.toLowerCase()] ?? g[0].toUpperCase() + g.slice(1);

/** «1-10 из 12+» → 10: столько серий можно включить сейчас. */
const ready = (progress) => Number(/^(?:\d+\s*-\s*)?(\d+)/.exec(progress ?? '')?.[1]) || null;
/** Дата появления видна в адресе постера. */
const addedAt = (poster) => Number(/\/(\d{10})_/.exec(poster ?? '')?.[1]) * 1000 || 0;
const posterOf = (shiki, hash) => `https://img.shikiimg.com/uploads/poster/animes/${shiki}/main-${hash}.webp`;
const text = (names) => ` ${names.filter(Boolean).map(normal).join(' | ')}`;

function fromLiberty(r, aired) {
  const [shiki, score, rank] = links.liberty[r.id] ?? [];
  const [type, kind] = typeOf(r.type);
  return {
    card: {
      id: r.id,
      alias: r.alias,
      name: { main: r.russian || r.names[0] || null, english: r.names[0] ?? null, alternative: r.names[1] ?? null },
      type: { value: type, description: kind },
      year: r.year ?? null,
      poster: r.poster ? { preview: r.poster } : null,
      is_ongoing: r.ongoing,
      age_rating: r.adult ? { label: '18+', is_adult: true } : null,
      episodes_total: r.episodes ?? null,
      score: score ?? r.score ?? null,
      // У выходящего тайтла точное число знает только расписание; если его там нет, число не выдумываем.
      voices: [{ name: 'AniLiberty', episodes: r.ongoing ? (aired.get(r.id) ?? null) : (r.episodes ?? null) }],
    },
    linked: shiki,
    shiki: shiki ?? r.shiki,
    rank: rank ?? 1e6,
    added: r.added ?? 0,
    genres: r.genres ?? [],
    find: text([r.russian, ...r.names]),
  };
}

function fromVost(c) {
  const [shiki, score, rank, hash, known] = links.vost[c.id] ?? [];
  const t = parseTitle(c.title);
  const [type, kind] = typeOf(c.type);
  return {
    card: {
      id: shiki ? -shiki : -(1e9 + c.id),
      ...(shiki ? { shiki } : { vost: c.id }),
      alias: '',
      // Название из Shikimori привычнее: «Атака титанов», а не «Вторжение Гигантов». Поиск знает оба.
      name: { main: known || t.russian, english: t.romaji || null, alternative: known && known !== t.russian ? t.russian : null },
      type: { value: type, description: kind },
      year: c.year,
      poster: hash ? { preview: posterOf(shiki, hash) } : c.poster ? { preview: c.poster } : null,
      is_ongoing: !t.episodes || (ready(t.progress) ?? 0) < t.episodes,
      age_rating: null,
      episodes_total: c.episodes,
      score: score ?? null,
      voices: [{ name: 'AnimeVost', episodes: ready(t.progress) }],
    },
    shiki,
    rank: rank ?? 1e6,
    added: addedAt(c.poster),
    genres: [...new Set((c.genres ?? []).flatMap((g) => g.split('. ')).map(genreOf))],
    vost: c.id,
    find: text([known, t.russian, t.romaji]),
  };
}

/** Сколько серий выходящих тайтлов уже есть в AniLiberty. */
async function airedNow() {
  const r = await getJson('/api/v1/anime/schedule/week');
  return new Map(JSON.parse(r.body).map((i) => [i.release.id, i.published_release_episode?.ordinal ?? (i.next_release_episode_number ?? 0) - 1]).filter(([, n]) => n > 0));
}

/** В базе AniLiberty встречается чужой номер Shikimori (фильм 2017 года с номером сериала), а OVA часто зовётся как сериал. */
function differs(a, b) {
  if (a.year && b.year && Math.abs(a.year - b.year) > 1) return true;
  const [ours, theirs] = [a.voices[0].episodes, b.voices[0].episodes];
  return ours > 5 && !b.is_ongoing && theirs !== null && theirs * 2 <= ours;
}

const collect = () =>
  cached('watch', 10 * 60_000, async () => {
    const [liberty, aired, hit] = await Promise.all([
      libertyItems().catch(() => null),
      Promise.race([airedNow(), new Promise((r) => setTimeout(r, 4000, new Map()))]).catch(() => new Map()),
      libertyHit().catch(() => () => null),
      warmVost(),
    ]);
    const vost = vostIndex();
    if (!liberty && !vost.length) throw new Error('Не отвечают ни AniLiberty, ни AnimeVost');
    const byId = new Map();
    const byShiki = new Map();
    const byTitle = new Map();
    const titleKey = ({ card: c }) => `${normal(c.name.main)}|${c.year}|${c.type.value}`;
    const items = [];
    for (const r of liberty ?? []) {
      const item = fromLiberty(r, aired);
      items.push(item);
      byId.set(r.id, item);
      byTitle.set(titleKey(item), item);
      if (item.shiki) byShiki.set(Number(item.shiki), item);
    }
    for (const c of vost) {
      const item = fromVost(c);
      const same = [item.shiki && byShiki.get(item.shiki), byId.get(hit(c)?.id), byTitle.get(titleKey(item))].find((x) => x && !differs(x.card, item.card));
      if (same && !same.card.voices.some((v) => v.name === 'AnimeVost')) {
        same.card.voices.push(...item.card.voices);
        same.find += item.find;
        same.vost = c.id;
        if (same.card.poster && item.card.poster) same.card.poster = { ...same.card.poster, spare: item.card.poster.preview };
        same.genres = [...new Set([...same.genres, ...item.genres])];
        if (item.rank < same.rank) same.rank = item.rank;
      } else if (!same) items.push(item);
    }
    const missing = [!liberty && 'AniLiberty', !vost.length && 'AnimeVost'].filter(Boolean);
    return { items, missing, byId };
  });

const SORTS = {
  popular: (a, b) => a.rank - b.rank || b.added - a.added,
  ranked: (a, b) => (b.card.score ?? 0) - (a.card.score ?? 0) || a.rank - b.rank,
  added: (a, b) => b.added - a.added,
  year: (a, b) => (b.card.year ?? 0) - (a.card.year ?? 0) || a.rank - b.rank,
  name: (a, b) => collator.compare(a.card.name.main ?? '', b.card.name.main ?? ''),
};
const collator = new Intl.Collator('ru', { numeric: true, ignorePunctuation: true });
const list = (v) => String(v ?? '').split(',').filter(Boolean);

export async function watchList(q) {
  const { items, missing } = await collect();
  const query = normal(String(q.q ?? '').slice(0, 100));
  const [types, genres, voices] = [list(q.types), list(q.genres), list(q.voices)];
  const max = Number(q.max) || 0;
  const [from, to] = [Number(q.from) || 0, Number(q.to) || 9999];
  let found = items.filter(
    ({ card: c, genres: g }) =>
      (!types.length || types.includes(c.type.value)) &&
      genres.every((x) => g.includes(x)) &&
      (!voices.length || voices.every((v) => c.voices.some((x) => x.name === v))) &&
      (!max || (c.episodes_total > 0 && c.episodes_total <= max)) &&
      (!q.status || (q.status === 'ongoing') === !!c.is_ongoing) &&
      ((!q.from && !q.to) || (c.year >= from && c.year <= to)),
  );
  let sort = SORTS[q.sort] ?? SORTS.popular;
  if (query) {
    const words = query.split(' ');
    // Shikimori знает синонимы («SNK», «Attack on Titan»), которых нет в самих источниках.
    const known = await allAnime({ q: q.q }).then((p) => p.data, () => []);
    const shiki = new Map(known.map((a, i) => [a.shiki, i]));
    const release = new Map(known.flatMap((a, i) => (a.release ? [[a.release.id, i]] : [])));
    const score = new Map();
    found = found.filter((it) => {
      const direct = words.every((w) => it.find.includes(` ${w}`)) ? 1 : words.every((w) => it.find.includes(w)) ? 2 : 0;
      const place = shiki.get(Number(it.shiki)) ?? release.get(it.card.id);
      if (!direct && place === undefined) return false;
      score.set(it, direct ? (it.find.includes(` ${query} |`) || it.find.endsWith(` ${query}`) ? 0 : direct) : 3 + place / 100);
      return true;
    });
    if (!SORTS[q.sort]) sort = (a, b) => score.get(a) - score.get(b) || SORTS.popular(a, b);
  }
  found.sort(sort);
  const page = Math.max(1, Number.parseInt(q.page, 10) || 1);
  return {
    data: found.slice((page - 1) * LIMIT, page * LIMIT).map((i) => i.card),
    missing,
    meta: { pagination: { total: found.length, current_page: page, total_pages: Math.max(1, Math.ceil(found.length / LIMIT)) } },
  };
}

/** Случайное хорошее аниме: оценка от 7. skip — то, что зритель уже смотрел или только что видел. */
export async function watchRandom(q) {
  const { items } = await collect();
  const [genres, skip] = [list(q.genres), new Set(list(q.skip).map(Number))];
  const fit = items.filter(({ card: c, genres: g }) => c.score >= 7 && c.type.value !== 'short' && genres.every((x) => g.includes(x)));
  const fresh = fit.filter((i) => !skip.has(i.card.id));
  const from = fresh.length ? fresh : fit;
  return { data: from[Math.floor(Math.random() * from.length)]?.card ?? null };
}

/** Первые слова названия: по ним узнаём сезоны и фильмы одной истории. */
const story = (c) => [c.name.main, c.name.english].filter(Boolean).map((n) => normal(String(n).split(/[:.(]/)[0]).replace(/ (?:\d+|[ivx]+|тв|tv|ова|ova|фильм|movie)\b.*$/, '')).filter((n) => n.length > 2);
const sameStory = (a, b) => a.some((x) => b.some((y) => x === y || x.startsWith(`${y} `) || y.startsWith(`${x} `)));

/** Похожее: общие жанры, причём редкий жанр значит больше частого; затем оценка, формат и год. Своя франшиза не считается. */
export async function watchSimilar(q) {
  const { items, byId } = await collect();
  const me = byId.get(Number(q.release)) ?? items.find((i) => (q.shiki && Number(i.shiki) === Number(q.shiki)) || (q.vost && i.vost === Number(q.vost)));
  if (!me?.genres.length) return { data: [] };
  const count = new Map();
  for (const i of items) for (const g of i.genres) count.set(g, (count.get(g) ?? 0) + 1);
  const weight = (g) => Math.sqrt(Math.log(items.length / count.get(g)));
  const sum = (l) => l.reduce((a, g) => a + weight(g), 0);
  const near = items
    .filter((i) => i !== me && i.genres.length && i.card.type.value !== 'short')
    .map((i) => {
      const both = sum(i.genres.filter((g) => me.genres.includes(g)));
      const all = sum([...new Set([...i.genres, ...me.genres])]);
      const c = i.card;
      const years = Math.abs((c.year ?? 2000) - (me.card.year ?? 2000));
      return { i, s: both / all + ((c.score ?? 5.5) - 6) * 0.13 + (c.type.value === me.card.type.value ? 0.1 : 0) - Math.min(years, 20) * 0.006 - Math.min(i.rank, 3000) / 9000 };
    })
    .sort((a, b) => b.s - a.s);
  const seen = [story(me.card)];
  const data = [];
  for (const { i } of near) {
    const s = story(i.card);
    if (seen.some((x) => sameStory(x, s))) continue;
    seen.push(s);
    if (data.push(i.card) === 12) break;
  }
  return { data };
}

/** Карточка релиза AniLiberty из указателя: нужна, когда сама AniLiberty не отвечает. */
export async function watchOne(key) {
  const { items, byId } = await collect();
  return (byId.get(Number(key)) ?? items.find((i) => i.card.alias && i.card.alias === key))?.card ?? null;
}

export async function watchFilters() {
  const { items } = await collect();
  const count = new Map();
  for (const i of items) for (const g of i.genres) count.set(g, (count.get(g) ?? 0) + 1);
  const used = new Set(items.map((i) => i.card.type.value));
  return {
    genres: [...count].filter(([, n]) => n >= 5).map(([g]) => ({ id: g, name: g })).sort((a, b) => collator.compare(a.name, b.name)),
    types: TYPES.filter(([id]) => used.has(id)).map(([id, name]) => ({ id, name })),
    voices: ['AniLiberty', 'AnimeVost'].map((v) => ({ id: v, name: v })),
  };
}

/** Серии AnimeVost для релиза AniLiberty. Сначала по номеру Shikimori: он различает половины склеенных сезонов. */
export async function vostForRelease(id) {
  const item = (await collect()).byId.get(Number(id));
  const exact = item?.linked ? await vostFor(item.linked) : null;
  if (exact?.found) return exact;
  return item?.vost ? vostRelease(item.vost) : { found: false, episodes: [] };
}
