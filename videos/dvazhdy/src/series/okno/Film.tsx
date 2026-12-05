import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CondFont, Grade} from '../antarctica/Dusk';
import {FlatDark, FlatSet} from './Flat';
import tl from './timeline.json';

export const OKNO_SECONDS = tl.total;

export const OknoFilm: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const st = {t, night: 0.3, lampS: 1, lampT: 1, lampC: 1, klamp: 1, curL: 1100, curR: 1300};
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform="translate(540 960) scale(0.37) translate(-1400 -1130)">
					<FlatSet {...st} />
					<FlatDark {...st} />
				</g>
				<Grade />
			</svg>
		</AbsoluteFill>
	);
};
