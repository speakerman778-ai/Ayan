import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {hash} from '../../lib';
import {timeWords} from '../../subs/Karaoke';

/**
 * Muted cross-section cartoon style: warm dusty palette, thin brown outline,
 * one-side cel shading, round heads with big round eyes, slim bodies, light cones, grain.
 */
export const OL = '#2a201b';
export const LW = 5.5;
const SKIN = '#ecb98f';
const SH = 'rgba(60,30,20,0.18)';
export const COND = 'RobotoCond';

/** Loads Roboto Condensed once; render waits for it. */
export const CondFont: React.FC = () => {
	const [h] = useState(() => delayRender('cond font'));
	useEffect(() => {
		const faces = [
			new FontFace(COND, `url(${staticFile('fonts/roboto-condensed-cyrillic-700-normal.woff2')})`, {weight: '700', unicodeRange: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
			new FontFace(COND, `url(${staticFile('fonts/roboto-condensed-latin-700-normal.woff2')})`, {weight: '700'}),
			new FontFace(COND, `url(${staticFile('fonts/roboto-condensed-cyrillic-700-italic.woff2')})`, {weight: '700', style: 'italic', unicodeRange: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
			new FontFace(COND, `url(${staticFile('fonts/roboto-condensed-latin-700-italic.woff2')})`, {weight: '700', style: 'italic'}),
		];
		Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff))))
			.then(() => continueRender(h))
			.catch(() => continueRender(h));
	}, [h]);
	return null;
};

type Mood = 'calm' | 'o' | 'smile' | 'sad' | 'open' | 'flat';

export type KidProps = {
	x: number;
	y: number; // feet
	s?: number;
	id: string;
	mood?: Mood;
	look?: number; // -1..1
	lookY?: number; // -1 up .. 1 down
	tired?: number; // 0..1
	armL?: [number, number]; // shoulder angle out from down, elbow bend
	armR?: [number, number];
	top?: string; // hoodie / parka colour
	parka?: boolean;
	pants?: string;
	hair?: string;
	hold?: React.ReactNode;
	seed?: number;
};

const seg = (x: number, y: number, ang: number, len: number) => {
	const a = (ang * Math.PI) / 180;
	return [x + Math.sin(a) * len, y + Math.cos(a) * len] as const;
};

export const Kid: React.FC<KidProps> = ({
	x,
	y,
	s = 1,
	id,
	mood = 'calm',
	look = 0,
	lookY = 0,
	tired = 0,
	armL = [8, 6],
	armR = [8, 6],
	top = '#b8603e',
	parka = false,
	pants = '#4f5240',
	hair = '#3b2a20',
	hold,
	seed = 0,
}) => {
	const t = useCurrentFrame() / 30;
	const ph = (t + seed * 1.37) % 3.8;
	const blink = ph < 0.13 ? Math.max(0.08, Math.abs(ph - 0.065) / 0.065) : 1;
	const br = Math.sin(t * 2.2 + seed) * 3;
	const arms = [
		{sd: -1, a: armL},
		{sd: 1, a: armR},
	].map(({sd, a}) => {
		const sx = sd * 104;
		const sy = -690 + br;
		const [ex, ey] = seg(sx, sy, sd * a[0], 170);
		const [hx, hy] = seg(ex, ey, sd * (a[0] - a[1]), 160);
		return {sd, sx, sy, ex, ey, hx, hy};
	});
	const R = arms[1];
	const hy0 = -838 + br;
	const ex = look * 12;
	const ey = lookY * 12;
	const noseSide = look >= 0 ? 1 : -1;
	const sleeve = top;
	const glove = parka ? '#3a3f36' : SKIN;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<defs>
				<clipPath id={`kh${id}`}>
					<ellipse cx={0} cy={hy0} rx={116} ry={118} />
				</clipPath>
				<clipPath id={`kb${id}`}>
					<path d="M -98 -712 Q -128 -708 -130 -640 L -136 -430 Q 0 -414 136 -430 L 130 -640 Q 128 -708 98 -712 Q 0 -696 -98 -712 Z" transform={`translate(0 ${br * 0.6})`} />
				</clipPath>
			</defs>
			<ellipse cx={0} cy={4} rx={150} ry={20} fill="#000" opacity={0.22} />
			{/* legs */}
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<path d={`M ${sd * 46 - 36} -450 L ${sd * 46 - 34} -40 L ${sd * 46 + 34} -40 L ${sd * 46 + 36} -450 Z`} fill={pants} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					<path d={`M ${sd * 46 + 10} -440 L ${sd * 46 + 12} -40 L ${sd * 46 + 34} -40 L ${sd * 46 + 36} -440 Z`} fill={SH} />
					<rect x={sd * 46 + (sd > 0 ? 12 : -42)} y={-300} width={30} height={64} rx={5} fill={pants} stroke={OL} strokeWidth={4} />
					<path d={`M ${sd * 46 - 34} -150 Q ${sd * 46} -140 ${sd * 46 + 34} -150`} fill="none" stroke={OL} strokeWidth={3.5} opacity={0.5} />
					{/* shoe */}
					<path
						d={`M ${sd * 46 - 40} -50 L ${sd * 46 + 38} -50 Q ${sd * 46 + sd * 70 + 6} -46 ${sd * 46 + sd * 76} -8 L ${sd * 46 - sd * 44} -8 Z`}
						fill={parka ? '#5a3c2c' : '#8c4a36'}
						stroke={OL}
						strokeWidth={LW}
						strokeLinejoin="round"
					/>
					<path d={`M ${sd * 46 - sd * 46} -8 L ${sd * 46 + sd * 78} -8 L ${sd * 46 + sd * 76} 6 L ${sd * 46 - sd * 46} 6 Z`} fill="#e8dcc8" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				</g>
			))}
			{/* parka fur hood ring behind head */}
			{parka && (
				<g transform={`translate(0 ${br})`}>
					<ellipse cx={0} cy={-838} rx={156} ry={160} fill="#cbbfab" stroke={OL} strokeWidth={LW} />
					{Array.from({length: 22}).map((_, i) => {
						const a = (i / 22) * Math.PI * 2;
						return <circle key={i} cx={Math.cos(a) * 148} cy={-838 + Math.sin(a) * 152} r={18} fill="#cbbfab" stroke={OL} strokeWidth={4} />;
					})}
					<ellipse cx={0} cy={-838} rx={134} ry={138} fill={top} stroke={OL} strokeWidth={LW} />
					<ellipse cx={0} cy={-838} rx={134} ry={138} fill="#000" opacity={0.3} />
				</g>
			)}
			{/* torso */}
			<g transform={`translate(0 ${br * 0.6})`}>
				<path d="M -98 -712 Q -128 -708 -130 -640 L -136 -430 Q 0 -414 136 -430 L 130 -640 Q 128 -708 98 -712 Q 0 -696 -98 -712 Z" fill={top} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
				<g clipPath={`url(#kb${id})`} transform={`translate(0 ${-br * 0.6})`}>
					<rect x={40} y={-760} width={140} height={360} fill={SH} transform={`translate(0 ${br * 0.6})`} />
				</g>
				{parka ? (
					<g>
						<line x1={0} y1={-700} x2={0} y2={-424} stroke={OL} strokeWidth={4} />
						<rect x={-9} y={-660} width={14} height={26} rx={4} fill="#d9d2c2" stroke={OL} strokeWidth={3.5} />
						{[-610, -520].map((yy) => (
							<path key={yy} d={`M -132 ${yy} Q 0 ${yy + 16} 132 ${yy}`} fill="none" stroke={OL} strokeWidth={3.5} opacity={0.45} />
						))}
						<path d="M -136 -456 Q 0 -440 136 -456 L 136 -430 Q 0 -414 -136 -430 Z" fill="#cbbfab" stroke={OL} strokeWidth={4} />
						<rect x={40} y={-560} width={64} height={46} rx={6} fill="none" stroke={OL} strokeWidth={4} />
						<circle cx={-70} cy={-640} r={18} fill="#e6d8bc" stroke={OL} strokeWidth={3.5} />
						<path d="M -80 -634 L -70 -650 L -60 -634 Z" fill="#5d7a9a" />
					</g>
				) : (
					<g>
						{/* hoodie: hood folds, strings, kangaroo pocket */}
						<path d="M -78 -706 Q -60 -660 0 -654 Q 60 -660 78 -706" fill="none" stroke={OL} strokeWidth={LW} strokeLinecap="round" />
						<path d="M -22 -656 L -26 -590 M 22 -656 L 26 -590" stroke="#efe6d6" strokeWidth={6} strokeLinecap="round" />
						<rect x={-34} y={-594} width={14} height={18} rx={4} fill="#d9d2c2" stroke={OL} strokeWidth={3} />
						<rect x={20} y={-594} width={14} height={18} rx={4} fill="#d9d2c2" stroke={OL} strokeWidth={3} />
						<path d="M -78 -540 L 78 -540 L 96 -460 L -96 -460 Z" fill={top} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
						<path d="M -96 -440 Q 0 -428 96 -440" fill="none" stroke={OL} strokeWidth={4} opacity={0.6} />
					</g>
				)}
			</g>
			{/* neck + head */}
			<g transform={`translate(0 ${br})`}>
				<rect x={-24} y={-736} width={48} height={40} fill={SKIN} stroke={OL} strokeWidth={LW} />
				<rect x={0} y={-736} width={24} height={40} fill={SH} />
				{[-1, 1].map((sd) => (
					<g key={sd}>
						<ellipse cx={sd * 114} cy={-826} rx={24} ry={30} fill={SKIN} stroke={OL} strokeWidth={LW} />
						<path d={`M ${sd * 112} -838 q ${sd * 10} 10 0 22`} fill="none" stroke={OL} strokeWidth={3.5} />
					</g>
				))}
				<ellipse cx={0} cy={-838} rx={116} ry={118} fill={SKIN} stroke={OL} strokeWidth={LW} />
				<g clipPath={`url(#kh${id})`} transform={`translate(0 ${-br})`}>
					<ellipse cx={-70} cy={-860 + br} rx={170} ry={180} fill="none" stroke={SH} strokeWidth={0} />
					<path d={`M 60 ${-980 + br} Q 140 ${-860 + br} 70 ${-700 + br} L 200 ${-700 + br} L 200 ${-980 + br} Z`} fill={SH} />
				</g>
				{/* hair: rounded cap with fringe and cowlick */}
				<path
					d="M -120 -846 Q -128 -966 -6 -968 Q 118 -970 122 -850 Q 108 -896 74 -912 Q 76 -884 58 -878 Q 40 -914 4 -920 Q 8 -894 -12 -888 Q -36 -916 -70 -912 Q -64 -890 -82 -884 Q -102 -890 -120 -846 Z"
					fill={hair}
					stroke={OL}
					strokeWidth={LW}
					strokeLinejoin="round"
				/>
				<path d="M -4 -966 Q -26 -1004 4 -1012 Q 0 -990 18 -982 Q 22 -972 14 -966" fill={hair} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
				<path d="M 50 -950 Q 86 -936 100 -900" fill="none" stroke="#5a4232" strokeWidth={6} strokeLinecap="round" />
				{/* eyes */}
				{[-1, 1].map((sd) => (
					<g key={sd} transform={`translate(${sd * 42} -846) scale(1 ${blink})`}>
						<ellipse rx={32} ry={34} fill="#fbf6ec" stroke={OL} strokeWidth={LW} />
						<circle cx={ex} cy={ey} r={12.5} fill={OL} />
						{tired > 0 && (() => { const yl = -34 + tired * 40; const hw = 32 * Math.sqrt(Math.max(0, 1 - (yl / 34) ** 2)); return <path d={`M ${-hw} ${yl} A 32 34 0 0 1 ${hw} ${yl} Z`} fill={SKIN} stroke={OL} strokeWidth={4.5} strokeLinejoin="round" />; })()}
					</g>
				))}
				{[-1, 1].map((sd) => (
					<path key={sd} d={`M ${sd * 24} ${-896 + (mood === 'sad' ? sd * 0 : 0)} Q ${sd * 42} ${mood === 'sad' ? -900 : -904} ${sd * 60} ${mood === 'sad' ? -890 : -898}`} fill="none" stroke={OL} strokeWidth={5} strokeLinecap="round" transform={mood === 'sad' ? `rotate(${sd * -8} ${sd * 42} -898)` : undefined} />
				))}
				{/* hook nose */}
				<path d={`M ${noseSide * 4} -818 q ${noseSide * 22} 4 ${noseSide * 18} 18 q ${noseSide * -4} 8 ${noseSide * -16} 4`} fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
				<ellipse cx={-68} cy={-790} rx={30} ry={16} fill="#e07c6c" opacity={0.32} />
				<ellipse cx={68} cy={-790} rx={30} ry={16} fill="#e07c6c" opacity={0.32} />
				{mood === 'o' && <ellipse cx={0} cy={-764} rx={11} ry={14} fill="#4a2420" stroke={OL} strokeWidth={4} />}
				{mood === 'calm' && <path d="M -12 -766 Q 0 -762 12 -766" fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
				{mood === 'flat' && <path d="M -14 -764 L 14 -764" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
				{mood === 'smile' && <path d="M -22 -772 Q 0 -750 22 -772" fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
				{mood === 'sad' && <path d="M -16 -758 Q 0 -770 16 -758" fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
				{mood === 'open' && <path d="M -24 -776 Q 0 -776 24 -776 Q 20 -748 0 -746 Q -20 -748 -24 -776 Z" fill="#4a2420" stroke={OL} strokeWidth={4} strokeLinejoin="round" />}
				{parka && <path d="M -96 -716 Q 0 -684 96 -716 Q 104 -732 88 -742 Q 0 -708 -88 -742 Q -104 -732 -96 -716 Z" fill="#cbbfab" stroke={OL} strokeWidth={4} />}
			</g>
			{/* arms */}
			{arms.map((A) => (
				<g key={A.sd}>
					<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`} fill="none" stroke={OL} strokeWidth={parka ? 66 : 58} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`} fill="none" stroke={sleeve} strokeWidth={parka ? 55 : 47} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M ${A.sx + 12} ${A.sy + 8} L ${A.ex + 12} ${A.ey}`} stroke={SH} strokeWidth={14} strokeLinecap="round" />
					<g transform={`translate(${A.hx} ${A.hy})`}>
						<ellipse cx={0} cy={6} rx={26} ry={30} fill={glove} stroke={OL} strokeWidth={LW} />
						<ellipse cx={-A.sd * 22} cy={-6} rx={10} ry={16} fill={glove} stroke={OL} strokeWidth={4} transform={`rotate(${A.sd * 30} ${-A.sd * 22} -6)`} />
						{!parka && <path d={`M -10 26 L -10 12 M 2 30 L 2 14 M 14 26 L 14 12`} stroke={OL} strokeWidth={3} strokeLinecap="round" />}
					</g>
				</g>
			))}
			{hold && <g transform={`translate(${R.hx} ${R.hy})`}>{hold}</g>}
		</g>
	);
};

/** Muted Adélie penguin. */
export const Peng: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; flip?: boolean}> = ({x, y, s = 1, t, seed = 0, flip}) => {
	const wob = Math.sin(t * 3 + seed) * 4;
	const ph = (t + seed) % 3;
	const bl = ph < 0.1 ? 0.1 : 1;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${wob})`}>
			<ellipse cx={0} cy={2} rx={70} ry={12} fill="#000" opacity={0.2} />
			<path d="M -60 -10 Q -80 -150 -40 -220 Q 0 -262 40 -220 Q 80 -150 60 -10 Z" fill="#2a2a30" stroke={OL} strokeWidth={LW} />
			<path d="M -40 -14 Q -56 -120 -26 -170 Q 0 -150 26 -170 Q 56 -120 40 -14 Z" fill="#ddd5c6" stroke={OL} strokeWidth={4} />
			<path d="M 0 -150 Q 30 -120 40 -14 L 0 -14 Z" fill={SH} />
			<path d="M -58 -150 Q -96 -100 -82 -60" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" />
			<path d="M 58 -150 Q 96 -100 82 -60" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" />
			<g transform={`translate(18 -212) scale(1 ${bl})`}>
				<circle r={12} fill="#fbf6ec" stroke={OL} strokeWidth={3} />
				<circle cx={3} r={5} fill={OL} />
			</g>
			<path d="M 34 -204 L 60 -196 L 34 -188 Z" fill="#b0583c" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<ellipse cx={-22} cy={-4} rx={18} ry={7} fill="#c08356" stroke={OL} strokeWidth={4} />
			<ellipse cx={22} cy={-4} rx={18} ry={7} fill="#c08356" stroke={OL} strokeWidth={4} />
		</g>
	);
};

/** Top plate «ДЕНЬ 1 · 15:31»: dark brown, thin gold border, condensed font. */
export const DayPlate: React.FC<{text: string; y?: number}> = ({text, y = 218}) => {
	const w = text.length * 19 + 56;
	return (
		<g transform={`translate(540 ${y})`}>
			<rect x={-w / 2} y={-38} width={w} height={76} rx={14} fill="#2b1f18" opacity={0.92} stroke="#a8844e" strokeWidth={3} />
			<text x={0} y={14} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#efe1c4">
				{text}
			</text>
		</g>
	);
};

/** Paper notice like on the wall. */
export const Notice: React.FC<{x: number; y: number; w?: number; lines: [string, string, string]; rot?: number}> = ({x, y, w = 300, lines, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<rect x={-w / 2} y={-110} width={w} height={220} rx={10} fill="#ece0c6" stroke={OL} strokeWidth={LW} />
		<rect x={-w / 2 + 12} y={-98} width={w - 24} height={196} rx={6} fill="none" stroke="#c9473a" strokeWidth={4} />
		<text x={0} y={-44} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={28} fill="#4a3a30">{lines[0]}</text>
		<text x={0} y={14} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={54} fill="#c9473a">{lines[1]}</text>
		<line x1={-w / 2 + 40} y1={38} x2={w / 2 - 40} y2={38} stroke="#4a3a30" strokeWidth={3} />
		<text x={0} y={74} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={24} fill="#4a3a30">{lines[2]}</text>
	</g>
);

/** Narrator subtitles: said words light, upcoming dim, key word coloured. Upright condensed. */
export const SoftSubs: React.FC<{words: {text: string; start: number; end: number}[]; t: number; y?: number; hot?: Record<string, string>}> = ({words, t, y = 1300, hot = {}}) => (
	<div
		style={{
			position: 'absolute',
			left: 80,
			right: 80,
			top: y - 40,
			display: 'flex',
			flexWrap: 'wrap',
			justifyContent: 'center',
			gap: '0 14px',
			fontFamily: COND,
			fontWeight: 700,
			fontSize: 60,
			lineHeight: 1.15,
		}}
	>
		{words.map((w, i) => {
			const key = w.text.replace(/[^А-Яа-яЁёA-Za-z0-9]/g, '').toLowerCase();
			const said = t >= w.start;
			const col = hot[key] ?? '#f4ecdc';
			return (
				<span key={i} style={{color: said ? col : '#a59a8a', opacity: said ? 1 : 0.55, textShadow: '0 3px 6px rgba(0,0,0,0.6)'}}>
					{w.text}
				</span>
			);
		})}
	</div>
);

/** Warm grade + grain + vignette over the whole frame. */
export const Grade: React.FC<{t: number; k?: number}> = ({t, k = 0.7}) => (
	<g>
		<defs>
			<radialGradient id="gv" cx="50%" cy="46%" r="72%">
				<stop offset="50%" stopColor="#000" stopOpacity={0} />
				<stop offset="100%" stopColor="#0d0805" stopOpacity={k} />
			</radialGradient>
			<filter id="grain" x="0" y="0" width="100%" height="100%">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 12) % 50} />
				<feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.09 0" />
			</filter>
		</defs>
		<rect width={1080} height={1920} fill="#d89a5a" opacity={0.1} style={{mixBlendMode: 'multiply'}} />
		<rect width={1080} height={1920} fill="url(#gv)" />
		<rect width={1080} height={1920} filter="url(#grain)" />
	</g>
);

/** Glowing lamp point with soft halo (like a headlamp / floodlight). */
export const Glow: React.FC<{x: number; y: number; r?: number; t: number}> = ({x, y, r = 22, t}) => (
	<g>
		<circle cx={x} cy={y} r={r * 4} fill="#fff4d6" opacity={0.12 + 0.03 * Math.sin(t * 7)} />
		<circle cx={x} cy={y} r={r * 2} fill="#fff4d6" opacity={0.25} />
		<circle cx={x} cy={y} r={r} fill="#fffaf0" />
	</g>
);

export const Flakes: React.FC<{t: number; n?: number; area?: [number, number]}> = ({t, n = 60, area = [0, 1920]}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const x = (hash(i) * 1300 + t * (90 + hash(i + 9) * 90)) % 1300 - 110;
			const y = area[0] + ((hash(i + 50) * (area[1] - area[0]) + t * (70 + hash(i + 4) * 60)) % (area[1] - area[0]));
			const r = 3 + hash(i + 2) * 5;
			return <rect key={i} x={x} y={y} width={r * 1.6} height={r} rx={1.5} fill="#f2ece2" opacity={0.75} transform={`rotate(${hash(i + 7) * 90 + t * 60} ${x} ${y})`} />;
		})}
	</g>
);

/** Polar station at twilight: warm horizon, dark ridge, station on stilts, floodlight, sign. */
export const StationDusk: React.FC<{t: number}> = ({t}) => (
	<g>
		<defs>
			<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#231c22" />
				<stop offset="0.5" stopColor="#4e3438" />
				<stop offset="1" stopColor="#b8724a" />
			</linearGradient>
		</defs>
		<rect width={1080} height={900} fill="url(#sky)" />
		{Array.from({length: 26}).map((_, i) => (
			<circle key={i} cx={hash(i + 30) * 1080} cy={hash(i + 60) * 420} r={2 + hash(i) * 2} fill="#f2e6cc" opacity={0.35 + 0.3 * Math.sin(t * 2 + i)} />
		))}
		{/* ridges */}
		<path d="M -40 860 L 120 650 L 210 730 L 380 580 L 540 760 L 700 620 L 820 700 L 960 600 L 1120 700 L 1120 900 L -40 900 Z" fill="#3d3034" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<path d="M 120 650 L 150 690 L 132 686 L 112 712 Z M 380 580 L 414 626 L 392 620 L 368 656 Z M 700 620 L 730 660 L 712 656 L 690 684 Z M 960 600 L 994 644 L 972 640 L 950 670 Z" fill="#8c7470" />
		<path d="M -40 900 L 200 790 L 360 860 L 520 800 L 740 880 L 900 820 L 1120 880 L 1120 920 L -40 920 Z" fill="#2f2629" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		{/* snow field */}
		<rect y={900} width={1080} height={1020} fill="#8f8580" />
		<path d="M 0 900 Q 270 880 540 896 T 1080 892 L 1080 960 L 0 960 Z" fill="#a89d96" />
		<rect y={1200} width={1080} height={720} fill="#7d736e" />
		<path d="M 0 1200 Q 300 1180 620 1210 T 1080 1196" fill="none" stroke={OL} strokeWidth={4} opacity={0.4} />
		{Array.from({length: 16}).map((_, i) => (
			<ellipse key={i} cx={hash(i + 3) * 1080} cy={960 + hash(i + 7) * 900} rx={30 + hash(i) * 40} ry={8} fill="#6a615c" opacity={0.6} />
		))}
		{/* station modules on stilts */}
		{[
			[40, 930, 300, 140, '#7a3a30'],
			[380, 912, 320, 170, '#86412f'],
			[760, 925, 260, 130, '#6a5a44'],
		].map(([x, y, w, h, c], i) => {
			const X = x as number;
			const Y = y as number;
			const W = w as number;
			const H = h as number;
			return (
				<g key={i}>
					{[0.15, 0.85].map((f) => (
						<rect key={f} x={X + W * f - 7} y={Y - 34} width={14} height={44} fill="#2e2a28" stroke={OL} strokeWidth={4} />
					))}
					<rect x={X} y={Y - 34 - H} width={W} height={H} rx={10} fill={c as string} stroke={OL} strokeWidth={LW} />
					<rect x={X + W * 0.62} y={Y - 34 - H} width={W * 0.38} height={H} rx={10} fill={SH} />
					<rect x={X} y={Y - 34 - H} width={W} height={20} rx={9} fill="#c7beb4" stroke={OL} strokeWidth={4} />
					{Array.from({length: W > 280 ? 3 : 2}).map((_, k) => {
						const wx = X + 28 + k * 92;
						const wy = Y - H + 4;
						const on = Math.sin(t * 1.5 + i * 3 + k * 2) > -0.6;
						return (
							<g key={k}>
								{on && <circle cx={wx + 24} cy={wy + 24} r={60} fill="#f0b860" opacity={0.16} />}
								<rect x={wx} y={wy} width={48} height={48} rx={5} fill={on ? '#f0c070' : '#3a302a'} stroke={OL} strokeWidth={4.5} />
								<line x1={wx + 24} y1={wy} x2={wx + 24} y2={wy + 48} stroke={OL} strokeWidth={3} />
							</g>
						);
					})}
				</g>
			);
		})}
		{/* sign board */}
		<rect x={174} y={1000} width={12} height={130} fill="#2e2a28" stroke={OL} strokeWidth={4} />
		<rect x={60} y={940} width={240} height={96} rx={10} fill="#262225" stroke={OL} strokeWidth={LW} />
		<text x={180} y={978} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#efe1c4">СТАНЦИЯ</text>
		<text x={180} y={1010} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#efe1c4">«ЭСПЕРАНСА»</text>
		<text x={180} y={1028} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={16} fill="#7ed39a">— ЖИТЕЛЕЙ: 66 —</text>
		{/* floodlight */}
		<rect x={952} y={660} width={14} height={500} fill="#2e2a28" stroke={OL} strokeWidth={4} />
		<rect x={924} y={644} width={70} height={30} rx={6} fill="#262225" stroke={OL} strokeWidth={4} />
		<path d="M 934 672 L 986 672 L 1080 1400 L 360 1400 Z" fill="#fff0c8" opacity={0.07 + 0.015 * Math.sin(t * 5)} />
		<Glow x={959} y={672} r={14} t={t} />
		{/* antenna */}
		<line x1={560} y1={712} x2={560} y2={540} stroke={OL} strokeWidth={7} />
		<path d="M 526 590 L 594 590 M 536 562 L 584 562" stroke={OL} strokeWidth={5} />
		<circle cx={560} cy={538} r={9} fill="#e0503a" opacity={Math.sin(t * 4) > 0 ? 1 : 0.25} />
	</g>
);

/** Station room interior: ribbed beige walls, pipes, shelf, porthole, notice, lamp cone. */
export const RoomDusk: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#b9ab8c" />
		{Array.from({length: 7}).map((_, i) => (
			<g key={i}>
				<rect x={i * 170 - 30} y={0} width={160} height={1500} fill="#c3b596" stroke="#8e8068" strokeWidth={4} />
				<rect x={i * 170 + 90} y={0} width={40} height={1500} fill={SH} />
				{[80, 1440].map((yy) => [16, 144].map((xx) => <circle key={`${yy}${xx}`} cx={i * 170 - 30 + xx} cy={yy} r={5} fill="#8e8068" />))}
			</g>
		))}
		{/* pipes + cables */}
		<path d="M -20 170 L 1100 170" stroke={OL} strokeWidth={44} />
		<path d="M -20 170 L 1100 170" stroke="#7d7d78" strokeWidth={32} />
		<path d="M -20 162 L 1100 162" stroke="#9a9a94" strokeWidth={8} />
		<path d="M -20 226 L 1100 226" stroke={OL} strokeWidth={22} />
		<path d="M -20 226 L 1100 226" stroke="#a0573a" strokeWidth={12} />
		<path d="M 300 236 Q 310 520 280 900" fill="none" stroke={OL} strokeWidth={14} />
		<path d="M 300 236 Q 310 520 280 900" fill="none" stroke="#a0473a" strokeWidth={7} />
		{[120, 470, 820].map((x) => (
			<rect key={x} x={x} y={150} width={24} height={96} rx={5} fill="#5a5650" stroke={OL} strokeWidth={4} />
		))}
		<circle cx={980} cy={170} r={34} fill="#b8473a" stroke={OL} strokeWidth={LW} />
		<path d="M 952 170 L 1008 170 M 980 142 L 980 198" stroke={OL} strokeWidth={6} />
		{/* shelf with stuff */}
		<rect x={600} y={540} width={420} height={18} fill="#7a5236" stroke={OL} strokeWidth={4.5} />
		<rect x={620} y={440} width={80} height={100} rx={8} fill="#6a87a4" stroke={OL} strokeWidth={4.5} />
		<text x={660} y={500} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={18} fill="#efe1c4">ВОДА</text>
		<rect x={712} y={460} width={70} height={80} rx={6} fill="#6a87a4" stroke={OL} strokeWidth={4.5} />
		<rect x={796} y={470} width={60} height={70} rx={6} fill="#c09a5a" stroke={OL} strokeWidth={4.5} />
		<rect x={868} y={486} width={130} height={54} rx={6} fill="#a8573c" stroke={OL} strokeWidth={4.5} />
		<rect x={600} y={760} width={420} height={18} fill="#7a5236" stroke={OL} strokeWidth={4.5} />
		<rect x={620} y={690} width={120} height={70} rx={6} fill="#56604a" stroke={OL} strokeWidth={4.5} />
		<circle cx={820} cy={720} r={40} fill="#d9d0bd" stroke={OL} strokeWidth={4.5} />
		<line x1={820} y1={720} x2={820 + Math.cos(t * 0.7) * 30} y2={720 - Math.abs(Math.sin(t * 0.7)) * 30} stroke="#c9473a" strokeWidth={4} />
		<rect x={890} y={700} width={110} height={60} rx={6} fill="#2e3036" stroke={OL} strokeWidth={4.5} />
		<circle cx={980} cy={716} r={8} fill={Math.sin(t * 5) > 0 ? '#7ed39a' : '#2e5a3a'} />
		{/* porthole */}
		<circle cx={180} cy={520} r={140} fill="#6d675a" stroke={OL} strokeWidth={LW} />
		<circle cx={180} cy={520} r={108} fill="#2a2a38" stroke={OL} strokeWidth={LW} />
		<defs>
			<clipPath id="port">
				<circle cx={180} cy={520} r={104} />
			</clipPath>
		</defs>
		<g clipPath="url(#port)">
			<rect x={60} y={560} width={240} height={80} fill="#6f6560" />
			{Array.from({length: 24}).map((_, i) => {
				const x = 70 + ((hash(i) * 220 + t * 280) % 220);
				const y = 416 + ((hash(i + 9) * 210 + t * 70) % 210);
				return <line key={i} x1={x} y1={y} x2={x + 20} y2={y + 6} stroke="#e6e0d6" strokeWidth={4} strokeLinecap="round" />;
			})}
		</g>
		{Array.from({length: 8}).map((_, i) => {
			const a = (i / 8) * Math.PI * 2;
			return <circle key={i} cx={180 + Math.cos(a) * 124} cy={520 + Math.sin(a) * 124} r={7} fill="#3a3630" />;
		})}
		<Notice x={180} y={880} w={290} lines={['СВЯЗЬ С МАТЕРИКОМ', '2 ЧАСА', 'в сутки · по очереди']} rot={-3} />
		{/* floor */}
		<rect y={1500} width={1080} height={420} fill="#5a5444" />
		<rect y={1500} width={1080} height={30} fill="#45403a" />
		{Array.from({length: 10}).map((_, i) => (
			<circle key={i} cx={50 + i * 110} cy={1515} r={6} fill="#2e2a24" />
		))}
		{/* lamp + cone */}
		<line x1={540} y1={236} x2={540} y2={300} stroke={OL} strokeWidth={6} />
		<path d="M 490 300 L 590 300 L 572 270 L 508 270 Z" fill="#2e2a28" stroke={OL} strokeWidth={4.5} />
		<path d="M 494 302 L 586 302 L 900 1520 L 180 1520 Z" fill="#fff0c8" opacity={0.13 + 0.02 * Math.sin(t * 9)} />
		<Glow x={540} y={304} r={12} t={t} />
	</g>
);

const SUB1 = timeWords('Твои первые соседи — пингвины Адели.', 0, 2.6);
const SUB2 = timeWords('А мультики с материка не грузятся.', 0, 2.4);

export const AntDuskOutside: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<StationDusk t={t} />
				<Peng x={250} y={1300} s={0.8} t={t} seed={1} />
				<Peng x={130} y={1380} s={0.92} t={t} seed={2} />
				<Kid id="o1" x={590} y={1250} s={0.62} parka top="#b65a38" mood="smile" look={-1} lookY={0.5} armL={[58, 34]} armR={[10, 10]} seed={1} />
				<Peng x={900} y={1440} s={1.05} t={t} seed={3} flip />
				<Flakes t={t} />
				<Grade t={t} k={0.75} />
				<DayPlate text="ДЕНЬ 1 · МИНУС 32°" />
			</svg>
			<SoftSubs words={SUB1} t={t + 1.5} hot={{пингвины: '#e9b44c'}} />
		</AbsoluteFill>
	);
};

export const AntDuskRoom: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<RoomDusk t={t} />
				<Kid
					id="r1"
					x={560}
					y={2640}
					s={2.2}
					top="#56708e"
					mood="flat"
					look={0.4}
					lookY={1}
					tired={0.4}
					armL={[10, 8]}
					armR={[16, 118]}
					seed={2}
					hold={
						<g transform="rotate(-14) translate(-30 -60) scale(0.8)">
							<rect x={-90} y={-62} width={180} height={124} rx={12} fill="#26262c" stroke={OL} strokeWidth={LW} />
							<rect x={-78} y={-50} width={156} height={100} rx={5} fill="#8faabd" />
							<g transform={`rotate(${t * 300})`}>
								{Array.from({length: 8}).map((_, i) => (
									<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 22} cy={Math.sin((i / 8) * Math.PI * 2) * 22} r={5} fill="#2b3a4e" opacity={0.2 + i / 10} />
								))}
							</g>
						</g>
					}
				/>
				<Grade t={t} k={0.8} />
				<DayPlate text="ДЕНЬ 214 · 21:40" />
			</svg>
			<SoftSubs words={SUB2} t={t + 1.2} hot={{грузятся: '#e0573f'}} />
		</AbsoluteFill>
	);
};
