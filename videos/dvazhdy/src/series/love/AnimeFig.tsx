import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GirlBust, GirlExpr} from './AnimeGirl';
import {BoyBust, BoyExpr} from './AnimeBoy';

/* Full figure in the reference proportions (measured on the reference frames):
   ~5.5 heads tall, long thin neck, straight shirt to the hip, long thin sleeves
   hanging along the body, small round fists, long straight trousers, small shoes.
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
	shoeKind?: 'sneaker' | 'boot' | 'slipper' | 'flat'; shoe: string; shoeSh: string;
	scarf?: string; hat?: string; mitt?: string; tie?: string; accent?: string; pattern?: 'hearts' | 'stars' | 'dots' | 'dino';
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
	neckEnd: number; top: number; half: number; waist: number; hem: number; sh: number; slW: number; up: number; fore: number; fist: number;
	pHalf: number; split: number; floor: number; cuff: number; shoeH: number; shoeW: number;
};
// boy: measured on the reference boy (k = 6.7 head units per reference px)
const BOY: Dims = {neckEnd: 600, top: 570, half: 330, waist: 330, hem: 1930, sh: 378, slW: 142, up: 590, fore: 560, fist: 80, pHalf: 345, split: 2310, floor: 3740, cuff: 150, shoeH: 140, shoeW: 250};
// girl: measured on the reference girl (k = 8), slight waist
const GIRL: Dims = {neckEnd: 560, top: 520, half: 272, waist: 272, hem: 1800, sh: 300, slW: 114, up: 610, fore: 570, fist: 72, pHalf: 305, split: 2170, floor: 3780, cuff: 0, shoeH: 130, shoeW: 220};

const tube = (d: string, w: number, fill: string, cap: 'round' | 'butt' = 'round') => (
	<>
		<path d={d} stroke={INK} strokeWidth={w + 2 * LW} fill="none" strokeLinecap={cap} strokeLinejoin="round" />
		<path d={d} stroke={fill} strokeWidth={w} fill="none" strokeLinecap={cap} strokeLinejoin="round" />
	</>
);

const rad = (a: number) => (a * Math.PI) / 180;

const HEART = 'M 0 10 C -26 -10 -22 -30 -10 -30 C -4 -30 0 -24 0 -20 C 0 -24 4 -30 10 -30 C 22 -30 26 -10 0 10 Z';
const DINO = 'M -28 14 Q -30 -6 -12 -8 L -6 -22 Q 4 -34 14 -24 L 12 -16 L 4 -14 Q 14 -4 26 -2 L 30 6 L 18 6 L 18 14 L 10 14 L 8 6 L -8 6 L -10 14 L -18 14 Q -22 8 -28 14 Z';
const PAT = (p?: string) => (p === 'hearts' ? HEART : p === 'dino' ? DINO : STAR);
const STAR = 'M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 23 L 0 12 L -17 23 L -11 4 L -26 -8 L -7 -8 Z';

/* small relaxed hand with fingers; local frame: wrist at 0,0, fingers point to +y; sd = side (thumb faces the body) */
const Hand: React.FC<{sd: number; f: number; c: string; pass: 'ink' | 'body'}> = ({sd, f, c, pass}) => {
	const w = f * 1.3, h = f * 0.9, L = f * 1.05, fw = f * 0.32, lw = LW * 0.7;
	const fx = [0.16, 0.39, 0.62, 0.84].map((k) => -w / 2 + w * k);
	const fl = [0.78, 0.95, 0.88, 0.66].map((k) => k * L);
	const fingers = fx.map((x0, i) => `M ${x0} ${h * 0.6} Q ${x0 * 1.05} ${h + fl[i] * 0.6} ${x0 * 1.18 - sd * fw * 0.2} ${h + fl[i]}`);
	const thumb = `M ${-sd * w * 0.3} ${h * 0.3} Q ${-sd * w * 0.62} ${h * 0.55} ${-sd * w * 0.64} ${h * 0.98}`;
	const palm = `M ${-w / 2} ${h * 0.1} Q ${-w / 2} -6 0 -8 Q ${w / 2} -6 ${w / 2} ${h * 0.1} L ${w / 2 + 2} ${h * 0.75} Q 0 ${h + 10} ${-w / 2 - 2} ${h * 0.75} Z`;
	return (
		<g>
			<g>
				{pass === 'ink' ? <>
				<path d={palm} fill={INK} stroke={INK} strokeWidth={lw * 2} strokeLinejoin="round" />
				{fingers.map((d, i) => <path key={i} d={d} stroke={INK} strokeWidth={fw + lw * 2} fill="none" strokeLinecap="round" />)}
				<path d={thumb} stroke={INK} strokeWidth={fw * 1.1 + lw * 2} fill="none" strokeLinecap="round" />
				</> : <>
				<path d={palm} fill={c} />
				{fingers.map((d, i) => <path key={i} d={d} stroke={c} strokeWidth={fw} fill="none" strokeLinecap="round" />)}
				<path d={thumb} stroke={c} strokeWidth={fw * 1.1} fill="none" strokeLinecap="round" />
				{/* gaps between the fingers */}
				{[0, 1, 2].map((i) => {
					const xm = (fx[i] + fx[i + 1]) / 2;
					return <path key={i} d={`M ${xm} ${h * 0.82} L ${xm - sd * 2} ${h + Math.min(fl[i], fl[i + 1]) * 0.75}`} stroke={INK} strokeWidth={lw * 0.5} strokeLinecap="round" />;
				})}
				<path d={`M ${-sd * w * 0.18} ${h * 0.45} q ${-sd * 10} ${h * 0.2} ${-sd * 4} ${h * 0.4}`} stroke={INK} strokeWidth={lw * 0.4} fill="none" opacity={0.5} strokeLinecap="round" />
				</>}
			</g>
		</g>
	);
};

export const AnimeFig: React.FC<{
	who: 'girl' | 'boy'; x: number; y: number; s: number; o: FigOutfit; t?: number;
	expr: GirlExpr | BoyExpr; dims?: Partial<Dims>; armL?: Arm; armR?: Arm;
	/** put the wrist at this point (figure units, origin between the eyes): the arm bends itself */ reachL?: [number, number]; reachR?: [number, number]; handS?: number;
	/** with reach: the elbow point too (the arm foreshortens, e.g. forearms up in front of the chest) */ elbowL?: [number, number]; elbowR?: [number, number]; look?: number; tilt?: number; mouth?: number; hairLen?: number;
}> = ({who, x, y, s, o, t = 0, expr, armL: armL0 = [8, 3], armR: armR0 = [8, 3], reachL, reachR, elbowL, elbowR, handS = 1, look = 0, tilt = 0, mouth, hairLen, dims}) => {
	const D0 = {...(who === 'girl' ? GIRL : BOY), ...dims};
	const K = o.kind;
	const puffer = K === 'puffer';
	const coat = K === 'coat';
	const shortSl = K === 'tee' || K === 'dress';
	const D = {...D0, slW: D0.slW * (puffer ? 1.22 : coat ? 1.08 : 1), sh: D0.sh + (puffer ? 30 : coat ? 12 : 0)};
	const bottom = K === 'dress' ? 'skirt' : o.bottom ?? 'pants';
	hairLen = hairLen ?? D.hem + 400;
	const breathe = Math.sin(t * 2.3) * 6;
	const shY = D.top + D.slW / 2 + 16;
	const cid = `af${who}${Math.round(x)}${Math.round(y)}`;
	const armSkinW = D0.slW * 0.8;
	// two-bone IK: wrist to a target, elbow pointing away from the body
	const ik = (sd: number, tg: [number, number]): Arm => {
		const sx = sd * D.sh, sy = shY;
		const dx = tg[0] - sx, dy = tg[1] - sy;
		const d = Math.min(Math.hypot(dx, dy), D.up + D.fore - 1);
		const al = Math.acos(Math.max(-1, Math.min(1, (D.up * D.up + d * d - D.fore * D.fore) / (2 * D.up * d))));
		// of the two elbow solutions take the lower one: elbows hang, they do not float
		const b0 = Math.atan2(dx, dy);
		const a1 = Math.cos(b0 + al) > Math.cos(b0 - al) ? b0 + al : b0 - al;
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
	const armL = reachL ? (elbowL ? twoPt(-1, elbowL, reachL) : ik(-1, reachL)) : armL0;
	const armR = reachR ? (elbowR ? twoPt(1, elbowR, reachR) : ik(1, reachR)) : armR0;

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

	// arm: shoulder at (sd*D.sh, shY); angles measured from straight down, positive = away from the body
	const arm = (sd: number, A: Arm, pass: 'ink' | 'body') => {
		const [U, F] = lens[sd] ?? [D.up, D.fore];
		const a1 = rad(A[0]) * sd;
		const ex = sd * D.sh + Math.sin(a1) * U;
		const ey = shY + Math.cos(a1) * U;
		const a2 = a1 + rad(A[1]) * sd * -1;
		const wx = ex + Math.sin(a2) * F;
		const wy = ey + Math.cos(a2) * F;
		const p = `M ${sd * D.sh} ${shY} L ${ex} ${ey} L ${wx} ${wy}`;
		const sx1 = sd * D.sh + Math.sin(a1) * U * 0.42;
		const sy1 = shY + Math.cos(a1) * U * 0.42;
		const stub = `M ${sd * D.sh} ${shY} L ${sx1} ${sy1}`;
		const cx0 = ex + Math.sin(a2) * (F - 70);
		const cy0 = ey + Math.cos(a2) * (F - 70);
		const deg = (-a2 * 180) / Math.PI;
		const r0 = D0.slW * 0.3;
		const eDeg = (-(a1 + a2) / 2) * 180 / Math.PI;
		const ink = (d: string, w: number, cap: 'round' | 'butt' = 'round') => <path d={d} stroke={INK} strokeWidth={w + 2 * LW} fill="none" strokeLinecap={cap} strokeLinejoin="round" />;
		const fill = (d: string, w: number, c: string, cap: 'round' | 'butt' = 'round') => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap={cap} strokeLinejoin="round" />;
		const hOff = shortSl ? 6 : D.slW * 0.32;
		const handAt = `translate(${wx + Math.sin(a2) * hOff} ${wy + Math.cos(a2) * hOff}) rotate(${deg})`;
		if (pass === 'ink') return <g key={sd}>{shortSl ? <>{ink(p, armSkinW)}{ink(stub, D.slW)}</> : ink(p, D.slW)}{!o.mitt && <g transform={handAt}><Hand sd={sd} f={D.fist * handS} c={SKIN} pass="ink" /></g>}</g>;
		const fistC = o.mitt ?? SKIN;
		return (
			<g key={sd}>
				{shortSl ? (
					<>
						{fill(p, armSkinW, SKIN)}
						{fill(stub, D.slW, o.top)}
						<g transform={`translate(${sx1} ${sy1}) rotate(${(-a1 * 180) / Math.PI})`}>
							<line x1={-D.slW / 2} y1={-4} x2={D.slW / 2} y2={-4} stroke={INK} strokeWidth={LW * 0.6} opacity={0.7} />
						</g>
					</>
				) : (
					<>
						{!o.mitt && <g transform={handAt}><Hand sd={sd} f={D.fist * handS} c={SKIN} pass="body" /></g>}
						{fill(p, D.slW, o.top)}
						{puffer && [0.3, 0.62].map((f) => {
							const qx = sd * D.sh + Math.sin(a1) * U * f * 1.6;
							const qy = shY + Math.cos(a1) * U * f * 1.6;
							return <path key={f} transform={`translate(${qx} ${qy}) rotate(${(-a1 * 180) / Math.PI})`} d={`M ${-D.slW / 2} 0 Q 0 26 ${D.slW / 2} 0`} stroke={INK} strokeWidth={LW * 0.55} fill="none" opacity={0.7} />;
						})}
						{o.pattern && <g opacity={0.9}>{[0.25, 0.6].map((f) => <path key={f} d={PAT(o.pattern)} transform={`translate(${sd * D.sh + Math.sin(a1) * U * f * 1.5} ${shY + Math.cos(a1) * U * f * 1.5}) scale(1.1)`} fill={o.accent} />)}</g>}
						{/* cuff */}
						<path d={`M ${cx0} ${cy0} L ${wx} ${wy}`} stroke={K === 'shirt' ? o.top : o.topSh} strokeWidth={D.slW} strokeLinecap="butt" />
						<circle cx={wx} cy={wy} r={D.slW / 2} fill={K === 'shirt' ? o.top : o.topSh} />
						<g transform={`translate(${cx0} ${cy0}) rotate(${deg})`}>
							<line x1={-D.slW / 2} y1={0} x2={D.slW / 2} y2={0} stroke={INK} strokeWidth={LW * 0.7} />
							<path d={`M ${-D.slW / 2} 70 A ${D.slW / 2} ${D.slW / 2} 0 0 0 ${D.slW / 2} 70`} stroke={INK} strokeWidth={LW} fill="none" />
							{K === 'shirt' && <circle cx={sd * D.slW * 0.2} cy={36} r={9} fill="#d8d0c4" stroke={INK} strokeWidth={4} />}
						</g>
						{/* sleeve seam where it meets the shoulder */}
						{!puffer && <path d={`M ${sd * (D.sh - D.slW * 0.5)} ${shY - D.slW * 0.25} Q ${sd * (D.sh - D.slW * 0.42)} ${shY + D.slW * 0.5} ${sd * (D.sh - D.slW * 0.5)} ${shY + D.slW * 1.1}`} stroke={INK} strokeWidth={LW * 0.5} fill="none" strokeLinecap="round" opacity={0.55} />}
					</>
				)}
				{/* elbow: half-circle crease */}
				<path transform={`translate(${ex} ${ey}) rotate(${eDeg})`} d={`M ${-r0} ${-r0 * 0.3} A ${r0} ${r0} 0 0 0 ${r0} ${-r0 * 0.3}`} fill="none" stroke={INK} strokeWidth={LW * 0.75} strokeLinecap="round" />
				{/* hand: fingers, or a mitten */}
				<g transform={`translate(${wx + Math.sin(a2) * 6} ${wy + Math.cos(a2) * 6}) rotate(${deg})`}>
					{o.mitt ? (
						<g transform={`translate(0 ${D.fist * 0.75})`}>
							<circle r={D.fist * 1.12} fill={fistC} stroke={INK} strokeWidth={LW} />
							<circle cx={-sd * D.fist * 0.8} cy={-D.fist * 0.35} r={D.fist * 0.44} fill={fistC} stroke={INK} strokeWidth={LW * 0.8} />
							<path d={`M ${-D.fist * 0.9} ${-D.fist * 0.95} L ${D.fist * 0.9} ${-D.fist * 0.95}`} stroke={INK} strokeWidth={LW * 0.6} />
						</g>
					) : shortSl ? <Hand sd={sd} f={D.fist * handS} c={SKIN} pass="body" /> : null}
				</g>
			</g>
		);
	};

	const {top: T} = D;
	const H = D.half + (puffer ? 44 : coat ? 18 : 0);
	const M = D.hem + (coat ? 620 : puffer ? 40 : K === 'dress' ? -120 : 0);
	const fl = coat ? 90 : 30; // flare at the hem
	const torso = `M ${-H + 70} ${T} L ${H - 70} ${T} Q ${H} ${T} ${H + 4} ${T + 90} L ${H + fl} ${M - 40} Q ${H + fl} ${M + 6} ${H + fl - 70} ${M + 6} Q 0 ${M + 30} ${-H - fl + 70} ${M + 6} Q ${-H - fl} ${M + 6} ${-H - fl} ${M - 40} L ${-H - 4} ${T + 90} Q ${-H} ${T} ${-H + 70} ${T} Z`;

	const P = D.pHalf;
	const Lc = P * 0.42, wT = P * 0.33, wB = P * 0.27; // leg centre, half-width at the hip and at the ankle
	const bare = bottom === 'skirt' || bottom === 'shorts';
	const lw2 = bare ? 0.78 : 1;
	const legTop = D.hem - 60;
	const leg = (sd: number) => `M ${sd * Lc - wT * lw2} ${legTop} L ${sd * Lc + wT * lw2} ${legTop} L ${sd * Lc + wB * lw2} ${D.floor} L ${sd * Lc - wB * lw2} ${D.floor} Z`;
	const Mh = D.hem;
	const hips = `M ${-Lc - wT} ${Mh - 200} L ${Lc + wT} ${Mh - 200} L ${Lc + wT} ${Mh + 120} Q ${Lc} ${Mh + 150} ${Lc - wT * 0.6} ${Mh + 150} L 0 ${Mh + 170} L ${-Lc + wT * 0.6} ${Mh + 150} Q ${-Lc} ${Mh + 150} ${-Lc - wT} ${Mh + 120} Z`;
	const legFill = bare ? o.tights ?? SKIN : o.pants;
	const skirtBot = Mh + (bottom === 'shorts' ? 420 : 720);
	const skirtW = bottom === 'shorts' ? Lc + wT + 30 : H + 150;
	const skirt = bottom === 'shorts'
		? `M ${-Lc - wT - 10} ${Mh - 220} L ${Lc + wT + 10} ${Mh - 220} L ${skirtW} ${skirtBot} L 18 ${skirtBot} L 0 ${Mh + 160} L -18 ${skirtBot} L ${-skirtW} ${skirtBot} Z`
		: `M ${-H + 10} ${Mh - 220} L ${H - 10} ${Mh - 220} L ${skirtW} ${skirtBot - 20} Q 0 ${skirtBot + 40} ${-skirtW} ${skirtBot - 20} Z`;

	const head = who === 'girl'
		? <GirlBust x={0} y={0} expr={expr as GirlExpr} t={t} headOnly neckEnd={D.neckEnd} part="front" lockLen={820} look={look} tilt={tilt} mouth={mouth} />
		: <BoyBust x={0} y={0} expr={expr as BoyExpr} t={t} headOnly neckEnd={D.neckEnd} look={look} tilt={tilt} mouth={mouth} />;
	// beanie, in head units
	const hb = who === 'girl' ? {top: -860, band: -330, w: 425} : {top: -770, band: -300, w: 470};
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
		if (k === 'boot') return (
			<g>
				<path d={`M ${-wB - 14} ${-170} L ${wB + 14} ${-170} L ${wB + 14} ${h * 0.2} Q ${w / 2 + 20} ${h * 0.2} ${w / 2 + 20} ${h * 0.7} L ${w / 2 + 20} ${h} L ${-w / 2} ${h} L ${-w / 2} ${h * 0.3} Q ${-w / 2} ${h * 0.1} ${-wB - 14} ${h * 0.1} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M ${-w / 2} ${h * 0.8} L ${w / 2 + 20} ${h * 0.8} L ${w / 2 + 20} ${h} L ${-w / 2} ${h} Z`} fill={o.shoeSh} stroke={INK} strokeWidth={LW * 0.7} />
				{puffer && <path d={`M ${-wB - 26} ${-170} L ${wB + 26} ${-170} L ${wB + 26} -110 Q 0 -90 ${-wB - 26} -110 Z`} fill="#f6efe4" stroke={INK} strokeWidth={LW * 0.8} />}
			</g>
		);
		if (k === 'slipper') return (
			<g>
				<path d={`M ${-w / 2 - 10} ${h} Q ${-w / 2 - 20} ${-10} 0 ${-20} Q ${w / 2 + 30} ${-10} ${w / 2 + 20} ${h} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<circle cx={sd * 20} cy={10} r={34} fill="#fff" stroke={INK} strokeWidth={LW * 0.6} />
			</g>
		);
		if (k === 'flat') return (
			<g>
				<path d={`M ${-w / 2} ${h} L ${-w / 2} ${h * 0.5} Q ${-w / 2} ${h * 0.25} ${-w / 2 + 60} ${h * 0.25} L ${w / 2 - 40} ${h * 0.25} Q ${w / 2 + 14} ${h * 0.25} ${w / 2 + 14} ${h * 0.7} L ${w / 2 + 14} ${h} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M ${-wB * lw2} ${h * 0.3} Q 0 ${h * 0.55} ${wB * lw2} ${h * 0.3}`} stroke={INK} strokeWidth={LW * 0.6} fill="none" />
			</g>
		);
		return (
			<g>
				<path d={`M ${-w / 2} ${h} L ${-w / 2} ${h * 0.35} Q ${-w / 2} 0 ${-w / 2 + 70} 0 L ${w / 2 - 70} 0 Q ${w / 2 + 10} 0 ${w / 2 + 10} ${h * 0.5} L ${w / 2 + 10} ${h} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M ${-w / 2} ${h * 0.72} L ${w / 2 + 10} ${h * 0.72}`} stroke={INK} strokeWidth={LW * 0.7} />
				<path d={`M ${-w / 2 + 8} ${h * 0.76} L ${w / 2} ${h * 0.76} L ${w / 2} ${h - 8} L ${-w / 2 + 8} ${h - 8} Z`} fill={o.shoeSh} />
			</g>
		);
	};

	// details on the front of the top
	const front = () => {
		switch (K) {
			case 'cardigan':
				return (<>
					<path d={`M -95 ${T} L 95 ${T} L 80 ${M + 14} L -80 ${M + 14} Z`} fill={o.inner} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M -60 ${T} L 0 ${T + 110} L 60 ${T}`} fill="none" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					{[0, 1, 2, 3].map((k) => <circle key={k} cx={-125} cy={T + 200 + k * 250} r={20} fill="#f2d36a" stroke={INK} strokeWidth={LW * 0.5} />)}
					<path d={`M ${-H - 8} ${M - 70} Q 0 ${M - 46} ${H + 8} ${M - 70}`} fill="none" stroke={o.topSh} strokeWidth={22} />
				</>);
			case 'hoodie':
				return (<>
					<path d={`M -230 ${T - 10} Q -250 ${T + 150} 0 ${T + 170} Q 250 ${T + 150} 230 ${T - 10} Q 0 ${T + 70} -230 ${T - 10} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					{[-60, 60].map((cx) => (
						<g key={cx}>
							{tube(`M ${cx} ${T + 120} L ${cx + (cx < 0 ? -8 : 8)} ${T + 520}`, 16, '#f6e4c4')}
							<rect x={cx - 16 + (cx < 0 ? -8 : 8)} y={T + 510} width={32} height={44} rx={8} fill="#cdbfa6" stroke={INK} strokeWidth={LW * 0.5} />
						</g>
					))}
					<path d={`M ${-H * 0.62} ${M - 460} L ${H * 0.62} ${M - 460} L ${H * 0.76} ${M - 150} L ${-H * 0.76} ${M - 150} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M ${-H - 6} ${M - 90} Q 0 ${M - 66} ${H + 6} ${M - 90}`} fill="none" stroke={INK} strokeWidth={LW * 0.6} />
				</>);
			case 'tee':
			case 'pajama':
			case 'dress':
				return (<>
					<path d={`M -120 ${T} Q 0 ${T + 130} 120 ${T}`} fill={SKIN} stroke={INK} strokeWidth={LW * 0.8} />
					<path d={`M -138 ${T} Q 0 ${T + 156} 138 ${T}`} fill="none" stroke={o.topSh} strokeWidth={14} />
					{K === 'tee' && o.accent && <path d={who === 'girl' ? HEART : STAR} transform={`translate(${who === 'girl' ? 0 : -110} ${T + 380}) scale(3)`} fill={o.accent} stroke={INK} strokeWidth={4} />}
					{K === 'pajama' && [0, 1, 2].map((k) => <circle key={k} cx={0} cy={T + 260 + k * 300} r={18} fill="#fff" stroke={INK} strokeWidth={LW * 0.45} />)}
					{K === 'pajama' && <path d={`M 0 ${T + 120} L 0 ${M}`} stroke={INK} strokeWidth={LW * 0.5} opacity={0.6} />}
					{K === 'dress' && <path d={`M ${-H - 10} ${M - 60} L ${H + 10} ${M - 60}`} stroke={o.accent} strokeWidth={50} />}
					{K === 'dress' && <g transform={`translate(${H * 0.5} ${M - 60})`}><path d="M 0 0 L -50 -30 L -50 30 Z M 0 0 L 50 -30 L 50 30 Z" fill={o.accent} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle r={14} fill={o.accent} stroke={INK} strokeWidth={6} /></g>}
				</>);
			case 'sweater':
				return (<>
					<path d={`M -150 ${T - 6} Q 0 ${T + 110} 150 ${T - 6}`} fill="none" stroke={o.topSh} strokeWidth={56} />
					<path d={`M -150 ${T - 6} Q 0 ${T + 110} 150 ${T - 6} M -178 ${T + 20} Q 0 ${T + 150} 178 ${T + 20}`} fill="none" stroke={INK} strokeWidth={LW * 0.6} />
					<path d={`M -110 ${T} Q 0 ${T + 80} 110 ${T}`} fill={SKIN} stroke={INK} strokeWidth={LW * 0.6} />
					{/* knit band */}
					<rect x={-H - 10} y={T + 380} width={H * 2 + 20} height={120} fill={o.accent} />
					<path d={Array.from({length: 12}).map((_, k) => `${k ? 'L' : 'M'} ${-H + k * (H * 2 / 11)} ${T + (k % 2 ? 410 : 470)}`).join(' ')} stroke={o.topSh} strokeWidth={18} fill="none" />
					<path d={`M ${-H - 20} ${M - 80} Q 0 ${M - 56} ${H + 20} ${M - 80}`} fill="none" stroke={INK} strokeWidth={LW * 0.55} />
					{Array.from({length: 9}).map((_, k) => <line key={k} x1={-H + 40 + k * (H * 2 - 80) / 8} y1={M - 70} x2={-H + 40 + k * (H * 2 - 80) / 8} y2={M} stroke={o.topSh} strokeWidth={10} />)}
				</>);
			case 'shirt':
				return (<>
					<path d={`M 0 ${T + 60} L 0 ${M + 20}`} stroke={INK} strokeWidth={LW * 0.5} />
					{[0, 1, 2, 3].map((k) => <circle key={k} cx={22} cy={T + 240 + k * 270} r={12} fill="#e8e0d4" stroke={INK} strokeWidth={4} />)}
					<path d={`M 0 ${T + 60} L -150 ${T - 10} L -170 ${T + 110} Z M 0 ${T + 60} L 150 ${T - 10} L 170 ${T + 110} Z`} fill={o.top} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					{o.tie && <path d={`M -28 ${T + 60} L 28 ${T + 60} L 18 ${T + 120} L 46 ${T + 560} L 0 ${T + 620} L -46 ${T + 560} L -18 ${T + 120} Z`} fill={o.tie} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />}
					<rect x={-150} y={T + 330} width={110} height={110} rx={10} fill="none" stroke={INK} strokeWidth={LW * 0.45} opacity={0.5} />
				</>);
			case 'jacket':
				return (<>
					<path d={`M -120 ${T} L 120 ${T} L 110 ${M - 60} L -110 ${M - 60} Z`} fill={o.inner} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M -120 ${T} Q 0 ${T + 100} 120 ${T}`} fill={SKIN} stroke={INK} strokeWidth={LW * 0.6} />
					<path d={`M -120 ${T} L -170 ${T + 230} L -110 ${T + 210} M 120 ${T} L 170 ${T + 230} L 110 ${T + 210}`} fill="none" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					<rect x={-H - 34} y={M - 100} width={H * 2 + 68} height={110} rx={30} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.8} />
					<path d={`M ${-H + 60} ${T + 420} L ${-150} ${T + 420} M ${H - 60} ${T + 420} L 150 ${T + 420}`} stroke={INK} strokeWidth={LW * 0.5} opacity={0.6} />
				</>);
			case 'puffer':
				return (<>
					{[1, 2, 3, 4].map((k) => {
						const yy = T + k * ((M - T) / 5);
						return <path key={k} d={`M ${-H} ${yy} Q ${-H / 2} ${yy + 34} 0 ${yy} Q ${H / 2} ${yy + 34} ${H} ${yy}`} stroke={INK} strokeWidth={LW * 0.6} fill="none" opacity={0.7} />;
					})}
					<path d={`M 0 ${T + 60} L 0 ${M + 20}`} stroke={INK} strokeWidth={LW * 0.7} />
					<rect x={-14} y={T + 120} width={28} height={50} rx={6} fill="#d8d0c4" stroke={INK} strokeWidth={5} />
					{/* standing collar */}
					<path d={`M -200 ${T + 40} L -190 ${T - 110} Q 0 ${T - 60} 190 ${T - 110} L 200 ${T + 40} Q 0 ${T + 100} -200 ${T + 40} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				</>);
			case 'coat':
				return (<>
					<path d={`M -110 ${T} L 110 ${T} L 40 ${T + 520} L -40 ${T + 520} Z`} fill={o.inner} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
					<path d={`M -110 ${T} L -200 ${T + 200} L -110 ${T + 230} L -40 ${T + 520} M 110 ${T} L 200 ${T + 200} L 110 ${T + 230} L 40 ${T + 520}`} fill="none" stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
					<path d={`M 40 ${T + 520} L ${H * 0.25} ${M + 14}`} stroke={INK} strokeWidth={LW * 0.7} />
					{[0, 1, 2].map((k) => [-1, 1].map((sd) => <circle key={`${k}${sd}`} cx={sd * 95 + 40} cy={T + 640 + k * 260} r={20} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.5} />))}
					<rect x={-H - 20} y={T + 900} width={H * 2 + 40} height={80} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.7} />
					<rect x={-30} y={T + 885} width={110} height={110} rx={8} fill="none" stroke="#c8a860" strokeWidth={14} />
					<path d={`M ${-H * 0.7} ${T + 1300} L ${-H * 0.2} ${T + 1300} M ${H * 0.45} ${T + 1300} L ${H * 0.95} ${T + 1300}`} stroke={INK} strokeWidth={LW * 0.55} opacity={0.7} />
				</>);
		}
		return null;
	};

	const scarf = o.scarf ? (
		<g>
			<path d={`M 60 ${T + 40} L 150 ${T + 40} L 170 ${T + 600} L 70 ${T + 610} Z`} fill={o.scarf} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			{[0, 1, 2, 3, 4].map((k) => <line key={k} x1={78 + k * 22} y1={T + 608 - k * 2} x2={80 + k * 22} y2={T + 670} stroke={o.scarf} strokeWidth={12} strokeLinecap="round" />)}
			{[T + 200, T + 360].map((yy) => <path key={yy} d={`M 64 ${yy} L 158 ${yy - 4}`} stroke={INK} strokeWidth={LW * 0.45} opacity={0.5} />)}
			<path d={`M -200 ${T - 120} Q 0 ${T - 50} 200 ${T - 120} L 214 ${T + 50} Q 0 ${T + 150} -214 ${T + 50} Z`} fill={o.scarf} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			<path d={`M -190 ${T - 30} Q 0 ${T + 40} 190 ${T - 30}`} stroke={INK} strokeWidth={LW * 0.45} fill="none" opacity={0.5} />
		</g>
	) : null;

	return (
		<g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${-D.floor - D.shoeH})`}>
			<defs>
				{[-1, 1].map((sd) => (
					<clipPath key={sd} id={`${cid}${sd}`}>
						<circle cx={sd * D.sh} cy={shY} r={D.slW * 0.9} />
					</clipPath>
				))}
				<clipPath id={`${cid}t`}><path d={torso} /></clipPath>
				<clipPath id={`${cid}l`}><path d={`${leg(-1)} ${leg(1)} ${hips}`} /></clipPath>
			</defs>
			<ellipse cx={0} cy={D.floor + D.shoeH} rx={D.pHalf + 160} ry={70} fill="#000" opacity={0.16} />
			{who === 'girl' && <GirlBust x={0} y={breathe * 0.5} expr={expr as GirlExpr} t={t} headOnly hairLen={hairLen} part="back" />}
			{/* legs */}
			{!bare && <path d={hips} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<path d={leg(sd)} fill={legFill} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					{!bare && <path d={`M ${sd * (Lc + wT * 0.55)} ${Mh + 120} L ${sd * (Lc + wB * 0.5)} ${D.floor - 60}`} stroke={o.pantsSh} strokeWidth={26} strokeLinecap="round" opacity={0.7} />}
					{!bare && <path d={`M ${sd * (Lc - wB * 0.6)} ${(Mh + D.floor) / 2 + 40} q ${sd * 50} -22 ${sd * 110} -4 M ${sd * (Lc - wB * 0.4)} ${(Mh + D.floor) / 2 + 110} q ${sd * 40} -16 ${sd * 90} 0`} stroke={INK} strokeWidth={LW * 0.5} fill="none" strokeLinecap="round" opacity={0.6} />}
					{bare && !o.tights && <path d={`M ${sd * (Lc - wB * 0.5)} ${(Mh + D.floor) / 2 + 160} q ${sd * 30} 14 ${sd * 60} 0`} stroke={INK} strokeWidth={LW * 0.5} fill="none" strokeLinecap="round" opacity={0.6} />}
					{bottom === 'jeans' && <path d={`M ${sd * Lc - wB - 8} ${D.floor - 150} L ${sd * Lc + wB + 8} ${D.floor - 150} L ${sd * Lc + wB + 8} ${D.floor} L ${sd * Lc - wB - 8} ${D.floor} Z`} fill={o.pantsSh} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />}
					<g transform={`translate(${sd * Lc} ${D.floor})`}>{shoe(sd)}</g>
				</g>
			))}
			{o.pattern && !bare && <g clipPath={`url(#${cid}l)`} opacity={0.9}>{pat(P * 2, D.floor - Mh, -P, Mh + 80, 'l')}</g>}
			{bare && <path d={skirt} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
			{bottom === 'skirt' && K !== 'dress' && [-0.5, 0, 0.5].map((f) => <path key={f} d={`M ${f * H} ${Mh - 120} L ${f * skirtW * 1.05} ${skirtBot - 30}`} stroke={o.pantsSh} strokeWidth={14} />)}
			{K === 'dress' && [-0.55, -0.2, 0.2, 0.55].map((f) => <path key={f} d={`M ${f * H} ${Mh - 120} L ${f * skirtW * 1.05} ${skirtBot - 30}`} stroke={o.topSh} strokeWidth={14} />)}
			{/* head (neck tucks into the collar, the long front locks end behind the shoulders) */}
			<g transform={`translate(0 ${breathe * 0.5})`}>{head}{hat}</g>
			{/* torso */}
			<g transform={`translate(0 ${breathe * 0.2})`}>
				<path d={torso} fill={o.top} stroke={INK} strokeWidth={puffer ? LW * 1.15 : LW} strokeLinejoin="round" />
				{o.pattern && <g clipPath={`url(#${cid}t)`} opacity={0.9}>{pat(H * 2 + 100, M - T, -H - 50, T + 200, 't')}</g>}
				{front()}
				{scarf}
				{/* each arm whole (outline, then fill) so two hands that touch keep a line between them;
				    the torso is refilled around the shoulder so sleeve and shirt read as one piece */}
				{([[-1, armL], [1, armR]] as [number, Arm][]).map(([sd, A]) => (
					<g key={sd}>
						{arm(sd, A, 'ink')}
						<g clipPath={`url(#${cid}${sd})`}>
							<path d={torso} fill={o.top} />
						</g>
						{arm(sd, A, 'body')}
					</g>
				))}
			</g>
		</g>
	);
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
