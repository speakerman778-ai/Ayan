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
			{['mom', 'young'].map((m, i) => {
				const cx = 290 + i * 500;
				return (
					<g key={i}>
						<g transform={`translate(${cx} 1100) scale(2.2) translate(${-cx} -1060)`}>
							<Kid id={`ab${i}`} x={cx} y={1290} s={0.42} headS={1.05} female hairdo="long" mouth="smile" young={m === 'young'} outfit={m === 'young' ? {...MOM, top: '#e8e0c8', topSh: '#c8bfa4', hair: '#c98a4a', hairHi: '#e8b070'} : MOM} look={0} armL={[10, 20]} armR={[10, 20]} />
						</g>
						<text x={cx} y={1800} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#fbd75e" stroke="#2b1a10" strokeWidth={8} paintOrder="stroke">
							{''}
						</text>
					</g>
				);
			})}
			<Grade k={0.6} />
		</svg>
	</AbsoluteFill>
);
