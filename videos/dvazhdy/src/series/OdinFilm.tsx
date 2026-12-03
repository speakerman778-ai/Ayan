import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ShotCtx, clamp, easeInOut, easeOut, hash} from '../lib';
import {C, Char, Glove, NameTag, OL, OW, Face, CharProps} from '../cartoon/parts';
import {KaraokeLine, Word} from '../subs/Karaoke';
import {Coach, Corridor, Friend, Gym, GUARD, Headphones, Matvey, PAL, Ropes, Vlad, VladSitting} from './Odin';
import wordsJson from '../../public/odin/words.json';
import envJson from '../../public/odin/env.json';
import warpJson from '../../public/odin/warp.json';

export const FILM_SECONDS = 88.8;
const PHRASES = (wordsJson as {phrases: Word[][]}).phrases;
const ENV = envJson as number[];
const WARP = warpJson as [number, number][]; // [voice time, staged time]
const unstaged = (S: number) => {
	const last = WARP[WARP.length - 1];
	if (S >= last[1]) return last[0] + (S - last[1]);
	let i = 1;
	while (WARP[i][1] < S) i++;
	const [a0, b0] = WARP[i - 1];
	const [a1, b1] = WARP[i];
	return a0 + ((S - b0) / (b1 - b0)) * (a1 - a0);
};
/** Shots were staged on the first take; map the current voice time onto that staging. */
const staged = (T: number) => {
	const last = WARP[WARP.length - 1];
	if (T >= last[0]) return last[1] + (T - last[0]);
	let i = 1;
	while (WARP[i][0] < T) i++;
	const [a0, b0] = WARP[i - 1];
	const [a1, b1] = WARP[i];
	return b0 + ((T - a0) / (a1 - a0)) * (b1 - b0);
};

// ================================================================== helpers
const d2r = Math.PI / 180;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ek = (t: number, a: number, b: number) => easeInOut(k(t, a, b));
type Arm = [number, number];
const mixArm = (a: Arm, b: Arm, p: number): Arm => [mix(a[0], b[0], p), mix(a[1], b[1], p)];
/** Voice loudness at time T (0..1) → mouth opening. */
const talkAt = (Tstaged: number) => {
	const i = Math.floor(unstaged(Tstaged) * 30);
	const v = ENV[i] ?? 0;
	return v < 0.12 ? 0 : clamp(v * 1.15);
};
/** Frontal walk cycle: small leg swing, arm swing and body bob. */
const walk = (t: number, rate = 9) => {
	const w = Math.sin(t * rate);
	return {legL: 3 + w * 7, legR: 3 - w * 7, armL: [12 - w * 10, -10] as Arm, armR: [12 + w * 10, -10] as Arm, bob: -Math.abs(Math.cos(t * rate)) * 10};
};
const guardBob = (t: number, ph = 0) => Math.sin(t * 6 + ph) * 6;

// preset geometry (headS .84 / bodyS 1.1 / headDrop 14)
const HEAD_Y = 565;
const headOf = (x: number, y: number, s: number): [number, number] => [x, y - HEAD_Y * s];
const handOf = (x: number, y: number, s: number, arm: Arm, side: 'L' | 'R', shoulderW = 90, bodyS = 1.1): [number, number] => {
	const legLen = 100 * bodyS;
	const hipY = -legLen * 2 - 10;
	const shY = hipY - 210 * bodyS;
	const sx = side === 'R' ? shoulderW - 8 : -shoulderW + 8;
	const sy = shY + 26;
	const a1 = side === 'R' ? arm[0] : -arm[0];
	const a2 = side === 'R' ? arm[1] : -arm[1];
	const jx = sx + Math.sin(a1 * d2r) * 110;
	const jy = sy + Math.cos(a1 * d2r) * 110;
	return [x + (jx + Math.sin((a1 + a2) * d2r) * 100) * s, y + (jy + Math.cos((a1 + a2) * d2r) * 100) * s];
};

// ================================================================== extra cast
/** Two regulars of the gym, always the same. */
const RopeGuy: React.FC<{x: number; y: number; s: number; t: number; frozen?: number}> = ({x, y, s, t, frozen = 1e9}) => {
	const tt = Math.min(t, frozen);
	const ph = (tt * 2.6) % 1;
	const hop = t < frozen ? -Math.abs(Math.sin(tt * Math.PI * 2.6)) * 16 : 0;
	const ropeY = Math.cos(ph * Math.PI * 2);
	const [lx, ly] = handOf(x, y + hop, s, [40, -60], 'L', 84, 1.06);
	const [rx, ry] = handOf(x, y + hop, s, [40, -60], 'R', 84, 1.06);
	const top = y + hop - 640 * s;
	const bottom = y + 20 * s;
	const cy = ropeY > 0 ? mix(ly, bottom, ropeY) : mix(ly, top, -ropeY);
	return (
		<g>
			<path d={`M ${lx} ${ly} Q ${x} ${cy + (cy - ly) * 0.9} ${rx} ${ry}`} fill="none" stroke={OL} strokeWidth={5} />
			<Char x={x} y={y + hop} s={s} headS={0.84} bodyS={1.06} headDrop={14} shoulderW={84} hair="buzz" hairColor="#2b211d" outfit="tank" jacket="#8a8f99" trim="#fffaf0" shorts="#3d4a66" shoes={PAL.boot} armL={[40, -60]} armR={[40, -60]} face={t < frozen ? 'determined' : 'shock'} look={t < frozen ? 0 : 0.7} blinkSeed={4.1} />
		</g>
	);
};
const BagGirl: React.FC<{x: number; y: number; s: number; t: number; frozen?: number}> = ({x, y, s, t, frozen = 1e9}) => {
	const hit = t < frozen ? Math.max(0, Math.sin(t * 7)) : 0;
	return (
		<Char x={x} y={y} s={s} headS={0.84} bodyS={1.04} headDrop={14} shoulderW={78} hair="wife" hairColor="#6b4a32" outfit="tank" jacket="#5f9e55" trim="#fffaf0" shorts="#2b2b33" shoes={PAL.boot} gloves="#e8a93a" wraps armL={GUARD.armL} armR={mixArm(GUARD.armR, [92, -4], hit)} face={t < frozen ? 'determined' : 'shock'} look={t < frozen ? 0.6 : -0.7} blinkSeed={3.3} />
	);
};

// ================================================================== props
const Notebook: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
	<g transform={`translate(${x} ${y}) rotate(${r})`}>
		<rect x={-40} y={-28} width={80} height={56} rx={6} fill="#2f5fa8" stroke={OL} strokeWidth={6} />
		<rect x={-40} y={-28} width={14} height={56} fill="#24324f" />
		<rect x={-12} y={-14} width={40} height={10} rx={3} fill="#fffaf0" />
	</g>
);
const Phone: React.FC<{x: number; y: number; flash: number}> = ({x, y, flash}) => (
	<g transform={`translate(${x} ${y - 30})`}>
		{flash > 0 && <circle r={90 * flash} fill="#fff" opacity={0.5 * flash} />}
		<rect x={-22} y={-38} width={44} height={76} rx={8} fill="#1a1a20" stroke={OL} strokeWidth={5} />
		<circle cx={0} cy={-26} r={5} fill="#9fd0e8" />
	</g>
);
const SportsBag: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -60 -40 Q 0 -120 60 -40" fill="none" stroke={OL} strokeWidth={14} />
		<path d="M -60 -40 Q 0 -120 60 -40" fill="none" stroke="#2b2b33" strokeWidth={6} />
		<rect x={-90} y={-44} width={180} height={90} rx={36} fill="#24324f" stroke={OL} strokeWidth={OW} />
		<rect x={-90} y={-8} width={180} height={14} fill={C.red} />
	</g>
);
const Capa: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
	<path d={`M ${x - 30} ${y} Q ${x} ${y + 30} ${x + 30} ${y} Q ${x} ${y + 14} ${x - 30} ${y} Z`} fill="#6f9ad0" stroke={OL} strokeWidth={5} opacity={o} />
);

// ================================================================== sets
const Street: React.FC<{t: number; sign: number; door?: number}> = ({t, sign, door = 1}) => (
	<g>
		<rect width={1080} height={1920} fill="#1d2b4f" />
		{Array.from({length: 30}).map((_, i) => (
			<circle key={i} cx={hash(i) * 1080} cy={hash(i + 9) * 420 + 40} r={2 + hash(i + 2) * 3} fill="#fff6c8" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.7 + i))} />
		))}
		<circle cx={150} cy={210} r={64} fill="#fff1c0" stroke={OL} strokeWidth={OW} />
		{/* far houses */}
		{[0, 1, 2, 3].map((i) => (
			<g key={i}>
				<rect x={-40 + i * 300} y={430 - (i % 2) * 70} width={260} height={700} fill="#2a3a63" stroke={OL} strokeWidth={5} />
				{Array.from({length: 6}).map((_, w) => (
					<rect key={w} x={-10 + i * 300 + (w % 3) * 75} y={480 - (i % 2) * 70 + Math.floor(w / 3) * 110} width={44} height={60} rx={4} fill={hash(i * 7 + w) > 0.45 ? '#ffd36a' : '#3d4f80'} stroke={OL} strokeWidth={4} />
				))}
			</g>
		))}
		{/* gym building */}
		<rect x={140} y={620} width={800} height={720} fill="#a85a40" stroke={OL} strokeWidth={OW} />
		{Array.from({length: 13}).map((_, r) =>
			Array.from({length: 7}).map((__, c) => <rect key={`${r}-${c}`} x={146 + c * 116 - (r % 2) * 58} y={630 + r * 54} width={110} height={48} rx={5} fill={hash(r * 5 + c) > 0.6 ? '#9c5139' : '#b5654a'} opacity={0.9} />),
		)}
		<rect x={140} y={620} width={800} height={720} fill="none" stroke={OL} strokeWidth={OW} />
		{/* neon sign */}
		<g transform="translate(540 730)">
			<rect x={-250} y={-70} width={500} height={130} rx={16} fill="#1a1424" stroke={OL} strokeWidth={OW} />
			{sign > 0 && <rect x={-280} y={-100} width={560} height={190} rx={40} fill="#ff6b4a" opacity={0.18 * sign} />}
			<text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={96} letterSpacing={20} fill={sign > 0 ? '#ff8a5c' : '#4a3a44'} opacity={0.35 + 0.65 * sign}>
				БОКС
			</text>
		</g>
		{/* door */}
		<rect x={420} y={960} width={240} height={380} rx={8} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		<rect x={440} y={980} width={200} height={360} fill="#fff1c0" opacity={door} />
		<path d={`M 420 1340 L 300 1600 L 780 1600 L 660 1340 Z`} fill="#fff1c0" opacity={0.18 * door} />
		<circle cx={540} cy={930} r={18} fill="#ffd36a" stroke={OL} strokeWidth={5} />
		<path d="M 540 948 L 470 1100 L 610 1100 Z" fill="#ffd36a" opacity={0.15} />
		{/* windows */}
		{[230, 760].map((x, i) => (
			<g key={i}>
				<rect x={x} y={960} width={110} height={160} rx={6} fill="#ffd36a" stroke={OL} strokeWidth={OW} opacity={0.95} />
				<line x1={x + 55} y1={960} x2={x + 55} y2={1120} stroke={OL} strokeWidth={5} />
			</g>
		))}
		{/* street lamp */}
		<rect x={930} y={760} width={22} height={600} fill="#3a3f55" stroke={OL} strokeWidth={5} />
		<path d="M 940 770 Q 940 720 880 720 L 860 720" fill="none" stroke="#3a3f55" strokeWidth={16} />
		<path d="M 820 720 L 900 720 L 890 750 L 830 750 Z" fill="#3a3f55" stroke={OL} strokeWidth={5} />
		<path d={`M 830 750 L 700 1500 L 1030 1500 L 890 750 Z`} fill="#fff1c0" opacity={0.12 + 0.02 * Math.sin(t * 7)} />
		{/* sidewalk + road */}
		<rect x={0} y={1340} width={1080} height={580} fill="#7a7f8c" stroke={OL} strokeWidth={OW} />
		{Array.from({length: 7}).map((_, i) => (
			<line key={i} x1={i * 180} y1={1340} x2={i * 180 - 140} y2={1620} stroke="#5f6370" strokeWidth={5} />
		))}
		<rect x={0} y={1620} width={1080} height={300} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
		{[0, 1, 2, 3].map((i) => (
			<rect key={i} x={((i * 300 - t * 0) % 1200) - 60} y={1760} width={160} height={18} rx={6} fill="#f2c230" />
		))}
		{/* bushes + flowers in a planter */}
		<rect x={140} y={1290} width={220} height={60} rx={10} fill={C.woodDark} stroke={OL} strokeWidth={5} />
		{[180, 240, 300].map((x, i) => (
			<circle key={i} cx={x} cy={1280 - (i % 2) * 14} r={42} fill={i % 2 ? '#7dbb6a' : '#5f9e55'} stroke={OL} strokeWidth={5} />
		))}
	</g>
);

const GymDoorWall: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#b5654a" />
		{Array.from({length: 26}).map((_, r) =>
			Array.from({length: 8}).map((__, c) => <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75 + 3} y={r * 52 + 3} width={144} height={46} rx={6} fill={hash(r * 9 + c + 3) > 0.7 ? '#a85a40' : '#bd6e52'} />),
		)}
		{/* door + light spilling in */}
		<rect x={330} y={560} width={420} height={760} rx={10} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		<rect x={352} y={580} width={376} height={740} fill="#fff1c0" />
		<path d="M 352 1320 L 200 1700 L 880 1700 L 728 1320 Z" fill="#fff1c0" opacity={0.25} />
		{/* clock */}
		<g transform="translate(880 420)">
			<circle r={70} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
			<line x1={0} y1={0} x2={0} y2={-46} stroke={OL} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 6})`} />
			<line x1={0} y1={0} x2={30} y2={0} stroke={OL} strokeWidth={7} strokeLinecap="round" />
		</g>
		{/* poster */}
		<g transform="translate(120 520) rotate(-3)">
			<rect width={170} height={230} rx={8} fill="#f2c230" stroke={OL} strokeWidth={OW} />
			<Glove x={85} y={70} ang={0} w={34} color={C.red} />
			<rect x={30} y={170} width={110} height={16} rx={6} fill={OL} />
		</g>
		{/* bench with towels and bottles */}
		<rect x={780} y={1180} width={300} height={34} rx={8} fill={C.wood} stroke={OL} strokeWidth={OW} />
		<rect x={810} y={1214} width={24} height={110} fill={C.woodDark} stroke={OL} strokeWidth={5} />
		<rect x={1020} y={1214} width={24} height={110} fill={C.woodDark} stroke={OL} strokeWidth={5} />
		<rect x={830} y={1130} width={90} height={50} rx={12} fill="#6f9ad0" stroke={OL} strokeWidth={5} />
		<rect x={950} y={1100} width={34} height={80} rx={8} fill="#7dbb6a" stroke={OL} strokeWidth={5} />
		{/* fire extinguisher */}
		<rect x={100} y={1040} width={50} height={110} rx={18} fill={C.red} stroke={OL} strokeWidth={5} />
		<rect x={150} y={1040} width={40} height={14} fill={OL} />
		{/* floor */}
		<rect x={0} y={1320} width={1080} height={600} fill="#8a6a4a" stroke={OL} strokeWidth={OW} />
		{Array.from({length: 9}).map((_, i) => (
			<line key={i} x1={i * 140 - 40} y1={1320} x2={i * 140 - 240} y2={1920} stroke="#755838" strokeWidth={6} />
		))}
		<rect x={0} y={1300} width={1080} height={24} fill="#3a3f55" />
	</g>
);

// ================================================================== overlays
const Vignette: React.FC<{a?: number}> = ({a = 0.35}) => (
	<>
		<defs>
			<radialGradient id="vig" cx="50%" cy="45%" r="75%">
				<stop offset="55%" stopColor="#000" stopOpacity={0} />
				<stop offset="100%" stopColor="#000" stopOpacity={a} />
			</radialGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#vig)" />
	</>
);
const Dark: React.FC<{a: number; cx?: number; cy?: number; r?: number}> = ({a, cx = 540, cy = 1000, r = 420}) => (
	<>
		<defs>
			<radialGradient id={`dk${cx}${cy}`} cx={cx / 1080} cy={cy / 1920} r={r / 1080} gradientUnits="objectBoundingBox">
				<stop offset="0%" stopColor="#0c0f1c" stopOpacity={0} />
				<stop offset="70%" stopColor="#0c0f1c" stopOpacity={a * 0.7} />
				<stop offset="100%" stopColor="#0c0f1c" stopOpacity={a} />
			</radialGradient>
		</defs>
		<rect width={1080} height={1920} fill={`url(#dk${cx}${cy})`} />
	</>
);

// ================================================================== shot system
type Cam = [number, number, number]; // zoom, centre x, centre y
type Out = {bg?: React.ReactNode; fg: React.ReactNode; over?: React.ReactNode};
type Shot = {a: number; b: number; c0: Cam; c1?: Cam; blur?: number; ease?: 'io' | 'out' | 'lin'; r: (t: number, T: number) => Out};

const W: Cam = [1, 540, 960];

// ---- staging constants
const GANG = {
	vlad: [700, 1500, 0.74] as const,
	f: [
		[640, 1360, 0.62],
		[800, 1400, 0.66],
		[960, 1370, 0.62],
		[520, 1350, 0.6],
		[890, 1330, 0.58],
	] as const,
	mat: [250, 1620, 0.86] as const,
};
const friendFaces: Face[] = ['laugh', 'smile', 'laugh', 'smirk', 'laugh'];
const friendArms: [Arm, Arm][] = [
	[[16, -30], [40, -90]],
	[[10, -10], [80, -110]],
	[[12, -10], [150, -40]],
	[[30, -120], [14, -20]],
	[[10, -10], [20, -40]],
];
const Gang: React.FC<{t: number; dx?: number; laugh?: boolean; order?: 'back' | 'all'}> = ({t, dx = 0, laugh = true}) => (
	<g>
		{[4, 3, 0, 2, 1].map((i) => {
			const [x, y, s] = GANG.f[i];
			const bounce = laugh ? Math.abs(Math.sin(t * 9 + i)) * 6 : 0;
			return <Friend key={i} i={i} x={x + dx} y={y - bounce} s={s} face={laugh ? friendFaces[i] : 'smirk'} armL={friendArms[i][0]} armR={friendArms[i][1]} look={-0.6} />;
		})}
	</g>
);

const SHOTS: Shot[] = [
	// ---------------- A. the corridor: humiliation (hook)
	{
		a: 0, b: 1.55, c0: [2.3, 700, 1090], c1: [2.75, 690, 1080], blur: 7, ease: 'lin',
		r: (t, T) => ({
			bg: (<><Corridor t={T} /><Gang t={T} /></>),
			fg: <Vlad x={700} y={1500} s={0.74} face={t < 0.85 ? 'smirk' : 'laugh'} look={-0.7} armL={[100, -10]} armR={[20, -40]} />,
		}),
	},
	{
		a: 1.55, b: 3.78, c0: [1.12, 560, 1180], c1: [1.2, 540, 1160],
		r: (t, T) => {
			const wk = walk(T);
			const mx = mix(150, 250, ek(t, 0, 1.6));
			return {
				fg: (
					<>
						<Corridor t={T} />
						<Gang t={T} />
						<Vlad x={700} y={1500 - Math.abs(Math.sin(T * 9)) * 6} s={0.74} face="laugh" look={-0.8} armL={[100, -10]} armR={[20, -40]} />
						<Matvey x={mx} y={1620 + (t < 1.6 ? wk.bob : 0)} s={0.86} legL={t < 1.6 ? wk.legL : -4} legR={t < 1.6 ? wk.legR : 10} armL={[8, -14]} armR={[30, -110]} look={0.4} />
						<Headphones x={mx} y={1620 + (t < 1.6 ? wk.bob : 0)} s={0.86} />
					</>
				),
				over: <NameTag name="Матвей" role="всегда один" from={1.75} to={3.55} x={50} y={130} avatar={<Matvey x={0} y={232} s={0.42} />} />,
			};
		},
	},
	{
		a: 3.78, b: 5.5, c0: [1.55, 560, 1150], c1: [1.62, 545, 1140],
		r: (t, T) => {
			const push = easeOut(k(t, 0, 0.18));
			const back = easeOut(k(t, 0.05, 0.3)) * (1 - ek(t, 0.6, 1.3));
			const fall = k(t, 0.12, 0.62);
			const [hx, hy] = handOf(410, 1560, 0.9, [30, -110], 'R');
			return {
				bg: (<><Corridor t={T} /><g transform="translate(0 40)"><Gang t={T} /></g></>),
				fg: (
					<>
						<Matvey x={410 - back * 26} y={1560} s={0.9} lean={-back * 7} face={t < 0.45 ? 'closed' : 'calm'} armL={[18, -20]} armR={[30, -110]} look={0.5} />
						<Headphones x={410 - back * 26} y={1560} s={0.9} />
						{fall < 1 ? <Notebook x={mix(hx, hx + 60, fall)} y={mix(hy, 1600, fall * fall)} r={fall * 140} /> : <Notebook x={hx + 60} y={1600} r={140} />}
						<Vlad x={700} y={1560} s={0.9} face={t < 0.5 ? 'determined' : 'laugh'} look={-0.8} armL={mixArm([20, -40], [92, -2], push * (1 - ek(t, 0.5, 0.9)))} armR={[18, -30]} />
					</>
				),
			};
		},
	},
	{
		a: 5.5, b: 7.56, c0: [2.25, 540, 1150], c1: [2.45, 540, 1140], blur: 8, ease: 'lin',
		r: (t, T) => ({
			bg: (<><Corridor t={T} /><g transform="translate(260 30)"><Gang t={T} /></g></>),
			fg: (
				<>
					<Matvey x={540} y={1720} s={1} face="calm" look={mix(-0.4, 0.5, ek(t, 0.8, 1.3))} headTilt={mix(4, -2, ek(t, 0.8, 1.3))} armL={[8, -10]} armR={[8, -10]} />
					<Headphones x={540} y={1720} s={1} />
				</>
			),
		}),
	},
	{
		a: 7.56, b: 10.42, c0: [1.25, 560, 1150], c1: [1.04, 540, 1060],
		r: (t, T) => {
			const wk = walk(T, 8);
			return {
				fg: (
					<>
						<Corridor t={T} />
						<g transform={`translate(${t * 120} 0)`}>
							<Gang t={T} />
							<Vlad x={700} y={1500 + wk.bob} s={0.74} face="laugh" look={-1} legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={wk.armR} />
						</g>
						<Matvey x={250} y={1620} s={0.86} face="calm" look={0.7} armL={[8, -14]} armR={[24, -120]} />
						<Headphones x={250} y={1620} s={0.86} />
						<Notebook x={handOf(250, 1620, 0.86, [24, -120], 'R')[0] + 10} y={handOf(250, 1620, 0.86, [24, -120], 'R')[1]} r={-10} />
					</>
				),
				over: <Vignette a={0.3} />,
			};
		},
	},
	{
		a: 10.42, b: 14.16, c0: [1.0, 540, 1000], c1: [1.38, 540, 980], ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<Gym t={T} />
					<Ropes t={T} />
					{/* two pairs of gloves hanging on the top rope */}
					<Glove x={420} y={790} ang={Math.sin(T * 1.5) * 4} w={40} color={PAL.matGlove} wrap />
					<Glove x={470} y={796} ang={Math.sin(T * 1.5 + 1) * 4} w={40} color={PAL.matGlove} wrap />
					<Glove x={620} y={796} ang={Math.sin(T * 1.5 + 2) * 4} w={40} color={PAL.vladGlove} />
					<Glove x={670} y={790} ang={Math.sin(T * 1.5 + 3) * 4} w={40} color={PAL.vladGlove} />
					{/* dust in the spotlight */}
					{Array.from({length: 26}).map((_, i) => (
						<circle key={i} cx={360 + hash(i) * 360 + Math.sin(T * 0.6 + i) * 20} cy={((hash(i + 5) * 900 + T * 30 * (0.5 + hash(i))) % 900) + 340} r={2 + hash(i + 1) * 3} fill="#fff6c8" opacity={0.6} />
					))}
				</>
			),
			over: (
				<>
					<rect width={1080} height={1920} fill="#0c0f1c" opacity={0.25} />
					<Dark a={0.92} cx={540} cy={900} r={360} />
					<path d="M 480 330 L 300 1300 L 780 1300 L 600 330 Z" fill="#fff1c0" opacity={0.12} />
				</>
			),
		}),
	},
	// ---------------- B. always with the gang
	{
		a: 14.16, b: 16.58, c0: [1.1, 540, 1120], c1: [1.18, 540, 1150], ease: 'lin',
		r: (t, T) => {
			const p = t / 2.42;
			const wk = walk(T, 7);
			const pos: [number, number, number][] = [
				[300, 1400, 0.6],
				[420, 1370, 0.6],
				[660, 1370, 0.6],
				[780, 1400, 0.6],
				[900, 1430, 0.6],
			];
			return {
				fg: (
					<>
						<Corridor t={T} />
						{pos.map(([x, y, s], i) => (
							<Friend key={i} i={i} x={mix(x, 540 + (x - 540) * 1.25, p)} y={y + p * 90 + wk.bob * 0.8} s={s * (1 + p * 0.2)} face={friendFaces[i]} legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={wk.armR} />
						))}
						<Vlad x={540} y={1540 + p * 120 + wk.bob} s={0.74 * (1 + p * 0.22)} face="smirk" legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={wk.armR} />
					</>
				),
				over: <NameTag name="Влад" role="всегда с компанией" from={0.2} to={2.2} x={50} y={130} avatar={<Vlad x={0} y={232} s={0.42} />} />,
			};
		},
	},
	{
		a: 16.58, b: 18.2, c0: [1.8, 330, 1040], c1: [1.8, 760, 1040], ease: 'io', blur: 0,
		r: (t, T) => {
			const pos: [number, number][] = [
				[160, 1380],
				[340, 1380],
				[520, 1380],
				[700, 1380],
				[880, 1380],
			];
			return {
				fg: (
					<>
						<Corridor t={T} />
						{pos.map(([x, y], i) => (
							<Friend key={i} i={i} x={x} y={y - Math.abs(Math.sin(T * 8 + i)) * 6} s={0.62} face={friendFaces[i]} armL={friendArms[i][0]} armR={friendArms[i][1]} look={-0.3} />
						))}
					</>
				),
				over: <Vignette a={0.3} />,
			};
		},
	},
	{
		a: 18.2, b: 20.7, c0: [1.6, 680, 1060], c1: [1.7, 680, 1050], blur: 6, ease: 'lin',
		r: (t, T) => {
			const arm: Arm = [120, -95];
			const [px, py] = handOf(780, 1460, 0.8, arm, 'R', 84, 1.06);
			const flash = Math.max(0, 1 - Math.abs(t - 0.9) * 6);
			return {
				bg: <Corridor t={T} />,
				fg: (
					<>
						<Friend i={1} x={780} y={1460 - Math.abs(Math.sin(T * 9)) * 6} s={0.8} face="laugh" armL={[10, -10]} armR={arm} look={-0.5} />
						<Phone x={px} y={py} flash={flash} />
						<Vlad x={500} y={1500 - Math.abs(Math.sin(T * 9 + 1)) * 8} s={0.84} face="laugh" armL={[20, -40]} armR={[40, -120]} look={0.4} />
					</>
				),
			};
		},
	},
	{
		a: 20.7, b: 22.84, c0: [2.0, 540, 1040], c1: [2.3, 540, 1010], blur: 8, ease: 'lin',
		r: (t, T) => ({
			bg: (<><Corridor t={T} /><g transform="translate(-40 20)"><Gang t={T} laugh={false} /></g></>),
			fg: <Vlad x={540} y={1640} s={0.95} face="smirk" armL={[40, -120]} armR={[40, -120]} look={mix(0.4, -0.4, ek(t, 0.6, 1.2))} headTilt={-3} />,
			over: <Vignette a={0.35} />,
		}),
	},
	// ---------------- C. he stayed silent
	{
		a: 22.84, b: 25.8, c0: [1.35, 540, 1060], c1: [1.5, 540, 1080], ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<Corridor t={T} />
					<g opacity={0.8}>
						<Friend i={0} x={880} y={1320} s={0.36} face="laugh" />
						<Vlad x={950} y={1330} s={0.38} face="laugh" />
						<Friend i={2} x={1020} y={1320} s={0.36} face="laugh" />
					</g>
					<Matvey x={480} y={1660} s={0.9} face="calm" look={0.2} armL={[8, -12]} armR={[30, -110]} />
					<Headphones x={480} y={1660} s={0.9} />
					{/* sun rays from the window */}
					<path d="M 600 220 L 420 1300 L 760 1300 L 980 220 Z" fill="#fff6c8" opacity={0.1} />
				</>
			),
		}),
	},
	{
		a: 25.8, b: 28.98, c0: [1.1, 540, 1080], c1: [1.2, 540, 1080], ease: 'lin',
		r: (t, T) => {
			const p = t / 3.18;
			const wk = walk(T, 7.5);
			const s = mix(0.6, 1.0, p);
			const y = mix(1420, 1760, p);
			return {
				bg: (<><Corridor t={T} /><g transform="translate(-120 0)"><Gang t={T} /></g></>),
				fg: (
					<>
						<Matvey x={540} y={y + wk.bob} s={s} face="calm" legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={[30, -110]} />
						<Headphones x={540} y={y + wk.bob} s={s} />
					</>
				),
			};
		},
	},
	// ---------------- D. everything changed
	{
		a: 28.98, b: 31.76, c0: [1.0, 540, 1000], c1: [1.22, 540, 1020], ease: 'lin',
		r: (t, T) => {
			const on = t < 1.4 ? 0 : t < 1.5 ? 1 : t < 1.6 ? 0.2 : t < 1.7 ? 1 : 1;
			const wk = walk(T, 8);
			const x = mix(120, 470, ek(t, 0.2, 2.7));
			return {
				fg: (
					<>
						<Street t={T} sign={on} />
						<Matvey x={x} y={1560 + wk.bob} s={0.62} face="calm" legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={[30, -150]} />
						<SportsBag x={handOf(x, 1560 + wk.bob, 0.62, [30, -150], 'R')[0] + 10} y={handOf(x, 1560 + wk.bob, 0.62, [30, -150], 'R')[1] + 50} s={0.55} />
					</>
				),
				over: <Vignette a={0.45} />,
			};
		},
	},
	// ---------------- E. the gym
	{
		a: 31.76, b: 34.1, c0: [1.3, 560, 1060], c1: [1.38, 560, 1060], ease: 'lin',
		r: (t, T) => {
			const hits = [0.12, 0.7, 1.25, 1.62, 2.0];
			let punch = 0;
			let swing = 0;
			hits.forEach((h) => {
				const d = t - h;
				if (d > -0.1 && d < 0.18) punch = Math.max(punch, 1 - Math.abs(d + 0.0) / 0.18);
				if (d > 0) swing += Math.exp(-d * 3) * Math.sin(d * 7) * 7;
			});
			const right = Math.floor(t / 0.5) % 2 === 0;
			return {
				fg: (
					<>
						<Gym t={T} />
						<RopeGuy x={880} y={1250} s={0.55} t={T} />
						<g transform={`rotate(${swing} 760 330)`}>
							<line x1={760} y1={330} x2={760} y2={560} stroke="#8a8f99" strokeWidth={8} />
							<rect x={680} y={560} width={160} height={520} rx={60} fill={C.red} stroke={OL} strokeWidth={OW} />
							<rect x={680} y={620} width={160} height={26} fill="#fff" opacity={0.25} />
						</g>
						<Matvey x={440} y={1500 + guardBob(T) * 0.5} s={0.95} gym face="determined" look={0.8} armL={right ? GUARD.armL : mixArm(GUARD.armL, [60, -40], punch)} armR={right ? mixArm(GUARD.armR, [94, -4], punch) : GUARD.armR} />
					</>
				),
			};
		},
	},
	{
		a: 34.1, b: 35.28, c0: [2.2, 480, 960], c1: [2.35, 480, 950], blur: 7, ease: 'lin',
		r: (t, T) => ({
			bg: (
				<>
					<Gym t={T} />
					<g transform={`rotate(${Math.sin(t * 5) * 5 * Math.exp(-t)} 760 330)`}>
						<rect x={680} y={560} width={160} height={520} rx={60} fill={C.red} stroke={OL} strokeWidth={OW} />
					</g>
				</>
			),
			fg: <Matvey x={480} y={1520} s={0.95} gym face={t < 0.35 ? 'determined' : 'neutral'} look={mix(0.4, 1, ek(t, 0.2, 0.5))} armL={mixArm(GUARD.armL, [14, -30], ek(t, 0.4, 1))} armR={mixArm(GUARD.armR, [14, -30], ek(t, 0.4, 1))} />,
		}),
	},
	{
		a: 35.28, b: 39.0, c0: [1.05, 540, 1060], c1: [1.75, 560, 900], ease: 'io',
		r: (t, T) => {
			const wk = walk(T, 7);
			const walking = t < 1.3;
			const y = walking ? mix(1330, 1420, t / 1.3) : 1420;
			const lk = t < 1.3 ? 0 : t < 2.0 ? mix(-1, 1, ek(t, 1.3, 1.9)) : 1;
			const face: Face = t < 1.3 ? 'smirk' : t < 2.3 ? 'neutral' : 'smirk';
			return {
				fg: (
					<>
						<GymDoorWall t={T} />
						<Vlad x={540} y={y + (walking ? wk.bob : 0)} s={0.8} gym face={face} look={lk} legL={walking ? wk.legL : 3} legR={walking ? wk.legR : 3} armL={[16, -20]} armR={[16, -20]} />
						{/* new gloves tied by the laces, hanging on his neck */}
						<g transform={`translate(540 ${y + (walking ? wk.bob : 0) - 420 * 0.8})`}>
							<path d="M -40 -30 L 0 -60 L 40 -30" fill="none" stroke="#fffaf0" strokeWidth={4} />
							<Glove x={-46} y={-22} ang={8} w={30} color={PAL.vladGlove} />
							<Glove x={46} y={-22} ang={-8} w={30} color={PAL.vladGlove} flip />
						</g>
					</>
				),
				over: <Vignette a={0.3} />,
			};
		},
	},
	// ---------------- F. the coach pairs them
	{
		a: 39.0, b: 42.22, c0: [1.25, 560, 1040], c1: [1.32, 560, 1050], ease: 'lin',
		r: (t, T) => {
			const sw = Math.sin(t * 5);
			const off = ek(t, 2.2, 2.6) * (1 - ek(t, 2.8, 3.2));
			return {
				fg: (
					<>
						<Gym t={T} />
						<Coach x={900} y={1250} s={0.62} face="think" headTilt={Math.sin(T * 3) * 6} armL={[40, -120]} armR={[40, -120]} />
						<BagGirl x={180} y={1260} s={0.56} t={T} />
						<g transform={`rotate(${sw * 1.5} 470 330)`}>
							<line x1={470} y1={330} x2={470} y2={420} stroke="#8a8f99" strokeWidth={6} />
							<rect x={408} y={420} width={124} height={380} rx={46} fill="#2b2b33" stroke={OL} strokeWidth={OW} />
						</g>
						<Vlad x={640} y={1500} s={0.92} gym face={t < 2.2 ? 'determined' : 'shock'} lean={-off * 10} look={-0.6} armL={[mix(60, 120, (sw + 1) / 2), mix(-80, -10, (sw + 1) / 2)]} armR={[mix(120, 50, (sw + 1) / 2), mix(-10, -90, (sw + 1) / 2)]} legL={3 + off * 8} />
					</>
				),
			};
		},
	},
	{
		a: 42.22, b: 45.6, c0: [2.3, 540, 930], c1: [1.0, 540, 1000], ease: 'io',
		r: (t, T) => {
			const zoomP = ek(t, 1.9, 2.9);
			const look = t < 0.4 ? 0 : t < 1.0 ? -0.9 : t < 1.9 ? 0.9 : 0;
			const point = ek(t, 2.0, 2.3);
			return {
				fg: (
					<>
						<Gym t={T} />
						<Matvey x={170} y={1560} s={0.9} gym face="calm" look={0.6} armL={[14, -30]} armR={[14, -30]} />
						<Vlad x={910} y={1560} s={0.9} gym face={t < 2.5 ? 'smirk' : 'laugh'} look={-0.6} armL={[16, -20]} armR={[16, -20]} />
						<Coach x={540} y={1400} s={0.82} face={point > 0.5 ? 'determined' : 'think'} look={look} armL={mixArm([40, -120], [96, -4], point)} armR={mixArm([40, -120], [96, -4], point)} />
					</>
				),
				over: zoomP < 1 ? <Vignette a={0.35 * (1 - zoomP)} /> : null,
			};
		},
	},
	// ---------------- G. "let's see how brave you are"
	{
		a: 45.6, b: 47.44, c0: [1.4, 560, 1060], c1: [1.5, 600, 1050], blur: 0, ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<Gym t={T} />
					<Matvey x={300} y={1560} s={0.86} gym face="calm" look={0.8} armL={[14, -30]} armR={[14, -30]} />
					<Vlad x={720} y={1520 - Math.abs(Math.sin(T * 10)) * 10} s={0.92} gym face="laugh" look={-0.6} armL={[30, -60]} armR={[30, -60]} headTilt={Math.sin(T * 10) * 3} />
				</>
			),
		}),
	},
	{
		a: 47.44, b: 50.12, c0: [2.2, 560, 1000], c1: [2.45, 560, 990], blur: 8, ease: 'lin',
		r: (t, T) => {
			const tk = talkAt(T);
			const bump = ek(t, 2.0, 2.15) * (1 - ek(t, 2.25, 2.5));
			return {
				bg: (<><Gym t={T} /><Matvey x={200} y={1500} s={0.8} gym face="calm" look={0.8} /></>),
				fg: <Vlad x={560} y={1570} s={0.95} gym face={tk > 0 ? 'neutral' : 'smirk'} talk={tk} look={-0.8} headTilt={-4} armL={mixArm([24, -150], [18, -168], bump)} armR={mixArm([24, -150], [18, -168], bump)} />,
				over: <Vignette a={0.35} />,
			};
		},
	},
	// ---------------- H. in the ring
	{
		a: 50.12, b: 51.64, c0: [1.0, 540, 980], c1: [1.08, 540, 990], ease: 'lin',
		r: (t, T) => {
			const p = ek(t, 0, 1.2);
			const wk = walk(T, 8);
			return {
				fg: (
					<>
						<Gym t={T} />
						<Ropes t={T} />
						<Coach x={540} y={1160} s={0.7} face="neutral" armL={[14, -20]} armR={[14, -20]} />
						<Matvey x={mix(-120, 260, p)} y={1290 + (p < 1 ? wk.bob : 0)} s={0.88} gym face="calm" look={0.8} legL={p < 1 ? wk.legL : 3} legR={p < 1 ? wk.legR : 3} armL={GUARD.armL} armR={GUARD.armR} />
						<Vlad x={mix(1200, 820, p)} y={1290 + (p < 1 ? wk.bob : 0)} s={0.88} gym face="smirk" look={-0.8} legL={p < 1 ? wk.legL : 3} legR={p < 1 ? wk.legR : 3} armL={[22, -140]} armR={[22, -140]} />
					</>
				),
				over: <Vignette a={0.3} />,
			};
		},
	},
	{
		a: 51.64, b: 52.78, c0: [2.25, 600, 900], c1: [2.4, 600, 900], blur: 7, ease: 'lin',
		r: (t, T) => ({
			bg: (<><Gym t={T} /><Ropes t={T} /></>),
			fg: <Vlad x={600} y={1460 + guardBob(T, 1)} s={0.95} gym face="smirk" look={-0.7} armL={[22, -140]} armR={[22, -140]} headTilt={3} />,
			over: <Vignette a={0.4} />,
		}),
	},
	{
		a: 52.78, b: 54.72, c0: [2.15, 480, 900], c1: [2.45, 480, 900], blur: 7, ease: 'lin',
		r: (t, T) => ({
			bg: (<><Gym t={T} /><Ropes t={T} /></>),
			fg: <Matvey x={480} y={1460 + guardBob(T)} s={0.95} gym face="calm" look={0.7} armL={GUARD.armL} armR={GUARD.armR} />,
			over: <Vignette a={0.45} />,
		}),
	},
	{
		a: 54.72, b: 56.36, c0: [1.35, 540, 1000], c1: [1.2, 540, 1000], ease: 'out',
		r: (t, T) => {
			const chop = ek(t, 1.05, 1.25);
			const flash = Math.max(0, 1 - Math.abs(t - 1.24) * 8);
			return {
				fg: (
					<>
						<Gym t={T} />
						<Ropes t={T} />
						<Matvey x={240} y={1300 + guardBob(T)} s={0.86} gym face="calm" look={0.8} armL={GUARD.armL} armR={GUARD.armR} />
						<Vlad x={840} y={1300 + guardBob(T, 2)} s={0.86} gym face="smirk" look={-0.8} armL={[22, -140]} armR={[22, -140]} />
						<Coach x={540} y={1240} s={0.76} face="determined" talk={t > 1.0 && t < 1.4 ? 0.8 : 0} armL={mixArm([150, -10], [30, -10], chop)} armR={mixArm([150, -10], [30, -10], chop)} />
					</>
				),
				over: flash > 0 ? <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.35} /> : <Vignette a={0.3} />,
			};
		},
	},
	// ---------------- I. the sparring
	{
		a: 56.36, b: 57.42, c0: [1.25, 540, 1020], c1: [1.35, 540, 1020], ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<Gym t={T} />
					<Ropes t={T} />
					<Matvey x={300 + Math.sin(T * 2) * 30} y={1300 + guardBob(T)} s={0.9} gym face="calm" look={0.8} armL={GUARD.armL} armR={GUARD.armR} />
					<Vlad x={780 + Math.sin(T * 2 + 1) * 30} y={1300 + guardBob(T, 2)} s={0.9} gym face="determined" look={-0.8} armL={[22, -140]} armR={[22, -140]} />
				</>
			),
			over: <Vignette a={0.45} />,
		}),
	},
	{
		a: 57.42, b: 58.16, c0: [1.6, 540, 940], c1: [1.7, 540, 940], ease: 'lin',
		r: (t, T) => {
			const sw = ek(t, 0.05, 0.3);
			const duck = Math.sin(k(t, 0.1, 0.55) * Math.PI);
			return {
				fg: (
					<>
						<Gym t={T} />
						<Ropes t={T} />
						<Matvey x={380} y={1320 + duck * 50} s={0.9} gym face="determined" look={0.8} lean={duck * 8} armL={GUARD.armL} armR={GUARD.armR} />
						<Vlad x={720} y={1320} s={0.9} gym face="determined" look={-0.9} lean={-sw * 8} armL={mixArm([40, -90], [96, -6], sw)} armR={[22, -140]} />
						{sw > 0 && sw < 1 && <path d={`M 560 ${720 + 60 * sw} q -80 -30 -180 ${-10 + 20 * sw}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.7} strokeLinecap="round" />}
					</>
				),
			};
		},
	},
	{
		a: 58.16, b: 58.94, c0: [1.45, 500, 960], c1: [1.5, 500, 960], ease: 'lin',
		r: (t, T) => {
			const sw = ek(t, 0.0, 0.22);
			const step = ek(t, 0.05, 0.3);
			const jab = Math.sin(k(t, 0.45, 0.65) * Math.PI);
			return {
				fg: (
					<>
						<Gym t={T} />
						<Ropes t={T} />
						<Matvey x={mix(380, 270, step)} y={1320} s={0.9} gym face="determined" look={0.8} armL={GUARD.armL} armR={mixArm(GUARD.armR, [92, -4], jab)} />
						<Vlad x={mix(740, 700, sw)} y={1320} s={0.9} gym face={t < 0.5 ? 'determined' : 'shock'} look={-0.9} lean={-mix(8, 20, sw)} armL={[22, -140]} armR={mixArm([40, -90], [100, 20], sw)} legL={3 + sw * 10} />
					</>
				),
			};
		},
	},
	// ---------------- J. on the canvas
	{
		a: 58.94, b: 60.78, c0: [1.15, 560, 1000], c1: [1.22, 560, 1010], ease: 'out',
		r: (t, T) => {
			const fallen = t > 0.3;
			const drop = fallen ? Math.max(0, 1 - (t - 0.3) * 6) : 0;
			const coachP = ek(t, 0.5, 0.9);
			return {
				fg: (
					<>
						<Gym t={T} />
						<Ropes t={T} />
						<Coach x={mix(1180, 860, coachP)} y={1240} s={0.74} face="determined" talk={t > 0.9 && t < 1.2 ? 0.9 : 0} armL={[92, -4]} armR={[24, -20]} />
						<Matvey x={300} y={1300} s={0.88} gym face="calm" look={0.8} armL={mixArm(GUARD.armL, [14, -30], ek(t, 0.8, 1.4))} armR={mixArm(GUARD.armR, [14, -30], ek(t, 0.8, 1.4))} />
						{fallen ? (
							<VladSitting hx={680} hy={1320 - drop * 60} s={0.84} face="shock" look={-0.8} />
						) : (
							<Vlad x={mix(700, 690, t / 0.3)} y={1320} s={0.9} gym face="shock" look={-0.9} lean={-mix(20, 34, t / 0.3)} armL={[60, -40]} armR={[60, -20]} legL={14} />
						)}
					</>
				),
			};
		},
	},
	{
		a: 60.78, b: 63.1, c0: [1.0, 540, 980], c1: [1.06, 540, 980], ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<Gym t={T} />
					<BagGirl x={150} y={1250} s={0.5} t={T} frozen={60.95} />
					<RopeGuy x={930} y={1250} s={0.5} t={T} frozen={61.1} />
					<Ropes t={T} />
					<Coach x={860} y={1240} s={0.74} face="neutral" look={-0.8} armL={[30, -30]} armR={[24, -20]} />
					<Matvey x={300} y={1300} s={0.88} gym face="calm" look={0.8} armL={[14, -30]} armR={[14, -30]} />
					<VladSitting hx={680} hy={1320} s={0.84} face="shock" look={-0.4} />
				</>
			),
			over: <Vignette a={0.45} />,
		}),
	},
	// ---------------- K. "now try without your friends"
	{
		a: 63.1, b: 64.72, c0: [2.1, 420, 860], c1: [2.3, 420, 860], blur: 7, ease: 'lin',
		r: (t, T) => ({
			bg: (<><Gym t={T} /><Ropes t={T} /></>),
			fg: <Matvey x={420} y={1440} s={0.95} gym face="calm" look={0.6} headTilt={6} armL={[14, -30]} armR={[14, -30]} />,
			over: <Vignette a={0.5} />,
		}),
	},
	{
		a: 64.72, b: 66.42, c0: [1.75, 480, 960], c1: [1.85, 480, 950], blur: 6, ease: 'lin',
		r: (t, T) => {
			const up = ek(t, 0.05, 0.35) * (1 - ek(t, 0.7, 1.1));
			const arm = mixArm([14, -30], [36, -172], up);
			const [gx, gy] = handOf(480, 1480, 0.95, arm, 'R');
			const showCapa = t > 0.55;
			return {
				bg: (<><Gym t={T} /><Ropes t={T} /></>),
				fg: (
					<>
						<Matvey x={480} y={1480} s={0.95} gym face="calm" look={0.5} headTilt={4} armL={[14, -30]} armR={arm} />
						{showCapa && <Capa x={gx} y={gy - 70} o={1} />}
					</>
				),
				over: <Vignette a={0.5} />,
			};
		},
	},
	{
		a: 66.42, b: 69.56, c0: [1.6, 540, 820], c1: [2.0, 540, 800], blur: 5, ease: 'lin',
		r: (t, T) => {
			const tk = talkAt(T);
			const [gx, gy] = handOf(540, 1500, 1.0, [14, -30], 'R');
			return {
				bg: <Gym t={T} />,
				fg: (
					<>
						<Matvey x={540} y={1500} s={1.0} gym face={tk > 0 ? 'neutral' : 'calm'} talk={tk} look={0} headTilt={3} armL={[14, -30]} armR={[14, -30]} />
						<Capa x={gx} y={gy - 70} o={1} />
					</>
				),
				over: <Vignette a={0.55} />,
			};
		},
	},
	// ---------------- L. nothing to answer
	{
		a: 69.56, b: 71.6, c0: [2.2, 680, 1000], c1: [2.35, 680, 1000], blur: 7, ease: 'lin',
		r: (t, T) => {
			const look = t < 0.6 ? -0.6 : t < 1.1 ? -1 : t < 1.6 ? 1 : 0;
			return {
				bg: (<><Gym t={T} /><Ropes t={T} /></>),
				fg: <VladSitting hx={680} hy={1320} s={0.84} face={t < 1.4 ? 'shock' : 'sad'} look={look} />,
				over: <Vignette a={0.5} />,
			};
		},
	},
	{
		a: 71.6, b: 73.36, c0: [1.0, 540, 980], c1: [1.05, 540, 980], ease: 'lin',
		r: (t, T) => {
			const wk = walk(T, 8);
			return {
				fg: (
					<>
						<Gym t={T} />
						<Ropes t={T} />
						<Coach x={860} y={1240} s={0.74} face="neutral" look={-0.8} armL={[40, -120]} armR={[40, -120]} />
						<VladSitting hx={680} hy={1320} s={0.84} face="sad" look={-0.8} />
						<Matvey x={mix(300, -160, ek(t, 0.2, 1.76))} y={1300 + wk.bob} s={0.88} gym face="calm" look={-0.6} legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={wk.armR} />
					</>
				),
				over: <Vignette a={0.45} />,
			};
		},
	},
	// ---------------- M. walking out
	{
		a: 73.36, b: 75.9, c0: [1.15, 540, 1180], c1: [1.25, 540, 1200], ease: 'lin',
		r: (t, T) => {
			const p = t / 2.54;
			const wk = walk(T, 7);
			const s = mix(0.5, 0.72, p);
			const y = mix(1330, 1480, p);
			const arm: Arm = [30, -150];
			const [bx, by] = handOf(540, y + wk.bob, s, arm, 'R');
			return {
				fg: (
					<>
						<Street t={T} sign={1} />
						<Matvey x={540} y={y + wk.bob} s={s} face="calm" legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={arm} />
						<SportsBag x={bx + 10} y={by + 50} s={s * 0.9} />
					</>
				),
				over: <Vignette a={0.45} />,
			};
		},
	},
	{
		a: 75.9, b: 78.48, c0: [1.6, 540, 1080], c1: [1.7, 540, 1060], blur: 6, ease: 'lin',
		r: (t, T) => {
			const wk = walk(T, 7);
			const arm: Arm = [30, -150];
			const [bx, by] = handOf(540, 1560 + wk.bob, 0.86, arm, 'R');
			return {
				bg: <Street t={T} sign={1} />,
				fg: (
					<>
						<Matvey x={540} y={1560 + wk.bob} s={0.86} face="calm" legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={arm} look={-0.2} />
						<SportsBag x={bx + 10} y={by + 50} s={0.78} />
					</>
				),
				over: <Vignette a={0.45} />,
			};
		},
	},
	{
		a: 78.48, b: 80.66, c0: [2.25, 540, 980], c1: [2.5, 540, 970], blur: 8, ease: 'lin',
		r: (t, T) => {
			const wk = walk(T, 7);
			return {
				bg: <Street t={T} sign={1} />,
				fg: <Matvey x={540} y={1560 + wk.bob * 0.6} s={0.95} face="calm" look={mix(-0.4, 0, ek(t, 0.8, 1.3))} armL={[8, -10]} armR={[30, -150]} />,
				over: <Vignette a={0.5} />,
			};
		},
	},
	{
		a: 80.66, b: 84.2, c0: [1.25, 640, 1200], c1: [0.95, 560, 1000], ease: 'lin',
		r: (t, T) => {
			const wk = walk(T, 7);
			const x = mix(560, 980, t / 3.54);
			const arm: Arm = [30, -150];
			const [bx, by] = handOf(x, 1480 + wk.bob, 0.5, arm, 'R');
			return {
				fg: (
					<>
						<Street t={T} sign={1} door={0.6} />
						<Matvey x={x} y={1480 + wk.bob} s={0.5} face="calm" legL={wk.legL} legR={wk.legR} armL={wk.armL} armR={arm} look={0.6} />
						<SportsBag x={bx + 6} y={by + 30} s={0.45} />
					</>
				),
				over: (
					<>
						<Vignette a={0.55} />
						<rect width={1080} height={1920} fill="#0c0f1c" opacity={ek(t, 2.4, 3.54)} />
					</>
				),
			};
		},
	},
];

// ================================================================== final card
const FinalCard: React.FC<{t: number}> = ({t}) => {
	const lines = ['НИКОГДА НЕ СУДИ', 'ЧЕЛОВЕКА ПО ТОМУ,', 'СКОЛЬКО РАЗ', 'ОН ПРОМОЛЧАЛ'];
	return (
		<g>
			<rect width={1080} height={1920} fill="#0c0f1c" />
			<g opacity={easeOut(k(t, 0.1, 0.8))}>
				<rect x={440} y={640} width={200} height={10} rx={5} fill={C.red} />
			</g>
			{lines.map((l, i) => {
				const p = easeOut(k(t, 0.3 + i * 0.45, 0.9 + i * 0.45));
				return (
					<text key={i} x={540} y={780 + i * 110 + (1 - p) * 30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={82} fill={i === 3 ? '#f2c230' : '#ffffff'} opacity={p}>
						{l}
					</text>
				);
			})}
			<text x={540} y={1340} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={40} letterSpacing={6} fill="#8a8f99" opacity={easeOut(k(t, 2.4, 3.0))}>
				КОГДА ОСТАЛСЯ ОДИН НА ОДИН
			</text>
		</g>
	);
};

// ================================================================== camera / layers
const camAt = (sh: Shot, t: number): Cam => {
	const c1 = sh.c1 ?? sh.c0;
	const p0 = t / (sh.b - sh.a);
	const p = sh.ease === 'lin' ? p0 : sh.ease === 'out' ? easeOut(p0) : easeInOut(p0);
	return [mix(sh.c0[0], c1[0], p), mix(sh.c0[1], c1[1], p), mix(sh.c0[2], c1[2], p)];
};
// impacts: [time, amplitude px, duration]
const IMPACTS: [number, number, number][] = [
	[3.8, 14, 0.35],
	[10.42, 8, 0.5],
	[34.2, 4, 0.2],
	[49.5, 6, 0.2],
	[55.96, 6, 0.3],
	[57.6, 6, 0.25],
	[58.7, 8, 0.25],
	[59.25, 26, 0.6],
];
const shakeOf = (T: number): [number, number] => {
	let x = 0;
	let y = 0;
	for (const [at, amp, dur] of IMPACTS) {
		if (T > at && T < at + dur) {
			const f = 1 - (T - at) / dur;
			x += Math.sin(T * 93) * amp * f;
			y += Math.cos(T * 77) * amp * f;
		}
	}
	// gentle handheld drift during tense parts
	if (T > 49.9 && T < 63) {
		x += Math.sin(T * 1.3) * 3;
		y += Math.cos(T * 1.1) * 3;
	}
	return [x, y];
};

const Layer: React.FC<{cam: Cam; blur?: number; shake: [number, number]; children: React.ReactNode}> = ({cam, blur = 0, shake, children}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, filter: blur ? `blur(${blur}px)` : undefined}}>
		<g transform={`translate(${540 + shake[0]} ${960 + shake[1]}) scale(${cam[0]}) translate(${-cam[1]} ${-cam[2]})`}>{children}</g>
	</svg>
);

export const OdinFilm: React.FC = () => {
	const frame = useCurrentFrame();
	const V = frame / 30; // real (voice) time: subtitles + lip sync
	const T = staged(V); // staged time: shots and animation
	const sh = SHOTS.find((s) => T >= s.a && T < s.b);
	let phrase: Word[] | undefined;
	for (const p of PHRASES) if (V >= p[0].start - 0.25) phrase = p;
	if (phrase && V > phrase[phrase.length - 1].end + 0.35) phrase = undefined;
	return (
		<ShotCtx.Provider value={{t: T, dur: FILM_SECONDS, scatter: 0}}>
			<AbsoluteFill style={{backgroundColor: '#0c0f1c'}}>
				<Audio src={staticFile('odin/soundtrack.wav')} />
				{sh ? (
					(() => {
						const lt = T - sh.a;
						const cam = camAt(sh, lt);
						const out = sh.r(lt, T);
						const shake = shakeOf(T);
						return (
							<>
								{out.bg && (
									<Layer cam={cam} blur={sh.blur} shake={shake}>
										{out.bg}
									</Layer>
								)}
								<Layer cam={cam} shake={shake}>
									{out.fg}
								</Layer>
								{out.over && (
									<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
										{out.over}
									</svg>
								)}
							</>
						);
					})()
				) : (
					<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
						<FinalCard t={T - 84.2} />
					</svg>
				)}
				{phrase && <KaraokeLine words={phrase} t={V} />}
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
