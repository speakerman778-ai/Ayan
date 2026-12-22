import {KissCtx} from './KissCtx';
import React from 'react';
import {useLook} from './Looks';
import {FaceFlush, FlushSteam} from './Flush';
import {useHeadStyle, GirlHead2} from './HeadV2';
import {SpecialEye, Fx, EyeKind, FxKind} from './ExprFx';

/* Даша — bust in the big-eye webcomic manner (style study of the author's reference, own character).
   Geometry traced by onion-skin over the reference close-up. Origin: midpoint between the eyes.
   Face half-width ≈ 262, eye→chin ≈ 320, crown at −790, neck ±60. All sizes/strokes measured from the reference with a PIL scan. */
export type GirlExpr = 'calm' | 'smug' | 'shock' | 'happy' | 'blush' | 'talk' | 'angry' | 'sad' | 'tantrum' | 'sleep' | 'evil'
	| 'rage' | 'doom' | 'cringe' | 'dread' | 'bored' | 'meh' | 'cocky' | 'proud' | 'sideeye' | 'panic' | 'stunned' | 'worry' | 'scream'
	| 'inlove' | 'starry' | 'excited' | 'joy' | 'dreamy' | 'shy' | 'caught' | 'tender' | 'pout' | 'cry' | 'teary' | 'happycry' | 'innocent' | 'kiss'
	| 'confused' | 'alert' | 'snore' | 'yandere';
export type GirlProps = { /** seen from behind: no face, the hair falls down the back */ back?: boolean; headOnly?: boolean; hairLen?: number; lockLen?: number; neckEnd?: number; part?: "all" | "back" | "front";x: number; y: number; s?: number; expr: GirlExpr; t?: number; look?: number; lookY?: number; mouth?: number; tilt?: number; speak?: boolean; flush?: number};

const INK = '#1e1513';
const SKIN = '#f9dcca';
const SKIN_SH = '#ecc7b4';
// hair: own plum/lilac hue, lightness measured from the reference (L ≈ 135 crown → 110 lower hair → 90 fringe tips)
const HAIR_TOP = '#9a7cb4';
const HAIR = '#8a6ca6';
const HAIR_DK = '#7c609a';
const HAIR_FR = '#644a84';
const HAIR_LINE = '#4e3868'; // strands: darker hair colour, not ink
const HAIR_HI = '#cdb8e6';
const IRIS = '#a888e6';
const IRIS_DK = '#5a3ca2';
const IRIS_LT = '#dccbf8';
const LW = 20; // outlines: measured 10 px at 576-wide frame = 20 units (~8 % of face half-width)

let uid = 0;

type EyeP = {side: -1 | 1; open: number; round: boolean; slant: number; look: number; lookY: number; irisK?: number; id: string};
/* line weights, measured on the reference (px at 576 wide × 2 = units; face half-width ≈ 262):
   outline 20, fringe zig-zag 20, lid bar 32, brow 30, lash prong 20, eye lower contour 12,
   nose 10, frown 18, neck 10, crown hairline 4, strands 8 in a darker hair colour (not ink). */
const ZW = 20;
const BW = 32;
const BROW = 30;
/** lash comb: 2 short bars stacked above the outer end of the lid, roughly parallel to it, fanning up */
const Lashes: React.FC<{x: number; y: number; side: -1 | 1; ang: number}> = ({x, y, side, ang}) => (
	<g transform={`translate(${x} ${y}) rotate(${ang})`} stroke={INK} strokeWidth={20} strokeLinecap="round">
		<line x1={side * 4} y1={-40} x2={side * -46} y2={-28} />
	</g>
);
/** side −1 = viewer's left. open 1..0. slant > 0: inner end of the lid lower (angry), < 0: inner end higher (sad). */
const Eye: React.FC<EyeP> = ({side, open, round, slant, look, lookY, irisK = 1, id}) => {
	const LK = useLook();
	const IRIS = LK.iris?.mid ?? '#a888e6', IRIS_DK = LK.iris?.dk ?? '#5a3ca2', IRIS_LT = LK.iris?.lt ?? '#dccbf8';
	const cx = side * 123;
	const grad = (
		<linearGradient id={`${id}ig`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor={IRIS_DK} />
			<stop offset="0.45" stopColor={IRIS} />
			<stop offset="1" stopColor={IRIS_LT} />
		</linearGradient>
	);
	const iris = (ix: number, iy: number, ir: number) => (
		<g>
			<circle cx={ix} cy={iy} r={ir} fill={`url(#${id}ig)`} />
			<ellipse cx={ix} cy={iy - ir * 0.22} rx={ir * 0.48} ry={ir * 0.6} fill="#2a1846" />
			<circle cx={ix} cy={iy} r={ir - 3} fill="none" stroke={IRIS_DK} strokeWidth={7} />
			<ellipse cx={ix - ir * 0.5} cy={iy - ir * 0.62} rx={ir * 0.34} ry={ir * 0.25} fill="#fff" />
			<circle cx={ix + ir * 0.26} cy={iy + ir * 0.52} r={ir * 0.16} fill="#fff" />
		</g>
	);
	if (open < 0.08) {
		return (
			<g>
				<path d={`M ${cx - 86} 10 Q ${cx} -46 ${cx + 86} 10`} stroke={INK} strokeWidth={BW} fill="none" strokeLinecap="round" />
				<Lashes x={cx + side * 80} y={18} side={side} ang={side * -28} />
			</g>
		);
	}
	if (round) {
		const rx = 96;
		const ry = 94;
		const ir = 70 * irisK;
		const ix = cx + look * 18;
		const iy = 4 + lookY * 14;
		return (
			<g>
				<defs>
					{grad}
					<clipPath id={id}>
						<ellipse cx={cx} cy={0} rx={rx} ry={ry} />
					</clipPath>
				</defs>
				<ellipse cx={cx} cy={0} rx={rx} ry={ry} fill="#fff" />
				<g clipPath={`url(#${id})`}>{iris(ix, iy, ir)}</g>
				<ellipse cx={cx} cy={0} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={12} />
				<path d={`M ${cx - rx} -10 A ${rx} ${ry} 0 0 1 ${cx + rx} -10`} stroke={INK} strokeWidth={BW + 2} fill="none" strokeLinecap="round" />
				<Lashes x={cx + side * (rx - 14)} y={-46} side={side} ang={side * -30} />
			</g>
		);
	}
	// eye (measured on the reference): rounded oval 176 wide, top −88, bottom +64; the thick lid bar cuts only its top and overhangs it
	const ex = cx;
	const shape = `M ${ex - 88} -10 C ${ex - 88} -62 ${ex - 50} -88 ${ex} -88 C ${ex + 50} -88 ${ex + 88} -62 ${ex + 88} -10 C ${ex + 88} 40 ${ex + 50} 64 ${ex} 64 C ${ex - 50} 64 ${ex - 88} 40 ${ex - 88} -10 Z`;
	const lidMid = -74 + (1 - open) * 100;
	const lidIn = lidMid + 4 + slant * 23; // y at the inner lid end
	const lidOut = lidMid - 4 - slant * 23; // y at the outer lid end
	const xo = cx + side * 121; // lid bar cap centres: 33 past the eye outward, 9 past it inward
	const xi = cx - side * 97;
	const lidY = (xx: number) => lidOut + ((xx - xo) * (lidIn - lidOut)) / (xi - xo);
	const below = `M ${xo + side * 40} ${lidY(xo + side * 40)} L ${xi - side * 40} ${lidY(xi - side * 40)} L ${xi - side * 40} 200 L ${xo + side * 40} 200 Z`;
	const ir = 66 * irisK;
	const ix = cx + look * 22 - side * 8;
	const iy = Math.min(10, lidMid + ir - 10) + lookY * 10;
	return (
		<g>
			<defs>
				{grad}
				<clipPath id={`${id}lid`}>
					<path d={below} />
				</clipPath>
				<clipPath id={id}>
					<path d={shape} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}lid)`}>
				<path d={shape} fill="#fff" />
				<g clipPath={`url(#${id})`}>{iris(ix, iy, ir)}</g>
				{/* eye contour 12 */}
				<path d={shape} fill="none" stroke={INK} strokeWidth={12} />
			</g>
			{/* lid bar */}
			<path d={`M ${xi} ${lidY(xi)} L ${xo} ${lidY(xo)}`} stroke={INK} strokeWidth={BW} strokeLinecap="round" />
			<Lashes x={xo} y={lidY(xo)} side={side} ang={0} />
		</g>
	);
};

/* Юна: крупный сияющий глаз. Слоистая радужка, в зрачке звезда; в холодных эмоциях вместо звезды загорается полумесяц */
const spark = (n: number, R: number, r: number) => Array.from({length: n * 2}).map((_, i) => { const a = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? r : R; return `${i ? 'L' : 'M'} ${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join(' ') + ' Z';
const ShineEye: React.FC<EyeP & {cold?: boolean; t: number}> = ({side, open: o00, slant: sl0, look, lookY, id, cold, t}) => {
	const LK = useLook(), ice = LK.eyes === 'ice', yan = ice || LK.eyes === 'yan', void_ = yan && !!cold;
	const o0 = void_ && o00 > 0.3 ? o00 * 1.04 : o00, slant = void_ ? sl0 * 0.4 : sl0;
	const I = LK.iris ?? {dk: '#0e5a66', mid: '#2ab4ba', lt: '#a6f0ec'};
	const cx = side * 126, open = Math.min(1.08, o0);
	if (open < 0.08) {
		const xo = cx + side * 92;
		return (
			<g stroke={INK} fill="none" strokeLinecap="round">
				<path d={`M ${cx - side * 90} 14 Q ${cx} 66 ${xo} 8`} strokeWidth={24} />
				<path d={`M ${xo - side * 6} 14 L ${xo + side * 26} 22 M ${xo - side * 30} 32 L ${xo - side * 8} 52`} strokeWidth={14} />
			</g>
		);
	}
	const K = {top: 108, bot: 92, w: 96, lash: 46, drop: 0, iris: 1, lashes: 2, ...LK.eyeK};
	const B = K.bot, a = -K.top + (1 - open) * (K.top + 14), e = -20 + (1 - open) * 40, c = 2 * a - e; // lid apex, lid ends, control point
	const xi = cx - side * (K.w - 4), xo = cx + side * (K.w + 4), yi = e + slant * 24 - K.drop * 0.4, yo = e - 4 - slant * 14 + K.drop;
	const low = `C ${xo - side * 2} ${B * 0.72} ${cx + side * K.w * 0.54} ${B} ${cx} ${B} C ${cx - side * K.w * 0.54} ${B} ${xi} ${B * 0.65} ${xi} ${yi}`;
	const shape = `M ${xi} ${yi} Q ${cx} ${c} ${xo} ${yo} ${low} Z`;
	const ix = cx + look * 20 - side * 6, iy = -4 + (1 - open) * 26 + lookY * 12;
	const tw = 1 + 0.07 * Math.sin(t * 3.1 + side);
	return (
		<g>
			<defs>
				<linearGradient id={`${id}sg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={I.dk} /><stop offset="0.42" stopColor={I.mid} /><stop offset="0.8" stopColor={I.lt} /><stop offset="1" stopColor={ice ? '#f2fdff' : '#e8dcff'} /></linearGradient>
				<radialGradient id={`${id}sr`}><stop offset="0" stopColor="#fff" stopOpacity={0.85} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
				<clipPath id={`${id}sc`}><path d={shape} /></clipPath>
			</defs>
			<path d={shape} fill="#fff" />
			<g clipPath={`url(#${id}sc)`}>
				<g transform={`translate(${ix} ${iy}) scale(${K.iris}) translate(${-ix} ${-iy})`}>
				{void_ ? <g>
					{/* the empty stare: a small dim iris floating in the white, no gloss, a trembling pupil */}
					<ellipse cx={ix} cy={iy + 2} rx={66} ry={78} fill={I.dk} /><ellipse cx={ix} cy={iy + 14} rx={58} ry={62} fill={I.mid} opacity={0.7} /><ellipse cx={ix} cy={iy + 6} rx={50} ry={56} fill={I.dk} />
					<ellipse cx={ix} cy={iy + 2} rx={26 + 1.5 * Math.sin(t * 13)} ry={32 + 1.5 * Math.sin(t * 13)} fill="#04161c" />
					<ellipse cx={ix} cy={iy + 2} rx={65} ry={77} fill="none" stroke="#07303a" strokeWidth={8} />
					<path d={`M ${ix - 34} ${iy + 30} A 44 52 0 0 0 ${ix + 34} ${iy + 30} A 50 40 0 0 1 ${ix - 34} ${iy + 30} Z`} fill={I.lt} opacity={0.9} />
				</g> : <>
				<ellipse cx={ix} cy={iy} rx={74} ry={90} fill={`url(#${id}sg)`} />
				{/* rays of the iris */}
				{Array.from({length: 13}).map((_, i) => { const q = 0.35 + (i * 2.44) / 12; return <line key={i} x1={ix + Math.cos(q) * 40} y1={iy + Math.sin(q) * 50} x2={ix + Math.cos(q) * 64} y2={iy + Math.sin(q) * 79} stroke={i % 2 ? '#fff' : I.mid} strokeWidth={5} opacity={i % 2 ? 0.5 : 0.7} strokeLinecap="round" />; })}
				<ellipse cx={ix} cy={iy + 56} rx={46} ry={26} fill={`url(#${id}sr)`} />
				<ellipse cx={ix} cy={iy - 6} rx={40} ry={50} fill={ice ? '#1c3f8c' : cold ? '#06262e' : '#0b3a46'} />
				<ellipse cx={ix} cy={iy} rx={71} ry={87} fill="none" stroke={I.dk} strokeWidth={8} />
				{ice ? <><ellipse cx={ix} cy={iy - 8} rx={27} ry={37} fill="#0c1f4e" /><path d={`M ${ix - 58} ${iy + 10} A 60 72 0 0 0 ${ix + 58} ${iy + 10} A 66 58 0 0 1 ${ix - 58} ${iy + 10} Z`} fill={I.lt} opacity={0.75} /></> : yan ? <ellipse cx={ix} cy={iy - 6} rx={30} ry={40} fill="#062830" /> : cold
					? <path d="M 12 -36 A 38 38 0 1 0 12 36 A 44 44 0 0 1 12 -36 Z" transform={`translate(${ix + 4} ${iy - 4}) rotate(18) scale(${0.86 * tw})`} fill="#ffe9a6" />
					: <path d={spark(6, 45, 17)} transform={`translate(${ix} ${iy - 5}) rotate(8) scale(${tw})`} fill="#fff" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />}
				{/* gloss */}
				{ice ? <><ellipse cx={ix - 26} cy={iy - 44} rx={24} ry={28} fill="#fff" transform={`rotate(-20 ${ix - 26} ${iy - 44})`} /><ellipse cx={ix + 28} cy={iy + 30} rx={13} ry={16} fill="#fff" opacity={0.92} /><circle cx={ix - 30} cy={iy + 44} r={7 * tw} fill="#fff" /><circle cx={ix + 4} cy={iy + 66} r={6} fill="#fff" opacity={0.9} /><path d={spark(4, 15 * tw, 4)} transform={`translate(${ix + 36} ${iy - 30})`} fill="#fff" /></> : yan ? <><ellipse cx={ix - 28} cy={iy - 40} rx={27} ry={22} fill="#fff" transform={`rotate(-24 ${ix - 28} ${iy - 40})`} /><path d={`M ${ix - 44} ${iy + 48} A 60 66 0 0 0 ${ix + 44} ${iy + 48} A 58 48 0 0 1 ${ix - 44} ${iy + 48} Z`} fill="#fff" opacity={0.65} /></> : <ellipse cx={ix - 42} cy={iy - 48} rx={17} ry={14} fill="#fff" opacity={cold ? 0.6 : 1} />}
				<circle cx={ix + 42} cy={iy + 44} r={10} fill="#fff" opacity={cold ? 0.4 : 0.95} /><circle cx={ix + 26} cy={iy + 62} r={5} fill="#fff" opacity={0.8} />
				</>}
				</g>
				{/* shade of the lid */}
				<path d={`M ${xi} ${yi - 6} Q ${cx} ${c} ${xo} ${yo - 6} L ${xo} ${yo + 14} Q ${cx} ${c + 56} ${xi} ${yi + 14} Z`} fill="#4a3a7a" opacity={0.26} />
			</g>
			{void_ && <g><path d={`M ${xi + side * 4} ${B - 8} Q ${cx} ${B + 40} ${xo - side * 6} ${B - 10} Q ${cx} ${B + 16} ${xi + side * 4} ${B - 8} Z`} fill="#6a4a8a" opacity={0.42} /><path d={`M ${xi} ${yi + 10} C ${xi} ${B * 0.65} ${cx - side * K.w * 0.54} ${B} ${cx} ${B}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /><path d={`M ${cx - side * 50} ${B + 26} L ${cx + side * 40} ${B + 30}`} stroke="#6a4a6a" strokeWidth={6} strokeLinecap="round" opacity={0.7} /></g>}
			{/* double eyelid */}
			{ice && !void_ && open > 0.5 && <path d={`M ${cx - side * 58} ${a - K.lash * 0.6 - 10} Q ${cx + side * 14} ${a - K.lash - 34} ${xo - side * 2} ${yo - K.lash - 26}`} stroke="#8a5a6a" strokeWidth={7} fill="none" strokeLinecap="round" />}
			{/* lower lash line: only the outer half, thin */}
			<path d={`M ${xo - side * 4} ${yo + 16} C ${xo - side * 6} ${B * 0.68} ${cx + side * K.w * 0.56} ${B} ${cx - side * 10} ${B}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
			{K.lashes > 1 && <path d={`M ${cx + side * 76} ${B - 26} l ${side * 20} 13`} stroke={INK} strokeWidth={9} strokeLinecap="round" />}
			{/* upper lash line: thin at the nose, thick at the outer corner, with a wing */}
			<path d={`M ${xi - side * 6} ${yi + 6} Q ${cx - side * 10} ${c - K.lash} ${xo + side * 6} ${yo - K.lash * 0.55} L ${xo + side * (12 + K.lash * 0.6)} ${yo - K.lash * 0.5} Q ${xo + side * 14} ${yo + 2} ${xo - side * 2} ${yo + 12} Q ${cx} ${c + 14} ${xi - side * 6} ${yi + 6} Z`} fill={INK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			{K.lashes > 0 && K.lash < 40 && <path d={`M ${xo - side * 6} ${yo - K.lash * 0.6} l ${side * 26} -18${K.lashes > 1 ? ` M ${xo - side * 30} ${yo - K.lash * 0.6 - 22} l ${side * 20} -22` : ''}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />}
			{K.lash >= 40 && <path d={`M ${xo - side * 14} ${yo - 42} L ${xo + side * 22} ${yo - 66} M ${xo - side * 44} ${yo - 62} L ${xo - side * 18} ${yo - 92}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />}
		</g>
	);
};

const Brow: React.FC<{side: -1 | 1; y: number; tilt: number; thick: number}> = ({side, y, tilt, thick}) => (
	<path d={`M ${side * 12} ${y + tilt * 30} L ${side * 206} ${y - tilt * 22}`} stroke={INK} strokeWidth={thick} fill="none" strokeLinecap="round" />
);

type MK = 'grin' | 'o' | 'smile' | 'flat' | 'frown' | 'teeth' | 'yell' | 'wave' | 'smirk' | 'pucker' | 'pout';
const Mouth: React.FC<{kind: MK; open: number}> = ({kind, open}) => {
	const y = 212;
	if (kind === 'grin') {
		const h = 50 + open * 40;
		return (
			<g transform={`translate(0 ${y - 20})`}>
				<path d={`M -112 -16 Q 0 0 112 -16 Q 96 ${h} 0 ${h + 10} Q -96 ${h} -112 -16 Z`} fill="#86202c" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
				<path d="M -100 -11 Q 0 4 100 -11 L 94 10 Q 0 22 -94 10 Z" fill="#fff" />
				<path d={`M -56 ${h - 4} Q 0 ${h - 40} 56 ${h - 4} Q 0 ${h + 10} -56 ${h - 4} Z`} fill="#f07a90" />
			</g>
		);
	}
	if (kind === 'yell') {
		// angry shout (author's reference): straight wide top with a white teeth band, round deep bottom, pink tongue
		const w = 104, h = 92 + Math.max(0.45, open) * 22;
		const D = `M ${-w} -10 L ${w} -10 C ${w} ${h * 0.7} ${w * 0.62} ${h} 0 ${h} C ${-w * 0.62} ${h} ${-w} ${h * 0.7} ${-w} -10 Z`;
		const cid = `ym${Math.round(h * 10)}`;
		return (
			<g transform={`translate(0 ${y - 34})`}>
				<clipPath id={cid}><path d={D} /></clipPath>
				<path d={D} fill="#86202c" />
				<g clipPath={`url(#${cid})`}>
					<rect x={-w} y={-12} width={w * 2} height={30} fill="#fff" />
					<ellipse cx={0} cy={h + 4} rx={w * 0.62} ry={h * 0.42} fill="#f07a90" />
				</g>
				<path d={D} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			</g>
		);
	}
	if (kind === 'teeth') {
		return (
			<g transform={`translate(0 ${y - 10})`}>
				<path d="M -76 -12 Q 0 -2 76 -12 Q 70 42 0 48 Q -70 42 -76 -12 Z" fill="#86202c" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
				<path d="M -68 -8 Q 0 2 68 -8 L 64 12 Q 0 20 -64 12 Z" fill="#fff" />
				<path d="M -56 40 Q 0 24 56 40" stroke="#fff" strokeWidth={11} fill="none" />
			</g>
		);
	}
	if (kind === 'o') {
		const r = 22 + open * 14;
		return (
			<g transform={`translate(0 ${y - 10})`}>
				<ellipse cx={0} cy={0} rx={r * 1.1} ry={r} fill="#86202c" stroke={INK} strokeWidth={12} />
				<ellipse cx={0} cy={r * 0.42} rx={r * 0.62} ry={r * 0.36} fill="#f07a90" />
			</g>
		);
	}
	if (kind === 'wave') return <path d={`M -66 ${y} q 16.5 -18 33 0 q 16.5 18 33 0 q 16.5 -18 33 0 q 16.5 18 33 0`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	if (kind === 'smirk') return <path d={`M -56 ${y - 2} Q 4 ${y + 22} 50 ${y - 6} Q 62 ${y - 14} 70 ${y - 30}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />;
	if (kind === 'pout') return <path d={`M -34 ${y + 8} Q 0 ${y - 14} 34 ${y + 8}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />;
	if (kind === 'pucker')
		return (
			<g stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round">
				<path d={`M -8 ${y - 30} q 30 8 0 26 q 30 8 0 26`} />
			</g>
		);
	if (kind === 'smile') return <path d={`M -44 ${y - 12} Q 0 ${y + 18} 44 ${y - 12}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />;
	if (kind === 'frown') return <path d={`M -64 ${y + 16} Q -40 ${y - 22} 0 ${y - 22} Q 40 ${y - 22} 64 ${y + 16}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />;
	return <path d={`M -30 ${y} L 30 ${y}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />;
};

export const GIRL_CFG = {
	/* яндере: глаза широко, мягкие брови, сладкая улыбка, румянец, тень на лбу */
	yandere: {open: 1.08, round: false, slant: -0.1, brow: -222, bt: -0.35, bw: 15, m: 'smile', look: 0, fx: ['gloom'], bl: 1},
	calm: {open: 0.95, round: false, slant: 0, brow: -200, bt: 0, bw: 15, m: 'smile', look: 0},
	smug: {open: 0.55, round: false, slant: 0.1, brow: -185, bt: 0.1, bw: 17, m: 'o', look: 0},
	shock: {open: 1.12, round: false, slant: -0.15, brow: -235, bt: -0.25, bw: 16, m: 'o', look: 0},
	happy: {open: 0, round: false, slant: 0, brow: -210, bt: -0.15, bw: 15, m: 'grin', look: 0},
	blush: {open: 0.5, round: false, slant: -0.2, brow: -190, bt: -0.4, bw: 15, m: 'o', look: 0.8},
	talk: {open: 0.92, round: false, slant: 0, brow: -200, bt: 0, bw: 15, m: 'o', look: 0},
	angry: {open: 0.89, round: false, slant: 1, brow: -182, bt: 0.75, bw: 19, m: 'frown', look: 0},
	sleep: {open: 0.04, round: false, slant: 0, brow: -200, bt: 0, bw: 15, m: 'flat', look: 0},
	tantrum: {open: 0.89, round: false, slant: 1, brow: -182, bt: 0.75, bw: 19, m: 'yell', look: 0},
	sad: {open: 0.75, round: false, slant: -0.8, brow: -200, bt: -0.8, bw: 15, m: 'frown', look: 0},
	/* evil grin (author's reference 2026-12-12): brows down to the centre, narrowed eyes, wide open smile, strong blush */
	evil: {open: 0.62, round: false, slant: 0.9, brow: -178, bt: 0.85, bw: 19, m: 'grin', look: 0},
	/* full set from the reference study (6 episodes): eye = special eye, fx = marks, bl = strong blush, br = right brow raise, ex = keeps its mouth while speaking */
	rage: {open: 0.8, round: false, slant: 1, brow: -180, bt: 0.9, bw: 20, m: 'frown', look: 0, fx: ['gloom', 'vein']},
	doom: {open: 0, round: false, slant: 0, brow: -205, bt: -0.6, bw: 15, m: 'wave', look: 0, eye: 'shut', fx: ['gloom']},
	cringe: {open: 0.5, round: false, slant: -0.2, brow: -205, bt: -0.5, bw: 15, m: 'wave', look: 0, fx: ['tint', 'sweat']},
	dread: {open: 1, round: false, slant: 0, brow: -180, bt: -0.6, bw: 15, m: 'wave', look: 0, eye: 'glass', fx: ['blue', 'sweat']},
	bored: {open: 0.45, round: false, slant: 0, brow: -195, bt: 0, bw: 15, m: 'flat', look: 0},
	meh: {open: 0.5, round: false, slant: 0.1, brow: -192, bt: 0.1, bw: 16, m: 'o', look: 0, br: 46},
	cocky: {open: 0.5, round: false, slant: 0.2, brow: -190, bt: 0.3, bw: 17, m: 'smirk', look: 0.4},
	proud: {open: 0, round: false, slant: 0, brow: -215, bt: -0.1, bw: 15, m: 'smile', look: 0, eye: 'shut', fx: ['sparkle']},
	sideeye: {open: 0.48, round: false, slant: 0.1, brow: -195, bt: 0.1, bw: 16, m: 'flat', look: 1.7},
	panic: {open: 1, round: false, slant: 0, brow: -178, bt: -0.6, bw: 15, m: 'wave', look: 0, eye: 'glass', fx: ['sweat', 'stress']},
	stunned: {open: 1, round: false, slant: 0, brow: -190, bt: -0.15, bw: 15, m: 'flat', look: 0, eye: 'dot'},
	worry: {open: 1.05, round: false, slant: -0.6, brow: -225, bt: -0.75, bw: 15, m: 'wave', look: 0, fx: ['sweat']},
	scream: {open: 1.12, round: false, slant: -0.2, brow: -242, bt: -0.4, bw: 16, m: 'yell', look: 0, fx: ['stress'], ex: true},
	inlove: {open: 1, round: false, slant: 0, brow: -218, bt: -0.3, bw: 15, m: 'grin', look: 0, eye: 'heart', fx: ['hearts'], bl: 1, ex: true},
	starry: {open: 1, round: false, slant: 0, brow: -228, bt: -0.3, bw: 15, m: 'o', look: 0, eye: 'star', fx: ['sparkle'], bl: 1},
	excited: {open: 1.1, round: false, slant: -0.1, brow: -232, bt: -0.3, bw: 15, m: 'teeth', look: 0, fx: ['sparkle'], bl: 1, ex: true},
	joy: {open: 0, round: false, slant: 0, brow: -218, bt: -0.2, bw: 15, m: 'grin', look: 0, fx: ['sparkle'], bl: 1, ex: true},
	dreamy: {open: 0, round: false, slant: 0, brow: -212, bt: -0.35, bw: 15, m: 'smile', look: 0, eye: 'shut', fx: ['hearts'], bl: 1},
	shy: {open: 0, round: false, slant: 0, brow: -208, bt: -0.6, bw: 15, m: 'wave', look: 0, eye: 'shut', fx: ['sweat'], bl: 1},
	caught: {open: 0.5, round: false, slant: -0.3, brow: -200, bt: -0.5, bw: 15, m: 'wave', look: 1.5, fx: ['sweat'], bl: 1},
	tender: {open: 0.55, round: false, slant: -0.2, brow: -205, bt: -0.4, bw: 15, m: 'smile', look: 0, bl: 1},
	pout: {open: 0, round: false, slant: 0, brow: -188, bt: 0.45, bw: 17, m: 'pout', look: 0, eye: 'shut', bl: 1},
	cry: {open: 0, round: false, slant: 0, brow: -205, bt: -0.85, bw: 15, m: 'frown', look: 0, eye: 'shut', fx: ['tears']},
	teary: {open: 1, round: false, slant: -0.6, brow: -218, bt: -0.8, bw: 15, m: 'o', look: 0, fx: ['teary']},
	happycry: {open: 0, round: false, slant: 0, brow: -212, bt: -0.45, bw: 15, m: 'grin', look: 0, fx: ['drop'], bl: 1, ex: true},
	innocent: {open: 1, round: true, slant: 0, brow: -225, bt: -0.25, bw: 15, m: 'o', look: 0, fx: ['sparkle']},
	kiss: {open: 0, round: false, slant: 0, brow: -212, bt: -0.3, bw: 15, m: 'pucker', look: 0, eye: 'shut', fx: ['hearts'], bl: 1},
	confused: {open: 0.9, round: false, slant: -0.2, brow: -205, bt: -0.2, bw: 15, m: 'wave', look: 0.6, br: 50, fx: ['q']},
	alert: {open: 1.12, round: false, slant: -0.1, brow: -240, bt: -0.2, bw: 16, m: 'o', look: 0, fx: ['ex', 'stress']},
	snore: {open: 0, round: false, slant: 0, brow: -205, bt: -0.1, bw: 15, m: 'o', look: 0, eye: 'shut', fx: ['z']},
};
export type GIRL_CFG_T = {open: number; round: boolean; slant: number; brow: number; bt: number; bw: number; m: string; look: number; eye?: EyeKind; fx?: FxKind[]; bl?: number; br?: number; ex?: boolean};

const GirlBust1: React.FC<GirlProps> = ({x, y, s = 1, expr, t = 0, look = 0, lookY = 0, mouth, tilt = 0, speak, headOnly = false, neckEnd = 440, hairLen: hairLen0 = 1500, lockLen: lockLen0 = 1500, part = "all", flush = 0, back = false}) => {
	const LK = useLook();
	const KP = React.useContext(KissCtx) ?? {dx: 0, mx: 0};
	const neckSk = `translate(${KP.dx * 2} 0) skewX(${(-Math.atan(KP.dx / 280) * 180) / Math.PI})`; // chin end moves with the head, collar end stays
	const HAIR_TOP = LK.hair?.top ?? '#9a7cb4', HAIR = LK.hair?.base ?? '#8a6ca6', HAIR_DK = LK.hair?.dk ?? '#7c609a', HAIR_FR = LK.hair?.fr ?? '#644a84', HAIR_LINE = LK.hair?.line ?? '#4e3868', HAIR_HI = LK.hair?.hi ?? '#cdb8e6';
	const style = LK.style ?? 'long';
	const hairLen = style === 'long' ? hairLen0 : style === 'bob' ? 330 : style === 'pony' ? 300 : 120;
	const lockLen = style === 'long' ? lockLen0 : style === 'bob' ? 300 : style === 'pony' ? 330 : 60;
	const id = React.useMemo(() => `gb${uid++}`, []);
	const ph = (t + 1.1) % 3.3;
	const blink = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
	const sway = Math.sin(t * 1.4) * 3;
	const breathe = Math.sin(t * 2.2) * 5;

	const cfg = GIRL_CFG[expr] as {open: number; round: boolean; slant: number; brow: number; bt: number; bw: number; m: string; look: number; eye?: EyeKind; fx?: FxKind[]; bl?: number; br?: number; ex?: boolean};
	const fx = cfg.fx ?? [];
	const strong = expr === 'blush' || expr === 'evil' || !!cfg.bl;
	const open = cfg.open * (1 - blink) * (LK.adult ? 0.8 : 1);
	const lk = look + cfg.look;
	/* speak defined: lip sync is driven by the film. Silent → nearly closed (a short shock keeps a small «о»);
	   speaking → the mouth opens per syllable whatever the emotion (brows/eyes stay), tantrum keeps its yell */
	const mo = mouth ?? (expr === 'talk' ? Math.abs(Math.sin(t * 8)) : speak === undefined ? 0.6 : expr === 'shock' ? 0.4 : 0.05);
	let mKind = (expr === 'talk' && mo < 0.25 ? 'smile' : cfg.m) as MK;
	if (speak === false && (expr === 'smug' || expr === 'blush')) mKind = 'smile';
	if (speak && expr !== 'tantrum' && expr !== 'sleep' && expr !== 'happy' && expr !== 'evil' && !cfg.ex && expr !== 'snore') mKind = 'o';
	const blushK = strong ? 1 : expr === 'shock' || expr === 'happy' ? 0.6 : 0.3;

	// traced face: straight cheeks, then a long taper to a soft V chin
	const face = 'M -292 -230 L -277 -90 L -263 0 L -257 40 Q -250 120 -209 176 Q -150 252 -66 302 Q -27 320 0 320 Q 27 320 66 302 Q 150 252 209 176 Q 250 120 257 40 L 263 0 L 277 -90 L 292 -230 Z';
	const lockL = `M -330 -330 C -344 -150 -368 150 ${-386 + sway * 1.5} ${lockLen} L ${-230 + sway * 1.5} ${lockLen} L -236 180 Q -250 100 -257 40 L -263 0 L -277 -90 L -292 -230 Q -300 -300 -330 -330 Z`;
	const lockR = `M 330 -330 C 344 -150 368 150 ${386 + sway * 1.5} ${lockLen} L ${230 + sway * 1.5} ${lockLen} L 236 180 Q 250 100 257 40 L 263 0 L 277 -90 L 292 -230 Q 300 -300 330 -330 Z`;
	const zig: [number, number][] = [
		[-290, -172], [-222, -110], [-170, -165], [-114, -108], [-60, -188], [0, -106], [60, -188], [114, -108], [170, -165], [222, -110], [290, -172],
	];
	// neat fringe: a straight, slightly arched cut with a few thin slits, longer at the temples
	const SL: [number, number][] = [[-196, 46], [-92, 74], [34, 58], [112, 34], [206, 62]];
	const cut = (xx: number) => -122 + Math.pow(Math.abs(xx) / 290, 3) * 34;
	const neat = `M -290 -172 L -282 ${cut(-282)} ` + SL.map(([sx, h]) => `L ${sx - 11} ${cut(sx) + 3} Q ${sx - 2} ${cut(sx) - h * 0.4} ${sx + (sx < 0 ? 5 : -5)} ${cut(sx) - h} Q ${sx + 6} ${cut(sx) - h * 0.4} ${sx + 11} ${cut(sx) - 3}`).join(' ') + ` L 282 ${cut(282)} L 290 -172`;
	return (
		<g transform={`translate(${x} ${y + breathe * 0.2 * s}) scale(${s})`}>
			<defs>
				<linearGradient id={`${id}hair`} gradientUnits="userSpaceOnUse" x1="0" y1="-790" x2="0" y2={LK.tips ? Math.max(hairLen, 400) : 1500}>
					<stop offset="0" stopColor={HAIR_TOP} />
					<stop offset="0.3" stopColor={HAIR} />
					<stop offset="0.6" stopColor={HAIR_DK} />
					{LK.tips ? <><stop offset="0.74" stopColor={HAIR_FR} /><stop offset="0.92" stopColor={LK.tips} /><stop offset="1" stopColor={LK.tips} /></> : <stop offset="1" stopColor={HAIR_FR} />}
				</linearGradient>
				<linearGradient id={`${id}bang`} gradientUnits="userSpaceOnUse" x1="0" y1="-704" x2="0" y2="-100">
					<stop offset="0" stopColor={HAIR_TOP} />
					<stop offset="0.35" stopColor={HAIR} />
					<stop offset="0.62" stopColor={HAIR_DK} />
					<stop offset="0.8" stopColor={LK.neat ? HAIR_DK : HAIR_FR} />
					<stop offset="1" stopColor={LK.neat ? HAIR_FR : HAIR_LINE} />
				</linearGradient>
				<radialGradient id={`${id}blush`}>
					<stop offset="0" stopColor="#f2546c" stopOpacity={0.75} />
					<stop offset="1" stopColor="#f2546c" stopOpacity={0} />
				</radialGradient>
			</defs>
			{back && <path d={`M -66 250 L -66 ${headOnly ? neckEnd : 520} Q 0 ${(headOnly ? neckEnd : 520) + 24} 66 ${headOnly ? neckEnd : 520} L 66 250 Z`} fill="#f9dcca" stroke={INK} strokeWidth={9} />}
			{part !== "front" && <g transform={`translate(${KP.dx} ${KP.dy ?? 0}) rotate(${tilt + sway * 0.15} 0 290)`}>{/* back hair: tall dome, long straight sides */}
			{style === 'pony' && <g transform={`rotate(${sway * 1.6} 250 -600)`}>
				<path d={`M 170 -690 C 470 -760 600 -420 560 -60 C 540 160 470 360 400 470 L 380 330 L 330 420 C 370 200 420 -60 380 -300 C 350 -470 280 -560 170 -560 Z`} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				<path d="M 430 -520 C 500 -330 490 -90 440 150" stroke={HAIR_LINE} strokeWidth={8} fill="none" strokeLinecap="round" />
				<ellipse cx={250} cy={-640} rx={70} ry={52} transform="rotate(-25 250 -640)" fill={LK.scrunchie ?? '#7fd0b8'} stroke={INK} strokeWidth={14} />
			</g>}
			{style === 'pigs' && [-1, 1].map((sd) => (
				<g key={sd} transform={`rotate(${sway * 1.4 * sd} ${sd * 360} -260)`}>
					{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={sd * (420 + i * 12)} cy={-150 + i * 150} rx={92 - i * 10} ry={96} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} />)}
					<path d={`M ${sd * 470} 390 l ${sd * -30} 120 M ${sd * 470} 390 l ${sd * 30} 110`} stroke={INK} strokeWidth={LW} fill="none" strokeLinecap="round" />
					<g transform={`translate(${sd * 400} -280)`}><path d="M 0 0 L -90 -60 L -90 60 Z M 0 0 L 90 -60 L 90 60 Z" fill={LK.scrunchie ?? '#f26a8a'} stroke={INK} strokeWidth={12} strokeLinejoin="round" /><circle r={30} fill={LK.scrunchie ?? '#f26a8a'} stroke={INK} strokeWidth={12} /></g>
				</g>
			))}
			{style === 'bun' && <g>
				<circle cx={0} cy={-880} r={170} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} />
				<path d="M -100 -920 Q 0 -1010 100 -920 M -120 -850 Q 0 -940 120 -850" stroke={HAIR_LINE} strokeWidth={8} fill="none" strokeLinecap="round" />
			</g>}
			{style !== 'long' && <path d={`M -388 -330 C -392 -620 -230 -790 0 -790 C 230 -790 392 -620 388 -330 C 396 ${hairLen - 260} 392 ${hairLen - 90} ${340 + sway} ${hairLen} Q ${sway} ${hairLen + 50} ${-340 + sway} ${hairLen} C -392 ${hairLen - 90} -396 ${hairLen - 260} -388 -330 Z`} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} />}
			{style === 'long' && KP.dx > 0 && (() => { const h = (y: number) => (y - 290) * Math.tan((tilt * Math.PI) / 180), B = hairLen; return <path d={`M -388 -330 C -392 -620 -230 -790 0 -790 C 230 -790 392 -620 388 -330 C 374 -150 330 150 ${190 + h(450)} 450 L ${120 + h(B)} ${B - 60} L ${40 + h(B) + sway} ${B + 40} L ${-50 + h(B) + sway} ${B - 50} L ${-160 + h(B) + sway} ${B + 30} L ${-250 + h(B) + sway} ${B - 30} Q ${-380 + h(B) + sway} ${B} ${-412 + h(B) + sway} ${B - 120} L ${-405 + h(450)} 450 C -392 250 -374 -150 -388 -330 Z`} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />; })()}
			{style === 'long' && KP.dx <= 0 && <path d={`M -388 -330 C -392 -620 -230 -790 0 -790 C 230 -790 392 -620 388 -330 C 374 -150 388 250 400 450 L ${412 + sway} ${hairLen - 120} Q ${380 + sway} ${hairLen} ${250 + sway} ${hairLen + 20} L ${170 + sway} ${hairLen - 60} L ${60 + sway} ${hairLen + 40} L ${-50 + sway} ${hairLen - 50} L ${-160 + sway} ${hairLen + 30} L ${-250 + sway} ${hairLen - 30} Q ${-380 + sway} ${hairLen} ${-412 + sway} ${hairLen - 120} L -400 450 C -388 250 -374 -150 -388 -330 Z`} fill={`url(#${id}hair)`} stroke={INK} strokeWidth={LW} />}</g>}
			{back && <g transform={`rotate(${tilt + sway * 0.15} 0 290)`}>
				{/* seen from behind: the crown with its shine ring and locks running down the back */}
				{[-300, -200, -100, 0, 100, 200, 300].map((a, i) => (
					<path key={a} d={`M ${a * 0.3} -720 C ${a * 1.05} -420 ${a * 1.08 + (i % 2 ? 14 : -14)} 200 ${a * 1.12 + sway} ${hairLen - 140 - (i % 2) * 60}`} stroke={HAIR_LINE} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.75} />
				))}
				{[-230, -130, -30, 70, 170].map((a, i) => {
					const yy = -560 + Math.pow(Math.abs(a + 30) / 230, 2) * 90;
					return <path key={a} d={`M ${a - 48} ${yy + 8} Q ${a} ${yy - 24} ${a + 48} ${yy - 8} Q ${a} ${yy + 16} ${a - 48} ${yy + 8} Z`} fill={HAIR_HI} opacity={i % 2 ? 0.7 : 0.9} transform={`rotate(${(a + 30) * 0.14} ${a} ${yy})`} />;
				})}
			</g>}
			{part !== "back" && !back && <>
			{!headOnly && (<>{/* body: own outfit — cream blouse with red ribbon under a lavender cardigan */}
			<g transform={`translate(0 ${breathe})`}>
				<path d="M -330 1500 Q -330 560 -150 500 L 150 500 Q 330 560 330 1500 Z" fill="#b8a4d8" stroke={INK} strokeWidth={LW} />
				<path d="M -150 500 L -60 1500 L 60 1500 L 150 500 Z" fill="#fbf4ea" stroke={INK} strokeWidth={LW} />
				<path d="M -88 502 L 0 600 L 88 502" fill="#fbf4ea" stroke={INK} strokeWidth={LW} />
				<path d="M 0 600 l -62 -30 l 6 60 Z M 0 600 l 62 -30 l -6 60 Z" fill="#d6455a" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
				<circle cx={0} cy={600} r={15} fill="#b83246" stroke={INK} strokeWidth={6} />
				{[720, 840, 960].map((yy) => (
					<circle key={yy} cx={0} cy={yy} r={11} fill="#e8dccc" stroke={INK} strokeWidth={5} />
				))}
			</g></>)}
			{/* very thin neck */}
			<path d={headOnly ? `M -60 280 L -60 ${neckEnd} Q 0 ${neckEnd + 30} 60 ${neckEnd} L 60 280 Z` : "M -60 280 L -60 520 Q 0 536 60 520 L 60 280 Z"} transform={KP.dx ? neckSk : undefined} fill={SKIN} stroke={INK} strokeWidth={10} />
			<path d="M -55 300 Q 0 380 55 300 L 55 280 L -55 280 Z" transform={KP.dx ? neckSk : undefined} fill={SKIN_SH} />
			<g transform={`translate(${KP.dx} ${KP.dy ?? 0}) rotate(${tilt + sway * 0.15} 0 290)`}>
			{/* face */}
			<path d={face} fill={SKIN} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			{/* blush, hatch strokes, freckles */}
			{[-1, 1].map((d) => (
				<g key={d}>
					<ellipse cx={d * 180} cy={130} rx={strong ? 110 : 70} ry={strong ? 70 : 34} fill={`url(#${id}blush)`} opacity={blushK} />
					{(strong || expr === 'shock' || expr === 'happy') &&
						[0, 1, 2].map((k) => <line key={k} x1={d * (140 + k * 28)} y1={146} x2={d * (152 + k * 28)} y2={120} stroke="#c85a6a" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
					{[[-198, 105], [-165, 125], [-227, 132]].map(([a, b], i) => (
						<circle key={i} cx={-d * a} cy={b} r={8} fill="#d6927e" opacity={0.85} />
					))}
				</g>
			))}
			<FaceFlush face={face} k={flush} id={id} cy={130} w={180} />
			<Fx fx={fx.filter((k) => k === 'tint' || k === 'blue')} t={t} face={face} ey={-12} id={`${id}t`} />
			{/* nose: tiny hook */}
			<path d="M 10 40 Q 2 64 8 90" transform={`translate(${KP.mx * 0.32} 0)${KP.mx < 0 ? ' scale(-1 1)' : ''}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
			{!KP.hideMouth && <g transform={`translate(${KP.mx} 0)`}><Mouth kind={mKind} open={mo} /></g>}
			{expr === 'sad' && <path d="M -190 60 q -16 44 0 64 q 16 -20 0 -64 Z" fill="#9ad4f4" stroke={INK} strokeWidth={6} />}
			{/* side locks: thick wedges outside the face, widening down */}
			{style !== 'bun' && KP.dx >= 0 && <path d={lockL} fill={`url(#${id}hair)`} />}
			{style !== 'bun' && KP.dx <= 0 && <path d={lockR} fill={`url(#${id}hair)`} />}
			{/* only the long edges are inked: no seam where the locks meet the crown */}
			{style !== 'bun' && KP.dx >= 0 && <path d={lockL} stroke={INK} strokeWidth={LW} fill="none" strokeLinejoin="round" />}
			{style !== 'bun' && KP.dx <= 0 && <path d={lockR} stroke={INK} strokeWidth={LW} fill="none" strokeLinejoin="round" />}
			{style === 'long' && [-1, 1].filter((d) => d * KP.dx <= 0).map((d) => (
				<g key={'sl' + d} stroke={HAIR_LINE} strokeWidth={8} fill="none" strokeLinecap="round">
					<path d={`M ${d * 320} 200 L ${d * 326 + sway} 520`} />
					<path d={`M ${d * 300} 760 L ${d * 306 + sway} 1100`} />
				</g>
			))}
			{/* crown + fringe with zig-zag edge */}
			<path
				d={LK.neat ? `${neat} L 300 -330 C 306 -570 190 -704 0 -704 C -190 -704 -306 -570 -300 -330 Z` : `M -300 -330 C -306 -570 -190 -704 0 -704 C 190 -704 306 -570 300 -330 L 290 -172 ${zig
					.slice()
					.reverse()
					.slice(1)
					.map(([a, b]) => `L ${a} ${b}`)
					.join(' ')} Z`}
				fill={`url(#${id}bang)`}
			/>
			{/* zig-zag edge: medium ink */}
			<path d={LK.neat ? neat : `M ${zig.map(([a, b]) => `${a} ${b}`).join(' L ')}`} stroke={INK} strokeWidth={LK.neat ? 14 : ZW} fill="none" strokeLinejoin="round" strokeLinecap="round" />
			{/* thin hairline arc between crown and fringe */}
			<path d="M -300 -330 C -306 -570 -190 -704 0 -704 C 190 -704 306 -570 300 -330" stroke={INK} strokeWidth={7} fill="none" />
			{/* fringe strand lines */}
			{[-215, -115, 5, 125, 225].map((a, i) => (
				<path key={a} d={`M ${a} ${-470 + (i % 2) * 40} L ${a + 2} ${-270 + (i % 2) * 20}`} stroke={HAIR_LINE} strokeWidth={8} strokeLinecap="round" />
			))}
			{/* shine dashes on the crown arc */}
			{[-190, -100, -10, 80, 170, 245].map((a) => {
				const yy = -600 + Math.pow(Math.abs(a - 30) / 220, 2) * 70;
				return <rect key={a} x={a - 26} y={yy - 9} width={52} height={18} rx={9} fill={HAIR_HI} transform={`rotate(${(a - 30) * 0.12} ${a} ${yy})`} />;
			})}
			{/* eyes + brows sit over the fringe like in the reference */}
			{cfg.eye ? ([-1, 1] as const).map((sd) => (
				<SpecialEye key={sd} kind={cfg.eye!} cx={sd * 123} cy={-12} side={sd} look={lk} iris={LK.iris?.mid ?? IRIS} irisDk={LK.iris?.dk ?? IRIS_DK} blink={blink} t={t} />
			)) : LK.eyes ? ([-1, 1] as const).map((sd) => <ShineEye key={sd} side={sd} open={open} round={false} slant={cfg.slant} look={lk} lookY={lookY} t={t} cold={/yandere|evil|rage|angry/.test(expr)} id={`${id}s${sd}`} />) : <>
			<Eye side={-1} open={open} round={cfg.round && open > 0.5} slant={cfg.slant} look={lk} lookY={lookY} irisK={cfg.round ? 1.15 : 1} id={`${id}l`} />
			<Eye side={1} open={open} round={cfg.round && open > 0.5} slant={cfg.slant} look={lk} lookY={lookY} irisK={cfg.round ? 1.15 : 1} id={`${id}r`} /></>}
			<Brow side={-1} y={cfg.brow} tilt={cfg.bt} thick={LK.eyes ? 18 : BROW} />
			<Brow side={1} y={cfg.brow - (cfg.br ?? 0)} tilt={cfg.bt - (cfg.br ? 0.3 : 0)} thick={LK.eyes ? 18 : BROW} />
			<Fx fx={fx.filter((k) => k !== 'tint' && k !== 'blue')} t={t} face={face} ey={-12} id={`${id}f`} />
			{LK.glasses && <g fill="none" stroke="#5a3a2a" strokeWidth={14}>
				{[-1, 1].map((d) => <rect key={d} x={d * 130 - 118} y={-150} width={236} height={190} rx={70} />)}
				<path d="M -12 -90 Q 0 -104 12 -90" />
			</g>}
			{expr === 'blush' && <path d="M 330 -470 q 30 50 0 78 q -30 -28 0 -78 Z" fill="#8ccaf2" stroke={INK} strokeWidth={7} />}
			{(expr === 'angry' || expr === 'tantrum') && (
				<g transform="translate(360 -640)" stroke="#e0485e" strokeWidth={13} strokeLinecap="round" fill="none">
					<path d="M -40 -8 q 28 0 28 -28 M 8 -36 q 0 28 28 28 M 36 12 q -28 0 -28 28 M -12 40 q 0 -28 -28 -28" />
				</g>
			)}
			{/* own accessory: gold star clip (reference has a triangle — we don't copy it) */}
			{LK.moon && <g transform="translate(214 -470) rotate(28)"><path d="M 26 -62 A 64 64 0 1 0 26 62 A 72 72 0 0 1 26 -62 Z" fill="#f2e2a4" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><path d="M -28 -26 A 44 44 0 0 0 -30 20" stroke="#fffdf0" strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
			{LK.clip !== false && <path d="M 150 -690 l 15 32 l 35 4 l -26 23 l 8 35 l -32 -19 l -32 19 l 8 -35 l -26 -23 l 35 -4 Z" fill="#f4c94c" stroke={INK} strokeWidth={10} strokeLinejoin="round" />}
			<FlushSteam k={flush} t={t} y={-760} ink={INK} />
			</g>
		</>}</g>
	);
};

/* v1 = old look (episodes 1–6), v2 = our own head style; chosen by HeadStyleCtx */
export const GirlBust: React.FC<GirlProps> = (p) => (useHeadStyle() === 'v2' ? <GirlHead2 {...p} /> : <GirlBust1 {...p} />);
