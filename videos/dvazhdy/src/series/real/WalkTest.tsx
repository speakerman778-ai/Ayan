import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Side} from '../okno/Side';
import {Kid} from '../antarctica/KidRig';
import {GOSHA_FIT, LIZA, MOM, PALYCH, TIMUR} from './Sets';
import {Grade} from '../antarctica/Dusk';

/** Hair proba: every hero front view (top) and walking in profile (bottom) with the same hairstyle. */
export const WalkTest: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const ph = t * Math.PI * 2 * 0.9;
	const cast = [
		{id: 'go', o: GOSHA_FIT, hs: 1.15, k: {spiky: true}, sd: {spiky: 0.2}},
		{id: 'tim', o: TIMUR, hs: 1.08, k: {}, sd: {}},
		{id: 'lz', o: LIZA, hs: 1.05, k: {female: true, hairdo: 'long' as const, young: true, iris: '#6a8a3a'}, sd: {female: true, young: true}},
		{id: 'mom', o: MOM, hs: 1.0, k: {female: true, hairdo: 'long' as const, bigEyes: true, iris: '#7a4a2a'}, sd: {female: true}},
		{id: 'pal', o: PALYCH, hs: 1.0, k: {old: true}, sd: {old: true}},
	];
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#5a3a2a, #2a1a12)'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={880} width={1080} height={60} fill="#3a2618" />
				<rect x={0} y={1760} width={1080} height={160} fill="#3a2618" />
				{cast.map((c, i) => (
					<Kid key={c.id} id={c.id + 'f'} x={115 + i * 212} y={890} s={0.36} headS={c.hs} outfit={c.o} {...c.k} look={0} lid={0.1} mouth="smile" turn={0.25} armL={[12, 20]} armR={[12, 20]} />
				))}
				{cast.map((c, i) => (
					<Side key={c.id} x={100 + i * 212} y={1770} s={0.36} outfit={c.o} phase={ph + i} walk={1} look={0.7} lid={0.12} mouth="smile" headS={c.hs} {...c.sd} />
				))}
			</svg>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<Grade k={1} />
			</svg>
		</AbsoluteFill>
	);
};
