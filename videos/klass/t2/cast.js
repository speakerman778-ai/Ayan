// Герои: 18 лет, свои лица
const H = (k, c, o = {}) => ({k, c, ...o});
export const CAST = {
  sasha: {skin: ['#f0bf9c', '#cf9274', '#7d4d40'], hair: H('messy', ['#8f5f3f', '#5f3c29', '#3f271c', '#c99463'], {fringe: 1}), brow: '#23140f', iris: ['#6f7f86', '#2d3a42'], lips: '#a65a4c', eyeH: 27, eyeW: 48, jaw: .92, blush: .16, scratch: 1, hollow: .26, bags: .25},
  gleb: {skin: ['#e6b18c', '#c18563', '#734537'], hair: H('messy', ['#54403a', '#352623', '#1f1615', '#8b6f60'], {fringe: .62}), brow: '#120c0b', iris: ['#6a4526', '#2b190e'], lips: '#9c5244', eyeH: 25, jaw: 1.02, blush: .14, browT: 17, hollow: .22},
  max: {skin: ['#f3c5a4', '#d3997b', '#805142'], hair: H('messy', ['#d3a868', '#a07743', '#6d4e2c', '#f3d79f'], {fringe: .45}), brow: '#5a3c20', iris: ['#5f7f98', '#22394c'], lips: '#a8604f', eyeH: 25, jaw: .98, blush: .2, hollow: .25},
  liza: {fem: 1, skin: ['#f7cdb0', '#dba088', '#8a5850'], hair: H('bob', ['#8a4a38', '#5c2c23', '#3a1a16', '#c37a63'], {len: 236}), brow: '#2a1512', browT: 9, iris: ['#5d7a52', '#23351f'], lips: '#b04f4c', eyeH: 31, eyeW: 50, irisR: 23, chin: 300, mouthW: 50, blush: .26, hollow: .14, socket: .34},
  teacher: {fem: 1, skin: ['#ecc9b6', '#c99e8c', '#7e5a53'], hair: H('bun', ['#8b8289', '#5e565f', '#3d373f', '#bdb4b8']), brow: '#3a3038', browT: 8, browY: -4, iris: ['#8d9fae', '#3e4d5a'], irisR: 22, pupil: .4, lips: '#a9555a', eyeH: 27, eyeW: 48, jaw: .88, chin: 316, mouthW: 58, hollow: .3, socket: .4, age: .4, bags: .22, blush: .12},
};
