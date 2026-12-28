// «Шестой»: кадры в стиле референса. window.shot(имя) -> jpeg
import {THREE, V, W, H, rnd, reseed} from './lib.js';
import {person} from './body.js';
import {square, roof} from './locs.js';
import {createLook} from './look.js';
import {loadHair} from './vhair.js';

const cam = (fov, pos, at) => { const c = new THREE.PerspectiveCamera(fov, W / H, .1, 300); c.position.set(...pos); c.lookAt(...at); c.updateMatrixWorld(); return c; };
const hero = (sc, k, x, z, ry = 0, y = 0, o) => { const p = person(k, o); p.position.set(x, y, z); p.rotation.y = ry; sc.add(p); return p; };
// свой свет локации убираем: свет и постобработку даёт look.js
const unlight = (sc) => { const L = []; sc.traverse((o) => (o.isHemisphereLight || o.isDirectionalLight) && L.push(o)); L.forEach((l) => l.removeFromParent()); };

const SHOTS = {
  // Вера крупно на вечерней улице
  verac: () => { window.TONE = 'copper'; const s = SHOTS.vera(); window.TONE = ''; return s; },
  vera: () => { const sc = new THREE.Scene(); square(sc, {evening: true}); unlight(sc);
    const v = hero(sc, 'vera', 0, 7, -.04, 0, {f: {who: 'vera', emo: 'calm'}}); v.head.rotation.set(.04, 0, -.03); v.arms[0].rotation.z = -.1; v.arms[1].rotation.z = .1;
    return {sc, preset: 'sunset', cam: cam(21, [0, 4.75, 17.4], [0, 4.52, 7]), head: V(0, 4.6, 7.6), sub: ['НЕ СПАЛ?', '#ff9ac8']}; },
  // Артём крупно, позади падает Гром
  hook: () => { const sc = new THREE.Scene(); square(sc, {evening: true}); unlight(sc);
    const a = hero(sc, 'artem', -.55, 8, .2); a.head.rotation.set(.1, -.05, -.09);
    const g = hero(sc, 'grom', 3.7, 0, -.25, 9.3); g.rotation.z = 2.25; g.arms[0].rotation.z = -2.4; g.arms[1].rotation.z = 2; g.legs[0].rotation.z = -.4;
    return {sc, preset: 'sunset', cam: cam(33, [-.1, 5.05, 16.3], [0, 4.85, 0]), head: V(-.55, 4.6, 8.6), sub: ['УРОНИТЬ', '#fff']}; },
  // ночная крыша, оба
  roof: () => { const sc = new THREE.Scene(); roof(sc); unlight(sc);
    const v = hero(sc, 'vera', 1.05, 4, -.3, 0, {f: {who: 'vera', emo: 'smile'}}); const a = hero(sc, 'artem', -1.2, 3.4, .35, 0, {f: {who: 'artem', emo: 'calm'}}); v.head.rotation.set(.02, -.2, .1); a.head.rotation.y = .2;
    return {sc, preset: 'night', cam: cam(30, [0, 5.6, 19], [0, 4.2, 3]), head: V(0, 4.6, 4.4), sub: ['ТЫ ЖИВОЙ', '#ff9ac8']}; },
};

window.shot = async (name) => {
  await loadHair(); await document.fonts.load('900 90px Inter'); reseed(name.length * 911 + 7);
  const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.setSize(W, H);
  const look = createLook(r), s = SHOTS[name](); look.apply(s.sc, s.preset, s.head, {size: 12}); look.render(s.sc, s.cam, {focus: s.cam.position.distanceTo(s.head)});
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0);
  const [t, col] = s.sub; x.font = '900 82px Inter'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = '#201c28'; x.strokeText(t, W / 2, 1420); x.fillStyle = col; x.fillText(t, W / 2, 1420);
  r.dispose(); return c.toDataURL('image/jpeg', .93).split(',')[1];
};
