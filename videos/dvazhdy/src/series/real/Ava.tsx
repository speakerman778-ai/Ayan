import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Grade} from '../antarctica/Dusk';
import {Kid} from '../antarctica/KidRig';
import {Ball} from './Sets';
import {GO, LZ} from './Film2';

// Channel avatar 1080x1080: Gosha and Liza on a garage roof at dusk, city and a far stadium behind
const h = (i: number) => {
	const x = Math.sin(i * 127.1) * 43758.5453;
	return x - Math.floor(x);
};
const ROOF = 980;
export const Ava: React.FC = () => (
	<AbsoluteFill style={{background: '#2b1a10'}}>
		<svg width={1080} height={1080} viewBox="0 0 1080 1080">
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#2a2448" />
					<stop offset="0.45" stopColor="#7a4a6a" />
					<stop offset="0.75" stopColor="#e0845a" />
					<stop offset="1" stopColor="#ffc878" />
				</linearGradient>
				<radialGradient id="stad" cx="0.5" cy="1" r="0.8">
					<stop offset="0" stopColor="#fff3c0" stopOpacity={0.9} />
					<stop offset="1" stopColor="#fff3c0" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect width={1080} height={1080} fill="url(#sky)" />
			{Array.from({length: 45}).map((_, i) => (
				<circle key={i} cx={h(i) * 1080} cy={h(i + 70) * 380} r={h(i + 9) * 2.4 + 1} fill="#fff" opacity={0.3 + 0.6 * h(i + 3)} />
			))}
			<circle cx={830} cy={190} r={70} fill="#fbeed0" />
			<circle cx={808} cy={175} r={12} fill="#e8d8b4" />
			<circle cx={850} cy={215} r={8} fill="#e8d8b4" />
			{/* far stadium glow */}
			<ellipse cx={250} cy={850} rx={260} ry={150} fill="url(#stad)" />
			<path d="M110 865 Q250 770 390 865 Z" fill="#3a2a3a" />
			{[150, 350].map((x) => (
				<g key={x}>
					<rect x={x - 3} y={730} width={6} height={130} fill="#3a2a3a" />
					<rect x={x - 22} y={715} width={44} height={20} rx={3} fill="#fff6d0" />
				</g>
			))}
			{/* city skyline */}
			{Array.from({length: 16}).map((_, i) => {
				const w = 60 + h(i) * 50, x = i * 72 - 20, top = 800 + h(i + 20) * 110;
				return (
					<g key={i}>
						<rect x={x} y={top} width={w} height={ROOF - top} fill={i % 2 ? '#3e2c40' : '#352638'} />
						{Array.from({length: 10}).map((_, k) => h(i * 13 + k) > 0.55 && (
							<rect key={k} x={x + 10 + (k % 3) * 18} y={top + 14 + Math.floor(k / 3) * 26} width={9} height={12} fill="#ffd27a" opacity={0.85} />
						))}
					</g>
				);
			})}
			{/* garage roof */}
			<rect x={-10} y={ROOF} width={1100} height={120} fill="#5a3e2c" stroke="#2b1a10" strokeWidth={6} />
			<rect x={-10} y={ROOF} width={1100} height={16} fill="#7a5a40" />
			{/* heroes */}
			<g transform="translate(0 0)">
				<Kid {...LZ} s={0.62} x={760} y={ROOF + 160} look={0.8} lookY={0.1} lid={0.25} mouth="pout" brow={-0.3} blush={0.8} tsun crossed headTilt={-8} turn={0.5} />
				<Kid {...GO(true)} s={0.62} x={380} y={ROOF + 160} look={0} lookY={0} lid={0} brow={0.4} mouth="smile" blush={0.6} headTilt={-8} turn={0.3} armR={[22, 35]} handR="open" hold={<Ball x={0} y={-10} r={80} rot={15} />} holdRot={0} armL={[125, -55]} handL="open" />
			</g>
			<Grade k={0.6} />
		</svg>
	</AbsoluteFill>
);
