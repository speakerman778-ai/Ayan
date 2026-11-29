import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Char, OL} from '../cartoon/parts';
import {ShotCtx} from '../lib';

// «Пацан к успеху» — Кирюха насмотрелся сериала про пацанов. Новые герои.

type F = React.ComponentProps<typeof Char>['face'];
type P = {x: number; y: number; s: number; face?: F; armL?: [number, number]; armR?: [number, number]; talk?: number};

/** Тимур — рассказчик: обычный парень, серо-синее худи, растрёпанная чёлка. */
export const Timur: React.FC<P> = (p) => (
	<Char {...p} hair="sweep" hairColor="#4a3a30" hoodie jacket="#5a6e8a" pants="#3a4560" headS={0.84} bodyS={1.06} headDrop={18} noseType="snub" earS={1.1} skinTone="#f0be96" />
);

/** Кирюха — ушанка в мае, дедова кожанка до колен, рукава без рук, треники с лампасами, пот градом. */
export const Kiryuha: React.FC<P & {sweat?: boolean; hatOff?: boolean}> = ({sweat = true, hatOff = false, ...p}) => {
	const {x, y, s} = p;
	const t = useCurrentFrame() / 30;
	return (
		<g>
			<Char {...p} hair="buzz" hairColor="#c98c55" hat={hatOff ? undefined : 'ushanka'} hatColor="#5b4a3a" fringe="#c98c55" jacket="#2b2420" leather longSleeves lampas="#f4f1ea" pants="#1f3f8f" headS={0.86} bodyS={1.04} headDrop={18} faceW={1.1} earS={1.3} noseType="big" freckles gap tough />
			{/* coat tails down to the knees */}
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<path d="M -86 -230 L 86 -230 L 100 -120 Q 0 -104 -100 -120 Z" fill="#2b2420" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
				<path d="M 0 -230 L 4 -116" stroke="#140f0c" strokeWidth={4} />
			</g>
			{sweat &&
				[0, 1, 2].map((i) => {
					const k = ((t * 0.9 + i / 3) % 1);
					return (
						<path
							key={i}
							d={`M ${x + (i % 2 ? 96 : -96) * s} ${y - (700 - k * 140) * s} q ${-8 * s} ${14 * s} 0 ${20 * s} q ${8 * s} ${-6 * s} 0 ${-20 * s} Z`}
							fill="#9fd4ff"
							stroke={OL}
							strokeWidth={3 * s}
							opacity={1 - k}
						/>
					);
				})}
		</g>
	);
};

/** Пятиклассник-боксёр: маленький, красная повязка на лбу, спокойный взгляд. */
export const Boxer: React.FC<P> = (p) => {
	const {x, y, s} = p;
	return (
		<g>
			<Char {...p} kid hair="buzz" hairColor="#1b1410" jacket="#d9483b" pants="#2f3340" headS={0.92} bodyS={0.78} headDrop={10} noseType="flat" chin skinTone="#e2ad86" tough />
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<path d="M -84 -412 Q 0 -440 84 -412 L 84 -392 Q 0 -420 -84 -392 Z" fill="#d9483b" stroke={OL} strokeWidth={6} />
				<path d="M 80 -404 l 30 14 l -6 24 M 80 -396 l 22 28" stroke="#d9483b" strokeWidth={9} strokeLinecap="round" />
			</g>
		</g>
	);
};

/** Учительница: очки, строгий пучок, бордовый костюм. */
export const Teacher: React.FC<P> = (p) => (
	<Char {...p} hair="wife" hairColor="#6b4a32" glasses jacket="#8a2f3a" pants="#3a2a2a" skirt="#3a2a2a" headS={0.82} bodyS={1.12} headDrop={18} noseType="long" mole={[54, 46]} skinTone="#f3d3b5" />
);

/** Мама Кирюхи: розовый халат в горошек, бигуди, тапки, половник. */
export const MomKir: React.FC<P & {ladle?: boolean}> = ({ladle = true, ...p}) => {
	const {x, y, s} = p;
	return (
		<g>
			<Char {...p} hair="wife" hairColor="#c98c55" jacket="#e86aa0" pants="#e86aa0" skirt="#e86aa0" headS={0.84} bodyS={1.1} headDrop={18} noseType="snub" faceW={1.06} skinTone="#f6c9a0" />
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				{[[-60, -360], [40, -330], [-20, -280], [70, -250], [-70, -220], [10, -190]].map(([dx, dy], i) => (
					<circle key={i} cx={dx} cy={dy} r={9} fill="#fff" opacity={0.85} />
				))}
				{/* curlers */}
				{[-70, -24, 24, 70].map((dx, i) => (
					<rect key={i} x={dx - 16} y={-720 + Math.abs(dx) * 0.4} width={32} height={22} rx={10} fill={['#5f9e55', '#f2c230', '#6f9ad0', '#d9483b'][i]} stroke={OL} strokeWidth={5} />
				))}
				{/* slippers */}
				<ellipse cx={-40} cy={-4} rx={44} ry={16} fill="#f2c230" stroke={OL} strokeWidth={5} />
				<ellipse cx={40} cy={-4} rx={44} ry={16} fill="#f2c230" stroke={OL} strokeWidth={5} />
				{ladle && (
					<g transform="translate(150 -330) rotate(-30)">
						<rect x={-8} y={-150} width={16} height={170} rx={8} fill="#c9ced6" stroke={OL} strokeWidth={5} />
						<path d="M -40 20 Q 0 80 40 20 Z" fill="#c9ced6" stroke={OL} strokeWidth={6} />
					</g>
				)}
			</g>
		</g>
	);
};

const Label: React.FC<{x: number; y: number; name: string; role: string}> = ({x, y, name, role}) => (
	<g>
		<text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#3b2a22">{name}</text>
		<text x={x} y={y + 36} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#d9483b">{role}</text>
	</g>
);
export const PacanySheet: React.FC = () => (
	<ShotCtx.Provider value={{t: 1.3, dur: 1, scatter: 0}}>
		<AbsoluteFill style={{background: '#f6ecd8'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<text x={540} y={86} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill="#3b2a22">«ПАЦАН К УСПЕХУ» · герои</text>
				<Kiryuha x={230} y={860} s={0.72} face="determined" />
				<Kiryuha x={560} y={860} s={0.52} face="shock" />
				<Kiryuha x={820} y={860} s={0.52} face="wince" hatOff sweat={false} />
				<Label x={540} y={940} name="Кирюха" role="насмотрелся сериала · ушанка в мае" />
				<Timur x={150} y={1700} s={0.58} face="smile" />
				<Label x={150} y={1760} name="Тимур" role="рассказчик" />
				<Boxer x={370} y={1700} s={0.58} face="determined" />
				<Label x={370} y={1760} name="Малой" role="5 класс · боксёр" />
				<Teacher x={620} y={1700} s={0.58} face="neutral" />
				<Label x={620} y={1760} name="Учительница" role="«снимите шапку»" />
				<MomKir x={880} y={1700} s={0.58} face="shock" />
				<Label x={880} y={1760} name="Мама Кирюхи" role="халат · половник" />
			</svg>
		</AbsoluteFill>
	</ShotCtx.Provider>
);
