import {KissCtx} from './KissCtx';
import React from 'react';
import {useLook} from './Looks';
import {FaceFlush, FlushSteam} from './Flush';
import {useHeadStyle, BoyHead2} from './HeadV2';
import {SpecialEye, Fx, EyeKind, FxKind} from './ExprFx';

/* Тим — bust in the big-eye webcomic manner (style study of the author's reference, own character: sandy hair, blue eyes, hoodie).
   Same construction and unit system as AnimeGirl (Даша): origin = midpoint between the eyes, eye centres ±123,
   1 unit = ½ px of the 576-wide reference. Every outline, position and stroke was measured on the boy close-up with a PIL scan
   and traced with a 50 % onion overlay:
   hair silhouette 20, face 20, chin 18, neck 10, lid bar 20 with 30-tall clubs, eye contour 7 (12 at the bottom), iris ring 8,
   nose 10, mouth 10, hair strands 10 in a darker hair colour (not ink), shine strokes 20. */
export type BoyExpr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush' | 'talk' | 'angry' | 'sad' | 'sleep' | 'evil'
	| 'rage' | 'doom' | 'cringe' | 'dread' | 'bored' | 'meh' | 'cocky' | 'proud' | 'sideeye' | 'panic' | 'stunned' | 'worry' | 'scream'
	| 'inlove' | 'starry' | 'excited' | 'joy' | 'dreamy' | 'shy' | 'caught' | 'tender' | 'pout' | 'cry' | 'teary' | 'happycry' | 'innocent' | 'kiss'
	| 'confused' | 'alert' | 'snore' | 'drowsy';
export type BoyProps = { /** seen from behind: no face, back of the head */ back?: boolean; headOnly?: boolean; hairLen?: number; neckEnd?: number;x: number; y: number; s?: number; expr: BoyExpr; t?: number; look?: number; lookY?: number; mouth?: number; tilt?: number; speak?: boolean; flush?: number};

const INK = '#1f1410';
const SKIN = '#fadccb';
const SKIN_SH = '#efc6b2';
// sandy / light-golden hair, own hue; lightness steps follow the reference (crown light → lower locks dark)
const HAIR_TOP = '#bb8d4a';
const HAIR = '#a97a3a';
const HAIR_DK = '#8a5e26';
const HAIR_BOT = '#6c4618';
const HAIR_LINE = '#5e3c12';
const HAIR_HI = '#ecc994';
const IRIS_DK = '#173a6a';
const IRIS = '#3c76b6';
const IRIS_LT = '#93c8ee';
const PUPIL = '#0c1d36';
const LW = 20;

let uid = 0;

/* ---------- hair silhouette: centre line of the outline, ray-traced on the reference every 2° (lock tip → crown → lock tip) ---------- */
type Pt = [number, number];
const SIL: Pt[] = [
	[-312, 136], [-324, 125], [-332, 115], [-340, 105], [-347, 95], [-353, 85], [-359, 75], [-364, 65], [-369, 55], [-374, 45], [-378, 35], [-382, 25], [-386, 15], [-390, 0], [-393, -40], [-393, -83],
	[-388, -100], [-394, -114], [-403, -127], [-411, -140], [-417, -154], [-421, -168], [-425, -183], [-425, -198], [-424, -213], [-422, -228], [-416, -243], [-410, -257], [-401, -271],
	[-390, -285], [-392, -298], [-396, -313], [-399, -328], [-401, -343], [-401, -358], [-400, -372], [-398, -387], [-394, -401], [-388, -415], [-382, -428], [-374, -441], [-366, -453], [-355, -463], [-345, -474], [-333, -483], [-321, -492],
	[-317, -507], [-314, -523], [-309, -538], [-302, -552], [-293, -564], [-283, -576], [-272, -586], [-259, -594], [-246, -602], [-232, -608], [-218, -613], [-204, -617], [-188, -619],
	[-176, -627], [-165, -638], [-153, -648], [-140, -656], [-127, -664], [-112, -669], [-98, -674], [-83, -677], [-68, -679], [-53, -680], [-38, -679], [-22, -676], [-7, -672], [7, -667],
	[22, -671], [37, -679], [53, -685], [70, -689], [85, -690], [102, -692], [118, -690], [134, -688], [150, -684], [165, -679], [180, -673], [193, -664], [205, -652], [216, -640],
	[232, -636], [249, -634], [267, -631], [284, -627], [300, -620], [315, -612], [329, -603], [342, -592], [354, -580], [364, -566], [372, -551], [379, -536], [385, -519],
	[398, -508], [410, -496], [419, -482], [428, -468], [435, -453], [440, -435], [441, -416], [437, -398], [431, -380], [427, -364], [420, -348],
	[413, -332], [418, -315], [425, -302], [432, -288], [438, -273], [443, -258], [445, -242], [445, -227], [444, -211], [440, -196], [435, -181], [428, -167], [418, -153], [406, -141],
	[400, -126], [407, -110], [413, -92], [415, -74], [415, -56], [413, -39], [408, 0], [398, 40], [382, 72], [360, 100], [336, 124], [318, 136],
];
/** Catmull-Rom through the points → cubic Béziers */
const smooth = (p: Pt[]) => {
	let d = `M ${p[0][0]} ${p[0][1]}`;
	for (let i = 0; i < p.length - 1; i++) {
		const a = p[Math.max(0, i - 1)];
		const b = p[i];
		const c = p[i + 1];
		const e = p[Math.min(p.length - 1, i + 2)];
		d += ` C ${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0]} ${c[1]}`;
	}
	return d;
};
const silhouette = smooth(SIL) + ' L 292 40 L -292 40 Z';
// curl hooks at the scallop indents (ink), traced: [indent point, curl direction]
const HOOKS: [Pt, -1 | 1][] = [
	[[-390, -285], -1],
	[[-388, -100], -1],
	[[420, -348], 1],
	[[400, -126], 1],
];

/* ---------- fringe: zig-zag edge traced from the skin boundary (ink centre line) ---------- */
const ZIG: Pt[] = [
	[-318, 134], [-310, 100], [-300, 50], [-290, -30], [-279, -100], [-266, -176], [-252, -74],
	[-200, -114], [-140, -180], [-114, -86], [-42, -170], [6, 42], [76, -174],
	[110, -80], [198, -172], [202, -8], [214, -32], [282, -70], [304, 0], [312, 60], [320, 134],
];
const fringeFill = `M ${ZIG.map(([a, b]) => `${a} ${b}`).join(' L ')} L 330 -260 L 0 -560 L -330 -260 Z`;
const fringeEdge = `M ${ZIG.map(([a, b]) => `${a} ${b}`).join(' L ')}`;

// strands in a darker hair colour, traced
const STRANDS = [
	'M -197 -542 Q -204 -490 -207 -467 Q -244 -400 -247 -367 Q -254 -300 -252 -247 Q -256 -214 -267 -197',
	'M -287 -397 Q -318 -330 -327 -267 Q -334 -210 -332 -167',
	'M -57 -577 Q -66 -460 -72 -367 Q -84 -320 -82 -307 Q -82 -270 -67 -247 Q -54 -222 -37 -197',
	'M 43 -627 Q 42 -500 38 -367',
	'M 123 -587 Q 150 -530 158 -467 Q 166 -390 168 -317 Q 174 -250 188 -197',
	'M 263 -527 Q 288 -470 293 -407 Q 304 -320 308 -247 Q 310 -200 303 -167',
];
// peach-light shine strokes on the crown
const SHINE = ['M -234 -466 Q -170 -512 -92 -534', 'M -40 -564 Q 30 -580 96 -568', 'M 150 -546 Q 214 -520 256 -466'];


/* ---------- other boy hairstyles (2026-12-17, own shapes): chosen by look.bstyle; 'curly' = the traced one above ---------- */
export type BoyHairStyle = 'curly' | 'short' | 'side' | 'spiky' | 'messy' | 'long' | 'fluffy' | 'fluffy2' | 'tousled' | 'tousled2' | 'medium' | 'medium2' | 'jagged' | 'jagged2' | 'helmet' | 'helmet2' | 'shag' | 'shag2';
/** front: extra filled + inked locks over the cheeks (drawn under the fringe) */
type HairSet = {sil: string; fill: string; edge: string; strands: string[]; shine: string[]; hooks: boolean; front?: string[]; frontEdge?: string[]; /** fringe drawn over the eyes and brows (locks cover them) */ over?: boolean};
const dome = (rx: number, ry: number, cy: number, f: (k: number) => number, n = 40, sides: Pt[] = [[-312, 136], [-372, 60], [-394, -30]]) => {
	const pts: Pt[] = [...sides];
	for (let i = 0; i <= n; i++) {
		const k = i / n; // 0 = left, 1 = right
		const a = Math.PI * (1.08 - 1.16 * k);
		const r = f(k);
		pts.push([Math.round(Math.cos(a) * rx * r), Math.round(cy - Math.sin(a) * ry * r)]);
	}
	return pts.concat(sides.slice().reverse().map(([x, y]) => [-x, y] as Pt));
};
const poly = (p: Pt[]) => `M ${p.map(([a, b]) => `${a} ${b}`).join(' L ')}`;
const mkSet = (sil: string, zig: Pt[], hooks = false): HairSet => {
	const crown: Pt = [20, -600];
	const tips = zig.filter((q, i) => i > 0 && i < zig.length - 1 && q[1] > zig[i - 1][1] && q[1] > zig[i + 1][1] && Math.abs(q[0]) < 300);
	const L = (a: Pt, b: Pt, k: number): Pt => [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k)];
	return {
		sil: sil + ' L 292 40 L -292 40 Z',
		fill: `${poly(zig)} L 330 -260 L 0 -560 L -330 -260 Z`,
		edge: poly(zig),
		strands: tips.map((q) => { const a = L(crown, q, 0.3), m = L(crown, q, 0.6), b = L(crown, q, 0.86); return `M ${a[0]} ${a[1]} Q ${m[0] + 14} ${m[1]} ${b[0]} ${b[1]}`; }),
		shine: ['M -230 -470 Q -150 -530 -60 -548', 'M 40 -560 Q 130 -556 210 -500'],
		hooks,
	};
};

const jag = (swept: boolean): HairSet => {
	const bump = (k: number, c: number, w: number) => Math.max(0, 1 - Math.abs(k - c) / w);
	const top = dome(430, 455, -250, (k) => 1 + 0.07 * bump(k, 0.34, 0.035) + 0.09 * bump(k, 0.58, 0.03) + 0.05 * bump(k, 0.8, 0.03), 48, []);
	// бока: крупные клочья, кончики разлетаются наружу и вниз к линии челюсти
	const L: Pt[] = [[-276, 290], [-356, 214], [-322, 206], [-430, 128], [-384, 112], [-486, 26], [-428, 8], [-492, -84]];
	const R: Pt[] = [[500, -70], [440, -40], [490, 50], [418, 54], [450, 150], [366, 130], [370, 230], [314, 196], [290, 290]];
	const sil = poly([...L, ...top, ...R]);
	const side = (d: number): Pt[] => [[d * 318, 260], [d * 262, 184], [d * 300, 120], [d * 252, 44], [d * 298, 0]];
	const zig: Pt[] = swept
		? [...side(-1), [-276, -60], [-250, 70], [-214, -80], [-190, 120], [-150, -100], [-120, 30], [-80, -130], [-40, 0], [-10, -150], [40, -60], [80, -180], [120, -90], [160, -200], [200, -120], [236, -10], [272, -90], ...side(1).reverse()]
		: [...side(-1), [-270, -80], [-236, 30], [-210, -120], [-170, -10], [-140, -150], [-90, -40], [-60, -140], [0, 124], [60, -140], [96, -40], [140, -150], [176, -10], [214, -120], [240, 30], [274, -80], ...side(1).reverse()];
	const set = mkSet(sil, zig);
	// глянцевая полоса по макушке и лишние прядки для детали
	set.shine = ['M -300 -400 Q -140 -470 0 -478 Q 140 -470 300 -400', 'M -220 -520 Q -160 -556 -90 -568'];
	set.strands = set.strands.concat([
		'M -340 -300 Q -380 -160 -400 -20', 'M 350 -300 Q 394 -160 410 -10', 'M -330 -40 Q -360 80 -370 180', 'M 340 -40 Q 372 80 372 170',
		'M -120 -560 Q -150 -420 -160 -300', 'M 160 -560 Q 190 -430 200 -300',
	]);
	return set;
};
/* «шлем»-шэгги (2026-12-17, по типу референса автора): гладкая круглая макушка с бликом-полосой,
   к скулам силуэт шире головы и расклёшен рваными клочьями; толстые пряди чёлки до глаз, длинная прядь между глаз;
   боковые пряди поверх щёк свисают ниже челюсти острыми кончиками наружу. */
// кривая через точки: каждый отрезок — квадратичная дуга, контрольная точка сдвинута функцией off (изгиб прядей)
const cq = (pts: Pt[], off: (m: Pt, a: Pt, b: Pt) => Pt, close = false) => {
	let d = `M ${pts[0][0]} ${pts[0][1]}`;
	const all = close ? [...pts, pts[0]] : pts;
	for (let i = 1; i < all.length; i++) {
		const a = all[i - 1], b = all[i];
		const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		const o = off(m, a, b);
		d += ` Q ${Math.round(m[0] + o[0])} ${Math.round(m[1] + o[1])} ${b[0]} ${b[1]}`;
	}
	return close ? d + ' Z' : d;
};
const shag = (swept: boolean): HairSet => {
	const spike = (k: number, c: number, h: number) => (Math.abs(k - c) < 0.013 ? h : 0);
	// гладкий купол + пара выбившихся прядок на макушке
	const top = dome(468, 456, -250, (k) => 1 + 0.01 * Math.sin(k * 21) + spike(k, 0.425, 0.07) + spike(k, 0.6, 0.05), 40, []);
	// левый бок сверху вниз: от макушки расширяется колоколом, клочья всё длиннее наружу и вниз
	const Ld: Pt[] = [[-470, -90], [-500, -40], [-584, -46], [-506, 0], [-496, 18], [-604, 100], [-528, 112], [-596, 214], [-500, 190], [-520, 300], [-440, 248], [-416, 372], [-356, 272], [-318, 384], [-286, 280], [-250, 250]];
	const Rd: Pt[] = [[470, -90], [490, -40], [560, 0], [506, 26], [604, 92], [646, 104], [610, 120], [520, 126], [580, 236], [494, 206], [500, 330], [426, 254], [392, 380], [346, 270], [300, 360], [250, 250]];
	const silPts: Pt[] = [...Ld.slice().reverse(), ...top.slice(3, -3), ...Rd];
	// края клочьев слегка выгнуты наружу-вниз, макушка гладкая
	const sil = cq(silPts, (m, a, b) => (m[1] < -150 ? [0, 0] : [Math.sign(m[0]) * 10, 10]), false);
	const fr: Pt[] = swept
		? [[-312, 60], [-300, -70], [-268, 54], [-250, -110], [-232, -40], [-200, -150], [-150, 0], [-132, -176], [-36, 96], [-14, -184], [30, -40], [60, -200], [92, -120], [124, -64], [156, -216], [220, -80], [250, -196], [290, -30], [302, -120], [312, 60]]
		: [[-312, 60], [-298, -96], [-258, 46], [-236, -160], [-214, -96], [-166, -24], [-148, -178], [-112, -90], [-92, -54], [-66, -188], [8, 100], [62, -180], [116, -50], [146, -186], [170, -110], [204, -30], [232, -158], [268, 34], [292, -100], [312, 60]];
	// пряди чёлки: у чёлки набок все гнутся влево, иначе веером от центра
	const fb = (m: Pt): Pt => (swept ? [-22, 0] : [Math.sign(m[0] - 8) * 20 * Math.min(1, Math.abs(m[0] - 8) / 120), 0]);
	const edge = cq(fr, (m) => fb(m));
	const fill = `${edge} L 340 -260 L 0 -580 L -340 -260 Z`;
	// боковые пряди поверх щёк (внутренний край не заходит дальше x ±236), кончики ниже челюсти наружу
	const side = (d: number, v: number): Pt[] => [[d * 300, -300], [d * 286, -110], [d * 262, 30], [d * (240 + v), 150], [d * 226, 270], [d * (236 + v), 388], [d * 270, 290], [d * (300 - v), 420], [d * 318, 300], [d * (372 + v), 408], [d * 368, 250], [d * (430 + v), 316], [d * 392, 120], [d * 372, -130], [d * 330, -300]];
	const sOff = (d: number) => (m: Pt): Pt => [d * (m[1] > 200 ? 12 : -10), 0];
	const front = ([-1, 1] as const).map((d) => cq(side(d, d < 0 ? 0 : 10), sOff(d), true));
	// обводка без верхней «крышки»: прядь сливается с макушкой
	const frontEdge = ([-1, 1] as const).map((d) => cq(side(d, d < 0 ? 0 : 10).slice(1, -1), sOff(d)));
	const tips = fr.filter((q, i) => i > 0 && i < fr.length - 1 && q[1] > fr[i - 1][1] && q[1] > fr[i + 1][1]);
	const strands: string[] = [];
	tips.forEach((q) => {
		const i = fr.indexOf(q), a = fr[i - 1], b = fr[i + 1];
		// длинная линия от макушки в середину пряди, кончается внутри пряди
		const top0: Pt = [(a[0] + b[0]) / 2 * 0.85, Math.min(a[1], b[1]) - 150];
		const e: Pt = [top0[0] + (q[0] - top0[0]) * 0.8, top0[1] + (q[1] - top0[1]) * 0.8];
		const o = fb(top0);
		strands.push(`M ${Math.round(top0[0])} ${Math.round(top0[1])} Q ${Math.round((top0[0] + e[0]) / 2 + o[0])} ${Math.round((top0[1] + e[1]) / 2)} ${Math.round(e[0])} ${Math.round(e[1])}`);
	});
	strands.push(
		// макушка: пряди сходятся к затылку
		'M -60 -660 Q -170 -520 -230 -330', 'M 60 -662 Q 150 -540 200 -330', 'M -200 -610 Q -320 -460 -360 -280', 'M 200 -606 Q 320 -470 370 -290', 'M 0 -600 Q -20 -480 -30 -320',
		// бока колокола
		'M -420 -160 Q -470 -40 -520 70', 'M -400 0 Q -430 120 -470 220', 'M 420 -150 Q 480 -30 530 80', 'M 410 20 Q 440 140 460 240',
		// боковые пряди на щеках
		'M -320 -60 Q -300 120 -300 300', 'M -350 60 Q -360 200 -390 320', 'M 330 -60 Q 316 120 316 310', 'M 360 60 Q 380 200 404 320',
	);
	return {
		sil: sil + ' L 292 40 L -292 40 Z', fill, edge, strands, hooks: false, front, frontEdge,
		// поперечная светлая полоса по макушке + короткий блик
		shine: ['M -340 -420 Q -170 -496 0 -502 Q 170 -496 340 -420'],
	};
};

/* шлем: сплошная тёмная масса почти без линий, широкий купол с одной полосой-бликом,
   на уровне глаз бока торчат «крыльями» наружу, снизу крупные треугольные клочья у челюсти;
   чёлка низкая, закрывает брови и верх глаз, одна толстая прядь падает между глаз поверх них */
const helmet = (swept: boolean): HairSet => {
	// купол выше и пышнее, с двумя мягкими приподнятыми пучками на макушке
	const bump = (k: number, c: number, w: number) => Math.max(0, 1 - Math.abs(k - c) / w);
	const top = dome(500, 545, -250, (k) => 1 + 0.035 * bump(k, 0.4, 0.16) + 0.03 * bump(k, 0.62, 0.14), 44, []);
	const Ld: Pt[] = [[-250, 280], [-292, 340], [-318, 262], [-372, 330], [-382, 236], [-458, 260], [-430, 150], [-508, 120], [-470, 52], [-570, 14], [-486, -30], [-500, -110]];
	const Rd: Pt[] = [[500, -110], [494, -20], [586, 40], [488, 70], [520, 150], [436, 160], [470, 266], [384, 240], [380, 340], [324, 264], [296, 338], [250, 280]];
	const sil = cq([...Ld, ...top.slice(2, -2), ...Rd], (m) => (m[1] < -150 ? [0, 0] : [Math.sign(m[0]) * 8, 8]));
	// чёлка: несколько длинных острых прядей от макушки, глубокие вырезы между ними, кончики на уровне глаз;
	// толстая прядь между глаз до носа
	const sw = swept ? 26 : 0;
	const fr: Pt[] = [[-312, 80], [-300, -40], [-276 + sw, 34], [-252, -250], [-214 + sw, -34], [-180, -300], [-146 + sw, -56], [-110, -290],
		[40, 150], [112, -300], [150 + sw, -60], [186, -290], [226 + sw, -36], [258, -250], [282, 26], [300, -40], [312, 80]];
	const edge = cq(fr, (m, a, b) => [b[1] > a[1] ? -16 : 18, 0]);
	const fill = `${edge} L 340 -260 L 0 -580 L -340 -260 Z`;
	// пряди по бокам лица, поверх щёк до челюсти
	const side = (d: number): Pt[] => [[d * 300, -300], [d * 282, -60], [d * 256, 80], [d * 238, 210], [d * 254, 306], [d * 288, 236], [d * 300, 340], [d * 338, 250], [d * 372, 304], [d * 380, 100], [d * 362, -200]];
	const sOff = (d: number) => (m: Pt): Pt => [d * (m[1] > 180 ? 8 : -8), 0];
	const front = ([-1, 1] as const).map((d) => cq(side(d), sOff(d), true));
	const frontEdge = ([-1, 1] as const).map((d) => cq(side(d).slice(1, -1), sOff(d)));
	return {
		sil: sil + ' L 292 40 L -292 40 Z', fill, edge, hooks: false, front, frontEdge, over: true,
		// всего пара линий: масса волос сплошная, как в примере
		strands: swept ? ['M -30 -330 Q 0 -140 22 80', 'M -300 -330 Q -330 -160 -340 0', 'M 300 -330 Q 330 -160 340 0'] : ['M -30 -330 Q 0 -140 22 80', 'M -300 -330 Q -330 -160 -340 0', 'M 300 -330 Q 330 -160 340 0'],
		shine: ['M -350 -470 Q 0 -570 350 -470'],
	};
};
const HAIRSETS: Record<BoyHairStyle, HairSet> = {
	curly: {sil: silhouette, fill: fringeFill, edge: fringeEdge, strands: STRANDS, shine: SHINE, hooks: true},
	// короткая аккуратная: плотный купол, чёлка над бровями
	short: mkSet(smooth(dome(372, 400, -250, () => 1)), [[-318, 134], [-312, 0], [-306, -160], [-250, -200], [-180, -182], [-110, -212], [-40, -190], [30, -214], [100, -190], [170, -212], [240, -188], [306, -160], [312, 0], [320, 134]]),
	// косая чёлка: пробор справа, длинная прядь уходит налево на глаз
	side: mkSet(smooth(dome(400, 430, -240, (k) => 1 + 0.05 * Math.sin(k * Math.PI) + 0.03 * k)), [[-318, 134], [-312, 40], [-306, -40], [-262, -20], [-200, -54], [-130, -96], [-60, -130], [20, -160], [100, -196], [160, -236], [196, -200], [236, -160], [276, -120], [302, -40], [312, 40], [320, 134]]),
	// ёжик-шипы: острые пряди вверх и в стороны
	spiky: mkSet(poly(dome(410, 440, -240, (k) => { const q = (k * 11) % 1; return 1 + 0.2 * (1 - Math.abs(q - 0.5) * 2); }, 44)), [[-318, 134], [-306, 40], [-296, -60], [-286, -160], [-240, -60], [-200, -210], [-140, -50], [-86, -220], [-20, -40], [40, -220], [100, -50], [154, -210], [212, -60], [256, -170], [292, -60], [306, 40], [320, 134]]),
	// лохматая: неровные пучки, чёлка до бровей
	messy: mkSet(smooth(dome(410, 440, -240, (k) => 1 + 0.07 * Math.sin(k * 37) + 0.05 * Math.sin(k * 13 + 1))), [[-318, 134], [-306, 40], [-296, -50], [-272, -140], [-226, -40], [-182, -170], [-116, -70], [-64, -176], [6, -36], [52, -170], [120, -66], [172, -176], [228, -50], [270, -150], [300, -40], [310, 40], [320, 134]]),
	// длинная «волчья»: пряди до шеи по бокам
	long: mkSet(smooth(dome(410, 440, -240, (k) => 1 + 0.04 * Math.sin(k * 29), 40, [[-300, 300], [-360, 250], [-400, 120], [-410, -20]])), [[-318, 230], [-300, 120], [-296, -40], [-270, -130], [-220, -30], [-170, -160], [-100, -50], [-40, -170], [20, -40], [80, -170], [150, -60], [210, -160], [260, -40], [300, -40], [306, 120], [320, 230]]),
	// пышная: большой объём, мягкие округлые пучки, чёлка мягкими прядями до бровей, бока закрывают уши
	// растрёпанная пышная: неровные острые пучки по контуру, пряди падают на лоб и глаза, бока до скул
	// средняя аниме-причёска: гладкая макушка, волосы лежат вниз, бока острыми прядями до скул, кончики чуть наружу
	// рваная: гладкая макушка, кончики острыми клочьями наружу по бокам и снизу, длинная прядь между глаз
	jagged: jag(false),
	// то же, чёлка сметена налево, длинная прядь у левого глаза
	jagged2: jag(true),
	helmet: helmet(false),
	helmet2: helmet(true),
	shag: shag(false),
	shag2: shag(true),
	medium: mkSet(smooth(dome(420, 450, -250, (k) => 1 + 0.02 * Math.sin(k * 19), 40, [[-330, 180], [-380, 90], [-350, 110], [-410, 0], [-372, 20], [-428, -100]])) , [[-318, 180], [-290, 80], [-296, -20], [-270, -110], [-236, 10], [-206, -150], [-150, 40], [-110, -170], [-50, 30], [-10, -190], [40, 50], [90, -170], [150, 30], [196, -150], [236, 10], [270, -110], [296, -20], [292, 80], [320, 180]]),
	// то же, чёлка разобрана на пробор набок, пряди длиннее с одной стороны
	medium2: mkSet(smooth(dome(420, 450, -250, (k) => 1 + 0.02 * Math.sin(k * 17), 40, [[-330, 180], [-380, 90], [-350, 110], [-410, 0], [-372, 20], [-428, -100]])), [[-318, 180], [-290, 80], [-296, 0], [-262, 60], [-230, -60], [-176, 70], [-140, -100], [-80, 60], [-40, -130], [20, 30], [60, -160], [110, -40], [140, -200], [196, -120], [236, -10], [270, -110], [296, -20], [292, 80], [320, 180]]),
	tousled: mkSet(poly(dome(470, 480, -235, (k) => { const q = (k * 9 + 0.3) % 1; return 1 + 0.11 * Math.pow(1 - Math.abs(q - 0.5) * 2, 2) + 0.03 * Math.sin(k * 23); }, 60, [[-300, 150], [-372, 120], [-440, 30], [-470, -70]])), [[-318, 150], [-296, 60], [-300, -30], [-276, -120], [-240, -30], [-196, -150], [-160, -10], [-110, -160], [-60, -50], [-10, -170], [40, -20], [96, -160], [150, -40], [200, -150], [240, -20], [280, -110], [298, -10], [306, 70], [320, 150]]),
	// то же, но пряди чуть сметены налево
	tousled2: mkSet(poly(dome(470, 490, -240, (k) => { const q = (k * 8 + 0.6) % 1; return 1 + 0.12 * Math.pow(1 - Math.abs(q - 0.5) * 2, 2) + 0.03 * k; }, 60, [[-300, 150], [-372, 120], [-440, 30], [-470, -70]])), [[-318, 150], [-296, 60], [-300, -10], [-280, -40], [-250, -10], [-210, -70], [-180, 0], [-130, -110], [-90, -20], [-40, -140], [0, -60], [60, -170], [110, -100], [160, -190], [200, -130], [250, -170], [286, -80], [302, 20], [320, 150]]),
	fluffy: mkSet(smooth(dome(480, 470, -230, (k) => 1 + 0.045 * Math.abs(Math.sin(k * Math.PI * 7)), 56, [[-300, 200], [-400, 150], [-470, 40], [-490, -80]])), [[-318, 200], [-300, 90], [-300, -20], [-282, -110], [-250, -40], [-206, -150], [-150, -60], [-96, -170], [-30, -70], [30, -176], [90, -70], [150, -166], [206, -60], [250, -150], [286, -50], [302, 60], [320, 200]]),
	// пышная с пробором: объём выше, чёлка сметена набок
	fluffy2: mkSet(smooth(dome(470, 500, -240, (k) => 1 + 0.05 * Math.abs(Math.sin(k * Math.PI * 6 + 0.4)) + 0.04 * k, 56, [[-300, 180], [-396, 130], [-460, 30], [-480, -90]])), [[-318, 180], [-302, 80], [-300, -10], [-270, -60], [-210, -50], [-150, -90], [-90, -110], [-30, -140], [40, -170], [100, -200], [150, -230], [190, -170], [240, -120], [286, -60], [302, 60], [320, 180]]),
};

/* ---------- eye (traced from the open close-up; smug lid from the half-lid close-up) ---------- */
type EyeP = {side: -1 | 1; open: number; slant: number; look: number; lookY: number; shock: boolean; happy?: boolean; id: string};
const Eye: React.FC<EyeP> = ({side, open, slant, look, lookY, shock, happy, id}) => {
	const LK = useLook();
	const IRIS = LK.iris?.mid ?? '#3c76b6', IRIS_DK = LK.iris?.dk ?? '#173a6a', IRIS_LT = LK.iris?.lt ?? '#93c8ee';
	const cx = side * 122;
	const rx = 74;
	const arched = open > 0.85;
	const ry = arched ? 91 : 82;
	const cy = arched ? -14 : -18;
	const bot = cy + ry;
	if (open < 0.08) {
		// closed: the lid bar falls to the bottom of the eye, curved like a smile line
		return (
			<g>
				<path d={happy ? `M ${cx - 84} 0 Q ${cx} -84 ${cx + 84} 0` : `M ${cx - 86} 6 Q ${cx} 52 ${cx + 86} 6`} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
			</g>
		);
	}
	const irx = shock ? 50 : 47;
	const iry = shock ? 68 : 66;
	const ix = cx + 2 + look * 24;
	const iy = (arched ? 9 : cy + ry - iry - 4) + lookY * 10;
	const prx = shock ? 22 : 25;
	const pry = shock ? 32 : 36;
	const oval = `M ${cx - rx} ${cy} C ${cx - rx} ${cy - ry * 0.56} ${cx - rx * 0.56} ${cy - ry} ${cx} ${cy - ry} C ${cx + rx * 0.56} ${cy - ry} ${cx + rx} ${cy - ry * 0.56} ${cx + rx} ${cy} C ${cx + rx} ${cy + ry * 0.56} ${cx + rx * 0.56} ${cy + ry} ${cx} ${cy + ry} C ${cx - rx * 0.56} ${cy + ry} ${cx - rx} ${cy + ry * 0.56} ${cx - rx} ${cy} Z`;
	// lid: arched cap with clubs when open; a straight thick bar when lowered (slant: + = inner end lower)
	const lidMid = -108 + (1 - open) * 120;
	const xo = cx + side * 92;
	const xi = cx - side * 88;
	const yo = lidMid - slant * 22;
	const yi = lidMid + slant * 22;
	const lidPath = `M ${xi} ${yi} Q ${cx} ${(yi + yo) / 2 - 18} ${xo} ${yo}`;
	const below = arched
		? `M ${cx - 120} -300 L ${cx + 120} -300 L ${cx + 120} 200 L ${cx - 120} 200 Z`
		: `M ${xi - side * 40} ${yi + (side * 40 * (yo - yi)) / (xo - xi)} L ${xi} ${yi} Q ${cx} ${(yi + yo) / 2 - 18} ${xo} ${yo} L ${xo + side * 40} ${yo + (side * 40 * (yo - yi)) / (xo - xi)} L ${xo + side * 40} 200 L ${xi - side * 40} 200 Z`;
	const hl = (
		<g fill="#fff">
			<circle cx={ix - 25} cy={iy - 36} r={shock ? 24 : 22} />
			<circle cx={ix + 27} cy={iy - 43} r={6} />
			<circle cx={ix + 17} cy={iy + 39} r={11} opacity={0.85} />
		</g>
	);
	return (
		<g>
			<defs>
				<linearGradient id={`${id}ig`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={IRIS_DK} />
					<stop offset="0.4" stopColor={IRIS} />
					<stop offset="1" stopColor={IRIS_LT} />
				</linearGradient>
				<clipPath id={`${id}o`}>
					<path d={oval} />
				</clipPath>
				<clipPath id={`${id}l`}>
					<path d={below} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}l)`}>
				<path d={oval} fill="#fff" />
				<g clipPath={`url(#${id}o)`}>
					{/* lavender shade under the lid */}
					{arched ? (
						<path d={`M ${cx - 90} -112 L ${cx + 90} -112 L ${cx + 90} -76 L ${cx - 90} -76 Z`} fill="#d9d6ee" />
					) : null}
					<ellipse cx={ix} cy={iy} rx={irx} ry={iry} fill={`url(#${id}ig)`} stroke={PUPIL} strokeWidth={8} />
					<ellipse cx={ix} cy={iy - iry * 0.55} rx={irx * 0.8} ry={iry * 0.3} fill={IRIS_DK} opacity={0.55} />
					<ellipse cx={cx + look * 24} cy={iy - 4} rx={prx} ry={pry} fill={PUPIL} />
					{hl}
				</g>
				{/* eye contour: thin sides, heavier bottom and a dark outer-lower crescent */}
				<path d={oval} fill="none" stroke={INK} strokeWidth={7} />
				<path d={`M ${cx - rx * 0.62} ${bot - ry * 0.21} Q ${cx} ${bot + 8} ${cx + rx * 0.62} ${bot - ry * 0.21}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
				<path d={`M ${cx + side * rx} ${cy + 40} Q ${cx + side * rx} ${bot - 20} ${cx + side * rx * 0.62} ${bot - ry * 0.21}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
				{!arched && <path d={lidPath} stroke="#a9a6cc" strokeWidth={30} fill="none" opacity={0.6} />}
			</g>
			{arched ? (
				<g fill={INK}>
					<path d={`M ${cx - 84} -50 C ${cx - 84} -131 ${cx + 84} -131 ${cx + 84} -50`} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
					<ellipse cx={cx - 85} cy={-46} rx={11} ry={17} />
					<ellipse cx={cx + 85} cy={-46} rx={11} ry={17} />
				</g>
			) : (
				<g fill={INK}>
					<path d={lidPath} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
					<ellipse cx={xo} cy={yo + 2} rx={11} ry={16} transform={`rotate(${side * -20} ${xo} ${yo})`} />
				</g>
			)}
		</g>
	);
};

const Brow: React.FC<{side: -1 | 1; y: number; tilt: number}> = ({side, y, tilt}) => (
	<path d={`M ${side * 40} ${y + tilt * 26} L ${side * 200} ${y - tilt * 18}`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
);

type MK = 'grin' | 'smile' | 'smirk' | 'o' | 'flat' | 'frown' | 'teeth' | 'wave' | 'yell' | 'pucker' | 'pout';
const Mouth: React.FC<{kind: MK; open: number}> = ({kind, open}) => {
	if (kind === 'grin') {
		const h = 36 + open * 14;
		return (
			<g transform="translate(0 5)">
				<path d={`M -56 188 Q 0 196 56 184 Q 50 ${188 + h} 0 ${192 + h} Q -50 ${188 + h} -56 188 Z`} fill="#7c1e26" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				<path d="M -48 192 Q 0 199 48 189 L 45 206 Q 0 213 -45 207 Z" fill="#fff" />
				<path d={`M -30 ${184 + h} Q 0 ${160 + h} 30 ${184 + h} Q 0 ${192 + h} -30 ${184 + h} Z`} fill="#ef8496" />
			</g>
		);
	}
	if (kind === 'teeth')
		return (
			<g>
				<path d="M -44 194 Q 0 184 44 194 Q 40 224 0 226 Q -40 224 -44 194 Z" fill="#7c1e26" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				<path d="M -38 194 Q 0 186 38 194 L 36 206 Q 0 200 -36 206 Z" fill="#fff" />
			</g>
		);
	if (kind === 'o') {
		const r = 16 + open * 14;
		return (
			<g>
				<ellipse cx={0} cy={205} rx={r} ry={r * 1.15} fill="#7c1e26" stroke={INK} strokeWidth={10} />
				<ellipse cx={0} cy={205 + r * 0.5} rx={r * 0.6} ry={r * 0.36} fill="#ef8496" />
			</g>
		);
	}
	if (kind === 'yell') {
		const h = 70 + Math.max(0.45, open) * 20;
		const D = `M -70 180 L 70 180 C 70 ${180 + h * 0.7} 44 ${180 + h} 0 ${180 + h} C -44 ${180 + h} -70 ${180 + h * 0.7} -70 180 Z`;
		return (
			<g>
				<clipPath id={`by${Math.round(h)}`}><path d={D} /></clipPath>
				<path d={D} fill="#7c1e26" />
				<g clipPath={`url(#by${Math.round(h)})`}>
					<rect x={-70} y={178} width={140} height={22} fill="#fff" />
					<ellipse cx={0} cy={184 + h} rx={44} ry={h * 0.4} fill="#ef8496" />
				</g>
				<path d={D} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
			</g>
		);
	}
	if (kind === 'pucker') return <path d="M -6 172 q 26 8 0 24 q 26 8 0 24" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />;
	if (kind === 'pout') return <path d="M -28 208 Q 0 190 28 208" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />;
	if (kind === 'smirk') return <path d="M -76 178 Q 0 214 70 182 Q 84 174 90 164" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />;
	if (kind === 'smile') return <path d="M -60 184 Q 0 218 60 184" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />;
	if (kind === 'wave') return <path d="M -46 200 q 11 -13 23 0 q 11 13 23 0 q 11 -13 23 0 q 11 13 23 0" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />;
	if (kind === 'frown') return <path d="M -46 214 Q 0 180 46 214" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />;
	return <path d="M -30 200 L 30 200" stroke={INK} strokeWidth={14} strokeLinecap="round" />;
};

export const BOY_CFG = {
	calm: {open: 1, slant: 0, brow: null as number | null, bt: 0, m: 'smile', look: 0},
	talk: {open: 1, slant: 0, brow: null, bt: 0, m: 'grin', look: 0},
	smug: {open: 0.4, slant: 0, brow: null, bt: 0, m: 'smirk', look: 0},
	shock: {open: 1, slant: 0, brow: -215, bt: 0.4, m: 'o', look: 0},
	happy: {open: 0, slant: 0, brow: null, bt: 0, m: 'grin', look: 0},
	blush: {open: 0.55, slant: -0.25, brow: null, bt: 0, m: 'wave', look: 0.7},
	angry: {open: 0.66, slant: 0.8, brow: -142, bt: 0.9, m: 'teeth', look: 0},
	sad: {open: 0.66, slant: -0.6, brow: -150, bt: -0.8, m: 'frown', look: 0},
	sleep: {open: 0, slant: 0, brow: null, bt: 0, m: 'smile', look: 0},
	evil: {open: 0.55, slant: 0.85, brow: -142, bt: 0.9, m: 'grin', look: 0},
	/* full set from the reference study; eye 'shut' = his own closed arc, up = happy ^^ arc */
	rage: {open: 0.6, slant: 0.9, brow: -140, bt: 0.95, m: 'frown', look: 0, fx: ['gloom', 'vein']},
	doom: {open: 0, slant: 0, brow: -165, bt: -0.6, m: 'wave', look: 0, fx: ['gloom']},
	cringe: {open: 0.45, slant: -0.2, brow: -165, bt: -0.5, m: 'wave', look: 0, fx: ['tint', 'sweat']},
	dread: {open: 1, slant: 0, brow: -168, bt: -0.6, m: 'wave', look: 0, eye: 'glass', fx: ['blue', 'sweat']},
	bored: {open: 0.42, slant: 0, brow: null, bt: 0, m: 'flat', look: 0},
	meh: {open: 0.45, slant: 0.1, brow: -150, bt: 0.1, m: 'o', look: 0, br: 46},
	cocky: {open: 0.42, slant: 0.2, brow: -150, bt: 0.3, m: 'smirk', look: 0.4, bl: 1},
	proud: {open: 0, slant: 0, brow: -175, bt: -0.1, m: 'smile', look: 0, fx: ['sparkle']},
	sideeye: {open: 0.45, slant: 0.1, brow: -150, bt: 0.1, m: 'flat', look: 1.4},
	panic: {open: 1, slant: 0, brow: -168, bt: -0.6, m: 'wave', look: 0, eye: 'glass', fx: ['sweat', 'stress']},
	stunned: {open: 1, slant: 0, brow: -178, bt: -0.15, m: 'flat', look: 0, eye: 'dot'},
	worry: {open: 1, slant: -0.6, brow: -205, bt: -0.75, m: 'wave', look: 0, fx: ['sweat']},
	scream: {open: 1, slant: 0, brow: -222, bt: -0.4, m: 'yell', look: 0, fx: ['stress'], ex: true, sh: true},
	inlove: {open: 1, slant: 0, brow: -200, bt: -0.3, m: 'grin', look: 0, eye: 'heart', fx: ['hearts'], bl: 1, ex: true},
	starry: {open: 1, slant: 0, brow: -210, bt: -0.3, m: 'o', look: 0, eye: 'star', fx: ['sparkle'], bl: 1},
	excited: {open: 1, slant: 0, brow: -212, bt: -0.3, m: 'teeth', look: 0, fx: ['sparkle'], bl: 1, ex: true, sh: true},
	joy: {open: 0, slant: 0, brow: -195, bt: -0.2, m: 'grin', look: 0, fx: ['sparkle'], bl: 1, ex: true, up: true},
	dreamy: {open: 0, slant: 0, brow: -180, bt: -0.35, m: 'smile', look: 0, fx: ['hearts'], bl: 1},
	shy: {open: 0, slant: 0, brow: -170, bt: -0.6, m: 'wave', look: 0, fx: ['sweat'], bl: 1},
	caught: {open: 0.5, slant: -0.3, brow: -165, bt: -0.5, m: 'wave', look: 1.3, fx: ['sweat'], bl: 1},
	tender: {open: 0.5, slant: -0.2, brow: -170, bt: -0.4, m: 'smile', look: 0, bl: 1},
	pout: {open: 0, slant: 0, brow: -150, bt: 0.45, m: 'pout', look: 0, bl: 1},
	cry: {open: 0, slant: 0, brow: -165, bt: -0.85, m: 'frown', look: 0, fx: ['tears']},
	teary: {open: 1, slant: -0.6, brow: -200, bt: -0.8, m: 'o', look: 0, fx: ['teary']},
	happycry: {open: 0, slant: 0, brow: -185, bt: -0.45, m: 'grin', look: 0, fx: ['drop'], bl: 1, ex: true, up: true},
	innocent: {open: 1, slant: 0, brow: -205, bt: -0.25, m: 'o', look: 0, fx: ['sparkle'], sh: true},
	kiss: {open: 0, slant: 0, brow: -180, bt: -0.3, m: 'pucker', look: 0, fx: ['hearts'], bl: 1},
	confused: {open: 0.9, slant: -0.2, brow: -170, bt: -0.2, m: 'wave', look: 0.6, br: 50, fx: ['q']},
	alert: {open: 1, slant: 0, brow: -222, bt: -0.2, m: 'o', look: 0, fx: ['ex', 'stress'], sh: true},
	snore: {open: 0, slant: 0, brow: null, bt: 0, m: 'o', look: 0, fx: ['z']},
	/* sleepy but awake: heavy lids, brows up and apart, small open mouth */
	drowsy: {open: 0.36, slant: -0.25, brow: -158, bt: -0.35, m: 'o', look: 0},
};
export type BOY_CFG_T = {open: number; slant: number; brow: number | null; bt: number; m: string; look: number; eye?: EyeKind; fx?: FxKind[]; bl?: number; br?: number; ex?: boolean; up?: boolean; sh?: boolean};

const BoyBust1: React.FC<BoyProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0, speak, headOnly = false, neckEnd = 440, hairLen = 1500, flush = 0, back = false}) => {
	const KP = React.useContext(KissCtx) ?? {dx: 0, mx: 0};
	const neckSk = `translate(${KP.dx * 1.935} 0) skewX(${(-Math.atan(KP.dx / 310) * 180) / Math.PI})`;
	const LK = useLook();
	const HAIR_TOP = LK.hair?.top ?? '#bb8d4a', HAIR = LK.hair?.base ?? '#a97a3a', HAIR_DK = LK.hair?.dk ?? '#8a5e26', HAIR_BOT = LK.hair?.fr ?? '#6c4618', HAIR_LINE = LK.hair?.line ?? '#5e3c12', HAIR_HI = LK.hair?.hi ?? '#ecc994';
	const HS = HAIRSETS[LK.bstyle ?? 'curly'];
	const id = React.useMemo(() => `bb${uid++}`, []);
	const ph = (t + 2.2) % 3.7;
	const blink = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
	const sway = Math.sin(t * 1.4) * 3;
	const breathe = Math.sin(t * 2.2) * 5;
	const hb = Math.sin(t * 1.4 - 0.6) * 2;

	const cfg = BOY_CFG[expr] as {open: number; slant: number; brow: number | null; bt: number; m: string; look: number; eye?: EyeKind; fx?: FxKind[]; bl?: number; br?: number; ex?: boolean; up?: boolean; sh?: boolean};
	const fx = cfg.fx ?? [];
	const strong = expr === 'blush' || expr === 'evil' || !!cfg.bl;
	const open = cfg.open * (1 - blink);
	const lk = look + cfg.look;
	const mo = mouth ?? (expr === 'talk' ? Math.abs(Math.sin(t * 8)) : speak === undefined ? 0.6 : expr === 'shock' ? 0.4 : 0.05);
	let mKind = cfg.m as MK;
	if (expr === 'calm' && mouth !== undefined && mouth > 0.3) mKind = 'grin';
	if (expr === 'talk' && mo < 0.25) mKind = 'smile';
	/* speak: lip sync from the film, any emotion opens the mouth per syllable (brows/eyes keep the emotion) */
	if (speak && expr !== 'happy' && expr !== 'talk' && expr !== 'calm' && expr !== 'evil' && !cfg.ex && expr !== 'snore') mKind = 'o';
	if (speak === false && expr === 'shock' && mo < 0.2) mKind = 'o';
	const blushK = strong ? 1 : expr === 'shock' || expr === 'happy' ? 0.7 : 0.45;

	const fringeG = (<>
			<g transform={`translate(${hb * 0.6} 0)`}>
				{HS.front?.map((d) => (
					<path key={d} d={d} fill={`url(#${id}h)`} />
				))}
				{HS.frontEdge?.map((d) => (
					<path key={d} d={d} stroke={INK} strokeWidth={LW} fill="none" strokeLinejoin="round" strokeLinecap="round" />
				))}
				<path d={HS.fill} fill={`url(#${id}h)`} />
				<path d={HS.edge} stroke={INK} strokeWidth={LW} fill="none" strokeLinejoin="round" strokeLinecap="round" />
				{HS.strands.map((d) => (
					<path key={d} d={d} stroke={HAIR_LINE} strokeWidth={10} fill="none" strokeLinecap="round" />
				))}
				{HS.shine.map((d) => (
					<path key={d} d={d} stroke={HAIR_HI} strokeWidth={20} fill="none" strokeLinecap="butt" />
				))}
				{HS.hooks && HOOKS.map(([[a, b], d]) => (
					<path key={`${a}${b}`} d={`M ${a - d * 6} ${b + 4} q ${d * -36} 6 ${d * -46} -20 q ${d * -4} -16 ${d * 10} -20`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
				))}
			</g>
		</>);
	const jaw = 'M -292 20 L -290 40 C -285 90 -255 150 -213 200 C -170 250 -90 312 0 326 C 90 312 170 250 213 200 C 255 150 285 90 290 40 L 292 20';
	const face = 'M -304 -250 L -304 20 L -290 40 C -285 90 -255 150 -213 200 C -170 250 -90 312 0 326 C 90 312 170 250 213 200 C 255 150 285 90 290 40 L 304 20 L 304 -250 Z';
	if (back) {
		// back of the head: the same curly silhouette, closed down to the nape (little curls), ears peeking out
		const nape = 'M -292 30 Q -300 150 -230 220 L -200 196 L -170 262 L -130 228 L -96 300 L -50 262 L 0 318 L 50 262 L 96 300 L 130 228 L 170 262 L 200 196 L 230 220 Q 300 150 292 30 Z';
		return (
			<g transform={`translate(${x} ${y + breathe * 0.2 * s}) scale(${s})`}>
				<defs>
					<linearGradient id={`${id}h`} gradientUnits="userSpaceOnUse" x1="0" y1="-690" x2="0" y2="320">
						<stop offset="0" stopColor={HAIR_TOP} />
						<stop offset="0.35" stopColor={HAIR} />
						<stop offset="0.7" stopColor={HAIR_DK} />
						<stop offset="1" stopColor={HAIR_BOT} />
					</linearGradient>
				</defs>
				<path d={headOnly ? `M -77 250 L -77 ${neckEnd} Q 0 ${neckEnd + 30} 77 ${neckEnd} L 77 250 Z` : 'M -77 250 L -77 580 Q 0 594 77 580 L 77 250 Z'} fill={SKIN} stroke={INK} strokeWidth={10} />
				<path d="M -74 290 Q 0 330 74 290" stroke={SKIN_SH} strokeWidth={26} fill="none" />
				<g transform={`translate(${KP.dx} ${KP.dy ?? 0}) rotate(${tilt + sway * 0.15} 0 300) translate(${hb} 0)`}>
					{([-1, 1] as const).map((d) => <g key={d}>
						<ellipse cx={d * 300} cy={40} rx={48} ry={82} fill={SKIN} stroke={INK} strokeWidth={LW} />
						<path d={`M ${d * 296} 6 q ${d * 22} 34 0 70`} stroke={SKIN_SH} strokeWidth={14} fill="none" strokeLinecap="round" />
					</g>)}
					<path d={nape} fill={`url(#${id}h)`} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					<path d={HS.sil} fill={`url(#${id}h)`} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M -290 34 L 290 34" stroke={`url(#${id}h)`} strokeWidth={LW * 1.4} />
					{/* locks fanning out from the crown whorl at (40, -460) */}
					{[[-300, -200], [-240, 60], [-150, 200], [-40, 280], [70, 260], [170, 200], [250, 60], [300, -220], [-120, -620], [150, -600]].map(([a, b], i) => (
						<path key={i} d={`M ${40 + (a - 40) * 0.12} ${-460 + (b + 460) * 0.12} Q ${40 + (a - 40) * 0.55 + (i % 2 ? 30 : -30)} ${-460 + (b + 460) * 0.5} ${40 + (a - 40) * 0.9} ${-460 + (b + 460) * 0.9}`} stroke={HAIR_LINE} strokeWidth={10} fill="none" strokeLinecap="round" />
					))}
					<path d="M -210 -470 Q -60 -600 120 -560" stroke={HAIR_HI} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.85} />
					<path d="M -240 -380 Q -200 -460 -150 -500" stroke={HAIR_HI} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} />
					{HS.hooks && HOOKS.map(([[a, b], d]) => (
						<path key={`${a}${b}`} d={`M ${a - d * 6} ${b + 4} q ${d * -36} 6 ${d * -46} -20 q ${d * -4} -16 ${d * 10} -20`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
					))}
				</g>
			</g>
		);
	}
	return (
		<g transform={`translate(${x} ${y + breathe * 0.2 * s}) scale(${s})`}>
			<defs>
				<linearGradient id={`${id}h`} gradientUnits="userSpaceOnUse" x1="0" y1="-690" x2="0" y2="140">
					<stop offset="0" stopColor={HAIR_TOP} />
					<stop offset="0.35" stopColor={HAIR} />
					<stop offset="0.7" stopColor={HAIR_DK} />
					<stop offset="1" stopColor={HAIR_BOT} />
				</linearGradient>
				<radialGradient id={`${id}b`}>
					<stop offset="0" stopColor="#f2607a" stopOpacity={0.7} />
					<stop offset="1" stopColor="#f2607a" stopOpacity={0} />
				</radialGradient>
			</defs>
			{!headOnly && (<>{/* body: own outfit — blue hoodie with drawstrings */}
			<g transform={`translate(0 ${80 + breathe})`}>
				<path d="M -470 1300 Q -460 560 -200 470 L 200 470 Q 460 560 470 1300 Z" fill="#3c5f96" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d="M -190 476 Q -230 400 -110 392 L 110 392 Q 230 400 190 476 Q 0 540 -190 476 Z" fill="#2c4a78" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d="M -60 520 L -70 700 M 60 520 L 70 700" stroke="#e8eef6" strokeWidth={10} strokeLinecap="round" />
				<circle cx={-70} cy={708} r={10} fill="#e8eef6" stroke={INK} strokeWidth={5} />
				<circle cx={70} cy={708} r={10} fill="#e8eef6" stroke={INK} strokeWidth={5} />
			</g></>)}
			{/* back hair: curly scalloped silhouette */}
			<g transform={`translate(${KP.dx} ${KP.dy ?? 0}) rotate(${tilt + sway * 0.15} 0 300) translate(${hb} 0)`}>
				<path d={HS.sil} fill={`url(#${id}h)`} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			</g>
			{/* thin neck */}
			<path d={headOnly ? `M -77 290 L -77 ${neckEnd} Q 0 ${neckEnd + 30} 77 ${neckEnd} L 77 290 Z` : "M -77 290 L -77 580 Q 0 594 77 580 L 77 290 Z"} transform={KP.dx ? neckSk : undefined} fill={SKIN} stroke={INK} strokeWidth={10} />
			<path d="M -72 300 Q 0 380 72 300 L 72 290 L -72 290 Z" transform={KP.dx ? neckSk : undefined} fill={SKIN_SH} />
			<g transform={`translate(${KP.dx} ${KP.dy ?? 0}) rotate(${tilt + sway * 0.15} 0 300)`}>
			{/* face */}
			<path d={face} fill={SKIN} />
			{/* only the jaw is inked: the cheek sides run under the locks, as in the reference */}
			<path d={jaw} fill="none" stroke={INK} strokeWidth={LW} strokeLinecap="round" />
			{/* blush with hatch strokes */}
			{[-1, 1].map((d) => (
				<g key={d}>
					<ellipse cx={d * 200} cy={104} rx={strong ? 84 : 60} ry={strong ? 46 : 32} fill={`url(#${id}b)`} opacity={blushK} />
					{[0, 1].map((k) => (
						<line key={k} x1={d * (226 - k * 40)} y1={124} x2={d * (212 - k * 40)} y2={98} stroke="#b45466" strokeWidth={8} strokeLinecap="round" opacity={strong || expr === 'shock' ? 0.9 : 0.6} />
					))}
				</g>
			))}
			<FaceFlush face={face} k={flush} id={id} cy={104} w={200} />
			<Fx fx={fx.filter((k) => k === 'tint' || k === 'blue')} t={t} face={face} ey={-14} id={`${id}t`} />
			{/* nose: small hook */}
			<path d="M 10 50 Q -6 82 -2 100 Q 2 113 16 112" transform={`translate(${KP.mx * 0.32} 0)`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
			{!KP.hideMouth && <g transform={`translate(${KP.mx} 0)`}><Mouth kind={mKind} open={mo} /></g>}
			{expr === 'sad' && <path d="M -236 40 q -16 44 0 64 q 16 -20 0 -64 Z" fill="#9ad4f4" stroke={INK} strokeWidth={6} />}
			{!HS.over && fringeG}
			{/* eyes and brows sit over the fringe, as in the reference */}
			{cfg.eye ? ([-1, 1] as const).map((sd) => (
				<SpecialEye key={sd} kind={cfg.eye!} cx={sd * 122} cy={-14} side={sd} look={lk} iris={LK.iris?.mid ?? IRIS} irisDk={LK.iris?.dk ?? IRIS_DK} blink={blink} t={t} />
			)) : <>
			<Eye side={-1} open={open} slant={cfg.slant} look={lk} lookY={lookY} shock={expr === 'shock' || !!cfg.sh} happy={expr === 'happy' || !!cfg.up} id={`${id}l`} />
			<Eye side={1} open={open} slant={cfg.slant} look={lk} lookY={lookY} shock={expr === 'shock' || !!cfg.sh} happy={expr === 'happy' || !!cfg.up} id={`${id}r`} /></>}
			{cfg.brow !== null && (
				<>
					<Brow side={-1} y={cfg.brow} tilt={cfg.bt} />
					<Brow side={1} y={cfg.brow - (cfg.br ?? 0)} tilt={cfg.bt - (cfg.br ? 0.3 : 0)} />
				</>
			)}
			{LK.scar && <g strokeLinecap="round" fill="none"><path d="M -176 -246 L -142 -200" stroke={INK} strokeWidth={22} /><path d="M -176 -246 L -142 -200" stroke="#ffc4b4" strokeWidth={11} /></g>}
			{HS.over && fringeG}
			<Fx fx={fx.filter((k) => k !== 'tint' && k !== 'blue')} t={t} face={face} ey={-14} id={`${id}f`} />
			{LK.glasses && <g fill="none" stroke="#4a3426" strokeWidth={14}>
				{[-1, 1].map((d) => <rect key={d} x={d * 122 - 108} y={-120} width={216} height={180} rx={60} />)}
				<path d="M -14 -60 Q 0 -76 14 -60" />
			</g>}
			{LK.stache && <path d="M 0 116 C -30 96 -90 100 -118 132 C -84 128 -40 140 0 128 C 40 140 84 128 118 132 C 90 100 30 96 0 116 Z" fill={LK.stache} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
			<FlushSteam k={flush} t={t} y={-700} ink={INK} />
			{expr === 'blush' && <path d="M 360 -420 q 30 50 0 78 q -30 -28 0 -78 Z" fill="#8ccaf2" stroke={INK} strokeWidth={7} />}
			{expr === 'angry' && (
				<g transform="translate(370 -560)" stroke="#e0485e" strokeWidth={13} strokeLinecap="round" fill="none">
					<path d="M -40 -8 q 28 0 28 -28 M 8 -36 q 0 28 28 28 M 36 12 q -28 0 -28 28 M -12 40 q 0 -28 -28 -28" />
				</g>
			)}
			</g>
		</g>
	);
};

/* v1 = old look (episodes 1–6), v2 = our own head style; chosen by HeadStyleCtx */
export const BoyBust: React.FC<BoyProps> = (p) => (useHeadStyle() === 'v2' ? <BoyHead2 {...p} /> : <BoyBust1 {...p} />);
