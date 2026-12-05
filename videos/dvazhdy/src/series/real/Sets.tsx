import React from 'react';
import {hash} from '../../lib';
import {COND} from '../antarctica/Dusk';
import {LW, OL, Outfit} from '../antarctica/KidRig';

/* ------------------------------------------------------------------ */
/* outfits                                                             */
/* ------------------------------------------------------------------ */
export const GOSHA: Outfit = {kind: 'jacket', accent: '#2a2a30', accent2: '#f08a3a', top: '#5a6e46', topSh: '#46583a', pants: '#3a4050', pantsSh: '#2c3240', shoe: '#e8e0d8', shoeSh: '#b8b0a6', hair: '#5a4630', hairHi: '#7a6648'};
export const GOSHA_FIT: Outfit = {kind: 'jersey', accent: '#1c2a1c', accent2: '#f2c230', num: '1', top: '#7ac84a', topSh: '#5aa436', pants: '#22262e', pantsSh: '#181b22', shoe: '#f2f0ea', shoeSh: '#c8c4ba', hair: '#5a4630', hairHi: '#7a6648'};
export const TIMUR: Outfit = {kind: 'jacket', accent: '#f2f0ea', accent2: '#e0402e', top: '#22242a', topSh: '#16181c', pants: '#3a3e4a', pantsSh: '#2a2e38', shoe: '#f2f0ea', shoeSh: '#c8c4ba', hair: '#1e1612', hairHi: '#3a2e26'};
export const KID2: Outfit = {kind: 'jersey', accent: '#f2f0ea', accent2: '#2a5ab0', num: '9', top: '#c83a32', topSh: '#a42c26', pants: '#2e323c', pantsSh: '#22262e', shoe: '#2a2a30', shoeSh: '#1c1c22', hair: '#c89a5a', hairHi: '#e0b87a'};
export const KID3: Outfit = {kind: 'jacket', accent: '#e8a93a', accent2: '#f2f0ea', top: '#4a6a9a', topSh: '#3a5480', pants: '#2a2c34', pantsSh: '#1e2026', shoe: '#8a4a2c', shoeSh: '#6a3820', hair: '#2a1c14', hairHi: '#4a3a2e'};
export const MOM: Outfit = {kind: 'cardigan', accent: '#f4ece0', accent2: '#e8c070', top: '#b8586c', topSh: '#984658', pants: '#4a4f5c', pantsSh: '#3a3e49', shoe: '#e8a0a8', shoeSh: '#c8808a', hair: '#6a3e24', hairHi: '#8a5a3a'};
export const LIZA: Outfit = {kind: 'dress', accent: '#f6a8b8', accent2: '#fbf2e2', top: '#3a9a94', topSh: '#2c7c76', pants: '#3a4a6a', pantsSh: '#2c3a56', shoe: '#f6f0e6', shoeSh: '#d0c8bc', hair: '#c47a3a', hairHi: '#eaa868'};
export const PALYCH: Outfit = {kind: 'sweater', accent: '#e8e4da', top: '#ece8de', topSh: '#cfc9bc', pants: '#3a4a3a', pantsSh: '#2c382c', shoe: '#3a2e26', shoeSh: '#2a201a', hair: '#d8d4cc', hairHi: '#f2eee8'};

/* ------------------------------------------------------------------ */
/* small props                                                         */
/* ------------------------------------------------------------------ */
export const Ball: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 22, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<circle r={r} fill="#f6f3ec" stroke={OL} strokeWidth={4} />
		<path d={`M 0 ${-r * 0.36} L ${r * 0.34} ${-r * 0.1} L ${r * 0.21} ${r * 0.3} L ${-r * 0.21} ${r * 0.3} L ${-r * 0.34} ${-r * 0.1} Z`} fill="#2b1a10" />
		{[0, 72, 144, 216, 288].map((a) => (
			<g key={a} transform={`rotate(${a})`}>
				<line x1={0} y1={-r * 0.36} x2={0} y2={-r * 0.8} stroke={OL} strokeWidth={2.5} />
				<path d={`M ${-r * 0.2} ${-r * 0.98} L ${r * 0.2} ${-r * 0.98} L 0 ${-r * 0.8} Z`} fill="#2b1a10" />
			</g>
		))}
	</g>
);

export const Can: React.FC<{x: number; y: number; c?: string; rot?: number; s?: number}> = ({x, y, c = '#3aa0c9', rot = 0, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-14} y={-50} width={28} height={50} rx={5} fill={c} stroke={OL} strokeWidth={3.5} />
		<rect x={-14} y={-40} width={28} height={14} fill="#1c1c22" opacity={0.7} />
		<path d="M -6 -36 L 2 -32 L -2 -30 L 6 -26" stroke="#c6f04a" strokeWidth={3} fill="none" />
		<rect x={-11} y={-54} width={22} height={6} rx={2} fill="#c8c8cc" stroke={OL} strokeWidth={2.5} />
	</g>
);

export const PizzaBox: React.FC<{x: number; y: number; w?: number; rot?: number; open?: boolean}> = ({x, y, w = 150, rot = 0, open}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<rect x={-w / 2} y={-22} width={w} height={22} fill="#d8b884" stroke={OL} strokeWidth={3.5} />
		<rect x={-w / 2 + 14} y={-18} width={w - 28} height={4} fill="#c9473a" opacity={0.6} />
		{open && (
			<g>
				<path d={`M ${-w / 2} -22 L ${-w / 2 + 10} ${-22 - w * 0.6} L ${w / 2 + 10} ${-22 - w * 0.6} L ${w / 2} -22 Z`} fill="#e0c494" stroke={OL} strokeWidth={3.5} strokeLinejoin="round" />
				<ellipse cx={-10} cy={-30} rx={20} ry={6} fill="#e8a93a" stroke={OL} strokeWidth={2.5} />
			</g>
		)}
	</g>
);

export const Chips: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M -36 0 L -40 -80 Q 0 -90 40 -80 L 36 0 Q 0 6 -36 0 Z" fill="#e8b23a" stroke={OL} strokeWidth={3.5} strokeLinejoin="round" />
		<path d="M -40 -80 L -34 -92 L -24 -84 L -14 -94 L -4 -84 L 6 -94 L 16 -84 L 26 -94 L 34 -84 L 40 -80" fill="#e8b23a" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
		<ellipse cx={0} cy={-44} rx={20} ry={14} fill="#c9473a" stroke={OL} strokeWidth={2.5} />
		<text x={0} y={-38} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={14} fill="#fff">
			ЧИПСЫ
		</text>
	</g>
);

export const Sock: React.FC<{x: number; y: number; c: string; rot?: number}> = ({x, y, c, rot = 0}) => (
	<path transform={`translate(${x} ${y}) rotate(${rot})`} d="M -30 0 L -30 -40 L -6 -40 L -6 -12 Q 20 -14 26 -4 Q 28 4 18 4 Z" fill={c} stroke={OL} strokeWidth={3.5} strokeLinejoin="round" />
);

/** FIFA-ish game on a monitor: pitch, players, «ГОЛ!» flash. */
export const GameScreen: React.FC<{w: number; h: number; t: number; goal?: number}> = ({w, h, t, goal = 0}) => {
	const bx = w * (0.5 + 0.35 * Math.sin(t * 1.7));
	const by = h * (0.55 + 0.2 * Math.sin(t * 2.3 + 1));
	return (
		<g>
			<rect width={w} height={h} fill="#2a7a44" />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<rect key={i} x={(i * w) / 6} y={0} width={w / 12} height={h} fill="#2f8a4c" />
			))}
			<rect x={6} y={6} width={w - 12} height={h - 12} fill="none" stroke="#e8f4e8" strokeWidth={3} opacity={0.8} />
			<line x1={w / 2} y1={6} x2={w / 2} y2={h - 6} stroke="#e8f4e8" strokeWidth={3} opacity={0.8} />
			<circle cx={w / 2} cy={h / 2} r={h * 0.16} fill="none" stroke="#e8f4e8" strokeWidth={3} opacity={0.8} />
			<rect x={w - 34} y={h * 0.35} width={28} height={h * 0.3} fill="none" stroke="#e8f4e8" strokeWidth={3} opacity={0.8} />
			{Array.from({length: 8}).map((_, i) => {
				const px = w * (0.15 + 0.7 * hash(i * 3)) + Math.sin(t * 2 + i) * 10;
				const py = h * (0.15 + 0.7 * hash(i * 7 + 1)) + Math.cos(t * 1.6 + i) * 8;
				return <circle key={i} cx={px} cy={py} r={6} fill={i % 2 ? '#f2f2f2' : '#3a5aa0'} stroke="#111" strokeWidth={1.5} />;
			})}
			<circle cx={bx} cy={by} r={4} fill="#fff" />
			<rect x={8} y={8} width={92} height={22} rx={4} fill="#111" opacity={0.75} />
			<text x={54} y={25} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={16} fill="#fff">
				РМД 7:0
			</text>
			{goal > 0 && (
				<g opacity={goal}>
					<rect width={w} height={h} fill="#fbd75e" opacity={0.25 * goal} />
					<text x={w / 2} y={h / 2 + 22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={h * 0.32} fill="#fff" stroke={OL} strokeWidth={4} paintOrder="stroke" transform={`rotate(-6 ${w / 2} ${h / 2})`}>
						ГОЛ!
					</text>
				</g>
			)}
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* Gosha's room (cutaway). Floor RFY, ceiling RCEIL, x 0..1400         */
/* ------------------------------------------------------------------ */
export const RFY = 1500;
export const RCEIL = 760;
export const MON = {x: 1010, y: 1160, w: 250, h: 150};
export const RDOOR = {x0: 1240, x1: 1390, handleY: 1260};

export const GoshaRoom: React.FC<{t: number; goal?: number; door?: number; clean?: number; night?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, goal = 0, door = 0, clean = 0, night = 0, children, front}) => {
	const dirt = 1 - clean;
	return (
		<g>
			{/* floor (linoleum) going down to the bottom of any frame, then the slab */}
			<rect x={-300} y={RFY - 4} width={2000} height={260} fill="#6e5a44" />
			{Array.from({length: 10}).map((_, i) => (
				<line key={`fl${i}`} x1={-300} y1={RFY + 14 + i * i * 3.2} x2={1700} y2={RFY + 14 + i * i * 3.2} stroke="#5e4c3a" strokeWidth={3} />
			))}
			<ellipse cx={700} cy={RFY + 120} rx={260} ry={40} fill="#4e3e30" opacity={0.35 * dirt} />
			<rect x={-300} y={RFY + 250} width={2000} height={70} fill="#4a4038" stroke={OL} strokeWidth={LW} />
			<rect x={-300} y={RFY + 320} width={2000} height={900} fill="#2a2420" />
			{/* slab above the ceiling + the flat upstairs in the dark */}
			<rect x={-300} y={RCEIL - 900} width={2000} height={860} fill="#2a2420" />
			<rect x={-300} y={RCEIL - 110} width={2000} height={70} fill="#4a4038" stroke={OL} strokeWidth={LW} />
			{/* walls */}
			<rect x={-300} y={RCEIL} width={2000} height={RFY - RCEIL} fill="#55666a" />
			{Array.from({length: 40}).map((_, i) => (
				<line key={i} x1={-300 + i * 50} y1={RCEIL} x2={-300 + i * 50} y2={RFY - 40} stroke="#4c5c60" strokeWidth={14} />
			))}
			{/* peeling wallpaper + stains */}
			<path d="M 560 780 L 640 780 L 610 860 L 590 820 Z" fill="#c8bfa8" stroke={OL} strokeWidth={3} opacity={0.9} />
			<ellipse cx={470} cy={1340} rx={60} ry={30} fill="#3c4a4c" opacity={0.6 * dirt} />
			<rect x={-300} y={RFY - 40} width={2000} height={40} fill="#3a3430" stroke={OL} strokeWidth={4} />
			{/* ceiling + dead lamp */}
			<rect x={-300} y={RCEIL - 40} width={2000} height={40} fill="#3a2e28" stroke={OL} strokeWidth={LW} />
			<line x1={660} y1={RCEIL} x2={660} y2={RCEIL + 60} stroke={OL} strokeWidth={4} />
			<path d="M 620 840 L 700 840 L 680 812 L 640 812 Z" fill="#8a7a6a" stroke={OL} strokeWidth={4} />
			{/* window with closed blinds */}
			<rect x={120} y={860} width={290} height={320} fill="#2e2a2a" stroke={OL} strokeWidth={LW} />
			{Array.from({length: 13}).map((_, i) => (
				<rect key={i} x={128} y={868 + i * 24} width={274} height={18} fill={i === 6 ? '#e8d8a8' : '#bba98a'} stroke={OL} strokeWidth={2} transform={i === 6 ? `rotate(-3 265 ${868 + i * 24})` : undefined} />
			))}
			<rect x={108} y={1176} width={314} height={20} fill="#d8d0c0" stroke={OL} strokeWidth={4} />
			{/* posters */}
			<g transform="rotate(-4 520 960)">
				<rect x={450} y={880} width={150} height={200} fill="#f2ead8" stroke={OL} strokeWidth={4} />
				<rect x={460} y={890} width={130} height={140} fill="#3a5aa0" />
				<text x={525} y={990} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={90} fill="#fff">
					10
				</text>
				<text x={525} y={1066} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={26} fill="#2a1d16">
					ЛЕГЕНДА
				</text>
			</g>
			<g transform="rotate(3 830 900)">
				<rect x={760} y={840} width={180} height={120} fill="#1c1c22" stroke={OL} strokeWidth={4} />
				<text x={850} y={895} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#fbd75e">
					PRO GAMER
				</text>
				<text x={850} y={935} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={22} fill="#ff6a5a">
					4000 ЧАСОВ
				</text>
			</g>
			{/* shelf with game boxes */}
			<rect x={980} y={930} width={220} height={14} fill="#8a5a36" stroke={OL} strokeWidth={4} />
			{['#2a7a44', '#3a5aa0', '#2a7a44', '#c9473a', '#2a7a44'].map((c, i) => (
				<rect key={i} x={992 + i * 40} y={870} width={30} height={60} fill={c} stroke={OL} strokeWidth={3} />
			))}
			{/* bed (left), unmade */}
			<rect x={30} y={RFY - 240} width={30} height={230} rx={8} fill="#6a4a32" stroke={OL} strokeWidth={LW} />
			<rect x={56} y={RFY - 140} width={380} height={60} rx={12} fill="#8a8070" stroke={OL} strokeWidth={LW} />
			<path d="M 70 1356 Q 160 1300 250 1340 Q 330 1296 430 1350 L 430 1370 L 70 1370 Z" fill="#6a7a9a" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<path d="M 120 1340 Q 170 1320 210 1344 M 280 1330 Q 330 1316 370 1342" fill="none" stroke="#56647e" strokeWidth={5} />
			<rect x={70} y={1300} width={100} height={46} rx={20} fill="#d8d0c0" stroke={OL} strokeWidth={4} transform="rotate(-8 120 1320)" />
			<rect x={70} y={RFY - 80} width={20} height={70} fill="#6a4a32" stroke={OL} strokeWidth={4} />
			<rect x={410} y={RFY - 80} width={20} height={70} fill="#6a4a32" stroke={OL} strokeWidth={4} />
			{/* clothes heap on bed end */}
			<path d="M 330 1340 Q 360 1290 410 1300 Q 450 1310 440 1350 Z" fill="#9a4a3a" stroke={OL} strokeWidth={4} />
			<path d="M 360 1330 Q 390 1300 420 1318" fill="none" stroke="#3a5aa0" strokeWidth={14} strokeLinecap="round" />
			{/* desk (right) */}
			<rect x={840} y={1270} width={440} height={26} fill="#7a5236" stroke={OL} strokeWidth={LW} />
			<rect x={860} y={1296} width={26} height={194} fill="#6a4630" stroke={OL} strokeWidth={4} />
			<rect x={1230} y={1296} width={26} height={194} fill="#6a4630" stroke={OL} strokeWidth={4} />
			{/* monitor */}
			<rect x={MON.x - MON.w / 2 - 14} y={MON.y - MON.h / 2 - 14} width={MON.w + 28} height={MON.h + 28} rx={10} fill="#1c1c22" stroke={OL} strokeWidth={LW} />
			<g transform={`translate(${MON.x - MON.w / 2} ${MON.y - MON.h / 2})`}>
				<GameScreen w={MON.w} h={MON.h} t={t} goal={goal} />
			</g>
			<rect x={MON.x - 16} y={MON.y + MON.h / 2 + 14} width={32} height={40} fill="#2a2a30" stroke={OL} strokeWidth={4} />
			<rect x={MON.x - 60} y={1258} width={120} height={14} rx={4} fill="#2a2a30" stroke={OL} strokeWidth={4} />
			{/* RGB keyboard + mouse */}
			<rect x={900} y={1252} width={150} height={20} rx={5} fill="#1c1c22" stroke={OL} strokeWidth={3} />
			{Array.from({length: 7}).map((_, i) => (
				<rect key={i} x={906 + i * 20} y={1256} width={14} height={8} fill={['#ff4a6a', '#ffb84a', '#fff04a', '#4aff8a', '#4ad8ff', '#6a6aff', '#d84aff'][(i + Math.floor(t * 6)) % 7]} opacity={0.9} />
			))}
			<ellipse cx={1100} cy={1262} rx={14} ry={9} fill="#1c1c22" stroke={OL} strokeWidth={3} />
			{/* cans on the desk */}
			{dirt > 0.5 &&
				[1150, 1180, 1214, 1240].map((cx, i) => <Can key={i} x={cx} y={1270} c={['#3aa0c9', '#c9473a', '#3aa0c9', '#2a2a30'][i]} rot={i === 2 ? 8 : 0} s={0.9} />)}
			{/* plate with crumbs */}
			<ellipse cx={1200} cy={1266} rx={0} ry={0} />
			{/* door (right) */}
			<rect x={RDOOR.x0 - 14} y={RFY - 470} width={RDOOR.x1 - RDOOR.x0 + 28} height={470} fill="#4a3a2e" stroke={OL} strokeWidth={LW} />
			<rect x={RDOOR.x0} y={RFY - 456} width={RDOOR.x1 - RDOOR.x0} height={456} fill="#c8b48a" />
			{door < 1 && (
				<g>
					<path
						d={`M ${RDOOR.x1} ${RFY - 456} L ${RDOOR.x1 - (RDOOR.x1 - RDOOR.x0) * (1 - door)} ${RFY - 456 - door * 16} L ${RDOOR.x1 - (RDOOR.x1 - RDOOR.x0) * (1 - door)} ${RFY + door * 10} L ${RDOOR.x1} ${RFY}`}
						fill="#a8845a"
						stroke={OL}
						strokeWidth={LW}
						strokeLinejoin="round"
					/>
					<circle cx={RDOOR.x1 - (RDOOR.x1 - RDOOR.x0) * (1 - door) + 18} cy={RDOOR.handleY} r={9} fill="#c9a050" stroke={OL} strokeWidth={3} />
				</g>
			)}
			{door >= 1 && <path d={`M ${RDOOR.x1} ${RFY - 456} L ${RDOOR.x1 + 60} ${RFY - 470} L ${RDOOR.x1 + 60} ${RFY + 12} L ${RDOOR.x1} ${RFY}`} fill="#a8845a" stroke={OL} strokeWidth={LW} />}
			{/* gaming chair (behind the kid) */}
			<g>
				<rect x={630} y={1150} width={150} height={190} rx={36} fill="#1c1c22" stroke={OL} strokeWidth={LW} />
				<rect x={660} y={1170} width={90} height={150} rx={26} fill="#c9473a" stroke={OL} strokeWidth={4} />
				<rect x={640} y={1330} width={130} height={40} rx={14} fill="#1c1c22" stroke={OL} strokeWidth={LW} />
				<rect x={696} y={1370} width={20} height={80} fill="#2a2a30" stroke={OL} strokeWidth={4} />
				<path d="M 640 1460 L 770 1460" stroke={OL} strokeWidth={12} strokeLinecap="round" />
				<circle cx={644} cy={1478} r={12} fill="#2a2a30" stroke={OL} strokeWidth={3} />
				<circle cx={766} cy={1478} r={12} fill="#2a2a30" stroke={OL} strokeWidth={3} />
			</g>
			{children}
			{/* floor mess */}
			<g opacity={dirt}>
				<PizzaBox x={1080} y={RFY - 2} w={170} />
				<PizzaBox x={1090} y={RFY - 24} w={160} rot={-3} />
				<PizzaBox x={1070} y={RFY - 46} w={150} rot={2} open />
				<Can x={560} y={RFY - 4} c="#3aa0c9" rot={88} />
				<Can x={610} y={RFY - 2} c="#c9473a" />
				<Can x={180} y={RFY - 4} c="#2a2a30" rot={-80} />
				<Chips x={480} y={RFY - 2} rot={-14} s={0.8} />
				<Sock x={300} y={RFY - 4} c="#c9473a" rot={6} />
				<Sock x={880} y={RFY - 4} c="#3a8a5a" rot={-10} />
				<path d="M 820 1500 Q 900 1480 960 1498 Q 1010 1490 1040 1500" fill="none" stroke="#1c1c22" strokeWidth={5} />
			</g>
			{front}
			{/* monitor light + room dimness */}
			<rect x={-300} y={RCEIL - 60} width={2000} height={900} fill="#0c0e18" opacity={0.28 + night * 0.4} />
			<circle cx={MON.x} cy={MON.y} r={420} fill="#7ab8ff" opacity={0.12 + goal * 0.1} style={{mixBlendMode: 'screen'}} />
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* Yard with the football box, day                                    */
/* ------------------------------------------------------------------ */
export const YG = 1600; // ground line in the yard

const Block: React.FC<{x: number; w: number; floors: number; c: string; seed: number}> = ({x, w, floors, c, seed}) => (
	<g>
		<rect x={x} y={YG - 120 - floors * 150} width={w} height={floors * 150 + 120} fill={c} stroke={OL} strokeWidth={LW} />
		{Array.from({length: floors}).map((_, f) =>
			Array.from({length: Math.floor(w / 130)}).map((__, k) => {
				const wx = x + 34 + k * 130;
				const wy = YG - 90 - (f + 1) * 150;
				const lit = hash(seed + f * 13 + k) > 0.6;
				return (
					<g key={`${f}-${k}`}>
						<rect x={wx} y={wy} width={72} height={96} fill={lit ? '#bcd8e8' : '#9ab4c4'} stroke={OL} strokeWidth={4} />
						<line x1={wx + 36} y1={wy} x2={wx + 36} y2={wy + 96} stroke={OL} strokeWidth={3} />
						{hash(seed + f * 5 + k * 3) > 0.7 && <rect x={wx - 8} y={wy + 96} width={88} height={30} fill="#d8d0c0" stroke={OL} strokeWidth={3} />}
					</g>
				);
			}),
		)}
	</g>
);

export const YardDay: React.FC<{t: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, children, front}) => (
	<g>
		<rect x={-400} y={0} width={2400} height={YG} fill="#a8d0e8" />
		<circle cx={1050} cy={420} r={90} fill="#fff4c8" />
		<circle cx={1050} cy={420} r={160} fill="#fff4c8" opacity={0.25} />
		{[0, 1].map((i) => (
			<g key={i} transform={`translate(${((t * 12 + i * 700) % 2000) - 400} ${260 + i * 120})`}>
				<ellipse cx={0} cy={0} rx={110} ry={34} fill="#f6f8fa" />
				<ellipse cx={60} cy={-20} rx={70} ry={30} fill="#f6f8fa" />
			</g>
		))}
		<Block x={-260} w={560} floors={6} c="#d8c8a8" seed={3} />
		<Block x={340} w={420} floors={7} c="#c8b8a0" seed={9} />
		<Block x={800} w={620} floors={6} c="#d0b898" seed={17} />
		{/* entrance with canopy (Gosha's building) */}
		<rect x={30} y={YG - 230} width={140} height={230} fill="#6a5a4e" stroke={OL} strokeWidth={LW} />
		<rect x={44} y={YG - 216} width={112} height={216} fill="#8a6a4e" stroke={OL} strokeWidth={4} />
		<rect x={10} y={YG - 260} width={180} height={30} fill="#9a8a7a" stroke={OL} strokeWidth={LW} />
		<rect x={60} y={YG - 150} width={30} height={40} rx={4} fill="#3a3a40" stroke={OL} strokeWidth={3} />
		{/* ground */}
		<rect x={-400} y={YG} width={2400} height={600} fill="#9a9488" />
		<rect x={-400} y={YG} width={2400} height={14} fill="#7a746a" />
		{/* the football box */}
		<rect x={230} y={YG + 20} width={1000} height={260} fill="#4a9a5a" stroke={OL} strokeWidth={LW} />
		{[0, 1, 2, 3, 4].map((i) => (
			<rect key={i} x={230 + i * 200} y={YG + 20} width={100} height={260} fill="#55a866" />
		))}
		<line x1={730} y1={YG + 20} x2={730} y2={YG + 280} stroke="#e8f4e8" strokeWidth={5} />
		<ellipse cx={730} cy={YG + 150} rx={90} ry={46} fill="none" stroke="#e8f4e8" strokeWidth={5} />
		{/* fence behind */}
		<rect x={220} y={YG - 330} width={1020} height={350} fill="none" stroke="#6a6e76" strokeWidth={8} />
		{Array.from({length: 26}).map((_, i) => (
			<line key={i} x1={220 + i * 40} y1={YG - 330} x2={220 + i * 40} y2={YG + 20} stroke="#7a7e86" strokeWidth={2} opacity={0.6} />
		))}
		{Array.from({length: 9}).map((_, i) => (
			<line key={i} x1={220} y1={YG - 330 + i * 40} x2={1240} y2={YG - 330 + i * 40} stroke="#7a7e86" strokeWidth={2} opacity={0.6} />
		))}
		{/* goal (right) */}
		<g>
			<rect x={1080} y={YG - 150} width={130} height={170} fill="none" stroke="#f2f2f2" strokeWidth={12} />
			<rect x={1080} y={YG - 150} width={130} height={170} fill="none" stroke={OL} strokeWidth={3} />
			{Array.from({length: 6}).map((_, i) => (
				<line key={i} x1={1090 + i * 22} y1={YG - 140} x2={1090 + i * 22} y2={YG + 16} stroke="#d8d8d8" strokeWidth={2} />
			))}
		</g>
		{/* bench + tree */}
		<rect x={-200} y={YG - 40} width={200} height={16} fill="#8a5a36" stroke={OL} strokeWidth={4} />
		<path d="M 1340 1600 L 1350 1380" stroke="#6a4a32" strokeWidth={30} />
		<circle cx={1350} cy={1330} r={110} fill="#5a9a50" stroke={OL} strokeWidth={LW} />
		<circle cx={1290} cy={1380} r={70} fill="#4a8a44" stroke={OL} strokeWidth={LW} />
		{children}
		{front}
	</g>
);

/* ------------------------------------------------------------------ */
/* Garages at night                                                    */
/* ------------------------------------------------------------------ */
export const GG = 1600;
export const GDOOR = {x0: 495, x1: 905, top: GG - 590};

export const Garages: React.FC<{t: number; lift?: number; marks?: number; dawn?: number; children?: React.ReactNode; front?: React.ReactNode; inside?: React.ReactNode}> = ({t, lift = 0, marks = 0, dawn = 0, children, front, inside}) => {
	const dh = GG - GDOOR.top;
	const open = lift * (dh - 20);
	return (
		<g>
			<rect x={-400} y={0} width={2400} height={GG} fill="#141a2c" />
			{Array.from({length: 40}).map((_, i) => (
				<circle key={i} cx={hash(i) * 1800 - 300} cy={hash(i + 50) * 900 + 200} r={hash(i + 9) * 2.5 + 1} fill="#e8e8f0" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />
			))}
			<circle cx={1150} cy={500} r={60} fill="#e8e4d0" />
			{dawn > 0 && (
				<g opacity={dawn}>
					<rect x={-400} y={0} width={2400} height={GG} fill="#6a5070" opacity={0.75} />
					<rect x={-400} y={500} width={2400} height={GG - 500} fill="#c87860" opacity={0.45} />
					<ellipse cx={300} cy={GG - 600} rx={700} ry={260} fill="#f2b070" opacity={0.55} />
					<circle cx={300} cy={GG - 640} r={70} fill="#ffe0a0" />
				</g>
			)}
			{/* row of garages */}
			{[-25, 495, 1015].map((gx, i) => (
				<g key={gx}>
					<rect x={gx - 40} y={GG - 700} width={490} height={700} fill={['#7a6a5e', '#6e6258', '#7a6e62'][i]} stroke={OL} strokeWidth={LW} />
					<rect x={gx - 60} y={GG - 720} width={530} height={30} fill="#4a3e36" stroke={OL} strokeWidth={LW} />
					{i !== 1 && (
						<g>
							<rect x={gx} y={GDOOR.top} width={410} height={dh} fill={['#5a6a7a', '', '#6a5a4a'][i]} stroke={OL} strokeWidth={LW} />
							{Array.from({length: 20}).map((_, k) => (
								<line key={k} x1={gx} y1={GDOOR.top + 30 * k} x2={gx + 410} y2={GDOOR.top + 30 * k} stroke={OL} strokeWidth={2} opacity={0.5} />
							))}
							<text x={gx + 205} y={GDOOR.top + 140} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#e8e0d0" opacity={0.6}>
								{i === 0 ? '17' : '19'}
							</text>
						</g>
					)}
				</g>
			))}
			{/* Palych's garage: interior behind the lifting door */}
			<rect x={GDOOR.x0} y={GDOOR.top} width={GDOOR.x1 - GDOOR.x0} height={dh} fill="#3a2e24" />
			{lift > 0 && (
				<g>
					<rect x={GDOOR.x0} y={GDOOR.top} width={GDOOR.x1 - GDOOR.x0} height={dh} fill="#e8c070" opacity={0.25 * lift} />
					<line x1={700} y1={GDOOR.top} x2={700} y2={GDOOR.top + 60} stroke={OL} strokeWidth={3} />
					<circle cx={700} cy={GDOOR.top + 70} r={18} fill="#fff0b0" />
					<rect x={520} y={GG - 400} width={90} height={390} fill="#5a4a3e" stroke={OL} strokeWidth={4} />
					<circle cx={840} cy={GG - 52} r={50} fill="#2a2a30" stroke={OL} strokeWidth={4} />
					<circle cx={840} cy={GG - 52} r={20} fill="#5a5a60" />
				</g>
			)}
			{inside}
			{/* the door itself: slides up */}
			<g>
				<clipPath id="rlGd">
					<rect x={GDOOR.x0 - 4} y={GDOOR.top - 4} width={GDOOR.x1 - GDOOR.x0 + 8} height={dh + 8} />
				</clipPath>
				<g clipPath="url(#rlGd)">
					<g transform={`translate(0 ${-open})`}>
						<rect x={GDOOR.x0} y={GDOOR.top} width={GDOOR.x1 - GDOOR.x0} height={dh} fill="#5a6e5a" stroke={OL} strokeWidth={LW} />
						{Array.from({length: 20}).map((_, k) => (
							<line key={k} x1={GDOOR.x0} y1={GDOOR.top + 30 * k} x2={GDOOR.x1} y2={GDOOR.top + 30 * k} stroke={OL} strokeWidth={2} opacity={0.5} />
						))}
						<text x={700} y={GDOOR.top + 120} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#e8e0d0" opacity={0.6}>
							18
						</text>
						{/* ball marks + dents */}
						{Array.from({length: Math.floor(marks * 26)}).map((_, k) => (
							<g key={k}>
								<circle cx={GDOOR.x0 + 50 + hash(k * 3) * 310} cy={GDOOR.top + 260 + hash(k * 5 + 1) * 250} r={16} fill="#3a4a3a" opacity={0.5} />
								<circle cx={GDOOR.x0 + 50 + hash(k * 3) * 310} cy={GDOOR.top + 260 + hash(k * 5 + 1) * 250} r={16} fill="none" stroke="#2a3a2a" strokeWidth={2} opacity={0.6} />
							</g>
						))}
						<rect x={680} y={GG - 60} width={40} height={14} rx={5} fill="#c8c0b0" stroke={OL} strokeWidth={3} />
					</g>
				</g>
			</g>
			{/* ground */}
			<rect x={-400} y={GG} width={2400} height={600} fill="#3a3836" />
			<rect x={-400} y={GG} width={2400} height={12} fill="#2a2826" />
			{[[300, 1680], [900, 1700], [1100, 1660]].map(([px, py], i) => (
				<ellipse key={i} cx={px} cy={py} rx={80} ry={10} fill="#2a3040" opacity={0.6} />
			))}
			{/* lamp post */}
			<rect x={1220} y={GG - 900} width={16} height={900} fill="#3a3a40" stroke={OL} strokeWidth={4} />
			<path d="M 1228 700 Q 1180 680 1150 710" fill="none" stroke="#3a3a40" strokeWidth={12} />
			<path d="M 1120 710 L 1180 710 L 1170 730 L 1130 730 Z" fill="#fff0b0" stroke={OL} strokeWidth={3} />
			<path d="M 1130 730 L 1170 730 L 1420 1600 L 680 1600 Z" fill="#ffe9a0" opacity={0.1} style={{mixBlendMode: 'screen'}} />
			{children}
			{front}
		</g>
	);
};

/** Interior of Palych's garage, for the close shots. */
export const GarageIn: React.FC<{t: number; children?: React.ReactNode; photoHi?: number}> = ({t, children, photoHi = 0}) => (
	<g>
		<rect x={-400} y={700} width={2400} height={900} fill="#5a4a3c" />
		{Array.from({length: 30}).map((_, i) => (
			<rect key={i} x={-400 + i * 80} y={700} width={78} height={40} fill="#4e4034" stroke={OL} strokeWidth={2} opacity={0.6} transform={`translate(${(Math.floor(i / 1) % 2) * 0} ${Math.floor(i % 3) * 0})`} />
		))}
		{/* hanging bulb */}
		<line x1={640} y1={700} x2={640} y2={800} stroke={OL} strokeWidth={4} />
		<circle cx={640} cy={814} r={18} fill="#fff0b0" stroke={OL} strokeWidth={3} />
		<circle cx={640} cy={814} r={240} fill="#ffe9a0" opacity={0.14 + 0.02 * Math.sin(t * 13)} style={{mixBlendMode: 'screen'}} />
		{/* shelf with tools */}
		<rect x={80} y={1000} width={340} height={14} fill="#8a5a36" stroke={OL} strokeWidth={4} />
		<rect x={100} y={940} width={40} height={60} fill="#c9473a" stroke={OL} strokeWidth={3} />
		<rect x={160} y={960} width={70} height={40} fill="#3a5aa0" stroke={OL} strokeWidth={3} />
		<path d="M 260 1000 L 270 930 L 290 930 L 300 1000 Z" fill="#7a7a82" stroke={OL} strokeWidth={3} />
		<path d="M 330 940 L 400 940" stroke="#9a9aa2" strokeWidth={8} />
		{/* tool board */}
		<rect x={80} y={1060} width={340} height={200} fill="#c8a878" stroke={OL} strokeWidth={4} />
		{[[120, 1100, 1180], [170, 1090, 1200], [230, 1100, 1170], [300, 1090, 1220], [370, 1100, 1190]].map(([x, y0, y1], i) => (
			<line key={i} x1={x} y1={y0} x2={x} y2={y1} stroke={['#7a7a82', '#c9473a', '#7a7a82', '#3a5aa0', '#7a7a82'][i]} strokeWidth={12} strokeLinecap="round" />
		))}
		{/* framed team photo «Торпедо 1986» */}
		<g transform="rotate(-2 900 1000)">
			<rect x={760} y={880} width={290} height={210} fill="#8a6a3a" stroke={OL} strokeWidth={5} />
			<rect x={776} y={896} width={258} height={150} fill="#d8c8a0" />
			{Array.from({length: 7}).map((_, i) => (
				<g key={i}>
					<circle cx={800 + i * 35} cy={950 + (i % 2) * 40} r={12} fill="#a8886a" stroke={OL} strokeWidth={2} />
					<rect x={790 + i * 35} y={962 + (i % 2) * 40} width={20} height={26} fill={i === 3 ? '#3a3a40' : '#2a5a3a'} stroke={OL} strokeWidth={2} />
				</g>
			))}
			<text x={905} y={1074} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={26} fill="#2a1d16">
				«ТОРПЕДО» · 1986
			</text>
			{photoHi > 0 && <rect x={760} y={880} width={290} height={210} fill="none" stroke="#fbd75e" strokeWidth={10} opacity={photoHi} />}
		</g>
		{/* old goalie gloves on a nail */}
		<g transform="translate(1150 960)">
			<line x1={0} y1={-20} x2={0} y2={0} stroke={OL} strokeWidth={4} />
			<path d="M -40 0 L 40 0 L 46 90 Q 0 110 -46 90 Z" fill="#e8e0c8" stroke={OL} strokeWidth={4} />
			<path d="M -46 90 Q 0 110 46 90 L 40 120 L -40 120 Z" fill="#3a5a3a" stroke={OL} strokeWidth={4} />
			{[-24, -8, 8, 24].map((fx) => (
				<path key={fx} d={`M ${fx} 0 L ${fx} -40`} stroke="#e8e0c8" strokeWidth={14} strokeLinecap="round" />
			))}
		</g>
		{/* tyres + toolbox on the floor */}
		<circle cx={1250} cy={1530} r={70} fill="#2a2a30" stroke={OL} strokeWidth={5} />
		<circle cx={1250} cy={1530} r={30} fill="#4a4a50" />
		<rect x={60} y={1500} width={160} height={100} rx={8} fill="#c9473a" stroke={OL} strokeWidth={5} />
		<rect x={110} y={1484} width={60} height={20} rx={6} fill="none" stroke={OL} strokeWidth={6} />
		<rect x={-400} y={1600} width={2400} height={400} fill="#4a4238" />
		<rect x={-400} y={1600} width={2400} height={12} fill="#3a332c" />
		{children}
	</g>
);

/* ------------------------------------------------------------------ */
/* Park path with bushes (run)                                         */
/* ------------------------------------------------------------------ */
export const PG = 1600;
export const Park: React.FC<{t: number; scroll: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, scroll, children, front}) => (
	<g>
		<rect x={-400} y={0} width={2400} height={PG} fill="#b8d8e8" />
		<g transform={`translate(${-scroll * 0.3} 0)`}>
			{Array.from({length: 12}).map((_, i) => (
				<g key={i}>
					<rect x={-300 + i * 260} y={PG - 520} width={22} height={520} fill="#6a4a32" />
					<circle cx={-290 + i * 260} cy={PG - 560} r={120 + hash(i) * 40} fill={i % 2 ? '#5a9a50' : '#4e8c48'} stroke={OL} strokeWidth={LW} />
				</g>
			))}
		</g>
		<rect x={-400} y={PG} width={2400} height={600} fill="#7aa860" />
		<rect x={-400} y={PG} width={2400} height={90} fill="#c8b898" />
		<g transform={`translate(${-scroll} 0)`}>
			{Array.from({length: 30}).map((_, i) => (
				<rect key={i} x={-400 + i * 140} y={PG + 40} width={60} height={6} fill="#a89878" />
			))}
		</g>
		{children}
		{front}
	</g>
);

export const BushBig: React.FC<{x: number; y: number; s?: number; shake?: number}> = ({x, y, s = 1, shake = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${shake} 0 0)`}>
		<circle cx={-90} cy={-70} r={80} fill="#4a8a44" stroke={OL} strokeWidth={LW} />
		<circle cx={60} cy={-80} r={95} fill="#5a9a50" stroke={OL} strokeWidth={LW} />
		<circle cx={-10} cy={-130} r={90} fill="#56964c" stroke={OL} strokeWidth={LW} />
		<rect x={-170} y={-60} width={330} height={60} fill="#4e8e46" />
		{[[-60, -120], [40, -150], [100, -70], [-120, -60]].map(([fx, fy], i) => (
			<circle key={i} cx={fx} cy={fy} r={8} fill="#e8a0a8" stroke={OL} strokeWidth={2} />
		))}
	</g>
);
