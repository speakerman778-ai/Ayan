import React from 'react';
import {hash} from '../../lib';
import {COND} from '../antarctica/Dusk';
import {LW, OL} from '../antarctica/KidRig';
import {Cat, DaisyCurtain, Facade, LIT, Sky, mix} from './World';

/**
 * Sonya's flat in cross-section, big scale (characters s≈0.42).
 * x: Тёма's room 0..700 | wall | Sonya's room 730..1600 | wall | corridor 1630..2110 | wall | kitchen 2140..2820
 */
export const FLY = 1500;
export const CEIL = 760;
export const ROOM = {tema: [0, 700], sonya: [730, 1600], cor: [1630, 2110], kit: [2140, 2820]} as const;
export const WIN = {x0: 1050, x1: 1350, y0: 880, y1: 1220};
export const SWITCH = {x: 1580, y: 1236};
export const KLAMP = {x: 2222, y: 1250, btnX: 2252, btnY: 1238};
export const BATH_DOOR = {x0: 1880, x1: 2030};

const Light: React.FC<{x: number; y: number; w: number; h: number; o?: number}> = ({x, y, w, h, o = 0.16}) => (
	<path d={`M ${x - 26} ${y} L ${x + 26} ${y} L ${x + w} ${y + h} L ${x - w} ${y + h} Z`} fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={o} />
);

const Wallpaper: React.FC<{x0: number; x1: number; c: string; line: string; kind?: 'stripe' | 'diamond' | 'dots'}> = ({x0, x1, c, line, kind = 'stripe'}) => (
	<g>
		<rect x={x0} y={CEIL} width={x1 - x0} height={FLY - CEIL} fill={c} />
		{kind === 'stripe' &&
			Array.from({length: Math.ceil((x1 - x0) / 44)}).map((_, i) => <line key={i} x1={x0 + 12 + i * 44} y1={CEIL} x2={x0 + 12 + i * 44} y2={FLY - 60} stroke={line} strokeWidth={11} />)}
		{kind === 'diamond' &&
			Array.from({length: 14}).map((_, r) =>
				Array.from({length: Math.ceil((x1 - x0) / 56)}).map((__, k) => (
					<path key={`${r}${k}`} d={`M ${x0 + 20 + k * 56 + (r % 2) * 28} ${CEIL + 30 + r * 50} l 8 10 l -8 10 l -8 -10 Z`} fill={line} />
				)),
			)}
		{kind === 'dots' &&
			Array.from({length: 14}).map((_, r) =>
				Array.from({length: Math.ceil((x1 - x0) / 50)}).map((__, k) => <circle key={`${r}${k}`} cx={x0 + 20 + k * 50 + (r % 2) * 25} cy={CEIL + 30 + r * 50} r={5} fill={line} />),
			)}
		{/* baseboard */}
		<rect x={x0} y={FLY - 40} width={x1 - x0} height={40} fill="#6e4a32" />
		<rect x={x0} y={FLY - 50} width={x1 - x0} height={10} fill="#4a3426" opacity={0.6} />
	</g>
);

/** Interior wall with a door opening at the bottom. */
const InnerWall: React.FC<{x: number; night: number; door?: 'left' | 'right'}> = ({x, night, door}) => (
	<g>
		<rect x={x} y={CEIL - 10} width={30} height={FLY - 470 - CEIL + 10} fill={mix('#6a5648', '#3a302b', night)} stroke={OL} strokeWidth={LW} />
		{/* door frame */}
		<rect x={x - 8} y={FLY - 480} width={46} height={14} fill="#8a6a4a" stroke={OL} strokeWidth={4} />
		{/* open door leaf (seen edge-on, ajar) */}
		{door && (
			<g>
				<path
					d={door === 'left' ? `M ${x} ${FLY - 466} L ${x - 70} ${FLY - 452} L ${x - 70} ${FLY - 10} L ${x} ${FLY}` : `M ${x + 30} ${FLY - 466} L ${x + 100} ${FLY - 452} L ${x + 100} ${FLY - 10} L ${x + 30} ${FLY}`}
					fill={mix('#c8a478', '#4a3c30', night)}
					stroke={OL}
					strokeWidth={LW}
					strokeLinejoin="round"
				/>
				<circle cx={door === 'left' ? x - 56 : x + 86} cy={FLY - 230} r={7} fill="#c9a050" stroke={OL} strokeWidth={3} />
			</g>
		)}
	</g>
);

const Outside: React.FC<{t: number; x: number; y: number; w: number; h: number; id: string; night: number; glint?: number; fx: number; fy: number; fs: number}> = ({t, x, y, w, h, id, night, glint = 0, fx, fy, fs}) => (
	<g>
		<defs>
			<clipPath id={id}>
				<rect x={x} y={y} width={w} height={h} />
			</clipPath>
		</defs>
		<g clipPath={`url(#${id})`}>
			<g transform={`translate(${x} ${y}) scale(${w / 1080}) `}>
				<Sky t={t} night={night} />
			</g>
			<Facade x={fx} y={fy} s={fs} t={t} night={Math.min(0.6, night)} glint={glint} allLit={night > 0.5} />
		</g>
		<rect x={x} y={y} width={w} height={h} fill="#fff" opacity={0.04} />
	</g>
);

/* ---------------- Тёма's room ---------------- */
const TemaRoom: React.FC<{t: number; night: number}> = ({t, night}) => {
	const [x0, x1] = ROOM.tema;
	const star = 0.6 + 0.4 * Math.sin(t * 1.3);
	return (
		<g>
			<Wallpaper x0={x0 - 30} x1={x1} c={mix('#8fa3b4', '#2e3440', night * 0.5)} line={mix('#8296a8', '#2a303a', night * 0.5)} kind="dots" />
			{/* rocket poster */}
			<g transform="rotate(-3 140 920)">
				<rect x={70} y={840} width={150} height={190} fill="#1e2b4a" stroke={OL} strokeWidth={LW} />
				{Array.from({length: 8}).map((_, i) => (
					<circle key={i} cx={84 + hash(i + 3) * 120} cy={856 + hash(i + 9) * 160} r={2.5} fill="#f2e6cc" />
				))}
				<path d="M 145 870 Q 170 905 162 960 L 128 960 Q 120 905 145 870 Z" fill="#e8dcc8" stroke={OL} strokeWidth={4} />
				<circle cx={145} cy={915} r={9} fill="#6aa0c0" stroke={OL} strokeWidth={3} />
				<path d="M 128 945 L 112 975 L 130 966 Z M 162 945 L 178 975 L 160 966 Z" fill="#c9473a" stroke={OL} strokeWidth={3} />
				<path d={`M 136 962 Q 145 ${990 + Math.sin(t * 9) * 6} 154 962 Z`} fill="#f2a030" />
			</g>
			{/* shelf with toys */}
			<rect x={300} y={930} width={220} height={14} fill="#8a5a36" stroke={OL} strokeWidth={4} />
			<g>
				{/* robot */}
				<rect x={318} y={872} width={40} height={44} rx={6} fill="#a8b4bc" stroke={OL} strokeWidth={4} />
				<rect x={326} y={840} width={26} height={30} rx={5} fill="#a8b4bc" stroke={OL} strokeWidth={4} />
				<circle cx={334} cy={853} r={3} fill={Math.sin(t * 4) > 0 ? '#e85a4a' : '#5a2a2a'} />
				<circle cx={345} cy={853} r={3} fill={Math.sin(t * 4) > 0 ? '#e85a4a' : '#5a2a2a'} />
				<line x1={339} y1={840} x2={339} y2={826} stroke={OL} strokeWidth={3} />
				{/* dino */}
				<path d="M 380 928 Q 384 880 420 884 Q 440 860 462 872 Q 470 884 452 890 Q 456 920 446 928 Z" fill="#6aa060" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				{/* books */}
				{['#c9473a', '#e8a93a', '#4f6a8a'].map((c, i) => (
					<rect key={i} x={474 + i * 14} y={888 + i * 3} width={12} height={40 - i * 3} fill={c} stroke={OL} strokeWidth={2.5} />
				))}
			</g>
			{/* bed with car blanket */}
			<rect x={20} y={FLY - 210} width={30} height={200} rx={8} fill="#5a7aa0" stroke={OL} strokeWidth={LW} />
			<rect x={46} y={FLY - 130} width={330} height={56} rx={12} fill={mix('#e8dcc8', '#5a5650', night * 0.5)} stroke={OL} strokeWidth={LW} />
			<rect x={56} y={FLY - 176} width={90} height={50} rx={20} fill="#f2ead8" stroke={OL} strokeWidth={LW} />
			<path d={`M 130 ${FLY - 132} Q 250 ${FLY - 150} 376 ${FLY - 130} L 380 ${FLY - 60} L 120 ${FLY - 60} Z`} fill="#c9573a" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<rect x={200} y={FLY - 120} width={70} height={30} rx={10} fill="#f2c230" stroke={OL} strokeWidth={3} />
			<circle cx={214} cy={FLY - 88} r={8} fill="#2a2420" />
			<circle cx={256} cy={FLY - 88} r={8} fill="#2a2420" />
			<rect x={40} y={FLY - 64} width={346} height={34} rx={6} fill="#7a5034" stroke={OL} strokeWidth={4} />
			<rect x={48} y={FLY - 30} width={16} height={30} fill="#5a3a26" stroke={OL} strokeWidth={3} />
			<rect x={360} y={FLY - 30} width={16} height={30} fill="#5a3a26" stroke={OL} strokeWidth={3} />
			{/* star night light on the wall, slowly breathing */}
			<g transform="translate(260 1080)">
				<circle r={70} fill="#ffe9a0" opacity={0.12 * star} />
				<path d="M 0 -26 L 8 -8 L 27 -8 L 12 4 L 18 24 L 0 12 L -18 24 L -12 4 L -27 -8 L -8 -8 Z" fill="#f7d36a" stroke={OL} strokeWidth={3.5} strokeLinejoin="round" />
			</g>
			{/* toy box */}
			<rect x={560} y={FLY - 120} width={120} height={80} rx={6} fill="#e8a93a" stroke={OL} strokeWidth={LW} />
			<rect x={556} y={FLY - 132} width={128} height={18} rx={5} fill="#c9873a" stroke={OL} strokeWidth={4} />
			<circle cx={590} cy={FLY - 146} r={16} fill="#c9473a" stroke={OL} strokeWidth={3.5} />
			<path d="M 636 1366 l 20 -30 l 8 34 Z" fill="#6aa0c0" stroke={OL} strokeWidth={3} />
			{/* rug with roads */}
			<ellipse cx={470} cy={FLY - 8} rx={210} ry={22} fill="#7a9a6a" stroke={OL} strokeWidth={4} />
			<path d={`M 290 ${FLY - 8} Q 470 ${FLY - 24} 650 ${FLY - 8}`} stroke="#5a5a5a" strokeWidth={8} fill="none" />
			<path d={`M 300 ${FLY - 8} Q 470 ${FLY - 24} 640 ${FLY - 8}`} stroke="#f2ead8" strokeWidth={2} strokeDasharray="10 10" fill="none" />
			{/* ceiling lamp */}
			<line x1={350} y1={CEIL} x2={350} y2={CEIL + 50} stroke={OL} strokeWidth={4} />
			<path d={`M 316 ${CEIL + 76} L 384 ${CEIL + 76} L 368 ${CEIL + 48} L 332 ${CEIL + 48} Z`} fill="#6aa0c0" stroke={OL} strokeWidth={4} />
			<circle cx={350} cy={CEIL + 80} r={9} fill="#fffaf0" />
			<Light x={350} y={CEIL + 80} w={300} h={FLY - CEIL - 90} o={0.1} />
		</g>
	);
};

/** Toy car (pushed by Тёма's hand). */
export const ToyCar: React.FC<{x: number; y: number; s?: number; c?: string; t: number}> = ({x, y, s = 1, c = '#c9473a', t}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={2} rx={46} ry={6} fill="#000" opacity={0.2} />
		<path d="M -44 -10 L -40 -30 L -18 -32 L -6 -48 L 22 -48 L 34 -32 L 44 -28 L 46 -10 Z" fill={c} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		<path d="M -2 -44 L 18 -44 L 26 -32 L -10 -32 Z" fill="#bfe0ff" stroke={OL} strokeWidth={3} />
		{[-26, 28].map((wx) => (
			<g key={wx} transform={`translate(${wx} -8) rotate(${(t * 400) % 360})`}>
				<circle r={11} fill="#2a2420" stroke={OL} strokeWidth={3} />
				<line x1={-6} y1={0} x2={6} y2={0} stroke="#888" strokeWidth={2.5} />
			</g>
		))}
	</g>
);

/* ---------------- Sonya's room ---------------- */
export const SonyaRoomBig: React.FC<{t: number; night: number; lamp: number; curL: number; curR: number; glint?: number; open?: number}> = ({t, night, lamp, curL, curR, glint = 0, open = 0}) => {
	const [x0, x1] = ROOM.sonya;
	const W = WIN;
	return (
		<g>
			<Wallpaper x0={x0} x1={x1} c="#b69a8c" line="#a68a7e" />
			{/* garland */}
			<path d={`M ${x0 + 20} ${CEIL + 30} Q ${x0 + 110} ${CEIL + 70} ${x0 + 200} ${CEIL + 32} Q ${x0 + 290} ${CEIL + 70} ${x0 + 380} ${CEIL + 32}`} fill="none" stroke={OL} strokeWidth={3} />
			{Array.from({length: 11}).map((_, i) => {
				const gx = x0 + 30 + i * 34;
				const gy = CEIL + 36 + Math.abs(Math.sin(((i % 5.5) / 5.5) * Math.PI)) * 26;
				const on = ((Math.sin(t * 3 + i * 1.7) + 1) / 2) * (0.3 + 0.7 * lamp);
				return (
					<g key={i}>
						<circle cx={gx} cy={gy + 8} r={18} fill="#ffd98a" opacity={0.2 * on} />
						<circle cx={gx} cy={gy + 8} r={7} fill={['#ffd98a', '#f29a8a', '#a8d8b0'][i % 3]} opacity={0.5 + 0.5 * on} stroke={OL} strokeWidth={2} />
					</g>
				);
			})}
			{/* posters */}
			<g transform={`rotate(-4 ${x0 + 90} 960)`}>
				<rect x={x0 + 40} y={890} width={110} height={140} fill="#3e5a7a" stroke={OL} strokeWidth={LW} />
				<circle cx={x0 + 95} cy={940} r={26} fill="#e8b23a" />
				<path d={`M ${x0 + 50} 1020 L ${x0 + 78} 980 L ${x0 + 98} 1004 L ${x0 + 118} 984 L ${x0 + 142} 1020 Z`} fill="#2a3a50" />
				<circle cx={x0 + 95} cy={896} r={4} fill="#c9473a" />
			</g>
			<g transform={`rotate(3 ${x0 + 225} 980)`}>
				<rect x={x0 + 180} y={920} width={84} height={110} fill="#e6d2b0" stroke={OL} strokeWidth={LW} />
				<text x={x0 + 222} y={962} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={24} fill="#c9473a">
					K-POP
				</text>
				<circle cx={x0 + 222} cy={990} r={12} fill="#8a6aa0" />
				<path d={`M ${x0 + 200} 1022 q 22 -32 44 0`} fill="#8a6aa0" />
			</g>
			{/* photos on string */}
			<path d={`M ${x0 + 30} 1080 Q ${x0 + 140} 1100 ${x0 + 260} 1080`} stroke={OL} strokeWidth={2.5} fill="none" />
			{[0, 1, 2].map((i) => (
				<g key={i} transform={`rotate(${(i - 1) * 6 + Math.sin(t * 1.2 + i) * 1.5} ${x0 + 60 + i * 80} 1090)`}>
					<rect x={x0 + 36 + i * 80} y={1088} width={48} height={56} fill="#f2ead8" stroke={OL} strokeWidth={3} />
					<rect x={x0 + 42 + i * 80} y={1094} width={36} height={34} fill={['#8a6a8a', '#6a8aa0', '#a08a5a'][i]} />
				</g>
			))}
			{/* window */}
			<rect x={W.x0 - 22} y={W.y0 - 22} width={W.x1 - W.x0 + 44} height={W.y1 - W.y0 + 44} fill="#e6dccb" stroke={OL} strokeWidth={LW} />
			<Outside t={t} id="okSonWin" x={W.x0} y={W.y0} w={W.x1 - W.x0} h={W.y1 - W.y0} night={night} glint={glint} fx={1112} fy={1600} fs={0.55} />
			{/* frame + open sash */}
			<line x1={(W.x0 + W.x1) / 2} y1={W.y0} x2={(W.x0 + W.x1) / 2} y2={W.y1} stroke={OL} strokeWidth={8} />
			<line x1={W.x0} y1={W.y0 + 110} x2={(W.x0 + W.x1) / 2} y2={W.y0 + 110} stroke={OL} strokeWidth={5} />
			{open > 0 && <path d={`M ${W.x1} ${W.y0} L ${W.x1 - 60 * open} ${W.y0 + 20} L ${W.x1 - 60 * open} ${W.y1 - 20} L ${W.x1} ${W.y1} Z`} fill="#cfe0e8" opacity={0.35} stroke={OL} strokeWidth={4} />}
			<rect x={W.x0} y={W.y0} width={W.x1 - W.x0} height={W.y1 - W.y0} fill="none" stroke={OL} strokeWidth={LW} />
			{/* sill with plants */}
			<rect x={W.x0 - 40} y={W.y1 + 18} width={W.x1 - W.x0 + 80} height={22} fill="#e6dccb" stroke={OL} strokeWidth={4} />
			<rect x={W.x0 + 10} y={W.y1 - 22} width={34} height={40} fill="#b5603e" stroke={OL} strokeWidth={4} />
			<path d={`M ${W.x0 + 27} ${W.y1 - 22} q -30 -40 -12 -70 q 18 26 12 70 q 8 -50 34 -58 q 0 40 -34 58`} fill="#6a8a4a" stroke={OL} strokeWidth={3.5} />
			<rect x={W.x1 - 50} y={W.y1 - 14} width={30} height={32} fill="#d9c08a" stroke={OL} strokeWidth={4} />
			<rect x={W.x1 - 45} y={W.y1 - 56} width={20} height={44} rx={10} fill="#5f8a5a" stroke={OL} strokeWidth={3.5} />
			{/* curtains: left panel ends at curL, right starts at curR */}
			<rect x={W.x0 - 50} y={W.y0 - 46} width={W.x1 - W.x0 + 100} height={12} rx={6} fill="#5a3a26" stroke={OL} strokeWidth={4} />
			<DaisyCurtain x={W.x0 - 42} y={W.y0 - 38} w={Math.max(40, curL - (W.x0 - 42))} h={W.y1 - W.y0 + 90} t={t} night={0} sway={0.7} />
			<DaisyCurtain x={Math.min(curR, W.x1 + 2)} y={W.y0 - 38} w={Math.max(40, W.x1 + 42 - curR)} h={W.y1 - W.y0 + 90} t={t + 1.3} night={0} sway={0.7} />
			{/* wardrobe with mirror, right */}
			<rect x={x1 - 190} y={CEIL + 120} width={150} height={FLY - CEIL - 160} fill="#8a5a36" stroke={OL} strokeWidth={LW} />
			<rect x={x1 - 176} y={CEIL + 140} width={58} height={FLY - CEIL - 210} rx={8} fill="#a7b8c0" stroke={OL} strokeWidth={4} />
			<path d={`M ${x1 - 170} ${CEIL + 160} L ${x1 - 140} ${CEIL + 160} L ${x1 - 170} ${CEIL + 230} Z`} fill="#fff" opacity={0.3} />
			<line x1={x1 - 115} y1={CEIL + 120} x2={x1 - 115} y2={FLY - 40} stroke={OL} strokeWidth={4} />
			<circle cx={x1 - 104} cy={CEIL + 400} r={6} fill="#c9a050" stroke={OL} strokeWidth={2.5} />
			{/* backpack + guitar */}
			<path d={`M ${x1 - 240} ${FLY - 10} Q ${x1 - 250} ${FLY - 120} ${x1 - 205} ${FLY - 126} Q ${x1 - 160} ${FLY - 120} ${x1 - 168} ${FLY - 10} Z`} fill="#c9573a" stroke={OL} strokeWidth={LW} />
			<rect x={x1 - 232} y={FLY - 80} width={54} height={36} rx={8} fill="#a8442e" stroke={OL} strokeWidth={3.5} />
			{/* light switch next to the door */}
			<g>
				<rect x={SWITCH.x - 20} y={SWITCH.y - 30} width={40} height={60} rx={6} fill="#efe8da" stroke={OL} strokeWidth={4} />
				<rect x={SWITCH.x - 9} y={SWITCH.y - 18} width={18} height={36} rx={4} fill={lamp > 0.5 ? '#d8d0c0' : '#c8c0b0'} stroke={OL} strokeWidth={3} />
				<line x1={SWITCH.x - 7} y1={lamp > 0.5 ? SWITCH.y - 10 : SWITCH.y + 10} x2={SWITCH.x + 7} y2={lamp > 0.5 ? SWITCH.y - 10 : SWITCH.y + 10} stroke={OL} strokeWidth={4} />
			</g>
			{/* bed */}
			<rect x={x0 + 10} y={FLY - 240} width={32} height={230} rx={8} fill="#8a5a36" stroke={OL} strokeWidth={LW} />
			<rect x={x0 + 40} y={FLY - 140} width={330} height={56} rx={12} fill="#e8dcc8" stroke={OL} strokeWidth={LW} />
			<rect x={x0 + 48} y={FLY - 190} width={96} height={58} rx={22} fill="#f2ead8" stroke={OL} strokeWidth={LW} />
			<rect x={x0 + 108} y={FLY - 182} width={70} height={50} rx={20} fill="#e8a0a8" stroke={OL} strokeWidth={LW} />
			{/* desk under/next to window */}
			<rect x={W.x1 + 50} y={FLY - 190} width={190} height={16} fill="#8a5a36" stroke={OL} strokeWidth={4} />
			<rect x={W.x1 + 60} y={FLY - 174} width={16} height={134} fill="#6e4628" stroke={OL} strokeWidth={3.5} />
			<rect x={W.x1 + 160} y={FLY - 174} width={70} height={130} fill="#7a5034" stroke={OL} strokeWidth={4} />
			<line x1={W.x1 + 166} y1={FLY - 110} x2={W.x1 + 224} y2={FLY - 110} stroke={OL} strokeWidth={3} />
			<circle cx={W.x1 + 195} cy={FLY - 140} r={5} fill="#c9a050" />
			<circle cx={W.x1 + 195} cy={FLY - 76} r={5} fill="#c9a050" />
			{/* mug with steam + books */}
			<rect x={W.x1 + 70} y={FLY - 226} width={28} height={36} rx={5} fill="#e8dcc0" stroke={OL} strokeWidth={3.5} />
			<path d={`M ${W.x1 + 98} ${FLY - 216} q 12 0 12 10 q 0 10 -12 10`} fill="none" stroke={OL} strokeWidth={3.5} />
			{[0, 1].map((i) => {
				const ph = (t * 0.6 + i * 0.5) % 1;
				return <path key={i} d={`M ${W.x1 + 78 + i * 10} ${FLY - 232 - ph * 40} q 8 -10 0 -20`} fill="none" stroke="#f2ead8" strokeWidth={3.5} opacity={(1 - ph) * 0.55 * (0.4 + 0.6 * lamp)} strokeLinecap="round" />;
			})}
			<rect x={W.x1 + 120} y={FLY - 204} width={70} height={14} fill="#4f6a8a" stroke={OL} strokeWidth={3} />
			<rect x={W.x1 + 126} y={FLY - 218} width={60} height={14} fill="#c9473a" stroke={OL} strokeWidth={3} />
			{/* desk lamp */}
			<path d={`M ${W.x1 + 216} ${FLY - 190} L ${W.x1 + 216} ${FLY - 200} L ${W.x1 + 196} ${FLY - 250} L ${W.x1 + 166} ${FLY - 260}`} fill="none" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d={`M ${W.x1 + 140} ${FLY - 240} L ${W.x1 + 182} ${FLY - 282} L ${W.x1 + 198} ${FLY - 258} Z`} fill="#c9473a" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			{lamp > 0 && (
				<g opacity={lamp}>
					<path d={`M ${W.x1 + 152} ${FLY - 250} L ${W.x1 + 178} ${FLY - 270} L ${W.x1 + 100} ${FLY - 190} L ${W.x1 - 10} ${FLY - 190} Z`} fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.3} />
					<circle cx={W.x1 + 165} cy={FLY - 258} r={8} fill="#fffaf0" />
				</g>
			)}
			{/* chair */}
			<rect x={W.x1 + 70} y={FLY - 120} width={90} height={16} rx={5} fill="#5a4a6a" stroke={OL} strokeWidth={4} />
			<path d={`M ${W.x1 + 82} ${FLY - 104} L ${W.x1 + 76} ${FLY} M ${W.x1 + 148} ${FLY - 104} L ${W.x1 + 154} ${FLY}`} stroke={OL} strokeWidth={7} />
			{/* rug + slippers */}
			<ellipse cx={(x0 + x1) / 2 - 40} cy={FLY - 6} rx={200} ry={18} fill="#8a6aa0" stroke={OL} strokeWidth={4} />
			<ellipse cx={x0 + 420} cy={FLY - 10} rx={22} ry={8} fill="#e8a0a8" stroke={OL} strokeWidth={3} />
			<ellipse cx={x0 + 450} cy={FLY - 8} rx={22} ry={8} fill="#e8a0a8" stroke={OL} strokeWidth={3} />
			{/* ceiling lamp */}
			<line x1={1200} y1={CEIL} x2={1200} y2={CEIL + 46} stroke={OL} strokeWidth={4} />
			<ellipse cx={1200} cy={CEIL + 62} rx={50} ry={20} fill={lamp > 0.5 ? '#f7e2b0' : '#8a8070'} stroke={OL} strokeWidth={4} />
			{lamp > 0 && <Light x={1200} y={CEIL + 72} w={380} h={FLY - CEIL - 80} o={0.11 * lamp} />}
		</g>
	);
};

/** Blanket + bed front over a sitting Sonya. */
export const BedFrontBig: React.FC<{dim?: number}> = ({dim = 0}) => {
	const x0 = ROOM.sonya[0];
	return (
		<g>
			<path d={`M ${x0 + 130} ${FLY - 110} Q ${x0 + 220} ${FLY - 150} ${x0 + 300} ${FLY - 120} Q ${x0 + 340} ${FLY - 108} ${x0 + 372} ${FLY - 112} L ${x0 + 378} ${FLY - 50} L ${x0 + 50} ${FLY - 50} L ${x0 + 54} ${FLY - 100} Z`} fill={mix('#6a87a4', '#2a3240', dim)} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			{[110, 190, 270, 340].map((xx) => (
				<path key={xx} d={`M ${x0 + xx} ${FLY - 112} L ${x0 + xx + 6} ${FLY - 54}`} stroke={mix('#55718c', '#222838', dim)} strokeWidth={7} />
			))}
			<rect x={x0 + 34} y={FLY - 56} width={350} height={36} rx={6} fill="#7a5034" stroke={OL} strokeWidth={4} />
			<rect x={x0 + 42} y={FLY - 20} width={16} height={20} fill="#5a3a26" stroke={OL} strokeWidth={3} />
			<rect x={x0 + 360} y={FLY - 20} width={16} height={20} fill="#5a3a26" stroke={OL} strokeWidth={3} />
			<g transform={`translate(${x0 + 340} ${FLY - 118})`}>
				<circle cx={-12} cy={-34} r={10} fill="#a8784a" stroke={OL} strokeWidth={3.5} />
				<circle cx={12} cy={-34} r={10} fill="#a8784a" stroke={OL} strokeWidth={3.5} />
				<circle cx={0} cy={-20} r={20} fill="#b8865a" stroke={OL} strokeWidth={4} />
				<ellipse cx={0} cy={8} rx={22} ry={19} fill="#b8865a" stroke={OL} strokeWidth={4} />
				<circle cx={-6} cy={-22} r={3} fill={OL} />
				<circle cx={6} cy={-22} r={3} fill={OL} />
			</g>
		</g>
	);
};

/* ---------------- Corridor ---------------- */
const Corridor: React.FC<{t: number}> = ({t}) => {
	const [x0, x1] = ROOM.cor;
	const B = BATH_DOOR;
	return (
		<g>
			<Wallpaper x0={x0} x1={x1} c="#a89270" line="#9a8464" kind="diamond" />
			{/* bathroom door on the back wall, open a crack */}
			<rect x={B.x0 - 12} y={FLY - 400} width={B.x1 - B.x0 + 24} height={400} fill="#8a6a4a" stroke={OL} strokeWidth={LW} />
			<rect x={B.x0} y={FLY - 388} width={B.x1 - B.x0} height={388} fill="#20242a" />
			{Array.from({length: 5}).map((_, r) => (
				<line key={r} x1={B.x0} y1={FLY - 360 + r * 70} x2={B.x1} y2={FLY - 360 + r * 70} stroke="#2c3038" strokeWidth={3} />
			))}
			<path d={`M ${B.x0} ${FLY - 388} L ${B.x0 + 46} ${FLY - 400} L ${B.x0 + 46} ${FLY + 8} L ${B.x0} ${FLY}`} fill="#d8cdb8" stroke={OL} strokeWidth={4} />
			{/* sign */}
			<rect x={(B.x0 + B.x1) / 2 - 26} y={FLY - 456} width={52} height={40} rx={6} fill="#6aa0c0" stroke={OL} strokeWidth={3.5} />
			<path d={`M ${(B.x0 + B.x1) / 2 - 12} ${FLY - 444} l 18 0 m -9 0 l 0 6 m -10 4 l 2 3 m 8 -3 l 0 4 m 8 -4 l -2 3`} stroke="#f2ead8" strokeWidth={3} fill="none" />
			{/* coat hooks with jackets */}
			<rect x={x0 + 20} y={CEIL + 150} width={170} height={14} fill="#7a5236" stroke={OL} strokeWidth={4} />
			{[
				['#4a5a6a', 40],
				['#c9a050', 100],
				['#8a3a3a', 150],
			].map(([c, dx], i) => (
				<g key={i} transform={`rotate(${Math.sin(t * 0.9 + i) * 1.2} ${x0 + (dx as number)} ${CEIL + 160})`}>
					<path d={`M ${x0 + (dx as number) - 30} ${CEIL + 170} Q ${x0 + (dx as number)} ${CEIL + 150} ${x0 + (dx as number) + 30} ${CEIL + 170} L ${x0 + (dx as number) + 36} ${CEIL + 330 - i * 20} L ${x0 + (dx as number) - 36} ${CEIL + 330 - i * 20} Z`} fill={c as string} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<line x1={x0 + (dx as number)} y1={CEIL + 175} x2={x0 + (dx as number)} y2={CEIL + 320 - i * 20} stroke={OL} strokeWidth={2.5} opacity={0.5} />
				</g>
			))}
			{/* scarf */}
			<path d={`M ${x0 + 60} ${CEIL + 166} q 10 60 -6 120`} stroke="#e8a93a" strokeWidth={14} fill="none" strokeLinecap="round" />
			{/* shoe rack with shoes + sleeping house cat */}
			<rect x={x0 + 10} y={FLY - 80} width={200} height={70} fill="#7a5236" stroke={OL} strokeWidth={4} />
			<line x1={x0 + 10} y1={FLY - 46} x2={x0 + 210} y2={FLY - 46} stroke={OL} strokeWidth={3} />
			{[0, 1, 2, 3].map((i) => (
				<ellipse key={i} cx={x0 + 36 + i * 46} cy={FLY - 54} rx={20} ry={8} fill={['#4a3a32', '#e8e0d8', '#c9473a', '#3a4a5a'][i]} stroke={OL} strokeWidth={3} />
			))}
			<g transform={`translate(${x0 + 110} ${FLY - 80})`}>
				<path d="M -50 0 Q -54 -40 -4 -42 Q 46 -42 48 0 Z" fill="#e0e0e0" stroke={OL} strokeWidth={4} />
				<path d="M 6 -40 Q 40 -38 46 0 L 20 0 Z" fill="#c8c8c8" />
				<circle cx={-34} cy={-26} r={20} fill="#e0e0e0" stroke={OL} strokeWidth={4} />
				<path d="M -48 -40 l 2 -16 l 10 10 M -22 -42 l 4 -14 l 6 12" fill="#e0e0e0" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
				<path d="M -42 -26 q 4 3 8 0 M -30 -26 q 4 3 8 0" stroke={OL} strokeWidth={2.5} fill="none" />
				<path d={`M 46 -6 Q ${70 + Math.sin(t * 1.8) * 8} 0 ${68 + Math.sin(t * 1.8) * 10} -24`} stroke={OL} strokeWidth={12} fill="none" strokeLinecap="round" />
				<path d={`M 46 -6 Q ${70 + Math.sin(t * 1.8) * 8} 0 ${68 + Math.sin(t * 1.8) * 10} -24`} stroke="#e0e0e0" strokeWidth={5} fill="none" strokeLinecap="round" />
				<rect x={-50} y={-14} width={20} height={8} rx={4} fill="#e8907a" opacity={0.7} />
			</g>
			{/* round mirror */}
			<circle cx={x1 - 70} cy={CEIL + 230} r={50} fill="#a7b8c0" stroke={OL} strokeWidth={LW} />
			<path d={`M ${x1 - 96} ${CEIL + 206} L ${x1 - 76} ${CEIL + 196} L ${x1 - 100} ${CEIL + 236} Z`} fill="#fff" opacity={0.35} />
			{/* ceiling light */}
			<ellipse cx={(x0 + x1) / 2} cy={CEIL + 16} rx={44} ry={14} fill="#e8dcc0" stroke={OL} strokeWidth={4} />
		</g>
	);
};

/* ---------------- Kitchen ---------------- */
const Kitchen: React.FC<{t: number; night: number; lampOn: number; fridgeOn: number; glint?: number}> = ({t, night, lampOn, fridgeOn}) => {
	const [x0, x1] = ROOM.kit;
	const wx0 = 2480;
	const wx1 = 2700;
	return (
		<g>
			<Wallpaper x0={x0} x1={x1} c="#9aa088" line="#8a9078" kind="stripe" />
			{/* tiles behind stove */}
			<rect x={x0} y={FLY - 420} width={x1 - x0} height={140} fill="#d8d2c4" />
			{Array.from({length: 4}).map((_, r) => (
				<line key={r} x1={x0} y1={FLY - 420 + r * 35} x2={x1} y2={FLY - 420 + r * 35} stroke="#bab4a6" strokeWidth={3} />
			))}
			{Array.from({length: 20}).map((_, c) => (
				<line key={c} x1={x0 + c * 35} y1={FLY - 420} x2={x0 + c * 35} y2={FLY - 280} stroke="#bab4a6" strokeWidth={3} />
			))}
			{/* window with tulle only */}
			<rect x={wx0 - 18} y={860} width={wx1 - wx0 + 36} height={300} fill="#e6dccb" stroke={OL} strokeWidth={LW} />
			<Outside t={t} id="okKitWin" x={wx0} y={878} w={wx1 - wx0} h={264} night={night} fx={2420} fy={1560} fs={0.5} />
			<line x1={(wx0 + wx1) / 2} y1={878} x2={(wx0 + wx1) / 2} y2={1142} stroke={OL} strokeWidth={7} />
			<rect x={wx0} y={878} width={wx1 - wx0} height={264} fill="none" stroke={OL} strokeWidth={LW} />
			<path d={`M ${wx0 - 30} 850 L ${wx1 + 30} 850 L ${wx1 + 30 + Math.sin(t * 1.4) * 4} 1150 Q ${(wx0 + wx1) / 2} 1130 ${wx0 - 30 + Math.sin(t * 1.4) * 4} 1150 Z`} fill="#f2ead8" opacity={0.42} stroke={OL} strokeWidth={3} strokeOpacity={0.4} />
			{Array.from({length: 9}).map((_, i) => (
				<line key={i} x1={wx0 - 10 + i * 30} y1={856} x2={wx0 - 10 + i * 30 + Math.sin(t * 1.4) * 3} y2={1140} stroke="#fff" strokeWidth={3} opacity={0.25} />
			))}
			<rect x={wx0 - 40} y={1160} width={wx1 - wx0 + 80} height={18} fill="#e6dccb" stroke={OL} strokeWidth={4} />
			{/* cabinet by the door with the small lamp */}
			<rect x={x0 + 10} y={KLAMP.y} width={180} height={FLY - KLAMP.y - 10} fill="#c8b490" stroke={OL} strokeWidth={LW} />
			<line x1={x0 + 100} y1={KLAMP.y + 10} x2={x0 + 100} y2={FLY - 20} stroke={OL} strokeWidth={3.5} />
			<circle cx={x0 + 88} cy={KLAMP.y + 60} r={5} fill="#8a6a4a" />
			<circle cx={x0 + 112} cy={KLAMP.y + 60} r={5} fill="#8a6a4a" />
			<rect x={x0} y={KLAMP.y - 12} width={200} height={14} fill="#a08a6a" stroke={OL} strokeWidth={4} />
			{/* small lamp */}
			<g>
				{lampOn > 0 && (
					<g opacity={lampOn}>
						<circle cx={KLAMP.x} cy={KLAMP.y - 110} r={220} fill="#ffe0a0" opacity={0.12} />
						<path d={`M ${KLAMP.x - 30} ${KLAMP.y - 96} L ${KLAMP.x + 30} ${KLAMP.y - 96} L ${KLAMP.x + 300} ${FLY} L ${KLAMP.x - 200} ${FLY} Z`} fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.18} />
						<path d={`M ${KLAMP.x - 40} ${KLAMP.y - 140} L ${KLAMP.x + 40} ${KLAMP.y - 140} L ${KLAMP.x + 160} ${CEIL} L ${KLAMP.x - 160} ${CEIL} Z`} fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.1} />
					</g>
				)}
				<ellipse cx={KLAMP.x} cy={KLAMP.y - 6} rx={34} ry={10} fill="#5a4a3a" stroke={OL} strokeWidth={4} />
				<rect x={KLAMP.x - 5} y={KLAMP.y - 96} width={10} height={90} fill="#5a4a3a" stroke={OL} strokeWidth={3} />
				<path d={`M ${KLAMP.x - 44} ${KLAMP.y - 92} L ${KLAMP.x + 44} ${KLAMP.y - 92} L ${KLAMP.x + 28} ${KLAMP.y - 150} L ${KLAMP.x - 28} ${KLAMP.y - 150} Z`} fill={lampOn > 0.5 ? '#f7d998' : '#d8b878'} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				<rect x={KLAMP.btnX - 8} y={KLAMP.btnY - 6} width={16} height={10} rx={3} fill="#c9473a" stroke={OL} strokeWidth={2.5} />
			</g>
			{/* jar + bread on cabinet */}
			<rect x={x0 + 130} y={KLAMP.y - 54} width={34} height={42} rx={6} fill="#e8a93a" stroke={OL} strokeWidth={3.5} />
			{/* fridge */}
			<g transform={`translate(${x0 + 230} 0)`}>
				<rect x={0} y={FLY - 400} width={150} height={390} rx={14} fill="#d8d2c4" stroke={OL} strokeWidth={LW} />
				<line x1={0} y1={FLY - 270} x2={150} y2={FLY - 270} stroke={OL} strokeWidth={4} />
				<rect x={126} y={FLY - 370} width={8} height={60} rx={4} fill={OL} />
				<rect x={126} y={FLY - 250} width={8} height={70} rx={4} fill={OL} />
				{[
					[24, '#c9473a'],
					[56, '#e8a93a'],
					[86, '#4f6a8a'],
				].map(([mx, c], i) => (
					<rect key={i} x={mx as number} y={FLY - 240 + i * 26} width={20} height={20} rx={4} fill={c as string} stroke={OL} strokeWidth={2.5} />
				))}
				{/* child's drawing on the fridge */}
				<g transform={`rotate(-5 60 ${FLY - 340})`}>
					<rect x={22} y={FLY - 384} width={76} height={90} fill="#f2ead8" stroke={OL} strokeWidth={3} />
					<circle cx={44} cy={FLY - 360} r={10} fill="#e8b23a" />
					<path d={`M 34 ${FLY - 310} L 60 ${FLY - 340} L 86 ${FLY - 310} Z`} fill="#c9473a" />
					<path d={`M 30 ${FLY - 300} L 92 ${FLY - 300}`} stroke="#5f9e55" strokeWidth={4} />
				</g>
				{/* hum: tiny vibration lines */}
				{fridgeOn > 0 && [0, 1].map((i) => <path key={i} d={`M ${156 + i * 10} ${FLY - 60} q 4 -8 0 -16 q -4 -8 0 -16`} stroke="#d8d2c4" strokeWidth={2} fill="none" opacity={0.4 * fridgeOn * (0.5 + 0.5 * Math.sin(t * 30 + i))} />)}
			</g>
			{/* stove + kettle */}
			<g transform={`translate(${x0 + 410} 0)`}>
				<rect x={0} y={FLY - 260} width={150} height={250} fill="#c8c2b6" stroke={OL} strokeWidth={LW} />
				<rect x={16} y={FLY - 200} width={118} height={100} fill="#3a3632" stroke={OL} strokeWidth={4} />
				<rect x={30} y={FLY - 236} width={90} height={14} rx={4} fill="#8a8478" />
				{[30, 60, 90, 120].map((kx) => (
					<circle key={kx} cx={kx} cy={FLY - 248} r={6} fill="#5a5650" stroke={OL} strokeWidth={2} />
				))}
				<path d={`M 40 ${FLY - 262} Q 36 ${FLY - 320} 76 ${FLY - 324} Q 116 ${FLY - 320} 112 ${FLY - 262} Z`} fill="#6aa0c0" stroke={OL} strokeWidth={4} />
				<path d={`M 112 ${FLY - 300} L 138 ${FLY - 318}`} stroke={OL} strokeWidth={8} strokeLinecap="round" />
				<path d={`M 56 ${FLY - 324} Q 76 ${FLY - 352} 96 ${FLY - 324}`} fill="none" stroke={OL} strokeWidth={6} />
			</g>
			{/* hanging plates + clock */}
			{[0, 1, 2].map((i) => (
				<g key={i}>
					<circle cx={x0 + 440 + i * 62} cy={CEIL + 140} r={24} fill="#f2ead8" stroke={OL} strokeWidth={4} />
					<circle cx={x0 + 440 + i * 62} cy={CEIL + 140} r={12} fill="none" stroke="#4f6a8a" strokeWidth={3} />
				</g>
			))}
			<circle cx={x0 + 300} cy={CEIL + 120} r={34} fill="#f2ead8" stroke={OL} strokeWidth={LW} />
			<line x1={x0 + 300} y1={CEIL + 120} x2={x0 + 300 + Math.sin(t * 0.05) * 16} y2={CEIL + 104} stroke={OL} strokeWidth={4} />
			<line x1={x0 + 300} y1={CEIL + 120} x2={x0 + 300 + Math.sin(t * 6.28) * 24} y2={CEIL + 120 - Math.cos(t * 6.28) * 24} stroke="#c9473a" strokeWidth={2} />
			{/* table + chair */}
			<rect x={wx0 - 20} y={FLY - 170} width={240} height={16} fill="#a8784a" stroke={OL} strokeWidth={4} />
			<path d={`M ${wx0 - 20} ${FLY - 156} L ${wx0 + 220} ${FLY - 156} L ${wx0 + 208} ${FLY - 120} L ${wx0 - 8} ${FLY - 120} Z`} fill="#e8d8c0" stroke={OL} strokeWidth={3} />
			{Array.from({length: 8}).map((_, i) => (
				<rect key={i} x={wx0 - 6 + i * 28} y={FLY - 154} width={14} height={32} fill="#c9473a" opacity={0.45} />
			))}
			<rect x={wx0} y={FLY - 120} width={14} height={110} fill="#7a5034" stroke={OL} strokeWidth={3} />
			<rect x={wx0 + 186} y={FLY - 120} width={14} height={110} fill="#7a5034" stroke={OL} strokeWidth={3} />
			<rect x={wx0 + 60} y={FLY - 200} width={44} height={30} rx={6} fill="#f2ead8" stroke={OL} strokeWidth={3.5} />
			<path d={`M ${wx0 + 120} ${FLY - 172} Q ${wx0 + 150} ${FLY - 210} ${wx0 + 180} ${FLY - 172} Z`} fill="#e8a93a" stroke={OL} strokeWidth={3.5} />
			{/* plant on the floor */}
			<rect x={x1 - 90} y={FLY - 70} width={56} height={60} fill="#b5603e" stroke={OL} strokeWidth={4} />
			<path d={`M ${x1 - 62} ${FLY - 70} q -50 -60 -30 -130 q 26 50 30 130 q 6 -90 50 -110 q 6 60 -50 110`} fill="#5f7d4a" stroke={OL} strokeWidth={3.5} />
		</g>
	);
};

/* ---------------- Neighbouring floors (thin strips) ---------------- */
const NeighbourStrip: React.FC<{y0: number; y1: number; seed: number; night: number}> = ({y0, y1, seed}) => (
	<g>
		<rect x={-40} y={y0} width={2900} height={y1 - y0} fill={seed % 2 ? '#7a6a5c' : '#6e6a5a'} />
		{Array.from({length: 7}).map((_, i) => {
			const x = 120 + i * 400 + hash(seed + i) * 80;
			const k = Math.floor(hash(seed * 3 + i) * 4);
			return (
				<g key={i}>
					{k === 0 && <rect x={x} y={y1 - 160} width={200} height={110} rx={20} fill="#6a4a5a" stroke={OL} strokeWidth={4} />}
					{k === 1 && <rect x={x} y={y1 - 250} width={120} height={200} fill="#8a5a36" stroke={OL} strokeWidth={4} />}
					{k === 2 && (
						<g>
							<rect x={x} y={y1 - 120} width={160} height={70} fill="#c8c2b6" stroke={OL} strokeWidth={4} />
							<rect x={x + 30} y={y1 - 160} width={60} height={40} rx={6} fill="#c9473a" stroke={OL} strokeWidth={3} />
						</g>
					)}
					{k === 3 && (
						<g>
							<rect x={x} y={y1 - 200} width={20} height={150} fill="#3e3a38" />
							<path d={`M ${x - 30} ${y1 - 200} L ${x + 50} ${y1 - 200} L ${x + 30} ${y1 - 240} L ${x - 10} ${y1 - 240} Z`} fill="#e8a93a" stroke={OL} strokeWidth={3} />
						</g>
					)}
				</g>
			);
		})}
		<rect x={-40} y={y1 - 50} width={2900} height={50} fill="#5a4030" />
	</g>
);

const Slab: React.FC<{y: number}> = ({y}) => (
	<g>
		<rect x={-40} y={y - 15} width={2900} height={30} fill="#5e4e44" stroke={OL} strokeWidth={LW} />
		{Array.from({length: 70}).map((_, i) => (
			<line key={i} x1={i * 42} y1={y + 10} x2={i * 42 + 18} y2={y - 10} stroke={OL} strokeWidth={2.5} opacity={0.35} />
		))}
	</g>
);

export type FlatState = {
	t: number;
	night: number;
	lampS: number; // Sonya's room light
	lampT: number; // Тёма's room
	lampC: number; // corridor
	klamp: number; // kitchen small lamp
	curL: number;
	curR: number;
	glint?: number;
	fridge?: number;
	open?: number;
};

export const FlatSet: React.FC<FlatState & {children?: React.ReactNode}> = ({t, night, lampS, curL, curR, glint = 0, klamp, fridge = 1, open = 0, children}) => (
	<g>
		<NeighbourStrip y0={300} y1={CEIL - 15} seed={3} night={night} />
		<NeighbourStrip y0={FLY + 15} y1={2300} seed={8} night={night} />
		<TemaRoom t={t} night={0} />
		<SonyaRoomBig t={t} night={night} lamp={lampS} curL={curL} curR={curR} glint={glint} open={open} />
		<Corridor t={t} />
		<Kitchen t={t} night={night} lampOn={klamp} fridgeOn={fridge} glint={glint} />
		<InnerWall x={700} night={0} door="right" />
		<InnerWall x={1600} night={0} door="right" />
		<InnerWall x={2110} night={0} />
		{children}
		<Slab y={CEIL - 15} />
		<Slab y={FLY + 15} />
		{/* outer walls */}
		<rect x={-60} y={300} width={60} height={2000} fill="#5e4e44" stroke={OL} strokeWidth={LW} />
		<rect x={2820} y={300} width={60} height={2000} fill="#5e4e44" stroke={OL} strokeWidth={LW} />
	</g>
);

/** Darkness overlays per room, drawn after characters. 1 = lit. */
export const FlatDark: React.FC<FlatState> = ({lampS, lampT, lampC, klamp}) => {
	const dk = (x0: number, x1: number, lit: number, base = 0.78) => (lit < 1 ? <rect x={x0} y={CEIL - 30} width={x1 - x0} height={FLY - CEIL + 60} fill="#0a0812" opacity={base * (1 - lit)} /> : null);
	return (
		<g>
			{dk(-60, 715, lampT, 0.55)}
			{dk(715, 1615, lampS)}
			{dk(1615, 2125, lampC, 0.66)}
			{dk(2125, 2880, Math.min(1, klamp * 0.6 + 0.0), 0.7)}
		</g>
	);
};
