import React from 'react';
import {COND} from '../antarctica/Dusk';
import {GY, HEART, OL, R, Tx} from './ZontSets';
import {DeskTop} from './PartaSets';
import {INK, SKIN, clamp} from './FigKit';

/* «Черта»: предметы и вставки */
export type V2 = [number, number];
export const YS = '#a83c50', YSH = '#fffaf2', DS = '#eab84e', DSH = '#d09c34', KRAY = '#fdfbf4';
const T: React.FC<{x: number; y: number; s: number; c?: string; a?: 'start' | 'middle' | 'end'; rot?: number; op?: number; children: React.ReactNode}> = ({x, y, s, c = OL, a = 'middle', rot = 0, op = 1, children}) => (
	<text x={x} y={y} textAnchor={a} fontFamily={COND} fontWeight={700} fontSize={s} fill={c} opacity={op} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
);
/** a close-up arm whose held thing (or finger tips) is at tip */
export const ArmTip: React.FC<{from: V2; tip: V2; c: string; cs?: string; w?: number; pinch?: boolean; item?: React.ReactNode; up?: number}> = ({from, tip, c, cs, w = 150, pinch, item, up = 1}) => {
	const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]), fl = pinch ? 0.32 : 0.6, off = w * (0.75 + fl);
	const to: V2 = [tip[0] - Math.cos(a) * off, tip[1] - Math.sin(a) * off];
	return (
		<g>
			<line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={OL} strokeWidth={w + 14} strokeLinecap="round" /><line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />
			<g transform={`translate(${to[0]} ${to[1]}) rotate(${(a * 180) / Math.PI})`}>
				<path d={`M ${-w * 1.6} ${-w * 0.2} q ${w * 0.5} ${w * 0.16} ${w * 0.9} ${-w * 0.06} M ${-w * 2.4} ${w * 0.24} q ${w * 0.5} ${-w * 0.14} ${w} 0`} stroke={OL} strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
				<rect x={-w * 0.25} y={-w * 0.56} width={w * 0.34} height={w * 1.12} rx={w * 0.14} fill={cs ?? c} stroke={OL} strokeWidth={6} />
				<ellipse cx={w * 0.5} cy={0} rx={w * 0.46} ry={w * 0.4} fill={SKIN} stroke={INK} strokeWidth={6} />
				{item && <g transform={`translate(${off} 0) rotate(${(-a * 180) / Math.PI})`}>{item}</g>}
				{[-0.27, -0.09, 0.09, 0.27].map((k, i) => <rect key={i} x={w * 0.62} y={k * w - w * 0.085} width={w * (fl + (i === 1 || i === 2 ? 0.08 : 0))} height={w * 0.17} rx={w * 0.085} fill={SKIN} stroke={INK} strokeWidth={5} />)}
				<rect x={w * 0.42} y={-up * w * 0.5 - w * 0.09} width={w * 0.5} height={w * 0.18} rx={w * 0.09} fill={SKIN} stroke={INK} strokeWidth={5} transform={`rotate(${up * 24} ${w * 0.45} ${-up * w * 0.45})`} />
			</g>
		</g>
	);
};
export const Chalk: React.FC<{rot?: number}> = ({rot = -60}) => <g transform={`rotate(${rot})`}><rect x={-6} y={-17} width={96} height={34} rx={10} fill={KRAY} stroke={OL} strokeWidth={6} /><path d="M 10 -6 L 70 -6" stroke="#d8d4c8" strokeWidth={4} /></g>;
export const PenBig: React.FC<{c?: string}> = ({c = '#c8304a'}) => <g transform="rotate(-58)"><path d="M 0 0 L 26 -12 L 26 12 Z" fill="#f0d8b0" stroke={OL} strokeWidth={5} strokeLinejoin="round" /><rect x={26} y={-14} width={190} height={28} rx={8} fill={c} stroke={OL} strokeWidth={6} /><path d="M 40 -5 L 200 -5" stroke="#fff" strokeWidth={5} opacity={0.4} /></g>;
/** chalk stroke along x from y0 to y1, dusty edges */
export const ChalkV: React.FC<{x: number; y0?: number; y1: number; op?: number; w?: number}> = ({x, y0 = -40, y1, op = 1, w = 26}) => {
	const n = Math.max(1, Math.floor((y1 - y0) / 26));
	return <g opacity={op}><path d={`M ${x} ${y0} ${Array.from({length: n}).map((_, i) => `L ${x + Math.sin(i * 1.7) * 3} ${y0 + ((i + 1) * (y1 - y0)) / n}`).join(' ')}`} stroke={KRAY} strokeWidth={w} fill="none" strokeLinecap="round" />
		{Array.from({length: n}).map((_, i) => <circle key={i} cx={x + (i % 2 ? 1 : -1) * (w * 0.6 + ((i * 7) % 9))} cy={y0 + i * 26 + 9} r={2 + (i % 3)} fill={KRAY} opacity={0.75} />)}</g>;
};
export const Dust: React.FC<{x: number; y: number; t: number; at: number; n?: number; c?: string; s?: number}> = ({x, y, t, at, n = 12, c = '#fffdf6', s = 1}) => {
	const q = t - at; if (q < 0 || q > 0.9) return null;
	return <g>{Array.from({length: n}).map((_, i) => { const a = (i / n) * Math.PI * 2 + (i % 3) * 0.2, d = (60 + (i % 4) * 34) * s * (1 - Math.exp(-q * 6)); return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.7 - q * 40} r={(9 + (i % 3) * 7) * s * (1 - q * 0.5)} fill={c} stroke={OL} strokeWidth={2.5} opacity={1 - q / 0.9} />; })}</g>;
};
/** her neat half (left) and his messy half (right) on the desk seen from above */
export const Halves: React.FC<{t: number; line?: number; lineX?: number; hers?: boolean; his?: boolean; children?: React.ReactNode; under?: React.ReactNode}> = ({t, line = 1960, lineX = 540, hers = true, his = true, children, under}) => (
	<DeskTop t={t}>
		{under}
		{hers && <g transform="translate(210 760) rotate(-3)"><R x={-150} y={-200} w={300} h={400} f="#5a3448" r={10} sw={8} /><rect x={-150} y={-200} width={34} height={400} fill="#42263a" /><R x={-80} y={-130} w={190} h={96} f="#fffaf2" r={6} sw={5} /><T x={15} y={-68} s={50}>Юля</T><path d={HEART} transform="translate(20 100) scale(1.8)" fill="#e8607a" stroke={OL} strokeWidth={3} /></g>}
		{his && <g><g transform="translate(850 860) rotate(9)"><R x={-160} y={-210} w={320} h={420} f="#fffdf6" r={6} sw={8} />{Array.from({length: 11}).map((_, i) => <line key={i} x1={-140} y1={-170 + i * 36} x2={140} y2={-170 + i * 36} stroke="#c4d6ea" strokeWidth={4} />)}<path d="M -90 60 q 30 -90 70 0 q 40 80 80 -20 M -60 -60 a 40 40 0 1 0 80 0 a 40 40 0 1 0 -80 0 M -36 -70 l 0 8 M -4 -70 l 0 8 M -40 -44 q 20 18 40 0" stroke="#4a62a8" strokeWidth={7} fill="none" strokeLinecap="round" /></g><g transform="translate(930 1330) rotate(38)"><rect x={-120} y={-13} width={210} height={26} fill="#f4b43c" stroke={OL} strokeWidth={6} /><path d="M 90 -13 L 128 0 L 90 13 Z" fill="#f0d8b0" stroke={OL} strokeWidth={6} /></g></g>}
		{line > -40 && <ChalkV x={lineX} y1={line} />}
		{children}
	</DeskTop>
);
/** his bent sleeve on the desk: the elbow is at (x, y) */
export const Elbow: React.FC<{x: number; y: number}> = ({x, y}) => {
	const d = `M ${x + 1000} ${y - 620} L ${x + 130} ${y - 40} Q ${x + 60} ${y + 20} ${x + 150} ${y + 66} L ${x + 1000} ${y + 560}`;
	return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} transform="translate(10 26)" stroke="#5a3a20" strokeWidth={230} opacity={0.22} /><path d={d} stroke={OL} strokeWidth={236} /><path d={d} stroke={DS} strokeWidth={220} /><path d={`M ${x + 40} ${y - 40} q 60 40 40 110 M ${x + 120} ${y - 90} q 70 80 50 190 M ${x + 330} ${y - 190} q 40 50 90 60 M ${x + 330} ${y + 200} q 50 -40 100 -30`} stroke={DSH} strokeWidth={12} /></g>;
};
/** paper bubble with one word */
export const Say: React.FC<{x: number; y: number; t: number; at: number; until?: number; text: string; s?: number; tail?: number; c?: string}> = ({x, y, t, at, until = 1e9, text, s = 78, tail = -1, c = '#fffdf8'}) => {
	if (t < at || t > until) return null;
	const q = t - at, k = q < 0.12 ? 0.5 + (q / 0.12) * 0.62 : 1.12 - 0.12 * clamp((q - 0.12) / 0.1), w = text.length * s * 0.5 + 90, h = s * 1.55;
	return <g transform={`translate(${x} ${y}) scale(${k})`}><path d={`M ${-w / 2 + 40} ${-h / 2} L ${w / 2 - 40} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} 0 Q ${w / 2} ${h / 2} ${w / 2 - 40} ${h / 2} L ${tail * 20 + 40} ${h / 2} L ${tail * 90} ${h / 2 + 60} L ${tail * 20 - 20} ${h / 2} L ${-w / 2 + 40} ${h / 2} Q ${-w / 2} ${h / 2} ${-w / 2} 0 Q ${-w / 2} ${-h / 2} ${-w / 2 + 40} ${-h / 2} Z`} fill={c} stroke={OL} strokeWidth={7} strokeLinejoin="round" /><T x={0} y={s * 0.35} s={s}>{text}</T></g>;
};
/** open notebook of elbows, full frame. n = tallies on the page */
export const TallyBook: React.FC<{t: number; rows: [string, string][]; n: number; title?: string; children?: React.ReactNode}> = ({t, rows, n, title = 'ЛОКТИ ДАНИ', children}) => (
	<DeskTop t={t}>
		<g transform="rotate(-2 540 900)">
			<path d="M 100 300 L 990 300 L 990 1500 L 100 1500 Z" fill="#3a2018" opacity={0.25} transform="translate(14 24)" />
			<R x={84} y={270} w={912} h={1230} f="#8c2e42" r={18} sw={9} /><R x={110} y={290} w={862} h={1190} f="#fffaf0" r={8} sw={6} />
			{Array.from({length: 14}).map((_, i) => <line key={i} x1={130} y1={500 + i * 70} x2={950} y2={500 + i * 70} stroke="#cfdcec" strokeWidth={4} />)}<line x1={230} y1={300} x2={230} y2={1470} stroke="#f0a0aa" strokeWidth={5} />
			{Array.from({length: 10}).map((_, i) => <g key={i}><circle cx={124} cy={360 + i * 116} r={12} fill="#c4a684" stroke={OL} strokeWidth={4} /></g>)}
			<T x={590} y={410} s={88} c="#a8283e">{title}</T><path d="M 340 436 q 250 24 500 -4" stroke="#a8283e" strokeWidth={8} fill="none" strokeLinecap="round" />
			{rows.map(([d, w], i) => i < n ? <g key={i}><T x={260} y={552 + i * 104} s={64} a="start" c="#6a5a78">{d}</T><T x={450} y={552 + i * 104} s={70} a="start" c="#2e2a48">{w}</T><path d={`M ${880} ${500 + i * 104} l 22 30 l 40 -64`} stroke="#e0506a" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> : null)}
		</g>
		{children}
	</DeskTop>
);
export const LastPage: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
	const k1 = clamp((t - a) / 0.16), k2 = clamp((t - b) / 0.3), pul = 1 + 0.03 * Math.sin(t * 6);
	return <DeskTop t={t}><g transform="rotate(2 540 900)"><R x={84} y={270} w={912} h={1230} f="#8c2e42" r={18} sw={9} /><R x={110} y={290} w={862} h={1190} f="#fff4f2" r={8} sw={6} />
		{Array.from({length: 26}).map((_, i) => <path key={i} d={HEART} transform={`translate(${170 + ((i * 211) % 750)} ${360 + ((i * 337) % 1080)}) scale(${0.8 + (i % 3) * 0.5}) rotate(${(i * 37) % 50 - 25})`} fill="#f7b8c2" opacity={0.7} />)}
		<g transform={`translate(540 800) scale(${1.8 - 0.8 * k1})`} opacity={k1}><T x={0} y={0} s={330} c="#c81e3c">100</T></g>
		{k2 > 0 && <g transform={`translate(540 1090) scale(${pul}) rotate(-3)`} opacity={k2}><T x={0} y={0} s={150} c="#2a1c28">ТЕПЕРЬ МОЙ</T><path d="M -300 40 q 300 40 600 -6" stroke="#c81e3c" strokeWidth={12} fill="none" strokeLinecap="round" /></g>}
	</g></DeskTop>;
};
export const Bento: React.FC<{t: number; open: number}> = ({t, open}) => (
	<g>
		<ellipse cx={10} cy={250} rx={400} ry={60} fill="#5a3a20" opacity={0.2} />
		<R x={-370} y={-250} w={740} h={490} f="#c8485e" r={60} sw={10} /><R x={-336} y={-216} w={672} h={422} f="#fff6ea" r={40} sw={6} />
		<path d="M 20 -216 L 20 206" stroke={OL} strokeWidth={8} />
		<R x={-316} y={-196} w={318} h={382} f="#fffdf8" r={26} sw={4} />{Array.from({length: 46}).map((_, i) => <ellipse key={i} cx={-300 + ((i * 67) % 290)} cy={-180 + ((i * 101) % 350)} rx={9} ry={5} fill="#ece4d4" transform={`rotate(${(i * 40) % 180} ${-300 + ((i * 67) % 290)} ${-180 + ((i * 101) % 350)})`} />)}
		<path d={HEART} transform="translate(-157 30) scale(6.2)" fill="#e0405a" stroke={OL} strokeWidth={1.1} />
		{[[100, -120], [230, -130], [160, -30]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={56} fill="#a8683e" stroke={OL} strokeWidth={6} /><path d={`M ${x - 28} ${y - 18} q 26 -20 50 -4`} stroke="#d89a66" strokeWidth={9} fill="none" strokeLinecap="round" /></g>)}
		{[[80, 110], [170, 130], [260, 100]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={44} fill="#e8503a" stroke={OL} strokeWidth={6} /><path d={`M ${x - 14} ${y - 38} l 14 12 l 14 -12`} stroke="#4a8a4a" strokeWidth={9} fill="none" /></g>)}
		{[0, 1, 2].map((i) => { const k = (t * 0.6 + i / 3) % 1; return <path key={i} d={`M ${-220 + i * 180} ${-200 - k * 170} q 26 -34 0 -70 q -26 -34 0 -70`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(Math.PI * k) * open} />; })}
		{open < 1 && <g transform={`translate(${open * 900} ${-open * 300}) rotate(${open * 30})`}><R x={-380} y={-260} w={760} h={510} f="#d85a70" r={64} sw={10} /><path d={HEART} transform="translate(0 20) scale(5)" fill="#fff0ee" stroke={OL} strokeWidth={1.4} /></g>}
	</g>
);
export const NoOnion: React.FC<{k: number}> = ({k}) => <g transform={`rotate(-7) scale(${k})`}><path d="M -230 -120 L 230 -120 L 230 120 L -230 120 Z" fill="#ffe27a" stroke={OL} strokeWidth={8} /><T x={60} y={-20} s={74}>БЕЗ</T><T x={60} y={64} s={84} c="#c81e3c">ЛУКА ♥</T><g transform="translate(-150 6)"><path d="M 0 -62 Q 58 -10 34 40 Q 0 66 -34 40 Q -58 -10 0 -62 Z" fill="#e8b060" stroke={OL} strokeWidth={6} /><path d="M 0 -60 Q 16 0 0 52 M -2 -58 Q -26 0 -14 50" stroke="#b8803a" strokeWidth={5} fill="none" /><path d="M -56 -56 L 56 60" stroke="#e02a40" strokeWidth={15} strokeLinecap="round" /></g></g>;
/** the page of lectures in the phone (708 x 1448) */
export const Lectures: React.FC<{s: number; ok?: boolean}> = ({s, ok}) => {
	const bad = !ok && s > 0.8, j = bad ? Math.sin((s - 0.8) * 60) * 14 * Math.exp(-(s - 0.8) * 7) : 0;
	return <g><rect width={708} height={1448} fill="#f4f2fa" /><rect y={76} width={708} height={120} fill="#3c4a78" /><T x={354} y={156} s={56} c="#fff">ЛЕКЦИИ К ЭКЗАМЕНУ</T>
		{ok ? ['1. Введение', '2. Рынок и спрос', '3. Деньги', '4. Инфляция', '5. Банки', '6. Налоги', '7. Итоги'].map((q, i) => { const k = clamp((s - 0.1 - i * 0.07) / 0.15); return <g key={q} transform={`translate(${(1 - k) * 160} ${240 + i * 150})`} opacity={k}><R x={30} y={0} w={648} h={126} f="#fff" r={22} sw={4} /><circle cx={96} cy={63} r={36} fill={['#e8607a', '#f2b84a', '#6ab08a', '#6a8ad0'][i % 4]} stroke={OL} strokeWidth={4} /><T x={160} y={80} s={46} a="start">{q}</T><path d="M 610 44 l 16 22 l 28 -44" stroke="#3aa862" strokeWidth={10} fill="none" strokeLinecap="round" /></g>; })
			: !bad ? <circle cx={354} cy={640} r={80} fill="none" stroke="#6a8ad0" strokeWidth={20} strokeDasharray="330 180" strokeLinecap="round" transform={`rotate(${s * 520} 354 640)`} />
				: <g transform={`translate(${j} 0)`}><circle cx={354} cy={600} r={110} fill="#ffe2e4" stroke="#e02a40" strokeWidth={16} /><path d="M 304 550 L 404 650 M 404 550 L 304 650" stroke="#e02a40" strokeWidth={22} strokeLinecap="round" /><T x={354} y={820} s={72}>САЙТ НЕ</T><T x={354} y={900} s={72}>ОТКРЫВАЕТСЯ</T><T x={354} y={980} s={42} c="#7a7490">экзамен завтра в 9:00</T></g>}
	</g>;
};
/** hall seen from inside, door on the left hinge; open 0..1 */
export const Hall: React.FC<{t: number; open: number; children?: React.ReactNode; front?: React.ReactNode}> = ({t, open, children, front}) => {
	const x = 390, y = 440, w = 440, h = GY - 440 + 20, k = Math.cos(open * Math.PI * 0.44);
	return <g>
		<rect x={-600} y={-300} width={2400} height={GY + 320} fill="#f0dfc6" />{Array.from({length: 22}).map((_, i) => <rect key={i} x={-600 + i * 110} y={-300} width={54} height={GY + 300} fill="#e8d3b4" opacity={0.7} />)}
		<rect x={-600} y={1200} width={2400} height={GY - 1180} fill="#b87f58" /><rect x={-600} y={1186} width={2400} height={22} fill="#8c5c3c" stroke={OL} strokeWidth={5} />{Array.from({length: 14}).map((_, i) => <R key={i} x={-590 + i * 170} y={1236} w={140} h={GY - 1270} f="#c68e66" r={6} sw={4} s="#8c5c3c" />)}
		{/* outside: the stairwell */}
		<R x={x - 34} y={y - 34} w={w + 68} h={h + 34} f="#fffaf0" r={6} sw={9} /><clipPath id="chHall"><rect x={x} y={y} width={w} height={h + 260} /></clipPath>
		<g clipPath="url(#chHall)"><rect x={x} y={y} width={w} height={h} fill="#c4d6dc" /><rect x={x} y={1040} width={w} height={h} fill="#8fb0ba" /><rect x={x} y={1030} width={w} height={14} fill="#5e8490" /><path d={`M ${x + 40} 1600 L ${x + 40} 1180 M ${x + 130} 1600 L ${x + 130} 1130 M ${x - 20} 1210 L ${x + 260} 1060`} stroke="#4a6872" strokeWidth={13} /><circle cx={x + w / 2} cy={y + 60} r={50} fill="#fff4c4" stroke={OL} strokeWidth={5} /><ellipse cx={x + w / 2} cy={y + 300} rx={320} ry={420} fill="#fff4c4" opacity={0.25} /></g>
		<rect x={-600} y={GY} width={2400} height={700} fill="#c99a70" />{Array.from({length: 7}).map((_, i) => <line key={i} x1={-600} y1={GY + 20 + i * i * 9} x2={1800} y2={GY + 20 + i * i * 9} stroke="#a87850" strokeWidth={5} />)}<rect x={-600} y={GY - 26} width={x + 566} height={30} fill="#8c5c3c" stroke={OL} strokeWidth={4} /><rect x={x + w + 34} y={GY - 26} width={900} height={30} fill="#8c5c3c" stroke={OL} strokeWidth={4} />
		<ellipse cx={600} cy={1690} rx={360} ry={56} fill="#6a8a7a" stroke={OL} strokeWidth={6} />
		{/* hooks with coats, mirror, shoes */}
		<R x={900} y={640} w={280} h={26} f="#8c5c3c" r={6} sw={5} />{[940, 1040, 1130].map((q, i) => <g key={q}><path d={`M ${q} 666 q -4 34 8 34`} stroke={OL} strokeWidth={8} fill="none" />{i < 2 && <path d={`M ${q} 690 Q ${q + 60} 710 ${q + 56} 800 L ${q + 62} 1050 L ${q - 56} 1050 L ${q - 52} 800 Q ${q - 54} 710 ${q} 690 Z`} fill={['#5a7a9a', '#c8705a'][i]} stroke={OL} strokeWidth={6} />}</g>)}
		<R x={60} y={600} w={210} h={420} f="#dcecf2" r={100} sw={10} /><path d="M 110 720 L 190 640 M 110 820 L 230 700" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
		<g transform="translate(980 1620)">{[0, 84].map((q) => <path key={q} d={`M ${q - 36} 0 L ${q - 36} -40 L ${q + 2} -40 Q ${q + 10} -18 ${q + 42} -16 L ${q + 42} 0 Z`} fill="#f4f0ea" stroke={OL} strokeWidth={5} />)}</g>
		{children}
		<g transform={`translate(${x} ${y})`}><path d={`M 0 0 L ${w * k} ${34 * (1 - k)} L ${w * k} ${h + 60 * (1 - k)} L 0 ${h} Z`} fill="#8a5a48" stroke={OL} strokeWidth={9} strokeLinejoin="round" />{k > 0.12 && <g><path d={`M ${w * k * 0.12} 70 L ${w * k * 0.88} ${70 + 20 * (1 - k)} L ${w * k * 0.88} 500 L ${w * k * 0.12} 490 Z M ${w * k * 0.12} 560 L ${w * k * 0.88} 570 L ${w * k * 0.88} 1070 L ${w * k * 0.12} 1050 Z`} fill="#7a4c3c" stroke={OL} strokeWidth={5} /><circle cx={w * k * 0.9} cy={600} r={18} fill="#f0c860" stroke={OL} strokeWidth={5} /></g>}</g>
		{front}
	</g>;
};
/** pot carried in two hands; L = distance between the palms */
export const Pot: React.FC<{L: number; t: number}> = ({L, t}) => <g transform="translate(0 -10)">
	{[0, 1, 2].map((i) => { const k = (t * 0.7 + i / 3) % 1; return <path key={i} d={`M ${-24 + i * 24} ${-46 - k * 50} q 8 -10 0 -20 q -8 -10 0 -20`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85 * Math.sin(Math.PI * k)} />; })}
	<path d={`M ${-L / 2 + 14} -20 L ${L / 2 - 14} -20 L ${L / 2 - 22} 38 Q ${L / 2 - 26} 50 ${L / 2 - 40} 50 L ${-L / 2 + 40} 50 Q ${-L / 2 + 26} 50 ${-L / 2 + 22} 38 Z`} fill="#e86a5a" stroke={OL} strokeWidth={4.5} /><path d={`M ${-L / 2 + 8} -20 Q 0 -52 ${L / 2 - 8} -20 Z`} fill="#f08a78" stroke={OL} strokeWidth={4.5} /><circle cx={0} cy={-42} r={7} fill="#fffaf2" stroke={OL} strokeWidth={4} />
	<path d={`M ${-L / 2 + 16} -4 L ${-L / 2 - 6} -4 L ${-L / 2 - 6} 12 L ${-L / 2 + 18} 12 M ${L / 2 - 16} -4 L ${L / 2 + 6} -4 L ${L / 2 + 6} 12 L ${L / 2 - 18} 12`} stroke={OL} strokeWidth={8} fill="none" strokeLinejoin="round" /><path d={HEART} transform="translate(0 26) scale(.7)" fill="#fffaf2" />
</g>;
/** the fridge door with her note */
export const FridgeNote: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
	const k = clamp((t - a) / 0.2), w = 'КЛЮЧ Я СЕБЕ СДЕЛАЛА'; const n = Math.round(clamp((t - b) / 1.0) * w.length), f = w.slice(0, n);
	return <g><rect width={1080} height={1920} fill="#dfe8ea" /><rect x={60} y={-40} width={960} height={2000} rx={60} fill="#f4f8f8" stroke={OL} strokeWidth={12} /><path d="M 60 470 L 1020 470" stroke={OL} strokeWidth={12} /><rect x={110} y={560} width={46} height={520} rx={22} fill="#c4d0d4" stroke={OL} strokeWidth={8} /><path d="M 900 40 L 980 40 L 700 460 L 620 460 Z M 940 520 L 990 520 L 640 1900 L 560 1900 Z" fill="#fff" opacity={0.8} />
		<g transform="translate(270 250) rotate(-8)"><R x={-100} y={-80} w={200} h={160} f="#bfe0f0" sw={7} /><path d="M -90 70 L -20 -20 L 30 40 L 60 0 L 92 70 Z" fill="#7ab48a" stroke={OL} strokeWidth={5} /><circle cx={0} cy={-84} r={16} fill="#e8607a" stroke={OL} strokeWidth={5} /></g><g transform="translate(800 280) rotate(6)"><path d="M -60 -60 L 60 -60 L 70 60 L -70 60 Z" fill="#f2b84a" stroke={OL} strokeWidth={7} /><T x={0} y={26} s={76}>ПН</T></g>
		<g transform={`translate(560 ${980 - (1 - k) * 60}) rotate(${-4 + Math.sin(t * 2) * 0.8}) scale(${0.8 + 0.2 * k})`} opacity={k}><path d="M -330 -340 L 340 -340 L 346 330 L -320 344 Z" fill="#3a2a30" opacity={0.2} transform="translate(16 22)" /><path d="M -330 -340 L 340 -340 L 346 330 L -320 344 Z" fill="#fff0a8" stroke={OL} strokeWidth={9} strokeLinejoin="round" /><circle cx={0} cy={-330} r={30} fill="#e0405a" stroke={OL} strokeWidth={7} />
			<T x={0} y={-150} s={128} c="#2e2a48">{f.slice(0, 6)}</T><T x={0} y={0} s={128} c="#2e2a48">{f.slice(7, 11)}</T><T x={0} y={150} s={128} c="#c81e3c">{f.slice(12)}</T>
			{n >= w.length && <g><path d={HEART} transform="translate(250 260) scale(2.2) rotate(12)" fill="#e0405a" stroke={OL} strokeWidth={2.6} /><T x={-200} y={280} s={60} c="#6a5a78">Юля</T></g>}</g>
		{/* the copied key on a magnet hook */}
		<g transform={`translate(890 740) rotate(${Math.sin(t * 5) * 14 * Math.exp(-Math.max(0, t - a) * 0.8)})`}><circle cx={0} cy={0} r={18} fill="#6a5a78" stroke={OL} strokeWidth={6} /><circle cx={0} cy={70} r={46} fill="none" stroke={OL} strokeWidth={34} /><circle cx={0} cy={70} r={46} fill="none" stroke="#f0c860" strokeWidth={20} /><path d="M 0 112 L 0 290 M 0 230 L 40 230 M 0 276 L 48 276" stroke={OL} strokeWidth={38} /><path d="M 0 112 L 0 288 M 0 230 L 38 230 M 0 276 L 46 276" stroke="#f0c860" strokeWidth={22} /></g>
	</g>;
};
export const WaterCan: React.FC = () => <g><path d="M -30 -4 L 34 -4 L 38 50 L -34 50 Z" fill="#6ab0c4" stroke={OL} strokeWidth={4.5} strokeLinejoin="round" /><path d="M -32 32 L -84 -8 L -94 2" stroke={OL} strokeWidth={15} fill="none" /><path d="M -32 32 L -84 -8" stroke="#6ab0c4" strokeWidth={7} fill="none" /><path d="M -20 -4 Q 0 -34 24 -4" stroke={OL} strokeWidth={6} fill="none" /></g>;
export const Plant: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <g transform={`translate(${x} ${y})`}><path d="M -56 -84 L 56 -84 L 42 0 L -42 0 Z" fill="#d88a62" stroke={OL} strokeWidth={6} /><rect x={-64} y={-102} width={128} height={24} rx={6} fill="#e8a27a" stroke={OL} strokeWidth={6} />{[-60, -28, 8, 40, 66].map((a, i) => <path key={i} d={`M ${a * 0.3} -100 Q ${a * 1.5} -170 ${a * 1.7 + Math.sin(t * 1.4 + i) * 5} ${-240 + Math.abs(a) * 0.9} Q ${a * 0.8 - 10} -170 ${a * 0.3} -100 Z`} fill={i % 2 ? '#5a9e62' : '#7dbb6a'} stroke={OL} strokeWidth={5} />)}<circle cx={6} cy={-262} r={24} fill="#f08aa8" stroke={OL} strokeWidth={5} /><circle cx={6} cy={-262} r={9} fill="#f8e070" /></g>;
/** chalk ring on the floor around the desk: k = drawn part; back half behind the figures */
export const Ring: React.FC<{k: number; half: 'back' | 'front'; cx?: number; cy?: number; rx?: number; ry?: number}> = ({k, half, cx = 600, cy = 1790, rx = 535, ry = 150}) => {
	const N = 90, p: string[] = [];
	for (let i = 0; i <= N; i++) { const f = i / N; if (f > k) break; const a = Math.PI * 0.98 - f * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; if ((Math.sin(a) >= 0) !== (half === 'front')) { p.push('|'); continue; } p.push(`${x + Math.sin(i * 1.9) * 3} ${y}`); }
	const d = p.join(' L ').split('|').map((q) => q.replace(/^( L )+|( L )+$/g, '').trim()).filter(Boolean).map((q) => 'M ' + q).join(' ');
	return d ? <path d={d} stroke={KRAY} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null;
};
export const Box2: React.FC = () => <g transform="translate(0 -14)"><path d="M -60 -20 L 60 -20 L 54 56 L -54 56 Z" fill="#c99a6c" stroke={OL} strokeWidth={5} /><path d="M -30 -20 L -36 -66 L -8 -60 L -8 -20 Z" fill="#6a8ad0" stroke={OL} strokeWidth={4} /><rect x={-2} y={-58} width={34} height={38} rx={4} fill="#f2b84a" stroke={OL} strokeWidth={4} /><circle cx={44} cy={-34} r={16} fill="#6ab08a" stroke={OL} strokeWidth={4} /><path d="M -20 14 L 20 14" stroke={OL} strokeWidth={7} strokeLinecap="round" /></g>;
void Tx;
