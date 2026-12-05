import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Side, sideWalkX} from '../okno/Side';
import {GOSHA_FIT, PALYCH, Park} from './Sets';
import {Grade} from '../antarctica/Dusk';

/** Side-walk proba: Gosha and Palych walking in profile, feet locked to the ground. */
export const WalkTest: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const ph = t * Math.PI * 2 * 0.9; // ~0.55 s per step
	const s = 0.5;
	const gx = 160 + s * sideWalkX(ph);
	const ph2 = t * Math.PI * 2 * 0.8 + 1;
	const px = 560 + 0.52 * sideWalkX(ph2, 0.85);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform="translate(540 960) scale(1.35) translate(-560 -1300)">
					<Park t={t} scroll={0}>
						<Side x={px} y={1640} s={0.52} outfit={PALYCH} phase={ph2} walk={0.85} look={0.6} lid={0.35} beard brow={0.6} mustache="#d8d4cc" mouth="X" headS={1.05} />
						<Side x={gx} y={1650} s={s} outfit={GOSHA_FIT} phase={ph} walk={1} look={0.7} lid={0.15} mouth="smile" spiky={0.4} headS={1.15} />
					</Park>
				</g>
				<Grade k={1} />
			</svg>
		</AbsoluteFill>
	);
};
