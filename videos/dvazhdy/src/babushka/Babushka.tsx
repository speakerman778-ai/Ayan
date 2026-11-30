import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx, hash} from '../lib';
import {C, Char, NameTag, OL, OW} from '../cartoon/parts';
import {KaraokeLine, Word} from '../subs/Karaoke';
import words from '../../../babushka/public/words.json';

// ------------------------------------------------------------------ subtitles from the real voice timings
type W = {w: string; s: number; e: number; br: number};
const PHRASES: Word[][] = (() => {
	const out: Word[][] = [];
	let cur: Word[] = [];
	(words.words as W[]).forEach((w, i, arr) => {
		cur.push({text: w.w, start: w.s, end: w.e});
		const next = arr[i + 1];
		const gap = next ? next.s - w.e : 1;
		if (w.br === 2 || cur.length >= 5 || (cur.length >= 3 && w.br === 1) || gap > 0.25) {
			out.push(cur);
			cur = [];
		}
	});
	if (cur.length) out.push(cur);
	return out;
})();

export const Subs: React.FC<{t: number}> = ({t}) => (
	<>
		{PHRASES.map((p, i) => {
			const nextStart = PHRASES[i + 1]?.[0].start ?? 1e9;
			if (t < p[0].start - 0.25 || t >= nextStart - 0.05) return null;
			return <KaraokeLine key={i} words={p} t={t} />;
		})}
	</>
);

// ------------------------------------------------------------------ characters
const DRESS = '#7d5fa6';
const DRESS2 = '#3f7f8a';

/** Баба Валя: grey bun, round glasses, purple dress, polka-dot apron. */
export const Granny: React.FC<{x: number; y: number; s?: number; face?: 'smile' | 'shock' | 'laugh' | 'neutral' | 'think'; armL?: [number, number]; armR?: [number, number]; look?: number}> = ({
	x,
	y,
	s = 1,
	face = 'smile',
	armL = [14, -10],
	armR = [14, -10],
	look = 0,
}) => (
	<Char x={x} y={y} s={s} headS={0.92} bodyS={0.9} hair="granny" glasses skirt={DRESS} apron="#fbf3e2" legColor="#c79d7f" face={face} armL={armL} armR={armR} look={look} blinkSeed={1.3} />
);

/** Соседка (баба Зина): lilac perm, teal dress. */
export const Neighbor: React.FC<{x: number; y: number; s?: number; face?: 'smile' | 'shock' | 'laugh' | 'neutral'; armL?: [number, number]; armR?: [number, number]; look?: number}> = ({
	x,
	y,
	s = 1,
	face = 'smile',
	armL = [14, -10],
	armR = [14, -10],
	look = 0,
}) => (
	<Char x={x} y={y} s={s} headS={0.92} bodyS={0.88} hair="perm" hairColor="#b8a3d1" skirt={DRESS2} legColor="#c79d7f" face={face} armL={armL} armR={armR} look={look} blinkSeed={2.6} />
);

/** Smart speaker with an LED face. (x, y) = bottom centre. */
export const Speaker: React.FC<{
	x: number;
	y: number;
	s?: number;
	t: number;
	body?: string;
	ring?: string;
	mood?: 'smile' | 'sleepy' | 'error' | 'love';
	veil?: boolean;
	bowtie?: boolean;
	talk?: boolean;
}> = ({x, y, s = 1, t, body = '#e9e4f2', ring = '#7c6cf0', mood = 'smile', veil = false, bowtie = false, talk = false}) => {
	const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t * (talk ? 9 : 2.2)));
	const blink = (t + x * 0.01) % 3.7 > 3.55 ? 0.2 : 1;
	const led = mood === 'error' ? '#ff5a4a' : ring;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={4} rx={120} ry={16} fill="#000" opacity={0.15} />
			{/* body */}
			<path d="M -100 -10 L -100 -250 Q -100 -290 0 -290 Q 100 -290 100 -250 L 100 -10 Q 100 10 0 10 Q -100 10 -100 -10 Z" fill={body} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			{/* fabric dots */}
			{Array.from({length: 40}).map((_, i) => (
				<circle key={i} cx={-80 + (i % 8) * 23} cy={-40 - Math.floor(i / 8) * 26} r={3.5} fill={OL} opacity={0.12} />
			))}
			{/* top + light ring */}
			<ellipse cx={0} cy={-268} rx={100} ry={24} fill="#d6cfe6" stroke={OL} strokeWidth={OW} />
			<ellipse cx={0} cy={-268} rx={78} ry={16} fill="none" stroke={led} strokeWidth={10} opacity={pulse} />
			<ellipse cx={0} cy={-268} rx={110} ry={34} fill={led} opacity={pulse * 0.18} />
			{/* LED face */}
			<rect x={-70} y={-220} width={140} height={86} rx={30} fill="#2b2540" stroke={OL} strokeWidth={6} />
			{mood === 'error' ? (
				<g stroke={led} strokeWidth={9} strokeLinecap="round">
					<path d="M -42 -196 l 22 22 M -20 -196 l -22 22 M 20 -196 l 22 22 M 42 -196 l -22 22" />
					<path d="M -20 -152 q 20 -10 40 0" fill="none" />
				</g>
			) : mood === 'love' ? (
				<g fill={led}>
					{[-31, 31].map((k) => (
						<path key={k} d={`M ${k} -170 l -15 -15 a 9 9 0 0 1 15 -12 a 9 9 0 0 1 15 12 Z`} />
					))}
					<path d="M -16 -152 q 16 10 32 0" stroke={led} strokeWidth={6} fill="none" strokeLinecap="round" />
				</g>
			) : (
				<g fill={led}>
					<rect x={-42} y={-200 + (1 - blink) * 12} width={22} height={28 * blink} rx={10} />
					<rect x={20} y={-200 + (1 - blink) * 12} width={22} height={28 * blink} rx={10} />
					{talk ? (
						<ellipse cx={0} cy={-152} rx={14} ry={3 + 6 * pulse} />
					) : (
						<path d="M -18 -156 q 18 12 36 0" stroke={led} strokeWidth={6} fill="none" strokeLinecap="round" />
					)}
				</g>
			)}
			{/* blush */}
			<ellipse cx={-58} cy={-120} rx={14} ry={7} fill={C.cheek} opacity={0.5} />
			<ellipse cx={58} cy={-120} rx={14} ry={7} fill={C.cheek} opacity={0.5} />
			{veil && (
				<g>
					<path d="M -70 -286 Q -150 -150 -120 -30 L -60 -40 Q -90 -170 -40 -284 Z" fill="#ffffff" opacity={0.8} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
					<path d="M -76 -290 Q 0 -330 76 -290 Q 0 -306 -76 -290 Z" fill="#fff" stroke={OL} strokeWidth={5} />
					{[-48, -16, 16, 48].map((k, i) => (
						<circle key={i} cx={k} cy={-302 + Math.abs(k) * 0.12} r={13} fill={i % 2 ? '#ffd23a' : '#fff6e0'} stroke={OL} strokeWidth={4} />
					))}
				</g>
			)}
			{bowtie && (
				<g transform="translate(0 -110)">
					<path d="M 0 0 L -50 -26 L -50 26 Z M 0 0 L 50 -26 L 50 26 Z" fill={C.red} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
					<circle r={13} fill={C.red} stroke={OL} strokeWidth={5} />
				</g>
			)}
		</g>
	);
};

// ------------------------------------------------------------------ kitchen
const Kitchen: React.FC<{t: number; festive?: boolean}> = ({t, festive = false}) => {
	const sway = Math.sin(t * 1.4) * 4;
	const pend = Math.sin(t * 3.2) * 14;
	return (
		<g>
			<rect width={1080} height={1920} fill="#efe0c2" />
			{/* wallpaper: little flowers */}
			{Array.from({length: 13}).map((_, r) =>
				Array.from({length: 7}).map((__, c) => (
					<g key={`${r}-${c}`} transform={`translate(${c * 170 + (r % 2) * 85 + 20} ${r * 100 + 110})`} opacity={0.5}>
						{[0, 1, 2, 3].map((k) => (
							<circle key={k} cx={Math.cos((k * Math.PI) / 2) * 8} cy={Math.sin((k * Math.PI) / 2) * 8} r={6} fill="#e3c99d" />
						))}
						<circle r={4} fill="#d8b07a" />
					</g>
				)),
			)}
			<rect x={0} y={0} width={1080} height={70} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			{/* tiled backsplash */}
			<rect x={0} y={860} width={1080} height={240} fill="#f7f3ea" stroke={OL} strokeWidth={OW} />
			{Array.from({length: 4}).map((_, r) =>
				Array.from({length: 14}).map((__, c) => (
					<rect key={`t${r}-${c}`} x={c * 80 + 4} y={864 + r * 60} width={72} height={52} rx={6} fill={(r + c) % 2 ? '#dfe9f2' : '#f7f3ea'} />
				)),
			)}
			{/* window */}
			<g transform="translate(70 230)">
				<rect x={0} y={0} width={400} height={440} rx={14} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
				<rect x={24} y={24} width={352} height={392} fill="#9fd0e8" stroke={OL} strokeWidth={6} />
				<circle cx={300} cy={110} r={44} fill="#fff1c0" stroke={OL} strokeWidth={5} />
				{/* clouds */}
				{[0, 1].map((i) => {
					const cx = ((t * 18 + i * 200) % 460) - 40;
					return (
						<g key={i} transform={`translate(${cx} ${80 + i * 80})`}>
							<ellipse cx={0} cy={0} rx={50} ry={20} fill="#fff" />
							<ellipse cx={22} cy={-12} rx={30} ry={18} fill="#fff" />
						</g>
					);
				})}
				{/* birch + roofs */}
				<rect x={24} y={300} width={352} height={116} fill="#7dbb6a" />
				<path d="M 40 330 L 90 290 L 140 330 Z M 220 340 L 270 296 L 320 340 Z" fill={C.red} stroke={OL} strokeWidth={4} />
				<rect x={52} y={330} width={76} height={60} fill="#f7ecd6" stroke={OL} strokeWidth={4} />
				<rect x={232} y={340} width={76} height={50} fill="#f7ecd6" stroke={OL} strokeWidth={4} />
				<rect x={196} y={24} width={8} height={392} fill={C.woodDark} />
				<rect x={24} y={210} width={352} height={8} fill={C.woodDark} />
				{/* sill + geraniums */}
				<rect x={-20} y={420} width={440} height={34} rx={8} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
				{[70, 330].map((px, i) => (
					<g key={i} transform={`translate(${px} 420)`}>
						<path d="M -34 0 L -28 -54 L 28 -54 L 34 0 Z" fill="#c7643c" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
						<ellipse cx={0} cy={-84} rx={50} ry={34} fill="#5f9e55" stroke={OL} strokeWidth={5} />
						{[[-24, -100], [10, -112], [28, -86], [-6, -84]].map(([fx, fy], k) => (
							<circle key={k} cx={fx} cy={fy + Math.sin(t * 2 + k + i) * 2} r={12} fill={C.red} stroke={OL} strokeWidth={4} />
						))}
					</g>
				))}
				{/* curtains */}
				<path d={`M -30 -16 L 120 -16 Q 110 200 ${150 + sway} 300 Q 60 330 -30 300 Z`} fill="#f4efe4" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				<path d={`M 430 -16 L 280 -16 Q 290 200 ${250 - sway} 300 Q 340 330 430 300 Z`} fill="#f4efe4" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				{[[20, 40], [70, 120], [20, 200], [380, 40], [330, 120], [380, 200]].map(([dx, dy], i) => (
					<circle key={i} cx={dx} cy={dy} r={10} fill={C.red} opacity={0.75} />
				))}
				<rect x={-44} y={-30} width={488} height={22} rx={11} fill={C.wood} stroke={OL} strokeWidth={6} />
			</g>
			{/* wall clock with pendulum */}
			<g transform="translate(940 250)">
				<g transform={`rotate(${pend} 0 60)`}>
					<line x1={0} y1={60} x2={0} y2={190} stroke={OL} strokeWidth={6} />
					<circle cx={0} cy={196} r={20} fill={C.ochre} stroke={OL} strokeWidth={5} />
				</g>
				<rect x={-70} y={-80} width={140} height={150} rx={20} fill={C.wood} stroke={OL} strokeWidth={OW} />
				<circle cx={0} cy={-6} r={52} fill="#fffaf0" stroke={OL} strokeWidth={6} />
				<line x1={0} y1={-6} x2={0} y2={-40} stroke={OL} strokeWidth={6} strokeLinecap="round" />
				<line x1={0} y1={-6} x2={24} y2={6} stroke={OL} strokeWidth={6} strokeLinecap="round" />
				<path d="M -70 -80 L 0 -120 L 70 -80 Z" fill={C.woodDark} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			</g>
			{/* shelf with jars */}
			<g transform="translate(770 600)">
				<rect x={-20} y={0} width={290} height={24} fill={C.wood} stroke={OL} strokeWidth={OW} />
				{[[10, 70, C.ochre], [80, 90, C.red], [160, 60, '#5b8f6a'], [220, 80, '#f2c230']].map(([jx, jh, col], i) => (
					<g key={i}>
						<rect x={jx as number} y={-(jh as number)} width={52} height={jh as number} rx={10} fill="#fffaf0" stroke={OL} strokeWidth={5} />
						<rect x={(jx as number) + 6} y={-(jh as number) * 0.65} width={40} height={(jh as number) * 0.6} rx={6} fill={col as string} />
						<rect x={(jx as number) - 4} y={-(jh as number) - 14} width={60} height={18} rx={5} fill={C.red} stroke={OL} strokeWidth={4} />
					</g>
				))}
			</g>
			{/* calendar */}
			<g transform="translate(560 520)">
				<rect x={0} y={0} width={130} height={160} rx={8} fill="#fffaf0" stroke={OL} strokeWidth={6} />
				<rect x={0} y={0} width={130} height={44} rx={8} fill={C.red} stroke={OL} strokeWidth={6} />
				<text x={65} y={122} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill={OL}>
					{festive ? '6' : '1'}
				</text>
			</g>
			{festive && (
				<g>
					{/* paper flag garland */}
					<path d="M -10 120 Q 540 260 1090 120" fill="none" stroke={OL} strokeWidth={5} />
					{Array.from({length: 11}).map((_, i) => {
						const u = (i + 0.5) / 11;
						const gx = -10 + u * 1100;
						const gy = 120 + Math.sin(u * Math.PI) * 105;
						const cols = [C.red, '#f2c230', '#7dbb6a', '#7c6cf0', '#fffaf0'];
						return (
							<path key={i} transform={`translate(${gx} ${gy}) rotate(${Math.sin(t * 3 + i) * 5})`} d="M -30 0 L 30 0 L 0 56 Z" fill={cols[i % 5]} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
						);
					})}
					{/* heart balloons */}
					{[[930, 760], [990, 700]].map(([bx, by], i) => (
						<g key={i} transform={`translate(${bx} ${by + Math.sin(t * 2 + i) * 8})`}>
							<path d="M 0 60 Q 10 140 -4 220" fill="none" stroke={OL} strokeWidth={4} />
							<path d="M 0 60 L -46 14 A 26 26 0 0 1 0 -20 A 26 26 0 0 1 46 14 Z" fill={i ? '#f28a9a' : C.red} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
						</g>
					))}
				</g>
			)}
			{/* floor */}
			<rect x={0} y={1290} width={1080} height={630} fill="#c98c55" stroke={OL} strokeWidth={OW} />
			{Array.from({length: 9}).map((_, i) => (
				<line key={i} x1={i * 140 - 60} y1={1290} x2={i * 140 - 260} y2={1920} stroke="#a8713f" strokeWidth={6} />
			))}
			{/* round woven rug */}
			<ellipse cx={440} cy={1330} rx={400} ry={60} fill="#d9483b" stroke={OL} strokeWidth={OW} />
			<ellipse cx={440} cy={1330} rx={320} ry={44} fill="none" stroke="#f2c230" strokeWidth={8} />
			<ellipse cx={440} cy={1330} rx={220} ry={28} fill="none" stroke="#fffaf0" strokeWidth={8} strokeDasharray="26 16" />
		</g>
	);
};

const Table: React.FC<{x: number; w: number; lace?: boolean}> = ({x, w, lace = false}) => (
	<g>
		<rect x={x + 30} y={1110} width={30} height={200} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		<rect x={x + w - 60} y={1110} width={30} height={200} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		<rect x={x} y={1040} width={w} height={40} rx={8} fill={C.wood} stroke={OL} strokeWidth={OW} />
		{/* tablecloth */}
		<path d={`M ${x - 14} 1034 L ${x + w + 14} 1034 L ${x + w + 24} 1150 L ${x - 24} 1150 Z`} fill={lace ? '#fffaf0' : '#fffaf0'} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
		{!lace &&
			Array.from({length: Math.floor(w / 40) + 2}).map((_, i) =>
				[0, 1].map((r) => (
					<rect key={`${i}-${r}`} x={x - 10 + i * 40 + (r % 2) * 20} y={1046 + r * 52} width={20} height={44} fill={C.red} opacity={0.75} />
				)),
			)}
		{lace &&
			Array.from({length: Math.floor((w + 48) / 36)}).map((_, i) => (
				<circle key={i} cx={x - 6 + i * 36} cy={1152} r={16} fill="#fffaf0" stroke={OL} strokeWidth={5} />
			))}
	</g>
);

/** Plate of borscht with steam. */
const Borscht: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x} ${y})`}>
		<ellipse cx={0} cy={0} rx={96} ry={26} fill="#fffaf0" stroke={OL} strokeWidth={6} />
		<ellipse cx={0} cy={-6} rx={74} ry={16} fill="#b8263a" stroke={OL} strokeWidth={4} />
		<path d="M -14 -8 q 10 -8 22 0 q -6 6 -22 0 Z" fill="#fffaf0" />
		<path d="M 26 -10 l 18 -4 M -40 -4 l 14 -6" stroke="#5f9e55" strokeWidth={5} strokeLinecap="round" />
		{/* spoon */}
		<path d="M 40 -12 L 110 -70" stroke={OL} strokeWidth={14} strokeLinecap="round" />
		<path d="M 40 -12 L 110 -70" stroke="#d9d4ca" strokeWidth={6} strokeLinecap="round" />
		{[0, 1, 2].map((i) => {
			const p = (t * 0.7 + i * 0.33) % 1;
			return <path key={i} d={`M ${-30 + i * 28} ${-24 - p * 90} q 12 -16 0 -32 q -12 -16 0 -32`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={(1 - p) * 0.9} />;
		})}
	</g>
);

const Pirozhok: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<ellipse cx={0} cy={0} rx={64} ry={16} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		<path d="M -46 -6 Q -40 -50 0 -52 Q 40 -50 46 -6 Q 0 4 -46 -6 Z" fill="#e0a45a" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<path d="M -30 -30 q 30 -16 60 0" fill="none" stroke="#b87a3a" strokeWidth={4} strokeLinecap="round" />
	</g>
);

const Cake: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x} ${y})`}>
		<ellipse cx={0} cy={0} rx={110} ry={22} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		<rect x={-80} y={-80} width={160} height={76} rx={14} fill="#f6d3a6" stroke={OL} strokeWidth={6} />
		<rect x={-56} y={-140} width={112} height={62} rx={12} fill="#f6d3a6" stroke={OL} strokeWidth={6} />
		<path d="M -80 -62 q 20 18 40 0 q 20 18 40 0 q 20 18 40 0 q 20 18 40 0" fill="none" stroke="#fffaf0" strokeWidth={10} strokeLinecap="round" />
		{[-30, 0, 30].map((k, i) => (
			<circle key={i} cx={k} cy={-150} r={11} fill={C.red} stroke={OL} strokeWidth={4} />
		))}
		<rect x={-4} y={-196} width={8} height={40} fill="#7c6cf0" stroke={OL} strokeWidth={3} />
		<path d={`M 0 -200 q ${-7 + Math.sin(t * 12) * 2} -14 0 -26 q 7 12 0 26`} fill={C.ochre} stroke={OL} strokeWidth={3} />
	</g>
);

// ------------------------------------------------------------------ scenes
/** Scene 1: «Через час на колонке стояла тарелка борща». */
export const SceneBorscht: React.FC<{t: number}> = ({t}) => (
	<>
		<Kitchen t={t} />
		<Table x={560} w={460} />
		<Speaker x={770} y={1042} s={0.78} t={t} mood="sleepy" />
		<Borscht x={770} y={808} t={t} />
		<Pirozhok x={940} y={1036} />
		<Granny x={360} y={1320} s={1.02} face="smile" armR={[58, -40]} armL={[22, -30]} look={0.6} />
		{/* ladle in hand */}
		<g transform="translate(566 1116) rotate(-14)">
			<path d="M 0 0 L 0 -130" stroke={OL} strokeWidth={16} strokeLinecap="round" />
			<path d="M 0 0 L 0 -130" stroke="#d9d4ca" strokeWidth={7} strokeLinecap="round" />
			<path d="M -34 -130 Q 0 -90 34 -130 Z" fill="#d9d4ca" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		</g>
		<NameTag name="Баба Валя" role="кормит колонку" from={0} x={60} y={130} avatar={<Granny x={0} y={250} s={0.4} />} />
		<NameTag name="Аня" role="умная колонка, не замужем" from={0} x={60} y={300} avatar={<Speaker x={0} y={80} s={0.42} t={t} />} />
	</>
);

/** Scene 2: «Сервис недоступен в вашем регионе». */
export const SceneWedding: React.FC<{t: number}> = ({t}) => {
	const shake = Math.sin(t * 60) * 3;
	return (
		<>
			<Kitchen t={t} festive />
			<Table x={250} w={580} lace />
			<Cake x={540} y={1040} t={t} />
			<Speaker x={380} y={1042} s={0.72} t={t} veil mood="love" ring="#f28a9a" body="#f4eefa" />
			<g transform={`translate(${shake} 0)`}>
				<Speaker x={700} y={1042} s={0.72} t={t} bowtie mood="error" body="#3a4560" ring="#ff5a4a" />
			</g>
			{/* error card */}
			<g transform={`translate(700 660) rotate(${-3 + Math.sin(t * 4) * 1.5})`}>
				<rect x={-250} y={-90} width={500} height={170} rx={22} fill={C.red} stroke={OL} strokeWidth={OW} />
				<path d="M -20 80 L 0 140 L 30 80 Z" fill={C.red} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
				<rect x={-26} y={70} width={60} height={16} fill={C.red} />
				<circle cx={-180} cy={-6} r={44} fill="#fffaf0" stroke={OL} strokeWidth={6} />
				<text x={-180} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} fill={C.red}>!</text>
				<text x={50} y={-14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={42} fill="#fffaf0">СЕРВИС</text>
				<text x={50} y={36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={42} fill="#fffaf0">НЕДОСТУПЕН</text>
			</g>
			<Granny x={170} y={1330} s={0.95} face="shock" armL={[150, 20]} armR={[40, -60]} look={1} />
			<Neighbor x={920} y={1330} s={0.95} face="shock" armR={[150, 20]} armL={[40, -60]} look={-1} />
			<NameTag name="Коля" role="колонка деда Коли, жених" from={0} x={60} y={180} avatar={<Speaker x={0} y={80} s={0.42} t={t} bowtie body="#3a4560" ring="#7c6cf0" />} />
		</>
	);
};

export const BabushkaPreview: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 80, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					{t < 40 ? <SceneBorscht t={t} /> : <SceneWedding t={t} />}
				</svg>
				<Subs t={t} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
