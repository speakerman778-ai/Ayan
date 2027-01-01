// Сопоставление тайтла между базами. Ошибочный сезон хуже, чем отсутствие видео,
// поэтому при сомнении совпадения нет.

const ROMAN = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6' };
const ORDINAL = { first: '1', second: '2', third: '3', fourth: '4', fifth: '5', sixth: '6' };
const NOISE = new Set(['the', 'movie', 'gekijouban', 'eiga', 'tv', 'ova', 'ona', 'special', 'specials']);

/** «Jujutsu Kaisen 2nd Season» и «Jujutsu Kaisen II» → одни и те же слова. */
export function words(title) {
  return String(title || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\((?:tv|19\d\d|20\d\d)\)/g, ' ')
    .replace(/['’`".]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b(first|second|third|fourth|fifth|sixth) season\b/g, (_, n) => ORDINAL[n])
    .replace(/\b(\d+)(?:st|nd|rd|th) season\b/g, '$1')
    .replace(/\bseason (\d+)\b/g, '$1')
    .replace(/\b(?:part|cour) (\d+)\b/g, 'p$1')
    .trim()
    .split(/\s+/)
    .filter((w) => w && !NOISE.has(w))
    .map((w, i) => (i > 0 && ROMAN[w]) || w);
}

export const key = (title) => words(title).join(' ');

/** Слова, которые отличают сезоны и части друг от друга. */
const markers = (w) => w.filter((x) => /^p?\d+$/.test(x) || ['final', 'zoku', 'kanketsu', 'kan'].includes(x)).sort().join();

function similarity(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  const common = [...A].filter((x) => B.has(x)).length;
  return (2 * common) / (A.size + B.size);
}

/**
 * target и кандидаты: { names: string[], year, episodes, movie }.
 * Точное название при годе ±1 либо очень похожее при совпавших годе, числе серий и номере сезона.
 */
export function bestMatch(target, candidates) {
  const names = target.names.map(words).filter((w) => w.length);
  let best = null;
  let score = 0;
  for (const c of candidates) {
    const gap = target.year && c.year ? Math.abs(target.year - c.year) : 1;
    if (gap > 1) continue;
    for (const theirs of c.names.map(words)) {
      if (!theirs.length) continue;
      for (const ours of names) {
        const same = ours.join(' ') === theirs.join(' ');
        const near = same ? 1 : similarity(ours, theirs);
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
