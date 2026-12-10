import React from 'react';

/* Даша — bust in the big-eye webcomic manner (style study of the author's reference, own character).
   Origin: centre between the eyes. Head ≈ 560 wide (hair), face ≈ 380 wide, eye→chin ≈ 270. */
export type GirlExpr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush' | 'talk' | 'angry' | 'sad';
export type GirlProps = {x: number; y: number; s?: number; expr: GirlExpr; t?: number; look?: number; lookY?: number; mouth?: number; tilt?: number};

const INK = '#1e1513';
const SKIN = '#fbe7da';
const SKIN_SH = '#efcfbf';
const HAIR = '#2b2340';
const HAIR_SH = '#1a1528';
const HAIR_LINE = '#141020';
const HAIR_HI = '#6a5a9a';
const IRIS = '#8a62d8';
const IRIS_DK = '#4a2e8a';
const IRIS_LT = '#c8b2f4';
const LW = 7; // main line weight

let uid = 0;

/** one eye. side −1 = viewer's left. open: 1 = fully open, 0 = closed. round = big shocked ring. */
const Eye: React.FC<{side: -1 | 1; open: number; round: boolean; look: number; lookY: number; irisK?: number; id: string}> = ({side, open, round, look, lookY, irisK = 1, id}) => {
	const cx = side * 98;
	if (open < 0.08) {
		// closed: happy arc (∩) with a lash flick
		return (
			<g>
				<path d={`M ${cx - 52} 8 Q ${cx} -34 ${cx + 52} 8`} stroke={INK} strokeWidth={LW + 3} fill="none" strokeLinecap="round" />
				<path d={`M ${cx + side * 50} 6 l ${side * 14} -8`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
			</g>
		);
	}
	if (round) {
		const rx = 72;
		const ry = 66;
		const ir = 32 * irisK;
		const ix = cx + look * 14;
		const iy = 4 + lookY * 10;
		return (
			<g>
				<defs>
					<clipPath id={id}>
						<ellipse cx={cx} cy={0} rx={rx} ry={ry} />
					</clipPath>
				</defs>
				<ellipse cx={cx} cy={0} rx={rx} ry={ry} fill="#fff" />
				<g clipPath={`url(#${id})`}>
					<circle cx={ix} cy={iy} r={ir} fill={IRIS} />
					<circle cx={ix} cy={iy - ir * 0.35} r={ir * 0.85} fill={IRIS_DK} opacity={0.35} />
					<circle cx={ix} cy={iy + ir * 0.25} r={ir * 0.55} fill={IRIS_LT} opacity={0.55} />
					<circle cx={ix} cy={iy} r={ir * 0.42} fill={IRIS_DK} />
					<circle cx={ix} cy={iy} r={ir} fill="none" stroke={IRIS_DK} strokeWidth={4} />
					<ellipse cx={ix - ir * 0.38} cy={iy - ir * 0.42} rx={ir * 0.3} ry={ir * 0.24} fill="#fff" />
					<circle cx={ix + ir * 0.42} cy={iy + ir * 0.4} r={ir * 0.1} fill="#fff" />
				</g>
				{/* thick ink ring, heavier on top */}
				<ellipse cx={cx} cy={0} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={LW + 4} />
				<path d={`M ${cx - rx - 2} -6 A ${rx + 2} ${ry + 2} 0 0 1 ${cx + rx + 2} -6`} stroke={INK} strokeWidth={LW + 8} fill="none" />
				{/* lash ticks on the upper outer arc + two tiny lower lashes */}
				{[0, 1, 2].map((k) => {
					const a = (-Math.PI / 2) + side * (0.55 + k * 0.32);
					const px = cx + Math.cos(a) * (rx + 4);
					const py = Math.sin(a) * (ry + 4);
					return <line key={k} x1={px} y1={py} x2={px + Math.cos(a) * 16} y2={py + Math.sin(a) * 16} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
				})}
				{[0, 1].map((k) => {
					const a = Math.PI / 2 - side * (0.7 + k * 0.35);
					const px = cx + Math.cos(a) * (rx + 2);
					const py = Math.sin(a) * (ry + 2);
					return <line key={'l' + k} x1={px} y1={py} x2={px + Math.cos(a) * 9} y2={py + Math.sin(a) * 9} stroke={INK} strokeWidth={4} strokeLinecap="round" />;
				})}
			</g>
		);
	}
	// almond eye; lid line drops with (1 − open)
	const w = 70;
	const inner = cx - side * w;
	const outer = cx + side * (w + 4);
	const lidTop = -50 + (1 - open) * 56; // y of the lid line at the middle
	const white = `M ${inner} 12 Q ${cx - side * 6} -60 ${outer} -12 Q ${cx + side * 44} 50 ${inner} 12 Z`;
	const ir = 33 * irisK;
	const ix = cx + look * 14 + side * 2;
	const iy = 6 + lookY * 8;
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<path d={white} />
				</clipPath>
			</defs>
			<path d={white} fill="#fff" />
			<g clipPath={`url(#${id})`}>
				<circle cx={ix} cy={iy} r={ir} fill={IRIS} />
				<rect x={ix - ir} y={iy - ir} width={ir * 2} height={ir * 0.9} fill={IRIS_DK} opacity={0.45} />
				<ellipse cx={ix} cy={iy + ir * 0.45} rx={ir * 0.75} ry={ir * 0.4} fill={IRIS_LT} opacity={0.6} />
				<circle cx={ix} cy={iy - 2} r={ir * 0.44} fill={IRIS_DK} />
				<circle cx={ix} cy={iy} r={ir} fill="none" stroke={IRIS_DK} strokeWidth={3} />
				<ellipse cx={ix + side * ir * 0.35} cy={iy + ir * 0.35} rx={ir * 0.22} ry={ir * 0.17} fill="#fff" />
				<circle cx={ix - side * ir * 0.4} cy={iy - ir * 0.15} r={ir * 0.12} fill="#fff" />
				{/* lid skin above the lid line */}
				<rect x={cx - 90} y={-90} width={180} height={lidTop + 90} fill={SKIN} />
				<rect x={cx - 90} y={lidTop} width={180} height={7} fill="#000" opacity={0.12} />
			</g>
			{/* heavy upper lid line with a pointed outer wing */}
			<path
				d={`M ${inner - side * 6} ${Math.max(8, lidTop + 12)} Q ${cx - side * 16} ${lidTop - 2} ${outer + side * 2} ${Math.max(-12, lidTop)} L ${outer + side * 26} ${Math.max(-24, lidTop - 12)}`}
				stroke={INK}
				strokeWidth={LW + 5}
				fill="none"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			{/* second thin lash line at the outer corner */}
			<path d={`M ${cx + side * 28} ${lidTop - 8} Q ${cx + side * 52} ${lidTop - 16} ${outer + side * 18} ${lidTop - 22}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
			{/* lower lid: short thin line toward the outer corner */}
			<path d={`M ${cx - side * 4} 36 Q ${cx + side * 32} 36 ${outer - side * 4} 6`} stroke={INK} strokeWidth={3.5} fill="none" opacity={0.8} />
		</g>
	);
};

const Brow: React.FC<{side: -1 | 1; y: number; tilt: number; thick: number}> = ({side, y, tilt, thick}) => {
	// tilt > 0: inner end lower (angry); tilt < 0: inner end higher (sad)
	const x1 = side * 34;
	const x2 = side * 150;
	return <path d={`M ${x1} ${y + tilt * 22} Q ${side * 92} ${y - 10 + tilt * 6} ${x2} ${y - tilt * 6}`} stroke={INK} strokeWidth={thick} fill="none" strokeLinecap="round" />;
};

const Mouth: React.FC<{kind: 'grin' | 'o' | 'smile' | 'flat' | 'frown' | 'teeth'; open: number}> = ({kind, open}) => {
	const y = 104;
	if (kind === 'grin') {
		const h = 30 + open * 34;
		return (
			<g transform={`translate(0 ${y})`}>
				<path d={`M -70 -14 Q 0 -4 70 -14 Q 60 ${h} 0 ${h + 6} Q -60 ${h} -70 -14 Z`} fill="#8a1f2a" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d={`M -62 -11 Q 0 -1 62 -11 L 58 4 Q 0 12 -58 4 Z`} fill="#fff" />
				<path d={`M -34 ${h - 4} Q 0 ${h - 26} 34 ${h - 4} Q 0 ${h + 6} -34 ${h - 4} Z`} fill="#f07a90" />
			</g>
		);
	}
	if (kind === 'teeth') {
		return (
			<g transform={`translate(0 ${y})`}>
				<path d="M -54 -10 Q 0 -2 54 -10 Q 50 30 0 34 Q -50 30 -54 -10 Z" fill="#8a1f2a" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d="M -48 -7 Q 0 1 48 -7 L 46 8 Q 0 14 -46 8 Z" fill="#fff" />
				<path d="M -40 28 Q 0 16 40 28" stroke="#fff" strokeWidth={8} fill="none" />
			</g>
		);
	}
	if (kind === 'o') {
		const r = 13 + open * 10;
		return (
			<g transform={`translate(0 ${y + 2})`}>
				<ellipse cx={0} cy={0} rx={r * 1.05} ry={r} fill="#8a1f2a" stroke={INK} strokeWidth={LW - 1} />
				<ellipse cx={0} cy={r * 0.4} rx={r * 0.6} ry={r * 0.35} fill="#f07a90" />
			</g>
		);
	}
	if (kind === 'smile') return <path d={`M -28 ${y - 6} Q 0 ${y + 14} 28 ${y - 6}`} stroke={INK} strokeWidth={LW - 1} fill="none" strokeLinecap="round" />;
	if (kind === 'frown') return <path d={`M -26 ${y + 8} Q 0 ${y - 10} 26 ${y + 8}`} stroke={INK} strokeWidth={LW - 1} fill="none" strokeLinecap="round" />;
	return <path d={`M -20 ${y} L 20 ${y}`} stroke={INK} strokeWidth={LW - 1} strokeLinecap="round" />;
};

export const GirlBust: React.FC<GirlProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0}) => {
	const id = React.useMemo(() => `gb${uid++}`, []);
	// blink every ~3.3 s, 0.15 s long
	const ph = (t + 1.1) % 3.3;
	const blink = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
	const sway = Math.sin(t * 1.4) * 1.8;
	const breathe = Math.sin(t * 2.2) * 3;

	const cfg = {
		calm: {open: 0.92, round: false, brow: -98, bt: 0, bw: 9, m: 'smile', look: 0},
		smug: {open: 0.5, round: false, brow: -74, bt: 0.15, bw: 11, m: 'o', look: 0},
		shock: {open: 1, round: true, brow: -118, bt: 0.55, bw: 13, m: 'grin', look: 0},
		happy: {open: 0, round: false, brow: -98, bt: -0.1, bw: 9, m: 'grin', look: 0},
		blush: {open: 0.45, round: false, brow: -76, bt: -0.35, bw: 10, m: 'o', look: 0.8},
		talk: {open: 0.88, round: false, brow: -98, bt: 0, bw: 9, m: 'o', look: 0},
		angry: {open: 1, round: true, brow: -106, bt: 1, bw: 14, m: 'teeth', look: 0},
		sad: {open: 0.72, round: false, brow: -96, bt: -0.8, bw: 9, m: 'frown', look: 0},
	}[expr];
	const open = cfg.open * (1 - blink);
	const lk = look + cfg.look;
	const mo = mouth ?? (expr === 'talk' ? Math.abs(Math.sin(t * 8)) : 0.6);
	const mKind = (expr === 'talk' && mo < 0.25 ? 'smile' : cfg.m) as 'grin' | 'o' | 'smile' | 'flat' | 'frown' | 'teeth';
	const blushK = expr === 'blush' ? 1 : expr === 'shock' || expr === 'happy' || expr === 'angry' ? 0.55 : 0.35;

	// face: wide at the cheekbones, soft V chin
	const face = 'M -196 -150 L -196 6 Q -190 92 -124 140 Q -60 176 0 178 Q 60 176 124 140 Q 190 92 196 6 L 196 -150 Z';
	return (
		<g transform={`translate(${x} ${y + breathe * 0.3}) scale(${s}) rotate(${tilt + sway * 0.25})`}>
			<defs>
				<linearGradient id={`${id}hair`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={HAIR} />
					<stop offset="0.7" stopColor={HAIR} />
					<stop offset="1" stopColor={HAIR_SH} />
				</linearGradient>
				<radialGradient id={`${id}blush`}>
					<stop offset="0" stopColor="#f2546c" stopOpacity={0.75} />
					<stop offset="1" stopColor="#f2546c" stopOpacity={0} />
				</radialGradient>
			</defs>
			{/* back hair: long, straight, to the bottom */}
			<path d={`M -254 -120 Q -280 300 ${-318 + sway} 900 L ${318 + sway} 900 Q 280 300 254 -120 Q 246 -356 0 -362 Q -246 -356 -254 -120 Z`} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW + 1} />
			{/* body: own outfit — cream blouse, lavender cardigan, red ribbon */}
			<g transform={`translate(0 ${breathe - 180})`}>
				<path d="M -300 900 Q -300 520 -120 470 L 120 470 Q 300 520 300 900 Z" fill="#b8a4d8" stroke={INK} strokeWidth={LW} />
				<path d="M -120 470 L -40 900 L 40 900 L 120 470 Z" fill="#fbf4ea" stroke={INK} strokeWidth={LW - 1} />
				<path d="M -64 472 L 0 548 L 64 472" fill="#fbf4ea" stroke={INK} strokeWidth={LW - 1} />
				<path d="M 0 548 l -46 -22 l 4 44 Z M 0 548 l 46 -22 l -4 44 Z" fill="#d6455a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<circle cx={0} cy={548} r={11} fill="#b83246" stroke={INK} strokeWidth={4} />
				{[640, 740, 840].map((yy) => (
					<circle key={yy} cx={0} cy={yy} r={8} fill="#e8dccc" stroke={INK} strokeWidth={3} />
				))}
			</g>
			{/* thin neck */}
			<path d="M -40 140 L -42 310 Q 0 324 42 310 L 40 140 Z" fill={SKIN} stroke={INK} strokeWidth={LW} />
			<path d="M -40 154 Q 0 210 40 154 L 40 140 L -40 140 Z" fill={SKIN_SH} />
			{/* face */}
			<path d={face} fill={SKIN} stroke={INK} strokeWidth={LW + 1} strokeLinejoin="round" />
			{/* blush + hatch strokes + freckles */}
			{[-1, 1].map((d) => (
				<g key={d}>
					<ellipse cx={d * 118} cy={66} rx={expr === 'blush' ? 82 : 54} ry={expr === 'blush' ? 52 : 26} fill={`url(#${id}blush)`} opacity={blushK} />
					{(expr === 'blush' || expr === 'shock' || expr === 'happy' || expr === 'angry') && [0, 1, 2].map((k) => <line key={k} x1={d * (92 + k * 20)} y1={76} x2={d * (100 + k * 20)} y2={58} stroke="#c85a6a" strokeWidth={4} strokeLinecap="round" opacity={0.8} />)}
					{[[-12, -6], [8, 2], [-2, 14]].map(([a, b], i) => (
						<circle key={i} cx={d * (130 + a)} cy={48 + b} r={4.2} fill="#d99a84" />
					))}
				</g>
			))}
			{/* nose: small "c" hook */}
			<path d="M 10 42 Q -8 52 2 64" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
			<Mouth kind={mKind} open={mo} />
			{expr === 'sad' && <path d={`M -150 36 q -10 30 0 44 q 10 -14 0 -44 Z`} fill="#9ad4f4" stroke={INK} strokeWidth={4} />}
			{expr === 'blush' && <path d="M 214 -230 q 22 36 0 56 q -22 -20 0 -56 Z" fill="#8ccaf2" stroke={INK} strokeWidth={5} />}
			{expr === 'angry' && (
				<g transform="translate(210 -250)" stroke="#d6455a" strokeWidth={9} strokeLinecap="round">
					<path d="M -20 -4 q 14 0 14 -14 M 4 -18 q 0 14 14 14 M 18 6 q -14 0 -14 14 M -6 20 q 0 -14 -14 -14" fill="none" />
				</g>
			)}
			{/* side locks hanging straight in front of the cheeks */}
			<path d={`M -258 -170 Q -268 300 ${-300 + sway * 1.5} 880 L ${-222 + sway * 1.5} 880 Q -200 300 -192 -96 Z`} fill={HAIR} stroke={INK} strokeWidth={LW + 1} strokeLinejoin="round" />
			<path d={`M 258 -170 Q 268 300 ${300 + sway * 1.5} 880 L ${222 + sway * 1.5} 880 Q 200 300 192 -96 Z`} fill={HAIR} stroke={INK} strokeWidth={LW + 1} strokeLinejoin="round" />
			{[-1, 1].map((d) => (
				<g key={'sl' + d} stroke={HAIR_LINE} strokeWidth={4} fill="none">
					<path d={`M ${d * 228} -40 L ${d * 244 + sway} 300`} />
					<path d={`M ${d * 254} 420 L ${d * 266 + sway} 760`} />
				</g>
			))}
			{/* dome + zig-zag bangs (bottom edge just above the eyes) */}
			<path
				d="M -256 -110 Q -264 -362 0 -368 Q 264 -362 256 -110 L 196 -96 L 166 -66 L 136 -98 L 102 -62 L 68 -96 L 34 -60 L 0 -94 L -34 -60 L -68 -96 L -102 -62 L -136 -98 L -166 -66 L -196 -96 Z"
				fill={`url(#${id}hair)`}
				stroke={INK}
				strokeWidth={LW + 1}
				strokeLinejoin="round"
			/>
			{/* bang strand lines */}
			{[-150, -88, -28, 40, 100, 160].map((a, i) => (
				<path key={a} d={`M ${a} ${-280 + (i % 2) * 30} Q ${a + 4} -200 ${a - 2} ${-130 + (i % 2) * 14}`} stroke={HAIR_LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
			))}
			{/* shine dashes along the crown arc */}
			{[-170, -112, -54, 8, 66, 124, 176].map((a) => {
				const yy = -300 + Math.pow(Math.abs(a) / 200, 2) * 60;
				const ang = a * 0.08;
				return <rect key={a} x={a - 18} y={yy - 6} width={36} height={12} rx={6} fill={HAIR_HI} transform={`rotate(${ang} ${a} ${yy})`} />;
			})}
			{/* eyes */}
			<Eye side={-1} open={open} round={cfg.round && open > 0.5} look={lk} lookY={lookY} irisK={cfg.round ? 0.82 : 1} id={`${id}l`} />
			<Eye side={1} open={open} round={cfg.round && open > 0.5} look={lk} lookY={lookY} irisK={cfg.round ? 0.82 : 1} id={`${id}r`} />
			<Brow side={-1} y={cfg.brow} tilt={cfg.bt} thick={cfg.bw} />
			<Brow side={1} y={cfg.brow} tilt={cfg.bt} thick={cfg.bw} />
			{/* own accessory: gold star clip */}
			<path d="M 140 -312 l 11 24 l 26 3 l -19 17 l 6 26 l -24 -14 l -24 14 l 6 -26 l -19 -17 l 26 -3 Z" fill="#f4c94c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		</g>
	);
};
