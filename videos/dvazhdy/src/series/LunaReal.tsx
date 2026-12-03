import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx, hash} from '../lib';
import {KaraokeLine, timeWords} from '../subs/Karaoke';

// «Что если Луна исчезнет?» — серьёзная, кинематографичная версия:
// без контуров, мягкий свет, реальные пропорции, человек со спины.

const MOON = {x: 700, y: 420, r: 150};

const Defs: React.FC = () => (
	<defs>
		<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#03050c" />
			<stop offset="0.55" stopColor="#0c1630" />
			<stop offset="0.8" stopColor="#1b2a4a" />
			<stop offset="1" stopColor="#24324f" />
		</linearGradient>
		<linearGradient id="skyDark" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#000000" />
			<stop offset="0.7" stopColor="#04060d" />
			<stop offset="1" stopColor="#0a0f1d" />
		</linearGradient>
		<radialGradient id="moonFace" cx="0.42" cy="0.38" r="0.7">
			<stop offset="0" stopColor="#fbf6e6" />
			<stop offset="0.6" stopColor="#e4ddc8" />
			<stop offset="1" stopColor="#b9b29e" />
		</radialGradient>
		<radialGradient id="halo">
			<stop offset="0" stopColor="#dfe8ff" stopOpacity="0.45" />
			<stop offset="0.35" stopColor="#9fb4e0" stopOpacity="0.16" />
			<stop offset="1" stopColor="#9fb4e0" stopOpacity="0" />
		</radialGradient>
		<radialGradient id="glowWarm">
			<stop offset="0" stopColor="#ffcf7a" stopOpacity="0.9" />
			<stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
		</radialGradient>
		<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
			<stop offset="0" stopColor="#f4f6ff" stopOpacity="0.55" />
			<stop offset="1" stopColor="#f4f6ff" stopOpacity="0" />
		</linearGradient>
		<linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#7d8db0" stopOpacity="0" />
			<stop offset="0.5" stopColor="#7d8db0" stopOpacity="0.22" />
			<stop offset="1" stopColor="#7d8db0" stopOpacity="0" />
		</linearGradient>
		<radialGradient id="vig" cx="0.5" cy="0.45" r="0.75">
			<stop offset="0.55" stopColor="#000" stopOpacity="0" />
			<stop offset="1" stopColor="#000" stopOpacity="0.75" />
		</radialGradient>
		<filter id="blur2"><feGaussianBlur stdDeviation="2" /></filter>
		<filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
		<filter id="blur20"><feGaussianBlur stdDeviation="20" /></filter>
		<filter id="grain">
			<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
			<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0" />
		</filter>
		<clipPath id="moonClip"><circle cx={MOON.x} cy={MOON.y} r={MOON.r} /></clipPath>
	</defs>
);

const Stars: React.FC<{t: number; n: number; bright: number}> = ({t, n, bright}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const r = 0.6 + hash(i + 3) ** 3 * 2.6;
			return <circle key={i} cx={hash(i) * 1080} cy={hash(i + 7) * 1000} r={r} fill="#eef2ff" opacity={bright * (0.3 + 0.7 * Math.abs(Math.sin(t * 1.3 + i * 2.1)))} />;
		})}
	</>
);

const Moon: React.FC = () => {
	const craters = [
		[-50, -40, 34, 0.18], [30, -70, 20, 0.14], [55, 10, 42, 0.16], [-20, 50, 26, 0.13],
		[-80, 20, 18, 0.12], [10, -10, 14, 0.1], [80, -40, 12, 0.12], [-40, 90, 16, 0.1], [40, 80, 22, 0.12],
	];
	const {x, y, r} = MOON;
	return (
		<g>
			<circle cx={x} cy={y} r={r * 3.2} fill="url(#halo)" />
			<circle cx={x} cy={y} r={r} fill="url(#moonFace)" />
			<g clipPath="url(#moonClip)">
				{/* maria — тёмные «моря» */}
				<path d={`M ${x - 110} ${y - 60} C ${x - 60} ${y - 110} ${x + 10} ${y - 80} ${x + 20} ${y - 30} C ${x + 40} ${y + 20} ${x - 20} ${y + 40} ${x - 70} ${y + 20} C ${x - 120} ${y} ${x - 140} ${y - 30} ${x - 110} ${y - 60} Z`} fill="#8f8b7c" opacity={0.35} filter="url(#blur6)" />
				<path d={`M ${x + 30} ${y + 30} C ${x + 80} ${y + 10} ${x + 120} ${y + 50} ${x + 100} ${y + 90} C ${x + 70} ${y + 120} ${x + 20} ${y + 100} ${x + 30} ${y + 30} Z`} fill="#8f8b7c" opacity={0.3} filter="url(#blur6)" />
				{craters.map(([cx, cy, cr, o], i) => (
					<g key={i}>
						<circle cx={x + cx} cy={y + cy} r={cr} fill="#7d786a" opacity={o * 0.7} filter="url(#blur2)" />
						<circle cx={x + cx - cr * 0.15} cy={y + cy - cr * 0.15} r={cr * 0.8} fill="#fffaf0" opacity={o * 0.3} filter="url(#blur2)" />
					</g>
				))}
				{/* терминатор — тень по краю */}
				<circle cx={x + 60} cy={y + 50} r={r * 1.1} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={60} filter="url(#blur20)" />
			</g>
		</g>
	);
};

/** Дальние холмы с огнями посёлка и линией деревьев. */
const Land: React.FC<{t: number; moonLit: boolean}> = ({t, moonLit}) => (
	<g>
		<path d="M 0 1100 Q 180 1040 360 1070 Q 560 1020 760 1060 Q 940 1030 1080 1070 L 1080 1300 L 0 1300 Z" fill={moonLit ? '#1a2540' : '#0b1020'} />
		{/* огни посёлка */}
		{Array.from({length: 22}).map((_, i) => {
			const x = 40 + hash(i + 50) * 1000;
			const y = 1080 + hash(i + 60) * 50;
			const o = 0.55 + 0.45 * Math.sin(t * 1.5 + i);
			return (
				<g key={i}>
					<circle cx={x} cy={y} r={9} fill="url(#glowWarm)" opacity={o * 0.7} />
					<circle cx={x} cy={y} r={1.8} fill="#ffe2a8" opacity={o} />
				</g>
			);
		})}
		{/* лес */}
		<path
			d={
				'M 0 1190 ' +
				Array.from({length: 36})
					.map((_, i) => {
						const x = i * 31;
						const h = 40 + hash(i + 90) * 70;
						return `L ${x + 8} 1180 L ${x + 15} ${1180 - h} L ${x + 22} 1180`;
					})
					.join(' ') +
				' L 1080 1190 L 1080 1320 L 0 1320 Z'
			}
			fill={moonLit ? '#0d1424' : '#05070e'}
		/>
		{/* туман */}
		<rect x={0} y={1120} width={1080} height={180} fill="url(#fog)" opacity={0.6 + 0.2 * Math.sin(t * 0.7)} />
		{/* ближний луг */}
		<path d="M 0 1290 Q 300 1250 560 1275 Q 820 1300 1080 1270 L 1080 1920 L 0 1920 Z" fill={moonLit ? '#0c1220' : '#04060b'} />
		{/* травинки силуэтом */}
		{Array.from({length: 120}).map((_, i) => {
			const x = hash(i + 200) * 1080;
			const y = 1280 + hash(i + 300) * 60 + (i % 3) * 8;
			const h = 18 + hash(i + 400) * 40;
			const sway = Math.sin(t * 1.6 + i * 0.7) * 4;
			return <path key={i} d={`M ${x - 2} ${y} Q ${x + sway * 0.5} ${y - h * 0.6} ${x + sway} ${y - h} Q ${x + 1 + sway * 0.4} ${y - h * 0.5} ${x + 2} ${y} Z`} fill={moonLit ? '#060a14' : '#020308'} />;
		})}
	</g>
);

/** Человек со спины, реальные пропорции (~7.5 голов). (x, y) — между ступнями. */
const Person: React.FC<{x: number; y: number; s?: number; raise?: boolean; rim: string; t: number}> = ({x, y, s = 1, raise = false, rim, t}) => {
	const breathe = Math.sin(t * 1.8) * 1.5;
	const body = (
		<g>
			{/* ноги */}
			<path d="M -42 -205 Q -46 -150 -40 -110 Q -36 -60 -38 -10 L -40 0 L -12 0 L -14 -12 Q -12 -60 -8 -110 Q -4 -150 0 -195 Z" />
			<path d="M 42 -205 Q 46 -150 42 -110 Q 40 -60 44 -10 L 46 0 L 18 0 L 18 -12 Q 14 -60 10 -110 Q 4 -150 0 -195 Z" />
			{/* куртка с капюшоном */}
			<path d={`M -44 -200 L -50 -290 Q -56 -330 -40 ${-345 + breathe} Q 0 ${-360 + breathe} 40 ${-345 + breathe} Q 56 -330 50 -290 L 44 -200 Q 0 -190 -44 -200 Z`} />
			<path d={`M -26 ${-350 + breathe} Q 0 ${-372 + breathe} 26 ${-350 + breathe} L 18 ${-332 + breathe} Q 0 ${-326 + breathe} -18 ${-332 + breathe} Z`} />
			{/* левая рука вдоль тела */}
			<path d={`M -40 ${-340 + breathe} Q -60 -300 -60 -250 Q -60 -210 -54 -180 L -42 -180 Q -44 -230 -40 -280 Z`} />
			{/* правая рука */}
			{raise ? (
				<path d={`M 34 ${-344 + breathe} Q 70 -330 88 -380 Q 96 -410 78 -440 L 66 -446 L 62 -436 Q 78 -410 72 -386 Q 62 -356 40 -306 Z`} />
			) : (
				<path d={`M 40 ${-340 + breathe} Q 60 -300 60 -250 Q 60 -210 54 -180 L 42 -180 Q 44 -230 40 -280 Z`} />
			)}
			{/* капюшон на спине */}
			<path d={`M -30 ${-352 + breathe} Q 0 ${-380 + breathe} 30 ${-352 + breathe} Q 34 ${-318 + breathe} 0 ${-305 + breathe} Q -34 ${-318 + breathe} -30 ${-352 + breathe} Z`} />
			{/* шея и голова */}
			<rect x={-9} y={-378 + breathe} width={18} height={24} />
			<ellipse cx={0} cy={-398 + breathe} rx={22} ry={27} />
		</g>
	);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{/* контровой свет — тонкая светлая кромка */}
			<g fill={rim} transform="translate(-2.5 -2)" opacity={0.85}>{body}</g>
			<g fill="#03050a">{body}</g>
			{raise && (
				<g transform="translate(70 -450) rotate(6)">
					<path d="M -6 0 L -150 -760 L 170 -760 L 6 0 Z" fill="url(#beam)" opacity={0.75 + 0.05 * Math.sin(t * 17)} />
					<circle r={26} fill="#f4f6ff" opacity={0.35} filter="url(#blur6)" />
					<rect x={-7} y={-12} width={14} height={24} rx={3} fill="#0a0c12" />
					<circle cy={-8} r={3} fill="#ffffff" />
				</g>
			)}
			<ellipse cx={0} cy={2} rx={46} ry={6} fill="#000" opacity={0.5} />
		</g>
	);
};

const Scene: React.FC<{t: number; gone: boolean}> = ({t, gone}) => (
	<>
		<Defs />
		<rect width={1080} height={1920} fill={gone ? 'url(#skyDark)' : 'url(#sky)'} />
		<Stars t={t} n={gone ? 260 : 120} bright={gone ? 1 : 0.55} />
		{!gone && <Moon />}
		<Land t={t} moonLit={!gone} />
		<Person x={540} y={1330} s={1.05} raise={gone} rim={gone ? '#2a3046' : '#b9c8ec'} t={t} />
		{/* виньетка */}
		<rect width={1080} height={1920} fill="url(#vig)" />
		<rect width={1080} height={1920} filter="url(#grain)" />
	</>
);

const L1 = timeWords('Ты выходишь ночью на улицу.', 0.1, 1.0);
const L2 = timeWords('А Луны — нет.', 1.3, 2.2);

export const LunaRealPreview: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const gone = frame >= 36;
	return (
		<ShotCtx.Provider value={{t, dur: 1.2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Scene t={t} gone={gone} />
				</svg>
				<KaraokeLine words={gone ? L2 : L1} t={t} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
