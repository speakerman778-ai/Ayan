import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, SKIN, drift, kf, mouthAt} from '../antarctica/KidRig';
import {AresFrame, MontFont, MONT as MONT_F} from '../zamelo/AresFrame';
import {AdTag, AresCard} from '../okno/Ad';
import {Finger, HoldBack, HoldHand, PhoneBig, SH} from '../okno/Phone';
import {BFLOOR, BathSet} from '../okno/Places';
import {Side} from '../okno/Side';
import {kidHand, reachArm} from '../okno/rig';
import {Cat} from '../okno/World';
import tl from './timeline.json';
import {Ball, BushBig, Chips, GDOOR, GG, GOSHA, GOSHA_FIT, GarageIn, Garages, GoshaRoom, KID2, KID3, MOM, MON, PALYCH, PG, Park, RDOOR, RFY, TIMUR, YG, YardDay} from './Sets';

export const REAL_SECONDS = tl.total;
const TOTAL = tl.total;

type Seg = {who: string; start: number; end: number; words: [string, number, number][]};
const SEGS = tl.segs as unknown as Seg[];
const ramp = (t: number, a: number, b: number) => kf(t, [
	[a, 0],
	[b, 1],
]);
const talk = (t: number, who: string): Mouth | null => {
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
/** nod / shake helpers */
const nod = (t: number, at: number, len = 0.5, amp = 7) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI * 2) * amp : 0);

/* ---- cast ---- */
const GO = (messy = 1, fit = false): Omit<KidProps, 'x' | 'y'> => ({id: 'go', s: 0.42, headS: 1.15, outfit: fit ? GOSHA_FIT : GOSHA, seed: 5, messy});
const TIM: Omit<KidProps, 'x' | 'y'> = {id: 'tim', s: 0.45, headS: 1.08, outfit: TIMUR, seed: 11};
const MAMA: Omit<KidProps, 'x' | 'y'> = {id: 'mom', s: 0.5, headS: 1.0, outfit: MOM, female: true, hairdo: 'long', bigEyes: true, iris: '#7a4a2a', seed: 21};
const PAL: Omit<KidProps, 'x' | 'y'> = {id: 'pal', s: 0.5, headS: 1.0, outfit: PALYCH, old: true, seed: 31};

/* ---- hand props (centred on the grip so they sit IN the hand, never below it) ---- */
const HPhone: React.FC<{glow?: number}> = ({glow = 1}) => (
	<g transform="translate(0 -30)">
		<rect x={-32} y={-58} width={64} height={116} rx={12} fill="#222" stroke={OL} strokeWidth={6} />
		<rect x={-25} y={-50} width={50} height={96} rx={6} fill="#9cc8f0" opacity={0.55 + 0.45 * glow} />
		<rect x={-18} y={-40} width={36} height={8} rx={3} fill="#fff" opacity={0.7} />
		<rect x={-18} y={-26} width={26} height={6} rx={3} fill="#fff" opacity={0.5} />
		{/* fingers wrapped round the edges */}
		<ellipse cx={-34} cy={14} rx={12} ry={18} fill={SKIN} stroke={OL} strokeWidth={4} />
		<ellipse cx={34} cy={4} rx={11} ry={14} fill={SKIN} stroke={OL} strokeWidth={4} />
		<ellipse cx={34} cy={28} rx={11} ry={14} fill={SKIN} stroke={OL} strokeWidth={4} />
	</g>
);
const Pad: React.FC = () => (
	<g transform="translate(0 -6)">
		<path d="M -70 -24 Q -84 -26 -92 0 Q -100 40 -74 44 Q -58 46 -44 20 L 44 20 Q 58 46 74 44 Q 100 40 92 0 Q 84 -26 70 -24 Z" fill="#2a2a30" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<circle cx={-44} cy={-2} r={12} fill="#3a3a42" stroke={OL} strokeWidth={3} />
		<circle cx={24} cy={8} r={10} fill="#3a3a42" stroke={OL} strokeWidth={3} />
		<circle cx={56} cy={-8} r={6} fill="#4ad8ff" />
		<circle cx={68} cy={4} r={6} fill="#ff4a6a" />
		<rect x={-10} y={-14} width={20} height={6} rx={3} fill="#ff4a6a" opacity={0.9} />
	</g>
);
const ChipsInHand: React.FC = () => (
	<g transform="translate(0 -20) scale(1.4)">
		<Chips x={0} y={40} />
	</g>
);

/** Shins + socks below a chair seat (front view). Mismatched socks. */
const ChairLegs: React.FC<{x: number; seat: number; floor: number; s: number; t: number; wiggle?: number; fit?: boolean}> = ({x, seat, floor, s, t, wiggle = 0, fit}) => (
	<g>
		{[-1, 1].map((sd) => {
			const w = Math.sin(t * 9 + sd) * wiggle;
			return (
				<g key={sd}>
					<rect x={x + sd * 48 * s - 26 * s} y={seat} width={52 * s} height={floor - seat - 18 * s} fill={fit ? '#2e3340' : '#4a4f5c'} stroke={OL} strokeWidth={4} />
					<path
						transform={`rotate(${w} ${x + sd * 48 * s} ${floor - 10})`}
						d={`M ${x + sd * 48 * s - 28 * s} ${floor - 30 * s} L ${x + sd * 48 * s + 28 * s} ${floor - 30 * s} L ${x + sd * 48 * s + sd * 60 * s + 10 * s} ${floor - 4} Q ${x + sd * 48 * s + sd * 64 * s} ${floor + 6} ${x + sd * 48 * s + sd * 50 * s} ${floor + 4} L ${x + sd * 48 * s - 28 * s} ${floor + 2} Z`}
						fill={fit ? '#e8e0d8' : sd < 0 ? '#c9473a' : '#3a8a5a'}
						stroke={OL}
						strokeWidth={4}
						strokeLinejoin="round"
					/>
					{!fit && sd > 0 && <circle cx={x + sd * 48 * s + 40 * s} cy={floor - 4} r={6 * s + 2} fill={SKIN} stroke={OL} strokeWidth={2.5} />}
				</g>
			);
		})}
	</g>
);

/** arms so both hands meet just under the chin — the phone sits at face height, never at the belly */
const phoneUp = (P: KidProps, k = 1): Partial<KidProps> => {
	const s = P.s ?? 1;
	const ty = P.y - s * 640;
	const r = reachArm(P, 1, P.x + 14 * s, ty);
	const l = reachArm(P, -1, P.x - 30 * s, ty + 24 * s);
	const mix = (a: [number, number], b: [number, number]): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
	return {armR: mix([16, 30], r), armL: mix([16, 30], l), handR: 'fist', handL: 'fist', hold: <HPhone />, holdRot: 0};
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

const countdown = (t: number) => {
	// 365 → 364 (bath/run), 364 → 300 over the garage montage
	if (t < 48.3) return 365;
	if (t < 67.7) return 364;
	if (t < 73.3) return Math.round(kf(t, [[67.9, 340], [73.0, 300]]));
	return 300;
};
const plateDays = (t: number) => `ДО ПРОСМОТРА · ${countdown(t)} ДНЕЙ`;

/* where Gosha sits at the desk */
const SEAT = 1338;
const GX = 720;
const goChair = (t: number, extra: Partial<KidProps> = {}): KidProps => ({
	...GO(1),
	x: GX,
	y: SEAT + 0.42 * 330,
	noLegs: true,
	armL: [22, 128],
	armR: [22, 128],
	hold: <Pad />,
	holdRot: 0,
	look: 0.9,
	lookY: 0.1,
	turn: 0.55,
	lid: 0.35,
	headTilt: drift(t, 5, 2),
	...extra,
});
const roomShot = (t: number, kid: React.ReactNode, opt: {goal?: number; door?: number; night?: number; front?: React.ReactNode; legs?: React.ReactNode} = {}) => (
	<GoshaRoom t={t} goal={opt.goal} door={opt.door} night={opt.night} front={opt.front}>
		{opt.legs}
		{kid}
	</GoshaRoom>
);

const SHOTS: Shot[] = [
	/* 1. HOOK: «Я забил тысячу голов за Реал» — goal on the monitor, he yells */
	{
		t0: 0,
		cam: [820, 1210, 1.95],
		draw: (t) => {
			const goal = kf(t, [[0.5, 0], [0.7, 1], [2.6, 1], [2.9, 0]]);
			const up = kf(t, [[0.55, 0], [0.8, 1, 'out'], [2.5, 1], [2.85, 0]]);
			const shake = up > 0.5 ? Math.sin(t * 22) * 4 : 0;
			const p = goChair(t, {
				armL: [kf(up, [[0, 22], [1, 150]]), kf(up, [[0, 128], [1, 30]])],
				armR: [kf(up, [[0, 22], [1, 150]]), kf(up, [[0, 128], [1, 30]])],
				hold: <Pad />,
				holdRot: up * 180,
				mouth: up > 0.3 ? 'A' : talk(t, 'narr') ?? 'O',
				lid: up > 0.3 ? 0 : 0.3,
				brow: up > 0.3 ? 0.3 : 0,
				look: up > 0.3 ? 0.5 : 0.9,
				lookY: up > 0.3 ? -0.5 : 0.1,
				headTilt: shake + drift(t, 5, 2),
				rootY: up * 10,
			});
			return roomShot(t, <Kid {...p} />, {goal, legs: <ChairLegs x={GX} seat={SEAT + 10} floor={RFY} s={0.42} t={t} />});
		},
		subY: 1500,
	},
	/* 2. «Ни одного — ногами»: his feet in odd socks among the rubbish */
	{
		t0: 2.9,
		cam: [700, 1400, 3.0],
		draw: (t) => {
			const p = goChair(t, {mouth: 'X', lid: 0.4});
			return roomShot(t, <Kid {...p} />, {legs: <ChairLegs x={GX} seat={SEAT + 10} floor={RFY} s={0.42} t={t} wiggle={8} />});
		},
		subY: 1720,
	},
	/* 3. «Меня зовут Гоша…» — the room, name plate, 4000 hours */
	{
		t0: 4.8,
		cam: (lt) => [kf(lt, [[0, 760], [4.6, 820]]), 1180, 1.35],
		draw: (t) => {
			const m = talk(t, 'narr');
			const wave = kf(t, [[5.0, 0], [5.3, 1], [6.2, 1], [6.5, 0]]);
			const p = goChair(t, {
				turn: kf(t, [[4.9, 0.55], [5.2, 0], [9.4, 0], [9.7, 0.55]]),
				look: kf(t, [[4.9, 0.9], [5.2, 0], [9.4, 0], [9.7, 0.9]]),
				lookY: 0,
				armL: wave > 0 ? [kf(wave, [[0, 22], [1, 140]]), kf(wave, [[0, 128], [1, 40]]) + Math.sin(t * 14) * 14 * wave] : [22, 128],
				handL: 'open',
				mouth: m ?? 'X',
				headTilt: drift(t, 5, 2) + nod(t, 6.3, 0.5, 5),
				lid: 0.35,
			});
			return roomShot(t, <Kid {...p} />, {
				legs: <ChairLegs x={GX} seat={SEAT + 10} floor={RFY} s={0.42} t={t} />,
				front: <Cat x={kf(t, [[5.5, 380], [9.5, -60]])} y={RFY - 2} s={0.6} t={t} c="#8a8a90" sh="#6e6e76" flip />,
			});
		},
		over: (t) => {
			const a = ramp(t, 5.6, 5.95);
			const b = ramp(t, 7.4, 7.75);
			return (
				<g>
					<g opacity={a} transform={`translate(300 ${600 + (1 - a) * 20})`}>
						<rect x={-200} y={-60} width={400} height={120} rx={18} fill="rgba(22,15,12,0.9)" stroke="#b4946e" strokeWidth={3} />
						<text y={-4} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={52} fill="#f7d296">
							Гоша, 14
						</text>
						<text y={38} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#c8a882">
							геймер
						</text>
					</g>
					<g opacity={b} transform={`translate(560 ${420 + (1 - b) * 20}) rotate(3)`}>
						<rect x={-210} y={-56} width={420} height={112} rx={18} fill="#fbd75e" stroke={OL} strokeWidth={5} />
						<text y={20} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#2a1d16">
							4000 ЧАСОВ В ФИФЕ
						</text>
					</g>
				</g>
			);
		},
	},
	/* 4. «…выходил два раза. Оба раза — за чипсами» */
	{
		t0: 9.55,
		cam: [740, 1220, 2.2],
		draw: (t) => {
			const m = talk(t, 'narr');
			const eat = t > 12.7 ? Math.abs(Math.sin((t - 12.7) * 7)) : 0;
			const toMouth = t > 12.7 ? (Math.sin((t - 12.7) * 3.5) > 0 ? 1 : 0.3) : 0;
			const p = goChair(t, {
				turn: 0.1,
				look: 0.2,
				lookY: 0.2,
				hold: <ChipsInHand />,
				holdRot: -10,
				armR: [30, 120],
				armL: [kf(toMouth, [[0, 26], [1, 34]]), kf(toMouth, [[0, 110], [1, 150]])],
				handL: 'fist',
				mouth: m ?? (eat > 0.5 ? 'O' : 'X'),
				lid: 0.45,
				headTilt: drift(t, 5, 2) + (t > 11.9 && t < 12.5 ? Math.sin((t - 11.9) * 20) * 4 : 0),
			});
			return roomShot(t, <Kid {...p} />, {legs: <ChairLegs x={GX} seat={SEAT + 10} floor={RFY} s={0.42} t={t} />});
		},
		over: (t) => {
			const k = ramp(t, 11.9, 12.2);
			return (
				<g opacity={k} transform="translate(800 520) rotate(-5)">
					<rect x={-150} y={-60} width={300} height={120} rx={18} fill="rgba(22,15,12,0.9)" stroke="#b4946e" strokeWidth={3} />
					<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#fbd75e">
						2 РАЗА
					</text>
				</g>
			);
		},
	},
	/* 5. Mum opens the door by the handle and holds her nose */
	{
		t0: 14.75,
		cam: [1120, 1210, 1.55],
		draw: (t) => {
			const open = kf(t, [[14.9, 0], [15.35, 1, 'out']]);
			const nose = kf(t, [[15.6, 0], [15.9, 1, 'out']]);
			const momX = 1330;
			const momBase: KidProps = {...MAMA, x: momX, y: RFY - 4, look: -1, lookY: 0.2, lid: 0.1, brow: 0.6, mouth: talk(t, 'mom') ?? 'sad', turn: -0.5, headTilt: drift(t, 21, 2) - 4 + nod(t, 16.4, 0.5, 4)};
			// right hand on the door handle while it opens, then on the frame
			const handX = RDOOR.x1 - (RDOOR.x1 - RDOOR.x0) * (1 - open) + 18;
			const doorArm = open < 1 ? reachArm(momBase, -1, handX, RDOOR.handleY) : reachArm(momBase, -1, RDOOR.x0 + 6, RDOOR.handleY - 30);
			const noseArm = reachArm(momBase, 1, momX + 8, RFY - 4 - 0.5 * 560);
			const mom: KidProps = {...momBase, armL: doorArm, handL: 'open', armR: [kf(nose, [[0, 10], [1, noseArm[0]]]), kf(nose, [[0, 20], [1, noseArm[1]]])], handR: nose > 0.5 ? 'fist' : 'open', squint: nose > 0.5};
			const turnG = kf(t, [[15.3, 0.55], [15.6, 1]]);
			const go = goChair(t, {turn: turnG, look: 1, lookY: -0.2, lid: kf(t, [[15.3, 0.35], [15.5, 0.1]]), mouth: 'O', brow: -0.4});
			return roomShot(t, <Kid {...go} />, {
				door: open,
				legs: <ChairLegs x={GX} seat={SEAT + 10} floor={RFY} s={0.42} t={t} />,
				front: <Kid {...mom} />,
			});
		},
	},
	/* 6. POV: the post, phone in both hands */
	{
		t0: 18.6,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1a1c26" />,
		over: (t) => {
			const zoom = kf(t, [[24.9, 1], [25.4, 1.25, 'io']]);
			return (
				<g transform={`translate(540 900) scale(${zoom}) translate(-540 -900)`}>
					<HoldBack x={540} y={880} k={0.92} sleeve={GOSHA.top} sleeveSh={GOSHA.topSh} />
					<PhoneBig x={540} y={880} k={0.92} s={{k: 'post'}} t={t} />
					<HoldHand x={540} y={880} k={0.92} />
				</g>
			);
		},
		subY: 1720,
	},
	/* 7. close-up: eyes wide, the chip falls out of his mouth */
	{
		t0: 25.2,
		cam: [GX, 1110, 3.2],
		draw: (t) => {
			const fall = kf(t, [[25.45, 0], [26.2, 1, 'in']]);
			const p0 = goChair(t, {turn: 0, look: 0, lookY: 0.6, lid: 0, brow: 0.2, mouth: 'O', headTilt: drift(t, 5, 1)});
			const p = {...p0, ...phoneUp(p0)};
			return roomShot(t, (
				<g>
					<Kid {...p} />
					<g transform={`translate(${GX + 6 + fall * 30} ${1074 + fall * 260}) rotate(${fall * 300})`}>
						<path d="M -14 -8 Q 0 -16 14 -8 Q 18 6 0 10 Q -18 6 -14 -8 Z" fill="#f0c45a" stroke={OL} strokeWidth={3} />
					</g>
				</g>
			));
		},
	},
	/* 8. out into the yard: squints at the sun, steps out */
	{
		t0: 26.9,
		cam: (lt) => [kf(lt, [[0, 260], [4, 420]]), 1420, 1.45],
		draw: (t) => {
			const step = kf(t, [[28.5, 0], [30.8, 1, 'io']]);
			const shade = kf(t, [[27.3, 0], [27.6, 1, 'out']]);
			if (t < 28.5) {
				const base: KidProps = {...GO(1), x: 100, y: YG - 4, look: 0.2, lookY: -0.3, squint: shade > 0.5, mouth: talk(t, 'narr') ?? 'X', brow: -0.3};
				const eyeArm = reachArm(base, 1, 112, YG - 4 - 0.42 * 640);
				const door = reachArm(base, -1, 44, YG - 120);
				const p: KidProps = {...base, armR: [kf(shade, [[0, 10], [1, eyeArm[0]]]), kf(shade, [[0, 20], [1, eyeArm[1]]])], handR: 'open', armL: door, handL: 'open'};
				return (
					<YardDay t={t}>
						<Kid {...p} />
					</YardDay>
				);
			}
			const x = 100 + step * 420;
			return (
				<YardDay t={t}>
					<Side x={x} y={YG - 4} s={0.44} outfit={GOSHA} phase={(t - 28.5) * Math.PI * 2 * 0.9} walk={step < 1 ? 1 : 0} look={0.4} lookY={-0.2} lid={0.4} mouth="X" headTilt={-3} />
				</YardDay>
			);
		},
	},
	/* 9. the ball comes, he swings… and misses, falls on his back */
	{
		t0: 31.0,
		cam: [700, 1470, 1.2],
		draw: (t) => {
			const bt = kf(t, [[31.15, 0], [32.75, 1, 'lin']]);
			const kickT = kf(t, [[32.6, 0], [32.95, 1, 'out']]);
			const fall = kf(t, [[33.3, 0], [33.75, 1, 'in']]);
			const bx = 1060 - bt * 400 - (t > 32.75 ? (t - 32.75) * 400 : 0);
			const by = YG + 120 - Math.sin(bt * Math.PI) * 120 + (t > 32.75 ? 0 : 0);
			const timK = kf(t, [[31.0, 0], [31.2, 1, 'out'], [31.5, 0]]);
			const tim: KidProps = {...TIM, x: 1120, y: YG + 130, look: -1, lookY: 0.3, lid: 0.2, mouth: 'smile', turn: -0.6, legL: [-2 - timK * 30, 3 + timK * 40], legR: [2, 3], armL: [20, 30], armR: [30, 20], headTilt: drift(t, 11, 2)};
			// miss: leg whips through air, arms fly up, two wobbly steps back, then the fall
			const wob = kf(t, [[32.95, 0], [33.05, 1], [33.35, 1], [33.45, 0]]);
			const ph = (t - 32.95) * 22;
			const back = kf(t, [[32.95, 0], [33.35, 34, 'out']]);
			const legBack = kf(t, [[32.95, 1], [33.15, 0.2]]);
			const goBase: KidProps = {...GO(1), x: 680 - back, y: YG + 130, look: 0.8, lookY: 0.5 - wob * 0.6, lid: 0, brow: -0.2 + wob * 0.6, mouth: fall > 0.2 || wob > 0.3 ? 'O' : 'X', turn: 0.4,
				legR: [2 + kickT * 88 * legBack + wob * Math.sin(ph) * 14, 3 + kickT * 10], legL: [-2 - kickT * 8 - wob * Math.sin(ph + 1.6) * 14, 3 + wob * 8],
				armL: [20 + kickT * 70 + wob * (40 + Math.sin(ph) * 30), 30 + wob * 30], armR: [20 + kickT * 60 + wob * (40 - Math.sin(ph) * 30), 40 + wob * 30], handL: 'open', handR: 'open',
				lean: -kickT * 14 + wob * Math.sin(ph * 0.7) * 9, headTilt: wob * Math.sin(ph * 0.8) * 8 - kickT * 4};
			const rot = kf(t, [[33.3, 0], [33.75, -86, 'in'], [33.85, -79], [33.97, -84], [34.05, -82]]);
			return (
				<YardDay t={t}>
					<Kid {...{...KID2, ...{}}} id="k2" x={420} y={YG + 40} s={0.4} outfit={KID2} look={0.8} lookY={0.3} mouth="X" armL={[10, 20]} armR={[10, 20]} />
					<Kid {...tim} />
					<g transform={`rotate(${rot} ${680 - back} ${YG + 130})`}>
						<Kid {...goBase} />
					</g>
					<Ball x={bx} y={by} r={20} rot={-t * 400} />
				</YardDay>
			);
		},
	},
	/* 10. Тимур laughs: «Плесень, ты в Реал?» */
	{
		t0: 35.55,
		cam: [880, 1430, 1.7],
		draw: (t) => {
			const laugh = Math.abs(Math.sin(t * 9));
			const tim: KidProps = {...TIM, x: 900, y: YG + 130, look: -0.9, lookY: 0.6, lid: 0.25, brow: 0.3, mouth: talk(t, 'timur') ?? (laugh > 0.5 ? 'A' : 'smile'), turn: -0.5, headTilt: drift(t, 11, 2) - 6 + Math.sin(t * 9) * 3, armL: [70, 10], handL: 'point', armR: [20, 120], handR: 'fist', lean: -4};
			return (
				<YardDay t={t}>
					<Kid id="k2" x={700} y={YG + 70} s={0.4} outfit={KID2} look={-0.5} lookY={0.5} mouth={laugh > 0.5 ? 'A' : 'smile'} lid={0.3} armL={[30, 60]} armR={[24, 140]} headTilt={Math.sin(t * 8) * 4} />
					<Kid id="k3" x={1100} y={YG + 70} s={0.4} outfit={KID3} look={-0.8} lookY={0.5} mouth={laugh > 0.3 ? 'A' : 'smile'} lid={0.3} armL={[24, 140]} armR={[16, 20]} headTilt={-Math.sin(t * 9) * 4} />
					<Kid {...tim} />
					<Ball x={1010} y={YG + 112} r={20} />
				</YardDay>
			);
		},
	},
	/* 11. on his back: «Все смеялись. А я решил: возьмут» */
	{
		t0: 40.0,
		cam: [340, 1540, 2.0],
		subY: 1740,
		draw: (t) => {
			const fist = kf(t, [[41.35, 0], [41.7, 1, 'out']]);
			const p: KidProps = {...GO(1), x: 560, y: YG + 130, look: 0, lookY: -0.2, lid: kf(t, [[41.2, 0.5], [41.4, 0.15]]), brow: kf(t, [[41.2, -0.3], [41.4, 0.7]]), mouth: talk(t, 'narr') ? 'X' : 'X', armL: [10, 20], armR: [kf(fist, [[0, 10], [1, 120]]), kf(fist, [[0, 20], [1, 90]])], handR: 'fist', headTilt: drift(t, 5, 1)};
			return (
				<YardDay t={t}>
					<g transform={`rotate(-82 560 ${YG + 130})`}>
						<Kid {...p} />
					</g>
				</YardDay>
			);
		},
	},
	/* 12. Day 1: shower — black water, then mum wipes a tear */
	{
		t0: 42.95,
		cam: [700, 1210, 1.4],
		plate: plateDays,
		draw: (t) => {
			const clean = kf(t, [[43.6, 0], [47.2, 1]]);
			const scrub = Math.sin(t * 10);
			const water = `rgb(${Math.round(40 + clean * 140)}, ${Math.round(34 + clean * 160)}, ${Math.round(28 + clean * 190)})`;
			const go: KidProps = {...GO(1 - clean * 0.8), x: 780, y: 1520, look: 0, lookY: -0.4, lid: 0.6, squint: true, mouth: 'X', armL: [150 + scrub * 6, 40], armR: [150 - scrub * 6, 40], handL: 'open', handR: 'open', headTilt: scrub * 3};
			const tear = kf(t, [[47.0, 0], [47.3, 1, 'out']]);
			const momBase: KidProps = {...MAMA, x: 430, y: BFLOOR - 4, look: 1, lookY: 0, lid: 0.3, brow: -0.6, mouth: 'smile', turn: 0.5, headTilt: 6 + drift(t, 21, 2)};
			const eye = reachArm(momBase, 1, 455, BFLOOR - 4 - 0.5 * 640);
			const mom: KidProps = {...momBase, armR: [kf(tear, [[0, 10], [1, eye[0]]]), kf(tear, [[0, 20], [1, eye[1]]])], handR: 'fist', armL: [20, 110]};
			return (
				<g>
					<BathSet t={t} />
					<defs>
						<clipPath id="rlTub">
							<rect x={0} y={0} width={1300} height={1300} />
						</clipPath>
					</defs>
					{/* shower head + stream */}
					<path d="M 900 760 L 900 860 L 820 880" fill="none" stroke="#b8b0a0" strokeWidth={12} strokeLinecap="round" />
					<ellipse cx={810} cy={884} rx={34} ry={12} fill="#c8c0b0" stroke={OL} strokeWidth={4} />
					{Array.from({length: 7}).map((_, i) => (
						<line key={i} x1={790 + i * 7} y1={896} x2={760 + i * 14} y2={1290} stroke="#bfe0ff" strokeWidth={4} opacity={0.6} strokeDasharray="30 18" strokeDashoffset={-t * 600 - i * 9} />
					))}
					<g clipPath="url(#rlTub)">
						<Kid {...go} />
						{/* dirty water running down */}
						{Array.from({length: 6}).map((_, i) => (
							<path key={i} d={`M ${740 + i * 16} ${1080 + (i % 2) * 20} q 4 ${60 + i * 10} -2 ${140 + i * 12}`} stroke={water} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="40 30" strokeDashoffset={-t * 300 - i * 20} opacity={0.85 - clean * 0.5} />
						))}
					</g>
					{/* the tub front again, over his legs */}
					<rect x={540} y={1290} width={540} height={36} rx={16} fill="#f4f0e8" stroke={OL} strokeWidth={5.5} />
					<rect x={556} y={1326} width={508} height={BFLOOR - 1326} fill="#e8e2d6" stroke={OL} strokeWidth={5.5} />
					<path d={`M 600 1290 Q 700 ${1300 + Math.sin(t * 3) * 3} 860 1292`} stroke={water} strokeWidth={10} fill="none" opacity={0.8} />
					{t > 46.8 && <Kid {...mom} />}
				</g>
			);
		},
		over: (t) => {
			const k = ramp(t, 45.5, 45.8);
			return (
				<g opacity={k} transform="translate(300 540) rotate(-6)">
					<rect x={-170} y={-56} width={340} height={112} rx={16} fill="rgba(22,15,12,0.9)" stroke="#b4946e" strokeWidth={3} />
					<text y={20} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#f7d296">
						ДЕНЬ 1
					</text>
				</g>
			);
		},
	},
	/* 13. Day 2: run 300 m (profile, the path scrolls) */
	{
		t0: 48.2,
		cam: [560, 1450, 1.6],
		plate: plateDays,
		draw: (t, lt) => {
			const tired = kf(t, [[49.8, 0], [50.9, 1]]);
			const speed = 1.8 - tired * 0.9;
			const scroll = lt * 420 - tired * lt * 120;
			return (
				<Park t={t} scroll={scroll}>
					<Side x={520} y={PG + 50} s={0.46} outfit={GOSHA} phase={lt * Math.PI * 2 * speed} walk={1} look={0.6} lookY={0.2} lid={0.2 + tired * 0.4} mouth={tired > 0.5 ? 'O' : 'X'} headTilt={4 + tired * 10} tilt={6 + tired * 10} />
				</Park>
			);
		},
		over: (t) => {
			const k = ramp(t, 48.4, 48.7);
			const m = Math.round(kf(t, [[48.6, 0], [50.6, 300]]));
			return (
				<g opacity={k}>
					<g transform="translate(300 540) rotate(-6)">
						<rect x={-170} y={-56} width={340} height={112} rx={16} fill="rgba(22,15,12,0.9)" stroke="#b4946e" strokeWidth={3} />
						<text y={20} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#f7d296">
							ДЕНЬ 2
						</text>
					</g>
					<g transform="translate(800 560)">
						<rect x={-150} y={-50} width={300} height={100} rx={16} fill="#fbd75e" stroke={OL} strokeWidth={4} />
						<text y={20} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#2a1d16">
							{m} М
						</text>
					</g>
				</g>
			);
		},
	},
	/* 14. lying in the bushes, thinking about life */
	{
		t0: 50.95,
		cam: [470, 1590, 1.9],
		draw: (t) => {
			const pant = Math.sin(t * 8) * 3;
			const p: KidProps = {...GO(1), x: 720, y: PG + 120, look: 0, lookY: -0.8, lid: 0.45, mouth: 'O', armL: [70, 20], armR: [80, 30], handL: 'open', handR: 'open', headTilt: 0, rootY: pant};
			return (
				<Park t={t} scroll={0}>
					<BushBig x={380} y={PG + 110} s={1.3} shake={t < 51.4 ? Math.sin(t * 40) * 3 : 0} />
					<g transform={`rotate(-84 720 ${PG + 120})`}>
						<Kid {...p} />
					</g>
					<BushBig x={980} y={PG + 150} s={1.1} />
				</Park>
			);
		},
		over: (t) => {
			const k = ramp(t, 52.4, 52.8);
			return (
				<g opacity={k}>
					{[0, 1, 2].map((i) => (
						<circle key={i} cx={560 + i * 40} cy={520 - i * 50} r={14 + i * 8} fill="#f3ede2" stroke={OL} strokeWidth={4} />
					))}
					<ellipse cx={720} cy={330} rx={200} ry={110} fill="#f3ede2" stroke={OL} strokeWidth={5} />
					<text x={720} y={350} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={60} fill="#2a1d16">
						…зачем?
					</text>
				</g>
			);
		},
	},
	/* ---------------- AD ---------------- */
	/* 15. night: on the bed, phone up at his face — the site won't load */
	{
		t0: 54.35,
		cam: [300, 1240, 2.1],
		draw: (t) => {
			const frown = t > 57.9;
			const go0: KidProps = {...GO(0.6), x: 280, y: 1372 + 0.42 * 330, noLegs: true, look: 0, lookY: 0.4, lid: frown ? 0.2 : 0.3, brow: frown ? 0.4 : 0, mouth: frown ? 'sad' : 'X', headTilt: drift(t, 5, 2) + (frown ? -4 : 0)};
			const go = {...go0, ...phoneUp(go0)};
			return (
				<GoshaRoom t={t} night={1}>
					<ChairLegs x={280} seat={1372} floor={RFY} s={0.42} t={t} wiggle={3} />
					<Kid {...go} />
				</GoshaRoom>
			);
		},
		over: (t) => {
			const noNet = kf(t, [[57.9, 0], [58.2, 1, 'out']]);
			return (
				<g>
					<PhoneBig x={790} y={470} k={0.44} s={{k: 'vid', state: 'loading', noNet}} t={t} />
				</g>
			);
		},
	},
	/* 16. POV: finger on the helmet — Ares VPN */
	{
		t0: 58.75,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => {
			const PX = 540;
			const PY = 860;
			const K = 0.95;
			const hx = PX;
			const hy = PY + (540 - SH / 2) * K;
			const fin = kf(t, [[58.85, 0], [59.35, 1, 'io'], [59.9, 1], [60.25, 0]]);
			const press = kf(t, [[59.35, 0], [59.45, 1], [59.65, 0]]);
			const on = kf(t, [[59.45, 0], [59.8, 1, 'out']]);
			const fx = hx + (1 - fin) * 520;
			const fy = hy + (1 - fin) * 900 + press * 6;
			return (
				<g>
					<HoldBack x={PX} y={PY} k={K} sleeve={GOSHA.top} sleeveSh={GOSHA.topSh} />
					<PhoneBig x={PX} y={PY} k={K} s={{k: 'ares', on, press: t > 59.45 ? kf(t, [[59.45, 0], [59.9, 1]]) : 0}} t={t} />
					<HoldHand x={PX} y={PY} k={K} />
					{fin > 0 && <Finger x={fx} y={fy} k={1} press={press} sleeve={GOSHA.top} />}
				</g>
			);
		},
		subY: 1740,
	},
	/* 17. POV: the free-kick breakdown plays at once */
	{
		t0: 60.25,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => (
			<g>
				<HoldBack x={540} y={860} k={0.95} sleeve={GOSHA.top} sleeveSh={GOSHA.topSh} />
				<PhoneBig x={540} y={860} k={0.95} s={{k: 'vid', state: 'play', prog: kf(t, [[60.3, 0.05], [61.3, 0.4]])}} t={t} />
				<HoldHand x={540} y={860} k={0.95} />
			</g>
		),
		subY: 1740,
	},
	/* 18. Ares card */
	{
		t0: 61.25,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#070505" />,
		html: (t, lt) => <AresCard lt={lt} />,
		noSubs: true,
		grade: 0,
	},
	/* 19. copying the stance in front of the wardrobe mirror, 40 times */
	{
		t0: 63.2,
		cam: [560, 1200, 1.6],
		draw: (t) => {
			const cyc = ((t - 63.2) * 0.9) % 1;
			const stance = cyc < 0.5 ? kf(cyc, [[0, 0], [0.2, 1, 'out']]) : kf(cyc, [[0.5, 1], [0.7, 0]]);
			const p: KidProps = {...GO(0.6), x: 360, y: RFY - 4, look: 0.9, lookY: 0, lid: 0.15, brow: 0.5, mouth: talk(t, 'narr') ?? 'X', turn: 0.5, legL: [-2 - stance * 22, 3 + stance * 6], legR: [2 + stance * 22, 3 + stance * 6], armL: [10 + stance * 40, 10], armR: [10 + stance * 40, 10], lean: -stance * 4, headTilt: drift(t, 5, 2) - stance * 4, rootY: -stance * 12};
			return (
				<GoshaRoom t={t} night={0.7}>
					{/* wardrobe with a mirror */}
					<rect x={600} y={830} width={300} height={670} fill="#6a4630" stroke={OL} strokeWidth={5.5} />
					<rect x={624} y={856} width={252} height={600} rx={8} fill="#8aa4b0" stroke={OL} strokeWidth={4} />
					<defs>
						<clipPath id="rlMirror">
							<rect x={624} y={856} width={252} height={600} rx={8} />
						</clipPath>
					</defs>
					<g clipPath="url(#rlMirror)" opacity={0.75}>
						<g transform="translate(1500 0) scale(-1 1)">
							<Kid {...p} id="gom" x={1500 - 760} turn={-0.5} look={-0.9} />
						</g>
					</g>
					<path d="M 640 880 L 700 880 L 640 980 Z" fill="#fff" opacity={0.3} />
					<Kid {...p} />
					<g transform="translate(430 1490)">
						<Ball x={0} y={-20} r={20} />
					</g>
				</GoshaRoom>
			);
		},
		over: (t) => {
			const n = Math.min(40, Math.max(1, Math.round(kf(t, [[63.3, 1], [65.2, 40]]))));
			return (
				<g transform="translate(830 520) rotate(5)">
					<rect x={-120} y={-56} width={240} height={112} rx={18} fill="#fbd75e" stroke={OL} strokeWidth={5} />
					<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={66} fill="#2a1d16">
						×{n}
					</text>
				</g>
			);
		},
	},
	/* ---------------- garages ---------------- */
	/* 20. every night: ball against the garage door; days roll down */
	{
		t0: 67.7,
		cam: [560, 1400, 1.3],
		plate: plateDays,
		draw: (t) => {
			const cyc = ((t - 67.7) * 1.25) % 1;
			const kick = kf(cyc, [[0, 0], [0.12, 1, 'out'], [0.3, 0]]);
			const fly = cyc < 0.12 ? 0 : cyc < 0.45 ? (cyc - 0.12) / 0.33 : 1 - (cyc - 0.45) / 0.55;
			const bx = 330 + fly * (GDOOR.x0 + 60 - 330);
			const by = GG - 22 - Math.sin(fly * Math.PI) * 120;
			const fit = kf(t, [[67.7, 0], [73.0, 1]]);
			// after each kick: weight follows the ball, support leg springs, arms balance, a re-set step
			const post = kf(cyc, [[0.12, 0], [0.24, 1, 'out'], [0.36, -0.4], [0.5, 0, 'io']]);
			const stepBack = kf(cyc, [[0.3, 0], [0.42, 1, 'io'], [0.55, 0]]);
			const go: KidProps = {...GO(0.5 - fit * 0.4, fit > 0.5), x: 260 + post * 10, y: GG - 4, look: 0.9, lookY: 0.4, lid: 0.15, brow: 0.5, mouth: kick > 0.5 ? 'O' : 'X', turn: 0.6,
				legR: [2 + kick * 75 - stepBack * 10, 3 + kick * 15 + stepBack * 12], legL: [-2 - post * 10, 3 + Math.max(0, post) * 14], armL: [20 + kick * 40 + Math.abs(post) * 35, 20 + Math.abs(post) * 30], armR: [10 + kick * 20 + Math.abs(post) * 25, 30], handL: 'open',
				lean: -kick * 6 + post * 7, rootY: Math.max(0, post) * 10, headTilt: drift(t, 5, 2) + post * 4};
			return (
				<Garages t={t} marks={kf(t, [[67.7, 0.1], [73.3, 1]])}>
					<Kid {...go} />
					<Ball x={bx} y={by} r={20} rot={t * 500} />
				</Garages>
			);
		},
	},
	/* 21. day 300: the door goes up — Palych lifts it from inside */
	{
		t0: 73.25,
		cam: [600, 1380, 1.35],
		plate: plateDays,
		draw: (t) => {
			const lift = kf(t, [[73.5, 0], [74.5, 1, 'io']]);
			const dh = GG - GDOOR.top;
			const edgeY = GG - lift * (dh - 20);
			const palBase: KidProps = {...PAL, x: 700, y: GG - 4, look: -0.7, lookY: 0.2, lid: 0.3, brow: 0.7, mouth: 'sad', turn: -0.3, headTilt: drift(t, 31, 2)};
			const a = reachArm(palBase, 1, 760, Math.max(edgeY + 8, GG - 540));
			const pal: KidProps = {...palBase, armR: a, handR: 'open', armL: [16, 30]};
			const go: KidProps = {...GO(0.15, true), x: 260, y: GG - 4, look: 1, lookY: 0, lid: 0, brow: -0.4, mouth: 'O', turn: 0.6, legL: [-2 - lift * 10, 3], legR: [2, 3 + lift * 8], armL: [20, 30], armR: [20, 40], headTilt: drift(t, 5, 2) - lift * 3};
			return (
				<Garages t={t} lift={lift} marks={1} inside={<Kid {...pal} />}>
					<Kid {...go} />
					<Ball x={kf(t, [[73.3, 340], [74.2, 470, 'out']])} y={GG - 22} r={20} rot={kf(t, [[73.3, 0], [74.2, 300]])} />
				</Garages>
			);
		},
	},
	/* 22. «Ты мне ворота помял, щенок… Но удар у тебя есть» */
	{
		t0: 74.9,
		cam: [640, 1330, 1.8],
		draw: (t) => {
			const point = kf(t, [[75.3, 0], [75.6, 1, 'out'], [77.2, 1], [77.5, 0]]);
			const palBase: KidProps = {...PAL, x: 700, y: GG - 4, look: kf(t, [[75.2, -0.8], [75.5, 0.8], [77.4, 0.8], [77.6, -0.8]]), lookY: 0.2, lid: 0.3, brow: kf(t, [[77.6, 0.8], [77.9, 0.1]]), mouth: talk(t, 'palych') ?? 'X', turn: kf(t, [[75.2, -0.4], [75.5, 0.4], [77.4, 0.4], [77.6, -0.4]]), headTilt: drift(t, 31, 2) + nod(t, 78.1, 0.55, 6)};
			const doorPt = reachArm(palBase, 1, 840, GG - 420);
			const pal: KidProps = {...palBase, armR: [kf(point, [[0, 16], [1, doorPt[0]]]), kf(point, [[0, 30], [1, doorPt[1]]])], handR: point > 0.5 ? 'point' : 'open', armL: [16, 30]};
			return (
				<Garages t={t} lift={1} marks={1} inside={<Kid {...pal} />}>
					<Kid {...GO(0.15, true)} x={430} y={GG - 4} look={1} lookY={-0.1} lid={0.1} brow={-0.5} mouth="X" turn={0.6} armL={[20, 30]} armR={[20, 40]} />
				</Garages>
			);
		},
	},
	/* 23. inside: the «Торпедо 1986» photo — his hand on the frame */
	{
		t0: 79.9,
		cam: [820, 1200, 1.45],
		draw: (t) => {
			const reach = kf(t, [[80.2, 0], [80.6, 1, 'out']]);
			const palBase: KidProps = {...PAL, x: 640, y: 1596, look: 0.9, lookY: -0.4, lid: 0.25, mouth: 'X', turn: 0.5, headTilt: drift(t, 31, 2) - 4};
			const tgt = reachArm(palBase, 1, 790, 1010);
			const pal: KidProps = {...palBase, armR: [kf(reach, [[0, 16], [1, tgt[0]]]), kf(reach, [[0, 30], [1, tgt[1]]])], handR: 'open', armL: [20, 40]};
			const go: KidProps = {...GO(0.15, true), x: 1040, y: 1596, look: -0.6, lookY: -0.5, lid: 0, brow: -0.3, mouth: 'O', turn: -0.5, armL: [16, 30], armR: [16, 30], headTilt: drift(t, 5, 2) + 4};
			return (
				<GarageIn t={t} photoHi={kf(t, [[80.8, 0], [81.2, 1]])}>
					<Kid {...pal} />
					<Kid {...go} />
				</GarageIn>
			);
		},
	},
	/* 24. «Буду тренировать… Без телефона» — he takes the phone away */
	{
		t0: 83.7,
		cam: [800, 1300, 1.7],
		draw: (t) => {
			const rules = t > 85.3 && t < 87.7;
			const take = kf(t, [[87.9, 0], [88.3, 1, 'out']]);
			const away = kf(t, [[88.5, 0], [88.9, 1, 'out']]);
			const palBase: KidProps = {...PAL, x: 650, y: 1596, look: 0.8, lookY: 0.1, lid: 0.35, brow: 0.6, mouth: talk(t, 'palych') ?? 'X', turn: 0.4, headTilt: drift(t, 31, 2) + nod(t, 85.4, 0.4, 4) + nod(t, 86.7, 0.4, 4)};
			const go: KidProps = {...GO(0.15, true), x: 960, y: 1596, look: -0.8, lookY: 0.1, lid: 0.1, brow: -0.4, mouth: take > 0.5 ? 'O' : 'X', turn: -0.5, armL: [16, 30], headTilt: drift(t, 5, 2)};
			// Gosha holds the phone in his right... left side hand towards Palych
			const goHand = reachArm(go, -1, go.x - 40, go.y - 0.42 * 620);
			const goP: KidProps = {...go, armL: goHand, handL: 'fist', hold: undefined};
			const ph = kidHand(goP, -1);
			const grab = reachArm(palBase, 1, ph[0], ph[1]);
			const armR: [number, number] = take < 1 ? [16 + (grab[0] - 16) * take, 30 + (grab[1] - 30) * take] : [grab[0] + (30 - grab[0]) * away, grab[1] + (120 - grab[1]) * away];
			const pal: KidProps = {...palBase, armL: rules ? [150, 30] : [16, 30], handL: rules ? 'point' : 'open', armR, handR: 'fist', hold: take >= 1 ? <HPhone glow={0.3} /> : undefined};
			return (
				<GarageIn t={t}>
					<Kid {...pal} />
					<Kid {...goP} />
					{take < 1 && (
						<g transform={`translate(${ph[0]} ${ph[1]}) scale(0.42)`}>
							<HPhone glow={0.6} />
						</g>
					)}
				</GarageIn>
			);
		},
	},
	/* 25. Тимур comes to the garages: «Иди к нам в команду» */
	{
		t0: 89.4,
		cam: [680, 1400, 1.2],
		draw: (t) => {
			const walk = kf(t, [[89.4, 0], [90.6, 1, 'out']]);
			const tim: KidProps = {...TIM, x: 1180 - walk * 200, y: GG - 4, look: -1, lookY: 0.1, lid: 0.3, brow: 0.4, mouth: talk(t, 'timur') ?? 'smile', turn: -0.6, armR: [30, 110], hold: <Ball x={0} y={-10} r={44} />, holdRot: 0, armL: [kf(t, [[90.7, 16], [91.0, 60], [92.0, 60], [92.3, 16]]), 30], handL: 'point', legL: [-2 - Math.abs(Math.sin(t * 7)) * 10 * (1 - walk), 3], legR: [2 + Math.abs(Math.cos(t * 7)) * 10 * (1 - walk), 3], headTilt: drift(t, 11, 2) - 5 + nod(t, 94.0, 0.5, 4)};
			return (
				<Garages t={t} lift={1} marks={1} inside={<Kid {...PAL} x={700} y={GG - 4} look={0.8} lookY={0} lid={0.35} brow={0.8} mouth="sad" turn={0.4} armL={[30, 120]} armR={[30, 120]} />}>
					<Kid {...GO(0.15, true)} x={440} y={GG - 4} look={1} lookY={0} lid={0.1} brow={-0.2} mouth="X" turn={0.6} armL={[16, 30]} armR={[16, 30]} headTilt={drift(t, 5, 2)} />
					<Kid id="k2" x={1080 - walk * 160} y={GG - 4} s={0.4} outfit={KID2} look={-0.8} lookY={0.2} mouth="smile" lid={0.3} armL={[16, 30]} armR={[16, 30]} />
					<Kid {...tim} />
				</Garages>
			);
		},
	},
	/* 26. between two coaches: looks at one, then the other */
	{
		t0: 95.45,
		cam: [600, 1300, 2.0],
		draw: (t) => {
			const look = kf(t, [[96.6, 0], [96.9, -1], [97.2, -1], [97.5, 1], [98.0, 1], [98.3, 0]]);
			const go: KidProps = {...GO(0.15, true), x: 600, y: GG - 4, look, lookY: 0, lid: kf(t, [[98.2, 0.15], [98.6, 0.55]]), brow: -0.5, mouth: talk(t, 'narr') ? 'X' : 'X', turn: look * 0.5, armL: [16, 30], armR: [16, 30], headTilt: drift(t, 5, 2) + look * 4, legL: [-2 + Math.sin(t * 2) * 3, 3], legR: [2, 3]};
			return (
				<Garages t={t} lift={1} marks={1} inside={<Kid {...PAL} x={420} y={GG - 4} look={0.8} lookY={0} lid={0.35} brow={0.8} mouth="sad" turn={0.4} armL={[30, 120]} armR={[30, 120]} />}>
					<Kid {...go} />
					<Kid {...TIM} x={820} y={GG - 4} look={-0.8} lookY={0} lid={0.3} brow={0.4} mouth="smile" turn={-0.5} armR={[30, 110]} hold={<Ball x={0} y={-10} r={44} />} armL={[16, 30]} />
				</Garages>
			);
		},
	},
	/* 27. the choice: three cards */
	{
		t0: 99.65,
		cam: [600, 1300, 1.1],
		plate: plateDays,
		draw: (t) => (
			<Garages t={t} lift={1} marks={1} inside={<Kid {...PAL} x={700} y={GG - 4} look={-0.6} lookY={0} lid={0.35} brow={0.8} mouth="sad" turn={-0.3} armL={[30, 120]} armR={[30, 120]} />}>
				<Kid {...GO(0.15, true)} x={430} y={GG - 4} look={0} lookY={-0.2} lid={0.1} brow={-0.4} mouth="X" armL={[16, 30]} armR={[16, 30]} headTilt={drift(t, 5, 2)} />
				<Kid {...TIM} x={1010} y={GG - 4} look={-0.8} lookY={0} lid={0.3} brow={0.4} mouth="smile" turn={-0.5} armR={[30, 110]} hold={<Ball x={0} y={-10} r={44} />} armL={[16, 30]} />
			</Garages>
		),
		over: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.5 * ramp(t, 100.8, 101.2)} />
				<Choice y={560} letter="А" title="ТРЕНИРОВАТЬСЯ У ПАЛЫЧА" sub="6 утра, без телефона, жёстко" c="#fbd75e" k={ramp(t, 101.0, 101.35)} />
				<Choice y={800} letter="Б" title="В КОМАНДУ ТИМУРА" sub="настоящие матчи, но он ждёт ошибки" c="#9ad0ff" k={ramp(t, 101.6, 101.95)} />
				<Choice y={1040} letter="В" title="ОДИН ПО ВИДЕО" sub="свобода, но никто не поправит" c="#f9a487" k={ramp(t, 102.2, 102.55)} />
			</g>
		),
		subY: 1440,
	},
	/* 28. end card */
	{
		t0: 106.4,
		cam: [600, 1300, 1.1],
		draw: (t) => (
			<Garages t={t} lift={1} marks={1} inside={<Kid {...PAL} x={700} y={GG - 4} look={-0.6} lookY={0} lid={0.35} brow={0.8} mouth="sad" turn={-0.3} armL={[30, 120]} armR={[30, 120]} />}>
				<Kid {...GO(0.15, true)} x={430} y={GG - 4} look={0} lookY={-0.2} lid={0.1} brow={-0.4} mouth="X" armL={[16, 30]} armR={[16, 30]} />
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

const Choice: React.FC<{y: number; letter: string; title: string; sub: string; c: string; k: number}> = ({y, letter, title, sub, c, k}) => (
	<g transform={`translate(${540 + (1 - k) * 120} ${y})`} opacity={k}>
		<rect x={-480} y={-96} width={960} height={192} rx={28} fill="rgba(22,15,12,0.94)" stroke={c} strokeWidth={5} />
		<circle cx={-390} cy={0} r={64} fill={c} stroke={OL} strokeWidth={5} />
		<text x={-390} y={26} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={76} fill="#2a1d16">
			{letter}
		</text>
		<text x={-300} y={-8} fontFamily={COND} fontWeight={700} fontSize={56} fill="#fff">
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
	'тысячу': '#fbd75e',
	'Реал': '#fbd75e',
	'Реала': '#fbd75e',
	'Реал?': '#fbd75e',
	'ногами': '#fa625b',
	'чипсами': '#fbd75e',
	'одного': '#fa625b',
	'воздуху': '#fa625b',
	'возьмут': '#fbd75e',
	'чёрная': '#fa625b',
	'Ares': '#fa625b',
	'VPN': '#fa625b',
	'VPN,': '#fa625b',
	'Телеграме': '#fbd75e',
	'гаража': '#fbd75e',
	'«Торпедо»': '#fbd75e',
	'Торпедо': '#fbd75e',
	'ненавидят': '#fa625b',
	'триста': '#fbd75e',
	'комментариях': '#fbd75e',
	'Плесень': '#fa625b',
};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} color={ph.who === 'narr' ? undefined : '#f9c487'} />;
};

export const RealFilm: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const push = 1 + 0.05 * kf(lt / dur, [
		[0, 0],
		[1, 1, 'io'],
	]);
	const z = z0 * push;
	const ad = t >= 54.35 && t < 63.2;
	const plate = typeof shot.plate === 'function' ? shot.plate(t) : shot.plate;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<MontFont />
			<Audio src={staticFile('real/soundtrack.wav')} />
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
