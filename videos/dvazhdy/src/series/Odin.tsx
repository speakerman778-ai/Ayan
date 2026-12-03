import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx, hash} from '../lib';
import {C, Char, CharProps, Glove, NameTag, OL, OW, Face} from '../cartoon/parts';
import {KaraokeLine, timeWords} from '../subs/Karaoke';

// ================================================================== CHARACTER BIBLE
// Single source of truth: every shot builds the heroes from these presets,
// so faces, hair, proportions and gloves can never drift between shots.

export const PAL = {
	matHair: '#2b211d',
	matHoodie: '#3a4150',
	matJeans: '#2a3142',
	matTank: '#24324f',
	matShorts: '#1f1f26',
	matGlove: '#2f5fa8',
	vladHair: '#e0b048',
	vladBomber: '#d9483b',
	vladJeans: '#8fb0d6',
	vladTank: '#f4efe4',
	vladShorts: '#d9483b',
	vladGlove: '#c8302a',
	coach: '#2b2b33',
	sneaker: '#fffaf0',
	boot: '#2b2b33',
};

type Pose = Partial<CharProps>;

/** Матвей — тихий, спокойный. Тёмная аккуратная стрижка с пробором, чуть шире в плечах. */
export const Matvey: React.FC<Pose & {x: number; y: number; gym?: boolean}> = ({gym = false, ...p}) => (
	<Char
		headS={0.84}
		bodyS={1.1}
		headDrop={14}
		shoulderW={90}
		hair="neat"
		hairColor={PAL.matHair}
		face="calm"
		blinkSeed={1.3}
		{...(gym
			? {outfit: 'tank', jacket: PAL.matTank, trim: C.white, shorts: PAL.matShorts, shoes: PAL.boot, gloves: PAL.matGlove, wraps: true}
			: {outfit: 'hoodie', jacket: PAL.matHoodie, trim: '#c9c4bd', pants: PAL.matJeans, shoes: '#24242b'})}
		{...p}
	/>
);

/** Влад — задира. Светлый кок-квифф с выбритыми висками, цепочка, красный бомбер. */
export const Vlad: React.FC<Pose & {x: number; y: number; gym?: boolean}> = ({gym = false, ...p}) => (
	<Char
		headS={0.84}
		bodyS={1.08}
		headDrop={14}
		shoulderW={82}
		hair="quiff"
		hairColor={PAL.vladHair}
		face="smirk"
		blinkSeed={2.7}
		{...(gym
			? {outfit: 'tank', jacket: PAL.vladTank, trim: C.red, shorts: PAL.vladShorts, shoes: PAL.sneaker, gloves: PAL.vladGlove, wraps: false}
			: {outfit: 'bomber', jacket: PAL.vladBomber, trim: C.white, pants: PAL.vladJeans, shoes: PAL.sneaker, chain: true})}
		{...p}
	/>
);

/** Тренер Петрович: седые виски, усы, чёрный спортивный костюм, свисток. */
export const Coach: React.FC<Pose & {x: number; y: number}> = (p) => (
	<Char headS={0.86} bodyS={1.1} headDrop={16} shoulderW={96} hair="boss" mustache outfit="track" jacket={PAL.coach} trim={C.white} pants={PAL.coach} shoes={PAL.boot} whistle blinkSeed={0.4} {...p} />
);

/** Друзья Влада — всегда одни и те же трое. */
export const FRIENDS: Pose[] = [
	{hair: 'buzz', hairColor: '#6b4a32', outfit: 'hoodie', jacket: '#5f9e55', trim: '#fffaf0', pants: '#3d4a66', shoes: PAL.sneaker, blinkSeed: 0.9},
	{hair: 'boy', hairColor: '#2b211d', outfit: 'bomber', jacket: '#2b2b33', trim: '#e8a93a', pants: '#4a4f5c', shoes: PAL.sneaker, blinkSeed: 3.1},
	{hair: 'guy', hairColor: '#9c6338', outfit: 'tee', jacket: '#e8a93a', pants: '#3d4a66', shoes: '#d9483b', blinkSeed: 1.9},
	{hair: 'neat', hairColor: '#c98c55', outfit: 'jacket', jacket: '#7a6a5a', pants: '#2a3142', shoes: '#24242b', glasses: true, blinkSeed: 2.2},
	{hair: 'buzz', hairColor: '#2b211d', outfit: 'track', jacket: '#2f5fa8', trim: '#fffaf0', pants: '#2f5fa8', shoes: PAL.sneaker, blinkSeed: 0.5},
];
export const Friend: React.FC<Pose & {x: number; y: number; i: number}> = ({i, ...p}) => (
	<Char headS={0.84} bodyS={1.06} headDrop={14} {...FRIENDS[i]} {...p} />
);

// guard: upper arm slightly out, forearm up to the chin
export const GUARD: {armL: [number, number]; armR: [number, number]} = {armL: [24, -168], armR: [24, -168]};

// ================================================================== SETS
export const Corridor: React.FC<{t: number}> = ({t}) => {
	const wall = '#efe0c2';
	return (
		<g>
			<rect width={1080} height={1920} fill={wall} />
			{/* ceiling + light panels */}
			<rect x={0} y={0} width={1080} height={150} fill="#e2d2b6" stroke={OL} strokeWidth={OW} />
			{[140, 540, 940].map((x, i) => (
				<g key={i}>
					<rect x={x - 130} y={110} width={260} height={30} rx={8} fill="#fff6d8" stroke={OL} strokeWidth={5} />
					<path d={`M ${x - 130} 140 L ${x - 220} 700 L ${x + 220} 700 L ${x + 130} 140 Z`} fill="#fff6d8" opacity={0.12 + (i === 2 ? 0.04 * Math.sin(t * 20) * (Math.sin(t * 1.3) > 0.8 ? 1 : 0) : 0)} />
				</g>
			))}
			{/* windows with afternoon sky */}
			{[0, 1].map((i) => (
				<g key={i} transform={`translate(${80 + i * 520} 210)`}>
					<rect width={380} height={300} rx={10} fill="#9fd0e8" stroke={OL} strokeWidth={OW} />
					<circle cx={300} cy={80} r={34} fill="#fff1c0" opacity={i ? 0 : 1} />
					<path d={`M ${20 + ((t * 8) % 60)} 120 q 30 -30 60 0 q 30 -20 50 0 Z`} fill="#fff" opacity={0.9} />
					<path d="M 0 220 q 60 -60 120 -20 q 60 -50 130 0 q 50 -40 130 10 L 380 300 L 0 300 Z" fill="#7dbb6a" />
					<line x1={190} y1={0} x2={190} y2={300} stroke={OL} strokeWidth={OW} />
					<line x1={0} y1={150} x2={380} y2={150} stroke={OL} strokeWidth={OW} />
					<rect x={-14} y={290} width={408} height={24} rx={6} fill={C.wood} stroke={OL} strokeWidth={5} />
				</g>
			))}
			{/* plant on the sill */}
			<g transform="translate(520 500)">
				<rect x={-26} y={-50} width={52} height={50} rx={8} fill={C.red} stroke={OL} strokeWidth={5} />
				{[-1, 0, 1].map((k) => (
					<ellipse key={k} cx={k * 26} cy={-80 - (k === 0 ? 20 : 0)} rx={18} ry={36} transform={`rotate(${k * 30 + Math.sin(t * 1.5) * 3} ${k * 26} -50)`} fill="#5f9e55" stroke={OL} strokeWidth={4} />
				))}
			</g>
			{/* notice board */}
			<g transform="translate(470 560)">
				<rect width={140} height={0} />
			</g>
			{/* lockers row */}
			<rect x={0} y={600} width={1080} height={700} fill="#d6cbb4" />
			{Array.from({length: 9}).map((_, i) => {
				const x = i * 124 - 20;
				const col = i % 3 === 0 ? '#6f9ad0' : i % 3 === 1 ? '#5b8fc4' : '#6f9ad0';
				const open = i === 6;
				return (
					<g key={i}>
						<rect x={x} y={620} width={116} height={660} rx={6} fill={col} stroke={OL} strokeWidth={OW} />
						{[0, 1, 2, 3].map((k) => (
							<rect key={k} x={x + 30} y={660 + k * 16} width={56} height={6} rx={3} fill="#3d5f8f" />
						))}
						<rect x={x + 84} y={900} width={14} height={50} rx={5} fill="#d6d9de" stroke={OL} strokeWidth={4} />
						<rect x={x + 36} y={1200} width={44} height={28} rx={4} fill="#fffaf0" stroke={OL} strokeWidth={3} />
						<text x={x + 58} y={1222} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={20} fill={OL}>
							{20 + i}
						</text>
						{open && <rect x={x + 6} y={626} width={30} height={648} fill="#3d4a66" opacity={0.6} />}
					</g>
				);
			})}
			{/* stickers/posters */}
			<g transform="translate(210 760) rotate(-4)">
				<rect width={100} height={70} rx={6} fill="#f2c230" stroke={OL} strokeWidth={4} />
				<path d="M 20 45 L 40 22 L 58 40 L 80 18" fill="none" stroke={OL} strokeWidth={5} strokeLinecap="round" />
			</g>
			<g transform="translate(830 720) rotate(5)">
				<circle r={34} fill={C.red} stroke={OL} strokeWidth={4} />
				<path d="M -14 0 L -2 12 L 16 -12" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
			</g>
			{/* floor: polished tiles with reflections */}
			<rect x={0} y={1280} width={1080} height={640} fill="#c9b99a" stroke={OL} strokeWidth={OW} />
			{Array.from({length: 7}).map((_, r) =>
				Array.from({length: 9}).map((__, c) => ((r + c) % 2 ? <rect key={`${r}-${c}`} x={c * 130 - (r * 30) % 130} y={1290 + r * 95} width={130} height={95} fill="#bcab8a" /> : null)),
			)}
			{[140, 540, 940].map((x, i) => (
				<ellipse key={i} cx={x} cy={1420} rx={150} ry={26} fill="#fff6d8" opacity={0.22} />
			))}
			<rect x={0} y={1280} width={1080} height={20} fill="#9c8a6a" />
		</g>
	);
};

export const Gym: React.FC<{t: number}> = ({t}) => (
	<g>
		{/* brick wall */}
		<rect width={1080} height={1920} fill="#b5654a" />
		{Array.from({length: 26}).map((_, r) =>
			Array.from({length: 8}).map((__, c) => (
				<rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75 + 3} y={r * 52 + 3} width={144} height={46} rx={6} fill={hash(r * 9 + c) > 0.7 ? '#a85a40' : '#bd6e52'} />
			)),
		)}
		{/* banner */}
		<g transform="translate(540 190)">
			<rect x={-330} y={-70} width={660} height={140} rx={12} fill="#1d2b4f" stroke={OL} strokeWidth={OW} />
			<rect x={-330} y={-70} width={30} height={140} fill={C.red} stroke={OL} strokeWidth={OW} />
			<text x={20} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={88} letterSpacing={18} fill="#f2c230">
				БОКС
			</text>
		</g>
		{/* mirror wall with reflections */}
		<rect x={640} y={330} width={420} height={640} rx={10} fill="#cfe2e8" stroke={OL} strokeWidth={OW} />
		<path d="M 700 360 L 760 360 L 680 940 L 660 940 Z M 800 360 L 820 360 L 740 940 L 720 940 Z" fill="#fff" opacity={0.45} />
		{/* reflected heavy bag in mirror */}
		<g opacity={0.35} transform={`translate(950 400) rotate(${Math.sin(t * 2 + 1) * 2} 0 0)`}>
			<line x1={0} y1={-40} x2={0} y2={20} stroke={OL} strokeWidth={5} />
			<rect x={-50} y={20} width={100} height={300} rx={40} fill="#2b2b33" />
		</g>
		{/* hanging lamps */}
		{[200, 540, 880].map((x, i) => (
			<g key={i}>
				<line x1={x} y1={0} x2={x} y2={300} stroke={OL} strokeWidth={5} />
				<path d={`M ${x - 60} 340 L ${x - 30} 296 L ${x + 30} 296 L ${x + 60} 340 Z`} fill="#3a3f55" stroke={OL} strokeWidth={5} />
				<path d={`M ${x - 60} 340 L ${x - 260} 1100 L ${x + 260} 1100 L ${x + 60} 340 Z`} fill="#ffe7a8" opacity={0.13 + 0.02 * Math.sin(t * 3 + i)} />
				<ellipse cx={x} cy={342} rx={30} ry={8} fill="#fff6c8" />
			</g>
		))}
		{/* heavy bags, swinging gently */}
		{[
			[120, '#d9483b'],
			[470, '#2b2b33'],
		].map(([x, col], i) => (
			<g key={i} transform={`rotate(${Math.sin(t * 2 + i * 2) * 2.2} ${x} 330)`}>
				<line x1={x as number} y1={330} x2={x as number} y2={420} stroke="#8a8f99" strokeWidth={6} />
				<rect x={(x as number) - 62} y={420} width={124} height={380} rx={46} fill={col as string} stroke={OL} strokeWidth={OW} />
				<rect x={(x as number) - 62} y={470} width={124} height={22} fill="#fff" opacity={0.25} />
				<rect x={(x as number) - 62} y={730} width={124} height={22} fill="#fff" opacity={0.25} />
			</g>
		))}
		{/* rack: gloves pegs + bench + bottles */}
		<g transform="translate(560 900) scale(0.8)">
			<rect x={-110} y={0} width={220} height={20} rx={6} fill={C.wood} stroke={OL} strokeWidth={5} />
			<Glove x={-60} y={22} ang={0} w={30} color="#5f9e55" />
			<Glove x={0} y={22} ang={0} w={30} color="#2b2b33" />
			<Glove x={60} y={22} ang={0} w={30} color="#e8a93a" />
		</g>
		{/* ring */}
		<rect x={0} y={1000} width={1080} height={920} fill="#3a3f55" />
		<path d="M -40 1080 L 1120 1080 L 1120 1920 L -40 1920 Z" fill="#6f9ad0" stroke={OL} strokeWidth={OW} />
		<path d="M -40 1080 L 1120 1080" stroke="#4d73a8" strokeWidth={30} />
		{Array.from({length: 7}).map((_, i) => (
			<line key={i} x1={i * 180} y1={1095} x2={i * 180 - 120} y2={1920} stroke="#6488bd" strokeWidth={5} />
		))}
		{/* canvas logo */}
		<ellipse cx={540} cy={1560} rx={320} ry={80} fill="none" stroke="#fff" strokeWidth={10} opacity={0.35} />
		{/* corner posts */}
		{[30, 1050].map((x, i) => (
			<rect key={i} x={x - 26} y={680} width={52} height={420} rx={10} fill={i ? '#2f5fa8' : C.red} stroke={OL} strokeWidth={OW} />
		))}
	</g>
);

/** Ring ropes on the far side of the ring, drawn behind the fighters so faces stay clear. */
export const Ropes: React.FC<{t: number}> = ({t}) => (
	<g>
		{[0, 1, 2].map((r) => {
			const y = 760 + r * 110;
			const sag = 10 + Math.sin(t * 3 + r) * 2;
			const col = r === 0 ? C.red : r === 1 ? '#fffaf0' : '#2f5fa8';
			const d = `M 30 ${y} Q 540 ${y + sag} 1050 ${y}`;
			return (
				<g key={r}>
					<path d={d} fill="none" stroke={OL} strokeWidth={30} />
					<path d={d} fill="none" stroke={col} strokeWidth={16} />
				</g>
			);
		})}
	</g>
);

// ================================================================== CHARACTER SHEETS
const SheetTitle: React.FC<{name: string; role: string; color: string}> = ({name, role, color}) => (
	<g>
		<rect x={40} y={40} width={1000} height={150} rx={18} fill={C.paper} stroke={OL} strokeWidth={OW} />
		<rect x={40} y={40} width={34} height={150} rx={10} fill={color} stroke={OL} strokeWidth={OW} />
		<text x={110} y={112} fontFamily="Inter" fontWeight={900} fontSize={68} fill={OL}>
			{name}
		</text>
		<text x={112} y={162} fontFamily="Inter" fontWeight={600} fontSize={34} fill={C.red}>
			{role}
		</text>
	</g>
);

const Label: React.FC<{x: number; y: number; text: string; size?: number}> = ({x, y, text, size = 30}) => (
	<text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={size} fill={OL}>
		{text}
	</text>
);

/** Face-only crop of a hero: big head centred at (x, y). */
const Head: React.FC<{who: 'm' | 'v'; face: Face; x: number; y: number; s?: number}> = ({who, face, x, y, s = 0.72}) => {
	const id = `h${who}${face}${x}`;
	const H = who === 'm' ? Matvey : Vlad;
	return (
		<g>
			<clipPath id={id}>
				<circle cx={x} cy={y} r={92} />
			</clipPath>
			<circle cx={x} cy={y} r={92} fill={who === 'm' ? '#cfe2e8' : '#f3d9b0'} />
			<g clipPath={`url(#${id})`}>
				{/* head centre for these presets sits ~ (0, -650) in body space */}
				<H x={x} y={y + 565 * s + 8} s={s} face={face} look={face === 'think' ? 0.6 : 0} />
			</g>
			<circle cx={x} cy={y} r={92} fill="none" stroke={OL} strokeWidth={OW} />
		</g>
	);
};

const SheetBody: React.FC<{who: 'm' | 'v'; t: number}> = ({who, t}) => {
	const H = who === 'm' ? Matvey : Vlad;
	const faces: Face[] = who === 'm' ? ['calm', 'neutral', 'determined', 'think'] : ['smirk', 'laugh', 'shock', 'sad'];
	const faceNames = who === 'm' ? ['спокоен', 'обычный', 'собран', 'думает'] : ['насмешка', 'хохот', 'удивление', 'растерян'];
	const glove = who === 'm' ? PAL.matGlove : PAL.vladGlove;
	return (
		<g>
			<rect width={1080} height={1920} fill="#efe0c2" />
			{Array.from({length: 20}).map((_, i) => (
				<line key={i} x1={0} y1={i * 100} x2={1080} y2={i * 100} stroke="#e2d2b6" strokeWidth={3} />
			))}
			<SheetTitle
				name={who === 'm' ? 'МАТВЕЙ' : 'ВЛАД'}
				role={who === 'm' ? 'главный герой · 18 лет · всегда один' : 'задира · 18 лет · всегда с друзьями'}
				color={who === 'm' ? '#2f5fa8' : C.red}
			/>
			{/* full body: school + gym, same height line */}
			<line x1={60} y1={1100} x2={1020} y2={1100} stroke={OL} strokeWidth={4} strokeDasharray="14 10" opacity={0.4} />
			<H x={280} y={1100} s={1.22} />
			<H x={800} y={1100} s={1.22} gym armL={GUARD.armL} armR={GUARD.armR} face={who === 'm' ? 'determined' : 'smirk'} />
			<Label x={280} y={1150} text="школа" />
			<Label x={800} y={1150} text="зал / спарринг" />
			{/* faces row */}
			{faces.map((f, i) => (
				<g key={f}>
					<Head who={who} face={f} x={150 + i * 260} y={1290} />
					<Label x={150 + i * 260} y={1420} text={faceNames[i]} size={28} />
				</g>
			))}
			{/* glove + wraps close-up */}
			<g transform="translate(0 0)">
				<rect x={60} y={1490} width={960} height={380} rx={18} fill={C.paper} stroke={OL} strokeWidth={OW} />
				<Glove x={210} y={1580} ang={0} w={80} color={glove} wrap={who === 'm'} />
				<Glove x={450} y={1580} ang={0} w={80} color={glove} wrap={who === 'm'} flip />
				<text x={610} y={1600} fontFamily="Inter" fontWeight={800} fontSize={34} fill={OL}>
					{who === 'm' ? 'синие, потёртые' : 'красные, новые'}
				</text>
				<text x={610} y={1650} fontFamily="Inter" fontWeight={600} fontSize={26} fill={OL}>
					белая полоса на манжете
				</text>
				<text x={610} y={1700} fontFamily="Inter" fontWeight={600} fontSize={26} fill={OL}>
					{who === 'm' ? 'белые бинты видны' : 'без бинтов — новичок'}
				</text>
				<text x={610} y={1750} fontFamily="Inter" fontWeight={600} fontSize={26} fill={OL}>
					{who === 'm' ? 'чёрные шорты, тёмная майка' : 'красные шорты, белая майка'}
				</text>
				{who === 'm' && (
					<g>
						{/* scuffs on worn gloves */}
						<path d="M 200 1640 l 14 6 M 450 1650 l 12 -4" stroke="#1d3f73" strokeWidth={5} strokeLinecap="round" />
					</g>
				)}
			</g>
			{/* blinking proof: tiny tick */}
			<circle cx={1040} cy={1890} r={4} fill={OL} opacity={0.2 + 0.2 * Math.sin(t)} />
		</g>
	);
};

export const OdinSheetMatvey: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 1, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<SheetBody who="m" t={t} />
				</svg>
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};

export const OdinSheetVlad: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 1, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<SheetBody who="v" t={t} />
				</svg>
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};

/** Matvey's headphones, aligned to his head (same preset geometry). */
export const Headphones: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y - 565 * s}) scale(${s * 0.84})`}>
		<path d="M -118 -10 C -130 -150 130 -150 118 -10" fill="none" stroke={OL} strokeWidth={26} strokeLinecap="round" />
		<path d="M -118 -10 C -130 -150 130 -150 118 -10" fill="none" stroke="#1a1a20" strokeWidth={12} strokeLinecap="round" />
		<rect x={-140} y={-30} width={44} height={74} rx={16} fill="#1a1a20" stroke={OL} strokeWidth={OW} />
		<rect x={96} y={-30} width={44} height={74} rx={16} fill="#1a1a20" stroke={OL} strokeWidth={OW} />
		<rect x={-132} y={-14} width={10} height={40} rx={4} fill="#2f5fa8" />
		<rect x={122} y={-14} width={10} height={40} rx={4} fill="#2f5fa8" />
	</g>
);

// ================================================================== TRIAL FRAMES
const SUB_CORRIDOR = timeWords('Матвей всегда ходил один.', 0.0, 2.0);
const SUB_RING = timeWords('А теперь попробуй без своих друзей.', 0.0, 2.4);

/** Пробный кадр 1: коридор. Матвей один слева, Влад с компанией справа смеётся. */
export const OdinTrialCorridor: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Corridor t={t} />
					{/* the gang, a bit further back */}
					<Friend i={0} x={640} y={1360} s={0.62} face="laugh" armL={[16, -30]} armR={[40, -90]} />
					<Friend i={2} x={960} y={1370} s={0.62} face="laugh" armR={[150, -40]} />
					<Friend i={1} x={800} y={1400} s={0.66} face="smile" armL={[10, -10]} armR={[80, -110]} />
					<Vlad x={700} y={1500} s={0.74} face="laugh" armL={[100, -10]} armR={[20, -40]} />
					{/* Matvey, alone, foreground left, headphones */}
					<Matvey x={250} y={1620} s={0.86} face="calm" armL={[8, -14]} armR={[30, -110]} legL={-4} legR={10} look={0.3} />
					<Headphones x={250} y={1620} s={0.86} />
					<NameTag name="Матвей" role="всегда один" from={0} x={50} y={130} avatar={<Matvey x={0} y={232} s={0.42} />} />
				</svg>
				<KaraokeLine words={SUB_CORRIDOR} t={t + 1.2} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};

/** Vlad knocked onto the canvas: sitting, legs toward camera, leaning back on a glove. hx,hy = hips on the floor. */
export const VladSitting: React.FC<{hx: number; hy: number; s: number; face: Face; look?: number}> = ({hx, hy, s, face, look = 0}) => {
	const lift = 230 * s; // hips height of the standing preset
	const id = `vsit${hx}`;
	const legs = [-1, 1].map((k) => {
		const fx = hx + k * 96 * s;
		const fy = hy + 120 * s;
		return (
			<g key={k}>
				<path d={`M ${hx + k * 30 * s} ${hy} L ${fx} ${fy}`} stroke={OL} strokeWidth={54 * s} strokeLinecap="round" />
				<path d={`M ${hx + k * 30 * s} ${hy} L ${fx} ${fy}`} stroke={C.skin} strokeWidth={40 * s} strokeLinecap="round" />
				{/* sole toward camera */}
				<ellipse cx={fx + k * 6 * s} cy={fy + 18 * s} rx={34 * s} ry={46 * s} fill={PAL.sneaker} stroke={OL} strokeWidth={OW} />
				<path d={`M ${fx + k * 6 * s - 16 * s} ${fy + 4 * s} h ${32 * s} M ${fx + k * 6 * s - 18 * s} ${fy + 22 * s} h ${36 * s} M ${fx + k * 6 * s - 14 * s} ${fy + 40 * s} h ${28 * s}`} stroke="#c9c4bd" strokeWidth={5} strokeLinecap="round" />
			</g>
		);
	});
	return (
		<g>
			<ellipse cx={hx} cy={hy + 40 * s} rx={190 * s} ry={34 * s} fill="#000" opacity={0.15} />
			<clipPath id={id}>
				<rect x={hx - 400} y={hy - 1200} width={800} height={1200 + 30 * s} />
				<rect x={hx - 400} y={hy} width={400 - 100 * s} height={300} />
				<rect x={hx + 100 * s} y={hy} width={400 - 100 * s} height={300} />
			</clipPath>
			<g clipPath={`url(#${id})`}>
				<Vlad x={hx} y={hy + lift} s={s} gym face={face} armL={[34, 8]} armR={[34, 8]} look={look} headTilt={-6} />
			</g>
			{/* shorts over the hips */}
			<path d={`M ${hx - 92 * s} ${hy - 30 * s} L ${hx + 92 * s} ${hy - 30 * s} L ${hx + 110 * s} ${hy + 50 * s} L ${hx - 110 * s} ${hy + 50 * s} Z`} fill={PAL.vladShorts} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			{legs}
		</g>
	);
};

/** Пробный кадр 2: ринг, развязка. Влад на настиле, тренер остановил спарринг, Матвей стоит спокойно. */
export const OdinTrialRing: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Gym t={t} />
					<Ropes t={t} />
					<Coach x={880} y={1150} s={0.74} face="determined" armL={[96, -6]} armR={[24, -20]} />
					<Matvey x={300} y={1250} s={0.9} gym face="calm" talk={Math.abs(Math.sin(t * 14)) * 0.6} armL={[14, -30]} armR={[14, -30]} look={0.6} />
					<VladSitting hx={720} hy={1270} s={0.84} face="shock" look={-0.8} />
				</svg>
				<KaraokeLine words={SUB_RING} t={t + 1.0} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
