import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AnimeFig, animeSit, FigOutfit} from './AnimeFig';
import {CharLook, HAIRS, IRISES} from './Looks';
import {Bed, Blanket, VRoom} from './SosedSets';
import {GY, OL, R} from './ZontSets';

/* «Бабушкины блины», пробные кадры. Полина 20, Лёша 20, баба Зина. */
type Hero = {who: 'girl' | 'boy'; o: FigOutfit; lk: CharLook; k?: number};
export const BL: Record<'polina' | 'lyosha' | 'zina', Hero> = {
	// Полина: каштановые длинные волосы, янтарные глаза; утром в большой футболке Лёши
	polina: {who: 'girl', lk: {hair: HAIRS.chestnut, iris: IRISES.amber, style: 'long', clip: false},
		o: {kind: 'tee', top: '#c8ccd4', topSh: '#aab0bc', accent: '#e8a93a', bottom: 'shorts', pants: '#c8ccd4', pantsSh: '#aab0bc', shoeKind: 'slipper', shoe: '#c8ccd4', shoeSh: '#aab0bc'}},
	// Лёша: чёрные лохматые волосы, карие глаза, белая футболка
	lyosha: {who: 'boy', lk: {hair: HAIRS.black, iris: IRISES.brown},
		o: {kind: 'tee', top: '#f4f1ea', topSh: '#dcd6ca', accent: '#d9483b', bottom: 'pants', pants: '#5a6a80', pantsSh: '#48586e', shoe: '#e8e8e8', shoeSh: '#bcbcbc'}},
	// баба Зина: седой пучок, очки, бордовое платье в горошек, фартук
	zina: {who: 'girl', lk: {hair: HAIRS.ash, iris: IRISES.brown, style: 'bun', clip: false, glasses: true, adult: true}, k: 0.93,
		o: {kind: 'dress', top: '#b04a4a', topSh: '#923838', accent: '#fbf4ea', pattern: 'dots', pants: '#b04a4a', pantsSh: '#923838', shoeKind: 'slipper', shoe: '#6c4430', shoeSh: '#523222'}},
};
const Fig: React.FC<{id: keyof typeof BL} & Omit<React.ComponentProps<typeof AnimeFig>, 'who' | 'o' | 'lk'>> = ({id, s, ...p}) => {
	const h = BL[id];
	return <AnimeFig who={h.who} o={h.o} lk={h.lk} s={s * (h.k ?? 1)} {...p} />;
};
const at = (x: number, y: number, s: number, u: number, v: number): [number, number] => [x + u * s, y + (v - 3610) * s];

/* plate with a stack of pancakes, butter and steam; origin = plate centre */
export const Pancakes: React.FC<{t: number; s?: number}> = ({t, s = 1}) => (
	<g transform={`scale(${s})`}>
		{[0, 1, 2].map((i) => {
			const ph = t * 1.3 + i * 0.9, k = ph % 1;
			return <path key={i} d={`M ${-50 + i * 50} ${-90 - k * 120} q 18 -24 0 -48 q -18 -24 0 -48`} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.55 * Math.sin(Math.PI * k)} />;
		})}
		<ellipse cx={0} cy={14} rx={170} ry={42} fill="#f4f6f8" stroke={OL} strokeWidth={7} />
		<ellipse cx={0} cy={10} rx={120} ry={26} fill="#dfe8ee" />
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<g key={i} transform={`translate(${(i % 2 ? 4 : -4)} ${-i * 15})`}>
				<ellipse cx={0} cy={0} rx={130} ry={28} fill="#e8a93a" stroke={OL} strokeWidth={6} />
				<path d="M -110 -2 q 110 18 220 0" stroke="#c98330" strokeWidth={5} fill="none" />
			</g>
		))}
		<ellipse cx={0} cy={-80} rx={130} ry={28} fill="#f2c26a" stroke={OL} strokeWidth={6} />
		{[[-60, -86], [30, -74], [70, -90], [-10, -94]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#d89a3a" />)}
		<R x={-30} y={-112} w={56} h={34} f="#fff2a8" r={6} sw={5} s={OL} />
		<path d="M -26 -90 q 30 10 50 0" stroke="#f2d870" strokeWidth={6} fill="none" />
	</g>
);

/* door into the hall, on the right wall */
const Door: React.FC<{open?: number}> = ({open = 1}) => (
	<g>
		{/* plain wall here: the window of the room is out of this shot */}
		<rect x={640} y={268} width={700} height={GY - 330} fill="#e8e2f0" />
		<rect x={700} y={420} width={420} height={GY - 400} fill="#8a6a54" />
		<rect x={700} y={420} width={420} height={GY - 400} fill="#3a2a22" opacity={0.25} />
		{/* hall behind: coat hook, a lamp */}
		<rect x={720} y={440} width={380} height={GY - 440} fill="#e8d4b4" />
		<circle cx={910} cy={520} r={60} fill="#fff4c8" opacity={0.6} />
		<path d="M 1040 620 l 0 40" stroke={OL} strokeWidth={8} />
		<path d="M 1000 660 L 1080 660 L 1090 900 L 990 900 Z" fill="#5a6a80" stroke={OL} strokeWidth={6} />
		<rect x={720} y={GY - 60} width={380} height={60} fill="#b8946c" />
		{/* frame */}
		<path d={`M 690 ${GY} L 690 410 L 1130 410 L 1130 ${GY}`} stroke={OL} strokeWidth={34} fill="none" />
		<path d={`M 690 ${GY} L 690 410 L 1130 410 L 1130 ${GY}`} stroke="#e8d8c4" strokeWidth={18} fill="none" />
		{/* the door leaf swung into the room */}
		<path d={`M 700 420 L ${700 - 220 * open} 380 L ${700 - 220 * open} ${GY + 60} L 700 ${GY}`} fill="#c99c78" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		<circle cx={700 - 190 * open} cy={1040} r={14} fill="#f2c230" stroke={OL} strokeWidth={5} />
	</g>
);

/* lying in bed (as in «Сосед сверху»): head on the pillow at the left, feet to the right */
const LX = 1250, LY = 1385, BED_Y = 1500, BX = 725, BW = 1230;
const PIL: [number, number, number, number] = [LX - 935, LY + 15, 420, 240];

export const BlinyProba: React.FC<{shot?: number}> = ({shot = 1}) => {
	const t = useCurrentFrame() / 30;
	const breath = Math.sin(t * 2.2) * 4;
	if (shot === 1) {
		/* 1. утро: Полина резко села, натянула одеяло до подбородка, рядом спит Лёша */
		const G = GY + 120;
		const PX = 800, PS = 0.25;
		const chest = [-60, 1060] as [number, number];
		return (
			<AbsoluteFill style={{background: '#e8e2f0'}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<g transform="translate(540 960) scale(1.08) translate(-540 -960)">
						<VRoom night={false} stain={0} />
						{/* morning sun through the window */}
						<path d="M 720 360 L 1180 360 L 1000 1900 L 200 1900 Z" fill="#fff4c8" opacity={0.18} />
						<Bed x={BX} w={BW} y={BED_Y} pillow={PIL} />
						<g transform={`translate(${LX} ${LY}) rotate(-90)`}>
							<Fig id="lyosha" x={0} y={0} s={0.25} t={t} expr="sleep" tilt={4} look={0} mouth={0.05} />
						</g>
						<Blanket x={BX} w={BW} y={BED_Y} x0={LX - 490} />
						<Fig id="polina" x={PX} y={G + 30} s={PS} t={t} sit={1} sitSide={1} expr="shock" look={-0.7} tilt={-6} mouth={0.35}
							reachL={[chest[0] - 120, chest[1]]} elbowL={[-380, 1500]} reachR={[chest[0] + 140, chest[1] + 20]} elbowR={[360, 1520]} />
						{/* her part of the blanket, held up to the chin */}
						<path d={`M ${PX - 300} ${G - 150} Q ${PX - 200} ${G - 330 + breath} ${PX - 20} ${G - 340 + breath} Q ${PX + 180} ${G - 330 + breath} ${PX + 300} ${G - 200} L ${PX + 360} ${G + 40} L ${PX - 360} ${G + 40} Z`} fill="#8ab8a0" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
						<path d={`M ${PX - 140} ${G - 380} q 30 180 -10 400 M ${PX + 110} ${G - 380} q -20 190 20 400`} stroke="#6e9c86" strokeWidth={7} fill="none" strokeLinecap="round" />
						{/* clothes on the floor */}
						<path d="M 80 1800 q 60 -50 140 -20 q 60 30 120 0 l 20 50 q -150 40 -280 10 Z" fill="#3a3e58" stroke={OL} strokeWidth={6} />
						<path d="M 900 1830 q 40 -40 100 -10 l -10 40 q -50 10 -90 -30 Z" fill="#e8a8b8" stroke={OL} strokeWidth={5} />
					</g>
					{/* sweat drop */}
					<path d={`M ${PX + 130} ${760 - Math.abs(Math.sin(t * 3)) * 10} q 26 40 0 56 q -26 -16 0 -56`} fill="#9ad4f4" stroke={OL} strokeWidth={5} />
				</svg>
			</AbsoluteFill>
		);
	}
	/* 2. в дверях баба Зина с блинами: «Здравствуй, внученька!» */
	const ZX = 900, ZY = 1990, ZS = 0.33;
	const plate = at(ZX, ZY, ZS * 0.93, 0, 1700);
	return (
		<AbsoluteFill style={{background: '#e8e2f0'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform="translate(540 960) scale(1.15) translate(-780 -960)">
					<VRoom night={false} stain={0} />
					<Door open={1} />
					<Fig id="zina" x={ZX} y={ZY} s={ZS} t={t} expr="happy" speak mouth={0.6 + Math.sin(t * 14) * 0.3} look={-0.6} tilt={-5}
						reachL={[-200, 1700]} elbowL={[-470, 1500]} reachR={[200, 1700]} elbowR={[470, 1500]} />
					<g transform={`translate(${plate[0]} ${plate[1] - 20})`}><Pancakes t={t} s={0.9} /></g>
				</g>
				{/* Полина у края кадра: одеяло натянуто до носа, видны только глаза */}
				<Fig id="polina" x={190} y={2560} s={0.3} t={t} expr="shock" look={0.8} lookY={-0.2} tilt={8} mouth={0} />
				<path d="M -60 1560 Q 120 1470 300 1500 Q 420 1520 470 1600 L 500 1960 L -60 1960 Z" fill="#8ab8a0" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
				<path d="M 90 1540 q 30 160 -10 420 M 300 1530 q -20 180 20 430" stroke="#6e9c86" strokeWidth={8} fill="none" strokeLinecap="round" />
				{[[60, 1720], [260, 1820]].map(([x, y], i) => <path key={i} d="M 0 30 C -40 0 -40 -30 -20 -38 C -8 -43 0 -34 0 -26 C 0 -34 8 -43 20 -38 C 40 -30 40 0 0 30 Z" transform={`translate(${x} ${y}) scale(1.2)`} fill="#f6e08a" opacity={0.8} />)}
			</svg>
		</AbsoluteFill>
	);
};
