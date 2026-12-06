import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, blinkLid, drift, kf, mouthAt} from '../antarctica/KidRig';
import {AdTag, AresCard} from '../okno/Ad';
import {Finger, HoldBack, HoldHand, PhoneBig, SH} from '../okno/Phone';
import {HPhone} from '../real/Film2';
import {AN, Corridor, FL, Flat, VL, ZN} from './Proba';
import tl from './timeline1.json';

// «Фальшивый парень», часть 1. Влад, Аня (цундере), баба Зина.
export const LOVE1_SECONDS = tl.total;
const TOTAL = tl.total;
type Seg = {who: string; start: number; end: number; words: [string, number, number][]};
const SEGS = tl.segs as unknown as Seg[];
const talk = (t: number, who: string): Mouth | null => {
	for (const s of SEGS) {
		if (s.who !== who || t < s.start - 0.05 || t > s.end + 0.05) continue;
		for (let i = 0; i < s.words.length; i++) {
			const [, a, b] = s.words[i];
			if (t >= a - 0.03 && t <= b) return mouthAt(t, a, b, i) ?? 'X';
		}
		return 'X';
	}
	return null;
};
const nod = (t: number, at: number, len = 0.5, amp = 7) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI * 2) * amp : 0);
const shake = (t: number, a: number, b: number, amp = 6) => (t >= a && t < b ? Math.sin((t - a) * 18) * amp : 0);
const R = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1, 'out']]);
const mix = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

type P = Partial<KidProps> & {x: number; y?: number};
const who = (base: object, name: string, seed: number, idle: Mouth) => (t: number, p: P) => {
	const m = talk(t, name);
	const lid = Math.max(p.lid ?? 0, blinkLid(t, seed));
	return <Kid {...(base as KidProps)} y={FL} headTilt={drift(t, seed, 2.5)} {...p} mouth={m ?? p.mouth ?? idle} lid={lid} />;
};
const Vlad = who(VL, 'vlad', 61, 'smile');
const Anya = who(AN, 'anya', 71, 'pout');
const Zina = who(ZN, 'zina', 81, 'smile');
const Mirror: React.FC<{x: number; children: React.ReactNode}> = ({x, children}) => <g transform={`translate(${2 * x} 0) scale(-1 1)`}>{children}</g>;

/* ---------------- sets ---------------- */
const Classroom: React.FC = () => (
	<g>
		<rect width={1080} height={1920} fill="#d6c7a2" />
		<rect y={1060} width={1080} height={FL - 1060} fill="#8a6e9a" opacity={0.35} />
		<rect x={140} y={430} width={800} height={430} rx={10} fill="#2e4a3a" stroke="#6a4a2c" strokeWidth={18} />
		<text x={540} y={540} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={70} fill="#eae6d8" opacity={0.9}>ХИМИЯ</text>
		<text x={300} y={660} fontFamily={COND} fontWeight={700} fontSize={52} fill="#eae6d8" opacity={0.75}>H₂O + CO₂ → ?</text>
		<text x={300} y={760} fontFamily={COND} fontWeight={700} fontSize={44} fill="#f2c26a" opacity={0.8}>Проект: «Вулкан»</text>
		<rect x={140} y={860} width={800} height={20} fill="#6a4a2c" />
		<rect y={FL} width={1080} height={400} fill="#9a6e48" />
		{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={i * 200 - 60} y1={FL} x2={i * 260 - 260} y2={1920} stroke="#7e5838" strokeWidth={5} />)}
	</g>
);
const Volcano: React.FC<{x: number; y: number; squash: number}> = ({x, y, squash}) => (
	<g transform={`translate(${x} ${y}) scale(${1 + squash * 0.9} ${1 - squash * 0.82})`}>
		<path d="M -120 0 Q -60 -40 -34 -150 Q 0 -168 34 -150 Q 60 -40 120 0 Z" fill="#8a5a3a" stroke={OL} strokeWidth={6} />
		<path d="M -60 -60 Q -30 -70 -20 -110 M 40 -40 Q 30 -80 20 -120" stroke="#6e4428" strokeWidth={6} fill="none" />
		<path d="M -36 -150 Q -20 -120 -12 -100 Q 0 -128 10 -96 Q 22 -126 36 -150 Q 0 -166 -36 -150 Z" fill="#e8582e" stroke={OL} strokeWidth={5} />
		<ellipse cx={-80} cy={-14} rx={16} ry={8} fill="#5aa04a" stroke={OL} strokeWidth={4} />
		<ellipse cx={86} cy={-10} rx={14} ry={7} fill="#5aa04a" stroke={OL} strokeWidth={4} />
	</g>
);
const Stool: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-150} y={0} width={300} height={40} rx={10} fill="#b07a4a" stroke={OL} strokeWidth={7} />
		<rect x={-130} y={40} width={26} height={300} fill="#8a5a34" stroke={OL} strokeWidth={6} />
		<rect x={104} y={40} width={26} height={300} fill="#8a5a34" stroke={OL} strokeWidth={6} />
	</g>
);
const Seat: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -170 -420 L 170 -420 L 180 -40 Q 180 0 140 0 L -140 0 Q -180 0 -180 -40 Z" fill="#4a5a78" stroke={OL} strokeWidth={8} />
		<line x1={0} y1={-420} x2={0} y2={-10} stroke="#3a4862" strokeWidth={6} />
		<path d="M -140 -300 L -40 -300 L -48 -190 Q -90 -170 -132 -190 Z" fill="#3a4862" stroke={OL} strokeWidth={5} />
		<path d="M 140 -300 L 40 -300 L 48 -190 Q 90 -170 132 -190 Z" fill="#3a4862" stroke={OL} strokeWidth={5} />
		<rect x={-180} y={-440} width={360} height={40} fill="#2e4a7a" stroke={OL} strokeWidth={7} />
	</g>
);
const Kitchen: React.FC = () => (
	<g>
		<rect width={1080} height={1920} fill="#dcc79c" />
		{Array.from({length: 11}).map((_, i) => <line key={i} x1={i * 100} y1={1000} x2={i * 100} y2={1400} stroke="#c8b286" strokeWidth={4} />)}
		<rect y={1000} width={1080} height={6} fill="#b89e70" />
		{/* window, night */}
		<rect x={140} y={360} width={360} height={440} fill="#24304e" stroke={OL} strokeWidth={8} />
		<circle cx={410} cy={450} r={34} fill="#f2eccc" />
		{[[200, 420], [260, 520], [450, 600], [330, 400]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#fff" opacity={0.8} />)}
		<line x1={320} y1={360} x2={320} y2={800} stroke={OL} strokeWidth={7} />
		<path d="M 110 340 Q 160 560 120 820 L 190 820 Q 210 560 170 340 Z" fill="#d8667a" stroke={OL} strokeWidth={5} />
		<path d="M 530 340 Q 480 560 520 820 L 450 820 Q 430 560 470 340 Z" fill="#d8667a" stroke={OL} strokeWidth={5} />
		<rect x={100} y={330} width={440} height={16} rx={6} fill="#6a4a2c" />
		{/* shelf with jars */}
		<rect x={640} y={520} width={340} height={14} fill="#8a5a34" stroke={OL} strokeWidth={4} />
		{[680, 750, 820, 900].map((x, i) => <rect key={x} x={x} y={450 - (i % 2) * 14} width={50} height={70 + (i % 2) * 14} rx={8} fill={['#e8b04a', '#c84a3a', '#7aa05a', '#e8d8b0'][i]} stroke={OL} strokeWidth={4} />)}
		{/* thermometer */}
		<g transform="translate(860 700)">
			<rect x={-18} y={-80} width={36} height={170} rx={18} fill="#f4f0e6" stroke={OL} strokeWidth={4} />
			<rect x={-5} y={-50} width={10} height={110} fill="#e8582e" />
			<circle cx={0} cy={68} r={13} fill="#e8582e" stroke={OL} strokeWidth={3} />
		</g>
		{/* lamp */}
		<line x1={540} y1={0} x2={540} y2={200} stroke={OL} strokeWidth={5} />
		<path d="M 470 200 L 610 200 L 650 280 L 430 280 Z" fill="#e8a04a" stroke={OL} strokeWidth={6} />
		<path d="M 430 280 L 650 280 L 980 1400 L 100 1400 Z" fill="#ffe2a0" opacity={0.16} />
	</g>
);
const Table: React.FC = () => (
	<g>
		<rect x={-50} y={1410} width={1180} height={700} fill="#f2ece0" stroke={OL} strokeWidth={8} />
		{Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 100 - 40} y={1410} width={50} height={700} fill="#d8564a" opacity={0.35} />)}
		{Array.from({length: 7}).map((_, i) => <rect key={i} x={-50} y={1440 + i * 100} width={1180} height={50} fill="#d8564a" opacity={0.25} />)}
		{/* cups */}
		{[[410, '#5a86b8'], [670, '#e8a6b8']].map(([x, c]) => (
			<g key={x as number} transform={`translate(${x} 1410)`}>
				<path d="M -50 -90 L 50 -90 L 42 0 L -42 0 Z" fill={c as string} stroke={OL} strokeWidth={6} />
				<path d="M 48 -70 Q 84 -60 46 -24" fill="none" stroke={OL} strokeWidth={8} />
				<ellipse cx={0} cy={-90} rx={50} ry={10} fill="#c87a3a" stroke={OL} strokeWidth={5} />
				<circle cx={20} cy={-92} r={10} fill="#f2e05a" stroke={OL} strokeWidth={3} />
			</g>
		))}
		{/* pies */}
		<ellipse cx={540} cy={1418} rx={130} ry={26} fill="#f4f0e6" stroke={OL} strokeWidth={6} />
		{[-60, 0, 60].map((d) => <ellipse key={d} cx={540 + d} cy={1396 - Math.abs(d) / 6} rx={44} ry={24} fill="#d89a4a" stroke={OL} strokeWidth={5} />)}
	</g>
);
const Thermo: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#dcc79c" />
		{Array.from({length: 11}).map((_, i) => <line key={i} x1={i * 100} y1={1300} x2={i * 100} y2={1920} stroke="#c8b286" strokeWidth={4} />)}
		<g transform="translate(540 860)">
			<rect x={-90} y={-520} width={180} height={980} rx={90} fill="#f4f0e6" stroke={OL} strokeWidth={10} />
			<rect x={-24} y={-380} width={48} height={720} rx={20} fill="#efe6d6" stroke={OL} strokeWidth={5} />
			<rect x={-24} y={kf(t, [[109.6, 300], [111.4, -20, 'out']])} width={48} height={400} fill="#e8582e" />
			<circle cx={0} cy={380} r={70} fill="#e8582e" stroke={OL} strokeWidth={8} />
			{[-300, -200, -100, 0, 100, 200].map((y, i) => (
				<g key={y}>
					<line x1={40} y1={y} x2={70} y2={y} stroke={OL} strokeWidth={5} />
					<text x={-50} y={y + 12} textAnchor="end" fontFamily={COND} fontWeight={700} fontSize={36} fill="#5a4636">{30 - i * 5}</text>
				</g>
			))}
		</g>
		<g opacity={R(t, 111.3, 111.8)} transform={`translate(780 520) rotate(-8) scale(${0.8 + 0.2 * R(t, 111.3, 111.8)})`}>
			<rect x={-150} y={-80} width={300} height={160} rx={24} fill="#fff3d8" stroke={OL} strokeWidth={8} />
			<text x={0} y={36} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#2b1a10">18°</text>
		</g>
	</g>
);
const Hearts: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
	<g>
		{[0, 1, 2].map((i) => {
			const p = ((t * 0.5 + i / 3) % 1);
			return (
				<path key={i} transform={`translate(${x + Math.sin(p * 6 + i) * 30 + (i - 1) * 60} ${y - p * 160}) scale(${0.6 + p * 0.5})`} opacity={1 - p} d="M 0 12 C -30 -10 -22 -34 0 -20 C 22 -34 30 -10 0 12 Z" fill="#f66a8a" stroke={OL} strokeWidth={3} />
			);
		})}
	</g>
);
const Pie: React.FC = () => <ellipse cx={0} cy={-6} rx={34} ry={19} fill="#d89a4a" stroke={OL} strokeWidth={5} />;
const Plate: React.FC = () => (
	<g>
		<ellipse cx={0} cy={0} rx={80} ry={18} fill="#f4f0e6" stroke={OL} strokeWidth={5} />
		{[-34, 0, 34].map((d) => <ellipse key={d} cx={d} cy={-16} rx={30} ry={16} fill="#d89a4a" stroke={OL} strokeWidth={4} />)}
	</g>
);
const Jacket: React.FC = () => (
	<g transform="translate(0 30)">
		<path d="M -70 -60 L 70 -60 L 80 80 L -80 80 Z" fill="#c8563a" stroke={OL} strokeWidth={6} />
		<path d="M -70 -60 L -110 40 L -80 60" fill="#b04a30" stroke={OL} strokeWidth={6} />
		<path d="M -30 -60 L 0 -20 L 30 -60" fill="#e8d8b8" stroke={OL} strokeWidth={5} />
		<line x1={0} y1={-20} x2={0} y2={80} stroke={OL} strokeWidth={5} />
	</g>
);
const PhotoMini: React.FC = () => (
	<g>
		<rect width={332} height={360} fill="#c49a70" />
		<rect y={250} width={332} height={110} fill="#5a6e4a" />
		<circle cx={110} cy={170} r={56} fill="#efbe96" stroke={OL} strokeWidth={4} />
		<path d="M 54 160 Q 60 100 110 104 Q 160 100 166 160 Q 150 130 110 128 Q 70 130 54 160 Z" fill="#3a2a20" />
		<circle cx={222} cy={172} r={54} fill="#f2c8a6" stroke={OL} strokeWidth={4} />
		<path d="M 166 240 Q 160 110 222 108 Q 284 110 278 240 Q 270 150 222 140 Q 174 150 166 240 Z" fill="#3a2418" />
		<ellipse cx={200} cy={192} rx={12} ry={7} fill="#f66a8a" opacity={0.7} />
		<ellipse cx={92} cy={190} rx={12} ry={7} fill="#f66a8a" opacity={0.7} />
		<rect x={50} y={226} width={120} height={134} rx={20} fill="#2e4a7a" stroke={OL} strokeWidth={4} />
		<rect x={170} y={228} width={110} height={132} rx={20} fill="#f2a6b8" stroke={OL} strokeWidth={4} />
	</g>
);
const NamePlate: React.FC<{x: number; y: number; name: string; sub: string; c: string; k: number}> = ({x, y, name, sub, c, k}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `rotate(-3deg) scale(${k})`, transformOrigin: 'left top', opacity: Math.min(1, k * 1.5), fontFamily: COND, fontWeight: 700}}>
		<div style={{background: c, color: '#2b1a10', fontSize: 80, padding: '4px 30px', borderRadius: 18, border: '7px solid #2b1a10', display: 'inline-block'}}>{name}</div>
		<div style={{background: '#fbf2e2', color: '#2b1a10', fontSize: 42, padding: '4px 20px', borderRadius: 14, border: '5px solid #2b1a10', marginTop: 10, marginLeft: 24}}>{sub}</div>
	</div>
);

/* ---------------- shots ---------------- */
type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number, t: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; html?: (t: number, lt: number) => React.ReactNode; plate?: string | null; subY?: number; noSubs?: boolean; grade?: number; noFlash?: boolean};
const ARM0: [number, number] = [14, 22];
const SHOTS: Shot[] = [
	/* 0. hook: corridor two-shot */
	{
		t0: 0,
		cam: [545, 1230, 1.5],
		plate: 'ПЯТНИЦА · 8:15',
		draw: (t) => (
			<g>
				<Corridor />
				{Vlad(t, {x: 400, look: 0.7, lookY: -0.1, brow: 0.5, blush: 0.6, headTilt: -5 + drift(t, 3, 3), armL: ARM0, armR: [26 + Math.sin(t * 1.3) * 6, 60]})}
				{Anya(t, {x: 690, look: 0.7, lookY: -0.2, lid: 0.3, brow: -0.4, crossed: true, turn: 0.4, headTilt: 7})}
				<Hearts t={t} x={400} y={980} />
			</g>
		),
		html: (t) => (
			<div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: COND, fontWeight: 700, fontSize: 130, color: '#fff3d8', textShadow: '0 6px 0 #2b1a10, 0 0 30px rgba(0,0,0,0.5)', opacity: kf(t, [[0.1, 0], [0.5, 1], [4.6, 1], [5.1, 0]])}}>
				ЧТО, ЕСЛИ…
			</div>
		),
	},
	/* 1. Vlad intro */
	{
		t0: 5.3,
		cam: [420, 1130, 2.4],
		draw: (t) => (
			<g>
				<Corridor />
				{Anya(t, {x: 690, look: 0.7, lid: 0.3, crossed: true, turn: 0.4})}
				{Vlad(t, {x: 400, look: 0.8, lookY: -0.2, lid: 0.25, brow: 0.6, blush: 0.7, mouth: 'smile', headTilt: -8 + drift(t, 5, 3), armL: ARM0, armR: [20, 30]})}
				<Hearts t={t} x={400} y={980} />
			</g>
		),
		html: (t) => <NamePlate x={70} y={320} name="ВЛАД" sub="безнадёжно влюблён" c="#ffd24a" k={R(t, 5.5, 5.9)} />,
	},
	/* 2. Anya intro */
	{
		t0: 10.8,
		cam: [690, 1130, 2.4],
		draw: (t) => (
			<g>
				<Corridor />
				{Vlad(t, {x: 400, look: 0.8, blush: 0.6, armL: ARM0, armR: ARM0})}
				{Anya(t, {x: 690, look: t > 13.4 ? -0.8 : 0.6, lookY: -0.1, lid: t > 13.4 ? 0.45 : 0.3, brow: t > 13.4 ? -0.8 : -0.3, crossed: true, turn: t > 13.4 ? -0.2 : 0.3, headTilt: t > 13.4 ? -4 : 6})}
			</g>
		),
		html: (t) => <NamePlate x={430} y={320} name="АНЯ" sub="староста · отличница" c="#f6a8b8" k={R(t, 11.0, 11.4)} />,
	},
	/* 3. flashback: Vlad sits on the volcano */
	{
		t0: 15.1,
		cam: [540, 1150, 1.25],
		plate: 'ОКТЯБРЬ · ХИМИЯ',
		draw: (t) => {
			const down = kf(t, [[15.9, 0], [16.95, 1, 'in']]);
			const sq = kf(t, [[16.9, 0], [17.05, 1, 'out']]);
			const by = 260 + down * 1010 - kf(t, [[17.05, 0], [17.25, 30, 'out'], [17.5, 0]]);
			return (
				<g>
					<Classroom />
					<Stool x={540} y={1300} />
					<Volcano x={540} y={1300} squash={sq} />
					{sq > 0.5 && [[-200, -40], [210, -60], [-150, -140], [170, -150]].map(([dx, dy], i) => (
						<ellipse key={i} cx={540 + dx * kf(t, [[17.0, 0.4], [17.3, 1, 'out']])} cy={1290 + dy * kf(t, [[17.0, 0.4], [17.3, 1, 'out']])} rx={20} ry={12} fill={i % 2 ? '#e8582e' : '#8a5a3a'} stroke={OL} strokeWidth={4} />
					))}
					<Seat x={540} y={by} />
				</g>
			);
		},
		html: (t) => (
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: COND, fontWeight: 700, fontSize: 160, color: '#ffd24a', textShadow: '0 8px 0 #2b1a10', transform: `rotate(-6deg) scale(${kf(t, [[17.0, 0], [17.15, 1.2, 'out'], [17.3, 1]])})`, opacity: kf(t, [[17.0, 0], [17.05, 1], [18.2, 1], [18.5, 0]])}}>ХЛОП!</div>
		),
		grade: 0.8,
	},
	/* 4. flashback: Anya reacts */
	{
		t0: 18.6,
		cam: [600, 1130, 2.2],
		plate: 'ОКТЯБРЬ · ХИМИЯ',
		draw: (t) => (
			<g>
				<Classroom />
				{Anya(t, {x: 640, look: t < 19.8 ? -0.8 : 0.8, lookY: 0.2, lid: t < 19.8 ? 0 : 0.4, brow: t < 19.8 ? 0.4 : -0.8, crossed: t >= 19.8, turn: t < 19.8 ? -0.3 : 0.4, headTilt: shake(t, 19.0, 19.5, 5) + (t < 19.8 ? 0 : 8), armL: [34, 60], armR: [34, 60]})}
			</g>
		),
		grade: 0.8,
	},
	/* 5. Anya lies to grandma, grandma arrives */
	{
		t0: 21.9,
		cam: [560, 1180, 1.9],
		plate: 'ЧЕТВЕРГ · 21:40',
		draw: (t) => {
			const shock = t > 28.4;
			return (
				<g>
					<Flat />
					{Anya(t, {x: 560, look: shock ? 0 : 0.35, lookY: shock ? -0.2 : 0.6, lid: shock ? 0 : 0.2, brow: shock ? 0.9 : 0.1, mouth: shock ? 'O' : 'smile', armR: [40, 112], hold: <HPhone glow={1} />, holdRot: 0, armL: ARM0, headTilt: shake(t, 29.2, 29.8, 5)})}
				</g>
			);
		},
		over: (t) => (
			<g opacity={R(t, 28.3, 28.5)} transform={`translate(700 ${700 - 20 * R(t, 28.3, 28.6)})`}>
				<rect x={-250} y={-70} width={500} height={140} rx={30} fill="#fbf2e2" stroke={OL} strokeWidth={6} />
				<text x={-220} y={-14} fontFamily={COND} fontWeight={700} fontSize={36} fill="#c0473a">Бабуля</text>
				<text x={-220} y={38} fontFamily={COND} fontWeight={700} fontSize={44} fill="#2b1a10">Я у подъезда, внучка!</text>
			</g>
		),
	},
	/* 6. corridor: «мне нужен парень» */
	{
		t0: 30.3,
		cam: (lt) => [545, 1210, 1.55 + lt * 0.01],
		plate: 'ПЯТНИЦА · 8:20',
		draw: (t) => {
			const cute = t > 37.1 && t < 39.9;
			return (
				<g>
					<Corridor />
					{Vlad(t, {x: 400, look: 0.75, brow: t > 40.6 ? 0.8 : 0.4, blush: 0.4, armL: t > 40.6 ? [36, 50] : ARM0, armR: t > 40.6 ? [36, 50] : ARM0, handL: 'open', handR: 'open', headTilt: nod(t, 41.0, 0.5, 5)})}
					{Anya(t, {x: 690, look: cute ? -0.7 : 0.7, lookY: cute ? 0 : -0.1, lid: cute ? 0 : 0.3, brow: cute ? 0.6 : -0.4, blush: kf(t, [[36.9, 0], [37.3, 1], [40, 1], [41.5, 0.4]]), tsun: t > 37.1 && t < 41.5, crossed: !cute, armL: [30, 60], armR: [30, 60], turn: cute ? -0.3 : 0.4, headTilt: shake(t, 38.0, 39.9, 6) + 6})}
				</g>
			);
		},
	},
	/* 7. rules */
	{
		t0: 42.5,
		cam: [640, 1150, 2.0],
		draw: (t) => {
			const g = (a: number) => kf(t, [[a, 0], [a + 0.25, 1, 'out'], [a + 1.1, 1], [a + 1.4, 0]]);
			const up = Math.max(g(44.4), g(47.9), g(50.1));
			return (
				<g>
					<Corridor />
					{Vlad(t, {x: 400, look: 0.75, brow: 0.5, blush: 0.4, armL: ARM0, armR: ARM0})}
					{Anya(t, {x: 690, look: -0.6, lookY: 0, lid: 0.25, brow: -0.5, armR: mix([16, 24], [70, 120], up), handR: 'open', armL: [24, 44], turn: -0.2, headTilt: nod(t, 44.5, 0.5, 4) + nod(t, 48.0, 0.5, 4) + nod(t, 50.2, 0.5, 4)})}
				</g>
			);
		},
	},
	/* 8. Vlad: «а если я уже думаю?» */
	{
		t0: 53.5,
		cam: [420, 1130, 2.3],
		draw: (t) => (
			<g>
				<Corridor />
				{Anya(t, {x: 690, look: -0.6, lid: 0.3, crossed: true})}
				{Vlad(t, {x: 400, look: 0.8, lookY: -0.1, lid: 0.15, brow: 0.7, blush: 0.5, headTilt: -10 + drift(t, 2, 2), armL: ARM0, armR: [40, 70], handR: 'open'})}
			</g>
		),
	},
	/* 9. Anya: «…дурак» */
	{
		t0: 55.5,
		cam: [690, 1130, 2.4],
		draw: (t) => (
			<g>
				<Corridor />
				{Anya(t, {x: 690, look: 0.8, lookY: 0.2, lid: 0.4, brow: -0.2, blush: 1, tsun: true, crossed: true, turn: 0.5, headTilt: 10})}
			</g>
		),
	},
	/* 10. grandma's flat: pies */
	{
		t0: 57.4,
		cam: (lt) => [560, 1230, 1.5 + lt * 0.006],
		plate: 'ПЯТНИЦА · 19:00',
		draw: (t) => {
			const chew = t < 63.5 && !talk(t, 'vlad') ? (Math.floor(t * 6) % 2 ? 'X' : 'A') : undefined;
			return (
				<g>
					<Flat />
					{Vlad(t, {x: 340, look: t > 63.6 ? 0.8 : 0.5, lookY: 0.1, brow: t > 67.9 ? 0.8 : 0.3, blush: 0.3, mouth: chew as Mouth, armR: [44, 118], hold: <Pie />, holdRot: 0, armL: ARM0})}
					{Anya(t, {x: 560, look: t > 63.6 ? -0.8 : 0.3, lid: 0.3, brow: -0.5, crossed: t < 63.6, armL: ARM0, armR: [26, 40]})}
					{Zina(t, {x: 820, look: -0.6, lid: 0.2, brow: 0.5, armR: [40, 95], hold: <Plate />, holdRot: 0, armL: ARM0, headTilt: nod(t, 58.2, 0.6, 5)})}
				</g>
			);
		},
	},
	/* 11. Anya: «н-ниоткуда!» */
	{
		t0: 70.2,
		cam: [600, 1130, 2.3],
		draw: (t) => (
			<g>
				<Flat />
				{Anya(t, {x: 600, look: 0.8, lookY: 0.1, lid: 0.1, brow: 0.5, blush: 1, tsun: true, crossed: t > 72.6, armL: [30, 60], armR: [30, 60], turn: 0.4, headTilt: shake(t, 70.3, 71.2, 7) + 8})}
			</g>
		),
	},
	/* 12. the photo */
	{
		t0: 73.7,
		cam: [560, 1230, 1.5],
		draw: (t) => {
			const lay = kf(t, [[78.2, 0], [78.6, 1, 'out']]);
			const trem = (1 - lay) * Math.sin(t * 22) * 2;
			return (
				<g>
					<Flat />
					{Vlad(t, {x: 360, look: 0.6, lookY: 0, brow: 0.6, blush: kf(t, [[73.7, 0.5], [78.6, 1]]), mouth: 'O', armR: mix([96, 8], [84, 30], lay).map((v, i) => v + (i ? 0 : trem)) as [number, number], handR: 'open', armL: ARM0})}
					{Anya(t, {x: 545, look: t > 76.6 ? -0.7 : 0.2, lookY: 0, lid: 0.2, brow: -0.2, blush: kf(t, [[76.6, 0.4], [78.6, 1]]), tsun: t > 78.4, armL: ARM0, armR: ARM0, turn: -0.2})}
					{Zina(t, {x: 810, y: FL + 40, look: -0.5, lookY: 0, brow: 0.5, armR: [34, 128], hold: <HPhone />, holdRot: 0, armL: [30, 60]})}
				</g>
			);
		},
		over: (t) => <rect width={1080} height={1920} fill="#fff" opacity={kf(t, [[79.55, 0], [79.6, 0.85], [79.9, 0]])} />,
	},
	/* 13. grandma: the photo won't send */
	{
		t0: 80.1,
		cam: [760, 1150, 2.1],
		draw: (t) => (
			<g>
				<Flat />
				{Vlad(t, {x: 470, look: 0.7, lookY: 0.4, brow: 0.5, armL: ARM0, armR: t > 83.4 ? [40, 50] : ARM0, handR: 'open'})}
				{Zina(t, {x: 760, look: 0, lookY: 0.7, brow: 0.9, mouth: 'sad', armR: [34, 128], hold: <HPhone glow={0.6} />, holdRot: 0, armL: [30, 60], headTilt: shake(t, 81.0, 81.6, 3)})}
			</g>
		),
	},
	/* 14. POV: chat hangs */
	{
		t0: 84.5,
		cam: [540, 960, 1],
		plate: null,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => (
			<g>
				<HoldBack x={540} y={860} k={0.95} sleeve={'#2e4a7a'} sleeveSh={'#22385e'} />
				<PhoneBig x={540} y={860} k={0.95} s={{k: 'papa', state: 'connecting', noNet: kf(t, [[84.7, 0], [84.9, 1, 'out']]), title: 'Семья', caption: 'Внучка с женихом!', photo: <PhotoMini />}} t={t} />
				<HoldHand x={540} y={860} k={0.95} />
			</g>
		),
		subY: 1740,
	},
	/* 15. POV: finger on the helmet */
	{
		t0: 85.4,
		cam: [540, 960, 1],
		plate: null,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => {
			const PX = 540;
			const PY = 860;
			const K = 0.95;
			const hy = PY + (540 - SH / 2) * K;
			const fin = kf(t, [[85.45, 0], [85.9, 1, 'io'], [86.4, 1], [86.7, 0]]);
			const press = kf(t, [[85.95, 0], [86.05, 1], [86.25, 0]]);
			const on = kf(t, [[86.05, 0], [86.45, 1, 'out']]);
			return (
				<g>
					<HoldBack x={PX} y={PY} k={K} sleeve={'#2e4a7a'} sleeveSh={'#22385e'} />
					<PhoneBig x={PX} y={PY} k={K} s={{k: 'ares', on, press: t > 86.05 ? kf(t, [[86.05, 0], [86.55, 1]]) : 0}} t={t} />
					<HoldHand x={PX} y={PY} k={K} />
					{fin > 0 && <Finger x={PX + (1 - fin) * 520} y={hy + (1 - fin) * 900 + press * 6} k={1} press={press} sleeve={'#2e4a7a'} />}
				</g>
			);
		},
		subY: 1740,
	},
	/* 16. POV: delivered */
	{
		t0: 86.8,
		cam: [540, 960, 1],
		plate: null,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => (
			<g>
				<HoldBack x={540} y={860} k={0.95} sleeve={'#2e4a7a'} sleeveSh={'#22385e'} />
				<PhoneBig x={540} y={860} k={0.95} s={{k: 'papa', state: 'delivered', deliv: kf(t, [[86.9, 0], [87.1, 1]]), title: 'Семья', caption: 'Внучка с женихом!', photo: <PhotoMini />}} t={t} />
				<HoldHand x={540} y={860} k={0.95} />
			</g>
		),
		subY: 1740,
	},
	/* 17. Ares card */
	{
		t0: 87.9,
		cam: [540, 960, 1],
		plate: null,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#070505" />,
		html: (t, lt) => <AresCard lt={lt} />,
		noSubs: true,
		grade: 0,
	},
	/* 18. «золото, а не мальчик!» */
	{
		t0: 90.3,
		cam: [570, 1230, 1.55],
		plate: 'ПЯТНИЦА · 19:30',
		draw: (t) => (
			<g>
				<Flat />
				{Vlad(t, {x: 360, look: 0.6, lookY: 0, brow: 0.4, blush: 0.5, mouth: 'smile', armL: ARM0, armR: [40, 70], handR: 'open', headTilt: -6})}
				{Anya(t, {x: 560, look: -0.2, lookY: -0.9, lid: 0.35, brow: -0.6, crossed: true, headTilt: 6})}
				{Zina(t, {x: 810, y: FL + 40, look: -0.7, lid: 0.3, brow: 0.6, armL: [70, 40], armR: [70, 40], handL: 'open', handR: 'open', headTilt: nod(t, 90.4, 0.5, 6)})}
			</g>
		),
	},
	/* 19. tea: «как вы познакомились?» */
	{
		t0: 92.4,
		cam: [540, 1180, 1.4],
		plate: 'ПЯТНИЦА · 21:30',
		draw: (t) => (
			<g>
				<Kitchen />
				{Zina(t, {x: 540, y: FL - 30, look: 0, lookY: 0, lid: 0.2, brow: 0.6, armL: ARM0, armR: ARM0})}
				{Vlad(t, {x: 290, look: 0.6, brow: 0.3, blush: 0.3, armL: ARM0, armR: ARM0})}
				{Anya(t, {x: 790, look: t > 94.4 ? -0.7 : -0.3, lid: t > 94.4 ? 0 : 0.2, brow: t > 94.4 ? 0.9 : 0, mouth: t > 94.4 ? 'O' : 'pout', armL: ARM0, armR: ARM0})}
				<Table />
			</g>
		),
	},
	/* 20. Vlad tells it */
	{
		t0: 94.8,
		cam: (lt) => [370, 1170, 1.9 + lt * 0.03],
		draw: (t) => (
			<g>
				<Kitchen />
				{Zina(t, {x: 540, y: FL - 30, look: -0.5, lid: 0.2, brow: 0.5, armL: ARM0, armR: ARM0})}
				{Vlad(t, {x: 290, look: 0.8, lookY: 0, lid: 0.2, brow: 0.3, blush: 0.4, mouth: 'smile', armL: ARM0, armR: kf(t, [[96.3, 0], [96.7, 1], [100.5, 1], [100.9, 0]]) > 0.5 ? [40, 70] : ARM0, handR: 'open', headTilt: -6 + drift(t, 4, 3) + nod(t, 97.2, 0.6, 4) + nod(t, 100.7, 0.6, 4)})}
				<Table />
			</g>
		),
	},
	/* 21. Anya touches her hair — and freezes */
	{
		t0: 101.5,
		cam: [770, 1150, 2.3],
		draw: (t) => {
			const hair = kf(t, [[102.6, 0], [103.0, 1, 'out'], [104.6, 1], [105.0, 0]]);
			const caught = t > 104.3;
			return (
				<g>
					<Kitchen />
					{Anya(t, {x: 790, look: caught ? 0.8 : -0.6, lookY: 0.1, lid: caught ? 0 : 0.15, brow: caught ? 0.7 : 0.2, blush: kf(t, [[101.5, 0.3], [104.4, 1]]), tsun: t > 104.4, mouth: caught ? 'O' : 'pout', armR: mix(ARM0, [150, 150], hair), handR: 'open', crossed: t > 105.2, armL: ARM0, turn: caught ? 0.4 : -0.2, headTilt: caught ? 9 : 2})}
					<Table />
				</g>
			);
		},
	},
	/* 22. thermometer 18° */
	{
		t0: 109.6,
		cam: [540, 900, 1.0],
		plate: null,
		draw: (t) => <Thermo t={t} />,
	},
	/* 23. Anya realises */
	{
		t0: 113.5,
		cam: (lt) => [770, 1140, 2.3 + lt * 0.04],
		draw: (t) => (
			<g>
				<Kitchen />
				{Anya(t, {x: 790, look: -0.8, lookY: 0, lid: 0.25, brow: 0.3, blush: 0.7, mouth: 'smile', armL: ARM0, armR: ARM0, turn: -0.3, headTilt: -5})}
				<Table />
			</g>
		),
	},
	/* 24. grandma: «решено, на дачу!» */
	{
		t0: 117.0,
		cam: [540, 1180, 1.45],
		draw: (t) => {
			const up = kf(t, [[117.2, 0], [117.5, 1, 'out']]);
			return (
				<g>
					<Kitchen />
					{Zina(t, {x: 540, y: FL - 30, look: 0, lid: 0.1, brow: 0.8, armL: mix(ARM0, [150, 20], up), armR: mix(ARM0, [150, 20], up), handL: 'open', handR: 'open', headTilt: nod(t, 117.3, 0.6, 6)})}
					{Vlad(t, {x: 290, look: 0.5, lookY: -0.2, brow: 0.3, armL: ARM0, armR: ARM0})}
					{Anya(t, {x: 790, look: -0.5, lookY: -0.2, lid: 0.2, armL: ARM0, armR: ARM0})}
					<Table />
				</g>
			);
		},
	},
	/* 25. «на дачу?!» */
	{
		t0: 121.4,
		cam: [545, 1150, 1.75],
		draw: (t) => (
			<g>
				<Kitchen />
				{Vlad(t, {x: 400, look: 0.3, lookY: -0.2, lid: 0, brow: 1, mouth: 'O', armL: [40, 30], armR: [40, 30], handL: 'open', handR: 'open', rootY: kf(t, [[121.5, 0], [121.65, 18, 'out'], [121.9, 0]])})}
				{Anya(t, {x: 690, look: -0.3, lookY: -0.2, lid: 0, brow: 1, mouth: 'O', armL: [40, 30], armR: [40, 30], handL: 'open', handR: 'open', rootY: kf(t, [[121.5, 0], [121.65, 14, 'out'], [121.9, 0]])})}
			</g>
		),
	},
	/* 26. hallway: the jacket */
	{
		t0: 122.9,
		cam: [545, 1190, 1.7],
		plate: 'ПЯТНИЦА · 22:10',
		draw: (t) => {
			const reach = kf(t, [[125.4, 0], [125.9, 1, 'out'], [127.0, 1], [127.4, 0]]);
			const passed = t > 126.6;
			const vreach = kf(t, [[126.1, 0], [126.5, 1, 'out']]);
			return (
				<g>
					<Corridor />
					{Vlad(t, {x: 400, look: 0.7, lookY: 0, brow: 0.4, blush: 0.6, mouth: 'smile', armL: ARM0, armR: passed ? mix([70, 10], [40, 110], kf(t, [[126.6, 0], [127.1, 1]])) : mix(ARM0, [70, 10], vreach), handR: 'open', hold: passed ? <Jacket /> : undefined, holdRot: 0})}
					<Mirror x={690}>
						{Anya(t, {x: 690, look: t > 127.7 ? -0.8 : 0.4, lookY: 0.1, lid: 0.3, brow: t > 127.7 ? -0.5 : 0, blush: kf(t, [[123, 0.5], [129.4, 1]]), tsun: t > 127.7, armR: passed ? mix([70, 10], ARM0, kf(t, [[126.6, 0], [127.1, 1]])) : mix([30, 110], [70, 10], reach), hold: passed ? undefined : <Jacket />, holdRot: 0, armL: ARM0, mouth: t > 129.9 ? 'smile' : 'pout', turn: t > 127.7 ? -0.5 : 0, headTilt: t > 127.7 ? -9 : 0})}
					</Mirror>
				</g>
			);
		},
	},
	/* 27. ending */
	{
		t0: 130.9,
		cam: [545, 1230, 1.45],
		plate: null,
		draw: (t) => (
			<g>
				<Corridor />
				{Vlad(t, {x: 400, look: 0.7, brow: 0.4, blush: 0.6, mouth: 'smile', armL: ARM0, armR: [40, 110], hold: <Jacket />, holdRot: 0})}
				{Anya(t, {x: 690, look: 0.7, lid: 0.3, blush: 0.9, tsun: true, crossed: true, turn: 0.4, headTilt: 8, mouth: 'smile'})}
			</g>
		),
		html: (t) => (
			<div style={{position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', fontFamily: COND, fontWeight: 700, opacity: kf(t, [[131.0, 0], [131.4, 1]])}}>
				<div style={{fontSize: 110, color: '#fff3d8', textShadow: '0 6px 0 #2b1a10'}}>ДАЧА — ВО 2 ЧАСТИ</div>
				<div style={{marginTop: 30, display: 'inline-block', background: 'rgba(20,12,8,0.88)', border: '4px solid #fa625b', borderRadius: 26, padding: '18px 34px', fontSize: 54, color: '#fff'}}>
					Найди в Телеграме <span style={{color: '#fa625b'}}>ARES VPN</span> бот
					<div style={{fontSize: 48, color: '#fbd75e', marginTop: 6}}>@Aress_vpn_bot</div>
				</div>
			</div>
		),
		subY: 1760,
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	const t1 = SHOTS[i + 1]?.t0 ?? TOTAL;
	return {s, lt: t - s.t0, dur: t1 - s.t0};
};

/* ---- subtitles ---- */
type W = {text: string; start: number; end: number};
type Phrase = {who: string; words: W[]};
const PHRASES: Phrase[] = (() => {
	const out: Phrase[] = [];
	for (const s of SEGS) {
		let cur: W[] = [];
		s.words.forEach(([w, a, b], i) => {
			cur.push({text: w, start: a, end: b});
			const n = cur.length;
			if (i === s.words.length - 1 || (/[.?!:…]$/.test(w) && n >= 2) || (/,$/.test(w) && n >= 5) || n >= 6) {
				out.push({who: s.who, words: cur});
				cur = [];
			}
		});
		if (cur.length) out.push({who: s.who, words: cur});
	}
	return out;
})();
const HOT: Record<string, string> = {
	'вулкан': '#fbd75e',
	'парень': '#fbd75e',
	'милый': '#f66a8a',
	'дурак': '#f66a8a',
	'ares': '#fa625b',
	'vpn': '#fa625b',
	'телеграме': '#fbd75e',
	'восемнадцать': '#fbd75e',
	'притворяется': '#f66a8a',
	'дачу': '#fbd75e',
	'части': '#fbd75e',
};
const COLOR: Record<string, string | undefined> = {narr: undefined, anya: '#f6b8c8', vlad: '#f9c487', zina: '#c8e0a8'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} color={COLOR[ph.who]} />;
};

export const LoveFilm1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt, t) : shot.cam;
	const z = z0 * (1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const ad = t >= 80.1 && t < 90.3;
	let plate: string | null | undefined = null;
	for (const sh of SHOTS) if (sh.t0 <= t && sh.plate !== undefined) plate = sh.plate;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<Audio src={staticFile('love/soundtrack1.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.grade !== 0 && <Grade k={shot.grade ?? 0.75} />}
				{shot.over?.(t, lt)}
				{plate && <DayPlate text={plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{shot.html?.(t, lt)}
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1700} />}
			{ad && <AdTag />}
		</AbsoluteFill>
	);
};
