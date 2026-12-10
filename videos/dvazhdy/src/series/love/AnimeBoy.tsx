import React from 'react';

/* Тим — boy bust in the «big-eye webcomic» manner (style only, own character).
   Units: origin = between the eyes, eye centres at x ±72, face ±160, chin y≈180,
   hair top y≈-362, neck to y≈400. Proportions measured on the reference by onion-skin. */
export type BoyExpr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush' | 'talk' | 'angry' | 'sad';
export type BoyBustProps = {x: number; y: number; s?: number; expr: BoyExpr; t?: number; look?: number; lookY?: number; mouth?: number; tilt?: number};

const INK = '#22160f';
const LW = 10.5; // measured on the reference: face ~8 units, hair silhouette ~10, chin ~11
const LW_HAIR = 8.6;
const SKIN = '#f8dfcb';
const SKIN_SH = '#ecc6ad';
const HAIR = '#a67a38'; // sandy, brightness matched to the reference (lum≈118 top → 76 bottom)
const HAIR_DK = '#644420';
const HAIR_LN = '#4e3014';
const HAIR_HI = '#deb27a';
const IRIS_TOP = '#23466e';
const IRIS_MID = '#4a7cae';
const IRIS_LOW = '#9cc6e6';
const HOOD = '#3c5f96';
const HOOD_SH = '#2c4a78';

const blinkAt = (t: number, seed: number) => {
	const period = 3.1 + (seed % 3) * 0.4;
	const p = (t + seed * 0.7) % period;
	return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0;
};

/** lash prongs at the outer end of the lid bar */
const Lashes: React.FC<{x: number; y: number; side: number; n?: number}> = ({x, y, side, n = 2}) => (
	<g>
		{Array.from({length: n}).map((_, i) => (
			<path key={i} d={`M ${x - side * i * 9} ${y + i * 2} q ${side * 8} -2 ${side * (12 + i * 2)} ${-8 - i * 5}`} stroke={INK} strokeWidth={6 - i} fill="none" strokeLinecap="round" />
		))}
	</g>
);

const Eye: React.FC<{side: -1 | 1; expr: BoyExpr; look: number; lookY: number; blink: number}> = ({side, expr, look, lookY, blink}) => {
	const cx = side * 72;
	const inner = -side;
	const id = `boyEye${side}`;
	const gid = `boyIris${side}`;
	if (expr === 'happy' || blink > 0.75) {
		const up = expr === 'happy';
		return (
			<g>
				<path d={up ? `M ${cx - 44} 12 Q ${cx} -30 ${cx + 44} 12` : `M ${cx - 46} 4 Q ${cx} 22 ${cx + 46} 4`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
				<Lashes x={cx + side * 44} y={up ? 10 : 4} side={side} />
			</g>
		);
	}
	const shock = expr === 'shock';
	const flat = expr === 'smug' || expr === 'blush' || expr === 'angry' || expr === 'sad';
	// sclera: tall rounded oval (open) — smug uses the same oval cut by a flat lid bar
	const rx = shock ? 52 : flat ? 54 : 57;
	const ry = shock ? 46 : flat ? 33 : 41;
	const ey = flat ? 4 : -10;
	const white = `M ${cx} ${ey - ry} C ${cx + rx * 1.1} ${ey - ry} ${cx + rx * 1.05} ${ey + ry} ${cx} ${ey + ry} C ${cx - rx * 1.05} ${ey + ry} ${cx - rx * 1.1} ${ey - ry} ${cx} ${ey - ry} Z`;
	let lidY = ey - ry - 4;
	if (expr === 'smug') lidY = -19;
	if (expr === 'blush') lidY = -18;
	if (expr === 'sad') lidY = -16;
	if (expr === 'angry') lidY = -14;
	lidY = lidY + (ey + ry - lidY) * blink;
	const slant = expr === 'angry' ? 12 : expr === 'sad' ? -10 : 0; // + = inner end lower
	const yIn = lidY + slant;
	const yOut = lidY - slant * 0.5;
	const irx = shock ? 20 : 31;
	const iry = shock ? 24 : 39;
	const ix = cx + look * 19 + (shock ? 0 : -inner * 1);
	const iy = (flat ? ey - 11 : ey + 2) + lookY * 7;
	const xIn = cx + inner * 50;
	const xOut = cx + side * 54;
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<path d={white} />
				</clipPath>
				<linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={IRIS_TOP} />
					<stop offset="0.5" stopColor={IRIS_MID} />
					<stop offset="1" stopColor={IRIS_LOW} />
				</linearGradient>
			</defs>
			<path d={white} fill="#fffdf9" />
			<g clipPath={`url(#${id})`}>
				<ellipse cx={ix} cy={iy} rx={irx} ry={iry} fill={`url(#${gid})`} stroke={INK} strokeWidth={4} />
				<ellipse cx={ix} cy={iy - iry * 0.12} rx={irx * 0.46} ry={iry * 0.56} fill="#0e1a2a" />
				<circle cx={ix - irx * 0.42} cy={iy - iry * 0.42} r={irx * 0.36} fill="#fff" />
				<circle cx={ix + irx * 0.45} cy={iy - iry * 0.5} r={irx * 0.13} fill="#fff" />
				<circle cx={ix + irx * 0.3} cy={iy + iry * 0.5} r={irx * 0.18} fill="#fff" opacity={0.9} />
				{/* skin above the lid */}
				<path d={`M ${cx - 80} -120 L ${cx + 80} -120 L ${cx + 80} ${side > 0 ? yOut : yIn} L ${cx - 80} ${side > 0 ? yIn : yOut} Z`} fill={SKIN} />
				<path d={`M ${cx - 80} ${side > 0 ? yIn : yOut} L ${cx + 80} ${side > 0 ? yOut : yIn} l 0 10 L ${cx - 80} ${(side > 0 ? yIn : yOut) + 10} Z`} fill="#000" opacity={0.1} />
			</g>
			{/* thick rim along the lower half of the eye */}
			<path d={`M ${cx - rx * 0.95} ${ey + 8} C ${cx - rx * 0.9} ${ey + ry + 2} ${cx + rx * 0.9} ${ey + ry + 2} ${cx + rx * 0.95} ${ey + 8}`} stroke={INK} strokeWidth={flat ? 7 : 5} fill="none" strokeLinecap="round" />
			{flat ? (
				<g>
					{/* flat thick lid bar (bored / smug look) */}
					<path d={`M ${xIn} ${yIn} L ${xOut} ${yOut}`} stroke={INK} strokeWidth={12.5} strokeLinecap="round" />
					<Lashes x={xOut - side * 2} y={yOut} side={side} />
				</g>
			) : (
				<g>
					{/* arched thick lid over the oval */}
					<path d={`M ${cx + inner * (rx + 2)} ${ey - 4} C ${cx + inner * rx} ${lidY - 6} ${cx + side * rx * 0.6} ${lidY - 8} ${xOut} ${ey - ry * 0.5}`} stroke={INK} strokeWidth={19} fill="none" strokeLinecap="round" />
					<Lashes x={xOut - side * 2} y={ey - ry * 0.5} side={side} />
				</g>
			)}
		</g>
	);
};

const Brow: React.FC<{side: -1 | 1; expr: BoyExpr}> = ({side, expr}) => {
	if (expr === 'smug') return null; // hidden under the bangs in the reference
	const cx = side * 72;
	const inner = -side;
	let y = -66;
	let tiltIn = 0;
	if (expr === 'shock') y = -84;
	if (expr === 'angry') tiltIn = 16;
	if (expr === 'sad' || expr === 'blush') tiltIn = -12;
	return <path d={`M ${cx + inner * 30} ${y + tiltIn} Q ${cx} ${y - 12} ${cx + side * 34} ${y + 2}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />;
};

const Mouth: React.FC<{expr: BoyExpr; t: number; mouth?: number}> = ({expr, t, mouth}) => {
	const m = mouth ?? (expr === 'talk' ? 0.35 + 0.35 * Math.abs(Math.sin(t * 8)) * (0.6 + 0.4 * Math.sin(t * 3.1)) : 0);
	const Y = 112;
	if (expr === 'happy' || expr === 'shock' || m > 0.05) {
		const w = expr === 'shock' ? 30 : expr === 'happy' ? 40 : 22 + m * 14;
		const h = expr === 'shock' ? 46 : expr === 'happy' ? 40 : 10 + m * 30;
		return (
			<g transform={`translate(0 ${Y})`}>
				<path d={`M ${-w} -6 Q 0 2 ${w} -6 Q ${w * 0.85} ${h} 0 ${h + 2} Q ${-w * 0.85} ${h} ${-w} -6 Z`} fill="#7c1c22" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				<path d={`M ${-w + 5} -4 Q 0 3 ${w - 5} -4 L ${w - 9} ${Math.min(9, h * 0.3)} Q 0 ${Math.min(13, h * 0.35)} ${-w + 9} ${Math.min(9, h * 0.3)} Z`} fill="#fff" />
				{h > 18 && <path d={`M ${-w * 0.52} ${h - 3} Q 0 ${h - 3 - h * 0.38} ${w * 0.52} ${h - 3} Q 0 ${h + 2} ${-w * 0.52} ${h - 3} Z`} fill="#ea8a92" />}
			</g>
		);
	}
	if (expr === 'blush') return <path d={`M -28 ${Y} q 7 -9 14 0 q 7 9 14 0 q 7 -9 14 0 q 7 9 14 0`} stroke={INK} strokeWidth={LW} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	if (expr === 'angry')
		return (
			<g transform={`translate(0 ${Y})`}>
				<path d="M -28 -4 L 28 -4 L 24 16 L -24 16 Z" fill="#fff" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<line x1={-26} y1={6} x2={26} y2={6} stroke={INK} strokeWidth={2.5} />
				{[-12, 0, 12].map((x) => (
					<line key={x} x1={x} y1={-4} x2={x} y2={16} stroke={INK} strokeWidth={2.5} />
				))}
			</g>
		);
	if (expr === 'sad') return <path d={`M -20 ${Y + 8} Q 0 ${Y - 6} 20 ${Y + 8}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
	return <path d={`M -40 ${Y - 6} Q 0 ${Y + 16} 40 ${Y - 10}`} stroke={INK} strokeWidth={7.5} fill="none" strokeLinecap="round" />;
};

/* hair outline (outer side) — big lumpy mop; points walked clockwise from the left lock tip */
const OUTER: [number, number][] = [
	[-188, 66], [-212, 18], [-246, -50], [-238, -128], [-252, -200], [-218, -276], [-168, -342], [-94, -376], [0, -388],
	[94, -376], [168, -342], [220, -278], [254, -200], [246, -128], [258, -52], [222, 14], [186, 60],
];
const lumpy = (pts: [number, number][]) => {
	let d = `M ${pts[0][0]} ${pts[0][1]}`;
	for (let i = 1; i < pts.length; i++) {
		const [x1, y1] = pts[i - 1];
		const [x2, y2] = pts[i];
		const mx = (x1 + x2) / 2;
		const my = (y1 + y2) / 2;
		const L = Math.hypot(x2 - x1, y2 - y1) || 1;
		const nx = -(y2 - y1) / L; // outward for a clockwise walk around the top
		const ny = (x2 - x1) / L;
		const b = 26 + ((i * 13) % 10);
		d += ` Q ${mx - nx * b} ${my - ny * b} ${x2} ${y2}`;
	}
	return d;
};
/* bangs bottom edge, right → left: pointed strands, one long tip between the eyes */
const BANGS: [number, number][] = [
	[186, 60], [162, -40], [154, -122], [128, -46], [96, -128], [44, -42], [20, -130], [-2, 14], [-26, -130], [-84, -40],
	[-104, -128], [-130, -50], [-152, -122], [-162, -40], [-188, 66],
];
const bangsPath = () => {
	let d = '';
	for (let i = 1; i < BANGS.length; i++) {
		const [x1, y1] = BANGS[i - 1];
		const [x2, y2] = BANGS[i];
		const down = y2 > y1;
		const bend = (x1 + x2) / 2 > 0 ? 1 : -1;
		d += ` Q ${(x1 + x2) / 2 + bend * (down ? 8 : -6)} ${(y1 + y2) / 2 + (down ? -10 : 8)} ${x2} ${y2}`;
	}
	return d;
};
const STRANDS = [
	'M -112 -318 Q -150 -230 -140 -150 Q -134 -110 -146 -96',
	'M -40 -346 Q -58 -260 -38 -190 Q -26 -150 -40 -124',
	'M 22 -352 Q 30 -280 18 -200',
	'M 74 -344 Q 90 -260 86 -190 Q 84 -150 100 -122',
	'M 150 -306 Q 168 -230 164 -160 Q 162 -120 158 -110',
	'M -196 -214 Q -214 -150 -200 -74',
	'M 206 -210 Q 222 -140 210 -70',
];
// small inward curl hooks that grow out of the outline (left side +1 = curls toward the face)
const CURLS: [number, number, number][] = [
	[-246, -50, 1], [-252, -200, 1], [258, -52, -1], [254, -200, -1],
];

export const BoyBust: React.FC<BoyBustProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0}) => {
	const bl = expr === 'happy' ? 0 : blinkAt(t, 5);
	const bob = Math.sin(t * 1.4) * 3;
	const hb = Math.sin(t * 1.4 - 0.6) * 3; // hair lags behind the head
	const headRot = tilt + Math.sin(t * 0.9) * 1.2;
	const face = 'M -160 -150 L -160 10 Q -156 98 -104 148 Q -56 178 0 176 Q 56 178 104 148 Q 156 98 160 10 L 160 -150 Q 150 -268 0 -276 Q -150 -268 -160 -150 Z';
	const hairD = lumpy(OUTER) + bangsPath() + ' Z';
	return (
		<g transform={`translate(${x} ${y + bob}) scale(${s})`}>
			<defs>
				<linearGradient id="boyHairG" x1="0" y1="-370" x2="0" y2="70" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor={HAIR} />
					<stop offset="0.55" stopColor={HAIR} />
					<stop offset="1" stopColor={HAIR_DK} />
				</linearGradient>
			</defs>
			{/* hoodie + steep shoulders */}
			<path d="M -300 700 Q -290 470 -150 410 Q -90 390 -44 386 L 44 386 Q 90 390 150 410 Q 290 470 300 700 Z" fill={HOOD} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			<path d="M -124 406 Q -154 342 -90 332 L 90 332 Q 154 342 124 406 Q 0 440 -124 406 Z" fill={HOOD_SH} stroke={INK} strokeWidth={LW} />
			<path d="M -34 420 L -40 520 M 34 420 L 40 520" stroke="#e8e8e8" strokeWidth={5} strokeLinecap="round" />
			<g transform={`rotate(${headRot} 0 380)`}>
				{/* neck */}
				<path d="M -44 146 L -46 394 Q 0 406 46 394 L 44 146 Z" fill={SKIN} stroke={INK} strokeWidth={5.5} />
				<path d="M -44 160 Q 0 208 44 160 L 44 146 L -44 146 Z" fill={SKIN_SH} />
				{/* face */}
				<path d={face} fill={SKIN} stroke={INK} strokeWidth={LW} />
				{/* the chin line is heavier in the reference (~10) */}
				<path d="M -112 140 Q -56 178 0 176 Q 56 178 112 140" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
				{/* blush with hatching */}
				{[-1, 1].map((d) => (
					<g key={d}>
						<ellipse cx={d * 118} cy={66} rx={expr === 'blush' ? 44 : 34} ry={expr === 'blush' ? 22 : 15} fill="#f2858e" opacity={expr === 'blush' ? 0.55 : 0.25} />
						{(expr === 'blush' || expr === 'shock') &&
							[0, 1, 2].map((k) => <line key={k} x1={d * (98 + k * 16)} y1={56} x2={d * (90 + k * 16)} y2={74} stroke="#c8606a" strokeWidth={3} strokeLinecap="round" />)}
					</g>
				))}
				<Brow side={-1} expr={expr} />
				<Brow side={1} expr={expr} />
				<Eye side={-1} expr={expr} look={look} lookY={lookY} blink={bl} />
				<Eye side={1} expr={expr} look={look} lookY={lookY} blink={bl} />
				{/* nose hook */}
				<path d="M 0 20 Q -9 38 -4 50 Q 0 60 6 60" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
				<Mouth expr={expr} t={t} mouth={mouth} />
				{/* hair: one mop with lumpy outline and pointed bangs */}
				<g transform={`translate(0 ${hb})`}>
					<path d={hairD} fill="url(#boyHairG)" stroke={INK} strokeWidth={LW_HAIR} strokeLinejoin="round" />
					{STRANDS.map((d, i) => (
						<path key={i} d={d} stroke={HAIR_LN} strokeWidth={5} fill="none" strokeLinecap="round" />
					))}
					{CURLS.map(([a, b, d], i) => (
						<path key={'c' + i} d={`M ${a} ${b} q ${d * 4} -16 ${d * 18} -10 q ${d * 8} 6 ${d * 2} 14`} stroke={INK} strokeWidth={LW} fill="none" strokeLinecap="round" />
					))}
					{[
						[-142, -280, -56, -318],
						[-28, -332, 46, -340],
						[80, -330, 150, -284],
					].map(([a, b, c, e], i) => (
						<path key={'g' + i} d={`M ${a} ${b} Q ${(a + c) / 2} ${Math.min(b, e) - 14} ${c} ${e}`} stroke={HAIR_HI} strokeWidth={13} fill="none" strokeLinecap="butt" />
					))}
				</g>
				{(expr === 'sad' || expr === 'blush') && (
					<path d="M 196 -150 q 18 30 0 46 q -18 -16 0 -46 Z" fill="#9fd4f4" stroke={INK} strokeWidth={4} transform={`translate(0 ${Math.sin(t * 2) * 4})`} />
				)}
				{expr === 'angry' && (
					<g transform="translate(176 -230)" stroke="#d23a3a" strokeWidth={8} strokeLinecap="round" fill="none">
						<path d="M -20 -6 q 10 6 4 16 M 20 -6 q -10 6 -4 16 M -6 -22 q 6 10 16 4 M -6 22 q 6 -10 16 -4" />
					</g>
				)}
			</g>
		</g>
	);
};
