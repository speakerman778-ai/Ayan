import React from 'react';
import {hash} from '../../lib';
import {COND} from '../antarctica/Dusk';
import {LW, OL, SH} from '../antarctica/KidRig';

/**
 * «Окно напротив»: two apartment blocks at dusk in the «Сумерки» look.
 * Left: Sonya's block in cross-section. Right: the block opposite (facade).
 * `night` 0 = evening (frame 1), 1 = late, rooms dark (frame 2).
 */

export const LIT = '#f0c070';
export const LIT_HI = '#f7d998';
export const DARKWIN = '#2a2530';

export const mix = (a: string, b: string, k: number) => {
	const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
	const A = p(a);
	const B = p(b);
	return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};

/** Sky with stars, thin moon and a far skyline. */
export const Sky: React.FC<{t: number; night: number}> = ({t, night}) => (
	<g>
		<defs>
			<linearGradient id="okSky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={mix('#2a2236', '#14121c', night)} />
				<stop offset="0.55" stopColor={mix('#4e3846', '#231d2a', night)} />
				<stop offset="0.85" stopColor={mix('#8d5c42', '#3a2a2c', night)} />
			</linearGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#okSky)" />
		{Array.from({length: 30}).map((_, i) => (
			<circle key={i} cx={hash(i + 11) * 1080} cy={hash(i + 40) * 900} r={1.6 + hash(i) * 2} fill="#f2e6cc" opacity={(0.25 + 0.35 * night) * (0.6 + 0.4 * Math.sin(t * 2 + i))} />
		))}
		{/* far skyline */}
		<path d="M 560 1700 L 560 1240 L 600 1240 L 600 1180 L 650 1180 L 650 1700 Z" fill={mix('#4a3438', '#221c24', night)} />
		{Array.from({length: 6}).map((_, i) => (
			<rect key={i} x={572 + (i % 2) * 36} y={1210 + Math.floor(i / 2) * 60} width={14} height={18} fill={LIT} opacity={hash(i + 3) > 0.4 ? 0.7 : 0.15} />
		))}
	</g>
);

/* ------------------------------------------------------------------ */
/* Facade of the block opposite (local coords: x 0..520, base y = 0)  */
/* ------------------------------------------------------------------ */
export const FH_R = 250;
export const COLS = [40, 190, 340];
export const WIN_W = 104;
export const WIN_H = 132;
const winY = (floor: number) => -floor * FH_R + 70; // top of window, floor 1..7

type WinKind = 'curtain' | 'plants' | 'person' | 'tv' | 'lamp' | 'blinds' | 'dark';
const KINDS: WinKind[] = ['curtain', 'plants', 'lamp', 'person', 'blinds', 'tv', 'curtain', 'plants'];

const WinPane: React.FC<{x: number; y: number; kind: WinKind; t: number; seed: number; night: number}> = ({x, y, kind, t, seed, night}) => {
	const dark = kind === 'dark';
	const tv = kind === 'tv';
	const base = dark ? DARKWIN : tv ? '#7d9ab8' : LIT;
	const cur = ['#b5503e', '#5f7d6a', '#8a6aa0', '#c08a3a', '#4f6a8a'][Math.floor(hash(seed + 5) * 5)];
	return (
		<g>
			{!dark && <rect x={x - 26} y={y - 26} width={WIN_W + 52} height={WIN_H + 52} rx={30} fill={tv ? '#9ec0e8' : '#f0b860'} opacity={0.13 + night * 0.05} />}
			<rect x={x} y={y} width={WIN_W} height={WIN_H} fill={base} />
			{!dark && <rect x={x} y={y} width={WIN_W} height={WIN_H * 0.45} fill={LIT_HI} opacity={tv ? 0 : 0.5} />}
			{tv && <rect x={x} y={y} width={WIN_W} height={WIN_H} fill="#c6dcf5" opacity={0.25 + 0.2 * Math.sin(t * 9 + seed)} />}
			{kind === 'curtain' && (
				<g>
					<path d={`M ${x} ${y} L ${x + 30} ${y} Q ${x + 22} ${y + 70} ${x + 34} ${y + WIN_H} L ${x} ${y + WIN_H} Z`} fill={cur} />
					<path d={`M ${x + WIN_W} ${y} L ${x + WIN_W - 30} ${y} Q ${x + WIN_W - 22} ${y + 70} ${x + WIN_W - 34} ${y + WIN_H} L ${x + WIN_W} ${y + WIN_H} Z`} fill={cur} />
				</g>
			)}
			{kind === 'plants' && (
				<g fill="#4a5a3a">
					<rect x={x + 14} y={y + WIN_H - 22} width={20} height={20} fill="#9a5a3a" />
					<path d={`M ${x + 24} ${y + WIN_H - 22} q -18 -30 -6 -48 q 10 18 6 48 q 8 -36 22 -40 q 0 26 -22 40`} />
					<rect x={x + 64} y={y + WIN_H - 18} width={18} height={16} fill="#9a5a3a" />
					<circle cx={x + 73} cy={y + WIN_H - 30} r={14} />
				</g>
			)}
			{kind === 'lamp' && (
				<g>
					<line x1={x + 52} y1={y} x2={x + 52} y2={y + 34} stroke="#3a2a22" strokeWidth={3} />
					<path d={`M ${x + 34} ${y + 54} L ${x + 70} ${y + 54} L ${x + 62} ${y + 34} L ${x + 42} ${y + 34} Z`} fill="#b5503e" />
					<rect x={x} y={y + WIN_H - 30} width={WIN_W} height={30} fill="#c99850" opacity={0.6} />
				</g>
			)}
			{kind === 'person' && (
				<g fill="#7a5040" opacity={0.85}>
					<circle cx={x + 60 + Math.sin(t * 0.8 + seed) * 6} cy={y + 62} r={17} />
					<path d={`M ${x + 34 + Math.sin(t * 0.8 + seed) * 6} ${y + WIN_H} Q ${x + 36} ${y + 84} ${x + 60} ${y + 82} Q ${x + 84} ${y + 84} ${x + 86 + Math.sin(t * 0.8 + seed) * 6} ${y + WIN_H} Z`} />
				</g>
			)}
			{kind === 'blinds' && Array.from({length: 7}).map((_, i) => <line key={i} x1={x} y1={y + 10 + i * 17} x2={x + WIN_W} y2={y + 10 + i * 17} stroke="#c99a50" strokeWidth={4} />)}
			{tv && <rect x={x + 22} y={y + WIN_H - 34} width={60} height={34} fill="#5a4a52" />}
			{/* frame + mullion */}
			<rect x={x} y={y} width={WIN_W} height={WIN_H} fill="none" stroke={OL} strokeWidth={LW} />
			<line x1={x + WIN_W * 0.5} y1={y} x2={x + WIN_W * 0.5} y2={y + WIN_H} stroke={OL} strokeWidth={3.5} />
			<line x1={x} y1={y + 44} x2={x + WIN_W * 0.5} y2={y + 44} stroke={OL} strokeWidth={3} />
			{/* sill */}
			<rect x={x - 8} y={y + WIN_H} width={WIN_W + 16} height={10} fill="#9a8a7a" stroke={OL} strokeWidth={3.5} />
		</g>
	);
};

/** Dark window of the watcher: faint silhouette + a lens glint. */
const WatchWin: React.FC<{x: number; y: number; t: number; glint: number; night: number}> = ({x, y, t, glint, night}) => (
	<g>
		<rect x={x} y={y} width={WIN_W} height={WIN_H} fill="#1c1820" />
		{/* faint silhouette: head + shoulders + binoculars */}
		<g opacity={0.35 + 0.25 * night} fill="#3a3238">
			<circle cx={x + 46} cy={y + 58} r={19} />
			<path d={`M ${x + 12} ${y + WIN_H} Q ${x + 14} ${y + 84} ${x + 46} ${y + 80} Q ${x + 80} ${y + 84} ${x + 84} ${y + WIN_H} Z`} />
			<rect x={x + 46} y={y + 50} width={30} height={16} rx={6} />
		</g>
		{glint > 0 && (
			<g opacity={glint}>
				<circle cx={x + 72} cy={y + 58} r={34} fill="#fff4d6" opacity={0.16} />
				<circle cx={x + 72} cy={y + 58} r={14} fill="#fff4d6" opacity={0.4} />
				<path d={`M ${x + 72} ${y + 38} L ${x + 75} ${y + 55} L ${x + 92} ${y + 58} L ${x + 75} ${y + 61} L ${x + 72} ${y + 78} L ${x + 69} ${y + 61} L ${x + 52} ${y + 58} L ${x + 69} ${y + 55} Z`} fill="#fffaf0" />
				<circle cx={x + 72} cy={y + 58} r={4.5} fill="#fff" />
			</g>
		)}
		<rect x={x} y={y} width={WIN_W} height={WIN_H} fill="none" stroke={OL} strokeWidth={LW} />
		<line x1={x + WIN_W * 0.5} y1={y} x2={x + WIN_W * 0.5} y2={y + WIN_H} stroke={OL} strokeWidth={3.5} opacity={0.6} />
		<rect x={x - 8} y={y + WIN_H} width={WIN_W + 16} height={10} fill="#9a8a7a" stroke={OL} strokeWidth={3.5} />
	</g>
);

export const Facade: React.FC<{x: number; y: number; s?: number; t: number; night: number; glint?: number; allLit?: boolean; floors?: number}> = ({
	x,
	y,
	s = 1,
	t,
	night,
	glint = 0,
	allLit = false,
	floors = 7,
}) => {
	const top = -floors * FH_R - 40;
	const wall = mix('#7c6a5c', '#4e4440', night);
	const wallSh = mix('#6a594d', '#433a37', night);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{/* body */}
			<rect x={0} y={top} width={560} height={-top} fill={wall} stroke={OL} strokeWidth={LW} />
			<rect x={470} y={top} width={90} height={-top} fill={wallSh} />
			{/* panel seams */}
			{Array.from({length: floors}).map((_, f) => (
				<line key={f} x1={0} y1={-(f + 1) * FH_R + 14} x2={560} y2={-(f + 1) * FH_R + 14} stroke={OL} strokeWidth={3} opacity={0.35} />
			))}
			{[150, 300, 450].map((xx) => (
				<line key={xx} x1={xx + 6} y1={top} x2={xx + 6} y2={-FH_R} stroke={OL} strokeWidth={2.5} opacity={0.22} />
			))}
			{/* parapet + roof stuff */}
			<rect x={-10} y={top - 26} width={580} height={30} fill={wallSh} stroke={OL} strokeWidth={LW} />
			<line x1={420} y1={top - 26} x2={420} y2={top - 130} stroke={OL} strokeWidth={6} />
			<path d={`M 392 ${top - 104} L 448 ${top - 104} M 400 ${top - 80} L 440 ${top - 80}`} stroke={OL} strokeWidth={5} />
			<circle cx={420} cy={top - 132} r={7} fill="#e0503a" opacity={Math.sin(t * 3) > 0 ? 1 : 0.3} />
			<ellipse cx={120} cy={top - 50} rx={36} ry={24} fill="#9a958c" stroke={OL} strokeWidth={4} transform={`rotate(-25 120 ${top - 50})`} />
			{/* windows floors 2..floors */}
			{Array.from({length: floors - 1}).map((_, fi) => {
				const f = fi + 2;
				return COLS.map((cx, c) => {
					const wy = winY(f);
					if (f === 5 && c === 1) return <WatchWin key={`${f}${c}`} x={cx} y={wy} t={t} glint={glint} night={night} />;
					const seed = f * 7 + c * 3;
					const k0: WinKind = !allLit && hash(seed + 1) < 0.22 ? 'dark' : KINDS[Math.floor(hash(seed) * KINDS.length)];
					const k: WinKind = allLit && k0 === 'tv' ? 'lamp' : k0;
					return <WinPane key={`${f}${c}`} x={cx} y={wy} kind={k} t={t} seed={seed} night={night} />;
				});
			})}
			{/* stairwell slit windows (подъезд) */}
			{Array.from({length: floors - 1}).map((_, fi) => (
				<g key={fi}>
					<rect x={490} y={-(fi + 2) * FH_R + 40} width={44} height={70} fill={LIT} opacity={0.75} stroke={OL} strokeWidth={4} />
				</g>
			))}
			{/* balconies */}
			{[3, 6].map((f) => (
				<g key={f}>
					<rect x={COLS[2] - 16} y={winY(f) + 86} width={WIN_W + 32} height={60} fill={wallSh} stroke={OL} strokeWidth={LW} />
					{Array.from({length: 6}).map((_, i) => (
						<line key={i} x1={COLS[2] - 2 + i * 23} y1={winY(f) + 92} x2={COLS[2] - 2 + i * 23} y2={winY(f) + 140} stroke={OL} strokeWidth={2.5} opacity={0.5} />
					))}
					<path d={`M ${COLS[2] - 10} ${winY(f) + 76} L ${COLS[2] + WIN_W + 10} ${winY(f) + 76}`} stroke={OL} strokeWidth={2} />
					{[0, 1, 2].map((i) => (
						<rect key={i} x={COLS[2] + i * 34} y={winY(f) + 76} width={22} height={28 + i * 4} fill={['#c9473a', '#e8dcc0', '#6a87a4'][i]} stroke={OL} strokeWidth={2.5} transform={`rotate(${Math.sin(t * 2 + i) * 4} ${COLS[2] + i * 34 + 11} ${winY(f) + 76})`} />
					))}
				</g>
			))}
			{/* air conditioners */}
			{[
				[COLS[0] + WIN_W + 8, 4],
				[COLS[1] + WIN_W + 30, 2],
				[COLS[0] + WIN_W + 8, 7],
			].map(([ax, f], i) => (
				<g key={i}>
					<rect x={ax} y={winY(f) + 64} width={44} height={36} rx={4} fill="#b8b2a8" stroke={OL} strokeWidth={3.5} />
					<circle cx={ax + 22} cy={winY(f) + 82} r={11} fill="none" stroke={OL} strokeWidth={2.5} />
				</g>
			))}
			{/* drain pipe right of the watcher's column */}
			<rect x={COLS[1] + WIN_W + 10} y={top} width={14} height={-top - 10} fill="#8a8780" stroke={OL} strokeWidth={3.5} />
			{Array.from({length: floors}).map((_, f) => (
				<rect key={f} x={COLS[1] + WIN_W + 6} y={-(f + 1) * FH_R + 30} width={22} height={10} fill="#76736c" stroke={OL} strokeWidth={2.5} />
			))}
			{/* ground floor: pharmacy + entrance 2 */}
			<rect x={0} y={-FH_R + 14} width={560} height={FH_R - 14} fill={mix('#6a5a50', '#3e3633', night)} stroke={OL} strokeWidth={LW} />
			<Pharmacy t={t} night={night} />
			{/* entrance 2 */}
			<rect x={440} y={-150} width={90} height={150} fill="#4a3a32" stroke={OL} strokeWidth={LW} />
			<rect x={452} y={-138} width={66} height={60} fill={LIT} opacity={0.5} stroke={OL} strokeWidth={3} />
			<circle cx={510} cy={-60} r={5} fill="#c9a050" />
			<path d="M 424 -170 L 546 -170 L 536 -152 L 434 -152 Z" fill="#5a4a42" stroke={OL} strokeWidth={4} />
			<circle cx={485} cy={-180} r={8} fill="#fff4d6" />
			<circle cx={485} cy={-180} r={26} fill="#fff4d6" opacity={0.25} />
			<rect x={538} y={-142} width={20} height={26} rx={3} fill="#3e5a8a" stroke={OL} strokeWidth={2.5} />
			<text x={548} y={-122} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={20} fill="#f2ead8">2</text>
			<rect x={-6} y={-6} width={572} height={12} fill="#5a524a" stroke={OL} strokeWidth={4} />
		</g>
	);
};

const Pharmacy: React.FC<{t: number; night: number}> = ({t}) => {
	const flick = 0.92 + 0.08 * Math.sin(t * 13);
	return (
		<g>
			{/* sign glow */}
			<rect x={-10} y={-246} width={400} height={120} rx={50} fill="#5fe0a0" opacity={0.12 * flick} />
			<rect x={30} y={-232} width={320} height={64} rx={10} fill="#1d2a24" stroke={OL} strokeWidth={LW} />
			<text x={190} y={-184} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} letterSpacing={6} fill="#8ff0bc" opacity={flick}>
				АПТЕКА
			</text>
			{/* green cross */}
			<g transform="translate(386 -200)">
				<circle r={44} fill="#5fe0a0" opacity={0.15 * flick} />
				<path d="M -10 -28 L 10 -28 L 10 -10 L 28 -10 L 28 10 L 10 10 L 10 28 L -10 28 L -10 10 L -28 10 L -28 -10 L -10 -10 Z" fill="#6fe8a6" stroke={OL} strokeWidth={4} opacity={flick} />
			</g>
			{/* shop window */}
			<rect x={24} y={-150} width={330} height={130} fill="#d8e8d0" opacity={0.85} />
			<rect x={24} y={-150} width={330} height={130} fill="#9ee0b8" opacity={0.25} />
			{[0, 1].map((r) => (
				<g key={r}>
					<rect x={34} y={-112 + r * 48} width={310} height={6} fill="#7a8a80" />
					{Array.from({length: 11}).map((_, i) => (
						<rect key={i} x={40 + i * 28} y={-140 + r * 48 + (i % 3) * 4} width={18} height={28 - (i % 3) * 4} fill={['#e07a6a', '#f2ead8', '#6aa0c0', '#e8c050'][(i + r) % 4]} stroke={OL} strokeWidth={2} />
					))}
				</g>
			))}
			<rect x={24} y={-150} width={330} height={130} fill="none" stroke={OL} strokeWidth={LW} />
			<line x1={190} y1={-150} x2={190} y2={-20} stroke={OL} strokeWidth={4} />
			{/* glow on the ground */}
			<ellipse cx={190} cy={10} rx={260} ry={30} fill="#5fe0a0" opacity={0.12} />
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* Left block in cross-section                                        */
/* ------------------------------------------------------------------ */
export const LX1 = 604; // outer face of the exterior wall
export const SLABS = [160, 550, 940, 1330];
export const GROUND = 1720;

const Slab: React.FC<{y: number; night: number}> = ({y, night}) => (
	<g>
		<rect x={-20} y={y - 13} width={LX1 + 20} height={26} fill={mix('#5e4e44', '#3a302b', night)} stroke={OL} strokeWidth={LW} />
		{Array.from({length: 16}).map((_, i) => (
			<line key={i} x1={i * 40} y1={y + 9} x2={i * 40 + 16} y2={y - 9} stroke={OL} strokeWidth={2.5} opacity={0.35} />
		))}
	</g>
);

const Baseboard: React.FC<{y: number; c: string}> = ({y, c}) => (
	<g>
		<rect x={-20} y={y - 34} width={LX1} height={34} fill={c} />
		<rect x={-20} y={y - 44} width={LX1} height={10} fill="#4a3426" opacity={0.6} />
	</g>
);

const Light: React.FC<{x: number; y: number; w: number; h: number; o?: number}> = ({x, y, w, h, o = 0.16}) => (
	<path d={`M ${x - 22} ${y} L ${x + 22} ${y} L ${x + w} ${y + h} L ${x - w} ${y + h} Z`} fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={o} />
);

/** Daisy print helper. */
const Daisy: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 9}) => (
	<g transform={`translate(${x} ${y})`}>
		{[0, 60, 120, 180, 240, 300].map((a) => (
			<ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.8} cy={Math.sin((a * Math.PI) / 180) * r * 0.8} rx={r * 0.55} ry={r * 0.36} transform={`rotate(${a} ${Math.cos((a * Math.PI) / 180) * r * 0.8} ${Math.sin((a * Math.PI) / 180) * r * 0.8})`} fill="#f4efe2" />
		))}
		<circle r={r * 0.38} fill="#e8b23a" />
	</g>
);

/** Curtain panel with daisies. open: 0 gathered .. 1 drawn. */
export const DaisyCurtain: React.FC<{x: number; y: number; w: number; h: number; t: number; night?: number; sway?: number; daisy?: number}> = ({x, y, w, h, t, night = 0, sway = 1, daisy}) => {
	const folds = Math.max(2, Math.round(w / 34));
	const sw = Math.sin(t * 1.6) * 3 * sway;
	const d = `M ${x} ${y} L ${x + w} ${y} Q ${x + w + sw} ${y + h * 0.6} ${x + w + sw * 1.6} ${y + h} L ${x + sw * 1.6} ${y + h} Q ${x + sw} ${y + h * 0.6} ${x} ${y} Z`;
	return (
		<g>
			<path d={d} fill={mix('#d8c49a', '#5a5048', night)} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			{Array.from({length: folds - 1}).map((_, i) => (
				<path key={i} d={`M ${x + ((i + 1) * w) / folds} ${y + 4} Q ${x + ((i + 1) * w) / folds + sw} ${y + h * 0.6} ${x + ((i + 1) * w) / folds + sw * 1.6} ${y + h - 4}`} stroke={mix('#b8a07a', '#40382f', night)} strokeWidth={7} fill="none" />
			))}
			<g opacity={daisy ?? 1 - night * 0.55}>
				{Array.from({length: Math.ceil(h / 46)}).map((_, r) =>
					Array.from({length: Math.max(1, Math.round(w / 40))}).map((__, c) => (
						<Daisy key={`${r}${c}`} x={x + 18 + c * 40 + (r % 2) * 14 + (sw * (r * 46)) / h} y={y + 24 + r * 46} r={w < 60 ? 7 : 9} />
					)),
				)}
			</g>
		</g>
	);
};

/** Sonya's room, floor 3 (y 563..927). */
export const SonyaRoom: React.FC<{t: number; night: number; lamp?: number}> = ({t, night, lamp = 1}) => {
	const T = 563;
	const B = 927;
	const wall = mix('#b69a8c', '#3a3034', night);
	const wallLine = mix('#a68a7e', '#332a2e', night);
	return (
		<g>
			<rect x={-20} y={T} width={LX1} height={B - T} fill={wall} />
			{Array.from({length: 15}).map((_, i) => (
				<line key={i} x1={i * 40 + 10} y1={T} x2={i * 40 + 10} y2={B - 40} stroke={wallLine} strokeWidth={10} />
			))}
			{/* garland */}
			<path d={`M 10 ${T + 18} Q 80 ${T + 44} 150 ${T + 20} Q 220 ${T + 44} 290 ${T + 20}`} fill="none" stroke={OL} strokeWidth={2.5} />
			{Array.from({length: 9}).map((_, i) => {
				const gx = 20 + i * 32;
				const gy = T + 22 + Math.abs(Math.sin(((i % 4.5) / 4.5) * Math.PI)) * 18;
				const on = (Math.sin(t * 3 + i * 1.7) + 1) / 2;
				return (
					<g key={i}>
						<circle cx={gx} cy={gy + 6} r={14} fill="#ffd98a" opacity={0.18 * on * (1 - night * 0.7)} />
						<circle cx={gx} cy={gy + 6} r={5} fill={['#ffd98a', '#f29a8a', '#a8d8b0'][i % 3]} opacity={(0.6 + 0.4 * on) * (1 - night * 0.6)} />
					</g>
				);
			})}
			{/* posters */}
			<g transform={`rotate(-4 50 ${T + 90})`}>
				<rect x={16} y={T + 48} width={74} height={96} fill={mix('#3e5a7a', '#1e2630', night)} stroke={OL} strokeWidth={4} />
				<circle cx={53} cy={T + 82} r={18} fill={mix('#e8b23a', '#4a3a20', night)} />
				<path d={`M 24 ${T + 136} L 44 ${T + 108} L 58 ${T + 124} L 70 ${T + 112} L 84 ${T + 136} Z`} fill={mix('#2a3a50', '#141a22', night)} />
				<circle cx={53} cy={T + 52} r={3} fill="#c9473a" />
			</g>
			<g transform={`rotate(3 270 ${T + 110})`}>
				<rect x={244} y={T + 62} width={56} height={74} fill={mix('#e6d2b0', '#3a342c', night)} stroke={OL} strokeWidth={4} />
				<text x={272} y={T + 92} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={16} fill={mix('#c9473a', '#40201c', night)}>
					K-POP
				</text>
				<path d={`M 258 ${T + 126} q 14 -22 28 0`} fill={mix('#8a6aa0', '#2a2030', night)} />
				<circle cx={272} cy={T + 108} r={8} fill={mix('#8a6aa0', '#2a2030', night)} />
			</g>
			{/* window on the back wall */}
			<rect x={318} y={T + 34} width={170} height={208} fill={mix('#3a2e3c', '#121018', night)} stroke={OL} strokeWidth={LW} />
			<rect x={326} y={T + 42} width={154} height={192} fill={mix('#6a4a4a', '#1b1822', night)} />
			<path d={`M 326 ${T + 160} L 360 ${T + 140} L 360 ${T + 234} L 326 ${T + 234} Z M 400 ${T + 234} L 400 ${T + 120} L 450 ${T + 120} L 450 ${T + 234} Z`} fill={mix('#3e2e34', '#14121a', night)} />
			{[
				[338, 180],
				[408, 140],
				[430, 140],
				[408, 180],
				[430, 200],
			].map(([wx, wy], i) => (
				<rect key={i} x={wx} y={T + wy} width={12} height={16} fill={LIT} opacity={0.85} />
			))}
			<line x1={403} y1={T + 42} x2={403} y2={T + 234} stroke={OL} strokeWidth={6} />
			<line x1={326} y1={T + 120} x2={403} y2={T + 120} stroke={OL} strokeWidth={4} />
			<path d={`M 332 ${T + 50} L 360 ${T + 50} L 336 ${T + 90} Z`} fill="#fff" opacity={0.12} />
			<rect x={310} y={T + 238} width={186} height={14} fill={mix('#e6dccb', '#3a3632', night)} stroke={OL} strokeWidth={4} />
			{/* plant + cactus on the sill */}
			<rect x={330} y={T + 210} width={26} height={28} fill="#b5603e" stroke={OL} strokeWidth={3.5} />
			<path d={`M 343 ${T + 210} q -24 -30 -10 -52 q 14 20 10 52 q 6 -38 26 -44 q 0 30 -26 44`} fill={mix('#6a8a4a', '#2a3424', night)} stroke={OL} strokeWidth={3} />
			<rect x={452} y={T + 216} width={22} height={22} fill="#d9c08a" stroke={OL} strokeWidth={3.5} />
			<rect x={455} y={T + 186} width={16} height={32} rx={8} fill={mix('#5f8a5a', '#24321f', night)} stroke={OL} strokeWidth={3} />
			{/* curtains open, gathered at the sides */}
			<rect x={300} y={T + 22} width={206} height={8} rx={4} fill="#5a3a26" stroke={OL} strokeWidth={3} />
			<DaisyCurtain x={292} y={T + 28} w={40} h={226} t={t} night={night} />
			<DaisyCurtain x={474} y={T + 28} w={40} h={226} t={t + 1} night={night} />
			{/* shelves right of the window */}
			{[T + 70, T + 160].map((sy, k) => (
				<g key={k}>
					<rect x={516} y={sy} width={62} height={10} fill="#7a5236" stroke={OL} strokeWidth={3.5} />
					{(k === 0 ? ['#c9473a', '#e8a93a', '#4f6a8a', '#8a6aa0'] : ['#5f7d6a', '#e8dcc0', '#b5503e']).map((c, i) => (
						<rect key={i} x={520 + i * 13} y={sy - 34 + (i % 2) * 6} width={11} height={34 - (i % 2) * 6} fill={mix(c, '#2a2428', night * 0.8)} stroke={OL} strokeWidth={2.5} />
					))}
				</g>
			))}
			<circle cx={566} cy={T + 142} r={12} fill={mix('#e8dcc0', '#3a3430', night)} stroke={OL} strokeWidth={3} />
			{/* desk */}
			<rect x={330} y={B - 112} width={244} height={14} fill="#8a5a36" stroke={OL} strokeWidth={4} />
			<rect x={340} y={B - 98} width={14} height={98} fill="#6e4628" stroke={OL} strokeWidth={3.5} />
			<rect x={490} y={B - 98} width={76} height={90} fill="#7a5034" stroke={OL} strokeWidth={4} />
			<line x1={496} y1={B - 54} x2={560} y2={B - 54} stroke={OL} strokeWidth={3} />
			<circle cx={528} cy={B - 76} r={4} fill="#c9a050" />
			<circle cx={528} cy={B - 32} r={4} fill="#c9a050" />
			{/* books + mug + laptop */}
			<rect x={360} y={B - 136} width={58} height={10} fill="#4f6a8a" stroke={OL} strokeWidth={2.5} />
			<rect x={364} y={B - 146} width={50} height={10} fill="#c9473a" stroke={OL} strokeWidth={2.5} />
			<rect x={430} y={B - 140} width={22} height={28} rx={4} fill="#e8dcc0" stroke={OL} strokeWidth={3} />
			<path d={`M 452 ${B - 132} q 10 0 10 8 q 0 8 -10 8`} fill="none" stroke={OL} strokeWidth={3} />
			{night < 0.5 &&
				[0, 1].map((i) => (
					<path key={i} d={`M ${436 + i * 8} ${B - 146 - ((t * 20 + i * 10) % 24)} q 6 -8 0 -16`} fill="none" stroke="#f2ead8" strokeWidth={2.5} opacity={0.5 - ((t * 20 + i * 10) % 24) / 60} />
				))}
			{/* desk lamp */}
			<path d={`M 548 ${B - 112} L 548 ${B - 120} L 530 ${B - 160} L 506 ${B - 168}`} fill="none" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<path d={`M 486 ${B - 152} L 520 ${B - 186} L 532 ${B - 168} Z`} fill="#c9473a" stroke={OL} strokeWidth={3.5} strokeLinejoin="round" />
			<rect x={534} y={B - 118} width={30} height={8} rx={3} fill="#3a2a22" />
			{lamp > 0 && (
				<g opacity={lamp}>
					<path d={`M 494 ${B - 160} L 516 ${B - 176} L 450 ${B - 112} L 360 ${B - 112} Z`} fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.3} />
					<circle cx={505} cy={B - 166} r={26} fill="#fff4d6" opacity={0.3} />
					<circle cx={505} cy={B - 166} r={7} fill="#fffaf0" />
				</g>
			)}
			{/* stool under the desk */}
			<rect x={380} y={B - 54} width={80} height={14} rx={5} fill="#5a4a6a" stroke={OL} strokeWidth={3.5} />
			<path d={`M 392 ${B - 40} L 386 ${B} M 448 ${B - 40} L 454 ${B}`} stroke={OL} strokeWidth={6} />
			{/* rug + slippers */}
			<Baseboard y={B} c={mix('#6e4a32', '#2e2420', night)} />
			<ellipse cx={330} cy={B - 10} rx={120} ry={12} fill={mix('#8a6aa0', '#2e2636', night)} stroke={OL} strokeWidth={3} />
			<ellipse cx={300} cy={B - 14} rx={14} ry={6} fill="#e8a0a8" stroke={OL} strokeWidth={2.5} />
			<ellipse cx={322} cy={B - 12} rx={14} ry={6} fill="#e8a0a8" stroke={OL} strokeWidth={2.5} />
			{/* ceiling lamp light */}
			{night < 0.5 && <Light x={180} y={T} w={260} h={B - T} o={0.08} />}
			{/* bed: headboard + mattress back */}
			<rect x={6} y={B - 190} width={26} height={170} rx={8} fill="#8a5a36" stroke={OL} strokeWidth={4} />
			<rect x={30} y={B - 110} width={270} height={40} rx={10} fill={mix('#e8dcc8', '#4a4440', night)} stroke={OL} strokeWidth={4} />
			<rect x={36} y={B - 150} width={74} height={44} rx={18} fill={mix('#f2ead8', '#544e48', night)} stroke={OL} strokeWidth={4} />
			<rect x={74} y={B - 142} width={52} height={38} rx={16} fill={mix('#e8a0a8', '#4a3438', night)} stroke={OL} strokeWidth={4} />
		</g>
	);
};

/** Blanket + bed front, drawn over Sonya's legs. */
export const BedFront: React.FC<{night: number}> = ({night}) => {
	const B = 927;
	return (
		<g>
			<path d={`M 96 ${B - 92} Q 150 ${B - 126} 214 ${B - 104} Q 260 ${B - 92} 300 ${B - 96} L 306 ${B - 40} L 40 ${B - 40} L 44 ${B - 84} Z`} fill={mix('#6a87a4', '#2a3240', night)} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			{[80, 140, 200, 260].map((xx) => (
				<path key={xx} d={`M ${xx} ${B - 92} L ${xx + 6} ${B - 42}`} stroke={mix('#55718c', '#222838', night)} strokeWidth={6} />
			))}
			<path d={`M 150 ${B - 116} Q 186 ${B - 108} 214 ${B - 104}`} stroke={mix('#8aa6c2', '#384458', night)} strokeWidth={6} fill="none" strokeLinecap="round" />
			<rect x={30} y={B - 44} width={280} height={30} rx={6} fill="#7a5034" stroke={OL} strokeWidth={4} />
			<rect x={36} y={B - 16} width={14} height={16} fill="#5a3a26" stroke={OL} strokeWidth={3} />
			<rect x={288} y={B - 16} width={14} height={16} fill="#5a3a26" stroke={OL} strokeWidth={3} />
			{/* plush bear on the bed */}
			<g transform={`translate(272 ${B - 104})`}>
				<circle cx={-10} cy={-28} r={8} fill="#a8784a" stroke={OL} strokeWidth={3} />
				<circle cx={10} cy={-28} r={8} fill="#a8784a" stroke={OL} strokeWidth={3} />
				<circle cx={0} cy={-16} r={16} fill="#b8865a" stroke={OL} strokeWidth={3.5} />
				<ellipse cx={0} cy={6} rx={18} ry={16} fill="#b8865a" stroke={OL} strokeWidth={3.5} />
				<circle cx={-5} cy={-18} r={2.5} fill={OL} />
				<circle cx={5} cy={-18} r={2.5} fill={OL} />
			</g>
		</g>
	);
};

/** Floor 4: grandma with TV, carpet on the wall. */
const GrannyFlat: React.FC<{t: number; night: number}> = ({t, night}) => {
	const T = 173;
	const B = 537;
	const tvF = 0.5 + 0.5 * Math.sin(t * 8) * Math.sin(t * 3.3);
	return (
		<g>
			<rect x={-20} y={T} width={LX1} height={B - T} fill={mix('#8a8a6c', '#33322c', night)} />
			{Array.from({length: 8}).map((_, r) =>
				Array.from({length: 12}).map((__, c) => <path key={`${r}${c}`} d={`M ${c * 52 + (r % 2) * 26} ${T + 20 + r * 44} l 8 10 l -8 10 l -8 -10 Z`} fill={mix('#7a7a5e', '#2e2d28', night)} />),
			)}
			{/* carpet */}
			<rect x={30} y={T + 30} width={250} height={170} rx={6} fill={mix('#8a3a30', '#3a1e1c', night)} stroke={OL} strokeWidth={LW} />
			<rect x={44} y={T + 44} width={222} height={142} fill="none" stroke={mix('#d9a060', '#4a3420', night)} strokeWidth={5} />
			<path d={`M 155 ${T + 60} L 230 ${T + 115} L 155 ${T + 170} L 80 ${T + 115} Z`} fill={mix('#2f4a5a', '#1a2228', night)} stroke={mix('#d9a060', '#4a3420', night)} strokeWidth={4} />
			<circle cx={155} cy={T + 115} r={16} fill={mix('#d9a060', '#4a3420', night)} />
			{[60, 250].map((cx) => [T + 70, T + 160].map((cy) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={8} fill={mix('#d9a060', '#4a3420', night)} />))}
			{/* clock */}
			<circle cx={360} cy={T + 70} r={28} fill="#e8dcc0" stroke={OL} strokeWidth={4} />
			<line x1={360} y1={T + 70} x2={360} y2={T + 52} stroke={OL} strokeWidth={3} />
			<line x1={360} y1={T + 70} x2={360 + Math.cos(t) * 16} y2={T + 70 + Math.sin(t) * 16} stroke="#c9473a" strokeWidth={2.5} />
			{/* sofa */}
			<rect x={24} y={B - 150} width={270} height={70} rx={20} fill="#6a4a5a" stroke={OL} strokeWidth={LW} />
			<rect x={18} y={B - 100} width={290} height={64} rx={14} fill="#7a5868" stroke={OL} strokeWidth={LW} />
			<rect x={30} y={B - 36} width={14} height={20} fill="#3a2a22" />
			<rect x={280} y={B - 36} width={14} height={20} fill="#3a2a22" />
			<Baseboard y={B} c={mix('#6a4a34', '#2a2220', night)} />
			{/* TV on a stand */}
			<rect x={420} y={B - 84} width={130} height={60} fill="#6a4a32" stroke={OL} strokeWidth={4} />
			<rect x={430} y={B - 184} width={110} height={96} rx={10} fill="#3a3a40" stroke={OL} strokeWidth={LW} />
			<rect x={442} y={B - 172} width={86} height={70} rx={6} fill="#8ab0d0" />
			<rect x={442} y={B - 172} width={86} height={70} rx={6} fill="#d8ecff" opacity={0.4 * tvF} />
			<path d={`M 410 ${B - 170} L 442 ${B - 160} L 442 ${B - 112} L 150 ${B} L -20 ${B} Z`} fill="#9ec0e8" style={{mixBlendMode: 'screen'}} opacity={0.08 + 0.05 * tvF} />
			<path d={`M 470 ${B - 184} L 452 ${B - 214} M 500 ${B - 184} L 520 ${B - 216}`} stroke={OL} strokeWidth={4} />
			{/* plant on stand */}
			<rect x={560} y={B - 90} width={10} height={60} fill="#5a3a26" />
			<rect x={548} y={B - 112} width={34} height={26} fill="#b5603e" stroke={OL} strokeWidth={3.5} />
			<path d={`M 565 ${B - 112} q -30 -24 -26 -60 q 18 24 26 60 q 4 -40 26 -58 q 6 30 -26 58`} fill="#5f7d4a" stroke={OL} strokeWidth={3} />
		</g>
	);
};

/** Floor 2: neighbours' kitchen. */
const KitchenFlat: React.FC<{t: number; night: number}> = ({t, night}) => {
	const T = 953;
	const B = 1317;
	return (
		<g>
			<rect x={-20} y={T} width={LX1} height={B - T} fill={mix('#9aa088', '#383a32', night)} />
			{Array.from({length: 6}).map((_, r) => (
				<line key={r} x1={-20} y1={T + 120 + r * 28} x2={LX1} y2={T + 120 + r * 28} stroke={mix('#868c74', '#30322c', night)} strokeWidth={3} />
			))}
			{Array.from({length: 22}).map((_, c) => (
				<line key={c} x1={c * 28} y1={T + 120} x2={c * 28} y2={B - 40} stroke={mix('#868c74', '#30322c', night)} strokeWidth={3} />
			))}
			{/* window with tulle */}
			<rect x={330} y={T + 30} width={150} height={150} fill={mix('#4e3846', '#1a1820', night)} stroke={OL} strokeWidth={LW} />
			<line x1={405} y1={T + 30} x2={405} y2={T + 180} stroke={OL} strokeWidth={5} />
			<path d={`M 322 ${T + 26} L 488 ${T + 26} L 488 ${T + 150} Q 405 ${T + 140} 322 ${T + 150} Z`} fill="#f2ead8" opacity={0.35} />
			{/* fridge */}
			<rect x={20} y={B - 260} width={100} height={220} rx={10} fill="#d8d2c4" stroke={OL} strokeWidth={LW} />
			<line x1={20} y1={B - 180} x2={120} y2={B - 180} stroke={OL} strokeWidth={4} />
			<rect x={104} y={B - 230} width={6} height={36} rx={3} fill={OL} />
			{[
				[40, 'c9473a'],
				[64, 'e8a93a'],
				[84, '4f6a8a'],
			].map(([mx, c], i) => (
				<rect key={i} x={mx as number} y={B - 160 + i * 18} width={14} height={14} rx={3} fill={`#${c}`} stroke={OL} strokeWidth={2} />
			))}
			<rect x={46} y={B - 236} width={30} height={36} fill="#f2ead8" stroke={OL} strokeWidth={2} transform={`rotate(-6 60 ${B - 218})`} />
			{/* stove + pot */}
			<rect x={140} y={B - 130} width={110} height={90} fill="#c8c2b6" stroke={OL} strokeWidth={LW} />
			<rect x={152} y={B - 112} width={86} height={40} fill="#3a3632" stroke={OL} strokeWidth={3} />
			<rect x={160} y={B - 168} width={70} height={38} rx={6} fill="#c9473a" stroke={OL} strokeWidth={4} />
			<rect x={150} y={B - 174} width={90} height={10} rx={4} fill="#a83a30" stroke={OL} strokeWidth={3} />
			{[0, 1, 2].map((i) => {
				const ph = (t * 0.7 + i / 3) % 1;
				return <path key={i} d={`M ${180 + i * 14} ${B - 180 - ph * 60} q 10 -12 0 -24 q -10 -12 0 -24`} fill="none" stroke="#f2ead8" strokeWidth={4} strokeLinecap="round" opacity={(1 - ph) * 0.5} />;
			})}
			{/* shelf with jars */}
			<rect x={140} y={T + 70} width={150} height={10} fill="#7a5236" stroke={OL} strokeWidth={3.5} />
			{['#e8a93a', '#c9473a', '#e8dcc0', '#5f7d4a'].map((c, i) => (
				<rect key={i} x={146 + i * 36} y={T + 36} width={26} height={34} rx={5} fill={c} stroke={OL} strokeWidth={3} />
			))}
			{/* table */}
			<rect x={330} y={B - 110} width={220} height={14} fill="#a8784a" stroke={OL} strokeWidth={4} />
			<path d={`M 330 ${B - 98} L 550 ${B - 98} L 540 ${B - 70} L 340 ${B - 70} Z`} fill="#d8c8a8" opacity={0.9} stroke={OL} strokeWidth={3} />
			{Array.from({length: 8}).map((_, i) => (
				<rect key={i} x={340 + i * 26} y={B - 96} width={13} height={24} fill="#c9473a" opacity={0.45} />
			))}
			<rect x={350} y={B - 96} width={12} height={56} fill="#7a5034" />
			<rect x={518} y={B - 96} width={12} height={56} fill="#7a5034" />
			<rect x={366} y={B - 134} width={30} height={24} rx={5} fill="#f2ead8" stroke={OL} strokeWidth={3} />
			<rect x={420} y={B - 132} width={50} height={20} rx={10} fill="#e8a93a" stroke={OL} strokeWidth={3} />
			<Baseboard y={B} c={mix('#7a5a3a', '#2e2620', night)} />
			{/* hanging lamp */}
			<line x1={440} y1={T} x2={440} y2={T + 60} stroke={OL} strokeWidth={4} />
			<path d={`M 410 ${T + 84} L 470 ${T + 84} L 456 ${T + 58} L 424 ${T + 58} Z`} fill="#e8a93a" stroke={OL} strokeWidth={4} />
			<Light x={440} y={T + 86} w={170} h={B - T - 120} o={0.13} />
			<circle cx={440} cy={T + 88} r={8} fill="#fffaf0" />
			{/* cat on the windowsill */}
			<g transform={`translate(368 ${T + 180})`}>
				<path d={`M -20 0 Q -22 -26 0 -30 Q 22 -26 20 0 Z`} fill="#3a3432" stroke={OL} strokeWidth={3.5} />
				<path d={`M 18 -4 Q ${40 + Math.sin(t * 2) * 6} -6 ${42 + Math.sin(t * 2) * 6} -26`} fill="none" stroke={OL} strokeWidth={9} strokeLinecap="round" />
				<path d={`M 18 -4 Q ${40 + Math.sin(t * 2) * 6} -6 ${42 + Math.sin(t * 2) * 6} -26`} fill="none" stroke="#3a3432" strokeWidth={3} strokeLinecap="round" />
				<path d="M -14 -26 L -12 -40 L -4 -30 M 14 -26 L 12 -40 L 4 -30" fill="#3a3432" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
			</g>
		</g>
	);
};

/** Floor 1: stairwell entrance. */
const Entrance: React.FC<{t: number; night: number}> = ({t, night}) => {
	const T = 1343;
	const B = GROUND - 12;
	const fl = Math.sin(t * 17) > -0.9 ? 1 : 0.4;
	return (
		<g>
			<rect x={-20} y={T} width={LX1} height={B - T} fill={mix('#7a8a8a', '#2e3434', night)} />
			<rect x={-20} y={T + 190} width={LX1} height={B - T - 190} fill={mix('#4e6a6a', '#1e2828', night)} />
			<line x1={-20} y1={T + 190} x2={LX1} y2={T + 190} stroke={OL} strokeWidth={3} />
			{/* stairs */}
			<path d={`M 300 ${B} ${Array.from({length: 7}).map((_, i) => `L ${300 + i * 36} ${B - i * 34} L ${336 + i * 36} ${B - i * 34}`).join(' ')} L 552 ${B} Z`} fill={mix('#8a8278', '#36322e', night)} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<path d={`M 300 ${B - 90} L 540 ${B - 330}`} stroke={OL} strokeWidth={6} />
			{Array.from({length: 6}).map((_, i) => (
				<line key={i} x1={320 + i * 36} y1={B - 110 - i * 36} x2={320 + i * 36} y2={B - 30 - i * 34} stroke={OL} strokeWidth={3} />
			))}
			{/* mailboxes */}
			<rect x={30} y={T + 50} width={180} height={110} fill="#5a6a7a" stroke={OL} strokeWidth={LW} />
			{Array.from({length: 3}).map((_, r) =>
				Array.from({length: 5}).map((__, c) => (
					<g key={`${r}${c}`}>
						<rect x={38 + c * 34} y={T + 58 + r * 34} width={30} height={30} fill="#6a7a8a" stroke={OL} strokeWidth={2.5} />
						<rect x={44 + c * 34} y={T + 64 + r * 34} width={18} height={4} fill={OL} />
					</g>
				)),
			)}
			{/* notice board */}
			<rect x={236} y={T + 40} width={70} height={90} fill="#c8a878" stroke={OL} strokeWidth={4} />
			<rect x={244} y={T + 48} width={30} height={36} fill="#f2ead8" transform={`rotate(-5 259 ${T + 66})`} />
			<rect x={270} y={T + 70} width={28} height={40} fill="#f2ead8" transform={`rotate(4 284 ${T + 90})`} />
			{/* bicycle */}
			<g transform={`translate(130 ${B - 40})`} fill="none" stroke={OL} strokeWidth={5}>
				<circle cx={-60} cy={0} r={34} />
				<circle cx={60} cy={0} r={34} />
				<path d="M -60 0 L -10 0 L 30 -50 L -30 -50 Z M -10 0 L -36 -64 M 30 -50 L 60 0 M 26 -66 L 44 -66" stroke="#b5503e" strokeWidth={7} />
				<path d="M -48 -66 L -24 -66" stroke={OL} strokeWidth={8} />
			</g>
			{/* fluorescent light */}
			<rect x={120} y={T + 4} width={120} height={14} rx={6} fill="#e8f2ee" opacity={fl} stroke={OL} strokeWidth={3} />
			<Light x={180} y={T + 18} w={220} h={B - T - 20} o={0.1 * fl} />
		</g>
	);
};

/** Floor 5 (top, mostly cropped). */
const TopFlat: React.FC<{night: number}> = ({night}) => {
	const B = 147;
	return (
		<g>
			<rect x={-20} y={-40} width={LX1} height={B + 40} fill={mix('#6a5a64', '#2a2428', night)} />
			<rect x={60} y={-40} width={150} height={120} fill={mix('#4e3846', '#1a1820', night)} stroke={OL} strokeWidth={LW} />
			<line x1={135} y1={-40} x2={135} y2={80} stroke={OL} strokeWidth={5} />
			<rect x={360} y={B - 130} width={120} height={96} fill="#5a4a3a" stroke={OL} strokeWidth={4} />
			{[0, 1, 2].map((i) => (
				<rect key={i} x={368 + i * 38} y={B - 120} width={30} height={76} fill="#6a5644" stroke={OL} strokeWidth={2.5} />
			))}
			<rect x={380} y={B - 166} width={30} height={36} rx={4} fill="#b5603e" stroke={OL} strokeWidth={3} />
			<path d={`M 395 ${B - 166} q -14 -20 -2 -34 q 10 14 2 34`} fill="#5f7d4a" stroke={OL} strokeWidth={3} />
			<Baseboard y={B} c={mix('#6a4a34', '#2a2220', night)} />
		</g>
	);
};

/** Whole left block: rooms (Sonya's room drawn separately so characters can sit between layers). */
export const LeftBlock: React.FC<{t: number; night: number; children?: React.ReactNode}> = ({t, night, children}) => (
	<g>
		<TopFlat night={night} />
		<GrannyFlat t={t} night={night} />
		<KitchenFlat t={t} night={night} />
		<Entrance t={t} night={night} />
		{children}
		{SLABS.map((y) => (
			<Slab key={y} y={y} night={night} />
		))}
		{/* exterior wall cut */}
		<rect x={LX1 - 28} y={-40} width={28} height={GROUND + 40} fill={mix('#5e4e44', '#3a302b', night)} stroke={OL} strokeWidth={LW} />
		{Array.from({length: 48}).map((_, i) => (
			<line key={i} x1={LX1 - 26} y1={i * 38} x2={LX1 - 2} y2={i * 38 - 18} stroke={OL} strokeWidth={2.5} opacity={0.35} />
		))}
		{/* drain pipe on the outside */}
		<rect x={LX1} y={-40} width={14} height={GROUND + 30} fill="#7a776f" stroke={OL} strokeWidth={3.5} />
	</g>
);

/* ------------------------------------------------------------------ */
/* Yard                                                               */
/* ------------------------------------------------------------------ */
export const Cat: React.FC<{x: number; y: number; s?: number; t: number; c: string; sh: string; flip?: boolean; seed?: number; eat?: boolean}> = ({x, y, s = 1, t, c, sh, flip, seed = 0, eat}) => {
	const tail = Math.sin(t * 2.4 + seed) * 14;
	const head = eat ? 14 + Math.abs(Math.sin(t * 6 + seed)) * 4 : -Math.sin(t * 1.3 + seed) * 4;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
			<ellipse cx={0} cy={2} rx={46} ry={7} fill="#000" opacity={0.25} />
			<path d={`M -36 -26 Q ${-62 + tail * 0.4} -40 ${-58 + tail} -76`} fill="none" stroke={OL} strokeWidth={15} strokeLinecap="round" />
			<path d={`M -36 -26 Q ${-62 + tail * 0.4} -40 ${-58 + tail} -76`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
			<path d="M -42 0 Q -46 -46 -4 -48 Q 34 -48 34 -18 L 32 0 Z" fill={c} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<path d="M 4 -46 Q 30 -44 32 -18 L 30 0 L 14 0 Q 18 -30 4 -46 Z" fill={sh} />
			<rect x={-34} y={-8} width={12} height={10} rx={5} fill={c} stroke={OL} strokeWidth={3} />
			<rect x={16} y={-8} width={12} height={10} rx={5} fill={c} stroke={OL} strokeWidth={3} />
			<g transform={`translate(30 -44) rotate(${head})`}>
				<path d="M -12 -14 L -8 -36 L 4 -22 M 10 -22 L 20 -36 L 24 -12" fill={c} stroke={OL} strokeWidth={3.5} strokeLinejoin="round" />
				<ellipse cx={6} cy={-6} rx={22} ry={19} fill={c} stroke={OL} strokeWidth={LW} />
				<circle cx={0} cy={-8} r={3} fill={OL} />
				<circle cx={14} cy={-8} r={3} fill={OL} />
				<path d="M 5 0 l 3 3 l 3 -3" fill="#e8907a" stroke={OL} strokeWidth={2} />
				<path d="M 18 0 l 14 -2 M 18 4 l 14 3" stroke={OL} strokeWidth={1.5} opacity={0.6} />
			</g>
		</g>
	);
};

export const Yard: React.FC<{t: number; night: number}> = ({t, night}) => (
	<g>
		{/* sidewalk + asphalt */}
		<rect x={0} y={GROUND} width={1080} height={200} fill={mix('#4a423c', '#2a2622', night)} />
		<rect x={0} y={GROUND} width={1080} height={22} fill={mix('#7a7068', '#3a3430', night)} stroke={OL} strokeWidth={4} />
		{[160, 420, 700, 950].map((x) => (
			<ellipse key={x} cx={x} cy={GROUND + 70} rx={60} ry={8} fill="#3a3430" opacity={0.6} />
		))}
		<rect x={0} y={GROUND + 110} width={1080} height={10} fill={mix('#8a8278', '#3a3632', night)} stroke={OL} strokeWidth={3} />
		{/* front grass, thick uneven edge */}
		<path d={`M 0 ${GROUND + 124} ${Array.from({length: 28}).map((_, i) => `Q ${i * 40 + 20} ${GROUND + 108 + hash(i) * 10} ${i * 40 + 40} ${GROUND + 122}`).join(' ')} L 1080 1920 L 0 1920 Z`} fill={mix('#4f6a3e', '#263020', night)} stroke={OL} strokeWidth={LW} />
		{Array.from({length: 40}).map((_, i) => (
			<path key={i} d={`M ${hash(i + 70) * 1080} ${GROUND + 150 + hash(i + 3) * 40} l 4 -14 l 4 14`} stroke={mix('#6a8a4e', '#2e3a26', night)} strokeWidth={3} fill="none" />
		))}
	</g>
);

export const Lamp: React.FC<{x: number; t: number; h?: number}> = ({x, t, h = 560}) => {
	const y0 = GROUND + 70;
	const top = y0 - h;
	return (
		<g>
			<path d={`M ${x - 44} ${top + 26} L ${x + 44} ${top + 26} L ${x + 260} ${y0 + 20} L ${x - 260} ${y0 + 20} Z`} fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.14 + 0.01 * Math.sin(t * 7)} />
			<ellipse cx={x} cy={y0 + 10} rx={220} ry={24} fill="#ffe9a0" opacity={0.12} />
			<rect x={x - 8} y={top} width={16} height={h} fill="#3e3a38" stroke={OL} strokeWidth={4} />
			<rect x={x - 18} y={y0 - 40} width={36} height={40} rx={4} fill="#3e3a38" stroke={OL} strokeWidth={4} />
			<path d={`M ${x} ${top} Q ${x + 10} ${top - 30} ${x + 40} ${top - 30}`} fill="none" stroke={OL} strokeWidth={10} />
			<path d={`M ${x} ${top} Q ${x + 10} ${top - 30} ${x + 40} ${top - 30}`} fill="none" stroke="#3e3a38" strokeWidth={4} />
			<path d={`M ${x + 14} ${top - 26} L ${x + 66} ${top - 26} L ${x + 56} ${top - 6} L ${x + 24} ${top - 6} Z`} fill="#3e3a38" stroke={OL} strokeWidth={4} />
			<circle cx={x + 40} cy={top - 2} r={60} fill="#fff4d6" opacity={0.14} />
			<circle cx={x + 40} cy={top - 2} r={26} fill="#fff4d6" opacity={0.3} />
			<circle cx={x + 40} cy={top - 4} r={10} fill="#fffaf0" />
			{/* moths */}
			{[0, 1].map((i) => (
				<circle key={i} cx={x + 40 + Math.sin(t * 5 + i * 3) * 30} cy={top + Math.cos(t * 6 + i) * 22} r={2.5} fill="#f2ead8" />
			))}
		</g>
	);
};

export const Bench: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={0} y={-80} width={200} height={14} rx={4} fill="#8a5a36" stroke={OL} strokeWidth={4} />
		<rect x={0} y={-60} width={200} height={14} rx={4} fill="#8a5a36" stroke={OL} strokeWidth={4} />
		<rect x={-6} y={-36} width={212} height={16} rx={4} fill="#9c6a40" stroke={OL} strokeWidth={4} />
		{[14, 172].map((lx) => (
			<rect key={lx} x={lx} y={-84} width={14} height={84} fill="#3e3a38" stroke={OL} strokeWidth={3.5} />
		))}
	</g>
);

export const Bush: React.FC<{x: number; y: number; s?: number; night: number; flowers?: string}> = ({x, y, s = 1, night, flowers}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -80 0 Q -100 -50 -60 -60 Q -50 -100 -10 -90 Q 20 -120 50 -86 Q 96 -84 86 -40 Q 104 -10 80 0 Z" fill={mix('#46603a', '#222c1e', night)} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<path d="M -40 -70 Q -20 -84 0 -74 M 20 -60 Q 46 -76 62 -56" fill="none" stroke={mix('#5f7d4a', '#2c3826', night)} strokeWidth={8} strokeLinecap="round" />
		{flowers &&
			[
				[-50, -30],
				[-10, -54],
				[40, -40],
				[64, -20],
				[-30, -66],
			].map(([fx, fy], i) => <circle key={i} cx={fx} cy={fy} r={6} fill={flowers} stroke={OL} strokeWidth={2} />)}
	</g>
);

export const TrashBin: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -40 -110 L 40 -110 L 32 0 L -32 0 Z" fill="#4a6a5a" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<rect x={-46} y={-122} width={92} height={16} rx={6} fill="#3a5648" stroke={OL} strokeWidth={4} />
		{[-16, 0, 16].map((xx) => (
			<line key={xx} x1={xx} y1={-96} x2={xx * 0.9} y2={-12} stroke={OL} strokeWidth={3} opacity={0.5} />
		))}
		<path d="M -10 -122 q 6 -16 22 -12 l -4 12 Z" fill="#d8d2c4" stroke={OL} strokeWidth={3} />
	</g>
);

export const Bowl: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -26 -16 L 26 -16 L 20 0 L -20 0 Z" fill="#c9473a" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		<ellipse cx={0} cy={-16} rx={26} ry={6} fill="#8a5a36" stroke={OL} strokeWidth={3} />
		{[-10, 0, 10].map((xx) => (
			<circle key={xx} cx={xx} cy={-19} r={4} fill="#6a4026" />
		))}
	</g>
);
