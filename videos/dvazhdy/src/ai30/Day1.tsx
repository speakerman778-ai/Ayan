import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx, hash} from '../lib';
import {C, Char, OL, OW, Face} from '../cartoon/parts';
import {KaraokeLine, timeWords} from '../subs/Karaoke';

// «Я дал ИИ 30 дней, чтобы вернуть $40» — series palette (channel style + night monitor light)
export const P = {
	hoodie: '#d9483b',
	night: '#1d2b4f',
	screen: '#16203b',
	screenHi: '#24335c',
	glow: '#9fd0ff',
	bezel: '#2e3244',
	ok: '#5f9e55',
	minus: '#d9483b',
	ui: '#f7ecd6',
};

const FONT = 'Inter';

/** The hero (one design for every shot): messy dark hair, red hoodie, headphones on the neck. */
export const Hero: React.FC<{x: number; y: number; s?: number; face?: Face; look?: number; armL?: [number, number]; armR?: [number, number]; headTilt?: number; talk?: number}> = (p) => (
	<Char
		x={p.x}
		y={p.y}
		s={p.s ?? 1}
		hair="messy"
		hoodie
		headphones
		jacket={P.hoodie}
		pants="#3d4a66"
		face={p.face ?? 'neutral'}
		look={p.look ?? 0}
		armL={p.armL ?? [14, -10]}
		armR={p.armR ?? [14, -10]}
		headTilt={p.headTilt ?? 0}
		talk={p.talk ?? 0}
		blinkSeed={1.3}
	/>
);

/** Same hero seen from behind (over-the-shoulder shots). (x, y) = head centre. */
export const HeroBack: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
	const br = Math.sin(t * 2.2) * 3;
	return (
		<g transform={`translate(${x} ${y + br}) scale(${s})`}>
			{/* shoulders + hood */}
			<path d="M -260 420 C -250 250 -170 190 0 190 C 170 190 250 250 260 420 Z" fill={P.hoodie} stroke={OL} strokeWidth={OW} />
			<path d="M -120 150 C -150 230 -110 300 0 310 C 110 300 150 230 120 150 C 80 190 -80 190 -120 150 Z" fill="#b93a2f" stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={-26} y={96} width={52} height={70} fill={C.skin} stroke={OL} strokeWidth={OW} />
			{/* headphones band around neck */}
			<path d="M -70 150 Q 0 200 70 150" stroke={OL} strokeWidth={24} fill="none" strokeLinecap="round" />
			<path d="M -70 150 Q 0 200 70 150" stroke="#3a3f55" strokeWidth={10} fill="none" strokeLinecap="round" />
			{[-1, 1].map((k) => (
				<ellipse key={k} cx={k * 78} cy={140} rx={28} ry={34} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
			))}
			{/* ears */}
			<ellipse cx={-112} cy={6} rx={20} ry={28} fill={C.skin} stroke={OL} strokeWidth={OW} />
			<ellipse cx={112} cy={6} rx={20} ry={28} fill={C.skin} stroke={OL} strokeWidth={OW} />
			{/* back of head = hair */}
			<path d="M 0 -128 C 78 -128 112 -70 112 0 C 112 82 66 128 0 128 C -66 128 -112 82 -112 0 C -112 -70 -78 -128 0 -128 Z" fill={C.hair} stroke={OL} strokeWidth={OW} />
			<path d="M -30 -126 L -24 -160 L 0 -134 L 26 -166 L 32 -130" fill={C.hair} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			<path d="M -40 -40 q 30 20 70 0 M -20 30 q 30 16 50 -4" stroke="#4a3a32" strokeWidth={6} fill="none" strokeLinecap="round" />
		</g>
	);
};

// ------------------------------------------------------------------ props
const Mug: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{[0, 1].map((i) => {
			const ph = (t * 0.7 + i * 0.5) % 1;
			return (
				<path
					key={i}
					d={`M ${-14 + i * 24} ${-80 - ph * 60} q 14 -18 0 -36 q -14 -18 0 -36`}
					stroke="#fff"
					strokeWidth={7}
					fill="none"
					strokeLinecap="round"
					opacity={0.55 * Math.sin(ph * Math.PI)}
				/>
			);
		})}
		<path d="M 38 -56 q 34 0 34 24 q 0 24 -34 24" fill="none" stroke={OL} strokeWidth={18} />
		<path d="M 38 -56 q 34 0 34 24 q 0 24 -34 24" fill="none" stroke={C.white} strokeWidth={6} />
		<rect x={-44} y={-80} width={88} height={80} rx={12} fill={C.white} stroke={OL} strokeWidth={OW} />
		<rect x={-44} y={-52} width={88} height={18} fill={C.red} />
		<rect x={-44} y={-80} width={88} height={80} rx={12} fill="none" stroke={OL} strokeWidth={OW} />
	</g>
);

const Plant: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
	const sw = Math.sin(t * 1.3) * 3;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<g transform={`rotate(${sw} 0 -60)`}>
				{[-50, -20, 10, 40].map((a, i) => (
					<path key={i} d={`M 0 -60 Q ${a * 1.4} -130 ${a * 2} ${-150 - (i % 2) * 30} Q ${a * 0.6} -110 0 -60 Z`} fill={i % 2 ? '#5f9e55' : '#7dbb6a'} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				))}
			</g>
			<path d="M -46 -64 L 46 -64 L 36 0 L -36 0 Z" fill={C.ochre} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={-52} y={-78} width={104} height={20} rx={6} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
		</g>
	);
};

const Books: React.FC<{x: number; y: number; n?: number; seed?: number}> = ({x, y, n = 7, seed = 0}) => {
	const cols = [C.red, C.ochre, '#3d4a66', '#5f9e55', '#c98c55', '#8fa3bf', '#f2c230'];
	let cx = x;
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const w = 26 + hash(i + seed) * 18;
				const h = 90 + hash(i + seed + 9) * 50;
				const lean = i === n - 1 ? 12 : 0;
				const el = (
					<g key={i} transform={`rotate(${lean} ${cx} ${y})`}>
						<rect x={cx} y={y - h} width={w} height={h} rx={4} fill={cols[(i + seed) % cols.length]} stroke={OL} strokeWidth={5} />
						<line x1={cx + 6} y1={y - h + 18} x2={cx + w - 6} y2={y - h + 18} stroke={OL} strokeWidth={3} opacity={0.5} />
					</g>
				);
				cx += w + 2;
				return el;
			})}
		</g>
	);
};

const FairyLights: React.FC<{t: number; y?: number}> = ({t, y = 150}) => {
	const pts = Array.from({length: 14}).map((_, i) => {
		const x = 20 + i * 80;
		const yy = y + Math.sin((i / 13) * Math.PI * 3) * 26 + 30;
		return [x, yy] as [number, number];
	});
	const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
	return (
		<g>
			<path d={d} stroke={OL} strokeWidth={4} fill="none" />
			{pts.map(([px, py], i) => {
				const on = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);
				const col = [C.ochre, '#f2c230', C.red, '#7dbb6a'][i % 4];
				return (
					<g key={i}>
						<circle cx={px} cy={py + 16} r={22} fill={col} opacity={0.22 * on} />
						<ellipse cx={px} cy={py + 16} rx={9} ry={13} fill={col} stroke={OL} strokeWidth={4} opacity={0.6 + 0.4 * on} />
					</g>
				);
			})}
		</g>
	);
};

const NightWindow: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => (
	<g>
		<clipPath id={`win${x}`}>
			<rect x={x} y={y} width={w} height={h} />
		</clipPath>
		<g clipPath={`url(#win${x})`}>
			<rect x={x} y={y} width={w} height={h} fill={P.night} />
			{Array.from({length: 14}).map((_, i) => (
				<circle key={i} cx={x + hash(i + 40) * w} cy={y + hash(i + 50) * h * 0.5} r={2.5 + hash(i) * 2} fill="#fff6c8" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i))} />
			))}
			<circle cx={x + w * 0.74} cy={y + h * 0.2} r={40} fill="#fff1c0" stroke={OL} strokeWidth={5} />
			{/* city */}
			{Array.from({length: 7}).map((_, i) => {
				const bw = w / 6;
				const bh = h * (0.28 + hash(i + 3) * 0.35);
				const bx = x - 20 + i * bw * 0.95;
				return (
					<g key={i}>
						<rect x={bx} y={y + h - bh} width={bw - 8} height={bh} fill={i % 2 ? '#2b3a63' : '#33446f'} stroke={OL} strokeWidth={4} />
						{Array.from({length: 8}).map((__, k) => {
							const lit = hash(i * 13 + k) > 0.45;
							return lit ? <rect key={k} x={bx + 10 + (k % 2) * 26} y={y + h - bh + 16 + Math.floor(k / 2) * 34} width={14} height={18} fill="#ffd36a" /> : null;
						})}
					</g>
				);
			})}
		</g>
		{/* frame + cross bar */}
		<rect x={x} y={y} width={w} height={h} fill="none" stroke={C.woodDark} strokeWidth={22} />
		<rect x={x - 11} y={y - 11} width={w + 22} height={h + 22} fill="none" stroke={OL} strokeWidth={OW} />
		<rect x={x + 11} y={y + 11} width={w - 22} height={h - 22} fill="none" stroke={OL} strokeWidth={5} />
		<line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={C.woodDark} strokeWidth={16} />
		<rect x={x - 30} y={y + h + 4} width={w + 60} height={26} rx={6} fill={C.wood} stroke={OL} strokeWidth={OW} />
	</g>
);

const WallClock: React.FC<{x: number; y: number; hour: number; minute: number}> = ({x, y, hour, minute}) => {
	const ma = (minute / 60) * 360;
	const ha = ((hour % 12) / 12) * 360 + minute * 0.5;
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle r={62} fill={C.white} stroke={OL} strokeWidth={OW} />
			<circle r={50} fill="none" stroke={C.red} strokeWidth={5} />
			{Array.from({length: 12}).map((_, i) => (
				<line key={i} x1={0} y1={-40} x2={0} y2={-46} stroke={OL} strokeWidth={4} transform={`rotate(${i * 30})`} />
			))}
			<line x1={0} y1={0} x2={0} y2={-26} stroke={OL} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ha})`} />
			<line x1={0} y1={0} x2={0} y2={-38} stroke={OL} strokeWidth={5} strokeLinecap="round" transform={`rotate(${ma})`} />
			<circle r={6} fill={OL} />
		</g>
	);
};

// ------------------------------------------------------------------ challenge tracker UI (drawn inside the monitor)
const Card: React.FC<{x: number; y: number; w: number; name: string; price: string; paid: number; letter: string; tint: string}> = ({x, y, w, name, price, paid, letter, tint}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect width={w} height={118} rx={20} fill={P.ui} stroke={OL} strokeWidth={5} />
		<circle cx={60} cy={59} r={34} fill={tint} stroke={OL} strokeWidth={5} />
		<text x={60} y={72} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={C.white}>
			{letter}
		</text>
		<text x={112} y={52} fontFamily={FONT} fontWeight={800} fontSize={34} fill={OL}>
			{name}
		</text>
		<text x={112} y={92} fontFamily={FONT} fontWeight={600} fontSize={26} fill="#8a7a6a">
			monthly plan
		</text>
		<text x={w - 26} y={58} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={36} fill={OL}>
			{price}
		</text>
		<g opacity={paid} transform={`translate(${w - 26} 92) scale(${0.7 + 0.3 * paid})`}>
			<text textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} fill={P.ok}>
				✓ PAID
			</text>
		</g>
	</g>
);

/** Payment screen of the hook: two subscriptions + the balance counter. sw/sh = screen size. */
const PaymentScreen: React.FC<{sw: number; sh: number; t: number}> = ({sw, sh, t}) => {
	const paid1 = Math.min(1, Math.max(0, (t - 0.15) / 0.2));
	const paid2 = Math.min(1, Math.max(0, (t - 0.55) / 0.2));
	const k = Math.min(1, Math.max(0, (t - 0.8) / 0.7));
	const val = (40 * (1 - Math.pow(1 - k, 3))).toFixed(2);
	const flash = t > 0.8 && t < 1.6 ? 0.5 + 0.5 * Math.sin(t * 20) : 0;
	return (
		<g>
			<rect width={sw} height={sh} fill={P.screen} />
			{/* top bar */}
			<rect width={sw} height={64} fill={P.screenHi} />
			{[C.red, C.ochre, P.ok].map((c, i) => (
				<circle key={i} cx={36 + i * 34} cy={32} r={11} fill={c} />
			))}
			<text x={sw / 2} y={43} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#c9d3ea">
				Checkout
			</text>
			<Card x={36} y={96} w={sw - 72} name="ChatGPT Pro" price="$20.00" paid={paid1} letter="G" tint="#5f9e55" />
			<Card x={36} y={234} w={sw - 72} name="Claude Pro" price="$20.00" paid={paid2} letter="C" tint="#d97a4a" />
			{/* balance */}
			<rect x={36} y={382} width={sw - 72} height={sh - 420} rx={22} fill={P.screenHi} stroke={flash ? P.minus : '#3a4a7a'} strokeWidth={4} />
			<text x={sw / 2} y={432} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={4} fill="#9fb0d6">
				BALANCE
			</text>
			<text x={sw / 2} y={382 + (sh - 420) / 2 + 62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={P.minus} style={{fontVariantNumeric: 'tabular-nums'}}>
				{`−$${val}`}
			</text>
		</g>
	);
};

/** Rules / tracker screen: DAY 1/30, INVESTMENT, GOAL, EARNED. */
export const TrackerScreen: React.FC<{sw: number; sh: number; t: number}> = ({sw, sh, t}) => {
	const a = (d: number) => Math.min(1, Math.max(0, (t - d) / 0.25));
	const Tile: React.FC<{x: number; y: number; w: number; label: string; value: string; color: string; d: number}> = ({x, y, w, label, value, color, d}) => (
		<g opacity={a(d)} transform={`translate(${x} ${y + (1 - a(d)) * 30})`}>
			<rect width={w} height={170} rx={22} fill={P.ui} stroke={OL} strokeWidth={5} />
			<text x={28} y={50} fontFamily={FONT} fontWeight={800} fontSize={24} letterSpacing={3} fill="#8a7a6a">
				{label}
			</text>
			<text x={28} y={135} fontFamily={FONT} fontWeight={900} fontSize={74} fill={color}>
				{value}
			</text>
		</g>
	);
	const dayP = a(0.1);
	return (
		<g>
			<rect width={sw} height={sh} fill={P.screen} />
			<rect width={sw} height={64} fill={P.screenHi} />
			{[C.red, C.ochre, P.ok].map((c, i) => (
				<circle key={i} cx={36 + i * 34} cy={32} r={11} fill={c} />
			))}
			<text x={sw / 2} y={43} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#c9d3ea">
				AI Challenge Tracker
			</text>
			{/* DAY */}
			<g opacity={dayP}>
				<text x={36} y={170} fontFamily={FONT} fontWeight={900} fontSize={96} fill={C.white}>
					DAY 1
					<tspan fill="#6f82b0"> / 30</tspan>
				</text>
				{Array.from({length: 30}).map((_, i) => (
					<rect key={i} x={36 + i * ((sw - 72) / 30)} y={200} width={(sw - 72) / 30 - 6} height={26} rx={6} fill={i === 0 ? C.ochre : '#2f3e6a'} stroke={i === 0 ? OL : 'none'} strokeWidth={3} />
				))}
			</g>
			<Tile x={36} y={262} w={(sw - 92) / 2} label="INVESTMENT" value="$40" color={OL} d={0.35} />
			<Tile x={56 + (sw - 92) / 2} y={262} w={(sw - 92) / 2} label="GOAL" value="$40+" color={P.ok} d={0.6} />
			<Tile x={36} y={452} w={sw - 72} label="EARNED" value="$0" color={P.minus} d={0.85} />
		</g>
	);
};

// ------------------------------------------------------------------ shots
/** Shot A (hook): over-the-shoulder, the payment screen. */
export const ShotScreen: React.FC<{t: number; screen: 'pay' | 'tracker'}> = ({t, screen}) => {
	const push = 1 + t * 0.03;
	const mx = 110,
		my = 250,
		mw = 860,
		mh = 760;
	return (
		<g transform={`translate(540 760) scale(${push}) translate(-540 -760)`}>
			{/* wall */}
			<rect width={1080} height={1920} fill={C.wall} />
			{Array.from({length: 12}).map((_, i) => (
				<line key={i} x1={i * 100 + 40} y1={0} x2={i * 100 + 40} y2={1100} stroke="#e2cfa8" strokeWidth={10} />
			))}
			<FairyLights t={t} y={40} />
			{/* sticky notes around monitor */}
			{[
				[50, 330, C.ochre, -6],
				[60, 520, '#f2c230', 5],
				[985, 360, '#7dbb6a', 7],
				[975, 560, '#f29b8a', -4],
			].map(([x, y, c, r], i) => (
				<g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
					<rect x={-46} y={-46} width={92} height={92} fill={c as string} stroke={OL} strokeWidth={5} />
					<path d="M -28 -14 h 56 M -28 6 h 40 M -28 26 h 48" stroke={OL} strokeWidth={4} opacity={0.5} />
				</g>
			))}
			{/* desk */}
			<rect x={-20} y={1080} width={1120} height={860} fill={C.wood} stroke={OL} strokeWidth={OW} />
			{[1210, 1380, 1580, 1810].map((y, i) => (
				<line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={C.woodDark} strokeWidth={6} opacity={0.6} />
			))}
			{/* notebook + pen */}
			<g transform="translate(150 1330) rotate(-10)">
				<rect x={-110} y={-140} width={220} height={280} rx={10} fill={P.ui} stroke={OL} strokeWidth={OW} />
				<rect x={-110} y={-140} width={30} height={280} fill={C.red} stroke={OL} strokeWidth={5} />
				{Array.from({length: 6}).map((_, i) => (
					<line key={i} x1={-60} y1={-90 + i * 40} x2={80} y2={-90 + i * 40} stroke="#c9b89a" strokeWidth={4} />
				))}
				<text x={-56} y={-56} fontFamily={FONT} fontWeight={800} fontSize={26} fill={OL}>DAY 1</text>
				<text x={-56} y={-16} fontFamily={FONT} fontWeight={700} fontSize={22} fill={C.red}>−$40</text>
				<rect x={30} y={60} width={150} height={20} rx={8} fill={C.ochre} stroke={OL} strokeWidth={5} transform="rotate(-30 30 60)" />
			</g>
			{/* phone */}
			<g transform="translate(560 1450) rotate(6)">
				<rect x={-60} y={-110} width={120} height={220} rx={20} fill={P.bezel} stroke={OL} strokeWidth={OW} />
				<rect x={-46} y={-92} width={92} height={180} rx={10} fill={P.screenHi} />
				<rect x={-36} y={-70} width={72} height={34} rx={8} fill={P.ui} />
				<text x={0} y={-47} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={P.minus}>−$20</text>
				<rect x={-36} y={-26} width={72} height={34} rx={8} fill={P.ui} />
				<text x={0} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={P.minus}>−$20</text>
			</g>
			{/* cable */}
			<path d="M 380 1084 C 360 1200 430 1260 470 1340" stroke={OL} strokeWidth={14} fill="none" strokeLinecap="round" />
			<path d="M 380 1084 C 360 1200 430 1260 470 1340" stroke="#4a4f5c" strokeWidth={6} fill="none" strokeLinecap="round" />
			<rect width={1080} height={1080} fill={P.night} opacity={0.38} style={{mixBlendMode: 'multiply'}} />
			<rect y={1080} width={1080} height={840} fill={P.night} opacity={0.22} style={{mixBlendMode: 'multiply'}} />
			{/* monitor light spill on the desk */}
			<path d={`M ${mx} ${my + mh} L ${mx + mw} ${my + mh} L 1080 1200 L 0 1200 Z`} fill={P.glow} opacity={0.12} />
			{/* monitor stand */}
			<path d={`M 480 ${my + mh} L 600 ${my + mh} L 620 1060 L 460 1060 Z`} fill={P.bezel} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={380} y={1050} width={320} height={34} rx={12} fill={P.bezel} stroke={OL} strokeWidth={OW} />
			{/* monitor */}
			<rect x={mx - 26} y={my - 26} width={mw + 52} height={mh + 52} rx={30} fill={P.bezel} stroke={OL} strokeWidth={OW} />
			<svg x={mx} y={my} width={mw} height={mh} viewBox={`0 0 ${mw} ${mh}`}>
				{screen === 'pay' ? <PaymentScreen sw={mw} sh={mh} t={t} /> : <TrackerScreen sw={mw} sh={mh} t={t} />}
			</svg>
			<rect x={mx} y={my} width={mw} height={mh} fill="none" stroke={OL} strokeWidth={5} />
			{/* glass glint */}
			<path d={`M ${mx + 40} ${my + 10} L ${mx + 140} ${my + 10} L ${mx + 10} ${my + 170} L ${mx + 10} ${my + 60} Z`} fill="#fff" opacity={0.07} />
			{/* desk props */}
			<Mug x={170} y={1100} t={t} />
			<Plant x={930} y={1096} t={t} s={0.9} />
			{/* keyboard */}
			<g transform="translate(540 1135)">
				<rect x={-250} y={-34} width={500} height={70} rx={12} fill="#e8e2d6" stroke={OL} strokeWidth={OW} />
				{Array.from({length: 3}).map((_, r) =>
					Array.from({length: 12}).map((__, c) => <rect key={r + '-' + c} x={-232 + c * 39} y={-24 + r * 18} width={33} height={13} rx={3} fill="#cfc7b8" />),
				)}
			</g>

			{/* the hero from behind */}
			<HeroBack x={850} y={1560} s={1.3} t={t} />
		</g>
	);
};

/** Shot B: front reaction shot in the room, lit by the monitor. */
export const ShotFace: React.FC<{t: number; face: Face; look?: number}> = ({t, face, look = 0}) => {
	const push = 1.14 + t * 0.025;
	const sway = Math.sin(t * 0.8) * 6;
	return (
		<g transform={`translate(${540 + sway} 1180) scale(${push}) translate(-540 -1020)`}>
			{/* wall */}
			<rect width={1080} height={1920} fill={C.wall} />
			{Array.from({length: 12}).map((_, i) => (
				<line key={i} x1={i * 100 + 40} y1={0} x2={i * 100 + 40} y2={1300} stroke="#e2cfa8" strokeWidth={10} />
			))}
			<FairyLights t={t} y={30} />
			<NightWindow x={650} y={260} w={360} h={440} t={t} />
			{/* curtains */}
			<path d="M 610 220 Q 640 480 600 760 L 660 760 Q 690 480 650 220 Z" fill={C.red} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={590} y={210} width={460} height={20} rx={8} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			{/* poster */}
			<g transform="translate(90 250) rotate(-3)">
				<rect width={230} height={300} fill={P.ui} stroke={OL} strokeWidth={OW} />
				<rect x={20} y={20} width={190} height={190} fill={P.night} stroke={OL} strokeWidth={5} />
				<path d="M 115 50 C 145 80 150 130 135 170 L 95 170 C 80 130 85 80 115 50 Z" fill={C.white} stroke={OL} strokeWidth={5} />
				<circle cx={115} cy={110} r={14} fill="#8fa3bf" stroke={OL} strokeWidth={4} />
				<path d="M 105 172 q 10 30 20 0" fill={C.ochre} stroke={OL} strokeWidth={4} />
				<text x={115} y={262} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.red}>
					JUST START
				</text>
			</g>
			{/* shelf */}
			<rect x={40} y={720} width={420} height={24} rx={6} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<Books x={60} y={720} n={6} seed={2} />
			<Plant x={390} y={720} t={t} s={0.7} />
			<WallClock x={460} y={330} hour={23} minute={40} />
			{/* night tint on the room (the hero and desk stay lit by the monitor) */}
			<rect width={1080} height={1920} fill={P.night} opacity={0.4} style={{mixBlendMode: 'multiply'}} />
			{/* the hero, cut by the desk edge */}
			<clipPath id="aboveDesk">
				<rect x={0} y={0} width={1080} height={1306} />
			</clipPath>
			<g clipPath="url(#aboveDesk)">
				<Hero x={540} y={1640} s={1.25} face={face} look={look} armL={[38, -40]} armR={[38, -40]} />
			</g>
			{/* desk top + keyboard + hands on it */}
			<rect x={-20} y={1300} width={1120} height={70} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<g transform="translate(540 1338)">
				<rect x={-230} y={-24} width={460} height={50} rx={10} fill="#e8e2d6" stroke={OL} strokeWidth={6} />
				{Array.from({length: 2}).map((_, r) =>
					Array.from({length: 11}).map((__, c) => <rect key={r + '-' + c} x={-214 + c * 39} y={-14 + r * 17} width={33} height={12} rx={3} fill="#cfc7b8" />),
				)}
			</g>
			{[-1, 1].map((k) => {
				const tap = Math.max(0, Math.sin(t * 14 + k * 1.5)) * 6;
				return (
					<g key={k} transform={`translate(${540 + k * 150} ${1318 - tap})`}>
						<path d={`M ${k * 60} -40 L ${k * 10} -6`} stroke={OL} strokeWidth={64} strokeLinecap="round" />
						<path d={`M ${k * 60} -40 L ${k * 10} -6`} stroke={P.hoodie} strokeWidth={50} strokeLinecap="round" />
						<ellipse cx={0} cy={6} rx={34} ry={26} fill={C.skin} stroke={OL} strokeWidth={OW} />
					</g>
				);
			})}
			{/* phone */}
			<g transform="translate(830 1330) rotate(-8)">
				<rect x={-34} y={-22} width={68} height={44} rx={8} fill={P.bezel} stroke={OL} strokeWidth={5} />
				<rect x={-26} y={-15} width={52} height={30} rx={4} fill={P.screenHi} />
			</g>
			{/* desk front */}
			<rect x={-20} y={1370} width={1120} height={600} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			<rect x={80} y={1430} width={360} height={150} rx={14} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<rect x={640} y={1430} width={360} height={150} rx={14} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<rect x={220} y={1494} width={80} height={20} rx={8} fill={OL} />
			<rect x={780} y={1494} width={80} height={20} rx={8} fill={OL} />
			<Mug x={150} y={1330} t={t} s={0.9} />
			{/* desk lamp */}
			<g transform="translate(930 1330)">
				<ellipse cx={0} cy={-6} rx={60} ry={14} fill={OL} />
				<path d="M 0 -10 L -40 -170 L 30 -260" stroke={OL} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M 0 -10 L -40 -170 L 30 -260" stroke={C.ochre} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M 0 -300 L 90 -240 L 40 -190 Z" fill={C.ochre} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			</g>
			<path d="M 990 1070 L 800 1300 L 1080 1300 Z" fill="#ffd36a" opacity={0.16 + 0.02 * Math.sin(t * 9)} />
		</g>
	);
};

// ------------------------------------------------------------------ preview (2 trial frames for approval)
const SUB_A = timeWords('Двадцать долларов за ChatGPT,', 0.1, 1.9);
const SUB_B = timeWords('минус сорок долларов.', 0.0, 1.8);

export const Ai30Preview: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const first = frame < 60;
	const lt = first ? t : t - 2;
	return (
		<ShotCtx.Provider value={{t, dur: 2, scatter: 0}}>
			<AbsoluteFill style={{background: P.night}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					{first ? <ShotScreen t={lt} screen="pay" /> : <ShotFace t={lt} face="shock" />}
				</svg>
				<KaraokeLine words={first ? SUB_A : SUB_B} t={lt} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
