import React from 'react';

/* Даша — bust in the big-eye webcomic manner (style study of the author's reference, own character).
   Geometry traced by onion-skin over the reference close-up. Origin: midpoint between the eyes.
   Face half-width ≈ 255, eye→chin ≈ 318, crown at −790, neck ±55. */
export type GirlExpr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush' | 'talk' | 'angry' | 'sad';
export type GirlProps = {x: number; y: number; s?: number; expr: GirlExpr; t?: number; look?: number; lookY?: number; mouth?: number; tilt?: number};

const INK = '#1e1513';
const SKIN = '#fbe3d4';
const SKIN_SH = '#ecc7b4';
const HAIR = '#2e2645';
const HAIR_DK = '#1b1630';
const HAIR_LINE = '#120e1e';
const HAIR_HI = '#7464a8';
const IRIS = '#8f66dc';
const IRIS_DK = '#3f2584';
const IRIS_LT = '#d0bcf6';
const LW = 11; // main line weight (face/hair outline)

let uid = 0;

type EyeP = {side: -1 | 1; open: number; round: boolean; slant: number; look: number; lookY: number; irisK?: number; id: string};
/** side −1 = viewer's left. open 1..0. slant > 0: inner end of the lid lower (angry), < 0: inner end higher (sad). */
const Eye: React.FC<EyeP> = ({side, open, round, slant, look, lookY, irisK = 1, id}) => {
	const cx = side * 120;
	if (open < 0.08) {
		return (
			<g>
				<path d={`M ${cx - 80} 14 Q ${cx} -50 ${cx + 80} 14`} stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" />
				<path d={`M ${cx + side * 76} 10 l ${side * 22} -14 M ${cx + side * 66} -4 l ${side * 18} -18`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
			</g>
		);
	}
	if (round) {
		const rx = 96;
		const ry = 92;
		const ir = 40 * irisK;
		const ix = cx + look * 18;
		const iy = 6 + lookY * 14;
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
					<circle cx={ix} cy={iy - ir * 0.4} r={ir * 0.8} fill={IRIS_DK} opacity={0.35} />
					<circle cx={ix} cy={iy + ir * 0.3} r={ir * 0.55} fill={IRIS_LT} opacity={0.6} />
					<circle cx={ix} cy={iy} r={ir * 0.42} fill={IRIS_DK} />
					<circle cx={ix} cy={iy} r={ir} fill="none" stroke={IRIS_DK} strokeWidth={5} />
					<ellipse cx={ix - ir * 0.36} cy={iy - ir * 0.42} rx={ir * 0.3} ry={ir * 0.25} fill="#fff" />
					<circle cx={ix + ir * 0.4} cy={iy + ir * 0.42} r={ir * 0.12} fill="#fff" />
				</g>
				<ellipse cx={cx} cy={0} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={17} />
				<path d={`M ${cx - rx - 2} -8 A ${rx + 3} ${ry + 3} 0 0 1 ${cx + rx + 2} -8`} stroke={INK} strokeWidth={24} fill="none" />
				{[0, 1, 2].map((k) => {
					const a = -Math.PI / 2 + side * (0.6 + k * 0.33);
					const px = cx + Math.cos(a) * (rx + 8);
					const py = Math.sin(a) * (ry + 8);
					return <line key={k} x1={px} y1={py} x2={px + Math.cos(a) * 22} y2={py + Math.sin(a) * 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
				})}
				{[0, 1].map((k) => {
					const a = Math.PI / 2 - side * (0.75 + k * 0.35);
					const px = cx + Math.cos(a) * (rx + 4);
					const py = Math.sin(a) * (ry + 4);
					return <line key={'l' + k} x1={px} y1={py} x2={px + Math.cos(a) * 13} y2={py + Math.sin(a) * 13} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
				})}
			</g>
		);
	}
	// almond eye (traced): wide, tall, outer corner up-and-out with a lash flick
	const inner = cx - side * 92;
	const outer = cx + side * 100;
	const topMid = -72;
	const lidMid = topMid + (1 - open) * 96; // lid line y in the middle
	const lidIn = lidMid + slant * 34; // at the inner corner
	const lidOut = lidMid - 18 - slant * 18; // at the outer corner
	const white = `M ${inner} 22 Q ${cx - side * 30} ${topMid - 6} ${outer} -30 Q ${cx + side * 60} 104 ${inner} 22 Z`;
	const ir = 58 * irisK;
	const ix = cx + look * 22 - side * 6;
	const iy = 12 + lookY * 12;
	const lidPath = `M ${inner - side * 4} ${lidIn + 4} Q ${cx - side * 10} ${(lidIn + lidOut) / 2 - 10} ${outer + side * 4} ${lidOut}`;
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
				<path d={`M ${ix - ir} ${iy} A ${ir} ${ir} 0 0 1 ${ix + ir} ${iy} Z`} fill={IRIS_DK} opacity={0.4} />
				<ellipse cx={ix} cy={iy + ir * 0.45} rx={ir * 0.7} ry={ir * 0.4} fill={IRIS_LT} opacity={0.65} />
				<ellipse cx={ix} cy={iy - 2} rx={ir * 0.4} ry={ir * 0.5} fill={IRIS_DK} />
				<circle cx={ix} cy={iy} r={ir} fill="none" stroke={IRIS_DK} strokeWidth={4} />
				<circle cx={ix + ir * 0.3} cy={iy + ir * 0.4} r={ir * 0.17} fill="#fff" />
				<ellipse cx={ix - ir * 0.42} cy={iy - ir * 0.35} rx={ir * 0.22} ry={ir * 0.18} fill="#fff" />
				{/* skin above the lid + soft lid shadow on the white */}
				<path d={`${lidPath} L ${outer + side * 40} -160 L ${inner - side * 40} -160 Z`} fill={SKIN} />
				<path d={lidPath} stroke="#b9a7b8" strokeWidth={26} fill="none" opacity={0.45} transform="translate(0 10)" />
			</g>
			{/* heavy lid line */}
			<path d={lidPath} stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" />
			{/* outer lashes: two flicks + a thin double-lid line */}
			<path d={`M ${outer} ${lidOut + 2} l ${side * 30} -12 M ${outer - side * 6} ${lidOut - 8} l ${side * 26} -22`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
			<path d={`M ${cx + side * 6} ${lidMid - 26} Q ${cx + side * 56} ${lidMid - 34} ${outer + side * 14} ${lidOut - 26}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={open > 0.6 ? 1 : 0} />
			{/* lower lid: thin, toward the outer half */}
			<path d={`M ${cx - side * 20} 84 Q ${cx + side * 44} 86 ${outer - side * 8} 14`} stroke={INK} strokeWidth={5} fill="none" />
		</g>
	);
};

const Brow: React.FC<{side: -1 | 1; y: number; tilt: number; thick: number}> = ({side, y, tilt, thick}) => (
	<path d={`M ${side * 30} ${y + tilt * 30} L ${side * 215} ${y - tilt * 22}`} stroke={INK} strokeWidth={thick} fill="none" strokeLinecap="round" />
);

type MK = 'grin' | 'o' | 'smile' | 'flat' | 'frown' | 'teeth';
const Mouth: React.FC<{kind: MK; open: number}> = ({kind, open}) => {
	const y = 205;
	if (kind === 'grin') {
		const h = 50 + open * 40;
		return (
			<g transform={`translate(0 ${y - 20})`}>
				<path d={`M -112 -16 Q 0 0 112 -16 Q 96 ${h} 0 ${h + 10} Q -96 ${h} -112 -16 Z`} fill="#86202c" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
				<path d="M -100 -11 Q 0 4 100 -11 L 94 10 Q 0 22 -94 10 Z" fill="#fff" />
				<path d={`M -56 ${h - 4} Q 0 ${h - 40} 56 ${h - 4} Q 0 ${h + 10} -56 ${h - 4} Z`} fill="#f07a90" />
			</g>
		);
	}
	if (kind === 'teeth') {
		return (
			<g transform={`translate(0 ${y - 10})`}>
				<path d="M -76 -12 Q 0 -2 76 -12 Q 70 42 0 48 Q -70 42 -76 -12 Z" fill="#86202c" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				<path d="M -68 -8 Q 0 2 68 -8 L 64 12 Q 0 20 -64 12 Z" fill="#fff" />
				<path d="M -56 40 Q 0 24 56 40" stroke="#fff" strokeWidth={11} fill="none" />
			</g>
		);
	}
	if (kind === 'o') {
		const r = 22 + open * 14;
		return (
			<g transform={`translate(0 ${y - 10})`}>
				<ellipse cx={0} cy={0} rx={r * 1.1} ry={r} fill="#86202c" stroke={INK} strokeWidth={10} />
				<ellipse cx={0} cy={r * 0.42} rx={r * 0.62} ry={r * 0.36} fill="#f07a90" />
			</g>
		);
	}
	if (kind === 'smile') return <path d={`M -44 ${y - 12} Q 0 ${y + 18} 44 ${y - 12}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />;
	if (kind === 'frown') return <path d={`M -64 ${y + 16} Q -40 ${y - 22} 0 ${y - 22} Q 40 ${y - 22} 64 ${y + 16}`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />;
	return <path d={`M -30 ${y} L 30 ${y}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />;
};

export const GirlBust: React.FC<GirlProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0}) => {
	const id = React.useMemo(() => `gb${uid++}`, []);
	const ph = (t + 1.1) % 3.3;
	const blink = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
	const sway = Math.sin(t * 1.4) * 3;
	const breathe = Math.sin(t * 2.2) * 5;

	const cfg = {
		calm: {open: 0.95, round: false, slant: 0, brow: -200, bt: 0, bw: 15, m: 'smile', look: 0},
		smug: {open: 0.55, round: false, slant: 0.1, brow: -185, bt: 0.1, bw: 17, m: 'o', look: 0},
		shock: {open: 1, round: true, slant: 0, brow: -225, bt: 0.5, bw: 19, m: 'grin', look: 0},
		happy: {open: 0, round: false, slant: 0, brow: -210, bt: -0.15, bw: 15, m: 'grin', look: 0},
		blush: {open: 0.5, round: false, slant: -0.2, brow: -190, bt: -0.4, bw: 15, m: 'o', look: 0.8},
		talk: {open: 0.92, round: false, slant: 0, brow: -200, bt: 0, bw: 15, m: 'o', look: 0},
		angry: {open: 0.8, round: false, slant: 1, brow: -190, bt: 0.75, bw: 19, m: 'frown', look: 0},
		sad: {open: 0.75, round: false, slant: -0.8, brow: -200, bt: -0.8, bw: 15, m: 'frown', look: 0},
	}[expr];
	const open = cfg.open * (1 - blink);
	const lk = look + cfg.look;
	const mo = mouth ?? (expr === 'talk' ? Math.abs(Math.sin(t * 8)) : 0.6);
	const mKind = (expr === 'talk' && mo < 0.25 ? 'smile' : cfg.m) as MK;
	const blushK = expr === 'blush' ? 1 : expr === 'shock' || expr === 'happy' ? 0.6 : 0.3;

	// traced face: straight cheeks, then a long taper to a soft V chin
	const face = 'M -262 -230 L -250 40 Q -244 120 -204 176 Q -146 252 -64 300 Q -26 318 0 318 Q 26 318 64 300 Q 146 252 204 176 Q 244 120 250 40 L 262 -230 Z';
	const lockL = `M -396 -330 Q -404 300 ${-412 + sway * 1.5} 1500 L ${-236 + sway * 1.5} 1500 Q -268 300 -312 -330 Z`;
	const lockR = `M 396 -330 Q 404 300 ${412 + sway * 1.5} 1500 L ${236 + sway * 1.5} 1500 Q 268 300 312 -330 Z`;
	const zig: [number, number][] = [
		[-300, -190], [-265, -110], [-215, -180], [-160, -104], [-110, -176], [-55, -100], [0, -172], [55, -100], [110, -176], [160, -104], [215, -180], [265, -110], [300, -190],
	];
	return (
		<g transform={`translate(${x} ${y + breathe * 0.2 * s}) scale(${s}) rotate(${tilt + sway * 0.15})`}>
			<defs>
				<linearGradient id={`${id}hair`} gradientUnits="userSpaceOnUse" x1="0" y1="-790" x2="0" y2="1500">
					<stop offset="0" stopColor={HAIR} />
					<stop offset="0.55" stopColor={HAIR} />
					<stop offset="1" stopColor={HAIR_DK} />
				</linearGradient>
				<linearGradient id={`${id}bang`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={HAIR} />
					<stop offset="0.6" stopColor={HAIR} />
					<stop offset="1" stopColor={HAIR_DK} />
				</linearGradient>
				<radialGradient id={`${id}blush`}>
					<stop offset="0" stopColor="#f2546c" stopOpacity={0.75} />
					<stop offset="1" stopColor="#f2546c" stopOpacity={0} />
				</radialGradient>
			</defs>
			{/* back hair: tall dome, long straight sides */}
			<path d={`M -396 -330 C -396 -620 -230 -790 0 -790 C 230 -790 396 -620 396 -330 Q 404 400 ${414 + sway} 1500 L ${-414 + sway} 1500 Q -404 400 -396 -330 Z`} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} />
			{/* body: own outfit — cream blouse with red ribbon under a lavender cardigan */}
			<g transform={`translate(0 ${breathe})`}>
				<path d="M -330 1500 Q -330 560 -150 500 L 150 500 Q 330 560 330 1500 Z" fill="#b8a4d8" stroke={INK} strokeWidth={LW} />
				<path d="M -150 500 L -60 1500 L 60 1500 L 150 500 Z" fill="#fbf4ea" stroke={INK} strokeWidth={9} />
				<path d="M -88 502 L 0 600 L 88 502" fill="#fbf4ea" stroke={INK} strokeWidth={9} />
				<path d="M 0 600 l -62 -30 l 6 60 Z M 0 600 l 62 -30 l -6 60 Z" fill="#d6455a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
				<circle cx={0} cy={600} r={15} fill="#b83246" stroke={INK} strokeWidth={6} />
				{[720, 840, 960].map((yy) => (
					<circle key={yy} cx={0} cy={yy} r={11} fill="#e8dccc" stroke={INK} strokeWidth={5} />
				))}
			</g>
			{/* very thin neck */}
			<path d="M -54 280 L -56 520 Q 0 536 56 520 L 54 280 Z" fill={SKIN} stroke={INK} strokeWidth={9} />
			<path d="M -54 300 Q 0 380 54 300 L 54 280 L -54 280 Z" fill={SKIN_SH} />
			{/* face */}
			<path d={face} fill={SKIN} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			{/* blush, hatch strokes, freckles */}
			{[-1, 1].map((d) => (
				<g key={d}>
					<ellipse cx={d * 180} cy={130} rx={expr === 'blush' ? 110 : 70} ry={expr === 'blush' ? 70 : 34} fill={`url(#${id}blush)`} opacity={blushK} />
					{(expr === 'blush' || expr === 'shock' || expr === 'happy') &&
						[0, 1, 2].map((k) => <line key={k} x1={d * (140 + k * 28)} y1={146} x2={d * (152 + k * 28)} y2={120} stroke="#c85a6a" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
					{[[-198, 105], [-165, 125], [-227, 132]].map(([a, b], i) => (
						<circle key={i} cx={-d * a} cy={b} r={8} fill="#d6927e" opacity={0.85} />
					))}
				</g>
			))}
			{/* nose: tiny hook */}
			<path d="M 6 38 Q -6 60 -2 72 Q 2 88 14 90" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
			<Mouth kind={mKind} open={mo} />
			{expr === 'sad' && <path d="M -190 60 q -16 44 0 64 q 16 -20 0 -64 Z" fill="#9ad4f4" stroke={INK} strokeWidth={6} />}
			{/* side locks: thick wedges outside the face, widening down */}
			<path d={lockL} fill={`url(#${id}hair)`} />
			<path d={lockR} fill={`url(#${id}hair)`} />
			{/* only the long edges are inked: no seam where the locks meet the crown */}
			<path d={`M -396 -330 Q -404 300 ${-412 + sway * 1.5} 1500 M ${-236 + sway * 1.5} 1500 Q -268 300 -312 -330`} stroke={INK} strokeWidth={LW} fill="none" />
			<path d={`M 396 -330 Q 404 300 ${412 + sway * 1.5} 1500 M ${236 + sway * 1.5} 1500 Q 268 300 312 -330`} stroke={INK} strokeWidth={LW} fill="none" />
			{[-1, 1].map((d) => (
				<g key={'sl' + d} stroke={HAIR_LINE} strokeWidth={6} fill="none" strokeLinecap="round">
					<path d={`M ${d * 360} 200 L ${d * 366 + sway} 520`} />
					<path d={`M ${d * 330} 760 L ${d * 336 + sway} 1100`} />
				</g>
			))}
			{/* crown + fringe with zig-zag edge */}
			<path
				d={`M -312 -330 C -320 -580 -200 -712 0 -712 C 200 -712 320 -580 312 -330 L 300 -190 ${zig
					.slice()
					.reverse()
					.slice(1)
					.map(([a, b]) => `L ${a} ${b}`)
					.join(' ')} Z`}
				fill={`url(#${id}bang)`}
				stroke={INK}
				strokeWidth={LW}
				strokeLinejoin="round"
			/>
			{/* thin hairline arc between crown and fringe */}
			<path d="M -312 -330 C -320 -580 -200 -712 0 -712 C 200 -712 320 -580 312 -330" stroke={INK} strokeWidth={5} fill="none" />
			{/* fringe strand lines */}
			{[-215, -115, 5, 125, 225].map((a, i) => (
				<path key={a} d={`M ${a} ${-470 + (i % 2) * 40} L ${a + 2} ${-270 + (i % 2) * 20}`} stroke={HAIR_LINE} strokeWidth={6} strokeLinecap="round" />
			))}
			{/* shine dashes on the crown arc */}
			{[-190, -100, -10, 80, 170, 245].map((a) => {
				const yy = -600 + Math.pow(Math.abs(a - 30) / 220, 2) * 70;
				return <rect key={a} x={a - 26} y={yy - 9} width={52} height={18} rx={9} fill={HAIR_HI} transform={`rotate(${(a - 30) * 0.12} ${a} ${yy})`} />;
			})}
			{/* eyes + brows sit over the fringe like in the reference */}
			<Eye side={-1} open={open} round={cfg.round && open > 0.5} slant={cfg.slant} look={lk} lookY={lookY} irisK={cfg.round ? 0.85 : 1} id={`${id}l`} />
			<Eye side={1} open={open} round={cfg.round && open > 0.5} slant={cfg.slant} look={lk} lookY={lookY} irisK={cfg.round ? 0.85 : 1} id={`${id}r`} />
			<Brow side={-1} y={cfg.brow} tilt={cfg.bt} thick={cfg.bw} />
			<Brow side={1} y={cfg.brow} tilt={cfg.bt} thick={cfg.bw} />
			{expr === 'blush' && <path d="M 330 -470 q 30 50 0 78 q -30 -28 0 -78 Z" fill="#8ccaf2" stroke={INK} strokeWidth={7} />}
			{expr === 'angry' && (
				<g transform="translate(360 -640)" stroke="#e0485e" strokeWidth={13} strokeLinecap="round" fill="none">
					<path d="M -40 -8 q 28 0 28 -28 M 8 -36 q 0 28 28 28 M 36 12 q -28 0 -28 28 M -12 40 q 0 -28 -28 -28" />
				</g>
			)}
			{/* own accessory: gold star clip (reference has a triangle — we don't copy it) */}
			<path d="M 150 -690 l 15 32 l 35 4 l -26 23 l 8 35 l -32 -19 l -32 19 l 8 -35 l -26 -23 l 35 -4 Z" fill="#f4c94c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		</g>
	);
};
