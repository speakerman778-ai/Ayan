import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, drift, kf, mouthAt} from '../antarctica/KidRig';
import {KidSide} from '../antarctica/KidSide';
import {kidHand, reachArm} from '../okno/rig';
import tl from './timeline.json';
import {
	ADULT, AlarmClock, Bills, Boat, CarSide, CityNight, Cottage, CozyRoom, DAD, Dinner, GRANDPA, GRANNY, GiftBox, HOUSE_FL, KT_TABLE, Kitchen, LAKE_Y, Lake,
	MOM_HOME, MOM_SEA, ModernHouse, NB1, NB2, NR_DESK, NightRoom, Notebook, PlaneWindow, ROAD_Y, RainStreet, Road, SEA_FL, STREET_Y, SeaTerrace, TABLE_Y, TEEN,
} from './Sets';

export const MOTIV_SECONDS = tl.total;
const TOTAL = tl.total;

type Seg = {who: string; start: number; end: number; words: [string, number, number][]};
const SEGS = tl.segs as unknown as Seg[];
/* the hero lip-syncs only his own quote: «Теперь ваша очередь… для вас» */
const talkQuote = (t: number): Mouth => {
	if (t < 66.95 || t > 73.9) return 'smile';
	for (const s of SEGS)
		for (let i = 0; i < s.words.length; i++) {
			const [, a, b] = s.words[i];
			if (a >= 66.9 && t >= a - 0.03 && t <= b) return mouthAt(t, a, b, i) ?? 'X';
		}
	return 'smile';
};
const nod = (t: number, at: number, len = 0.5, amp = 7) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI * 2) * amp : 0);

/* ---------------- cast ---------------- */
type P = Omit<KidProps, 'x' | 'y'>;
const TEENP: P = {id: 'teen', s: 0.5, headS: 1.1, outfit: TEEN, seed: 3};
const ADULTP: P = {id: 'adult', s: 0.56, headS: 1.0, outfit: ADULT, adult: true, seed: 7};
const MOMP = (sea = false): P => ({id: sea ? 'moms' : 'mom', s: 0.52, headS: 1.0, outfit: sea ? MOM_SEA : MOM_HOME, female: true, hairdo: 'long', bigEyes: true, iris: '#7a4a2a', seed: 21});
const DADP: P = {id: 'dad', s: 0.56, headS: 1.0, outfit: DAD, adult: true, seed: 31};
const GRANP: P = {id: 'gran', s: 0.5, headS: 1.0, outfit: GRANNY, female: true, old: true, hairdo: 'bun', bigEyes: true, iris: '#5a6a8a', seed: 41};
const GPAP: P = {id: 'gpa', s: 0.52, headS: 1.0, outfit: GRANDPA, old: true, glasses: true, seed: 51};
const breathe = (t: number, seed = 0) => drift(t + seed, 4, 2);

/* ---------------- props ---------------- */
const Cup: React.FC<{steam?: number; t?: number}> = ({steam = 0, t = 0}) => (
	<g>
		<path d="M -26 -50 L -22 0 L 22 0 L 26 -50 Z" fill="#f2efe8" stroke={OL} strokeWidth={5} />
		<path d="M 24 -40 q 22 4 16 20 q -4 10 -18 8" fill="none" stroke={OL} strokeWidth={5} />
		{steam > 0 && [0, 1].map((k) => <path key={k} d={`M ${-8 + k * 14} ${-60 - ((t * 30 + k * 20) % 40)} q 8 -12 0 -24`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5 * steam} />)}
	</g>
);
const Phone: React.FC<{lit?: number; down?: boolean; t: number}> = ({lit = 0, down, t}) => (
	<g>
		<rect x={-42} y={-80} width={84} height={160} rx={14} fill={down ? '#2a2a30' : '#14141a'} stroke={OL} strokeWidth={5} />
		{!down && lit > 0 && (
			<g opacity={lit}>
				<rect x={-34} y={-70} width={68} height={140} rx={8} fill="#2a3a6a" />
				<rect x={-30} y={-52} width={60} height={34} rx={8} fill="#f2efe8" />
				<text x={0} y={-30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={13} fill="#1a1a1a">
					ГО ГУЛЯТЬ!!
				</text>
				<circle cx={0} cy={30} r={14 + 3 * Math.sin(t * 10)} fill="#fbd75e" opacity={0.6} />
			</g>
		)}
	</g>
);
const Rod: React.FC<{bend: number}> = ({bend}) => (
	<g>
		<path d={`M 0 0 Q ${120} ${-200 + bend * 60} ${260 + bend * 30} ${-260 + bend * 140}`} stroke="#5a3a22" strokeWidth={8} fill="none" strokeLinecap="round" />
		<line x1={260 + bend * 30} y1={-260 + bend * 140} x2={300 + bend * 10} y2={200} stroke="#e8e4dc" strokeWidth={2} opacity={0.8} />
	</g>
);
const Keys: React.FC = () => (
	<g>
		<circle cx={0} cy={0} r={14} fill="none" stroke="#c8c4bc" strokeWidth={5} />
		<rect x={-10} y={10} width={20} height={40} rx={6} fill="#2a2a30" stroke={OL} strokeWidth={3} />
	</g>
);
const Crumple: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 26}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d={`M ${-r} 0 l ${r * 0.4} ${-r * 0.8} l ${r * 0.8} ${r * 0.1} l ${r * 0.7} ${r * 0.5} l ${-r * 0.2} ${r * 0.8} l ${-r * 0.9} ${r * 0.3} Z`} fill="#f2efe6" stroke={OL} strokeWidth={4} />
		<path d={`M ${-r * 0.5} ${-r * 0.2} l ${r * 0.6} ${r * 0.3} M ${r * 0.1} ${-r * 0.5} l ${r * 0.2} ${r * 0.6}`} stroke="#bdb8ae" strokeWidth={3} />
	</g>
);
const Tear: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (k > 0 ? <path d={`M ${x} ${y + k * 40} q -9 14 0 20 q 9 -6 0 -20 Z`} fill="#bfe4ff" stroke="#5a8ab0" strokeWidth={2} opacity={Math.min(1, k * 3)} /> : null);

/* time plate as an overlay card */
const Clock: React.FC<{text: string; k?: number}> = ({text, k = 1}) => (
	<g transform="translate(540 420)" opacity={k}>
		<text textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={150} fill="#e8f0ff" stroke="#0a0c14" strokeWidth={10} paintOrder="stroke" opacity={0.9}>
			{text}
		</text>
	</g>
);

/* ---------------- the teen at his desk ---------------- */
const teenDesk = (t: number, o: Partial<KidProps>): KidProps => ({...TEENP, x: 470, y: NR_DESK + 0.5 * 330, noLegs: true, lean: 6, look: 0, lookY: 0.6, lid: 0.3, mouth: 'X', armL: [40, 120], armR: [40, 120], headTilt: breathe(t), ...o});

type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; subY?: number; plate?: string | null; noFlash?: boolean; grade?: number; noSubs?: boolean};

const SHOTS: Shot[] = [
	/* 1. night 2:47 — head on arms, lifts it, looks at the family photo */
	{
		t0: 0,
		cam: (lt) => [kf(lt, [[0, 520], [2.4, 520], [3.6, 360]]), kf(lt, [[0, 1150], [2.4, 1150], [3.6, 840]]), kf(lt, [[0, 1.15], [2.4, 1.2], [3.6, 1.9, 'io']])],
		plate: null,
		draw: (t) => {
			const up = kf(t, [[0.9, 0], [1.5, 1, 'out']]);
			const k = teenDesk(t, {lean: 30 - 26 * up, lid: kf(t, [[0, 0.95], [0.9, 0.95], [1.3, 0.35], [2.0, 0.15]]), look: kf(t, [[1.6, 0], [2.0, -0.9]]), lookY: kf(t, [[1.0, 0.8], [1.6, 0.2], [2.0, -0.1]]), turn: kf(t, [[1.6, 0], [2.1, -0.5]]), headTilt: 10 - 10 * up + breathe(t), armL: [kf(t, [[0.9, 80], [1.5, 30]]), kf(t, [[0.9, 130], [1.5, 110]])], armR: [kf(t, [[0.9, 80], [1.5, 30]]), kf(t, [[0.9, 130], [1.5, 110]])], brow: -0.3});
			return (
				<NightRoom t={t} photoGlow={kf(t, [[1.8, 0], [2.6, 1]])}>
					<Kid {...k} />
				</NightRoom>
			);
		},
		over: (t) => <Clock text="2:47" k={kf(t, [[0, 0], [0.3, 1], [1.8, 1], [2.3, 0]])} />,
	},
	/* 2. mom at dawn: the alarm rings, she switches it off, tired */
	{
		t0: 4.1,
		cam: [540, 1180, 1.25],
		plate: 'КАЖДОЕ УТРО · 6:00',
		draw: (t, lt) => {
			const base: KidProps = {...MOMP(), x: 430, y: KT_TABLE + 0.52 * 330, noLegs: true, lid: kf(lt, [[0, 0.7], [0.4, 0.3], [1.6, 0.45]]), look: 0.6, lookY: 0.6, brow: -0.6, mouth: lt > 0.3 && lt < 1.0 ? 'O' : 'sad', headTilt: breathe(t) - 6, armL: [12, 40]};
			const clock: [number, number] = [740, KT_TABLE - 6];
			const r = kf(lt, [[0.6, 0], [1.0, 1, 'out'], [1.5, 1], [1.9, 0, 'out']]);
			const armR = reachArm(base, 1, clock[0], clock[1] - 150);
			const k: KidProps = {...base, armR: [kf(r, [[0, 20], [1, armR[0]]]), kf(r, [[0, 70], [1, armR[1]]])]};
			return (
				<Kitchen t={t} front={<AlarmClock x={clock[0]} y={clock[1]} t={t} ring={lt < 1.0} text="6:00" />}>
					<Kid {...k} />
				</Kitchen>
			);
		},
	},
	/* 3. the bills: her palm pushes them away, she breathes out */
	{
		t0: 7.7,
		cam: [560, 1250, 1.7],
		plate: null,
		draw: (t, lt) => {
			const base: KidProps = {...MOMP(), x: 430, y: KT_TABLE + 0.52 * 330, noLegs: true, look: 0.5, lookY: 0.7, brow: kf(lt, [[0.6, -0.6], [1.4, 0]]), lid: kf(lt, [[1.2, 0.3], [1.6, 0.7]]), mouth: lt > 1.2 ? 'smile' : 'sad', headTilt: breathe(t) + kf(lt, [[1.2, 0], [1.6, -6]]), armL: [12, 40]};
			const push = kf(lt, [[0.6, 0], [1.3, 1, 'io']]);
			const bx = 640 + push * 260;
			const reach = kf(lt, [[0.1, 0], [0.6, 1, 'out'], [1.3, 1], [1.7, 0]]);
			const a = reachArm(base, 1, bx - 60, KT_TABLE - 30);
			const k: KidProps = {...base, armR: [kf(reach, [[0, 20], [1, a[0]]]), kf(reach, [[0, 70], [1, a[1]]])]};
			return (
				<Kitchen t={t} front={<Bills x={640} y={KT_TABLE - 6} away={push} />}>
					<Kid {...k} />
				</Kitchen>
			);
		},
	},
	/* 4. the sea at sunset: tea, wind, eyes closed, smiling */
	{
		t0: 10.0,
		cam: (lt) => [540, kf(lt, [[0, 1100], [4.3, 1180]]), kf(lt, [[0, 1.0], [4.3, 1.25]])],
		plate: 'ТЕПЕРЬ',
		draw: (t, lt) => {
			const k: KidProps = {...MOMP(true), x: 400, y: SEA_FL + 40, look: 0.5, lookY: -0.2, lid: kf(lt, [[0, 0.15], [1.8, 0.15], [2.2, 1]]), mouth: 'smile', headTilt: breathe(t) + kf(lt, [[1.8, 0], [2.4, 8]]), turn: 0.3, armL: [16 + Math.sin(t * 1.3) * 3, 30], armR: [30, 110], hold: <Cup steam={1} t={t} />, holdRot: -10, legL: [-3, 3], legR: [3 + Math.sin(t * 1.5) * 2, 3]};
			return (
				<SeaTerrace t={t}>
					<Kid {...k} />
					{[0, 1].map((g) => (
						<path key={g} d={`M ${700 + ((t * 40 + g * 160) % 500)} ${560 + g * 90 + Math.sin(t * 3 + g) * 10} q 20 -18 40 0 q 20 -18 40 0`} stroke="#2a1a10" strokeWidth={5} fill="none" />
					))}
				</SeaTerrace>
			);
		},
	},
	/* 5. dad drives the new car */
	{
		t0: 14.3,
		cam: (lt) => [kf(lt, [[0, 540], [2.6, 560]]), kf(lt, [[0, 1250], [2.6, 1380]]), kf(lt, [[0, 1.0], [2.0, 1.05], [2.6, 1.9, 'io']])],
		plate: null,
		draw: (t, lt) => {
			const driver = <Kid {...DADP} x={-40} y={-130 + 0.56 * 330 + 200} noLegs look={0.6} lookY={0} lid={0.15} mouth="smile" headTilt={breathe(t) + nod(lt, 2.6, 0.6, 4)} armL={[50, 80]} armR={[50, 80]} />;
			return (
				<Road t={t} speed={700}>
					<CarSide x={540} y={ROAD_Y + 10 + Math.sin(t * 9) * 2} s={1.15} t={t} c="#2a6ab0" cSh="#1e4e86" spin={t * 600} driver={driver} />
				</Road>
			);
		},
	},
	/* 6. at the garages: dad tells the neighbours about his son, proud */
	{
		t0: 18.2,
		cam: (lt) => (lt < 3.1 ? [560, 1300, 1.05] : [400, 1280, 1.9]),
		plate: null,
		draw: (t, lt) => {
			const talking = lt < 3.0;
			const d: KidProps = {...DADP, x: 380, y: 1720, mouth: talking ? (Math.floor(t * 8) % 3 === 0 ? 'O' : 'X') : 'smile', look: lt > 3.1 ? -0.1 : 0.6, lookY: lt > 3.1 ? -0.3 : -0.1, lid: lt > 3.1 ? 0.25 : 0.15, brow: lt > 3.1 ? -0.2 : 0.1, turn: lt > 3.1 ? 0 : 0.4, headTilt: breathe(t) + nod(lt, 1.2, 0.5, 5) + (lt > 3.6 ? -6 : 0), armL: [16, 30], armR: talking ? [kf(lt % 1.4, [[0, 30], [0.4, 70], [0.9, 60], [1.4, 30]]), 90] : [kf(lt, [[3.1, 30], [3.5, 60]]), kf(lt, [[3.1, 90], [3.5, 150]])], handR: talking ? 'open' : 'fist', legL: [-4, 3], legR: [4 + Math.sin(t * 1.4) * 2, 3]};
			return (
				<Road t={t} speed={0}>
					<CarSide x={120} y={ROAD_Y + 10} s={0.95} t={t} c="#2a6ab0" cSh="#1e4e86" />
					<Kid id="nb1" s={0.52} outfit={NB1} adult x={700} y={1720} look={-0.6} lookY={-0.1} lid={0.15} mouth={lt > 1.5 ? 'smile' : 'X'} turn={-0.4} headTilt={breathe(t, 2) + nod(lt, 1.9, 0.5, 5)} armL={[16, 30]} armR={[20, 60]} brow={-0.1} />
					<Kid id="nb2" s={0.5} outfit={NB2} old x={900} y={1730} look={-0.7} lookY={-0.1} lid={0.2} mouth={lt > 2.2 ? 'O' : 'smile'} turn={-0.5} headTilt={breathe(t, 5)} armL={[20, 70]} armR={[16, 30]} />
					<Kid {...d} />
				</Road>
			);
		},
	},
	/* 7. grandma's cosy house */
	{
		t0: 24.2,
		cam: (lt) => [540, kf(lt, [[0, 1000], [2.9, 1100]]), kf(lt, [[0, 1.0], [2.9, 1.15]])],
		plate: null,
		draw: (t) => <Cottage t={t} />,
	},
	/* 8. grandma in the armchair with the gift */
	{
		t0: 27.1,
		cam: [470, 1220, 1.5],
		plate: null,
		draw: (t, lt) => (
			<CozyRoom t={t}>
				<Kid {...GRANP} x={420} y={1330 + 0.5 * 330} noLegs look={0.3} lookY={0.5} lid={kf(lt, [[0, 0.2], [1.0, 0.5]])} mouth="smile" blush={0.4} headTilt={breathe(t) + 6} armL={[40, 110]} armR={[40, 110]} hold={<GiftBox s={0.8} />} holdRot={0} />
			</CozyRoom>
		),
	},
	/* 9. grandpa on the lake: a bite, he laughs */
	{
		t0: 28.9,
		cam: (lt) => [kf(lt, [[0, 540], [5.8, 470]]), kf(lt, [[0, 1080], [5.8, 1060]]), kf(lt, [[0, 1.0], [5.8, 1.35]])],
		plate: null,
		draw: (t, lt) => {
			const bite = kf(lt, [[2.4, 0], [2.7, 1], [3.6, 0.6], [4.2, 1], [5.0, 0.4]]);
			const bob = Math.sin(t * 1.8) * 6;
			return (
				<Lake t={t}>
					<Kid {...GPAP} x={430} y={LAKE_Y + 30 + 0.52 * 330 - 120 + bob} noLegs look={kf(lt, [[0, 0.8], [2.6, 0.8], [3.2, 0.2]])} lookY={kf(lt, [[0, 0.3], [2.6, 0.5], [3.2, -0.2]])} lid={0.2} mouth={lt > 2.7 ? (lt > 3.2 ? 'smile' : 'O') : 'X'} brow={lt > 2.7 && lt < 3.2 ? -0.4 : 0} headTilt={breathe(t) + (lt > 3.3 ? Math.sin(lt * 14) * 4 * kf(lt, [[3.3, 1], [4.6, 0]]) : 0)} armL={[50, 70]} armR={[50, 70]} hold={<Rod bend={bite} />} holdRot={-10} />
					<Boat x={480} y={LAKE_Y + 80} t={t} />
				</Lake>
			);
		},
	},
	/* 10. now look at yourself — the grown-up hero turns to us */
	{
		t0: 34.7,
		cam: (lt) => [540, 1180, kf(lt, [[0, 1.3], [1.9, 1.6, 'io']])],
		plate: null,
		draw: (t, lt) => (
			<CityNight t={t} rail>
				<Kid {...ADULTP} x={540} y={1760} look={kf(lt, [[0, 0.9], [0.8, 0]])} lookY={-0.1} turn={kf(lt, [[0, 0.8], [0.8, 0, 'out']])} lid={0.12} mouth="smile" headTilt={breathe(t) + nod(lt, 1.0, 0.5, 5)} armL={[16, 30]} armR={[kf(lt, [[0.6, 16], [1.0, 40]]), kf(lt, [[0.6, 30], [1.0, 120]])]} legL={[-4, 3]} legR={[4, 3]} />
			</CityNight>
		),
	},
	/* 11. behind the wheel of an expensive car */
	{
		t0: 36.6,
		cam: (lt) => [kf(lt, [[0, 620], [1.8, 540]]), 1300, kf(lt, [[0, 1.05], [1.8, 1.15]])],
		plate: null,
		draw: (t) => {
			const driver = <Kid {...ADULTP} x={-30} y={-120 + 0.56 * 330 + 200} noLegs look={0.7} lookY={0} lid={0.12} mouth="smile" headTilt={breathe(t)} armL={[50, 80]} armR={[50, 80]} />;
			return (
				<Road t={t} night speed={900}>
					<CarSide x={540} y={ROAD_Y + 10} s={1.2} t={t} c="#1a1c22" cSh="#0e0f12" spin={t * 800} driver={driver} premium lights />
				</Road>
			);
		},
	},
	/* 12. the house of your dreams, stylish clothes */
	{
		t0: 38.4,
		cam: (lt) => [540, kf(lt, [[0, 1200], [2.9, 1280]]), kf(lt, [[0, 1.0], [2.9, 1.12]])],
		plate: null,
		draw: (t, lt) => {
			const ph = lt / 0.55;
			const wx = 960 - kf(lt, [[0, 0], [1.8, 1]]) * 360;
			return (
				<ModernHouse t={t}>
					{lt < 1.8 ? (
						<KidSide x={wx} y={HOUSE_FL + 90} s={0.56} flip outfit={ADULT} phase={ph} walk={1} look={0.5} lid={0.12} mouth="smile" />
					) : (
						<Kid {...ADULTP} x={600} y={HOUSE_FL + 90} look={0} lookY={-0.1} lid={0.12} mouth="smile" turn={0} headTilt={breathe(t) + nod(lt, 1.9, 0.5, 4)} armL={[kf(lt, [[1.9, 16], [2.3, 40]]), kf(lt, [[1.9, 30], [2.3, 120]])]} armR={[kf(lt, [[1.9, 16], [2.3, 40]]), kf(lt, [[1.9, 30], [2.3, 120]])]} handL="fist" handR="fist" legL={[-4, 3]} legR={[4, 3]} />
					)}
				</ModernHouse>
			);
		},
	},
	/* 13. traveling the world: plane window over the clouds */
	{
		t0: 41.3,
		cam: (lt) => [540, 930, kf(lt, [[0, 1.0], [1.4, 1.1]])],
		plate: null,
		draw: (t) => <PlaneWindow t={t} />,
	},
	/* 14. rooftop at night: anything you once feared to dream of */
	{
		t0: 42.7,
		cam: (lt) => [540, kf(lt, [[0, 1100], [4.2, 1200]]), kf(lt, [[0, 0.95], [4.2, 1.2]])],
		plate: null,
		draw: (t, lt) => {
			const open = kf(lt, [[1.2, 0], [1.8, 1, 'out']]);
			return (
				<CityNight t={t} rail>
					<Kid {...ADULTP} x={540} y={1760} look={0} lookY={-0.6} lid={kf(lt, [[2.4, 0.12], [2.9, 0.6]])} mouth="smile" headTilt={breathe(t) - 6 * open} armL={[16 + open * 90, 30 + open * 10]} armR={[16 + open * 90, 30 + open * 10]} legL={[-6, 3]} legR={[6, 3]} />
					{Array.from({length: 6}).map((_, i) => (
						<circle key={i} cx={200 + i * 140} cy={300 + ((t * 60 + i * 90) % 400)} r={4} fill="#fbd75e" opacity={0.5 * open} />
					))}
				</CityNight>
			);
		},
	},
	/* 15. hard cut back: cold, alone */
	{
		t0: 46.9,
		cam: (lt) => [480, 1130, kf(lt, [[0, 1.1], [2.2, 1.25]])],
		plate: null,
		grade: 1.4,
		draw: (t) => (
			<NightRoom t={t} cold={1}>
				<Kid {...teenDesk(t, {lean: 24, lid: 0.6, lookY: 0.8, armL: [70, 130], armR: [70, 130], brow: -0.5, mouth: 'sad'})} />
			</NightRoom>
		),
	},
	/* 16. he decides not to give up: lifts his head, opens the notebook */
	{
		t0: 49.1,
		cam: (lt) => [520, 1220, kf(lt, [[0, 1.4], [3.8, 1.6]])],
		plate: null,
		draw: (t, lt) => {
			const nbX = 520;
			const nbY = NR_DESK - 4;
			const reach = kf(lt, [[1.6, 0], [2.1, 1, 'out'], [3.0, 1]]);
			const open = kf(lt, [[2.2, 0], [2.8, 1, 'io']]);
			const base = teenDesk(t, {lean: kf(lt, [[0, 24], [1.0, 4]]), lid: kf(lt, [[0, 0.6], [1.0, 0.2]]), lookY: kf(lt, [[0, 0.8], [1.0, -0.1], [1.6, 0.8]]), brow: kf(lt, [[0, -0.5], [1.0, 0.4]]), mouth: 'X', armL: [kf(lt, [[0, 70], [1, 30]]), kf(lt, [[0, 130], [1, 110]])], headTilt: breathe(t) + nod(lt, 1.1, 0.5, 6)});
			const a = reachArm(base, 1, nbX - 150 + open * 160, nbY - 20 - Math.sin(open * Math.PI) * 60);
			const k: KidProps = {...base, armR: [kf(reach, [[0, 30], [1, a[0]]]), kf(reach, [[0, 110], [1, a[1]]])]};
			return (
				<NightRoom t={t} cold={0.6} front={<Notebook x={nbX} y={nbY} open={open} t={t} />}>
					<Kid {...k} />
				</NightRoom>
			);
		},
	},
	/* 17. others went out — he turns the phone face down and writes */
	{
		t0: 52.9,
		cam: [560, 1260, 1.7],
		plate: null,
		draw: (t, lt) => {
			const ph: [number, number] = [790, NR_DESK - 10];
			const flip = kf(lt, [[1.0, 0], [1.4, 1]]);
			const reach = kf(lt, [[0.6, 0], [1.0, 1, 'out'], [1.5, 1], [1.9, 0]]);
			const write = kf(lt, [[1.9, 0], [2.8, 1]]);
			const base = teenDesk(t, {lean: 6, lid: 0.25, look: kf(lt, [[0.2, 0], [0.5, 0.8], [1.5, 0.8], [1.9, 0.1]]), lookY: 0.8, brow: 0.3, mouth: 'X'});
			const a = reachArm(base, 1, ph[0], ph[1] - 30);
			const w = reachArm(base, 1, 560 + write * 80, NR_DESK - 30);
			const armR: [number, number] = lt < 1.9 ? [kf(reach, [[0, 30], [1, a[0]]]), kf(reach, [[0, 110], [1, a[1]]])] : w;
			return (
				<NightRoom t={t} cold={0.6} front={
					<g>
						<Notebook x={520} y={NR_DESK - 4} open={1} writing={write} t={t} />
						<g transform={`translate(${ph[0]} ${ph[1]}) rotate(90) scale(${1 - flip * 2} 1)`}>
							<Phone t={t} lit={1} down={flip > 0.5} />
						</g>
					</g>
				}>
					<Kid {...base} armR={armR} armL={[30, 110]} />
				</NightRoom>
			);
		},
	},
	/* 18. nothing worked: red marks, crumpled sheets — he tries again */
	{
		t0: 55.6,
		cam: [520, 1220, 1.6],
		plate: null,
		grade: 1.2,
		draw: (t, lt) => {
			const despair = kf(lt, [[0.2, 0], [0.6, 1], [1.7, 1], [2.1, 0]]);
			const write = kf(lt, [[2.2, 0], [2.9, 1]]);
			const base = teenDesk(t, {lean: 6 + despair * 14, lid: despair ? 0.55 : 0.2, lookY: 0.8, brow: despair > 0.5 ? -0.6 : 0.4, mouth: despair > 0.5 ? 'sad' : 'X', headTilt: breathe(t) + despair * 6 + nod(lt, 2.0, 0.5, 6), armL: [kf(despair, [[0, 30], [1, 100]]), kf(despair, [[0, 110], [1, 160]])]});
			const w = reachArm(base, 1, 560 + write * 80, NR_DESK - 30);
			const armR: [number, number] = lt < 2.1 ? [kf(despair, [[0, 30], [1, 100]]), kf(despair, [[0, 110], [1, 160]])] : w;
			return (
				<NightRoom t={t} cold={0.8} front={
					<g>
						<Notebook x={520} y={NR_DESK - 4} open={1} marks={1} writing={write} t={t} />
						<Crumple x={250} y={NR_DESK - 20} />
						<Crumple x={340} y={NR_DESK - 14} r={20} />
						<Crumple x={820} y={NR_DESK - 18} r={24} />
					</g>
				}>
					<Kid {...base} armR={armR} />
				</NightRoom>
			);
		},
	},
	/* 19. rain: he keeps walking forward */
	{
		t0: 58.5,
		cam: [540, 1300, 1.15],
		plate: null,
		grade: 1.3,
		draw: (t, lt) => (
			<RainStreet t={t} camX={lt * 160}>
				<KidSide x={500} y={STREET_Y + 100} s={0.55} outfit={TEEN} phase={lt / 0.55} walk={1} look={0.5} lookY={0} lid={0.3} mouth="X" headTilt={4} />
			</RainStreet>
		),
	},
	/* 20. one day: the family dinner, you say it */
	{
		t0: 62.3,
		cam: (lt) => [540, kf(lt, [[0, 1180], [6.6, 1150]]), kf(lt, [[0, 0.98], [6.6, 1.1]])],
		plate: null,
		draw: (t, lt) => {
			const sitY = (s: number) => TABLE_Y + 40 + s * 330;
			const all = lt > 4.6;
			return (
				<Dinner t={t}>
					<Kid {...GPAP} x={130} y={sitY(0.5)} s={0.5} noLegs look={0.6} lookY={-0.2} lid={0.2} mouth="smile" headTilt={breathe(t, 1) + nod(lt, 5.2, 0.6, 5)} armL={[20, 40]} armR={[20, 40]} />
					<Kid {...GRANP} x={310} y={sitY(0.48)} s={0.48} noLegs look={0.6} lookY={-0.3} lid={0.2} mouth="smile" headTilt={breathe(t, 2)} armL={[20, 40]} armR={[20, 40]} />
					<Kid {...DADP} x={800} y={sitY(0.54)} s={0.54} noLegs look={-0.6} lookY={-0.2} lid={0.15} mouth="smile" headTilt={breathe(t, 3)} armL={[20, 40]} armR={[20, 40]} />
					<Kid {...MOMP()} x={960} y={sitY(0.5)} s={0.5} noLegs look={-0.7} lookY={-0.3} lid={0.15} mouth="smile" headTilt={breathe(t, 4)} armL={[20, 40]} armR={[20, 40]} />
					<Kid {...ADULTP} x={545} y={TABLE_Y + 120} look={kf(lt, [[0, -0.6], [1.6, -0.6], [2.4, 0.6], [3.4, 0.6], [4.4, 0]])} lookY={0} lid={0.12} mouth={talkQuote(t)} turn={kf(lt, [[0, -0.3], [1.6, -0.3], [2.4, 0.3], [3.4, 0.3], [4.4, 0]])} headTilt={breathe(t) + (all ? nod(lt, 4.9, 0.5, 5) : 0)} armL={[kf(lt, [[4.6, 16], [5.0, 50]]), kf(lt, [[4.6, 30], [5.0, 100]])]} armR={[kf(lt, [[4.6, 16], [5.0, 50]]), kf(lt, [[4.6, 30], [5.0, 100]])]} handL="open" handR="open" />
				</Dinner>
			);
		},
	},
	/* 21. close: mom and grandma — a tear of happiness */
	{
		t0: 68.95,
		cam: [700, 1180, 1.75],
		plate: null,
		draw: (t, lt) => {
			const sitY = (s: number) => TABLE_Y + 40 + s * 330;
			return (
				<Dinner t={t}>
					<Kid {...GRANP} x={520} y={sitY(0.48)} s={0.48} noLegs look={0.6} lookY={-0.3} lid={0.35} mouth="smile" blush={0.5} headTilt={breathe(t, 2) + 4} armL={[20, 40]} armR={[50, 110]} handR="open" />
					<Kid {...MOMP()} x={860} y={sitY(0.5)} s={0.5} noLegs look={-0.7} lookY={-0.3} lid={0.3} mouth="smile" blush={0.5} brow={-0.4} headTilt={breathe(t, 4) - 5} armL={[60, 130]} armR={[20, 40]} handL="open" />
					<Tear x={878} y={sitY(0.5) - 0.5 * 830} k={kf(lt, [[0.4, 0], [1.9, 1]])} />
				</Dinner>
			);
		},
	},
	/* 22. close: the hero finishes the sentence, dad and grandpa nod */
	{
		t0: 71.1,
		cam: (lt) => (lt < 1.6 ? [545, 1120, 2.0] : [470, 1200, 1.45]),
		plate: null,
		draw: (t, lt) => {
			const sitY = (s: number) => TABLE_Y + 40 + s * 330;
			return (
				<Dinner t={t}>
					<Kid {...GPAP} x={200} y={sitY(0.5)} s={0.5} noLegs look={0.6} lookY={-0.2} lid={0.25} mouth="smile" headTilt={breathe(t, 1) + nod(lt, 1.8, 0.6, 6)} armL={[20, 40]} armR={[20, 40]} />
					<Kid {...DADP} x={760} y={sitY(0.54)} s={0.54} noLegs look={-0.6} lookY={-0.2} lid={0.2} mouth="smile" headTilt={breathe(t, 3) + nod(lt, 2.1, 0.6, 6)} armL={[20, 40]} armR={[kf(lt, [[2.2, 20], [2.6, 70]]), kf(lt, [[2.2, 40], [2.6, 100]])]} handR="fist" />
					<Kid {...ADULTP} x={480} y={TABLE_Y + 120} look={0} lookY={-0.1} lid={kf(lt, [[0, 0.12], [2.0, 0.3]])} mouth={talkQuote(t)} headTilt={breathe(t) + nod(lt, 0.6, 0.5, 5)} armL={[40, 120]} armR={[40, 120]} handL="open" handR="open" />
				</Dinner>
			);
		},
	},
	/* 23. back in the room: dawn is coming, he keeps going; the future self in the glass */
	{
		t0: 73.98,
		cam: (lt) => [kf(lt, [[0, 560], [6.4, 700]]), kf(lt, [[0, 1150], [6.4, 900]]), kf(lt, [[0, 1.2], [6.4, 1.55]])],
		plate: null,
		draw: (t, lt) => {
			const dawn = kf(lt, [[0, 0.1], [6.4, 0.9]]);
			const write = (lt * 0.6) % 1;
			const base = teenDesk(t, {lean: 6, lid: 0.2, look: lt > 2.2 && lt < 4.8 ? 0.8 : 0, lookY: lt > 2.2 && lt < 4.8 ? -0.6 : 0.8, turn: lt > 2.2 && lt < 4.8 ? 0.4 : 0, brow: 0.3, mouth: lt > 3 && lt < 4.8 ? 'smile' : 'X'});
			const w = reachArm(base, 1, 560 + write * 80, NR_DESK - 30);
			const ghost = kf(lt, [[2.6, 0], [3.6, 0.55], [5.6, 0.55], [6.3, 0]]);
			return (
				<NightRoom t={t} dawn={dawn} front={<Notebook x={520} y={NR_DESK - 4} open={1} writing={lt > 2.2 && lt < 4.8 ? 0 : write} t={t} />} reflect={
					<g opacity={ghost}>
						<Kid {...ADULTP} id="ghost" x={800} y={1030} s={0.42} look={-0.6} lookY={0.3} lid={0.15} mouth="smile" turn={-0.3} armL={[16, 30]} armR={[16, 30]} />
					</g>
				}>
					<Kid {...base} armR={lt > 2.2 && lt < 4.8 ? [30, 110] : w} />
				</NightRoom>
			);
		},
	},
	/* 24. final: don't stop */
	{
		t0: 80.4,
		cam: (lt) => [520, kf(lt, [[0, 1150], [5.9, 1200]]), kf(lt, [[0, 1.0], [5.9, 1.12]])],
		plate: null,
		draw: (t, lt) => {
			const up = kf(lt, [[2.0, 0], [2.6, 1, 'out']]);
			return (
				<NightRoom t={t} dawn={1} front={<Notebook x={520} y={NR_DESK - 4} open={1} writing={1} t={t} />}>
					<Kid {...teenDesk(t, {lean: 6 - up * 6, lid: 0.15, look: 0, lookY: kf(lt, [[2.0, 0.8], [2.6, -0.1]]), turn: 0, brow: 0.2, mouth: up > 0.5 ? 'smile' : 'X', headTilt: breathe(t) + nod(lt, 4.6, 0.5, 5), armR: [30, 110]})} />
				</NightRoom>
			);
		},
		over: (t, lt) => {
			const k = kf(lt, [[0.1, 0], [0.4, 1, 'out'], [1.9, 1], [2.2, 0]]);
			return k > 0 ? (
				<g transform={`translate(540 330) scale(${0.85 + 0.15 * k})`} opacity={k}>
					<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={130} fill="#f2efe8" stroke="#1a0f08" strokeWidth={14} paintOrder="stroke">
						НЕ
					</text>
					<text x={0} y={120} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={100} fill="#fbd75e" stroke="#1a0f08" strokeWidth={14} paintOrder="stroke">
						ОСТАНАВЛИВАЙСЯ
					</text>
				</g>
			) : null;
		},
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	const t1 = SHOTS[i + 1]?.t0 ?? TOTAL;
	return {s, i, lt: t - s.t0, dur: t1 - s.t0};
};

type W = {text: string; start: number; end: number};
const PHRASES: W[][] = (() => {
	const out: W[][] = [];
	for (const s of SEGS) {
		let cur: W[] = [];
		s.words.forEach(([w, a, b], i) => {
			cur.push({text: w.replace(/[«»]/g, ''), start: a, end: b});
			const clean = w.replace(/[«»]/g, '');
			const endS = /[.?!:…]$/.test(clean);
			const comma = /,$/.test(clean);
			const last = i === s.words.length - 1;
			const n = cur.length;
			if (last || (endS && n >= 1) || (comma && n >= 3) || n >= 5) {
				out.push(cur);
				cur = [];
			}
		});
		if (cur.length) out.push(cur);
	}
	return out;
})();
const Y = '#fbd75e';
const R = '#fa625b';
const HOT: Record<string, string> = {
	'получилось!': Y,
	'мама': Y,
	'работе.': R,
	'деньгах.': R,
	'путешествует,': Y,
	'себя.': Y,
	'отец': Y,
	'новой': Y,
	'машине,': Y,
	'гордится.': Y,
	'бабушка': Y,
	'уютном': Y,
	'доме.': Y,
	'дедушка': Y,
	'наслаждаться': Y,
	'себя!': Y,
	'дорогой': Y,
	'машины,': Y,
	'мечты,': Y,
	'миру': Y,
	'всё,': Y,
	'интересное?': Y,
	'сдаваться.': R,
	'работал': Y,
	'снова.': Y,
	'бросить,': R,
	'вперёд.': Y,
	'Теперь': Y,
	'очередь': Y,
	'отдыхать.': Y,
	'меня.': Y,
	'вас».': Y,
	'вас.': Y,
	'сдавайся': R,
	'прекрасной': Y,
	'останавливайся!': R,
	'спасибо': Y,
	'сдался!': R,
};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.12) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph[ph.length - 1].end + 0.6 && (!next || t < next[0].start - 0.12)) return null;
	const quote = ph[0].start >= 66.9 && ph[0].start < 74;
	return <SoftSubs words={ph} t={t} y={y} hot={HOT} strong color={quote ? '#f9c487' : undefined} />;
};

export const Motiv: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = z0 * (1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<Audio src={staticFile('motiv/soundtrack.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.grade !== 0 && <Grade k={shot.grade ?? 1} />}
				{shot.over?.(t, lt)}
				{shot.plate && <DayPlate text={shot.plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1340} />}
		</AbsoluteFill>
	);
};

export {kidHand};
