import React from 'react';
import {AbsoluteFill} from 'remotion';

/* Places and props for the love series, in the reference look:
   flat pastel colours, one soft shade per surface, dark warm outline, simple shapes, lots of small details. */

const OL = '#2a1c18';
const LW = 6;
const W = 1080, Hh = 1920;

const Pg: React.FC<{pts: number[][]; fill: string; sw?: number; op?: number}> = ({pts, fill, sw = LW, op = 1}) => (
	<polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={OL} strokeWidth={sw} strokeLinejoin="round" opacity={op} />
);

/* ---------------- 1. Elevator, inside ---------------- */
export const ElevatorSet: React.FC<{light?: number; floor?: string}> = ({light = 1, floor = '5'}) => {
	const bx0 = 210, bx1 = 870, by0 = 330, by1 = 1480;
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			{/* ceiling */}
			<Pg pts={[[0, 0], [W, 0], [bx1, by0], [bx0, by0]]} fill="#ece6f2" />
			<Pg pts={[[300, 120], [780, 120], [730, 250], [350, 250]]} fill="#fff6d8" />
			{[0, 1, 2, 3].map((k) => <line key={k} x1={300 + k * 160} y1={120} x2={350 + k * 127} y2={250} stroke={OL} strokeWidth={3} opacity={0.4} />)}
			{/* side walls */}
			<Pg pts={[[0, 0], [bx0, by0], [bx0, by1], [0, Hh]]} fill="#c9c2da" />
			<Pg pts={[[W, 0], [bx1, by0], [bx1, by1], [W, Hh]]} fill="#bdb5d0" />
			{[0.33, 0.66].map((f) => <line key={f} x1={bx0 * f} y1={by0 * f} x2={bx0 * f} y2={Hh - (Hh - by1) * (1 - f) - (Hh - by1) * f + (Hh - by1) * (1 - f)} stroke={OL} strokeWidth={3} opacity={0.35} />)}
			{/* back wall: three brushed panels */}
			<rect x={bx0} y={by0} width={bx1 - bx0} height={by1 - by0} fill="#dcd6ea" stroke={OL} strokeWidth={LW} />
			{[0, 1, 2].map((k) => {
				const x0 = bx0 + k * (bx1 - bx0) / 3;
				return (
					<g key={k}>
						<rect x={x0 + 14} y={by0 + 14} width={(bx1 - bx0) / 3 - 28} height={by1 - by0 - 28} rx={8} fill="#e6e1f1" stroke={OL} strokeWidth={3} opacity={0.9} />
						{[0.2, 0.5, 0.8].map((f) => <line key={f} x1={x0 + 40 + f * 120} y1={by0 + 40} x2={x0 + 20 + f * 120} y2={by1 - 40} stroke="#fff" strokeWidth={6} opacity={0.5} />)}
					</g>
				);
			})}
			{/* floor indicator */}
			<rect x={470} y={360} width={140} height={86} rx={12} fill="#3a2e3a" stroke={OL} strokeWidth={LW} />
			<text x={560} y={428} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={64} fill="#ffb84a">{floor}</text>
			<path d="M 498 420 L 512 392 L 526 420 Z" fill="#ffb84a" />
			{/* handrail on the back wall */}
			<rect x={bx0 + 30} y={1070} width={bx1 - bx0 - 60} height={34} rx={17} fill="#f4f0f8" stroke={OL} strokeWidth={LW} />
			{[bx0 + 70, bx1 - 70].map((x) => <rect key={x} x={x - 10} y={1100} width={20} height={40} fill="#c8c0d8" stroke={OL} strokeWidth={4} />)}
			{/* side handrail, in perspective */}
			<Pg pts={[[30, 1180], [bx0 - 10, 1060], [bx0 - 10, 1084], [30, 1224]]} fill="#f4f0f8" />
			{/* capacity plate + scuffs */}
			<rect x={300} y={560} width={170} height={70} rx={6} fill="#f6efe0" stroke={OL} strokeWidth={4} />
			{[0, 1, 2].map((k) => <line key={k} x1={318} y1={582 + k * 16} x2={450 - k * 24} y2={582 + k * 16} stroke={OL} strokeWidth={4} opacity={0.5} />)}
			<path d="M 640 1300 q 40 -10 70 6 M 300 1380 q 30 -6 46 4" stroke="#a89cb8" strokeWidth={6} fill="none" strokeLinecap="round" />
			{/* button panel on the right wall */}
			<Pg pts={[[925, 700], [1010, 650], [1010, 1170], [925, 1150]]} fill="#e8e2ee" />
			{[0, 1, 2, 3, 4].map((r) => [0, 1].map((c) => {
				const cx = 948 + c * 38, cy = 760 + r * 70 - c * 14;
				const lit = r === 4 - Number(floor) + 4 && c === 0;
				return <ellipse key={`${r}${c}`} cx={cx} cy={cy} rx={14} ry={18} fill={lit ? '#ffd27a' : '#cfc6dc'} stroke={OL} strokeWidth={3} />;
			}))}
			<ellipse cx={967} cy={1110} rx={20} ry={24} fill="#f2c230" stroke={OL} strokeWidth={4} />
			<path d="M 960 1104 l 7 -8 l 7 8 z" fill={OL} />
			{[0, 1, 2, 3].map((k) => <line key={k} x1={940} y1={1040 + k * 12} x2={995} y2={1030 + k * 12} stroke={OL} strokeWidth={3} />)}
			{/* floor */}
			<Pg pts={[[bx0, by1], [bx1, by1], [W, Hh], [0, Hh]]} fill="#ab9fbc" />
			{[1, 2, 3, 4].map((k) => <line key={k} x1={bx0 + k * (bx1 - bx0) / 5} y1={by1} x2={k * W / 5} y2={Hh} stroke={OL} strokeWidth={3} opacity={0.35} />)}
			{[1600, 1760].map((y) => <line key={y} x1={(by1 - y) * bx0 / (by1 - Hh) * -1 + bx0} y1={y} x2={W - ((by1 - y) * bx0 / (by1 - Hh) * -1 + bx0)} y2={y} stroke={OL} strokeWidth={3} opacity={0.35} />)}
			{/* light level: 1 = on, 0 = blackout */}
			<rect x={0} y={0} width={W} height={Hh} fill="#120c1a" opacity={(1 - light) * 0.85} />
		</svg>
	);
};

/* ---------------- 2. Dorm corridor (one-point perspective) ---------------- */
export const CorridorSet: React.FC = () => {
	const vx = 540, vy = 860, k = 320;
	const P = (X: number, Y: number, z: number): [number, number] => [vx + (X * k) / z, vy + (Y * k) / z];
	const wall = '#f3dcc6', wall2 = '#dcb999', floorC = '#cdb497';
	const zN = 0.75, zF = 13;
	const quad = (a: [number, number], b: [number, number], c: [number, number], d: [number, number], fill: string, sw = LW) => <Pg pts={[a, b, c, d]} fill={fill} sw={sw} />;
	const door = (side: number, z0: number, num: string, color: string) => {
		const z1 = z0 + 1.1;
		const X = side * 3;
		const a = P(X, 2.6, z0), b = P(X, -0.4, z0), c = P(X, -0.4, z1), d = P(X, 2.6, z1);
		const h = P(X, 1.0, z0 + (side > 0 ? 0.95 : 0.15));
		const pl = P(X, -0.1, z0 + 0.45);
		return (
			<g key={`${side}${z0}`}>
				{quad(a, b, c, d, color)}
				<circle cx={h[0]} cy={h[1]} r={Math.max(6, 50 / z0)} fill="#f2c230" stroke={OL} strokeWidth={3} />
				<text x={pl[0]} y={pl[1]} fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={Math.min(46, Math.max(14, 110 / z0))} fill={OL} textAnchor="middle">{num}</text>
			</g>
		);
	};
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			<rect width={W} height={Hh} fill={wall} />
			{/* ceiling */}
			{quad(P(-3, -2.4, zN), P(3, -2.4, zN), P(3, -2.4, zF), P(-3, -2.4, zF), '#f8f0e6')}
			{[2, 4.5, 7, 10].map((z) => {
				const c = P(0, -2.4, z);
				return <ellipse key={z} cx={c[0]} cy={c[1] + 4} rx={300 / z} ry={60 / z} fill="#fff7dc" stroke={OL} strokeWidth={Math.max(2, 10 / z)} />;
			})}
			{/* walls with wainscot */}
			{[-1, 1].map((sd) => (
				<g key={sd}>
					{quad(P(sd * 3, -2.4, zN), P(sd * 3, 2.6, zN), P(sd * 3, 2.6, zF), P(sd * 3, -2.4, zF), sd < 0 ? wall : '#efd3bb')}
					{quad(P(sd * 3, 1.3, zN), P(sd * 3, 2.6, zN), P(sd * 3, 2.6, zF), P(sd * 3, 1.3, zF), wall2, 4)}
				</g>
			))}
			{/* floor: linoleum with a runner */}
			{quad(P(-3, 2.6, zN), P(3, 2.6, zN), P(3, 2.6, zF), P(-3, 2.6, zF), floorC)}
			{quad(P(-1.2, 2.6, zN), P(1.2, 2.6, zN), P(1.2, 2.6, zF), P(-1.2, 2.6, zF), '#c98f8a', 4)}
			{[1, 1.6, 2.4, 3.6, 5.5, 8.5].map((z) => <line key={z} x1={P(-1.2, 2.6, z)[0]} y1={P(0, 2.6, z)[1]} x2={P(1.2, 2.6, z)[0]} y2={P(0, 2.6, z)[1]} stroke="#b07874" strokeWidth={Math.max(2, 14 / z)} />)}
			{/* end wall with a window */}
			{quad(P(-3, -2.4, zF), P(3, -2.4, zF), P(3, 2.6, zF), P(-3, 2.6, zF), '#f6e2cc', 4)}
			{quad(P(-1.3, -1.6, zF), P(1.3, -1.6, zF), P(1.3, 0.9, zF), P(-1.3, 0.9, zF), '#a9d0ec', 4)}
			<line x1={vx} y1={P(0, -1.6, zF)[1]} x2={vx} y2={P(0, 0.9, zF)[1]} stroke={OL} strokeWidth={3} />
			{/* doors */}
			{door(-1, 4.2, '603', '#b98a6a')}
			{door(-1, 7.5, '605', '#b98a6a')}
			{door(1, 1.6, '602', '#b98a6a')}
			{door(1, 5.2, '604', '#b98a6a')}
			{door(1, 8.6, '606', '#b98a6a')}
			{/* elevator doors on the left, nearest */}
			{quad(P(-3, 2.6, 1.1), P(-3, -0.6, 1.1), P(-3, -0.6, 2.7), P(-3, 2.6, 2.7), '#cfc8dc')}
			<line x1={P(-3, 0, 1.9)[0]} y1={P(-3, -0.6, 1.9)[1]} x2={P(-3, 0, 1.9)[0]} y2={P(-3, 2.6, 1.9)[1]} stroke={OL} strokeWidth={5} />
			{quad(P(-3, -1.3, 1.7), P(-3, -0.85, 1.7), P(-3, -0.85, 2.1), P(-3, -1.3, 2.1), '#3a2e3a', 4)}
			<text x={P(-3, 0, 1.9)[0]} y={P(-3, -0.95, 1.9)[1]} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={44} fill="#ffb84a">6</text>
			{/* notice board on the right */}
			{quad(P(3, -1.3, 2.9), P(3, 0.3, 2.9), P(3, 0.3, 4.4), P(3, -1.3, 4.4), '#d9a873', 5)}
			{[[3.1, -1.1, '#fff6d8'], [3.6, -0.9, '#f6c6d8'], [3.25, -0.4, '#c9e2f4'], [3.85, -0.3, '#fff']].map(([z, y, c], i) => (
				quad(P(3, y as number, z as number), P(3, (y as number) + 0.5, z as number), P(3, (y as number) + 0.5, (z as number) + 0.4), P(3, y as number, (z as number) + 0.4), c as string, 3)
			))}
			{/* a plant at the end */}
			<ellipse cx={P(2.4, 2.6, 11)[0]} cy={P(2.4, 1.4, 11)[1]} rx={26} ry={34} fill="#8fbf8a" stroke={OL} strokeWidth={3} />
			<rect x={P(2.4, 2.6, 11)[0] - 14} y={P(2.4, 1.9, 11)[1]} width={28} height={24} fill="#c98f6a" stroke={OL} strokeWidth={3} />
		</svg>
	);
};

/* ---------------- 3. Auditorium (debates) ---------------- */
export const AuditoriumSet: React.FC = () => (
	<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
		<rect width={W} height={Hh} fill="#f1e2cf" />
		{/* back wall with the board */}
		<rect x={0} y={0} width={W} height={900} fill="#efd9bf" />
		{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <line key={k} x1={0} y1={110 * k} x2={W} y2={110 * k} stroke="#e2c6a6" strokeWidth={4} />)}
		<rect x={130} y={190} width={820} height={420} rx={14} fill="#4f7a64" stroke={OL} strokeWidth={LW + 4} />
		<rect x={150} y={208} width={780} height={384} rx={6} fill="#5c8a72" />
		<rect x={120} y={606} width={840} height={26} rx={6} fill="#c8a47e" stroke={OL} strokeWidth={LW} />
		<text x={540} y={340} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={96} fill="#f4f1e6" opacity={0.92}>ДЕБАТЫ</text>
		<text x={540} y={430} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={36} fill="#f4f1e6" opacity={0.85}>Тема: «Кто сильнее — логика или чувства?»</text>
		<path d="M 240 500 q 60 -30 120 0 M 720 520 l 80 -30 m -10 40 l 40 -40" stroke="#f4f1e6" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
		<rect x={250} y={612} width={44} height={14} rx={4} fill="#fff" stroke={OL} strokeWidth={3} />
		{/* clock + flags */}
		<circle cx={960} cy={110} r={56} fill="#fffaf0" stroke={OL} strokeWidth={LW} />
		<path d="M 960 110 L 960 74 M 960 110 L 986 122" stroke={OL} strokeWidth={6} strokeLinecap="round" />
		{[90, 170].map((x, i) => <path key={x} d={`M ${x} 40 L ${x} 150 M ${x} 46 L ${x + 60} 60 L ${x} 80`} stroke={OL} strokeWidth={5} fill={i ? '#f6c6d8' : '#c9e2f4'} strokeLinejoin="round" />)}
		{/* stage + podium with a mic */}
		<rect x={0} y={880} width={W} height={60} fill="#b98a62" stroke={OL} strokeWidth={LW} />
		<Pg pts={[[420, 700], [660, 700], [640, 890], [440, 890]]} fill="#c98f62" />
		<rect x={400} y={680} width={280} height={36} rx={6} fill="#d9a873" stroke={OL} strokeWidth={LW} />
		<path d="M 540 680 Q 548 620 590 600" stroke={OL} strokeWidth={8} fill="none" />
		<ellipse cx={596} cy={596} rx={16} ry={22} fill="#3a3a44" stroke={OL} strokeWidth={4} transform="rotate(40 596 596)" />
		<circle cx={540} cy={790} r={34} fill="#f2c230" stroke={OL} strokeWidth={5} />
		{/* tiered desks, nearest at the bottom */}
		{[0, 1, 2, 3].map((r) => {
			const y = 980 + r * 230 + r * r * 18;
			const inset = 120 - r * 40;
			const hgt = 60 + r * 18;
			return (
				<g key={r}>
					<rect x={-10} y={y + hgt} width={W + 20} height={170 + r * 20} fill={r % 2 ? '#e8d2b6' : '#e2c9a9'} />
					<rect x={inset} y={y} width={W - inset * 2} height={hgt} rx={10} fill="#c99a6c" stroke={OL} strokeWidth={LW} />
					<rect x={inset} y={y} width={W - inset * 2} height={hgt * 0.35} rx={8} fill="#dcae7c" stroke={OL} strokeWidth={4} />
					{Array.from({length: 4 + r}).map((_, k) => {
						const cx = inset + 80 + k * ((W - inset * 2 - 160) / (3 + r));
						return (
							<g key={k}>
								<rect x={cx - 40 - r * 6} y={y + hgt + 10} width={80 + r * 12} height={70 + r * 14} rx={12} fill="#a87a56" stroke={OL} strokeWidth={4} />
								{k % 2 === r % 2 && <rect x={cx - 30} y={y - 12} width={60 + r * 6} height={14} rx={3} fill={['#f6c6d8', '#c9e2f4', '#fff6d8'][k % 3]} stroke={OL} strokeWidth={3} />}
							</g>
						);
					})}
				</g>
			);
		})}
		{/* sunlight from the left */}
		<path d="M 0 300 L 420 1100 L 160 1100 L 0 600 Z" fill="#fff6d0" opacity={0.25} />
	</svg>
);

/* ---------------- 4. Dorm room, night ---------------- */
export const RoomSet: React.FC<{night?: boolean}> = ({night = true}) => (
	<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
		<rect width={W} height={1250} fill="#d9d6ee" />
		{Array.from({length: 12}).map((_, k) => <line key={k} x1={k * 96} y1={0} x2={k * 96} y2={1250} stroke="#cdc8e6" strokeWidth={8} />)}
		{/* window */}
		<rect x={330} y={220} width={420} height={460} rx={10} fill={night ? '#2d3a6a' : '#a9d0ec'} stroke={OL} strokeWidth={LW + 2} />
		{night && <circle cx={650} cy={320} r={44} fill="#fff2c4" stroke={OL} strokeWidth={4} />}
		{night && [[400, 300], [470, 260], [560, 350], [700, 430]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 10} L ${x + 3} ${y - 3} L ${x + 10} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 10} L ${x - 3} ${y + 3} L ${x - 10} ${y} L ${x - 3} ${y - 3} Z`} fill="#fff2c4" />)}
		{[[340, 560, 90, 120], [440, 520, 70, 160], [520, 580, 100, 100], [630, 540, 110, 140]].map(([x, y, w, h], i) => (
			<g key={i}>
				<rect x={x} y={y} width={w} height={h} fill="#1f2850" />
				{Array.from({length: 4}).map((_, k) => <rect key={k} x={x + 14 + (k % 2) * 34} y={y + 16 + Math.floor(k / 2) * 34} width={16} height={16} fill="#ffd27a" opacity={(i + k) % 3 ? 0.9 : 0.2} />)}
			</g>
		))}
		<line x1={540} y1={220} x2={540} y2={680} stroke={OL} strokeWidth={LW} />
		<line x1={330} y1={450} x2={750} y2={450} stroke={OL} strokeWidth={LW} />
		<rect x={300} y={676} width={480} height={30} rx={6} fill="#f4ece0" stroke={OL} strokeWidth={LW} />
		{/* curtains */}
		<rect x={270} y={180} width={540} height={24} rx={12} fill="#a87a56" stroke={OL} strokeWidth={LW} />
		{[-1, 1].map((sd) => (
			<path key={sd} d={sd < 0 ? 'M 280 200 L 380 200 Q 360 450 400 720 L 290 720 Q 270 450 280 200 Z' : 'M 800 200 L 700 200 Q 720 450 680 720 L 790 720 Q 810 450 800 200 Z'} fill="#f2b8c8" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		))}
		{/* posters + shelf */}
		<rect x={70} y={260} width={170} height={230} rx={6} fill="#fff6d8" stroke={OL} strokeWidth={LW} transform="rotate(-4 155 375)" />
		<circle cx={155} cy={360} r={50} fill="#f6c6d8" stroke={OL} strokeWidth={4} />
		<rect x={850} y={250} width={170} height={130} rx={6} fill="#c9e2f4" stroke={OL} strokeWidth={LW} transform="rotate(5 935 315)" />
		<rect x={830} y={560} width={220} height={20} fill="#b98a62" stroke={OL} strokeWidth={5} />
		{[['#e89a9a', 34], ['#9ac0e8', 28], ['#f2d36a', 40], ['#a8c89c', 30]].map(([c, w], i) => <rect key={i} x={846 + i * 46} y={560 - 90 + i * 6} width={w as number} height={90 - i * 6} fill={c as string} stroke={OL} strokeWidth={4} />)}
		{/* floor */}
		<rect x={0} y={1250} width={W} height={670} fill="#c9a27e" stroke={OL} strokeWidth={LW} />
		{[1330, 1440, 1580, 1750].map((y) => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#b48a66" strokeWidth={5} />)}
		<ellipse cx={540} cy={1560} rx={330} ry={90} fill="#f2c8d4" stroke={OL} strokeWidth={LW} />
		<ellipse cx={540} cy={1560} rx={250} ry={62} fill="none" stroke="#e4a8ba" strokeWidth={10} />
		{/* desk under the window */}
		<rect x={330} y={900} width={420} height={36} rx={6} fill="#d9a873" stroke={OL} strokeWidth={LW} />
		<rect x={350} y={936} width={30} height={330} fill="#c08e60" stroke={OL} strokeWidth={5} />
		<rect x={700} y={936} width={30} height={330} fill="#c08e60" stroke={OL} strokeWidth={5} />
		<path d="M 640 900 L 660 760 L 620 740" stroke={OL} strokeWidth={8} fill="none" strokeLinejoin="round" />
		<path d="M 580 760 L 660 730 L 650 790 Z" fill="#f2c230" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<rect x={400} y={860} width={120} height={40} rx={4} fill="#9ac0e8" stroke={OL} strokeWidth={4} />
		<rect x={410} y={830} width={100} height={30} rx={4} fill="#f6c6d8" stroke={OL} strokeWidth={4} />
		{/* two beds */}
		{[-1, 1].map((sd) => {
			const x0 = sd < 0 ? -40 : 700;
			return (
				<g key={sd}>
					<rect x={x0} y={1060} width={420} height={60} rx={10} fill="#a87a56" stroke={OL} strokeWidth={LW} />
					<rect x={x0 + 10} y={980} width={400} height={100} rx={30} fill={sd < 0 ? '#c9b6ea' : '#a9c6ea'} stroke={OL} strokeWidth={LW} />
					<rect x={sd < 0 ? x0 + 40 : x0 + 260} y={940} width={130} height={70} rx={30} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
					<rect x={sd < 0 ? x0 + 10 : x0 + 380} y={880} width={30} height={240} rx={8} fill="#b98a62" stroke={OL} strokeWidth={5} />
					{[0, 1, 2].map((k) => <path key={k} d={`M ${x0 + 60 + k * 110} 1010 q 30 20 60 0`} stroke={OL} strokeWidth={4} fill="none" opacity={0.4} />)}
				</g>
			);
		})}
		{night && <rect width={W} height={Hh} fill="#1a1440" opacity={0.25} />}
	</svg>
);

/* ---------------- 5. Props ---------------- */
const Phone: React.FC<{batt?: number}> = ({batt = 3}) => (
	<g>
		<rect x={-70} y={-140} width={140} height={280} rx={24} fill="#3a3440" stroke={OL} strokeWidth={LW} />
		<rect x={-58} y={-120} width={116} height={240} rx={14} fill="#c9e2f4" />
		<rect x={-20} y={-132} width={40} height={8} rx={4} fill="#1e1a22" />
		<rect x={-30} y={-40} width={60} height={30} rx={5} fill="none" stroke={OL} strokeWidth={5} />
		<rect x={30} y={-32} width={6} height={14} fill={OL} />
		<rect x={-26} y={-36} width={Math.max(4, 52 * batt / 100)} height={22} fill="#e85a4a" />
		<text x={0} y={30} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={40} fill="#e85a4a">{batt}%</text>
	</g>
);
const Notebook: React.FC = () => (
	<g>
		<rect x={-130} y={-100} width={260} height={200} rx={8} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
		<line x1={0} y1={-100} x2={0} y2={100} stroke={OL} strokeWidth={5} />
		{[-60, -30, 0, 30, 60].map((y) => <line key={y} x1={-120} y1={y} x2={120} y2={y} stroke="#9ac0e8" strokeWidth={3} />)}
		{/* tiny doodles of a girl's face on the margins */}
		{[[-80, -50], [70, 20], [-60, 50]].map(([x, y], i) => (
			<g key={i} transform={`translate(${x} ${y})`}>
				<circle r={20} fill="none" stroke={OL} strokeWidth={3} />
				<path d="M -20 -4 Q -22 -26 0 -26 Q 22 -26 20 -4 M -22 -6 L -24 20 M 22 -6 L 24 20" fill="none" stroke="#74589a" strokeWidth={4} />
				<path d="M -7 2 l 0 2 M 7 2 l 0 2 M -5 10 q 5 4 10 0" stroke={OL} strokeWidth={3} fill="none" />
			</g>
		))}
		<path d="M 30 -70 C 40 -84 56 -70 46 -60 L 38 -52 L 30 -60 C 20 -70 36 -84 30 -70" fill="#f08aa8" />
	</g>
);
const Marker: React.FC = () => (
	<g transform="rotate(-30)">
		<rect x={-120} y={-22} width={190} height={44} rx={12} fill="#7fd0a8" stroke={OL} strokeWidth={LW} />
		<rect x={50} y={-24} width={60} height={48} rx={10} fill="#4aa880" stroke={OL} strokeWidth={LW} />
		<path d="M -120 -14 L -150 -6 L -150 6 L -120 14 Z" fill="#4aa880" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<path d="M -100 -8 L 30 -8" stroke="#fff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
		<circle cx={-168} cy={0} r={14} fill="#bfffd8" opacity={0.6} />
	</g>
);
const Backpack: React.FC = () => (
	<g>
		<path d="M -40 -150 Q 0 -190 40 -150" stroke={OL} strokeWidth={14} fill="none" />
		<rect x={-110} y={-150} width={220} height={260} rx={50} fill="#9ac0e8" stroke={OL} strokeWidth={LW} />
		<rect x={-80} y={-10} width={160} height={100} rx={24} fill="#7fa8dc" stroke={OL} strokeWidth={LW} />
		<path d="M -80 20 L 80 20" stroke={OL} strokeWidth={4} />
		<rect x={-10} y={8} width={20} height={26} rx={4} fill="#f2c230" stroke={OL} strokeWidth={3} />
		<circle cx={60} cy={-90} r={22} fill="#f6c6d8" stroke={OL} strokeWidth={4} />
		<path d="M 52 -90 l 8 8 l 12 -14" stroke={OL} strokeWidth={4} fill="none" />
	</g>
);
const Cup: React.FC = () => (
	<g>
		<path d="M -30 -110 q -20 -30 0 -50 M 10 -110 q -20 -30 0 -50" stroke="#c8c0d0" strokeWidth={6} fill="none" strokeLinecap="round" />
		<path d="M -70 -90 L 70 -90 L 56 70 Q 0 86 -56 70 Z" fill="#fffaf2" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<path d="M 66 -50 Q 120 -50 112 0 Q 106 40 60 30" stroke={OL} strokeWidth={LW + 10} fill="none" />
		<path d="M 66 -50 Q 120 -50 112 0 Q 106 40 60 30" stroke="#fffaf2" strokeWidth={10} fill="none" />
		<path d="M -18 -10 C -18 -30 6 -30 0 -14 C -6 -30 18 -30 18 -10 L 0 10 Z" fill="#f08aa8" />
	</g>
);
const Books: React.FC = () => (
	<g>
		{[['#e89a9a', 0, 220], ['#f2d36a', -40, 200], ['#a8c89c', -80, 230], ['#c9b6ea', -120, 190]].map(([c, y, w], i) => (
			<g key={i} transform={`translate(${(i % 2) * 14} ${y})`}>
				<rect x={-(w as number) / 2} y={0} width={w as number} height={40} rx={6} fill={c as string} stroke={OL} strokeWidth={LW} />
				<rect x={-(w as number) / 2 + 10} y={8} width={(w as number) - 20} height={6} fill="#fffaf2" opacity={0.7} />
			</g>
		))}
	</g>
);
const Folder: React.FC = () => (
	<g transform="rotate(8)">
		<rect x={-120} y={-150} width={240} height={300} rx={10} fill="#e85a6a" stroke={OL} strokeWidth={LW} />
		<rect x={-100} y={-170} width={200} height={300} rx={6} fill="#fffaf2" stroke={OL} strokeWidth={5} transform="rotate(-6)" />
		<rect x={-120} y={-150} width={240} height={300} rx={10} fill="#e85a6a" stroke={OL} strokeWidth={LW} opacity={0.0} />
		<rect x={-90} y={-60} width={180} height={50} rx={6} fill="#fffaf2" stroke={OL} strokeWidth={4} />
		<text x={0} y={-24} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={34} fill={OL}>ДЕБАТЫ</text>
	</g>
);
const Keys: React.FC = () => (
	<g>
		<circle r={40} fill="none" stroke="#c8b070" strokeWidth={12} />
		<circle r={40} fill="none" stroke={OL} strokeWidth={3} />
		<g transform="rotate(40) translate(0 40)">
			<rect x={-12} y={0} width={24} height={120} rx={6} fill="#e0c878" stroke={OL} strokeWidth={4} />
			<path d="M 12 70 l 16 0 l 0 12 l -16 0 M 12 96 l 22 0 l 0 12 l -22 0" fill="#e0c878" stroke={OL} strokeWidth={3} />
		</g>
		<path d="M -30 30 C -60 40 -70 80 -40 90 C -10 96 -10 60 -30 30" fill="#f2b8c8" stroke={OL} strokeWidth={4} />
	</g>
);

export const PropsSet: React.FC = () => {
	const items: [string, React.ReactNode][] = [
		['телефон, 3%', <Phone key="p" />], ['тетрадь с рисунками', <Notebook key="n" />], ['светящийся маркер', <Marker key="m" />],
		['рюкзак', <Backpack key="b" />], ['кружка', <Cup key="c" />], ['учебники', <Books key="k" />],
		['папка «Дебаты»', <Folder key="f" />], ['ключи от комнаты', <Keys key="y" />],
	];
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			<rect width={W} height={Hh} fill="#f6ecf2" />
			{items.map(([label, node], i) => {
				const cx = 280 + (i % 2) * 520, cy = 260 + Math.floor(i / 2) * 440;
				return (
					<g key={i}>
						<circle cx={cx} cy={cy} r={190} fill="#fff" opacity={0.6} />
						<g transform={`translate(${cx} ${cy})`}>{node}</g>
						<text x={cx} y={cy + 230} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={40} fill="#4a3a40">{label}</text>
					</g>
				);
			})}
		</svg>
	);
};

export const AnimeSetsSheet: React.FC<{which: string}> = ({which}) => (
	<AbsoluteFill style={{background: '#fff'}}>
		{which === 'elevator' && <ElevatorSet />}
		{which === 'elevatorDark' && <ElevatorSet light={0.15} floor="5" />}
		{which === 'corridor' && <CorridorSet />}
		{which === 'auditorium' && <AuditoriumSet />}
		{which === 'room' && <RoomSet />}
		{which === 'props' && <PropsSet />}
	</AbsoluteFill>
);
