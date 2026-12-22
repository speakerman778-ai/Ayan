import React from 'react';
import {GY, OL, R} from './ZontSets';

/* «Я уже умирал 47 раз»: квартира Юки и Юны. Плоский 2D как в «Соседе по парте», спокойные сине-кремовые цвета (розовое — только волосы Юны) */
export const MOON = 'M 20 -50 A 52 52 0 1 0 20 50 A 58 58 0 0 1 20 -50 Z';
const rn = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** окно с дождём: город в дымке, капли бегут по стеклу */
export const RainGlass: React.FC<{x: number; y: number; w: number; h: number; t: number; id: string; night?: boolean}> = ({x, y, w, h, t, id, night}) => (
	<g>
		<defs>
			<linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? '#1c2348' : '#a9bdd6'} /><stop offset="1" stopColor={night ? '#4a4878' : '#dfe6ee'} /></linearGradient>
			<clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
		</defs>
		<rect x={x} y={y} width={w} height={h} fill={`url(#${id}s)`} />
		<g clipPath={`url(#${id}c)`}>
			{Array.from({length: 9}).map((_, i) => {
				const bw = w / 6, bx = x - 20 + i * (w / 8), bh = h * (0.35 + 0.4 * rn(i));
				return <g key={i}><rect x={bx} y={y + h - bh} width={bw} height={bh} fill={night ? ['#262c56', '#2e3462'][i % 2] : ['#93a7c4', '#a2b4cd', '#879cba'][i % 3]} />
					{Array.from({length: Math.floor(bh / 46) * 2}).map((__, j) => <rect key={j} x={bx + 14 + (j % 2) * bw * 0.45} y={y + h - bh + 18 + Math.floor(j / 2) * 46} width={bw * 0.22} height={22} fill={rn(i * 9 + j) > 0.62 ? '#ffe2a4' : night ? '#3a4076' : '#7a90b0'} />)}</g>;
			})}
			<rect x={x} y={y} width={w} height={h} fill={night ? '#2c3266' : '#dbe5f0'} opacity={0.32} />
			{Array.from({length: 34}).map((_, i) => { const k = (rn(i) + t * (1.5 + rn(i + 3) * 0.7)) % 1, dx = x + rn(i + 60) * (w + 60) - k * 40; return <line key={i} x1={dx} y1={y - 60 + k * (h + 80)} x2={dx - 8} y2={y - 10 + k * (h + 80)} stroke="#f4f9ff" strokeWidth={3} opacity={0.6} strokeLinecap="round" />; })}
			{Array.from({length: 44}).map((_, i) => <ellipse key={i} cx={x + rn(i + 200) * w} cy={y + rn(i + 240) * h} rx={3 + 3 * rn(i + 5)} ry={4 + 4 * rn(i + 5)} fill="#f6faff" stroke="#6d84a6" strokeWidth={1.6} opacity={0.85} />)}
			{Array.from({length: 9}).map((_, i) => { const k = (rn(i + 90) + t * (0.08 + 0.1 * rn(i + 91))) % 1.2, dx = x + (i + 0.5) * (w / 9) + 6 * Math.sin(k * 20 + i), dy = y + k * h; return <g key={i}><path d={`M ${dx} ${dy} Q ${dx + 5} ${dy - 60} ${dx - 2} ${dy - 130}`} stroke="#f6faff" strokeWidth={5} opacity={0.45} fill="none" strokeLinecap="round" /><ellipse cx={dx} cy={dy} rx={7} ry={10} fill="#f6faff" stroke="#6d84a6" strokeWidth={2} /></g>; })}
			<path d={`M ${x + w * 0.1} ${y} L ${x + w * 0.3} ${y} L ${x - w * 0.1} ${y + h} L ${x - w * 0.3} ${y + h} Z M ${x + w * 0.75} ${y} L ${x + w * 0.84} ${y} L ${x + w * 0.44} ${y + h} L ${x + w * 0.35} ${y + h} Z`} fill="#fff" opacity={0.16} />
		</g>
		<rect x={x} y={y} width={w} height={h} fill="none" stroke={OL} strokeWidth={8} />
		<line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={OL} strokeWidth={24} /><line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#fffaf4" strokeWidth={14} />
		<line x1={x} y1={y + h * 0.36} x2={x + w} y2={y + h * 0.36} stroke={OL} strokeWidth={20} /><line x1={x} y1={y + h * 0.36} x2={x + w} y2={y + h * 0.36} stroke="#fffaf4" strokeWidth={11} />
		<R x={x - 34} y={y + h} w={w + 68} h={28} f="#fffaf4" r={6} sw={6} />
	</g>
);
export const Curtain: React.FC<{x: number; y: number; w: number; h: number; t: number; c?: string; sh?: string; flip?: boolean}> = ({x, y, w, h, t, c = '#c3cfe2', sh = '#97a8c6', flip}) => {
	const s = Math.sin(t * 0.9 + x) * 7;
	return (
		<g transform={flip ? `translate(${2 * x + w} 0) scale(-1 1)` : undefined}>
			<path d={`M ${x} ${y} L ${x + w} ${y} C ${x + w * 0.96} ${y + h * 0.3} ${x + w * 0.62} ${y + h * 0.45} ${x + w * 0.62 + s * 0.4} ${y + h * 0.6} C ${x + w * 0.64 + s} ${y + h * 0.8} ${x + w * 0.8 + s} ${y + h * 0.9} ${x + w * 0.84 + s} ${y + h} Q ${x + w * 0.6 + s} ${y + h + 16} ${x + w * 0.42 + s} ${y + h} Q ${x + w * 0.2 + s} ${y + h + 16} ${x} ${y + h} Z`} fill={c} stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			{[0.2, 0.42, 0.64].map((k, i) => <path key={i} d={`M ${x + w * k} ${y + 10} C ${x + w * k} ${y + h * 0.3} ${x + w * k * 0.72} ${y + h * 0.5} ${x + w * k * 0.7} ${y + h * 0.6} C ${x + w * k * 0.7 + s} ${y + h * 0.8} ${x + w * k + s} ${y + h * 0.9} ${x + w * k + s} ${y + h - 6}`} stroke={sh} strokeWidth={9} fill="none" strokeLinecap="round" />)}
			<path d={`M ${x - 6} ${y + h * 0.57} Q ${x + w * 0.4} ${y + h * 0.63} ${x + w * 0.66} ${y + h * 0.57} L ${x + w * 0.66} ${y + h * 0.61} Q ${x + w * 0.4} ${y + h * 0.67} ${x - 6} ${y + h * 0.61} Z`} fill="#f2e2a4" stroke={OL} strokeWidth={5} />
		</g>
	);
};
const Planks: React.FC<{c: string; c2: string}> = ({c, c2}) => (
	<g>
		<rect x={-600} y={GY} width={2400} height={900} fill={c} />
		{[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={-600} y1={GY + 20 + i * i * 22 + i * 46} x2={1800} y2={GY + 20 + i * i * 22 + i * 46} stroke={c2} strokeWidth={5} />{[0, 1, 2, 3, 4].map((k) => <line key={k} x1={-500 + k * 460 + (i % 2) * 210} y1={GY + 20 + i * i * 22 + i * 46} x2={-510 + k * 460 + (i % 2) * 210} y2={GY + 20 + (i + 1) * (i + 1) * 22 + (i + 1) * 46} stroke={c2} strokeWidth={4} />)}</g>)}
		<line x1={-600} y1={GY} x2={1800} y2={GY} stroke={OL} strokeWidth={7} />
	</g>
);
const Poster: React.FC<{x: number; y: number; w: number; h: number; kind: 'moon' | 'hills' | 'cat'}> = ({x, y, w, h, kind}) => (
	<g>
		<R x={x} y={y} w={w} h={h} f="#fffaf4" r={5} sw={6} />
		<rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} fill={kind === 'moon' ? '#3c4a78' : kind === 'hills' ? '#f4dcc0' : '#dfe8dc'} />
		{kind === 'moon' && <g><path d={MOON} transform={`translate(${x + w / 2} ${y + h * 0.42}) rotate(20) scale(${w / 170})`} fill="#f6e6a8" />{[[0.25, 0.25], [0.78, 0.3], [0.3, 0.75], [0.7, 0.8]].map(([a, b], i) => <circle key={i} cx={x + w * a} cy={y + h * b} r={4} fill="#fff" />)}</g>}
		{kind === 'hills' && <g><circle cx={x + w * 0.65} cy={y + h * 0.35} r={w * 0.13} fill="#f0a07a" /><path d={`M ${x + 14} ${y + h * 0.7} Q ${x + w * 0.35} ${y + h * 0.45} ${x + w * 0.6} ${y + h * 0.68} Q ${x + w * 0.8} ${y + h * 0.55} ${x + w - 14} ${y + h * 0.66} L ${x + w - 14} ${y + h - 14} L ${x + 14} ${y + h - 14} Z`} fill="#8aa6b8" /></g>}
	</g>
);
/** спальня: дождливое утро, свет через шторы. Окно слева, полка и лампа справа */
export const Bedroom47: React.FC<{t: number}> = ({t}) => (
	<g>
		<defs>
			<linearGradient id="r47w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6dfe0" /><stop offset="1" stopColor="#f4eae0" /></linearGradient>
			<linearGradient id="r47l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffdf0" stopOpacity={0.5} /><stop offset="1" stopColor="#fffdf0" stopOpacity={0} /></linearGradient>
			<radialGradient id="r47g"><stop offset="0" stopColor="#ffdf9a" stopOpacity={0.75} /><stop offset="1" stopColor="#ffdf9a" stopOpacity={0} /></radialGradient>
		</defs>
		<rect x={-600} y={-200} width={2400} height={GY + 200} fill="url(#r47w)" />
		{Array.from({length: 20}).map((_, i) => <rect key={i} x={-600 + i * 120} y={-200} width={60} height={GY + 200} fill="#fff" opacity={0.18} />)}
		<rect x={-600} y={GY - 44} width={2400} height={44} fill="#fffaf4" stroke={OL} strokeWidth={5} />
		<RainGlass x={-30} y={330} w={430} h={640} t={t} id="r47a" />
		<rect x={-130} y={262} width={640} height={16} rx={8} fill="#8a7466" stroke={OL} strokeWidth={5} />
		<Curtain x={-110} y={278} w={170} h={840} t={t} /><Curtain x={320} y={278} w={170} h={840} t={t} flip />
		<path d="M 20 330 L 400 330 L 1080 1600 L 420 1600 Z" fill="url(#r47l)" />
		<Poster x={560} y={470} w={150} h={200} kind="moon" /><Poster x={560} y={250} w={150} h={180} kind="hills" />
		{/* shelf with books, a plant and photos of the two of them */}
		{[430, 690].map((y, j) => (
			<g key={y}>
				<R x={770} y={y} w={340} h={22} f="#c59c78" r={4} sw={6} />
				{Array.from({length: j ? 5 : 7}).map((_, i) => <R key={i} x={784 + i * 27} y={y - 100 - ((i * 37) % 34)} w={25} h={100 + ((i * 37) % 34)} f={['#7a92b8', '#e8c27a', '#c8707a', '#8ab09a', '#efe6da', '#5e6a8c', '#b89ac8'][(i + j * 3) % 7]} r={3} sw={4} />)}
			</g>
		))}
		<g transform="translate(1024 430)"><path d="M -34 -46 L 34 -46 L 26 0 L -26 0 Z" fill="#fffaf4" stroke={OL} strokeWidth={5} />{[-34, -14, 10, 32].map((a, i) => <path key={i} d={`M ${a * 0.3} -46 Q ${a * 1.5 - 14} -90 ${a * 1.5} -${116 + (i % 2) * 22} Q ${a * 1.5 + 14} -90 ${a * 0.3} -46 Z`} fill={i % 2 ? '#7fae8c' : '#699a78'} stroke={OL} strokeWidth={4} />)}</g>
		<g transform="translate(990 690)"><R x={-56} y={-128} w={112} h={126} f="#fffaf4" r={4} sw={5} /><rect x={-44} y={-116} width={88} height={80} fill="#cfe0ee" /><circle cx={-18} cy={-62} r={19} fill="#f8cedb" stroke={OL} strokeWidth={3} /><circle cx={18} cy={-66} r={19} fill="#543e38" stroke={OL} strokeWidth={3} /></g>
		{/* bedside table with a lamp */}
		<circle cx={930} cy={1050} r={330} fill="url(#r47g)" />
		<R x={840} y={1240} w={230} h={320} f="#cfa884" r={8} sw={7} /><line x1={844} y1={1390} x2={1066} y2={1390} stroke={OL} strokeWidth={5} />{[1316, 1470].map((y) => <circle key={y} cx={955} cy={y} r={10} fill="#f2e2a4" stroke={OL} strokeWidth={4} />)}
		<g transform="translate(985 1240)"><path d="M -8 -140 L 8 -140 L 8 -16 L -8 -16 Z M -40 -16 L 40 -16 L 40 0 L -40 0 Z" fill="#8a7466" stroke={OL} strokeWidth={5} /><path d="M -44 -236 L 44 -236 L 72 -130 L -72 -130 Z" fill="#ffe6b0" stroke={OL} strokeWidth={6} strokeLinejoin="round" /></g>
		<Planks c="#cfae92" c2="#b28e72" />
		<ellipse cx={520} cy={1800} rx={760} ry={110} fill="#9fb0cc" stroke={OL} strokeWidth={6} /><ellipse cx={520} cy={1800} rx={690} ry={90} fill="none" stroke="#dfe6f0" strokeWidth={8} strokeDasharray="34 20" />
	</g>
);
/** кровать лицом к зрителю: спинка и подушки (за героем) */
export const BedBack: React.FC<{x: number; w: number; y: number; px?: number}> = ({x, w, y, px = x}) => (
	<g>
		<path d={`M ${x - w / 2 - 20} ${y + 240} L ${x - w / 2 - 20} ${y - 260} Q ${x - w / 2 - 20} ${y - 330} ${x - w / 2 + 60} ${y - 336} Q ${x} ${y - 372} ${x + w / 2 - 60} ${y - 336} Q ${x + w / 2 + 20} ${y - 330} ${x + w / 2 + 20} ${y - 260} L ${x + w / 2 + 20} ${y + 240} Z`} fill="#7e90b4" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
		{[-0.33, 0, 0.33].map((k) => <path key={k} d={`M ${x + k * w} ${y - 340} Q ${x + k * w + 8} ${y - 180} ${x + k * w} ${y}`} stroke="#64769c" strokeWidth={8} fill="none" />)}
		{[-0.33, 0, 0.33].map((k) => <circle key={k} cx={x + k * w} cy={y - 230} r={11} fill="#64769c" stroke={OL} strokeWidth={4} />)}
		<rect x={x - w / 2} y={y - 40} width={w} height={300} fill="#fbf6f0" stroke={OL} strokeWidth={8} />
		{[0].map((s) => <g key={s} transform={`translate(${px} ${y - 90}) scale(1.35 1.12) translate(${-x} ${-(y - 90)})`}><path d={`M ${x + s * w * 0.25 - w * 0.22} ${y - 170} Q ${x + s * w * 0.25} ${y - 192} ${x + s * w * 0.25 + w * 0.22} ${y - 170} Q ${x + s * w * 0.25 + w * 0.25} ${y - 80} ${x + s * w * 0.25 + w * 0.22} ${y + 8} L ${x + s * w * 0.25 - w * 0.22} ${y + 8} Q ${x + s * w * 0.25 - w * 0.25} ${y - 80} ${x + s * w * 0.25 - w * 0.22} ${y - 170} Z`} fill="#fffdf8" stroke={OL} strokeWidth={7} strokeLinejoin="round" /><path d={`M ${x + s * w * 0.25 - w * 0.16} ${y - 130} q 30 30 20 70 M ${x + s * w * 0.25 + w * 0.15} ${y - 134} q -26 34 -12 76`} stroke="#d8d2dc" strokeWidth={7} fill="none" strokeLinecap="round" /></g>)}
	</g>
);
/** одеяло поверх ног сидящего */
export const BedQuilt: React.FC<{x: number; w: number; y: number; bot?: number}> = ({x, w, y, bot = y + 460}) => {
	const l = x - w / 2 - 26, r = x + w / 2 + 26;
	return (
		<g>
			<ellipse cx={x} cy={bot + 10} rx={w * 0.58} ry={26} fill="#3a2a40" opacity={0.28} />
			<path d={`M ${l} ${y + 50} Q ${l + 60} ${y - 6} ${x - 150} ${y - 10} Q ${x - 90} ${y - 52} ${x - 10} ${y - 20} Q ${x + 80} ${y - 56} ${x + 150} ${y - 6} Q ${r - 60} ${y} ${r} ${y + 50} L ${r + 8} ${bot - 14} Q ${x + w * 0.25} ${bot + 14} ${x} ${bot - 6} Q ${x - w * 0.25} ${bot + 14} ${l - 8} ${bot - 14} Z`} fill="#5f76a8" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
			<path d={`M ${l} ${y + 50} Q ${l + 60} ${y - 6} ${x - 150} ${y - 10} Q ${x - 90} ${y - 52} ${x - 10} ${y - 20} Q ${x + 80} ${y - 56} ${x + 150} ${y - 6} Q ${r - 60} ${y} ${r} ${y + 50} L ${r} ${y + 118} Q ${r - 60} ${y + 66} ${x + 150} ${y + 62} Q ${x + 80} ${y + 16} ${x - 10} ${y + 50} Q ${x - 90} ${y + 18} ${x - 150} ${y + 58} Q ${l + 60} ${y + 62} ${l} ${y + 118} Z`} fill="#eef2f8" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d={`M ${x - 130} ${y + 86} Q ${x - 170} ${y + 220} ${x - 150} ${bot - 30} M ${x + 6} ${y + 80} Q ${x - 14} ${y + 230} ${x + 10} ${bot - 40} M ${x + 136} ${y + 90} Q ${x + 176} ${y + 230} ${x + 150} ${bot - 30} M ${l + 40} ${y + 150} Q ${l + 24} ${y + 260} ${l + 34} ${bot - 50} M ${r - 40} ${y + 150} Q ${r - 24} ${y + 260} ${r - 34} ${bot - 50}`} stroke="#465c8c" strokeWidth={9} fill="none" strokeLinecap="round" />
			{Array.from({length: 11}).map((_, i) => <path key={i} d={MOON} transform={`translate(${l + 70 + (i % 4) * (w / 4) + (Math.floor(i / 4) % 2) * 60} ${y + 176 + Math.floor(i / 4) * 100}) rotate(${20 + i * 13}) scale(.36)`} fill="#f2e2a4" />)}
		</g>
	);
};
/** кухня: шалфейные шкафчики, плита слева, окно с дождём */
export const Kitchen47: React.FC<{t: number}> = ({t}) => (
	<g>
		<defs><radialGradient id="k47g"><stop offset="0" stopColor="#ffe6a8" stopOpacity={0.8} /><stop offset="1" stopColor="#ffe6a8" stopOpacity={0} /></radialGradient></defs>
		<rect x={-600} y={-200} width={2400} height={GY + 200} fill="#f4ebe0" />
		{Array.from({length: 26}).map((_, i) => Array.from({length: 5}).map((__, j) => <rect key={`${i}_${j}`} x={-600 + i * 92} y={820 + j * 74} width={88} height={70} rx={5} fill={['#fffaf2', '#f6eee2', '#faf4ea'][(i * 2 + j) % 3]} stroke="#ddd0c0" strokeWidth={3} />))}
		<RainGlass x={330} y={330} w={440} h={450} t={t} id="k47a" />
		<rect x={280} y={296} width={540} height={14} rx={7} fill="#8a7466" stroke={OL} strokeWidth={4} />
		<path d={`M 290 310 L 810 310 L 810 ${410 + Math.sin(t) * 3} ${Array.from({length: 8}).map((_, i) => `Q ${778 - i * 65} ${446} ${745 - i * 65} ${410 + Math.sin(t + i) * 3}`).join(' ')} Z`} fill="#f4dcc0" stroke={OL} strokeWidth={6} />
		{[-190, 60, 830, 1080].map((x) => <g key={x}><R x={x} y={250} w={236} h={410} f="#9db6a4" r={6} sw={7} /><rect x={x + 26} y={278} width={184} height={354} rx={6} fill="none" stroke="#7f9a88" strokeWidth={7} /><circle cx={x + (x > 500 ? 40 : 196)} cy={600} r={10} fill="#f2e2a4" stroke={OL} strokeWidth={4} /></g>)}
		<R x={-190} y={700} w={440} h={18} f="#c59c78" sw={5} r={4} />
		{['#c8707a', '#f2d58a', '#8a9cc0', '#fffaf4'].map((c, i) => <g key={i}><path d={`M ${-10 + i * 62} 744 l 0 -14`} stroke={OL} strokeWidth={5} /><path d={`M ${-34 + i * 62} 744 L ${14 + i * 62} 744 L ${10 + i * 62} 800 L ${-30 + i * 62} 800 Z`} fill={c} stroke={OL} strokeWidth={5} strokeLinejoin="round" /></g>)}
		{/* pots on the sill */}
		{[390, 550, 700].map((x, i) => <g key={x}><path d={`M ${x - 26} 742 l 52 0 l -8 40 l -36 0 Z`} fill={['#e0a084', '#8a9cc0', '#f2d58a'][i]} stroke={OL} strokeWidth={4} />{[-16, 0, 16].map((a, k) => <path key={k} d={`M ${x + a * 0.5} 742 Q ${x + a * 1.8 - 9} 714 ${x + a * 1.6} ${690 - (k % 2) * 14} Q ${x + a * 1.8 + 9} 716 ${x + a * 0.5} 742 Z`} fill="#7fae8c" stroke={OL} strokeWidth={3} />)}</g>)}
		<R x={-600} y={1186} w={2400} h={36} f="#e6d2b8" r={4} sw={7} /><rect x={-600} y={1222} width={2400} height={GY - 1222} fill="#9db6a4" stroke={OL} strokeWidth={6} />
		{Array.from({length: 9}).map((_, i) => <g key={i}><rect x={-590 + i * 250} y={1246} width={226} height={330} rx={6} fill="#a9c0b0" stroke={OL} strokeWidth={5} /><rect x={-520 + i * 250} y={1270} width={86} height={14} rx={7} fill="#f2e2a4" stroke={OL} strokeWidth={3} /></g>)}
		{/* stove with a pan */}
		<R x={-90} y={1172} w={300} h={16} f="#3a3440" r={4} sw={4} /><path d="M -40 1168 l 10 -44 l 140 0 l 10 44 Z" fill="#5a5666" stroke={OL} strokeWidth={5} /><line x1={118} y1={1138} x2={212} y2={1124} stroke={OL} strokeWidth={14} strokeLinecap="round" />
		{[0, 1, 2].map((i) => { const k = ((t * 0.5 + i / 3) % 1); return <path key={i} d={`M ${0 + i * 40} ${1110 - k * 90} q 16 -22 0 -44 q -16 -22 0 -44`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.7 * Math.sin(Math.PI * k)} strokeLinecap="round" />; })}
		{/* kettle, jars */}
		<g transform="translate(930 1186)"><path d="M -60 0 Q -74 -96 0 -100 Q 74 -96 60 0 Z" fill="#c8707a" stroke={OL} strokeWidth={6} /><path d="M -44 -84 Q 0 -166 44 -84" stroke={OL} strokeWidth={11} fill="none" /><path d="M 58 -50 L 98 -84" stroke={OL} strokeWidth={16} strokeLinecap="round" /><path d="M -40 -30 Q -44 -70 -20 -82" stroke="#f0b0b0" strokeWidth={8} fill="none" strokeLinecap="round" /></g>
		{/* hanging lamp over the table */}
		<circle cx={540} cy={640} r={420} fill="url(#k47g)" opacity={0.55} />
		<Planks c="#d8bc9c" c2="#bc9c7c" />
	</g>
);
/** стол перед героями: крышка с торцом и ножки */
export const Table47: React.FC<{x?: number; y: number; w?: number; children?: React.ReactNode}> = ({x = 540, y, w = 900, children}) => (
	<g>
		<ellipse cx={x} cy={y + 480} rx={w * 0.5} ry={30} fill="#3a2a30" opacity={0.25} />
		{[-1, 1].map((s) => <path key={s} d={`M ${x + s * w * 0.42} ${y + 70} L ${x + s * w * 0.42 + s * 14} ${y + 480} l ${-s * 40} 0 L ${x + s * w * 0.42 - s * 50} ${y + 70} Z`} fill="#a87a58" stroke={OL} strokeWidth={7} strokeLinejoin="round" />)}
		<path d={`M ${x - w * 0.46} ${y - 60} L ${x + w * 0.46} ${y - 60} L ${x + w * 0.5} ${y + 40} L ${x - w * 0.5} ${y + 40} Z`} fill="#d8a880" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		{[-34, -8, 18].map((d, i) => <path key={i} d={`M ${x - w * 0.4 + i * 60} ${y + d} Q ${x - 60} ${y + d + 7} ${x + w * 0.36 - i * 80} ${y + d - 2}`} stroke="#c08e66" strokeWidth={5} fill="none" strokeLinecap="round" />)}
		<path d={`M ${x - w * 0.5} ${y + 40} L ${x + w * 0.5} ${y + 40} L ${x + w * 0.5} ${y + 80} L ${x - w * 0.5} ${y + 80} Z`} fill="#bc8a64" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		{children}
	</g>
);
/** спинка стула за сидящим */
export const ChairBack: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g>
		{[-1, 1].map((s) => <path key={s} d={`M ${x + s * 118} ${y} L ${x + s * 112} ${y + 700}`} stroke={OL} strokeWidth={36} strokeLinecap="round" />)}{[-1, 1].map((s) => <path key={s} d={`M ${x + s * 118} ${y} L ${x + s * 112} ${y + 700}`} stroke="#a87a58" strokeWidth={22} strokeLinecap="round" />)}
		{[20, 110, 200].map((d) => <R key={d} x={x - 112} y={y + d} w={224} h={42} f="#c08e66" r={14} sw={7} />)}
		<path d={`M ${x - 140} ${y + 340} L ${x + 140} ${y + 340} L ${x + 150} ${y + 384} L ${x - 150} ${y + 384} Z`} fill="#c08e66" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
	</g>
);
/** край одеяла, прижатый к груди двумя руками: L — расстояние между ладонями */
export const QuiltGrab: React.FC<{L: number}> = ({L}) => {
	const h = L / 2, top = `M ${-h - 34} 6 Q ${-h - 14} -30 ${-h + 12} -14 Q ${-h * 0.4} 26 0 12 Q ${h * 0.4} 26 ${h - 12} -14 Q ${h + 14} -30 ${h + 34} 6`;
	return (
		<g>
			<path d={`${top} Q ${h + 96} 130 ${h + 150} 380 L ${-h - 150} 380 Q ${-h - 96} 130 ${-h - 34} 6 Z`} fill="#5f76a8" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
			<path d={`${top} Q ${h + 50} 40 ${h + 64} 74 Q ${h * 0.5} 96 0 78 Q ${-h * 0.5} 96 ${-h - 64} 74 Q ${-h - 50} 40 ${-h - 34} 6 Z`} fill="#eef2f8" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<path d={`M ${-h} 104 Q ${-h - 26} 200 ${-h - 46} 330 M ${-h * 0.35} 104 Q ${-h * 0.4} 210 ${-h * 0.46} 330 M ${h * 0.35} 104 Q ${h * 0.4} 210 ${h * 0.46} 330 M ${h} 104 Q ${h + 26} 200 ${h + 46} 330`} stroke="#465c8c" strokeWidth={8} fill="none" strokeLinecap="round" />
			{[[-0.7, 170], [0, 200], [0.7, 170]].map(([k, y], i) => <path key={i} d={MOON} transform={`translate(${k * h * 1.2} ${y}) rotate(${20 + i * 15}) scale(.34)`} fill="#f2e2a4" />)}
		</g>
	);
};
/** тарелка с омлетом (без лука) и вилкой */
export const Omelette: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<ellipse cx={0} cy={10} rx={128} ry={34} fill="#5a3a30" opacity={0.25} />
		<ellipse rx={124} ry={34} fill="#fffdf8" stroke={OL} strokeWidth={6} /><ellipse cy={-2} rx={92} ry={22} fill="#eee8ea" />
		<path d="M -84 -4 Q -84 -46 -16 -48 Q 66 -50 84 -12 Q 88 10 20 14 Q -70 16 -84 -4 Z" fill="#f8d060" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<path d="M -70 -2 Q 0 14 74 -8" stroke="#e0a83c" strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M -46 -32 Q 0 -44 44 -34" stroke="#ffeaa8" strokeWidth={8} fill="none" strokeLinecap="round" />
		{[[-30, -20], [8, -28], [40, -18], [-6, -8]].map(([a, b], i) => <path key={i} d={`M ${a} ${b} l 9 -5`} stroke="#5e9a68" strokeWidth={6} strokeLinecap="round" />)}
	</g>
);
/** кружка с чаем; начало координат — центр кружки */
export const Mug: React.FC<{t: number; steam?: number}> = ({t, steam = 1}) => (
	<g>
		<path d="M 38 -26 Q 78 -24 70 12 Q 62 36 34 28" fill="none" stroke={OL} strokeWidth={20} /><path d="M 38 -26 Q 78 -24 70 12 Q 62 36 34 28" fill="none" stroke="#8a9cc0" strokeWidth={9} />
		<path d="M -44 -46 L 44 -46 L 38 44 Q 0 56 -38 44 Z" fill="#8a9cc0" stroke={OL} strokeWidth={6} strokeLinejoin="round" /><ellipse cy={-46} rx={44} ry={11} fill="#b8743c" stroke={OL} strokeWidth={5} />
		<path d={MOON} transform="translate(-4 4) rotate(20) scale(.42)" fill="#f6e6a8" />
		{steam > 0 && [0, 1].map((i) => { const k = ((t * 0.5 + i / 2) % 1); return <path key={i} d={`M ${-14 + i * 26} ${-58 - k * 50} q 12 -16 0 -32 q -12 -16 0 -32`} stroke="#fff" strokeWidth={7} fill="none" opacity={0.75 * Math.sin(Math.PI * k)} strokeLinecap="round" />; })}
	</g>
);
/** блокнот Юны: тёмный, с полумесяцем; начало — середина нижнего края */
export const MoonBook: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<R x={-56} y={-150} w={112} h={150} f="#34406a" r={8} sw={6} /><rect x={-56} y={-150} width={16} height={150} rx={6} fill="#26305200" stroke={OL} strokeWidth={4} /><path d={MOON} transform="translate(8 -82) rotate(20) scale(.6)" fill="#f2e2a4" /><path d="M 40 -150 L 40 0" stroke="#c8707a" strokeWidth={7} />
	</g>
);
/** старый ноутбук во весь кадр: children рисуются на экране 860×660 */
export const LAP = {x: 110, y: 520, w: 860, h: 660};
export const LaptopView: React.FC<{children?: React.ReactNode; over?: React.ReactNode}> = ({children, over}) => {
	const {x, y, w, h} = LAP;
	return (
		<g>
			<defs>
				<clipPath id="lapc"><rect x={x} y={y} width={w} height={h} rx={10} /></clipPath>
				<radialGradient id="lapg" cx="0.5" cy="0.44" r="0.6"><stop offset="0" stopColor="#5a7aae" stopOpacity={0.75} /><stop offset="1" stopColor="#0e1228" stopOpacity={0} /></radialGradient>
				<pattern id="laps" width={8} height={6} patternUnits="userSpaceOnUse"><rect width={8} height={2} fill="#bfe0ff" opacity={0.1} /></pattern>
			</defs>
			<rect width={1080} height={1920} fill="#131731" />
			{/* wall of photos and threads behind, in the dark */}
			{Array.from({length: 24}).map((_, i) => <g key={i} transform={`translate(${40 + (i % 6) * 190} ${60 + Math.floor(i / 6) * 230}) rotate(${(rn(i) - 0.5) * 16})`}><rect x={-60} y={-70} width={130} height={156} fill="#39426e" stroke="#0c0f22" strokeWidth={5} /><rect x={-48} y={-58} width={106} height={106} fill="#242b52" /><circle cx={5} cy={-6} r={26} fill="#4a5488" /><path d="M -34 48 Q 5 8 44 48 Z" fill="#4a5488" /></g>)}
			<rect width={1080} height={1500} fill="url(#lapg)" />
			<path d="M -20 1330 L 1100 1330 L 1100 1940 L -20 1940 Z" fill="#2a2744" stroke="#0c0f22" strokeWidth={8} /><path d="M 60 1330 L 1020 1330 L 1090 1560 L -10 1560 Z" fill="#7a9ad0" opacity={0.16} />
			<rect x={x - 46} y={y - 46} width={w + 92} height={h + 116} rx={30} fill="#3c4058" stroke={OL} strokeWidth={10} /><rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={14} fill="#14172a" />
			<circle cx={540} cy={y - 30} r={7} fill="#7ae0a0" /><path d={`M ${x - 30} ${y - 10} L ${x - 30} ${y + 200}`} stroke="#666c8c" strokeWidth={6} strokeLinecap="round" />
			<g clipPath="url(#lapc)">{children}<rect x={x} y={y} width={w} height={h} fill="url(#laps)" />{over}<path d={`M ${x} ${y} L ${x + 260} ${y} L ${x + 20} ${y + h} L ${x} ${y + h} Z`} fill="#fff" opacity={0.06} /></g>
			{/* keyboard */}
			<path d={`M ${x - 40} ${y + h + 70} L ${x + w + 40} ${y + h + 70} L ${x + w + 110} ${y + h + 400} L ${x - 110} ${y + h + 400} Z`} fill="#4a4f6a" stroke={OL} strokeWidth={10} strokeLinejoin="round" />
			{[0, 1, 2, 3].map((r) => Array.from({length: 12}).map((_, i) => { const y0 = y + h + 96 + r * 44, ww = (w + 40 + r * 18) / 12, x0 = 540 - (w + 40 + r * 18) / 2 + i * ww; return <rect key={`${r}_${i}`} x={x0 + 4} y={y0} width={ww - 8} height={34} rx={6} fill={rn(r * 12 + i) > 0.86 ? '#2a2e48' : '#343956'} stroke="#1a1d33" strokeWidth={3} />; }))}
			<rect x={420} y={y + h + 286} width={240} height={90} rx={10} fill="#3e4360" stroke="#1a1d33" strokeWidth={4} />
			<path d={`M ${x + w - 30} ${y + h + 20} l 60 6 l -4 52 l -58 -8 Z`} fill="#f2e2a4" stroke={OL} strokeWidth={5} /><path d={MOON} transform={`translate(${x + w - 2} ${y + h + 50}) scale(.3)`} fill="#c8707a" />
		</g>
	);
};
