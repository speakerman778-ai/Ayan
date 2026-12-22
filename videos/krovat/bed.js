// Кровать: рама, постель, воздуходувки, колёса, руль с верёвкой
import * as THREE from 'three';
import {V, mesh, group, tile, sph, cyl, G as U} from '../vanna/film/kit.js'; import {kpart, kmat, META} from './kparts.js';
export const makeBed = () => {
  const g = new THREE.Group(), P = {}, Q = META.pt, add = (n, o) => { P[n] = o; g.add(o); return o; };
  for (const n of ['frame', 'hboard', 'fboard', 'legF', 'legR', 'mattress', 'pillow', 'quilt', 'rack', 'axle', 'sbase']) add(n, kpart(n));
  // края одеяла полощет ветер — только наружу, чтобы ткань не входила в раму
  const qm = P.quilt.children[0]; qm.material = qm.userData.mat = kmat('quilt'); const wu = {value: 0}, wt = {value: 0}; g.userData.wind = (k, t) => { wu.value = k; wt.value = t; };
  if (!qm.material.userData.wind) { qm.material.userData.wind = (s) => { s.uniforms.wk = wu; s.uniforms.wt = wt; s.vertexShader = 'uniform float wk,wt;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position; { float h=smoothstep(-.16,-.55,position.y)*wk; float f=.5+.5*sin(position.z*7.+wt*19.)+.35*sin(position.z*13.+wt*31.+position.x*3.); transformed.x+=sign(position.x)*h*(.05+.17*f); transformed.y+=h*(.05+.12*f); }`); }; qm.material.needsUpdate = true; }
  P.blow = group(...Q.blow.map((p) => { const b = kpart('blower'); b.position.set(...p); return b; })); g.add(P.blow);
  const caster = (p) => { const f = kpart('cfork'), w = kpart('cwheel'), c = group(f, w); w.position.set(...Q.casterC); c.position.set(...p); c.userData.w = w; return c; };
  P.castF = group(...Q.caster.slice(0, 2).map(caster)); P.castR = group(...Q.caster.slice(2).map(caster)); g.add(P.castF, P.castR);
  const AX = Q.axle; P.big = [-1, 1].map((s) => { const w = kpart('bwheel'); w.position.set(s * .925, AX[1], AX[2]); g.add(w); return w; });
  // руль: доска, поворачивается вокруг шкворня, на концах ролики жёстко
  const st = new THREE.Group(); st.position.set(...Q.steer); st.add(kpart('plank')); P.steerW = [-1, 1].map((s) => { const c = caster([s * .84, -.03, 0]); st.add(c); return c; }); add('steer', st);
  // верёвка: пересчитывается каждый кадр, проходит точно через кулаки
  const N = 130, R = 10, geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * (R + 1) * 3), uv = new Float32Array((N + 1) * (R + 1) * 2), I = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= R; i++) { const k = j * (R + 1) + i; uv[k * 2] = i / R * .5; uv[k * 2 + 1] = j / N * 22; if (j < N && i < R) I.push(k, k + R + 1, k + 1, k + 1, k + R + 1, k + R + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(I); const rm = tile('rope'), rope = mesh(geo, rm, {uv: true}); rope.frustumCulled = false; add('rope', rope);
  g.userData.setRope = (pts, r = .021) => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), T = V(), Nn = V(0, 1, 0), B = V(), p = V(), len = c.getLength(); for (let j = 0; j <= N; j++) { const u = j / N; c.getPointAt(u, p); c.getTangentAt(u, T); Nn.addScaledVector(T, -Nn.dot(T)).normalize(); B.crossVectors(T, Nn); for (let i = 0; i <= R; i++) { const a = i / R * 6.28318, tw = a * 3 + u * len * 38, q = r * (1 + .13 * Math.cos(tw)), C = Math.cos(a) * q, S = Math.sin(a) * q, k = (j * (R + 1) + i) * 3; pos[k] = p.x + Nn.x * C + B.x * S; pos[k + 1] = p.y + Nn.y * C + B.y * S; pos[k + 2] = p.z + Nn.z * C + B.z * S; } } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  const mount = (s) => st.localToWorld(V(s * .90, .045, -.02 * -1.8)), tmp = new THREE.Matrix4();
  g.userData.ropeEnd = (s) => { st.updateMatrix(); return V(s * .90, .06, .036).applyMatrix4(st.matrix); };
  g.userData.P = P; return g;
};
