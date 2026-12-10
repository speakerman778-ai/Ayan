import React from 'react';
import {COND} from '../antarctica/Dusk';
import {Kid as KidBase, KidProps, OL, Outfit, drift, kf} from '../antarctica/KidRig';
import {Orlok, S096} from './_MonstersC';
import data from './words.json';

/* «Рулетка кошмаров»: колёса, карточки, телефон, Ван Хельсинг, вспышки-надписи. Всё рисуется кодом. */
type Wd3 = [string, number, number];
const WORDS = data.words as unknown as Wd3[];
const T = (i: number) => WORDS[i][1];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const pt = (a: number, r: number) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r] as const;

/* ======================= Van Helsing (Stoker, 1897) ======================= */
const VH_OUT: Outfit = {kind: 'cardigan', accent: '#efe9dc', accent2: '#c9a24a', top: '#1f1d24', topSh: '#141318', pants: '#2b2a30', pantsSh: '#1d1c22', shoe: '#17161a', shoeSh: '#0c0b0e', hair: '#cfcbc2', hairHi: '#f2efe8'};
const WOOD = '#9a6a3e';
const WOOD_SH = '#6e4826';
/** Wooden mallet: grained handle, iron-banded head. Origin = grip. */
export const Mallet: React.FC = () => (
	<g>
		<rect x={-9} y={-175} width={18} height={205} rx={6} fill={WOOD} stroke={OL} strokeWidth={4} />
		<path d="M -3 -160 q 4 40 0 80 q -4 40 0 90" stroke={WOOD_SH} strokeWidth={2.5} fill="none" />
		{[0, 14].map((d) => (
			<rect key={d} x={-11} y={-6 + d} width={22} height={7} rx={2} fill="#3a2a1e" />
		))}
		<g transform="translate(0 -196)">
			<rect x={-62} y={-30} width={124} height={62} rx={12} fill="#8a5a32" stroke={OL} strokeWidth={5} />
			<path d="M -50 -18 q 30 8 60 0 q 20 -6 38 2 M -52 4 q 24 6 50 0 q 26 -6 48 4 M -48 20 q 30 4 90 -2" stroke="#6a4224" strokeWidth={2.5} fill="none" />
			{[-46, 46].map((d) => (
				<g key={d}>
					<rect x={d - 9} y={-33} width={18} height={68} rx={3} fill="#5c5f66" stroke={OL} strokeWidth={3.5} />
					<circle cx={d} cy={-18} r={3.2} fill="#a4a8b0" />
					<circle cx={d} cy={18} r={3.2} fill="#a4a8b0" />
				</g>
			))}
			<path d="M -36 -24 L 30 -24" stroke="#c89a68" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
		</g>
	</g>
);
const Stake: React.FC<{len?: number}> = ({len = 190}) => (
	<g>
		<path d={`M -11 0 L 11 0 L 9 ${len - 46} L 0 ${len} L -9 ${len - 46} Z`} fill="#b48452" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		<path d={`M -3 8 L -2 ${len - 50} M 4 20 L 3 ${len - 60}`} stroke="#8a5e34" strokeWidth={2.4} />
		<path d={`M -9 ${len - 46} L 0 ${len} L 2 ${len - 46}`} fill="#d6a874" opacity={0.7} />
		<rect x={-12} y={-6} width={24} height={14} rx={3} fill="#7a5230" stroke={OL} strokeWidth={3} />
	</g>
);
/** Leather Gladstone bag; origin = handle top */
const DocBag: React.FC<{t: number}> = ({t}) => (
	<g transform={`rotate(${Math.sin(t * 2.1) * 3})`}>
		<path d="M -34 8 Q -36 -26 0 -28 Q 36 -26 34 8" stroke="#3a2214" strokeWidth={12} fill="none" strokeLinecap="round" />
		<path d="M -34 8 Q -36 -26 0 -28 Q 36 -26 34 8" stroke="#6a4024" strokeWidth={6} fill="none" strokeLinecap="round" />
		<path d="M -110 30 Q -118 160 -96 180 L 96 180 Q 118 160 110 30 Q 0 0 -110 30 Z" fill="#5a321c" stroke={OL} strokeWidth={5} />
		<path d="M -112 34 Q 0 6 112 34 L 104 62 Q 0 34 -104 62 Z" fill="#6e3e22" stroke={OL} strokeWidth={4} />
		<rect x={-110} y={56} width={220} height={6} fill="#3e2212" opacity={0.6} />
		{[-70, 70].map((d) => (
			<g key={d}>
				<rect x={d - 9} y={40} width={18} height={140} fill="#4a2814" />
				<rect x={d - 12} y={96} width={24} height={18} rx={3} fill="#c9a24a" stroke={OL} strokeWidth={3} />
			</g>
		))}
		<rect x={-20} y={30} width={40} height={30} rx={5} fill="#c9a24a" stroke={OL} strokeWidth={3} />
		<circle cx={0} cy={45} r={5} fill="#6a5020" />
		<path d="M -96 170 L 96 170" stroke="#3a2010" strokeWidth={3} strokeDasharray="8 6" />
		<path d="M -90 80 Q -94 130 -84 160" stroke="#8a5634" strokeWidth={5} fill="none" opacity={0.6} />
	</g>
);
export const VanHelsing: React.FC<{x: number; y: number; t: number; swing?: number; look?: number; s?: number}> = ({x, y, t, swing = 0, look = 0.5, s = 0.52}) => {
	const legL: [number, number] = [-6 - swing * 4, 6];
	const legR: [number, number] = [6 + swing * 6, 6 + swing * 10];
	// replicate the rig's hip height so overlays sit on the torso
	const legY = (l: [number, number]) => Math.cos((l[0] * Math.PI) / 180) * 140 + Math.cos(((l[0] - l[1]) * Math.PI) / 180) * 130;
	const up = -36 - Math.max(legY(legL), legY(legR)) + 350;
	const lean = swing * 10 + Math.sin(t * 1.25 + 4) * 1.5;
	const tilt = Math.sin(t * 0.9 + 2) * 2 + (look > 0 ? 3 : -3);
	const armL: [number, number] = [8 + Math.sin(t * 1.7) * 2, 4];
	// left wrist (bag handle) in torso space, same maths as the rig
	const sh = -640;
	const a0 = (-armL[0] * Math.PI) / 180;
	const ex = -92 + Math.sin(a0) * 132;
	const ey = sh + Math.cos(a0) * 132;
	const a1 = (-(armL[0] - armL[1]) * Math.PI) / 180;
	const wx = ex + Math.sin(a1) * 120;
	const wy = ey + Math.cos(a1) * 120;
	const P = {id: 'vh', s, headS: 1.0, seed: 41, old: true, glasses: true, outfit: VH_OUT, x, y, breathe: false} as KidProps;
	const brim = -948;
	return (
		<g>
			{/* frock-coat skirts behind the legs */}
			<g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${up}) rotate(${lean} 0 -360)`}>
				<path d={`M -118 -400 Q -150 -240 ${-150 - swing * 10} -150 L -30 -160 L -20 -380 Z`} fill="#1a181e" stroke={OL} strokeWidth={6} />
				<path d={`M 118 -400 Q 150 -240 ${150 + Math.sin(t * 2) * 6} -150 L 30 -160 L 20 -380 Z`} fill="#1a181e" stroke={OL} strokeWidth={6} />
				<path d="M -128 -300 Q -136 -220 -132 -170 M 128 -300 Q 136 -220 132 -170" stroke="#2c2a32" strokeWidth={5} fill="none" />
			</g>
			<KidBase
				{...P}
				look={look}
				lid={0.18}
				brow={-0.6}
				mouth="X"
				turn={look > 0 ? 0.3 : -0.3}
				lean={lean}
				headTilt={tilt}
				legL={legL}
				legR={legR}
				armL={armL}
				handL="fist"
				armR={[kf(swing, [[0, 150], [0.5, 172], [1, 40]]), kf(swing, [[0, 60], [1, 10]])]}
				hold={<Mallet />}
				holdRot={kf(swing, [[0, -20], [1, 100]])}
			/>
			<g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${up}) rotate(${lean} 0 -360)`}>
				{/* waistcoat */}
				<path d="M -42 -688 L 42 -688 L 40 -400 L 0 -372 L -40 -400 Z" fill="#4a1c24" stroke={OL} strokeWidth={4} />
				<path d="M -42 -688 L 42 -688 L 40 -400 L 0 -372 L -40 -400 Z" fill="url(#vhSatin)" opacity={0.5} />
				{[-600, -555, -510, -465, -420].map((yy) => (
					<circle key={yy} cx={0} cy={yy} r={5.5} fill="#d6b45a" stroke={OL} strokeWidth={2} />
				))}
				{/* shirt + cravat with pearl pin */}
				<path d="M -30 -690 L 30 -690 L 0 -628 Z" fill="#f2ede2" stroke={OL} strokeWidth={3.5} />
				<path d="M -26 -690 L -8 -664 M 26 -690 L 8 -664" stroke="#d8d2c4" strokeWidth={3} />
				<path d="M -16 -676 Q 0 -688 16 -676 L 22 -640 Q 0 -620 -22 -640 Z" fill="#2a2a34" stroke={OL} strokeWidth={3.5} />
				<path d="M -14 -664 Q 0 -652 14 -664" stroke="#4a4a58" strokeWidth={3} fill="none" />
				<circle cx={0} cy={-650} r={5} fill="#f6f2ea" stroke={OL} strokeWidth={1.6} />
				{/* coat lapels (satin, peaked) */}
				<path d="M -44 -692 L -86 -690 L -100 -640 L -76 -620 L -88 -598 L -46 -500 Z" fill="#2a2830" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				<path d="M 44 -692 L 86 -690 L 100 -640 L 76 -620 L 88 -598 L 46 -500 Z" fill="#2a2830" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				<path d="M -60 -680 L -76 -626 M 60 -680 L 76 -626" stroke="#45434e" strokeWidth={4} />
				<path d="M -46 -500 L -50 -370 M 46 -500 L 50 -370" stroke={OL} strokeWidth={4} />
				{/* buttonhole flower-less: tiny silver pin on lapel */}
				<circle cx={-82} cy={-650} r={4} fill="#b8bcc4" />
				{/* watch chain and fob */}
				<path d="M 0 -510 Q 22 -478 40 -488" stroke="#e0bf5e" strokeWidth={4} fill="none" strokeDasharray="5 3" />
				<circle cx={42} cy={-486} r={7} fill="#e8c86a" stroke={OL} strokeWidth={2.4} />
				<path d="M -20 -466 L -34 -466" stroke="#7a2a30" strokeWidth={3} />
				{/* breast pocket with folded paper (notes) */}
				<rect x={52} y={-610} width={40} height={10} fill="#141318" stroke={OL} strokeWidth={2.6} />
				<path d="M 60 -610 L 64 -632 L 84 -630 L 82 -610 Z" fill="#efe6d0" stroke={OL} strokeWidth={2.6} />
				{/* coat pocket with stake */}
				<g transform="translate(-80 -470) rotate(-14)">
					<Stake len={170} />
				</g>
				<rect x={-112} y={-440} width={64} height={16} rx={3} fill="#151419" stroke={OL} strokeWidth={3} />
				{/* bag in the left hand */}
				<g transform={`translate(${wx} ${wy + 18}) scale(0.62)`}>
					<DocBag t={t} />
				</g>
				{/* head-space: sideburns + top hat */}
				<g transform={`rotate(${tilt} 0 -684)`}>
					{[-1, 1].map((d) => (
						<path key={d} d={`M ${d * 124} -846 Q ${d * 150} -790 ${d * 132} -722 Q ${d * 120} -700 ${d * 104} -720 Q ${d * 116} -780 ${d * 104} -836 Z`} fill="#d8d4cc" stroke={OL} strokeWidth={3.5} />
					))}
					<g transform={`translate(${(look > 0 ? 0.3 : -0.3) * 6} ${brim}) rotate(${-3 + drift(t, 41, 1.5)})`}>
						<ellipse cx={0} cy={4} rx={170} ry={26} fill="#141318" stroke={OL} strokeWidth={5} />
						<path d="M -112 0 L -104 -226 Q 0 -246 104 -226 L 112 0 Q 0 16 -112 0 Z" fill="#1c1a22" stroke={OL} strokeWidth={5} />
						<path d="M -104 -226 Q 0 -206 104 -226 Q 0 -246 -104 -226 Z" fill="#26242c" stroke={OL} strokeWidth={4} />
						<path d="M -110 -34 Q 0 -20 110 -34 L 111 -6 Q 0 8 -111 -6 Z" fill="#4a1c24" />
						<rect x={58} y={-34} width={18} height={30} fill="#5a2830" stroke={OL} strokeWidth={2} />
						<path d="M -70 -214 Q -78 -120 -72 -42" stroke="#3c3a46" strokeWidth={10} fill="none" opacity={0.8} strokeLinecap="round" />
						<path d="M 30 -200 q 6 10 0 18" stroke="#2c2a34" strokeWidth={4} fill="none" />
					</g>
				</g>
			</g>
			<defs>
				<linearGradient id="vhSatin" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity={0.25} />
					<stop offset="0.5" stopColor="#ffffff" stopOpacity={0} />
					<stop offset="1" stopColor="#000" stopOpacity={0.3} />
				</linearGradient>
			</defs>
		</g>
	);
};

/* ======================= cards ======================= */
export type Hero = {n: number; name: string; sub: string; c: string; draw: (t: number) => React.ReactNode};
const Skull: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#f2ece0'}) => (
	<g transform={`scale(${s})`}>
		<path d="M -16 4 Q -20 -22 0 -24 Q 20 -22 16 4 L 10 8 L 10 16 L -10 16 L -10 8 Z" fill={c} stroke={OL} strokeWidth={2.5} />
		<circle cx={-7} cy={-6} r={5} fill={OL} />
		<circle cx={7} cy={-6} r={5} fill={OL} />
		<path d="M -1 2 L 1 2 L 0 6 Z" fill={OL} />
		<path d="M -5 12 L -5 16 M 0 12 L 0 16 M 5 12 L 5 16" stroke={OL} strokeWidth={2} />
	</g>
);
const Shield: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#f2ece0'}) => (
	<g transform={`scale(${s})`}>
		<path d="M 0 -24 L 18 -16 Q 18 10 0 22 Q -18 10 -18 -16 Z" fill={c} stroke={OL} strokeWidth={2.5} />
		<path d="M 0 -14 L 0 12 M -9 -3 L 9 -3" stroke="#2a4ab0" strokeWidth={5} strokeLinecap="round" />
	</g>
);
const CardBack: React.FC<{w: number; hh: number; c: string; id: string}> = ({w, hh, c, id}) => (
	<g>
		<rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={24} fill="#0e0c16" stroke={c} strokeWidth={8} />
		<rect x={-w / 2 + 16} y={-hh / 2 + 16} width={w - 32} height={hh - 32} rx={14} fill={`url(#${id}bk)`} stroke={c} strokeWidth={3} opacity={0.9} />
		<defs>
			<pattern id={`${id}bk`} width={36} height={36} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
				<rect width={36} height={36} fill="#1a1626" />
				<rect width={18} height={18} fill={c} opacity={0.22} />
			</pattern>
		</defs>
		<circle cx={0} cy={0} r={w * 0.26} fill="#0e0c16" stroke={c} strokeWidth={6} />
		<text x={0} y={w * 0.1} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={w * 0.32} fill={c}>
			?
		</text>
	</g>
);
/** Collectible card. flip: 0 = back, 1 = face. */
export const Card: React.FC<{x: number; y: number; h: Hero; t: number; k: number; hl?: number; w?: number; flip?: number; rot?: number}> = ({x, y, h, t, k, hl = 0, w = 260, flip = 1, rot = 0}) => {
	const hh = w * 1.3;
	const id = `cd${h.n}${Math.round(x)}${Math.round(y)}`;
	const fx = Math.cos(flip * Math.PI);
	const face = fx < 0;
	const sheen = ((t * 0.6 + x * 0.001) % 1.6) - 0.3;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * (1 + hl * 0.08)})`} opacity={clamp(k * 3)}>
			{/* glow */}
			<rect x={-w / 2 - 14} y={-hh / 2 - 14} width={w + 28} height={hh + 28} rx={34} fill={h.c} opacity={0.18 + hl * 0.35} />
			<rect x={-w / 2 + 10} y={-hh / 2 + 18} width={w} height={hh} rx={24} fill="#000" opacity={0.45} />
			<g transform={`scale(${Math.max(0.02, Math.abs(fx))} 1)`}>
				{!face ? (
					<CardBack w={w} hh={hh} c={h.c} id={id} />
				) : (
					<g>
						<defs>
							<clipPath id={id}>
								<rect x={-w / 2 + 12} y={-hh / 2 + 12} width={w - 24} height={hh - 24} rx={16} />
							</clipPath>
							<radialGradient id={`${id}bg`} cx="50%" cy="38%" r="70%">
								<stop offset="0" stopColor={h.c} stopOpacity={0.75} />
								<stop offset="0.6" stopColor={h.c} stopOpacity={0.2} />
								<stop offset="1" stopColor="#05040a" stopOpacity={1} />
							</radialGradient>
							<linearGradient id={`${id}sh`} x1="0" y1="0" x2="1" y2="0.3">
								<stop offset={clamp(sheen - 0.1)} stopColor="#fff" stopOpacity={0} />
								<stop offset={clamp(sheen)} stopColor="#fff" stopOpacity={0.35} />
								<stop offset={clamp(sheen + 0.1)} stopColor="#fff" stopOpacity={0} />
							</linearGradient>
						</defs>
						{/* gold frame */}
						<rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={24} fill="#d8b058" stroke={OL} strokeWidth={5} />
						<rect x={-w / 2 + 5} y={-hh / 2 + 5} width={w - 10} height={hh - 10} rx={20} fill="none" stroke="#f6dc94" strokeWidth={3} />
						<g clipPath={`url(#${id})`}>
							<rect x={-w / 2} y={-hh / 2} width={w} height={hh} fill={`url(#${id}bg)`} />
							{Array.from({length: 12}).map((_, i) => (
								<path key={i} d={`M 0 ${-hh * 0.12} L ${Math.sin((i * 30 + t * 8) * 0.01745) * w} ${-hh * 0.12 - Math.cos((i * 30 + t * 8) * 0.01745) * w} L ${Math.sin((i * 30 + 12 + t * 8) * 0.01745) * w} ${-hh * 0.12 - Math.cos((i * 30 + 12 + t * 8) * 0.01745) * w} Z`} fill="#fff" opacity={0.05} />
							))}
							<g transform={`scale(${w / 520})`}>{h.draw(t)}</g>
							<rect x={-w / 2} y={hh / 2 - 112 * (w / 260) * 0.95} width={w} height={hh} fill="#0c0a12" opacity={0.92} />
							<rect x={-w / 2} y={-hh / 2} width={w} height={hh} fill={`url(#${id}sh)`} />
						</g>
						{/* corner ornaments */}
						{[-1, 1].map((sx) =>
							[-1, 1].map((sy) => <path key={`${sx}${sy}`} d={`M ${sx * (w / 2 - 10)} ${sy * (hh / 2 - 40)} L ${sx * (w / 2 - 10)} ${sy * (hh / 2 - 10)} L ${sx * (w / 2 - 40)} ${sy * (hh / 2 - 10)}`} stroke="#fff3c4" strokeWidth={4} fill="none" />),
						)}
						{/* name plate */}
						<line x1={-w / 2 + 20} y1={hh / 2 - 104 * (w / 260)} x2={w / 2 - 20} y2={hh / 2 - 104 * (w / 260)} stroke={h.c} strokeWidth={3} />
						<text x={0} y={hh / 2 - 58 * (w / 260)} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={w * (h.name.length > 10 ? 0.115 : 0.14)} fill="#f6efe0">
							{h.name}
						</text>
						<text x={0} y={hh / 2 - 26 * (w / 260)} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={w * 0.085} fill={h.c}>
							{h.sub}
						</text>
						{/* number badge */}
						<g transform={`translate(${-w / 2 + 34} ${-hh / 2 + 34})`}>
							<circle r={30} fill="#0c0a12" stroke="#d8b058" strokeWidth={4} />
							<text y={12} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={h.n > 9 ? 30 : 36} fill={h.c}>
								{h.n > 0 ? h.n : '?'}
							</text>
						</g>
						{/* rarity pips */}
						<g transform={`translate(${w / 2 - 30} ${-hh / 2 + 30})`}>
							{h.c === '#7ab8ff' ? <Shield s={0.9} c="#f6dc94" /> : <Skull s={0.9} c="#f6dc94" />}
						</g>
					</g>
				)}
			</g>
			{hl > 0 && <rect x={-w / 2 - 6} y={-hh / 2 - 6} width={w + 12} height={hh + 12} rx={28} fill="none" stroke="#fff" strokeWidth={6} opacity={hl * 0.8} />}
		</g>
	);
};
const NIGHT: Hero[] = [
	{n: 13, name: 'НОСФЕРАТУ', sub: 'граф Орлок', c: '#fa625b', draw: (t) => <Orlok x={0} y={420} s={0.82} t={t} grin={1} claws={0.6} />},
	{n: 96, name: 'SCP-096', sub: 'Скромник', c: '#fa625b', draw: (t) => <S096 x={0} y={470} s={0.75} t={t} cover={1} />},
	{
		n: 0,
		name: 'СКРЫТЫЙ',
		sub: '???',
		c: '#fa625b',
		draw: (t) => (
			<g>
				<path d="M -150 330 Q -170 80 -90 -20 L 90 -20 Q 170 80 150 330 Z" fill="#000" opacity={0.85} />
				<rect x={-90} y={-160} width={180} height={160} rx={20} fill="#000" opacity={0.85} />
				{[-40, 40].map((d) => (
					<circle key={d} cx={d} cy={-90} r={10} fill="#ff6a2a" opacity={0.6 + Math.sin(t * 6) * 0.3} />
				))}
				<text x={0} y={140} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={220} fill="#fa625b" opacity={0.85}>
					?
				</text>
			</g>
		),
	},
];
const SAVE: Hero[] = [{n: 7, name: 'ВАН ХЕЛЬСИНГ', sub: 'охотник на вампиров', c: '#7ab8ff', draw: (t) => <VanHelsing x={0} y={430} t={t} s={0.56} look={0.2} />}];

/* ======================= wheels ======================= */
const NSEG = 12;
const BLUE_NUM = ['7', '3', '11', '5', '9', '1', '12', '4', '8', '2', '10', '6'];
const RED_NUM = ['13', '96', '31', '66', '8', '49', '21', '77', '5', '42', '17', '99'];
const segPath = (i: number, r0: number, r1: number) => {
	const a = (i - 0.5) * (360 / NSEG);
	const b = (i + 0.5) * (360 / NSEG);
	const [x0, y0] = pt(a, r1);
	const [x1, y1] = pt(b, r1);
	const [x2, y2] = pt(b, r0);
	const [x3, y3] = pt(a, r0);
	return `M ${x3} ${y3} L ${x0} ${y0} A ${r1} ${r1} 0 0 1 ${x1} ${y1} L ${x2} ${y2} A ${r0} ${r0} 0 0 0 ${x3} ${y3} Z`;
};
type WheelSpec = {id: string; cx: number; cy: number; r: number; cols: [string, string, string]; nums: string[]; red: boolean};
const Wheel: React.FC<{W: WheelSpec; ang: number; speed: number; t: number; stopped: number; mystery?: boolean}> = ({W, ang, speed, t, stopped, mystery}) => {
	const {r} = W;
	const blur = clamp(Math.abs(speed) / 900);
	const tickPh = (((ang / (360 / NSEG)) % 1) + 1) % 1;
	const flap = speed > 4 ? -kf(tickPh, [[0, 0], [0.18, 26, 'out'], [0.5, 0]]) * clamp(speed / 120) : 0;
	const segs = (a: number, op: number, labels = true) => (
		<g transform={`rotate(${a})`} opacity={op}>
			{Array.from({length: NSEG}).map((_, i) => {
				const fill = W.red ? (i % 4 === 3 ? W.cols[2] : i % 2 ? W.cols[1] : W.cols[0]) : i % 4 === 3 ? W.cols[2] : i % 2 ? W.cols[1] : W.cols[0];
				const [lx, ly] = pt(i * (360 / NSEG), r * 0.74);
				const [ix, iy] = pt(i * (360 / NSEG), r * 0.47);
				return (
					<g key={i}>
						<path d={segPath(i, r * 0.2, r)} fill={fill} stroke={OL} strokeWidth={4} />
						<path d={segPath(i, r * 0.86, r * 0.98)} fill="#fff" opacity={0.07} />
						{labels && <g transform={`translate(${lx} ${ly}) rotate(${i * (360 / NSEG)})`}>
							<text y={16} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={r * 0.17} fill="#fff6e0" stroke={OL} strokeWidth={3} paintOrder="stroke">
								{mystery ? '?' : W.nums[i]}
							</text>
						</g>}
						{labels && <g transform={`translate(${ix} ${iy}) rotate(${i * (360 / NSEG)})`}>{W.red ? <Skull s={r / 260} c={i % 4 === 3 ? '#fa625b' : '#f2e6d0'} /> : <Shield s={r / 260} c={i % 4 === 3 ? '#fbd75e' : '#e6ecff'} />}</g>}
					</g>
				);
			})}
		</g>
	);
	const pegs = Array.from({length: NSEG}).map((_, i) => pt((i + 0.5) * (360 / NSEG) + ang, r - 2));
	const bulbs = 24;
	return (
		<g transform={`translate(${W.cx} ${W.cy})`}>
			<defs>
				<radialGradient id={`${W.id}glow`}>
					<stop offset="0.55" stopColor={W.red ? '#ff4a2a' : '#4a8aff'} stopOpacity={0.55} />
					<stop offset="1" stopColor={W.red ? '#ff4a2a' : '#4a8aff'} stopOpacity={0} />
				</radialGradient>
				<linearGradient id={`${W.id}rim`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffe9a0" />
					<stop offset="0.45" stopColor="#d4a640" />
					<stop offset="1" stopColor="#7a5418" />
				</linearGradient>
				<radialGradient id={`${W.id}hub`} cx="35%" cy="30%">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="0.35" stopColor="#c8ccd6" />
					<stop offset="1" stopColor="#4a4e5a" />
				</radialGradient>
				<radialGradient id={`${W.id}shade`}>
					<stop offset="0.6" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#000" stopOpacity={0.45} />
				</radialGradient>
			</defs>
			<circle r={r * 1.45} fill={`url(#${W.id}glow)`} opacity={0.6 + stopped * 0.4 + Math.sin(t * 3) * 0.1} />
			{/* stand */}
			<path d={`M ${-r * 0.5} ${r + 56} L ${-r * 0.12} ${r * 0.2} L ${r * 0.12} ${r * 0.2} L ${r * 0.5} ${r + 56} Z`} fill="#2a2630" stroke={OL} strokeWidth={6} />
			<rect x={-r * 0.62} y={r + 46} width={r * 1.24} height={22} rx={8} fill="#3a3440" stroke={OL} strokeWidth={5} />
			<ellipse cx={8} cy={14} rx={r + 40} ry={r + 40} fill="#000" opacity={0.35} />
			{/* rim */}
			<circle r={r + 36} fill={`url(#${W.id}rim)`} stroke={OL} strokeWidth={7} />
			<circle r={r + 6} fill="#2a1c10" stroke={OL} strokeWidth={4} />
			{/* blur ghosts */}
			{blur > 0.05 && segs(ang - speed * 0.03, 0.35 * blur, false)}
			{segs(ang, 1)}
			{blur > 0.05 && segs(ang - speed * 0.015, 0.3 * blur, false)}
			<circle r={r} fill={`url(#${W.id}shade)`} />
			{blur > 0.2 && <circle r={r * 0.97} fill="none" stroke="#fff" strokeOpacity={0.12 * blur} strokeWidth={r * 0.5} strokeDasharray="6 30" />}
			{/* pegs */}
			{pegs.map(([px, py], i) => (
				<g key={i}>
					<circle cx={px} cy={py} r={9} fill="#e8ecf4" stroke={OL} strokeWidth={3} />
					<circle cx={px - 2} cy={py - 3} r={3} fill="#fff" />
				</g>
			))}
			{/* bulbs */}
			{Array.from({length: bulbs}).map((_, i) => {
				const [bx, by] = pt(i * (360 / bulbs), r + 21);
				const chase = (i + Math.floor(t * (stopped ? 6 : 16))) % 3 === 0;
				const on = stopped > 0.5 ? Math.floor(t * 8) % 2 === 0 : chase;
				return (
					<g key={i}>
						{on && <circle cx={bx} cy={by} r={18} fill="#fff4b0" opacity={0.35} />}
						<circle cx={bx} cy={by} r={8} fill={on ? '#fffbe0' : '#8a6a2a'} stroke={OL} strokeWidth={2.5} />
					</g>
				);
			})}
			{/* hub */}
			<circle r={r * 0.2} fill={`url(#${W.id}hub)`} stroke={OL} strokeWidth={6} />
			<g transform={`rotate(${ang})`}>
				{Array.from({length: 6}).map((_, i) => {
					const [bx, by] = pt(i * 60, r * 0.14);
					return <circle key={i} cx={bx} cy={by} r={6} fill="#7a7e8a" stroke={OL} strokeWidth={2} />;
				})}
			</g>
			<circle r={r * 0.09} fill={W.red ? '#8a1010' : '#1a3a9a'} stroke={OL} strokeWidth={4} />
			<g transform={`scale(${r / 300})`}>{W.red ? <Skull s={1.1} /> : <Shield s={1.1} />}</g>
			{/* pointer flapper */}
			<g transform={`translate(0 ${-r - 56}) rotate(${flap})`}>
				<path d="M -34 -10 Q 0 -40 34 -10 L 6 70 L -6 70 Z" fill="#e8c060" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				<path d="M -20 -10 Q 0 -26 20 -10 L 3 50 Z" fill="#fff0b0" opacity={0.5} />
				<circle cx={0} cy={-8} r={14} fill={W.red ? '#d01818' : '#2a6aff'} stroke={OL} strokeWidth={4} />
				<circle cx={-4} cy={-12} r={4} fill="#fff" opacity={0.8} />
			</g>
		</g>
	);
};
const Sparks: React.FC<{t: number; at: number; x: number; y: number; c: string}> = ({t, at, x, y, c}) => {
	const a = t - at;
	if (a < 0 || a > 0.9) return null;
	return (
		<g>
			<circle cx={x} cy={y} r={30 + a * 260} fill="none" stroke="#fff" strokeWidth={10 * (1 - a)} opacity={1 - a / 0.9} />
			{Array.from({length: 22}).map((_, i) => {
				const ang = rnd(i) * Math.PI * 2;
				const v = 380 + rnd(i + 9) * 520;
				const px = x + Math.cos(ang) * v * a;
				const py = y + Math.sin(ang) * v * a + 900 * a * a;
				return <line key={i} x1={px} y1={py} x2={px - Math.cos(ang) * 26} y2={py - Math.sin(ang) * 26 - 10} stroke={i % 3 ? c : '#fff'} strokeWidth={6} strokeLinecap="round" opacity={1 - a / 0.9} />;
			})}
		</g>
	);
};
const HalfBg: React.FC<{y0: number; c1: string; c2: string; t: number; id: string; dir: number}> = ({y0, c1, c2, t, id, dir}) => (
	<g>
		<defs>
			<radialGradient id={`${id}bg`} cx="50%" cy="50%" r="75%">
				<stop offset="0" stopColor={c1} />
				<stop offset="1" stopColor={c2} />
			</radialGradient>
			<pattern id={`${id}ht`} width={22} height={22} patternUnits="userSpaceOnUse">
				<circle cx={11} cy={11} r={4} fill="#000" opacity={0.3} />
			</pattern>
			<clipPath id={`${id}cl`}>
				<rect x={0} y={y0} width={1080} height={960} />
			</clipPath>
		</defs>
		<g clipPath={`url(#${id}cl)`}>
			<rect x={0} y={y0} width={1080} height={960} fill={`url(#${id}bg)`} />
			<g transform={`translate(540 ${y0 + 480}) rotate(${t * 6 * dir})`}>
				{Array.from({length: 18}).map((_, i) => {
					const [ax, ay] = pt(i * 20, 1400);
					const [bx, by] = pt(i * 20 + 9, 1400);
					return <path key={i} d={`M 0 0 L ${ax} ${ay} L ${bx} ${by} Z`} fill="#fff" opacity={0.05} />;
				})}
			</g>
			<rect x={0} y={y0} width={1080} height={960} fill={`url(#${id}ht)`} opacity={0.5} />
			{Array.from({length: 18}).map((_, i) => {
				const px = rnd(i + y0) * 1080;
				const py = y0 + ((rnd(i * 3 + y0) * 960 - t * (30 + rnd(i) * 40) * dir) % 960 + 960) % 960;
				return <circle key={i} cx={px} cy={py} r={2 + rnd(i * 7) * 4} fill="#fff" opacity={0.25 + 0.2 * Math.sin(t * 3 + i)} />;
			})}
			<rect x={0} y={y0} width={1080} height={960} fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={60} />
		</g>
	</g>
);
const Title: React.FC<{x: number; y: number; text: string; c: string; sub: string; t: number}> = ({x, y, text, c, sub, t}) => (
	<g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 2) * 0.8})`}>
		<text x={5} y={7} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={96} fill="#000" opacity={0.55}>
			{text}
		</text>
		<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={96} fill="#fff6e0" stroke={c} strokeWidth={5} paintOrder="stroke">
			{text}
		</text>
		<text x={0} y={38} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={32} fill={c} letterSpacing={6}>
			{sub}
		</text>
	</g>
);
const BLUE: WheelSpec = {id: 'wb', cx: 540, cy: 505, r: 268, cols: ['#2456d8', '#12318a', '#d8a83a'], nums: BLUE_NUM, red: false};
const REDW: WheelSpec = {id: 'wr', cx: 540, cy: 1352, r: 238, cols: ['#c42420', '#6a0c0c', '#1a1216'], nums: RED_NUM, red: true};
/** angle + speed (deg/s) for an ease-out spin that stops exactly on segment 0 */
const spinAt = (lt: number, stop: number, turns: number) => {
	const total = 360 * turns;
	const u = clamp(lt / stop);
	const ang = total * (1 - Math.pow(1 - u, 3));
	const speed = lt < stop ? (total * 3 * Math.pow(1 - u, 2)) / stop : 0;
	const wob = lt > stop ? Math.sin((lt - stop) * 30) * 4 * Math.exp(-(lt - stop) * 6) : 0;
	return {ang: ang + wob, speed};
};
export const Wheels: React.FC<{t: number; lt: number; outro?: boolean}> = ({t, lt, outro}) => {
	const B = outro ? {ang: lt * 260, speed: 260} : spinAt(lt, 2.2, 6);
	const Rr = outro ? {ang: -lt * 320, speed: 320} : spinAt(lt, 3.0, 8);
	const punch = kf(lt, [[0, 1.12], [0.45, 1, 'out']]);
	const fly = (a: number) => clamp((lt - a) / 0.45);
	const flip = (a: number) => clamp((lt - a - 0.2) / 0.3);
	const dimB = outro ? 0 : clamp((lt - 2.3) / 0.4) * 0.55;
	const dimR = outro ? 0 : clamp((lt - 3.1) / 0.4) * 0.55;
	const shake = !outro ? (Math.abs(lt - 2.2) < 0.25 || Math.abs(lt - 3.0) < 0.25 ? Math.sin(lt * 80) * 6 * (0.25 - Math.min(Math.abs(lt - 2.2), Math.abs(lt - 3.0))) * 4 : 0) : 0;
	const RED_SLOTS = [220, 540, 860];
	return (
		<g transform={`translate(${540 + shake} 960) scale(${punch}) translate(-540 -960)`}>
			<HalfBg y0={0} c1="#2a52c8" c2="#070c2a" t={t} id="hb" dir={1} />
			<HalfBg y0={960} c1="#b01c18" c2="#200404" t={t} id="hr" dir={-1} />
			<Title x={540} y={96} text="СПАСИТЕЛИ" c="#4a8aff" sub="КОЛЕСО №1" t={t} />
			<Title x={540} y={1876} text="КОШМАРЫ" c="#ff4a3a" sub="" t={t + 1} />
			<Wheel W={BLUE} ang={B.ang} speed={B.speed} t={t} stopped={!outro && lt > 2.2 ? 1 : 0} mystery={outro} />
			<Wheel W={REDW} ang={Rr.ang} speed={Rr.speed} t={t} stopped={!outro && lt > 3.0 ? 1 : 0} mystery={outro} />
			{dimB > 0 && <rect x={0} y={0} width={1080} height={860} fill="#000" opacity={dimB} />}
			{dimR > 0 && <rect x={0} y={1060} width={1080} height={860} fill="#000" opacity={dimR} />}
			{!outro && <Sparks t={lt} at={2.2} x={540} y={BLUE.cy - BLUE.r - 60} c="#9ac4ff" />}
			{!outro && <Sparks t={lt} at={3.0} x={540} y={REDW.cy - REDW.r - 60} c="#ffb04a" />}
			{/* flash on stop */}
			{!outro && [2.2, 3.0].map((a, i) => lt > a && lt < a + 0.3 && <rect key={a} x={0} y={i ? 960 : 0} width={1080} height={960} fill="#fff" opacity={(1 - (lt - a) / 0.3) * 0.5} />)}
			{!outro &&
				SAVE.map((h) => {
					const f = fly(2.25);
					if (lt < 2.25) return null;
					return (
						<Card
							key={h.name}
							h={h}
							t={t}
							x={540}
							y={kf(f, [[0, BLUE.cy - BLUE.r - 40], [1, BLUE.cy + 10, 'out']])}
							k={kf(f, [[0, 0.25], [1, 1, 'out']])}
							rot={(1 - f) * -25}
							flip={flip(2.25)}
							hl={lt > 2.6 && lt < 3.1 ? 1 : 0}
							w={330}
						/>
					);
				})}
			{!outro &&
				NIGHT.map((h, i) => {
					const at = 3.0 + i * 0.25;
					const f = fly(at);
					if (lt < at) return null;
					return (
						<Card
							key={h.name}
							h={h}
							t={t}
							x={kf(f, [[0, 540], [1, RED_SLOTS[i], 'out']])}
							y={kf(f, [[0, REDW.cy - REDW.r - 40], [1, REDW.cy - 10, 'out']])}
							k={kf(f, [[0, 0.25], [1, 1, 'out']])}
							rot={(1 - f) * (i - 1) * 30 + (f >= 1 ? (i - 1) * 4 : 0)}
							flip={flip(at)}
							hl={lt > at + 0.45 && lt < at + 0.9 ? 1 : 0}
							w={290}
						/>
					);
				})}
			{/* center VS medallion */}
			<g transform={`translate(540 960) rotate(${Math.sin(t * 2) * 4}) scale(${1 + Math.sin(t * 5) * 0.03})`}>
				<circle r={84} fill="#f6dc94" opacity={0.25} />
				<circle r={66} fill="#0c0a12" stroke="#d8b058" strokeWidth={8} />
				<text y={24} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={68} fill="#f6efe0">
					VS
				</text>
			</g>
		</g>
	);
};

/* ======================= phone ======================= */
export const Phone: React.FC<{t: number; lt: number}> = ({t, lt}) => {
	const at = T(13);
	const msg = kf(t, [[at - 0.1, 0], [at + 0.25, 1, 'out']]);
	const vib = t > at - 0.1 && t < at + 0.9 ? Math.sin(t * 70) * 7 * (1 - (t - at + 0.1)) : 0;
	const bob = Math.sin(t * 1.3) * 8;
	const rot = Math.sin(t * 0.9) * 2 + vib * 0.2;
	const push = kf(lt, [[0, 1.08], [4, 1.0]]);
	return (
		<g>
			<defs>
				<linearGradient id="phWall" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0a0f2e" />
					<stop offset="0.6" stopColor="#2a1a46" />
					<stop offset="1" stopColor="#4a2030" />
				</linearGradient>
				<radialGradient id="phGlow">
					<stop offset="0" stopColor="#6a8aff" stopOpacity={0.35} />
					<stop offset="1" stopColor="#6a8aff" stopOpacity={0} />
				</radialGradient>
				<clipPath id="phScr">
					<rect x={-266} y={-526} width={532} height={1052} rx={52} />
				</clipPath>
				<linearGradient id="phRefl" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0.3" stopColor="#fff" stopOpacity={0} />
					<stop offset="0.42" stopColor="#fff" stopOpacity={0.09} />
					<stop offset="0.5" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<linearGradient id="phSleeve" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#c89a14" />
					<stop offset="0.4" stopColor="#f2c230" />
					<stop offset="1" stopColor="#b08410" />
				</linearGradient>
			</defs>
			{/* dark bedroom */}
			<rect x={0} y={0} width={1080} height={1920} fill="#07060c" />
			<g opacity={0.7}>
				<rect x={60} y={180} width={360} height={520} fill="#121a34" stroke="#1e2440" strokeWidth={16} />
				<line x1={240} y1={180} x2={240} y2={700} stroke="#1e2440" strokeWidth={12} />
				<line x1={60} y1={440} x2={420} y2={440} stroke="#1e2440" strokeWidth={12} />
				<circle cx={340} cy={290} r={34} fill="#d8dcc8" opacity={0.6} />
				{Array.from({length: 26}).map((_, i) => {
					const px = 70 + rnd(i) * 340;
					const py = 190 + ((rnd(i + 5) * 500 + t * 700) % 500);
					return <line key={i} x1={px} y1={py} x2={px - 6} y2={py + 26} stroke="#8aa0d8" strokeWidth={2} opacity={0.5} />;
				})}
				<path d="M 0 1500 Q 300 1380 700 1420 L 1080 1440 L 1080 1920 L 0 1920 Z" fill="#100e18" />
				<rect x={820} y={1240} width={200} height={220} fill="#0e0c14" stroke="#18161e" strokeWidth={8} />
				<rect x={880} y={1180} width={70} height={60} fill="#1a1820" />
			</g>
			<circle cx={540} cy={980} r={760} fill="url(#phGlow)" opacity={0.8 + msg * 0.4} />
			<g transform={`translate(${540 + vib} ${980 + bob}) rotate(${rot}) scale(${push})`}>
				{/* palm behind the phone */}
				<path d="M -250 300 Q -300 560 -210 760 L 210 760 Q 300 560 250 300 Z" fill="#e2ad86" stroke={OL} strokeWidth={8} />
				<path d="M -150 640 Q 0 690 150 640" stroke="#c48e6a" strokeWidth={6} fill="none" />
				{/* sleeve */}
				<path d="M -240 700 L -260 1100 L 260 1100 L 240 700 Q 0 670 -240 700 Z" fill="url(#phSleeve)" stroke={OL} strokeWidth={8} />
				<path d="M -246 730 Q 0 700 246 730 L 248 800 Q 0 770 -248 800 Z" fill="#d4a420" stroke={OL} strokeWidth={6} />
				<circle cx={180} cy={765} r={14} fill="#e8e0c8" stroke={OL} strokeWidth={4} />
				{[[-160, 880], [-40, 950], [120, 900], [60, 1020]].map(([a, b], i) => (
					<g key={i}>
						<ellipse cx={a} cy={b} rx={9} ry={13} fill="#fff8d8" opacity={0.6} />
						<circle cx={a - 3} cy={b - 4} r={3} fill="#fff" />
					</g>
				))}
				<path d="M -200 840 Q -190 960 -210 1080" stroke="#b08410" strokeWidth={6} fill="none" opacity={0.7} />
				{/* body */}
				<rect x={-300} y={-560} width={600} height={1120} rx={78} fill="#1a1a20" stroke={OL} strokeWidth={8} />
				<rect x={-290} y={-550} width={580} height={1100} rx={70} fill="none" stroke="#4a4a56" strokeWidth={4} />
				<rect x={-308} y={-320} width={10} height={90} rx={4} fill="#2a2a32" stroke={OL} strokeWidth={3} />
				<rect x={-308} y={-200} width={10} height={90} rx={4} fill="#2a2a32" stroke={OL} strokeWidth={3} />
				<rect x={298} y={-260} width={10} height={140} rx={4} fill="#2a2a32" stroke={OL} strokeWidth={3} />
				{/* screen */}
				<g clipPath="url(#phScr)">
					<rect x={-270} y={-530} width={540} height={1060} fill="url(#phWall)" />
					{Array.from({length: 30}).map((_, i) => (
						<circle key={i} cx={-260 + rnd(i * 2) * 520} cy={-500 + rnd(i * 2 + 1) * 500} r={1.5 + rnd(i) * 2} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />
					))}
					<circle cx={150} cy={-80} r={60} fill="#efe8cc" opacity={0.85} />
					<circle cx={130} cy={-94} r={12} fill="#d8d0b0" opacity={0.7} />
					<path d="M -270 300 Q -120 180 0 260 Q 140 200 270 280 L 270 530 L -270 530 Z" fill="#120c1e" />
					{/* tiny hospital on the hill with one lit window */}
					<g transform="translate(40 190)">
						<rect x={-80} y={0} width={160} height={70} fill="#0c0814" />
						<path d="M -90 0 L 0 -36 L 90 0 Z" fill="#0c0814" />
						{[-55, -25, 5, 35].map((d, i) => (
							<rect key={d} x={d} y={20} width={16} height={20} fill={i === 2 ? '#e8c870' : '#1a1428'} opacity={i === 2 ? 0.6 + 0.4 * Math.sin(t * 9) : 1} />
						))}
					</g>
					{/* status bar */}
					<g fill="#f2ece0" fontFamily={COND} fontWeight={700}>
						<text x={-220} y={-472} fontSize={30}>
							1:20
						</text>
						{[0, 1, 2, 3].map((i) => (
							<rect key={i} x={110 + i * 12} y={-480 - i * 6} width={8} height={10 + i * 6} rx={2} opacity={i < 2 ? 1 : 0.35} />
						))}
						<rect x={176} y={-492} width={52} height={24} rx={6} fill="none" stroke="#f2ece0" strokeWidth={3} />
						<rect x={180} y={-488} width={9} height={16} rx={2} fill="#ff4a3a" />
						<rect x={229} y={-485} width={4} height={10} rx={1} />
					</g>
					<rect x={-70} y={-506} width={140} height={40} rx={20} fill="#000" />
					{/* lock */}
					<g transform="translate(0 -400)" fill="none" stroke="#f2ece0" strokeWidth={4}>
						<rect x={-14} y={-4} width={28} height={22} rx={4} fill="#f2ece0" />
						<path d="M -9 -4 L -9 -14 Q 0 -26 9 -14 L 9 -4" />
					</g>
					<text x={0} y={-320} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={36} fill="#c8cce0" letterSpacing={2}>
						пятница, ночь
					</text>
					<text x={0} y={-150} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={200} fill="#f2ece0" opacity={0.95}>
						1:20
					</text>
					{/* notification */}
					<g opacity={msg} transform={`translate(0 ${-40 - (1 - msg) * 120}) scale(${0.9 + msg * 0.1})`}>
						<rect x={-246} y={-4} width={492} height={200} rx={36} fill="#000" opacity={0.3} />
						<rect x={-250} y={-10} width={500} height={196} rx={36} fill="#eceaf2" opacity={0.96} />
						<rect x={-226} y={14} width={64} height={64} rx={16} fill="#2fb85a" />
						<path d="M -212 34 Q -194 22 -176 34 Q -170 52 -186 58 L -196 68 L -196 58 Q -214 52 -212 34 Z" fill="#fff" />
						<text x={-146} y={42} fontFamily={COND} fontWeight={700} fontSize={32} fill="#14141a">
							Неизвестный номер
						</text>
						<text x={226} y={42} textAnchor="end" fontFamily={COND} fontWeight={700} fontSize={24} fill="#7a7a88">
							сейчас
						</text>
						<text x={-146} y={92} fontFamily={COND} fontWeight={700} fontSize={32} fill="#2a2a34">
							Приходи в психбольницу
						</text>
						<text x={-146} y={134} fontFamily={COND} fontWeight={700} fontSize={32} fill="#2a2a34">
							номер 7.
						</text>
						<text x={-146} y={170} fontFamily={COND} fontWeight={700} fontSize={24} fill="#b02a2a">
							Одна.
						</text>
					</g>
					{/* bottom shortcuts */}
					{[-190, 190].map((d, i) => (
						<g key={d} transform={`translate(${d} 420)`}>
							<circle r={44} fill="#000" opacity={0.4} />
							{i ? (
								<g fill="none" stroke="#f2ece0" strokeWidth={4}>
									<rect x={-20} y={-12} width={40} height={28} rx={6} />
									<circle cx={0} cy={2} r={8} />
								</g>
							) : (
								<g fill="none" stroke="#f2ece0" strokeWidth={4}>
									<path d="M -10 -20 L 10 -20 L 8 -4 L 8 20 L -8 20 L -8 -4 Z" />
								</g>
							)}
						</g>
					))}
					<rect x={-90} y={496} width={180} height={8} rx={4} fill="#f2ece0" opacity={0.8} />
					{/* rain drops on the glass */}
					{Array.from({length: 9}).map((_, i) => (
						<g key={i}>
							<ellipse cx={-230 + rnd(i + 40) * 460} cy={-480 + rnd(i + 60) * 960} rx={7 + rnd(i) * 6} ry={9 + rnd(i) * 8} fill="#bcd0ff" opacity={0.2} />
							<circle cx={-232 + rnd(i + 40) * 460} cy={-484 + rnd(i + 60) * 960} r={2.5} fill="#fff" opacity={0.6} />
						</g>
					))}
					{/* cracked corner */}
					<g stroke="#fff" strokeWidth={2.4} fill="none" opacity={0.6}>
						<path d="M 270 -330 L 200 -380 L 150 -372 L 96 -420 M 200 -380 L 214 -450 L 186 -530 M 150 -372 L 120 -300 M 214 -450 L 270 -470 M 96 -420 L 40 -410" />
					</g>
					<path d="M 270 -330 L 200 -380 L 150 -372 L 96 -420" stroke="#000" strokeWidth={1.4} fill="none" opacity={0.5} transform="translate(2 2)" />
					<rect x={-270} y={-530} width={540} height={1060} fill="url(#phRefl)" />
				</g>
				{/* vibration arcs */}
				{vib !== 0 &&
					[-1, 1].map((d) =>
						[0, 1].map((k) => <path key={`${d}${k}`} d={`M ${d * (330 + k * 30)} -120 Q ${d * (356 + k * 30)} -40 ${d * (330 + k * 30)} 40`} stroke="#f2ece0" strokeWidth={6} fill="none" opacity={0.7 - k * 0.3} strokeLinecap="round" />),
					)}
				{/* thumb on the left edge, fingers wrapped round the right edge */}
				<g transform="rotate(-8 -300 380)">
					<path d="M -360 560 Q -380 380 -330 230 Q -300 150 -262 190 Q -240 230 -262 330 Q -276 420 -250 560 Z" fill="#efbe96" stroke={OL} strokeWidth={8} />
					<path d="M -276 212 Q -262 196 -252 214 Q -250 240 -264 246 Q -282 240 -276 212 Z" fill="#f8d8bc" stroke={OL} strokeWidth={3} />
					<path d="M -320 400 Q -300 410 -290 396" stroke="#c48e6a" strokeWidth={4} fill="none" />
				</g>
				{[0, 115, 225, 330].map((yy, i) => (
					<g key={yy} transform={`translate(296 ${yy - 30}) scale(${i === 3 ? 0.78 : 0.86})`}>
						<path d={`M 40 -44 Q -22 -46 -26 0 Q -22 46 40 44 Z`} fill="#efbe96" stroke={OL} strokeWidth={7} />
						<path d="M -14 -16 Q -20 0 -14 16" stroke="#d9a681" strokeWidth={4} fill="none" />
						<path d="M 40 -44 Q 14 -40 10 0 Q 14 40 40 44" fill="#d9a681" opacity={0.45} />
						<path d="M -18 -26 Q -24 0 -18 26 Q -8 18 -8 0 Q -8 -18 -18 -26 Z" fill="#f6d2b4" stroke={OL} strokeWidth={2.5} opacity={0.9} />
						<path d="M 6 -30 Q 2 -36 -6 -30" stroke="#c48e6a" strokeWidth={3} fill="none" opacity={i === 3 ? 0 : 1} />
					</g>
				))}
			</g>
		</g>
	);
};

/* ======================= FX text ======================= */
export const Boom: React.FC<{t: number; at: number; x: number; y: number; text: string; c?: string}> = ({t, at, x, y, text, c = '#fbd75e'}) => {
	const a = t - at;
	if (a < 0 || a > 1.0) return null;
	const sc = kf(a, [[0, 0.3], [0.12, 1.18, 'out'], [0.25, 1]]);
	const jit = a < 0.3 ? Math.sin(a * 90) * 6 : 0;
	const id = `bm${Math.round(at * 100)}`;
	const star = (R: number, r: number, n = 14) =>
		Array.from({length: n * 2})
			.map((_, i) => {
				const rr = i % 2 ? r * (0.9 + rnd(i + at) * 0.2) : R * (0.85 + rnd(i * 3 + at) * 0.3);
				const [px, py] = pt((i * 180) / n, rr);
				return `${i ? 'L' : 'M'} ${px * 1.35} ${py}`;
			})
			.join(' ') + ' Z';
	return (
		<g transform={`translate(${x + jit} ${y}) rotate(-8) scale(${sc})`} opacity={1 - ramp(a, 0.8, 1.0)}>
			<defs>
				<pattern id={id} width={16} height={16} patternUnits="userSpaceOnUse">
					<circle cx={8} cy={8} r={3.6} fill="#000" opacity={0.18} />
				</pattern>
			</defs>
			{Array.from({length: 16}).map((_, i) => {
				const [ax, ay] = pt(i * 22.5 + 5, 230 + a * 120);
				const [bx, by] = pt(i * 22.5 + 5, 330 + a * 200);
				return <line key={i} x1={ax * 1.3} y1={ay} x2={bx * 1.3} y2={by} stroke="#fff" strokeWidth={i % 2 ? 6 : 10} strokeLinecap="round" opacity={0.8 * (1 - a)} />;
			})}
			<path d={star(190, 120)} fill="#14141a" transform="translate(10 12)" opacity={0.6} />
			<path d={star(190, 120)} fill={c} stroke={OL} strokeWidth={9} strokeLinejoin="round" />
			<path d={star(190, 120)} fill={`url(#${id})`} />
			<path d={star(130, 92)} fill="#fff" opacity={0.35} />
			<text x={6} y={36} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={96} fill="#14141a">
				{text}
			</text>
			<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={96} fill="#fffaf0" stroke="#14141a" strokeWidth={9} paintOrder="stroke">
				{text}
			</text>
		</g>
	);
};
export const NameTag: React.FC<{t: number; at: number; name: string; sub: string; c: string; until?: number}> = ({t, at, name, sub, c, until = 1e9}) => {
	if (t < at || t > until) return null;
	const k = kf(t, [[at, 0], [at + 0.28, 1, 'out']]);
	const glint = (t - at) * 900 - 400;
	const id = `nt${Math.round(at * 100)}`;
	return (
		<g transform={`translate(${540 - (1 - k) * 700} 330) skewX(-8)`} opacity={k}>
			<defs>
				<clipPath id={id}>
					<path d="M -380 -96 L 380 -96 L 350 92 L -410 92 Z" />
				</clipPath>
				<pattern id={`${id}h`} width={14} height={14} patternUnits="userSpaceOnUse">
					<circle cx={7} cy={7} r={2.6} fill={c} opacity={0.35} />
				</pattern>
			</defs>
			<path d="M -370 -86 L 390 -86 L 360 102 L -400 102 Z" fill="#000" opacity={0.5} />
			<path d="M -380 -96 L 380 -96 L 350 92 L -410 92 Z" fill="#0c0a12" stroke={c} strokeWidth={7} />
			<g clipPath={`url(#${id})`}>
				<rect x={-420} y={-100} width={840} height={200} fill={`url(#${id}h)`} />
				<rect x={-420} y={30} width={840} height={70} fill={c} opacity={0.22} />
				<rect x={glint} y={-120} width={60} height={240} fill="#fff" opacity={0.25} transform="skewX(-20)" />
			</g>
			<rect x={-400} y={-96} width={26} height={188} fill={c} />
			<text x={0} y={8} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={92} fill="#fff6e0" stroke={c} strokeWidth={4} paintOrder="stroke">
				{name}
			</text>
			<text x={0} y={66} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill={c} letterSpacing={2}>
				{sub}
			</text>
			{[-1, 1].map((d) => (
				<path key={d} d={`M ${d * 300} -96 l ${d * 30} -26 l ${d * 30} 26`} fill={c} />
			))}
		</g>
	);
};
