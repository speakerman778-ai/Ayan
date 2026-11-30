import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx, hash, clamp} from '../lib';
import {C, Char, OL, OW} from '../cartoon/parts';
import type {Face} from '../cartoon/parts';

// ------------------------------------------------------------------ hero (approved look must stay identical in every shot)
export const HOODIE = '#d9483b';
const PHONES = '#e8a93a';
const NAVY = '#1d2b4f';
const SCREEN = '#9fd0e8';

/** The hero of the "30 days" series: dark messy hair, red hoodie, ochre headphones on the neck. (x,y) = feet. */
export const Hero: React.FC<{x: number; y: number; s?: number; face?: Face; look?: number; talk?: number; armL?: [number, number]; armR?: [number, number]; headTilt?: number}> = ({
	x,
	y,
	s = 1,
	face = 'neutral',
	look = 0,
	talk = 0,
	armL = [30, -70],
	armR = [30, -70],
	headTilt = 0,
}) => (
	<g>
		<Char x={x} y={y} s={s} hair="guy" jacket={HOODIE} pants="#3d4a66" face={face} look={look} talk={talk} armL={armL} armR={armR} headTilt={headTilt} blinkSeed={1.3} />
		{/* hood behind neck + headphones around the neck */}
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path d="M -70 -418 Q 0 -380 70 -418 Q 60 -392 0 -378 Q -60 -392 -70 -418 Z" fill="#b8392e" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<path d="M -64 -412 Q 0 -350 64 -412" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" />
			<path d="M -64 -412 Q 0 -350 64 -412" fill="none" stroke="#3a3f55" strokeWidth={10} strokeLinecap="round" />
			{[-1, 1].map((k) => (
				<g key={k} transform={`translate(${k * 70} -408) rotate(${k * -20})`}>
					<ellipse rx={26} ry={34} fill={PHONES} stroke={OL} strokeWidth={6} />
					<ellipse cx={k * -6} rx={12} ry={20} fill="#c8862a" />
				</g>
			))}
			{/* hoodie strings */}
			<path d="M -18 -372 l -4 60 M 18 -372 l 4 60" stroke="#fff6e8" strokeWidth={7} strokeLinecap="round" />
			<path d="M -18 -372 l -4 60 M 18 -372 l 4 60" stroke={OL} strokeWidth={2} strokeLinecap="round" opacity={0.4} />
		</g>
	</g>
);

// ------------------------------------------------------------------ the room (one fixed set, reused by every shot)
const Calendar: React.FC<{x: number; y: number; day: number}> = ({x, y, day}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-4} y={-30} width={8} height={30} fill={OL} />
		<rect x={-130} y={0} width={260} height={300} rx={12} fill={C.paper} stroke={OL} strokeWidth={OW} />
		<rect x={-130} y={0} width={260} height={62} rx={12} fill={C.red} stroke={OL} strokeWidth={OW} />
		<text x={0} y={44} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">
			30 DAYS
		</text>
		{Array.from({length: 30}).map((_, i) => {
			const cx = -100 + (i % 6) * 40;
			const cy = 92 + Math.floor(i / 6) * 42;
			const done = i + 1 < day;
			return (
				<g key={i}>
					<text x={cx} y={cy + 8} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={20} fill={OL} opacity={done ? 0.35 : 0.85}>
						{i + 1}
					</text>
					{i + 1 === day && <circle cx={cx} cy={cy} r={18} fill="none" stroke={C.red} strokeWidth={5} />}
				</g>
			);
		})}
	</g>
);

const City: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={70} y={250} width={420} height={520} fill={NAVY} />
		{Array.from({length: 18}).map((_, i) => (
			<circle key={i} cx={80 + hash(i) * 400} cy={270 + hash(i + 5) * 200} r={2.5 + hash(i + 2) * 2} fill="#fff6c8" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i))} />
		))}
		<circle cx={400} cy={330} r={42} fill="#fff1c0" stroke={OL} strokeWidth={5} />
		<circle cx={386} cy={320} r={10} fill="#f3d98a" />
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
					const on = hash(i * 10 + k) > 0.45;
					return wy < 760 && wx < bx + bw - 12 ? <rect key={k} x={wx} y={wy} width={12} height={18} fill={on ? '#ffd36a' : '#3e4f7d'} /> : null;
				})}
			</g>
		))}
	</g>
);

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
			{/* books upper shelf */}
			{books.map((col, i) => {
				const h = 110 + hash(i + 2) * 40;
				const lean = i === 6 ? 14 : 0;
				return <rect key={i} x={720 + i * 34} y={560 - h} width={30} height={h} rx={4} fill={col} stroke={OL} strokeWidth={5} transform={`rotate(${lean} ${735 + i * 34} 560)`} />;
			})}
			{/* plant */}
			<g transform="translate(985 560)">
				{[-40, -10, 20, 45].map((a, i) => (
					<path key={i} d={`M 0 -50 q ${a} -40 ${a * 1.4} -${90 + i * 8}`} fill="none" stroke="#4e8a46" strokeWidth={14} strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.4 + i) * 2} 0 -50)`} />
				))}
				<path d="M -34 0 L -40 -54 L 40 -54 L 34 0 Z" fill={C.red} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			</g>
			{/* lower shelf: box, piggy bank, little trophy */}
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

const Room: React.FC<{t: number; day: number}> = ({t, day}) => (
	<g>
		<rect width={1080} height={1920} fill="#ead8b4" />
		{Array.from({length: 12}).map((_, i) => (
			<rect key={i} x={i * 100 + 30} y={0} width={40} height={1360} fill="#e2cda4" />
		))}
		<rect x={0} y={0} width={1080} height={60} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		{/* window */}
		<City t={t} />
		<rect x={70} y={250} width={420} height={520} fill="none" stroke={C.wood} strokeWidth={26} />
		<rect x={57} y={237} width={446} height={546} fill="none" stroke={OL} strokeWidth={OW} />
		<rect x={83} y={263} width={394} height={494} fill="none" stroke={OL} strokeWidth={5} />
		<path d="M 280 263 V 757 M 83 500 H 477" stroke={C.wood} strokeWidth={16} />
		<rect x={40} y={772} width={480} height={30} rx={8} fill={C.wood} stroke={OL} strokeWidth={OW} />
		{/* curtain */}
		<path d={`M 470 220 Q 540 ${500 + Math.sin(t * 0.9) * 6} 500 820 L 560 820 Q 600 500 540 220 Z`} fill={C.ochre} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
		<rect x={30} y={206} width={560} height={22} rx={10} fill={C.woodDark} stroke={OL} strokeWidth={6} />
		<Shelf t={t} />
		<Calendar x={880} y={880} day={day} />
		{/* sticky notes */}
		<rect x={600} y={880} width={90} height={90} fill="#f2c230" stroke={OL} strokeWidth={5} transform="rotate(-6 645 925)" />
		<rect x={612} y={990} width={80} height={80} fill="#9fd0e8" stroke={OL} strokeWidth={5} transform="rotate(5 652 1030)" />
		<path d="M 618 912 h 52 M 618 932 h 40" stroke={OL} strokeWidth={5} strokeLinecap="round" opacity={0.5} transform="rotate(-6 645 925)" />
	</g>
);

// chair back sits behind the hero
const Chair: React.FC<{x: number}> = ({x}) => (
	<g>
		<rect x={x - 190} y={1000} width={380} height={420} rx={70} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
		<rect x={x - 150} y={1040} width={300} height={340} rx={50} fill="#4a5070" />
	</g>
);

const Desk: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={-20} y={1360} width={1120} height={60} rx={12} fill={C.wood} stroke={OL} strokeWidth={OW} />
		<rect x={0} y={1420} width={1080} height={500} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		<rect x={60} y={1470} width={420} height={150} rx={12} fill="#8a5630" stroke={OL} strokeWidth={6} />
		<rect x={600} y={1470} width={420} height={150} rx={12} fill="#8a5630" stroke={OL} strokeWidth={6} />
		<rect x={230} y={1530} width={80} height={18} rx={9} fill={C.ochre} stroke={OL} strokeWidth={5} />
		<rect x={770} y={1530} width={80} height={18} rx={9} fill={C.ochre} stroke={OL} strokeWidth={5} />
		{/* desk lamp */}
		<g transform="translate(1010 1362) scale(0.85)">
			<path d={`M -120 -150 L 40 -150 L ${120} 20 L -240 20 Z`} fill="#ffd36a" opacity={0.16 + 0.02 * Math.sin(t * 7)} />
			<ellipse cx={0} cy={-6} rx={60} ry={14} fill="#3a3f55" stroke={OL} strokeWidth={6} />
			<path d="M 0 -10 L -30 -150 L -110 -190" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
			<path d="M 0 -10 L -30 -150 L -110 -190" fill="none" stroke="#3a3f55" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
			<path d="M -150 -230 L -60 -200 L -100 -140 Q -150 -150 -170 -180 Z" fill={C.ochre} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		</g>
		{/* mug with steam */}
		<g transform="translate(160 1362)">
			<rect x={-38} y={-80} width={76} height={80} rx={10} fill="#fff" stroke={OL} strokeWidth={6} />
			<path d="M 38 -62 Q 66 -54 38 -22" fill="none" stroke={OL} strokeWidth={7} />
			<rect x={-38} y={-54} width={76} height={14} fill={C.red} />
			{[0, 1].map((i) => {
				const p = (t * 0.7 + i * 0.5) % 1;
				return <path key={i} d={`M ${-10 + i * 18} ${-92 - p * 70} q 12 -16 0 -32`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={1 - p} />;
			})}
		</g>
		{/* keyboard + mouse */}
		<rect x={400} y={1336} width={300} height={36} rx={8} fill="#e9e4da" stroke={OL} strokeWidth={6} />
		{Array.from({length: 9}).map((_, i) => (
			<rect key={i} x={414 + i * 31} y={1344} width={24} height={10} rx={3} fill="#c9c4bd" />
		))}
		<ellipse cx={770} cy={1354} rx={28} ry={16} fill="#e9e4da" stroke={OL} strokeWidth={6} />
	</g>
);

// back of the monitor, in the foreground (the camera sits just behind it)
const MonitorBack: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-50} y={0} width={100} height={170} fill="#2f3346" stroke={OL} strokeWidth={OW} />
		<rect x={-130} y={160} width={260} height={30} rx={10} fill="#2f3346" stroke={OL} strokeWidth={OW} />
		<rect x={-330} y={-330} width={660} height={360} rx={26} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
		<rect x={-110} y={-200} width={220} height={130} rx={18} fill="#2f3346" stroke={OL} strokeWidth={5} />
		{[0, 1, 2, 3].map((i) => (
			<line key={i} x1={-80} y1={-180 + i * 26} x2={80} y2={-180 + i * 26} stroke={OL} strokeWidth={4} opacity={0.6} />
		))}
		{/* screen light spilling past the edges */}
		<path d="M -330 -300 L -360 -320 M 330 -300 L 360 -320" stroke={SCREEN} strokeWidth={6} opacity={0.6} strokeLinecap="round" />
	</g>
);

// ------------------------------------------------------------------ shot A: wide, from behind the monitor
const WideShot: React.FC<{t: number}> = ({t}) => {
	const push = 1.16 + t * 0.012;
	return (
		<g transform={`translate(560 1080) scale(${push}) translate(-560 -1080)`}>
			<Room t={t} day={1} />
			<Chair x={560} />
			<Hero x={560} y={1640} s={1} face="think" look={-0.6} armL={[28, -64]} armR={[24, -78]} />
			{/* cold monitor light: flat rim on the side of the face turned to the screen */}
			<Desk t={t} />
			<MonitorBack x={110} y={1352} s={0.72} />
		</g>
	);
};

// ------------------------------------------------------------------ shot B: screen insert, the challenge tracker app
const Card: React.FC<{x: number; y: number; w: number; h: number; fill?: string; children?: React.ReactNode}> = ({x, y, w, h, fill = '#26365f', children}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect width={w} height={h} rx={28} fill={fill} stroke={OL} strokeWidth={6} />
		{children}
	</g>
);

const Row: React.FC<{y: number; icon: string; iconBg: string; name: string; price: string; t: number; at: number}> = ({y, icon, iconBg, name, price, t, at}) => {
	const k = clamp((t - at) / 0.3);
	return (
		<g transform={`translate(${(1 - k) * 60} ${y})`} opacity={k}>
			<circle cx={70} cy={0} r={34} fill={iconBg} stroke={OL} strokeWidth={5} />
			<text x={70} y={13} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#fff">
				{icon}
			</text>
			<text x={124} y={13} fontFamily="Inter" fontWeight={800} fontSize={40} fill="#fffaf0">
				{name}
			</text>
			<text x={736} y={13} textAnchor="end" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#ff7a6b">
				{price}
			</text>
		</g>
	);
};

export const TrackerApp: React.FC<{t: number; day: number; spent: number; earned: number}> = ({t, day, spent, earned}) => (
	<g>
		<rect x={0} y={0} width={820} height={1200} fill="#15203d" />
		{/* header */}
		<text x={40} y={80} fontFamily="Inter" fontWeight={700} fontSize={30} fill="#9fb3d9" letterSpacing={4}>
			AI CHALLENGE
		</text>
		<text x={40} y={170} fontFamily="Inter" fontWeight={900} fontSize={96} fill="#fffaf0">
			Day {day}
			<tspan fill="#6f82a8" fontWeight={700}> / 30</tspan>
		</text>
		{/* 30-cell progress */}
		{Array.from({length: 30}).map((_, i) => (
			<rect key={i} x={40 + i * 25} y={210} width={19} height={36} rx={5} fill={i < day ? C.ochre : '#2b3b66'} stroke={i < day ? OL : 'none'} strokeWidth={3} />
		))}
		{/* spent / earned */}
		<Card x={40} y={290} w={360} h={200}>
			<text x={30} y={60} fontFamily="Inter" fontWeight={700} fontSize={30} fill="#9fb3d9">
				Spent
			</text>
			<text x={30} y={160} fontFamily="Inter" fontWeight={900} fontSize={92} fill="#ff7a6b">
				${spent}
			</text>
		</Card>
		<Card x={420} y={290} w={360} h={200}>
			<text x={30} y={60} fontFamily="Inter" fontWeight={700} fontSize={30} fill="#9fb3d9">
				Earned
			</text>
			<text x={30} y={160} fontFamily="Inter" fontWeight={900} fontSize={92} fill="#7dd87a">
				${earned}
			</text>
		</Card>
		{/* subscriptions */}
		<text x={40} y={570} fontFamily="Inter" fontWeight={700} fontSize={30} fill="#9fb3d9">
			Subscriptions
		</text>
		<Card x={20} y={600} w={780} h={250}>
			<Row y={70} icon="G" iconBg="#3c9a7a" name="ChatGPT Pro" price="−$20" t={t} at={0.1} />
			<line x1={30} y1={125} x2={750} y2={125} stroke="#3a4b78" strokeWidth={3} />
			<Row y={185} icon="C" iconBg="#d9774a" name="Claude Pro" price="−$20" t={t} at={0.3} />
		</Card>
		{/* balance */}
		<Card x={20} y={880} w={780} h={140} fill="#2a2240">
			<text x={50} y={86} fontFamily="Inter" fontWeight={800} fontSize={40} fill="#fffaf0">
				Balance
			</text>
			<text x={750} y={90} textAnchor="end" fontFamily="Inter" fontWeight={900} fontSize={64} fill="#ff7a6b">
				{earned - spent < 0 ? '−' : ''}${Math.abs(earned - spent)}
			</text>
		</Card>
		{/* audience stats: everything starts at zero */}
		{[
			['Videos', '0'],
			['Views', '0'],
			['Followers', '0'],
		].map(([label, v], i) => (
			<Card key={label} x={20 + i * 266} y={1046} w={248} h={130}>
				<text x={124} y={50} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={28} fill="#9fb3d9">
					{label}
				</text>
				<text x={124} y={112} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} fill="#fffaf0">
					{v}
				</text>
			</Card>
		))}
	</g>
);

const ScreenShot: React.FC<{t: number}> = ({t}) => {
	const push = 1.08 + t * 0.015;
	return (
		<g>
			<rect width={1080} height={1920} fill="#2a2433" />
			{/* dark room behind, out of focus shapes */}
			<rect x={0} y={1560} width={1080} height={360} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			<g transform={`translate(540 900) scale(${push}) translate(-540 -900)`}>
				{/* monitor frame */}
				<rect x={60} y={180} width={960} height={1380} rx={40} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
				<rect x={110} y={230} width={860} height={1240} rx={18} fill="#15203d" stroke={OL} strokeWidth={6} />
				<g transform="translate(130 260)">
					<TrackerApp t={t} day={1} spent={40} earned={0} />
				</g>
				{/* glass: hero's faint reflection + a diagonal glare */}
				<path d="M 110 520 L 360 230 L 460 230 L 110 640 Z" fill="#fff" opacity={0.05} />
				<circle cx={540} cy={1515} r={9} fill="#7dd87a" />
			</g>
		</g>
	);
};

// ------------------------------------------------------------------ preview (2 test frames for approval)
export const ExperimentPreview: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const wide = frame < 36;
	return (
		<ShotCtx.Provider value={{t, dur: 1.2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					{wide ? <WideShot t={t} /> : <ScreenShot t={t - 1.2} />}
				</svg>
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
