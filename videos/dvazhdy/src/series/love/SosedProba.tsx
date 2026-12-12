import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AnimeFig} from './AnimeFig';
import {CAST} from './Cast';
import {Classroom} from './Zont2Sets';

/* «Сосед по парте» — пробные кадры: a = Мира и Егор в классе, b = крупно яндере-улыбка */
export const SosedProba: React.FC<{v?: 'a' | 'b'}> = ({v = 'a'}) => {
	const t = useCurrentFrame() / 30 + 0.6;
	const M = CAST.mira;
	const E = CAST.egor;
	const sub = (y: number, a: string, b: string, col: string) => (
		<text x={540} y={y} textAnchor="middle" fontFamily="Roboto Condensed, Arial" fontWeight={700} fontSize={70} stroke="#000" strokeWidth={10} paintOrder="stroke">
			<tspan fill={col}>{a}</tspan><tspan fill="#ffffff" opacity={0.55}>{b}</tspan>
		</text>
	);
	if (v === 'b') {
		return (
			<AbsoluteFill style={{background: '#000'}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<g transform="translate(-300 -200) scale(1.6)" opacity={0.85}><Classroom t={t} /></g>
					<rect width={1080} height={1920} fill="#2a1030" opacity={0.35} />
					<AnimeFig who="girl" x={540} y={4300} s={0.95} o={M.o} t={t} expr="yandere" lk={M.lk} speak={false} />
					{sub(1408, 'Только ', 'со мной.', '#ffb3c9')}
				</svg>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<Classroom t={t} />
				<rect x={0} y={1600} width={1080} height={320} fill="#c8b49a" />
				<rect x={0} y={1600} width={1080} height={10} fill="#a88c6e" />
				<AnimeFig who="girl" x={360} y={1640} s={0.27 * (M.k ?? 1)} o={M.o} t={t} expr="happy" lk={M.lk} tilt={-5} />
				<AnimeFig who="boy" x={740} y={1640} s={0.27 * (E.k ?? 1)} o={E.o} t={t} expr="blush" lk={E.lk} look={-0.6} />
				{sub(1408, 'Привет. ', 'Я Мира.', '#ffb3c9')}
			</svg>
		</AbsoluteFill>
	);
};
