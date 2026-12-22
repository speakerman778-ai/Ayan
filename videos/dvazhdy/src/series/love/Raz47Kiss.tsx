import React from 'react';
import {CAST} from './Cast';
import {MOON} from './Raz47Sets';

/* «47 раз»: пара в профиль — поцелуй и объятие. Она слева (смотрит вправо), он справа (смотрит влево).
   Начало координат головы — точка касания губ, поэтому при gap = 0 губы прижаты к губам при любом наклоне.
   Руки — цельные конечности: плечо на своём теле, ладонь лежит на теле другого, локоть считается по длине. */
const INK = '#1f1519', SKG = '#f9dcca', SKB = '#fadccb', SHG = '#ecc7b4', SHB = '#efc6b2';
const G = CAST.yuna, B = CAST.yuki;
const HG = {top: '#fde2ea', base: '#f8cedb', dk: '#efb9cb', line: '#a8607e'}, HB = {top: '#6a5048', base: '#543e38', dk: '#44302c', hi: '#a88c80'};
type V = [number, number];

/** elbow: s shoulder, h wrist, lengths a and b, bend side d */
const elbow = (s: V, h: V, a: number, b: number, d: number): V => {
	const dx = h[0] - s[0], dy = h[1] - s[1], L = Math.min(Math.hypot(dx, dy), a + b - 1), q = (a * a - b * b + L * L) / (2 * L), r = Math.sqrt(Math.max(0, a * a - q * q)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
	return [s[0] + ux * q - uy * r * d, s[1] + uy * q + ux * r * d];
};
/** open hand lying on something: wrist at 0,0, fingers along +x: four fingers and the thumb */
const Hand: React.FC<{p: V; a: number; sk: string; s?: number; flip?: boolean; curl?: number}> = ({p, a, sk, s = 1, flip, curl = 0}) => {
	const F: [number, number, number][] = [[-23, 58, -7], [-8, 68, -2], [7, 66, 3], [21, 52, 9]];
	return (
		<g transform={`translate(${p[0]} ${p[1]}) rotate(${a}) scale(${s} ${flip ? -s : s})`} strokeLinecap="round" fill="none">
			{F.map(([y, l, b], i) => { const d = `M 40 ${y} Q ${40 + l * 0.5} ${y + b * 0.3} ${40 + l} ${y + b + curl * 14}`; return <g key={i}><path d={d} stroke={INK} strokeWidth={25} /><path d={d} stroke={sk} strokeWidth={15} /></g>; })}
			<path d="M -16 -26 Q 20 -40 48 -32 Q 58 0 46 30 Q 16 38 -16 26 Z" fill={sk} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M 44 -24 L 44 24" stroke={sk} strokeWidth={14} />
			<path d="M 14 -26 Q 30 -48 56 -52" stroke={INK} strokeWidth={27} /><path d="M 10 -20 Q 30 -48 56 -52" stroke={sk} strokeWidth={17} />
		</g>
	);
};
const Arm: React.FC<{s: V; h: V; a: number; b: number; d: number; w: number; c: string; sh: string; cuff: string; ang: number; sk: string; hs: number; flip?: boolean; curl?: number}> = ({s, h, a, b, d, w, c, sh, cuff, ang, sk, hs, flip, curl}) => {
	const e = elbow(s, h, a, b, d), an = Math.atan2(h[1] - e[1], h[0] - e[0]), ux = Math.cos(an), uy = Math.sin(an), D = `M ${s[0]} ${s[1]} L ${e[0]} ${e[1]} L ${h[0] - ux * 12} ${h[1] - uy * 12}`;
	const n = (k: number, z: number): string => `${h[0] - ux * k - uy * z} ${h[1] - uy * k + ux * z}`;
	return (
		<g strokeLinejoin="round">
			<Hand p={h} a={ang} sk={sk} s={hs} flip={flip} curl={curl} />
			<path d={D} stroke={INK} strokeWidth={w + 14} fill="none" strokeLinecap="round" /><path d={D} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" />
			<path d={`M ${s[0] + (e[0] - s[0]) * 0.25 + 4} ${s[1] + (e[1] - s[1]) * 0.25 + w * 0.3} L ${e[0]} ${e[1] + w * 0.3}`} stroke={sh} strokeWidth={w * 0.26} strokeLinecap="round" opacity={0.75} />
			<path d={`M ${e[0] - 20} ${e[1] - 16} q 18 8 22 26 M ${e[0] + 6} ${e[1] - 26} q 12 8 14 22`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
			<path d={`M ${n(36, -w * 0.52)} L ${n(2, -w * 0.46)} L ${n(2, w * 0.46)} L ${n(36, w * 0.52)} Z`} fill={cuff} stroke={INK} strokeWidth={7} />
			<path d={`M ${n(20, -w * 0.3)} L ${n(20, w * 0.3)}`} stroke={sh} strokeWidth={5} strokeLinecap="round" />
		</g>
	);
};

/** profile, facing right, lips at 0,0 */
const FACE = 'M -40 -230 C -6 -190 -2 -156 -6 -126 C -8 -108 -17 -100 -14 -91 C -8 -76 13 -64 12 -55 C 11 -46 -7 -45 -10 -38 C -9 -30 3 -25 3 -14 C 3 -7 -8 -5 -12 -1 C -6 1 2 5 1 14 C 0 23 -13 24 -15 31 C -17 39 -6 50 -10 64 C -15 82 -36 88 -56 83 C -108 70 -160 46 -196 6 L -230 -110 L -160 -240 Z';
const Eye: React.FC<{o: number; iris: {dk: string; mid: string; lt: string}; lash: number; id: string}> = ({o, iris, lash, id}) => {
	const h = 46 * o;
	if (o < 0.12) return <g stroke={INK} fill="none" strokeLinecap="round"><path d="M -98 -108 Q -64 -72 -22 -98" strokeWidth={lash > 1 ? 13 : 10} />{lash > 1 && <path d="M -30 -94 L -12 -80 M -48 -84 L -36 -66 M -68 -83 L -64 -65" strokeWidth={8} />}</g>;
	const D = `M -96 -104 Q -74 ${-106 - h * 1.1} -24 ${-104 - h * 0.5} Q -16 -92 -26 -74 Q -62 -62 -96 -104 Z`;
	return (
		<g>
			<clipPath id={id}><path d={D} /></clipPath><path d={D} fill="#fff" />
			<g clipPath={`url(#${id})`}><ellipse cx={-42} cy={-104} rx={19} ry={36} fill={iris.mid} /><ellipse cx={-42} cy={-84} rx={15} ry={16} fill={iris.lt} /><ellipse cx={-42} cy={-122} rx={19} ry={18} fill={iris.dk} /><ellipse cx={-40} cy={-104} rx={8} ry={17} fill="#0c1a3c" /><circle cx={-48} cy={-114} r={7} fill="#fff" /><ellipse cx={-42} cy={-104} rx={19} ry={36} fill="none" stroke={iris.dk} strokeWidth={4} /></g>
			<path d={`M -102 -100 Q -74 ${-108 - h * 1.1} -20 ${-105 - h * 0.5}`} stroke={INK} strokeWidth={lash > 1 ? 14 : 11} fill="none" strokeLinecap="round" />
			{lash > 1 && <path d={`M -24 ${-106 - h * 0.5} L -4 ${-112 - h * 0.4} M -40 ${-110 - h * 0.62} L -26 ${-124 - h * 0.6}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />}
			<path d="M -30 -74 Q -52 -68 -70 -80" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	);
};
const Lips: React.FC<{c: string}> = ({c}) => <g><path d="M -14 -1 C -9 -8 -8 -20 -4 -27 C 3 -24 4 -8 -14 -1 Z M -14 -1 C -6 1 2 6 1 14 C 0 20 -8 23 -12 22 C -10 12 -12 6 -14 -1 Z" fill={c} /><path d="M -26 -3 Q -18 1 -11 -1" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
const Blush: React.FC<{k: number}> = ({k}) => <g opacity={k}><ellipse cx={-92} cy={-44} rx={46} ry={25} fill="#f4708a" opacity={0.5} /><path d="M -112 -36 l 10 -18 M -94 -34 l 10 -18 M -76 -34 l 9 -18" stroke="#d8506e" strokeWidth={5} strokeLinecap="round" /></g>;

const HeadG: React.FC<{o: number; flush: number; t: number}> = ({o, flush, t}) => {
	const w = 5 * Math.sin(t * 1.5);
	const cap = 'M 6 -138 C 18 -236 -22 -338 -124 -358 C -266 -384 -384 -290 -386 -128 C -387 -40 -384 30 -380 120';
	return (
		<g strokeLinejoin="round">
			<path d={FACE} fill={SKG} stroke={INK} strokeWidth={8} />
			<path d="M -56 83 C -108 70 -160 46 -196 6 L -196 -60 C -170 0 -120 46 -50 62 Z" fill={SHG} opacity={0.6} />
			<Lips c="#e8788c" /><Blush k={flush} /><Eye o={o} iris={G.lk.iris!} lash={2} id="r47eg" />
			<path d="M -98 -166 Q -62 -186 -24 -168" stroke={HG.line} strokeWidth={8} fill="none" strokeLinecap="round" />
			<path d={`${cap} L -206 130 C -196 40 -186 -40 -166 -148 L -130 -134 L -112 -150 L -84 -134 L -64 -150 L -34 -132 L -18 -148 Z`} fill="url(#r47hg)" />
			<path d={`${cap} M -166 -148 L -130 -134 L -112 -150 L -84 -134 L -64 -150 L -34 -132 L -18 -148 L 6 -138`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
			<path d="M -130 -140 Q -134 -210 -160 -270 M -84 -140 Q -86 -220 -110 -290 M -36 -138 Q -34 -220 -64 -300 M -250 80 Q -262 -60 -220 -190 M -320 90 Q -330 -80 -280 -220" stroke={HG.line} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
			<path d="M -300 -230 Q -210 -318 -86 -296" stroke="#fffafc" strokeWidth={13} strokeDasharray="34 20 60 18" fill="none" strokeLinecap="round" />
			{/* the lock in front of the ear */}
			<path d={`M -170 -150 C -146 -60 -164 60 ${-138 + w} 216 C ${-168 + w} 196 -204 160 -208 90 C -214 10 -208 -80 -202 -156 Z`} fill="url(#r47hg)" stroke={INK} strokeWidth={8} /><path d={`M -182 -120 C -172 -20 -188 70 ${-166 + w} 170`} stroke={HG.line} strokeWidth={5} fill="none" strokeLinecap="round" />
			<path d={MOON} transform="translate(-196 -196) rotate(-14) scale(.62)" fill="#ffe28a" stroke={INK} strokeWidth={8} />
		</g>
	);
};
const CURL = (() => { const N = 14, H = [30, 52, 26, 44, 24, 50, 34, 22, 48, 30, 42, 24, 46, 30], P: V[] = Array.from({length: N + 1}).map((_, i) => { const a = -(0.03 + (1.24 * (i + (i && i < N ? 0.32 * Math.sin(i * 3.7) : 0))) / N) * Math.PI, z = 1 + 0.03 * Math.sin(i * 2.4); return [-172 + 206 * z * Math.cos(a), -168 + 196 * z * Math.sin(a)]; }); return P.map((p, i) => { if (!i) return `M ${p[0]} ${p[1]}`; const o = P[i - 1], mx = (p[0] + o[0]) / 2 + 172, my = (p[1] + o[1]) / 2 + 168, l = Math.hypot(mx, my); return `Q ${-172 + mx * (1 + H[i - 1] / l)} ${-168 + my * (1 + H[i - 1] / l)} ${p[0]} ${p[1]}`; }).join(' '); })();
const HeadB: React.FC<{o: number; flush: number}> = ({o, flush}) => (
	<g strokeLinejoin="round">
		<path d={FACE} fill={SKB} stroke={INK} strokeWidth={8} />
		<path d="M -56 83 C -108 70 -160 46 -196 6 L -196 -60 C -170 0 -120 46 -50 62 Z" fill={SHB} opacity={0.6} />
		<Lips c="#d98a80" /><Blush k={flush} /><Eye o={o} iris={B.lk.iris!} lash={1} id="r47eb" />
		<path d="M -104 -154 Q -64 -178 -22 -158" stroke={HB.dk} strokeWidth={13} fill="none" strokeLinecap="round" />
		<path d={`${CURL} L -276 40 L -254 6 L -236 58 L -216 0 L -208 -90 L -176 -30 L -164 -124 L -136 -92 L -122 -140 L -86 -106 L -74 -148 L -38 -116 L -26 -152 L 12 -122 Z`} fill="url(#r47hb)" stroke={INK} strokeWidth={9} />
		<path d="M -196 -98 Q -160 -112 -158 -72 Q -160 -30 -188 -30 Q -206 -40 -204 -70 Z" fill={SKB} stroke={INK} strokeWidth={7} /><path d="M -188 -80 Q -172 -84 -174 -62" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
		<path d="M -110 -160 Q -120 -230 -180 -290 M -50 -160 Q -60 -240 -110 -310 M -240 -60 Q -300 -120 -300 -200 M -200 -130 Q -240 -190 -230 -260" stroke="#241816" strokeWidth={6} fill="none" strokeLinecap="round" />
		<path d="M -262 -270 Q -190 -338 -96 -314" stroke={HB.hi} strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.85} />
	</g>
);
const BodyG: React.FC = () => (
	<g strokeLinejoin="round">
		<path d="M -72 696 L -34 1300 L -350 1300 L -300 696 Z" fill={G.o.pants} stroke={INK} strokeWidth={9} /><path d="M -120 730 L -110 1290 M -180 734 L -190 1290 M -240 730 L -270 1290" stroke={G.o.pantsSh} strokeWidth={9} />
		<path d="M -62 40 L -82 190 L -216 170 L -212 10 Z" fill={SKG} stroke={INK} strokeWidth={8} /><path d="M -62 60 Q -130 90 -210 40 L -212 90 Q -140 132 -70 116 Z" fill={SHG} opacity={0.8} />
		<path d="M -92 168 C -48 214 -8 280 -6 356 C -6 440 -66 512 -76 610 L -58 716 Q -180 748 -306 714 L -276 596 C -274 480 -312 390 -304 262 C -298 190 -262 156 -214 146 Q -150 190 -92 168 Z" fill={G.o.top} stroke={INK} strokeWidth={9} />
		<path d="M -304 262 C -312 390 -274 480 -276 596 L -300 700 L -236 712 C -240 560 -250 420 -262 300 Z" fill={G.o.topSh} /><path d="M -62 640 L -300 640" stroke={G.o.topSh} strokeWidth={6} />
		{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${-84 - i * 32} 652 l -3 58`} stroke="#c8bcc6" strokeWidth={5} strokeLinecap="round" />)}
		{[0, 1, 2].map((i) => <path key={i} d={`M ${-66 - i * 52} 380 q -16 30 0 60 q 16 30 0 60 q -16 30 0 60`} stroke="#d8ccd6" strokeWidth={6} fill="none" strokeLinecap="round" />)}
		<path d="M -218 138 Q -150 186 -84 160 L -78 192 Q -150 222 -228 172 Z" fill={G.o.top} stroke={INK} strokeWidth={7} />
	</g>
);
const HairG: React.FC<{t: number; tilt: number; dx: number}> = ({t, tilt, dx}) => { const w = 9 * Math.sin(t * 1.3), r = (tilt * Math.PI) / 180, hx = dx - 385 * Math.cos(r) + 60 * Math.sin(r), hy = 385 * Math.sin(r) + 60 * Math.cos(r) - 26; return (
	<g strokeLinejoin="round"><path d={`M ${hx} ${hy} C ${hx - 6} ${hy + 180} ${-430 + w + dx * 0.4} 420 ${-412 + w} 800 L ${-380 + w} 850 L ${-352 + w} 806 L ${-322 + w} 862 L ${-290 + w} 810 L ${-262 + w} 836 C ${-250 + w} 560 -262 330 ${-206 + dx} 150 L ${-230 + dx} ${hy} Z`} fill="url(#r47hl)" stroke={INK} strokeWidth={9} /><path d={`M ${-335 + dx} 210 C -346 370 ${-376 + w} 560 ${-362 + w} 780 M ${-280 + dx} 210 C -300 340 ${-326 + w} 560 ${-312 + w} 790`} stroke={HG.line} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} /></g>
); };
const BodyB: React.FC = () => (
	<g strokeLinejoin="round">
		<path d="M -46 790 L -60 1360 L -330 1360 L -350 790 Z" fill={B.o.pants} stroke={INK} strokeWidth={9} /><path d="M -190 830 L -200 1350" stroke={B.o.pantsSh} strokeWidth={9} />
		<path d="M -66 40 L -84 190 L -230 170 L -224 0 Z" fill={SKB} stroke={INK} strokeWidth={8} /><path d="M -66 64 Q -130 96 -224 40 L -226 90 Q -140 136 -74 118 Z" fill={SHB} opacity={0.8} />
		<path d="M -92 160 C -36 214 -6 300 -6 392 C -8 500 -40 590 -40 700 L -34 816 Q -190 850 -366 812 L -356 620 C -366 470 -392 350 -368 246 C -348 172 -290 136 -226 122 Q -150 186 -92 160 Z" fill={B.o.top} stroke={INK} strokeWidth={9} />
		<path d="M -368 246 C -392 350 -366 470 -356 620 L -362 800 L -288 818 C -296 640 -312 460 -318 320 Z" fill={B.o.topSh} /><path d="M -40 746 Q -190 776 -360 742" stroke={B.o.topSh} strokeWidth={9} fill="none" />
		{/* hood lying on the back, white tee at the throat */}
		<path d="M -92 160 L -86 132 Q -120 150 -150 150 L -150 180 Z" fill="#fff" stroke={INK} strokeWidth={6} />
		<path d="M -112 172 Q -190 120 -236 66 Q -330 60 -384 150 Q -396 220 -350 268 Q -250 296 -150 226 Z" fill={B.o.topSh} stroke={INK} strokeWidth={8} /><path d="M -170 170 Q -250 214 -346 190" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
		<path d="M -112 206 Q -96 290 -108 372" stroke="#e8e2da" strokeWidth={8} fill="none" strokeLinecap="round" />
	</g>
);

/** gap: distance between the lips (0 = touching). hug > 0: heads pass each other, the head of `front` is nearer to us */
export const Pair47: React.FC<{t: number; gap?: number; hug?: number; front?: 'g' | 'b'; eyesG?: number; eyesB?: number; flushG?: number; flushB?: number; tiltG?: number; tiltB?: number; cx?: number; cy?: number}> = ({t, gap = 0, hug = 0, front = 'g', eyesG = 0, eyesB = 0, flushG = 0.7, flushB = 0.9, tiltG = 11, tiltB = 5, cx = 540, cy = 800}) => {
	const br = 3 * Math.sin(t * 1.9), gx = cx - gap * 0.45 + hug * 0.5, bx = cx + gap * 0.55 - hug * 0.5, gy = cy + hug * 0.12, by = cy - hug * 0.22;
	const gB: V = [gx - hug * 0.42, gy + 26], bB: V = [bx + hug * 0.42, by - 6]; // bodies: in the hug only the heads cross
	const hg = <g transform={`translate(${gx} ${gy}) rotate(${-tiltG})`}><HeadG o={eyesG} flush={flushG} t={t} /></g>;
	const hb = <g transform={`translate(${bx} ${by}) scale(-1 1) rotate(${-tiltB})`}><HeadB o={eyesB} flush={flushB} /></g>;
	// her palm on the back of his neck (in the hug: on his back), his palm on her waist
	const hw: V = hug ? [bB[0] + 236, bB[1] + 330 + br] : [bB[0] + 176, bB[1] + 96 + br], bw: V = hug ? [gB[0] - 178, gB[1] + 400 + br] : [gB[0] - 122, gB[1] + 520 + br];
	const armG = <Arm s={[gB[0] - 190, gB[1] + 262]} h={hw} a={hug ? 300 : 250} b={hug ? 300 : 268} d={1} w={84} c={G.o.top} sh={G.o.topSh} cuff={G.o.top} ang={hug ? 8 : -34 + 3 * Math.sin(t * 2.1)} sk={SKG} hs={0.92} curl={0.4 + 0.3 * Math.sin(t * 2.1)} />;
	const armB = <Arm s={[bB[0] + 216, bB[1] + 280]} h={bw} a={306} b={300} d={-1} w={100} c={B.o.top} sh={B.o.topSh} cuff={B.o.topSh} ang={hug ? 186 : 176} sk={SKB} hs={1.06} flip curl={0.3} />;
	const bodyB = <g transform={`translate(${bB[0]} ${bB[1]}) scale(-1 1)`}><BodyB /></g>;
	return (
		<g>
			<defs>
				<linearGradient id="r47hg" gradientUnits="userSpaceOnUse" x1="0" y1="-360" x2="0" y2="160"><stop offset="0" stopColor={HG.top} /><stop offset="1" stopColor={HG.base} /></linearGradient>
				<linearGradient id="r47hl" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="850"><stop offset="0" stopColor={HG.base} /><stop offset="0.5" stopColor={HG.dk} /><stop offset="1" stopColor={G.lk.tips ?? '#4a2c48'} /></linearGradient>
				<linearGradient id="r47hb" gradientUnits="userSpaceOnUse" x1="0" y1="-370" x2="0" y2="60"><stop offset="0" stopColor={HB.top} /><stop offset="1" stopColor={HB.base} /></linearGradient>
			</defs>
			{front === 'g' && bodyB}
			<g transform={`translate(${gB[0]} ${gB[1]})`}><BodyG /><HairG t={t} tilt={tiltG} dx={hug * 0.42} /></g>
			{front === 'g' ? <>{hb}{hg}</> : <>{hg}{bodyB}{hb}</>}
			{armB}{armG}
		</g>
	);
};
