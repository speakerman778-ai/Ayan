/** Усиление звука выше 100% через Web Audio. У одного <video> может быть только один такой узел. */
const graphs = new WeakMap<HTMLMediaElement, { ctx: AudioContext; gain: GainNode }>();

/** iPhone не даёт менять громкость видео: там её целиком берёт на себя усилитель. */
let settable: boolean | undefined;
function canSetVolume() {
  if (settable === undefined) {
    const probe = document.createElement('video');
    probe.volume = 0.5;
    settable = probe.volume === 0.5;
  }
  return settable;
}

/** level: 0–2. boost=false, если сервер видео не разрешает обработку: усилитель дал бы тишину. */
export function applyVolume(v: HTMLMediaElement, level: number, boost: boolean) {
  v.volume = Math.min(1, level);
  const gain = canSetVolume() ? Math.max(1, level) : level;
  let g = graphs.get(v);
  if (!g) {
    if (gain === 1 || !boost) return;
    const ctx = new AudioContext();
    const node = ctx.createGain();
    ctx.createMediaElementSource(v).connect(node).connect(ctx.destination);
    g = { ctx, gain: node };
    graphs.set(v, g);
  }
  g.gain.gain.value = gain;
  if (g.ctx.state !== 'running') void g.ctx.resume().catch(() => {});
}

export const wakeAudio = (v: HTMLMediaElement) => {
  const g = graphs.get(v);
  if (g && g.ctx.state !== 'running') void g.ctx.resume().catch(() => {});
};

export function closeAudio(v: HTMLMediaElement) {
  void graphs.get(v)?.ctx.close();
  graphs.delete(v);
}
