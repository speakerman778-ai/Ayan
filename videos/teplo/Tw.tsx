import React from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import {CondFont, COND} from './series/antarctica/Dusk';
import D from './tw.json';

/* твинслоп-интро «Тепло»: пельмень думает, что кастрюля это джакузи. Всё качается по долям, хвосты запаздывают. */
const OL = '#3b2a22', B = D.b, STOP = D.stop, J = D.jump, LID = D.lid;
type W = [string, number, number, number]; const WORDS = D.words as W[];
const ACC = WORDS.map((w) => w[2]);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const back = (k: number) => { const x = cl(k) - 1; return 1 + 3.2 * x * x * x + 2.2 * x * x; };
const eo = (k: number) => 1 - (1 - cl(k)) ** 3;
/** затухающая пружина от всех ударов */
const spr = (t: number, f = 3.2, d = 7) => ACC.reduce((s, a) => (t < a ? s : s + Math.exp(-(t - a) * d) * Math.sin((t - a) * Math.PI * 2 * f)), 0);
/** наклон головы: на каждую долю в другую сторону, с перелётом */
const nod = (t: number, amp: number) => { if (t > STOP) return mix(nod0(STOP, amp), 0, back((t - STOP) / 0.3)); return nod0(t, amp); };
const nod0 = (t: number, amp: number) => { const i = Math.floor((t + 0.05) / B), k = back((t + 0.05 - i * B) / (B * 0.8)), s = i % 2 ? 1 : -1; return mix(-s, s, k) * amp * cl(0.35 + t / 1.6); };
/** приседание на долю */
const dip = (t: number) => (t > STOP ? 0 : Math.abs(Math.sin(((t / B) % 1) * Math.PI)) ** 0.8);
const envAt = (t: number) => { const x = cl(t * 30, 0, D.env.length - 1), i = Math.floor(x); return mix(D.env[i], D.env[Math.min(i + 1, D.env.length - 1)], x - i); };
const st = {stroke: OL, strokeWidth: 9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

type Ex = 'bliss' | 'happy' | 'crazy' | 'sus' | 'panic';
/** кисть: ладонь, 4 пальца и большой */
const Hand: React.FC<{x: number; y: number; r: number; side: number; c: string; sp?: number}> = ({x, y, r, side, c, sp = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${side} 1)`}>
		{[-33, -11, 11, 33].map((a, i) => <g key={i} transform={`rotate(${a * sp}) translate(${(i - 1.5) * 13} -26)`}><rect x={-11} y={-48 + Math.abs(i - 1.4) * 6} width={22} height={60} rx={11} fill={c} {...st} strokeWidth={7} /></g>)}
		<g transform="translate(-30 4) rotate(-72)"><rect x={-11} y={-40} width={22} height={48} rx={11} fill={c} {...st} strokeWidth={7} /></g>
		<circle r={36} fill={c} {...st} strokeWidth={7} /><circle r={31} cy={-5} fill={c} />
	</g>
);
const Arm: React.FC<{a: [number, number]; h: [number, number]; b: number; c: string}> = ({a, h, b, c}) => {
	const mx = (a[0] + h[0]) / 2 + b, my = (a[1] + h[1]) / 2 + Math.abs(b) * 0.5, d = `M ${a[0]} ${a[1]} Q ${mx} ${my} ${h[0]} ${h[1]}`;
	return <g fill="none" strokeLinecap="round"><path d={d} stroke={OL} strokeWidth={52} /><path d={d} stroke={c} strokeWidth={35} /></g>;
};
const hex = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join(',')})`;

const Pel: React.FC<{t: number; ex: Ex; red?: number; arms?: 'rim' | 'up' | 'none' | 'out'; look?: [number, number]; mute?: boolean}> = ({t, ex, red = 0, arms = 'rim', look = [0, 0], mute}) => {
	const c = hex([255, 240, 208], [255, 120, 92], red), cs = hex([240, 212, 166], [222, 78, 62], red);
	const s = spr(t), sy = 1 - 0.13 * s - 0.05 * dip(t), sx = 1 / sy, til = nod(t, 11), lag = nod(t - 0.09, 15) - til + spr(t - 0.08) * 12;
	const w = WORDS.find((q) => t >= q[1] - 0.02 && t < q[3] + 0.05), o = mute ? 0 : envAt(t), lo = w ? t > w[2] - 0.03 && w[0] !== 'ТЕП' : false;
	const pan = ex === 'panic', mw = pan ? 130 + 20 * o : lo ? 52 + 34 * o : 88 + 14 * o, mh = pan ? 60 + 110 * o : 8 + (lo ? 104 : 54) * o;
	const bl = ex === 'happy' && (t * 1000) % 1300 < 90;
	const eye = (d: number) => {
		const big = ex === 'crazy' ? (d < 0 ? 1.34 : 0.92) : pan ? 1.4 : 1, rx = 50 * big, ry = 62 * big * (1 + 0.1 * s), cx = d * 92, cy = -34;
		if (ex === 'bliss' || bl) return <path key={d} d={`M ${cx - 46} ${cy + 6} Q ${cx} ${cy - 50} ${cx + 46} ${cy + 6}`} fill="none" {...st} strokeWidth={15} />;
		const px = cx + look[0] * 18 * big, py = cy + look[1] * 24 * big, pr = pan ? 13 : ex === 'crazy' ? (d < 0 ? 20 : 27) : 31;
		return (
			<g key={d}>
				<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" {...st} /><ellipse cx={px} cy={py} rx={pr} ry={pr * 1.18} fill="#241a1c" />
				{!pan && <><circle cx={px + pr * 0.35} cy={py - pr * 0.45} r={pr * 0.34} fill="#fff" /><circle cx={px - pr * 0.4} cy={py + pr * 0.45} r={pr * 0.17} fill="#fff" /></>}
				{ex === 'sus' && <><path d={`M ${cx - rx - 5} ${cy - 4 + d * 5} L ${cx + rx + 5} ${cy - 4 - d * 5} L ${cx + rx + 5} ${cy - ry - 8} L ${cx - rx - 5} ${cy - ry - 8} Z`} fill={c} /><path d={`M ${cx - rx - 5} ${cy - 4 + d * 5} L ${cx + rx + 5} ${cy - 4 - d * 5}`} {...st} strokeWidth={13} /></>}
			</g>
		);
	};
	const frill = Array.from({length: 10}).map((_, i) => { const a = (-168 + i * 17.3) * Math.PI / 180, x = Math.cos(a) * 262, y = 10 + Math.sin(a) * 250; return <circle key={i} cx={x} cy={y} r={46 + (i % 2) * 5} fill={cs} {...st} />; });
	const up = spr(t - 0.04) * 40;
	const hl: [number, number] = arms === 'up' ? [-370 + til * 5, -260 - up] : arms === 'out' ? [-400, -330] : [-352, 188], hr: [number, number] = arms === 'up' ? [370 + til * 5, -260 - up] : arms === 'out' ? [400, -330] : [352, 188];
	const body = 'M -250 60 C -272 -140 -150 -228 0 -228 C 150 -228 272 -140 250 60 C 262 220 190 420 0 430 C -190 420 -262 220 -250 60 Z';
	return (
		<g transform={`translate(0 ${26 * dip(t)})`}>
			{arms !== 'none' && arms !== 'rim' && <><Arm a={[-215, 130]} h={hl} b={-60} c={c} /><Arm a={[215, 130]} h={hr} b={60} c={c} /></>}
			<g transform={`translate(0 260) rotate(${til}) scale(${sx} ${sy}) translate(0 -260)`}>
				<g transform={`rotate(${lag * 0.5} 0 60)`}>{frill}
					{/* укроп на макушке */}
					<g transform={`translate(10 -262) rotate(${lag * 2.2 + 8})`}><path d="M 0 20 Q -6 -50 10 -110" fill="none" stroke={OL} strokeWidth={17} strokeLinecap="round" /><path d="M 0 20 Q -6 -50 10 -110" fill="none" stroke="#5f9e55" strokeWidth={8} strokeLinecap="round" />{[-100, -74, -48].map((y, i) => [-1, 1].map((d) => <path key={`${i}${d}`} d={`M ${6 - i * 3} ${y} q ${d * 26} -8 ${d * 40} -36`} stroke="#5f9e55" strokeWidth={9} fill="none" strokeLinecap="round" />))}</g>
				</g>
				<path d={body} fill={c} {...st} />
				<path d="M 225 -60 C 262 90 240 330 60 418 C 200 380 262 220 250 60 Q 246 0 225 -60 Z" fill={cs} />
				{[-120, -62, 0, 62, 120].map((x, i) => <path key={i} d={`M ${x} ${-205 + Math.abs(x) * 0.28} q ${-x * 0.06} 26 ${-x * 0.16} 46`} fill="none" {...st} strokeWidth={7} stroke="#b98a55" />)}
				{[-1, 1].map((d) => <ellipse key={d} cx={d * 170} cy={50} rx={42} ry={25} fill="#f2705e" opacity={0.55} />)}
				{[-1, 1].map(eye)}
				{[-1, 1].map((d) => { const y = ex === 'panic' ? -168 : ex === 'sus' ? -96 : -124 - 16 * o - 10 * spr(t - 0.05), r = ex === 'panic' ? d * 22 : ex === 'sus' ? d * 7 : ex === 'crazy' ? d * (d < 0 ? 20 : -4) : d * 7; return <path key={d} d="M -44 6 Q 0 -20 44 6" transform={`translate(${d * 96} ${y}) rotate(${r})`} fill="none" {...st} strokeWidth={17} />; })}
				{mh > 12 ? <g><clipPath id={`m${Math.round(t * 1000)}${ex}${mute ? 1 : 0}`}><ellipse cx={0} cy={104 + mh * 0.25} rx={mw} ry={mh * 0.72} /></clipPath><ellipse cx={0} cy={104 + mh * 0.25} rx={mw} ry={mh * 0.72} fill="#7a2430" {...st} /><g clipPath={`url(#m${Math.round(t * 1000)}${ex}${mute ? 1 : 0})`}><ellipse cx={0} cy={104 + mh * 0.95} rx={mw * 0.8} ry={mh * 0.45} fill="#f07a7a" />{(!lo || pan) && <rect x={-mw} y={100 - mh * 0.55} width={mw * 2} height={mh * 0.28} fill="#fff" />}</g></g>
					: ex === 'sus' ? <path d="M -44 116 Q 6 96 50 118" fill="none" {...st} strokeWidth={13} /> : <path d="M -62 88 Q 0 140 62 88" fill="none" {...st} strokeWidth={13} />}
				{(ex === 'sus' || pan) && [[-205, -120, 0], [212, -90, 0.2], [180, -170, 0.4]].map(([x, y, q], i) => { const k = ((t + q) * 1.6) % 1; return <path key={i} d="M 0 -26 Q 22 6 0 18 Q -22 6 0 -26 Z" transform={`translate(${x} ${y + k * 120}) scale(${1.1 * Math.sin(k * Math.PI)})`} fill="#8fd0f0" {...st} strokeWidth={6} />; })}
			</g>
			{arms !== 'none' && arms !== 'rim' && <><Hand x={hl[0]} y={hl[1]} r={-20 + til * 2 + up * 0.4} side={-1} c={c} sp={1.1} /><Hand x={hr[0]} y={hr[1]} r={20 + til * 2 - up * 0.4} side={1} c={c} sp={1.1} /></>}
		</g>
	);
};

const rn = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
const Steam: React.FC<{t: number; k?: number}> = ({t, k = 1}) => <g>{Array.from({length: 7}).map((_, i) => { const u = (t * 0.7 + rn(i)) % 1; return <circle key={i} cx={280 + i * 88 + 26 * Math.sin(u * 7 + i)} cy={830 - u * 520 * k} r={(26 + 44 * u) * k} fill="#fff" opacity={0.42 * Math.sin(u * Math.PI)} />; })}</g>;

/** кухня: всё, что висит и стоит, качается с запаздыванием */
const Kitchen: React.FC<{t: number}> = ({t}) => {
	const b = (d: number) => spr(t - d, 2.6, 5.5);
	return (
		<g>
			<rect x={-400} y={-400} width={1900} height={2400} fill="#f6dfae" />
			{Array.from({length: 13}).map((_, i) => <rect key={i} x={-400 + i * 150} y={-400} width={75} height={1000} fill="#f0d298" />)}
			{Array.from({length: 40}).map((_, i) => <rect key={i} x={-300 + (i % 10) * 170 + (Math.floor(i / 10) % 2) * 85} y={600 + Math.floor(i / 10) * 150} width={158} height={138} rx={12} fill={(i * 7) % 5 === 0 ? '#9fd0c4' : '#d8ece2'} stroke="#a8c8bc" strokeWidth={5} />)}
			{/* окно */}
			<g><rect x={60} y={110} width={330} height={360} rx={10} fill="#8fd0f0" {...st} strokeWidth={14} /><circle cx={300} cy={210} r={52} fill="#ffe27a" /><path d="M 68 400 Q 150 310 230 390 Q 320 320 383 390 L 383 463 L 68 463 Z" fill="#7dbb6a" /><path d="M 225 110 L 225 470 M 60 280 L 390 280" stroke={OL} strokeWidth={22} /><path d="M 225 114 L 225 466 M 64 280 L 386 280" stroke="#fffaf0" strokeWidth={10} />
				{[-1, 1].map((d) => <path key={d} d={`M ${225 - d * 215} 80 L ${225 - d * 60} 80 Q ${225 - d * (120 + 20 * b(0.1))} 300 ${225 - d * (200 + 30 * b(0.14))} 500 L ${225 - d * 225} 500 Z`} fill="#d9483b" {...st} />)}<rect x={0} y={64} width={450} height={24} rx={12} fill="#9c6338" {...st} /></g>
			{/* рейка с утварью */}
			<rect x={470} y={120} width={640} height={20} rx={10} fill="#9c6338" {...st} />
			{[540, 670, 800, 930].map((x, i) => <g key={x} transform={`rotate(${nod(t - 0.1 - i * 0.03, 13) + b(i * 0.04) * 10} ${x} 130)`}><path d={`M ${x} 130 L ${x} 330`} stroke={OL} strokeWidth={24} strokeLinecap="round" /><path d={`M ${x} 130 L ${x} 330`} stroke={['#c98c55', '#8fa3bf', '#c98c55', '#8fa3bf'][i]} strokeWidth={11} strokeLinecap="round" />
				{i === 0 ? <ellipse cx={x} cy={362} rx={36} ry={50} fill="#c98c55" {...st} /> : i === 1 ? <path d={`M ${x - 48} 330 L ${x + 48} 330 Q ${x + 46} 402 ${x} 402 Q ${x - 46} 402 ${x - 48} 330 Z`} fill="#8fa3bf" {...st} /> : i === 2 ? <g><rect x={x - 38} y={322} width={76} height={92} rx={12} fill="#c98c55" {...st} />{[-16, 0, 16].map((q) => <path key={q} d={`M ${x + q} 344 L ${x + q} 392`} stroke={OL} strokeWidth={7} strokeLinecap="round" />)}</g> : <path d={`M ${x} 320 C ${x - 70} 380 ${x - 40} 430 ${x} 430 C ${x + 40} 430 ${x + 70} 380 ${x} 320 M ${x} 320 L ${x} 430`} fill="none" {...st} />}</g>)}
			{/* полка с банками */}
			<rect x={640} y={690} width={460} height={26} fill="#c98c55" {...st} />
			{[[700, '#d9483b', 100, 'СОЛЬ'], [830, '#e8a93a', 120, 'ПЕРЕЦ'], [962, '#5f9e55', 92, 'ЛАВР']].map(([x, c, h, n], i) => { const q = b(0.05 + i * 0.04), hh = h as number; return <g key={i} transform={`translate(${x} ${690 - Math.max(0, q) * 46}) rotate(${q * 7}) scale(${1 + 0.1 * q} ${1 - 0.1 * q})`}><rect x={-50} y={-hh} width={100} height={hh} rx={16} fill={c as string} {...st} /><rect x={-42} y={-hh - 24} width={84} height={28} rx={8} fill="#fffaf0" {...st} /><rect x={-42} y={-hh * 0.66} width={84} height={36} rx={5} fill="#fffaf0" /><text x={0} y={-hh * 0.66 + 28} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={27} fill={OL}>{n}</text></g>; })}
		</g>
	);
};
/** плита и кастрюля. fire 0..1; rim=руки на бортике */
const RIM = 900;
const Pot: React.FC<{t: number; fire: number; children?: React.ReactNode; rim?: boolean; red?: number; bob?: number}> = ({t, fire, children, rim, red = 0, bob = 0}) => {
	const s = spr(t - 0.03) * 0.045 + bob, c = hex([255, 240, 208], [255, 120, 92], red), ang = 270 * fire;
	return (
		<g>
			<rect x={-400} y={1330} width={1900} height={700} fill="#f4ecdc" {...st} /><rect x={-400} y={1330} width={1900} height={50} fill="#c9bfae" {...st} />
			<rect x={120} y={1630} width={840} height={420} rx={30} fill="#3f3a48" {...st} /><rect x={200} y={1590} width={680} height={30} rx={15} fill="#c9bfae" {...st} />
			{[180, 360, 720, 900].map((x, i) => <g key={x} transform={`translate(${x} 1485) rotate(${i === 1 ? ang : 0})`}><circle r={56} fill="#fffaf0" {...st} /><rect x={-13} y={-50} width={26} height={74} rx={13} fill={i === 1 ? '#d9483b' : '#8fa3bf'} {...st} strokeWidth={6} /></g>)}
			{/* огонь */}
			{Array.from({length: 11}).map((_, i) => { const x = 300 + i * 48, h = (40 + 26 * rn(i)) * (0.7 + 0.3 * Math.sin(t * 17 + i * 2.1)) + fire * (95 + 60 * Math.sin(t * 21 + i * 1.7)) , w = 21 + fire * 12; return <g key={i}><path d={`M ${x - w} 1326 Q ${x - w - 4} ${1326 - h * 0.55} ${x + 7 * Math.sin(t * 13 + i)} ${1326 - h} Q ${x + w + 4} ${1326 - h * 0.55} ${x + w} 1326 Z`} fill={fire > 0.3 ? '#f28a2e' : '#4aa0e8'} {...st} strokeWidth={6} /><path d={`M ${x - w * 0.5} 1326 Q ${x} ${1326 - h * 0.9} ${x + w * 0.5} 1326 Z`} fill={fire > 0.3 ? '#ffe27a' : '#c4ecff'} /></g>; })}
			<g transform={`translate(540 1275) scale(${1 + s} ${1 - s}) translate(-540 -1275)`}>
				<ellipse cx={540} cy={RIM} rx={382} ry={84} fill="#8f2a24" {...st} strokeWidth={12} /><clipPath id="wtr"><ellipse cx={540} cy={RIM + 12} rx={360} ry={68} /></clipPath>
				<ellipse cx={540} cy={RIM + 12} rx={360} ry={68} fill="#8fd6e0" />
				<g clipPath="url(#wtr)">{Array.from({length: 9}).map((_, i) => { const u = (t * (1.2 + fire * 2) + rn(i + 4)) % 1; return <circle key={i} cx={220 + rn(i + 9) * 640} cy={RIM + rn(i + 20) * 60} r={(10 + 18 * fire) * u + 6} fill="#d8f6f8" stroke="#4a98aa" strokeWidth={4} opacity={1 - u * 0.6} />; })}</g>
				{children}
				{/* лавровый лист и горошины плавают */}
				<clipPath id="fr"><path d="M 170 912 A 372 78 0 0 0 910 912 L 910 700 L 170 700 Z" /></clipPath>
				<g clipPath="url(#fr)"><path d="M 170 936 Q 260 926 350 940 T 540 942 T 730 940 T 910 934 L 910 1010 L 170 1010 Z" fill="#a9e2ea" opacity={0.92} stroke="#4a98aa" strokeWidth={6} transform={`translate(${8 * Math.sin(t * 5)} ${6 * spr(t)})`} /></g>
				<path d={`M 158 ${RIM} A 382 84 0 0 0 922 ${RIM} L 890 1210 Q 880 1275 800 1275 L 280 1275 Q 200 1275 190 1210 Z`} fill="#d9483b" {...st} strokeWidth={12} />
				<path d="M 790 1262 Q 850 1258 858 1200 L 880 985 Q 846 1000 806 1010 Z" fill="#b5362c" /><path d="M 226 1010 L 244 1180" stroke="#f08a78" strokeWidth={24} strokeLinecap="round" />
				{[330, 540, 750].map((x, i) => <g key={x} transform={`translate(${x} ${1120 + (i === 1 ? 14 : 0)})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-26} rx={17} ry={24} transform={`rotate(${a})`} fill="#fffaf0" />)}<circle r={15} fill="#e8a93a" /></g>)}
				{[-1, 1].map((d) => <path key={d} d={`M ${540 + d * 366} 1000 q ${d * 92} -14 ${d * 86} 52 q ${d * -6} 50 ${d * -100} 40`} fill="none" stroke={OL} strokeWidth={42} strokeLinecap="round" />)}{[-1, 1].map((d) => <path key={d} d={`M ${540 + d * 366} 1000 q ${d * 92} -14 ${d * 86} 52 q ${d * -6} 50 ${d * -100} 40`} fill="none" stroke="#e8a93a" strokeWidth={22} strokeLinecap="round" />)}
				{rim && [-1, 1].map((d) => <g key={d}><Arm a={[540 + d * 175, 850]} h={[540 + d * 276, 930]} b={d * 34} c={c} /><Hand x={540 + d * 286} y={946} r={180 - d * 12} side={-d} c={c} sp={0.35} /></g>)}
			</g>
		</g>
	);
};
const Drops: React.FC<{q: number; n?: number; k?: number}> = ({q, n = 16, k = 1}) => (q < 0 || q > 1 ? null : <g>{Array.from({length: n}).map((_, i) => { const vx = (rn(i) - 0.5) * 1500 * k, vy = -900 - rn(i + 7) * 900; const x = 540 + (rn(i) - 0.5) * 660 + vx * q * 0.7, y = 905 - 40 * Math.abs(rn(i) - 0.5) + (vy * q + 2300 * q * q) * k; return <path key={i} d="M 0 -30 Q 24 6 0 20 Q -24 6 0 -30 Z" transform={`translate(${x} ${y}) rotate(${Math.atan2(vy + 4600 * q, vx) * 57.3 - 90}) scale(${(0.7 + rn(i + 2)) * k ** 0.5})`} fill="#a9e2ea" {...st} strokeWidth={6} />; })}</g>);
const Rays: React.FC<{t: number}> = ({t}) => <g><rect x={-400} y={-400} width={1900} height={2700} fill="#f6b84a" />{Array.from({length: 14}).map((_, i) => <path key={i} d="M 0 0 L -190 -1900 L 190 -1900 Z" transform={`translate(540 820) rotate(${i * 25.7 + t * 24})`} fill={i % 2 ? '#ffd873' : '#f39a3c'} />)}</g>;

/** склейки по словам */
const cuts = [0, 1.0, ACC[2] - 0.2, ACC[3] - 0.2, ACC[4] - 0.2, ACC[5] - 0.2, ACC[6] - 0.02, 4.02, 4.62, D.words[10][1] as number - 0.02, J - 0.04, LID - 0.26];
const Subs: React.FC<{t: number}> = ({t}) => {
	const i = WORDS.reduce((a, w, k) => (t >= w[1] - 0.03 ? k : a), -1); if (i < 0) return null;
	const w = WORDS[i], q = t - w[1], hot = w[0] === 'ГОРЯЧО!'; if (t > w[3] + 0.3 && (WORDS[i + 1]?.[1] ?? 99) - t > 0.05) return null;
	const k = mix(0.55, 1, back(q / 0.18)), s = spr(t - 0.03) * 0.1, base = [130, 160, 175, 190, 205, 220, 220, 230, 240, 130, 236][i];
	return <text transform={`translate(540 1440) rotate(${nod(t - 0.04, 5)}) scale(${k * (1 + s)} ${k * (1 - s)})`} y={base * 0.35} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={base} fill={hot ? '#ffe27a' : '#fff'} stroke={hot ? '#a8231c' : OL} strokeWidth={30} paintOrder="stroke" strokeLinejoin="round">{w[0]}</text>;
};
export const Tw: React.FC<{mute?: boolean}> = ({mute}) => {
	const t = useCurrentFrame() / 30, sh = cuts.filter((c) => t >= c - 0.001).length - 1, lt = t - cuts[sh], dur = (cuts[sh + 1] ?? D.total) - cuts[sh];
	const cam = (x: number, y: number, z0: number, z1: number, n: React.ReactNode, r = 0) => { const z = mix(z0, z1, eo(lt / Math.max(0.4, dur))); return <g transform={`translate(540 800) scale(${z}) rotate(${r}) translate(${-x} ${-y})`}>{n}</g>; };
	const pel = (p: Partial<React.ComponentProps<typeof Pel>> & {ex: Ex}, dy = 0, s = 0.92) => <g transform={`translate(540 ${745 + dy}) scale(${s})`}><Pel t={t} {...p} /></g>;
	const scene = (p: Partial<React.ComponentProps<typeof Pel>> & {ex: Ex}, o: {fire?: number; bg?: React.ReactNode; dy?: number; front?: React.ReactNode; behind?: React.ReactNode} = {}) => (
		<g>{o.bg ?? <Kitchen t={t} />}{o.behind}<Pot t={t} fire={o.fire ?? 0} rim={(p.arms ?? 'rim') === 'rim'} red={p.red}>{pel(p, o.dy)}</Pot>{o.front}<Steam t={t} k={1 + (o.fire ?? 0)} /></g>
	);
	let n: React.ReactNode;
	if (sh === 0) n = cam(540, 760, 1.5, 1.42, scene({ex: 'bliss'}, {dy: mix(-70, 0, back(t / 0.45))}));
	else if (sh === 1) n = cam(540, 860, 0.98, 1.02, scene({ex: 'happy', arms: 'up', look: [0, -0.2]}, {front: <Drops q={(t - ACC[1]) / 0.9} />}));
	else if (sh === 2) n = cam(500, 740, 1.55, 1.68, scene({ex: 'happy', look: [0.6, 0]}), -5);
	else if (sh === 3) n = cam(580, 740, 1.55, 1.68, scene({ex: 'crazy', look: [-0.6, 0.1]}), 5);
	else if (sh === 4) n = cam(540, 850, 1.02, 1.1, scene({ex: 'happy', arms: 'up', look: [0, 0.2]}, {bg: <Rays t={t} />, front: <Drops q={(t - ACC[4]) / 0.9} />}));
	else if (sh === 5) n = cam(540, 760, 2.0, 2.25, scene({ex: 'crazy', look: [0, 0]}, {bg: <Rays t={t} />}));
	else if (sh === 6) {
		// слово заело: на каждый слог выскакивает ещё пара копий
		const cl2 = [6, 7, 8].flatMap((a, i) => [-1, 1].map((d) => { const k = back((t - ACC[a] + 0.02) / 0.2); return k <= 0 || t < ACC[a] - 0.02 ? null : <g key={`${a}${d}`} transform={`translate(${540 + d * (i === 0 ? 330 : i === 1 ? 250 : 400) * k} ${[640, 380, 210][i]}) scale(${[0.66, 0.56, 0.46][i] * k})`}><Pel t={t - 0.05 * (i + 1)} ex={d < 0 ? 'crazy' : 'happy'} arms="none" /></g>; })).reverse();
		n = cam(540, 830, 1.0, 1.06, scene({ex: 'crazy', arms: 'up', look: [0, 0]}, {bg: <Rays t={t} />, behind: <g>{cl2}</g>}));
	} else if (sh === 7) { const k = cl((t - 4.02) / 0.4); n = cam(540, 770, 1.5, 1.62, scene({ex: 'sus', look: [mix(-0.9, 0.2, eo(k * 2)), mix(0, 1, eo(k * 1.6 - 0.4))], red: 0.25 * k}, {fire: 0.4 * k})); }
	else if (sh === 8) n = cam(540, 1200, 1.32, 1.5, scene({ex: 'sus', look: [0, 1], red: 0.4}, {fire: 0.35 + 0.65 * eo(lt / 0.25)}));
	else if (sh === 9) n = cam(540, 730, 1.75, 2.1, scene({ex: 'panic', arms: 'up', red: 0.45 + 0.55 * eo(lt / 0.25)}, {fire: 1}));
	else if (sh === 10) { const k = lt / 0.42, y = -1500 * k * k - 250 * k; n = cam(540, 830, 0.98, 0.94, <g><Kitchen t={t} /><Pot t={t} fire={1} bob={0.14 * Math.exp(-lt * 6) * Math.cos(lt * 22)}><path d={`M 440 900 Q 480 ${760 + y * 0.5} 470 ${1000 + y} L 610 ${1000 + y} Q 600 ${760 + y * 0.5} 640 900 Z`} fill="#d8f6f8" {...st} /><g transform={`translate(540 ${745 + y}) scale(${0.92 * (1 - 0.2 * Math.sin(cl(k) * 3))} ${0.92 * (1 + 0.32 * Math.sin(cl(k) * 3))})`}><Pel t={t} ex="panic" arms="out" red={1} /></g></Pot><Drops q={lt / 0.9} n={26} k={1.2} /><Steam t={t} k={1.8} /></g>); }
	else {
		const f = cl(lt / 0.26), y = mix(-1100, 0, f * f), a = t - LID, rat = a > 0 ? Math.exp(-a * 9) * Math.sin(a * 48) * 9 : 0, sq = a > 0 ? 0.12 * Math.exp(-a * 9) * Math.cos(a * 26) : 0;
		n = cam(540, 830, 0.95, 1.0, <g><Kitchen t={t} /><Pot t={t} fire={1} bob={sq} />
			<g transform={`translate(540 ${892 + y - (a > 0 ? Math.abs(rat) * 3 : 0)}) rotate(${a > 0 ? rat : (1 - f) * -28})`}><path d="M -396 6 Q -350 -130 0 -140 Q 350 -130 396 6 Q 0 100 -396 6 Z" fill="#d9483b" {...st} strokeWidth={12} /><path d="M -300 -34 Q -220 -96 -80 -108" fill="none" stroke="#f08a78" strokeWidth={22} strokeLinecap="round" /><rect x={-22} y={-172} width={44} height={40} fill="#c9bfae" {...st} /><ellipse cy={-186} rx={62} ry={30} fill="#e8a93a" {...st} /></g>
			{a > 0 && [-1, 1].map((d) => [0, 1, 2].map((i) => <circle key={`${d}${i}`} cx={540 + d * (410 + a * (420 + i * 160))} cy={910 - i * 34 - a * 160} r={(34 - i * 6) * (1 + a * 2)} fill="#fff" opacity={cl(0.9 - a * 2.4)} />))}</g>);
	}
	return <AbsoluteFill style={{background: '#f6dfae'}}><CondFont /><svg width={1080} height={1920} viewBox="0 0 1080 1920">{n}<Subs t={t} /></svg>{!mute && <Audio src={staticFile('tw.wav')} />}</AbsoluteFill>;
};
registerRoot(() => <Composition id="Tw" component={Tw} width={1080} height={1920} fps={30} durationInFrames={Math.round(D.total * 30)} defaultProps={{}} />);
