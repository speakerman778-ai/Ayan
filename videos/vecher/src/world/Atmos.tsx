import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, rnd} from '../theme';
import {Layer, Svg, W, H} from './camera';

// Медленный мягкий снег разного размера; крупные хлопья ближе, размыты и светятся (боке).
export const Snow: React.FC<{count?: number; depth: number; minR: number; maxR: number; seed: number; blur?: number; speed?: number; opacity?: number}> = ({
	count = 60, depth, minR, maxR, seed, blur = 0, speed = 1, opacity = 0.9,
}) => {
	const f = useCurrentFrame();
	return (
		<Layer depth={depth}>
			<Svg style={blur ? {filter: `blur(${blur}px)`} : undefined}>
				<defs>
					<radialGradient id={'sg' + seed}>
						<stop offset="0" stopColor={C.moon} stopOpacity={1} />
						<stop offset="0.45" stopColor={C.moon} stopOpacity={0.6} />
						<stop offset="1" stopColor={C.moon} stopOpacity={0} />
					</radialGradient>
				</defs>
				{Array.from({length: count}).map((_, i) => {
					const r = minR + rnd(seed + i) * (maxR - minR);
					const v = (0.6 + rnd(seed + i * 3) * 0.8) * speed * (0.6 + r / maxR);
					const span = H + 400;
					const y = ((rnd(seed + i * 7) * span + f * v * 1.6) % span) - 200;
					const x = rnd(seed + i * 11) * (W + 300) - 150 + Math.sin(f / (40 + rnd(i) * 40) + i) * 26;
					const op = opacity * (0.35 + rnd(seed + i * 13) * 0.65);
					return <circle key={i} cx={x} cy={y} r={r * 2.2} fill={`url(#sg${seed})`} opacity={op} />;
				})}
			</Svg>
		</Layer>
	);
};

export const Atmosphere: React.FC = () => (
	<>
		<Snow depth={0.3} count={70} minR={1.5} maxR={3.5} seed={100} speed={0.6} opacity={0.7} />
		<Snow depth={1} count={45} minR={3} maxR={7} seed={300} speed={0.9} />
	</>
);

export const FrontSnow: React.FC = () => <Snow depth={1.5} count={10} minR={12} maxR={24} seed={700} blur={5} speed={1.3} opacity={0.5} />;

// Дымка и виньетка по краям — камерность.
export const Vignette: React.FC = () => (
	<Svg>
		<defs>
			<radialGradient id="vig" cx="0.5" cy="0.48" r="0.75">
				<stop offset="0.55" stopColor={C.night0} stopOpacity={0} />
				<stop offset="1" stopColor={C.night0} stopOpacity={0.72} />
			</radialGradient>
			<linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={C.night0} stopOpacity={0.35} />
				<stop offset="0.18" stopColor={C.night0} stopOpacity={0} />
				<stop offset="0.75" stopColor={C.night0} stopOpacity={0} />
				<stop offset="1" stopColor={C.night0} stopOpacity={0.55} />
			</linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#vig)" />
		<rect width={W} height={H} fill="url(#fog)" />
	</Svg>
);
