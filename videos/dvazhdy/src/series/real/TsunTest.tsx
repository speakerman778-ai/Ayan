import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Kid} from '../antarctica/KidRig';
import {GG, GOSHA_FIT, LIZA, Garages} from './Sets';
import {Grade} from '../antarctica/Dusk';

/** Tsundere Liza proba: arms crossed, looks away, blush + pout; then peeks at Gosha. */
export const TsunTest: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const LZ = {female: true, hairdo: 'long' as const, young: true, iris: '#6a8a3a', outfit: LIZA, headS: 1.05, s: 0.42};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform="translate(540 1000) scale(1.7) translate(-560 -1400)">
					<Garages t={t} dawn={1}>
						<Kid id="go" x={420} y={GG - 4} s={0.42} headS={1.15} outfit={GOSHA_FIT} spiky look={0.7} lid={0.1} mouth="smile" turn={0.4} armL={[12, 20]} armR={[40, 110]} handR="open" />
						<Kid id="lz" x={720} y={GG - 4} {...LZ} crossed tsun brow={0.7} mouth="pout" turn={0.6} look={1} lookY={-0.2} lid={0.3} headTilt={-8} />
					</Garages>
				</g>
				<Grade k={1} />
			</svg>
		</AbsoluteFill>
	);
};
