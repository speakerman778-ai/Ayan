// Герои: 18 лет, свои лица
const H = (k, c, o = {}) => ({k, c, ...o});
export const CAST = {
  sasha: {skin: ['#dba583', '#a96f55', '#4a2a28'], hair: H('messy', ['#6b4630', '#2f1d16', '#140c0b', '#a8764e'], {fringe: 1}), brow: '#23140f', iris: ['#6f7f86', '#2d3a42'], lips: '#a65a4c', eyeH: 27, eyeW: 48, jaw: .92, blush: .16, scratch: 1, hollow: .26, bags: .25},
  gleb: {skin: ['#d49c78', '#9d654b', '#432624'], hair: H('messy', ['#3a2a25', '#17100f', '#090708', '#6d5346'], {fringe: .62}), brow: '#120c0b', iris: ['#6a4526', '#2b190e'], lips: '#9c5244', eyeH: 25, jaw: 1.02, blush: .14, browT: 17, hollow: .22},
  max: {skin: ['#e0ad8b', '#ad765a', '#4c2d29'], hair: H('messy', ['#a98250', '#5a3f24', '#2a1c12', '#e0bf86'], {fringe: .45}), brow: '#5a3c20', iris: ['#5f7f98', '#22394c'], lips: '#a8604f', eyeH: 25, jaw: .98, blush: .2, hollow: .25},
  liza: {fem: 1, skin: ['#e8b797', '#b8806a', '#532f30'], hair: H('bob', ['#5a3026', '#24110f', '#0f0708', '#94594a'], {len: 236}), brow: '#2a1512', browT: 9, iris: ['#5d7a52', '#23351f'], lips: '#b04f4c', eyeH: 31, eyeW: 50, irisR: 23, chin: 300, mouthW: 50, blush: .26, hollow: .14, socket: .34},
  teacher: {fem: 1, skin: ['#b9aaa4', '#857672', '#2f282d'], hair: H('bun', ['#5c5658', '#1d1a1e', '#0b0a0d', '#9b9498']), brow: '#141014', browT: 7, browY: -6, iris: ['#a9b3b6', '#59646a'], irisR: 19, pupil: .22, lips: '#7c4448', eyeH: 30, eyeW: 49, jaw: .82, chin: 334, mouthW: 62, hollow: .62, socket: .72, age: .55, bags: .5, glint: 0, ear: true},
};
