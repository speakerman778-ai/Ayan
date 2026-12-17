import React from 'react';
import {GY, HEART, OL, R, Tx} from './ZontSets';

/* «Сосед по парте» 2 «Прогул»: квартира Миры — прихожая, кухня с холодильником, гостиная, мелкие вещи.
   Floor at GY, people stand at GY + 120. Sets are drawn wide (x -400..1480). */

const wood = '#c99c78', woodSh = '#a87c58';
const rnd = (i: number) => {
	const x = Math.sin(i * 91.7 + 13.1) * 43758.5453;
	return x - Math.floor(x);
};
/* pink wallpaper with small hearts and a stripe */
const Wallpaper: React.FC<{c?: string; c2?: string; y1?: number}> = ({c = '#f8e2ea', c2 = '#f0cfdc', y1 = 1150}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={y1} fill={c} />
		{Array.from({length: 12}).map((_, i) => <rect key={i} x={-400 + i * 160} y={0} width={60} height={y1} fill={c2} opacity={0.5} />)}
		{Array.from({length: 60}).map((_, i) => <path key={i} d={HEART} transform={`translate(${-380 + (i % 12) * 160 + 110} ${60 + Math.floor(i / 12) * 220 + (i % 2) * 110}) scale(0.7)`} fill="#f2b8cc" opacity={0.7} />)}
		<rect x={-400} y={y1} width={1880} height={GY - y1} fill="#ecc6d4" />
		{Array.from({length: 24}).map((_, i) => <line key={i} x1={-400 + i * 80} y1={y1} x2={-400 + i * 80} y2={GY} stroke="#dcb0c0" strokeWidth={5} />)}
		<rect x={-400} y={y1 - 12} width={1880} height={22} fill="#fff4f8" stroke={OL} strokeWidth={4} />
		<rect x={-400} y={GY - 30} width={1880} height={30} fill="#fff4f8" stroke={OL} strokeWidth={4} />
	</g>
);
const Floor: React.FC<{c?: string; c2?: string}> = ({c = '#d8a880', c2 = '#c8966e'}) => (
	<g>
		<rect x={-400} y={GY} width={1880} height={500} fill={c} />
		{Array.from({length: 8}).map((_, i) => <line key={i} x1={-400} y1={GY + 20 + i * i * 9} x2={1480} y2={GY + 20 + i * i * 9} stroke={c2} strokeWidth={5} />)}
		{Array.from({length: 30}).map((_, i) => <line key={i} x1={-400 + rnd(i) * 1880} y1={GY + 30 + (i % 7) * 50} x2={-400 + rnd(i) * 1880} y2={GY + 70 + (i % 7) * 56} stroke={c2} strokeWidth={4} />)}
	</g>
);

/* ---------- прихожая: заперта входная дверь с замком и цепочкой ---------- */
export const DOOR = {x: 360, y: 400, w: 420, h: 1200, handle: [730, 1050] as [number, number]};
export const AptHall: React.FC<{t?: number; rattle?: number}> = ({t = 0, rattle = 0}) => {
	const sh = Math.sin(t * 60) * 4 * rattle;
	const {x, y, w, h} = DOOR;
	return (
		<g>
			<Wallpaper />
			{/* lamp on the ceiling with a cone */}
			<line x1={540} y1={0} x2={540} y2={110} stroke={OL} strokeWidth={6} />
			<path d="M 470 110 L 610 110 L 580 170 L 500 170 Z" fill="#ffe8b0" stroke={OL} strokeWidth={6} />
			<path d="M 500 170 L 580 170 L 900 1600 L 180 1600 Z" fill="#fff4d2" opacity={0.18} />
			{/* door frame and door */}
			<R x={x - 40} y={y - 40} w={w + 80} h={h + 40} f="#fff4f8" r={6} sw={8} s={OL} />
			<g transform={`translate(${sh} 0)`}>
				<R x={x} y={y} w={w} h={h} f="#8a5a48" r={4} sw={8} s={OL} />
				<R x={x + 40} y={y + 60} w={w - 80} h={420} f="#7a4c3c" r={8} sw={5} s={OL} />
				<R x={x + 40} y={y + 560} w={w - 80} h={560} f="#7a4c3c" r={8} sw={5} s={OL} />
				{/* peephole, number */}
				<circle cx={x + w / 2} cy={y + 260} r={16} fill="#d8d0c0" stroke={OL} strokeWidth={5} />
				<circle cx={x + w / 2} cy={y + 260} r={6} fill="#2a2430" />
				<R x={x + w / 2 - 50} y={y + 140} w={100} h={56} f="#e8c070" r={6} sw={4} s={OL} />
				<Tx x={x + w / 2} y={y + 182} s={36}>14</Tx>
				{/* handle, lock, chain */}
				<R x={x + w - 80} y={y + 600} w={40} h={160} f="#e8c070" r={10} sw={5} s={OL} />
				<R x={x + w - 130} y={y + 640} w={110} h={28} f="#f0d080" r={14} sw={5} s={OL} />
				<circle cx={x + w - 60} cy={y + 720} r={10} fill={OL} />
				<rect x={x + w - 64} y={y + 720} width={8} height={22} fill={OL} />
				<R x={x + w - 90} y={y + 470} w={60} h={50} f="#c8c8d0" r={6} sw={4} s={OL} />
				<path d={`M ${x + w - 60} ${y + 500} q -60 ${40 + sh * 2} -130 10`} stroke="#b8b8c4" strokeWidth={9} fill="none" strokeDasharray="12 6" />
				<R x={x + w - 200} y={y + 492} w={22} h={36} f="#c8c8d0" r={4} sw={4} s={OL} />
			</g>
			{/* coat rack with her coat and his jacket */}
			<R x={-260} y={520} w={420} h={30} f={wood} r={8} sw={6} s={OL} />
			{[-200, -60, 80].map((px, i) => <circle key={i} cx={px} cy={560} r={14} fill="#e8c070" stroke={OL} strokeWidth={4} />)}
			<path d="M -230 570 Q -260 800 -240 1080 L -120 1080 Q -110 820 -170 570 Z" fill="#f4b4c8" stroke={OL} strokeWidth={6} />
			<path d="M -200 620 l 0 380" stroke="#e090a8" strokeWidth={5} />
			<path d="M 40 570 Q 10 780 30 1000 L 150 1000 Q 160 780 110 570 Z" fill="#4a5060" stroke={OL} strokeWidth={6} />
			<path d="M 60 600 q 30 30 50 0" stroke="#e8e8e8" strokeWidth={5} fill="none" />
			{/* shoe shelf */}
			<R x={-300} y={1380} w={460} h={220} f="#fff4f8" r={8} sw={6} s={OL} />
			<line x1={-300} y1={1490} x2={160} y2={1490} stroke={OL} strokeWidth={5} />
			<path d="M -270 1480 q 0 -50 60 -50 l 50 0 q 20 0 20 50 Z" fill="#f08aa8" stroke={OL} strokeWidth={4} />
			<path d="M -120 1480 q 0 -50 60 -50 l 50 0 q 20 0 20 50 Z" fill="#f08aa8" stroke={OL} strokeWidth={4} />
			<path d="M -260 1590 q 0 -60 80 -60 l 70 0 q 26 0 26 60 Z" fill="#e8e8e8" stroke={OL} strokeWidth={4} />
			<path d="M -60 1590 q 0 -60 80 -60 l 70 0 q 26 0 26 60 Z" fill="#e8e8e8" stroke={OL} strokeWidth={4} />
			{/* mirror with heart stickers + a key hook (empty) */}
			<ellipse cx={1050} cy={760} rx={150} ry={220} fill="#dcecf4" stroke={wood} strokeWidth={22} />
			<ellipse cx={1050} cy={760} rx={150} ry={220} fill="none" stroke={OL} strokeWidth={5} />
			<path d="M 980 620 L 1060 560 L 1000 700 Z" fill="#fff" opacity={0.6} />
			{[[960, 900], [1130, 600], [1110, 930]].map(([hx, hy], i) => <path key={i} d={HEART} transform={`translate(${hx} ${hy}) scale(1.3)`} fill="#f08aa8" stroke={OL} strokeWidth={2} />)}
			<R x={1000} y={1080} w={120} h={40} f={wood} r={6} sw={4} s={OL} />
			<Tx x={1060} y={1110} s={24} c="#fff4f8">КЛЮЧИ</Tx>
			<path d="M 1030 1120 l 0 24 M 1090 1120 l 0 24" stroke={OL} strokeWidth={5} strokeLinecap="round" />
			{/* plant */}
			<path d="M 1220 1600 l 14 -150 l 120 0 l 14 150 Z" fill="#e8a888" stroke={OL} strokeWidth={6} />
			{[-60, -20, 20, 60].map((a, i) => <path key={i} d={`M 1294 1450 q ${a} -120 ${a * 2} -220`} stroke="#5a9a6a" strokeWidth={16} fill="none" strokeLinecap="round" />)}
			<Floor />
			<ellipse cx={560} cy={1760} rx={420} ry={90} fill="#f4b4c8" stroke={OL} strokeWidth={6} />
			<Tx x={560} y={1780} s={44} c="#fff4f8">♥ ДОМА ♥</Tx>
		</g>
	);
};

/* ---------- кухня: окно, шкафчики, плита, холодильник с планом ---------- */
export const FRIDGE = {x: 880, y: 500, w: 330, h: 1100};
export const COUNTER_Y = 1230;
export const Kitchen2: React.FC<{t?: number; plan?: boolean; pan?: boolean; children?: React.ReactNode}> = ({t = 0, plan = true, pan = true, children}) => {
	const {x, y, w, h} = FRIDGE;
	return (
		<g>
			<rect x={-400} y={0} width={1880} height={GY} fill="#fbeef0" />
			{/* tiles behind the counter */}
			{Array.from({length: 24}).map((_, i) => Array.from({length: 4}).map((__, j) => <rect key={`${i}_${j}`} x={-400 + i * 80} y={COUNTER_Y - 330 + j * 80} width={78} height={78} fill={(i + j) % 2 ? '#e4f2ec' : '#f4faf6'} stroke="#cfe2d8" strokeWidth={2} />))}
			{/* window with daylight, curtains, plants on the sill */}
			<R x={-300} y={220} w={460} h={560} f="#cfe6f6" r={6} sw={9} s={OL} />
			<rect x={-290} y={560} width={440} height={210} fill="#b8dcb0" />
			<path d="M -290 600 q 80 -60 160 -10 q 80 -50 150 0 q 60 -30 130 10 L 150 770 L -290 770 Z" fill="#9acb90" />
			<line x1={-70} y1={220} x2={-70} y2={780} stroke={OL} strokeWidth={7} />
			<line x1={-300} y1={480} x2={160} y2={480} stroke={OL} strokeWidth={7} />
			<path d="M -340 190 Q -300 480 -330 800 L -250 800 Q -270 480 -230 190 Z" fill="#f6c6d8" stroke={OL} strokeWidth={5} />
			<path d="M 200 190 Q 160 480 190 800 L 110 800 Q 130 480 90 190 Z" fill="#f6c6d8" stroke={OL} strokeWidth={5} />
			<R x={-330} y={780} w={520} h={24} f="#fff4f8" r={6} sw={5} s={OL} />
			{[-240, -100, 40].map((px, i) => (
				<g key={i}>
					<path d={`M ${px} 780 l 10 -70 l 60 0 l 10 70 Z`} fill={['#f2a8b8', '#a8d0e8', '#f4d88a'][i]} stroke={OL} strokeWidth={4} />
					<path d={`M ${px + 40} 710 q -30 -50 0 -90 q 30 40 0 90`} fill="#6ab07a" stroke={OL} strokeWidth={4} />
				</g>
			))}
			<path d="M -300 220 L 160 220 L 520 1600 L 40 1600 Z" fill="#fffbe0" opacity={0.12} />
			{/* upper cabinets */}
			{[260, 460].map((cx, i) => (
				<g key={i}>
					<R x={cx} y={200} w={190} h={330} f="#fff4f8" r={8} sw={6} s={OL} />
					<circle cx={cx + (i ? 30 : 160)} cy={480} r={10} fill="#e8c070" stroke={OL} strokeWidth={3} />
				</g>
			))}
			{/* shelf with jars and cups */}
			<R x={660} y={460} w={200} h={20} f={wood} sw={4} s={OL} />
			{['#f08aa8', '#9ad0f4', '#fff2a8'].map((c, i) => <R key={i} x={672 + i * 62} y={380} w={50} h={80} f={c} r={10} sw={4} s={OL} />)}
			{/* counter with drawers, sink, stove */}
			<R x={-400} y={COUNTER_Y} w={1260} h={40} f="#e8e0d8" r={6} sw={7} s={OL} />
			<R x={-380} y={COUNTER_Y + 40} w={1220} h={GY - COUNTER_Y - 40} f="#f6c6d8" r={4} sw={7} s={OL} />
			{Array.from({length: 5}).map((_, i) => (
				<g key={i}>
					<R x={-360 + i * 240} y={COUNTER_Y + 70} w={220} h={280} f="#f8d4e0" r={6} sw={5} s={OL} />
					<R x={-290 + i * 240} y={COUNTER_Y + 100} w={80} h={16} f="#e8c070" r={8} sw={3} s={OL} />
				</g>
			))}
			{/* stove top */}
			<R x={380} y={COUNTER_Y - 14} w={300} h={18} f="#3a3440" r={4} sw={4} s={OL} />
			<ellipse cx={460} cy={COUNTER_Y - 16} rx={50} ry={8} fill="#5a5260" />
			<ellipse cx={600} cy={COUNTER_Y - 16} rx={50} ry={8} fill="#5a5260" />
			{/* a pan with steam */}
			{pan && <g>
				<path d={`M 410 ${COUNTER_Y - 18} l 10 -50 l 140 0 l 10 50 Z`} fill="#8a8a98" stroke={OL} strokeWidth={5} />
				<line x1={570} y1={COUNTER_Y - 50} x2={680} y2={COUNTER_Y - 60} stroke={OL} strokeWidth={10} strokeLinecap="round" />
				{[0, 1, 2].map((i) => <path key={i} d={`M ${450 + i * 40} ${COUNTER_Y - 80 - ((t * 40 + i * 30) % 90)} q 14 -20 0 -40 q -14 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />)}
			</g>}
			{children}
			{/* fridge */}
			<R x={x} y={y} w={w} h={h} f="#f4f6f8" r={30} sw={8} s={OL} />
			<line x1={x} y1={y + 400} x2={x + w} y2={y + 400} stroke={OL} strokeWidth={6} />
			<R x={x + 20} y={y + 120} w={18} h={200} f="#d8dce4" r={9} sw={4} s={OL} />
			<R x={x + 20} y={y + 460} w={18} h={260} f="#d8dce4" r={9} sw={4} s={OL} />
			<path d={`M ${x + w - 40} ${y + 30} L ${x + w - 40} ${y + h - 60}`} stroke="#fff" strokeWidth={10} opacity={0.7} />
			{/* magnets */}
			{[[x + 80, y + 60, '#f08aa8'], [x + 250, y + 90, '#9ad0f4'], [x + 260, y + 520, '#fff2a8'], [x + 90, y + 760, '#a8e0b8']].map(([mx, my, c], i) => <path key={i} d={HEART} transform={`translate(${mx} ${my}) scale(1.6)`} fill={c as string} stroke={OL} strokeWidth={2} />)}
			{/* photo of the two of them */}
			<g transform={`translate(${x + 200} ${y + 200}) rotate(6)`}>
				<R x={-60} y={-70} w={120} h={140} f="#fff" r={4} sw={4} s={OL} />
				<rect x={-48} y={-58} width={96} height={90} fill="#f6d8e4" />
				<circle cx={-20} cy={-10} r={18} fill="#f4b4c8" stroke={OL} strokeWidth={3} />
				<circle cx={20} cy={-10} r={18} fill="#2a2430" stroke={OL} strokeWidth={3} />
				<path d={HEART} transform="translate(0 -36) scale(0.7)" fill="#f08aa8" />
			</g>
			{plan && (
				<g transform={`translate(${x + 60} ${y + 500}) rotate(-3)`}>
					<R x={0} y={0} w={210} h={280} f="#fffdf6" r={4} sw={5} s={OL} />
					<Tx x={105} y={46} s={26} c="#d6455a">ПЛАН ♥</Tx>
					{[0, 1, 2, 3].map((i) => <line key={i} x1={20} y1={90 + i * 46} x2={180 - (i % 2) * 30} y2={90 + i * 46} stroke="#9a7ad8" strokeWidth={6} strokeLinecap="round" />)}
					{[0, 1, 2].map((i) => <path key={i} d={HEART} transform={`translate(${190} ${84 + i * 46}) scale(0.6)`} fill="#f08aa8" />)}
					<circle cx={105} cy={-4} r={14} fill="#f08aa8" stroke={OL} strokeWidth={3} />
				</g>
			)}
			<Floor c="#e8d2c0" c2="#d4bca8" />
			{/* checker rug */}
			{Array.from({length: 8}).map((_, i) => <rect key={i} x={200 + i * 90} y={1700} width={90} height={110} fill={i % 2 ? '#f6c6d8' : '#fff4f8'} stroke={OL} strokeWidth={3} />)}
		</g>
	);
};
/* the plan on the fridge, full-screen insert; k 0..1 reveals the lines */
export const PlanInsert: React.FC<{t: number; k?: number}> = ({t, k = 1}) => {
	const lines = [['10:00', 'рисуешь меня ♥'], ['13:00', 'готовим ♥'], ['18:00', 'кино ♥'], ['весь день', 'ВМЕСТЕ ♥♥♥']];
	return (
		<g>
			<rect width={1080} height={1920} fill="#eef0f4" />
			<path d="M 960 0 L 1000 0 L 1000 1920 L 960 1920 Z" fill="#fff" opacity={0.8} />
			{Array.from({length: 6}).map((_, i) => <path key={i} d={HEART} transform={`translate(${120 + (i % 3) * 360} ${200 + Math.floor(i / 3) * 1500}) scale(2.2) rotate(${i * 20})`} fill={['#f08aa8', '#9ad0f4', '#fff2a8'][i % 3]} stroke={OL} strokeWidth={2} />)}
			<g transform={`translate(540 900) rotate(${-2 + Math.sin(t) * 0.4})`}>
				<rect x={-380} y={-540} width={760} height={1060} fill="#d8d0c4" opacity={0.5} transform="translate(14 14)" />
				<R x={-380} y={-540} w={760} h={1060} f="#fffdf6" r={6} sw={7} s={OL} />
				{Array.from({length: 18}).map((_, i) => <line key={i} x1={-360} y1={-420 + i * 52} x2={360} y2={-420 + i * 52} stroke="#c8dcf0" strokeWidth={3} />)}
				<line x1={-300} y1={-540} x2={-300} y2={520} stroke="#f4a8b8" strokeWidth={4} />
				<path d={HEART} transform="translate(0 -560) scale(2)" fill="#f08aa8" stroke={OL} strokeWidth={2} />
				<Tx x={30} y={-400} s={80} c="#d6455a">ПЛАН НА ДЕНЬ</Tx>
				{lines.map(([a, b], i) => {
					const o = Math.min(1, Math.max(0, k * 4 - i));
					return (
						<g key={i} opacity={o} transform={`translate(${(1 - o) * 30} 0)`}>
							<Tx x={-270} y={-220 + i * 190} s={i === 3 ? 58 : 64} a="start" c="#7a5aa8">{a}</Tx>
							<Tx x={-270} y={-140 + i * 190} s={i === 3 ? 76 : 62} a="start" c={i === 3 ? '#d6455a' : '#3a2a40'}>{b}</Tx>
						</g>
					);
				})}
				{k > 0.95 && <ellipse cx={-30} cy={420} rx={300} ry={70} fill="none" stroke="#d6455a" strokeWidth={8} transform="rotate(-4)" />}
			</g>
		</g>
	);
};

/* ---------- гостиная вечером: диван, телевизор светит на них ---------- */
export const TvGlow: React.FC<{t: number; k?: number; scare?: number}> = ({t, k = 1, scare = 0}) => {
	const fl = 0.16 + 0.06 * Math.sin(t * 13) * Math.sin(t * 5.3) + scare * 0.5;
	return <rect x={-600} y={-200} width={2400} height={2400} fill={scare > 0.3 ? '#f4f8ff' : '#6a8ad8'} opacity={fl * k} style={{mixBlendMode: 'screen'}} />;
};
export const Dark: React.FC<{k?: number}> = ({k = 0.55}) => <rect x={-600} y={-200} width={2400} height={2400} fill="#140c24" opacity={k} />;
/* the horror film on the screen, full-frame insert */
export const TvInsert: React.FC<{t: number; scare?: number}> = ({t, scare = 0}) => (
	<g>
		<rect width={1080} height={1920} fill="#100a18" />
		<R x={60} y={560} w={960} h={620} f="#1a1420" r={24} sw={10} s="#000" />
		<svg x={90} y={590} width={900} height={560} viewBox="0 0 900 560">
			<rect width={900} height={560} fill="#1c2430" />
			{/* corridor in perspective */}
			<path d="M 0 0 L 330 200 L 570 200 L 900 0 Z" fill="#26303e" />
			<path d="M 0 560 L 330 380 L 570 380 L 900 560 Z" fill="#2e2a2a" />
			<rect x={330} y={200} width={240} height={180} fill="#0a0c12" />
			<rect x={400} y={230} width={100} height={150} fill="#4a5a6a" opacity={0.4 + 0.2 * Math.sin(t * 20)} />
			{/* the figure grows on the scare */}
			<g transform={`translate(450 ${330 - scare * 40}) scale(${0.35 + scare * 2.2})`}>
				<path d="M -40 -120 Q 0 -160 40 -120 L 60 120 L -60 120 Z" fill="#e8e8f0" />
				<circle cx={0} cy={-120} r={42} fill="#f4f4f8" />
				<path d="M -60 -150 Q 0 -200 60 -150 L 70 -40 L 40 -80 L 0 -60 L -40 -80 L -70 -40 Z" fill="#0a0a10" />
				<ellipse cx={-14} cy={-118} rx={7} ry={10} fill="#0a0a10" />
				<ellipse cx={14} cy={-118} rx={7} ry={10} fill="#0a0a10" />
				<ellipse cx={0} cy={-92} rx={8} ry={12 + scare * 10} fill="#0a0a10" />
			</g>
			{/* scanlines + noise */}
			{Array.from({length: 40}).map((_, i) => <rect key={i} x={0} y={i * 14} width={900} height={4} fill="#000" opacity={0.18} />)}
			<rect width={900} height={560} fill="#fff" opacity={scare > 0.5 ? 0.25 * Math.abs(Math.sin(t * 30)) : 0} />
		</svg>
		<R x={470} y={1180} w={140} h={60} f="#1a1420" r={6} sw={6} s="#000" />
		<rect x={0} y={1240} width={1080} height={700} fill="#1a1020" />
		<path d="M 90 1180 L 990 1180 L 1080 1920 L 0 1920 Z" fill="#6a8ad8" opacity={0.08} />
	</g>
);

/* ---------- мольберт и рисунок ---------- */
/* easel in the world; the board faces the painter (we see its back edge and the paper corner) */
export const Easel: React.FC<{x: number; y?: number}> = ({x, y = GY + 110}) => (
	<g>
		<line x1={x - 120} y1={y} x2={x - 20} y2={y - 1000} stroke={OL} strokeWidth={20} strokeLinecap="round" />
		<line x1={x + 120} y1={y} x2={x + 20} y2={y - 1000} stroke={OL} strokeWidth={20} strokeLinecap="round" />
		<line x1={x - 120} y1={y} x2={x - 20} y2={y - 1000} stroke={wood} strokeWidth={12} strokeLinecap="round" />
		<line x1={x + 120} y1={y} x2={x + 20} y2={y - 1000} stroke={wood} strokeWidth={12} strokeLinecap="round" />
		<line x1={x} y1={y - 980} x2={x + 40} y2={y + 10} stroke={woodSh} strokeWidth={12} />
		<R x={x - 170} y={y - 560} w={340} h={22} f={wood} r={6} sw={5} s={OL} />
		<R x={x - 160} y={y - 960} w={320} h={400} f="#fffdf6" r={4} sw={6} s={OL} />
		<path d={`M ${x - 140} ${y - 940} l 280 0 l 0 360 l -280 0 Z`} fill="none" stroke="#e8e0d4" strokeWidth={3} />
		<R x={x - 100} y={y - 580} w={70} h={14} f="#f4c94c" r={6} sw={3} s={OL} />
	</g>
);
/* the portrait close-up: Mira's face in pencil; smile 0 — closed calm mouth, 1 — far too wide a smile */
export const PortraitInsert: React.FC<{t: number; smile?: number; draw?: number}> = ({t, smile = 0, draw = 1}) => {
	const ln = {stroke: '#3a3440', strokeWidth: 7, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	const sm = smile;
	return (
		<g>
			<rect width={1080} height={1920} fill="#c99c78" />
			{Array.from({length: 10}).map((_, i) => <line key={i} x1={0} y1={i * 200 + 40} x2={1080} y2={i * 200 + 80} stroke="#b88a66" strokeWidth={6} />)}
			<g transform={`translate(540 900) rotate(${-1.5 + Math.sin(t * 0.8) * 0.3})`}>
				<rect x={-430} y={-620} width={860} height={1140} fill="#000" opacity={0.15} transform="translate(16 16)" />
				<R x={-430} y={-620} w={860} h={1140} f="#fffdf6" r={6} sw={7} s={OL} />
				<g opacity={draw}>
					{/* hair */}
					<path d="M -260 -260 Q -280 -520 0 -540 Q 280 -520 260 -260 L 300 380 Q 200 400 180 300 M -260 -260 L -300 380 Q -200 400 -180 300" {...ln} stroke="#d26a8e" />
					<path d="M -200 -300 Q -180 -440 0 -450 Q 180 -440 200 -300 L 160 -260 L 120 -300 L 70 -250 L 20 -300 L -30 -250 L -80 -300 L -130 -255 Z" fill="#f4c4d4" stroke="#d26a8e" strokeWidth={7} strokeLinejoin="round" />
					{/* face */}
					<path d="M -200 -260 Q -210 40 0 140 Q 210 40 200 -260" {...ln} />
					{/* eyes: wide, unblinking */}
					{[-1, 1].map((s) => (
						<g key={s} transform={`translate(${s * 90} -150)`}>
							<ellipse cx={0} cy={0} rx={52} ry={62} {...ln} />
							<circle cx={0} cy={8} r={34} fill="#e87aa0" opacity={0.8} />
							<circle cx={0} cy={8} r={16} fill="#3a3440" />
							<circle cx={-12} cy={-10} r={10} fill="#fff" />
							<path d={`M -56 -60 L ${-40} -78 M -20 -66 L -12 -86 M 20 -66 L 26 -84`} {...ln} strokeWidth={5} />
						</g>
					))}
					<path d="M -8 -60 Q -14 -30 4 -26" {...ln} strokeWidth={5} />
					{/* mouth */}
					{sm < 0.5 ? (
						<path d="M -40 30 L 40 30" {...ln} />
					) : (
						<g>
							<path d={`M ${-150 * sm} -10 Q 0 ${90 + 40 * sm} ${150 * sm} -10 Q 0 ${30} ${-150 * sm} -10 Z`} fill="#fff" stroke="#3a3440" strokeWidth={7} strokeLinejoin="round" />
							{Array.from({length: 9}).map((_, i) => <line key={i} x1={-120 * sm + i * 30 * sm} y1={10} x2={-120 * sm + i * 30 * sm} y2={40 + 20 * Math.sin((i / 8) * Math.PI)} stroke="#3a3440" strokeWidth={3} />)}
						</g>
					)}
					{[-1, 1].map((s) => <path key={s} d={`M ${s * 120} -40 l ${s * 30} 0 M ${s * 125} -26 l ${s * 30} 0`} stroke="#f08aa8" strokeWidth={5} />)}
					{/* shoulders, tie */}
					<path d="M -110 130 Q -300 200 -360 460 M 110 130 Q 300 200 360 460" {...ln} />
					<path d="M -40 160 L 0 200 L 40 160 M 0 200 L -20 330 L 0 350 L 20 330 Z" {...ln} stroke="#c8304a" />
				</g>
				<Tx x={300} y={480} s={36} c="#7a7080">Мира. 10:47</Tx>
			</g>
		</g>
	);
};

/* ---------- мелочи в руки (prop space: figure at s = 0.25, origin = palm) ---------- */
export const Knife: React.FC = () => (
	<g>
		<R x={-8} y={-50} w={16} h={56} f="#3a3440" r={6} sw={3} s={OL} />
		<path d="M -8 6 L 8 6 L 10 110 Q 0 128 -8 110 Z" fill="#e8ecf4" stroke={OL} strokeWidth={3} />
	</g>
);
export const Onion: React.FC<{cut?: number}> = ({cut = 0}) => (
	<g>
		<ellipse cx={0} cy={0} rx={34} ry={30} fill="#f0d8a8" stroke={OL} strokeWidth={3} />
		<path d="M -6 -30 q 6 -18 12 0" stroke="#8ab86a" strokeWidth={4} fill="none" />
		<path d="M -20 -10 q 20 -16 40 0 M -24 6 q 24 -14 48 0" stroke="#d8b880" strokeWidth={2} fill="none" />
		{cut > 0 && Array.from({length: Math.round(cut * 6)}).map((_, i) => <ellipse key={i} cx={56 + i * 12} cy={18} rx={5} ry={14} fill="#fff4dc" stroke={OL} strokeWidth={2} />)}
	</g>
);
/* the counter set: board, onion (cut k), knife lying when not held */
export const Board: React.FC<{cut?: number}> = ({cut = 0}) => (
	<g>
		<R x={-120} y={-18} w={240} h={22} f="#e0b888" r={8} sw={4} s={OL} />
		<circle cx={100} cy={-8} r={5} fill={OL} />
		<g transform="translate(-50 -40) scale(0.9)"><Onion cut={cut} /></g>
	</g>
);
export const TissueJar: React.FC<{n?: number}> = ({n = 0}) => (
	<g>
		<path d="M -40 -90 L 40 -90 L 44 0 Q 0 10 -44 0 Z" fill="#dff0f8" stroke={OL} strokeWidth={4} opacity={0.95} />
		<R x={-46} y={-112} w={92} h={24} f="#f08aa8" r={6} sw={4} s={OL} />
		{Array.from({length: n}).map((_, i) => <path key={i} d={`M ${-24 + i * 14} -10 q 10 -30 0 -60 q 14 10 18 50 Z`} fill="#fff" stroke={OL} strokeWidth={2} />)}
		<R x={-28} y={-62} w={56} h={30} f="#fff" r={4} sw={2} s={OL} />
		<Tx x={0} y={-40} s={14} c="#d6455a">ЕГОР</Tx>
	</g>
);
export const Tissue: React.FC = () => <path d="M -20 -10 q 10 -26 20 -6 q 14 -22 22 4 q 8 22 -20 26 q -30 0 -22 -24 Z" fill="#fff" stroke={OL} strokeWidth={3} />;
export const KeyCord: React.FC<{len?: number}> = ({len = 0}) => (
	<g>
		{len > 0 && <path d={`M 0 0 q -20 ${-len / 2} 0 ${-len}`} stroke="#f08aa8" strokeWidth={5} fill="none" />}
		<circle cx={0} cy={0} r={16} fill="none" stroke="#e8c070" strokeWidth={8} />
		<path d="M 0 16 L 0 70 M 0 50 L 14 50 M 0 64 L 12 64" stroke="#e8c070" strokeWidth={8} strokeLinecap="round" />
		<circle cx={0} cy={0} r={16} fill="none" stroke={OL} strokeWidth={2} />
		<path d={HEART} transform="translate(-24 -6) scale(0.5)" fill="#f08aa8" />
	</g>
);

/* ---------- 10 000: confetti and the big number ---------- */
export const Confetti: React.FC<{t: number; at: number}> = ({t, at}) => {
	if (t < at) return null;
	const lt = t - at;
	return (
		<g>
			{Array.from({length: 90}).map((_, i) => {
				const x0 = rnd(i) * 1080, v = 260 + rnd(i + 7) * 300, y = -60 + lt * v + rnd(i + 3) * -400;
				if (y < -80 || y > 2000) return null;
				const c = ['#f08aa8', '#ffd27a', '#9ad0f4', '#a8e0b8', '#c9b6ea', '#fff'][i % 6];
				const r = lt * (200 + rnd(i + 5) * 400) + i * 30;
				return i % 4 === 0 ? (
					<path key={i} d={HEART} transform={`translate(${x0 + Math.sin(lt * 3 + i) * 40} ${y}) rotate(${r * 0.2}) scale(1.2)`} fill={c} stroke={OL} strokeWidth={2} />
				) : (
					<rect key={i} x={-10} y={-5} width={20} height={10} fill={c} transform={`translate(${x0 + Math.sin(lt * 3 + i) * 40} ${y}) rotate(${r}) scale(1 ${Math.abs(Math.cos(lt * 6 + i))})`} />
				);
			})}
		</g>
	);
};
export const TenK: React.FC<{t: number; at: number; until?: number; y?: number}> = ({t, at, until = 1e9, y = 330}) => {
	if (t < at || t > until) return null;
	const k = Math.min(1, (t - at) / 0.35);
	const s = (k < 1 ? 0.4 + 0.8 * k : 1 + 0.03 * Math.sin((t - at) * 6));
	return (
		<g transform={`translate(540 ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
			<path d={HEART} transform="translate(-380 20) scale(3)" fill="#f08aa8" stroke={OL} strokeWidth={2} />
			<path d={HEART} transform="translate(380 20) scale(3)" fill="#f08aa8" stroke={OL} strokeWidth={2} />
			<text x={0} y={60} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={190} fill="#fff4f8" stroke={OL} strokeWidth={16} paintOrder="stroke">10 000</text>
			<rect x={-250} y={90} width={500} height={70} rx={35} fill="#d6455a" stroke={OL} strokeWidth={5} />
			<text x={0} y={140} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={48} fill="#fff4f8">ПОДПИСЧИКОВ ♥</text>
		</g>
	);
};
