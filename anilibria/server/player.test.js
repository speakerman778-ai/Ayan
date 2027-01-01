import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromKitsu } from './fallback.js';
import { cleanSources, playerSources } from './player.js';
import { cleanText, listArgs } from './shikimori.js';

const ask = { id: 's44511', shikimori: '44511', episode: '3' };

test('без настроек источник честно выключен', async () => {
  assert.deepEqual(await playerSources(ask, {}), { configured: false, sources: [] });
});

test('шаблон адреса заполняется', async () => {
  const r = await playerSources(ask, { PLAYER_URL: 'https://video.example/e/{shikimori}?ep={episode}' });
  assert.equal(r.sources[0].url, 'https://video.example/e/44511?ep=3');
});

test('в iframe не попадают небезопасные адреса', () => {
  const sources = ['javascript:alert(1)', 'http://a.example', 'https://ok.example/1', null].map((url) => ({ kind: 'iframe', url }));
  assert.deepEqual(cleanSources({ sources }).map((s) => s.url), ['https://ok.example/1']);
  assert.deepEqual(cleanSources('мусор'), []);
});

test('свой бэкенд: параметры, ответ и ошибка', async (t) => {
  let seen;
  let status = 200;
  t.mock.method(globalThis, 'fetch', async (u) => {
    seen = String(u);
    return new Response(JSON.stringify({ sources: [{ kind: 'iframe', id: 'a', title: 'Дубляж', url: 'https://ok.example/1' }] }), { status });
  });
  const env = { PLAYER_BACKEND_URL: 'https://my.example/player?key=1' };
  const r = await playerSources(ask, env);
  assert.equal(seen, 'https://my.example/player?key=1&id=s44511&shikimori_id=44511&shikimori=44511&episode=3');
  assert.equal(r.sources[0].title, 'Дубляж');
  status = 500;
  await assert.rejects(playerSources(ask, env));
});

test('бэкенд может отдать и прямой поток', () => {
  const [hls, bad] = cleanSources({
    sources: [
      { kind: 'hls', id: 'a', title: '4K', url: 'https://ok.example/master.m3u8', opening: { start: 1, stop: 90 }, ending: { start: 9, stop: 2 } },
      { kind: 'flash', url: 'https://ok.example/x.swf' },
    ],
  });
  assert.deepEqual(hls.opening, { start: 1, stop: 90 });
  assert.equal(hls.ending, undefined);
  assert.equal(bad, undefined);
});

test('ответ Kitsu приводится к общему виду, тайтлы без номера MAL отбрасываются', () => {
  const item = (id, maps) => ({ id, attributes: { titles: { en: 'A', en_jp: 'B' }, subtype: 'TV', status: 'current', startDate: '2022-10-12', slug: 'b' }, relationships: { mappings: { data: maps } } });
  const r = fromKitsu({ data: [item('1', [{ id: 'm1' }]), item('2', [])], included: [{ id: 'm1', type: 'mappings', attributes: { externalSite: 'myanimelist/anime', externalId: '77' } }] });
  assert.equal(r.length, 1);
  assert.deepEqual([r[0].id, r[0].name, r[0].kind, r[0].status, r[0].airedOn.year], ['77', 'B', 'tv', 'ongoing', 2022]);
});

test('запрос к общей базе нельзя испортить вводом', () => {
  const { args } = listArgs({ q: 'а") {x} #', genres: '1,x', types: 'tv,zzz', sort: 'evil', from: '2020' });
  assert.equal(args, 'limit:50,censored:true,page:1,search:"а\\") {x} #",kind:"tv",genre:"1",season:"2020_2100"');
  assert.equal(cleanText('У [character=1]Дэндзи[/character] [デンジ] мечта [[жить]]'), 'У Дэндзи мечта жить');
});

test('озвучка с готовым списком серий: name, type, episodes', () => {
  const [v, empty] = cleanSources({
    sources: [
      { name: 'Моя озвучка', type: 'mp4', episodes: [{ number: 1, url: 'https://ok.example/1.mp4' }, { number: 2, url: 'http://bad.example/2.mp4' }] },
      { name: 'Пусто', type: 'hls', episodes: [] },
    ],
  });
  assert.equal(v.title, 'Моя озвучка');
  assert.equal(v.kind, 'mp4');
  assert.deepEqual(v.episodes.map((e) => [e.ordinal, e.url]), [[1, 'https://ok.example/1.mp4']]);
  assert.equal(empty, undefined);
});
