import React from 'react';
import {COND} from '../antarctica/Dusk';
import {AnimeFig} from './AnimeFig';
import {CAST} from './Cast';
import {MOON} from './Raz47Sets';
import {GY, HEART, OL, R} from './ZontSets';

/* «Я уже умирал 47 раз»: коридор, тайная комната, вставки (блокнот, телефон, дорога) */
const rn = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };
const cl = (v: number) => Math.max(0, Math.min(1, v));

/** маленький портрет Юки/пары для фото; коробка w×h с началом в левом верхнем углу */
export const Snap: React.FC<{w: number; h: number; kind: number; id: string; dark?: boolean}> = ({w, h, kind, id, dark}) => {
	const bg = [['#bfe0f4', '#a8d0a0'], ['#f6d6b0', '#d89a7a'], ['#2c3866', '#4a5a94'], ['#f2e2ec', '#d8b4c4'], ['#d4e6ea', '#8ab0c4']][kind % 5];
	const two = kind % 5 !== 3, k = h / 640;
	return (
		<g>
			<clipPath id={id}><rect width={w} height={h} /></clipPath>
			<g clipPath={`url(#${id})`}>
				<rect width={w} height={h} fill={bg[0]} /><rect y={h * 0.62} width={w} height={h * 0.4} fill={bg[1]} />
				{kind % 5 === 0 && <g><circle cx={w * 0.8} cy={h * 0.2} r={h * 0.08} fill="#fff2b0" />{[0.1, 0.34, 0.9].map((x, i) => <g key={i}><rect x={w * x - 6 * k} y={h * 0.45} width={12 * k} height={h * 0.25} fill="#8a6a52" /><circle cx={w * x} cy={h * 0.4} r={h * 0.12} fill="#86b884" /></g>)}</g>}
				{kind % 5 === 1 && <g><path d={`M 0 ${h * 0.62} Q ${w * 0.3} ${h * 0.4} ${w * 0.55} ${h * 0.6} Q ${w * 0.8} ${h * 0.42} ${w} ${h * 0.6} L ${w} ${h * 0.7} L 0 ${h * 0.7} Z`} fill="#8aa0c0" /><circle cx={w * 0.5} cy={h * 0.36} r={h * 0.1} fill="#f49a6a" /></g>}
				{kind % 5 === 2 && Array.from({length: 26}).map((_, i) => <circle key={i} cx={rn(i) * w} cy={rn(i + 40) * h * 0.6} r={(2 + 4 * rn(i + 9)) * k} fill={['#ffe28a', '#ff9ab8', '#9ae0f4'][i % 3]} />)}
				{kind % 5 === 4 && <path d={`M 0 ${h * 0.66} q ${w * 0.12} -16 ${w * 0.25} 0 t ${w * 0.25} 0 t ${w * 0.25} 0 t ${w * 0.25} 0`} stroke="#fff" strokeWidth={8 * k} fill="none" />}
				<AnimeFig who="boy" x={w * (two ? 0.33 : 0.5)} y={h * 0.5 + 3610 * 0.34 * k} s={0.34 * k} o={CAST.yuki.o} lk={CAST.yuki.lk} t={0.6 + kind * 0.13} expr={two ? 'happy' : 'calm'} tilt={two ? 7 : kind * 3 - 8} look={two ? 0.3 : 0.7} speak={false} />
				{two && <AnimeFig who="girl" x={w * 0.68} y={h * 0.54 + 3610 * 0.33 * k} s={0.33 * k} o={CAST.yuna.o} lk={CAST.yuna.lk} t={0.6} expr={kind % 2 ? 'tender' : 'happy'} tilt={-8} speak={false} />}
				{dark && <rect width={w} height={h} fill="#16204a" opacity={0.42} />}
			</g>
			<rect width={w} height={h} fill="none" stroke={OL} strokeWidth={5} />
		</g>
	);
};
/** телефон с фотографиями: p — номер кадра с дробью (листание) */
export const PhonePhotos: React.FC<{p: number; t: number}> = ({p}) => {
	const i = Math.floor(p), f = p - i, e = f < 0.6 ? 0 : ((f - 0.6) / 0.4) ** 2 * (3 - 2 * ((f - 0.6) / 0.4));
	return (
		<g transform="translate(200 500)">
			<rect x={-26} y={-26} width={732} height={992} rx={76} fill="#34406a" stroke={OL} strokeWidth={10} /><rect x={-6} y={-6} width={692} height={952} rx={60} fill="#14172a" />
			<clipPath id="r47ph"><rect width={680} height={940} rx={52} /></clipPath>
			<g clipPath="url(#r47ph)">
				<rect width={680} height={940} fill="#1c2036" />
				{[0, 1].map((d) => <g key={i + d} transform={`translate(${(d - e) * 700} 110)`}><Snap w={680} h={700} kind={[0, 1, 2, 4, 0][(i + d) % 5]} id={`r47s${(i + d) % 5}`} /></g>)}
				<rect width={680} height={110} fill="#1c2036" /><text x={340} y={74} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#fff">{['Прогулка', 'Поездка в горы', 'Новый год', 'Море'][i % 4]}</text>
				<rect y={810} width={680} height={130} fill="#1c2036" />{[0, 1, 2, 3].map((k) => <circle key={k} cx={280 + k * 40} cy={850} r={8} fill={k === i % 4 ? '#fff' : '#5a6290'} />)}<path d={HEART} transform="translate(340 912) scale(1.5)" fill="#ff7a9a" />
			</g>
			<rect x={270} y={14} width={140} height={30} rx={15} fill="#0c0e1c" />
		</g>
	);
};
/** страница блокнота: 46 отметок + последняя рисуется (k 0..1); pen — кисть с ручкой ведёт линию */
export const TallyPage: React.FC<{k: number}> = ({k}) => {
	const pos = (n: number) => { const g = Math.floor(n / 5), i = n % 5; return {x: 210 + (g % 4) * 172, y: 730 + Math.floor(g / 4) * 210, i}; };
	const mark = (n: number, q = 1) => { const {x, y, i} = pos(n), j = (rn(n) - 0.5) * 8; const a = i < 4 ? [x + i * 26 + j, y - 62 + j] : [x - 20, y + 48], b = i < 4 ? [x + i * 26 - j, y + 62] : [x + 100, y - 48]; return <line key={n} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * q} y2={a[1] + (b[1] - a[1]) * q} stroke={n === 46 ? '#c8304a' : '#34406a'} strokeWidth={n === 46 ? 13 : 9} strokeLinecap="round" />; };
	const p = pos(46), px = p.x + p.i * 26, py = p.y - 62 + 124 * cl(k);
	return (
		<g>
			<rect width={1080} height={1920} fill="#5f76a8" />{Array.from({length: 26}).map((_, i) => <path key={i} d={MOON} transform={`translate(${rn(i) * 1080} ${rn(i + 30) * 1920}) rotate(${i * 40}) scale(.7)`} fill="#7d92c0" />)}
			<g transform="rotate(-2 540 1000)">
				<rect x={74} y={520} width={940} height={1190} rx={26} fill="#1c1428" opacity={0.35} />
				<rect x={60} y={500} width={940} height={1190} rx={26} fill="#34406a" stroke={OL} strokeWidth={10} /><rect x={92} y={524} width={882} height={1140} rx={12} fill="#fffaf0" stroke={OL} strokeWidth={6} />
				{Array.from({length: 17}).map((_, i) => <line key={i} x1={150} y1={650 + i * 58} x2={950} y2={650 + i * 58} stroke="#cfd8ea" strokeWidth={3} />)}<line x1={150} y1={530} x2={150} y2={1660} stroke="#f0b0b8" strokeWidth={4} />
				{Array.from({length: 13}).map((_, i) => <circle key={i} cx={112} cy={580 + i * 84} r={11} fill="#34406a" />)}
				<path d={MOON} transform="translate(880 600) rotate(20) scale(.7)" fill="#f2e2a4" stroke={OL} strokeWidth={5} />
				{Array.from({length: 46}).map((_, n) => mark(n))}{k > 0 && mark(46, cl(k))}
				{/* hand with a pen */}
				<g transform={`translate(${px + Math.max(0, k - 1) * 260} ${py + Math.max(0, k - 1) * 200})`}>
					<path d="M 176 150 L 760 620 L 620 820 L 90 260 Z" fill="#fffcf8" stroke={OL} strokeWidth={10} strokeLinejoin="round" /><path d="M 196 176 L 116 268 L 158 312 L 246 214 Z" fill="#e2dae0" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
					<path d="M 0 0 L 20 14 L 176 -96 L 158 -122 Z" fill="#34406a" stroke={OL} strokeWidth={7} strokeLinejoin="round" /><path d="M 0 0 L 24 -18 L 32 6 Z" fill="#f2e2a4" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
					<path d="M 50 0 Q 90 -46 150 -20 Q 220 30 214 120 Q 190 210 116 206 Q 50 170 40 90 Q 34 34 50 0 Z" fill="#f9dcca" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
					{[[46, 6, 104, -22], [44, 58, 116, 36], [52, 108, 124, 92]].map(([x, y, a, b], i) => <path key={i} d={`M ${a} ${b} Q ${x + 10} ${y - 20} ${x} ${y} Q ${x + 8} ${y + 26} ${a + 6} ${b + 40}`} fill="#f9dcca" stroke={OL} strokeWidth={7} strokeLinejoin="round" />)}
					<circle cx={98} cy={60} r={13} fill="none" stroke="#e8eef4" strokeWidth={8} />
				</g>
			</g>
		</g>
	);
};
/** мокрая ночная дорога: фары летят на зрителя. k 0..1 приближение */
export const RoadNight: React.FC<{t: number; k: number}> = ({t, k}) => {
	const s = 0.25 + k * k * 2.6, y = 860 + k * 160;
	return (
		<g>
			<defs><radialGradient id="r47hl"><stop offset="0" stopColor="#fffbe0" /><stop offset="0.25" stopColor="#ffeeb0" stopOpacity={0.8} /><stop offset="1" stopColor="#ffeeb0" stopOpacity={0} /></radialGradient><linearGradient id="r47n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1030" /><stop offset="1" stopColor="#2c2c5c" /></linearGradient></defs>
			<rect width={1080} height={1920} fill="url(#r47n)" />
			{Array.from({length: 10}).map((_, i) => <g key={i}><rect x={i * 116 - 20} y={860 - 180 - 240 * rn(i)} width={104} height={460} fill={i % 2 ? '#1a1e44' : '#20254e'} />{[0, 1, 2, 3].map((j) => <rect key={j} x={i * 116 + 4 + (j % 2) * 40} y={720 + Math.floor(j / 2) * 54} width={20} height={28} fill={rn(i * 4 + j) > 0.5 ? '#ffd88a' : '#2c3264'} />)}</g>)}
			<path d="M 420 880 L 660 880 L 1500 1920 L -420 1920 Z" fill="#2a2c4c" stroke={OL} strokeWidth={8} />
			{[0, 1, 2, 3].map((i) => { const q = ((i / 4 + t * 0.8) % 1) ** 2; return <path key={i} d={`M ${540 - 5 - q * 26} ${890 + q * 1000} l ${10 + q * 52} 0 l ${4 + q * 10} ${20 + q * 140} l ${-18 - q * 72} 0 Z`} fill="#e8ecf8" opacity={0.8} />; })}
			{[-1, 1].map((d) => <g key={d}><ellipse cx={540 + d * 105 * s} cy={y + 470 * s * 0.6} rx={46 * s} ry={260 * s} fill="#ffeeb0" opacity={0.28} /></g>)}
			<g transform={`translate(540 ${y}) scale(${s})`}><path d="M -160 60 L -150 -20 Q -140 -40 -110 -44 L -84 -120 Q -78 -134 -60 -134 L 60 -134 Q 78 -134 84 -120 L 110 -44 Q 140 -40 150 -20 L 160 60 Z" fill="#16182e" stroke={OL} strokeWidth={8} /><path d="M -78 -48 L -58 -116 L 58 -116 L 78 -48 Z" fill="#3a4274" /><rect x={-60} y={6} width={120} height={26} rx={6} fill="#3a3e5c" /></g>
			{[-1, 1].map((d) => <circle key={d} cx={540 + d * 118 * s} cy={y} r={210 * s} fill="url(#r47hl)" />)}
			{Array.from({length: 60}).map((_, i) => { const q = (rn(i) + t * (2 + rn(i + 3))) % 1; return <line key={i} x1={rn(i + 60) * 1140 - q * 60} y1={-80 + q * 2050} x2={rn(i + 60) * 1140 - q * 60 - 14} y2={q * 2050} stroke="#cfdcff" strokeWidth={4} opacity={0.5} strokeLinecap="round" />; })}
		</g>
	);
};
/** осколки стекла поверх кадра */
export const Shards: React.FC<{k: number}> = ({k}) => <g>{Array.from({length: 40}).map((_, i) => { const a = i * 2.4 + rn(i + 50), r = 40 + 420 * rn(i + 21) + k * (260 + 1100 * rn(i)), s = 0.5 + 2.6 * rn(i + 7) ** 2; return <path key={i} d="M 0 -40 L 26 10 L -4 40 L -24 4 Z" transform={`translate(${540 + Math.cos(a) * r} ${960 + Math.sin(a) * r * 1.3}) rotate(${i * 50 + k * 220 * (rn(i + 2) - 0.5)}) scale(${s})`} fill={i % 2 ? '#e4f2ff' : '#b4cdf0'} stroke="#fff" strokeWidth={4} opacity={0.85} />; })}</g>;

/** коридор в перспективе: дверь в конце, открыта на open 0..1, холодный свет */
export const Corridor47: React.FC<{t: number; open?: number; cold?: number}> = ({t, open = 0.25, cold = 1}) => {
	const gl = cold * (0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 3.1));
	return (
		<g>
			<defs>
				<linearGradient id="r47cl" x1="0" x2="1"><stop offset="0" stopColor="#8a90ac" /><stop offset="1" stopColor="#b8b8c8" /></linearGradient><linearGradient id="r47cr" x1="1" x2="0"><stop offset="0" stopColor="#8a90ac" /><stop offset="1" stopColor="#b8b8c8" /></linearGradient>
				<radialGradient id="r47cg"><stop offset="0" stopColor="#bfe4ff" stopOpacity={0.9} /><stop offset="1" stopColor="#7ab4f0" stopOpacity={0} /></radialGradient>
			</defs>
			<rect x={-600} y={-300} width={2400} height={2600} fill="#6e7490" />
			<path d="M -600 -300 L 1800 -300 L 760 420 L 320 420 Z" fill="#9a9cb2" stroke={OL} strokeWidth={6} />
			<path d="M -600 -300 L 320 420 L 320 1330 L -600 2300 Z" fill="url(#r47cl)" stroke={OL} strokeWidth={8} /><path d="M 1800 -300 L 760 420 L 760 1330 L 1800 2300 Z" fill="url(#r47cr)" stroke={OL} strokeWidth={8} />
			<path d="M 320 1330 L 760 1330 L 1800 2300 L -600 2300 Z" fill="#8a7468" stroke={OL} strokeWidth={8} />{[1380, 1450, 1550, 1690, 1880].map((y) => { const q = (y - 1330) / 970; return <line key={y} x1={320 - 920 * q} y1={y} x2={760 + 1040 * q} y2={y} stroke="#6e5a52" strokeWidth={5} />; })}
			<rect x={320} y={420} width={440} height={910} fill="#c4c4d2" stroke={OL} strokeWidth={8} />
			{/* the room behind the door, cold */}
			<rect x={402} y={560} width={276} height={770} fill="#a8d8ff" stroke={OL} strokeWidth={7} /><rect x={402} y={560} width={276} height={770} fill="#1c2c5c" opacity={0.35 * (1 - gl * 0.6)} />
			{open > 0.5 && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={440 + (i % 3) * 78} y={680 + Math.floor(i / 3) * 110} width={54} height={66} fill="#dff0ff" stroke="#3a5a94" strokeWidth={4} transform={`rotate(${(rn(i) - 0.5) * 14} ${467 + (i % 3) * 78} ${713 + Math.floor(i / 3) * 110})`} />)}
			<rect x={390} y={548} width={300} height={782} fill="none" stroke="#e4e4ee" strokeWidth={14} /><rect x={382} y={540} width={316} height={796} fill="none" stroke={OL} strokeWidth={5} />
			{/* the leaf swings into the corridor: hinge on the left */}
			{(() => { const w = 276 * Math.cos(open * 1.35), sk = 150 * Math.sin(open * 1.35); return <g><path d={`M 402 560 L ${402 + w} ${560 - sk * 0.5} L ${402 + w} ${1330 + sk} L 402 1330 Z`} fill="#8a92b4" stroke={OL} strokeWidth={8} strokeLinejoin="round" /><path d={`M ${402 + w * 0.16} ${640 - sk * 0.08} L ${402 + w * 0.84} ${640 - sk * 0.42} L ${402 + w * 0.84} ${900 + sk * 0.2} L ${402 + w * 0.16} ${900 + sk * 0.05} Z M ${402 + w * 0.16} ${980 + sk * 0.06} L ${402 + w * 0.84} ${980 + sk * 0.3} L ${402 + w * 0.84} ${1260 + sk * 0.75} L ${402 + w * 0.16} ${1260 + sk * 0.14} Z`} fill="#7a82a6" stroke={OL} strokeWidth={5} strokeLinejoin="round" /><circle cx={402 + w * 0.88} cy={950 + sk * 0.25} r={15} fill="#f2e2a4" stroke={OL} strokeWidth={5} /></g>; })()}
			<path d={`M ${402 + 276 * (1 - open)} 1330 L 678 1330 L ${820 + 260 * open} 2100 L ${420 - 200 * open} 2100 Z`} fill="#a8d8ff" opacity={0.32 * gl} /><ellipse cx={600} cy={960} rx={420} ry={620} fill="url(#r47cg)" opacity={0.75 * gl} />
			{/* side doors and frames on the walls */}
			<path d="M -140 220 L 120 372 L 120 1500 L -140 1770 Z" fill="#a8a8bc" stroke={OL} strokeWidth={8} /><circle cx={84} cy={960} r={14} fill="#f2e2a4" stroke={OL} strokeWidth={5} />
			<path d="M 860 560 L 990 520 L 990 800 L 860 800 Z" fill="#3c4a78" stroke={OL} strokeWidth={9} /><path d={MOON} transform="translate(930 660) rotate(20) scale(.8 1)" fill="#f6e6a8" />
			<rect width={1080} height={1920} fill="#141a3c" opacity={0.3} />
		</g>
	);
};
/** тайная комната: стена фотографий Юки, календарь с крестами, стол */
export const SecretRoom: React.FC<{t: number}> = ({t}) => (
	<g>
		<defs><linearGradient id="r47sr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2146" /><stop offset="1" stopColor="#35407a" /></linearGradient><radialGradient id="r47sg"><stop offset="0" stopColor="#9ad0ff" stopOpacity={0.85} /><stop offset="1" stopColor="#5a90e0" stopOpacity={0} /></radialGradient></defs>
		<rect x={-600} y={-200} width={2400} height={GY + 200} fill="url(#r47sr)" /><rect x={-600} y={GY} width={2400} height={900} fill="#2a2a50" /><line x1={-600} y1={GY} x2={1800} y2={GY} stroke={OL} strokeWidth={8} />
		{/* photos on threads */}
		{Array.from({length: 24}).map((_, i) => { const x = -150 + (i % 8) * 176 + (Math.floor(i / 8) % 2) * 50, y = 330 + Math.floor(i / 8) * 226 + 24 * (rn(i) - 0.5); if (x > 640 && y > 400) return null; return <g key={i} transform={`translate(${x} ${y}) rotate(${(rn(i + 5) - 0.5) * 14})`}><rect x={-12} y={-12} width={150} height={186} fill="#e8ecf6" stroke={OL} strokeWidth={5} /><Snap w={126} h={132} kind={rn(i + 2) > 0.3 ? 3 : i} id={`sr${i}`} dark /><rect x={44} y={-26} width={36} height={22} fill="#c8707a" opacity={0.9} /></g>; })}
		<path d="M -160 380 Q 200 470 520 340 Q 560 620 180 820 M 30 640 Q 320 520 600 860" stroke="#e0485e" strokeWidth={5} fill="none" opacity={0.85} />
		{/* calendar with crossed-out dates */}
		<g transform="translate(700 520) rotate(2)"><R x={0} y={0} w={330} h={400} f="#f4f4fa" r={6} sw={7} /><rect x={4} y={4} width={322} height={72} fill="#c8485e" /><text x={165} y={56} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={46} fill="#fff">ОКТЯБРЬ</text>
			{Array.from({length: 28}).map((_, i) => { const x = 28 + (i % 7) * 42, y = 116 + Math.floor(i / 7) * 70; return <g key={i}><rect x={x - 17} y={y - 24} width={36} height={52} rx={4} fill="#dde2f0" /><text x={x + 1} y={y + 14} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={28} fill="#4a5280">{i + 1}</text>{i < 22 && <path d={`M ${x - 16} ${y - 20} L ${x + 18} ${y + 26} M ${x + 18} ${y - 20} L ${x - 16} ${y + 26}`} stroke="#d6304a" strokeWidth={6} strokeLinecap="round" />}{i === 22 && <circle cx={x + 1} cy={y + 2} r={27} fill="none" stroke="#d6304a" strokeWidth={6} />}</g>; })}</g>
		<ellipse cx={760} cy={1140} rx={560} ry={520} fill="url(#r47sg)" opacity={0.55 + 0.06 * Math.sin(t * 9)} />
	</g>
);
/** стол с ноутбуком сбоку: экран светит. x — середина */
export const SecretDesk: React.FC<{x?: number; y?: number}> = ({x = 760, y = 1290}) => (
	<g>
		{[-1, 1].map((s) => <rect key={s} x={x + s * 270 - 18} y={y + 30} width={36} height={400} fill="#4a4468" stroke={OL} strokeWidth={7} />)}<R x={x - 330} y={y} w={660} h={42} f="#5e567e" r={6} sw={8} /><R x={x + 60} y={y + 42} w={200} h={150} f="#544c74" r={6} sw={6} /><circle cx={x + 160} cy={y + 116} r={10} fill="#f2e2a4" stroke={OL} strokeWidth={4} />
		<path d={`M ${x - 130} ${y - 196} L ${x + 130} ${y - 196} L ${x + 138} ${y - 14} L ${x - 138} ${y - 14} Z`} fill="#3c4058" stroke={OL} strokeWidth={8} strokeLinejoin="round" /><path d={`M ${x - 150} ${y - 16} L ${x + 150} ${y - 16} L ${x + 166} ${y} L ${x - 166} ${y} Z`} fill="#4a4f6a" stroke={OL} strokeWidth={7} strokeLinejoin="round" /><rect x={x - 112} y={y - 178} width={224} height={146} fill="#cfe8ff" />
		<g transform={`translate(${x + 230} ${y})`}><R x={-60} y={-34} w={110} h={32} f="#34406a" r={4} sw={5} /><R x={-52} y={-60} w={100} h={26} f="#c8707a" r={4} sw={5} /></g>
	</g>
);
/** экран старого ноутбука: папка и список из 47 видео. sel 0..1 — выделен последний */
export const FileList: React.FC<{x: number; y: number; w: number; h: number; stage: 'folder' | 'files'; sel?: number; scroll?: number; cur?: [number, number]}> = ({x, y, w, h, stage, sel = 0, scroll = 0, cur}) => (
	<g>
		<rect x={x} y={y} width={w} height={h} fill="#33548a" /><path d={`M ${x} ${y + h * 0.7} Q ${x + w * 0.4} ${y + h * 0.45} ${x + w} ${y + h * 0.75} L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#2a4676" />
		{stage === 'folder' ? <g>
			<g transform={`translate(${x + w / 2} ${y + h * 0.36})`}>{sel > 0 && <rect x={-330} y={-130} width={660} height={390} rx={14} fill="#8ac0ff" opacity={0.3 * sel} stroke="#cfe6ff" strokeWidth={4} />}<path d="M -110 -90 L -30 -90 L -6 -60 L 110 -60 L 110 80 L -110 80 Z" fill="#e8b84a" stroke={OL} strokeWidth={7} strokeLinejoin="round" /><path d="M -120 -36 L 120 -36 L 108 80 L -108 80 Z" fill="#ffd874" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
				<text y={150} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={58} fill="#fff" stroke="#14203c" strokeWidth={8} paintOrder="stroke">ДЛЯ МЕНЯ.</text><text y={216} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={54} fill="#ffd84a" stroke="#14203c" strokeWidth={8} paintOrder="stroke">ЕСЛИ Я СНОВА ЗАБУДУ</text></g>
		</g> : <g>
			<rect x={x + 24} y={y + 24} width={w - 48} height={h - 48} rx={10} fill="#f2f4fa" stroke={OL} strokeWidth={6} /><rect x={x + 27} y={y + 27} width={w - 54} height={64} fill="#4a6aa4" /><text x={x + 54} y={y + 74} fontFamily={COND} fontWeight={700} fontSize={40} fill="#fff">47 видео</text>
			<clipPath id="r47fl"><rect x={x + 27} y={y + 94} width={w - 54} height={h - 124} /></clipPath>
			<g clipPath="url(#r47fl)">{Array.from({length: 47}).map((_, i) => { const yy = y + 104 + (i - scroll) * 74; if (yy < y - 20 || yy > y + h) return null; const on = i === 46 && sel > 0; return <g key={i}><rect x={x + 40} y={yy} width={w - 80} height={66} rx={8} fill={on ? '#ffd84a' : i % 2 ? '#e4e9f4' : '#eef1f8'} /><rect x={x + 60} y={yy + 12} width={56} height={42} rx={5} fill="#34406a" /><path d={`M ${x + 80} ${yy + 22} l 20 11 l -20 11 Z`} fill="#fff" /><text x={x + 140} y={yy + 46} fontFamily={COND} fontWeight={700} fontSize={38} fill="#1c2440">{`запись_${String(i + 1).padStart(2, '0')}.mp4`}</text></g>; })}</g>
		</g>}
		{cur && <path d="M 0 0 L 0 46 L 12 36 L 22 56 L 32 52 L 22 32 L 38 32 Z" transform={`translate(${cur[0]} ${cur[1]}) scale(1.2)`} fill="#fff" stroke={OL} strokeWidth={5} strokeLinejoin="round" />}
	</g>
);
