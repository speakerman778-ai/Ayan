import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HAIRS, HairPal} from './Looks';
import {AnimeFig} from './AnimeFig';
import {CAST} from './Cast';
import {LivingRoom} from './Zont2Sets';

/* Вид со спины для героев аниме-серий (Мира, Егор). Экранные px, начало — середина между ступнями.
   part: 'all' — целиком; 'bust' — только голова и плечи (для планов «сидят под пледом»). */
const INK = '#1e1513';
const LW = 7;
const SKIN = '#f9dcca';
const SKIN_SH = '#efc4ad';

export type BackOutfit = {top: string; topSh: string; pants: string; pantsSh: string; shoe: string; shoeSh: string; pattern?: 'hearts'; accent?: string; skirt?: string};
export const EGOR_BACK: BackOutfit = {top: '#4a5060', topSh: '#3a4050', pants: '#5a6a86', pantsSh: '#4a5872', shoe: '#e8e8e8', shoeSh: '#bcbcbc'};
export const MIRA_H_BACK: BackOutfit = {top: '#f6c6d8', topSh: '#e8a8c0', pants: '#fbe0ea', pantsSh: '#f2c4d4', shoe: '#f4b4c8', shoeSh: '#e09ab2', pattern: 'hearts', accent: '#f08aa8'};

const HEART = 'M 0 10 C -26 -10 -22 -30 -10 -30 C -4 -30 0 -24 0 -20 C 0 -24 4 -30 10 -30 C 22 -30 26 -10 0 10 Z';
const ol = {stroke: INK, strokeWidth: LW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/* затылок парня: лохматая шапка волос с прядями-клиньями на шее и по бокам */
const BoyHair: React.FC<{h: HairPal}> = ({h}) => {
	const tips = 'M -150 -1150 Q -170 -1290 -60 -1335 Q 10 -1360 80 -1335 Q 175 -1295 152 -1150 L 140 -1100 L 118 -1128 L 104 -1068 L 78 -1100 L 52 -1050 L 26 -1088 L 0 -1040 L -26 -1088 L -52 -1050 L -78 -1100 L -104 -1068 L -120 -1126 L -140 -1100 Z';
	return (
		<g>
			<path d={tips} fill={h.base} {...ol} />
			<path d="M -120 -1250 Q -40 -1320 60 -1300 Q 120 -1280 130 -1220 Q 60 -1280 -20 -1270 Q -80 -1262 -120 -1250 Z" fill={h.top} />
			{/* пряди */}
			{[[-90, -1270, -110, -1130], [-40, -1300, -55, -1090], [20, -1305, 10, -1080], [75, -1285, 85, -1110], [-10, -1240, -30, -1180]].map(([a, b, c, d], i) => (
				<path key={i} d={`M ${a} ${b} Q ${(a + c) / 2 + 12} ${(b + d) / 2} ${c} ${d}`} fill="none" stroke={h.line} strokeWidth={4} strokeLinecap="round" />
			))}
			<path d="M -60 -1310 Q 0 -1330 50 -1316" fill="none" stroke={h.hi} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
		</g>
	);
};

/* затылок девушки: гладкая голова, макушка с бликом-кольцом, длинное полотно волос до бёдер */
const GirlHair: React.FC<{h: HairPal; len: number}> = ({h, len}) => {
	const y1 = -1270, yb = -1270 + len;
	const curtain = `M -128 -1150 Q -150 -1000 -160 -880 Q -172 ${(yb - 880) / 2 - 880 + 400} -150 ${yb - 40} L -128 ${yb} L -100 ${yb - 46} L -70 ${yb + 6} L -40 ${yb - 40} L -8 ${yb + 10} L 24 ${yb - 40} L 56 ${yb + 4} L 88 ${yb - 44} L 118 ${yb} L 150 ${yb - 40} Q 172 ${(yb - 880) / 2 - 880 + 400} 160 -880 Q 150 -1000 128 -1150 Z`;
	return (
		<g>
			<path d={curtain} fill={h.base} {...ol} />
			{/* пряди по полотну */}
			{[-110, -70, -30, 12, 52, 92, 128].map((x, i) => (
				<path key={i} d={`M ${x * 0.8} -1080 Q ${x * 1.05} ${(yb - 1080) / 2 - 1080 + 540} ${x} ${yb - 70 - (i % 2) * 20}`} fill="none" stroke={h.dk} strokeWidth={5} strokeLinecap="round" />
			))}
			{/* голова */}
			<path d={`M -128 -1110 Q -140 ${y1 + 20} 0 ${y1} Q 140 ${y1 + 20} 128 -1110 Q 70 -1060 0 -1062 Q -70 -1060 -128 -1110 Z`} fill={h.base} {...ol} />
			<path d={`M -96 -1190 Q 0 -1240 96 -1190`} fill="none" stroke={h.hi} strokeWidth={14} strokeLinecap="round" opacity={0.8} />
			<path d={`M -40 ${y1 + 10} Q -10 -1180 -30 -1080 M 30 ${y1 + 12} Q 14 -1180 34 -1080`} fill="none" stroke={h.line} strokeWidth={4} strokeLinecap="round" />
		</g>
	);
};

const Torso: React.FC<{who: 'girl' | 'boy'; o: BackOutfit; part: 'all' | 'bust'}> = ({who, o, part}) => {
	const b = who === 'boy';
	const sh = b ? 188 : 152, wa = b ? 168 : 132, yS = b ? -1000 : -950, yH = b ? -560 : -620;
	const body = `M ${-sh} ${yS + 40} Q ${-sh} ${yS} ${-sh + 50} ${yS - 14} L ${sh - 50} ${yS - 14} Q ${sh} ${yS} ${sh} ${yS + 40} L ${wa} ${yH} L ${-wa} ${yH} Z`;
	const armX = b ? 200 : 168, handY = b ? -585 : -610;
	return (
		<g>
			{/* руки (рукава) */}
			{part === 'all' && [-1, 1].map((sd) => (
				<g key={sd}>
					<path d={`M ${sd * (sh - 20)} ${yS + 20} L ${sd * (armX + 22)} ${handY - 60} L ${sd * (armX - 40)} ${handY - 60} L ${sd * (sh - 80)} ${yS + 80} Z`} fill={o.topSh} {...ol} />
					<rect x={sd > 0 ? armX - 44 : -armX - 22} y={handY - 74} width={66} height={30} rx={10} fill={o.topSh} {...ol} />
					<circle cx={sd * (armX - 11)} cy={handY} r={b ? 36 : 30} fill={SKIN} {...ol} />
				</g>
			))}
			<path d={body} fill={o.top} {...ol} />
			{o.pattern === 'hearts' && [[-80, -860], [60, -800], [-30, -720], [100, -700], [-110, -760], [20, -900]].map(([x, y], i) => (
				<path key={i} d={HEART} transform={`translate(${x} ${y}) scale(0.7)`} fill={o.accent} />
			))}
			{/* лопатки и складка */}
			<path d={`M ${-sh + 40} ${yS + 70} Q ${-sh / 2} ${yS + 120} -20 ${yS + 90} M ${sh - 40} ${yS + 70} Q ${sh / 2} ${yS + 120} 20 ${yS + 90}`} fill="none" stroke={o.topSh} strokeWidth={6} strokeLinecap="round" />
			{/* резинка низа */}
			<path d={`M ${-wa} ${yH - 40} L ${wa} ${yH - 40} L ${wa} ${yH} L ${-wa} ${yH} Z`} fill={o.topSh} {...ol} />
			{/* капюшон у парня */}
			{b && <g>
				<path d={`M -118 ${yS - 18} Q -130 ${yS + 120} 0 ${yS + 150} Q 130 ${yS + 120} 118 ${yS - 18} Z`} fill={o.topSh} {...ol} />
				<path d={`M -80 ${yS - 6} Q -70 ${yS + 80} 0 ${yS + 96} Q 70 ${yS + 80} 80 ${yS - 6}`} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
			</g>}
		</g>
	);
};

const Legs: React.FC<{who: 'girl' | 'boy'; o: BackOutfit}> = ({who, o}) => {
	const b = who === 'boy';
	const yH = b ? -560 : -620, half = b ? 152 : 112;
	return (
		<g>
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<path d={`M ${sd * 6} ${yH} L ${sd * half} ${yH} L ${sd * (half - 18)} -70 L ${sd * 18} -70 Z`} fill={sd > 0 ? o.pantsSh : o.pants} {...ol} />
					{o.pattern === 'hearts' && [[-0.5, -440], [-0.4, -260], [-0.6, -140]].map(([k, y], i) => (
						<path key={i} d={HEART} transform={`translate(${sd * half * -k + sd * 0} ${y}) scale(0.55)`} fill={o.accent} opacity={0.8} />
					))}
					{/* пятка обуви */}
					<path d={`M ${sd * 14} -78 L ${sd * (half - 10)} -78 Q ${sd * (half + 4)} -10 ${sd * (half - 24)} 0 L ${sd * 26} 0 Q ${sd * 6} -10 ${sd * 14} -78 Z`} fill={o.shoe} {...ol} />
					<path d={`M ${sd * 24} -16 L ${sd * (half - 18)} -16`} stroke={o.shoeSh} strokeWidth={10} strokeLinecap="round" />
				</g>
			))}
		</g>
	);
};

export const BackFig: React.FC<{who: 'girl' | 'boy'; x: number; y: number; s?: number; o: BackOutfit; hair: HairPal; part?: 'all' | 'bust'; headRot?: number; hairLen?: number}> = ({who, x, y, s = 1, o, hair, part = 'all', headRot = 0, hairLen = 700}) => {
	const b = who === 'boy';
	const neck = b ? <rect x={-44} y={-1090} width={88} height={90} fill={SKIN_SH} {...ol} /> : <rect x={-34} y={-1080} width={68} height={130} fill={SKIN_SH} {...ol} />;
	const pivot = b ? -1040 : -1000;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{part === 'all' && <Legs who={who} o={o} />}
			<Torso who={who} o={o} part={part} />
			{b && neck}
			<g transform={`rotate(${headRot} 0 ${pivot})`}>
				{!b && neck}
				{b ? <>
					{[-1, 1].map((sd) => <ellipse key={sd} cx={sd * 142} cy={-1160} rx={20} ry={34} fill={SKIN} {...ol} />)}
					<BoyHair h={hair} />
				</> : <GirlHair h={hair} len={hairLen} />}
			</g>
		</g>
	);
};

/* ===== проба ===== */
const Room: React.FC = () => (
	<g>
		<rect width={1080} height={1920} fill="#f3e4d2" />
		{Array.from({length: 9}, (_, i) => <rect key={i} x={i * 130 - 20} y={0} width={60} height={1500} fill="#efdcc6" />)}
		<rect x={0} y={1240} width={1080} height={16} fill="#d6b896" />
		<rect x={0} y={1256} width={1080} height={244} fill="#e8d0b4" />
		<rect x={0} y={1500} width={1080} height={420} fill="#b89ab8" />
		<rect x={0} y={1500} width={1080} height={12} fill="#9a7c9a" />
		{/* окно, к которому они смотрят */}
		<rect x={300} y={560} width={480} height={560} rx={16} fill="#2e3a66" stroke={INK} strokeWidth={LW} />
		<path d="M 540 560 L 540 1120 M 300 840 L 780 840" stroke={INK} strokeWidth={LW} />
		{[[360, 640], [700, 620], [620, 760], [420, 960], [680, 1000]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#fff6c8" />)}
	</g>
);

const City: React.FC = () => (
	<g>
		<defs>
			<linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#1c2350" /><stop offset="0.6" stopColor="#3b3c78" /><stop offset="1" stopColor="#8a5f8e" />
			</linearGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#nsky)" />
		{Array.from({length: 40}, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={500 + ((i * 137) % 420)} r={i % 3 ? 2.5 : 4} fill="#fff6d8" opacity={0.8} />)}
		<circle cx={820} cy={640} r={70} fill="#fff3c4" /><circle cx={845} cy={625} r={70} fill="#3b3c78" opacity={0.0} />
		{/* силуэты домов с окнами */}
		{Array.from({length: 11}, (_, i) => {
			const w = 70 + ((i * 53) % 60), h = 220 + ((i * 97) % 260), x = i * 100 - 20;
			return <g key={i}>
				<rect x={x} y={1240 - h} width={w} height={h + 40} fill={i % 2 ? '#2a2650' : '#322c5c'} />
				{Array.from({length: Math.floor(h / 50) * 2}, (_, j) => <rect key={j} x={x + 14 + (j % 2) * (w / 2 - 6)} y={1240 - h + 20 + Math.floor(j / 2) * 50} width={14} height={20} fill={(i + j) % 3 ? '#ffd98a' : '#4a4478'} />)}
			</g>;
		})}
		{/* перила балкона */}
		<rect x={0} y={1236} width={1080} height={24} fill="#6a5a7a" stroke={INK} strokeWidth={LW} />
		{Array.from({length: 13}, (_, i) => <rect key={i} x={i * 90} y={1260} width={14} height={300} fill="#6a5a7a" stroke={INK} strokeWidth={5} />)}
		<rect x={0} y={1540} width={1080} height={380} fill="#4a3e5c" />
		{/* гирлянда */}
		<path d="M 0 1180 Q 270 1240 540 1190 Q 810 1140 1080 1200" fill="none" stroke="#2a2440" strokeWidth={4} />
		{Array.from({length: 12}, (_, i) => <circle key={i} cx={45 + i * 90} cy={1180 + Math.sin(i * 0.9) * 22 + 8} r={10} fill={['#ffd98a', '#f6a6c0', '#a6d8f6'][i % 3]} />)}
	</g>
);

const Plaid: React.FC = () => {
	const d = 'M 150 1920 L 190 1430 Q 205 1320 300 1300 Q 380 1296 450 1318 Q 520 1296 600 1290 Q 700 1280 790 1290 Q 900 1310 915 1440 L 960 1920 Z';
	return (
		<g>
			<defs><clipPath id="plaid"><path d={d} /></clipPath></defs>
			<path d={d} fill="#c85a5a" {...ol} />
			<g clipPath="url(#plaid)" opacity={0.55}>
				{Array.from({length: 12}, (_, i) => <rect key={'v' + i} x={150 + i * 70} y={1100} width={22} height={900} fill="#f4e2c8" />)}
				{Array.from({length: 12}, (_, i) => <rect key={'h' + i} x={100} y={1180 + i * 70} width={900} height={22} fill="#f4e2c8" />)}
			</g>
			<path d="M 470 1320 Q 490 1600 470 1920" fill="none" stroke="#8e3a3a" strokeWidth={6} />
			<path d="M 300 1330 Q 270 1600 290 1920 M 760 1300 Q 800 1600 780 1920" fill="none" stroke="#9e4444" strokeWidth={5} opacity={0.6} />
		</g>
	);
};

const SITE: Record<string, {x: number; s: number}> = {mira: {x: 330, s: 0.25}, egor: {x: 720, s: 0.275}};
const Pair: React.FC<{back: boolean; t: number}> = ({back, t}) => (
	<>
		<AnimeFig who="girl" x={SITE.mira.x} y={1760} s={SITE.mira.s} o={CAST.miraH.o} lk={CAST.miraH.lk} t={t} expr="calm" back={back} armL={[8, 3]} armR={[8, 3]} />
		<AnimeFig who="boy" x={SITE.egor.x} y={1760} s={SITE.egor.s} o={CAST.egor.o} lk={CAST.egor.lk} t={t + 1} expr="calm" back={back} armL={[8, 3]} armR={[8, 3]} />
	</>
);

export const BackProba: React.FC<{v?: 'stand' | 'front' | 'balcony' | 'kiss'}> = ({v = 'stand'}) => {
	const t = 1.3;
	if (v === 'stand' || v === 'front') return (
		<AbsoluteFill>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920}>
				<LivingRoom evening />
				<Pair back={v === 'stand'} t={t} />
			</svg>
		</AbsoluteFill>
	);
	const kiss = v === 'kiss';
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920}>
				<City />
				<AnimeFig who="boy" x={680} y={2380} s={0.36} o={CAST.egor.o} lk={CAST.egor.lk} t={t} expr="calm" back tilt={kiss ? -6 : 5} armL={[8, 3]} armR={[8, 3]} />
				<AnimeFig who="girl" x={kiss ? 530 : 410} y={kiss ? 2250 : 2330} s={0.33} o={CAST.miraH.o} lk={CAST.miraH.lk} t={t} expr="calm" back hairLen={520} tilt={kiss ? 18 : 12} armL={[8, 3]} armR={[8, 3]} />
				<Plaid />
				{kiss && [[600, 900, 1.2], [660, 840, 0.9], [540, 850, 0.8]].map(([x, y, k], i) => (
					<path key={i} d={HEART} transform={`translate(${x} ${y}) scale(${k * 1.4})`} fill="#f26a8a" stroke={INK} strokeWidth={4} />
				))}
			</svg>
		</AbsoluteFill>
	);
};
