import React from 'react';

/* Даша — bust in the big-eye webcomic manner (style study of the author's reference, own character).
   Geometry traced by onion-skin over the reference close-up. Origin: midpoint between the eyes.
   Face half-width ≈ 262, eye→chin ≈ 320, crown at −790, neck ±60. All sizes/strokes measured from the reference with a PIL scan. */
export type GirlExpr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush' | 'talk' | 'angry' | 'sad';
export type GirlProps = { headOnly?: boolean; hairLen?: number; lockLen?: number; neckEnd?: number; part?: "all" | "back" | "front";x: number; y: number; s?: number; expr: GirlExpr; t?: number; look?: number; lookY?: number; mouth?: number; tilt?: number};

const INK = '#1e1513';
const SKIN = '#f9dcca';
const SKIN_SH = '#ecc7b4';
// hair: own plum/lilac hue, lightness measured from the reference (L ≈ 135 crown → 110 lower hair → 90 fringe tips)
const HAIR_TOP = '#9a7cb4';
const HAIR = '#8a6ca6';
const HAIR_DK = '#7c609a';
const HAIR_FR = '#644a84';
const HAIR_LINE = '#4e3868'; // strands: darker hair colour, not ink
const HAIR_HI = '#cdb8e6';
const IRIS = '#a888e6';
const IRIS_DK = '#5a3ca2';
const IRIS_LT = '#dccbf8';
const LW = 20; // outlines: measured 10 px at 576-wide frame = 20 units (~8 % of face half-width)

let uid = 0;

type EyeP = {side: -1 | 1; open: number; slant: number; look: number; lookY: number; irisK?: number; happy?: boolean; id: string};
const BROW = 15;
const ZW = 20; // fringe zig-zag edge
/** quadratic Bézier point */
const qb = (p0: number, c: number, p2: number, u: number) => (1 - u) * (1 - u) * p0 + 2 * u * (1 - u) * c + u * u * p2;
/** soft anime eye. side −1 = viewer's left. open: 0 closed … 1 normal … 1.15 wide (surprise).
    slant > 0: inner end of the lid lower (angry), < 0: inner end higher (sad). */
const Eye: React.FC<EyeP> = ({side, open, slant, look, lookY, irisK = 1, happy, id}) => {
	const cx = side * 123;
	const wide = Math.max(0, Math.min(1, (open - 1) / 0.15));
	const c = Math.max(0, Math.min(1, 1 - open));
	// almond white: 184 wide, top −100 (−116 wide), bottom +64
	const top = -100 - 16 * wide;
	const bot = 64 + 6 * wide;
	const xIn = cx - side * 90;
	const xOut = cx + side * 94;
	const shape = `M ${xIn} -14 C ${xIn} ${top * 0.62} ${cx - side * 52} ${top} ${cx + side * 6} ${top} C ${cx + side * 60} ${top} ${xOut} ${top * 0.6} ${xOut} -18 C ${xOut} ${bot * 0.55} ${cx + side * 52} ${bot} ${cx} ${bot} C ${cx - side * 50} ${bot} ${xIn} ${bot * 0.5} ${xIn} -14 Z`;
	// upper lid curve (inner end → outer end), passes midY in its middle
	const midY = top + 6 + c * 150 + Math.abs(slant) * 20;
	const yIn = -24 + c * 40 + slant * 26;
	const yOut = -42 + c * 44 - slant * 26;
	const pIn = cx - side * 100;
	const pOut = cx + side * 104;
	const cX = cx + side * 8;
	const cY = (4 * midY - yIn - yOut) / 2;
	const lidPt = (u: number): [number, number] => [qb(pIn, cX, pOut, u), qb(yIn, cY, yOut, u)];
	const N = 18;
	const pts = Array.from({length: N + 1}, (_, i) => lidPt(i / N));
	const lidCurve = `M ${pIn} ${yIn} Q ${cX} ${cY} ${pOut} ${yOut}`;
	if (open < 0.08) {
		if (happy) {
			// ^ ^ smiling closed eye
			return (
				<g stroke={INK} strokeLinecap="round" fill="none">
					<path d={`M ${cx - 80} 14 Q ${cx} -62 ${cx + 80} 14`} strokeWidth={18} />
					<path d={`M ${cx + side * 74} 4 l ${side * 26} -16`} strokeWidth={11} />
				</g>
			);
		}
		// blink: soft downward lid line with lashes
		return (
			<g stroke={INK} strokeLinecap="round" fill="none">
				<path d={`M ${cx - 86} 6 Q ${cx} 46 ${cx + 86} 6`} strokeWidth={16} />
				<path d={`M ${cx + side * 80} 6 l ${side * 26} -14`} strokeWidth={11} />
				<path d={`M ${cx + side * 56} 20 l ${side * 18} 22`} strokeWidth={8} />
			</g>
		);
	}
	// tapered lash line: thin at the inner corner, thick at the outer end, with a little wing
	const th = (u: number) => 8 + 22 * Math.pow(u, 1.4);
	const lashFill =
		`M ${pts.map(([x, y]) => `${x.toFixed(1)} ${(y + 4).toFixed(1)}`).join(' L ')} ` +
		`L ${(pOut + side * 22).toFixed(1)} ${(yOut - 26).toFixed(1)} ` +
		`L ${pts
			.slice()
			.reverse()
			.map(([x, y], i) => `${x.toFixed(1)} ${(y - th(1 - i / N)).toFixed(1)}`)
			.join(' L ')} Z`;
	const below = `${lidCurve} L ${pOut} 220 L ${pIn} 220 Z`;
	const rx = 60 * irisK;
	const ry = 74 * irisK;
	const ix = cx + look * 22 - side * 4;
	const iy = Math.max(-6, Math.min(16, midY + ry - 44)) + lookY * 10;
	const [l1x, l1y] = lidPt(0.72);
	const [l2x, l2y] = lidPt(0.88);
	return (
		<g>
			<defs>
				<linearGradient id={`${id}ig`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={IRIS_DK} />
					<stop offset="0.5" stopColor={IRIS} />
					<stop offset="1" stopColor={IRIS_LT} />
				</linearGradient>
				<clipPath id={`${id}lid`}>
					<path d={below} />
				</clipPath>
				<clipPath id={id}>
					<path d={shape} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}lid)`}>
				<path d={shape} fill="#fff" />
				<g clipPath={`url(#${id})`}>
					{/* iris: gradient, ring, pupil, light crescent and highlights */}
					<ellipse cx={ix} cy={iy} rx={rx} ry={ry} fill={`url(#${id}ig)`} />
					<ellipse cx={ix} cy={iy + ry * 0.48} rx={rx * 0.6} ry={ry * 0.32} fill={IRIS_LT} opacity={0.7} />
					<ellipse cx={ix} cy={iy - ry * 0.04} rx={rx * 0.42} ry={ry * 0.5} fill="#2e1a52" />
					<ellipse cx={ix} cy={iy} rx={rx - 3} ry={ry - 3} fill="none" stroke={IRIS_DK} strokeWidth={7} />
					{/* shadow of the lid on the eyeball */}
					<path d={lidCurve} stroke="#9a86c4" strokeWidth={34} fill="none" opacity={0.55} />
					<ellipse cx={ix - rx * 0.4} cy={iy - ry * 0.36} rx={rx * 0.3} ry={ry * 0.24} fill="#fff" />
					<circle cx={ix + rx * 0.42} cy={iy - ry * 0.3} r={rx * 0.11} fill="#fff" />
					<circle cx={ix + rx * 0.3} cy={iy + ry * 0.5} r={rx * 0.15} fill="#fff" opacity={0.9} />
				</g>
				{/* thin lower contour, a bit darker at the outer corner */}
				<path d={`M ${cx - side * 30} ${bot - 1} Q ${cx + side * 56} ${bot - 4} ${xOut - side * 6} ${bot * 0.25}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
			</g>
			<path d={lashFill} fill={INK} strokeLinejoin="round" />
			{/* lashes */}
			<g stroke={INK} strokeLinecap="round" fill="none">
				<path d={`M ${l1x} ${l1y - th(0.72) + 6} q ${side * 4} -14 ${side * 18} -24`} strokeWidth={8} />
				<path d={`M ${l2x} ${l2y - th(0.88) + 6} q ${side * 10} -10 ${side * 28} -14`} strokeWidth={8} />
			</g>
		</g>
	);
};

/** thin soft arched brow; tilt > 0: inner end lower (angry), < 0: inner end higher (sad) */
const Brow: React.FC<{side: -1 | 1; y: number; tilt: number; thick: number}> = ({side, y, tilt, thick}) => (
	<path d={`M ${side * 40} ${y + tilt * 40 + 6} Q ${side * 120} ${y - 22 - tilt * 4} ${side * 196} ${y - tilt * 28 + 8}`} stroke={INK} strokeWidth={thick} fill="none" strokeLinecap="round" />
);

type MK = 'grin' | 'o' | 'smile' | 'flat' | 'frown' | 'teeth';
const Mouth: React.FC<{kind: MK; open: number}> = ({kind, open}) => {
	const y = 212;
	if (kind === 'grin') {
		// cute open smile: small "D" mouth with a tongue, no teeth row
		const h = 34 + open * 18;
		return (
			<g transform={`translate(0 ${y - 22})`}>
				<path d={`M -58 0 Q 0 12 58 0 Q 50 ${h} 0 ${h + 4} Q -50 ${h} -58 0 Z`} fill="#8e2a36" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				<path d={`M -30 ${h - 2} Q 0 ${h - 26} 30 ${h - 2} Q 0 ${h + 6} -30 ${h - 2} Z`} fill="#f08a9c" />
			</g>
		);
	}
	if (kind === 'teeth') {
		return (
			<g transform={`translate(0 ${y - 10})`}>
				<path d="M -76 -12 Q 0 -2 76 -12 Q 70 42 0 48 Q -70 42 -76 -12 Z" fill="#86202c" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
				<path d="M -68 -8 Q 0 2 68 -8 L 64 12 Q 0 20 -64 12 Z" fill="#fff" />
				<path d="M -56 40 Q 0 24 56 40" stroke="#fff" strokeWidth={11} fill="none" />
			</g>
		);
	}
	if (kind === 'o') {
		const r = 17 + open * 12;
		return (
			<g transform={`translate(0 ${y - 10})`}>
				<ellipse cx={0} cy={0} rx={r * 0.92} ry={r * 1.08} fill="#8e2a36" stroke={INK} strokeWidth={10} />
				<ellipse cx={0} cy={r * 0.42} rx={r * 0.62} ry={r * 0.36} fill="#f07a90" />
			</g>
		);
	}
	if (kind === 'smile') return <path d={`M -40 ${y - 10} Q 0 ${y + 16} 40 ${y - 10}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />;
	if (kind === 'frown') return <path d={`M -38 ${y + 8} Q 0 ${y - 14} 38 ${y + 8}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />;
	return <path d={`M -24 ${y} L 24 ${y}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />;
};

export const GirlBust: React.FC<GirlProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0, headOnly = false, neckEnd = 440, hairLen = 1500, lockLen = 1500, part = "all"}) => {
	const id = React.useMemo(() => `gb${uid++}`, []);
	const ph = (t + 1.1) % 3.3;
	const blink = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
	const sway = Math.sin(t * 1.4) * 3;
	const breathe = Math.sin(t * 2.2) * 5;

	const cfg = {
		calm: {open: 1, slant: 0, brow: -206, bt: 0, m: 'smile', look: 0},
		smug: {open: 0.6, slant: 0.1, brow: -196, bt: 0.15, m: 'smile', look: 0},
		shock: {open: 1.15, slant: 0, brow: -236, bt: -0.25, m: 'o', look: 0},
		happy: {open: 0, slant: 0, brow: -214, bt: -0.15, m: 'grin', look: 0},
		blush: {open: 0.62, slant: -0.25, brow: -204, bt: -0.35, m: 'o', look: 0.8},
		talk: {open: 0.98, slant: 0, brow: -206, bt: 0, m: 'o', look: 0},
		angry: {open: 0.82, slant: 0.8, brow: -192, bt: 0.75, m: 'frown', look: 0},
		sad: {open: 0.8, slant: -0.6, brow: -206, bt: -0.7, m: 'frown', look: 0},
	}[expr];
	const open = cfg.open * (1 - blink);
	const lk = look + cfg.look;
	const mo = mouth ?? (expr === 'talk' ? Math.abs(Math.sin(t * 8)) : 0.6);
	const mKind = (expr === 'talk' && mo < 0.25 ? 'smile' : cfg.m) as MK;
	const blushK = expr === 'blush' ? 1 : expr === 'shock' || expr === 'happy' ? 0.6 : 0.3;

	// traced face: straight cheeks, then a long taper to a soft V chin
	const face = 'M -292 -230 L -277 -90 L -263 0 L -257 40 Q -250 120 -209 176 Q -150 252 -66 302 Q -27 320 0 320 Q 27 320 66 302 Q 150 252 209 176 Q 250 120 257 40 L 263 0 L 277 -90 L 292 -230 Z';
	const lockL = `M -330 -330 C -344 -150 -368 150 ${-386 + sway * 1.5} ${lockLen} L ${-230 + sway * 1.5} ${lockLen} L -236 180 Q -250 100 -257 40 L -263 0 L -277 -90 L -292 -230 Q -300 -300 -330 -330 Z`;
	const lockR = `M 330 -330 C 344 -150 368 150 ${386 + sway * 1.5} ${lockLen} L ${230 + sway * 1.5} ${lockLen} L 236 180 Q 250 100 257 40 L 263 0 L 277 -90 L 292 -230 Q 300 -300 330 -330 Z`;
	const zig: [number, number][] = [
		[-290, -172], [-222, -110], [-170, -165], [-114, -108], [-60, -188], [0, -106], [60, -188], [114, -108], [170, -165], [222, -110], [290, -172],
	];
	return (
		<g transform={`translate(${x} ${y + breathe * 0.2 * s}) scale(${s})`}>
			<defs>
				<linearGradient id={`${id}hair`} gradientUnits="userSpaceOnUse" x1="0" y1="-790" x2="0" y2="1500">
					<stop offset="0" stopColor={HAIR_TOP} />
					<stop offset="0.3" stopColor={HAIR} />
					<stop offset="0.6" stopColor={HAIR_DK} />
					<stop offset="1" stopColor="#725890" />
				</linearGradient>
				<linearGradient id={`${id}bang`} gradientUnits="userSpaceOnUse" x1="0" y1="-704" x2="0" y2="-100">
					<stop offset="0" stopColor={HAIR_TOP} />
					<stop offset="0.35" stopColor="#84669f" />
					<stop offset="0.62" stopColor="#74589a" />
					<stop offset="0.8" stopColor={HAIR_FR} />
					<stop offset="1" stopColor="#5e4480" />
				</linearGradient>
				<radialGradient id={`${id}blush`}>
					<stop offset="0" stopColor="#f2546c" stopOpacity={0.75} />
					<stop offset="1" stopColor="#f2546c" stopOpacity={0} />
				</radialGradient>
			</defs>
			{part !== "front" && <g transform={`rotate(${tilt + sway * 0.15} 0 290)`}>{/* back hair: tall dome, long straight sides */}
			<path d={`M -388 -330 C -392 -620 -230 -790 0 -790 C 230 -790 392 -620 388 -330 C 374 -150 388 250 400 450 L ${412 + sway} ${hairLen - 120} Q ${380 + sway} ${hairLen} ${250 + sway} ${hairLen + 20} L ${170 + sway} ${hairLen - 60} L ${60 + sway} ${hairLen + 40} L ${-50 + sway} ${hairLen - 50} L ${-160 + sway} ${hairLen + 30} L ${-250 + sway} ${hairLen - 30} Q ${-380 + sway} ${hairLen} ${-412 + sway} ${hairLen - 120} L -400 450 C -388 250 -374 -150 -388 -330 Z`} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} /></g>}
			{part !== "back" && <>
			{!headOnly && (<>{/* body: own outfit — cream blouse with red ribbon under a lavender cardigan */}
			<g transform={`translate(0 ${breathe})`}>
				<path d="M -330 1500 Q -330 560 -150 500 L 150 500 Q 330 560 330 1500 Z" fill="#b8a4d8" stroke={INK} strokeWidth={LW} />
				<path d="M -150 500 L -60 1500 L 60 1500 L 150 500 Z" fill="#fbf4ea" stroke={INK} strokeWidth={LW} />
				<path d="M -88 502 L 0 600 L 88 502" fill="#fbf4ea" stroke={INK} strokeWidth={LW} />
				<path d="M 0 600 l -62 -30 l 6 60 Z M 0 600 l 62 -30 l -6 60 Z" fill="#d6455a" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
				<circle cx={0} cy={600} r={15} fill="#b83246" stroke={INK} strokeWidth={6} />
				{[720, 840, 960].map((yy) => (
					<circle key={yy} cx={0} cy={yy} r={11} fill="#e8dccc" stroke={INK} strokeWidth={5} />
				))}
			</g></>)}
			{/* very thin neck */}
			<path d={headOnly ? `M -60 280 L -60 ${neckEnd} Q 0 ${neckEnd + 30} 60 ${neckEnd} L 60 280 Z` : "M -60 280 L -60 520 Q 0 536 60 520 L 60 280 Z"} fill={SKIN} stroke={INK} strokeWidth={10} />
			<path d="M -55 300 Q 0 380 55 300 L 55 280 L -55 280 Z" fill={SKIN_SH} />
			<g transform={`rotate(${tilt + sway * 0.15} 0 290)`}>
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
			<path d="M 10 40 Q 2 64 8 90" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
			<Mouth kind={mKind} open={mo} />
			{expr === 'sad' && <path d="M -190 60 q -16 44 0 64 q 16 -20 0 -64 Z" fill="#9ad4f4" stroke={INK} strokeWidth={6} />}
			{/* side locks: thick wedges outside the face, widening down */}
			<path d={lockL} fill={`url(#${id}hair)`} />
			<path d={lockR} fill={`url(#${id}hair)`} />
			{/* only the long edges are inked: no seam where the locks meet the crown */}
			<path d={lockL} stroke={INK} strokeWidth={LW} fill="none" strokeLinejoin="round" />
			<path d={lockR} stroke={INK} strokeWidth={LW} fill="none" strokeLinejoin="round" />
			{[-1, 1].map((d) => (
				<g key={'sl' + d} stroke={HAIR_LINE} strokeWidth={8} fill="none" strokeLinecap="round">
					<path d={`M ${d * 320} 200 L ${d * 326 + sway} 520`} />
					<path d={`M ${d * 300} 760 L ${d * 306 + sway} 1100`} />
				</g>
			))}
			{/* crown + fringe with zig-zag edge */}
			<path
				d={`M -300 -330 C -306 -570 -190 -704 0 -704 C 190 -704 306 -570 300 -330 L 290 -172 ${zig
					.slice()
					.reverse()
					.slice(1)
					.map(([a, b]) => `L ${a} ${b}`)
					.join(' ')} Z`}
				fill={`url(#${id}bang)`}
			/>
			{/* zig-zag edge: medium ink */}
			<path d={`M ${zig.map(([a, b]) => `${a} ${b}`).join(' L ')}`} stroke={INK} strokeWidth={ZW} fill="none" strokeLinejoin="round" strokeLinecap="round" />
			{/* thin hairline arc between crown and fringe */}
			<path d="M -300 -330 C -306 -570 -190 -704 0 -704 C 190 -704 306 -570 300 -330" stroke={INK} strokeWidth={7} fill="none" />
			{/* fringe strand lines */}
			{[-215, -115, 5, 125, 225].map((a, i) => (
				<path key={a} d={`M ${a} ${-470 + (i % 2) * 40} L ${a + 2} ${-270 + (i % 2) * 20}`} stroke={HAIR_LINE} strokeWidth={8} strokeLinecap="round" />
			))}
			{/* shine dashes on the crown arc */}
			{[-190, -100, -10, 80, 170, 245].map((a) => {
				const yy = -600 + Math.pow(Math.abs(a - 30) / 220, 2) * 70;
				return <rect key={a} x={a - 26} y={yy - 9} width={52} height={18} rx={9} fill={HAIR_HI} transform={`rotate(${(a - 30) * 0.12} ${a} ${yy})`} />;
			})}
			{/* eyes + brows sit over the fringe like in the reference */}
			<Eye side={-1} open={open} slant={cfg.slant} look={lk} lookY={lookY} happy={expr === 'happy'} id={`${id}l`} />
			<Eye side={1} open={open} slant={cfg.slant} look={lk} lookY={lookY} happy={expr === 'happy'} id={`${id}r`} />
			<Brow side={-1} y={cfg.brow} tilt={cfg.bt} thick={BROW} />
			<Brow side={1} y={cfg.brow} tilt={cfg.bt} thick={BROW} />
			{expr === 'blush' && <path d="M 330 -470 q 30 50 0 78 q -30 -28 0 -78 Z" fill="#8ccaf2" stroke={INK} strokeWidth={7} />}
			{expr === 'angry' && (
				<g transform="translate(360 -640)" stroke="#e0485e" strokeWidth={13} strokeLinecap="round" fill="none">
					<path d="M -40 -8 q 28 0 28 -28 M 8 -36 q 0 28 28 28 M 36 12 q -28 0 -28 28 M -12 40 q 0 -28 -28 -28" />
				</g>
			)}
			{/* own accessory: gold star clip (reference has a triangle — we don't copy it) */}
			<path d="M 150 -690 l 15 32 l 35 4 l -26 23 l 8 35 l -32 -19 l -32 19 l 8 -35 l -26 -23 l 35 -4 Z" fill="#f4c94c" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
			</g>
		</>}</g>
	);
};
