// Второй источник видео. Сайт не знает ни об одном конкретном плеере:
// адрес задаёт владелец через переменные окружения (см. README).
//   PLAYER_BACKEND_URL — ваш бэкенд, который возвращает { "sources": [...] }
//   PLAYER_URL         — шаблон адреса с {id}, {shikimori} и {episode}

const isHttps = (v) => {
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
};

const KINDS = ['iframe', 'hls', 'mp4'];
const mark = (s) => (Number.isFinite(s?.start) && Number.isFinite(s?.stop) && s.stop > s.start ? { start: s.start, stop: s.stop } : undefined);

/** Серии озвучки: [{ number, url, name? }]. Номер можно назвать и ordinal, и episode. */
function cleanEpisodes(list) {
  if (!Array.isArray(list)) return undefined;
  const ok = list
    .map((e) => ({ ordinal: Number(e?.number ?? e?.ordinal ?? e?.episode), url: e?.url, name: e?.name ? String(e.name).slice(0, 200) : null, opening: mark(e?.opening), ending: mark(e?.ending) }))
    .filter((e) => Number.isFinite(e.ordinal) && isHttps(e.url))
    .slice(0, 3000);
  return ok.length ? ok : undefined;
}

/** Пропускаем только известные виды источников с адресом https. */
export function cleanSources(json) {
  const list = Array.isArray(json?.sources) ? json.sources : [];
  return list
    .map((s) => s && { ...s, kind: s.kind ?? s.type, title: s.title ?? s.name, episodes: cleanEpisodes(s.episodes) })
    .filter((s) => s && KINDS.includes(s.kind) && (isHttps(s.url) || s.episodes))
    .slice(0, 50)
    .map((s, i) => ({
      kind: s.kind,
      id: String(s.id ?? i).slice(0, 100),
      title: String(s.title || `Источник ${i + 1}`).slice(0, 100),
      url: isHttps(s.url) ? s.url : s.episodes[0].url,
      ...(s.episodes && { episodes: s.episodes }),
      ...(s.kind !== 'iframe' && { opening: mark(s.opening), ending: mark(s.ending) }),
    }));
}

export async function playerSources({ id, shikimori, episode }, env = globalThis.process?.env ?? {}) {
  if (env.PLAYER_BACKEND_URL) {
    const url = new URL(env.PLAYER_BACKEND_URL);
    url.searchParams.set('id', id);
    if (shikimori) {
      url.searchParams.set('shikimori_id', shikimori);
      url.searchParams.set('shikimori', shikimori); // прежнее имя, чтобы не сломать готовые бэкенды
    }
    if (episode) url.searchParams.set('episode', episode);
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    if (res.status === 404) return { configured: true, sources: [] };
    if (!res.ok) throw new Error(`Источник плеера ответил ${res.status}`);
    return { configured: true, sources: cleanSources(await res.json()) };
  }
  if (env.PLAYER_URL) {
    const values = { id, shikimori, episode };
    // Если шаблону нужен id, которого у тайтла нет, источника для него нет.
    if (/\{shikimori\}/.test(env.PLAYER_URL) && !shikimori) return { configured: true, sources: [] };
    const url = env.PLAYER_URL.replace(/\{(id|shikimori|episode)\}/g, (_, k) => encodeURIComponent(values[k] || ''));
    return { configured: true, sources: cleanSources({ sources: [{ kind: 'iframe', id: 'default', title: env.PLAYER_TITLE || 'Дополнительный источник', url }] }) };
  }
  return { configured: false, sources: [] };
}
