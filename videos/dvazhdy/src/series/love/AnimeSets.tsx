import React from 'react';
import {AbsoluteFill} from 'remotion';

/* Places and props for the love series, in the reference look:
   flat pastel colours, one soft shade per surface, dark warm outline, simple shapes, lots of small details. */

const OL = '#2a1c18';
const LW = 6;
const W = 1080, Hh = 1920;

const Pg: React.FC<{pts: number[][]; fill: string; sw?: number; op?: number}> = ({pts, fill, sw = LW, op = 1}) => (
	<polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={OL} strokeWidth={sw} strokeLinejoin="round" opacity={op} />
);

type V2 = [number, number];
const cam = (vx: number, vy: number, k: number) => (X: number, Y: number, z: number): V2 => [vx + (X * k) / z, vy + (Y * k) / z];
const Q: React.FC<{p: V2[]; fill: string; sw?: number; op?: number; stroke?: string}> = ({p, fill, sw = LW, op = 1, stroke = OL}) => (
	<polygon points={p.map((q) => q.join(',')).join(' ')} fill={fill} stroke={sw ? stroke : 'none'} strokeWidth={sw} strokeLinejoin="round" opacity={op} />
);
const Ln: React.FC<{a: V2; b: V2; w?: number; c?: string; op?: number}> = ({a, b, w = 3, c = OL, op = 1}) => (
	<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} opacity={op} strokeLinecap="round" />
);
/* a small object standing in the scene, drawn facing the camera in its own units (100 = 1 world unit) */
const Obj: React.FC<{P: (X: number, Y: number, z: number) => V2; k: number; X: number; Y: number; z: number; children: React.ReactNode}> = ({P, k, X, Y, z, children}) => {
	const [x, y] = P(X, Y, z);
	return <g transform={`translate(${x} ${y}) scale(${k / z / 100})`}>{children}</g>;
};

/* ---------------- 1. Elevator, inside ---------------- */
export const ElevatorSet: React.FC<{light?: number; floor?: string}> = ({light = 1, floor = '5'}) => {
	// camera in the doorway looking at the back wall; cabin 2.0 wide, 2.4 high, 1.6 deep
	const P = cam(540, 900, 520);
	const xL = -1.05, xR = 1.05, yT = -1.25, yB = 1.25, zN = 0.62, zB = 1.85;
	const back: V2[] = [P(xL, yT, zB), P(xR, yT, zB), P(xR, yB, zB), P(xL, yB, zB)];
	const wallL: V2[] = [P(xL, yT, zN), P(xL, yT, zB), P(xL, yB, zB), P(xL, yB, zN)];
	const wallR: V2[] = [P(xR, yT, zN), P(xR, yT, zB), P(xR, yB, zB), P(xR, yB, zN)];
	const ceil: V2[] = [P(xL, yT, zN), P(xR, yT, zN), P(xR, yT, zB), P(xL, yT, zB)];
	const flo: V2[] = [P(xL, yB, zN), P(xR, yB, zN), P(xR, yB, zB), P(xL, yB, zB)];
	const panels = [-1.05, -0.35, 0.35, 1.05];
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			<rect width={W} height={Hh} fill="#cfc8dc" />
			{/* ceiling: light box + vent + camera dome */}
			<Q p={ceil} fill="#ece6f2" />
			<Q p={[P(-0.6, yT, 0.9), P(0.6, yT, 0.9), P(0.6, yT, 1.45), P(-0.6, yT, 1.45)]} fill="#fff4d2" />
			{[-0.3, 0, 0.3].map((x) => <Ln key={x} a={P(x, yT, 0.9)} b={P(x, yT, 1.45)} op={0.35} />)}
			{[0, 1, 2, 3, 4, 5].map((i) => <Ln key={i} a={P(0.72, yT, 1.55 + i * 0.04)} b={P(0.98, yT, 1.55 + i * 0.04)} w={3} op={0.6} />)}
			<Q p={[P(0.7, yT, 1.53), P(1.0, yT, 1.53), P(1.0, yT, 1.78), P(0.7, yT, 1.78)]} fill="none" sw={4} />
			<ellipse cx={P(-0.9, yT, 1.7)[0]} cy={P(-0.9, yT, 1.7)[1] + 14} rx={26} ry={18} fill="#3a3440" stroke={OL} strokeWidth={4} />
			<circle cx={P(-0.9, yT, 1.7)[0] + 6} cy={P(-0.9, yT, 1.7)[1] + 14} r={5} fill="#e85a4a" />
			{/* side walls: brushed steel with a mirror on the left and the control panel on the right */}
			<Q p={wallL} fill="#c6bfd8" />
			<Q p={wallR} fill="#bbb3cf" />
			{[0.9, 1.2, 1.5].map((z) => <Ln key={z} a={P(xL, yT, z)} b={P(xL, yB, z)} op={0.3} />)}
			<Q p={[P(xL, -0.95, 0.85), P(xL, -0.95, 1.6), P(xL, 0.35, 1.6), P(xL, 0.35, 0.85)]} fill="#dfe8f2" sw={5} />
			<Q p={[P(xL, -0.85, 0.95), P(xL, -0.85, 1.15), P(xL, 0.25, 0.92), P(xL, 0.25, 0.88)]} fill="#fff" sw={0} op={0.55} />
			<Q p={[P(xL, -0.85, 1.3), P(xL, -0.85, 1.38), P(xL, 0.25, 1.2), P(xL, 0.25, 1.14)]} fill="#fff" sw={0} op={0.45} />
			{/* right: control panel */}
			<Q p={[P(xR, -1.15, 1.12), P(xR, -1.15, 1.42), P(xR, 1.15, 1.42), P(xR, 1.15, 1.12)]} fill="#e6e0ee" sw={5} />
			<Q p={[P(xR, -0.68, 1.16), P(xR, -0.68, 1.38), P(xR, -0.5, 1.38), P(xR, -0.5, 1.16)]} fill="#3a2e3a" sw={4} />
			<text x={P(xR, -0.55, 1.27)[0]} y={P(xR, -0.55, 1.27)[1]} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={44} fill="#ffb84a">{floor}</text>
			{[0, 1, 2, 3, 4].map((r) => [0, 1].map((c) => {
				const z = 1.2 + c * 0.14, y = -0.44 + r * 0.12;
				const [cx, cy] = P(xR, y, z);
				const n = 10 - r * 2 - c;
				const lit = String(n) === '6';
				return (
					<g key={`${r}${c}`}>
						<ellipse cx={cx} cy={cy} rx={22 / z} ry={28 / z} fill={lit ? '#ffd27a' : '#d9d2e4'} stroke={OL} strokeWidth={4} />
						<text x={cx} y={cy + 9} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={26} fill={OL}>{n}</text>
					</g>
				);
			}))}
			<ellipse cx={P(xR, 0.55, 1.27)[0]} cy={P(xR, 0.55, 1.27)[1]} rx={30} ry={38} fill="#f2c230" stroke={OL} strokeWidth={5} />
			<path d={`M ${P(xR, 0.55, 1.27)[0] - 12} ${P(xR, 0.55, 1.27)[1] + 10} q 12 -34 24 0 z`} fill={OL} />
			{[0, 1, 2, 3, 4].map((i) => <Ln key={i} a={P(xR, 0.66 + i * 0.015, 0.75)} b={P(xR, 0.66 + i * 0.015, 1.39)} w={3} />)}
			{/* back wall: three brushed panels with seams and rivets */}
			<Q p={back} fill="#dcd6ea" />
			{panels.slice(0, 3).map((x0, i) => {
				const x1 = panels[i + 1];
				const a = P(x0 + 0.04, yT + 0.04, zB), b = P(x1 - 0.04, yB - 0.04, zB);
				return (
					<g key={i}>
						<rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} rx={6} fill="#e7e2f1" stroke={OL} strokeWidth={3} />
						{[0.15, 0.35, 0.55, 0.75].map((f) => <line key={f} x1={a[0] + (b[0] - a[0]) * f} y1={a[1] + 20} x2={a[0] + (b[0] - a[0]) * (f - 0.08)} y2={b[1] - 20} stroke="#fff" strokeWidth={5} opacity={0.5} />)}
						{[[a[0] + 14, a[1] + 14], [b[0] - 14, a[1] + 14], [a[0] + 14, b[1] - 14], [b[0] - 14, b[1] - 14]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={5} fill="#b8b0c8" stroke={OL} strokeWidth={2} />)}
					</g>
				);
			})}
			{/* floor display above the back wall */}
			{(() => { const a = P(-0.22, yT + 0.08, zB), b = P(0.22, yT + 0.3, zB); return (<g><rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} rx={8} fill="#3a2e3a" stroke={OL} strokeWidth={5} /><text x={(a[0] + b[0]) / 2 + 10} y={b[1] - 16} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={52} fill="#ffb84a">{floor}</text><path d={`M ${a[0] + 20} ${b[1] - 20} l 14 -26 l 14 26 z`} fill="#ffb84a" /></g>); })()}
			{/* sticker, inspection plate, someone's doodle heart */}
			{(() => {
				const a = P(-0.85, -0.85, zB);
				return (
					<g transform={`translate(${a[0]} ${a[1]})`}>
						<rect width={170} height={84} rx={6} fill="#f6efe0" stroke={OL} strokeWidth={4} />
						<text x={85} y={30} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={22} fill={OL}>ЛИФТ · 400 кг</text>
						<text x={85} y={58} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={22} fill={OL}>5 человек</text>
					</g>
				);
			})()}
			{(() => {
				const a = P(0.45, -0.9, zB);
				return (
					<g transform={`translate(${a[0]} ${a[1]}) rotate(4)`}>
						<rect width={130} height={160} rx={4} fill="#fff6d8" stroke={OL} strokeWidth={4} />
						<rect x={52} y={-12} width={26} height={22} fill="#c9e2f4" opacity={0.8} />
						<text x={65} y={44} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={22} fill={OL}>ПОТЕРЯН</text>
						<text x={65} y={70} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={22} fill={OL}>КОТ</text>
						<circle cx={65} cy={112} r={28} fill="#f2c8a0" stroke={OL} strokeWidth={3} />
						<path d="M 44 96 l 6 -18 l 10 12 M 86 96 l -6 -18 l -10 12" fill="#f2c8a0" stroke={OL} strokeWidth={3} />
					</g>
				);
			})()}
			<path d={`M ${P(-0.1, 0.62, zB)[0]} ${P(-0.1, 0.62, zB)[1]} c -18 -18 -2 -34 10 -20 c 12 -14 28 2 10 20 l -10 12 z`} fill="none" stroke="#e86a8a" strokeWidth={4} />
			{/* handrail: back + sides, with brackets */}
			{(() => {
				const a = P(xL + 0.08, 0.15, zB - 0.06), b = P(xR - 0.08, 0.15, zB - 0.06);
				return (
					<g>
						{[xL + 0.25, xR - 0.25].map((x) => {
							const p = P(x, 0.15, zB - 0.06), q = P(x, 0.15, zB);
							return <rect key={x} x={p[0] - 9} y={p[1]} width={18} height={q[1] - p[1] + 30} fill="#c8c0d8" stroke={OL} strokeWidth={4} />;
						})}
						<rect x={a[0]} y={a[1] - 16} width={b[0] - a[0]} height={32} rx={16} fill="#f4f0f8" stroke={OL} strokeWidth={LW} />
						<rect x={a[0] + 20} y={a[1] - 10} width={b[0] - a[0] - 40} height={7} rx={3} fill="#fff" />
					</g>
				);
			})()}
			{[xL + 0.06, xR - 0.06].map((x) => (
				<Q key={x} p={[P(x, 0.12, 0.75), P(x, 0.12, zB - 0.08), P(x, 0.19, zB - 0.08), P(x, 0.19, 0.75)]} fill="#f4f0f8" sw={5} />
			))}
			{/* floor: ribbed rubber with a mat, scuffs, a wrapper */}
			<Q p={flo} fill="#aa9ebb" />
			{Array.from({length: 13}).map((_, i) => {
				const x = xL + (i + 0.5) * (xR - xL) / 13;
				return <Ln key={i} a={P(x, yB, zN)} b={P(x, yB, zB)} w={3} op={0.28} />;
			})}
			<Q p={[P(-0.75, yB, 0.75), P(0.75, yB, 0.75), P(0.75, yB, 1.45), P(-0.75, yB, 1.45)]} fill="#8e82a2" sw={5} />
			<Q p={[P(-0.68, yB, 0.8), P(0.68, yB, 0.8), P(0.68, yB, 1.4), P(-0.68, yB, 1.4)]} fill="none" sw={3} stroke="#b8acc8" />
			<path d={`M ${P(0.4, yB, 1.6)[0]} ${P(0.4, yB, 1.6)[1]} q 30 -8 50 6`} stroke="#867a98" strokeWidth={6} fill="none" strokeLinecap="round" />
			<g transform={`translate(${P(-0.85, yB, 1.0)[0]} ${P(-0.85, yB, 1.0)[1] - 10}) rotate(-20)`}>
				<rect x={-26} y={-12} width={52} height={24} rx={6} fill="#f6c6d8" stroke={OL} strokeWidth={3} />
				<path d="M -26 -12 l -8 -8 M -26 12 l -8 8 M 26 -12 l 8 -8 M 26 12 l 8 8" stroke={OL} strokeWidth={3} />
			</g>
			{/* door frame at the camera edge */}
			<rect x={0} y={0} width={56} height={Hh} fill="#9c93ae" stroke={OL} strokeWidth={LW} />
			<rect x={W - 56} y={0} width={56} height={Hh} fill="#9c93ae" stroke={OL} strokeWidth={LW} />
			{/* light level: 1 = on, 0 = blackout */}
			<rect x={0} y={0} width={W} height={Hh} fill="#120c1a" opacity={(1 - light) * 0.85} />
		</svg>
	);
};

/* ---------------- 2. Dorm corridor (one-point perspective) ---------------- */
export const CorridorSet: React.FC = () => {
	const k = 330;
	const P = cam(540, 820, k);
	const X0 = 3, YF = 2.6, YC = -2.5, zN = 0.62, zF = 14;
	const wallP = (sd: number, y0: number, y1: number, z0: number, z1: number): V2[] => [P(sd * X0, y0, z0), P(sd * X0, y0, z1), P(sd * X0, y1, z1), P(sd * X0, y1, z0)];
	const floorP = (x0: number, x1: number, z0: number, z1: number): V2[] => [P(x0, YF, z0), P(x1, YF, z0), P(x1, YF, z1), P(x0, YF, z1)];
	const zs: number[] = [];
	for (let z = zN; z < zF; z *= 1.22) zs.push(z);
	zs.push(zF);
	const door = (sd: number, z0: number, num: string, leaf: string, extra?: 'poster' | 'board' | 'wreath') => {
		const z1 = z0 + 1.05;
		const near = 1 / z0;
		const hz = sd > 0 ? z1 - 0.12 : z1 - 0.12;
		return (
			<g key={`${sd}${z0}`}>
				{/* frame, leaf, kick plate */}
				<Q p={wallP(sd, YF, -0.6, z0 - 0.07, z1 + 0.07)} fill="#efe6da" sw={Math.max(2, 5 * near + 1)} />
				<Q p={wallP(sd, YF, -0.45, z0, z1)} fill={leaf} sw={Math.max(2, 5 * near + 1)} />
				<Q p={wallP(sd, YF - 0.02, YF - 0.28, z0 + 0.04, z1 - 0.04)} fill="#c8c0b4" sw={Math.max(1.5, 3 * near)} />
				{[0.15, 1.15].map((y) => <Q key={y} p={wallP(sd, y - 0.35 + 0.95, y - 0.35, z0 + 0.15, z1 - 0.15)} fill="none" sw={Math.max(1.2, 3 * near)} op={0.5} />)}
				{/* number plate, peephole, lever handle */}
				<Q p={wallP(sd, -0.05, -0.3, z0 + 0.38, z0 + 0.67)} fill="#f6e9c8" sw={Math.max(1.5, 3 * near)} />
				{(() => {
					const c = P(sd * X0, -0.17, z0 + 0.525);
					return <text x={c[0]} y={c[1] + 28 * near * 0.6} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={Math.max(9, 70 * near)} fill={OL} transform={`translate(${c[0]} ${c[1]}) scale(${Math.min(1, 0.55 + near * 0.15)} 1) translate(${-c[0]} ${-c[1]})`}>{num}</text>;
				})()}
				{(() => {
					const c = P(sd * X0, 0.25, z0 + 0.525);
					return <circle cx={c[0]} cy={c[1]} r={Math.max(1.5, 9 * near)} fill="#3a3030" />;
				})()}
				{(() => {
					const a = P(sd * X0, 1.05, hz), b = P(sd * X0 * 0.985, 1.05, hz - 0.18 * sd * 0 - 0.16);
					return <Ln a={a} b={b} w={Math.max(2, 14 * near)} c="#d8b84a" />;
				})()}
				{extra === 'poster' && <Q p={wallP(sd, 0.1, 0.95, z0 + 0.25, z0 + 0.8)} fill="#c9e2f4" sw={Math.max(1.5, 3 * near)} />}
				{extra === 'board' && <Q p={wallP(sd, 0.15, 0.75, z0 + 0.2, z0 + 0.85)} fill="#fffaf2" sw={Math.max(1.5, 3 * near)} />}
				{extra === 'wreath' && (() => { const c = P(sd * X0, 0.55, z0 + 0.525); return <circle cx={c[0]} cy={c[1]} r={60 * near} fill="none" stroke="#8fbf8a" strokeWidth={16 * near} />; })()}
				{/* doormat */}
				<Q p={[P(sd * X0, YF, z0 + 0.1), P(sd * (X0 - 0.75), YF, z0 + 0.1), P(sd * (X0 - 0.75), YF, z1 - 0.1), P(sd * X0, YF, z1 - 0.1)]} fill={sd > 0 ? '#9a7e6a' : '#8a9a7a'} sw={Math.max(1.5, 4 * near)} />
			</g>
		);
	};
	const sconce = (sd: number, z: number) => {
		const c = P(sd * X0, -0.95, z);
		const s = 1 / z;
		return (
			<g key={`s${sd}${z}`}>
				<ellipse cx={c[0]} cy={c[1] + 30 * s} rx={110 * s} ry={150 * s} fill="#fff4cc" opacity={0.35} />
				<path d={`M ${c[0] - sd * 6 * s} ${c[1] - 40 * s} L ${c[0] - sd * 6 * s} ${c[1] + 40 * s}`} stroke={OL} strokeWidth={Math.max(2, 10 * s)} />
				<ellipse cx={c[0] - sd * 18 * s} cy={c[1]} rx={18 * s + 2} ry={44 * s} fill="#fff1c0" stroke={OL} strokeWidth={Math.max(1.5, 5 * s)} />
			</g>
		);
	};
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			<rect width={W} height={Hh} fill="#f3dcc6" />
			{/* ceiling: tiles, cable channel, lamps */}
			<Q p={[P(-X0, YC, zN), P(X0, YC, zN), P(X0, YC, zF), P(-X0, YC, zF)]} fill="#f7efe4" />
			{[-1.5, 0, 1.5].map((x) => <Ln key={x} a={P(x, YC, zN)} b={P(x, YC, zF)} op={0.25} />)}
			{zs.map((z) => <Ln key={z} a={P(-X0, YC, z)} b={P(X0, YC, z)} op={0.2} />)}
			<Q p={[P(-X0, YC, zN), P(-X0 + 0.25, YC, zN), P(-X0 + 0.25, YC, zF), P(-X0, YC, zF)]} fill="#e8ddd0" sw={3} />
			{[1.4, 3.2, 5.6, 9].map((z) => (
				<g key={z}>
					<Q p={[P(-0.75, YC, z - 0.22), P(0.75, YC, z - 0.22), P(0.75, YC, z + 0.22), P(-0.75, YC, z + 0.22)]} fill="#fff6d6" sw={Math.max(2, 6 / z)} />
					<Ln a={P(0, YC, z - 0.22)} b={P(0, YC, z + 0.22)} w={Math.max(1, 3 / z)} op={0.4} />
				</g>
			))}
			{/* walls: paint, wood rail, wainscot, skirting */}
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<Q p={wallP(sd, YC, YF, zN, zF)} fill={sd < 0 ? '#f3dcc6' : '#eed3ba'} />
					<Q p={wallP(sd, 1.2, YF, zN, zF)} fill={sd < 0 ? '#d9b796' : '#d2ae8c'} sw={4} />
					{zs.map((z) => <Ln key={z} a={P(sd * X0, 1.25, z)} b={P(sd * X0, YF - 0.2, z)} op={0.18} w={Math.max(1, 4 / z)} />)}
					<Q p={wallP(sd, 1.12, 1.26, zN, zF)} fill="#b98a62" sw={3} />
					<Q p={wallP(sd, YF - 0.18, YF, zN, zF)} fill="#a87a56" sw={3} />
					{/* coloured stripe at eye level */}
					<Q p={wallP(sd, -0.62, -0.52, zN, zF)} fill="#e8a8a8" sw={0} />
				</g>
			))}
			{/* floor: two-tone linoleum tiles + light pools */}
			<Q p={floorP(-X0, X0, zN, zF)} fill="#e4d2ba" />
			{zs.slice(0, -1).map((z, i) => [-3, -2, -1, 0, 1, 2].map((x, j) => ((i + j) % 2 ? <Q key={`${i}${j}`} p={floorP(x, x + 1, z, zs[i + 1])} fill="#cfb89c" sw={0} /> : null)))}
			{[-2, -1, 0, 1, 2].map((x) => <Ln key={x} a={P(x, YF, zN)} b={P(x, YF, zF)} op={0.15} />)}
			{[1.4, 3.2, 5.6, 9].map((z) => {
				const c = P(0, YF, z);
				return <ellipse key={z} cx={c[0]} cy={c[1]} rx={420 / z} ry={70 / z} fill="#fff8e6" opacity={0.45} />;
			})}
			{/* end wall: window, radiator, exit sign, plant */}
			<Q p={[P(-X0, YC, zF), P(X0, YC, zF), P(X0, YF, zF), P(-X0, YF, zF)]} fill="#f6e4ce" sw={4} />
			<Q p={[P(-1.4, -1.6, zF), P(1.4, -1.6, zF), P(1.4, 0.8, zF), P(-1.4, 0.8, zF)]} fill="#f4ece0" sw={4} />
			<Q p={[P(-1.25, -1.45, zF), P(1.25, -1.45, zF), P(1.25, 0.7, zF), P(-1.25, 0.7, zF)]} fill="#b8d8f0" sw={3} />
			<Q p={[P(-1.25, 0.1, zF), P(1.25, 0.1, zF), P(1.25, 0.7, zF), P(-1.25, 0.7, zF)]} fill="#8fb4cf" sw={0} />
			<Ln a={P(0, -1.45, zF)} b={P(0, 0.7, zF)} />
			<Ln a={P(-1.25, -0.4, zF)} b={P(1.25, -0.4, zF)} />
			<Q p={[P(-1.5, 0.8, zF), P(1.5, 0.8, zF), P(1.5, 0.9, zF), P(-1.5, 0.9, zF)]} fill="#fffaf2" sw={3} />
			<Q p={[P(-1, 1.3, zF), P(1, 1.3, zF), P(1, 2.2, zF), P(-1, 2.2, zF)]} fill="#efe8de" sw={3} />
			{[-0.8, -0.5, -0.2, 0.1, 0.4, 0.7].map((x) => <Ln key={x} a={P(x, 1.35, zF)} b={P(x, 2.15, zF)} w={2} op={0.6} />)}
			<Q p={[P(-0.5, -2.35, zF), P(0.5, -2.35, zF), P(0.5, -1.85, zF), P(-0.5, -1.85, zF)]} fill="#4caf6a" sw={3} />
			<text x={P(0, -2.0, zF)[0]} y={P(0, -2.0, zF)[1]} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={13} fill="#fff">ВЫХОД</text>
			<Obj P={P} k={k} X={2.2} Y={YF} z={12}>
				<rect x={-30} y={-60} width={60} height={60} fill="#c98f6a" stroke={OL} strokeWidth={8} />
				<ellipse cx={0} cy={-110} rx={55} ry={65} fill="#8fbf8a" stroke={OL} strokeWidth={8} />
				<ellipse cx={-30} cy={-150} rx={30} ry={40} fill="#a8d0a0" stroke={OL} strokeWidth={6} />
			</Obj>
			{/* doors, far to near */}
			{door(-1, 9.5, '611', '#c4946e')}
			{door(1, 10.5, '612', '#b98a6a')}
			{door(-1, 6.4, '609', '#b98a6a', 'wreath')}
			{door(1, 7.2, '610', '#c4946e')}
			{door(-1, 3.8, '607', '#c4946e', 'board')}
			{door(1, 4.3, '608', '#b98a6a', 'poster')}
			{door(1, 1.5, '606', '#c4946e')}
			{[2.9, 5.6, 8.5].map((z) => sconce(-1, z))}
			{[3.2, 6.3, 9.4].map((z) => sconce(1, z))}
			{/* elevator on the left, nearest: steel doors, frame, call button, floor display */}
			<Q p={wallP(-1, YF, -0.75, 1.5, 3.15)} fill="#a8a0b8" sw={5} />
			<Q p={wallP(-1, YF, -0.6, 1.6, 3.05)} fill="#d4cee0" sw={5} />
			<Ln a={P(-X0, -0.6, 2.32)} b={P(-X0, YF, 2.32)} w={5} />
			{[1.85, 2.75].map((z) => <Ln key={z} a={P(-X0, -0.4, z)} b={P(-X0, YF - 0.2, z)} c="#fff" w={4} op={0.6} />)}
			<Q p={wallP(-1, -1.15, -0.82, 2.12, 2.52)} fill="#3a2e3a" sw={4} />
			<text x={P(-X0, -0.92, 2.32)[0]} y={P(-X0, -0.92, 2.32)[1]} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={38} fill="#ffb84a">6</text>
			<Q p={wallP(-1, 0.25, 0.75, 3.25, 3.42)} fill="#e6e0ee" sw={4} />
			{(() => { const c = P(-X0, 0.42, 3.33); return <circle cx={c[0]} cy={c[1]} r={12} fill="#ffd27a" stroke={OL} strokeWidth={3} />; })()}
			{(() => { const c = P(-X0, 0.6, 3.33); return <circle cx={c[0]} cy={c[1]} r={12} fill="#d9d2e4" stroke={OL} strokeWidth={3} />; })()}
			{/* light switch + socket */}
			<Q p={wallP(1, 0.35, 0.6, 2.75, 2.88)} fill="#fffaf2" sw={3} />
			<Q p={wallP(-1, 1.9, 2.1, 3.05, 3.17)} fill="#fffaf2" sw={3} />
			{/* notice board with flyers and pins */}
			<Q p={wallP(1, -1.35, 0.2, 2.55, 3.95)} fill="#c8935e" sw={5} />
			<Q p={wallP(1, -1.28, 0.13, 2.6, 3.9)} fill="#d9a873" sw={0} />
			{([[2.68, -1.2, 0.5, 0.32, '#fff6d8'], [3.05, -1.15, 0.6, 0.4, '#f6c6d8'], [3.5, -1.2, 0.45, 0.35, '#c9e2f4'], [2.72, -0.55, 0.55, 0.38, '#fffaf2'], [3.18, -0.45, 0.45, 0.5, '#fff6d8'], [3.6, -0.6, 0.6, 0.25, '#d8f0c8']] as [number, number, number, number, string][]).map(([z, y, h, dz, c], i) => (
				<g key={i}>
					<Q p={wallP(1, y, y + h, z, z + dz)} fill={c} sw={3} />
					{(() => { const p = P(X0, y + 0.05, z + dz / 2); return <circle cx={p[0]} cy={p[1]} r={7} fill={['#e85a4a', '#4a8ae8', '#f2c230'][i % 3]} stroke={OL} strokeWidth={2} />; })()}
					{[0.2, 0.32, 0.44].filter((f) => f < h - 0.05).map((f) => <Ln key={f} a={P(X0, y + f, z + 0.05)} b={P(X0, y + f, z + dz - 0.06)} w={2} op={0.5} />)}
				</g>
			))}
						{/* fire extinguisher cabinet */}
			<Q p={wallP(1, -0.1, 1.0, 5.65, 6.0)} fill="#e85a4a" sw={4} />
			<Q p={wallP(1, 0.05, 0.85, 5.72, 5.93)} fill="#ffd8d0" sw={2} />
			{/* floor things: bin, sneakers, a dropped flyer */}
			<Obj P={P} k={k} X={2.55} Y={YF} z={2.6}>
				<path d="M -26 -70 L 26 -70 L 22 0 L -22 0 Z" fill="#8fa4c8" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				<rect x={-30} y={-76} width={60} height={10} rx={4} fill="#7a8eb4" stroke={OL} strokeWidth={4} />
				<path d="M -12 -76 q 10 -20 24 -6" fill="#fffaf2" stroke={OL} strokeWidth={3} />
			</Obj>
			<Obj P={P} k={k} X={-2.4} Y={YF} z={4.5}>
				<path d="M -48 0 L -48 -14 Q -46 -26 -28 -26 L -8 -22 Q 2 -12 2 0 Z" fill="#fff" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				<path d="M 8 0 L 8 -14 Q 10 -26 28 -26 L 48 -22 Q 58 -12 58 0 Z" fill="#fff" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				<path d="M -48 -6 L 2 -6 M 8 -6 L 58 -6" stroke="#e85a6a" strokeWidth={6} />
			</Obj>
			<Q p={[P(-0.4, YF, 1.25), P(0.05, YF, 1.2), P(0.1, YF, 1.5), P(-0.35, YF, 1.55)]} fill="#fff6d8" sw={3} />
			<Ln a={P(-0.3, YF, 1.3)} b={P(0, YF, 1.28)} w={3} op={0.5} />
			<Ln a={P(-0.28, YF, 1.38)} b={P(0.02, YF, 1.36)} w={3} op={0.5} />
			{/* soft vignette */}
			<radialGradient id="cvig" cx="50%" cy="45%" r="75%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#3a2010" stopOpacity={0.25} /></radialGradient>
			<rect width={W} height={Hh} fill="url(#cvig)" />
		</svg>
	);
};

/* ---------------- 3. Auditorium (debates) ---------------- */
export const AuditoriumSet: React.FC = () => {
	// camera at the top row looking down to the stage; rows step down toward the board
	const k = 420;
	const P = cam(540, 520, k);
	const X0 = 4.2, YC = -3.2, zF = 8;
	const sc = k / zF;
	const row = (i: number) => ({z: 1.15 + i * 1.2, y: 1.0 + i * 0.42});
	const deskCol = ['#c99a6c', '#c4946a', '#c99a6c', '#c4946a', '#c99a6c'];
	const items = ['#f6c6d8', '#c9e2f4', '#fff6d8', '#d8f0c8'];
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			<rect width={W} height={Hh} fill="#f1e2cf" />
			{/* ceiling with a projector and lamps */}
			<Q p={[P(-X0, YC, 1.2), P(X0, YC, 1.2), P(X0, YC, zF), P(-X0, YC, zF)]} fill="#f6eee2" />
			{[2, 3.6, 5.6].map((z) => [-2, 2].map((x) => <Q key={`${z}${x}`} p={[P(x - 0.8, YC, z - 0.25), P(x + 0.8, YC, z - 0.25), P(x + 0.8, YC, z + 0.25), P(x - 0.8, YC, z + 0.25)]} fill="#fff6d6" sw={Math.max(2, 6 / z)} />))}
			<Ln a={P(0, YC, 3)} b={P(0, YC + 0.5, 3)} w={5} />
			<Obj P={P} k={k} X={0} Y={YC + 0.55} z={3}>
				<rect x={-60} y={-10} width={120} height={50} rx={10} fill="#e8e4ee" stroke={OL} strokeWidth={8} />
				<circle cx={30} cy={15} r={14} fill="#3a3440" stroke={OL} strokeWidth={6} />
				<circle cx={-30} cy={15} r={5} fill="#4caf6a" />
			</Obj>
			{/* side walls: windows on the left, posters and a clock on the right */}
			<Q p={[P(-X0, YC, 1.2), P(-X0, YC, zF), P(-X0, 3.6, zF), P(-X0, 3.6, 1.2)]} fill="#f0dcc2" />
			<Q p={[P(X0, YC, 1.2), P(X0, YC, zF), P(X0, 3.6, zF), P(X0, 3.6, 1.2)]} fill="#ead2b6" />
			{[1.4, 3.1, 4.9].map((z) => (
				<g key={z}>
					<Q p={[P(-X0, -2.6, z), P(-X0, -2.6, z + 1.2), P(-X0, 0.4, z + 1.2), P(-X0, 0.4, z)]} fill="#f6efe2" sw={Math.max(2, 6 / z)} />
					<Q p={[P(-X0, -2.45, z + 0.1), P(-X0, -2.45, z + 1.1), P(-X0, 0.25, z + 1.1), P(-X0, 0.25, z + 0.1)]} fill="#b8dcf2" sw={Math.max(2, 4 / z)} />
					<Ln a={P(-X0, -2.45, z + 0.6)} b={P(-X0, 0.25, z + 0.6)} w={Math.max(2, 5 / z)} />
					<Ln a={P(-X0, -1.0, z + 0.1)} b={P(-X0, -1.0, z + 1.1)} w={Math.max(2, 5 / z)} />
					<Q p={[P(-X0, -2.45, z + 0.1), P(-X0, -2.45, z + 0.5), P(-X0, 0.25, z + 0.35), P(-X0, 0.25, z + 0.1)]} fill="#fff" sw={0} op={0.35} />
				</g>
			))}
			<Q p={[P(X0, -2.2, 1.9), P(X0, -2.2, 2.6), P(X0, -0.8, 2.6), P(X0, -0.8, 1.9)]} fill="#c9e2f4" sw={4} />
			<Q p={[P(X0, -2.0, 3.4), P(X0, -2.0, 4.1), P(X0, -0.9, 4.1), P(X0, -0.9, 3.4)]} fill="#f6c6d8" sw={4} />
			<Q p={[P(X0, -1.0, 5.4), P(X0, -1.0, 5.8), P(X0, -0.3, 5.8), P(X0, -0.3, 5.4)]} fill="#3a3440" sw={3} />
			{/* sun shafts */}
			<Q p={[P(-X0, -2.4, 1.5), P(-X0, 0.2, 2.4), P(0.5, 3.6, 3.6), P(-1.5, 3.6, 2.2)]} fill="#fff6d0" sw={0} op={0.22} />
			<Q p={[P(-X0, -2.4, 3.2), P(-X0, 0.2, 4.1), P(1, 3.6, 5.6), P(-1, 3.6, 4.4)]} fill="#fff6d0" sw={0} op={0.18} />
			{/* front wall: banner, board, clock, flags */}
			<Q p={[P(-X0, YC, zF), P(X0, YC, zF), P(X0, 3.6, zF), P(-X0, 3.6, zF)]} fill="#efd9bf" sw={4} />
			{[-2.8, -2.2, -1.6, -1.0].map((y) => <Ln key={y} a={P(-X0, y, zF)} b={P(X0, y, zF)} c="#e2c6a6" w={3} />)}
			<Q p={[P(-2.6, -2.95, zF), P(2.6, -2.95, zF), P(2.4, -2.45, zF), P(-2.4, -2.45, zF)]} fill="#e86a7a" sw={4} />
			<text x={540} y={P(0, -2.58, zF)[1]} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={sc * 0.36} fill="#fffaf2">КЛУБ ДЕБАТОВ</text>
			<Q p={[P(-2.9, -2.2, zF), P(2.9, -2.2, zF), P(2.9, 0.4, zF), P(-2.9, 0.4, zF)]} fill="#4f7a64" sw={7} />
			<Q p={[P(-2.75, -2.08, zF), P(2.75, -2.08, zF), P(2.75, 0.28, zF), P(-2.75, 0.28, zF)]} fill="#5c8a72" sw={0} />
			<text x={540} y={P(0, -1.2, zF)[1]} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={sc * 0.9} fill="#f4f1e6" opacity={0.92}>ДЕБАТЫ</text>
			<text x={540} y={P(0, -0.65, zF)[1]} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={sc * 0.32} fill="#f4f1e6" opacity={0.85}>Тема: «Логика или чувства?»</text>
			<text x={P(-2.2, -0.1, zF)[0]} y={P(0, -0.1, zF)[1]} fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={sc * 0.3} fill="#f4f1e6" opacity={0.7}>Даша ✓ ✓ ✓</text>
			<text x={P(1.0, -0.1, zF)[0]} y={P(0, -0.1, zF)[1]} fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={sc * 0.3} fill="#f4f1e6" opacity={0.7}>Тим ✓</text>
			<Q p={[P(-3.0, 0.4, zF), P(3.0, 0.4, zF), P(3.0, 0.52, zF), P(-3.0, 0.52, zF)]} fill="#c8a47e" sw={4} />
			<rect x={P(-2.2, 0.32, zF)[0]} y={P(0, 0.33, zF)[1]} width={20} height={8} rx={2} fill="#fff" stroke={OL} strokeWidth={2} />
			<rect x={P(1.8, 0.3, zF)[0]} y={P(0, 0.29, zF)[1]} width={34} height={12} rx={3} fill="#5a4a6a" stroke={OL} strokeWidth={2} />
			{(() => { const c = P(3.6, -2.4, zF); return (<g><circle cx={c[0]} cy={c[1]} r={sc * 0.4} fill="#fffaf2" stroke={OL} strokeWidth={4} /><path d={`M ${c[0]} ${c[1]} l 0 ${-sc * 0.28} M ${c[0]} ${c[1]} l ${sc * 0.2} ${sc * 0.1}`} stroke={OL} strokeWidth={4} strokeLinecap="round" /></g>); })()}
			{[-3.7, -3.3].map((x, i) => { const c = P(x, -2.6, zF); return <path key={x} d={`M ${c[0]} ${c[1]} l 0 70 M ${c[0]} ${c[1] + 4} l 30 8 l -30 12`} stroke={OL} strokeWidth={3} fill={i ? '#f6c6d8' : '#c9e2f4'} strokeLinejoin="round" />; })}
			{/* stage with podium, mic, water, papers; a plant and a speaker */}
			<Q p={[P(-X0, 0.9, zF - 1.6), P(X0, 0.9, zF - 1.6), P(X0, 0.9, zF), P(-X0, 0.9, zF)]} fill="#c99a6c" sw={4} />
			<Q p={[P(-X0, 0.9, zF - 1.6), P(X0, 0.9, zF - 1.6), P(X0, 1.5, zF - 1.6), P(-X0, 1.5, zF - 1.6)]} fill="#a87a56" sw={4} />
			{(() => {
				const z = zF - 0.8;
				return (
					<g>
						<Q p={[P(-0.55, -0.2, z), P(0.55, -0.2, z), P(0.45, 0.9, z), P(-0.45, 0.9, z)]} fill="#b8845a" sw={5} />
						<Q p={[P(-0.65, -0.32, z), P(0.65, -0.32, z), P(0.65, -0.18, z), P(-0.65, -0.18, z)]} fill="#d9a873" sw={5} />
						{(() => { const c = P(0, 0.25, z); return <circle cx={c[0]} cy={c[1]} r={16} fill="#f2c230" stroke={OL} strokeWidth={3} />; })()}
						<path d={`M ${P(0.1, -0.32, z)[0]} ${P(0, -0.32, z)[1]} q 4 -30 22 -38`} stroke={OL} strokeWidth={4} fill="none" />
						<ellipse cx={P(0.1, -0.32, z)[0] + 24} cy={P(0, -0.32, z)[1] - 40} rx={7} ry={10} fill="#3a3a44" stroke={OL} strokeWidth={2} />
						<rect x={P(-0.5, -0.42, z)[0]} y={P(0, -0.47, z)[1]} width={26} height={14} rx={2} fill="#fffaf2" stroke={OL} strokeWidth={2} transform={`rotate(-6 ${P(-0.5, -0.42, z)[0]} ${P(0, -0.47, z)[1]})`} />
						<rect x={P(0.4, -0.5, z)[0]} y={P(0, -0.6, z)[1]} width={9} height={20} rx={3} fill="#b8dcf2" stroke={OL} strokeWidth={2} />
					</g>
				);
			})()}
			<Obj P={P} k={k} X={-3.4} Y={0.9} z={zF - 0.6}>
				<rect x={-26} y={-50} width={52} height={50} fill="#c98f6a" stroke={OL} strokeWidth={8} />
				<ellipse cx={0} cy={-110} rx={50} ry={70} fill="#8fbf8a" stroke={OL} strokeWidth={8} />
				<path d="M 0 -50 L 0 -150 M 0 -100 L -30 -140 M 0 -90 L 30 -130" stroke="#5f8f5a" strokeWidth={8} />
			</Obj>
			<Obj P={P} k={k} X={3.5} Y={0.9} z={zF - 0.6}>
				<rect x={-30} y={-110} width={60} height={110} rx={6} fill="#3a3440" stroke={OL} strokeWidth={8} />
				<circle cx={0} cy={-75} r={14} fill="#6a6474" stroke={OL} strokeWidth={5} />
				<circle cx={0} cy={-32} r={20} fill="#6a6474" stroke={OL} strokeWidth={5} />
			</Obj>
			{/* rows of desks, far to near, with an aisle in the middle */}
			{[4, 3, 2, 1, 0].map((i) => {
				const {z, y} = row(i);
				const zb = z + 0.55;
				return (
					<g key={i}>
						{/* step / floor of this row */}
						<Q p={[P(-X0, y + 0.9, z - 0.7), P(X0, y + 0.9, z - 0.7), P(X0, y + 0.9, z + 0.85), P(-X0, y + 0.9, z + 0.85)]} fill={i % 2 ? '#e6cfb2' : '#e0c6a6'} sw={3} />
						<Q p={[P(-X0, y + 0.9, z + 0.85), P(X0, y + 0.9, z + 0.85), P(X0, y + 1.45, z + 0.85), P(-X0, y + 1.45, z + 0.85)]} fill="#c9a882" sw={3} />
						{[-1, 1].map((sd) => {
							const x0 = sd < 0 ? -X0 + 0.25 : 0.65, x1 = sd < 0 ? -0.65 : X0 - 0.25;
							const n = 3;
							return (
								<g key={sd}>
									{/* desk top + front panel with grain */}
									<Q p={[P(x0, y, z), P(x1, y, z), P(x1, y, zb), P(x0, y, zb)]} fill="#dcae7c" sw={Math.max(2, 7 / z)} />
									<Q p={[P(x0, y, z), P(x1, y, z), P(x1, y + 0.75, z), P(x0, y + 0.75, z)]} fill={deskCol[i]} sw={Math.max(2, 7 / z)} />
									{[0.25, 0.5].map((f) => <Ln key={f} a={P(x0 + 0.1, y + f, z)} b={P(x1 - 0.1, y + f + 0.02, z)} c="#a87a56" w={Math.max(1, 4 / z)} op={0.6} />)}
									{/* things on the desk */}
									{Array.from({length: n}).map((_, kk) => {
										if ((i + kk + (sd > 0 ? 1 : 0)) % 2) return null;
										const xc = x0 + (kk + 0.5) * (x1 - x0) / n;
										const it = (i + kk) % 4;
										return it === 0 ? (
											<Q key={kk} p={[P(xc - 0.3, y, z + 0.12), P(xc + 0.25, y, z + 0.1), P(xc + 0.28, y, z + 0.42), P(xc - 0.27, y, z + 0.44)]} fill={items[(i + kk) % 4]} sw={Math.max(1.5, 4 / z)} />
										) : it === 1 ? (
											<Obj key={kk} P={P} k={k} X={xc} Y={y} z={z + 0.25}>
												<rect x={-12} y={-34} width={24} height={34} rx={5} fill="#fffaf2" stroke={OL} strokeWidth={6} />
												<path d="M 12 -26 q 14 0 12 12 q -2 8 -12 6" stroke={OL} strokeWidth={5} fill="none" />
											</Obj>
										) : it === 2 ? (
											<Obj key={kk} P={P} k={k} X={xc} Y={y} z={z + 0.3}>
												<rect x={-40} y={-56} width={80} height={56} rx={16} fill={items[(kk + 1) % 4]} stroke={OL} strokeWidth={6} />
												<rect x={-26} y={-30} width={52} height={24} rx={8} fill="#fff" opacity={0.5} />
											</Obj>
										) : (
											<Q key={kk} p={[P(xc - 0.35, y, z + 0.15), P(xc - 0.15, y, z + 0.12), P(xc - 0.12, y, z + 0.18), P(xc - 0.32, y, z + 0.21)]} fill="#f2c230" sw={Math.max(1, 3 / z)} />
										);
									})}
									{/* seat backs behind the desk */}
									{Array.from({length: n}).map((_, kk) => {
										const xc = x0 + (kk + 0.5) * (x1 - x0) / n;
										return <Q key={`c${kk}`} p={[P(xc - 0.32, y - 0.35, zb + 0.35), P(xc + 0.32, y - 0.35, zb + 0.35), P(xc + 0.3, y + 0.25, zb + 0.35), P(xc - 0.3, y + 0.25, zb + 0.35)]} fill="#a87a56" sw={Math.max(1.5, 5 / z)} />;
									})}
								</g>
							);
						})}
						{/* aisle step light */}
						<Q p={[P(-0.5, y + 0.9, z + 0.8), P(0.5, y + 0.9, z + 0.8), P(0.5, y + 0.95, z + 0.8), P(-0.5, y + 0.95, z + 0.8)]} fill="#ffe8a0" sw={2} />
					</g>
				);
			})}
			<radialGradient id="avig" cx="50%" cy="40%" r="80%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#3a2010" stopOpacity={0.22} /></radialGradient>
			<rect width={W} height={Hh} fill="url(#avig)" />
		</svg>
	);
};

/* ---------------- 4. Dorm room, night ---------------- */
export const RoomSet: React.FC<{night?: boolean}> = ({night = true}) => {
	const dim = night ? 1 : 0;
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			{/* wall: wallpaper with small dots, a wooden rail */}
			<rect width={W} height={1260} fill="#d9d4ee" />
			{Array.from({length: 11}).map((_, r) => Array.from({length: 12}).map((__, c) => <circle key={`${r}${c}`} cx={40 + c * 92 + (r % 2) * 46} cy={60 + r * 100} r={6} fill="#c8c2e4" />))}
			<rect x={0} y={1150} width={W} height={110} fill="#c4bce0" />
			<rect x={0} y={1140} width={W} height={18} fill="#b8946e" stroke={OL} strokeWidth={4} />
			{/* window with night city, string lights, curtains, sill with a plant */}
			<rect x={330} y={210} width={420} height={470} rx={10} fill={night ? '#2d3a6a' : '#a9d0ec'} stroke={OL} strokeWidth={LW + 2} />
			{night && <circle cx={655} cy={310} r={42} fill="#fff2c4" stroke={OL} strokeWidth={4} />}
			{night && <circle cx={672} cy={298} r={34} fill="#2d3a6a" />}
			{night && [[390, 290], [470, 250], [560, 340], [710, 420], [420, 400]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 9} L ${x + 3} ${y - 3} L ${x + 9} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 9} L ${x - 3} ${y + 3} L ${x - 9} ${y} L ${x - 3} ${y - 3} Z`} fill="#fff2c4" />)}
			{[[338, 540, 90, 140], [436, 500, 72, 180], [516, 560, 104, 120], [626, 520, 116, 160]].map(([x, y, w, h], i) => (
				<g key={i}>
					<rect x={x} y={y} width={w} height={h} fill="#1f2850" stroke="#161c3a" strokeWidth={3} />
					{Array.from({length: 6}).map((_, kk) => <rect key={kk} x={x + 12 + (kk % 2) * 34} y={y + 16 + Math.floor(kk / 2) * 36} width={16} height={18} fill="#ffd27a" opacity={(i + kk) % 3 ? 0.9 : 0.15} />)}
				</g>
			))}
			<line x1={540} y1={210} x2={540} y2={680} stroke={OL} strokeWidth={LW} />
			<line x1={330} y1={440} x2={750} y2={440} stroke={OL} strokeWidth={LW} />
			<rect x={300} y={676} width={480} height={30} rx={6} fill="#f4ece0" stroke={OL} strokeWidth={LW} />
			<path d="M 300 236 Q 380 290 460 240 Q 540 300 620 240 Q 700 290 780 236" stroke="#5a4a3a" strokeWidth={3} fill="none" />
			{[320, 360, 400, 440, 480, 520, 560, 600, 640, 680, 720, 760].map((x, i) => {
				const y = 236 + Math.sin((x - 300) / 480 * Math.PI * 3) * 22 + 22;
				return <circle key={x} cx={x} cy={y} r={9} fill={['#ffd27a', '#f6a8c0', '#a8e0f6'][i % 3]} stroke={OL} strokeWidth={2} />;
			})}
			<rect x={270} y={180} width={540} height={24} rx={12} fill="#a87a56" stroke={OL} strokeWidth={LW} />
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<path d={sd < 0 ? 'M 280 200 L 380 200 Q 360 450 400 720 L 290 720 Q 270 450 280 200 Z' : 'M 800 200 L 700 200 Q 720 450 680 720 L 790 720 Q 810 450 800 200 Z'} fill="#f2b8c8" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					{[0.3, 0.6].map((f) => <path key={f} d={sd < 0 ? `M ${290 + f * 90} 210 Q ${280 + f * 90} 460 ${300 + f * 90} 710` : `M ${790 - f * 90} 210 Q ${800 - f * 90} 460 ${780 - f * 90} 710`} stroke="#e094aa" strokeWidth={5} fill="none" />)}
					<rect x={sd < 0 ? 300 : 700} y={470} width={80} height={22} rx={10} fill="#e094aa" stroke={OL} strokeWidth={4} />
				</g>
			))}
			<g transform="translate(700 676)">
				<rect x={-26} y={-44} width={52} height={44} rx={6} fill="#f2c8a0" stroke={OL} strokeWidth={4} />
				<path d="M 0 -44 Q -30 -90 -40 -70 M 0 -44 Q 0 -100 14 -96 M 0 -44 Q 30 -84 40 -66" stroke="#5f8f5a" strokeWidth={8} fill="none" strokeLinecap="round" />
			</g>
			{/* posters, photos on a string, shelf with books, a clock, a mirror */}
			<g transform="rotate(-4 150 330)">
				<rect x={70} y={210} width={170} height={240} rx={6} fill="#fff6d8" stroke={OL} strokeWidth={LW} />
				<circle cx={155} cy={300} r={48} fill="#f6c6d8" stroke={OL} strokeWidth={4} />
				<rect x={95} y={370} width={120} height={14} rx={4} fill="#e86a7a" />
				<rect x={110} y={396} width={90} height={10} rx={4} fill="#c8a0b0" />
			</g>
			<path d="M 40 560 Q 150 600 260 560" stroke="#5a4a3a" strokeWidth={3} fill="none" />
			{[70, 130, 190].map((x, i) => (
				<g key={x} transform={`rotate(${[-6, 4, -3][i]} ${x + 24} 580)`}>
					<rect x={x} y={570 + (i === 1 ? 12 : 0)} width={48} height={58} fill="#fffaf2" stroke={OL} strokeWidth={3} />
					<rect x={x + 6} y={576 + (i === 1 ? 12 : 0)} width={36} height={36} fill={['#c9e2f4', '#f6c6d8', '#d8f0c8'][i]} />
					<rect x={x + 18} y={564 + (i === 1 ? 12 : 0)} width={12} height={14} fill="#c8a060" stroke={OL} strokeWidth={2} />
				</g>
			))}
			<rect x={840} y={250} width={180} height={140} rx={6} fill="#c9e2f4" stroke={OL} strokeWidth={LW} transform="rotate(5 930 320)" />
			<path d="M 870 350 L 920 290 L 960 330 L 990 300 L 1000 350 Z" fill="#8fb4cf" transform="rotate(5 930 320)" />
			<circle cx={950} cy={470} r={44} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
			<path d="M 950 470 l 0 -26 M 950 470 l 18 10" stroke={OL} strokeWidth={5} strokeLinecap="round" />
			<rect x={830} y={600} width={220} height={20} fill="#b98a62" stroke={OL} strokeWidth={5} />
			{[['#e89a9a', 34, 92], ['#9ac0e8', 28, 80], ['#f2d36a', 40, 96], ['#a8c89c', 30, 74], ['#c9b6ea', 26, 88]].map(([c, w, h], i, arr) => {
				const x = 846 + arr.slice(0, i).reduce((a, b) => a + (b[1] as number) + 4, 0);
				return <rect key={i} x={x} y={600 - (h as number)} width={w as number} height={h as number} fill={c as string} stroke={OL} strokeWidth={4} />;
			})}
			<rect x={1010} y={530} width={26} height={70} rx={4} fill="#e8a8b8" stroke={OL} strokeWidth={4} transform="rotate(14 1023 600)" />
			{/* wardrobe on the left */}
			<rect x={-20} y={640} width={250} height={620} rx={8} fill="#c99a6c" stroke={OL} strokeWidth={LW} />
			<line x1={105} y1={650} x2={105} y2={1250} stroke={OL} strokeWidth={5} />
			<circle cx={90} cy={950} r={10} fill="#f2d36a" stroke={OL} strokeWidth={3} />
			<circle cx={120} cy={950} r={10} fill="#f2d36a" stroke={OL} strokeWidth={3} />
			<rect x={130} y={700} width={80} height={100} rx={4} fill="#fffaf2" stroke={OL} strokeWidth={4} />
			<path d="M 150 740 q 20 -20 40 0 q -20 30 -40 0" fill="#f08aa8" />
			{/* hoodie hanging on a hook */}
			<path d="M 260 760 l 0 30" stroke={OL} strokeWidth={6} />
			<path d="M 230 800 Q 260 780 290 800 L 300 940 L 220 940 Z" fill="#a9c6ea" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 250 800 l 0 50 M 270 800 l 0 50" stroke="#f6e4c4" strokeWidth={5} />
			{/* floor: planks, rug, slippers, a dropped book, a charger cable */}
			<rect x={0} y={1260} width={W} height={660} fill="#c9a27e" stroke={OL} strokeWidth={LW} />
			{[1340, 1440, 1570, 1730].map((y) => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#b48a66" strokeWidth={5} />)}
			{[[200, 1260, 1340], [620, 1340, 1440], [380, 1440, 1570], [820, 1570, 1730], [140, 1730, 1920]].map(([x, a, b], i) => <line key={i} x1={x} y1={a} x2={x} y2={b} stroke="#b48a66" strokeWidth={5} />)}
			<ellipse cx={540} cy={1580} rx={340} ry={96} fill="#f2c8d4" stroke={OL} strokeWidth={LW} />
			<ellipse cx={540} cy={1580} rx={260} ry={66} fill="none" stroke="#e4a8ba" strokeWidth={10} />
			<ellipse cx={540} cy={1580} rx={170} ry={40} fill="none" stroke="#e4a8ba" strokeWidth={8} />
			{[480, 560].map((x, i) => (
				<g key={x} transform={`translate(${x} 1660) rotate(${i ? 10 : -8})`}>
					<ellipse cx={0} cy={0} rx={50} ry={22} fill="#f6b8cc" stroke={OL} strokeWidth={5} />
					<path d="M -30 -6 Q 0 -30 30 -6" fill="#fffaf2" stroke={OL} strokeWidth={4} />
				</g>
			))}
			<g transform="translate(820 1500) rotate(-14)">
				<rect x={-70} y={-12} width={140} height={24} rx={4} fill="#9ac0e8" stroke={OL} strokeWidth={4} />
				<rect x={-70} y={-24} width={140} height={14} rx={4} fill="#fffaf2" stroke={OL} strokeWidth={3} />
			</g>
			<path d="M 760 1160 C 760 1300 640 1260 660 1380 S 760 1420 740 1460" stroke="#f4f1ea" strokeWidth={7} fill="none" />
			{/* desk with lamp, laptop, mug, books, and a chair */}
			<rect x={330} y={900} width={420} height={36} rx={6} fill="#d9a873" stroke={OL} strokeWidth={LW} />
			<rect x={350} y={936} width={30} height={330} fill="#c08e60" stroke={OL} strokeWidth={5} />
			<rect x={700} y={936} width={30} height={330} fill="#c08e60" stroke={OL} strokeWidth={5} />
			<rect x={600} y={936} width={110} height={120} fill="#c99a6c" stroke={OL} strokeWidth={5} />
			<line x1={600} y1={996} x2={710} y2={996} stroke={OL} strokeWidth={4} />
			<circle cx={655} cy={966} r={6} fill="#f2d36a" stroke={OL} strokeWidth={2} />
			<circle cx={655} cy={1026} r={6} fill="#f2d36a" stroke={OL} strokeWidth={2} />
			<path d="M 690 900 L 706 770 L 668 748" stroke={OL} strokeWidth={8} fill="none" strokeLinejoin="round" />
			<path d="M 628 770 L 708 736 L 698 798 Z" fill="#f2c230" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 640 790 L 560 900 L 720 900 L 690 800 Z" fill="#fff6c8" opacity={night ? 0.55 : 0.2} />
			<rect x={420} y={850} width={150} height={10} rx={3} fill="#b8b0c8" stroke={OL} strokeWidth={4} />
			<path d="M 430 850 L 445 780 L 560 780 L 556 850 Z" fill="#e8e4ee" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 452 790 L 548 790 L 545 842 L 440 842 Z" fill="#a9c6ea" />
			<rect x={372} y={854} width={34} height={46} rx={6} fill="#fffaf2" stroke={OL} strokeWidth={4} />
			<path d="M 406 864 q 16 0 14 14 q -2 10 -14 8" stroke={OL} strokeWidth={4} fill="none" />
			<path d="M 380 844 q -6 -16 4 -26 M 394 844 q -6 -16 4 -26" stroke="#c8c0d0" strokeWidth={4} fill="none" />
			<path d="M 470 1060 Q 470 1000 540 1000 Q 610 1000 610 1060 Z" fill="#e8a8b8" stroke={OL} strokeWidth={LW} />
			<rect x={460} y={1060} width={160} height={30} rx={10} fill="#f2b8c8" stroke={OL} strokeWidth={LW} />
			<line x1={540} y1={1090} x2={540} y2={1220} stroke={OL} strokeWidth={8} />
			<path d="M 480 1230 L 540 1210 L 600 1230" stroke={OL} strokeWidth={8} fill="none" />
			{/* two beds fully in frame, each with a nightstand */}
			{[-1, 1].map((sd) => {
				const x0 = sd < 0 ? 40 : 640;
				const quilt = sd < 0 ? '#c9b6ea' : '#a9c6ea';
				return (
					<g key={sd}>
						<rect x={x0} y={1150} width={400} height={170} rx={14} fill="#a87a56" stroke={OL} strokeWidth={LW} />
						<rect x={sd < 0 ? x0 : x0 + 370} y={1040} width={30} height={290} rx={8} fill="#b98a62" stroke={OL} strokeWidth={5} />
						<rect x={x0 + 10} y={1100} width={380} height={110} rx={34} fill={quilt} stroke={OL} strokeWidth={LW} />
						{[0, 1, 2].map((kk) => <path key={kk} d={`M ${x0 + 60 + kk * 110} 1140 q 30 22 60 0`} stroke={OL} strokeWidth={4} fill="none" opacity={0.35} />)}
						{sd < 0 && [0, 1, 2, 3].map((kk) => <path key={kk} d={HEART_D} transform={`translate(${x0 + 90 + kk * 80} ${1170}) scale(0.9)`} fill="#f6c6d8" />)}
						{sd > 0 && [0, 1, 2, 3].map((kk) => <path key={kk} d={STAR_D} transform={`translate(${x0 + 70 + kk * 80} ${1170}) scale(0.7)`} fill="#fff6c8" />)}
						<rect x={sd < 0 ? x0 + 40 : x0 + 230} y={1060} width={130} height={66} rx={30} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
						<path d={`M ${sd < 0 ? x0 + 70 : x0 + 260} 1090 q 30 10 70 0`} stroke="#e0d8cc" strokeWidth={5} fill="none" />
						{sd > 0 && <g transform={`translate(${x0 + 120} 1080) rotate(-10)`}><rect x={-40} y={-30} width={80} height={60} rx={20} fill="#f6e4c4" stroke={OL} strokeWidth={5} /><circle cx={-18} cy={-28} r={14} fill="#f6e4c4" stroke={OL} strokeWidth={4} /><circle cx={18} cy={-28} r={14} fill="#f6e4c4" stroke={OL} strokeWidth={4} /><circle cx={-10} cy={-4} r={4} fill={OL} /><circle cx={10} cy={-4} r={4} fill={OL} /></g>}
					</g>
				);
			})}
			<rect x={455} y={1150} width={170} height={150} rx={8} fill="#c99a6c" stroke={OL} strokeWidth={LW} />
			<line x1={455} y1={1220} x2={625} y2={1220} stroke={OL} strokeWidth={4} />
			<circle cx={540} cy={1188} r={7} fill="#f2d36a" stroke={OL} strokeWidth={2} />
			<circle cx={540} cy={1258} r={7} fill="#f2d36a" stroke={OL} strokeWidth={2} />
			<rect x={470} y={1120} width={52} height={30} rx={6} fill="#3a3440" stroke={OL} strokeWidth={4} />
			<text x={496} y={1143} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={20} fill="#ff8a6a">03:00</text>
			<rect x={560} y={1134} width={40} height={16} rx={4} fill="#c9e2f4" stroke={OL} strokeWidth={3} />
			{night && <rect width={W} height={Hh} fill="#1a1440" opacity={0.22 * dim} />}
		</svg>
	);
};
const HEART_D = 'M 0 10 C -26 -10 -22 -30 -10 -30 C -4 -30 0 -24 0 -20 C 0 -24 4 -30 10 -30 C 22 -30 26 -10 0 10 Z';
const STAR_D = 'M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 23 L 0 12 L -17 23 L -11 4 L -26 -8 L -7 -8 Z';

/* ---------------- 5. Props ---------------- */
const Phone: React.FC<{batt?: number}> = ({batt = 3}) => (
	<g>
		<rect x={-70} y={-140} width={140} height={280} rx={24} fill="#3a3440" stroke={OL} strokeWidth={LW} />
		<rect x={-58} y={-120} width={116} height={240} rx={14} fill="#c9e2f4" />
		<rect x={-20} y={-132} width={40} height={8} rx={4} fill="#1e1a22" />
		<rect x={-30} y={-40} width={60} height={30} rx={5} fill="none" stroke={OL} strokeWidth={5} />
		<rect x={30} y={-32} width={6} height={14} fill={OL} />
		<rect x={-26} y={-36} width={Math.max(4, 52 * batt / 100)} height={22} fill="#e85a4a" />
		<text x={0} y={30} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={40} fill="#e85a4a">{batt}%</text>
	</g>
);
const Notebook: React.FC = () => (
	<g>
		<rect x={-130} y={-100} width={260} height={200} rx={8} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
		<line x1={0} y1={-100} x2={0} y2={100} stroke={OL} strokeWidth={5} />
		{[-60, -30, 0, 30, 60].map((y) => <line key={y} x1={-120} y1={y} x2={120} y2={y} stroke="#9ac0e8" strokeWidth={3} />)}
		{/* tiny doodles of a girl's face on the margins */}
		{[[-80, -50], [70, 20], [-60, 50]].map(([x, y], i) => (
			<g key={i} transform={`translate(${x} ${y})`}>
				<circle r={20} fill="none" stroke={OL} strokeWidth={3} />
				<path d="M -20 -4 Q -22 -26 0 -26 Q 22 -26 20 -4 M -22 -6 L -24 20 M 22 -6 L 24 20" fill="none" stroke="#74589a" strokeWidth={4} />
				<path d="M -7 2 l 0 2 M 7 2 l 0 2 M -5 10 q 5 4 10 0" stroke={OL} strokeWidth={3} fill="none" />
			</g>
		))}
		<path d="M 30 -70 C 40 -84 56 -70 46 -60 L 38 -52 L 30 -60 C 20 -70 36 -84 30 -70" fill="#f08aa8" />
	</g>
);
const Marker: React.FC = () => (
	<g transform="rotate(-30)">
		<rect x={-120} y={-22} width={190} height={44} rx={12} fill="#7fd0a8" stroke={OL} strokeWidth={LW} />
		<rect x={50} y={-24} width={60} height={48} rx={10} fill="#4aa880" stroke={OL} strokeWidth={LW} />
		<path d="M -120 -14 L -150 -6 L -150 6 L -120 14 Z" fill="#4aa880" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<path d="M -100 -8 L 30 -8" stroke="#fff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
		<circle cx={-168} cy={0} r={14} fill="#bfffd8" opacity={0.6} />
	</g>
);
const Backpack: React.FC = () => (
	<g>
		<path d="M -40 -150 Q 0 -190 40 -150" stroke={OL} strokeWidth={14} fill="none" />
		<rect x={-110} y={-150} width={220} height={260} rx={50} fill="#9ac0e8" stroke={OL} strokeWidth={LW} />
		<rect x={-80} y={-10} width={160} height={100} rx={24} fill="#7fa8dc" stroke={OL} strokeWidth={LW} />
		<path d="M -80 20 L 80 20" stroke={OL} strokeWidth={4} />
		<rect x={-10} y={8} width={20} height={26} rx={4} fill="#f2c230" stroke={OL} strokeWidth={3} />
		<circle cx={60} cy={-90} r={22} fill="#f6c6d8" stroke={OL} strokeWidth={4} />
		<path d="M 52 -90 l 8 8 l 12 -14" stroke={OL} strokeWidth={4} fill="none" />
	</g>
);
const Cup: React.FC = () => (
	<g>
		<path d="M -30 -110 q -20 -30 0 -50 M 10 -110 q -20 -30 0 -50" stroke="#c8c0d0" strokeWidth={6} fill="none" strokeLinecap="round" />
		<path d="M -70 -90 L 70 -90 L 56 70 Q 0 86 -56 70 Z" fill="#fffaf2" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<path d="M 66 -50 Q 120 -50 112 0 Q 106 40 60 30" stroke={OL} strokeWidth={LW + 10} fill="none" />
		<path d="M 66 -50 Q 120 -50 112 0 Q 106 40 60 30" stroke="#fffaf2" strokeWidth={10} fill="none" />
		<path d="M -18 -10 C -18 -30 6 -30 0 -14 C -6 -30 18 -30 18 -10 L 0 10 Z" fill="#f08aa8" />
	</g>
);
const Books: React.FC = () => (
	<g>
		{[['#e89a9a', 0, 220], ['#f2d36a', -40, 200], ['#a8c89c', -80, 230], ['#c9b6ea', -120, 190]].map(([c, y, w], i) => (
			<g key={i} transform={`translate(${(i % 2) * 14} ${y})`}>
				<rect x={-(w as number) / 2} y={0} width={w as number} height={40} rx={6} fill={c as string} stroke={OL} strokeWidth={LW} />
				<rect x={-(w as number) / 2 + 10} y={8} width={(w as number) - 20} height={6} fill="#fffaf2" opacity={0.7} />
			</g>
		))}
	</g>
);
const Folder: React.FC = () => (
	<g transform="rotate(8)">
		<rect x={-120} y={-150} width={240} height={300} rx={10} fill="#e85a6a" stroke={OL} strokeWidth={LW} />
		<rect x={-100} y={-170} width={200} height={300} rx={6} fill="#fffaf2" stroke={OL} strokeWidth={5} transform="rotate(-6)" />
		<rect x={-120} y={-150} width={240} height={300} rx={10} fill="#e85a6a" stroke={OL} strokeWidth={LW} opacity={0.0} />
		<rect x={-90} y={-60} width={180} height={50} rx={6} fill="#fffaf2" stroke={OL} strokeWidth={4} />
		<text x={0} y={-24} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={34} fill={OL}>ДЕБАТЫ</text>
	</g>
);
const Keys: React.FC = () => (
	<g>
		<circle r={40} fill="none" stroke="#c8b070" strokeWidth={12} />
		<circle r={40} fill="none" stroke={OL} strokeWidth={3} />
		<g transform="rotate(40) translate(0 40)">
			<rect x={-12} y={0} width={24} height={120} rx={6} fill="#e0c878" stroke={OL} strokeWidth={4} />
			<path d="M 12 70 l 16 0 l 0 12 l -16 0 M 12 96 l 22 0 l 0 12 l -22 0" fill="#e0c878" stroke={OL} strokeWidth={3} />
		</g>
		<path d="M -30 30 C -60 40 -70 80 -40 90 C -10 96 -10 60 -30 30" fill="#f2b8c8" stroke={OL} strokeWidth={4} />
	</g>
);

export const PropsSet: React.FC = () => {
	const items: [string, React.ReactNode][] = [
		['телефон, 3%', <Phone key="p" />], ['тетрадь по алгебре', <Notebook key="n" />], ['светящийся маркер', <Marker key="m" />],
		['рюкзак', <Backpack key="b" />], ['кружка', <Cup key="c" />], ['учебники', <Books key="k" />],
		['папка «Дебаты»', <Folder key="f" />], ['ключи от квартиры', <Keys key="y" />],
	];
	return (
		<svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`}>
			<rect width={W} height={Hh} fill="#f6ecf2" />
			{items.map(([label, node], i) => {
				const cx = 280 + (i % 2) * 520, cy = 260 + Math.floor(i / 2) * 440;
				return (
					<g key={i}>
						<circle cx={cx} cy={cy} r={190} fill="#fff" opacity={0.6} />
						<g transform={`translate(${cx} ${cy})`}>{node}</g>
						<text x={cx} y={cy + 230} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={40} fill="#4a3a40">{label}</text>
					</g>
				);
			})}
		</svg>
	);
};

export const AnimeSetsSheet: React.FC<{which: string}> = ({which}) => (
	<AbsoluteFill style={{background: '#fff'}}>
		{which === 'elevator' && <ElevatorSet />}
		{which === 'elevatorDark' && <ElevatorSet light={0.15} floor="5" />}
		{which === 'corridor' && <CorridorSet />}
		{which === 'auditorium' && <AuditoriumSet />}
		{which === 'room' && <RoomSet />}
		{which === 'props' && <PropsSet />}
	</AbsoluteFill>
);
