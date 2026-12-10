import React from 'react';

/* Тим — boy bust in the «big-eye webcomic» manner (style only, own character).
   Origin = point between the eyes. Face ±150 wide, chin at y≈195, neck to y≈400. */
export type BoyExpr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush' | 'talk' | 'angry' | 'sad';
export type BoyBustProps = {x: number; y: number; s?: number; expr: BoyExpr; t?: number; look?: number; lookY?: number; mouth?: number; tilt?: number};

const INK = '#22160f';
const SKIN = '#f8dfcb';
const SKIN_SH = '#ecc6ad';
const HAIR = '#9a6a38';
const HAIR_DK = '#6e4622';
const HAIR_LN = '#4a2c14';
const HAIR_HI = '#e6b98a';
const IRIS_TOP = '#3d5a22';
const IRIS_MID = '#6f9038';
const IRIS_LOW = '#b6cc6a';
const HOOD = '#3c5f96';
const HOOD_SH = '#2c4a78';

/** bumpy (scalloped) path along a polyline of points: each segment bulges outward */
const scallop = (pts: [number, number][], bulge: number, closed = true) => {
	let d = `M ${pts[0][0]} ${pts[0][1]}`;
	const n = closed ? pts.length : pts.length - 1;
	for (let i = 0; i < n; i++) {
		const [x1, y1] = pts[i];
		const [x2, y2] = pts[(i + 1) % pts.length];
		const mx = (x1 + x2) / 2;
		const my = (y1 + y2) / 2;
		const dx = x2 - x1;
		const dy = y2 - y1;
		const L = Math.hypot(dx, dy) || 1;
		// outward normal (clockwise polygon → right-hand normal)
		const nx = dy / L;
		const ny = -dx / L;
		const b = bulge * (0.75 + 0.5 * ((i * 37) % 7) / 7);
		d += ` Q ${mx + nx * b} ${my + ny * b} ${x2} ${y2}`;
	}
	return d + (closed ? ' Z' : '');
};

const ellipsePts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): [number, number][] =>
	Array.from({length: n + 1}).map((_, i) => {
		const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
		return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
	});

const blinkAt = (t: number, seed: number) => {
	const period = 3.1 + (seed % 3) * 0.4;
	const p = (t + seed * 0.7) % period;
	return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0;
};

const Eye: React.FC<{side: -1 | 1; expr: BoyExpr; look: number; lookY: number; blink: number}> = ({side, expr, look, lookY, blink}) => {
	const cx = side * 72;
	const cy = 0;
	const id = `boyEye${side}`;
	if (expr === 'happy') {
		return (
			<g>
				<path d={`M ${cx - 44} ${cy + 10} Q ${cx} ${cy - 30} ${cx + 44} ${cy + 10}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
				<path d={`M ${cx + side * 40} ${cy + 6} l ${side * 12} 6`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
			</g>
		);
	}
	const wide = expr === 'shock';
	// almond white, inner corner (toward nose) lower, outer corner pointed
	const inner = -side; // direction toward the nose
	const white = wide
		? `M ${cx - 44} ${cy} A 44 46 0 1 0 ${cx + 44} ${cy} A 44 46 0 1 0 ${cx - 44} ${cy} Z`
		: `M ${cx + inner * 48} ${cy + 8} Q ${cx + inner * 30} ${cy - 34} ${cx + side * 4} ${cy - 34} Q ${cx + side * 40} ${cy - 30} ${cx + side * 54} ${cy - 6} Q ${cx + side * 36} ${cy + 34} ${cx + inner * 48} ${cy + 8} Z`;
	// lid: 0 open .. 1 closed (straight flat line across the iris = the reference's bored half-lid)
	let lid = 0;
	if (expr === 'smug') lid = 0.3;
	if (expr === 'blush') lid = 0.3;
	if (expr === 'sad') lid = 0.28;
	if (expr === 'angry') lid = 0.3;
	if (expr === 'talk' || expr === 'calm') lid = 0.08;
	lid = Math.max(lid, blink);
	const top = wide ? cy - 46 : cy - 34;
	const bot = wide ? cy + 46 : cy + 30;
	const lidY = top + (bot - top) * lid;
	// slant: angry = inner side down, sad = outer side down
	const slant = expr === 'angry' ? 14 : expr === 'sad' ? -10 : 0;
	const lidIn = lidY + slant;
	const lidOut = lidY - slant * 0.4;
	const ir = wide ? 17 : 29;
	const ix = cx + look * (wide ? 8 : 12) + (wide ? 0 : side * 2);
	const iy = cy + 4 + lookY * 8;
	const gid = `boyIris${side}`;
	return (
		<g transform={`translate(${cx} ${cy}) scale(1.2) translate(${-cx} ${-cy})`}>
			<defs>
				<clipPath id={id}>
					<path d={white} />
				</clipPath>
				<linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={IRIS_TOP} />
					<stop offset="0.45" stopColor={IRIS_MID} />
					<stop offset="1" stopColor={IRIS_LOW} />
				</linearGradient>
			</defs>
			<path d={white} fill="#fffdf8" />
			<g clipPath={`url(#${id})`}>
				<circle cx={ix} cy={iy} r={ir} fill={`url(#${gid})`} />
				<circle cx={ix} cy={iy} r={ir * 0.42} fill="#16210c" />
				<circle cx={ix} cy={iy} r={ir} fill="none" stroke={INK} strokeWidth={3.5} />
				<circle cx={ix - ir * 0.38} cy={iy - ir * 0.42} r={ir * 0.26} fill="#fff" />
				<circle cx={ix + ir * 0.42} cy={iy + ir * 0.3} r={ir * 0.1} fill="#fff" />
				{/* skin of the lid above the lid line */}
				<path d={`M ${cx - 70} ${top - 40} L ${cx + 70} ${top - 40} L ${cx + 70} ${side > 0 ? lidOut : lidIn} L ${cx - 70} ${side > 0 ? lidIn : lidOut} Z`} fill={SKIN} />
				{/* lid shadow on the white/iris */}
				<path d={`M ${cx - 70} ${(side > 0 ? lidIn : lidOut)} L ${cx + 70} ${side > 0 ? lidOut : lidIn} L ${cx + 70} ${(side > 0 ? lidOut : lidIn) + 9} L ${cx - 70} ${(side > 0 ? lidIn : lidOut) + 9} Z`} fill="#000" opacity={0.12} />
			</g>
			{/* heavy upper lid line */}
			{wide ? (
				<path d={`M ${cx - 46} ${cy - 2} A 46 48 0 0 1 ${cx + 46} ${cy - 2}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
			) : lid > 0.15 ? (
				<g>
					<path d={`M ${cx + inner * 50} ${(side > 0 ? lidIn : lidOut) + 4} L ${cx + side * 56} ${side > 0 ? lidOut : lidIn}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
					<path d={`M ${cx + side * 52} ${(side > 0 ? lidOut : lidIn) + 1} l ${side * 14} -4`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
					{/* crease above */}
					<path d={`M ${cx + inner * 30} ${(side > 0 ? lidIn : lidOut) - 14} Q ${cx} ${lidY - 22} ${cx + side * 40} ${(side > 0 ? lidOut : lidIn) - 12}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.55} />
				</g>
			) : (
				<g>
					<path d={`M ${cx + inner * 50} ${cy + 8} Q ${cx + inner * 30} ${cy - 36} ${cx + side * 4} ${cy - 36} Q ${cx + side * 40} ${cy - 32} ${cx + side * 58} ${cy - 6}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
					<path d={`M ${cx + side * 54} ${cy - 8} l ${side * 14} -2`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
				</g>
			)}
			{/* lower lid */}
			{wide ? (
				<path d={`M ${cx - 38} ${cy + 22} A 44 46 0 0 0 ${cx + 38} ${cy + 22}`} stroke={INK} strokeWidth={4} fill="none" />
			) : (
				<path d={`M ${cx + inner * 26} ${cy + 26} Q ${cx + side * 14} ${cy + 32} ${cx + side * 40} ${cy + 16}`} stroke={INK} strokeWidth={3.5} fill="none" />
			)}
		</g>
	);
};

const Brow: React.FC<{side: -1 | 1; expr: BoyExpr}> = ({side, expr}) => {
	const cx = side * 74;
	let y = -74;
	let tiltIn = 0;
	if (expr === 'shock') y = -100;
	if (expr === 'angry') tiltIn = 16;
	if (expr === 'sad' || expr === 'blush') tiltIn = -14;
	if (expr === 'smug') y = -64;
	const inner = -side;
	return <path d={`M ${cx + inner * 44} ${y + tiltIn} Q ${cx} ${y - 12} ${cx + side * 46} ${y + 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
};

const Mouth: React.FC<{expr: BoyExpr; t: number; mouth?: number}> = ({expr, t, mouth}) => {
	const m = mouth ?? (expr === 'talk' ? 0.35 + 0.35 * Math.abs(Math.sin(t * 8)) * (0.6 + 0.4 * Math.sin(t * 3.1)) : 0);
	const Y = 112;
	if (expr === 'happy' || expr === 'shock' || (expr === 'talk' && m > 0.05) || (mouth !== undefined && m > 0.05)) {
		const w = expr === 'shock' ? 36 : expr === 'happy' ? 46 : 26 + m * 14;
		const h = expr === 'shock' ? 50 : expr === 'happy' ? 44 : 10 + m * 34;
		return (
			<g transform={`translate(0 ${Y})`}>
				<path d={`M ${-w} -6 Q 0 4 ${w} -6 Q ${w * 0.85} ${h} 0 ${h + 2} Q ${-w * 0.85} ${h} ${-w} -6 Z`} fill="#8c1f22" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<path d={`M ${-w + 6} -4 Q 0 5 ${w - 6} -4 L ${w - 10} ${Math.min(10, h * 0.3)} Q 0 ${Math.min(14, h * 0.35)} ${-w + 10} ${Math.min(10, h * 0.3)} Z`} fill="#fff" />
				{h > 20 && <path d={`M ${-w * 0.5} ${h - 4} Q 0 ${h - 4 - h * 0.35} ${w * 0.5} ${h - 4} Q 0 ${h + 2} ${-w * 0.5} ${h - 4} Z`} fill="#e2636c" />}
			</g>
		);
	}
	if (expr === 'blush') {
		// embarrassed wavy mouth
		return <path d={`M -30 ${Y} q 7.5 -9 15 0 q 7.5 9 15 0 q 7.5 -9 15 0 q 7.5 9 15 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	}
	if (expr === 'angry') {
		return (
			<g transform={`translate(0 ${Y})`}>
				<path d="M -30 -4 L 30 -4 L 26 18 L -26 18 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<line x1={-28} y1={7} x2={28} y2={7} stroke={INK} strokeWidth={3} />
				{[-14, 0, 14].map((x) => (
					<line key={x} x1={x} y1={-4} x2={x} y2={18} stroke={INK} strokeWidth={2.5} />
				))}
			</g>
		);
	}
	if (expr === 'sad') return <path d={`M -22 ${Y + 8} Q 0 ${Y - 6} 22 ${Y + 8}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
	if (expr === 'smug') return <path d={`M -34 ${Y - 2} Q 0 ${Y + 14} 30 ${Y - 4} q 8 -3 10 -10`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
	return <path d={`M -22 ${Y} Q 0 ${Y + 10} 22 ${Y}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
};

export const BoyBust: React.FC<BoyBustProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0}) => {
	const bl = expr === 'happy' ? 0 : blinkAt(t, 5);
	const bob = Math.sin(t * 1.4) * 3;
	const hb = Math.sin(t * 1.4 - 0.6) * 4; // hair lags behind the head
	const headRot = tilt + Math.sin(t * 0.9) * 1.2;
	const face = 'M -150 -80 Q -150 50 -124 110 Q -80 164 0 174 Q 80 164 124 110 Q 150 50 150 -80 Q 140 -240 0 -250 Q -140 -240 -150 -80 Z';
	// back hair mass: big puffy scalloped cloud
	const backPts: [number, number][] = [
		...ellipsePts(0, -96, 248, 218, 160, 380, 11),
		[244, 10],
		[204, 46],
		[150, 30],
		[-150, 30],
		[-204, 46],
		[-244, 10],
	];
	// front bangs: long pointed strands hanging over forehead and between the eyes
	// bangs: strands parted near the centre, swooping to the sides, sharp tips
	const edge: [number, number][] = [
		[-178, 8], [-152, -70], [-128, 4], [-108, -96], [-84, -18], [-62, -108], [-30, 34], [-6, -112],
		[26, -22], [50, -110], [84, -8], [106, -98], [130, -2], [152, -72], [178, 6],
	];
	let edgeD = `M ${edge[0][0]} ${edge[0][1]}`;
	for (let i = 1; i < edge.length; i++) {
		const [x1, y1] = edge[i - 1];
		const [x2, y2] = edge[i];
		const dir = (x1 + x2) / 2 < -4 ? -1 : 1; // strands bend outward from the part
		const tipDown = y2 > y1; // going down to a tip
		const cx = (x1 + x2) / 2 + dir * (tipDown ? -10 : 10);
		const cy = (y1 + y2) / 2 + (tipDown ? -16 : 6);
		edgeD += ` Q ${cx} ${cy} ${x2} ${y2}`;
	}
	const bangsFill = `${edgeD} Q 214 -40 206 -110 Q 196 -282 0 -290 Q -196 -282 -206 -110 Q -214 -40 -178 8 Z`;
	const strands = edge
		.filter((_, i) => i % 2 === 0)
		.map(([tx, ty]) => {
			const bx = tx * 0.55;
			const by = -276 + Math.abs(tx) * 0.25;
			return `M ${bx} ${by} Q ${(bx + tx) / 2 + (tx < 0 ? 18 : -18)} ${(by + ty) / 2} ${tx} ${ty - 6}`;
		});
	const curls: [number, number, number][] = ellipsePts(0, -96, 214, 186, 170, 370, 9).map(([a, b], i) => [a, b, i]);
	return (
		<g transform={`translate(${x} ${y + bob}) scale(${s})`}>
			{/* hoodie + shoulders (steep slope like the reference) */}
			<path d="M -300 700 Q -290 470 -150 410 Q -90 388 -40 384 L 40 384 Q 90 388 150 410 Q 290 470 300 700 Z" fill={HOOD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			{/* hood bunched behind the neck */}
			<path d="M -120 404 Q -150 340 -86 330 L 86 330 Q 150 340 120 404 Q 0 440 -120 404 Z" fill={HOOD_SH} stroke={INK} strokeWidth={6} />
			<path d="M -150 410 Q -110 470 -80 600" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
			<path d="M 150 410 Q 110 470 80 600" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
			<g transform={`rotate(${headRot} 0 380)`}>
				{/* back hair */}
				<g transform={`translate(0 ${hb * 0.5}) scale(1.02 0.86)`}>
					<path d={scallop(backPts, 44)} fill={HAIR} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
					{/* darker underside behind the face */}
					<path d="M -226 -30 Q -214 40 -150 30 L 150 30 Q 214 40 226 -30 Z" fill={HAIR_DK} opacity={0.3} />
				</g>
				{/* long thin neck */}
				<path d="M -30 150 L -32 392 Q 0 404 32 392 L 30 150 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
				<path d="M -30 168 Q 0 214 30 168 L 30 150 L -30 150 Z" fill={SKIN_SH} />
				{/* face */}
				<path d={face} fill={SKIN} stroke={INK} strokeWidth={7} />
				{/* blush */}
				{[-1, 1].map((d) => (
					<ellipse key={d} cx={d * 96} cy={58} rx={expr === 'blush' ? 48 : 34} ry={expr === 'blush' ? 26 : 16} fill="#f2858e" opacity={expr === 'blush' ? 0.6 : 0.22} />
				))}
				{expr === 'blush' &&
					[-1, 1].map((d) =>
						[0, 1, 2].map((k) => <line key={d + '-' + k} x1={d * (78 + k * 16)} y1={48} x2={d * (70 + k * 16)} y2={66} stroke="#d0505c" strokeWidth={3} strokeLinecap="round" />),
					)}
				<Brow side={-1} expr={expr} />
				<Brow side={1} expr={expr} />
				<Eye side={-1} expr={expr} look={look} lookY={lookY} blink={bl} />
				<Eye side={1} expr={expr} look={look} lookY={lookY} blink={bl} />
				{/* nose: tiny hook */}
				<path d="M 4 44 Q -10 60 2 68" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
				<Mouth expr={expr} t={t} mouth={mouth} />
				{/* front hair */}
				<g transform={`translate(0 ${hb}) scale(1 0.86)`}>
					<path d={bangsFill} fill={HAIR} />
					<path d={edgeD} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
					{strands.map((d, i) => (
						<path key={i} d={d} stroke={HAIR_LN} strokeWidth={4.5} fill="none" strokeLinecap="round" />
					))}
					{/* wavy inner edge strokes along the lobes */}
					{curls.map(([a, b, i]) => (
						<path key={'h' + i} d={`M ${a * 1.04} ${b * 1.0 + 6} q ${a < 0 ? 10 : -10} -14 ${a < 0 ? 24 : -24} -12`} stroke={HAIR_DK} strokeWidth={5} fill="none" strokeLinecap="round" />
					))}
					{/* glossy dashes on the top arc */}
					{[[-110, -226, -66, -246], [-30, -258, 16, -262], [58, -252, 100, -236]].map(([a, b, c, e], i) => (
						<path key={'g' + i} d={`M ${a} ${b} Q ${(a + c) / 2} ${Math.min(b, e) - 6} ${c} ${e}`} stroke={HAIR_HI} strokeWidth={9} fill="none" strokeLinecap="round" />
					))}
				</g>
				{(expr === 'sad' || expr === 'blush') && (
					<path d="M 176 -130 q 18 30 0 46 q -18 -16 0 -46 Z" fill="#9fd4f4" stroke={INK} strokeWidth={4} transform={`translate(0 ${Math.sin(t * 2) * 4})`} />
				)}
				{expr === 'angry' && (
					<g transform="translate(150 -190)" stroke="#d23a3a" strokeWidth={8} strokeLinecap="round" fill="none">
						<path d="M -20 -6 q 10 6 4 16 M 20 -6 q -10 6 -4 16 M -6 -22 q 6 10 16 4 M -6 22 q 6 -10 16 -4" />
					</g>
				)}
			</g>
		</g>
	);
};
