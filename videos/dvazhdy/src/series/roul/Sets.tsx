import React from 'react';
import {COND} from '../antarctica/Dusk';
import {OL, kf} from '../antarctica/KidRig';

/* «Рулетка кошмаров» — detailed hospital sets (Dusk style). World ground G = 1600. */
const G = 1600;
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const lampOn = (t: number, k = 0) => (Math.sin(t * 17 + k) + Math.sin(t * 5.3 + k * 2) > -1.1 ? 1 : 0.2);

/* ---------- small shared props ---------- */
const Cobweb: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
	<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={0.45}>
		{[0, 22, 45, 68, 90].map((a) => {
			const r = (a * Math.PI) / 180;
			return <line key={a} x1={0} y1={0} x2={Math.cos(r) * 150} y2={Math.sin(r) * 150} stroke="#c8c8c0" strokeWidth={2} />;
		})}
		{[40, 80, 120].map((r) => (
			<path key={r} d={`M ${r} 0 Q ${r * 0.8} ${r * 0.25} ${r * 0.92} ${r * 0.38} Q ${r * 0.62} ${r * 0.55} ${r * 0.7} ${r * 0.7} Q ${r * 0.45} ${r * 0.78} ${r * 0.38} ${r * 0.92} Q ${r * 0.22} ${r * 0.85} 0 ${r}`} fill="none" stroke="#c8c8c0" strokeWidth={2} />
		))}
	</g>
);
const Paper: React.FC<{x: number; y: number; r: number; s?: number; c?: string}> = ({x, y, r, s = 1, c = '#d8d2c0'}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${s * 0.45})`}>
		<path d="M -40 -30 L 38 -34 L 42 28 L -36 32 Z" fill={c} stroke={OL} strokeWidth={3} />
		{[-16, -4, 8].map((yy) => (
			<line key={yy} x1={-28} y1={yy} x2={26} y2={yy - 2} stroke="#8a8478" strokeWidth={3} />
		))}
		<path d="M 38 -34 L 26 -20 L 42 -18" fill="#b8b2a0" />
	</g>
);
const Debris: React.FC<{x: number; y: number; n: number; w: number; seed: number; c?: string}> = ({x, y, n, w, seed, c = '#5a5248'}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const px = x + (rnd(seed + i) - 0.5) * w;
			const py = y + rnd(seed + i * 3) * 30;
			const sz = 6 + rnd(seed + i * 7) * 16;
			return (
				<g key={i}>
					<ellipse cx={px + 4} cy={py + sz * 0.4} rx={sz * 0.9} ry={sz * 0.25} fill="#000" opacity={0.3} />
					<path d={`M ${px - sz} ${py} L ${px - sz * 0.3} ${py - sz * 0.7} L ${px + sz * 0.8} ${py - sz * 0.4} L ${px + sz} ${py + sz * 0.2} L ${px} ${py + sz * 0.3} Z`} fill={c} stroke={OL} strokeWidth={2.5} />
				</g>
			);
		})}
	</g>
);
const Bars: React.FC<{x: number; y: number; w: number; h: number; n?: number}> = ({x, y, w, h, n = 4}) => (
	<g>
		{Array.from({length: n}).map((_, k) => {
			const bx = x + ((k + 1) * w) / (n + 1);
			return (
				<g key={k}>
					<line x1={bx + 3} y1={y} x2={bx + 3} y2={y + h} stroke="#000" strokeWidth={7} opacity={0.35} />
					<line x1={bx} y1={y} x2={bx} y2={y + h} stroke="#4a4a52" strokeWidth={8} />
					<line x1={bx - 2} y1={y} x2={bx - 2} y2={y + h} stroke="#7a7a84" strokeWidth={2} />
				</g>
			);
		})}
		<line x1={x} y1={y + h * 0.33} x2={x + w} y2={y + h * 0.33} stroke="#4a4a52" strokeWidth={7} />
		<line x1={x} y1={y + h * 0.66} x2={x + w} y2={y + h * 0.66} stroke="#4a4a52" strokeWidth={7} />
	</g>
);
/** flaking plaster patch showing bricks underneath */
const Peel: React.FC<{x: number; y: number; s?: number; seed: number; brick?: string}> = ({x, y, s = 1, seed, brick = '#6a3e30'}) => {
	const pts = Array.from({length: 9}).map((_, i) => {
		const a = (i / 9) * Math.PI * 2;
		const r = 50 + rnd(seed + i) * 40;
		return [Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.8];
	});
	const d = 'M ' + pts.map(([a, b]) => `${a.toFixed(0)} ${b.toFixed(0)}`).join(' L ') + ' Z';
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path d={d} fill={brick} stroke="#1a120c" strokeWidth={4} />
			{[-30, 0, 30].map((yy, r) => (
				<g key={yy}>
					<line x1={-80} y1={yy} x2={80} y2={yy} stroke="#3a241c" strokeWidth={4} opacity={0.8} />
					{[-60, -10, 40].map((xx) => (
						<line key={xx} x1={xx + (r % 2) * 25} y1={yy} x2={xx + (r % 2) * 25} y2={yy + 30} stroke="#3a241c" strokeWidth={4} opacity={0.8} />
					))}
				</g>
			))}
			<path d={d} fill="none" stroke="#c8c0b0" strokeWidth={3} opacity={0.4} transform="translate(-3 -3)" />
		</g>
	);
};
const Crack: React.FC<{x: number; y: number; s?: number; r?: number; c?: string}> = ({x, y, s = 1, r = 0, c = '#16100c'}) => (
	<path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M 0 0 l 14 30 l -10 26 l 18 34 l -6 22 M 14 30 l 24 8 l 10 20 M 8 82 l -18 16" stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" />
);
const Stain: React.FC<{x: number; y: number; w: number; h: number; c?: string; o?: number}> = ({x, y, w, h, c = '#2a2014', o = 0.35}) => (
	<g opacity={o}>
		<path d={`M ${x - w / 2} ${y} Q ${x - w * 0.4} ${y + h} ${x - w * 0.1} ${y + h * 0.7} Q ${x} ${y + h * 1.3} ${x + w * 0.15} ${y + h * 0.8} Q ${x + w * 0.45} ${y + h * 1.05} ${x + w / 2} ${y} Z`} fill={c} />
	</g>
);
const Crow: React.FC<{x: number; y: number; s?: number; t: number; k?: number; flip?: boolean}> = ({x, y, s = 1, t, k = 0, flip}) => {
	const peck = Math.max(0, Math.sin(t * 1.7 + k * 3)) ** 8;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
			<path d="M -30 0 Q -34 -26 -6 -30 Q 22 -30 30 -10 L 48 -4 L 26 2 Q 8 12 -30 0 Z" fill="#14121a" stroke="#060608" strokeWidth={2} />
			<g transform={`rotate(${peck * 40} 24 -22)`}>
				<circle cx={26} cy={-28} r={13} fill="#14121a" />
				<path d="M 36 -30 L 52 -25 L 36 -22 Z" fill="#3a3630" />
				<circle cx={29} cy={-31} r={2.5} fill="#e8d870" />
			</g>
			<path d="M -30 0 L -52 10 L -46 -2 Z" fill="#14121a" />
			<line x1={-2} y1={6} x2={-4} y2={18} stroke="#2a2620" strokeWidth={3} />
			<line x1={8} y1={6} x2={8} y2={18} stroke="#2a2620" strokeWidth={3} />
		</g>
	);
};
const Grass: React.FC<{x: number; y: number; w: number; seed: number; t: number; c?: string}> = ({x, y, w, seed, t, c = '#2c3a2a'}) => (
	<g>
		{Array.from({length: Math.floor(w / 14)}).map((_, i) => {
			const gx = x + i * 14 + rnd(seed + i) * 8;
			const h = 20 + rnd(seed + i * 5) * 50;
			const sw = Math.sin(t * 1.3 + i * 0.7) * 6;
			return <path key={i} d={`M ${gx} ${y} Q ${gx + sw * 0.5} ${y - h * 0.5} ${gx + sw + (rnd(seed + i * 9) - 0.5) * 16} ${y - h}`} stroke={i % 3 ? c : '#3e4a30'} strokeWidth={4} fill="none" strokeLinecap="round" />;
		})}
	</g>
);
const Radiator: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-4} y={-6} width={208} height={128} fill="#000" opacity={0.25} transform="translate(8 8)" />
		{Array.from({length: 10}).map((_, i) => (
			<g key={i}>
				<rect x={i * 20} y={0} width={18} height={120} rx={8} fill="#8a8a80" stroke={OL} strokeWidth={3} />
				<line x1={i * 20 + 5} y1={8} x2={i * 20 + 5} y2={112} stroke="#b0b0a6" strokeWidth={3} />
			</g>
		))}
		<rect x={-10} y={12} width={220} height={10} fill="#7a7a70" stroke={OL} strokeWidth={2} />
		<rect x={-10} y={98} width={220} height={10} fill="#7a7a70" stroke={OL} strokeWidth={2} />
		<circle cx={60} cy={40} r={14} fill="#6a4a30" opacity={0.6} />
		<circle cx={140} cy={80} r={10} fill="#6a4a30" opacity={0.5} />
		<path d="M 210 20 l 30 0 l 0 -200" stroke="#7a7a70" strokeWidth={10} fill="none" />
	</g>
);
const Extinguisher: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-30} y={-14} width={60} height={10} fill="#4a4a50" stroke={OL} strokeWidth={2} />
		<rect x={-24} y={0} width={48} height={150} rx={20} fill="#a42a22" stroke={OL} strokeWidth={4} />
		<rect x={-24} y={50} width={48} height={40} fill="#e8e0c8" stroke={OL} strokeWidth={2} />
		<text x={0} y={78} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={20} fill="#a42a22">
			ОП-5
		</text>
		<line x1={-14} y1={10} x2={-14} y2={140} stroke="#d85a4a" strokeWidth={5} />
		<rect x={-10} y={-24} width={20} height={24} fill="#2a2a30" stroke={OL} strokeWidth={3} />
		<path d="M 10 -18 L 40 -26 L 42 -18" stroke="#2a2a30" strokeWidth={6} fill="none" />
		<path d="M 6 -10 Q 50 10 40 80 Q 36 110 30 120" stroke="#1a1a20" strokeWidth={7} fill="none" />
	</g>
);
const Wheelchair: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
	<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
		<ellipse cx={20} cy={4} rx={120} ry={14} fill="#000" opacity={0.35} />
		<circle cx={-20} cy={-80} r={80} fill="none" stroke={OL} strokeWidth={14} />
		<circle cx={-20} cy={-80} r={80} fill="none" stroke="#8a8e94" strokeWidth={8} />
		<circle cx={-20} cy={-80} r={66} fill="none" stroke="#6a6e74" strokeWidth={3} />
		{[0, 30, 60, 90, 120, 150].map((a) => {
			const r = (a * Math.PI) / 180;
			return <line key={a} x1={-20 - Math.cos(r) * 78} y1={-80 - Math.sin(r) * 78} x2={-20 + Math.cos(r) * 78} y2={-80 + Math.sin(r) * 78} stroke="#9a9ea4" strokeWidth={2} />;
		})}
		<circle cx={-20} cy={-80} r={10} fill="#4a4e54" stroke={OL} strokeWidth={3} />
		<circle cx={100} cy={-22} r={22} fill="#2a2a30" stroke={OL} strokeWidth={4} />
		<path d="M -60 -230 L -50 -110 L 90 -110 L 100 -40" stroke="#8a8e94" strokeWidth={10} fill="none" />
		<path d="M -60 -230 L -50 -110 L 90 -110 L 100 -40" stroke={OL} strokeWidth={3} fill="none" />
		<rect x={-52} y={-138} width={140} height={28} rx={6} fill="#3a2a2a" stroke={OL} strokeWidth={3} />
		<path d="M -62 -234 L -56 -130 L -30 -130 L -36 -230 Z" fill="#3a2a2a" stroke={OL} strokeWidth={3} />
		<path d="M -60 -230 L -90 -236" stroke="#2a2a30" strokeWidth={12} strokeLinecap="round" />
		<path d="M 90 -110 L 120 -50 L 140 -50" stroke="#8a8e94" strokeWidth={7} fill="none" />
	</g>
);
const Poster: React.FC<{x: number; y: number; r?: number; s?: number; title: string; c?: string}> = ({x, y, r = 0, s = 1, title, c = '#d8cfb4'}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<rect x={-70} y={-90} width={140} height={180} fill={c} stroke={OL} strokeWidth={3} />
		<path d="M 70 70 L 50 90 L 70 90 Z" fill="#a89e84" />
		<text x={0} y={-56} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={22} fill="#7a2a22">
			{title}
		</text>
		<rect x={-50} y={-40} width={100} height={60} fill="#8a9a8a" opacity={0.6} />
		<circle cx={-10} cy={-14} r={14} fill="#5a6a5a" />
		{[36, 50, 64].map((yy) => (
			<line key={yy} x1={-50} y1={yy} x2={50} y2={yy} stroke="#7a7466" strokeWidth={4} />
		))}
		<circle cx={0} cy={-84} r={4} fill="#6a6a6a" />
	</g>
);

/* ================= EXTERIOR ================= */
export const Exterior: React.FC<{t: number; door: number; children?: React.ReactNode}> = ({t, door, children}) => {
	const wins: [number, number, boolean][] = [];
	[0, 1].forEach((r) => [0, 1, 2, 3, 4, 5].forEach((c) => wins.push([-140 + c * 240, 850 + r * 300, (r * 6 + c) % 5 === 2])));
	return (
		<g>
			{/* night sky gradient + stars + clouds */}
			<defs>
				<linearGradient id="exSky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#070a18" />
					<stop offset="0.6" stopColor="#141a30" />
					<stop offset="1" stopColor="#1e2436" />
				</linearGradient>
				<radialGradient id="exMoon">
					<stop offset="0" stopColor="#e8e4d0" stopOpacity={0.35} />
					<stop offset="1" stopColor="#e8e4d0" stopOpacity={0} />
				</radialGradient>
				<linearGradient id="exWall" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#262b36" />
					<stop offset="0.55" stopColor="#343a46" />
					<stop offset="1" stopColor="#22262f" />
				</linearGradient>
			</defs>
			<rect x={-600} y={0} width={2400} height={G} fill="url(#exSky)" />
			{Array.from({length: 60}).map((_, i) => (
				<circle key={i} cx={-600 + rnd(i) * 2400} cy={rnd(i + 100) * 600} r={1 + rnd(i + 7) * 2.2} fill="#e8e8f0" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * (1 + rnd(i) * 2) + i))} />
			))}
			<circle cx={860} cy={300} r={260} fill="url(#exMoon)" />
			<circle cx={860} cy={300} r={70} fill="#e8e4d0" />
			<circle cx={838} cy={284} r={14} fill="#c8c4b0" opacity={0.6} />
			<circle cx={884} cy={318} r={10} fill="#c8c4b0" opacity={0.6} />
			<circle cx={872} cy={272} r={6} fill="#c8c4b0" opacity={0.6} />
			{[0, 1, 2].map((i) => {
				const cx = ((i * 700 + t * 12) % 2600) - 700;
				return (
					<g key={i} opacity={0.55} transform={`translate(${cx} ${180 + i * 110})`}>
						<ellipse cx={0} cy={0} rx={260} ry={30} fill="#2a3044" />
						<ellipse cx={80} cy={-18} rx={140} ry={30} fill="#2a3044" />
						<ellipse cx={-60} cy={10} rx={160} ry={20} fill="#343a50" />
					</g>
				);
			})}
			{/* distant city silhouettes */}
			<path d="M -600 900 L -520 900 L -520 820 L -460 820 L -460 870 L -380 870 L -380 780 L -300 780 L -300 900 L -220 900 L -220 640 L 1300 640 L 1300 840 L 1360 840 L 1360 760 L 1440 760 L 1440 880 L 1540 880 L 1540 800 L 1620 800 L 1620 900 L 1800 900 L 1800 1600 L -600 1600 Z" fill="#161a26" />
			{/* bare tree, left */}
			<g transform="translate(-330 1600)">
				<path d="M -30 0 Q -20 -300 -10 -520 Q 10 -300 34 0 Z" fill="#14100e" stroke={OL} strokeWidth={4} />
				{[
					'M -10 -380 Q -120 -460 -210 -560',
					'M -6 -460 Q 60 -560 140 -620',
					'M -150 -510 Q -200 -600 -190 -680',
					'M 80 -570 Q 130 -660 120 -740',
					'M -12 -520 Q -30 -640 0 -760',
					'M -80 -440 Q -160 -420 -230 -440',
					'M 30 -300 Q 120 -340 200 -330',
				].map((d, i) => (
					<path key={i} d={d} stroke="#14100e" strokeWidth={22 - i * 2} fill="none" strokeLinecap="round" />
				))}
				<Crow x={140} y={-338} s={0.9} t={t} k={1} />
				<Crow x={-200} y={-444} s={0.8} t={t} k={2} flip />
			</g>
			{/* building */}
			<rect x={-200} y={640} width={1480} height={960} fill="url(#exWall)" stroke={OL} strokeWidth={8} />
			{/* plaster rustication bands */}
			{[820, 1130, 1440].map((yy) => (
				<g key={yy}>
					<rect x={-200} y={yy} width={1480} height={14} fill="#3e4452" />
					<line x1={-200} y1={yy + 14} x2={1280} y2={yy + 14} stroke="#181c24" strokeWidth={4} />
				</g>
			))}
			<Peel x={-60} y={1100} s={0.7} seed={3} />
			<Peel x={1120} y={960} s={0.9} seed={9} />
			<Peel x={340} y={1220} s={0.55} seed={17} />
			<Peel x={780} y={1500} s={0.6} seed={21} />
			<Crack x={160} y={660} s={1.4} />
			<Crack x={960} y={1140} s={1.2} r={30} />
			<Crack x={20} y={1450} s={0.9} r={-20} />
			{[[-100, 1060, 90, 140], [700, 1060, 70, 160], [1210, 1360, 60, 180], [250, 820, 50, 90]].map(([x, y, w, h], i) => (
				<Stain key={i} x={x} y={y} w={w} h={h} c="#10141a" o={0.45} />
			))}
			{/* roof with chimneys and antenna */}
			<path d="M -240 640 L 540 440 L 1320 640 Z" fill="#22262e" stroke={OL} strokeWidth={8} />
			{Array.from({length: 14}).map((_, i) => (
				<line key={i} x1={-180 + i * 110} y1={640 - (i < 7 ? i * 28 : (13 - i) * 28) * 0.98} x2={-180 + i * 110} y2={640} stroke="#2e323c" strokeWidth={5} />
			))}
			<rect x={140} y={470} width={60} height={110} fill="#3a2e2a" stroke={OL} strokeWidth={5} />
			<rect x={130} y={460} width={80} height={18} fill="#2a2220" stroke={OL} strokeWidth={4} />
			<rect x={880} y={480} width={60} height={110} fill="#3a2e2a" stroke={OL} strokeWidth={5} />
			<rect x={870} y={470} width={80} height={18} fill="#2a2220" stroke={OL} strokeWidth={4} />
			{[0, 1, 2].map((i) => {
				const p = (t * 0.25 + i / 3) % 1;
				return <circle key={i} cx={170 + p * 60} cy={450 - p * 160} r={20 + p * 40} fill="#5a5e6a" opacity={0.25 * (1 - p)} />;
			})}
			<g stroke="#4a4e58" strokeWidth={5}>
				<line x1={600} y1={460} x2={600} y2={330} />
				<line x1={570} y1={360} x2={630} y2={360} />
				<line x1={575} y1={390} x2={625} y2={390} />
				<line x1={585} y1={340} x2={615} y2={340} />
			</g>
			{/* sign with rust */}
			<rect x={150} y={696} width={780} height={98} fill="#2a3038" stroke={OL} strokeWidth={6} />
			<rect x={160} y={700} width={760} height={90} fill="#3a4250" stroke={OL} strokeWidth={4} />
			{[[200, 700], [520, 700], [880, 700]].map(([x, y], i) => (
				<path key={i} d={`M ${x} ${y + 6} q 6 20 -2 40 q 10 16 4 36`} stroke="#7a3e1e" strokeWidth={8} opacity={0.75} fill="none" />
			))}
			{[[170, 712], [910, 712], [170, 776], [910, 776]].map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={6} fill="#6a5a4a" stroke={OL} strokeWidth={2} />
			))}
			<text x={540} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill="#a8b0b8">
				ПСИХИАТРИЧЕСКАЯ БОЛЬНИЦА №7
			</text>
			{/* windows */}
			{wins.map(([x, yy, lit], i) => {
				const on = lit ? lampOn(t, i) : 0;
				const broken = i === 4 || i === 9;
				return (
					<g key={i}>
						<rect x={x - 12} y={yy - 14} width={174} height={218} fill="#2c313c" stroke={OL} strokeWidth={5} />
						<rect x={x} y={yy} width={150} height={190} fill={lit ? '#c8b870' : '#0f121a'} opacity={lit ? 0.35 + 0.65 * on : 1} stroke={OL} strokeWidth={5} />
						{!lit && <path d={`M ${x + 10} ${yy + 10} L ${x + 60} ${yy + 10} L ${x + 10} ${yy + 70} Z`} fill="#3a4258" opacity={0.6} />}
						{lit && <rect x={x + 10} y={yy + 30} width={60} height={150} fill="#7a6a3a" opacity={0.5} />}
						{broken && <path d={`M ${x + 90} ${yy + 40} l 20 30 l -26 20 l 30 26 l -10 40 M ${x + 110} ${yy + 70} l 34 -10`} stroke="#8a96a8" strokeWidth={3} fill="none" />}
						<line x1={x + 75} y1={yy} x2={x + 75} y2={yy + 190} stroke="#2c313c" strokeWidth={8} />
						<line x1={x} y1={yy + 70} x2={x + 150} y2={yy + 70} stroke="#2c313c" strokeWidth={8} />
						<Bars x={x} y={yy} w={150} h={190} n={4} />
						<rect x={x - 18} y={yy + 190} width={186} height={16} fill="#3e4452" stroke={OL} strokeWidth={4} />
						<path d={`M ${x + 20} ${yy + 206} q 4 30 -2 50`} stroke="#6a3e1e" strokeWidth={6} opacity={0.6} fill="none" />
						{lit && <path d={`M ${x} ${yy + 206} L ${x - 60} ${G} L ${x + 210} ${G} L ${x + 150} ${yy + 206} Z`} fill="#c8b870" opacity={0.05 * on} />}
					</g>
				);
			})}
			{/* drainpipes */}
			{[-180, 1250].map((x) => (
				<g key={x}>
					<rect x={x} y={640} width={26} height={960} fill="#4a4e56" stroke={OL} strokeWidth={4} />
					<line x1={x + 7} y1={640} x2={x + 7} y2={1600} stroke="#6a6e76" strokeWidth={3} />
					{[760, 1000, 1240, 1480].map((yy) => (
						<rect key={yy} x={x - 6} y={yy} width={38} height={14} fill="#3a3e46" stroke={OL} strokeWidth={3} />
					))}
					<path d={`M ${x - 10} 1560 L ${x + 40} 1560 L ${x + 50} 1600 L ${x - 20} 1600 Z`} fill="#4a4e56" stroke={OL} strokeWidth={4} />
					<path d={`M ${x + 2} 900 q 10 60 0 120`} stroke="#7a3e1e" strokeWidth={6} opacity={0.6} fill="none" />
				</g>
			))}
			{/* porch: canopy, columns, steps, lamp over door */}
			<path d="M 380 1210 L 700 1210 L 740 1250 L 340 1250 Z" fill="#2e333e" stroke={OL} strokeWidth={6} />
			<rect x={340} y={1250} width={400} height={16} fill="#1c2028" />
			{[360, 700].map((x) => (
				<g key={x}>
					<rect x={x} y={1266} width={24} height={334} fill="#3a404c" stroke={OL} strokeWidth={4} />
					<line x1={x + 6} y1={1266} x2={x + 6} y2={1600} stroke="#4e5462" strokeWidth={3} />
				</g>
			))}
			<rect x={430} y={1290} width={220} height={310} fill="#0a0a0e" stroke={OL} strokeWidth={6} />
			{door > 0 && <rect x={430} y={1290} width={220} height={310} fill="#c8c8a0" opacity={0.25 * door} />}
			<g transform={`translate(430 0) scale(${1 - door * 0.8} 1)`}>
				<rect x={0} y={1290} width={220} height={310} fill="#3a3028" stroke={OL} strokeWidth={6} />
				<rect x={20} y={1310} width={180} height={120} fill="#2c241e" stroke={OL} strokeWidth={4} />
				<rect x={20} y={1450} width={180} height={130} fill="#2c241e" stroke={OL} strokeWidth={4} />
				<rect x={50} y={1330} width={120} height={70} fill="#1a1e28" stroke={OL} strokeWidth={3} />
				<Bars x={50} y={1330} w={120} h={70} n={3} />
				<rect x={176} y={1440} width={20} height={50} fill="#6a6050" stroke={OL} strokeWidth={3} />
				<circle cx={186} cy={1460} r={8} fill="#a89a80" />
				{[1320, 1560].map((yy) => (
					<rect key={yy} x={-4} y={yy} width={22} height={30} fill="#5a5048" stroke={OL} strokeWidth={3} />
				))}
				<path d="M 30 1500 q 40 -10 80 6" stroke="#1a1410" strokeWidth={4} fill="none" opacity={0.6} />
			</g>
			{door > 0 && <path d="M 450 1600 L 300 1900 L 800 1900 L 630 1600 Z" fill="#c8c8a0" opacity={0.12 * door} />}
			{/* lamp over the door */}
			<g>
				<rect x={530} y={1214} width={20} height={20} fill="#2a2a30" />
				<path d="M 510 1234 L 570 1234 L 560 1260 L 520 1260 Z" fill="#3a3a40" stroke={OL} strokeWidth={4} />
				<ellipse cx={540} cy={1262} rx={16} ry={6} fill="#f2e0a0" opacity={lampOn(t, 7)} />
				<path d="M 520 1262 L 400 1600 L 680 1600 L 560 1262 Z" fill="#f2e0a0" opacity={0.09 * lampOn(t, 7)} />
			</g>
			{/* fence and gate in the foreground strip */}
			<g>
				{Array.from({length: 24}).map((_, i) => {
					const x = -560 + i * 100;
					if (x > 330 && x < 760) return null;
					return (
						<g key={i}>
							<line x1={x} y1={1360} x2={x + (i % 5 === 3 ? 10 : 0)} y2={1620} stroke="#1a1c22" strokeWidth={10} />
							<path d={`M ${x - 10} 1370 L ${x} 1340 L ${x + 10} 1370`} fill="#1a1c22" />
						</g>
					);
				})}
				<line x1={-600} y1={1400} x2={330} y2={1400} stroke="#1a1c22" strokeWidth={8} />
				<line x1={-600} y1={1560} x2={330} y2={1560} stroke="#1a1c22" strokeWidth={8} />
				<line x1={760} y1={1400} x2={1800} y2={1400} stroke="#1a1c22" strokeWidth={8} />
				<line x1={760} y1={1560} x2={1800} y2={1560} stroke="#1a1c22" strokeWidth={8} />
				{/* gate leaf hanging open */}
				<g transform="translate(760 1620) skewY(-14)">
					<rect x={0} y={-260} width={160} height={250} fill="none" stroke="#1a1c22" strokeWidth={10} />
					{[30, 60, 90, 120].map((x) => (
						<line key={x} x1={x} y1={-260} x2={x} y2={-10} stroke="#1a1c22" strokeWidth={7} />
					))}
					<path d="M 0 -10 L 160 -260" stroke="#1a1c22" strokeWidth={7} />
				</g>
				<rect x={312} y={1330} width={22} height={290} fill="#22242a" stroke={OL} strokeWidth={3} />
				<rect x={750} y={1330} width={22} height={290} fill="#22242a" stroke={OL} strokeWidth={3} />
			</g>
			{/* street lamp */}
			<g>
				<rect x={1120} y={1000} width={16} height={600} fill="#2a2c32" stroke={OL} strokeWidth={4} />
				<path d="M 1128 1010 Q 1128 960 1060 960" stroke="#2a2c32" strokeWidth={12} fill="none" />
				<path d="M 1030 958 L 1090 958 L 1080 984 L 1040 984 Z" fill="#3a3c42" stroke={OL} strokeWidth={4} />
				<ellipse cx={1060} cy={986} rx={18} ry={6} fill="#f2d890" opacity={lampOn(t * 0.7, 11)} />
				<path d="M 1040 986 L 880 1600 L 1240 1600 L 1080 986 Z" fill="#f2d890" opacity={0.07 * lampOn(t * 0.7, 11)} />
				{[0, 1, 2, 3].map((i) => {
					const a = t * 3 + i * 1.6;
					return <circle key={i} cx={1060 + Math.cos(a) * 30} cy={1000 + Math.sin(a * 1.3) * 14} r={2.5} fill="#e8e0b0" />;
				})}
			</g>
			{children}
			{/* ground: wet asphalt, steps, puddles, grass */}
			<rect x={-600} y={G} width={2400} height={700} fill="#1a1e24" />
			<rect x={-600} y={G} width={2400} height={20} fill="#262b32" />
			<rect x={400} y={G} width={280} height={18} fill="#3a3e46" stroke={OL} strokeWidth={4} />
			<rect x={380} y={G + 18} width={320} height={18} fill="#34383f" stroke={OL} strokeWidth={4} />
			{Array.from({length: 18}).map((_, i) => (
				<path key={i} d={`M ${-600 + rnd(i + 40) * 2400} ${G + 40 + rnd(i + 50) * 300} l ${30 + rnd(i) * 60} ${(rnd(i + 3) - 0.5) * 10}`} stroke="#2a2e36" strokeWidth={4} />
			))}
			{[[180, G + 120, 160], [820, G + 90, 120], [1180, G + 160, 200], [-260, G + 140, 140]].map(([x, y, w], i) => (
				<g key={i}>
					<ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill="#2a3448" stroke="#14161c" strokeWidth={3} />
					<ellipse cx={x + (i === 1 ? 20 : -10)} cy={y - 2} rx={22} ry={4} fill="#e8e4d0" opacity={i === 1 ? 0.9 : 0.25} />
					<ellipse cx={x} cy={y} rx={w * (0.3 + ((t * 0.6 + i * 0.3) % 1) * 0.6)} ry={w * 0.1 * (0.3 + ((t * 0.6 + i * 0.3) % 1) * 0.6)} fill="none" stroke="#8a96b0" strokeWidth={2} opacity={0.5 * (1 - ((t * 0.6 + i * 0.3) % 1))} />
				</g>
			))}
			<Grass x={-600} y={G + 6} w={980} seed={5} t={t} />
			<Grass x={720} y={G + 6} w={1080} seed={41} t={t} />
			<Paper x={300} y={G + 60} r={12} s={0.8} />
			<Paper x={900} y={G + 220} r={-20} s={0.9} />
			{/* drifting fog */}
			{Array.from({length: 7}).map((_, i) => (
				<ellipse key={i} cx={((i * 380 + t * (22 + i * 4)) % 2400) - 600} cy={G - 10 + (i % 3) * 30} rx={320} ry={50} fill="#8a96a8" opacity={0.1} />
			))}
		</g>
	);
};

/* ================= CORRIDOR ================= */
/** one-point perspective corridor; vanishing point (540, 1100) */
export const Corridor: React.FC<{t: number; far?: React.ReactNode; children?: React.ReactNode; flick?: number}> = ({t, far, children, flick = 0}) => {
	const vx = 540;
	const vy = 1100;
	const P = (k: number, x: number, y: number): [number, number] => [vx + (x - vx) * k, vy + (y - vy) * k];
	// side walls are planes x=-400 (left) and x=1480 (right) in "near" coordinates, scaled by depth k
	const wallPt = (side: number, k: number, y: number) => P(k, side < 0 ? -400 : 1480, y);
	const ks = [1, 0.78, 0.6, 0.46, 0.36, 0.28, 0.22];
	const quad = (a: [number, number], b: [number, number], c: [number, number], d: [number, number]) => `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]} L ${d[0]} ${d[1]} Z`;
	return (
		<g>
			<defs>
				<radialGradient id="coFar" cx="0.5" cy="0.5" r="0.6">
					<stop offset="0" stopColor="#3a4a44" />
					<stop offset="1" stopColor="#141a1a" />
				</radialGradient>
				<linearGradient id="coFloor" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#4a5050" />
					<stop offset="1" stopColor="#8a9090" />
				</linearGradient>
			</defs>
			<rect x={-400} y={0} width={1880} height={2200} fill="#0c1012" />
			{/* far wall with a window */}
			<rect x={vx - 140} y={vy - 220} width={280} height={330} fill="url(#coFar)" />
			<rect x={vx - 50} y={vy - 170} width={100} height={110} fill="#2a3a5a" stroke={OL} strokeWidth={3} />
			<Bars x={vx - 50} y={vy - 170} w={100} h={110} n={3} />
			<rect x={vx - 140} y={vy - 40} width={280} height={150} fill="#22443a" />
			{/* ceiling */}
			<path d={`M -400 0 L 1480 0 L ${vx + 140} ${vy - 220} L ${vx - 140} ${vy - 220} Z`} fill="#1a2020" />
			{ks.slice(1).map((k, i) => {
				const [x1, y1] = P(k, -400, 0);
				const [x2] = P(k, 1480, 0);
				return <line key={i} x1={x1} y1={y1} x2={x2} y2={y1} stroke="#141818" strokeWidth={6 * k} />;
			})}
			{/* walls: upper plaster */}
			<path d={`M -400 0 L ${vx - 140} ${vy - 220} L ${vx - 140} ${vy + 110} L -400 2200 Z`} fill="#3a4440" />
			<path d={`M 1480 0 L ${vx + 140} ${vy - 220} L ${vx + 140} ${vy + 110} L 1480 2200 Z`} fill="#323c38" />
			{/* lower green tiles with grid */}
			<path d={`M -400 1100 L ${vx - 140} ${vy - 40} L ${vx - 140} ${vy + 110} L -400 2200 Z`} fill="#2e5a4a" />
			<path d={`M 1480 1100 L ${vx + 140} ${vy - 40} L ${vx + 140} ${vy + 110} L 1480 2200 Z`} fill="#2a5444" />
			{[-1, 1].map((side) => (
				<g key={side}>
					{/* tile rows */}
					{Array.from({length: 7}).map((_, r) => {
						const yy = 1100 + (r + 1) * 157;
						const [ax, ay] = wallPt(side, 1, yy);
						const [bx, by] = wallPt(side, 0.22, yy);
						return <line key={r} x1={ax} y1={ay} x2={bx} y2={by} stroke="#1e3e34" strokeWidth={3} />;
					})}
					{/* tile columns */}
					{Array.from({length: 18}).map((_, c) => {
						const k = 1 - c * 0.044;
						const [ax, ay] = wallPt(side, k, 1100);
						const [bx, by] = wallPt(side, k, 2200);
						return <line key={c} x1={ax} y1={ay} x2={bx} y2={by} stroke="#1e3e34" strokeWidth={3 * k} />;
					})}
					{/* chipped tiles */}
					{[0.92, 0.74, 0.55, 0.4].map((k, i) => {
						const [x, y] = wallPt(side, k, 1300 + (i % 2) * 300);
						return <path key={i} d={`M ${x} ${y} l ${-side * 30 * k} ${10 * k} l ${-side * 10 * k} ${40 * k} l ${side * 26 * k} ${20 * k} Z`} fill="#6a6e62" stroke={OL} strokeWidth={2} />;
					})}
					{/* tile top border */}
					{(() => {
						const a = wallPt(side, 1, 1100);
						const b = wallPt(side, 0.22, 1100);
						const c = wallPt(side, 0.22, 1130);
						const d = wallPt(side, 1, 1130);
						return <path d={quad(a, b, c, d)} fill="#1c3a30" />;
					})()}
					{/* stains / damp on plaster */}
					{[0.85, 0.5].map((k, i) => {
						const [x, y] = wallPt(side, k, 260 + i * 200);
						return <Stain key={i} x={x} y={y} w={180 * k} h={300 * k} c="#141a14" o={0.4} />;
					})}
					{/* doors along walls */}
					{[0.75, 0.5, 0.33].map((k, i) => {
						const k2 = k * 0.86;
						const a = wallPt(side, k, 450);
						const b = wallPt(side, k2, 450);
						const c = wallPt(side, k2, 2200);
						const d = wallPt(side, k, 2200);
						const num = side < 0 ? 12 + i * 2 : 13 + i * 2;
						const ap = wallPt(side, (k + k2) / 2, 330);
						const win1 = wallPt(side, k * 0.97, 700);
						const win2 = wallPt(side, k2 * 1.03, 700);
						const win3 = wallPt(side, k2 * 1.03, 1000);
						const win4 = wallPt(side, k * 0.97, 1000);
						return (
							<g key={i}>
								<path d={quad(wallPt(side, k * 1.02, 420), wallPt(side, k2 * 0.98, 420), wallPt(side, k2 * 0.98, 2200), wallPt(side, k * 1.02, 2200))} fill="#1a1612" />
								<path d={quad(a, b, c, d)} fill={i === 1 && side > 0 ? '#2a221c' : '#4a3a2c'} stroke={OL} strokeWidth={4 * k} />
								<path d={quad(win1, win2, win3, win4)} fill="#141a20" stroke={OL} strokeWidth={3 * k} />
								<rect x={ap[0] - 26 * k} y={ap[1] - 18 * k} width={52 * k} height={36 * k} fill="#c8c0a8" stroke={OL} strokeWidth={2} />
								<text x={ap[0]} y={ap[1] + 10 * k} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30 * k} fill="#2a2018">
									{num}
								</text>
								{(() => {
									const h = wallPt(side, k2 * 1.06, 1350);
									return <circle cx={h[0]} cy={h[1]} r={9 * k} fill="#8a8070" stroke={OL} strokeWidth={2} />;
								})()}
							</g>
						);
					})}
				</g>
			))}
			{/* posters, extinguisher, radiator — on visible wall gaps, skewed to the vanishing point */}
			<g transform="translate(182 860) skewY(32) scale(0.42)">
				<Poster x={0} y={0} r={-3} title="РЕЖИМ ДНЯ" />
			</g>
			<g transform="translate(40 700) skewY(32) scale(0.55)">
				<Poster x={0} y={0} r={4} title="ГРИПП!" c="#c8d0b4" />
			</g>
			<g transform="translate(150 1290) skewY(32) scale(0.32)">
				<Radiator x={0} y={0} />
			</g>
			<g transform="translate(897 975) skewY(-32) scale(0.5)">
				<Extinguisher x={0} y={0} />
			</g>
			<g transform="translate(1040 760) skewY(-32) scale(0.55)">
				<Poster x={0} y={0} r={3} title="ТИШИНА" c="#d0c8b0" />
			</g>
			{/* floor: dirty checker */}
			<path d={`M -400 2200 L ${vx - 140} ${vy + 110} L ${vx + 140} ${vy + 110} L 1480 2200 Z`} fill="url(#coFloor)" />
			{(() => {
				const rows = 14;
				const cols = 8;
				const out: React.ReactNode[] = [];
				const kr = (r: number) => Math.pow(0.82, r);
				for (let r = 0; r < rows; r++)
					for (let c = 0; c < cols; c++) {
						if ((r + c) % 2) continue;
						const k1 = kr(r);
						const k2 = kr(r + 1);
						const xa = -400 + (c * 1880) / cols;
						const xb = -400 + ((c + 1) * 1880) / cols;
						const a = P(k1, xa, 2200);
						const b = P(k1, xb, 2200);
						const cc = P(k2, xb, 2200);
						const d = P(k2, xa, 2200);
						out.push(<path key={r + '-' + c} d={quad(a, b, cc, d)} fill="#3e4444" opacity={0.85} />);
					}
				return out;
			})()}
			{/* floor reflections of lamps + grime */}
			{[0.9, 0.6, 0.4].map((k, i) => {
				const [x, y] = P(k, 540, 2000);
				return <ellipse key={i} cx={x} cy={y} rx={160 * k} ry={30 * k} fill="#e8f0d8" opacity={0.08 * lampOn(t * 0.3, i)} />;
			})}
			{[[200, 1900, 140], [820, 1750, 100], [480, 1580, 60]].map(([x, y, w], i) => (
				<ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.2} fill="#1a1c18" opacity={0.35} />
			))}
			{/* wheelchair, papers, debris */}
			<Wheelchair x={1060} y={1700} s={0.7} flip />
			<Wheelchair x={330} y={1300} s={0.34} />
			<Paper x={160} y={1980} r={-14} s={1.1} />
			<Paper x={700} y={1820} r={24} s={0.9} />
			<Paper x={620} y={1420} r={5} s={0.5} />
			<Paper x={880} y={2080} r={-30} s={1.2} c="#c8c0b0" />
			<Debris x={420} y={1650} n={6} w={300} seed={11} c="#6a6a62" />
			<Debris x={900} y={1900} n={5} w={200} seed={31} c="#6a6a62" />
			{/* ceiling fluorescent lamps */}
			{[0.9, 0.6, 0.4, 0.27].map((k, i) => {
				const [lx, ly] = P(k, 540, -200);
				const on = i === 1 ? lampOn(t, i) * (1 - flick) + flick * lampOn(t * 2, 3) : lampOn(t * 0.3, i);
				return (
					<g key={i}>
						<line x1={lx - 40 * k} y1={ly - 60 * k} x2={lx - 40 * k} y2={ly} stroke="#2a2e2e" strokeWidth={3} />
						<line x1={lx + 40 * k} y1={ly - 60 * k} x2={lx + 40 * k} y2={ly} stroke="#2a2e2e" strokeWidth={3} />
						<rect x={lx - 70 * k} y={ly - 4 * k} width={140 * k} height={22 * k} fill="#5a5e5a" stroke={OL} strokeWidth={2} />
						<rect x={lx - 62 * k} y={ly + 8 * k} width={124 * k} height={9 * k} fill={on > 0.5 ? '#f2f8e8' : '#6a6e66'} />
						<g opacity={on}>
							<ellipse cx={lx} cy={ly + 12 * k} rx={120 * k} ry={24 * k} fill="#e8f0d8" opacity={0.25} />
							<path d={`M ${lx - 60 * k} ${ly + 14 * k} L ${lx - 300 * k} ${ly + 1000 * k} L ${lx + 300 * k} ${ly + 1000 * k} L ${lx + 60 * k} ${ly + 14 * k} Z`} fill="#e8f0d8" opacity={0.08} />
						</g>
						{i === 1 && (
							<g opacity={0.5 + 0.5 * Math.sin(t * 9)}>
								{[0, 1, 2].map((m) => {
									const a = t * 4 + m * 2.1;
									return <circle key={m} cx={lx + Math.cos(a) * 50 * k} cy={ly + 30 * k + Math.sin(a * 1.4) * 14 * k} r={3} fill="#c8c8b0" />;
								})}
							</g>
						)}
					</g>
				);
			})}
			{/* cobwebs in corners */}
			<Cobweb x={-160} y={40} s={1.3} />
			<Cobweb x={1240} y={40} s={1.3} flip />
			{far}
			{children}
		</g>
	);
};

/* ================= GURNEY ================= */
export const Gurney: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={0} rx={190} ry={18} fill="#000" opacity={0.35} />
		{/* legs + cross brace */}
		{[-130, 130].map((d) => (
			<g key={d}>
				<rect x={d - 7} y={-122} width={14} height={98} fill="#9a9ea4" stroke={OL} strokeWidth={3} />
				<line x1={d - 3} y1={-120} x2={d - 3} y2={-30} stroke="#c8ccd2" strokeWidth={2} />
				<rect x={d - 16} y={-34} width={32} height={10} fill="#6a6e74" stroke={OL} strokeWidth={2} />
				<circle cx={d} cy={-14} r={14} fill="#2a2a30" stroke={OL} strokeWidth={3} />
				<circle cx={d} cy={-14} r={5} fill="#7a7e84" />
			</g>
		))}
		<line x1={-128} y1={-60} x2={128} y2={-100} stroke="#8a8e94" strokeWidth={7} />
		<line x1={-128} y1={-100} x2={128} y2={-60} stroke="#8a8e94" strokeWidth={7} />
		<rect x={-150} y={-128} width={300} height={12} fill="#7a7e84" stroke={OL} strokeWidth={3} />
		{/* mattress */}
		<rect x={-150} y={-152} width={300} height={28} rx={8} fill="#c8ccc0" stroke={OL} strokeWidth={4} />
		<line x1={-140} y1={-138} x2={140} y2={-138} stroke="#a8aca0" strokeWidth={2} strokeDasharray="10 8" />
		<path d="M -40 -150 q 20 10 50 2" stroke="#8a7a5a" strokeWidth={10} fill="none" opacity={0.4} />
		{/* raised head part */}
		<path d="M -150 -150 L -118 -200 L -40 -200 L -60 -150 Z" fill="#c8ccc0" stroke={OL} strokeWidth={4} />
		<ellipse cx={-96} cy={-182} rx={34} ry={12} fill="#e0e0d6" stroke={OL} strokeWidth={3} />
		{/* crumpled sheet hanging */}
		<path d="M 20 -152 Q 70 -168 150 -150 L 156 -110 Q 140 -80 150 -60 Q 128 -70 116 -56 Q 104 -78 90 -64 L 96 -124 Q 50 -132 20 -152 Z" fill="#e2e2d8" stroke={OL} strokeWidth={3} />
		<path d="M 110 -140 q 10 30 4 60 M 132 -140 q 6 30 2 70" stroke="#a8aca0" strokeWidth={3} fill="none" />
		{/* straps with buckles */}
		{[-70, 60].map((d) => (
			<g key={d}>
				<rect x={d - 12} y={-156} width={24} height={44} fill="#5a3a24" stroke={OL} strokeWidth={3} />
				<rect x={d - 15} y={-140} width={30} height={14} fill="none" stroke="#c8b070" strokeWidth={4} />
				<line x1={d} y1={-140} x2={d} y2={-126} stroke="#c8b070" strokeWidth={3} />
				<path d={`M ${d + 8} -112 q 6 30 -4 50`} stroke="#5a3a24" strokeWidth={10} fill="none" />
			</g>
		))}
		{/* push handle */}
		<path d="M 150 -146 L 176 -146 L 176 -210" stroke="#9a9ea4" strokeWidth={9} fill="none" />
		<path d="M 150 -146 L 176 -146 L 176 -210" stroke={OL} strokeWidth={2} fill="none" />
		<path d="M -120 -160 q 60 40 120 0" stroke="#7a2a22" strokeWidth={8} fill="none" opacity={0.7} />
	</g>
);

/* ================= SHOWER ================= */
export const Shower: React.FC<{t: number; water: number; children?: React.ReactNode; glass?: React.ReactNode}> = ({t, water, children, glass}) => (
	<g>
		<defs>
			<linearGradient id="shWall" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#2a3636" />
				<stop offset="1" stopColor="#3e4e4c" />
			</linearGradient>
		</defs>
		<rect x={-400} y={0} width={1880} height={G} fill="url(#shWall)" />
		{/* tiles with alternating tones */}
		{Array.from({length: 32}).map((_, r) =>
			Array.from({length: 38}).map((_, c) =>
				rnd(r * 40 + c) > 0.86 ? <rect key={r + '-' + c} x={-400 + c * 50 + 2} y={r * 50 + 2} width={46} height={46} fill={rnd(r + c * 3) > 0.5 ? '#46585a' : '#2e3c3c'} /> : null,
			),
		)}
		{Array.from({length: 33}).map((_, i) => (
			<line key={i} x1={-400} y1={i * 50} x2={1480} y2={i * 50} stroke="#1e2828" strokeWidth={3} />
		))}
		{Array.from({length: 39}).map((_, i) => (
			<line key={'v' + i} x1={-400 + i * 50} y1={0} x2={-400 + i * 50} y2={G} stroke="#1e2828" strokeWidth={3} />
		))}
		{/* mold in the grout, lower corners */}
		{Array.from({length: 40}).map((_, i) => {
			const x = -400 + rnd(i + 200) * 1880;
			const y = G - rnd(i + 300) * rnd(i + 301) * 700;
			return <circle key={i} cx={x} cy={y} r={3 + rnd(i) * 8} fill="#1a2a14" opacity={0.6} />;
		})}
		<Stain x={140} y={600} w={120} h={500} c="#4a3420" o={0.35} />
		<Stain x={960} y={580} w={90} h={400} c="#4a3420" o={0.3} />
		{/* chipped tiles */}
		{[[-180, 900], [420, 300], [1200, 1100], [60, 1350]].map(([x, y], i) => (
			<path key={i} d={`M ${x} ${y} l 46 0 l 0 22 l -18 -4 l -10 24 l -18 -6 Z`} fill="#6a6e62" stroke={OL} strokeWidth={2} />
		))}
		{/* stall dividers (low walls) */}
		{[-120, 1300].map((x) => (
			<g key={x}>
				<rect x={x} y={500} width={40} height={1100} fill="#5a6a68" stroke={OL} strokeWidth={5} />
				<line x1={x + 8} y1={500} x2={x + 8} y2={1600} stroke="#7a8a88" strokeWidth={3} />
			</g>
		))}
		{/* pipes and rusty shower heads with valves */}
		<rect x={-400} y={290} width={1880} height={18} fill="#6a6e74" stroke={OL} strokeWidth={3} />
		{[300, 780].map((x, i) => (
			<g key={x}>
				<path d={`M ${x} 300 L ${x} 520 Q ${x} 560 ${x + 40} 560`} stroke={OL} strokeWidth={20} fill="none" />
				<path d={`M ${x} 300 L ${x} 520 Q ${x} 560 ${x + 40} 560`} stroke="#8a8e94" strokeWidth={12} fill="none" />
				<path d={`M ${x - 4} 340 q 4 40 2 80`} stroke="#7a3e1e" strokeWidth={5} fill="none" />
				<path d={`M ${x + 24} 554 L ${x + 100} 554 L ${x + 92} 586 L ${x + 30} 586 Z`} fill="#8a7a60" stroke={OL} strokeWidth={4} />
				<ellipse cx={x + 61} cy={586} rx={32} ry={7} fill="#6a5a40" />
				{[-20, -8, 4, 16].map((d) => (
					<circle key={d} cx={x + 61 + d} cy={586} r={2.5} fill="#2a2018" />
				))}
				<path d={`M ${x + 40} 560 q 8 20 4 40`} stroke="#7a3e1e" strokeWidth={5} fill="none" opacity={0.8} />
				{/* valves */}
				<g transform={`translate(${x} 900)`}>
					<rect x={-10} y={-200} width={20} height={200} fill="#7a7e84" stroke={OL} strokeWidth={3} />
					{[-40, 40].map((d) => (
						<g key={d} transform={`translate(${d} -60) rotate(${i === 0 && d < 0 ? water * 90 : 0})`}>
							<circle cx={0} cy={0} r={22} fill="none" stroke={d < 0 ? '#a43a2c' : '#2c5aa4'} strokeWidth={7} />
							<line x1={-22} y1={0} x2={22} y2={0} stroke={d < 0 ? '#a43a2c' : '#2c5aa4'} strokeWidth={6} />
							<circle cx={0} cy={0} r={6} fill="#8a8e94" />
						</g>
					))}
					<rect x={-40} y={-64} width={80} height={10} fill="#7a7e84" />
				</g>
				{/* water streams */}
				{water > 0 &&
					Array.from({length: 22}).map((_, k) => {
						const p = (t * 1.7 + rnd(k + i * 50)) % 1;
						const xx = x + 40 + (k % 7) * 6 + (k % 7 - 3) * p * 22;
						return <line key={k} x1={xx} y1={590 + p * 1000} x2={xx + (k % 7 - 3) * 1.5} y2={620 + p * 1000} stroke="#bfe0ec" strokeWidth={3 + (k % 2)} opacity={water * 0.75} />;
					})}
				{water > 0 && (
					<g opacity={water}>
						{[0, 1, 2, 3, 4].map((k) => {
							const p = (t * 2.2 + k / 5) % 1;
							return <ellipse key={k} cx={x + 60 + (k - 2) * 26 * p} cy={G - 6 - Math.sin(p * Math.PI) * 30} rx={4} ry={6} fill="#bfe0ec" opacity={1 - p} />;
						})}
					</g>
				)}
			</g>
		))}
		{/* bench, towel, soap */}
		<g>
			<rect x={-300} y={1440} width={300} height={26} rx={4} fill="#7a5a3a" stroke={OL} strokeWidth={4} />
			{[0, 1, 2].map((k) => (
				<line key={k} x1={-290} y1={1446 + k * 7} x2={-10} y2={1446 + k * 7} stroke="#5a3e26" strokeWidth={2} />
			))}
			{[-280, -30].map((x) => (
				<rect key={x} x={x} y={1466} width={16} height={134} fill="#5a4a3a" stroke={OL} strokeWidth={3} />
			))}
			<rect x={-150} y={1424} width={50} height={18} rx={8} fill="#e8d8a0" stroke={OL} strokeWidth={3} />
			<rect x={-60} y={1000} width={160} height={14} rx={6} fill="#8a8e94" stroke={OL} strokeWidth={3} />
			<path d="M -40 1012 L 80 1012 L 86 1180 Q 60 1196 20 1186 Q -10 1200 -46 1186 Z" fill="#c8b8a0" stroke={OL} strokeWidth={4} />
			{[1060, 1100, 1140].map((yy) => (
				<line key={yy} x1={-38} y1={yy} x2={78} y2={yy} stroke="#a8987e" strokeWidth={4} />
			))}
			<path d="M -20 1016 q 6 80 -4 160" stroke="#a8987e" strokeWidth={3} fill="none" />
			<rect x={140} y={1000} width={70} height={12} fill="#7a7e84" stroke={OL} strokeWidth={2} />
			<rect x={150} y={980} width={34} height={20} rx={6} fill="#d8c070" stroke={OL} strokeWidth={2} />
		</g>
		{children}
		{/* frosted glass partition */}
		<rect x={500} y={240} width={560} height={1360} fill="#7a9a9e" opacity={0.55} stroke="#d8e8ec" strokeWidth={10} />
		{glass && <g style={{filter: 'brightness(0.25) blur(10px)'}} opacity={0.9}>{glass}</g>}
		<rect x={500} y={240} width={560} height={1360} fill="#c8e0e4" opacity={0.08} />
		{/* glass frame details: hinges, handle, brackets */}
		<rect x={494} y={234} width={572} height={1372} fill="none" stroke="#8a9aa0" strokeWidth={6} />
		{[400, 1400].map((yy) => (
			<rect key={yy} x={486} y={yy} width={24} height={60} rx={4} fill="#9aa4aa" stroke={OL} strokeWidth={3} />
		))}
		<rect x={1030} y={880} width={14} height={140} rx={6} fill="#b8c0c6" stroke={OL} strokeWidth={3} />
		{/* diagonal sheen */}
		<path d="M 520 260 L 620 260 L 520 520 Z" fill="#ffffff" opacity={0.12} />
		<path d="M 900 260 L 940 260 L 640 1000 L 600 1000 Z" fill="#ffffff" opacity={0.07} />
		{water > 0 && <rect x={500} y={240} width={560} height={1360} fill="#e8f4f8" opacity={0.07 * water + 0.03 * Math.sin(t * 3)} />}
		{/* drops and streaks on glass */}
		{Array.from({length: 34}).map((_, i) => {
			const x = 520 + rnd(i + 500) * 520;
			const y0 = 280 + rnd(i + 600) * 1250;
			const run = water > 0 && i % 3 === 0 ? ((t * 0.3 + rnd(i)) % 1) * 200 * water : 0;
			return (
				<g key={i}>
					{run > 0 && <line x1={x} y1={y0} x2={x} y2={y0 + run} stroke="#e8f4f8" strokeWidth={3} opacity={0.35} />}
					<ellipse cx={x} cy={y0 + run} rx={4 + rnd(i) * 4} ry={6 + rnd(i) * 5} fill="#e8f4f8" opacity={0.45} />
					<circle cx={x - 1.5} cy={y0 + run - 2} r={1.6} fill="#ffffff" />
				</g>
			);
		})}
		{/* steam */}
		{water > 0 &&
			Array.from({length: 8}).map((_, i) => {
				const p = (t * 0.12 + i / 8) % 1;
				return <ellipse key={i} cx={200 + i * 120 + Math.sin(t + i) * 40} cy={1200 - p * 900} rx={140 + p * 120} ry={60 + p * 40} fill="#d8e8ec" opacity={0.12 * water * Math.sin(p * Math.PI)} />;
			})}
		{/* floor: tiles, drains, puddles */}
		<rect x={-400} y={G} width={1880} height={600} fill="#2a3434" />
		{Array.from({length: 20}).map((_, i) => (
			<line key={i} x1={-400 + i * 100} y1={G} x2={-400 + i * 100 - 150} y2={G + 600} stroke="#1e2828" strokeWidth={3} />
		))}
		{[G + 60, G + 160, G + 300].map((yy) => (
			<line key={yy} x1={-400} y1={yy} x2={1480} y2={yy} stroke="#1e2828" strokeWidth={3} />
		))}
		{[360, 840].map((x) => (
			<g key={x}>
				<ellipse cx={x} cy={G + 70} rx={36} ry={12} fill="#5a5e64" stroke={OL} strokeWidth={3} />
				{[-18, -6, 6, 18].map((d) => (
					<line key={d} x1={x + d} y1={G + 62} x2={x + d} y2={G + 78} stroke="#1a1c20" strokeWidth={3} />
				))}
				<path d={`M ${x - 30} ${G + 66} q 10 -10 24 -4`} stroke="#7a3e1e" strokeWidth={3} fill="none" />
			</g>
		))}
		<ellipse cx={540} cy={G + 30} rx={80 + 300 * water} ry={10 + 30 * water} fill="#7ab0c0" opacity={0.2 + 0.25 * water} />
		<ellipse cx={-150} cy={G + 120} rx={120} ry={16} fill="#5a8a98" opacity={0.3} />
		{water > 0 &&
			[0, 1, 2].map((i) => {
				const p = (t * 0.9 + i / 3) % 1;
				return <ellipse key={i} cx={360 + (i % 2) * 480} cy={G + 40} rx={20 + p * 120} ry={4 + p * 16} fill="none" stroke="#bfe0ec" strokeWidth={2} opacity={(1 - p) * 0.6 * water} />;
			})}
	</g>
);

/* ================= HALL ================= */
export const Hall: React.FC<{t: number; children?: React.ReactNode; dark?: number; pipe?: number; crack?: number}> = ({t, children, dark = 0.4, pipe = 0, crack = 0}) => {
	const clock = t * 6;
	return (
		<g>
			<defs>
				<linearGradient id="haWall" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1e2428" />
					<stop offset="1" stopColor="#30383e" />
				</linearGradient>
			</defs>
			<rect x={-400} y={0} width={1880} height={G} fill="url(#haWall)" />
			{/* plaster texture: peel patches, stains */}
			<Peel x={-200} y={300} s={0.8} seed={4} brick="#5a3a2e" />
			<Peel x={1260} y={640} s={0.9} seed={14} brick="#5a3a2e" />
			<Peel x={330} y={440} s={0.5} seed={24} brick="#5a3a2e" />
			{[[-60, 380, 120, 420], [700, 120, 80, 300], [1080, 250, 140, 500], [380, 600, 70, 250]].map(([x, y, w, h], i) => (
				<Stain key={i} x={x} y={y} w={w} h={h} c="#10141a" o={0.45} />
			))}
			{/* lower painted wainscot with peeling paint */}
			<rect x={-400} y={G - 600} width={1880} height={600} fill="#2e4a40" />
			<rect x={-400} y={G - 610} width={1880} height={14} fill="#1e3830" />
			{Array.from({length: 14}).map((_, i) => {
				const x = -380 + rnd(i + 70) * 1840;
				const y = G - 560 + rnd(i + 80) * 480;
				const w = 30 + rnd(i + 90) * 70;
				return <path key={i} d={`M ${x} ${y} q ${w / 2} ${-14} ${w} 0 q ${-w * 0.2} ${20} ${-w * 0.5} ${26} q ${-w * 0.3} ${-8} ${-w * 0.5} ${-26} Z`} fill="#5a5e58" stroke="#1a2a24" strokeWidth={2} />;
			})}
			{/* barred windows with moonlight beams */}
			{[60, 760].map((x) => (
				<g key={x}>
					<rect x={x - 16} y={504} width={292} height={392} fill="#232a30" stroke={OL} strokeWidth={6} />
					<rect x={x} y={520} width={260} height={360} fill="#1a2438" stroke={OL} strokeWidth={6} />
					<circle cx={x + 190} cy={590} r={34} fill="#c8c8b8" opacity={x < 400 ? 0.8 : 0} />
					<path d={`M ${x + 20} 540 L ${x + 100} 540 L ${x + 20} 640 Z`} fill="#4a5a78" opacity={0.5} />
					<line x1={x + 130} y1={520} x2={x + 130} y2={880} stroke="#232a30" strokeWidth={10} />
					<line x1={x} y1={700} x2={x + 260} y2={700} stroke="#232a30" strokeWidth={10} />
					{x > 400 && <path d={`M ${x + 140} 540 l 30 50 l -20 40 l 50 30 M ${x + 170} 590 l 50 -20`} stroke="#8a96a8" strokeWidth={3} fill="none" />}
					<Bars x={x} y={520} w={260} h={360} n={4} />
					<rect x={x - 24} y={880} width={308} height={20} fill="#3a4048" stroke={OL} strokeWidth={4} />
					<path d={`M ${x + 60} 880 L ${x - 120} ${G} L ${x + 420} ${G} L ${x + 200} 880 Z`} fill="#a8b8d8" opacity={0.08} />
					{[0, 1, 2, 3].map((k) => (
						<path key={k} d={`M ${x + 52 + k * 52} 880 L ${x - 60 + k * 120} ${G} L ${x - 50 + k * 120} ${G} L ${x + 56 + k * 52} 880 Z`} fill="#000" opacity={0.15} />
					))}
					{/* dust motes in beam */}
					{[0, 1, 2, 3, 4, 5].map((k) => {
						const p = (t * 0.05 + rnd(k + x) ) % 1;
						return <circle key={k} cx={x + 40 + rnd(k * 3 + x) * 240 + Math.sin(t + k) * 10} cy={900 + p * 600} r={2.5} fill="#c8d0e0" opacity={0.5} />;
					})}
				</g>
			))}
			{/* sign and wall clock */}
			<rect x={380} y={320} width={320} height={60} fill="#3a4048" stroke={OL} strokeWidth={4} />
			<text x={540} y={364} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#8a96a0">
				ОБЩИЙ ЗАЛ
			</text>
			<g transform="translate(540 480)">
				<circle cx={4} cy={6} r={58} fill="#000" opacity={0.3} />
				<circle cx={0} cy={0} r={56} fill="#d8d2c0" stroke={OL} strokeWidth={6} />
				<circle cx={0} cy={0} r={46} fill="none" stroke="#8a8478" strokeWidth={2} />
				{Array.from({length: 12}).map((_, i) => {
					const a = (i * Math.PI) / 6;
					return <line key={i} x1={Math.sin(a) * 40} y1={-Math.cos(a) * 40} x2={Math.sin(a) * 48} y2={-Math.cos(a) * 48} stroke="#2a2420" strokeWidth={i % 3 ? 2 : 4} />;
				})}
				<line x1={0} y1={0} x2={Math.sin(0.7) * 26} y2={-Math.cos(0.7) * 26} stroke="#2a2420" strokeWidth={6} strokeLinecap="round" />
				<line x1={0} y1={0} x2={Math.sin(clock * 0.1) * 40} y2={-Math.cos(clock * 0.1) * 40} stroke="#2a2420" strokeWidth={4} strokeLinecap="round" />
				<line x1={0} y1={0} x2={Math.sin(clock) * 42} y2={-Math.cos(clock) * 42} stroke="#a42a22" strokeWidth={2} />
				<circle cx={0} cy={0} r={5} fill="#2a2420" />
				<path d="M -30 -20 L 20 30" stroke="#8a9098" strokeWidth={2} opacity={0.6} />
			</g>
			{/* water pipe along the wall with valves and brackets */}
			<g>
				<rect x={-400} y={1000} width={1880} height={30} fill="#6a6e74" stroke={OL} strokeWidth={4} />
				<line x1={-400} y1={1008} x2={1480} y2={1008} stroke="#8a8e94" strokeWidth={4} />
				{[-260, 60, 420, 1000, 1320].map((x) => (
					<g key={x}>
						<rect x={x - 12} y={994} width={24} height={42} fill="#5a5e64" stroke={OL} strokeWidth={3} />
						<rect x={x - 6} y={1036} width={12} height={30} fill="#4a4e54" />
					</g>
				))}
				{[240, 1160].map((x) => (
					<g key={x}>
						<rect x={x - 8} y={960} width={16} height={40} fill="#6a6e74" stroke={OL} strokeWidth={3} />
						<circle cx={x} cy={954} r={20} fill="none" stroke="#a43a2c" strokeWidth={6} />
						<line x1={x - 20} y1={954} x2={x + 20} y2={954} stroke="#a43a2c" strokeWidth={5} />
					</g>
				))}
				<path d="M 600 1030 q 6 30 0 60" stroke="#7a3e1e" strokeWidth={5} fill="none" opacity={0.7} />
				{pipe > 0 && (
					<g>
						<rect x={720} y={994} width={90} height={42} fill="#2a3036" />
						<path d="M 716 994 l 8 10 l -6 8 l 8 10 l -8 12" stroke="#4a4e54" strokeWidth={4} fill="none" />
						<path d="M 814 994 l -8 10 l 6 8 l -8 10 l 8 12" stroke="#4a4e54" strokeWidth={4} fill="none" />
						{Array.from({length: 22}).map((_, k) => {
							const p = (t * 2 + k / 22) % 1;
							return <circle key={k} cx={765 + (k % 2 ? 1 : -1) * p * (120 + (k % 5) * 20)} cy={1016 - p * 80 + p * p * 400} r={5 + (k % 3) * 2} fill="#bfe0ec" opacity={(1 - p) * pipe} />;
						})}
						<ellipse cx={765} cy={G + 20} rx={260 * pipe} ry={30 * pipe} fill="#7ab0c0" opacity={0.35} />
					</g>
				)}
			</g>
			{/* furniture: TV on stand, overturned table, chairs */}
			<g transform="translate(640 1600) scale(0.85)">
				<ellipse cx={0} cy={0} rx={120} ry={14} fill="#000" opacity={0.35} />
				<rect x={-80} y={-200} width={160} height={20} fill="#4a3a2c" stroke={OL} strokeWidth={3} />
				{[-70, 60].map((d) => (
					<rect key={d} x={d} y={-180} width={10} height={180} fill="#3a2e24" stroke={OL} strokeWidth={2} />
				))}
				<rect x={-90} y={-360} width={180} height={160} rx={16} fill="#3a3630" stroke={OL} strokeWidth={5} />
				<rect x={-74} y={-344} width={120} height={120} rx={20} fill="#1a2420" stroke={OL} strokeWidth={3} />
				<rect x={-74} y={-344} width={120} height={120} rx={20} fill="#8ab0a0" opacity={0.15 + 0.1 * Math.abs(Math.sin(t * 13))} />
				{[0, 1, 2, 3, 4, 5].map((k) => (
					<line key={k} x1={-70} y1={-336 + ((k * 20 + t * 200) % 112)} x2={42} y2={-336 + ((k * 20 + t * 200) % 112)} stroke="#c8d8d0" strokeWidth={2} opacity={0.3} />
				))}
				<circle cx={66} cy={-320} r={7} fill="#6a6a62" />
				<circle cx={66} cy={-296} r={7} fill="#6a6a62" />
				<path d="M -20 -360 L -60 -420 M 20 -360 L 50 -430" stroke="#5a5e64" strokeWidth={4} />
			</g>
			{/* overturned table */}
			<g transform="translate(30 1600) scale(0.8)">
				<ellipse cx={20} cy={0} rx={190} ry={16} fill="#000" opacity={0.35} />
				<rect x={-160} y={-120} width={40} height={120} fill="#5a4030" stroke={OL} strokeWidth={4} transform="rotate(-8 -140 0)" />
				<path d="M -150 -20 L 180 -60 L 186 -20 L -146 18 Z" fill="#6a4a34" stroke={OL} strokeWidth={4} />
				{[[-100, -26], [120, -52]].map(([x, y], i) => (
					<rect key={i} x={x - 8} y={y - 110} width={16} height={110} fill="#4a3424" stroke={OL} strokeWidth={3} transform={`rotate(${i ? 6 : -4} ${x} ${y})`} />
				))}
			</g>
			{/* chairs */}
			{[[330, 1600, 1, 0], [790, 1600, -1, 14]].map(([x, y, f, r], i) => (
				<g key={i} transform={`translate(${x} ${y}) scale(${f as number} 1) rotate(${r})`}>
					<ellipse cx={0} cy={0} rx={60} ry={8} fill="#000" opacity={0.3} />
					<rect x={-40} y={-110} width={90} height={14} fill="#5a4636" stroke={OL} strokeWidth={3} />
					<rect x={34} y={-230} width={14} height={130} fill="#4a3828" stroke={OL} strokeWidth={3} />
					<rect x={-2} y={-224} width={50} height={60} fill="#5a4636" stroke={OL} strokeWidth={3} />
					{[-36, 36].map((d) => (
						<rect key={d} x={d} y={-96} width={10} height={96} fill="#4a3828" stroke={OL} strokeWidth={2} />
					))}
				</g>
			))}
			{/* chains with hooks */}
			{[160, 420, 680, 940].map((x, i) => {
				const sw = Math.sin(t * 1.8 + i) * 10;
				const len = [6, 5, 5, 6][i];
				return (
					<g key={x} transform={`rotate(${sw} ${x} 0)`}>
						{Array.from({length: len}).map((_, k) => (
							<g key={k}>
								<ellipse cx={x} cy={20 + k * 40} rx={k % 2 ? 6 : 14} ry={22} fill="none" stroke={OL} strokeWidth={10} />
								<ellipse cx={x} cy={20 + k * 40} rx={k % 2 ? 6 : 14} ry={22} fill="none" stroke="#7a7e86" strokeWidth={6} />
								<ellipse cx={x - 4} cy={12 + k * 40} rx={3} ry={6} fill="#a8acb4" opacity={0.6} />
							</g>
						))}
						<path d={`M ${x} ${len * 40} q 30 20 0 60 q -20 10 -20 -10`} stroke={OL} strokeWidth={13} fill="none" />
						<path d={`M ${x} ${len * 40} q 30 20 0 60 q -20 10 -20 -10`} stroke="#8a8e94" strokeWidth={8} fill="none" />
						<path d={`M ${x + 6} ${len * 40 + 30} q 4 10 0 20`} stroke="#7a3e1e" strokeWidth={4} fill="none" />
					</g>
				);
			})}
			{/* ceiling beam + cobwebs */}
			<rect x={-400} y={0} width={1880} height={24} fill="#141a1e" />
			<Cobweb x={-400} y={20} s={1.5} />
			<Cobweb x={1480} y={20} s={1.5} flip />
			<Cobweb x={60} y={504} s={0.6} />
			{/* crack in the wall */}
			{crack > 0 && (
				<g opacity={crack}>
					<circle cx={160} cy={1100} r={80} fill="#141414" opacity={0.5} />
					<path d="M 160 1100 l -40 -90 l 30 -60 l -50 -80 l 20 -60 M 160 1100 l 70 -70 l 20 -90 l 40 -40 M 160 1100 l 90 40 l 60 -30 l 50 20 M 160 1100 l -100 30 l -50 60 M 160 1100 l -20 110 l 30 60 M 120 1010 l -40 10" stroke="#0e0e0e" strokeWidth={9} fill="none" strokeLinejoin="round" />
					<path d="M 160 1100 l -40 -90 l 30 -60 M 160 1100 l 70 -70 M 160 1100 l 90 40" stroke="#6a7068" strokeWidth={3} fill="none" transform="translate(4 4)" opacity={0.6} />
					<Debris x={180} y={G - 10} n={10} w={260} seed={77} c="#4a5a50" />
				</g>
			)}
			{children}
			{/* floor: worn linoleum planks, debris, papers */}
			<rect x={-400} y={G} width={1880} height={600} fill="#4a5250" />
			<rect x={-400} y={G} width={1880} height={16} fill="#3a4240" />
			{Array.from({length: 12}).map((_, i) => (
				<line key={i} x1={-400 + i * 170} y1={G} x2={-400 + i * 170 - 200} y2={G + 600} stroke="#3a4240" strokeWidth={4} />
			))}
			{[G + 80, G + 200, G + 360].map((yy) => (
				<line key={yy} x1={-400} y1={yy} x2={1480} y2={yy} stroke="#3e4644" strokeWidth={3} />
			))}
			{[[100, G + 120, 160], [900, G + 260, 200], [500, G + 60, 90]].map(([x, y, w], i) => (
				<ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.18} fill="#2a302e" opacity={0.5} />
			))}
			<Paper x={40} y={G + 90} r={18} s={1.0} />
			<Paper x={720} y={G + 180} r={-10} s={1.1} c="#c8c0b0" />
			<Paper x={1050} y={G + 60} r={30} s={0.8} />
			<Debris x={600} y={G + 120} n={8} w={500} seed={51} c="#5a5e58" />
			<rect x={-400} y={0} width={1880} height={2200} fill="#000" opacity={dark} />
		</g>
	);
};

/* ================= DOOR ================= */
export const Door: React.FC<{t: number; fly: number}> = ({t, fly}) => {
	const dx = fly * 900;
	const dy = -Math.sin(fly * Math.PI) * 200 + fly * fly * 300;
	const bits = fly > 0 ? Array.from({length: 14}) : [];
	return (
		<g>
			{/* frame */}
			<rect x={862} y={984} width={296} height={616} fill="#2a2a30" stroke={OL} strokeWidth={6} />
			<rect x={880} y={1000} width={260} height={600} fill={fly > 0 ? '#e8e0b0' : '#0a0a0e'} opacity={fly > 0 ? 0.9 : 1} />
			{fly > 0 && (
				<g>
					<path d="M 880 1600 L 500 2100 L 1400 2100 L 1140 1600 Z" fill="#e8e0b0" opacity={0.2} />
					<path d="M 880 1000 L 300 1400 L 300 1600 L 880 1600 Z" fill="#e8e0b0" opacity={0.06} />
				</g>
			)}
			{/* torn hinge plates left on the frame */}
			{[1060, 1480].map((yy) => (
				<g key={yy}>
					<rect x={866} y={yy} width={18} height={50} fill="#6a6a72" stroke={OL} strokeWidth={3} />
					{fly > 0 && <path d={`M 884 ${yy + 6} l 14 6 l -8 10 l 12 8`} stroke="#8a8a92" strokeWidth={3} fill="none" />}
				</g>
			))}
			{/* flying screws, splinters, plaster dust */}
			{bits.map((_, i) => {
				const a = (rnd(i + 900) - 0.2) * Math.PI * 0.9 + Math.PI * 0.6;
				const sp = 300 + rnd(i + 950) * 700;
				const ft = Math.min(fly * 1.6, 1.2);
				const bx = 900 + (i % 2 ? 0 : 240) + Math.cos(a) * sp * ft;
				const by = 1040 + rnd(i + 970) * 520 - Math.sin(a) * sp * ft + 600 * ft * ft;
				const by2 = Math.min(by, G + 30);
				return i % 3 === 0 ? (
					<g key={i} transform={`translate(${bx} ${by2}) rotate(${fly * 900 + i * 40})`}>
						<rect x={-3} y={-12} width={6} height={24} fill="#a8a8b0" stroke={OL} strokeWidth={1.5} />
						<rect x={-7} y={-14} width={14} height={5} fill="#c8c8d0" />
					</g>
				) : i % 3 === 1 ? (
					<path key={i} d={`M ${bx} ${by2} l 26 -6 l -18 12 Z`} fill="#7a5a3a" stroke={OL} strokeWidth={2} transform={`rotate(${fly * 600 + i * 30} ${bx} ${by2})`} />
				) : (
					<circle key={i} cx={bx} cy={by2} r={20 + fly * 60} fill="#a8a294" opacity={Math.max(0, 0.35 - fly * 0.3)} />
				);
			})}
			<g transform={`translate(${-dx} ${dy}) rotate(${-fly * 120} 1010 1300)`}>
				{/* metal-lined heavy door */}
				<rect x={880} y={1000} width={260} height={600} fill="#4a3a2c" stroke={OL} strokeWidth={7} />
				<rect x={896} y={1016} width={228} height={568} fill="none" stroke="#6a6a72" strokeWidth={10} />
				{Array.from({length: 12}).map((_, i) => (
					<g key={i}>
						<circle cx={896} cy={1030 + i * 48} r={4} fill="#9a9aa2" />
						<circle cx={1124} cy={1030 + i * 48} r={4} fill="#9a9aa2" />
					</g>
				))}
				<rect x={896} y={1260} width={228} height={18} fill="#6a6a72" stroke={OL} strokeWidth={2} />
				<rect x={896} y={1440} width={228} height={18} fill="#6a6a72" stroke={OL} strokeWidth={2} />
				{[0, 1, 2, 3].map((k) => (
					<line key={k} x1={920} y1={1300 + k * 34} x2={1100} y2={1300 + k * 34} stroke="#3a2c20" strokeWidth={3} />
				))}
				{/* barred observation window */}
				<rect x={910} y={1040} width={200} height={140} fill="#1a1a22" stroke={OL} strokeWidth={5} />
				<rect x={920} y={1050} width={60} height={50} fill="#3a4258" opacity={0.5} />
				<Bars x={910} y={1040} w={200} h={140} n={3} />
				{/* number plate */}
				<rect x={970} y={1200} width={80} height={44} rx={4} fill="#c8c0a8" stroke={OL} strokeWidth={3} />
				<text x={1010} y={1234} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={32} fill="#2a2018">
					7
				</text>
				{/* hinges */}
				{[1060, 1480].map((yy) => (
					<rect key={yy} x={874} y={yy} width={26} height={50} fill="#7a7a82" stroke={OL} strokeWidth={3} />
				))}
				{/* lock and handle */}
				<rect x={1086} y={1300} width={36} height={80} rx={4} fill="#5a5a62" stroke={OL} strokeWidth={3} />
				<rect x={1080} y={1320} width={30} height={12} rx={4} fill="#9a9aa2" stroke={OL} strokeWidth={2} />
				<circle cx={1104} cy={1360} r={6} fill="#1a1a20" />
				{/* scratches and rust */}
				<path d="M 930 1500 l 60 -40 M 940 1520 l 70 -50 M 960 1530 l 50 -30" stroke="#2a1e14" strokeWidth={3} />
				<path d="M 1120 1180 q -6 40 0 80" stroke="#7a3e1e" strokeWidth={6} fill="none" opacity={0.7} />
				<Stain x={1010} y={1480} w={120} h={60} c="#2a1e14" o={0.4} />
			</g>
		</g>
	);
};
