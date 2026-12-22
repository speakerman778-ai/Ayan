// Гриша: лицо, руки с настоящим хватом. Кисть ставится так, чтобы ось предмета прошла ровно через кулак
import * as THREE from 'three';
import {V, tile, mesh, group, lerp, inked, waterMat, sph} from '../vanna/film/kit.js'; import {limb} from '../vanna/film/people.js'; import {kpart, kmat, META, setM, fuzz} from './kparts.js';
export const makeGrisha = () => { const PJ = fuzz(tile('pj'), '#e8fff4', .5);
  const G0 = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), F = META.face; G0.add(body); body.add(head, kpart('torso', 1), kpart('neck')); head.position.y = .72; head.add(kpart('head', 1), kpart('mask'));
  const mouth = kpart('mouth'), line = kpart('line'); mouth.position.set(...F.mouth); line.position.set(...F.mouth); head.add(mouth, line);
  const eyes = F.eye.map((e) => { const q = setM(kpart('eye'), e); head.add(q); return q; }), lids = F.eye.map((e) => { const q = setM(kpart('lid'), e); head.add(q); return q; }), brows = F.brow.map((e, i) => { const q = setM(kpart('brow' + 'LR'[i]), e); head.add(q); return q; });
  const hands = [], arms = [-1, 1].map((s, i) => { const o = kpart('handopen', 1), g = kpart('handgrip', 1), c = kpart('cuff', 1), h = group(o, g, c); if (!i) h.scale.x = -1; hands.push([o, g, h]); const a = limb([.094, .094, .086, .078, .066], PJ, .0068, h, .36, .345); body.add(a); return a; });
  const uvA = arms.map((a) => a.children[0].geometry.attributes.uv); uvA.forEach((u) => { for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2); });
  const legs = [-1, 1].map((s, i) => { const f = kpart('foot', 1), h = group(f); if (i) h.scale.x = -1; const a = limb([.13, .125, .112, .105, .095, .092], PJ, .007, h, .38, .37); body.add(a); a.userData.f = h; return a; });
  const Z = V(0, 0, 1), q1 = new THREE.Quaternion(), M = new THREE.Matrix4(), bx = V(), by = V(), bz = V(), GR = V(...META.grip), wm = waterMat(), sweat = [0, 1, 2].map(() => { const d = mesh(sph(.022, 14), wm, {shadow: false}); head.add(d); return d; });
  // hold: {p — точка предмета, ax — ось предмета, k — куда смотрят костяшки} в осях тела
  G0.userData.pose = (o = {}) => {
    const {t = 0, yaw = 0, pitch = 0, roll = 0, lean = 0, side = 0, brow = 0, frown = 0, open = 0, smile = 0, wide = 1, shut = false, holdL, holdR, armL, armR, legL, legR, showLegs = false, hit = 0, big = 1, sweaty = 0, wild = 0} = o;
    body.rotation.set(lean, 0, side); const br = 1 + .012 * Math.sin(t * 3.1); body.scale.set(br, 1, br); head.rotation.set(pitch + Math.sin(t * 2.3) * .015 + .24 * hit, yaw + Math.sin(t * 1.7) * .02, roll); head.position.y = .72 - .05 * hit;
    const bk = Math.abs(((t * .41) % 1) - .5) < .02 || shut; eyes.forEach((e) => { e.visible = !bk; e.scale.set(lerp(1, wide, .8), wide, 1); }); lids.forEach((l) => (l.visible = bk));
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.copy(b.userData.p0).add(V(-s * .010 * frown, .016 * brow - .016 * frown, .004)); b.quaternion.copy(b.userData.q0).multiply(q1.setFromAxisAngle(Z, s * (.34 * frown - .2 * brow))); });
    const op = open > .18; mouth.visible = op; mouth.scale.set((1 + .5 * smile) * big, (.35 + 1.05 * open) * (1 + (big - 1) * .6), 1); line.visible = !op; line.scale.set(1 + .35 * smile, 1 + smile * 1.6, 1);
    body.updateMatrixWorld(true); [-1, 1].forEach((s, i) => {
      const H = i ? holdR : holdL, sh = V(s * .158, .570, .01), pole = V(s * .8, -.75, -.35); hands[i][0].visible = !H; hands[i][1].visible = !!H; const h = hands[i][2];
      if (H) { // базис кисти: x — ось предмета, -y(Blender)=+z — костяшки
        bx.copy(H.ax).normalize(); bz.copy(H.k || V(0, -.25, 1)); bz.addScaledVector(bx, -bz.dot(bx)).normalize(); by.crossVectors(bz, bx); const X = bx.clone().multiplyScalar(i ? 1 : 1); h.scale.x = i ? -1 : 1; h.quaternion.setFromRotationMatrix(M.makeBasis(X, by, bz)); const g = V(0, GR.y, GR.z).applyQuaternion(h.quaternion), w = H.p.clone().sub(g); arms[i].userData.set(sh, w, H.pole || pole); h.position.copy(w);
      } else { const tg = (i ? armR : armL) || V(s * .36, .02, .28), T = arms[i].userData.set(sh, tg, pole); bz.copy(T); by.set(-s * .25, .2, -1).addScaledVector(bz, -by.dot(bz)).normalize(); bx.crossVectors(by, bz); h.scale.x = i ? -1 : 1; h.quaternion.setFromRotationMatrix(M.makeBasis(bx, by, bz)); }
      const L = legs[i]; L.visible = showLegs; if (showLegs) { const l = i ? legR : legL, K = L.userData.set(V(s * .13, -.05, .06), l, V(0, .3, 1)); by.copy(K).negate(); bx.set(1, 0, 0).addScaledVector(by, -by.x).normalize(); bz.crossVectors(bx, by); L.userData.f.quaternion.setFromRotationMatrix(M.makeBasis(bx, by, bz)); }
    });
    sweat.forEach((d, i) => { const k = (t * 1.1 + i * .33) % 1; d.visible = sweaty > 0; d.position.set([-.17, .14, .21][i], .34 - k * .26, [.215, .235, .14][i]); const z = sweaty * Math.min(1, k * 5) * (1 - k * k); d.scale.set(z, z * 1.5, z); });
  };
  G0.userData.body = body; G0.userData.head = head; return G0;
};
