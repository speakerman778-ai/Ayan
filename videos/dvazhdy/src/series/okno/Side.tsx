import React from 'react';
import {OL, Outfit, SKIN, SKIN_F, SKIN_SH} from '../antarctica/KidRig';

/**
 * Side (profile) view of the same cut-out kid, facing +x. For walking.
 * Same units as Kid: feet at y=0, head top ≈ -984.
 * phase: walk cycle in radians (0 = contact), walk: 0 standing .. 1 full stride.
 */
const LINE = 8.4;
const LINE2 = LINE * 0.6;

const seg = (x: number, y: number, ang: number, len: number) => {
	const a = (ang * Math.PI) / 180;
	return [x + Math.sin(a) * len, y + Math.cos(a) * len] as const;
};

const Limb: React.FC<{d: string; w: number; fill: string}> = ({d, w, fill}) => (
	<>
		<path d={d} fill="none" stroke={OL} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
		<path d={d} fill="none" stroke={fill} strokeWidth={w - LINE * 2} strokeLinecap="round" strokeLinejoin="round" />
	</>
);

export type SideProps = {
	x: number;
	y: number;
	s?: number;
	flip?: boolean;
	outfit: Outfit;
	phase?: number;
	walk?: number;
	look?: number; // pupil -1 back .. 1 forward
	lookY?: number;
	lid?: number;
	mouth?: 'X' | 'smile' | 'O' | 'sad';
	headTilt?: number;
	headwear?: 'pompom' | 'bunny' | 'cap';
	/** 0 upright .. 1 crouched (sneaking) */
	crouch?: number;
	/** override arm angles [shoulder deg (+ forward), elbow bend] */
	armNear?: [number, number];
	armFar?: [number, number];
	/** extra lean (deg, + forward) */
	tilt?: number;
	/** adult: no rounder child proportions — just a hint for beard shadow etc. */
	beard?: boolean;
	hat?: string;
	hatSh?: string;
	girl?: boolean;
	headS?: number;
};

export const Side: React.FC<SideProps> = ({
	x,
	y,
	s = 1,
	flip,
	outfit: O,
	phase = 0,
	walk = 1,
	look = 0.6,
	lookY = 0,
	lid = 0.18,
	mouth = 'X',
	headTilt = 0,
	headwear,
	hat = '#d9772f',
	hatSh = '#b25e22',
	girl = false,
	headS = 1,
	crouch = 0,
	armNear,
	armFar,
	tilt = 0,
	beard = false,
}) => {
	const sk = girl ? SKIN_F : SKIN;
	const p = phase;
	// legs: near leg = phase, far leg = phase + PI
	const leg = (ph: number) => {
		const th = Math.sin(ph) * 28 * walk + crouch * 55; // + forward
		const bend = Math.max(0, Math.sin(ph - 1.2)) * 55 * walk + 4 + crouch * 95;
		const [kx, ky] = seg(0, 0, th, 140);
		const [ax, ay] = seg(kx, ky, th - bend, 130);
		return {kx, ky, ax, ay, lift: Math.max(0, Math.sin(ph - 1.2)) * 18 * walk};
	};
	const L1 = leg(p);
	const L2 = leg(p + Math.PI);
	const hipDrop = Math.max(L1.ay, L2.ay);
	const hipY = -36 - hipDrop;
	const bob = Math.cos(p * 2) * 7 * walk;
	const lean = 3 * walk + crouch * 24 + tilt;
	// arms swing opposite to legs
	const arm = (ph: number, ov?: [number, number]) => {
		const a = ov ? ov[0] : -Math.sin(ph) * 26 * walk;
		const [ex, ey] = seg(0, -630, a, 132);
		const [wx, wy] = seg(ex, ey, ov ? a + ov[1] : a + 14 + 10 * walk * Math.max(0, -Math.sin(ph)), 120);
		return {ex, ey, wx, wy};
	};
	const A1 = arm(p, armNear);
	const A2 = arm(p + Math.PI, armFar);
	const yT = -984;
	const hy = yT + 150; // head centre
	const legPath = (L: ReturnType<typeof leg>) => `M 0 0 L ${L.kx} ${L.ky} L ${L.ax} ${L.ay}`;
	const shoe = (L: ReturnType<typeof leg>, c: string) => (
		<path d={`M ${L.ax - 28} ${L.ay - 10} Q ${L.ax - 30} ${L.ay + 30} ${L.ax} ${L.ay + 34} L ${L.ax + 58} ${L.ay + 34} Q ${L.ax + 66} ${L.ay + 8} ${L.ax + 26} ${L.ay - 6} Z`} fill={c} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
	);
	const hand = (A: ReturnType<typeof arm>) => <circle cx={A.wx} cy={A.wy + 22} r={30} fill={sk} stroke={OL} strokeWidth={LINE} />;
	const lidH = 70 * lid;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
			<ellipse cx={0} cy={4} rx={110} ry={14} fill="#000" opacity={0.22} />
			<g transform={`translate(0 ${hipY + 306 + bob}) rotate(${lean} 0 -330)`}>
				{/* far arm */}
				<Limb d={`M 0 -630 L ${A2.ex} ${A2.ey} L ${A2.wx} ${A2.wy}`} w={78} fill={O.topSh} />
				{hand(A2)}
				{/* far leg */}
				<g transform={`translate(0 -306)`}>
					<Limb d={legPath(L2)} w={94} fill={O.pantsSh} />
					{shoe(L2, O.shoeSh)}
				</g>
				{/* torso */}
				<path d="M -84 -676 Q -108 -520 -98 -350 L 96 -350 Q 108 -520 88 -676 Q 0 -704 -84 -676 Z" fill={O.top} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
				<path d="M 46 -680 Q 92 -520 96 -350 L 56 -350 Q 56 -520 30 -684 Z" fill={O.topSh} opacity={0.55} />
				{O.kind === 'sweater' && (
					<g>
						<rect x={-102} y={-560} width={200} height={34} fill={O.accent ?? '#eadcbc'} />
						<path d="M -76 -543 l 14 -12 l 14 12 l 14 -12 l 14 12 l 14 -12 l 14 12 l 14 -12 l 14 12 l 14 -12 l 14 12" fill="none" stroke={O.topSh} strokeWidth={5} />
					</g>
				)}
				{O.kind === 'pajama' &&
					[
						[-40, -620],
						[20, -580],
						[-20, -500],
						[40, -450],
						[-50, -410],
					].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={9} fill={O.accent ?? '#fff'} />)}
				<rect x={-102} y={-372} width={200} height={30} rx={10} fill={O.topSh} stroke={OL} strokeWidth={LINE2} />
				{/* near leg */}
				<g transform={`translate(0 -306)`}>
					<Limb d={legPath(L1)} w={94} fill={O.pants} />
					<path d={`M ${L1.kx * 0.5 + 10} ${L1.ky * 0.5} L ${L1.kx + 10} ${L1.ky - 10}`} stroke={O.pantsSh} strokeWidth={10} strokeLinecap="round" opacity={0.8} />
					{shoe(L1, O.shoe)}
				</g>
				{/* neck */}
				<rect x={-26} y={-720} width={52} height={60} fill={SKIN_SH} />
				{/* head */}
				<g transform={`rotate(${headTilt - crouch * 16 - tilt * 0.6} 0 -690) translate(0 -684) scale(${headS}) translate(0 684)`}>
					{girl && (
						<g>
							{[0, 1, 2, 3].map((k) => (
								<ellipse key={k} cx={-96 - k * 4} cy={hy + 40 + k * 34} rx={22 - k * 1.5} ry={22} fill={k % 2 ? O.hairHi : O.hair} stroke={OL} strokeWidth={LINE2} />
							))}
							<path d={`M -112 ${hy + 176} l -24 -16 l 0 32 Z M -112 ${hy + 176} l 24 -16 l 0 32 Z`} fill="#e0607a" stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
						</g>
					)}
					{/* profile egg: back of skull round, face flatter in front */}
					<path
						d={`M -10 ${yT} C 80 ${yT} 128 ${yT + 70} 130 ${yT + 150} C 132 ${yT + 230} 96 ${yT + 300} 10 ${yT + 300} C -80 ${yT + 300} -132 ${yT + 240} -132 ${yT + 150} C -132 ${yT + 60} -90 ${yT} -10 ${yT} Z`}
						fill={sk}
						stroke={OL}
						strokeWidth={LINE}
					/>
					{beard && <path d={`M 128 ${yT + 196} Q 60 ${yT + 214} -40 ${yT + 230} Q -60 ${yT + 290} 10 ${yT + 296} C 90 ${yT + 296} 124 ${yT + 250} 128 ${yT + 196} Z`} fill={SKIN_SH} opacity={0.85} />}
					{/* ear */}
					<path d={`M -30 ${hy + 4} C -70 ${hy - 6} -74 ${hy + 62} -30 ${hy + 58}`} fill={sk} stroke={OL} strokeWidth={LINE} />
					<path d={`M -40 ${hy + 18} q -14 12 0 26`} fill="none" stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />
					{/* hair */}
					<path
						d={`M 96 ${yT + 70} C 70 ${yT + 6} 0 ${yT - 12} -60 ${yT + 14} C -120 ${yT + 40} -142 ${yT + 120} -130 ${yT + 200} L -100 ${yT + 236} L -70 ${yT + 150} Q -46 ${yT + 128} -40 ${yT + 104} Q 20 ${yT + 120} 60 ${yT + 96} Z`}
						fill={O.hair}
						stroke={OL}
						strokeWidth={LINE}
						strokeLinejoin="round"
					/>
					{/* eye: one oval, half hidden by the face edge */}
					<g>
						<ellipse cx={74} cy={hy + 12} rx={24} ry={36} fill="#fbf6ee" stroke={OL} strokeWidth={LINE} />
						<circle cx={80 + look * 6} cy={hy + 12 + lookY * 12} r={11} fill="#23170e" />
						<circle cx={77 + look * 6} cy={hy + 7 + lookY * 12} r={3.5} fill="#fff" />
						{lid > 0.02 && <path d={`M 50 ${hy - 24} L 98 ${hy - 24} L 98 ${hy - 24 + lidH} L 50 ${hy - 24 + lidH} Z`} fill={sk} />}
						{lid > 0.25 && <line x1={50} y1={hy - 24 + lidH} x2={98} y2={hy - 24 + lidH} stroke={OL} strokeWidth={LINE2} />}
						{girl &&
							[0, 1].map((k) => <line key={k} x1={88 + k * 8} y1={hy - 20 + k * 4} x2={102 + k * 8} y2={hy - 32 + k * 4} stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />)}
					</g>
					{/* nose */}
					{girl ? (
						<path d={`M 128 ${hy + 34} q 12 8 0 16`} fill={sk} stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />
					) : (
						<path d={`M 126 ${hy + 6} Q 160 ${hy + 34} 148 ${hy + 48} Q 138 ${hy + 58} 124 ${hy + 50}`} fill={sk} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
					)}
					{/* cheek + mouth */}
					<ellipse cx={58} cy={hy + 58} rx={22} ry={11} fill="#e8907a" opacity={girl ? 0.8 : 0.4} />
					<g transform={`translate(104 ${hy + 96})`} fill={girl ? '#8a2f3a' : '#361907'} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round">
						{mouth === 'X' && <path d="M -14 0 Q 0 -4 14 -2 Q 0 4 -14 0 Z" />}
						{mouth === 'smile' && <path d="M -16 -6 Q 4 14 18 -8 Q 2 2 -16 -6 Z" />}
						{mouth === 'sad' && <path d="M -14 4 Q 0 -8 14 2 Q 0 -2 -14 4 Z" />}
						{mouth === 'O' && <ellipse cx={2} cy={2} rx={8} ry={11} />}
					</g>
					{/* headwear */}
					{headwear === 'pompom' && (
						<g>
							<path d={`M -138 ${yT + 120} C -142 ${yT + 20} -60 ${yT - 34} 10 ${yT - 30} C 80 ${yT - 26} 130 ${yT + 30} 120 ${yT + 110} Z`} fill={hat} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							{[-90, -45, 0, 45].map((xx) => (
								<path key={xx} d={`M ${xx} ${yT - 18 + Math.abs(xx) * 0.3} Q ${xx * 1.08} ${yT + 40} ${xx * 1.1} ${yT + 88}`} fill="none" stroke={hatSh} strokeWidth={6} />
							))}
							<path d={`M -146 ${yT + 86} L 128 ${yT + 76} L 132 ${yT + 128} L -142 ${yT + 138} Z`} fill={hatSh} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							<circle cx={-20} cy={yT - 42} r={34} fill="#efe6d6" stroke={OL} strokeWidth={LINE} />
						</g>
					)}
					{headwear === 'cap' && (
						<g>
							<path d={`M -128 ${yT + 100} C -130 ${yT + 10} -50 ${yT - 30} 20 ${yT - 26} C 90 ${yT - 22} 126 ${yT + 30} 124 ${yT + 96} Z`} fill={hat} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							<path d={`M -134 ${yT + 84} L 128 ${yT + 80} L 130 ${yT + 116} L -132 ${yT + 120} Z`} fill={hatSh} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							<path d={`M 110 ${yT + 98} Q 190 ${yT + 100} 206 ${yT + 126} L 112 ${yT + 124} Z`} fill="#1c1e24" stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							<circle cx={60} cy={yT + 50} r={16} fill="#d9b44a" stroke={OL} strokeWidth={LINE2} />
						</g>
					)}
					{headwear === 'bunny' && (
						<g>
							{[-1, 1].map((k) => (
								<g key={k} transform={`rotate(${-18 + k * 10} ${-20 + k * 30} ${yT + 10})`}>
									<ellipse cx={-20 + k * 30} cy={yT - 90} rx={28} ry={96} fill={hat} stroke={OL} strokeWidth={LINE} />
									<ellipse cx={-20 + k * 30} cy={yT - 84} rx={13} ry={70} fill="#f0b8c0" />
								</g>
							))}
							<path d={`M -138 ${yT + 140} C -142 ${yT + 20} -60 ${yT - 30} 10 ${yT - 26} C 80 ${yT - 22} 128 ${yT + 30} 118 ${yT + 104} L 60 ${yT + 100} L -110 ${yT + 160} Z`} fill={hat} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
						</g>
					)}
				</g>
				{/* near arm */}
				<Limb d={`M 0 -630 L ${A1.ex} ${A1.ey} L ${A1.wx} ${A1.wy}`} w={81} fill={O.top} />
				{hand(A1)}
			</g>
		</g>
	);
};


/** World position of a hand (palm centre) of <Side>. which: 'near' | 'far'. */
export const sideHand = (P: SideProps, which: 'near' | 'far') => {
	const {x, y, s = 1, flip, phase = 0, walk = 1, crouch = 0, armNear, armFar, tilt = 0} = P;
	const leg = (ph: number) => {
		const th = Math.sin(ph) * 28 * walk + crouch * 55;
		const bend = Math.max(0, Math.sin(ph - 1.2)) * 55 * walk + 4 + crouch * 95;
		const [kx, ky] = seg(0, 0, th, 140);
		const [, ay] = seg(kx, ky, th - bend, 130);
		return ay;
	};
	const hipY = -36 - Math.max(leg(phase), leg(phase + Math.PI));
	const bob = Math.cos(phase * 2) * 7 * walk;
	const lean = 3 * walk + crouch * 24 + tilt;
	const ph = which === 'near' ? phase : phase + Math.PI;
	const ov = which === 'near' ? armNear : armFar;
	const a = ov ? ov[0] : -Math.sin(ph) * 26 * walk;
	const [ex, ey] = seg(0, -630, a, 132);
	const [wx, wy] = seg(ex, ey, ov ? a + ov[1] : a + 14 + 10 * walk * Math.max(0, -Math.sin(ph)), 120);
	// rotate around (0,-330) by lean
	const r = (lean * Math.PI) / 180;
	const hx = wx;
	const hy = wy + 22 + 330;
	const rx = hx * Math.cos(r) - hy * Math.sin(r);
	const ry = hx * Math.sin(r) + hy * Math.cos(r) - 330;
	const ly = ry + hipY + 306 + bob;
	return [x + (flip ? -1 : 1) * s * rx, y + s * ly] as const;
};
