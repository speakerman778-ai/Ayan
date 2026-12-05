import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {CondFont, COND, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, LW, OL, Outfit, drift, kf} from '../antarctica/KidRig';
import {KidSide} from '../antarctica/KidSide';
import {PhoneProp} from '../zamelo/Cast';
import {kidHand, reachArm} from '../okno/rig';
import {Below, Burst, FLOOR, MAX, Pipes, Room, SLAB, Socket, WATER, WATER_HI, WaterLayer} from './Trial';
import PHRASES from './phrases.json';

export const POTOP_SECONDS = 57.8;

type P2 = [number, number];
const L = (k: number, a: number, b: number) => a + (b - a) * k;
const LA = (k: number, a: P2, b: P2): P2 => [L(k, a[0], b[0]), L(k, a[1], b[1])];
const K = (t: number, t0: number, t1: number, e: 'io' | 'out' | 'in' | 'lin' = 'io') => kf(t, [[t0, 0], [t1, 1, e]]);
const cam = (z: number, cx: number, cy: number) => `translate(540 960) scale(${z}) translate(${-cx} ${-cy})`;
/** Arm angles moving the hand along a straight line from its rest pose to (tx,ty). */
const reachTo = (P: KidProps, side: -1 | 1, k: number, rest: P2, tx: number, ty: number): P2 => {
	if (k <= 0) return rest;
	const h0 = kidHand({...P, armL: rest, armR: rest}, side);
	const [a, b] = reachArm(P, side, L(k, h0[0], tx), L(k, h0[1], ty));
	// other IK branch: elbow bends down/outward instead of across the face
	const off = a - side * 0; // a = aim*side + off  →  mirror the offset around the aim line
	void off;
	return [a - 2 * elbowOff(b), -b];
};
/** Shoulder offset that belongs to a given elbow bend (law of cosines, L1 132, L2 160). */
const elbowOff = (bend: number) => {
	const L1 = 132;
	const L2 = 160;
	const kAng = ((180 - bend) * Math.PI) / 180;
	const d = Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(kAng));
	return (Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) * 180) / Math.PI;
};
/** World y of the flat sets is shown 300 px higher. */
const DY = 300;

const GRANNY: Outfit = {
	kind: 'sweater',
	top: '#8a5a7a',
	topSh: '#6e4862',
	pants: '#5a4a44',
	pantsSh: '#463a35',
	shoe: '#6a4a36',
	shoeSh: '#4f3628',
	hair: '#c8c2bc',
	hairHi: '#e8e2dc',
};

/* ------------------------------------------------------------------ */
/* props                                                              */
/* ------------------------------------------------------------------ */

const Mop: React.FC = () => (
	<g>
		<line x1={0} y1={-170} x2={0} y2={400} stroke={OL} strokeWidth={26} strokeLinecap="round" />
		<line x1={0} y1={-170} x2={0} y2={400} stroke="#c98c55" strokeWidth={14} strokeLinecap="round" />
		<path d="M -90 400 L 90 400 L 110 470 L -110 470 Z" fill="#e8e0d0" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		{[-80, -40, 0, 40, 80].map((x) => (
			<line key={x} x1={x} y1={410} x2={x * 1.1} y2={462} stroke="#b8ae9c" strokeWidth={6} />
		))}
	</g>
);

/** Phone call / chat card at the top. */
const PhoneCard: React.FC<{k: number; t: number; title: string; sub: string; icon: 'call' | 'msg'; y?: number}> = ({k, t, title, sub, icon, y = 400}) => {
	if (k <= 0) return null;
	const sc = 0.8 + 0.2 * k;
	return (
		<g transform={`translate(540 ${y}) scale(${sc})`} opacity={k}>
			<rect x={-420} y={-110 + 12} width={840} height={220} rx={44} fill="#090705" opacity={0.45} />
			<rect x={-420} y={-110} width={840} height={220} rx={44} fill="#f3ede2" stroke={OL} strokeWidth={6} />
			<circle cx={-310} cy={0} r={70} fill={icon === 'call' ? '#5f9e55' : '#4a7ab0'} stroke={OL} strokeWidth={5} />
			{icon === 'call' ? (
				<path
					d="M -340 -30 Q -345 -45 -330 -48 L -318 -42 Q -310 -36 -316 -24 L -322 -16 Q -312 6 -294 18 L -286 12 Q -276 6 -268 14 L -262 26 Q -262 40 -276 40 Q -310 36 -334 8 Q -342 -10 -340 -30 Z"
					fill="#f3ede2"
					transform={`rotate(${Math.sin(t * 30) * 8} -305 0)`}
				/>
			) : (
				<path d="M -350 -30 L -270 -30 L -270 22 L -300 22 L -320 42 L -320 22 L -350 22 Z" fill="#f3ede2" />
			)}
			{icon === 'call' &&
				[0, 1].map((i) => {
					const ph = (t * 1.2 + i * 0.5) % 1;
					return <circle key={i} cx={-310} cy={0} r={70 + ph * 40} fill="none" stroke="#5f9e55" strokeWidth={5} opacity={1 - ph} />;
				})}
			<text x={-210} y={-12} fontFamily={COND} fontWeight={700} fontSize={64} fill="#2a1d16">
				{title}
			</text>
			<text x={-210} y={60} fontFamily={COND} fontWeight={700} fontSize={44} fill="#8a7f76">
				{sub}
			</text>
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* sets                                                               */
/* ------------------------------------------------------------------ */

/** Hallway: striped wallpaper, coat hooks, a front door (hinge on the right, opens by `open`), optional doorway into the flooded room on the left. */
const Hall: React.FC<{t: number; level: number; open?: number; doorway?: boolean; spark?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({
	t,
	level,
	open = 0,
	doorway,
	spark = 0,
	children,
	front,
}) => (
	<g>
		<rect x={0} y={0} width={1080} height={FLOOR} fill="#b59a74" />
		{Array.from({length: 14}, (_, i) => (
			<line key={i} x1={i * 80} x2={i * 80} y1={260} y2={FLOOR} stroke="#a3875f" strokeWidth={10} />
		))}
		<rect x={0} y={0} width={1080} height={240} fill="#3a2a22" />
		<rect x={0} y={240} width={1080} height={22} fill="#4c3a2e" stroke={OL} strokeWidth={LW} />
		<rect x={0} y={FLOOR - 200} width={1080} height={22} fill="#7a5a3c" stroke={OL} strokeWidth={LW} />
		{doorway && (
			<g>
				{/* flooded living room through the doorway */}
				<rect x={40} y={700} width={300} height={940} fill="#2c2420" stroke={OL} strokeWidth={LW} />
				<rect x={70} y={760} width={120} height={160} fill="#3e5872" stroke={OL} strokeWidth={4} />
				<line x1={130} y1={760} x2={130} y2={920} stroke={OL} strokeWidth={4} />
				{/* sofa */}
				<rect x={150} y={1360} width={190} height={140} rx={20} fill="#6a4a5a" stroke={OL} strokeWidth={4} />
				{/* floor lamp fallen into the water, cable */}
				<line x1={90} y1={1520} x2={230} y2={1420} stroke="#8a8a86" strokeWidth={10} />
				<path d="M 210 1400 L 260 1380 L 270 1440 L 230 1450 Z" fill="#e7c06a" stroke={OL} strokeWidth={4} />
				<rect x={40} y={FLOOR - level - 40} width={300} height={level + 40} fill={WATER} opacity={0.85} />
				<path d={`M 40 ${FLOOR - level - 40} L 340 ${FLOOR - level - 40}`} stroke={WATER_HI} strokeWidth={5} />
				{Array.from({length: 7}, (_, i) => {
					const a = (i / 7) * Math.PI * 2 + t * 9;
					const r = 26 + 30 * ((t * 6 + i * 0.41) % 1);
					return (
						<line
							key={i}
							x1={150 + Math.cos(a) * 12}
							y1={FLOOR - level - 42 + Math.sin(a) * 12}
							x2={150 + Math.cos(a) * r}
							y2={FLOOR - level - 42 + Math.sin(a) * r}
							stroke="#ffe27a"
							strokeWidth={5}
							strokeLinecap="round"
							opacity={spark * (0.3 + 0.7 * Math.abs(Math.sin(t * 27 + i)))}
						/>
					);
				})}
				<circle cx={150} cy={FLOOR - level - 42} r={70} fill="#ffe9a0" opacity={spark * (0.15 + 0.1 * Math.sin(t * 37))} />
				{/* door frame */}
				<rect x={28} y={688} width={324} height={16} fill="#7a5a3c" stroke={OL} strokeWidth={4} />
			</g>
		)}
		{/* coat hooks with jacket and umbrella */}
		<rect x={400} y={620} width={240} height={20} fill="#9c6338" stroke={OL} strokeWidth={LW} />
		<path d="M 430 640 L 410 900 L 550 900 L 530 640 Z" fill="#c4562e" stroke={OL} strokeWidth={LW} />
		<path d="M 470 640 L 470 900" stroke="#9e4322" strokeWidth={5} />
		<path d="M 590 640 L 590 860 Q 590 880 572 878" fill="none" stroke="#3d4a66" strokeWidth={12} strokeLinecap="round" />
		{/* the front door: opening reveals the dark stairwell, panel hinged on the right edge */}
		<g transform="translate(720 760)">
			<rect x={0} y={0} width={280} height={880} fill="#1d1612" stroke={OL} strokeWidth={LW} />
			<rect x={40} y={200} width={160} height={60} fill="#e7c06a" opacity={0.25 * open} />
			<g transform={`scale(${1 - 0.72 * open} 1)`}>
				<rect x={0} y={0} width={280} height={880} fill="#6b4a32" stroke={OL} strokeWidth={LW} />
				<rect x={36} y={60} width={208} height={320} fill="#5a3c28" stroke={OL} strokeWidth={4} />
				<rect x={36} y={460} width={208} height={340} fill="#5a3c28" stroke={OL} strokeWidth={4} />
				<circle cx={140} cy={30} r={10} fill="#1d1612" stroke="#d8b04a" strokeWidth={4} />
			</g>
			{/* handle sits on the free (right) edge of the panel */}
			<rect x={236 * (1 - 0.72 * open)} y={428} width={42} height={18} rx={8} fill="#d8b04a" stroke={OL} strokeWidth={4} />
		</g>
		<path d="M 520 300 L 300 1640 L 900 1640 L 640 300 Z" fill="#ffe9a0" opacity={0.12} />
		{children}
		<WaterLayer x0={0} x1={1080} level={level} t={t} />
		{front}
		<WaterLayer x0={0} x1={1080} level={level - 10} t={t + 0.4} front />
		<g transform={`translate(${470 + Math.sin(t) * 14} ${FLOOR - level}) rotate(${Math.sin(t * 1.7) * 5})`}>
			<rect x={-60} y={-40} width={120} height={60} fill="#c98c55" stroke={OL} strokeWidth={4} />
			<line x1={-60} y1={-20} x2={60} y2={-20} stroke={OL} strokeWidth={3} />
		</g>
	</g>
);

/** Handle grip of the main valve (world coords), handle rotated by `a` degrees. */
const VALVE = {x: 156, y: 1300};
const grip = (a: number): P2 => {
	const r = (a * Math.PI) / 180;
	const px = 48;
	const py = -77;
	return [VALVE.x + px * Math.cos(r) - py * Math.sin(r), VALVE.y + px * Math.sin(r) + py * Math.cos(r)];
};

/* ------------------------------------------------------------------ */
/* scenes                                                             */
/* ------------------------------------------------------------------ */

/** 0–9.9: the pipe bursts; close-up «don't panic». */
const SceneBurst: React.FC<{t: number}> = ({t}) => {
	const burst = K(t, 2.62, 2.78, 'out');
	const level = kf(t, [[2.7, 0], [6, 58, 'lin'], [9.9, 70, 'lin']]);
	// Max: yawning and scratching his head, then flinches
	const f = K(t, 2.66, 2.92, 'out');
	const back = K(t, 2.95, 3.3, 'io'); // one step back
	const down = K(t, 4.3, 4.7); // looks down at the water
	const shake = t > 4.9 && t < 5.9 ? Math.sin((t - 4.9) * 18) * 12 * (1 - (t - 4.9)) : 0;
	const close = K(t, 5.95, 6.0, 'lin');
	const calm = K(t, 6.15, 6.6); // eyes closed, breath
	const nod = t > 6.9 && t < 7.6 ? Math.sin((t - 6.9) * Math.PI * 2 / 0.35) : 0;
	const firm = K(t, 8.0, 8.25, 'out');
	const pump = t > 8.6 && t < 9.0 ? Math.sin(((t - 8.6) / 0.4) * Math.PI) : 0;
	const scratch = t < 2.6 ? Math.sin(t * 9) * 8 : 0;
	const P: KidProps = {
		id: 'max',
		x: L(back, 800, 860),
		y: FLOOR + 6,
		s: 0.6,
		outfit: MAX,
		armL: f < 1 ? LA(f, [150 + scratch, 150], [120, 70]) : LA(firm, LA(calm, [120, 70], [20, 30]), [60, 110]),
		armR: f < 1 ? LA(f, [8, 14], [150, 40]) : LA(firm, LA(calm, [150, 40], [20, 30]), [70 + 20 * pump, 120]),
		handL: firm > 0.5 ? 'fist' : 'open',
		handR: firm > 0.5 ? 'fist' : 'open',
		legL: LA(back, [-4, 4], [-14, 8]),
		legR: back > 0 && back < 1 ? [20, 40] : LA(back, [4, 4], [16, 18]),
		look: L(down, L(f, 0.1, -0.9), 0.2) * (1 - calm) + calm * L(firm, 0, -0.9),
		lookY: L(down, L(f, -0.4, 0.1), 0.95) * (1 - calm) + calm * L(firm, 0.2, 0) + 0.4 * nod,
		lid: Math.max(t < 2.62 ? 0.5 : 0, calm * (1 - firm) * (t > 6.15 && t < 6.9 ? 1 : 0.35)),
		brow: L(f, 0, -0.8) * (1 - calm) + firm * 0.6,
		mouth: t < 2.4 ? (t > 0.6 && t < 1.8 ? 'O' : 'X') : t < 6 ? 'O' : firm > 0.5 ? 'X' : 'sad',
		turn: L(down, L(f, 0, -0.45), -0.1) * (1 - calm) + calm * L(firm, 0, -0.5),
		headTilt: (t < 2.6 ? -6 : L(f, -6, -8)) + shake + drift(t, 2, 1.5) + 4 * nod,
		lean: L(f, 0, 9) * (1 - calm),
		seed: 4,
	};
	const zoom = close > 0 ? L(K(t, 6, 9.9, 'io'), 1.85, 1.95) : L(K(t, 0, 6), 1, 1.06);
	const cx = close > 0 ? 790 : 560;
	const cy = close > 0 ? 1270 : 1260;
	return (
		<g transform={cam(zoom, cx, cy)}>
			<Room t={t} />
			<Pipes t={t} leak={burst} />
			<WaterLayer x0={0} x1={1080} level={level} t={t} />
			<Kid {...P} />
			<Burst x={420} y={1078} t={t} power={0.85 * burst} />
			<WaterLayer x0={0} x1={1080} level={level - 8} t={t + 0.4} front />
			<g transform={`translate(${250 + Math.sin(t * 0.8) * 20} ${FLOOR - level + 6}) rotate(${Math.sin(t * 2) * 6})`} opacity={K(t, 3.5, 4)}>
				<ellipse cx={0} cy={0} rx={48} ry={14} fill="#b8a48a" stroke={OL} strokeWidth={4} />
			</g>
			<Below t={t} stain={K(t, 3, 9)} />
		</g>
	);
};

/** 9.9–17.6: wades to the main valve, shuts it; «if not — call». */
const SceneValve: React.FC<{t: number}> = ({t}) => {
	const level = 70 + 3 * Math.sin(t);
	const valveA = kf(t, [[12.8, 0], [13.6, -60]]);
	const power = 0.85 * (1 - K(t, 13.0, 13.8));
	const walking = t < 11.55;
	const phase = kf(t, [[9.95, 0], [11.55, 3 * Math.PI, 'lin']]);
	const wx = 760 - (phase / Math.PI) * 143;
	// after the valve: step to the middle for «if not»
	const part2 = t >= 14.3;
	let hero: React.ReactNode;
	if (walking) {
		hero = <KidSide x={wx} y={FLOOR + 6} s={0.6} flip outfit={MAX} phase={phase} walk={1} look={0.9} lookY={-0.1} lid={0.1} headTilt={drift(t, 3, 1)} />;
	} else if (!part2) {
		const base: KidProps = {id: 'max', x: 300, y: FLOOR + 6, s: 0.6, outfit: MAX, lean: 0, seed: 4};
		const reach = K(t, 11.6, 12.3, 'out');
		const g = grip(valveA);
		const exhale = K(t, 13.8, 14.2);
		hero = (
			<Kid
				{...base}
				armL={reachTo(base, -1, reach, [10, 20], g[0], g[1])}
				handL="fist"
				armR={LA(exhale, [30, 40], [14, 20])}
				legL={[-6, 4]}
				legR={[8, 4]}
				turn={-0.6}
				look={-1}
				lookY={L(reach, 0.2, -0.3)}
				lid={exhale > 0 && exhale < 1 ? 0.6 : 0.05}
				brow={0.5 * (1 - exhale)}
				mouth={t > 12.8 && t < 13.6 ? 's' : exhale > 0 ? 'O' : 'X'}
				headTilt={drift(t, 3, 1.5) - 4 + 6 * exhale}
			/>
		);
	} else {
		// shakes head «no, don't risk», then the phone
		const sh = t < 15.9 ? Math.sin((t - 14.35) * Math.PI * 2 * 1.6) * Math.max(0, 1 - (t - 14.35) / 1.6) : 0;
		const phone = K(t, 15.85, 16.2, 'out');
		hero = (
			<Kid
				id="max"
				x={300}
				y={FLOOR + 6}
				s={0.6}
				outfit={MAX}
				armL={LA(phone, [70, 20], [10, 20])}
				handL="open"
				armR={LA(phone, [14, 20], [24, 118])}
				hold={phone > 0.3 ? <PhoneProp glow={phone} /> : undefined}
				holdRot={-8}
				legL={[-6, 4]}
				legR={[8, 4]}
				turn={sh * 0.45 + phone * 0.15}
				look={sh * 0.8 + phone * 0.3}
				lookY={L(phone, 0, 0.75)}
				lid={0.1}
				brow={-0.5}
				mouth={phone > 0.5 ? 'X' : 'sad'}
				headTilt={sh * 6 + drift(t, 5, 1.5)}
				seed={4}
			/>
		);
	}
	const z = part2 ? L(K(t, 14.3, 17.6), 1.45, 1.5) : L(K(t, 9.9, 14.3), 1.0, 1.08);
	const cx = part2 ? 380 : 470;
	const cy = part2 ? 1180 : 1250;
	return (
		<g transform={cam(z, cx, cy)}>
			<Room t={t} />
			<Pipes t={t} valve={valveA} leak={1 - K(t, 13, 13.8)} />
			<WaterLayer x0={0} x1={1080} level={level} t={t} />
			<Burst x={420} y={1078} t={t} power={power} />
			{hero}
			<WaterLayer x0={0} x1={1080} level={level - 8} t={t + 0.4} front />
			<Below t={t} stain={1} />
		</g>
	);
};

/** 17.6–25.4: water reaches the socket. */
const SceneSocket: React.FC<{t: number}> = ({t}) => {
	const level = 128 + 5 * Math.sin(t);
	const spark = K(t, 19.55, 19.7, 'out') * (t > 22 ? 1.3 : 1);
	const phase = kf(t, [[17.65, 0], [18.85, 2 * Math.PI, 'lin']]);
	const walking = t < 18.85;
	const wx = 1060 - (phase / Math.PI) * 185;
	const rec = K(t, 19.75, 19.98, 'out');
	const back = K(t, 20.0, 20.4);
	const zoom = K(t, 22.0, 24.0);
	let hero: React.ReactNode;
	if (walking) {
		hero = <KidSide x={wx} y={FLOOR + 6} s={0.74} flip outfit={MAX} phase={phase} look={0.8} lookY={0.3} lid={0.1} />;
	} else {
		hero = (
			<Kid
				id="max"
				x={L(back, 690, 770)}
				y={FLOOR + 6}
				s={0.74}
				outfit={MAX}
				armL={LA(rec, [14, 20], [70, 10])}
				armR={LA(rec, [10, 16], [30, 80])}
				handL="open"
				handR={rec > 0.5 ? 'fist' : 'open'}
				legL={back > 0 && back < 1 ? [-10, 30] : LA(back, [-4, 4], [-18, 14])}
				legR={LA(back, [6, 4], [14, 6])}
				look={-1}
				lookY={L(rec, 0.5, 0.7)}
				lid={L(rec, 0.15, 0)}
				brow={L(rec, -0.3, -0.9)}
				mouth={rec > 0.3 ? 'O' : 'X'}
				turn={L(rec, -0.4, -0.55)}
				headTilt={L(rec, 0, 6) + drift(t, 2, 1.2)}
				lean={L(rec, 0, 8)}
				seed={4}
			/>
		);
	}
	const pulse = t > 22 ? 0.5 + 0.5 * Math.sin(t * 10) : 0;
	return (
		<g>
			<g transform={cam(L(zoom, 1, 1.3), L(zoom, 540, 480), L(zoom, 1260, 1360))}>
				<Hall t={t} level={level}>
					<Socket x={250} y={FLOOR - 190} t={t} spark={spark} />
				</Hall>
				{hero}
				<Below t={t} stain={0.5} />
				{/* danger mark above the socket */}
				<g transform={`translate(250 ${FLOOR - 400}) scale(${spark > 0 ? 1 + 0.12 * pulse : 0.001})`}>
					<path d="M 0 -70 L 70 50 L -70 50 Z" fill="#fbd75e" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M 6 -34 L -12 8 L 6 8 L -6 40 L 20 -6 L 2 -6 L 14 -34 Z" fill={OL} />
				</g>
			</g>
			<rect width={1080} height={1920} fill="#fa3b2b" opacity={0.08 * pulse} />
		</g>
	);
};

/** 25.4–34.6: doorway into the flooded room — don't go in; leave through the front door. */
const SceneLeave: React.FC<{t: number}> = ({t}) => {
	const level = 110;
	const look = K(t, 25.6, 26.0);
	const stop = K(t, 29.9, 30.2, 'out');
	const sh = t > 30.1 && t < 31.5 ? Math.sin((t - 30.1) * Math.PI * 2 * 1.5) * (1 - (t - 30.1) / 1.4) : 0;
	const turnR = K(t, 31.8, 32.15);
	const reachK = K(t, 32.1, 32.55, 'out');
	const open = kf(t, [[32.65, 0], [33.5, 1]]);
	const base: KidProps = {id: 'max', x: 770, y: FLOOR + 6, s: 0.74, outfit: MAX, lean: 0, seed: 4};
	// handle: on the right edge of the door panel, swings left as it opens
	const hx = 720 + 236 * (1 - 0.72 * open) + 21;
	const hy = 760 + 437;
	const z = L(K(t, 25.4, 34.6), 1.0, 1.06);
	return (
		<g transform={cam(z, 540, 1260)}>
			<Hall
				t={t}
				level={level}
				open={open}
				doorway
				spark={1}
				front={
					<Kid
						{...base}
						armL={stop > 0 && turnR < 1 ? LA(stop, [10, 16], [80, 14]) : [10, 16]}
						handL="open"
						armR={reachTo(base, 1, reachK, [10, 16], hx, hy)}
						handR={reachK > 0.8 ? 'fist' : 'open'}
						legL={[-6, 4]}
						legR={[6, 4]}
						turn={L(turnR, L(look, 0, -0.6) + sh * 0.3, 0.55)}
						look={L(turnR, L(look, 0, -1) + sh * 0.5, 1)}
						lookY={L(turnR, 0.4, 0.2)}
						lid={0.08}
						brow={L(look, 0, -0.7)}
						mouth={stop > 0.5 && turnR < 0.5 ? 'sad' : 'X'}
						headTilt={sh * 7 + drift(t, 3, 1.5)}
					/>
				}
			/>
			<Below t={t} stain={0.6} />
		</g>
	);
};

/** Stairwell landing one floor down: the neighbour's door. */
const SceneNeighbour: React.FC<{t: number}> = ({t}) => {
	const base: KidProps = {id: 'max', x: 330, y: FLOOR + 6, s: 0.74, outfit: MAX, lean: 0, seed: 4};
	const knockPhase = t > 34.85 && t < 36.4 ? Math.max(0, Math.sin(((t - 34.85) / 0.5) * Math.PI * 2)) : 0;
	const reachK = K(t, 34.65, 34.85, 'out') * (1 - K(t, 36.4, 36.7));
	const doorX = 560;
	const open = kf(t, [[36.6, 0], [37.2, 1]]);
	const granny = K(t, 36.55, 36.75, 'out');
	const edgeX = doorX + 232 * open;
	const gBase: KidProps = {id: 'granny', x: doorX + 110, y: FLOOR + 6, s: 0.62, outfit: GRANNY, female: true, old: true, seed: 8};
	const hold = t < 37.35 ? 1 : 1 - K(t, 37.35, 37.6);
	const up = K(t, 37.3, 37.6);
	const phone = K(t, 37.95, 38.3, 'out');
	const z = L(K(t, 34.6, 40.5), 1.0, 1.06);
	return (
		<g transform={cam(z, 540, 1260)}>
			{/* stairwell wall: two-tone paint, flight of stairs up, radiator, mailboxes */}
			<rect x={0} y={0} width={1080} height={FLOOR} fill="#7a8a78" />
			<rect x={0} y={0} width={1080} height={1080} fill="#c9c0a8" />
			<line x1={0} x2={1080} y1={1080} y2={1080} stroke="#5a6a58" strokeWidth={8} />
			<rect x={0} y={0} width={1080} height={240} fill="#3a2a22" />
			<path d="M 0 1640 L 0 900 L 60 900 L 60 960 L 120 960 L 120 1020 L 180 1020 L 180 1080 L 240 1080 L 240 1640 Z" fill="#8f8a80" stroke={OL} strokeWidth={LW} />
			<line x1={20} y1={600} x2={250} y2={980} stroke="#5a4a3e" strokeWidth={14} strokeLinecap="round" />
			{/* landing lamp */}
			<rect x={480} y={300} width={120} height={50} rx={20} fill="#f2e6b8" stroke={OL} strokeWidth={4} />
			<path d="M 480 350 L 300 1640 L 800 1640 L 600 350 Z" fill="#ffe9a0" opacity={0.12} />
			{/* the number plate */}
			<rect x={640} y={660} width={90} height={60} rx={8} fill="#2b4a7a" stroke={OL} strokeWidth={4} />
			<text x={685} y={705} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={42} fill="#f3ede2">
				43
			</text>
			{/* neighbour's flat inside: ceiling stain and drips */}
			<g>
				<rect x={doorX} y={760} width={290} height={880} fill="#d8c8a0" stroke={OL} strokeWidth={LW} />
				<ellipse cx={doorX + 150} cy={770} rx={110} ry={26} fill="#a08a60" />
				{[0, 1].map((i) => {
					const ph = (t * 1.3 + i * 0.5) % 1;
					return <ellipse key={i} cx={doorX + 120 + i * 60} cy={790 + ph * 700} rx={7} ry={10} fill={WATER_HI} stroke={OL} strokeWidth={2} opacity={1 - ph} />;
				})}
				<rect x={doorX + 60} y={1560} width={170} height={60} rx={10} fill="#c9473a" stroke={OL} strokeWidth={4} />
			</g>
			{/* granny in the doorway */}
			<g opacity={granny}>
				<Kid
										{...gBase}
					headwear="kerchief"
					hat="#c4562e"
					hatSh="#9e4322"
					armL={[30, 70]}
					armR={hold > 0 ? reachTo(gBase, 1, hold, [20, 30], edgeX + 6, 1196) : LA(up, [20, 30], [40, 120])}
					handR="open"
					look={L(up, -0.8, 0)}
					lookY={L(up, 0.1, -1)}
					lid={0}
					brow={-0.7}
					mouth={up > 0.3 ? 'O' : 'X'}
					turn={L(up, -0.4, 0)}
					headTilt={L(up, 0, -10) + drift(t, 7, 1.5)}
				/>
			</g>
			{/* door panel: hinge right, opened by granny's hand on the free edge */}
			<g transform={`translate(${doorX + 290} 760) scale(${1 - 0.8 * open} 1) translate(-290 0)`}>
				<rect x={0} y={0} width={290} height={880} fill="#7a4a2e" stroke={OL} strokeWidth={LW} />
				{[0, 1, 2, 3, 4].map((i) => (
					<line key={i} x1={20} x2={270} y1={120 + i * 150} y2={120 + i * 150} stroke="#5a3420" strokeWidth={6} />
				))}
				<rect x={30} y={430} width={40} height={18} rx={8} fill="#d8b04a" stroke={OL} strokeWidth={4} />
			</g>
			{t > 36.5 && t < 36.95 && <ellipse cx={edgeX + 6} cy={1196} rx={26} ry={30} fill="#f2c8a6" stroke={OL} strokeWidth={5} />}
			<Kid
				{...base}
				armR={phone > 0 ? LA(phone, [14, 20], [24, 118]) : reachTo(base, 1, reachK, [10, 16], doorX + 30 - 80 * knockPhase, 1160 - 30 * knockPhase)}
				handR={phone > 0 ? 'open' : 'fist'}
				hold={phone > 0.3 ? <PhoneProp glow={phone} /> : undefined}
				holdRot={-8}
				armL={[12, 20]}
				legL={[-6, 4]}
				legR={[6, 4]}
				turn={phone > 0 ? 0.2 : 0.55}
				look={phone > 0 ? 0.3 : L(up, 1, 0.6)}
				lookY={phone > 0 ? 0.75 : L(up, 0.1, -0.4)}
				lid={0.1}
				brow={-0.4}
				mouth={t > 37.0 && t < 37.9 ? (Math.floor(t * 8) % 2 ? 'A' : 's') : 'X'}
				headTilt={drift(t, 3, 1.5) + (t > 37 && t < 37.9 ? 4 * Math.sin(t * 9) : 0)}
			/>
			<rect x={0} y={FLOOR} width={1080} height={700} fill="#6e655c" stroke={OL} strokeWidth={LW} />
		</g>
	);
};

/** A simple flat section for the stacked-building view. */
const FlatSlice: React.FC<{y: number; wall: string; t: number; children?: React.ReactNode; lamp?: boolean}> = ({y, wall, t, children, lamp = true}) => (
	<g transform={`translate(0 ${y})`}>
		<rect x={0} y={0} width={1080} height={600} fill={wall} />
		{Array.from({length: 9}, (_, i) => (
			<circle key={i} cx={60 + i * 120} cy={200} r={10} fill="rgba(60,30,15,0.12)" />
		))}
		<rect x={0} y={540} width={1080} height={60} fill="#9c6338" />
		{lamp && (
			<g>
				<line x1={760} y1={0} x2={760} y2={70} stroke={OL} strokeWidth={5} />
				<path d="M 710 110 Q 760 50 810 110 Z" fill="#e7c06a" stroke={OL} strokeWidth={LW} />
				<path d="M 710 110 L 600 600 L 920 600 L 810 110 Z" fill="#ffe9a0" opacity={0.1 + 0.02 * Math.sin(t * 7)} />
			</g>
		)}
		{/* riser pipe through every floor */}
		<rect x={128} y={0} width={56} height={600} fill="#8d8f8c" stroke={OL} strokeWidth={LW} />
		{children}
	</g>
);

const SlabH: React.FC<{y: number; wet?: number; t: number}> = ({y, wet = 0, t}) => (
	<g>
		<rect x={0} y={y} width={1080} height={70} fill="#6e655c" stroke={OL} strokeWidth={LW} />
		{wet > 0 &&
			[0, 1, 2].map((i) => (
				<path key={i} d={`M ${430 + i * 50} ${y} Q ${440 + i * 50} ${y + 35} ${425 + i * 50} ${y + 70}`} fill="none" stroke={WATER_HI} strokeWidth={6} opacity={wet * (0.5 + 0.5 * Math.sin(t * 4 + i))} />
			))}
	</g>
);

/** 40.5–49.6: water keeps coming — from the flat above. */
const SceneAbove: React.FC<{t: number}> = ({t}) => {
	// world: top flat 0..600, slab 600..670, Max flat 670..1270, slab, bottom flat 1340..
	const pan = kf(t, [[42.8, 0], [45.0, 1]]);
	const out = kf(t, [[46.9, 0], [48.3, 1]]);
	const z = L(out, L(pan, 1.35, 1.25), 1.05);
	const cy = L(out, L(pan, 1000, 300), 870);
	const puzzled = K(t, 40.6, 41.0);
	return (
		<g transform={cam(z, 540, cy)}>
			<rect x={-400} y={-600} width={1880} height={3200} fill="#3a3330" />
			<FlatSlice y={-670} wall="#c9bfa8" t={t} />
			<SlabH y={-70} t={t} />
			{/* top flat: nobody home, pipe burst */}
			<FlatSlice y={0} wall="#b8a6c0" t={t}>
				<rect x={600} y={330} width={300} height={210} rx={20} fill="#5a6a8a" stroke={OL} strokeWidth={LW} />
				<rect x={630} y={280} width={240} height={80} rx={20} fill="#4a5a7a" stroke={OL} strokeWidth={LW} />
				<rect x={184} y={300} width={260} height={40} fill="#8d8f8c" stroke={OL} strokeWidth={LW} />
				<rect x={340} y={80} width={160} height={120} fill="#2a2530" stroke={OL} strokeWidth={LW} />
				<line x1={420} y1={80} x2={420} y2={200} stroke={OL} strokeWidth={4} />
				<g transform="translate(0 -778)">
					<Burst x={420} y={1078} t={t} power={0.75} />
				</g>
				<rect x={0} y={480} width={1080} height={60} fill={WATER} opacity={0.85} />
				<path d={`M 0 480 L 1080 480`} stroke={WATER_HI} strokeWidth={5} />
			</FlatSlice>
			<SlabH y={600} wet={1} t={t} />
			{/* Max's flat: valve closed, dripping from the ceiling */}
			<FlatSlice y={670} wall="#9fb4b0" t={t}>
				<g transform="translate(156 300)">
					<rect x={-38} y={-34} width={76} height={68} rx={10} fill="#a98a3e" stroke={OL} strokeWidth={LW} />
					<rect x={-70} y={-92} width={140} height={30} rx={14} fill="#d24a3c" stroke={OL} strokeWidth={LW} transform="rotate(-60)" />
				</g>
				<ellipse cx={480} cy={8} rx={150} ry={30} fill="#7a8a80" opacity={0.8} />
				{[0, 1, 2, 3].map((i) => {
					const ph = (t * 1.4 + i * 0.27) % 1;
					return <ellipse key={i} cx={420 + i * 40} cy={30 + ph * 460} rx={8} ry={12} fill={WATER_HI} stroke={OL} strokeWidth={2} opacity={1 - ph * 0.7} />;
				})}
				{/* bucket catching the drips */}
				<path d="M 400 470 L 560 470 L 545 540 L 415 540 Z" fill="#7aa0b8" stroke={OL} strokeWidth={LW} />
				<Kid
					id="max"
					x={760}
					y={546}
					s={0.5}
					outfit={MAX}
					armL={LA(puzzled, [10, 16], [40, 140])}
					armR={[14, 30]}
					handL="open"
					look={-0.6}
					lookY={-1}
					lid={0.25}
					brow={-0.5}
					mouth="sad"
					turn={-0.3}
					headTilt={-8 + drift(t, 3, 2) + (puzzled > 0 ? 4 * Math.sin(t * 2) : 0)}
					seed={4}
				/>
			</FlatSlice>
			<SlabH y={1270} t={t} />
			<FlatSlice y={1340} wall="#c9bfa8" t={t} />
			{/* red pointer to the source, appears on «соседей сверху» */}
			<g opacity={K(t, 48.2, 48.5)} transform={`translate(980 ${300 + 10 * Math.sin(t * 6)})`}>
				<path d="M 0 0 L 0 520" stroke="#fa625b" strokeWidth={22} strokeLinecap="round" />
				<path d="M -50 470 L 0 560 L 50 470 Z" fill="#fa625b" />
			</g>
		</g>
	);
};

/** 49.6–57.8: mopping up; checklist. */
const SceneEnd: React.FC<{t: number}> = ({t}) => {
	const level = L(K(t, 49.6, 53), 22, 8);
	const mop = t < 51.4 ? Math.sin((t - 49.6) * Math.PI * 2 * 0.9) : 0;
	const stopK = K(t, 51.4, 51.8);
	const smile = K(t, 55.5, 55.9);
	const items = ['Перекрой вентиль', 'Подальше от розеток', 'Предупреди соседей и УК'];
	return (
		<g>
			<g transform={cam(L(K(t, 49.6, 57.8), 1.1, 1.18), 600, 1250)}>
				<Room t={t} />
				<Pipes t={t} valve={-60} leak={0} />
				<WaterLayer x0={0} x1={1080} level={level} t={t * 0.4} />
				<Kid
					id="max"
					x={760 + mop * 18}
					y={FLOOR + 6}
					s={0.6}
					outfit={MAX}
					armR={LA(stopK, [20 + mop * 12, 50], [14, 40])}
					hold={<Mop />}
					holdRot={-14 + mop * 10 + stopK * 10}
					armL={stopK > 0 ? LA(smile, [10, 16], [60, 150]) : [40 + mop * 8, 70]}
					handL={smile > 0.5 ? 'fist' : 'open'}
					legL={[-8, 6]}
					legR={[10, 6]}
					look={L(stopK, -0.4, 0)}
					lookY={L(stopK, 0.9, -0.2)}
					lid={L(smile, L(stopK, 0.2, 0.35), 0.25)}
					brow={0}
					mouth={smile > 0.3 || stopK > 0.5 ? 'smile' : 'X'}
					turn={L(stopK, -0.25, 0)}
					headTilt={drift(t, 3, 1.5) + (t > 52 && t < 52.8 ? 5 * Math.sin((t - 52) * Math.PI * 2 / 0.4) : 0)}
					lean={L(stopK, 6, 0)}
					seed={4}
				/>
				<WaterLayer x0={0} x1={1080} level={level - 4} t={t * 0.4 + 0.4} front />
				<Below t={t} stain={1} />
			</g>
			{/* checklist card */}
			<g transform="translate(540 470)" opacity={K(t, 49.8, 50.2)}>
				<rect x={-440} y={-150 + 12} width={880} height={400} rx={40} fill="#090705" opacity={0.45} />
				<rect x={-440} y={-150} width={880} height={400} rx={40} fill="#f3ede2" stroke={OL} strokeWidth={6} />
				<rect x={-440} y={-150} width={26} height={400} rx={12} fill="#d9483b" />
				{items.map((it, i) => {
					const k = K(t, [50.6, 51.9, 53.3][i], [50.6, 51.9, 53.3][i] + 0.25, 'out');
					return (
						<g key={i} opacity={k} transform={`translate(${-380 + 30 * (1 - k)} ${-60 + i * 110})`}>
							<circle cx={30} cy={-18} r={34} fill="#5f9e55" stroke={OL} strokeWidth={5} />
							<path d="M 14 -18 L 26 -4 L 48 -32" fill="none" stroke="#f3ede2" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
							<text x={90} y={2} fontFamily={COND} fontWeight={700} fontSize={60} fill="#2a1d16">
								{it}
							</text>
						</g>
					);
				})}
			</g>
		</g>
	);
};

/* ------------------------------------------------------------------ */

const CUTS = [6.0, 9.9, 17.6, 25.4, 34.6, 40.5, 49.6];
const PLATES: [number, string][] = [
	[0, '23:47'],
	[17.6, '23:49'],
	[25.4, '23:51'],
	[34.6, '23:53'],
	[40.5, '23:58'],
	[49.6, '00:40'],
];
const HOT: Record<string, string> = {
	прорвало: '#fa625b',
	трубу: '#fa625b',
	паникуй: '#fbd75e',
	вентиля: '#fbd75e',
	перекрой: '#fbd75e',
	аварийную: '#fbd75e',
	розеток: '#fa625b',
	проводов: '#fa625b',
	электроприборов: '#fa625b',
	смертельно: '#fa625b',
	затопленную: '#fa625b',
	экстренные: '#fbd75e',
	соседей: '#fbd75e',
	управляющей: '#fbd75e',
	сверху: '#fa625b',
	жизнь: '#fbd75e',
};

type W = {text: string; start: number; end: number};
const PH = PHRASES as W[][];

export const PotopFilm: React.FC = () => {
	const t = useCurrentFrame() / 30;
	let scene: React.ReactNode;
	if (t < 9.9) scene = <SceneBurst t={t} />;
	else if (t < 17.6) scene = <SceneValve t={t} />;
	else if (t < 25.4) scene = <SceneSocket t={t} />;
	else if (t < 34.6) scene = <SceneLeave t={t} />;
	else if (t < 40.5) scene = <SceneNeighbour t={t} />;
	else if (t < 49.6) scene = <SceneAbove t={t} />;
	else scene = <SceneEnd t={t} />;
	// current phrase: from its first word until the next phrase starts
	let cur: W[] = [];
	for (let i = 0; i < PH.length; i++) {
		const next = PH[i + 1]?.[0].start ?? 99;
		if (t >= PH[i][0].start - 0.15 && t < next - 0.15) cur = PH[i];
	}
	const plate = [...PLATES].reverse().find(([a]) => t >= a)![1];
	const fade = K(t, POTOP_SECONDS - 0.8, POTOP_SECONDS);
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{scene}
				<Grade />
				{CUTS.map((c) => (
					<CutFlash key={c} t={t} at={c} />
				))}
				{t < 49.6 && <DayPlate text={plate} />}
				<PhoneCard k={K(t, 16.0, 16.3, 'out') * (t < 17.6 ? 1 : 0)} t={t} title="Аварийная служба" sub="Вызов…" icon="call" />
				<PhoneCard k={K(t, 33.0, 33.3, 'out') * (t < 34.6 ? 1 : 0)} t={t} title="112" sub="Экстренный вызов…" icon="call" />
				<PhoneCard k={K(t, 38.1, 38.4, 'out') * (t < 40.5 ? 1 : 0)} t={t} title="Управляющая компания" sub="Прорыв трубы, кв. 47" icon="msg" />
				<rect width={1080} height={1920} fill="#090705" opacity={fade} />
			</svg>
			<SoftSubs words={cur} t={t} hot={HOT} />
			<Audio src={staticFile('potop/soundtrack.wav')} />
		</AbsoluteFill>
	);
};
