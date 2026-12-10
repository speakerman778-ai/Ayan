import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid as KidBase, KidProps, OL, Outfit, drift, kf} from '../antarctica/KidRig';
import {KidSide} from '../antarctica/KidSide';
import {Air, Dust} from '../gamer/Gamer1';
import data from './words.json';
import {Orlok, S096, Viy} from './Monsters';
import {Corridor, Door, Exterior, Gurney, Hall, Shower} from './Sets';

/* «Рулетка кошмаров», серия 1. Персонажи: общественное достояние, фольклор и SCP (CC BY-SA 3.0) */
export const ROUL1_SECONDS = data.total;
const TOTAL = data.total;
type Wd3 = [string, number, number];
const WORDS = data.words as unknown as Wd3[];
const T = (i: number) => WORDS[i][1];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
const G = 1600;

/* ---------- physics ---------- */
const IMPACTS: [number, number, number][] = [
	[15.5, 0.25, 540], [T(34), 0.15, 540], [T(45) + 0.1, 0.25, 540], [T(73), 1.2, 900], [T(78) + 0.05, 1.0, 300], [T(81) + 0.2, 1.2, 160], [T(85) + 0.1, 0.8, 760], [T(88) + 0.1, 1.0, 760], [T(91), 0.4, 900], [T(102), 0.5, 540],
];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);
const hitAt = (t: number, x: number, r = 400) => IMPACTS.reduce((a, [t0, k, ix]) => a + (Math.abs(ix - x) < r ? k * damp(t, t0, 22, 5) : 0), 0);
const CLOCK = {t: 0};
const Kid: React.FC<KidProps> = (p) => {
	const t = CLOCK.t;
	const sd = (p.seed ?? 1) * 1.7;
	const fl = hitAt(t, p.x);
	return <KidBase {...p} lean={(p.lean ?? 0) + Math.sin(t * 1.25 + sd) * 1.5 + fl * 4} headTilt={(p.headTilt ?? 0) + fl * 5} rootY={(p.rootY ?? 0) + Math.abs(fl) * 5} />;
};

/* ---------- the kid in the yellow raincoat ---------- */
const RAIN: Outfit = {kind: 'parka', top: '#f2c230', topSh: '#d4a420', pants: '#3a4a6a', pantsSh: '#2c3a56', shoe: '#c84a3a', shoeSh: '#a43a2c', hair: '#5a3a24', hairHi: '#7a5a3a', glove: '#f2c230'};
const BOY: Omit<KidProps, 'x' | 'y'> = {id: 'boy', s: 0.4, headS: 1.15, seed: 3, outfit: RAIN, headwear: 'pompom', hat: '#f2c230', hatSh: '#d4a420'};
const SPEED = 34; // px per radian of walk phase at s 0.4 (no foot slide)
const SideBoy: React.FC<{x0: number; t0: number; t: number; rate?: number; flip?: boolean; y?: number; until?: number}> = ({x0, t0, t, rate = 9, flip, y = G, until = 1e9}) => {
	const tt = Math.min(t, until);
	const ph = Math.max(0, tt - t0) * rate;
	const x = x0 + (flip ? -1 : 1) * ph * SPEED * 0.95;
	return <KidSide x={x} y={y} s={0.4} headS={1.15} outfit={RAIN} headwear="pompom" hat="#f2c230" hatSh="#d4a420" phase={ph} walk={t < until ? 1 : 0} flip={flip} look={0.7} lid={0.05} mouth="O" />;
};

/* ---------- characters (own drawings) ---------- */
/** Professor Van Helsing (Stoker's novel, 1897): elderly Dutch doctor, top hat, coat, stake & mallet. Kid rig + top hat. */
const VH_OUT: Outfit = {kind: 'jacket', accent: '#f2f0ea', accent2: '#3a2a20', top: '#3a3028', topSh: '#2a221c', pants: '#2a2a30', pantsSh: '#1c1c22', shoe: '#1c1c22', shoeSh: '#101014', hair: '#d8d4cc', hairHi: '#f2eee8'};
const Mallet: React.FC = () => (
	<g>
		<rect x={-8} y={-170} width={16} height={190} rx={4} fill="#8a5a36" stroke={OL} strokeWidth={4} />
		<rect x={-50} y={-210} width={100} height={56} rx={10} fill="#6a6a72" stroke={OL} strokeWidth={5} />
	</g>
);
const VanHelsing: React.FC<{x: number; y: number; t: number; swing?: number; look?: number; s?: number}> = ({x, y, t, swing = 0, look = 0.5, s = 0.52}) => {
	const P = {id: 'vh', s, headS: 1.0, seed: 41, old: true, glasses: true, outfit: VH_OUT, x, y} as KidProps;
	const hatY = y - s * 930 - Math.abs(hitAt(t, x)) * 4;
	return (
		<g>
			<Kid {...P} look={look} lid={0.15} brow={-0.7} mouth="X" turn={look > 0 ? 0.3 : -0.3} armR={[kf(swing, [[0, 150], [0.5, 170], [1, 40]]), kf(swing, [[0, 60], [1, 10]])]} hold={<Mallet />} holdRot={kf(swing, [[0, -20], [1, 100]])} armL={[30, 70]} handL="fist" lean={swing * 10} />
			<g transform={`translate(${x + 6} ${hatY}) rotate(${-4 + drift(t, 41, 2)})`}>
				<rect x={-110} y={-6} width={220} height={22} rx={8} fill="#1c1a20" stroke={OL} strokeWidth={5} />
				<rect x={-70} y={-170} width={140} height={170} rx={8} fill="#1c1a20" stroke={OL} strokeWidth={5} />
				<rect x={-70} y={-40} width={140} height={20} fill="#5a2a2a" />
			</g>
		</g>
	);
};

/* ---------- UI: wheels, cards, phone, FX ---------- */
type Hero = {n: number; name: string; sub: string; c: string; draw: (t: number) => React.ReactNode};
const PORTRAIT = (child: (t: number) => React.ReactNode) => child;
const NIGHT: Hero[] = [
	{n: 13, name: 'НОСФЕРАТУ', sub: 'граф Орлок', c: '#fa625b', draw: PORTRAIT((t) => <Orlok x={0} y={560} s={1} t={t} grin={1} />)},
	{n: 96, name: 'SCP-096', sub: 'Скромник', c: '#fa625b', draw: (t) => <S096 x={0} y={830} s={1} t={t} cover={0} />},
	{n: 0, name: 'СКРЫТЫЙ', sub: '???', c: '#fa625b', draw: () => <text x={0} y={60} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={200} fill="#fa625b">?</text>},
];
const SAVE: Hero[] = [{n: 7, name: 'ВАН ХЕЛЬСИНГ', sub: 'охотник на вампиров', c: '#7ab8ff', draw: (t) => <g transform="translate(0 -60)"><VanHelsing x={0} y={600} t={t} s={0.6} look={0} /></g>}];
const Card: React.FC<{x: number; y: number; h: Hero; t: number; k: number; hl?: number; w?: number}> = ({x, y, h, t, k, hl = 0, w = 260}) => {
	const hh = w * 1.3;
	const id = `cl${h.n}${Math.round(x)}${Math.round(y)}`;
	return (
		<g transform={`translate(${x} ${y}) scale(${k * (1 + hl * 0.12)})`} opacity={Math.min(1, k * 2)}>
			<defs>
				<clipPath id={id}>
					<rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={24} />
				</clipPath>
			</defs>
			<rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={24} fill="#0c0c14" />
			<g clipPath={`url(#${id})`}>
				<rect x={-w / 2} y={-hh / 2} width={w} height={hh} fill={h.c} opacity={0.18} />
				<g transform={`scale(${w / 520})`}>{h.draw(t)}</g>
				<rect x={-w / 2} y={hh / 2 - 90} width={w} height={90} fill="#0c0c14" opacity={0.85} />
			</g>
			<rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={24} fill="none" stroke={h.c} strokeWidth={hl ? 10 : 5} />
			<text x={0} y={hh / 2 - 44} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={w * 0.14} fill="#f2ece0">
				{h.name}
			</text>
			<text x={0} y={hh / 2 - 12} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={w * 0.09} fill={h.c}>
				{h.sub}
			</text>
			{h.n > 0 && (
				<text x={-w / 2 + 18} y={-hh / 2 + 50} fontFamily={COND} fontWeight={700} fontSize={44} fill={h.c}>
					{h.n}
				</text>
			)}
		</g>
	);
};
const Wheels: React.FC<{t: number; lt: number; outro?: boolean}> = ({t, lt, outro}) => {
	const spin = (a: number) => kf(lt, [[0, 0], [a, 1, 'out']]);
	const blue = spin(2.2);
	const red = spin(3.0);
	const half = (y0: number, c: string, title: string, p: number, items: Hero[], at: number[]) => (
		<g>
			<rect x={0} y={y0} width={1080} height={960} fill={c} />
			<rect x={0} y={y0} width={1080} height={960} fill="url(#vig)" />
			<text x={540} y={y0 + 130} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={96} fill="#f2ece0" stroke={OL} strokeWidth={3}>
				{title}
			</text>
			{/* the spinning strip of mystery cards */}
			<g>
				{Array.from({length: 9}).map((_, i) => {
					const pos = ((i * 230 - p * 230 * 14) % (230 * 9) + 230 * 9) % (230 * 9) - 230 * 4;
					return (
						<g key={i} transform={`translate(${540 + pos} ${y0 + 470})`} opacity={1 - Math.min(0.85, Math.abs(pos) / 900)}>
							<rect x={-95} y={-125} width={190} height={250} rx={20} fill="#0c0c14" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={4} />
							<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#ffffff" opacity={0.35}>
								?
							</text>
						</g>
					);
				})}
			</g>
			{items.map((h, i) => (
				<Card key={h.name} x={items.length === 1 ? 540 : 230 + i * 310} y={y0 + 480} h={h} t={t} k={ramp(lt, at[i], at[i] + 0.25)} hl={lt > at[i] && lt < at[i] + 0.4 ? 1 : 0} w={items.length === 1 ? 330 : 280} />
			))}
			<path d={`M 540 ${y0 + 290} l -26 -40 l 52 0 z`} fill="#f2ece0" />
		</g>
	);
	return (
		<g>
			<defs>
				<radialGradient id="vig">
					<stop offset="0.5" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#000" stopOpacity={0.6} />
				</radialGradient>
			</defs>
			{half(0, '#14307a', 'СПАСИТЕЛИ', outro ? lt / 4 : blue, outro ? [] : SAVE, [2.2])}
			{half(960, '#7a1414', 'КОШМАРЫ', outro ? lt / 3 : red, outro ? [] : NIGHT, [3.0, 3.25, 3.5])}
			<circle cx={540} cy={960} r={70} fill="#0c0c14" stroke="#f2ece0" strokeWidth={6} />
			<text x={540} y={984} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#f2ece0">
				VS
			</text>
			
		</g>
	);
};
const Phone: React.FC<{t: number; lt: number}> = ({t, lt}) => {
	const msg = ramp(t, T(13) - 0.1, T(13) + 0.2);
	return (
		<g>
			<rect x={0} y={0} width={1080} height={1920} fill="#08080c" />
			<g transform={`translate(540 ${980 + Math.sin(t * 1.3) * 8}) rotate(${Math.sin(t * 0.9) * 2})`}>
				<rect x={-300} y={-560} width={600} height={1120} rx={70} fill="#141418" stroke="#2a2a30" strokeWidth={14} />
				<rect x={-270} y={-520} width={540} height={1040} rx={50} fill="#1a2040" />
				<text x={0} y={-260} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={200} fill="#f2ece0">
					1:20
				</text>
				<text x={0} y={-180} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#a8b0c8">
					пятница, ночь
				</text>
				<g opacity={msg} transform={`translate(0 ${-40 + (1 - msg) * -40})`}>
					<rect x={-240} y={0} width={480} height={170} rx={30} fill="#e8e8f0" />
					<circle cx={-180} cy={60} r={34} fill="#2a2a30" />
					<text x={-130} y={52} fontFamily={COND} fontWeight={700} fontSize={34} fill="#14141a">
						Неизвестный
					</text>
					<text x={-130} y={96} fontFamily={COND} fontWeight={700} fontSize={30} fill="#3a3a44">
						Приходи в психбольницу
					</text>
					<text x={-130} y={134} fontFamily={COND} fontWeight={700} fontSize={30} fill="#3a3a44">
						номер 7
					</text>
				</g>
			</g>
			{/* hand */}
			<path d="M 260 1920 L 290 1380 Q 300 1330 350 1340 L 380 1500 L 700 1500 L 730 1340 Q 780 1330 790 1380 L 820 1920 Z" fill="#efbe96" stroke={OL} strokeWidth={8} />
			<path d="M 260 1920 L 250 1700 L 830 1700 L 820 1920 Z" fill="#f2c230" stroke={OL} strokeWidth={8} />
			<g opacity={lt}>{null}</g>
		</g>
	);
};
const Boom: React.FC<{t: number; at: number; x: number; y: number; text: string; c?: string}> = ({t, at, x, y, text, c = '#fbd75e'}) => {
	const a = t - at;
	if (a < 0 || a > 1.0) return null;
	const sc = kf(a, [[0, 0.3], [0.12, 1.15, 'out'], [0.25, 1]]);
	return (
		<g transform={`translate(${x} ${y}) rotate(-8) scale(${sc})`} opacity={1 - ramp(a, 0.8, 1.0)}>
			<path d="M -190 -70 L -120 -110 L -60 -80 L 0 -130 L 60 -80 L 130 -110 L 190 -60 L 160 0 L 200 60 L 120 80 L 60 120 L 0 90 L -70 130 L -130 80 L -200 60 L -160 0 Z" fill={c} stroke={OL} strokeWidth={8} />
			<text x={0} y={24} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={84} fill="#14141a">
				{text}
			</text>
		</g>
	);
};
const NameTag: React.FC<{t: number; at: number; name: string; sub: string; c: string; until?: number}> = ({t, at, name, sub, c, until = 1e9}) => {
	if (t < at || t > until) return null;
	const k = kf(t, [[at, 0], [at + 0.25, 1, 'out']]);
	return (
		<g transform={`translate(${540 - (1 - k) * 600} 330)`} opacity={k}>
			<rect x={-360} y={-90} width={720} height={170} rx={20} fill="#0c0c14" opacity={0.85} stroke={c} strokeWidth={6} />
			<text x={0} y={10} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={90} fill={c}>
				{name}
			</text>
			<text x={0} y={62} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#f2ece0">
				{sub}
			</text>
		</g>
	);
};
const Big: React.FC<{t: number; at: number; text: string; c?: string; until?: number; size?: number}> = ({t, at, text, c = '#f2ece0', until = 1e9, size = 96}) => {
	if (t < at || t > until) return null;
	const sc = 1.3 - 0.3 * kf(t, [[at, 0], [at + 0.2, 1, 'out']]);
	return (
		<g transform={`translate(540 330) scale(${sc})`}>
			<text x={4} y={5} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill="#000" opacity={0.5}>
				{text}
			</text>
			<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill={c}>
				{text}
			</text>
		</g>
	);
};

const Banner: React.FC<{t: number; at?: number; until?: number; text?: string; c?: string}> = ({t, at = 0, until = 1e9, text = 'РУЛЕТКА КОШМАРОВ', c = '#fbd75e'}) => {
	if (t < at || t > until) return null;
	const k = kf(t, [[at, 0], [at + 0.2, 1, 'out']]);
	return (
		<g transform={`translate(540 960) scale(${0.6 + 0.4 * k})`} opacity={k}>
			<rect x={-520} y={-110} width={1040} height={200} fill="#0c0c14" opacity={0.92} stroke={c} strokeWidth={8} />
			<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill={c}>
				{text}
			</text>
		</g>
	);
};

/* ---------- shots ---------- */
type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; screen?: boolean; air?: boolean};
const FRIGHT: Partial<KidProps> = {lid: 0, brow: 0.8, mouth: 'O'};
const SHOTS: Shot[] = [
	{t0: 0, screen: true, cam: [540, 960, 1], draw: (t, lt) => <Wheels t={t} lt={lt} />, over: (t) => <Banner t={t} until={1.9} />},
	{t0: T(9) - 0.25, screen: true, cam: [540, 960, 1], draw: (t, lt) => <Phone t={t} lt={lt} />},
	{
		t0: T(21) - 0.25,
		air: true,
		cam: (lt) => [kf(lt, [[0, 440], [2.2, 540]]), kf(lt, [[0, 1150], [3.4, 1300]]), kf(lt, [[0, 1.0], [3.4, 1.35]])],
		draw: (t) => (
			<Exterior t={t} door={ramp(t, T(24) - 0.1, T(24) + 0.6)}>
				<SideBoy x0={60} t0={T(21) - 0.25} t={t} until={T(24) - 0.15} />
			</Exterior>
		),
	},
	{
		t0: T(26) - 0.2,
		cam: (lt) => (lt < 2.6 ? [540, 1300, 1.0] : [540, 1150, kf(lt, [[2.6, 1.6], [4.6, 2.0]])]),
		draw: (t) => (
			<Corridor
				t={t}
				flick={1}
				far={
					<g>
						<Gurney x={540} y={1180} s={0.4} />
						<Orlok x={540} y={1120} s={0.4} t={t} sit wave={t > T(33) ? 1 : 0} />
					</g>
				}
			>
				{t < T(26) + 2.3 && <Kid {...BOY} x={330} y={1880} s={0.42} look={0.5} lookY={-0.3} {...FRIGHT} turn={0.35} lean={-3 - ramp(t, T(33), T(34)) * 4} legL={t > T(33) ? [-14, 10] : [-6, 6]} armL={[30, 120]} armR={[30, 120]} handL="fist" handR="fist" />}
			</Corridor>
		),
	},
	{
		t0: T(36) - 0.15,
		cam: (lt) => [540, kf(lt, [[0, 1020], [1.8, 980]]), kf(lt, [[0, 1.3], [1.8, 1.5]])],
		draw: (t) => (
			<Corridor t={t} flick={1}>
				<Gurney x={540} y={1700} s={1.2} />
				<Orlok x={540} y={1520} s={1.0} t={t} sit wave={0.6} grin={1} claws={ramp(t, T(37), T(38))} />
			</Corridor>
		),
		over: (t) => <NameTag t={t} at={T(36)} name="НОСФЕРАТУ" sub="граф Орлок · кошмар №1" c="#fa625b" />,
	},
	{
		t0: T(39) - 0.15,
		air: true,
		cam: (lt) => [kf(lt, [[0, 380], [1.7, 760]]), 1250, 1.25],
		draw: (t) => (
			<Hall t={t} dark={0.25}>
				<SideBoy x0={200} t0={T(39) - 0.15} t={t} rate={13} />
				<Orlok x={kf(t, [[T(39) - 0.2, 0], [T(43), 560]])} y={G} s={0.85} t={t} claws={1} grin={1} />
			</Hall>
		),
	},
	{
		t0: T(43) - 0.1,
		cam: (lt) => (lt < 2.6 ? [500, 1150, 1.05] : [780, 1000, kf(lt, [[2.6, 1.4], [5.1, 1.7]])]),
		draw: (t) => {
			const step = ramp(t, T(47) - 0.2, T(49) + 0.4);
			return (
				<Shower
					t={t}
					water={ramp(t, T(45), T(45) + 0.4)}
					glass={<S096 x={kf(step, [[0, 1180], [1, 820]])} y={G} s={0.95} t={t} cover={1} />}
				>
					<Kid {...BOY} x={260} y={G} look={0.8} {...FRIGHT} turn={0.4} armL={[150, 30]} armR={[100, 60]} rootY={t > T(45) && t < T(45) + 0.4 ? 30 : 0} />
				</Shower>
			);
		},
	},
	{
		t0: T(50) - 0.1,
		cam: (lt) => [540, kf(lt, [[0, 900], [1.6, 820]]), kf(lt, [[0, 1.5], [1.6, 1.9]])],
		draw: (t) => (
			<Shower t={t} water={1}>
				<S096 x={540} y={G + 80} s={1.0} t={t} cover={1 - ramp(t, T(51), T(51) + 0.2) * 0.3} rage={0} />
			</Shower>
		),
		over: (t) => <NameTag t={t} at={T(50)} name="SCP-096" sub="Скромник · кошмар №2" c="#fa625b" />,
	},
	{
		t0: T(52) - 0.1,
		air: true,
		cam: (lt) => (lt < 3.6 ? [kf(lt, [[0, 300], [1.8, 540]]), 1250, 1.2] : [540, kf(lt, [[3.6, 1100], [6.6, 1000]]), kf(lt, [[3.6, 1.2], [6.6, 1.5]])]),
		draw: (t) => {
			const emerge = ramp(t, T(61), T(64) + 0.4);
			return (
				<Hall t={t} dark={0.35}>
					<g transform={`translate(0 ${(1 - emerge) * 120})`}>
						<Viy x={540} y={G - 20} s={0.85} t={t} alpha={emerge} lids={0} />
					</g>
					{t < T(57) ? <SideBoy x0={-80} t0={T(52) - 0.1} t={t} rate={13} until={T(56)} /> : <Kid {...BOY} x={kf(t, [[T(61), 360], [T(64), 260]])} y={G + 120} look={0.7} lookY={-0.3} {...FRIGHT} turn={0.4} armL={[30, 120]} armR={[30, 120]} legL={t > T(61) && t < T(64) ? [-10 + Math.sin(t * 9) * 12, 10] : [-6, 6]} legR={t > T(61) && t < T(64) ? [10 - Math.sin(t * 9) * 12, 10] : [6, 6]} />}
				</Hall>
			);
		},
		over: (t) => <NameTag t={t} at={T(64)} name="ВИЙ" sub="скрытый кошмар" c="#fa625b" />,
	},
	{
		t0: T(65) - 0.1,
		cam: (lt) => [540, kf(lt, [[0, 1250], [2.8, 1150]]), kf(lt, [[0, 1.0], [2.8, 1.25]])],
		draw: (t) => (
			<Hall t={t} dark={0.45}>
				<Viy x={540} y={G - 60} s={0.55} t={t} />
				<Orlok x={170} y={G + 40} s={0.75} t={t} claws={1} grin={1} />
				<S096 x={900} y={G + 40} s={0.72} t={t} cover={0.8} />
				<Kid {...BOY} x={540} y={G + 200} s={0.42} look={Math.sin(t * 2.5) * 0.9} {...FRIGHT} turn={Math.sin(t * 2.5) * 0.3} armL={[30, 120]} armR={[30, 120]} rootY={Math.abs(Math.sin(t * 20)) * 3} />
			</Hall>
		),
		over: (t) => <Big t={t} at={T(65)} text="3 ПРОТИВ 1" c="#fa625b" />,
	},
	{
		t0: T(70) - 0.15,
		cam: (lt) => (lt < 3.2 ? [780, 1250, kf(lt, [[0, 1.1], [3.2, 1.3]])] : [800, 1200, 1.5]),
		draw: (t) => {
			const fly = ramp(t, T(73) - 0.05, T(73) + 0.6);
			const enter = ramp(t, T(76) - 0.4, T(77));
			return (
				<Hall t={t} dark={0.4 - fly * 0.25}>
					<Door t={t} fly={fly} />
					{fly > 0 && <VanHelsing x={kf(enter, [[0, 1010], [1, 820]])} y={G} t={t} look={-0.6} />}
					<Kid {...BOY} x={280} y={G + 100} look={0.8} lookY={-0.2} lid={0} brow={0.6} mouth={fly > 0 ? 'smile' : 'O'} turn={0.4} />
				</Hall>
			);
		},
		over: (t) => <NameTag t={t} at={T(76)} name="ВАН ХЕЛЬСИНГ" sub="охотник на вампиров · спаситель" c="#7ab8ff" />,
	},
	{
		t0: T(78) - 0.3,
		cam: (lt) => (lt < 1.0 ? [480, 1250, 1.5] : [300, 1250, kf(lt, [[1.0, 1.3], [2.9, 1.15]])]),
		draw: (t) => {
			const sw = ramp(t, T(78) - 0.2, T(78) + 0.05);
			const fly = ramp(t, T(78) + 0.05, T(81) + 0.2);
			const ox = kf(fly, [[0, 440], [1, 170]]);
			const crack = ramp(t, T(81) + 0.2, T(81) + 0.4);
			return (
				<Hall t={t} dark={0.2} crack={crack}>
					<Orlok x={ox} y={G - Math.sin(fly * Math.PI) * 160} s={0.85} t={t} rot={-fly * 30} grin={0} claws={1 - fly} />
					<VanHelsing x={640} y={G} t={t} swing={sw} look={-0.6} />
					<Dust t={t} puffs={[[T(81) + 0.2, 170, 1100, 0.8], [T(81) + 0.3, 200, G, 0.5]]} c="#6a6a6a" />
				</Hall>
			);
		},
		over: (t) => (
			<g>
				<Boom t={t} at={T(78)} x={540} y={700} text="УДАР!" />
				<Boom t={t} at={T(81) + 0.2} x={360} y={900} text="БАМ!" c="#fa625b" />
			</g>
		),
	},
	{
		t0: T(84) - 0.1,
		cam: (lt) => [760, kf(lt, [[0, 1150], [2.9, 1100]]), kf(lt, [[0, 1.2], [2.9, 1.35]])],
		draw: (t) => {
			const rip = ramp(t, T(85), T(86));
			const back = ramp(t, T(88) - 0.2, T(88) + 0.15);
			const pipeAng = kf(t, [[T(85), 0], [T(86), -70], [T(88) - 0.2, -90], [T(88) + 0.15, 20]]);
			const hit = t > T(88) + 0.15;
			return (
				<Hall t={t} dark={0.25} pipe={rip}>
					<S096 x={kf(back, [[0, 820], [1, 900]]) + (hit ? (t - T(88)) * 120 : 0)} y={G} s={0.82} t={t} cover={0} rage={1 - (hit ? ramp(t, T(88) + 0.15, T(88) + 0.6) : 0)} rot={hit ? -ramp(t, T(88) + 0.15, T(88) + 0.5) * -25 : 0} />
					<g transform={`rotate(${pipeAng} 760 1016)`}>
						<rect x={760} y={1000} width={rip * 260} height={30} fill="#6a6e74" stroke={OL} strokeWidth={4} />
					</g>
					<VanHelsing x={460} y={G} t={t} swing={0} look={0.6} />
				</Hall>
			);
		},
		over: (t) => <Boom t={t} at={T(88) + 0.15} x={700} y={700} text="ДЗЫНЬ!" c="#9ad0ff" />,
	},
	{
		t0: T(91) - 0.1,
		cam: (lt) => (lt < 2.5 ? [540, 1200, 1.2] : [540, 1050, kf(lt, [[2.5, 1.5], [4.6, 2.1]])]),
		draw: (t) => {
			const back = ramp(t, T(91), T(94) + 0.4);
			return (
				<Hall t={t} dark={0.25 + back * 0.3}>
					<Viy x={540} y={G - 40 - back * 60} s={0.8 - back * 0.25} t={t} alpha={1 - back * 0.55} eyes={t > T(95) ? 1 : 0} lids={t > T(95) ? ramp(t, T(95), T(97)) : 0} />
				</Hall>
			);
		},
	},
	{t0: T(99) - 0.15, screen: true, cam: [540, 960, 1], draw: (t, lt) => <Wheels t={t} lt={lt} outro />, over: (t) => <g><Banner t={t} at={T(99)} until={T(102) - 0.05} text="КТО СЛЕДУЮЩИЙ?" /><Banner t={t} at={T(102)} text="ПИШИ НОМЕР!" c="#fa625b" /></g>},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};
type Wd = {text: string; start: number; end: number};
const PHRASES: Wd[][] = (() => {
	const out: Wd[][] = [];
	let cur: Wd[] = [];
	WORDS.forEach(([w, a, b], i) => {
		cur.push({text: w, start: a, end: b});
		if (i === WORDS.length - 1 || /[.?!:…»]$/.test(w) || cur.length >= 4) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const HOT: Record<string, string> = {'КОШМАРА.': '#fa625b', 'СКРЫТЫЙ.': '#fa625b', 'СПАСИТЕЛЬ.': '#7ab8ff', 'СПАСИТЕЛЬ': '#7ab8ff', 'ПСИХБОЛЬНИЦУ': '#fbd75e', 'МАШЕТ': '#fa625b', 'КОШМАР.': '#fa625b', 'СИЛУЭТ.': '#fa625b', 'ЦЕПИ.': '#fbd75e', 'ОДИН.': '#fa625b', 'УДАР!': '#fbd75e', 'СТЕНУ.': '#fbd75e', 'ТРУБУ': '#9ad0ff', 'ВЕРНЁТСЯ.': '#fa625b', 'НОМЕР': '#fbd75e'};
const Subs: React.FC<{t: number; y?: number}> = ({t, y = 1408}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	if (t > ph[ph.length - 1].end + 0.5) return null;
	return <SoftSubs words={ph.map((w) => ({...w, text: w.text.toUpperCase()}))} t={t} y={y} hot={HOT} strong />;
};

export const Roul1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	CLOCK.t = t;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#06060a'}}>
			<CondFont />
			<Audio src={staticFile('roul/soundtrack1.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<defs>
					<filter id="frost">
						<feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.16  0 0 0 0 0.18  0 0 0 1 0" />
						<feGaussianBlur stdDeviation="12" />
					</filter>
				</defs>
				<g transform={`translate(${540 + q * 14} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.air && <Air t={t} tint="#c8d8e8" />}
				{!shot.screen && <Grade k={1} />}
				{shot.over?.(t, lt)}
				<CutFlash t={t} at={shot.t0} />
			</svg>
			<Subs t={t} y={shot.screen && shot.t0 !== SHOTS[1].t0 ? 1720 : 1408} />
		</AbsoluteFill>
	);
};
