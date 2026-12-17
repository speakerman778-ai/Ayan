import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './parta3_words.json';
import {GY, HEART, OL, R, Tx} from './ZontSets';
import {MiraRoom, PinkBed, PinkBlanket, ParkBench, ParkBenchFront} from './PartaSets';
import {SnapPencil, Notebook} from './PartaProps';
import {City, Plaid} from './BackFig';
import {LivingRoom, Sofa, SofaFront} from './Zont2Sets';
import {Bubble, ChatTop, Keyboard, Phone, PhoneFrame} from './ZontSets';
import {AptHall, DOOR, Kitchen2, FRIDGE, COUNTER_Y, PlanInsert, TvGlow, Dark, TvInsert, Easel, PortraitInsert, Knife, Board, TissueJar, Tissue, KeyCord, Confetti, TenK} from './PartaSets2';

/* «Сосед по парте», серия 3 «Температура». Рассказчик Kup n; Мира m, Егор e, Катя k. */
export const PARTA3_SECONDS = data.total;
const TOTAL = data.total;
type Wd = [string, number, number, string, number];
const LINES = (data as unknown as {lines: [string, string, number, number][]}).lines;
/** start / end of script line i (tts_peres1/lines.txt) */
const L = (i: number) => LINES[i][2];
const LE = (i: number) => LINES[i][3];
const WORDS = data.words as unknown as Wd[];
const T = (i: number) => WORDS[i][1];
const E = (i: number) => WORDS[i][2];
const WS0 = (li: number, k: number) => (data.words as unknown as Wd[]).filter((w) => w[4] === li)[k][1];
const SPK: Record<string, string> = {mira: 'm', miraH: 'm', egor: 'e', katya: 'k'};
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1, 'io']]);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* speakers: n Kup, d Даша, t Тим, l Лёва, u учительница, v Вика, s Соня, m мама */
const talking = (t: number, who: string) => {
	for (let i = 0; i < WORDS.length; i++) {
		const w = WORDS[i];
		if (t < w[1] - 0.02 || t > w[2] + 0.04) continue;
		if (w[3] === who) return true;
	}
	return false;
};
/* lip sync: inside a word the mouth opens once per syllable (vowel), closes between words */
const VOW = /[аеёиоуыэюяaeiouy]/gi;
const mouthAt = (t: number, who: string) => {
	for (let i = 0; i < WORDS.length; i++) {
		const w = WORDS[i];
		if (w[3] !== who || t < w[1] - 0.03 || t > w[2] + 0.03) continue;
		const n = Math.max(1, (w[0].match(VOW) || []).length);
		const p = clamp((t - w[1]) / Math.max(0.05, w[2] - w[1])) * n;
		const f = p - Math.floor(p);
		return 0.12 + 0.88 * Math.sin(Math.PI * Math.min(1, f * 1.1));
	}
	return undefined;
};

/* ---------- physics ---------- */
const IMPACTS: [number, number][] = [[WS0(34, 2), 0.1]];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);

/* figure units -> screen */
const at = (who: 'girl' | 'boy', x: number, y: number, s: number, u: number, v: number, base = 3610): [number, number] => [x + u * s, y + (v - base) * s];
/* ---------- characters ---------- */
/* a held prop. node is drawn in "prop space": screen px of a figure at s = 0.25, origin = centre of the palm,
   turned by rot (+ follow x the forearm angle). grip = how the fingers close on it (drawn by us, the figure's own
   open hand is hidden on that arm). w = half width of the held thing (palm / cup grips put thumb and fingers on its edges). */
type Grip = 'fist' | 'palm' | 'cup' | 'pinch';
type Hold = {node?: React.ReactNode | ((o: {other: [number, number]}) => React.ReactNode); grip?: Grip; rot?: number; follow?: number; w?: number; sw?: number};
type FP = {x: number; y: number; s?: number; o?: FigOutfit; expr?: string; look?: number; tilt?: number; t: number; mouth?: number; armL?: [number, number]; armR?: [number, number];
	reachL?: [number, number]; reachR?: [number, number]; elbowL?: [number, number]; elbowR?: [number, number]; lean?: number; seed?: number; holdL?: Hold; holdR?: Hold; walk?: number; sit?: number; sitSide?: -1 | 1; spk?: string; id?: CastId; eyes?: 'closed'; shadow?: boolean; flush?: number};
const FB = 3610, FG = 3610;
/* arm geometry (matches AnimeFig) so every pose can be resolved to hand + elbow and blended */
const GEO = {girl: {sh: 300, shY: 593, up: 610, fore: 570}, boy: {sh: 378, shY: 657, up: 590, fore: 560}};
const rest = (who: 'girl' | 'boy', sd: number, t: number): [number, number] => {
	const g = GEO[who];
	const a1 = (8 * Math.PI) / 180, a2 = ((5 + Math.sin(t * 1.1 + sd) * 2) * Math.PI) / 180;
	return [sd * (g.sh + g.up * Math.sin(a1) + g.fore * Math.sin(a2)), g.shY + g.up * Math.cos(a1) + g.fore * Math.cos(a2)];
};
const elbowOf = (who: 'girl' | 'boy', sd: number, tg: [number, number]): [number, number] => {
	const g = GEO[who];
	const sx = sd * g.sh, sy = g.shY, dx = tg[0] - sx, dy = tg[1] - sy;
	const d = Math.min(Math.hypot(dx, dy), g.up + g.fore - 1);
	const al = Math.acos(Math.max(-1, Math.min(1, (g.up * g.up + d * d - g.fore * g.fore) / (2 * g.up * d))));
	const b0 = Math.atan2(dx, dy);
	// of the two elbows take the one that hangs down and points away from the body (never crossing the chest)
	const sc = (a: number) => Math.cos(a) + 0.8 * sd * Math.sin(a);
	const a1 = sc(b0 + al) > sc(b0 - al) ? b0 + al : b0 - al;
	return [sx + Math.sin(a1) * g.up, sy + Math.cos(a1) * g.up];
};
/* hand sizes as AnimeFig draws them with Fig's handS */
const INK = '#1e1513', SKIN = '#f9dcca';
const HAND = {girl: {f: 72 * 1.6 * 1.2, slW: 114}, boy: {f: 80 * 1.5 * 1.2, slW: 142}};
const handDims = (who: 'girl' | 'boy', o?: FigOutfit) => {
	const K = (o ?? (who === 'girl' ? DASHA_FIG : TIM_FIG)).kind;
	const slW = HAND[who].slW * (K === 'puffer' ? 1.22 : K === 'coat' ? 1.08 : 1);
	const f = HAND[who].f;
	const short = K === 'tee' || K === 'dress';
	// as AnimeFig: wrist radius of the sleeve, the hand starts a little past the wrist
	const rW = slW * (who === 'girl' ? 0.6 : 0.64) * (K === 'puffer' ? 0.86 : 0.74);
	const hOff = short ? 4 : rW * 0.45;
	return {f, slW, short, pc: hOff + 0.45 * f};
};
/* Fig's own wrapper: sway shift + lean about the feet */
const wrapAng = (lean: number, t: number, seed: number) => lean + Math.sin(t * 0.7 + seed) * 0.35;
const wrapFwd = (p: [number, number], x: number, y: number, lean: number, t: number, seed: number): [number, number] => {
	const a = (wrapAng(lean, t, seed) * Math.PI) / 180, dx = p[0] - x, dy = p[1] - y;
	return [x + dx * Math.cos(a) - dy * Math.sin(a) + Math.sin(t * 1.1 + seed) * 4, y + dx * Math.sin(a) + dy * Math.cos(a)];
};
const wrapInv = (p: [number, number], x: number, y: number, lean: number, t: number, seed: number): [number, number] => {
	const a = (-wrapAng(lean, t, seed) * Math.PI) / 180, dx = p[0] - Math.sin(t * 1.1 + seed) * 4 - x, dy = p[1] - y;
	return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
};
type FigPos = {who: 'girl' | 'boy'; x: number; y: number; s?: number; t: number; seed?: number; lean?: number; o?: FigOutfit; sit?: number; base?: number};
const SEED = {girl: 0.3, boy: 2.1};
/* centre of the palm on screen, for a wrist at r (figure units) */
const palmScreen = (F: FigPos, sd: number, r: [number, number], el?: [number, number]): [number, number] => {
	const s = F.s ?? 0.25, seed = F.seed ?? SEED[F.who];
	const e = el ?? elbowOf(F.who, sd, r);
	const a = Math.atan2(r[0] - e[0], r[1] - e[1]);
	const {pc} = handDims(F.who, F.o);
	const br = Math.sin((F.t + seed) * 2.3) * 1.2;
	const p = at(F.who, F.x, F.y, s, r[0] + Math.sin(a) * pc, r[1] + br + (F.sit ? animeSit(F.who).drop * F.sit : 0) + Math.cos(a) * pc, F.base);
	return wrapFwd(p, F.x, F.y, F.lean ?? 0, F.t, seed);
};
/* the wrist position that puts the palm centre on a screen point */
const reachTo = (F: FigPos, sd: number, P: [number, number]): [number, number] => {
	const s = F.s ?? 0.25, seed = F.seed ?? SEED[F.who];
	const q = wrapInv(P, F.x, F.y, F.lean ?? 0, F.t, seed);
	const u = (q[0] - F.x) / s, v = (q[1] - F.y) / s + (F.base ?? (F.who === 'girl' ? FG : FB)) - Math.sin((F.t + seed) * 2.3) * 1.2 - (F.sit ? animeSit(F.who).drop * F.sit : 0);
	const {pc} = handDims(F.who, F.o);
	let r: [number, number] = [u, v];
	for (let i = 0; i < 6; i++) {
		const e = elbowOf(F.who, sd, r);
		const a = Math.atan2(r[0] - e[0], r[1] - e[1]);
		r = [u - Math.sin(a) * pc, v - Math.cos(a) * pc];
	}
	return r;
};
/* an arm never stretches: the wrist is kept within reach of the shoulder and the elbow sits where both bones keep
   their length (of the two possible elbows the one nearest the wanted elbow, else the natural hanging one) */
let DBG = false; // debug render: a red ring on every hand whose target was out of reach
const solveArm = (who: 'girl' | 'boy', sd: number, r0?: [number, number], want?: [number, number]): [[number, number] | undefined, [number, number] | undefined, boolean] => {
	if (!r0) return [undefined, undefined, false];
	const g = GEO[who];
	const sx = sd * g.sh, sy = g.shY;
	let dx = r0[0] - sx, dy = r0[1] - sy;
	let d = Math.hypot(dx, dy);
	const max = (g.up + g.fore) * 0.985, min = Math.abs(g.up - g.fore) + 30;
	const k = d > max ? max / d : d < min ? min / Math.max(d, 1) : 1;
	const bad = d > max * 1.04 || d < min * 0.9;
	dx *= k; dy *= k; d = Math.hypot(dx, dy);
	const r: [number, number] = [sx + dx, sy + dy];
	if (!want) return [r, elbowOf(who, sd, r), bad];
	const al = Math.acos(Math.max(-1, Math.min(1, (g.up * g.up + d * d - g.fore * g.fore) / (2 * g.up * d))));
	const b0 = Math.atan2(dx, dy);
	const c = [b0 + al, b0 - al].map((a) => [sx + Math.sin(a) * g.up, sy + Math.cos(a) * g.up] as [number, number]);
	const dist = (e: [number, number]) => Math.hypot(e[0] - want[0], e[1] - want[1]);
	return [r, dist(c[0]) < dist(c[1]) ? c[0] : c[1], bad];
};
const lw = 3.4; // hand outline, prop px
/* the parts of a gripping hand. Hand frame: origin = palm centre, +y = toward the finger tips, px units */
const HandBack: React.FC<{F: number; sd: number; grip: Grip; pc: number}> = ({F, sd, grip, pc}) => {
	if (grip === 'fist') return <ellipse cx={0} cy={0} rx={F * 0.6} ry={F * 0.52} fill={SKIN} stroke={INK} strokeWidth={lw} />;
	// open palm with the fingers bent forward behind the object
	const fx = [-0.36, -0.12, 0.12, 0.36].map((k) => k * F * 1.25);
	return (
		<g>
			{fx.map((x0, i) => <path key={i} d={`M ${x0} ${F * 0.1} Q ${x0 * 1.05} ${F * 0.55} ${x0 * 1.1 + sd * 2} ${F * (0.62 + (i === 1 || i === 2 ? 0.12 : 0))}`} stroke={INK} strokeWidth={F * 0.3 + lw * 2} fill="none" strokeLinecap="round" />)}
			<path d={`M ${-F * 0.5} ${-F * 0.45} Q ${-F * 0.66} ${F * 0.3} 0 ${F * 0.32} Q ${F * 0.66} ${F * 0.3} ${F * 0.5} ${-F * 0.45} Z`} fill={SKIN} stroke={INK} strokeWidth={lw} />
			{fx.map((x0, i) => <path key={i} d={`M ${x0} ${F * 0.1} Q ${x0 * 1.05} ${F * 0.55} ${x0 * 1.1 + sd * 2} ${F * (0.62 + (i === 1 || i === 2 ? 0.12 : 0))}`} stroke={SKIN} strokeWidth={F * 0.3} fill="none" strokeLinecap="round" />)}
		</g>
	);
};
const Roll: React.FC<{x: number; y: number; w: number; h: number; rot?: number}> = ({x, y, w, h, rot = 0}) => (
	<rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={SKIN} stroke={INK} strokeWidth={lw} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} />
);
/* fingers in front of the object, prop frame. ts = thumb side, ps = side the palm is on */
const HandFront: React.FC<{F: number; grip: Grip; w: number; ts: number; ps: number}> = ({F, grip, w, ts, ps}) => {
	if (grip === 'fist') {
		// four curled fingers wrapped around a handle that runs along y, the thumb across them
		const rw = F * 1.08, rh = F * 0.33;
		return (
			<g>
				{[0, 1, 2, 3].map((i) => <Roll key={i} x={-ts * F * 0.1 + (i === 3 ? -ts * F * 0.06 : 0)} y={-F * 0.5 + i * rh * 0.9} w={rw - (i === 3 ? F * 0.16 : 0)} h={rh} />)}
				<Roll x={ts * F * 0.12} y={-F * 0.6} w={F * 0.78} h={F * 0.34} rot={ts * -16} />
				<path d={`M ${ts * F * 0.42} ${-F * 0.7} q ${ts * F * 0.08} ${F * 0.1} 0 ${F * 0.2}`} stroke={INK} strokeWidth={lw * 0.6} fill="none" opacity={0.5} />
			</g>
		);
	}
	if (grip === 'palm') return (
		<g>
			{/* thumb over one edge, finger tips over the other */}
			<Roll x={ts * (w - F * 0.12)} y={-F * 0.12} w={F * 0.34} h={F * 0.8} rot={ts * 18} />
			{[0, 1, 2, 3].map((i) => <Roll key={i} x={-ts * (w - F * 0.04)} y={-F * 0.42 + i * F * 0.26} w={F * 0.36} h={F * 0.25} />)}
		</g>
	);
	if (grip === 'cup') return (
		<g>
			{[0, 1, 2, 3].map((i) => <Roll key={i} x={ps * (w - F * 0.3)} y={-F * 0.3 + i * F * 0.22} w={F * 0.72 - (i === 3 ? F * 0.14 : 0)} h={F * 0.22} />)}
			<Roll x={ps * (w - F * 0.05)} y={-F * 0.62} w={F * 0.24} h={F * 0.42} rot={ps * 20} />
		</g>
	);
	// pinch: the thumb pressed on the front
	return <Roll x={-ps * F * 0.12} y={-F * 0.05} w={F * 0.26} h={F * 0.56} rot={ps * 30} />;
};
const Fig: React.FC<FP & {who: 'girl' | 'boy'}> = ({who, x, y, s = 0.25, o, expr = 'calm', look = 0, tilt = 0, t, mouth, lean: lean0 = 0, seed = 0, walk, sit = 0, sitSide = 1, spk, id, shadow = true, flush, reachL, reachR, elbowL, elbowR, armL, armR, holdL, holdR}) => {
	const wp = walkPose(walk);
	const lean = lean0 + wp.sway;
	const sp = spk ?? (id ? SPK[id] ?? 'x' : 'x');
	const m = mouth ?? mouthAt(t, sp);
	const talk = talking(t, sp);
	const C = id ? CAST[id] : undefined;
	const ex = (m !== undefined && expr === 'calm' ? 'talk' : expr) as 'calm';
	// body: slow weight shift; head: its own sway plus nods while speaking
	const shift = Math.sin(t * 1.1 + seed) * 4;
	const headTilt = tilt + Math.sin(t * 0.8 + seed) * 2 + (talk ? Math.sin(t * 5.5) * 3 : 0);
	const [rL, eL, badL] = solveArm(who, -1, armL ? undefined : reachL ?? rest(who, -1, t + seed), elbowL);
	const [rR, eR, badR] = solveArm(who, 1, armR ? undefined : reachR ?? rest(who, 1, t + seed), elbowR);
	const oo = o ?? C?.o ?? (who === 'girl' ? DASHA_FIG : TIM_FIG);
	const hs = who === 'girl' ? 1.6 : 1.5;
	const fig = (handS: number) => (
		<AnimeFig who={who} x={x} y={y} s={s} o={oo} t={t + seed} expr={ex} look={look} tilt={headTilt} mouth={m} handS={handS}
			armL={armL} armR={armR} reachL={rL} reachR={rR} elbowL={eL} elbowR={eR} walk={walk} walkSway={false} sit={sit} sitSide={sitSide} lk={C?.lk} dims={C?.dims}
			speak={mouth === undefined ? m !== undefined : undefined} flush={flush} />
	);
	const D = handDims(who, oo);
	const br = Math.sin((t + seed) * 2.3) * 1.2 - wp.bob + (sit ? animeSit(who).drop * clamp(sit) : 0);
	const sides = ([[-1, rL, eL, holdL], [1, rR, eR, holdR]] as [number, [number, number] | undefined, [number, number] | undefined, Hold | undefined][]).map(([sd, r, e, h]) => {
		if (!r || !e) return null;
		const a = Math.atan2(r[0] - e[0], r[1] - e[1]);
		const [wx, wy] = at(who, x, y, s, r[0], r[1] + br, C?.dims?.floor ? C.dims.floor + 140 : 3610);
		return {sd, h, a, deg: (-a * 180) / Math.PI, px: wx + Math.sin(a) * D.pc * s, py: wy + Math.cos(a) * D.pc * s};
	});
	const held = sides.filter((q) => q && q.h) as NonNullable<(typeof sides)[number]>[];
	const K4 = s / 0.25;
	const F = D.f / 4, pc = D.pc / 4;
	const cuffC = oo.kind === 'shirt' ? oo.top : oo.topSh;
	const frames = held.map((q) => {
		const h = q.h as Hold;
		const grip = h.grip ?? 'fist';
		const prot = (h.follow ?? 0) * q.deg + (h.rot ?? 0) + (h.sw ?? 0) * Math.sin(t * 2.2 + seed + q.sd);
		const dl = ((q.deg - prot) * Math.PI) / 180;
		const ts0 = -q.sd * Math.cos(dl);
		const ts = Math.abs(ts0) > 0.2 ? Math.sign(ts0) : -q.sd;
		const ps0 = Math.sin(dl);
		const ps = Math.abs(ps0) > 0.3 ? Math.sign(ps0) : q.sd;
		// the other palm, in this prop's space (two-handed things span between the palms)
		const oq = sides.find((z) => z && z.sd === -q.sd);
		const ra = (-prot * Math.PI) / 180;
		const ox = oq ? (oq.px - q.px) / K4 : 0, oy = oq ? (oq.py - q.py) / K4 : 0;
		const other: [number, number] = [ox * Math.cos(ra) - oy * Math.sin(ra), ox * Math.sin(ra) + oy * Math.cos(ra)];
		return {q, h, grip, prot, ts, ps, other, base: `translate(${q.px} ${q.py}) scale(${K4})`};
	});
	return (
		<g>
		{shadow && <ellipse cx={x + shift} cy={y + 6} rx={120 * K4} ry={18 * K4} fill="#1a1030" opacity={0.22} />}
		<g transform={`translate(${shift} 0) rotate(${wrapAng(lean, t, seed)} ${x} ${y})`}>
			{fig(held.length ? 0.001 : hs)}
			{/* the free hand keeps the figure's own drawing: a copy of the figure, clipped around that hand */}
			{held.length > 0 && sides.filter((q) => q && !q.h).map((q) => {
				const qq = q as NonNullable<typeof q>;
				const id = `zh${who}${Math.round(x)}_${Math.round(y)}_${qq.sd}`;
				const cx = qq.px + Math.sin(qq.a) * D.f * 0.45 * s, cy = qq.py + Math.cos(qq.a) * D.f * 0.45 * s;
				return (
					<g key={qq.sd}>
						<defs><clipPath id={id}><circle cx={cx} cy={cy} r={D.f * 1.35 * s} /></clipPath></defs>
						<g clipPath={`url(#${id})`}>{fig(hs)}</g>
					</g>
				);
			})}
			{(frames.length > 1 && frames.every((f) => f.h.node) ? frames.map((f) => [f]) : [frames]).map((grp, gi) => (
				<g key={gi}>
					{grp.map(({q, grip, base}) => <g key={`b${q.sd}`} transform={`${base} rotate(${q.deg})`}><HandBack F={F} sd={q.sd} grip={grip} pc={pc} /></g>)}
					{grp.map(({q, h, prot, base, other}) => h.node ? <g key={`p${q.sd}`} transform={`${base} rotate(${prot})`}>{typeof h.node === 'function' ? h.node({other}) : h.node}</g> : null)}
					{grp.map(({q, h, grip, prot, ts, ps, base}) => <g key={`f${q.sd}`} transform={`${base} rotate(${prot})`}><HandFront F={F} grip={grip} w={h.w ?? 6} ts={ts} ps={ps} /></g>)}
				</g>
			))}
			{DBG && sides.map((q) => q && (q.sd < 0 ? badL : badR) ? <circle key={`dbg${q.sd}`} cx={q.px} cy={q.py} r={60 * K4} fill="none" stroke="#ff0000" strokeWidth={14 * K4} /> : null)}
		</g>
		</g>
	);
};
/** step phase for a walk from a to b (s): a whole number of steps, so the feet are down at both ends */
const stepPh = (t: number, a: number, b: number, rate = 1.8) => {
	if (t <= a || t >= b) return undefined;
	const n = Math.max(1, Math.round((b - a) * rate));
	return ((t - a) / (b - a)) * n;
};
const Dasha: React.FC<FP> = (p) => <Fig who="girl" {...p} seed={p.seed ?? 0.3} />;
/* side characters: Fig with a look from CAST (they speak with their own voice: spk) */
const Side: React.FC<FP & {id: CastId}> = (p) => <Fig who={CAST[p.id].who} {...p} s={(p.s ?? 0.25) * (CAST[p.id].k ?? 1)} seed={p.seed ?? p.id.length * 0.7} />;
const Tim: React.FC<FP> = (p) => <Fig who="boy" {...p} seed={p.seed ?? 2.1} />;
/* ---- pose blending: a pose never snaps; it eases over ~0.35 s.
   The shot is drawn again at a few earlier moments, the figures' poses are read from those trees
   and averaged (triangular weights), so every change of hand, elbow, gaze, tilt or lean is a smooth move. */
const LAGS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35];
type El = React.ReactElement<Record<string, unknown>>;
const isFig = (e: unknown): e is El => React.isValidElement(e) && (e.type === Dasha || e.type === Tim || e.type === Side);
const whoOf = (e: El): 'girl' | 'boy' => (e.type === Dasha ? 'girl' : e.type === Tim ? 'boy' : CAST[(e.props as FP).id as CastId].who);
const collect = (n: React.ReactNode, out: El[]) => {
	if (Array.isArray(n)) n.forEach((c) => collect(c, out));
	else if (isFig(n)) out.push(n);
	else if (React.isValidElement(n)) collect((n.props as {children?: React.ReactNode}).children, out);
};
const handOf = (e: El, sd: number): {r: [number, number]; el?: [number, number]} => {
	const p = e.props as FP;
	const who = whoOf(e);
	return {r: (sd < 0 ? p.reachL : p.reachR) ?? rest(who, sd, p.t), el: sd < 0 ? p.elbowL : p.elbowR};
};
/* only the hands are averaged; the elbow follows the blended hand (explicit elbows are eased in by their weight),
   so going from crossed arms to rest never passes through a crossed "X" of averaged elbows */
const blendPose = (els: El[][], w: number[]): Partial<FP>[] => {
	const cur = els[0];
	return cur.map((e, i) => {
		const who = whoOf(e);
		let W = 0;
		const acc = {look: 0, tilt: 0, lean: 0};
		const H = {[-1]: {r: [0, 0], el: [0, 0], we: 0}, [1]: {r: [0, 0], el: [0, 0], we: 0}} as Record<number, {r: number[]; el: number[]; we: number}>;
		els.forEach((list, k) => {
			if (!list[i] || list[i].type !== e.type) return;
			const p = list[i].props as FP;
			W += w[k];
			acc.look += (p.look ?? 0) * w[k];
			acc.tilt += (p.tilt ?? 0) * w[k];
			acc.lean += (p.lean ?? 0) * w[k];
			[-1, 1].forEach((sd) => {
				const h = handOf(list[i], sd);
				H[sd].r[0] += h.r[0] * w[k];
				H[sd].r[1] += h.r[1] * w[k];
				if (h.el) {
					H[sd].el[0] += h.el[0] * w[k];
					H[sd].el[1] += h.el[1] * w[k];
					H[sd].we += w[k];
				}
			});
		});
		const f = (v: number) => v / W;
		const arm = (sd: number): [[number, number], [number, number]] => {
			const r: [number, number] = [f(H[sd].r[0]), f(H[sd].r[1])];
			const auto = elbowOf(who, sd, r);
			const k = H[sd].we / W;
			if (k <= 0) return [r, auto];
			const ex = [H[sd].el[0] / H[sd].we, H[sd].el[1] / H[sd].we];
			const kk = k * k * (3 - 2 * k);
			return [r, [auto[0] + (ex[0] - auto[0]) * kk, auto[1] + (ex[1] - auto[1]) * kk]];
		};
		const [rl, el] = arm(-1), [rr, er] = arm(1);
		return {look: f(acc.look), tilt: f(acc.tilt), lean: f(acc.lean), reachL: rl, elbowL: el, reachR: rr, elbowR: er};
	});
};
const replaceFigs = (n: React.ReactNode, poses: Partial<FP>[], ix: {i: number}): React.ReactNode => {
	if (Array.isArray(n)) return n.map((c) => replaceFigs(c, poses, ix));
	if (isFig(n)) {
		const p = poses[ix.i++];
		return p ? React.cloneElement(n, p as Record<string, unknown>) : n;
	}
	if (React.isValidElement(n)) {
		const ch = (n.props as {children?: React.ReactNode}).children;
		return ch === undefined ? n : React.cloneElement(n, undefined, replaceFigs(ch, poses, ix));
	}
	return n;
};
const drawSmooth = (shot: Shot, t: number) => {
	const trees = LAGS.filter((d) => t - d >= shot.t0 - 1e-6).map((d) => shot.draw(t - d, t - d - shot.t0));
	if (trees.length < 2) return trees[0];
	const lists = trees.map((tr) => {
		const out: El[] = [];
		collect(tr, out);
		return out;
	});
	if (!lists[0].length) return trees[0];
	const w = trees.map((_, k) => LAGS.length - k);
	return replaceFigs(trees[0], blendPose(lists, w), {i: 0});
};
const CROSS = {reachL: [170, 1250] as [number, number], elbowL: [-330, 1360] as [number, number], reachR: [-170, 1200] as [number, number], elbowR: [330, 1310] as [number, number]};
/* embarrassed: fists together under the chin, elbows down (the mouth stays visible for lip sync) */
const CHEEKS2 = {reachL: [-70, 640] as [number, number], elbowL: [-380, 1150] as [number, number], reachR: [70, 640] as [number, number], elbowR: [380, 1150] as [number, number]};
const CHEEKS = {reachL: [-250, 260] as [number, number], elbowL: [-420, 1000] as [number, number], reachR: [250, 260] as [number, number], elbowR: [420, 1000] as [number, number]};

/* ---------- overlays ---------- */
const Cap: React.FC<{t: number; at: number; text: string; until?: number; y?: number; c?: string}> = ({t, at: a, text, until = 1e9, y = 230, c = '#fffaf2'}) => {
	if (t < a || t > until) return null;
	const k = kf(t, [[a, 0], [a + 0.25, 1, 'out']]);
	const w = text.length * 34 + 90;
	return (
		<g transform={`translate(540 ${y}) scale(${0.8 + 0.2 * k})`} opacity={k}>
			<rect x={-w / 2} y={-52} width={w} height={84} rx={42} fill="#2a1c28" opacity={0.78} />
			<text x={0} y={10} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill={c}>{text}</text>
		</g>
	);
};
const Plate: React.FC<{t: number; at: number; name: string; sub: string; x: number; y: number; c: string; until?: number}> = ({t, at: a, name, sub, x, y, c, until = 1e9}) => {
	if (t < a || t > until) return null;
	const k = kf(t, [[a, 0], [a + 0.3, 1, 'out']]);
	return (
		<g transform={`translate(${x - (1 - k) * 200} ${y})`} opacity={k}>
			<rect x={0} y={-70} width={520} height={150} rx={24} fill={c} stroke={OL} strokeWidth={6} />
			<text x={30} y={0} fontFamily={COND} fontWeight={700} fontSize={70} fill="#fffaf2" stroke={OL} strokeWidth={8} paintOrder="stroke">{name}</text>
			<text x={32} y={56} fontFamily={COND} fontWeight={700} fontSize={36} fill={OL}>{sub}</text>
		</g>
	);
};
const Anger: React.FC<{x: number; y: number; t: number; at: number; until?: number; s?: number}> = ({x, y, t, at: a, until = 1e9, s = 1}) => {
	if (t < a || t > until) return null;
	const p = 1 + 0.12 * Math.abs(Math.sin((t - a) * 9));
	return (
		<g transform={`translate(${x} ${y}) scale(${s * p * kf(t, [[a, 0], [a + 0.15, 1, 'out']])})`}>
			{[0, 90, 180, 270].map((r) => <path key={r} transform={`rotate(${r})`} d="M 14 -14 Q 40 -40 14 -60 M 14 -14 Q 40 -40 60 -14" stroke="#e84a5a" strokeWidth={14} fill="none" strokeLinecap="round" />)}
		</g>
	);
};
const Hearts: React.FC<{x: number; y: number; t: number; at: number; until?: number; n?: number}> = ({x, y, t, at: a, until = 1e9, n = 5}) => {
	if (t < a || t > until) return null;
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const ph = ((t - a) * 0.6 + i / n) % 1;
				return <path key={i} d={HEART} transform={`translate(${x + Math.sin(i * 2.3 + ph * 6) * 90} ${y - ph * 320}) scale(${1.4 + (i % 2) * 0.5})`} fill="#f08aa8" stroke={OL} strokeWidth={3} opacity={1 - ph} />;
			})}
		</g>
	);
};
const Bang: React.FC<{x: number; y: number; t: number; at: number; until?: number; c?: string; text?: string}> = ({x, y, t, at: a, until = 1e9, c = '#fff2a8', text = '!'}) => {
	if (t < a || t > until) return null;
	const k = kf(t, [[a, 0.4], [a + 0.18, 1.15, 'out'], [a + 0.3, 1]]);
	return (
		<g transform={`translate(${x} ${y}) scale(${k})`}>
			<path d="M 0 -110 L 30 -40 L 100 -60 L 55 0 L 110 50 L 35 45 L 20 115 L -15 50 L -90 80 L -50 15 L -110 -30 L -35 -40 Z" fill={c} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={90} fill={OL}>{text}</text>
		</g>
	);
};
const Drop: React.FC<{x: number; y: number; t: number; at: number; until?: number}> = ({x, y, t, at: a, until = 1e9}) => {
	if (t < a || t > until) return null;
	const yy = y + ((t - a) * 60) % 50;
	return <path d={`M ${x} ${yy - 40} Q ${x + 26} ${yy} ${x} ${yy + 14} Q ${x - 26} ${yy} ${x} ${yy - 40} Z`} fill="#9ad0f4" stroke={OL} strokeWidth={4} />;
};
const Blush: React.FC<{x: number; y: number; w?: number; op?: number}> = ({x, y, w = 120, op = 1}) => (
	<g opacity={op}>
		{[-1, 1].map((sd) => <ellipse key={sd} cx={x + sd * w} cy={y} rx={46} ry={22} fill="#f07a9a" opacity={0.55} />)}
	</g>
);
const Vig: React.FC<{c?: string; k?: number}> = ({c = '#3a2238', k = 0.3}) => (
	<g>
		<defs>
			<radialGradient id="zvig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor={c} stopOpacity={0} /><stop offset="1" stopColor={c} stopOpacity={k} /></radialGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#zvig)" />
	</g>
);
/* ---------- shots ---------- */
type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; screen?: boolean; noFlash?: boolean};
/* a thing held between both palms (node of the right hand): el gets the distance between the palms */
const span = (el: (L: number) => React.ReactNode) => ({other}: {other: [number, number]}) => {
	const L = Math.hypot(other[0], other[1]);
	const a = (Math.atan2(other[1], other[0]) * 180) / Math.PI - 180;
	return <g transform={`translate(${other[0] / 2} ${other[1] / 2}) rotate(${a})`}>{el(L)}</g>;
};
const rotAbout = (p: [number, number], deg: number, c: [number, number]): [number, number] => {
	const a = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
	return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const rotV = (v: [number, number], deg: number): [number, number] => rotAbout(v, deg, [0, 0]);
const addV = (a: [number, number], b: [number, number]): [number, number] => [a[0] + b[0], a[1] + b[1]];
/* a thrown thing: from p0 to p1 over [a, b] with a hop of height h */
const fly = (t: number, a: number, b: number, p0: [number, number], p1: [number, number], h: number): [number, number, number] => {
	const k = clamp((t - a) / (b - a));
	return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k - h * 4 * k * (1 - k), k];
};

/* ================= «Сосед по парте» 2 ================= */
const G = GY + 120;
const SEATG = G - animeSit('girl').seatH * 0.25;
const SEATB = G - animeSit('boy').seatH * 0.25;
const wood = '#c99c78', woodSh = '#a87c58';
type V2 = [number, number];
const lerp2 = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** start of word k of script line li */
const WS = (li: number, k: number) => {
	const ws = WORDS.filter((w) => (w as unknown as number[])[4] === li);
	return ws[Math.min(k, ws.length - 1)][1];
};
const WE = (li: number, k: number) => {
	const ws = WORDS.filter((w) => (w as unknown as number[])[4] === li);
	return ws[Math.min(k, ws.length - 1)][2];
};
const KID_BASE = 2640;
const FP_ = (id: CastId, x: number, y: number, t: number, ex: Partial<FigPos> = {}): FigPos => ({who: CAST[id].who, x, y, t, seed: id.length * 0.7, s: 0.25 * (CAST[id].k ?? 1), o: CAST[id].o, base: CAST[id].dims?.floor ? CAST[id].dims!.floor + 140 : 3610, ...ex});
/* eye point of a standing / seated figure (screen) */
const eyeAt = (id: CastId, x: number, y: number, t: number, sit = 0, s0 = 0.25): V2 => {
	const c = CAST[id], s = s0 * (c.k ?? 1), base = c.dims?.floor ? c.dims.floor + 140 : 3610;
	const seed = id.length * 0.7;
	const p: V2 = [x, y - base * s + (sit ? animeSit(c.who).drop * sit * s : 0)];
	return wrapFwd(p, x, y, 0, t, seed);
};



const SW = (li: number, k: number) => WS(li, k);
const MI = 'miraH' as CastId, EG = 'egor' as CastId;
const ES = 0.24;
const gest = (who: 'girl' | 'boy', t: number, k = 1, sd = 1): Partial<FP> => (sd > 0 ? {reachR: [who === 'girl' ? 400 : 440, 1060 - 150 * k + 40 * Math.sin(t * 4)]} : {reachL: [who === 'girl' ? -400 : -440, 1060 - 150 * k + 40 * Math.sin(t * 4 + 1)]});
const SCRATCH_R: Partial<FP> = {reachR: [260, -60], elbowR: [520, 520]};
const HANDS_LOW: Partial<FP> = {reachL: [-120, 1500], reachR: [120, 1500], elbowL: [-380, 1150], elbowR: [380, 1150]};
const WAVE = (t: number): Partial<FP> => ({reachR: [380, 220 + Math.sin(t * 9) * 50], elbowR: [480, 880]});
const EF = (t: number, x: number, y = G, ex: Partial<FigPos> = {}) => FP_(EG, x, y, t, {s: ES * 1.1, ...ex});
const MF = (t: number, x: number, y = G, ex: Partial<FigPos> = {}) => FP_(MI, x, y, t, ex);
const black = (k: number) => (k > 0 ? <rect width={1080} height={1920} fill="#000" opacity={clamp(k)} /> : null);
const Zz: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g>
		<Tx x={x} y={y - ((t * 30) % 60)} s={44} c="#c9b6ea" op={0.7}>z</Tx>
		<Tx x={x + 44} y={y - 56 - ((t * 30 + 30) % 60)} s={58} c="#c9b6ea" op={0.6}>Z</Tx>
	</g>
);

/* ================= «Сосед по парте» 3 «Температура» — sets and props ================= */
const ek = ES / 0.25 * 1.1; // Egor's figure scale vs 0.25
/* a point on the face: dx, dy in px of a figure at s = 0.25 (cheek ~[50, 60], mouth ~[0, 95]) */
const faceAt = (id: CastId, x: number, y: number, t: number, sit = 0, s0 = 0.25, d: V2 = [0, 0]): V2 => {
	const e = eyeAt(id, x, y, t, sit, s0), k = (s0 * (CAST[id].k ?? 1)) / 0.25;
	return [e[0] + d[0] * k, e[1] + d[1] * k];
};
/* digital thermometer: the palm at its lower end, the tip up */
const Termo: React.FC<{v?: string}> = ({v}) => (
	<g>
		<rect x={-4} y={-118} width={8} height={26} rx={4} fill="#c8ccd8" stroke={OL} strokeWidth={3} />
		<rect x={-10} y={-98} width={20} height={112} rx={10} fill="#f4f6fa" stroke={OL} strokeWidth={4} />
		<rect x={-7} y={-74} width={14} height={30} rx={3} fill="#bfe6c8" stroke={OL} strokeWidth={2.5} />
		{v && <rect x={-5} y={-70} width={10} height={4} fill="#2a4a30" />}
		<circle cx={0} cy={-26} r={5} fill="#f08aa8" stroke={OL} strokeWidth={2} />
	</g>
);
const Spoon: React.FC<{full?: number}> = ({full = 1}) => (
	<g>
		<path d="M 0 10 L 0 -86" stroke="#b8bcc8" strokeWidth={9} strokeLinecap="round" />
		<path d="M 0 10 L 0 -86" stroke="#dde0e8" strokeWidth={4} strokeLinecap="round" />
		<ellipse cx={0} cy={-104} rx={15} ry={21} fill="#dde0e8" stroke={OL} strokeWidth={4} />
		{full > 0.05 && <ellipse cx={0} cy={-102} rx={10} ry={13 * full} fill="#e8a84a" />}
	</g>
);
const Bowl: React.FC = () => (
	<g>
		<path d="M -50 -18 Q -46 34 0 38 Q 46 34 50 -18 Z" fill="#fff6fa" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<ellipse cx={0} cy={-18} rx={50} ry={12} fill="#f4d088" stroke={OL} strokeWidth={4} />
		<path d={HEART} transform="translate(0 14) scale(0.55)" fill="#f08aa8" />
	</g>
);
/* tea, honey and lemon on a little tray (two-handed) */
const SickTray: React.FC<{t: number; termo?: boolean}> = ({t, termo = false}) => (
	<g strokeLinejoin="round">
		{termo && <g transform="translate(-128 -30) rotate(-80)"><Termo /></g>}
		<path d="M -120 -10 L 120 -10 L 108 26 L -108 26 Z" fill="#f2d2dc" stroke={OL} strokeWidth={5} />
		<path d="M -120 -10 L -128 -26 L 128 -26 L 120 -10" fill="#f8e2ea" stroke={OL} strokeWidth={5} />
		{/* tea */}
		<path d="M -86 -64 L -40 -64 L -45 -26 Q -63 -20 -81 -26 Z" fill="#fffaf2" stroke={OL} strokeWidth={4} />
		<path d="M -40 -58 q 16 0 14 11 q -2 9 -16 7" fill="none" stroke={OL} strokeWidth={4} />
		<ellipse cx={-63} cy={-64} rx={23} ry={6} fill="#c88a3e" stroke={OL} strokeWidth={3} />
		{[-72, -56].map((x, i) => {
			const ph = (t * 0.7 + i * 0.5) % 1;
			return <path key={i} d={`M ${x} ${-74 - ph * 30} q 6 -8 0 -16 q -6 -8 0 -16`} stroke="#fffaf2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={(1 - ph) * 0.9} />;
		})}
		{/* honey jar */}
		<path d="M -18 -74 L 22 -74 L 26 -30 Q 2 -22 -22 -30 Z" fill="#f0b23a" stroke={OL} strokeWidth={4} />
		<rect x={-20} y={-88} width={40} height={16} rx={4} fill="#c84a5a" stroke={OL} strokeWidth={3.5} />
		<path d="M -10 -60 l 6 10 l 6 -10" stroke="#fff3c4" strokeWidth={3} fill="none" />
		{/* lemon slices */}
		{[[60, -46], [92, -50]].map(([x, y], i) => (
			<g key={i}>
				<circle cx={x} cy={y} r={20} fill="#ffe46a" stroke={OL} strokeWidth={4} />
				<circle cx={x} cy={y} r={13} fill="#fff6b0" />
				{[0, 60, 120].map((a) => <line key={a} x1={x} y1={y} x2={x + 12 * Math.cos((a * Math.PI) / 180)} y2={y + 12 * Math.sin((a * Math.PI) / 180)} stroke="#f0c63a" strokeWidth={2.5} />)}
			</g>
		))}
	</g>
);
/* frying pan: the palm on the handle end, the pan to the left. flip 0..1 = a pancake in the air */
const Pan: React.FC<{t: number; flip?: number; done?: number}> = ({t, flip = -1, done = 0}) => {
	const fy = flip >= 0 && flip <= 1 ? -220 * 4 * flip * (1 - flip) : 0;
	const fr = flip >= 0 && flip <= 1 ? flip * 180 : 0;
	return (
		<g strokeLinejoin="round">
			<rect x={-150} y={-9} width={150} height={18} rx={9} fill="#3a3440" stroke={OL} strokeWidth={4} />
			<path d="M -390 -22 L -150 -22 L -166 22 Q -270 34 -374 22 Z" fill="#6a6a78" stroke={OL} strokeWidth={5} />
			<ellipse cx={-270} cy={-22} rx={120} ry={16} fill="#3a3440" stroke={OL} strokeWidth={4} />
			<g transform={`translate(-270 ${-30 + fy}) rotate(${fr}) scale(1 ${flip >= 0 && flip <= 1 ? Math.cos(flip * Math.PI) : 1})`}>
				<ellipse cx={0} cy={0} rx={80} ry={14} fill={done > 0.5 ? '#d89a4a' : '#f0c47c'} stroke={OL} strokeWidth={4} />
				<ellipse cx={-14} cy={-3} rx={40} ry={5} fill="#f6d896" opacity={0.6} />
			</g>
			{[0, 1].map((i) => <path key={i} d={`M ${-300 + i * 60} ${-60 - ((t * 40 + i * 30) % 80)} q 12 -18 0 -36 q -12 -18 0 -36`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />)}
		</g>
	);
};
const PancakeStack: React.FC<{n?: number}> = ({n = 5}) => (
	<g>
		<ellipse cx={0} cy={0} rx={90} ry={18} fill="#fffaf2" stroke={OL} strokeWidth={5} />
		{Array.from({length: n}).map((_, i) => <ellipse key={i} cx={(i % 2) * 6 - 3} cy={-14 - i * 16} rx={74} ry={14} fill={i % 2 ? '#e8a858' : '#f0be70'} stroke={OL} strokeWidth={4} />)}
		<path d={`M -30 ${-22 - n * 16} q 30 -14 60 0 q -10 30 -30 36 q -20 -6 -30 -36 Z`} fill="#c84a3a" opacity={0.85} />
		<path d={HEART} transform={`translate(0 ${-40 - n * 16}) scale(0.9)`} fill="#f26a8a" stroke={OL} strokeWidth={3} />
	</g>
);
const Kettle: React.FC<{on?: number; t: number; steam?: number}> = ({on = 0, t, steam = 0}) => (
	<g strokeLinejoin="round">
		<path d="M -70 0 L -60 -150 Q 0 -176 60 -150 L 70 0 Z" fill="#f6f2f8" stroke={OL} strokeWidth={6} />
		<path d="M 62 -130 Q 120 -120 112 -50 Q 106 -20 68 -24" fill="none" stroke={OL} strokeWidth={16} strokeLinecap="round" />
		<path d="M 62 -130 Q 120 -120 112 -50 Q 106 -20 68 -24" fill="none" stroke="#f08aa8" strokeWidth={8} strokeLinecap="round" />
		<path d="M -62 -110 L -118 -150 L -110 -132 L -64 -80" fill="#f6f2f8" stroke={OL} strokeWidth={6} />
		<rect x={-30} y={-178} width={60} height={14} rx={7} fill="#f08aa8" stroke={OL} strokeWidth={4} />
		<path d={HEART} transform="translate(0 -80) scale(1.1)" fill="#f6b8cc" />
		<rect x={-80} y={0} width={160} height={22} rx={6} fill="#d8d0e0" stroke={OL} strokeWidth={5} />
		<rect x={64} y={on > 0.5 ? -27 : -35} width={22} height={12} rx={4} fill="#f08aa8" stroke={OL} strokeWidth={3} />
		<circle cx={52} cy={11} r={6} fill={on > 0.5 ? '#ff4a5a' : '#6a6070'} stroke={OL} strokeWidth={2} />
		{on > 0.5 && <circle cx={52} cy={11} r={14} fill="#ff4a5a" opacity={0.3} />}
		{steam > 0 && [0, 1, 2].map((i) => {
			const ph = (t * 0.8 + i / 3) % 1;
			return <path key={i} d={`M ${-120 - ph * 30} ${-150 - ph * 90} q 14 -16 0 -32 q -14 -16 0 -32`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={steam * (1 - ph) * 0.8} />;
		})}
	</g>
);
/* the freezer door: hinge on the right edge of the fridge, opens toward us. k 0..1 */
const FZ = {x: FRIDGE.x, y: FRIDGE.y, w: FRIDGE.w, h: 400};
const fzEdge = (k: number) => FZ.x + FZ.w - FZ.w * Math.cos(k * 1.9); // free edge x
const fzHandle = (k: number): V2 => [fzEdge(k) + 29 * Math.cos(k * 1.9) + (k > 0.83 ? 0 : 0), FZ.y + 300]; // the lower end of the handle bar
const Freezer: React.FC<{k: number; phone?: boolean; t: number}> = ({k, phone, t}) => {
	if (k <= 0.001) return null;
	const xe = fzEdge(k), xh = FZ.x + FZ.w, bulge = Math.sin(k * 1.9) * 60;
	const inner = xe > xh;
	return (
		<g strokeLinejoin="round">
			{/* the cold inside */}
			<rect x={FZ.x + 8} y={FZ.y + 8} width={FZ.w - 16} height={FZ.h - 14} rx={22} fill="#cfe8f6" stroke={OL} strokeWidth={6} />
			<rect x={FZ.x + 30} y={FZ.y + 30} width={FZ.w - 60} height={FZ.h - 60} rx={12} fill="#e6f4fc" />
			<line x1={FZ.x + 24} y1={FZ.y + 210} x2={FZ.x + FZ.w - 24} y2={FZ.y + 210} stroke="#9ac0dc" strokeWidth={6} />
			{[[60, 120, '#f6c6d8'], [150, 140, '#fff2a8'], [230, 120, '#a8d0e8']].map(([x0, w0, c], i) => <rect key={i} x={FZ.x + (x0 as number) - 30} y={FZ.y + 140} width={(w0 as number) * 0.5} height={66} rx={8} fill={c as string} stroke={OL} strokeWidth={3} />)}
			{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${FZ.x + 40 + i * 60} ${FZ.y + 34} l 6 14 l 6 -14`} stroke="#fff" strokeWidth={4} fill="none" />)}
			{phone && <g transform={`translate(${FZ.x + 42} ${FZ.y + 300}) scale(1.1)`}><Phone c="#4a5060" t={t} scr="off" /></g>}
			{phone && [0, 1, 2].map((i) => <circle key={i} cx={FZ.x + 130 + i * 40} cy={FZ.y + 290 - i * 10} r={4} fill="#fff" opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />)}
			<rect x={FZ.x + 6} y={FZ.y + FZ.h - 70} width={FZ.w - 12} height={40} fill="#cfe8f6" opacity={0.5} />
			{/* cold mist */}
			{[0, 1, 2].map((i) => <ellipse key={i} cx={FZ.x + 80 + i * 90 + Math.sin(t * 1.5 + i) * 14} cy={FZ.y + FZ.h - 10 + i * 8} rx={70} ry={20} fill="#fff" opacity={0.25 * k} />)}
			{/* the door */}
			<path d={`M ${xe} ${FZ.y - bulge * 0.4} L ${xh} ${FZ.y} L ${xh} ${FZ.y + FZ.h} L ${xe} ${FZ.y + FZ.h + bulge * 0.4} Z`} fill={inner ? '#eef2f6' : '#f4f6f8'} stroke={OL} strokeWidth={8} />
			{inner && [0.3, 0.62].map((v) => <line key={v} x1={xe - 6} y1={FZ.y + FZ.h * v} x2={xh - 10} y2={FZ.y + FZ.h * v} stroke="#c8ccd8" strokeWidth={10} />)}
			{!inner && (() => {
			// the magnets and the photo stay on the door front, squeezed as it turns
			const sx = (xh - xe) / FZ.w, X = (u: number) => xh - (FZ.x + FZ.w - u) * sx;
			return (
				<g>
					{[[FZ.x + 80, FZ.y + 60, '#f08aa8'], [FZ.x + 250, FZ.y + 90, '#9ad0f4']].map(([mx, my, c], i) => <path key={i} d={HEART} transform={`translate(${X(mx as number)} ${my}) scale(${1.6 * sx} 1.6)`} fill={c as string} stroke={OL} strokeWidth={3} />)}
					<g transform={`translate(${X(FZ.x + 200)} ${FZ.y + 200}) scale(${sx} 1) rotate(6)`}>
						<R x={-60} y={-70} w={120} h={140} f="#fff" r={4} sw={4} s={OL} />
						<rect x={-48} y={-58} width={96} height={90} fill="#f6d8e4" />
						<circle cx={-20} cy={-10} r={18} fill="#f4b4c8" stroke={OL} strokeWidth={3} />
						<circle cx={20} cy={-10} r={18} fill="#2a2430" stroke={OL} strokeWidth={3} />
					</g>
					<R x={fzHandle(k)[0] - 9} y={FZ.y + 120} w={18} h={200} f="#d8dce4" r={9} sw={4} s={OL} />
				</g>
			);
		})()}
		</g>
	);
};
/* close the freezer cleanly: draws a plain door over the top section (for k = 0 after the phone went in) */

/* front view of the balcony at night: the wall of the flat behind them */
const BalconyFront: React.FC<{t: number; dark?: number}> = ({t, dark = 0}) => (
	<g>
		<rect x={-400} y={-200} width={1880} height={2400} fill="#3a3258" />
		{Array.from({length: 26}).map((_, j) => Array.from({length: 14}).map((__, i) => <rect key={`${i}_${j}`} x={-400 + i * 140 + (j % 2) * 70} y={-200 + j * 70} width={136} height={66} fill={(i * 7 + j * 3) % 5 ? '#40385f' : '#463d68'} />))}
		{/* the balcony door, warm light inside */}
		<R x={60} y={360} w={380} h={1100} f="#ffd98a" r={8} sw={10} s={OL} />
		<rect x={80} y={380} width={340} height={1060} fill="#ffe8b0" />
		<rect x={250} y={370} width={10} height={1080} fill={OL} />
		<path d="M 90 390 L 240 390 L 240 1100 Q 160 900 90 1000 Z" fill="#f6c6d8" opacity={0.9} />
		<path d="M 60 360 L 440 360 L 820 1700 L -300 1700 Z" fill="#ffd98a" opacity={0.1} />
		{/* window with a cat silhouette and a plant */}
		<R x={620} y={420} w={360} h={420} f="#ffd98a" r={8} sw={10} s={OL} />
		<rect x={795} y={420} width={10} height={420} fill={OL} />
		<rect x={620} y={620} width={360} height={10} fill={OL} />
		<path d="M 860 840 q -6 -50 20 -64 l 6 -20 l 10 16 q 14 -2 22 4 l 12 -16 l 2 22 q 18 20 6 58 Z" fill="#3a2a40" />
		<path d="M 650 840 l 10 -60 l 60 0 l 10 60 Z" fill="#f2a8b8" stroke={OL} strokeWidth={4} />
		<path d="M 690 780 q -30 -50 0 -90 q 30 40 0 90" fill="#6ab07a" stroke={OL} strokeWidth={4} />
		{/* string lights */}
		<path d="M -100 300 Q 270 420 540 330 Q 810 250 1180 340" fill="none" stroke="#1e1a30" strokeWidth={4} />
		{Array.from({length: 14}).map((_, i) => {
			const x = -60 + i * 90, y = 300 + Math.sin((i / 13) * Math.PI * 2 - 0.4) * -50 + 60 - (i > 6 ? 40 : 0);
			const on = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.3);
			return <g key={i}><circle cx={x} cy={y} r={22} fill={['#ffd98a', '#f6a6c0', '#a6d8f6'][i % 3]} opacity={0.25 * on} /><circle cx={x} cy={y} r={10} fill={['#ffd98a', '#f6a6c0', '#a6d8f6'][i % 3]} /></g>;
		})}
		{/* floor of the balcony */}
		<rect x={-400} y={GY} width={1880} height={600} fill="#4a3e5c" />
		<line x1={-400} y1={GY} x2={1480} y2={GY} stroke={OL} strokeWidth={8} />
		{/* pots */}
		<path d="M 900 1580 l 14 -100 l 110 0 l 14 100 Z" fill="#c87a5a" stroke={OL} strokeWidth={5} />
		<path d="M 970 1480 q -60 -110 10 -190 q 60 90 -10 190 M 960 1480 q -90 -40 -100 -120 q 80 20 100 120" fill="#5a9a6a" stroke={OL} strokeWidth={4} />
		{dark > 0 && <rect x={-400} y={-200} width={1880} height={2400} fill="#140c24" opacity={dark} />}
	</g>
);
/* the plaid over their laps (front view), drawn after the figures */
const LapPlaid: React.FC<{x0?: number; x1?: number; top?: number}> = ({x0 = 250, x1 = 900, top = G - 330}) => {
	const d = `M ${x0} ${top + 40} Q ${(x0 + x1) / 2} ${top - 20} ${x1} ${top + 30} L ${x1 + 30} ${G + 90} Q ${(x0 + x1) / 2} ${G + 120} ${x0 - 30} ${G + 90} Z`;
	return (
		<g>
			<defs><clipPath id="lapplaid"><path d={d} /></clipPath></defs>
			<path d={d} fill="#c85a5a" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<g clipPath="url(#lapplaid)" opacity={0.55}>
				{Array.from({length: 14}, (_, i) => <rect key={'v' + i} x={x0 - 40 + i * 60} y={top - 60} width={18} height={600} fill="#f4e2c8" />)}
				{Array.from({length: 8}, (_, i) => <rect key={'h' + i} x={x0 - 60} y={top - 20 + i * 60} width={x1 - x0 + 120} height={18} fill="#f4e2c8" />)}
			</g>
			<path d={`M ${(x0 + x1) / 2} ${top + 10} Q ${(x0 + x1) / 2 + 20} ${top + 200} ${(x0 + x1) / 2} ${G + 100}`} fill="none" stroke="#8e3a3a" strokeWidth={6} />
			{/* fringe */}
			{Array.from({length: 18}).map((_, i) => <line key={i} x1={x0 - 20 + i * ((x1 - x0 + 40) / 17)} y1={G + 92 + Math.sin(i) * 6} x2={x0 - 20 + i * ((x1 - x0 + 40) / 17)} y2={G + 120 + Math.sin(i) * 6} stroke="#c85a5a" strokeWidth={6} strokeLinecap="round" />)}
		</g>
	);
};
/* two more blankets piled over the pink one */
/* a soft quilt draped over someone sitting up in bed: top = the line over the body (left to right), it falls over the
   mattress front down to bot with a wavy hem. print: hearts / dots / quilted diamonds */
const smoothPath = (p: V2[]) => p.reduce((d, q, i) => (i === 0 ? `M ${q[0]} ${q[1]}` : i === p.length - 1 ? `${d} L ${q[0]} ${q[1]}` : `${d} Q ${q[0]} ${q[1]} ${(q[0] + p[i + 1][0]) / 2} ${(q[1] + p[i + 1][1]) / 2}`), '');
const Quilt: React.FC<{top: V2[]; bot: number; c: string; c2: string; c3: string; print?: 'hearts' | 'dots' | 'diamonds'; hem?: boolean; dx?: number; dy?: number}> = ({top, bot, c, c2, c3, print = 'hearts', hem = false, dx = 0, dy = 0}) => {
	const x0 = top[0][0], x1 = top[top.length - 1][0];
	const n = Math.round((x1 - x0) / 70);
	const wave = Array.from({length: n + 1}).map((_, i) => `${x1 - 20 - (i * (x1 - x0 - 40)) / n} ${bot + (i % 2 ? 14 : -4)}`).join(' L ');
	const d = `${smoothPath(top)} Q ${x1 + 30} ${(top[top.length - 1][1] + bot) / 2} ${x1 - 6} ${bot} L ${wave} Q ${x0 - 30} ${(top[0][1] + bot) / 2} ${x0} ${top[0][1]} Z`;
	const id = `qc${Math.round(x0)}_${Math.round(top[1][1])}_${c.slice(1)}`;
	const mY = Math.max(...top.map((q) => q[1])) + 30;
	return (
		<g transform={`translate(${dx} ${dy})`} strokeLinejoin="round">
			<defs><clipPath id={id}><path d={d} /></clipPath></defs>
			<path d={d} fill={c} stroke={OL} strokeWidth={8} />
			<g clipPath={`url(#${id})`}>
				{/* the part that hangs over the mattress front is in shade, folds hang straight down */}
				<path d={`M ${x0 - 40} ${mY + 40} Q ${(x0 + x1) / 2} ${mY + 70} ${x1 + 40} ${mY + 20} L ${x1 + 40} ${bot + 40} L ${x0 - 40} ${bot + 40} Z`} fill={c2} opacity={0.45} />
				{Array.from({length: 5}).map((_, i) => {
					const fx = x0 + ((i + 0.7) * (x1 - x0)) / 5.4;
					return <path key={i} d={`M ${fx} ${mY + 60} q ${i % 2 ? 14 : -14} ${(bot - mY) * 0.5} 0 ${bot - mY - 50}`} stroke={c2} strokeWidth={7} fill="none" strokeLinecap="round" />;
				})}
				{/* soft creases over the body */}
				{top.slice(1, -1).map((q, i) => <path key={i} d={`M ${q[0] - 10} ${q[1] + 30} q 20 40 ${i % 2 ? 30 : -20} 90`} stroke={c2} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />)}
				{print === 'hearts' && Array.from({length: 9}).map((_, i) => <path key={i} d={HEART} transform={`translate(${x0 + 60 + ((i * 97) % (x1 - x0 - 80))} ${mY - 40 + ((i * 53) % Math.max(60, bot - mY))}) scale(1.1)`} fill={c3} opacity={0.9} />)}
				{print === 'dots' && Array.from({length: 22}).map((_, i) => <circle key={i} cx={x0 + 30 + ((i * 61) % (x1 - x0 - 40))} cy={mY - 60 + ((i * 37) % Math.max(60, bot - mY + 40))} r={9} fill={c3} opacity={0.85} />)}
				{print === 'diamonds' && Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${x0 - 200 + i * 70} ${mY - 200} l 360 400 M ${x0 - 100 + i * 70} ${mY - 200} l -360 400`} stroke={c3} strokeWidth={5} strokeDasharray="14 12" fill="none" />)}
				{/* light along the top */}
				<path d={smoothPath(top.map((q) => [q[0], q[1] + 18] as V2))} stroke="#fff" strokeWidth={12} fill="none" opacity={0.35} strokeLinecap="round" />
			</g>
			<path d={d} fill="none" stroke={OL} strokeWidth={8} />
			{/* turned-down hem at the chest */}
			{hem && <path d={`${smoothPath(top.slice(0, 5))} ${smoothPath(top.slice(0, 5).reverse().map((q) => [q[0], q[1] + 34] as V2)).replace('M', 'L')} Z`} fill="#fff6fa" stroke={OL} strokeWidth={6} />}
		</g>
	);
};
/* the blanket line over Egor sitting up in the pink bed: chest, lap, knees, foot end */
const QTOP: V2[] = [[-205, 1400], [-120, 1310], [40, 1212], [170, 1196], [290, 1210], [350, 1238], [425, 1222], [495, 1258], [545, 1390]];
const QBOT = 1668;
const lift = (p: V2[], dy: number, a: number, b: number): V2[] => p.filter((q) => q[0] >= a && q[0] <= b).map((q) => [q[0], q[1] - dy] as V2);
/* the pile on Egor: 1 = the pink one, 2 + the blue, 3 + the yellow (k3 = how high the yellow still is, 0 = lying) */
const Pile: React.FC<{n: number; k3?: number; dx?: number}> = ({n, k3 = 0, dx = 0}) => (
	<g transform={`translate(${dx} 0)`}>
		<Quilt top={QTOP} bot={QBOT} c="#f4a6c0" c2="#d884a2" c3="#fff0f6" hem />
		{n >= 2 && <Quilt top={[[-180, 1380], ...lift(QTOP, 14, -120, 500), [520, 1380]]} bot={QBOT - 30} c="#8ac4e8" c2="#5e9cc8" c3="#e8f6ff" print="dots" />}
		{n >= 3 && <Quilt top={[[-150, 1340], ...lift(QTOP, 28, -100, 300), [400, 1260]]} bot={QBOT - 70} c="#f6d46a" c2="#d4a83a" c3="#e0b440" print="diamonds" dy={-130 * k3} />}
	</g>
);
/* ---------- layout ---------- */
/* bedroom: Egor sits up in the pink bed on the left, Mira stands by it */
const BDX = 160, BDW = 760, BDY = SEATB + 40, EBX = 170, MSX = 620, MSY = G + 30;
const EB = (t: number, ex: Partial<FigPos> = {}) => FP_(EG, EBX, G, t, {sit: 1, s: ES * 1.1, ...ex});
const MS = (t: number, x = MSX, ex: Partial<FigPos> = {}) => FP_(MI, x, MSY, t, ex);
const BedRoom: React.FC<{t: number; n?: number; k3?: number; tray?: boolean; termo?: boolean; children?: React.ReactNode; on?: React.ReactNode; front?: React.ReactNode; e?: Partial<FP>; photos?: number; dark?: number}> = ({t, n = 1, k3 = 0, tray = false, termo = false, children, on, front, e = {}, photos = 1, dark = 0}) => (
	<g>
		<MiraRoom t={t} photos={photos} />
		<PinkBed x={BDX} y={BDY} w={BDW} />
		<Side id={EG} x={EBX} y={G} s={ES} t={t} sit={1} sitSide={1} expr="sad" flush={0.7} look={0.6} tilt={-4} reachL={[-110, 1800]} reachR={[110, 1800]} {...e} />
		<Pile n={n} k3={k3} />
		{tray && <g transform="translate(400 1199) scale(0.9)"><SickTray t={t} termo={termo} /></g>}
		{on}
		{children}
		{dark > 0 && <Dark k={dark} />}
		{front}
	</g>
);
/* balcony bench, front view */
const BMX = 455, BEX = 715;
const BenchFront: React.FC<{t: number; m?: Partial<FP> | null; e?: Partial<FP> | null; dark?: number; mTop?: boolean; children?: React.ReactNode; front?: React.ReactNode}> = ({t, m = {}, e = {}, dark = 0, mTop = true, children, front}) => (
	<g>
		<BalconyFront t={t} />
		<ParkBench x={585} seatY={GY + 10} w={620} />
		{children}
		{m && !mTop && <Side id={MI} x={BMX} y={G} t={t} sit={1} sitSide={1} expr="calm" look={0.3} reachL={[-160, 1560]} reachR={[160, 1560]} {...m} />}
		{e && <Side id={EG} x={BEX} y={G} s={ES} t={t} sit={1} sitSide={-1} expr="calm" look={-0.2} reachL={[-160, 1560]} reachR={[160, 1560]} {...e} />}
		{m && mTop && <Side id={MI} x={BMX} y={G} t={t} sit={1} sitSide={1} expr="calm" look={0.3} reachL={[-160, 1560]} reachR={[160, 1560]} {...m} />}
		<LapPlaid x0={300} x1={880} />
		<ParkBenchFront x={585} seatY={GY + 10} w={620} />
		{dark > 0 && <Dark k={dark} />}
		{front}
	</g>
);
const BM = (t: number, ex: Partial<FigPos> = {}) => FP_(MI, BMX, G, t, {sit: 1, ...ex});
/* Egor asleep on her shoulder */
const ESLEEP: Partial<FP> = {expr: 'sleep', mouth: 0, look: -0.3, tilt: -18, lean: -4, y: G + 150};
/* back view on the balcony */
const BackPair: React.FC<{t: number; kiss?: number; head?: number}> = ({t, kiss = 0, head = 0}) => (
	<g>
		<City />
		<AnimeFig who="boy" x={680 - 20 * kiss} y={2380} s={0.36} o={CAST.egor.o} lk={CAST.egor.lk} t={t} expr="calm" back tilt={5 + (-14 - 5) * kiss - 8 * head} armL={[8, 3]} armR={[8, 3]} />
		<AnimeFig who="girl" x={450 + 45 * kiss} y={2330 - 30 * kiss} s={0.33} o={CAST.miraH.o} lk={CAST.miraH.lk} t={t} expr="calm" back tilt={6 + 3 * kiss} armL={[8, 3]} armR={[8, 3]} />
		<Plaid />
		{/* soft folds of the plaid over the shoulders and down the backs */}
		{['M 230 1360 Q 250 1520 225 1700', 'M 380 1330 Q 360 1520 395 1720', 'M 560 1310 Q 590 1500 560 1700', 'M 690 1300 Q 670 1480 700 1700', 'M 850 1330 Q 880 1520 860 1700'].map((d, i) => <path key={i} d={d} stroke="#8e3a3a" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} />)}
		<path d="M 200 1440 Q 450 1400 560 1380 Q 700 1370 900 1420" stroke="#f4e2c8" strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
		{/* the bench back, seen from behind: they sit on it */}
		<g strokeLinejoin="round">
			{[220, 940].map((x) => <rect key={x} x={x - 22} y={1700} width={44} height={420} rx={8} fill="#5e3a26" stroke={OL} strokeWidth={7} />)}
			{[1730, 1820, 1910].map((y) => (
				<g key={y}>
					<rect x={150} y={y} width={860} height={64} rx={14} fill="#8a5a3a" stroke={OL} strokeWidth={7} />
					<path d={`M 170 ${y + 18} L 990 ${y + 18}`} stroke="#a8744e" strokeWidth={6} />
					{[300, 520, 760].map((x) => <path key={x} d={`M ${x} ${y + 30} q 30 -8 60 0`} stroke="#6a4430" strokeWidth={4} fill="none" />)}
				</g>
			))}
		</g>
	</g>
);
/* phone at the ear: the palm by the ear (screen), sd = which side of the head */
const earAt = (id: CastId, x: number, y: number, t: number, sd: number, sit = 0, s0 = 0.25): V2 => faceAt(id, x, y, t, sit, s0, [sd * 78, 40]);
const EPH = (t: number) => <g transform="scale(1.1)"><Phone c="#4a5060" t={t} scr="chat" /></g>;
const BigCap: React.FC<{t: number; at: number; text: string; until?: number; y?: number; c?: string}> = (p) => <Cap y={600} {...p} />;

/* ================= shots ================= */
const SHOTS: Shot[] = [
	/* 0. hook, night balcony: «Он спал. Я была уверена, что он спал.» */
	{
		t0: 0,
		cam: (lt) => [560, 950, kf(lt, [[0, 1.55], [4.6, 1.75]])],
		draw: (t) => <BenchFront t={t} dark={0.25} e={ESLEEP} m={{spk: 'm', expr: 'tender', look: 0.9, tilt: 10, lean: 2}} front={<Zz x={760} y={980} t={t} />} />,
		over: () => <Vig c="#0a0418" k={0.55} />,
	},
	/* 1. Утро. Егор проснулся с температурой. 38,5. */
	{
		t0: L(1) - 0.3,
		cam: (lt) => [330, 1060, kf(lt, [[0, 1.25], [4.4, 1.38]])],
		draw: (t) => {
			const up = ramp(t, L(1), SW(1, 2) + 0.4);
			const look = ramp(t, SW(1, 5) - 0.5, SW(1, 5) - 0.1);
			const eF = EB(t);
			return (
				<BedRoom t={t} photos={0.4} e={{expr: up < 0.5 ? 'sleep' : look > 0.5 ? 'worry' : 'sad', mouth: up < 0.5 ? 0 : undefined, flush: 0.5 + 0.4 * up, look: look > 0.5 ? 0.4 : 0, tilt: up < 0.5 ? -10 : -4,
					reachR: lerp2([110, 1800], reachTo(eF, 1, faceAt(EG, EBX, G, t, 1, ES, [150, 200])), look), elbowR: [460, 1150], holdR: look > 0.3 ? {node: <Termo v="38.5" />, grip: 'pinch', rot: -20} : undefined}} />
			);
		},
		over: (t) => <g><BigCap t={t} at={L(1) - 0.1} until={SW(1, 5) - 0.2} text="УТРО" c="#ffd8a8" /><BigCap t={t} at={SW(1, 5)} until={LE(1) + 0.3} text="38,5°" c="#ff8a8a" /><Drop x={300} y={820} t={t} at={SW(1, 4)} /></g>,
	},
	/* 2. «Не вставай. Я всё сделаю сама.» — he tries to get up, her palm on his shoulder */
	{
		t0: L(2) - 0.3,
		cam: (lt) => [400, 940, kf(lt, [[0, 1.4], [2.6, 1.5]])],
		draw: (t) => {
			const rise = ramp(t, L(2) - 0.3, L(2) + 0.1) * (1 - ramp(t, SW(2, 1) + 0.1, SW(2, 1) + 0.5));
			const push = ramp(t, L(2) - 0.05, SW(2, 1));
			const sh = faceAt(EG, EBX, G, t, 1, ES, [70, 330]);
			const mF = MS(t, 470);
			return (
				<BedRoom t={t} e={{expr: 'worry', look: 0.9, lean: 5 * rise, tilt: 4, reachR: [300, 1650]}}>
					<Side id={MI} x={470} y={MSY} t={t} expr={t > SW(2, 2) ? 'happy' : 'calm'} look={-0.8} tilt={-6} lean={-3 * push}
						reachL={push > 0.02 ? lerp2([-200, 1450], reachTo({...mF, lean: -3 * push}, -1, [sh[0] + 30 + 10 * rise, sh[1] + 10]), push) : undefined}
						{...(t > SW(2, 2) ? {reachR: [110, 1080 + 20 * Math.sin(t * 6)] as V2, elbowR: [330, 1300] as V2} : {})} />
				</BedRoom>
			);
		},
	},
	/* 3. Егор: «Это просто простуда…» */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [200, 920, kf(lt, [[0, 2.0], [1.9, 2.1]])],
		draw: (t) => <BedRoom t={t} e={{spk: 'e', expr: 'sad', flush: 0.8, look: 0.7, tilt: -6, reachR: [330, 900 + 30 * Math.sin(t * 4)], elbowR: [480, 1200]}} />,
		over: (t) => <Drop x={480} y={640} t={t} at={L(3)} />,
	},
	/* 4. Мира: «Это не просто простуда. Это ты.» */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [600, 880, kf(lt, [[0, 1.95], [3, 2.15]])],
		draw: (t) => {
			const you = t > SW(4, 4) - 0.1;
			return (
				<BedRoom t={t} e={{expr: 'confused', look: 0.8}}>
					<Side id={MI} x={MSX} y={MSY} t={t} expr={you ? 'yandere' : 'tender'} look={-0.7} tilt={you ? -8 : 6}
						{...(you ? {reachL: [-760, 980 + 20 * Math.sin(t * 7)] as V2, reachR: [160, 1180] as V2} : {reachL: [-350, 1620 + 20 * Math.sin(t * 3)] as V2, reachR: [110, 1100] as V2, elbowR: [330, 1300] as V2})} />
				</BedRoom>
			);
		},
		over: (t) => <Vig c="#2a0c1c" k={t > SW(4, 4) ? 0.5 : 0.25} />,
	},
	/* 5a. Чай. Мёд. Лимон. — she carries the tray in and sets it on the bed */
	{
		t0: L(5) - 0.3,
		cam: (lt) => [420, 960, kf(lt, [[0, 1.3], [1.8, 1.36]])],
		draw: (t) => {
			const a = L(5) - 0.3, b = SW(5, 1) + 0.1;
			const mx = 790 - 230 * ramp(t, a, b);
			const down = ramp(t, SW(5, 2) - 0.2, SW(5, 2) + 0.3);
			const placed = t > SW(5, 2) + 0.45;
			const mF = MS(t, mx);
			const TRAY = <g transform="scale(0.9)"><SickTray t={t} termo /></g>;
			const tray: V2 = [mx - 160, 1160 + 39 * down];
			return (
				<BedRoom t={t} e={{expr: 'stunned', look: 1, flush: 0.7}} tray={placed} termo>
					<Side id={MI} x={mx} y={MSY} t={t} expr="happy" look={-1} tilt={4} walk={stepPh(t, a, b, 1.8)}
						{...(placed ? {reachL: [-200, 1450] as V2, reachR: [200, 1450] as V2} : {
							reachL: reachTo(mF, -1, [tray[0] - 100, tray[1] - 16]), reachR: reachTo(mF, 1, [tray[0] + 100, tray[1] - 16]),
							holdR: {node: span(() => TRAY), grip: 'palm', w: 40}, holdL: {grip: 'palm', w: 40}})} />
				</BedRoom>
			);
		},
		over: (t) => <g>{['ЧАЙ', 'МЁД', 'ЛИМОН'].map((w, i) => <Cap key={w} t={t} at={SW(5, i)} until={SW(5, 3) - 0.1} text={w} y={600 + i * 100} c={['#ffd8a8', '#ffd27a', '#fff2a8'][i]} />)}</g>,
	},
	/* 5b. Три одеяла. И градусник каждые пять минут. — she lays the third blanket on him, tucks it, the thermometer under his arm */
	{
		t0: SW(5, 3) - 0.12,
		cam: (lt) => [330, 980, kf(lt, [[0, 1.4], [2.6, 1.5]])],
		draw: (t) => {
			const mx = 500;
			const mF = MS(t, mx);
			const k3 = 1 - ramp(t, SW(5, 3), SW(5, 4) + 0.25);
			const laid = t > SW(5, 4) + 0.4;
			const tk = SW(5, 5) + 0.1; // takes the thermometer from the tray
			const pat = laid && t < tk - 0.35;
			const grab = ramp(t, tk - 0.35, tk);
			const has = t > tk + 0.12;
			const ins = ramp(t, tk + 0.15, SW(5, 6) + 0.15);
			const mouth = faceAt(EG, EBX, G, t, 1, ES, [14, 38]);
			const TT: V2 = [400 - 128 * 0.9, 1199 - 30 * 0.9];
			const edge = (x: number): V2 => [x, 1180 - 130 * k3];
			return (
				<BedRoom t={t} n={3} k3={k3} e={{expr: ins > 0.5 ? 'worry' : 'stunned', mouth: ins > 0.8 ? 0.25 : undefined, flush: 0.9, look: 0.6}}
					tray termo={!has}>
					<Side id={MI} x={mx} y={MSY} t={t} expr="happy" look={-0.9} tilt={-4} lean={-2}
						{...(!laid ? {reachL: reachTo(mF, -1, edge(290)), reachR: reachTo(mF, 1, edge(385)), holdL: {grip: 'palm', w: 22}, holdR: {grip: 'palm', w: 22}} as Partial<FP>
							: pat ? {reachL: reachTo(mF, -1, [220 + 40 * Math.sin(t * 9), 1176 + 8 * Math.abs(Math.sin(t * 9))]), reachR: [180, 1300] as V2}
							: !has ? {reachL: lerp2(reachTo(mF, -1, [220, 1176]), reachTo(mF, -1, TT), grab), reachR: [180, 1300] as V2}
							: {reachL: reachTo(mF, -1, lerp2(TT, [mouth[0] + 110, mouth[1] - 20], ins)), reachR: [180, 1300] as V2, holdL: {node: <Termo />, grip: 'pinch', rot: -80 - 20 * ins}})} />
				</BedRoom>
			);
		},
		over: (t) => <g><Cap t={t} at={SW(5, 3)} until={SW(5, 5)} text="ТРИ ОДЕЯЛА" y={600} c="#a8d4ff" /><Cap t={t} at={SW(5, 7)} text="КАЖДЫЕ 5 МИНУТ" y={600} c="#ffd27a" /></g>,
	},
	/* 6. Егор: «Тридцать восемь и… шесть.» */
	{
		t0: L(6) - 0.15,
		cam: (lt) => [230, 930, kf(lt, [[0, 1.95], [2.4, 2.05]])],
		draw: (t) => {
			const eF = EB(t);
			return <BedRoom t={t} n={3} tray e={{spk: 'e', expr: t > SW(6, 3) - 0.1 ? 'shock' : 'worry', flush: 1, look: 0.5, tilt: -6, reachR: reachTo(eF, 1, faceAt(EG, EBX, G, t, 1, ES, [150, 190])), elbowR: [470, 1150], holdR: {node: <Termo v="38.6" />, grip: 'pinch', rot: -20}}} />;
		},
		over: (t) => <g><Cap t={t} at={SW(6, 3)} text="38,6°" y={600} c="#ff6a6a" /><Drop x={130} y={700} t={t} at={L(6)} /></g>,
	},
	/* 7. Мира: «Ты опять вставал!» */
	{
		t0: L(7) - 0.12,
		cam: (lt) => [560, 880, kf(lt, [[0, 2.0], [1.4, 2.1]])],
		draw: (t) => (
			<BedRoom t={t} n={3} tray e={{expr: 'caught', look: 0.8}}>
				<Side id={MI} x={MSX} y={MSY} t={t} expr="angry" look={-0.8} tilt={-6} reachL={[-700, 760 + 50 * Math.sin(t * 14)]} reachR={[150, 1150]} elbowR={[420, 1250]} />
			</BedRoom>
		),
		over: (t) => <Anger x={760} y={640} t={t} at={L(7)} s={0.8} />,
	},
	/* 8a. Она кормила его с ложки. */
	{
		t0: L(8) - 0.25,
		cam: (lt) => [330, 935, kf(lt, [[0, 1.6], [1.8, 1.7]])],
		draw: (t) => {
			const mx = 450;
			const mF = MS(t, mx);
			const mouth = faceAt(EG, EBX, G, t, 1, ES, [14, 38]);
			const k = ramp(t, SW(8, 1) - 0.2, SW(8, 3)) * (1 - ramp(t, SW(8, 4) + 0.3, SW(8, 5)));
			const bowl: V2 = [mx + 40, 1150];
			const sp = lerp2([bowl[0] - 50, bowl[1] - 30], [mouth[0] + 80, mouth[1] + 52], k);
			return (
				<BedRoom t={t} n={3} e={{expr: k > 0.4 ? 'calm' : 'shy', mouth: k > 0.4 ? 0.55 + 0.15 * Math.sin(t * 8) : undefined, flush: 0.9, look: 0.7, tilt: 6}}
					tray>
					<Side id={MI} x={mx} y={MSY} t={t} expr="tender" look={-0.9} tilt={-6}
						reachR={reachTo(mF, 1, bowl)} holdR={{node: <Bowl />, grip: 'cup', w: 44}}
						reachL={reachTo(mF, -1, sp)} holdL={{node: <Spoon full={1 - ramp(t, SW(8, 3), SW(8, 4))} />, grip: 'pinch', rot: -60}} />
				</BedRoom>
			);
		},
	},
	/* 8b. И записывала в тетрадь каждый его чих. */
	{
		t0: SW(8, 5) - 0.1,
		cam: (lt) => [380, 920, kf(lt, [[0, 1.55], [2, 1.65]])],
		draw: (t) => {
			const mF = MS(t, 580);
			const ach = SW(8, 9) - 0.2;
			const sneeze = t > ach - 0.35 && t < ach + 0.4;
			const NB: V2 = [580 - 40, 1150];
			return (
				<BedRoom t={t} n={3} tray e={{expr: sneeze ? (t < ach ? 'worry' : 'scream') : 'worry', flush: 0.9, look: t > ach + 0.4 ? 1 : 0.2, tilt: sneeze ? (t < ach ? 8 : -10) : 0, lean: sneeze && t > ach ? 4 : 0, reachL: [-200, 1600], reachR: [200, 1600]}}>
					<Side id={MI} x={580} y={MSY} t={t} expr="happy" look={t > ach && t < ach + 0.8 ? -0.9 : 0.4} tilt={6}
						reachL={reachTo(mF, -1, [NB[0] - 80, NB[1]])} elbowL={[-420, 1250]} holdL={{node: <g transform="translate(150 0) rotate(8)"><Notebook open={1} /></g>, grip: 'palm', w: 10}}
						reachR={reachTo(mF, 1, [NB[0] + 60 + 30 * Math.sin(t * 9), NB[1] - 70 + 10 * Math.sin(t * 13)])} holdR={{node: <g transform="rotate(250)"><SnapPencil /></g>, grip: 'pinch', rot: 0}} />
				</BedRoom>
			);
		},
		over: (t) => <g>{t > SW(8, 9) - 0.2 && t < SW(8, 9) + 0.8 && <Bang x={300} y={760} t={t} at={SW(8, 9) - 0.2} text="АПЧХИ" c="#c9d8ff" />}</g>,
	},
	/* 9. Егор: «Ты… записываешь мои чихи?» */
	{
		t0: L(9) - 0.12,
		cam: (lt) => [210, 930, kf(lt, [[0, 2.0], [2, 2.1]])],
		draw: (t) => <BedRoom t={t} n={3} tray e={{spk: 'e', expr: 'confused', flush: 0.8, look: 0.9, tilt: -8, reachR: [330, 900], elbowR: [480, 1200]}} />,
	},
	/* 10. Мира прижимает тетрадь: «Для врача. И для себя.» */
	{
		t0: L(10) - 0.12,
		cam: (lt) => [600, 880, kf(lt, [[0, 1.95], [2.1, 2.1]])],
		draw: (t) => {
			const me = t > SW(10, 2) - 0.1;
			return (
				<BedRoom t={t} n={3} tray e={{expr: 'confused', look: 0.8}}>
					<Side id={MI} x={MSX} y={MSY} t={t} expr={me ? 'inlove' : 'calm'} flush={me ? 0.6 : 0} look={me ? 0 : -0.6} tilt={me ? 10 : 0}
						reachL={[-120, 1000]} elbowL={[-420, 1250]} reachR={[120, 1000]} elbowR={[420, 1250]} holdR={{node: span(() => <g transform="scale(1.1)"><Notebook /></g>), grip: 'palm', w: 92}} holdL={{grip: 'palm', w: 92}} />
				</BedRoom>
			);
		},
		over: (t) => <Hearts x={620} y={760} t={t} at={SW(10, 2)} n={4} />,
	},
	/* 11. Днём позвонила Катя. Трубку взяла Мира. — the phone buzzes on the bed, Egor asleep */
	{
		t0: L(11) - 0.3,
		cam: (lt) => [430, 945, kf(lt, [[0, 1.35], [2.9, 1.45]])],
		draw: (t) => {
			const mF = MS(t, 600);
			const ph: V2 = [405, 1180];
			const grab = ramp(t, SW(11, 3) - 0.2, SW(11, 3) + 0.15);
			const lift = ramp(t, SW(11, 4), SW(11, 5) + 0.2);
			const ear = earAt(MI, 600, MSY, t, 1);
			const hold = t > SW(11, 3) + 0.3;
			const buzz = !hold && t > L(11) + 0.3 ? Math.sin(t * 70) * 4 : 0;
			return (
				<BedRoom t={t} n={3} dark={0.12} e={{expr: 'sleep', mouth: 0, look: 0, tilt: -12, flush: 0.7}} front={<Zz x={260} y={930} t={t} />}
					on={!hold ? <g transform={`translate(${ph[0] + buzz} ${ph[1]}) rotate(-90) scale(1.1)`}><Phone c="#4a5060" t={t} scr="chat" /></g> : null}>
					<Side id={MI} x={600} y={MSY} t={t} expr={hold ? 'sideeye' : 'alert'} look={hold ? -0.5 : -0.9} tilt={-4}
						reachR={[200, 1450]}
						reachL={hold ? reachTo(mF, -1, lerp2(ph, ear, lift)) : grab > 0 ? lerp2([-200, 1450], reachTo(mF, -1, ph), grab) : undefined}
						elbowL={lift > 0.6 ? [-420, 900] as V2 : undefined}
						holdL={hold ? {node: EPH(t), grip: 'palm', w: 40, rot: -90 + 110 * lift} : undefined} />
				</BedRoom>
			);
		},
		over: (t) => <g><BigCap t={t} at={L(11) - 0.2} until={SW(11, 3)} text="ДЕНЬ" c="#ffd8a8" />{t > L(11) + 0.3 && t < SW(11, 3) && <Bang x={560} y={980} t={t} at={L(11) + 0.3} text="ВЖЖ" c="#c9d8ff" />}</g>,
	},
	/* 12. Катя: «Егор? Тебе принести лекарства?» */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [540, 960, kf(lt, [[0, 1.75], [2.6, 1.85]])],
		draw: (t) => {
			const kF = FP_('katya', 540, G, t);
			return (
				<g>
					<LivingRoom />
					<Side id="katya" x={540} y={G} t={t} expr="worry" look={0.2} tilt={-6}
						reachR={reachTo(kF, 1, earAt('katya', 540, G, t, 1))} elbowR={[420, 900]} holdR={{node: <g transform="scale(1.1)"><Phone c="#f2c94c" t={t} scr="chat" /></g>, grip: 'palm', w: 40, rot: 20}}
						reachL={[-360 + 30 * Math.sin(t * 2.4), 1330 + 30 * Math.sin(t * 3.1)]} />
				</g>
			);
		},
		over: (t) => <Plate t={t} at={L(12) - 0.1} name="КАТЯ" sub="одногруппница" x={60} y={1260} c="#e8a070" />,
	},
	/* 13. Мира: «Не надо. У него есть я.» */
	{
		t0: L(13) - 0.12,
		cam: (lt) => [610, 880, kf(lt, [[0, 1.95], [1.9, 2.15]])],
		draw: (t) => {
			const mF = MS(t, 640);
			const end = ramp(t, LE(13) + 0.05, LE(13) + 0.45);
			return (
				<BedRoom t={t} n={3} dark={0.18} e={{expr: 'sleep', mouth: 0, tilt: -12, flush: 0.7}}>
					<Side id={MI} x={640} y={MSY} t={t} expr="yandere" look={-0.6} tilt={-8} reachR={[200, 1450]}
						reachL={lerp2(reachTo(mF, -1, earAt(MI, 640, MSY, t, 1)), [-250, 1100], end)} elbowL={end < 0.5 ? [-420, 900] as V2 : undefined} holdL={{node: EPH(t), grip: 'palm', w: 40, rot: 20 * (1 - end)}} />
				</BedRoom>
			);
		},
		over: () => <Vig c="#1a0410" k={0.55} />,
	},
	/* 14. А телефон, на всякий случай, убрала в морозилку. Right hand: open, take the phone from the left, put it in, close. */
	{
		t0: L(14) - 0.3,
		cam: (lt) => [800, 960, kf(lt, [[0, 1.25], [3.2, 1.35]])],
		draw: (t) => {
			const mx = 730;
			const t0 = L(14) - 0.3, tO = t0 + 0.35, tx0 = tO + 0.6, tx1 = tx0 + 0.4, tp1 = tx1 + 0.5, tb1 = tp1 + 0.4, tC = tb1 + 0.45;
			const lean = 3 * ramp(t, t0 - 0.1, tO) * (1 - ramp(t, tC, tC + 0.4)); // she leans to the fridge to reach up
			const mF = MS(t, mx, {lean});
			const OPEN = 0.36;
			const openAt = (tt: number) => OPEN * ramp(tt, tO, tO + 0.55) * (1 - ramp(tt, tb1, tC));
			const open = openAt(t);
			const LAG = 0.15; // poses are eased ~0.15 s behind: the door and the phone follow the hand, not the target
			const H = (k: number) => reachTo(mF, 1, [fzHandle(k)[0] + 14, fzHandle(k)[1]]);
			const M: V2 = [mx + 70, 1120];
			const IN: V2 = [FZ.x + 42, FZ.y + 300];
			const RR: V2 = [200, 1450], RL: V2 = [-200, 1450];
			const rR: V2 = t < tO ? lerp2(RR, H(0), ramp(t, t0, tO)) : t < tx0 ? H(open) : t < tx1 ? lerp2(H(OPEN), reachTo(mF, 1, M), ramp(t, tx0, tx1)) : t < tp1 ? reachTo(mF, 1, lerp2(M, IN, ramp(t, tx1 + 0.05, tp1))) : t < tb1 ? lerp2(reachTo(mF, 1, IN), H(OPEN), ramp(t, tp1 + 0.05, tb1)) : t < tC ? H(open) : lerp2(H(0), RR, ramp(t, tC, tC + 0.35));
			const lHold: V2 = reachTo(mF, -1, [mx - 140, 1240]);
			const rL: V2 = t < tx0 ? lHold : t < tx1 ? lerp2(lHold, reachTo(mF, -1, [M[0] - 30, M[1] + 10]), ramp(t, tx0, tx1)) : lerp2(reachTo(mF, -1, [M[0] - 30, M[1] + 10]), RL, ramp(t, tx1, tx1 + 0.35));
			const inR = t >= tx1 + LAG && t < tp1 + LAG, placed = t >= tp1 + LAG;
			return (
				<g>
					<Kitchen2 t={t} plan={false} />
					<Freezer k={openAt(t - LAG)} phone={placed} t={t} />
					<Side id={MI} x={mx} y={MSY} t={t} expr={placed ? 'smug' : 'happy'} look={0.9} tilt={4} lean={lean}
						reachR={rR} holdR={inR ? {node: EPH(t), grip: 'palm', w: 40} : undefined}
						reachL={rL} holdL={t < tx1 + LAG ? {node: EPH(t), grip: 'palm', w: 40} : undefined} />
				</g>
			);
		},
	},
	/* 15. Егор в дверях кухни, в одеяле: «Мой телефон… в морозилке?» */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [380, 870, kf(lt, [[0, 1.9], [2, 2.0]])],
		draw: (t) => (
			<g>
				<Kitchen2 t={t} plan={false} />
				<Side id={EG} x={380} y={G} s={ES} t={t} spk="e" expr="confused" flush={0.8} look={1} tilt={-8} reachL={[-330 + 20 * Math.sin(t * 2), 1400]} {...(t > SW(15, 2) - 0.1 ? {reachR: [650, 700 + 20 * Math.sin(t * 6)] as V2} : {reachR: [120, 1050] as V2, elbowR: [420, 1250] as V2})} />
			</g>
		),
		over: (t) => <Bang x={720} y={640} t={t} at={SW(15, 3)} text="?" c="#a8d4ff" />,
	},
	/* 16. Мира гладит дверцу: «Ему тоже надо остыть.» */
	{
		t0: L(16) - 0.12,
		cam: (lt) => [820, 890, kf(lt, [[0, 1.85], [1.8, 2.0]])],
		draw: (t) => {
			const mF = MS(t, 800);
			return (
				<g>
					<Kitchen2 t={t} plan={false} />
					<Side id={MI} x={800} y={MSY} t={t} expr="smug" look={-0.4} tilt={-8} reachR={reachTo(mF, 1, [FZ.x + 70 + 24 * Math.sin(t * 5), FZ.y + 300])} reachL={[-200, 1450]} holdR={{grip: 'palm', w: 4}} />
				</g>
			);
		},
		over: (t) => <Vig c="#1a2a40" k={0.4} />,
	},
	/* 17. Вечером они сидели на балконе. Под одним пледом. Внизу светился город. */
	{
		t0: L(17) - 0.4,
		noFlash: true,
		cam: (lt) => [560, 1150, kf(lt, [[0, 1.0], [5.4, 1.12]])],
		draw: (t) => <BackPair t={t} />,
		over: (t) => <g><BigCap t={t} at={L(17) - 0.2} until={SW(17, 5)} text="ВЕЧЕР" c="#c9b6ea" />{black(kf(t, [[L(17) - 0.4, 0.6], [L(17) + 0.2, 0]]))}</g>,
	},
	/* 18. Егор: «Спасибо. Со мной так никто не возился.» */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [600, 970, kf(lt, [[0, 1.5], [2.8, 1.6]])],
		draw: (t) => <BenchFront t={t} m={{expr: 'dreamy', look: 0.9, tilt: 6}} e={{spk: 'e', expr: t > SW(18, 1) ? 'tender' : 'shy', flush: 0.4, look: -0.8, tilt: -6}} />,
		over: () => <Vig c="#0a0418" k={0.45} />,
	},
	/* 19. Мира: «И не будет. Только я.» — she takes his arm */
	{
		t0: L(19) - 0.12,
		cam: (lt) => [560, 925, kf(lt, [[0, 1.75], [2, 1.9]])],
		draw: (t) => {
			const k = ramp(t, L(19) - 0.1, SW(19, 2));
			return <BenchFront t={t} m={{spk: 'm', expr: t > SW(19, 3) - 0.1 ? 'yandere' : 'tender', flush: 0.3, look: 0.9, tilt: 8 + 6 * k, lean: 2 * k}} e={{expr: 'shy', look: -0.6, tilt: -4}} />;
		},
		over: (t) => <g><Hearts x={170} y={820} t={t} at={SW(19, 3)} n={4} /><Vig c="#1a0410" k={0.5} /></g>,
	},
	/* 20. Егор уснул у неё на плече. */
	{
		t0: L(20) - 0.3,
		cam: (lt) => [585, 985, kf(lt, [[0, 1.4], [2.4, 1.5]])],
		draw: (t) => {
			const d = ramp(t, L(20) - 0.2, SW(20, 3));
			return <BenchFront t={t} m={{expr: d > 0.6 ? 'stunned' : 'calm', flush: 0.5 * d, look: 0.4 + 0.5 * d, tilt: 6}}
				e={{expr: d > 0.3 ? 'sleep' : 'drowsy', mouth: d > 0.3 ? 0 : undefined, look: -0.3, tilt: -18 * d, lean: -4 * d, y: G + 150 * d}} front={d > 0.8 ? <Zz x={780} y={990} t={t} /> : null} />;
		},
		over: () => <Vig c="#0a0418" k={0.45} />,
	},
	/* 21. Мира долго смотрела на него. Потом наклонилась… */
	{
		t0: L(21) - 0.4,
		cam: (lt) => [600, 925, kf(lt, [[0, 1.7], [4.6, 2.1]])],
		draw: (t) => {
			const lean = ramp(t, SW(21, 5) - 0.2, SW(21, 6) + 0.4);
			return <BenchFront t={t} e={ESLEEP} m={{expr: lean > 0.3 ? 'inlove' : 'tender', flush: 0.3 + 0.4 * lean, look: 0.9, tilt: 6 + 10 * lean, lean: 4 * lean}} />;
		},
		over: () => <Vig c="#0a0418" k={0.5} />,
	},
	/* 22. И поцеловала. В щёку. */
	{
		t0: L(22) - 0.25,
		cam: (lt) => [640, 905, kf(lt, [[0, 2.3], [2.6, 2.45]])],
		draw: (t) => {
			const k = ramp(t, SW(22, 1) - 0.1, SW(22, 1) + 0.4) * (1 - ramp(t, SW(22, 3) + 0.4, LE(22) + 0.4));
			return <BenchFront t={t} e={{...ESLEEP, lean: -2.5, tilt: -12, flush: 0.5 * k}} m={{expr: k > 0.5 ? 'kiss' : 'inlove', flush: 0.8, look: 1, tilt: 16 - 18 * k, lean: 4 + 4 * k}} />;
		},
		over: (t) => <g><Hearts x={900} y={760} t={t} at={SW(22, 1) + 0.2} n={5} /><Vig c="#2a0c1c" k={0.45} /></g>,
	},
	/* 23. Мира шёпотом: «Спишь?.. Значит, можно ещё.» */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [560, 905, kf(lt, [[0, 2.3], [2.3, 2.45]])],
		draw: (t) => <BenchFront t={t} e={ESLEEP} m={{spk: 'm', expr: t > SW(23, 1) ? 'smug' : 'blush', flush: 0.9, look: 0.9, tilt: 4, lean: 0}} />,
		over: () => <Vig c="#2a0c1c" k={0.5} />,
	},
	/* 24. И в губы. — the back view */
	{
		t0: L(24) - 0.35,
		cam: (lt) => [590, 1000, kf(lt, [[0, 1.15], [1.6, 1.25]])],
		draw: (t) => <BackPair t={t} kiss={ramp(t, L(24) - 0.3, SW(24, 2))} />,
		over: (t) => <g>{t > SW(24, 2) && [[600, 900, 1.2], [660, 840, 0.9], [540, 850, 0.8]].map(([x, y, k], i) => <path key={i} d={HEART} transform={`translate(${x} ${y - 30 * ramp(t, SW(24, 2), LE(24) + 0.5)}) scale(${k * 1.4 * ramp(t, SW(24, 2), SW(24, 2) + 0.3)})`} fill="#f26a8a" stroke={OL} strokeWidth={4} />)}</g>,
	},
	/* 25. Мира, красная: «Это просто… лечение.» */
	{
		t0: L(25) - 0.15,
		cam: (lt) => [470, 910, kf(lt, [[0, 2.2], [1.9, 2.35]])],
		draw: (t) => <BenchFront t={t} e={ESLEEP} m={{spk: 'm', expr: 'blush', flush: 1, look: 0.2, tilt: -6, ...CHEEKS2}} />,
		over: (t) => <g><Vig c="#2a0c1c" k={0.45} /><Drop x={560} y={620} t={t} at={L(25)} /></g>,
	},
	/* 26. Она ушла ставить чайник. Красная до ушей. — she walks to the kettle, presses its switch, then hides her face */
{
	t0: L(26) - 0.3,
	cam: (lt) => [470, 925, kf(lt, [[0, 1.5], [3.4, 1.62]])],
	draw: (t) => {
		const a = L(26) - 0.3, b = SW(26, 2) - 0.1;
		const mx = 860 - 330 * ramp(t, a, b);
		const mF = MS(t, mx);
		const kx: V2 = [330, COUNTER_Y - 4];
		const sw: V2 = [kx[0] + 74, kx[1] - 28];
		const press = ramp(t, b - 0.05, b + 0.3) * (1 - ramp(t, SW(26, 3) + 0.15, SW(26, 4) - 0.15));
		const on = t > b + 0.42;
		const cheeks = t > SW(26, 4) - 0.1;
		return (
			<g>
				<Kitchen2 t={t} plan={false} pan={false}><g transform={`translate(${kx[0]} ${kx[1]})`}><Kettle on={on ? 1 : 0} t={t} steam={ramp(t, SW(26, 4), LE(26))} /></g></Kitchen2>
				<Dark k={0.35} />
				<Side id={MI} x={mx} y={MSY} t={t} expr={cheeks ? 'blush' : 'shy'} flush={1} look={cheeks ? 0 : -0.8} tilt={cheeks ? 8 : -4} walk={stepPh(t, a, b, 1.8)}
					{...(cheeks ? CHEEKS2 : {reachL: press > 0 ? lerp2([-220, 1450], reachTo(mF, -1, [sw[0], sw[1] + 6 * ramp(t, b + 0.25, b + 0.4)]), press) : [-220, 1450] as V2, reachR: [200, 1450] as V2})} />
			</g>
		);
	},
	over: (t) => <g>{t > SW(26, 4) && [0, 1, 2].map((i) => {
		const ph = (t * 0.9 + i / 3) % 1;
		return <path key={i} d={`M ${560 + (i - 1) * 60} ${720 - ph * 120} q 16 -18 0 -36 q -16 -18 0 -36`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={(1 - ph) * 0.8} />;
	})}</g>,
},
/* 27. А Егор открыл глаза. Он не спал. Ни секунды. */
	{
		t0: L(27) - 0.3,
		cam: (lt) => [700, 905, kf(lt, [[0, 1.7], [4.2, 2.05]])],
		draw: (t) => {
			const open = t > SW(27, 2);
			const touch = ramp(t, SW(27, 4), SW(27, 6));
			const eF = FP_(EG, BEX, G, t, {sit: 1, s: ES * 1.1});
			return <BenchFront t={t} m={null} e={{expr: open ? (touch > 0.5 ? 'tender' : 'calm') : 'sleep', mouth: open ? undefined : 0, flush: 0.6 * touch, look: -0.4, tilt: -6,
				reachR: touch > 0 ? lerp2([160, 1560], reachTo(eF, 1, faceAt(EG, BEX, G, t, 1, ES, [10, 120])), touch) : undefined, elbowR: touch > 0.5 ? [420, 1000] as V2 : undefined}} />;
		},
		over: (t) => <Vig c="#0a0418" k={0.5} />,
	},
	/* 28. Егор, с улыбкой: «Лечение, значит…» */
	{
		t0: L(28) - 0.12,
		cam: (lt) => [720, 900, kf(lt, [[0, 2.2], [1.3, 2.35]])],
		draw: (t) => <BenchFront t={t} m={null} e={{spk: 'e', expr: 'smug', flush: 0.5, look: -0.2, tilt: 8, ...SCRATCH_R}} />,
		over: (t) => <g><Vig c="#0a0418" k={0.5} />{black(kf(t, [[LE(28) + 0.2, 0], [LE(28) + 0.9, 1]]))}</g>,
	},
	/* 29a. Утром Мира проснулась от запаха блинов. */
	{
		t0: L(29) - 0.3,
		noFlash: true,
		cam: (lt) => [560, 1000, kf(lt, [[0, 1.3], [2.8, 1.4]])],
		draw: (t) => {
			const up = ramp(t, SW(29, 2), SW(29, 3) + 0.2);
			return (
				<g>
					<MiraRoom t={t} photos={1} />
					<PinkBed x={540} y={BDY} w={760} />
					<Side id={MI} x={550} y={G} t={t} sit={1} sitSide={1} expr={up < 0.5 ? 'sleep' : 'meh'} mouth={up < 0.5 ? 0 : undefined} look={0} tilt={up < 0.5 ? 10 : -6 + 4 * Math.sin(t * 3)} reachL={[-110, 1800]} reachR={[110, 1800]} />
					<Pile n={1} dx={380} />
				</g>
			);
		},
		over: (t) => <g><BigCap t={t} at={L(29) - 0.1} until={SW(29, 3)} text="УТРО" c="#ffd8a8" />{black(kf(t, [[L(29) - 0.3, 1], [L(29) + 0.2, 0]]))}
			{t > SW(29, 3) && [0, 1, 2].map((i) => {
				const ph = (t * 0.6 + i / 3) % 1;
				return <path key={i} d={`M ${820 - ph * 200} ${900 + i * 40} q 30 -20 60 0 q 30 20 60 0`} stroke="#ffe2a8" strokeWidth={8} fill="none" strokeLinecap="round" opacity={(1 - Math.abs(ph - 0.5) * 2) * 0.8} />;
			})}</g>,
	},
	/* 29b. Егор стоял у плиты. Здоровый. */
	{
		t0: SW(29, 6) - 0.15,
		cam: (lt) => [600, 920, kf(lt, [[0, 1.4], [2.8, 1.5]])],
		draw: (t) => {
			const eF = EF(t, 800);
			const T0 = SW(29, 10) - 0.25;
			const toss = kf(t, [[T0, 0], [T0 + 0.15, 1, 'out'], [T0 + 0.45, 0.6], [T0 + 0.8, 0, 'io']]);
			const fl = (t - T0 - 0.15 - 0.12) / 0.6; // the pancake leaves the pan when the hand jerks up (the drawn hand is ~0.12 s behind)
			const flip = fl >= 0 && fl <= 1 ? fl : -1;
			const shake = t > T0 + 1 ? Math.sin(t * 7) * 10 : 0;
			const panAt: V2 = [745 + shake, COUNTER_Y - 39 - 70 * toss];
			return (
				<g>
					<Kitchen2 t={t} plan={false} pan={false}><g transform={`translate(230 ${COUNTER_Y - 4})`}><PancakeStack n={5} /></g></Kitchen2>
					<Side id={EG} x={800} y={G} s={ES} t={t} expr={t > T0 ? 'happy' : 'calm'} look={-0.7} tilt={-4 + 3 * Math.sin(t * 2)}
						reachL={reachTo(eF, -1, panAt)} holdL={{node: <g transform="rotate(-90)"><Pan t={t} flip={flip} /></g>, grip: 'fist', rot: 90 - 8 * toss}} reachR={[160, 1150]} elbowR={[420, 1250]} />
				</g>
			);
		},
		over: (t) => <Cap t={t} at={SW(29, 10)} text="ЗДОРОВЫЙ" y={600} c="#a8e0b8" />,
	},
	/* 30. Мира в дверях, сонная: «Ты… выздоровел?» */
	{
		t0: L(30) - 0.15,
		cam: (lt) => [300, 885, kf(lt, [[0, 1.95], [1.4, 2.05]])],
		draw: (t) => {
			const mF = MS(t, 280);
			return (
				<g>
					<Kitchen2 t={t} plan={false} />
					<Side id={MI} x={280} y={MSY} t={t} expr="confused" look={0.8} tilt={8} reachR={[200, 1450]} reachL={reachTo(mF, -1, faceAt(MI, 280, MSY, t, 0, 0.25, [-36, 0]))} elbowL={[-420, 950]} />
				</g>
			);
		},
	},
	/* 31. Егор: «Не совсем. Кажется, опять температура.» */
	{
		t0: L(31) - 0.12,
		cam: (lt) => [700, 865, kf(lt, [[0, 1.9], [3, 2.05]])],
		draw: (t) => {
			const eF = EF(t, 720);
			const fh = t > SW(31, 2) - 0.2;
			return (
				<g>
					<Kitchen2 t={t} plan={false} pan={false}><g transform={`translate(200 ${COUNTER_Y - 4})`}><PancakeStack n={6} /></g></Kitchen2>
					<Side id={EG} x={720} y={G} s={ES} t={t} spk="e" expr={fh ? 'smug' : 'calm'} look={-0.8} tilt={fh ? 8 : -4}
						{...(fh ? {reachR: reachTo(eF, 1, faceAt(EG, 720, G, t, 0, ES, [30, -70])), elbowR: [470, 900] as V2, holdR: {grip: 'palm', w: 10, rot: -100}} : {reachR: [330, 1150 + 30 * Math.sin(t * 5)] as V2})} reachL={[-330, 1450]} />
				</g>
			);
		},
	},
	/* 32. Он наклонился. И подставил щёку. */
	{
		t0: L(32) - 0.15,
		cam: (lt) => [480, 915, kf(lt, [[0, 1.55], [2.8, 1.7]])],
		draw: (t) => {
			const lean = ramp(t, SW(32, 0), SW(32, 1) + 0.6);
			const tap = t > SW(32, 3) - 0.2;
			const ex = 700;
			const eF = EF(t, ex, G, {lean: -5 * lean});
			const LEANK = lean;
			return (
				<g>
					<Kitchen2 t={t} plan={false} />
					<Side id={MI} x={330} y={MSY} t={t} expr={tap ? 'stunned' : 'confused'} flush={tap ? 0.7 : 0.2} look={0.8} tilt={4} reachL={[-330, 1450]} reachR={[110, 1120]} elbowR={[330, 1300]} />
					<Side id={EG} x={ex} y={G} s={ES} t={t} expr="smug" look={-1} tilt={-18 * lean} lean={-5 * lean}
						reachL={tap ? reachTo(eF, -1, rotAbout(faceAt(EG, ex, G, t, 0, ES, [-60, 60]), -5 * LEANK, [ex, G])) : [-330, 1450]} elbowL={tap ? [-470, 1000] as V2 : undefined} reachR={[330, 1450]} />
				</g>
			);
		},
	},
	/* 33. Егор: «Лечи.» */
	{
		t0: L(33) - 0.15,
		cam: (lt) => [600, 830, kf(lt, [[0, 2.2], [1.2, 2.35]])],
		draw: (t) => {
			const eF = EF(t, 600, G, {lean: -5});
			const LEANK = 1;
			return (
				<g>
					<Kitchen2 t={t} plan={false} />
					<Side id={EG} x={600} y={G} s={ES} t={t} spk="e" expr="smug" look={-1} tilt={-18} lean={-5} reachL={reachTo(eF, -1, rotAbout(faceAt(EG, 600, G, t, 0, ES, [-60, 60]), -5 * LEANK, [600, G]))} elbowL={[-470, 1000]} reachR={[330, 1450]} />
				</g>
			);
		},
		over: (t) => <Hearts x={930} y={900} t={t} at={L(33)} n={4} />,
	},
	/* 34. Мира: «…Ты всё слышал?!» */
	{
		t0: L(34) - 0.12,
		cam: (lt) => [330, 870, kf(lt, [[0, 2.0], [0.3, 2.3, 'out']])],
		draw: (t) => (
			<g>
				<Kitchen2 t={t} plan={false} />
				<Side id={MI} x={330} y={MSY} t={t} expr="shock" flush={1} look={0.6} tilt={-4} {...CHEEKS2} />
			</g>
		),
		over: (t) => <Bang x={720} y={640} t={t} at={L(34) + 0.05} until={LE(34) + 0.4} />,
	},
	/* 35. Впервые Мира не знала, что ответить. Что будет дальше — в следующей серии. */
	{
		t0: L(35) - 0.25,
		cam: (lt) => [470, 920, kf(lt, [[0, 1.5], [5.6, 1.62]])],
		draw: (t) => (
			<g>
				<Kitchen2 t={t} plan={false} />
				<Side id={MI} x={330} y={MSY} t={t} expr="blush" flush={1} look={0.3} tilt={8 + 4 * Math.sin(t * 2.2)} lean={1.5 * Math.sin(t * 2.2)} {...CHEEKS2} />
				<Side id={EG} x={660} y={G} s={ES} t={t} expr="happy" look={-1} tilt={-8 + 3 * Math.sin(t * 1.7)} lean={-2} reachL={[-330, 1450]} {...SCRATCH_R} />
			</g>
		),
		over: (t) => <g><Hearts x={585} y={1080} t={t} at={L(35)} n={5} /><Cap t={t} at={SW(35, 6)} text="ПРОДОЛЖЕНИЕ СЛЕДУЕТ…" c="#ffb8d2" y={1730} /></g>,
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

type SWd = {text: string; start: number; end: number; c: string};
const SPK_C: Record<string, string> = {m: '#ffb8d2', e: '#a8d4ff', k: '#ffc8a0', n: '#fffbee'};
const PHRASES: SWd[][] = (() => {
	const out: SWd[][] = [];
	let cur: SWd[] = [];
	WORDS.forEach(([w, a, b, spk], i) => {
		const c = SPK_C[spk] ?? '#fffbee';
		const prev = WORDS[i - 1];
		if (cur.length && prev && prev[3] !== spk) {
			out.push(cur);
			cur = [];
		}
		cur.push({text: w.replace(/[«»—]/g, ''), start: a, end: b, c});
		if (i === WORDS.length - 1 || /[.?!:…»]$/.test(w) || cur.length >= 4) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const HOT: Record<string, string> = {температурой: '#ff6a8a', пять: '#ff8a8a', шесть: '#ff6a8a', ты: '#ff8aa8', вставал: '#ff6a8a', чих: '#ffd27a', чихи: '#ffd27a', себя: '#ff8aa8', есть: '#ff6a8a', морозилку: '#a8d4ff', морозилке: '#a8d4ff', остыть: '#a8d4ff', пледом: '#ffd27a', только: '#ff8aa8', плече: '#ffd27a', щёку: '#ff8aa8', губы: '#ff6a8a', лечение: '#ff8aa8', ушей: '#ff6a8a', спал: '#ffd27a', секунды: '#ff6a8a', здоровый: '#a8e0b8', температура: '#ff6a8a', лечи: '#ff8aa8', слышал: '#ff6a8a'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	if (t > ph[ph.length - 1].end + 0.5) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: y - 46, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px', fontFamily: COND, fontWeight: 700, fontSize: 76, lineHeight: 1.12}}>
			{ph.map((w, i) => {
				const key = w.text.replace(/[^А-Яа-яЁё]/g, '').toLowerCase();
				return w.text.trim() ? (
					<span key={i} style={{color: HOT[key] ?? w.c, opacity: t >= w.start ? 1 : 0.6, WebkitTextStroke: '10px #2a1424', paintOrder: 'stroke fill'}}>
						{w.text.toUpperCase()}
					</span>
				) : null;
			})}
		</div>
	);
};

export const Parta3: React.FC<{dbg?: boolean}> = ({dbg}) => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	DBG = !!dbg;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/parta3.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 16} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{drawSmooth(shot, t)}</g>
				{!shot.screen && <Vig />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
				{shot.over?.(t, lt)}
				{black(kf(t, [[TOTAL - 0.6, 0], [TOTAL, 1]]))}
				{dbg && <rect width={1080} height={470} fill="#00ff00" opacity={0.25} />}
			</svg>
			<Subs t={t} y={shot.screen ? 1700 : 1500} />
		</AbsoluteFill>
	);
};
