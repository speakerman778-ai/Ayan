import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid} from '../antarctica/KidRig';
import {COND, CondFont, Grade} from '../antarctica/Dusk';
import {GOSHA, GOSHA_FIT, KID2, KID3, LIZA, MOM, PALYCH, TIMUR} from './Sets';

const ROW1 = [
	{n: 'Мама', p: {s: 0.5, outfit: MOM, female: true, hairdo: 'long' as const, bigEyes: true, iris: '#7a4a2a'}},
	{n: 'Лиза', p: {s: 0.42, outfit: LIZA, female: true, hairdo: 'long' as const, young: true, iris: '#6a8a3a'}},
	{n: 'Гоша', p: {s: 0.42, headS: 1.15, outfit: GOSHA}},
	{n: 'Гоша (ворота)', p: {s: 0.42, headS: 1.15, outfit: GOSHA_FIT}},
];
const ROW2 = [
	{n: 'Тимур', p: {s: 0.45, headS: 1.08, outfit: TIMUR}},
	{n: 'Пацан 1', p: {s: 0.4, outfit: KID2}},
	{n: 'Пацан 2', p: {s: 0.4, outfit: KID3}},
	{n: 'Палыч', p: {s: 0.5, outfit: PALYCH, old: true}},
];

export const HairAB: React.FC = () => (
	<AbsoluteFill style={{background: '#6a5a4c'}}>
		<CondFont />
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<rect width={1080} height={1920} fill="#7a6656" />
			{[ROW1, ROW2].map((row, r) =>
				row.map((c, i) => (
					<g key={`${r}${i}`}>
						<Kid id={`lu${r}${i}`} x={135 + i * 270} y={860 + r * 900} mouth="smile" look={0} armL={[12, 20]} armR={[12, 20]} {...c.p} />
						<text x={135 + i * 270} y={900 + r * 900} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#fbd75e">{c.n}</text>
					</g>
				)),
			)}
			<Grade k={0.5} />
		</svg>
	</AbsoluteFill>
);
