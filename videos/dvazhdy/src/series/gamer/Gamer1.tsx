import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid as KidBase, KidProps, Mouth, OL, Outfit, drift, kf, mouthAt} from '../antarctica/KidRig';
import {kidHand, reachArm} from '../okno/rig';
import tl from './timeline1.json';
import {Ball, Can, MOM, YardDay, YG} from '../real/Sets';
import {Choice, GO, HPhone, phoneUp} from '../real/Film2';

/* «Из игры в поле» — серия 1 «Минус компьютер» */
export const GAMER1_SECONDS = tl.total;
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
const W = (seg: number, i: number) => SEGS[seg].words[i][1];
const nod = (t: number, at: number, len = 0.5, amp = 7) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI * 2) * amp : 0);
const shake = (t: number, a: number, b: number, amp = 6) => (t >= a && t < b ? Math.sin((t - a) * 18) * amp : 0);
const hop = (t: number, at: number, len = 0.45, h = 40) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI) * h : 0);
const steps = (t: number, a: number, b: number, rate = 11, amp = 16): Partial<KidProps> => {
	const on = t > a && t < b;
	const st = on ? Math.sin((t - a) * rate) : 0;
	return {legL: [-4 - st * amp, 4 + Math.max(0, st) * 20], legR: [4 + st * amp, 4 + Math.max(0, -st) * 20]};
};
const SEAT: Partial<KidProps> = {legL: [84, 84], legR: [94, 94]};

/* ================= physics / life ================= */
const IMPACTS: [number, number, number][] = [
	[1.0, 0.25, 760], [3.35, 1.1, 700], [3.55, 0.35, 900], [3.7, 0.25, 980],
	[7.35, 1.0, 380], [7.9, 0.2, 560], [8.4, 0.15, 640],
	[13.75, 0.3, 110],
	[21.5, 0.2, 900],
	[24.3, 0.5, 1380],
	[41.45, 0.9, 420], [41.85, 0.9, 380], [42.2, 0.5, 820], [42.55, 0.3, 860],
	[43.3, 0.4, 760],
];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);
const hitAt = (t: number, x: number, r = 260) => IMPACTS.reduce((a, [t0, k, ix]) => a + (Math.abs(ix - x) < r ? k * damp(t, t0, 22, 5) : 0), 0);
const CLOCK = {t: 0};
const Kid: React.FC<KidProps> = (p) => {
	const t = CLOCK.t;
	const sd = (p.seed ?? 1) * 1.7;
	const fl = hitAt(t, p.x, 380);
	const live = (a: [number, number] | undefined, ph: number): [number, number] | undefined => {
		const v = a ?? [6, 14];
		if (v[0] > 40 || v[1] > 60) return a;
		return [v[0] + 5 + Math.sin(t * 1.9 + sd + ph) * 6, v[1] + 10 + Math.sin(t * 1.4 + sd + ph) * 10];
	};
	return <KidBase {...p} lean={(p.lean ?? 0) + Math.sin(t * 1.25 + sd) * 1.6 + fl * 3} headTilt={(p.headTilt ?? 0) + fl * 4} rootY={(p.rootY ?? 0) + Math.abs(fl) * 4} armL={live(p.armL, 0)} armR={live(p.armR, 1.3)} />;
};
type Puff = [number, number, number, number]; // t0, x, y, k
export const Dust: React.FC<{t: number; puffs: Puff[]; c?: string}> = ({t, puffs, c = '#a89a88'}) => (
	<g>
		{puffs.map(([t0, x, y, k], j) => {
			const a = t - t0;
			if (a < 0 || a > 0.9) return null;
			const p = a / 0.9;
			return (
				<g key={j} opacity={(1 - p) * 0.7}>
					{[-1, 0, 1].map((d) => (
						<circle key={d} cx={x + d * (30 + p * 70 * (1 + k))} cy={y - 10 - p * 30 - (d === 0 ? p * 20 : 0)} r={(14 + p * 36) * (0.6 + k)} fill={c} />
					))}
				</g>
			);
		})}
	</g>
);
/** screen-space floating motes; warm in rooms, leaves outside */
export const Air: React.FC<{t: number; leaves?: boolean; tint?: string}> = ({t, leaves, tint = '#ffe8c0'}) => (
	<g>
		{leaves &&
			Array.from({length: 8}, (_, i) => {
				const y = ((t * (60 + (i * 17) % 50) + i * 260) % 2100) - 100;
				const x = ((((i * 241) % 1080) + Math.sin(t * 1.1 + i * 1.7) * 70 + t * 14) % 1180 + 1180) % 1180 - 50;
				return <ellipse key={i} cx={x} cy={y} rx={10 + (i % 3) * 4} ry={5 + (i % 3) * 2} fill={['#c8783a', '#a85a2a', '#d8a048'][i % 3]} opacity={0.75} transform={`rotate(${Math.sin(t * 2 + i) * 60} ${x} ${y})`} />;
			})}
		{Array.from({length: 20}, (_, i) => {
			const x = (i * 157 + t * (8 + (i % 4) * 3)) % 1080;
			const y = ((i * 311) % 1700) + 100 + Math.sin(t * 0.8 + i) * 30;
			return <circle key={'m' + i} cx={x} cy={y} r={2 + (i % 3)} fill={tint} opacity={0.22 + 0.18 * Math.sin(t * 1.5 + i)} />;
		})}
	</g>
);

/* ================= cast ================= */
const HOODIE: Outfit = {kind: 'hoodie', top: '#3a3e52', topSh: '#2c2f40', pants: '#3a4050', pantsSh: '#2c3240', shoe: '#e8e0d8', shoeSh: '#b8b0a6', hair: '#5a4630', hairHi: '#7a6648'};
const G = (o: Partial<KidProps> = {}): KidProps => ({...GO(false), outfit: HOODIE, x: 400, y: YG - 4, ...o} as KidProps);
const GS = 0.42;
const HEAD = GS * 810; // head centre above the feet (standing)
const DEN: Omit<KidProps, 'x' | 'y'> = {id: 'den', s: 0.43, headS: 1.08, seed: 61, outfit: {kind: 'jacket', accent: '#f2f0ea', accent2: '#e8a93a', top: '#c84a2a', topSh: '#a43a20', pants: '#2e323c', pantsSh: '#22262e', shoe: '#f2f0ea', shoeSh: '#c8c4ba', hair: '#1e1612', hairHi: '#3a2e26'}};
const KIDA: Omit<KidProps, 'x' | 'y'> = {id: 'ka', s: 0.38, headS: 1.1, seed: 62, outfit: {kind: 'hoodie', top: '#4a8a5a', topSh: '#3a6e48', pants: '#3a3e4a', pantsSh: '#2a2e38', shoe: '#8a4a2c', shoeSh: '#6a3820', hair: '#c89a5a', hairHi: '#e0b87a'}};
const KIDB: Omit<KidProps, 'x' | 'y'> = {id: 'kb', s: 0.4, headS: 1.08, seed: 63, glasses: true, outfit: {kind: 'jacket', accent: '#f2f0ea', accent2: '#2a5ab0', top: '#e8b83a', topSh: '#c89a28', pants: '#2a2c34', pantsSh: '#1e2026', shoe: '#2a2a30', shoeSh: '#1c1c22', hair: '#6a3e24', hairHi: '#8a5a3a'}};
const MAMA: Omit<KidProps, 'x' | 'y'> = {id: 'mom', s: 0.5, headS: 1.0, outfit: MOM, female: true, hairdo: 'long', seed: 21} as Omit<KidProps, 'x' | 'y'>;
const COACH: Omit<KidProps, 'x' | 'y'> = {id: 'coach', s: 0.5, headS: 1.0, old: true, seed: 33, outfit: {kind: 'jacket', accent: '#f2f0ea', accent2: '#f2f0ea', top: '#2a4a8a', topSh: '#203a6e', pants: '#2a4a8a', pantsSh: '#203a6e', shoe: '#2a2a30', shoeSh: '#1c1c22', hair: '#d8d4cc', hairHi: '#f2eee8'}};

/* ================= props ================= */
const Headphones: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<path d="M -62 10 Q -64 -70 0 -74 Q 64 -70 62 10" fill="none" stroke="#1c1c22" strokeWidth={14} strokeLinecap="round" />
		<path d="M -62 10 Q -64 -70 0 -74 Q 64 -70 62 10" fill="none" stroke="#3a3a44" strokeWidth={6} strokeLinecap="round" />
		{[-1, 1].map((s) => (
			<g key={s}>
				<rect x={s * 62 - 16} y={-8} width={32} height={46} rx={12} fill="#2a2a32" stroke={OL} strokeWidth={4} />
				<rect x={s * 62 - 6} y={2} width={12} height={26} rx={5} fill="#c84aff" opacity={0.85} />
			</g>
		))}
	</g>
);
const Boots: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		{[-1, 1].map((d) => (
			<g key={d} transform={`translate(${d * 34} 0)`}>
				<path d="M -40 -40 L 10 -40 L 14 -12 L 50 -4 Q 60 4 54 16 L -40 16 Z" fill="#1c1c22" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				<path d="M -30 -20 L 30 -6" stroke="#f2f0ea" strokeWidth={6} />
				<path d="M -30 -8 L 30 4" stroke="#f2f0ea" strokeWidth={6} />
				{[-30, -10, 10, 30].map((k) => (
					<rect key={k} x={k} y={16} width={7} height={9} fill="#e8e4da" stroke={OL} strokeWidth={2} />
				))}
				<path d="M -36 -40 L 6 -40" stroke="#7ac84a" strokeWidth={5} />
			</g>
		))}
	</g>
);
const Notice: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-60} y={-80} width={120} height={160} fill="#f6f2e6" stroke={OL} strokeWidth={4} />
		<rect x={-50} y={-70} width={100} height={22} fill="#2a6ab0" />
		{[-36, -20, -4, 12, 28, 44, 60].map((y, i) => (
			<line key={y} x1={-46} y1={y} x2={i % 3 === 2 ? 10 : 46} y2={y} stroke="#8a8478" strokeWidth={5} />
		))}
		<circle cx={0} cy={-64} r={6} fill="#c8c0b0" stroke={OL} strokeWidth={2} />
	</g>
);
const NoticeCard: React.FC<{k: number}> = ({k}) =>
	k > 0 ? (
		<g transform={`translate(540 ${700 + (1 - k) * 60}) rotate(${-3 + Math.sin(CLOCK.t * 1.4) * 1.2}) scale(${0.85 + 0.15 * k})`} opacity={k}>
			<rect x={-400} y={-300} width={800} height={600} rx={10} fill="#f6f2e6" stroke={OL} strokeWidth={8} />
			<rect x={-370} y={-270} width={740} height={110} fill="#2a6ab0" />
			<text x={0} y={-196} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={62} fill="#fff">
				ПРОСМОТР В ФУТБОЛЬНУЮ
			</text>
			<text x={0} y={-90} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={82} fill="#1c2a4a">
				АКАДЕМИЮ
			</text>
			<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={96} fill="#d83a2a">
				ЧЕРЕЗ 30 ДНЕЙ
			</text>
			<text x={0} y={140} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#1c2a4a">
				ВОЗРАСТ 14–15 ЛЕТ
			</text>
			<circle cx={0} cy={-284} r={14} fill="#c8c0b0" stroke={OL} strokeWidth={4} />
			<path d="M 330 300 L 400 230 L 400 300 Z" fill="#d8d0c0" stroke={OL} strokeWidth={4} />
		</g>
	) : null;
const SaleCard: React.FC<{k: number}> = ({k}) =>
	k > 0 ? (
		<g transform={`translate(540 ${760 + (1 - k) * 80})`} opacity={k}>
			<rect x={-300} y={-330} width={600} height={660} rx={46} fill="#16161c" stroke={OL} strokeWidth={8} />
			<rect x={-270} y={-290} width={540} height={330} rx={14} fill="#2a2440" />
			<rect x={-160} y={-250} width={220} height={150} rx={8} fill="#1c1c22" stroke="#c84aff" strokeWidth={5} />
			<rect x={90} y={-250} width={70} height={250} rx={6} fill="#1c1c22" stroke="#4affc8" strokeWidth={5} />
			<text x={-270} y={110} fontFamily={COND} fontWeight={700} fontSize={50} fill="#fff">
				ИГРОВОЙ ПК + КРЕСЛО
			</text>
			<text x={-270} y={180} fontFamily={COND} fontWeight={700} fontSize={46} fill="#7ac84a">
				СРОЧНО. ДЁШЕВО.
			</text>
			<rect x={-270} y={220} width={540} height={80} rx={20} fill="#2a6ab0" />
			<text x={0} y={274} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#fff">
				ОПУБЛИКОВАТЬ
			</text>
		</g>
	) : null;

/* ================= Gosha's gamer room ================= */
const RF = 1500;
const DESK = {x0: 900, x1: 1300, top: RF - 290};
const MONX = 1110;
const GameScreen: React.FC<{t: number; win: number}> = ({t, win}) => (
	<g>
		<rect x={-130} y={-80} width={260} height={160} fill="#2e7a3a" />
		<rect x={-120} y={-70} width={240} height={140} fill="none" stroke="#e8f4e8" strokeWidth={3} />
		<line x1={0} y1={-70} x2={0} y2={70} stroke="#e8f4e8" strokeWidth={3} />
		<circle cx={0} cy={0} r={22} fill="none" stroke="#e8f4e8" strokeWidth={3} />
		{Array.from({length: 8}).map((_, i) => (
			<circle key={i} cx={Math.sin(t * 2 + i * 1.3) * 90} cy={Math.cos(t * 1.6 + i) * 50} r={6} fill={i % 2 ? '#e84a3a' : '#3a7ae8'} />
		))}
		{win > 0 && (
			<g opacity={win}>
				<rect x={-130} y={-80} width={260} height={160} fill="#0c0c14" opacity={0.6} />
				<text x={0} y={-10} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#fbd75e">
					ТОП-1
				</text>
				<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={26} fill="#fff">
					СТРАНЫ
				</text>
				{Array.from({length: 14}).map((_, i) => (
					<rect key={i} x={((i * 37 + t * 60) % 260) - 130} y={((i * 53 + t * 90) % 160) - 80} width={6} height={10} fill={['#fbd75e', '#fa625b', '#9ad0ff'][i % 3]} transform={`rotate(${t * 200 + i * 40} ${((i * 37 + t * 60) % 260) - 130} ${((i * 53 + t * 90) % 160) - 80})`} />
				))}
			</g>
		)}
	</g>
);
const Room: React.FC<{t: number; pc?: boolean; night?: boolean; win?: number; door?: number; cans?: [number, number, number][]; children?: React.ReactNode; front?: React.ReactNode}> = ({t, pc = true, night = true, win = 0, door = 0, cans, children, front}) => {
	const rgb = (k: number) => `hsl(${(t * 80 + k * 60) % 360} 90% 60%)`;
	const curtain = Math.sin(t * 0.9) * 6;
	return (
		<g>
			<rect x={-400} y={0} width={2200} height={RF} fill={night ? '#3a3448' : '#8a7a68'} />
			<rect x={-400} y={RF - 30} width={2200} height={30} fill={night ? '#2a2636' : '#6a5a48'} />
			{/* wallpaper stripes */}
			{Array.from({length: 22}).map((_, i) => (
				<rect key={i} x={-400 + i * 100} y={0} width={40} height={RF - 30} fill="#000" opacity={0.05} />
			))}
			{/* window + curtain */}
			<rect x={80} y={760} width={300} height={360} fill={night ? '#141a34' : '#bfe0f4'} stroke={OL} strokeWidth={8} />
			{night ? <circle cx={300} cy={850} r={34} fill="#e8e4d0" /> : <circle cx={300} cy={850} r={44} fill="#fff4c8" />}
			<line x1={230} y1={760} x2={230} y2={1120} stroke={OL} strokeWidth={6} />
			<line x1={80} y1={940} x2={380} y2={940} stroke={OL} strokeWidth={6} />
			<path d={`M 60 740 L 150 740 Q ${130 + curtain} 940 ${150 + curtain * 1.6} 1140 L 60 1140 Z`} fill="#6a3a5a" stroke={OL} strokeWidth={5} />
			<rect x={40} y={722} width={380} height={18} rx={6} fill="#4a3a30" stroke={OL} strokeWidth={4} />
			{!night && <path d="M 380 760 L 900 1500 L 600 1500 L 230 1120 Z" fill="#fff4c8" opacity={0.18} />}
			{/* posters */}
			<g transform={`rotate(${-3 + hitAt(t, 560, 400) * 4} 560 820)`}>
				<rect x={480} y={820} width={170} height={230} fill="#1c2a4a" stroke={OL} strokeWidth={6} />
				<circle cx={565} cy={900} r={34} fill="#f2f0ea" />
				<path d="M 525 960 L 605 960 L 590 1030 L 540 1030 Z" fill="#e84a3a" />
				<text x={565} y={1040} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={26} fill="#fbd75e">
					10
				</text>
			</g>
			<g transform={`rotate(${4 + hitAt(t, 760, 400) * 5} 760 800)`}>
				<rect x={690} y={800} width={150} height={110} fill="#2a2440" stroke={OL} strokeWidth={6} />
				<text x={765} y={870} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={38} fill="#4affc8">
					GG
				</text>
			</g>
			{/* shelf with trophies */}
			<rect x={900} y={880} width={320} height={16} fill="#6a4430" stroke={OL} strokeWidth={4} />
			{[950, 1030, 1110, 1180].map((x, i) => (
				<g key={x} transform={`rotate(${hitAt(t, x, 500) * 8} ${x} 880)`}>
					<path d={`M ${x - 18} 880 L ${x + 18} 880 L ${x + 12} 860 L ${x + 22} 820 L ${x - 22} 820 L ${x - 12} 860 Z`} fill={i % 2 ? '#c8a03a' : '#b8b8c0'} stroke={OL} strokeWidth={3} />
				</g>
			))}
			{/* bed */}
			<rect x={-300} y={RF - 200} width={520} height={150} fill="#4a3a5a" stroke={OL} strokeWidth={6} />
			<path d="M -300 1300 Q -40 1250 220 1300 L 220 1350 L -300 1350 Z" fill="#6a5a8a" stroke={OL} strokeWidth={5} />
			<ellipse cx={130} cy={1290} rx={80} ry={34} fill="#e8e0d0" stroke={OL} strokeWidth={5} />
			{/* door (right) */}
			<rect x={1330} y={RF - 470} width={180} height={470} fill="#2a2018" />
			<g transform={`translate(1330 0) scale(${1 - door * 0.85} 1)`}>
				<rect x={0} y={RF - 470} width={180} height={470} fill="#8a6a4e" stroke={OL} strokeWidth={6} />
				<circle cx={150} cy={RF - 230} r={10} fill="#d8c080" stroke={OL} strokeWidth={3} />
			</g>
			{children}
			{/* desk */}
			<rect x={DESK.x0} y={DESK.top} width={DESK.x1 - DESK.x0} height={26} fill="#3a3038" stroke={OL} strokeWidth={6} />
			<rect x={DESK.x0 + 16} y={DESK.top + 26} width={22} height={RF - DESK.top - 26} fill="#2a2228" stroke={OL} strokeWidth={4} />
			<rect x={DESK.x1 - 38} y={DESK.top + 26} width={22} height={RF - DESK.top - 26} fill="#2a2228" stroke={OL} strokeWidth={4} />
			{pc ? (
				<g>
					{/* RGB strip under desk */}
					<rect x={DESK.x0} y={DESK.top + 22} width={DESK.x1 - DESK.x0} height={6} fill={rgb(0)} />
					{/* tower */}
					<rect x={1180} y={RF - 250} width={90} height={250} rx={8} fill="#1c1c22" stroke={OL} strokeWidth={5} />
					{[0, 1, 2].map((k) => (
						<circle key={k} cx={1225} cy={RF - 205 + k * 70} r={24} fill="none" stroke={rgb(k)} strokeWidth={6} />
					))}
					{/* monitor */}
					<rect x={MONX - 150} y={DESK.top - 230} width={300} height={190} rx={10} fill="#16161c" stroke={OL} strokeWidth={7} />
					<g transform={`translate(${MONX} ${DESK.top - 135})`}>
						<GameScreen t={t} win={win} />
					</g>
					<rect x={MONX - 14} y={DESK.top - 40} width={28} height={40} fill="#2a2a30" stroke={OL} strokeWidth={4} />
					{/* keyboard + mouse */}
					<rect x={MONX - 120} y={DESK.top - 14} width={180} height={14} rx={4} fill="#1c1c22" stroke={OL} strokeWidth={3} />
					<rect x={MONX - 116} y={DESK.top - 12} width={172} height={4} fill={rgb(2)} />
					<ellipse cx={MONX + 100} cy={DESK.top - 6} rx={14} ry={7} fill="#1c1c22" stroke={OL} strokeWidth={3} />
					<circle cx={MONX} cy={DESK.top - 135} r={520} fill="#7ab8ff" opacity={0.1 + win * 0.08} style={{mixBlendMode: 'screen'}} />
				</g>
			) : (
				<g>
					<rect x={MONX - 150} y={DESK.top - 8} width={300} height={8} fill="#6a5a50" opacity={0.6} />
					<rect x={MONX - 150} y={DESK.top - 8} width={300} height={8} fill="none" stroke="#b8a890" strokeWidth={2} strokeDasharray="8 6" />
					<rect x={1180} y={RF - 6} width={90} height={6} fill="#5a4a40" opacity={0.7} />
					{/* a cable hangs where the PC used to be */}
					<path d={`M ${DESK.x1 - 60} ${DESK.top + 26} Q ${DESK.x1 - 70 + Math.sin(t * 1.5) * 8} ${DESK.top + 120} ${DESK.x1 - 50} ${DESK.top + 170}`} stroke="#1c1c22" strokeWidth={6} fill="none" />
				</g>
			)}
			{(cans ?? []).map(([x, y, r], i) => (
				<Can key={i} x={x} y={y} rot={r} c={['#3aa0c9', '#c84a3a', '#4ac87a'][i % 3]} />
			))}
			{/* floor */}
			<rect x={-400} y={RF} width={2200} height={500} fill={night ? '#4a3c34' : '#6e5a44'} />
			{Array.from({length: 8}).map((_, i) => (
				<line key={i} x1={-400} y1={RF + 14 + i * i * 4} x2={1800} y2={RF + 14 + i * i * 4} stroke="#000" strokeWidth={3} opacity={0.15} />
			))}
			{front}
			{night && <rect x={-400} y={0} width={2200} height={2000} fill="#0a0820" opacity={0.25} />}
		</g>
	);
};
/** gaming chair; origin = floor under the seat, faces right */
const Chair: React.FC<{x: number; spin?: number}> = ({x, spin = 0}) => (
	<g transform={`translate(${x} ${RF})`}>
		<path d="M -60 0 L 60 0 M 0 0 L 0 -80" stroke="#2a2a30" strokeWidth={10} />
		{[-60, 60].map((d) => (
			<circle key={d} cx={d} cy={-6} r={8} fill="#1c1c22" />
		))}
		<rect x={-80 + spin * 10} y={-110} width={150} height={30} rx={10} fill="#1c1c22" stroke={OL} strokeWidth={5} />
		<rect x={-100 + spin * 6} y={-340} width={46} height={240} rx={18} fill="#1c1c22" stroke={OL} strokeWidth={5} />
		<rect x={-92 + spin * 6} y={-320} width={14} height={200} rx={6} fill="#c84aff" />
	</g>
);

/* ================= yard: kick-off fail ================= */
/* ================= field at dawn ================= */
const FG = 1600;
const Field: React.FC<{t: number; net?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, net = 0, children, front}) => (
	<g>
		<rect x={-400} y={0} width={2400} height={FG} fill="#e8a888" />
		<rect x={-400} y={0} width={2400} height={700} fill="#8a7aa8" opacity={0.6} />
		<circle cx={820} cy={1180} r={120} fill="#ffe0a0" />
		<circle cx={820} cy={1180} r={240} fill="#ffe0a0" opacity={0.25} />
		{[0, 1, 2].map((i) => (
			<g key={i} transform={`translate(${((t * 10 + i * 800) % 2400) - 400} ${380 + i * 140})`} opacity={0.8}>
				<ellipse cx={0} cy={0} rx={130} ry={30} fill="#f4c8b0" />
				<ellipse cx={70} cy={-18} rx={80} ry={26} fill="#f4c8b0" />
			</g>
		))}
		{/* far trees swaying */}
		{Array.from({length: 14}).map((_, i) => {
			const x = -360 + i * 170;
			return (
				<g key={i} transform={`rotate(${Math.sin(t * 0.9 + i) * 2} ${x} ${FG - 240})`}>
					<rect x={x - 8} y={FG - 300} width={16} height={70} fill="#3a2a2a" />
					<ellipse cx={x} cy={FG - 330} rx={70} ry={90} fill={i % 2 ? '#4a5a4a' : '#3e4e44'} />
				</g>
			);
		})}
		{/* fence + floodlight */}
		<rect x={-400} y={FG - 240} width={2400} height={8} fill="#5a5a62" />
		{Array.from({length: 30}).map((_, i) => (
			<line key={i} x1={-400 + i * 80} y1={FG - 240} x2={-400 + i * 80} y2={FG - 20} stroke="#5a5a62" strokeWidth={4} opacity={0.6} />
		))}
		<rect x={1240} y={FG - 820} width={16} height={800} fill="#4a4a52" stroke={OL} strokeWidth={3} />
		<rect x={1200} y={FG - 860} width={96} height={50} rx={6} fill="#3a3a42" stroke={OL} strokeWidth={4} />
		{/* goal with a net that bulges */}
		<g>
			<rect x={-140} y={FG - 330} width={14} height={330} fill="#f2f0ea" stroke={OL} strokeWidth={4} />
			<rect x={-140} y={FG - 330} width={260} height={14} fill="#f2f0ea" stroke={OL} strokeWidth={4} />
			{Array.from({length: 9}).map((_, i) => (
				<path key={i} d={`M ${-126 + i * 30} ${FG - 316} Q ${-126 + i * 30 - net * 60} ${FG - 160} ${-126 + i * 30} ${FG}`} stroke="#e8e4da" strokeWidth={2} fill="none" opacity={0.6} />
			))}
			{Array.from({length: 10}).map((_, i) => (
				<path key={'h' + i} d={`M -126 ${FG - 316 + i * 34} Q ${-20 - net * 60 * Math.sin((i / 9) * Math.PI)} ${FG - 316 + i * 34} 120 ${FG - 316 + i * 34}`} stroke="#e8e4da" strokeWidth={2} fill="none" opacity={0.5} />
			))}
		</g>
		{children}
		<rect x={-400} y={FG} width={2400} height={600} fill="#5a8a3e" />
		<rect x={-400} y={FG} width={2400} height={10} fill="#4a7a34" />
		{Array.from({length: 40}).map((_, i) => {
			const x = -380 + i * 62 + ((i * 29) % 30);
			const y = FG + 20 + ((i * 47) % 160);
			const b = Math.sin(t * 1.8 + i) * 8 + hitAt(t, x, 200) * 16;
			return <path key={i} d={`M ${x} ${y} q ${b} -16 ${b * 1.4} -28 M ${x + 8} ${y} q ${b} -12 ${b * 1.6} -22`} stroke="#6ea24a" strokeWidth={4} fill="none" strokeLinecap="round" />;
		})}
		<ellipse cx={540} cy={FG + 110} rx={300} ry={40} fill="none" stroke="#e8f4e0" strokeWidth={6} opacity={0.6} />
		{front}
		<rect x={-400} y={0} width={2400} height={2000} fill="#ffb070" opacity={0.08} />
	</g>
);
const Bench: React.FC<{x: number; t: number}> = ({x, t}) => (
	<g transform={`translate(${x} ${FG}) scale(1 ${1 - Math.abs(hitAt(t, x, 200)) * 0.05})`}>
		{[-130, 130].map((l) => (
			<rect key={l} x={l - 10} y={-80} width={20} height={80} fill="#4a4a52" stroke={OL} strokeWidth={5} />
		))}
		<rect x={-170} y={-100} width={340} height={24} rx={6} fill="#c8783a" stroke={OL} strokeWidth={6} />
	</g>
);
const Bird: React.FC<{x: number; y: number; t: number; i: number}> = ({x, y, t, i}) => {
	const f = Math.sin(t * 14 + i) * 14;
	return <path d={`M ${x - 18} ${y - f * 0.4} Q ${x - 8} ${y - 10 - f} ${x} ${y} Q ${x + 8} ${y - 10 - f} ${x + 18} ${y - f * 0.4}`} stroke="#2a1a10" strokeWidth={4} fill="none" />;
};

type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; plate?: string | null; noFlash?: boolean; air?: 'room' | 'out' | 'none'};

const L8 = SEGS[8];
const T_A = W(8, 4);
const T_B = W(8, 13);
const T_V = W(8, 20);

const SHOTS: Shot[] = [
	/* 0. HOOK: wins, celebrates, tips over with the chair */
	{
		t0: 0,
		plate: '02:14 · НОЧЬ',
		air: 'room',
		cam: (lt) => (lt < 3.2 ? [880, 1230, kf(lt, [[0, 1.55], [3.2, 1.7]])] : [760, 1360, 1.45]),
		draw: (t, lt) => {
			const tip = kf(lt, [[2.95, 0], [3.35, 1, 'in']]);
			const rock = lt < 2.9 ? Math.sin(lt * 9) * (lt < 1.4 ? 6 : 2) - ramp(lt, 1.6, 2.9) * 12 : -12;
			const ang = rock - tip * 78;
			const cheer = lt > 0.35 && lt < 1.5;
			const lying = lt > 3.35;
			const g0 = G({x: 820, y: RF, ...SEAT, look: lying ? 0 : 0.85, lookY: lying ? -0.2 : 0, lid: lying ? 0.45 : cheer ? 0.02 : 0.15, brow: cheer ? -0.3 : 0, mouth: talk(t, 'gosha') ?? (lying ? 'X' : 'smile'), turn: lying ? 0 : 0.4, headTilt: drift(t, 4, 2) + (cheer ? -6 : 0), rootY: hop(lt, 0.45, 0.45, 26) + hop(lt, 1.0, 0.4, 20)});
			const gk: KidProps = cheer
				? {...g0, armL: [150 + Math.sin(lt * 14) * 12, 20], armR: [150 - Math.sin(lt * 14) * 12, 20], handL: 'fist', handR: 'fist'}
				: lt < 2.95
					? {...g0, armL: [140, 150], armR: [140, 150], handL: 'open', handR: 'open'}
					: {...g0, armL: [60 + tip * 80, 40], armR: [60 + tip * 80, 40], handL: 'open', handR: 'open'};
			const hpFly = ramp(lt, 3.3, 3.9);
						const cans: [number, number, number][] = [
				[kf(lt, [[3.4, 960], [3.9, 1000]]), lt < 3.4 ? DESK.top : DESK.top - Math.sin(ramp(lt, 3.4, 3.9) * Math.PI) * 60 + ramp(lt, 3.4, 3.9) * 290, lt < 3.4 ? 0 : ramp(lt, 3.4, 3.9) * 260],
				[kf(lt, [[3.5, 1010], [4.0, 1080]]), lt < 3.5 ? DESK.top : DESK.top - Math.sin(ramp(lt, 3.5, 4.0) * Math.PI) * 40 + ramp(lt, 3.5, 4.0) * 290, lt < 3.5 ? 0 : 90 + ramp(lt, 3.5, 4.0) * 180],
			];
			return (
				<Room t={t} win={ramp(lt, 0.1, 0.4)} cans={cans} front={<Dust t={t} puffs={[[3.35, 620, RF, 0.6], [3.7, 980, RF, 0.2]]} c="#8a7a6a" />}>
					<g transform={`rotate(${ang} 720 ${RF})`}>
						<Chair x={820} />
						<Kid {...gk} />
											</g>
					<Headphones x={kf(hpFly, [[0, 1250], [1, 1340]])} y={hpFly <= 0 ? DESK.top - 30 : kf(hpFly, [[0, DESK.top - 30], [0.4, DESK.top - 110], [1, RF - 20]])} rot={hpFly * 200 + 90} />
				</Room>
			);
		},
	},
	/* 1. yard: he kicks, misses, falls; Den films */
	{
		t0: 5.0,
		plate: '14:00 · ДВОР',
		air: 'out',
		cam: (lt) => (lt < 2.95 ? [440, 1380, 1.35] : lt < 6.2 ? [720, 1300, 1.7] : [460, 1420, 1.45]),
		draw: (t, lt) => {
			const KICK = 7.15;
			const gx = kf(t, [[5.0, 120], [6.2, 360, 'out'], [6.7, 360], [7.05, 410, 'in']]);
			const fall = ramp(t, 7.15, 7.38);
			const sit = ramp(t, 11.6, 12.4);
			const ball: [number, number] = [kf(t, [[7.1, 470], [8.6, 560, 'out']]), YG - 22];
			const g0 = G({x: gx, look: 0.7, lookY: 0.5, lid: 0.1, brow: 0.4, mouth: fall > 0 ? 'O' : 'X', turn: 0.4, ...steps(t, 5.0, 6.2, 9, 14), ...(t > 6.7 && t < KICK ? {legR: [kf(t, [[6.7, 4], [6.95, -40], [KICK, 70]]), 20], lean: -6} : {}), armL: t > 6.9 && t < 7.5 ? [110, 20] : undefined, armR: t > 6.9 && t < 7.5 ? [110, 20] : undefined, handL: 'open', handR: 'open'});
			const lie: KidProps = {...g0, legL: [70, 10], legR: [90, 30], armL: [100, 30], armR: [80, 30], look: 0, lookY: -0.8, lid: 0.4, mouth: 'X'};
			const sitUp: KidProps = {...G({x: 410, ...SEAT, look: 0.6, lookY: 0, lid: 0.35, brow: -0.4, mouth: 'X', turn: 0.3, headTilt: -8}), armR: [140, 140], handR: 'open'};
			const den: KidProps = {...DEN, x: 800, y: YG - 4, look: -0.7, lookY: 0.3, lid: 0.25, brow: 0.3, mouth: talk(t, 'den') ?? (fall > 0 ? 'smile' : 'X'), turn: -0.35, headTilt: drift(t, 61, 3) + shake(t, 7.6, 8.0, 4)};
			const laugh = (sd: number) => (t > 7.5 ? Math.abs(Math.sin(t * 9 + sd)) * 10 : 0);
			return (
				<YardDay t={t} front={<Dust t={t} puffs={[[7.35, 400, YG, 0.7], [7.9, 560, YG, 0.15], [5.5, gx - 20, YG, 0.1], [6.0, 300, YG, 0.1]]} />}>
					{[0, 1].map((i) => (
						<Bird key={i} x={((t * 50 + i * 600) % 1600) - 200} y={600 + i * 90 + Math.sin(t + i) * 30} t={t} i={i} />
					))}
					<Kid {...KIDA} x={930} y={YG - 4} look={-0.7} lookY={0.3} lid={0.2} mouth={t > 7.5 ? 'A' : 'X'} turn={-0.3} rootY={laugh(1)} armL={t > 7.5 ? [40, 120] : undefined} armR={t > 7.5 ? [40, 120] : undefined} />
					<Kid {...KIDB} x={1040} y={YG - 4} look={-0.8} lookY={0.3} lid={0.25} mouth={t > 7.6 ? 'smile' : 'X'} turn={-0.3} rootY={laugh(2)} headTilt={t > 7.6 ? 8 : 0} />
					<Kid {...den} {...phoneUp(den, 1)} />
					{t < 11.6 ? (
						<g transform={`rotate(${-fall * 82} ${gx - 30} ${YG})`}>
							<Kid {...(fall > 0 ? lie : g0)} />
						</g>
					) : (
						<g transform={`rotate(${-(1 - sit) * 82} 380 ${YG})`}>
							<Kid {...sitUp} y={YG} />
						</g>
					)}
					<Ball x={ball[0]} y={ball[1]} r={22} rot={t * 120} />
					{fall >= 1 && t < 9.2 && (
						<g opacity={1 - ramp(t, 8.6, 9.2)}>
							{[0, 1, 2].map((k) => {
								const a = t * 4 + (k * Math.PI * 2) / 3;
								return <path key={k} d="M 0 -12 L 4 -4 L 12 -4 L 6 2 L 8 10 L 0 5 L -8 10 L -6 2 L -12 -4 L -4 -4 Z" fill="#fbd75e" stroke={OL} strokeWidth={2} transform={`translate(${300 + Math.cos(a) * 50} ${YG - 120 + Math.sin(a) * 16})`} />;
							})}
						</g>
					)}
				</YardDay>
			);
		},
	},
	/* 2. the notice on the entrance door */
	{
		t0: 13.4,
		plate: '14:05 · ПОДЪЕЗД',
		air: 'out',
		cam: (lt) => (lt < 0.5 ? [180, 1360, 1.9] : lt < 3.2 ? [180, 1360, 1.9] : [230, 1300, 2.5]),
		draw: (t, lt) => {
			const grab = ramp(lt, 0.15, 0.4);
			const torn = lt > 0.42;
			const g0 = G({x: 260, look: torn ? -0.1 : -0.7, lookY: torn ? 0.6 : -0.1, lid: t > W(2, 6) ? 0.4 : 0.1, brow: -0.4, mouth: talk(t, 'gosha') ?? 'X', turn: torn ? 0 : -0.35, headTilt: drift(t, 4, 2) + nod(t, W(2, 9), 0.6, 5), ...steps(t, 13.4, 13.7, 9, 8)});
			const paper: [number, number] = torn ? [255, YG - 250 + Math.sin(t * 2) * 4] : [kf(grab, [[0, 100], [1, 100]]), YG - 130];
			const gk: KidProps = torn ? {...g0, armL: reachArm(g0, -1, paper[0] - 40, paper[1]), armR: reachArm(g0, 1, paper[0] + 40, paper[1]), handL: 'fist', handR: 'fist'} : {...g0, armL: reachArm(g0, -1, 100 + 20, YG - 130), handL: 'fist'};
			return (
				<YardDay t={t}>
					{!torn && (
						<g transform={`translate(100 ${YG - 130}) rotate(${grab * 6})`}>
							<Notice s={0.9} />
						</g>
					)}
					{torn && <rect x={88} y={YG - 210} width={24} height={12} fill="#f6f2e6" stroke={OL} strokeWidth={2} transform={`rotate(8 100 ${YG - 204})`} />}
					<Kid {...gk} />
					{torn && (
						<g transform={`translate(${paper[0]} ${paper[1]}) rotate(${Math.sin(t * 3) * 3}) scale(0.9 0.9)`}>
							<Notice s={0.75} />
						</g>
					)}
				</YardDay>
			);
		},
		over: (t) => <NoticeCard k={ramp(t, 13.9, 14.2) * (1 - ramp(t, 16.4, 16.7))} />,
	},
	/* 3. night: he looks at the PC and sells it */
	{
		t0: 19.9,
		plate: '23:40 · НОЧЬ',
		air: 'room',
		cam: (lt) => [980, 1220, kf(lt, [[0, 1.5], [2.9, 1.7]])],
		draw: (t, lt) => {
			const ph = ramp(lt, 0.7, 1.1);
			const g0 = G({x: 860, y: RF, look: 0.8, lookY: lt > 0.8 ? 0.3 : 0, lid: 0.35, brow: -0.5, mouth: 'X', turn: 0.4, headTilt: drift(t, 4, 2) + 5});
			const gk: KidProps = ph > 0 ? {...g0, ...phoneUp(g0, ph)} : g0;
			return (
				<Room t={t} win={0} cans={[[960, DESK.top, 0], [1010, DESK.top, 0]]}>
					<Chair x={720} />
					<Kid {...gk} />
				</Room>
			);
		},
		over: (t, lt) => (
			<g>
				{lt > 1.55 && lt < 1.75 && <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={1 - ramp(lt, 1.55, 1.75)} />}
				<SaleCard k={ramp(lt, 1.8, 2.1) * (1 - ramp(lt, 3.6, 3.9))} />
				{lt > 3.9 && <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={kf(lt, [[3.9, 0], [4.15, 1], [4.4, 1]])} />}
			</g>
		),
	},
	/* 4. morning: the room is empty; mum at the door; boots */
	{
		t0: 24.3,
		plate: '08:00 · УТРО',
		air: 'room',
		cam: (lt) => (lt < 3.5 ? [980, 1250, 1.3] : [880, 1250, 1.75]),
		draw: (t, lt) => {
			const door = ramp(lt, 0, 0.35);
			const raise = ramp(t, W(4, 0) - 0.2, W(4, 0) + 0.2);
			const g0 = G({x: 760, y: RF, look: t > 27.6 ? 0.8 : 0.6, lookY: 0, lid: t > 27.6 ? 0.1 : 0.25, brow: t > 27.6 ? 0.6 : -0.2, mouth: talk(t, 'gosha') ?? 'X', turn: 0.35, headTilt: drift(t, 4, 2) + nod(t, W(4, 2), 0.5, 6)});
			const by = RF - 170 - raise * 70;
			const gk: KidProps = {...g0, armL: reachArm(g0, -1, 800, by), armR: reachArm(g0, 1, 880, by), handL: 'fist', handR: 'fist'};
			const mx = kf(lt, [[0.3, 1500], [1.0, 1290, 'out']]);
			const mom: KidProps = {...MAMA, x: mx, y: RF, look: -0.8, lookY: 0.1, lid: 0.02, brow: -0.6, mouth: talk(t, 'mama') ?? 'O', turn: -0.4, headTilt: drift(t, 21, 2) + shake(t, 25.9, 26.6, 3), ...steps(t, 24.6, 25.3, 9, 12), armL: t > 25.8 && t < 27.4 ? [60, 100] : [20, 40], armR: t > 24.4 && t < 25.2 ? reachArm({...MAMA, x: mx, y: RF} as KidProps, 1, 1340, RF - 230) : t > 25.8 && t < 27.4 ? [60, 100] : [20, 40], handL: 'open', handR: 'open'};
			return (
				<Room t={t} pc={false} night={false} door={door}>
					<Kid {...gk} />
					<g transform={`translate(840 ${by - 6}) rotate(${Math.sin(t * 2) * 3})`}>
						<Boots s={0.75} />
					</g>
					<Kid {...mom} />
				</Room>
			);
		},
	},
	/* 5. dawn field: the coach on the bench */
	{
		t0: 31.0,
		plate: '06:00 · СТАДИОН',
		air: 'out',
		cam: (lt) => (lt < 2.6 ? [560, 1380, 1.2] : lt < 8.3 ? [780, 1300, 1.7] : lt < 10.0 ? [440, 1300, 1.9] : [600, 1380, 1.3]),
		draw: (t, lt) => {
			const gx = kf(t, [[31.0, 100], [33.0, 420, 'out']]);
			const THROW = 40.9;
			const HIT = 41.45;
			const fall = ramp(t, HIT, HIT + 0.35);
			const stand = t > 43.15;
			const face: [number, number] = [430, FG - HEAD];
			let ball: [number, number];
			if (t < THROW) ball = [820, FG - 200];
			else if (t < HIT) {
				const f = ramp(t, THROW, HIT);
				ball = [kf(f, [[0, 800], [1, face[0] + 20]]), FG - 200 - Math.sin(f * Math.PI) * 120 + (face[1] - (FG - 200)) * f];
			} else {
				const f = ramp(t, HIT, HIT + 1.1);
				const bx = kf(f, [[0, face[0]], [1, 80]]);
				const bounce = Math.abs(Math.sin(f * Math.PI * 2.5)) * (1 - f) * 260;
				ball = [bx, FG - 22 - bounce];
			}
			const net = damp(t, HIT + 1.0, 14, 3) * 1.2 + (t > HIT + 1.0 ? 0 : 0);
			const g0 = G({x: gx, y: FG - 4, outfit: {...HOODIE, shoe: '#1c1c22', shoeSh: '#0c0c10'}, look: 0.8, lookY: 0, lid: t > 39.3 && t < 40.6 ? 0.02 : 0.15, brow: t > 39.3 ? 0.5 : 0, mouth: talk(t, 'gosha') ?? (fall > 0 ? 'O' : 'X'), turn: 0.4, headTilt: drift(t, 4, 2) + nod(t, 39.4, 0.5, 5), lean: t > 39.3 && t < 40.6 ? 8 : 0, ...steps(t, 31.0, 33.0, 9, 14), ...(t > THROW && t < HIT ? {armL: [90, 40], armR: [90, 40], handL: 'open', handR: 'open', lid: 0.02} : {})});
			const coachSeat: KidProps = {...COACH, x: 820, y: FG, ...SEAT, look: lt < 2.6 ? -0.4 : -0.8, lookY: 0, lid: 0.35, brow: 0.3, mouth: talk(t, 'coach') ?? 'X', turn: -0.35, headTilt: drift(t, 33, 2) + nod(t, 34.6, 0.5, 4) + shake(t, 37.0, 37.8, 3), armL: [20, 40], armR: t > 40.4 && t < 41.0 ? [kf(t, [[40.4, 20], [40.75, -30], [40.95, 70]]), 10] : t < 40.4 ? reachArm({...COACH, x: 820, y: FG, ...SEAT} as KidProps, 1, 830, FG - 200) : [30, 40], handR: 'open'};
			const coachUp: KidProps = {...COACH, x: 820, y: FG - 4, look: -0.8, lookY: 0.3, lid: 0.45, brow: -0.2, mouth: talk(t, 'coach') ?? 'X', turn: -0.35, headTilt: drift(t, 33, 2) - 6, rootY: hop(t, 43.15, 0.3, 14), armL: [20, 40], armR: [20, 40], ...steps(t, 44.0, 45.4, 8, 10)};
			return (
				<Field t={t} net={net} front={<Dust t={t} puffs={[[41.85, 380, FG, 0.6], [42.2, 300, FG, 0.25], [42.55, 200, FG, 0.15]]} c="#8aa06a" />}>
					{[0, 1, 2].map((i) => (
						<Bird key={i} x={((t * 60 + i * 500) % 1700) - 300} y={520 + i * 80 + Math.sin(t * 1.3 + i) * 30 - (t > HIT ? (t - HIT) * 80 : 0)} t={t} i={i} />
					))}
					<Bench x={820} t={t} />
					<Kid {...(stand ? coachUp : coachSeat)} />
					<g transform={`rotate(${-fall * 80} ${gx - 40} ${FG})`}>
						<Kid {...(fall > 0 ? {...g0, legL: [60, 10], legR: [90, 30], armL: [110, 30], armR: [90, 30], lid: 0.5, lookY: -0.6} : g0)} />
					</g>
					<Ball x={ball[0]} y={ball[1]} r={24} rot={t * 300} />
					{t > HIT && t < HIT + 0.25 && <circle cx={face[0]} cy={face[1]} r={30 + (t - HIT) * 300} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - (t - HIT) * 4} />}
				</Field>
			);
		},
	},
	/* 6. choice: day 1 of 30 */
	{
		t0: 45.5,
		plate: 'ДЕНЬ 1 / 30',
		air: 'out',
		noFlash: false,
		cam: (lt) => [430, FG - 350, kf(lt, [[0, 2.0], [2, 2.15]])],
		draw: (t) => {
			const g0 = G({x: 430, y: FG, ...SEAT, look: 0.1, lookY: 0, lid: 0.15, brow: 0.4, mouth: talk(t, 'gosha') ?? 'X', turn: 0, headTilt: drift(t, 4, 3) + nod(t, T_A, 0.5, 5) + nod(t, T_B, 0.5, 5) + nod(t, T_V, 0.5, 5), armL: t > T_A && t < T_A + 1.2 ? [70, 120] : [30, 60], armR: (t > T_B && t < T_B + 1.2) || (t > T_V && t < T_V + 1.2) ? [70, 120] : [30, 60], handL: 'point', handR: 'point'});
			return (
				<Field t={t}>
					<Kid {...g0} />
					<Ball x={560} y={FG - 22} r={24} rot={Math.sin(t) * 20} />
				</Field>
			);
		},
		over: (t) => {
			const hl = (a: number, b: number) => (t > a && t < b ? 1 : 0);
			return (
				<g>
					<rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.5 * ramp(t, 45.7, 46.2)} />
					<g transform={`scale(${1 + hl(T_A, T_B) * 0.04})`} style={{transformOrigin: '540px 400px'}}>
						<Choice y={400} letter="А" title="СКОРОСТЬ" sub="бегать, как в игре" c="#9ad0ff" k={ramp(t, T_A - 0.2, T_A + 0.15)} />
					</g>
					<g transform={`scale(${1 + hl(T_B, T_V) * 0.04})`} style={{transformOrigin: '540px 610px'}}>
						<Choice y={610} letter="Б" title="УДАР" sub="чтобы сетка рвалась" c="#fbd75e" k={ramp(t, T_B - 0.2, T_B + 0.15)} />
					</g>
					<g transform={`scale(${1 + hl(T_V, T_V + 2.6) * 0.04})`} style={{transformOrigin: '540px 820px'}}>
						<Choice y={820} letter="В" title="ТЕХНИКА" sub="чтобы мяч прилип к ноге" c="#fa625b" k={ramp(t, T_V - 0.2, T_V + 0.15)} />
					</g>
				</g>
			);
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
type Wd = {text: string; start: number; end: number};
type Phrase = {who: string; words: Wd[]};
const PHRASES: Phrase[] = (() => {
	const out: Phrase[] = [];
	for (const s of SEGS) {
		let cur: Wd[] = [];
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
	'страны!': '#fbd75e',
	'игре.': '#fa625b',
	'Топ-1,': '#fbd75e',
	'академию.': '#9ad0ff',
	тридцать: '#fbd75e',
	'шанс.': '#fa625b',
	'бутсы.': '#7ac84a',
	'нет.': '#fa625b',
	'меня?': '#fbd75e',
	'одного.': '#fbd75e',
	'скорость.': '#9ad0ff',
	'удар.': '#fbd75e',
	'техника.': '#fa625b',
	'комментариях.': '#fbd75e',
};
const COL: Record<string, string | undefined> = {gosha: undefined, den: '#f9c487', mama: '#f6b8c8', coach: '#c8e0a8'};
const Subs: React.FC<{t: number}> = ({t}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={1408} hot={HOT} strong color={COL[ph.who]} />;
};

export const Gamer1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	CLOCK.t = t;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = z0 * (1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<Audio src={staticFile('gamer/soundtrack1.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 14} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.air !== 'none' && <Air t={t} leaves={shot.air === 'out'} tint={shot.air === 'room' ? '#c8d8ff' : '#ffe8c0'} />}
				<Grade k={1} />
				{shot.over?.(t, lt)}
				{shot.plate && <DayPlate text={shot.plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			<Subs t={t} />
		</AbsoluteFill>
	);
};
void kidHand;
void HPhone;
void L8;
