import React from 'react';
import {HEART, OL, R, Tx} from './ZontSets';

/* «Сосед по парте» 1: held props. "Prop space": origin = centre of the holding palm, px of a figure at s = 0.25
   (Fig in the film scales it with the figure). NotebookPage is a full-screen insert (1080×1920). */

const PEN = '#4a4450'; // pencil grey
const PINK = '#f26a9a';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- thermos: pink with hearts, ~150 tall, ~56 wide. The palm is at its middle. open 1 = cap off ---------- */
export const Thermos: React.FC<{open?: number}> = ({open = 0}) => {
	const capY = -82 - clamp(open) * 60;
	return (
		<g>
			{/* body */}
			<path d="M -28 -66 L 28 -66 L 30 70 Q 30 80 20 80 L -20 80 Q -30 80 -30 70 Z" fill="#f6a8c4" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 14 -60 L 16 72" stroke="#ffd8e6" strokeWidth={6} strokeLinecap="round" />
			<rect x={-30} y={52} width={60} height={14} fill="#e886a8" stroke={OL} strokeWidth={4} />
			{[[-10, -30], [12, -6], [-8, 22]].map(([x, y], i) => <path key={i} d={HEART} transform={`translate(${x} ${y}) scale(0.42)`} fill="#e83a6e" stroke={OL} strokeWidth={5} />)}
			{/* neck */}
			<rect x={-20} y={-80} width={40} height={16} rx={3} fill="#d6d2da" stroke={OL} strokeWidth={4} />
			{open > 0.6 && <ellipse cx={0} cy={-80} rx={14} ry={4} fill="#3a2418" />}
			{/* cap (also the cup) */}
			<g opacity={1 - clamp((open - 0.6) / 0.4)}>
				<path d={`M -24 ${capY} L 24 ${capY} L 22 ${capY - 26} Q 0 ${capY - 32} -22 ${capY - 26} Z`} fill="#e83a6e" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				<path d={`M -16 ${capY - 8} L 16 ${capY - 8}`} stroke="#b82a56" strokeWidth={3} />
			</g>
		</g>
	);
};

/* ---------- the thermos cap as a cup of cocoa. half width ~30, ~50 tall, origin = middle of the cup ---------- */
export const ThermoCup: React.FC<{t?: number; steam?: number; fill?: number}> = ({t = 0, steam = 1, fill = 1}) => {
	const lvl = -18 + (1 - clamp(fill)) * 34;
	return (
		<g>
			<path d="M -30 -22 L 30 -22 L 24 26 Q 0 32 -24 26 Z" fill="#e83a6e" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M -27 -6 L 27 -6" stroke="#b82a56" strokeWidth={3} />
			{fill > 0.05 && <ellipse cx={0} cy={lvl} rx={26 - (lvl + 18) * 0.1} ry={6} fill="#7a4a30" stroke={OL} strokeWidth={3} />}
			<ellipse cx={0} cy={-22} rx={30} ry={7} fill="none" stroke={OL} strokeWidth={5} />
			{steam > 0 && [-12, 4, 18].map((x, i) => {
				const ph = (t * 0.8 + i * 0.37) % 1;
				return (
					<path key={i} d={`M ${x} ${-30 - ph * 40} q 10 -12 0 -24 q -10 -12 0 -24`} stroke="#fffaf2" strokeWidth={5} fill="none" strokeLinecap="round"
						opacity={steam * (1 - ph) * 0.9} transform={`translate(${Math.sin(t * 2 + i) * 4} 0)`} />
				);
			})}
		</g>
	);
};

/* ---------- a tiny Mira sketch (pencil + pink colour pencil on the hair). box ~ -150..150 ---------- */
const MiraSketch: React.FC<{kind: 'lesson' | 'window' | 'laugh'; sw?: number}> = ({kind, sw = 5}) => {
	const eyes = kind === 'laugh'
		? <path d="M -52 -6 q 20 -18 40 0 M 12 -6 q 20 -18 40 0" stroke={PEN} strokeWidth={sw} fill="none" strokeLinecap="round" />
		: (
			<g>
				{[-1, 1].map((d) => (
					<g key={d}>
						<ellipse cx={d * 32} cy={-2} rx={16} ry={22} fill="#fffdf8" stroke={PEN} strokeWidth={sw} />
						<ellipse cx={d * 32 + (kind === 'window' ? 6 : 0)} cy={4} rx={10} ry={14} fill="#e88aa8" opacity={0.7} />
						<circle cx={d * 32 - 5 + (kind === 'window' ? 6 : 0)} cy={-6} r={4} fill="#fff" />
						<path d={`M ${d * 32 - 18} -24 l ${d * -6} -6 M ${d * 32 + 16 * d} -22 l ${d * 8} -6`} stroke={PEN} strokeWidth={sw * 0.6} />
					</g>
				))}
			</g>
		);
	const mouth = kind === 'laugh'
		? <path d="M -22 40 Q 0 72 22 40 Z" fill="#f4a0b4" stroke={PEN} strokeWidth={sw} strokeLinejoin="round" />
		: kind === 'lesson' ? <path d="M -8 44 q 8 6 16 0" stroke={PEN} strokeWidth={sw} fill="none" strokeLinecap="round" />
		: <path d="M -10 44 q 10 4 20 -2" stroke={PEN} strokeWidth={sw} fill="none" strokeLinecap="round" />;
	return (
		<g strokeLinecap="round" strokeLinejoin="round">
			{/* back hair: long, coloured with pink pencil */}
			<path d="M -74 -90 C -96 -40 -102 40 -110 110 L -96 150 L 96 150 L 110 110 C 102 40 96 -40 74 -90 Z" fill="#f4b4c8" opacity={0.7} />
			<path d="M -74 -60 C -96 -40 -102 40 -110 110 L -96 150 M 74 -60 C 96 -40 102 40 110 110 L 96 150" stroke={PEN} strokeWidth={sw} fill="none" />
			{[-70, -40, 40, 70].map((x) => <path key={x} d={`M ${x} 30 q ${x > 0 ? 6 : -6} 50 ${x > 0 ? 2 : -2} 110`} stroke="#d6809c" strokeWidth={3} fill="none" />)}
			{/* shoulders */}
			{kind !== 'laugh' && <path d="M -110 150 Q -90 96 -30 90 L 30 90 Q 90 96 110 150" stroke={PEN} strokeWidth={sw} fill="#fffdf8" />}
			{kind !== 'laugh' && <path d="M -12 92 L 0 116 L 12 92" stroke="#c8304a" strokeWidth={sw} fill="none" />}
			{/* face */}
			<path d="M -70 -60 L -66 10 Q -56 60 0 74 Q 56 60 66 10 L 70 -60 Z" fill="#fffdf8" stroke={PEN} strokeWidth={sw} />
			<path d="M -74 -54 C -76 -118 -36 -132 0 -132 C 36 -132 76 -118 74 -54 L 54 -40 L 40 -70 L 22 -36 L 4 -68 L -16 -38 L -32 -70 L -50 -40 Z" fill="#f4b4c8" stroke={PEN} strokeWidth={sw} />
			{eyes}
			<path d="M 2 18 q -3 8 2 12" stroke={PEN} strokeWidth={sw * 0.7} fill="none" />
			{mouth}
			{[-1, 1].map((d) => <ellipse key={d} cx={d * 46} cy={30} rx={14} ry={7} fill="#f4a0b4" opacity={0.6} />)}
			{/* per drawing: hand on the chin (lesson), window frame (window), sparkles (laugh) */}
			{kind === 'lesson' && <path d="M 30 150 Q 40 90 52 64 Q 70 52 74 74 Q 70 92 56 96" stroke={PEN} strokeWidth={sw} fill="#fffdf8" />}
			{kind === 'window' && <g stroke={PEN} strokeWidth={sw} fill="none"><rect x={-150} y={-160} width={300} height={320} /><path d="M 0 -160 L 0 -110 M -150 -20 L -110 -20 M 110 -20 L 150 -20" /><path d="M -140 -150 l 40 0 l -30 80" stroke="#9ab8d6" /></g>}
			{kind === 'laugh' && <g stroke={PEN} strokeWidth={sw * 0.8}>{[[-120, -100], [120, -80], [130, 60]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 16} L ${x} ${y + 16} M ${x - 16} ${y} L ${x + 16} ${y}`} />)}</g>}
		</g>
	);
};

/* ---------- Egor's notebook as a held thing: closed 160×120 (grey-blue, doodles), open = two pages with tiny sketches ---------- */
export const Notebook: React.FC<{open?: number}> = ({open = 0}) => {
	const k = clamp(open);
	return (
		<g>
			{k < 0.5 ? (
				<g>
					<R x={-80} y={-60} w={160} h={120} f="#7a8aa6" r={5} sw={5} s={OL} />
					<rect x={-80} y={-60} width={14} height={120} fill="#5e6e8a" />
					<R x={-40} y={-36} w={92} h={34} f="#fffaf2" r={4} sw={3} s={OL} />
					<path d="M -32 -24 L 40 -24 M -32 -12 L 26 -12" stroke="#9aaccc" strokeWidth={3} />
					<path d="M -30 20 q 10 -16 20 0 t 20 0 M 30 30 l 10 -10 l 10 10" stroke="#dfe6f2" strokeWidth={3} fill="none" strokeLinecap="round" />
					<path d={HEART} transform="translate(46 22) scale(0.3)" fill="none" stroke="#dfe6f2" strokeWidth={8} />
				</g>
			) : (
				<g transform={`scale(${(k - 0.5) * 2} 1)`}>
					<R x={-160} y={-60} w={160} h={120} f="#fffaf2" r={3} sw={5} s={OL} />
					<R x={0} y={-60} w={160} h={120} f="#fffaf2" r={3} sw={5} s={OL} />
					{Array.from({length: 7}).map((_, i) => <path key={i} d={`M -150 ${-44 + i * 16} L -10 ${-44 + i * 16} M 10 ${-44 + i * 16} L 150 ${-44 + i * 16}`} stroke="#c8d8ec" strokeWidth={2} />)}
					<g transform="translate(-80 0) scale(0.32)"><MiraSketch kind="lesson" sw={9} /></g>
					<g transform="translate(80 0) scale(0.32)"><MiraSketch kind="laugh" sw={9} /></g>
				</g>
			)}
		</g>
	);
};

/* ---------- the open notebook, full screen: three sketches of Mira, then her heart «Мира + Егор» ---------- */
const HEART_PTS: [number, number][] = Array.from({length: 121}).map((_, i) => {
	// start at the top dip and go round clockwise
	const th = Math.PI + (i / 120) * Math.PI * 2;
	const x = 16 * Math.pow(Math.sin(th), 3);
	const y = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th));
	return [x * 9, y * 9];
});
export const NotebookPage: React.FC<{t: number; reveal?: number; heart?: number}> = ({t, reveal = 1, heart = 0}) => {
	const sk = (i: number) => clamp((reveal - i / 3) * 3 / 0.6);
	const hk = clamp(heart);
	const n = Math.max(1, Math.round(hk * (HEART_PTS.length - 1)));
	const pts = HEART_PTS.slice(0, n + 1);
	const tip = pts[pts.length - 1];
	const txt = clamp((hk - 0.75) / 0.25);
	const HX = 790, HY = 1330;
	return (
		<g>
			{/* desk */}
			<rect x={0} y={0} width={1080} height={1920} fill="#b88a64" />
			{Array.from({length: 14}).map((_, i) => <path key={i} d={`M 0 ${i * 150 + 40} q 540 ${(i % 2 ? 30 : -30)} 1080 0`} stroke="#a47a56" strokeWidth={6} fill="none" opacity={0.6} />)}
			<path d="M 60 1780 l 180 -40 M 900 140 l 120 30" stroke="#8e6644" strokeWidth={5} />
			{/* pencil case + eraser at the edges */}
			<g transform="translate(120 230) rotate(-8)"><R x={-90} y={-40} w={260} h={80} f="#4a5060" r={30} sw={6} s={OL} /><path d="M -60 -36 L 140 -36" stroke="#e8e8e8" strokeWidth={6} /></g>
			<g transform="translate(960 1760) rotate(12)"><R x={-50} y={-26} w={100} h={52} f="#f6c6d8" r={8} sw={6} s={OL} /><rect x={-50} y={-26} width={40} height={52} fill="#9ab8d6" stroke={OL} strokeWidth={6} /></g>
			{/* notebook spread with shadow */}
			<g transform={`translate(540 960) rotate(${-2 + Math.sin(t * 0.4) * 0.3})`}>
				<rect x={-500} y={-700} width={1000} height={1400} rx={14} fill="#2a1c18" opacity={0.25} transform="translate(14 18)" />
				<R x={-500} y={-700} w={500} h={1400} f="#fffcf4" r={6} sw={8} s={OL} />
				<R x={0} y={-700} w={500} h={1400} f="#fffcf4" r={6} sw={8} s={OL} />
				{/* squared paper */}
				<g stroke="#cfe0f0" strokeWidth={2}>
					{Array.from({length: 33}).map((_, i) => <path key={'h' + i} d={`M -490 ${-660 + i * 42} L -10 ${-660 + i * 42} M 10 ${-660 + i * 42} L 490 ${-660 + i * 42}`} />)}
					{Array.from({length: 11}).map((_, i) => <path key={'v' + i} d={`M ${-470 + i * 42} -690 L ${-470 + i * 42} 690 M ${30 + i * 42} -690 L ${30 + i * 42} 690`} />)}
				</g>
				<path d="M 0 -700 L 0 700" stroke="#d8cdb8" strokeWidth={14} />
				<path d="M -440 -700 L -440 700" stroke="#f0a8b4" strokeWidth={3} />
				{Array.from({length: 12}).map((_, i) => <circle key={i} cx={0} cy={-640 + i * 116} r={9} fill="#c8bca4" stroke={OL} strokeWidth={3} />)}
			</g>
			{/* sketch 1: на уроке (left top), 2: у окна (left bottom), 3: смеётся (right top) */}
			{[
				{x: 300, y: 580, kind: 'lesson' as const, cap: 'на уроке', r: -3},
				{x: 300, y: 1230, kind: 'window' as const, cap: 'у окна', r: 2},
				{x: 790, y: 560, kind: 'laugh' as const, cap: 'смеётся', r: 3},
			].map((s, i) => {
				const k = sk(i);
				return k > 0 ? (
					<g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.r}) scale(${0.96 + 0.04 * k})`} opacity={k}>
						<g transform="scale(1.25)"><MiraSketch kind={s.kind} /></g>
						<Tx x={0} y={260} s={44} c={PEN}>{s.cap}</Tx>
					</g>
				) : null;
			})}
			{/* her heart, drawn stroke by stroke, then «Мира + Егор» inside */}
			{hk > 0 && (
				<g transform={`translate(${HX} ${HY})`}>
					<polyline points={pts.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={PINK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
					{hk > 0.98 && <path d={HEART} transform="translate(0 87) scale(5.5 6.5)" fill="#f8b8cc" opacity={0.3} />}
					{txt > 0 && (
						<g>
							<defs><clipPath id="nbtxt"><rect x={-130} y={-60} width={260 * txt} height={130} /></clipPath></defs>
							<g clipPath="url(#nbtxt)">
								<Tx x={0} y={-6} s={48} c="#d83a72" rot={-6}>Мира</Tx>
								<Tx x={0} y={52} s={48} c="#d83a72" rot={-6}>+ Егор</Tx>
							</g>
						</g>
					)}
					{/* her pink pen, tip on the stroke */}
					{hk < 1 && (
						<g transform={`translate(${tip[0]} ${tip[1]}) rotate(-35)`}>
							<rect x={-11} y={-210} width={22} height={190} rx={8} fill="#f6a8c4" stroke={OL} strokeWidth={5} />
							<path d="M -11 -22 L 11 -22 L 0 0 Z" fill="#fffaf2" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
							<rect x={-13} y={-200} width={26} height={30} rx={6} fill="#e83a6e" stroke={OL} strokeWidth={4} />
							<path d={HEART} transform="translate(0 -110) scale(0.3)" fill="#fffaf2" />
						</g>
					)}
				</g>
			)}
		</g>
	);
};

/* ---------- breakfast tray: ~240 wide, held with both hands at its ends (origin = middle of the tray) ---------- */
export const BreakfastTray: React.FC<{t?: number}> = ({t = 0}) => (
	<g strokeLinejoin="round">
		{/* tray seen a little from above */}
		<path d="M -120 -10 L 120 -10 L 108 26 L -108 26 Z" fill="#f2d2dc" stroke={OL} strokeWidth={5} />
		<path d="M -120 -10 L -128 -26 L 128 -26 L 120 -10" fill="#f8e2ea" stroke={OL} strokeWidth={5} />
		<path d="M -112 8 L 112 8" stroke="#e0b4c4" strokeWidth={3} />
		{/* plate with two heart pancakes and syrup */}
		<ellipse cx={-40} cy={-22} rx={56} ry={14} fill="#fffaf2" stroke={OL} strokeWidth={4} />
		<path d={HEART} transform="translate(-52 -30) scale(1.3 0.9)" fill="#e8b46a" stroke={OL} strokeWidth={3.5} />
		<path d={HEART} transform="translate(-30 -40) scale(1.3 0.9)" fill="#f0c47c" stroke={OL} strokeWidth={3.5} />
		<path d="M -40 -64 q -6 10 -2 18 q 4 6 0 14" stroke="#b84a2a" strokeWidth={5} fill="none" strokeLinecap="round" />
		<circle cx={-24} cy={-50} r={5} fill="#e83a4e" stroke={OL} strokeWidth={2} />
		{/* tea cup with steam */}
		<path d="M 30 -50 L 70 -50 L 66 -22 Q 50 -16 34 -22 Z" fill="#fffaf2" stroke={OL} strokeWidth={4} />
		<path d="M 70 -44 q 14 0 12 10 q -2 8 -14 6" fill="none" stroke={OL} strokeWidth={4} />
		<ellipse cx={50} cy={-50} rx={20} ry={5} fill="#b87a3e" stroke={OL} strokeWidth={3} />
		<path d={HEART} transform="translate(50 -34) scale(0.32)" fill="#f26a9a" />
		{[42, 56].map((x, i) => {
			const ph = (t * 0.7 + i * 0.5) % 1;
			return <path key={i} d={`M ${x} ${-60 - ph * 30} q 6 -8 0 -16 q -6 -8 0 -16`} stroke="#fffaf2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={(1 - ph) * 0.9} />;
		})}
		{/* a rose */}
		<path d="M 96 -24 Q 92 -44 100 -60" stroke="#4a8a4a" strokeWidth={4} fill="none" />
		<path d="M 96 -40 q -12 -2 -14 -12 q 10 0 14 12" fill="#6ab07a" stroke={OL} strokeWidth={2.5} />
		<circle cx={100} cy={-66} r={10} fill="#e83a5e" stroke={OL} strokeWidth={3} />
		<path d="M 94 -68 q 6 -6 12 0 q -6 4 -12 0" stroke="#a82446" strokeWidth={2.5} fill="none" />
	</g>
);

/* ---------- a pencil (~150 long, horizontal, palm at the middle) that snaps in two at snap → 1 ---------- */
export const SnapPencil: React.FC<{snap?: number}> = ({snap = 0}) => {
	const k = clamp(snap);
	const a = k * 28, dx = k * 10;
	const half = (sd: number) => (
		<g transform={`translate(${sd * dx} ${k * 6}) rotate(${sd * a})`}>
			{sd < 0 ? (
				<g>
					<path d="M 0 -9 L -54 -9 L -54 9 L 0 9" fill="#f4c94c" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<path d="M -54 -9 L -78 0 L -54 9 Z" fill="#f6dcb4" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<path d="M -70 -3 L -78 0 L -70 3 Z" fill={OL} />
					<path d="M -54 0 L 0 0" stroke="#e0aa2e" strokeWidth={3} />
				</g>
			) : (
				<g>
					<path d="M 0 -9 L 58 -9 L 58 9 L 0 9" fill="#f4c94c" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<rect x={58} y={-10} width={12} height={20} fill="#c8c4cc" stroke={OL} strokeWidth={4} />
					<path d="M 70 -10 L 80 -10 Q 86 0 80 10 L 70 10 Z" fill="#f6a8b8" stroke={OL} strokeWidth={4} />
					<path d="M 0 0 L 58 0" stroke="#e0aa2e" strokeWidth={3} />
				</g>
			)}
			{/* jagged break */}
			{k > 0.05 && <path d={`M 0 -9 L ${sd * 4} -4 L ${-sd * 2} 0 L ${sd * 5} 4 L 0 9`} fill="#f6dcb4" stroke={OL} strokeWidth={3} strokeLinejoin="round" />}
		</g>
	);
	return (
		<g>
			{k < 0.05 ? (
				<g>
					<path d="M -54 -9 L 58 -9 L 58 9 L -54 9 Z" fill="#f4c94c" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<path d="M -54 -9 L -78 0 L -54 9 Z" fill="#f6dcb4" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<path d="M -70 -3 L -78 0 L -70 3 Z" fill={OL} />
					<rect x={58} y={-10} width={12} height={20} fill="#c8c4cc" stroke={OL} strokeWidth={4} />
					<path d="M 70 -10 L 80 -10 Q 86 0 80 10 L 70 10 Z" fill="#f6a8b8" stroke={OL} strokeWidth={4} />
					<path d="M -54 0 L 58 0" stroke="#e0aa2e" strokeWidth={3} />
				</g>
			) : (
				<g>{half(-1)}{half(1)}</g>
			)}
			{/* splinters flying off */}
			{k > 0.05 && k < 1.01 && [[-1, -1.2], [1, -1.5], [0.3, -2], [-0.6, -1.8], [0.9, -0.6]].map(([vx, vy], i) => {
				const p = clamp(k * 1.4 - i * 0.05);
				return <path key={i} d="M -4 -1 L 4 1" stroke="#e0b47a" strokeWidth={4} strokeLinecap="round"
					transform={`translate(${vx * p * 46} ${vy * p * 40 + p * p * 30}) rotate(${i * 70 + p * 200})`} opacity={1 - p * 0.7} />;
			})}
		</g>
	);
};
