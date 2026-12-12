import React from 'react';
import {useLook} from './Looks';
import {SpecialEye, Fx} from './ExprFx';
import {GIRL_CFG, GIRL_CFG_T, GirlProps} from './AnimeGirl';
import {BOY_CFG, BOY_CFG_T, BoyProps} from './AnimeBoy';

/* Наш собственный стиль голов «Мягкая акварель» (v2, 2026-12-12).
   Построен с нуля, ничего не обведено с чужих кадров:
   - лицо: круглые щёки и маленький мягкий подбородок, линия тёплая коричневая и тонкая, а не чёрная;
   - глаза: миндаль, верхнее веко — сужающийся серп (у девушек хвостик наружу), складка века, нижние реснички,
     вертикальная радужка с тенью от века, блик сверху справа и искра снизу;
   - брови: тонкие изогнутые «листики» цвета волос;
   - нос: мягкая тень без контура; рот маленький, у девушек розовая нижняя губа;
   - волосы: цветной контур (тёмный тон волос), чёлка косыми прядями-крючками, блик-«ободок» листиками.
   Тела не меняются: те же точки крепления (центр между глазами, шея с y 280), те же пропсы и выражения. */

export const HeadStyleCtx = React.createContext<'v1' | 'v2'>('v1');
export const useHeadStyle = () => React.useContext(HeadStyleCtx);

const LINE = '#5a3226';
const LASH = '#2c1820';
const MOUTH_IN = '#9c2f42';
const TONGUE = '#f08a9a';
const LIP = '#e98d8f';
let uid = 0;

type Pt = [number, number];
const P = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/* ---------- eye ---------- */
type EyeP = {cx: number; side: -1 | 1; open: number; slant: number; look: number; lookY: number; fem: boolean; up?: boolean; big?: number; id: string};
const Eye2: React.FC<EyeP> = ({cx, side, open, slant, look, lookY, fem, up, big = 1, id}) => {
	const LK = useLook();
	const IRIS = LK.iris?.mid ?? (fem ? '#a888e6' : '#3c76b6');
	const IRIS_DK = LK.iris?.dk ?? (fem ? '#5a3ca2' : '#173a6a');
	const IRIS_LT = LK.iris?.lt ?? (fem ? '#dccbf8' : '#93c8ee');
	const xi = cx - side * 86; // inner corner
	const xo = cx + side * (fem ? 96 : 90); // outer corner
	const top = fem ? -86 : -76;
	const bot = fem ? 58 : 52;
	if (open < 0.08) {
		// closed: soft lash arc (down = calm/asleep, up = happy ^^)
		const yy = up ? -10 : 4;
		const c = up ? -70 : 46;
		return (
			<g stroke={LASH} fill="none" strokeLinecap="round">
				<path d={`M ${xi} ${yy} Q ${cx} ${yy + c} ${xo} ${yy - 6}`} strokeWidth={fem ? 15 : 13} />
				{fem && !up && <path d={`M ${xo - side * 8} ${yy + 2} q ${side * 24} 4 ${side * 36} -16 M ${xo - side * 34} ${yy + 16} q ${side * 18} 10 ${side * 30} -4`} strokeWidth={8} />}
			</g>
		);
	}
	// almond: the top peaks toward the outer third, the bottom is a shallow round
	const shape = `M ${xi} 6 C ${xi + side * 6} -50 ${cx - side * 22} ${top} ${cx + side * 18} ${top} C ${cx + side * 70} ${top} ${xo} -52 ${xo} -12 C ${xo - side * 4} 30 ${cx + side * 44} ${bot} ${cx} ${bot} C ${cx - side * 46} ${bot} ${xi - side * 2} 38 ${xi} 6 Z`;
	const lidMid = top + 4 + (1 - Math.min(1, open)) * 120 - Math.max(0, open - 1) * 40;
	const yi = lidMid + 26 + slant * 24; // inner end of the lid
	const yo = lidMid + 14 - slant * 24; // outer end
	const bulge = 34 * Math.min(1, open) + 6;
	const cY = (yi + yo) / 2 - bulge * 2;
	const lidAt = (k: number) => {
		// quadratic from (xi,yi) via (cx,cY) to (xo,yo) at parameter k
		const x = (1 - k) * (1 - k) * xi + 2 * k * (1 - k) * cx + k * k * xo;
		const y = (1 - k) * (1 - k) * yi + 2 * k * (1 - k) * cY + k * k * yo;
		return [x, y] as Pt;
	};
	const below = `M ${xi - side * 30} ${yi + 20} L ${xi} ${yi} Q ${cx} ${cY} ${xo} ${yo} L ${xo + side * 30} ${yo + 10} L ${xo + side * 30} 200 L ${xi - side * 30} 200 Z`;
	const irx = (fem ? 56 : 50) * big;
	const iry = (fem ? 66 : 58) * big;
	const ix = cx + look * 22 - side * 4;
	const iy = (fem ? 0 : -6) + lookY * 10;
	// upper lash: a tapered crescent, thin at the inner corner, heavy at the outer end
	const th = fem ? 22 : 16;
	const tip: Pt = fem ? [xo + side * 40, yo - 30] : [xo + side * 14, yo - 6];
	const lash = `M ${xi} ${yi - 2} Q ${cx} ${cY - th * 0.9} ${xo} ${yo - th} L ${P(tip)} L ${xo + side * 2} ${yo + 6} Q ${cx} ${cY + 6} ${xi} ${yi + 3} Z`;
	const crease = lidAt(0.42);
	const lowLash = `M ${cx + side * 30} ${bot - 2} Q ${cx + side * 70} ${bot - 10} ${xo - side * 8} ${8}`;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}ig`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={IRIS_DK} />
					<stop offset="0.5" stopColor={IRIS} />
					<stop offset="1" stopColor={IRIS_LT} />
				</linearGradient>
				<clipPath id={`${id}s`}><path d={shape} /></clipPath>
				<clipPath id={`${id}b`}><path d={below} /></clipPath>
			</defs>
			<g clipPath={`url(#${id}b)`}>
				<path d={shape} fill="#fffaf6" />
				<g clipPath={`url(#${id}s)`}>
					<ellipse cx={ix} cy={iy} rx={irx} ry={iry} fill={`url(#${id}ig)`} />
					<ellipse cx={ix} cy={iy + 4} rx={irx * 0.4} ry={iry * 0.5} fill={IRIS_DK} />
					<ellipse cx={ix} cy={iy} rx={irx} ry={iry} fill="none" stroke={IRIS_DK} strokeWidth={5} />
					<path d={`M ${ix - irx * 0.62} ${iy + iry * 0.55} Q ${ix} ${iy + iry * 1.02} ${ix + irx * 0.62} ${iy + iry * 0.55}`} stroke={IRIS_LT} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.9} />
					{/* soft shadow the lid casts on the eyeball */}
					<path d={`M ${xi - side * 30} ${yi} Q ${cx} ${cY} ${xo + side * 30} ${yo}`} stroke="#6c4a7a" strokeWidth={48} fill="none" opacity={0.28} />
					<ellipse cx={ix + irx * 0.34} cy={iy - iry * 0.36} rx={irx * 0.3} ry={irx * 0.26} fill="#fff" />
					<circle cx={ix - irx * 0.4} cy={iy + iry * 0.36} r={irx * 0.11} fill="#fff" />
				</g>
				<path d={`M ${cx - side * 46} ${bot - 4} Q ${cx} ${bot + 4} ${cx + side * 52} ${bot - 6}`} stroke={LINE} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
			</g>
			{/* lid crease */}
			<path d={`M ${crease[0]} ${crease[1] - 34} Q ${cx + side * 50} ${cY - 30} ${xo - side * 4} ${yo - 36}`} stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
			<path d={lash} fill={LASH} stroke={LASH} strokeWidth={3} strokeLinejoin="round" />
			{fem && <path d={lowLash} stroke={LASH} strokeWidth={6} fill="none" strokeLinecap="round" />}
		</g>
	);
};

/* ---------- brow: thin leaf, hair-coloured ---------- */
const Brow2: React.FC<{side: -1 | 1; y: number; tilt: number; col: string; w: number}> = ({side, y, tilt, col, w}) => {
	const a: Pt = [side * 34, y + tilt * 30];
	const b: Pt = [side * 196, y - tilt * 22 + 10];
	const m: Pt = [side * 110, (a[1] + b[1]) / 2 - 22 + Math.max(0, tilt) * 14];
	return <path d={`M ${a[0]} ${a[1] - w / 2} Q ${m[0]} ${m[1] - w * 0.8} ${P(b)} Q ${m[0]} ${m[1] + w * 0.6} ${a[0]} ${a[1] + w / 2} Z`} fill={col} stroke={col} strokeWidth={4} strokeLinejoin="round" />;
};

/* ---------- mouth: small, soft colours ---------- */
type MK = 'grin' | 'o' | 'smile' | 'flat' | 'frown' | 'teeth' | 'yell' | 'wave' | 'smirk' | 'pucker' | 'pout';
const Mouth2: React.FC<{kind: MK; open: number; y: number; fem: boolean; k: number}> = ({kind, open, y, fem, k}) => {
	const sw = 9;
	const lip = fem && (kind === 'smile' || kind === 'flat' || kind === 'pout' || kind === 'smirk' || kind === 'wave')
		? <path d={`M -16 ${y + 24} Q 0 ${y + 32} 16 ${y + 24}`} stroke={LIP} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />
		: null;
	let body: React.ReactNode;
	if (kind === 'grin') {
		const h = 34 + open * 34;
		const D = `M -74 -8 Q 0 8 74 -8 C 66 ${h * 0.7} 36 ${h} 0 ${h} C -36 ${h} -66 ${h * 0.7} -74 -8 Z`;
		const cid = `m2g${Math.round(h * 10)}${fem ? 'f' : 'm'}`;
		body = (
			<g transform={`translate(0 ${y - 12})`}>
				<clipPath id={cid}><path d={D} /></clipPath>
				<path d={D} fill={MOUTH_IN} />
				<g clipPath={`url(#${cid})`}>
					<path d="M -80 -10 Q 0 8 80 -10 L 80 10 Q 0 24 -80 10 Z" fill="#fff8f2" />
					<ellipse cx={0} cy={h + 2} rx={40} ry={h * 0.42} fill={TONGUE} />
				</g>
				<path d={D} fill="none" stroke={LINE} strokeWidth={sw} strokeLinejoin="round" />
				<path d="M -74 -8 q -10 -4 -14 -14 M 74 -8 q 10 -4 14 -14" stroke={LINE} strokeWidth={7} fill="none" strokeLinecap="round" />
			</g>
		);
	} else if (kind === 'yell') {
		const h = 80 + Math.max(0.45, open) * 24;
		const D = `M -66 -6 Q 0 -18 66 -6 C 70 ${h * 0.6} 40 ${h} 0 ${h} C -40 ${h} -70 ${h * 0.6} -66 -6 Z`;
		const cid = `m2y${Math.round(h * 10)}${fem ? 'f' : 'm'}`;
		body = (
			<g transform={`translate(0 ${y - 30})`}>
				<clipPath id={cid}><path d={D} /></clipPath>
				<path d={D} fill={MOUTH_IN} />
				<g clipPath={`url(#${cid})`}>
					<rect x={-70} y={-20} width={140} height={30} fill="#fff8f2" />
					<ellipse cx={0} cy={h} rx={44} ry={h * 0.36} fill={TONGUE} />
				</g>
				<path d={D} fill="none" stroke={LINE} strokeWidth={sw} strokeLinejoin="round" />
			</g>
		);
	} else if (kind === 'teeth') {
		body = (
			<g transform={`translate(0 ${y - 6})`}>
				<rect x={-60} y={-16} width={120} height={38} rx={18} fill="#fff8f2" stroke={LINE} strokeWidth={sw} />
				<path d="M -52 3 L 52 3 M -20 -14 L -20 20 M 20 -14 L 20 20" stroke="#d9c4bc" strokeWidth={5} />
			</g>
		);
	} else if (kind === 'o') {
		const r = 16 + open * 16;
		body = (
			<g transform={`translate(0 ${y})`}>
				<ellipse cx={0} cy={0} rx={r * 0.9} ry={r * 1.1} fill={MOUTH_IN} stroke={LINE} strokeWidth={sw} />
				<ellipse cx={0} cy={r * 0.5} rx={r * 0.55} ry={r * 0.38} fill={TONGUE} />
			</g>
		);
	} else if (kind === 'wave') body = <path d={`M -48 ${y} q 12 -12 24 0 q 12 12 24 0 q 12 -12 24 0 q 12 12 24 0`} stroke={LINE} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	else if (kind === 'smirk') body = <path d={`M -40 ${y + 2} Q 6 ${y + 18} 42 ${y - 6} Q 50 ${y - 12} 54 ${y - 24}`} stroke={LINE} strokeWidth={sw} fill="none" strokeLinecap="round" />;
	else if (kind === 'pout') body = <path d={`M -26 ${y + 8} Q 0 ${y - 10} 26 ${y + 8}`} stroke={LINE} strokeWidth={sw} fill="none" strokeLinecap="round" />;
	else if (kind === 'pucker') body = (
		<g>
			<ellipse cx={0} cy={y + 2} rx={20} ry={16} fill={LIP} stroke={LINE} strokeWidth={7} />
			<path d={`M -10 ${y + 2} L 10 ${y + 2}`} stroke={LINE} strokeWidth={6} strokeLinecap="round" />
		</g>
	);
	else if (kind === 'smile') body = <path d={`M -40 ${y - 8} Q 0 ${y + 20} 40 ${y - 8}`} stroke={LINE} strokeWidth={sw} fill="none" strokeLinecap="round" />;
	else if (kind === 'frown') body = <path d={`M -44 ${y + 14} Q 0 ${y - 16} 44 ${y + 14}`} stroke={LINE} strokeWidth={sw} fill="none" strokeLinecap="round" />;
	else body = <path d={`M -24 ${y} Q 0 ${y + 4} 24 ${y}`} stroke={LINE} strokeWidth={sw} fill="none" strokeLinecap="round" />;
	return <g transform={`translate(0 ${y}) scale(${k}) translate(0 ${-y})`}>{body}{lip}</g>;
};

const blushes = (id: string, strong: boolean, kk: number, cy: number, dx: number) => (
	<>
		{[-1, 1].map((d) => (
			<g key={d} opacity={kk}>
				<ellipse cx={d * dx} cy={cy} rx={strong ? 96 : 70} ry={strong ? 54 : 36} fill={`url(#${id}bl)`} />
				{strong && <ellipse cx={d * dx + 22} cy={cy - 18} rx={16} ry={8} fill="#fff" opacity={0.55} transform={`rotate(-20 ${d * dx + 22} ${cy - 18})`} />}
			</g>
		))}
	</>
);

/* ---------- Даша (и все девушки) ---------- */
export const GirlHead2: React.FC<GirlProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0, speak, headOnly = false, neckEnd = 440, hairLen: hairLen0 = 1500, lockLen: lockLen0 = 1500, part = 'all'}) => {
	const LK = useLook();
	const H = {
		top: LK.hair?.top ?? '#9a7cb4', base: LK.hair?.base ?? '#8a6ca6', dk: LK.hair?.dk ?? '#7c609a', fr: LK.hair?.fr ?? '#644a84',
		line: LK.hair?.line ?? '#4e3868', hi: LK.hair?.hi ?? '#cdb8e6',
	};
	const SKIN = LK.skin ?? '#fbe2d2';
	const SKIN_SH = '#f0c4ae';
	const style = LK.style ?? 'long';
	const hairLen = style === 'long' ? hairLen0 : style === 'bob' ? 330 : style === 'pony' ? 300 : 120;
	const lockLen = style === 'long' ? lockLen0 : style === 'bob' ? 300 : style === 'pony' ? 330 : 60;
	const id = React.useMemo(() => `g2${uid++}`, []);
	const ph = (t + 1.1) % 3.3;
	const blink = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
	const sway = Math.sin(t * 1.4) * 3;
	const breathe = Math.sin(t * 2.2) * 5;
	const cfg = GIRL_CFG[expr] as GIRL_CFG_T;
	const fx = cfg.fx ?? [];
	const strong = expr === 'blush' || expr === 'evil' || !!cfg.bl;
	const open = cfg.open * (1 - blink) * (LK.adult ? 0.82 : 1);
	const lk = look + cfg.look;
	const mo = mouth ?? (expr === 'talk' ? Math.abs(Math.sin(t * 8)) : speak === undefined ? 0.6 : expr === 'shock' ? 0.4 : 0.05);
	let mKind = (expr === 'talk' && mo < 0.25 ? 'smile' : cfg.m) as MK;
	if (speak === false && (expr === 'smug' || expr === 'blush')) mKind = 'smile';
	if (speak && expr !== 'tantrum' && expr !== 'sleep' && expr !== 'happy' && expr !== 'evil' && !cfg.ex && expr !== 'snore') mKind = 'o';
	const blushK = strong ? 1 : expr === 'shock' || expr === 'happy' ? 0.7 : 0.45;
	const happyShut = (expr === 'happy' || expr === 'joy' || expr === 'happycry' || expr === 'proud' || expr === 'dreamy');

	// round cheeks, small soft chin
	const face = 'M -286 -250 C -292 -60 -282 80 -230 172 C -178 258 -88 312 0 314 C 88 312 178 258 230 172 C 282 80 292 -60 286 -250 Z';
	const L = lockLen;
	const sw = sway * 1.5;
	// framing locks: S-curve down the cheek, a soft outward curl at the tip
	const lock = (d: -1 | 1) => {
		const X = (v: number) => d * v;
		return `M ${X(296)} -380 C ${X(250)} -200 ${X(258)} -40 ${X(270)} 120 C ${X(282)} ${L * 0.4 + 40} ${X(250 - sw * d)} ${L * 0.7} ${X(300) + sw} ${L - 40} `
			+ `Q ${X(330) + sw} ${L + 10} ${X(370) + sw} ${L - 30} Q ${X(350) + sw} ${L * 0.72} ${X(372) + sw * 0.6} ${L * 0.45} C ${X(392)} 200 ${X(388)} -120 ${X(370)} -380 Z`;
	};
	// fringe: one big lock swept from a part at x ≈ +150 toward her right (viewer's left), a short lock to the other side
	const fringeEdge = 'M 300 -300 C 268 -270 230 -250 196 -232 Q 200 -280 150 -340 C 110 -250 40 -170 -48 -140 Q -66 -176 -84 -196 Q -130 -140 -200 -122 Q -218 -158 -236 -172 Q -262 -136 -300 -112';
	const crown = 'M -300 -260 C -312 -540 -196 -712 0 -712 C 196 -712 312 -560 300 -330';
	const fringe = `${crown} L 300 -300 ${fringeEdge.slice(fringeEdge.indexOf('C'))} Z`;
	const strands = ['M 120 -560 Q 60 -340 -48 -150', 'M 40 -600 Q -40 -360 -200 -132', 'M -60 -600 Q -170 -400 -296 -130', 'M 220 -540 Q 230 -360 196 -240'];
	const back = style === 'long'
		? `M -396 -330 C -404 -640 -236 -800 0 -800 C 236 -800 404 -640 396 -330 C 402 -60 372 240 ${404 + sway} ${hairLen - 260} C ${420 + sway} ${hairLen - 120} ${380 + sway} ${hairLen - 40} ${330 + sway} ${hairLen} `
			+ `Q ${250 + sway} ${hairLen - 70} ${170 + sway} ${hairLen - 10} Q ${90 + sway} ${hairLen - 80} ${sway} ${hairLen - 20} Q ${-90 + sway} ${hairLen - 80} ${-170 + sway} ${hairLen - 10} Q ${-250 + sway} ${hairLen - 70} ${-330 + sway} ${hairLen} `
			+ `C ${-380 + sway} ${hairLen - 40} ${-420 + sway} ${hairLen - 120} ${-404 + sway} ${hairLen - 260} C -372 240 -402 -60 -396 -330 Z`
		: `M -388 -330 C -392 -620 -230 -790 0 -790 C 230 -790 392 -620 388 -330 C 398 ${hairLen - 240} 396 ${hairLen - 90} ${330 + sway} ${hairLen} Q ${160 + sway} ${hairLen - 50} ${sway} ${hairLen + 10} Q ${-160 + sway} ${hairLen - 50} ${-330 + sway} ${hairLen} C -396 ${hairLen - 90} -398 ${hairLen - 240} -388 -330 Z`;
	const nk = headOnly ? neckEnd : 520;
	return (
		<g transform={`translate(${x} ${y + breathe * 0.2 * s}) scale(${s})`}>
			<defs>
				<linearGradient id={`${id}h`} gradientUnits="userSpaceOnUse" x1="0" y1="-800" x2="0" y2="1500">
					<stop offset="0" stopColor={H.top} />
					<stop offset="0.3" stopColor={H.base} />
					<stop offset="0.65" stopColor={H.dk} />
					<stop offset="1" stopColor={H.fr} />
				</linearGradient>
				<linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="0" y1="-712" x2="0" y2="-110">
					<stop offset="0" stopColor={H.top} />
					<stop offset="0.45" stopColor={H.base} />
					<stop offset="1" stopColor={H.dk} />
				</linearGradient>
				<radialGradient id={`${id}bl`}>
					<stop offset="0" stopColor="#f47a8a" stopOpacity={0.7} />
					<stop offset="1" stopColor="#f47a8a" stopOpacity={0} />
				</radialGradient>
			</defs>
			{part !== 'front' && <g transform={`rotate(${tilt + sway * 0.15} 0 290)`}>
				{style === 'pony' && <g transform={`rotate(${sway * 1.6} 250 -600)`}>
					<path d="M 170 -690 C 480 -770 610 -430 566 -70 C 546 150 480 350 410 470 Q 390 380 352 430 C 380 220 424 -60 384 -300 C 354 -470 284 -560 170 -560 Z" fill={`url(#${id}h)`} stroke={H.line} strokeWidth={14} strokeLinejoin="round" />
					<path d="M 440 -500 C 510 -320 500 -80 450 150 M 380 -420 C 430 -260 430 -60 400 100" stroke={H.line} strokeWidth={7} fill="none" strokeLinecap="round" />
					<ellipse cx={250} cy={-640} rx={66} ry={50} transform="rotate(-25 250 -640)" fill={LK.scrunchie ?? '#7fd0b8'} stroke={LINE} strokeWidth={10} />
				</g>}
				{style === 'pigs' && [-1, 1].map((sd) => (
					<g key={sd} transform={`rotate(${sway * 1.4 * sd} ${sd * 360} -260)`}>
						<path d={`M ${sd * 330} -300 C ${sd * 520} -200 ${sd * 520} 100 ${sd * 470} 300 Q ${sd * 460} 420 ${sd * 420} 470 Q ${sd * 400} 380 ${sd * 360} 420 C ${sd * 420} 200 ${sd * 420} -100 ${sd * 300} -240 Z`} fill={`url(#${id}h)`} stroke={H.line} strokeWidth={14} strokeLinejoin="round" />
						<path d={`M ${sd * 420} -150 Q ${sd * 470} 60 ${sd * 430} 300`} stroke={H.line} strokeWidth={7} fill="none" strokeLinecap="round" />
						<g transform={`translate(${sd * 380} -290)`}><circle r={46} fill={LK.scrunchie ?? '#f26a8a'} stroke={LINE} strokeWidth={10} /><circle cx={-12} cy={-14} r={12} fill="#fff" opacity={0.5} /></g>
					</g>
				))}
				{style === 'bun' && <g>
					<circle cx={0} cy={-870} r={160} fill={`url(#${id}h)`} stroke={H.line} strokeWidth={14} />
					<path d="M -110 -900 Q 0 -990 110 -900 M -120 -830 Q 0 -920 120 -830" stroke={H.line} strokeWidth={7} fill="none" strokeLinecap="round" />
				</g>}
				<path d={back} fill={`url(#${id}h)`} stroke={H.line} strokeWidth={14} strokeLinejoin="round" />
				{style === 'long' && [-1, 1].map((d) => (
					<path key={d} d={`M ${d * 340} 0 C ${d * 320} 300 ${d * 380 + sway} 600 ${d * 340 + sway} ${hairLen - 200} M ${d * 230} 400 C ${d * 210} 700 ${d * 260 + sway} 900 ${d * 220 + sway} ${hairLen - 120}`} stroke={H.line} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
				))}
			</g>}
			{part !== 'back' && <>
				{/* neck: a little fuller, shadow under the jaw follows the chin */}
				<path d={`M -66 270 L -66 ${nk} Q 0 ${nk + 24} 66 ${nk} L 66 270 Z`} fill={SKIN} stroke={LINE} strokeWidth={9} />
				<path d="M -64 280 Q 0 360 64 280 L 64 270 L -64 270 Z" fill={SKIN_SH} />
				<g transform={`rotate(${tilt + sway * 0.15} 0 290)`}>
					<path d={face} fill={SKIN} />
					<path d={face.replace(' Z', '')} fill="none" stroke={LINE} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
					{/* fringe shadow on the forehead */}
					<path d={fringeEdge} transform="translate(8 24)" stroke={SKIN_SH} strokeWidth={26} fill="none" strokeLinejoin="round" opacity={0.8} />
					{blushes(id, strong, blushK, 120, 176)}
					{[[-196, 96], [-170, 116], [-214, 124]].map(([a, b], i) => [-1, 1].map((d) => <circle key={`${i}${d}`} cx={d * a} cy={b} r={6} fill="#dc9c86" opacity={0.7} />))}
					<Fx fx={fx.filter((k) => k === 'tint' || k === 'blue')} t={t} face={face} ey={-12} id={`${id}t`} />
					{/* nose: soft shadow + tiny highlight */}
					<path d="M 4 66 Q 16 84 2 96" stroke="#d48d78" strokeWidth={8} fill="none" strokeLinecap="round" />
					<circle cx={-6} cy={70} r={5} fill="#fff" opacity={0.6} />
					<Mouth2 kind={mKind} open={mo} y={196} fem k={1} />
					{expr === 'sad' && <path d="M -190 60 q -16 44 0 64 q 16 -20 0 -64 Z" fill="#9ad4f4" stroke={LINE} strokeWidth={6} />}
					{style !== 'bun' && ([-1, 1] as const).map((d) => <path key={d} d={lock(d)} fill={`url(#${id}h)`} stroke={H.line} strokeWidth={12} strokeLinejoin="round" />)}
					{style !== 'bun' && ([-1, 1] as const).map((d) => <path key={'s' + d} d={`M ${d * 330} -260 C ${d * 310} 0 ${d * 330} 200 ${d * 320 + sway} ${Math.min(L - 120, 600)}`} stroke={H.line} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />)}
					{/* crown + side-swept fringe */}
					<path d={fringe} fill={`url(#${id}f)`} />
					<path d={fringeEdge} stroke={H.line} strokeWidth={11} fill="none" strokeLinejoin="round" strokeLinecap="round" />
					<path d={crown} stroke={H.line} strokeWidth={9} fill="none" opacity={0.6} />
					{strands.map((d) => <path key={d} d={d} stroke={H.line} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />)}
					{/* shine: a band of soft leaves along the crown */}
					{[-200, -110, -20, 70, 160].map((a, i) => {
						const yy = -566 + Math.pow(Math.abs(a + 20) / 220, 2) * 80;
						return <path key={a} d={`M ${a - 44} ${yy + 6} Q ${a} ${yy - 22} ${a + 44} ${yy - 6} Q ${a} ${yy + 14} ${a - 44} ${yy + 6} Z`} fill={H.hi} opacity={i % 2 ? 0.75 : 0.9} transform={`rotate(${(a + 20) * 0.13} ${a} ${yy})`} />;
					})}
					{cfg.eye && cfg.eye !== 'shut' ? ([-1, 1] as const).map((sd) => (
						<SpecialEye key={sd} kind={cfg.eye!} cx={sd * 123} cy={-12} side={sd} look={lk} iris={LK.iris?.mid ?? '#a888e6'} irisDk={LK.iris?.dk ?? '#5a3ca2'} blink={blink} t={t} />
					)) : ([-1, 1] as const).map((sd) => (
						<Eye2 key={sd} cx={sd * 123} side={sd} open={cfg.eye === 'shut' ? 0 : open} slant={cfg.slant} look={lk} lookY={lookY} fem up={happyShut || cfg.eye === 'shut' && cfg.m !== 'frown' && cfg.m !== 'wave' && expr !== 'snore'} big={cfg.round ? 1.12 : 1} id={`${id}e${sd}`} />
					))}
					<Brow2 side={-1} y={cfg.brow + 6} tilt={cfg.bt} col={H.line} w={16} />
					<Brow2 side={1} y={cfg.brow + 6 - (cfg.br ?? 0)} tilt={cfg.bt - (cfg.br ? 0.3 : 0)} col={H.line} w={16} />
					<Fx fx={fx.filter((k) => k !== 'tint' && k !== 'blue')} t={t} face={face} ey={-12} id={`${id}x`} />
					{LK.glasses && <g fill="none" stroke="#5a3a2a" strokeWidth={12}>
						{[-1, 1].map((d) => <rect key={d} x={d * 128 - 116} y={-140} width={232} height={180} rx={80} />)}
						<path d="M -12 -84 Q 0 -98 12 -84" />
					</g>}
					{(expr === 'angry' || expr === 'tantrum') && (
						<g transform="translate(360 -640)" stroke="#e0485e" strokeWidth={12} strokeLinecap="round" fill="none">
							<path d="M -40 -8 q 28 0 28 -28 M 8 -36 q 0 28 28 28 M 36 12 q -28 0 -28 28 M -12 40 q 0 -28 -28 -28" />
						</g>
					)}
					{expr === 'blush' && <path d="M 330 -470 q 30 50 0 78 q -30 -28 0 -78 Z" fill="#8ccaf2" stroke={LINE} strokeWidth={6} />}
					{LK.clip !== false && <path d="M 170 -660 l 15 32 l 35 4 l -26 23 l 8 35 l -32 -19 l -32 19 l 8 -35 l -26 -23 l 35 -4 Z" fill="#f4c94c" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />}
				</g>
			</>}
		</g>
	);
};

/* ---------- Тим (и все парни) ---------- */
// wind-swept tufts around the crown: each tuft leans toward the viewer's right
const tuftRing = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, len: number, lean: number) => {
	let d = '';
	for (let i = 0; i <= n; i++) {
		const a = a0 + ((a1 - a0) * i) / n;
		const r = (deg: number, add: number): Pt => [cx + Math.cos((deg * Math.PI) / 180) * (rx + add), cy + Math.sin((deg * Math.PI) / 180) * (ry + add)];
		const base = r(a, 0);
		if (i === 0) {
			d += `M ${P(base)}`;
			continue;
		}
		const prev = a0 + ((a1 - a0) * (i - 1)) / n;
		const tip = r(prev + (a - prev) * 0.5 + lean, len * (0.8 + 0.4 * ((i * 37) % 5) / 5));
		const c1 = r(prev + (a - prev) * 0.2, len * 0.55);
		d += ` Q ${P(c1)} ${P(tip)} Q ${P(r(a - (a - prev) * 0.15, len * 0.2))} ${P(base)}`;
	}
	return d;
};

export const BoyHead2: React.FC<BoyProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0, speak, headOnly = false, neckEnd = 440}) => {
	const LK = useLook();
	const H = {
		top: LK.hair?.top ?? '#bb8d4a', base: LK.hair?.base ?? '#a97a3a', dk: LK.hair?.dk ?? '#8a5e26', fr: LK.hair?.fr ?? '#6c4618',
		line: LK.hair?.line ?? '#5e3c12', hi: LK.hair?.hi ?? '#ecc994',
	};
	const SKIN = LK.skin ?? '#f8dac6';
	const SKIN_SH = '#ebbfa6';
	const id = React.useMemo(() => `b2${uid++}`, []);
	const ph = (t + 2.2) % 3.7;
	const blink = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
	const sway = Math.sin(t * 1.4) * 3;
	const breathe = Math.sin(t * 2.2) * 5;
	const hb = Math.sin(t * 1.4 - 0.6) * 2;
	const cfg = BOY_CFG[expr] as BOY_CFG_T;
	const fx = cfg.fx ?? [];
	const strong = expr === 'blush' || expr === 'evil' || !!cfg.bl;
	const open = cfg.open * (1 - blink);
	const lk = look + cfg.look;
	const mo = mouth ?? (expr === 'talk' ? Math.abs(Math.sin(t * 8)) : speak === undefined ? 0.6 : expr === 'shock' ? 0.4 : 0.05);
	let mKind = cfg.m as MK;
	if (expr === 'calm' && mouth !== undefined && mouth > 0.3) mKind = 'grin';
	if (expr === 'talk' && mo < 0.25) mKind = 'smile';
	if (speak && expr !== 'happy' && expr !== 'talk' && expr !== 'calm' && expr !== 'evil' && !cfg.ex && expr !== 'snore') mKind = 'o';
	if (speak === false && expr === 'shock' && mo < 0.2) mKind = 'o';
	const blushK = strong ? 1 : expr === 'shock' || expr === 'happy' ? 0.6 : 0.3;
	const brow = cfg.brow ?? -176;
	const bt = cfg.brow === null ? 0.05 : cfg.bt;

	// a touch squarer jaw than hers, still a rounded chin; ears show
	const face = 'M -300 -250 C -304 -40 -292 100 -238 186 C -186 268 -96 322 0 324 C 96 322 186 268 238 186 C 292 100 304 -40 300 -250 Z';
	const back = `${tuftRing(0, -330, 370, 360, 172, 368, 7, 54, 9)} L 372 -60 Q 340 0 300 -40 L -300 -40 Q -340 0 -372 -60 Z`;
	// fringe: four big swept locks from a part at x ≈ +130, falling toward the viewer's left
	const fr = 'M -306 -260 C -320 -520 -200 -660 0 -666 C 220 -660 330 -520 312 -260 '
		+ 'Q 300 -190 268 -150 Q 262 -230 210 -270 Q 196 -170 130 -120 Q 140 -220 90 -280 Q 40 -170 -50 -126 Q -10 -230 -40 -290 Q -110 -180 -200 -140 Q -170 -230 -200 -280 Q -250 -200 -306 -170 Z';
	const frEdge = fr.slice(fr.indexOf("Q 300 -190")).replace(" Z", "");
	return (
		<g transform={`translate(${x} ${y + breathe * 0.2 * s}) scale(${s})`}>
			<defs>
				<linearGradient id={`${id}h`} gradientUnits="userSpaceOnUse" x1="0" y1="-800" x2="0" y2="0">
					<stop offset="0" stopColor={H.top} />
					<stop offset="0.45" stopColor={H.base} />
					<stop offset="1" stopColor={H.dk} />
				</linearGradient>
				<radialGradient id={`${id}bl`}>
					<stop offset="0" stopColor="#f06a7c" stopOpacity={0.6} />
					<stop offset="1" stopColor="#f06a7c" stopOpacity={0} />
				</radialGradient>
			</defs>
			{!headOnly && <g transform={`translate(0 ${80 + breathe})`}>
				<path d="M -470 1300 Q -460 560 -200 470 L 200 470 Q 460 560 470 1300 Z" fill="#3c5f96" stroke={LINE} strokeWidth={14} strokeLinejoin="round" />
				<path d="M -190 476 Q -230 400 -110 392 L 110 392 Q 230 400 190 476 Q 0 540 -190 476 Z" fill="#2c4a78" stroke={LINE} strokeWidth={14} strokeLinejoin="round" />
			</g>}
			<g transform={`rotate(${tilt + sway * 0.15} 0 300) translate(${hb} 0)`}>
				<path d={back} fill={`url(#${id}h)`} stroke={H.line} strokeWidth={13} strokeLinejoin="round" />
			</g>
			<path d={`M -80 280 L -80 ${headOnly ? neckEnd : 580} Q 0 ${(headOnly ? neckEnd : 580) + 24} 80 ${headOnly ? neckEnd : 580} L 80 280 Z`} fill={SKIN} stroke={LINE} strokeWidth={9} />
			<path d="M -78 290 Q 0 380 78 290 L 78 280 L -78 280 Z" fill={SKIN_SH} />
			<g transform={`rotate(${tilt + sway * 0.15} 0 300)`}>
				{/* ears */}
				{[-1, 1].map((d) => (
					<g key={d}>
						<path d={`M ${d * 288} -60 C ${d * 350} -90 ${d * 372} 0 ${d * 340} 60 C ${d * 322} 96 ${d * 296} 96 ${d * 284} 80 Z`} fill={SKIN} stroke={LINE} strokeWidth={10} strokeLinejoin="round" />
						<path d={`M ${d * 306} -30 C ${d * 340} -40 ${d * 346} 20 ${d * 318} 50`} stroke="#d99a84" strokeWidth={8} fill="none" strokeLinecap="round" />
					</g>
				))}
				<path d={face} fill={SKIN} />
					<path d={face.replace(' Z', '')} fill="none" stroke={LINE} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
				<path d={frEdge} transform="translate(10 26)" stroke={SKIN_SH} strokeWidth={26} fill="none" strokeLinejoin="round" opacity={0.8} />
				{blushes(id, strong, blushK, 112, 190)}
				<Fx fx={fx.filter((k) => k === 'tint' || k === 'blue')} t={t} face={face} ey={-14} id={`${id}t`} />
				{/* nose: shadow on one side, soft tip */}
				<path d="M 12 30 Q 26 80 6 100 Q -2 104 -10 98" stroke="#cc8a72" strokeWidth={8} fill="none" strokeLinecap="round" />
				<Mouth2 kind={mKind} open={mo} y={198} fem={false} k={1} />
				{expr === 'sad' && <path d="M -236 40 q -16 44 0 64 q 16 -20 0 -64 Z" fill="#9ad4f4" stroke={LINE} strokeWidth={6} />}
				<g transform={`translate(${hb * 0.6} 0)`}>
					<path d={fr} fill={`url(#${id}h)`} />
					<path d={'M -306 -260 C -320 -520 -200 -660 0 -666 C 220 -660 330 -520 312 -260 '} stroke={H.line} strokeWidth={9} fill="none" opacity={0.5} />
					<path d={`M 312 -260 ${frEdge}`} stroke={H.line} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
					{['M 150 -560 Q 120 -380 210 -270', 'M 60 -600 Q 40 -400 90 -280', 'M -60 -600 Q -60 -420 -40 -290', 'M -170 -560 Q -200 -400 -200 -280'].map((d) => (
						<path key={d} d={d} stroke={H.line} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />
					))}
					{[-170, -70, 30, 130].map((a, i) => {
						const yy = -548 + Math.pow(Math.abs(a + 20) / 200, 2) * 70;
						return <path key={a} d={`M ${a - 40} ${yy + 6} Q ${a} ${yy - 18} ${a + 40} ${yy - 4} Q ${a} ${yy + 12} ${a - 40} ${yy + 6} Z`} fill={H.hi} opacity={i % 2 ? 0.7 : 0.85} transform={`rotate(${(a + 20) * 0.14} ${a} ${yy})`} />;
					})}
				</g>
				{cfg.eye && cfg.eye !== 'shut' ? ([-1, 1] as const).map((sd) => (
					<SpecialEye key={sd} kind={cfg.eye!} cx={sd * 122} cy={-14} side={sd} look={lk} iris={LK.iris?.mid ?? '#3c76b6'} irisDk={LK.iris?.dk ?? '#173a6a'} blink={blink} t={t} />
				)) : ([-1, 1] as const).map((sd) => (
					<Eye2 key={sd} cx={sd * 122} side={sd} open={open} slant={cfg.slant} look={lk} lookY={lookY} fem={false} up={expr === 'happy' || !!cfg.up || expr === 'proud' || expr === 'dreamy'} big={cfg.sh || expr === 'shock' ? 1.05 : 1} id={`${id}e${sd}`} />
				))}
				<Brow2 side={-1} y={brow} tilt={bt} col={H.line} w={24} />
				<Brow2 side={1} y={brow - (cfg.br ?? 0)} tilt={bt - (cfg.br ? 0.3 : 0)} col={H.line} w={24} />
				<Fx fx={fx.filter((k) => k !== 'tint' && k !== 'blue')} t={t} face={face} ey={-14} id={`${id}x`} />
				{LK.glasses && <g fill="none" stroke="#4a3426" strokeWidth={12}>
					{[-1, 1].map((d) => <rect key={d} x={d * 122 - 108} y={-120} width={216} height={170} rx={70} />)}
					<path d="M -14 -60 Q 0 -76 14 -60" />
				</g>}
				{LK.stache && <path d="M 0 140 C -30 120 -90 124 -118 156 C -84 152 -40 164 0 152 C 40 164 84 152 118 156 C 90 124 30 120 0 140 Z" fill={LK.stache} stroke={LINE} strokeWidth={7} strokeLinejoin="round" />}
				{expr === 'blush' && <path d="M 360 -420 q 30 50 0 78 q -30 -28 0 -78 Z" fill="#8ccaf2" stroke={LINE} strokeWidth={6} />}
				{expr === 'angry' && (
					<g transform="translate(370 -560)" stroke="#e0485e" strokeWidth={12} strokeLinecap="round" fill="none">
						<path d="M -40 -8 q 28 0 28 -28 M 8 -36 q 0 28 28 28 M 36 12 q -28 0 -28 28 M -12 40 q 0 -28 -28 -28" />
					</g>
				)}
			</g>
		</g>
	);
};
