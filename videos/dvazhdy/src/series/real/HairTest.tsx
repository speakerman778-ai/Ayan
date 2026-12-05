import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Kid} from '../antarctica/KidRig';
import {COND, CondFont, Grade} from '../antarctica/Dusk';
import {MOM} from './Sets';

const LOOKS: {hd: 'long' | 'braids' | 'bun' | 'scarf'; label: string; hair: string; hairHi: string}[] = [
	{hd: 'long', label: 'ДЛИННЫЕ', hair: '#7a4a2c', hairHi: '#9a6a48'},
	{hd: 'braids', label: 'КОСЫ', hair: '#c89a5a', hairHi: '#e0b87a'},
	{hd: 'bun', label: 'ПУЧОК', hair: '#3a2418', hairHi: '#5a3e2c'},
	{hd: 'scarf', label: 'ПЛАТОК', hair: '#7a4a2c', hairHi: '#9a6a48'},
];

export const HairTest: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect width={1080} height={1920} fill="#6a5a4c" />
				{LOOKS.map((L, i) => {
					const cx = i % 2 ? 790 : 290;
					const cy = i < 2 ? 960 : 1880;
					return (
						<g key={i}>
							<rect x={cx - 250} y={cy - 860} width={500} height={840} fill={i % 3 ? '#7a6656' : '#84705e'} />
							<g transform={`translate(${cx} ${cy}) scale(1.55) translate(${-cx} ${-cy - 140})`}>
								<Kid id={`h${i}`} x={cx} y={cy + 140} s={0.42} headS={1.05} outfit={{...MOM, hair: L.hair, hairHi: L.hairHi}} female hairdo={L.hd} look={Math.sin(t + i) * 0.4} lookY={0} mouth="smile" seed={i * 7} armL={[10, 20]} armR={[10, 20]} headTilt={Math.sin(t * 1.3 + i) * 3} />
							</g>
							<text x={cx} y={cy - 60} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={54} fill="#fbd75e" stroke="#2b1a10" strokeWidth={6} paintOrder="stroke">
								{L.label}
							</text>
						</g>
					);
				})}
				<Grade k={0.6} />
			</svg>
		</AbsoluteFill>
	);
};
