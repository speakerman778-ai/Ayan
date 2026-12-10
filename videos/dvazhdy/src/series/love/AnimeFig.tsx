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

export type FigOutfit = {
	top: string; topSh: string; inner?: string; pants: string; pantsSh: string; shoe: string; shoeSh: string; kind: 'hoodie' | 'cardigan';
};
export const DASHA_FIG: FigOutfit = {kind: 'cardigan', top: '#d8ccf0', topSh: '#bcaedc', inner: '#fffaf2', pants: '#a99cc6', pantsSh: '#9286b2', shoe: '#f4f0ea', shoeSh: '#cfc8bc'};
export const TIM_FIG: FigOutfit = {kind: 'hoodie', top: '#a9c6ea', topSh: '#8fb0da', pants: '#9ea6b6', pantsSh: '#8890a2', shoe: '#e8e8e8', shoeSh: '#bcbcbc'};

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

export const AnimeFig: React.FC<{
	who: 'girl' | 'boy'; x: number; y: number; s: number; o: FigOutfit; t?: number;
	expr: GirlExpr | BoyExpr; dims?: Partial<Dims>; armL?: Arm; armR?: Arm; look?: number; tilt?: number; mouth?: number; hairLen?: number;
}> = ({who, x, y, s, o, t = 0, expr, armL = [8, 3], armR = [8, 3], look = 0, tilt = 0, mouth, hairLen, dims}) => {
	const D = {...(who === 'girl' ? GIRL : BOY), ...dims};
	hairLen = hairLen ?? D.hem + 400;
	const breathe = Math.sin(t * 2.3) * 6;
	const shY = D.top + D.slW / 2 + 16;

	// arm: shoulder at (sd*D.sh, shY); angles measured from straight down, positive = away from the body
	const arm = (sd: number, A: Arm, pass: 'ink' | 'body') => {
		const a1 = rad(A[0]) * sd;
		const ex = sd * D.sh + Math.sin(a1) * D.up;
		const ey = shY + Math.cos(a1) * D.up;
		const a2 = a1 + rad(A[1]) * sd * -1;
		const wx = ex + Math.sin(a2) * D.fore;
		const wy = ey + Math.cos(a2) * D.fore;
		const p = `M ${sd * D.sh} ${shY} L ${ex} ${ey} L ${wx} ${wy}`;
		const cx0 = ex + Math.sin(a2) * (D.fore - 70);
		const cy0 = ey + Math.cos(a2) * (D.fore - 70);
		const fx = wx + Math.sin(a2) * D.fist * 0.75;
		const fy = wy + Math.cos(a2) * D.fist * 0.75;
		const deg = (-a2 * 180) / Math.PI;
		const r0 = D.slW * 0.2;
		const eDeg = (-(a1 + a2) / 2) * 180 / Math.PI;
		if (pass === 'ink') return <path key={sd} d={p} stroke={INK} strokeWidth={D.slW + 2 * LW} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
		return (
			<g key={sd}>
				<path d={p} stroke={o.top} strokeWidth={D.slW} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				{/* sleeve seam where it meets the shoulder */}
				<path d={`M ${sd * (D.sh - D.slW * 0.5)} ${shY - D.slW * 0.25} Q ${sd * (D.sh - D.slW * 0.42)} ${shY + D.slW * 0.5} ${sd * (D.sh - D.slW * 0.5)} ${shY + D.slW * 1.1}`} stroke={INK} strokeWidth={LW * 0.5} fill="none" strokeLinecap="round" opacity={0.55} />
				{/* cuff */}
				<path d={`M ${cx0} ${cy0} L ${wx} ${wy}`} stroke={o.topSh} strokeWidth={D.slW} strokeLinecap="butt" />
				<g transform={`translate(${cx0} ${cy0}) rotate(${deg})`}>
					<line x1={-D.slW / 2} y1={0} x2={D.slW / 2} y2={0} stroke={INK} strokeWidth={LW * 0.7} />
				</g>
				{/* elbow: half-circle crease */}
				<path transform={`translate(${ex} ${ey}) rotate(${eDeg})`} d={`M ${-r0} ${-r0 * 0.3} A ${r0} ${r0} 0 0 0 ${r0} ${-r0 * 0.3}`} fill="none" stroke={INK} strokeWidth={LW * 0.55} strokeLinecap="round" opacity={0.8} />
				{/* fist + thumb */}
				<g transform={`translate(${fx} ${fy}) rotate(${deg})`}>
					<circle r={D.fist} fill={SKIN} stroke={INK} strokeWidth={LW} />
					<circle cx={-sd * D.fist * 0.78} cy={-D.fist * 0.35} r={D.fist * 0.42} fill={SKIN} stroke={INK} strokeWidth={LW * 0.8} />
					<path d={`M ${sd * D.fist * 0.2} ${D.fist * 0.15} q ${sd * 22} 8 ${sd * 38} -6`} stroke={INK} strokeWidth={LW * 0.5} fill="none" strokeLinecap="round" />
				</g>
			</g>
		);
	};

	const {half: H, waist: Wst, top: T, hem: M} = D;
	const midY = (T + M) / 2 + 60;
	const torso = `M ${-H + 70} ${T} L ${H - 70} ${T} Q ${H} ${T} ${H + 4} ${T + 90} C ${H} ${T + 300} ${Wst} ${midY - 160} ${Wst} ${midY} C ${Wst} ${midY + 200} ${H + 30} ${M - 220} ${H + 30} ${M - 40} Q ${H + 30} ${M + 6} ${H - 40} ${M + 6} Q 0 ${M + 30} ${-H + 40} ${M + 6} Q ${-H - 30} ${M + 6} ${-H - 30} ${M - 40} C ${-H - 30} ${M - 220} ${-Wst} ${midY + 200} ${-Wst} ${midY} C ${-Wst} ${midY - 160} ${-H} ${T + 300} ${-H - 4} ${T + 90} Q ${-H} ${T} ${-H + 70} ${T} Z`;

	const P = D.pHalf;
	const Lc = P * 0.42, wT = P * 0.33, wB = P * 0.27; // leg centre, half-width at the hip and at the ankle
	const leg = (sd: number) => `M ${sd * Lc - wT} ${M - 60} L ${sd * Lc + wT} ${M - 60} L ${sd * Lc + wB} ${D.floor} L ${sd * Lc - wB} ${D.floor} Z`;
	const hips = `M ${-Lc - wT} ${M - 200} L ${Lc + wT} ${M - 200} L ${Lc + wT} ${M + 120} Q ${Lc} ${M + 150} ${Lc - wT * 0.6} ${M + 150} L 0 ${M + 170} L ${-Lc + wT * 0.6} ${M + 150} Q ${-Lc} ${M + 150} ${-Lc - wT} ${M + 120} Z`;

	const head = who === 'girl'
		? <GirlBust x={0} y={0} expr={expr as GirlExpr} t={t} headOnly neckEnd={D.neckEnd} part="front" lockLen={820} look={look} tilt={tilt} mouth={mouth} />
		: <BoyBust x={0} y={0} expr={expr as BoyExpr} t={t} headOnly neckEnd={D.neckEnd} look={look} tilt={tilt} mouth={mouth} />;

	const cid = `af${who}${Math.round(x)}`;
	return (
		<g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${-D.floor - D.shoeH})`}>
			<defs>
				{[-1, 1].map((sd) => (
					<clipPath key={sd} id={`${cid}${sd}`}>
						<circle cx={sd * D.sh} cy={shY} r={D.slW * 0.9} />
					</clipPath>
				))}
			</defs>
			<ellipse cx={0} cy={D.floor + D.shoeH} rx={D.pHalf + 160} ry={70} fill="#000" opacity={0.16} />
			{who === 'girl' && <GirlBust x={0} y={breathe * 0.5} expr={expr as GirlExpr} t={t} headOnly hairLen={hairLen} part="back" />}
			{/* legs */}
			<path d={hips} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<path d={leg(sd)} fill={o.pants} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					<path d={`M ${sd * (Lc + wT * 0.55)} ${M + 120} L ${sd * (Lc + wB * 0.5)} ${D.floor - 60}`} stroke={o.pantsSh} strokeWidth={26} strokeLinecap="round" opacity={0.7} />
					{/* knee folds */}
					<path d={`M ${sd * (Lc - wB * 0.6)} ${(M + D.floor) / 2 + 40} q ${sd * 50} -22 ${sd * 110} -4 M ${sd * (Lc - wB * 0.4)} ${(M + D.floor) / 2 + 110} q ${sd * 40} -16 ${sd * 90} 0`} stroke={INK} strokeWidth={LW * 0.5} fill="none" strokeLinecap="round" opacity={0.6} />
					{D.cuff > 0 && <path d={`M ${sd * Lc - wB - 8} ${D.floor - D.cuff} L ${sd * Lc + wB + 8} ${D.floor - D.cuff} L ${sd * Lc + wB + 8} ${D.floor} L ${sd * Lc - wB - 8} ${D.floor} Z`} fill={o.pantsSh} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />}
					{/* shoe: small sneaker, toe pointing out a little */}
					<g transform={`translate(${sd * Lc} ${D.floor})`}>
						<path d={`M ${-D.shoeW / 2} ${D.shoeH} L ${-D.shoeW / 2} ${D.shoeH * 0.35} Q ${-D.shoeW / 2} 0 ${-D.shoeW / 2 + 70} 0 L ${D.shoeW / 2 - 70} 0 Q ${D.shoeW / 2 + 10} 0 ${D.shoeW / 2 + 10} ${D.shoeH * 0.5} L ${D.shoeW / 2 + 10} ${D.shoeH} Z`} fill={o.shoe} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
						<path d={`M ${-D.shoeW / 2} ${D.shoeH * 0.72} L ${D.shoeW / 2 + 10} ${D.shoeH * 0.72}`} stroke={INK} strokeWidth={LW * 0.7} />
						<path d={`M ${-D.shoeW / 2 + 8} ${D.shoeH * 0.76} L ${D.shoeW / 2} ${D.shoeH * 0.76} L ${D.shoeW / 2} ${D.shoeH - 8} L ${-D.shoeW / 2 + 8} ${D.shoeH - 8} Z`} fill={o.shoeSh} />
					</g>
				</g>
			))}
			{/* head (neck tucks into the collar, the long front locks end behind the shoulders) */}
			<g transform={`translate(0 ${breathe * 0.5})`}>{head}</g>
			{/* torso */}
			<g transform={`translate(0 ${breathe * 0.2})`}>
				<path d={torso} fill={o.top} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				{o.kind === 'cardigan' ? (
					<>
						<path d={`M -95 ${T} L 95 ${T} L 80 ${M + 14} L -80 ${M + 14} Z`} fill={o.inner} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
						<path d={`M -60 ${T} L 0 ${T + 110} L 60 ${T}`} fill="none" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
						{[0, 1, 2, 3].map((k) => <circle key={k} cx={-125} cy={T + 200 + k * 250} r={20} fill="#f2d36a" stroke={INK} strokeWidth={LW * 0.5} />)}
						<path d={`M ${-H - 8} ${M - 70} Q 0 ${M - 46} ${H + 8} ${M - 70}`} fill="none" stroke={o.topSh} strokeWidth={22} />
						{/* soft folds at the waist */}
						<path d={`M ${-Wst + 40} ${midY - 40} q 40 40 30 120 M ${Wst - 40} ${midY - 40} q -40 40 -30 120`} stroke={INK} strokeWidth={LW * 0.45} fill="none" strokeLinecap="round" opacity={0.6} />
					</>
				) : (
					<>
						{/* hood around the neck */}
						<path d={`M -230 ${T - 10} Q -250 ${T + 150} 0 ${T + 170} Q 250 ${T + 150} 230 ${T - 10} Q 0 ${T + 70} -230 ${T - 10} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
						{[-60, 60].map((cx) => (
							<g key={cx}>
								{tube(`M ${cx} ${T + 120} L ${cx + (cx < 0 ? -8 : 8)} ${T + 520}`, 16, '#f6e4c4')}
								<rect x={cx - 16 + (cx < 0 ? -8 : 8)} y={T + 510} width={32} height={44} rx={8} fill="#cdbfa6" stroke={INK} strokeWidth={LW * 0.5} />
							</g>
						))}
						{/* kangaroo pocket */}
						<path d={`M ${-H * 0.62} ${M - 460} L ${H * 0.62} ${M - 460} L ${H * 0.76} ${M - 150} L ${-H * 0.76} ${M - 150} Z`} fill={o.topSh} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
						<path d={`M ${-H * 0.62} ${M - 460} L ${-H * 0.76} ${M - 150} M ${H * 0.62} ${M - 460} L ${H * 0.76} ${M - 150}`} stroke={INK} strokeWidth={LW * 0.8} />
						{/* rib band at the hem */}
						<path d={`M ${-H - 6} ${M - 90} Q 0 ${M - 66} ${H + 6} ${M - 90}`} fill="none" stroke={INK} strokeWidth={LW * 0.6} />
						<path d={`M -200 ${T + 330} q 60 30 140 10 M 90 ${T + 280} q 50 30 120 0`} stroke={INK} strokeWidth={LW * 0.45} fill="none" strokeLinecap="round" opacity={0.6} />
					</>
				)}
				{arm(-1, armL, 'ink')}
				{arm(1, armR, 'ink')}
				{/* torso fill again around the shoulders: sleeve and shirt read as one piece */}
				{[-1, 1].map((sd) => (
					<g key={sd} clipPath={`url(#${cid}${sd})`}>
						<path d={torso} fill={o.top} />
					</g>
				))}
				{arm(-1, armL, 'body')}
				{arm(1, armR, 'body')}
			</g>
		</g>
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
