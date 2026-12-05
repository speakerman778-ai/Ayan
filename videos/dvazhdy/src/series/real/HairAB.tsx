import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid} from '../antarctica/KidRig';
import {COND, CondFont, Grade} from '../antarctica/Dusk';
import {MOM} from './Sets';

export const HairAB: React.FC = () => (
	<AbsoluteFill style={{background: '#6a5a4c'}}>
		<CondFont />
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<rect width={1080} height={1920} fill="#7a6656" />
			{[false, true].map((neck, i) => {
				const cx = 290 + i * 500;
				return (
					<g key={i}>
						<g transform={`translate(${cx} 1100) scale(2.6) translate(${-cx} -1100)`}>
							<Kid id={`ab${i}`} x={cx} y={1290} s={0.42} headS={1.05} outfit={MOM} female hairdo="long" hairNeck={neck} look={0} mouth="smile" armL={[10, 20]} armR={[10, 20]} />
						</g>
						<text x={cx} y={1800} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#fbd75e" stroke="#2b1a10" strokeWidth={8} paintOrder="stroke">
							{neck ? 'Б' : 'А'}
						</text>
					</g>
				);
			})}
			<Grade k={0.6} />
		</svg>
	</AbsoluteFill>
);
