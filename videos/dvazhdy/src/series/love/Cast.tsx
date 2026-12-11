import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AnimeFig, FigOutfit, DASHA_FIG, TIM_FIG} from './AnimeFig';
import {CharLook, HAIRS, IRISES} from './Looks';

/* Side characters of «Один зонт»: own looks on the Даша/Тим rigs */
export type CastId = 'lyova' | 'vika' | 'momD' | 'teacher' | 'sonya' | 'kolya' | 'varya' | 'varyaPj' | 'yan' | 'yanWet' | 'sonyaK' | 'timur' | 'zlata' | 'toma';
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
	/* ===== «Сосед сверху» ===== */
	// Варя: рыжевато-каштановый хвост, зелёные глаза; в школе — горчичная толстовка и комбинезон-джинсы
	varya: {who: 'girl', lk: {hair: HAIRS.auburn, iris: IRISES.green, style: 'long', clip: false},
		o: {kind: 'hoodie', top: '#f0c050', topSh: '#dca83a', bottom: 'jeans', pants: '#5a7ab0', pantsSh: '#48669a', shoe: '#f4f0ea', shoeSh: '#cfc8bc'}},
	// Варя ночью: пижама в звёздочки (котов нет в узорах рига — звёзды)
	varyaPj: {who: 'girl', lk: {hair: HAIRS.auburn, iris: IRISES.green, style: 'long', clip: false},
		o: {kind: 'pajama', top: '#cfe6d8', topSh: '#b2d2c0', accent: '#f0a868', pattern: 'stars', pants: '#cfe6d8', pantsSh: '#b2d2c0', shoeKind: 'slipper', shoe: '#f0a868', shoeSh: '#d88c4c'}},
	// Ян: тёмно-синие лохмы, большая серая толстовка
	yan: {who: 'boy', lk: {hair: HAIRS.navy, iris: IRISES.blue},
		o: {kind: 'hoodie', top: '#a8acb8', topSh: '#90949f', bottom: 'jeans', pants: '#3e4658', pantsSh: '#323a4a', shoe: '#e8e8e8', shoeSh: '#bcbcbc'}},
	// Ян дома ночью: футболка, треники
	yanWet: {who: 'boy', lk: {hair: HAIRS.navy, iris: IRISES.blue},
		o: {kind: 'tee', top: '#e8ecf2', topSh: '#c8d0dc', accent: '#3c4a78', bottom: 'pants', pants: '#6a7080', pantsSh: '#585e6e', shoeKind: 'slipper', shoe: '#3c4a78', shoeSh: '#2c3860'}},
	// Соня, сестрёнка Яна, 7 лет: синие хвостики, жёлтые резиновые сапоги
	sonyaK: {who: 'girl', lk: {hair: HAIRS.navy, iris: IRISES.blue, style: 'pony', clip: false, scrunchie: '#f08aa8'}, k: 0.7,
		o: {kind: 'dress', top: '#f6c6d8', topSh: '#e8a8c0', accent: '#fff', pattern: 'dots', pants: '#f6c6d8', pantsSh: '#e8a8c0', shoeKind: 'boot', shoe: '#f4c94c', shoeSh: '#dcae30'},
		dims: {hem: 1500, split: 1700, floor: 2500, pHalf: 330, half: 330, waist: 320, hip: 320, up: 440, fore: 400}},
	// Тимур, брат Вари, 17: высокий, тёмная футболка
	timur: {who: 'boy', lk: {hair: HAIRS.auburn, iris: IRISES.green}, k: 1.12,
		o: {kind: 'tee', top: '#3e3a44', topSh: '#2e2a34', accent: '#f0c050', bottom: 'pants', pants: '#4a5a4a', pantsSh: '#3a4a3a', shoe: '#e8e8e8', shoeSh: '#bcbcbc'}},
	// Злата, звезда школы: светлые длинные волосы, розовая куртка
	zlata: {who: 'girl', lk: {hair: HAIRS.blonde, iris: IRISES.blue, style: 'pony', clip: false, scrunchie: '#f4a8c8'},
		o: {kind: 'jacket', top: '#f4a8c8', topSh: '#e08cb0', inner: '#fffaf2', bottom: 'skirt', pants: '#fffaf2', pantsSh: '#e8e0d4', tights: '#f2d8c8', shoe: '#fffaf2', shoeSh: '#dcd6ca'}},
	// баба Тома: седой пучок, очки, халат в цветочек
	toma: {who: 'girl', lk: {hair: HAIRS.ash, iris: IRISES.brown, style: 'bun', clip: false, glasses: true, adult: true}, k: 0.95,
		o: {kind: 'dress', top: '#b8a0d0', topSh: '#9c84b8', accent: '#f6e08a', pattern: 'dots', pants: '#b8a0d0', pantsSh: '#9c84b8', shoeKind: 'slipper', shoe: '#8a5a40', shoeSh: '#6c4430'}},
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

export const SosedCastProbe: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const ids: [CastId, number, number, number][] = [['varyaPj', 150, 960, 0.22], ['yanWet', 420, 960, 0.24], ['sonyaK', 640, 960, 0.24], ['toma', 880, 960, 0.21],
		['varya', 150, 1860, 0.22], ['yan', 400, 1860, 0.24], ['zlata', 650, 1860, 0.22], ['timur', 900, 1860, 0.22]];
	return (
		<AbsoluteFill style={{background: '#efe6da'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={940} width={1080} height={40} fill="#d8c8b4" />
				{ids.map(([id, x, y, s]) => { const c = CAST[id]; return <AnimeFig key={id} who={c.who} x={x} y={y} s={s * (c.k ?? 1)} o={c.o} t={t} expr={id === 'sonyaK' ? 'happy' : id === 'toma' ? 'smug' : 'calm'} lk={c.lk} dims={c.dims} />; })}
			</svg>
		</AbsoluteFill>
	);
};
