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
/** машина спереди: y=0 — асфальт, ширина кузова ≈ 640. roll — крен, steer — поворот колёс */
export const CarFront: React.FC<{t: number; roll?: number; steer?: number; id?: string}> = ({t, roll = 0, steer = 0, id = 'c47'}) => {
	const C1 = '#b9323c', C2 = '#8c2230', C3 = '#d9545a', CH = '#cfd6e6', DK = '#171a2c', wip = -34 + 62 * Math.abs(Math.sin(t * 3.4));
	const both = (n: React.ReactNode) => <>{n}<g transform="scale(-1 1)">{n}</g></>;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C3} /><stop offset="0.35" stopColor={C1} /><stop offset="1" stopColor={C2} /></linearGradient>
				<linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2444" /><stop offset="1" stopColor="#4a5c8c" /></linearGradient>
				<radialGradient id={`${id}l`}><stop offset="0" stopColor="#ffffff" /><stop offset="0.45" stopColor="#fff6cf" /><stop offset="1" stopColor="#f2d98a" /></radialGradient>
				<clipPath id={`${id}g`}><path d="M -206 -292 Q -186 -404 -160 -424 Q 0 -446 160 -424 Q 186 -404 206 -292 Q 0 -272 -206 -292 Z" /></clipPath>
			</defs>
			<ellipse cx={0} cy={4} rx={352} ry={26} fill="#0a0c1c" opacity={0.75} />
			{/* tyres: wide, with tread and arches */}
			{[-1, 1].map((d) => <g key={d} transform={`translate(${d * 252} -66) skewY(${steer * 5}) scale(${1 + 0.1 * Math.abs(steer)} 1)`}><rect x={-48} y={-74} width={96} height={140} rx={26} fill="#14151f" stroke={OL} strokeWidth={8} />{[-26, 0, 26].map((x) => <rect key={x} x={x - 6} y={-66} width={7} height={124} fill="#2b2d3c" />)}{[0, 1, 2, 3, 4].map((i) => { const yy = -64 + ((i * 28 + t * 520) % 140); return yy < 56 ? <path key={i} d={`M -42 ${yy} L 42 ${yy + 8}`} stroke="#07080f" strokeWidth={6} /> : null; })}</g>)}
			<g transform={`rotate(${roll} 0 -80)`}>
				{/* underside */}
				<path d="M -262 -78 L 262 -78 L 236 -40 L -236 -40 Z" fill={DK} stroke={OL} strokeWidth={7} strokeLinejoin="round" />
				{/* roof + cabin */}
				<path d="M -246 -286 Q -222 -416 -180 -442 Q 0 -474 180 -442 Q 222 -416 246 -286 Z" fill={C2} stroke={OL} strokeWidth={9} strokeLinejoin="round" />
				<path d="M -168 -440 Q 0 -466 168 -440" stroke={C3} strokeWidth={9} fill="none" strokeLinecap="round" />
				<path d="M -206 -292 Q -186 -404 -160 -424 Q 0 -446 160 -424 Q 186 -404 206 -292 Q 0 -272 -206 -292 Z" fill={`url(#${id}w)`} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
				<g clipPath={`url(#${id}g)`}>
					{/* seats, driver behind the wheel, mirror */}
					{both(<path d="M 62 -270 L 66 -352 Q 98 -374 130 -352 L 138 -270 Z M 80 -366 Q 98 -392 116 -366 Z" fill="#10162c" />)}
					<path d="M 58 -270 Q 60 -330 98 -334 Q 136 -330 140 -270 Z" fill="#26304e" /><ellipse cx={98} cy={-356} rx={24} ry={29} fill="#3a4568" /><path d="M 72 -360 Q 76 -392 98 -390 Q 122 -392 124 -360 Q 98 -374 72 -360 Z" fill="#141a30" />
					<path d="M 48 -276 A 50 40 0 0 1 148 -276" stroke="#0b0f20" strokeWidth={11} fill="none" /><path d="M 66 -304 L 60 -286 M 130 -304 L 138 -286" stroke="#3a4568" strokeWidth={13} strokeLinecap="round" />
					<rect x={-30} y={-424} width={60} height={17} rx={7} fill="#0b0f20" />
					<path d="M -150 -440 L -70 -440 L -150 -260 L -230 -260 Z M -46 -440 L -22 -440 L -102 -260 L -126 -260 Z" fill="#c4d8ff" opacity={0.2} />
					{Array.from({length: 22}).map((_, i) => <circle key={i} cx={-190 + rn(i + 70) * 380} cy={-420 + rn(i + 90) * 132} r={2.5 + 2.5 * rn(i)} fill="#dcebff" opacity={0.7} />)}
				</g>
				{/* wipers */}
				{[-96, 40].map((x) => <g key={x} transform={`rotate(${wip} ${x} -284)`}><path d={`M ${x} -284 L ${x + 4} -336 M ${x - 14} -384 L ${x + 14} -318`} stroke="#0b0d18" strokeWidth={7} strokeLinecap="round" /></g>)}
				{/* side mirrors */}
				{both(<g><path d="M 214 -306 L 248 -316" stroke={OL} strokeWidth={15} /><path d="M 240 -350 Q 304 -356 312 -326 Q 312 -298 286 -294 L 246 -298 Q 236 -322 240 -350 Z" fill={C1} stroke={OL} strokeWidth={8} strokeLinejoin="round" /><path d="M 252 -340 Q 290 -344 298 -330" stroke={C3} strokeWidth={6} fill="none" strokeLinecap="round" /></g>)}
				{/* body: hood, wings, arches */}
				<path d="M -222 -292 Q 0 -274 222 -292 Q 292 -276 312 -214 Q 326 -160 318 -84 Q 314 -66 296 -64 Q 288 -140 252 -142 Q 214 -142 206 -70 L -206 -70 Q -214 -142 -252 -142 Q -288 -140 -296 -64 Q -314 -66 -318 -84 Q -326 -160 -312 -214 Q -292 -276 -222 -292 Z" fill={`url(#${id}h)`} stroke={OL} strokeWidth={9} strokeLinejoin="round" />
				<path d="M -168 -284 Q -140 -240 -132 -206 M 168 -284 Q 140 -240 132 -206" stroke={C2} strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M -204 -278 Q -236 -266 -262 -236 M 204 -278 Q 236 -266 262 -236" stroke="#f08a88" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
				<path d="M -86 -268 Q 0 -262 86 -268 L 70 -246 Q 0 -242 -70 -246 Z" fill="#f29a96" opacity={0.35} /><path d="M -290 -210 Q 0 -190 290 -210" stroke={OL} strokeWidth={6} fill="none" />
				{/* grille with badge */}
				<path d="M -138 -196 Q 0 -186 138 -196 L 118 -134 Q 0 -126 -118 -134 Z" fill={DK} stroke={CH} strokeWidth={9} strokeLinejoin="round" />{[-182, -167, -152].map((y) => <path key={y} d={`M ${-128 + (y + 182) * 0.3} ${y} Q 0 ${y + 9} ${128 - (y + 182) * 0.3} ${y}`} stroke="#5a637e" strokeWidth={5} fill="none" />)}<ellipse cx={0} cy={-163} rx={25} ry={19} fill={CH} stroke={OL} strokeWidth={5} /><path d={MOON} transform="translate(0 -163) scale(.24)" fill="#34406a" />
				{/* headlamps: glass, two lenses, daytime strip, indicator */}
				{both(<g><path d="M 150 -198 Q 236 -210 292 -222 Q 312 -190 308 -160 Q 262 -140 188 -142 Q 158 -160 150 -198 Z" fill="#2a3150" stroke={OL} strokeWidth={8} strokeLinejoin="round" /><path d="M 166 -190 Q 236 -200 286 -210" stroke="#ffffff" strokeWidth={8} fill="none" strokeLinecap="round" /><circle cx={208} cy={-170} r={21} fill={`url(#${id}l)`} stroke="#8c94ae" strokeWidth={5} /><circle cx={258} cy={-176} r={23} fill={`url(#${id}l)`} stroke="#8c94ae" strokeWidth={5} /><path d="M 290 -192 Q 302 -176 298 -164 L 286 -160 Z" fill="#ff9a3c" /></g>)}
				{/* bumper: intake, fog lamps, plate */}
				<path d="M -306 -132 Q 0 -108 306 -132" stroke={C2} strokeWidth={7} fill="none" /><path d="M -150 -112 Q 0 -104 150 -112 L 132 -76 L -132 -76 Z" fill={DK} stroke={OL} strokeWidth={7} strokeLinejoin="round" />{[-100, -88].map((y) => <path key={y} d={`M -138 ${y} L 138 ${y}`} stroke="#3c4460" strokeWidth={4} />)}
				{both(<g><path d="M 172 -116 L 212 -120 L 206 -88 L 164 -84 Z" fill={DK} stroke={OL} strokeWidth={6} strokeLinejoin="round" /><circle cx={189} cy={-102} r={10} fill="#fff3c0" /></g>)}
				<g><rect x={-74} y={-126} width={148} height={36} rx={5} fill="#f4f6fb" stroke={OL} strokeWidth={6} /><text x={-6} y={-99} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={29} fill="#1a1f36">К 047 РА</text><line x1={50} y1={-123} x2={50} y2={-93} stroke={OL} strokeWidth={3} /></g>
				{/* rain spray off the metal */}
				{Array.from({length: 16}).map((_, i) => { const q = (rn(i) + t * 3) % 1, x = -300 + rn(i + 11) * 600; return <path key={i} d={`M ${x} ${-296 - q * 26} l ${(x / 300) * 9} -12`} stroke="#e4eeff" strokeWidth={4} opacity={0.7 * (1 - q)} strokeLinecap="round" />; })}
			</g>
			{/* water thrown by the wheels */}
			{[-1, 1].map((d) => <g key={d}>{Array.from({length: 12}).map((_, i) => { const q = (rn(i + (d > 0 ? 20 : 0)) + t * 2.4) % 1; return <ellipse key={i} cx={d * (296 + q * 190 * (0.5 + rn(i)))} cy={-q * 130 * rn(i + 4) - 6 + q * q * 60} rx={13 * (1 - q) + 4} ry={8 * (1 - q) + 3} fill="#bcd0f4" opacity={0.65 * (1 - q)} />; })}</g>)}
		</g>
	);
};
/** мокрая ночная дорога: машина летит на зрителя. k 0..1 приближение */
export const RoadNight: React.FC<{t: number; k: number}> = ({t, k}) => {
	const q0 = Math.max(0, k), s = 0.34 + 0.35 * q0 + 1.15 * q0 ** 3, y = 1010 + 60 * q0 + 520 * q0 ** 2.4, sw = q0 > 0.35 ? Math.sin(t * 7) * (q0 - 0.35) : 0, cx = 560 - 30 * q0 + sw * 34;
	return (
		<g>
			<defs>
				<radialGradient id="r47hl"><stop offset="0" stopColor="#fffbe0" stopOpacity={0.95} /><stop offset="0.22" stopColor="#ffeeb0" stopOpacity={0.5} /><stop offset="1" stopColor="#ffeeb0" stopOpacity={0} /></radialGradient>
				<linearGradient id="r47n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b0f2c" /><stop offset="0.5" stopColor="#2b2f62" /></linearGradient>
				<linearGradient id="r47rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3d66" /><stop offset="1" stopColor="#1f2242" /></linearGradient>
				<linearGradient id="r47rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2b8" stopOpacity={0.75} /><stop offset="1" stopColor="#fff2b8" stopOpacity={0} /></linearGradient>
				<linearGradient id="r47lc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd890" stopOpacity={0.45} /><stop offset="1" stopColor="#ffd890" stopOpacity={0} /></linearGradient>
			</defs>
			<rect width={1080} height={1920} fill="url(#r47n)" />
			{Array.from({length: 11}).map((_, i) => { const h = 260 + 260 * rn(i), x = i * 108 - 40; return <g key={i}><rect x={x} y={960 - h} width={100} height={h + 20} fill={i % 2 ? '#191d44' : '#20254f'} stroke="#12152f" strokeWidth={5} />{Array.from({length: 12}).map((_, j) => <rect key={j} x={x + 14 + (j % 3) * 27} y={960 - h + 24 + Math.floor(j / 3) * 52} width={16} height={26} fill={rn(i * 12 + j) > 0.62 ? '#ffd88a' : '#2b3166'} />)}</g>; })}
			{/* pavement, kerb, road */}
			<path d="M 0 960 L 1080 960 L 1080 1920 L 0 1920 Z" fill="#2c3058" /><path d="M 400 950 L 700 950 L 1560 1920 L -480 1920 Z" fill="#565b86" stroke={OL} strokeWidth={6} /><path d="M 412 950 L 688 950 L 1480 1920 L -400 1920 Z" fill="url(#r47rd)" stroke={OL} strokeWidth={6} />
			{[0, 1, 2, 3, 4].map((i) => { const q = ((i / 5 + t * 0.9) % 1) ** 2.2; return <path key={i} d={`M ${548 - 4 - q * 22} ${956 + q * 960} l ${8 + q * 44} 0 l ${3 + q * 10} ${14 + q * 150} l ${-14 - q * 64} 0 Z`} fill="#e4e8f6" opacity={0.75} />; })}
			{/* puddles with light in them */}
			{Array.from({length: 9}).map((_, i) => { const q = ((rn(i + 5) + t * 0.9) % 1) ** 2.2, x = 548 + (rn(i + 15) - 0.5) * (260 + 1500 * q); return <g key={i}><ellipse cx={x} cy={965 + q * 960} rx={16 + 130 * q} ry={3 + 20 * q} fill="#7f92cc" opacity={0.4} /><ellipse cx={x - 8 * q} cy={962 + q * 960} rx={9 + 70 * q} ry={1.5 + 7 * q} fill="#ffe9b0" opacity={0.35} /></g>; })}
			{/* lamp posts run past on both sides */}
			{[-1, 1].map((d) => [0, 1, 2].map((i) => { const q = ((i / 3 + t * 0.55 + (d > 0 ? 0.16 : 0)) % 1) ** 2.4, x = 548 + d * (190 + 1050 * q), b = 958 + 760 * q, z = 0.3 + 2.6 * q; return <g key={`${d}${i}`} transform={`translate(${x} ${b}) scale(${z * -d} ${z})`}><path d="M 34 -286 L 150 0 L -70 0 Z" fill="url(#r47lc)" /><path d="M -5 0 L -4 -290 Q -2 -312 36 -308" stroke="#141733" strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M 22 -312 L 62 -308 L 56 -292 L 24 -294 Z" fill="#141733" /><ellipse cx={40} cy={-291} rx={17} ry={6} fill="#fff0c0" /></g>; }))}
			{/* reflections of the lamps on the wet road, the car, its glow */}
			{[-1, 1].map((d) => <path key={d} d={`M ${cx + d * 233 * s - 34 * s} ${y} L ${cx + d * 233 * s + 34 * s} ${y} L ${cx + d * 262 * s + 60 * s} ${y + 560 * s} L ${cx + d * 262 * s - 60 * s} ${y + 560 * s} Z`} fill="url(#r47rf)" />)}
			<g transform={`translate(${cx} ${y + Math.sin(t * 31) * 2.4 * s}) scale(${s})`}><CarFront t={t} roll={sw * 5 + 0.5 * Math.sin(t * 23)} steer={sw * 2.4} /></g>
			{[-1, 1].map((d) => <g key={d}><circle cx={cx + d * 233 * s} cy={y - 173 * s} r={190 * s} fill="url(#r47hl)" opacity={0.85} /><path d={`M ${cx + d * 233 * s - 260 * s} ${y - 173 * s} L ${cx + d * 233 * s + 260 * s} ${y - 173 * s}`} stroke="#fff8da" strokeWidth={5 * s} opacity={0.5} strokeLinecap="round" /></g>)}
			{Array.from({length: 70}).map((_, i) => { const q = (rn(i) + t * (2 + rn(i + 3))) % 1; return <line key={i} x1={rn(i + 60) * 1140 - q * 60} y1={-80 + q * 2050} x2={rn(i + 60) * 1140 - q * 60 - 16} y2={q * 2050 + 10} stroke="#cfdcff" strokeWidth={4} opacity={0.45} strokeLinecap="round" />; })}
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
