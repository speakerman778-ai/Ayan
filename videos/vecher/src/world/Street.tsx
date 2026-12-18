import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, LINE_W, rnd} from '../theme';
import {Layer, Svg, W} from './camera';

// Фонарь со свечением. flicker 0..1 — «подмигивание».
export const Lamp: React.FC<{x: number; ground: number; h?: number; flicker?: number; id: string}> = ({x, ground, h = 760, flicker = 0, id}) => {
	const f = useCurrentFrame();
	const top = ground - h;
	const on = 1 - flicker;
	const breathe = 1 + 0.03 * Math.sin(f / 22 + x);
	return (
		<Svg>
			<defs>
				<radialGradient id={id + 'g'}>
					<stop offset="0" stopColor={C.amber} stopOpacity={0.75} />
					<stop offset="0.3" stopColor={C.amber} stopOpacity={0.25} />
					<stop offset="1" stopColor={C.amber} stopOpacity={0} />
				</radialGradient>
				<radialGradient id={id + 'p'}>
					<stop offset="0" stopColor={C.amber} stopOpacity={0.5} />
					<stop offset="1" stopColor={C.amber} stopOpacity={0} />
				</radialGradient>
				<linearGradient id={id + 'c'} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={C.amber} stopOpacity={0.22} />
					<stop offset="1" stopColor={C.amber} stopOpacity={0.02} />
				</linearGradient>
			</defs>
			{/* световое пятно на снегу и конус */}
			<ellipse cx={x} cy={ground + 30} rx={330} ry={70} fill={`url(#${id}p)`} opacity={on} />
			<path d={`M${x - 40},${top + 70} L${x - 260},${ground + 30} L${x + 260},${ground + 30} L${x + 40},${top + 70} Z`} fill={`url(#${id}c)`} opacity={on} />
			{/* столб: база + тень */}
			<rect x={x - 13} y={top + 60} width={26} height={h - 60} rx={10} fill="#3A3350" stroke={C.line} strokeWidth={LINE_W} />
			<rect x={x + 2} y={top + 64} width={9} height={h - 68} fill="#2F2943" />
			<path d={`M${x - 34},${ground} Q${x - 30},${ground - 60} ${x - 15},${ground - 70} L${x + 15},${ground - 70} Q${x + 30},${ground - 60} ${x + 34},${ground} Z`} fill="#3A3350" stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round" />
			<rect x={x - 22} y={top + 300} width={44} height={14} rx={7} fill="#3A3350" stroke={C.line} strokeWidth={LINE_W * 0.8} />
			{/* плафон */}
			<path d={`M${x - 48},${top + 62} L${x - 36},${top - 10} L${x + 36},${top - 10} L${x + 48},${top + 62} Z`} fill={on > 0.5 ? C.moonWarm : '#8A8299'} stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round" />
			<path d={`M${x - 58},${top - 8} Q${x},${top - 60} ${x + 58},${top - 8} Z`} fill="#3A3350" stroke={C.line} strokeWidth={LINE_W} strokeLinejoin="round" />
			<path d={`M${x - 40},${top - 22} Q${x - 10},${top - 52} ${x + 30},${top - 40} Q${x + 10},${top - 30} ${x - 40},${top - 22} Z`} fill={C.snow} stroke={C.line} strokeWidth={LINE_W * 0.7} />
			<rect x={x - 54} y={top + 58} width={108} height={12} rx={6} fill="#3A3350" stroke={C.line} strokeWidth={LINE_W * 0.8} />
			<circle cx={x} cy={top + 26} r={210 * breathe} fill={`url(#${id}g)`} opacity={on} />
		</Svg>
	);
};

const Bench: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g strokeLinejoin="round" strokeWidth={LINE_W} stroke={C.line}>
		<rect x={x + 18} y={y - 70} width={14} height={70} fill="#3A3350" />
		<rect x={x + 218} y={y - 70} width={14} height={70} fill="#3A3350" />
		<rect x={x} y={y - 84} width={250} height={20} rx={6} fill={C.wood} />
		<rect x={x} y={y - 74} width={250} height={10} fill={C.woodShade} stroke="none" />
		<rect x={x + 6} y={y - 150} width={238} height={18} rx={6} fill={C.wood} />
		<rect x={x + 6} y={y - 122} width={238} height={18} rx={6} fill={C.wood} />
		<path d={`M${x - 4},${y - 84} Q${x + 60},${y - 108} ${x + 130},${y - 94} Q${x + 200},${y - 106} ${x + 254},${y - 84} Z`} fill={C.snow} />
		<path d={`M${x + 4},${y - 150} Q${x + 120},${y - 172} ${x + 246},${y - 150} Z`} fill={C.snow} />
	</g>
);

const Fir: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} stroke={C.line} strokeWidth={LINE_W / s} strokeLinejoin="round">
		<rect x={-10} y={-30} width={20} height={34} fill="#4A3B3F" />
		{[0, 1, 2].map((k) => {
			const yy = -30 - k * 70;
			const ww = 110 - k * 26;
			return (
				<g key={k}>
					<path d={`M${-ww},${yy} L0,${yy - 120} L${ww},${yy} Z`} fill="#2F5C5A" />
					<path d={`M0,${yy - 120} L${ww},${yy} L${ww * 0.2},${yy} Z`} fill="#264E4D" stroke="none" />
					<path d={`M${-ww * 0.7},${yy - 30} Q0,${yy - 60} ${ww * 0.7},${yy - 30} L${ww * 0.35},${yy - 72} L${-ww * 0.35},${yy - 72} Z`} fill={C.snow} />
				</g>
			);
		})}
	</g>
);

// Передний план улицы: снег, тротуар, ограда, скамейка, ёлки, фонари.
export const Street: React.FC<{ground?: number; lampFlicker?: number}> = ({ground = 1330, lampFlicker = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			<Layer depth={0.6}>
				<Svg>
					{/* дальний сугроб-набережная */}
					<path d={`M-400,${ground - 30} Q200,${ground - 70} 540,${ground - 40} Q900,${ground - 70} 1500,${ground - 35} L1500,2400 L-400,2400 Z`} fill="#AEB9D2" stroke={C.line} strokeWidth={LINE_W} />
					{/* ограда */}
					{Array.from({length: 22}).map((_, i) => (
						<rect key={i} x={-380 + i * 84} y={ground - 120} width={10} height={90} rx={4} fill="#3A3350" stroke={C.line} strokeWidth={LINE_W * 0.6} />
					))}
					<rect x={-400} y={ground - 126} width={1900} height={12} rx={6} fill="#3A3350" stroke={C.line} strokeWidth={LINE_W * 0.7} />
					<rect x={-400} y={ground - 134} width={1900} height={9} rx={4} fill={C.snow} />
					<Fir x={-60} y={ground - 20} s={0.9} />
					<Fir x={1150} y={ground - 20} s={1.05} />
				</Svg>
				<Lamp x={-150} ground={ground - 10} h={640} id="lampFar" />
			</Layer>
			<Layer depth={1}>
				<Svg>
					{/* основной снег: база + мягкая тень, неровный край */}
					<path d={`M-500,${ground} Q0,${ground - 26} 540,${ground - 6} Q1100,${ground + 14} 1600,${ground - 10} L1600,2600 L-500,2600 Z`} fill="#C7D0E4" stroke={C.line} strokeWidth={LINE_W} />
					<path d={`M-500,${ground + 150} Q300,${ground + 120} 700,${ground + 160} Q1100,${ground + 190} 1600,${ground + 150} L1600,2600 L-500,2600 Z`} fill="#B3BDD6" />
					{/* следы на тротуаре */}
					{Array.from({length: 9}).map((_, i) => (
						<ellipse key={i} cx={1080 - i * 95 + (i % 2) * 22} cy={ground + 230 + (i % 2) * 26} rx={14} ry={7} fill="#A3AEC9" />
					))}
					{/* искры на снегу */}
					{Array.from({length: 40}).map((_, i) => {
						const tw = 0.5 + 0.5 * Math.sin(f / 11 + i * 1.7);
						return <circle key={i} cx={rnd(i + 40) * 1400 - 160} cy={ground + 40 + rnd(i + 80) * 520} r={1.5 + rnd(i) * 1.8} fill="#FFFFFF" opacity={tw * 0.8} />;
					})}
				</Svg>
				<Svg>
					<Bench x={640} y={ground + 40} />
				</Svg>
				<Lamp x={150} ground={ground + 40} h={880} flicker={lampFlicker} id="lampMain" />
			</Layer>
		</>
	);
};
