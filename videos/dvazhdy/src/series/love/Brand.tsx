import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AnimeFig} from './AnimeFig';
import {CAST} from './Cast';
import {Guitar, Toolbox} from './SosedSets';

const HEART = 'M 0 30 C -40 0 -40 -30 -20 -38 C -8 -43 0 -34 0 -26 C 0 -34 8 -43 20 -38 C 40 -30 40 0 0 30 Z';
const NOTE = 'M 0 0 L 0 -60 L 34 -70 L 34 -14 M 0 0 a 12 10 0 1 1 -1 0 M 34 -14 a 12 10 0 1 1 -1 0';

/* channel banner 16:9 (2560×1440, faces inside the YouTube safe area in the middle) */
export const LoveBanner: React.FC = () => {
	const v = CAST.varya, y = CAST.yan;
	const hearts: [number, number, number, number][] = [[260, 260, 2.2, 0.45], [520, 1120, 1.6, 0.4], [2280, 300, 2.6, 0.5], [2060, 1100, 1.8, 0.4], [880, 300, 1.2, 0.5], [1700, 240, 1.4, 0.5], [120, 820, 1.4, 0.35], [2460, 760, 1.2, 0.35]];
	return (
		<AbsoluteFill>
			<svg width={2560} height={1440} viewBox="0 0 2560 1440">
				<defs>
					<radialGradient id="bnbg" cx="50%" cy="45%" r="75%"><stop offset="0%" stopColor="#ffe6ee" /><stop offset="55%" stopColor="#f4b2c8" /><stop offset="100%" stopColor="#7c5ca0" /></radialGradient>
				</defs>
				<rect width={2560} height={1440} fill="url(#bnbg)" />
				{/* soft night city along the bottom */}
				{Array.from({length: 22}).map((_, i) => { const w = 90 + (i * 37) % 70, h = 160 + (i * 53) % 220; return (
					<g key={i} opacity={0.35}><rect x={i * 120 - 20} y={1440 - h} width={w} height={h} fill="#5a3f7c" />
						{Array.from({length: 4}).map((__, j) => <rect key={j} x={i * 120 - 4 + (j % 2) * 34} y={1440 - h + 24 + Math.floor(j / 2) * 50} width={18} height={26} fill="#ffd9a0" />)}</g>); })}
				{hearts.map(([x, yy, s, o], i) => <path key={i} d={HEART} transform={`translate(${x} ${yy}) scale(${s}) rotate(${i * 11 - 25})`} fill="#ff6f91" opacity={o} />)}
				{[[700, 560], [770, 430], [1860, 520], [1950, 640]].map(([x, yy], i) => <path key={i} d={NOTE} transform={`translate(${x} ${yy}) scale(1.4) rotate(${i % 2 ? 12 : -10})`} stroke="#5a3f7c" strokeWidth={9} fill="#5a3f7c" strokeLinecap="round" opacity={0.6} />)}
				{/* props: his guitar on the right, her toolbox on the left */}
				<g transform="translate(2060 1180) rotate(-35) scale(0.62)"><Guitar /></g>
				<g transform="translate(500 1200) rotate(-6) scale(0.85)"><Toolbox /></g>
				<AnimeFig who={y.who} x={1440} y={2680} s={0.5 * (y.k ?? 1)} o={y.o} t={0.3} expr="happy" lk={y.lk} dims={y.dims} look={-0.6} tilt={-7} />
				<AnimeFig who={v.who} x={1120} y={2750} s={0.5 * (v.k ?? 1)} o={v.o} t={0.3} expr="blush" lk={v.lk} dims={v.dims} look={0.7} tilt={8} />
				<path d={HEART} transform="translate(1280 440) scale(1.8)" fill="#ff4f7b" stroke="#3a2230" strokeWidth={5} />
			</svg>
		</AbsoluteFill>
	);
};
