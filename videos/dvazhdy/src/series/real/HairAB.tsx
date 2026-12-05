import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid} from '../antarctica/KidRig';
import {COND, CondFont, Grade} from '../antarctica/Dusk';
import {MOM} from './Sets';

const V = [
	{l: 'А', hd: 'long' as const, hair: '#6a3e24', hairHi: '#8a5a3a', iris: '#7a4a2a', lid: 0.18},
	{l: 'Б', hd: 'bun' as const, hair: '#4a2c1c', hairHi: '#6a4430', iris: '#5a7a3a', lid: 0.12},
	{l: 'В', hd: 'long' as const, hair: '#2e1c14', hairHi: '#4a3226', iris: '#4a6a8a', lid: 0.22},
];

export const HairAB: React.FC = () => (
	<AbsoluteFill style={{background: '#6a5a4c'}}>
		<CondFont />
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<rect width={1080} height={1920} fill="#7a6656" />
			{V.map((v, i) => {
				const cx = 540;
				if (i > 0) return null;
				return (
					<g key={i}>
						<g transform={`translate(${cx} 1100) scale(3.4) translate(${-cx} -900)`}>
							<Kid id={`ab${i}`} x={cx} y={1290} s={0.42} headS={1.05} female hairdo={v.hd} bigEyes iris={v.iris} lid={v.lid} mouth="smile" outfit={{...MOM, hair: v.hair, hairHi: v.hairHi}} look={0} armL={[10, 20]} armR={[10, 20]} />
						</g>
						<text x={cx} y={1860} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={100} fill="#fbd75e" stroke="#2b1a10" strokeWidth={8} paintOrder="stroke">
							{v.l}
						</text>
					</g>
				);
			})}
			<Grade k={0.6} />
		</svg>
	</AbsoluteFill>
);
