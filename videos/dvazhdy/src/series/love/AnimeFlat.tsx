import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PropsSet} from './AnimeSets';

/* Flat 2D places for the love series, like the reference: every wall faces the camera, no vanishing point,
   floor is a flat band, pastel fills with one soft shade, warm dark outline, many small details.
   Characters stand on y = FLOOR (feet). */

const OL = '#2a1c18';
const LW = 6;
const W = 1080, H = 1920;
export const FLOOR = 1600;
const F = 'Roboto Condensed, sans-serif';

const R: React.FC<{x: number; y: number; w: number; h: number; f: string; r?: number; sw?: number; op?: number; s?: string}> = ({x, y, w, h, f, r = 0, sw = LW, op = 1, s = OL}) => (
	<rect x={x} y={y} width={w} height={h} rx={r} fill={f} stroke={sw ? s : 'none'} strokeWidth={sw} opacity={op} />
);
const T: React.FC<{x: number; y: number; s: number; c?: string; a?: 'start' | 'middle' | 'end'; children: React.ReactNode; rot?: number}> = ({x, y, s, c = OL, a = 'middle', children, rot = 0}) => (
	<text x={x} y={y} fontFamily={F} fontWeight={700} fontSize={s} fill={c} textAnchor={a} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
);
const HEART = 'M 0 10 C -26 -10 -22 -30 -10 -30 C -4 -30 0 -24 0 -20 C 0 -24 4 -30 10 -30 C 22 -30 26 -10 0 10 Z';
const STAR = 'M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 23 L 0 12 L -17 23 L -11 4 L -26 -8 L -7 -8 Z';
const Screw: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g><circle cx={x} cy={y} r={6} fill="#c8c0d4" stroke={OL} strokeWidth={2.5} /><line x1={x - 3} y1={y - 3} x2={x + 3} y2={y + 3} stroke={OL} strokeWidth={2} /></g>
);
const Plant: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{[[-40, -120, -30], [0, -150, 0], [38, -118, 30], [-20, -90, -60], [24, -86, 60]].map(([dx, dy, r], i) => (
			<g key={i}>
				<ellipse cx={dx} cy={dy} rx={22} ry={46} transform={`rotate(${r} ${dx} ${dy})`} fill={i % 2 ? '#8cc49a' : '#a6d4a8'} stroke={OL} strokeWidth={4} />
				<line x1={dx} y1={dy + 30} x2={dx} y2={dy - 30} transform={`rotate(${r} ${dx} ${dy})`} stroke="#6aa47a" strokeWidth={3} />
			</g>
		))}
		<path d="M -46 -40 L 46 -40 L 36 30 L -36 30 Z" fill="#e8a888" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<rect x={-52} y={-52} width={104} height={18} rx={6} fill="#f0b898" stroke={OL} strokeWidth={5} />
	</g>
);

/* ================= 1. Elevator cabin, flat front view ================= */
export const FlatElevator: React.FC<{light?: number; floor?: string; doorsOpen?: number}> = ({light = 1, floor = '5'}) => {
	const xL = 70, xR = 1010, yT = 230, yB = FLOOR;
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
			<rect width={W} height={H} fill="#b9b0cc" />
			{/* ceiling */}
			<R x={0} y={0} w={W} h={yT} f="#e9e3f0" sw={0} />
			<R x={240} y={60} w={600} h={70} f="#fff4d2" r={14} />
			{[390, 540, 690].map((x) => <line key={x} x1={x} y1={64} x2={x} y2={126} stroke={OL} strokeWidth={3} opacity={0.3} />)}
			<path d="M 260 140 L 820 140" stroke="#fff4d2" strokeWidth={10} opacity={0.6} />
			{Array.from({length: 6}).map((_, i) => <line key={i} x1={880} y1={70 + i * 12} x2={980} y2={70 + i * 12} stroke={OL} strokeWidth={4} opacity={0.55} />)}
			<R x={870} y={60} w={120} h={76} f="none" r={6} sw={4} />
			<ellipse cx={150} cy={110} rx={36} ry={26} fill="#3a3440" stroke={OL} strokeWidth={4} />
			<circle cx={158} cy={112} r={7} fill="#e85a4a" />
			<line x1={0} y1={yT} x2={W} y2={yT} stroke={OL} strokeWidth={LW} />
			{/* back wall: three brushed panels */}
			<R x={xL} y={yT} w={xR - xL} h={yB - yT} f="#dcd6ea" />
			{[0, 1, 2].map((i) => {
				const pw = (xR - xL) / 3, x = xL + i * pw;
				return (
					<g key={i}>
						<R x={x + 14} y={yT + 14} w={pw - 28} h={yB - yT - 28} f="#e8e3f2" r={8} sw={3} />
						{[0.2, 0.45, 0.7].map((f) => <line key={f} x1={x + pw * f} y1={yT + 40} x2={x + pw * (f - 0.1)} y2={yB - 60} stroke="#fff" strokeWidth={8} opacity={0.45} />)}
						<Screw x={x + 32} y={yT + 32} /><Screw x={x + pw - 32} y={yT + 32} /><Screw x={x + 32} y={yB - 32} /><Screw x={x + pw - 32} y={yB - 32} />
					</g>
				);
			})}
			{/* floor display over the middle */}
			<R x={450} y={yT + 50} w={180} h={90} f="#3a2e3a" r={12} />
			<path d="M 478 120 l 16 -30 l 16 30 z" fill="#ffb84a" />
			<T x={572} y={yT + 120} s={64} c="#ffb84a">{floor}</T>
			{/* mirror on the left panel */}
			<R x={120} y={380} w={240} h={600} f="#dfeaf4" r={16} />
			<path d="M 150 420 L 230 420 L 150 560 Z" fill="#fff" opacity={0.6} />
			<path d="M 270 420 L 300 420 L 170 660 L 150 660 Z" fill="#fff" opacity={0.45} />
			<R x={110} y={370} w={260} h={620} f="none" r={20} sw={4} />
			{/* control panel on the right panel */}
			<R x={760} y={420} w={190} h={640} f="#eeeaf4" r={14} />
			<R x={782} y={446} w={146} h={74} f="#3a2e3a" r={8} sw={4} />
			<T x={855} y={502} s={50} c="#ffb84a">{floor}</T>
			{[0, 1, 2, 3, 4].map((r) => [0, 1].map((c) => {
				const n = 10 - r * 2 - c, cx = 815 + c * 80, cy = 570 + r * 72;
				const lit = n === 6;
				return (
					<g key={`${r}${c}`}>
						{lit && <circle cx={cx} cy={cy} r={34} fill="#ffd27a" opacity={0.5} />}
						<circle cx={cx} cy={cy} r={26} fill={lit ? '#ffd27a' : '#d9d2e4'} stroke={OL} strokeWidth={4} />
						<circle cx={cx} cy={cy} r={18} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />
						<T x={cx} y={cy + 9} s={26}>{n}</T>
					</g>
				);
			}))}
			<circle cx={815} cy={940} r={30} fill="#f2c230" stroke={OL} strokeWidth={5} />
			<path d="M 801 952 q 14 -40 28 0 z M 812 956 a 4 4 0 0 0 8 0" fill={OL} />
			<circle cx={895} cy={940} r={30} fill="#d9d2e4" stroke={OL} strokeWidth={5} />
			<path d="M 880 940 l 12 -12 l 0 24 z M 910 940 l -12 -12 l 0 24 z" fill={OL} />
			{[0, 1, 2, 3].map((i) => <line key={i} x1={800} y1={1000 + i * 12} x2={910} y2={1000 + i * 12} stroke={OL} strokeWidth={4} strokeLinecap="round" />)}
			<Screw x={776} y={436} /><Screw x={934} y={436} /><Screw x={776} y={1044} /><Screw x={934} y={1044} />
			{/* plate, flyer, a scratched heart, a sticker */}
			<R x={430} y={430} w={220} h={100} f="#f6efe0" r={6} sw={4} />
			<T x={540} y={472} s={28}>ЛИФТ · 400 кг</T>
			<T x={540} y={510} s={26}>5 человек</T>
			<g transform="rotate(5 520 640)">
				<R x={450} y={580} w={150} h={190} f="#fff6d8" r={4} sw={4} />
				<rect x={505} y={568} width={40} height={24} fill="#c9e2f4" opacity={0.85} />
				<T x={525} y={630} s={26}>ПОТЕРЯН</T>
				<T x={525} y={660} s={26}>КОТ</T>
				<circle cx={525} cy={712} r={32} fill="#f2c8a0" stroke={OL} strokeWidth={3} />
				<path d="M 500 694 l 6 -20 l 12 14 M 550 694 l -6 -20 l -12 14" fill="#f2c8a0" stroke={OL} strokeWidth={3} />
				<path d="M 513 712 l 0 3 M 537 712 l 0 3 M 520 726 q 5 4 10 0" stroke={OL} strokeWidth={3} fill="none" />
				{[0, 1, 2, 3].map((i) => <line key={i} x1={462 + i * 36} y1={770} x2={462 + i * 36} y2={750} stroke={OL} strokeWidth={2} strokeDasharray="4 4" />)}
			</g>
			<path d="M 640 860 c -20 -20 -2 -38 12 -22 c 14 -16 32 2 12 22 l -12 14 z" fill="none" stroke="#e86a8a" strokeWidth={4} />
			<T x={652} y={910} s={22} c="#b0a6c2">Д + ?</T>
			<circle cx={300} cy={1100} r={30} fill="#f6c6d8" stroke={OL} strokeWidth={3} />
			<path d={STAR} transform="translate(300 1100) scale(0.7)" fill="#fff6d8" />
			{/* handrail across the back wall */}
			{[150, 930].map((x) => <R key={x} x={x - 12} y={1180} w={24} h={60} f="#c8c0d8" sw={4} />)}
			<R x={100} y={1150} w={880} h={40} f="#f4f0f8" r={20} />
			<rect x={130} y={1158} width={820} height={8} rx={4} fill="#fff" />
			{/* kick plate */}
			<R x={xL} y={yB - 120} w={xR - xL} h={120} f="#cbc3da" sw={4} />
			{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={xL + 60 + i * 117} cy={yB - 60} r={5} fill="#a89ebc" stroke={OL} strokeWidth={2} />)}
			{/* side strips (door frame) */}
			<R x={0} y={yT} w={xL} h={yB - yT} f="#a59cb8" />
			<R x={xR} y={yT} w={W - xR} h={yB - yT} f="#a59cb8" />
			{[0, 1].map((i) => <line key={i} x1={i ? W - 30 : 30} y1={yT + 20} x2={i ? W - 30 : 30} y2={yB - 20} stroke="#fff" strokeWidth={5} opacity={0.35} />)}
			{/* floor: flat band, rubber ribs, mat, wrapper, scuffs */}
			<R x={0} y={yB} w={W} h={H - yB} f="#a99dbb" />
			{Array.from({length: 9}).map((_, i) => <line key={i} x1={0} y1={yB + 24 + i * 34} x2={W} y2={yB + 24 + i * 34} stroke={OL} strokeWidth={3} opacity={0.18} />)}
			<R x={250} y={yB + 50} w={580} h={140} f="#8e82a2" r={10} sw={5} />
			<R x={268} y={yB + 66} w={544} h={108} f="none" r={6} sw={3} s="#b8acc8" />
			<T x={540} y={yB + 136} s={34} c="#b8acc8">ДОБРО ПОЖАЛОВАТЬ</T>
			<g transform={`translate(150 ${yB + 140}) rotate(-18)`}>
				<rect x={-30} y={-13} width={60} height={26} rx={6} fill="#f6c6d8" stroke={OL} strokeWidth={3} />
				<path d="M -30 -13 l -10 -9 M -30 13 l -10 9 M 30 -13 l 10 -9 M 30 13 l 10 9" stroke={OL} strokeWidth={3} />
			</g>
			<path d={`M 880 ${yB + 110} q 30 -10 60 4`} stroke="#867a98" strokeWidth={7} fill="none" strokeLinecap="round" />
			<path d={`M 900 ${yB + 150} q 20 -6 40 2`} stroke="#867a98" strokeWidth={5} fill="none" strokeLinecap="round" />
			<rect width={W} height={H} fill="#120c1a" opacity={(1 - light) * 0.85} />
		</svg>
	);
};

/* ================= 2. Stair landing in her building, 6th floor ================= */
export const FlatLanding: React.FC = () => {
	const yB = FLOOR, dado = 1050;
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
			{/* ceiling + lamp */}
			<R x={0} y={0} w={W} h={150} f="#f4efe6" sw={0} />
			<line x1={0} y1={150} x2={W} y2={150} stroke={OL} strokeWidth={LW} />
			<line x1={540} y1={150} x2={540} y2={190} stroke={OL} strokeWidth={5} />
			<ellipse cx={540} cy={210} rx={70} ry={30} fill="#fff4d2" stroke={OL} strokeWidth={5} />
			<path d="M 380 236 L 700 236 L 900 700 L 180 700 Z" fill="#fff4d2" opacity={0.18} />
			<path d="M 520 150 q -20 30 4 60" stroke="#c8c0b8" strokeWidth={2} fill="none" opacity={0.7} />
			{/* walls: white top, soft mint paint below with a stripe */}
			<R x={0} y={150} w={W} h={dado - 150} f="#f6f1ea" sw={0} />
			<R x={0} y={dado} w={W} h={yB - dado} f="#a9d4c4" sw={0} />
			<R x={0} y={dado - 10} w={W} h={20} f="#8cbfae" sw={4} />
			{[[120, 380], [930, 420], [700, 1200], [80, 1300], [990, 1380]].map(([x, y], i) => (
				<path key={i} d={`M ${x} ${y} q 10 -6 18 2 q 8 8 -2 14`} stroke="#d8cfc4" strokeWidth={3} fill="none" />
			))}
			{/* small stairwell window with a cactus and a sticker */}
			<R x={110} y={190} w={260} h={190} f="#c9e2f4" r={6} />
			<rect x={124} y={204} width={232} height={162} fill="#dcecf8" />
			<path d="M 124 330 Q 200 290 260 320 Q 310 300 356 320 L 356 366 L 124 366 Z" fill="#bfe0cc" />
			<line x1={240} y1={204} x2={240} y2={366} stroke={OL} strokeWidth={6} />
			<path d="M 140 220 L 190 220 L 140 290 Z" fill="#fff" opacity={0.7} />
			<R x={100} y={378} w={280} h={18} f="#f6f1ea" r={4} sw={4} />
			<g transform="translate(320 378)"><R x={-16} y={-28} w={32} h={28} f="#e8a888" r={4} sw={4} /><R x={-9} y={-70} w={18} h={44} f="#8cc49a" r={9} sw={4} /><circle cx={0} cy={-72} r={5} fill="#f08aa8" /></g>
			{/* elevator: frame, steel doors, display, call button */}
			<R x={90} y={420} w={420} h={yB - 420} f="#c9c2d6" />
			<R x={120} y={450} w={360} h={70} f="#3a2e3a" r={8} sw={4} />
			<path d="M 280 505 l 14 -28 l 14 28 z" fill="#ffb84a" />
			<T x={340} y={506} s={52} c="#ffb84a">6</T>
			<R x={130} y={540} w={170} h={yB - 540} f="#dcd6ea" sw={5} />
			<R x={300} y={540} w={170} h={yB - 540} f="#d4cde4" sw={5} />
			{[0.25, 0.55].map((f) => <line key={f} x1={130 + 170 * f} y1={580} x2={130 + 170 * (f - 0.15)} y2={yB - 40} stroke="#fff" strokeWidth={8} opacity={0.5} />)}
			{[0.3, 0.6].map((f) => <line key={f} x1={300 + 170 * f} y1={580} x2={300 + 170 * (f - 0.15)} y2={yB - 40} stroke="#fff" strokeWidth={8} opacity={0.4} />)}
			<path d="M 160 1240 q 40 -30 80 -4" stroke="#8c80a0" strokeWidth={4} fill="none" />
			<T x={215} y={1300} s={30} c="#8c80a0" rot={-6}>Т.</T>
			<R x={530} y={900} w={64} h={140} f="#eeeaf4" r={10} sw={5} />
			<circle cx={562} cy={945} r={18} fill="#d9d2e4" stroke={OL} strokeWidth={4} />
			<path d="M 554 950 l 8 -12 l 8 12 z" fill={OL} />
			<circle cx={562} cy={995} r={18} fill="#ffd27a" stroke={OL} strokeWidth={4} />
			<path d="M 554 990 l 8 12 l 8 -12 z" fill={OL} />
			{/* notice board between elevator and door */}
			<R x={540} y={300} w={240} h={300} f="#d8b48c" r={8} />
			<R x={556} y={316} w={208} h={268} f="#e8c8a0" r={4} sw={3} />
			<g transform="rotate(-4 600 380)"><R x={566} y={330} w={100} h={120} f="#fffaf2" sw={3} /><circle cx={616} cy={336} r={7} fill="#e85a6a" stroke={OL} strokeWidth={2} />{[0, 1, 2, 3].map((i) => <line key={i} x1={578} y1={370 + i * 18} x2={654} y2={370 + i * 18} stroke="#9a8a80" strokeWidth={3} />)}</g>
			<g transform="rotate(5 710 400)"><R x={674} y={340} w={80} h={96} f="#c9e2f4" sw={3} /><circle cx={714} cy={346} r={7} fill="#f2c230" stroke={OL} strokeWidth={2} /><T x={714} y={400} s={20}>ВОДА</T><T x={714} y={424} s={16}>12:00</T></g>
			<g transform="rotate(3 640 520)"><R x={580} y={466} w={170} h={100} f="#f6c6d8" sw={3} /><circle cx={665} cy={472} r={7} fill="#7fd0a8" stroke={OL} strokeWidth={2} /><T x={665} y={512} s={22}>ВЫГУЛ СОБАК</T><T x={665} y={542} s={18}>НЕ ЗДЕСЬ!</T></g>
			{/* apartment door 24 */}
			<R x={650} y={680} w={330} h={yB - 680} f="#b88a6a" />
			<R x={672} y={702} w={286} h={yB - 702} f="#c99c78" sw={4} />
			<R x={700} y={740} w={230} h={330} f="#d4a884" r={8} sw={4} />
			<R x={700} y={1110} w={230} h={420} f="#d4a884" r={8} sw={4} />
			<circle cx={815} cy={800} r={12} fill="#3a2e2a" stroke="#e0c878" strokeWidth={5} />
			<R x={775} y={850} w={80} h={50} f="#e0c878" r={6} sw={4} />
			<T x={815} y={888} s={36}>24</T>
			<R x={712} y={1060} w={40} h={90} f="#e0c878" r={8} sw={4} />
			<R x={690} y={1060} w={80} h={22} f="#e0c878" r={10} sw={4} />
			<circle cx={732} cy={1120} r={7} fill={OL} />
			<R x={985} y={880} w={40} h={60} f="#f4efe6" r={6} sw={4} />
			<circle cx={1005} cy={910} r={10} fill="#e85a6a" stroke={OL} strokeWidth={3} />
			{/* little stickers on the door */}
			<path d={HEART} transform="translate(900 990) scale(0.6)" fill="#f08aa8" stroke={OL} strokeWidth={4} />
			{/* electric cabinet + meter, radiator under a small window */}
			<R x={850} y={170} w={160} h={190} f="#c8d4dc" r={6} />
			<R x={866} y={186} w={128} h={158} f="none" r={4} sw={3} />
			<circle cx={980} cy={265} r={8} fill={OL} />
			<path d="M 920 230 l -14 30 l 16 0 l -12 30" stroke="#f2c230" strokeWidth={6} fill="none" strokeLinejoin="round" />
			<line x1={40} y1={150} x2={40} y2={dado} stroke="#c8beb0" strokeWidth={10} />
			<line x1={40} y1={150} x2={40} y2={dado} stroke={OL} strokeWidth={2} opacity={0.5} />
			{/* floor: flat tiled band */}
			<R x={0} y={yB} w={W} h={H - yB} f="#e4c8a8" />
			{[0, 1, 2, 3].map((r) => Array.from({length: 9}).map((_, c) => (
				((r + c) % 2 === 0) && <rect key={`${r}${c}`} x={c * 120 + (r % 2) * 0} y={yB + r * 80} width={120} height={80} fill="#d6b694" />
			)))}
			{[1, 2, 3].map((r) => <line key={r} x1={0} y1={yB + r * 80} x2={W} y2={yB + r * 80} stroke={OL} strokeWidth={2} opacity={0.25} />)}
			{Array.from({length: 8}).map((_, c) => <line key={c} x1={(c + 1) * 120} y1={yB} x2={(c + 1) * 120} y2={H} stroke={OL} strokeWidth={2} opacity={0.25} />)}
			<path d="M 0 1650 L 1080 1650" stroke="#fff4d2" strokeWidth={60} opacity={0.18} />
			<R x={0} y={yB - 26} w={W} h={26} f="#7aa898" sw={4} />
			{/* door mat, shoes, umbrella, bag */}
			<R x={660} y={yB + 20} w={310} h={70} f="#b86a5a" r={10} />
			<T x={815} y={yB + 68} s={30} c="#e8b0a0">ПРИВЕТ</T>
			<g transform={`translate(600 ${yB - 4})`}>
				<path d="M 0 0 l 70 0 q 12 0 12 -12 l -10 -20 l -40 0 l -8 -18 l -24 0 z" fill="#f6c6d8" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				<path d="M 10 -2 l 66 0" stroke="#fff" strokeWidth={6} />
			</g>
			<g transform={`translate(1000 ${yB})`}>
				<path d="M 0 0 L 0 -200 Q 0 -230 -24 -230" stroke="#4a6a9a" strokeWidth={8} fill="none" strokeLinecap="round" />
				<path d="M -22 -40 L 0 -220 L 22 -40 Z" fill="#7fa8dc" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			</g>
			<Plant x={40} y={yB - 30} s={0.9} />
			<rect width={W} height={H} fill="url(#lv)" />
			<defs><radialGradient id="lv" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#2a1c18" stopOpacity={0.25} /></radialGradient></defs>
		</svg>
	);
};

/* ================= 3. School assembly hall, debate stage ================= */
export const FlatHall: React.FC = () => {
	const stageY = 1280;
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
			<R x={0} y={0} w={W} h={H} f="#f3e6dc" sw={0} />
			{/* back wall of the stage with wood panels */}
			<R x={0} y={180} w={W} h={stageY - 180} f="#e9d6c4" sw={0} />
			{Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 120 + 60} y1={200} x2={i * 120 + 60} y2={stageY} stroke="#d8c2ac" strokeWidth={4} />)}
			{/* spotlights on a bar */}
			<R x={0} y={0} w={W} h={180} f="#5a4a5c" sw={0} />
			<line x1={0} y1={90} x2={W} y2={90} stroke="#2a1c18" strokeWidth={10} />
			{[200, 440, 640, 880].map((x, i) => (
				<g key={x}>
					<path d={`M ${x - 26} 140 L ${x + 26} 140 L ${x + 160 * (i < 2 ? 1 : -1) + 120} ${stageY} L ${x + 160 * (i < 2 ? 1 : -1) - 120} ${stageY} Z`} fill="#fff4d2" opacity={0.13} />
					<R x={x - 28} y={90} w={56} h={60} f="#3a3440" r={10} sw={4} />
					<ellipse cx={x} cy={150} rx={24} ry={8} fill="#fff4d2" stroke={OL} strokeWidth={3} />
				</g>
			))}
			{/* banner + garland */}
			<path d="M 140 220 L 940 220 L 920 330 L 160 330 Z" fill="#e85a6a" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<T x={540} y={296} s={60} c="#fffaf2">ШКОЛЬНЫЕ ДЕБАТЫ</T>
			<path d="M 60 360 Q 300 430 540 380 Q 780 430 1020 360" stroke={OL} strokeWidth={3} fill="none" />
			{Array.from({length: 13}).map((_, i) => {
				const t = i / 12, x = 60 + t * 960, y = 360 + Math.sin(t * Math.PI * 2) ** 2 * 50;
				return <path key={i} d={`M ${x - 18} ${y} L ${x + 18} ${y} L ${x} ${y + 36} Z`} fill={['#f6c6d8', '#c9e2f4', '#fff2a8', '#bfe8cc'][i % 4]} stroke={OL} strokeWidth={3} strokeLinejoin="round" />;
			})}
			{/* screen with the topic */}
			<R x={250} y={470} w={580} h={330} f="#fffaf2" r={10} />
			<R x={270} y={490} w={540} h={290} f="#eaf2fa" r={6} sw={3} />
			<T x={540} y={560} s={40}>ТЕМА:</T>
			<T x={540} y={620} s={44} c="#b84a5a">«Нужна ли школьная</T>
			<T x={540} y={672} s={44} c="#b84a5a">форма?»</T>
			<R x={300} y={710} w={220} h={50} f="#c9b6ea" r={10} sw={3} />
			<T x={410} y={746} s={30}>9 «Б»  2</T>
			<R x={560} y={710} w={220} h={50} f="#9ac0e8" r={10} sw={3} />
			<T x={670} y={746} s={30}>9 «А»  3</T>
			<line x1={540} y1={800} x2={540} y2={830} stroke={OL} strokeWidth={4} />
			{/* clock + school crest */}
			<circle cx={960} cy={560} r={56} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
			{Array.from({length: 12}).map((_, i) => { const a = i * Math.PI / 6; return <line key={i} x1={960 + Math.sin(a) * 44} y1={560 - Math.cos(a) * 44} x2={960 + Math.sin(a) * 50} y2={560 - Math.cos(a) * 50} stroke={OL} strokeWidth={3} />; })}
			<path d="M 960 560 L 960 524 M 960 560 L 986 572" stroke={OL} strokeWidth={5} strokeLinecap="round" />
			<path d="M 80 500 L 180 500 L 180 600 Q 130 660 80 600 Z" fill="#9ac0e8" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<path d={STAR} transform="translate(130 560) scale(1.1)" fill="#fff2a8" stroke={OL} strokeWidth={3} />
			{/* curtains */}
			{[0, 1].map((side) => (
				<g key={side} transform={side ? `translate(${W} 0) scale(-1 1)` : undefined}>
					<path d="M 0 180 L 210 180 Q 170 600 230 900 Q 150 1000 170 1080 L 0 1280 Z" fill="#c84a62" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					{[40, 90, 140].map((x) => <path key={x} d={`M ${x} 190 Q ${x - 20} 600 ${x + 10} 1000`} stroke="#a83a52" strokeWidth={8} fill="none" />)}
					<path d="M 140 940 Q 200 920 230 900 Q 220 960 170 990" fill="#f2c230" stroke={OL} strokeWidth={4} />
				</g>
			))}
			<path d="M 0 180 L 1080 180 L 1080 230 Q 990 270 900 230 Q 810 270 720 230 Q 630 270 540 230 Q 450 270 360 230 Q 270 270 180 230 Q 90 270 0 230 Z" fill="#b03a52" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			{/* two team tables + podium */}
			{[[200, '9 «Б»', '#c9b6ea'], [880, '9 «А»', '#9ac0e8']].map(([x, l, c]) => (
				<g key={l as string} transform={`translate(${x} 0)`}>
					<R x={-150} y={1060} w={300} h={40} f="#d4a884" r={6} />
					<R x={-140} y={1100} w={280} h={180} f={c as string} />
					<T x={0} y={1210} s={46}>{l}</T>
					<path d="M -60 1060 L -60 1010 Q -60 990 -40 990" stroke={OL} strokeWidth={5} fill="none" />
					<ellipse cx={-34} cy={990} rx={14} ry={10} fill="#3a3440" stroke={OL} strokeWidth={3} />
					<path d="M 40 1060 L 44 1000 L 76 1000 L 80 1060 Z" fill="#c9e8f4" stroke={OL} strokeWidth={4} opacity={0.9} />
					<R x={-120} y={1040} w={80} h={20} f="#fffaf2" sw={3} />
				</g>
			))}
			<path d="M 450 960 L 630 960 L 610 1280 L 470 1280 Z" fill="#b88a6a" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<R x={430} y={940} w={220} h={30} f="#c99c78" r={6} />
			<circle cx={540} cy={1090} r={50} fill="#9ac0e8" stroke={OL} strokeWidth={5} />
			<path d={STAR} transform="translate(540 1090)" fill="#fff2a8" stroke={OL} strokeWidth={3} />
			<path d="M 540 940 L 540 880 Q 540 860 560 856" stroke={OL} strokeWidth={5} fill="none" />
			<ellipse cx={566} cy={854} rx={16} ry={11} fill="#3a3440" stroke={OL} strokeWidth={3} />
			{/* stage front */}
			<R x={-10} y={stageY} w={W + 20} h={40} f="#c99c78" />
			<R x={-10} y={stageY + 40} w={W + 20} h={140} f="#a87a5a" />
			{Array.from({length: 10}).map((_, i) => <line key={i} x1={i * 120} y1={stageY + 40} x2={i * 120} y2={stageY + 180} stroke={OL} strokeWidth={3} opacity={0.3} />)}
			{[300, 780].map((x) => <g key={x}><R x={x - 40} y={stageY + 70} w={80} h={60} f="#3a3440" r={8} sw={4} /><circle cx={x} cy={stageY + 100} r={18} fill="#5a5260" stroke={OL} strokeWidth={3} /></g>)}
			<Plant x={60} y={stageY - 10} s={0.8} />
			<Plant x={1020} y={stageY - 10} s={0.8} />
			{/* audience floor + chair backs in two rows */}
			<R x={0} y={stageY + 180} w={W} h={H - stageY - 180} f="#d9c0a8" sw={0} />
			{[0, 1].map((row) => Array.from({length: 7}).map((_, i) => {
				const x = -40 + i * 170 + row * 85, y = stageY + 260 + row * 140;
				return (
					<g key={`${row}${i}`}>
						<R x={x} y={y} w={140} h={120} f={row ? '#c84a62' : '#d65a72'} r={22} />
						<R x={x + 14} y={y + 14} w={112} h={20} f="#e88a9a" r={10} sw={0} />
						<R x={x + 10} y={y + 120} w={16} h={60} f="#5a4a5c" sw={3} />
						<R x={x + 114} y={y + 120} w={16} h={60} f="#5a4a5c" sw={3} />
						{row === 1 && i === 2 && <g><R x={x + 30} y={y + 50} w={80} h={40} f="#fffaf2" r={4} sw={3} /><T x={x + 70} y={y + 78} s={20}>ЗАНЯТО</T></g>}
					</g>
				);
			}))}
		</svg>
	);
};

/* ================= 4. Dasha's room, evening ================= */
export const FlatRoom: React.FC<{night?: boolean}> = ({night = true}) => {
	const yB = FLOOR;
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
			{/* wallpaper with tiny dots and a wood rail */}
			<R x={0} y={0} w={W} h={yB} f="#f3dce8" sw={0} />
			{Array.from({length: 14}).map((_, r) => Array.from({length: 10}).map((_, c) => (
				<circle key={`${r}${c}`} cx={c * 110 + (r % 2) * 55 + 30} cy={r * 80 + 40} r={6} fill="#e8c4d6" />
			)))}
			<R x={0} y={1120} w={W} h={yB - 1120} f="#e6c4d4" sw={0} />
			<R x={0} y={1106} w={W} h={22} f="#c99c78" sw={4} />
			{/* window with the night city */}
			<R x={330} y={180} w={420} h={520} f="#3a3a6a" r={8} />
			<rect x={344} y={194} width={392} height={492} fill="#4a4a82" />
			<circle cx={640} cy={290} r={46} fill="#fff4d2" />
			<circle cx={660} cy={276} r={40} fill="#4a4a82" />
			{[[380, 520, 70, 170], [460, 470, 60, 220], [530, 560, 90, 130], [630, 500, 60, 190], [690, 540, 46, 150]].map(([x, y, w, h], i) => (
				<g key={i}>
					<rect x={x} y={y} width={w} height={h} fill="#2e2e5a" />
					{Array.from({length: 6}).map((_, k) => <rect key={k} x={x + 10 + (k % 2) * (w / 2 - 4)} y={y + 16 + Math.floor(k / 2) * 34} width={12} height={16} fill={(i + k) % 3 ? '#ffd27a' : '#3e3e6a'} />)}
				</g>
			))}
			{[[400, 240], [500, 300], [560, 220], [720, 380], [380, 400]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#fff" />)}
			<line x1={540} y1={194} x2={540} y2={686} stroke={OL} strokeWidth={8} />
			<line x1={344} y1={440} x2={736} y2={440} stroke={OL} strokeWidth={8} />
			<R x={310} y={696} w={460} h={30} f="#fffaf2" r={6} />
			<Plant x={680} y={696} s={0.55} />
			<g transform="translate(400 696)"><rect x={-26} y={-60} width={52} height={60} rx={8} fill="#c9b6ea" stroke={OL} strokeWidth={4} /><path d="M -14 -60 Q 0 -100 14 -60" stroke={OL} strokeWidth={4} fill="#fff2a8" /></g>
			{/* curtains with tiebacks + string lights */}
			{[0, 1].map((s) => (
				<g key={s} transform={s ? `translate(${W} 0) scale(-1 1)` : undefined}>
					<path d="M 230 130 L 350 130 Q 330 420 380 540 Q 300 600 300 760 L 230 760 Z" fill="#c9b6ea" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M 260 140 Q 250 400 270 740 M 300 140 Q 300 400 320 560" stroke="#b09ad6" strokeWidth={6} fill="none" />
					<ellipse cx={360} cy={545} rx={26} ry={14} fill="#f2c230" stroke={OL} strokeWidth={4} />
				</g>
			))}
			<R x={210} y={110} w={660} h={24} f="#c99c78" r={12} />
			<path d="M 200 160 Q 540 260 880 160" stroke={OL} strokeWidth={3} fill="none" />
			{Array.from({length: 11}).map((_, i) => {
				const t = i / 10, x = 200 + t * 680, y = 160 + 4 * t * (1 - t) * 100;
				return <g key={i}><circle cx={x} cy={y + 14} r={16} fill="#fff4d2" opacity={0.45} /><ellipse cx={x} cy={y + 14} rx={8} ry={11} fill={['#fff2a8', '#f6c6d8', '#c9e2f4'][i % 3]} stroke={OL} strokeWidth={3} /></g>;
			})}
			{/* left wall: posters, photos on a string, shelf with books */}
			<g transform="rotate(-3 120 330)">
				<R x={30} y={210} w={180} h={240} f="#c9e2f4" r={4} />
				<circle cx={120} cy={300} r={50} fill="#fff2a8" stroke={OL} strokeWidth={4} />
				<path d={STAR} transform="translate(120 300) scale(1.2)" fill="#f2c230" stroke={OL} strokeWidth={3} />
				<T x={120} y={410} s={30}>МЕЧТАЙ</T>
				<circle cx={120} cy={222} r={7} fill="#e85a6a" stroke={OL} strokeWidth={2} />
			</g>
			<path d="M 20 540 Q 140 590 280 540" stroke={OL} strokeWidth={3} fill="none" />
			{[[60, 560, -8, '#f6c6d8'], [150, 580, 4, '#bfe8cc'], [235, 560, 10, '#fff2a8']].map(([x, y, r, c], i) => (
				<g key={i} transform={`rotate(${r} ${x} ${y})`}>
					<R x={(x as number) - 36} y={y as number} w={72} h={86} f="#fffaf2" sw={3} />
					<rect x={(x as number) - 28} y={(y as number) + 8} width={56} height={56} fill={c as string} />
					<path d={HEART} transform={`translate(${x} ${(y as number) + 42}) scale(0.5)`} fill="#f08aa8" />
					<rect x={(x as number) - 5} y={(y as number) - 10} width={10} height={20} rx={3} fill="#d8b48c" stroke={OL} strokeWidth={2} />
				</g>
			))}
			<R x={20} y={800} w={270} h={22} f="#c99c78" r={4} />
			{[[34, 40, 110, '#e89a9a'], [76, 34, 96, '#f2d36a'], [112, 44, 120, '#a8c89c'], [158, 36, 104, '#9ac0e8']].map(([x, w, h, c], i) => (
				<g key={i}><R x={x as number} y={800 - (h as number)} w={w as number} h={h as number} f={c as string} r={4} sw={4} /><line x1={(x as number) + 6} y1={800 - (h as number) + 16} x2={(x as number) + (w as number) - 6} y2={800 - (h as number) + 16} stroke="#fffaf2" strokeWidth={4} /></g>
			))}
			<g transform="rotate(-18 230 760)"><R x={206} y={692} w={36} h={108} f="#c9b6ea" r={4} sw={4} /></g>
			<circle cx={270} cy={776} r={22} fill="#f2c8a0" stroke={OL} strokeWidth={4} />
			{/* right wall: wall clock, mirror with stickers */}
			<circle cx={960} cy={300} r={60} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
			<circle cx={960} cy={300} r={48} fill="none" stroke="#f6c6d8" strokeWidth={6} />
			<path d="M 960 300 L 960 266 M 960 300 L 988 300" stroke={OL} strokeWidth={5} strokeLinecap="round" />
			<ellipse cx={960} cy={560} rx={90} ry={130} fill="#dfeaf4" stroke={OL} strokeWidth={LW} />
			<path d="M 910 490 L 950 470 L 900 560 Z" fill="#fff" opacity={0.6} />
			<path d={STAR} transform="translate(1020 450) scale(0.6) rotate(15)" fill="#fff2a8" stroke={OL} strokeWidth={4} />
			<path d={HEART} transform="translate(900 660) scale(0.55)" fill="#f08aa8" stroke={OL} strokeWidth={4} />
			{/* desk with lamp, laptop, mug, pencil cup; chair */}
			<R x={20} y={1180} w={460} h={34} f="#e8c8a0" r={6} />
			<R x={40} y={1214} w={180} h={yB - 1214} f="#dcb890" />
			{[0, 1, 2].map((i) => <g key={i}><R x={54} y={1232 + i * 120} w={152} h={104} f="#e8c8a0" r={6} sw={4} /><R x={110} y={1276 + i * 120} w={40} h={12} f="#c99c78" r={6} sw={3} /></g>)}
			<R x={440} y={1214} w={24} h={yB - 1214} f="#dcb890" />
			<path d="M 80 1180 L 120 1180 L 110 1080 L 170 980" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
			<path d="M 150 950 L 230 1000 L 200 1040 L 130 990 Z" fill="#f6c6d8" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 200 1040 L 260 1180 L 120 1180 Z" fill="#fff4d2" opacity={0.35} />
			<R x={70} y={1170} w={70} h={14} f="#c9b6ea" r={6} sw={4} />
			<path d="M 250 1180 L 390 1180 L 400 1186 L 240 1186 Z" fill="#c8c0d4" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<path d="M 262 1180 L 280 1080 L 400 1080 L 382 1180 Z" fill="#9a90ac" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 276 1170 L 290 1092 L 390 1092 L 376 1170 Z" fill="#c9e2f4" />
			<path d={HEART} transform="translate(334 1136) scale(0.45)" fill="#f08aa8" />
			<g transform="translate(430 1180)"><path d="M -20 -54 L 20 -54 L 16 0 L -16 0 Z" fill="#9ac0e8" stroke={OL} strokeWidth={4} /><line x1={-10} y1={-54} x2={-18} y2={-86} stroke="#f2c230" strokeWidth={6} /><line x1={4} y1={-54} x2={8} y2={-90} stroke="#e85a6a" strokeWidth={6} /><line x1={12} y1={-54} x2={24} y2={-80} stroke="#7fd0a8" strokeWidth={6} /></g>
			<g transform="translate(220 1180)"><path d="M -24 -44 L 24 -44 L 20 0 L -20 0 Z" fill="#fffaf2" stroke={OL} strokeWidth={4} /><path d="M 24 -34 q 18 0 14 16 q -4 10 -16 8" stroke={OL} strokeWidth={4} fill="none" /><path d="M -8 -60 q -8 -12 0 -22" stroke="#c8c0d0" strokeWidth={4} fill="none" /></g>
			<path d="M 260 1300 L 420 1300 L 430 1340 L 250 1340 Z" fill="#f6c6d8" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<R x={276} y={1170} w={140} h={130} f="#f6c6d8" r={24} />
			<R x={296} y={1190} w={100} h={14} f="#fff" r={7} sw={0} op={0.6} />
			<line x1={340} y1={1340} x2={340} y2={1520} stroke={OL} strokeWidth={10} />
			<path d="M 270 1540 L 410 1540 M 290 1520 L 390 1520" stroke={OL} strokeWidth={8} strokeLinecap="round" />
			{[270, 340, 410].map((x) => <circle key={x} cx={x} cy={1552} r={12} fill="#5a4a5c" stroke={OL} strokeWidth={3} />)}
			{/* bed on the right with a hearts quilt + teddy */}
			<R x={560} y={1060} w={40} h={yB - 1060} f="#e8c8a0" r={8} />
			<R x={560} y={1050} w={40} h={30} f="#d4a884" r={10} />
			<R x={600} y={1300} w={480} h={180} f="#fffaf2" r={10} />
			<R x={620} y={1240} w={160} h={90} f="#fff" r={30} />
			<path d="M 640 1260 q 60 20 120 0" stroke="#e0d8e8" strokeWidth={4} fill="none" />
			<path d="M 780 1280 L 1090 1280 L 1090 1500 L 760 1500 Q 740 1400 780 1280 Z" fill="#f6c6d8" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			{[[840, 1350], [940, 1330], [1030, 1370], [880, 1440], [990, 1450]].map(([x, y], i) => <path key={i} d={HEART} transform={`translate(${x} ${y}) scale(0.55)`} fill="#f08aa8" />)}
			<R x={600} y={1480} w={480} h={40} f="#e8c8a0" />
			<R x={606} y={1520} w={30} h={yB - 1520} f="#d4a884" sw={4} />
			<g transform="translate(700 1270)">
				<circle cx={-40} cy={-50} r={18} fill="#d8a878" stroke={OL} strokeWidth={4} />
				<circle cx={40} cy={-50} r={18} fill="#d8a878" stroke={OL} strokeWidth={4} />
				<circle cx={0} cy={-20} r={46} fill="#e0b888" stroke={OL} strokeWidth={5} />
				<ellipse cx={0} cy={-6} rx={18} ry={13} fill="#f2d8b8" stroke={OL} strokeWidth={3} />
				<circle cx={-16} cy={-30} r={5} fill={OL} /><circle cx={16} cy={-30} r={5} fill={OL} />
				<path d="M -5 -10 l 5 4 l 5 -4" stroke={OL} strokeWidth={3} fill="none" />
				<path d="M -14 24 L 14 24 L 0 36 Z" fill="#e85a6a" stroke={OL} strokeWidth={3} />
			</g>
			{/* nightstand-ish shelf in the corner with phone charging */}
			<line x1={760} y1={1180} x2={760} y2={1240} stroke={OL} strokeWidth={3} />
			{/* floor: horizontal planks, rug, slippers, open book, cable */}
			<R x={0} y={yB} w={W} h={H - yB} f="#d4a884" />
			{[1, 2, 3, 4].map((r) => <line key={r} x1={0} y1={yB + r * 64} x2={W} y2={yB + r * 64} stroke={OL} strokeWidth={3} opacity={0.3} />)}
			{[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => <line key={`${r}${c}`} x1={(c * 380 + r * 170) % 1080} y1={yB + r * 64} x2={(c * 380 + r * 170) % 1080} y2={yB + r * 64 + 64} stroke={OL} strokeWidth={3} opacity={0.3} />))}
			<ellipse cx={560} cy={yB + 150} rx={380} ry={110} fill="#c9b6ea" stroke={OL} strokeWidth={LW} />
			<ellipse cx={560} cy={yB + 150} rx={320} ry={84} fill="none" stroke="#e0d4f2" strokeWidth={6} strokeDasharray="20 14" />
			{[440, 520].map((x, i) => <g key={x} transform={`translate(${x} ${yB + 140}) rotate(${i ? 12 : -6})`}><ellipse rx={44} ry={20} fill="#f6c6d8" stroke={OL} strokeWidth={4} /><path d="M -20 -14 q 20 -16 40 0" stroke="#fff" strokeWidth={8} fill="none" /></g>)}
			<g transform={`translate(780 ${yB + 120}) rotate(-8)`}><path d="M -70 -10 Q -35 -24 0 -10 Q 35 -24 70 -10 L 70 30 Q 35 16 0 30 Q -35 16 -70 30 Z" fill="#fffaf2" stroke={OL} strokeWidth={4} strokeLinejoin="round" /><line x1={0} y1={-10} x2={0} y2={30} stroke={OL} strokeWidth={3} /></g>
			<path d={`M 120 ${yB + 30} q 60 60 160 20 q 80 -30 140 40`} stroke="#fffaf2" strokeWidth={6} fill="none" />
			<path d={`M 120 ${yB + 30} q 60 60 160 20 q 80 -30 140 40`} stroke={OL} strokeWidth={2} fill="none" opacity={0.5} />
			<R x={0} y={yB - 20} w={W} h={20} f="#c99c78" sw={4} />
			{night && <rect width={W} height={H} fill="#2a2060" opacity={0.18} />}
			{night && <path d="M 344 700 L 736 700 L 900 1600 L 200 1600 Z" fill="#c9e2ff" opacity={0.08} />}
		</svg>
	);
};

export const AnimeFlatSheet: React.FC<{which: string}> = ({which}) => (
	<AbsoluteFill style={{background: '#fff'}}>
		{which === 'elevator' && <FlatElevator />}
		{which === 'elevatorDark' && <FlatElevator light={0.15} />}
		{which === 'landing' && <FlatLanding />}
		{which === 'hall' && <FlatHall />}
		{which === 'room' && <FlatRoom />}
		{which === 'props' && <PropsSet />}
	</AbsoluteFill>
);
