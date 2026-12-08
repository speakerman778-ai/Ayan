import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid} from '../antarctica/KidRig';
import {GO} from '../real/Film2';
export const GamerProbe: React.FC = () => (
	<AbsoluteFill style={{background: '#555'}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<line x1={0} y1={1500} x2={1080} y2={1500} stroke="red" strokeWidth={2} />
			{[0, 300, 350, 400, 450, 500].map((d) => <line key={d} x1={0} y1={1500 - d} x2={60} y2={1500 - d} stroke="yellow" strokeWidth={2} />)}
			<Kid {...GO(false)} x={300} y={1500} look={0.5} mouth="X" legL={[85, 85]} legR={[95, 95]} />
			<Kid {...GO(false)} x={700} y={1500} look={0.5} mouth="X" />
		</svg>
	</AbsoluteFill>
);
