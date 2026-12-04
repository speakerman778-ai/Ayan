import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp} from '../../lib';

// ================================================================== «новый стиль» (2026-12-04)
// Big expressive heads, white eyes with pupils, thick dark outline, close framing.
export const OL2 = '#1d1a22';
export const W2 = 9;
export const SKIN = '#ffd9b8';

export type BigFace = 'smile' | 'laugh' | 'shock' | 'sad' | 'think' | 'calm' | 'grin';
export type BigProps = {
	x: number; // neck point
	y: number;
	s?: number;
	face?: BigFace;
	look?: number; // -1..1 pupils left/right
	lookY?: number;
	talk?: number;
	blinkSeed?: number;
	hair?: string;
	hairStyle?: 'spiky' | 'bob' | 'neat';
	coat?: string;
	coatTrim?: string;
	hood?: boolean; // fur-trimmed parka hood behind the head
	armL?: number; // raise angle 0..180
	armR?: number;
	hold?: React.ReactNode; // drawn in the right hand
	tilt?: number;
	glasses?: boolean;
	kid?: number; // 0 = teen, 1 = toddler proportions
	pants?: string;
	boots?: string;
	mitten?: string;
};

const Eyes: React.FC<{face: BigFace; look: number; lookY: number; blink: number}> = ({face, look, lookY, blink}) => {
	const wide = face === 'shock' ? 1.18 : 1;
	const happy = face === 'laugh';
	return (
		<g>
			{[-1, 1].map((sd) => (
				<g key={sd} transform={`translate(${sd * 78} -205)`}>
					{happy ? (
						<path d="M -44 10 Q 0 -44 44 10" fill="none" stroke={OL2} strokeWidth={14} strokeLinecap="round" />
					) : (
						<g transform={`scale(1 ${Math.max(0.08, blink) * wide})`}>
							<ellipse rx={52 * wide} ry={64} fill="#fff" stroke={OL2} strokeWidth={W2} />
							<circle cx={look * 18} cy={8 + lookY * 16} r={face === 'shock' ? 20 : 28} fill={OL2} />
							<circle cx={look * 18 + 10} cy={-4 + lookY * 16} r={9} fill="#fff" />
						</g>
					)}
					{/* brows */}
					<path
						d={
							face === 'sad'
								? `M ${-40} ${-82} Q 0 ${-98 - sd * 6} 40 ${-74}`
								: face === 'think'
									? `M -40 ${sd < 0 ? -84 : -96} Q 0 -104 40 ${sd < 0 ? -90 : -100}`
									: face === 'shock'
										? 'M -40 -100 Q 0 -120 40 -100'
										: 'M -40 -86 Q 0 -104 40 -88'
						}
						transform={face === 'sad' ? `scale(${sd} 1)` : undefined}
						fill="none"
						stroke={OL2}
						strokeWidth={14}
						strokeLinecap="round"
					/>
				</g>
			))}
		</g>
	);
};

const Mouth: React.FC<{face: BigFace; talk: number}> = ({face, talk}) => {
	const open = face === 'laugh' || face === 'shock' || face === 'grin' ? 1 : talk;
	if (face === 'shock') return <ellipse cx={0} cy={-70} rx={30} ry={40 + talk * 10} fill="#7a1e2a" stroke={OL2} strokeWidth={W2} />;
	if (face === 'sad' && talk < 0.15) return <path d="M -40 -60 Q 0 -90 40 -60" fill="none" stroke={OL2} strokeWidth={11} strokeLinecap="round" />;
	if (open < 0.15) return face === 'think' || face === 'calm' ? <path d="M -30 -72 Q 4 -60 34 -76" fill="none" stroke={OL2} strokeWidth={11} strokeLinecap="round" /> : <path d="M -56 -86 Q 0 -36 56 -86" fill="none" stroke={OL2} strokeWidth={11} strokeLinecap="round" />;
	const h = face === 'laugh' || face === 'grin' ? 74 : 26 + open * 44;
	return (
		<g transform="translate(0 -92)">
			<path d={`M -68 0 Q 0 ${h * 1.6} 68 0 Z`} fill="#7a1e2a" stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
			<path d={`M -30 ${h * 0.9} Q 0 ${h * 0.5} 30 ${h * 0.9} Q 0 ${h * 1.25} -30 ${h * 0.9} Z`} fill="#e86a7a" />
			{face === 'grin' && <path d="M -56 4 L 56 4 L 50 22 L -50 22 Z" fill="#fff" />}
		</g>
	);
};

export const Big: React.FC<BigProps> = ({x, y, s = 1, face = 'smile', look = 0, lookY = 0, talk = 0, blinkSeed = 0, hair = '#6b3f22', hairStyle = 'spiky', coat = '#d9343b', coatTrim = '#fffaf0', hood = false, armL = 10, armR = 10, hold, tilt = 0, glasses = false, kid = 0, pants = '#24324f', boots = '#5a3a24', mitten = '#24324f'}) => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const ph = (t + blinkSeed * 1.7) % 3.6;
	const blink = ph < 0.12 ? Math.abs(ph - 0.06) / 0.06 : 1;
	const breathe = 1 + Math.sin(t * 2.4 + blinkSeed) * 0.012;
	const hs = 1 + kid * 0.12;
	const arm = (sd: number, ang: number) => {
		const a = ((sd * ang) * Math.PI) / 180;
		const sx = sd * 150;
		const sy = 90;
		const len = 400;
		const ex = sx + Math.sin(a) * len;
		const ey = sy + Math.cos(a) * len;
		return {sx, sy, ex, ey};
	};
	const L = arm(-1, armL);
	const R = arm(1, armR);
	return (
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt})`}>
			{/* legs: snow pants + boots */}
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<rect x={sd * 80 - 62} y={500} width={124} height={300} rx={40} fill={pants} stroke={OL2} strokeWidth={W2} />
					<path d={`M ${sd * 80 - 72} 780 Q ${sd * 80 - 76} 740 ${sd * 80 - 40} 740 L ${sd * 80 + 50} 740 Q ${sd * 80 + sd * 110} 750 ${sd * 80 + sd * 118} 820 L ${sd * 80 - 72 * sd} 830 Z`} fill={boots} stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
				</g>
			))}
			{/* body: puffy parka */}
			<g transform={`scale(${breathe})`}>
				{[L, R].map((A, i) => (
					<g key={i}>
						<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey}`} stroke={OL2} strokeWidth={98} strokeLinecap="round" />
						<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey}`} stroke={coat} strokeWidth={80} strokeLinecap="round" />
						{/* mitten with a thumb */}
						<g transform={`translate(${A.ex} ${A.ey}) rotate(${(i ? -1 : 1) * (i ? armR : armL) * -1})`}>
							<ellipse cx={0} cy={14} rx={46} ry={54} fill={mitten} stroke={OL2} strokeWidth={W2} />
							<ellipse cx={(i ? -1 : 1) * 40} cy={-6} rx={18} ry={26} fill={mitten} stroke={OL2} strokeWidth={7} transform={`rotate(${(i ? 1 : -1) * 30} ${(i ? -1 : 1) * 40} -6)`} />
							<rect x={-44} y={-34} width={88} height={22} rx={8} fill={coatTrim} stroke={OL2} strokeWidth={6} />
						</g>
					</g>
				))}
				<path d="M -170 40 Q -200 300 -190 560 L 190 560 Q 200 300 170 40 Q 0 -20 -170 40 Z" fill={coat} stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
				{[170, 300, 430].map((yy) => (
					<path key={yy} d={`M -186 ${yy} Q 0 ${yy + 30} 186 ${yy}`} fill="none" stroke={OL2} strokeWidth={5} opacity={0.35} />
				))}
				<line x1={0} y1={30} x2={0} y2={560} stroke={OL2} strokeWidth={6} />
				<rect x={-12} y={80} width={24} height={50} rx={6} fill={coatTrim} stroke={OL2} strokeWidth={4} />
				{/* collar the chin sits in */}
				<path d="M -120 30 Q 0 90 120 30 Q 0 0 -120 30 Z" fill={coatTrim} stroke={OL2} strokeWidth={7} />
				{hold && <g transform={`translate(${R.ex} ${R.ey})`}>{hold}</g>}
			</g>
			{/* head */}
			<g transform={`translate(0 ${70}) scale(${hs})`}>
				{hood && <ellipse cx={0} cy={-200} rx={250} ry={240} fill="#e9e4da" stroke={OL2} strokeWidth={W2} />}
				{hood && Array.from({length: 18}).map((_, i) => {
					const a = (i / 18) * Math.PI * 2;
					return <circle key={i} cx={Math.cos(a) * 236} cy={-200 + Math.sin(a) * 226} r={28} fill="#e9e4da" stroke={OL2} strokeWidth={6} />;
				})}
				{hood && <ellipse cx={0} cy={-200} rx={214} ry={204} fill={coat} stroke={OL2} strokeWidth={W2} />}
				{[-1, 1].map((sd) => (
					<ellipse key={sd} cx={sd * 186} cy={-170} rx={34} ry={44} fill={SKIN} stroke={OL2} strokeWidth={W2} />
				))}
				<ellipse cx={0} cy={-180} rx={190} ry={182} fill={SKIN} stroke={OL2} strokeWidth={W2} />
				{/* hair */}
				{hairStyle === 'spiky' && (
					<path d="M -186 -190 Q -200 -330 -90 -360 L -110 -400 L -30 -372 L -10 -420 L 50 -370 L 110 -400 L 120 -340 Q 210 -300 188 -190 Q 150 -270 60 -280 Q -40 -250 -100 -300 Q -150 -250 -186 -190 Z" fill={hair} stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
				)}
				{hairStyle === 'bob' && (
					<path d="M -200 -60 Q -230 -360 0 -372 Q 230 -360 200 -60 L 160 -60 Q 170 -240 40 -290 Q -100 -250 -160 -140 L -160 -60 Z" fill={hair} stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
				)}
				{hairStyle === 'neat' && (
					<path d="M -188 -180 Q -190 -360 0 -366 Q 190 -360 188 -180 Q 120 -300 -40 -280 Q -150 -270 -188 -180 Z" fill={hair} stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
				)}
				<Eyes face={face} look={look} lookY={lookY} blink={blink} />
				{glasses && (
					<g fill="none" stroke={OL2} strokeWidth={8}>
						<circle cx={-78} cy={-205} r={70} />
						<circle cx={78} cy={-205} r={70} />
						<line x1={-8} y1={-210} x2={8} y2={-210} />
					</g>
				)}
				{[-1, 1].map((sd) => (
					<ellipse key={sd} cx={sd * 120} cy={-110} rx={34} ry={20} fill="#ff8f9a" opacity={0.6} />
				))}
				<path d="M -8 -140 Q 10 -128 -2 -114" fill="none" stroke={OL2} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
				<Mouth face={face} talk={clamp(talk)} />
			</g>
		</g>
	);
};

/** Adélie penguin: black back, white belly, white eye ring. */
export const Penguin: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; flip?: boolean}> = ({x, y, s = 1, t, seed = 0, flip}) => {
	const wob = Math.sin(t * 5 + seed * 3) * 4;
	const flap = Math.max(0, Math.sin(t * 3 + seed * 2)) * 20;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${wob})`}>
			<ellipse cx={-24} cy={2} rx={30} ry={12} fill="#f2a43a" stroke={OL2} strokeWidth={6} />
			<ellipse cx={24} cy={2} rx={30} ry={12} fill="#f2a43a" stroke={OL2} strokeWidth={6} />
			<path d="M -70 -10 Q -96 -150 -50 -230 Q 0 -290 50 -230 Q 96 -150 70 -10 Q 0 20 -70 -10 Z" fill="#23232b" stroke={OL2} strokeWidth={W2} />
			<path d="M -50 -16 Q -66 -120 -30 -190 Q 0 -206 30 -190 Q 66 -120 50 -16 Q 0 4 -50 -16 Z" fill="#fffaf0" />
			<path d={`M -66 -150 Q ${-110 - flap} -90 -86 -40`} fill="#23232b" stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
			<path d={`M 66 -150 Q ${110 + flap} -90 86 -40`} fill="#23232b" stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
			<circle cx={22} cy={-222} r={16} fill="#fff" stroke={OL2} strokeWidth={4} />
			<circle cx={24} cy={-222} r={7} fill={OL2} />
			<path d="M 44 -212 L 84 -204 L 44 -194 Z" fill="#c0392b" stroke={OL2} strokeWidth={5} strokeLinejoin="round" />
		</g>
	);
};

/** Subtitles in the new style: active word on a coloured plate, others white with a dark outline. */
export const PlateSubs: React.FC<{words: {text: string; start: number; end: number}[]; t: number; y?: number; hot?: Record<string, string>}> = ({words, t, y = 1460, hot = {}}) => {
	const fs = 66;
	const rows: (typeof words)[] = [[]];
	let len = 0;
	for (const w of words) {
		if (len + w.text.length > 14 && rows[rows.length - 1].length) {
			rows.push([]);
			len = 0;
		}
		rows[rows.length - 1].push(w);
		len += w.text.length + 1;
	}
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
			{rows.map((row, r) => {
				const widths = row.map((w) => w.text.length * fs * 0.74 + 46);
				const total = widths.reduce((a, b) => a + b, 0);
				let cx = 540 - total / 2;
				return row.map((w, i) => {
					const x0 = cx;
					cx += widths[i];
					const active = t >= w.start && t < w.end + 0.05;
					const key = w.text.replace(/[^А-Яа-яЁёA-Za-z0-9]/g, '').toLowerCase();
					const plate = active ? '#ffd23f' : hot[key];
					const pop = active ? 1 + 0.06 * clamp(1 - (t - w.start) / 0.15) : 1;
					return (
						<g key={`${r}-${i}`} transform={`translate(${x0 + widths[i] / 2} ${y + r * 92}) scale(${pop})`}>
							{plate && <rect x={-widths[i] / 2 + 6} y={-fs * 0.78} width={widths[i] - 12} height={fs * 1.12} rx={10} fill={plate} stroke={OL2} strokeWidth={6} transform="rotate(-2)" />}
							<text x={0} y={fs * 0.14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={fs} fill={plate ? OL2 : '#fff'} stroke={plate ? 'none' : OL2} strokeWidth={plate ? 0 : 14} paintOrder="stroke" style={{textTransform: 'uppercase'}}>
								{w.text}
							</text>
						</g>
					);
				});
			})}
		</svg>
	);
};

/** Title stack like «ЧТО ЕСЛИ / РАЗРЕШАТ / СПИСЫВАТЬ?»: white cards, one red. */
export const TitleStack: React.FC<{x: number; y: number; lines: string[]; red?: number; p: number}> = ({x, y, lines, red = 1, p}) => (
	<g transform={`translate(${x} ${y}) rotate(-3)`} opacity={p}>
		{lines.map((l, i) => {
			const w = l.length * 30 + 50;
			const q = clamp(p * 3 - i);
			return (
				<g key={i} transform={`translate(0 ${i * 78}) scale(${0.6 + 0.4 * q})`} opacity={q}>
					<rect x={-w / 2} y={-34} width={w} height={68} rx={12} fill={i === red ? '#d9343b' : '#fff'} stroke={OL2} strokeWidth={6} />
					<text x={0} y={16} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill={i === red ? '#fff' : OL2}>{l}</text>
				</g>
			);
		})}
	</g>
);

/** Speaker label + line, like «ТЁМА: Пятёрка! Мам, я гений!» */
export const SpeechTag: React.FC<{x: number; y: number; who: string; text: string; hot?: string; p: number}> = ({x, y, who, text, hot, p}) => {
	if (p <= 0) return null;
	const w = text.length * 25 + 70;
	const parts = hot ? text.split(hot) : [text];
	return (
		<g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * p})`} opacity={p}>
			<rect x={-w / 2} y={-44} width={w} height={88} rx={18} fill="#fff" stroke={OL2} strokeWidth={7} />
			<rect x={-w / 2 + 18} y={-74} width={who.length * 22 + 30} height={42} rx={10} fill="#d9343b" stroke={OL2} strokeWidth={5} />
			<text x={-w / 2 + 33} y={-44} fontFamily="Inter" fontWeight={900} fontSize={26} fill="#fff">{who}</text>
			<text x={0} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill={OL2}>
				{parts[0]}
				{hot && (
					<tspan fill={OL2} style={{}}>
						<tspan fontWeight={900}>{hot}</tspan>
					</tspan>
				)}
				{parts[1]}
			</text>
		</g>
	);
};
