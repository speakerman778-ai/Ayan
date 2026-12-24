# класс со спины: из пробной сцены main.js делаем room(t, o) — светлый, с настройками
s=open('main.js').read(); i=s.index("  desk: (t) => {"); j=s.index("};\nconst ORD"); r=s[i:j]
def R(a,b):
    global r
    assert a in r,a[:60]; r=r.replace(a,b)
R("  desk: (t) => { const k = flick(t + 9), T0 = .45, u = t - T0, z = 1 + .03 * t,","export const room = (c, t, o = {}) => { const {T0 = -50, nk = 1, z0 = 1, zk = .03, fx = 540, fy = 900, txt = '12 ≠ 13', tn, book = 1} = o, k = .85 + .15 * flick(t + 9), u = t - T0, z = z0 + zk * t,")
R("c.translate(-W / 2, -900);","c.translate(-fx, -fy);")
R("chalk(c, '12 ≠ 13', 560, 500, 120, .85, -.02)","o.draw ? o.draw(c) : chalk(c, txt, 560, 500, 120, .9, -.02)")
R("windowPane(c, 20, 300, 150, 380, t)","windowPane(c, 20, 300, 150, 380, t, nk)")
R("[[0, '#3a2a1f'], [1, '#120c0a']]","[[0, '#b98a62'], [1, '#8f6545']]"); R("'rgba(0,0,0,.38)', 3","'rgba(70,40,20,.35)', 3"); R("'rgba(0,0,0,.25)', 2.5","'rgba(70,40,20,.22)', 2.5")
R("c.fillRect(-100, 960, 1300, 1000)","c.fillRect(-300, 960, 1700, 1500)")
a=r.index("    c.save(); c.translate(790, 640)"); b=r.index("    // ряды одноклассников"); r=r[:a]+"    if (o.teacher !== 0) { c.save(); c.translate(o.tx ?? 790, 640); c.scale(.30, .30); tfig(c, t, {tilt: .10 * ss(.7, .95, u), ...(o.tf || {})}); c.restore(); }\n"+r[b:]
R("'#3a261c', '#2e3b4d'","'#5f3c29', '#5877a6'"); R("'#a07c4c', '#4a4038'","'#d3a868', '#e3a94a'"); R("'#1d1512', '#5a3530'","'#2b2530', '#b98ac0'"); R("'#6b4630', '#39443a'","'#c56a38', '#5f8f6a'"); R("'#24110f', '#4d4a58'","'#5c2c23', '#7fb3c9'")
R("[[0, '#4c3524'], [.5, '#8a623f'], [1, '#4a3322']]","[[0, '#b07c50'], [.5, '#d6a271'], [1, '#a87549']]"); R("'#17171b'; c.fillRect(x - w * .9","'#5d6470'; c.fillRect(x - w * .9")
R("turn: d * 1.15 * settle(u - .10 - .07 * i, 2.4, 8)","turn: tn != null ? tn(t, i, d) : d * 1.15 * settle(u - .10 - .07 * i, 2.4, 8)")
R("'rgba(0,0,0,.6)'; c.beginPath(); c.ellipse(560, 1575","'rgba(40,20,10,.35)'; c.beginPath(); c.ellipse(560, 1575"); R("c.fillStyle = '#1b1c20'; for (const q of [230","c.fillStyle = '#5d6470'; for (const q of [230")
R("[[0, '#7b5638'], [.5, '#c08d5c'], [1, '#6d4a2f']]","[[0, '#d09c69'], [.5, '#e9bd88'], [1, '#c28f5e']]"); R("[[0, '#4c3322'], [.5, '#8a6040'], [1, '#432d1e']]","[[0, '#94663f'], [.5, '#b98352'], [1, '#8a5e3a']]")
R("'#2b1d19', cloth: '#7a3a34'","'#54403a', cloth: '#c05a4b'"); R("turn: -.7 * ss(0, .35, t)","turn: o.gt ?? -.7 * ss(0, .35, t)")
R("'#26272c'","'#5d6470'"); R("[[0, '#7b5535'], [1, '#a8784c']]","[[0, '#b9834f'], [1, '#dba66f']]"); R("[[0, '#b0804f'], [1, '#6e4a2e']]","[[0, '#e2ae77'], [1, '#b07c4d']]")
R("'#5a4c4a' : '#1a161d'","'#8a7a76' : '#4a424c'"); R("al('#1a161d', 0)","al('#4a424c', 0)"); R("'#d9d2c2' : '#b7b0a2'","'#fffdf5' : '#e6e0d2'")
k=r.index("c.restore(); post(c, t);"); r=r[:k]+"c.restore(); };\n"
R("dust(c, t, 80, [200, 200, 760, 1400], '#ffe8c4', .5 * k);","dust(c, t, 60, [200, 200, 760, 1400], '#fff6e0', .5 * k);")
open('room.js','w').write("// Класс со спины (сгенерировано mkroom.py из пробной сцены)\nimport {poly, cl, lerp, ss, rnd, ns, mix, al, shape, line, blur, rad, lin, spring, settle} from './draw.js'; import {W, H, back, wall, board, chalk, windowPane, lamp, cone, dust, flick} from './scene.js'; import {tfig} from './parts.js';\n"+r)
