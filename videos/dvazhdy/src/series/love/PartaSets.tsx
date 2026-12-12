import React from 'react';
import {GY, HEART, OL, R, STAR, Tx} from './ZontSets';

/* «Сосед по парте», серия 1 «Тетрадь»: класс (задняя стена, последняя парта, крышка парты крупно),
   школьные ворота на закате, пустой ночной парк со скамейкой, розовая комната Миры со стеной фотографий Егора.
   Same manner as ZontSets: flat pastel fills, ink outline OL, floor at GY = 1600, people stand at 1720.
   Everything is drawn wide (x -400..1480, y 0..1920) so a camera pan / zoom-out never shows an edge. */

const wood = '#c99c78', woodSh = '#a87c58';
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const X0 = -400, XW = 1880;

/* ---------- shared bits ---------- */
/* autumn tree crown: a cluster of round blobs with a darker underside */
const Crown: React.FC<{x: number; y: number; s?: number; c?: string; c2?: string; seed?: number; ol?: boolean}> = ({x, y, s = 1, c = '#f0a050', c2 = '#d87a3a', seed = 0, ol = true}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{Array.from({length: 7}).map((_, i) => {
			const a = (i / 7) * Math.PI * 2 + seed;
			return <circle key={i} cx={Math.cos(a) * 90} cy={Math.sin(a) * 60} r={80 + rnd(i + seed * 10) * 30} fill={i % 2 ? c : c2} stroke={ol ? OL : 'none'} strokeWidth={ol ? 6 : 0} />;
		})}
		<circle cx={0} cy={0} r={110} fill={c} />
		<circle cx={-30} cy={-40} r={46} fill="#fff" opacity={0.18} />
		{Array.from({length: 6}).map((_, i) => <circle key={i} cx={(rnd(i + seed) - 0.5) * 220} cy={(rnd(i * 3 + seed) - 0.5) * 140} r={10} fill={c2} opacity={0.7} />)}
	</g>
);
/* a falling leaf that tumbles down and loops */
const Leaf: React.FC<{i: number; t: number; x0: number; x1: number; y0: number; y1: number; c?: string}> = ({i, t, x0, x1, y0, y1, c}) => {
	const sp = 0.07 + rnd(i) * 0.06;
	const ph = (t * sp + rnd(i + 7)) % 1;
	const x = x0 + rnd(i + 3) * (x1 - x0) + Math.sin(t * 1.3 + i) * 40;
	const y = y0 + ph * (y1 - y0);
	const col = c ?? ['#f0a050', '#e8703a', '#f4c45a', '#c85a3a'][i % 4];
	return (
		<g transform={`translate(${x} ${y}) rotate(${t * 90 * (i % 2 ? 1 : -1) + i * 40}) scale(${0.8 + rnd(i + 5) * 0.6} ${Math.cos(t * 2 + i) * 0.9})`} opacity={ph < 0.05 ? ph * 20 : ph > 0.92 ? (1 - ph) * 12 : 1}>
			<path d="M 0 -18 Q 14 -6 0 18 Q -14 -6 0 -18 Z" fill={col} stroke={OL} strokeWidth={3} />
			<path d="M 0 -14 L 0 16" stroke={OL} strokeWidth={2} opacity={0.6} />
		</g>
	);
};
/* wooden plank floor seen at a slant: rows widen toward the viewer, joints converge on a far point */
const PlankFloor: React.FC<{y0?: number; c?: string; cs?: string; vx?: number}> = ({y0 = GY, c = '#cfa47c', cs = '#ad8460', vx = 540}) => {
	const rows = [0, 26, 60, 104, 160, 230, 320];
	const cid = `ppf${Math.round(y0)}${c.slice(1)}`;
	return (
		<g clipPath={`url(#${cid})`}>
			<defs><clipPath id={cid}><rect x={X0} y={y0} width={XW} height={1920 - y0 + 10} /></clipPath></defs>
			<rect x={X0} y={y0} width={XW} height={1920 - y0 + 10} fill={c} />
			{rows.map((d, i) => <line key={i} x1={X0} y1={y0 + d} x2={X0 + XW} y2={y0 + d} stroke={cs} strokeWidth={3 + i} />)}
			{Array.from({length: 23}).map((_, i) => {
				const xb = X0 - 600 + i * 140;
				return <line key={i} x1={vx + (xb - vx) * 0.32} y1={y0} x2={xb} y2={1930} stroke={cs} strokeWidth={4} opacity={0.75} />;
			})}
			{/* staggered butt joints and a few knots */}
			{Array.from({length: 18}).map((_, i) => {
				const r0 = 1 + (i % 5);
				const yy = y0 + (rows[r0] + rows[r0 + 1]) / 2;
				const xx = X0 + rnd(i + 40) * XW;
				return <line key={i} x1={xx} y1={y0 + rows[r0]} x2={xx + (xx - vx) * 0.08} y2={y0 + rows[r0 + 1]} stroke={cs} strokeWidth={3} opacity={yy ? 0.8 : 0} />;
			})}
			{Array.from({length: 7}).map((_, i) => <ellipse key={i} cx={X0 + rnd(i + 90) * XW} cy={y0 + 60 + rnd(i + 91) * 240} rx={14} ry={6} fill="none" stroke={cs} strokeWidth={3} />)}
			<rect x={X0} y={y0} width={XW} height={40} fill="#000" opacity={0.08} />
		</g>
	);
};

/* ================= classroom: back wall seen from the front of the room ================= */
const ClassWindow: React.FC<{x: number; t: number; seed: number}> = ({x, t, seed}) => {
	const id = `pcw${seed}`;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9cc8ec" /><stop offset="1" stopColor="#e6f2fa" /></linearGradient>
				<clipPath id={`${id}c`}><rect x={x} y={200} width={260} height={720} /></clipPath>
			</defs>
			{/* deep frame and sill */}
			<R x={x - 24} y={176} w={308} h={768} f="#f4f0e6" r={10} sw={8} />
			<g clipPath={`url(#${id}c)`}>
				<rect x={x} y={200} width={260} height={720} fill={`url(#${id}s)`} />
				{/* clouds drift */}
				{[0, 1].map((k) => <g key={k} transform={`translate(${x + ((t * 6 + k * 170 + seed * 90) % 420) - 80} ${260 + k * 90})`}><ellipse rx={60} ry={20} fill="#fff" opacity={0.9} /><ellipse cx={30} cy={-12} rx={34} ry={18} fill="#fff" opacity={0.9} /></g>)}
				{/* building across the street, then autumn trees */}
				<rect x={x - 10} y={560} width={150} height={400} fill="#d6c4b4" />
				{[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 14 + c * 62} y={600 + r * 90} width={36} height={50} fill="#a8c4dc" />))}
				<Crown x={x + 200} y={700} s={0.9} seed={seed} />
				<Crown x={x + 40} y={830} s={0.8} c="#e88a4a" c2="#c8603a" seed={seed + 2} />
				<rect x={x + 192} y={760} width={22} height={200} fill="#7a5a44" />
			</g>
			{/* mullions and the glare */}
			<line x1={x + 130} y1={200} x2={x + 130} y2={920} stroke="#f4f0e6" strokeWidth={14} />
			<line x1={x} y1={470} x2={x + 260} y2={470} stroke="#f4f0e6" strokeWidth={14} />
			<rect x={x} y={200} width={260} height={720} fill="none" stroke={OL} strokeWidth={6} />
			<path d={`M ${x + 20} 220 l 70 0 l -50 200 l -70 0 Z`} fill="#fff" opacity={0.35} />
			<path d={`M ${x + 160} 500 l 40 0 l -40 160 l -40 0 Z`} fill="#fff" opacity={0.25} />
			<R x={x - 40} y={930} w={340} h={30} f="#fbf7ee" r={6} sw={6} />
			{/* pots on the sill */}
			<g transform={`translate(${x + 60} 930)`}>
				<path d="M -26 0 L -20 -44 L 20 -44 L 26 0 Z" fill="#d87a5a" stroke={OL} strokeWidth={5} />
				<path d="M 0 -44 q -40 -30 -20 -80 M 0 -44 q 30 -40 10 -90 M 0 -44 q 6 -50 40 -60" stroke="#5a9a5a" strokeWidth={10} fill="none" strokeLinecap="round" />
			</g>
			<g transform={`translate(${x + 200} 930)`}>
				<path d="M -20 0 L -16 -34 L 16 -34 L 20 0 Z" fill="#8ab0d8" stroke={OL} strokeWidth={5} />
				{[-1, 0, 1].map((k) => <ellipse key={k} cx={k * 16} cy={-50 - Math.abs(k) * -8} rx={10} ry={22} fill="#7ab87a" stroke={OL} strokeWidth={4} transform={`rotate(${k * 25} ${k * 16} -40)`} />)}
			</g>
			{/* curtains: gathered folds on both sides */}
			{[-1, 1].map((sd) => {
				const cx = sd < 0 ? x - 40 : x + 300;
				return (
					<g key={sd}>
						<path d={`M ${cx - 46} 150 L ${cx + 46} 150 Q ${cx + 30 + Math.sin(t * 0.8 + seed) * 4} 600 ${cx + 40} 980 L ${cx - 40} 980 Q ${cx - 30} 600 ${cx - 46} 150 Z`} fill="#f4dc9a" stroke={OL} strokeWidth={6} />
						{[-20, 0, 20].map((d) => <path key={d} d={`M ${cx + d} 160 Q ${cx + d * 0.6} 600 ${cx + d * 1.2} 970`} stroke="#d8b86e" strokeWidth={5} fill="none" />)}
					</g>
				);
			})}
			<rect x={x - 110} y={138} width={480} height={18} rx={9} fill="#9a7a5a" stroke={OL} strokeWidth={5} />
		</g>
	);
};
const Desk2: React.FC<{x: number; y: number; s?: number; bag?: string}> = ({x, y, s = 1, bag}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{/* chair behind */}
		<R x={-80} y={-330} w={160} h={120} f="#8aa8c8" r={14} sw={6} />
		<rect x={-70} y={-210} width={12} height={210} fill={OL} />
		<rect x={58} y={-210} width={12} height={210} fill={OL} />
		{/* desk */}
		<R x={-180} y={-250} w={360} h={30} f="#e0b888" r={6} sw={6} />
		<R x={-160} y={-220} w={320} h={130} f="#9ab8d6" r={4} sw={6} />
		<rect x={-170} y={-90} width={14} height={90} fill={OL} />
		<rect x={156} y={-90} width={14} height={90} fill={OL} />
		{bag && (
			<g transform="translate(110 -180) rotate(8)">
				<R x={-40} y={-30} w={80} h={100} f={bag} r={18} sw={5} />
				<R x={-30} y={20} w={60} h={36} f="#fff" op={0.25} r={8} sw={0} />
				<path d="M -26 -30 q 26 -40 52 0" stroke={OL} strokeWidth={5} fill="none" />
			</g>
		)}
		<rect x={-120} y={-262} width={70} height={12} fill="#f6f0e0" stroke={OL} strokeWidth={3} />
	</g>
);
export const ClassroomP: React.FC<{t?: number; board?: React.ReactNode}> = ({t = 0, board}) => (
	<g>
		{/* wall: warm cream, painted wainscot panels below the rail */}
		<rect x={X0} y={0} width={XW} height={GY} fill="#efe4d0" />
		{Array.from({length: 20}).map((_, i) => <rect key={i} x={X0 + i * 96} y={0} width={48} height={1150} fill="#e8dcc6" opacity={0.5} />)}
		<rect x={X0} y={1150} width={XW} height={GY - 1150} fill="#bcd0c0" />
		{Array.from({length: 12}).map((_, i) => <R key={i} x={X0 + 30 + i * 160} y={1200} w={120} h={340} f="#c8dacb" r={6} sw={4} s="#8aa898" />)}
		<rect x={X0} y={1136} width={XW} height={22} fill={wood} stroke={OL} strokeWidth={5} />
		<rect x={X0} y={GY - 30} width={XW} height={30} fill={woodSh} stroke={OL} strokeWidth={5} />
		{/* top banner */}
		<g transform="translate(580 120)">
			<R x={-260} y={-44} w={520} h={78} f="#fff4d8" r={10} sw={6} />
			<Tx x={0} y={14} s={44} c="#a8503a">ЗНАНИЕ — СИЛА</Tx>
		</g>
		<ClassWindow x={0} t={t} seed={1} />
		<ClassWindow x={-560} t={t} seed={2} />
		{/* sun rays from the window across the room, slowly breathing */}
		<path d="M 0 920 L 600 1920 L 1100 1920 L 260 920 Z" fill="#fff6c8" opacity={0.16 + Math.sin(t * 0.6) * 0.03} />
		<path d="M 140 200 L 860 1600 L 1040 1600 L 280 200 Z" fill="#fff6c8" opacity={0.08} />
		{/* chalkboard with chalk writing */}
		<R x={380} y={280} w={660} h={480} f="#335c4a" r={10} sw={10} />
		<rect x={392} y={292} width={636} height={456} fill="#3e6a56" />
		<path d="M 430 640 q 120 -30 240 10 q 90 30 180 -20" stroke="#fff" strokeWidth={30} fill="none" opacity={0.06} strokeLinecap="round" />
		<ellipse cx={900} cy={420} rx={140} ry={50} fill="#fff" opacity={0.05} />
		{board ? <g transform="translate(390 290)">{board}</g> : (
			<g transform="translate(80 0)" fill="none" stroke="#f4f4ec" strokeLinecap="round" opacity={0.92}>
				<Tx x={930} y={350} s={34} c="#f4f4ec" a="end">12 декабря</Tx>
				<Tx x={620} y={420} s={48} c="#f4f4ec">Классная работа</Tx>
				<path d="M 340 490 L 560 490 M 340 540 L 520 540 M 340 590 L 560 590" strokeWidth={5} opacity={0.6} />
				<Tx x={760} y={640} s={44} c="#f8e8a8">x² + 3x = 10</Tx>
				<path d="M 660 680 Q 750 710 860 676" strokeWidth={4} />
				<path d="M 370 680 l 40 -40 l 40 40 l 40 -40" strokeWidth={4} opacity={0.7} />
			</g>
		)}
		<R x={360} y={756} w={700} h={26} f={wood} r={6} sw={5} />
		<rect x={440} y={742} width={60} height={14} fill="#fffaf2" stroke={OL} strokeWidth={3} />
		<rect x={520} y={744} width={40} height={12} fill="#f6c6d8" stroke={OL} strokeWidth={3} />
		<g transform="translate(960 734)"><R x={-50} y={0} w={100} h={22} f="#8a6a52" r={4} sw={4} /><rect x={-46} y={-8} width={92} height={10} fill="#e8e0d0" stroke={OL} strokeWidth={3} /></g>
		{/* clock (the second hand ticks) */}
		<g transform="translate(960 130) scale(0.8)">
			<circle r={74} fill="#fffaf2" stroke={OL} strokeWidth={8} />
			{Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-60} x2={0} y2={-50} stroke={OL} strokeWidth={4} transform={`rotate(${i * 30})`} />)}
			<line x1={0} y1={0} x2={0} y2={-44} stroke={OL} strokeWidth={8} strokeLinecap="round" transform="rotate(-30)" />
			<line x1={0} y1={0} x2={0} y2={-30} stroke={OL} strokeWidth={8} strokeLinecap="round" transform="rotate(200)" />
			<line x1={0} y1={8} x2={0} y2={-56} stroke="#d6455a" strokeWidth={3} strokeLinecap="round" transform={`rotate(${Math.floor(t) * 6})`} />
			<circle r={6} fill={OL} />
		</g>
		{/* shelf with books and a globe */}
		<g transform="translate(1060 560)">
			<R x={0} y={0} w={380} h={22} f={wood} r={4} sw={5} />
			{[0, 1, 2, 3, 4, 5, 6].map((i) => <R key={i} x={12 + i * 30} y={-110 + (i % 3) * 12} w={26} h={110 - (i % 3) * 12} f={['#c85a5a', '#5a86c8', '#e8b84a', '#6aa86a', '#9a7ad8', '#e88a5a', '#4a7a9a'][i]} r={3} sw={4} />)}
			<g transform="rotate(-14 236 -40)"><R x={226} y={-96} w={26} h={96} f="#d87aa0" r={3} sw={4} /></g>
			<g transform="translate(320 -70)">
				<circle r={52} fill="#7ab8e0" stroke={OL} strokeWidth={5} />
				<path d="M -30 -30 q 20 10 10 30 q -20 10 -10 30 M 20 -40 q 20 20 10 40 q 10 20 -10 30" fill="#8ac48a" stroke={OL} strokeWidth={3} />
				<path d="M -60 0 A 60 60 0 0 1 0 -60" stroke={OL} strokeWidth={5} fill="none" />
				<rect x={-8} y={52} width={16} height={18} fill={OL} />
			</g>
		</g>
		{/* posters */}
		<g transform="translate(1080 700) rotate(2)">
			<R x={0} y={0} w={250} h={320} f="#fff2c8" sw={6} />
			<Tx x={125} y={52} s={30}>ТАБЛИЦА</Tx>
			{Array.from({length: 5}).map((_, r) => Array.from({length: 4}).map((_, c) => <rect key={`${r}${c}`} x={22 + c * 54} y={76 + r * 46} width={46} height={38} fill={['#f6c6d8', '#c8e0f6', '#d8f0c8', '#f8e0a8'][(r + c) % 4]} stroke={OL} strokeWidth={2} />))}
			<circle cx={125} cy={6} r={8} fill="#d6455a" stroke={OL} strokeWidth={3} />
		</g>
		<g transform="translate(-10 990) rotate(-2)">
			<R x={0} y={0} w={190} h={130} f="#dcebff" sw={5} />
			<path d="M 26 106 L 66 46 L 96 86 L 126 36 L 166 106 Z" fill="#8ac48a" stroke={OL} strokeWidth={4} />
			<circle cx={150} cy={34} r={14} fill="#f8d468" stroke={OL} strokeWidth={3} />
		</g>
		{/* corner plant on the floor */}
		<g transform="translate(1340 1600)">
			<path d="M -60 0 L -46 -120 L 46 -120 L 60 0 Z" fill="#c87a5a" stroke={OL} strokeWidth={6} />
			{[-50, -20, 10, 40].map((a, i) => <path key={i} d={`M 0 -120 Q ${a} -260 ${a * 2.4} ${-330 + i * 20}`} stroke="#4a8a5a" strokeWidth={14} fill="none" strokeLinecap="round" />)}
			{[-60, -10, 40, 90].map((a, i) => <ellipse key={i} cx={a * 1.2} cy={-300 + (i % 2) * 40} rx={40} ry={16} fill="#6ab07a" stroke={OL} strokeWidth={4} transform={`rotate(${a / 2} ${a * 1.2} ${-300 + (i % 2) * 40})`} />)}
		</g>
		<PlankFloor />
		{/* other pupils' empty desks at the sides, bags on the chairs */}
		<Desk2 x={-220} y={1690} s={0.85} bag="#e8805a" />
		<Desk2 x={1300} y={1690} s={0.85} bag="#6a8ad0" />
		<g transform="translate(1180 1700) rotate(-6)">
			<R x={-46} y={-80} w={92} h={80} f="#c86a8a" r={20} sw={5} />
			<R x={-30} y={-50} w={60} h={30} f="#e88aa8" r={8} sw={4} />
		</g>
		{/* dust motes in the light */}
		{Array.from({length: 26}).map((_, i) => {
			const ph = (t * (0.03 + rnd(i) * 0.04) + rnd(i + 11)) % 1;
			const x = -200 + rnd(i + 2) * 800 + ph * 260 + Math.sin(t * 0.7 + i) * 20;
			const y = 300 + rnd(i + 5) * 1200 - ph * 120;
			return <circle key={i} cx={x} cy={y} r={2.5 + rnd(i + 8) * 3} fill="#fffbe0" opacity={0.6 * Math.sin(ph * Math.PI)} />;
		})}
	</g>
);

/* last-row two-seat desk from the front. y = top surface; items drawn with origin at the top centre */
export const BackDesk: React.FC<{x: number; y: number; w?: number; items?: React.ReactNode}> = ({x, y, w = 760, items}) => (
	<g transform={`translate(${x} ${y})`}>
		{/* backpack on the side hook (behind the leg) */}
		<g transform={`translate(${-w / 2 - 40} 150) rotate(-4)`}>
			<path d="M 0 -60 q 30 -40 60 0" stroke={OL} strokeWidth={6} fill="none" />
			<R x={-20} y={-60} w={110} h={150} f="#4a6aa8" r={26} sw={6} />
			<R x={-6} y={10} w={82} h={60} f="#5a7cbc" r={14} sw={5} />
			<path d="M 0 30 L 70 30" stroke="#f4d468" strokeWidth={4} strokeDasharray="8 6" />
			<path d={HEART} transform="translate(34 -20) scale(0.8)" fill="#f08aa8" stroke={OL} strokeWidth={2} />
		</g>
		<circle cx={-w / 2 + 6} cy={110} r={8} fill="#8a8a92" stroke={OL} strokeWidth={4} />
		{/* top board: thick edge with a lighter front lip */}
		<R x={-w / 2} y={0} w={w} h={40} f="#e2ba8a" r={6} sw={7} />
		<rect x={-w / 2 + 6} y={4} width={w - 12} height={10} fill="#f2d2a6" />
		<path d={`M ${-w / 2 + 30} 22 L ${-w / 2 + 120} 22 M ${w / 2 - 160} 26 L ${w / 2 - 60} 24`} stroke="#c49a6a" strokeWidth={3} />
		{/* front panel: two recessed halves */}
		<R x={-w / 2 + 20} y={40} w={w - 40} h={300} f="#9ab8d6" r={4} sw={7} />
		<R x={-w / 2 + 40} y={60} w={w / 2 - 50} h={250} f="#a8c4e0" r={4} sw={4} s="#7e9cbe" />
		<R x={10} y={60} w={w / 2 - 50} h={250} f="#a8c4e0" r={4} sw={4} s="#7e9cbe" />
		<rect x={-w / 2 + 34} y={54} width={w - 68} height={14} fill="#7e9cbe" />
		{/* scratches, carved initials, a sticker and a piece of gum */}
		<path d={`M ${-w / 2 + 80} 120 l 60 30 M ${-w / 2 + 90} 140 l 40 18 M ${w / 2 - 140} 220 l 50 -24`} stroke="#6e8cae" strokeWidth={4} strokeLinecap="round" />
		<Tx x={-w / 4} y={260} s={30} c="#6e8cae" rot={-6}>В+К</Tx>
		<g transform={`translate(${w / 4 + 40} 150) rotate(12)`}>
			<circle r={34} fill="#f8e070" stroke={OL} strokeWidth={4} />
			<path d={STAR} transform="scale(0.9)" fill="#f4a85a" />
		</g>
		<ellipse cx={w / 4 - 60} cy={300} rx={14} ry={9} fill="#f08aa8" stroke={OL} strokeWidth={3} />
		<rect x={-w / 2 + 24} y={330} width={w - 48} height={10} fill="#000" opacity={0.12} />
		{/* metal legs and the foot bar */}
		{[-1, 1].map((sd) => (
			<g key={sd}>
				<rect x={sd * (w / 2 - 50) - 8} y={340} width={16} height={180} fill="#5a5a66" stroke={OL} strokeWidth={4} />
				<rect x={sd * (w / 2 - 50) - 22} y={512} width={44} height={12} rx={4} fill={OL} />
			</g>
		))}
		<rect x={-w / 2 + 50} y={460} width={w - 100} height={10} fill="#5a5a66" stroke={OL} strokeWidth={3} />
		<g>{items}</g>
	</g>
);

/* full-frame desk top seen from above, for close inserts */
export const DeskTop: React.FC<{t?: number; children?: React.ReactNode}> = ({t = 0, children}) => (
	<g>
		<rect x={X0} y={0} width={XW} height={1920} fill="#d8b088" />
		{/* boards and grain */}
		{[0, 1, 2].map((k) => <line key={k} x1={X0} y1={560 + k * 520} x2={X0 + XW} y2={560 + k * 520} stroke="#a8805c" strokeWidth={8} />)}
		{Array.from({length: 40}).map((_, i) => {
			const y = 20 + i * 48 + rnd(i) * 20;
			const a = 10 + rnd(i + 3) * 14;
			return <path key={i} d={`M ${X0} ${y} Q ${100 + rnd(i + 1) * 300} ${y - a} ${540} ${y + a * 0.5} T ${X0 + XW} ${y}`} stroke="#c49a72" strokeWidth={3 + (i % 3)} fill="none" opacity={0.7} />;
		})}
		{[[180, 380], [880, 1300], [300, 1700]].map(([x, y], i) => (
			<g key={i}>
				<ellipse cx={x} cy={y} rx={40} ry={18} fill="#b48a62" stroke="#9a7048" strokeWidth={4} />
				<ellipse cx={x} cy={y} rx={70} ry={30} fill="none" stroke="#c49a72" strokeWidth={3} />
			</g>
		))}
		{/* scratches and an old carved heart */}
		<path d="M 120 900 l 140 -30 M 140 930 l 90 -16 M 860 600 l 80 50 M 760 1720 l 120 10" stroke="#a07850" strokeWidth={4} strokeLinecap="round" />
		<path d={HEART} transform="translate(900 1560) scale(3) rotate(-10)" fill="none" stroke="#a07850" strokeWidth={1.6} />
		{/* pencil case (zip open), eraser, ruler, shavings */}
		<g transform="translate(150 200) rotate(-12)">
			<R x={-160} y={-60} w={320} h={120} f="#8a7ad0" r={50} sw={7} />
			<path d="M -140 -6 L 140 -6" stroke="#5a4aa0" strokeWidth={8} strokeDasharray="10 6" />
			<rect x={140} y={-20} width={30} height={26} rx={6} fill="#e8e0f0" stroke={OL} strokeWidth={4} />
			<path d={HEART} transform="translate(-60 30) scale(1)" fill="#f6c6d8" />
		</g>
		<g transform="translate(940 260) rotate(20)"><R x={-56} y={-26} w={112} h={52} f="#f6c6d8" r={10} sw={6} /><rect x={-56} y={-26} width={44} height={52} rx={10} fill="#7ab0e0" stroke={OL} strokeWidth={6} /></g>
		<g transform="translate(700 1820) rotate(-6)">
			<R x={-420} y={-40} w={840} h={80} f="#f4e8a8" r={6} sw={6} op={0.95} />
			{Array.from({length: 41}).map((_, i) => <line key={i} x1={-400 + i * 20} y1={-40} x2={-400 + i * 20} y2={-40 + (i % 5 ? 18 : 34)} stroke={OL} strokeWidth={3} />)}
		</g>
		{[0, 1, 2].map((i) => <path key={i} d={`M ${60 + i * 26} ${1460 + i * 10} q 14 -20 30 0 q -14 14 -30 0`} fill="#e8c09a" stroke={OL} strokeWidth={3} />)}
		{/* the window's light moving over the desk */}
		<path d={`M ${X0} 0 L ${260 + Math.sin(t * 0.3) * 20} 0 L ${-100 + Math.sin(t * 0.3) * 20} 1920 L ${X0} 1920 Z`} fill="#fff6d0" opacity={0.12} />
		{children}
	</g>
);

/* ================= school gate at golden hour ================= */
export const SchoolGate: React.FC<{t?: number}> = ({t = 0}) => (
	<g>
		<defs>
			<linearGradient id="psgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8a0d8" /><stop offset="0.45" stopColor="#f6b088" /><stop offset="1" stopColor="#ffe0a8" /></linearGradient>
			<radialGradient id="psgSun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff6d0" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd090" stopOpacity={0} /></radialGradient>
		</defs>
		<rect x={X0} y={0} width={XW} height={1300} fill="url(#psgSky)" />
		<circle cx={1220} cy={560} r={260} fill="url(#psgSun)" />
		<circle cx={1220} cy={560} r={70} fill="#fff4c8" />
		{[0, 1, 2].map((k) => <g key={k} transform={`translate(${((t * 5 + k * 600) % 2000) - 400} ${150 + k * 110})`}><ellipse rx={130} ry={26} fill="#ffd8c0" opacity={0.8} /><ellipse cx={60} cy={-18} rx={70} ry={26} fill="#ffe4d0" opacity={0.8} /></g>)}
		{/* school building: brick facade, rows of windows catching the sunset */}
		<R x={-300} y={360} w={1700} h={900} f="#e2a88a" sw={8} />
		<rect x={-300} y={360} width={1700} height={50} fill="#c88a6e" stroke={OL} strokeWidth={6} />
		<R x={-330} y={330} w={1760} h={40} f="#9a7a8a" sw={6} />
		{Array.from({length: 14}).map((_, r) => <line key={r} x1={-296} y1={430 + r * 60} x2={1396} y2={430 + r * 60} stroke="#d0967a" strokeWidth={2} opacity={0.6} />)}
		{[0, 1, 2].map((r) => Array.from({length: 11}).map((_, c) => {
			const x = -250 + c * 150, y = 460 + r * 230;
			if (r === 2 && (c === 4 || c === 5)) return null;
			const lit = rnd(r * 20 + c) > 0.6;
			return (
				<g key={`${r}${c}`}>
					<R x={x} y={y} w={100} h={150} f={lit ? '#ffe2a0' : '#9cbcd8'} sw={5} />
					<line x1={x + 50} y1={y} x2={x + 50} y2={y + 150} stroke={OL} strokeWidth={4} />
					<path d={`M ${x + 8} ${y + 8} l 26 0 l -18 70 l -26 0 Z`} fill="#fff" opacity={0.4} />
					<rect x={x - 8} y={y + 150} width={116} height={12} fill="#f4e4d4" stroke={OL} strokeWidth={4} />
				</g>
			);
		}))}
		{/* entrance with a porch roof */}
		<R x={330} y={930} w={300} h={330} f="#8a6a5a" sw={6} />
		<R x={350} y={950} w={125} h={310} f="#a8c4dc" sw={5} />
		<R x={485} y={950} w={125} h={310} f="#a8c4dc" sw={5} />
		<path d="M 290 930 L 670 930 L 640 880 L 320 880 Z" fill="#7a8aa8" stroke={OL} strokeWidth={6} />
		<R x={380} y={830} w={200} h={46} f="#f4f0e6" r={6} sw={5} />
		<Tx x={480} y={864} s={30} c="#3a4a7a">ШКОЛА</Tx>
		{/* schoolyard asphalt behind the fence */}
		<rect x={X0} y={1260} width={XW} height={300} fill="#a8a0a8" />
		<path d="M 100 1300 L 380 1300 M 600 1340 L 900 1340" stroke="#fffaf2" strokeWidth={6} strokeDasharray="30 20" opacity={0.6} />
		{/* trees on both sides */}
		<rect x={-170} y={900} width={40} height={600} fill="#6e4c3a" stroke={OL} strokeWidth={6} />
		<Crown x={-150} y={820} s={1.4} seed={3} />
		<rect x={1250} y={880} width={40} height={620} fill="#6e4c3a" stroke={OL} strokeWidth={6} />
		<Crown x={1270} y={800} s={1.5} c="#f4c45a" c2="#e09a3a" seed={5} />
		{/* fence: brick pillars, iron bars with spear tips; the gate stands open */}
		{Array.from({length: 40}).map((_, i) => {
			const x = X0 + 20 + i * 48;
			if (x > 300 && x < 660) return null;
			return (
				<g key={i}>
					<rect x={x - 5} y={1250} width={10} height={320} fill="#3a3a48" />
					<path d={`M ${x - 12} 1258 L ${x} 1226 L ${x + 12} 1258 Z`} fill="#3a3a48" />
				</g>
			);
		})}
		<rect x={X0} y={1300} width={700} height={12} fill="#3a3a48" />
		<rect x={660} y={1300} width={1220} height={12} fill="#3a3a48" />
		<rect x={X0} y={1500} width={700} height={12} fill="#3a3a48" />
		<rect x={660} y={1500} width={1220} height={12} fill="#3a3a48" />
		{[-260, 280, 680, 1180].map((x) => (
			<g key={x}>
				<R x={x - 10} y={1180} w={60} h={400} f="#c87a5e" sw={6} />
				{Array.from({length: 6}).map((_, k) => <line key={k} x1={x - 10} y1={1240 + k * 60} x2={x + 50} y2={1240 + k * 60} stroke="#a8604a" strokeWidth={3} />)}
				<R x={x - 20} y={1160} w={80} h={26} f="#e8d8c8" sw={5} />
			</g>
		))}
		{/* open gate leaves seen at a slant */}
		<path d="M 330 1230 L 380 1270 L 380 1560 L 330 1580 Z" fill="none" stroke="#3a3a48" strokeWidth={10} />
		{[0, 1, 2].map((k) => <line key={k} x1={340 + k * 14} y1={1238 + k * 10} x2={340 + k * 14} y2={1576 - k * 6} stroke="#3a3a48" strokeWidth={7} />)}
		<path d="M 680 1230 L 630 1270 L 630 1560 L 680 1580 Z" fill="none" stroke="#3a3a48" strokeWidth={10} />
		{[0, 1, 2].map((k) => <line key={k} x1={670 - k * 14} y1={1238 + k * 10} x2={670 - k * 14} y2={1576 - k * 6} stroke="#3a3a48" strokeWidth={7} />)}
		{/* arch with the sign */}
		<path d="M 290 1180 Q 480 1060 720 1180" stroke="#3a3a48" strokeWidth={14} fill="none" />
		<g transform="translate(505 1090)">
			<R x={-150} y={-40} w={300} h={70} f="#2e4a7a" r={8} sw={6} />
			<Tx x={0} y={12} s={40} c="#fff4d8">ШКОЛА №17</Tx>
		</g>
		{/* sidewalk tiles in front of the fence */}
		<rect x={X0} y={1570} width={XW} height={360} fill="#d8ccc0" />
		<rect x={X0} y={1570} width={XW} height={20} fill="#b8aca0" stroke={OL} strokeWidth={4} />
		{[0, 70, 160, 270].map((d, i) => <line key={i} x1={X0} y1={1590 + d} x2={X0 + XW} y2={1590 + d} stroke="#b4a89c" strokeWidth={4} />)}
		{Array.from({length: 22}).map((_, i) => {
			const xb = X0 - 400 + i * 130;
			return <line key={i} x1={540 + (xb - 540) * 0.7} y1={1590} x2={xb} y2={1930} stroke="#b4a89c" strokeWidth={4} />;
		})}
		{/* long golden-hour shadows of the fence */}
		{Array.from({length: 26}).map((_, i) => <path key={i} d={`M ${X0 + 20 + i * 72} 1590 l -120 330 l 10 0 l 120 -330 Z`} fill="#6a5a6a" opacity={0.12} />)}
		{/* puddle with the sky in it */}
		<g transform="translate(880 1800)">
			<ellipse rx={200} ry={44} fill="#f6c0a0" stroke="#9a8a8a" strokeWidth={5} />
			<ellipse cx={-30} cy={-6} rx={140} ry={22} fill="#c8b0e0" opacity={0.7} />
			<ellipse cx={-80} cy={-10} rx={30} ry={8} fill="#fff" opacity={0.6} />
			<ellipse cx={60 + Math.sin(t * 2) * 8} cy={6} rx={30 + ((t * 20) % 30)} ry={6 + ((t * 4) % 6)} fill="none" stroke="#fff" strokeWidth={2} opacity={1 - ((t * 20) % 30) / 30} />
		</g>
		{/* bike rack with a bike */}
		<g transform="translate(-100 1640)">
			{[0, 1, 2, 3].map((k) => <path key={k} d={`M ${k * 70} 60 L ${k * 70} 0 Q ${k * 70 + 25} -40 ${k * 70 + 50} 0 L ${k * 70 + 50} 60`} stroke="#5a6a8a" strokeWidth={10} fill="none" />)}
			<g transform="translate(110 20)" stroke={OL} strokeWidth={6} fill="none">
				<circle cx={-60} cy={20} r={46} /><circle cx={70} cy={20} r={46} />
				<path d="M -60 20 L -10 -30 L 50 -30 L 70 20 M -10 -30 L 10 20 L 50 -30 M 50 -30 L 46 -56 L 70 -56" stroke="#d6455a" strokeWidth={8} />
				<path d="M -24 -40 L 6 -40" strokeWidth={10} />
			</g>
		</g>
		{/* bench on the right */}
		<g transform="translate(1220 1700)">
			<R x={-160} y={-120} w={320} h={26} f={wood} r={6} sw={5} />
			<R x={-160} y={-80} w={320} h={26} f={wood} r={6} sw={5} />
			<R x={-170} y={-40} w={340} h={30} f="#d8a878" r={6} sw={6} />
			{[-1, 1].map((sd) => <rect key={sd} x={sd * 130 - 8} y={-120} width={16} height={150} fill="#3a3a48" />)}
		</g>
		{/* falling leaves */}
		{Array.from({length: 18}).map((_, i) => <Leaf key={i} i={i} t={t} x0={-300} x1={1400} y0={700} y1={1900} />)}
		{/* warm wash */}
		<rect x={X0} y={0} width={XW} height={1920} fill="#ffb070" opacity={0.08} />
	</g>
);

/* ================= empty night park ================= */
const Lamp: React.FC<{x: number; t: number; i: number}> = ({x, t, i}) => {
	const fl = 0.9 + 0.1 * Math.sin(t * 13 + i * 2) * (Math.sin(t * 1.7 + i) > 0.85 ? 1 : 0.15);
	return (
		<g>
			{/* glow cone on the ground and the halo */}
			<path d={`M ${x - 30} 640 L ${x - 300} 1800 L ${x + 300} 1800 L ${x + 30} 640 Z`} fill="url(#pnpCone)" opacity={0.55 * fl} />
			<ellipse cx={x} cy={1790} rx={320} ry={60} fill="#ffd890" opacity={0.18 * fl} />
			<circle cx={x} cy={620} r={150} fill="url(#pnpHalo)" opacity={fl} />
			<rect x={x - 12} y={640} width={24} height={1060} fill="#1c2238" stroke={OL} strokeWidth={5} />
			<R x={x - 34} y={1680} w={68} h={30} f="#1c2238" r={6} sw={5} />
			<path d={`M ${x - 46} 600 L ${x + 46} 600 L ${x + 30} 650 L ${x - 30} 650 Z`} fill="#fff0b8" stroke={OL} strokeWidth={5} opacity={fl} />
			<path d={`M ${x - 56} 600 L ${x} 560 L ${x + 56} 600 Z`} fill="#1c2238" stroke={OL} strokeWidth={5} />
			{/* moths around the light */}
			{[0, 1, 2].map((k) => <circle key={k} cx={x + Math.sin(t * (3 + k) + k * 2) * 60} cy={630 + Math.cos(t * (2.4 + k) + k) * 40} r={3} fill="#fff6d0" />)}
		</g>
	);
};
const DarkTree: React.FC<{x: number; s?: number; seed?: number; c?: string}> = ({x, s = 1, seed = 0, c = '#18203a'}) => (
	<g transform={`translate(${x} 1500) scale(${s})`}>
		<path d="M -26 0 L -16 -500 L 16 -500 L 26 0 Z" fill="#141a2e" />
		<path d="M -10 -380 L -110 -500 M 10 -420 L 120 -540" stroke="#141a2e" strokeWidth={16} />
		{Array.from({length: 8}).map((_, i) => {
			const a = (i / 8) * Math.PI * 2 + seed;
			return <circle key={i} cx={Math.cos(a) * 150} cy={-620 + Math.sin(a) * 110} r={110 + rnd(i + seed * 7) * 40} fill={c} />;
		})}
		<circle cx={0} cy={-640} r={170} fill={c} />
		{/* moonlit rim on the right */}
		<path d="M 120 -760 Q 230 -680 210 -560" stroke="#3a4a7a" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
	</g>
);
export const NightPark: React.FC<{t?: number}> = ({t = 0}) => (
	<g>
		<defs>
			<linearGradient id="pnpSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1028" /><stop offset="0.6" stopColor="#1c2850" /><stop offset="1" stopColor="#34406a" /></linearGradient>
			<radialGradient id="pnpHalo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a8" stopOpacity={0.75} /><stop offset="1" stopColor="#ffe8a8" stopOpacity={0} /></radialGradient>
			<linearGradient id="pnpCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6a0" stopOpacity={0.6} /><stop offset="1" stopColor="#ffe6a0" stopOpacity={0.05} /></linearGradient>
			<radialGradient id="pnpMoon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#dce6ff" stopOpacity={0.5} /><stop offset="1" stopColor="#dce6ff" stopOpacity={0} /></radialGradient>
		</defs>
		<rect x={X0} y={0} width={XW} height={1400} fill="url(#pnpSky)" />
		{/* stars twinkle */}
		{Array.from({length: 70}).map((_, i) => {
			const x = X0 + rnd(i) * XW, y = rnd(i + 100) * 1000;
			const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + rnd(i + 3) * 2) + i));
			return i % 9 === 0 ? <path key={i} d={STAR} transform={`translate(${x} ${y}) scale(${0.25 + tw * 0.15})`} fill="#fff8e0" opacity={tw} /> : <circle key={i} cx={x} cy={y} r={1.5 + rnd(i + 5) * 2} fill="#e8eeff" opacity={tw} />;
		})}
		{/* moon with craters */}
		<circle cx={840} cy={300} r={260} fill="url(#pnpMoon)" />
		<circle cx={840} cy={300} r={96} fill="#f4f0dc" stroke={OL} strokeWidth={5} />
		<circle cx={810} cy={280} r={18} fill="#dcd6bc" /><circle cx={870} cy={330} r={12} fill="#dcd6bc" /><circle cx={860} cy={262} r={8} fill="#dcd6bc" />
		<g opacity={0.8}>{[0, 1].map((k) => <ellipse key={k} cx={((t * 8 + k * 900) % 2200) - 400} cy={380 + k * 180} rx={220} ry={30} fill="#2c3866" />)}</g>
		{/* far city with a few lit windows */}
		{Array.from({length: 16}).map((_, i) => {
			const w = 90 + rnd(i) * 80, h = 180 + rnd(i + 20) * 260, x = X0 + i * 120;
			return (
				<g key={i}>
					<rect x={x} y={1300 - h} width={w} height={h} fill="#1a2242" />
					{Array.from({length: 6}).map((_, k) => rnd(i * 10 + k) > 0.55 && <rect key={k} x={x + 14 + (k % 2) * 40} y={1300 - h + 30 + Math.floor(k / 2) * 50} width={16} height={22} fill="#f4d890" opacity={0.7} />)}
				</g>
			);
		})}
		{/* grass, hedges and a gravel path */}
		<rect x={X0} y={1280} width={XW} height={660} fill="#1a2638" />
		<DarkTree x={-200} s={1.1} seed={1} />
		<DarkTree x={430} s={0.8} seed={2} c="#1a2442" />
		<DarkTree x={1300} s={1.2} seed={4} />
		{Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={X0 + 100 + i * 220} cy={1500} rx={150} ry={80} fill={i % 2 ? '#1e2c44' : '#22324c'} stroke="#0e1424" strokeWidth={5} />)}
		<path d={`M ${X0} 1580 L ${X0 + XW} 1580 L ${X0 + XW} 1940 L ${X0} 1940 Z`} fill="#3a4260" />
		<rect x={X0} y={1570} width={XW} height={20} fill="#2a3048" />
		{Array.from({length: 60}).map((_, i) => <ellipse key={i} cx={X0 + rnd(i + 200) * XW} cy={1610 + rnd(i + 300) * 300} rx={6 + rnd(i) * 8} ry={3 + rnd(i) * 3} fill="#4e5878" />)}
		<Lamp x={100} t={t} i={0} />
		<Lamp x={1000} t={t} i={1} />
		<Lamp x={-380} t={t} i={2} />
		{/* trash bin by the right lamp */}
		<g transform="translate(1160 1720)">
			<path d="M -46 0 L -54 -140 L 54 -140 L 46 0 Z" fill="#3a4a5a" stroke={OL} strokeWidth={6} />
			{[-26, 0, 26].map((x) => <line key={x} x1={x} y1={-126} x2={x * 0.9} y2={-12} stroke="#2a3644" strokeWidth={5} />)}
			<R x={-62} y={-156} w={124} h={20} f="#4a5a6a" r={6} sw={5} />
			<path d="M -20 -156 q 10 -30 30 -10" fill="#d8d0c0" stroke={OL} strokeWidth={3} />
		</g>
		{/* fallen leaves on the path */}
		{Array.from({length: 14}).map((_, i) => <path key={i} d="M 0 -10 Q 8 -3 0 10 Q -8 -3 0 -10 Z" transform={`translate(${X0 + rnd(i + 50) * XW} ${1640 + rnd(i + 60) * 260}) rotate(${rnd(i) * 180}) scale(1.6)`} fill="#6a4a3a" opacity={0.8} />)}
		{/* fireflies and drifting leaves */}
		{Array.from({length: 14}).map((_, i) => {
			const x = X0 + 200 + rnd(i + 70) * 1500 + Math.sin(t * 0.6 + i) * 60;
			const y = 1300 + rnd(i + 80) * 400 + Math.cos(t * 0.8 + i * 2) * 40;
			const g = 0.3 + 0.7 * Math.max(0, Math.sin(t * 2 + i * 1.7));
			return <g key={i} opacity={g}><circle cx={x} cy={y} r={12} fill="#e8f8a0" opacity={0.25} /><circle cx={x} cy={y} r={4} fill="#f4ffc0" /></g>;
		})}
		{Array.from({length: 6}).map((_, i) => <Leaf key={i} i={i + 30} t={t} x0={-300} x1={1400} y0={400} y1={1900} c="#7a5a44" />)}
		{/* cold blue wash */}
		<rect x={X0} y={0} width={XW} height={1920} fill="#1a2a6a" opacity={0.12} />
	</g>
);
/* park bench: back and seat (behind the people); ParkBenchFront draws the armrests and front legs after them */
export const ParkBench: React.FC<{x?: number; seatY?: number; w?: number}> = ({x = 540, seatY = GY + 10, w = 900}) => (
	<g>
		<ellipse cx={x} cy={seatY + 236} rx={w * 0.55} ry={30} fill="#000" opacity={0.3} />
		{/* cast-iron back frame */}
		{[-1, 1].map((sd) => <path key={sd} d={`M ${x + sd * (w / 2 - 60)} ${seatY + 230} L ${x + sd * (w / 2 - 50)} ${seatY - 20} L ${x + sd * (w / 2 - 30)} ${seatY - 360}`} stroke="#22263a" strokeWidth={20} fill="none" strokeLinecap="round" />)}
		{/* back slats */}
		{[0, 1, 2].map((k) => (
			<g key={k}>
				<R x={x - w / 2} y={seatY - 340 + k * 90} w={w} h={62} f={k % 2 ? '#a87a54' : '#b8885e'} r={8} sw={7} />
				<path d={`M ${x - w / 2 + 30} ${seatY - 316 + k * 90} q ${w * 0.3} -8 ${w * 0.6} 4`} stroke="#8a6040" strokeWidth={4} fill="none" />
				{[-1, 1].map((sd) => <circle key={sd} cx={x + sd * (w / 2 - 40)} cy={seatY - 309 + k * 90} r={6} fill="#22263a" />)}
			</g>
		))}
		{/* seat: three slats seen from slightly above */}
		{[0, 1, 2].map((k) => <R key={k} x={x - w / 2 - 10 + k * 6} y={seatY - 44 + k * 26} w={w + 20 - k * 12} h={28} f={k % 2 ? '#c4946a' : '#b4865c'} r={6} sw={6} />)}
		<rect x={x - w / 2} y={seatY + 34} width={w} height={22} fill="#7a5638" stroke={OL} strokeWidth={6} />
		{/* carved heart and initials on a slat */}
		<path d={HEART} transform={`translate(${x + w * 0.28} ${seatY - 210}) scale(0.9)`} fill="none" stroke="#7a5034" strokeWidth={3} />
	</g>
);
export const ParkBenchFront: React.FC<{x?: number; seatY?: number; w?: number}> = ({x = 540, seatY = GY + 10, w = 900}) => (
	<g>
		{[-1, 1].map((sd) => {
			const ax = x + sd * (w / 2 + 6);
			return (
				<g key={sd}>
					{/* curly cast-iron leg */}
					<path d={`M ${ax} ${seatY + 40} Q ${ax + sd * 40} ${seatY + 130} ${ax + sd * 10} ${seatY + 230} L ${ax - sd * 40} ${seatY + 230}`} stroke="#22263a" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<circle cx={ax + sd * 30} cy={seatY + 120} r={18} fill="none" stroke="#22263a" strokeWidth={10} />
					{/* armrest */}
					<path d={`M ${ax} ${seatY + 30} L ${ax} ${seatY - 130} Q ${ax} ${seatY - 170} ${ax - sd * 50} ${seatY - 170} L ${ax - sd * 110} ${seatY - 170}`} stroke="#22263a" strokeWidth={20} fill="none" strokeLinecap="round" />
					<path d={`M ${ax - sd * 6} ${seatY - 180} L ${ax - sd * 110} ${seatY - 180}`} stroke="#3a4060" strokeWidth={6} strokeLinecap="round" />
				</g>
			);
		})}
	</g>
);

/* ================= Mira's room: pink, morning, a wall of Egor's photos ================= */
/* one polaroid of Egor. kind: 0 face to camera, 1 from behind, 2 from afar (small, behind a tree), 3 side, sleeping on a desk */
const Polaroid: React.FC<{kind: number; heart?: boolean; circle?: boolean; big?: boolean; mark?: string}> = ({kind, heart, circle, big, mark}) => {
	const W = big ? 170 : 104, H = big ? 200 : 124, ph = big ? 150 : 92, iw = W - 14;
	const sc = iw / 90;
	const hair = '#1e1a22', skin = '#f6d8c4', hood = '#4a5060';
	const boy = (k: number) => {
		if (k === 1) return (
			<g>
				<path d="M 20 92 Q 22 60 45 58 Q 68 60 70 92 Z" fill={hood} stroke={OL} strokeWidth={2} />
				<path d="M 34 60 Q 30 40 45 34 Q 60 40 56 60 Z" fill={hood} />
				<circle cx={45} cy={40} r={15} fill={hair} />
				<path d="M 32 36 l 6 -8 l 4 6 l 6 -8 l 4 8 l 6 -6" stroke={hair} strokeWidth={4} fill="none" />
			</g>
		);
		if (k === 2) return (
			<g>
				<rect x={0} y={60} width={90} height={32} fill="#9ac08a" />
				<rect x={8} y={20} width={8} height={50} fill="#7a5a44" />
				<circle cx={12} cy={20} r={20} fill="#6aa86a" />
				<g transform="translate(60 54) scale(0.4)">
					<path d="M -20 60 Q -18 20 0 18 Q 18 20 20 60 Z" fill={hood} />
					<circle cx={0} cy={0} r={18} fill={skin} />
					<path d="M -18 -2 Q -16 -24 0 -22 Q 16 -24 18 -2 L 10 -8 L 0 -2 L -10 -8 Z" fill={hair} />
				</g>
			</g>
		);
		if (k === 3) return (
			<g>
				<rect x={0} y={66} width={90} height={26} fill="#c99c78" />
				<path d="M 10 74 Q 30 54 60 62 L 70 74 Z" fill={hood} stroke={OL} strokeWidth={2} />
				<ellipse cx={34} cy={58} rx={16} ry={13} fill={skin} />
				<path d="M 18 56 Q 22 38 40 42 Q 54 46 50 56 Z" fill={hair} />
				<path d="M 28 62 q 4 3 8 0" stroke={OL} strokeWidth={2} fill="none" />
				<Tx x={64} y={44} s={12} c="#5a6a9a">z</Tx>
			</g>
		);
		return (
			<g>
				<path d="M 18 92 Q 20 62 45 60 Q 70 62 72 92 Z" fill={hood} stroke={OL} strokeWidth={2} />
				<path d="M 38 62 L 45 74 L 52 62" stroke="#c4ccd8" strokeWidth={2} fill="none" />
				<circle cx={45} cy={42} r={17} fill={skin} stroke={OL} strokeWidth={2} />
				<path d="M 27 42 Q 26 20 45 20 Q 64 20 63 42 L 56 32 L 48 38 L 40 30 L 32 38 Z" fill={hair} />
				<ellipse cx={39} cy={45} rx={2.4} ry={3.2} fill="#4a5466" />
				<ellipse cx={51} cy={45} rx={2.4} ry={3.2} fill="#4a5466" />
				<path d="M 42 53 q 3 1 6 0" stroke={OL} strokeWidth={1.6} fill="none" />
			</g>
		);
	};
	const bg = ['#cfe2f2', '#e6e0d4', '#d6ecd0', '#f0e2c8'][kind % 4];
	return (
		<g>
			<rect x={-W / 2 + 4} y={-H / 2 + 6} width={W} height={H} fill="#000" opacity={0.18} />
			<R x={-W / 2} y={-H / 2} w={W} h={H} f="#fffdf8" sw={3} />
			<g transform={`translate(${-iw / 2} ${-H / 2 + 7})`}>
				<rect width={iw} height={ph} fill={bg} />
				<g transform={`scale(${sc} ${ph / 92})`}>{boy(kind)}</g>
				<rect width={iw} height={ph} fill="none" stroke={OL} strokeWidth={2} />
			</g>
			{heart && [[-0.3, -0.3], [0.32, -0.2], [0.3, 0.2], [-0.32, 0.16]].map(([u, v], i) => <path key={i} d={HEART} transform={`translate(${u * iw} ${-H / 2 + 7 + ph / 2 + v * ph}) scale(${big ? 0.9 : 0.55})`} fill="#f26a9a" stroke="#b03a6a" strokeWidth={2} />)}
			{circle && <ellipse cx={0} cy={-H / 2 + 7 + ph * 0.42} rx={iw * 0.36} ry={ph * 0.34} fill="none" stroke="#e02a3a" strokeWidth={big ? 5 : 3.5} transform="rotate(-8)" />}
			{mark && <Tx x={0} y={H / 2 - 8} s={big ? 30 : 16} c="#e0407a">{mark}</Tx>}
			<circle cx={0} cy={-H / 2 + 4} r={big ? 8 : 6} fill="#e8405a" stroke={OL} strokeWidth={2} />
		</g>
	);
};
/* the photo wall layout (world coords): 8 columns x 5 rows over x 300..1040, y 220..990, plus a big one in the middle */
const PHOTOS = (() => {
	const out: {x: number; y: number; r: number; kind: number; heart: boolean; circle: boolean; mark?: string; ord: number}[] = [];
	const marks = ['мой', '♥', '08:12', 'мой', 'Е.', '♥'];
	let n = 0;
	for (let row = 0; row < 5; row++)
		for (let col = 0; col < 8; col++) {
			const x = 320 + col * 100 + (rnd(n + 1) - 0.5) * 30 + (row % 2) * 30;
			const y = 260 + row * 160 + (rnd(n + 2) - 0.5) * 30;
			if (x > 560 && x < 790 && y > 420 && y < 740) {
				n++;
				continue;
			}
			out.push({x, y, r: (rnd(n + 3) - 0.5) * 22, kind: Math.floor(rnd(n + 4) * 4), heart: rnd(n + 5) > 0.62, circle: rnd(n + 6) > 0.8, mark: rnd(n + 7) > 0.78 ? marks[n % marks.length] : undefined, ord: rnd(n + 8)});
			n++;
		}
	return out;
})();
const ORDER = [...PHOTOS].map((p, i) => [p.ord, i] as [number, number]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
const RANK: number[] = (() => {
	const r: number[] = [];
	ORDER.forEach((pi, k) => (r[pi] = k));
	return r;
})();
const STRINGS: [number, number][] = [[0, 9], [9, 18], [18, 27], [3, 12], [12, 20], [5, 14], [14, 23], [23, 31], [7, 15]];
export const MiraRoom: React.FC<{t?: number; photos?: number}> = ({t = 0, photos = 1}) => {
	const N = PHOTOS.length;
	const vis = (i: number) => clamp(photos * (N + 6) - RANK[i] * 1.0);
	const bigK = clamp(photos * 1.4 - 0.2);
	return (
		<g>
			<defs>
				<linearGradient id="pmrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe0f8" /><stop offset="1" stopColor="#fff2e0" /></linearGradient>
				<pattern id="pmrWall" width={90} height={90} patternUnits="userSpaceOnUse">
					<rect width={90} height={90} fill="#f8d4e0" />
					<path d={HEART} transform="translate(22 26) scale(0.45)" fill="#f2bcd0" />
					<circle cx={68} cy={70} r={4} fill="#fbe4ec" />
				</pattern>
			</defs>
			{/* wall with heart wallpaper, white skirting */}
			<rect x={X0} y={0} width={XW} height={GY} fill="url(#pmrWall)" />
			<rect x={X0} y={GY - 40} width={XW} height={40} fill="#fffaf6" stroke={OL} strokeWidth={5} />
			{/* window with lace curtains (left) */}
			<R x={-330} y={250} w={480} h={720} f="url(#pmrSky)" r={8} sw={10} s={OL} />
			<g opacity={0.9}>
				<rect x={-320} y={700} width={460} height={260} fill="#c8e0c0" />
				{[0, 1, 2].map((k) => <rect key={k} x={-300 + k * 150} y={620 - k * 30} width={110} height={340} fill="#e8dcd0" stroke="#c8b8a8" strokeWidth={3} />)}
				<circle cx={60} cy={380} r={50} fill="#fff6c8" />
			</g>
			<line x1={-90} y1={250} x2={-90} y2={970} stroke="#fffaf6" strokeWidth={16} />
			<line x1={-330} y1={600} x2={150} y2={600} stroke="#fffaf6" strokeWidth={16} />
			<R x={-360} y={966} w={540} h={34} f="#fffaf6" r={6} sw={6} />
			{[-1, 1].map((sd) => {
				const cx = sd < 0 ? -330 : 150;
				const sway = Math.sin(t * 0.9 + sd) * 6;
				return (
					<g key={sd}>
						<path d={`M ${cx - 70} 200 L ${cx + 70} 200 Q ${cx + 60 + sway} 640 ${cx + 76 + sway} 1040 L ${cx - 76 + sway} 1040 Q ${cx - 60} 640 ${cx - 70} 200 Z`} fill="#fffaf8" opacity={0.92} stroke="#e8c8d4" strokeWidth={5} />
						{Array.from({length: 7}).map((_, k) => <circle key={k} cx={cx - 60 + k * 20 + sway} cy={1040} r={11} fill="#fffaf8" stroke="#e8c8d4" strokeWidth={3} />)}
						{Array.from({length: 12}).map((_, k) => <path key={k} d={HEART} transform={`translate(${cx - 40 + (k % 3) * 40 + sway * (k / 12)} ${280 + Math.floor(k / 3) * 180}) scale(0.5)`} fill="none" stroke="#f0c0d0" strokeWidth={3} />)}
						<path d={`M ${cx - 70} 640 Q ${cx} 680 ${cx + 70} 640`} stroke="#f2a8c0" strokeWidth={10} fill="none" />
					</g>
				);
			})}
			<rect x={-460} y={186} width={720} height={20} rx={10} fill="#fffaf6" stroke={OL} strokeWidth={5} />
			{/* morning sun rays onto the floor */}
			<path d="M -330 600 L 500 1920 L 980 1920 L 150 600 Z" fill="#fff4d0" opacity={0.14 + Math.sin(t * 0.5) * 0.03} />
			{/* fairy lights: a swag across the top, bulbs twinkle */}
			<path d="M -400 120 Q 0 230 400 140 Q 800 240 1480 130" stroke="#5a4a4a" strokeWidth={4} fill="none" />
			{Array.from({length: 22}).map((_, i) => {
				const u = i / 21;
				const x = -400 + u * 1880;
				const y = u < 0.425 ? 120 + Math.sin((u / 0.425) * Math.PI) * 80 : 140 + Math.sin(((u - 0.425) / 0.575) * Math.PI) * 90;
				const on = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.3);
				const c = ['#ffe08a', '#ffb0c8', '#c8e8ff'][i % 3];
				return <g key={i}><circle cx={x} cy={y + 14} r={20} fill={c} opacity={0.3 * on} /><ellipse cx={x} cy={y + 14} rx={7} ry={10} fill={c} stroke={OL} strokeWidth={2} opacity={0.5 + 0.5 * on} /></g>;
			})}
			{/* the photo wall: cork board behind, then rows of polaroids, red string, one big framed photo in the middle */}
			<R x={280} y={200} w={800} h={850} f="#e8c4a8" r={10} sw={8} />
			{Array.from({length: 80}).map((_, i) => <circle key={i} cx={290 + rnd(i + 400) * 780} cy={210 + rnd(i + 500) * 830} r={2.5} fill="#c8a080" />)}
			{STRINGS.map(([a, b], k) => {
				const A = PHOTOS[a], B = PHOTOS[b];
				if (!A || !B) return null;
				const o = Math.min(vis(a), vis(b));
				return <path key={k} d={`M ${A.x} ${A.y - 58} Q ${(A.x + B.x) / 2} ${(A.y + B.y) / 2 - 20 + 30} ${B.x} ${B.y - 58}`} stroke="#d8243a" strokeWidth={3} fill="none" opacity={o} />;
			})}
			{PHOTOS.map((p, i) => (
				<g key={i} transform={`translate(${p.x} ${p.y + (1 - vis(i)) * -20}) rotate(${p.r})`} opacity={vis(i)}>
					<Polaroid kind={p.kind} heart={p.heart} circle={p.circle} mark={p.mark} />
				</g>
			))}
			<g transform={`translate(676 590) rotate(-3) scale(${0.9 + 0.1 * bigK})`} opacity={bigK}>
				{Array.from({length: 12}).map((_, i) => {
					const a = (i / 12) * Math.PI * 2;
					return <path key={i} d={HEART} transform={`translate(${Math.cos(a) * 130} ${Math.sin(a) * 150}) scale(${1 + 0.15 * Math.sin(t * 3 + i)})`} fill="#f26a9a" stroke={OL} strokeWidth={2.5} />;
				})}
				<Polaroid kind={0} big heart circle mark="МОЙ" />
			</g>
			<Tx x={940} y={1030} s={34} c="#e0407a" rot={-4} op={clamp(photos * 2 - 1)}>Егор ♥ Мира</Tx>
			{/* shelf with plushies (right, high) */}
			<g transform="translate(1120 520)">
				<R x={0} y={0} w={340} h={22} f="#fffaf6" r={4} sw={5} />
				{/* bunny */}
				<g transform="translate(70 -10)">
					<ellipse cx={0} cy={-40} rx={42} ry={40} fill="#fff4f6" stroke={OL} strokeWidth={5} />
					<ellipse cx={-16} cy={-110} rx={12} ry={36} fill="#fff4f6" stroke={OL} strokeWidth={5} />
					<ellipse cx={16} cy={-110} rx={12} ry={36} fill="#fff4f6" stroke={OL} strokeWidth={5} />
					<circle cx={0} cy={-80} r={30} fill="#fff4f6" stroke={OL} strokeWidth={5} />
					<circle cx={-10} cy={-82} r={4} fill={OL} /><circle cx={10} cy={-82} r={4} fill={OL} />
					<ellipse cx={-18} cy={-72} rx={7} ry={4} fill="#f6a8c0" /><ellipse cx={18} cy={-72} rx={7} ry={4} fill="#f6a8c0" />
				</g>
				{/* bear */}
				<g transform="translate(200 -10)">
					<ellipse cx={0} cy={-46} rx={50} ry={46} fill="#d8a888" stroke={OL} strokeWidth={5} />
					<circle cx={-28} cy={-120} r={14} fill="#d8a888" stroke={OL} strokeWidth={5} /><circle cx={28} cy={-120} r={14} fill="#d8a888" stroke={OL} strokeWidth={5} />
					<circle cx={0} cy={-96} r={36} fill="#d8a888" stroke={OL} strokeWidth={5} />
					<ellipse cx={0} cy={-86} rx={14} ry={10} fill="#f4dcc8" />
					<circle cx={-12} cy={-102} r={4} fill={OL} /><circle cx={12} cy={-102} r={4} fill={OL} />
					<path d={HEART} transform="translate(0 -40) scale(1)" fill="#f26a8a" />
				</g>
				<R x={270} y={-90} w={50} h={90} f="#c8b0f0" r={8} sw={4} />
			</g>
			{/* mirror with heart stickers */}
			<g transform="translate(1300 860)">
				<ellipse rx={110} ry={150} fill="#f4c8d8" stroke={OL} strokeWidth={8} />
				<ellipse rx={90} ry={128} fill="#dcecf6" stroke={OL} strokeWidth={4} />
				<path d="M -50 -80 l 30 -20 M -60 -40 l 50 -40" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
				{[[-70, 110], [80, -100], [70, 90]].map(([x, y], i) => <path key={i} d={HEART} transform={`translate(${x} ${y}) scale(1.1)`} fill="#f26a9a" stroke={OL} strokeWidth={2} />)}
			</g>
			{/* desk with a camera and a printer printing one more photo */}
			<g transform="translate(1180 1200)">
				<R x={-170} y={0} w={420} h={30} f="#fffaf6" r={6} sw={6} />
				<R x={-150} y={30} w={380} h={170} f="#f6e0e8" r={4} sw={6} />
				<R x={-130} y={50} w={160} h={60} f="#fbeef2" r={4} sw={4} />
				<circle cx={-50} cy={80} r={8} fill="#e0a0b8" stroke={OL} strokeWidth={3} />
				<rect x={-140} y={200} width={20} height={200} fill="#e8d0d8" stroke={OL} strokeWidth={4} />
				<rect x={210} y={200} width={20} height={200} fill="#e8d0d8" stroke={OL} strokeWidth={4} />
				{/* printer */}
				<R x={-150} y={-90} w={170} h={90} f="#f4f4f8" r={10} sw={5} />
				<rect x={-130} y={-100} width={130} height={16} fill="#d8d8e0" stroke={OL} strokeWidth={4} />
				<g transform={`translate(-65 ${-100 - ((t * 6) % 30)})`}>
					<R x={-32} y={-60} w={64} h={60} f="#fffdf8" sw={3} />
					<rect x={-26} y={-54} width={52} height={40} fill="#cfe2f2" />
					<circle cx={0} cy={-38} r={8} fill="#f6d8c4" /><path d="M -8 -40 q 8 -12 16 0" fill="#1e1a22" />
				</g>
				<circle cx={-20} cy={-50} r={5} fill="#7ae08a" />
				{/* camera */}
				<g transform="translate(120 -46)">
					<R x={-60} y={-40} w={120} h={80} f="#f4a8c0" r={14} sw={5} />
					<circle r={28} fill="#3a3440" stroke={OL} strokeWidth={5} />
					<circle r={14} fill="#6a7a9a" />
					<circle cx={-6} cy={-6} r={5} fill="#fff" opacity={0.8} />
					<R x={30} y={-54} w={22} h={14} f="#fffaf6" r={4} sw={3} />
				</g>
				{/* desk lamp */}
				<path d="M 220 0 L 230 -20 L 200 -150 L 140 -190" stroke={OL} strokeWidth={10} fill="none" strokeLinecap="round" />
				<path d="M 110 -220 L 180 -180 L 150 -150 Z" fill="#fffaf6" stroke={OL} strokeWidth={5} />
			</g>
			{/* floor: pale boards and a fluffy round rug */}
			<PlankFloor c="#ead2c4" cs="#d0b2a4" />
			<ellipse cx={600} cy={1800} rx={560} ry={110} fill="#f6b8cc" stroke={OL} strokeWidth={7} />
			<ellipse cx={600} cy={1800} rx={470} ry={84} fill="none" stroke="#fbd4e0" strokeWidth={10} strokeDasharray="4 18" strokeLinecap="round" />
			{Array.from({length: 30}).map((_, i) => {
				const a = (i / 30) * Math.PI * 2;
				return <path key={i} d={`M ${600 + Math.cos(a) * 560} ${1800 + Math.sin(a) * 110} l ${Math.cos(a) * 14} ${Math.sin(a) * 6}`} stroke="#f6b8cc" strokeWidth={8} strokeLinecap="round" />;
			})}
			{/* slippers by the rug */}
			{[0, 1].map((k) => <g key={k} transform={`translate(${1000 + k * 70} 1860) rotate(${k ? 8 : -6})`}><ellipse rx={34} ry={16} fill="#fff0f4" stroke={OL} strokeWidth={4} /><circle cx={-6} cy={-12} r={12} fill="#f6b8cc" stroke={OL} strokeWidth={3} /></g>)}
			{/* soft pink morning wash */}
			<rect x={X0} y={0} width={XW} height={1920} fill="#ffd0e0" opacity={0.08} />
		</g>
	);
};
/* pink bed (same API as Bed in SosedSets): headboard, mattress, pillow. pillow = [centre x, centre y, width, height] */
export const PinkBed: React.FC<{x?: number; y?: number; w?: number; pillow?: [number, number, number, number]}> = ({x = 540, y = 1460, w = 860, pillow}) => {
	const [pcx, pcy, pw, ph] = pillow ?? [x - w / 2 + 170, y - 85, 280, 140];
	const L = pcx - pw / 2, Rr = pcx + pw / 2, T = pcy - ph / 2, Bt = pcy + ph / 2;
	const pil = `M ${L} ${T} Q ${pcx} ${T - ph * 0.1} ${Rr} ${T} Q ${Rr + pw * 0.05} ${pcy} ${Rr} ${Bt} Q ${pcx} ${Bt + ph * 0.1} ${L} ${Bt} Q ${L - pw * 0.05} ${pcy} ${L} ${T} Z`;
	const x0 = x - w / 2;
	return (
		<g>
			<ellipse cx={x} cy={y + 236} rx={w * 0.56} ry={26} fill="#5a2a40" opacity={0.25} />
			{/* white headboard with a scalloped, padded top and a pink heart */}
			<path d={`M ${x0 - 40} ${y + 160} L ${x0 - 40} ${y - 400} Q ${x0 - 40} ${y - 480} ${x0} ${y - 480} Q ${x0 + 40} ${y - 480} ${x0 + 40} ${y - 400} L ${x0 + 40} ${y + 160} Z`} fill="#fffaf6" stroke={OL} strokeWidth={8} />
			{[0, 1, 2, 3].map((k) => <circle key={k} cx={x0} cy={y - 380 + k * 120} r={7} fill="#f2b8cc" stroke={OL} strokeWidth={3} />)}
			<path d={HEART} transform={`translate(${x0} ${y - 440}) scale(1.2)`} fill="#f26a9a" stroke={OL} strokeWidth={3} />
			{/* frame + legs */}
			<rect x={x0 + 10} y={y + 120} width={w - 20} height={110} fill="#f6d0dc" stroke={OL} strokeWidth={8} />
			<path d={`M ${x0 + 30} ${y + 160} L ${x0 + w - 30} ${y + 160}`} stroke="#e8b0c4" strokeWidth={5} />
			{Array.from({length: Math.floor((w - 60) / 60)}).map((_, i) => <circle key={i} cx={x0 + 50 + i * 60} cy={y + 195} r={5} fill="#fffaf6" />)}
			{[x0 + 24, x0 + w - 64].map((lx) => <R key={lx} x={lx} y={y + 226} w={40} h={22} f="#fffaf6" r={4} sw={5} />)}
			{/* mattress with a pink sheet and a ruffle */}
			<R x={x0} y={y - 40} w={w} h={160} f="#ffeef4" r={20} sw={8} />
			<path d={`M ${x0 + 14} ${y + 70} Q ${x} ${y + 92} ${x0 + w - 14} ${y + 70}`} stroke="#f2c4d4" strokeWidth={8} fill="none" />
			{Array.from({length: Math.floor(w / 40)}).map((_, i) => <path key={i} d={`M ${x0 + 10 + i * 40} ${y + 110} q 20 18 40 0`} stroke="#f2b8cc" strokeWidth={5} fill="none" />)}
			{/* pillow with a heart print and a soft shade where the head presses */}
			<path d={pil} fill="#fff6fa" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d={`M ${L + pw * 0.06} ${T + ph * 0.12} Q ${pcx} ${T + ph * 0.02} ${Rr - pw * 0.06} ${T + ph * 0.12}`} stroke="#f2d0dc" strokeWidth={5} fill="none" strokeDasharray="14 10" />
			{[[-0.32, -0.15], [0.3, -0.2], [0.34, 0.24]].map(([u, v], i) => <path key={i} d={HEART} transform={`translate(${pcx + u * pw} ${pcy + v * ph}) scale(0.7)`} fill="#f6b8cc" />)}
			<ellipse cx={pcx + pw * 0.08} cy={pcy + ph * 0.18} rx={pw * 0.36} ry={ph * 0.22} fill="#f2d8e2" opacity={0.7} />
		</g>
	);
};
/* pink blanket over the sleeper (drawn after the figure). Same API as Blanket in SosedSets */
export const PinkBlanket: React.FC<{x?: number; y?: number; w?: number; kick?: number; x0?: number; bot?: number}> = ({x = 540, y = 1460, w = 860, kick = 0, x0, bot}) => {
	const a = x0 ?? x - w / 2 + 250;
	const yb = bot ?? y + 150;
	const top = y - (x0 === undefined ? 200 : 240);
	return (
		<g>
			<path d={`M ${a} ${top + kick * 10} Q ${(a + x + w / 2) / 2} ${y - 260 - kick * 30} ${x + w / 2} ${y - 150} L ${x + w / 2 + 10} ${yb} L ${a - 20} ${yb} Z`} fill="#f4a6c0" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
			<path d={`M ${a + 120} ${y - 150} q 40 120 10 ${yb - y + 130} M ${(a + x + w / 2) / 2 + 60} ${y - 190} q 30 160 -10 ${yb - y + 170}`} stroke="#d884a2" strokeWidth={7} fill="none" strokeLinecap="round" />
			{/* turned-down white hem with lace dots */}
			<path d={`M ${a} ${top} Q ${a + 22} ${y - 30} ${a - 20} ${yb} L ${a + 40} ${yb} Q ${a + 70} ${y - 30} ${a + 46} ${y - (x0 === undefined ? 206 : 244)} Z`} fill="#fff6fa" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			{[0.2, 0.4, 0.6, 0.8].map((k) => <circle key={k} cx={a + 12 + k * 8} cy={top + (yb - top) * k} r={5} fill="#f6b8cc" />)}
			{Array.from({length: 7}).map((_, i) => <path key={i} d={HEART} transform={`translate(${a + 150 + (i % 4) * ((x + w / 2 - a - 220) / 3)} ${y - 70 + Math.floor(i / 4) * 110 - (i % 2) * 24}) scale(1.3)`} fill="#fff6fa" opacity={0.85} />)}
			<path d={`M ${a + 46} ${y - 204} Q ${(a + x + w / 2) / 2} ${y - 250} ${x + w / 2} ${y - 150}`} stroke="#fff" strokeWidth={14} fill="none" opacity={0.5} />
		</g>
	);
};
