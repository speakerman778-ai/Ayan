import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid as KidBase, KidProps, OL, Outfit, kf} from '../antarctica/KidRig';
import {KidSide} from '../antarctica/KidSide';
import {Air, Dust} from '../gamer/Gamer1';
import {Dog} from '../real/Film2';
import {PoliceCar} from '../okno/Places';
import {HoldBack, HoldHand, SW, SH} from '../okno/Phone';
import {GRANNY, ADULT} from '../motiv/Sets';
import tl from './timeline1.json';

/* «Колесо ночи», серия 1 «Заброшка» */
export const KOLESO1_SECONDS = tl.total;
const TOTAL = tl.total;
type Wd3 = [string, number, number];
const WORDS = (tl.segs[0].words as unknown) as Wd3[];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
const pop = (t: number, a: number) => (t < a ? 0 : 1 + 0.25 * Math.exp(-(t - a) * 9) * Math.cos((t - a) * 20));
const G = 1560;

/* ---------- physics ---------- */
const IMPACTS: [number, number, number][] = [
	[7.96, 0.25, 540], [9.18, 0.25, 540], [12.62, 0.3, 540], [14.1, 0.3, 540], [30.22, 0.2, 900], [37.8, 0.5, 600], [39.36, 0.6, 600], [41.1, 0.6, 640],
	[47.5, 1.0, 560], [47.9, 0.5, 560], [51.32, 0.6, 540], [53.06, 0.5, 540], [56.6, 0.9, 540], [61.36, 0.4, 540], [67.42, 0.3, 540], [74.5, 0.2, 540], [78.42, 0.4, 540],
];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);
const hitAt = (t: number, x: number, r = 400) => IMPACTS.reduce((a, [t0, k, ix]) => a + (Math.abs(ix - x) < r ? k * damp(t, t0, 22, 5) : 0), 0);
const CLOCK = {t: 0};
const Kid: React.FC<KidProps & {still?: boolean}> = ({still, ...p}) => {
	const t = CLOCK.t;
	const sd = (p.seed ?? 1) * 1.7;
	const fl = still ? 0 : hitAt(t, p.x);
	const live = (a: [number, number] | undefined, ph: number): [number, number] | undefined => {
		const v = a ?? [8, 14];
		if (v[0] > 40 || v[1] > 60) return [v[0] + Math.sin(t * 1.7 + sd + ph) * 3, v[1]];
		return [v[0] + 5 + Math.sin(t * 1.9 + sd + ph) * 6, v[1] + 10 + Math.sin(t * 1.4 + sd + ph) * 10];
	};
	return <KidBase {...p} lean={(p.lean ?? 0) + (still ? 0 : Math.sin(t * 1.25 + sd) * 1.5 + fl * 3)} headTilt={(p.headTilt ?? 0) + fl * 4} rootY={(p.rootY ?? 0) + Math.abs(fl) * 4} armL={live(p.armL, 0)} armR={live(p.armR, 1.3)} />;
};
const walkSide = (lt: number, cyc = 1.1) => (lt * Math.PI * 2) / cyc;

/* ---------- cast ---------- */
const HOODIE: Outfit = {kind: 'hoodie', top: '#c4562e', topSh: '#9e4322', pants: '#3a3e4a', pantsSh: '#2c303a', shoe: '#e8e4dc', shoeSh: '#bdb8ae', hair: '#33241a', hairHi: '#5a4636'};
const MASK_O: Outfit = {kind: 'jacket', accent: '#2a2a22', accent2: '#8a7a4a', top: '#4e5a3a', topSh: '#3c4630', pants: '#2e3228', pantsSh: '#22261e', shoe: '#2a2620', shoeSh: '#1c1a16', hair: '#2a201a', hairHi: '#3a2e26'};
const CUT_O: Outfit = {kind: 'jacket', accent: '#e0a030', accent2: '#e0a030', top: '#2e4a6a', topSh: '#223a54', pants: '#3a3a40', pantsSh: '#2a2a30', shoe: '#3a2a20', shoeSh: '#2a1e16', hair: '#6a4a2a', hairHi: '#8a6a44'};
const BOSS_O: Outfit = {kind: 'sweater', top: '#5a4a3a', topSh: '#463a2c', pants: '#2a2c34', pantsSh: '#1e2026', shoe: '#2a2620', shoeSh: '#1c1a16', hair: '#8a8a88', hairHi: '#b0b0ae'};
const MOM_O: Outfit = {kind: 'dress', top: '#c86a8a', topSh: '#a8506e', pants: '#c86a8a', pantsSh: '#a8506e', shoe: '#e8d8c8', shoeSh: '#c8b8a8', hair: '#5a3424', hairHi: '#7a4c36'};
const tema = (p: Partial<KidProps>): KidProps => ({id: 'tema', x: 540, y: G, s: 0.5, outfit: HOODIE, seed: 1, ...p} as KidProps);
const zina = (p: Partial<KidProps>): KidProps => ({id: 'zina', x: 540, y: G, s: 0.44, outfit: GRANNY, female: true, old: true, hairdo: 'bun', seed: 3, ...p} as KidProps);
const maskM = (p: Partial<KidProps>): KidProps => ({id: 'mask', x: 540, y: G, s: 0.56, outfit: MASK_O, adult: true, seed: 5, ...p} as KidProps);
const cutM = (p: Partial<KidProps>): KidProps => ({id: 'cut', x: 540, y: G, s: 0.55, outfit: CUT_O, adult: true, seed: 7, brow: 0.6, ...p} as KidProps);
const boss = (p: Partial<KidProps>): KidProps => ({id: 'boss', x: 540, y: G, s: 0.66, outfit: BOSS_O, old: true, adult: true, headShape: 'jaw', seed: 9, brow: 0.7, lid: 0.35, ...p} as KidProps);
const mom = (p: Partial<KidProps>): KidProps => ({id: 'mom', x: 540, y: G, s: 0.5, outfit: MOM_O, female: true, bigEyes: true, hairdo: 'bun', seed: 11, ...p} as KidProps);

/* ---------- props (Kid units, held at wrist) ---------- */
const GasMask: React.FC<{x: number; y: number; s: number; off?: number}> = ({x, y, s, off = 0}) => (
	<g transform={`translate(${x + off * 260 * s} ${y - off * 300 * s}) scale(${s}) rotate(${off * 60} 0 -834)`}>
		<path d="M -132 -860 C -140 -990 -70 -1000 0 -1000 C 70 -1000 140 -990 132 -860 C 132 -760 90 -690 0 -690 C -90 -690 -132 -760 -132 -860 Z" fill="#3e463e" stroke={OL} strokeWidth={7} />
		<path d="M -100 -950 Q 0 -985 100 -950" stroke="#59625a" strokeWidth={10} fill="none" strokeLinecap="round" />
		{[-1, 1].map((sd) => (
			<g key={sd}>
				<circle cx={sd * 52} cy={-835} r={42} fill="#2a2e2a" stroke={OL} strokeWidth={7} />
				<circle cx={sd * 52} cy={-835} r={30} fill="#9ab8b0" opacity={0.85} />
				<path d={`M ${sd * 52 - 14} ${-850} q 10 -8 20 -2`} stroke="#e8f4f0" strokeWidth={6} fill="none" strokeLinecap="round" />
			</g>
		))}
		<rect x={-34} y={-760} width={68} height={64} rx={12} fill="#6a6a60" stroke={OL} strokeWidth={7} />
		{[0, 1, 2].map((k) => (
			<line key={k} x1={-24} x2={24} y1={-746 + k * 16} y2={-746 + k * 16} stroke={OL} strokeWidth={4} opacity={0.5} />
		))}
	</g>
);
const Crowbar: React.FC = () => (
	<g>
		<path d="M 0 40 L 0 -230 Q 0 -262 -30 -262" fill="none" stroke={OL} strokeWidth={28} strokeLinecap="round" />
		<path d="M 0 40 L 0 -230 Q 0 -262 -30 -262" fill="none" stroke="#8a2a22" strokeWidth={16} strokeLinecap="round" />
		<path d="M -6 -200 L -6 -60" stroke="#c8584a" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
	</g>
);
const Cutters: React.FC<{open?: number}> = ({open = 0}) => (
	<g>
		{[-1, 1].map((sd) => (
			<g key={sd} transform={`rotate(${sd * (4 + open * 10)} 0 -120)`}>
				<path d={`M ${sd * 6} 30 L ${sd * 8} -120`} stroke={OL} strokeWidth={26} strokeLinecap="round" />
				<path d={`M ${sd * 6} 30 L ${sd * 8} -120`} stroke="#d8402e" strokeWidth={14} strokeLinecap="round" />
				<path d={`M ${sd * 8} -120 L ${sd * 14} -200 L ${sd * 2} -210 Z`} fill="#8a8a90" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			</g>
		))}
		<circle cx={0} cy={-122} r={9} fill="#5a5a60" stroke={OL} strokeWidth={4} />
	</g>
);
const Slipper: React.FC = () => (
	<g transform="rotate(-20)">
		<path d="M -20 30 C -40 -40 -20 -140 20 -150 C 60 -150 70 -60 50 30 C 40 60 -10 60 -20 30 Z" fill="#d86a8a" stroke={OL} strokeWidth={7} />
		<path d="M -26 -30 Q 15 -70 60 -30 L 56 0 Q 15 -40 -24 0 Z" fill="#f0a8c0" stroke={OL} strokeWidth={5} />
	</g>
);
const Torch: React.FC<{beam?: number}> = ({beam = 1}) => (
	<g>
		{beam > 0 && <path d="M 0 -70 L -260 -1100 L 260 -1100 Z" fill="#fff4c8" opacity={0.18 * beam} />}
		<rect x={-20} y={-80} width={40} height={130} rx={10} fill="#3a3a40" stroke={OL} strokeWidth={6} />
		<rect x={-28} y={-100} width={56} height={30} rx={8} fill="#5a5a62" stroke={OL} strokeWidth={6} />
		<ellipse cx={0} cy={-98} rx={20} ry={6} fill="#fff8d8" />
	</g>
);
const PhoneH: React.FC<{live?: boolean}> = ({live}) => (
	<g transform="translate(0 -40)">
		<rect x={-36} y={-66} width={72} height={128} rx={14} fill="#1c1a1e" stroke={OL} strokeWidth={6} />
		<rect x={-28} y={-56} width={56} height={108} rx={8} fill="#9cc8f0" />
		{live && <rect x={-24} y={-50} width={30} height={14} rx={4} fill="#e03a3a" />}
	</g>
);
const Keys: React.FC<{t: number}> = ({t}) => (
	<g transform={`rotate(${Math.sin(t * 6) * 10})`}>
		<circle cx={0} cy={20} r={24} fill="none" stroke="#c8b060" strokeWidth={8} />
		{[-30, 0, 30].map((a, k) => (
			<g key={k} transform={`translate(0 44) rotate(${a})`}>
				<rect x={-6} y={0} width={12} height={60} fill="#d8c070" stroke={OL} strokeWidth={4} />
				<rect x={-12} y={46} width={18} height={10} fill="#d8c070" stroke={OL} strokeWidth={3} />
			</g>
		))}
	</g>
);
const Boom: React.FC<{t: number; at: number; text: string; x: number; y: number; c?: string; rot?: number; size?: number}> = ({t, at, text, x, y, c = '#f2d060', rot = -8, size = 110}) => {
	if (t < at || t > at + 1.4) return null;
	const k = pop(t, at);
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} opacity={ramp(t, at + 1.1, at + 1.4) > 0 ? 1 - ramp(t, at + 1.1, at + 1.4) : 1}>
			<rect x={-size * 1.6} y={-size * 0.7} width={size * 3.2} height={size * 1.2} rx={14} fill={c} stroke={OL} strokeWidth={8} />
			<text x={0} y={size * 0.25} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill="#1c140e">
				{text}
			</text>
		</g>
	);
};

/* ---------- sets ---------- */
const Lamp: React.FC<{x: number; y: number; t: number; on: number; flick?: boolean}> = ({x, y, t, on, flick}) => {
	const f = flick ? (Math.sin(t * 31) + Math.sin(t * 7.7) > -0.9 ? 1 : 0.2) : 1;
	const a = on * f;
	return (
		<g>
			<line x1={x - 60} y1={y - 80} x2={x - 60} y2={y} stroke="#2a2a2a" strokeWidth={4} />
			<line x1={x + 60} y1={y - 80} x2={x + 60} y2={y} stroke="#2a2a2a" strokeWidth={4} />
			<rect x={x - 90} y={y} width={180} height={22} rx={8} fill={a > 0.5 ? '#f8f0c8' : '#6a6a60'} stroke={OL} strokeWidth={5} />
			<path d={`M ${x - 90} ${y + 20} L ${x - 330} ${G + 40} L ${x + 330} ${G + 40} L ${x + 90} ${y + 20} Z`} fill="#f8f0c8" opacity={0.12 * a} />
		</g>
	);
};
const Door: React.FC<{x: number; open?: number; num?: string}> = ({x, open = 0, num}) => (
	<g>
		<rect x={x - 80} y={G - 600} width={160} height={600} fill="#141410" stroke={OL} strokeWidth={6} />
		<g transform={`translate(${x - 80} 0) scale(${1 - open * 0.7} 1)`}>
			<rect x={0} y={G - 600} width={160} height={600} fill="#7a8a7a" stroke={OL} strokeWidth={6} />
			<rect x={30} y={G - 540} width={100} height={110} fill="#2a3230" stroke={OL} strokeWidth={5} />
			<line x1={30} y1={G - 485} x2={130} y2={G - 485} stroke={OL} strokeWidth={4} />
			<circle cx={136} cy={G - 300} r={10} fill="#b0a070" stroke={OL} strokeWidth={4} />
			<path d={`M 20 ${G - 200} l 40 30 l 30 -20`} stroke="#5a6a5a" strokeWidth={6} fill="none" />
		</g>
		{num && (
			<text x={x} y={G - 620} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#c8c0a8">
				{num}
			</text>
		)}
	</g>
);
const Tiles: React.FC<{x0: number; x1: number}> = ({x0, x1}) => {
	const n = Math.ceil((x1 - x0) / 80);
	return (
		<g>
			<rect x={x0} y={G} width={x1 - x0} height={500} fill="#8a8e88" />
			{Array.from({length: n}).map((_, i) =>
				[0, 1, 2, 3, 4].map((r) => ((i + r) % 2 ? <rect key={i + '-' + r} x={x0 + i * 80 + r * 26} y={G + r * 70} width={80} height={70} fill="#5e625e" /> : null)),
			)}
			<line x1={x0} y1={G} x2={x1} y2={G} stroke={OL} strokeWidth={6} />
		</g>
	);
};
const Hall: React.FC<{t: number; dark?: number; children?: React.ReactNode; front?: React.ReactNode; flick?: boolean}> = ({t, dark = 0, children, front, flick}) => (
	<g>
		<rect x={-800} y={0} width={3600} height={G} fill="#a8a490" />
		<rect x={-800} y={0} width={3600} height={720} fill="#4a4a42" />
		<rect x={-800} y={G - 560} width={3600} height={560} fill="#3e5a4e" />
		<line x1={-800} y1={G - 560} x2={2800} y2={G - 560} stroke={OL} strokeWidth={6} />
		{[-300, 380, 1150, 1900, 2500].map((x, k) => (
			<g key={x} opacity={0.6}>
				<path d={`M ${x} ${G - 560} q 40 -120 10 -260 q 70 60 60 260 Z`} fill="#c8c4b0" />
				<ellipse cx={x + 160} cy={G - 820 + k * 20} rx={60} ry={30} fill="#7a7660" opacity={0.6} />
			</g>
		))}
		{[0, 760, 1520, 2280].map((x, k) => (
			<Door key={x} x={x - 220} num={String(12 + k)} open={k === 1 ? 0.6 : 0} />
		))}
		{[-200, 560, 1320, 2080].map((x) => (
			<Lamp key={x} x={x} y={740} t={t} on={1 - dark} flick={flick && x === 560} />
		))}
		<Tiles x0={-800} x1={2800} />
		{/* gurney */}
		<g transform={`translate(1700 ${G})`}>
			<rect x={-180} y={-230} width={360} height={40} rx={10} fill="#d8d4c8" stroke={OL} strokeWidth={6} />
			<path d="M -150 -150 q 120 -30 240 10" stroke="#8a2a22" strokeWidth={10} fill="none" opacity={0.6} />
			<rect x={-170} y={-190} width={14} height={160} fill="#7a7a80" stroke={OL} strokeWidth={4} />
			<rect x={156} y={-190} width={14} height={160} fill="#7a7a80" stroke={OL} strokeWidth={4} />
			<circle cx={-163} cy={-20} r={18} fill="#2a2a2a" stroke={OL} strokeWidth={4} />
			<circle cx={163} cy={-20} r={18} fill="#2a2a2a" stroke={OL} strokeWidth={4} />
		</g>
		{[[200, 30], [900, 80], [1400, 40], [2200, 70]].map(([x, y], k) => (
			<rect key={k} x={x} y={G + y} width={60} height={40} fill="#e8e0c8" transform={`rotate(${k * 23} ${x} ${G + y})`} stroke={OL} strokeWidth={3} />
		))}
		{children}
		{dark > 0 && <rect x={-800} y={0} width={3600} height={2400} fill="#05060a" opacity={dark * 0.85} />}
		{front}
	</g>
);
const Outside: React.FC<{t: number; day?: number; children?: React.ReactNode}> = ({t, day = 0, children}) => (
	<g>
		<rect x={-600} y={0} width={2400} height={G} fill={day ? '#a8c0d0' : '#141a30'} />
		{!day && Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 97) % 1800 - 300} cy={(i * 53) % 600 + 60} r={2 + (i % 3)} fill="#f8f0d8" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />)}
		{!day && <circle cx={880} cy={260} r={70} fill="#f0e8c8" />}
		{!day && <circle cx={850} cy={240} r={66} fill="#141a30" />}
		<rect x={-80} y={480} width={1240} height={G - 480} fill={day ? '#a89a84' : '#4a4640'} stroke={OL} strokeWidth={7} />
		<rect x={-80} y={440} width={1240} height={60} fill={day ? '#8a7a68' : '#3a3632'} stroke={OL} strokeWidth={6} />
		{[0, 1, 2].map((f) =>
			[0, 1, 2, 3, 4].map((c) => {
				const lit = !day && f === 1 && c === 3 ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
				return (
					<g key={f + '-' + c}>
						<rect x={10 + c * 220} y={560 + f * 260} width={120} height={160} fill={lit > 0.5 ? '#c8b070' : '#1a1c22'} stroke={OL} strokeWidth={5} />
						<line x1={70 + c * 220} y1={560 + f * 260} x2={70 + c * 220} y2={720 + f * 260} stroke={OL} strokeWidth={4} />
						{(f + c) % 3 === 0 && <path d={`M ${20 + c * 220} ${580 + f * 260} l 50 60 l -30 40`} stroke="#8a8a90" strokeWidth={4} fill="none" />}
					</g>
				);
			}),
		)}
		<rect x={250} y={500} width={580} height={70} rx={8} fill="#d8d0b8" stroke={OL} strokeWidth={6} />
		<text x={540} y={550} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#3a2a22">
			БОЛЬНИЦА №7
		</text>
		<rect x={420} y={G - 420} width={240} height={420} fill="#2a1e16" stroke={OL} strokeWidth={7} />
		<line x1={540} y1={G - 420} x2={540} y2={G} stroke={OL} strokeWidth={5} />
		{[[-20, 1200], [960, 1100], [1100, 1300]].map(([x, y], k) => (
			<path key={k} d={`M ${x} ${G} C ${x + 20} ${y} ${x + 80} ${y - 60} ${x + 60} ${y + 200}`} stroke="#3a5a3a" strokeWidth={14} fill="none" opacity={0.8} />
		))}
		<rect x={-600} y={G} width={2400} height={400} fill={day ? '#6a7a5a' : '#2a3026'} />
		<path d={`M 380 ${G} L 280 1920 L 800 1920 L 700 ${G} Z`} fill={day ? '#9a948a' : '#3a3a3a'} />
		{Array.from({length: 18}).map((_, i) => (
			<path key={i} d={`M ${i * 70 - 100} ${G + 8} l 12 -40 l 12 40 l 12 -30 l 10 30`} fill={day ? '#7a9a5a' : '#3a4a32'} stroke={OL} strokeWidth={3} transform={`rotate(${Math.sin(t * 2 + i) * 3} ${i * 70 - 90} ${G})`} />
		))}
		{[-200, 1180].map((x) => (
			<g key={x}>
				{Array.from({length: 6}).map((_, k) => (
					<rect key={k} x={x + k * 30} y={G - 300} width={10} height={300} fill="#3a3a40" stroke={OL} strokeWidth={3} />
				))}
				<rect x={x} y={G - 300} width={180} height={12} fill="#3a3a40" stroke={OL} strokeWidth={3} />
			</g>
		))}
		{children}
	</g>
);
const Shower: React.FC<{t: number; water: number; curtain: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, water, curtain, children, front}) => (
	<g>
		<rect x={-600} y={0} width={2400} height={G} fill="#8a9a98" />
		{Array.from({length: 30}).map((_, i) => (
			<line key={'v' + i} x1={-600 + i * 80} y1={300} x2={-600 + i * 80} y2={G} stroke="#6a7a78" strokeWidth={3} />
		))}
		{Array.from({length: 16}).map((_, i) => (
			<line key={'h' + i} x1={-600} y1={300 + i * 80} x2={1800} y2={300 + i * 80} stroke="#6a7a78" strokeWidth={3} />
		))}
		<rect x={-600} y={0} width={2400} height={300} fill="#3a4240" />
		{[160, 900].map((x) => (
			<g key={x}>
				<path d={`M ${x} 300 L ${x} 520 L ${x + 80} 520`} stroke="#9a9a9a" strokeWidth={14} fill="none" />
				<path d={`M ${x + 60} 510 L ${x + 120} 510 L ${x + 110} 540 L ${x + 70} 540 Z`} fill="#b0b0b0" stroke={OL} strokeWidth={5} />
				<circle cx={x} cy={900} r={18} fill="#c0c0c0" stroke={OL} strokeWidth={5} />
			</g>
		))}
		{water > 0 &&
			Array.from({length: 14}).map((_, i) => {
				const y = 560 + ((t * 1400 + i * 97) % 1000);
				return <line key={i} x1={985 + (i % 5) * 9} y1={y} x2={987 + (i % 5) * 9} y2={y + 50} stroke="#d8f0f8" strokeWidth={5} opacity={0.7 * water} />;
			})}
		{water > 0 && <ellipse cx={1010} cy={G + 10} rx={140 * water} ry={18} fill="#c8e0e8" opacity={0.5} />}
		<Tiles x0={-600} x1={1800} />
		{children}
		<line x1={600} y1={470} x2={1300} y2={470} stroke="#a0a0a0" strokeWidth={12} />
		<g transform={`translate(${600 + curtain * 520} 0) scale(${1 - curtain * 0.7} 1)`}>
			<path d={`M 0 470 ${Array.from({length: 8}).map((_, i) => `Q ${i * 88 + 44} ${490 + Math.sin(t * 2 + i) * 6} ${(i + 1) * 88} 470`).join(' ')} L 704 ${G - 30} L 0 ${G - 30} Z`} fill="#c8d0a8" opacity={0.86} stroke={OL} strokeWidth={6} />
			{Array.from({length: 7}).map((_, i) => (
				<line key={i} x1={(i + 1) * 88} y1={480} x2={(i + 1) * 88 + Math.sin(t + i) * 8} y2={G - 40} stroke="#a0a888" strokeWidth={5} />
			))}
		</g>
		{front}
	</g>
);
const BarsHall: React.FC<{t: number; gate: number; dark?: number; children?: React.ReactNode; behind?: React.ReactNode}> = ({t, gate, dark = 0, children, behind}) => (
	<g>
		<rect x={-600} y={0} width={2400} height={G} fill="#7a7a6a" />
		<rect x={-600} y={G - 500} width={2400} height={500} fill="#2e4a46" />
		{[60, 760].map((x) => (
			<g key={x}>
				<rect x={x} y={300} width={260} height={420} fill="#1a1c24" stroke={OL} strokeWidth={6} />
				{[0, 1, 2, 3].map((k) => (
					<rect key={k} x={x + 20 + k * 64} y={300} width={12} height={420} fill="#4a4a50" />
				))}
			</g>
		))}
		<rect x={340} y={180} width={400} height={70} rx={8} fill="#c8c0a8" stroke={OL} strokeWidth={5} />
		<text x={540} y={230} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#3a2a22">
			ОБЩИЙ ЗАЛ
		</text>
		{[200, 880].map((x) => (
			<g key={x} transform={`rotate(${Math.sin(t * 1.3 + x) * 4} ${x} 0)`}>
				{Array.from({length: 10}).map((_, k) => (
					<ellipse key={k} cx={x} cy={20 + k * 34} rx={10} ry={18} fill="none" stroke="#5a5a60" strokeWidth={6} />
				))}
				<path d={`M ${x} 360 q 0 40 30 40`} stroke="#5a5a60" strokeWidth={8} fill="none" />
			</g>
		))}
		<Tiles x0={-600} x1={1800} />
		{behind}
		{/* gate: bars slide in from the left */}
		<g transform={`translate(${(gate - 1) * 1300} 0)`}>
			<rect x={-140} y={G - 820} width={1360} height={24} fill="#4a4a52" stroke={OL} strokeWidth={5} />
			<rect x={-140} y={G - 420} width={1360} height={18} fill="#4a4a52" stroke={OL} strokeWidth={4} />
			{Array.from({length: 18}).map((_, k) => (
				<rect key={k} x={-120 + k * 76} y={G - 820} width={16} height={820} fill="#5a5a62" stroke={OL} strokeWidth={4} />
			))}
			<rect x={540} y={G - 480} width={70} height={90} rx={8} fill="#8a7a4a" stroke={OL} strokeWidth={5} />
		</g>
		{children}
		{dark > 0 && <rect x={-600} y={0} width={2400} height={2400} fill="#05060a" opacity={dark * 0.8} />}
	</g>
);
const Bedroom: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
	<g>
		<rect x={-400} y={0} width={1900} height={1920} fill="#1c1e2e" />
		<rect x={640} y={240} width={300} height={380} fill="#2a3458" stroke={OL} strokeWidth={8} />
		<line x1={790} y1={240} x2={790} y2={620} stroke={OL} strokeWidth={6} />
		<circle cx={860} cy={330} r={30} fill="#d8d4b8" />
		<path d={`M 640 240 q -40 200 -10 380 L 600 620 L 600 240 Z`} fill="#4a3a5a" stroke={OL} strokeWidth={5} />
		{[[120, 520], [260, 600]].map(([x, y], k) => (
			<rect key={k} x={x} y={y} width={140} height={100} fill="#3a2e44" stroke={OL} strokeWidth={4} transform={`rotate(${k ? 4 : -3} ${x} ${y})`} />
		))}
		{children}
		<rect x={-200} y={1300} width={1500} height={700} fill="#4a5a8a" stroke={OL} strokeWidth={8} />
		<path d={`M -200 1300 Q 300 ${1230 + Math.sin(t * 1.4) * 6} 700 1290 T 1300 1300`} fill="#5a6a9a" stroke={OL} strokeWidth={7} />
	</g>
);

/* ---------- wheel + cards ---------- */
const BLUE = '#3a7ad8';
const RED = '#d83a3a';
const Wheel: React.FC<{cx: number; cy: number; r: number; c: string; labels: string[]; ang: number}> = ({cx, cy, r, c, labels, ang}) => {
	const n = labels.length;
	return (
		<g>
			<circle cx={cx} cy={cy} r={r + 26} fill="#1a1612" stroke={c} strokeWidth={10} />
			<g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
				{labels.map((l, i) => {
					const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 - Math.PI / n;
					const a1 = a0 + (Math.PI * 2) / n;
					const am = (a0 + a1) / 2;
					return (
						<g key={i}>
							<path d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill={i % 2 ? c : '#2a2622'} stroke={OL} strokeWidth={5} opacity={i % 2 ? 0.85 : 1} />
							<text x={0} y={0} transform={`rotate(${(am * 180) / Math.PI}) translate(${r * 0.58} 12)`} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={r * 0.13} fill="#f2ece0">
								{l}
							</text>
						</g>
					);
				})}
				<circle r={r * 0.16} fill="#f2ece0" stroke={OL} strokeWidth={6} />
			</g>
			<path d={`M ${cx - 30} ${cy - r - 40} L ${cx + 30} ${cy - r - 40} L ${cx} ${cy - r + 20} Z`} fill="#f2d060" stroke={OL} strokeWidth={6} />
		</g>
	);
};
// spin so that sector `idx` ends under the pointer at time b
const spin = (t: number, a: number, b: number, idx: number, n: number, turns = 4) => {
	const end = -(idx / n) * 360 + 360 * turns;
	if (t < a) return 0;
	if (t > b) return end;
	const u = (t - a) / (b - a);
	return end * (1 - Math.pow(1 - u, 3));
};
let PORT = 0;
const Portrait: React.FC<{x: number; y: number; r: number; who: (p: Partial<KidProps>) => KidProps; extra?: Partial<KidProps>; mask?: boolean; dog?: boolean; hidden?: boolean; c: string; t: number}> = ({x, y, r, who, extra, mask, dog, hidden, c, t}) => {
	const id = 'pt' + PORT++;
	const s = r / 175;
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<circle cx={x} cy={y} r={r} />
				</clipPath>
			</defs>
			<circle cx={x} cy={y} r={r} fill={hidden ? '#141210' : '#2a2622'} />
			<g clipPath={`url(#${id})`}>
				{hidden ? (
					<text x={x} y={y + r * 0.35} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={r * 1.1} fill={c}>
						?
					</text>
				) : dog ? (
					<Dog x={x + r * 0.2} y={y + r * 0.9} s={s * 2.2} t={t} sit />
				) : (
					<>
						<Kid {...who({id: id + 'k', x, y: y + 834 * s * 1.0 + r * 0.25, s, ...extra})} still />
						{mask && <GasMask x={x} y={y + 834 * s + r * 0.25} s={s} />}
					</>
				)}
			</g>
			<circle cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={10} />
			{hidden && (
				<g transform={`translate(${x + r * 0.55} ${y + r * 0.55})`}>
					<rect x={-28} y={-10} width={56} height={44} rx={8} fill="#c8a040" stroke={OL} strokeWidth={5} />
					<path d="M -16 -10 v -14 a 16 16 0 0 1 32 0 v 14" stroke="#c8a040" strokeWidth={8} fill="none" />
				</g>
			)}
		</g>
	);
};
const Plate: React.FC<{x: number; y: number; text: string; c: string; k: number; size?: number}> = ({x, y, text, c, k, size = 56}) =>
	k > 0 ? (
		<g transform={`translate(${x} ${y}) scale(${k})`}>
			<rect x={-text.length * size * 0.32 - 30} y={-size * 0.8} width={text.length * size * 0.64 + 60} height={size * 1.2} rx={14} fill="#141210" stroke={c} strokeWidth={6} />
			<text x={0} y={size * 0.12} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill="#f2ece0">
				{text}
			</text>
		</g>
	) : null;
const BigName: React.FC<{t: number; at: number; text: string; c: string; y?: number; until?: number; size?: number}> = ({t, at, text, c, y = 330, until = 1e9, size = 130}) => {
	if (t < at || t > until) return null;
	return (
		<g transform={`translate(540 ${y}) scale(${pop(t, at)})`}>
			<text x={6} y={8} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill="#000" opacity={0.6}>
				{text}
			</text>
			<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill={c} stroke="#1c140e" strokeWidth={4}>
				{text}
			</text>
		</g>
	);
};
const BLUE_L = ['БАБА ЗИНА', 'ОХРАНА', 'РЕКС', 'ДЕД', '?', 'СОСЕД'];
const RED_L = ['ПРОТИВОГАЗ', 'ДИКИЙ ПЁС', 'КУСАЧКИ', 'БОМЖ', '?', 'ТЕНЬ'];

/* ---------- phone POV ---------- */
const PhonePOV: React.FC<{t: number; k?: number; tilt?: number; children: React.ReactNode}> = ({t, k = 1, tilt = 0, children}) => (
	<g>
		<HoldBack x={540} y={980 + Math.sin(t * 1.3) * 6} k={k} tilt={tilt} sleeve={HOODIE.top} sleeveSh={HOODIE.topSh} />
		<g transform={`translate(540 ${980 + Math.sin(t * 1.3) * 6}) rotate(${tilt}) scale(${k})`}>
			<rect x={-SW / 2 - 26} y={-SH / 2 - 30} width={SW + 52} height={SH + 60} rx={66} fill="#1c1a1e" stroke={OL} strokeWidth={8} />
			<defs>
				<clipPath id="kpov">
					<rect x={-SW / 2} y={-SH / 2} width={SW} height={SH} rx={44} />
				</clipPath>
			</defs>
			<g clipPath="url(#kpov)">
				<g transform={`translate(${-SW / 2} ${-SH / 2})`}>{children}</g>
			</g>
			<rect x={-60} y={-SH / 2 + 10} width={120} height={30} rx={15} fill="#0c0b10" />
		</g>
		<HoldHand x={540} y={980 + Math.sin(t * 1.3) * 6} k={k} tilt={tilt} />
	</g>
);
const T = (s: string, x: number, y: number, size: number, c = '#f2ece0', anchor: 'middle' | 'start' = 'middle') => (
	<text x={x} y={y} textAnchor={anchor} fontFamily={COND} fontWeight={700} fontSize={size} fill={c}>
		{s}
	</text>
);

/* ---------- shots ---------- */
type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; air?: boolean};
const SHOTS: Shot[] = [
	/* 0: hook — both wheels spin */
	{
		t0: 0,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={960} fill="#0e1a34" />
				<rect x={0} y={960} width={1080} height={960} fill="#2a0e10" />
				<Wheel cx={540} cy={560} r={300} c={BLUE} labels={BLUE_L} ang={t * 520} />
				<Wheel cx={540} cy={1420} r={300} c={RED} labels={RED_L} ang={-t * 470} />
				<rect x={0} y={950} width={1080} height={20} fill="#f2ece0" opacity={0.8} />
				<circle cx={540} cy={960} r={64} fill="#141210" stroke="#f2ece0" strokeWidth={8} />
				{T('VS', 540, 984, 60)}
			</g>
		),
		over: (t) => (
			<g>
				<BigName t={t} at={0.1} text="СПАСИТЕЛИ" c="#8ab8ff" y={180} size={96} />
				<BigName t={t} at={0.1} text="УГРОЗЫ" c="#ff7a6a" y={1860} size={96} />
			</g>
		),
	},
	/* 1: blue wheel picks */
	{
		t0: 5.3,
		cam: [540, 960, 1],
		draw: (t, lt) => {
			const ang = lt < 2.6 ? spin(t, 5.3, 7.9, 0, 6) : lt < 3.9 ? spin(t, 7.9, 9.1, 2, 6, 2) + 0 : spin(9.2, 7.9, 9.1, 2, 6, 2);
			return (
				<g>
					<rect x={0} y={0} width={1080} height={1920} fill="#0e1a34" />
					{Array.from({length: 12}).map((_, i) => (
						<circle key={i} cx={(i * 211) % 1080} cy={(i * 157) % 1920} r={3} fill="#8ab8ff" opacity={0.3 + 0.3 * Math.sin(t * 3 + i)} />
					))}
					<Wheel cx={540} cy={1260} r={360} c={BLUE} labels={BLUE_L} ang={ang} />
					<Portrait x={300} y={560} r={190} who={zina} extra={{mouth: 'smile', look: 0.3, hold: <Slipper />, armR: [60, 40]}} c={BLUE} t={t} />
					{t > 7.96 && <Plate x={300} y={810} text="БАБА ЗИНА" c={BLUE} k={pop(t, 7.96)} size={50} />}
					{t > 9.18 ? <Portrait x={780} y={560} r={190} who={zina} dog c={BLUE} t={t} /> : <Portrait x={780} y={560} r={190} who={zina} hidden c={BLUE} t={t} />}
					{t > 9.18 && <Plate x={780} y={810} text="РЕКС" c={BLUE} k={pop(t, 9.18)} size={50} />}
					{t < 7.96 && <rect x={110} y={370} width={380} height={380} rx={190} fill="#0e1a34" opacity={0.85} />}
				</g>
			);
		},
		over: (t) => <BigName t={t} at={5.4} text="СИНЕЕ КОЛЕСО" c="#8ab8ff" y={200} size={100} />,
	},
	/* 2: red wheel picks */
	{
		t0: 10.5,
		cam: [540, 960, 1],
		draw: (t, lt) => {
			const ang = lt < 2.1 ? spin(t, 10.5, 12.6, 0, 6) : spin(Math.min(t, 14.1), 12.6, 14.1, 2, 6, 2);
			return (
				<g>
					<rect x={0} y={0} width={1080} height={1920} fill="#2a0e10" />
					<Wheel cx={540} cy={1260} r={360} c={RED} labels={RED_L} ang={ang} />
					{t > 12.62 ? <Portrait x={300} y={560} r={190} who={maskM} mask extra={{}} c={RED} t={t} /> : <Portrait x={300} y={560} r={190} who={maskM} hidden c={RED} t={t} />}
					{t > 12.62 && <Plate x={300} y={810} text="ПРОТИВОГАЗ" c={RED} k={pop(t, 12.62)} size={48} />}
					{t > 14.1 ? <Portrait x={780} y={560} r={190} who={cutM} extra={{mouth: 'X', hold: <Cutters />, armR: [40, 30]}} c={RED} t={t} /> : <Portrait x={780} y={560} r={190} who={maskM} hidden c={RED} t={t} />}
					{t > 14.1 && <Plate x={780} y={810} text="КУСАЧКИ" c={RED} k={pop(t, 14.1)} size={48} />}
				</g>
			);
		},
		over: (t) => <BigName t={t} at={10.6} text="КРАСНОЕ КОЛЕСО" c="#ff7a6a" y={200} size={100} />,
	},
	/* 3: hidden ones */
	{
		t0: 16.4,
		cam: (lt) => [540, 960, 1 + lt * 0.04],
		draw: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={960} fill="#0e1a34" />
				<rect x={0} y={960} width={1080} height={960} fill="#2a0e10" />
				{[180, 540, 900].map((x, k) =>
					k < 2 ? (
						<Portrait key={'b' + k} x={x} y={480} r={140} who={k ? zina : zina} dog={k === 1} extra={{mouth: 'smile'}} c={BLUE} t={t} />
					) : (
						<g key="bq" transform={`translate(${x} 480) scale(${pop(t, 17.9)}) translate(${-x} -480)`}>
							<Portrait x={x} y={480} r={140} who={zina} hidden c={BLUE} t={t} />
						</g>
					),
				)}
				{[180, 540, 900].map((x, k) =>
					k < 2 ? (
						k === 0 ? <Portrait key={'r' + k} x={x} y={1440} r={140} who={maskM} mask c={RED} t={t} /> : <Portrait key={'r' + k} x={x} y={1440} r={140} who={cutM} extra={{hold: <Cutters />, armR: [40, 30]}} c={RED} t={t} />
					) : (
						<g key="rq" transform={`translate(${x} 1440) scale(${pop(t, 17.9)}) translate(${-x} -1440)`}>
							<Portrait x={x} y={1440} r={140} who={zina} hidden c={RED} t={t} />
						</g>
					),
				)}
				<rect x={0} y={950} width={1080} height={20} fill="#f2ece0" opacity={0.8} />
				<circle cx={540} cy={960} r={64} fill="#141210" stroke="#f2ece0" strokeWidth={8} />
				{T('VS', 540, 984, 60)}
			</g>
		),
		over: (t) => <BigName t={t} at={17.9} text="СКРЫТЫЙ" c="#f2d060" y={760} size={110} />,
	},
	/* 4: phone 1:20 */
	{
		t0: 19.3,
		cam: (lt) => [540, 960, 1 + lt * 0.05],
		draw: (t) => (
			<g>
				<rect x={-200} y={0} width={1500} height={1920} fill="#10121c" />
				<PhonePOV t={t} k={0.9}>
					<rect width={SW} height={SH} fill="#1a2440" />
					{T('1:20', SW / 2, 380, 200)}
					{T('пятница, ночь', SW / 2, 460, 44, '#c8d0e8')}
					<rect x={40} y={620} width={SW - 80} height={150} rx={24} fill="#2a3458" />
					{T('СТРИМ: «Заброшка №7»', 70, 690, 38, '#f2ece0', 'start')}
					{T('начало через 1 мин', 70, 740, 32, '#a8b0c8', 'start')}
				</PhonePOV>
			</g>
		),
	},
	/* 5: outside, stream counter */
	{
		t0: 21.0,
		cam: (lt) => (lt < 5.4 ? [540, 1180, kf(lt, [[0, 1.0], [5.4, 1.15]])] : [540, 1160, 1.2]),
		air: true,
		draw: (t, lt) => {
			const go = lt > 5.6;
			return (
				<Outside t={t}>
					{!go ? (
						<Kid {...tema({x: 560, y: G + 120, s: 0.62, look: lt > 5.0 ? 0.6 : -0.2, lookY: lt > 5.0 ? -0.6 : 0.3, mouth: lt > 5.2 ? 'O' : 'smile', hold: <PhoneH live />, armR: [100, 120], holdRot: 0, turn: lt > 5.0 ? 0.3 : 0, lid: lt > 5.2 ? 0.05 : 0.2})} />
					) : (
						<KidSide x={560 + (lt - 5.6) * 260} y={G + 120} s={1.25} outfit={HOODIE} phase={walkSide(lt - 5.6)} walk={1} look={0.5} lid={0.1} mouth="X" />
					)}
				</Outside>
			);
		},
		over: (t, lt) => {
			const n = Math.min(100, Math.floor(kf(lt, [[0, 3], [5.3, 100, 'in']])));
			return (
				<g>
					<g transform="translate(60 200)">
						<rect x={0} y={0} width={150} height={60} rx={10} fill="#e03a3a" />
						{T('LIVE', 75, 45, 44)}
						<rect x={170} y={0} width={230} height={60} rx={10} fill="#141210" opacity={0.8} />
						{T('👁 ' + n, 285, 45, 44, n >= 100 ? '#f2d060' : '#f2ece0')}
					</g>
					{lt > 5.36 && <Boom t={t} at={26.36} text="100!" x={760} y={420} />}
				</g>
			);
		},
	},
	/* 6: corridor — someone waves */
	{
		t0: 27.9,
		cam: (lt) => [kf(lt, [[0, 300], [3.3, 600]]), 1150, kf(lt, [[0, 0.85], [3.3, 1.0]])],
		draw: (t, lt) => (
			<Hall t={t} dark={0.55} flick>
				<g opacity={0.95}>
					<Kid {...maskM({id: 'wav', x: 1450, y: G, s: 0.56, armR: [150 + Math.sin(t * 7) * 18, 30], armL: [6, 8]})} still />
					<GasMask x={1450} y={G} s={0.56} />
					<rect x={1250} y={G - 600} width={400} height={620} fill="#05060a" opacity={kf(lt, [[0, 0.75], [3.3, 0.45]])} />
				</g>
				<Kid {...tema({x: 120, y: G + 60, s: 0.6, look: 1, lookY: -0.2, lid: 0.05, mouth: 'O', hold: <g transform="rotate(80)"><Torch /></g>, armR: [90, 10], turn: 0.5})} />
			</Hall>
		),
	},
	/* 7: Противогаз close */
	{
		t0: 31.2,
		cam: (lt) => [540, 1060, 1.5 + lt * 0.08],
		draw: (t, lt) => (
			<Hall t={t} dark={0.4} flick>
				<Kid {...maskM({x: 540, y: G, s: 0.62, hold: <Crowbar />, armR: [40 + Math.sin(t * 3) * 5, 50], holdRot: -10, lean: Math.sin(t * 2.4) * 2})} still />
				<GasMask x={540} y={G} s={1.25} />
				<ellipse cx={540 + 0} cy={G - 470} rx={30 + 10 * Math.sin(t * 5)} ry={20} fill="#e8f0f0" opacity={0.15 + 0.1 * Math.sin(t * 5)} />
			</Hall>
		),
		over: (t) => <BigName t={t} at={31.3} text="ПРОТИВОГАЗ" c="#ff7a6a" y={330} />,
	},
	/* 8: Тёма runs */
	{
		t0: 33.4,
		cam: (lt) => [kf(lt, [[0, 300], [2.1, 1100]]), 1200, 1.0],
		draw: (t, lt) => {
			const x = 200 + lt * 520;
			return (
				<Hall t={t} dark={0.45}>
					<KidSide x={x} y={G + 40} s={0.6} outfit={HOODIE} phase={walkSide(lt, 0.55)} walk={1.4} look={0.8} lid={0.05} mouth="O" />
					<Dust t={t} puffs={Array.from({length: 6}, (_, i) => [33.4 + i * 0.3, 200 + i * 0.3 * 520, G + 40, 0.12] as [number, number, number, number])} c="#6a6a62" />
					<g opacity={ramp(lt, 0.6, 1.2)}>
						<Kid {...maskM({id: 'chase', x: x - 650, y: G, s: 0.56, hold: <Crowbar />, armR: [60, 60]})} still />
						<GasMask x={x - 650} y={G} s={0.56} />
					</g>
				</Hall>
			);
		},
	},
	/* 9: shower */
	{
		t0: 35.5,
		cam: (lt) => (lt < 2.2 ? [700, 1100, 1.0] : [900, 1050, 1.25]),
		draw: (t, lt) => {
			const water = ramp(lt, 0.5, 0.9);
			const reveal = ramp(lt, 2.25, 2.45);
			return (
				<Shower
					t={t}
					water={water}
					curtain={reveal}
					front={
						reveal > 0 ? (
							<Kid {...cutM({x: 1000, y: G - 10, s: 0.56, hold: <Cutters open={Math.sin(t * 8) > 0 ? 1 : 0} />, armR: [70, 40], mouth: 'smile', look: -0.8, turn: -0.4, lid: 0.3})} />
						) : (
							<g opacity={0.5}>
								<rect x={900} y={G - 560} width={180} height={530} rx={80} fill="#2a2e2a" opacity={0.5} />
								<circle cx={990} cy={G - 600} r={70} fill="#2a2e2a" opacity={0.5} />
							</g>
						)
					}
				>
					<Kid {...tema({x: 380, y: G + 20, s: 0.56, look: lt > 1.0 ? 0.9 : -0.6, lid: lt > 2.2 ? 0.02 : 0.2, mouth: lt > 2.2 ? 'O' : 'X', crossed: lt < 2.2, armL: lt > 2.2 ? [120, 40] : undefined, armR: lt > 2.2 ? [120, 40] : undefined, legL: lt > 2.3 ? [-10, 6] : undefined, rootY: lt > 2.3 ? 10 : 0})} />
				</Shower>
			);
		},
		over: (t) => <BigName t={t} at={37.8} text="КУСАЧКИ" c="#ff7a6a" y={330} />,
	},
	/* 10: Рекс */
	{
		t0: 38.9,
		cam: (lt) => (lt < 1.2 ? [400, 1150, 1.1] : [760, 1100, 1.25]),
		draw: (t, lt) => {
			const dx = kf(lt, [[0, -500], [1.2, 560, 'out']]);
			const bite = lt > 2.2;
			return (
				<Shower t={t} water={1} curtain={1}>
					<Kid {...cutM({x: 920 + (bite ? Math.sin(t * 18) * 8 : 0), y: G - 10, s: 0.56, hold: bite ? undefined : <Cutters />, armR: bite ? [70 + Math.sin(t * 16) * 8, 30] : [60, 40], mouth: bite ? 'A' : 'O', lid: 0.02, look: -0.8, brow: -0.6, lean: bite ? -6 : 0})} />
					{bite && (
						<g transform={`translate(1060 ${G - 30}) rotate(${90 + Math.sin(t * 9) * 40})`}>
							<Cutters />
						</g>
					)}
					<Dog x={bite ? 790 : dx} y={G - 6} s={1.25} t={t} run={bite ? 0.2 : 1} />
					<Kid {...tema({x: 200, y: G + 20, s: 0.56, look: 0.9, lid: 0.05, mouth: 'smile', armL: [30, 50], armR: [30, 50]})} />
				</Shower>
			);
		},
		over: (t) => (
			<g>
				<Boom t={t} at={39.36} text="ГАВ!" x={380} y={700} />
				<BigName t={t} at={40.12} text="РЕКС" c="#8ab8ff" y={330} until={42.5} />
			</g>
		),
	},
	/* 11: crowbar raised, Зина appears */
	{
		t0: 42.6,
		cam: (lt) => (lt < 2.4 ? [700, 1150, 1.0] : [kf(lt, [[2.4, 700], [4.5, 520]]), 1150, 1.05]),
		draw: (t, lt) => {
			const zx = kf(lt, [[2.4, -100], [4.4, 330, 'out']]);
			return (
				<Hall t={t} dark={0.35}>
					<Dog x={980} y={G - 6} s={1.25} t={t} flip />
					<Kid {...maskM({x: 760, y: G, s: 0.56, hold: <Crowbar />, armR: [kf(lt, [[0, 60], [1.0, 165, 'out']]), 20], holdRot: 0, look: 0.6, lookY: 0.4})} still />
					<GasMask x={760} y={G} s={0.56} />
					{lt > 2.4 && (lt < 4.4 ? <KidSide x={zx} y={G + 20} s={0.44} outfit={GRANNY} girl phase={walkSide(lt - 2.4, 1.0)} walk={1} look={0.6} lid={0.3} mouth="X" /> : <Kid {...zina({x: 330, y: G + 20, hold: <Slipper />, armR: [150, 20], brow: 0.8, lid: 0.3, look: 0.8})} />)}
				</Hall>
			);
		},
		over: (t) => <BigName t={t} at={46.06} text="БАБА ЗИНА" c="#8ab8ff" y={330} />,
	},
	/* 12: SLAP */
	{
		t0: 47.1,
		cam: (lt) => [600, 1080, kf(lt, [[0, 1.35], [3.0, 1.2]])],
		draw: (t, lt) => {
			const hit = lt > 0.4;
			const off = ramp(lt, 0.4, 0.9);
			return (
				<Hall t={t} dark={0.3}>
					<Kid {...zina({x: 420, y: G + 20, hold: <Slipper />, armR: hit ? [70, 10] : [170, 20], holdRot: hit ? 40 : 0, brow: 0.8, lid: 0.25, look: 0.8, mouth: hit ? 'smile' : 'X'})} />
					<Kid {...maskM({x: 760, y: G, s: 0.56, look: -0.6, lid: 0.02, mouth: 'O', lean: hit ? 8 : 0, headTilt: hit ? 14 : 0, squint: hit && lt < 1.6, armR: [40, 20]})} still />
					<GasMask x={760} y={G} s={0.56} off={off} />
					{lt < 0.7 ? (
						<g transform={`translate(860 ${G - 480}) rotate(${lt * 200})`}>
							<Crowbar />
						</g>
					) : (
						<g transform={`translate(${900 + Math.min(lt - 0.7, 0.2) * 300} ${G - 10}) rotate(90)`}>
							<Crowbar />
						</g>
					)}
				</Hall>
			);
		},
		over: (t) => (
			<g>
				<Boom t={t} at={47.5} text="ШЛЁП!" x={700} y={620} c="#f08ab0" />
				<BigName t={t} at={49.2} text="БЕЗ ШАНСОВ" c="#f2d060" y={330} />
			</g>
		),
	},
	/* 13: lights out */
	{
		t0: 50.1,
		cam: [700, 1150, 1.0],
		draw: (t, lt) => {
			const dark = lt < 1.2 ? 0.3 + (Math.sin(t * 40) > 0 ? 0.3 : 0) * ramp(lt, 0.6, 1.0) : 1;
			return (
				<Hall t={t} dark={dark}>
					<Kid {...zina({x: 380, y: G + 20, hold: <Slipper />, armR: [60, 30], look: 0.4, lookY: -0.6, lid: 0.05, mouth: 'O'})} />
					<Kid {...tema({x: 620, y: G + 40, s: 0.56, look: -0.3, lookY: -0.6, lid: 0.02, mouth: 'O', hold: <g transform="rotate(170)"><Torch beam={lt > 1.2 ? 1 : 0} /></g>, armR: [120, 20]})} />
					<Dog x={900} y={G - 6} s={1.25} t={t} flip />
				</Hall>
			);
		},
	},
	/* 14: third threat — Хозяин */
	{
		t0: 52.8,
		cam: (lt) => (lt < 1.6 ? [540, 960, 1] : [540, 1080, kf(lt, [[1.6, 1.2], [4.5, 1.35]])]),
		draw: (t, lt) =>
			lt < 1.6 ? (
				<g>
					<rect x={0} y={0} width={1080} height={1920} fill="#2a0e10" />
					<Portrait x={540} y={900} r={300} who={boss} extra={{hold: <Keys t={t} />, armR: [40, 40]}} c={RED} t={t} />
					<Plate x={540} y={1300} text="ХОЗЯИН" c={RED} k={pop(t, 53.1)} size={70} />
				</g>
			) : (
				<BarsHall t={t} gate={0} dark={0.5}>
					<Kid {...boss({x: 540 + Math.sin(t * 1.2) * 20, y: G + 20, hold: <Keys t={t} />, armR: [60, 50], mouth: 'smile', look: 0.0, lid: 0.4})} />
					<path d={`M 540 ${G - 1200} L 240 ${G + 40} L 840 ${G + 40} Z`} fill="#fff4c8" opacity={0.12} />
				</BarsHall>
			),
		over: (t) => <BigName t={t} at={52.9} text="ТРЕТЬЯ УГРОЗА" c="#ff7a6a" y={300} until={54.4} size={100} />,
	},
	/* 15: gate shut, all inside */
	{
		t0: 56.4,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.0], [3.5, 1.08]])],
		draw: (t, lt) => (
			<BarsHall
				t={t}
				gate={kf(lt, [[0, 0], [0.22, 1, 'out']])}
				dark={0.25}
				behind={
					<g>
						<Kid {...zina({x: 300, y: G + 20, hold: <Slipper />, armR: [60, 30], look: 0.4, lid: 0.1, mouth: 'O', brow: 0.6})} />
						<Kid {...tema({x: 540, y: G + 40, s: 0.56, look: 0, lid: 0.02, mouth: 'O', armL: [20, 60], armR: [20, 60]})} />
						<Dog x={800} y={G - 6} s={1.25} t={t} flip />
					</g>
				}
			>
				<KidSide x={1100 - Math.min(lt, 3) * 30} y={G + 220} s={0.66} outfit={BOSS_O} flip phase={0} walk={0} look={0.5} lid={0.4} mouth="smile" />
			</BarsHall>
		),
		over: (t) => <Boom t={t} at={56.6} text="КЛАЦ!" x={540} y={620} c="#c8c8d0" />,
	},
	/* 16: third savior — мама */
	{
		t0: 59.9,
		cam: (lt) => (lt < 2.4 ? [540, 960, 1] : [540, 1000, kf(lt, [[2.4, 1.3], [3.9, 1.4]])]),
		draw: (t, lt) =>
			lt < 2.4 ? (
				<g>
					<rect x={0} y={0} width={1080} height={1920} fill="#0e1a34" />
					<Portrait x={540} y={900} r={300} who={mom} extra={{mouth: 'pout', brow: 0.7, lid: 0.3}} c={BLUE} t={t} />
					{t > 61.36 && <Plate x={540} y={1300} text="МАМА" c={BLUE} k={pop(t, 61.36)} size={70} />}
					{t < 61.36 && <circle cx={540} cy={900} r={300} fill="#0e1a34" opacity={0.92} />}
					{t < 61.36 && T('?', 540, 1010, 300, BLUE)}
				</g>
			) : (
				<Bedroom t={t}>
					<Kid {...mom({x: 540, y: 1700, s: 0.6, hold: <PhoneH live />, armR: [100, 120], look: 0.1, lookY: 0.6, lid: 0.25, brow: 0.8, mouth: 'pout'})} />
					<rect x={480} y={620} width={130} height={100} fill="#9cc8f0" opacity={0.15} />
				</Bedroom>
			),
		over: (t) => <BigName t={t} at={60.0} text="ТРЕТИЙ СПАСИТЕЛЬ" c="#8ab8ff" y={300} until={61.3} size={92} />,
	},
	/* 17: keys, gate, ear */
	{
		t0: 63.8,
		cam: (lt) => (lt < 4.5 ? [700, 1100, kf(lt, [[0, 1.05], [4.5, 1.15]])] : [kf(lt, [[4.5, 700], [7.6, 420]]), 1150, 1.05]),
		draw: (t, lt) => {
			const keysAtMom = lt > 3.6;
			const open = ramp(lt, 4.6, 5.2);
			const leave = lt > 5.8;
			return (
				<BarsHall
					t={t}
					gate={1 - open}
					dark={0.15}
					behind={
						<g>
							<Kid {...zina({x: 260, y: G + 20, hold: <Slipper />, armR: [60, 30], look: 0.8, lid: 0.2, mouth: 'smile'})} />
							{!leave && <Kid {...tema({x: 470, y: G + 40, s: 0.56, look: 0.8, lid: 0.25, mouth: 'sad', armL: [10, 30], armR: [10, 30]})} />}
							<Dog x={680} y={G - 6} s={1.25} t={t} />
						</g>
					}
				>
					{!leave ? (
						<>
							<Kid {...mom({x: 850, y: G + 200, s: 0.62, armL: lt > 0.9 ? [80, 5] : [10, 20], hold: keysAtMom ? <Keys t={t} /> : undefined, armR: keysAtMom ? [60, 50] : undefined, look: -0.8, lid: 0.3, brow: 0.8, mouth: 'pout', turn: -0.3})} />
							<Kid {...boss({x: 1250, y: G + 200, s: 0.7, hold: keysAtMom ? undefined : <Keys t={t} />, armR: lt > 2.0 && !keysAtMom ? [85, 0] : [30, 40], look: -0.8, lid: 0.2, brow: -0.6, mouth: 'sad', lean: lt > 2.0 ? -4 : 0})} />
						</>
					) : (
						<>
							<KidSide x={850 - (lt - 5.8) * 300} y={G + 200} s={1.25} outfit={MOM_O} girl flip phase={walkSide(lt - 5.8)} walk={1} look={0.5} lid={0.3} mouth="X" />
							<KidSide x={1080 - (lt - 5.8) * 300} y={G + 200} s={0.56} outfit={HOODIE} flip phase={walkSide(lt - 5.8) + 2} walk={1} look={-0.5} lid={0.2} mouth="sad" headTilt={-14} />
							<Kid {...boss({x: 1250, y: G + 200, s: 0.7, armR: [20, 40], look: -0.8, lid: 0.2, brow: -0.6, mouth: 'sad'})} />
						</>
					)}
				</BarsHall>
			);
		},
		over: (t) => <Boom t={t} at={69.7} text="ЗА УХО!" x={540} y={640} c="#f2d060" size={90} />,
	},
	/* 18: morning, police */
	{
		t0: 71.4,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.0], [2.4, 1.08]])],
		air: true,
		draw: (t) => (
			<Outside t={t} day={1}>
				<PoliceCar x={640} y={G + 200} s={1.0} t={t} />
				<g transform={`translate(${520} ${G + 40})`}>
					<rect x={-40} y={-40} width={80} height={30} rx={6} fill="#141414" opacity={0.0} />
				</g>
				<Kid {...maskM({id: 'arr', x: 300, y: G + 200, s: 0.5, armL: [10, 70], armR: [10, 70], mouth: 'sad', lid: 0.4, look: 0.7, brow: -0.7})} />
				<Kid {...cutM({id: 'arr2', x: 140, y: G + 210, s: 0.5, armL: [10, 70], armR: [10, 70], mouth: 'sad', lid: 0.4, look: 0.7, brow: -0.7})} />
			</Outside>
		),
		over: (t) => <BigName t={t} at={71.5} text="УТРО" c="#f2ece0" y={300} size={100} />,
	},
	/* 19: night, message */
	{
		t0: 73.8,
		cam: (lt) => (lt < 1.3 ? [540, 1200, 1.2] : [540, 960, 1]),
		draw: (t, lt) =>
			lt < 1.3 ? (
				<Bedroom t={t}>
					<Kid {...tema({x: 540, y: 1900, s: 0.8, look: 0, lookY: 0.7, lid: lt > 0.7 ? 0.02 : 0.45, mouth: 'X', hold: <PhoneH />, armR: [100, 120]})} />
					<rect x={0} y={0} width={1080} height={1920} fill="#9cc8f0" opacity={0.06 + (lt > 0.7 ? 0.08 : 0)} />
				</Bedroom>
			) : (
				<g>
					<rect x={-200} y={0} width={1500} height={1920} fill="#0c0d16" />
					<PhonePOV t={t} k={0.92} tilt={Math.sin(t * 9) * (lt > 4.6 ? 1.5 : 0.3)}>
						<rect width={SW} height={SH} fill="#18202e" />
						<rect x={0} y={0} width={SW} height={130} fill="#222c3e" />
						{T('Неизвестный номер', SW / 2, 90, 40)}
						{t > 75.1 && (
							<g transform={`translate(30 200) scale(${pop(t, 75.1)})`}>
								<rect x={0} y={0} width={SW - 80} height={170} rx={24} fill="#2a3a52" />
								{T('Ты забыл фонарик', 30, 70, 40, '#f2ece0', 'start')}
								{T('в подвале', 30, 125, 40, '#f2ece0', 'start')}
							</g>
						)}
						{t > 78.42 && (
							<g transform={`translate(30 410) scale(${pop(t, 78.42)})`}>
								<rect x={0} y={0} width={SW - 80} height={560} rx={24} fill="#0a0a0e" stroke="#2a3a52" strokeWidth={6} />
								<rect x={20} y={20} width={SW - 120} height={520} rx={14} fill="#1a1612" />
								{Array.from({length: 6}).map((_, k) => (
									<rect key={k} x={40 + k * 70} y={40} width={14} height={300} fill="#2e2a26" />
								))}
								<g transform={`translate(${(SW - 80) / 2} 380) rotate(-60)`}>
									<Torch beam={0} />
								</g>
								<path d={`M ${(SW - 80) / 2 + 40} 420 q 60 -20 90 30 q 20 50 -40 80 l -110 0 q -30 -40 60 -110`} fill="#c8a080" stroke={OL} strokeWidth={6} />
							</g>
						)}
					</PhonePOV>
				</g>
			),
	},
	/* 20: choice */
	{
		t0: 81.5,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={1920} fill="#0e1a34" />
				<Wheel cx={540} cy={1500} r={300} c={BLUE} labels={['А', 'Б', 'В', 'А', 'Б', 'В']} ang={t * 90} />
				{[
					['А', 'БАТЯ С РЕМНЁМ', 83.62],
					['Б', 'СОСЕД-БОКСЁР', 85.6],
					['В', 'КОТ БАРСИК', 87.38],
				].map(([l, s, at], k) => {
					const a = at as number;
					const kk = t > a ? Math.min(pop(t, a), 1.2) : 0;
					return kk > 0 ? (
						<g key={k} transform={`translate(540 ${560 + k * 220}) scale(${kk})`}>
							<rect x={-430} y={-90} width={860} height={180} rx={24} fill="#141210" stroke={t < a + 1.6 ? '#f2d060' : '#3a7ad8'} strokeWidth={8} />
							{T(l as string, -340, 50, 140, '#f2d060')}
							{T(s as string, 60, 30, 70)}
						</g>
					) : null;
				})}
			</g>
		),
		over: (t) => (
			<g>
				<BigName t={t} at={81.6} text="КОГО ДОБАВИТЬ?" c="#f2ece0" y={300} size={100} />
				{t > 88.9 && (
					<g transform={`translate(540 1180) scale(${1 + 0.06 * Math.sin(t * 8)})`}>
						{T('ПИШИ БУКВУ 👇', 0, 0, 90, '#f2d060')}
					</g>
				)}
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
		cur.push({text: w, start: a, end: b});
		const endS = /[.?!:»]$/.test(w);
		if (i === WORDS.length - 1 || endS || (/[,—]$/.test(w) && cur.length >= 2) || cur.length >= 4) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const HOT: Record<string, string> = {
	'Колесо': '#fbd75e', 'спасёт': '#8ab8ff', 'придёт.': '#fa625b', 'Синее': '#8ab8ff', 'Красное': '#fa625b', 'Зина': '#8ab8ff', 'Рекс.': '#8ab8ff', 'Противогаз': '#fa625b', 'Кусачки,': '#fa625b', 'скрытый.': '#fbd75e',
	'Набралось.': '#fbd75e', 'машет.': '#fa625b', 'Противогаз,': '#fa625b', 'Кусачки.': '#fa625b', 'лай!': '#fbd75e', 'Рекс': '#8ab8ff', 'Зина.': '#8ab8ff', 'Тапок': '#fbd75e', 'шансов.': '#fbd75e', 'свет.': '#fa625b',
	'Хозяин': '#fa625b', 'мама.': '#8ab8ff', 'ключи.': '#fbd75e', 'ухо.': '#fbd75e', 'полиция.': '#8ab8ff', 'фонарик': '#fbd75e', 'руке.': '#fa625b', 'букву': '#fbd75e',
};
const Subs: React.FC<{t: number}> = ({t}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	if (t > ph[ph.length - 1].end + 0.5) return null;
	return <SoftSubs words={ph.map((w) => ({...w, text: w.text.toUpperCase()}))} t={t} y={1408} hot={Object.fromEntries(Object.entries(HOT).map(([k, v]) => [k.toUpperCase(), v]))} strong />;
};

export const Koleso1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	CLOCK.t = t;
	PORT = 0;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<Audio src={staticFile('koleso/soundtrack1.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 14} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.air && <Air t={t} tint="#ffe8c0" />}
				<Grade k={0.8} />
				{shot.over?.(t, lt)}
				<CutFlash t={t} at={shot.t0} />
			</svg>
			<Subs t={t} />
		</AbsoluteFill>
	);
};
void ADULT;
