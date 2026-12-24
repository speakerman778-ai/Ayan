// Герои «Папа звонит раз в год»
import {CAST} from '../klass/t2/scene.js'; import {KIDS} from '../klass/t2/parts.js'; import {WEAR} from '../klass/t2/body.js';
const D = (b, o, h) => ({...CAST[b], scratch: 0, ...o, hair: {...CAST[b].hair, ...h}});
KIDS.denis = [D('gleb', {skin: ['#efbf9d', '#cc9474', '#7a4c3e'], brow: '#3a2618', iris: ['#5f8a94', '#22404a'], jaw: .97, browT: 15}, {c: ['#8a6242', '#5d4029', '#3c281a', '#c79a6c'], fringe: .78}), 'hood', ['#5f7f9c', '#33485e']];
KIDS.mama = [D('liza', {skin: ['#f2c7ab', '#d49c82', '#84554b'], brow: '#4a3126', iris: ['#5f8a94', '#22404a'], lips: '#b0564f', age: .55, bags: .3, blush: .24, chin: 310, eyeH: 28, fig: {f: .84, a: 112, e: 148, h: 158, w: 262, hp: 330, l: 52, lr: 61}}, {c: ['#8c5f45', '#63412f', '#40291e', '#c99f80'], len: 95}), 'knit', ['#b5654f', '#6d352b']];
KIDS.papa = [D('gleb', {skin: ['#e9b896', '#c48b6c', '#734838'], brow: '#5a5350', iris: ['#5f8a94', '#22404a'], age: .45, bags: .35, hollow: .36, jaw: 1.02, browT: 18}, {c: ['#8d8784', '#66605f', '#464142', '#c4bfbb'], fringe: .42}), 'tee', ['#7c8f6d', '#4c5a43']];
KIDS.slava = [D('gleb', {skin: ['#d9ab88', '#b17d60', '#66402f'], brow: '#3d3835', iris: ['#7d8a86', '#2d3836'], age: .8, bags: .5, hollow: .5, jaw: 1.06, browT: 20, scratch: 0}, {c: ['#6d6763', '#4c4745', '#2f2c2d', '#a19a94'], fringe: .3}), 'hood', ['#6a6047', '#3a3427']];
Object.assign(WEAR, {slava: {leg: ['#4a4a4e', '#2c2c31'], shoe: '#2f2a2a', sole: '#1c1a1b'}, denis: {leg: ['#555b69', '#343843'], shoe: '#8d5a45', sole: '#5b3a2e'}, mama: {leg: ['#5b6070', '#3a3d4a'], shoe: '#c58d86', sole: '#93605b'}, papa: {leg: ['#555b69', '#343843'], shoe: '#3a3339', sole: '#222'}});
export {KIDS, CAST};
