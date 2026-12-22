import {LookCtx, CharLook} from './Looks';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GirlBust, GirlExpr} from './AnimeGirl';
import {BoyBust, BoyExpr} from './AnimeBoy';

/* Full figure, anime-flat: ~5.5 heads tall, soft sloping shoulders (collar high, short neck),
   a fuller torso (the girl with a waist and hips, the boy broader), sleeves drawn as one shape with a
   rounded elbow, cloth folds and a cuff, relaxed hands, trousers with folds, detailed shoes.
   Units = the head's own units (origin between the eyes), so head and body share one scale.
   y = feet on the ground. */

const INK = '#1e1513';
const SKIN = '#f9dcca';
const LW = 18;

export type TopKind = 'tee' | 'hoodie' | 'cardigan' | 'sweater' | 'shirt' | 'puffer' | 'coat' | 'jacket' | 'pajama' | 'dress';
export type FigOutfit = {
	kind: TopKind; top: string; topSh: string;
	inner?: string; // shirt under an open cardigan / jacket / coat
	bottom?: 'pants' | 'jeans' | 'skirt' | 'shorts'; pants: string; pantsSh: string; tights?: string;
	shoeKind?: 'sneaker' | 'boot' | 'slipper' | 'flat' | 'skate'; shoe: string; shoeSh: string;
	/** jewellery on the chest: silver chain or crescent pendant */ neck?: 'chain' | 'moon'; /** white T-shirt collar in the hood opening */ under?: string;
	scarf?: string; hat?: string; mitt?: string; tie?: string; accent?: string; pattern?: 'hearts' | 'stars' | 'dots' | 'dino' | 'cats';
};
export const DASHA_FIG: FigOutfit = {kind: 'cardigan', top: '#d8ccf0', topSh: '#bcaedc', inner: '#fffaf2', pants: '#a99cc6', pantsSh: '#9286b2', shoe: '#f4f0ea', shoeSh: '#cfc8bc'};
export const TIM_FIG: FigOutfit = {kind: 'hoodie', top: '#a9c6ea', topSh: '#8fb0da', bottom: 'jeans', pants: '#9ea6b6', pantsSh: '#8890a2', shoe: '#e8e8e8', shoeSh: '#bcbcbc'};

/* wardrobe: Dasha */
export const DASHA_WEAR: Record<string, FigOutfit> = {
	tee: {kind: 'tee', top: '#f6c6d8', topSh: '#e8a8c0', accent: '#ffffff', bottom: 'jeans', pants: '#a9b8d8', pantsSh: '#8e9ec4', shoe: '#f4f0ea', shoeSh: '#cfc8bc'},
	cardigan: DASHA_FIG,
	winter: {kind: 'puffer', top: '#c9b6ea', topSh: '#ae98d8', scarf: '#f2a8b8', hat: '#fbf4ea', mitt: '#f2a8b8', pants: '#8f84ac', pantsSh: '#7a6f98', shoeKind: 'boot', shoe: '#c89a74', shoeSh: '#a87c58'},
	coat: {kind: 'coat', top: '#e8cfae', topSh: '#d4b690', inner: '#fffaf2', scarf: '#c7b4e6', pants: '#8f84ac', pantsSh: '#7a6f98', shoeKind: 'boot', shoe: '#6a5058', shoeSh: '#523c44'},
	dress: {kind: 'dress', top: '#bfe0d0', topSh: '#a2ccb8', accent: '#fbf4ea', pants: '#bfe0d0', pantsSh: '#a2ccb8', shoeKind: 'flat', shoe: '#f6d6e0', shoeSh: '#e4b8c6'},
	school: {kind: 'shirt', top: '#fffaf2', topSh: '#e8e0d4', tie: '#b8a4d8', bottom: 'skirt', pants: '#8a7cae', pantsSh: '#74679a', tights: '#5a4f6e', shoeKind: 'flat', shoe: '#4a3a40', shoeSh: '#34282c'},
	sweater: {kind: 'sweater', top: '#f2d8a8', topSh: '#e2c28a', accent: '#d8a0b8', bottom: 'skirt', pants: '#b8a4d8', pantsSh: '#9a86bc', shoeKind: 'boot', shoe: '#8a6a5a', shoeSh: '#6c5244'},
	pajama: {kind: 'pajama', top: '#fbe0ea', topSh: '#f2c4d4', accent: '#f08aa8', pattern: 'hearts', pants: '#fbe0ea', pantsSh: '#f2c4d4', shoeKind: 'slipper', shoe: '#f6b8cc', shoeSh: '#e49ab2'},
	summer: {kind: 'tee', top: '#fff2b8', topSh: '#f0de94', accent: '#f0a868', bottom: 'shorts', pants: '#a9c6ea', pantsSh: '#8fb0da', shoe: '#ffffff', shoeSh: '#d8d8d8'},
};
/* wardrobe: Tim */
export const TIM_WEAR: Record<string, FigOutfit> = {
	tee: {kind: 'tee', top: '#f4f1ea', topSh: '#dcd6ca', accent: '#7fa8dc', bottom: 'jeans', pants: '#8fa4c8', pantsSh: '#7a8eb4', shoe: '#e8e8e8', shoeSh: '#bcbcbc'},
	hoodie: TIM_FIG,
	winter: {kind: 'puffer', top: '#7f9cc8', topSh: '#6884b2', scarf: '#e8b04a', hat: '#e8b04a', mitt: '#5a6a84', pants: '#6a7080', pantsSh: '#585e6c', shoeKind: 'boot', shoe: '#7a5a42', shoeSh: '#5e4432'},
	jacket: {kind: 'jacket', top: '#7f9a6a', topSh: '#687f56', inner: '#f4f1ea', bottom: 'jeans', pants: '#8fa4c8', pantsSh: '#7a8eb4', shoe: '#e8e8e8', shoeSh: '#bcbcbc'},
	school: {kind: 'shirt', top: '#fffdf8', topSh: '#e6e0d6', tie: '#5a7ab0', pants: '#5c6274', pantsSh: '#4a5060', shoeKind: 'flat', shoe: '#3a3030', shoeSh: '#282020'},
	sweater: {kind: 'sweater', top: '#a8c89c', topSh: '#8eb282', accent: '#f4f1ea', bottom: 'jeans', pants: '#9ea6b6', pantsSh: '#8890a2', shoe: '#e8e8e8', shoeSh: '#bcbcbc'},
	coat: {kind: 'coat', top: '#6a6a74', topSh: '#56565e', inner: '#f4f1ea', scarf: '#c86a5a', pants: '#4a4e5a', pantsSh: '#3a3e48', shoeKind: 'boot', shoe: '#3a3030', shoeSh: '#282020'},
	pajama: {kind: 'pajama', top: '#c8d8f0', topSh: '#adc2e2', accent: '#f6e08a', pattern: 'stars', pants: '#c8d8f0', pantsSh: '#adc2e2', shoeKind: 'slipper', shoe: '#7f9cc8', shoeSh: '#6884b2'},
	summer: {kind: 'tee', top: '#f6b48a', topSh: '#e89a6c', accent: '#ffffff', bottom: 'shorts', pants: '#c8b48a', pantsSh: '#b09c72', shoe: '#e8e8e8', shoeSh: '#bcbcbc'},
};

type Arm = [number, number]; // [shoulder angle out from the body, elbow bend], degrees

type Dims = {
	neckEnd: number; top: number; half: number; waist: number; hip: number; hem: number; sh: number; slW: number; up: number; fore: number; fist: number;
	pHalf: number; split: number; floor: number; cuff: number; shoeH: number; shoeW: number;
};
/* joint geometry (sh, top, slW → shoulder y, up, fore, floor, shoeH) is shared with the film: do not change it.
   half / waist / hip = drawn torso half-widths at the chest, waist and hem; pHalf = trousers half-width. */
const BOY: Dims = {neckEnd: 600, top: 570, half: 358, waist: 348, hip: 350, hem: 1930, sh: 378, slW: 142, up: 590, fore: 560, fist: 80, pHalf: 372, split: 2253, floor: 3470, cuff: 150, shoeH: 140, shoeW: 330};
const GIRL: Dims = {neckEnd: 560, top: 520, half: 274, waist: 252, hip: 280, hem: 1800, sh: 300, slW: 114, up: 610, fore: 570, fist: 72, pHalf: 318, split: 2115, floor: 3480, cuff: 0, shoeH: 130, shoeW: 286};

/* SITTING. sit 0..1 (0 = standing, 1 = seated), sitKind 'bench' | 'ground'. The prop y stays the floor line (shoe soles).
   The whole upper body (head, back hair, torso, arms) moves down by drop * sit, in figure units: reach / elbow targets
   are given in the SAME standing body frame and move down with it automatically (the shoulder moves with them), so a
   target that worked standing still means the same body point seated. Numbers at sit = 1 (default dims):
     bench:  drop = 0.42 * (floor - hem)  -> Tim 647, Dasha 706 units; seat top = seatH units above the soles
             (Tim 941 * s, Dasha 1003 * s px; at Tim s .255 / Dasha s .235 both about 240 px).
     ground: drop = floor + shoeH - hem - 190 -> Tim 1490, Dasha 1620; knees up at the chest, hands can rest on them.
   Use animeSit(who, kind) for drop, seatH and ready hand targets (lap / knee / bench), all in the body frame.
   ground = cross-legged; for hands on its knees pass elbowsOut so the elbows bend outward. */
const sitGeom = (D: Dims, ground: boolean) => {
	const L = D.floor - D.hem, Lc = D.pHalf * 0.53;
	const sole = D.floor + D.shoeH;
	if (ground) {
		// cross-legged: knees out to the sides just above the floor, shins crossed in front
		const drop = sole - D.hem - 170;
		return {L, drop, kneeY: sole - L * 0.19, kneeX: D.hip + D.pHalf * 0.62, footX: Lc * 0.8, hipX: Lc * 0.7, seatY: sole};
	}
	const drop = L * 0.42;
	return {L, drop, kneeY: D.hem + drop + L * 0.08, kneeX: Lc * 1.55, footX: Lc * 1.35, hipX: Lc * 0.85, seatY: D.hem + drop + L * 0.06};
};
export const animeSit = (who: 'girl' | 'boy', kind: 'bench' | 'ground' = 'bench', dims?: Partial<Dims>) => {
	const D = {...(who === 'girl' ? GIRL : BOY), ...dims};
	const g = sitGeom(D, kind === 'ground');
	const Lc = D.pHalf * 0.53, wK = D.pHalf * 0.41;
	const kY = g.kneeY - g.drop; // knee centre in the body frame
	const onKnee = kind === 'ground' ? kY - wK * 0.75 - D.fist * 0.7 : D.hem - 10;
	return {
		drop: g.drop, // figure units the upper body goes down at sit = 1
		seatH: D.floor + D.shoeH - g.seatY, // seat top above the soles, figure units (multiply by s for px)
		kneeL: [-g.kneeX, kY] as [number, number], kneeR: [g.kneeX, kY] as [number, number],
		/** wrist targets (body frame) for reachL / reachR: hand resting on the lap / knee */
		handKneeL: [-(kind === 'ground' ? g.kneeX - 20 : g.kneeX * 0.92), onKnee] as [number, number],
		handKneeR: [(kind === 'ground' ? g.kneeX - 20 : g.kneeX * 0.92), onKnee] as [number, number],
		/** ground: hands together in the lap, over the crossed shins (default elbows) */
		handLapL: [-D.pHalf * 0.3, D.hem - 80 - D.fist] as [number, number],
		handLapR: [D.pHalf * 0.3, D.hem - 80 - D.fist] as [number, number],
		/** wrist target with the hand flat on the bench beside the hip (bench only) */
		handBenchL: [-(D.half + 150), g.seatY - g.drop - D.fist * 1.9] as [number, number],
		handBenchR: [D.half + 150, g.seatY - g.drop - D.fist * 1.9] as [number, number],
	};
};

const tube = (d: string, w: number, fill: string, cap: 'round' | 'butt' = 'round') => (
	<>
		<path d={d} stroke={INK} strokeWidth={w + 2 * LW} fill="none" strokeLinecap={cap} strokeLinejoin="round" />
		<path d={d} stroke={fill} strokeWidth={w} fill="none" strokeLinecap={cap} strokeLinejoin="round" />
	</>
);

const rad = (a: number) => (a * Math.PI) / 180;
type V = [number, number];
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k];
const nrm = (a: V): V => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const P2 = (p: V) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/* tapered limb piece from a (half-width ra) to b (half-width rb) */
const taper = (a: V, b: V, ra: number, rb: number, extB = 0) => {
	const u = nrm([b[0] - a[0], b[1] - a[1]]), n: V = [-u[1], u[0]];
	const b2 = add(b, u, extB);
	return `M ${P2(add(a, n, ra))} L ${P2(add(b2, n, rb))} L ${P2(add(b2, n, -rb))} L ${P2(add(a, n, -ra))} Z`;
};
const circ = (c: V, r: number) => `M ${P2([c[0] - r, c[1]])} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

const HEART = 'M 0 10 C -26 -10 -22 -30 -10 -30 C -4 -30 0 -24 0 -20 C 0 -24 4 -30 10 -30 C 22 -30 26 -10 0 10 Z';
const DINO = 'M -28 14 Q -30 -6 -12 -8 L -6 -22 Q 4 -34 14 -24 L 12 -16 L 4 -14 Q 14 -4 26 -2 L 30 6 L 18 6 L 18 14 L 10 14 L 8 6 L -8 6 L -10 14 L -18 14 Q -22 8 -28 14 Z';
const PAT = (p?: string) => (p === 'hearts' ? HEART : p === 'dino' ? DINO : p === 'cats' ? CAT : STAR);
/* a cat's head: round face with two pointed ears */
const CAT = 'M -23 -2 L -21 -28 L -8 -16 Q 0 -19 8 -16 L 21 -28 L 23 -2 Q 23 21 0 21 Q -23 21 -23 -2 Z';
const STAR = 'M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 23 L 0 12 L -17 23 L -11 4 L -26 -8 L -7 -8 Z';
const SKIN_SH = '#efc4ad';

/* hand as in the author's reference: a simple rounded mitten-like fist, fingers barely indicated, the thumb
   a soft bump on the body side. local frame: wrist at 0,0, fingers point to +y; sd = side */
const Hand: React.FC<{sd: number; f: number; c: string; pass: 'ink' | 'body'}> = ({sd, f, c, pass}) => {
	// relaxed open hand: palm, four separate fingers of different length, thumb on the body side
	const a = f * 0.7, P = f * 1.05, lw = LW * 0.8;
	const palm = `M ${-a * 0.9} -10 Q 0 -18 ${a * 0.9} -10 C ${a + 6} ${P * 0.4} ${a} ${P * 0.9} ${a * 0.8} ${P} L ${-a * 0.8} ${P} C ${-a} ${P * 0.9} ${-a - 6} ${P * 0.4} ${-a * 0.9} -10 Z`;
	const fw = f * 0.36;
	const fing = [[-0.62, 0.62], [-0.2, 0.8], [0.22, 0.76], [0.62, 0.56]].map(([kx, len], i) => {
		const x0 = sd * kx * a, x1 = x0 + sd * (kx * f * 0.12);
		return {d: `M ${x0} ${P * 0.8} Q ${x0 + sd * 3} ${P + f * len * 0.5} ${x1} ${P + f * len}`, i};
	});
	const tx = -sd * a * 0.95, ty = P * 0.35;
	const thumb = `M ${tx} ${ty - f * 0.1} Q ${tx - sd * f * 0.32} ${ty + f * 0.3} ${tx - sd * f * 0.2} ${ty + f * 0.72}`;
	if (pass === 'ink') return (
		<g>
			<path d={palm} fill={INK} stroke={INK} strokeWidth={lw * 2} strokeLinejoin="round" />
			{fing.map((g) => <path key={g.i} d={g.d} stroke={INK} strokeWidth={fw + lw * 2} fill="none" strokeLinecap="round" />)}
			<path d={thumb} stroke={INK} strokeWidth={fw * 1.1 + lw * 2} fill="none" strokeLinecap="round" />
		</g>
	);
	return (
		<g>
			{fing.map((g) => <path key={g.i} d={g.d} stroke={c} strokeWidth={fw} fill="none" strokeLinecap="round" />)}
			<path d={thumb} stroke={c} strokeWidth={fw * 1.1} fill="none" strokeLinecap="round" />
			<path d={palm} fill={c} />
			<path d={`M ${sd * a * 0.6} ${P * 0.05} C ${sd * a * 0.85} ${P * 0.4} ${sd * a * 0.8} ${P * 0.75} ${sd * a * 0.5} ${P * 0.95}`} stroke={SKIN_SH} strokeWidth={f * 0.18} fill="none" strokeLinecap="round" />
			{/* gaps between the fingers */}
			{[-0.41, 0.01, 0.42].map((k) => <path key={k} d={`M ${sd * k * a} ${P * 0.86} l ${sd * 1} ${f * 0.28}`} stroke={INK} strokeWidth={lw * 0.6} fill="none" strokeLinecap="round" opacity={0.75} />)}
		</g>
	);
};

/** walk cycle numbers shared with callers that attach props to the hands */
export const walkPose = (walk?: number) => walk === undefined ? {bob: 0, sway: 0} : {bob: Math.abs(Math.sin(walk * Math.PI)) * 22, sway: Math.sin(walk * Math.PI) * 1.6};
export const AnimeFig: React.FC<{
	who: 'girl' | 'boy'; x: number; y: number; s: number; o: FigOutfit; t?: number;
	expr: GirlExpr | BoyExpr; dims?: Partial<Dims>; armL?: Arm; armR?: Arm;
	/** put the wrist at this point (figure units, origin between the eyes): the arm bends itself */ reachL?: [number, number]; reachR?: [number, number]; handS?: number;
	/** with reach: the elbow point too (the arm foreshortens, e.g. forearms up in front of the chest) */ elbowL?: [number, number]; elbowR?: [number, number]; look?: number; tilt?: number; mouth?: number; speak?: boolean; hairLen?: number;
	/** 0 standing … 1 seated (see sitGeom / animeSit above) */ sit?: number; sitKind?: 'bench' | 'ground'; /** bench: knees turned to this side (-1 left, 1 right), thighs seen in length */ sitSide?: -1 | 1;
	/** with reach: bend the elbows outward (away from the body) instead of the lower solution, e.g. hands on spread knees */ elbowsOut?: boolean;
	/** walking in place, front view: step phase (1 = one step). Feet lift in turn, the body bobs and sways */ walk?: number; walkSway?: boolean; lk?: CharLook; /** full-face blush 0..1 */ flush?: number;
	/** seen from behind: back of the head, hair over the back, no front details */ back?: boolean;
}> = ({back = false, who, x, y, s, o, t = 0, walk, walkSway = true, lk, sit = 0, sitKind = 'bench', sitSide = 1, elbowsOut = false, expr, armL: armL0 = [8, 3], armR: armR0 = [8, 3], reachL, reachR, elbowL, elbowR, handS = 1, look = 0, tilt = 0, mouth, speak, hairLen, dims, flush}) => {
	const D0 = {...(who === 'girl' ? GIRL : BOY), ...dims};
	const girl = who === 'girl';
	const K = o.kind;
	const puffer = K === 'puffer';
	const coat = K === 'coat';
	const shortSl = K === 'tee' || K === 'dress';
	const D = {...D0, slW: D0.slW * (puffer ? 1.22 : coat ? 1.08 : 1), sh: D0.sh + (puffer ? 30 : coat ? 12 : 0)};
	const bottom = K === 'dress' ? 'skirt' : o.bottom ?? 'pants';
	const sS = Math.max(0, Math.min(1, sit));
	const ground = sitKind === 'ground';
	const SI = sitGeom(D, ground);
	const wPh = walk === undefined ? 0 : walk * Math.PI;
	const wOn = walk === undefined || sS > 0 ? 0 : 1;
	const wBob = wOn * walkPose(walk).bob; // body is highest when one foot is up
	const wLift = (sd: number) => wOn * Math.max(0, Math.sin(wPh) * -sd) * 110; // sd -1 lifts on the first half
	const wSway = walkSway ? wOn * walkPose(walk).sway : 0;
	const dS = SI.drop * sS - wBob; // upper body goes down by this (figure units)
	const gOrder = ground && sS >= 0.5; // cross-legged: shins in front of the torso
	hairLen = hairLen ?? (lk?.hairLen ? lk.hairLen - 120 * sS : undefined) ?? D.hem + 400 - 330 * sS;
	const breathe = Math.sin(t * 2.3) * 6;
	const shY = D.top + D.slW / 2 + 16;
	const cid = `af${who}${Math.round(x)}${Math.round(y)}`;
	// drawn sleeve radius (wider than the joint spacing slW: the arms are not sticks)
	const rS = D.slW * (girl ? 0.6 : 0.64);
	// two-bone IK: wrist to a target, elbow pointing away from the body
	const ik = (sd: number, tg: [number, number]): Arm => {
		const sx = sd * D.sh, sy = shY;
		const dx = tg[0] - sx, dy = tg[1] - sy;
		const d = Math.min(Math.hypot(dx, dy), D.up + D.fore - 1);
		const al = Math.acos(Math.max(-1, Math.min(1, (D.up * D.up + d * d - D.fore * D.fore) / (2 * D.up * d))));
		// of the two elbow solutions take the lower one: elbows hang, they do not float
		const b0 = Math.atan2(dx, dy);
		const a1 = elbowsOut ? (sd * Math.sin(b0 + al) > sd * Math.sin(b0 - al) ? b0 + al : b0 - al) : Math.cos(b0 + al) > Math.cos(b0 - al) ? b0 + al : b0 - al;
		const ex = sx + Math.sin(a1) * D.up, ey = sy + Math.cos(a1) * D.up;
		const a2 = Math.atan2(tg[0] - ex, tg[1] - ey);
		return [(a1 * 180) / Math.PI / sd, ((a1 - a2) * 180) / Math.PI / sd];
	};
	const lens: Record<number, [number, number]> = {};
	const twoPt = (sd: number, el: [number, number], tg: [number, number]): Arm => {
		const sx = sd * D.sh, sy = shY;
		const a1 = Math.atan2(el[0] - sx, el[1] - sy);
		const a2 = Math.atan2(tg[0] - el[0], tg[1] - el[1]);
		lens[sd] = [Math.hypot(el[0] - sx, el[1] - sy), Math.hypot(tg[0] - el[0], tg[1] - el[1])];
		return [(a1 * 180) / Math.PI / sd, ((a1 - a2) * 180) / Math.PI / sd];
	};
	const swing = (q: number): Arm => [3 * q, 22 * q]; // arm forward with the opposite foot: elbow bends a little
	const sL = Math.max(0, -Math.sin(wPh)) * wOn, sR = Math.max(0, Math.sin(wPh)) * wOn;
	const armL = reachL ? (elbowL ? twoPt(-1, elbowL, reachL) : ik(-1, reachL)) : [armL0[0] + swing(sL)[0], armL0[1] + swing(sL)[1]] as Arm;
	const armR = reachR ? (elbowR ? twoPt(1, elbowR, reachR) : ik(1, reachR)) : [armR0[0] + swing(sR)[0], armR0[1] + swing(sR)[1]] as Arm;

	const pat = (w: number, h: number, x0: number, y0: number, key: string) => {
		if (!o.pattern) return null;
		const out: React.ReactNode[] = [];
		for (let yy = y0; yy < y0 + h; yy += 170)
			for (let xx = x0 + (((yy - y0) / 170) % 2) * 85; xx < x0 + w; xx += 170)
				out.push(o.pattern === 'dots'
					? <circle key={`${key}${xx}_${yy}`} cx={xx} cy={yy} r={16} fill={o.accent} />
					: <path key={`${key}${xx}_${yy}`} d={PAT(o.pattern)} transform={`translate(${xx} ${yy}) scale(1.3)`} fill={o.accent} />);
		return out;
	};

	/* arm: shoulder at (sd*D.sh, shY); angles measured from straight down, positive = away from the body.
	   The sleeve is ONE shape (shoulder cap, upper arm, rounded elbow, tapered forearm, cuff), outlined once,
	   with cloth folds on the inside of the bend and a soft shade along the under side. */
	const armParts = (sd: number, A: Arm) => {
		const [U, F] = lens[sd] ?? [D.up, D.fore];
		const a1 = rad(A[0]) * sd;
		const a2 = a1 + rad(A[1]) * sd * -1;
		const S: V = [sd * D.sh, shY];
		const E: V = [S[0] + Math.sin(a1) * U, S[1] + Math.cos(a1) * U];
		const W: V = [E[0] + Math.sin(a2) * F, E[1] + Math.cos(a2) * F];
		const u1 = nrm([E[0] - S[0], E[1] - S[1]]), u2 = nrm([W[0] - E[0], W[1] - E[1]]);
		const deg = (-a2 * 180) / Math.PI;
		// straight wide tube (author's reference): barely narrower at the wrist; the rolled cuff a touch wider
		const rE = rS * 0.97, rW = rS * 0.92, rC = rW + 10;
		const bend = Math.hypot(u2[0] - u1[0], u2[1] - u1[1]); // 0 straight … 2 folded
		const inn = nrm([u2[0] - u1[0], u2[1] - u1[1]]); // inside of the bend
		// shade side: the side of each piece that faces down / toward the body
		const shSide = (u: V): V => { const n: V = [-u[1], u[0]]; return n[0] * -sd * 0.7 + n[1] * 0.7 >= 0 ? n : [-n[0], -n[1]]; };
		const n1 = shSide(u1), n2 = shSide(u2);
		const cuffL = shortSl ? 0 : Math.min(F * 0.16, rW * 0.95);
		const C0: V = add(W, u2, -cuffL);
		const sleeveC = K === 'shirt' ? o.top : o.topSh;
		// where the hand starts past the wrist: kept as before (the film places its grips from it, see handDims)
		const hOff = shortSl ? 4 : rS * (puffer ? 0.86 : 0.74) * 0.45;
		const handAt = `translate(${P2(add(W, u2, hOff))}) rotate(${deg})`;
		const f = D.fist * handS;
		const clipId = `${cid}a${sd}`;
		// shapes of the long sleeve
		const nW: V = [-u2[1], u2[0]];
		const sleeve = (g: number) => [circ(S, rS + g), taper(S, E, rS + g, rE + g), circ(E, rE + g), taper(E, C0, rE + g, rW + g, 2),
			// rolled cuff band: a slightly wider ring with a flat, softly rounded end
			taper(add(C0, u2, -2), W, rC + g, rC + g, g * 0.7), `M ${P2(add(add(W, u2, g * 0.7), nW, rC + g))} Q ${P2(add(W, u2, rC * 0.22 + g))} ${P2(add(add(W, u2, g * 0.7), nW, -rC - g))} Z`];
		// bare arm (short sleeves): skin limb + a short flared sleeve
		const sk = girl ? [rS * 1.0, rS * 0.95, rS * 0.88] : [rS * 0.74, rS * 0.68, rS * 0.62]; // girl's bare arms fuller
		const SX: V = add(S, u1, U * 0.44);
		const skin = (g: number) => [circ(S, sk[0] + g), taper(S, E, sk[0] + g, sk[1] + g), circ(E, sk[1] + g), taper(E, add(W, u2, 10), sk[1] + g, sk[2] + g)];
		const shortSleeve = (g: number) => [circ(S, rS * 1.02 + g), taper(S, SX, rS * 1.02 + g, rS * 0.98 + g, g)];
		const hand = (pass: 'ink' | 'body') => o.mitt ? (pass === 'ink' ? null : (
			<g transform={`translate(${P2(add(W, u2, 6))}) rotate(${deg})`}>
				<g transform={`translate(0 ${D.fist * 0.75})`}>
					<ellipse rx={D.fist * 1.12} ry={D.fist * 1.22} fill={o.mitt} stroke={INK} strokeWidth={LW} />
					<ellipse cx={-sd * D.fist * 0.86} cy={-D.fist * 0.3} rx={D.fist * 0.4} ry={D.fist * 0.55} transform={`rotate(${sd * 25} ${-sd * D.fist * 0.86} ${-D.fist * 0.3})`} fill={o.mitt} stroke={INK} strokeWidth={LW * 0.8} />
					<path d={`M ${-D.fist * 0.95} ${-D.fist * 0.8} Q 0 ${-D.fist * 0.6} ${D.fist * 0.95} ${-D.fist * 0.8}`} stroke={INK} strokeWidth={LW * 0.6} fill="none" />
					<path d={`M ${sd * D.fist * 0.5} ${-D.fist * 0.2} q ${sd * 14} ${D.fist * 0.5} 0 ${D.fist}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
				</g>
			</g>
		)) : <g transform={handAt}><Hand sd={sd} f={f} c={SKIN} pass={pass} /></g>;
		const ink = (ds: string[], g: number) => ds.map((d, i) => <path key={`${g}${i}`} d={d} fill={INK} />);
		const fill = (ds: string[], c: string) => ds.map((d, i) => <path key={i} d={d} fill={c} />);
		// folds on the inside of the elbow: more of them the more it bends
		const folds = () => {
			if (bend < 0.35) return <path d={`M ${P2(add(E, inn, rE * 0.2))} q ${P2([u2[0] * 30 + inn[0] * 18, u2[1] * 30 + inn[1] * 18])} ${P2([u2[0] * 54, u2[1] * 54])}`} stroke={INK} strokeWidth={LW * 0.45} fill="none" opacity={0.5} strokeLinecap="round" />;
			const P = add(E, inn, rE * 0.82);
			const k = Math.min(1, bend);
			const ds = [
				`M ${P2(add(P, u1, -rE * 0.9 * k))} Q ${P2(add(E, inn, rE * 0.25))} ${P2(add(P, u2, rE * 0.9 * k))}`,
				`M ${P2(add(add(P, u1, -rE * 1.6 * k), inn, -rE * 0.05))} Q ${P2(add(add(E, u1, -rE * 0.6), inn, rE * 0.35))} ${P2(add(P, inn, -rE * 0.55))}`,
				`M ${P2(add(add(P, u2, rE * 1.5 * k), inn, -rE * 0.08))} Q ${P2(add(add(E, u2, rE * 0.7), inn, rE * 0.3))} ${P2(add(P, inn, -rE * 0.4))}`,
			];
			return <>{ds.map((d, i) => <path key={i} d={d} stroke={INK} strokeWidth={LW * (i ? 0.42 : 0.55)} fill="none" strokeLinecap="round" opacity={i ? 0.55 : 0.75} />)}
				{/* a soft highlight on the outer elbow, the cloth stretched there */}
				<path d={`M ${P2(add(add(E, inn, -rE * 0.72), u1, -rE * 0.5))} Q ${P2(add(E, inn, -rE * 0.95))} ${P2(add(add(E, inn, -rE * 0.72), u2, rE * 0.5))}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.28} strokeLinecap="round" /></>;
		};
		const shade = (r0: number, r1: number, r2: number) => (
			<g clipPath={`url(#${clipId})`}>
				<path d={`M ${P2(add(S, n1, r0 * 1.0))} L ${P2(add(E, n1, r1 * 1.0))}`} stroke={o.topSh} strokeWidth={r0 * 0.75} strokeLinecap="round" />
				<path d={`M ${P2(add(E, n2, r1 * 1.0))} L ${P2(add(W, n2, r2 * 1.0))}`} stroke={o.topSh} strokeWidth={r1 * 0.7} strokeLinecap="round" />
			</g>
		);
		const sleeveDetails = () => (
			<>
				<clipPath id={clipId}>{sleeve(0).map((d, i) => <path key={i} d={d} />)}</clipPath>
				{shade(rS, rE, rW)}
				{puffer && [0.33, 0.68].map((q) => {
					const c: V = add(S, u1, U * q);
					return <path key={q} transform={`translate(${P2(c)}) rotate(${(-a1 * 180) / Math.PI})`} d={`M ${-rS} 0 Q 0 30 ${rS} 0`} stroke={INK} strokeWidth={LW * 0.55} fill="none" opacity={0.7} />;
				})}
				{puffer && [0.4].map((q) => {
					const c: V = add(E, u2, F * q);
					return <path key={q} transform={`translate(${P2(c)}) rotate(${deg})`} d={`M ${-rE} 0 Q 0 28 ${rE} 0`} stroke={INK} strokeWidth={LW * 0.55} fill="none" opacity={0.7} />;
				})}
				{o.pattern && <g clipPath={`url(#${clipId})`} opacity={0.9}>
					{[add(S, u1, U * 0.35), add(S, u1, U * 0.8), add(E, u2, F * 0.4)].map((c, i) => <path key={i} d={PAT(o.pattern)} transform={`translate(${P2(c)}) scale(1.15)`} fill={o.accent} />)}
				</g>}
				{folds()}
				{/* a fold or two on the upper arm, under the shoulder */}
				<path d={`M ${P2(add(add(S, u1, U * 0.36), n1, rS * 0.55))} q ${P2([u1[0] * 34 - n1[0] * 26, u1[1] * 34 - n1[1] * 26])} ${P2([u1[0] * 70 - n1[0] * 18, u1[1] * 70 - n1[1] * 18])}`} stroke={INK} strokeWidth={LW * 0.4} fill="none" opacity={0.45} strokeLinecap="round" />
				{/* cuff band: its top edge, a soft shade at the roll, ribbing on knits */}
					{cuffL > 0 && <g>
						<path d={`M ${P2(add(add(C0, u2, 10), nW, rW * 0.6))} L ${P2(add(add(W, u2, -8), nW, rW * 0.6))}`} stroke={o.topSh} strokeWidth={rW * 0.45} strokeLinecap="round" opacity={0.8} />
						<path d={`M ${P2(add(C0, nW, rC + 4))} Q ${P2(add(C0, u2, 12))} ${P2(add(C0, nW, -rC - 4))}`} stroke={INK} strokeWidth={LW * 0.8} fill="none" strokeLinecap="round" />
						{(K === 'hoodie' || K === 'sweater' || K === 'cardigan') && [-0.5, 0, 0.5].map((q) => <path key={q} d={`M ${P2(add(add(C0, nW, rC * q), u2, 24))} L ${P2(add(add(W, nW, rC * q), u2, -10))}`} stroke={INK} strokeWidth={LW * 0.35} opacity={0.35} strokeLinecap="round" />)}
						{K === 'shirt' && <circle cx={add(C0, u2, cuffL * 0.5)[0] + n2[0] * rW * 0.45} cy={add(C0, u2, cuffL * 0.5)[1] + n2[1] * rW * 0.45} r={9} fill="#d8d0c4" stroke={INK} strokeWidth={4} />}
					</g>}
					{/* sleeve seam where it meets the shoulder */}
				{!puffer && <path d={`M ${sd * (D.sh - rS * 0.7)} ${shY - rS * 0.55} Q ${sd * (D.sh - rS * 0.5)} ${shY + rS * 0.4} ${sd * (D.sh - rS * 0.72)} ${shY + rS * 1.2}`} stroke={INK} strokeWidth={LW * 0.45} fill="none" strokeLinecap="round" opacity={0.45} />}
			</>
		);
		if (shortSl) {
			return {
				under: <>{hand('ink')}{hand('body')}</>,
				ink: <>{ink(skin(LW), 1)}</>,
				mid: <>
					{fill(skin(0), SKIN)}
					<clipPath id={clipId}>{skin(0).map((d, i) => <path key={i} d={d} />)}</clipPath>
					<g clipPath={`url(#${clipId})`}><path d={`M ${P2(add(E, n2, sk[1]))} L ${P2(add(W, n2, sk[2]))}`} stroke={SKIN_SH} strokeWidth={sk[2] * 0.6} strokeLinecap="round" /></g>
					{bend > 0.5 && <path d={`M ${P2(add(add(E, inn, sk[1] * 0.85), u1, -18))} q ${P2([inn[0] * -10, inn[1] * -10])} ${P2([u1[0] * 18 + u2[0] * 18, u1[1] * 18 + u2[1] * 18])}`} stroke={INK} strokeWidth={LW * 0.4} fill="none" opacity={0.5} strokeLinecap="round" />}
					{ink(shortSleeve(LW), 2)}
				</>,
				top: <>
					{fill(shortSleeve(0), o.top)}
					<g transform={`translate(${P2(SX)}) rotate(${(-a1 * 180) / Math.PI})`}>
						<path d={`M ${-rS * 0.98} -30 L ${rS * 0.98} -30`} stroke={o.topSh} strokeWidth={26} />
						<path d={`M ${-rS * 0.6} -110 q 10 40 -6 70 M ${rS * 0.5} -120 q -8 40 6 74`} stroke={INK} strokeWidth={LW * 0.4} fill="none" opacity={0.45} strokeLinecap="round" />
					</g>
					{o.pattern && <path d={PAT(o.pattern)} transform={`translate(${P2(add(S, u1, U * 0.22))}) scale(1.15)`} fill={o.accent} />}
				</>,
			};
		}
		return {
			under: <>{hand('ink')}{hand('body')}</>,
			ink: <>{ink(sleeve(LW), 1)}</>,
			mid: null,
			top: <>{fill(sleeve(0), o.top)}{sleeveDetails()}</>,
		};
	};

	const T0 = D.top;
	const lift = girl ? 70 : 86; // collar sits higher: the neck reads shorter
	const T = T0 - lift;
	const pf = puffer ? 44 : coat ? 18 : 0;
	const H = D.half + pf, Hw = K === 'tee' ? H : D.waist + pf, Hh = K === 'tee' ? H + 6 : D.hip + pf; // tee: straight, no waist
	const M = D.hem + (coat ? 620 - (ground ? 440 : 330) * sS : puffer ? 40 : K === 'dress' ? -120 : 0);
	const fl = coat ? 90 : puffer ? 20 : K === 'tee' ? 4 : girl ? 16 : 6; // flare at the hem
	const nk = girl ? 118 : 150; // half-width of the collar at the neck
	const yW = T0 + (M - T0) * (girl ? 0.5 : 0.58);
	const shTop = shY - rS + 6;
	// right half of the torso outline, from the neck to the centre of the hem
	const side = (sd: number) => {
		const X = (v: number) => sd * v;
		return [
			`C ${X(nk + 70)} ${T + 10} ${X(D.sh - 110)} ${shTop - 8} ${X(D.sh - 10)} ${shTop}`,
			`Q ${X(H + 20)} ${shTop + 30} ${X(H)} ${T0 + 210}`,
			`C ${X(H - 4)} ${yW - 220} ${X(Hw)} ${yW - 140} ${X(Hw)} ${yW}`,
			`C ${X(Hw)} ${yW + 160} ${X(Hh + fl)} ${M - 240} ${X(Hh + fl)} ${M - 40}`,
			`Q ${X(Hh + fl)} ${M + 6} ${X(Hh + fl - 70)} ${M + 6}`,
		];
	};
	const torso = [
		`M ${-nk} ${T} Q 0 ${T + 22} ${nk} ${T}`,
		...side(1),
		`Q 0 ${M + 30} ${-Hh - fl + 70} ${M + 6}`,
		`Q ${-Hh - fl} ${M + 6} ${-Hh - fl} ${M - 40}`,
		`C ${-Hh - fl} ${M - 240} ${-Hw} ${yW + 160} ${-Hw} ${yW}`,
		`C ${-Hw} ${yW - 140} ${-H + 4} ${yW - 220} ${-H} ${T0 + 210}`,
		`Q ${-H - 20} ${shTop + 30} ${-D.sh + 10} ${shTop}`,
		`C ${-D.sh + 110} ${shTop - 8} ${-nk - 70} ${T + 10} ${-nk} ${T} Z`,
	].join(' ');

	const P = D.pHalf;
	const Lc = P * 0.53, wT = P * 0.43, wB = P * (girl ? 0.39 : 0.4); // leg centre, half-width at the hip and at the ankle: wide straight columns
	const bare = bottom === 'skirt' || bottom === 'shorts';
	const lw2 = bare ? (girl ? 0.86 : 0.66) : 1; // boy's bare legs slimmer
	const legTop = D.hem - 60;
	const knee = (D.hem + D.floor) / 2 + 120;
	const wK = (wT + wB) / 2;
	const boots = (o.shoeKind ?? 'sneaker') === 'boot';
	const ankleH = bare || boots ? 0 : girl ? 64 : 70; // a short bit of bare ankle above the shoe
	const pEnd = D.floor - ankleH;
	const cuffH = bare || boots ? 0 : girl ? 120 : 136; // turned-up cuff at the bottom
	const leg = (sd: number) => {
		const X = (v: number) => sd * v;
		const o1 = Lc + wT * lw2, o2 = Lc + wK * lw2 * (bare ? 0.9 : 1.0), o3 = Lc + wB * lw2;
		const i1 = Lc - wT * lw2, i2 = Lc - wK * lw2 * (bare ? 0.9 : 1.0), i3 = Lc - wB * lw2;
		const yb = bare ? D.floor : pEnd;
		return `M ${X(i1)} ${legTop} L ${X(o1)} ${legTop} C ${X(o1 + 2)} ${legTop + 500} ${X(o2)} ${knee - 300} ${X(o2)} ${knee} C ${X(o2)} ${knee + 300} ${X(o3 + 2)} ${yb - 300} ${X(o3)} ${yb}`
			+ (bare ? ` L ${X(i3)} ${yb}` : ` Q ${X(Lc)} ${yb + 10} ${X(i3)} ${yb}`)
			+ ` C ${X(i3)} ${yb - 300} ${X(i2)} ${knee + 300} ${X(i2)} ${knee} C ${X(i2)} ${knee - 300} ${X(i1 + 2)} ${legTop + 500} ${X(i1)} ${legTop} Z`;
	};
	const Mh = D.hem;
	const hips = `M ${-Lc - wT} ${Mh - 200} L ${Lc + wT} ${Mh - 200} L ${Lc + wT} ${Mh + 120} Q ${Lc} ${Mh + 150} ${Lc - wT * 0.6} ${Mh + 150} Q 0 ${Mh - 160} ${-Lc + wT * 0.6} ${Mh + 150} Q ${-Lc} ${Mh + 150} ${-Lc - wT} ${Mh + 120} Z`;
	const legFill = bare ? o.tights ?? SKIN : o.pants;
	const legSh = bare ? (o.tights ? INK : SKIN_SH) : o.pantsSh;
	const skirtBot = Mh + (bottom === 'shorts' ? 420 : 720);
	const skirtW = bottom === 'shorts' ? Lc + wT + 30 : Hh + 170;
	const skirtTopW = Math.max(Hw, Lc + wT * lw2) + 14;
	const mkSkirt = (Mh: number, skirtBot: number) => bottom === 'shorts'
		? `M ${-skirtTopW} ${Mh - 220} L ${skirtTopW} ${Mh - 220} L ${skirtW} ${skirtBot} Q ${skirtW * 0.5} ${skirtBot + 14} 18 ${skirtBot} L 0 ${Mh + 160} L -18 ${skirtBot} Q ${-skirtW * 0.5} ${skirtBot + 14} ${-skirtW} ${skirtBot} Z`
		: `M ${-skirtTopW} ${Mh - 220} L ${skirtTopW} ${Mh - 220} C ${skirtTopW + 60} ${Mh} ${skirtW} ${skirtBot - 200} ${skirtW} ${skirtBot - 20} Q ${skirtW * 0.5} ${skirtBot + 30} 0 ${skirtBot + 20} Q ${-skirtW * 0.5} ${skirtBot + 30} ${-skirtW} ${skirtBot - 20} C ${-skirtW} ${skirtBot - 200} ${-skirtTopW - 60} ${Mh} ${-skirtTopW} ${Mh - 220} Z`;

	const head = back
		? (girl ? null : <BoyBust x={0} y={0} expr={expr as BoyExpr} t={t} headOnly neckEnd={D.neckEnd} tilt={tilt} back />)
		: girl
		? <GirlBust x={0} y={0} expr={expr as GirlExpr} t={t} headOnly neckEnd={D.neckEnd} part="front" lockLen={820} look={look} tilt={tilt} mouth={mouth} speak={speak} flush={flush} />
		: <BoyBust x={0} y={0} expr={expr as BoyExpr} t={t} headOnly neckEnd={D.neckEnd} look={look} tilt={tilt} mouth={mouth} speak={speak} flush={flush} />;
	// beanie, in head units
	const hb = girl ? {top: -860, band: -330, w: 425} : {top: -770, band: -300, w: 470};
	const hat = o.hat ? (
		<g transform={`rotate(${tilt} 0 300)`}>
			<path d={`M ${-hb.w + 30} ${hb.band - 60} C ${-hb.w + 10} ${hb.top + 40} ${-180} ${hb.top - 10} 0 ${hb.top - 10} C 180 ${hb.top - 10} ${hb.w - 10} ${hb.top + 40} ${hb.w - 30} ${hb.band - 60} Z`} fill={o.hat} stroke={INK} strokeWidth={LW * 1.1} strokeLinejoin="round" />
			{[-200, -100, 0, 100, 200].map((xx) => <path key={xx} d={`M ${xx * 1.3} ${hb.band - 120} Q ${xx * 1.05} ${hb.top + 120} ${xx * 0.5} ${hb.top + 30}`} stroke={INK} strokeWidth={LW * 0.45} fill="none" opacity={0.35} />)}
			<rect x={-hb.w} y={hb.band - 170} width={hb.w * 2} height={190} rx={70} fill={o.hat} stroke={INK} strokeWidth={LW * 1.1} />
			{Array.from({length: 13}).map((_, k) => <line key={k} x1={-hb.w + 70 + k * ((hb.w * 2 - 140) / 12)} y1={hb.band - 140} x2={-hb.w + 70 + k * ((hb.w * 2 - 140) / 12)} y2={hb.band - 10} stroke={INK} strokeWidth={LW * 0.4} opacity={0.35} />)}
			<circle cx={0} cy={hb.top - 70} r={95} fill={o.scarf ?? o.hat} stroke={INK} strokeWidth={LW * 1.1} />
			<path d={`M -50 ${hb.top - 110} q 30 -20 60 -6`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} />
		</g>
	) : null;

	const shoe = (sd: number) => {
		const k = o.shoeKind ?? 'sneaker';
		const w = D.shoeW, h = D.shoeH;
		const wb = wB * lw2;
		// toe points a little outward
		const X = (v: number) => sd * v;
		if (k === 'boot') return (
			<g>
				<path d={`M ${X(-wb - 18)} ${-190} L ${X(wb + 18)} ${-190} L ${X(wb + 20)} ${h * 0.15} Q ${X(w / 2 + 34)} ${h * 0.15} ${X(w / 2 + 34)} ${h * 0.7} L ${X(w / 2 + 34)} ${h} L ${X(-w / 2 + 6)} ${h} L ${X(-w / 2 + 6)} ${h * 0.3} Q ${X(-w / 2 + 6)} ${h * 0.05} ${X(-wb - 18)} ${h * 0.05} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M ${X(-wb - 10)} ${-150} Q ${X(-wb - 4)} ${-40} ${X(-wb + 30)} ${h * 0.4}`} stroke={o.shoeSh} strokeWidth={30} fill="none" strokeLinecap="round" />
				<path d={`M ${X(-w / 2 + 6)} ${h * 0.78} L ${X(w / 2 + 34)} ${h * 0.78} L ${X(w / 2 + 34)} ${h} L ${X(-w / 2 + 6)} ${h} Z`} fill={o.shoeSh} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
				<path d={`M ${X(wb * 0.2)} ${h * 0.25} Q ${X(w / 2)} ${h * 0.2} ${X(w / 2 + 20)} ${h * 0.6}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.3} strokeLinecap="round" />
				{puffer && <path d={`M ${-wb - 30} ${-190} L ${wb + 30} ${-190} L ${wb + 30} -120 Q 0 -96 ${-wb - 30} -120 Z`} fill="#f6efe4" stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />}
			</g>
		);
		if (k === 'skate') {
			// lace-up skate boot standing on a steel blade: boot top above the ankle, the blade takes the lowest 64 units
			const bh = 64, b = h - bh;
			return (
				<g>
					<path d={`M ${X(-wb - 22)} ${-230} L ${X(wb + 22)} ${-230} L ${X(wb + 26)} ${b * 0.1} Q ${X(w / 2 + 30)} ${b * 0.1} ${X(w / 2 + 30)} ${b * 0.7} L ${X(w / 2 + 30)} ${b} L ${X(-w / 2 + 10)} ${b} L ${X(-w / 2 + 10)} ${b * 0.2} Q ${X(-w / 2 + 10)} ${-60} ${X(-wb - 22)} ${-120} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					<path d={`M ${X(-wb - 30)} ${-236} L ${X(wb + 30)} ${-236} L ${X(wb + 30)} ${-186} L ${X(-wb - 30)} ${-186} Z`} fill={o.shoeSh} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					{[-150, -100, -50, 0].map((yy) => <path key={yy} d={`M ${X(-wb * 0.5)} ${yy} L ${X(wb * 0.5)} ${yy + 20} M ${X(wb * 0.5)} ${yy} L ${X(-wb * 0.5)} ${yy + 20}`} stroke={o.shoeSh} strokeWidth={9} strokeLinecap="round" />)}
					<path d={`M ${X(-w / 2 + 10)} ${b - 22} L ${X(w / 2 + 30)} ${b - 22} L ${X(w / 2 + 30)} ${b} L ${X(-w / 2 + 10)} ${b} Z`} fill={o.shoeSh} stroke={INK} strokeWidth={LW * 0.6} strokeLinejoin="round" />
					{[-w / 2 + 50, w / 2 - 20].map((xx) => <rect key={xx} x={Math.min(X(xx - 14), X(xx + 14))} y={b} width={28} height={bh * 0.55} fill="#9aa4b4" stroke={INK} strokeWidth={LW * 0.5} />)}
					<path d={`M ${X(-w / 2 - 10)} ${h - 22} L ${X(w / 2 + 40)} ${h - 22} Q ${X(w / 2 + 80)} ${h - 22} ${X(w / 2 + 70)} ${h - 50} L ${X(w / 2 + 74)} ${h} L ${X(-w / 2 - 10)} ${h} Z`} fill="#dfe6f0" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					<path d={`M ${X(-w / 2)} ${h - 12} L ${X(w / 2 + 40)} ${h - 12}`} stroke="#ffffff" strokeWidth={6} opacity={0.8} />
					<path d={`M ${X(wb * 0.2)} ${b * 0.2} Q ${X(w / 2)} ${b * 0.15} ${X(w / 2 + 16)} ${b * 0.6}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
				</g>
			);
		}
		if (k === 'slipper') return (
			<g>
				<path d={`M ${X(-w / 2 - 10)} ${h} Q ${X(-w / 2 - 24)} ${-14} ${X(10)} ${-24} Q ${X(w / 2 + 40)} ${-10} ${X(w / 2 + 26)} ${h} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M ${X(-w / 2 - 6)} ${h * 0.72} Q ${X(10)} ${h * 0.86} ${X(w / 2 + 24)} ${h * 0.72}`} stroke={o.shoeSh} strokeWidth={22} fill="none" />
				<circle cx={X(40)} cy={6} r={36} fill="#fff" stroke={INK} strokeWidth={LW * 0.6} />
				{[-1, 1].map((q) => <circle key={q} cx={X(40) + q * 26} cy={-24} r={14} fill="#fff" stroke={INK} strokeWidth={LW * 0.45} />)}
			</g>
		);
		if (k === 'flat') return (
			<g>
				<path d={`M ${X(-w / 2 + 6)} ${h} L ${X(-w / 2 + 6)} ${h * 0.5} Q ${X(-w / 2 + 6)} ${h * 0.2} ${X(-w / 2 + 60)} ${h * 0.2} L ${X(w / 2 - 30)} ${h * 0.2} Q ${X(w / 2 + 30)} ${h * 0.2} ${X(w / 2 + 30)} ${h * 0.7} L ${X(w / 2 + 30)} ${h} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M ${X(-wb)} ${h * 0.28} Q 0 ${h * 0.6} ${X(wb)} ${h * 0.28}`} stroke={INK} strokeWidth={LW * 0.6} fill={legFill} />
				<path d={`M ${X(-wb * 0.7)} ${h * 0.4} L ${X(wb * 0.7)} ${h * 0.4}`} stroke={o.shoeSh} strokeWidth={14} strokeLinecap="round" />
				<path d={`M ${X(-w / 2 + 6)} ${h - 14} L ${X(w / 2 + 30)} ${h - 14}`} stroke={o.shoeSh} strokeWidth={18} />
				<path d={`M ${X(w * 0.18)} ${h * 0.36} q ${X(50)} -4 ${X(80)} ${h * 0.3}`} stroke="#fff" strokeWidth={9} fill="none" opacity={0.35} strokeLinecap="round" />
			</g>
		);
		// flat wide slip-on, as in the reference: low rounded body, a band across the top, a flat sole
		return (
			<g>
				<path d={`M ${X(-w / 2 - 6)} ${h} L ${X(-w / 2 - 6)} ${h * 0.45} Q ${X(-w / 2 - 6)} ${-4} ${X(-w / 2 + 60)} ${-4} L ${X(w / 2 - 40)} ${-4} Q ${X(w / 2 + 40)} ${h * 0.02} ${X(w / 2 + 40)} ${h * 0.6} L ${X(w / 2 + 40)} ${h} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M ${X(-w / 2 + 18)} ${h * 0.3} L ${X(w / 2 - 10)} ${h * 0.3}`} stroke={o.accent ?? o.shoeSh} strokeWidth={h * 0.16} strokeLinecap="round" opacity={0.75} />
				<path d={`M ${X(-w / 2 - 6)} ${h * 0.7} L ${X(w / 2 + 40)} ${h * 0.7}`} stroke={INK} strokeWidth={LW * 0.7} />
				<path d={`M ${X(-w / 2 + 2)} ${h * 0.74} L ${X(w / 2 + 32)} ${h * 0.74} L ${X(w / 2 + 32)} ${h - 8} L ${X(-w / 2 + 2)} ${h - 8} Z`} fill={o.shoeSh} />
				<path d={`M ${X(w * 0.12)} ${h * 0.12} q ${X(60)} 0 ${X(90)} ${h * 0.24}`} stroke="#fff" strokeWidth={9} fill="none" opacity={0.4} strokeLinecap="round" />
			</g>
		);
	};

	// details on the front of the top
	const front = () => {
		switch (K) {
			case 'cardigan':
				return (<>
					<path d={`M -96 ${T + 4} Q 0 ${T + 24} 96 ${T + 4} L 84 ${M + 14} L -84 ${M + 14} Z`} fill={o.inner} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M -64 ${T + 10} L 0 ${T + 120} L 64 ${T + 10}`} fill="none" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					{/* cardigan front edges fall in soft folds */}
					<path d={`M -96 ${T + 200} q -20 300 -6 600 M 96 ${T + 200} q 20 300 6 600`} stroke={o.topSh} strokeWidth={20} fill="none" strokeLinecap="round" />
					{[0, 1, 2, 3].map((k) => <circle key={k} cx={-128} cy={T + 250 + k * 250} r={20} fill="#f2d36a" stroke={INK} strokeWidth={LW * 0.5} />)}
									</>);
			case 'hoodie':
				return (<>
					<path d={`M -250 ${T + 10} Q -270 ${T + 170} 0 ${T + 190} Q 270 ${T + 170} 250 ${T + 10} Q 0 ${T + 90} -250 ${T + 10} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					<path d={`M -190 ${T + 70} Q 0 ${T + 150} 190 ${T + 70}`} stroke={INK} strokeWidth={LW * 0.45} fill="none" opacity={0.5} />
					{[-60, 60].map((cx) => (
						<g key={cx}>
							{tube(`M ${cx} ${T + 140} Q ${cx + (cx < 0 ? -14 : 14)} ${T + 340} ${cx + (cx < 0 ? -6 : 10)} ${T + 540}`, 16, '#f6e4c4')}
							<rect x={cx - 16 + (cx < 0 ? -6 : 10)} y={T + 530} width={32} height={44} rx={8} fill="#cdbfa6" stroke={INK} strokeWidth={LW * 0.5} />
						</g>
					))}
					<path d={`M ${-Hw * 0.66} ${M - 470} L ${Hw * 0.66} ${M - 470} Q ${Hw * 0.74} ${M - 300} ${Hw * 0.8} ${M - 150} L ${-Hw * 0.8} ${M - 150} Q ${-Hw * 0.74} ${M - 300} ${-Hw * 0.66} ${M - 470} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M ${-Hw * 0.5} ${M - 400} q -30 100 -40 220 M ${Hw * 0.5} ${M - 400} q 30 100 40 220`} stroke={INK} strokeWidth={LW * 0.4} fill="none" opacity={0.4} strokeLinecap="round" />
					<path d={`M ${-Hh - 6} ${M - 90} Q 0 ${M - 66} ${Hh + 6} ${M - 90}`} fill="none" stroke={INK} strokeWidth={LW * 0.6} />
				</>);
			case 'tee':
			case 'pajama':
			case 'dress':
				return (<>
					<path d={`M -118 ${T + 4} Q 0 ${T + 26} 118 ${T + 4} Q 0 ${T + 150} -118 ${T + 4} Z`} fill={SKIN} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M -136 ${T + 4} Q 0 ${T + 176} 136 ${T + 4}`} fill="none" stroke={o.topSh} strokeWidth={16} />
					{K === 'tee' && o.accent && <path d={girl ? HEART : STAR} transform={`translate(${girl ? 0 : -110} ${T + 420}) scale(3)`} fill={o.accent} stroke={INK} strokeWidth={4} />}
					{K === 'pajama' && [0, 1, 2].map((k) => <circle key={k} cx={0} cy={T + 300 + k * 300} r={18} fill="#fff" stroke={INK} strokeWidth={LW * 0.45} />)}
					{K === 'pajama' && <path d={`M 0 ${T + 150} L 0 ${M}`} stroke={INK} strokeWidth={LW * 0.5} opacity={0.6} />}
					{K === 'dress' && <path d={`M ${-Hw - 30} ${M - 60} L ${Hw + 30} ${M - 60}`} stroke={o.accent} strokeWidth={50} />}
					{K === 'dress' && <g transform={`translate(${Hw * 0.5} ${M - 60})`}><path d="M 0 0 L -50 -30 L -50 30 Z M 0 0 L 50 -30 L 50 30 Z" fill={o.accent} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle r={14} fill={o.accent} stroke={INK} strokeWidth={6} /></g>}
				</>);
			case 'sweater':
				return (<>
					<path d={`M -150 ${T + 4} Q 0 ${T + 120} 150 ${T + 4}`} fill="none" stroke={o.topSh} strokeWidth={56} />
					<path d={`M -150 ${T + 4} Q 0 ${T + 120} 150 ${T + 4} M -178 ${T + 30} Q 0 ${T + 160} 178 ${T + 30}`} fill="none" stroke={INK} strokeWidth={LW * 0.6} />
					<path d={`M -112 ${T + 6} Q 0 ${T + 24} 112 ${T + 6} Q 0 ${T + 90} -112 ${T + 6} Z`} fill={SKIN} stroke={INK} strokeWidth={LW * 0.6} />
					{/* knit band */}
					{o.accent && <rect x={-H - 30} y={T + 420} width={H * 2 + 60} height={120} fill={o.accent} />}
					{!o.accent && [-150, -50, 50, 150].map((q) => <path key={q} d={`M ${q} ${T + 330} ${Array.from({length: 7}).map((_, k) => `q ${k % 2 ? -26 : 26} 60 0 120`).join(' ')}`} stroke={o.topSh} strokeWidth={13} fill="none" strokeLinecap="round" />)}
					{o.accent && <path d={Array.from({length: 12}).map((_, k) => `${k ? 'L' : 'M'} ${-H + k * (H * 2 / 11)} ${T + (k % 2 ? 450 : 510)}`).join(' ')} stroke={o.topSh} strokeWidth={18} fill="none" />}
					<path d={`M ${-Hh - 20} ${M - 80} Q 0 ${M - 56} ${Hh + 20} ${M - 80}`} fill="none" stroke={INK} strokeWidth={LW * 0.55} />
					{Array.from({length: 9}).map((_, k) => <line key={k} x1={-Hh + 40 + k * (Hh * 2 - 80) / 8} y1={M - 70} x2={-Hh + 40 + k * (Hh * 2 - 80) / 8} y2={M} stroke={o.topSh} strokeWidth={10} />)}
				</>);
			case 'shirt':
				return (<>
					<path d={`M -100 ${T + 6} Q 0 ${T + 24} 100 ${T + 6} L 0 ${T + 100} Z`} fill={SKIN} stroke={INK} strokeWidth={LW * 0.6} strokeLinejoin="round" />
					<path d={`M 0 ${T + 90} L 0 ${M + 20}`} stroke={INK} strokeWidth={LW * 0.5} />
					{[0, 1, 2, 3].map((k) => <circle key={k} cx={22} cy={T + 270 + k * 270} r={12} fill="#e8e0d4" stroke={INK} strokeWidth={4} />)}
					<path d={`M 0 ${T + 96} L -150 ${T - 6} L -176 ${T + 130} Z M 0 ${T + 96} L 150 ${T - 6} L 176 ${T + 130} Z`} fill={o.top} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					{o.tie && <path d={`M -28 ${T + 96} L 28 ${T + 96} L 18 ${T + 156} L 46 ${T + 600} L 0 ${T + 660} L -46 ${T + 600} L -18 ${T + 156} Z`} fill={o.tie} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />}
					<rect x={-160} y={T + 370} width={110} height={110} rx={10} fill="none" stroke={INK} strokeWidth={LW * 0.45} opacity={0.5} />
				</>);
			case 'jacket':
				return (<>
					<path d={`M -126 ${T + 4} Q 0 ${T + 24} 126 ${T + 4} L 114 ${M - 60} L -114 ${M - 60} Z`} fill={o.inner} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M -122 ${T + 6} Q 0 ${T + 24} 122 ${T + 6} Q 0 ${T + 120} -122 ${T + 6} Z`} fill={SKIN} stroke={INK} strokeWidth={LW * 0.6} strokeLinejoin="round" />
					<path d={`M -126 ${T + 4} L -180 ${T + 250} L -116 ${T + 230} M 126 ${T + 4} L 180 ${T + 250} L 116 ${T + 230}`} fill="none" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					<rect x={-Hh - 34} y={M - 100} width={Hh * 2 + 68} height={110} rx={30} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.8} />
					<path d={`M ${-H + 70} ${T + 470} L ${-160} ${T + 470} M ${H - 70} ${T + 470} L 160 ${T + 470}`} stroke={INK} strokeWidth={LW * 0.5} opacity={0.6} />
				</>);
			case 'puffer':
				return (<>
					{[1, 2, 3, 4].map((k) => {
						const yy = T + k * ((M - T) / 5);
						return <path key={k} d={`M ${-H - 20} ${yy} Q ${-H / 2} ${yy + 34} 0 ${yy} Q ${H / 2} ${yy + 34} ${H + 20} ${yy}`} stroke={INK} strokeWidth={LW * 0.6} fill="none" opacity={0.7} />;
					})}
					<path d={`M 0 ${T + 60} L 0 ${M + 20}`} stroke={INK} strokeWidth={LW * 0.7} />
					<rect x={-14} y={T + 120} width={28} height={50} rx={6} fill="#d8d0c4" stroke={INK} strokeWidth={5} />
					{/* standing collar */}
					<path d={`M -200 ${T + 60} L -190 ${T - 90} Q 0 ${T - 40} 190 ${T - 90} L 200 ${T + 60} Q 0 ${T + 120} -200 ${T + 60} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				</>);
			case 'coat':
				return (<>
					<path d={`M -112 ${T + 4} Q 0 ${T + 24} 112 ${T + 4} L 40 ${T + 560} L -40 ${T + 560} Z`} fill={o.inner} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					<path d={`M -112 ${T + 4} L -210 ${T + 230} L -116 ${T + 262} L -40 ${T + 560} M 112 ${T + 4} L 210 ${T + 230} L 116 ${T + 262} L 40 ${T + 560}`} fill="none" stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M 40 ${T + 560} L ${Hh * 0.25} ${M + 14}`} stroke={INK} strokeWidth={LW * 0.7} />
					{[0, 1, 2].map((k) => [-1, 1].map((sd) => <circle key={`${k}${sd}`} cx={sd * 95 + 40} cy={T + 680 + k * 260} r={20} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.5} />))}
					<path d={`M ${-Hw - 40} ${T0 + 900} L ${Hw + 40} ${T0 + 900} L ${Hw + 40} ${T0 + 980} L ${-Hw - 40} ${T0 + 980} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.7} />
					<rect x={-30} y={T0 + 885} width={110} height={110} rx={8} fill="none" stroke="#c8a860" strokeWidth={14} />
					<path d={`M ${-Hh * 0.7} ${T0 + 1300} L ${-Hh * 0.2} ${T0 + 1300} M ${Hh * 0.45} ${T0 + 1300} L ${Hh * 0.95} ${T0 + 1300}`} stroke={INK} strokeWidth={LW * 0.55} opacity={0.7} />
				</>);
		}
		return null;
	};

	// soft cel shade and cloth folds on the torso (under the front details)
	const torsoShade = (
		<g clipPath={`url(#${cid}t)`}>
			<path d={`M ${H * 0.7} ${T0 + 120} C ${Hw * 0.66} ${yW - 200} ${Hw * 0.68} ${M - 300} ${Hh * 0.74} ${M + 60} L ${Hh + 200} ${M + 60} L ${H + 200} ${T0 + 120} Z`} fill={o.topSh} opacity={0.6} />
			{/* shadow under the collar / chin */}
			<path d={`M ${-nk - 40} ${T} Q 0 ${T + 120} ${nk + 40} ${T} Z`} fill={o.topSh} opacity={0.6} />
		</g>
	);
	const soft = puffer || coat ? 0 : 1;
	const torsoFolds = (
		<g fill="none" stroke={INK} strokeLinecap="round">
			{/* a few soft grey fold lines, as in the reference: bowed lines at the sides, shallow arcs lower down */}
			<g opacity={0.3 * soft} strokeWidth={LW * 0.5}>
				{[-1, 1].map((sd) => <path key={sd} d={`M ${sd * (Hw - 90)} ${yW - 260} q ${sd * 34} 150 ${sd * 6} 300`} />)}
				{[-1, 1].map((sd) => <path key={`a${sd}`} d={`M ${sd * Hh * (sd < 0 ? 0.62 : 0.12)} ${M - 280 + (sd < 0 ? 0 : 30)} q ${Hh * 0.22} 46 ${Hh * 0.42} 0`} />)}
				{girl && [-1, 1].map((sd) => <path key={`w${sd}`} d={`M ${sd * (Hw - 10)} ${yW - 40} q ${sd * -40} 30 ${sd * -70} 20`} />)}
			</g>
			{/* dashed hem stitch */}
			{(K === 'tee' || K === 'pajama' || K === 'shirt' || K === 'cardigan' || K === 'jacket') && <path d={`M ${-Hh - fl + 40} ${M - 34} Q 0 ${M - 8} ${Hh + fl - 40} ${M - 34}`} strokeWidth={LW * 0.5} strokeDasharray="44 28" opacity={0.5} />}
		</g>
	);

	const scarf = o.scarf ? (
		<g>
			<path d={`M 60 ${T + 60} L 150 ${T + 60} L 172 ${T + 620} L 70 ${T + 630} Z`} fill={o.scarf} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			{[0, 1, 2, 3, 4].map((k) => <line key={k} x1={78 + k * 22} y1={T + 628 - k * 2} x2={80 + k * 22} y2={T + 690} stroke={o.scarf} strokeWidth={12} strokeLinecap="round" />)}
			{[T + 220, T + 380].map((yy) => <path key={yy} d={`M 64 ${yy} L 158 ${yy - 4}`} stroke={INK} strokeWidth={LW * 0.45} opacity={0.5} />)}
			<path d={`M -210 ${T - 90} Q 0 ${T - 20} 210 ${T - 90} L 224 ${T + 80} Q 0 ${T + 180} -224 ${T + 80} Z`} fill={o.scarf} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			<path d={`M -200 ${T} Q 0 ${T + 70} 200 ${T}`} stroke={INK} strokeWidth={LW * 0.45} fill="none" opacity={0.5} />
		</g>
	) : null;

	const arms = ([[-1, armL], [1, armR]] as [number, Arm][]).map(([sd, A]) => [sd, armParts(sd, A)] as const);

	const skirtEls = (Mh: number, skirtBot: number) => (<>
			{bare && <path d={mkSkirt(Mh, skirtBot)} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
			{bottom === 'skirt' && K !== 'dress' && [-0.55, -0.18, 0.18, 0.55].map((f) => <path key={f} d={`M ${f * skirtTopW * 1.6} ${Mh - 100} Q ${f * skirtW * 0.9} ${(Mh + skirtBot) / 2} ${f * skirtW * 1.05} ${skirtBot - 10}`} stroke={o.pantsSh} strokeWidth={16} fill="none" />)}
			{bottom === 'shorts' && [-1, 1].map((sd) => <path key={sd} d={`M ${sd * (skirtW - 30)} ${skirtBot - 40} L ${sd * 40} ${skirtBot - 40}`} stroke={o.pantsSh} strokeWidth={18} />)}
			{K === 'dress' && [-0.55, -0.2, 0.2, 0.55].map((f) => <path key={f} d={`M ${f * Hw} ${Mh - 120} Q ${f * skirtW * 0.9} ${(Mh + skirtBot) / 2} ${f * skirtW * 1.05} ${skirtBot - 10}`} stroke={o.topSh} strokeWidth={16} fill="none" />)}
	</>);

	/* ---- seated legs (sit > 0). Front view.
	   bench: the thigh comes toward the viewer, so it is a short wide block from the hip ending in a round knee cap;
	   the shin hangs straight down from behind the knee to the foot; feet stay flat on the floor line.
	   ground: knees up, the thigh is hidden behind the shin (only its round hip / sides peek out), the knee cap
	   on top of the shin, feet a touch apart in front. */
	const lerp = (a: number, b: number) => a + (b - a) * sS;
	const sole = D.floor + D.shoeH;
	const wTs = wT * lw2 * (1 + 0.1 * sS), wKs = wK * lw2 * (1 + (ground ? 0.12 : 0.16) * sS), wBs = wB * lw2;
	const ybS = bare ? D.floor : pEnd;
	const kRy = gOrder ? wKs * 0.96 : Math.max(2, wKs * 0.66 * sS);
	const uX = Math.min(1, (sS - 0.5) * 2); // cross-legged phase
	const poseOf = (sd: number) => {
		if (gOrder) {
			// knees spread out to the sides; each shin crosses in front to the other side (the left one in front)
			const kn: V = [sd * (Lc + (SI.kneeX - Lc) * uX), SI.kneeY - (1 - uX) * 0.3 * SI.L];
			const hip: V = [sd * SI.hipX, sole - wTs * 1.05];
			const end: V = [-sd * SI.footX * uX + sd * Lc * (1 - uX), sole - wBs * (sd < 0 ? 1.0 : 1.18)];
			return {hip, kn, fx: end[0], end};
		}
		if (!ground) {
			// bench: both knees turned a little to one side, so the thighs read in length (no squashed front view)
			const hip: V = [sd * Lc * 0.8, legTop + dS + wTs * 0.4];
			const near = sd === -sitSide ? 1 : 0; // this leg is in front
			const kn: V = [lerp(sd * Lc, hip[0] + sitSide * SI.L * 0.3), lerp(knee, hip[1] + SI.L * (0.02 + near * 0.05))];
			const fx = kn[0] + sitSide * SI.L * 0.05 * sS - sd * 20 * sS;
			return {hip, kn, fx, end: [fx, ybS] as V};
		}
		const hip: V = [sd * lerp(Lc, SI.hipX), legTop + dS];
		const kn: V = ground ? [sd * Lc, Math.max(knee, hip[1] + 200)] : [sd * lerp(Lc, SI.kneeX), lerp(knee, SI.kneeY)];
		const fx = ground ? sd * Lc : sd * lerp(Lc, SI.footX);
		return {hip, kn, fx, end: [fx, ybS] as V};
	};
	const shinD = (sd: number) => {
		const {kn, fx} = poseOf(sd);
		return `M ${kn[0] - wKs * 0.9} ${kn[1]} L ${kn[0] + wKs * 0.9} ${kn[1]} C ${kn[0] + wKs * 0.9} ${kn[1] + 200} ${fx + wBs} ${ybS - 260} ${fx + wBs} ${ybS}`
			+ (bare ? ` L ${fx - wBs} ${ybS}` : ` Q ${fx} ${ybS + 10} ${fx - wBs} ${ybS}`) + ` C ${fx - wBs} ${ybS - 260} ${kn[0] - wKs * 0.9} ${kn[1] + 200} ${kn[0] - wKs * 0.9} ${kn[1]} Z`;
	};
	const kneeD = (sd: number) => {
		const {kn} = poseOf(sd);
		if (gOrder || !ground) return circ(kn, wKs * (gOrder ? 1.02 : 0.98));
		return `M ${kn[0] - wKs} ${kn[1]} A ${wKs} ${kRy} 0 1 0 ${kn[0] + wKs} ${kn[1]} A ${wKs} ${kRy} 0 1 0 ${kn[0] - wKs} ${kn[1]} Z`;
	};
	const thighD = (sd: number) => {
		const {hip, kn} = poseOf(sd);
		if (gOrder || !ground) return `${taper(hip, kn, wTs * 1.08, wKs * 0.98)} ${circ(hip, wTs * 1.08)}`;
		// slightly rounded outer side: the thigh's flesh
		const ox = sd * wTs, kx = sd * wKs;
		return `M ${hip[0] - ox} ${hip[1]} L ${hip[0] + ox} ${hip[1]} Q ${hip[0] + ox * 1.06} ${(hip[1] + kn[1]) / 2} ${kn[0] + kx} ${kn[1]} L ${kn[0] - kx} ${kn[1]} Q ${hip[0] - ox * 1.0} ${(hip[1] + kn[1]) / 2} ${hip[0] - ox} ${hip[1]} Z`;
	};
	const INKP = (d: string, k?: string | number) => <path key={k} d={d} fill={INK} stroke={INK} strokeWidth={LW * 2} strokeLinejoin="round" />;
	const footEls = (sd: number) => {
		const fx = poseOf(sd).fx;
		return (<>
			{ankleH > 0 && <path d={`M ${fx - wB * 0.46} ${pEnd - 40} L ${fx + wB * 0.46} ${pEnd - 40} L ${fx + wB * 0.5} ${D.floor + 20} L ${fx - wB * 0.5} ${D.floor + 20} Z`} fill={SKIN} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
			{ankleH > 0 && <path d={`M ${fx + sd * wB * 0.1} ${pEnd} L ${fx + sd * wB * 0.36} ${D.floor + 10}`} stroke={SKIN_SH} strokeWidth={22} strokeLinecap="round" />}
		</>);
	};
	const cuffEls = (sd: number) => {
		const fx = poseOf(sd).fx;
		return (<>
			{cuffH > 0 && <path d={`M ${fx - wB - 12} ${pEnd - cuffH} Q ${fx} ${pEnd - cuffH + 12} ${fx + wB + 12} ${pEnd - cuffH} L ${fx + wB + 12} ${pEnd} Q ${fx} ${pEnd + 14} ${fx - wB - 12} ${pEnd} Z`} fill={bottom === 'jeans' ? o.pantsSh : o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
			{cuffH > 0 && <path d={`M ${fx - wB + 6} ${pEnd - cuffH * 0.55} L ${fx + wB - 6} ${pEnd - cuffH * 0.55}`} stroke={o.pantsSh} strokeWidth={14} strokeLinecap="round" opacity={bottom === 'jeans' ? 0 : 0.9} />}
			<g transform={`translate(${fx} ${D.floor})`}>{shoe(sd)}</g>
		</>);
	};
	const shinEls = (sd: number) => {
		const {kn, fx} = poseOf(sd);
		return (<>
			<clipPath id={`${cid}s${sd}`}><path d={shinD(sd)} /></clipPath>
			<path d={shinD(sd)} fill={legFill} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			<g clipPath={`url(#${cid}s${sd})`}>
				{/* inner shade band, and the shadow the knee casts on the shin */}
				<path d={`M ${kn[0] - sd * (wKs + 40)} ${kn[1]} L ${kn[0] - sd * wKs * 0.4} ${kn[1]} L ${fx - sd * wBs * 0.45} ${ybS + 20} L ${fx - sd * (wBs + 40)} ${ybS + 20} Z`} fill={legSh} opacity={bare && o.tights ? 0.25 : 0.75} />
				<ellipse cx={kn[0]} cy={kn[1] + kRy + 6} rx={wKs * 1.1} ry={Math.max(10, 70 * sS)} fill={legSh} opacity={bare && !o.tights ? 0.6 : 0.95} />
			</g>
			{!bare && <g fill="none" stroke={INK} strokeWidth={LW * 0.5} strokeLinecap="round" opacity={0.4}>
				<path d={`M ${fx - sd * wBs * 0.2} ${(kn[1] + ybS) / 2 + 60} q ${sd * 30} 24 ${sd * 64} 0`} />
				<path d={`M ${kn[0] + sd * wKs * 0.55} ${kn[1] + kRy + 70} q ${sd * -10} 70 ${sd * 4} 140`} />
			</g>}
		</>);
	};
	const kneeEls = (sd: number) => {
		const {kn} = poseOf(sd);
		const kid = `${cid}k${sd}`;
		return (<>
			<clipPath id={kid}><path d={kneeD(sd)} /></clipPath>
			<g clipPath={`url(#${kid})`}>
				<ellipse cx={kn[0] - sd * wKs * 0.3} cy={kn[1] + kRy * 0.55} rx={wKs * 0.95} ry={kRy * 0.6} fill={legSh} opacity={0.55} />
			</g>
			{/* soft shine on the round of the knee */}
			<path d={`M ${kn[0] + sd * wKs * 0.05} ${kn[1] - kRy * (gOrder ? 0.62 : 0.05)} q ${sd * wKs * 0.4} ${gOrder ? -10 : 4} ${sd * wKs * 0.62} ${kRy * 0.3}`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.35 * sS} />
		</>);
	};
	const thighEls = (sd: number) => {
		const {hip, kn} = poseOf(sd);
		const tid = `${cid}h${sd}`;
		return (<>
			<clipPath id={tid}><path d={thighD(sd)} /></clipPath>
			<g clipPath={`url(#${tid})`}>
				<path d={`M ${hip[0] - sd * (wTs + 60)} ${hip[1] - 300} L ${hip[0] - sd * wTs * 0.45} ${hip[1] - 300} L ${kn[0] - sd * wKs * 0.45} ${kn[1] + 300} L ${kn[0] - sd * (wKs + 60)} ${kn[1] + 300} Z`} fill={legSh} opacity={bare && o.tights ? 0.25 : 0.6} />
			</g>
			{!bare && !gOrder && <g fill="none" stroke={INK} strokeWidth={LW * 0.5} strokeLinecap="round" opacity={0.4 * sS}>
				{/* lap creases where the cloth bunches over the bent knee */}
				<path d={`M ${kn[0] - sd * wKs * 0.7} ${kn[1] - 70} q ${sd * wKs * 0.5} 34 ${sd * wKs * 1.05} 4`} />
				<path d={`M ${hip[0] - sd * wTs * 0.75} ${(hip[1] + kn[1]) / 2} q ${sd * 30} 10 ${sd * 70} -6`} />
			</g>}
		</>);
	};
	// trouser seat between the thighs (shifted with the body)
	const hipsEl = !bare && <path d={hips} transform={`translate(0 ${dS})`} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
	const skirtBotS = lerp(skirtBot, ground ? sole - 30 : SI.kneeY + (bottom === 'shorts' ? -40 : 50));
	const sitClip = [-1, 1].map((sd) => `${thighD(sd)} ${shinD(sd)} ${kneeD(sd)}`).join(' ');
	const legsSitBench = sS > 0 && !gOrder ? (<>
		{hipsEl}
		{[sitSide, -sitSide].map((sd) => (
			<g key={sd}>
				{footEls(sd)}
				{shinEls(sd)}
				{cuffEls(sd)}
				{/* thigh + knee cap as one shape, in front of the top of the shin */}
				{INKP(thighD(sd), 'a')}{INKP(kneeD(sd), 'b')}
				<path d={thighD(sd)} fill={legFill} />
				<path d={kneeD(sd)} fill={legFill} />
				{thighEls(sd)}
				{kneeEls(sd)}
			</g>
		))}
		{o.pattern && !bare && <g clipPath={`url(#${cid}l)`} opacity={0.9}>{pat(P * 2, D.floor - Mh, -P, Mh + 80, 'l')}</g>}
		{skirtEls(Mh + dS, skirtBotS)}
	</>) : null;
	// cross-legged: a tucked foot (shoe seen from the side, sole out), local +x = along the shin
	const tuckedFoot = (sd: number) => {
		const {kn, end} = poseOf(sd);
		const u = nrm([end[0] - kn[0], end[1] - kn[1]]);
		// while the legs are still folding in (uX < 1) the foot lies flat on the floor, pointing across
		const ang = ((Math.atan2(u[1], u[0]) * 180) / Math.PI) * uX + (sd < 0 ? 0 : 180) * (1 - uX);
		const len = D.shoeW * 0.95, h = D.shoeH * 1.45;
		return (
			<g transform={`translate(${P2(end)}) rotate(${ang})`}>
				{ankleH > 0 && <path d={`M -20 ${-wBs * 0.5} L 60 ${-wBs * 0.5} L 60 ${wBs * 0.5} L -20 ${wBs * 0.5} Z`} fill={SKIN} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
				<g transform={`translate(${ankleH > 0 ? 40 : 0} 0)`}>
					<path d={`M 0 ${-h * 0.42} Q ${len * 0.55} ${-h * 0.62} ${len * 0.86} ${-h * 0.3} Q ${len * 1.04} 0 ${len * 0.9} ${h * 0.4} L 0 ${h * 0.5} Q -26 0 0 ${-h * 0.42} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					{/* sole along the floor side, and the band across the top */}
					<path d={`M 6 ${h * 0.5} L ${len * 0.9} ${h * 0.4}`} stroke={INK} strokeWidth={h * 0.26} strokeLinecap="round" />
					<path d={`M 6 ${h * 0.5} L ${len * 0.9} ${h * 0.4}`} stroke={o.shoeSh} strokeWidth={h * 0.26 - LW * 1.4} strokeLinecap="round" />
					<path d={`M ${len * 0.42} ${-h * 0.46} Q ${len * 0.5} 0 ${len * 0.44} ${h * 0.3}`} stroke={o.accent ?? o.shoeSh} strokeWidth={h * 0.13} fill="none" strokeLinecap="round" opacity={0.75} />
					<path d={`M ${len * 0.6} ${-h * 0.36} q ${len * 0.18} 4 ${len * 0.24} ${h * 0.2}`} stroke="#fff" strokeWidth={9} fill="none" opacity={0.4} strokeLinecap="round" />
				</g>
			</g>
		);
	};
	const crossShin = (sd: number) => {
		const {kn, end} = poseOf(sd);
		const u = nrm([end[0] - kn[0], end[1] - kn[1]]), n: V = [-u[1], u[0]];
		const d = taper(kn, end, wKs * 0.86, wBs, 0);
		const sid = `${cid}x${sd}`;
		const c0 = add(end, u, -cuffH * 0.9);
		return (<>
			{tuckedFoot(sd)}
			{INKP(d)}
			<path d={d} fill={legFill} />
			<clipPath id={sid}><path d={d} /></clipPath>
			<g clipPath={`url(#${sid})`}>
				{/* the under side of the shin in shade */}
				<path d={`M ${P2(add(kn, n, wKs))} L ${P2(add(end, n, wBs))}`} stroke={legSh} strokeWidth={wBs * 0.75} strokeLinecap="round" opacity={0.8} />
			</g>
			{cuffH > 0 && <path d={taper(c0, end, wBs + 12, wBs + 12, 6)} fill={bottom === 'jeans' ? o.pantsSh : o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
			{!bare && <path d={`M ${P2(add(add(kn, u, 260), n, -wKs * 0.5))} q ${P2([u[0] * 30 + n[0] * 20, u[1] * 30 + n[1] * 20])} ${P2([u[0] * 70 + n[0] * 50, u[1] * 70 + n[1] * 50])}`} stroke={INK} strokeWidth={LW * 0.5} fill="none" strokeLinecap="round" opacity={0.4} />}
		</>);
	};
	const crossKnee = (sd: number) => (<>
		{INKP(kneeD(sd))}
		<path d={kneeD(sd)} fill={legFill} />
		{kneeEls(sd)}
	</>);
	const legsGroundBack = gOrder ? (<>
		{hipsEl}
		{[-1, 1].map((sd) => <g key={sd}>{INKP(thighD(sd))}<path d={thighD(sd)} fill={legFill} />{thighEls(sd)}</g>)}
		{skirtEls(Mh + dS, skirtBotS)}
	</>) : null;
	// the right shin (behind) goes first, then the left one in front; the knees last, over the shin roots and the tucked feet
	const legsGroundFront = gOrder ? (<>
		<g>{crossShin(1)}</g>
		<g>{crossShin(-1)}</g>
		<g>{crossKnee(-1)}</g>
		<g>{crossKnee(1)}</g>
	</>) : null;

	return (<LookCtx.Provider value={lk ?? {}}>
		<g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${-D.floor - D.shoeH}) rotate(${wSway} 0 ${D.floor})`}>
			<defs>
				{[-1, 1].map((sd) => (
					<clipPath key={sd} id={`${cid}${sd}`}>
						<circle cx={sd * D.sh} cy={shY} r={rS * 1.5} />
					</clipPath>
				))}
				<clipPath id={`${cid}t`}><path d={torso} /></clipPath>
				<clipPath id={`${cid}l`}><path d={sS > 0 ? sitClip : `${leg(-1)} ${leg(1)} ${hips}`} /></clipPath>
			</defs>
			<ellipse cx={0} cy={D.floor + D.shoeH} rx={(D.pHalf + 180) * (1 + 0.25 * sS)} ry={72} fill="#000" opacity={0.16} />
			{girl && !back && <g transform={`translate(0 ${dS})`}><GirlBust x={0} y={breathe * 0.5} expr={expr as GirlExpr} t={t} headOnly hairLen={hairLen} part="back" tilt={tilt} look={look} /></g>}
			{/* legs */}
			{sS > 0 ? legsSitBench ?? legsGroundBack : (<>
			{!bare && <path d={hips} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
			{[-1, 1].map((sd) => { const lf = wLift(sd), ks = 1 - lf / (D.floor - legTop); return (
				<g key={sd}>
					<g transform={lf ? `translate(0 ${legTop}) scale(1 ${ks}) translate(0 ${-legTop})` : undefined}>
					{/* bare ankle, under the trouser cuff and into the shoe */}
					{ankleH > 0 && <path d={`M ${sd * Lc - wB * 0.46} ${pEnd - 40} L ${sd * Lc + wB * 0.46} ${pEnd - 40} L ${sd * Lc + wB * 0.5} ${D.floor + 20} L ${sd * Lc - wB * 0.5} ${D.floor + 20} Z`} fill={SKIN} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
					{ankleH > 0 && <path d={`M ${sd * Lc + sd * wB * 0.1} ${pEnd} L ${sd * Lc + sd * wB * 0.36} ${D.floor + 10}`} stroke={SKIN_SH} strokeWidth={22} strokeLinecap="round" />}
					<path d={leg(sd)} fill={legFill} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					{/* vertical shading band on the inner side */}
					<g clipPath={`url(#${cid}l)`}>
						<path d={`M ${sd * (Lc - wT * lw2 * 0.45)} ${Mh + 60} L ${sd * (Lc - wB * lw2 * 0.45)} ${D.floor + 20} L ${sd * (Lc - wB * lw2 - 40)} ${D.floor + 20} L ${sd * (Lc - wT * lw2 - 40)} ${Mh + 60} Z`} fill={legSh} opacity={bare && o.tights ? 0.25 : 0.75} />
					</g>
					{!bare && <g fill="none" stroke={INK} strokeWidth={LW * 0.5} strokeLinecap="round" opacity={0.4}>
						{/* slanted lines above the knee, then the knee folds */}
						<path d={`M ${sd * (Lc - wK * 0.62)} ${knee - 640} q ${sd * -8} 120 ${sd * 10} 240`} />
						<path d={`M ${sd * (Lc + wK * 0.62)} ${knee - 660} q ${sd * 8} 120 ${sd * -10} 230`} />
						<path d={`M ${sd * (Lc - wK * 0.62)} ${knee + 10} q ${sd * wK * 0.5} 50 ${sd * wK * 1.0} 0`} />
						<path d={`M ${sd * (Lc - wK * 0.1)} ${knee + 420} q ${sd * 30} 24 ${sd * 64} 0`} />
						{/* hip pull */}
						<path d={`M ${sd * (Lc - wT * 0.2)} ${Mh + 160} q ${sd * -30} 120 ${sd * -10} 240`} />
					</g>}
					{/* turned-up cuff */}
					{cuffH > 0 && <path d={`M ${sd * Lc - wB - 12} ${pEnd - cuffH} Q ${sd * Lc} ${pEnd - cuffH + 12} ${sd * Lc + wB + 12} ${pEnd - cuffH} L ${sd * Lc + wB + 12} ${pEnd} Q ${sd * Lc} ${pEnd + 14} ${sd * Lc - wB - 12} ${pEnd} Z`} fill={bottom === 'jeans' ? o.pantsSh : o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
					{cuffH > 0 && <path d={`M ${sd * Lc - wB + 6} ${pEnd - cuffH * 0.55} L ${sd * Lc + wB - 6} ${pEnd - cuffH * 0.55}`} stroke={o.pantsSh} strokeWidth={14} strokeLinecap="round" opacity={bottom === 'jeans' ? 0 : 0.9} />}
					</g>
					<g transform={`translate(${sd * Lc} ${D.floor - lf}) rotate(${-sd * lf * 0.06})`}>{shoe(sd)}</g>
				</g>
			); })}
			{bottom === 'jeans' && <path d={`M ${-Lc - wT + 30} ${Mh - 60} Q ${-Lc} ${Mh + 10} ${-Lc + 40} ${Mh - 120} M ${Lc + wT - 30} ${Mh - 60} Q ${Lc} ${Mh + 10} ${Lc - 40} ${Mh - 120}`} stroke={INK} strokeWidth={LW * 0.45} fill="none" opacity={0.5} />}
			{o.pattern && !bare && <g clipPath={`url(#${cid}l)`} opacity={0.9}>{pat(P * 2, D.floor - Mh, -P, Mh + 80, 'l')}</g>}
			{skirtEls(Mh, skirtBot)}
			</>)}
			{/* head (neck tucks into the collar, the long front locks end behind the shoulders) */}
			<g transform={`translate(0 ${dS + breathe * 0.5})`}>{head}{hat}</g>
			{/* torso */}
			<g transform={`translate(0 ${dS + breathe * 0.2})`}>
				<path d={torso} fill={o.top} stroke={INK} strokeWidth={puffer ? LW * 1.15 : LW} strokeLinejoin="round" />
				{torsoShade}
				{o.pattern && <g clipPath={`url(#${cid}t)`} opacity={0.9}>{pat(H * 2 + 100, M - T, -H - 50, T + 200, 't')}</g>}
				{torsoFolds}
				{!back && front()}
				{!back && o.under && <path d={`M -150 ${T + 10} Q 0 ${T + 50} 150 ${T + 10} Q 90 ${T + 128} 0 ${T + 134} Q -90 ${T + 128} -150 ${T + 10} Z`} fill={o.under} stroke={INK} strokeWidth={LW * 0.6} strokeLinejoin="round" />}
				{!back && o.neck && <g fill="none" strokeLinecap="round"><path d={`M -104 ${T + 14} Q -70 ${T + 210} 0 ${T + 250} Q 70 ${T + 210} 104 ${T + 14}`} stroke={INK} strokeWidth={20} /><path d={`M -104 ${T + 14} Q -70 ${T + 210} 0 ${T + 250} Q 70 ${T + 210} 104 ${T + 14}`} stroke="#dfe6ee" strokeWidth={10} strokeDasharray={o.neck === 'chain' ? '16 9' : undefined} />{o.neck === 'moon' && <path transform={`translate(0 ${T + 300}) rotate(20)`} d="M 20 -50 A 52 52 0 1 0 20 50 A 58 58 0 0 1 20 -50 Z" fill="#e8eef4" stroke={INK} strokeWidth={10} strokeLinejoin="round" />}</g>}
				{back && K === 'hoodie' && <g>
					{/* the hood lies on the upper back */}
					<path d={`M -250 ${T - 10} Q -270 ${T + 300} 0 ${T + 360} Q 270 ${T + 300} 250 ${T - 10} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					<path d={`M -170 ${T + 10} Q -160 ${T + 220} 0 ${T + 250} Q 160 ${T + 220} 170 ${T + 10}`} stroke={INK} strokeWidth={LW * 0.5} fill="none" opacity={0.5} />
				</g>}
				{back && K !== 'hoodie' && <path d={`M -120 ${T + 6} Q 0 ${T + 40} 120 ${T + 6}`} stroke={INK} strokeWidth={LW * 0.6} fill="none" />}
				{scarf}
			</g>
			{/* shirt tucked into the skirt: the skirt's waistband is drawn over the shirt hem */}
			{K === 'shirt' && bottom === 'skirt' && <g transform={`translate(0 ${dS})`}>
				<clipPath id={`${cid}tk`}><rect x={-2000} y={Mh - 260} width={4000} height={300} /></clipPath>
				<g clipPath={`url(#${cid}tk)`}>
					<path d={mkSkirt(Mh, skirtBotS - dS)} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					{[-0.55, -0.18, 0.18, 0.55].map((f) => <path key={f} d={`M ${f * skirtTopW * 1.6} ${Mh - 100} Q ${f * skirtW * 0.9} ${(Mh + skirtBotS - dS) / 2} ${f * skirtW * 1.05} ${skirtBotS - dS - 10}`} stroke={o.pantsSh} strokeWidth={16} fill="none" />)}
				</g>
				<path d={`M ${-skirtTopW + 8} ${Mh - 170} L ${skirtTopW - 8} ${Mh - 170}`} stroke={o.pantsSh} strokeWidth={14} />
			</g>}
			{legsGroundFront}
			{/* each arm whole: hand under the sleeve, sleeve outline, the torso refilled around the shoulder
			    (sleeve and shirt read as one piece), then the sleeve fill. Two arms that cross keep a line between them. */}
			<g transform={`translate(0 ${dS + breathe * 0.2})`}>
				{arms.map(([sd, p]) => (
					<g key={sd}>
						{p.under}
						{p.ink}
						{p.mid}
						<g clipPath={`url(#${cid}${sd})`}>
							<path d={torso} fill={o.top} />
							{torsoShade}
						</g>
						{p.top}
					</g>
				))}
			</g>
			{girl && back && <g transform={`translate(0 ${dS})`}><GirlBust x={0} y={breathe * 0.5} expr={expr as GirlExpr} t={t} headOnly neckEnd={D.neckEnd} hairLen={hairLen} part="back" tilt={tilt} back /></g>}
		</g>
	</LookCtx.Provider>);
};

export const AnimeWardrobe: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const keysG = Object.keys(DASHA_WEAR);
	const keysB = Object.keys(TIM_WEAR);
	return (
		<AbsoluteFill style={{background: '#efe4d6'}}>
			<svg width={3600} height={2600} viewBox="0 0 3600 2600">
				{[0, 1].map((r) => <rect key={r} x={0} y={1180 + r * 1300} width={3600} height={120} fill="#d8c6ae" />)}
				{keysG.map((k, i) => (
					<g key={k}>
						<AnimeFig who="girl" x={200 + i * 400} y={1220} s={0.2} o={DASHA_WEAR[k]} t={t} expr="calm" />
						<text x={200 + i * 400} y={1280} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={44} fill="#4a3a30">{k}</text>
					</g>
				))}
				{keysB.map((k, i) => (
					<g key={k}>
						<AnimeFig who="boy" x={200 + i * 400} y={2520} s={0.215} o={TIM_WEAR[k]} t={t} expr="happy" />
						<text x={200 + i * 400} y={2580} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={44} fill="#4a3a30">{k}</text>
					</g>
				))}
			</svg>
		</AbsoluteFill>
	);
};

const VAR: Record<string, {b: Partial<Dims>; g: Partial<Dims>}> = {
	a: {b: {hem: 1775, up: 520, fore: 500, split: 2200, floor: 3920}, g: {hem: 1640, up: 560, fore: 520, split: 2060, floor: 4000}},
	b: {b: {hem: 1930, up: 590, fore: 560, split: 2310, floor: 3740}, g: {hem: 1800, up: 610, fore: 570, split: 2170, floor: 3780}},
	c: {b: {hem: 2080, up: 660, fore: 620, split: 2420, floor: 3560}, g: {hem: 1960, up: 660, fore: 620, split: 2280, floor: 3560}},
	d: {b: {}, g: {}},
};
export const AnimeFigProbe: React.FC<{v?: string}> = ({v = 'd'}) => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#efe4d6'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={1640} width={1080} height={280} fill="#d8c6ae" />
				<AnimeFig who="girl" dims={VAR[v].g} x={320} y={1700} s={0.235} o={DASHA_FIG} t={t} expr="calm" />
				<AnimeFig who="boy" dims={VAR[v].b} x={760} y={1700} s={0.255} o={TIM_FIG} t={t} expr="happy" />
			</svg>
		</AbsoluteFill>
	);
};

export const AnimeShyProbe: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#f6dce6'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<AnimeFig who="girl" x={300} y={1800} s={0.24} o={DASHA_WEAR.tee} t={t} expr="blush" reachL={[-130, 330]} reachR={[130, 330]} elbowL={[-250, 1050]} elbowR={[250, 1050]} handS={1.6} />
				<AnimeFig who="boy" x={790} y={1800} s={0.25} o={TIM_WEAR.hoodie} t={t} expr="blush" reachR={[330, -420]} handS={1.6} armL={[8, 3]} />
			</svg>
		</AbsoluteFill>
	);
};

/* a flat park bench, front view, in the rig's style: wood slats, cast-iron legs, thick dark outline.
   cx = centre, floorY = floor line (px), seatY = top of the seat (px), w = width (px) */
export const ParkBench: React.FC<{cx: number; floorY: number; seatY: number; w: number; part?: 'back' | 'front' | 'all'}> = ({cx, floorY, seatY, w, part = 'all'}) => {
	const ink = '#2b1a10', lw = 5;
	const wood = '#c98a52', woodSh = '#a86c3c', iron = '#3c3a40', ironHi = '#5a5862';
	const x0 = cx - w / 2, x1 = cx + w / 2;
	const backTop = seatY - 260;
	const legX = [x0 + 46, x1 - 46];
	const back = (
		<g>
			{/* back posts */}
			{legX.map((lx) => <rect key={lx} x={lx - 13} y={backTop - 10} width={26} height={seatY - backTop + 20} rx={8} fill={iron} stroke={ink} strokeWidth={lw} />)}
			{[0, 1, 2].map((k) => {
				const yy = backTop + k * 62;
				return (
					<g key={k}>
						<rect x={x0 + 4} y={yy} width={w - 8} height={46} rx={12} fill={wood} stroke={ink} strokeWidth={lw} />
						<rect x={x0 + 14} y={yy + 30} width={w - 28} height={9} rx={4} fill={woodSh} />
						{[0.18, 0.47, 0.81].map((q) => <path key={q} d={`M ${x0 + w * q} ${yy + 14} q 30 -6 60 2`} stroke={woodSh} strokeWidth={4} fill="none" strokeLinecap="round" />)}
					</g>
				);
			})}
			{/* seat top, seen a little from above */}
			<rect x={x0 - 6} y={seatY - 26} width={w + 12} height={34} rx={10} fill="#d89c64" stroke={ink} strokeWidth={lw} />
		</g>
	);
	const front = (
		<g>
			{/* front edge of the seat */}
			<rect x={x0 - 10} y={seatY} width={w + 20} height={40} rx={12} fill={wood} stroke={ink} strokeWidth={lw} />
			<rect x={x0} y={seatY + 26} width={w} height={8} rx={4} fill={woodSh} />
			{/* cast-iron legs with a curl */}
			{legX.map((lx, i) => {
				const sd = i ? 1 : -1;
				return (
					<g key={lx}>
						<path d={`M ${lx - 16} ${seatY + 36} L ${lx + 16} ${seatY + 36} L ${lx + 16 + sd * 8} ${floorY - 18} L ${lx + 26 + sd * 8} ${floorY - 18} L ${lx + 26 + sd * 8} ${floorY} L ${lx - 26 + sd * 8} ${floorY} L ${lx - 26 + sd * 8} ${floorY - 18} L ${lx - 16 + sd * 8} ${floorY - 18} Z`} fill={iron} stroke={ink} strokeWidth={lw} strokeLinejoin="round" />
						<path d={`M ${lx - sd * 14} ${seatY + 40} q ${-sd * 46} 10 ${-sd * 46} 46 q 0 26 ${sd * 22} 24`} stroke={ink} strokeWidth={lw + 12} fill="none" strokeLinecap="round" />
						<path d={`M ${lx - sd * 14} ${seatY + 40} q ${-sd * 46} 10 ${-sd * 46} 46 q 0 26 ${sd * 22} 24`} stroke={iron} strokeWidth={12} fill="none" strokeLinecap="round" />
						<path d={`M ${lx - 6} ${seatY + 50} L ${lx - 4} ${floorY - 30}`} stroke={ironHi} strokeWidth={5} strokeLinecap="round" />
					</g>
				);
			})}
		</g>
	);
	return <g>{part !== 'front' && back}{part !== 'back' && front}</g>;
};

export const AnimeSitProbe: React.FC<{sit?: number}> = ({sit = 1}) => {
	const t = useCurrentFrame() / 30;
	const gS = 0.3, bS = 0.325;
	const gi = animeSit('girl'), bo = animeSit('boy');
	const floorY = 1560;
	const seatY = floorY - (gi.seatH * gS + bo.seatH * bS) / 2;
	return (
		<AbsoluteFill style={{background: '#e8ecd6'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={0} width={1080} height={900} fill="#dfe8f0" />
				{[[120, 520, 150], [930, 480, 180], [520, 600, 120]].map(([x, y, r], i) => <g key={i}><rect x={x - 18} y={y} width={36} height={360} fill="#8a6a52" stroke={INK} strokeWidth={8} /><circle cx={x} cy={y} r={r} fill="#9cc48a" stroke={INK} strokeWidth={8} /></g>)}
				<rect x={0} y={860} width={1080} height={1060} fill="#c9d6a2" />
				<path d={`M 0 ${floorY - 90} L 1080 ${floorY - 90} L 1080 ${floorY + 140} L 0 ${floorY + 140} Z`} fill="#e6d8bc" />
				<ParkBench cx={540} floorY={floorY} seatY={seatY} w={880} />
				<AnimeFig who="girl" x={340} y={floorY} s={gS} o={DASHA_FIG} t={t} expr="happy" sit={sit} sitSide={-1} reachL={[-200, 1700]} reachR={[-40, 1720]} />
				<AnimeFig who="boy" x={740} y={floorY} s={bS} o={TIM_FIG} t={t} expr="calm" look={-0.6} sit={sit} sitSide={1} reachL={bo.handBenchL} reachR={[220, 1780]} />
			</svg>
		</AbsoluteFill>
	);
};

export const AnimeWalkProbe: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const k = Math.min(1, t / 3);
	const ph = t * 1.9; // ~0.53 s per step
	return (
		<AbsoluteFill style={{background: '#e8ecd6'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={0} width={1080} height={900} fill="#dfe8f0" />
				{[[120, 520, 150], [930, 480, 180], [520, 600, 120]].map(([x, y, r], i) => <g key={i}><rect x={x - 18} y={y} width={36} height={360} fill="#8a6a52" stroke={INK} strokeWidth={8} /><circle cx={x} cy={y} r={r} fill="#9cc48a" stroke={INK} strokeWidth={8} /></g>)}
				<rect x={0} y={860} width={1080} height={1060} fill="#c9d6a2" />
				<path d="M 420 860 L 660 860 L 1080 1920 L 0 1920 Z" fill="#e6d8bc" />
				<AnimeFig who="girl" x={400 - 40 * k} y={1300 + 300 * k} s={0.22 + 0.08 * k} o={DASHA_FIG} t={t} expr="happy" walk={ph} look={0.3} />
				<AnimeFig who="boy" x={690 + 40 * k} y={1310 + 300 * k} s={0.24 + 0.085 * k} o={TIM_FIG} t={t} expr="calm" walk={ph + 0.5} look={-0.4} tilt={-3} />
			</svg>
		</AbsoluteFill>
	);
};
