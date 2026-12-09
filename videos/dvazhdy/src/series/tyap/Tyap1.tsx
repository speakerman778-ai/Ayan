import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid as KidBase, KidProps, OL, Outfit, drift, kf} from '../antarctica/KidRig';
import {Air, Dust} from '../gamer/Gamer1';
import tl from './timeline1.json';

/* «Тяп-ляп», серия 1 «Пробежка» — документальный рассказ, один голос */
export const TYAP1_SECONDS = tl.total;
const TOTAL = tl.total;
type Wd3 = [string, number, number];
const WORDS = (tl.segs[0].words as unknown) as Wd3[];
const T = (i: number) => WORDS[i][1];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
const G = 1600; // ground line

/* ---------- physics ---------- */
const IMPACTS: [number, number, number][] = [
	[6.6, 0.35, 600], [19.85, 0.7, 540], [22.5, 0.5, 600], [23.3, 0.5, 600], [24.1, 0.5, 600],
	[38.3, 0.4, 400], [41.6, 0.6, 600], [46.15, 0.9, 540], [59.45, 1.0, 540], [61.4, 0.3, 540], [64.6, 0.8, 540], [85.1, 0.5, 540],
];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);
const hitAt = (t: number, x: number, r = 300) => IMPACTS.reduce((a, [t0, k, ix]) => a + (Math.abs(ix - x) < r ? k * damp(t, t0, 22, 5) : 0), 0);
const CLOCK = {t: 0};
const Kid: React.FC<KidProps> = (p) => {
	const t = CLOCK.t;
	const sd = (p.seed ?? 1) * 1.7;
	const fl = hitAt(t, p.x, 400);
	const live = (a: [number, number] | undefined, ph: number): [number, number] | undefined => {
		const v = a ?? [6, 14];
		if (v[0] > 40 || v[1] > 60) return a;
		return [v[0] + 5 + Math.sin(t * 1.9 + sd + ph) * 6, v[1] + 10 + Math.sin(t * 1.4 + sd + ph) * 10];
	};
	return <KidBase {...p} lean={(p.lean ?? 0) + Math.sin(t * 1.25 + sd) * 1.5 + fl * 3} headTilt={(p.headTilt ?? 0) + fl * 4} rootY={(p.rootY ?? 0) + Math.abs(fl) * 4} armL={live(p.armL, 0)} armR={live(p.armR, 1.3)} />;
};
const run = (t: number, sd: number, rate = 13, amp = 30): Partial<KidProps> => {
	const st = Math.sin(t * rate + sd);
	return {legL: [-st * amp, 10 + Math.max(0, st) * 40], legR: [st * amp, 10 + Math.max(0, -st) * 40], armL: [20 + st * 40, 60], armR: [20 - st * 40, 60], rootY: Math.abs(Math.cos(t * rate + sd)) * 14, lean: 8};
};

/* ---------- cast (fictional, drawn) ---------- */
const o = (top: string, topSh: string, hair = '#1e1612', pants = '#2a2c34'): Outfit => ({kind: 'jacket', accent: '#1c1c22', accent2: '#c8c0b0', top, topSh, pants, pantsSh: '#1e2026', shoe: '#2a2a30', shoeSh: '#1c1c22', hair, hairHi: '#3a2e26'});
const GANG: Outfit[] = [o('#3a3a40', '#2a2a30'), o('#4a3a2e', '#3a2c22', '#4a3020'), o('#2e3a4a', '#222c3a'), o('#3e4434', '#2e3426', '#5a4630'), o('#2a2a2e', '#1c1c20'), o('#5a4a3a', '#46382a', '#2a1e14')];
const LEADER: Outfit = {kind: 'jacket', accent: '#f2f0ea', accent2: '#f2f0ea', top: '#2e5a3a', topSh: '#22462c', pants: '#22262e', pantsSh: '#181b22', shoe: '#2a2a30', shoeSh: '#1c1c22', hair: '#1a120e', hairHi: '#2e241c'};
const gang = (i: number, extra: Partial<KidProps> = {}): KidProps => ({id: 'g' + i, s: 0.4 + (i % 3) * 0.02, headS: 1.05, seed: 70 + i, outfit: GANG[i % GANG.length], x: 0, y: G, look: 0.8, lid: 0.3, brow: -0.5, mouth: 'X', turn: 0.4, ...extra} as KidProps);
const Rod: React.FC = () => <rect x={-6} y={-150} width={12} height={190} rx={5} fill="#5a5a62" stroke={OL} strokeWidth={4} />;

/* ---------- sets ---------- */
const Khrush: React.FC<{x: number; w: number; floors: number; c: string; seed: number; t: number; lit?: number}> = ({x, w, floors, c, seed, t, lit = 0.35}) => {
	const fh = 120;
	const h = floors * fh + 40;
	const cols = Math.floor(w / 110);
	return (
		<g>
			<rect x={x} y={G - h} width={w} height={h} fill={c} stroke={OL} strokeWidth={6} />
			{Array.from({length: floors}).map((_, f) =>
				Array.from({length: cols}).map((__, k) => {
					const on = ((seed * 31 + f * 7 + k * 13) % 100) / 100 < lit;
					const fl = on && (seed + f + k) % 9 === 0 ? 0.6 + 0.4 * Math.sin(t * 6 + k) : 1;
					return <rect key={f + '-' + k} x={x + 30 + k * 110} y={G - h + 30 + f * fh} width={56} height={70} fill={on ? '#f2c470' : '#1c2030'} opacity={on ? fl : 1} stroke={OL} strokeWidth={3} />;
				}),
			)}
		</g>
	);
};
const Lamp: React.FC<{x: number; t: number; flick?: boolean; h?: number}> = ({x, t, flick, h = 520}) => {
	const on = flick ? (Math.sin(t * 23) + Math.sin(t * 7.3) > -0.6 ? 1 : 0.15) : 1;
	return (
		<g>
			<rect x={x - 7} y={G - h} width={14} height={h} fill="#3a3a42" stroke={OL} strokeWidth={3} />
			<path d={`M ${x} ${G - h} q 40 -30 80 0`} stroke="#3a3a42" strokeWidth={10} fill="none" />
			<ellipse cx={x + 80} cy={G - h + 8} rx={26} ry={10} fill="#f8e0a0" opacity={on} />
			<path d={`M ${x + 60} ${G - h + 10} L ${x - 120} ${G} L ${x + 280} ${G} L ${x + 100} ${G - h + 10} Z`} fill="#f8d890" opacity={0.13 * on} />
		</g>
	);
};
const Street: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode; flick?: boolean}> = ({t, children, front, flick}) => (
	<g>
		<rect x={-1400} y={0} width={4800} height={G} fill="#1a1c30" />
		<circle cx={860} cy={420} r={50} fill="#e8e4d0" />
		{Array.from({length: 40}).map((_, i) => (
			<circle key={i} cx={(i * 137) % 3600 - 1200} cy={(i * 71) % 700 + 60} r={2} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />
		))}
		<Khrush x={-1300} w={760} floors={5} c="#5a5048" seed={1} t={t} />
		<Khrush x={-460} w={660} floors={5} c="#625448" seed={4} t={t} />
		<Khrush x={300} w={880} floors={5} c="#584c44" seed={7} t={t} />
		<Khrush x={1290} w={760} floors={5} c="#5e5248" seed={12} t={t} />
		<Khrush x={2150} w={900} floors={5} c="#544a42" seed={15} t={t} />
		{[-900, -100, 700, 1500, 2300].map((x) => (
			<Lamp key={x} x={x} t={t} flick={flick} />
		))}
		{children}
		<rect x={-1400} y={G} width={4800} height={600} fill="#2e2c30" />
		<rect x={-1400} y={G} width={4800} height={12} fill="#22202a" />
		{Array.from({length: 30}).map((_, i) => (
			<rect key={i} x={-1400 + i * 170} y={G + 140} width={90} height={10} fill="#4a4850" />
		))}
		{front}
		<rect x={-1400} y={0} width={4800} height={2200} fill="#0a0c24" opacity={0.25} />
	</g>
);
const WoodHouse: React.FC<{x: number; c: string; t: number; lit?: boolean}> = ({x, c, t, lit}) => (
	<g>
		<rect x={x} y={G - 360} width={380} height={360} fill={c} stroke={OL} strokeWidth={6} />
		{Array.from({length: 9}).map((_, i) => (
			<line key={i} x1={x} y1={G - 340 + i * 38} x2={x + 380} y2={G - 340 + i * 38} stroke="#000" strokeWidth={3} opacity={0.2} />
		))}
		<path d={`M ${x - 30} ${G - 360} L ${x + 190} ${G - 540} L ${x + 410} ${G - 360} Z`} fill="#3a3038" stroke={OL} strokeWidth={6} />
		{[60, 230].map((d) => (
			<g key={d}>
				<rect x={x + d} y={G - 260} width={90} height={110} fill={lit && d === 60 ? '#f2c470' : '#1c2030'} opacity={lit && d === 60 ? 0.8 + 0.2 * Math.sin(t * 3) : 1} stroke={OL} strokeWidth={4} />
				<rect x={x + d - 14} y={G - 270} width={118} height={16} fill="#e8e0d0" stroke={OL} strokeWidth={3} />
				<rect x={x + d - 14} y={G - 150} width={118} height={16} fill="#e8e0d0" stroke={OL} strokeWidth={3} />
			</g>
		))}
	</g>
);
const Sloboda: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => (
	<g>
		<rect x={-1400} y={0} width={4800} height={G} fill="#161a2c" />
		<circle cx={300} cy={380} r={46} fill="#e8e4d0" />
		{/* minaret silhouette */}
		<g fill="#22263a">
			<rect x={760} y={700} width={60} height={600} />
			<path d="M 750 700 L 790 560 L 830 700 Z" />
			<rect x={740} y={880} width={100} height={20} />
		</g>
		{[-1200, -760, -320, 120, 560, 1000, 1440, 1880, 2320].map((x, i) => (
			<WoodHouse key={x} x={x} c={['#5a4636', '#4e4436', '#5e4a3a', '#544034'][i % 4]} t={t} lit={i % 3 === 1} />
		))}
		{Array.from({length: 40}).map((_, i) => (
			<rect key={i} x={-1300 + i * 110} y={G - 150} width={18} height={150} fill="#3a2e26" stroke={OL} strokeWidth={2} />
		))}
		<Lamp x={300} t={t} flick h={480} />
		<Lamp x={1500} t={t + 3} flick h={480} />
		{children}
		<rect x={-1400} y={G} width={4800} height={600} fill="#2a2620" />
		{front}
		<rect x={-1400} y={0} width={4800} height={2200} fill="#0a0c24" opacity={0.3} />
	</g>
);
const Factory: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
	<g>
		<rect x={-400} y={0} width={2000} height={G} fill="#e09a70" />
		<rect x={-400} y={0} width={2000} height={700} fill="#7a6a90" opacity={0.55} />
		{[180, 900].map((x, i) => (
			<g key={x}>
				<rect x={x} y={G - 1250} width={70} height={500} fill="#6a4a3e" stroke={OL} strokeWidth={5} />
				{[0, 1, 2, 3].map((k) => {
					const p = ((t * 0.25 + k * 0.25 + i * 0.1) % 1);
					return <circle key={k} cx={x + 35 + p * 160} cy={G - 1270 - p * 420} r={30 + p * 70} fill="#c8b8b0" opacity={(1 - p) * 0.55} />;
				})}
			</g>
		))}
		<rect x={-200} y={G - 760} width={1480} height={760} fill="#8a6a56" stroke={OL} strokeWidth={7} />
		{Array.from({length: 12}).map((_, k) => (
			<rect key={k} x={-160 + k * 120} y={G - 680} width={80} height={240} fill="#3a4050" stroke={OL} strokeWidth={4} />
		))}
		<rect x={140} y={G - 920} width={800} height={130} fill="#e8e0cc" stroke={OL} strokeWidth={6} />
		<text x={540} y={G - 830} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={88} fill="#b8322a">
			ТЕПЛОКОНТРОЛЬ
		</text>
		<rect x={240} y={G - 380} width={600} height={60} fill="#b8322a" stroke={OL} strokeWidth={4} />
		<text x={540} y={G - 334} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={42} fill="#f8f0e0">
			СЛАВА ТРУДУ!
		</text>
		<rect x={-200} y={G - 200} width={1480} height={200} fill="#6a5a50" />
		{Array.from({length: 30}).map((_, i) => (
			<rect key={i} x={-200 + i * 50} y={G - 200} width={10} height={200} fill="#3a3436" />
		))}
		{children}
		<rect x={-400} y={G} width={2000} height={600} fill="#5a5048" />
	</g>
);
const Gym: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
	<g>
		<rect x={-400} y={0} width={2000} height={G} fill="#6a5a4e" />
		<rect x={-400} y={G - 700} width={2000} height={700} fill="#7a6a5a" />
		{Array.from({length: 18}).map((_, i) => (
			<rect key={i} x={-400 + i * 120} y={G - 1100} width={14} height={1100} fill="#5a4a3e" />
		))}
		<rect x={-300} y={G - 1300} width={1800} height={60} fill="#4a3c32" />
		{[100, 700].map((x) => (
			<g key={x}>
				<ellipse cx={x + 60} cy={G - 1240} rx={50} ry={18} fill="#f8e0a0" />
				<path d={`M ${x + 20} ${G - 1230} L ${x - 300} ${G} L ${x + 420} ${G} L ${x + 100} ${G - 1230} Z`} fill="#f8e0a0" opacity={0.12} />
			</g>
		))}
		{/* wall bars */}
		{Array.from({length: 8}).map((_, i) => (
			<line key={i} x1={-260} y1={G - 900 + i * 110} x2={60} y2={G - 900 + i * 110} stroke="#a8784a" strokeWidth={10} />
		))}
		<rect x={-270} y={G - 920} width={14} height={920} fill="#8a5a36" />
		<rect x={56} y={G - 920} width={14} height={920} fill="#8a5a36" />
		{children}
		<rect x={-400} y={G} width={2000} height={600} fill="#8a6a4a" />
		{Array.from({length: 20}).map((_, i) => (
			<line key={i} x1={-400 + i * 110} y1={G} x2={-400 + i * 110 - 200} y2={G + 600} stroke="#6a4e36" strokeWidth={4} />
		))}
	</g>
);
const Bag: React.FC<{x: number; t: number; hits: number[]}> = ({x, t, hits}) => {
	const sw = hits.reduce((a, h) => a + damp(t, h, 6, 1.6) * 14, 0);
	return (
		<g transform={`rotate(${sw} ${x} ${G - 1240})`}>
			<line x1={x} y1={G - 1240} x2={x} y2={G - 900} stroke="#2a2a2a" strokeWidth={6} />
			<rect x={x - 60} y={G - 900} width={120} height={340} rx={40} fill="#8a2a22" stroke={OL} strokeWidth={6} />
			<rect x={x - 60} y={G - 820} width={120} height={20} fill="#6a1e18" />
			<rect x={x - 60} y={G - 650} width={120} height={20} fill="#6a1e18" />
		</g>
	);
};
const Office: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => (
	<g>
		<rect x={-400} y={0} width={2000} height={G} fill="#4a3a32" />
		<rect x={-400} y={G - 900} width={2000} height={900} fill="#5a4636" />
		{Array.from({length: 14}).map((_, i) => (
			<rect key={i} x={-400 + i * 150} y={G - 900} width={8} height={900} fill="#3a2c24" />
		))}
		{/* flag-ish banner & portrait frame (generic) */}
		<rect x={380} y={G - 1300} width={300} height={360} fill="#2a2018" stroke="#c8a050" strokeWidth={10} />
		<rect x={410} y={G - 1270} width={240} height={300} fill="#3a3028" />
		<rect x={-200} y={G - 1250} width={160} height={420} fill="#8a1e1e" stroke={OL} strokeWidth={5} />
		<circle cx={-120} cy={G - 1150} r={26} fill="#d8b040" />
		{/* window with Moscow night */}
		<rect x={900} y={G - 1250} width={380} height={460} fill="#141a34" stroke={OL} strokeWidth={8} />
		{Array.from({length: 10}).map((_, i) => (
			<rect key={i} x={920 + i * 36} y={G - 900 - ((i * 53) % 200)} width={28} height={140 + ((i * 53) % 200)} fill="#22283e" />
		))}
		<path d={`M 1080 ${G - 1150} l 20 -60 l 20 60 z`} fill="#c83a2a" opacity={0.8 + 0.2 * Math.sin(t * 2)} />
		{children}
		{/* desk */}
		<rect x={100} y={G - 360} width={880} height={40} fill="#3a2418" stroke={OL} strokeWidth={6} />
		<rect x={130} y={G - 320} width={820} height={320} fill="#4a2e1e" stroke={OL} strokeWidth={6} />
		<rect x={120} y={G - 380} width={840} height={20} fill="#2e5a3a" />
		{front}
		<rect x={-400} y={G} width={2000} height={600} fill="#3a2a22" />
	</g>
);
const DeskLamp: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g>
		<rect x={x - 40} y={y - 14} width={80} height={14} fill="#2a4a2a" stroke={OL} strokeWidth={3} />
		<line x1={x} y1={y - 14} x2={x + 20} y2={y - 160} stroke="#2a4a2a" strokeWidth={10} />
		<path d={`M ${x - 20} ${y - 150} L ${x + 80} ${y - 190} L ${x + 90} ${y - 140} Z`} fill="#2e6a3a" stroke={OL} strokeWidth={4} />
		<path d={`M ${x + 30} ${y - 150} L ${x - 160} ${y} L ${x + 220} ${y} Z`} fill="#f8e0a0" opacity={0.25} />
	</g>
);
const Phone: React.FC<{x: number; y: number; t: number; lift: number}> = ({x, y, t, lift}) => (
	<g>
		<path d={`M ${x - 70} ${y} L ${x - 56} ${y - 60} L ${x + 56} ${y - 60} L ${x + 70} ${y} Z`} fill="#b8322a" stroke={OL} strokeWidth={4} />
		<circle cx={x} cy={y - 34} r={22} fill="#e8e0d0" stroke={OL} strokeWidth={3} />
		<g transform={`translate(0 ${-lift * 40 + (lift ? 0 : Math.sin(t * 40) * 0)})`}>
			<path d={`M ${x - 80} ${y - 70} q 80 -30 160 0 l -10 20 q -70 -20 -140 0 z`} fill="#b8322a" stroke={OL} strokeWidth={4} />
		</g>
	</g>
);
const Paper: React.FC<{x: number; y: number; title: string; rot?: number; s?: number}> = ({x, y, title, rot = 0, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-110} y={-150} width={220} height={300} fill="#f2ecdc" stroke={OL} strokeWidth={4} />
		<text x={0} y={-100} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#2a2018">
			{title}
		</text>
		{Array.from({length: 8}).map((_, i) => (
			<line key={i} x1={-86} y1={-60 + i * 24} x2={i % 3 === 2 ? 20 : 86} y2={-60 + i * 24} stroke="#8a8478" strokeWidth={4} />
		))}
		<path d="M 30 120 q 20 -20 40 0 q 10 10 20 -6" stroke="#2a3a8a" strokeWidth={3} fill="none" />
	</g>
);
const Court: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => (
	<g>
		<rect x={-400} y={0} width={2000} height={G} fill="#5a3a2e" />
		<rect x={-400} y={G - 1000} width={2000} height={1000} fill="#6a4434" />
		{Array.from({length: 10}).map((_, i) => (
			<rect key={i} x={-400 + i * 220} y={G - 1000} width={200} height={1000} fill="#5e3c2e" stroke="#4a2e22" strokeWidth={4} />
		))}
		<rect x={300} y={G - 1350} width={480} height={300} fill="#8a1e1e" stroke={OL} strokeWidth={6} />
		<circle cx={540} cy={G - 1200} r={70} fill="#d8b040" stroke={OL} strokeWidth={5} />
		<circle cx={540} cy={G - 1200} r={40} fill="#8a1e1e" />
		{/* judge desk */}
		<rect x={200} y={G - 640} width={680} height={60} fill="#3a2418" stroke={OL} strokeWidth={6} />
		<rect x={220} y={G - 580} width={640} height={580} fill="#4a2e1e" stroke={OL} strokeWidth={6} />
		{children}
		{front}
		<rect x={-400} y={G} width={2000} height={600} fill="#3a2a22" />
		<rect x={-400} y={0} width={2000} height={2200} fill="#1a0c08" opacity={0.15 + 0.05 * Math.sin(t * 3)} />
	</g>
);
const Cage: React.FC<{x: number; w: number}> = ({x, w}) => (
	<g>
		<rect x={x} y={G - 620} width={w} height={14} fill="#4a4a52" stroke={OL} strokeWidth={3} />
		{Array.from({length: Math.floor(w / 44) + 1}).map((_, i) => (
			<rect key={i} x={x + i * 44} y={G - 620} width={10} height={620} fill="#5a5a62" stroke={OL} strokeWidth={2} />
		))}
		<rect x={x} y={G - 300} width={w} height={12} fill="#4a4a52" stroke={OL} strokeWidth={3} />
	</g>
);
const Corridor: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
	const sw = Math.sin(t * 1.2) * 8;
	return (
		<g>
			<rect x={-400} y={0} width={2000} height={2400} fill="#0e0e12" />
			<path d={`M -400 0 L 400 900 L 680 900 L 1480 0 Z`} fill="#1a1a20" />
			<path d={`M -400 2400 L 400 1500 L 680 1500 L 1480 2400 Z`} fill="#22201e" />
			<rect x={400} y={900} width={280} height={600} fill="#121216" stroke="#2a2a30" strokeWidth={4} />
			{[0, 1, 2].map((k) => (
				<rect key={k} x={-200 + k * 190} y={700 + k * 90} width={60 - k * 10} height={700 - k * 120} fill="#2a2a30" stroke={OL} strokeWidth={3} />
			))}
			{[0, 1, 2].map((k) => (
				<rect key={'r' + k} x={1220 - k * 190} y={700 + k * 90} width={60 - k * 10} height={700 - k * 120} fill="#2a2a30" stroke={OL} strokeWidth={3} />
			))}
			<g transform={`rotate(${sw} 540 300)`}>
				<line x1={540} y1={300} x2={540} y2={620} stroke="#2a2a2a" strokeWidth={6} />
				<circle cx={540} cy={640} r={28} fill="#f8e8b8" />
				<path d="M 520 650 L 200 1900 L 880 1900 L 560 650 Z" fill="#f8e8b8" opacity={0.12} />
			</g>
			{children}
		</g>
	);
};
const Map: React.FC<{t: number; k: number}> = ({t, k}) => {
	const zones: [string, string, string, number][] = [
		['M 140 520 L 520 470 L 560 860 L 180 900 Z', '#c84a3a', 'ТЕПЛОКОНТРОЛЬ', 0],
		['M 560 480 L 940 540 L 900 900 L 560 860 Z', '#3a7ac8', 'СЛОБОДА', 1],
		['M 180 900 L 560 860 L 600 1220 L 220 1260 Z', '#7ac84a', 'ЖИЛКА', 2],
		['M 560 860 L 900 900 L 940 1240 L 600 1220 Z', '#c8a03a', 'ГРЯЗИ', 3],
	];
	return (
		<g>
			<rect x={0} y={0} width={1080} height={1920} fill="#d8cdb4" />
			{Array.from({length: 30}).map((_, i) => (
				<line key={i} x1={0} y1={i * 70} x2={1080} y2={i * 70 + 40} stroke="#b8ac94" strokeWidth={2} />
			))}
			<path d="M -20 1420 Q 300 1340 540 1400 T 1100 1360" stroke="#7aa0c0" strokeWidth={60} fill="none" />
			{zones.map(([d, c, name, i]) => {
				const a = ramp(k, i * 0.15, i * 0.15 + 0.25);
				return (
					<g key={name} opacity={a}>
						<path d={d} fill={c} opacity={0.45} />
						<path d={d} fill="none" stroke={c} strokeWidth={8} strokeDasharray="22 14" strokeDashoffset={-t * 40} />
					</g>
				);
			})}
			{zones.map(([d, , name, i]) => {
				const m = d.match(/[\d.]+/g)!.map(Number);
				const cx = (m[0] + m[2] + m[4] + m[6]) / 4;
				const cy = (m[1] + m[3] + m[5] + m[7]) / 4;
				return (
					<text key={'t' + name} x={cx} y={cy} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={42} fill="#1c140e" opacity={ramp(k, i * 0.15 + 0.1, i * 0.15 + 0.3)}>
						{name}
					</text>
				);
			})}
		</g>
	);
};

/* ---------- titles ---------- */
const Title: React.FC<{t: number; at: number; text: string; sub?: string; c?: string; size?: number; until?: number}> = ({t, at, text, sub, c = '#f2ece0', size = 120, until = 1e9}) => {
	if (t < at || t > until) return null;
	const k = ramp(t, at, at + 0.25);
	const sc = 1.25 - 0.25 * kf(t, [[at, 0], [at + 0.25, 1, 'out']]);
	return (
		<g opacity={k} transform={`translate(540 330) scale(${sc})`}>
			<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill="#000" opacity={0.55} transform="translate(5 6)">
				{text}
			</text>
			<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill={c}>
				{text}
			</text>
			{sub && (
				<text x={0} y={64} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#e8b070">
					{sub}
				</text>
			)}
		</g>
	);
};
const Card: React.FC<{y: number; n: string; title: string; sub: string; c: string; k: number; hl: number}> = ({y, n, title, sub, c, k, hl}) =>
	k > 0 ? (
		<g transform={`translate(${540 + (1 - k) * 300} ${y}) scale(${1 + hl * 0.05})`} opacity={k}>
			<rect x={-430} y={-95} width={860} height={190} rx={24} fill="#141210" stroke={hl ? c : '#5a5048'} strokeWidth={hl ? 8 : 4} />
			<text x={-340} y={45} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={140} fill={c}>
				{n}
			</text>
			<text x={-250} y={-6} fontFamily={COND} fontWeight={700} fontSize={66} fill="#f2ece0">
				{title}
			</text>
			<text x={-250} y={54} fontFamily={COND} fontWeight={700} fontSize={40} fill="#c8b8a0">
				{sub}
			</text>
		</g>
	) : null;

/* ---------- shots ---------- */
type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; screen?: boolean; air?: 'in' | 'out' | 'none'};
const RUNNERS = 11;
const SHOTS: Shot[] = [
	/* 0: the run, hook */
	{
		t0: 0,
		air: 'in',
		cam: (lt) => (lt < 6.3 ? [kf(lt, [[0, 200], [6.3, 1200]]), 1380, kf(lt, [[0, 1.0], [6.3, 1.25]])] : [kf(lt, [[6.3, 1450], [9.4, 1700]]), 1300, 1.9]),
		draw: (t) => {
			const base = kf(t, [[0, -300], [9.6, 1900]]);
			return (
				<Street t={t} front={<Dust t={t} puffs={Array.from({length: 12}, (_, i) => [i * 0.8, base - 200 + i * 10, G, 0.15] as [number, number, number, number])} c="#5a5660" />}>
					{Array.from({length: RUNNERS}).map((_, i) => {
						const x = base - (i % 4) * 150 - Math.floor(i / 4) * 90 - (i === 0 ? -160 : 0);
						const y = G + (i % 3) * 30;
						return <Kid key={i} {...gang(i, {x, y, ...run(t, i * 1.3), ...(i % 3 === 0 ? {hold: <Rod />, holdRot: -30, armR: [70 + Math.sin(t * 13 + i) * 15, 40]} : {}), mouth: i % 2 ? 'O' : 'X', outfit: i === 0 ? LEADER : GANG[i % GANG.length]})} />;
					})}
				</Street>
			);
		},
		over: (t) => (
			<g>
				<Title t={t} at={0.2} text="31.08.1978" sub="КАЗАНЬ" until={6.3} />
				<Title t={t} at={6.5} text="ПРУТЬЯ И ОБРЕЗЫ" size={96} c="#fa625b" until={9.4} />
			</g>
		),
	},
	/* 1: Teplokontrol */
	{
		t0: 9.4,
		air: 'out',
		cam: (lt) => (lt < 3.4 ? [540, 1100, 1.0] : [540, 1390, 1.3]),
		draw: (t) => (
			<Factory t={t}>
				{[0, 1, 2, 3].map((i) => (
					<Kid key={i} {...gang(i + 2, {x: 200 + i * 150, y: G, look: i % 2 ? -0.5 : 0.5, turn: i % 2 ? -0.3 : 0.3, lid: 0.4, brow: -0.2, armL: i === 1 ? [40, 130] : undefined, headTilt: drift(t, i, 3)})} />
				))}
				<Kid {...gang(9, {x: 820, y: G, outfit: LEADER, look: -0.6, turn: -0.3, lid: 0.35, armR: [30, 120]})} />
			</Factory>
		),
		over: (t) => (
			<g>
				<Title t={t} at={10.9} text="«ТЯП-ЛЯП»" c="#fbd75e" until={12.9} />
				<Title t={t} at={12.95} text="1974" sub="ПОСЁЛОК У ЗАВОДА" />
			</g>
		),
	},
	/* 2: yard fights */
	{
		t0: 18.4,
		air: 'in',
		cam: [540, 1300, 1.25],
		draw: (t) => {
			const clash = ramp(t, 19.4, 19.85);
			return (
				<Street t={t}>
					{[0, 1, 2].map((i) => (
						<Kid key={'a' + i} {...gang(i, {x: kf(clash, [[0, 300], [1, 400]]) - i * 110, y: G + i * 20, ...(t < 19.85 ? run(t, i, 11, 20) : {}), armR: t > 19.7 && t < 20.4 ? [100, 10] : undefined, handR: 'fist'})} />
					))}
					{[0, 1, 2].map((i) => (
						<Kid key={'b' + i} {...gang(i + 3, {x: kf(clash, [[0, 800], [1, 690]]) + i * 110, y: G + i * 20, look: -0.8, turn: -0.4, ...(t < 19.85 ? run(t, i + 4, 11, 20) : {}), lean: t > 19.85 ? -10 * Math.exp(-(t - 19.85) * 3) : 0})} />
					))}
				</Street>
			);
		},
		over: (t) => <Title t={t} at={18.7} text="ДВОР НА ДВОР" />,
	},
	/* 2b: gym */
	{
		t0: 21.1,
		air: 'in',
		cam: [540, 1220, 1.3],
		draw: (t) => {
			const hits = [22.5, 23.3, 24.1];
			const punch = hits.some((h) => t > h - 0.15 && t < h + 0.1);
			return (
				<Gym t={t}>
					<Bag x={620} t={t} hits={hits} />
					<Kid {...gang(9, {x: 470, y: G, outfit: LEADER, look: 0.6, turn: 0.4, lid: 0.25, brow: -0.6, armR: punch ? [92, 4] : [60, 120], armL: [50, 120], handL: 'fist', handR: 'fist', legL: [-10, 6], legR: [12, 6], lean: punch ? 8 : 2})} />
					{[0, 1].map((i) => (
						<g key={i} transform={`translate(${-20 + i * 900} 0)`}>
							<Kid {...gang(i + 1, {x: 0, y: G, look: i ? -0.4 : 0.4, turn: i ? -0.3 : 0.3, lid: 0.3, rootY: Math.abs(Math.sin(t * 4 + i)) * 26, armL: [150, 20], armR: [150, 20]})} />
						</g>
					))}
				</Gym>
			);
		},
		over: (t) => (
			<g>
				<Title t={t} at={22.3} text="ДИСЦИПЛИНА" until={23.8} />
				<Title t={t} at={23.85} text="СВОИХ НЕ БРОСАТЬ" size={100} c="#fbd75e" />
			</g>
		),
	},
	/* 3: leader */
	{
		t0: 25.1,
		air: 'in',
		cam: (lt) => (lt < 4.1 ? [540, 1260, kf(lt, [[0, 2.2], [4.1, 2.4]])] : [540, 1320, 1.25]),
		draw: (t, lt) => (
			<Gym t={t}>
				{lt > 4.1 && <Kid {...gang(1, {x: 260, y: G, look: 0.5, turn: 0.3, lid: 0.35, brow: -0.3, armL: [30, 120]})} />}
				<Kid {...gang(9, {x: 540, y: G, outfit: LEADER, look: lt < 4 ? 0 : -0.1, lookY: 0, turn: 0, lid: 0.3, brow: -0.6, mouth: 'X', headTilt: drift(t, 9, 3), armL: [20, 40], armR: [20, 40]})} />
				{lt > 4.1 && <Kid {...gang(4, {x: 820, y: G, look: -0.5, turn: -0.3, lid: 0.35, brow: -0.2, armR: [30, 120]})} />}
			</Gym>
		),
		over: (t, lt) => (
			<g>
				<Title t={t} at={26.4} text="ДЖАВДА" sub="ЗАВДАТ ХАНТИМИРОВ" c="#fbd75e" until={29.2} />
				{lt > 4.2 &&
					[
						[260, 'АНТИПОВ', 29.7],
						[820, 'СКРЯБИН', 30.9],
					].map(([x, n, a]) => (
						<g key={n as string} opacity={ramp(t, a as number, (a as number) + 0.2)}>
							<rect x={(x as number) - 130} y={760} width={260} height={70} rx={12} fill="#141210" stroke="#e8b070" strokeWidth={4} />
							<text x={x as number} y={812} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill="#f2ece0">
								{n}
							</text>
						</g>
					))}
			</g>
		),
	},
	/* 4: map */
	{
		t0: 32.3,
		screen: true,
		air: 'none',
		cam: [540, 960, 1],
		draw: (t, lt) => <Map t={t} k={ramp(lt, 0, 2.6)} />,
		over: (t) => <Title t={t} at={32.5} text="РАЙОНЫ" sub="ЧУЖИМ НЕЛЬЗЯ" />,
	},
	/* 5: sloboda */
	{
		t0: 35.9,
		air: 'in',
		cam: (lt) => (lt < 2.3 ? [540, 1280, 1.1] : lt < 7.3 ? [kf(lt, [[2.3, 300], [7.3, 900]]), 1300, 1.3] : [520, 1400, 1.7]),
		draw: (t, lt) => {
			const bx = kf(t, [[38.2, -900], [43.2, 1500]]);
			return (
				<Sloboda t={t} front={<Dust t={t} puffs={Array.from({length: 8}, (_, i) => [38.4 + i * 0.6, bx - 250, G, 0.2] as [number, number, number, number])} c="#4a4440" />}>
					{lt < 7.3 &&
						t > 38.2 &&
						Array.from({length: RUNNERS}).map((_, i) => {
							const x = bx - (i % 4) * 150 - Math.floor(i / 4) * 90;
							return <Kid key={i} {...gang(i, {x, y: G + (i % 3) * 26, ...run(t, i * 1.1), ...(i % 3 === 0 ? {hold: <Rod />, holdRot: -30} : {}), outfit: i === 0 ? LEADER : GANG[i % GANG.length]})} />;
						})}
					{lt >= 7.3 && (
						<g>
							<g transform={`translate(560 ${G - 14}) rotate(-12)`}>
								<path d="M -50 0 Q -46 -40 0 -44 Q 46 -40 50 0 Z" fill="#3a3a44" stroke={OL} strokeWidth={4} />
								<path d="M 40 -4 L 80 2 L 46 8 Z" fill="#2a2a32" stroke={OL} strokeWidth={3} />
							</g>
							<rect x={380} y={G - 70} width={14} height={70} fill="#5a5a62" transform={`rotate(70 387 ${G - 35})`} />
						</g>
					)}
				</Sloboda>
			);
		},
		over: (t) => (
			<g>
				<Title t={t} at={36.1} text="СЛОБОДА" sub="НОВО-ТАТАРСКАЯ" until={40.7} />
				<Title t={t} at={41.5} text="«ПРОБЕЖКА»" c="#fbd75e" until={43.2} />
				<Title t={t} at={43.4} text="ПОГИБЛИ ЛЮДИ" c="#fa625b" />
			</g>
		),
	},
	/* 6: Moscow */
	{
		t0: 45.9,
		air: 'in',
		cam: (lt) => (lt < 5.9 ? [540, 1250, kf(lt, [[0, 1.2], [5.9, 1.35]])] : [540, 1300, 1.1]),
		draw: (t, lt) => {
			const slam = t > 46.1 && t < 46.5;
			if (lt < 5.9)
				return (
					<Office t={t} front={<g><DeskLamp x={220} y={G - 380} /><Phone x={830} y={G - 380} t={t} lift={0} /></g>}>
						<Kid {...{id: 'min', s: 0.55, headS: 0.95, old: true, seed: 90, outfit: {kind: 'jacket', accent: '#f2f0ea', accent2: '#8a1e1e', top: '#2a2c34', topSh: '#1e2026', pants: '#2a2c34', pantsSh: '#1e2026', shoe: '#1c1c22', shoeSh: '#101014', hair: '#8a8478', hairHi: '#a8a498'}, x: 540, y: G - 60, noLegs: true, look: 0, lookY: 0.4, lid: 0.25, brow: -0.8, mouth: t > 46.6 && t < 47.4 ? 'A' : 'X', turn: 0, armL: slam ? [70, 10] : [40, 90], armR: slam ? [70, 10] : [40, 90], handL: 'fist', handR: 'fist', rootY: slam ? 8 : 0} as KidProps} />
					</Office>
				);
			return (
				<Street t={t}>
					{[0, 1, 2].map((i) => (
						<Kid key={i} {...{id: 'inv' + i, s: 0.5, headS: 0.95, seed: 91 + i, outfit: {kind: 'jacket', accent: '#1c1c22', accent2: '#8a7a60', top: ['#5a5040', '#4a4a50', '#504436'][i], topSh: '#3a3428', pants: '#2a2c34', pantsSh: '#1e2026', shoe: '#1c1c22', shoeSh: '#101014', hair: '#2a2018', hairHi: '#3a3028'}, x: kf(t, [[51.8, 100], [54.6, 560]]) + i * 170, y: G + i * 10, look: 0.6, turn: 0.4, lid: 0.3, brow: -0.4, ...run(t, i, 8, 14), lean: 2} as KidProps} />
					))}
				</Street>
			);
		},
		over: (t) => (
			<g>
				<Title t={t} at={46.0} text="МОСКВА" sub="МВД СССР" until={48.0} />
				<Title t={t} at={48.1} text="ЩЁЛОКОВ" sub="ВЫГОВОРЫ МИЛИЦИИ КАЗАНИ" until={51.7} />
				<Title t={t} at={51.9} text="СЛЕДСТВЕННАЯ ГРУППА" size={92} />
			</g>
		),
	},
	/* 7: court */
	{
		t0: 54.6,
		air: 'in',
		cam: (lt) => (lt < 10.0 ? [540, 1250, kf(lt, [[0, 1.05], [10, 1.2]])] : [680, 1330, 2.0]),
		draw: (t) => {
			const gavel = kf(t, [[59.2, 0], [59.45, 1, 'in'], [59.8, 0]]);
			return (
				<Court t={t} front={<Cage x={560} w={500} />}>
					<Kid {...{id: 'judge', s: 0.5, headS: 0.95, old: true, seed: 95, outfit: {kind: 'jacket', accent: '#f2f0ea', accent2: '#1c1c22', top: '#1c1c22', topSh: '#101014', pants: '#1c1c22', pantsSh: '#101014', shoe: '#1c1c22', shoeSh: '#101014', hair: '#a8a498', hairHi: '#c8c4b8'}, x: 540, y: G - 360, noLegs: true, look: 0, lookY: 0.2, lid: 0.3, brow: -0.4, mouth: 'X', armR: [60 + gavel * 50, 40 - gavel * 30], armL: [30, 80]} as KidProps} />
					{[0, 1, 2].map((i) => (
						<Kid key={i} {...gang(i === 0 ? 9 : i, {x: 660 + i * 150, y: G, outfit: i === 0 ? LEADER : GANG[i], look: -0.5, lookY: -0.2, turn: -0.3, lid: t > 64.6 && i === 0 ? 0.05 : 0.4, brow: t > 64.6 && i === 0 ? 0.6 : -0.3, mouth: 'X', armL: [10, 20], armR: [10, 20]})} />
					))}
				</Court>
			);
		},
		over: (t) => (
			<g>
				<Title t={t} at={54.8} text="СУД" until={57.4} />
				<Title t={t} at={57.5} text="«ХУЛИГАНСТВО»?" size={100} until={59.4} />
				<Title t={t} at={59.45} text="БАНДИТИЗМ" c="#fa625b" until={61.3} />
				<Title t={t} at={61.4} text="15 ЛЕТ" sub="АНТИПОВ И СКРЯБИН" c="#fbd75e" until={64.5} />
				<Title t={t} at={64.6} text="РАССТРЕЛ" c="#fa625b" />
			</g>
		),
	},
	/* 8: corridor + choice */
	{
		t0: 66.6,
		air: 'none',
		cam: [540, 1000, 1],
		draw: (t) => (
			<Corridor t={t}>
				<Kid {...gang(9, {x: 540, y: 1500, s: kf(t, [[66.6, 0.42], [74, 0.3]]), outfit: LEADER, look: 0, turn: 0.95, lid: 0.4, ...run(t, 0, 5, 10), lean: 0})} />
			</Corridor>
		),
		over: (t) => {
			const hl1 = t > 77.2 && t < 81.1 ? 1 : 0;
			const hl2 = t > 81.1 && t < 85 ? 1 : 0;
			return (
				<g>
					<Title t={t} at={66.8} text="1982" sub="ПО ДАННЫМ ПЕЧАТИ" until={71.0} />
					<Title t={t} at={71.1} text="СПОРЯТ ДО СИХ ПОР" size={96} until={75.2} />
					{t > 75.2 && <rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.5 * ramp(t, 75.2, 75.7)} />}
					<Title t={t} at={75.3} text="ВТОРАЯ ЧАСТЬ?" size={100} />
					<Card y={620} n="1" title="ТАЙНА ДЖАВДЫ" sub="и слухи про КГБ" c="#fbd75e" k={ramp(t, 77.1, 77.4)} hl={hl1} />
					<Card y={860} n="2" title="ЧЕРЕЗ 15 ЛЕТ" sub="что стало с ними" c="#9ad0ff" k={ramp(t, 81.0, 81.3)} hl={hl2} />
					{t > 85.0 && (
						<text x={540} y={1120} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={90} fill="#fa625b" transform={`translate(540 1090) scale(${1 + 0.06 * Math.sin(t * 8)}) translate(-540 -1090)`}>
							ПИШИ ЦИФРУ
						</text>
					)}
				</g>
			);
		},
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};
type Wd = {text: string; start: number; end: number};
const PHRASES: Wd[][] = (() => {
	const out: Wd[][] = [];
	let cur: Wd[] = [];
	WORDS.forEach(([w, a, b], i) => {
		cur.push({text: w, start: a, end: b});
		const endS = /[.?!:]$|»\.$/.test(w);
		if (i === WORDS.length - 1 || (endS && cur.length >= 1) || (/,$/.test(w) && cur.length >= 3) || cur.length >= 4) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const HOT: Record<string, string> = {
	'обрезами.': '#fa625b', 'прутьями.': '#fa625b', '«Тяп-ляп».': '#fbd75e', '«Теплоконтроль».': '#fbd75e', 'дисциплина': '#fbd75e', 'Джавда.': '#fbd75e', 'нельзя.': '#fa625b',
	'«пробежкой».': '#fbd75e', 'погибли': '#fa625b', 'ярости.': '#fa625b', 'Щёлоков': '#fbd75e', 'иначе.': '#fbd75e', 'пятнадцать': '#fbd75e', 'расстрел.': '#fa625b', 'КГБ.': '#fbd75e', 'цифру.': '#fbd75e', 'Один': '#fbd75e', 'Два': '#9ad0ff',
};
const Subs: React.FC<{t: number}> = ({t}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	if (t > ph[ph.length - 1].end + 0.5) return null;
	return <SoftSubs words={ph.map((w) => ({...w, text: w.text.toUpperCase()}))} t={t} y={1408} hot={Object.fromEntries(Object.entries(HOT).map(([k, v]) => [k.toUpperCase(), v]))} strong />;
};

export const Tyap1: React.FC = () => {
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
			<Audio src={staticFile('tyap/soundtrack1.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 14} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.air !== 'none' && <Air t={t} leaves={shot.air === 'out'} tint="#ffe8c0" />}
				<Grade k={1} />
				{shot.over?.(t, lt)}
				<CutFlash t={t} at={shot.t0} />
			</svg>
			<Subs t={t} />
		</AbsoluteFill>
	);
};
void T;
