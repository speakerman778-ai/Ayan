import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid, HeadShape, OL} from './KidRig';
import {ANYA} from '../love/Proba';
import {TEEN} from '../motiv/Sets';

const Box: React.FC<{x: number; y: number; w: number; h: number; id: string; children: React.ReactNode}> = ({x, y, w, h, id, children}) => (
	<g>
		<defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={26} /></clipPath></defs>
		<rect x={x} y={y} width={w} height={h} rx={26} fill="#d8c6a8" />
		<g clipPath={`url(#${id})`}>{children}</g>
		<rect x={x} y={y} width={w} height={h} rx={26} fill="none" stroke={OL} strokeWidth={6} />
	</g>
);

export const FaceGirl: React.FC<{shape?: HeadShape}> = ({shape = 'chinGirl'}) => (
	<AbsoluteFill style={{background: '#cdbfa8'}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<Box id="fgA" x={20} y={20} w={510} h={760}>
				<Kid id="ka" x={275} y={400 + 834 * 1.5} s={1.5} headShape={shape} outfit={ANYA} female bigEyes mouth="smile" look={0.2} />
			</Box>
			<Box id="fgB" x={550} y={20} w={510} h={760}>
				<Kid id="kb" x={805} y={400 + 834 * 1.5} s={1.5} headShape="chin" outfit={TEEN} mouth="smile" look={-0.2} />
			</Box>
			<Box id="fgC" x={20} y={800} w={1040} h={1100}>
				<Kid id="kc" x={300} y={1860} s={0.86} headShape={shape} outfit={ANYA} female bigEyes mouth="smile" armR={[40, 30]} />
				<Kid id="kd" x={780} y={1860} s={0.95} headShape="chin" outfit={TEEN} mouth="s" turn={-0.4} look={-0.6} headTilt={5} />
			</Box>
		</svg>
	</AbsoluteFill>
);
