import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx} from '../lib';
import {C, Char, CharProps, NameTag, OL, OW} from '../cartoon/parts';
import {KaraokeLine, timeWords} from '../subs/Karaoke';
import {Ball, FPAL, Garages, Kostya} from './Futbol';
import {Pitch} from './FutFilm';

// ================================================================== «Запасной 2: Без команды»
type Pose = Partial<CharProps> & {x: number; y: number; s?: number};
const TEEN = {headS: 0.84, bodyS: 1.1, headDrop: 14, mouthS: 0.65} as const;

/** Дворовая команда: футболки разного цвета, свои приметы. */
const YARD: Partial<CharProps>[] = [
	{hair: 'buzz', hairColor: '#c98c55', jacket: C.red, shorts: '#3d4a66', socks: '#fffaf0', shoes: '#fffaf0', blinkSeed: 0.4}, // Рыжий
	{hair: 'boy', hairColor: '#2b211d', jacket: '#5f9e55', shorts: '#2b2b33', socks: '#2b2b33', shoes: '#6b4a32', glasses: true, blinkSeed: 1.9}, // Очкарик
	{hair: 'guy', hairColor: '#6b4a32', jacket: '#e8a93a', shorts: '#24324f', socks: '#8fa3bf', shoes: '#2b2b33', blinkSeed: 3.1}, // Длинный
];
export const YardKid: React.FC<Pose & {i: number}> = ({i, ...p}) => <Char {...TEEN} shoulderW={84} outfit="tee" trim="#fffaf0" {...YARD[i]} {...p} />;

/** Артём на воротах академии: зелёная вратарская форма №1, крупные перчатки. */
export const ArtemKeeper: React.FC<Pose> = (p) => {
	const s = p.s ?? 1;
	return (
		<g>
			<Char {...TEEN} shoulderW={90} hair="quiff" hairColor={FPAL.artemHair} eyeColor="#4a3426" face="determined" blinkSeed={2.4} outfit="tee" jacket="#5f9e55" shorts="#2b2b33" socks="#5f9e55" shoes={FPAL.artemBoots} trim="#2b2b33" {...p} />
			<text x={p.x} y={p.y - 311 * s} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={74 * s} fill="#fffaf0" stroke={OL} strokeWidth={3 * s}>1</text>
		</g>
	);
};

/** Ворота из двух рюкзаков. */
const Backpack: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -46 0 L -50 -96 Q -50 -126 0 -128 Q 50 -126 50 -96 L 46 0 Z" fill={c} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
		<rect x={-32} y={-62} width={64} height={44} rx={10} fill={c} stroke={OL} strokeWidth={5} />
		<line x1={-24} y1={-48} x2={24} y2={-48} stroke={OL} strokeWidth={4} />
		<path d="M -20 -128 Q 0 -150 20 -128" fill="none" stroke={OL} strokeWidth={6} />
	</g>
);

const SUB_YARD = timeWords('Нам нужен тот, кто бил в перекладину.', 0.0, 2.6);
const SUB_PEN = timeWords('Оба знают, куда он должен бить.', 0.0, 2.2);

/** Пробный кадр 1: гаражи, дворовые зовут Костю в команду. */
export const Fut2TrialYard: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Garages t={t} />
					<YardKid i={2} x={540} y={1500} s={0.72} face="smile" look={0.7} armL={[16, -14]} armR={[30, -20]} />
					<YardKid i={0} x={320} y={1620} s={0.84} face="smirk" look={0.9} armL={[20, -30]} armR={[96, -6]} talk={Math.abs(Math.sin(t * 14))} />
					<YardKid i={1} x={110} y={1720} s={0.78} face="smile" look={0.9} armL={[14, -40]} armR={[20, -120]} />
					<Kostya x={820} y={1700} s={0.92} kit={false} face="calm" look={-0.8} armL={[12, -10]} armR={[12, -10]} />
					<Backpack x={560} y={1890} c="#2b4a7a" />
					<Ball x={700} y={1850} r={34} />
					<Backpack x={990} y={1890} c={C.red} />
					<NameTag name="Дворовые" role="гаражи, без формы" from={0} x={50} y={130} avatar={<YardKid i={0} x={0} y={232} s={0.42} />} />
				</svg>
				<KaraokeLine words={SUB_YARD} t={t + 1.4} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};

/** Пробный кадр 2: пенальти. Артём на воротах академии, Костя у мяча. */
export const Fut2TrialPenalty: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Pitch t={t} score="0 : 1" clock="90:00" hl={1} teams={['ДВОР', 'АКАДЕМИЯ']} />
					<ArtemKeeper x={540} y={926} s={0.34} armL={[70, -20]} armR={[70, -20]} look={0.3} />
					<circle cx={560} cy={1560 + 44} r={8} fill="#fffaf0" opacity={0.8} />
					<Ball x={560} y={1560} r={34} />
					<Kostya x={330} y={1700} s={0.86} kit={false} face="determined" look={0.7} armL={[16, -10]} armR={[16, -10]} />
				</svg>
				<KaraokeLine words={SUB_PEN} t={t + 1.2} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
