import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COND, CondFont, Grade} from '../antarctica/Dusk';
import {Kid} from '../antarctica/KidRig';
import {Ball, GG} from './Sets';
import {GO} from './Film2';

// Channel avatar 1080x1080: Gosha with the ball in front of the garages
const VX = 320, VW = 440, VY = 1140;
export const Ava: React.FC = () => (
	<AbsoluteFill style={{background: '#2b1a10'}}>
		<svg width={1080} height={1080} viewBox={`${VX} ${VY} ${VW} ${VW}`}>
			<defs>
				<radialGradient id="avs" cx="0.5" cy="0.42" r="0.75">
					<stop offset="0" stopColor="#ffd98a" />
					<stop offset="0.35" stopColor="#f0a05a" />
					<stop offset="0.75" stopColor="#a8503a" />
					<stop offset="1" stopColor="#4a2418" />
				</radialGradient>
			</defs>
			<rect x={VX} y={VY} width={VW} height={VW} fill="url(#avs)" />
			{Array.from({length: 14}).map((_, i) => {
				const a = (i / 14) * Math.PI * 2, cx = 540, cy = VY + VW * 0.42, R = 600;
				const b = a + 0.11;
				return <path key={i} d={`M${cx} ${cy} L${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)} L${cx + R * Math.cos(b)} ${cy + R * Math.sin(b)} Z`} fill="#fff3c8" opacity={0.18} />;
			})}
			<g>
				<Kid {...GO(true)} x={540} y={GG} look={0} brow={0.2} mouth="smile" blush={0.25} />
				<Ball x={688} y={1410} r={32} rot={20} />
			</g>
			<g transform={`translate(${VX} ${VY}) scale(${VW / 1080})`}><Grade k={0.6} /></g>
		</svg>
		<CondFont />
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 250, background: 'linear-gradient(transparent, rgba(30,16,8,0.92) 45%)'}} />
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: COND, fontWeight: 700, lineHeight: 1}}>
			<div style={{fontSize: 140, color: '#ffd24a', letterSpacing: 2, textShadow: '0 0 4px #2b1a10, 0 6px 0 #2b1a10, 4px 4px 0 #2b1a10, -4px 4px 0 #2b1a10'}}>365 ДНЕЙ</div>
			<div style={{fontSize: 64, color: '#fff', letterSpacing: 6, textShadow: '0 4px 0 #2b1a10, 3px 3px 0 #2b1a10, -3px 3px 0 #2b1a10'}}>ДО РЕАЛА</div>
		</div>
	</AbsoluteFill>
);
