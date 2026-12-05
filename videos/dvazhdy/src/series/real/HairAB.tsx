import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid} from '../antarctica/KidRig';
import {Grade} from '../antarctica/Dusk';
import {MOM} from './Sets';

export const LIZA = {...MOM, top: '#e8e0c8', topSh: '#c8bfa4', hair: '#c47a3a', hairHi: '#eaa868'};

export const HairAB: React.FC = () => (
	<AbsoluteFill style={{background: '#6a5a4c'}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<rect width={1080} height={1920} fill="#7a6656" />
			<g transform="translate(540 1100) scale(3.4) translate(-540 -900)">
				<Kid id="lz" x={540} y={1290} s={0.42} headS={1.05} female hairdo="long" young iris="#6a8a3a" mouth="smile" outfit={LIZA} look={0} armL={[10, 20]} armR={[10, 20]} />
			</g>
			<Grade k={0.6} />
		</svg>
	</AbsoluteFill>
);
