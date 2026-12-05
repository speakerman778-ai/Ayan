import React from 'react';
import {useCurrentFrame} from 'remotion';
import {hash} from '../../lib';

/**
 * Cut-out rig in the «dusk» style (style-guide/dusk). Units: H = 300 (head height) at s=1.
 * Ground at y=0, height 3.3H. Limbs are hinged capsules; mouth/lids/hands are swapped drawings.
 */
export const OL = '#2b1a10';
export const LW = 5.5; // props/background line
export const SKIN = '#ebb48a';
export const SKIN_SH = '#d29e76';
export const SH = 'rgba(70,35,15,0.2)';
const H = 300;
const LINE = 0.028 * H; // 8.4
const LINE2 = LINE * 0.6;

type Ease = 'io' | 'out' | 'in' | 'lin';
const EASE: Record<Ease, (x: number) => number> = {
	io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
	out: (x) => 1 - (1 - x) * (1 - x),
	in: (x) => x * x,
	lin: (x) => x,
};

/** Keyframes [time, value, easeOfSegmentEndingHere?]. */
export const kf = (t: number, keys: [number, number, Ease?][]) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [t1, v1, e = 'io'] = keys[i];
		const [t0, v0] = keys[i - 1];
		if (t <= t1) return v0 + (v1 - v0) * EASE[e]((t - t0) / Math.max(1e-6, t1 - t0));
	}
	return keys[keys.length - 1][1];
};

/** Slow hold drift, 1–3 px. */
export const drift = (t: number, seed: number, amp = 2) => Math.sin(t * 0.9 + seed * 2.1) * amp + Math.sin(t * 0.37 + seed) * amp * 0.5;

export type Mouth = 'X' | 's' | 'A' | 'O' | 'smile' | 'sad';

/** Swapped mouth shapes ~8/s while speaking [t0,t1]; returns null outside. */
export const mouthAt = (t: number, t0: number, t1: number, seed = 0): Mouth | null => {
	if (t < t0 || t > t1) return null;
	const seq: Mouth[] = ['s', 'A', 'X', 'O', 's', 'A', 's', 'X', 'A', 'O'];
	const i = Math.floor((t - t0) / 0.125 + seed);
	return seq[((i % seq.length) + seq.length) % seq.length];
};

/** Lid closure from blinks every 2.4–4 s; 5 frames @30fps: .5 1 1 .4 0. */
export const blinkLid = (t: number, seed: number) => {
	let bt = 0.6 + hash(seed + 1) * 1.4;
	let n = 0;
	while (bt + 0.2 < t && n < 200) {
		n++;
		bt += 2.4 + hash(seed * 7 + n) * 1.6;
	}
	const d = t - bt;
	if (d < 0 || d > 0.167) return 0;
	const f = Math.floor(d * 30);
	return [0.5, 1, 1, 0.4, 0][f] ?? 0;
};

export type Outfit = {
	kind: 'hoodie' | 'parka';
	top: string;
	topSh: string;
	pants: string;
	pantsSh: string;
	shoe: string;
	shoeSh: string;
	hair: string;
	hairHi: string;
	glove?: string;
};

export const ANTON_HOME: Outfit = {kind: 'hoodie', top: '#557591', topSh: '#435d75', pants: '#4a4f5c', pantsSh: '#3a3e49', shoe: '#9a4a2c', shoeSh: '#743620', hair: '#37251c', hairHi: '#6c5a52'};
export const ANTON_OUT: Outfit = {kind: 'parka', top: '#c4562e', topSh: '#9e4322', pants: '#4a4f5c', pantsSh: '#3a3e49', shoe: '#6a4a36', shoeSh: '#4f3628', hair: '#37251c', hairHi: '#6c5a52', glove: '#3d3a36'};

export type KidProps = {
	x: number;
	y: number;
	s?: number;
	id: string;
	outfit?: Outfit;
	look?: number; // pupils -1..1 (x)
	lookY?: number; // -1 up .. 1 down (default -0.3 like the reference)
	lid?: number; // 0.18 normal .. 0.5 tired .. 1 closed
	mouth?: Mouth;
	brow?: number; // 0 none, + angry, - worried
	armL?: [number, number]; // shoulder (deg, + outward/up), elbow bend
	armR?: [number, number];
	handL?: 'open' | 'fist';
	handR?: 'open' | 'fist';
	legL?: [number, number]; // hip (abs deg, + towards +x), knee bend
	legR?: [number, number];
	dir?: 1 | -1;
	lean?: number;
	headTilt?: number;
	turn?: number; // -1..1 face slide
	rootY?: number; // px lift (tiptoe/jump)
	hold?: React.ReactNode;
	holdRot?: number;
	armRBehind?: boolean;
	seed?: number;
	breathe?: boolean;
};

const seg = (x: number, y: number, ang: number, len: number) => {
	const a = (ang * Math.PI) / 180;
	return [x + Math.sin(a) * len, y + Math.cos(a) * len] as const;
};

const Capsule: React.FC<{d: string; w: number; fill: string}> = ({d, w, fill}) => (
	<>
		<path d={d} fill="none" stroke={OL} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
		<path d={d} fill="none" stroke={fill} strokeWidth={w - LINE * 2} strokeLinecap="round" strokeLinejoin="round" />
	</>
);

// head geometry (top of head yT)
const egg = (yT: number, k = 1) => {
	const w = 127.5 * k;
	return `M 0 ${yT - (k - 1) * 150} C ${w * 0.6} ${yT - (k - 1) * 150} ${w} ${yT + 60} ${w} ${yT + 150} C ${w} ${yT + 235} ${w * 0.62} ${yT + 300} 0 ${yT + 300} C ${-w * 0.62} ${yT + 300} ${-w} ${yT + 235} ${-w} ${yT + 150} C ${-w} ${yT + 60} ${-w * 0.6} ${yT - (k - 1) * 150} 0 ${yT - (k - 1) * 150} Z`;
};

export const Kid: React.FC<KidProps> = ({
	x,
	y,
	s = 1,
	id,
	outfit = ANTON_HOME,
	look = 0,
	lookY = -0.3,
	lid = 0.18,
	mouth = 'X',
	brow = 0,
	armL = [6, 14],
	armR = [6, 14],
	handL = 'open',
	handR = 'open',
	legL = [-2, 3],
	legR = [2, 3],
	dir,
	lean = 0,
	headTilt = 0,
	turn = 0,
	rootY = 0,
	hold,
	holdRot = 0,
	armRBehind = false,
	seed = 0,
	breathe = true,
}) => {
	const t = useCurrentFrame() / 30;
	const O = outfit;
	const kd = dir ?? 1;
	const bTorso = breathe ? 5.6 * Math.sin((2 * Math.PI * t) / 2.7 + seed) : 0;
	const bHead = breathe ? 5.6 * Math.sin((2 * Math.PI * (t - 0.15)) / 2.7 + seed) : 0;
	const lidNow = Math.max(lid, blinkLid(t, seed + 3));
	// legs from hip centre
	const legs = [
		{sd: -1, l: legL},
		{sd: 1, l: legR},
	].map(({sd, l}) => {
		const hx = sd * 36;
		const [kx, ky] = seg(hx, 0, l[0], 170);
		const [ax, ay] = seg(kx, ky, l[0] - l[1] * kd, 160);
		return {sd, hx, kx, ky, ax, ay, l};
	});
	const hipY = -36 - Math.max(legs[0].ay, legs[1].ay) - rootY;
	const up = hipY + 350; // design hip at -350
	const sx = 0;
	const shoulderY = -640 - bTorso * 0.4;
	const arms = [
		{sd: -1, a: armL, hand: handL},
		{sd: 1, a: armR, hand: handR},
	].map(({sd, a, hand}) => {
		const px = sd * 92;
		const [ex, ey] = seg(px, shoulderY, sd * a[0], 140);
		const [wx, wy] = seg(ex, ey, sd * (a[0] - a[1]), 130);
		return {sd, px, py: shoulderY, ex, ey, wx, wy, hand, ang: sd * (a[0] - a[1])};
	});
	const yT = -984;
	const fx = turn * 20;
	const px = look * 11;
	const py = lookY * 13;
	const nside = turn !== 0 ? Math.sign(turn) : look !== 0 ? Math.sign(look) : 1;
	const glove = O.glove ?? SKIN;
	const parka = O.kind === 'parka';

	const arm = (A: (typeof arms)[number]) => {
		const w = parka ? 92 : 81;
		return (
			<g key={A.sd}>
				<circle cx={A.ex} cy={A.ey} r={w / 2 - LINE} fill={O.top} />
				<Capsule d={`M ${A.px} ${A.py} L ${A.ex} ${A.ey}`} w={w} fill={O.top} />
				<path d={`M ${A.px + 14} ${A.py + 6} L ${A.ex + 14} ${A.ey}`} stroke={O.topSh} strokeWidth={14} strokeLinecap="round" opacity={0.8} />
				<Capsule d={`M ${A.ex} ${A.ey} L ${A.wx} ${A.wy}`} w={w - 4} fill={O.top} />
				{/* cuff in shadow tone */}
				{(() => {
					const [cx, cy] = seg(A.wx, A.wy, A.ang, -14);
					return <path d={`M ${cx} ${cy} L ${A.wx} ${A.wy}`} stroke={parka ? '#cdbfa6' : O.topSh} strokeWidth={w - LINE * 2} strokeLinecap="butt" />;
				})()}
				<g transform={`translate(${A.wx} ${A.wy}) rotate(${-A.ang})`}>
					{A.hand === 'fist' ? (
						<circle cx={0} cy={30} r={36} fill={glove} stroke={OL} strokeWidth={LINE} />
					) : (
						<>
							<path d="M -32 14 Q -38 70 0 76 Q 38 70 32 14 Q 0 0 -32 14 Z" fill={glove} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							<circle cx={-A.sd * 34} cy={24} r={15} fill={glove} stroke={OL} strokeWidth={LINE2} />
							{!O.glove && <path d={`M ${A.sd * 4} 56 L ${A.sd * 4} 76 M ${A.sd * 18} 50 L ${A.sd * 18} 70`} stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />}
						</>
					)}
				</g>
			</g>
		);
	};

	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<defs>
				<clipPath id={`kh${id}`}>
					<path d={egg(yT)} />
				</clipPath>
				<clipPath id={`kt${id}`}>
					<rect x={-100.5} y={-675} width={201} height={315} rx={24} />
				</clipPath>
				{[-1, 1].map((sd) => (
					<clipPath key={sd} id={`ke${id}${sd}`}>
						<ellipse cx={sd * 49.5} cy={yT + 162} rx={31.5} ry={36.75} />
					</clipPath>
				))}
				<filter id={`kbl${id}`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={6} />
				</filter>
			</defs>
			<ellipse cx={0} cy={4} rx={130} ry={16} fill="#000" opacity={0.25} />
			{/* legs */}
			<g transform={`translate(0 ${hipY})`}>
				{legs.map((L) => {
					const toe = dir ? dir : L.sd;
					return (
						<g key={L.sd}>
							<circle cx={L.kx} cy={L.ky} r={27} fill={O.pants} />
							<Capsule d={`M ${L.hx} 0 L ${L.kx} ${L.ky}`} w={72} fill={O.pants} />
							<path d={`M ${L.hx + 14} 0 L ${L.kx + 14} ${L.ky}`} stroke={O.pantsSh} strokeWidth={14} strokeLinecap="round" />
							{/* cargo pocket */}
							<g transform={`translate(${(L.hx + L.kx) / 2 + L.sd * 6} ${(L.ky) * 0.55}) rotate(${-L.l[0] * 0.9})`}>
								<rect x={-22} y={-24} width={44} height={60} rx={5} fill={O.pantsSh} stroke={OL} strokeWidth={LINE2} />
								<rect x={-22} y={-24} width={44} height={14} rx={4} fill={O.pants} stroke={OL} strokeWidth={LINE2} />
							</g>
							<Capsule d={`M ${L.kx} ${L.ky} L ${L.ax} ${L.ay}`} w={70} fill={O.pants} />
							<g transform={`translate(${L.ax} ${L.ay})`}>
								<path d={`M ${-toe * 40} 0 Q ${-toe * 44} -26 ${-toe * 10} -30 L ${toe * 22} -30 Q ${toe * 60} -26 ${toe * 62} 4 L ${toe * 62} 18 L ${-toe * 44} 18 Z`} fill={O.shoe} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
								<path d={`M ${-toe * 44} 18 L ${toe * 62} 18 L ${toe * 62} 30 L ${-toe * 44} 30 Z`} fill="#dcbda3" stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
							</g>
						</g>
					);
				})}
			</g>
			{/* upper body */}
			<g transform={`translate(${sx} ${up - bTorso * 0.3}) rotate(${lean} 0 -360)`}>
				{armRBehind && arm(arms[1])}
				{parka && (
					<g transform={`translate(0 ${-bHead * 0.3}) rotate(${headTilt} 0 -684)`}>
						<path d={egg(yT, 1.22)} fill="#d6c7ad" stroke={OL} strokeWidth={LINE} />
						{Array.from({length: 22}).map((_, i) => {
							const a = (i / 22) * Math.PI * 2;
							return <circle key={i} cx={Math.cos(a) * 150} cy={yT + 150 + Math.sin(a) * 178} r={20} fill="#d6c7ad" stroke={OL} strokeWidth={LINE2} />;
						})}
						<path d={egg(yT, 1.1)} fill={O.topSh} stroke={OL} strokeWidth={LINE} />
					</g>
				)}
				{/* torso */}
				<rect x={-100.5} y={-675} width={201} height={315} rx={24} fill={O.top} stroke={OL} strokeWidth={LINE} />
				<g clipPath={`url(#kt${id})`}>
					<rect x={86} y={-680} width={20} height={330} fill={O.topSh} />
					<rect x={-104} y={-393} width={210} height={36} fill={O.topSh} />
					{parka ? (
						<>
							<rect x={-104} y={-410} width={210} height={30} fill="#d6c7ad" />
							<line x1={-104} y1={-410} x2={106} y2={-410} stroke={OL} strokeWidth={LINE2} />
							<line x1={0} y1={-670} x2={0} y2={-380} stroke={OL} strokeWidth={LINE2} />
							<rect x={-7} y={-640} width={12} height={22} rx={3} fill="#e0d6c2" stroke={OL} strokeWidth={3} />
							{[-590, -500].map((yy) => (
								<path key={yy} d={`M -104 ${yy} Q 0 ${yy + 12} 106 ${yy}`} fill="none" stroke={O.topSh} strokeWidth={4} />
							))}
							<rect x={30} y={-540} width={52} height={40} rx={5} fill={O.topSh} stroke={OL} strokeWidth={LINE2} />
							<circle cx={-56} cy={-610} r={16} fill="#e6d8bc" stroke={OL} strokeWidth={3} />
							<path d="M -65 -605 L -56 -619 L -47 -605 Z" fill="#5d7a9a" />
						</>
					) : (
						<>
							<path d="M -82.5 -488 L 82.5 -488 L 82.5 -412 L -82.5 -412 Z" fill={O.topSh} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
							<path d="M -40 -470 Q -42 -440 -40 -414 M 40 -470 Q 42 -440 40 -414" fill="none" stroke={OL} strokeWidth={LINE2 * 0.8} opacity={0.5} />
							<path d="M -60 -560 Q -30 -548 -10 -560" fill="none" stroke={O.topSh} strokeWidth={4} strokeLinecap="round" />
						</>
					)}
					{/* neck crescent shadow */}
					<path d="M -67.5 -676 Q 0 -630 67.5 -676 Z" fill={parka ? '#b8a88f' : O.topSh} />
				</g>
				{!parka && (
					<g>
						<path d="M -21 -664 L -21 -574 M 21 -664 L 21 -574" stroke={OL} strokeWidth={10.5 + LINE2} strokeLinecap="round" />
						<path d="M -21 -664 L -21 -574 M 21 -664 L 21 -574" stroke="#f6e4c4" strokeWidth={10.5} strokeLinecap="round" />
						<rect x={-28} y={-580} width={14} height={18} rx={3} fill="#cdbfa6" stroke={OL} strokeWidth={LINE2} />
						<rect x={14} y={-580} width={14} height={18} rx={3} fill="#cdbfa6" stroke={OL} strokeWidth={LINE2} />
					</g>
				)}
				{/* head */}
				<g transform={`translate(0 ${-bHead * 0.3}) rotate(${headTilt} 0 -684)`}>
					{[-1, 1].map((sd) => (
						<g key={sd} transform={`translate(${-fx * 0.5} 0)`}>
							<ellipse cx={sd * 129} cy={yT + 171} rx={21} ry={33} fill={SKIN} stroke={OL} strokeWidth={LINE} />
							<path d={`M ${sd * 124} ${yT + 156} Q ${sd * 140} ${yT + 171} ${sd * 124} ${yT + 188}`} fill="none" stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />
						</g>
					))}
					<path d={egg(yT)} fill={SKIN} />
					<g clipPath={`url(#kh${id})`}>
						<path d={`M -150 ${yT + 189} Q ${fx * 0.4} ${yT + 213} 150 ${yT + 189} L 150 ${yT + 330} L -150 ${yT + 330} Z`} fill={SKIN_SH} />
						<path d={`M -90 ${yT + 296} Q 0 ${yT + 286} 90 ${yT + 296}`} fill="none" stroke={SKIN} strokeWidth={7} />
					</g>
					<path d={egg(yT)} fill="none" stroke={OL} strokeWidth={LINE} />
					{/* hair */}
					<g transform={`translate(${fx * 0.3} 0)`}>
						<path
							d={`M -133 ${yT + 160} C -136 ${yT + 50} -72 ${yT - 10} 0 ${yT - 10} C 72 ${yT - 10} 136 ${yT + 50} 133 ${yT + 160} L 112 ${yT + 112} Q 85 ${yT + 146} 58 ${yT + 114} Q 31 ${yT + 146} 4 ${yT + 114} Q -23 ${yT + 146} -50 ${yT + 114} Q -77 ${yT + 146} -104 ${yT + 114} Z`}
							fill={O.hair}
							stroke={OL}
							strokeWidth={LINE}
							strokeLinejoin="round"
						/>
						<path d={`M -96 ${yT + 44} Q -40 ${yT + 14} 18 ${yT + 18}`} fill="none" stroke={O.hairHi} strokeWidth={10.5} strokeLinecap="round" />
						<path d={`M 6 ${yT - 6} Q -4 ${yT - 44} 30 ${yT - 46} Q 44 ${yT - 44} 40 ${yT - 30} Q 34 ${yT - 36} 26 ${yT - 30} Q 22 ${yT - 18} 30 ${yT - 6} Z`} fill={O.hair} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
					</g>
					{/* face */}
					<g transform={`translate(${fx} 0)`}>
						{[-1, 1].map((sd) => {
							const lidH = 73.5 * lidNow;
							const top = yT + 162 - 36.75;
							return (
								<g key={sd}>
									<ellipse cx={sd * 49.5} cy={yT + 162} rx={31.5} ry={36.75} fill="#fbf6ee" />
									<g clipPath={`url(#ke${id}${sd})`}>
										<circle cx={sd * 49.5 + px} cy={yT + 162 + py} r={12} fill="#23170e" />
										<ellipse cx={sd * 49.5 + px - 4} cy={yT + 162 + py - 5} rx={4} ry={3} fill="#fff" />
										<rect x={sd * 49.5 - 34} y={top - 2} width={68} height={lidH + 2} fill={SKIN} />
										{lidNow > 0.25 && <rect x={sd * 49.5 - 34} y={top + lidH - 6} width={68} height={4.5} fill="#f6d3b5" />}
										{lidNow > 0.25 && <line x1={sd * 49.5 - 34} y1={top + lidH} x2={sd * 49.5 + 34} y2={top + lidH} stroke={OL} strokeWidth={LINE} />}
									</g>
									<ellipse cx={sd * 49.5} cy={yT + 162} rx={31.5} ry={36.75} fill="none" stroke={OL} strokeWidth={LINE} />
									{brow !== 0 && (
										<rect
											x={sd * 49.5 - 33}
											y={top - 30}
											width={66}
											height={14}
											rx={7}
											fill="#5a4032"
											stroke={OL}
											strokeWidth={LINE2}
											transform={`rotate(${sd * brow * 12} ${sd * 49.5} ${top - 23})`}
										/>
									)}
								</g>
							);
						})}
						<path
							d={`M ${nside * 2} ${yT + 159} Q ${nside * 16} ${yT + 178} ${nside * 13} ${yT + 189} Q ${nside * 9} ${yT + 198} ${nside * -3} ${yT + 195}`}
							fill="none"
							stroke={OL}
							strokeWidth={LINE}
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<g filter={`url(#kbl${id})`}>
							<ellipse cx={-75} cy={yT + 197} rx={27} ry={12} fill="#e8907a" opacity={0.45} />
							<ellipse cx={75} cy={yT + 197} rx={27} ry={12} fill="#e8907a" opacity={0.45} />
						</g>
						<g transform={`translate(0 ${yT + 246})`} fill="#361907" stroke={OL} strokeWidth={LINE2} strokeLinejoin="round">
							{mouth === 'X' && <path d="M -22 -2 Q 0 -8 22 -2 Q 0 6 -22 -2 Z" />}
							{mouth === 'sad' && <path d="M -22 4 Q 0 -10 22 4 Q 0 -2 -22 4 Z" />}
							{mouth === 'smile' && <path d="M -26 -6 Q 0 16 26 -6 Q 0 2 -26 -6 Z" />}
							{mouth === 's' && <path d="M -18 -6 L 18 -6 Q 14 10 0 10 Q -14 10 -18 -6 Z" />}
							{mouth === 'A' && (
								<>
									<path d="M -24 -10 L 24 -10 Q 22 22 0 24 Q -22 22 -24 -10 Z" />
									<path d="M -12 16 Q 0 8 12 16 Q 0 24 -12 16 Z" fill="#c4614f" stroke="none" />
								</>
							)}
							{mouth === 'O' && <ellipse cx={0} cy={2} rx={10} ry={13} />}
						</g>
					</g>
				</g>
				{!armRBehind && arm(arms[1])}
				{arm(arms[0])}
				{hold && <g transform={`translate(${arms[1].wx} ${arms[1].wy}) rotate(${holdRot})`}>{hold}</g>}
			</g>
		</g>
	);
};
