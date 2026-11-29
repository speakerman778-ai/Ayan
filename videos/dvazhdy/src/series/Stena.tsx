import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Char} from '../cartoon/parts';
import {SideChar} from '../cartoon/SideChar';
import {ShotCtx} from '../lib';

// «Стена» — сериал про Саню, которого зовут «Жирный». Character sheet.

type F = React.ComponentProps<typeof Char>['face'];
const NECK = 560; // body top (below the head) in Char units at s=1
/** Big kid: body stretched wide, head drawn on top un-stretched but larger → round full face. */
export const Sanya: React.FC<{x: number; y: number; s: number; face?: F; armL?: [number, number]; armR?: [number, number]; talk?: number; gloves?: boolean}> = ({x, y, s, face = 'smile', armL, armR, talk = 0, gloves}) => {
	const p = {hair: 'crew' as const, hairColor: '#5a3a24', jacket: '#4f8a5b', pants: '#3a4560', hoodie: true, headS: 0.86, bodyS: 1.14, headDrop: 18, face, talk, freckles: true, ...(armL ? {armL} : {}), ...(armR ? {armR} : {})};
	return (
		<g>
			<g transform={`translate(${x} ${y}) scale(1.3 1) translate(${-x} ${-y})`}>
				<Char x={x} y={y} s={s} {...p} headS={0.001} />
			</g>
			<Char x={x} y={y} s={s} {...p} headS={0.95} headOnly />
			{gloves && armL && armR && null}
		</g>
	);
};
export const SanyaSide: React.FC<{x: number; y: number; s: number; dir?: 1 | -1; face?: React.ComponentProps<typeof SideChar>['face']; walk?: number}> = ({x, y, s, dir = 1, face = 'smile', walk = 0}) => (
	<g transform={`translate(${x} ${y}) scale(1.25 1) translate(${-x} ${-y})`}>
		<SideChar x={x} y={y} s={s} dir={dir} face={face} walk={walk} hair="short" hairColor="#5a3a24" jacket="#4f8a5b" pants="#3a4560" hoodie freckles />
	</g>
);
export const Max: React.FC<{x: number; y: number; s: number; face?: F; armR?: [number, number]; talk?: number}> = (p) => <Char {...p} hair="lyokha" hairColor="#e0b04a" jacket="#d9483b" pants="#f4f1ea" hoodie headS={0.85} bodyS={1.14} headDrop={18} />;
export const Coach: React.FC<{x: number; y: number; s: number; face?: F}> = (p) => <Char {...p} hair="old" hairColor="#9a9a9a" mustache jacket="#2f4f86" pants="#2f4f86" hoodie headS={0.82} bodyS={1.14} headDrop={18} />;
export const Striker: React.FC<{x: number; y: number; s: number; face?: F; talk?: number}> = (p) => <Char {...p} hair="buzz" hairColor="#1b1410" jacket="#1d1f2a" pants="#1d1f2a" hoodie headS={0.85} bodyS={1.16} headDrop={18} />;
/** Mom: long hair falls BEHIND her back (drawn first), front keeps only a fringe. */
export const Mom: React.FC<{x: number; y: number; s: number; face?: F; armL?: [number, number]; armR?: [number, number]; talk?: number}> = (p) => {
	const {x, y, s} = p;
	return (
		<g>
			<path
				d={`M ${x - 128 * s} ${y - 560 * s} Q ${x - 150 * s} ${y - 700 * s} ${x} ${y - 712 * s} Q ${x + 150 * s} ${y - 700 * s} ${x + 128 * s} ${y - 560 * s} L ${x + 150 * s} ${y - 300 * s} Q ${x} ${y - 270 * s} ${x - 150 * s} ${y - 300 * s} Z`}
				fill="#5a3a24"
				stroke="#3b2a22"
				strokeWidth={7 * s}
				strokeLinejoin="round"
			/>
			<Char {...p} hair="wife" hairColor="#5a3a24" jacket="#c0603e" pants="#3a4560" skirt="#3a4560" headS={0.82} bodyS={1.1} headDrop={18} />
		</g>
	);
};

const Label: React.FC<{x: number; y: number; name: string; role: string}> = ({x, y, name, role}) => (
	<g>
		<text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#3b2a22">{name}</text>
		<text x={x} y={y + 40} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={24} fill="#d9483b">{role}</text>
	</g>
);
export const StenaSheet: React.FC = () => (
	<ShotCtx.Provider value={{t: 1.3, dur: 1, scatter: 0}}>
		<AbsoluteFill style={{background: '#f6ecd8'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<text x={540} y={80} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} fill="#3b2a22">«СТЕНА» · персонажи</text>
				{/* Sanya: front, emotions, side */}
				<Sanya x={210} y={860} s={0.74} face="sad" />
				<Sanya x={500} y={860} s={0.52} face="determined" />
				<Sanya x={740} y={860} s={0.52} face="joy" armL={[150, 20]} armR={[150, 20]} />
				<SanyaSide x={975} y={860} s={0.52} dir={-1} face="determined" walk={0.6} />
				<Label x={540} y={940} name="Саня «Стена»" role="главный герой · вратарь" />
				{/* others */}
				<Max x={160} y={1700} s={0.62} face="smile" />
				<Label x={160} y={1770} name="Макс" role="капитан" />
				<Coach x={380} y={1700} s={0.62} face="neutral" />
				<Label x={380} y={1770} name="Тренер" role="физрук" />
				<Striker x={620} y={1700} s={0.62} face="smile" />
				<Label x={630} y={1770} name="Нападающий" role="лучший в школе" />
				<Mom x={870} y={1700} s={0.62} face="smile" />
				<Label x={870} y={1770} name="Мама" role="на трибуне" />
			</svg>
		</AbsoluteFill>
	</ShotCtx.Provider>
);

/** Тренер академии «Сокол»: строгий, лысеющий, очки, чёрно-красный костюм с соколом, свисток и секундомер. */
export const SokolCoach: React.FC<{x: number; y: number; s: number; face?: F; armR?: [number, number]; talk?: number; watch?: boolean}> = ({watch = true, ...p}) => {
	const {x, y, s} = p;
	return (
		<g>
			<Char {...p} hair="boss" hairColor="#6b6b6b" glasses jacket="#1d1f2a" pants="#1d1f2a" hoodie headS={0.82} bodyS={1.16} headDrop={18} />
			{/* falcon emblem on chest */}
			<g transform={`translate(${x} ${y - 420 * s}) scale(${s})`}>
				<circle r={34} fill="#d9483b" stroke="#3b2a22" strokeWidth={7} />
				<path d="M -22 4 Q -6 -14 0 -2 Q 6 -14 22 4 Q 8 0 0 14 Q -8 0 -22 4 Z" fill="#f4f1ea" stroke="#3b2a22" strokeWidth={4} strokeLinejoin="round" />
			</g>
			{/* whistle cord */}
			<path d={`M ${x - 50 * s} ${y - 540 * s} Q ${x} ${y - 470 * s} ${x + 50 * s} ${y - 540 * s}`} stroke="#d9483b" strokeWidth={6 * s} fill="none" />
			{watch && <Stopwatch x={x + 150 * s} y={y - 360 * s} s={s * 0.9} />}
		</g>
	);
};
export const Stopwatch: React.FC<{x: number; y: number; s: number; sec?: number}> = ({x, y, s, sec = 12}) => {
	const a = (sec / 60) * Math.PI * 2;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<rect x={-12} y={-82} width={24} height={22} rx={6} fill="#c9ccd4" stroke="#3b2a22" strokeWidth={7} />
			<circle r={62} fill="#c9ccd4" stroke="#3b2a22" strokeWidth={7} />
			<circle r={48} fill="#fbf6ea" stroke="#3b2a22" strokeWidth={5} />
			{Array.from({length: 12}, (_, i) => {
				const b = (i / 12) * Math.PI * 2;
				return <line key={i} x1={Math.sin(b) * 40} y1={-Math.cos(b) * 40} x2={Math.sin(b) * 46} y2={-Math.cos(b) * 46} stroke="#3b2a22" strokeWidth={4} />;
			})}
			<line x1={0} y1={0} x2={Math.sin(a) * 38} y2={-Math.cos(a) * 38} stroke="#d9483b" strokeWidth={6} strokeLinecap="round" />
			<circle r={7} fill="#3b2a22" />
		</g>
	);
};
const PhoneComments: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-130} y={-240} width={260} height={480} rx={36} fill="#1d1f2a" stroke="#3b2a22" strokeWidth={7} />
		<rect x={-112} y={-216} width={224} height={432} rx={20} fill="#fbf6ea" />
		<text x={0} y={-176} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#3b2a22">👁 300 000</text>
		{[['Это стена!', '#5f9e55'], ['Красавчик!', '#5f9e55'], ['Жирный просто', '#d9483b'], ['упал удачно', '#d9483b']].map(([t, c], i) => (
			<g key={i} transform={`translate(0 ${-110 + i * 78})`}>
				<rect x={-100} y={-28} width={200} height={56} rx={16} fill="#ffffff" stroke={c} strokeWidth={5} />
				<text x={0} y={9} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#3b2a22">{t}</text>
			</g>
		))}
	</g>
);
export const StenaSheet2: React.FC = () => (
	<ShotCtx.Provider value={{t: 1.3, dur: 1, scatter: 0}}>
		<AbsoluteFill style={{background: '#f6ecd8'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<text x={540} y={80} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#3b2a22">«СТЕНА» 2 · «Тест»</text>
				{/* Sanya emotions for ep2 */}
				<Sanya x={180} y={720} s={0.5} face="joy" armL={[160, 20]} armR={[160, 20]} gloves />
				<Sanya x={420} y={720} s={0.5} face="sad" />
				<Sanya x={650} y={720} s={0.5} face="wince" />
				<SanyaSide x={900} y={720} s={0.5} dir={-1} face="determined" walk={1} />
				<text x={180} y={770} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#d9483b">отбил!</text>
				<text x={420} y={770} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#d9483b">комментарии</text>
				<text x={650} y={770} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#d9483b">три километра</text>
				<text x={900} y={770} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#d9483b">бег</text>
				{/* Max ep2 */}
				<Max x={180} y={1330} s={0.5} face="sad" />
				<SideChar x={430} y={1330} s={0.5} dir={1} walk={1} face="determined" hair="lyokha" hairColor="#e0b04a" jacket="#d9483b" pants="#f4f1ea" hoodie talk={0.6} />
				<text x={300} y={1385} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#3b2a22">Макс</text>
				<text x={300} y={1422} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#d9483b">«я был неправ» · «Ещё круг, Стена!»</text>
				{/* New: Sokol coach */}
				<SokolCoach x={780} y={1330} s={0.52} face="determined" />
				<Label x={780} y={1385} name="Тренер «Сокола»" role="новый · городская академия" />
				{/* props */}
				<PhoneComments x={200} y={1700} s={0.78} />
				<Stopwatch x={540} y={1700} s={1.6} />
				<Mom x={870} y={1860} s={0.4} face="joy" armL={[150, 20]} armR={[150, 20]} />
				<text x={870} y={1900} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#d9483b">мама бежит на поле</text>
			</svg>
		</AbsoluteFill>
	</ShotCtx.Provider>
);
