import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid, HeadShape, OL} from './KidRig';
import {ANYA} from '../love/Proba';

export const FaceGirl: React.FC<{shape?: HeadShape}> = ({shape = 'chinGirl'}) => (
	<AbsoluteFill style={{background: '#cdbfa8'}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<defs>
				<clipPath id="fgTop"><rect x={20} y={20} width={1040} height={1000} rx={30} /></clipPath>
			</defs>
			<rect x={20} y={20} width={1040} height={1000} rx={30} fill="#d8c6a8" />
			<g clipPath="url(#fgTop)">
				<Kid id="fgA" x={540} y={470 + 834 * 2.3} s={2.3} headShape={shape} outfit={ANYA} female young mouth="smile" look={0.2} />
			</g>
			<rect x={20} y={20} width={1040} height={1000} rx={30} fill="none" stroke={OL} strokeWidth={6} />
			<rect x={20} y={1050} width={1040} height={850} rx={30} fill="#d8c6a8" stroke={OL} strokeWidth={6} />
			<Kid id="fgB" x={330} y={1860} s={0.78} headShape={shape} outfit={ANYA} female young mouth="smile" armR={[40, 30]} />
			<Kid id="fgC" x={760} y={1860} s={0.78} headShape={shape} outfit={ANYA} female young mouth="s" turn={0.5} look={0.6} headTilt={-6} />
		</svg>
	</AbsoluteFill>
);
