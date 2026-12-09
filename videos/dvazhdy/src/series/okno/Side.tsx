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

/* ---- gait ----
 * phase p: near leg contact (heel strike) at p = 0, toe-off at p = π, swing π..2π.
 * Thigh angle th = 26·cos(p): continuous, forward at contact, back at toe-off.
 * Knee: small loading bend in stance, big bend early in swing.
 * Foot: heel strike (toe up) → flat → heel up / toe push-off → hangs in swing.
 */
const TAU = Math.PI * 2;
const wrap = (p: number) => ((p % TAU) + TAU) % TAU;
export const gaitLeg = (ph: number, walk: number, crouch = 0) => {
	const q = wrap(ph);
	const th = 26 * Math.cos(q) * walk + crouch * 55;
	let bend: number;
	if (q < Math.PI) bend = 5 + 9 * Math.sin(q) * walk;
	else {
		const u = (q - Math.PI) / Math.PI;
		bend = 5 + 64 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 1.2) * walk;
	}
	bend += crouch * 95;
	const [kx, ky] = seg(0, 0, th, 140);
	const [ax, ay] = seg(kx, ky, th - bend, 130);
	// foot rotation (deg, + = heel up / toe down)
	let foot: number;
	if (q < Math.PI * 0.18) foot = -14 * (1 - q / (Math.PI * 0.18));
	else if (q < Math.PI * 0.62) foot = 0;
	else if (q < Math.PI * 1.12) foot = 30 * Math.sin(((q - Math.PI * 0.62) / (Math.PI * 0.5)) * (Math.PI / 2));
	else foot = 30 - 44 * Math.min(1, (q - Math.PI * 1.12) / (Math.PI * 0.8));
	return {kx, ky, ax, ay, foot: foot * walk};
};
const stanceX = (q: number, walk: number) => gaitLeg(q, walk).ax;
/** Body advance (local units, × s for world) that keeps the planted foot still on the ground. */
export const sideWalkX = (phase: number, walk = 1) => {
	if (walk <= 0) return 0;
	const D = stanceX(0, walk) - stanceX(Math.PI, walk);
	const n = Math.floor(phase / Math.PI);
	const q = phase - n * Math.PI;
	return n * D + stanceX(0, walk) - stanceX(q, walk);
};
const armAng = (ph: number, walk: number, ov?: [number, number]): [number, number] => {
	if (ov) return ov;
	const a = -26 * Math.cos(ph + 0.35) * walk; // lags the opposite leg a little
	return [a, 12 + 20 * Math.max(0, a / 26) * walk + 4 * walk];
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
	/** spiky gamer hair (Gosha) 0..1 = how greasy/messy */
	spiky?: number;
	/** brows -1 sad .. 1 angry/determined */
	brow?: number;
	mustache?: string;
	/** adult woman: lighter skin, lashes, small nose (like Kid female) */
	female?: boolean;
	/** hairstyle matching Kid: long (women), braids, bun */
	hairdo?: 'long' | 'braids' | 'bun';
	/** young woman (Liza): side-swept bangs + flower clip */
	young?: boolean;
	/** old man (Palych): bald top, white fringe at the back */
	old?: boolean;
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
	spiky,
	brow = 0,
	mustache,
	female = false,
	hairdo,
	young = false,
	old = false,
}) => {
	const fem = girl || female;
	const hd = hairdo ?? (female ? 'long' : girl ? 'braids' : undefined);
	const sw = -Math.sin(phase) * 8 * walk;
	const fl = sw * 1.6 - 14 * walk + Math.sin(phase * 2) * 6 * walk;
	const sk = fem ? SKIN_F : SKIN;
	const p = phase;
	// legs: near leg = phase, far leg = phase + PI
	const leg = (ph: number) => gaitLeg(ph, walk, crouch);
	const L1 = leg(p);
	const L2 = leg(p + Math.PI);
	const hipDrop = Math.max(L1.ay, L2.ay);
	const hipY = -36 - hipDrop;
	const bob = 0;
	const lean = 4 * walk + crouch * 24 + tilt + Math.sin(p * 2) * 1.2 * walk;
	// arms swing opposite to legs, elbow bends more on the forward swing
	const arm = (ph: number, ov?: [number, number]) => {
		const [a, b] = armAng(ph + Math.PI, walk, ov);
		const [ex, ey] = seg(0, -630, a, 132);
		const [wx, wy] = seg(ex, ey, a + b, 120);
		return {ex, ey, wx, wy};
	};
	const A1 = arm(p, armNear);
	const A2 = arm(p + Math.PI, armFar);
	const yT = -984;
	const hy = yT + 150; // head centre
	const legPath = (L: ReturnType<typeof leg>) => `M 0 0 L ${L.kx} ${L.ky} L ${L.ax} ${L.ay}`;
	const shoe = (L: ReturnType<typeof leg>, c: string) => (
		<g transform={`rotate(${L.foot} ${L.foot > 0 ? L.ax + 50 : L.ax - 20} ${L.ay + 34})`}>
			<path d={`M ${L.ax - 28} ${L.ay - 10} Q ${L.ax - 30} ${L.ay + 30} ${L.ax} ${L.ay + 34} L ${L.ax + 58} ${L.ay + 34} Q ${L.ax + 66} ${L.ay + 8} ${L.ax + 26} ${L.ay - 6} Z`} fill={c} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
			<path d={`M ${L.ax - 30} ${L.ay + 22} L ${L.ax + 62} ${L.ay + 22} L ${L.ax + 60} ${L.ay + 36} L ${L.ax - 24} ${L.ay + 36} Z`} fill="#efe8dc" stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
			<path d={`M ${L.ax + 8} ${L.ay - 2} l 22 8 M ${L.ax + 4} ${L.ay + 8} l 22 8`} stroke={OL} strokeWidth={LINE2 * 0.7} strokeLinecap="round" />
		</g>
	);
	const hand = (A: ReturnType<typeof arm>) => {
		const ang = (Math.atan2(A.wx - A.ex, A.wy - A.ey) * 180) / Math.PI;
		return (
			<g transform={`translate(${A.wx} ${A.wy}) rotate(${-ang})`}>
				<path d="M -26 -6 Q -30 40 -6 50 Q 22 54 28 30 Q 30 6 22 -8 Z" fill={sk} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
				<path d="M 22 4 Q 40 10 34 26" fill={sk} stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />
			</g>
		);
	};
	const lidH = 70 * lid;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
			<ellipse cx={0} cy={4} rx={110} ry={14} fill="#000" opacity={0.22} />
			<g transform={`translate(0 ${hipY + 306 + bob}) rotate(${lean} 0 -330)`}>
				{/* far arm */}
				<Limb d={`M 0 -630 L ${A2.ex} ${A2.ey} L ${A2.wx} ${A2.wy}`} w={84} fill={O.topSh} />
				{hand(A2)}
				{/* far leg */}
				<g transform={`translate(0 -306)`}>
					<Limb d={legPath(L2)} w={108} fill={O.pantsSh} />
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
				{O.kind === 'hoodie' && (
					<g>
						<path d="M -96 -690 Q -150 -650 -118 -592 Q -90 -560 -50 -600 Q -40 -660 -70 -700 Z" fill={O.topSh} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
						<path d="M 10 -470 L 92 -470 Q 100 -420 96 -380 L 24 -380 Q 4 -420 10 -470 Z" fill={O.topSh} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
						<path d="M 52 -676 q 6 50 -2 92 M 66 -674 q 8 40 2 80" stroke={O.accent ?? '#eee'} strokeWidth={6} fill="none" strokeLinecap="round" />
					</g>
				)}
				{O.kind === 'jersey' && (
					<g>
						<path d="M 40 -690 L 70 -640 L 92 -684" fill={O.accent ?? '#fff'} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
						<rect x={-6} y={-680} width={18} height={330} fill={O.accent ?? '#fff'} />
						<text x={-50} y={-470} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={90} fill={O.accent ?? '#fff'} stroke={OL} strokeWidth={4} paintOrder="stroke">{O.num ?? '10'}</text>
					</g>
				)}
				{O.kind === 'jacket' && (
					<g>
						<path d="M 40 -690 L 96 -690 L 96 -350 L 70 -350 Z" fill={O.accent ?? '#2a2a30'} stroke={OL} strokeWidth={LINE2} />
						<rect x={-100} y={-392} width={200} height={40} fill={O.topSh} />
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
					<Limb d={legPath(L1)} w={108} fill={O.pants} />
					{/* cargo pocket on the thigh */}
					<g transform={`rotate(${-Math.atan2(L1.kx, L1.ky) * 57.3} 0 0)`}>
						<rect x={-26} y={58} width={50} height={46} rx={6} fill={O.pantsSh} stroke={OL} strokeWidth={LINE2} />
						<line x1={-26} y1={70} x2={24} y2={70} stroke={OL} strokeWidth={LINE2 * 0.8} />
					</g>
					<path d={`M ${L1.kx * 0.5 + 10} ${L1.ky * 0.5} L ${L1.kx + 10} ${L1.ky - 10}`} stroke={O.pantsSh} strokeWidth={10} strokeLinecap="round" opacity={0.8} />
					{shoe(L1, O.shoe)}
				</g>
				{/* neck */}
				<rect x={-26} y={-720} width={52} height={60} fill={SKIN_SH} />
				{/* head */}
				<g transform={`rotate(${headTilt - crouch * 16 - tilt * 0.6 - Math.sin(p * 2) * 1.5 * walk} 0 -690) translate(0 -684) scale(${headS}) translate(0 684)`}>
					{hd === 'bun' && <circle cx={-118} cy={yT + 40} r={50} fill={O.hair} stroke={OL} strokeWidth={LINE} />}
					{hd === 'braids' && (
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
					{/* ear (hidden under long hair) */}
					{hd !== 'long' && (
						<>
					<path d={`M -30 ${hy + 4} C -70 ${hy - 6} -74 ${hy + 62} -30 ${hy + 58}`} fill={sk} stroke={OL} strokeWidth={LINE} />
					<path d={`M -40 ${hy + 18} q -14 12 0 26`} fill="none" stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />
						</>
					)}
					{/* hair */}
					{old ? (
						<g>
							{[[-120, 150], [-104, 80], [-60, 30], [0, 14], [56, 34]].map(([cx, cy], k) => (
								<circle key={k} cx={cx} cy={yT + cy} r={34} fill={O.hair} stroke={OL} strokeWidth={LINE} />
							))}
							<path d={`M 96 ${yT + 70} C 70 ${yT + 6} 0 ${yT - 12} -60 ${yT + 14} C -120 ${yT + 40} -142 ${yT + 120} -130 ${yT + 200} L -100 ${yT + 236} L -70 ${yT + 150} Q -46 ${yT + 128} -40 ${yT + 104} Q 20 ${yT + 116} 60 ${yT + 94} Z`} fill={O.hair} />
							<path d={`M -40 ${yT + 104} Q 20 ${yT + 116} 60 ${yT + 94} L 96 ${yT + 70}`} fill="none" stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							<path d={`M -70 ${yT + 150} L -100 ${yT + 236} L -130 ${yT + 200}`} fill="none" stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
							{[[-90, 90], [-40, 50], [20, 46]].map(([cx, cy], k) => (
								<path key={k} d={`M ${cx - 14} ${yT + cy} q 14 -14 28 0`} fill="none" stroke={O.hairHi} strokeWidth={7} strokeLinecap="round" />
							))}
						</g>
					) : hd === 'long' || hd === 'bun' ? (
						<g>
							<path
								d={hd === 'long' && young
									? `M 124 ${yT + 94} C 126 ${yT + 6} 54 ${yT - 40} -30 ${yT - 36} C -134 ${yT - 30} -188 ${yT + 60} -190 ${yT + 186} C -198 ${yT + 256} ${-214 + fl} ${yT + 326} ${-238 + fl * 1.4} ${yT + 392} Q ${-200 + fl} ${yT + 392} ${-186 + fl} ${yT + 410} Q ${-206 + fl * 1.3} ${yT + 466} ${-184 + fl * 1.3} ${yT + 506} Q ${-150 + fl} ${yT + 480} ${-128 + fl * 0.8} ${yT + 488} Q ${-118 + fl * 0.8} ${yT + 524} ${-86 + fl * 0.8} ${yT + 520} Q ${-56 + fl * 0.4} ${yT + 486} -46 ${yT + 444} C -40 ${yT + 380} -50 ${yT + 330} -58 ${yT + 300} C -38 ${yT + 252} -16 ${yT + 204} -14 ${yT + 150} Q -12 ${yT + 112} 12 ${yT + 98} Q 64 ${yT + 80} 124 ${yT + 94} Z`
									: hd === 'long'
									? `M 124 ${yT + 94} C 118 ${yT + 18} 50 ${yT - 18} -20 ${yT - 14} C -112 ${yT - 8} -156 ${yT + 80} -154 ${yT + 200} C -152 ${yT + 300} ${-150 + sw} ${yT + 400} ${-132 + sw} ${yT + 480} Q ${-100 + sw} ${yT + 502} ${-72 + sw} ${yT + 486} Q ${-50 + sw * 0.6} ${yT + 472} -42 ${yT + 440} C -36 ${yT + 380} -48 ${yT + 330} -58 ${yT + 300} C -38 ${yT + 252} -16 ${yT + 204} -14 ${yT + 150} Q -12 ${yT + 112} 12 ${yT + 98} Q 64 ${yT + 80} 124 ${yT + 94} Z`
									: `M 124 ${yT + 94} C 118 ${yT + 18} 50 ${yT - 18} -20 ${yT - 14} C -112 ${yT - 8} -154 ${yT + 80} -148 ${yT + 212} L -96 ${yT + 252} C -90 ${yT + 200} -84 ${yT + 160} -70 ${yT + 132} Q -10 ${yT + 70} 64 ${yT + 86} Q 98 ${yT + 80} 124 ${yT + 94} Z`}
								fill={O.hair}
								stroke={OL}
								strokeWidth={LINE}
								strokeLinejoin="round"
							/>
							<path d={`M -60 ${yT + 20} Q 20 ${yT - 4} 90 ${yT + 40}`} fill="none" stroke={O.hairHi} strokeWidth={10} strokeLinecap="round" />
							{hd === 'long' &&
								[0, 1, 2, 3].map((k) => (
									<path key={k} d={`M ${-24 - k * 30} ${yT + 40 + k * 6} C ${-60 - k * 26} ${yT + 160} ${-50 - k * 26 + sw * 0.3} ${yT + 300} ${-60 - k * 18 + sw * (0.4 + k * 0.15)} ${yT + 440 - Math.abs(k - 1.5) * 30}`} fill="none" stroke={k === 2 ? O.hairHi : '#5a2c16'} strokeWidth={k === 2 ? 7 : 4} strokeLinecap="round" opacity={k === 2 ? 0.8 : 0.3} />
								))}
							{young &&
								[0, 1, 2].map((k) => (
									<path key={'w' + k} d={`M ${-110 - k * 20} ${yT + 200 + k * 40} Q ${-170 - k * 10 + fl} ${yT + 300 + k * 40} ${-150 - k * 14 + fl * 1.2} ${yT + 400 + k * 30}`} fill="none" stroke={k === 1 ? O.hairHi : '#8a4420'} strokeWidth={k === 1 ? 7 : 4} strokeLinecap="round" opacity={0.6} />
								))}
							{young && (
								<g>
									<path d={`M -10 ${yT - 30} C 90 ${yT - 30} 132 ${yT + 30} 136 ${yT + 114} C 110 ${yT + 98} 80 ${yT + 92} 30 ${yT + 94} L 20 ${yT + 20} Z`} fill={O.hair} />
									<path d={`M 20 ${yT - 33} C 98 ${yT - 26} 134 ${yT + 34} 136 ${yT + 114}`} fill="none" stroke={OL} strokeWidth={LINE} strokeLinecap="round" />
									<path d={`M 136 ${yT + 114} C 110 ${yT + 98} 80 ${yT + 92} 30 ${yT + 94}`} fill="none" stroke={OL} strokeWidth={LINE} strokeLinecap="round" />
									<path d={`M 20 ${yT + 26} Q 84 ${yT + 40} 118 ${yT + 92}`} fill="none" stroke={O.hairHi} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
									<g transform={`translate(-34 ${yT + 58})`}>
										{[0, 72, 144, 216, 288].map((a) => (
											<circle key={a} cx={Math.cos((a * Math.PI) / 180) * 15} cy={Math.sin((a * Math.PI) / 180) * 15} r={13} fill="#f08aa8" stroke={OL} strokeWidth={LINE2} />
										))}
										<circle r={8} fill="#f6d36a" stroke={OL} strokeWidth={LINE2} />
									</g>
								</g>
							)}
						</g>
					) : (
						<g>
					<path
							d={`M 96 ${yT + 70} C 70 ${yT + 6} 0 ${yT - 12} -60 ${yT + 14} C -120 ${yT + 40} -142 ${yT + 120} -130 ${yT + 200} L -100 ${yT + 236} L -70 ${yT + 150} Q -46 ${yT + 128} -40 ${yT + 104} Q 20 ${yT + 120} 60 ${yT + 96} Z`}
							fill={O.hair}
							stroke={OL}
							strokeWidth={LINE}
							strokeLinejoin="round"
						/>
							{spiky === undefined && <path d={`M -60 ${yT + 30} Q 0 ${yT + 6} 60 ${yT + 30}`} fill="none" stroke={O.hairHi} strokeWidth={9} strokeLinecap="round" />}
						</g>
					)}
					{spiky !== undefined && (
						<g>
							{[
								[-112, 150, -150, 124],
								[-100, 74, -136, 40],
								[-58, 26, -82, -18],
								[-6, 10, -18, -36],
								[46, 24, 50, -14],
								[88, 62, 110, 36],
							].map(([bx, by, tx, ty], i) => (
								<path
									key={i}
									d={`M ${bx - 28} ${yT + by + 22} Q ${(bx + tx) / 2 - 12} ${yT + (by + ty) / 2} ${tx} ${yT + ty} Q ${(bx + tx) / 2 + 16} ${yT + (by + ty) / 2 + 8} ${bx + 28} ${yT + by + 20} Z`}
									fill={O.hair}
									stroke={OL}
									strokeWidth={LINE}
									strokeLinejoin="round"
									transform={`rotate(${Math.sin(i * 1.7) * 2} ${bx} ${yT + by})`}
								/>
							))}
							<path d={`M -70 ${yT + 40} Q -10 ${yT + 14} 50 ${yT + 30}`} fill="none" stroke={O.hairHi} strokeWidth={10} strokeLinecap="round" />
							{spiky > 0.3 && <path d={`M 70 ${yT + 60} q 30 40 16 86`} stroke={O.hair} strokeWidth={14} fill="none" strokeLinecap="round" />}
						</g>
					)}
					{/* eye: one oval, half hidden by the face edge */}
					<g>
						<ellipse cx={76} cy={hy + 12} rx={30} ry={42} fill="#fbf6ee" stroke={OL} strokeWidth={LINE} />
						<ellipse cx={84 + look * 7} cy={hy + 14 + lookY * 14} rx={13} ry={16} fill="#23170e" />
						<circle cx={80 + look * 7} cy={hy + 7 + lookY * 14} r={5} fill="#fff" />
						{lid > 0.02 && <path d={`M 44 ${hy - 32} L 108 ${hy - 32} L 108 ${hy - 32 + lidH} L 44 ${hy - 32 + lidH} Z`} fill={sk} />}
						{lid > 0.25 && <line x1={46} y1={hy - 32 + lidH} x2={106} y2={hy - 32 + lidH} stroke={OL} strokeWidth={LINE2} />}
						<path d={`M 44 ${hy - 46 + brow * 6} Q 76 ${hy - 62 - brow * 2} 112 ${hy - 50 + brow * 12}`} fill="none" stroke={fem ? (young ? '#8a4a26' : '#5a3420') : O.hair} strokeWidth={fem ? 9 : 13} strokeLinecap="round" />
						<path d={`M 44 ${hy - 46 + brow * 6} Q 76 ${hy - 62 - brow * 2} 112 ${hy - 50 + brow * 12}`} fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" opacity={fem ? 0 : 0.6} />
						{fem &&
							[0, 1].map((k) => <line key={k} x1={88 + k * 8} y1={hy - 20 + k * 4} x2={102 + k * 8} y2={hy - 32 + k * 4} stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />)}
					</g>
					{/* nose */}
					{fem ? (
						<path d={`M 128 ${hy + 34} q 12 8 0 16`} fill={sk} stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />
					) : (
						<path d={`M 126 ${hy + 6} Q 160 ${hy + 34} 148 ${hy + 48} Q 138 ${hy + 58} 124 ${hy + 50}`} fill={sk} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
					)}
					{mustache && <path d={`M 140 ${hy + 66} Q 118 ${hy + 58} 92 ${hy + 66} Q 70 ${hy + 84} 74 ${hy + 104} Q 96 ${hy + 86} 140 ${hy + 84} Z`} fill={mustache} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />}
					{/* cheek + mouth */}
					<ellipse cx={58} cy={hy + 58} rx={22} ry={11} fill="#e8907a" opacity={fem ? 0.8 : 0.4} />
					<g transform={`translate(104 ${hy + 96})`} fill={fem ? '#8a2f3a' : '#361907'} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round">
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
				<Limb d={`M 0 -630 L ${A1.ex} ${A1.ey} L ${A1.wx} ${A1.wy}`} w={88} fill={O.top} />
				<path d={`M ${A1.ex * 0.15} -600 L ${A1.ex} ${A1.ey}`} stroke={O.topSh} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
				{hand(A1)}
			</g>
		</g>
	);
};


/** World position of a hand (palm centre) of <Side>. which: 'near' | 'far'. */
export const sideHand = (P: SideProps, which: 'near' | 'far') => {
	const {x, y, s = 1, flip, phase = 0, walk = 1, crouch = 0, armNear, armFar, tilt = 0} = P;
	const leg = (ph: number) => gaitLeg(ph, walk, crouch).ay;
	const hipY = -36 - Math.max(leg(phase), leg(phase + Math.PI));
	const bob = 0;
	const lean = 4 * walk + crouch * 24 + tilt + Math.sin(phase * 2) * 1.2 * walk;
	const ph = which === 'near' ? phase : phase + Math.PI;
	const ov = which === 'near' ? armNear : armFar;
	const [a, b] = armAng(ph + Math.PI, walk, ov);
	const [ex, ey] = seg(0, -630, a, 132);
	const [wx, wy] = seg(ex, ey, a + b, 120);
	// rotate around (0,-330) by lean
	const r = (lean * Math.PI) / 180;
	const hx = wx;
	const hy = wy + 22 + 330;
	const rx = hx * Math.cos(r) - hy * Math.sin(r);
	const ry = hx * Math.sin(r) + hy * Math.cos(r) - 330;
	const ly = ry + hipY + 306 + bob;
	return [x + (flip ? -1 : 1) * s * rx, y + s * ly] as const;
};
