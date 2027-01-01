import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseTitle, toEpisodes } from './animevost.js';
import { bestMatch } from './match.js';

const c = (id, name, year, episodes, movie = false) => ({ id, names: [name], year, episodes, movie });
const JJK = [
  c(1, 'Jujutsu Kaisen', 2020, 24),
  c(2, 'Gekijouban Jujutsu Kaisen 0', 2021, 1, true),
  c(3, 'Jujutsu Kaisen 2nd Season', 2023, 23),
];
const find = (name, year, episodes, movie, list = JJK) => bestMatch(c(0, name, year, episodes, movie), list)?.id;

test('сезоны и фильмы не путаются', () => {
  assert.equal(find('Jujutsu Kaisen', 2020, 24), 1);
  assert.equal(find('Jujutsu Kaisen 0 Movie', 2021, 1, true), 2);
  assert.equal(find('Jujutsu Kaisen Season 2', 2023, 23), 3);
  assert.equal(find('Jujutsu Kaisen: Shimetsu Kaiyuu - Zenpen', 2026, 12), undefined);
});

test('вторая часть не подменяется первой', () => {
  const first = [c(1, 'Mushoku Tensei: Isekai Ittara Honki Dasu', 2021, 12)];
  assert.equal(find('Mushoku Tensei: Isekai Ittara Honki Dasu Part 2', 2021, 12, false, first), undefined);
  assert.equal(find('Mushoku Tensei II: Isekai Ittara Honki Dasu', 2021, 12, false, first), undefined);
});

test('римейк с тем же названием отличается годом', () => {
  const old = [c(1, 'Hunter x Hunter', 1999, 62)];
  assert.equal(find('Hunter x Hunter (2011)', 2011, 148, false, old), undefined);
});

test('разбор названия и серий AnimeVost', () => {
  assert.deepEqual(parseTitle('Герб демонов / Demons Crest [1-10 из 12+]'), {
    russian: 'Герб демонов', romaji: 'Demons Crest', progress: '1-10 из 12+', episodes: null,
  });
  const e = toEpisodes(7, [
    { name: '10 серия', hd: 'http://v.example/10.mp4' },
    { name: 'OVA', hd: 'http://v.example/o.mp4' },
    { name: '2 серия', hd: null, std: 'http://v.example/2.mp4', markers: { opening: { start: 1, end: 90 }, ending: null } },
    { name: '3 серия', hd: null, std: null },
  ]);
  assert.deepEqual(e.map((x) => [x.ordinal, x.name]), [[2, null], [10, null], [11, 'OVA']]);
  assert.equal(e[0].hls_480, 'https://v.example/2.mp4');
  assert.deepEqual(e[0].opening, { start: 1, stop: 90 });
});

test('разные написания и переводы одного сезона', () => {
  const r = (russian, name, year, episodes) => ({ ...c(name, name, year, episodes), russian });
  const ok = (a, b) => bestMatch(a, [b])?.id === b.id;
  assert.ok(ok(r('Баскетбол Куроко 2', 'Kuroko no Basket 2nd Season', 2013, 25), r('Баскетбол Куроко (второй сезон)', 'Kuroko no Basuke 2', 2013, 25)));
  assert.ok(ok(r('Азбука цветов', 'Hanasaku Iroha', 2011, 26), r('Другой перевод', 'Hana-Saku Iroha', 2011, 26)));
  // «Кагуя»: названия сезонов отличаются одним знаком вопроса.
  const kaguya = 'Kaguya-sama wa Kokurasetai? Tensai-tachi no Renai Zunousen';
  assert.ok(!ok(r('Госпожа Кагуя', kaguya.replace('?', ':'), 2019, 12), r('Госпожа Кагуя (второй сезон)', kaguya, 2020, 12)));
  assert.ok(!ok({ ...r('Норагами OAD', 'Noragami OVA', 2014, 2), extra: true }, r('Норагами', 'Noragami', 2014, 12)));
  assert.ok(!ok(r('Мы не можем учиться! 2', 'Bokutachi wa Benkyou ga Dekinai!', 2019, 13), r('Мы не можем учиться!', 'Bokutachi wa Benkyou ga Dekinai', 2019, 13)));
  assert.ok(ok(r('Семья шпиона', 'Spy x Family', 2022, 12), r('Семья шпиона', 'Spy x Family', 2022, 25)));
  assert.ok(!ok(r('Корзинка фруктов', 'Fruits Basket', 2001, 26), r('Корзинка фруктов', 'Fruits Basket', 2019, 25)));
});
