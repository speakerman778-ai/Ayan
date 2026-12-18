import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {C, LINE_W, rnd} from '../theme';
import {Layer, Svg, W} from './camera';

type B = {x: number; w: number; h: number; roof: 'flat' | 'pitch' | 'spire' | 'dome'; seed: number};

const makeRow = (seed: number, baseH: number, varH: number, minW: number, varW: number) => {
	const out: B[] = [];
	let x = -420;
	let i = 0;
	while (x < W + 420) {
		const w = minW + rnd(seed + i * 3) * varW;
		const h = baseH + rnd(seed + i * 7) * varH;
		const r = rnd(seed + i * 11);
		out.push({x, w, h, roof: r < 0.5 ? 'flat' : r < 0.78 ? 'pitch' : r < 0.9 ? 'spire' : 'dome', seed: seed + i * 13});
		x += w + 4 + rnd(seed + i * 5) * 18;
		i++;
	}
	return out;
};

// Силуэт спокойного ночного города с тёплыми точками окон.
const Row: React.FC<{seed: number; ground: number; baseH: number; varH: number; fill: string; shade: string; win: number; winSize: number; lineOp: number; glowId: string}> = ({
	seed, ground, baseH, varH, fill, shade, win, winSize, lineOp, glowId,
}) => {
	const f = useCurrentFrame();
	const row = useMemo(() => makeRow(seed, baseH, varH, 90, 120), [seed, baseH, varH]);
	return (
		<Svg>
			<defs>
				<radialGradient id={glowId}>
					<stop offset="0" stopColor={C.amber} stopOpacity={0.55} />
					<stop offset="1" stopColor={C.amber} stopOpacity={0} />
				</radialGradient>
			</defs>
			{row.map((b, i) => {
				const top = ground - b.h;
				const roof =
					b.roof === 'pitch'
						? `M${b.x - 6},${top} L${b.x + b.w / 2},${top - b.w * 0.38} L${b.x + b.w + 6},${top} Z`
						: b.roof === 'spire'
						? `M${b.x + b.w * 0.35},${top} L${b.x + b.w / 2},${top - b.w * 0.9} L${b.x + b.w * 0.65},${top} Z`
						: b.roof === 'dome'
						? `M${b.x + b.w * 0.15},${top} A${b.w * 0.35},${b.w * 0.3} 0 0 1 ${b.x + b.w * 0.85},${top} Z`
						: '';
				const cols = Math.max(2, Math.floor(b.w / (winSize * 2.6)));
				const rows = Math.max(2, Math.floor((b.h - 30) / (winSize * 2.4)));
				const gx = b.w / cols;
				const gy = (b.h - 30) / rows;
				return (
					<g key={i}>
						{roof && <path d={roof} fill={fill} stroke={C.line} strokeOpacity={lineOp} strokeWidth={LINE_W * 0.6} strokeLinejoin="round" />}
						<rect x={b.x} y={top} width={b.w} height={b.h + 400} rx={4} fill={fill} stroke={C.line} strokeOpacity={lineOp} strokeWidth={LINE_W * 0.6} />
						{/* вторая ступень заливки — мягкая тень с одной стороны */}
						<rect x={b.x + b.w * 0.68} y={top + 2} width={b.w * 0.32 - 2} height={b.h + 398} fill={shade} />
						{Array.from({length: cols * rows}).map((_, k) => {
							const cx = k % cols;
							const cy = Math.floor(k / cols);
							const s = b.seed + k * 17;
							if (rnd(s) > win) return null;
							// окна медленно зажигаются и гаснут
							const life = Math.sin(f / (90 + rnd(s + 1) * 200) + rnd(s + 2) * 6.28);
							if (life < -0.85) return null;
							const wx = b.x + cx * gx + gx / 2 - winSize / 2;
							const wy = top + 22 + cy * gy;
							const col = rnd(s + 3) < 0.18 ? C.moonWarm : C.amber;
							return (
								<g key={k}>
									<circle cx={wx + winSize / 2} cy={wy + winSize * 0.6} r={winSize * 1.8} fill={`url(#${glowId})`} opacity={0.6} />
									<rect x={wx} y={wy} width={winSize} height={winSize * 1.25} rx={winSize * 0.2} fill={col} />
								</g>
							);
						})}
					</g>
				);
			})}
		</Svg>
	);
};

export const City: React.FC<{ground?: number}> = ({ground = 1330}) => (
	<>
		<Layer depth={0.18}>
			<Row seed={11} ground={ground - 40} baseH={330} varH={300} fill="#2A3652" shade="#25304A" win={0.32} winSize={9} lineOp={0.35} glowId="gFar" />
			{/* дымка между рядами */}
			<Svg>
				<defs>
					<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={C.night2} stopOpacity={0} />
						<stop offset="1" stopColor={C.night2} stopOpacity={0.55} />
					</linearGradient>
				</defs>
				<rect x={-400} y={ground - 420} width={W + 800} height={460} fill="url(#haze)" />
			</Svg>
		</Layer>
		<Layer depth={0.36}>
			<Row seed={47} ground={ground + 10} baseH={200} varH={230} fill="#1C2640" shade="#18213A" win={0.42} winSize={13} lineOp={0.7} glowId="gNear" />
		</Layer>
	</>
);
