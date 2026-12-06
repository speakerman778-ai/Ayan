import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grade} from '../antarctica/Dusk';
import {Kid} from '../antarctica/KidRig';
import {Ball} from './Sets';
import {GO} from './Film2';

// Channel avatar 1080x1080: Gosha's flying save, burst background, speed lines
const CX = 540, CY = 560;
export const Ava: React.FC = () => (
	<AbsoluteFill style={{background: '#2b1a10'}}>
		<svg width={1080} height={1080} viewBox="0 0 1080 1080">
			<defs>
				<radialGradient id="bg" cx="0.3" cy="0.3" r="0.9">
					<stop offset="0" stopColor="#ffe08a" />
					<stop offset="0.35" stopColor="#f08a3c" />
					<stop offset="0.8" stopColor="#8a2e24" />
					<stop offset="1" stopColor="#3a1410" />
				</radialGradient>
			</defs>
			<rect width={1080} height={1080} fill="url(#bg)" />
			{Array.from({length: 22}).map((_, i) => {
				const a = (i / 22) * Math.PI * 2, b = a + 0.08, R = 1400, x = 320, y = 320;
				return <path key={i} d={`M${x} ${y} L${x + R * Math.cos(a)} ${y + R * Math.sin(a)} L${x + R * Math.cos(b)} ${y + R * Math.sin(b)} Z`} fill="#fff1c0" opacity={0.16} />;
			})}
			{/* chalk goal */}
			<path d="M90 1080 L90 170 L990 170 L990 1080" fill="none" stroke="#fff" strokeWidth={14} opacity={0.55} strokeLinecap="round" strokeDasharray="60 14" />
			{/* speed lines from the right */}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<line key={i} x1={760 + i * 25} y1={420 + i * 70} x2={1060} y2={380 + i * 80} stroke="#fff" strokeWidth={10 - i} strokeLinecap="round" opacity={0.6} />
			))}
			<g transform={`translate(${CX - 500} ${CY - 1280}) rotate(-55 540 1350)`}>
				<Kid {...GO(true)} s={0.55} x={540} y={1600} look={-0.2} lookY={-0.6} lid={0} brow={-0.5} mouth="A" turn={0.1} armL={[165, 0]} armR={[110, 0]} handL="open" handR="open" legL={[-18, 30]} legR={[14, 10]} blush={0.2} />
			</g>
			<Ball x={545} y={285} r={72} rot={30} />
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M${640 + i * 22} ${190 + i * 45} q40 -10 70 -40`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
			))}
			<Grade k={0.5} />
		</svg>
	</AbsoluteFill>
);
