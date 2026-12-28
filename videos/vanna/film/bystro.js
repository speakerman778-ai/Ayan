// Ускоритель рендера без потери качества: картинка та же, лишняя работа убрана.
// 1) из повторяющихся предметов (ёлки, кирпичи, частицы) рисуются только те, что видны камере или бросают тень в кадр;
// 2) одинаковые вершины считаются один раз (подмена геометрии только на время рисования);
// 3) для точки не считаются лампы и тени, которые на неё не светят (выключены, далеко, с обратной стороны);
// 4) ближнее рисуется раньше дальнего, закрытое не закрашивается.
// Подключён в post.js для всех роликов. Отключить для сравнения: window.NOFAST = 1 (в render.mjs NOFAST=1).
import * as THREE from 'three';
if (!window.NOFAST_SH) {
  const C = THREE.ShaderChunk, rep = (k, a, b) => { if (!C[k].includes(a)) return console.warn('bystro: не найдено в ' + k); C[k] = C[k].split(a).join(b); };
  rep('lights_physical_pars_fragment', 'vec3 irradiance = dotNL * directLight.color;', `vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
	if ( max( dotNL, dot( geometryClearcoatNormal, directLight.direction ) ) <= 0.0 || directLight.color == vec3( 0.0 ) ) return;
	#else
	if ( irradiance == vec3( 0.0 ) ) return;
	#endif`);
  const lit = (l) => ['getDirectionalLightInfo( directionalLight, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight );', 'getSpotLightInfo( spotLight, geometryPosition, directLight );'][l], on = `
		#if defined( STANDARD ) && ! defined( USE_CLEARCOAT )
		directLight.visible = directLight.color != vec3( 0.0 ) && dot( geometryNormal, directLight.direction ) > 0.0;
		#endif`;
  [0, 1, 2].forEach((l) => rep('lights_fragment_begin', lit(l), lit(l) + on));
}
const same = new WeakMap(), sph = new THREE.Sphere(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), PV = new THREE.Matrix4();
const ver = (g) => { let v = 0; for (const k in g.attributes) { const a = g.attributes[k]; v += (a.isInterleavedBufferAttribute ? a.data.version : a.version) + 1; } return v; };
// неиндексированная геометрия -> та же с индексом; длина индекса равна прежнему числу вершин, поэтому drawRange и группы остаются верными
const index = (g) => {
  const N = g.attributes.position.count, P = [], L = [];
  for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute) { if (a.isInstancedBufferAttribute) continue; return null; } if (a.count !== N) return null; P.push([k, a]); const b = a.array; L.push([new Uint8Array(b.buffer, b.byteOffset, b.byteLength), a.itemSize * b.BYTES_PER_ELEMENT]); }
  const st = L.reduce((s, l) => s + l[1], 0), row = new Uint8Array(Math.ceil(st / 4) * 4), w = new Uint32Array(row.buffer), map = new Map(), ix = new Uint32Array(N), keep = [], W = w.length, all = new Uint32Array(N * W);
  for (let i = 0; i < N; i++) { let o = 0; for (const [b, s] of L) { row.set(b.subarray(i * s, i * s + s), o); o += s; } let h = 2166136261; for (let k = 0; k < W; k++) { h = Math.imul(h ^ w[k], 16777619); h ^= h >>> 15; } let c = map.get(h), f = -1; if (c) for (const j of c) { let e = 1; for (let k = 0; k < W; k++) if (all[j * W + k] !== w[k]) { e = 0; break; } if (e) { f = j; break; } } if (f < 0) { f = keep.length; keep.push(i); all.set(w, f * W); if (c) c.push(f); else map.set(h, [f]); } ix[i] = f; }
  if (keep.length > N * .8) return null;
  const q = new THREE.BufferGeometry(); for (const [k, a] of P) { const s = a.itemSize, b = new a.array.constructor(keep.length * s); keep.forEach((i, j) => { for (let c = 0; c < s; c++) b[j * s + c] = a.array[i * s + c]; }); q.setAttribute(k, new THREE.BufferAttribute(b, s, a.normalized)); }
  for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute) q.setAttribute(k, g.attributes[k]);
  q.setIndex(new THREE.BufferAttribute(keep.length < 65535 ? Uint16Array.from(ix) : ix, 1)); q.groups = g.groups; q.morphAttributes = g.morphAttributes; q.morphTargetsRelative = g.morphTargetsRelative; return q;
};
const fast = (g) => { if (g.index || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length || g.attributes.position?.count < 60) return null; const v = ver(g); let c = same.get(g); if (!c) { same.set(g, c = {v, n: 0, q: undefined}); return null; } if (c.v !== v) { c.v = v; c.bad = (c.bad || 0) + 1; c.q?.dispose(); c.q = undefined; c.n = 0; } if (c.bad > 1) return null; if (c.q === undefined && ++c.n > 1) c.q = index(g); return c.q || null; };
export const uskorit = (r) => {
  const base = r.render.bind(r), fc = new THREE.Frustum(), fs = []; let on = false; const V = new THREE.Vector3(), Z = new WeakMap();
  // ближнее раньше; огромное (небо, земля) в конце
  r.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (Z.get(a.object) ?? a.z) - (Z.get(b.object) ?? b.z) || a.id - b.id);
  r.render = (S, cam) => {
    if (on || window.NOFAST || !S.isScene || S.children.length < 2) return base(S, cam); on = true;
    S.updateMatrixWorld(); if (!cam.parent) cam.updateMatrixWorld(); fc.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); fs.length = 0; const back = [], sh = r.shadowMap.enabled && (r.shadowMap.autoUpdate || r.shadowMap.needsUpdate); let pt = false;
    // солнце выключено: карта теней ни на что не влияет, не пересчитываем
    let caster = 0, lit = 0; S.traverseVisible((l) => { if (l.isLight && l.castShadow) { caster++; if (l.intensity > 0 || !l.shadow.map) lit++; } }); const au = r.shadowMap.autoUpdate, skip = sh && caster && !lit; if (skip) r.shadowMap.autoUpdate = false;
    S.traverseVisible((l) => { if (sh && l.isLight && l.castShadow && l.intensity > 0) { if (l.isPointLight) pt = true; else { l.shadow.updateMatrices(l); fs.push(l.shadow.getFrustum().clone()); } } });
    const E = cam.matrixWorld.elements, ex = E[12], ey = E[13], ez = E[14];
    S.traverseVisible((o) => { if (!o.isMesh) return; const g0 = o.geometry, m = o.material, sk = o.isSkinnedMesh; if (!g0?.attributes?.position) return;
      if (!o.isInstancedMesh) { const q = sk ? null : fast(g0); if (!g0.boundingSphere) g0.computeBoundingSphere(); if (q) { q.boundingSphere = g0.boundingSphere; q.boundingBox = g0.boundingBox; q.drawRange = g0.drawRange; o.geometry = q; back.push(() => { o.geometry = g0; }); } sph.copy(g0.boundingSphere).applyMatrix4(o.matrixWorld); const c = sph.center; Z.set(o, sph.radius > 7 ? 1e6 + sph.radius : Math.hypot(c.x - ex, c.y - ey, c.z - ez) - sph.radius); return; }
      const n = o.count; if (!n) return; const q = fast(g0), gg = q || g0; if (!g0.boundingSphere) g0.computeBoundingSphere(); const bs = g0.boundingSphere, k0 = m.onBeforeCompile && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || m.isShaderMaterial, special = m.isShaderMaterial || pt; if (q) { q.boundingSphere = bs; q.drawRange = g0.drawRange; o.geometry = q; back.push(() => { o.geometry = g0; }); }
      if (special || !o.frustumCulled && m.depthTest === false) return; const A = o.instanceMatrix.array, both = [], one = [], two = []; let near = 1e9;
      for (let i = 0; i < n; i++) { M.fromArray(A, i * 16); if (Math.abs(M.elements[0]) + Math.abs(M.elements[1]) + Math.abs(M.elements[2]) < 1e-7 && Math.abs(M.elements[5]) + Math.abs(M.elements[4]) + Math.abs(M.elements[6]) < 1e-7) continue; M2.multiplyMatrices(o.matrixWorld, M); sph.copy(bs).applyMatrix4(M2); if (k0) sph.radius = sph.radius * 1.25 + .05; const a = fc.intersectsSphere(sph), b = sh && o.castShadow && fs.some((f) => f.intersectsSphere(sph)); if (a) near = Math.min(near, sph.center.distanceTo(V.set(ex, ey, ez)) - sph.radius); if (m.transparent) { if (a || b) both.push(i); } else if (a && b) both.push(i); else if (a) one.push(i); else if (b) two.push(i); }
      Z.set(o, near); if (both.length === n) return;
      const L = both.concat(one, two), atts = [o.instanceMatrix]; if (o.instanceColor) atts.push(o.instanceColor); for (const k in gg.attributes) if (gg.attributes[k].isInstancedBufferAttribute) atts.push(gg.attributes[k]);
      for (const a of atts) { if (a.count < n) return; } for (const a of atts) { const s = a.itemSize, src = a.array, old = src.slice(0, n * s); L.forEach((i, j) => { for (let c = 0; c < s; c++) src[j * s + c] = old[i * s + c]; }); const ur = a.updateRanges.slice(); a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(s, L.length * s)); a.needsUpdate = true; back.push(() => { src.set(old, 0); a.clearUpdateRanges(); ur.forEach((u) => a.updateRanges.push(u)); a.needsUpdate = true; }); }
      const r0 = o.onBeforeRender, s0 = o.onBeforeShadow, cnt = both.length + one.length, vis = o.visible; o.count = L.length; if (!L.length) o.visible = false; o.onBeforeRender = function (...a) { o.count = cnt; r0.apply(this, a); }; o.onBeforeShadow = function (...a) { o.count = L.length; s0.apply(this, a); };
      back.push(() => { o.count = n; o.visible = vis; if (r0 === THREE.Object3D.prototype.onBeforeRender) delete o.onBeforeRender; else o.onBeforeRender = r0; if (s0 === THREE.Object3D.prototype.onBeforeShadow) delete o.onBeforeShadow; else o.onBeforeShadow = s0; });
    });
    try { base(S, cam); } finally { back.reverse().forEach((f) => f()); if (skip) r.shadowMap.autoUpdate = au; on = false; }
  };
  return r;
};
