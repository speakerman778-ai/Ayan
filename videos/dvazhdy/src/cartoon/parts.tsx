import React from 'react';
import {useShot, clamp, prog, easeOut} from '../lib';

// ------------------------------------------------------------------ palette
export const OL = '#3b2a22'; // outline
export const OW = 7;
export const C = {
	skin: '#f6c9a0',
	skinShade: '#e8b088',
	cheek: '#f29b8a',
	hair: '#2b211d',
	gray: '#c9c4bd',
	shirt: '#f4efe4',
	jacket: '#5b6f8f', // indigo work jacket
	pants: '#4a4f5c',
	shoes: '#5a3a28',
	wood: '#c98c55',
	woodDark: '#9c6338',
	paper: '#f7ecd6',
	wall: '#efe0c2',
	tatami: '#cfc58e',
	tatamiLine: '#a99f68',
	red: '#d9483b',
	ochre: '#e8a93a',
	sky: '#9fd0e8',
	navy: '#24324f',
	green: '#7fae6a',
	white: '#fffaf0',
	bandage: '#fbf7ef',
};

// ------------------------------------------------------------------ limbs
type Pt = [number, number];
const d2r = Math.PI / 180;
const seg = (o: Pt, ang: number, len: number): Pt => [o[0] + Math.sin(ang * d2r) * len, o[1] + Math.cos(ang * d2r) * len];

/** Thick limb with outline. angle in degrees: 0 = straight down, +90 = to the right. */
export const Limb: React.FC<{from: Pt; a1: number; a2: number; l1: number; l2: number; w: number; color: string; end?: 'hand' | 'shoe' | 'glove' | 'none'; endColor?: string; flip?: boolean; wrap?: boolean}> = ({
	from,
	a1,
	a2,
	l1,
	l2,
	w,
	color,
	end = 'none',
	endColor,
	flip = false,
	wrap = false,
}) => {
	const j = seg(from, a1, l1);
	const e = seg(j, a1 + a2, l2);
	const d = `M ${from[0]} ${from[1]} L ${j[0]} ${j[1]} L ${e[0]} ${e[1]}`;
	return (
		<g>
			<path d={d} stroke={OL} strokeWidth={w + OW * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			{end === 'glove' && <Glove x={e[0]} y={e[1]} ang={a1 + a2} w={w} color={endColor ?? C.red} wrap={wrap} flip={flip} />}
			{end === 'hand' && <circle cx={e[0]} cy={e[1]} r={w * 0.62} fill={endColor ?? C.skin} stroke={OL} strokeWidth={OW} />}
			{end === 'shoe' && (
				<ellipse cx={e[0] + (flip ? -10 : 10)} cy={e[1] + 4} rx={w * 0.95} ry={w * 0.5} fill={endColor ?? C.shoes} stroke={OL} strokeWidth={OW} />
			)}
		</g>
	);
};


/** Boxing glove at the end of a forearm. ang = forearm direction (0 = down). Same shape every frame. */
export const Glove: React.FC<{x: number; y: number; ang: number; w: number; color: string; wrap?: boolean; flip?: boolean}> = ({x, y, ang, w, color, wrap = false, flip = false}) => {
	const k = (w / 40) * 1.3;
	const sx = flip ? -1 : 1;
	return (
		<g transform={`translate(${x} ${y}) rotate(${-ang}) scale(${k * sx} ${k})`}>
			{wrap && (
				<g>
					<rect x={-22} y={-46} width={44} height={30} rx={6} fill={C.bandage} stroke={OL} strokeWidth={5} />
					<path d="M -20 -40 L 20 -30 M -20 -28 L 20 -18" stroke="#d8cfc0" strokeWidth={4} />
				</g>
			)}
			{/* cuff */}
			<rect x={-26} y={-20} width={52} height={30} rx={8} fill={color} stroke={OL} strokeWidth={OW} />
			<rect x={-26} y={-8} width={52} height={8} fill="#fff" opacity={0.9} />
			{/* fist */}
			<path d="M -34 8 C -40 40 -30 66 0 68 C 34 68 42 40 36 8 Z" fill={color} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			{/* thumb */}
			<path d="M 30 14 C 50 18 52 40 36 46" fill={color} stroke={OL} strokeWidth={OW - 1} strokeLinecap="round" />
			{/* seams + shine */}
			<path d="M -22 22 Q 0 30 22 22" fill="none" stroke={OL} strokeWidth={3} opacity={0.45} />
			<ellipse cx={-14} cy={38} rx={8} ry={14} fill="#fff" opacity={0.28} />
		</g>
	);
};

// ------------------------------------------------------------------ face
export type Face = 'neutral' | 'smile' | 'shock' | 'laugh' | 'sad' | 'wince' | 'think' | 'closed' | 'determined' | 'smirk' | 'calm';

const Eyes: React.FC<{face: Face; blink: number; look?: number}> = ({face, blink, look = 0}) => {
	const ex = 44;
	const ey = -8;
	const lx = look * 10;
	if (face === 'laugh' || face === 'closed') {
		const up = face === 'laugh';
		return (
			<g stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round">
				{[-1, 1].map((k) => (
					<path key={k} d={up ? `M ${k * ex - 20} ${ey + 6} Q ${k * ex} ${ey - 18} ${k * ex + 20} ${ey + 6}` : `M ${k * ex - 18} ${ey} Q ${k * ex} ${ey + 14} ${k * ex + 18} ${ey}`} />
				))}
			</g>
		);
	}
	if (face === 'wince') {
		return (
			<g stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round">
				<path d={`M ${-ex - 18} ${ey - 14} L ${-ex + 14} ${ey} L ${-ex - 18} ${ey + 14}`} />
				<path d={`M ${ex + 18} ${ey - 14} L ${ex - 14} ${ey} L ${ex + 18} ${ey + 14}`} />
			</g>
		);
	}
	if (face === 'shock') {
		return (
			<g>
				{[-1, 1].map((k) => (
					<g key={k}>
						<ellipse cx={k * ex} cy={ey} rx={24} ry={28 * blink} fill="#fff" stroke={OL} strokeWidth={6} />
						<circle cx={k * ex + lx} cy={ey} r={8 * Math.max(0.2, blink)} fill={OL} />
					</g>
				))}
			</g>
		);
	}
	const lid = face === 'calm' ? 0.78 : 1;
	return (
		<g fill={OL}>
			{[-1, 1].map((k) => (
				<ellipse key={k} cx={k * ex + lx} cy={ey + (1 - lid) * 10} rx={18} ry={24 * blink * lid} />
			))}
			{[-1, 1].map((k) => (
				<circle key={'h' + k} cx={k * ex + lx + 6} cy={ey - 8} r={6.5 * blink} fill="#fff" />
			))}
			{[-1, 1].map((k) => (
				<circle key={'h2' + k} cx={k * ex + lx - 6} cy={ey + 9} r={3 * blink} fill="#fff" />
			))}
		</g>
	);
};

const Brows: React.FC<{face: Face}> = ({face}) => {
	const by = -60;
	const p: Record<string, [number, number]> = {
		neutral: [0, 0],
		smile: [-4, 0],
		shock: [-16, 0],
		laugh: [-8, 0],
		sad: [0, 12],
		wince: [6, -10],
		think: [0, 0],
		closed: [0, 0],
		determined: [6, -12],
		smirk: [0, 0],
		calm: [4, -4],
	};
	const [lift, tilt] = p[face];
	return (
		<g stroke={OL} strokeWidth={8} strokeLinecap="round">
			<line x1={-66} y1={by + lift + tilt * 0.6} x2={-24} y2={by + lift - tilt * 0.6} />
			<line x1={24} y1={by + lift - tilt * 0.6 + (face === 'think' || face === 'smirk' ? -14 : 0)} x2={66} y2={by + lift + tilt * 0.6 + (face === 'think' || face === 'smirk' ? -10 : 0)} />
		</g>
	);
};


// ------------------------------------------------------------------ realistic face (still flat 2D)
const RealEyes: React.FC<{face: Face; blink: number; look?: number; iris: string; skin: string}> = ({face, blink, look = 0, iris, skin}) => {
	const ex = 44;
	const ey = -6;
	const lx = look * 8;
	if (face === 'laugh' || face === 'closed' || face === 'wince') {
		const up = face !== 'closed';
		return (
			<g stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round">
				{[-1, 1].map((k) => (
					<g key={k}>
						<path d={up ? `M ${k * ex - 24} ${ey + 4} Q ${k * ex} ${ey - 14} ${k * ex + 24} ${ey + 4}` : `M ${k * ex - 24} ${ey} Q ${k * ex} ${ey + 12} ${k * ex + 24} ${ey}`} />
						<path d={`M ${k * ex - 16} ${ey + 16} Q ${k * ex} ${ey + 22} ${k * ex + 16} ${ey + 16}`} strokeWidth={3} opacity={0.5} />
					</g>
				))}
			</g>
		);
	}
	const open = (face === 'shock' ? 1.25 : 1) * Math.max(0.08, blink);
	const lid = face === 'calm' ? 0.45 : face === 'smirk' ? 0.25 : face === 'determined' ? 0.3 : 0;
	return (
		<g>
			{[-1, 1].map((k) => {
				const cx = k * ex;
				const w = 26;
				const top = 18 * open;
				const bot = 13 * open;
				const almond = `M ${cx - w} ${ey} Q ${cx - w * 0.3} ${ey - top * 1.25} ${cx + w * 0.2} ${ey - top} Q ${cx + w * 0.8} ${ey - top * 0.7} ${cx + w} ${ey} Q ${cx} ${ey + bot * 1.3} ${cx - w} ${ey} Z`;
				const r = Math.min(13, (top + bot) * 0.48);
				return (
					<g key={k}>
						<path d={almond} fill="#fbf7ef" />
						{open > 0.3 && (
							<g>
								<circle cx={cx + lx} cy={ey - 1} r={r} fill={iris} />
								<circle cx={cx + lx} cy={ey - 1} r={r * 0.48} fill="#1b1410" />
								<circle cx={cx + lx + r * 0.35} cy={ey - r * 0.4} r={r * 0.26} fill="#fff" />
							</g>
						)}
						{lid > 0 && <path d={`M ${cx - w - 2} ${ey + 1} Q ${cx} ${ey - top * 1.6} ${cx + w + 2} ${ey + 1} L ${cx + w + 2} ${ey - top * 2} L ${cx - w - 2} ${ey - top * 2} Z`} fill={skin} transform={`translate(0 ${top * 1.1 * lid})`} />}
						{/* upper lid line + lash flick, soft lower lid */}
						<path d={`M ${cx - w} ${ey} Q ${cx - w * 0.3} ${ey - top * 1.25 + top * 1.1 * lid} ${cx + w * 0.2} ${ey - top + top * 1.1 * lid} Q ${cx + w * 0.8} ${ey - top * 0.7 + top * 0.8 * lid} ${cx + w + 2} ${ey - 1}`} fill="none" stroke={OL} strokeWidth={6} strokeLinecap="round" transform={k < 0 ? `translate(${2 * cx} 0) scale(-1 1)` : undefined} />
						<path d={`M ${cx - w + 6} ${ey + 4} Q ${cx} ${ey + bot * 1.25} ${cx + w - 4} ${ey + 3}`} fill="none" stroke={OL} strokeWidth={2.5} opacity={0.55} strokeLinecap="round" />
						<path d={`M ${cx - w * 0.8} ${ey - top * 1.55 - 4} Q ${cx} ${ey - top * 1.9 - 6} ${cx + w * 0.8} ${ey - top * 1.4 - 4}`} fill="none" stroke={OL} strokeWidth={2.5} opacity={0.3} strokeLinecap="round" />
					</g>
				);
			})}
		</g>
	);
};

const RealBrows: React.FC<{face: Face; color: string}> = ({face, color}) => {
	const by = -48;
	const p: Record<string, [number, number]> = {neutral: [0, 0], smile: [-4, 0], shock: [-16, 4], laugh: [-6, 0], sad: [0, 12], wince: [6, -10], think: [0, 0], closed: [0, 0], determined: [6, -12], smirk: [0, 0], calm: [3, -3]};
	const [lift, tilt] = p[face];
	return (
		<g fill={color} stroke={OL} strokeWidth={3} strokeLinejoin="round">
			{[-1, 1].map((k) => {
				const extra = k > 0 && (face === 'think' || face === 'smirk') ? -12 : 0;
				const yi = by + lift - tilt * 0.7 + extra;
				const yo = by + lift + tilt * 0.5 + extra;
				return <path key={k} d={`M ${k * 20} ${yi + 6} C ${k * 34} ${yi - 6} ${k * 56} ${yo - 14} ${k * 72} ${yo} C ${k * 56} ${yo - 6} ${k * 36} ${yi + 2} ${k * 22} ${yi + 14} Z`} />;
			})}
		</g>
	);
};

const RealNose: React.FC<{skin: string}> = () => (
	<g fill="none" stroke={OL} strokeLinecap="round" strokeLinejoin="round">
		<path d="M -6 -16 Q -2 10 10 22" strokeWidth={3} opacity={0.45} />
		<path d="M -16 26 Q -20 36 -8 38 Q 0 42 8 38 Q 20 36 16 26" strokeWidth={5} />
		<circle cx={-7} cy={33} r={2.5} fill={OL} stroke="none" />
		<circle cx={7} cy={33} r={2.5} fill={OL} stroke="none" />
	</g>
);

const RealMouth: React.FC<{face: Face; talk?: number}> = ({face, talk = 0}) => {
	const my = 64;
	const lip = '#c9706a';
	if (face === 'laugh' || face === 'shock' || talk > 0.05) {
		const h = face === 'laugh' ? 34 : face === 'shock' ? 30 : 6 + talk * 18;
		const w = face === 'laugh' ? 40 : face === 'shock' ? 20 : 22;
		return (
			<g>
				<path d={`M ${-w} ${my - 4} Q 0 ${my - 10} ${w} ${my - 4} Q ${w * 0.8} ${my + h} 0 ${my + h} Q ${-w * 0.8} ${my + h} ${-w} ${my - 4} Z`} fill="#7a2622" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				{face === 'laugh' && <path d={`M ${-w + 6} ${my - 4} Q 0 ${my - 8} ${w - 6} ${my - 4} L ${w - 10} ${my + 6} Q 0 ${my + 4} ${-w + 10} ${my + 6} Z`} fill="#fff" />}
				<ellipse cx={0} cy={my + h * 0.72} rx={w * 0.45} ry={h * 0.18} fill="#d9605a" />
			</g>
		);
	}
	const curve: Record<string, [number, number]> = {smile: [-8, 10], sad: [8, -6], smirk: [0, 4], determined: [2, 0], calm: [0, 2], think: [2, 0], wince: [4, -4], neutral: [0, 3], closed: [0, 3]};
	const [corner, mid] = curve[face] ?? [0, 3];
	const w = face === 'smile' ? 30 : 24;
	const rc = face === 'smirk' ? -10 : corner;
	return (
		<g strokeLinecap="round">
			<path d={`M ${-w * 0.7} ${my + 2} Q 0 ${my + 16 + mid} ${w * 0.7} ${my + 2} Q 0 ${my + 8} ${-w * 0.7} ${my + 2} Z`} fill={lip} opacity={0.7} />
			<path d={`M ${-w} ${my + corner} Q 0 ${my + mid + 4} ${w} ${my + rc}`} fill="none" stroke={OL} strokeWidth={5} />
			<path d={`M -10 ${my + 24 + mid * 0.5} Q 0 ${my + 28 + mid * 0.5} 10 ${my + 24 + mid * 0.5}`} fill="none" stroke={OL} strokeWidth={2.5} opacity={0.35} />
		</g>
	);
};

const Mouth: React.FC<{face: Face; talk?: number}> = ({face, talk = 0}) => {
	const my = 52;
	switch (face) {
		case 'smile':
			return <path d={`M -30 ${my - 6} Q 0 ${my + 22} 30 ${my - 6}`} stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />;
		case 'laugh':
			return <path d={`M -42 ${my - 10} Q 0 ${my - 14} 42 ${my - 10} Q 36 ${my + 46} 0 ${my + 46} Q -36 ${my + 46} -42 ${my - 10} Z`} fill="#8c2f2a" stroke={OL} strokeWidth={7} />;
		case 'shock':
			return <ellipse cx={0} cy={my + 8} rx={18} ry={24} fill="#8c2f2a" stroke={OL} strokeWidth={7} />;
		case 'sad':
			return <path d={`M -24 ${my + 10} Q 0 ${my - 8} 24 ${my + 10}`} stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />;
		case 'wince':
			return <path d={`M -30 ${my} L -15 ${my - 8} L 0 ${my} L 15 ${my - 8} L 30 ${my}`} stroke={OL} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
		case 'think':
			return <path d={`M -10 ${my + 4} L 26 ${my - 4}`} stroke={OL} strokeWidth={8} strokeLinecap="round" />;
		case 'smirk':
			return <path d={`M -26 ${my + 4} Q 4 ${my + 12} 30 ${my - 10}`} stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />;
		case 'calm':
			return <path d={`M -16 ${my + 4} L 16 ${my + 4}`} stroke={OL} strokeWidth={8} strokeLinecap="round" />;
		case 'determined':
			return <path d={`M -24 ${my + 2} L 24 ${my + 2}`} stroke={OL} strokeWidth={8} strokeLinecap="round" />;
		default:
			return talk > 0 ? (
				<ellipse cx={0} cy={my + 4} rx={16} ry={4 + talk * 12} fill="#8c2f2a" stroke={OL} strokeWidth={6} />
			) : (
				<path d={`M -16 ${my + 2} Q 0 ${my + 8} 16 ${my + 2}`} stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
			);
	}
};

// ------------------------------------------------------------------ character
export type Hair = 'guy' | 'wife' | 'boy' | 'boss' | 'old' | 'neat' | 'quiff' | 'buzz' | 'bald';
export type Outfit = 'jacket' | 'hoodie' | 'bomber' | 'tank' | 'tee' | 'track';
export type CharProps = {
	x: number;
	y: number;
	s?: number;
	face?: Face;
	hair?: Hair;
	jacket?: string;
	pants?: string;
	armL?: [number, number]; // [shoulder angle, elbow bend] in degrees; 0 = hanging down, positive = away from body
	armR?: [number, number];
	legL?: number;
	legR?: number;
	bandage?: boolean;
	burns?: boolean;
	cane?: boolean;
	stoop?: number;
	look?: number;
	talk?: number;
	blinkSeed?: number;
	glasses?: boolean;
	mustache?: boolean;
	skirt?: string;
	headTilt?: number;
	kid?: boolean;
	tone?: number; // 0..1 darken (silhouette)
	beard?: boolean;
	hat?: 'souwester';
	hatColor?: string;
	nose?: boolean;
	headS?: number; // head size multiplier
	bodyS?: number; // torso + legs length multiplier
	headDrop?: number; // move head down toward shoulders
	outfit?: Outfit;
	trim?: string; // stripes / under-shirt colour
	gloves?: string; // boxing glove colour (replaces hands)
	wraps?: boolean; // hand wraps visible at the glove cuff
	shorts?: string; // gym shorts colour (legs become bare below)
	shoes?: string;
	hairColor?: string;
	shoulderW?: number;
	chain?: boolean;
	whistle?: boolean;
	lean?: number; // whole-body lean in degrees around the feet
	socks?: string; // football socks: lower legs in this colour
	real?: boolean; // more realistic face: almond eyes with iris, shaped brows, nose, lips, jaw
	eyeColor?: string;
	mouthS?: number; // smile / laugh size
};

export const Char: React.FC<CharProps> = (p) => {
	const {t} = useShot();
	const {
		x,
		y,
		s = 1,
		face = 'neutral',
		hair = 'guy',
		jacket = C.jacket,
		pants = C.pants,
		armL = [12, -8],
		armR = [12, -8],
		legL = 3,
		legR = 3,
		bandage = false,
		burns = false,
		cane = false,
		stoop = 0,
		look = 0,
		talk = 0,
		blinkSeed = 0,
		glasses = false,
		mustache = false,
		skirt,
		headTilt = 0,
		kid = false,
		tone = 0,
		beard = false,
		hat,
		hatColor = C.ochre,
		nose = false,
		headS = 1,
		bodyS = 1,
		headDrop = 0,
		outfit = 'jacket',
		trim = C.white,
		gloves,
		wraps = false,
		shorts,
		shoes,
		hairColor,
		shoulderW,
		chain = false,
		whistle = false,
		lean = 0,
		socks,
		real = false,
		eyeColor = '#6b4a32',
		mouthS = 1,
	} = p;
	const breathe = Math.sin(t * 2.2 + blinkSeed) * 0.012;
	const cyc = (t + blinkSeed * 1.7) % 3.4;
	const blink = cyc > 3.2 && cyc < 3.32 ? 0.15 : 1;
	const legLen = (kid ? 80 : 100) * bodyS;
	const hipY = -legLen * 2 - 10;
	const shY = hipY - (kid ? 150 : 210) * bodyS;
	const headY = shY - (kid ? 120 : 140) * headS + headDrop;
	const shoulderX = shoulderW ?? (kid ? 62 : 84);
	const hairCol = hairColor ?? (hair === 'old' || hair === 'boss' ? C.gray : C.hair);
	const armCol = outfit === 'tank' ? C.skin : outfit === 'tee' ? C.skin : jacket;
	const handEnd = gloves ? 'glove' : 'hand';
	const legW = kid ? 38 : 48;
	const skin = C.skin;
	const body = (
		<g transform={`rotate(${lean} 0 0)`}>
			{/* legs */}
			{skirt ? (
				<>
					<Limb from={[-34, hipY + 40]} a1={legL} a2={0} l1={legLen - 20} l2={legLen - 20} w={36} color={skin} end="shoe" flip />
					<Limb from={[34, hipY + 40]} a1={-legR} a2={0} l1={legLen - 20} l2={legLen - 20} w={36} color={skin} end="shoe" />
				</>
			) : (
				<>
					<Limb from={[-38, hipY]} a1={legL} a2={0} l1={legLen} l2={legLen} w={shorts ? legW - 8 : legW} color={shorts ? C.skin : pants} end="shoe" endColor={shoes} flip />
					<Limb from={[38, hipY]} a1={-legR} a2={0} l1={legLen} l2={legLen} w={shorts ? legW - 8 : legW} color={shorts ? C.skin : pants} end="shoe" endColor={shoes} />
					{socks && (
						<>
							<Limb from={[-38 + Math.sin(legL * d2r) * legLen, hipY + Math.cos(legL * d2r) * legLen]} a1={legL} a2={0} l1={legLen * 0.15} l2={legLen * 0.85} w={legW - 4} color={socks} end="shoe" endColor={shoes} flip />
							<Limb from={[38 + Math.sin(-legR * d2r) * legLen, hipY + Math.cos(-legR * d2r) * legLen]} a1={-legR} a2={0} l1={legLen * 0.15} l2={legLen * 0.85} w={legW - 4} color={socks} end="shoe" endColor={shoes} />
						</>
					)}
					{shorts && (
						<g>
							<path d={`M ${-shoulderX + 6} ${hipY - 20} L ${shoulderX - 6} ${hipY - 20} L ${shoulderX + 6 + Math.sin(-legR * d2r) * 60} ${hipY + legLen * 0.78} L ${8} ${hipY + legLen * 0.78} L 0 ${hipY + 30} L ${-8} ${hipY + legLen * 0.78} L ${-shoulderX - 6 + Math.sin(legL * d2r) * 60} ${hipY + legLen * 0.78} Z`} fill={shorts} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
							<rect x={-shoulderX + 4} y={hipY - 22} width={(shoulderX - 4) * 2} height={20} rx={6} fill={trim} stroke={OL} strokeWidth={5} />
						</g>
					)}
				</>
			)}
			<g transform={`rotate(${stoop * 14} 0 ${hipY})`}>
				{/* torso */}
				{skirt ? (
					<path
						d={`M ${-shoulderX + 10} ${shY} Q 0 ${shY - 16} ${shoulderX - 10} ${shY} L ${shoulderX + 40} ${hipY + 60} Q 0 ${hipY + 80} ${-shoulderX - 40} ${hipY + 60} Z`}
						fill={skirt}
						stroke={OL}
						strokeWidth={OW}
						strokeLinejoin="round"
					/>
				) : outfit === 'tank' ? (
					<g>
						<rect x={-shoulderX} y={shY} width={shoulderX * 2} height={hipY - shY + 14} rx={44} fill={C.skin} stroke={OL} strokeWidth={OW} />
						<path d={`M ${-shoulderX + 30} ${shY + 4} L ${-shoulderX + 10} ${shY + 90} Q ${-shoulderX} ${hipY - 40} ${-shoulderX} ${hipY + 14} L ${shoulderX} ${hipY + 14} Q ${shoulderX} ${hipY - 40} ${shoulderX - 10} ${shY + 90} L ${shoulderX - 30} ${shY + 4} L ${shoulderX - 52} ${shY + 4} Q 0 ${shY + 70} ${-shoulderX + 52} ${shY + 4} Z`} fill={jacket} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
						<path d={`M ${-shoulderX + 6} ${shY + 150} L ${shoulderX - 6} ${shY + 150}`} stroke={trim} strokeWidth={10} />
					</g>
				) : (
					<rect x={-shoulderX} y={shY} width={shoulderX * 2} height={hipY - shY + 14} rx={kid ? 34 : 44} fill={jacket} stroke={OL} strokeWidth={OW} />
				)}
				{!skirt && outfit === 'tee' && (
					<path d={`M -30 ${shY + 2} Q 0 ${shY + 30} 30 ${shY + 2}`} fill={C.skin} stroke={OL} strokeWidth={OW - 1} />
				)}
				{!skirt && outfit === 'hoodie' && (
					<g>
						<path d={`M -70 ${shY + 6} Q -84 ${shY - 30} -40 ${shY - 22} L 40 ${shY - 22} Q 84 ${shY - 30} 70 ${shY + 6} Q 0 ${shY + 60} -70 ${shY + 6} Z`} fill={jacket} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
						<path d={`M -16 ${shY + 30} L -20 ${shY + 110} M 16 ${shY + 30} L 20 ${shY + 110}`} stroke={trim} strokeWidth={6} strokeLinecap="round" />
						<path d={`M -56 ${hipY - 110} L 56 ${hipY - 110} L 70 ${hipY - 20} L -70 ${hipY - 20} Z`} fill="none" stroke={OL} strokeWidth={5} strokeLinejoin="round" opacity={0.7} />
						<rect x={-shoulderX + 6} y={hipY - 16} width={(shoulderX - 6) * 2} height={22} rx={8} fill={jacket} stroke={OL} strokeWidth={5} />
					</g>
				)}
				{!skirt && outfit === 'bomber' && (
					<g>
						<path d={`M -34 ${shY + 2} L 0 ${shY + 40} L 34 ${shY + 2}`} fill={trim} stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />
						<path d={`M -40 ${shY - 2} Q 0 ${shY + 22} 40 ${shY - 2}`} fill="none" stroke="#2b2b33" strokeWidth={12} />
						<line x1={0} y1={shY + 40} x2={0} y2={hipY + 8} stroke={OL} strokeWidth={5} />
						<rect x={-shoulderX + 4} y={hipY - 18} width={(shoulderX - 4) * 2} height={26} rx={8} fill="#2b2b33" stroke={OL} strokeWidth={5} />
						<path d={`M ${-shoulderX + 6} ${hipY - 4} L ${shoulderX - 6} ${hipY - 4}`} stroke={trim} strokeWidth={5} />
						<rect x={26} y={shY + 60} width={36} height={12} rx={4} fill={trim} stroke={OL} strokeWidth={3} />
					</g>
				)}
				{!skirt && outfit === 'track' && (
					<g>
						<line x1={0} y1={shY + 10} x2={0} y2={hipY + 8} stroke={OL} strokeWidth={5} />
						<path d={`M -36 ${shY} L -20 ${shY + 30} L 20 ${shY + 30} L 36 ${shY}`} fill={jacket} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
						<path d={`M ${-shoulderX + 14} ${shY + 20} L ${-shoulderX + 14} ${hipY} M ${shoulderX - 14} ${shY + 20} L ${shoulderX - 14} ${hipY}`} stroke={trim} strokeWidth={8} />
					</g>
				)}
				{chain && <path d={`M -34 ${shY + 4} Q 0 ${shY + 64} 34 ${shY + 4}`} fill="none" stroke="#d6d9de" strokeWidth={7} strokeDasharray="8 5" />}
				{whistle && (
					<g>
						<path d={`M -30 ${shY + 2} L 0 ${shY + 90} L 30 ${shY + 2}`} fill="none" stroke={C.red} strokeWidth={5} />
						<rect x={-14} y={shY + 86} width={30} height={20} rx={8} fill="#d6d9de" stroke={OL} strokeWidth={5} />
					</g>
				)}
				{!skirt && !kid && outfit === 'jacket' && (
					<g>
						<path d={`M -30 ${shY + 2} L 0 ${shY + 46} L 30 ${shY + 2}`} fill={C.shirt} stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />
						<line x1={0} y1={shY + 50} x2={0} y2={hipY + 8} stroke={OL} strokeWidth={5} />
						{[0, 1, 2].map((i) => (
							<circle key={i} cx={-14} cy={shY + 80 + i * 48} r={6} fill={OL} />
						))}
						<rect x={28} y={shY + 70} width={40} height={30} rx={6} fill="none" stroke={OL} strokeWidth={5} />
					</g>
				)}
				{/* arms */}
				<Limb from={[-shoulderX + 8, shY + 26]} a1={-armL[0]} a2={-armL[1]} l1={kid ? 80 : 110} l2={kid ? 70 : 100} w={kid ? 32 : 40} color={skirt ?? armCol} end={handEnd} endColor={gloves} wrap={wraps} flip />
				<Limb from={[shoulderX - 8, shY + 26]} a1={armR[0]} a2={armR[1]} l1={kid ? 80 : 110} l2={kid ? 70 : 100} w={kid ? 32 : 40} color={skirt ?? armCol} end={handEnd} endColor={gloves} wrap={wraps} />
				{cane && (() => {
					const la = kid ? 80 : 110, lb = kid ? 70 : 100;
					const sx = shoulderX - 8, sy = shY + 26;
					const jx = sx + Math.sin(armR[0] * d2r) * la, jy = sy + Math.cos(armR[0] * d2r) * la;
					const hx = jx + Math.sin((armR[0] + armR[1]) * d2r) * lb, hy = jy + Math.cos((armR[0] + armR[1]) * d2r) * lb;
					const d = `M ${hx} ${hy - 30} L ${hx + 18} ${-hipY * 0 + 0}`;
					return (
						<g>
							<path d={d} stroke={OL} strokeWidth={22} strokeLinecap="round" />
							<path d={d} stroke={C.woodDark} strokeWidth={9} strokeLinecap="round" />
							<circle cx={hx} cy={hy} r={25} fill={C.skin} stroke={OL} strokeWidth={OW} />
						</g>
					);
				})()}
				{burns && (
					<g fill={C.red} opacity={0.75}>
						<ellipse cx={-shoulderX - 8} cy={shY + 110} rx={18} ry={12} />
						<ellipse cx={shoulderX + 12} cy={shY + 150} rx={14} ry={10} />
					</g>
				)}
				{/* neck + head */}
				<rect x={-22} y={headY + 100 * headS} width={44} height={shY - headY - 90 * headS} fill={skin} stroke={OL} strokeWidth={OW} />
				<g transform={`translate(0 ${headY}) rotate(${headTilt}) scale(${(kid ? 0.82 : 1) * headS})`}>
					{/* hair back (bun) */}
					{hair === 'wife' && <circle cx={0} cy={-128} r={46} fill={hairCol} stroke={OL} strokeWidth={OW} />}
					{/* ears */}
					<ellipse cx={-112} cy={6} rx={20} ry={28} fill={skin} stroke={OL} strokeWidth={OW} />
					<ellipse cx={112} cy={6} rx={20} ry={28} fill={skin} stroke={OL} strokeWidth={OW} />
					{/* head: egg shape */}
					{real ? (
						<g>
							<path d="M 0 -132 C 80 -132 110 -76 110 -6 C 110 54 90 96 54 118 C 32 132 -32 132 -54 118 C -90 96 -110 54 -110 -6 C -110 -76 -80 -132 0 -132 Z" fill={skin} stroke={OL} strokeWidth={OW} />
							<path d="M -24 112 Q 0 122 24 112" fill="none" stroke={OL} strokeWidth={3} opacity={0.3} strokeLinecap="round" />
						</g>
					) : (
						<path d="M 0 -128 C 78 -128 112 -70 112 0 C 112 82 66 128 0 128 C -66 128 -112 82 -112 0 C -112 -70 -78 -128 0 -128 Z" fill={skin} stroke={OL} strokeWidth={OW} />
					)}
					{/* hair */}
					{hair === 'guy' && <path d="M -112 -6 C -122 -96 -60 -140 8 -136 C 80 -134 122 -86 112 -10 C 96 -50 72 -70 40 -80 C 20 -60 -20 -64 -52 -82 C -74 -66 -96 -42 -112 -6 Z" fill={hairCol} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />}
					{hair === 'old' && <path d="M -112 -2 C -118 -80 -70 -128 4 -130 C 76 -128 118 -84 112 -6 C 100 -40 80 -60 50 -70 C 30 -56 -20 -60 -54 -74 C -78 -58 -98 -36 -112 -2 Z" fill={hairCol} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />}
					{hair === 'neat' && (
						<g>
							<path d="M -114 -2 C -124 -98 -62 -140 4 -138 C 74 -138 124 -98 114 -2 C 108 -40 96 -62 78 -72 C 40 -66 -10 -70 -40 -86 C -54 -64 -86 -48 -114 -2 Z" fill={hairCol} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
							<path d="M -40 -86 C -34 -104 -30 -118 -22 -130" fill="none" stroke="#5a4636" strokeWidth={5} strokeLinecap="round" />
						</g>
					)}
					{hair === 'quiff' && (
						<g>
							<path d="M -112 -10 C -116 -60 -100 -96 -70 -112 L -70 -40 C -88 -36 -104 -26 -112 -10 Z M 112 -10 C 116 -60 100 -96 70 -112 L 70 -40 C 88 -36 104 -26 112 -10 Z" fill="#8a6a4a" opacity={0.55} />
							<path d="M -82 -60 C -96 -130 -40 -196 30 -190 C 90 -186 112 -140 88 -98 C 96 -128 70 -150 40 -146 C 70 -128 84 -96 80 -62 C 40 -86 -30 -84 -82 -60 Z" fill={hairCol} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
							<path d="M -30 -150 C 0 -172 40 -172 60 -160 M -46 -112 C -10 -136 30 -134 56 -120" fill="none" stroke="#b5832e" strokeWidth={5} strokeLinecap="round" />
						</g>
					)}
					{hair === 'buzz' && <path d="M -112 -14 C -118 -92 -64 -132 0 -132 C 64 -132 118 -92 112 -14 C 96 -64 60 -92 0 -94 C -60 -92 -96 -64 -112 -14 Z" fill={hairCol} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />}
					{hair === 'wife' && <path d="M -114 20 C -126 -90 -60 -136 0 -134 C 64 -136 126 -90 114 20 C 104 -30 70 -78 0 -86 C -70 -78 -104 -30 -114 20 Z" fill={hairCol} stroke={OL} strokeWidth={OW} />}
					{hair === 'boy' && <path d="M -114 -4 C -124 -96 -64 -138 0 -136 C 64 -138 124 -96 114 -4 L 80 -40 L 50 -20 L 20 -44 L -14 -22 L -44 -44 L -76 -22 Z" fill={hairCol} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />}
					{hair === 'boss' && <path d="M -112 -10 C -116 -70 -96 -110 -60 -118 C -50 -96 -90 -70 -108 -10 Z M 112 -10 C 116 -70 96 -110 60 -118 C 50 -96 90 -70 108 -10 Z" fill={hairCol} stroke={OL} strokeWidth={OW} />}
					{/* cheeks */}
					<ellipse cx={-62} cy={34} rx={18} ry={11} fill={C.cheek} opacity={real ? 0.25 : 0.55} />
					<ellipse cx={62} cy={34} rx={18} ry={11} fill={C.cheek} opacity={real ? 0.25 : 0.55} />
					{real ? <RealBrows face={face} color={hairCol} /> : <Brows face={face} />}
					{real ? <RealEyes face={face} blink={blink} look={look} iris={eyeColor} skin={skin} /> : <Eyes face={face} blink={blink} look={look} />}
					{glasses && (
						<g fill="none" stroke={OL} strokeWidth={6}>
							<circle cx={-44} cy={-8} r={30} />
							<circle cx={44} cy={-8} r={30} />
							<line x1={-14} y1={-10} x2={14} y2={-10} />
						</g>
					)}
					{real ? <RealNose skin={skin} /> : <path d="M -4 16 Q 8 28 -6 34" stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />}
					{beard && (
						<g>
							<path d="M -92 34 C -96 92 -56 128 -22 132 L 0 150 L 22 132 C 56 128 96 92 92 34 C 70 62 40 72 0 72 C -40 72 -70 62 -92 34 Z" fill="#f4f1ea" stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
							<path d="M -46 90 q 8 14 18 4 M 28 94 q 10 10 18 -4 M -6 112 q 6 12 14 0" fill="none" stroke="#cfc8bb" strokeWidth={5} strokeLinecap="round" />
							<path d="M -50 50 Q -24 30 0 44 Q 24 30 50 50 Q 28 62 0 56 Q -28 62 -50 50 Z" fill="#f4f1ea" stroke={OL} strokeWidth={5} />
						</g>
					)}
					{nose && <ellipse cx={0} cy={22} rx={20} ry={16} fill={C.cheek} stroke={OL} strokeWidth={5} />}
					{mustache && <path d="M -46 40 Q -20 24 0 36 Q 20 24 46 40 Q 24 50 0 44 Q -24 50 -46 40 Z" fill={C.gray} stroke={OL} strokeWidth={5} />}
					{(!beard || face === 'shock' || talk > 0) && (real ? <RealMouth face={face} talk={talk} /> : <g transform={`translate(0 52) scale(${mouthS}) translate(0 -52)`}><Mouth face={face} talk={talk} /></g>)}
					{hair === 'old' && (
						<g stroke={OL} strokeWidth={4} opacity={0.5} fill="none">
							<path d="M -80 18 q 8 6 16 0" />
							<path d="M 64 18 q 8 6 16 0" />
							<path d="M -30 -84 q 30 -8 60 0" />
						</g>
					)}
					{hat === 'souwester' && (
						<g>
							<path d="M -170 -40 Q 0 -90 170 -40 Q 150 0 120 -10 Q 0 -50 -120 -10 Q -150 0 -170 -40 Z" fill={hatColor} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
							<path d="M -112 -50 C -116 -150 -50 -176 0 -176 C 50 -176 116 -150 112 -50 Q 0 -80 -112 -50 Z" fill={hatColor} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
							<path d="M -60 -150 Q 0 -165 60 -150" fill="none" stroke={OL} strokeWidth={4} opacity={0.5} />
						</g>
					)}
					{bandage && (
						<g>
							<path d="M -116 -50 C -60 -84 60 -84 116 -50 L 112 -18 C 60 -52 -60 -52 -112 -18 Z" fill={C.bandage} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
							<path d="M 70 70 l 34 -10 l 4 26 l -34 10 Z" fill={C.bandage} stroke={OL} strokeWidth={5} />
							<path d="M 76 74 l 24 18 M 100 66 l -18 26" stroke="#d8cfc0" strokeWidth={3} />
						</g>
					)}
				</g>
			</g>
		</g>
	);
	return (
		<g transform={`translate(${x} ${y}) scale(${s} ${s * (1 + breathe)})`}>
			<ellipse cx={0} cy={6} rx={kid ? 70 : 110} ry={16} fill="#000" opacity={0.13} />
			{body}
			{tone > 0 && <g opacity={tone}>{/* silhouette darkening handled by parent */}</g>}
		</g>
	);
};

// ------------------------------------------------------------------ UI pieces
export const NameTag: React.FC<{name: string; role: string; from: number; to?: number; x?: number; y?: number; avatar?: React.ReactNode}> = ({
	name,
	role,
	from,
	to = 1e9,
	x = 60,
	y = 230,
	avatar,
}) => {
	const {t} = useShot();
	if (t < from || t > to + 0.4) return null;
	const a = easeOut(prog(t, from, 0.4)) * (1 - prog(t, to, 0.35));
	const pop = 0.85 + 0.15 * easeOut(prog(t, from, 0.25));
	return (
		<g transform={`translate(${x + (1 - a) * -60} ${y}) scale(${pop})`} opacity={a}>
			<rect x={0} y={0} width={700} height={150} rx={18} fill={C.paper} stroke={OL} strokeWidth={OW} />
			<rect x={0} y={0} width={34} height={150} rx={10} fill={C.red} stroke={OL} strokeWidth={OW} />
			<clipPath id="ntclip"><circle cx={120} cy={75} r={54} /></clipPath>
			<circle cx={120} cy={75} r={54} fill={C.sky} />
			<g clipPath="url(#ntclip)"><g transform="translate(120 85)">{avatar}</g></g>
			<circle cx={120} cy={75} r={54} fill="none" stroke={OL} strokeWidth={OW} />
			<text x={200} y={70} fontFamily="Inter" fontWeight={800} fontSize={50} fill={OL}>
				{name}
			</text>
			<text x={202} y={118} fontFamily="Inter" fontWeight={600} fontSize={34} fill={C.red}>
				{role}
			</text>
		</g>
	);
};

export const Bubble: React.FC<{x: number; y: number; text: string; from: number; to?: number; w?: number; tail?: [number, number]; size?: number; color?: string}> = ({
	x,
	y,
	text,
	from,
	to = 1e9,
	w,
	tail = [-60, 110],
	size = 52,
	color = C.white,
}) => {
	const {t} = useShot();
	if (t < from || t > to + 0.25) return null;
	const a = easeOut(prog(t, from, 0.22)) * (1 - prog(t, to, 0.2));
	const ww = w ?? Math.max(260, text.length * size * 0.62 + 80);
	const h = size * 1.9;
	return (
		<g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * a})`} opacity={a}>
			<path d={`M ${-30} ${h / 2 - 6} L ${tail[0]} ${tail[1]} L ${30} ${h / 2 - 6} Z`} fill={color} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={-ww / 2} y={-h / 2} width={ww} height={h} rx={h / 2} fill={color} stroke={OL} strokeWidth={OW} />
			<rect x={-34} y={h / 2 - 14} width={68} height={16} fill={color} />
			<text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={size} fill={OL}>
				{text}
			</text>
		</g>
	);
};

export const Thought: React.FC<{x: number; y: number; r?: number; from: number; to?: number; children: React.ReactNode; tailTo: [number, number]}> = ({
	x,
	y,
	r = 230,
	from,
	to = 1e9,
	children,
	tailTo,
}) => {
	const {t} = useShot();
	if (t < from || t > to + 0.3) return null;
	const a = easeOut(prog(t, from, 0.35)) * (1 - prog(t, to, 0.25));
	const puffs = 12;
	return (
		<g opacity={a}>
			{[0.25, 0.5, 0.72].map((k, i) => (
				<circle key={i} cx={tailTo[0] + (x - tailTo[0]) * k} cy={tailTo[1] + (y + r * 0.8 - tailTo[1]) * k} r={12 + i * 10} fill={C.white} stroke={OL} strokeWidth={6} />
			))}
			<g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * a})`}>
				{Array.from({length: puffs}).map((_, i) => {
					const an = (i / puffs) * Math.PI * 2;
					return <circle key={i} cx={Math.cos(an) * r * 1.12} cy={Math.sin(an) * r * 0.78} r={r * 0.3} fill={C.white} stroke={OL} strokeWidth={OW} />;
				})}
				<ellipse cx={0} cy={0} rx={r * 1.15} ry={r * 0.82} fill={C.white} />
				<clipPath id={`th${Math.round(x)}${Math.round(y)}`}>
					<ellipse cx={0} cy={0} rx={r * 1.1} ry={r * 0.78} />
				</clipPath>
				<g clipPath={`url(#th${Math.round(x)}${Math.round(y)})`}>{children}</g>
			</g>
		</g>
	);
};

/** Caption: cream paper label with a red seal mark, centered at y = 1440. */
export const Cap: React.FC<{text: string; from: number; to?: number; big?: boolean; red?: boolean}> = ({text, from, to = 1e9, big = false, red = false}) => {
	const {t} = useShot();
	if (t < from || t > to + 0.35) return null;
	const a = easeOut(prog(t, from, 0.3)) * (1 - prog(t, to, 0.3));
	const size = Math.min(big ? 96 : 54, 760 / (text.length * 0.78));
	const w = text.length * size * 0.78 + 120;
	const h = size * 1.75;
	const bg = red ? C.red : C.paper;
	const fg = red ? C.white : OL;
	return (
		<g transform={`translate(540 1440) rotate(${-1.5 + (1 - a) * -4}) scale(${0.8 + 0.2 * a})`} opacity={a}>
			<rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={16} fill="#000" opacity={0.18} />
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={bg} stroke={OL} strokeWidth={OW} />
			<rect x={-w / 2 + 20} y={-h / 2 + 18} width={22} height={h - 36} rx={5} fill={red ? C.paper : C.red} />
			<text x={24} y={size * 0.36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} fill={fg}>
				{text}
			</text>
		</g>
	);
};

export const shake = (t: number, at: number, dur: number, amp: number) =>
	t > at && t < at + dur ? Math.sin(t * 90) * amp * (1 - (t - at) / dur) : 0;

export const pop = (t: number, at: number, d = 0.35) => {
	const x = clamp((t - at) / d);
	if (x <= 0) return 0;
	const c1 = 1.70158;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
