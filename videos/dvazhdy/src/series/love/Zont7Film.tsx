import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, DASHA_WEAR, FigOutfit, TIM_FIG, TIM_WEAR} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './zont7_words.json';
import {Bubble, ChatTop, GY, HEART, OL, PhoneFrame, R, STAR, Tx, Cocoa} from './ZontSets';

/* «Один зонт», серия 7 «Палата номер семь». Рассказчик Kup; Даша d, Тим t, Лёва l, Соня s. */
export const ZONT7_SECONDS = data.total;
const TOTAL = data.total;
type Wd = [string, number, number, string, number];
const LINES = (data as unknown as {lines: [string, string, number, number][]}).lines;
/** start / end of script line i (tts_peres1/lines.txt) */
const L = (i: number) => LINES[i][2];
const LE = (i: number) => LINES[i][3];
const WORDS = data.words as unknown as Wd[];
const T = (i: number) => WORDS[i][1];
const E = (i: number) => WORDS[i][2];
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
const IMPACTS = (): [number, number][] => [[WS(4, 7) - 0.05, 0.4], [L(33) + 0.15, 0.15]];
const damp = (t: number, t0: number, f = 26, d = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));
const quake = (t: number) => IMPACTS().reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 9), 0);

/* figure units -> screen */
const at = (who: 'girl' | 'boy', x: number, y: number, s: number, u: number, v: number, base = 3610): [number, number] => [x + u * s, y + (v - base) * s];
/* ---------- characters ---------- */
/* a held prop. node is drawn in "prop space": screen px of a figure at s = 0.25, origin = centre of the palm,
   turned by rot (+ follow x the forearm angle). grip = how the fingers close on it (drawn by us, the figure's own
   open hand is hidden on that arm). w = half width of the held thing (palm / cup grips put thumb and fingers on its edges). */
type Grip = 'fist' | 'palm' | 'cup' | 'pinch';
type Hold = {node?: React.ReactNode | ((o: {other: [number, number]}) => React.ReactNode); grip?: Grip; rot?: number; follow?: number; w?: number; sw?: number};
type FP = {x: number; y: number; s?: number; o?: FigOutfit; expr?: string; look?: number; tilt?: number; t: number; mouth?: number; armL?: [number, number]; armR?: [number, number];
	reachL?: [number, number]; reachR?: [number, number]; elbowL?: [number, number]; elbowR?: [number, number]; lean?: number; seed?: number; holdL?: Hold; holdR?: Hold; walk?: number; sit?: number; sitKind?: 'bench' | 'ground'; sitSide?: -1 | 1; spk?: string; id?: CastId; eyes?: 'closed'; shadow?: boolean};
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
const Fig: React.FC<FP & {who: 'girl' | 'boy'}> = ({who, x, y, s = 0.25, o, expr = 'calm', look = 0, tilt = 0, t, mouth, lean: lean0 = 0, seed = 0, walk, sit = 0, sitKind = 'bench', sitSide = 1, spk, id, shadow = true, reachL, reachR, elbowL, elbowR, armL, armR, holdL, holdR}) => {
	const wp = walkPose(walk);
	const lean = lean0 + wp.sway;
	const sp = spk ?? (who === 'girl' ? 'd' : 't');
	const m = mouth ?? mouthAt(t, sp);
	const talk = talking(t, sp);
	const C = id ? CAST[id] : undefined;
	const ex = (m !== undefined && expr === 'calm' ? 'talk' : expr) as 'calm';
	// body: slow weight shift; head: its own sway plus nods while speaking
	const shift = Math.sin(t * 1.1 + seed) * 4;
	const headTilt = tilt + Math.sin(t * 0.8 + seed) * 2 + (talk ? Math.sin(t * 5.5) * 3 : 0);
	const rL = armL ? undefined : reachL ?? rest(who, -1, t + seed);
	const rR = armR ? undefined : reachR ?? rest(who, 1, t + seed);
	const eL = rL ? elbowL ?? elbowOf(who, -1, rL) : undefined;
	const eR = rR ? elbowR ?? elbowOf(who, 1, rR) : undefined;
	const oo = o ?? C?.o ?? (who === 'girl' ? DASHA_FIG : TIM_FIG);
	const hs = who === 'girl' ? 1.6 : 1.5;
	const fig = (handS: number) => (
		<AnimeFig who={who} x={x} y={y} s={s} o={oo} t={t + seed} expr={ex} look={look} tilt={headTilt} mouth={m} handS={handS}
			armL={armL} armR={armR} reachL={rL} reachR={rR} elbowL={eL} elbowR={eR} walk={walk} walkSway={false} sit={sit} sitKind={sitKind} sitSide={sitSide} lk={C?.lk} dims={C?.dims}
			speak={mouth === undefined ? m !== undefined : undefined} />
	);
	const D = handDims(who, oo);
	const br = Math.sin((t + seed) * 2.3) * 1.2 - wp.bob + (sit ? animeSit(who, sitKind).drop * clamp(sit) : 0);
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
			{frames.map(({q, grip, base}) => <g key={`b${q.sd}`} transform={`${base} rotate(${q.deg})`}><HandBack F={F} sd={q.sd} grip={grip} pc={pc} /></g>)}
			{frames.map(({q, h, prot, base, other}) => h.node ? <g key={`p${q.sd}`} transform={`${base} rotate(${prot})`}>{typeof h.node === 'function' ? h.node({other}) : h.node}</g> : null)}
			{frames.map(({q, h, grip, prot, ts, ps, base}) => <g key={`f${q.sd}`} transform={`${base} rotate(${prot})`}><HandFront F={F} grip={grip} w={h.w ?? 6} ts={ts} ps={ps} /></g>)}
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
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; screen?: boolean};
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
/* a thrown thing: from p0 to p1 over [a, b] with a hop of height h */
const fly = (t: number, a: number, b: number, p0: [number, number], p1: [number, number], h: number): [number, number, number] => {
	const k = clamp((t - a) / (b - a));
	return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k - h * 4 * k * (1 - k), k];
};

/* ================= «Один зонт» 7 ================= */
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


/* a speaking gesture of the near hand */
const gest = (who: 'girl' | 'boy', t: number, k = 1, sd = 1): Partial<FP> => (sd > 0 ? {reachR: [who === 'girl' ? 400 : 440, 1060 - 150 * k + 40 * Math.sin(t * 4)]} : {reachL: [who === 'girl' ? -400 : -440, 1060 - 150 * k + 40 * Math.sin(t * 4 + 1)]});
/* hand on the back of the head (awkward) */
const SCRATCH_R: Partial<FP> = {reachR: [260, -60], elbowR: [520, 520]};
/* both hands cover the mouth / cheeks */
const FACEPALM: Partial<FP> = {reachL: [-60, 160], elbowL: [-420, 900]};
/* ================= «Один зонт» 7: props and sets ================= */
const D7 = 'dashaSch' as CastId, T7 = 'timSch' as CastId, S7 = 'sonyaT' as CastId, L7 = 'lyova' as CastId;
const rnd7 = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/* outfits of this episode */
const DW = DASHA_WEAR.winter; // lilac puffer, the jacket she took in ep. 6
const TIM_OUT: FigOutfit = {...TIM_FIG, shoeKind: 'slipper', shoe: '#f4f0ea', shoeSh: '#d8d0c4'}; // hoodie, no shoes: socks
const TIM_PJ = TIM_WEAR.pajama;
const SONYA_W: FigOutfit = {kind: 'puffer', top: '#f6a8c0', topSh: '#e48aa6', scarf: '#fff2b8', hat: '#fff2b8', mitt: '#fff2b8', pants: '#f4e08a', pantsSh: '#e0c86a', shoeKind: 'boot', shoe: '#c8384a', shoeSh: '#a82a3a'};
const SONYA_IN: FigOutfit = {...SONYA_W, hat: undefined};
const LYOVA_W: FigOutfit = {kind: 'sweater', top: '#f6d06a', topSh: '#e4b84a', accent: '#e85a4a', bottom: 'pants', pants: '#6a9ad0', pantsSh: '#5682bc', shoeKind: 'boot', shoe: '#e85a4a', shoeSh: '#c4463a'};
const DASHA_IN: FigOutfit = DASHA_WEAR.sweater;

/* the album as a held thing: closed (navy, worn) or open */
const AlbumT: React.FC<{open?: number}> = ({open = 0}) => (
	<g>
		{open < 0.5 ? (
			<g><R x={-70} y={-50} w={140} h={100} f="#3e4a72" r={6} sw={5} s={OL} /><rect x={-70} y={-50} width={14} height={100} fill="#2c3656" /><path d="M -40 -20 L 50 -20 M -40 0 L 30 0" stroke="#56608a" strokeWidth={4} /></g>
		) : (
			<g><R x={-130} y={-50} w={260} h={100} f="#fffaf2" r={6} sw={5} s={OL} /><line x1={0} y1={-50} x2={0} y2={50} stroke="#d8ccb8" strokeWidth={6} /><path d="M -100 -20 q 30 -20 60 0 M -100 10 l 70 0" stroke="#9a90b8" strokeWidth={3} fill="none" /></g>
		)}
	</g>
);
/* the last page: empty (drawn = how much of Tim's sketch is there, hidden from us by his hand) */
const EmptyPage: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#2e3656" />
		{Array.from({length: 30}).map((_, i) => <circle key={i} cx={rnd7(i) * 1080} cy={(rnd7(i + 50) * 1920 + t * 60 * (0.5 + rnd7(i + 9))) % 1920} r={3 + rnd7(i + 3) * 4} fill="#fffaf2" opacity={0.35} />)}
		<g transform={`translate(540 900) rotate(${-2 + Math.sin(t * 0.6) * 0.3})`}>
			<R x={-430} y={-560} w={860} h={1120} f="#fffaf2" r={10} sw={10} s={OL} />
			<line x1={-430} y1={-560} x2={-430} y2={560} stroke="#d8ccb8" strokeWidth={30} />
			<rect x={-300} y={-380} width={600} height={640} fill="none" stroke="#e8dfcc" strokeWidth={6} strokeDasharray="24 18" />
		</g>
	</g>
);
/* falling snow over a set */
const Snow: React.FC<{t: number; n?: number; k?: number}> = ({t, n = 70, k = 1}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const sp = 60 + rnd7(i) * 70;
			const y = ((rnd7(i + 7) * 2200 + t * sp * k) % 2300) - 300;
			const x = -300 + rnd7(i + 3) * 1700 + Math.sin(t * 0.9 + i) * 26;
			return <circle key={i} cx={x} cy={y} r={4 + rnd7(i + 11) * 6} fill="#ffffff" opacity={0.85} />;
		})}
	</g>
);
/* evening yard in winter: Tim's block with the entrance (right), a lamp, an ice slide in the middle, snow */
const DOOR7 = {x: 900, w: 220, h: 400};
const SLIDE_X = 560;
const WinterYard: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={-500} y={-300} width={2600} height={GY} fill="#1d2b4f" />
		{Array.from({length: 24}).map((_, i) => <circle key={i} cx={-400 + rnd7(i + 40) * 1900} cy={-200 + rnd7(i + 80) * 700} r={2 + rnd7(i) * 3} fill="#fffaf2" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
		{/* far blocks */}
		<rect x={-500} y={560} width={760} height={GY - 560} fill="#2c3a62" />
		{Array.from({length: 18}).map((_, i) => <rect key={i} x={-460 + (i % 6) * 120} y={620 + Math.floor(i / 6) * 160} width={60} height={80} fill={rnd7(i + 5) > 0.45 ? '#f4d27a' : '#3a4a74'} />)}
		{/* Tim's block */}
		<rect x={640} y={140} width={960} height={GY - 140} fill="#c8b4a0" stroke={OL} strokeWidth={8} />
		{Array.from({length: 12}).map((_, i) => {
			const x = 700 + (i % 4) * 200, y = 220 + Math.floor(i / 4) * 300;
			const lit = rnd7(i + 21) > 0.35;
			return <g key={i}><R x={x} y={y} w={120} h={170} f={lit ? '#f8dc8a' : '#4a5a80'} r={4} sw={6} s={OL} /><line x1={x + 60} y1={y} x2={x + 60} y2={y + 170} stroke={OL} strokeWidth={4} />{lit && <path d={`M ${x + 8} ${y + 8} q 30 60 0 150`} fill="#e8a8b8" opacity={0.7} />}</g>;
		})}
		{/* entrance with a canopy and a lamp */}
		<rect x={DOOR7.x - 20} y={GY - DOOR7.h - 20} width={DOOR7.w + 40} height={DOOR7.h + 20} fill="#8a6a58" stroke={OL} strokeWidth={7} />
		<rect x={DOOR7.x} y={GY - DOOR7.h} width={DOOR7.w} height={DOOR7.h} fill="#f6e0a8" />
		<rect x={DOOR7.x} y={GY - DOOR7.h} width={DOOR7.w} height={DOOR7.h} fill="none" stroke={OL} strokeWidth={6} />
		<path d={`M ${DOOR7.x - 50} ${GY - DOOR7.h - 30} L ${DOOR7.x + DOOR7.w + 50} ${GY - DOOR7.h - 30} L ${DOOR7.x + DOOR7.w + 20} ${GY - DOOR7.h - 80} L ${DOOR7.x - 20} ${GY - DOOR7.h - 80} Z`} fill="#6a5448" stroke={OL} strokeWidth={6} />
		<path d={`M ${DOOR7.x - 56} ${GY - DOOR7.h - 34} q ${DOOR7.w / 2 + 56} -40 ${DOOR7.w + 112} 0`} fill="#ffffff" stroke={OL} strokeWidth={4} />
		<circle cx={DOOR7.x + DOOR7.w / 2} cy={GY - DOOR7.h - 6} r={14} fill="#ffe8a0" stroke={OL} strokeWidth={4} />
		{/* the door itself stands open against the wall */}
		<path d={`M ${DOOR7.x + DOOR7.w} ${GY - DOOR7.h} L ${DOOR7.x + DOOR7.w + 70} ${GY - DOOR7.h + 30} L ${DOOR7.x + DOOR7.w + 70} ${GY - 10} L ${DOOR7.x + DOOR7.w} ${GY} Z`} fill="#5a6a8a" stroke={OL} strokeWidth={6} />
		{/* lamp post */}
		<rect x={196} y={760} width={18} height={GY - 760} fill="#3a3a4a" stroke={OL} strokeWidth={4} />
		<path d="M 205 770 q 0 -60 70 -60" fill="none" stroke="#3a3a4a" strokeWidth={14} />
		<path d={`M 275 720 L 140 ${GY} L 420 ${GY} Z`} fill="#fff2b8" opacity={0.13 + 0.03 * Math.sin(t * 3)} />
		<R x={250} y={700} w={56} h={36} f="#ffe8a0" r={10} sw={5} s={OL} />
		{/* bare tree */}
		<path d="M 40 1600 L 50 1100 M 50 1250 L -20 1120 M 50 1180 L 120 1060 M 48 1320 L 130 1240" stroke="#3a2e3a" strokeWidth={16} strokeLinecap="round" />
		{/* snow ground: thick, uneven edge, drifts */}
		<path d={`M -500 ${GY - 30} Q -200 ${GY - 70} 100 ${GY - 40} Q 400 ${GY - 10} 700 ${GY - 50} Q 1000 ${GY - 80} 1900 ${GY - 30} L 1900 2800 L -500 2800 Z`} fill="#e8eef8" stroke={OL} strokeWidth={7} />
		{[[-60, 1700, 260], [380, 1880, 200], [1020, 1760, 240]].map(([x, y, w], i) => <path key={i} d={`M ${x - w} ${y} Q ${x} ${y - 90} ${x + w} ${y} Z`} fill="#f6f9ff" stroke={OL} strokeWidth={5} />)}
		{Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={980 - i * 90} cy={1780 + (i % 2) * 30} rx={18} ry={8} fill="#c8d4ea" />)}
		{/* the ice slide */}
		<g transform={`translate(${SLIDE_X} ${GY})`}>
			<path d="M -40 40 Q 120 40 230 -150 L 300 -150 L 300 40 Z" fill="#b8d8f0" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d="M -10 30 Q 120 25 220 -140" stroke="#ffffff" strokeWidth={10} fill="none" opacity={0.8} />
			<rect x={290} y={-170} width={70} height={210} fill="#e8eef8" stroke={OL} strokeWidth={6} />
		</g>
	</g>
);
/* snow insert: one sock, one bare foot, sinking in the snow */
const SnowFeet: React.FC<{t: number}> = ({t}) => {
	const st = Math.abs(Math.sin(t * 9)) * 30;
	return (
		<g>
			<rect width={1080} height={1920} fill="#2c3a62" />
			<path d="M 0 1180 Q 300 1130 540 1170 Q 800 1210 1080 1150 L 1080 1920 L 0 1920 Z" fill="#e8eef8" stroke={OL} strokeWidth={8} />
			<Snow t={t} n={40} />
			<g transform={`translate(330 ${1250 - st})`}>
				<path d="M -60 -500 L 60 -500 L 70 -60 Q 200 -40 230 40 Q 180 90 -30 80 Q -80 70 -70 0 Z" fill="#f4f0ea" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
				{[-400, -300, -200, -100].map((y) => <path key={y} d={`M -62 ${y} L 64 ${y}`} stroke="#e85a6a" strokeWidth={22} />)}
				<path d="M -65 -60 Q 100 -20 200 10" stroke="#e85a6a" strokeWidth={18} fill="none" />
			</g>
			<g transform={`translate(720 ${1250 - (30 - st)})`}>
				<path d="M -60 -500 L 60 -500 L 70 -60 Q 200 -40 230 40 Q 180 90 -30 80 Q -80 70 -70 0 Z" fill={SKIN} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
				{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={150 + i * 16 - i * i * 3} cy={36 - i * 10} rx={16 - i * 2} ry={14 - i} fill={SKIN} stroke={OL} strokeWidth={5} />)}
			</g>
			{/* the snow in front of the feet */}
			<path d="M 0 1300 Q 260 1240 540 1290 Q 820 1340 1080 1280 L 1080 1920 L 0 1920 Z" fill="#f6f9ff" stroke={OL} strokeWidth={8} />
		</g>
	);
};
/* X-ray of the ankle with a crack, then «14 дней» */
const XRay: React.FC<{t: number; crack: number; days: number}> = ({t, crack, days}) => (
	<g>
		<rect width={1080} height={1920} fill="#0e1830" />
		<g transform={`translate(540 860) rotate(${-3 + Math.sin(t) * 0.5})`}>
			<R x={-380} y={-620} w={760} h={1100} f="#1c2e52" r={18} sw={10} s="#8aa4d0" />
			<g opacity={0.9}>
				<path d="M -90 -560 L -40 -560 L -30 120 Q -30 170 -80 170 Q -130 170 -120 120 Z" fill="#dde8f8" />
				<path d="M 30 -560 L 70 -560 L 80 140 L 40 140 Z" fill="#c8d8f0" />
				<path d="M -150 170 Q -40 140 60 170 Q 260 210 300 320 Q 280 360 160 350 Q -40 340 -170 300 Q -210 230 -150 170 Z" fill="#dde8f8" />
				{[0, 1, 2, 3].map((i) => <rect key={i} x={170 + i * 30} y={300 + i * 4} width={60} height={22} rx={10} fill="#c8d8f0" transform={`rotate(${10 + i * 4} ${200 + i * 30} 310)`} />)}
			</g>
			<path d="M -125 60 L -95 40 L -75 70 L -50 45 L -32 66" fill="none" stroke="#ff4a5a" strokeWidth={12} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - crack)} />
			<Tx x={0} y={-500} s={44} c="#8aa4d0">ТИМ, 15 ЛЕТ</Tx>
		</g>
		{days > 0 && <g transform={`translate(540 1560) scale(${0.7 + 0.3 * days})`} opacity={days}>
			<R x={-200} y={-120} w={400} h={260} f="#fffaf2" r={20} sw={8} s={OL} />
			<rect x={-200} y={-120} width={400} height={70} rx={20} fill="#d9483b" stroke={OL} strokeWidth={8} />
			<Tx x={0} y={60} s={110} c="#2a1c28">14</Tx>
			<Tx x={0} y={120} s={36} c="#7a6a70">ДНЕЙ</Tx>
		</g>}
	</g>
);
/* hospital room, ward 7: bed (head right) with a traction frame at the foot, bedside table, chair, door on the right */
const BED7 = {x0: 40, x1: 780};
const DOORH = {x: 1170, w: 300, h: 1200};
const HospRoom: React.FC<{t: number; open?: number; oranges?: number; night?: boolean}> = ({t, open = 0, oranges = 0, night = false}) => {
	const k = Math.cos(open * Math.PI * 0.45);
	return (
		<g>
			<rect x={-500} y={-300} width={2200} height={GY + 300} fill="#d8ece4" />
			<rect x={-500} y={GY - 560} width={2200} height={560} fill="#b8d8cc" />
			<rect x={-500} y={GY - 570} width={2200} height={14} fill="#94bcae" />
			{/* window with snow outside */}
			<R x={-80} y={240} w={420} h={560} f={night ? '#2c3a62' : '#bcd4ec'} r={6} sw={14} s="#f4f4f4" />
			<g clipPath="url(#hwin)"><clipPath id="hwin"><rect x={-74} y={246} width={408} height={548} /></clipPath>
				<rect x={-80} y={600} width={420} height={200} fill={night ? '#3a4a74' : '#e8eef8'} />
				{Array.from({length: 26}).map((_, i) => <circle key={i} cx={-80 + rnd7(i) * 420 + Math.sin(t + i) * 10} cy={240 + ((rnd7(i + 4) * 560 + t * (50 + rnd7(i) * 40)) % 560)} r={4 + rnd7(i + 2) * 4} fill="#fff" />)}
			</g>
			<rect x={-80} y={240} width={420} height={560} fill="none" stroke={OL} strokeWidth={6} />
			<line x1={130} y1={240} x2={130} y2={800} stroke="#f4f4f4" strokeWidth={12} />
			<R x={-110} y={800} w={480} h={26} f="#f4f4f4" r={4} sw={5} s={OL} />
			{/* radiator */}
			<g transform="translate(-60 1180)">{Array.from({length: 7}).map((_, i) => <R key={i} x={i * 56} y={0} w={44} h={220} f="#eef2f4" r={16} sw={5} s={OL} />)}</g>
			{/* traction frame */}
			<rect x={60} y={720} width={22} height={GY - 720} fill="#c8d0dc" stroke={OL} strokeWidth={5} />
			<rect x={60} y={710} width={360} height={22} fill="#c8d0dc" stroke={OL} strokeWidth={5} />
			{/* bed: metal head (right) and foot (left), mattress, legs */}
			<rect x={BED7.x1 - 20} y={SEATB - 330} width={30} height={GY - SEATB + 450} fill="#c8d0dc" stroke={OL} strokeWidth={5} />
			<R x={BED7.x1 - 50} y={SEATB - 330} w={90} h={24} f="#c8d0dc" r={10} sw={5} s={OL} />
			<rect x={BED7.x0} y={SEATB - 150} width={26} height={GY - SEATB + 270} fill="#c8d0dc" stroke={OL} strokeWidth={5} />
			<R x={BED7.x0} y={SEATB - 10} w={BED7.x1 - BED7.x0} h={80} f="#f4f6f8" r={16} sw={6} s={OL} />
			<rect x={BED7.x0 + 10} y={SEATB + 70} width={BED7.x1 - BED7.x0 - 20} height={24} fill="#c8d0dc" stroke={OL} strokeWidth={5} />
			{[BED7.x0 + 40, BED7.x1 - 60].map((x) => <g key={x}><rect x={x} y={SEATB + 94} width={18} height={G - SEATB - 110} fill="#a8b0bc" stroke={OL} strokeWidth={4} /><circle cx={x + 9} cy={G - 12} r={14} fill="#5a6070" stroke={OL} strokeWidth={4} /></g>)}
			{/* pillow behind Tim */}
			<R x={BED7.x1 - 200} y={SEATB - 260} w={180} h={250} f="#fffaf2" r={50} sw={6} s={OL} />
			{/* bedside table with oranges */}
			<R x={800} y={G - 440} w={150} h={440} f="#e8e0d0" r={8} sw={6} s={OL} />
			<rect x={815} y={G - 300} width={120} height={130} fill="#d8ccb8" stroke={OL} strokeWidth={4} />
			<circle cx={875} cy={G - 235} r={8} fill={OL} />
			{oranges > 0 && <g>{[[830, 0], [870, -6], [910, 2], [850, -46], [892, -44]].slice(0, Math.ceil(oranges * 5)).map(([x, dy], i) => <g key={i}><circle cx={x} cy={G - 470 + dy} r={26} fill="#f4a030" stroke={OL} strokeWidth={5} /><path d={`M ${x} ${G - 494 + dy} l 6 -10`} stroke="#5aa04a" strokeWidth={5} /></g>)}</g>}
			<g transform={`translate(925 ${G - 470})`}><R x={-12} y={-50} w={24} h={50} f="#bfe0f4" r={6} sw={4} s={OL} /></g>
			{/* chair */}
			<R x={960} y={SEATG - 30} w={220} h={34} f="#7fa8c8" r={8} sw={6} s={OL} />
			<rect x={1150} y={SEATG - 330} width={30} height={330} fill="#7fa8c8" stroke={OL} strokeWidth={5} />
			<rect x={975} y={SEATG} width={16} height={G - SEATG} fill="#5a6070" stroke={OL} strokeWidth={4} />
			<rect x={1150} y={SEATG} width={16} height={G - SEATG} fill="#5a6070" stroke={OL} strokeWidth={4} />
			{/* door with «7» */}
			<rect x={DOORH.x - 24} y={GY - DOORH.h - 24} width={DOORH.w + 48} height={DOORH.h + 24} fill="#94bcae" stroke={OL} strokeWidth={8} />
			<rect x={DOORH.x} y={GY - DOORH.h} width={DOORH.w} height={DOORH.h} fill="#efe6d4" />
			<g transform={`translate(${DOORH.x} ${GY - DOORH.h})`}>
				<path d={`M 0 0 L ${DOORH.w * k} ${-24 * (1 - k)} L ${DOORH.w * k} ${DOORH.h + 24 * (1 - k)} L 0 ${DOORH.h} Z`} fill="#f4f6f8" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
				{k > 0.4 && <g>
					<rect x={DOORH.w * k * 0.2} y={140} width={DOORH.w * k * 0.6} height={300} fill="#bcd4ec" stroke={OL} strokeWidth={4} />
					<g transform={`translate(${DOORH.w * k * 0.85} 640)`}><rect x={-34} y={-7} width={34} height={14} rx={7} fill="#a8b0bc" stroke={OL} strokeWidth={4} /></g>
				</g>}
			</g>
			<R x={DOORH.x + DOORH.w + 40} y={GY - DOORH.h + 80} w={90} h={90} f="#2a6aa8" r={10} sw={5} s={OL} />
			<Tx x={DOORH.x + DOORH.w + 85} y={GY - DOORH.h + 148} s={64} c="#fffaf2">7</Tx>
			{/* floor */}
			<rect x={-500} y={GY} width={2200} height={600} fill="#c8c0b0" />
			{Array.from({length: 12}).map((_, i) => <line key={i} x1={-500 + i * 200} y1={GY} x2={-560 + i * 200 + (i * 200 - 540) * 0.2} y2={2200} stroke="#b4ac9c" strokeWidth={5} />)}
		</g>
	);
};
/* blanket over Tim's lap and the bed, and the plaster leg on the sling (drawn over Tim). sign = how much of «Дурак. Выздоравливай» is written */
const CAST_A: V2 = [430, SEATB - 70], CAST_B: V2 = [170, SEATB - 250];
const Blanket: React.FC<{t: number; sign?: number}> = ({t, sign = 0}) => {
	const sw = Math.sin(t * 1.2) * 3;
	const txt = 'ДУРАК. ВЫЗДОРАВЛИВАЙ';
	const n = Math.round(txt.length * sign);
	const ang = (Math.atan2(CAST_B[1] - CAST_A[1], CAST_B[0] - CAST_A[0]) * 180) / Math.PI;
	return (
		<g>
			{/* sling rope from the frame */}
			<line x1={190} y1={732} x2={CAST_B[0] + 30 + sw} y2={CAST_B[1] - 40} stroke="#8a7a6a" strokeWidth={6} />
			<path d={`M ${CAST_B[0] - 30 + sw} ${CAST_B[1] - 50} Q ${CAST_B[0] + 30 + sw} ${CAST_B[1] + 50} ${CAST_B[0] + 100 + sw} ${CAST_B[1] - 20}`} fill="none" stroke="#e8e0d0" strokeWidth={22} strokeLinecap="round" />
			{/* plaster leg */}
			<g transform={`translate(${CAST_A[0]} ${CAST_A[1]}) rotate(${ang})`}>
				<rect x={-20} y={-62} width={330} height={124} rx={60} fill="#fbfaf6" stroke={OL} strokeWidth={8} />
				{[60, 140, 220].map((x) => <path key={x} d={`M ${x} -58 q 14 58 0 116`} stroke="#e4e0d6" strokeWidth={6} fill="none" />)}
				<g transform="translate(320 0)">{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={10 + i * 4} cy={-40 + i * 20} rx={16} ry={12} fill={SKIN} stroke={OL} strokeWidth={5} />)}</g>
				{n > 0 && <text x={40} y={14} fontFamily={COND} fontWeight={700} fontSize={40} fill="#d9483b">{txt.slice(0, n)}</text>}
			</g>
			{/* blanket: over the lap, down the bed */}
			<path d={`M ${BED7.x0 + 300} ${SEATB - 40} Q ${BED7.x0 + 420} ${SEATB - 120} ${BED7.x1 - 120} ${SEATB - 110} Q ${BED7.x1 - 40} ${SEATB - 90} ${BED7.x1 - 30} ${SEATB + 20} L ${BED7.x1 - 10} ${SEATB + 190} Q ${BED7.x1 - 120} ${SEATB + 215} ${(BED7.x0 + BED7.x1) / 2 + 150} ${SEATB + 195} Q ${BED7.x0 + 420} ${SEATB + 175} ${BED7.x0 + 280} ${SEATB + 200} Z`} fill="#8ab8d8" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
			{Array.from({length: 6}).map((_, i) => <path key={i} d={STAR} transform={`translate(${BED7.x0 + 360 + i * 60} ${SEATB - 30 + (i % 2) * 60}) scale(0.9)`} fill="#e8f2fa" opacity={0.8} />)}
			<path d={`M ${BED7.x0 + 290} ${SEATB + 80} Q ${(BED7.x0 + BED7.x1) / 2 + 140} ${SEATB + 110} ${BED7.x1 - 20} ${SEATB + 80}`} stroke="#6a98bc" strokeWidth={8} fill="none" />
		</g>
	);
};
/* a bag of oranges (held by the handles) */
const OrBag: React.FC = () => (
	<g transform="translate(0 40)">
		<path d="M -30 0 Q 0 -60 30 0" fill="none" stroke="#f4f0ea" strokeWidth={10} />
		<path d="M -70 0 L 70 0 L 60 160 L -60 160 Z" fill="#fbf8f0" stroke={OL} strokeWidth={6} opacity={0.92} />
		{[[-30, 70], [20, 60], [0, 115], [-36, 125], [36, 120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill="#f4a030" stroke={OL} strokeWidth={4} />)}
	</g>
);
/* school notebooks held flat */
const Books7: React.FC = () => (
	<g>{['#e85a4a', '#5a86c8', '#7fbf6a'].map((c, i) => <R key={c} x={-70 + i * 6} y={-60 + i * 14} w={140} h={100} f={c} r={6} sw={5} s={OL} />)}<rect x={-50} y={-10} width={90} height={26} fill="#fffaf2" stroke={OL} strokeWidth={3} /></g>
);
const Marker: React.FC = () => <g><rect x={-10} y={-80} width={20} height={100} rx={6} fill="#d9483b" stroke={OL} strokeWidth={4} /><rect x={-10} y={-80} width={20} height={26} rx={6} fill="#2a1c28" /></g>;
const Pencil7: React.FC = () => <g><rect x={-7} y={-90} width={14} height={110} fill="#f4c94c" stroke={OL} strokeWidth={4} /><path d="M -7 20 L 0 40 L 7 20 Z" fill="#e8c8a0" stroke={OL} strokeWidth={3} /></g>;
const BEDX = 600; // Tim's seat on the bed
/* close-up of the plaster leg on its sling; her hand with the marker writes «Дурак. Выздоравливай» (k = 0..1) */
const CastClose: React.FC<{t: number; k: number}> = ({t, k}) => {
	const txt = ['ДУРАК.', 'ВЫЗДОРАВЛИВАЙ'];
	const all = txt.join(' ').length;
	const n = Math.round(all * k);
	const l1 = txt[0].slice(0, Math.min(n, 6)), l2 = txt[1].slice(0, Math.max(0, n - 7));
	const px = n <= 6 ? 250 + n * 50 : 120 + (n - 7) * 56, py = n <= 6 ? 860 : 1010;
	const hx = px + Math.sin(t * 24) * 6, hy = py + Math.cos(t * 19) * 4;
	return (
		<g>
			<rect width={1080} height={1920} fill="#d8ece4" />
			<rect y={1300} width={1080} height={620} fill="#8ab8d8" />
			{Array.from({length: 8}).map((_, i) => <path key={i} d={STAR} transform={`translate(${80 + i * 140} ${1420 + (i % 2) * 120}) scale(2)`} fill="#e8f2fa" opacity={0.8} />)}
			<line x1={760} y1={0} x2={800} y2={560} stroke="#8a7a6a" strokeWidth={12} />
			<g transform={`rotate(-12 540 940)`}>
				<rect x={-60} y={720} width={1020} height={400} rx={190} fill="#fbfaf6" stroke={OL} strokeWidth={12} />
				{[200, 420, 640].map((x) => <path key={x} d={`M ${x} 726 q 40 194 0 388`} stroke="#e4e0d6" strokeWidth={10} fill="none" />)}
				<g transform="translate(960 920)">{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={20 + i * 8} cy={-120 + i * 60} rx={50} ry={36} fill={SKIN} stroke={OL} strokeWidth={8} />)}</g>
				<path d={`M 720 600 Q 840 900 980 600`} fill="none" stroke="#e8e0d0" strokeWidth={60} strokeLinecap="round" />
				<text x={250} y={890} fontFamily={COND} fontWeight={700} fontSize={110} fill="#d9483b">{l1}</text>
				<text x={110} y={1040} fontFamily={COND} fontWeight={700} fontSize={110} fill="#d9483b">{l2}</text>
				{/* her hand with the marker: sleeve from the bottom-right edge */}
				<g transform={`translate(${hx} ${hy})`}>
					<path d={`M 90 90 L ${700 - hx} ${1700 - hy}`} stroke={OL} strokeWidth={230} strokeLinecap="round" />
					<path d={`M 90 90 L ${700 - hx} ${1700 - hy}`} stroke="#f2d8a8" strokeWidth={206} strokeLinecap="round" />
					<path d={`M 40 170 L 190 40`} stroke="#e2c28a" strokeWidth={40} strokeLinecap="round" />
					<g transform="rotate(-30)"><rect x={-14} y={-150} width={28} height={150} rx={8} fill="#d9483b" stroke={OL} strokeWidth={6} /><rect x={-14} y={-150} width={28} height={36} rx={8} fill="#2a1c28" /></g>
					<ellipse cx={50} cy={50} rx={95} ry={80} fill={SKIN} stroke={OL} strokeWidth={8} />
					{[0, 1, 2].map((i) => <ellipse key={i} cx={-30 + i * 10} cy={10 + i * 40} rx={44} ry={24} fill={SKIN} stroke={OL} strokeWidth={7} />)}
					<ellipse cx={20} cy={-30} rx={22} ry={40} fill={SKIN} stroke={OL} strokeWidth={7} transform="rotate(-30 20 -30)" />
				</g>
			</g>
		</g>
	);
};
const CHX = 1060; // Dasha's seat on the chair

/* ================= shots ================= */
const TIMY = SEATB + 14; // Tim sits on the mattress (ground-sit: the prop y is the seat)
/* Tim in bed: ground-sit on the mattress, blanket and plaster leg over him */
const timBed = (t: number, ex: Partial<FP> = {}) => <Side id={T7} x={BEDX} y={TIMY} t={t} spk="t" o={TIM_PJ} sit={1} sitKind="ground" shadow={false} expr="calm" look={0.6} {...ex} />;
/* Dasha on the chair by the bed */
const dashaChair = (t: number, ex: Partial<FP> = {}) => <Side id={D7} x={CHX} y={G} t={t} spk="d" o={DASHA_IN} sit={1} sitSide={-1} expr="calm" look={-0.9} {...ex} />;
const ward = (t: number, o: {open?: number; oranges?: number; sign?: number; night?: boolean; tim?: Partial<FP>; dasha?: Partial<FP> | null; extra?: React.ReactNode} = {}) => (
	<g>
		<HospRoom t={t} open={o.open} oranges={o.oranges} night={o.night} />
		{timBed(t, o.tim)}
		<Blanket t={t} sign={o.sign} />
		{o.dasha !== null && o.dasha !== undefined && dashaChair(t, o.dasha)}
		{o.extra}
	</g>
);
const NOTE_POS: V2 = [880, SEATG - 300];
const SHOTS: Shot[] = [
	/* 0. Тим выбежал за Дашей. По снегу. И опять в одном носке. — yard: she walks away (left), he runs out of the entrance */
	{
		t0: 0,
		cam: (lt) => [560, 1180, kf(lt, [[0, 0.95], [3, 1.0]])],
		draw: (t) => {
			const dx = 380 - 300 * ramp(t, 0, WS(0, 6));
			const a = 0.2, b = WS(0, 6);
			const tx = 1010 - 420 * ramp(t, a, b);
			return (
				<g>
					<WinterYard t={t} />
					<Side id={S7} x={DOOR7.x + 150} y={G - 120} t={t} o={SONYA_IN} expr="worry" look={-0.8} s={0.22} reachL={[-200, 1050]} reachR={[200, 1050]} />
					<Side id={D7} x={dx} y={G} t={t} o={DW} expr="teary" look={-1} walk={stepPh(t, 0, WS(0, 6), 1.8)} />
					<Side id={T7} x={tx} y={G + 20} t={t} o={TIM_OUT} expr="panic" look={-1} lean={-8} walk={stepPh(t, a, b, 3)} reachL={[-560, 700 + Math.sin(t * 7) * 40]} />
					<Snow t={t} />
				</g>
			);
		},
	},
	/* 0b. «…в одном носке» — insert */
	{t0: WS(0, 6) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => <SnowFeet t={t} />},
	/* 1. «Даша! Стой!» */
	{
		t0: L(1) - 0.15,
		cam: (lt) => [720, 920, kf(lt, [[0, 1.7], [2, 1.8]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={T7} x={720} y={G + 20} t={t} o={TIM_OUT} spk="t" expr="scream" look={-1.1} lean={-4} reachL={[-600, 560 + Math.sin(t * 8) * 30]} reachR={[200, 1100]} />
				<Snow t={t} />
			</g>
		),
	},
	/* 2. «Не ходи за мной!» — she does not turn round */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [200, 900, kf(lt, [[0, 1.8], [2, 1.9]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={D7} x={190} y={G} t={t} o={DW} spk="d" expr="angry" look={-1.2} tilt={-6} reachL={[-220, 1150]} reachR={[220, 1150]} />
				<Snow t={t} />
			</g>
		),
	},
	/* 3. «Я не хожу. Я бегу.» — running across the yard */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [620, 1150, 1.05],
		draw: (t) => {
			const a = L(3) - 0.15, b = LE(3) + 0.25;
			const tx = 900 - 200 * ramp(t, a, b);
			return (
				<g>
					<WinterYard t={t} />
					<Side id={T7} x={tx} y={G + 20} t={t} o={TIM_OUT} spk="t" expr="worry" look={-1} lean={-8} walk={stepPh(t, a, b, 3)} reachL={[-500, 800 + Math.sin(t * 8) * 40]} />
					<Snow t={t} />
				</g>
			);
		},
	},
	/* 4. У горки Тим поскользнулся. Нога подвернулась, раздался хруст. — he slips on the ice slide's run-out and falls back */
	{
		t0: L(4) - 0.15,
		cam: (lt) => {
			const t = lt + L(4) - 0.15;
			const k = ramp(t, WS(4, 3) - 0.1, WS(4, 3) + 0.6);
			return [700 + 330 * k, 1250 + 100 * k, 1.05 - 0.15 * k];
		},
		draw: (t) => {
			const a = L(4) - 0.15, slip = WS(4, 3), b = slip + 0.1;
			const tx = 760 - 120 * ramp(t, a, b);
			const fall = kf(t, [[slip, 0], [slip + 0.45, 1, 'in']]);
			return (
				<g>
					<WinterYard t={t} />
					<g transform={`rotate(${72 * fall} ${tx} ${G + 20}) translate(${-60 * fall} ${10 * fall})`}>
						<Side id={T7} x={tx} y={G + 20} t={t} o={TIM_OUT} expr={fall > 0.1 ? 'shock' : 'worry'} look={-1} lean={-8 + 4 * fall} walk={t < slip ? stepPh(t, a, slip, 3) : undefined} reachL={fall > 0 ? [-560, 300] : [-500, 800]} reachR={fall > 0 ? [520, 400] : undefined} shadow={fall < 0.3} />
					</g>
					<Snow t={t} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(4, 7) - 0.05 && t < WS(4, 7) + 1.1 && <Bang x={230} y={1130} t={t} at={WS(4, 7) - 0.05} text="ХРУСТЬ" c="#ffd27a" />}{t > WS(4, 3) && t < WS(4, 3) + 0.4 && <rect width={1080} height={1920} fill="#fff" opacity={0.25 * (1 - (t - WS(4, 3)) / 0.4)} />}</g>,
	},
	/* 5. «А-а… нога…» — sitting in the snow, both hands on the ankle */
	{
		t0: L(5) - 0.15,
		cam: (lt) => [600, 1380, kf(lt, [[0, 1.8], [2.4, 1.9]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={T7} x={620} y={G + 30} t={t} o={TIM_OUT} spk="t" sit={1} sitKind="ground" expr="cry" look={-0.4} tilt={Math.sin(t * 6) * 3 - 8} reachL={[-380, 2050]} reachR={[-120, 2100]} />
				<Snow t={t} />
			</g>
		),
		over: (t) => <g><Drop x={720} y={860} t={t} at={L(5) + 0.2} /></g>,
	},
	/* 6. «Тим!» — Dasha turns round */
	{
		t0: L(6) - 0.15,
		cam: (lt) => [200, 880, kf(lt, [[0, 1.9], [1.4, 2.0]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={D7} x={190} y={G} t={t} o={DW} spk="d" expr="panic" look={t > L(6) ? 1.2 : -1} tilt={4} reachL={[-200, 260]} elbowL={[-420, 1000]} reachR={[200, 260]} elbowR={[420, 1000]} />
				<Snow t={t} />
			</g>
		),
		over: (t) => <g><Bang x={330} y={520} t={t} at={L(6)} until={L(6) + 0.9} text="!" c="#ffd27a" /></g>,
	},
	/* 7. Даша вернулась. Сама не поняла зачем. — she runs back to him */
	{
		t0: L(7) - 0.15,
		cam: (lt) => [480, 1180, 1.0],
		draw: (t) => {
			const a = L(7) - 0.1, b = LE(7);
			const dx = 160 + 220 * ramp(t, a, b);
			return (
				<g>
					<WinterYard t={t} />
					<Side id={S7} x={DOOR7.x + 150} y={G - 120} t={t} o={SONYA_IN} expr="panic" look={-0.8} s={0.22} {...CHEEKS} />
					<Side id={T7} x={700} y={G + 30} t={t} o={TIM_OUT} sit={1} sitKind="ground" expr="cry" look={-0.6} tilt={-8} reachL={[-380, 2050]} reachR={[-120, 2100]} />
					<Side id={D7} x={dx} y={G} t={t} o={DW} expr={t > b ? 'worry' : 'panic'} look={1} lean={t < b ? 6 : 10} walk={stepPh(t, a, b, 3)} />
					<Snow t={t} />
				</g>
			);
		},
	},
	/* 8. «Не двигайся! Соня, зови маму!» */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [600, 1140, kf(lt, [[0, 1.15], [3, 1.22]])],
		draw: (t) => {
			const call = t > WS(8, 2) - 0.1;
			return (
				<g>
					<WinterYard t={t} />
					<Side id={S7} x={DOOR7.x + 150} y={G - 120} t={t} o={SONYA_IN} expr={call ? 'alert' : 'panic'} look={-0.8} s={0.22} {...CHEEKS} />
					<Side id={T7} x={700} y={G + 30} t={t} o={TIM_OUT} sit={1} sitKind="ground" expr="cry" look={-1} tilt={-8} reachL={[-380, 2050]} reachR={[-120, 2100]} />
					<Side id={D7} x={380} y={G} t={t} o={DW} spk="d" expr="panic" look={call ? 1.2 : 0.6} lean={8} reachR={call ? [560, 700] : [300, 1300]} reachL={call ? [-200, 1150] : [-200, 1300]} />
					<Snow t={t} />
				</g>
			);
		},
	},
	/* 9. Соня: «Мама! Тим сломался!» — she shouts into the entrance */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [DOOR7.x + 130, 1220, kf(lt, [[0, 1.6], [2, 1.7]])],
		draw: (t) => {
			const hop = Math.abs(Math.sin((t - L(9)) * 8)) * 30 * (t < LE(9) ? 1 : 0);
			return (
				<g>
					<WinterYard t={t} />
					<g transform={`translate(0 ${-hop})`}><Side id={S7} x={DOOR7.x + 150} y={G - 120} t={t} o={SONYA_IN} spk="s" expr="scream" look={-0.2} s={0.22} reachL={[-150, 260]} elbowL={[-400, 900]} reachR={[150, 260]} elbowR={[400, 900]} /></g>
					<Snow t={t} />
				</g>
			);
		},
	},
	/* 10. Перелом лодыжки. Две недели в больнице. */
	{t0: L(10) - 0.15, screen: true, cam: [540, 960, 1], draw: (t) => <XRay t={t} crack={ramp(t, L(10), WS(10, 1) + 0.3)} days={ramp(t, WS(10, 2) - 0.1, WS(10, 2) + 0.4)} />},
	/* 11. Тим лежал в палате номер семь. Нога в гипсе, висит на верёвочке. */
	{
		t0: L(11) - 0.15,
		cam: (lt) => {
			const t = lt + L(11) - 0.15;
			const k = ramp(t, WS(11, 6) - 0.4, WS(11, 6) + 0.6);
			return [620 - 320 * k, 1150 - 120 * k, 0.92 + 0.6 * k];
		},
		draw: (t) => ward(t, {tim: {expr: 'bored', look: 0.2, reachL: [-300, 2500], reachR: [300, 2500]}}),
		over: (t) => <g>{t > WS(11, 3) - 0.2 && t < WS(11, 6) - 0.3 && <Bang x={880} y={360} t={t} at={WS(11, 3) - 0.2} text="№ 7" c="#c9d8ff" />}</g>,
	},
	/* 12. «Зато я теперь точно никуда не убегу.» */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [600, 1100, kf(lt, [[0, 1.7], [3, 1.8]])],
		draw: (t) => ward(t, {tim: {expr: 'happy', look: 0.4, tilt: 6, ...SCRATCH_R}}),
	},
	/* 13. На следующий день дверь открылась. Даша. С пакетом апельсинов. */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [900, 1150, 0.95],
		draw: (t) => {
			const op = ramp(t, WS(13, 3) - 0.3, WS(13, 4));
			const a = WS(13, 5) - 0.2, b = a + 1.2;
			const dx = DOORH.x + 140 - 240 * ramp(t, a, b);
			const dF = FP_(D7, dx, G, t, {o: DASHA_IN});
			const hand = op < 1 ? reachTo(dF, -1, [DOORH.x + DOORH.w * Math.cos(op * Math.PI * 0.45) * 0.85 - 20, GY - DOORH.h + 640]) : [-200, 1100] as V2;
			return (
				<g>
					{ward(t, {open: op, tim: {expr: op > 0.3 ? 'stunned' : 'bored', look: op > 0.3 ? 1 : 0.2}})}
					{op > 0.55 && <Side id={D7} x={dx} y={G} t={t} o={DASHA_IN} expr="shy" look={-0.9} walk={stepPh(t, a, b, 1.8)} reachL={[-200, 1100]} reachR={[200, 1000]} holdR={{node: <OrBag />, grip: 'fist', w: 12}} />}
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(13)} until={L(13) + 1.6} text="ДЕНЬ 1" /></g>,
	},
	/* 14. «Я мимо шла.» */
	{
		t0: L(14) - 0.15,
		cam: (lt) => [930, 900, kf(lt, [[0, 1.8], [1.8, 1.9]])],
		draw: (t) => (
			<g>
				{ward(t, {open: 1})}
				<Side id={D7} x={930} y={G} t={t} o={DASHA_IN} spk="d" expr="pout" look={0.8} tilt={-8} reachL={[-200, 1100]} reachR={[200, 1000]} holdR={{node: <OrBag />, grip: 'fist', w: 12}} />
			</g>
		),
	},
	/* 15. «Больница на другом конце города.» */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [600, 1080, kf(lt, [[0, 1.7], [2.4, 1.8]])],
		draw: (t) => ward(t, {open: 1, tim: {expr: 'smug', look: 1, tilt: 6, ...gest('boy', t, 0.6)}}),
	},
	/* 16. «Значит, долго шла.» — she puts the bag on the table */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [760, 1080, kf(lt, [[0, 1.2], [2.4, 1.26]])],
		draw: (t) => {
			const put = WS(16, 1) + 0.2;
			const placed = t > put + 0.3;
			const dF = FP_(D7, 930, G, t, {o: DASHA_IN});
			return (
				<g>
					{ward(t, {open: 1, oranges: placed ? 1 : 0, tim: {expr: 'happy', look: 1}})}
					<Side id={D7} x={930} y={G} t={t} o={DASHA_IN} spk="d" expr="blush" look={-1} tilt={6} reachL={placed ? [-200, 1100] : t > put - 0.4 ? reachTo(dF, -1, [880, G - 430]) : [-200, 1000]} holdL={placed ? undefined : {node: <OrBag />, grip: 'fist', w: 12}} reachR={[200, 1100]} />
				</g>
			);
		},
	},
	/* 17. На второй день она принесла домашку. */
	{
		t0: L(17) - 0.15,
		cam: (lt) => [720, 1120, kf(lt, [[0, 1.0], [2.6, 1.05]])],
		draw: (t) => ward(t, {oranges: 0.6, tim: {expr: 'happy', look: 1}, dasha: {expr: 'proud', look: -1, reachR: [300, 2200], holdR: {node: <Books7 />, grip: 'palm', w: 30}}}),
		over: (t) => <g><Cap t={t} at={L(17)} until={LE(17) + 0.3} text="ДЕНЬ 2" /></g>,
	},
	/* 18. «Ты лежишь, а контрольную никто не отменял.» — she hands over the notebooks */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [800, 1060, kf(lt, [[0, 1.3], [3, 1.38]])],
		draw: (t) => {
			const give = ramp(t, WS(18, 3), WS(18, 3) + 0.6);
			return ward(t, {oranges: 0.6, tim: {expr: give > 0.5 ? 'doom' : 'happy', look: 1}, dasha: {expr: 'smug', look: -1, lean: -6 * give, reachL: lerp2([-300, 2200], [-900, 1500], give), holdL: {node: <Books7 />, grip: 'palm', w: 30}}});
		},
	},
	/* 19. На третий — расписалась на гипсе. Крупно, на половину ноги. — close-up: her hand (sleeve from the edge) writes on the plaster */
	{t0: L(19) - 0.15, screen: true, cam: [540, 960, 1], draw: (t) => <CastClose t={t} k={ramp(t, WS(19, 2), LE(19))} />, over: (t) => <g><Cap t={t} at={L(19)} until={L(19) + 1.6} text="ДЕНЬ 3" /></g>},
	/* 20. Тим: «Дурак. Выздоравливай». Это самое нежное, что ты мне писала. */
	{
		t0: L(20) - 0.15,
		cam: (lt) => [840, 1100, kf(lt, [[0, 1.2], [5, 1.3]])],
		draw: (t) => {
			const tender = t > WS(20, 2) - 0.1;
			return ward(t, {oranges: 1, sign: 1, tim: {expr: tender ? 'joy' : 'happy', look: tender ? 1 : -0.6, tilt: tender ? Math.sin(t * 8) * 3 : 0}, dasha: {expr: tender ? 'caught' : 'smug', look: -1, tilt: tender ? 8 : 0, reachL: [-200, 2300], reachR: [200, 2300]}});
		},
		over: (t) => <g>{t > WS(20, 4) && <Hearts x={980} y={760} t={t} at={WS(20, 4)} n={3} />}</g>,
	},
	/* 21. На пятый пришёл Лёва. */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [900, 1150, 0.95],
		draw: (t) => {
			const a = L(21), b = a + 1.3;
			const lx = DOORH.x + 140 - 220 * ramp(t, a, b);
			return (
				<g>
					{ward(t, {open: 1, oranges: 1, sign: 1, tim: {expr: 'confused', look: 1}, dasha: {expr: 'meh', look: 1}})}
					<Side id={L7} x={lx} y={G} t={t} o={LYOVA_W} expr="cocky" look={-1} walk={stepPh(t, a, b, 2.2)} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(21)} until={LE(21) + 0.4} text="ДЕНЬ 5" /></g>,
	},
	/* 22. Лёва: «Тим, она дома твои фотки в телефоне листает. Я видел.» */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [820, 1250, kf(lt, [[0, 1.45], [4, 1.55]])],
		draw: (t) => (
			<g>
				{ward(t, {open: 1, oranges: 1, sign: 1, tim: {expr: t > WS(22, 3) ? 'blush' : 'confused', look: 1}, dasha: {expr: t > WS(22, 3) ? 'stunned' : 'meh', look: 0.6}})}
				<Side id={L7} x={930} y={G} t={t} o={LYOVA_W} spk="l" expr="cocky" look={-1} lean={-6} tilt={-8} reachL={[-200, 260]} elbowL={[-400, 900]} reachR={[300, 1300 + Math.sin(t * 5) * 60]} />
			</g>
		),
	},
	/* 23. «Лёва!!!» */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [1000, 1000, kf(lt, [[0, 1.7], [1.5, 1.8]])],
		draw: (t) => (
			<g>
				{ward(t, {open: 1, oranges: 1, sign: 1, dasha: {expr: 'tantrum', look: 0.6, lean: 6, tilt: Math.sin(t * 20) * 3, reachL: [-300, 900], reachR: [300, 900]}})}
				<Side id={L7} x={880} y={G} t={t} o={LYOVA_W} expr="innocent" look={1} reachL={[-200, 260]} elbowL={[-400, 900]} reachR={[200, 260]} elbowR={[400, 900]} />
			</g>
		),
		over: (t) => <g><Anger x={1080 - 220} y={560} t={t} at={L(23)} /></g>,
	},
	/* 24. На седьмой Даша принесла альбом. */
	{
		t0: L(24) - 0.15,
		cam: (lt) => [780, 1100, kf(lt, [[0, 1.15], [2.6, 1.22]])],
		draw: (t) => ward(t, {oranges: 0.4, sign: 1, tim: {expr: 'stunned', look: 1}, dasha: {expr: 'shy', look: -1, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}}),
		over: (t) => <g><Cap t={t} at={L(24)} until={LE(24) + 0.3} text="ДЕНЬ 7" /></g>,
	},
	/* 25. «Последняя страница ещё пустая.» */
	{t0: L(25) - 0.15, screen: true, cam: [540, 960, 1], draw: (t) => <EmptyPage t={t} />},
	/* 26-28. «Я жду правильный рисунок.» — «Какой?» — «Где ты не злишься, а улыбаешься. Мне.» */
	{
		t0: L(26) - 0.15,
		cam: (lt) => [850, 1060, kf(lt, [[0, 1.3], [3, 1.38]])],
		draw: (t) => {
			const q = t > L(27) - 0.1;
			return ward(t, {oranges: 0.4, sign: 1, tim: {expr: q ? 'tender' : 'shy', look: 1, ...(q ? {} : SCRATCH_R)}, dasha: {expr: q ? 'confused' : 'shy', look: -1, tilt: q ? 6 : 0, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={1} /></g>, grip: 'palm', w: 40}}});
		},
	},
	{
		t0: L(28) - 0.15,
		cam: (lt) => [600, 1060, kf(lt, [[0, 1.75], [3.4, 1.9]])],
		draw: (t) => ward(t, {oranges: 0.4, sign: 1, tim: {expr: 'tender', look: 1, tilt: 4}}),
		over: (t) => <g>{t > WS(28, 5) && <Hearts x={760} y={700} t={t} at={WS(28, 5)} n={4} />}</g>,
	},
	/* 29. Даша отвернулась к окну. Но улыбку он всё равно увидел. */
	{
		t0: L(29) - 0.15,
		cam: (lt) => [850, 1080, kf(lt, [[0, 1.3], [3.6, 1.36]])],
		draw: (t) => {
			const sm = t > WS(29, 4) - 0.2;
			return ward(t, {oranges: 0.4, sign: 1, tim: {expr: sm ? 'inlove' : 'tender', look: 1}, dasha: {expr: 'happy', look: -1.3, tilt: -10, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}});
		},
		over: (t) => <g>{t > WS(29, 4) && <Hearts x={600} y={760} t={t} at={WS(29, 4)} n={3} />}</g>,
	},
	/* 30. «Тебя выпишут, и вы уедете.» */
	{
		t0: L(30) - 0.15,
		cam: (lt) => [1000, 960, kf(lt, [[0, 1.75], [2.6, 1.85]])],
		draw: (t) => ward(t, {oranges: 0.4, sign: 1, dasha: {expr: 'sad', look: -0.8, tilt: 4, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}}),
	},
	/* 31. «Восемьсот километров. Я считал.» */
	{
		t0: L(31) - 0.15,
		cam: (lt) => [600, 1060, kf(lt, [[0, 1.75], [3, 1.85]])],
		draw: (t) => ward(t, {oranges: 0.4, sign: 1, tim: {expr: 'sad', look: 0.4, tilt: -4}}),
	},
	/* 32. Они помолчали. За окном шёл снег. */
	{
		t0: L(32) - 0.15,
		cam: (lt) => {
			const t = lt + L(32) - 0.15;
			const k = ramp(t, WS(32, 2) - 0.3, WS(32, 2) + 0.9);
			return [700 - 580 * k, 1100 - 560 * k, 1.0 + 0.9 * k];
		},
		draw: (t) => ward(t, {oranges: 0.4, sign: 1, tim: {expr: 'sad', look: -0.6}, dasha: {expr: 'sad', look: -0.6, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}}),
	},
	/* 33. Дверь распахнулась. Соня, шапка набекрень. */
	{
		t0: L(33) - 0.15,
		cam: (lt) => [1050, 1200, kf(lt, [[0, 1.0], [1.4, 1.0], [2.6, 1.35, 'io']])],
		draw: (t) => {
			const op = kf(t, [[L(33) - 0.1, 0], [L(33) + 0.25, 1, 'out']]);
			const sF = FP_(S7, DOORH.x + 140, G, t, {o: SONYA_W});
			return (
				<g>
					{ward(t, {open: op, oranges: 0.4, sign: 1, tim: {expr: op > 0.5 ? 'stunned' : 'sad', look: 1}, dasha: {expr: op > 0.5 ? 'stunned' : 'sad', look: 1, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}})}
					<g transform={`rotate(-14 ${DOORH.x + 140} ${G - 760})`}><Side id={S7} x={DOORH.x + 140} y={G} t={t} o={SONYA_W} expr="excited" look={-0.8} reachL={op < 1 ? reachTo(sF, -1, [DOORH.x + 60, GY - DOORH.h + 640]) : [-300, 300]} reachR={[300, 300]} /></g>
				</g>
			);
		},
	},
	/* 34. Соня: «Мы не переезжаем! Никуда!» */
	{
		t0: L(34) - 0.15,
		cam: (lt) => [1100, 1150, kf(lt, [[0, 1.5], [2.4, 1.58]])],
		draw: (t) => {
			const hop = Math.abs(Math.sin((t - L(34)) * 7)) * 50 * (t < LE(34) ? 1 : 0);
			return (
				<g>
					{ward(t, {open: 1, oranges: 0.4, sign: 1, dasha: {expr: 'stunned', look: 1, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}})}
					<g transform={`translate(0 ${-hop})`}><g transform={`rotate(-14 ${DOORH.x + 60} ${G - 560})`}><Side id={S7} x={DOORH.x + 60} y={G} t={t} o={SONYA_W} spk="s" expr="joy" look={-0.8} reachL={[-280, 200]} reachR={[280, 200]} /></g></g>
				</g>
			);
		},
	},
	/* 35. «Что?» */
	{
		t0: L(35) - 0.15,
		cam: (lt) => [600, 980, kf(lt, [[0, 2.0], [1.2, 2.2, 'out']])],
		draw: (t) => ward(t, {open: 1, oranges: 0.4, sign: 1, tim: {expr: 'shock', look: 0.8}}),
		over: (t) => <g><Bang x={820} y={560} t={t} at={L(35)} until={L(35) + 1} text="?!" c="#c9d8ff" /></g>,
	},
	/* 36. Папа отказался от перевода. Сказал: семья важнее работы. — the message on Sonya's phone */
	{
		t0: L(36) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const m2 = ramp(t, WS(36, 4) - 0.2, WS(36, 4) + 0.1);
			return (
				<PhoneFrame time="16:05" tilt={-2} c="#f6a8c0">
					<rect width={708} height={1448} fill="#f2ecf6" />
					<ChatTop name="Папа" sub="в сети" c="#7f9cc8" />
					<Bubble y={260} text={['Перевод отменил.', 'Никуда не едем 🙂']} av="П" avC="#7f9cc8" time="16:04" />
					<g opacity={m2} transform={`translate(0 ${(1 - m2) * 60})`}><Bubble y={520} text={['Семья важнее работы.']} av="П" avC="#7f9cc8" time="16:05" /></g>
				</PhoneFrame>
			);
		},
	},
	/* 37. Соня: «И ещё сказал, что Тима от Даши всё равно не увезёшь.» */
	{
		t0: L(37) - 0.15,
		cam: (lt) => [1060, 1150, kf(lt, [[0, 1.4], [4, 1.5]])],
		draw: (t) => (
			<g>
				{ward(t, {open: 1, oranges: 0.4, sign: 1, dasha: {expr: t > WS(37, 6) ? 'caught' : 'happy', look: 1, reachR: [170, 1790], reachL: [-170, 1790], holdR: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}})}
				<Side id={S7} x={DOORH.x - 20} y={G} t={t} o={SONYA_IN} spk="s" expr="innocent" look={-1} tilt={Math.sin(t * 3) * 5} reachL={[-140, 120]} elbowL={[-380, 700]} reachR={[200, 1100]} />
			</g>
		),
	},
	/* 38. «Да что ж такое…» */
	{
		t0: L(38) - 0.15,
		cam: (lt) => [1050, 960, kf(lt, [[0, 1.8], [2, 1.9]])],
		draw: (t) => ward(t, {open: 1, oranges: 0.4, sign: 1, dasha: {expr: 'cringe', look: 0.2, tilt: -10, reachR: [60, 150], elbowR: [420, 900], reachL: [-300, 2200], holdL: {node: <g transform="scale(1.3)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}}}),
	},
	/* 39. Даша закрыла лицо руками. А Тим засмеялся впервые за неделю. */
	{
		t0: L(39) - 0.15,
		cam: (lt) => [850, 1080, kf(lt, [[0, 1.25], [4, 1.33]])],
		draw: (t) => {
			const laugh = t > WS(39, 5) - 0.2;
			return ward(t, {open: 1, oranges: 0.4, sign: 1, tim: {expr: laugh ? 'joy' : 'happy', look: 1, tilt: laugh ? Math.sin(t * 9) * 4 : 0}, dasha: {expr: 'cringe', look: 0, tilt: 8, reachL: [-90, 330], elbowL: [-430, 1000], reachR: [90, 330], elbowR: [430, 1000]}, extra: <g transform={`translate(${CHX - 120} ${SEATG + 10})`}><AlbumT open={0} /></g>});
		},
	},
	/* 40. На следующий день Даша снова пришла. Хотя уже было можно не приходить. */
	{
		t0: L(40) - 0.15,
		cam: (lt) => [900, 1150, 0.95],
		draw: (t) => {
			const a = L(40), b = a + 1.3;
			const dx = DOORH.x + 140 - 200 * ramp(t, a, b);
			return (
				<g>
					{ward(t, {open: 1, oranges: 0.2, sign: 1, tim: {expr: 'happy', look: 1}})}
					<Side id={D7} x={dx} y={G} t={t} o={DASHA_IN} expr="shy" look={-0.9} walk={stepPh(t, a, b, 1.8)} reachL={[-200, 1100]} reachR={[200, 1000]} holdR={{node: <OrBag />, grip: 'fist', w: 12}} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(40)} until={L(40) + 1.8} text="ДЕНЬ 8" /></g>,
	},
	/* 41-42. «Ты же говорила, что мимо шла.» — «Я теперь всегда мимо иду.» */
	{
		t0: L(41) - 0.15,
		cam: (lt) => [800, 1080, kf(lt, [[0, 1.3], [4, 1.38]])],
		draw: (t) => {
			const her = t > L(42) - 0.1;
			return (
				<g>
					{ward(t, {open: 1, oranges: 0.2, sign: 1, tim: {expr: her ? 'inlove' : 'smug', look: 1, ...(her ? {} : gest('boy', t, 0.5))}})}
					<Side id={D7} x={970} y={G} t={t} o={DASHA_IN} spk="d" expr={her ? 'happy' : 'pout'} look={-1} tilt={her ? 6 : -6} reachL={[-200, 1100]} reachR={[200, 1000]} holdR={{node: <OrBag />, grip: 'fist', w: 12}} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(42, 3) && <Hearts x={900} y={640} t={t} at={WS(42, 3)} n={4} />}</g>,
	},
	/* 43. Тим взял карандаш и открыл последнюю страницу. Рисунок он ей пока не показал. — he draws, the album turned away from her */
	{
		t0: L(43) - 0.15,
		cam: (lt) => [830, 1060, kf(lt, [[0, 1.25], [6, 1.4]])],
		draw: (t) => {
			const open = t > WS(43, 4);
			const draw = t > WS(43, 6) - 0.1;
			return ward(t, {open: 1, oranges: 0.2, sign: 1,
				tim: {expr: draw ? 'tender' : 'happy', look: draw ? -0.3 : 1, reachL: [-230, 1300], holdL: {node: <g transform="scale(1.5)"><AlbumT open={open ? 1 : 0} /></g>, grip: 'palm', w: 40}, reachR: draw ? [40 + Math.sin(t * 9) * 30, 1220] : [300, 1450], holdR: {node: <Pencil7 />, grip: 'fist', w: 10, rot: 30}},
				dasha: {expr: draw ? 'confused' : 'happy', look: -1, lean: draw ? -6 : 0, reachR: [200, 2300], reachL: [-200, 2300]}});
		},
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

/* subtitles: narrator white, Dasha pink, Tim light blue, Lyova yellow, Sonya peach */
type SW = {text: string; start: number; end: number; c: string};
const SPK_C: Record<string, string> = {d: '#ffb8d2', t: '#a8d4ff', l: '#ffe08a', s: '#ffc8a0', u: '#d8c8ff', n: '#fffbee'};
const PHRASES: SW[][] = (() => {
	const out: SW[][] = [];
	let cur: SW[] = [];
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
const HOT: Record<string, string> = {носке: '#ffd27a', хруст: '#ff8aa8', перелом: '#ff6a6a', семь: '#a8d4ff', апельсинов: '#ffb060', дурак: '#ffd27a', альбом: '#ffd27a', пустая: '#a8d4ff', улыбаешься: '#ff8aa8', переезжаем: '#7fe0a0', никуда: '#7fe0a0', мимо: '#ffd27a', страницу: '#a8d4ff'};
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

export const Zont7: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont7.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 16} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{drawSmooth(shot, t)}</g>
				{!shot.screen && <Vig />}
				{shot.over?.(t, lt)}
				<CutFlash t={t} at={shot.t0} />
			</svg>
			<Subs t={t} y={shot.screen ? 1640 : 1500} />
		</AbsoluteFill>
	);
};
