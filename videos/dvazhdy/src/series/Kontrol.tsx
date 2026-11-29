import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Char, OL} from '../cartoon/parts';
import {ShotCtx} from '../lib';

// «Контроль» — мультик про район Теплоконтроль и группировку Тяп-ляп. Character sheet.

type F = React.ComponentProps<typeof Char>['face'];
type P = {x: number; y: number; s: number; face?: F; armL?: [number, number]; armR?: [number, number]; talk?: number};
const LEATHER = '#2b2420';
const LEATHER2 = '#3a2c24';
/** shiny leather jacket: highlights + collar over the Char body */
const Shine: React.FC<{x: number; y: number; s: number; w?: number}> = ({x, y, s, w = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s * w} ${s})`} opacity={0.55}>
		<path d="M -60 -420 Q -66 -330 -56 -260" stroke="#7d6a5c" strokeWidth={10} fill="none" strokeLinecap="round" />
		<path d="M 54 -430 Q 60 -380 56 -340" stroke="#7d6a5c" strokeWidth={8} fill="none" strokeLinecap="round" />
	</g>
);
export const Damir: React.FC<P> = (p) => (
	<g>
		<Char {...p} hair="buzz" hairColor="#2b211d" hat="ushanka" hatColor="#3f3833" jacket={LEATHER} pants="#2f3340" headS={0.84} bodyS={1.08} headDrop={18} />
		<Shine x={p.x} y={p.y} s={p.s} />
	</g>
);
export const Sery: React.FC<P> = (p) => (
	<g>
		<Char {...p} hair="buzz" hairColor="#a0522d" hat="ushanka" hatColor="#5b5650" freckles jacket={LEATHER2} pants="#3d4a66" headS={0.84} bodyS={1.1} headDrop={18} />
		<Shine x={p.x} y={p.y} s={p.s} />
	</g>
);
/** Бек — главный: старше, выше, без шапки, шрам на брови, длинная кожанка. */
export const Bek: React.FC<P> = (p) => {
	const {x, y, s} = p;
	return (
		<g>
			<Char {...p} hair="buzz" hairColor="#1b1410" jacket="#1b1715" pants="#1d2233" headS={0.8} bodyS={1.24} headDrop={18} />
			<Shine x={x} y={y} s={s} w={1.05} />
			<path d={`M ${x + 30 * s} ${y - 698 * s} L ${x + 46 * s} ${y - 640 * s}`} stroke="#b0503e" strokeWidth={7 * s} strokeLinecap="round" />
		</g>
	);
};
/** Арман — из Заречья: вязаная шапка, синий пуховик, полосатый шарф. */
export const Arman: React.FC<P> = (p) => (
	<Char {...p} hair="beanie" hairColor="#3d6fb5" jacket="#4a5f86" pants="#2f3340" headS={0.84} bodyS={1.08} headDrop={18} />
);
export const MomK: React.FC<P> = (p) => <Char {...p} hair="wife" hairColor="#3b2a22" jacket="#8a5a9a" pants="#3a4560" skirt="#3a4560" headS={0.82} bodyS={1.1} headDrop={18} />;
export const Sister: React.FC<P> = (p) => <Char {...p} hair="pigtails" hairColor="#2b211d" jacket="#e8a93a" pants="#d9483b" skirt="#d9483b" headS={0.9} bodyS={0.8} headDrop={14} />;

const Label: React.FC<{x: number; y: number; name: string; role: string}> = ({x, y, name, role}) => (
	<g>
		<text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#f4f1ea">{name}</text>
		<text x={x} y={y + 38} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={24} fill="#e8a93a">{role}</text>
	</g>
);
export const KontrolSheet: React.FC = () => (
	<ShotCtx.Provider value={{t: 1.3, dur: 1, scatter: 0}}>
		<AbsoluteFill style={{background: '#1d2236'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<text x={540} y={90} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#f4f1ea">«ТЕПЛОКОНТРОЛЬ» · персонажи</text>
				<Damir x={200} y={820} s={0.7} face="neutral" />
				<Damir x={470} y={820} s={0.55} face="wince" />
				<Damir x={700} y={820} s={0.55} face="determined" />
				<Damir x={920} y={820} s={0.55} face="shock" />
				<Label x={560} y={900} name="Дамир «Кремень»" role="главный герой · скорлупа · 14 лет" />
				<Bek x={170} y={1600} s={0.6} face="neutral" />
				<Label x={170} y={1660} name="Бек" role="главный" />
				<Sery x={420} y={1600} s={0.6} face="smile" />
				<Label x={420} y={1660} name="Серый" role="из Тяп-ляпа" />
				<Arman x={660} y={1600} s={0.6} face="sad" />
				<Label x={660} y={1660} name="Арман" role="Заречье" />
				<MomK x={880} y={1600} s={0.5} face="sad" />
				<Sister x={1000} y={1600} s={0.45} face="neutral" />
				<Label x={930} y={1660} name="Мама и сестра" role="дома" />
			</svg>
		</AbsoluteFill>
	</ShotCtx.Provider>
);
