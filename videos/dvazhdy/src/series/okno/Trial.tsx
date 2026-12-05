import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {timeWords} from '../../subs/Karaoke';
import {COND, CondFont, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, LW, OL, Outfit, drift, kf} from '../antarctica/KidRig';
import {PhoneProp} from '../zamelo/Cast';
import {Bench, Bowl, BedFront, Bush, Cat, DaisyCurtain, Facade, GROUND, LIT, LeftBlock, Lamp, Sky, SonyaRoom, TrashBin, Yard} from './World';

/** Sonya, 15: grey hoodie, ponytail. */
export const SONYA_HOODIE: Outfit = {
	kind: 'hoodie',
	top: '#8c8a92',
	topSh: '#706e78',
	pants: '#4a4f5c',
	pantsSh: '#3a3e49',
	shoe: '#e8e0d8',
	shoeSh: '#c8bfb6',
	hair: '#5a3424',
	hairHi: '#8a5a3c',
};
/** Uncle Gena: beige jacket. */
export const GENA: Outfit = {
	kind: 'parka',
	top: '#b49c78',
	topSh: '#957f5e',
	pants: '#4a4a50',
	pantsSh: '#3a3a40',
	shoe: '#5a4a3e',
	shoeSh: '#433729',
	hair: '#6a5e56',
	hairHi: '#8e827a',
};

/** Message bubble from the faceless account. */
export const MsgBubble: React.FC<{x?: number; y: number; lines: string[]; nick?: string; time?: string; k?: number}> = ({x = 540, y, lines, nick = 'user_48213', time = '19:42', k = 1}) => {
	const W = 900;
	const H = 120 + lines.length * 76;
	const sc = 0.85 + 0.15 * k;
	return (
		<g transform={`translate(${x} ${y}) scale(${sc})`} opacity={k}>
			<rect x={-W / 2 + 6} y={14} width={W} height={H} rx={42} fill="#090705" opacity={0.45} />
			<rect x={-W / 2} y={0} width={W} height={H} rx={42} fill="#f3ede2" stroke={OL} strokeWidth={6} />
			<path d={`M ${-W / 2 + 90} ${H - 4} L ${-W / 2 + 60} ${H + 44} L ${-W / 2 + 150} ${H - 4} Z`} fill="#f3ede2" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<rect x={-W / 2 + 80} y={H - 14} width={80} height={14} fill="#f3ede2" />
			{/* faceless avatar */}
			<circle cx={-W / 2 + 84} cy={74} r={46} fill="#a6a29c" stroke={OL} strokeWidth={4} />
			<circle cx={-W / 2 + 84} cy={62} r={16} fill="#c6c2bc" />
			<path d={`M ${-W / 2 + 54} ${108} Q ${-W / 2 + 84} ${76} ${-W / 2 + 114} ${108}`} fill="#c6c2bc" />
			<text x={-W / 2 + 152} y={64} fontFamily={COND} fontWeight={700} fontSize={36} fill="#8a7f76">
				{nick}
			</text>
			<text x={W / 2 - 40} y={64} textAnchor="end" fontFamily={COND} fontWeight={700} fontSize={32} fill="#a89e94">
				{time}
			</text>
			{lines.map((l, i) => (
				<text key={i} x={-W / 2 + 152} y={142 + i * 76} fontFamily={COND} fontWeight={700} fontSize={68} fill="#2a1d16">
					{l}
				</text>
			))}
			{/* new-message dot */}
			<circle cx={W / 2 - 10} cy={6} r={22} fill="#fa625b" stroke={OL} strokeWidth={4} />
		</g>
	);
};

const HOOK_SUB = timeWords('Через минуту мне написали…', 0, 1.6);
const BINO_SUB = timeWords('Второй подъезд. Пятый этаж.', 0, 1.8);

/* ------------------------------------------------------------------ */
/* Frame 1: hook                                                      */
/* ------------------------------------------------------------------ */
export const OknoTrialHook: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const night = 0;
	const pop = kf(t, [
		[0.1, 0],
		[0.35, 1, 'out'],
	]);
	const gena = 0.3;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<Sky t={t} night={night} />
				<Facade x={652} y={GROUND - 10} s={0.8} t={t} night={night} />
				<LeftBlock t={t} night={night}>
					<SonyaRoom t={t} night={night} />
					<Kid
						id="sonya"
						x={176}
						y={940}
						s={0.36}
						headS={1.15}
						girl
						ponytail={-1}
						outfit={SONYA_HOODIE}
						noLegs
						armL={[24, 118]}
						armR={[22, 112]}
						hold={<PhoneProp glow={1} />}
						holdRot={-8}
						look={0.25}
						lookY={0.75}
						lid={0.02}
						brow={-0.6}
						mouth="O"
						turn={0.2}
						headTilt={drift(t, 3, 1.5) - 3}
						lean={2}
						seed={3}
					/>
					{/* phone light on the face */}
					<circle cx={196} cy={720} r={70} fill="#cfe6ff" opacity={0.1} style={{mixBlendMode: 'screen'}} />
					<BedFront night={night} />
				</LeftBlock>
				<Yard t={t} night={night} />
				<Lamp x={640} t={t} h={600} />
				<Bench x={330} y={GROUND + 98} />
				<TrashBin x={1010} y={GROUND + 100} />
				{/* uncle Gena squatting, feeding cats */}
				<Cat x={672} y={GROUND + 98} s={0.62} t={t} c="#8a8a90" sh="#6e6e76" seed={2} />
				<Kid
					id="gena"
					x={790}
					y={GROUND + 100}
					s={0.27}
					outfit={GENA}
					legL={[-84, -84]}
					legR={[84, 84]}
					armL={[18, 30]}
					armR={[34, -44]}
					handR="open"
					look={0.4}
					lookY={0.8}
					lid={0.35}
					mouth="smile"
					headwear="pompom"
					hat="#5a6a5a"
					hatSh="#46544a"
					lean={8}
					headTilt={drift(t, 9, 2) + 6}
					seed={9}
				/>
				<Bowl x={866} y={GROUND + 98} />
				<Cat x={930} y={GROUND + 98} s={0.62} t={t} c="#c8803e" sh="#a8662c" flip eat seed={5} />
				<Bush x={90} y={1925} s={1.1} night={night} flowers="#e8a0a8" />
				<Bush x={560} y={1935} s={0.9} night={night} flowers="#f2ead8" />
				<Bush x={1000} y={1930} s={1.05} night={night} flowers="#e8b23a" />
				<Grade />
				<MsgBubble y={250} lines={['Третий этаж.', 'Шторы в ромашку']} k={pop} />
			</svg>
			<SoftSubs words={HOOK_SUB} t={t + 0.6} color="#f9c487" />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Frame 2: the binocular glint                                       */
/* ------------------------------------------------------------------ */
const GX0 = 420;
const GX1 = 1000;
const GY0 = 420;
const GY1 = 1360;
const GAP0 = 650;
const GAP1 = 840;
const FX = GAP0 + 95 - 242 * 1.05;
const FY = 1780;

export const OknoTrialBinocular: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const night = 1;
	const glint = 0.75 + 0.25 * Math.sin(t * 5);
	const wall = '#2e2730';
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<defs>
					<clipPath id="okGlass">
						<rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} />
					</clipPath>
					<radialGradient id="okPhone" cx="50%" cy="50%" r="50%">
						<stop offset="0" stopColor="#cfe6ff" stopOpacity={0.55} />
						<stop offset="1" stopColor="#cfe6ff" stopOpacity={0} />
					</radialGradient>
				</defs>
				{/* dark room wall */}
				<rect width={1080} height={1920} fill={wall} />
				{Array.from({length: 28}).map((_, i) => (
					<line key={i} x1={i * 40 + 10} y1={0} x2={i * 40 + 10} y2={1560} stroke="#28222a" strokeWidth={12} />
				))}
				{/* dim poster + shelf on the left wall */}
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
				{/* garland off */}
				<path d="M 0 90 Q 100 130 200 92 Q 300 130 400 92" fill="none" stroke={OL} strokeWidth={3} />
				{Array.from({length: 12}).map((_, i) => (
					<circle key={i} cx={16 + i * 33} cy={98 + Math.abs(Math.sin((i / 6) * Math.PI)) * 24} r={7} fill={['#5a4a30', '#4a3030', '#30403a'][i % 3]} stroke={OL} strokeWidth={2} />
				))}
				{/* window: outside */}
				<g clipPath="url(#okGlass)">
					<Sky t={t} night={1} />
					<Facade x={FX} y={FY} s={1.05} t={t} night={0.4} glint={glint} allLit />
				</g>
				{/* glass reflection streaks */}
				<path d={`M ${GX0 + 20} ${GY0 + 30} L ${GX0 + 90} ${GY0 + 30} L ${GX0 + 30} ${GY0 + 160} Z`} fill="#fff" opacity={0.05} />
				{/* window frame */}
				<rect x={GX0 - 20} y={GY0 - 20} width={GX1 - GX0 + 40} height={GY1 - GY0 + 40} fill="none" stroke="#3a3236" strokeWidth={26} />
				<rect x={GX0 - 33} y={GY0 - 33} width={GX1 - GX0 + 66} height={GY1 - GY0 + 66} fill="none" stroke={OL} strokeWidth={LW} />
				<rect x={GX0 - 7} y={GY0 - 7} width={GX1 - GX0 + 14} height={GY1 - GY0 + 14} fill="none" stroke={OL} strokeWidth={LW} />
				{/* curtains drawn, thin fabric lets the yellow windows glow through */}
				<rect x={GX0 - 60} y={GY0 - 74} width={GX1 - GX0 + 120} height={14} rx={6} fill="#2a1e18" stroke={OL} strokeWidth={4} />
				<DaisyCurtain x={GX0 - 50} y={GY0 - 62} w={GAP0 - GX0 + 50} h={GY1 - GY0 + 120} t={t} night={1} sway={0.4} daisy={0.3} />
				<DaisyCurtain x={GAP1} y={GY0 - 62} w={GX1 - GAP1 + 50} h={GY1 - GY0 + 120} t={t + 2} night={1} sway={0.4} daisy={0.3} />
				{/* yellow windows glowing through the thin fabric */}
				{[0, 2].map((c) =>
					[2, 3, 4, 5, 6].map((f) => {
						const wx = FX + [40, 190, 340][c] * 1.05;
						const wy = FY + (-f * 250 + 70) * 1.05;
						if (wy < GY0 - 40 || wy > GY1 - 40) return null;
						return (
							<g key={`${c}${f}`} style={{mixBlendMode: 'screen'}}>
								<rect x={wx - 24} y={wy - 24} width={157} height={187} rx={40} fill={LIT} opacity={0.07} />
								<rect x={wx} y={wy} width={109} height={139} rx={14} fill={LIT} opacity={0.2} />
							</g>
						);
					}),
				)}
				{/* gap glow on the wall/floor */}
				<path d={`M ${GAP0} ${GY1} L ${GAP1} ${GY1} L ${GAP1 + 120} 1680 L ${GAP0 - 60} 1680 Z`} fill={LIT} opacity={0.06} />
				{/* sill + radiator */}
				<g transform="translate(0 0)">
				<rect x={GX0 - 60} y={GY1 + 30} width={GX1 - GX0 + 120} height={24} fill="#4a4440" stroke={OL} strokeWidth={4} />
				<rect x={GAP0 + 40} y={GY1 - 30} width={30} height={60} fill="#3a2a26" stroke={OL} strokeWidth={3.5} />
				<path d={`M ${GAP0 + 55} ${GY1 - 30} q -26 -36 -10 -60 q 16 22 10 60 q 6 -40 30 -50 q 0 34 -30 50`} fill="#24321f" stroke={OL} strokeWidth={3} />
				<rect x={560} y={1450} width={360} height={150} rx={10} fill="#3e3a38" stroke={OL} strokeWidth={LW} />
				{Array.from({length: 9}).map((_, i) => (
					<line key={i} x1={590 + i * 38} y1={1464} x2={590 + i * 38} y2={1586} stroke={OL} strokeWidth={4} opacity={0.6} />
				))}
				</g>
				{/* floor */}
				<rect y={1680} width={1080} height={240} fill="#241c18" />
				<rect y={1676} width={1080} height={20} fill="#1c1512" stroke={OL} strokeWidth={4} />
				{Array.from({length: 8}).map((_, i) => (
					<line key={i} x1={i * 150} y1={1700} x2={i * 150 - 50} y2={1920} stroke="#1a1310" strokeWidth={5} />
				))}
				{/* rug, slippers, backpack, charger cable */}
				<ellipse cx={880} cy={1800} rx={200} ry={40} fill="#2e2636" stroke={OL} strokeWidth={4} />
				<ellipse cx={850} cy={1790} rx={30} ry={12} fill="#4a3438" stroke={OL} strokeWidth={3} />
				<ellipse cx={905} cy={1800} rx={30} ry={12} fill="#4a3438" stroke={OL} strokeWidth={3} />
				<path d="M 960 1760 Q 950 1660 1010 1650 Q 1070 1660 1062 1760 Z" fill="#3a2a36" stroke={OL} strokeWidth={LW} />
				<rect x={980} y={1700} width={60} height={40} rx={8} fill="#2e2230" stroke={OL} strokeWidth={3.5} />
				<path d="M 640 1690 Q 700 1760 640 1820 Q 580 1880 700 1900" fill="none" stroke="#ddd" strokeWidth={4} opacity={0.35} />
				{/* Sonya peeking through the gap */}
				<Kid
					id="sonyaN"
					x={500}
					y={1550}
					s={0.74}
					headS={1.12}
					girl
					ponytail={-1}
					outfit={SONYA_HOODIE}
					noLegs
					armL={[22, 124]}
					armR={[150, -18]}
					handR="open"
					look={1}
					lookY={-0.45}
					lid={0.05}
					brow={-0.7}
					mouth="X"
					turn={0.9}
					headTilt={7 + drift(t, 5, 1)}
					lean={6}
					seed={5}
					breathe
				/>
				{/* phone in her left hand, lighting her face */}
				<g transform="translate(500 1550) scale(0.74)">
					<g transform="translate(-6 -500) rotate(-14)">
						<rect x={-34} y={-58} width={68} height={116} rx={12} fill="#222" stroke={OL} strokeWidth={8} />
						<rect x={-26} y={-48} width={52} height={94} rx={6} fill="#cfe6ff" />
						<rect x={-20} y={-34} width={34} height={10} rx={5} fill="#8faabd" />
						<rect x={-14} y={-16} width={34} height={10} rx={5} fill="#f9c487" />
					</g>
				</g>
				<ellipse cx={515} cy={880} rx={190} ry={230} fill="url(#okPhone)" style={{mixBlendMode: 'screen'}} />
				{/* bed / blanket in the foreground hides her knees */}
				<path d="M -20 1330 Q 160 1290 360 1310 Q 560 1340 720 1420 L 780 1690 L 780 1920 L -20 1920 Z" fill="#232838" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
				{[80, 220, 380, 540].map((xx) => (
					<path key={xx} d={`M ${xx} ${1310 + (xx > 300 ? 20 : 0)} Q ${xx + 30} 1600 ${xx + 10} 1920`} stroke="#1c2030" strokeWidth={10} fill="none" />
				))}
				<path d="M 120 1320 Q 260 1294 400 1314" stroke="#3a4258" strokeWidth={8} fill="none" strokeLinecap="round" />
				<g transform="translate(150 1330)">
					<circle cx={-16} cy={-44} r={13} fill="#4a3a2a" stroke={OL} strokeWidth={4} />
					<circle cx={16} cy={-44} r={13} fill="#4a3a2a" stroke={OL} strokeWidth={4} />
					<circle cx={0} cy={-26} r={26} fill="#54402e" stroke={OL} strokeWidth={4.5} />
					<ellipse cx={0} cy={10} rx={30} ry={26} fill="#54402e" stroke={OL} strokeWidth={4.5} />
				</g>
				<Grade k={1.15} />
				{/* the glint stays bright above the grade */}
				<g opacity={glint}>
					<circle cx={FX + (190 + 72) * 1.05} cy={FY + (-5 * 250 + 70 + 58) * 1.05} r={9} fill="#fffaf0" />
				</g>
			</svg>
			<SoftSubs words={BINO_SUB} t={t + 0.9} hot={{пятый: '#fbd75e', второй: '#fbd75e'}} />
		</AbsoluteFill>
	);
};

