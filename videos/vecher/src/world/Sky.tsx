import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, LINE_W, rnd} from '../theme';
import {Layer, Svg, W, H} from './camera';

// Дальний план: градиент неба, звёзды, крупная луна со свечением.
export const Sky: React.FC<{moonX?: number; moonY?: number}> = ({moonX = 800, moonY = 500}) => {
	const f = useCurrentFrame();
	return (
		<>
			<Layer depth={0}>
				<Svg>
					<defs>
						<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor={C.night0} />
							<stop offset="0.55" stopColor={C.night1} />
							<stop offset="1" stopColor={C.night2} />
						</linearGradient>
					</defs>
					<rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#sky)" />
					{Array.from({length: 140}).map((_, i) => {
						const x = rnd(i) * (W + 400) - 200;
						const y = rnd(i + 500) * 1150 - 200;
						const r = 0.8 + rnd(i + 900) * 2.2;
						const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(f / (18 + rnd(i + 3) * 30) + i));
						return <circle key={i} cx={x} cy={y} r={r} fill={C.moon} opacity={tw * (0.35 + rnd(i + 7) * 0.6)} />;
					})}
				</Svg>
			</Layer>
			<Layer depth={0.08}>
				<Moon x={moonX} y={moonY} />
			</Layer>
		</>
	);
};

export const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 135}) => {
	const f = useCurrentFrame();
	const pulse = 1 + 0.02 * Math.sin(f / 40);
	return (
		<Svg>
			<defs>
				<radialGradient id="moonGlow">
					<stop offset="0" stopColor={C.moonWarm} stopOpacity={0.55} />
					<stop offset="0.35" stopColor={C.moonWarm} stopOpacity={0.18} />
					<stop offset="1" stopColor={C.moonWarm} stopOpacity={0} />
				</radialGradient>
				<clipPath id="moonClip">
					<circle cx={x} cy={y} r={r} />
				</clipPath>
			</defs>
			<circle cx={x} cy={y} r={r * 3.6 * pulse} fill="url(#moonGlow)" />
			<circle cx={x} cy={y} r={r} fill={C.moon} />
			<g clipPath="url(#moonClip)">
				{/* мягкая тень второй ступени */}
				<circle cx={x + r * 0.45} cy={y + r * 0.3} r={r * 0.95} fill="#ECE5CF" />
				<circle cx={x - r * 0.35} cy={y - r * 0.2} r={r * 0.18} fill="#EAE2CB" />
				<circle cx={x + r * 0.25} cy={y + r * 0.42} r={r * 0.12} fill="#E2D9BF" />
				<circle cx={x - r * 0.05} cy={y + r * 0.1} r={r * 0.08} fill="#E2D9BF" />
			</g>
			<circle cx={x} cy={y} r={r} fill="none" stroke={C.line} strokeOpacity={0.35} strokeWidth={LINE_W * 0.6} />
		</Svg>
	);
};
