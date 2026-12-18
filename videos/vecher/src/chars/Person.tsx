import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, LINE_W} from '../theme';

// Единый риг героев: плоская двухступенчатая заливка (база + одна мягкая тень),
// тонкий тёмно-сливовый контур, моргание, дыхание, липсинк по амплитуде реплики.

export type Who = 'tema' | 'nika' | 'sonya';
export type Expr = 'neutral' | 'soft' | 'smile' | 'shy' | 'surprised' | 'serious' | 'laugh';
export type Pose = 'down' | 'cups' | 'cup' | 'phone' | 'wave' | 'point' | 'chin';

type Look = {
	hair: string; hairShade: string; hairShine: string;
	iris: string; coat: string; coatShade: string; scarf: string; scarfShade: string;
	legs: string; boots: string; headS: number; bodyS: number; height: number;
};

export const LOOKS: Record<Who, Look> = {
	tema: {hair: '#2F2B45', hairShade: '#221F34', hairShine: '#4A4466', iris: '#3E3657', coat: '#C9A27E', coatShade: '#AD8664', scarf: C.coral, scarfShade: '#D9716A', legs: '#3D3A55', boots: '#4A3B3F', headS: 1, bodyS: 1, height: 1},
	nika: {hair: '#F7BFC6', hairShade: '#E8A0AF', hairShine: '#FFE6E9', iris: '#7A6596', coat: '#F3EADB', coatShade: '#DACBB8', scarf: C.lavender, scarfShade: '#9F8FB3', legs: '#4B4160', boots: '#7B4A5A', headS: 0.97, bodyS: 0.9, height: 0.93},
	sonya: {hair: '#7A4E3E', hairShade: '#5F3B2F', hairShine: '#9A6A56', iris: '#6A4A3A', coat: C.coral, coatShade: '#D9726A', scarf: '#FFF9DB', scarfShade: '#E9DFC0', legs: '#3D3A55', boots: '#5A4A52', headS: 1.04, bodyS: 0.72, height: 0.74},
};

// цели кистей рук для поз (система: стопы в 0, вверх — минус)
const HANDS: Record<Pose, [number, number, number, number]> = {
	down: [-150, -330, 150, -330],
	cups: [-52, -470, 52, -470],
	cup: [-60, -480, 150, -330],
	phone: [-150, -330, 96, -770],
	wave: [-150, -330, 235, -720],
	point: [-150, -330, 250, -560],
	chin: [-150, -330, 40, -690],
};

export type PersonProps = {
	who: Who;
	x: number; y: number; scale?: number;
	look?: number; // -1..1 поворот головы/взгляда
	expr?: Expr;
	mouth?: number; // 0..1 открытие рта
	pose?: Pose; prevPose?: Pose; poseT?: number;
	blush?: number;
	seed?: number;
	talking?: number; // 0..1 — лёгкие кивки во время речи
	props?: {cups?: boolean; cupRight?: boolean; phone?: boolean; binoculars?: boolean};
	flicker?: number;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const Arm: React.FC<{sx: number; sy: number; hx: number; hy: number; side: number; fill: string; shade: string; skin: boolean}> = ({sx, sy, hx, hy, side, fill, shade, skin}) => {
	const mx = (sx + hx) / 2 + side * 46;
	const my = (sy + hy) / 2 + 20;
	const d = `M${sx},${sy} Q${mx},${my} ${hx},${hy}`;
	const ang = Math.atan2(hy - my, hx - mx);
	return (
		<g>
			<path d={d} fill="none" stroke={C.line} strokeWidth={62 + LINE_W * 2} strokeLinecap="round" />
			<path d={d} fill="none" stroke={fill} strokeWidth={62} strokeLinecap="round" />
			<path d={d} fill="none" stroke={shade} strokeWidth={20} strokeLinecap="round" transform={`translate(${side * 12},6)`} opacity={0.9} />
			{/* манжета */}
			<circle cx={hx - Math.cos(ang) * 14} cy={hy - Math.sin(ang) * 14} r={31} fill={fill} stroke={C.line} strokeWidth={LINE_W} />
			{/* кисть: ладонь + большой палец + линии пальцев */}
			<g transform={`translate(${hx + Math.cos(ang) * 10},${hy + Math.sin(ang) * 10}) rotate(${(ang * 180) / Math.PI - 90})`}>
				<ellipse cx={0} cy={6} rx={21} ry={25} fill={skin ? C.skin : '#8C7BA8'} stroke={C.line} strokeWidth={LINE_W} />
				<ellipse cx={-side * 19} cy={-4} rx={8} ry={13} transform={`rotate(${side * 30} ${-side * 19} -4)`} fill={skin ? C.skin : '#8C7BA8'} stroke={C.line} strokeWidth={LINE_W} />
				<path d="M-8,20 v10 M0,22 v11 M8,20 v10" stroke={C.line} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
			</g>
		</g>
	);
};

const Cup: React.FC<{x: number; y: number; f: number; k: number}> = ({x, y, f, k}) => (
	<g>
		{[0, 1].map((i) => {
			const p = ((f + i * 30 + k * 13) % 60) / 60;
			return <path key={i} d={`M${x - 6 + i * 12},${y - 80 - p * 70} q${10 * Math.sin(p * 6 + i)},-18 0,-34`} fill="none" stroke={C.moon} strokeWidth={5} strokeLinecap="round" opacity={(1 - p) * 0.7} />;
		})}
		<path d={`M${x - 30},${y - 66} L${x + 30},${y - 66} L${x + 23},${y + 22} L${x - 23},${y + 22} Z`} fill={C.moonWarm} stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round" />
		<rect x={x - 28} y={y - 34} width={56} height={30} fill={C.coral} stroke={C.line} strokeWidth={LINE_W * 0.8} />
		<path d={`M${x - 4},${y - 26} c-6,-8 6,-12 4,-2 c-2,-10 10,-6 4,2 l-4,5 Z`} fill={C.moon} />
		<rect x={x - 34} y={y - 78} width={68} height={14} rx={6} fill="#E9DFC0" stroke={C.line} strokeWidth={LINE_W * 0.8} />
	</g>
);

export const Person: React.FC<PersonProps> = ({
	who, x, y, scale = 1, look = 0, expr = 'neutral', mouth = 0, pose = 'down', prevPose, poseT = 1, blush = 0, seed = 0, talking = 0, props = {},
}) => {
	const f = useCurrentFrame();
	const L = LOOKS[who];
	const s = scale * L.height;

	// дыхание и покачивание в покое
	const br = Math.sin((f + seed * 17) / 26);
	const sway = Math.sin((f + seed * 31) / 53) * 0.6;
	const nod = talking * Math.sin(f / 4.3 + seed) * 2.2 + mouth * 3;

	// моргание раз в ~3–4 с
	const period = 105 + (seed % 3) * 12;
	const ph = (f + seed * 37) % period;
	const blink = ph < 3 ? ph / 3 : ph < 6 ? (6 - ph) / 3 : 0;

	// позы с плавным переходом
	const a = HANDS[prevPose ?? pose];
	const b = HANDS[pose];
	const t = poseT;
	const hands = a.map((v, i) => mix(v, b[i], t));

	const bodyS = L.bodyS;
	const isKid = who === 'sonya';
	const shoulderY = isKid ? -560 : -625;
	const shW = isKid ? 118 : who === 'nika' ? 122 : 138;
	const headY = isKid ? -735 : -805;
	const hr = 118 * L.headS * (isKid ? 1.08 : 1);
	const hry = hr * 1.08;
	const lk = look * 0.26 * hr; // смещение черт лица
	const id = `${who}${seed}`;

	// ——— тело ———
	const hem = who === 'nika' ? -150 : isKid ? -300 : -190;
	const hemW = who === 'nika' ? shW + 62 : shW + 22;
	const coatPath = `M${-shW + 18},${shoulderY - 10} Q${-shW - 6},${shoulderY + 10} ${-shW - 4},${shoulderY + 70} L${-hemW},${hem} Q0,${hem + 22} ${hemW},${hem} L${shW + 4},${shoulderY + 70} Q${shW + 6},${shoulderY + 10} ${shW - 18},${shoulderY - 10} Q0,${shoulderY - 34} ${-shW + 18},${shoulderY - 10} Z`;

	const face = (
		<g transform={`translate(${look * 6},${headY + nod})`}>
			{/* уши */}
			<ellipse cx={-hr + 4 + lk * 0.3} cy={14} rx={17} ry={24} fill={C.skin} stroke={C.line} strokeWidth={LINE_W} />
			<ellipse cx={hr - 4 + lk * 0.3} cy={14} rx={17} ry={24} fill={C.skin} stroke={C.line} strokeWidth={LINE_W} />
			{/* голова: круг с мягким подбородком */}
			<path id={id + 'head'} d={`M${-hr},-6 C${-hr},${-hry * 1.36} ${hr},${-hry * 1.36} ${hr},-6 C${hr},${hry * 0.56} ${hr * 0.42 + lk * 0.3},${hry * 0.98} ${lk * 0.3},${hry * 1.03} C${-hr * 0.42 + lk * 0.3},${hry * 0.98} ${-hr},${hry * 0.56} ${-hr},-6 Z`} fill={C.skin} stroke={C.line} strokeWidth={LINE_W} />
			<clipPath id={id + 'hc'}>
				<path d={`M${-hr},-6 C${-hr},${-hry * 1.36} ${hr},${-hry * 1.36} ${hr},-6 C${hr},${hry * 0.56} ${hr * 0.42},${hry * 0.98} 0,${hry * 1.03} C${-hr * 0.42},${hry * 0.98} ${-hr},${hry * 0.56} ${-hr},-6 Z`} />
			</clipPath>
			{/* тень на лице (вторая ступень) */}
			<g clipPath={`url(#${id}hc)`}>
				<ellipse cx={hr * 0.95 - lk} cy={20} rx={hr * 0.42} ry={hry * 1.2} fill={C.skinShade} opacity={0.8} />
				<ellipse cx={0} cy={-hry * 0.55} rx={hr * 1.2} ry={hry * 0.38} fill={C.skinShade} opacity={0.55} />
			</g>
			<Face hr={hr} lk={lk} look={look} expr={expr} mouth={mouth} blink={blink} blush={blush} iris={L.iris} who={who} f={f} />
		</g>
	);

	return (
		<g transform={`translate(${x},${y}) scale(${s}) rotate(${sway})`}>
			{/* тень на снегу */}
			<ellipse cx={0} cy={4} rx={170} ry={26} fill={C.night0} opacity={0.22} />
			{/* задние волосы */}
			<g transform={`translate(${look * 6},${headY + nod})`}>
				<BackHair who={who} hr={hr} hry={hry} L={L} f={f} />
			</g>
			{/* ноги */}
			<g>
				{[-1, 1].map((d) => (
					<g key={d}>
						<rect x={d * 48 - 30} y={hem - 20} width={60} height={-hem - 30} rx={20} fill={L.legs} stroke={C.line} strokeWidth={LINE_W} />
						<rect x={d * 48 + (d > 0 ? 4 : -4)} y={hem - 10} width={18} height={-hem - 50} fill="#2F2C46" opacity={d > 0 ? 0.8 : 0} />
						<path d={`M${d * 48 - 36},-62 Q${d * 48 - 38},-4 ${d * 48 - 30},0 L${d * 48 + 40 * d + (d > 0 ? 0 : 0) + 4},0 Q${d * 48 + 44},-30 ${d * 48 + 34},-62 Z`} fill={L.boots} stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round" />
						<path d={`M${d * 48 - 38},-62 h72 v-12 q-36,-10 -72,0 Z`} fill={C.snow} stroke={C.line} strokeWidth={LINE_W * 0.7} />
					</g>
				))}
			</g>
			{/* корпус с дыханием */}
			<g transform={`translate(0,${shoulderY}) scale(1,${1 + br * 0.008}) translate(0,${-shoulderY})`}>
				<path d={coatPath} fill={L.coat} stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round" />
				<clipPath id={id + 'cc'}><path d={coatPath} /></clipPath>
				<g clipPath={`url(#${id}cc)`}>
					<path d={`M${shW * 0.35},${shoulderY - 40} Q${shW * 0.6},${(shoulderY + hem) / 2} ${hemW * 0.55},${hem + 30} L${hemW + 40},${hem + 30} L${shW + 40},${shoulderY - 40} Z`} fill={L.coatShade} />
				</g>
				{isKid ? (
					<g stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round">
						<path d={`M-70,${hem + 10 - 120} h140 l10,90 h-160 Z`} fill={L.coatShade} />
						<path d={`M-20,${shoulderY + 10} v60 M20,${shoulderY + 10} v70`} fill="none" stroke={C.moonWarm} strokeWidth={6} strokeLinecap="round" />
					</g>
				) : (
					<g stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round">
						<path d={`M0,${shoulderY + 30} L0,${hem + 16}`} fill="none" />
						{[0, 1, 2].map((k) => (
							<circle key={k} cx={-16} cy={shoulderY + 120 + k * 95} r={8} fill={L.coatShade} />
						))}
						<path d={`M-58,${shoulderY - 18} L-8,${shoulderY + 120} L-30,${shoulderY + 20} Z`} fill={L.coatShade} />
						<path d={`M58,${shoulderY - 18} L8,${shoulderY + 120} L30,${shoulderY + 20} Z`} fill={L.coatShade} />
						<rect x={-hemW + 40} y={hem - 150} width={70} height={10} rx={4} fill={L.coatShade} />
						<rect x={hemW - 110} y={hem - 150} width={70} height={10} rx={4} fill={L.coatShade} />
					</g>
				)}
				{/* шарф */}
				<g stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round">
					<path d={`M-78,${shoulderY - 30} Q0,${shoulderY + 36} 78,${shoulderY - 30} Q84,${shoulderY - 60} 60,${shoulderY - 66} Q0,${shoulderY - 30} -60,${shoulderY - 66} Q-84,${shoulderY - 60} -78,${shoulderY - 30} Z`} fill={L.scarf} />
					{!isKid && (
						<path d={`M30,${shoulderY - 6} Q${44 + Math.sin(f / 30) * 4},${shoulderY + 90} 40,${shoulderY + 170} L82,${shoulderY + 164} Q${86 + Math.sin(f / 30) * 4},${shoulderY + 80} 68,${shoulderY - 14} Z`} fill={L.scarf} />
					)}
					{!isKid && <path d={`M40,${shoulderY + 150} L82,${shoulderY + 144} M40,${shoulderY + 130} L82,${shoulderY + 124}`} fill="none" stroke={L.scarfShade} strokeWidth={5} />}
					<path d={`M-60,${shoulderY - 22} Q0,${shoulderY + 22} 60,${shoulderY - 22}`} fill="none" stroke={L.scarfShade} strokeWidth={8} />
				</g>
				{props.binoculars && (
					<g stroke={C.line} strokeWidth={LINE_W}>
						<path d={`M-50,${shoulderY - 20} Q-40,${shoulderY + 110} -20,${shoulderY + 140} M50,${shoulderY - 20} Q40,${shoulderY + 110} 20,${shoulderY + 140}`} fill="none" strokeWidth={4} />
						<rect x={-48} y={shoulderY + 130} width={40} height={58} rx={12} fill="#3A3350" />
						<rect x={8} y={shoulderY + 130} width={40} height={58} rx={12} fill="#3A3350" />
						<rect x={-10} y={shoulderY + 145} width={20} height={20} fill="#2F2943" />
						<circle cx={-28} cy={shoulderY + 182} r={11} fill={C.lavender} />
						<circle cx={28} cy={shoulderY + 182} r={11} fill={C.lavender} />
					</g>
				)}
			</g>
			{/* шея */}
			<rect x={-26} y={headY + hry * 0.7 + nod} width={52} height={shoulderY - headY - hry * 0.7 - 10} fill={C.skinShade} stroke={C.line} strokeWidth={LINE_W} />
			{face}
			<g transform={`translate(${look * 6},${headY + nod})`}>
				<FrontHair who={who} hr={hr} hry={hry} L={L} f={f} look={look} />
			</g>
			{/* руки поверх корпуса */}
			<Arm sx={-shW + 22} sy={shoulderY + 20} hx={hands[0] * bodyS / (isKid ? 1.1 : 1)} hy={hands[1] * (isKid ? 0.9 : 1)} side={-1} fill={L.coat} shade={L.coatShade} skin={true} />
			<Arm sx={shW - 22} sy={shoulderY + 20} hx={hands[2] * bodyS / (isKid ? 1.1 : 1)} hy={hands[3] * (isKid ? 0.9 : 1)} side={1} fill={L.coat} shade={L.coatShade} skin={true} />
			{props.cups && (
				<>
					<Cup x={hands[0] - 8} y={hands[1] - 10} f={f} k={0} />
					<Cup x={hands[2] + 8} y={hands[3] - 10} f={f} k={1} />
				</>
			)}
			{props.cupRight && <Cup x={hands[0] - 4} y={hands[1] - 10} f={f} k={2} />}
			{props.phone && (
				<g transform={`translate(${hands[2] * (isKid ? 0.72 / 1.1 : 1) - 18},${hands[3] * (isKid ? 0.9 : 1) - 40}) rotate(-12)`}>
					<rect x={-18} y={-50} width={40} height={84} rx={10} fill={C.lavender} stroke={C.line} strokeWidth={LINE_W} />
					<rect x={-12} y={-42} width={28} height={64} rx={6} fill="#2F2943" />
				</g>
			)}
		</g>
	);
};

const Face: React.FC<{hr: number; lk: number; look: number; expr: Expr; mouth: number; blink: number; blush: number; iris: string; who: Who; f: number}> = ({hr, lk, look, expr, mouth, blink, blush, iris, who, f}) => {
	const ex = 46 * (hr / 118);
	const ey = 12;
	const big = expr === 'surprised' ? 1.18 : 1;
	const girl = who !== 'tema';
	// сдержанный полуприкрытый взгляд Ники
	const lid = expr === 'soft' ? 0.28 : expr === 'smile' || expr === 'laugh' ? 0.35 : 0;
	const close = Math.max(blink, expr === 'laugh' ? 0.85 : 0);
	const pupilX = look * 4;
	const browY = expr === 'surprised' ? -44 : expr === 'shy' ? -34 : expr === 'serious' ? -26 : -32;
	const browTilt = expr === 'shy' ? 6 : expr === 'serious' ? -4 : 0;
	const blushOp = 0.28 + blush * 0.55 + (expr === 'shy' ? 0.35 : 0);
	const my = 62;
	const cx = lk;

	const eye = (side: number) => {
		const x = cx + side * ex;
		const rx = 17 * big * (girl ? 1.05 : 1);
		const ry = 23 * big * (girl ? 1.08 : 1);
		const sy = Math.max(0.08, 1 - close);
		return (
			<g key={side}>
				{sy > 0.12 ? (
					<g transform={`translate(${x},${ey}) scale(1,${sy})`}>
						<ellipse cx={0} cy={0} rx={rx} ry={ry} fill={iris} stroke={C.line} strokeWidth={LINE_W * 0.8} />
						<ellipse cx={pupilX} cy={4} rx={rx * 0.55} ry={ry * 0.6} fill={C.line} />
						<ellipse cx={pupilX - rx * 0.32} cy={-ry * 0.38} rx={rx * 0.32} ry={ry * 0.26} fill="#FFFFFF" />
						<circle cx={pupilX + rx * 0.35} cy={ry * 0.38} r={rx * 0.15} fill="#FFFFFF" opacity={0.9} />
						{/* верхнее веко */}
						{lid > 0 && <rect x={-rx - 3} y={-ry - 3} width={rx * 2 + 6} height={ry * 2 * lid + 3} fill={C.skin} />}
						<path d={`M${-rx - 5},${-ry * (1 - lid * 2) + 2} Q0,${-ry * (1 - lid * 2) - 9} ${rx + 6},${-ry * (1 - lid * 2) + 3}`} fill="none" stroke={C.line} strokeWidth={LINE_W * 1.5} strokeLinecap="round" />
						{girl && <path d={`M${side * (rx + 2)},${-ry * (1 - lid * 2) + 2} l${side * 9},-7`} stroke={C.line} strokeWidth={LINE_W} strokeLinecap="round" />}
					</g>
				) : (
					<path d={`M${x - 18},${ey + 2} Q${x},${expr === 'laugh' ? ey - 14 : ey + 10} ${x + 18},${ey + 2}`} fill="none" stroke={C.line} strokeWidth={LINE_W * 1.3} strokeLinecap="round" />
				)}
				<path d={`M${x - 18},${browY - side * browTilt} Q${x},${browY - 8} ${x + 18},${browY + side * browTilt}`} fill="none" stroke={who === 'nika' ? '#C98394' : C.line} strokeWidth={LINE_W} strokeLinecap="round" />
			</g>
		);
	};

	// рот
	const smileK = expr === 'smile' || expr === 'laugh' ? 1 : expr === 'soft' ? 0.55 : expr === 'shy' ? 0.2 : expr === 'serious' ? -0.1 : 0.25;
	const w = (expr === 'surprised' ? 14 : 20) + mouth * 4;
	let mouthEl: React.ReactNode;
	if (mouth > 0.07 || expr === 'surprised' || expr === 'laugh') {
		const open = Math.max(mouth, expr === 'surprised' ? 0.55 : expr === 'laugh' ? 0.6 : 0);
		const h = 6 + open * 26;
		const top = my - 2 - smileK * 3;
		mouthEl = (
			<g>
				<path d={`M${cx - w},${top} Q${cx},${top + smileK * 6} ${cx + w},${top} Q${cx + w * 0.8},${top + h} ${cx},${top + h + 2} Q${cx - w * 0.8},${top + h} ${cx - w},${top} Z`} fill="#6B2F45" stroke={C.line} strokeWidth={LINE_W * 0.8} strokeLinejoin="round" />
				{open > 0.3 && <ellipse cx={cx} cy={top + h * 0.78} rx={w * 0.5} ry={h * 0.22} fill={C.coral} />}
			</g>
		);
	} else {
		const ww = expr === 'soft' ? 14 : 16;
		mouthEl = expr === 'soft' ? (
			// загадочная полуулыбка — чуть асимметрично
			<path d={`M${cx - ww},${my - 2} Q${cx + 2},${my + 8} ${cx + ww},${my - 6}`} fill="none" stroke={C.line} strokeWidth={LINE_W} strokeLinecap="round" />
		) : (
			<path d={`M${cx - ww},${my} Q${cx},${my + smileK * 12} ${cx + ww},${my}`} fill="none" stroke={C.line} strokeWidth={LINE_W} strokeLinecap="round" />
		);
	}

	return (
		<g>
			<ellipse cx={cx - ex - 6} cy={ey + 40} rx={22} ry={11} fill={C.pink} opacity={blushOp} />
			<ellipse cx={cx + ex + 6} cy={ey + 40} rx={22} ry={11} fill={C.pink} opacity={blushOp} />
			{expr === 'shy' && [0, 1, 2].map((i) => <path key={i} d={`M${cx + ex - 8 + i * 9},${ey + 34} l-5,10`} stroke={C.coral} strokeWidth={3} strokeLinecap="round" />)}
			{eye(-1)}
			{eye(1)}
			<path d={`M${cx + look * 4 + 2},${ey + 26} q-6,8 2,10`} fill="none" stroke={C.skinShade === '' ? C.line : '#C99784'} strokeWidth={LINE_W * 0.9} strokeLinecap="round" />
			{mouthEl}
			{expr === 'shy' && <path d={`M${cx + hr * 0.78},${-40 + Math.sin(f / 8) * 2} q8,14 0,22 q-8,-8 0,-22 Z`} fill="#BFE0F5" stroke={C.line} strokeWidth={2.5} />}
		</g>
	);
};

const BackHair: React.FC<{who: Who; hr: number; hry: number; L: Look; f: number}> = ({who, hr, hry, L, f}) => {
	const S = {stroke: C.line, strokeWidth: LINE_W, strokeLinejoin: 'round' as const};
	if (who === 'tema') {
		return <path d={`M${-hr - 14},10 C${-hr - 30},${-hry * 1.5} ${hr + 30},${-hry * 1.5} ${hr + 14},10 Q${hr},${-hry * 0.2} ${-hr},${-hry * 0.2} Z`} fill={L.hair} {...S} />;
	}
	if (who === 'sonya') {
		const sw = Math.sin(f / 18) * 4;
		return (
			<g>
				{[-1, 1].map((d) => (
					<g key={d} transform={`rotate(${d * 8 + sw * d} ${d * hr} -20)`}>
						<path d={`M${d * (hr - 10)},-30 q${d * 70},20 ${d * 60},130 q${d * -20},30 ${d * -40},10 q${d * 10},-60 ${d * -30},-120 Z`} fill={L.hair} {...S} />
						<circle cx={d * (hr - 4)} cy={-28} r={14} fill={C.coral} {...S} />
					</g>
				))}
				<path d={`M${-hr - 12},30 C${-hr - 30},${-hry * 1.5} ${hr + 30},${-hry * 1.5} ${hr + 12},30 Q0,20 ${-hr - 12},30 Z`} fill={L.hair} {...S} />
			</g>
		);
	}
	// Ника: длинные мягкие волосы до пояса с волнистыми кончиками
	const sw = Math.sin(f / 34) * 6;
	const len = 470;
	return (
		<g>
			<path d={`M${-hr - 16},0 C${-hr - 40},${-hry * 1.55} ${hr + 40},${-hry * 1.55} ${hr + 16},0 C${hr + 40},${len * 0.4} ${hr + 70 + sw},${len * 0.8} ${hr + 40 + sw},${len} Q${hr + 10 + sw},${len - 26} ${hr - 10 + sw},${len + 8} Q${0},${len - 30} ${-hr + 10 + sw},${len + 8} Q${-hr - 10 + sw},${len - 26} ${-hr - 40 + sw},${len} C${-hr - 70 + sw},${len * 0.8} ${-hr - 40},${len * 0.4} ${-hr - 16},0 Z`} fill={L.hair} {...S} />
			<path d={`M${hr * 0.2},${hry * 0.6} C${hr * 0.6},${len * 0.5} ${hr + 40 + sw},${len * 0.8} ${hr + 30 + sw},${len - 6} Q${hr + 10 + sw},${len - 26} ${hr - 10 + sw},${len} Q${hr * 0.5},${len * 0.6} ${hr * 0.2},${hry * 0.6} Z`} fill={L.hairShade} />
		</g>
	);
};

const FrontHair: React.FC<{who: Who; hr: number; hry: number; L: Look; f: number; look: number}> = ({who, hr, hry, L, f, look}) => {
	const S = {stroke: C.line, strokeWidth: LINE_W, strokeLinejoin: 'round' as const};
	const o = look * 10;
	if (who === 'tema') {
		const tuft = Math.sin(f / 20) * 3;
		return (
			<g>
				{/* аккуратная тёмная причёска с лёгкой растрёпанностью */}
				<path d={`M${-hr - 8},4 C${-hr - 20},${-hry * 1.45} ${hr + 20},${-hry * 1.45} ${hr + 8},4 L${hr - 6},-14 L${hr - 26 + o},-36 L${hr - 40 + o},-20 L${hr * 0.45 + o},-48 L${hr * 0.28 + o},-22 L${hr * 0.05 + o},-56 L${-hr * 0.15 + o},-24 L${-hr * 0.38 + o},-52 L${-hr * 0.55 + o},-20 L${-hr * 0.78 + o},-40 L${-hr + 4},-10 Z`} fill={L.hair} {...S} />
				<path d={`M${-hr * 0.4},${-hry * 0.95} Q${0},${-hry * 1.08} ${hr * 0.5},${-hry * 0.9}`} fill="none" stroke={L.hairShine} strokeWidth={9} strokeLinecap="round" />
				<path d={`M${hr * 0.3 + o},-48 L${hr * 0.45 + o},-48 L${hr * 0.6},${-hry * 0.7} Z`} fill={L.hairShade} />
				<path d={`M${-hr * 0.1},${-hry * 1.05} q${10 + tuft},-50 ${40 + tuft},-46 q-26,10 -22,46 Z`} fill={L.hair} {...S} />
				<path d={`M${hr * 0.15},${-hry * 1.06} q${30 + tuft},-30 ${56 + tuft},-14 q-30,-2 -40,18 Z`} fill={L.hair} {...S} />
			</g>
		);
	}
	if (who === 'sonya') {
		return (
			<path d={`M${-hr - 8},20 C${-hr - 20},${-hry * 1.45} ${hr + 20},${-hry * 1.45} ${hr + 8},20 L${hr - 10},-30 Q${hr * 0.3},-20 ${hr * 0.2},-46 Q0,-24 ${-hr * 0.3},-44 Q${-hr * 0.5},-18 ${-hr + 10},-30 Z`} fill={L.hair} {...S} />
		);
	}
	// Ника: чёлка, пряди у лица, блик и заколка-полумесяц
	const sw = Math.sin(f / 34) * 3;
	return (
		<g>
			<path d={`M${-hr - 12},10 C${-hr - 26},${-hry * 1.5} ${hr + 26},${-hry * 1.5} ${hr + 12},10 Q${hr * 0.9},-40 ${hr * 0.55 + o},-34 Q${hr * 0.4 + o},-60 ${hr * 0.1 + o},-30 Q${-hr * 0.1 + o},-66 ${-hr * 0.4 + o},-28 Q${-hr * 0.7 + o},-50 ${-hr * 0.85},-6 Z`} fill={L.hair} {...S} />
			{/* пряди вдоль лица */}
			<path d={`M${-hr - 10},0 Q${-hr - 22},120 ${-hr + 6 + sw},260 Q${-hr + 26 + sw},230 ${-hr + 22},120 Q${-hr + 14},40 ${-hr + 10},-30 Z`} fill={L.hair} {...S} />
			<path d={`M${hr + 10},0 Q${hr + 22},120 ${hr - 6 + sw},260 Q${hr - 26 + sw},230 ${hr - 22},120 Q${hr - 14},40 ${hr - 10},-30 Z`} fill={L.hair} {...S} />
			<path d={`M${hr - 4},40 Q${hr + 4},150 ${hr - 10 + sw},240`} fill="none" stroke={L.hairShade} strokeWidth={8} strokeLinecap="round" />
			{/* блеск */}
			<path d={`M${-hr * 0.62},${-hry * 0.78} Q${-hr * 0.1},${-hry * 1.0} ${hr * 0.45},${-hry * 0.82}`} fill="none" stroke={L.hairShine} strokeWidth={11} strokeLinecap="round" />
			<path d={`M${hr * 0.55 + o},-34 Q${hr * 0.7},-70 ${hr * 0.85},-60 Q${hr * 0.9},-20 ${hr + 12},10 Q${hr * 0.9},-40 ${hr * 0.55 + o},-34 Z`} fill={L.hairShade} />
			{/* заколка: полумесяц + звёздочка */}
			<g transform={`translate(${hr * 0.62 + o * 0.5},${-hry * 0.55}) rotate(-20)`} {...S}>
				<path d="M-14,-22 A24,24 0 1 0 14,22 A18,18 0 1 1 -14,-22 Z" fill={C.lavender} strokeWidth={3} />
				<path d="M22,-14 l4,9 l9,1 l-7,6 l2,9 l-8,-5 l-8,5 l2,-9 l-7,-6 l9,-1 Z" fill={C.moonWarm} strokeWidth={2.5} />
			</g>
		</g>
	);
};
