// Запасные метаданные на случай, когда Shikimori не отвечает: AniList, затем Kitsu.
// Номера Shikimori совпадают с MyAnimeList, поэтому страницы и ссылки остаются прежними.
const LIMIT = 50;
const UA = { 'user-agent': 'AniPolka' };

async function json(url, init) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${new URL(url).host} ответил ${res.status}`);
  return res.json();
}

const russian = (names) => names.find((n) => /[а-яё]/i.test(n || '') && !/[іїєґў]/i.test(n));
const plain = (s) => String(s || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();

const AL_KIND = { TV: 'tv', TV_SHORT: 'tv', MOVIE: 'movie', OVA: 'ova', ONA: 'ona', SPECIAL: 'special', MUSIC: 'music' };
const AL_STATUS = { NOT_YET_RELEASED: 'anons', RELEASING: 'ongoing', FINISHED: 'released', CANCELLED: 'released', HIATUS: 'ongoing' };
const AL_SORT = { popularity: 'POPULARITY_DESC', ranked: 'SCORE_DESC', aired_on: 'START_DATE_DESC', id_desc: 'ID_DESC' };
// Номера жанров MyAnimeList → названия AniList.
const AL_GENRE = {
  1: 'Action', 2: 'Adventure', 4: 'Comedy', 7: 'Mystery', 8: 'Drama', 10: 'Fantasy', 14: 'Horror', 18: 'Mecha', 19: 'Music',
  22: 'Romance', 24: 'Sci-Fi', 30: 'Sports', 36: 'Slice of Life', 37: 'Supernatural', 40: 'Psychological', 41: 'Thriller',
};
const AL_FIELDS =
  'idMal siteUrl title{romaji english} synonyms format status episodes duration averageScore startDate{year} coverImage{large extraLarge} description(asHtml:false) genres trailer{id site}';

/** Приводит тайтл AniList к виду ответа Shikimori, дальше работает общий код. */
const fromAniList = (m) => ({
  id: String(m.idMal),
  russian: russian(m.synonyms ?? []) ?? null,
  name: m.title.romaji || m.title.english,
  english: m.title.english,
  kind: AL_KIND[m.format] ?? null,
  score: m.averageScore ? m.averageScore / 10 : null,
  status: AL_STATUS[m.status] ?? 'released',
  episodes: m.episodes || 0,
  episodesAired: 0,
  airedOn: { year: m.startDate?.year ?? null },
  poster: m.coverImage ? { mainUrl: m.coverImage.large, main2xUrl: m.coverImage.extraLarge } : null,
  synonyms: m.synonyms ?? [],
  url: m.siteUrl,
  duration: m.duration,
  description: plain(m.description),
  genres: (m.genres ?? []).flatMap((g) => Object.entries(AL_GENRE).filter(([, n]) => n === g).map(([id, n]) => ({ id, russian: n }))),
  videos: m.trailer?.site === 'youtube' ? [{ kind: 'pv', playerUrl: `https://youtube.com/embed/${m.trailer.id}` }] : [],
});

async function aniList(query, variables) {
  const r = await json('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', ...UA },
    body: JSON.stringify({ query, variables }),
  });
  return r.data;
}

const KITSU_STATUS = { current: 'ongoing', finished: 'released', tba: 'anons', unreleased: 'anons', upcoming: 'anons' };
export function fromKitsu(r) {
  const mal = new Map();
  for (const m of r.included ?? []) if (m.type === 'mappings' && m.attributes.externalSite === 'myanimelist/anime') mal.set(m.id, m.attributes.externalId);
  return (Array.isArray(r.data) ? r.data : [r.data]).flatMap((d) => {
    const id = (d?.relationships?.mappings?.data ?? []).map((x) => mal.get(x.id)).find(Boolean);
    if (!id) return [];
    const a = d.attributes;
    const names = [...Object.values(a.titles ?? {}), ...(a.abbreviatedTitles ?? [])].filter(Boolean);
    return {
      id: String(id),
      russian: russian(names) ?? null,
      name: a.titles?.en_jp || a.canonicalTitle,
      english: a.titles?.en ?? null,
      kind: { TV: 'tv' }[a.subtype] ?? a.subtype ?? null,
      score: a.averageRating ? Number(a.averageRating) / 10 : null,
      status: KITSU_STATUS[a.status] ?? 'released',
      episodes: a.episodeCount || 0,
      episodesAired: 0,
      airedOn: { year: Number.parseInt(a.startDate, 10) || null },
      poster: a.posterImage ? { mainUrl: a.posterImage.medium, main2xUrl: a.posterImage.large } : null,
      synonyms: names,
      url: `https://kitsu.io/anime/${a.slug}`,
      duration: a.episodeLength,
      description: plain(a.synopsis),
      genres: [],
      videos: a.youtubeVideoId ? [{ kind: 'pv', playerUrl: `https://youtube.com/embed/${a.youtubeVideoId}` }] : [],
    };
  });
}
const kitsu = (path) => json(`https://kitsu.io/api/edge/${path}`, { headers: { accept: 'application/vnd.api+json', ...UA } });

async function first(loads) {
  let last;
  for (const load of loads) {
    try {
      return await load();
    } catch (e) {
      last = e;
      console.error('Запасной источник:', e.message);
    }
  }
  throw last;
}

/** Страница списка: те же фильтры, что у основного источника. */
export function spareList(q, page) {
  const search = String(q.q ?? '').trim().slice(0, 100);
  return first([
    async () => {
      const list = (v) => String(v ?? '').split(',').filter(Boolean);
      const year = (v, add) => (/^\d{4}$/.test(v ?? '') ? (Number(v) + add) * 10000 : undefined);
      const wanted = Object.entries(AL_STATUS).filter(([, v]) => v === q.status).map(([k]) => k);
      const formats = Object.entries(AL_KIND).filter(([, v]) => list(q.types).includes(v)).map(([k]) => k);
      const genres = list(q.genres).map((g) => AL_GENRE[g]).filter(Boolean);
      const vars = {
        page,
        search: search || undefined,
        sort: [AL_SORT[q.sort] ?? (search ? 'SEARCH_MATCH' : 'POPULARITY_DESC')],
        status: wanted.length ? wanted : undefined,
        format: formats.length ? formats : undefined,
        genre: genres.length ? genres : undefined,
        from: year(q.from, 0),
        to: year(q.to, 1),
      };
      const d = await aniList(
        `query($page:Int,$search:String,$sort:[MediaSort],$status:[MediaStatus],$format:[MediaFormat],$genre:[String],$from:FuzzyDateInt,$to:FuzzyDateInt){Page(page:$page,perPage:${LIMIT}){pageInfo{hasNextPage} media(type:ANIME,isAdult:false,search:$search,sort:$sort,status_in:$status,format_in:$format,genre_in:$genre,startDate_greater:$from,startDate_lesser:$to){${AL_FIELDS}}}}`,
        vars,
      );
      return { source: 'AniList', animes: d.Page.media.filter((m) => m.idMal).map(fromAniList), more: d.Page.pageInfo.hasNextPage };
    },
    async () => {
      const p = new URLSearchParams({ 'page[limit]': '20', 'page[offset]': String((page - 1) * 20), include: 'mappings' });
      if (search) p.set('filter[text]', search);
      else p.set('sort', q.sort === 'ranked' ? 'ratingRank' : q.sort === 'aired_on' ? '-startDate' : 'popularityRank');
      const r = await kitsu(`anime?${p}`);
      return { source: 'Kitsu', animes: fromKitsu({ ...r, data: r.data.filter((d) => !d.attributes.nsfw) }), more: !!r.links?.next };
    },
  ]);
}

/** Один тайтл по номеру MyAnimeList/Shikimori; null — такого нет. */
export function spareOne(id) {
  return first([
    async () => {
      const d = await aniList(`query($id:Int){Page(perPage:1){media(type:ANIME,isAdult:false,idMal:$id){${AL_FIELDS}}}}`, { id: Number(id) });
      const m = d.Page.media[0];
      return m ? { source: 'AniList', anime: fromAniList(m) } : null;
    },
    async () => {
      const p = new URLSearchParams({ 'filter[externalSite]': 'myanimelist/anime', 'filter[externalId]': String(id), include: 'item' });
      const item = (await kitsu(`mappings?${p}`)).included?.[0];
      if (!item) return null;
      const anime = fromKitsu(await kitsu(`anime/${item.id}?include=mappings`))[0];
      return anime ? { source: 'Kitsu', anime } : null;
    },
  ]);
}
