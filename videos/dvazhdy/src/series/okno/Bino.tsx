import React from 'react';
import {Kid, KidProps, LW, OL} from '../antarctica/KidRig';
import {DaisyCurtain, Facade, LIT, Sky} from './World';
import {KOFTA} from './Phone';

/**
 * The approved «binocular» close-up: dark room, curtains drawn with a gap, the block opposite in the gap.
 * Screen-space set. glint 0..1. sonya: partial props for the peeking girl.
 */
const GX0 = 420;
const GX1 = 1000;
const GY0 = 420;
const GY1 = 1360;
export const GAP0 = 650;
export const GAP1 = 840;
export const BFX = GAP0 + 95 - 242 * 1.05;
export const BFY = 1780;
export const GLINT = {x: BFX + (190 + 72) * 1.05, y: BFY + (-5 * 250 + 70 + 58) * 1.05};

export const BinoBack: React.FC<{t: number; glint: number; klamp?: number; gapL?: number}> = ({t, glint, klamp = 0, gapL = GAP0}) => {
	const wall = '#2e2730';
	return (
		<g>
			<defs>
				<clipPath id="okBGlass">
					<rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} />
				</clipPath>
			</defs>
			<rect x={-200} y={-200} width={1480} height={2320} fill={wall} />
			{Array.from({length: 36}).map((_, i) => (
				<line key={i} x1={i * 40 - 150} y1={-200} x2={i * 40 - 150} y2={1560} stroke="#28222a" strokeWidth={12} />
			))}
			{/* faint warm spill from the kitchen lamp along the left wall */}
			{klamp > 0 && <path d="M -200 600 L 200 900 L 200 1700 L -200 1700 Z" fill="#ffe0a0" opacity={0.06 * klamp} />}
			<g transform="rotate(-4 170 300)">
				<rect x={90} y={200} width={160} height={210} fill="#1e2630" stroke={OL} strokeWidth={LW} />
				<circle cx={170} cy={270} r={38} fill="#4a3a20" />
				<path d="M 104 396 L 146 340 L 176 372 L 202 344 L 236 396 Z" fill="#141a22" />
			</g>
			<rect x={40} y={520} width={300} height={16} fill="#3a2a22" stroke={OL} strokeWidth={4} />
			{['#3a2428', '#2c3440', '#3e3420', '#2e2636', '#24302a'].map((c, i) => (
				<rect key={i} x={56 + i * 30} y={456 + (i % 2) * 10} width={26} height={64 - (i % 2) * 10} fill={c} stroke={OL} strokeWidth={3} />
			))}
			<circle cx={280} cy={496} r={22} fill="#3a3430" stroke={OL} strokeWidth={3.5} />
			<path d="M 0 90 Q 100 130 200 92 Q 300 130 400 92" fill="none" stroke={OL} strokeWidth={3} />
			{Array.from({length: 12}).map((_, i) => (
				<circle key={i} cx={16 + i * 33} cy={98 + Math.abs(Math.sin((i / 6) * Math.PI)) * 24} r={7} fill={['#5a4a30', '#4a3030', '#30403a'][i % 3]} stroke={OL} strokeWidth={2} />
			))}
			<g clipPath="url(#okBGlass)">
				<Sky t={t} night={1} />
				<Facade x={BFX} y={BFY} s={1.05} t={t} night={0.4} glint={glint} allLit />
			</g>
			<path d={`M ${GX0 + 20} ${GY0 + 30} L ${GX0 + 90} ${GY0 + 30} L ${GX0 + 30} ${GY0 + 160} Z`} fill="#fff" opacity={0.05} />
			<rect x={GX0 - 20} y={GY0 - 20} width={GX1 - GX0 + 40} height={GY1 - GY0 + 40} fill="none" stroke="#3a3236" strokeWidth={26} />
			<rect x={GX0 - 33} y={GY0 - 33} width={GX1 - GX0 + 66} height={GY1 - GY0 + 66} fill="none" stroke={OL} strokeWidth={LW} />
			<rect x={GX0 - 7} y={GY0 - 7} width={GX1 - GX0 + 14} height={GY1 - GY0 + 14} fill="none" stroke={OL} strokeWidth={LW} />
			<rect x={GX0 - 60} y={GY0 - 74} width={GX1 - GX0 + 120} height={14} rx={6} fill="#2a1e18" stroke={OL} strokeWidth={4} />
			<DaisyCurtain x={GX0 - 50} y={GY0 - 62} w={gapL - GX0 + 50} h={GY1 - GY0 + 120} t={t} night={1} sway={0.4} daisy={0.3} />
			<DaisyCurtain x={GAP1} y={GY0 - 62} w={GX1 - GAP1 + 50} h={GY1 - GY0 + 120} t={t + 2} night={1} sway={0.4} daisy={0.3} />
			{[0, 2].map((c) =>
				[2, 3, 4, 5, 6].map((f) => {
					const wx = BFX + [40, 190, 340][c] * 1.05;
					const wy = BFY + (-f * 250 + 70) * 1.05;
					if (wy < GY0 - 40 || wy > GY1 - 40) return null;
					return (
						<g key={`${c}${f}`} style={{mixBlendMode: 'screen'}}>
							<rect x={wx - 24} y={wy - 24} width={157} height={187} rx={40} fill={LIT} opacity={0.07} />
							<rect x={wx} y={wy} width={109} height={139} rx={14} fill={LIT} opacity={0.2} />
						</g>
					);
				}),
			)}
			<path d={`M ${GAP0} ${GY1} L ${GAP1} ${GY1} L ${GAP1 + 120} 1680 L ${GAP0 - 60} 1680 Z`} fill={LIT} opacity={0.06} />
			<rect x={GX0 - 60} y={GY1 + 30} width={GX1 - GX0 + 120} height={24} fill="#4a4440" stroke={OL} strokeWidth={4} />
			<rect x={GAP0 + 40} y={GY1 - 30} width={30} height={60} fill="#3a2a26" stroke={OL} strokeWidth={3.5} />
			<path d={`M ${GAP0 + 55} ${GY1 - 30} q -26 -36 -10 -60 q 16 22 10 60 q 6 -40 30 -50 q 0 34 -30 50`} fill="#24321f" stroke={OL} strokeWidth={3} />
			<rect x={560} y={1450} width={360} height={150} rx={10} fill="#3e3a38" stroke={OL} strokeWidth={LW} />
			{Array.from({length: 9}).map((_, i) => (
				<line key={i} x1={590 + i * 38} y1={1464} x2={590 + i * 38} y2={1586} stroke={OL} strokeWidth={4} opacity={0.6} />
			))}
			<rect x={-200} y={1680} width={1480} height={440} fill="#241c18" />
			<rect x={-200} y={1676} width={1480} height={20} fill="#1c1512" stroke={OL} strokeWidth={4} />
			<ellipse cx={880} cy={1800} rx={200} ry={40} fill="#2e2636" stroke={OL} strokeWidth={4} />
			<path d="M 960 1760 Q 950 1660 1010 1650 Q 1070 1660 1062 1760 Z" fill="#3a2a36" stroke={OL} strokeWidth={LW} />
		</g>
	);
};

/** Peeking Sonya + phone + blanket. */
export const BinoFront: React.FC<{t: number; p: Partial<KidProps>; phone?: number}> = ({t, p, phone = 1}) => (
	<g>
		<Kid id="sonyaB" x={500} y={1550} s={0.74} headS={1.12} girl ponytail={-1} outfit={KOFTA} noLegs armL={[22, 124]} armR={[40, 60]} look={1} lookY={-0.45} lid={0.05} brow={-0.7} mouth="X" turn={0.9} lean={6} seed={5} breathe {...p} />
		{phone > 0 && (
			<g transform="translate(500 1550) scale(0.74)">
				<g transform="translate(-6 -500) rotate(-14)">
					<rect x={-34} y={-58} width={68} height={116} rx={12} fill="#222" stroke={OL} strokeWidth={8} />
					<rect x={-26} y={-48} width={52} height={94} rx={6} fill="#cfe6ff" opacity={phone} />
					<rect x={-20} y={-34} width={34} height={10} rx={5} fill="#8faabd" />
					<rect x={-14} y={-16} width={34} height={10} rx={5} fill="#f9c487" />
				</g>
			</g>
		)}
		<defs>
			<radialGradient id="okPhoneB" cx="50%" cy="50%" r="50%">
				<stop offset="0" stopColor="#cfe6ff" stopOpacity={0.55} />
				<stop offset="1" stopColor="#cfe6ff" stopOpacity={0} />
			</radialGradient>
		</defs>
		{phone > 0 && <ellipse cx={515} cy={880} rx={190} ry={230} fill="url(#okPhoneB)" opacity={phone} style={{mixBlendMode: 'screen'}} />}
		<path d="M -220 1330 Q 160 1290 360 1310 Q 560 1340 720 1420 L 780 1690 L 780 2120 L -220 2120 Z" fill="#232838" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		{[80, 220, 380, 540].map((xx) => (
			<path key={xx} d={`M ${xx} ${1310 + (xx > 300 ? 20 : 0)} Q ${xx + 30} 1600 ${xx + 10} 1920`} stroke="#1c2030" strokeWidth={10} fill="none" />
		))}
		<g transform="translate(150 1330)">
			<circle cx={-16} cy={-44} r={13} fill="#4a3a2a" stroke={OL} strokeWidth={4} />
			<circle cx={16} cy={-44} r={13} fill="#4a3a2a" stroke={OL} strokeWidth={4} />
			<circle cx={0} cy={-26} r={26} fill="#54402e" stroke={OL} strokeWidth={4.5} />
			<ellipse cx={0} cy={10} rx={30} ry={26} fill="#54402e" stroke={OL} strokeWidth={4.5} />
		</g>
		{void t}
	</g>
);
