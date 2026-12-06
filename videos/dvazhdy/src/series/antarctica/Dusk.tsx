import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {hash} from '../../lib';
import {timeWords} from '../../subs/Karaoke';

/**
 * Muted cross-section cartoon style: warm dusty palette, thin brown outline,
 * one-side cel shading, round heads with big round eyes, slim bodies, light cones, grain.
 */
import {ANTON_HOME, ANTON_OUT, Kid, LW, OL, SH} from './KidRig';
export {Kid, LW, OL};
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

/** Top plate «ДЕНЬ 1 · 15:31»: 350×96, r16, dark brown 0.9, 2px gold border, condensed 55 #f7d296. */
export const DayPlate: React.FC<{text: string; y?: number}> = ({text, y = 220}) => {
	const w = Math.max(350, text.length * 25 + 60);
	return (
		<g transform={`translate(540 ${y})`}>
			<rect x={-w / 2} y={-48} width={w} height={96} rx={16} fill="rgba(22,15,12,0.9)" stroke="#b4946e" strokeOpacity={0.7} strokeWidth={2} />
			<text x={0} y={19} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={55} fill="#f7d296">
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

/** Subtitles: cumulative karaoke — said #fffbee, unsaid same at 0.38, key words coloured from the start. */
export const SoftSubs: React.FC<{words: {text: string; start: number; end: number}[]; t: number; y?: number; hot?: Record<string, string>; color?: string; strong?: boolean}> = ({
	words,
	strong,
	t,
	y = 1408,
	hot = {},
	color = '#fffbee',
}) => {
	if (!words.length || t < words[0].start - 0.25 || t > words[words.length - 1].end + 0.6) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 70,
				right: 70,
				top: y - 46,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: '0 16px',
				fontFamily: COND,
				fontWeight: 700,
				fontSize: 76,
				lineHeight: 1.12,
			}}
		>
			{words.map((w, i) => {
				const key = w.text.replace(/[^А-Яа-яЁёA-Za-z0-9]/g, '').toLowerCase();
				const said = t >= w.start;
				return (
					<span key={i} style={{color: hot[key] ?? color, opacity: said ? 1 : strong ? 0.62 : 0.38, textShadow: '0 2px 8px rgba(9,7,5,0.55)', ...(strong ? {WebkitTextStroke: '10px #1a0f08', paintOrder: 'stroke fill'} : {})}}>
						{w.text}
					</span>
				);
			})}
		</div>
	);
};

/** Dark warm grade: multiply tint + asymmetric vignette (top ×0.66, bottom ×0.34). No grain. */
export const Grade: React.FC<{t?: number; k?: number}> = ({k = 1}) => (
	<g>
		<defs>
			<radialGradient id="gv" cx="50%" cy="42%" r="60%" gradientTransform="translate(0.5 0.42) scale(1.5 1) translate(-0.5 -0.42)">
				<stop offset="40%" stopColor="rgb(10,6,4)" stopOpacity={0} />
				<stop offset="80%" stopColor="rgb(10,6,4)" stopOpacity={0.45 * k} />
				<stop offset="100%" stopColor="rgb(10,6,4)" stopOpacity={0.7 * k} />
			</radialGradient>
			<linearGradient id="gvb" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="rgb(10,6,4)" stopOpacity={0.25 * k} />
				<stop offset="0.3" stopColor="rgb(10,6,4)" stopOpacity={0} />
				<stop offset="0.7" stopColor="rgb(10,6,4)" stopOpacity={0} />
				<stop offset="1" stopColor="rgb(10,6,4)" stopOpacity={0.45 * k} />
			</linearGradient>
		</defs>
		<rect width={1080} height={1920} fill="#c98a52" opacity={0.16} style={{mixBlendMode: 'multiply'}} />
		<rect width={1080} height={1920} fill="url(#gv)" />
		<rect width={1080} height={1920} fill="url(#gvb)" />
	</g>
);

/** Cut flash #fff3e0: 0.40 → 0 over 4 frames after a location change. */
export const CutFlash: React.FC<{t: number; at: number}> = ({t, at}) => {
	const f = Math.floor((t - at) * 30);
	const o = [0.4, 0.3, 0.2, 0.1][f] ?? 0;
	return o > 0 ? <rect width={1080} height={1920} fill="#fff3e0" opacity={o} /> : null;
};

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
				<stop offset="0" stopColor="#2a1d17" />
				<stop offset="0.5" stopColor="#5a3a28" />
				<stop offset="1" stopColor="#985a32" />
			</linearGradient>
		</defs>
		<rect width={1080} height={900} fill="url(#sky)" />
		{Array.from({length: 26}).map((_, i) => (
			<circle key={i} cx={hash(i + 30) * 1080} cy={hash(i + 60) * 420} r={2 + hash(i) * 2} fill="#f2e6cc" opacity={0.35 + 0.3 * Math.sin(t * 2 + i)} />
		))}
		{/* ridges */}
		<path d="M -40 860 L 120 650 L 210 730 L 380 580 L 540 760 L 700 620 L 820 700 L 960 600 L 1120 700 L 1120 900 L -40 900 Z" fill="#3a281f" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<path d="M 120 650 L 150 690 L 132 686 L 112 712 Z M 380 580 L 414 626 L 392 620 L 368 656 Z M 700 620 L 730 660 L 712 656 L 690 684 Z M 960 600 L 994 644 L 972 640 L 950 670 Z" fill="#7c6656" />
		<path d="M -40 900 L 200 790 L 360 860 L 520 800 L 740 880 L 900 820 L 1120 880 L 1120 920 L -40 920 Z" fill="#2c1f19" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		{/* snow field */}
		<rect y={900} width={1080} height={1020} fill="#7d7160" />
		<path d="M 0 900 Q 270 880 540 896 T 1080 892 L 1080 960 L 0 960 Z" fill="#958771" />
		<rect y={1200} width={1080} height={720} fill="#6c604f" />
		<path d="M 0 1200 Q 300 1180 620 1210 T 1080 1196" fill="none" stroke={OL} strokeWidth={4} opacity={0.4} />
		{Array.from({length: 16}).map((_, i) => (
			<ellipse key={i} cx={hash(i + 3) * 1080} cy={960 + hash(i + 7) * 900} rx={30 + hash(i) * 40} ry={8} fill="#5c5243" opacity={0.6} />
		))}
		{/* station modules on stilts */}
		{[
			[40, 930, 300, 140, '#6e3022'],
			[380, 912, 320, 170, '#7a3626'],
			[760, 925, 260, 130, '#5c4a36'],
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
		<path d="M 934 672 L 986 672 L 1080 1400 L 360 1400 Z" fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.1 + 0.015 * Math.sin(t * 5)} />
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
		<rect width={1080} height={1920} fill="#8a7a5e" />
		{Array.from({length: 7}).map((_, i) => (
			<g key={i}>
				<rect x={i * 170 - 30} y={0} width={160} height={1500} fill="#958566" stroke="#6a5c46" strokeWidth={4} />
				<rect x={i * 170 + 90} y={0} width={40} height={1500} fill={SH} />
				{[80, 1440].map((yy) => [16, 144].map((xx) => <circle key={`${yy}${xx}`} cx={i * 170 - 30 + xx} cy={yy} r={5} fill="#6a5c46" />))}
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
		<rect y={1500} width={1080} height={420} fill="#4a4134" />
		<rect y={1500} width={1080} height={30} fill="#45403a" />
		{Array.from({length: 10}).map((_, i) => (
			<circle key={i} cx={50 + i * 110} cy={1515} r={6} fill="#2e2a24" />
		))}
		{/* lamp + cone */}
		<line x1={540} y1={236} x2={540} y2={300} stroke={OL} strokeWidth={6} />
		<path d="M 490 300 L 590 300 L 572 270 L 508 270 Z" fill="#2e2a28" stroke={OL} strokeWidth={4.5} />
		<path d="M 494 302 L 586 302 L 900 1520 L 180 1520 Z" fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.16 + 0.02 * Math.sin(t * 9)} />
		<Glow x={540} y={304} r={12} t={t} />
	</g>
);

const SUB1 = timeWords('Твои первые соседи — пингвины Адели.', 0, 2.6);
const SUB2 = timeWords('А мультики с материка не грузятся.', 0, 2.4);

export const AntDuskOutside: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<StationDusk t={t} />
				<Peng x={250} y={1300} s={0.8} t={t} seed={1} />
				<Peng x={130} y={1380} s={0.92} t={t} seed={2} />
				<Kid id="o1" x={600} y={1260} s={0.86} outfit={ANTON_OUT} mouth="smile" look={-0.8} lookY={0.4} armL={[60, 40]} seed={1} turn={-0.4} />
				<Peng x={900} y={1440} s={1.05} t={t} seed={3} flip />
				<Flakes t={t} />
				<Grade />
				<DayPlate text="ДЕНЬ 1 · МИНУС 32°" />
			</svg>
			<SoftSubs words={SUB1} t={t + 1.5} hot={{пингвины: '#fbd75e'}} />
		</AbsoluteFill>
	);
};

export const AntDuskRoom: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<RoomDusk t={t} />
				<Kid id="r1" x={560} y={2130} s={1.75} outfit={ANTON_HOME} look={0.4} lookY={1} lid={0.45} mouth="X" armR={[18, 120]} seed={2} hold={<Tablet t={t} />} />
				<Grade />
				<DayPlate text="ДЕНЬ 214 · 21:40" />
			</svg>
			<SoftSubs words={SUB2} t={t + 1.2} hot={{грузятся: '#fa625b'}} />
		</AbsoluteFill>
	);
};

export const Tablet: React.FC<{t: number}> = ({t}) => (
	<g transform="rotate(-14) translate(-30 -40) scale(0.8)">
		<rect x={-90} y={-62} width={180} height={124} rx={12} fill="#26262c" stroke={OL} strokeWidth={8} />
		<rect x={-76} y={-48} width={152} height={96} rx={5} fill="#8faabd" />
		<g transform={`rotate(${t * 300})`}>
			{Array.from({length: 8}).map((_, i) => (
				<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 22} cy={Math.sin((i / 8) * Math.PI * 2) * 22} r={5} fill="#2b3a4e" opacity={0.2 + i / 10} />
			))}
		</g>
	</g>
);
