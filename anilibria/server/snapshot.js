// Записывает в файл указатель «что где есть» для сборки без сервера.
import { writeFileSync } from 'node:fs';
import { vostIndex, warmVost } from './animevost.js';
import { toItem, totalAnime } from './shikimori.js';
import { collectAll } from './upstream.js';

const [liberty, { total }] = await Promise.all([collectAll(''), totalAnime(), warmVost()]);
const vost = vostIndex();
if (liberty.length < 1000 || vost.length < 1000 || total < 10000) throw new Error('Базы собрались не полностью');
writeFileSync(process.argv[2], JSON.stringify({ total, liberty: liberty.map(toItem), vost }));
console.log({ total, liberty: liberty.length, vost: vost.length });
