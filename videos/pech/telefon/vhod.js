// вход для страницы телефона: та же сцена, что и в облаке. Картинки и модели лежат пачками pak*.bin (upakovka.py)
import * as THREE from 'three'; import '../main.js';
const MT = {png: 'image/png', jpg: 'image/jpeg', gltf: 'model/gltf+json', json: 'application/json'}, U = new Map(), norm = (u) => String(u).replace(location.origin, '').replace(/^\.?\//, '').replace(/^.*?(?=(as|bk|sneg|fon)\/)/, '');
for (const n of ['pak1.bin', 'pak2.bin']) { const b = await window.fetch0(n), k = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))); for (const [f, o, l] of J) U.set(f, URL.createObjectURL(new Blob([new Uint8Array(b, 4 + k + o, l)], {type: MT[f.split('.').pop()] || 'application/octet-stream'}))); }
const na = (u) => U.get(norm(u)) || u; THREE.DefaultLoadingManager.setURLModifier((u) => /^(blob|data):/.test(u) ? u : na(u)); const f0 = window.fetch.bind(window); window.fetch = (u, o) => f0(typeof u === 'string' && !/^blob:/.test(u) ? na(u) : u, o);
await window.init();
