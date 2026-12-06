import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grade} from '../antarctica/Dusk';
import {Kid} from '../antarctica/KidRig';
import {Ball, GG, Garages} from './Sets';
import {GO} from './Film2';

// Channel avatar 1080x1080: Gosha with the ball in front of the garages
const VX = 320, VW = 440, VY = 1110;
export const Ava: React.FC = () => (
	<AbsoluteFill style={{background: '#2b1a10'}}>
		<svg width={1080} height={1080} viewBox={`${VX} ${VY} ${VW} ${VW}`}>
			<Garages t={0}>
				<Kid {...GO(true)} x={540} y={GG} look={0} brow={0.2} mouth="smile" blush={0.25} />
				<Ball x={668} y={1500} r={30} rot={20} />
			</Garages>
			<g transform={`translate(${VX} ${VY}) scale(${VW / 1080})`}><Grade k={0.6} /></g>
		</svg>
	</AbsoluteFill>
);
