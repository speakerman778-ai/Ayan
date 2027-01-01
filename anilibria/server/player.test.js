import assert from 'node:assert/strict';
import { test } from 'node:test';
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
  assert.equal(seen, 'https://my.example/player?key=1&id=s44511&shikimori=44511&episode=3');
  assert.equal(r.sources[0].title, 'Дубляж');
  status = 500;
  await assert.rejects(playerSources(ask, env));
});

test('запрос к общей базе нельзя испортить вводом', () => {
  const { args } = listArgs({ q: 'а") {x} #', genres: '1,x', types: 'tv,zzz', sort: 'evil', from: '2020' });
  assert.equal(args, 'limit:50,censored:true,page:1,search:"а\\") {x} #",kind:"tv",genre:"1",season:"2020_2100"');
  assert.equal(cleanText('У [character=1]Дэндзи[/character] [デンジ] мечта [[жить]]'), 'У Дэндзи мечта жить');
});
