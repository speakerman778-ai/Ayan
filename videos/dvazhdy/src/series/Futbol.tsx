import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx, hash} from '../lib';
import {C, Char, CharProps, NameTag, OL, OW} from '../cartoon/parts';
import {KaraokeLine, timeWords} from '../subs/Karaoke';

// ================================================================== CHARACTER BIBLE — «Запасной»
// Presets: every shot builds the cast from these, so looks never drift.
export const FPAL = {
	kit: '#f2c230', // our team: yellow shirt
	kitTrim: '#24324f',
	shorts: '#24324f',
	socks: '#f2c230',
	kostyaHair: '#9c6338',
	kostyaBoots: '#3d4a66', // old boots, blue laces
	laces: '#6f9ad0',
	artemHair: '#2b211d',
	artemBoots: C.red,
	coachSuit: '#2f6b4f',
	cap: '#24324f',
};

type Pose = Partial<CharProps> & {x: number; y: number; s?: number};
const TEEN = {headS: 0.84, bodyS: 1.1, headDrop: 14, mouthS: 0.65} as const;
const HEAD = 565; // head centre above the feet, in body units

/** Shirt number on the chest + optional captain band on the right arm. */
const KitMarks: React.FC<{x: number; y: number; s: number; num: number; arm?: [number, number]; captain?: boolean; shoulderW?: number}> = ({x, y, s, num, arm = [12, -8], captain = false, shoulderW = 86}) => {
	const shY = -461;
	const sx = shoulderW - 8;
	const sy = shY + 26;
	const a = (arm[0] * Math.PI) / 180;
	const bx = sx + Math.sin(a) * 50;
	const by = sy + Math.cos(a) * 50;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<text x={0} y={shY + 150} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={74} fill={FPAL.kitTrim}>
				{num}
			</text>
			{captain && (
				<g transform={`translate(${bx} ${by}) rotate(${-arm[0]})`}>
					<rect x={-26} y={-11} width={52} height={22} rx={5} fill={C.red} stroke={OL} strokeWidth={5} />
					<text x={0} y={7} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={18} fill="#fff">
						C
					</text>
				</g>
			)}
		</g>
	);
};

const Freckles: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y - HEAD * s}) scale(${s * 0.84})`} fill="#c98c55" opacity={0.8}>
		{[-1, 1].map((k) => (
			<g key={k}>
				<circle cx={k * 52} cy={22} r={4} />
				<circle cx={k * 68} cy={16} r={3.5} />
				<circle cx={k * 62} cy={30} r={3.5} />
			</g>
		))}
	</g>
);

/** Костя, №17 — герой. Каштановые торчащие волосы, веснушки, старые бутсы с синими шнурками. */
export const Kostya: React.FC<Pose & {kit?: boolean}> = ({kit = true, ...p}) => {
	const s = p.s ?? 1;
	return (
		<g>
			<Char
				{...TEEN}
				shoulderW={86}
				hair="boy"
				hairColor={FPAL.kostyaHair}
				eyeColor="#4f7fae"
				face="calm"
				blinkSeed={1.1}
				{...(kit
					? {outfit: 'tee', jacket: FPAL.kit, shorts: FPAL.shorts, socks: FPAL.socks, shoes: FPAL.kostyaBoots, trim: FPAL.kitTrim}
					: {outfit: 'hoodie', jacket: '#5b6f8f', trim: '#fffaf0', pants: '#3d4a66', shoes: FPAL.kostyaBoots})}
				{...p}
			/>
			<Freckles x={p.x} y={p.y} s={s} />
			{kit && <KitMarks x={p.x} y={p.y} s={s} num={17} arm={p.armR} />}
		</g>
	);
};

/** Артём, №10, капитан. Тёмный кок, повязка капитана, яркие красные бутсы. */
export const Artem: React.FC<Pose> = (p) => {
	const s = p.s ?? 1;
	return (
		<g>
			<Char {...TEEN} shoulderW={90} hair="quiff" hairColor={FPAL.artemHair} eyeColor="#4a3426" face="smirk" blinkSeed={2.4} outfit="tee" jacket={FPAL.kit} shorts={FPAL.shorts} socks={FPAL.socks} shoes={FPAL.artemBoots} trim={FPAL.kitTrim} {...p} />
			<KitMarks x={p.x} y={p.y} s={s} num={10} arm={p.armR} captain shoulderW={90} />
		</g>
	);
};

/** Тренер: зелёный костюм, тёмная кепка, усы. */
export const FCoach: React.FC<Pose> = (p) => {
	const s = p.s ?? 1;
	return (
		<g>
			<Char headS={0.86} bodyS={1.1} headDrop={16} shoulderW={96} hair="guy" hairColor="#6b6b6b" mouthS={0.65} eyeColor="#5f6f4f" mustache outfit="track" jacket={FPAL.coachSuit} trim="#fffaf0" pants={FPAL.coachSuit} shoes="#2b2b33" whistle blinkSeed={0.7} {...p} />
			<g transform={`translate(${p.x} ${p.y - HEAD * s}) scale(${s * 0.86})`}>
				<path d="M -116 -40 C -120 -130 -60 -150 0 -150 C 60 -150 120 -130 116 -40 Q 0 -70 -116 -40 Z" fill={FPAL.cap} stroke={OL} strokeWidth={OW} />
				<path d="M 40 -52 Q 120 -60 170 -30 Q 120 -22 60 -34 Z" fill={FPAL.cap} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
				<circle cx={0} cy={-148} r={10} fill={FPAL.cap} stroke={OL} strokeWidth={4} />
			</g>
		</g>
	);
};

/** Запасные и игроки команды — всегда одни и те же. */
const MATES: Partial<CharProps>[] = [
	{hair: 'buzz', hairColor: '#2b211d', blinkSeed: 0.3},
	{hair: 'guy', hairColor: '#c98c55', glasses: false, blinkSeed: 3.6},
	{hair: 'neat', hairColor: '#6b4a32', blinkSeed: 2.0},
];
export const Mate: React.FC<Pose & {i: number; num: number}> = ({i, num, ...p}) => (
	<g>
		<Char {...TEEN} shoulderW={84} outfit="tee" jacket={FPAL.kit} shorts={FPAL.shorts} socks={FPAL.socks} shoes="#2b2b33" trim={FPAL.kitTrim} {...MATES[i]} {...p} />
		<KitMarks x={p.x} y={p.y} s={p.s ?? 1} num={num} arm={p.armR} shoulderW={84} />
	</g>
);

/** Sitting on a bench: body from the preset, legs hang down from the seat (hx, hy = seat point). */
export const Seated: React.FC<{hx: number; hy: number; s: number; children: (feetY: number) => React.ReactNode; socks?: string; shoes?: string}> = ({hx, hy, s, children, socks = FPAL.socks, shoes = '#2b2b33'}) => {
	const id = `seat${Math.round(hx)}${Math.round(hy)}`;
	return (
		<g>
			<clipPath id={id}>
				<rect x={hx - 400} y={hy - 1400} width={800} height={1400 + 26 * s} />
				<rect x={hx - 400} y={hy} width={400 - 96 * s} height={500} />
				<rect x={hx + 96 * s} y={hy} width={400 - 96 * s} height={500} />
			</clipPath>
			{[-1, 1].map((k) => (
				<g key={k}>
					<path d={`M ${hx + k * 40 * s} ${hy + 20 * s} L ${hx + k * 46 * s} ${hy + 190 * s}`} stroke={OL} strokeWidth={56 * s} strokeLinecap="round" />
					<path d={`M ${hx + k * 40 * s} ${hy + 20 * s} L ${hx + k * 46 * s} ${hy + 190 * s}`} stroke={socks} strokeWidth={42 * s} strokeLinecap="round" />
					<ellipse cx={hx + k * 56 * s} cy={hy + 200 * s} rx={44 * s} ry={22 * s} fill={shoes} stroke={OL} strokeWidth={OW} />
				</g>
			))}
			<g clipPath={`url(#${id})`}>{children(hy + 230 * s)}</g>
			<rect x={hx - 96 * s} y={hy - 30 * s} width={192 * s} height={66 * s} rx={16 * s} fill={FPAL.shorts} stroke={OL} strokeWidth={OW} />
		</g>
	);
};

export const Ball: React.FC<{x: number; y: number; r?: number; spin?: number}> = ({x, y, r = 30, spin = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${spin})`}>
		<circle r={r} fill="#fffaf0" stroke={OL} strokeWidth={OW * 0.8} />
		<path d={`M 0 ${-r * 0.42} L ${r * 0.4} ${-r * 0.13} L ${r * 0.25} ${r * 0.34} L ${-r * 0.25} ${r * 0.34} L ${-r * 0.4} ${-r * 0.13} Z`} fill={OL} />
		{[0, 72, 144, 216, 288].map((a) => (
			<line key={a} x1={0} y1={-r * 0.42} x2={0} y2={-r} stroke={OL} strokeWidth={3} transform={`rotate(${a})`} />
		))}
	</g>
);

// ================================================================== SETS
/** Старое поле за гаражами, вечер, один фонарь. */
export const Garages: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#1d2b4f" />
		{Array.from({length: 36}).map((_, i) => (
			<circle key={i} cx={hash(i) * 1080} cy={hash(i + 3) * 560 + 40} r={2 + hash(i + 7) * 3} fill="#fff6c8" opacity={0.35 + 0.6 * Math.abs(Math.sin(t * 1.6 + i))} />
		))}
		<circle cx={860} cy={220} r={70} fill="#fff1c0" stroke={OL} strokeWidth={OW} />
		<circle cx={835} cy={200} r={16} fill="#f3d98a" />
		{/* panel houses far away */}
		{[0, 1, 2].map((i) => (
			<g key={i}>
				<rect x={-30 + i * 380} y={480 + (i % 2) * 60} width={320} height={520} fill="#2a3a63" stroke={OL} strokeWidth={5} />
				{Array.from({length: 12}).map((_, w) => (
					<rect key={w} x={-6 + i * 380 + (w % 4) * 76} y={510 + (i % 2) * 60 + Math.floor(w / 4) * 90} width={46} height={56} rx={4} fill={hash(i * 13 + w) > 0.5 ? '#ffd36a' : '#3d4f80'} stroke={OL} strokeWidth={4} />
				))}
			</g>
		))}
		{/* garages */}
		{Array.from({length: 6}).map((_, i) => {
			const col = ['#7a6a5a', '#5f7f6a', '#6f7f9a', '#9c6338', '#7a6a5a', '#5b6f8f'][i];
			const x = i * 190 - 40;
			return (
				<g key={i}>
					<rect x={x} y={860} width={190} height={300} fill="#c9c4bd" stroke={OL} strokeWidth={OW} />
					<rect x={x + 18} y={900} width={154} height={260} fill={col} stroke={OL} strokeWidth={5} />
					{Array.from({length: 9}).map((__, k) => (
						<line key={k} x1={x + 18} y1={920 + k * 28} x2={x + 172} y2={920 + k * 28} stroke="#000" strokeWidth={3} opacity={0.2} />
					))}
					<rect x={x - 6} y={846} width={202} height={22} fill="#8a8f99" stroke={OL} strokeWidth={5} />
				</g>
			);
		})}
		{/* a chalk target drawn on a garage door */}
		<g transform="translate(436 1010)" opacity={0.85}>
			<circle r={44} fill="none" stroke="#fffaf0" strokeWidth={6} />
			<circle r={20} fill="none" stroke="#fffaf0" strokeWidth={6} />
		</g>
		{/* ground: patchy grass and dirt */}
		<rect x={0} y={1150} width={1080} height={770} fill="#5f9e55" stroke={OL} strokeWidth={OW} />
		{[
			[200, 1500, 160, 50],
			[700, 1420, 200, 46],
			[520, 1700, 240, 60],
			[900, 1760, 140, 40],
		].map(([x, y, rx, ry], i) => (
			<ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#a88a5a" stroke={OL} strokeWidth={4} />
		))}
		{Array.from({length: 18}).map((_, i) => {
			const x = hash(i + 40) * 1080;
			const y = 1180 + hash(i + 50) * 700;
			const sway = Math.sin(t * 2 + i) * 3;
			return <path key={i} d={`M ${x - 12} ${y} L ${x - 8 + sway} ${y - 22} L ${x - 2} ${y} M ${x} ${y} L ${x + 4 + sway} ${y - 28} L ${x + 8} ${y} M ${x + 8} ${y} L ${x + 14 + sway} ${y - 18} L ${x + 16} ${y}`} fill="#4e8a46" stroke={OL} strokeWidth={3} strokeLinejoin="round" />;
		})}
		{/* old goal: white posts with rust, saggy net */}
		<g>
			{Array.from({length: 9}).map((_, i) => (
				<line key={i} x1={150 + i * 50} y1={1010} x2={190 + i * 44} y2={1210} stroke="#c9c4bd" strokeWidth={3} />
			))}
			{Array.from({length: 4}).map((_, i) => (
				<line key={i} x1={150} y1={1060 + i * 45} x2={590} y2={1060 + i * 45} stroke="#c9c4bd" strokeWidth={3} />
			))}
			<rect x={130} y={990} width={24} height={300} fill="#f4efe4" stroke={OL} strokeWidth={5} />
			<rect x={586} y={990} width={24} height={300} fill="#f4efe4" stroke={OL} strokeWidth={5} />
			<rect x={130} y={980} width={480} height={24} fill="#f4efe4" stroke={OL} strokeWidth={5} />
			<circle cx={142} cy={1120} r={8} fill="#b5654a" />
			<circle cx={420} cy={992} r={7} fill="#b5654a" />
			<circle cx={598} cy={1220} r={9} fill="#b5654a" />
		</g>
		{/* fence, bushes with flowers, bin, puddle, a cat on the garage roof */}
		{Array.from({length: 9}).map((_, i) => (
			<rect key={i} x={640 + i * 50} y={1080} width={34} height={90} rx={4} fill="#9c6338" stroke={OL} strokeWidth={4} />
		))}
		<rect x={630} y={1100} width={450} height={14} fill="#7a4a2a" stroke={OL} strokeWidth={3} />
		{[[40, 1200], [620, 1185], [1010, 1210]].map(([x, y], i) => (
			<g key={i}>
				<ellipse cx={x} cy={y} rx={80} ry={46} fill="#4e8a46" stroke={OL} strokeWidth={OW} />
				<ellipse cx={x + 40} cy={y - 26} rx={50} ry={34} fill="#5f9e55" stroke={OL} strokeWidth={5} />
				{[0, 1, 2, 3].map((f) => (
					<circle key={f} cx={x - 50 + f * 34} cy={y - 10 + (f % 2) * 18} r={7} fill={['#f2c230', '#fffaf0', '#d9483b', '#e8a93a'][f]} stroke={OL} strokeWidth={2} />
				))}
			</g>
		))}
		<g transform="translate(760 1250)">
			<rect x={-40} y={-90} width={80} height={96} rx={6} fill="#5f7f6a" stroke={OL} strokeWidth={5} />
			<rect x={-46} y={-100} width={92} height={18} rx={4} fill="#4e6b58" stroke={OL} strokeWidth={4} />
			<path d="M 20 -100 L 40 -130 L 52 -110" fill="#fffaf0" stroke={OL} strokeWidth={3} />
		</g>
		<ellipse cx={330} cy={1620} rx={150} ry={34} fill="#6f9ad0" opacity={0.55} />
		<ellipse cx={330} cy={1620} rx={60} ry={10} fill="#fff1c0" opacity={0.45} />
		<g transform="translate(300 846)">
			<ellipse cx={0} cy={-26} rx={40} ry={26} fill="#3a3f55" stroke={OL} strokeWidth={5} />
			<circle cx={34} cy={-50} r={22} fill="#3a3f55" stroke={OL} strokeWidth={5} />
			<path d="M 22 -68 L 26 -82 L 34 -70 M 40 -70 L 48 -82 L 50 -66" fill="#3a3f55" stroke={OL} strokeWidth={4} />
			<circle cx={30} cy={-52} r={4} fill="#d6f06a" />
			<circle cx={42} cy={-52} r={4} fill="#d6f06a" />
			<path d={`M -38 -20 Q -70 ${-40 + Math.sin(t * 3) * 20} -60 -70`} fill="none" stroke={OL} strokeWidth={14} strokeLinecap="round" />
			<path d={`M -38 -20 Q -70 ${-40 + Math.sin(t * 3) * 20} -60 -70`} fill="none" stroke="#3a3f55" strokeWidth={8} strokeLinecap="round" />
		</g>
		{/* moths around the lamp */}
		{[0, 1, 2].map((i) => (
			<circle key={i} cx={830 + Math.sin(t * (4 + i) + i * 2) * 40} cy={690 + Math.cos(t * (5 + i) + i) * 24} r={4} fill="#fff6c8" />
		))}
		{/* street lamp + light cone */}
		<rect x={900} y={700} width={22} height={600} fill="#3a3f55" stroke={OL} strokeWidth={5} />
		<path d="M 910 710 Q 910 660 850 660 L 830 660" fill="none" stroke="#3a3f55" strokeWidth={16} />
		<path d="M 790 660 L 870 660 L 860 690 L 800 690 Z" fill="#3a3f55" stroke={OL} strokeWidth={5} />
		<path d="M 800 690 L 420 1800 L 1080 1800 L 1080 1500 L 860 690 Z" fill="#fff1c0" opacity={0.13 + 0.015 * Math.sin(t * 9)} />
		{/* bag, bottle, tyre */}
		<g transform="translate(960 1480)">
			<rect x={-70} y={-40} width={140} height={74} rx={30} fill="#24324f" stroke={OL} strokeWidth={OW} />
			<rect x={-70} y={-10} width={140} height={12} fill={C.red} />
		</g>
		<rect x={850} y={1420} width={30} height={70} rx={8} fill="#6f9ad0" stroke={OL} strokeWidth={5} />
		<g transform="translate(90 1320)">
			<ellipse rx={70} ry={34} fill="#2b2b33" stroke={OL} strokeWidth={OW} />
			<ellipse rx={32} ry={14} fill="#5f9e55" stroke={OL} strokeWidth={5} />
		</g>
	</g>
);

/** Стадион: трибуны, прожекторы, поле, скамейка запасных под козырьком. */
export const Stadium: React.FC<{t: number; bench?: boolean}> = ({t, bench = true}) => (
	<g>
		<rect width={1080} height={1920} fill="#1d2b4f" />
		{/* floodlights */}
		{[120, 960].map((x, i) => (
			<g key={i}>
				<rect x={x - 8} y={120} width={16} height={520} fill="#3a3f55" stroke={OL} strokeWidth={4} />
				<rect x={x - 70} y={70} width={140} height={70} rx={8} fill="#3a3f55" stroke={OL} strokeWidth={5} />
				{[0, 1, 2].map((k) => (
					<circle key={k} cx={x - 44 + k * 44} cy={105} r={16} fill="#fffbe6" />
				))}
				<circle cx={x} cy={105} r={150} fill="#fff6c8" opacity={0.12} />
			</g>
		))}
		{/* stands with crowd */}
		<path d="M -20 300 L 1100 300 L 1100 760 L -20 760 Z" fill="#3a3f55" stroke={OL} strokeWidth={OW} />
		{Array.from({length: 7}).map((_, r) =>
			Array.from({length: 26}).map((__, c) => {
				const col = ['#d9483b', '#f2c230', '#fffaf0', '#6f9ad0', '#f2c230', '#e8a93a'][Math.floor(hash(r * 31 + c) * 6)];
				const bounce = Math.sin(t * 6 + c * 0.7 + r) * 3;
				return <circle key={`${r}-${c}`} cx={20 + c * 42 + (r % 2) * 21} cy={330 + r * 60 + bounce} r={15} fill={col} stroke={OL} strokeWidth={3} />;
			}),
		)}
		{/* waving flags in the crowd */}
		{[150, 420, 700, 930].map((x, i) => (
			<g key={i}>
				<line x1={x} y1={560} x2={x} y2={420} stroke={OL} strokeWidth={6} />
				<path d={`M ${x} 420 Q ${x + 40} ${410 + Math.sin(t * 6 + i) * 12} ${x + 80} 420 L ${x + 80} 470 Q ${x + 40} ${460 + Math.sin(t * 6 + i) * 12} ${x} 470 Z`} fill={i % 2 ? '#24324f' : '#f2c230'} stroke={OL} strokeWidth={4} />
			</g>
		))}
		{/* ad boards (no brands) */}
		{Array.from({length: 6}).map((_, i) => (
			<g key={i}>
				<rect x={i * 180} y={760} width={180} height={80} fill={i % 2 ? '#d9483b' : '#24324f'} stroke={OL} strokeWidth={5} />
				<circle cx={i * 180 + 50} cy={800} r={18} fill="#fffaf0" />
				<rect x={i * 180 + 80} y={790} width={70} height={18} rx={6} fill="#fffaf0" />
			</g>
		))}
		{/* pitch with mowing stripes */}
		<rect x={0} y={840} width={1080} height={1080} fill="#5f9e55" stroke={OL} strokeWidth={OW} />
		{Array.from({length: 6}).map((_, i) => (
			<rect key={i} x={0} y={840 + i * 180} width={1080} height={90} fill="#7dbb6a" opacity={0.6} />
		))}
		<path d="M 0 1000 L 1080 1000" stroke="#fffaf0" strokeWidth={8} opacity={0.85} />
		<ellipse cx={540} cy={1180} rx={260} ry={70} fill="none" stroke="#fffaf0" strokeWidth={8} opacity={0.85} />
		{bench && (
			<g>
				{/* kit bags, cones, towels, first-aid box */}
				<rect x={70} y={1250} width={120} height={60} rx={20} fill="#24324f" stroke={OL} strokeWidth={5} />
				<rect x={70} y={1270} width={120} height={10} fill={C.red} />
				{[0, 1, 2].map((i) => (
					<path key={i} d={`M ${860 + i * 34} 1300 L ${876 + i * 34} 1250 L ${892 + i * 34} 1300 Z`} fill="#e8a93a" stroke={OL} strokeWidth={4} />
				))}
				<rect x={950} y={1250} width={70} height={50} rx={6} fill="#fffaf0" stroke={OL} strokeWidth={5} />
				<path d="M 985 1262 L 985 1288 M 972 1275 L 998 1275" stroke={C.red} strokeWidth={8} />
				<path d="M 300 1120 Q 320 1160 300 1200 L 330 1200 Q 350 1160 330 1120 Z" fill="#fffaf0" stroke={OL} strokeWidth={4} />
				{/* dugout: bench + roof */}
				<rect x={60} y={1120} width={960} height={36} rx={10} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
				{[100, 980].map((x, i) => (
					<rect key={i} x={x - 10} y={1156} width={20} height={130} fill="#3a3f55" stroke={OL} strokeWidth={4} />
				))}
			</g>
		)}
	</g>
);

/** Козырёк скамейки — поверх сидящих. */
export const DugoutRoof: React.FC = () => (
	<g>
		<path d="M 20 560 L 1060 560 L 1080 640 L 0 640 Z" fill="#9fd0e8" opacity={0.55} stroke={OL} strokeWidth={OW} />
		{[60, 1020].map((x, i) => (
			<rect key={i} x={x - 10} y={640} width={20} height={520} fill="#c9c4bd" stroke={OL} strokeWidth={5} />
		))}
	</g>
);

export const WaterCrate: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		{[0, 1, 2, 3].map((i) => (
			<g key={i}>
				<rect x={-70 + i * 36} y={-110} width={28} height={70} rx={8} fill="#9fd0e8" stroke={OL} strokeWidth={4} />
				<rect x={-64 + i * 36} y={-122} width={16} height={14} rx={3} fill="#2f5fa8" stroke={OL} strokeWidth={3} />
			</g>
		))}
		<rect x={-84} y={-60} width={168} height={70} rx={8} fill={C.red} stroke={OL} strokeWidth={OW} />
		{[0, 1, 2].map((i) => (
			<rect key={i} x={-64 + i * 46} y={-44} width={34} height={14} rx={5} fill="#a8342b" />
		))}
	</g>
);

// ================================================================== TRIAL FRAMES
const SUB_FIELD = timeWords('Сто ударов в день.', 0.0, 1.6);
const SUB_BENCH = timeWords('Твоя работа — бутылки подавать.', 0.0, 2.2);

/** Пробный кадр 1: вечер, поле за гаражами. Костя один бьёт в перекладину. */
export const FutTrialField: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Garages t={t} />
					{/* ball flying at the crossbar, with motion trail */}
					{[0.6, 0.4, 0.2].map((o, i) => (
						<circle key={i} cx={470 + (i + 1) * 40} cy={1010 + (i + 1) * 46} r={22} fill="#fffaf0" opacity={o * 0.5} />
					))}
					<Ball x={460} y={996} r={30} spin={t * 400} />
					<Kostya x={680} y={1640} s={0.95} kit={false} face="determined" look={-0.8} legL={2} legR={-48} armL={[70, -10]} armR={[46, -30]} />
				</svg>
				<KaraokeLine words={SUB_FIELD} t={t + 0.9} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};

/** Пробный кадр 2: скамейка запасных. Костя сидит с бутылками, капитан смеётся. */
export const FutTrialBench: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Stadium t={t} />
					<FCoach x={920} y={1320} s={0.72} face="think" armL={[40, -120]} armR={[40, -120]} look={-0.6} />
					<Seated hx={180} hy={1150} s={0.72}>{(fy) => <Mate i={0} num={4} x={180} y={fy} s={0.72} face="laugh" armL={[20, -30]} armR={[30, -80]} />}</Seated>
					<Seated hx={400} hy={1150} s={0.76} shoes={FPAL.kostyaBoots}>
						{(fy) => <Kostya x={400} y={fy} s={0.76} face="calm" look={0.5} armL={[14, -20]} armR={[24, -120]} />}
					</Seated>
					<WaterCrate x={540} y={1300} />
					<Artem x={720} y={1600} s={0.9} face="laugh" look={-0.8} armL={[96, -6]} armR={[20, -40]} />
					<Mate i={1} num={7} x={880} y={1560} s={0.8} face="smile" look={-0.6} armL={[12, -10]} armR={[30, -110]} />
					<DugoutRoof />
					<NameTag name="Костя" role="№17, запасной" from={0} x={50} y={130} avatar={<Kostya x={0} y={232} s={0.42} />} />
					<NameTag name="Артём" role="капитан" from={0} x={50} y={300} avatar={<Artem x={0} y={232} s={0.42} />} />
				</svg>
				<KaraokeLine words={SUB_BENCH} t={t + 1.3} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
