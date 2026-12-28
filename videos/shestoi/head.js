import {THREE, V, rnd, tex, add} from './lib.js';
// ---------- волосы: сужающиеся пряди по кривым ----------
let locks = new Map();
const hairMat = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .42, sheen: .6, sheenRoughness: .35, sheenColor: '#ffffff', side: THREE.DoubleSide});
hairMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.5) * 1.1;\n#include <opaque_fragment>'); };
const strand = (p, pts, w, col, hi, centre = V(0, 0, 0), dk = 0) => {
  const cur = new THREE.CatmullRomCurve3(pts), N = 26, S = 8, pos = [], c = [], idx = [], A = new THREE.Color(col).offsetHSL(rnd(-.008, .008), 0, rnd(-.05, .04) - dk), B = new THREE.Color(hi), ph = rnd(0, 6), sh = rnd(.24, .36);
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = cur.getPoint(t), tan = cur.getTangent(t), out = q.clone().sub(centre).normalize(), side = tan.clone().cross(out).normalize(), up = side.clone().cross(tan).normalize(); if (up.dot(out) < 0) up.negate();
    const wd = w * (t < .25 ? .55 + t * 1.8 : 1 - Math.pow((t - .25) / .75, 1.4) * .99);
    for (let j = 0; j <= S; j++) {
      const u = j / S * 2 - 1, v = q.clone().addScaledVector(side, u * wd / 2).addScaledVector(up, (1 - u * u) * wd * .22 + (j % 2) * wd * .035);
      pos.push(v.x, v.y, v.z);
      const k = A.clone().lerp(B, Math.max(0, 1 - Math.abs(t - sh - Math.sin(j * 2.3 + ph) * .05) * 7) * .7).multiplyScalar((j % 2 ? 1.14 : .82) * (t < .15 ? .6 + t * 2.6 : 1)); c.push(k.r, k.g, k.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  return add(p, g, hairMat);
};
// пучок: несколько тонких прядей вокруг общей направляющей
const lock = (h, pts, w, col, hi, n = 4, spread = .09, centre, dk = 0) => {
  for (let k = 0; k < n; k++) { const off = V(rnd(-1, 1), rnd(-.5, .5), rnd(-1, 1)).multiplyScalar(spread); strand(h, pts.map((q, i) => q.clone().addScaledVector(off, i / (pts.length - 1) * 1.5)), w * rnd(.95, 1.55), col, hi, centre, dk); }
};
const onHead = (a, el, r = 1) => V(Math.sin(a) * Math.cos(el) * .72 * r, Math.sin(el) * .68 * r, Math.cos(a) * Math.cos(el) * .68 * r);
const cap = (h, col, down) => {
  const m = new THREE.MeshStandardMaterial({color: new THREE.Color(col).multiplyScalar(.7), roughness: .6, side: THREE.DoubleSide});
  const top = add(h, new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * .28), m, 0, .02, -.04); top.scale.set(.7, .73, .68);
  const back = add(h, new THREE.SphereGeometry(1, 40, 24, Math.PI * .9, Math.PI * 1.2, 0, down), m, 0, .02, -.08); back.scale.set(.71, .7, .66);
};
export {strand, lock, cap, onHead};
