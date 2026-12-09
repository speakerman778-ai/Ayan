import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid as KidBase, KidProps, Mouth, OL, Outfit, drift, kf, mouthAt} from '../antarctica/KidRig';
import {kidHand, reachArm} from '../okno/rig';
import tl from './timeline5.json';
import {Ball, GG, Garages as GaragesBase, KID2, KID3, TIMUR} from './Sets';
import {Choice, GO, LZ, PAL, Tyre, phoneUp} from './Film2';

/* 365 дней до Реала — серия 5 «Пять на пять» */
export const REAL5_SECONDS = tl.total;
const TOTAL = tl.total;

type Seg = {who: string; start: number; end: number; words: [string, number, number][]};
const SEGS = tl.segs as unknown as Seg[];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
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
const nod = (t: number, at: number, len = 0.5, amp = 7) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI * 2) * amp : 0);
const shake = (t: number, a: number, b: number, amp = 6) => (t >= a && t < b ? Math.sin((t - a) * 18) * amp : 0);
const hop = (t: number, at: number, len = 0.45, h = 40) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI) * h : 0);
/** stepping legs while moving between a and b (one step ≈ 0.28 s for running, 0.5 s walking) */
const steps = (t: number, a: number, b: number, rate = 11, amp = 16): Partial<KidProps> => {
	const on = t > a && t < b;
	const st = on ? Math.sin((t - a) * rate) : 0;
	return {legL: [-4 - st * amp, 4 + Math.max(0, st) * 20], legR: [4 + st * amp, 4 + Math.max(0, -st) * 20]};
};
const idle = (t: number, seed: number): Partial<KidProps> => ({headTilt: drift(t, seed, 3), legL: [-3 + Math.sin(t * 1.7 + seed) * 2, 3], legR: [3, 3]});
const phones = (P: KidProps, k: number) => (k > 0.02 ? phoneUp(P, k) : {});
const hand = (P: KidProps, side: -1 | 1) => kidHand(P, side);


/* ================= physics / life ================= */
/** impacts: time, strength, world x (for local reactions) */
const IMPACTS: [number, number, number][] = [
	[1.25, 0.15, 200], [2.6, 0.15, 200],
	[25.0, 0.35, 900], [25.55, 0.35, 900], [26.1, 0.35, 900], [26.65, 0.4, 900],
	[36.6, 0.2, 900], [37.2, 0.2, 860], [37.8, 0.2, 800],
	[38.25, 1.0, 700], [40.35, 0.6, 600], [40.9, 0.7, 90],
	[61.9, 0.5, 900], [62.35, 0.6, 300], [63.7, 0.4, 330],
	[65.3, 0.3, 1200], [66.8, 0.6, 1330], [67.25, 1.0, 1560], [67.6, 0.4, 1200], [68.3, 0.4, 1200],
	[70.0, 0.6, 480], [70.75, 0.5, 560],
	[72.3, 0.3, 900], [73.05, 1.0, 680], [76.2, 0.9, 950],
	[80.15, 0.5, 1000], [80.45, 0.55, 940], [80.75, 0.6, 880], [81.05, 0.7, 820], [81.35, 0.8, 760],
];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);
/** local hit near x: how hard an object at x shakes */
const hitAt = (t: number, x: number, r = 260) => IMPACTS.reduce((a, [t0, k, ix]) => a + (Math.abs(ix - x) < r ? k * damp(t, t0, 22, 5) : 0), 0);
const CLOCK = {t: 0};
/** every character breathes, sways, keeps the arms alive and flinches on impacts */
const Kid: React.FC<KidProps> = (p) => {
	const t = CLOCK.t;
	const sd = (p.seed ?? 1) * 1.7;
	const fl = hitAt(t, p.x, 420);
	const live = (a: [number, number] | undefined, ph: number): [number, number] | undefined => {
		const v = a ?? [6, 14];
		if (v[0] > 40 || v[1] > 60) return a;
		return [v[0] + 5 + Math.sin(t * 1.9 + sd + ph) * 6, v[1] + 10 + Math.sin(t * 1.4 + sd + ph) * 10];
	};
	return (
		<KidBase
			{...p}
			lean={(p.lean ?? 0) + Math.sin(t * 1.25 + sd) * 1.6 + fl * 3}
			headTilt={(p.headTilt ?? 0) + fl * 4}
			rootY={(p.rootY ?? 0) + Math.abs(fl) * 4}
			armL={live(p.armL, 0)}
			armR={live(p.armR, 1.3)}
		/>
	);
};
/** tyre post that wobbles when hit */
const Post: React.FC<{x: number}> = ({x}) => {
	const w = hitAt(CLOCK.t, x, 220) * 6 + Math.sin(CLOCK.t * 0.9 + x) * 0.6;
	return (
		<g>
			<ellipse cx={x} cy={GG + 6} rx={100} ry={14} fill="#000" opacity={0.3} />
			<Tyre x={x} y={GG} />
			<g transform={`rotate(${w} ${x} ${GG - 128})`}>
				<Tyre x={x + 4} y={GG - 128} rot={3} />
				<g transform={`rotate(${w * 0.8} ${x} ${GG - 256})`}>
					<Tyre x={x - 2} y={GG - 256} rot={-2} s={0.96} />
				</g>
			</g>
		</g>
	);
};
/** dust puffs at feet/impacts */
const PUFFS: [number, number, number, number][] = [
	...IMPACTS.filter(([, k]) => k >= 0.3).map(([t0, k, x]) => [t0, x, k, 0] as [number, number, number, number]),
	...[36.4, 36.7, 37.0, 37.3, 37.6, 37.9, 38.6, 38.9, 39.2, 39.5, 39.8, 40.1].map((t0, i) => [t0, kf(t0, [[36.3, 1000], [38.6, 760], [40.3, 600]]) + 30, 0.25, i] as [number, number, number, number]),
	...[64.6, 64.9, 65.6, 65.9, 66.2, 66.5].map((t0, i) => [t0, kf(t0, [[64.4, 1020], [65.3, 1150], [66.7, 1300]]) - 30, 0.25, i] as [number, number, number, number]),
	...[80.15, 80.45, 80.75, 81.05, 81.35].map((t0, i) => [t0, 1060 - ramp(t0 - 80, 0, 1.6) * 380 + 40, 0.35, i] as [number, number, number, number]),
];
const Dust: React.FC<{t: number}> = ({t}) => (
	<g>
		{PUFFS.map(([t0, x, k, i], j) => {
			const a = t - t0;
			if (a < 0 || a > 0.9) return null;
			const p = a / 0.9;
			return (
				<g key={j} opacity={(1 - p) * 0.7}>
					{[-1, 0, 1].map((d) => (
						<circle key={d} cx={x + d * (30 + p * 70 * (1 + k))} cy={GG - 10 - p * 30 - (d === 0 ? p * 20 : 0)} r={(14 + p * 36) * (0.6 + k)} fill="#a89a88" />
					))}
				</g>
			);
		})}
	</g>
);
/** pigeons on the garage roofs; they flutter up on loud impacts */
const Pigeon: React.FC<{x: number; t: number; seed: number}> = ({x, t, seed}) => {
	const scare = Math.max(0, ...IMPACTS.map(([t0, k]) => (k >= 0.6 && t > t0 && t < t0 + 1.2 ? Math.sin(((t - t0) / 1.2) * Math.PI) : 0)));
	const peck = Math.max(0, Math.sin(t * 2.2 + seed * 3)) ** 8;
	const y = GG - 722 - scare * 60;
	const wing = scare > 0.05 ? Math.sin(t * 40) * 18 : 0;
	return (
		<g transform={`translate(${x + Math.sin(t * 0.4 + seed) * 8} ${y})`}>
			<ellipse cx={0} cy={-16} rx={22} ry={14} fill="#8a8a96" stroke={OL} strokeWidth={3} />
			<path d={`M -6 -22 Q -22 ${-34 - wing} -30 ${-14 - wing * 0.5}`} fill="#6e6e7a" stroke={OL} strokeWidth={3} />
			<g transform={`rotate(${peck * 40} 18 -24)`}>
				<circle cx={20} cy={-28} r={8} fill="#7a7a86" stroke={OL} strokeWidth={3} />
				<path d="M 27 -28 L 33 -26 L 27 -24 Z" fill="#e8a93a" />
				<circle cx={22} cy={-30} r={1.6} fill="#111" />
			</g>
			<path d="M -22 -12 L -34 -6 L -22 -6 Z" fill="#6e6e7a" stroke={OL} strokeWidth={2} />
			{scare < 0.05 && <path d="M -4 -2 L -4 4 M 4 -2 L 4 4" stroke="#c87a3a" strokeWidth={3} />}
		</g>
	);
};
/** grass tufts and litter along the front of the ground, swaying in the wind */
const TUFTS = Array.from({length: 26}, (_, i) => [-380 + i * 92 + ((i * 37) % 40), GG + 8 + ((i * 53) % 30)]);
const Front: React.FC<{t: number}> = ({t}) => (
	<g>
		{TUFTS.map(([x, y], i) => {
			const bend = Math.sin(t * 1.6 + i * 0.8) * 7 + hitAt(t, x, 200) * 14;
			return (
				<g key={i} transform={`rotate(${bend} ${x} ${y})`}>
					{[-14, -4, 6, 14].map((d, k) => (
						<path key={k} d={`M ${x + d * 0.5} ${y} Q ${x + d} ${y - 22 - k * 4} ${x + d * 1.6} ${y - 34 - (k % 2) * 10}`} stroke={i % 3 ? '#5a7a3e' : '#6e8a46'} strokeWidth={5} fill="none" strokeLinecap="round" />
					))}
				</g>
			);
		})}
		{[[260, 1640, '#c8b48a'], [880, 1660, '#8a9ab0'], [1480, 1630, '#c8b48a']].map(([x, y, c], i) => (
			<g key={i} transform={`translate(${x as number} ${(y as number) - Math.abs(hitAt(t, x as number, 300)) * 10}) rotate(${Math.sin(t * 0.7 + i) * 4 + hitAt(t, x as number, 300) * 20})`}>
				<path d="M -22 0 L 20 -4 L 24 8 L -18 10 Z" fill={c as string} stroke={OL} strokeWidth={3} />
			</g>
		))}
	</g>
);
/** screen-space: falling leaves and floating dust, so the frame is never empty */
const LEAVES = Array.from({length: 9}, (_, i) => ({x0: ((i * 241) % 1080), sp: 60 + (i * 17) % 50, ph: i * 1.7, c: ['#c8783a', '#a85a2a', '#d8a048'][i % 3], sz: 10 + (i % 3) * 4}));
const Air: React.FC<{t: number}> = ({t}) => (
	<g>
		{LEAVES.map((l, i) => {
			const y = ((t * l.sp + i * 260) % 2100) - 100;
			const x = l.x0 + Math.sin(t * 1.1 + l.ph) * 70 + t * 14;
			const r = Math.sin(t * 2 + l.ph) * 60;
			return <ellipse key={i} cx={((x % 1180) + 1180) % 1180 - 50} cy={y} rx={l.sz} ry={l.sz * 0.45} fill={l.c} opacity={0.75} transform={`rotate(${r} ${((x % 1180) + 1180) % 1180 - 50} ${y})`} />;
		})}
		{Array.from({length: 18}, (_, i) => {
			const x = ((i * 157 + t * (8 + (i % 4) * 3)) % 1080);
			const y = (i * 311) % 1700 + 100 + Math.sin(t * 0.8 + i) * 30;
			return <circle key={'m' + i} cx={x} cy={y} r={2 + (i % 3)} fill="#ffe8c0" opacity={0.25 + 0.2 * Math.sin(t * 1.5 + i)} />;
		})}
	</g>
);

const Garages: React.FC<{t: number; dawn?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, dawn, children, front}) => (
	<GaragesBase t={t} dawn={dawn} front={<g>{front}<Dust t={t} /><Front t={t} /></g>}>
		{[150, 640, 700, 1240].map((x, i) => <Pigeon key={i} x={x} t={t} seed={i} />)}
		{children}
	</GaragesBase>
);
/* ---------------- cast ---------------- */
const RED_O: Outfit = {...KID2, hair: '#c89a5a', hairHi: '#e0b87a'};
const BLUE_O: Outfit = {...KID3, hair: '#2a1c14', hairHi: '#4a3a2e'};
const SEN_O: Outfit = {...KID3, top: '#8a5a9a', topSh: '#6e4880', hair: '#a85a2a', hairHi: '#c87a4a'};
const TEAM_T: Outfit = {kind: 'jersey', accent: '#f2f0ea', accent2: '#e0402e', num: '7', top: '#22242a', topSh: '#16181c', pants: '#22242a', pantsSh: '#16181c', shoe: '#f2f0ea', shoeSh: '#c8c4ba', hair: '#3a2a20', hairHi: '#5a4636'};
type P = Omit<KidProps, 'x' | 'y'>;
const RED: P = {id: 'red', s: 0.4, headS: 1.08, outfit: RED_O, seed: 70};
const BLUE: P = {id: 'blue', s: 0.4, headS: 1.08, outfit: BLUE_O, seed: 71, glasses: true};
const SEN: P = {id: 'sen', s: 0.4, headS: 1.08, outfit: SEN_O, seed: 72, headwear: 'pompom', hat: '#3a7ac8', hatSh: '#2a5a98'};
const TIM: P = {id: 'tim', s: 0.45, headS: 1.08, outfit: TIMUR, seed: 11};
const BUG: P = {id: 'bug', s: 0.56, headS: 0.86, outfit: {...TEAM_T, num: '99', hair: '#2a1c14', hairHi: '#3a2c22'}, seed: 90, armW: 1.25};
const TT = (i: number): P => ({id: 'tt' + i, s: 0.44, headS: 1.04, outfit: {...TEAM_T, hair: ['#3a2a20', '#6a3e24'][i], num: ['3', '10'][i]}, seed: 80 + i});
const G = (o: Partial<KidProps> = {}): KidProps => ({...GO(true), x: 300, y: GG - 4, ...o} as KidProps);
const GS = 0.42; // Gosha scale

/* ---------------- props ---------------- */
const CHALK = [
	{text: 'ПРОИГРАВШИЙ', y: GG - 370, a: 0.3, b: 1.3},
	{text: 'УХОДИТ', y: GG - 300, a: 1.35, b: 1.95},
	{text: 'НАВСЕГДА', y: GG - 230, a: 2.0, b: 2.7},
];
const CX0 = 18;
const chalkW = (s: string) => s.length * 33;
const Chalk: React.FC<{lt: number}> = ({lt}) => (
	<g>
		{CHALK.map((c, i) => {
			const p = ramp(lt, c.a, c.b);
			if (p <= 0) return null;
			return (
				<g key={i}>
					<clipPath id={'chk' + i}>
						<rect x={CX0 - 10} y={c.y - 70} width={chalkW(c.text) * p + 10} height={90} />
					</clipPath>
					<text x={CX0} y={c.y} fontFamily={COND} fontWeight={700} fontSize={52} fill="#eeeade" opacity={0.85} clipPath={`url(#chk${i})`} letterSpacing={1}>
						{c.text}
					</text>
				</g>
			);
		})}
		<path d={`M ${CX0} ${GG - 212} L ${CX0 + chalkW('НАВСЕГДА') * ramp(lt, 2.7, 2.9)} ${GG - 208}`} stroke="#eeeade" strokeWidth={5} opacity={0.8} />
	</g>
);
const chalkCursor = (lt: number): [number, number] => {
	for (let i = CHALK.length - 1; i >= 0; i--) {
		const c = CHALK[i];
		if (lt >= c.a) {
			const p = ramp(lt, c.a, c.b);
			return [CX0 + chalkW(c.text) * p, c.y - 22 + Math.sin(lt * 40) * 6 * (p > 0 && p < 1 ? 1 : 0)];
		}
	}
	return [CX0, CHALK[0].y - 22];
};
const Poster: React.FC = () => (
	<g>
		<rect x={-170} y={-70} width={340} height={140} rx={6} fill="#f6f2e6" stroke={OL} strokeWidth={6} />
		<text x={0} y={-12} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill="#d83a2a">
			ГОША,
		</text>
		<text x={0} y={44} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={46} fill="#2a4a8a">
			НЕ ПРОПУСТИ
		</text>
	</g>
);
const Bench: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y}) scale(1 ${1 - Math.abs(hitAt(CLOCK.t, x, 200)) * 0.05}) rotate(${hitAt(CLOCK.t, x, 200) * 1.5})`}>
		{[-150, 150].map((l) => (
			<rect key={l} x={l - 10} y={-80} width={20} height={80} fill="#4a3424" stroke={OL} strokeWidth={5} />
		))}
		<rect x={-200} y={-100} width={400} height={26} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
		<rect x={-200} y={-200} width={400} height={22} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
		<rect x={-200} y={-160} width={400} height={22} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
	</g>
);
/** water bottle, origin = bottom centre */
const Bottle: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-16} y={-78} width={32} height={78} rx={9} fill="#9ad0ff" fillOpacity={0.75} stroke={OL} strokeWidth={4} />
		<rect x={-16} y={-52} width={32} height={22} fill="#e8f4ff" opacity={0.85} />
		<rect x={-9} y={-94} width={18} height={18} rx={3} fill="#2a6ab0" stroke={OL} strokeWidth={4} />
		<rect x={-10} y={-70} width={5} height={50} rx={2} fill="#fff" opacity={0.6} />
	</g>
);
const Score: React.FC<{a: number; b: number; k?: number; pop?: number}> = ({a, b, k = 1, pop = 0}) => (
	<g transform={`translate(540 360) scale(${1 + pop * 0.25})`} opacity={k}>
		<rect x={-150} y={-52} width={300} height={96} rx={20} fill="rgba(22,15,12,0.9)" stroke="#fbd75e" strokeWidth={4} />
		<text x={-75} y={-14} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={24} fill="#7ac84a">
			ГОША
		</text>
		<text x={75} y={-14} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={24} fill="#e8e4da">
			ТИМУР
		</text>
		<text x={0} y={34} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#fff">
			{a} : {b}
		</text>
	</g>
);
/** chalk arrow on the ground: from the goal far forward */
const Arrow: React.FC<{k: number}> = ({k}) => {
	const x1 = 380 + 420 * k;
	return (
		<g opacity={0.9}>
			<path d={`M 380 ${GG + 210} Q ${(380 + x1) / 2} ${GG + 150} ${x1} ${GG + 200}`} stroke="#e8e2d0" strokeWidth={8} fill="none" strokeLinecap="round" />
			{k > 0.95 && <path d={`M ${x1 - 40} ${GG + 170} L ${x1} ${GG + 200} L ${x1 - 44} ${GG + 222}`} stroke="#e8e2d0" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
			{k > 0.05 && <circle cx={380} cy={GG + 210} r={16} fill="none" stroke="#e8e2d0" strokeWidth={7} />}
		</g>
	);
};
const Fallen: React.FC<{k: number; x: number; dir: 1 | -1; children: React.ReactNode}> = ({k, x, dir, children}) => (
	<g transform={`translate(${dir * k * 40} 0) rotate(${dir * k * 78} ${x} ${GG})`}>{children}</g>
);

type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; subY?: number; plate?: string | null; noFlash?: boolean; grade?: number; noSubs?: boolean};
const DAWN = 1;
const PL1 = 'ВОСКРЕСЕНЬЕ · 12:00';

/* our boys near the garages, filming */
const Yard: React.FC<{t: number; g: Partial<KidProps>; red?: Partial<KidProps>; blue?: Partial<KidProps>; sen?: Partial<KidProps>; ph?: number; phB?: number}> = ({t, g, red = {}, blue = {}, sen = {}, ph = 1, phB}) => {
	const r: KidProps = {...RED, x: 600, y: GG - 4, look: -0.6, lookY: 0, turn: -0.3, mouth: talk(t, 'red') ?? 'X', ...idle(t, 1), ...red};
	const b: KidProps = {...BLUE, x: 760, y: GG - 4, look: -0.7, lookY: 0, turn: -0.3, mouth: talk(t, 'blue') ?? 'X', ...idle(t, 2), ...blue};
	const s: KidProps = {...SEN, x: 910, y: GG - 4, look: -0.8, lookY: 0, turn: -0.35, mouth: 'smile', ...idle(t, 3), ...sen};
	return (
		<Garages t={t} dawn={DAWN}>
			<Kid {...G({mouth: talk(t, 'gosha') ?? 'X', look: 0.7, turn: 0.35, ...idle(t, 4), ...g})} />
			<Kid {...r} {...(red.armL ? {} : phones(r, ph))} />
			<Kid {...b} {...(blue.armL ? {} : phones(b, phB ?? ph * 0.95))} />
			<Kid {...s} {...(sen.armL ? {} : phones(s, ph))} />
		</Garages>
	);
};

/* our goal: two tyre posts, Gosha between */
const Goal: React.FC = () => (
	<g>
		<Post x={90} />
		<Post x={520} />
	</g>
);

/* Liza sitting on the bench with the poster */
const lizaSeat = (t: number, o: Partial<KidProps>): KidProps => ({...LZ, x: 470, y: GG - 120 + 0.42 * 330, noLegs: true, look: 0.6, lookY: 0.1, lid: 0.15, mouth: 'X', turn: 0.3, headTilt: drift(t, 41, 2), ...o} as KidProps);
const posterHands = (lz: KidProps, py: number): KidProps => ({...lz, armL: reachArm(lz, -1, 400, py), armR: reachArm(lz, 1, 540, py), handL: 'fist', handR: 'fist'});

/* ===== the final run: Bugai at Gosha, camera into his eyes ===== */
const FINAL = 80.0;
const drawFinal = (t: number) => {
	const lt = t - FINAL;
	const bx = 1060 - ramp(lt, 0, 1.6) * 380;
	const B: KidProps = {...BUG, x: bx, y: GG - 4, look: -0.9, lookY: 0.1, lid: 0.15, brow: 0.8, mouth: 'X', turn: -0.4, lean: -6, armL: [30 + Math.sin(t * 11) * 20, 30], armR: [30 - Math.sin(t * 11) * 20, 30], handL: 'fist', handR: 'fist', ...steps(t, FINAL, FINAL + 1.6, 11, 20)};
	return (
		<Garages t={t} dawn={DAWN}>
			<Goal />
			<Kid {...G({look: 0.85, lookY: -0.1, lid: 0.02, brow: -0.4, mouth: 'X', turn: 0.3, armL: [40, 40], armR: [40, 40], handL: 'open', handR: 'open', legL: [-14, 20], legR: [14, 20], headTilt: drift(t, 4, 1)})} />
			<Kid {...B} />
			<Ball x={bx - 80} y={GG - 22} r={22} rot={t * 400} />
		</Garages>
	);
};

const SHOTS: Shot[] = [
	/* 0. hook: Timur writes the stakes on the garage door; Gosha reads */
	{
		t0: 0,
		plate: PL1,
		cam: (lt) => (lt < 2.95 ? [250, 1260, kf(lt, [[0, 1.5], [2.95, 1.6]])] : [375, 1300, 1.3]),
		draw: (t, lt) => {
			const [cx, cy] = chalkCursor(Math.min(lt, 2.9));
			const writing = lt < 2.95;
			const tx = writing ? cx + 170 : kf(lt, [[2.95, 410], [3.8, 505, 'out']]);
			const T0: KidProps = {...TIM, x: tx, y: GG - 4, look: writing ? -0.9 : 0.8, lookY: writing ? -0.4 : 0, lid: 0.2, brow: 0.5, mouth: writing ? 'X' : 'smile', turn: writing ? -0.5 : 0.35, headTilt: drift(t, 11, 2), armR: writing ? [16, 30] : [30, 120], ...(writing ? steps(t, 0.3, 2.9, 7, 6) : steps(t, 2.95, 3.8, 9, 10))};
			const tim: KidProps = writing ? {...T0, armL: reachArm(T0, -1, cx, cy), handL: 'fist'} : {...T0, armL: [30, 120]};
			const [hx, hy] = hand(tim, -1);
			const gx = 690;
			return (
				<Garages t={t} dawn={DAWN} front={<g />}>
					<Chalk lt={lt} />
					<Kid {...tim} />
					{writing && <rect x={hx - 6} y={hy - 14} width={12} height={22} rx={3} fill="#f4f0e6" stroke={OL} strokeWidth={2} />}
					<Kid
						{...G({
							x: gx,
							look: -0.85,
							lookY: -0.3,
							lid: lt > 4.2 ? 0.32 : 0.12,
							brow: -0.45,
							turn: -0.35,
							mouth: talk(t, 'gosha') ?? 'X',
							headTilt: drift(t, 4, 2) + nod(lt, 8.3, 0.6, 6) + shake(lt, 4.6, 5.1, 3),
							armL: lt > 4.4 && lt < 6.2 ? [55, 70] : [16, 30],
							handL: 'open',
							armR: [16, 30],
							...idle(t, 4),
						})}
					/>
				</Garages>
			);
		},
	},
	/* 1. «Пацаны. Играйте за меня.» — «Мы — контент.» */
	{
		t0: 10.0,
		plate: PL1,
		cam: (lt) => (lt < 2.85 ? [330, 1250, 2.0] : [700, 1300, 1.9]),
		draw: (t, lt) => (
			<Yard
				t={t}
				g={{look: 0.6, lid: 0.12, brow: -0.6, turn: 0.35, headTilt: drift(t, 4, 2) - 6 + nod(lt, 1.0, 0.5, 5), armL: [kf(lt, [[0.2, 16], [0.6, 50]]), kf(lt, [[0.2, 30], [0.6, 110]])], armR: [kf(lt, [[0.2, 16], [0.6, 50]]), kf(lt, [[0.2, 30], [0.6, 110]])], handL: 'open', handR: 'open'}}
				red={{look: -0.3, lid: 0.35, brow: 0.3, headTilt: drift(t, 1, 3) + nod(lt, 5.4, 0.5, 5), turn: -0.1}}
				blue={{mouth: 'smile', look: -0.5}}
			/>
		),
	},
	/* 2. offer; the two glance at each other, lower the phones */
	{
		t0: 16.4,
		plate: PL1,
		cam: (lt) => (lt < 3.9 ? [500, 1330, 1.5] : [700, 1290, 1.95]),
		draw: (t, lt) => {
			const down = 1 - ramp(lt, 4.6, 5.6);
			const glance = lt > 3.7 && lt < 4.6;
			return (
				<Yard
					t={t}
					g={{look: 0.6, lid: 0.12, brow: 0.2, mouth: talk(t, 'gosha') ?? 'X', turn: 0.3, headTilt: drift(t, 4, 2) + nod(lt, 2.0, 0.5, 6), armL: [16, 30], armR: lt < 3.8 ? [kf(lt % 1.6, [[0, 30], [0.5, 80], [1.0, 60], [1.6, 30]]), 100] : [16, 30], handR: 'open'}}
					red={{look: glance ? 0.8 : -0.6, turn: glance ? 0.3 : -0.3, brow: -0.2, mouth: lt > 6 ? 'smile' : 'X'}}
					blue={{look: glance ? -0.9 : lt > 4.6 ? -0.6 : -0.7, lid: lt > 4.6 ? 0.4 : 0.15, mouth: talk(t, 'blue') ?? 'X', headTilt: drift(t, 2, 2) + nod(lt, 4.2, 0.5, 6) + (lt > 6 ? 5 : 0)}}
					ph={down}
					phB={down}
				/>
			);
		},
	},
	/* 3. Timur's team arrives — with a huge guy. «Это не я его позвал.» */
	{
		t0: 24.6,
		plate: PL1,
		cam: (lt) => (lt < 3.25 ? [620, 1380, 1.05] : [800, 1250, 1.85]),
		draw: (t, lt) => {
			const inn = ramp(lt, 0.1, 2.2);
			const off = (1 - inn) * 520;
			const mv = steps(t, 24.7, 26.8, 10, 14);
			const big = lt > 2.0;
			return (
				<Garages t={t} dawn={DAWN}>
					{[0, 1].map((i) => (
						<Kid key={i} {...TT(i)} x={[1040, 1150][i] + off} y={GG - 4} look={-0.6} lookY={0} lid={0.3} brow={0.5} mouth="X" turn={-0.3} armL={[16, 30]} armR={[16, 30]} {...mv} />
					))}
					<Kid {...BUG} x={900 + off} y={GG - 4} look={-0.7} lookY={0.2} lid={0.25} brow={0.7} mouth="X" turn={-0.3} armL={[22, 40]} armR={[22, 40]} handL="fist" handR="fist" headTilt={drift(t, 90, 2)} {...mv} />
					<Kid
						{...TIM}
						x={720 + off}
						y={GG - 4}
						look={lt > 3.3 ? 0.8 : -0.6}
						lookY={lt > 3.3 ? -0.5 : 0}
						lid={lt > 3.3 ? 0.35 : 0.2}
						brow={lt > 3.3 ? -0.3 : 0.4}
						mouth={talk(t, 'timur') ?? 'X'}
						turn={lt > 3.3 ? 0.3 : -0.3}
						headTilt={drift(t, 11, 2) + (lt > 3.3 ? -5 : 0) + shake(lt, 4.6, 5.0, 2)}
						armL={[16, 30]}
						armR={lt > 3.6 && lt < 5 ? [40, 60] : [16, 30]}
						handR="open"
						{...mv}
					/>
					<Kid {...RED} x={140} y={GG - 4} look={0.8} lookY={big ? -0.4 : 0} lid={big ? 0.02 : 0.2} mouth={big ? 'O' : 'X'} turn={0.3} armL={[16, 30]} armR={[16, 30]} {...idle(t, 1)} />
					<Kid {...G({x: 300, look: 0.8, lookY: big ? -0.4 : 0, lid: big ? 0.02 : 0.2, brow: big ? -0.4 : 0.2, mouth: big ? 'O' : 'X', turn: 0.35, ...idle(t, 4), legR: big && lt < 2.6 ? [14, 8] : [3, 3]})} />
					<Kid {...BLUE} x={460} y={GG - 4} look={0.8} lookY={big ? -0.4 : 0} lid={big ? 0.02 : 0.2} mouth="X" turn={0.3} armL={[16, 30]} armR={[16, 30]} {...idle(t, 2)} />
				</Garages>
			);
		},
	},
	/* 4. Liza on the bench — poster, eyes meet, she turns away */
	{
		t0: 30.2,
		plate: PL1,
		cam: (lt) => [480, 1330, kf(lt, [[0, 1.6], [5.4, 1.85]])],
		draw: (t, lt) => {
			const away = lt > 1.8;
			const lz = lizaSeat(t, {look: away ? -0.6 : 0.6, lid: away ? 0.3 : 0.1, brow: away ? 0.4 : 0, mouth: away ? 'X' : 'smile', turn: away ? -0.35 : 0.3, headTilt: drift(t, 41, 2) + (away ? -7 : 4), blush: kf(lt, [[1.2, 0.1], [1.8, 0.6]])});
			const py = GG - 200;
			return (
				<Garages t={t} dawn={DAWN}>
					<Bench x={480} y={GG - 4} />
					<Kid {...posterHands(lz, py)} />
					<g transform={`translate(470 ${py + 20}) rotate(${Math.sin(t * 2.3) * 2}) scale(0.7)`}>
						<Poster />
					</g>
				</Garages>
			);
		},
	},
	/* 5. first half: whistle, Bugai flattens Red, Gosha comes out — between the legs */
	{
		t0: 35.6,
		plate: 'ПЕРВЫЙ ТАЙМ',
		cam: (lt) => (lt < 5.8 ? [560, 1420, 1.08] : [330, 1300, kf(lt, [[5.8, 1.8], [9.4, 1.95]])]),
		draw: (t, lt) => {
			const bugX = kf(t, [[36.3, 1000], [38.6, 760], [40.3, 600]]);
			const KICK = 40.35;
			const ballX = t < KICK ? bugX - 80 : kf(t, [[KICK, bugX - 80], [KICK + 0.5, 150, 'out']]);
			const B: KidProps = {...BUG, x: bugX, y: GG - 4, look: -0.9, lookY: 0.3, lid: 0.2, brow: 0.7, mouth: 'X', turn: -0.4, lean: t < 40.3 ? -6 : 0, armL: [30 + Math.sin(t * 11) * 18, 30], armR: t > 38.0 && t < 38.6 ? [80, 10] : [30 - Math.sin(t * 11) * 18, 30], handR: 'open', ...steps(t, 36.3, 40.3, 11, 18), ...(t > KICK - 0.15 && t < KICK + 0.35 ? {legL: [-50, 16]} : {})};
			const fall = ramp(t, 38.2, 38.7);
			const gx = kf(t, [[39.1, 300], [40.2, 440, 'out']]);
			const legsApart = t > 39.9;
			const late = ramp(t, 40.45, 40.8);
			const after = t > 41.0;
			return (
				<Garages t={t} dawn={DAWN}>
					<Goal />
					<Kid {...PAL} x={-180} y={GG - 4} look={0.6} lookY={0} lid={0.2} mouth={t < 36.4 ? 'O' : 'X'} turn={0.3} armL={[16, 30]} armR={t < 36.5 ? [150, 130] : [16, 30]} handR="fist" />
					{lt < 5.8 && <Fallen k={fall} x={700} dir={-1}>
						<Kid {...RED} x={700} y={GG - 4} look={0.7} lookY={0.2} lid={fall > 0 ? 0.6 : 0.2} brow={0.4} mouth={fall > 0 ? 'O' : 'X'} turn={0.3} armL={fall > 0 ? [120, 30] : [20, 30]} armR={fall > 0 ? [120, 30] : [20, 30]} handL="open" handR="open" {...(fall > 0 ? {legL: [-20, 10], legR: [20, 30]} : steps(t, 37.0, 38.2, 10, 12))} />
					</Fallen>}
					<Kid
						{...G({
							x: after ? 440 : gx,
							look: after ? -0.9 : 0.85,
							lookY: after ? 0.6 : 0.3,
							lid: after ? 0.45 : 0.05,
							brow: after ? -0.5 : 0.5,
							mouth: after ? 'X' : 'X',
							turn: after ? -0.4 : 0.3,
							lean: legsApart && !after ? 10 : 0,
							headTilt: after ? -8 + drift(t, 4, 2) : drift(t, 4, 1),
							armL: after ? [10, 20] : [30 + late * -20, 50 - late * 30],
							armR: after ? [10, 20] : [30 + late * -20, 50 - late * 30],
							handL: 'open',
							handR: 'open',
							...(legsApart ? {legL: [-22, 14], legR: [22, 14]} : steps(t, 39.1, 40.2, 9, 12)),
						})}
					/>
					<Kid {...B} />
					<Ball x={ballX} y={GG - 22} r={22} rot={t * 500} />
				</Garages>
			);
		},
		over: (t) => (t > 41.0 ? <Score a={0} b={1} k={ramp(t, 41.0, 41.3)} pop={1 - ramp(t, 41.0, 41.6)} /> : <Score a={0} b={0} k={ramp(t, 36.0, 36.3)} />),
	},
	/* 6. «Я вышел. Палыч сказал не выходить. Я вышел.» */
	{
		t0: 45.0,
		plate: 'ПЕРВЫЙ ТАЙМ',
		cam: [330, 1260, 2.15],
		draw: (t, lt) => {
			const g0 = G({x: 330, look: -0.2, lookY: 0.6, lid: lt > 3.0 ? 0.6 : 0.45, brow: -0.6, mouth: talk(t, 'gosha') ?? 'X', turn: 0, headTilt: drift(t, 4, 2) - 6 + shake(lt, 1.3, 1.9, 5) + nod(lt, 3.0, 0.6, 5), ...idle(t, 4)});
			const rub = lt > 2.6 && lt < 4.0;
			const P2: KidProps = rub ? {...g0, armR: reachArm(g0, 1, 330 + 30, GG - 4 - GS * 860), handR: 'open', armL: [16, 30]} : {...g0, armL: [16, 30], armR: [16, 30]};
			return (
				<Garages t={t} dawn={DAWN}>
					<Goal />
					<Kid {...P2} />
				</Garages>
			);
		},
		over: () => <Score a={0} b={1} />,
	},
	/* 7. half-time: Gosha on the bench, head in gloves; Palych draws one arrow */
	{
		t0: 49.3,
		plate: 'ПЕРЕРЫВ',
		cam: (lt) => [540, 1500, kf(lt, [[0, 1.2], [7.5, 1.28]])],
		draw: (t, lt) => {
			const k = ramp(lt, 0.5, 2.1);
			const up = ramp(lt, 4.6, 5.2);
			const sx = 380 + 420 * k;
			const pal: KidProps = {...PAL, id: 'pal', x: 820 + k * 60, y: GG - 4, look: lt > 2.3 ? -0.8 : -0.4, lookY: lt > 2.3 ? 0.1 : 0.7, lid: 0.3, mouth: talk(t, 'palych') ?? 'X', turn: -0.3, lean: lt < 2.2 ? 10 : 0, headTilt: drift(t, 31, 2) + nod(lt, 4.8, 0.5, 4), armR: [16, 30], ...steps(t, 49.8, 51.4, 6, 6)};
			const stickTip: [number, number] = lt < 2.2 ? [sx, GG + 200] : [sx - 40, GG + 60];
			const arm = reachArm(pal, -1, stickTip[0] + 120, stickTip[1] - 170);
			const P2 = {...pal, armL: arm, handL: 'fist' as const};
			const [hx, hy] = hand(P2, -1);
			const gs: KidProps = G({x: 300, y: GG - 120 + GS * 330, noLegs: true, look: up > 0.5 ? 0.8 : 0, lookY: up > 0.5 ? 0.2 : 0.9, lid: up > 0.5 ? 0.2 : 0.6, brow: -0.4, mouth: 'X', turn: up > 0.5 ? 0.35 : 0, lean: 14 * (1 - up), headTilt: drift(t, 4, 2) + 8 * (1 - up)});
			const head: [number, number] = [300 + 20, GG - 120 + GS * 330 - GS * 760];
			const GP: KidProps = up < 0.5 ? {...gs, armL: reachArm(gs, -1, head[0] - 60, head[1]), armR: reachArm(gs, 1, head[0] + 50, head[1]), handL: 'open', handR: 'open'} : {...gs, armL: [20, 60], armR: [20, 60]};
			return (
				<Garages t={t} dawn={DAWN} front={<Arrow k={k} />}>
					<Bench x={300} y={GG - 4} />
					<Kid {...GP} />
					<Kid {...P2} />
					<line x1={hx} y1={hy} x2={stickTip[0]} y2={stickTip[1]} stroke="#6a4a2a" strokeWidth={9} strokeLinecap="round" />
				</Garages>
			);
		},
		over: () => <Score a={0} b={1} />,
	},
	/* 8. Liza puts a bottle next to him without looking */
	{
		t0: 56.8,
		plate: 'ПЕРЕРЫВ',
		cam: [420, 1390, 1.55],
		draw: (t, lt) => {
			const lx = kf(lt, [[0, 900], [0.9, 600, 'out'], [3.9, 600], [4.7, 900, 'in']]);
			const place = ramp(lt, 1.0, 1.5);
			const placed = lt > 1.6;
			const L0: KidProps = {...LZ, x: lx, y: GG - 4, look: lt < 0.9 || lt > 3.9 ? -0.6 : 0.6, lookY: 0, lid: 0.3, brow: 0.3, mouth: talk(t, 'liza') ?? 'X', turn: lt > 3.9 ? 0.35 : -0.35, headTilt: drift(t, 41, 2) + (lt > 1.6 && lt < 3.9 ? 8 : 0), blush: 0.45, lean: placed && lt < 1.9 ? 6 : 0, ...steps(t, 56.8, 57.7, 9, 12), ...(lt > 3.9 ? steps(t, 60.7, 61.5, 9, 12) : {}), armR: [16, 30]};
			const BX = 470;
			const BY = GG - 104;
			const target: [number, number] = [kf(place, [[0, lx - 60], [1, BX]]), kf(place, [[0, GG - 230], [1, BY - 34]])];
			const L1: KidProps = !placed ? {...L0, armL: reachArm(L0, -1, target[0], target[1]), handL: 'fist'} : {...L0, armL: kf(lt, [[1.6, 1], [2.0, 0]]) > 0 ? reachArm(L0, -1, BX + 10, BY - 40) : [16, 30]};
			const [hx, hy] = hand(L1, -1);
			const gs: KidProps = G({x: 300, y: GG - 120 + GS * 330, noLegs: true, look: lt > 1.0 && lt < 2.2 ? 0.6 : 0.8, lookY: lt > 1.0 && lt < 2.2 ? 0.5 : -0.2, lid: 0.2, brow: lt > 3.4 ? -0.3 : 0, mouth: lt > 4.0 ? 'smile' : 'X', turn: 0.35, headTilt: drift(t, 4, 2) + nod(lt, 4.2, 0.5, 4), armL: [20, 60], armR: [20, 60]});
			return (
				<Garages t={t} dawn={DAWN}>
					<Bench x={300} y={GG - 4} />
					<Kid {...gs} />
					{placed ? <Bottle x={BX} y={BY} s={0.9} rot={damp(t, 58.3, 18, 4) * 14} /> : <Bottle x={hx} y={hy + 30} s={0.9} />}
					<Kid {...L1} />
				</Garages>
			);
		},
		over: () => <Score a={0} b={1} />,
	},
	/* 9. second half: Gosha catches and throws across the whole field */
	{
		t0: 61.5,
		plate: 'ВТОРОЙ ТАЙМ',
		cam: [520, 1380, 1.3],
		draw: (t, lt) => {
			const SHOT = 61.9;
			const CATCH = 62.35;
			const WIND = 63.2;
			const REL = 63.7;
			const g0 = G({x: 300, look: 0.85, lookY: lt < 1 ? 0 : -0.3, lid: 0.05, brow: 0.5, mouth: lt > 2.1 && lt < 2.4 ? 'A' : 'X', turn: 0.3, legL: [-12, 14], legR: [12, 14], headTilt: drift(t, 4, 1)});
			let ball: [number, number];
			let gk: KidProps;
			if (t < CATCH) {
				const f = ramp(t, SHOT, CATCH);
				ball = t < SHOT ? [880, GG - 22] : [kf(f, [[0, 880], [1, 330]]), GG - 22 - Math.sin(f * Math.PI * 0.6) * 300];
				gk = {...g0, armL: reachArm(g0, -1, ball[0] - 20, Math.max(ball[1], GG - 330)), armR: reachArm(g0, 1, ball[0] + 20, Math.max(ball[1], GG - 330)), handL: 'open', handR: 'open'};
			} else if (t < WIND) {
				ball = [330, GG - 250];
				gk = {...g0, armL: reachArm(g0, -1, 300, ball[1]), armR: reachArm(g0, 1, 360, ball[1]), handL: 'open', handR: 'open'};
			} else if (t < REL + 0.05) {
				const w = ramp(t, WIND, WIND + 0.3);
				const f = ramp(t, REL - 0.2, REL);
				const hxp = kf(f, [[0, 300 - 60 * w], [1, 420]]);
				const hyp = kf(f, [[0, GG - 250 - 110 * w], [1, GG - 380]]);
				gk = {...g0, lean: -8 * w + 14 * f, armL: [40, 40], armR: reachArm(g0, 1, hxp, hyp), handR: 'open'};
				const hp = hand(gk, 1);
				ball = [hp[0], hp[1] - 18];
			} else {
				const f = ramp(t, REL, REL + 0.7);
				ball = [kf(f, [[0, 440], [1, 1400]]), GG - 380 - Math.sin(f * Math.PI * 0.7) * 300];
				gk = {...g0, lean: 14 * (1 - ramp(t, REL + 0.2, REL + 0.6)), armL: [40, 40], armR: [kf(t, [[REL, 150], [REL + 0.5, 60]]), 20], handR: 'open', look: 0.9, lookY: -0.5};
			}
			const shooter: KidProps = {...TT(0), x: 960, y: GG - 4, look: -0.9, lookY: 0.2, lid: 0.2, brow: 0.5, mouth: 'X', turn: -0.4, armL: [30, 30], armR: [30, 30], ...(t > SHOT - 0.15 && t < SHOT + 0.3 ? {legL: [-50, 16]} : {})};
			return (
				<Garages t={t} dawn={DAWN}>
					<Goal />
					<Kid {...shooter} />
					<Kid {...gk} />
					<Ball x={ball[0]} y={ball[1]} r={22} rot={t * 500} />
				</Garages>
			);
		},
		over: () => <Score a={0} b={1} />,
	},
	/* 10. Blue alone, receives, scores — 1:1 */
	{
		t0: 64.4,
		plate: 'ВТОРОЙ ТАЙМ',
		cam: (lt) => [1400, 1400, kf(lt, [[0, 1.1], [5.4, 1.18]])],
		draw: (t, lt) => {
			const LAND = 65.3;
			const KICK = 66.8;
			const bx = kf(t, [[64.4, 1020], [65.3, 1150, 'out'], [66.7, 1300]]);
			let ball: [number, number];
			if (t < LAND) {
				const f = ramp(t, 64.4, LAND);
				ball = [kf(f, [[0, 900], [1, bx + 60]]), GG - 22 - (1 - f) * 700 * (0.4 + f)];
			} else if (t < KICK) ball = [bx + 60 + Math.sin(t * 10) * 8, GG - 22];
			else {
				const f = ramp(t, KICK, KICK + 0.45);
				ball = [kf(f, [[0, 1360], [1, 1790]]), GG - 22 - f * 170];
			}
			const dive = ramp(t, KICK + 0.15, KICK + 0.6);
			const cheer = t > 67.5;
			const b: KidProps = {...BLUE, x: bx, y: GG - 4, look: cheer ? 0 : 0.7, lookY: t < LAND ? -0.6 : 0.4, lid: 0.05, brow: cheer ? -0.2 : 0.5, mouth: talk(t, 'blue') ?? (cheer ? 'O' : 'X'), turn: cheer ? 0 : 0.35, lean: t < KICK && t > LAND ? 6 : 0, rootY: hop(t, 67.6, 0.45, 50) + hop(t, 68.3, 0.45, 40), armL: cheer ? [160, 20] : [30, 30], armR: cheer ? [160, 20] : [30, 30], handL: cheer ? 'fist' : 'open', handR: cheer ? 'fist' : 'open', ...(cheer ? {} : steps(t, 64.4, 66.6, 11, 16)), ...(t > KICK - 0.15 && t < KICK + 0.3 ? {legR: [50, 16]} : {})};
			return (
				<Garages t={t} dawn={DAWN}>
					<Post x={1560} />
					<Post x={1900} />
					<g transform={`rotate(${dive * -70} 1730 ${GG})`}>
						<Kid {...TT(1)} x={1730} y={GG - 4} look={-0.8} lookY={0} lid={dive > 0 ? 0.02 : 0.2} brow={0.5} mouth={dive > 0 ? 'O' : 'X'} turn={-0.35} armL={[40 + dive * 100, 40]} armR={[40 + dive * 100, 40]} handL="open" handR="open" legL={[-14, 18]} legR={[14, 18]} />
					</g>
					<Kid {...b} />
					<Ball x={ball[0]} y={ball[1]} r={22} rot={t * 500} />
				</Garages>
			);
		},
		over: (t) => (t > 67.3 ? <Score a={1} b={1} k={1} pop={1 - ramp(t, 67.3, 67.9)} /> : <Score a={0} b={1} />),
	},
	/* 11. Liza jumps up, drops the poster, sits back as if nothing happened */
	{
		t0: 69.8,
		plate: 'ВТОРОЙ ТАЙМ',
		cam: [480, 1330, 1.6],
		draw: (t, lt) => {
			const standing = lt > 0.1 && lt < 1.2;
			const py = GG - 200;
			const drop = ramp(lt, 0.35, 0.8);
			const lz: KidProps = standing
				? {...LZ, x: 470, y: GG - 4, look: 0.7, lookY: -0.3, lid: 0.02, brow: -0.3, mouth: 'O', turn: 0.3, rootY: hop(lt, 0.1, 0.5, 40), armL: [150, 30], armR: [150, 30], handL: 'fist', handR: 'fist', blush: 0.3, headTilt: 5}
				: lizaSeat(t, {look: lt < 0.1 ? 0.6 : -0.6, lid: lt < 0.1 ? 0.15 : 0.3, brow: 0.4, mouth: 'X', turn: lt < 0.1 ? 0.3 : -0.35, headTilt: drift(t, 41, 2) - 6, blush: lt > 1.2 ? 0.7 : 0.2, armL: [30, 120], armR: [30, 120]});
			const P2 = lt < 0.1 ? posterHands(lz, py) : lz;
			return (
				<Garages t={t} dawn={DAWN}>
					<Bench x={480} y={GG - 4} />
					<Kid {...P2} />
					{lt < 0.1 ? (
						<g transform={`translate(470 ${py + 20}) rotate(${Math.sin(t * 2.3) * 2}) scale(0.7)`}>
							<Poster />
						</g>
					) : (
						<g transform={`translate(${470 + drop * 120} ${kf(drop, [[0, py - 40], [1, GG - 30]])}) rotate(${drop * 80}) scale(0.7)`}>
							<Poster />
						</g>
					)}
				</Garages>
			);
		},
		over: () => <Score a={1} b={1} />,
	},
	/* 12. last minute: Bugai knocks Red down; Timur yells at him; Bugai shoves Timur */
	{
		t0: 72.0,
		plate: 'ПОСЛЕДНЯЯ МИНУТА',
		cam: (lt) => (lt < 2.4 ? [720, 1400, 1.15] : [860, 1300, 1.6]),
		draw: (t, lt) => {
			const redX = kf(t, [[72.0, 520], [72.9, 640]]);
			const fall = ramp(t, 73.0, 73.45);
			const bugX = kf(t, [[72.0, 980], [72.95, 720, 'out'], [75.9, 720], [76.15, 760]]);
			const timX = kf(t, [[73.4, 1250], [74.4, 950, 'out'], [76.2, 950], [76.8, 1050, 'out']]);
			const push = t > 75.9 && t < 76.5;
			const B0: KidProps = {...BUG, x: bugX, y: GG - 4, look: t > 74.2 ? 0.8 : -0.8, lookY: 0.1, lid: 0.25, brow: 0.8, mouth: t > 74.2 && t < 75.8 ? 'smile' : 'X', turn: t > 74.2 ? 0.35 : -0.35, armL: [24, 40], armR: t > 72.8 && t < 73.3 ? [70, 10] : [24, 40], handL: 'fist', handR: 'open', ...steps(t, 72.0, 72.95, 11, 18), headTilt: drift(t, 90, 2)};
			const B: KidProps = push ? {...B0, armR: reachArm(B0, 1, timX - 40, GG - 4 - 0.45 * 560), handR: 'open', lean: 6} : B0;
			const stag = t > 76.2;
			return (
				<Garages t={t} dawn={DAWN}>
					<Fallen k={fall} x={redX} dir={-1}>
						<Kid {...RED} x={redX} y={GG - 4} look={0.6} lookY={0} lid={fall > 0 ? 0.6 : 0.15} brow={0.5} mouth={fall > 0 ? 'O' : 'X'} turn={0.3} armL={fall > 0 ? [120, 30] : [30, 30]} armR={fall > 0 ? [120, 30] : [30, 30]} handL="open" handR="open" {...(fall > 0 ? {legL: [-20, 10], legR: [20, 30]} : steps(t, 72.0, 72.9, 11, 14))} />
					</Fallen>
					<Kid {...B} />
					<Ball x={t < 73.2 ? redX + 60 : bugX - 80} y={GG - 22} r={22} rot={t * 300} />
					<Kid
						{...TIM}
						x={timX}
						y={GG - 4}
						look={-0.8}
						lookY={-0.3}
						lid={0.05}
						brow={0.9}
						mouth={talk(t, 'timur') ?? (stag ? 'O' : 'X')}
						turn={-0.35}
						lean={stag && t < 76.9 ? -12 : 0}
						headTilt={drift(t, 11, 2) + shake(t, 74.6, 76.1, 3)}
						armL={t > 74.5 && t < 76.0 ? [70, 40] : [20, 30]}
						armR={t > 74.5 && t < 76.0 ? [70, 40] : [20, 30]}
						handL="open"
						handR="open"
						{...(t < 74.4 ? steps(t, 73.4, 74.4, 11, 16) : stag ? steps(t, 76.2, 76.8, 12, 14) : {})}
					/>
				</Garages>
			);
		},
		over: () => <Score a={1} b={1} />,
	},
	/* 13. Palych: «Стой!» — the boys: «Выходи!» */
	{
		t0: 77.3,
		plate: 'ПОСЛЕДНЯЯ МИНУТА',
		cam: (lt) => (lt < 1.4 ? [-120, 1290, 2.0] : [560, 1290, 1.9]),
		draw: (t, lt) => {
			if (lt < 1.4)
				return (
					<Garages t={t} dawn={DAWN}>
						<Kid {...PAL} x={-120} y={GG - 4} look={0.8} lookY={0} lid={0.02} brow={0.6} mouth={talk(t, 'palych') ?? 'X'} turn={0.35} armL={[16, 30]} armR={[kf(lt, [[0, 20], [0.25, 95]]), 10]} handR="open" headTilt={drift(t, 31, 2) + nod(lt, 0.2, 0.4, 5)} />
					</Garages>
				);
			const wave = Math.sin(t * 12) * 20;
			return (
				<Garages t={t} dawn={DAWN}>
					<Kid {...SEN} x={420} y={GG - 4} look={-0.6} lookY={0} lid={0.05} brow={0.5} mouth="O" turn={-0.3} armL={[150 + wave, 20]} armR={[16, 30]} handL="open" rootY={hop(t, 79.0, 0.4, 24)} />
					<Kid {...RED} x={560} y={GG - 4} look={-0.6} lookY={0} lid={0.05} brow={0.6} mouth={talk(t, 'red') ?? 'O'} turn={-0.3} armL={[16, 30]} armR={[150 - wave, 20]} handR="fist" headTilt={drift(t, 1, 3)} />
					<Kid {...BLUE} x={700} y={GG - 4} look={-0.7} lookY={0} lid={0.05} brow={0.5} mouth="O" turn={-0.3} armL={[140 + wave, 20]} armR={[140 - wave, 20]} handL="open" handR="open" rootY={hop(t, 79.3, 0.4, 24)} />
				</Garages>
			);
		},
		over: () => <Score a={1} b={1} />,
	},
	/* 14. Bugai runs at him, camera into his eyes */
	{
		t0: FINAL,
		plate: 'ПОСЛЕДНЯЯ МИНУТА',
		cam: (lt) => {
			const z = ramp(lt, 0.3, 1.6);
			return [kf(z, [[0, 600], [1, 300]]), kf(z, [[0, 1420], [1, GG - 4 - GS * 800]]), kf(z, [[0, 1.05], [1, 3.1]])];
		},
		draw: (t) => drawFinal(t),
		over: () => <Score a={1} b={1} />,
	},
	/* 15. choice over the freeze */
	{
		t0: 81.6,
		cam: [300, GG - 4 - GS * 800, 3.1],
		noFlash: true,
		plate: null,
		draw: () => drawFinal(81.6),
		over: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.55 * ramp(t, 81.7, 82.1)} />
				<Choice y={560} letter="А" title="ВЫЙТИ НАВСТРЕЧУ" sub="как сердце говорит" c="#9ad0ff" k={ramp(t, 83.3, 83.65)} />
				<Choice y={800} letter="Б" title="СТОЯТЬ В ВОРОТАХ" sub="как учил Палыч" c="#fbd75e" k={ramp(t, 83.8, 84.15)} />
				<Choice y={1040} letter="В" title="КРИКНУТЬ ТИМУРУ" sub="«Помоги!»" c="#fa625b" k={ramp(t, 84.3, 84.65)} />
			</g>
		),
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
type Phrase = {who: string; words: W[]};
const PHRASES: Phrase[] = (() => {
	const out: Phrase[] = [];
	for (const s of SEGS) {
		let cur: W[] = [];
		s.words.forEach(([w, a, b], i) => {
			cur.push({text: w, start: a, end: b});
			const endS = /[.?!:…]$/.test(w);
			const comma = /,$/.test(w);
			const last = i === s.words.length - 1;
			const n = cur.length;
			if (last || (endS && n >= 2) || (comma && n >= 4) || n >= 6) {
				out.push({who: s.who, words: cur});
				cur = [];
			}
		});
		if (cur.length) out.push({who: s.who, words: cur});
	}
	return out;
})();
const HOT: Record<string, string> = {
	'тренироваться.': '#fa625b',
	Реала: '#fbd75e',
	'контент.': '#fa625b',
	Миллион: '#fbd75e',
	'просмотров.': '#fbd75e',
	'плачешь.': '#fa625b',
	'позвал.': '#f9c487',
	'вышел.': '#fa625b',
	'атаку.': '#fbd75e',
	'лишняя.': '#f6a8b8',
	'Гол!': '#fbd75e',
	'творишь?!': '#fa625b',
	'Стой!': '#fbd75e',
	'Выходи!': '#fa625b',
	'комментариях.': '#fbd75e',
};
const COL: Record<string, string | undefined> = {gosha: undefined, liza: '#f6b8c8', timur: '#f9c487', palych: '#c8e0a8', red: '#ffa898', blue: '#9ad0ff'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} strong color={COL[ph.who]} />;
};

export const RealFilm5: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	CLOCK.t = t;
	const {s: shot, lt, dur} = shotAt(t);
	const q = quake(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = z0 * (1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const plate = shot.plate === undefined ? PL1 : shot.plate;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<Audio src={staticFile('real/soundtrack5.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 14} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				<Air t={t} />
				{shot.grade !== 0 && <Grade k={shot.grade ?? 1} />}
				{shot.over?.(t, lt)}
				{plate && <DayPlate text={plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1408} />}
		</AbsoluteFill>
	);
};
