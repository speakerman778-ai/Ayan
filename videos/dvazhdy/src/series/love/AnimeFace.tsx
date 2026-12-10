import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

/* Bust in the «big-eye webcomic» manner: wide skull, sharp V chin, long thin neck,
   heavy upper lid line, long straight hair with zig-zag bangs. Own characters (Даша, Тим). */
export type Expr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush';
export type BustProps = {x: number; y: number; s?: number; who: 'girl' | 'boy'; expr: Expr; t?: number; look?: number};
const INK = '#1c1412';
const SKIN = '#f6dcc6';
const SKIN_SH = '#e8c2a8';

const Eye: React.FC<{side: -1 | 1; expr: Expr; iris: string; look: number; girl: boolean; blink: number}> = ({side, expr, iris, look, girl, blink}) => {
	const cx = side * 78;
	const cy = 0;
	const id = `eyeclip${side}${girl ? 'g' : 'b'}`;
	if (expr === 'happy' || blink > 0.9) {
		return <path transform={`translate(${cx} ${cy}) scale(1.22) translate(${-cx} ${-cy})`} d={`M ${cx - 46} ${cy + 6} Q ${cx} ${cy - 30} ${cx + 46} ${cy + 6}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
	}
	const wide = expr === 'shock';
	const rx = wide ? 50 : 48;
	const ry = wide ? 50 : 40;
	// almond: outer corner lifted (side), inner corner lower
	const white = wide
		? `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`
		: `M ${cx - side * 50} ${cy + 6} Q ${cx - side * 6} ${cy - 54} ${cx + side * 52} ${cy - 16} Q ${cx + side * 36} ${cy + 40} ${cx - side * 50} ${cy + 6} Z`;
	const lid = expr === 'smug' || expr === 'blush' ? 0.4 : 0;
	const lidY = cy - ry + (ry * 2) * Math.max(lid, blink);
	const ir = wide ? 22 : 27;
	const ix = cx + look * 10;
	const iy = cy + (wide ? 0 : 4);
	return (
		<g transform={`translate(${cx} ${cy}) scale(1.22) translate(${-cx} ${-cy})`}>
			<defs>
				<clipPath id={id}>
					<path d={white} />
				</clipPath>
			</defs>
			<path d={white} fill="#fffaf6" />
			<g clipPath={`url(#${id})`}>
				<circle cx={ix} cy={iy} r={ir} fill={iris} />
				<circle cx={ix} cy={iy} r={ir} fill="url(#irisShade)" />
				<circle cx={ix} cy={iy} r={ir * 0.45} fill="#2a1418" />
				<circle cx={ix} cy={iy} r={ir} fill="none" stroke={INK} strokeWidth={3} />
				<circle cx={ix - ir * 0.35} cy={iy - ir * 0.4} r={ir * 0.28} fill="#fff" />
				<circle cx={ix + ir * 0.4} cy={iy + ir * 0.35} r={ir * 0.12} fill="#fff" />
				{/* lid shadow on the white */}
				<rect x={cx - 60} y={cy - 60} width={120} height={lidY - cy + 60 + 8} fill="#e6c9c0" opacity={0.6} />
				<rect x={cx - 60} y={cy - 60} width={120} height={Math.max(0, lidY - cy + 60)} fill={SKIN} />
			</g>
			{/* heavy upper lid line + lash flick */}
			{wide ? (
				<path d={`M ${cx - rx} ${cy - 4} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy - 4}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
			) : (
				<g>
					<path d={`M ${cx - side * 52} ${Math.max(cy + 4, lidY + 10)} Q ${cx - side * 10} ${Math.max(cy - 52, lidY - 2)} ${cx + side * 54} ${Math.max(cy - 16, lidY + 2)}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
					<path d={`M ${cx + side * 50} ${Math.max(cy - 16, lidY + 2)} l ${side * 16} -10`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
					{girl && <path d={`M ${cx + side * 40} ${Math.max(cy - 22, lidY)} l ${side * 12} -14`} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
				</g>
			)}
			{/* lower lash line */}
			{wide ? (
				<path d={`M ${cx - rx + 8} ${cy + 22} A ${rx} ${ry} 0 0 0 ${cx + rx - 8} ${cy + 22}`} stroke={INK} strokeWidth={4} fill="none" />
			) : (
				<path d={`M ${cx - side * 30} ${cy + 22} Q ${cx + side * 10} ${cy + 28} ${cx + side * 38} ${cy + 12}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.7} />
			)}
			{girl && !wide && [0, 1].map((k) => <path key={k} d={`M ${cx + side * (8 + k * 16)} ${cy + 26 - k * 3} l ${side * 3} 8`} stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.7} />)}
		</g>
	);
};

const Brows: React.FC<{expr: Expr; girl: boolean}> = ({expr, girl}) => {
	const y = expr === 'shock' ? -104 : expr === 'smug' || expr === 'blush' ? -66 : -80;
	const w = girl ? 6 : 9;
	return (
		<g>
			{[-1, 1].map((s) => {
				const inner = expr === 'blush' ? 10 : expr === 'smug' ? 4 : expr === 'shock' ? -6 : 0;
				return <path key={s} d={`M ${s * 38} ${y + inner} Q ${s * 80} ${y - 14} ${s * 122} ${y + 4}`} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" />;
			})}
		</g>
	);
};

const Mouth: React.FC<{expr: Expr; t: number}> = ({expr, t}) => {
	if (expr === 'shock' || expr === 'happy') {
		const h = expr === 'shock' ? 42 : 36;
		return (
			<g transform="translate(0 112)">
				<path d={`M -42 -8 Q 0 0 42 -8 Q 36 ${h} 0 ${h + 4} Q -36 ${h} -42 -8 Z`} fill="#7a1e22" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<path d="M -36 -5 Q 0 3 36 -5 L 32 6 Q 0 12 -32 6 Z" fill="#fff" />
				<path d={`M -22 ${h - 6} Q 0 ${h - 22} 22 ${h - 6} Q 0 ${h + 2} -22 ${h - 6} Z`} fill="#e0606a" />
			</g>
		);
	}
	if (expr === 'calm') return <path d="M -16 112 Q 0 120 16 112" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
	const o = 10 + Math.abs(Math.sin(t * 9)) * 4;
	return (
		<g transform="translate(0 116)">
			<ellipse cx={0} cy={0} rx={o * 0.9} ry={o} fill="#7a1e22" stroke={INK} strokeWidth={5} />
			<ellipse cx={0} cy={o * 0.4} rx={o * 0.5} ry={o * 0.35} fill="#e0606a" />
		</g>
	);
};

export const Bust: React.FC<BustProps> = ({x, y, s = 1, who, expr, t = 0, look = 0}) => {
	const girl = who === 'girl';
	const hair = girl ? '#2a2236' : '#a8743a';
	const hairHi = girl ? '#5a4a7a' : '#d6a564';
	const hairSh = girl ? '#16121e' : '#7a5024';
	const iris = girl ? '#7a5ad0' : '#6a8a3a';
	const top = girl ? '#f4f0f6' : '#3a5a8a';
	const bl = Math.max(0, 1 - Math.abs(((t + 0.8) % 3.2) - 0.06) / 0.06);
	const sway = Math.sin(t * 1.3) * 2;
	const face = 'M -168 -70 Q -166 40 -96 128 Q -40 180 0 186 Q 40 180 96 128 Q 166 40 168 -70 Q 160 -250 0 -262 Q -160 -250 -168 -70 Z';
	return (
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway * 0.3})`}>
			<defs>
				<radialGradient id="irisShade" cx="50%" cy="30%" r="70%">
					<stop offset="0" stopColor="#fff" stopOpacity={0.35} />
					<stop offset="0.6" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#000" stopOpacity={0.45} />
				</radialGradient>
			</defs>
			{/* back hair */}
			{girl && <path d="M -230 -150 Q -250 200 -240 640 L 240 640 Q 250 200 230 -150 Q 200 -330 0 -340 Q -200 -330 -230 -150 Z" fill={hair} stroke={INK} strokeWidth={8} />}
			{/* torso */}
			<path d={girl ? 'M -260 640 Q -250 420 -110 380 L 110 380 Q 250 420 260 640 Z' : 'M -290 640 Q -280 410 -120 370 L 120 370 Q 280 410 290 640 Z'} fill={top} stroke={INK} strokeWidth={8} />
			{girl ? (
				<g>
					<path d="M -110 380 L 0 470 L 110 380" fill="none" stroke={INK} strokeWidth={6} />
					<path d="M 0 470 l -30 40 l 30 -10 l 30 10 Z" fill="#d04a5a" stroke={INK} strokeWidth={5} />
				</g>
			) : (
				<g>
					<path d="M -120 370 Q 0 450 120 370" fill="#2c4a74" stroke={INK} strokeWidth={6} />
					<line x1={-40} y1={420} x2={-46} y2={520} stroke="#e8e8e8" strokeWidth={6} />
					<line x1={40} y1={420} x2={46} y2={520} stroke="#e8e8e8" strokeWidth={6} />
				</g>
			)}
			{/* long thin neck */}
			<path d="M -30 150 L -34 400 Q 0 420 34 400 L 30 150 Z" fill={SKIN} stroke={INK} strokeWidth={7} />
			<path d="M -30 170 Q 0 220 30 170 L 30 150 L -30 150 Z" fill={SKIN_SH} />
			{/* face */}
			<path d={face} fill={SKIN} stroke={INK} strokeWidth={8} />
			{/* ears (boy) */}
			{!girl && [-1, 1].map((d) => <path key={d} d={`M ${d * 164} -20 q ${d * 34} 6 ${d * 26} 50 q ${d * -8} 20 ${d * -24} 10`} fill={SKIN} stroke={INK} strokeWidth={6} />)}
			{/* blush + freckles */}
			{[-1, 1].map((d) => (
				<g key={d}>
					<ellipse cx={d * 100} cy={62} rx={expr === 'blush' ? 52 : 34} ry={expr === 'blush' ? 30 : 16} fill="#f07a8a" opacity={expr === 'blush' ? 0.65 : 0.28} />
					{[[0, 0], [16, 8], [-14, 10]].map(([a, b], i) => <circle key={i} cx={d * (96 + a)} cy={54 + b} r={3} fill="#c9876a" />)}
				</g>
			))}
			<g transform={`translate(0 ${expr === 'shock' ? -4 : 0})`}>
				<Eye side={-1} expr={expr} iris={iris} look={look} girl={girl} blink={expr === 'happy' ? 0 : bl} />
				<Eye side={1} expr={expr} iris={iris} look={look} girl={girl} blink={expr === 'happy' ? 0 : bl} />
			</g>
			<Brows expr={expr} girl={girl} />
			{/* nose: small hook */}
			<path d="M 6 46 Q -6 58 4 66" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
			<Mouth expr={expr} t={t} />
			{expr === 'blush' && <path d="M 150 -150 q 14 26 0 40 q -14 -14 0 -40 Z" fill="#8ac8f0" stroke={INK} strokeWidth={4} />}
			{/* front hair */}
			{girl ? (
				<g>
					{/* side locks over the cheeks */}
					<path d="M -176 -150 Q -200 120 -196 600 L -146 600 Q -150 200 -150 -40 Z" fill={hair} stroke={INK} strokeWidth={7} />
					<path d="M 176 -150 Q 200 120 196 600 L 146 600 Q 150 200 150 -40 Z" fill={hair} stroke={INK} strokeWidth={7} />
					{/* crown + zig-zag bangs */}
					<path d="M -182 -80 Q -200 -330 0 -336 Q 200 -330 182 -80 L 150 -100 L 122 -74 L 92 -104 L 62 -78 L 30 -108 L 0 -82 L -30 -108 L -62 -78 L -92 -104 L -122 -74 L -150 -100 Z" fill={hair} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
					{[-110, -40, 30, 100].map((a) => <path key={a} d={`M ${a} -300 Q ${a + 6} -200 ${a - 6} -110`} stroke={hairSh} strokeWidth={5} fill="none" />)}
					{/* shine band */}
					{[-120, -70, -20, 30, 80, 125].map((a, i) => <path key={a} d={`M ${a} ${-262 + Math.abs(a) * 0.18} l ${i < 3 ? 28 : 28} ${i < 3 ? -6 : 6}`} stroke={hairHi} strokeWidth={9} strokeLinecap="round" />)}
					{/* hair clip */}
					<path d="M 96 -286 l 8 18 l 20 2 l -15 13 l 5 20 l -18 -11 l -18 11 l 5 -20 l -15 -13 l 20 -2 Z" fill="#f2c94c" stroke={INK} strokeWidth={4} />
				</g>
			) : (
				<g>
					{/* curly mass: back layer */}
					<path d="M -170 -150 Q -175 -330 0 -330 Q 175 -330 170 -150 Z" fill={hair} />
					{/* messy bangs */}
					<path d="M -168 -170 Q -150 -70 -156 -40 L -120 -84 L -100 -28 L -68 -94 L -44 -36 L -12 -104 L 16 -42 L 46 -100 L 76 -38 L 102 -92 L 132 -46 L 168 -170 Z" fill={hair} />
					<path d="M -168 -170 Q -150 -70 -156 -40 L -120 -84 L -100 -28 L -68 -94 L -44 -36 L -12 -104 L 16 -42 L 46 -100 L 76 -38 L 102 -92 L 132 -46 L 168 -170" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
					{[-110, -40, 30, 95].map((a) => <path key={'s' + a} d={`M ${a} -170 Q ${a + 8} -120 ${a + 2} -70`} stroke={hairSh} strokeWidth={4} fill="none" />)}
					{/* curls on top and sides */}
					{[[-176, -140], [-186, -60], [-140, -232], [-60, -282], [30, -292], [110, -262], [170, -196], [190, -110], [184, -40]].map(([a, b], i) => (
						<circle key={i} cx={a} cy={b} r={70} fill={hair} stroke={INK} strokeWidth={7} />
					))}
					{[[-176, -140], [-186, -60], [-140, -232], [-60, -282], [30, -292], [110, -262], [170, -196], [190, -110]].map(([a, b], i) => (
						<path key={'c' + i} d={`M ${a - 16} ${b + 4} q 16 -22 32 0 q -6 16 -18 8`} stroke={hairSh} strokeWidth={5} fill="none" />
					))}
					{[-100, -10, 80].map((a) => <path key={a} d={`M ${a} -300 l 26 -6`} stroke={hairHi} strokeWidth={8} strokeLinecap="round" />)}
				</g>
			)}
		</g>
	);
};

const BGS = ['#f3e6d6', '#1c2448', '#f6d9cf', '#e9e0c8'];
export const AnimeProba: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const panels: [BustProps['who'], Expr, string][] = [
		['girl', 'smug', 'ДАША'],
		['girl', 'shock', 'ДАША'],
		['boy', 'happy', 'ТИМ'],
		['girl', 'blush', 'ДАША'],
	];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{panels.map(([w, e, n], i) => {
					const ox = (i % 2) * 540;
					const oy = Math.floor(i / 2) * 960;
					return (
						<g key={i}>
							<clipPath id={`pp${i}`}>
								<rect x={ox} y={oy} width={540} height={960} />
							</clipPath>
							<g clipPath={`url(#pp${i})`}>
								<rect x={ox} y={oy} width={540} height={960} fill={BGS[i]} />
								<Bust x={ox + 270} y={oy + 470} s={0.95} who={w} expr={e} t={t + i} look={i === 0 ? 0.6 : 0} />
								<rect x={ox + 190} y={oy + 760} width={160} height={48} fill="#f4a0b8" />
								<text x={ox + 270} y={oy + 796} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={32} fill="#3a1a2a">
									{n}
								</text>
							</g>
							<rect x={ox} y={oy} width={540} height={960} fill="none" stroke="#000" strokeWidth={6} />
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
