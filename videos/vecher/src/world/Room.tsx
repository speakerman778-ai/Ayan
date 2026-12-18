import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, LINE_W} from '../theme';
import {Layer, Svg, W, H} from './camera';

// Уютная комната с большим окном (через окно видно небо и город за ним).
const WX = 150, WY = 300, WW = 780, WH = 900;

export const Room: React.FC = () => {
	const f = useCurrentFrame();
	const S = {stroke: C.line, strokeWidth: LINE_W, strokeLinejoin: 'round' as const};
	return (
		<Layer depth={0.9}>
			<Svg>
				<defs>
					<radialGradient id="lampWarm" cx="0.85" cy="0.55" r="0.7">
						<stop offset="0" stopColor={C.amber} stopOpacity={0.35} />
						<stop offset="1" stopColor={C.amber} stopOpacity={0} />
					</radialGradient>
					<radialGradient id="bulb">
						<stop offset="0" stopColor={C.amber} stopOpacity={0.8} />
						<stop offset="1" stopColor={C.amber} stopOpacity={0} />
					</radialGradient>
				</defs>
				{/* стена с вырезом окна */}
				<path fillRule="evenodd" d={`M-300,-300 H${W + 300} V${H + 300} H-300 Z M${WX},${WY} V${WY + WH} H${WX + WW} V${WY} Z`} fill="#4B3F5E" />
				<rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#lampWarm)" style={{mixBlendMode: 'screen'}} />
				<rect x={-300} y={1560} width={W + 600} height={700} fill="#5A4A52" />
				<rect x={-300} y={1560} width={W + 600} height={18} fill="#463A44" />
				{/* рама */}
				<rect x={WX - 22} y={WY - 22} width={WW + 44} height={WH + 44} rx={10} fill="none" stroke={C.wood} strokeWidth={36} />
				<rect x={WX - 40} y={WY - 40} width={WW + 80} height={WH + 80} rx={14} fill="none" {...S} />
				<rect x={WX - 4} y={WY - 4} width={WW + 8} height={WH + 8} rx={4} fill="none" {...S} />
				<rect x={WX + WW / 2 - 10} y={WY} width={20} height={WH} fill={C.wood} {...S} />
				<rect x={WX} y={WY + WH * 0.42} width={WW} height={18} fill={C.wood} {...S} />
				{/* подоконник */}
				<rect x={WX - 80} y={WY + WH + 20} width={WW + 160} height={44} rx={10} fill={C.wood} {...S} />
				<rect x={WX - 76} y={WY + WH + 46} width={WW + 152} height={14} fill={C.woodShade} />
				{/* шторы */}
				{[-1, 1].map((d) => {
					const x0 = d < 0 ? WX - 120 : WX + WW + 120;
					const sway = Math.sin(f / 45 + d) * 6;
					return (
						<g key={d}>
							<path d={`M${x0},${WY - 70} Q${x0 + d * -150 + sway},${WY + 450} ${x0 + d * -60},${WY + WH + 10} L${x0 + d * 60},${WY + WH + 10} L${x0 + d * 70},${WY - 70} Z`} fill={C.pink} {...S} />
							<path d={`M${x0 + d * 30},${WY - 60} Q${x0 + d * -60 + sway},${WY + 450} ${x0 + d * 10},${WY + WH} L${x0 + d * 60},${WY + WH} L${x0 + d * 70},${WY - 60} Z`} fill="#E79AAE" />
						</g>
					);
				})}
				<rect x={WX - 200} y={WY - 92} width={WW + 400} height={22} rx={11} fill={C.woodShade} {...S} />
				{/* гирлянда */}
				<path d={`M${WX - 60},${WY - 50} Q${WX + WW / 4},${WY + 30} ${WX + WW / 2},${WY - 20} Q${WX + WW * 0.75},${WY + 40} ${WX + WW + 60},${WY - 50}`} fill="none" stroke={C.line} strokeWidth={3} />
				{Array.from({length: 13}).map((_, i) => {
					const t = i / 12;
					const half = t < 0.5 ? t * 2 : (t - 0.5) * 2;
					const x = WX - 60 + t * (WW + 120);
					const y = WY - 50 + Math.sin(half * Math.PI) * (t < 0.5 ? 50 : 56) + (t < 0.5 ? half * 30 : (1 - half) * 30);
					const glow = 0.6 + 0.4 * Math.sin(f / 14 + i * 1.3);
					const col = [C.amber, C.pink, C.moonWarm, C.lavender][i % 4];
					return (
						<g key={i}>
							<circle cx={x} cy={y + 12} r={38} fill="url(#bulb)" opacity={glow * 0.8} />
							<ellipse cx={x} cy={y + 12} rx={8} ry={11} fill={col} stroke={C.line} strokeWidth={2.5} />
						</g>
					);
				})}
				{/* цветок и кружка на подоконнике */}
				<g {...S}>
					<path d={`M${WX + 40},${WY + WH + 20} l10,-70 h70 l10,70 Z`} fill={C.coral} />
					<path d={`M${WX + 85},${WY + WH - 50} q-60,-60 -40,-130 q40,40 40,130 Z`} fill="#5C9A7A" />
					<path d={`M${WX + 85},${WY + WH - 50} q50,-70 20,-150 q-40,50 -20,150 Z`} fill="#4E8A6C" />
					<path d={`M${WX + 85},${WY + WH - 50} q10,-80 60,-100 q-10,60 -60,100 Z`} fill="#5C9A7A" />
					<rect x={WX + WW - 150} y={WY + WH - 50} width={62} height={70} rx={12} fill={C.lavender} />
					<path d={`M${WX + WW - 88},${WY + WH - 34} q30,4 26,24 q-4,18 -26,14`} fill="none" />
				</g>
				{Array.from({length: 3}).map((_, i) => {
					const p = ((f + i * 25) % 75) / 75;
					return (
						<path key={i} d={`M${WX + WW - 120 + i * 10},${WY + WH - 60 - p * 120} q${12 * Math.sin(p * 6 + i)},-20 0,-40`} fill="none" stroke={C.moon} strokeWidth={5} strokeLinecap="round" opacity={(1 - p) * 0.6} />
					);
				})}
				{/* полка с книгами слева внизу */}
				<g {...S}>
					<rect x={-40} y={1380} width={230} height={18} fill={C.wood} />
					{[C.coral, C.lavender, C.pink, C.amber, '#7FA7C9'].map((c, i) => (
						<rect key={i} x={-20 + i * 36} y={1300 + (i % 2) * 14} width={30} height={80 - (i % 2) * 14} rx={4} fill={c} />
					))}
				</g>
				{/* торшер справа */}
				<g {...S}>
					<rect x={1000} y={1100} width={12} height={470} fill="#3A3350" />
					<path d="M940,1110 L965,1000 L1050,1000 L1075,1110 Z" fill={C.moonWarm} />
				</g>
				<circle cx={1007} cy={1080} r={200} fill="url(#bulb)" opacity={0.55} />
			</Svg>
		</Layer>
	);
};
