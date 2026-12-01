import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Char} from '../cartoon/parts';
import {KaraokeLine, Word} from '../subs/Karaoke';
import {ShotCtx} from '../lib';
import {ShnKid, ShnBig, Babushka, GalinaP, GalyaKid, GoshaKid, Pelmen} from './Anketa';
import rawWords from '../../public/shnurok/anketa01-words.json';
import envRaw from '../../public/shnurok/anketa01-env.json';

// «Анкета», серия 1 — flat 2D, 9:16, channel style (thick outline, warm palette, lots of small things, something always moves).

const FPS = 30;
const VW = 1080;
const VH = 1920;
const O = '#3b2a22';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => Easing.inOut(Easing.cubic)(clamp01(v));
const back = (v: number) => Easing.out(Easing.back(1.7))(clamp01(v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

// ------------------------------------------------------------------ words / captions / lip sync
const WORDS = rawWords as Word[];
export const ANKETA2D_DURATION = Math.ceil((WORDS[WORDS.length - 1]?.end ?? 90) + 3.2);
const TI = (i: number) => WORDS[i]?.start ?? 0;
const CAPTIONS: Word[][] = (() => {
	const caps: Word[][] = [];
	let cur: Word[] = [];
	WORDS.forEach((w, i) => {
		const prev = cur[cur.length - 1];
		if (prev && (cur.length >= 4 || /[.!?:…»]$/.test(prev.text) || w.start - prev.end > 0.6)) {
			caps.push(cur);
			cur = [];
		}
		cur.push(w);
		if (i === WORDS.length - 1) caps.push(cur);
	});
	return caps.map((c) => c.map((w, i) => (i < c.length - 1 ? {...w, end: c[i + 1].start} : w)));
})();
const ENV = envRaw as number[];
const SPEAK: {who: string; start: number; end: number}[] = (() => {
	const who = [null, 'gal', 'gosha', 'bab', 'bab', 'bab'];
	const out: {who: string; start: number; end: number}[] = [];
	let q = -1;
	let st = 0;
	WORDS.forEach((w) => {
		if (w.text.includes('«')) {
			q++;
			st = w.start;
		}
		if (w.text.includes('»') && who[q]) out.push({who: who[q] as string, start: st, end: w.end});
	});
	return out;
})();
const AbsCtx = React.createContext(0);
const useTalk = (who: string) => {
	const abs = React.useContext(AbsCtx);
	return SPEAK.some((s) => s.who === who && abs >= s.start - 0.03 && abs <= s.end + 0.05) ? clamp01(((ENV[Math.round(abs * FPS)] ?? 0) - 0.12) * 1.5) : 0;
};
type F = React.ComponentProps<typeof Char>['face'];
type FP = {x: number; y: number; s: number; face?: F; armL?: [number, number]; armR?: [number, number]};
const GalT: React.FC<FP> = (p) => <GalinaP {...p} talk={useTalk('gal')} />;
const GoshaT: React.FC<FP> = (p) => <GoshaKid {...p} talk={useTalk('gosha')} />;
const BabT: React.FC<FP & {towel?: boolean}> = (p) => <Babushka {...p} talk={useTalk('bab')} />;
const KID_HAIR = ['buzz', 'curly', 'pigtails', 'quiff', 'long', 'crew', 'sweep'] as const;
const KID_COL = ['#3d6fb5', '#5f9e55', '#e8a93a', '#8a5a9a', '#d9483b', '#2b9a9a', '#c0603e'];
const ClassKid: React.FC<FP & {k: number}> = ({k, ...p}) => (
	<Char legL={0} legR={0} armS={0.8} legS={0.8} legGap={22} legW={0.82} {...p} hair={KID_HAIR[k % 7]} hairColor={['#2b211d', '#7a4a2a', '#d9b06a', '#1b1410', '#a0522d'][k % 5]} jacket={KID_COL[k % 7]} pants="#2f3340" kid headS={0.95} bodyS={0.85} headDrop={10} />
);

// ------------------------------------------------------------------ small props
const Window2D: React.FC<{x: number; y: number; w: number; h: number; t: number; night?: boolean; curtains?: string}> = ({x, y, w, h, t, night = true, curtains = '#d9483b'}) => (
	<g>
		<rect x={x} y={y} width={w} height={h} fill={night ? '#1d2b4f' : '#bfe0ff'} stroke={O} strokeWidth={9} />
		{night && <circle cx={x + w * 0.72} cy={y + h * 0.25} r={w * 0.11} fill="#fff1c0" stroke={O} strokeWidth={5} />}
		{night &&
			Array.from({length: 18}).map((_, i) => {
				const k = (t * (0.08 + hash(i) * 0.06) + hash(i + 3)) % 1;
				return <circle key={i} cx={x + 14 + hash(i + 7) * (w - 28) + Math.sin(t + i) * 6} cy={y + 10 + k * (h - 20)} r={3 + hash(i) * 3} fill="#fff" opacity={0.85} />;
			})}
		{!night && <ellipse cx={x + w * 0.3} cy={y + h * 0.3} rx={w * 0.18} ry={h * 0.06} fill="#fff" opacity={0.9} />}
		<path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h * 0.38} L ${x + w} ${y + h * 0.38}`} stroke={O} strokeWidth={7} />
		<rect x={x - 26} y={y + h - 4} width={w + 52} height={26} rx={6} fill="#f4f1ea" stroke={O} strokeWidth={7} />
		{curtains && (
			<>
				<path d={`M ${x - 60} ${y - 30} L ${x + 30} ${y - 30} Q ${x + 10 + Math.sin(t * 1.2) * 6} ${y + h * 0.5} ${x + 40} ${y + h + 40} L ${x - 60} ${y + h + 40} Z`} fill={curtains} stroke={O} strokeWidth={7} strokeLinejoin="round" />
				<path d={`M ${x + w + 60} ${y - 30} L ${x + w - 30} ${y - 30} Q ${x + w - 10 + Math.sin(t * 1.2 + 1) * 6} ${y + h * 0.5} ${x + w - 40} ${y + h + 40} L ${x + w + 60} ${y + h + 40} Z`} fill={curtains} stroke={O} strokeWidth={7} strokeLinejoin="round" />
				<rect x={x - 80} y={y - 44} width={w + 160} height={16} rx={8} fill="#9c6338" stroke={O} strokeWidth={5} />
			</>
		)}
	</g>
);
const Floor: React.FC<{y: number; c1?: string; c2?: string}> = ({y, c1 = '#c98c55', c2 = '#9c6338'}) => (
	<g>
		<rect y={y} width={VW} height={VH - y} fill={c1} stroke={O} strokeWidth={8} />
		{Array.from({length: 9}).map((_, i) => (
			<path key={i} d={`M ${-200 + i * 170} ${VH} L ${60 + i * 120} ${y}`} stroke={c2} strokeWidth={5} opacity={0.55} />
		))}
	</g>
);
const Rug: React.FC<{x: number; y: number; w: number; c?: string}> = ({x, y, w, c = '#d9483b'}) => (
	<g>
		<ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill={c} stroke={O} strokeWidth={7} />
		<ellipse cx={x} cy={y} rx={w * 0.72} ry={w * 0.11} fill="none" stroke="#f2c230" strokeWidth={8} strokeDasharray="26 16" />
	</g>
);
/** Soviet wall carpet */
const WallCarpet: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
	<g>
		<rect x={x} y={y} width={w} height={h} rx={10} fill="#8a2a2a" stroke={O} strokeWidth={8} />
		<rect x={x + 20} y={y + 20} width={w - 40} height={h - 40} rx={6} fill="none" stroke="#e8a93a" strokeWidth={8} />
		{Array.from({length: 3}).map((_, r) =>
			Array.from({length: 4}).map((_, c) => {
				const cx = x + w * (0.2 + c * 0.2);
				const cy = y + h * (0.25 + r * 0.25);
				return (
					<g key={`${r}${c}`}>
						<path d={`M ${cx} ${cy - 46} L ${cx + 34} ${cy} L ${cx} ${cy + 46} L ${cx - 34} ${cy} Z`} fill="#e8a93a" stroke={O} strokeWidth={4} />
						<path d={`M ${cx} ${cy - 22} L ${cx + 16} ${cy} L ${cx} ${cy + 22} L ${cx - 16} ${cy} Z`} fill="#2f4f86" />
					</g>
				);
			}),
		)}
		{Array.from({length: 12}).map((_, i) => <line key={i} x1={x + 10 + i * ((w - 20) / 11)} y1={y + h} x2={x + 10 + i * ((w - 20) / 11)} y2={y + h + 22} stroke="#e8a93a" strokeWidth={5} />)}
	</g>
);
/** old CRT + beige tower on a wooden desk; screen shows the stream */
const OldPC: React.FC<{x: number; y: number; t: number; viewers: number; lag?: boolean; smoke?: number}> = ({x, y, t, viewers, lag, smoke = 0}) => {
	const fr = lag ? Math.floor(t * 1.2) / 1.2 : t;
	return (
		<g transform={`translate(${x} ${y})`}>
			{/* desk */}
			<rect x={-330} y={0} width={660} height={36} rx={8} fill="#c98c55" stroke={O} strokeWidth={8} />
			<rect x={-300} y={36} width={34} height={330} fill="#9c6338" stroke={O} strokeWidth={7} />
			<rect x={266} y={36} width={34} height={330} fill="#9c6338" stroke={O} strokeWidth={7} />
			<rect x={120} y={36} width={150} height={150} fill="#b97c48" stroke={O} strokeWidth={7} />
			<circle cx={195} cy={110} r={12} fill="#e8a93a" stroke={O} strokeWidth={5} />
			{/* tower */}
			<rect x={150} y={-300} width={130} height={300} rx={10} fill="#e6dfcf" stroke={O} strokeWidth={8} />
			<rect x={170} y={-270} width={90} height={14} rx={4} fill="#9aa3b5" stroke={O} strokeWidth={4} />
			<rect x={170} y={-240} width={90} height={14} rx={4} fill="#9aa3b5" stroke={O} strokeWidth={4} />
			<circle cx={215} cy={-180} r={14} fill={lag ? '#e0312b' : '#5fbf4a'} stroke={O} strokeWidth={4} />
			{Array.from({length: 5}).map((_, i) => <line key={i} x1={175} y1={-120 + i * 18} x2={255} y2={-120 + i * 18} stroke={O} strokeWidth={4} />)}
			{/* CRT */}
			<path d="M -250 -40 L -230 -330 L 90 -330 L 110 -40 Z" fill="#e6dfcf" stroke={O} strokeWidth={9} strokeLinejoin="round" />
			<rect x={-200} y={-300} width={260} height={210} rx={18} fill="#1b2a4a" stroke={O} strokeWidth={7} />
			<rect x={-190} y={-290} width={170} height={130} rx={8} fill="#3d6fb5" />
			<circle cx={-110 + Math.sin(fr * 2) * 40} cy={-230} r={20} fill="#f2c230" stroke={O} strokeWidth={4} />
			{lag && <g transform={`translate(-105 -225) rotate(${(t * 360) % 360})`}><circle r={26} fill="none" stroke="#fff" strokeWidth={7} strokeDasharray="90 70" /></g>}
			<rect x={-10} y={-290} width={60} height={190} fill="#0f1a30" />
			{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-4} y={-282 + i * 34} width={36 + (i % 2) * 8} height={10} fill="#9fb7d6" />)}
			<rect x={-190} y={-150} width={70} height={34} rx={6} fill="#e0312b" />
			<text x={-155} y={-125} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#fff">LIVE</text>
			<text x={-110} y={-124} fontFamily="Inter" fontWeight={900} fontSize={26} fill="#fff">👁 {viewers}</text>
			<rect x={-110} y={-40} width={90} height={40} fill="#cfc6b2" stroke={O} strokeWidth={6} />
			{/* keyboard + mouse + webcam + mug */}
			<rect x={-240} y={-24} width={240} height={26} rx={6} fill="#e6dfcf" stroke={O} strokeWidth={6} />
			<ellipse cx={40} cy={-12} rx={20} ry={13} fill="#e6dfcf" stroke={O} strokeWidth={5} />
			<rect x={-90} y={-360} width={60} height={34} rx={10} fill="#2b2b33" stroke={O} strokeWidth={5} />
			<circle cx={-60} cy={-343} r={8} fill="#3aa0ff" />
			<rect x={-310} y={-70} width={50} height={64} rx={8} fill="#f4f1ea" stroke={O} strokeWidth={6} />
			<path d="M -260 -54 q 22 10 0 30" fill="none" stroke={O} strokeWidth={6} />
			{[0, 1].map((i) => {
				const k = (t * 0.6 + i * 0.5) % 1;
				return <path key={i} d={`M ${-292 + i * 16} ${-84 - k * 70} q 12 -16 0 -32`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7 * (1 - k)} />;
			})}
			{/* smoke */}
			{smoke > 0 &&
				Array.from({length: 9}).map((_, i) => {
					const ph = (t * 0.45 + i / 9) % 1;
					return <circle key={i} cx={215 + Math.sin(t * 2 + i) * 50 * ph} cy={-310 - ph * 620} r={(34 + ph * 110) * smoke} fill="#8a8f99" opacity={(1 - ph) * 0.8 * smoke} stroke={O} strokeWidth={5} strokeOpacity={0.4} />;
				})}
		</g>
	);
};
const Stool: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-80} y={-20} width={160} height={28} rx={8} fill="#c98c55" stroke={O} strokeWidth={7} />
		<path d="M -60 8 L -74 180 M 60 8 L 74 180 M -66 110 L 66 110" stroke={O} strokeWidth={14} strokeLinecap="round" />
		<path d="M -60 8 L -74 180 M 60 8 L 74 180 M -66 110 L 66 110" stroke="#9c6338" strokeWidth={6} strokeLinecap="round" />
	</g>
);
const Bed: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-20} y={-260} width={36} height={330} rx={8} fill="#9c6338" stroke={O} strokeWidth={7} />
		<rect x={0} y={-40} width={420} height={90} rx={14} fill="#f4f1ea" stroke={O} strokeWidth={8} />
		<rect x={60} y={-70} width={360} height={80} rx={20} fill="#5f7fb5" stroke={O} strokeWidth={8} />
		{[0, 1, 2, 3].map((i) => <circle key={i} cx={110 + i * 80} cy={-30} r={10} fill="#f4f1ea" />)}
		<rect x={8} y={-110} width={110} height={70} rx={24} fill="#fff" stroke={O} strokeWidth={7} />
	</g>
);
const Shelf2D: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={0} y={0} width={240} height={18} rx={5} fill="#9c6338" stroke={O} strokeWidth={6} />
		{[0, 1, 2].map((i) => (
			<g key={i} transform={`translate(${30 + i * 72} -70)`}>
				<rect x={-24} y={0} width={48} height={70} rx={10} fill="#f4f1ea" stroke={O} strokeWidth={5} opacity={0.9} />
				<rect x={-20} y={30} width={40} height={36} rx={6} fill={['#d9483b', '#e8a93a', '#5f9e55'][i]} />
				<rect x={-26} y={-10} width={52} height={14} rx={4} fill={['#d9483b', '#3d6fb5', '#e8a93a'][i]} stroke={O} strokeWidth={4} />
			</g>
		))}
	</g>
);
const WallClock: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -60 -80 L 0 -120 L 60 -80 L 60 50 L -60 50 Z" fill="#9c6338" stroke={O} strokeWidth={7} strokeLinejoin="round" />
		<circle cy={-20} r={42} fill="#f4f1ea" stroke={O} strokeWidth={6} />
		<path d={`M 0 -20 L ${Math.sin(t * 0.5) * 28} ${-20 - Math.cos(t * 0.5) * 28} M 0 -20 L ${Math.sin(t * 0.05 + 2) * 18} ${-20 - Math.cos(t * 0.05 + 2) * 18}`} stroke={O} strokeWidth={6} strokeLinecap="round" />
		<g transform={`translate(0 50) rotate(${Math.sin(t * 4.2) * 14})`}>
			<line y2={100} stroke={O} strokeWidth={5} />
			<circle cy={106} r={15} fill="#e8a93a" stroke={O} strokeWidth={5} />
		</g>
	</g>
);
const Door: React.FC<{x: number; y: number; open?: number}> = ({x, y, open = 0}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={0} y={0} width={260} height={560} fill="#4a3426" stroke={O} strokeWidth={8} />
		<path d={`M 0 0 L ${260 * (1 - open * 0.7)} ${open * 30} L ${260 * (1 - open * 0.7)} ${560 - open * 30} L 0 560 Z`} fill="#c98c55" stroke={O} strokeWidth={8} strokeLinejoin="round" />
		<circle cx={220 * (1 - open * 0.7)} cy={300} r={12} fill="#e8a93a" stroke={O} strokeWidth={5} />
		<rect x={-16} y={-16} width={292} height={20} fill="#f4f1ea" stroke={O} strokeWidth={6} />
	</g>
);

// ------------------------------------------------------------------ backgrounds
/** grandma's flat: wallpaper, carpet, bed, window, shelf, clock; PC desk on the right */
const GrandmaRoom: React.FC<{t: number; night?: boolean; viewers?: number; lag?: boolean; smoke?: number; door?: number; noPC?: boolean}> = ({t, night = true, viewers = 0, lag, smoke = 0, door = 0, noPC}) => (
	<g>
		<rect width={VW} height={VH} fill={night ? '#d8c39a' : '#f3e3c3'} />
		{Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${i * 150 + 40} 0 L ${i * 150 + 40} 1260`} stroke={night ? '#c9b085' : '#e6cfa6'} strokeWidth={26} />)}
		{Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i % 8) * 150 + 115} cy={60 + Math.floor(i / 8) * 250} r={12} fill={night ? '#c9b085' : '#e6cfa6'} />)}
		<rect y={0} width={VW} height={60} fill="#9c6338" stroke={O} strokeWidth={8} />
		<Window2D x={560} y={180} w={330} h={430} t={t} night={night} />
		<WallCarpet x={40} y={300} w={420} h={560} />
		<WallClock x={980} y={320} t={t} />
		<Shelf2D x={760} y={760} />
		{door > 0 && <Door x={60} y={700} open={door} />}
		<Floor y={1260} />
		<Rug x={540} y={1560} w={420} />
		<Bed x={60} y={1260} />
		{!noPC && <OldPC x={720} y={1210} t={t} viewers={viewers} lag={lag} smoke={smoke} />}
		{/* lamp light */}
		{night && <ellipse cx={540} cy={900} rx={700} ry={900} fill="#ffd27a" opacity={0.12} />}
	</g>
);
/** classroom from the back: board, teacher, kids' heads from behind */
const ClassFront: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={VW} height={VH} fill="#f3e3c3" />
		<rect width={VW} height={90} fill="#e8d4ad" stroke={O} strokeWidth={6} />
		{[0, 1].map((k) => <Window2D key={k} x={60 + k * 820} y={200} w={140} h={420} t={t} night={false} curtains="" />)}
		<rect x={250} y={230} width={580} height={380} rx={14} fill="#2f5a45" stroke={O} strokeWidth={10} />
		<rect x={240} y={610} width={600} height={24} fill="#c98c55" stroke={O} strokeWidth={6} />
		<text x={540} y={380} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={56} fill="#f4f1ea" opacity={0.9}>Кем я стану,</text>
		<text x={540} y={460} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={56} fill="#f4f1ea" opacity={0.9}>когда вырасту?</text>
		<path d="M 300 560 l 60 -8" stroke="#f4f1ea" strokeWidth={6} opacity={0.6} />
		<circle cx={540} cy={160} r={46} fill="#fff" stroke={O} strokeWidth={6} />
		<path d={`M 540 160 L ${540 + Math.sin(t * 0.5) * 30} ${160 - Math.cos(t * 0.5) * 30} M 540 160 L 556 172`} stroke={O} strokeWidth={5} strokeLinecap="round" />
		{['А', 'Б', 'В', 'Г'].map((l, i) => (
			<g key={l}>
				<rect x={262 + i * 150} y={110} width={106} height={70} rx={8} fill="#fbf3e2" stroke={O} strokeWidth={5} />
				<text x={315 + i * 150} y={160} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill={['#d9483b', '#3d6fb5', '#5f9e55', '#e8a93a'][i]}>{l}</text>
			</g>
		))}
		{/* teacher's desk */}
		<rect x={640} y={800} width={360} height={30} rx={6} fill="#c98c55" stroke={O} strokeWidth={7} />
		<rect x={660} y={830} width={320} height={160} fill="#9c6338" stroke={O} strokeWidth={7} />
		<rect x={700} y={760} width={90} height={40} rx={6} fill="#f7f8fa" stroke={O} strokeWidth={5} />
		<rect x={705} y={740} width={90} height={40} rx={6} fill="#f7f8fa" stroke={O} strokeWidth={5} transform="rotate(-5 750 760)" />
		<circle cx={930} cy={770} r={28} fill="#d9483b" stroke={O} strokeWidth={5} />
		<Floor y={990} c1="#c98c55" />
	</g>
);
/** classroom front: kids at desks facing us, back wall with posters */
const ClassKids: React.FC<{t: number; faces: (k: number) => F; mine?: F; gosha?: F; goshaArm?: boolean; papers?: boolean}> = ({t, faces, mine = 'neutral', gosha = 'smile', goshaArm, papers}) => {
	const rows: {y: number; s: number; xs: number[]}[] = [
		{y: 1080, s: 0.62, xs: [190, 450, 710, 930]},
		{y: 1380, s: 0.78, xs: [130, 420, 760]},
		{y: 1740, s: 0.98, xs: [180, 560, 900]},
	];
	let k = 0;
	return (
		<g>
			<rect width={VW} height={VH} fill="#f3e3c3" />
			<rect width={VW} height={90} fill="#e8d4ad" stroke={O} strokeWidth={6} />
			{[0, 1, 2].map((i) => (
				<g key={i}>
					<rect x={90 + i * 330} y={200} width={230} height={290} rx={10} fill="#fbf3e2" stroke={O} strokeWidth={7} />
					<circle cx={205 + i * 330} cy={300} r={60} fill={['#7fc4f0', '#f2c230', '#5f9e55'][i]} stroke={O} strokeWidth={6} />
					<rect x={130 + i * 330} y={400} width={150} height={14} rx={6} fill="#9aa3b5" />
					<rect x={130 + i * 330} y={430} width={110} height={14} rx={6} fill="#9aa3b5" />
				</g>
			))}
			<rect x={60} y={600} width={960} height={26} rx={8} fill="#9c6338" stroke={O} strokeWidth={6} />
			{Array.from({length: 12}).map((_, i) => <rect key={i} x={90 + i * 76} y={530} width={50} height={70} rx={5} fill={['#d9483b', '#3d6fb5', '#e8a93a', '#5f9e55'][i % 4]} stroke={O} strokeWidth={4} />)}
			<Floor y={820} />
			{rows.map((r, ri) =>
				r.xs.map((x) => {
					const kk = k++;
					const isMine = ri === 1 && x === 420;
					const isGosha = ri === 0 && x === 930;
					return (
						<g key={`${ri}${x}`}>
							{isMine ? <ShnKid x={x} y={r.y} s={r.s} face={mine} /> : isGosha ? <GoshaT x={x} y={r.y} s={r.s} face={gosha} armR={goshaArm ? [150, 20] : undefined} /> : <ClassKid k={kk} x={x} y={r.y} s={r.s} face={faces(kk)} />}
							<g transform={`translate(${x} ${r.y - 150 * r.s}) scale(${r.s})`}>
								<path d="M -230 0 L 230 0 L 250 40 L -250 40 Z" fill="#d9b07a" stroke={O} strokeWidth={9} strokeLinejoin="round" />
								<rect x={-240} y={40} width={480} height={230} fill="#c98c55" stroke={O} strokeWidth={9} />
								{papers && <rect x={-70} y={-8} width={140} height={22} rx={4} fill="#f7f8fa" stroke={O} strokeWidth={5} />}
								{papers && isMine && <path d="M -50 0 L 50 0" stroke="#d9483b" strokeWidth={5} />}
							</g>
						</g>
					);
				}),
			)}
		</g>
	);
};
/** grown-up streamer room, webcam view: he sits behind the desk facing us */
const StreamRoom: React.FC<{t: number; dim?: number}> = ({t, dim = 0}) => (
	<g>
		<rect width={VW} height={VH} fill="#2c2547" />
		{Array.from({length: 6}).map((_, i) => <rect key={i} x={i * 190 - 20} y={0} width={170} height={1250} fill="#332b52" />)}
		<rect y={0} width={VW} height={24} fill={Math.sin(t * 1.5) > 0 ? '#c04bff' : '#3aa0ff'} />
		<ellipse cx={540} cy={20} rx={600} ry={120} fill={Math.sin(t * 1.5) > 0 ? '#c04bff' : '#3aa0ff'} opacity={0.18} />
		<Window2D x={680} y={220} w={300} h={380} t={t} night curtains="#5a3a7a" />
		{/* acoustic panels */}
		{[0, 1].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={70 + c * 130} y={230 + r * 130} width={110} height={110} rx={10} fill={(r + c) % 2 ? '#3b2a5a' : '#4a356e'} stroke={O} strokeWidth={6} />))}
		{/* shelf with figures */}
		<rect x={60} y={560} width={400} height={20} rx={6} fill="#9c6338" stroke={O} strokeWidth={6} />
		{[0, 1, 2, 3].map((i) => (
			<g key={i} transform={`translate(${110 + i * 95} 560)`}>
				<rect x={-22} y={-70} width={44} height={70} rx={10} fill={['#d9483b', '#3d6fb5', '#e8a93a', '#5f9e55'][i]} stroke={O} strokeWidth={5} />
				<circle cy={-92} r={24} fill="#f6c9a0" stroke={O} strokeWidth={5} />
			</g>
		))}
		{/* neon sign */}
		<text x={540} y={185} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill="none" stroke="#ff7ad9" strokeWidth={6} opacity={0.8 + 0.2 * Math.sin(t * 6)}>ШНУРОК LIVE</text>
		{/* ring light glow behind him */}
		<circle cx={540} cy={860} r={300} fill="none" stroke="#fff6dc" strokeWidth={22} opacity={0.35 - dim * 0.2} />
		<rect y={1250} width={VW} height={VH - 1250} fill="#1e1a30" />
	</g>
);
/** the desk in front of the streamer (drawn after him) */
const StreamDesk: React.FC<{t: number}> = ({t}) => (
	<g transform="translate(0 170)">
		<rect x={-20} y={1240} width={VW + 40} height={60} rx={10} fill="#1b1d2a" stroke={O} strokeWidth={9} />
		<rect x={-20} y={1300} width={VW + 40} height={620} fill="#14151f" stroke={O} strokeWidth={9} />
		{/* monitors (backs) at the sides */}
		{[-1, 1].map((d) => (
			<g key={d} transform={`translate(${540 + d * 380} 1000) rotate(${d * -6})`}>
				<rect x={-170} y={-130} width={340} height={230} rx={14} fill="#14161f" stroke={O} strokeWidth={9} />
				<rect x={-150} y={-112} width={300} height={194} rx={8} fill="#232637" />
				<ellipse cx={0} cy={-10} rx={200} ry={140} fill="#3a5aa8" opacity={0.15} />
				<rect x={-16} y={100} width={32} height={140} fill="#14161f" stroke={O} strokeWidth={7} />
			</g>
		))}
		{/* RGB keyboard */}
		<rect x={330} y={1214} width={420} height={40} rx={10} fill="#1b1d2a" stroke={O} strokeWidth={7} />
		{Array.from({length: 12}).map((_, i) => <rect key={i} x={346 + i * 33} y={1222} width={26} height={22} rx={4} fill={`hsl(${(t * 120 + i * 30) % 360} 90% 60%)`} />)}
		{/* mic arm */}
		<path d="M 900 1240 L 840 1060 L 700 980" fill="none" stroke={O} strokeWidth={22} strokeLinecap="round" />
		<path d="M 900 1240 L 840 1060 L 700 980" fill="none" stroke="#2b2b33" strokeWidth={12} strokeLinecap="round" />
		<rect x={640} y={930} width={70} height={120} rx={30} fill="#2b2b33" stroke={O} strokeWidth={7} transform="rotate(-30 675 990)" />
		{/* can + mug */}
		<rect x={170} y={1150} width={60} height={92} rx={10} fill="#3aa0ff" stroke={O} strokeWidth={6} />
		<rect x={180} y={1170} width={40} height={20} fill="#fff" opacity={0.7} />
	</g>
);
/** new empty flat: bare walls, bulb, boxes to the ceiling */
const NewFlat: React.FC<{t: number}> = ({t}) => {
	const boxes: [number, number, string][] = [
		[120, 0, 'КУХНЯ'], [120, 1, ''], [120, 2, 'КНИГИ'], [120, 3, ''], [300, 0, ''], [300, 1, 'ПОСУДА'],
		[880, 0, 'КОМП!'], [880, 1, ''], [880, 2, 'БАБУШКА'], [700, 0, ''], [960, 3, ''],
	];
	const sw = Math.sin(t * 1.3) * 6;
	return (
		<g>
			<rect width={VW} height={VH} fill="#e9e1cf" />
			<rect y={0} width={VW} height={40} fill="#d8cfbb" />
			<Window2D x={380} y={300} w={320} h={420} t={t} night={false} curtains="" />
			<path d={`M 540 40 L ${540 + sw} 220`} stroke={O} strokeWidth={6} />
			<circle cx={540 + sw} cy={244} r={26} fill="#fff3c4" stroke={O} strokeWidth={6} />
			<ellipse cx={540} cy={260} rx={260} ry={200} fill="#fff3c4" opacity={0.25} />
			<Floor y={1300} c1="#d9b07a" c2="#b98f5c" />
			{boxes.map(([x, k, l], i) => (
				<g key={i} transform={`translate(${x} ${1300 - 170 * (k + 1)}) rotate(${(hash(i) - 0.5) * 4})`}>
					<rect x={-100} y={0} width={200} height={170} rx={8} fill={i % 2 ? '#c9a06a' : '#b98f5c'} stroke={O} strokeWidth={8} />
					<rect x={-100} y={-4} width={200} height={26} fill="#e8d9b0" stroke={O} strokeWidth={5} />
					{l && <text y={110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={O}>{l}</text>}
				</g>
			))}
		</g>
	);
};

// ------------------------------------------------------------------ overlays
const Big: React.FC<{t: number; at: number; text: string; y?: number; size?: number; color?: string; out?: number}> = ({t, at, text, y = 600, size = 140, color = '#f5c542', out = 1e9}) =>
	t < at || t > out ? null : (
		<g transform={`translate(540 ${y}) scale(${back((t - at) / 0.3)})`}>
			<text textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} fill={color} stroke={O} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">{text}</text>
		</g>
	);
const Pill: React.FC<{t: number; at: number; text: string; y?: number; out?: number}> = ({t, at, text, y = 200, out = 1e9}) =>
	t < at || t > out ? null : (
		<g transform={`translate(540 ${y}) scale(${back((t - at) / 0.35)})`}>
			<rect x={-text.length * 15 - 40} y={-40} width={text.length * 30 + 80} height={80} rx={40} fill="#f2c230" stroke={O} strokeWidth={7} />
			<text y={14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={38} fill={O}>{text}</text>
		</g>
	);
const Stamp: React.FC<{t: number; at: number; text: string; x: number; y: number; r: number; col?: string; s?: number}> = ({t, at, text, x, y, r, col = '#2f4f86', s = 1}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * back((t - at) / 0.3)})`}>
			<rect x={-200} y={-80} width={400} height={160} fill="#f7f8fa" stroke={O} strokeWidth={7} />
			{[0, 1, 2].map((i) => <line key={i} x1={-180} y1={-50 + i * 44} x2={180} y2={-50 + i * 44} stroke="#cfe0ff" strokeWidth={3} />)}
			<text y={-34} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={24} fill="#7a7f8a">Кем я стану?</text>
			<text y={44} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={62} fill={col} style={{fontStyle: 'italic'}}>{text}</text>
		</g>
	);
const LiveBadge: React.FC<{n: string}> = ({n}) => (
	<g transform="translate(40 50)">
		<rect width={120} height={54} rx={10} fill="#e0312b" stroke={O} strokeWidth={5} />
		<text x={60} y={38} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">LIVE</text>
		<rect x={132} width={70 + n.length * 22} height={54} rx={10} fill="#000" opacity={0.65} />
		<text x={150} y={38} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">👁 {n}</text>
	</g>
);
const Counter: React.FC<{t: number; at: number; from: number; to: number; dur?: number; y?: number; out?: number}> = ({t, at, from, to, dur = 1.2, y = 380, out = 1e9}) => {
	if (t < at || t > out) return null;
	const v = Math.round(lerp(from, to, ease((t - at) / dur)));
	return (
		<g transform={`translate(540 ${y}) scale(${back((t - at) / 0.35)})`}>
			<rect x={-300} y={-80} width={600} height={160} rx={30} fill="#1b1d2a" stroke={O} strokeWidth={8} />
			<circle cx={-220} cy={0} r={22} fill="#e0312b" opacity={0.6 + 0.4 * Math.sin(t * 8)} />
			<text x={40} y={32} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={92} fill="#fff">{v.toLocaleString('ru-RU')}</text>
		</g>
	);
};
const GalHead: React.FC<{s?: number}> = ({s = 0.2}) => (
	<g transform={`translate(0 ${566 * s}) scale(${s})`}>
		<Char x={0} y={0} s={1} hair="wife" hairColor="#6b4a32" glasses jacket="#3d6fb5" headOnly face="smile" headS={0.82} bodyS={1.12} headDrop={18} />
	</g>
);
const Donation: React.FC<{t: number; at: number; lines: string[]; small?: string[]; smallAt?: number; zoom?: number; y?: number}> = ({t, at, lines, small, smallAt = 1e9, zoom = 0, y = 380}) => {
	if (t < at) return null;
	const k = back((t - at) / 0.4);
	return (
		<g transform={`translate(540 ${lerp(y, y + 60, zoom)}) scale(${k * (1 + zoom * 0.22) * 0.92})`}>
			<rect x={-420} y={-190} width={840} height={small ? 430 : 310} rx={30} fill="#2a1f3d" stroke="#c04bff" strokeWidth={9} />
			<circle cx={-320} cy={-96} r={60} fill="#f4ead6" stroke={O} strokeWidth={6} />
			<g transform="translate(-320 -96)"><GalHead s={0.21} /></g>
			<text x={-236} y={-116} fontFamily="Inter" fontWeight={900} fontSize={46} fill="#fff">Галина Петровна</text>
			<text x={-236} y={-62} fontFamily="Inter" fontWeight={900} fontSize={42} fill="#f5c542">100 ₽</text>
			{lines.map((l, i) => <text key={i} x={-370} y={14 + i * 58} fontFamily="Inter" fontWeight={800} fontSize={46} fill="#fff">{l}</text>)}
			{small && small.map((l, i) => <text key={i} x={-370} y={160 + i * 36} fontFamily="Inter" fontWeight={600} fontSize={27} fill="#c9bfe0" opacity={t > smallAt ? 1 : 0.5}>{l}</text>)}
		</g>
	);
};
type Msg = {nick: string; col: string; text: string; at: number; big?: boolean};
const Chat: React.FC<{t: number; msgs: Msg[]}> = ({t, msgs}) => {
	const shown = msgs.filter((m) => t >= m.at).slice(-8);
	const x = 590;
	return (
		<g>
			<rect x={x} y={230} width={VW - x - 30} height={830} rx={24} fill="#0e0b16" opacity={0.9} stroke="#c04bff" strokeWidth={5} />
			<text x={x + 30} y={290} fontFamily="Inter" fontWeight={900} fontSize={32} fill="#c9bfe0">ЧАТ</text>
			{shown.map((m, i) => {
				const yy = 360 + i * 92;
				const k = ease((t - m.at) / 0.2);
				return (
					<g key={i} opacity={k} transform={`translate(${(1 - k) * 40} 0)`}>
						{m.big && <rect x={x + 14} y={yy - 46} width={VW - x - 58} height={86} rx={12} fill="#d9483b" opacity={0.4} />}
						<text x={x + 30} y={yy - 10} fontFamily="Inter" fontWeight={900} fontSize={27} fill={m.col}>{m.nick}</text>
						<text x={x + 30} y={yy + 28} fontFamily="Inter" fontWeight={800} fontSize={m.big ? 34 : 29} fill="#fff">{m.text}</text>
					</g>
				);
			})}
		</g>
	);
};
const Avatar: React.FC<{x: number; y: number; t: number; at: number; label: string; children: React.ReactNode}> = ({x, y, t, at, label, children}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) scale(${back((t - at) / 0.35)})`}>
			<circle r={110} fill="#f4ead6" stroke={O} strokeWidth={8} />
			<clipPath id={`av2${x}`}><circle r={104} /></clipPath>
			<g clipPath={`url(#av2${x})`}>{children}</g>
			<rect x={-120} y={120} width={240} height={56} rx={14} fill="#1b1d2a" stroke={O} strokeWidth={5} />
			<text y={158} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#fff">{label}</text>
		</g>
	);
const Icon: React.FC<{t: number; at: number; x: number; y: number; label: string; children: React.ReactNode}> = ({t, at, x, y, label, children}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) scale(${back((t - at) / 0.35)})`}>
			<circle r={140} fill="#f4ead6" stroke={O} strokeWidth={8} />
			{children}
			<rect x={-160} y={150} width={320} height={60} rx={14} fill="#1b1d2a" stroke={O} strokeWidth={5} />
			<text y={192} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">{label}</text>
		</g>
	);
const Choice: React.FC<{t: number; at: number; n: string; l1: string; l2: string; x: number; col: string}> = ({t, at, n, l1, l2, x, col}) =>
	t < at ? null : (
		<g transform={`translate(${x} 820) scale(${back((t - at) / 0.35)})`}>
			<rect x={-240} y={-180} width={480} height={360} rx={36} fill={col} stroke={O} strokeWidth={10} />
			<text y={-10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={150} fill="#fff" stroke={O} strokeWidth={10} paintOrder="stroke">{n}</text>
			<text y={74} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff" stroke={O} strokeWidth={7} paintOrder="stroke">{l1}</text>
			<text y={126} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff" stroke={O} strokeWidth={7} paintOrder="stroke">{l2}</text>
		</g>
	);
const Paper: React.FC<{x: number; y: number; r?: number; text?: string; old?: boolean; s?: number}> = ({x, y, r = -3, text = 'СТРИМЕР', old, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<rect x={-260} y={-120} width={520} height={240} fill={old ? '#efe6cf' : '#f7f8fa'} stroke={O} strokeWidth={8} />
		{old && <path d="M -260 -50 L -150 -120 M 130 120 L 260 40" stroke="#c9b48a" strokeWidth={4} />}
		<text y={-54} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={32} fill="#7a7f8a">Кем я стану, когда вырасту?</text>
		<text y={56} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={90} fill="#2f4f86" style={{fontStyle: 'italic'}}>{text}</text>
	</g>
);

// ------------------------------------------------------------------ scenes
type Scene = {at: number; draw: (t: number) => React.ReactNode; zoom?: (t: number, dur: number) => [number, number, number]; shake?: (t: number) => number};
const SC: Scene[] = [];
const Streamer: React.FC<{face: F}> = ({face}) => <ShnBig x={540} y={1760} s={1.5} face={face} armL={[30, 50]} armR={[30, 50]} />;

// 1. hook: 8 years later — the stream, a donation from «Галина Петровна»
SC.push({
	at: 0,
	zoom: (t, d) => [1 + 0.06 * ease(t / d), 540, 900],
	draw: (t) => {
		const don = TI(9);
		return (
			<>
				<StreamRoom t={t} />
				<Streamer face={t > don ? 'shock' : 'smile'} />
				<StreamDesk t={t} />
				<LiveBadge n="50 000" />
				{t < don && <Big t={t} at={0.1} text="УЧИТЕЛЬНИЦА" y={440} size={100} />}
				<Big t={t} at={TI(6)} out={don} text="ЧЕРЕЗ 8 ЛЕТ" y={570} size={92} color="#fff" />
				<Donation t={t} at={don} lines={['…']} />
			</>
		);
	},
});

// 2. 5th grade: questionnaires — врач, юрист, футболист… СТРИМЕР
SC.push({
	at: TI(14),
	zoom: (t, d) => [1 + 0.05 * ease(t / d), 540, 1200],
	draw: (t) => {
		const at = TI(14);
		const papers = TI(19) - at;
		return (
			<>
				<ClassKids t={t} faces={() => 'think'} mine={t > TI(31) - at ? 'joy' : 'think'} papers={t > papers} />
				<Pill t={t} at={0.2} out={papers} text="5 класс" />
				<Stamp t={t} at={TI(27) - at} text="врач" x={290} y={330} r={-6} col="#5f6b7d" s={0.8} />
				<Stamp t={t} at={TI(28) - at} text="юрист" x={790} y={420} r={5} col="#5f6b7d" s={0.8} />
				<Stamp t={t} at={TI(29) - at} text="футболист" x={420} y={560} r={-3} col="#5f6b7d" s={0.8} />
				{t > TI(33) - at - 0.1 && <rect width={VW} height={VH} fill="#000" opacity={0.35} />}
				<Stamp t={t} at={TI(33) - at - 0.1} text="СТРИМЕР" x={540} y={800} r={-4} col="#d9483b" s={1.3} />
			</>
		);
	},
});

// 3. reading aloud: «Стример?» — she laughs, the class laughs, Gosha shouts
SC.push({
	at: TI(34),
	draw: (t) => {
		const at = TI(34);
		const mine = TI(44) - at;
		const laugh = TI(46) - at;
		const cls = TI(50) - at;
		const gosha = TI(52) - at;
		if (t < cls - 0.1)
			return (
				<>
					<ClassFront t={t} />
					<GalT x={420} y={1500} s={1.25} face={t > laugh ? 'laugh' : 'neutral'} armR={t > 1 ? [70, 40] : undefined} />
					{t > mine - 0.3 && <Paper x={540} y={440} r={-4} s={back((t - mine + 0.3) / 0.35)} />}
					{t > laugh && <Big t={t} at={laugh} text="ХА-ХА!" y={1000} size={120} color="#f5c542" />}
				</>
			);
		return (
			<>
				<ClassKids t={t} faces={(k) => (t > cls + (k % 4) * 0.12 ? 'laugh' : 'neutral')} mine="sad" gosha={t > gosha ? 'laugh' : 'laugh'} goshaArm={t > gosha} />
				{t < gosha && <Big t={t} at={cls} text="ХА-ХА-ХА" y={330} size={130} color="#f5c542" />}
				{t > gosha && (
					<g transform={`translate(700 300) scale(${back((t - gosha) / 0.3)})`}>
						<path d="M -300 -90 Q -300 -130 -260 -130 L 260 -130 Q 300 -130 300 -90 L 300 60 Q 300 100 260 100 L 120 100 L 180 180 L 40 100 L -260 100 Q -300 100 -300 60 Z" fill="#fff" stroke={O} strokeWidth={8} />
						<text y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#d9483b">СТРИМЕР</text>
						<text y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={38} fill={O}>С 3 ЗРИТЕЛЯМИ!</text>
					</g>
				)}
			</>
		);
	},
	shake: (t) => (t > TI(50) - TI(34) && t < TI(52) - TI(34) ? 3 : 0),
});

// 4. grandma, me and Pelmen; the questionnaire into the drawer; first stream: 3 viewers
SC.push({
	at: TI(61),
	draw: (t) => {
		const at = TI(61);
		const drawer = TI(72) - at;
		const stream = TI(79) - at;
		const three = TI(88) - at;
		if (t < drawer - 0.1)
			return (
				<>
					<GrandmaRoom t={t} night={false} noPC />
					<Babushka x={300} y={1720} s={1.4} face="smile" />
					<ShnKid x={700} y={1740} s={1.45} face="smile" />
					<Pelmen x={930} y={1780} s={0.9} t={t} look={-1} />
					<Pill t={t} at={0.3} text="бабушка · я · кот Пельмень" />
				</>
			);
		if (t < stream)
			return (
				<>
					<GrandmaRoom t={t} night viewers={0} />
					<ShnKid x={330} y={1700} s={1.45} face="determined" />
					<g transform={`translate(540 ${lerp(700, 1080, ease((t - drawer - 0.8) / 0.8))})`} opacity={1 - ease((t - drawer - 1.5) / 0.3)}>
						<Paper x={0} y={0} />
					</g>
					<g transform="translate(540 1220)">
						<rect x={-340} y={-40} width={680} height={270} fill="#9c6338" stroke={O} strokeWidth={9} />
						<rect x={-320} y={-62} width={640} height={44} fill="#c98c55" stroke={O} strokeWidth={8} />
						<circle cy={110} r={20} fill="#e8a93a" stroke={O} strokeWidth={6} />
					</g>
				</>
			);
		return (
			<>
				<GrandmaRoom t={t} night viewers={t > three ? 3 : 0} />
				<ShnKid x={300} y={1700} s={1.45} face={t > three ? 'joy' : 'determined'} />
				<Pelmen x={560} y={1760} s={0.9} t={t} look={1} />
				{t < three && <Pill t={t} at={0} text="первый стрим" />}
				<Avatar x={210} y={420} t={t} at={TI(90) - at} label="бабушка">
					<g transform="translate(0 230) scale(0.44)"><Char x={0} y={0} s={1} hair="old" hairColor="#c9c4bc" hat="platok" hatColor="#d9483b" glasses jacket="#5f7fb5" headOnly face="smile" headS={0.82} bodyS={1} headDrop={18} /></g>
				</Avatar>
				<Avatar x={540} y={420} t={t} at={TI(93) - at} label="тётя Валя">
					<g transform="translate(0 230) scale(0.44)"><Char x={0} y={0} s={1} hair="curly" hairColor="#b5652d" jacket="#8a5a9a" headOnly face="smile" headS={0.82} bodyS={1} headDrop={18} /></g>
				</Avatar>
				<Avatar x={870} y={420} t={t} at={TI(97) - at} label="кот">
					<g transform="translate(0 140) scale(0.55)"><Pelmen x={0} y={0} s={1} t={t} /></g>
				</Avatar>
			</>
		);
	},
});

// 5. grandma scolds from the door; I stream at night in a whisper
SC.push({
	at: TI(98),
	draw: (t) => {
		const at = TI(98);
		const night = TI(115) - at;
		if (t < night - 0.1)
			return (
				<>
					<GrandmaRoom t={t} night={false} viewers={7} door={1} />
					<BabT x={260} y={1640} s={1.4} face="determined" armR={[110, 60]} />
					<ShnKid x={780} y={1740} s={1.4} face="wince" />
					<Big t={t} at={TI(110) - at} text="СВЕТ МОТАЕШЬ!" y={330} size={92} color="#ff5a4a" />
				</>
			);
		return (
			<>
				<GrandmaRoom t={t} night viewers={7} />
				<rect width={VW} height={VH} fill="#0b1226" opacity={0.35} />
				<ellipse cx={680} cy={1000} rx={420} ry={520} fill="#7fa8ff" opacity={0.12} />
				<ShnKid x={300} y={1700} s={1.45} face="smile" />
				<Pelmen x={560} y={1760} s={0.9} t={t} look={1} />
				<Pill t={t} at={0} text="день — уроки · ночь — стрим" />
				<Big t={t} at={TI(122) - at} text="ш-ш-ш…" y={420} size={110} color="#9fb7d6" />
			</>
		);
	},
});

// 6. a year: 100 viewers; the PC lags, the fan roars, smoke; grandma with a towel
SC.push({
	at: TI(127),
	draw: (t) => {
		const at = TI(127);
		const lag = TI(136) - at;
		const smoke = TI(146) - at;
		const bab = TI(147) - at;
		return (
			<>
				<GrandmaRoom t={t} night={t < bab} viewers={100} lag={t > lag} smoke={t > smoke ? clamp01((t - smoke) / 0.8) : 0} />
				<ShnKid x={300} y={1700} s={1.45} face={t > smoke ? 'shock' : t > lag ? 'wince' : 'joy'} />
				<Pelmen x={560} y={1760} s={0.9} t={t} look={t > smoke ? 1 : 0} />
				{t > bab - 0.3 && <BabT x={lerp(-250, 190, ease((t - bab + 0.3) / 0.7))} y={1700} s={1.35} face="shock" towel />}
				<Pill t={t} at={0.2} out={lag} text="через год · 100 зрителей" />
				<Big t={t} at={TI(137) - at} out={smoke} text="ВЖЖЖЖЖ" y={420} size={110} color="#9fb7d6" />
				{t > smoke && t < bab && <Big t={t} at={smoke} text="ДЫМ!" y={420} size={130} color="#ff5a4a" />}
			</>
		);
	},
	shake: (t) => (t > TI(137) - TI(127) && t < TI(146) - TI(127) ? 2.5 : 0),
});

// 7. saving → upgrade; «Ну хоть не дымит»
SC.push({
	at: TI(159),
	draw: (t) => {
		const at = TI(159);
		const upg = TI(178) - at;
		const bab = TI(184) - at;
		return (
			<>
				<GrandmaRoom t={t} night={false} viewers={240} />
				<ShnKid x={460} y={1720} s={1.45} face={t > upg ? 'joy' : 'determined'} />
				{t > bab - 0.4 && <BabT x={150} y={1690} s={1.3} face={t > TI(190) - at ? 'smile' : 'neutral'} />}
				{t > upg && (
					<g>
						{[[560, 1700, 'видеокарта', TI(180)], [760, 1740, 'микрофон', TI(181)], [960, 1700, 'камера', TI(183)]].map(([x, y, l, a], i) =>
							t > (a as number) - at ? (
								<g key={i} transform={`translate(${x} ${y}) scale(${back((t - ((a as number) - at)) / 0.3) * 0.8})`}>
									<rect x={-110} y={-150} width={220} height={150} rx={10} fill="#c9a06a" stroke={O} strokeWidth={8} />
									<rect x={-110} y={-96} width={220} height={26} fill="#e8d9b0" />
									<text y={-26} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={O}>{l as string}</text>
								</g>
							) : null,
						)}
					</g>
				)}
				{t < upg && <rect width={VW} height={VH} fill="#000" opacity={0.4} />}
				{t < upg && (
					<>
						<Icon t={t} at={TI(162) - at} x={270} y={420} label="без столовой">
							<rect x={-86} y={-24} width={172} height={76} rx={10} fill="#9aa3b5" stroke={O} strokeWidth={6} />
							<ellipse cy={10} rx={56} ry={22} fill="#f7f8fa" stroke={O} strokeWidth={5} />
						</Icon>
						<Icon t={t} at={TI(166) - at} x={810} y={420} label="продал игрушки">
							<rect x={-70} y={-70} width={76} height={100} rx={8} fill="#d9483b" stroke={O} strokeWidth={6} />
							<circle cx={44} cy={6} r={40} fill="#f2c230" stroke={O} strokeWidth={6} />
							<rect x={-24} y={44} width={90} height={40} fill="#f7f8fa" stroke={O} strokeWidth={4} />
							<text x={21} y={73} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={O}>200₽</text>
						</Icon>
						<Icon t={t} at={TI(169) - at} x={540} y={880} label="копилка">
							<ellipse cy={14} rx={88} ry={66} fill="#f29b9b" stroke={O} strokeWidth={6} />
							<circle cx={-62} cy={-4} r={20} fill="#f29b9b" stroke={O} strokeWidth={5} />
							<rect x={-18} y={-56} width={38} height={9} rx={3} fill={O} />
							{[0, 1, 2].map((i) => {
								const k = (t * 1.2 + i / 3) % 1;
								return <circle key={i} cy={-130 + k * 74} r={18} fill="#f2c230" stroke={O} strokeWidth={4} opacity={1 - k} />;
							})}
						</Icon>
					</>
				)}
				{t > upg && t < bab && <Big t={t} at={upg} text="ОБНОВКА!" y={400} size={120} />}
			</>
		);
	},
});

// 8. 3 years: 1000; moving; no internet for a month — stream from the phone on the windowsill
SC.push({
	at: TI(194),
	zoom: (t) => (t > TI(218) - TI(194) ? [1 + 0.7 * ease((t - (TI(218) - TI(194))) / 0.8), 560, 560] : [1 + 0.02 * t / 10, 540, 1100]),
	draw: (t) => {
		const at = TI(194);
		const move = TI(199) - at;
		const net = TI(211) - at;
		const sill = TI(218) - at;
		if (t < move - 0.1)
			return (
				<>
					<GrandmaRoom t={t} night viewers={1000} />
					<ShnKid x={300} y={1700} s={1.5} face="joy" />
					<Counter t={t} at={0.1} from={240} to={1000} dur={1.4} />
				</>
			);
		return (
			<>
				<NewFlat t={t} />
				{t < sill ? (
					<>
						<Babushka x={340} y={1720} s={1.35} face="neutral" />
						<ShnKid x={680} y={1740} s={1.45} face="sad" />
						<Pelmen x={900} y={1780} s={0.9} t={t} />
						<Pill t={t} at={0} out={net} text="переезд" />
						{t > net && (
							<g transform={`translate(540 360) rotate(-3) scale(${back((t - net) / 0.35)})`}>
								<rect x={-340} y={-96} width={680} height={192} rx={16} fill="#f7f8fa" stroke={O} strokeWidth={8} />
								<text y={-20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#d9483b">ИНТЕРНЕТ</text>
								<text y={52} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill={O}>через 30 дней</text>
							</g>
						)}
					</>
				) : (
					<>
						<ShnKid x={540} y={740} s={1.0} face="determined" armR={[120, 60]} />
						<g transform="translate(620 300)">
							<rect x={-40} y={-70} width={80} height={140} rx={14} fill="#1b1d2a" stroke={O} strokeWidth={7} />
							<rect x={-30} y={-58} width={60} height={110} rx={8} fill="#3a5aa8" />
							<circle cx={-12} cy={-42} r={7} fill="#e0312b" />
						</g>
						<g transform="translate(860 170)">
							{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 28} y={-i * 18} width={20} height={22 + i * 18} rx={4} fill={i < 1 + Math.floor((t * 2) % 3) ? '#3b2a22' : '#3b2a2244'} />)}
						</g>
					</>
				)}
			</>
		);
	},
});

// 9. 8 years: 50 000; own room; the questionnaire from the drawer
SC.push({
	at: TI(230),
	zoom: (t, d) => [1 + 0.06 * ease(t / d), 540, 900],
	draw: (t) => {
		const at = TI(230);
		const draw = TI(242) - at;
		return (
			<>
				<StreamRoom t={t} />
				<Streamer face={t > draw ? 'think' : 'joy'} />
				<StreamDesk t={t} />
				<Counter t={t} at={0.2} from={1000} to={50000} dur={1.6} out={draw} />
				{t > draw && (
					<g transform={`translate(540 ${lerp(1300, 700, ease((t - draw) / 0.8))})`}>
						<Paper x={0} y={0} r={-4} old />
					</g>
				)}
			</>
		);
	},
});

// 10. today: big stream; the donation
SC.push({
	at: TI(258),
	zoom: (t, d) => [1 + 0.08 * ease(t / d), 540, 900],
	draw: (t) => {
		const at = TI(258);
		const don = TI(265) - at;
		return (
			<>
				<StreamRoom t={t} />
				<Streamer face={t > TI(271) - at ? 'shock' : 'smile'} />
				<StreamDesk t={t} />
				<LiveBadge n="50 000" />
				<Pill t={t} at={0.2} out={don} text="большой стрим" y={300} />
				{t > don - 0.2 && t < don + 0.25 && <rect width={VW} height={VH} fill="#c04bff" opacity={0.3} />}
				<Donation t={t} at={don} lines={t > TI(273) - at ? ['Помнишь анкету?', t > TI(275) - at ? 'Я была неправа.' : ''] : ['…']} />
			</>
		);
	},
});

// 11. chat explodes; Gosha: «Прочитай вслух!»; the chat chants «ВСЛУХ!»
SC.push({
	at: TI(278),
	draw: (t) => {
		const at = TI(278);
		const gosha = TI(285) - at;
		const chant = TI(297) - at;
		const nicks: [string, string][] = [['kotik_2009', '#7fd0ff'], ['Lena_play', '#ff9be0'], ['dimon228', '#9bff9b'], ['Shkolnik', '#ffd27f'], ['xXproXx', '#c9a6ff'], ['Mila', '#ff9b9b'], ['ToxaGG', '#7fffd4'], ['Nastya', '#ffb37f']];
		const msgs: Msg[] = [
			{nick: 'kotik_2009', col: '#7fd0ff', text: 'ЭТО ТА САМАЯ УЧИЛКА?!', at: 0.2},
			{nick: 'Lena_play', col: '#ff9be0', text: 'ого 😳', at: 0.6},
			{nick: 'dimon228', col: '#9bff9b', text: 'читай!!', at: 1.0},
			{nick: 'xXproXx', col: '#c9a6ff', text: 'история века', at: 1.3},
			{nick: 'Gosha_Boss', col: '#ff6a5a', text: 'ПРОЧИТАЙ ВСЛУХ!', at: TI(288) - at, big: true},
			{nick: 'Gosha_Boss', col: '#ff6a5a', text: 'посмейся над ней 😂', at: TI(290) - at, big: true},
			...Array.from({length: 16}, (_, i) => ({nick: nicks[i % 8][0], col: nicks[i % 8][1], text: 'ВСЛУХ! ВСЛУХ!', at: chant + i * 0.18})),
		];
		return (
			<>
				<rect width={VW} height={VH} fill="#2c2547" />
				<g transform="translate(-250 0)">
					<StreamRoom t={t} />
					<Streamer face={t > chant ? 'wince' : 'shock'} />
					<StreamDesk t={t} />
				</g>
				<LiveBadge n="50 000" />
				<Chat t={t} msgs={msgs} />
				{t > gosha && t < chant && (
					<g transform={`translate(290 420) scale(${back((t - gosha) / 0.35)})`}>
						<circle r={120} fill="#f4ead6" stroke="#ff6a5a" strokeWidth={10} />
						<clipPath id="goshaAv"><circle r={112} /></clipPath>
						<g clipPath="url(#goshaAv)"><g transform="translate(0 250) scale(0.44)"><Char x={0} y={0} s={1} hair="capback" hairColor="#2b211d" jacket="#d9483b" headOnly face="laugh" headS={0.84} bodyS={1.1} headDrop={18} /></g></g>
						<text y={170} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff" stroke={O} strokeWidth={7} paintOrder="stroke">ГОША</text>
						<text y={214} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill="#f5c542" stroke={O} strokeWidth={5} paintOrder="stroke">тот самый</text>
					</g>
				)}
				{t > chant && <Big t={t} at={chant + 0.4} text="ВСЛУХ!" y={1180} size={140} color="#ff5a4a" />}
			</>
		);
	},
	shake: (t) => (t > TI(297) - TI(278) ? 3 : 0),
});

// 12. small print + flashback: little Galya at the board, the class laughs
SC.push({
	at: TI(303),
	draw: (t) => {
		const at = TI(303);
		const read = TI(310) - at;
		const past = TI(317) - at;
		if (t < past - 0.1)
			return (
				<>
					<StreamRoom t={t} dim={1} />
					<Streamer face={t > TI(315) - at ? 'shock' : 'neutral'} />
					<StreamDesk t={t} />
					<rect width={VW} height={VH} fill="#000" opacity={0.3} />
					<Donation t={t} at={0} lines={['Помнишь анкету?', 'Я была неправа.']} small={['P.S. Мою анкету в детстве тоже', 'прочитали вслух. Я хотела стать певицей.']} smallAt={TI(308) - at} zoom={ease((t - read) / 1.2)} />
				</>
			);
		return (
			<g style={{filter: 'sepia(0.55)'}}>
				<ClassFront t={t} />
				<GalyaKid x={540} y={1560} s={1.15} face="sad" />
				{[[150, 1900], [930, 1900]].map(([x, y], i) => <ClassKid key={i} k={i + 3} x={x} y={y} s={1.0} face="laugh" />)}
				<Pill t={t} at={0} text="Галя · 1985" />
				<Stamp t={t} at={TI(324) - at} text="ПЕВИЦА" x={540} y={850} r={-4} col="#c04bff" s={1.1} />
				<Big t={t} at={0.4} text="ХА-ХА!" y={1100} size={100} />
			</g>
		);
	},
});

// 13. choice
SC.push({
	at: TI(328),
	zoom: (t, d) => [1.06 - 0.06 * ease(t / d), 540, 900],
	draw: (t) => {
		const at = TI(328);
		return (
			<>
				<StreamRoom t={t} dim={1} />
				<Streamer face="think" />
				<StreamDesk t={t} />
				<LiveBadge n="50 000" />
				<rect width={VW} height={VH} fill="#000" opacity={0.45 * ease(t / 0.5)} />
				<text x={540} y={420} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={74} fill="#fff" stroke={O} strokeWidth={11} paintOrder="stroke" opacity={ease((t - (TI(332) - at)) / 0.4)}>ЧТО БЫ СДЕЛАЛ ТЫ?</text>
				<Choice t={t} at={TI(336) - at} n="1" l1="ПРОЧИТАТЬ" l2="ВСЁ ВСЛУХ" x={290} col="#b8322a" />
				<Choice t={t} at={TI(340) - at} n="2" l1="ЗАКРЫТЬ ДОНАТ" l2="«СПАСИБО»" x={790} col="#3d6fb5" />
				{t > TI(340) - at + 1.2 && <text x={540} y={1130} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#f5c542" stroke={O} strokeWidth={8} paintOrder="stroke">пиши в комментах 👇</text>}
			</>
		);
	},
});

// ------------------------------------------------------------------ composition
const FADE = 0.25;
const Layer: React.FC<{sc: Scene; dur: number; first: boolean}> = ({sc, dur, first}) => {
	const lt = useCurrentFrame() / FPS;
	const [z, cx, cy] = sc.zoom ? sc.zoom(lt, dur) : [1 + 0.035 * ease(lt / Math.max(1, dur)), 540, 1100];
	const sh = sc.shake?.(lt) ?? 0;
	const dx = sh ? Math.sin(lt * 53) * sh * 3 : 0;
	const dy = sh ? Math.cos(lt * 47) * sh * 3 : 0;
	const enter = first ? 1 : clamp01(lt / FADE);
	return (
		<ShotCtx.Provider value={{t: lt, dur: 1, scatter: 0}}>
			<AbsCtx.Provider value={sc.at + lt}>
				<AbsoluteFill style={{opacity: enter}}>
					<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
						<g transform={`translate(${dx} ${dy}) translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>{sc.draw(lt)}</g>
					</svg>
				</AbsoluteFill>
			</AbsCtx.Provider>
		</ShotCtx.Provider>
	);
};
export const Anketa2D: React.FC<{audio?: string}> = ({audio = ''}) => {
	const t = useCurrentFrame() / FPS;
	let ci = -1;
	CAPTIONS.forEach((c, i) => {
		if (c[0].start - 0.05 <= t) ci = i;
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SC.map((sc, i) => {
				const from = Math.round(sc.at * FPS);
				const end = i < SC.length - 1 ? SC[i + 1].at : ANKETA2D_DURATION;
				const to = i < SC.length - 1 ? Math.round((end + FADE) * FPS) : ANKETA2D_DURATION * FPS;
				return (
					<Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
						<Layer sc={sc} dur={end - sc.at} first={i === 0} />
					</Sequence>
				);
			})}
			{ci >= 0 && t < WORDS[WORDS.length - 1].end + 0.6 && <KaraokeLine key={ci} words={CAPTIONS[ci]} t={t} keepSpoken />}
			<div style={{position: 'absolute', right: 40, top: 40, fontFamily: 'Inter', fontWeight: 800, fontSize: 30, color: '#fff', opacity: 0.9, textShadow: '0 2px 6px #000a'}}>Вселенная Шнурка</div>
			{audio && <Audio src={staticFile(audio)} />}
		</AbsoluteFill>
	);
};
