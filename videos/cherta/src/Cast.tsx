import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AnimeFig, FigOutfit, DASHA_FIG, TIM_FIG, DASHA_WEAR, TIM_WEAR} from './AnimeFig';
import {CharLook, HAIRS, IRISES} from './Looks';

/* Side characters of «Один зонт»: own looks on the Даша/Тим rigs */
export type CastId = 'yulya' | 'danya' | 'danyaH' | 'katyaCh' | 'katya' | 'miraH' | 'lyova' | 'vika' | 'momD' | 'teacher' | 'sonya' | 'kolya' | 'varya' | 'varyaPj' | 'yan' | 'yanWet' | 'sonyaK' | 'timur' | 'zlata' | 'toma' | 'vetrova' | 'vetH' | 'vetK' | 'kirH' | 'kirT' | 'mishka' | 'prof' | 'dashaS' | 'timS' | 'dashaPj' | 'timPj' | 'galya' | 'nina' | 'dashaKid' | 'timKid' | 'polina' | 'mira' | 'egor' | 'dashaSch' | 'timSch' | 'sonyaT' | 'artem' | 'yuna' | 'yuki';
export const CAST: Record<CastId, {who: 'girl' | 'boy'; o: FigOutfit; lk: CharLook; dims?: Record<string, number>; k?: number}> = {
	/* «Черта»: Юля (тихая яндере, 20) — чёрные прямые волосы, вишнёвые глаза, вишнёвый кардиган; Даня (20) — рыжеватый, зелёные глаза, горчичное худи */
	yulya: {who: 'girl', lk: {hair: HAIRS.black, iris: {dk: '#5e0f22', mid: '#c4364e', lt: '#ff9aa6'}, style: 'long', clip: false, eyes: 'yan', eyeK: {top: 78, bot: 80, w: 90, lash: 22, drop: 34, iris: 0.94, lashes: 1}, neat: true, tips: '#7a2238', hairLen: 1350},
		o: {kind: 'cardigan', top: '#a83c50', topSh: '#8c2e42', inner: '#fffaf2', bottom: 'skirt', pants: '#3c4258', pantsSh: '#2e3348', tights: '#34303e', shoeKind: 'flat', shoe: '#3a2a2e', shoeSh: '#281c20'}},
	danya: {who: 'boy', lk: {hair: HAIRS.auburn, iris: IRISES.green}, k: 1.08,
		o: {kind: 'hoodie', top: '#eab84e', topSh: '#d09c34', bottom: 'jeans', pants: '#5a6a86', pantsSh: '#4a5872', shoe: '#fbfaf8', shoeSh: '#d0ccc8', under: '#ffffff'}},
	danyaH: {who: 'boy', lk: {hair: HAIRS.auburn, iris: IRISES.green}, k: 1.08,
		o: {kind: 'tee', top: '#9ccbb4', topSh: '#7fb098', accent: '#fffaf2', bottom: 'pants', pants: '#6a7494', pantsSh: '#58617e', shoeKind: 'slipper', shoe: '#c88a5a', shoeSh: '#a86e42'}},
	katyaCh: {who: 'girl', lk: {hair: HAIRS.blonde, iris: IRISES.blue, style: 'bob', clip: false}, k: 0.97,
		o: {kind: 'sweater', top: '#8ec4d8', topSh: '#70a8bc', bottom: 'jeans', pants: '#5e78a8', pantsSh: '#4c648e', shoe: '#ffffff', shoeSh: '#d4d0c8'}},
	// Лёва, брат Даши, 6 лет: сливовый вихор, футболка с ракетой
	/* ===== «Один зонт» 3: деревня ===== */
	// маленькие Даша и Тим (фото и сон): те же герои, детские пропорции
	dashaKid: {who: 'girl', lk: {}, k: 0.78,
		o: {kind: 'coat', top: '#f4c94c', topSh: '#dca82c', inner: '#fff6d0', pants: '#a9c6ea', pantsSh: '#8fb0da', shoeKind: 'boot', shoe: '#e85a4a', shoeSh: '#c4463a'},
		dims: {hem: 1500, split: 1700, floor: 2500, pHalf: 300, half: 300, waist: 300, hip: 300, up: 440, fore: 400}},
	timKid: {who: 'boy', lk: {}, k: 0.74,
		o: {kind: 'tee', top: '#a9c6ea', topSh: '#8fb0da', accent: '#ffffff', bottom: 'shorts', pants: '#5a6070', pantsSh: '#4a5060', shoe: '#e8e8e8', shoeSh: '#bcbcbc'},
		dims: {hem: 1500, split: 1700, floor: 2500, pHalf: 330, half: 330, waist: 330, hip: 330, up: 440, fore: 400}},
	dashaS: {who: 'girl', lk: {}, o: DASHA_WEAR.summer},
	// Соня, младшая сестра Тима (7 лет): каштановые косички с бантиками, пижамка
	sonyaT: {who: 'girl', lk: {hair: HAIRS.chestnut, iris: IRISES.brown, style: 'pigs', clip: false, scrunchie: '#f26a8a'}, k: 0.66,
		o: {kind: 'tee', top: '#f6c6d8', topSh: '#e8a8c0', accent: '#ffffff', bottom: 'shorts', pants: '#f4e08a', pantsSh: '#e0c86a', shoeKind: 'slipper', shoe: '#f8f0f4', shoeSh: '#e0d0dc'},
		dims: {hem: 1500, split: 1700, floor: 2500, pHalf: 300, half: 300, waist: 300, hip: 300, up: 440, fore: 400}},
	dashaSch: {who: 'girl', lk: {}, o: DASHA_FIG},
	/* Артём (серия 9): высокий, песочный зачёс набок, янтарные глаза, красная спортивная куртка, белые коньки */
	artem: {who: 'boy', lk: {hair: HAIRS.sand, iris: IRISES.amber, bstyle: 'side'}, k: 1.16,
		o: {kind: 'jacket', top: '#d8463a', topSh: '#b8362c', inner: '#fffaf2', scarf: '#f2f0ea', bottom: 'pants', pants: '#3e465c', pantsSh: '#323a4e', shoeKind: 'skate', shoe: '#f6f2ea', shoeSh: '#d8d0c4'}},
	timSch: {who: 'boy', lk: {}, o: TIM_FIG, k: 1.1},
	/* «Сосед по парте»: Мира (яндере) — розовые длинные волосы, розовые глаза, школьная форма; Егор — чёрные волосы, серые глаза, тёмное худи */
	mira: {who: 'girl', lk: {hair: HAIRS.rose, iris: IRISES.rose, style: 'long', clip: false},
		o: {kind: 'shirt', top: '#fffaf2', topSh: '#e8e0d4', tie: '#c8304a', bottom: 'skirt', pants: '#4a3e5a', pantsSh: '#3a3048', tights: '#3a3240', shoeKind: 'flat', shoe: '#3a2a2e', shoeSh: '#281c20'}},
	egor: {who: 'boy', lk: {hair: HAIRS.black, iris: IRISES.grey}, k: 1.1,
		o: {kind: 'hoodie', top: '#4a5060', topSh: '#3a4050', bottom: 'jeans', pants: '#5a6a86', pantsSh: '#4a5872', shoe: '#e8e8e8', shoeSh: '#bcbcbc'}},
	/* ===== «Я уже умирал 47 раз» ===== */
	// Мио (id yuna), 18: нежно-розовые прямые волосы до пояса с тёмными кончиками, бирюзовые глаза, заколка-полумесяц, белый свитер, чёрная юбка
	yuna: {who: 'girl', lk: {hair: HAIRS.blush, iris: IRISES.turq, style: 'long', clip: false, moon: true, eyes: 'yan', eyeK: {top: 78, bot: 80, w: 90, lash: 22, drop: 34, iris: 0.94, lashes: 1}, neat: true, tips: '#4a2c48', hairLen: 1560},
		o: {kind: 'sweater', top: '#fffcf8', topSh: '#e2dae0', bottom: 'skirt', pants: '#3a3642', pantsSh: '#28242e', tights: '#322e3a', shoeKind: 'flat', shoe: '#2a262e', shoeSh: '#1a161e', neck: 'moon'}},
	// Рен (id yuki), 18: растрёпанные тёмно-русые волосы, серо-голубые глаза, шрам над правой бровью, чёрное худи, белая футболка, серые широкие штаны
	yuki: {who: 'boy', lk: {hair: HAIRS.darkbrown, iris: IRISES.greyblue, scar: true}, k: 1.04,
		o: {kind: 'hoodie', top: '#3e3c48', topSh: '#2c2a34', bottom: 'pants', pants: '#a2a4ae', pantsSh: '#888a96', shoe: '#fbfaf8', shoeSh: '#d0ccc8', neck: 'chain', under: '#ffffff'}},
	/* Катя, одноклассница Миры: каштановый хвост с жёлтой резинкой, бежевый кардиган, бордовая юбка */
	// Мира дома (серия 2): розовый свитер, мягкие брюки, тапочки
	miraH: {who: 'girl', lk: {hair: HAIRS.rose, iris: IRISES.rose, style: 'long', clip: false},
		o: {kind: 'sweater', top: '#f6c6d8', topSh: '#e8a8c0', bottom: 'pants', pants: '#fbe0ea', pantsSh: '#f2c4d4', pattern: 'hearts', accent: '#f08aa8', shoeKind: 'slipper', shoe: '#f4b4c8', shoeSh: '#e09ab2'}},
	katya: {who: 'girl', lk: {hair: HAIRS.chestnut, iris: IRISES.green, style: 'pony', clip: false, scrunchie: '#f4c94c'}, k: 0.97,
		o: {kind: 'cardigan', top: '#e6d2ae', topSh: '#ccb690', inner: '#eaf2fa', bottom: 'skirt', pants: '#8a3a46', pantsSh: '#722e3a', tights: '#e8c8b4', shoeKind: 'flat', shoe: '#5a3a2a', shoeSh: '#42281c'}},
	/* Полина, отличница (серия 5): чёрное каре, очки, строгий жилет */
	polina: {who: 'girl', lk: {hair: HAIRS.black, iris: IRISES.amber, style: 'bob', clip: false, glasses: true},
		o: {kind: 'cardigan', top: '#5a6a9a', topSh: '#4a5888', inner: '#fffaf2', bottom: 'skirt', pants: '#3e4a6a', pantsSh: '#323c58', tights: '#e8c8b4', shoeKind: 'flat', shoe: '#3a2e2a', shoeSh: '#2a201c'}},
	timS: {who: 'boy', lk: {}, o: TIM_WEAR.summer, k: 1.1},
	dashaPj: {who: 'girl', lk: {}, o: DASHA_WEAR.pajama},
	timPj: {who: 'boy', lk: {}, o: TIM_WEAR.pajama, k: 1.1},
	// баба Галя: маленькая, круглая, платок с подсолнухами (рисуется поверх), фартук
	galya: {who: 'girl', lk: {hair: HAIRS.ash, iris: IRISES.brown, style: 'bun', clip: false, adult: true}, k: 0.92,
		o: {kind: 'dress', top: '#5a86c8', topSh: '#4a72b0', accent: '#fffaf2', pants: '#5a86c8', pantsSh: '#4a72b0', shoeKind: 'slipper', shoe: '#8a5a40', shoeSh: '#6c4430'}},
	// баба Нина: высокая, очки на цепочке, вязаная кофта
	nina: {who: 'girl', lk: {hair: HAIRS.ash, iris: IRISES.green, style: 'bun', clip: false, glasses: true, adult: true}, k: 1.06,
		o: {kind: 'cardigan', top: '#a86a7a', topSh: '#8e5666', inner: '#f4efe6', bottom: 'skirt', pants: '#5a5068', pantsSh: '#4a4058', tights: '#c8b8a8', shoeKind: 'slipper', shoe: '#6a5a50', shoeSh: '#524440'}},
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
		o: {kind: 'pajama', top: '#cfe6d8', topSh: '#b2d2c0', accent: '#f0a868', pattern: 'cats', pants: '#cfe6d8', pantsSh: '#b2d2c0', shoeKind: 'slipper', shoe: '#f0a868', shoeSh: '#d88c4c'}},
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
	/* ===== «Пересдача на двоих» ===== */
	// Вика Ветрова, 20: длинные пшеничные волосы, янтарные глаза; на защите белая блузка и тёмная юбка
	vetrova: {who: 'girl', lk: {hair: HAIRS.sand, iris: IRISES.amber, style: 'long', clip: false},
		o: {kind: 'shirt', top: '#fffdf8', topSh: '#e6e0d6', bottom: 'skirt', pants: '#3e4a6a', pantsSh: '#323c58', tights: '#e8c8b4', shoeKind: 'flat', shoe: '#3a2e2a', shoeSh: '#2a201c'}},
	// Вика дома: сиреневый свитер, джинсы, тапки
	vetH: {who: 'girl', lk: {hair: HAIRS.sand, iris: IRISES.amber, style: 'long', clip: false},
		o: {kind: 'sweater', top: '#c9b6ea', topSh: '#ae98d8', accent: '#fffaf2', bottom: 'jeans', pants: '#8a9cc4', pantsSh: '#7486b0', shoeKind: 'slipper', shoe: '#f6c6d8', shoeSh: '#e4a8bc'}},
	// Вика в толстовке Кирилла (серая, ей велика)
	vetK: {who: 'girl', lk: {hair: HAIRS.sand, iris: IRISES.amber, style: 'long', clip: false},
		o: {kind: 'hoodie', top: '#7a8496', topSh: '#646e80', bottom: 'skirt', pants: '#3e4a6a', pantsSh: '#323c58', tights: '#e8c8b4', shoeKind: 'flat', shoe: '#3a2e2a', shoeSh: '#2a201c'}},
	// Кирилл, 20: чёрные лохматые волосы, карие глаза, серая толстовка
	kirH: {who: 'boy', lk: {hair: HAIRS.black, iris: IRISES.brown},
		o: {kind: 'hoodie', top: '#7a8496', topSh: '#646e80', bottom: 'jeans', pants: '#4a5670', pantsSh: '#3c4660', shoe: '#e8e8e8', shoeSh: '#bcbcbc'}},
	// Кирилл без толстовки: белая футболка
	kirT: {who: 'boy', lk: {hair: HAIRS.black, iris: IRISES.brown},
		o: {kind: 'tee', top: '#f4f1ea', topSh: '#dcd6ca', accent: '#d9483b', bottom: 'jeans', pants: '#4a5670', pantsSh: '#3c4660', shoe: '#e8e8e8', shoeSh: '#bcbcbc'}},
	// Мишка, брат Вики, 8 лет: пшеничный вихор, оранжевая футболка (на голове шлем космонавта — рисуется отдельно)
	mishka: {who: 'boy', lk: {hair: HAIRS.sand, iris: IRISES.amber}, k: 0.8,
		o: {kind: 'tee', top: '#f0a868', topSh: '#d88c4c', accent: '#fffaf2', bottom: 'shorts', pants: '#5a7ab0', pantsSh: '#48669a', shoeKind: 'slipper', shoe: '#5a7ab0', shoeSh: '#48669a'},
		dims: {hem: 1500, split: 1700, floor: 2500, pHalf: 330, half: 330, waist: 320, hip: 320, up: 440, fore: 400}},
	// профессор: седой, коричневый пиджак, галстук
	prof: {who: 'boy', lk: {hair: HAIRS.ash, iris: IRISES.brown, glasses: true, stache: '#a29a92'}, k: 1.04,
		o: {kind: 'jacket', top: '#8a6a52', topSh: '#725640', inner: '#f4f1ea', tie: '#5a3a6a', pants: '#5a4e48', pantsSh: '#4a3e38', shoeKind: 'flat', shoe: '#3a2a22', shoeSh: '#2a1c16'}},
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

export const PeresCastProbe: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const ids: [CastId, number, number, number][] = [['vetrova', 170, 960, 0.22], ['vetH', 420, 960, 0.22], ['vetK', 670, 960, 0.22], ['mishka', 900, 960, 0.24], ['kirH', 200, 1860, 0.24], ['kirT', 500, 1860, 0.24], ['prof', 820, 1860, 0.24]];
	return (
		<AbsoluteFill style={{background: '#efe6da'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={940} width={1080} height={40} fill="#d8c8b4" />
				{ids.map(([id, x, y, s]) => { const c = CAST[id]; return <AnimeFig key={id} who={c.who} x={x} y={y} s={s * (c.k ?? 1)} o={c.o} t={t} expr={id === 'mishka' ? 'happy' : id === 'vetK' ? 'tantrum' : 'calm'} lk={c.lk} dims={c.dims} />; })}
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

/* channel avatar: Варя и Ян крупно, сердечки, мягкий фон (square) */
export const LoveAvatar: React.FC = () => {
	const HEART = 'M 0 30 C -40 0 -40 -30 -20 -38 C -8 -43 0 -34 0 -26 C 0 -34 8 -43 20 -38 C 40 -30 40 0 0 30 Z';
	const v = CAST.varya, y = CAST.yan;
	return (
		<AbsoluteFill>
			<svg width={1080} height={1080} viewBox="0 0 1080 1080">
				<defs>
					<radialGradient id="avbg" cx="50%" cy="40%" r="70%"><stop offset="0%" stopColor="#ffe3ec" /><stop offset="60%" stopColor="#f6b8cc" /><stop offset="100%" stopColor="#8a6aa8" /></radialGradient>
				</defs>
				<rect width={1080} height={1080} fill="url(#avbg)" />
				{[[160, 200, 1.6, 0.5], [900, 160, 2.2, 0.6], [940, 560, 1.3, 0.45], [120, 640, 1.1, 0.4], [540, 90, 1.2, 0.5]].map(([x, yy, s, o], i) => (
					<path key={i} d={HEART} transform={`translate(${x} ${yy}) scale(${s}) rotate(${i * 13 - 20})`} fill="#ff6f91" opacity={o} />
				))}
				<AnimeFig who={y.who} x={690} y={2350} s={0.5 * (y.k ?? 1)} o={y.o} t={0.3} expr="happy" lk={y.lk} dims={y.dims} look={-0.6} tilt={-7} />
				<AnimeFig who={v.who} x={380} y={2420} s={0.5 * (v.k ?? 1)} o={v.o} t={0.3} expr="blush" lk={v.lk} dims={v.dims} look={0.7} tilt={8} />
				<path d={HEART} transform="translate(540 140) scale(1.6)" fill="#ff4f7b" stroke="#3a2230" strokeWidth={5} />
			</svg>
		</AbsoluteFill>
	);
};
