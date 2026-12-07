import React from 'react';
import {COND} from '../antarctica/Dusk';
import {OL, Outfit, kf} from '../antarctica/KidRig';

/* ================= cast outfits ================= */
export const TEEN: Outfit = {kind: 'hoodie', top: '#4d6580', topSh: '#3c5068', pants: '#3a3e4a', pantsSh: '#2c303a', shoe: '#e8e4dc', shoeSh: '#bdb8ae', hair: '#33241a', hairHi: '#5a4636'};
export const ADULT: Outfit = {kind: 'jacket', accent: '#f2efe8', accent2: '#c9a25a', top: '#25304a', topSh: '#1a2236', pants: '#2a2c34', pantsSh: '#1e2026', shoe: '#5a3a26', shoeSh: '#40291a', hair: '#33241a', hairHi: '#5a4636'};
export const MOM_HOME: Outfit = {kind: 'cardigan', top: '#8a6a7a', topSh: '#6e5262', pants: '#4a4a56', pantsSh: '#3a3a44', shoe: '#6a4a3a', shoeSh: '#4a3428', hair: '#5a3424', hairHi: '#7a4c36'};
export const MOM_SEA: Outfit = {kind: 'dress', top: '#f4e6c4', topSh: '#dcc9a2', pants: '#f4e6c4', pantsSh: '#dcc9a2', shoe: '#c89a6a', shoeSh: '#a07a50', hair: '#5a3424', hairHi: '#7a4c36'};
export const DAD: Outfit = {kind: 'sweater', top: '#5f6e4a', topSh: '#4b583a', pants: '#3a4050', pantsSh: '#2c3140', shoe: '#4a3428', shoeSh: '#34241a', hair: '#3a2a20', hairHi: '#5c4636'};
export const DAD_OLD: Outfit = {kind: 'jacket', accent: '#9a8a6a', accent2: '#6a5a3a', top: '#5a5248', topSh: '#463f36', pants: '#3a4050', pantsSh: '#2c3140', shoe: '#4a3428', shoeSh: '#34241a', hair: '#3a2a20', hairHi: '#5c4636'};
export const GRANNY: Outfit = {kind: 'shawl', shawl: '#b8546a', top: '#7a5a8a', topSh: '#604670', pants: '#4a4256', pantsSh: '#3a3444', shoe: '#5a4034', shoeSh: '#402c22', hair: '#d8d4cc', hairHi: '#f2efe8'};
export const GRANDPA: Outfit = {kind: 'cardigan', top: '#7a6248', topSh: '#604c36', pants: '#4a4a40', pantsSh: '#3a3a32', shoe: '#4a3428', shoeSh: '#34241a', hair: '#d8d4cc', hairHi: '#f2efe8'};
export const NB1: Outfit = {kind: 'jacket', accent: '#e0d8c8', accent2: '#8a3a2a', top: '#3e5a6e', topSh: '#2e4656', pants: '#3a3a40', pantsSh: '#2a2a30', shoe: '#3a2a20', shoeSh: '#2a1e16', hair: '#6a5a4a', hairHi: '#8a7a6a'};
export const NB2: Outfit = {kind: 'sweater', top: '#8a5a3a', topSh: '#6e462c', pants: '#3a3a40', pantsSh: '#2a2a30', shoe: '#3a2a20', shoeSh: '#2a1e16', hair: '#c8c4bc', hairHi: '#e8e4dc'};

/* ================= helpers ================= */
const lerpC = (a: string, b: string, k: number) => {
	const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
	const A = p(a);
	const B = p(b);
	return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('');
};
export const Sky: React.FC<{id: string; top: string; mid: string; bot: string; y0?: number; y1?: number}> = ({id, top, mid, bot, y0 = -400, y1 = 1500}) => (
	<g>
		<defs>
			<linearGradient id={id} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
				<stop offset="0" stopColor={top} />
				<stop offset="0.6" stopColor={mid} />
				<stop offset="1" stopColor={bot} />
			</linearGradient>
		</defs>
		<rect x={-600} y={y0} width={2400} height={y1 - y0} fill={`url(#${id})`} />
	</g>
);
export const Cone: React.FC<{x: number; y: number; w: number; h: number; c?: string; o?: number}> = ({x, y, w, h, c = '#ffe6b0', o = 0.16}) => (
	<path d={`M ${x - 18} ${y} L ${x + 18} ${y} L ${x + w / 2} ${y + h} L ${x - w / 2} ${y + h} Z`} fill={c} opacity={o} />
);
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/* ================= family photo (mini) ================= */
export const FamilyPhoto: React.FC<{x: number; y: number; w?: number; glow?: number}> = ({x, y, w = 250, glow = 0}) => {
	const h = w * 0.78;
	const heads: [number, number, string, string][] = [
		[-0.36, 0.05, '#d8d4cc', '#efbe96'],
		[-0.17, 0.0, '#5a3424', '#f2c8a6'],
		[0.02, -0.05, '#33241a', '#efbe96'],
		[0.2, 0.0, '#3a2a20', '#efbe96'],
		[0.37, 0.05, '#d8d4cc', '#f2c8a6'],
	];
	return (
		<g transform={`translate(${x} ${y})`}>
			{glow > 0 && <rect x={-w / 2 - 30} y={-h / 2 - 30} width={w + 60} height={h + 60} rx={30} fill="#ffe2a0" opacity={0.25 * glow} />}
			<rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={6} fill="#8a5a34" stroke={OL} strokeWidth={6} />
			<rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f2c890" />
			<rect x={-w / 2} y={h * 0.1} width={w} height={h * 0.4} fill="#7aa45a" />
			{heads.map(([hx, hy, hair, sk], i) => (
				<g key={i}>
					<path d={`M ${hx * w - w * 0.075} ${h / 2} Q ${hx * w - w * 0.08} ${hy * w + h * 0.12} ${hx * w} ${hy * w + h * 0.1} Q ${hx * w + w * 0.08} ${hy * w + h * 0.12} ${hx * w + w * 0.075} ${h / 2} Z`} fill={['#7a5a8a', '#8a6a7a', '#4d6580', '#5f6e4a', '#7a6248'][i]} stroke={OL} strokeWidth={3} />
					<circle cx={hx * w} cy={hy * w} r={w * 0.06} fill={sk} stroke={OL} strokeWidth={3} />
					<path d={`M ${hx * w - w * 0.06} ${hy * w - w * 0.01} Q ${hx * w} ${hy * w - w * 0.09} ${hx * w + w * 0.06} ${hy * w - w * 0.01}`} fill={hair} stroke={OL} strokeWidth={2} />
					<path d={`M ${hx * w - w * 0.025} ${hy * w + w * 0.02} q ${w * 0.025} ${w * 0.02} ${w * 0.05} 0`} stroke={OL} strokeWidth={2} fill="none" />
				</g>
			))}
			<path d={`M ${-w / 2} ${-h / 2} L ${-w / 2 + w * 0.4} ${-h / 2} L ${-w / 2} ${h * 0.1} Z`} fill="#fff" opacity={0.2} />
		</g>
	);
};

/* ================= night room ================= */
export const NR_DESK = 1390;
export const NightRoom: React.FC<{t: number; dawn?: number; rain?: number; cold?: number; children?: React.ReactNode; front?: React.ReactNode; reflect?: React.ReactNode; photoGlow?: number}> = ({t, dawn = 0, rain = 0, cold = 0, children, front, reflect, photoGlow = 0}) => {
	const sky1 = lerpC('#0e1428', '#e89a62', dawn);
	const sky0 = lerpC('#070a18', '#5a6aa0', dawn);
	const wall = lerpC(lerpC('#2e2630', '#3c3a4c', cold), '#5a4440', dawn * 0.6);
	return (
		<g>
			<rect x={-400} y={-200} width={1900} height={2400} fill={wall} />
			{/* window */}
			<defs>
				<clipPath id="nrwin">
					<rect x={620} y={330} width={360} height={520} />
				</clipPath>
				<linearGradient id="nrsky" x1="0" y1="330" x2="0" y2="850" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor={sky0} />
					<stop offset="1" stopColor={sky1} />
				</linearGradient>
			</defs>
			<g clipPath="url(#nrwin)">
				<rect x={620} y={330} width={360} height={520} fill="url(#nrsky)" />
				{dawn < 0.6 && Array.from({length: 14}).map((_, i) => <circle key={i} cx={630 + rnd(i) * 340} cy={350 + rnd(i + 40) * 260} r={2 + rnd(i + 9) * 2} fill="#fff" opacity={(0.8 - dawn) * (0.5 + 0.5 * Math.sin(t * 2 + i))} />)}
				{dawn > 0.1 && <circle cx={800} cy={860 - dawn * 160} r={70} fill="#ffd28a" opacity={dawn} />}
				{/* city */}
				{Array.from({length: 9}).map((_, i) => {
					const bx = 610 + i * 44;
					const bh = 120 + rnd(i + 3) * 200;
					return (
						<g key={i}>
							<rect x={bx} y={850 - bh} width={42} height={bh} fill={lerpC('#141626', '#5a4a5a', dawn)} />
							{Array.from({length: Math.floor(bh / 34)}).map((__, j) => rnd(i * 10 + j) > 0.55 && <rect key={j} x={bx + 8 + (j % 2) * 16} y={850 - bh + 14 + j * 30} width={9} height={12} fill="#ffd890" opacity={0.85 - dawn * 0.5} />)}
						</g>
					);
				})}
				{rain > 0 && Array.from({length: 40}).map((_, i) => {
					const yy = ((rnd(i) * 520 + t * 900) % 560) + 320;
					const xx = 620 + rnd(i + 70) * 380;
					return <line key={i} x1={xx} y1={yy} x2={xx - 8} y2={yy + 36} stroke="#b8c8e0" strokeWidth={2.5} opacity={0.55 * rain} />;
				})}
				{reflect}
			</g>
			<rect x={608} y={318} width={384} height={544} fill="none" stroke="#1c1418" strokeWidth={24} />
			<line x1={800} y1={330} x2={800} y2={850} stroke="#1c1418" strokeWidth={14} />
			<line x1={620} y1={590} x2={980} y2={590} stroke="#1c1418" strokeWidth={14} />
			<rect x={590} y={856} width={420} height={26} fill="#3a2c2a" stroke={OL} strokeWidth={5} />
			{/* curtain */}
			<path d={`M 560 300 Q 600 600 580 900 L 520 900 Q 545 600 520 300 Z`} fill={lerpC('#4a3040', '#7a4a4a', dawn)} stroke={OL} strokeWidth={5} />
			{/* poster + photo + shelf */}
			<rect x={120} y={300} width={200} height={260} fill="#2a3a5a" stroke={OL} strokeWidth={6} />
			<path d="M 140 520 L 200 410 L 240 470 L 270 430 L 300 520 Z" fill="#e8b85a" opacity={0.8} />
			<text x={220} y={360} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#f2efe8">
				МЕЧТА
			</text>
			<FamilyPhoto x={330} y={760} w={240} glow={photoGlow} />
			<rect x={60} y={980} width={420} height={22} fill="#5a3a26" stroke={OL} strokeWidth={5} />
			{[0, 1, 2, 3, 4].map((i) => (
				<rect key={i} x={80 + i * 42} y={900 - (i % 2) * 14} width={34} height={80 + (i % 2) * 14} fill={['#a84a3a', '#3a6a8a', '#c89a3a', '#5a7a4a', '#7a4a7a'][i]} stroke={OL} strokeWidth={4} />
			))}
			<circle cx={410} cy={950} r={30} fill="#c8c2b6" stroke={OL} strokeWidth={4} />
			{/* lamp light */}
			<Cone x={880} y={1110} w={520} h={300} o={0.2 - dawn * 0.1} />
			{children}
			{/* desk */}
			<rect x={40} y={NR_DESK} width={1000} height={36} rx={6} fill="#6a4a32" stroke={OL} strokeWidth={6} />
			<rect x={70} y={NR_DESK + 36} width={940} height={600} fill="#4a3424" stroke={OL} strokeWidth={6} />
			<line x1={540} y1={NR_DESK + 36} x2={540} y2={NR_DESK + 640} stroke={OL} strokeWidth={5} />
			{[300, 780].map((hx) => <rect key={hx} x={hx - 40} y={NR_DESK + 120} width={80} height={14} rx={7} fill="#2a1c14" />)}
			{/* desk lamp */}
			<path d="M 900 1390 L 900 1300 L 960 1170" stroke="#2a2a30" strokeWidth={14} fill="none" strokeLinecap="round" />
			<path d="M 920 1150 L 1010 1180 L 990 1215 L 900 1190 Z" fill="#c8a24a" stroke={OL} strokeWidth={5} />
			<ellipse cx={900} cy={1392} rx={50} ry={10} fill="#2a2a30" />
			<circle cx={950} cy={1200} r={16} fill="#fff6d8" opacity={0.9} />
			{front}
		</g>
	);
};
/* notebook on the desk: open 0..1 */
export const Notebook: React.FC<{x: number; y: number; open?: number; marks?: number; writing?: number; t: number}> = ({x, y, open = 1, marks = 0, writing = 0, t}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-150} y={-24} width={300} height={36} fill="#f2efe6" stroke={OL} strokeWidth={5} />
		{open > 0 && (
			<g>
				<rect x={-150} y={-30} width={150} height={30} fill="#faf7ee" stroke={OL} strokeWidth={4} />
				<rect x={0} y={-30} width={150} height={30} fill="#faf7ee" stroke={OL} strokeWidth={4} />
				{marks > 0 && [0, 1].map((k) => <path key={k} d={`M ${-120 + k * 60} -24 l 30 18 m -30 0 l 30 -18`} stroke="#d83a2a" strokeWidth={5} opacity={marks} />)}
				{writing > 0 && <path d={`M 20 -16 l ${Math.min(110, writing * 110)} 0`} stroke="#2a4a8a" strokeWidth={4} />}
			</g>
		)}
		{open < 1 && <rect x={-150 + 150 * open} y={-34} width={150 - 150 * open + (1 - open) * 150} height={34} fill="#3a6a9a" stroke={OL} strokeWidth={5} />}
		{writing > 0 && writing < 1 && <path d={`M ${20 + writing * 110} -20 l 40 -70`} stroke="#c83a2a" strokeWidth={9} strokeLinecap="round" opacity={0.9 + 0.1 * Math.sin(t * 30)} />}
	</g>
);

/* ================= kitchen at dawn ================= */
export const KT_TABLE = 1420;
export const Kitchen: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({children, front}) => (
	<g>
		<rect x={-400} y={-200} width={1900} height={2400} fill="#4a4a58" />
		{Array.from({length: 14}).map((_, i) => <rect key={i} x={-100 + i * 90} y={1000} width={86} height={86} fill="none" stroke="#5a5a68" strokeWidth={4} />)}
		<rect x={600} y={360} width={380} height={460} fill="#8ab0d8" stroke={OL} strokeWidth={10} />
		<rect x={600} y={680} width={380} height={140} fill="#f2c8a0" opacity={0.7} />
		<line x1={790} y1={360} x2={790} y2={820} stroke="#e8e4dc" strokeWidth={14} />
		<Cone x={790} y={820} w={600} h={600} c="#cfe0ff" o={0.1} />
		<rect x={40} y={420} width={460} height={240} fill="#7a6a5a" stroke={OL} strokeWidth={6} />
		<line x1={270} y1={420} x2={270} y2={660} stroke={OL} strokeWidth={5} />
		{children}
		<rect x={-100} y={KT_TABLE} width={1300} height={30} fill="#c8b8a0" stroke={OL} strokeWidth={6} />
		<rect x={-100} y={KT_TABLE + 30} width={1300} height={600} fill="#8a7a66" stroke={OL} strokeWidth={6} />
		{front}
	</g>
);
export const AlarmClock: React.FC<{x: number; y: number; t: number; ring?: boolean; text?: string}> = ({x, y, t, ring, text = '6:00'}) => {
	const sh = ring ? Math.sin(t * 60) * 6 : 0;
	return (
		<g transform={`translate(${x + sh} ${y}) rotate(${sh})`}>
			{[-1, 1].map((sd) => <circle key={sd} cx={sd * 46} cy={-118} r={22} fill="#c8a24a" stroke={OL} strokeWidth={5} />)}
			<circle cx={0} cy={-70} r={72} fill="#c84a3a" stroke={OL} strokeWidth={6} />
			<circle cx={0} cy={-70} r={56} fill="#f2efe6" stroke={OL} strokeWidth={4} />
			<text x={0} y={-56} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#2a1d16">
				{text}
			</text>
			{[-1, 1].map((sd) => <line key={sd} x1={sd * 40} y1={-10} x2={sd * 52} y2={6} stroke={OL} strokeWidth={8} strokeLinecap="round" />)}
			{ring && [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 95} -120 q ${sd * 20} 20 0 40 M ${sd * 115} -135 q ${sd * 28} 35 0 70`} stroke="#fbd75e" strokeWidth={6} fill="none" />)}
		</g>
	);
};
export const Bills: React.FC<{x: number; y: number; away?: number}> = ({x, y, away = 0}) => (
	<g transform={`translate(${x + away * 260} ${y}) rotate(${-6 + away * 14})`}>
		{[0, 1, 2].map((i) => (
			<g key={i} transform={`translate(${i * 30 - 30} ${-i * 6}) rotate(${(i - 1) * 7})`}>
				<rect x={-70} y={-20} width={140} height={22} fill="#f2efe6" stroke={OL} strokeWidth={4} />
				<line x1={-50} y1={-10} x2={30} y2={-10} stroke="#9a9488" strokeWidth={4} />
			</g>
		))}
		<text x={0} y={-30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#d83a2a" opacity={1 - away}>
			СЧЁТ
		</text>
	</g>
);

/* ================= sea terrace at sunset ================= */
export const SEA_FL = 1450;
export const SeaTerrace: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => (
	<g>
		<Sky id="seasky" top="#5a3a6a" mid="#e8845a" bot="#ffd08a" y0={-300} y1={1060} />
		<circle cx={760} cy={990} r={130} fill="#ffe2a0" opacity={0.35} />
		<circle cx={760} cy={990} r={90} fill="#fff0c8" />
		{[0, 1, 2].map((i) => <path key={i} d={`M ${-100 + ((t * 18 + i * 400) % 1400) - 100} ${300 + i * 110} q 60 -30 120 0 q 50 -24 100 0 z`} fill="#f2a6a0" opacity={0.5} />)}
		<rect x={-300} y={1060} width={1700} height={420} fill="#3a5a8a" />
		<rect x={-300} y={1060} width={1700} height={30} fill="#e89a72" opacity={0.6} />
		{Array.from({length: 12}).map((_, i) => (
			<rect key={i} x={760 - 90 + Math.sin(t * 2 + i) * 30 - (i * 6)} y={1080 + i * 30} width={180 + i * 12} height={8} rx={4} fill="#ffe0a0" opacity={0.7 - i * 0.05} />
		))}
		{children}
		<rect x={-300} y={SEA_FL} width={1700} height={600} fill="#b88a5a" />
		{Array.from({length: 12}).map((_, i) => <line key={i} x1={-300} y1={SEA_FL + 40 + i * 50} x2={1400} y2={SEA_FL + 40 + i * 50} stroke="#9a6e44" strokeWidth={6} />)}
		<rect x={-300} y={SEA_FL - 150} width={1700} height={16} rx={8} fill="#f2efe8" stroke={OL} strokeWidth={5} />
		{Array.from({length: 14}).map((_, i) => <rect key={i} x={-60 + i * 90} y={SEA_FL - 140} width={14} height={140} fill="#f2efe8" stroke={OL} strokeWidth={4} />)}
		{front}
	</g>
);

/* ================= car (side view) ================= */
export const CarSide: React.FC<{x: number; y: number; s?: number; t: number; c: string; cSh: string; spin?: number; driver?: React.ReactNode; premium?: boolean; old?: boolean; flip?: boolean; lights?: boolean}> = ({x, y, s = 1, t, c, cSh, spin = 0, driver, premium, old, flip, lights}) => {
	const body = premium
		? 'M -330 -40 L -320 -110 Q -300 -140 -200 -150 L -120 -215 Q -90 -232 -20 -232 L 90 -232 Q 140 -228 190 -160 L 300 -142 Q 340 -132 340 -90 L 336 -40 Z'
		: 'M -300 -40 L -296 -120 L -190 -138 L -120 -220 L 120 -220 L 190 -140 L 290 -128 L 300 -40 Z';
	const win = premium ? 'M -170 -150 L -105 -212 Q -85 -222 -30 -222 L 80 -222 Q 120 -218 160 -158 Z' : 'M -165 -142 L -110 -208 L 110 -208 L 165 -142 Z';
	return (
		<g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
			<ellipse cx={0} cy={4} rx={330} ry={22} fill="#000" opacity={0.35} />
			<defs>
				<clipPath id={`win${c.slice(1)}${premium ? 'p' : ''}`}>
					<path d={win} />
				</clipPath>
			</defs>
			<path d={win} fill="#2a3040" />
			<g clipPath={`url(#win${c.slice(1)}${premium ? 'p' : ''})`}>{driver}</g>
			<path d={win} fill="#bcd8f0" opacity={0.22} />
			<path d={`${body} M ${win.slice(2)}`} fill={c} fillRule="evenodd" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d={win} fill="none" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<line x1={0} y1={premium ? -226 : -212} x2={0} y2={-148} stroke={OL} strokeWidth={8} />
			<path d={premium ? 'M -320 -70 L 336 -70' : 'M -296 -70 L 298 -70'} stroke={cSh} strokeWidth={16} />
			<path d={premium ? 'M -250 -130 Q 0 -150 260 -128' : 'M -260 -120 L 260 -112'} stroke="#fff" strokeWidth={5} opacity={0.35} fill="none" />
			<rect x={-40} y={-112} width={40} height={8} rx={4} fill={OL} opacity={0.6} />
			<rect x={120} y={-112} width={40} height={8} rx={4} fill={OL} opacity={0.6} />
			{old && (
				<g>
					<path d="M -200 -60 l 30 -10 l 20 14 M 150 -50 l 25 8" stroke="#7a4a2a" strokeWidth={8} opacity={0.7} />
					<circle cx={-120} cy={-90} r={14} fill="#8a5a2a" opacity={0.6} />
				</g>
			)}
			{[premium ? -210 : -190, premium ? 220 : 190].map((wx) => (
				<g key={wx} transform={`translate(${wx} -30)`}>
					<circle r={premium ? 58 : 52} fill="#1e1c1c" stroke={OL} strokeWidth={6} />
					<circle r={premium ? 36 : 28} fill={premium ? '#c8ccd4' : '#8a8680'} stroke={OL} strokeWidth={4} />
					<g transform={`rotate(${spin})`}>
						{[0, 72, 144, 216, 288].map((a) => <line key={a} x1={0} y1={0} x2={(premium ? 32 : 24) * Math.cos((a * Math.PI) / 180)} y2={(premium ? 32 : 24) * Math.sin((a * Math.PI) / 180)} stroke={OL} strokeWidth={premium ? 6 : 4} />)}
					</g>
				</g>
			))}
			<path d={premium ? 'M 300 -112 L 336 -104 L 334 -88 L 300 -94 Z' : 'M 280 -112 L 298 -110 L 298 -92 L 280 -94 Z'} fill="#fff6d0" stroke={OL} strokeWidth={3} />
			<rect x={premium ? -326 : -298} y={-112} width={16} height={22} fill="#d83a2a" stroke={OL} strokeWidth={3} />
			{lights && <path d="M 330 -100 L 760 -170 L 760 -20 Z" fill="#fff2c2" opacity={0.14} />}
			{old && <g opacity={0.5}>{[0, 1, 2].map((k) => <circle key={k} cx={250 + k * 20} cy={-160 - ((t * 60 + k * 40) % 120)} r={20 + k * 6} fill="#c8c4bc" />)}</g>}
		</g>
	);
};
/* road with scrolling scenery */
export const ROAD_Y = 1560;
export const Road: React.FC<{t: number; night?: boolean; speed?: number; children?: React.ReactNode}> = ({t, night, speed = 500, children}) => {
	const off = (t * speed) % 300;
	return (
		<g>
			{night ? <Sky id="roadn" top="#070a18" mid="#1a2040" bot="#3a3050" y0={-300} y1={1400} /> : <Sky id="roadd" top="#5a8ac8" mid="#a8c8e8" bot="#f2dcb0" y0={-300} y1={1400} />}
			{night &&
				Array.from({length: 22}).map((_, i) => {
					const bx = ((i * 110 - t * speed * 0.15) % 2600 + 2600) % 2600 - 700;
					const bh = 300 + rnd(i) * 500;
					return (
						<g key={i}>
							<rect x={bx} y={1380 - bh} width={100} height={bh} fill="#1a1c30" />
							{Array.from({length: 8}).map((__, j) => rnd(i * 13 + j) > 0.5 && <rect key={j} x={bx + 14 + (j % 3) * 26} y={1380 - bh + 30 + j * 36} width={14} height={18} fill="#ffd890" opacity={0.8} />)}
						</g>
					);
				})}
			{!night && <path d={`M -600 1300 Q ${-200 - ((t * speed * 0.05) % 400)} 1100 ${300 - ((t * speed * 0.05) % 400)} 1280 Q ${800 - ((t * speed * 0.05) % 400)} 1120 1800 1300 L 1800 1400 L -600 1400 Z`} fill="#7aa45a" />}
			<rect x={-600} y={1380} width={2400} height={100} fill={night ? '#1e2030' : '#8ab05a'} />
			{Array.from({length: 9}).map((_, i) => {
				const px = ((i * 300 - off * 1.0) % 2700 + 2700) % 2700 - 800;
				return night ? (
					<g key={i}>
						<rect x={px} y={1060} width={12} height={360} fill="#2a2a34" />
						<circle cx={px + 6} cy={1056} r={14} fill="#ffe0a0" />
						<Cone x={px + 6} y={1060} w={240} h={420} o={0.12} />
					</g>
				) : (
					<g key={i}>
						<rect x={px} y={1250} width={18} height={170} fill="#6a4a30" stroke={OL} strokeWidth={4} />
						<circle cx={px + 9} cy={1220} r={70} fill="#4a7a3a" stroke={OL} strokeWidth={5} />
					</g>
				);
			})}
			<rect x={-600} y={1470} width={2400} height={1000} fill={night ? '#22232a' : '#4a4a50'} />
			{Array.from({length: 12}).map((_, i) => <rect key={i} x={((i * 260 - off * 1.4) % 3120 + 3120) % 3120 - 900} y={1640} width={140} height={12} fill="#e8e4c8" opacity={0.8} />)}
			{children}
		</g>
	);
};

/* ================= cottage + cozy room ================= */
export const Cottage: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
	<g>
		<Sky id="cotsky" top="#2a2a5a" mid="#a8607a" bot="#f2a87a" y0={-300} y1={1300} />
		{Array.from({length: 10}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={100 + rnd(i + 5) * 400} r={2.5} fill="#fff" opacity={0.6 + 0.3 * Math.sin(t * 2 + i)} />)}
		<rect x={-300} y={1300} width={1700} height={700} fill="#4a6a3a" />
		<rect x={760} y={560} width={70} height={200} fill="#8a4a3a" stroke={OL} strokeWidth={6} />
		{[0, 1, 2].map((k) => <circle key={k} cx={795 + Math.sin(t + k) * 20 + k * 14} cy={520 - ((t * 40 + k * 60) % 220)} r={26 + k * 8} fill="#d8d0d8" opacity={0.5 - ((t * 40 + k * 60) % 220) / 500} />)}
		<path d="M 160 900 L 540 560 L 920 900 Z" fill="#8a3a32" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		<rect x={220} y={890} width={640} height={440} fill="#e8d8b8" stroke={OL} strokeWidth={8} />
		{[300, 640].map((wx) => (
			<g key={wx}>
				<rect x={wx} y={960} width={140} height={150} fill="#ffcf7a" stroke={OL} strokeWidth={7} />
				<rect x={wx} y={960} width={140} height={150} fill="#fff4c0" opacity={0.25 + 0.1 * Math.sin(t * 3 + wx)} />
				<line x1={wx + 70} y1={960} x2={wx + 70} y2={1110} stroke={OL} strokeWidth={5} />
				<line x1={wx} y1={1035} x2={wx + 140} y2={1035} stroke={OL} strokeWidth={5} />
				<rect x={wx - 10} y={1110} width={160} height={30} fill="#b85a6a" stroke={OL} strokeWidth={5} />
				{[0, 1, 2, 3].map((f) => <circle key={f} cx={wx + 10 + f * 40} cy={1104} r={14} fill={['#f2c230', '#e85a6a', '#f2efe8', '#e85a6a'][f]} stroke={OL} strokeWidth={3} />)}
				<Cone x={wx + 70} y={1140} w={260} h={180} o={0.18} />
			</g>
		))}
		<rect x={480} y={1140} width={120} height={190} fill="#6a4a30" stroke={OL} strokeWidth={7} />
		<circle cx={580} cy={1240} r={8} fill="#c8a24a" />
		<rect x={480} y={1140} width={120} height={190} fill="#ffd890" opacity={0} />
		{children}
		{Array.from({length: 22}).map((_, i) => <path key={i} d={`M ${-40 + i * 54} 1520 L ${-40 + i * 54} 1410 L ${-20 + i * 54} 1388 L ${0 + i * 54} 1410 L ${0 + i * 54} 1520 Z`} fill="#f2efe8" stroke={OL} strokeWidth={5} />)}
		<rect x={-100} y={1440} width={1300} height={16} fill="#f2efe8" stroke={OL} strokeWidth={4} />
		{Array.from({length: 9}).map((_, i) => (
			<g key={i}>
				<ellipse cx={30 + i * 130} cy={1560} rx={80} ry={50} fill="#3a6a2e" stroke={OL} strokeWidth={5} />
				{[0, 1, 2].map((f) => <circle key={f} cx={i * 130 + f * 30} cy={1540 - (f % 2) * 20} r={12} fill={['#f2c230', '#e85a6a', '#f2a6c8'][(i + f) % 3]} stroke={OL} strokeWidth={3} />)}
			</g>
		))}
		<path d="M 480 1700 L 500 1340 L 580 1340 L 620 1700 Z" fill="#c8a880" opacity={0.6} />
	</g>
);
export const CozyRoom: React.FC<{t: number; children?: React.ReactNode; chairFront?: React.ReactNode}> = ({t, children, chairFront}) => (
	<g>
		<rect x={-400} y={-200} width={1900} height={2400} fill="#a8745a" />
		{Array.from({length: 16}).map((_, i) => <line key={i} x1={-100 + i * 90} y1={-200} x2={-100 + i * 90} y2={1500} stroke="#b88468" strokeWidth={20} />)}
		{Array.from({length: 40}).map((_, i) => <circle key={i} cx={-60 + (i % 8) * 160} cy={120 + Math.floor(i / 8) * 260} r={10} fill="#c8946a" />)}
		<rect x={640} y={480} width={330} height={420} fill="#2a3a5a" stroke={OL} strokeWidth={10} />
		{Array.from({length: 8}).map((_, i) => <circle key={i} cx={660 + rnd(i) * 300} cy={500 + rnd(i + 3) * 200} r={3} fill="#fff" opacity={0.7} />)}
		<path d="M 640 900 Q 700 760 800 840 Q 880 760 970 880 L 970 900 Z" fill="#3a5a3a" />
		<line x1={805} y1={480} x2={805} y2={900} stroke="#e8e0d0" strokeWidth={12} />
		<path d="M 600 440 Q 640 700 610 960 L 560 960 Q 590 700 560 440 Z" fill="#c8545a" stroke={OL} strokeWidth={5} />
		<path d="M 1010 440 Q 970 700 1000 960 L 1050 960 Q 1020 700 1050 440 Z" fill="#c8545a" stroke={OL} strokeWidth={5} />
		{[[160, 420], [330, 470]].map(([px, py], i) => (
			<g key={i}>
				<rect x={px - 60} y={py - 70} width={120} height={140} fill="#8a5a34" stroke={OL} strokeWidth={5} />
				<rect x={px - 46} y={py - 56} width={92} height={112} fill={i ? '#f2c890' : '#c8d8e8'} />
			</g>
		))}
		<FamilyPhoto x={245} y={700} w={170} />
		<rect x={-300} y={1500} width={1700} height={600} fill="#6a4a32" />
		{Array.from({length: 10}).map((_, i) => <line key={i} x1={-300} y1={1540 + i * 50} x2={1400} y2={1540 + i * 50} stroke="#5a3e28" strokeWidth={5} />)}
		<ellipse cx={500} cy={1640} rx={460} ry={90} fill="#a83a3a" stroke={OL} strokeWidth={6} />
		<ellipse cx={500} cy={1640} rx={380} ry={66} fill="none" stroke="#e8b85a" strokeWidth={8} />
		{/* floor lamp */}
		<line x1={940} y1={1500} x2={940} y2={1020} stroke="#3a2a20" strokeWidth={12} />
		<path d="M 870 1030 L 1010 1030 L 980 940 L 900 940 Z" fill="#f2d090" stroke={OL} strokeWidth={6} />
		<circle cx={940} cy={1000} r={150} fill="#ffe0a0" opacity={0.16 + 0.03 * Math.sin(t * 5)} />
		<Cone x={940} y={1030} w={480} h={480} o={0.14} />
		{/* armchair back */}
		<path d="M 220 1530 L 210 1080 Q 220 980 420 980 Q 620 980 630 1080 L 620 1530 Z" fill="#5a7a6a" stroke={OL} strokeWidth={8} />
		<path d="M 260 1100 Q 420 1040 580 1100" stroke="#4a6858" strokeWidth={14} fill="none" />
		{children}
		<rect x={250} y={1330} width={340} height={120} rx={30} fill="#6a8a7a" stroke={OL} strokeWidth={7} />
		{[180, 600].map((ax) => <rect key={ax} x={ax} y={1210} width={80} height={320} rx={36} fill="#5a7a6a" stroke={OL} strokeWidth={7} />)}
		{chairFront}
		{/* side table + tea */}
		<rect x={700} y={1340} width={170} height={20} fill="#8a5a34" stroke={OL} strokeWidth={5} />
		<rect x={770} y={1360} width={26} height={150} fill="#8a5a34" stroke={OL} strokeWidth={5} />
		<path d="M 745 1340 L 750 1290 L 810 1290 L 815 1340 Z" fill="#f2efe8" stroke={OL} strokeWidth={4} />
		{[0, 1].map((k) => <path key={k} d={`M ${770 + k * 18} ${1280 - ((t * 30 + k * 20) % 50)} q 8 -14 0 -28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} />)}
	</g>
);
export const GiftBox: React.FC<{c?: string; r?: string; s?: number}> = ({c = '#c84a5a', r = '#f2c230', s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-60} y={-90} width={120} height={90} fill={c} stroke={OL} strokeWidth={5} />
		<rect x={-68} y={-110} width={136} height={26} fill={c} stroke={OL} strokeWidth={5} />
		<rect x={-10} y={-110} width={20} height={110} fill={r} stroke={OL} strokeWidth={3} />
		<path d="M 0 -110 q -40 -40 -50 -6 q 20 10 50 6 q 30 4 50 -6 q -10 -34 -50 6" fill={r} stroke={OL} strokeWidth={4} />
	</g>
);

/* ================= lake at dawn ================= */
export const LAKE_Y = 1180;
export const Lake: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => (
	<g>
		<Sky id="lakesky" top="#6a7ab0" mid="#f2b48a" bot="#ffe0b0" y0={-300} y1={LAKE_Y} />
		<circle cx={300} cy={1020} r={90} fill="#fff0c8" opacity={0.9} />
		<path d="M -300 1180 L -100 780 L 120 1000 L 360 720 L 620 1040 L 860 760 L 1180 1180 Z" fill="#7a7aa0" opacity={0.8} />
		<path d="M -300 1180 L 0 940 L 260 1100 L 520 900 L 760 1080 L 1000 900 L 1300 1180 Z" fill="#5a6a8a" />
		<path d="M -300 1180 Q 100 1120 300 1160 Q 600 1100 900 1170 L 1400 1180 Z" fill="#3a5a4a" />
		<rect x={-300} y={LAKE_Y} width={1700} height={800} fill="#5a7aa0" />
		{Array.from({length: 10}).map((_, i) => <rect key={i} x={300 - 60 + Math.sin(t * 1.5 + i) * 30 - i * 4} y={LAKE_Y + 20 + i * 30} width={120 + i * 8} height={7} rx={3} fill="#ffe8c0" opacity={0.6 - i * 0.05} />)}
		{children}
		{[0, 1, 2].map((i) => <rect key={i} x={-600 + ((t * 30 + i * 500) % 1800)} y={LAKE_Y - 40 + i * 70} width={900} height={60} rx={30} fill="#fff" opacity={0.18} />)}
		{Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${840 + i * 14} 1920 Q ${846 + i * 14 + Math.sin(t * 2 + i) * 6} 1700 ${850 + i * 14} ${1560 - (i % 3) * 60}`} stroke="#4a5a2a" strokeWidth={8} fill="none" />)}
		{front}
	</g>
);
export const Boat: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x} ${y + Math.sin(t * 1.8) * 6}) rotate(${Math.sin(t * 1.4) * 1.5})`}>
		<path d="M -300 -90 L 300 -90 Q 280 20 180 40 L -200 40 Q -290 20 -300 -90 Z" fill="#8a5a34" stroke={OL} strokeWidth={8} />
		<path d="M -296 -60 L 296 -60" stroke="#6a4226" strokeWidth={12} />
		<path d="M -260 -20 Q 0 -10 260 -20" stroke="#f2efe8" strokeWidth={10} opacity={0.6} fill="none" />
		<ellipse cx={0} cy={44} rx={320} ry={16} fill="#2a3a5a" opacity={0.4} />
	</g>
);

/* ================= city night / rooftop / modern house / plane ================= */
export const CityNight: React.FC<{t: number; children?: React.ReactNode; rail?: boolean}> = ({t, children, rail}) => (
	<g>
		<Sky id="citysky" top="#05081a" mid="#1a1e44" bot="#4a2a4a" y0={-300} y1={1500} />
		{Array.from({length: 30}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 30) * 900} r={2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
		{Array.from({length: 16}).map((_, i) => {
			const bx = -150 + i * 90;
			const bh = 350 + rnd(i + 7) * 650;
			return (
				<g key={i}>
					<rect x={bx} y={1500 - bh} width={84} height={bh} fill={i % 2 ? '#14162a' : '#1c1e36'} />
					{Array.from({length: Math.floor(bh / 46)}).map((__, j) =>
						[0, 1, 2].map((k) => rnd(i * 50 + j * 3 + k) > 0.45 && <rect key={`${j}${k}`} x={bx + 10 + k * 24} y={1500 - bh + 20 + j * 46} width={14} height={22} fill={rnd(j + k + i) > 0.7 ? '#9ad0ff' : '#ffd890'} opacity={0.85} />),
					)}
				</g>
			);
		})}
		{Array.from({length: 14}).map((_, i) => <circle key={i} cx={rnd(i + 90) * 1080} cy={1300 + rnd(i + 91) * 500} r={30 + rnd(i) * 40} fill={i % 2 ? '#ffc870' : '#ff8a6a'} opacity={0.12 + 0.05 * Math.sin(t * 2 + i)} />)}
		{rail && (
			<g>
				<rect x={-300} y={1480} width={1700} height={500} fill="#2a2a34" />
				<rect x={-300} y={1300} width={1700} height={180} fill="#8ab0d0" opacity={0.18} />
				<rect x={-300} y={1290} width={1700} height={14} fill="#c8ccd4" stroke={OL} strokeWidth={4} />
			</g>
		)}
		{children}
	</g>
);
export const HOUSE_FL = 1560;
export const ModernHouse: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
	<g>
		<Sky id="mhsky" top="#3a6ab0" mid="#f2b47a" bot="#ffe0a0" y0={-300} y1={1300} />
		<circle cx={180} cy={980} r={120} fill="#fff0c8" opacity={0.9} />
		{/* palm */}
		<path d="M 980 1560 Q 960 1200 1000 900" stroke="#6a4a30" strokeWidth={30} fill="none" />
		{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M 1000 900 q ${-160 + k * 80} ${-60 + Math.abs(k - 2) * 30} ${-220 + k * 110} ${60 + Math.abs(k - 2) * 50}`} stroke="#3a6a3a" strokeWidth={34} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.2 + k) * 3} 1000 900)`} />)}
		<rect x={60} y={900} width={600} height={660} fill="#f2efe8" stroke={OL} strokeWidth={8} />
		<rect x={360} y={700} width={520} height={360} fill="#e8e2d6" stroke={OL} strokeWidth={8} />
		<rect x={340} y={680} width={560} height={30} fill="#3a3a40" stroke={OL} strokeWidth={6} />
		<rect x={40} y={880} width={640} height={30} fill="#3a3a40" stroke={OL} strokeWidth={6} />
		<rect x={400} y={740} width={440} height={280} fill="#ffcf8a" stroke={OL} strokeWidth={6} />
		<rect x={110} y={960} width={500} height={540} fill="#ffcf8a" stroke={OL} strokeWidth={6} />
		{[0, 1, 2].map((k) => <line key={k} x1={110 + (k + 1) * 125} y1={960} x2={110 + (k + 1) * 125} y2={1500} stroke={OL} strokeWidth={5} />)}
		<path d="M 110 960 L 300 960 L 110 1200 Z" fill="#fff" opacity={0.2} />
		<rect x={150} y={1300} width={140} height={60} rx={14} fill="#c8a06a" opacity={0.7} />
		<rect x={-300} y={HOUSE_FL} width={1700} height={500} fill="#c8c0b0" />
		<rect x={-300} y={HOUSE_FL + 160} width={1700} height={180} fill="#3a9ac8" stroke={OL} strokeWidth={6} />
		{Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${-200 + i * 180 + Math.sin(t * 2 + i) * 20} ${HOUSE_FL + 200 + (i % 3) * 40} q 30 -10 60 0`} stroke="#bfe8f8" strokeWidth={6} fill="none" />)}
		{children}
	</g>
);
export const PlaneWindow: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={-300} y={-200} width={1700} height={2400} fill="#d8d0c4" />
		<defs>
			<clipPath id="pwin">
				<rect x={260} y={520} width={560} height={820} rx={240} />
			</clipPath>
		</defs>
		<rect x={220} y={480} width={640} height={900} rx={280} fill="#ece6dc" stroke={OL} strokeWidth={8} />
		<g clipPath="url(#pwin)">
			<Sky id="pwsky" top="#2a5aa8" mid="#7ab0e0" bot="#ffd8a0" y0={500} y1={1340} />
			{Array.from({length: 8}).map((_, i) => {
				const cx = ((rnd(i) * 900 - t * 120 * (0.6 + rnd(i + 4))) % 1100 + 1100) % 1100 - 10;
				return <ellipse key={i} cx={cx} cy={1000 + rnd(i + 2) * 320} rx={140 + rnd(i) * 80} ry={46 + rnd(i + 1) * 20} fill="#fff" opacity={0.85} />;
			})}
			<path d="M 260 1200 L 820 1090 L 820 1150 L 260 1290 Z" fill="#c8ccd4" stroke={OL} strokeWidth={6} />
		</g>
		<rect x={260} y={520} width={560} height={820} rx={240} fill="none" stroke="#bcb4a8" strokeWidth={16} />
		<rect x={300} y={430} width={480} height={60} rx={20} fill="#c8c0b4" stroke={OL} strokeWidth={5} />
	</g>
);

/* ================= rain street ================= */
export const STREET_Y = 1560;
export const RainStreet: React.FC<{t: number; children?: React.ReactNode; camX?: number}> = ({t, children, camX = 0}) => (
	<g>
		<Sky id="rainsky" top="#0a0e18" mid="#1e2634" bot="#2e3644" y0={-300} y1={1500} />
		{Array.from({length: 14}).map((_, i) => {
			const bx = -300 + i * 160 - camX * 0.4;
			const bh = 500 + rnd(i) * 500;
			return (
				<g key={i}>
					<rect x={bx} y={1460 - bh} width={150} height={bh} fill="#161c28" />
					{Array.from({length: 6}).map((__, j) => rnd(i * 7 + j) > 0.7 && <rect key={j} x={bx + 20 + (j % 3) * 40} y={1460 - bh + 40 + j * 70} width={20} height={26} fill="#ffd890" opacity={0.6} />)}
				</g>
			);
		})}
		{[0, 1, 2, 3].map((i) => {
			const px = -200 + i * 520 - camX;
			return (
				<g key={i}>
					<rect x={px} y={940} width={14} height={620} fill="#2a2e38" />
					<circle cx={px + 7} cy={936} r={16} fill="#ffe0a0" />
					<Cone x={px + 7} y={940} w={360} h={620} o={0.14} />
					<ellipse cx={px + 7} cy={STREET_Y + 60} rx={90} ry={16} fill="#ffe0a0" opacity={0.18} />
				</g>
			);
		})}
		<rect x={-400} y={STREET_Y} width={1900} height={500} fill="#1c2028" />
		{Array.from({length: 8}).map((_, i) => <ellipse key={i} cx={((i * 260 - camX) % 1900 + 1900) % 1900 - 300} cy={STREET_Y + 100 + (i % 3) * 60} rx={70} ry={8} fill="#5a6a80" opacity={0.4} />)}
		{children}
		{Array.from({length: 110}).map((_, i) => {
			const yy = ((rnd(i) * 1900 + t * 1400) % 2100) - 100;
			const xx = rnd(i + 200) * 1200 - 60;
			return <line key={i} x1={xx} y1={yy} x2={xx - 10} y2={yy + 46} stroke="#9ab0cc" strokeWidth={2.5} opacity={0.45} />;
		})}
	</g>
);

/* ================= family dinner ================= */
export const TABLE_Y = 1420;
export const Dinner: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
	<g>
		<rect x={-400} y={-200} width={1900} height={2400} fill="#6a4434" />
		{Array.from({length: 16}).map((_, i) => <line key={i} x1={-100 + i * 90} y1={-200} x2={-100 + i * 90} y2={1500} stroke="#74493a" strokeWidth={22} />)}
		<rect x={360} y={420} width={360} height={400} fill="#1a2240" stroke={OL} strokeWidth={10} />
		{Array.from({length: 10}).map((_, i) => <circle key={i} cx={380 + rnd(i) * 320} cy={440 + rnd(i + 3) * 300} r={3} fill="#fff" opacity={0.7} />)}
		<line x1={540} y1={420} x2={540} y2={820} stroke="#e8e0d0" strokeWidth={12} />
		{/* string lights */}
		{[0, 1].map((row) => (
			<g key={row}>
				<path d={`M -100 ${220 + row * 140} Q 540 ${360 + row * 140} 1180 ${220 + row * 140}`} stroke="#2a1c14" strokeWidth={4} fill="none" />
				{Array.from({length: 13}).map((_, i) => {
					const u = i / 12;
					const x = -100 + u * 1280;
					const y = 220 + row * 140 + 4 * (1 - (2 * u - 1) ** 2) * 140 * 0.5 * 2 * 0.5 * 2;
					return (
						<g key={i}>
							<circle cx={x} cy={y + 14} r={26} fill="#ffd890" opacity={0.18 + 0.08 * Math.sin(t * 3 + i + row)} />
							<circle cx={x} cy={y + 14} r={9} fill="#fff2c0" />
						</g>
					);
				})}
			</g>
		))}
		{children}
		<rect x={-100} y={TABLE_Y} width={1300} height={40} fill="#f2efe6" stroke={OL} strokeWidth={6} />
		<path d={`M -100 ${TABLE_Y + 40} L 1200 ${TABLE_Y + 40} L 1200 ${TABLE_Y + 380} L -100 ${TABLE_Y + 380} Z`} fill="#e8e2d4" stroke={OL} strokeWidth={6} />
		{Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${-100 + i * 100} ${TABLE_Y + 40} q 50 60 100 0`} stroke="#d8d0c0" strokeWidth={6} fill="none" />)}
		{/* food */}
		{[160, 360, 720, 920].map((px) => (
			<g key={px}>
				<ellipse cx={px} cy={TABLE_Y + 6} rx={70} ry={16} fill="#fff" stroke={OL} strokeWidth={4} />
				<ellipse cx={px} cy={TABLE_Y - 2} rx={40} ry={10} fill="#c87a3a" />
			</g>
		))}
		<g transform={`translate(540 ${TABLE_Y + 4})`}>
			<rect x={-90} y={-90} width={180} height={90} rx={10} fill="#f2e2c8" stroke={OL} strokeWidth={5} />
			<path d="M -90 -60 q 22 16 45 0 q 22 16 45 0 q 22 16 45 0 q 22 16 45 0" stroke="#e85a6a" strokeWidth={10} fill="none" />
			{[-50, 0, 50].map((cx) => (
				<g key={cx}>
					<rect x={cx - 5} y={-140} width={10} height={50} fill="#f2c230" stroke={OL} strokeWidth={3} />
					<ellipse cx={cx} cy={-150 + Math.sin(t * 9 + cx) * 2} rx={7} ry={13} fill="#ffb03a" />
					<circle cx={cx} cy={-150} r={30} fill="#ffd890" opacity={0.25} />
				</g>
			))}
		</g>
	</g>
);

export {lerpC, kf};
