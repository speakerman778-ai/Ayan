import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, walkPose, DASHA_FIG, DASHA_WEAR, FigOutfit, TIM_FIG, TIM_WEAR} from './AnimeFig';
import {FlatLanding, FlatRoom} from './AnimeFlat';
import data from './zont_words.json';
import {
	Bag, BusBack, BusSeats, Bubble, Canteen, CanteenTable, ChatTop, Choco, Cocoa, Corridor, Desk, GY, HEART, Note, OL, Orange, Phone, BagHeld, Keyboard, PhoneFrame, Porch, Project, Puddle, R, Rain, Splash, STAR, Stop, Street, Tray, Tx, Umbrella, Yard,
} from './ZontSets';

/* «Один зонт», серия 1. Рассказчик — Kup, Даша — свой голос. Свои персонажи. */
export const ZONT1_SECONDS = data.total;
const TOTAL = data.total;
type Wd = [string, number, number, string];
const WORDS = data.words as unknown as Wd[];
const T = (i: number) => WORDS[i][1];
const E = (i: number) => WORDS[i][2];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1, 'io']]);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const talking = (t: number, who: 'd' | 't') => {
	for (let i = 0; i < WORDS.length; i++) {
		const w = WORDS[i];
		if (t < w[1] - 0.02 || t > w[2] + 0.04) continue;
		if (who === 'd' && w[3] === 'd') return true;
		if (who === 't' && w[3] === 't') return true;
	}
	return false;
};
const mouthAt = (t: number, who: 'd' | 't') => (talking(t, who) ? 0.25 + 0.75 * Math.abs(Math.sin(t * 17 + (who === 'd' ? 0 : 1))) : undefined);

/* ---------- physics ---------- */
const IMPACTS: [number, number][] = [[2.15, 1.0], [T(59), 0.7], [T(152) + 0.1, 1.1], [T(281), 0.9], [T(336) + 0.3, 0.3]];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);

/* figure units -> screen */
const at = (who: 'girl' | 'boy', x: number, y: number, s: number, u: number, v: number): [number, number] => [x + u * s, y + (v - 3610) * s];
/* ---------- characters ---------- */
/* a held prop. node is drawn in "prop space": screen px of a figure at s = 0.25, origin = centre of the palm,
   turned by rot (+ follow x the forearm angle). grip = how the fingers close on it (drawn by us, the figure's own
   open hand is hidden on that arm). w = half width of the held thing (palm / cup grips put thumb and fingers on its edges). */
type Grip = 'fist' | 'palm' | 'cup' | 'pinch';
type Hold = {node?: React.ReactNode | ((o: {other: [number, number]}) => React.ReactNode); grip?: Grip; rot?: number; follow?: number; w?: number; sw?: number};
type FP = {x: number; y: number; s?: number; o?: FigOutfit; expr?: string; look?: number; tilt?: number; t: number; mouth?: number; armL?: [number, number]; armR?: [number, number];
	reachL?: [number, number]; reachR?: [number, number]; elbowL?: [number, number]; elbowR?: [number, number]; lean?: number; seed?: number; holdL?: Hold; holdR?: Hold; walk?: number};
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
type FigPos = {who: 'girl' | 'boy'; x: number; y: number; s?: number; t: number; seed?: number; lean?: number; o?: FigOutfit};
const SEED = {girl: 0.3, boy: 2.1};
/* centre of the palm on screen, for a wrist at r (figure units) */
const palmScreen = (F: FigPos, sd: number, r: [number, number], el?: [number, number]): [number, number] => {
	const s = F.s ?? 0.25, seed = F.seed ?? SEED[F.who];
	const e = el ?? elbowOf(F.who, sd, r);
	const a = Math.atan2(r[0] - e[0], r[1] - e[1]);
	const {pc} = handDims(F.who, F.o);
	const br = Math.sin((F.t + seed) * 2.3) * 1.2;
	const p = at(F.who, F.x, F.y, s, r[0] + Math.sin(a) * pc, r[1] + br + Math.cos(a) * pc);
	return wrapFwd(p, F.x, F.y, F.lean ?? 0, F.t, seed);
};
/* the wrist position that puts the palm centre on a screen point */
const reachTo = (F: FigPos, sd: number, P: [number, number]): [number, number] => {
	const s = F.s ?? 0.25, seed = F.seed ?? SEED[F.who];
	const q = wrapInv(P, F.x, F.y, F.lean ?? 0, F.t, seed);
	const u = (q[0] - F.x) / s, v = (q[1] - F.y) / s + (F.who === 'girl' ? FG : FB) - Math.sin((F.t + seed) * 2.3) * 1.2;
	const {pc} = handDims(F.who, F.o);
	let r: [number, number] = [u, v];
	for (let i = 0; i < 6; i++) {
		const e = elbowOf(F.who, sd, r);
		const a = Math.atan2(r[0] - e[0], r[1] - e[1]);
		r = [u - Math.sin(a) * pc, v - Math.cos(a) * pc];
	}
	return r;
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
const Fig: React.FC<FP & {who: 'girl' | 'boy'}> = ({who, x, y, s = 0.25, o, expr = 'calm', look = 0, tilt = 0, t, mouth, lean: lean0 = 0, seed = 0, walk, reachL, reachR, elbowL, elbowR, armL, armR, holdL, holdR}) => {
	const wp = walkPose(walk);
	const lean = lean0 + wp.sway;
	const m = mouth ?? mouthAt(t, who === 'girl' ? 'd' : 't');
	const talk = talking(t, who === 'girl' ? 'd' : 't');
	const ex = (m !== undefined && expr === 'calm' ? 'talk' : expr) as 'calm';
	// body: slow weight shift; head: its own sway plus nods while speaking
	const shift = Math.sin(t * 1.1 + seed) * 4;
	const headTilt = tilt + Math.sin(t * 0.8 + seed) * 2 + (talk ? Math.sin(t * 5.5) * 3 : 0);
	const rL = armL ? undefined : reachL ?? rest(who, -1, t + seed);
	const rR = armR ? undefined : reachR ?? rest(who, 1, t + seed);
	const eL = rL ? elbowL ?? elbowOf(who, -1, rL) : undefined;
	const eR = rR ? elbowR ?? elbowOf(who, 1, rR) : undefined;
	const oo = o ?? (who === 'girl' ? DASHA_FIG : TIM_FIG);
	const hs = who === 'girl' ? 1.6 : 1.5;
	const fig = (handS: number) => (
		<AnimeFig who={who} x={x} y={y} s={s} o={oo} t={t + seed} expr={ex} look={look} tilt={headTilt} mouth={m} handS={handS}
			armL={armL} armR={armR} reachL={rL} reachR={rR} elbowL={eL} elbowR={eR} walk={walk} walkSway={false} />
	);
	const D = handDims(who, oo);
	const br = Math.sin((t + seed) * 2.3) * 1.2 - wp.bob;
	const sides = ([[-1, rL, eL, holdL], [1, rR, eR, holdR]] as [number, [number, number] | undefined, [number, number] | undefined, Hold | undefined][]).map(([sd, r, e, h]) => {
		if (!r || !e) return null;
		const a = Math.atan2(r[0] - e[0], r[1] - e[1]);
		const [wx, wy] = at(who, x, y, s, r[0], r[1] + br);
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
			{frames.map(({q, grip, base}) => <g key={`b${q.sd}`} transform={`${base} rotate(${q.deg})`}><HandBack F={F} sd={q.sd} grip={grip} pc={pc} /></g>)}
			{frames.map(({q, h, prot, base, other}) => h.node ? <g key={`p${q.sd}`} transform={`${base} rotate(${prot})`}>{typeof h.node === 'function' ? h.node({other}) : h.node}</g> : null)}
			{frames.map(({q, h, grip, prot, ts, ps, base}) => <g key={`f${q.sd}`} transform={`${base} rotate(${prot})`}><HandFront F={F} grip={grip} w={h.w ?? 6} ts={ts} ps={ps} /></g>)}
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
const Tim: React.FC<FP> = (p) => <Fig who="boy" {...p} seed={p.seed ?? 2.1} />;
/* ---- pose blending: a pose never snaps; it eases over ~0.35 s.
   The shot is drawn again at a few earlier moments, the figures' poses are read from those trees
   and averaged (triangular weights), so every change of hand, elbow, gaze, tilt or lean is a smooth move. */
const LAGS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35];
type El = React.ReactElement<Record<string, unknown>>;
const isFig = (e: unknown): e is El => React.isValidElement(e) && (e.type === Dasha || e.type === Tim);
const collect = (n: React.ReactNode, out: El[]) => {
	if (Array.isArray(n)) n.forEach((c) => collect(c, out));
	else if (isFig(n)) out.push(n);
	else if (React.isValidElement(n)) collect((n.props as {children?: React.ReactNode}).children, out);
};
const handOf = (e: El, sd: number): {r: [number, number]; el?: [number, number]} => {
	const p = e.props as FP;
	const who = e.type === Dasha ? 'girl' : 'boy';
	return {r: (sd < 0 ? p.reachL : p.reachR) ?? rest(who, sd, p.t), el: sd < 0 ? p.elbowL : p.elbowR};
};
/* only the hands are averaged; the elbow follows the blended hand (explicit elbows are eased in by their weight),
   so going from crossed arms to rest never passes through a crossed "X" of averaged elbows */
const blendPose = (els: El[][], w: number[]): Partial<FP>[] => {
	const cur = els[0];
	return cur.map((e, i) => {
		const who = e.type === Dasha ? 'girl' : 'boy';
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
const Thunder: React.FC<{t: number; at: number}> = ({t, at: a}) => {
	const d = t - a;
	if (d < 0 || d > 0.5) return null;
	return <rect width={1080} height={1920} fill="#fffef0" opacity={(d < 0.08 || (d > 0.16 && d < 0.24) ? 0.75 : 0.15) * (1 - d * 1.6)} />;
};

/* ---------- shots ---------- */
type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; screen?: boolean};
const RAIN_TIM = TIM_FIG;
const sitDy = 400; // sitting in the puddle: hips at the water line
/* umbrella as a held node: grip g units up the shaft from the hook, scale sc */
const umb = (g: number, sc: number, p: React.ComponentProps<typeof Umbrella> = {}) => <g transform={`scale(${sc}) translate(0 ${g})`}><Umbrella {...p} /></g>;
const cup = (t: number, p: {steam?: number; dx?: number; dy?: number} = {}) => <g transform={`translate(${p.dx ?? 0} ${p.dy ?? 0}) scale(0.55) translate(0 64)`}><Cocoa t={t} steam={p.steam} /></g>;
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
/* Tim's raised umbrella arm: elbow down and out, hand above the shoulder */
const UMB_R = {reachR: [700, 380] as [number, number], elbowR: [898, 937] as [number, number]};
/* a thrown thing: from p0 to p1 over [a, b] with a hop of height h */
const fly = (t: number, a: number, b: number, p0: [number, number], p1: [number, number], h: number): [number, number, number] => {
	const k = clamp((t - a) / (b - a));
	return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k - h * 4 * k * (1 - k), k];
};

const SHOTS: Shot[] = [
	/* 0. rain, umbrella flips, she backs into him, both fall into the puddle */
	{
		t0: 0,
		cam: (lt) => (lt < 2.1 ? [540, 1100, 1.0] : [540, 1250, 1.2]),
		draw: (t) => {
			const fall = ramp(t, 2.1, 2.4);
			const dx = kf(t, [[1.2, 700], [2.1, 470, 'in']]);
			const back = t > 1.2 && t < 2.1;
			const dLean = back ? 6 : fall * 8;
			// he reads his phone held up at the chest; it flies into the puddle when they fall
			const tR: [number, number] = [120, 900], tE: [number, number] = [520, 1300];
			const pPhone = palmScreen({who: 'boy', x: 300, y: GY + 110, t: 2.1, lean: 0}, 1, tR, tE);
			const [phx, phy, phk] = fly(t, 2.1, 2.55, [pPhone[0], pPhone[1] - 20], [560, GY + 150], 160);
			const rel = 2.18; // she lets go of the umbrella
			const pU = palmScreen({who: 'girl', x: kf(rel, [[1.2, 700], [2.1, 470, 'in']]), y: GY + 120 + ramp(rel, 2.1, 2.4) * sitDy, t: rel, lean: ramp(rel, 2.1, 2.4) * 8}, 1, [430, -150]);
			const [ux, uy, uk] = fly(t, rel, rel + 0.5, pU, [830, GY + 150], 140);
			return (
				<g>
					<Porch t={t} />
					<Puddle x={430} y={GY + 140} w={330} t={t} />
					<Tim x={300} y={GY + 110 + fall * sitDy} t={t} expr={t > 2.1 ? 'shock' : 'calm'} lean={fall * -6} look={t > 1.6 ? 1 : 0.3}
						reachR={t < 2.1 ? tR : [700, 600]} elbowR={t < 2.1 ? tE : undefined} tilt={t < 1.5 ? 8 : 0}
						holdR={t < 2.1 ? {node: <g transform="translate(0 -18) scale(0.82)"><Phone c="#3a3440" t={t} /></g>, grip: 'palm', w: 21, rot: -8} : undefined} />
					<Dasha x={dx} y={GY + 120 + fall * sitDy} walk={stepPh(t, 1.2, 2.1, 2.2)} t={t} expr={t < 0.7 ? 'calm' : 'shock'} lean={dLean} reachR={[430, -150]} look={-0.2}
						holdR={t < rel ? {node: umb(40, 0.62, {c: '#c9b6ea', c2: '#b09ad6', broken: ramp(t, 0.6, 1.0), t}), rot: (back ? 20 : 8) + Math.sin(t * 13) * 4 * ramp(t, 0.5, 0.9)} : undefined} />
					{fall > 0 && <ellipse cx={430} cy={GY + 150} rx={420} ry={70} fill="#9cb4d0" stroke={OL} strokeWidth={5} />}
					{fall > 0 && <rect x={0} y={GY + 150} width={1080} height={400} fill="#7c8496" />}
					{fall > 0 && <path d={`M 0 ${GY + 150} Q 270 ${GY + 120} 540 ${GY + 150} Q 810 ${GY + 180} 1080 ${GY + 150}`} stroke={OL} strokeWidth={5} fill="none" />}
					<Splash x={430} y={GY + 140} t={t} at={2.15} s={1.4} />
					{t >= rel && <g transform={`translate(${ux} ${uy}) rotate(${(back ? 20 : 8) + uk * -88 + (uk >= 1 ? Math.sin((t - rel - 0.5) * 18) * 6 * Math.exp(-(t - rel - 0.5) * 5) : 0)}) scale(0.62) translate(0 40)`}><Umbrella c="#c9b6ea" c2="#b09ad6" broken={1} t={t} /></g>}
					{t >= 2.1 && <g transform={`translate(${phx} ${phy}) rotate(${-8 + phk * 520}) ${phk >= 1 ? 'scale(1 0.45)' : ''}`}><Phone c="#3a3440" t={t} scr={phk >= 1 ? 'off' : 'chat'} /></g>}
					<Splash x={560} y={GY + 150} t={t} at={2.55} s={0.4} />
					<Rain t={t} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={0.1} text="СЕГОДНЯ" until={2.0} /><Bang x={540} y={700} t={t} at={2.15} until={3.1} text="ПЛЮХ!" c="#c8e0f8" /></g>,
	},
	/* 1. sitting in the puddle; she turns */
	{
		t0: T(5) - 0.1,
		cam: (lt) => [kf(lt, [[0, 470], [2.5, 520]]), 1210, kf(lt, [[0, 1.45], [4.2, 1.7]])],
		draw: (t) => (
			<g>
				<Porch t={t} />
				<Tim x={300} y={GY + 110 + sitDy} t={t} expr="shock" lean={-6} look={0.8} reachR={[700, 600]} />
				<Dasha x={560} y={GY + 120 + sitDy} t={t} expr={t > T(9) - 0.2 ? 'angry' : 'shock'} lean={8} look={t > T(8) ? -1 : 0.5} tilt={t > T(8) ? -8 : 0} reachL={[-500, 1500]} reachR={[500, 1500]} />
				<ellipse cx={430} cy={GY + 150} rx={460} ry={70} fill="#9cb4d0" stroke={OL} strokeWidth={5} />
				<rect x={0} y={GY + 150} width={1080} height={400} fill="#7c8496" />
				<Puddle x={430} y={GY + 160} w={300} t={t} />
				<Rain t={t} />
			</g>
		),
		over: (t) => <g><Anger x={720} y={640} t={t} at={T(9)} until={T(11) - 0.1} /><Drop x={330} y={700} t={t} at={T(9) + 0.2} until={T(11) - 0.1} /></g>,
	},
	/* 2. introductions */
	{
		t0: T(11) - 0.1,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.5], [1.1, 1.6]])],
		draw: (t) => (
			<g>
				<Porch t={t} />
				<Dasha x={540} y={GY + 100} t={t} expr="angry" {...CROSS} look={-0.4} />
				<Rain t={t} k={0.6} />
			</g>
		),
		over: (t) => <Plate t={t} at={T(11)} name="ДАША" sub="9 «Б» · всегда права" x={60} y={1580} c="#c9b6ea" />,
	},
	{
		t0: T(13) - 0.05,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.5], [1.8, 1.6]])],
		draw: (t) => (
			<g>
				<Porch t={t} />
				<Tim x={540} y={GY + 100} t={t} expr="happy" reachR={[620 + Math.sin(t * 12) * 80, -250]} look={0.2} />
				<Rain t={t} k={0.6} />
			</g>
		),
		over: (t) => <Plate t={t} at={T(13)} name="ТИМ" sub="9 «А» · новенький" x={60} y={1580} c="#9ac0e8" />,
	},
	{
		t0: T(17) - 0.05,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.0], [1.8, 1.08]])],
		draw: (t) => (
			<g>
				<Porch t={t} />
				<Tim x={300} y={GY + 100} t={t} expr="blush" look={1} />
				<Dasha x={760} y={GY + 110} t={t} expr="angry" {...CROSS} look={-1} tilt={-4} />
				<Rain t={t} k={0.6} />
			</g>
		),
		over: (t) => <g><Anger x={900} y={560} t={t} at={T(18)} s={1.3} /><Tx x={540} y={1100} s={110} c="#e84a5a" op={kf(t, [[T(20), 0], [T(20) + 0.2, 1]])}>НЕНАВИДИТ</Tx></g>,
	},
	/* 3. a week ago: canteen */
	{
		t0: T(21) - 0.1,
		cam: (lt) => [540, kf(lt, [[0, 1100], [3, 1150]]), kf(lt, [[0, 1.0], [3.2, 1.12]])],
		draw: (t) => {
			const trip = ramp(t, T(26) - 0.1, T(26) + 0.35);
			const tx = kf(t, [[T(21), 180], [T(26), 420]]);
			const dx = kf(t, [[T(21), 900], [T(26), 720]]);
			const rel = T(26) + 0.2;
			const TL: [number, number] = [-330, 1380], TR: [number, number] = [330, 1380];
			// where the tray is when it leaves his hands
			const tripR = ramp(rel, T(26) - 0.1, T(26) + 0.35);
			const FR = {who: 'boy' as const, x: 420, y: GY + 110 + tripR * 60, t: rel};
			const pl = palmScreen(FR, -1, TL), pr = palmScreen(FR, 1, TR);
			const c0 = rotAbout([(pl[0] + pr[0]) / 2, (pl[1] + pr[1]) / 2], tripR * 18, [420, GY + 110]);
			const trayS = (Math.hypot(pl[0] - pr[0], pl[1] - pr[1]) + 40) / 320;
			const k = clamp((t - rel) / (T(30) - rel));
			return (
				<g>
					<Canteen />
					<CanteenTable x={880} />
					<Dasha x={dx} y={GY + 120} walk={stepPh(t, T(21), T(26))} t={t} expr={t > T(29) ? 'shock' : 'calm'} reachL={[-290, 1260]} reachR={[290, 1260]} look={t > T(26) ? -1 : -0.3}
						holdL={{grip: 'pinch'}} holdR={{grip: 'pinch', node: span((L) => <g transform={`scale(${(L + 30) / 300})`}><Project wet={ramp(t, T(30), T(30) + 0.3)} /></g>)}} />
					<g transform={`rotate(${trip * 18} ${tx} ${GY + 110})`}>
						<Tim x={tx} y={GY + 110 + trip * 60} walk={stepPh(t, T(21), T(26))} t={t} expr={trip > 0.1 ? 'shock' : 'calm'} reachL={t < rel ? TL : [-520, 1100]} reachR={t < rel ? TR : [560, 1000]} look={0.5}
							holdL={t < rel ? {grip: 'pinch'} : undefined} holdR={t < rel ? {grip: 'pinch', node: span((L) => <g transform={`scale(${(L + 40) / 320})`}><Tray spill={trip} /></g>)} : undefined} />
					</g>
					{t >= rel && t < T(30) + 0.2 && <g transform={`translate(${kf(k, [[0, c0[0]], [1, 690]])} ${kf(k, [[0, c0[1]], [0.5, 800], [1, 1180]])}) rotate(${tripR * 18 + k * 300}) scale(${trayS})`}><Tray spill={1} /></g>}
					{t > T(30) && <ellipse cx={600} cy={GY + 60} rx={120} ry={20} fill="#c84a7a" opacity={0.6} />}
					<Splash x={690} y={1200} t={t} at={T(30)} s={0.8} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={T(21)} text="НЕДЕЛЮ НАЗАД" /><Bang x={760} y={720} t={t} at={T(30)} until={T(34)} text="ПЛЯСЬ!" c="#f6c6d8" /></g>,
	},
	/* 4. the cover */
	{
		t0: T(34) - 0.1,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#f6ead8" />
				<g transform={`translate(540 900) scale(${kf(t, [[T(34), 1.9], [T(37), 2.05]])}) rotate(-4)`}><Project wet={1} /></g>
				<Drop x={300} y={1400} t={t} at={T(34)} />
				<Drop x={800} y={1450} t={t} at={T(35)} />
			</g>
		),
	},
	/* 5. the video in the school chat */
	{
		t0: T(37) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const views = Math.round(kf(t, [[T(37), 12], [T(43), 312], [T(44), 314]]));
			return (
				<PhoneFrame bg="#dce6f6" time="13:05" c="#9ac0e8">
					<rect x={0} y={200} width={708} height={1248} fill="#f4f0ea" />
					<ChatTop name="9 классы 💬" sub="участников: 87" c="#9ac0e8" />
					<Bubble y={225} text={['смотрите что в столовой 😂']} time="13:02" av="К" avC="#e8a888" />
					<g transform="translate(104 350)">
						<R x={0} y={0} w={520} h={560} f="#f6ead8" r={24} sw={4} />
						<rect x={0} y={0} width={520} height={560} rx={24} fill="#f6ead8" />
						<g transform="translate(260 300) scale(0.6) rotate(-4)"><Project wet={1} /></g>
						<circle cx={260} cy={280} r={70} fill="#2a1c28" opacity={0.6} />
						<path d="M 238 240 L 296 280 L 238 320 Z" fill="#fff" />
						<rect x={0} y={500} width={520} height={60} fill="#2a1c28" opacity={0.6} />
						<Tx x={30} y={542} s={34} c="#fff" a="start">▶ 0:07   👁 {views}</Tx>
					</g>
					{[[940, '😂', 'М', '#9ac0e8'], [1050, '😂😂', 'С', '#bfe8cc'], [1160, 'ахахах компот', 'Л', '#f6c6d8']].map(([y, s, a, c], i) => (
						<Bubble key={i} y={y as number} text={[s as string]} time={`13:0${3 + i}`} av={a as string} avC={c as string} op={kf(t, [[T(39) + i * 0.4, 0], [T(39) + i * 0.4 + 0.2, 1]])} />
					))}
				</PhoneFrame>
			);
		},
	},
	/* 6. back in the puddle */
	{
		t0: T(44) - 0.1,
		cam: (lt) => [480, 1240, kf(lt, [[0, 1.3], [2.3, 1.4]])],
		draw: (t) => (
			<g>
				<Porch t={t} />
				<Tim x={300} y={GY + 110 + sitDy} t={t} expr="blush" lean={-6} look={1} reachR={[700, 600]} />
				<Dasha x={560} y={GY + 120 + sitDy} t={t} expr="angry" lean={6} look={-1} tilt={-6} {...CROSS} />
				<ellipse cx={430} cy={GY + 150} rx={460} ry={70} fill="#9cb4d0" stroke={OL} strokeWidth={5} />
				<rect x={0} y={GY + 150} width={1080} height={400} fill="#7c8496" />
				<Puddle x={430} y={GY + 160} w={300} t={t} />
				<Rain t={t} />
			</g>
		),
		over: (t) => <Anger x={690} y={760} t={t} at={T(44)} />,
	},
	/* 7. he opens the umbrella over her; "Сама дойду"; thunder; "…На Садовую" */
	{
		t0: T(51) - 0.1,
		cam: (lt) => [540, 1050, kf(lt, [[0, 1.05], [5, 1.15]])],
		draw: (t) => {
			const open = ramp(t, T(52), T(56) + 0.2);
			const up = ramp(t, T(56), T(57));
			return (
				<g>
					<Porch t={t} />
					<Puddle x={600} y={GY + 160} w={260} t={t} />
					<Tim x={330} y={GY + 110} t={t} expr="calm" mouth={0} look={1} {...(t > T(52) - 0.3 ? UMB_R : {reachR: [330, 1250] as [number, number]})} tilt={t > T(59) && t < T(60) ? -5 : 0}
					holdR={{node: umb(40, 0.82, {open, t}), rot: -20 + ramp(t, T(52) - 0.3, T(52)) * 30 + open * 6 + (t > T(59) && t < T(59) + 0.5 ? damp(t, T(59), 30, 6) * 4 : 0), sw: 1.2}} />
					<Dasha x={720} y={GY + 120 + (1 - up) * sitDy} t={t} expr={t > T(60) - 0.1 ? 'blush' : 'angry'} look={t > T(60) - 0.1 ? 1 : -0.8} tilt={t > T(59) && t < T(60) ? 6 : 0} lean={t > T(59) && t < T(59) + 0.4 ? -6 : 0} {...(t > T(57) - 0.2 ? CROSS : {})} />
						{up < 1 && <g><ellipse cx={720} cy={GY + 150} rx={300} ry={60} fill="#9cb4d0" stroke={OL} strokeWidth={5} /><rect x={420} y={GY + 150} width={700} height={400} fill="#7c8496" /></g>}
					<Rain t={t} />
				</g>
			);
		},
		over: (t) => <g><Thunder t={t} at={T(59)} /><Bang x={300} y={500} t={t} at={T(59)} until={T(60)} text="БАХ!" c="#fff2a8" /><Blush x={760} y={760} w={40} op={t > T(60) ? 0.6 : 0} /></g>,
	},
	/* 8. walking under one umbrella (waist up), he gets wet */
	{
		t0: T(62) - 0.1,
		cam: (lt) => [560, 880, kf(lt, [[0, 1.45], [5.4, 1.55]])],
		draw: (t) => {
			return (
				<g>
					<Street t={t} scroll={t * 160} />
					<Dasha x={680} y={GY + 120} walk={t * 1.78 + 0.5} t={t} expr={t > T(67) ? 'blush' : 'angry'} look={t > T(67) ? -1 : 1} tilt={t > T(67) ? -5 : 4} {...(t < T(67) ? CROSS : {})} />
					<Tim x={450} y={GY + 110} walk={t * 1.78} t={t} expr="calm" mouth={0} look={1} {...UMB_R} holdR={{node: umb(40, 0.85, {t}), rot: -5 + Math.sin(t * 5.6) * 1.5, sw: 1}} />
					<Rain t={t} />
					{/* drops on his shoulder */}
					{[0, 1, 2].map((i) => <ellipse key={i} cx={350 + i * 16} cy={1000 + ((t * 120 + i * 30) % 60)} rx={6} ry={10} fill="#d8ecfc" stroke={OL} strokeWidth={2} />)}
					<path d="M 300 990 Q 340 980 380 1000 L 380 1080 Q 340 1070 300 1080 Z" fill="#6a86b8" opacity={0.6} />
				</g>
			);
		},
	},
	{
		t0: T(75) - 0.1,
		cam: (lt) => [380, 960, kf(lt, [[0, 2.2], [1.4, 2.4]])],
		draw: (t) => {
			return (
				<g>
					<Street t={t} scroll={t * 160} />
					<Tim x={450} y={GY + 110} t={t} expr="happy" mouth={0} look={1} {...UMB_R} holdR={{node: umb(40, 0.85, {t}), rot: -5, sw: 1}} />
					<Rain t={t} n={140} />
					<path d="M 300 990 Q 340 980 380 1000 L 380 1100 Q 340 1090 300 1100 Z" fill="#4a6aa0" opacity={0.6} />
					{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={320 + i * 18} cy={990 + ((t * 150 + i * 40) % 90)} rx={6} ry={10} fill="#d8ecfc" stroke={OL} strokeWidth={2} />)}
				</g>
			);
		},
	},
	/* 9. the yard: next entrance; "Завтра вернёшь"; he runs into the rain */
	{
		t0: T(78) - 0.1,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.0], [5.4, 1.1]])],
		draw: (t) => {
			const run = ramp(t, T(86), T(89) + 0.5);
			const tx = 520 + run * 700;
			const tA = T(84) - 0.8, tB = T(84) - 0.45, tS = T(84);
			// he brings the umbrella across to her; she takes the handle under his fist; he lets go
			const P: [number, number] = [398, 860];
			const rotU = kf(t, [[tA, -14], [tA + 0.35, -6]]);
			const d = rotV([0, 51], -6); // she takes the handle, under his fist
			const tF = {who: 'boy' as const, x: tx, y: GY + 110, t};
			const dF = {who: 'girl' as const, x: 250, y: GY + 120, t};
			const timHas = t < tS, timTouch = t < tS + 0.05;
			const dashaR = t < tB ? undefined : t < tS + 0.4 ? reachTo(dF, 1, addV(P, d)) : ([520, 250] as [number, number]);
			return (
				<g>
					<Yard />
					<Tim x={tx} y={GY + 110} walk={stepPh(t, T(86), T(89) + 0.5, 3)} t={t} expr="happy" look={-1} lean={run > 0 ? 10 : 0}
						{...(t < tA ? {...UMB_R, reachR: [600, 380] as [number, number]} : timTouch ? {reachR: reachTo(tF, 1, P)} : t < T(86) ? {reachR: [520, 1150] as [number, number], reachL: [-330, 1300] as [number, number]} : {})}
						holdR={timHas ? {node: umb(100, 0.85, {t}), rot: rotU} : timTouch ? {grip: 'fist', rot: -6} : undefined} />
					<Dasha x={250} y={GY + 120} t={t} expr={t > tS - 0.2 ? 'shock' : 'calm'} look={1} reachR={dashaR} elbowR={t >= tS + 0.4 ? [760, 800] : undefined}
						holdR={t < tB + 0.25 ? undefined : t < tS ? {grip: 'fist', rot: -6} : {node: umb(40, 0.85, {t}), rot: kf(t, [[tS + 0.3, -6], [tS + 0.9, 4]])}} />
					<Rain t={t} />
				</g>
			);
		},
		over: (t) => <Cap t={t} at={T(78)} text="ОН ЖИВЁТ В СОСЕДНЕМ ПОДЪЕЗДЕ" until={T(84)} y={260} />,
	},
	/* 10. her room: writing the note */
	{
		t0: T(90) - 0.1,
		cam: (lt) => [300, 1150, kf(lt, [[0, 1.5], [2.3, 1.6]])],
		draw: (t) => (
			<g>
				<FlatRoom night />
				<g transform="translate(160 1500) rotate(-80) scale(0.55)"><Umbrella /></g>
				{[[120, 1178], [210, 1175], [380, 1178]].map(([x, y], i) => t > T(91) + i * 0.4 && <circle key={i} cx={x} cy={y - 18} r={22} fill="#fffaf2" stroke={OL} strokeWidth={4} />)}
				<Dasha x={330} y={GY + 120} s={0.24} t={t} expr="angry" o={DASHA_WEAR.sweater} look={-0.5} reachL={[-150 + Math.sin(t * 7) * 60, 1700]} reachR={[300, 1650]} tilt={10}
					holdL={{grip: 'fist', rot: 28 + Math.sin(t * 14) * 4, node: <g><rect x={-4} y={-30} width={8} height={56} rx={3} fill="#5a86c8" stroke={OL} strokeWidth={2.5} /><path d="M -4 26 L 0 36 L 4 26 Z" fill="#f4e0c0" stroke={OL} strokeWidth={2} /></g>}} />
				<R x={20} y={1180} w={460} h={34} f="#e8c8a0" r={6} />
			</g>
		),
	},
	{
		t0: T(94) - 0.1,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#e8c8a0" />
				{Array.from({length: 6}).map((_, i) => <line key={i} x1={0} y1={300 + i * 260} x2={1080} y2={300 + i * 260} stroke="#d4b08a" strokeWidth={4} />)}
				<g transform={`translate(540 860) scale(${kf(t, [[T(94), 1.0], [T(103), 1.08]])})`}><Note lines={['Не думай, что я тебе', 'благодарна.', 'Спасибо. Д.']} w={820} /></g>
				<g transform="translate(700 1340)"><Choco /></g>
			</g>
		),
	},
	/* 11. morning bus stop: he is already there */
	{
		t0: T(103) - 0.1,
		cam: (lt) => [540, 1120, kf(lt, [[0, 1.05], [9.4, 1.15]])],
		draw: (t) => {
			const dx = kf(t, [[T(103), 1150], [T(107) + 0.5, 700, 'out']]);
			const walking = t < T(107) + 0.5;
			const looksAway = t > T(122) - 0.1;
			const tg = T(117) - 0.2, tT = T(117) + 0.15, tS = T(117) + 0.6;
			const Pg: [number, number] = [565, 1170];
			const rotG = kf(t, [[tg, 172], [tg + 0.4, 215]]);
			const dF = {who: 'girl' as const, x: dx, y: GY + 120, t};
			const tF = {who: 'boy' as const, x: 360, y: GY + 110, t};
			const pT = addV(Pg, rotV([0, -40], 215));
			const herL = t < tg ? ([-260, 1350] as [number, number]) : t < tS + 0.05 ? reachTo(dF, -1, Pg) : t > T(120) && t < T(122) ? ([-500, 300] as [number, number]) : ([-260, 1350] as [number, number]);
			const timR = t < tT ? undefined : t < tS + 0.5 ? reachTo(tF, 1, pT) : ([330, 1320] as [number, number]);
			return (
				<g>
					<Stop t={t} />
					<Tim x={360} y={GY + 110} t={t} expr={t > T(120) ? 'shock' : t > T(114) ? 'happy' : 'calm'} look={looksAway ? -1 : 1} tilt={looksAway ? 6 : 0}
						reachR={timR} reachL={t > tS + 0.3 && t < T(120) ? [-120, -200] : undefined}
						holdR={t < tT + 0.25 ? undefined : t < tS ? {grip: 'fist', rot: 215} : {node: umb(120, 0.5, {open: 0, drops: false}), rot: kf(t, [[tS + 0.3, 215], [tS + 0.9, 184]]), sw: t > tS + 0.9 ? 2 : 0}} />
					<Dasha x={dx} y={GY + 120} walk={stepPh(t, T(103), T(107) + 0.5)} t={t} expr={looksAway ? 'happy' : t > T(120) ? 'angry' : 'smug'} look={-1} reachL={herL}
						reachR={t > T(108) && t < T(114) ? [180, 1250] : undefined} elbowR={t > T(108) && t < T(114) ? [330, 1310] : undefined}
						holdL={t < tS ? {node: umb(40, 0.5, {open: 0, drops: false}), rot: t < tg ? 172 + (walking ? Math.sin(t * 7) * 6 : 0) : rotG, sw: t < tg ? 2.5 : 0} : undefined} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={T(103)} text="УТРО" until={T(107) + 0.5} /><Hearts x={740} y={760} t={t} at={T(123)} n={3} /></g>,
	},
	/* 12. next day: two cocoas */
	{
		t0: T(128) - 0.1,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.2], [5.4, 1.3]])],
		draw: (t) => {
			const drink = ramp(t, T(139), T(140) + 0.5);
			const tD = T(135) - 0.1, tS = T(135) + 0.35;
			const out = t > T(134) && t < tS + 0.05;
			const tF = {who: 'boy' as const, x: 380, y: GY + 110, t};
			const dF = {who: 'girl' as const, x: 700, y: GY + 120, t};
			const pT = palmScreen(tF, 1, [560, 1250]);
			const off: [number, number] = [-24, 6];
			const herL = t < tS + 0.4 ? reachTo(dF, -1, addV(pT, off)) : drink > 0 ? reachTo(dF, -1, [735, 872]) : ([-300, 1350] as [number, number]);
			return (
				<g>
					<Stop t={t} />
					<Tim x={380} y={GY + 110} t={t} expr="happy" look={1} reachL={[-500, 1700]} reachR={out ? [560, 1250] : [500, 1700]}
						holdL={{node: cup(t), grip: 'cup', w: 22, sw: 1.5}} holdR={t < tS ? {node: cup(t), grip: 'cup', w: 22, sw: out ? 0 : 1.5} : undefined} />
					<Dasha x={700} y={GY + 120} t={t} expr={drink > 0 ? 'happy' : 'smug'} look={t > T(135) && t < T(139) ? 1 : -1} tilt={drink * -14}
						{...(t < tD ? CROSS : {reachL: herL})}
						holdL={t < tD + 0.25 ? undefined : t < tS ? {grip: 'cup', w: 22} : {node: cup(t, {dx: -off[0], dy: -off[1], steam: 1 - drink}), grip: 'cup', w: 22, rot: -drink * 38}} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={T(128)} text="НА СЛЕДУЮЩИЙ ДЕНЬ" until={T(134)} /><Bang x={820} y={560} t={t} at={T(140)} until={T(141)} text="БУЛЬК" c="#f2c8a0" /></g>,
	},
	/* 13. on the bus: one earphone each, then the brake */
	{
		t0: T(141) - 0.1,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.2], [4.6, 1.3]])],
		draw: (t) => {
			const tb = T(152) + 0.05;
			const brake = ramp(t, tb, T(152) + 0.35);
			const dx = 650 - brake * 190;
			const stain = t > T(152) + 0.3;
			const rel = T(152) + 0.1;
			const bR = ramp(rel, tb, T(152) + 0.35);
			const p0 = palmScreen({who: 'girl', x: 650 - bR * 190, y: GY + 170 + bR * 40, t: rel, lean: -bR * 24}, -1, [-200, 1300]);
			const [cx, cy, ck] = fly(t, rel, T(152) + 0.3, p0, [420, 1270], 70);
			return (
				<g>
					<BusBack t={t} move={t > T(152) ? 0 : 1} />
					<Tim x={400} y={GY + 160} t={t} expr={t > T(152) + 0.1 ? 'shock' : 'happy'} look={t > T(147) ? 1 : 0} reachR={[260, 1350]} lean={-9 * damp(t, tb, 11, 4) - brake * 3} />
					<Dasha x={dx} y={GY + 170 + brake * 40} t={t} expr={t > T(152) + 0.1 ? 'shock' : t > T(147) ? 'blush' : 'calm'} lean={-brake * 24 + 7 * damp(t, T(152) + 0.35, 12, 5)} look={t > T(147) ? -1 : 0.6}
						reachL={t < rel ? [-200, 1300] : [-560, 700]} reachR={t > rel ? [520, 900] : undefined}
						holdL={t < rel ? {node: cup(t, {dx: 0, dy: 0}), grip: 'cup', w: 22, rot: Math.sin(t * 9) * 2} : undefined} />
					{/* earphone wire */}
					{t < T(152) && <path d={`M 470 ${GY - 900} Q 540 ${GY - 600} ${dx - 70} ${GY - 890}`} stroke="#fffaf2" strokeWidth={8} fill="none" />}
					{t < T(152) && [0, 1, 2].map((i) => <Tx key={i} x={520 + i * 50} y={GY - 1000 - ((t * 60 + i * 40) % 160)} s={50} c="#7a5aa8" op={0.7}>♪</Tx>)}
					{t >= rel && !stain && <g transform={`translate(${cx} ${cy}) rotate(${-ck * 200})`}>{cup(t, {steam: 0})}{[0, 1, 2, 3].map((i) => <circle key={i} cx={-20 - i * 14} cy={-40 + i * 10 - ck * 30} r={6 - i} fill="#8a5a42" />)}</g>}
					{stain && <g><path d="M 340 1250 Q 400 1180 460 1240 Q 480 1320 430 1360 Q 380 1400 340 1340 Z" fill="#8a5a42" opacity={0.8} /><circle cx={480} cy={1200} r={14} fill="#8a5a42" opacity={0.8} />
						<g transform={`translate(${kf(t, [[T(152) + 0.3, 430], [T(152) + 0.8, 470]])} ${kf(t, [[T(152) + 0.3, 1290], [T(152) + 0.8, 1380, 'in']])}) rotate(${kf(t, [[T(152) + 0.3, -200], [T(152) + 0.8, -260]])})`}>{cup(t, {steam: 0})}</g>
						{[0, 1, 2].map((i) => <path key={i} d={`M ${360 + i * 40} 1340 q 4 ${20 + i * 8} 0 ${clamp((t - T(152) - 0.3) * 2) * (40 + i * 20)}`} stroke="#8a5a42" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.8} />)}</g>}
					<Splash x={420} y={1250} t={t} at={T(152) + 0.3} s={0.5} />
					<BusSeats />
				</g>
			);
		},
		over: (t) => <g><Bang x={760} y={560} t={t} at={T(152) + 0.1} until={T(157)} text="ВЖУХ!" /><Hearts x={540} y={700} t={t} at={T(147)} until={T(152)} n={3} /></g>,
	},
	/* 14. faces in a centimetre */
	{
		t0: T(160) - 0.1,
		cam: (lt) => [540, 820, kf(lt, [[0, 1.7], [1.9, 1.82]])],
		draw: (t) => (
			<g>
				<BusBack t={t} move={0} />
				<Tim x={400} y={GY + 160} t={t} expr="blush" look={1} />
				<Dasha x={660} y={GY + 190} t={t} expr="blush" lean={-5} look={-1} />
			</g>
		),
		over: (t) => <Hearts x={480} y={560} t={t} at={T(161)} n={4} />,
	},
	/* 15. she jumps away and rubs his hoodie with her scarf; the whole bus looks */
	{
		t0: T(164) - 0.1,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.25], [2.7, 1.32]])],
		draw: (t) => {
			const rub = Math.sin(t * 9) * 60;
			return (
				<g>
					<BusBack t={t} move={0.6} />
					<Tim x={380} y={GY + 160} t={t} expr="blush" look={1} />
					<path d="M 340 1250 Q 400 1180 460 1240 Q 480 1320 430 1360 Q 380 1400 340 1340 Z" fill="#8a5a42" opacity={0.8} />
					<Dasha x={680} y={GY + 170} t={t} expr="blush" look={-1} reachL={[-1000 + rub, 1300]} elbowL={[-500, 1250]} reachR={[-700 + rub, 1350]} elbowR={[200, 1350]}
						holdL={{grip: 'fist'}} holdR={{grip: 'fist', node: ({other}) => (
							<g>
								{/* the scarf: wadded between the fists, the ends hanging */}
								<path d={`M 0 0 Q ${other[0] / 2} ${other[1] / 2 + 34} ${other[0]} ${other[1]}`} stroke={OL} strokeWidth={40} fill="none" strokeLinecap="round" />
								<path d={`M 0 0 Q ${other[0] / 2} ${other[1] / 2 + 34} ${other[0]} ${other[1]}`} stroke="#c9b6ea" strokeWidth={32} fill="none" strokeLinecap="round" />
								<path d={`M ${other[0] * 0.3} ${other[1] * 0.3 + 20} l 6 18 M ${other[0] * 0.6} ${other[1] * 0.6 + 22} l -4 18`} stroke="#a898cc" strokeWidth={5} strokeLinecap="round" />
								<path d={`M 4 8 q ${6 + Math.sin(t * 9) * 8} 40 -4 ${74}`} stroke={OL} strokeWidth={30} fill="none" strokeLinecap="round" />
								<path d={`M 4 8 q ${6 + Math.sin(t * 9) * 8} 40 -4 ${74}`} stroke="#c9b6ea" strokeWidth={22} fill="none" strokeLinecap="round" />
								{[-8, 0, 8].map((k) => <line key={k} x1={-4 + k} y1={84} x2={-4 + k + Math.sin(t * 9) * 3} y2={98} stroke="#c9b6ea" strokeWidth={4} strokeLinecap="round" />)}
							</g>
						)}} />
					<BusSeats />
				</g>
			);
		},
		over: (t) => <g><Blush x={700} y={720} w={36} op={0.8} /></g>,
	},
	{
		t0: T(171) - 0.1,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<BusBack t={t} move={0.6} />
				{[[160, 1320, '#5a3a2a'], [400, 1280, '#d8a050'], [660, 1330, '#2a2a3a'], [900, 1290, '#a85a3a'], [280, 1620, '#7a5a8a'], [780, 1640, '#3a3a2a']].map(([x, y, c], i) => {
					const turn = ramp(t, T(171) + i * 0.12, T(171) + i * 0.12 + 0.25);
					return (
						<g key={i}>
							<ellipse cx={x as number} cy={(y as number) + 220} rx={150} ry={120} fill={['#9ac0e8', '#f6c6d8', '#bfe8cc', '#fff2a8', '#c9b6ea', '#e8c8a0'][i]} stroke={OL} strokeWidth={6} />
							<circle cx={x as number} cy={y as number} r={110} fill="#f9dcca" stroke={OL} strokeWidth={6} />
							<path d={`M ${(x as number) - 115} ${(y as number) - 10} Q ${(x as number) - 110} ${(y as number) - 140} ${x} ${(y as number) - 125} Q ${(x as number) + 110} ${(y as number) - 140} ${(x as number) + 115} ${(y as number) - 10} Q ${(x as number) + 40 * (1 - turn)} ${(y as number) - 70} ${(x as number) - 115} ${(y as number) - 10} Z`} fill={c as string} stroke={OL} strokeWidth={6} />
							{turn > 0.5 && [-1, 1].map((sd) => <g key={sd}><ellipse cx={(x as number) + sd * 40} cy={(y as number) + 10} rx={14} ry={22} fill="#fffaf2" stroke={OL} strokeWidth={4} /><circle cx={(x as number) + sd * 40 + 6} cy={(y as number) + 14} r={8} fill={OL} /></g>)}
							{turn > 0.5 && <ellipse cx={x as number} cy={(y as number) + 60} rx={12} ry={10} fill={OL} />}
						</g>
					);
				})}
			</g>
		),
	},
	/* 16. the drawing on the fogged window */
	{
		t0: T(175) - 0.1,
		cam: [540, 960, 1],
		draw: (t) => {
			const draw = ramp(t, T(176), T(180));
			const len = 1600;
			return (
				<g>
					<rect width={1080} height={1920} fill="#bcd4ec" />
					<g opacity={0.9}>{[[0, 700, 360, '#e8c8b4'], [380, 640, 300, '#d4e0ec'], [720, 720, 360, '#f0dcc0']].map(([x, y, w, c], i) => <rect key={i} x={x as number} y={y as number} width={w as number} height={1300} fill={c as string} />)}</g>
					<rect width={1080} height={1920} fill="#eef2f6" opacity={0.78} />
					{Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 251) % 1920} r={4 + (i % 4) * 3} fill="#fff" opacity={0.5} />)}
					<path d="M 380 640 C 300 640 280 760 300 860 C 310 960 380 1040 470 1060 C 560 1080 660 1020 690 920 C 720 820 700 700 620 650 C 560 610 460 620 420 660 M 360 700 C 330 600 450 540 560 560 C 660 580 720 660 700 760 M 470 840 l 0 30 M 580 840 l 0 30 M 500 950 q 30 24 60 0 M 520 1060 L 520 1180 M 620 1040 L 660 1170"
						fill="none" stroke="#fffef8" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
					{t < T(180) && <g transform={`translate(${kf(draw, [[0, 380], [0.5, 690], [1, 640]])} ${kf(draw, [[0, 640], [0.5, 920], [1, 1170]])})`}><ellipse rx={60} ry={80} fill="#f9dcca" stroke={OL} strokeWidth={8} /><ellipse cx={0} cy={140} rx={70} ry={120} fill="#f9dcca" stroke={OL} strokeWidth={8} /></g>}
					{t > T(183) && <rect width={1080} height={1920} fill="#fff" opacity={kf(t, [[T(186), 0], [T(186) + 0.05, 0.9], [T(186) + 0.4, 0]])} />}
					{t > T(183) && <g><R x={120} y={120} w={840} h={1680} f="none" r={40} sw={8} s="#fffaf2" /><circle cx={540} cy={1700} r={60} fill="none" stroke="#fffaf2" strokeWidth={10} /><Tx x={540} y={230} s={44} c="#fffaf2">ФОТО</Tx></g>}
				</g>
			);
		},
		over: (t) => <Tx x={540} y={300} s={100} c="#c84a7a" op={kf(t, [[T(180), 0], [T(180) + 0.2, 1], [T(183), 0]])}>КАРТОШКА?</Tx>,
	},
	/* 17. evening: alarm 6:40, "я его всё ещё ненавижу… просто меньше" */
	{
		t0: T(188) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const m = Math.round(kf(t, [[T(190), 0], [T(195), 20]]));
			const hh = m === 0 ? '7:00' : `6:${String(60 - m).padStart(2, '0')}`;
			return (
				<PhoneFrame bg="#3a3460" time="22:14" dark c="#c9b6ea">
					<rect width={708} height={1448} fill="#2a2440" />
					<Tx x={354} y={200} s={44} c="#c9b6ea">Будильник</Tx>
					<Tx x={354} y={560} s={230} c="#fffaf2">{hh}</Tx>
					<Tx x={354} y={680} s={40} c="#c9b6ea">пн вт ср чт пт</Tx>
					<R x={260} y={760} w={188} h={100} f="#8ad0a8" r={50} sw={0} />
					<circle cx={398} cy={810} r={42} fill="#fffaf2" />
					{[0, 1, 2].map((i) => <Tx key={i} x={354} y={1000 + i * 120} s={70} c="#5a5480">{`${6 + i}:${i === 0 ? '30' : '00'}`}</Tx>)}
				</PhoneFrame>
			);
		},
	},
	{
		t0: T(196) - 0.1,
		cam: (lt) => [540, 860, kf(lt, [[0, 1.55], [3.4, 1.7]])],
		draw: (t) => (
			<g>
				<FlatRoom night />
				<Dasha x={540} y={GY + 120} t={t} o={DASHA_WEAR.pajama} expr={t > T(201) - 0.1 ? 'blush' : 'angry'} look={t > T(201) ? 0.8 : -0.6} tilt={t > T(201) ? 8 : -3} {...(t < T(201) ? CROSS : CHEEKS)} />
			</g>
		),
		over: (t) => <g><Anger x={760} y={560} t={t} at={T(196)} until={T(201)} /><Hearts x={700} y={700} t={t} at={T(201) + 0.3} n={3} /></g>,
	},
	/* 18. morning: no Tim; the bus comes and goes */
	{
		t0: T(203) - 0.1,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.05], [5, 1.12]])],
		draw: (t) => (
			<g>
				<Stop t={t} bus={t > T(209) ? clamp((t - T(209)) / 4) : -1} />
				{(() => {
					// the phone comes out of the pocket, is looked at, goes back
					const pk: [number, number] = [330, 1560];
					const a = T(206), b = T(209);
					const r: [number, number] | undefined = t < a ? undefined : t < a + 0.3 ? pk : t < b - 0.35 ? [90, 620] : t < b ? pk : undefined;
					const has = t > a + 0.25 && t < b - 0.05;
					return <Dasha x={620} y={GY + 120} t={t} expr={t > T(212) ? 'sad' : 'calm'} mouth={0} look={t > T(209) && t < T(212) ? 1 : t > a + 0.4 && t < b - 0.3 ? 0.4 : -1} tilt={t > a + 0.4 && t < b - 0.3 ? 6 : 0}
						reachL={[-260, 1350]} reachR={r} holdL={{node: cup(t), grip: 'cup', w: 22, sw: 1}}
						holdR={has ? {node: <g transform="translate(0 -18) scale(0.8)"><Phone c="#f2b8c8" t={t} /></g>, grip: 'palm', w: 21, rot: 4} : undefined} />;
				})()}
				<ellipse cx={360} cy={GY + 40} rx={110} ry={20} fill="#000" opacity={0.08} />
			</g>
		),
		over: (t) => <g><Cap t={t} at={T(203)} text="УТРО" until={T(206)} /><Tx x={360} y={1330} s={70} c="#8a7aa0" op={kf(t, [[T(207), 0], [T(207) + 0.3, 0.8]])}>?</Tx></g>,
	},
	/* 19. school: his desk is empty */
	{
		t0: T(214) - 0.1,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.0], [4.6, 1.1]])],
		draw: (t) => (
			<g>
				<Corridor sign="9 «А»" />
				<Dasha x={330} y={GY + 120} t={t} expr={t > T(220) ? 'shock' : 'calm'} mouth={0} look={1} lean={t < T(219) ? 6 : 0} />
			</g>
		),
		over: (t) => (
			<g opacity={kf(t, [[T(219), 0], [T(219) + 0.2, 1]])}>
				<R x={480} y={1180} w={560} h={220} f="#fffaf2" r={50} />
				<path d="M 600 1395 L 560 1470 L 660 1398 Z" fill="#fffaf2" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				<Tx x={760} y={1270} s={52}>Тим? Заболел.</Tx>
				<Tx x={760} y={1340} s={40} c="#5a4a6a">Промок под дождём</Tx>
			</g>
		),
	},
	{
		t0: T(225) - 0.1,
		cam: (lt) => [540, 760, kf(lt, [[0, 2.0], [1.4, 2.15]])],
		draw: (t) => (
			<g>
				<Corridor sign="9 «А»" />
				<Dasha x={540} y={GY + 120} t={t} expr="sad" mouth={0} look={-0.6} tilt={-5} />
			</g>
		),
		over: (t) => (
			<g opacity={kf(t, [[T(225), 0], [T(225) + 0.25, 1]])}>
				<circle cx={820} cy={420} r={170} fill="#c8d4e8" stroke={OL} strokeWidth={8} />
				<g transform="translate(820 420) scale(0.42) translate(-340 -1000)"><Street t={t} /><path d="M 300 990 Q 340 980 380 1000 L 380 1100 Q 340 1090 300 1100 Z" fill="#4a6aa0" /></g>
				<circle cx={820} cy={420} r={170} fill="none" stroke={OL} strokeWidth={8} />
			</g>
		),
	},
	/* 20. classroom: the friend asks; "он меня вообще бесит"; potatoes on the margins */
	{
		t0: T(228) - 0.1,
		cam: (lt) => [540, 1040, kf(lt, [[0, 1.3], [4.2, 1.4]])],
		draw: (t) => (
			<g>
				<Corridor sign="9 «Б»" />
				<Dasha x={640} y={GY + 120} t={t} expr={t > T(232) ? 'blush' : 'sad'} look={-1} tilt={t > T(233) ? -6 : 0} {...(t > T(233) ? CROSS : {})} />
				{/* the friend, from behind */}
				<g transform="translate(300 1280)">
					<ellipse cx={0} cy={420} rx={220} ry={260} fill="#bfe8cc" stroke={OL} strokeWidth={8} />
					<circle cx={0} cy={0} r={190} fill="#7a4a3a" stroke={OL} strokeWidth={8} />
					<path d="M -60 150 Q 0 260 60 150" fill="#7a4a3a" stroke={OL} strokeWidth={8} />
					<circle cx={-120} cy={-130} r={50} fill="#f6c6d8" stroke={OL} strokeWidth={6} />
				</g>
				<Desk x={540} y={1760} />
			</g>
		),
	},
	{
		t0: T(237) - 0.1,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#e8c8a0" />
				<g transform="rotate(-3 540 960)">
					<R x={120} y={260} w={840} h={1400} f="#fffaf2" r={8} />
					{Array.from({length: 26}).map((_, r) => <line key={r} x1={120} y1={300 + r * 52} x2={960} y2={300 + r * 52} stroke="#bcd4ec" strokeWidth={2} />)}
					{Array.from({length: 16}).map((_, c) => <line key={c} x1={120 + c * 52} y1={260} x2={120 + c * 52} y2={1660} stroke="#bcd4ec" strokeWidth={2} />)}
					<line x1={860} y1={260} x2={860} y2={1660} stroke="#f0a0a0" strokeWidth={4} />
					{['x² + 5x − 6 = 0', 'D = 25 + 24 = 49', 'x₁ = 1, x₂ = −6'].map((l, i) => <text key={i} x={180} y={420 + i * 110} fontFamily="'Comic Sans MS', cursive" fontSize={54} fill="#3a4a8a">{l}</text>)}
					{[[910, 420], [910, 640], [910, 860], [910, 1080], [910, 1300], [600, 1250]].map(([x, y], i) => t > T(240) + i * 0.25 && (
						<g key={i} transform={`translate(${x} ${y}) rotate(${(i % 2 ? 1 : -1) * 10})`}>
							<path d="M -30 -40 C -60 -40 -60 10 -40 30 C -20 50 30 50 40 20 C 50 -10 30 -44 -30 -40 Z" fill="#f2d8a8" stroke="#3a4a8a" strokeWidth={5} />
							<circle cx={-12} cy={-4} r={4} fill="#3a4a8a" /><circle cx={12} cy={-4} r={4} fill="#3a4a8a" />
							<path d="M -8 14 q 8 6 16 0" stroke="#3a4a8a" strokeWidth={4} fill="none" />
						</g>
					))}
				</g>
			</g>
		),
	},
	/* 21. at his door with oranges */
	{
		t0: T(244) - 0.1,
		cam: (lt) => [720, 1100, kf(lt, [[0, 1.2], [5.8, 1.3]])],
		draw: (t) => {
			const open = ramp(t, T(257), T(258) + 0.2);
			return (
				<g>
					<FlatLanding />
					{open > 0 && (
						<g>
							<rect x={672} y={702} width={286} height={898} fill="#3a2e3a" />
							<rect x={672} y={702} width={286} height={898} fill="#f6e0c0" opacity={0.25} />
							<path d={`M 958 702 L ${958 + open * 90} 680 L ${958 + open * 90} 1620 L 958 1600 Z`} fill="#c99c78" stroke={OL} strokeWidth={6} />
							{/* mom: only her arm and apron edge in the doorway */}
							<path d="M 958 1000 Q 930 1060 920 1200 L 958 1200 Z" fill="#f2b8c8" stroke={OL} strokeWidth={6} />
							<path d="M 900 1040 q 30 -20 58 0 L 958 1100 q -30 10 -58 0 Z" fill="#f9dcca" stroke={OL} strokeWidth={5} />
						</g>
					)}
					<Dasha x={470} y={GY + 120} t={t} expr={t > T(261) ? 'shock' : 'blush'} look={1} reachL={[-200, 1400]} reachR={[330, 1480]}
						holdR={{node: <g transform="translate(0 -8)"><BagHeld sw={Math.sin(t * 2.4)} /></g>, sw: 3 + (t > T(261) && t < T(261) + 0.6 ? 6 * Math.exp(-(t - T(261)) * 4) : 0)}} />
				</g>
			);
		},
		over: (t) => (
			<g>
				<Drop x={600} y={620} t={t} at={T(253)} until={T(257)} />
				<g opacity={kf(t, [[T(261), 0], [T(261) + 0.2, 1]])}>
					<R x={560} y={200} w={500} h={190} f="#fffaf2" r={50} />
					<path d="M 900 385 L 960 460 L 850 388 Z" fill="#fffaf2" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
					<Tx x={810} y={280} s={48}>Ой! Ты та самая</Tx>
					<Tx x={810} y={345} s={48}>Даша?</Tx>
				</g>
			</g>
		),
	},
	{
		t0: T(266) - 0.1,
		cam: (lt) => [540, 760, kf(lt, [[0, 2.0], [1, 2.1]])],
		draw: (t) => (
			<g>
				<FlatLanding />
				<Dasha x={540} y={GY + 120} t={t} expr="shock" look={0.3} />
			</g>
		),
		over: (t) => <Bang x={820} y={420} t={t} at={T(266)} text="?!" c="#f6c6d8" />,
	},
	/* 22. Tim in dinosaur pyjamas behind mom; tries to hide; the coat rack falls */
	{
		t0: T(268) - 0.1,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.1], [6.2, 1.18]])],
		draw: (t) => {
			const hide = ramp(t, T(278), T(279) + 0.2);
			// falls faster and faster, hits the floor and bounces twice
			const tf = T(281) - 0.1, th = T(281) + 0.22;
			const ang = t < tf ? 0 : t < th ? 74 * Math.pow((t - tf) / (th - tf), 2) : 74 - 11 * Math.exp(-(t - th) * 6) * Math.abs(Math.sin((t - th) * 13));
			const fall = ang / 70;
			return (
				<g>
					<rect width={1080} height={1920} fill="#f4e4d0" />
					<R x={-10} y={1000} w={1100} h={600} f="#e8d0b8" sw={0} />
					<g transform="translate(180 300)"><R x={0} y={0} w={200} h={260} f="#c9e2f4" r={4} /><path d="M 100 60 l 30 60 l -60 0 z" fill="#8ac0a0" /></g>
					<R x={-10} y={GY} w={1100} h={400} f="#d4a884" />
					<Tim x={540 + hide * 260} y={GY + 110} t={t} o={{...TIM_WEAR.pajama, pattern: 'dino', accent: '#7fc49a'}} expr="shock" mouth={0} look={-0.4} lean={hide * 8} reachR={t < T(278) ? [200, 180] : [600, 1200]} />
					{t < T(279) && (() => { const [hx, hy] = wrapFwd(at('boy', 540 + hide * 260, GY + 110, 0.25, 0, 230), 540 + hide * 260, GY + 110, hide * 8, t, 2.1); return <g transform={`rotate(${10 + hide * 8} ${hx} ${hy})`}><rect x={hx - 4} y={hy - 4} width={70} height={12} rx={6} fill="#e8f4fc" stroke={OL} strokeWidth={4} /><rect x={hx + 46} y={hy - 2} width={20} height={8} rx={4} fill="#e84a5a" /></g>; })()}
					{/* coat rack */}
					<g transform={`rotate(${ang} 900 ${GY})`}>
						<R x={890} y={700} w={20} h={GY - 700} f="#8a6a52" sw={4} />
						<path d="M 900 720 l -60 -30 M 900 720 l 60 -30 M 900 760 l -70 10 M 900 760 l 70 10" stroke={OL} strokeWidth={8} />
						<path d="M 840 690 Q 800 760 820 900 L 880 900 Q 870 780 860 700 Z" fill="#9ac0e8" stroke={OL} strokeWidth={5} />
						<path d="M 960 690 Q 1000 780 980 880 L 930 880 Q 950 760 940 700 Z" fill="#f2b8c8" stroke={OL} strokeWidth={5} />
						{t < th && <circle cx={840} cy={680} r={34} fill="#e8b04a" stroke={OL} strokeWidth={5} />}
					</g>
					{/* the hat flies off and rolls */}
					{t >= th && (() => { const k = t - th; return <g transform={`translate(${Math.min(1060, 1040 + k * 60)} ${GY - 34 - Math.abs(Math.sin(k * 9)) * 60 * Math.exp(-k * 4)}) rotate(${k * 300})`}><circle r={34} fill="#e8b04a" stroke={OL} strokeWidth={5} /><path d="M -20 -10 q 20 -16 40 0" stroke={OL} strokeWidth={4} fill="none" /></g>; })()}
					{t >= th && t < th + 0.6 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={980 + i * 18 + (t - th) * (i - 2) * 160} cy={GY - 10 - (t - th) * 120 + (t - th) * (t - th) * 500} r={6} fill="#d8c4a8" stroke={OL} strokeWidth={2} />)}
					{/* mom: apron and arm at the left edge, too tall for the frame */}
					<path d="M -20 700 L 220 700 L 260 1600 L -20 1600 Z" fill="#f2b8c8" stroke={OL} strokeWidth={6} />
					<path d="M 40 900 L 200 900 L 220 1400 L 30 1400 Z" fill="#fffaf2" stroke={OL} strokeWidth={5} />
					<path d="M 200 720 Q 280 900 260 1000 L 220 1000 Q 230 900 180 760 Z" fill="#f2b8c8" stroke={OL} strokeWidth={5} />
				</g>
			);
		},
		over: (t) => <g><Bang x={900} y={600} t={t} at={T(281)} until={T(283)} text="БДЫЩ!" c="#fff2a8" /><Drop x={680} y={640} t={t} at={T(277)} until={T(281)} /></g>,
	},
	/* 23. "Апельсины. Домашка. Выздоравливай. Всё." */
	{
		t0: T(283) - 0.1,
		cam: (lt) => [600, 1050, kf(lt, [[0, 1.3], [2.8, 1.4]])],
		draw: (t) => {
			const push = ramp(t, T(283), T(283) + 0.3);
			const run = ramp(t, T(286) + 0.2, T(287) + 0.1);
			const dx = 470 - run * 700;
			const rel = T(286) + 0.15;
			const out = t > T(283) + 0.15 && t < rel + 0.05;
			const pr = palmScreen({who: 'girl', x: 470, y: GY + 120, t: rel, lean: 0}, 1, [700, 1300]);
			const fall = clamp((t - rel) / 0.28);
			const by = pr[1] - 8 + fall * fall * (GY + 40 - 108 - (pr[1] - 8));
			const land = t - rel - 0.28;
			return (
				<g>
					<FlatLanding />
					<rect x={672} y={702} width={286} height={898} fill="#3a2e3a" />
					<path d="M 958 702 L 1048 680 L 1048 1620 L 958 1600 Z" fill="#c99c78" stroke={OL} strokeWidth={6} />
					<Dasha x={dx} y={GY + 120} walk={stepPh(t, T(286) + 0.2, T(287) + 0.1, 3)} t={t} expr="blush" look={1} tilt={-8} lean={run * -10} reachR={out ? [700, 1300] : [260, 1300]}
						holdR={t < rel ? {node: <g transform="translate(0 -8)"><BagHeld sw={push} /></g>, sw: out ? 1 : 3} : undefined} />
					{t >= rel && <g transform={`translate(${pr[0]} ${by}) ${land > 0 ? `translate(0 108) scale(${1 + 0.12 * Math.exp(-land * 8) * Math.abs(Math.cos(land * 20))} ${1 - 0.12 * Math.exp(-land * 8) * Math.abs(Math.cos(land * 20))}) translate(0 -108)` : ''}`}><BagHeld /></g>}
				</g>
			);
		},
		over: (t) => <Blush x={540} y={760} w={40} op={0.5} />,
	},
	/* 24. on the stairs: palms on hot cheeks, "Та самая." */
	{
		t0: T(287) - 0.1,
		cam: (lt) => [540, kf(lt, [[0, 1100], [3.4, 820]]), kf(lt, [[0, 1.1], [3.4, 1.7]])],
		draw: (t) => (
			<g>
				<FlatLanding />
				<Dasha x={300} y={GY + 120} t={t} expr={t > T(295) - 0.2 ? 'happy' : 'blush'} look={0.4} tilt={t > T(295) ? 8 : 0} {...(t > T(291) ? CHEEKS : {})} />
			</g>
		),
		over: (t) => <g><Hearts x={420} y={760} t={t} at={T(295)} n={6} /></g>,
	},
	/* 25. his room: the note in the bag */
	{
		t0: T(297) - 0.1,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#c8d8f0" />
				{Array.from({length: 20}).map((_, i) => <path key={i} d={STAR} transform={`translate(${(i * 197) % 1080} ${(i * 331) % 1920}) scale(1.2)`} fill="#fff" opacity={0.5} />)}
				<g transform="translate(540 940)"><Note lines={['Не болей.', 'Мне без тебя скучно', 'ездить. Не придумывай', 'ничего. Д.']} w={860} rot={3} /></g>
				<Orange x={200} y={1600} /><Orange x={300} y={1660} /><Orange x={860} y={1620} />
			</g>
		),
	},
	{
		t0: T(309) - 0.1,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.1], [2, 1.2]])],
		draw: (t) => {
			const flop = ramp(t, T(311), T(312) + 0.3);
			return (
				<g>
					<FlatRoom night />
					<rect width={1080} height={1920} fill="#6a8ad0" opacity={0.18} />
					<g transform={`rotate(${flop * -70} 760 ${GY})`}>
						<Tim x={760} y={GY + 110} t={t} o={{...TIM_WEAR.pajama, pattern: 'dino', accent: '#7fc49a'}} expr="blush" look={0.3} reachL={[-170, 1000]} reachR={[170, 1000]} elbowL={[-470, 1250]} elbowR={[470, 1250]}
							holdL={{grip: 'pinch'}} holdR={{grip: 'pinch', node: span((L) => <g transform={`translate(0 -14) scale(${(L + 30) / 600})`}><Note lines={['Не болей.', 'Д.']} w={600} rot={0} /></g>)}} />
					</g>
				</g>
			);
		},
		over: (t) => <Hearts x={700} y={900} t={t} at={T(310)} n={7} />,
	},
	/* 26. night: her gallery, then the chat */
	{
		t0: T(313) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const sel = t > T(317);
			return (
				<PhoneFrame bg="#3a3460" time="21:40" dark c="#c9b6ea">
					<rect width={708} height={1448} fill="#1e1a2a" />
					<Tx x={354} y={110} s={40} c="#fffaf2">Фото</Tx>
					{Array.from({length: 24}).map((_, i) => {
						const x = 14 + (i % 3) * 230, y = 160 + Math.floor(i / 3) * 230 - kf(t, [[T(313), 0], [T(317), 300]]);
						const isP = i === 7;
						return (
							<g key={i}>
								<rect x={x} y={y} width={220} height={220} fill={['#c9b6ea', '#f6c6d8', '#bfe8cc', '#fff2a8', '#9ac0e8', '#e8c8a0'][i % 6]} />
								{isP && <g><rect x={x} y={y} width={220} height={220} fill="#e4eaf0" /><path d={`M ${x + 80} ${y + 50} C ${x + 50} ${y + 60} ${x + 50} ${y + 140} ${x + 100} ${y + 160} C ${x + 160} ${y + 170} ${x + 170} ${y + 90} ${x + 140} ${y + 60} C ${x + 120} ${y + 40} ${x + 90} ${y + 44} ${x + 80} ${y + 50}`} stroke="#fff" strokeWidth={10} fill="none" />{sel && <rect x={x} y={y} width={220} height={220} fill="none" stroke="#f08aa8" strokeWidth={10} />}</g>}
							</g>
						);
					})}
				</PhoneFrame>
			);
		},
	},
	{
		t0: T(321) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const reveal = t > T(337);
			const sent = t > T(336);
			const n = Math.round(kf(t, [[T(324), 0], [T(334) + 0.4, 62]]));
			const txt = 'он сегодня в пижаме с динозаврами 😭 и он опять меня рисовал'.slice(0, n);
			const lines = [txt.slice(0, 22), txt.slice(22, 44), txt.slice(44)].filter((l) => l.length);
			return (
				<PhoneFrame bg="#3a3460" tilt={reveal ? Math.sin(t * 30) * 0.6 : 0} c="#c9b6ea">
					<rect width={708} height={1448} fill="#f4f0ea" />
					<g transform={reveal ? `translate(${354 * (1 - 1.25)} 0) scale(1.25)` : undefined}>
						<ChatTop name="Тим" sub={t > T(352) - 0.1 ? 'печатает…' : 'в сети'} c="#9ac0e8" />
					</g>
					<Bubble y={250} text={['спасибо за апельсины 🍊']} time="18:12" av="Т" avC="#9ac0e8" />
					<Bubble y={400} text={['пожалуйста. это просто', 'домашка']} me time="18:15" read />
					{sent && <Bubble y={620} text={['он сегодня в пижаме с', 'динозаврами 😭 и он опять', 'меня рисовал']} me read={t > T(346)} time="21:47" />}
					{!sent && (
						<g>
							<rect x={0} y={810} width={708} height={200} fill="#efe6f6" />
							<R x={20} y={830} w={560} h={160} f="#fff" r={40} sw={3} />
							{lines.map((l, i) => <Tx key={i} x={50} y={880 + i * 44} s={34} a="start">{l}</Tx>)}
							{n > 0 && n < 62 && Math.floor(t * 3) % 2 === 0 && <rect x={50 + (lines[lines.length - 1]?.length ?? 0) * 17} y={850 + (lines.length - 1) * 44} width={4} height={40} fill="#7a5aa8" />}
							<circle cx={640} cy={910} r={50} fill="#9a7ad8" stroke={OL} strokeWidth={4} />
							<path d="M 620 885 L 670 910 L 620 935 L 630 910 Z" fill="#fff" />
							<Keyboard y={1010} hit={n > 0 && n < 62 ? (n * 7) % 31 : -1} />
						</g>
					)}
					{reveal && <rect x={0} y={0} width={708} height={180} fill="#e84a5a" opacity={0.25 + 0.15 * Math.sin(t * 12)} />}
				</PhoneFrame>
			);
		},
		over: (t) => <g><Bang x={900} y={300} t={t} at={T(338)} until={T(342)} text="!!" c="#f6c6d8" /></g>,
	},
	/* 27. panic, "Прочитано", hiding under the blanket */
	{
		t0: T(342) - 0.1,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.6], [2, 1.7]])],
		draw: (t) => (
			<g>
				<FlatRoom night />
				<Dasha x={540} y={GY + 120} t={t} o={DASHA_WEAR.pajama} expr="shock" mouth={0.8} look={0} reachL={[-200, 400]} reachR={[200, 400]} elbowL={[-420, 1100]} elbowR={[420, 1100]} tilt={Math.sin(t * 20) * 3} />
			</g>
		),
		over: (t) => <g><Drop x={720} y={600} t={t} at={T(342)} /><Drop x={380} y={640} t={t} at={T(343)} /></g>,
	},
	{
		t0: T(346) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<PhoneFrame bg="#3a3460" c="#c9b6ea">
				<rect width={708} height={1448} fill="#f4f0ea" />
				<ChatTop name="Тим" sub="в сети" c="#9ac0e8" />
				<g transform={`translate(354 900) scale(${kf(t, [[T(346), 1.6], [T(346) + 0.3, 1.25]])}) translate(-354 -900)`}>
					<Bubble y={760} text={['он сегодня в пижаме с', 'динозаврами 😭 и он опять', 'меня рисовал']} me read time="21:47" />
				</g>
				<Tx x={354} y={1200} s={60} c="#5a8ad0">Прочитано ✓✓</Tx>
			</PhoneFrame>
		),
	},
	{
		t0: T(347) - 0.1,
		cam: (lt) => [700, 1300, kf(lt, [[0, 1.35], [2.4, 1.45]])],
		draw: (t) => {
			const sq = 1 + Math.sin(t * 9) * 0.02;
			return (
				<g>
					<FlatRoom night />
					<g transform={`translate(860 1320) scale(1 ${sq})`}>
						<path d="M -280 160 Q -300 -40 -140 -120 Q 0 -180 140 -110 Q 300 -30 280 160 Z" fill="#f6c6d8" stroke={OL} strokeWidth={8} />
						{[[-150, 0], [0, -60], [140, 20], [-40, 90], [180, 110]].map(([x, y], i) => <path key={i} d={HEART} transform={`translate(${x} ${y}) scale(1.1)`} fill="#f08aa8" />)}
					</g>
				</g>
			);
		},
	},
	/* 28. "Тим печатает…" + her eye from under the blanket */
	{
		t0: T(352) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<PhoneFrame bg="#3a3460" c="#c9b6ea" time="21:48">
				<rect width={708} height={1448} fill="#f4f0ea" />
				<ChatTop name="Тим" sub="печатает…" c="#9ac0e8" />
				<Bubble y={420} text={['он сегодня в пижаме с', 'динозаврами 😭 и он опять', 'меня рисовал']} me read time="21:47" />
				<R x={30} y={800} w={200} h={100} f="#fff" r={40} sw={3} />
				{[0, 1, 2].map((i) => <circle key={i} cx={80 + i * 50} cy={850 - Math.max(0, Math.sin(t * 8 - i * 0.8)) * 16} r={14} fill="#8a7aa0" />)}
			</PhoneFrame>
		),
		over: (t) => (t > T(354) && t < T(355) ? (
			<g>
				<rect width={1080} height={1920} fill="#2a2440" />
				<path d="M -100 1920 L -100 900 Q 540 700 1180 900 L 1180 1920 Z" fill="#f6c6d8" stroke={OL} strokeWidth={10} />
				<ellipse cx={540} cy={860} rx={150} ry={110} fill="#fffaf2" stroke={OL} strokeWidth={8} />
				<circle cx={560 + Math.sin(t * 3) * 20} cy={870} r={60} fill="#8a5ab8" stroke={OL} strokeWidth={6} />
				<circle cx={580} cy={850} r={18} fill="#fff" />
				<path d="M 380 900 Q 540 760 700 900" fill="none" stroke={OL} strokeWidth={12} />
			</g>
		) : null),
	},
	/* 29. ЧАСТЬ 2? and the bot card */
	{
		t0: T(356) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#2a1c28" />
				{Array.from({length: 16}).map((_, i) => <path key={i} d={HEART} transform={`translate(${(i * 233) % 1080} ${(i * 397 + t * 40) % 1920}) scale(1.4)`} fill="#f08aa8" opacity={0.25} />)}
				<Tx x={540} y={900} s={180} c="#f6a8c8" op={kf(t, [[T(356), 0], [T(356) + 0.3, 1]])}>ЧАСТЬ 2?</Tx>
				{t > T(362) - 0.1 && (
					<g opacity={kf(t, [[T(362) - 0.1, 0], [T(362) + 0.2, 1]])}>
						<R x={140} y={1080} w={800} h={300} f="#fffaf2" r={40} />
						<circle cx={270} cy={1230} r={90} fill="#2aa0d8" stroke={OL} strokeWidth={6} />
						<path d="M 220 1230 L 320 1185 L 300 1290 L 270 1250 Z" fill="#fff" />
						<Tx x={390} y={1210} s={60} a="start">Ares VPN бот</Tx>
						<Tx x={390} y={1280} s={44} a="start" c="#2a80c0">@Aress_vpn_bot</Tx>
					</g>
				)}
			</g>
		),
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

/* subtitles: narrator white, Dasha pink, Tim's lines light blue */
type SW = {text: string; start: number; end: number; c: string};
const PHRASES: SW[][] = (() => {
	const out: SW[][] = [];
	let cur: SW[] = [];
	WORDS.forEach(([w, a, b, spk], i) => {
		const c = spk === 'd' ? '#ffb8d2' : spk === 't' ? '#a8d4ff' : '#fffbee';
		const prev = WORDS[i - 1];
		if (cur.length && prev && prev[3] !== spk) {
			out.push(cur);
			cur = [];
		}
		cur.push({text: w.replace(/[«»]/g, ''), start: a, end: b, c});
		if (i === WORDS.length - 1 || /[.?!:…»]$/.test(w) || cur.length >= 4) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const HOT: Record<string, string> = {ненавидит: '#ff6a7a', компот: '#ffb070', лужу: '#9ad0ff', зонт: '#9ad0ff', какао: '#e8b48a', картошку: '#ffd27a', картошке: '#ffd27a', динозаврами: '#8ee0a8', прочитано: '#ff6a7a', самая: '#ffb8d2'};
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
				return (
					<span key={i} style={{color: w.c === '#fffbee' ? HOT[key] ?? w.c : w.c, opacity: t >= w.start ? 1 : 0.6, WebkitTextStroke: '10px #2a1424', paintOrder: 'stroke fill'}}>
						{w.text.toUpperCase()}
					</span>
				);
			})}
		</div>
	);
};

export const Zont1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont1.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 16} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{drawSmooth(shot, t)}</g>
				{!shot.screen && <Vig />}
				{shot.over?.(t, lt)}
				<CutFlash t={t} at={shot.t0} />
			</svg>
			<Subs t={t} y={shot.screen ? 1740 : 1500} />
		</AbsoluteFill>
	);
};
