// Минимальная сцена для auteurframe/anime.js без самого AuteurFrame. Кадр зависит только от t.
(() => {
  const defs = {};
  window.AU_COMPONENTS = { define: (n, meta, fn) => { defs[n] = { meta, fn }; } };
  window.makeStage = ({ W = 1080, H = 1920, D = 5, seed = 1 } = {}) => {
    const root = document.createElement('div');
    root.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden`;
    document.body.appendChild(root);
    const cbs = [], sets = [], tweens = [];
    const ctx = { W, H, D, seed, onFrame: (f) => cbs.push(f), tl: {
      set: (el, v, at) => sets.push([el, v.autoAlpha, at]),
      fromTo: (el, a, b, at) => { el.style.transformOrigin = a.transformOrigin; tweens.push([el, a.scale, b.scale, at, b.duration]); } } };
    const h = {
      box: () => { const e = document.createElement('div'); e.style.position = 'absolute'; root.appendChild(e); return e; },
      span: (p) => { const at = +p.at || 0; return { at, end: p.duration == null ? D : at + +p.duration }; } };
    const add = (name, params = {}) => {
      const d = defs[name]; if (!d) throw new Error('нет компонента ' + name);
      const p = {};
      for (const k in d.meta.params) p[k] = d.meta.params[k].default;
      return d.fn(ctx, Object.assign(p, params), h);
    };
    const seek = (t) => {
      sets.forEach(([el, v, at]) => { if (t >= at) el.style.visibility = v ? 'visible' : 'hidden'; });
      tweens.forEach(([el, a, b, at, d]) => { const k = Math.max(0, Math.min(1, (t - at) / d)); el.style.transform = `scale(${a + (b - a) * k * k * (3 - 2 * k)})`; });
      cbs.forEach((f) => f(t));
    };
    return { add, seek, root };
  };
})();
