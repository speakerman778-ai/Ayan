import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid as KidBase, KidProps, Mouth, OL, Outfit, drift, kf, mouthAt} from '../antarctica/KidRig';
import {reachArm} from '../okno/rig';
import {Air, Dust} from '../gamer/Gamer1';
import {phoneUp, HPhone} from '../real/Film2';
import data from './words.json';

/* «Все краны в школе» — голос автора, без рекламы */
export const SCHOOL1_SECONDS = data.total;
const TOTAL = data.total;
type Wd3 = [string, number, number];
const WORDS = data.words as unknown as Wd3[];
const T = (i: number) => WORDS[i][1];
const E = (i: number) => WORDS[i][2];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
const G = 1600;

/* who speaks which words (all one voice, mouths only on the lines) */
const LINES: [string, number, number][] = [['lady', 56, 65], ['teacher', 99, 105], ['kid', 106, 113], ['dir', 128, 132]];
const talk = (t: number, who: string): Mouth | null => {
	for (const [w, a, b] of LINES) {
		if (w !== who || t < T(a) - 0.05 || t > E(b) + 0.05) continue;
		for (let i = a; i <= b; i++) if (t >= T(i) - 0.03 && t <= E(i)) return mouthAt(t, T(i), E(i), i) ?? 'X';
		return 'X';
	}
	return null;
};

/* ---------- physics ---------- */
const IMPACTS: [number, number, number][] = [[T(36) + 0.3, 0.3, 300], [T(40) + 0.2, 0.3, 540], [T(42) + 0.2, 0.4, 780], [T(55), 0.7, 540], [T(56), 0.4, 540], [T(74), 0.5, 540], [T(116), 0.9, 900], [T(128), 1.0, 540], [T(144), 0.6, 540]];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);
const hitAt = (t: number, x: number, r = 400) => IMPACTS.reduce((a, [t0, k, ix]) => a + (Math.abs(ix - x) < r ? k * damp(t, t0, 22, 5) : 0), 0);
const CLOCK = {t: 0};
const Kid: React.FC<KidProps> = (p) => {
	const t = CLOCK.t;
	const sd = (p.seed ?? 1) * 1.7;
	const fl = hitAt(t, p.x);
	const live = (a: [number, number] | undefined, ph: number): [number, number] | undefined => {
		const v = a ?? [6, 14];
		if (v[0] > 40 || v[1] > 60) return a;
		return [v[0] + 5 + Math.sin(t * 1.9 + sd + ph) * 6, v[1] + 10 + Math.sin(t * 1.4 + sd + ph) * 10];
	};
	return <KidBase {...p} lean={(p.lean ?? 0) + Math.sin(t * 1.25 + sd) * 1.5 + fl * 3} headTilt={(p.headTilt ?? 0) + fl * 4} rootY={(p.rootY ?? 0) + Math.abs(fl) * 4} armL={live(p.armL, 0)} armR={live(p.armR, 1.3)} />;
};

/* ---------- cast ---------- */
const UNI = (top: string, topSh: string, hair: string, hairHi: string): Outfit => ({kind: 'jacket', accent: '#f2f0ea', accent2: '#c8c0b0', top, topSh, pants: '#2e323c', pantsSh: '#22262e', shoe: '#2a2a30', shoeSh: '#1c1c22', hair, hairHi});
const HERO: Omit<KidProps, 'x' | 'y'> = {id: 'hero', s: 0.42, headS: 1.12, seed: 5, spiky: true, outfit: UNI('#2a4a8a', '#203a6e', '#6a4a2a', '#8a6a42')};
const PAL: Omit<KidProps, 'x' | 'y'> = {id: 'pal', s: 0.42, headS: 1.08, seed: 12, glasses: true, outfit: UNI('#c84a2a', '#a43a20', '#1e1612', '#3a2e26')};
const KID3: Omit<KidProps, 'x' | 'y'> = {id: 'k3', s: 0.4, headS: 1.1, seed: 17, outfit: UNI('#4a8a5a', '#3a6e48', '#c89a5a', '#e0b87a')};
const GIRL: Omit<KidProps, 'x' | 'y'> = {id: 'gl', s: 0.4, headS: 1.08, seed: 19, female: true, girl: true, hairdo: 'braids', outfit: {kind: 'dress', accent: '#f6a8b8', accent2: '#fbf2e2', top: '#8a4a9a', topSh: '#6e3a7c', pants: '#3a3e4a', pantsSh: '#2a2e38', shoe: '#2a2a30', shoeSh: '#1c1c22', hair: '#4a2e1e', hairHi: '#6a4a32'}} as Omit<KidProps, 'x' | 'y'>;
const TEACH: Omit<KidProps, 'x' | 'y'> = {id: 'tch', s: 0.5, headS: 1.0, seed: 23, female: true, hairdo: 'bun', glasses: true, bigEyes: true, outfit: {kind: 'cardigan', accent: '#f4ece0', accent2: '#e8c070', top: '#3a6a6a', topSh: '#2c5454', pants: '#3a3e4a', pantsSh: '#2a2e38', shoe: '#2a2a30', shoeSh: '#1c1c22', hair: '#5a3a2a', hairHi: '#7a5a42'}} as Omit<KidProps, 'x' | 'y'>;
const LADY: Omit<KidProps, 'x' | 'y'> = {id: 'lady', s: 0.5, headS: 1.0, seed: 29, female: true, hairdo: 'scarf', outfit: {kind: 'cardigan', accent: '#f4ece0', accent2: '#e8a0a8', top: '#8a5a8a', topSh: '#6e466e', pants: '#3a3e4a', pantsSh: '#2a2e38', shoe: '#2a2a30', shoeSh: '#1c1c22', hair: '#b8b0a8', hairHi: '#d8d0c8'}} as Omit<KidProps, 'x' | 'y'>;
const DIR: Omit<KidProps, 'x' | 'y'> = {id: 'dir', s: 0.53, headS: 1.0, seed: 31, old: true, outfit: {kind: 'jacket', accent: '#f2f0ea', accent2: '#8a1e1e', top: '#2a2c34', topSh: '#1e2026', pants: '#2a2c34', pantsSh: '#1e2026', shoe: '#1c1c22', shoeSh: '#101014', hair: '#8a8478', hairHi: '#a8a498'}};

/* ---------- water ---------- */
const Water: React.FC<{t: number; level: number; x0?: number; x1?: number; rough?: number}> = ({t, level, x0 = -600, x1 = 1700, rough = 1}) => {
	if (level >= G + 5) return null;
	const pts: string[] = [];
	for (let x = x0; x <= x1; x += 40) pts.push(`${x} ${level + Math.sin(x * 0.012 + t * 3) * 10 * rough + Math.sin(x * 0.031 - t * 2) * 5 * rough}`);
	const d = `M ${x0} 2400 L ${pts.join(' L ')} L ${x1} 2400 Z`;
	return (
		<g>
			<path d={d} fill="#3a8ac8" opacity={0.55} />
			<path d={`M ${x0} ${level + 60} L ${x1} ${level + 60} L ${x1} 2400 L ${x0} 2400 Z`} fill="#1e5a8a" opacity={0.25} />
			<path d={`M ${pts.join(' L ')}`} stroke="#bfe6ff" strokeWidth={7} fill="none" opacity={0.9} />
			<path d={`M ${pts.join(' L ')}`} stroke="#ffffff" strokeWidth={3} strokeDasharray="30 50" strokeDashoffset={-t * 60} fill="none" opacity={0.8} />
			{Array.from({length: 8}).map((_, i) => {
				const x = x0 + ((i * 337 + t * 25) % (x1 - x0));
				return <ellipse key={'f' + i} cx={x} cy={level + 4} rx={22 + (i % 3) * 10} ry={6} fill="#ffffff" opacity={0.55} />;
			})}
			{Array.from({length: 14}).map((_, i) => {
				const x = x0 + ((i * 173 + t * 40) % (x1 - x0));
				return <path key={i} d={`M ${x} ${level + 30 + (i % 4) * 50} q 20 -8 40 0`} stroke="#d8f0ff" strokeWidth={4} fill="none" opacity={0.5} />;
			})}
			{Array.from({length: 10}).map((_, i) => {
				const p = (t * 0.6 + i * 0.13) % 1;
				return <circle key={'b' + i} cx={x0 + ((i * 211) % (x1 - x0))} cy={level + 300 - p * 290} r={4 + (i % 3) * 2} fill="none" stroke="#d8f0ff" strokeWidth={2} opacity={1 - p} />;
			})}
		</g>
	);
};
const bob = (t: number, k = 0) => Math.sin(t * 2.2 + k) * 8;
const Floaty: React.FC<{x: number; y: number; t: number; k?: number; kind: 'book' | 'paper' | 'ball' | 'duck' | 'chair'; s?: number}> = ({x, y, t, k = 0, kind, s = 1}) => (
	<g transform={`translate(${x} ${y + bob(t, k)}) rotate(${Math.sin(t * 1.6 + k) * 8}) scale(${s})`}>
		{kind === 'book' && (
			<g>
				<path d="M -50 0 L 0 -12 L 50 0 L 50 10 L 0 -2 L -50 10 Z" fill="#c84a3a" stroke={OL} strokeWidth={4} />
				<path d="M -44 -2 L 0 -12 L 44 -2" stroke="#f2ece0" strokeWidth={5} fill="none" />
			</g>
		)}
		{kind === 'paper' && <rect x={-30} y={-6} width={60} height={12} fill="#f2ece0" stroke={OL} strokeWidth={3} />}
		{kind === 'ball' && <circle cx={0} cy={-20} r={26} fill="#e8a93a" stroke={OL} strokeWidth={4} />}
		{kind === 'duck' && (
			<g>
				<ellipse cx={0} cy={-10} rx={30} ry={18} fill="#fbd75e" stroke={OL} strokeWidth={4} />
				<circle cx={20} cy={-32} r={14} fill="#fbd75e" stroke={OL} strokeWidth={4} />
				<path d="M 32 -32 L 46 -28 L 32 -24 Z" fill="#f08a3a" />
			</g>
		)}
		{kind === 'chair' && (
			<g>
				<rect x={-60} y={-24} width={120} height={18} fill="#c8783a" stroke={OL} strokeWidth={4} />
				<rect x={-60} y={-110} width={18} height={90} fill="#c8783a" stroke={OL} strokeWidth={4} />
				<rect x={-60} y={-110} width={60} height={30} fill="#c8783a" stroke={OL} strokeWidth={4} />
			</g>
		)}
	</g>
);
const FloatChair: React.FC<{x: number; lv: number; t: number; P: Omit<KidProps, 'x' | 'y'>; k?: number; extra?: Partial<KidProps>}> = ({x, lv, t, P, k = 0, extra = {}}) => {
	const by = lv + 30 + bob(t, k);
	const rot = Math.sin(t * 1.6 + k) * 5;
	const paddle = Math.sin(t * 5 + k);
	return (
		<g transform={`translate(${x} ${by}) rotate(${rot})`}>
			<rect x={-78} y={-300} width={20} height={240} rx={4} fill="#c8783a" stroke={OL} strokeWidth={5} />
			<rect x={-78} y={-300} width={70} height={40} rx={6} fill="#c8783a" stroke={OL} strokeWidth={5} />
			<Kid {...({...P, x: 0, y: 0, legL: [84, 84], legR: [94, 94], look: 0.5, lid: 0.1, brow: 0.5, mouth: 'smile', turn: 0.3, armL: [70 + paddle * 30, 40], armR: [70 - paddle * 30, 40], handL: 'open', handR: 'open', ...extra} as KidProps)} />
			<rect x={-80} y={-82} width={170} height={20} rx={6} fill="#c8783a" stroke={OL} strokeWidth={5} />
			<rect x={-74} y={-62} width={12} height={90} fill="#5a5a62" />
			<rect x={66} y={-62} width={12} height={90} fill="#5a5a62" />
			{[-1, 1].map((d) => (
				<path key={d} d={`M ${d * 90} -6 q ${d * 20} -8 ${d * 40} 0`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.7} />
			))}
		</g>
	);
};
const Splash: React.FC<{t: number; at: number; x: number; y: number; k?: number}> = ({t, at, x, y, k = 1}) => {
	const a = t - at;
	if (a < 0 || a > 0.8) return null;
	return (
		<g opacity={1 - a / 0.8}>
			{Array.from({length: 9}).map((_, i) => {
				const ang = -Math.PI * (0.15 + (i / 8) * 0.7);
				const v = 500 * k;
				return <circle key={i} cx={x + Math.cos(ang) * v * a} cy={y + Math.sin(ang) * v * a + 900 * a * a} r={8 + (i % 3) * 4} fill="#bfe6ff" />;
			})}
		</g>
	);
};

/* ---------- sets ---------- */
const Corridor: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => (
	<g>
		<rect x={-600} y={0} width={2400} height={G} fill="#d8c8a8" />
		<rect x={-600} y={G - 560} width={2400} height={560} fill="#6a8a9a" />
		<rect x={-600} y={G - 570} width={2400} height={14} fill="#4a6a7a" />
		{/* windows */}
		{[-400, 200, 800, 1400].map((x) => (
			<g key={x}>
				<rect x={x} y={500} width={260} height={420} fill="#bfe0f4" stroke={OL} strokeWidth={7} />
				<line x1={x + 130} y1={500} x2={x + 130} y2={920} stroke={OL} strokeWidth={5} />
				<line x1={x} y1={700} x2={x + 260} y2={700} stroke={OL} strokeWidth={5} />
				<path d={`M ${x + 260} 500 L ${x + 520} ${G} L ${x + 380} ${G} L ${x + 130} 920 Z`} fill="#fff4c8" opacity={0.12} />
			</g>
		))}
		{/* lockers */}
		{Array.from({length: 7}).map((_, i) => (
			<g key={i}>
				<rect x={-60 + i * 90} y={G - 520} width={86} height={520} fill={['#c84a3a', '#3a7ac8', '#e8a93a'][i % 3]} stroke={OL} strokeWidth={5} />
				{[0, 1, 2].map((k) => (
					<line key={k} x1={-40 + i * 90} y1={G - 490 + k * 12} x2={6 + i * 90} y2={G - 490 + k * 12} stroke={OL} strokeWidth={3} opacity={0.6} />
				))}
				<rect x={-6 + i * 90} y={G - 300} width={8} height={30} fill="#2a2a30" />
			</g>
		))}
		{/* classroom door + sign */}
		<rect x={760} y={G - 600} width={220} height={600} fill="#8a6a4e" stroke={OL} strokeWidth={7} />
		<rect x={790} y={G - 560} width={160} height={200} fill="#bfe0f4" stroke={OL} strokeWidth={5} />
		<circle cx={950} cy={G - 300} r={12} fill="#d8c080" stroke={OL} strokeWidth={3} />
		<rect x={790} y={G - 680} width={160} height={56} fill="#f2ece0" stroke={OL} strokeWidth={4} />
		<text x={870} y={G - 640} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={36} fill="#2a2018">
			8 «Б»
		</text>
		{/* posters */}
		<rect x={1080} y={G - 520} width={200} height={260} fill="#f2ece0" stroke={OL} strokeWidth={5} transform={`rotate(${-2 + hitAt(t, 1180) * 5} 1180 ${G - 520})`} />
		<text x={1180} y={G - 440} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#2a6ab0">
			БЕРЕГИ
		</text>
		<text x={1180} y={G - 230} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#2a6ab0">
			ВОДУ!
		</text>
		<path d={`M 1180 ${G - 370} q -20 30 0 50 q 20 -20 0 -50`} fill="#3a8ac8" />
		{children}
		<rect x={-600} y={G} width={2400} height={700} fill="#a89888" />
		{Array.from({length: 14}).map((_, i) => (
			<line key={i} x1={-600 + i * 180} y1={G} x2={-600 + i * 180 - 260} y2={G + 700} stroke="#8a7a6a" strokeWidth={4} />
		))}
		{front}
	</g>
);
const Classroom: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode; board?: string}> = ({t, children, front, board = 'x² + 5 = 14'}) => (
	<g>
		<rect x={-600} y={0} width={2400} height={G} fill="#c8d8b8" />
		<rect x={-600} y={G - 420} width={2400} height={420} fill="#8aa078" />
		<rect x={80} y={560} width={920} height={480} fill="#2e4a3a" stroke="#6a4a32" strokeWidth={18} />
		<text x={540} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={90} fill="#f2f0e8" opacity={0.92}>
			{board}
		</text>
		<text x={180} y={640} fontFamily={COND} fontWeight={700} fontSize={40} fill="#f2f0e8" opacity={0.7}>
			Классная работа
		</text>
		<rect x={1150} y={600} width={260} height={360} fill="#bfe0f4" stroke={OL} strokeWidth={7} />
		<circle cx={1280} cy={440} r={60} fill="#f2ece0" stroke={OL} strokeWidth={6} />
		<line x1={1280} y1={440} x2={1280 + Math.cos(t * 0.4) * 40} y2={440 + Math.sin(t * 0.4) * 40} stroke={OL} strokeWidth={6} />
		<line x1={1280} y1={440} x2={1300} y2={410} stroke={OL} strokeWidth={6} />
		{children}
		<rect x={-600} y={G} width={2400} height={700} fill="#9a7a5a" />
		{front}
	</g>
);
const SeatS: React.FC<{x: number; y?: number}> = ({x, y = G}) => (
	<g>
		<rect x={x - 70} y={y - 92} width={140} height={16} rx={4} fill="#b8804a" stroke={OL} strokeWidth={4} />
		<rect x={x - 70} y={y - 260} width={16} height={170} fill="#b8804a" stroke={OL} strokeWidth={4} />
		<rect x={x - 66} y={y - 76} width={10} height={76} fill="#5a5a62" />
		<rect x={x + 56} y={y - 76} width={10} height={76} fill="#5a5a62" />
	</g>
);
const DeskS: React.FC<{x: number; y?: number; t?: number}> = ({x, y = G, t = 0}) => (
	<g>
		<rect x={x - 140} y={y - 168} width={280} height={22} rx={4} fill="#c8a070" stroke={OL} strokeWidth={5} />
		<rect x={x - 132} y={y - 146} width={264} height={46} fill="#a8804e" stroke={OL} strokeWidth={4} />
		<rect x={x - 126} y={y - 100} width={14} height={100} fill="#5a5a62" stroke={OL} strokeWidth={2} />
		<rect x={x + 112} y={y - 100} width={14} height={100} fill="#5a5a62" stroke={OL} strokeWidth={2} />
		{/* notebook, pen, pencil case */}
		<path d={`M ${x - 110} ${y - 168} L ${x - 30} ${y - 176} L ${x - 30} ${y - 168} Z`} fill="#f2ece0" stroke={OL} strokeWidth={3} />
		<rect x={x - 112} y={y - 174} width={78} height={6} fill="#5a8ac8" stroke={OL} strokeWidth={2} />
		<rect x={x + 10} y={y - 180} width={70} height={12} rx={6} fill="#e8a93a" stroke={OL} strokeWidth={3} />
		<line x1={x + 90} y1={y - 172} x2={x + 126} y2={y - 176} stroke="#2a4a8a" strokeWidth={4} />
		{/* backpack on the hook */}
		<g transform={`rotate(${Math.sin(t * 1.3 + x) * 2} ${x + 132} ${y - 140})`}>
			<rect x={x + 120} y={y - 140} width={44} height={56} rx={12} fill="#4a7ac8" stroke={OL} strokeWidth={3} />
		</g>
	</g>
);
const Toilet: React.FC<{t: number; taps: number[]; children?: React.ReactNode; front?: React.ReactNode}> = ({t, taps, children, front}) => (
	<g>
		<rect x={-600} y={0} width={2400} height={G} fill="#e8eef0" />
		{Array.from({length: 40}).map((_, i) => (
			<line key={i} x1={-600} y1={i * 60} x2={1800} y2={i * 60} stroke="#c8d4d8" strokeWidth={3} />
		))}
		{Array.from({length: 40}).map((_, i) => (
			<line key={'v' + i} x1={-600 + i * 60} y1={0} x2={-600 + i * 60} y2={G} stroke="#c8d4d8" strokeWidth={3} />
		))}
		{[180, 540, 900].map((x, i) => {
			const on = t > taps[i];
			const fl = on ? 1 : 0;
			return (
				<g key={x} transform="translate(0 350)">
					<rect x={x - 110} y={660} width={220} height={260} fill="#c8e0e8" stroke={OL} strokeWidth={6} />
					<path d={`M ${x - 140} 1060 L ${x + 140} 1060 Q ${x + 120} 1180 ${x} 1190 Q ${x - 120} 1180 ${x - 140} 1060 Z`} fill="#f6f8fa" stroke={OL} strokeWidth={6} />
					<rect x={x - 16} y={1190} width={32} height={G - 1190} fill="#c8ccd0" stroke={OL} strokeWidth={4} />
					<path d={`M ${x - 10} 1060 L ${x - 10} 1000 Q ${x - 10} 980 ${x + 30} 980 L ${x + 40} 1000`} stroke="#a8acb4" strokeWidth={14} fill="none" />
					<g transform={`rotate(${on ? kf(t, [[taps[i], 0], [taps[i] + 0.25, 90]]) : 0} ${x - 10} 975)`}>
						<rect x={x - 40} y={968} width={60} height={14} rx={6} fill="#c83a3a" stroke={OL} strokeWidth={3} />
					</g>
					{fl > 0 && (
						<g>
							<rect x={x + 30} y={1002} width={16 + ramp(t, taps[i], taps[i] + 2) * 14} height={70} fill="#7ac0ec" opacity={0.85} />
							{Array.from({length: 6}).map((_, k) => {
								const p = ((t * 2 + k / 6) % 1);
								return <circle key={k} cx={x + 38 + Math.sin(k * 3) * 20 * p} cy={1002 + p * 70} r={5} fill="#d8f0ff" />;
							})}
							{t > taps[i] + 2.5 && (
								<path d={`M ${x - 140} 1060 Q ${x - 160} 1200 ${x - 150} ${G}`} stroke="#7ac0ec" strokeWidth={16 + Math.sin(t * 9) * 4} fill="none" opacity={0.8} />
							)}
						</g>
					)}
				</g>
			);
		})}
		{children}
		<rect x={-600} y={G} width={2400} height={700} fill="#b8c4c8" />
		{front}
	</g>
);
const Outside: React.FC<{t: number; k: number}> = ({t, k}) => (
	<g>
		<rect x={-600} y={0} width={2400} height={G} fill="#a8d0e8" />
		<circle cx={900} cy={380} r={80} fill="#fff4c8" />
		<rect x={-100} y={700} width={1280} height={900} fill="#d89a6a" stroke={OL} strokeWidth={8} />
		<rect x={300} y={600} width={480} height={110} fill="#f2ece0" stroke={OL} strokeWidth={6} />
		<text x={540} y={680} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={70} fill="#2a2018">
			{k > 0.5 ? 'АКВАПАРК' : 'ШКОЛА № 7'}
		</text>
		{k > 0.5 && <line x1={320} y1={640} x2={760} y2={640} stroke="#c83a3a" strokeWidth={0} />}
		{[0, 1, 2].map((r) =>
			[0, 1, 2, 3, 4].map((c) => {
				const x = -40 + c * 250;
				const y = 790 + r * 260;
				return (
					<g key={r + '-' + c}>
						<rect x={x} y={y} width={150} height={170} fill="#bfe0f4" stroke={OL} strokeWidth={5} />
						<rect x={x} y={y + 170 * (1 - Math.min(1, k * (1.2 - r * 0.25)))} width={150} height={170 * Math.min(1, k * (1.2 - r * 0.25))} fill="#3a8ac8" opacity={0.75} />
						{k > 0.3 && r < 2 && <path d={`M ${x + 75} ${y + 170} Q ${x + 95 + Math.sin(t * 6 + c) * 8} ${y + 230} ${x + 80} ${y + 260}`} stroke="#7ac0ec" strokeWidth={12} fill="none" opacity={0.8} />}
					</g>
				);
			}),
		)}
		<rect x={440} y={1360} width={200} height={240} fill="#6a4a32" stroke={OL} strokeWidth={6} />
		{k > 0.2 && <path d={`M 440 1600 Q 540 ${1480 + Math.sin(t * 5) * 10} 640 1600 Z`} fill="#3a8ac8" opacity={0.8} />}
		<rect x={-600} y={G} width={2400} height={700} fill="#6a9a4a" />
		<Water t={t} level={G + 60 - k * 40} rough={0.6} />
	</g>
);

/* ---------- shots ---------- */
type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode};
const Big: React.FC<{t: number; at: number; text: string; c?: string; until?: number; size?: number; y?: number}> = ({t, at, text, c = '#fbd75e', until = 1e9, size = 110, y = 330}) => {
	if (t < at || t > until) return null;
	const sc = 1.3 - 0.3 * kf(t, [[at, 0], [at + 0.2, 1, 'out']]);
	return (
		<g transform={`translate(540 ${y}) scale(${sc}) rotate(${-3 + Math.sin(t * 3) * 1})`}>
			<text x={5} y={6} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill="#000" opacity={0.5}>
				{text}
			</text>
			<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill={c} stroke={OL} strokeWidth={3}>
				{text}
			</text>
		</g>
	);
};
const swim = (P: Omit<KidProps, 'x' | 'y'>, x: number, y: number, t: number, extra: Partial<KidProps> = {}) => (
	<g transform={`rotate(${-70} ${x} ${y})`}>
		<Kid {...{...P, x, y,armL: [150 + Math.sin(t * 6) * 40, 20], armR: [150 - Math.sin(t * 6) * 40, 20], legL: [Math.sin(t * 8) * 20, 10], legR: [-Math.sin(t * 8) * 20, 10], look: 0.6, lid: 0.1, brow: 0.5, mouth: 'smile', turn: 0.3, ...extra} as KidProps} />
	</g>
);
const SHOTS: Shot[] = [
	/* 0: hook — chaos first */
	{
		t0: 0,
		cam: (lt) => [kf(lt, [[0, 420], [4.4, 700]]), 1300, kf(lt, [[0, 1.5], [4.4, 1.3]])],
		draw: (t) => {
			const lv = G - 230;
			return (
				<Corridor t={t} front={<g><Water t={t} level={lv} /><Floaty x={300} y={lv} t={t} k={1} kind="book" /><FloatChair x={kf(t, [[0, -100], [4.5, 900]])} lv={lv} t={t} P={PAL} extra={{mouth: 'O', lid: 0.05, brow: 0.7}} /><Floaty x={700} y={lv} t={t} k={2} kind="duck" /><Floaty x={1100} y={lv} t={t} k={3} kind="paper" /></g>}>
					{swim(KID3, kf(t, [[0, 1200], [4.5, 500]]), lv + 40, t)}
					<Kid {...HERO} x={560} y={G} look={0.2} lid={0} brow={0.7} mouth="A" turn={0} armL={[120, 60]} armR={[120, 60]} handL="open" handR="open" />
				</Corridor>
			);
		},
		over: (t) => <Big t={t} at={0.15} text="ВСЕ КРАНЫ В ШКОЛЕ" size={96} />,
	},
	/* 1: normal day */
	{
		t0: T(10) - 0.2,
		cam: [560, 1250, 1.05],
		draw: (t) => (
			<Classroom t={t}>
				<Kid {...TEACH} x={250} y={G} look={0.6} lid={0.2} turn={0.3} armR={[110, 40]} handR="point" />
				{[[420, KID3], [680, GIRL], [940, PAL]].map(([x, P], i) => (
					<g key={i}>
						<SeatS x={x as number} y={G + 40} />
						<Kid {...(P as KidProps)} x={x as number} y={G + 40} noLegs={false} legL={[84, 84]} legR={[94, 94]} look={-0.6} lid={0.55} turn={-0.2} headTilt={drift(t, i, 4) + 6} />
						<DeskS x={x as number} y={G + 40} t={t} />
					</g>
				))}
			</Classroom>
		),
		over: (t) => <Big t={t} at={T(11)} text="ОБЫЧНЫЙ ДЕНЬ" c="#f2ece0" until={T(14)} />,
	},
	/* 2: the genius gets an idea */
	{
		t0: T(14) - 0.1,
		cam: (lt) => (lt < 2.6 ? [700, 1420, 1.3] : [720, 1280, 2.4]),
		draw: (t) => {
			const idea = t > T(23);
			return (
				<Classroom t={t}>
					<SeatS x={720} y={G + 40} />
					<Kid {...HERO} x={720} y={G + 40} legL={[84, 84]} legR={[94, 94]} look={idea ? 0 : -0.6} lookY={idea ? -0.4 : 0} lid={idea ? 0 : 0.5} brow={idea ? 0.7 : -0.2} mouth={idea ? 'smile' : 'X'} turn={idea ? 0 : -0.2} headTilt={idea ? -6 + drift(t, 5, 3) : 6} armR={idea ? [140, 140] : [40, 90]} handR={idea ? 'point' : 'open'} />
					<DeskS x={720} y={G + 40} t={t} />
					{idea && (
						<g transform={`translate(720 ${G - 520 - ramp(t, T(23), T(23) + 0.3) * 40}) scale(${ramp(t, T(23), T(23) + 0.25)})`}>
							<circle cx={0} cy={0} r={130} fill="#fff4b0" opacity={0.25 + 0.1 * Math.sin(t * 10)} />
							<circle cx={0} cy={0} r={46} fill="#fbd75e" stroke={OL} strokeWidth={5} />
							<rect x={-18} y={40} width={36} height={26} fill="#a8a8b0" stroke={OL} strokeWidth={4} />
						</g>
					)}
				</Classroom>
			);
		},
		over: (t) => <Big t={t} at={T(21)} text="ГЕНИЙ" until={T(24)} />,
	},
	/* 3: whisper to the friend in the corridor */
	{
		t0: T(26) - 0.2,
		cam: [640, 1250, 1.6],
		draw: (t) => (
			<Corridor t={t}>
				<Kid {...HERO} x={520} y={G} look={0.8} lid={0.05} brow={0.6} mouth={t > T(26) && t < E(34) ? (Math.sin(t * 25) > 0 ? 'A' : 'X') : 'smile'} turn={0.45} lean={8} armR={[100, 80]} handR="open" headTilt={drift(t, 5, 3)} />
				<Kid {...PAL} x={760} y={G} look={-0.8} lid={t > T(31) ? 0 : 0.3} brow={t > T(31) ? 0.8 : 0} mouth={t > T(31) ? 'O' : 'X'} turn={-0.45} headTilt={t > T(31) ? -8 : 0} rootY={t > T(31) && t < T(31) + 0.4 ? Math.sin((t - T(31)) * 8) * 20 : 0} />
			</Corridor>
		),
		over: (t) => <Big t={t} at={T(31)} text="АКВАПАРК?!" />,
	},
	/* 4: taps one by one */
	{
		t0: T(35) - 0.2,
		cam: (lt) => [kf(lt, [[0, 180], [1.2, 180], [2.0, 540], [3.0, 540], [3.6, 900], [5, 900]]), 1350, 1.8],
		draw: (t) => {
			const taps = [T(37), T(40), T(42)];
			const sinkX = [180, 540, 900];
			let hx = sinkX[0];
			if (t > taps[0] + 0.4) hx = kf(t, [[taps[0] + 0.4, 180], [taps[1] - 0.3, 540]]);
			if (t > taps[1] + 0.3) hx = kf(t, [[taps[1] + 0.3, 540], [taps[2] - 0.3, 900]]);
			const P = {...HERO, x: hx - 145, y: G} as KidProps;
			const next = taps.find((a) => t < a + 0.3) ?? taps[2];
			const sx = sinkX[taps.indexOf(next)];
			const reach = t > next - 0.35;
			return (
				<Toilet t={t} taps={taps} front={<Water t={t} level={G + 10 - ramp(t, taps[0] + 3, taps[2] + 3) * 60} />}>
					<Kid {...P} look={0.7} lookY={0.4} lid={0.05} brow={0.5} mouth="smile" turn={0.45} armR={reach ? reachArm(P, 1, sx - 30, 1325) : [30, 60]} handR="fist" />
				</Toilet>
			);
		},
		over: (t) => (
			<g>
				<Big t={t} at={T(37)} text="1" c="#9ad0ff" until={T(40)} size={160} />
				<Big t={t} at={T(40)} text="2" c="#9ad0ff" until={T(42)} size={160} />
				<Big t={t} at={T(42)} text="3" c="#9ad0ff" size={160} />
			</g>
		),
	},
	/* 5: every sink in the school */
	{
		t0: T(43) - 0.15,
		cam: (lt) => [540, kf(lt, [[0, 1330], [2.6, 1400]]), kf(lt, [[0, 1.1], [2.6, 1.2]])],
		draw: (t) => (
			<Toilet t={t} taps={[0, 0, 0]} front={<g><Water t={t} level={kf(t, [[T(43), G - 30], [E(50), G - 160]])} /><Splash t={t} at={T(46)} x={300} y={G - 60} /><Splash t={t} at={T(49)} x={760} y={G - 120} /></g>}>
				<Kid {...PAL} x={980} y={G} look={-0.7} lid={0} brow={0.8} mouth="O" turn={-0.4} armL={[150, 30]} armR={[150, 30]} handL="open" handR="open" rootY={Math.abs(Math.sin(t * 7)) * 12} />
			</Toilet>
		),
		over: (t) => <Big t={t} at={T(48)} text="ИЗ КАЖДОЙ РАКОВИНЫ" size={90} />,
	},
	/* 6: corridor becomes a pool */
	{
		t0: T(51) - 0.2,
		cam: (lt) => [540, 1300, kf(lt, [[0, 1.0], [2.8, 1.2]])],
		draw: (t) => {
			const lv = kf(t, [[T(51) - 0.2, G - 60], [E(55), G - 230]]);
			return (
				<Corridor t={t} front={<g><Water t={t} level={lv} rough={1.6} /><Floaty x={300} y={lv} t={t} kind="book" /><Floaty x={820} y={lv} t={t} k={2} kind="ball" /><Splash t={t} at={T(55)} x={540} y={lv} k={1.4} /></g>}>
					<Kid {...KID3} x={300} y={G} look={0.4} lookY={0.5} lid={0} brow={0.8} mouth="O" turn={0.2} armL={[120, 40]} armR={[120, 40]} />
					<Kid {...GIRL} x={760} y={G} look={-0.4} lookY={0.5} lid={0} brow={0.8} mouth="O" turn={-0.2} armL={[60, 120]} armR={[60, 120]} />
				</Corridor>
			);
		},
		over: (t) => <Big t={t} at={T(54)} text="БАССЕЙН" c="#9ad0ff" />,
	},
	/* 7: lady on the phone */
	{
		t0: T(56) - 0.2,
		cam: [560, 1180, 2.0],
		draw: (t) => {
			const P = {...LADY, x: 540, y: G} as KidProps;
			return (
				<Corridor t={t} front={<Water t={t} level={G - 230} />}>
					<Kid {...P} {...phoneUp(P, 1)} look={0.3} lid={0} brow={0.8} mouth={talk(t, 'lady') ?? 'X'} turn={0.2} headTilt={drift(t, 29, 4) + Math.sin(t * 9) * 3} armL={[130, 120]} handL="open" />
				</Corridor>
			);
		},
	},
	/* 8: they swim to class */
	{
		t0: T(66) - 0.1,
		cam: [700, 1250, 1.3],
		draw: (t) => {
			const lv = G - 230;
			return (
				<Corridor t={t} front={<g><Water t={t} level={lv} /><Splash t={t} at={T(74)} x={kf(t, [[T(66), 200], [E(74), 860]])} y={lv} /></g>}>
					{swim(GIRL, kf(t, [[T(66), 0], [E(74), 820]]), lv + 40, t)}
					{swim(KID3, kf(t, [[T(66), -300], [E(74), 600]]), lv + 40, t + 1)}
				</Corridor>
			);
		},
		over: (t) => <Big t={t} at={T(74)} text="ПРИПЛЫВАЮТ" c="#9ad0ff" />,
	},
	/* 9: chair, backpack, phone */
	{
		t0: T(75) - 0.2,
		cam: (lt) => (lt < 2.6 ? [460, 1250, 1.6] : lt < 4.0 ? [760, 1250, 1.6] : [980, 1200, 1.9]),
		draw: (t) => {
			const lv = G - 230;
			const cx = kf(t, [[T(75), 200], [T(82), 700]]);
			const F = {...KID3, x: 980, y: G} as KidProps;
			return (
				<Corridor t={t} front={<g><Water t={t} level={lv} /><FloatChair x={cx} lv={lv} t={t} P={PAL} k={1} /></g>}>
					<Kid {...GIRL} x={680} y={G} look={0} lookY={-0.6} lid={0} brow={0.8} mouth="O" turn={0} armL={[170, 10]} armR={[170, 10]} hold={undefined} />
					<g transform={`translate(680 ${G - 470 + bob(t, 1)})`}>
						<rect x={-70} y={-110} width={140} height={120} rx={26} fill="#e8a93a" stroke={OL} strokeWidth={5} />
						<rect x={-50} y={-60} width={100} height={50} rx={10} fill="#c8892a" stroke={OL} strokeWidth={4} />
					</g>
					<Kid {...F} {...phoneUp(F, 1)} look={-0.3} lid={0.1} brow={0.5} mouth="smile" turn={-0.2} />
				</Corridor>
			);
		},
		over: (t) => (
			<g>
				<Big t={t} at={T(85)} text="ДЛЯ ТИКТОКА" c="#fa625b" />
				{t > T(85) && <circle cx={960} cy={300} r={14} fill="#fa3a3a" opacity={Math.sin(t * 8) > 0 ? 1 : 0.2} />}
			</g>
		),
	},
	/* 10: math lesson in the water */
	{
		t0: T(91) - 0.2,
		cam: (lt) => (lt < 3.8 ? [540, 1200, 1.15] : lt < 6.7 ? [330, 1250, 2.0] : [800, 1250, 1.8]),
		draw: (t) => {
			const lv = G - 230;
			const P = {...TEACH, x: 300, y: G} as KidProps;
			return (
				<Classroom t={t} board="x² + 5 = 14" front={<g><Water t={t} level={lv} /><Floaty x={560} y={lv} t={t} kind="book" /><Floaty x={760} y={lv} t={t} k={1.5} kind="book" s={1.2} /><Floaty x={900} y={lv} t={t} k={3} kind="paper" /><Floaty x={420} y={lv} t={t} k={4} kind="duck" /></g>}>
					<Kid {...P} look={t > T(106) ? 0.8 : 0.4} lid={0.25} brow={t > T(106) ? 0.5 : -0.3} mouth={talk(t, 'teacher') ?? 'X'} turn={0.3} armR={t > T(99) && t < E(105) ? [100, 30] : [40, 80]} handR="point" headTilt={drift(t, 23, 2) + (t > T(99) && t < E(105) ? Math.sin(t * 6) * 3 : 0)} />
					<Kid {...KID3} x={820} y={G} look={-0.7} lid={0.05} brow={0.6} mouth={talk(t, 'kid') ?? 'X'} turn={-0.3} armR={t > T(106) ? [170, 10] : [30, 60]} handR="open" headTilt={t > T(106) ? -6 : 0} />
					<DeskS x={820} t={t} />
				</Classroom>
			);
		},
		over: (t) => <Big t={t} at={T(97)} text="МАТЕМАТИКА" c="#f2ece0" until={T(99)} />,
	},
	/* 11: the principal */
	{
		t0: T(114) - 0.15,
		cam: (lt) => (lt < 2.2 ? [880, 1250, 1.3] : lt < 6.7 ? [860, 1100, kf(lt, [[2.2, 1.8], [6.7, 2.4]])] : [860, 1150, 2.2]),
		draw: (t) => {
			const lv = G - 230;
			const door = ramp(t, T(116) - 0.2, T(116) + 0.2);
			const breath = t > T(125) && t < E(127) + 0.3 ? Math.sin(((t - T(125)) / (E(127) + 0.3 - T(125))) * Math.PI) : 0;
			const yell = t > T(128) && t < E(132);
			return (
				<Corridor t={t} front={<g><Water t={t} level={lv} rough={1 + hitAt(t, 900) * 2} /><Floaty x={kf(t, [[T(114), 500], [E(132), 700]])} y={lv} t={t} kind="duck" /><Splash t={t} at={T(116)} x={870} y={lv} k={1.3} /></g>}>
					<rect x={760} y={G - 600} width={220} height={600} fill="#2a2018" opacity={door} />
					<Kid {...DIR} x={870} y={G} look={yell ? 0 : Math.sin(t * 0.8) * 0.8} lookY={0.2} lid={yell ? 0 : 0.3} brow={yell ? -0.9 : -0.3} mouth={talk(t, 'dir') ?? 'X'} turn={yell ? 0 : 0.1} rootY={-breath * 14} lean={yell ? 6 : 0} armL={yell ? [100, 30] : [30, 40]} armR={yell ? [100, 30] : [30, 40]} handL={yell ? 'fist' : 'open'} handR={yell ? 'fist' : 'open'} headTilt={yell ? Math.sin(t * 14) * 4 : 0} />
				</Corridor>
			);
		},
		over: (t) => (
			<g>
				<Big t={t} at={T(117)} text="ДИРЕКТОР" c="#fa625b" until={T(118) + 0.8} />
				<Big t={t} at={T(125)} text="*вдох*" c="#f2ece0" until={E(127)} />
			</g>
		),
	},
	/* 12: outside + finale */
	{
		t0: T(133) - 0.2,
		cam: (lt) => (lt < 3.8 ? [540, 1150, kf(lt, [[0, 0.85], [3.8, 0.95]])] : [540, 1300, 1.5]),
		draw: (t, lt) =>
			lt < 3.8 ? (
				<Outside t={t} k={ramp(lt, 0, 2.5)} />
			) : (
				<Corridor t={t} front={<g><Water t={t} level={G - 230} /><Floaty x={260} y={G - 230} t={t} kind="duck" /></g>}>
					<Kid {...TEACH} x={300} y={G} look={0.6} lid={0.2} brow={-0.4} mouth="X" turn={0.3} armR={[80, 30]} handR="fist" />
					<g transform={`translate(${300 + 92} ${G - 520})`}>
						<rect x={-10} y={-6} width={30} height={16} rx={6} fill="#c8c8d0" stroke={OL} strokeWidth={3} />
					</g>
					<Kid {...HERO} x={620} y={G} look={-0.5} lid={0} brow={0.8} mouth="O" turn={-0.3} armL={[60, 110]} armR={[60, 110]} />
					<Kid {...PAL} x={840} y={G} look={-0.6} lid={0} brow={0.8} mouth="O" turn={-0.3} armL={[150, 30]} armR={[150, 30]} />
					{[620, 840].map((x) => (
						<g key={x} transform={`translate(${x} ${G - 335})`}>
							<ellipse cx={-26} cy={0} rx={24} ry={18} fill="#9ad0ff" stroke={OL} strokeWidth={5} opacity={0.85} />
							<ellipse cx={26} cy={0} rx={24} ry={18} fill="#9ad0ff" stroke={OL} strokeWidth={5} opacity={0.85} />
						</g>
					))}
				</Corridor>
			),
		over: (t) => (
			<g>
				<Big t={t} at={T(138)} text="АКВАПАРК" c="#9ad0ff" until={T(139)} />
				<Big t={t} at={T(144)} text="КОНТРОЛЬНАЯ" c="#fa625b" size={120} y={300} />
				<Big t={t} at={T(145)} text="ПО ПЛАВАНИЮ" c="#fa625b" size={110} y={430} />
			</g>
		),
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
		if (w === '—') return;
		cur.push({text: w, start: a, end: b});
		if (i === WORDS.length - 1 || /[.?!]$/.test(w) || (/,$/.test(w) && cur.length >= 3) || cur.length >= 4) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const HOT: Record<string, string> = {'КРАНЫ': '#9ad0ff', 'АКВАПАРК': '#9ad0ff', 'АКВАПАРК.': '#9ad0ff', 'БАССЕЙН.': '#9ad0ff', 'ПРИПЛЫВАЮТ.': '#9ad0ff', 'ТИКТОК.': '#fa625b', 'ДИРЕКТОР.': '#fa625b', 'КРАН?': '#fbd75e', 'ПЛАВАНИЮ!': '#fa625b', 'ИДЕЯ.': '#fbd75e', 'ПЛАВАЮТ?': '#9ad0ff'};
const Subs: React.FC<{t: number}> = ({t}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	if (t > ph[ph.length - 1].end + 0.5) return null;
	return <SoftSubs words={ph.map((w) => ({...w, text: w.text.toUpperCase()}))} t={t} y={1408} hot={HOT} strong />;
};

export const School1: React.FC = () => {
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
			<Audio src={staticFile('school/soundtrack1.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 14} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				<Air t={t} tint="#ffffff" />
				<Grade k={0.6} />
				{shot.over?.(t, lt)}
				<CutFlash t={t} at={shot.t0} />
			</svg>
			<Subs t={t} />
		</AbsoluteFill>
	);
};
void Dust;
void HPhone;
