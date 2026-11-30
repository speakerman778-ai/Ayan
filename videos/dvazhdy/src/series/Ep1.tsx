import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ShotCtx, hash, clamp, easeOut, easeInOut} from '../lib';
import {C, OL, OW, Thought} from '../cartoon/parts';
import type {Face} from '../cartoon/parts';
import {Hero} from './Experiment';
import {KaraokeLine} from '../subs/Karaoke';
import type {Word} from '../subs/Karaoke';
import wordsRaw from '../../public/experiment30/words.json';

/*
 * «30 дней с нейросетями» — серия 1.
 * All times below are seconds of the voice track (words.json, ElevenLabs alignment).
 */

export const EP1_DURATION = 67.4;
const NAVY = '#1d2b4f';
const APP_BG = '#15203d';
const CARD = '#26365f';
const MUTED = '#9fb3d9';
const RED_TXT = '#ff7a6b';
const GREEN_TXT = '#7dd87a';
const INK = '#fffaf0';

const sw = (t: number, a: number, d = 0.3) => easeOut(clamp((t - a) / d));
const between = (t: number, a: number, b: number) => t >= a && t < b;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------ story state (single source of truth for all numbers)
const S = {
	toast1: 0.32, // "потратил"
	toast2: 0.95, // "сорок долларов"
	day1Circle: 4.88, // "тридцать"
	row1: 8.0, // "Двадцать долларов за ChatGPT"
	row2: 10.0, // "ещё двадцать за Claude"
	minus: 13.2, // "минус"
	publish: 29.2, // "выходит"
	v120: 30.64,
	v300: 32.32,
	v600: 33.28,
	video2: 41.6,
	video3: 42.56,
	zero: 52.88, // "ноль"
	left29: 54.56, // "двадцать девять"
};
const spentAt = (t: number) => (t < 1.9 ? 0 : t < 2.5 ? Math.round(lerp(0, 40, (t - 1.9) / 0.6)) : 40);
const videosAt = (t: number) => (t < S.publish ? 0 : t < S.video2 ? 1 : t < S.video3 ? 2 : 3);
const countTo = (t: number, a: number, from: number, to: number, d = 0.45) => (t < a ? from : Math.round(lerp(from, to, easeOut(clamp((t - a) / d)))));
const viewsAt = (t: number) => (t < S.v300 ? countTo(t, S.v120, 0, 120) : t < S.v600 ? countTo(t, S.v300, 120, 300) : countTo(t, S.v600, 300, 600));

// ------------------------------------------------------------------ hero acting
type Act = {face: Face; look: number; tilt: number; typing: boolean; stoop: number; armsUp?: number};
const act = (t: number): Act => {
	const read = -0.55 + 0.22 * ((t * 1.4) % 1); // pupils sweep along a line of text
	const nod = Math.sin(t * 2.1) * 2;
	if (t < 0.95) return {face: 'neutral', look: read, tilt: nod, typing: false, stoop: 0};
	if (t < 3.2) return {face: 'shock', look: -0.4, tilt: -4, typing: false, stoop: -0.05};
	if (t < 5.6) return {face: 'think', look: 0.7, tilt: 6, typing: false, stoop: 0};
	if (t < 7.9) return {face: 'determined', look: -0.3, tilt: 0, typing: false, stoop: 0};
	if (t < S.minus) return {face: 'neutral', look: read, tilt: nod, typing: false, stoop: 0};
	if (t < 14.8) return {face: 'sad', look: -0.5, tilt: -7, typing: false, stoop: 0.12};
	if (t < 17.0) return {face: 'determined', look: 0, tilt: 0, typing: false, stoop: -0.06, armsUp: sw(t, 15.0, 0.4)};
	if (t < 22.85) return {face: 'smile', look: 0.6, tilt: 5 + nod, typing: false, stoop: 0};
	if (t < 27.3) return {face: 'determined', look: read, tilt: nod * 0.5, typing: true, stoop: 0.04};
	if (t < S.publish) return {face: 'think', look: -0.5, tilt: 0, typing: false, stoop: 0.04};
	if (t < 30.6) return {face: 'laugh', look: 0, tilt: Math.sin(t * 9) * 4, typing: false, stoop: -0.06, armsUp: sw(t, S.publish, 0.3)};
	if (t < 32.3) return {face: 'shock', look: -0.5, tilt: 0, typing: false, stoop: 0};
	if (t < 34.5) return {face: 'smile', look: -0.5, tilt: 3, typing: false, stoop: 0};
	if (t < 37.0) return {face: 'sad', look: -0.3, tilt: -8, typing: false, stoop: 0.16};
	if (t < 37.5) return {face: 'think', look: 0.2, tilt: -3, typing: false, stoop: 0.08};
	if (t < 40.1) return {face: 'determined', look: 0, tilt: 0, typing: false, stoop: -0.05, armsUp: sw(t, 38.7, 0.35) * (1 - sw(t, 39.7, 0.3))};
	if (t < 48.5) return {face: t > 43.2 && t < 45.0 ? 'smile' : 'determined', look: read, tilt: nod * 0.5, typing: true, stoop: 0.04};
	if (t < S.zero) return {face: 'think', look: -0.5, tilt: -2, typing: false, stoop: 0};
	if (t < 53.6) return {face: 'sad', look: -0.5, tilt: -6, typing: false, stoop: 0.12};
	if (t < 56.0) return {face: 'determined', look: 0.8, tilt: 4, typing: false, stoop: 0};
	if (t < 58.6) return {face: 'smile', look: 0, tilt: Math.sin(t * 4) * 3, typing: false, stoop: -0.04};
	if (t < 64.2) return {face: 'think', look: read, tilt: nod * 0.4, typing: t < 61.5, stoop: 0.03};
	return {face: 'smile', look: 0, tilt: 3, typing: false, stoop: 0};
};

const HeroActing: React.FC<{t: number}> = ({t}) => {
	const a = act(t);
	const tl = a.typing ? Math.sin(t * 23) * 7 : 0;
	const tr = a.typing ? Math.sin(t * 19 + 1.3) * 7 : 0;
	const up = a.armsUp ?? 0;
	const armL: [number, number] = [lerp(28, 70, up) + tl * 0.4, lerp(-64, -120, up) + tl];
	const armR: [number, number] = [lerp(24, 70, up) + tr * 0.4, lerp(-78, -120, up) + tr];
	return (
		<g transform={`rotate(${a.stoop * 10} 560 1440)`}>
			<Hero x={560} y={1640} s={1} face={a.face} look={a.look} headTilt={a.tilt} armL={armL} armR={armR} />
		</g>
	);
};

// ------------------------------------------------------------------ room (the one fixed set)
const City: React.FC<{t: number; moon: number}> = ({t, moon}) => (
	<g>
		<rect x={70} y={250} width={420} height={520} fill={NAVY} />
		{Array.from({length: 18}).map((_, i) => (
			<circle key={i} cx={80 + hash(i) * 400} cy={270 + hash(i + 5) * 200} r={2.5 + hash(i + 2) * 2} fill="#fff6c8" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i))} />
		))}
		<g transform={`translate(${-moon * 220} ${moon * 60})`}>
			<circle cx={400} cy={330} r={42} fill="#fff1c0" stroke={OL} strokeWidth={5} />
			<circle cx={386} cy={320} r={10} fill="#f3d98a" />
		</g>
		{[
			[70, 560, 90],
			[160, 500, 70],
			[230, 590, 110],
			[340, 470, 80],
			[420, 540, 80],
		].map(([bx, by, bw], i) => (
			<g key={i}>
				<rect x={bx} y={by} width={bw} height={770 - by} fill="#2e3c63" stroke={OL} strokeWidth={4} />
				{Array.from({length: 10}).map((__, k) => {
					const wx = bx + 14 + (k % 3) * 22;
					const wy = by + 18 + Math.floor(k / 3) * 34;
					const on = hash(i * 10 + k + Math.floor(moon * 6)) > 0.45;
					return wy < 760 && wx < bx + bw - 12 ? <rect key={k} x={wx} y={wy} width={12} height={18} fill={on ? '#ffd36a' : '#3e4f7d'} /> : null;
				})}
			</g>
		))}
	</g>
);

const Clock: React.FC<{x: number; y: number; hours: number}> = ({x, y, hours}) => {
	const mA = (hours % 1) * 360;
	const hA = ((hours % 12) / 12) * 360;
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle r={58} fill={C.paper} stroke={OL} strokeWidth={OW} />
			<circle r={46} fill="none" stroke={C.red} strokeWidth={5} />
			{Array.from({length: 12}).map((_, i) => (
				<line key={i} x1={0} y1={-38} x2={0} y2={-32} stroke={OL} strokeWidth={4} transform={`rotate(${i * 30})`} />
			))}
			<line x1={0} y1={0} x2={0} y2={-22} stroke={OL} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hA})`} />
			<line x1={0} y1={0} x2={0} y2={-34} stroke={OL} strokeWidth={5} strokeLinecap="round" transform={`rotate(${mA})`} />
			<circle r={6} fill={C.red} stroke={OL} strokeWidth={3} />
		</g>
	);
};

const Calendar: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
	const circle = clamp((t - S.day1Circle) / 0.45);
	const wave = (i: number) => clamp((t - S.left29 - i * 0.045) / 0.2);
	const left = t > S.left29 + 0.2;
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect x={-4} y={-30} width={8} height={30} fill={OL} />
			<rect x={-130} y={0} width={260} height={300} rx={12} fill={C.paper} stroke={OL} strokeWidth={OW} />
			<rect x={-130} y={0} width={260} height={62} rx={12} fill={C.red} stroke={OL} strokeWidth={OW} />
			<text x={0} y={left ? 42 : 44} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={left ? 29 : 34} fill="#fff">
				{left ? '29 DAYS LEFT' : '30 DAYS'}
			</text>
			{Array.from({length: 30}).map((_, i) => {
				const cx = -100 + (i % 6) * 40;
				const cy = 92 + Math.floor(i / 6) * 42;
				const w = i > 0 ? wave(i) : 0;
				return (
					<g key={i}>
						{w > 0 && <rect x={cx - 17} y={cy - 17} width={34} height={34} rx={8} fill={C.ochre} opacity={0.55 * w} />}
						<text x={cx} y={cy + 8} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={20} fill={OL} opacity={0.85}>
							{i + 1}
						</text>
					</g>
				);
			})}
			{circle > 0 && (
				<circle cx={-100} cy={92} r={18} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray={`${circle * 114} 200`} transform="rotate(-90 -100 92)" />
			)}
		</g>
	);
};

const IDEAS = ['💡', '🎬', '📈', '🤖', '✂️', '🔥'];
const Corkboard: React.FC<{t: number}> = ({t}) => {
	const n = t < 43.6 ? 1 : 1 + Math.min(5, Math.floor((t - 43.6) / 0.42) + 1);
	const cols = ['#f2c230', '#9fd0e8', '#f2a6a6', '#b7e0a0', '#f2c230', '#9fd0e8'];
	return (
		<g>
			<rect x={70} y={826} width={300} height={168} rx={10} fill="#c89b62" stroke={OL} strokeWidth={OW} />
			{Array.from({length: n}).map((_, i) => {
				const px = 92 + (i % 3) * 92;
				const py = 842 + Math.floor(i / 3) * 74;
				const k = i === 0 ? 1 : sw(t, 43.6 + (i - 1) * 0.42, 0.25);
				const rot = (hash(i + 3) - 0.5) * 14;
				return (
					<g key={i} transform={`translate(${px + 34} ${py + 30}) rotate(${rot}) scale(${0.4 + 0.6 * k})`} opacity={k}>
						<rect x={-34} y={-30} width={68} height={62} fill={cols[i]} stroke={OL} strokeWidth={4} />
						<circle cx={0} cy={-26} r={6} fill={C.red} stroke={OL} strokeWidth={3} />
						<text x={0} y={18} textAnchor="middle" fontSize={32}>
							{IDEAS[i]}
						</text>
					</g>
				);
			})}
		</g>
	);
};

const Shelf: React.FC<{t: number}> = ({t}) => {
	const books = ['#5b8f6a', C.ochre, '#3f6fb0', C.red, '#8c6bb0', '#5b8f6a', C.ochre];
	return (
		<g>
			{[560, 780].map((sy, r) => (
				<g key={r}>
					<rect x={700} y={sy} width={340} height={24} fill={C.wood} stroke={OL} strokeWidth={OW} />
					<path d={`M 730 ${sy + 24} l 0 30 l 30 -30 Z M 1010 ${sy + 24} l 0 30 l -30 -30 Z`} fill={C.woodDark} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				</g>
			))}
			{books.map((col, i) => {
				const h = 110 + hash(i + 2) * 40;
				const lean = i === 6 ? 14 : 0;
				return <rect key={i} x={720 + i * 34} y={560 - h} width={30} height={h} rx={4} fill={col} stroke={OL} strokeWidth={5} transform={`rotate(${lean} ${735 + i * 34} 560)`} />;
			})}
			<g transform="translate(985 560)">
				{[-40, -10, 20, 45].map((a, i) => (
					<path key={i} d={`M 0 -50 q ${a} -40 ${a * 1.4} -${90 + i * 8}`} fill="none" stroke="#4e8a46" strokeWidth={14} strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.4 + i) * 2} 0 -50)`} />
				))}
				<path d="M -34 0 L -40 -54 L 40 -54 L 34 0 Z" fill={C.red} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			</g>
			<rect x={715} y={700} width={110} height={80} rx={8} fill="#cbb48a" stroke={OL} strokeWidth={6} />
			<g transform="translate(900 780)">
				<ellipse cx={0} cy={-40} rx={56} ry={40} fill="#f2a6a6" stroke={OL} strokeWidth={6} />
				<rect x={-12} y={-84} width={24} height={8} rx={3} fill={OL} />
				<circle cx={30} cy={-50} r={5} fill={OL} />
				<ellipse cx={54} cy={-36} rx={10} ry={12} fill="#f28a9a" stroke={OL} strokeWidth={5} />
				<path d="M -30 -4 v 6 M 20 -4 v 6" stroke={OL} strokeWidth={10} strokeLinecap="round" />
			</g>
			<g transform="translate(1000 780)">
				<path d="M -20 -70 h 40 q 0 40 -20 46 q -20 -6 -20 -46 Z" fill={C.ochre} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				<rect x={-16} y={-22} width={32} height={22} rx={4} fill={C.woodDark} stroke={OL} strokeWidth={5} />
			</g>
		</g>
	);
};

const clockHours = (t: number) => 23.2 + t / 3600 * 60 + (t > 25.9 ? Math.min(1, (t - 25.9) / 1.4) * 4 : 0);

const Room: React.FC<{t: number}> = ({t}) => {
	const moon = t > 25.9 ? Math.min(1, (t - 25.9) / 1.4) : 0;
	return (
		<g>
			<rect width={1080} height={1920} fill="#ead8b4" />
			{Array.from({length: 12}).map((_, i) => (
				<rect key={i} x={i * 100 + 30} y={0} width={40} height={1360} fill="#e2cda4" />
			))}
			<rect x={0} y={0} width={1080} height={60} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			<City t={t} moon={moon} />
			<rect x={70} y={250} width={420} height={520} fill="none" stroke={C.wood} strokeWidth={26} />
			<rect x={57} y={237} width={446} height={546} fill="none" stroke={OL} strokeWidth={OW} />
			<rect x={83} y={263} width={394} height={494} fill="none" stroke={OL} strokeWidth={5} />
			<path d="M 280 263 V 757 M 83 500 H 477" stroke={C.wood} strokeWidth={16} />
			<rect x={40} y={772} width={480} height={30} rx={8} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<path d={`M 470 220 Q 540 ${500 + Math.sin(t * 0.9) * 6} 500 820 L 560 820 Q 600 500 540 220 Z`} fill={C.ochre} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={30} y={206} width={560} height={22} rx={10} fill={C.woodDark} stroke={OL} strokeWidth={6} />
			<Clock x={870} y={300} hours={clockHours(t)} />
			<Shelf t={t} />
			<Calendar x={880} y={846} t={t} />
			<Corkboard t={t} />
			<rect x={600} y={880} width={90} height={90} fill="#f2c230" stroke={OL} strokeWidth={5} transform="rotate(-6 645 925)" />
			<path d="M 618 912 h 52 M 618 932 h 40" stroke={OL} strokeWidth={5} strokeLinecap="round" opacity={0.5} transform="rotate(-6 645 925)" />
		</g>
	);
};

const Chair: React.FC = () => (
	<g>
		<rect x={370} y={1000} width={380} height={420} rx={70} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
		<rect x={410} y={1040} width={300} height={340} rx={50} fill="#4a5070" />
	</g>
);

const Desk: React.FC<{t: number}> = ({t}) => {
	const coffee = t < 25.9 ? 1 : t < 27.3 ? 1 - (t - 25.9) / 1.4 : 0; // mug goes cold during the time-lapse
	return (
		<g>
			<rect x={-20} y={1360} width={1120} height={60} rx={12} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<rect x={0} y={1420} width={1080} height={500} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			<rect x={60} y={1470} width={420} height={150} rx={12} fill="#8a5630" stroke={OL} strokeWidth={6} />
			<rect x={600} y={1470} width={420} height={150} rx={12} fill="#8a5630" stroke={OL} strokeWidth={6} />
			<rect x={230} y={1530} width={80} height={18} rx={9} fill={C.ochre} stroke={OL} strokeWidth={5} />
			<rect x={770} y={1530} width={80} height={18} rx={9} fill={C.ochre} stroke={OL} strokeWidth={5} />
			<g transform="translate(1010 1362) scale(0.85)">
				<path d="M -120 -150 L 40 -150 L 120 20 L -240 20 Z" fill="#ffd36a" opacity={0.16 + 0.02 * Math.sin(t * 7)} />
				<ellipse cx={0} cy={-6} rx={60} ry={14} fill="#3a3f55" stroke={OL} strokeWidth={6} />
				<path d="M 0 -10 L -30 -150 L -110 -190" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
				<path d="M 0 -10 L -30 -150 L -110 -190" fill="none" stroke="#3a3f55" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
				<path d="M -150 -230 L -60 -200 L -100 -140 Q -150 -150 -170 -180 Z" fill={C.ochre} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			</g>
			<g transform="translate(160 1362)">
				<rect x={-38} y={-80} width={76} height={80} rx={10} fill="#fff" stroke={OL} strokeWidth={6} />
				<path d="M 38 -62 Q 66 -54 38 -22" fill="none" stroke={OL} strokeWidth={7} />
				<rect x={-38} y={-54} width={76} height={14} fill={C.red} />
				{[0, 1].map((i) => {
					const p = (t * 0.7 + i * 0.5) % 1;
					return <path key={i} d={`M ${-10 + i * 18} ${-92 - p * 70} q 12 -16 0 -32`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={(1 - p) * coffee} />;
				})}
			</g>
			<rect x={400} y={1336} width={300} height={36} rx={8} fill="#e9e4da" stroke={OL} strokeWidth={6} />
			{Array.from({length: 9}).map((_, i) => {
				const hit = act(t).typing && hash(i + Math.floor(t * 12)) > 0.7;
				return <rect key={i} x={414 + i * 31} y={hit ? 1347 : 1344} width={24} height={10} rx={3} fill={hit ? '#a8a29a' : '#c9c4bd'} />;
			})}
			<ellipse cx={770} cy={1354} rx={28} ry={16} fill="#e9e4da" stroke={OL} strokeWidth={6} />
		</g>
	);
};

const MonitorBack: React.FC = () => (
	<g transform="translate(110 1352) scale(0.72)">
		<rect x={-50} y={0} width={100} height={170} fill="#2f3346" stroke={OL} strokeWidth={OW} />
		<rect x={-130} y={160} width={260} height={30} rx={10} fill="#2f3346" stroke={OL} strokeWidth={OW} />
		<rect x={-330} y={-330} width={660} height={360} rx={26} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
		<rect x={-110} y={-200} width={220} height={130} rx={18} fill="#2f3346" stroke={OL} strokeWidth={5} />
		{[0, 1, 2, 3].map((i) => (
			<line key={i} x1={-80} y1={-180 + i * 26} x2={80} y2={-180 + i * 26} stroke={OL} strokeWidth={4} opacity={0.6} />
		))}
	</g>
);

const Confetti: React.FC<{t: number; at: number; cx: number; cy: number; spread?: number; n?: number}> = ({t, at, cx, cy, spread = 420, n = 40}) => {
	const k = t - at;
	if (k < 0 || k > 2.2) return null;
	const cols = [C.red, C.ochre, '#9fd0e8', '#7dbb6a', '#f2a6a6'];
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const a = hash(i) * Math.PI * 2;
				const v = spread * (0.5 + hash(i + 9));
				const x = cx + Math.cos(a) * v * Math.min(k, 0.6) * 1.6;
				const y = cy + Math.sin(a) * v * Math.min(k, 0.6) * 1.2 + k * k * 260;
				return <rect key={i} x={x} y={y} width={18} height={10} rx={3} fill={cols[i % 5]} stroke={OL} strokeWidth={2.5} transform={`rotate(${k * 400 + i * 37} ${x} ${y})`} opacity={1 - clamp((k - 1.6) / 0.6)} />;
			})}
		</g>
	);
};

// thought bubble icons for "создавать видео, выкладывать, просмотры, реклама"
const Icon: React.FC<{kind: 'video' | 'upload' | 'eye' | 'coin'; x: number; y: number; k: number}> = ({kind, x, y, k}) => (
	<g transform={`translate(${x} ${y}) scale(${k})`} opacity={clamp(k * 2)}>
		<circle r={54} fill={kind === 'coin' ? C.ochre : kind === 'eye' ? '#9fd0e8' : kind === 'upload' ? '#b7e0a0' : '#f2a6a6'} stroke={OL} strokeWidth={6} />
		{kind === 'video' && <path d="M -16 -22 L 24 0 L -16 22 Z" fill={OL} />}
		{kind === 'upload' && <path d="M 0 -28 L 22 -4 L 8 -4 L 8 24 L -8 24 L -8 -4 L -22 -4 Z" fill={OL} />}
		{kind === 'eye' && (
			<g>
				<path d="M -34 0 Q 0 -30 34 0 Q 0 30 -34 0 Z" fill="#fff" stroke={OL} strokeWidth={5} />
				<circle r={12} fill={OL} />
			</g>
		)}
		{kind === 'coin' && (
			<text y={20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill={OL}>
				$
			</text>
		)}
	</g>
);

const RoomWorld: React.FC<{t: number}> = ({t}) => (
	<g>
		<Room t={t} />
		<Chair />
		<HeroActing t={t} />
		<Desk t={t} />
		<MonitorBack />
		{/* imagination: the plan */}
		{between(t, 17.0, 22.85) && (
			<Thought x={760} y={760} r={150} from={17.05} to={22.7} tailTo={[640, 930]}>
				<Icon kind="video" x={-110} y={-40} k={pop(t, 17.36)} />
				<Icon kind="upload" x={10} y={-40} k={pop(t, 18.5)} />
				<Icon kind="eye" x={-50} y={70} k={pop(t, 21.2)} />
				<Icon kind="coin" x={70} y={70} k={pop(t, 21.92)} />
			</Thought>
		)}
		<Confetti t={t} at={S.publish + 0.5} cx={560} cy={900} />
	</g>
);

const pop = (t: number, at: number, d = 0.35) => {
	const x = clamp((t - at) / d);
	if (x <= 0) return 0;
	const c1 = 1.70158;
	return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// ------------------------------------------------------------------ the challenge app on the monitor (app space: 820 x 1200)
const Card: React.FC<{x: number; y: number; w: number; h: number; fill?: string; children?: React.ReactNode; glow?: number}> = ({x, y, w, h, fill = CARD, children, glow = 0}) => (
	<g transform={`translate(${x} ${y})`}>
		{glow > 0 && <rect x={-10} y={-10} width={w + 20} height={h + 20} rx={36} fill="none" stroke={C.ochre} strokeWidth={8} opacity={glow} />}
		<rect width={w} height={h} rx={28} fill={fill} stroke={OL} strokeWidth={6} />
		{children}
	</g>
);

const Label: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; color?: string; weight?: number; letterSpacing?: number}> = ({
	x,
	y,
	children,
	size = 30,
	anchor = 'start',
	color = MUTED,
	weight = 700,
	letterSpacing = 0,
}) => (
	<text x={x} y={y} textAnchor={anchor} fontFamily="Inter" fontWeight={weight} fontSize={size} fill={color} letterSpacing={letterSpacing}>
		{children}
	</text>
);

const Row: React.FC<{y: number; icon: string; iconBg: string; name: string; k: number}> = ({y, icon, iconBg, name, k}) => (
	<g transform={`translate(${(1 - k) * 80} ${y})`} opacity={clamp(k * 1.5)}>
		<circle cx={70} cy={0} r={34} fill={iconBg} stroke={OL} strokeWidth={5} />
		<Label x={70} y={13} size={36} anchor="middle" color="#fff" weight={900}>
			{icon}
		</Label>
		<Label x={124} y={13} size={40} color={INK} weight={800}>
			{name}
		</Label>
		<Label x={736} y={13} size={44} anchor="end" color={RED_TXT} weight={900}>
			−$20
		</Label>
	</g>
);

const Tracker: React.FC<{t: number}> = ({t}) => {
	const spent = spentAt(t);
	const earned = 0;
	const bal = earned - spent;
	const vids = videosAt(t);
	const views = viewsAt(t);
	const bump = (at: number) => (t > at && t < at + 0.4 ? 1 + 0.12 * Math.sin(((t - at) / 0.4) * Math.PI) : 1);
	const zeroPulse = t > S.zero ? 1 + 0.08 * Math.sin(clamp((t - S.zero) / 0.5) * Math.PI) : 1;
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={40} y={80} letterSpacing={4}>
				AI CHALLENGE
			</Label>
			<text x={40} y={170} fontFamily="Inter" fontWeight={900} fontSize={96} fill={INK}>
				Day 1<tspan fill="#6f82a8" fontWeight={700}> / 30</tspan>
			</text>
			{Array.from({length: 30}).map((_, i) => (
				<rect key={i} x={40 + i * 25} y={210} width={19} height={36} rx={5} fill={i < 1 ? C.ochre : '#2b3b66'} stroke={i < 1 ? OL : 'none'} strokeWidth={3} />
			))}
			<Card x={40} y={290} w={360} h={200}>
				<Label x={30} y={60}>Spent</Label>
				<g transform={`translate(30 160) scale(${bump(1.9)})`}>
					<Label x={0} y={0} size={92} color={RED_TXT} weight={900}>
						${spent}
					</Label>
				</g>
			</Card>
			<Card x={420} y={290} w={360} h={200} glow={t > S.zero ? sw(t, S.zero, 0.2) : 0}>
				<Label x={30} y={60}>Earned</Label>
				<g transform={`translate(30 160) scale(${zeroPulse})`}>
					<Label x={0} y={0} size={92} color={GREEN_TXT} weight={900}>
						${earned}
					</Label>
				</g>
			</Card>
			<Label x={40} y={570}>Subscriptions</Label>
			<Card x={20} y={600} w={780} h={250}>
				<Row y={70} icon="G" iconBg="#3c9a7a" name="ChatGPT Pro" k={t < 7.9 ? 1 : sw(t, S.row1, 0.35)} />
				<line x1={30} y1={125} x2={750} y2={125} stroke="#3a4b78" strokeWidth={3} />
				<Row y={185} icon="C" iconBg="#d9774a" name="Claude Pro" k={t < 7.9 ? 1 : sw(t, S.row2, 0.35)} />
			</Card>
			<Card x={20} y={880} w={780} h={140} fill="#2a2240" glow={between(t, S.minus, S.minus + 1.2) ? 1 - clamp((t - S.minus - 0.6) / 0.6) : 0}>
				<Label x={50} y={86} size={40} color={INK} weight={800}>
					Balance
				</Label>
				<g transform={`translate(750 90) scale(${bump(S.minus)})`}>
					<Label x={0} y={0} size={64} anchor="end" color={RED_TXT} weight={900}>
						{bal < 0 ? '−' : ''}${Math.abs(bal)}
					</Label>
				</g>
			</Card>
			{[
				['Videos', String(vids), Math.max(bump(S.publish), bump(S.video2), bump(S.video3))],
				['Views', String(views), 1],
			].map(([label, v, sc], i) => (
				<Card key={label as string} x={20 + i * 400} y={1046} w={380} h={130}>
					<Label x={190} y={50} size={28} anchor="middle">
						{label}
					</Label>
					<g transform={`translate(190 112) scale(${sc})`}>
						<Label x={0} y={0} size={58} anchor="middle" color={INK} weight={900}>
							{v}
						</Label>
					</g>
				</Card>
			))}
		</g>
	);
};

const Thumb: React.FC<{x: number; y: number; w: number; h: number; n: number}> = ({x, y, w, h, n}) => {
	const bg = ['#3f6fb0', '#5b8f6a', '#8c6bb0', '#d9774a'][n % 4];
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect width={w} height={h} rx={16} fill={bg} stroke={OL} strokeWidth={5} />
			<circle cx={w * 0.3} cy={h * 0.45} r={Math.min(w, h) * 0.16} fill={C.skin} stroke={OL} strokeWidth={4} />
			<rect x={w * 0.5} y={h * 0.28} width={w * 0.38} height={h * 0.3} rx={8} fill={C.ochre} stroke={OL} strokeWidth={4} />
			<text x={w * 0.69} y={h * 0.5} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={h * 0.17} fill={OL}>
				$
			</text>
			<rect x={0} y={h - 6} width={w} height={6} fill={C.red} />
		</g>
	);
};

const Script: React.FC<{t: number}> = ({t}) => {
	const lines = [520, 610, 430, 660, 560, 380, 600];
	const p = (t - 22.88) / 0.95;
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={40} y={80} letterSpacing={4}>
				STEP 1 · SCRIPT
			</Label>
			<Label x={40} y={160} size={64} color={INK} weight={900}>
				Video #1
			</Label>
			<Card x={30} y={210} w={760} h={760} fill="#f7ecd6">
				{lines.map((w, i) => {
					const k = clamp(p * lines.length - i);
					return k > 0 ? <rect key={i} x={40} y={50 + i * 92} width={w * k} height={34} rx={10} fill={i === 0 ? C.red : '#c9b99a'} /> : null;
				})}
				<rect x={40 + 8} y={50 + Math.min(6, Math.floor(clamp(p) * 7)) * 92} width={6} height={40} fill={OL} opacity={Math.floor(t * 4) % 2} transform={`translate(${lines[Math.min(6, Math.floor(clamp(p) * 7))] * (clamp(p * 7) % 1)} -3)`} />
			</Card>
			<Card x={30} y={1010} w={760} h={120} fill={C.ochre}>
				<Label x={380} y={78} size={44} anchor="middle" color={OL} weight={900}>
					✦ Writing with AI…
				</Label>
			</Card>
		</g>
	);
};

const Gen: React.FC<{t: number}> = ({t}) => {
	const p = clamp((t - 23.84) / 0.95);
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={40} y={80} letterSpacing={4}>
				STEP 2 · GENERATION
			</Label>
			<Label x={40} y={160} size={64} color={INK} weight={900}>
				{Math.round(p * 100)}%
			</Label>
			<rect x={40} y={200} width={740} height={40} rx={20} fill="#2b3b66" stroke={OL} strokeWidth={5} />
			<rect x={40} y={200} width={Math.max(40, 740 * p)} height={40} rx={20} fill={C.ochre} stroke={OL} strokeWidth={5} />
			{[0, 1, 2, 3].map((i) => {
				const k = pop(t, 23.9 + i * 0.22, 0.3);
				return (
					<g key={i} transform={`translate(${40 + (i % 2) * 380 + 170} ${300 + Math.floor(i / 2) * 420 + 190}) scale(${k})`} opacity={clamp(k * 2)}>
						<Thumb x={-170} y={-190} w={340} h={380} n={i} />
					</g>
				);
			})}
		</g>
	);
};

const Edit: React.FC<{t: number; t0: number; dur: number}> = ({t, t0, dur}) => {
	const p = clamp((t - t0) / dur);
	const clips = [
		[0, 180, C.red],
		[190, 140, '#3f6fb0'],
		[340, 220, '#5b8f6a'],
		[570, 150, C.ochre],
	] as const;
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={40} y={80} letterSpacing={4}>
				STEP 3 · EDITING
			</Label>
			<Thumb x={110} y={120} w={600} h={600} n={Math.floor(p * 3.99)} />
			{[0, 1, 2].map((r) => (
				<g key={r}>
					<rect x={40} y={790 + r * 110} width={740} height={86} rx={14} fill="#22305a" stroke={OL} strokeWidth={4} />
					{clips.map(([cx, cw, col], i) =>
						(r + i) % 3 !== 2 ? <rect key={i} x={50 + cx} y={800 + r * 110} width={cw - (r * 20) % 60} height={66} rx={10} fill={col} stroke={OL} strokeWidth={4} opacity={0.9} /> : null,
					)}
				</g>
			))}
			<rect x={50 + p * 710} y={770} width={8} height={360} rx={4} fill="#fff" stroke={OL} strokeWidth={3} />
		</g>
	);
};

const Publish: React.FC<{t: number}> = ({t}) => {
	const done = t > S.publish;
	const cur = easeInOut(clamp((t - 27.4) / 1.5));
	const cx = lerp(700, 410, cur);
	const cy = lerp(1150, 1010, cur);
	const press = between(t, S.publish - 0.1, S.publish + 0.12) ? 0.94 : 1;
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={40} y={80} letterSpacing={4}>
				NEW POST
			</Label>
			<Thumb x={160} y={120} w={500} h={640} n={0} />
			<Label x={410} y={830} size={48} anchor="middle" color={INK} weight={900}>
				Video #1
			</Label>
			<g transform={`translate(410 1010) scale(${press})`}>
				<rect x={-300} y={-80} width={600} height={160} rx={40} fill={done ? '#5f9e55' : C.red} stroke={OL} strokeWidth={7} />
				<Label x={0} y={22} size={64} anchor="middle" color="#fff" weight={900}>
					{done ? 'Published ✓' : 'Publish'}
				</Label>
			</g>
			{!done || t < S.publish + 0.6 ? (
				<path d={`M ${cx} ${cy} l 0 64 l 16 -16 l 14 30 l 12 -6 l -14 -28 l 22 -2 Z`} fill="#fff" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			) : null}
			<Confetti t={t} at={S.publish} cx={410} cy={900} spread={380} n={46} />
		</g>
	);
};

const Stats: React.FC<{t: number}> = ({t}) => {
	const views = viewsAt(t);
	const pts = [0, 0.05, 0.12, 0.2, 0.24, 0.3, 0.36, 0.42, 0.46, 0.5].map((v, i) => [60 + i * 78, 1100 - v * 520 * clamp(views / 600 + 0.15)]);
	const shown = Math.max(2, Math.ceil(clamp((t - 30.6) / 3.6) * pts.length));
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={40} y={80} letterSpacing={4}>
				VIDEO #1 · STATS
			</Label>
			<Thumb x={40} y={120} w={220} h={260} n={0} />
			<Label x={300} y={190} size={34}>
				Views
			</Label>
			<g transform={`translate(300 330) scale(${1 + 0.1 * Math.max(0, ...[S.v120, S.v300, S.v600].map((a) => (t > a && t < a + 0.35 ? Math.sin(((t - a) / 0.35) * Math.PI) : 0)))})`}>
				<Label x={0} y={0} size={150} color={INK} weight={900}>
					{views}
				</Label>
			</g>
			<Card x={30} y={460} w={760} h={680}>
				<polyline points={pts.slice(0, shown).map((p) => p.join(',')).join(' ')} transform="translate(-30 -460)" fill="none" stroke={C.ochre} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
				<Label x={40} y={70} size={30}>
					Earned
				</Label>
				<Label x={720} y={70} size={44} anchor="end" color={GREEN_TXT} weight={900}>
					$0
				</Label>
			</Card>
		</g>
	);
};

const Grid: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={820} height={1200} fill={APP_BG} />
		<Label x={40} y={80} letterSpacing={4}>
			MY VIDEOS
		</Label>
		<Label x={40} y={160} size={64} color={INK} weight={900}>
			{videosAt(t)} videos
		</Label>
		{Array.from({length: 6}).map((_, i) => {
			const x = 40 + (i % 2) * 380;
			const y = 210 + Math.floor(i / 2) * 320;
			return i < videosAt(t) ? (
				<Thumb key={i} x={x} y={y} w={360} h={300} n={i} />
			) : (
				<g key={i}>
					<rect x={x} y={y} width={360} height={300} rx={16} fill="none" stroke="#3a4b78" strokeWidth={6} strokeDasharray="22 14" />
					<Label x={x + 180} y={y + 180} size={110} anchor="middle" color="#3a4b78" weight={900}>
						+
					</Label>
				</g>
			);
		})}
	</g>
);

const Feed: React.FC<{t: number}> = ({t}) => {
	const scroll = ((t - 46.4) * 260) % 330;
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={40} y={80} letterSpacing={4}>
				RECOMMENDED
			</Label>
			<clipPath id="feedclip">
				<rect x={0} y={110} width={820} height={1090} />
			</clipPath>
			<g clipPath="url(#feedclip)">
				{Array.from({length: 6}).map((_, i) => {
					const y = 120 + i * 330 - scroll;
					return (
						<g key={i}>
							<rect x={40} y={y} width={740} height={300} rx={20} fill="#22305a" stroke={OL} strokeWidth={5} />
							<rect x={60} y={y + 20} width={260} height={260} rx={14} fill={['#5b8f6a', '#8c6bb0', '#3f6fb0', '#d9774a', '#5b8f6a', '#8c6bb0'][i]} stroke={OL} strokeWidth={4} />
							<rect x={350} y={y + 60} width={360} height={30} rx={10} fill="#3a4b78" />
							<rect x={350} y={y + 110} width={240} height={24} rx={10} fill="#3a4b78" />
						</g>
					);
				})}
			</g>
			{/* his video, waiting at the edge, trying to get in */}
			<g transform={`translate(${lerp(980, 560, easeOut(clamp((t - 46.6) / 0.6)))} 700) rotate(-6)`}>
				<Thumb x={-150} y={-170} w={300} h={340} n={0} />
				<circle cx={140} cy={-160} r={46} fill={C.ochre} stroke={OL} strokeWidth={6} />
				<Label x={140} y={-142} size={56} anchor="middle" color={OL} weight={900}>
					?
				</Label>
			</g>
		</g>
	);
};

const Final: React.FC<{t: number}> = ({t}) => {
	const q = pop(t, 62.2, 0.4);
	return (
		<g>
			<rect width={820} height={1200} fill={APP_BG} />
			<Label x={410} y={110} size={34} anchor="middle" letterSpacing={4}>
				DAY 1 / 30
			</Label>
			<Card x={60} y={180} w={700} h={380}>
				<Label x={350} y={90} size={44} anchor="middle">
					Spent
				</Label>
				<Label x={350} y={290} size={190} anchor="middle" color={RED_TXT} weight={900}>
					$40
				</Label>
			</Card>
			<Label x={410} y={660} size={64} anchor="middle" color={MUTED} weight={900}>
				vs
			</Label>
			<Card x={60} y={720} w={700} h={380} glow={q > 0 ? 0.8 : 0}>
				<Label x={350} y={90} size={44} anchor="middle">
					Earned
				</Label>
				<g transform={`translate(350 290) scale(${Math.max(0.01, q)})`}>
					<Label x={0} y={0} size={190} anchor="middle" color={GREEN_TXT} weight={900}>
						$?
					</Label>
				</g>
			</Card>
		</g>
	);
};

type Mode = 'tracker' | 'script' | 'gen' | 'edit' | 'edit2' | 'publish' | 'stats' | 'grid' | 'feed' | 'final';
const App: React.FC<{t: number; mode: Mode}> = ({t, mode}) => {
	switch (mode) {
		case 'script':
			return <Script t={t} />;
		case 'gen':
			return <Gen t={t} />;
		case 'edit':
			return <Edit t={t} t0={24.88} dur={1.0} />;
		case 'edit2':
			return <Edit t={t} t0={40.1} dur={1.5} />;
		case 'publish':
			return <Publish t={t} />;
		case 'stats':
			return <Stats t={t} />;
		case 'grid':
			return <Grid t={t} />;
		case 'feed':
			return <Feed t={t} />;
		case 'final':
			return <Final t={t} />;
		default:
			return <Tracker t={t} />;
	}
};

// monitor seen from the front; app at (130, 260) in this space
const ScreenWorld: React.FC<{t: number; mode: Mode}> = ({t, mode}) => (
	<g>
		<rect x={-600} y={-600} width={2280} height={3120} fill="#2a2433" />
		<rect x={-600} y={1560} width={2280} height={960} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		<rect x={60} y={180} width={960} height={1380} rx={40} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
		<rect x={110} y={230} width={860} height={1240} rx={18} fill={APP_BG} stroke={OL} strokeWidth={6} />
		<clipPath id="appclip">
			<rect x={110} y={230} width={860} height={1240} rx={18} />
		</clipPath>
		<g clipPath="url(#appclip)">
			<g transform="translate(130 260)">
				<App t={t} mode={mode} />
			</g>
			<path d="M 110 520 L 360 230 L 460 230 L 110 640 Z" fill="#fff" opacity={0.05} />
		</g>
		<circle cx={540} cy={1515} r={9} fill={GREEN_TXT} />
	</g>
);

// ------------------------------------------------------------------ shot list (camera: [cx, cy, zoom] from -> to)
type Cam = [number, number, number];
type Shot = {a: number; b: number; kind: 'room' | 'screen'; mode?: Mode; c0: Cam; c1: Cam; subY?: number};
const FACE: Cam = [560, 1170, 3.0];
const MED: Cam = [560, 1150, 1.9];
const WIDE: Cam = [560, 1080, 1.16];
const CAL: Cam = [880, 1050, 2.8];
const SFULL: Cam = [540, 1040, 0.98];
// app element -> screen-world center
const ap = (x: number, y: number, z: number): Cam => [x + 130, y + 260, z];

const SHOTS: Shot[] = [
	{a: 0, b: 1.75, kind: 'room', c0: [560, 1160, 3.3], c1: FACE},
	{a: 1.75, b: 3.25, kind: 'screen', mode: 'tracker', c0: ap(220, 390, 2.3), c1: ap(220, 390, 2.0)},
	{a: 3.25, b: 5.6, kind: 'room', c0: [880, 1010, 2.2], c1: [860, 1050, 2.9]},
	{a: 5.6, b: 7.9, kind: 'room', c0: WIDE, c1: MED},
	{a: 7.9, b: 9.95, kind: 'screen', mode: 'tracker', c0: ap(410, 600, 1.45), c1: ap(440, 620, 1.6)},
	{a: 9.95, b: 11.7, kind: 'screen', mode: 'tracker', c0: ap(440, 700, 1.6), c1: ap(400, 690, 1.45)},
	{a: 11.7, b: 13.6, kind: 'screen', mode: 'tracker', c0: ap(410, 950, 1.3), c1: ap(540, 950, 1.7)},
	{a: 13.6, b: 14.85, kind: 'room', c0: FACE, c1: [560, 1175, 3.3]},
	{a: 14.85, b: 17.0, kind: 'room', c0: [560, 1100, 1.5], c1: [560, 1130, 1.8]},
	{a: 17.0, b: 19.9, kind: 'room', c0: [620, 1060, 1.6], c1: [640, 1040, 1.75]},
	{a: 19.9, b: 22.85, kind: 'room', c0: [680, 1000, 1.7], c1: [690, 990, 1.85]},
	{a: 22.85, b: 23.84, kind: 'screen', mode: 'script', c0: SFULL, c1: [540, 1000, 1.08]},
	{a: 23.84, b: 24.88, kind: 'screen', mode: 'gen', c0: [540, 1000, 1.08], c1: SFULL},
	{a: 24.88, b: 25.9, kind: 'screen', mode: 'edit', c0: SFULL, c1: [540, 1080, 1.1]},
	{a: 25.9, b: 27.36, kind: 'room', c0: [700, 900, 1.45], c1: [690, 920, 1.5], subY: 1730},
	{a: 27.36, b: 29.75, kind: 'screen', mode: 'publish', c0: [540, 1080, 1.05], c1: [540, 1180, 1.25]},
	{a: 29.75, b: 30.6, kind: 'room', c0: MED, c1: [560, 1120, 2.2]},
	{a: 30.6, b: 32.3, kind: 'screen', mode: 'stats', c0: ap(400, 280, 1.5), c1: ap(420, 290, 1.7)},
	{a: 32.3, b: 33.25, kind: 'room', c0: FACE, c1: [560, 1175, 3.3]},
	{a: 33.25, b: 34.5, kind: 'screen', mode: 'stats', c0: ap(410, 600, 0.95), c1: ap(410, 580, 1.05)},
	{a: 34.5, b: 37.0, kind: 'room', c0: [560, 1140, 1.9], c1: [560, 1180, 1.6]},
	{a: 37.0, b: 38.6, kind: 'room', c0: [560, 1175, 3.4], c1: FACE},
	{a: 38.6, b: 40.1, kind: 'room', c0: [560, 1150, 1.5], c1: WIDE},
	{a: 40.1, b: 41.55, kind: 'screen', mode: 'edit2', c0: SFULL, c1: [540, 1060, 1.1]},
	{a: 41.55, b: 43.2, kind: 'screen', mode: 'tracker', c0: ap(210, 1110, 1.9), c1: ap(230, 1110, 2.15)},
	{a: 43.2, b: 45.1, kind: 'room', c0: [250, 960, 2.4], c1: [240, 950, 2.7]},
	{a: 45.1, b: 46.4, kind: 'screen', mode: 'grid', c0: SFULL, c1: [540, 1000, 1.06]},
	{a: 46.4, b: 48.5, kind: 'screen', mode: 'feed', c0: [540, 1000, 1.06], c1: [620, 980, 1.25]},
	{a: 48.5, b: 51.3, kind: 'screen', mode: 'tracker', c0: ap(220, 390, 1.7), c1: ap(220, 390, 2.0)},
	{a: 51.3, b: 53.6, kind: 'screen', mode: 'tracker', c0: ap(600, 390, 1.7), c1: ap(600, 395, 2.6)},
	{a: 53.6, b: 56.0, kind: 'room', c0: CAL, c1: [880, 1050, 3.0]},
	{a: 56.0, b: 58.6, kind: 'room', c0: [560, 1130, 2.4], c1: [560, 1120, 2.0]},
	{a: 58.6, b: 61.5, kind: 'room', c0: WIDE, c1: [560, 1100, 1.35]},
	{a: 61.5, b: 64.2, kind: 'screen', mode: 'final', c0: SFULL, c1: [540, 1040, 1.05]},
	{a: 64.2, b: EP1_DURATION + 1, kind: 'room', c0: [560, 1130, 2.2], c1: [560, 1110, 2.6]},
];

const camTf = ([cx, cy, z]: Cam) => `translate(540 960) scale(${z}) translate(${-cx} ${-cy})`;

// ------------------------------------------------------------------ overlays
const Toast: React.FC<{t: number; at: number; y: number; name: string; icon: string; iconBg: string}> = ({t, at, y, name, icon, iconBg}) => {
	if (t < at || t > 3.3) return null;
	const k = easeOut(clamp((t - at) / 0.3));
	const out = clamp((t - 1.65) / 0.15);
	return (
		<g transform={`translate(${60 + (1 - k) * -700} ${y})`} opacity={1 - out}>
			<rect x={8} y={10} width={960} height={140} rx={24} fill="#000" opacity={0.2} />
			<rect width={960} height={140} rx={24} fill={C.paper} stroke={OL} strokeWidth={OW} />
			<rect width={34} height={140} rx={12} fill={C.red} stroke={OL} strokeWidth={OW} />
			<circle cx={110} cy={70} r={42} fill={iconBg} stroke={OL} strokeWidth={6} />
			<text x={110} y={86} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#fff">
				{icon}
			</text>
			<text x={180} y={62} fontFamily="Inter" fontWeight={800} fontSize={44} fill={OL}>
				{name}
			</text>
			<text x={180} y={110} fontFamily="Inter" fontWeight={600} fontSize={30} fill={C.red}>
				payment · monthly
			</text>
			<text x={920} y={90} textAnchor="end" fontFamily="Inter" fontWeight={900} fontSize={64} fill={C.red}>
				−$20
			</text>
		</g>
	);
};

const EndBadge: React.FC<{t: number}> = ({t}) => {
	if (t < 64.3) return null;
	const k = pop(t, 64.3, 0.45);
	return (
		<g transform={`translate(540 300) rotate(-2) scale(${k})`}>
			<rect x={-372} y={-82} width={760} height={180} rx={22} fill="#000" opacity={0.2} />
			<rect x={-380} y={-90} width={760} height={180} rx={22} fill={C.paper} stroke={OL} strokeWidth={OW} />
			<rect x={-380} y={-90} width={40} height={180} rx={12} fill={C.red} stroke={OL} strokeWidth={OW} />
			<text x={20} y={-10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill={OL}>
				ДЕНЬ 2 / 30
			</text>
			<text x={20} y={56} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={38} fill={C.red}>
				в следующей серии
			</text>
		</g>
	);
};

// subtitles: phrase groups from the real word timings
const WORDS = wordsRaw as Word[];
const GROUPS: Word[][] = (() => {
	const out: Word[][] = [];
	let cur: Word[] = [];
	WORDS.forEach((w, i) => {
		cur.push(w);
		const next = WORDS[i + 1];
		const punct = /[.,!?…]$/.test(w.text);
		const gap = next ? next.start - w.end > 0.18 : true;
		const len = cur.map((x) => x.text).join(' ').length;
		if (!next || (punct && cur.length >= 1 && len > 6) || (gap && cur.length >= 2) || cur.length >= 3 || len > 19) {
			out.push(cur);
			cur = [];
		}
	});
	if (cur.length) out.push(cur);
	// keep every group on screen until the next one starts (no flicker in pauses)
	return out.map((g, i) => {
		const nx = out[i + 1];
		const last = g[g.length - 1];
		const hold = nx ? Math.max(last.end, nx[0].start - 0.45) : last.end + 1.2;
		return g.map((w, k) => (k === g.length - 1 ? {...w, end: Math.max(w.end, hold)} : w));
	});
})();

// ------------------------------------------------------------------ main composition
export const Ep1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const shot = SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];
	const k = easeInOut(clamp((t - shot.a) / (shot.b - shot.a)));
	const cam: Cam = [lerp(shot.c0[0], shot.c1[0], k), lerp(shot.c0[1], shot.c1[1], k), lerp(shot.c0[2], shot.c1[2], k)];
	// quick punch-in on every cut so cuts feel like camera moves, not slides
	const punch = 1 + 0.05 * (1 - easeOut(clamp((t - shot.a) / 0.25)));
	cam[2] *= punch;
	// impact shakes
	const shake = [S.toast2, S.minus, S.zero, S.publish].reduce((acc, at) => acc + (t > at && t < at + 0.3 ? Math.sin(t * 95) * 10 * (1 - (t - at) / 0.3) : 0), 0);
	const flash = 1 - clamp((t - shot.a) / 0.12);
	return (
		<ShotCtx.Provider value={{t, dur: 1, scatter: 0}}>
			<AbsoluteFill style={{background: '#2a2433'}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<g transform={`translate(${shake} 0) ${camTf(cam)}`}>{shot.kind === 'room' ? <RoomWorld t={t} /> : <ScreenWorld t={t} mode={shot.mode ?? 'tracker'} />}</g>
					<Toast t={t} at={S.toast1} y={140} name="ChatGPT Pro" icon="G" iconBg="#3c9a7a" />
					<Toast t={t} at={S.toast2} y={310} name="Claude Pro" icon="C" iconBg="#d9774a" />
					<EndBadge t={t} />
					{t > 0.1 && <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.12} />}
				</svg>
				{GROUPS.map((g, i) => {
					// exactly one line on screen at a time
					const nx = GROUPS[i + 1];
					const on = t >= g[0].start - 0.25 && (!nx || t < nx[0].start - 0.25);
					return on ? <KaraokeLine key={i} words={g} t={t} y={shot.subY ?? 1440} /> : null;
				})}
				<Audio src={staticFile('experiment30/soundtrack.wav')} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
