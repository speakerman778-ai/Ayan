import React from 'react';
import {GY, HEART, OL, R, STAR, Tx} from './ZontSets';

/* «Один зонт», серия 2: класс, гостиная Даши с диваном, прихожая, шкафчики и мелкие предметы.
   Same manner as ZontSets: flat pastel fills, ink outline OL, floor at GY. */

const wood = '#c99c78', woodSh = '#a87c58';

/* ---------- classroom: board, windows, posters. Desks are drawn separately in front of the pupils ---------- */
export const Classroom: React.FC<{board?: React.ReactNode; t?: number}> = ({board, t = 0}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#e6eee8" />
		<rect x={-400} y={1180} width={1880} height={GY - 1180} fill="#cfdcd2" />
		<rect x={-400} y={1166} width={1880} height={18} fill={wood} stroke={OL} strokeWidth={4} />
		{/* windows on the left with sun rays */}
		{[-330, -60].map((x) => (
			<g key={x}>
				<R x={x} y={260} w={220} h={620} f="#cfe6f6" r={8} sw={8} s={OL} />
				<line x1={x + 110} y1={260} x2={x + 110} y2={880} stroke={OL} strokeWidth={6} />
				<line x1={x} y1={520} x2={x + 220} y2={520} stroke={OL} strokeWidth={6} />
				<path d={`M ${x + 20} 300 l 60 0 l -40 160 l -60 0 Z`} fill="#fff" opacity={0.5} />
			</g>
		))}
		<path d="M -330 880 L 160 1600 L 620 1600 L -110 880 Z" fill="#fff8d8" opacity={0.18} />
		{/* green board */}
		<R x={230} y={300} w={760} h={480} f="#3e6a56" r={10} sw={10} s={OL} />
		<rect x={240} y={310} width={740} height={460} fill="#4a7a62" opacity={0.6} />
		<R x={210} y={776} w={800} h={26} f={wood} r={6} sw={5} s={OL} />
		<rect x={300} y={762} width={60} height={14} fill="#fffaf2" stroke={OL} strokeWidth={3} />
		<rect x={380} y={764} width={40} height={12} fill="#f6c6d8" stroke={OL} strokeWidth={3} />
		<g transform="translate(240 310)">{board}</g>
		{/* clock, posters */}
		<circle cx={1150} cy={300} r={70} fill="#fffaf2" stroke={OL} strokeWidth={8} />
		<line x1={1150} y1={300} x2={1150} y2={250} stroke={OL} strokeWidth={8} strokeLinecap="round" />
		<line x1={1150} y1={300} x2={1150 + 36 * Math.sin(t * 0.5)} y2={300 - 36 * Math.cos(t * 0.5)} stroke="#d6455a" strokeWidth={4} strokeLinecap="round" />
		<g transform="translate(1100 480) rotate(3)">
			<R x={0} y={0} w={240} h={300} f="#fff2c8" sw={6} s={OL} />
			<Tx x={120} y={60} s={32}>ТАБЛИЦА</Tx>
			{Array.from({length: 4}).map((_, i) => <rect key={i} x={30} y={90 + i * 46} width={180} height={28} fill="#e8d6a8" />)}
		</g>
		<g transform="translate(40 980) rotate(-2)">
			<R x={0} y={0} w={180} h={140} f="#dcebff" sw={5} s={OL} />
			<path d="M 30 110 L 70 50 L 100 90 L 130 40 L 160 110 Z" fill="#8ac48a" stroke={OL} strokeWidth={4} />
		</g>
		{/* teacher's desk */}
		<R x={760} y={1180} w={420} h={340} f={wood} r={8} sw={8} s={OL} />
		<rect x={780} y={1200} width={380} height={40} fill={woodSh} />
		<R x={820} y={1130} w={120} h={50} f="#9a7ad8" r={6} sw={5} s={OL} />
		<R x={830} y={1100} w={100} h={34} f="#f2a8b8" r={6} sw={5} s={OL} />
		<path d="M 1060 1180 l 10 -70 l 40 0 l 10 70 Z" fill="#8ad0a8" stroke={OL} strokeWidth={5} />
		<path d="M 1090 1110 q -30 -40 0 -70 q 30 30 0 70" fill="#6ab07a" stroke={OL} strokeWidth={4} />
	</g>
);
/* a pupil's desk seen from the front: top board + panel; covers the pupil from the waist down */
export const ClassDesk: React.FC<{x: number; y: number; w?: number; items?: React.ReactNode}> = ({x, y, w = 420, items}) => (
	<g transform={`translate(${x} ${y})`}>
		<R x={-w / 2} y={0} w={w} h={34} f="#e0b888" r={6} sw={7} s={OL} />
		<R x={-w / 2 + 20} y={34} w={w - 40} h={300} f="#9ab8d6" r={4} sw={7} s={OL} />
		<rect x={-w / 2 + 34} y={48} width={w - 68} height={18} fill="#7e9cbe" />
		<line x1={-w / 2 + 40} y1={334} x2={-w / 2 + 40} y2={520} stroke={OL} strokeWidth={14} />
		<line x1={w / 2 - 40} y1={334} x2={w / 2 - 40} y2={520} stroke={OL} strokeWidth={14} />
		{items}
	</g>
);

/* ---------- Даша's living room: wallpaper, window, frames, lamp, shelf, carpet ---------- */
export const LivingRoom: React.FC<{evening?: boolean}> = ({evening = false}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill={evening ? '#e8d2c4' : '#f6e4d4'} />
		{Array.from({length: 12}).map((_, i) => <line key={i} x1={-400 + i * 160} y1={0} x2={-400 + i * 160} y2={1160} stroke={evening ? '#dcc2b2' : '#eed4c0'} strokeWidth={30} />)}
		<rect x={-400} y={1160} width={1880} height={GY - 1160} fill={evening ? '#d8b8a6' : '#e8ccb8'} />
		<rect x={-400} y={1148} width={1880} height={16} fill={wood} />
		{/* window with curtains */}
		<R x={-280} y={240} w={420} h={560} f={evening ? '#f2b88a' : '#cfe6f6'} r={6} sw={9} s={OL} />
		{evening && <circle cx={20} cy={640} r={90} fill="#ffd8a0" opacity={0.8} />}
		<line x1={-70} y1={240} x2={-70} y2={800} stroke={OL} strokeWidth={7} />
		<path d="M -330 200 Q -300 520 -320 860 L -230 860 Q -250 520 -200 200 Z" fill="#c9b6ea" stroke={OL} strokeWidth={6} />
		<path d="M 190 200 Q 160 520 180 860 L 90 860 Q 110 520 60 200 Z" fill="#c9b6ea" stroke={OL} strokeWidth={6} />
		<R x={-360} y={186} w={580} h={24} f={wood} r={10} sw={5} s={OL} />
		{/* frames */}
		{[[330, 300, 150, 190, '#bfe8cc'], [520, 260, 190, 150, '#fff2a8'], [760, 320, 130, 170, '#f6c6d8']].map(([x, y, w, h, c], i) => (
			<g key={i}>
				<R x={x as number} y={y as number} w={w as number} h={h as number} f={wood} r={4} sw={6} s={OL} />
				<rect x={(x as number) + 14} y={(y as number) + 14} width={(w as number) - 28} height={(h as number) - 28} fill={c as string} />
				<circle cx={(x as number) + (w as number) / 2} cy={(y as number) + (h as number) / 2 - 8} r={16} fill="#f9dcca" stroke={OL} strokeWidth={3} />
			</g>
		))}
		{/* shelf with books, plant */}
		<R x={980} y={560} w={300} h={22} f={wood} sw={5} s={OL} />
		{['#d6455a', '#5a86c8', '#f4c94c', '#8ac48a', '#9a7ad8'].map((c, i) => <R key={i} x={1000 + i * 40} y={440 + (i % 2) * 14} w={34} h={120 - (i % 2) * 14} f={c} r={3} sw={4} s={OL} />)}
		<path d="M 1220 560 l 8 -60 l 44 0 l 8 60 Z" fill="#e8a888" stroke={OL} strokeWidth={4} />
		<path d="M 1250 500 q -40 -60 0 -110 q 40 50 0 110 M 1250 500 q -60 -20 -70 -70 M 1250 500 q 60 -20 70 -70" stroke="#5a9a6a" strokeWidth={10} fill="none" strokeLinecap="round" />
		{/* floor lamp with light cone */}
		<line x1={1180} y1={760} x2={1180} y2={1560} stroke={OL} strokeWidth={10} />
		<path d="M 1110 760 L 1250 760 L 1220 660 L 1140 660 Z" fill="#fff2c8" stroke={OL} strokeWidth={6} />
		<path d="M 1110 760 L 1250 760 L 1420 1600 L 940 1600 Z" fill="#fff4d2" opacity={evening ? 0.28 : 0.1} />
		<ellipse cx={1180} cy={1566} rx={70} ry={16} fill={OL} />
		{/* carpet */}
		<ellipse cx={540} cy={1760} rx={620} ry={130} fill="#c9b6ea" stroke={OL} strokeWidth={6} />
		<ellipse cx={540} cy={1760} rx={520} ry={96} fill="none" stroke="#f6e8ff" strokeWidth={8} strokeDasharray="30 22" />
	</g>
);
/* sofa: back and seat; the arms are drawn by SofaFront after the people */
export const Sofa: React.FC<{x?: number; seatY?: number; w?: number}> = ({x = 540, seatY = GY + 10, w = 900}) => (
	<g>
		<R x={x - w / 2} y={seatY - 420} w={w} h={440} f="#7aa8b8" r={60} sw={9} s={OL} />
		{[-1, 0, 1].map((k) => <R key={k} x={x + k * w / 3 - w / 6 + 18} y={seatY - 380} w={w / 3 - 36} h={340} f="#8ab8c8" r={40} sw={6} s={OL} />)}
		<R x={x - w / 2 - 20} y={seatY - 30} w={w + 40} h={120} f="#6a98a8" r={30} sw={9} s={OL} />
		<rect x={x - w / 2 + 10} y={seatY + 90} width={w - 20} height={90} fill="#5a8898" stroke={OL} strokeWidth={8} />
		{[-1, 1].map((k) => <rect key={k} x={x + k * (w / 2 - 40) - 14} y={seatY + 180} width={28} height={50} fill={OL} />)}
		{/* cushion with a heart */}
		<g transform={`translate(${x + w / 2 - 150} ${seatY - 120}) rotate(12)`}>
			<R x={-80} y={-70} w={160} h={140} f="#f6c6d8" r={40} sw={6} s={OL} />
			<path d={HEART} transform="scale(1.6)" fill="#f08aa8" />
		</g>
	</g>
);
export const SofaFront: React.FC<{x?: number; seatY?: number; w?: number}> = ({x = 540, seatY = GY + 10, w = 900}) => (
	<g>
		{[-1, 1].map((k) => <R key={k} x={x + k * (w / 2 + 20) - 70} y={seatY - 230} w={140} h={330} f="#6a98a8" r={50} sw={9} s={OL} />)}
	</g>
);

/* ---------- Даша's hall: front door (opens on its hinge), coat rack, mirror, shoes ---------- */
export const Hall: React.FC<{open?: number; t?: number; outside?: boolean}> = ({open = 0}) => {
	const dw = 380, dx = 560, dy = 520, dh = 1080;
	const k = Math.cos(open * Math.PI * 0.45); // door leaf width as it swings into the hall
	return (
		<g>
			<rect x={-400} y={0} width={1880} height={GY} fill="#efe2cc" />
			{Array.from({length: 18}).map((_, i) => <circle key={i} cx={-300 + (i % 6) * 300} cy={200 + Math.floor(i / 6) * 330} r={10} fill="#e2d0b4" />)}
			<rect x={-400} y={GY - 40} width={1880} height={40} fill={wood} />
			{/* doorway: landing outside */}
			<R x={dx - 20} y={dy - 20} w={dw + 40} h={dh + 20} f="#8a7060" r={6} sw={9} s={OL} />
			<rect x={dx} y={dy} width={dw} height={dh} fill="#c8c0b0" />
			<rect x={dx} y={dy + dh - 200} width={dw} height={200} fill="#a8a090" />
			<rect x={dx + 40} y={dy + 120} width={120} height={160} fill="#9ab0c8" stroke={OL} strokeWidth={5} />
			{/* door leaf on the left hinge */}
			<g transform={`translate(${dx} ${dy})`}>
				<path d={`M 0 0 L ${dw * k} ${-30 * (1 - k)} L ${dw * k} ${dh + 30 * (1 - k)} L 0 ${dh} Z`} fill="#a86c4c" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
				<rect x={dw * k * 0.12} y={120} width={dw * k * 0.76} height={360} fill="#9a5e40" stroke={OL} strokeWidth={4} />
				<rect x={dw * k * 0.12} y={560} width={dw * k * 0.76} height={420} fill="#9a5e40" stroke={OL} strokeWidth={4} />
				{k > 0.2 && <g transform={`translate(${dw * k * 0.86} 560)`}><circle r={18} fill="#e8c860" stroke={OL} strokeWidth={5} /><rect x={-38} y={-8} width={38} height={16} rx={8} fill="#e8c860" stroke={OL} strokeWidth={4} /></g>}
				{k > 0.6 && <circle cx={dw * k * 0.5} cy={300} r={12} fill="#3a2e3a" stroke={OL} strokeWidth={4} />}
			</g>
			{/* coat rack + coats */}
			<R x={40} y={380} w={360} h={26} f={wood} r={8} sw={6} s={OL} />
			{[90, 200, 320].map((x, i) => <g key={x}><circle cx={x} cy={420} r={12} fill={OL} /><path d={`M ${x - 60} 440 Q ${x} 410 ${x + 60} 440 L ${x + 80} 860 L ${x - 80} 860 Z`} fill={['#c9b6ea', '#e8b0a0', '#8a9ab8'][i]} stroke={OL} strokeWidth={6} /></g>)}
			{/* mirror */}
			<ellipse cx={1150} cy={700} rx={120} ry={180} fill="#dcebf6" stroke={wood} strokeWidth={22} />
			<ellipse cx={1150} cy={700} rx={131} ry={191} fill="none" stroke={OL} strokeWidth={6} />
			<path d="M 1100 600 l 40 -60 M 1110 660 l 60 -90" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
			{/* shoe shelf */}
			<R x={1000} y={1420} w={320} h={120} f={wood} r={6} sw={6} s={OL} />
			{[1030, 1110, 1200, 1260].map((x, i) => <ellipse key={x} cx={x + 20} cy={1416} rx={36} ry={16} fill={['#f2a8b8', '#3a2e2a', '#f4f0ea', '#e85a4a'][i]} stroke={OL} strokeWidth={4} />)}
		</g>
	);
};

/* ---------- school lockers ---------- */
export const Lockers: React.FC = () => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#e8e2d6" />
		<rect x={-400} y={GY - 60} width={1880} height={60} fill="#c9c2b4" />
		{Array.from({length: 11}).map((_, i) => {
			const x = -360 + i * 170;
			const c = ['#8ab8d8', '#9ad0b8', '#f2b8a8'][i % 3];
			return (
				<g key={i}>
					<R x={x} y={360} w={160} h={GY - 420} f={c} r={6} sw={7} s={OL} />
					{[0, 1, 2].map((k) => <rect key={k} x={x + 40} y={420 + k * 26} width={80} height={10} rx={5} fill={OL} opacity={0.6} />)}
					<rect x={x + 120} y={820} width={16} height={60} rx={6} fill="#5a5a68" stroke={OL} strokeWidth={4} />
					<rect x={x + 40} y={540} width={80} height={36} fill="#fffaf2" stroke={OL} strokeWidth={3} />
					<Tx x={x + 80} y={566} s={22}>{`${21 + i}`}</Tx>
				</g>
			);
		})}
		{/* a sticker heart on one locker */}
		<path d={HEART} transform="translate(-30 700) scale(1.6)" fill="#f08aa8" stroke={OL} strokeWidth={2} />
	</g>
);

/* stand «Наши отличники» */
export const HonorBoard: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<R x={-230} y={-620} w={460} h={560} f="#d8463c" r={10} sw={9} s={OL} />
		<Tx x={0} y={-560} s={40} c="#fff2c8">НАШИ ОТЛИЧНИКИ</Tx>
		{Array.from({length: 6}).map((_, i) => (
			<g key={i}>
				<R x={-200 + (i % 3) * 140} y={-520 + Math.floor(i / 3) * 220} w={120} h={160} f="#fffaf2" sw={5} s={OL} />
				<circle cx={-140 + (i % 3) * 140} cy={-470 + Math.floor(i / 3) * 220} r={30} fill="#f9dcca" stroke={OL} strokeWidth={3} />
				<path d={`M ${-180 + (i % 3) * 140} ${-380 + Math.floor(i / 3) * 220} q 40 -50 80 0`} fill="#9ab8d6" stroke={OL} strokeWidth={3} />
			</g>
		))}
		<line x1={-160} y1={-60} x2={-170} y2={120} stroke={OL} strokeWidth={14} />
		<line x1={160} y1={-60} x2={170} y2={120} stroke={OL} strokeWidth={14} />
	</g>
);

/* ---------- small props (drawn around their own centre; px at s = 0.25) ---------- */
export const Sketchbook: React.FC<{open?: boolean; drawing?: number}> = ({drawing = 1}) => (
	<g>
		<R x={-70} y={-50} w={140} h={100} f="#fffaf2" r={4} sw={4} s={OL} />
		<line x1={0} y1={-50} x2={0} y2={50} stroke={OL} strokeWidth={3} />
		{Array.from({length: 7}).map((_, i) => <circle key={i} cx={0} cy={-42 + i * 14} r={3} fill={OL} />)}
		<path d={`M 14 20 Q 30 -30 50 -10 Q 60 10 40 30`} stroke="#5a5a68" strokeWidth={3} fill="none" strokeDasharray={`${120 * drawing} 200`} />
		<circle cx={36} cy={-14} r={10} fill="none" stroke="#5a5a68" strokeWidth={3} opacity={drawing} />
	</g>
);
export const Pencil: React.FC<{broken?: number}> = ({broken = 0}) => (
	<g>
		<g transform={`translate(${-broken * 30} ${-broken * 10}) rotate(${-broken * 50})`}>
			<rect x={-60} y={-6} width={60} height={12} fill="#f4c94c" stroke={OL} strokeWidth={3} />
			<rect x={-72} y={-6} width={12} height={12} fill="#f2a8b8" stroke={OL} strokeWidth={3} />
		</g>
		<g transform={`translate(${broken * 30} ${-broken * 16}) rotate(${broken * 70})`}>
			<rect x={0} y={-6} width={40} height={12} fill="#f4c94c" stroke={OL} strokeWidth={3} />
			<path d="M 40 -6 L 60 0 L 40 6 Z" fill="#f2d8b0" stroke={OL} strokeWidth={3} />
		</g>
	</g>
);
export const JuiceBox: React.FC<{squeeze?: number; t?: number}> = ({squeeze = 0, t = 0}) => (
	<g>
		<path d={`M ${-26 + squeeze * 8} -46 L ${26 - squeeze * 8} -46 L ${24 - squeeze * 12} 46 L ${-24 + squeeze * 12} 46 Z`} fill="#f4a84c" stroke={OL} strokeWidth={4} />
		<rect x={-14} y={-20} width={28} height={30} fill="#fffaf2" stroke={OL} strokeWidth={2} />
		<circle cx={0} cy={-5} r={8} fill="#f4c94c" />
		<line x1={10} y1={-46} x2={22} y2={-84} stroke="#f2a8b8" strokeWidth={6} strokeLinecap="round" />
		{squeeze > 0.3 && Array.from({length: 8}).map((_, i) => {
			const p = ((t * 3 + i / 8) % 1);
			return <circle key={i} cx={22 + p * 160} cy={-84 - p * 60 + p * p * 120} r={7 - p * 4} fill="#f4a84c" />;
		})}
	</g>
);
export const Album: React.FC<{open?: number}> = ({open = 0}) => (
	<g>
		<R x={-90} y={-70} w={180} h={140} f="#d6455a" r={8} sw={5} s={OL} />
		{open > 0 && <g transform={`scale(${open} 1)`}>
			<R x={-180} y={-70} w={180} h={140} f="#fffaf2" r={6} sw={5} s={OL} />
			<rect x={-160} y={-50} width={70} height={60} fill="#cfe6f6" stroke={OL} strokeWidth={3} />
			<rect x={-80} y={-20} width={60} height={70} fill="#f6c6d8" stroke={OL} strokeWidth={3} />
		</g>}
		{!open && <g><path d={STAR} transform="scale(1.4)" fill="#f4c94c" stroke={OL} strokeWidth={3} /><Tx x={0} y={56} s={18} c="#fff2c8">ДАША</Tx></g>}
	</g>
);
/* the album page close-up: little Даша in a bath with a duck */
export const AlbumPage: React.FC<{t: number}> = ({t}) => (
	<g>
		<R x={90} y={360} w={900} h={1080} f="#fffaf2" r={16} sw={10} s={OL} />
		<g transform="translate(540 820) rotate(-3)">
			<R x={-340} y={-360} w={680} h={600} f="#fff" sw={8} s={OL} />
			<rect x={-310} y={-330} width={620} height={540} fill="#cfe6f6" />
			{Array.from({length: 9}).map((_, i) => <circle key={i} cx={-250 + (i % 5) * 120} cy={-260 + Math.floor(i / 5) * 90} r={26 + (i % 3) * 8} fill="#fff" stroke="#bcd6ea" strokeWidth={4} />)}
			{/* bath tub */}
			<path d="M -280 40 L 280 40 Q 270 200 140 210 L -140 210 Q -270 200 -280 40 Z" fill="#fffaf2" stroke={OL} strokeWidth={8} />
			{[-200, -80, 60, 180].map((x) => <circle key={x} cx={x} cy={30} r={44} fill="#fff" stroke="#bcd6ea" strokeWidth={5} />)}
			{/* little girl: big head, plum tuft, happy */}
			<circle cx={-20} cy={-90} r={120} fill="#f9dcca" stroke={OL} strokeWidth={8} />
			<path d="M -120 -150 Q -40 -260 60 -190 Q 20 -150 -20 -160 Q -60 -130 -120 -150 Z" fill="#8a6ca6" stroke={OL} strokeWidth={6} />
			<path d="M -30 -240 q 20 -50 50 -20" stroke="#8a6ca6" strokeWidth={16} fill="none" strokeLinecap="round" />
			<path d="M -70 -90 q 16 -20 32 0 M 10 -90 q 16 -20 32 0" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
			<path d="M -50 -40 q 30 34 60 0 Z" fill="#c0384e" stroke={OL} strokeWidth={5} />
			<ellipse cx={-90} cy={-56} rx={22} ry={12} fill="#f2546c" opacity={0.45} />
			<ellipse cx={50} cy={-56} rx={22} ry={12} fill="#f2546c" opacity={0.45} />
			{/* duck */}
			<g transform={`translate(170 ${-20 + Math.sin(t * 3) * 6})`}>
				<ellipse cx={0} cy={0} rx={60} ry={40} fill="#f4c94c" stroke={OL} strokeWidth={6} />
				<circle cx={40} cy={-40} r={30} fill="#f4c94c" stroke={OL} strokeWidth={6} />
				<path d="M 66 -40 l 26 6 l -26 8 Z" fill="#f08a3c" stroke={OL} strokeWidth={4} />
				<circle cx={46} cy={-48} r={5} fill={OL} />
			</g>
		</g>
		<Tx x={540} y={1300} s={56} c="#9a7ad8" rot={-2}>Дашенька, 3 годика 💜</Tx>
	</g>
);
/* the district map on whatman paper; k = how much is drawn (0..1), pair = the two figures under the umbrella */
export const DistrictMap: React.FC<{k?: number; pair?: number}> = ({k = 1, pair = 0}) => (
	<g>
		<R x={-420} y={-300} w={840} h={600} f="#fffaf2" r={6} sw={8} s={OL} />
		<g strokeLinecap="round" fill="none">
			<path d="M -380 -60 L 380 -60 M -100 -280 L -100 280 M 200 -280 L 200 280" stroke="#d8d0c4" strokeWidth={34} strokeDasharray={`${1200 * k} 2000`} />
		</g>
		{k > 0.3 && <g><R x={-360} y={-260} w={180} h={150} f="#f6c6d8" sw={5} s={OL} /><Tx x={-270} y={-170} s={30}>ШКОЛА</Tx></g>}
		{k > 0.55 && <g><R x={-30} y={40} w={170} h={200} f="#c9b6ea" sw={5} s={OL} /><Tx x={55} y={150} s={30}>ДОМ</Tx></g>}
		{k > 0.75 && <g><R x={240} y={-240} w={140} h={120} f="#bfe8cc" sw={5} s={OL} /><Tx x={310} y={-170} s={26}>ПАРК</Tx></g>}
		{k > 0.85 && <g transform="translate(260 40)">
			<rect x={-60} y={-50} width={140} height={14} fill="#5a86c8" stroke={OL} strokeWidth={3} />
			<line x1={-50} y1={-36} x2={-50} y2={40} stroke={OL} strokeWidth={5} />
			<line x1={70} y1={-36} x2={70} y2={40} stroke={OL} strokeWidth={5} />
			<Tx x={10} y={80} s={22}>ОСТАНОВКА</Tx>
			{pair > 0 && <g opacity={pair} transform="translate(10 -6)">
				<path d="M -34 -20 Q 0 -60 34 -20 Z" fill="#5a86c8" stroke={OL} strokeWidth={3} />
				<line x1={0} y1={-20} x2={0} y2={10} stroke={OL} strokeWidth={3} />
				<circle cx={-12} cy={0} r={7} fill="#8a6ca6" stroke={OL} strokeWidth={2} />
				<circle cx={12} cy={0} r={7} fill="#bb8d4a" stroke={OL} strokeWidth={2} />
				<path d="M -16 8 l 0 18 M 16 8 l 0 18" stroke={OL} strokeWidth={4} />
				<path d="M -14 -10 l 3 6 l 6 0 l -5 4 l 2 6 l -6 -4 l -6 4 l 2 -6 l -5 -4 l 6 0 Z" fill="#f4c94c" transform="scale(0.6) translate(-14 -6)" />
			</g>}
		</g>}
	</g>
);
export const Ticket: React.FC = () => (
	<g>
		<R x={-300} y={-140} w={600} h={280} f="#fff2c8" r={14} sw={8} s={OL} />
		<line x1={140} y1={-140} x2={140} y2={140} stroke={OL} strokeWidth={4} strokeDasharray="14 10" />
		<Tx x={-80} y={-70} s={34} c="#8a6a52">АВТОБУС № 214</Tx>
		<Tx x={-80} y={20} s={64}>СОСНОВКА</Tx>
		<Tx x={-80} y={86} s={28} c="#8a6a52">отпр. 27.12 · 08:40</Tx>
		<Tx x={220} y={10} s={40} c="#d6455a" rot={-90}>МЕСТО 7</Tx>
	</g>
);
export const Plush: React.FC = () => (
	<g>
		<ellipse cx={0} cy={30} rx={50} ry={46} fill="#f6c6d8" stroke={OL} strokeWidth={5} />
		<circle cx={0} cy={-34} r={38} fill="#f6c6d8" stroke={OL} strokeWidth={5} />
		<ellipse cx={-18} cy={-90} rx={12} ry={34} fill="#f6c6d8" stroke={OL} strokeWidth={5} />
		<ellipse cx={18} cy={-90} rx={12} ry={34} fill="#f6c6d8" stroke={OL} strokeWidth={5} />
		<circle cx={-12} cy={-38} r={5} fill={OL} /><circle cx={12} cy={-38} r={5} fill={OL} />
		<path d="M -6 -24 q 6 6 12 0" stroke={OL} strokeWidth={3} fill="none" />
	</g>
);
export const Box: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -150 -100 L 150 -100 L 130 100 L -130 100 Z" fill="#d8b088" stroke={OL} strokeWidth={8} />
		<path d="M -150 -100 L -190 -150 L 110 -150 L 150 -100 Z" fill="#c89a70" stroke={OL} strokeWidth={6} />
		<Tx x={0} y={20} s={30} c="#8a6a52">ХЛАМ</Tx>
	</g>
);
