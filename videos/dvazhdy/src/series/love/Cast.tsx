import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AnimeFig, FigOutfit, DASHA_FIG, TIM_FIG} from './AnimeFig';
import {CharLook, HAIRS, IRISES} from './Looks';

/* Side characters of «Один зонт»: own looks on the Даша/Тим rigs */
export type CastId = 'lyova' | 'vika' | 'momD' | 'teacher' | 'sonya' | 'kolya';
export const CAST: Record<CastId, {who: 'girl' | 'boy'; o: FigOutfit; lk: CharLook; dims?: Record<string, number>; k?: number}> = {
	// Лёва, брат Даши, 6 лет: сливовый вихор, футболка с ракетой
	lyova: {who: 'boy', lk: {hair: HAIRS.plum, iris: IRISES.violet}, k: 0.78,
		o: {kind: 'tee', top: '#f6d06a', topSh: '#e4b84a', accent: '#e85a4a', bottom: 'shorts', pants: '#6a9ad0', pantsSh: '#5682bc', shoe: '#e85a4a', shoeSh: '#c4463a'},
		dims: {hem: 1500, split: 1700, floor: 2500, pHalf: 330, half: 330, waist: 320, hip: 320, up: 440, fore: 400}},
	// Вика, 9 «А»: рыжий хвост, мятная куртка
	vika: {who: 'girl', lk: {hair: HAIRS.ginger, iris: IRISES.green, style: 'pony', clip: false, scrunchie: '#7fd0b8'},
		o: {kind: 'jacket', top: '#9edcc8', topSh: '#7cc6b0', inner: '#fffaf2', bottom: 'skirt', pants: '#5a6a8a', pantsSh: '#48587a', tights: '#4a4a5a', shoe: '#2e2a30', shoeSh: '#1e1a20'}},
	// мама Даши: каштановый пучок, домашний свитер
	momD: {who: 'girl', lk: {hair: HAIRS.chestnut, iris: IRISES.violet, style: 'bun', clip: false, adult: true}, k: 1.06,
		o: {kind: 'sweater', top: '#e8b0a0', topSh: '#d4968a', pants: '#6a6070', pantsSh: '#584e5e', shoeKind: 'slipper', shoe: '#f2d8c8', shoeSh: '#dcbcaa'}},
	// учительница: пепельный пучок, очки
	teacher: {who: 'girl', lk: {hair: HAIRS.ash, iris: IRISES.brown, style: 'bun', clip: false, glasses: true, adult: true}, k: 1.06,
		o: {kind: 'cardigan', top: '#8a9ab8', topSh: '#74849e', inner: '#f4efe6', bottom: 'skirt', pants: '#4a4e5e', pantsSh: '#3a3e4e', tights: '#5a5048', shoeKind: 'flat', shoe: '#3a2e2a', shoeSh: '#2a201c'}},
	// Соня, подруга Даши: чёрное каре
	sonya: {who: 'girl', lk: {hair: HAIRS.black, iris: IRISES.amber, style: 'bob', clip: false},
		o: {kind: 'hoodie', top: '#f4a8b8', topSh: '#e08ca0', bottom: 'jeans', pants: '#8a9cc4', pantsSh: '#7486b0', shoe: '#f4f0ea', shoeSh: '#cfc8bc'}},
	// Коля, одноклассник
	kolya: {who: 'boy', lk: {hair: HAIRS.black, iris: IRISES.brown},
		o: {kind: 'sweater', top: '#8ac48a', topSh: '#70ac70', bottom: 'jeans', pants: '#5e6a80', pantsSh: '#4e5a70', shoe: '#e8e8e8', shoeSh: '#bcbcbc'}},
};

export const CastProbe: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const row: [CastId | 'dasha' | 'tim', number, number][] = [['teacher', 150, 0.2], ['momD', 400, 0.2], ['vika', 650, 0.19], ['sonya', 900, 0.19]];
	const row2: [CastId | 'dasha' | 'tim', number, number][] = [['dasha', 170, 0.25], ['tim', 430, 0.27], ['kolya', 690, 0.27], ['lyova', 920, 0.27]];
	const fig = ([id, x, s]: [string, number, number], y: number) => {
		if (id === 'dasha') return <AnimeFig key={id} who="girl" x={x} y={y} s={s * 0.9} o={DASHA_FIG} t={t} expr="calm" />;
		if (id === 'tim') return <AnimeFig key={id} who="boy" x={x} y={y} s={s * 0.9} o={TIM_FIG} t={t} expr="calm" />;
		const c = CAST[id as CastId];
		return <AnimeFig key={id} who={c.who} x={x} y={y} s={s * 0.9 * (c.k ?? 1)} o={c.o} t={t} expr={id === 'vika' ? 'happy' : 'calm'} lk={c.lk} dims={c.dims} />;
	};
	return (
		<AbsoluteFill style={{background: '#efe6da'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={940} width={1080} height={40} fill="#d8c8b4" />
				{row.map((r) => fig(r, 960))}
				{row2.map((r) => fig(r, 1860))}
			</svg>
		</AbsoluteFill>
	);
};
