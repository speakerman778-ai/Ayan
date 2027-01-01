// Сопоставление тайтла между базами. Ошибочный сезон хуже, чем отсутствие видео,
// поэтому при сомнении совпадения нет.

const ROMAN = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6' };
const ORDINAL = { first: '1', second: '2', third: '3', fourth: '4', fifth: '5', sixth: '6' };
const RU = { втор: '2', трет: '3', четв: '4', пят: '5', шест: '6', седьм: '7' };
const NOISE = new Set(['the', 'movie', 'gekijouban', 'eiga', 'tv', 'ova', 'ona', 'special', 'specials']);

/** «Jujutsu Kaisen 2nd Season» и «Jujutsu Kaisen II» → одни и те же слова. */
export function words(title) {
  return String(title || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\((?:tv|19\d\d|20\d\d)\)/g, ' ')
    .replace(/\(?(втор|трет|четв|пят|шест|седьм)[а-я]+ сезон\)?/g, (_, n) => ` ${RU[n]} `)
    .replace(/\\?['’`".]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b(first|second|third|fourth|fifth|sixth) season\b/g, (_, n) => ORDINAL[n])
    .replace(/\b(\d+)(?:st|nd|rd|th) season\b/g, '$1')
    .replace(/\bseason (\d+)\b/g, '$1')
    .replace(/(^| )сезон (\d+)/g, '$1$2')
    .replace(/(^| )часть (\d+)/g, '$1p$2')
    .replace(/\b(?:part|cour) (\d+)\b/g, 'p$1')
    .trim()
    .split(/\s+/)
    .filter((w) => w && !NOISE.has(w))
    .map((w, i) => (i > 0 && ROMAN[w]) || w);
}

/** Текст для поиска: без знаков, регистра и «ё». */
export const normal = (s) =>
  String(s || '').normalize('NFKC').toLowerCase().replace(/ё/g, 'е').replace(/\\?['’`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const key = (title) => words(title).join(' ');

/** Полка указателя «тот же год и столько же серий»: на ней ищем похожие названия. */
export const shelf = (c) => c.year && c.episodes && `#${c.year}:${c.episodes}`;

/** Одно название в разной латинице: «Sukitte Ii na yo» и «Suki tte Ii na yo», «wo» и «o», «ou» и «o». */
const fold = (w) => w.map((x) => (x === 'wo' ? 'o' : x)).join('').replace(/ou/g, 'o').replace(/(.)\1+/g, '$1');

/** Слова, которые отличают сезоны и части друг от друга. */
const markers = (w) => w.filter((x) => /^p?\d+$/.test(x) || ['final', 'zoku', 'kanketsu', 'kan'].includes(x)).sort().join();

function similarity(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  const common = [...A].filter((x) => B.has(x)).length;
  return (2 * common) / (A.size + B.size);
}

/** Русское название без номера сезона совпало, а год, вид и длина подтверждают, что это тот же сезон. */
function sameRussian(a, c, gap) {
  const k = key(a.russian);
  if (!k || k !== key(c.russian) || !!a.movie !== !!c.movie) return false;
  return a.movie || (!!a.episodes && !!c.episodes && Math.abs(a.episodes - c.episodes) <= (gap ? 0 : 1));
}

const raw = (n) => n.toLowerCase().replace(/[\\\s-]/g, '');
const exact = (a, c) => a.names.some((n) => c.names.some((m) => raw(n) === raw(m)));
/**
 * Номера сезонов в русских названиях расходятся. В один год это мешает, только если номер есть у нас, а у них нет;
 * в соседний — всегда.
 */
function otherSeason(a, c, gap) {
  if (!a.russian || !c.russian || (a.movie && c.movie && !gap)) return false;
  const [ours, theirs] = [markers(words(a.russian)), markers(words(c.russian))];
  if (ours === theirs || (!gap && !(ours && !theirs))) return false;
  return true;
}

/** Спецвыпуски и фильмы с названием сериала — не сам сериал. extra — спецвыпуск или OVA. */
const notSeries = (a, c) =>
  (!!a.extra && !!a.episodes && c.episodes > a.episodes * 2) || (!!a.movie && !c.movie && c.episodes !== 1 && c.episodes !== a.episodes);
const otherKind = (a, c) => notSeries(a, c) || notSeries(c, a);

/**
 * target и кандидаты: { names: string[], russian?, year, episodes, movie }.
 * Точное название (латиницей или по-русски) при годе ±1 либо очень похожее при совпавших годе, числе серий и номере сезона.
 */
export function bestMatch(target, candidates) {
  const names = target.names.map(words).filter((w) => w.length);
  let best = null;
  let score = 0;
  for (const c of candidates) {
    const gap = target.year && c.year ? Math.abs(target.year - c.year) : 1;
    if (gap > 1) continue;
    // Название, совпавшее буква в букву, важнее остальных примет.
    if (!exact(target, c) && (otherSeason(target, c, gap) || otherKind(target, c))) continue;
    if (sameRussian(target, c, gap) && 9 - gap > score) [best, score] = [c, 9 - gap];
    for (const theirs of c.names.map(words)) {
      if (!theirs.length) continue;
      for (const ours of names) {
        const same = ours.join(' ') === theirs.join(' ');
        const near = same ? 1 : fold(ours) === fold(theirs) ? 0.95 : similarity(ours, theirs);
        const safe =
          near >= 0.75 && gap === 0 && markers(ours) === markers(theirs) && !!target.movie === !!c.movie &&
          !!target.episodes && target.episodes === c.episodes;
        if (!same && !safe) continue;
        // Одинаковые названия у сериала и фильма разводим по году, типу и числу серий.
        const s = near * 10 - gap + (!!target.movie === !!c.movie ? 1 : 0) + (target.episodes === c.episodes ? 1 : 0);
        if (s > score) [best, score] = [c, s];
      }
    }
  }
  return best;
}
