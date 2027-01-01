// Записывает server/links.json: номер Shikimori, оценку, место по популярности, постер и название для каждого релиза
// AniLiberty и AnimeVost. Проходит всю базу Shikimori (пара минут), поэтому запускается вручную: npm run links
import { writeFileSync } from 'node:fs';
import { vostHit, warmVost } from './animevost.js';
import { allAnime } from './shikimori.js';
import { PARTS } from './vostParts.js';

await warmVost();
const links = { liberty: {}, vost: {} };
const later = [];
let rank = 0;
for (let page = 1, last = 1; page <= last; page += 5) {
  const pages = await Promise.all([0, 1, 2, 3, 4].map((i) => allAnime({ page: page + i })));
  last = Math.max(...pages.map((p) => p.meta.pagination.total_pages));
  for (const { data, source } of pages) {
    if (source !== 'Shikimori') throw new Error('Shikimori не отвечает, попробуйте позже');
    for (const a of data) {
      rank++;
      const row = [a.shiki, a.score, rank];
      if (a.release) links.liberty[a.release.id] ??= row;
      const part = PARTS[a.shiki];
      const vost = part ? part[0] : vostHit(a)?.id;
      if (!vost) continue;
      const hash = /\/main-([0-9a-f]+)\.webp$/.exec(a.poster?.preview ?? '')?.[1];
      const save = () => (links.vost[vost] ??= [...row, hash ?? 0, a.name.main]);
      // Вторая половина склеенного сезона представляет релиз, только если первой в базе нет.
      if (part?.[1] > 1) later.push(save);
      else save();
    }
  }
}
later.forEach((f) => f());
if (rank < 10_000) throw new Error('База собралась не полностью');
writeFileSync(new URL('./links.json', import.meta.url), JSON.stringify(links));
console.log({ base: rank, liberty: Object.keys(links.liberty).length, vost: Object.keys(links.vost).length });
