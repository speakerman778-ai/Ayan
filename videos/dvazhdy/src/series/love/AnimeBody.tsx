import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Kid, Outfit} from '../antarctica/KidRig';
import {GirlBust} from './AnimeGirl';
import {BoyBust} from './AnimeBoy';

/* anime-style heads (GirlBust / BoyBust) on our «Сумерки» body */
export const DASHA_OUT: Outfit = {kind: 'cardigan', top: '#b8a4d8', topSh: '#9a86bc', pants: '#5a4a6a', pantsSh: '#46385a', shoe: '#f4f0ea', shoeSh: '#cfc8bc', hair: '#74589a', hairHi: '#9a7cb4', accent: '#fbf4ea'} as Outfit;
export const TIM_OUT: Outfit = {kind: 'hoodie', top: '#3c5f96', topSh: '#2c4a78', pants: '#4a4e5a', pantsSh: '#363a46', shoe: '#e8e8e8', shoeSh: '#bcbcbc', hair: '#a87a36', hairHi: '#e6c48a'} as Outfit;
export const HEAD_S = 0.3;
export const HEAD_Y = -110; // eye line relative to the head pivot (0,-684)
export const TL = 60;
const BODY = {armS: 0.85, armW: 0.68, handS: 0.8, shoeS: 0.78, legLen: 1.15, legW: 0.72, torsoLen: TL, elbowArc: true};

export const AnimeBodyProbe: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#efe4d6'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={1500} width={1080} height={420} fill="#d8c6ae" />
				{/* back hair behind the body */}
				<g transform="translate(330 1560) scale(0.62)">
					<g transform={`translate(0 ${-684 - TL})`}>
						<GirlBust x={0} y={HEAD_Y} s={HEAD_S} expr="calm" t={t} headOnly hairLen={1050} part="back" />
					</g>
				</g>
				<Kid id="dasha" x={330} y={1560} s={0.62} outfit={DASHA_OUT} female girl={false} waist {...BODY} armL={[34, 30]} armR={[34, 60]} customHead={<GirlBust x={0} y={HEAD_Y} s={HEAD_S} expr="calm" t={t} headOnly part="front" lockLen={1000} />} />
				<Kid id="tim" x={760} y={1560} s={0.66} outfit={TIM_OUT} {...BODY} armL={[25, 20]} armR={[40, 90]} customHead={<BoyBust x={0} y={HEAD_Y} s={HEAD_S} expr="happy" t={t} headOnly />} />
			</svg>
		</AbsoluteFill>
	);
};
