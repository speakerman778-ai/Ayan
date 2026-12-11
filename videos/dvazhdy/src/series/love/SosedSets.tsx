import React from 'react';
import {GY, HEART, OL, R, STAR, Tx} from './ZontSets';

/* «Сосед сверху»: комната Вари (потолок с пятном-сердцем), затопленная ванная Яна, лестничная площадка
   с двумя дверями (дверь Яна открывается на петлях, у бабы Томы глазок), мелкие предметы.
   Same manner as ZontSets: flat pastel fills, ink outline OL, floor at GY. */

const wood = '#c99c78', woodSh = '#a87c58';

/* wet stain on the ceiling: a heart with soft rings; k grows it */
export const Stain: React.FC<{x: number; y: number; k?: number; s?: number}> = ({x, y, k = 1, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * k)})`}>
		<path d={HEART} transform="scale(6.2)" fill="#b8a48c" opacity={0.35} />
		<path d={HEART} transform="scale(5)" fill="#a8927a" opacity={0.45} />
		<path d={HEART} transform="scale(3.6)" fill="none" stroke="#8a7460" strokeWidth={0.6} opacity={0.6} />
	</g>
);
/* the ceiling seen from below: fills the frame, big heart stain in the middle */
export const Ceiling: React.FC<{k?: number; lamp?: number}> = ({k = 1, lamp = 0}) => (
	<g>
		<rect x={-600} y={-600} width={2280} height={3120} fill="#6e7aa0" />
		{Array.from({length: 9}).map((_, i) => <line key={i} x1={-600} y1={-200 + i * 330} x2={1680} y2={-260 + i * 330} stroke="#65709a" strokeWidth={6} />)}
		<path d="M 120 300 q 60 40 40 110 q -20 60 30 120 M 900 1500 q -50 60 -20 140 q 30 70 -10 130" stroke="#5a6590" strokeWidth={5} fill="none" strokeLinecap="round" />
		{lamp > 0 && <ellipse cx={300} cy={500} rx={560} ry={420} fill="#fff4c8" opacity={0.12 * lamp} />}
		<g transform="translate(160 260)"><circle r={90} fill="#7e88ae" stroke={OL} strokeWidth={8} /><circle r={44} fill="#c8ccdc" stroke={OL} strokeWidth={6} /></g>
		<Stain x={540} y={860} k={k} s={2.6} />
	</g>
);
/* a falling drop: from (x, y0) down to y1 over [a, a+dur]; it swells on the ceiling first, stretches as it falls,
   then splashes: a little crown of droplets and a wet spot */
export const DropFall: React.FC<{x: number; y0: number; y1: number; t: number; a: number; dur?: number; s?: number}> = ({x, y0, y1, t, a, dur = 0.45, s = 1}) => {
	if (t < a - 0.6 || t > a + dur + 0.7) return null;
	const k = Math.max(0, Math.min(1, (t - a) / dur));
	const hang = t < a ? (t - a + 0.6) / 0.6 : 1;
	const y = y0 + (y1 - y0) * k * k;
	const st = 1 + (t >= a && k < 1 ? 0.35 * k : 0); // stretch while falling
	const sp = t > a + dur ? (t - a - dur) / 0.35 : 0;
	return (
		<g>
			{sp === 0 && <g transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * hang)} ${s * (0.5 + 0.5 * hang) * st})`}>
				<path d="M 0 -30 Q 18 0 0 14 Q -18 0 0 -30 Z" fill="#9ad4f4" stroke={OL} strokeWidth={4} />
				<ellipse cx={-5} cy={0} rx={4} ry={6} fill="#fff" opacity={0.9} />
			</g>}
			{sp > 0 && sp < 1 && <g>
				{[-1, -0.45, 0.45, 1].map((d, i) => {
					const yy = y1 - (30 + 20 * (i % 2)) * Math.sin(Math.min(1, sp) * Math.PI) * s;
					return <path key={d} d="M 0 -9 Q 6 0 0 5 Q -6 0 0 -9 Z" transform={`translate(${x + d * 40 * sp * s} ${yy}) rotate(${d * 40}) scale(${s * (1 - sp * 0.6)})`} fill="#9ad4f4" stroke={OL} strokeWidth={2} />;
				})}
				<ellipse cx={x} cy={y1} rx={22 * s * Math.min(1, sp * 2)} ry={6 * s} fill="none" stroke="#9ad4f4" strokeWidth={4} opacity={1 - sp} />
			</g>}
			{sp > 0 && <ellipse cx={x} cy={y1 + 2} rx={18 * s} ry={7 * s} fill="#7ab4dc" opacity={0.55 * Math.min(1, sp * 3)} />}
		</g>
	);
};

/* a stairwell seen from the side: a flight going up from the lower landing (left) to the upper one (right).
   Step i (0..n) has its tread at y = y0 - i * rise, from x0 + i * run to x0 + (i + 1) * run */
export const STAIR = {x0: 60, y0: 1720, run: 120, rise: 70, n: 7};
export const Stairwell: React.FC = () => {
	const {x0, y0, run, rise, n} = STAIR;
	const top = y0 - n * rise;
	let d = `M -400 ${y0 + 400} L -400 ${y0} L ${x0} ${y0}`;
	for (let i = 1; i <= n; i++) d += ` L ${x0 + i * run} ${y0 - (i - 1) * rise} L ${x0 + i * run} ${y0 - i * rise}`;
	d += ` L 1480 ${top} L 1480 ${y0 + 400} Z`;
	return (
		<g>
			<rect x={-400} y={0} width={1880} height={2400} fill="#f2ece2" />
			<path d={`M -400 1000 L ${x0} 1000 L ${x0 + n * run} ${1000 - n * rise} L 1480 ${1000 - n * rise} L 1480 2400 L -400 2400 Z`} fill="#a9c4d4" />
			<path d={`M -400 1000 L ${x0} 1000 L ${x0 + n * run} ${1000 - n * rise} L 1480 ${1000 - n * rise}`} stroke="#8cacbe" strokeWidth={18} fill="none" />
			{Array.from({length: 30}).map((_, i) => <circle key={i} cx={-380 + ((i * 197) % 1860)} cy={1100 + ((i * 131) % 400)} r={3 + (i % 3)} fill="#93b0c2" opacity={0.6} />)}
			{/* a window on the half-landing, a lamp */}
			<R x={820} y={260} w={260} h={360} f="#2e3458" r={6} sw={9} s={OL} />
			<line x1={950} y1={260} x2={950} y2={620} stroke={OL} strokeWidth={7} />
			<circle cx={1020} cy={330} r={22} fill="#fff4c8" />
			<line x1={300} y1={0} x2={300} y2={110} stroke={OL} strokeWidth={5} />
			<ellipse cx={300} cy={130} rx={70} ry={30} fill="#fff4d2" stroke={OL} strokeWidth={5} />
			<path d="M 160 150 L 440 150 L 760 1200 L -160 1200 Z" fill="#fff4d2" opacity={0.14} />
			<Tx x={1200} y={640} s={44} c="#8a9aa8">5 этаж ↑</Tx>
			{/* the flight */}
			<path d={d} fill="#d8ccbc" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
			{Array.from({length: n}).map((_, i) => <rect key={i} x={x0 + i * run + 6} y={y0 - (i + 1) * rise + 4} width={run - 12} height={10} fill="#e8dece" />)}
			{Array.from({length: n}).map((_, i) => <line key={i} x1={x0 + (i + 1) * run} y1={y0 - i * rise} x2={x0 + (i + 1) * run} y2={y0 + 300} stroke="#bcae9c" strokeWidth={3} />)}
			{/* railing */}
			<path d={`M ${x0 - 40} ${y0 - 330} L ${x0 + n * run + 60} ${top - 330}`} stroke="#6a8aa0" strokeWidth={16} strokeLinecap="round" />
			{Array.from({length: n + 1}).map((_, i) => <line key={i} x1={x0 + i * run + 10} y1={y0 - i * rise - 4} x2={x0 + i * run + 10} y2={y0 - i * rise - 330 - 0} stroke="#6a8aa0" strokeWidth={6} />)}
		</g>
	);
};

/* ---------- Варя's room at night: ceiling strip, window with the night city, bed with a blanket ---------- */
export const VRoom: React.FC<{night?: boolean; stain?: number; stain2?: number; lamp?: number}> = ({night = true, stain = 1, stain2 = 0, lamp = 0}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill={night ? '#5e6a8e' : '#e8e2f0'} />
		{/* ceiling */}
		<rect x={-400} y={0} width={1880} height={260} fill={night ? '#6e7aa0' : '#f4f0f6'} />
		<line x1={-400} y1={260} x2={1480} y2={260} stroke={OL} strokeWidth={8} />
		{stain > 0 && <Stain x={560} y={130} k={stain} />}
		{stain2 > 0 && <Stain x={820} y={150} k={stain2} s={0.7} />}
		{/* wallpaper: small stars */}
		{Array.from({length: 30}).map((_, i) => <path key={i} d={STAR} transform={`translate(${-300 + (i % 6) * 330 + (Math.floor(i / 6) % 2) * 160} ${360 + Math.floor(i / 6) * 230}) scale(0.5)`} fill={night ? '#6e7aa0' : '#dcd2ea'} />)}
		{/* window: night city, moon */}
		<R x={720} y={360} w={460} h={560} f={night ? '#2e3458' : '#cfe6f6'} r={6} sw={9} s={OL} />
		{night && <g>
			<circle cx={1080} cy={450} r={46} fill="#fff4c8" />
			<circle cx={1100} cy={438} r={40} fill="#2e3458" />
			{[[760, 700, 90, 220], [860, 640, 110, 280], [990, 720, 80, 200], [1080, 660, 90, 260]].map(([x, y, w, h], i) => (
				<g key={i}><rect x={x} y={y} width={w} height={h} fill="#1e2240" />{Array.from({length: 6}).map((_, j) => <rect key={j} x={x + 14 + (j % 2) * 40} y={y + 20 + Math.floor(j / 2) * 60} width={22} height={30} fill={(i + j) % 3 ? '#ffd27a' : '#3a3e64'} />)}</g>
			))}
		</g>}
		<line x1={950} y1={360} x2={950} y2={920} stroke={OL} strokeWidth={8} />
		<R x={700} y={914} w={500} h={28} f={wood} r={6} sw={6} s={OL} />
		{/* curtains */}
		<path d="M 680 330 Q 660 640 690 960 L 760 960 Q 740 640 760 330 Z" fill="#e8a868" stroke={OL} strokeWidth={6} />
		<path d="M 1220 330 Q 1240 640 1210 960 L 1140 960 Q 1160 640 1140 330 Z" fill="#e8a868" stroke={OL} strokeWidth={6} />
		<R x={660} y={318} w={580} h={22} f={woodSh} r={8} sw={5} s={OL} />
		{/* poster: wrench + "ПОЧИНЮ ВСЁ", shelf with toolbox and a plant */}
		<g transform="rotate(-3 120 520)">
			<R x={20} y={380} w={220} h={290} f="#f4c94c" r={6} sw={6} s={OL} />
			<path d="M 80 470 l 90 90 M 70 450 a 30 30 0 1 0 30 30 l -16 -2 l -10 -10 Z M 170 560 a 22 22 0 1 0 6 6" stroke={OL} strokeWidth={10} fill="none" strokeLinecap="round" />
			<Tx x={130} y={640} s={28}>ПОЧИНЮ ВСЁ</Tx>
		</g>
		<R x={280} y={600} w={300} h={20} f={wood} sw={5} s={OL} />
		<g transform="translate(360 600)"><Toolbox s={0.5} /></g>
		<path d="M 520 600 l 6 -44 l 36 0 l 6 44 Z" fill="#e8a888" stroke={OL} strokeWidth={4} />
		<path d="M 544 556 q -30 -40 0 -80 q 30 40 0 80" fill="#6aa87a" stroke={OL} strokeWidth={4} />
		{/* night lamp glow */}
		{lamp > 0 && <circle cx={180} cy={1140} r={340} fill="#ffd8a0" opacity={0.25 * lamp} />}
		{/* skirting, floor boards, rug with a fringe */}
		<rect x={-400} y={GY - 40} width={1880} height={400} fill={night ? '#6a5a5e' : '#c9a888'} />
		<rect x={-400} y={GY - 56} width={1880} height={18} fill={night ? '#544650' : '#a8865e'} stroke={OL} strokeWidth={4} />
		{[GY + 20, GY + 95, GY + 185, GY + 300].map((yy) => <line key={yy} x1={-400} y1={yy} x2={1480} y2={yy} stroke={night ? '#5a4a50' : '#b08e6c'} strokeWidth={4} />)}
		{Array.from({length: 16}).map((_, i) => { const r = Math.floor(i / 4); const ys = [GY - 38, GY + 20, GY + 95, GY + 185, GY + 300]; return <line key={i} x1={-300 + (i % 4) * 460 + r * 170} y1={ys[r]} x2={-300 + (i % 4) * 460 + r * 170} y2={ys[r + 1]} stroke={night ? '#5a4a50' : '#b08e6c'} strokeWidth={4} />; })}
		<ellipse cx={540} cy={1800} rx={560} ry={110} fill={night ? '#7a8ab0' : '#c9d6ea'} stroke={OL} strokeWidth={6} />
		<ellipse cx={540} cy={1800} rx={470} ry={80} fill="none" stroke={night ? '#8a9ac0' : '#dce6f4'} strokeWidth={10} strokeDasharray="30 16" />
		{/* slippers by the bed */}
		<g transform="translate(330 1700)"><ellipse cx={0} cy={0} rx={46} ry={16} fill="#f0a868" stroke={OL} strokeWidth={5} /><ellipse cx={70} cy={6} rx={46} ry={16} fill="#f0a868" stroke={OL} strokeWidth={5} /><path d="M -20 -4 q 20 -16 40 0 M 50 2 q 20 -16 40 0" stroke="#d88c4c" strokeWidth={6} fill="none" /></g>
		{night && <rect x={-400} y={0} width={1880} height={2400} fill="#1a1e3a" opacity={0.12} />}
		{/* moonlight from the window falls across the room */}
		{night && <path d="M 720 360 L 1180 360 L 1000 2000 L 120 2000 Z" fill="#c8d8ff" opacity={0.07} />}
	</g>
);
/* bed (behind the sleeper): headboard, mattress, pillow. pillow = [centre x, centre y, width, height] */
export const Bed: React.FC<{x?: number; y?: number; w?: number; pillow?: [number, number, number, number]}> = ({x = 540, y = 1460, w = 860, pillow}) => {
	const [pcx, pcy, pw, ph] = pillow ?? [x - w / 2 + 170, y - 85, 280, 140];
	const L = pcx - pw / 2, Rr = pcx + pw / 2, T = pcy - ph / 2, Bt = pcy + ph / 2;
	const pil = `M ${L} ${T} Q ${pcx} ${T - ph * 0.1} ${Rr} ${T} Q ${Rr + pw * 0.05} ${pcy} ${Rr} ${Bt} Q ${pcx} ${Bt + ph * 0.1} ${L} ${Bt} Q ${L - pw * 0.05} ${pcy} ${L} ${T} Z`;
	const x0 = x - w / 2;
	return (
		<g>
			{/* soft shadow on the floor */}
			<ellipse cx={x} cy={y + 236} rx={w * 0.56} ry={26} fill="#1a1430" opacity={0.3} />
			{/* headboard with a rounded top and wood grain */}
			<R x={x0 - 34} y={y - 470} w={68} h={630} f={wood} r={24} sw={8} s={OL} />
			<path d={`M ${x0 - 14} ${y - 430} q 8 160 0 300 q -6 120 4 260 M ${x0 + 12} ${y - 380} q -6 140 2 280`} stroke={woodSh} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
			<rect x={x0 - 26} y={y - 455} width={14} height={120} rx={7} fill="#e8c4a0" opacity={0.6} />
			{/* frame + legs */}
			<rect x={x0 + 10} y={y + 120} width={w - 20} height={110} fill={woodSh} stroke={OL} strokeWidth={8} />
			<path d={`M ${x0 + 30} ${y + 160} L ${x0 + w - 30} ${y + 160} M ${x0 + 30} ${y + 195} L ${x0 + w * 0.6} ${y + 195}`} stroke="#8e6444" strokeWidth={5} opacity={0.7} />
			{[x0 + 24, x0 + w - 64].map((lx) => <R key={lx} x={lx} y={y + 226} w={40} h={22} f="#6e4c34" r={4} sw={5} s={OL} />)}
			{/* mattress with a sheet: quilting dimples, the sheet hangs over the edge */}
			<R x={x0} y={y - 40} w={w} h={160} f="#f4f0ea" r={20} sw={8} s={OL} />
			<path d={`M ${x0 + 14} ${y + 70} Q ${x} ${y + 92} ${x0 + w - 14} ${y + 70}`} stroke="#d8d0c4" strokeWidth={8} fill="none" />
			{Array.from({length: Math.floor(w / 120)}).map((_, i) => <circle key={i} cx={x0 + 70 + i * 120} cy={y + 30} r={5} fill="#d8d0c4" />)}
			{/* pillow: puffy, pointed corners, a seam and a soft shade where the head presses */}
			<path d={pil} fill="#fffaf2" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d={`M ${L + pw * 0.06} ${T + ph * 0.12} Q ${pcx} ${T + ph * 0.02} ${Rr - pw * 0.06} ${T + ph * 0.12}`} stroke="#e6ddd0" strokeWidth={5} fill="none" strokeDasharray="14 10" />
			<ellipse cx={pcx + pw * 0.08} cy={pcy + ph * 0.18} rx={pw * 0.36} ry={ph * 0.22} fill="#e8dccc" opacity={0.7} />
			<path d={`M ${L + 18} ${Bt - 22} q 20 -14 40 -4 M ${Rr - 20} ${T + 24} q -18 12 -36 6`} stroke="#d8ccbc" strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	);
};
/* blanket over the sleeper (drawn after the figure). x0 = where its upper edge starts (over the chest) */
export const Blanket: React.FC<{x?: number; y?: number; w?: number; kick?: number; x0?: number; bot?: number}> = ({x = 540, y = 1460, w = 860, kick = 0, x0, bot}) => {
	const a = x0 ?? x - w / 2 + 250;
	const yb = bot ?? y + 150;
	return (
		<g>
			<path d={`M ${a} ${y - (x0 === undefined ? 200 : 240) + kick * 10} Q ${(a + x + w / 2) / 2} ${y - 260 - kick * 30} ${x + w / 2} ${y - 150} L ${x + w / 2 + 10} ${yb} L ${a - 20} ${yb} Z`} fill="#8ab8a0" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
			{/* folds and a turned-down hem */}
			<path d={`M ${a + 120} ${y - 150} q 40 120 10 ${yb - y + 130} M ${(a + x + w / 2) / 2 + 60} ${y - 190} q 30 160 -10 ${yb - y + 170}`} stroke="#6e9c86" strokeWidth={7} fill="none" strokeLinecap="round" />
			<path d={`M ${a} ${y - (x0 === undefined ? 200 : 240)} Q ${a + 22} ${y - 30} ${a - 20} ${yb} L ${a + 40} ${yb} Q ${a + 70} ${y - 30} ${a + 46} ${y - (x0 === undefined ? 206 : 244)} Z`} fill="#a6ccb8" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			{[0, 1, 2, 3].map((i) => <path key={i} d={HEART} transform={`translate(${a + 190 + i * ((x + w / 2 - a - 260) / 3)} ${y + 30 - (i % 2) * 30}) scale(1.2)`} fill="#f6e08a" opacity={0.8} />)}
			<path d={`M ${a + 46} ${y - 204} Q ${(a + x + w / 2) / 2} ${y - 250} ${x + w / 2} ${y - 150}`} stroke="#fffaf2" strokeWidth={14} fill="none" opacity={0.6} />
		</g>
	);
};

/* ---------- Ян's bathroom: tiles, sink, pipe with a fountain; water on the floor drawn by WaterFront ---------- */
export const Bathroom: React.FC<{spray?: number; t?: number}> = ({spray = 0, t = 0}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#cfe6ea" />
		{Array.from({length: 16}).map((_, i) => <line key={`v${i}`} x1={-400 + i * 120} y1={0} x2={-400 + i * 120} y2={GY} stroke="#b4d2d8" strokeWidth={5} />)}
		{Array.from({length: 14}).map((_, i) => <line key={`h${i}`} x1={-400} y1={i * 120} x2={1480} y2={i * 120} stroke="#b4d2d8" strokeWidth={5} />)}
		<rect x={-400} y={980} width={1880} height={24} fill="#7ab4c0" />
		{/* mirror, shelf with ducks and toothbrushes */}
		<R x={380} y={300} w={320} h={380} f="#e4f2f8" r={20} sw={9} s={OL} />
		<path d="M 430 360 l 60 -40 M 440 420 l 110 -80" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
		<R x={360} y={700} w={360} h={22} f="#fffaf2" r={6} sw={5} s={OL} />
		<g transform="translate(420 700)"><ellipse cx={0} cy={-20} rx={26} ry={20} fill="#f4c94c" stroke={OL} strokeWidth={4} /><circle cx={16} cy={-44} r={14} fill="#f4c94c" stroke={OL} strokeWidth={4} /><path d="M 28 -44 l 14 4 l -14 4 Z" fill="#f0a868" /></g>
		<R x={600} y={630} w={40} h={70} f="#f6c6d8" r={8} sw={4} s={OL} />
		<line x1={612} y1={640} x2={606} y2={590} stroke="#7fa8dc" strokeWidth={8} /><line x1={628} y1={640} x2={636} y2={596} stroke="#9edcc8" strokeWidth={8} />
		{/* bathtub on the right with a curtain */}
		<R x={860} y={1080} w={620} h={360} f="#fffaf2" r={60} sw={9} s={OL} />
		<path d="M 840 160 L 1480 160" stroke={OL} strokeWidth={10} />
		<path d="M 860 160 Q 900 600 870 1090 L 1000 1090 Q 1020 600 1000 160 Z" fill="#f6c6d8" stroke={OL} strokeWidth={6} />
		{[0, 1, 2].map((i) => <circle key={i} cx={930} cy={300 + i * 260} r={18} fill="#fffaf2" opacity={0.7} />)}
		{/* sink on a pedestal; the pipe under it */}
		<path d="M 330 900 L 750 900 Q 740 1030 540 1040 Q 340 1030 330 900 Z" fill="#fffaf2" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
		<R x={500} y={840} w={80} h={60} f="#c8d4dc" r={8} sw={6} s={OL} />
		<path d="M 540 840 L 540 800 L 600 800" stroke="#c8d4dc" strokeWidth={22} fill="none" strokeLinecap="round" />
		<path d="M 540 840 L 540 800 L 600 800" stroke={OL} strokeWidth={4} fill="none" />
		<path d="M 520 1040 L 520 1260 Q 520 1300 560 1300 L 620 1300" stroke="#b8c4cc" strokeWidth={34} fill="none" />
		<path d="M 520 1040 L 520 1260 Q 520 1300 560 1300 L 620 1300" stroke={OL} strokeWidth={5} fill="none" opacity={0.6} />
		<R x={500} y={1180} w={42} h={40} f="#e0c878" r={6} sw={5} s={OL} />
		{/* the fountain from the nut */}
		{spray > 0 && <g opacity={spray}>
			{Array.from({length: 7}).map((_, i) => {
				const a = -1.3 + i * 0.32 + Math.sin(t * 9 + i) * 0.06;
				const L = 380 + Math.sin(t * 13 + i * 2) * 50;
				return <path key={i} d={`M 521 1200 Q ${521 + Math.cos(a) * L * 0.5} ${1200 - L * 0.9} ${521 + Math.cos(a) * L} ${1200 - L * 0.2 + 200}`} stroke="#8ccaf2" strokeWidth={14 - Math.abs(i - 3) * 2} fill="none" strokeLinecap="round" opacity={0.85} />;
			})}
			{Array.from({length: 14}).map((_, i) => <circle key={i} cx={521 + Math.sin(i * 2.3 + t * 7) * 260} cy={900 + ((t * 600 + i * 90) % 500)} r={8} fill="#9ad4f4" />)}
		</g>}
		{/* towel on a hook, a washing machine corner */}
		<path d="M 790 420 l 0 30" stroke={OL} strokeWidth={8} />
		<path d="M 750 450 L 830 450 L 840 720 Q 790 740 740 720 Z" fill="#f4a8b8" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<path d="M 744 680 L 836 680" stroke="#fffaf2" strokeWidth={10} />
		<R x={-330} y={1060} w={300} h={500} f="#f4f6f8" r={16} sw={8} s={OL} />
		<circle cx={-180} cy={1330} r={100} fill="#c8dce4" stroke={OL} strokeWidth={8} />
		<circle cx={-180} cy={1330} r={70} fill="#9ad4f4" opacity={0.7} />
		<rect x={-310} y={1090} width={260} height={40} fill="#e0e6ea" />
		{/* floor tiles */}
		<rect x={-400} y={GY - 40} width={1880} height={400} fill="#a8c0c8" />
		{Array.from({length: 22}).map((_, i) => <line key={i} x1={-400 + i * 100} y1={GY - 40} x2={-400 + i * 100 + (i * 100 - 940) * 0.35} y2={2000} stroke="#90aab4" strokeWidth={4} />)}
		{[GY + 20, GY + 100, GY + 200].map((yy) => <line key={yy} x1={-400} y1={yy} x2={1480} y2={yy} stroke="#90aab4" strokeWidth={4} />)}
	</g>
);
/* water on the floor, over the feet (drawn after the figures) */
export const WaterFront: React.FC<{t: number; level?: number}> = ({t, level = 1}) => {
	const top = GY + 40 - 150 * level;
	const wave = (dx: number) => Array.from({length: 12}).map((_, i) => `${i === 0 ? 'M' : 'L'} ${-400 + i * 170} ${top + Math.sin(t * 2.5 + i + dx) * 12}`).join(' ');
	return (
		<g>
			<path d={`${wave(0)} L 1480 2400 L -400 2400 Z`} fill="#8ccaf2" opacity={0.55} />
			<path d={wave(0)} stroke="#e8f6ff" strokeWidth={8} fill="none" opacity={0.9} />
			<path d={wave(1.7).replace(/ (\d+)$/, ' $1')} transform="translate(0 70)" stroke="#e8f6ff" strokeWidth={5} fill="none" opacity={0.5} />
			{Array.from({length: 7}).map((_, i) => <ellipse key={i} cx={-200 + i * 260 + Math.sin(t * 0.8 + i) * 30} cy={top + 120 + (i % 3) * 50} rx={60 + (i % 2) * 30} ry={8} fill="#e8f6ff" opacity={0.35} />)}
		</g>
	);
};

/* ---------- landing between the floors: stairs going up on the left, Ян's door (opens on its hinge),
   бабы Томы door with the peephole ---------- */
export const Landing: React.FC<{open?: number; peep?: number; water?: number; t?: number; toma?: boolean; open46?: number; children?: React.ReactNode}> = ({open = 0, peep = 0, water = 0, t = 0, toma = true, open46 = 0, children}) => {
	const dx = 560, dy = 520, dw = 380, dh = 1080;
	const k = Math.cos(open * Math.PI * 0.45);
	const k2 = Math.cos(open46 * Math.PI * 0.45);
	return (
		<g>
			<rect x={-400} y={0} width={1880} height={GY} fill="#f2ece2" />
			<rect x={-400} y={1000} width={1880} height={GY - 1000} fill="#a9c4d4" />
			<rect x={-400} y={990} width={1880} height={20} fill="#8cacbe" />
			{Array.from({length: 40}).map((_, i) => <circle key={i} cx={-380 + ((i * 197) % 1860)} cy={1060 + ((i * 131) % 480)} r={3 + (i % 3)} fill="#93b0c2" opacity={0.6} />)}
			<path d="M 160 640 q 30 60 10 120 q -16 50 8 100" stroke="#ddd2c2" strokeWidth={4} fill="none" />
			<g transform="translate(200 300)"><R x={0} y={0} w={150} h={200} f="#9aa4ae" r={6} sw={6} s={OL} /><rect x={20} y={30} width={110} height={18} fill="#7a848e" /><path d="M 75 90 l -20 40 l 20 0 l -16 40" stroke="#f4c94c" strokeWidth={8} fill="none" strokeLinejoin="round" /></g>
			{/* lamp */}
			<line x1={540} y1={0} x2={540} y2={120} stroke={OL} strokeWidth={5} />
			<ellipse cx={540} cy={140} rx={70} ry={30} fill="#fff4d2" stroke={OL} strokeWidth={5} />
			<path d="M 400 160 L 680 160 L 900 900 L 180 900 Z" fill="#fff4d2" opacity={0.16} />
			{/* stairs up on the left with a railing */}
			{Array.from({length: 8}).map((_, i) => <R key={i} x={-400 + i * 60} y={GY - 60 - i * 110} w={400} h={60} f="#d8ccbc" sw={5} s={OL} />)}
			<path d="M -380 1240 L 120 420" stroke="#6a8aa0" strokeWidth={16} strokeLinecap="round" />
			{Array.from({length: 6}).map((_, i) => <line key={i} x1={-330 + i * 80} y1={1160 - i * 130} x2={-330 + i * 80} y2={1460 - i * 130} stroke="#6a8aa0" strokeWidth={6} />)}
			{/* Ян's doorway: inside the flat (flooded hall) */}
			<R x={dx - 20} y={dy - 20} w={dw + 40} h={dh + 20} f="#7a6a5e" r={6} sw={9} s={OL} />
			<rect x={dx} y={dy} width={dw} height={dh} fill="#e8dcc8" />
			<rect x={dx} y={dy + dh - 180} width={dw} height={180} fill="#b8a890" />
			{water > 0 && <path d={`M ${dx} ${dy + dh - 160 * water} q 95 -14 190 0 t 190 0 L ${dx + dw} ${dy + dh} L ${dx} ${dy + dh} Z`} fill="#8ccaf2" opacity={0.7} />}
			<R x={dx + 230} y={dy + 140} w={110} h={150} f="#f6c6d8" r={6} sw={5} s={OL} />
			{/* бабы Томы doorway (her hall, warm light) when her door is open */}
			{toma && open46 > 0 && <g>
				<R x={1040} y={dy - 20} w={420} h={dh + 20} f="#8a5a40" r={6} sw={9} s={OL} />
				<rect x={1060} y={dy} width={380} height={dh} fill="#f0d8a8" />
				<rect x={1060} y={dy + dh - 160} width={380} height={160} fill="#c89c70" />
				<R x={1250} y={dy + 120} w={120} h={160} f="#c8e0b0" r={6} sw={5} s={OL} />
				<path d={`M 1080 ${dy + dh} L 1420 ${dy + dh} L 1300 ${dy + 300} L 1200 ${dy + 300} Z`} fill="#fff4c8" opacity={0.25} />
			</g>}
			{/* whoever stands in a doorway (drawn under the door leaves) */}
			{children}
			{/* door leaf on the left hinge */}
			<g transform={`translate(${dx} ${dy})`}>
				<path d={`M 0 0 L ${dw * k} ${-30 * (1 - k)} L ${dw * k} ${dh + 30 * (1 - k)} L 0 ${dh} Z`} fill="#6a7a9a" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
				<rect x={dw * k * 0.12} y={120} width={dw * k * 0.76} height={360} fill="#5c6c8c" stroke={OL} strokeWidth={4} />
				<rect x={dw * k * 0.12} y={560} width={dw * k * 0.76} height={420} fill="#5c6c8c" stroke={OL} strokeWidth={4} />
				{k > 0.6 && <Tx x={dw * k * 0.5} y={80} s={44} c="#f4f0ea">47</Tx>}
				{k > 0.2 && <g transform={`translate(${dw * k * 0.86} 560)`}><circle r={18} fill="#e8c860" stroke={OL} strokeWidth={5} /></g>}
			</g>
			{/* бабы Томы door at the right edge, with the peephole */}
			{toma && open46 <= 0 && <R x={1040} y={dy - 20} w={420} h={dh + 20} f="#8a5a40" r={6} sw={9} s={OL} />}
			{toma && <g>
				{/* her leaf turns on the right hinge (x 1440) */}
				<g transform={`translate(1440 ${dy}) scale(-1 1)`}>
					<path d={`M 0 0 L ${380 * k2} ${-30 * (1 - k2)} L ${380 * k2} ${dh + 30 * (1 - k2)} L 0 ${dh} Z`} fill="#8a5a40" stroke={OL} strokeWidth={open46 > 0 ? 9 : 0} strokeLinejoin="round" />
					<rect x={380 * k2 * 0.08} y={120} width={380 * k2 * 0.84} height={360} fill="#7a4a32" stroke={OL} strokeWidth={4} />
					<rect x={380 * k2 * 0.08} y={560} width={380 * k2 * 0.84} height={420} fill="#7a4a32" stroke={OL} strokeWidth={4} />
					{/* wood grain */}
					{k2 > 0.3 && [0.25, 0.5, 0.75].map((f) => <path key={f} d={`M ${380 * k2 * f} 140 q 8 160 0 320 M ${380 * k2 * f} 580 q -8 180 0 380`} stroke="#6a3e2a" strokeWidth={4} fill="none" opacity={0.6} />)}
					{k2 > 0.2 && <g transform={`translate(${380 * k2 * 0.86} 560)`}><circle r={18} fill="#e8c860" stroke={OL} strokeWidth={5} /></g>}
				</g>
				{open46 <= 0 && <g>
					<circle cx={1240} cy={dy + 300} r={22} fill="#3a2e2a" stroke="#e0c878" strokeWidth={6} />
					{peep > 0 && <g opacity={peep}>
						<circle cx={1240} cy={dy + 300} r={18} fill="#fff4c8" />
						<ellipse cx={1240 + Math.sin(t * 2) * 4} cy={dy + 300} rx={8} ry={10} fill="#3e2416" />
					</g>}
					<Tx x={1240} y={dy + 80} s={40} c="#f4f0ea">46</Tx>
				</g>}
				<R x={1080} y={GY - 10} w={300} h={50} f="#7a8a6a" r={8} sw={5} s={OL} />
			</g>}
			{/* floor */}
			<rect x={-400} y={GY - 40} width={1880} height={400} fill="#c8b49c" />
			{Array.from({length: 24}).map((_, i) => <line key={i} x1={-400 + i * 100} y1={GY - 40} x2={-400 + i * 100 + (i * 100 - 940) * 0.35} y2={2000} stroke="#a8927a" strokeWidth={3} />)}
			{[GY + 10, GY + 80, GY + 170, GY + 290].map((yy) => <line key={yy} x1={-400} y1={yy} x2={1480} y2={yy} stroke="#a8927a" strokeWidth={3} />)}
			{Array.from({length: 12}).map((_, i) => <rect key={i} x={-380 + i * 200 + (i % 2) * 100} y={GY + 14 + (i % 3) * 70} width={96} height={60} fill="#b89c82" opacity={0.5} />)}
			<rect x={-400} y={GY - 44} width={1880} height={10} fill="#8a7460" />
			{water > 0 && <ellipse cx={dx + dw / 2} cy={GY + 10} rx={260 * water} ry={30 * water} fill="#8ccaf2" opacity={0.6} />}
		</g>
	);
};

/* ---------- Варя's front door from inside (evening): reuse-style hall, the brother fills the doorway ---------- */

/* ---------- props ---------- */
export const Toolbox: React.FC<{s?: number; open?: number}> = ({s = 1, open = 0}) => (
	<g transform={`scale(${s})`}>
		<path d="M -60 -170 Q -60 -230 0 -230 Q 60 -230 60 -170" stroke={OL} strokeWidth={14} fill="none" />
		<path d="M -60 -170 Q -60 -230 0 -230 Q 60 -230 60 -170" stroke="#c8d4dc" strokeWidth={7} fill="none" />
		<R x={-170} y={-170} w={340} h={170} f="#d6455a" r={14} sw={8} s={OL} />
		<rect x={-170} y={-120} width={340} height={14} fill="#b83448" />
		<R x={-30} y={-140} w={60} h={34} f="#e0c878" r={6} sw={5} s={OL} />
		{open > 0 && <path d="M -150 -170 l 40 -60 l 20 10 M 120 -170 l -10 -70 l 24 -4" stroke="#c8d4dc" strokeWidth={12} strokeLinecap="round" />}
	</g>
);
/* wrench: the grip is at 0,0, head up */
export const Wrench: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<R x={-12} y={-150} w={24} h={190} f="#b8c4cc" r={10} sw={5} s={OL} />
		<path d="M -34 -150 L -34 -210 L -12 -210 L -12 -180 L 12 -180 L 12 -210 L 34 -210 L 34 -150 Z" fill="#b8c4cc" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<line x1={-6} y1={-120} x2={-6} y2={20} stroke="#fff" strokeWidth={4} opacity={0.6} />
	</g>
);
/* mop: grip at 0,0; pole up and the head at the top (raised to knock on the ceiling) */
export const Mop: React.FC<{s?: number; down?: boolean; ext?: number}> = ({s = 1, down = false, ext = 0}) => (
	<g transform={`scale(${s}) ${down ? 'rotate(180)' : ''}`}>
		<line x1={0} y1={200 + ext} x2={0} y2={-520} stroke={OL} strokeWidth={30} strokeLinecap="round" />
		<line x1={0} y1={200 + ext} x2={0} y2={-520} stroke={wood} strokeWidth={20} strokeLinecap="round" />
		<line x1={-4} y1={190 + ext} x2={-4} y2={-500} stroke="#e8c4a0" strokeWidth={5} opacity={0.8} />
		<R x={-14} y={150 + ext} w={28} h={50} f="#d6455a" r={8} sw={4} s={OL} />
		<R x={-80} y={-560} w={160} h={44} f="#5a86c8" r={10} sw={6} s={OL} />
		{Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${-70 + i * 23} -560 q ${(i % 2 ? 6 : -6)} -40 ${(i % 2 ? -4 : 4)} -70`} stroke="#f4f0ea" strokeWidth={12} fill="none" strokeLinecap="round" />)}
	</g>
);
/* guitar: neck to the upper right; grip on the neck at 0,0 */
export const Guitar: React.FC<{s?: number; t?: number; strum?: number}> = ({s = 1, t = 0, strum = 0}) => (
	<g transform={`scale(${s})`}>
		<g transform="rotate(-30)">
			<rect x={-14} y={-260} width={28} height={420} fill="#6a4a32" stroke={OL} strokeWidth={6} />
			<R x={-24} y={-320} w={48} h={70} f="#4e3422" r={10} sw={6} s={OL} />
			<path d="M 0 140 C -170 140 -190 330 -110 380 C -170 470 -120 620 0 620 C 120 620 170 470 110 380 C 190 330 170 140 0 140 Z" fill="#e8a060" stroke={OL} strokeWidth={8} />
			<circle cx={0} cy={380} r={50} fill="#3a2a20" stroke={OL} strokeWidth={6} />
			<R x={-50} y={500} w={100} h={22} f="#4e3422" r={6} sw={4} s={OL} />
			{[-9, -3, 3, 9].map((x) => <line key={x} x1={x} y1={-300} x2={x + (strum ? Math.sin(t * 60 + x) * 1.5 : 0)} y2={510} stroke="#f4f0ea" strokeWidth={2} />)}
		</g>
	</g>
);
/* flashlight: grip at 0,0, the beam along +x */
export const Flashlight: React.FC<{s?: number; beam?: number}> = ({s = 1, beam = 1}) => (
	<g transform={`scale(${s})`}>
		{beam > 0 && <path d="M 90 -20 L 900 -260 L 900 260 L 90 20 Z" fill="#fff4b0" opacity={0.35 * beam} />}
		<R x={-60} y={-18} w={130} h={36} f="#3a3e4a" r={8} sw={5} s={OL} />
		<path d="M 70 -28 L 100 -34 L 100 34 L 70 28 Z" fill="#5a5e6a" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<rect x={96} y={-30} width={8} height={60} fill="#fff4b0" />
	</g>
);
/* notebook with lines of lyrics */
export const SongBook: React.FC<{lines?: string[]; strike?: number}> = ({lines = [], strike = 0}) => (
	<g>
		<R x={-260} y={-180} w={520} h={360} f="#fffaf2" r={10} sw={7} s={OL} />
		{Array.from({length: 6}).map((_, i) => <line key={i} x1={-230} y1={-120 + i * 52} x2={230} y2={-120 + i * 52} stroke="#c8d8f0" strokeWidth={3} />)}
		<line x1={-200} y1={-180} x2={-200} y2={180} stroke="#f2a8b8" strokeWidth={3} />
		{lines.map((l, i) => <text key={i} x={-185} y={-130 + i * 52} fontSize={38} fontFamily="Caveat, Comic Sans MS, cursive" fill="#2a3a6a">{l}</text>)}
		{strike > 0 && <line x1={-185} y1={-140} x2={-185 + 360 * strike} y2={-140} stroke="#2a3a6a" strokeWidth={5} />}
		{[0, 1, 2].map((i) => <path key={i} d={`M ${150 + i * 30} ${100 - i * 20} q 10 -20 0 -40`} stroke="#2a3a6a" strokeWidth={3} fill="none" />)}
	</g>
);
/* the pen; its cap flies off when pop > 0 */
export const Pen: React.FC<{pop?: number}> = ({pop = 0}) => (
	<g>
		<R x={-7} y={-120} w={14} h={150} f="#5a86c8" r={6} sw={4} s={OL} />
		<path d="M -7 30 L 0 52 L 7 30 Z" fill="#f4f0ea" stroke={OL} strokeWidth={3} />
		<g transform={`translate(${pop * 120} ${-pop * 260 + pop * pop * 200}) rotate(${pop * 540})`}><R x={-9} y={-170} w={18} h={58} f="#3a5a9a" r={6} sw={4} s={OL} /></g>
	</g>
);
/* music room board: notes and a treble clef */
export const MusicBoard: React.FC = () => (
	<g>
		{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={60} y1={120 + i * 26} x2={680} y2={120 + i * 26} stroke="#e8f0e8" strokeWidth={3} />)}
		<Tx x={110} y={240} s={150} c="#fffaf2">𝄞</Tx>
		{[[220, 172], [300, 146], [380, 198], [460, 120], [540, 172], [620, 146]].map(([x, y], i) => (
			<g key={i}><ellipse cx={x} cy={y} rx={16} ry={12} fill="#fffaf2" transform={`rotate(-20 ${x} ${y})`} /><line x1={x + 14} y1={y} x2={x + 14} y2={y - 80} stroke="#fffaf2" strokeWidth={4} /></g>
		))}
		<Tx x={370} y={350} s={44} c="#fff2a8">МУЗЫКА · 9 «Б»</Tx>
	</g>
);
