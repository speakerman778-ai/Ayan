import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ShotCtx, clamp, easeInOut, easeOut, hash} from '../lib';
import {C, Char, CharProps, OL, OW} from '../cartoon/parts';
import {KaraokeLine, Word} from '../subs/Karaoke';
import {Ball} from './Futbol';
import {AdLabel, Finger, Phone} from './FutFilm';
import wordsJson from '../../public/names/words.json';
import envJson from '../../public/names/env.json';

// «Сочувствуем, если тебя зовут Артём». Voice 0..66.9 s.
export const NAMES_SECONDS = 67.6;
const PHRASES = (wordsJson as {phrases: Word[][]}).phrases;
const ENV = envJson as number[];
const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ek = (t: number, a: number, b: number) => easeInOut(k(t, a, b));
const pop = (t: number, a: number, d = 0.3) => easeOut(k(t, a, a + d));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const talk = (T: number, a: number, b: number) => {
	if (T < a || T > b) return 0;
	const v = ENV[Math.floor(T * 30)] ?? 0;
	return v < 0.12 ? 0 : clamp(v * 1.15);
};
const AD = 23.68; // the Ares phone screen from episode 1: its tap happens at S1 29.2 = here 52.88
const SW = 960; // scene card size
const SH = 1000;

// ================================================================== cast
type Pose = Partial<CharProps> & {x: number; y: number; s?: number};
const TEEN = {headS: 0.84, bodyS: 1.1, headDrop: 14, mouthS: 0.65} as const;
/** Наш Тёма: тёмные торчащие волосы, красное худи, наклейка с именем. */
const Tyoma: React.FC<Pose & {tag?: string}> = ({tag = 'АРТЁМ', ...p}) => {
	const s = p.s ?? 1;
	return (
		<g>
			<Char {...TEEN} shoulderW={86} hair="boy" hairColor="#2b211d" eyeColor="#4a3426" outfit="hoodie" jacket={C.red} trim="#fffaf0" pants="#3d4a66" shoes="#2b2b33" blinkSeed={1.3} {...p} />
			{tag && <NameSticker x={p.x} y={p.y - 300 * s} s={s} text={tag} />}
		</g>
	);
};
/** Другие Артёмы класса. */
const OTHERS: Partial<CharProps>[] = [
	{hair: 'buzz', hairColor: '#c98c55', jacket: '#5f9e55', blinkSeed: 0.2},
	{hair: 'neat', hairColor: '#6b4a32', jacket: '#e8a93a', glasses: true, blinkSeed: 2.2},
	{hair: 'quiff', hairColor: '#2b211d', jacket: '#6f9ad0', blinkSeed: 3.3},
];
const OtherArtem: React.FC<Pose & {i: number}> = ({i, ...p}) => (
	<g>
		<Char {...TEEN} shoulderW={84} outfit="hoodie" trim="#fffaf0" pants="#3d4a66" shoes="#2b2b33" {...OTHERS[i]} {...p} />
		<NameSticker x={p.x} y={p.y - 300 * (p.s ?? 1)} s={p.s ?? 1} text="АРТЁМ" />
	</g>
);
const NameSticker: React.FC<{x: number; y: number; s: number; text: string}> = ({x, y, s, text}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-78} y={-34} width={156} height={68} rx={10} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		<rect x={-78} y={-34} width={156} height={20} rx={8} fill="#24324f" />
		<text x={0} y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={text.length > 6 ? 24 : 30} fill="#24324f">{text}</text>
	</g>
);
const Teacher: React.FC<Pose> = (p) => <Char headS={0.86} bodyS={1.1} headDrop={14} shoulderW={84} hair="wife" hairColor="#8a5530" glasses outfit="jacket" jacket="#2f6b4f" skirt="#3d4a66" shoes="#2b2b33" mouthS={0.7} blinkSeed={0.9} {...p} />;
const Granny: React.FC<Pose> = (p) => <Char headS={0.88} bodyS={1.0} headDrop={14} shoulderW={84} hair="old" hairColor="#d9d4cc" glasses outfit="jacket" jacket="#8a5530" skirt="#6b4a32" shoes="#2b2b33" mouthS={0.8} blinkSeed={1.7} {...p} />;

// ================================================================== props
const Bubble: React.FC<{x: number; y: number; text: string; p: number; fs?: number; tail?: number; color?: string}> = ({x, y, text, p, fs = 54, tail = 0, color = '#fffaf0'}) => {
	if (p <= 0) return null;
	const w = text.length * fs * 0.62 + 70;
	return (
		<g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`} opacity={p}>
			<rect x={-w / 2} y={-fs * 0.95} width={w} height={fs * 1.9} rx={fs * 0.6} fill={color} stroke={OL} strokeWidth={OW} />
			{tail !== 0 && <path d={`M ${tail * 30} ${fs * 0.9} L ${tail * 60} ${fs * 1.9} L ${tail * 70} ${fs * 0.9}`} fill={color} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />}
			{tail !== 0 && <rect x={tail * 28 - 2} y={fs * 0.78} width={46} height={14} fill={color} />}
			<text x={0} y={fs * 0.36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={fs} fill="#24324f">{text}</text>
		</g>
	);
};
const Classroom: React.FC<{t: number; window?: boolean}> = ({t, window = true}) => (
	<g>
		<rect width={SW} height={SH} fill="#e8ecd8" />
		{Array.from({length: 8}).map((_, i) => (
			<rect key={i} x={i * 130} y={0} width={60} height={640} fill="#e0e5cf" />
		))}
		<rect y={640} width={SW} height={360} fill="#c98c55" />
		{Array.from({length: 6}).map((_, i) => (
			<line key={i} x1={0} y1={680 + i * 60} x2={SW} y2={680 + i * 60} stroke="#b87c48" strokeWidth={5} />
		))}
		<rect y={634} width={SW} height={12} fill={OL} />
		{/* blackboard */}
		<rect x={260} y={90} width={560} height={300} rx={10} fill="#2f5a45" stroke={OL} strokeWidth={OW} />
		<text x={540} y={190} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={44} fill="#e8e4dc" opacity={0.85}>2 + 2 = 4</text>
		<path d="M 320 300 q 60 -40 120 0 t 120 0" fill="none" stroke="#e8e4dc" strokeWidth={5} opacity={0.6} />
		<rect x={260} y={384} width={560} height={16} fill="#9c6338" stroke={OL} strokeWidth={4} />
		{/* clock */}
		<circle cx={880} cy={110} r={48} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
		<line x1={880} y1={110} x2={880} y2={80} stroke={OL} strokeWidth={5} />
		<line x1={880} y1={110} x2={880 + Math.cos(t) * 30} y2={110 + Math.sin(t) * 30} stroke={C.red} strokeWidth={4} />
		{window && (
			<g>
				<rect x={30} y={90} width={190} height={420} rx={8} fill="#9cc6e8" stroke={OL} strokeWidth={OW} />
				<line x1={125} y1={90} x2={125} y2={510} stroke={OL} strokeWidth={OW} />
				<line x1={30} y1={300} x2={220} y2={300} stroke={OL} strokeWidth={OW} />
				<circle cx={80 + Math.sin(t * 0.4) * 10} cy={170} r={26} fill="#fffaf0" />
				<path d="M 40 510 Q 70 440 110 470 Q 150 420 210 510 Z" fill="#7dbb6a" stroke={OL} strokeWidth={5} />
				<rect x={10} y={80} width={36} height={450} fill={C.red} stroke={OL} strokeWidth={5} />
			</g>
		)}
		{/* plant */}
		<rect x={870} y={560} width={60} height={70} fill="#c98c55" stroke={OL} strokeWidth={5} />
		{[-1, 0, 1].map((i) => (
			<ellipse key={i} cx={900 + i * 22} cy={530 - Math.abs(i) * -10 + Math.sin(t * 2 + i) * 3} rx={16} ry={38} fill="#5f9e55" stroke={OL} strokeWidth={4} transform={`rotate(${i * 25} ${900 + i * 22} 560)`} />
		))}
	</g>
);
const Desk: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-110} y={-20} width={220} height={30} rx={6} fill="#9c6338" stroke={OL} strokeWidth={OW} />
		<rect x={-100} y={10} width={200} height={120} fill="#c98c55" stroke={OL} strokeWidth={OW} />
		<rect x={-60} y={-38} width={70} height={20} rx={3} fill="#fffaf0" stroke={OL} strokeWidth={4} transform="rotate(-6)" />
	</g>
);
/** Roulette wheel with names; `ang` in degrees. */
const NAMES = ['САША', 'МАША', 'ДАНЯ', 'ЛИЗА', 'АРТЁМ', 'ВИКА', 'ЕГОР', 'СОНЯ'];
const SEG = ['#f2c230', '#6f9ad0', C.red, '#5f9e55', '#e8a93a', '#8fa3bf', '#c98c55', '#d97a9a'];
const Wheel: React.FC<{x: number; y: number; r: number; ang: number; names?: string[]; hl?: number}> = ({x, y, r, ang, names = NAMES, hl = -1}) => {
	const n = names.length;
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle r={r + 26} fill="#9c6338" stroke={OL} strokeWidth={OW} />
			{Array.from({length: 16}).map((_, i) => (
				<circle key={i} cx={Math.cos((i / 16) * Math.PI * 2) * (r + 13)} cy={Math.sin((i / 16) * Math.PI * 2) * (r + 13)} r={7} fill={i % 2 ? '#fff1c0' : '#f2c230'} />
			))}
			<g transform={`rotate(${ang})`}>
				{names.map((nm, i) => {
					const a0 = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2;
					const a1 = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
					const mid = (i / n) * 360;
					return (
						<g key={i}>
							<path d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill={i === hl ? '#fffaf0' : SEG[i % SEG.length]} stroke={OL} strokeWidth={5} />
							<g transform={`rotate(${mid}) translate(0 ${-r * 0.62}) rotate(90)`}>
								<text x={0} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={r * 0.13} fill="#24324f">{nm}</text>
							</g>
						</g>
					);
				})}
			</g>
			<circle r={r * 0.16} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
			<circle r={r * 0.06} fill={C.red} />
			<path d={`M -34 ${-r - 50} L 34 ${-r - 50} L 0 ${-r + 26} Z`} fill={C.red} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
		</g>
	);
};
/** ang so that segment `idx` ends under the top pointer */
const landAng = (idx: number, n: number, turns: number) => -(idx / n) * 360 - turns * 360;

const DocCard: React.FC<{x: number; y: number; title: string; name: string; p: number; rot?: number; stamp?: number}> = ({x, y, title, name, p, rot = 0, stamp = 0}) => (
	<g transform={`translate(${x} ${y + (1 - p) * 300}) rotate(${rot})`} opacity={p}>
		<rect x={-300} y={-190} width={600} height={380} rx={20} fill="#fff1c0" stroke={OL} strokeWidth={OW} />
		<rect x={-300} y={-190} width={600} height={70} rx={18} fill="#6f9ad0" stroke={OL} strokeWidth={OW} />
		<text x={0} y={-140} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fffaf0">{title}</text>
		<rect x={-260} y={-90} width={150} height={190} rx={10} fill="#cfd8e3" stroke={OL} strokeWidth={5} />
		<circle cx={-185} cy={-20} r={40} fill={C.skin} stroke={OL} strokeWidth={4} />
		<path d="M -225 -40 Q -185 -90 -145 -40 Q -185 -60 -225 -40 Z" fill="#2b211d" />
		<path d="M -245 100 Q -185 30 -125 100 Z" fill={C.red} stroke={OL} strokeWidth={4} />
		<text x={-70} y={-40} fontFamily="Inter" fontWeight={600} fontSize={28} fill="#8a8f99">Имя:</text>
		<text x={-70} y={20} fontFamily="Inter" fontWeight={900} fontSize={58} fill="#24324f">{name}</text>
		{[60, 100].map((yy) => (
			<line key={yy} x1={-70} y1={yy} x2={250} y2={yy} stroke="#c9c4bd" strokeWidth={4} />
		))}
		{stamp > 0 && (
			<g transform={`translate(170 80) rotate(-16) scale(${1.6 - 0.6 * stamp})`} opacity={stamp}>
				<rect x={-90} y={-40} width={180} height={80} rx={12} fill="none" stroke={C.red} strokeWidth={8} />
				<text x={0} y={18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill={C.red}>???</text>
			</g>
		)}
	</g>
);
const Column: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => (
	<g>
		<rect x={x - 55} y={y - 30} width={110} height={30} fill="#f4f1ea" stroke={OL} strokeWidth={OW} />
		<rect x={x - 42} y={y - h} width={84} height={h - 30} fill="#f4f1ea" stroke={OL} strokeWidth={OW} />
		{[-20, 0, 20].map((d) => (
			<line key={d} x1={x + d} y1={y - h + 10} x2={x + d} y2={y - 40} stroke="#d9d4cc" strokeWidth={5} />
		))}
		<rect x={x - 60} y={y - h - 30} width={120} height={30} fill="#f4f1ea" stroke={OL} strokeWidth={OW} />
	</g>
);
const Bow: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M 0 -120 Q 70 0 0 120" fill="none" stroke="#9c6338" strokeWidth={12} strokeLinecap="round" />
		<line x1={0} y1={-120} x2={0} y2={120} stroke={OL} strokeWidth={3} />
	</g>
);
/** Red helmet with a crest, for Ares. */
const AresHelmet: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -110 -150 Q -150 -290 0 -300 Q 150 -290 110 -150 Z" fill="#c9c4bd" stroke={OL} strokeWidth={OW} />
		<path d="M -40 -300 Q 0 -400 140 -340 Q 60 -330 40 -290 Z" fill={C.red} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
		<path d="M -60 -300 Q -40 -380 60 -380" fill="none" stroke={C.red} strokeWidth={30} strokeLinecap="round" />
		<path d="M -60 -300 Q -40 -380 60 -380" fill="none" stroke={OL} strokeWidth={4} opacity={0.4} />
		<rect x={-14} y={-250} width={28} height={110} rx={6} fill="#a8a29a" stroke={OL} strokeWidth={5} />
	</g>
);
const Shield: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle r={160} fill="#f2c230" opacity={0.25 * glow} />
		<path d="M -110 -120 L 110 -120 L 110 10 Q 100 110 0 150 Q -100 110 -110 10 Z" fill="#e8a93a" stroke={OL} strokeWidth={OW} />
		<path d="M -70 -84 L 70 -84 L 70 10 Q 64 76 0 104 Q -64 76 -70 10 Z" fill={C.red} stroke={OL} strokeWidth={5} />
		<text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={90} fill="#fffaf0">А</text>
	</g>
);

// ================================================================== scenes (inside the 960×1000 card)
type Scene = {a: number; b: number; tag?: [string, 'bad' | 'good']; r: (T: number, t: number) => React.ReactNode};
const SCENES: Scene[] = [
	// roulette
	{
		a: 0, b: 3.6,
		r: (T) => {
			const p = easeOut(k(T, 0.1, 3.5));
			const ang = landAng(4, 8, 5) * p;
			return (
				<g>
					<rect width={SW} height={SH} fill="#fff1c0" />
					{Array.from({length: 12}).map((_, i) => (
						<path key={i} d={`M 480 520 L ${480 + Math.cos(i * 0.52 + T * 0.3) * 900} ${520 + Math.sin(i * 0.52 + T * 0.3) * 900} L ${480 + Math.cos(i * 0.52 + 0.26 + T * 0.3) * 900} ${520 + Math.sin(i * 0.52 + 0.26 + T * 0.3) * 900} Z`} fill="#f8e6a8" />
					))}
					<text x={480} y={110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill="#24324f">КРУТИМ ИМЯ…</text>
					<Wheel x={480} y={590} r={360} ang={ang} hl={T > 3.5 ? 4 : -1} />
				</g>
			);
		},
	},
	{
		a: 3.6, b: 4.56,
		r: (T) => {
			const p = pop(T, 3.6, 0.35);
			return (
				<g>
					<rect width={SW} height={SH} fill="#fff1c0" />
					<g transform={`translate(480 ${590 - 260 * p}) scale(${1 - 0.6 * p})`}>
						<Wheel x={0} y={0} r={360} ang={landAng(4, 8, 5)} hl={4} />
					</g>
					<g opacity={p}>
						<Tyoma x={480} y={960} s={0.62} face="sad" look={0} armL={[12, -10]} armR={[12, -10]} />
					</g>
					<Bubble x={480} y={470} text="АРТЁМ" p={p} fs={70} color="#f2c230" />
				</g>
			);
		},
	},
	// 1. three more Artyoms in class
	{
		a: 4.56, b: 14.24, tag: ['ПОСЛЕДСТВИЕ №1', 'bad'],
		r: (T, t) => {
			const stand = (i: number) => pop(T, 7.36 + i * 0.22, 0.25);
			const lbl = T > 12.4 ? 'АРТЁМ, КОТОРЫЙ У ОКНА' : T > 10.48 ? 'АРТЁМ Б.' : '';
			return (
				<g>
					<Classroom t={T} />
					{[0, 1, 2].map((i) => (
						<g key={i}>
							<OtherArtem i={i} x={380 + i * 200} y={930 - 50 * stand(i)} s={0.5} face="smile" look={-0.4} armL={[12, -10]} armR={stand(i) > 0.5 ? [150, -10] : [12, -10]} />
							<Desk x={380 + i * 200} y={800} />
						</g>
					))}
					<Tyoma x={150} y={930} s={0.52} face={T > 10.4 ? 'wince' : 'neutral'} look={0.6} armL={[12, -10]} armR={[12, -10]} />
					<Desk x={150} y={800} />
					{lbl && (
						<g transform={`translate(${T > 12.4 ? 330 : 200} 470)`}>
							<Bubble x={0} y={0} text={lbl} p={pop(T, T > 12.4 ? 12.4 : 10.48)} fs={T > 12.4 ? 34 : 46} color="#fff1c0" tail={T > 12.4 ? -2 : 0} />
						</g>
					)}
				</g>
			);
		},
	},
	// 2. nicknames
	{
		a: 14.24, b: 19.19, tag: ['ПОСЛЕДСТВИЕ №2', 'bad'],
		r: (T) => (
			<g>
				<rect width={SW} height={SH} fill="#dff0f7" />
				{Array.from({length: 10}).map((_, i) => (
					<circle key={i} cx={hash(i + 3) * SW} cy={hash(i + 6) * 600} r={6 + hash(i) * 8} fill="#fffaf0" opacity={0.7} />
				))}
				<rect y={760} width={SW} height={240} fill="#7dbb6a" />
				<rect y={754} width={SW} height={12} fill={OL} />
				<Tyoma x={480} y={960} s={0.72} face={T > 17.9 ? 'wince' : 'neutral'} look={Math.sin(T * 3) * 0.6} armL={[12, -10]} armR={[12, -10]} />
				<Bubble x={220} y={200} text="ТЁМА" p={pop(T, 16.56)} fs={60} tail={1} />
				<Bubble x={720} y={300} text="ТЁМЫЧ" p={pop(T, 17.24)} fs={56} tail={-1} color="#fff1c0" />
				<Bubble x={300} y={430} text="АРТЁМКА" p={pop(T, 17.92)} fs={52} tail={1} color="#dff6d8" />
			</g>
		),
	},
	{
		a: 19.19, b: 23.12, tag: ['ПОСЛЕДСТВИЕ №2', 'bad'],
		r: (T, t) => {
			const shout = T > 21.08;
			const sh = shout ? Math.sin(T * 60) * 5 : 0;
			return (
				<g transform={`translate(${sh} 0)`}>
					<rect width={SW} height={SH} fill="#9cc6e8" />
					{/* block of flats */}
					<rect x={40} y={60} width={560} height={760} fill="#e8d6b8" stroke={OL} strokeWidth={OW} />
					{Array.from({length: 4}).map((_, r) =>
						Array.from({length: 3}).map((__, c) => (
							<rect key={`${r}${c}`} x={80 + c * 180} y={100 + r * 170} width={120} height={120} rx={6} fill={r === 1 && c === 1 ? '#3d4f80' : '#cfe3f0'} stroke={OL} strokeWidth={5} />
						)),
					)}
					{[0, 1, 2, 3].map((r) => (
						<rect key={r} x={60} y={236 + r * 170} width={520} height={14} fill="#c98c55" stroke={OL} strokeWidth={4} />
					))}
					<g>
						<clipPath id="win">
							<rect x={260} y={270} width={120} height={120} />
						</clipPath>
						<g clipPath="url(#win)">
							<Granny x={320} y={560} s={0.34} face={shout ? 'shock' : 'smile'} look={0.4} talk={talk(T, 21.08, 22.96)} armL={[60, -40]} armR={[150, -20]} />
						</g>
					</g>
					<rect x={250} y={380} width={140} height={20} fill="#fffaf0" stroke={OL} strokeWidth={4} />
					<rect y={820} width={SW} height={180} fill="#7dbb6a" />
					<rect y={814} width={SW} height={12} fill={OL} />
					<path d="M 600 820 L 960 820 L 960 1000 L 640 1000 Z" fill="#c9b08a" />
					<Tyoma x={760} y={970} s={0.5} face={shout ? 'wince' : 'smile'} look={shout ? -0.9 : 0.3} armL={[12, -10]} armR={[12, -10]} />
					<Ball x={860} y={950 - Math.abs(Math.sin(t * 5)) * (shout ? 0 : 60)} r={22} spin={t * 200} />
					{/* bushes */}
					{[640, 930].map((x) => (
						<g key={x}>
							<circle cx={x} cy={800} r={46} fill="#5f9e55" stroke={OL} strokeWidth={5} />
							<circle cx={x + 10} cy={790} r={6} fill={C.red} />
						</g>
					))}
					<Bubble x={440} y={150} text="ТЁМА, ДОМО-ОЙ!" p={pop(T, 21.08, 0.2)} fs={52} tail={-1} />
				</g>
			);
		},
	},
	// 3. the letter Ё
	{
		a: 23.12, b: 28.4, tag: ['ПОСЛЕДСТВИЕ №3', 'bad'],
		r: (T) => {
			const fall = k(T, 27.2, 27.9);
			const dy = fall * fall * 700;
			return (
				<g>
					<rect width={SW} height={SH} fill="#fffaf0" />
					{Array.from({length: 14}).map((_, i) => (
						<line key={i} x1={0} y1={80 + i * 70} x2={SW} y2={80 + i * 70} stroke="#cfe3f0" strokeWidth={4} />
					))}
					<line x1={120} y1={0} x2={120} y2={SH} stroke="#f2b2b2" strokeWidth={5} />
					<text x={480} y={560} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={210} fill="#24324f" letterSpacing={6}>АРТЕМ</text>
					{/* the two dots above Ё (Е is the 4th letter) */}
					{[-26, 26].map((d, i) => (
						<circle key={i} cx={625 + d + fall * (i ? 40 : -30)} cy={360 + dy} r={22} fill={C.red} stroke={OL} strokeWidth={4} transform={`rotate(${fall * 300} ${625 + d} ${360 + dy})`} />
					))}
					{T > 26 && T < 27.2 && <circle cx={625} cy={360} r={80 + Math.sin(T * 12) * 8} fill="none" stroke={C.red} strokeWidth={6} />}
				</g>
			);
		},
	},
	{
		a: 28.4, b: 33.2, tag: ['ПОСЛЕДСТВИЕ №3', 'bad'],
		r: (T) => (
			<g>
				<rect width={SW} height={SH} fill="#e8ecd8" />
				<rect x={0} y={760} width={SW} height={240} fill="#c98c55" />
				<DocCard x={480} y={300} title="ДОКУМЕНТ" name="АРТЕМ" p={pop(T, 28.5, 0.4)} rot={-4} />
				<DocCard x={480} y={600} title="ЕЩЁ ДОКУМЕНТ" name="АРТЕМИЙ" p={pop(T, 31.0, 0.4)} rot={5} stamp={pop(T, 32.2, 0.2)} />
				<Tyoma x={820} y={990} s={0.42} face="wince" look={-0.8} armL={[12, -10]} armR={[150, -60]} tag="" />
			</g>
		),
	},
	// 4. «Артём, к доске» — three stand up
	{
		a: 33.2, b: 40.96, tag: ['ПОСЛЕДСТВИЕ №4', 'bad'],
		r: (T, t) => {
			const up = (i: number) => (T > 37.68 + i * 0.12 && T < 39.04 ? pop(T, 37.68 + i * 0.12, 0.2) : 0);
			const go = ek(T, 39.24, 40.7);
			const tUp = T > 37.68 ? pop(T, 37.68, 0.2) : 0;
			return (
				<g>
					<Classroom t={T} window={false} />
					<Teacher x={260} y={720} s={0.5} face="neutral" look={0.8} talk={talk(T, 35.04, 37.52)} armL={[12, -10]} armR={T > 35.9 && T < 38 ? [110, -10] : [12, -10]} />
					{[0, 1].map((i) => (
						<g key={i}>
							<OtherArtem i={i} x={560 + i * 220} y={940 - 70 * up(i)} s={0.48} face={up(i) > 0 ? 'smile' : 'neutral'} look={-0.5} armL={[12, -10]} armR={[12, -10]} />
							<Desk x={560 + i * 220} y={820} />
						</g>
					))}
					<Desk x={340} y={820} />
					<Tyoma x={mix(340, 160, go)} y={mix(940 - 70 * tUp, 720, go)} s={mix(0.48, 0.5, go)} face={go > 0 ? 'sad' : 'neutral'} look={go > 0 ? -0.8 : -0.4} armL={[12, -10]} armR={[12, -10]} legL={go > 0 && go < 1 ? 3 + Math.sin(t * 9) * 8 : 3} legR={go > 0 && go < 1 ? 3 - Math.sin(t * 9) * 8 : 3} />
					{go <= 0 && <Desk x={340} y={820} />}
					<Bubble x={360} y={470} text="АРТЁМ, К ДОСКЕ!" p={T < 39 ? pop(T, 36.08, 0.2) : 0} fs={42} tail={-1} />
				</g>
			);
		},
	},
	// plus 1: Ancient Greece — Artemis and her brother Ares
	{
		a: 40.96, b: 49.76, tag: ['ПОЛЬЗА №1', 'good'],
		r: (T, t) => {
			const ares = pop(T, 47.56, 0.4);
			return (
				<g>
					<rect width={SW} height={SH} fill="#9cc6e8" />
					<circle cx={800} cy={160} r={80} fill="#fff1c0" stroke={OL} strokeWidth={OW} />
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M ${120 + i * 280 + ((t * 20) % 60)} ${120 + i * 40} q 40 -40 80 0 q 40 -30 70 10 z`} fill="#fffaf0" stroke={OL} strokeWidth={4} />
					))}
					<path d="M 0 700 Q 240 620 480 680 T 960 660 L 960 1000 L 0 1000 Z" fill="#7dbb6a" stroke={OL} strokeWidth={OW} />
					<path d="M 120 380 L 480 250 L 840 380 Z" fill="#f4f1ea" stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
					<rect x={130} y={380} width={700} height={36} fill="#f4f1ea" stroke={OL} strokeWidth={OW} />
					{[200, 360, 600, 760].map((x) => (
						<Column key={x} x={x} y={760} h={344} />
					))}
					<rect x={110} y={760} width={740} height={34} fill="#f4f1ea" stroke={OL} strokeWidth={OW} />
					<g opacity={pop(T, 44.96, 0.4)}>
						<Char x={ares > 0 ? 380 : 480} y={950} s={0.6} headS={0.86} bodyS={1.0} headDrop={14} shoulderW={80} hair="wife" hairColor="#c98c55" outfit="tee" jacket="#fffaf0" skirt="#fffaf0" shoes="#c98c55" face="smile" mouthS={0.7} look={ares > 0 ? 0.7 : 0} armL={[12, -10]} armR={[60, -40]} blinkSeed={2.7} />
						<Bow x={(ares > 0 ? 380 : 480) + 150} y={720} />
					</g>
					<g opacity={ares} transform={`translate(${60 * (1 - ares)} 0)`}>
						<Char x={640} y={950} s={0.62} headS={0.86} bodyS={1.12} headDrop={14} shoulderW={96} hair="buzz" hairColor="#2b211d" outfit="tank" jacket={C.red} pants="#9c6338" shoes="#9c6338" face="determined" mouthS={0.7} look={-0.6} armL={[12, -10]} armR={[12, -10]} blinkSeed={0.5} />
						<AresHelmet x={640} y={950 - 565 * 0.62 * 0.86 + 230 * 0.4} s={0.4} />
						<Shield x={760} y={760} s={0.6} />
					</g>
					<Bubble x={480} y={140} text={ares > 0 ? 'АРЕС — БРАТ' : 'АРТЕМИДА'} p={pop(T, ares > 0 ? 47.6 : 44.96)} fs={48} color="#fff1c0" />
				</g>
			);
		},
	},
	// AD: Ares VPN app, tap on the helmet
	{
		a: 49.76, b: 54.64, tag: ['ПОЛЬЗА №1', 'good'],
		r: (T, t) => (
			<g>
				<rect width={SW} height={SH} fill="#141015" />
				{Array.from({length: 20}).map((_, i) => (
					<circle key={i} cx={hash(i + 1) * SW} cy={hash(i + 2) * SH} r={2 + hash(i) * 3} fill={C.red} opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 2 + i))} />
				))}
				<g transform="translate(-60 -470)">
					<Phone x={540} y={980} s={1.25} t={t} T={T - AD} mode="ares" />
					<Finger T={T - AD} />
				</g>
			</g>
		),
	},
	// plus 2: «невредимый» — the test bounces off
	{
		a: 54.64, b: 62.48, tag: ['ПОЛЬЗА №2', 'good'],
		r: (T, t) => {
			const glow = pop(T, 57.2, 0.4);
			const fly = k(T, 60.6, 61.4);
			const hit = 61.4;
			const back = k(T, hit, hit + 0.6);
			return (
				<g>
					<rect width={SW} height={SH} fill="#fff1c0" />
					{Array.from({length: 14}).map((_, i) => (
						<path key={i} d={`M 480 560 L ${480 + Math.cos(i * 0.45 + t * 0.4) * 900} ${560 + Math.sin(i * 0.45 + t * 0.4) * 900} L ${480 + Math.cos(i * 0.45 + 0.22 + t * 0.4) * 900} ${560 + Math.sin(i * 0.45 + 0.22 + t * 0.4) * 900} Z`} fill="#f8e6a8" opacity={glow} />
					))}
					<rect y={860} width={SW} height={140} fill="#e8a93a" />
					<rect y={854} width={SW} height={12} fill={OL} />
					<circle cx={420} cy={600} r={300} fill="#f2c230" opacity={0.25 * glow} />
					<Tyoma x={420} y={950} s={0.74} face={T > 60.6 ? 'smirk' : 'calm'} look={0.4} armL={[12, -10]} armR={[80, -30]} />
					<Shield x={560} y={660} s={0.7 + 0.05 * Math.sin(t * 4)} glow={glow} />
					{T > 60.6 && (
						<g transform={`translate(${T < hit ? mix(1060, 700, fly) : mix(700, 1000, back)} ${T < hit ? 560 : mix(560, 120, back)}) rotate(${T < hit ? -10 : back * 400})`}>
							<rect x={-90} y={-120} width={180} height={240} rx={8} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
							<text x={0} y={-70} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#24324f">КОНТРОЛЬНАЯ</text>
							{[-30, 0, 30, 60].map((yy) => (
								<line key={yy} x1={-60} y1={yy} x2={60} y2={yy} stroke="#c9c4bd" strokeWidth={5} />
							))}
						</g>
					)}
					{T > hit && (
						<g transform={`translate(800 760) scale(${pop(T, hit + 0.2, 0.3)})`}>
							<circle r={70} fill="#fffaf0" stroke={C.red} strokeWidth={8} />
							<text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={100} fill={C.red}>5</text>
						</g>
					)}
					<Bubble x={480} y={130} text="НЕВРЕДИМЫЙ" p={pop(T, 57.2)} fs={56} color="#dff6d8" />
				</g>
			);
		},
	},
	// end: what name next?
	{
		a: 62.48, b: 999,
		r: (T, t) => (
			<g>
				<rect width={SW} height={SH} fill="#fff1c0" />
				<text x={480} y={110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} fill="#24324f">КАКОЕ ИМЯ ДАЛЬШЕ?</text>
				<Wheel x={480} y={560} r={330} ang={T * 140} names={['?', '?', '?', '?', '?', '?', '?', '?']} />
				<g transform={`translate(740 860) scale(${pop(T, 65.84, 0.3)})`}>
					<rect x={-190} y={-70} width={380} height={130} rx={40} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
					<path d="M -120 60 L -150 120 L -70 60 Z" fill="#fffaf0" stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
					<rect x={-130} y={48} width={70} height={16} fill="#fffaf0" />
					<text x={0} y={12} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#24324f">ПИШИ ИМЯ</text>
				</g>
			</g>
		),
	},
];

// ================================================================== HUD
const BAD_AT = [4.56, 14.24, 23.12, 33.2];
const GOOD_AT = [40.96, 54.64];
const HUD: React.FC<{T: number; t: number}> = ({T, t}) => {
	if (T < 4.56 || T > 62.48) return null;
	const bad = BAD_AT.filter((a) => T >= a).length;
	const good = GOOD_AT.filter((a) => T >= a).length;
	const meter = clamp(bad * 0.24 - good * 0.36 + 0.02 * Math.sin(t * 6));
	const col = meter > 0.7 ? C.red : meter > 0.4 ? '#e8a93a' : '#5f9e55';
	return (
		<g>
			<g transform="translate(60 150)">
				<rect width={470} height={84} rx={42} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
				<text x={34} y={54} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#24324f">ПОСЛЕДСТВИЯ</text>
				{[0, 1, 2, 3].map((i) => (
					<circle key={i} cx={300 + i * 42} cy={42} r={14} fill={i < bad ? C.red : '#fffaf0'} stroke={OL} strokeWidth={4} />
				))}
			</g>
			<g transform="translate(560 150)">
				<rect width={460} height={84} rx={42} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
				<text x={30} y={54} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#24324f">ТЁМОМЕТР</text>
				<rect x={226} y={26} width={200} height={32} rx={16} fill="#e8e4dc" stroke={OL} strokeWidth={4} />
				<rect x={230} y={30} width={192 * meter} height={24} rx={12} fill={col} />
			</g>
		</g>
	);
};
const Tag: React.FC<{T: number; text: string; kind: 'bad' | 'good'; from: number}> = ({T, text, kind, from}) => {
	const p = pop(T, from, 0.3);
	return (
		<g transform={`translate(${60 - 400 * (1 - p)} 266) rotate(-3)`}>
			<rect width={text.length * 26 + 60} height={70} rx={20} fill={kind === 'bad' ? C.red : '#5f9e55'} stroke={OL} strokeWidth={OW} />
			<text x={30} y={48} fontFamily="Inter" fontWeight={900} fontSize={38} fill="#fffaf0">{text}</text>
		</g>
	);
};

export const NamesFilm: React.FC = () => {
	const frame = useCurrentFrame();
	const T = frame / 30;
	const sc = SCENES.find((s) => T >= s.a && T < s.b) ?? SCENES[SCENES.length - 1];
	const t = T - sc.a;
	const tagFrom = sc.tag ? Math.min(...SCENES.filter((s) => s.tag && s.tag[0] === sc.tag![0]).map((s) => s.a)) : 0;
	const bump = 1 + 0.025 * Math.sin(clamp(t / 0.25) * Math.PI);
	let phrase: Word[] | undefined;
	for (const p of PHRASES) if (T >= p[0].start - 0.25) phrase = p;
	if (phrase && T > phrase[phrase.length - 1].end + 0.35) phrase = undefined;
	return (
		<ShotCtx.Provider value={{t: T, dur: NAMES_SECONDS, scatter: 0}}>
			<AbsoluteFill style={{backgroundColor: '#e8a93a'}}>
				<Audio src={staticFile('names/soundtrack.wav')} />
				<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
					{/* striped warm background, slowly sliding */}
					<rect width={1080} height={1920} fill="#e8a93a" />
					<g transform={`translate(${(T * 20) % 120} 0)`}>
						{Array.from({length: 30}).map((_, i) => (
							<path key={i} d={`M ${-1200 + i * 120} 1920 L ${-1200 + i * 120 + 1920 * 0.6} 0 L ${-1200 + i * 120 + 1920 * 0.6 + 50} 0 L ${-1200 + i * 120 + 50} 1920 Z`} fill="#e3a032" />
						))}
					</g>
					<HUD T={T} t={t} />
					{/* the scene card */}
					<g transform={`translate(540 ${360 + SH / 2}) scale(${bump}) translate(${-SW / 2} ${-SH / 2})`}>
						<rect x={10} y={14} width={SW} height={SH} rx={36} fill={OL} />
						<svg x={0} y={0} width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`}>
							<clipPath id="cardclip">
								<rect width={SW} height={SH} rx={36} />
							</clipPath>
							<g clipPath="url(#cardclip)">{sc.r(T, t)}</g>
						</svg>
						<rect width={SW} height={SH} rx={36} fill="none" stroke={OL} strokeWidth={OW + 2} />
					</g>
					{sc.tag && <Tag T={T} text={sc.tag[0]} kind={sc.tag[1]} from={tagFrom} />}
					{T > 49.76 && T < 54.64 && <AdLabel />}
				</svg>
				{phrase && <KaraokeLine words={phrase} t={T} />}
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
