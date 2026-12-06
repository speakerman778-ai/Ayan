import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, SKIN, drift, kf, mouthAt} from '../antarctica/KidRig';
import {AresFrame, MontFont, MONT as MONT_F} from '../zamelo/AresFrame';
import {AdTag, AresCard} from '../okno/Ad';
import {Finger, HoldBack, HoldHand, PhoneBig, SH} from '../okno/Phone';
import {Side, sideWalkX} from '../okno/Side';
import {reachArm} from '../okno/rig';
import tl from './timeline2.json';
import {Ball, GG, GOSHA, GOSHA_FIT, Garages, GoshaRoom, KID2, KID3, LIZA, MOM, PALYCH, RDOOR, RFY, TIMUR} from './Sets';

export const REAL2_SECONDS = tl.total;
const TOTAL = tl.total;

type Seg = {who: string; start: number; end: number; words: [string, number, number][]};
const SEGS = tl.segs as unknown as Seg[];
export const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
export const talk = (t: number, who: string): Mouth | null => {
	for (const s of SEGS) {
		if (s.who !== who || t < s.start - 0.05 || t > s.end + 0.05) continue;
		for (let i = 0; i < s.words.length; i++) {
			const [, a, b] = s.words[i];
			if (t >= a - 0.03 && t <= b) return mouthAt(t, a, b, i) ?? 'X';
		}
		return 'X';
	}
	return null;
};
export const nod = (t: number, at: number, len = 0.5, amp = 7) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI * 2) * amp : 0);
export const shake = (t: number, a: number, b: number, amp = 6) => (t >= a && t < b ? Math.sin((t - a) * 18) * amp : 0);
/** stagger after a landing / a hit: decaying sway */
export const wob = (t: number, at: number, amp = 8, len = 1.1) => (t >= at && t < at + len ? Math.sin((t - at) * 14) * amp * (1 - (t - at) / len) : 0);

/* ---- cast ---- */
export const GO = (fit = true, extra: Partial<KidProps> = {}): Omit<KidProps, 'x' | 'y'> => ({id: 'go', s: 0.42, headS: 1.15, outfit: fit ? GOSHA_FIT : GOSHA, seed: 5, spiky: true, ...extra});
export const TIM: Omit<KidProps, 'x' | 'y'> = {id: 'tim', s: 0.45, headS: 1.08, outfit: TIMUR, seed: 11};
export const MAMA: Omit<KidProps, 'x' | 'y'> = {id: 'mom', s: 0.5, headS: 1.0, outfit: MOM, female: true, hairdo: 'long', bigEyes: true, iris: '#7a4a2a', seed: 21};
export const PAL: Omit<KidProps, 'x' | 'y'> = {id: 'pal', s: 0.5, headS: 1.0, outfit: PALYCH, old: true, seed: 31};
export const LZ: Omit<KidProps, 'x' | 'y'> = {id: 'lz', s: 0.42, headS: 1.05, outfit: LIZA, female: true, hairdo: 'long', young: true, iris: '#6a8a3a', seed: 41};
export const SIS: Omit<KidProps, 'x' | 'y'> = {id: 'sis', s: 0.32, headS: 1.15, outfit: {...LIZA, top: '#e8a93a', topSh: '#c98e28', hair: '#5a4630', hairHi: '#7a6648', accent: '#fff'}, girl: true, hairdo: 'braids', seed: 51};

/* ---- props ---- */
export const HPhone: React.FC<{glow?: number}> = ({glow = 1}) => (
	<g transform="translate(0 -30)">
		<rect x={-32} y={-58} width={64} height={116} rx={12} fill="#222" stroke={OL} strokeWidth={6} />
		<rect x={-25} y={-50} width={50} height={96} rx={6} fill="#9cc8f0" opacity={0.55 + 0.45 * glow} />
		<ellipse cx={-34} cy={14} rx={12} ry={18} fill={SKIN} stroke={OL} strokeWidth={4} />
		<ellipse cx={34} cy={4} rx={11} ry={14} fill={SKIN} stroke={OL} strokeWidth={4} />
		<ellipse cx={34} cy={28} rx={11} ry={14} fill={SKIN} stroke={OL} strokeWidth={4} />
	</g>
);
export const phoneUp = (P: KidProps, k = 1): Partial<KidProps> => {
	const s = P.s ?? 1;
	const ty = P.y - s * 640;
	const r = reachArm(P, 1, P.x + 14 * s, ty);
	const l = reachArm(P, -1, P.x - 30 * s, ty + 24 * s);
	const mix = (a: [number, number], b: [number, number]): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
	return {armR: mix([16, 30], r), armL: mix([16, 30], l), handR: 'fist', handL: 'fist', hold: <HPhone />, holdRot: 0};
};
/** bucket held by the bail, in kid units, hanging from the hand; tip 0..1 pours */
export const Bucket: React.FC<{tip?: number}> = ({tip = 0}) => (
	<g transform={`rotate(${-tip * 110})`}>
		<path d="M -60 -40 Q 0 -120 60 -40" fill="none" stroke="#8a8a90" strokeWidth={8} />
		<path d="M -70 -40 L 70 -40 L 56 110 L -56 110 Z" fill="#7a9ab0" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
		<ellipse cx={0} cy={-40} rx={70} ry={16} fill="#5a7a90" stroke={OL} strokeWidth={6} />
		{tip < 0.4 && <ellipse cx={0} cy={-34} rx={58} ry={10} fill="#bfe4f6" />}
		<path d="M -64 0 L 64 0 M -60 60 L 60 60" stroke="#5a7a90" strokeWidth={6} />
	</g>
);
export const Book: React.FC = () => (
	<g transform="translate(0 -40)">
		<path d="M -70 -50 L 0 -40 L 70 -50 L 70 50 L 0 60 L -70 50 Z" fill="#f4ecd8" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<line x1={0} y1={-40} x2={0} y2={60} stroke={OL} strokeWidth={4} />
		{[-26, -8, 10, 28].map((y) => (
			<g key={y}>
				<line x1={-56} y1={y} x2={-12} y2={y + 4} stroke="#a89a80" strokeWidth={4} />
				<line x1={12} y1={y + 4} x2={56} y2={y} stroke="#a89a80" strokeWidth={4} />
			</g>
		))}
		<path d="M -74 50 L 0 62 L 74 50 L 74 58 L 0 70 L -74 58 Z" fill="#b8586c" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
	</g>
);
export const Tyre: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<ellipse cx={0} cy={-70} rx={86} ry={72} fill="#26262a" stroke={OL} strokeWidth={6} />
		{Array.from({length: 12}).map((_, k) => {
			const a = (k / 12) * Math.PI * 2;
			return <line key={k} x1={Math.cos(a) * 62} y1={-70 + Math.sin(a) * 52} x2={Math.cos(a) * 82} y2={-70 + Math.sin(a) * 68} stroke="#3e3e44" strokeWidth={6} />;
		})}
		<ellipse cx={0} cy={-70} rx={46} ry={36} fill="#5a4a40" stroke={OL} strokeWidth={5} />
		<path d="M -60 -120 Q -20 -138 30 -132" fill="none" stroke="#5a5a62" strokeWidth={6} strokeLinecap="round" />
		<ellipse cx={-30} cy={-2} rx={20} ry={6} fill="#6a5a3a" opacity={0.6} />
	</g>
);
/** a stack of two tyres = one goalpost */
export const Post: React.FC<{x: number}> = ({x}) => (
	<g>
		<ellipse cx={x} cy={GG + 6} rx={100} ry={14} fill="#000" opacity={0.3} />
		<Tyre x={x} y={GG} />
		<Tyre x={x + 4} y={GG - 128} rot={3} />
		<Tyre x={x - 2} y={GG - 256} rot={-2} s={0.96} />
	</g>
);
export const Puddle: React.FC<{x: number; y: number; splash?: number}> = ({x, y, splash = 0}) => (
	<g>
		<ellipse cx={x} cy={y} rx={150} ry={22} fill="#4a5a6a" stroke={OL} strokeWidth={4} />
		<ellipse cx={x - 30} cy={y - 4} rx={60} ry={6} fill="#8aa4b8" opacity={0.6} />
		{splash > 0 &&
			splash < 1 &&
			[-1, -0.5, 0, 0.5, 1].map((d, k) => (
				<circle key={k} cx={x + d * 140 * splash} cy={y - Math.sin(splash * Math.PI) * (90 + k * 14)} r={14 - k} fill="#bfe4f6" stroke={OL} strokeWidth={3} opacity={1 - splash * 0.6} />
			))}
	</g>
);
export const Bench: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g>
		<rect x={x - 130} y={y - 130} width={260} height={28} rx={6} fill="#a86a3a" stroke={OL} strokeWidth={5} />
		<rect x={x - 130} y={y - 120} width={260} height={8} fill="#8a5430" />
		{[-100, 100].map((d) => (
			<rect key={d} x={x + d - 12} y={y - 104} width={24} height={104} fill="#5a5a60" stroke={OL} strokeWidth={4} />
		))}
	</g>
);
/** small friendly dog, side view, facing right; run 0..1 animates the legs */
export const Dog: React.FC<{x: number; y: number; s?: number; t: number; run?: number; flip?: boolean; sit?: boolean}> = ({x, y, s = 1, t, run = 0, flip, sit}) => {
	const ph = t * 14;
	const tail = Math.sin(t * 9) * 18;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
			<ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.25} />
			{[-40, -24, 24, 40].map((lx, k) => {
				const a = sit && lx < 0 ? 0 : Math.sin(ph + k * 1.6) * 28 * run;
				return <rect key={k} x={lx - 9} y={sit && lx < 0 ? -30 : -56} width={18} height={sit && lx < 0 ? 30 : 56} rx={8} fill={k % 2 ? '#c89a5a' : '#b0844a'} stroke={OL} strokeWidth={4} transform={`rotate(${a} ${lx} -50)`} />;
			})}
			<path d={`M -56 -84 Q -96 ${-120 - tail} -100 ${-140 - tail}`} fill="none" stroke={OL} strokeWidth={18} strokeLinecap="round" />
			<path d={`M -56 -84 Q -96 ${-120 - tail} -100 ${-140 - tail}`} fill="none" stroke="#c89a5a" strokeWidth={10} strokeLinecap="round" />
			<ellipse cx={0} cy={sit ? -66 : -76} rx={62} ry={34} fill="#c89a5a" stroke={OL} strokeWidth={5} transform={sit ? 'rotate(-18 0 -66)' : undefined} />
			<ellipse cx={10} cy={-64} rx={30} ry={14} fill="#f2e0c0" />
			<g transform={`translate(58 ${sit ? -124 : -112}) rotate(${Math.sin(t * 3) * 4})`}>
				<ellipse cx={0} cy={0} rx={38} ry={32} fill="#c89a5a" stroke={OL} strokeWidth={5} />
				<ellipse cx={30} cy={10} rx={22} ry={14} fill="#f2e0c0" stroke={OL} strokeWidth={4} />
				<circle cx={50} cy={4} r={7} fill={OL} />
				<circle cx={10} cy={-8} r={6} fill={OL} />
				<circle cx={12} cy={-10} r={2} fill="#fff" />
				<path d="M -20 -20 Q -40 -10 -34 26 Q -20 20 -12 -6 Z" fill="#8a5a30" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				<path d="M 34 22 Q 40 40 30 44 Q 24 34 28 22 Z" fill="#e86a7a" stroke={OL} strokeWidth={3} opacity={run > 0.3 || sit ? 1 : 0} />
				<rect x={-20} y={22} width={40} height={10} rx={4} fill="#c9473a" stroke={OL} strokeWidth={3} />
			</g>
		</g>
	);
};
/** alarm clock on the desk */
export const Clock: React.FC<{x: number; y: number; t: number; ring: number}> = ({x, y, t, ring}) => {
	const j = ring ? Math.sin(t * 60) * 4 : 0;
	return (
		<g transform={`translate(${x + j} ${y})`}>
			<circle cx={-30} cy={-80} r={16} fill="#c9a050" stroke={OL} strokeWidth={4} />
			<circle cx={30} cy={-80} r={16} fill="#c9a050" stroke={OL} strokeWidth={4} />
			<rect x={-50} y={-70} width={100} height={66} rx={14} fill="#c9473a" stroke={OL} strokeWidth={5} />
			<rect x={-38} y={-60} width={76} height={42} rx={6} fill="#1a1414" />
			<text x={0} y={-28} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#ff6a4a">
				{t < 2.2 ? '5:59' : '6:00'}
			</text>
			{ring > 0 && (
				<g stroke="#fbd75e" strokeWidth={5} strokeLinecap="round" opacity={Math.abs(Math.sin(t * 20))}>
					<line x1={-70} y1={-96} x2={-88} y2={-114} />
					<line x1={70} y1={-96} x2={88} y2={-114} />
					<line x1={0} y1={-110} x2={0} y2={-134} />
				</g>
			)}
		</g>
	);
};

/* ---- shot plumbing ---- */
type Cam = [number, number, number];
type Shot = {
	t0: number;
	cam: Cam | ((lt: number) => Cam);
	draw: (t: number, lt: number) => React.ReactNode;
	over?: (t: number, lt: number) => React.ReactNode;
	html?: (t: number, lt: number) => React.ReactNode;
	subY?: number;
	plate?: string | ((t: number) => string);
	noFlash?: boolean;
	grade?: number;
	noSubs?: boolean;
};
export const days = (t: number) => (t < 51.3 ? 300 : t < 59.5 ? Math.round(kf(t, [[51.5, 300], [58.5, 280]])) : t < 95.9 ? 280 : 280);
export const plateDays = (t: number) => `ДО ПРОСМОТРА · ${days(t)} ДНЕЙ`;

/* desk in the room */
export const DESK_X = 760;
export const Desk: React.FC = () => (
	<g>
		<rect x={DESK_X - 230} y={RFY - 300} width={460} height={30} fill="#7a5034" stroke={OL} strokeWidth={5} />
		<rect x={DESK_X - 214} y={RFY - 270} width={28} height={270} fill="#6a4430" stroke={OL} strokeWidth={4} />
		<rect x={DESK_X + 186} y={RFY - 270} width={28} height={270} fill="#6a4430" stroke={OL} strokeWidth={4} />
		<rect x={DESK_X - 120} y={RFY - 318} width={200} height={18} rx={4} fill="#2a2a30" stroke={OL} strokeWidth={4} />
		{Array.from({length: 8}).map((_, k) => (
			<rect key={k} x={DESK_X - 112 + k * 24} y={RFY - 316} width={18} height={8} rx={2} fill="#4a4a52" />
		))}
	</g>
);

const SHOTS: Shot[] = [
	/* 1. HOOK 5:59 — Gosha asleep on the keyboard; Palych opens the door, bucket in hand */
	{
		t0: 0,
		cam: [960, 1180, 1.3],
		plate: '5:59 · ДО ПРОСМОТРА 300 ДНЕЙ',
		draw: (t) => {
			const open = kf(t, [[2.2, 0], [2.8, 1, 'out']]);
			const in1 = kf(t, [[2.7, 0], [3.4, 1, 'out']]);
			const palX = 1320 - in1 * 150;
			const pb: KidProps = {...PAL, x: palX, y: RFY - 4, look: -1, lookY: 0.2, lid: 0.3, brow: 0.8, mouth: 'sad', turn: -0.5, headTilt: drift(t, 31, 2), legL: [-2 - Math.abs(Math.sin(t * 7)) * 10 * (in1 > 0 && in1 < 1 ? 1 : 0), 3], legR: [2, 3]};
			const handX = RDOOR.x1 - (RDOOR.x1 - RDOOR.x0) * (1 - open) + 18;
			const doorArm = open < 1 ? reachArm(pb, -1, handX, RDOOR.handleY) : ([16, 30] as [number, number]);
			const pal: KidProps = {...pb, armL: doorArm, handL: 'open', armR: [8, 10], handR: 'fist', hold: <Bucket />, holdRot: 0};
			const snore = Math.sin(t * 2.4) * 3;
			const go: KidProps = {...GO(false), x: DESK_X - 130, y: 1476, noLegs: true, look: 0, lookY: 1, lid: 1, mouth: 'O', armL: [70, 100], armR: [70, 100], lean: 38, headTilt: 14 + snore};
			return (
				<GoshaRoom t={t} night={0.6} door={open} front={open > 0.3 ? <Kid {...pal} /> : null}>
					<Kid {...go} />
					<Desk />
					<Clock x={DESK_X + 150} y={RFY - 300} t={t} ring={t > 0.4 && t < 2.6 ? 1 : 0} />
				</GoshaRoom>
			);
		},
		subY: 1560,
	},
	/* 2. the bucket: Palych tips it, Gosha flies up, off the chair, sways */
	{
		t0: 4.98,
		cam: [880, 1200, 1.45],
		plate: '6:01',
		draw: (t) => {
			const tip = kf(t, [[5.5, 0], [5.9, 1, 'out']]);
			const hit = t > 5.95;
			const jump = kf(t, [[5.95, 0], [6.2, 1, 'out'], [6.55, 0, 'in']]);
			const land = 6.55;
			const pb: KidProps = {...PAL, x: 1080, y: RFY - 4, look: -1, lookY: 0.3, lid: 0.25, brow: 0.9, mouth: talk(t, 'palych') ?? 'sad', turn: -0.5, headTilt: drift(t, 31, 2) + nod(t, 7.6, 0.5, 5)};
			// both hands on the bucket: right holds the bail, left grips the bottom
			const pr = reachArm(pb, 1, 1000, RFY - 340);
			const pl = reachArm(pb, -1, 950 - tip * 30, RFY - 300 + tip * 40);
			const pal: KidProps = {...pb, armR: pr, armL: pl, handR: 'fist', handL: 'open', hold: <Bucket tip={tip} />, holdRot: -10};
			const go: KidProps = {
				...GO(false, {messy: 0}),
				x: DESK_X - 120 - (t > land ? 40 : 0),
				y: RFY - 4,
				look: 1,
				lookY: -0.3,
				lid: hit ? 0 : 1,
				brow: hit ? -0.6 : 0,
				mouth: hit ? 'A' : 'O',
				turn: 0.5,
				armL: [hit ? 120 - jump * 30 : 30, 40],
				armR: [hit ? 130 - jump * 30 : 30, 40],
				rootY: jump * 90,
				lean: wob(t, land, 9) - (t > land ? 4 : 0),
				legL: [-4 - wob(t, land, 10), 3 + jump * 20],
				legR: [4 + wob(t, land + 0.2, 10), 3 + jump * 20],
				headTilt: wob(t, land, 6) + drift(t, 5, 2),
				squint: t > 6.2 && t < 7.0,
			};
			return (
				<GoshaRoom t={t} night={0.4} door={1} front={<Kid {...pal} />}>
					<Desk />
					<Kid {...go} />
					{tip > 0.5 && t < 6.6 && (
						<path d={`M 940 ${RFY - 380} Q 820 ${RFY - 480} ${DESK_X - 120} ${RFY - 420}`} fill="none" stroke="#bfe4f6" strokeWidth={46} strokeLinecap="round" opacity={0.85} />
					)}
					{hit &&
						Array.from({length: 14}).map((_, k) => {
							const a = t - 5.95;
							return <circle key={k} cx={DESK_X - 120 + Math.cos(k) * (60 + a * 200)} cy={RFY - 460 + a * a * 700 + Math.sin(k * 3) * 60} r={10} fill="#bfe4f6" stroke={OL} strokeWidth={3} opacity={Math.max(0, 1 - a)} />;
						})}
					<ellipse cx={DESK_X - 120} cy={RFY + 6} rx={kf(t, [[6.0, 0], [6.8, 180]])} ry={18} fill="#8aa4b8" opacity={0.7} />
				</GoshaRoom>
			);
		},
		subY: 1560,
	},
	/* 3. «Я не опоздал…» wet Gosha, dripping; Palych taps his wrist */
	{
		t0: 8.4,
		cam: [880, 1150, 1.7],
		plate: '6:01',
		draw: (t) => {
			const pb: KidProps = {...PAL, x: 1080, y: RFY - 4, look: -1, lookY: 0.2, lid: 0.3, brow: 0.9, mouth: 'sad', turn: -0.4, headTilt: drift(t, 31, 2) + shake(t, 10.6, 11.4, 5)};
			const tap = kf(t, [[9.0, 0], [9.3, 1, 'out'], [10.4, 1], [10.7, 0]]);
			const wrist = reachArm(pb, -1, 1080 + 20, RFY - 4 - 0.5 * 520);
			const pal: KidProps = {...pb, armR: [kf(tap, [[0, 16], [1, 70]]), kf(tap, [[0, 30], [1, 130]])], armL: [kf(tap, [[0, 16], [1, wrist[0]]]), kf(tap, [[0, 30], [1, wrist[1]]])], handR: 'point', handL: 'fist'};
			const m = talk(t, 'narr');
			const go: KidProps = {...GO(false, {messy: 0}), x: 700, y: RFY - 4, look: 0.9, lookY: 0, lid: kf(t, [[8.5, 0.1], [10.4, 0.1], [10.7, 0.55]]), brow: -0.3, mouth: m ?? 'sad', turn: 0.4, armL: [10 + Math.sin(t * 2) * 3, 16], armR: [28 + nod(t, 9.0, 0.6, 14), 60], handR: 'open', headTilt: drift(t, 5, 2) + nod(t, 10.9, 0.5, 5), legL: [-2 + Math.sin(t * 3) * 3, 3], legR: [2, 3]};
			const drip = (t * 2) % 1;
			return (
				<GoshaRoom t={t} night={0.3} door={1} front={<Kid {...pal} />}>
					<Desk />
					<Kid {...go} />
					{[0, 1, 2, 3].map((k) => (
						<path key={k} d={`M ${640 + k * 40} ${RFY - 430 + ((drip + k * 0.27) % 1) * 300} q -6 12 0 18 q 6 -6 0 -18`} fill="#bfe4f6" stroke={OL} strokeWidth={2.5} />
					))}
					<ellipse cx={700} cy={RFY + 6} rx={180} ry={18} fill="#8aa4b8" opacity={0.7} />
				</GoshaRoom>
			);
		},
		subY: 1560,
	},
	/* 4. dawn, garages: goal of tyres; ball in the face, in the belly, then the dive into the puddle */
	{
		t0: 12.3,
		cam: [700, 1330, 1.15],
		plate: 'ДЕНЬ 1 · 6:20',
		draw: (t) => {
			// kicks: 12.9 face, 13.9 belly, 14.8 wide → dive
			const k1 = kf(t, [[12.9, 0], [13.25, 1]]);
			const k2 = kf(t, [[13.9, 0], [14.25, 1]]);
			const k3 = kf(t, [[14.8, 0], [15.25, 1]]);
			const kick = (a: number) => kf(t, [[a - 0.25, 0], [a - 0.05, 1, 'out'], [a + 0.2, 0]]);
			const kk = Math.max(kick(12.9), kick(13.9), kick(14.8));
			const pb: KidProps = {...PAL, x: 1080, y: GG - 4, look: -1, lookY: 0.4, lid: 0.3, brow: 0.7, mouth: 'sad', turn: -0.5, headTilt: drift(t, 31, 2), legL: [-2 - kk * 40, 3], legR: [2, 3], armL: [16 + kk * 30, 30], armR: [16 + kk * 20, 30], lean: -kk * 5};
			const faceHit = t > 13.25;
			const bellyHit = t > 14.25;
			const dive = kf(t, [[15.0, 0], [15.35, 1, 'out']]);
			const land = 15.45;
			const back = kf(t, [[13.25, 0], [13.45, 1, 'out'], [13.8, 0.3]]);
			const bend = kf(t, [[14.25, 0], [14.4, 1, 'out'], [14.8, 0.2]]);
			const gx = 540 - back * 40 - dive * 170;
			const go: KidProps = {
				...GO(true),
				x: gx,
				y: GG - 4 + (t > land ? 6 : 0),
				look: kf(t, [[12.4, 0.9], [12.9, 0.9]]),
				lookY: 0.2,
				lid: faceHit && t < 13.8 ? 0.6 : 0,
				brow: -0.6,
				mouth: faceHit ? (bellyHit ? 'O' : 'A') : 'sad',
				turn: 0.4,
				squint: (t > 13.25 && t < 13.7) || (t > 14.25 && t < 14.6),
				armL: [20 + bend * 40 + dive * 120, 40 + bend * 60],
				armR: [20 + bend * 40 + dive * 140, 40 + bend * 60],
				lean: -back * 10 + bend * 18 - dive * 60 * (t < land ? 1 : 0) + wob(t, land, 10) + wob(t, 13.45, 8, 0.8),
				rootY: Math.sin(dive * Math.PI) * 80 - (t > land ? 10 : 0),
				legL: [-4 - wob(t, 13.45, 12, 0.8) - wob(t, land, 12), 3 + bend * 20],
				legR: [4 + wob(t, 13.65, 12, 0.8) + wob(t, land + 0.15, 12), 3 + bend * 20],
				headTilt: -back * 14 + bend * 8 + wob(t, land, 8) + drift(t, 5, 2),
			};
			const ball = (a: number, k: number, tx: number, ty: number) => {
				if (k <= 0 || k >= 1) return null;
				return <Ball x={1040 + (tx - 1040) * k} y={GG - 30 - Math.sin(k * Math.PI) * 160 + (ty - GG + 30) * k} r={22} rot={k * 600} />;
			};
			return (
				<Garages t={t} dawn={1}>
					<Puddle x={300} y={GG + 40} splash={kf(t, [[land, 0], [land + 0.6, 1]])} />
					<Post x={300} />
					<Post x={760} />
					<Kid {...pb} />
					<Kid {...go} />
					{ball(12.9, k1, gx + 10, GG - 430)}
					{ball(13.9, k2, gx, GG - 260)}
					{ball(14.8, k3, 120, GG - 200)}
					{t > 13.25 && t < 13.9 && <Ball x={kf(t, [[13.25, gx + 10], [13.9, 900]])} y={kf(t, [[13.25, GG - 430], [13.9, GG - 30, 'in']])} r={22} rot={t * 400} />}
					{t > 14.25 && t < 14.8 && <Ball x={kf(t, [[14.25, gx], [14.8, 820]])} y={GG - 30} r={22} rot={t * 300} />}
				</Garages>
			);
		},
		subY: 1660,
	},
	/* 5. «Я думал, он научит меня бить» — lying in the puddle, getting up; Palych walks over */
	{
		t0: 16.6,
		cam: [560, 1340, 1.6],
		plate: 'ДЕНЬ 1 · 6:21',
		draw: (t) => {
			const up = kf(t, [[17.2, 0], [18.2, 1, 'io']]);
			const m = talk(t, 'narr');
			const go: KidProps = {...GO(true, {messy: 0.3}), x: 640, y: GG - 4 + (1 - up) * 160, look: 0.9, lookY: 0.2, lid: 0.45, brow: -0.4, mouth: m ?? 'sad', turn: 0.4, lean: (1 - up) * -70 + wob(t, 18.2, 6), armL: [20 + (1 - up) * 60, 40], armR: [20 + (1 - up) * 60, 40], legL: [-4 - wob(t, 18.2, 10), 3 + (1 - up) * 60], legR: [4, 3 + (1 - up) * 60], headTilt: drift(t, 5, 2) + nod(t, 19.0, 0.5, 4)};
			const pb: KidProps = {...PAL, x: 840, y: GG - 4, look: -1, lookY: 0.3, lid: 0.3, brow: 0.7, mouth: 'sad', turn: -0.4, headTilt: drift(t, 31, 2), armL: [16, 30], armR: [24, 70], handR: 'point'};
			return (
				<Garages t={t} dawn={1}>
					<Puddle x={600} y={GG + 30} />
					<Post x={300} />
					<Kid {...go} />
					<Kid {...pb} />
					<Ball x={960} y={GG - 22} r={22} />
				</Garages>
			);
		},
		subY: 1660,
	},
	/* 6. «Сказал: пока не поймёшь…» — Palych close, finger up; Gosha nods */
	{
		t0: 20.6,
		cam: [640, 1250, 2.0],
		plate: 'ДЕНЬ 1 · 6:22',
		draw: (t) => {
			const pb: KidProps = {...PAL, x: 780, y: GG - 4, look: -0.8, lookY: 0.1, lid: 0.3, brow: kf(t, [[20.9, 0.4], [21.3, 0.9]]), mouth: 'sad', turn: -0.4, headTilt: drift(t, 31, 2) + nod(t, 21.7, 0.5, 5) + nod(t, 23.9, 0.5, 5), armL: [16, 30], armR: [kf(t, [[20.8, 16], [21.1, 120, 'out']]), kf(t, [[20.8, 30], [21.1, 150]]) + Math.sin(t * 8) * 6], handR: 'point'};
			const go: KidProps = {...GO(true, {messy: 0.3}), x: 480, y: GG - 4, look: 0.9, lookY: -0.3, lid: kf(t, [[22.0, 0.1], [23.0, 0], [23.9, 0.4]]), brow: -0.5, mouth: 'X', turn: 0.5, headTilt: drift(t, 5, 2) + nod(t, 24.4, 0.5, 6), armL: [12, 20], armR: [12, 20], legL: [-2 + Math.sin(t * 2.2) * 3, 3], legR: [2, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...go} />
					<Kid {...pb} />
				</Garages>
			);
		},
		subY: 1640,
	},
	/* 7. evening at home: reaches for the phone — it is not there; strokes the empty desk; sister in the door */
	{
		t0: 25.5,
		cam: [880, 1180, 1.5],
		plate: 'ВЕЧЕР · БЕЗ ТЕЛЕФОНА',
		draw: (t) => {
			const reach = kf(t, [[25.8, 0], [26.2, 1, 'out'], [27.2, 1], [27.5, 0.6]]);
			const stroke = t > 26.2 && t < 27.3 ? Math.sin((t - 26.2) * 8) * 30 : 0;
			const gb: KidProps = {...GO(false, {messy: 0}), x: DESK_X - 60, y: RFY - 4, look: kf(t, [[25.6, 0.6], [27.5, 0.6], [27.7, -0.9], [28.6, -0.9], [28.8, 1]]), lookY: kf(t, [[25.6, 0.6], [27.5, 0.6], [27.7, 0]]), lid: kf(t, [[25.6, 0.2], [26.6, 0.5], [28.7, 0], [29.4, 0.1]]), brow: kf(t, [[26.4, 0], [26.8, 0.5]]), mouth: talk(t, 'narr') ?? 'sad', turn: kf(t, [[27.5, 0.4], [27.7, -0.4], [28.6, -0.4], [28.8, 0.6]]), headTilt: drift(t, 5, 2) + (t > 26.4 && t < 27.4 ? 6 : 0)};
			const ra = reachArm(gb, 1, DESK_X + 40 + stroke, RFY - 318);
			const go: KidProps = {...gb, armR: [kf(reach, [[0, 16], [1, ra[0]]]), kf(reach, [[0, 30], [1, ra[1]]])], handR: 'open', armL: [12 + Math.sin(t * 1.4) * 3, 20]};
			const sisIn = kf(t, [[28.6, 0], [29.0, 1, 'out']]);
			const sis: KidProps = {...SIS, x: 1150 + (1 - sisIn) * 200, y: RFY - 4, look: -1, lookY: 0, lid: 0, mouth: 'smile', turn: -0.4, armL: [16, 30], armR: [kf(t, [[29.3, 16], [29.5, 150]]), kf(t, [[29.3, 30], [29.5, 40]]) + Math.sin(t * 12) * 14 * (t > 29.5 ? 1 : 0)], handR: 'open', headTilt: drift(t, 51, 3)};
			return (
				<GoshaRoom t={t} night={0.75} door={1} clean={0.6} front={<Kid {...sis} />}>
					<Desk />
					{/* empty dust outline where the phone used to lie */}
					<rect x={DESK_X + 10} y={RFY - 312} width={60} height={10} rx={3} fill="none" stroke="#c8b8a0" strokeWidth={3} strokeDasharray="6 6" />
					<Kid {...go} />
				</GoshaRoom>
			);
		},
		over: (t) => {
			const k = ramp(t, 27.7, 28.0) * (1 - ramp(t, 28.6, 28.8));
			return k > 0 ? (
				<g opacity={k} transform="translate(250 560)">
					<rect x={-160} y={-70} width={320} height={140} rx={24} fill="#f3ede2" stroke={OL} strokeWidth={5} />
					<text y={20} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={54} fill="#2a1d16">
						БАЛКОН?!
					</text>
				</g>
			) : null;
		},
		subY: 1560,
	},
	/* 8. Gosha reads a book on the chair; Mum opens the door — «Гоша… ты читаешь?» */
	{
		t0: 31.6,
		cam: [1060, 1180, 1.45],
		plate: 'ВЕЧЕР · БЕЗ ТЕЛЕФОНА',
		draw: (t) => {
			const open = kf(t, [[32.0, 0], [32.45, 1, 'out']]);
			const momX = 1330;
			const mb: KidProps = {...MAMA, x: momX, y: RFY - 4, look: -1, lookY: 0.3, lid: 0, brow: 0.8, mouth: talk(t, 'mom') ?? 'O', turn: -0.5, headTilt: drift(t, 21, 2) - 4};
			const handX = RDOOR.x1 - (RDOOR.x1 - RDOOR.x0) * (1 - open) + 18;
			const doorArm = open < 1 ? reachArm(mb, -1, handX, RDOOR.handleY) : reachArm(mb, -1, RDOOR.x0 + 6, RDOOR.handleY - 30);
			const cheek = kf(t, [[33.2, 0], [33.5, 1, 'out']]);
			const ch = reachArm(mb, 1, momX + 30, RFY - 4 - 0.5 * 600);
			const mom: KidProps = {...mb, armL: doorArm, handL: 'open', armR: [kf(cheek, [[0, 10], [1, ch[0]]]), kf(cheek, [[0, 20], [1, ch[1]]])], handR: 'open'};
			const gb: KidProps = {...GO(false, {messy: 0}), x: 820, y: RFY - 4, look: kf(t, [[32.5, 0], [33.0, 1]]), lookY: kf(t, [[32.5, 0.5], [33.0, 0]]), lid: kf(t, [[32.5, 0.35], [33.0, 0.1]]), brow: kf(t, [[33.0, 0], [33.3, 0.4]]), mouth: 'X', turn: kf(t, [[32.5, 0], [33.0, 0.6]]), headTilt: drift(t, 5, 2) + shake(t, 34.2, 34.8, 4)};
			const bR = reachArm(gb, 1, 820 + 30, RFY - 4 - 0.42 * 470);
			const bL = reachArm(gb, -1, 820 - 50, RFY - 4 - 0.42 * 450);
			const go: KidProps = {...gb, armR: bR, armL: bL, handR: 'fist', handL: 'open', hold: <Book />, holdRot: Math.sin(t * 1.5) * 3};
			return (
				<GoshaRoom t={t} night={0.6} clean={0.6} door={open} front={<Kid {...mom} />}>
					<Desk />
					<Kid {...go} />
				</GoshaRoom>
			);
		},
		subY: 1560,
	},
	/* ---------------- AD ---------------- */
	/* 9. Palych hands over the phone: «на десять минут» */
	{
		t0: 35.4,
		cam: [700, 1260, 1.6],
		plate: 'ДЕНЬ 6 · 10 МИНУТ',
		draw: (t) => {
			const give = kf(t, [[35.8, 0], [36.4, 1, 'out']]);
			const pass = t > 37.0;
			const pb: KidProps = {...PAL, x: 900, y: GG - 4, look: -1, lookY: 0.2, lid: 0.3, brow: 0.6, mouth: 'sad', turn: -0.4, headTilt: drift(t, 31, 2) + nod(t, 37.4, 0.5, 4)};
			const meet: [number, number] = [700, GG - 4 - 0.5 * 330];
			const pr = reachArm(pb, 1, meet[0] + 10, meet[1]);
			const back = kf(t, [[37.0, 0], [37.4, 1]]);
			const pal: KidProps = {...pb, armR: pass ? [kf(back, [[0, pr[0]], [1, 16]]), kf(back, [[0, pr[1]], [1, 30]])] : [kf(give, [[0, 16], [1, pr[0]]]), kf(give, [[0, 30], [1, pr[1]]])], handR: 'fist', hold: pass ? undefined : <HPhone />, holdRot: 0, armL: [16, 30]};
			const gb: KidProps = {...GO(true), x: 560, y: GG - 4, look: kf(t, [[35.6, 0.9], [37.0, 0.9], [37.4, 0]]), lookY: kf(t, [[35.6, 0.2], [37.4, 0.6]]), lid: 0, brow: 0.4, mouth: 'smile', turn: 0.5, headTilt: drift(t, 5, 2)};
			const gr = reachArm(gb, 1, meet[0] - 10, meet[1] + 6);
			const take = kf(t, [[36.4, 0], [36.8, 1, 'out']]);
			const go: KidProps = pass ? {...gb, ...phoneUp(gb, kf(t, [[37.0, 0.3], [37.5, 1]]))} : {...gb, armR: [kf(take, [[0, 16], [1, gr[0]]]), kf(take, [[0, 30], [1, gr[1]]])], handR: 'open', armL: [14, 24]};
			return (
				<Garages t={t} dawn={0.6} lift={1}>
					<Kid {...go} />
					<Kid {...pal} />
				</Garages>
			);
		},
		over: (t) => {
			if (t < 38.6) return null;
			const noNet = kf(t, [[39.4, 0], [39.7, 1, 'out']]);
			const k = ramp(t, 38.6, 38.85);
			return (
				<g opacity={k}>
					<path d="M 330 1060 L 650 700 L 930 700 Z" fill="#fff" opacity={0.12} />
					<circle cx={330} cy={1060} r={34} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />
					<PhoneBig x={790} y={480} k={0.44} s={{k: 'vid', state: 'loading', noNet}} t={t} />
				</g>
			);
		},
	},
	/* 10. POV: finger on the helmet */
	{
		t0: 40.3,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => {
			const PX = 540;
			const PY = 860;
			const K = 0.95;
			const hy = PY + (540 - SH / 2) * K;
			const fin = kf(t, [[40.4, 0], [40.85, 1, 'io'], [41.4, 1], [41.75, 0]]);
			const press = kf(t, [[40.85, 0], [40.95, 1], [41.15, 0]]);
			const on = kf(t, [[40.95, 0], [41.3, 1, 'out']]);
			return (
				<g>
					<HoldBack x={PX} y={PY} k={K} sleeve={GOSHA_FIT.top} sleeveSh={GOSHA_FIT.topSh} />
					<PhoneBig x={PX} y={PY} k={K} s={{k: 'ares', on, press: t > 40.95 ? kf(t, [[40.95, 0], [41.4, 1]]) : 0}} t={t} />
					<HoldHand x={PX} y={PY} k={K} />
					{fin > 0 && <Finger x={PX + (1 - fin) * 520} y={hy + (1 - fin) * 900 + press * 6} k={1} press={press} sleeve={GOSHA_FIT.top} />}
				</g>
			);
		},
		subY: 1740,
	},
	/* 11. POV: the match plays */
	{
		t0: 41.8,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => (
			<g>
				<HoldBack x={540} y={860} k={0.95} sleeve={GOSHA_FIT.top} sleeveSh={GOSHA_FIT.topSh} />
				<PhoneBig x={540} y={860} k={0.95} s={{k: 'vid', state: 'play', prog: kf(t, [[41.8, 0.05], [42.6, 0.3]])}} t={t} />
				<HoldHand x={540} y={860} k={0.95} />
			</g>
		),
		subY: 1740,
	},
	/* 12. Ares card */
	{
		t0: 42.6,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#070505" />,
		html: (t, lt) => <AresCard lt={lt} />,
		noSubs: true,
		grade: 0,
	},
	/* 13. Palych watches over his shoulder — and for once does not grumble */
	{
		t0: 44.55,
		cam: [700, 1220, 2.0],
		plate: 'ДЕНЬ 6 · 10 МИНУТ',
		draw: (t) => {
			const lean = kf(t, [[44.7, 0], [45.3, 1, 'io']]);
			const smile = t > 46.8;
			const gb: KidProps = {...GO(true), x: 620, y: GG - 4, look: 0.2, lookY: 0.6, lid: 0, brow: 0.5, mouth: kf(t, [[45.4, 0], [45.5, 1]]) > 0.5 ? 'smile' : 'O', turn: 0.2, headTilt: drift(t, 5, 2) + shake(t, 46.0, 46.6, 3)};
			const go = {...gb, ...phoneUp(gb)};
			const pal: KidProps = {...PAL, x: 800 - lean * 40, y: GG - 4, look: -0.8, lookY: 0.6, lid: 0.25, brow: smile ? 0 : 0.5, mouth: smile ? 'smile' : 'X', turn: -0.4, lean: -lean * 8, headTilt: drift(t, 31, 2) - lean * 6 + nod(t, 47.6, 0.6, 5), armL: [16, 30], armR: [30, 110], handR: 'fist'};
			return (
				<Garages t={t} dawn={0.6} lift={1}>
					<Kid {...pal} />
					<Kid {...go} />
				</Garages>
			);
		},
	},
	/* ---------------- montage ---------------- */
	/* 14. every morning: dragging a tyre on a rope, side view */
	{
		t0: 49.0,
		cam: [560, 1330, 1.4],
		plate: plateDays,
		draw: (t) => {
			const ph = (t - 49) * Math.PI * 2 * 0.9;
			const gx = 230 + 0.42 * sideWalkX(ph, 0.9) * 0.8;
			return (
				<Garages t={t} dawn={1}>
					<path d={`M ${gx - 30} ${GG - 250} Q ${gx - 110} ${GG - 110} ${gx - 190} ${GG - 60}`} fill="none" stroke="#c8a870" strokeWidth={9} />
					<Tyre x={gx - 220} y={GG + 4} rot={-80} s={0.75} />
					<Side x={gx} y={GG - 4} s={0.46} outfit={GOSHA_FIT} spiky={0.2} phase={ph} walk={0.9} tilt={8} look={0.8} lid={0.4} brow={0.6} mouth="sad" headS={1.15} armNear={[40, 80]} armFar={[30, 70]} />
					<Kid {...PAL} x={880} y={GG - 4} look={-0.9} lookY={0.2} lid={0.35} brow={0.7} mouth="sad" turn={-0.5} armL={[30, 120]} armR={[30, 120]} headTilt={drift(t, 31, 2)} />
				</Garages>
			);
		},
		subY: 1660,
	},
	/* 15. jump over the bench — lands and sways */
	{
		t0: 52.8,
		cam: [560, 1320, 1.4],
		plate: plateDays,
		draw: (t) => {
			const j = kf(t, [[53.0, 0], [53.55, 1, 'io']]);
			const land = 53.55;
			const go: KidProps = {...GO(true), x: 300 + j * 420, y: GG - 4, rootY: Math.sin(j * Math.PI) * 220, look: 0.8, lookY: 0.4, lid: 0.1, brow: -0.3, mouth: j > 0 && j < 1 ? 'A' : t > land ? 'O' : 'X', turn: 0.4, armL: [40 + Math.sin(j * Math.PI) * 90, 30], armR: [40 + Math.sin(j * Math.PI) * 90, 30], legL: [-10 - Math.sin(j * Math.PI) * 30, 3 + Math.sin(j * Math.PI) * 60], legR: [10 + Math.sin(j * Math.PI) * 30, 3 + Math.sin(j * Math.PI) * 60], lean: wob(t, land, 12), headTilt: wob(t, land, 8) + drift(t, 5, 2)};
			return (
				<Garages t={t} dawn={1}>
					<Bench x={510} y={GG} />
					<Kid {...go} />
				</Garages>
			);
		},
		subY: 1660,
	},
	/* 16. day 20: the first caught ball — Palych nods once */
	{
		t0: 54.3,
		cam: [640, 1300, 1.5],
		plate: plateDays,
		draw: (t) => {
			const fly = kf(t, [[54.6, 0], [55.6, 1]]);
			const catchT = 55.6;
			const caught = t > catchT;
			const gb: KidProps = {...GO(true), x: 420, y: GG - 4, look: 0.9, lookY: caught ? 0.3 : -0.1, lid: 0, brow: caught ? 0.6 : -0.3, mouth: caught && t > 56.0 ? 'smile' : 'O', turn: 0.4, legL: [-10 - wob(t, catchT, 8, 0.6), 3], legR: [10, 3], headTilt: drift(t, 5, 2) + wob(t, catchT, 5, 0.6), lean: -wob(t, catchT, 5, 0.6)};
			const target: [number, number] = [470, GG - 4 - 0.42 * 640];
			const ra = reachArm(gb, 1, target[0] + 10, target[1]);
			const la = reachArm(gb, -1, target[0] - 30, target[1] + 10);
			const up = kf(t, [[55.1, 0], [55.5, 1, 'out']]);
			const go: KidProps = {...gb, armR: [kf(up, [[0, 16], [1, ra[0]]]), kf(up, [[0, 30], [1, ra[1]]])], armL: [kf(up, [[0, 16], [1, la[0]]]), kf(up, [[0, 30], [1, la[1]]])], handR: 'open', handL: 'open', hold: caught ? <Ball x={-12} y={-20} r={44} /> : undefined, holdRot: 0};
			const pal: KidProps = {...PAL, x: 920, y: GG - 4, look: -0.9, lookY: 0.2, lid: 0.35, brow: 0.5, mouth: 'X', turn: -0.5, headTilt: drift(t, 31, 2) + nod(t, 57.0, 0.7, 9), legL: [-2 - kf(t, [[54.3, 0], [54.6, 40], [54.8, 0]]), 3], legR: [2, 3], armL: [30, 120], armR: [30, 120]};
			return (
				<Garages t={t} dawn={1}>
					<Post x={260} />
					<Post x={620} />
					<Kid {...pal} />
					<Kid {...go} />
					{!caught && fly > 0 && <Ball x={900 + (target[0] - 900) * fly} y={GG - 30 - Math.sin(fly * Math.PI) * 160 + (target[1] - GG + 30) * fly} r={22} rot={fly * 700} />}
				</Garages>
			);
		},
		over: (t) => {
			const k = ramp(t, 56.95, 57.2) * (1 - ramp(t, 58.7, 59.0));
			return k > 0 ? (
				<g opacity={k} transform="translate(800 560) rotate(-4)">
					<rect x={-150} y={-60} width={300} height={120} rx={20} fill="#fbd75e" stroke={OL} strokeWidth={5} />
					<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={60} fill="#2a1d16">
						КИВОК ×1
					</text>
				</g>
			) : null;
		},
		subY: 1660,
	},
	/* 17. Liza runs past the garages with her dog — Gosha's head follows her; the ball hits his face */
	{
		t0: 59.5,
		cam: (lt) => [kf(lt, [[0, 540], [8.5, 640]]), 1330, 1.35],
		plate: 'ДЕНЬ 25 · 6:40',
		draw: (t) => {
			const ph = (t - 59.5) * Math.PI * 2 * 1.3;
			const lx = 0 + 0.42 * sideWalkX(ph, 1) * 1.1 + (t - 59.5) * 20;
			const lizaX = Math.min(lx, 1500);
			const watch = kf(t, [[60.6, 0], [61.0, 1]]);
			const hitT = 65.9;
			const hit = t > hitT;
			const fly = kf(t, [[65.1, 0], [hitT, 1]]);
			const gx = 760;
			const look = Math.max(-1, Math.min(1, (lizaX - gx) / 300));
			const go: KidProps = {...GO(true), x: gx - (hit ? kf(t, [[hitT, 0], [hitT + 0.3, 30]]) : 0), y: GG - 4, look: watch ? look : 0.9, lookY: 0.1, lid: hit ? 0.6 : 0, brow: watch ? 0.6 : 0, mouth: hit ? 'A' : watch ? 'smile' : 'X', turn: watch ? Math.max(-0.6, Math.min(0.6, look * 0.6)) : 0.4, squint: hit && t < hitT + 0.6, headTilt: (hit ? -14 * (1 - kf(t, [[hitT, 0], [hitT + 1, 1]])) : 0) + drift(t, 5, 2) - look * 4, lean: hit ? -wob(t, hitT, 9) - 6 : 0, legL: [-4 - wob(t, hitT, 12), 3], legR: [4 + wob(t, hitT + 0.15, 12), 3], armL: [16, 30], armR: [16, 30]};
			return (
				<Garages t={t} dawn={1}>
					<Post x={620} />
					<Post x={920} />
					<Kid {...go} />
					<Side x={lizaX} y={GG + 60} s={0.42} outfit={LIZA} female young phase={ph} walk={1} look={0.8} lid={0} mouth="smile" headS={1.05} tilt={6} />
					<Dog x={lizaX + 130} y={GG + 66} s={0.55} t={t} run={1} />
					{fly > 0 && !hit && <Ball x={-100 + (gx - -100) * fly} y={GG - 30 - Math.sin(fly * Math.PI) * 140 + (GG - 4 - 0.42 * 880 - GG + 30) * fly} r={22} rot={fly * 600} />}
					{hit && t < hitT + 0.7 && <Ball x={kf(t, [[hitT, gx], [hitT + 0.7, gx - 260]])} y={kf(t, [[hitT, GG - 380], [hitT + 0.7, GG - 30, 'in']])} r={22} rot={t * 500} />}
				</Garages>
			);
		},
		over: (t) => {
			const n = Math.round(kf(t, [[64.0, 1], [65.8, 40]]));
			if (t < 63.9) return null;
			return (
				<g transform="translate(820 560) rotate(5)">
					<rect x={-150} y={-60} width={300} height={120} rx={20} fill="#fa625b" stroke={OL} strokeWidth={5} />
					<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={60} fill="#fff">
						ПРОПУЩЕНО: {n}
					</text>
				</g>
			);
		},
		subY: 1660,
	},
	/* 18. Liza stops, laughs kindly and waves — «Привет, вратарь!» */
	{
		t0: 67.7,
		cam: [600, 1300, 1.75],
		plate: 'ДЕНЬ 25 · 6:41',
		draw: (t) => {
			const wave = t > 70.9 ? Math.sin((t - 70.9) * 12) * 18 : 0;
			const lz: KidProps = {...LZ, x: 440, y: GG - 4, look: 0.9, lookY: 0, lid: t > 68.5 && t < 69.6 ? 0.4 : 0, brow: 0.3, mouth: talk(t, 'liza') ?? 'smile', turn: 0.45, headTilt: drift(t, 41, 3) + (t > 68.5 && t < 69.5 ? Math.sin(t * 20) * 3 : 0) + 4, armL: [12 + Math.sin(t * 1.6) * 3, 20], armR: [kf(t, [[70.6, 16], [70.9, 140, 'out']]), kf(t, [[70.6, 30], [70.9, 40]]) + wave], handR: 'open', legL: [-2 + Math.sin(t * 2.4) * 3, 3], legR: [2, 3]};
			const go: KidProps = {...GO(true), x: 740, y: GG - 4, look: -0.9, lookY: 0, lid: 0, brow: 0.7, mouth: t > 70.9 ? 'smile' : 'O', turn: -0.5, headTilt: drift(t, 5, 2) - 4, armL: [16, 30], armR: [kf(t, [[71.3, 16], [71.6, 60]]), kf(t, [[71.3, 30], [71.6, 90]])], handR: 'open'};
			return (
				<Garages t={t} dawn={1}>
					<Dog x={330} y={GG + 30} s={0.6} t={t} sit />
					<Kid {...lz} />
					<Kid {...go} />
				</Garages>
			);
		},
		subY: 1640,
	},
	/* 19. Palych grumbles: «Влюбился — значит, в ворота не смотришь» */
	{
		t0: 72.4,
		cam: [700, 1240, 1.9],
		plate: 'ДЕНЬ 25 · 6:42',
		draw: (t) => {
			const pal: KidProps = {...PAL, x: 820, y: GG - 4, look: -0.9, lookY: 0.2, lid: 0.35, brow: 0.8, mouth: talk(t, 'palych') ?? 'sad', turn: -0.5, headTilt: drift(t, 31, 2) + shake(t, 74.8, 75.8, 6), armL: [16, 30], armR: [kf(t, [[72.8, 16], [73.1, 60]]), kf(t, [[72.8, 30], [73.1, 120]])], handR: 'point'};
			const go: KidProps = {...GO(true), x: 520, y: GG - 4, look: kf(t, [[72.5, -0.9], [73.0, 0.9]]), lookY: 0.4, lid: 0.3, brow: 0.5, mouth: 'X', turn: kf(t, [[72.5, -0.4], [73.0, 0.4]]), headTilt: drift(t, 5, 2) - 6, armL: [16, 30], armR: [kf(t, [[73.4, 16], [73.7, 150]]), kf(t, [[73.4, 30], [73.7, 150]])], handR: 'open', legL: [-2 - kf(t, [[73.2, 0], [73.5, 14]]), 3], legR: [2, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...go} />
					<Kid {...pal} />
				</Garages>
			);
		},
		subY: 1640,
	},
	/* 20. Timur films Gosha on his phone and laughs; two lads with him */
	{
		t0: 76.15,
		cam: [700, 1270, 1.5],
		plate: 'ДЕНЬ 25 · 6:45',
		draw: (t) => {
			const laugh = Math.sin(t * 16) * 3;
			const tb: KidProps = {...TIM, x: 790, y: GG - 4, look: -0.7, lookY: 0.3, lid: 0.35, brow: 0.4, mouth: talk(t, 'timur') ?? 'smile', turn: -0.4, headTilt: drift(t, 11, 2) + laugh};
			const tim = {...tb, ...phoneUp(tb)};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...GO(true)} x={360} y={GG - 4} look={0.9} lookY={0.1} lid={0.3} brow={0.6} mouth="sad" turn={0.5} armL={[16, 30]} armR={[16, 30]} headTilt={drift(t, 5, 2)} />
					<Kid id="k2" x={600} y={GG - 4} s={0.4} outfit={KID2} look={-0.6} lookY={0.2} mouth="A" lid={0.5} armL={[30, 110]} armR={[30, 110]} headTilt={laugh * 1.5} />
					<Kid {...tim} />
					<Kid id="k3" x={980} y={GG - 4} s={0.4} outfit={KID3} look={-0.8} lookY={0.2} mouth="smile" lid={0.4} armL={[16, 30]} armR={[kf(t, [[76.6, 16], [76.9, 70]]), 120]} handR="point" headTilt={-laugh} />
				</Garages>
			);
		},
		subY: 1660,
	},
	/* 21. the district chat: the video, the views climb — «Даже мама» */
	{
		t0: 79.8,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1a1c26" />,
		over: (t) => {
			const v = Math.round(kf(t, [[80.0, 12], [82.3, 4800]]));
			return (
				<g transform="translate(540 860)">
					<rect x={-330} y={-560} width={660} height={1120} rx={60} fill="#1c1a1e" stroke={OL} strokeWidth={8} />
					<rect x={-300} y={-520} width={600} height={1040} rx={30} fill="#e8eef4" />
					<rect x={-300} y={-520} width={600} height={110} rx={30} fill="#4a7ab0" />
					<text x={0} y={-450} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#fff">
						ЧАТ РАЙОНА · 3 412
					</text>
					<rect x={-270} y={-380} width={540} height={560} rx={24} fill="#fff" stroke="#c8d0d8" strokeWidth={3} />
					<text x={-240} y={-330} fontFamily={COND} fontWeight={700} fontSize={36} fill="#c9473a">
						Тимур
					</text>
					<text x={-240} y={-280} fontFamily={COND} fontWeight={700} fontSize={38} fill="#2a2a30">
						Плесень на дрессировке у деда
					</text>
					<rect x={-240} y={-250} width={480} height={300} rx={14} fill="#6a5070" />
					<ellipse cx={-20} cy={-60} rx={140} ry={40} fill="#3a3836" />
					<circle cx={-40} cy={-150} r={36} fill={SKIN} stroke={OL} strokeWidth={4} />
					<rect x={-70} y={-118} width={60} height={70} rx={10} fill={GOSHA_FIT.top} stroke={OL} strokeWidth={4} />
					<circle cx={60} cy={-110} r={20} fill="#fff" stroke={OL} strokeWidth={3} />
					<circle cx={0} cy={-100} r={44} fill="rgba(0,0,0,0.45)" />
					<path d="M -14 -122 L 22 -100 L -14 -78 Z" fill="#fff" />
					<text x={-240} y={110} fontFamily={COND} fontWeight={700} fontSize={40} fill="#2a2a30">
						👁 {v.toLocaleString('ru-RU')}   😂 {Math.round(v / 9)}
					</text>
					{t > 82.4 && (
						<g opacity={ramp(t, 82.4, 82.7)}>
							<rect x={-270} y={220} width={540} height={130} rx={24} fill="#fbe3ea" stroke="#e8a0a8" strokeWidth={3} />
							<text x={-240} y={270} fontFamily={COND} fontWeight={700} fontSize={34} fill="#b8586c">
								Мама
							</text>
							<text x={-240} y={320} fontFamily={COND} fontWeight={700} fontSize={36} fill="#2a2a30">
								Гоша, это ты?? 😳
							</text>
						</g>
					)}
				</g>
			);
		},
		subY: 1660,
	},
	/* 22. Palych comes out of the garage, steps up to Timur: «В субботу. Пять пенальти.» */
	{
		t0: 83.9,
		cam: [720, 1260, 1.45],
		plate: 'ДЕНЬ 25 · 6:46',
		draw: (t) => {
			const step = kf(t, [[84.0, 0], [84.9, 1, 'io']]);
			const sph = Math.min(1, step) * Math.PI * 3;
			const pb: KidProps = {...PAL, x: 640 + step * 120, y: GG - 4, look: 0.9, lookY: 0.1, lid: 0.25, brow: 0.9, mouth: talk(t, 'palych') ?? 'sad', turn: 0.5, headTilt: drift(t, 31, 2) + nod(t, 85.4, 0.4, 5) + nod(t, 87.5, 0.4, 5), legL: [-2 - Math.max(0, Math.sin(sph)) * 22 * (step < 1 ? 1 : 0), 3], legR: [2 + Math.max(0, -Math.sin(sph)) * 22 * (step < 1 ? 1 : 0), 3]};
			const point = kf(t, [[86.5, 0], [86.8, 1, 'out'], [87.4, 1], [87.6, 0]]);
			const toGosha = kf(t, [[87.4, 0], [87.6, 1, 'out'], [88.3, 1], [88.5, 0]]);
			const pal: KidProps = {...pb, armR: point > 0 ? [16 + point * 70, 30 + point * 50] : [kf(t, [[85.2, 16], [85.4, 50], [86.0, 50], [86.2, 16]]), kf(t, [[85.2, 30], [85.4, 90], [86.0, 90], [86.2, 30]])], handR: point > 0 ? 'point' : 'open', armL: [16 + toGosha * 70, 30 + toGosha * 50], handL: 'point'};
			const tim: KidProps = {...TIM, x: 1020, y: GG - 4, look: -0.9, lookY: 0.1, lid: kf(t, [[84.4, 0.35], [84.8, 0]]), brow: kf(t, [[84.4, 0.4], [84.8, -0.3]]), mouth: t > 84.6 ? 'O' : 'smile', turn: -0.5, headTilt: drift(t, 11, 2), legL: [-2 - kf(t, [[84.6, 0], [84.9, 18]]), 3], legR: [2, 3], armL: [16, 30], armR: [30, 110], hold: <HPhone glow={0.4} />, holdRot: 0, handR: 'fist'};
			const go: KidProps = {...GO(true), x: 430, y: GG - 4, look: 0.9, lookY: 0, lid: kf(t, [[88.0, 0.1], [88.3, 0]]), brow: 0.4, mouth: 'O', turn: 0.4, headTilt: drift(t, 5, 2), armL: [16, 30], armR: [16, 30]};
			return (
				<Garages t={t} dawn={1} lift={1}>
					<Kid {...go} />
					<Kid {...pal} />
					<Kid {...tim} />
				</Garages>
			);
		},
		subY: 1660,
	},
	/* 23. Gosha understands: «мой» — это я. Eyes wide, points at himself */
	{
		t0: 91.3,
		cam: [560, 1130, 2.4],
		plate: 'ДЕНЬ 25 · 6:46',
		draw: (t) => {
			const gb: KidProps = {...GO(true), x: 560, y: GG - 4, look: kf(t, [[91.4, 0.9], [92.8, 0.9], [93.0, 0]]), lookY: kf(t, [[92.8, 0], [93.0, -0.2]]), lid: 0, brow: kf(t, [[92.6, 0], [93.0, 0.9]]), mouth: talk(t, 'narr') ?? 'O', turn: kf(t, [[92.8, 0.5], [93.0, 0]]), headTilt: drift(t, 5, 2)};
			const self = reachArm(gb, 1, 560 + 10, GG - 4 - 0.42 * 560);
			const p = kf(t, [[93.4, 0], [93.7, 1, 'out']]);
			const go: KidProps = {...gb, armR: [kf(p, [[0, 16], [1, self[0]]]), kf(p, [[0, 30], [1, self[1]]])], handR: 'point', armL: [16, 30], legL: [-2 - kf(t, [[93.2, 0], [93.5, 12]]), 3], legR: [2, 3], lean: -kf(t, [[93.2, 0], [93.5, 3]])};
			return (
				<Garages t={t} dawn={1} lift={1}>
					<Kid {...go} />
				</Garages>
			);
		},
		subY: 1640,
	},
	/* 24. the choice: А / Б / В */
	{
		t0: 95.6,
		cam: [640, 1300, 1.2],
		plate: 'ДО СУББОТЫ · 5 ДНЕЙ',
		draw: (t) => (
			<Garages t={t} dawn={0.7} lift={1} inside={<Kid {...PAL} x={700} y={GG - 4} look={-0.6} lookY={0} lid={0.35} brow={0.8} mouth="sad" turn={-0.3} armL={[30, 120]} armR={[30, 120]} headTilt={drift(t, 31, 2)} />}>
				<Post x={240} />
				<Kid {...GO(true)} x={430} y={GG - 4} look={0} lookY={-0.2} lid={0.1} brow={-0.4} mouth={talk(t, 'narr') ?? 'X'} armL={[16, 30]} armR={[16, 30]} headTilt={drift(t, 5, 2)} />
				<Kid {...TIM} x={1010} y={GG - 4} look={-0.8} lookY={0} lid={0.3} brow={0.4} mouth="smile" turn={-0.5} armR={[30, 110]} hold={<Ball x={0} y={-10} r={44} />} holdRot={0} armL={[16, 30]} />
			</Garages>
		),
		over: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.5 * ramp(t, 97.5, 97.9)} />
				<Choice y={560} letter="А" title="БИТЬ ПЕНАЛЬТИ САМОМУ" sub="риск, но он знает страх вратаря" c="#fbd75e" k={ramp(t, 97.7, 98.05)} />
				<Choice y={800} letter="Б" title="ВСТАТЬ В ВОРОТА" sub="Палыч учил именно этому" c="#9ad0ff" k={ramp(t, 98.2, 98.55)} />
				<Choice y={1040} letter="В" title="ТАЙНО ТРЕНИРОВАТЬСЯ НОЧЬЮ" sub="без Палыча, по видео" c="#f9a487" k={ramp(t, 98.7, 99.05)} />
			</g>
		),
		subY: 1440,
	},
	/* 25. end card */
	{
		t0: 100.1,
		cam: [600, 1300, 1.1],
		draw: (t) => (
			<Garages t={t} dawn={0.7} lift={1} inside={<Kid {...PAL} x={700} y={GG - 4} look={-0.6} lookY={0} lid={0.35} brow={0.8} mouth="sad" turn={-0.3} armL={[30, 120]} armR={[30, 120]} />}>
				<Kid {...GO(true)} x={430} y={GG - 4} look={0} lookY={-0.2} lid={0.1} brow={-0.4} mouth="X" armL={[16, 30]} armR={[16, 30]} />
				<Kid {...LZ} x={1000} y={GG - 4} look={-0.8} lookY={0} lid={0} mouth="smile" turn={-0.4} armL={[16, 30]} armR={[16, 30]} />
			</Garages>
		),
		html: (t, lt) => (
			<>
				<AresFrame lt={lt} />
				<div style={{position: 'absolute', left: 70, right: 70, top: 880, padding: '34px 40px', borderRadius: 36, background: 'rgba(7,5,5,0.9)', border: '4px solid #ff2b1c', textAlign: 'center', fontFamily: MONT_F, fontWeight: 800, fontSize: 60, lineHeight: '74px', color: '#fff', opacity: kf(lt, [[0.3, 0], [0.7, 1]]), transform: `translateY(${(1 - kf(lt, [[0.3, 0], [0.7, 1, 'out']])) * 30}px)`}}>
					Чтобы продолжение вышло быстрее — найди в Телеграме <span style={{color: '#ff2b1c'}}>ARES VPN БОТ</span> и запусти
				</div>
			</>
		),
		noSubs: true,
		noFlash: true,
	},
];

export const Choice: React.FC<{y: number; letter: string; title: string; sub: string; c: string; k: number}> = ({y, letter, title, sub, c, k}) => (
	<g transform={`translate(${540 + (1 - k) * 120} ${y})`} opacity={k}>
		<rect x={-480} y={-96} width={960} height={192} rx={28} fill="rgba(22,15,12,0.94)" stroke={c} strokeWidth={5} />
		<circle cx={-390} cy={0} r={64} fill={c} stroke={OL} strokeWidth={5} />
		<text x={-390} y={26} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={76} fill="#2a1d16">
			{letter}
		</text>
		<text x={-300} y={-6} fontFamily={COND} fontWeight={700} fontSize={54} fill="#fff">
			{title}
		</text>
		<text x={-300} y={52} fontFamily={COND} fontWeight={700} fontSize={36} fill={c}>
			{sub}
		</text>
	</g>
);

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	const t1 = SHOTS[i + 1]?.t0 ?? TOTAL;
	return {s, i, lt: t - s.t0, dur: t1 - s.t0};
};

/* ---- subtitles ---- */
type W = {text: string; start: number; end: number};
type Phrase = {who: string; words: W[]};
const PHRASES: Phrase[] = (() => {
	const out: Phrase[] = [];
	for (const s of SEGS) {
		let cur: W[] = [];
		s.words.forEach(([w, a, b], i) => {
			cur.push({text: w.replace(/[«»]/g, ''), start: a, end: b});
			const endS = /[.?!:]$/.test(w.replace(/[«»]/g, ''));
			const comma = /,$/.test(w);
			const last = i === s.words.length - 1;
			const n = cur.length;
			if (last || (endS && n >= 2) || (comma && n >= 5) || n >= 6) {
				out.push({who: s.who, words: cur});
				cur = [];
			}
		});
		if (cur.length) out.push({who: s.who, words: cur});
	}
	return out;
})();
const HOT: Record<string, string> = {
	'деда.': '#fbd75e',
	'ненавижу.': '#fa625b',
	'ворота.': '#fbd75e',
	'страшно': '#fa625b',
	'балкон.': '#fbd75e',
	'сестра.': '#fbd75e',
	'читаешь?': '#fbd75e',
	'Ares': '#fa625b',
	'VPN': '#fa625b',
	'VPN,': '#fa625b',
	'Телеграме.': '#fbd75e',
	'Телеграме': '#fbd75e',
	'первый': '#fbd75e',
	'Лиза.': '#f6a8b8',
	'сорок': '#fa625b',
	'вратарь!': '#fbd75e',
	'Влюбился': '#f6a8b8',
	'Плесень,': '#fa625b',
	'район.': '#fbd75e',
	'мама.': '#fa625b',
	'пенальти.': '#fbd75e',
	'«мой»': '#fbd75e',
	'мой': '#fbd75e',
	'комментариях.': '#fbd75e',
};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} color={ph.who === 'narr' ? undefined : ph.who === 'liza' ? '#f6b8c8' : '#f9c487'} />;
};

export const RealFilm2: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const push = 1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]);
	const z = z0 * push;
	const ad = t >= 35.4 && t < 44.55;
	const plate = typeof shot.plate === 'function' ? shot.plate(t) : shot.plate;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<MontFont />
			<Audio src={staticFile('real/soundtrack2.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.grade !== 0 && <Grade k={shot.grade ?? 1} />}
				{shot.over?.(t, lt)}
				{plate && <DayPlate text={plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{shot.html?.(t, lt)}
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1430} />}
			{ad && <AdTag />}
		</AbsoluteFill>
	);
};
