import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grade} from '../antarctica/Dusk';
import {Kid} from '../antarctica/KidRig';
import {Ball, GG, Garages} from './Sets';
import {GO} from './Film2';

// Channel avatar 1080x1080: Gosha raises the caught ball under the garage lamp at night
const VX = 290, VW = 500, VY = 1060;
export const Ava: React.FC = () => (
	<AbsoluteFill style={{background: '#2b1a10'}}>
		<svg width={1080} height={1080} viewBox={`${VX} ${VY} ${VW} ${VW}`}>
			<defs>
				<radialGradient id="avl" cx="0.5" cy="0" r="1">
					<stop offset="0" stopColor="#ffe6a8" stopOpacity={0.75} />
					<stop offset="0.6" stopColor="#ffb860" stopOpacity={0.2} />
					<stop offset="1" stopColor="#ffb860" stopOpacity={0} />
				</radialGradient>
			</defs>
			<Garages t={0.4}>
				<path d={`M500 ${VY} L620 ${VY} L760 ${GG} L360 ${GG} Z`} fill="url(#avl)" />
				<ellipse cx={540} cy={GG} rx={150} ry={16} fill="#ffcf80" opacity={0.25} />
				<Kid {...GO(true)} x={540} y={GG} look={0.7} lookY={-0.8} lid={0} brow={0.6} mouth="smile" blush={0.3} headTilt={-6} armR={[128, 0]} handR="open" hold={<Ball x={0} y={-70} r={90} rot={15} />} holdRot={0} armL={[40, 70]} handL="fist" />
			</Garages>
			<g transform={`translate(${VX} ${VY}) scale(${VW / 1080})`}><Grade k={0.8} /></g>
		</svg>
	</AbsoluteFill>
);
