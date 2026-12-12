import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AnimeFig, DASHA_FIG, TIM_FIG} from './AnimeFig';

/* проба нового стиля: старые пропорции (слева) и вытянутые «свои» (справа) */
export const TALL = {
	g: {hem: 2250, up: 800, fore: 750, split: 2640, floor: 4950, half: 262, waist: 214, hip: 292, pHalf: 292},
	b: {hem: 2400, up: 840, fore: 790, split: 2780, floor: 5150, half: 350, waist: 318, hip: 330, pHalf: 336},
};
export const StyleProba: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#efe4d6'}}>
			<svg width={2160} height={1920} viewBox="0 0 2160 1920">
				<rect x={0} y={1700} width={2160} height={220} fill="#d8c6ae" />
				<line x1={1080} y1={0} x2={1080} y2={1920} stroke="#b8a48c" strokeWidth={6} />
				<text x={540} y={120} textAnchor="middle" fontSize={64} fontFamily="sans-serif" fill="#6a5040">сейчас</text>
				<text x={1620} y={120} textAnchor="middle" fontSize={64} fontFamily="sans-serif" fill="#6a5040">новый стиль</text>
				<AnimeFig who="girl" x={360} y={1720} s={0.3} o={DASHA_FIG} t={t} expr="happy" look={0.5} />
				<AnimeFig who="boy" x={760} y={1720} s={0.32} o={TIM_FIG} t={t} expr="calm" look={-0.5} />
				<AnimeFig who="girl" dims={TALL.g} hairLen={2900} x={1420} y={1720} s={0.228} o={DASHA_FIG} t={t} expr="happy" look={0.5} />
				<AnimeFig who="boy" dims={TALL.b} x={1820} y={1720} s={0.238} o={TIM_FIG} t={t} expr="calm" look={-0.5} />
			</svg>
		</AbsoluteFill>
	);
};
