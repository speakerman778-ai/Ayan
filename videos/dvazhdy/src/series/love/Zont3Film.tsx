import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './zont3_words.json';
import {Album} from './Zont2Sets';
import {Bubble, ChatTop, GY, HEART, OL, Phone, PhoneFrame, R, Rain, STAR, Tx, Umbrella, Cocoa} from './ZontSets';

/* «Один зонт», серия 3 «Деревня». Рассказчик Kup; Даша d, Тим t, Лёва l, баба Галя g, баба Нина b. */
export const ZONT3_SECONDS = data.total;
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
const BAM = L(5) + 1.3;
const IMPACTS: [number, number][] = [[BAM, 0.5], [L(13) + 0.25, 0.3], [L(22) + 0.2, 0.3], [L(40) + 0.05, 0.45], [L(25) + 0.4, 0.2]];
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
	reachL?: [number, number]; reachR?: [number, number]; elbowL?: [number, number]; elbowR?: [number, number]; lean?: number; seed?: number; holdL?: Hold; holdR?: Hold; walk?: number; sit?: number; sitSide?: -1 | 1; spk?: string; id?: CastId; eyes?: 'closed'; shadow?: boolean};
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
const Fig: React.FC<FP & {who: 'girl' | 'boy'}> = ({who, x, y, s = 0.25, o, expr = 'calm', look = 0, tilt = 0, t, mouth, lean: lean0 = 0, seed = 0, walk, sit = 0, sitSide = 1, spk, id, shadow = true, reachL, reachR, elbowL, elbowR, armL, armR, holdL, holdR}) => {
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
			armL={armL} armR={armR} reachL={rL} reachR={rR} elbowL={eL} elbowR={eR} walk={walk} walkSway={false} sit={sit} sitSide={sitSide} lk={C?.lk} dims={C?.dims}
			speak={mouth === undefined ? m !== undefined : undefined} />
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
const Thunder: React.FC<{t: number; at: number}> = ({t, at: a}) => {
	const d = t - a;
	if (d < 0 || d > 0.5) return null;
	return <rect width={1080} height={1920} fill="#fffef0" opacity={(d < 0.08 || (d > 0.16 && d < 0.24) ? 0.75 : 0.15) * (1 - d * 1.6)} />;
};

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

/* ================= «Один зонт» 3 ================= */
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


const YEL = '#f4c94c', YEL2 = '#dca82c';

/* ================= props ================= */
/* goose. origin = feet, faces left (dir 1) or right (dir -1). neck 0..1 stretch forward, hiss opens the beak, flap */
const Goose: React.FC<{x: number; y: number; t: number; dir?: number; neck?: number; hiss?: number; flap?: number; run?: number; s?: number; sleep?: boolean}> = ({x, y, t, dir = 1, neck = 0, hiss = 0, flap = 0, run = 0, s = 1.35, sleep}) => {
	const st = run ? Math.sin(t * 22) : 0;
	const hx = -60 - 120 * neck, hy = -250 + 110 * neck;
	const wing = flap * (0.5 + 0.5 * Math.sin(t * 30));
	return (
		<g transform={`translate(${x} ${y - Math.abs(st) * 10}) scale(${dir * s} ${s})`}>
			<ellipse cx={0} cy={6} rx={110} ry={16} fill="#1a1030" opacity={0.22} />
			{[-20, 20].map((lx, i) => <g key={lx}><path d={`M ${lx} -60 L ${lx + (i ? st : -st) * 18} 0`} stroke="#f08a2a" strokeWidth={10} strokeLinecap="round" /><path d={`M ${lx - 22 + (i ? st : -st) * 18} 2 L ${lx + 16 + (i ? st : -st) * 18} 2`} stroke="#f08a2a" strokeWidth={12} strokeLinecap="round" /></g>)}
			<path d="M -70 -110 Q -60 -40 20 -40 Q 110 -40 130 -110 Q 150 -130 110 -140 Q 60 -170 -30 -150 Q -70 -140 -70 -110 Z" fill="#fbfaf6" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<path d={`M -10 -130 Q 60 ${-190 - wing * 90} 120 ${-130 - wing * 40} Q 70 -100 0 -105 Z`} fill="#e8e6e0" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 120 -120 l 40 -20 l -8 26 Z" fill="#e8e6e0" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d={`M -50 -130 Q ${hx * 0.4} ${(hy - 130) / 2 - 30} ${hx} ${hy}`} stroke={OL} strokeWidth={46} fill="none" strokeLinecap="round" />
			<path d={`M -50 -130 Q ${hx * 0.4} ${(hy - 130) / 2 - 30} ${hx} ${hy}`} stroke="#fbfaf6" strokeWidth={34} fill="none" strokeLinecap="round" />
			<circle cx={hx} cy={hy} r={34} fill="#fbfaf6" stroke={OL} strokeWidth={6} />
			<path d={`M ${hx - 26} ${hy - 6} L ${hx - 84} ${hy + 4 - hiss * 6} L ${hx - 30} ${hy + 12} Z`} fill="#f08a2a" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			{hiss > 0.1 && <path d={`M ${hx - 28} ${hy + 10} L ${hx - 80} ${hy + 14 + hiss * 18} L ${hx - 30} ${hy + 20} Z`} fill="#e86a1a" stroke={OL} strokeWidth={5} strokeLinejoin="round" />}
			<circle cx={hx - 30} cy={hy - 22} r={10} fill="#f08a2a" stroke={OL} strokeWidth={3} />
			{sleep ? <path d={`M ${hx - 10} ${hy - 6} q 8 6 16 0`} stroke={OL} strokeWidth={4} fill="none" /> : <g><circle cx={hx - 4} cy={hy - 6} r={7} fill={OL} /><path d={`M ${hx - 16} ${hy - 20} L ${hx + 8} ${hy - 12}`} stroke={OL} strokeWidth={5} strokeLinecap="round" /></g>}
		</g>
	);
};
/* metal bucket (origin = bottom centre). tip rotates about the bottom-left; water / berries inside */
const Bucket: React.FC<{fill?: 'water' | 'berries' | 'few' | 'none'; s?: number; shake?: number; t?: number}> = ({fill = 'none', s = 1, shake = 0, t = 0}) => (
	<g transform={`scale(${s}) rotate(${shake * Math.sin(t * 40) * 6})`}>
		<path d="M -70 -150 Q 0 -230 70 -150" stroke={OL} strokeWidth={6} fill="none" />
		{fill === 'berries' && Array.from({length: 9}).map((_, i) => <circle key={i} cx={-50 + (i % 5) * 25} cy={-150 - Math.floor(i / 5) * 18 - (i % 2) * 6} r={16} fill="#e8384a" stroke={OL} strokeWidth={3} />)}
		{fill === 'few' && [-14, 10, 26].map((x) => <circle key={x} cx={x} cy={-22} r={14} fill="#e8384a" stroke={OL} strokeWidth={3} />)}
		<path d="M -76 -150 L 76 -150 L 58 0 L -58 0 Z" fill="#b8c0cc" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<path d="M -70 -110 L 70 -110 M -64 -50 L 64 -50" stroke="#9aa2b0" strokeWidth={6} />
		<ellipse cx={0} cy={-150} rx={76} ry={14} fill={fill === 'water' ? '#8ec4e8' : '#7a828e'} stroke={OL} strokeWidth={5} />
		<path d="M -40 -140 L -30 -10" stroke="#e8ecf4" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
	</g>
);
const Suitcase: React.FC<{wheel?: number}> = ({wheel = 1}) => (
	<g>
		<rect x={-8} y={-430} width={16} height={130} fill="#8a92a0" stroke={OL} strokeWidth={4} />
		<rect x={-50} y={-446} width={100} height={22} rx={10} fill="#5a6070" stroke={OL} strokeWidth={4} />
		<R x={-130} y={-310} w={260} h={300} f="#e86a8a" r={26} sw={7} />
		{[-70, 0, 70].map((x) => <line key={x} x1={x} y1={-290} x2={x} y2={-30} stroke="#d0506e" strokeWidth={8} />)}
		<path d={STAR} transform="translate(60 -230) scale(1.1)" fill={YEL} stroke={OL} strokeWidth={3} />
		<circle cx={-80} cy={4} r={20} fill="#3a3440" stroke={OL} strokeWidth={4} />
		{wheel > 0 && <circle cx={80} cy={4} r={20} fill="#3a3440" stroke={OL} strokeWidth={4} />}
	</g>
);
const Pie: React.FC<{bite?: number}> = ({bite = 0}) => (
	<g>
		<path d="M -46 10 Q -50 -26 0 -30 Q 50 -26 46 10 Z" fill="#e8a858" stroke={OL} strokeWidth={4} />
		{bite > 0 && <circle cx={40} cy={-14} r={20} fill="#fbe6d0" />}
		<path d="M -30 -12 q 10 -6 20 0 M 4 -14 q 10 -6 20 0" stroke="#c4843a" strokeWidth={4} fill="none" />
	</g>
);
const PieTray: React.FC = () => (
	<g>
		<ellipse cx={0} cy={0} rx={110} ry={26} fill="#f4f0ea" stroke={OL} strokeWidth={5} />
		{[-50, 0, 50].map((x) => <g key={x} transform={`translate(${x} -14) scale(0.8)`}><Pie /></g>)}
	</g>
);
const Cat: React.FC<{t: number; sleep?: boolean}> = ({t, sleep}) => (
	<g>
		<path d="M -90 20 Q -100 -60 0 -60 Q 100 -60 90 20 Z" fill="#e8a060" stroke={OL} strokeWidth={5} />
		<path d={`M 80 0 q 60 ${-30 + 10 * Math.sin(t * 3)} 40 -80`} stroke={OL} strokeWidth={22} fill="none" strokeLinecap="round" />
		<path d={`M 80 0 q 60 ${-30 + 10 * Math.sin(t * 3)} 40 -80`} stroke="#e8a060" strokeWidth={12} fill="none" strokeLinecap="round" />
		<circle cx={-60} cy={-60} r={46} fill="#e8a060" stroke={OL} strokeWidth={5} />
		<path d="M -98 -84 L -92 -128 L -70 -100 Z M -50 -102 L -28 -126 L -24 -86 Z" fill="#e8a060" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		{sleep ? <path d="M -80 -62 q 8 6 14 0 M -50 -62 q 8 6 14 0" stroke={OL} strokeWidth={4} fill="none" /> : <g><circle cx={-74} cy={-62} r={6} fill={OL} /><circle cx={-46} cy={-62} r={6} fill={OL} /></g>}
		<path d="M -66 -46 l 6 6 l 6 -6" stroke={OL} strokeWidth={3} fill="none" />
		{[-20, 20, 50].map((x) => <path key={x} d={`M ${x} -50 q 6 20 0 40`} stroke="#c47c40" strokeWidth={6} fill="none" />)}
	</g>
);
/* little yellow umbrella, closed / open, star sticker (prop px, origin = handle) */
const KidUmb: React.FC<{open?: number; t?: number; s?: number}> = ({open = 1, t = 0, s = 0.4}) => (
	<g transform={`scale(${s})`}>
		<Umbrella c={YEL} c2={YEL2} open={open} t={t} drops={false} />
		{open > 0.5 && <path d={STAR} transform="translate(150 -520) scale(2.2)" fill="#fff" stroke={OL} strokeWidth={4} />}
	</g>
);
/* Galya's kerchief with sunflowers, over the head (e = eye point, s = figure scale) */
const Kerchief: React.FC<{e: V2; s: number}> = ({e, s}) => {
	const k = s / 0.25;
	return (
		<g transform={`translate(${e[0]} ${e[1]}) scale(${k})`}>
			<path d="M -118 -6 Q -130 -150 0 -158 Q 130 -150 118 -6 Q 100 -60 0 -66 Q -100 -60 -118 -6 Z" fill="#e85a4a" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			{[[-60, -110], [10, -128], [70, -100], [-20, -86]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{Array.from({length: 6}).map((_, j) => <ellipse key={j} cx={0} cy={-9} rx={5} ry={9} transform={`rotate(${j * 60})`} fill={YEL} />)}<circle r={6} fill="#6a4020" /></g>)}
			<path d="M 100 30 Q 126 50 112 80 L 92 60 Z M 100 30 Q 140 40 150 64 L 116 56 Z" fill="#e85a4a" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		</g>
	);
};
const Straw: React.FC<{e: V2; s: number}> = ({e, s}) => {
	const k = s / 0.25;
	return <g transform={`translate(${e[0]} ${e[1]}) scale(${k})`} stroke="#e8c45a" strokeWidth={6} strokeLinecap="round">{[[-60, -150, -10, -200], [-20, -160, 40, -190], [20, -150, 70, -210], [-80, -120, -120, -170]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} />)}</g>;
};
const Panama: React.FC<{e: V2; s: number}> = ({e, s}) => {
	const k = s / 0.25;
	return (
		<g transform={`translate(${e[0]} ${e[1]}) scale(${k})`}>
			<ellipse cx={0} cy={-100} rx={230} ry={46} fill="#f6e6b0" stroke={OL} strokeWidth={5} />
			<path d="M -120 -110 Q -110 -210 0 -214 Q 110 -210 120 -110 Z" fill="#f6e6b0" stroke={OL} strokeWidth={5} />
			<path d="M -118 -128 Q 0 -150 118 -128 L 120 -108 Q 0 -128 -120 -108 Z" fill="#f08aa8" stroke={OL} strokeWidth={4} />
		</g>
	);
};

/* ================= sets ================= */
const Sky: React.FC<{c1?: string; c2?: string}> = ({c1 = '#9ad0f0', c2 = '#e8f4fa'}) => (
	<g>
		<defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
		<rect x={-400} y={-200} width={1880} height={1900} fill="url(#sky3)" />
		{[[100, 260], [700, 180], [1200, 320]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse cx={0} cy={0} rx={140} ry={50} fill="#fff" /><ellipse cx={-70} cy={10} rx={80} ry={40} fill="#fff" /><ellipse cx={80} cy={14} rx={90} ry={36} fill="#fff" /></g>)}
	</g>
);
const Ground: React.FC<{c?: string}> = ({c = '#8cc070'}) => (
	<g>
		<rect x={-400} y={GY - 20} width={1880} height={800} fill={c} />
		{Array.from({length: 40}).map((_, i) => <path key={i} d={`M ${-380 + (i * 137) % 1840} ${GY + 40 + (i * 89) % 600} l 8 -26 l 8 26 l 8 -18`} stroke="#6aa050" strokeWidth={5} fill="none" strokeLinecap="round" />)}
	</g>
);
/* country road + sign + leaving bus */
const Road: React.FC<{t: number; bus?: number}> = ({t, bus = 0}) => (
	<g>
		<Sky />
		<path d="M -400 1300 Q 200 1180 600 1260 Q 1000 1320 1480 1220 L 1480 1700 L -400 1700 Z" fill="#a8d088" />
		{Array.from({length: 7}).map((_, i) => <g key={i} transform={`translate(${-300 + i * 280} ${1230 + (i % 2) * 30})`}><path d="M 0 0 L 0 -90" stroke="#6a4a30" strokeWidth={14} /><circle cx={0} cy={-120} r={60} fill="#5a9a5a" stroke={OL} strokeWidth={5} /></g>)}
		<Ground />
		<path d="M 300 1580 L 780 1580 L 1300 2300 L -200 2300 Z" fill="#d8b88a" />
		{Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={200 + (i * 173) % 700} cy={1700 + (i * 61) % 400} rx={14} ry={6} fill="#b89868" />)}
		{bus >= 0 && <g transform={`translate(${620 + bus * 900} 1560)`}>
			<R x={0} y={-300} w={520} h={260} f="#e8c860" r={30} sw={8} />
			{[30, 150, 270, 390].map((x) => <R key={x} x={x} y={-270} w={100} h={90} f="#bfe0f4" r={10} sw={5} />)}
			{[100, 420].map((x) => <circle key={x} cx={x} cy={-40} r={44} fill="#3a3440" stroke={OL} strokeWidth={6} />)}
			<circle cx={-10} cy={-90} r={20} fill="#f6e6a0" stroke={OL} strokeWidth={4} />
		</g>}
		{bus > 0 && Array.from({length: 8}).map((_, i) => <circle key={i} cx={560 + bus * 900 - i * 60} cy={1520 - (i % 3) * 30} r={40 + i * 10} fill="#e8d8b8" opacity={0.5 - i * 0.05} />)}
		<g transform="translate(140 1600)">
			<rect x={-8} y={-320} width={16} height={320} fill="#7a7e88" stroke={OL} strokeWidth={4} />
			<R x={-150} y={-380} w={300} h={90} f="#fffaf2" r={8} sw={6} />
			<rect x={-136} y={-366} width={272} height={62} fill="none" stroke="#3a6aa8" strokeWidth={4} />
			<Tx x={0} y={-320} s={46} c="#3a6aa8">СОСНОВКА</Tx>
		</g>
	</g>
);
/* two yards side by side: Galya's (left) and Nina's (right), wooden houses, gates */
const GATE_G = 300, GATE_N = 860;
const Yards: React.FC<{t: number; gateG?: number; gateN?: number}> = ({t, gateG = 0, gateN = 0}) => {
	const house = (x: number, c: string, roof: string, umb?: boolean) => (
		<g transform={`translate(${x} 0)`}>
			<R x={-300} y={560} w={600} h={560} f={c} r={6} sw={8} />
			{Array.from({length: 9}).map((_, i) => <line key={i} x1={-296} y1={620 + i * 56} x2={296} y2={620 + i * 56} stroke="#00000022" strokeWidth={5} />)}
			<path d="M -360 580 L 0 300 L 360 580 Z" fill={roof} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
			<R x={-120} y={700} w={240} h={220} f="#bfe0f4" r={8} sw={7} />
			<path d="M 0 700 L 0 920 M -120 810 L 120 810" stroke={OL} strokeWidth={6} />
			<path d="M -150 690 L 150 690 L 130 720 L -130 720 Z" fill="#fffaf2" stroke={OL} strokeWidth={5} />
			{umb && <g transform="translate(70 900) rotate(-8)"><KidUmb open={0} s={0.28} /></g>}
			{Array.from({length: 4}).map((_, i) => <circle key={i} cx={-200 + i * 130} cy={1150} r={30} fill={['#f08aa8', '#f4c94c', '#fff', '#c9b6ea'][i]} stroke={OL} strokeWidth={4} />)}
		</g>
	);
	const fence = (x0: number, x1: number, gx: number, open: number) => (
		<g>
			{Array.from({length: Math.floor((x1 - x0) / 60)}).map((_, i) => {
				const x = x0 + i * 60;
				if (x > gx - 110 && x < gx + 110) return null;
				return <path key={i} d={`M ${x} 1600 L ${x} 1290 L ${x + 22} 1260 L ${x + 44} 1290 L ${x + 44} 1600 Z`} fill="#d8b890" stroke={OL} strokeWidth={5} strokeLinejoin="round" />;
			})}
			<rect x={x0} y={1360} width={x1 - x0} height={22} fill="#b8946c" stroke={OL} strokeWidth={4} />
			<rect x={x0} y={1500} width={x1 - x0} height={22} fill="#b8946c" stroke={OL} strokeWidth={4} />
			<g transform={`translate(${gx - 110} 0) scale(${Math.cos(open * 1.2)} 1)`}>
				<R x={0} y={1250} w={220} h={350} f="#c8a070" r={6} sw={6} />
				<path d="M 10 1260 L 210 1590 M 210 1260 L 10 1590" stroke="#a8804c" strokeWidth={10} />
			</g>
		</g>
	);
	return (
		<g>
			<Sky />
			{house(GATE_G - 20, '#e8c8a0', '#c8584a')}
			{house(GATE_N + 40, '#b8d0c0', '#5a7ab0', true)}
			<Ground />
			{fence(-400, 580, GATE_G, gateG)}
			{fence(600, 1480, GATE_N, gateN)}
			<rect x={575} y={1240} width={30} height={380} fill="#8a6a4a" stroke={OL} strokeWidth={5} />
			<path d="M -400 1640 L 1480 1640" stroke="#d8b88a" strokeWidth={120} />
			{Array.from({length: 12}).map((_, i) => <ellipse key={i} cx={-300 + i * 160} cy={1650 + (i % 3) * 20} rx={16} ry={6} fill="#b89868" />)}
		</g>
	);
};
/* the strawberry garden */
const Garden: React.FC = () => (
	<g>
		<Sky />
		<path d="M -400 1100 L 1480 1100 L 1480 1700 L -400 1700 Z" fill="#a8d088" />
		{[0, 1, 2].map((i) => <rect key={i} x={-400} y={1080 - i * 4} width={1880} height={24} fill="#d8b890" stroke={OL} strokeWidth={4} opacity={i ? 0 : 1} />)}
		<Ground c="#9a7050" />
		{[0, 1, 2, 3].map((r) => (
			<g key={r}>
				<path d={`M -400 ${1640 + r * 150} L 1480 ${1640 + r * 150}`} stroke="#7a5038" strokeWidth={60} />
				{Array.from({length: 12}).map((_, i) => {
					const x = -360 + i * 160 + (r % 2) * 80, y = 1620 + r * 150;
					return <g key={i}><path d={`M ${x - 40} ${y} q 40 -70 80 0 M ${x - 20} ${y} q 20 -90 40 0`} fill="#5aa04a" stroke={OL} strokeWidth={4} />{i % 2 === 0 && <circle cx={x + 30} cy={y - 6} r={14} fill="#e8384a" stroke={OL} strokeWidth={3} />}</g>;
				})}
			</g>
		))}
	</g>
);
/* hay seen from above */
const HayTop: React.FC = () => (
	<g>
		<rect x={-400} y={-200} width={1880} height={2400} fill="#e8c46a" />
		{Array.from({length: 160}).map((_, i) => {
			const x = ((i * 97) % 1800) - 360, y = ((i * 211) % 2300) - 150, a = (i * 37) % 180;
			return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * 70} y2={y + Math.sin(a) * 70} stroke={i % 3 ? '#d4a84a' : '#f6dc8a'} strokeWidth={6} strokeLinecap="round" />;
		})}
	</g>
);
/* Galya's veranda at night in the storm: window with rain, leak from the ceiling into a basin, the cot */
const Veranda: React.FC<{t: number; flash?: number}> = ({t, flash = 0}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#6a5a6a" />
		{Array.from({length: 18}).map((_, i) => <rect key={i} x={-400 + i * 110} y={0} width={104} height={GY} fill="#76667a" />)}
		<R x={140} y={360} w={800} h={620} f="#2a3050" r={6} sw={10} />
		<g clipPath="url(#vwin)"><clipPath id="vwin"><rect x={150} y={370} width={780} height={600} /></clipPath><g transform="translate(150 370) scale(0.72)"><Rain t={t} k={1.4} n={70} c="#c8d8ff" /></g></g>
		<rect x={150} y={370} width={780} height={600} fill="#fffef0" opacity={flash * 0.7} />
		<path d="M 540 360 L 540 980 M 140 670 L 940 670" stroke={OL} strokeWidth={10} />
		<rect x={-400} y={0} width={1880} height={70} fill="#4a3a48" />
		<rect x={-400} y={GY} width={1880} height={600} fill="#8a6a50" />
		{Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 150} y1={GY} x2={-400 + i * 150 + (i * 150 - 540) * 0.3} y2={2200} stroke="#6e5240" strokeWidth={5} />)}
		{/* cot */}
		<g transform="translate(300 1640)">
			<path d="M -260 0 L -220 -120 L 260 -120 L 300 0" stroke="#7a8290" strokeWidth={10} fill="none" />
			<R x={-240} y={-150} w={500} h={40} f="#8ab8a0" r={10} sw={6} />
			<ellipse cx={-160} cy={-160} rx={70} ry={26} fill="#fffaf2" stroke={OL} strokeWidth={5} />
			<ellipse cx={20} cy={-150} rx={90} ry={22} fill="#5a7ab0" opacity={0.7} />
		</g>
		{/* leak + basin */}
		{[0, 1, 2].map((i) => {
			const ph = (t * 1.4 + i / 3) % 1;
			return <path key={i} d="M 0 -18 Q 10 0 0 8 Q -10 0 0 -18 Z" transform={`translate(320 ${70 + ph * 1400})`} fill="#a8d0ff" stroke={OL} strokeWidth={2} />;
		})}
		<g transform="translate(330 1500)"><path d="M -90 -50 L 90 -50 L 70 0 L -70 0 Z" fill="#c8ccd6" stroke={OL} strokeWidth={6} /><ellipse cx={0} cy={-50} rx={90} ry={14} fill="#8ec4e8" stroke={OL} strokeWidth={4} /></g>
		<g transform="translate(760 1560)"><path d="M -60 -36 L 60 -36 L 48 0 L -48 0 Z" fill="#e8a868" stroke={OL} strokeWidth={5} /><ellipse cx={0} cy={-36} rx={60} ry={10} fill="#8ec4e8" stroke={OL} strokeWidth={4} /></g>
	</g>
);
/* Nina's room at night: one bed, sofa with jars and the cat, the yellow umbrella on a nail */
const NinaRoom: React.FC<{t: number; flash?: number; umbGlow?: number}> = ({t, flash = 0, umbGlow = 0}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#5a4a66" />
		{Array.from({length: 30}).map((_, i) => <circle key={i} cx={-380 + (i % 10) * 190} cy={150 + Math.floor(i / 10) * 420} r={16} fill="#6a5a78" />)}
		<R x={620} y={300} w={360} h={460} f="#1e2440" r={6} sw={9} />
		<g clipPath="url(#nwin)"><clipPath id="nwin"><rect x={630} y={310} width={340} height={440} /></clipPath><g transform="translate(630 310) scale(0.35)"><Rain t={t} k={1.4} n={60} c="#c8d8ff" /></g></g>
		<rect x={630} y={310} width={340} height={440} fill="#fffef0" opacity={flash * 0.8} />
		<path d="M 800 300 L 800 760 M 620 530 L 980 530" stroke={OL} strokeWidth={8} />
		{/* nail + the little yellow umbrella in the corner */}
		<circle cx={130} cy={520} r={8} fill={OL} />
		{umbGlow > 0 && <circle cx={130} cy={720} r={170} fill="#fff2a0" opacity={0.35 * umbGlow} />}
		<g transform="translate(130 540) rotate(180)"><KidUmb open={0} s={0.42} /></g>
		<path d={STAR} transform="translate(126 760) scale(0.7)" fill="#fff" stroke={OL} strokeWidth={3} />
		{/* bed (side view, along the back wall) */}
		<rect x={-400} y={GY} width={1880} height={600} fill="#7a5a44" />
		{Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 150} y1={GY} x2={-400 + i * 150 + (i * 150 - 540) * 0.3} y2={2200} stroke="#62483a" strokeWidth={5} />)}
	</g>
);
const JarSofa: React.FC<{x: number; t: number}> = ({x, t}) => (
	<g transform={`translate(${x} 0)`}>
		<R x={-200} y={1240} w={400} h={360} f="#8a6a9a" r={30} sw={8} />
		<R x={-230} y={1380} w={460} h={140} f="#9a7aaa" r={20} sw={7} />
		{[-150, -90, -30, 40, 100].map((jx, i) => <g key={jx} transform={`translate(${jx} 1380)`}><R x={-26} y={-80} w={52} h={80} f={['#e8384a', '#f4a030', '#8a3a6a', '#e8384a', '#f4c94c'][i]} r={8} sw={4} /><rect x={-28} y={-92} width={56} height={16} rx={4} fill="#fffaf2" stroke={OL} strokeWidth={3} /></g>)}
		<g transform="translate(150 1370) scale(0.8)"><Cat t={t} sleep /></g>
	</g>
);
/* the bed seen from above (top-down), pillows at the top */
const BED = {x: 540, y0: 260, w: 900, h: 1700};
const BedTop: React.FC<{wall?: number}> = ({wall = 1}) => (
	<g>
		<rect x={-400} y={-200} width={1880} height={2400} fill="#5a4436" />
		{Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 150} y1={-200} x2={-400 + i * 150} y2={2200} stroke="#4a362a" strokeWidth={5} />)}
		<R x={BED.x - BED.w / 2 - 20} y={BED.y0 - 60} w={BED.w + 40} h={BED.h + 80} f={wood} r={24} sw={8} />
		<R x={BED.x - BED.w / 2} y={BED.y0} w={BED.w} h={BED.h} f="#f4f0ea" r={20} sw={7} />
		{[-1, 1].map((sd) => <path key={sd} d={`M ${BED.x + sd * 220 - 170} ${BED.y0 + 40} Q ${BED.x + sd * 220} ${BED.y0 + 20} ${BED.x + sd * 220 + 170} ${BED.y0 + 40} Q ${BED.x + sd * 220 + 190} ${BED.y0 + 140} ${BED.x + sd * 220 + 170} ${BED.y0 + 250} Q ${BED.x + sd * 220} ${BED.y0 + 270} ${BED.x + sd * 220 - 170} ${BED.y0 + 250} Q ${BED.x + sd * 220 - 190} ${BED.y0 + 140} ${BED.x + sd * 220 - 170} ${BED.y0 + 40} Z`} fill="#fffaf2" stroke={OL} strokeWidth={6} />)}
	</g>
);
/* pillow wall down the middle (drawn over the figures). k = how much of it is built */
const PillowWall: React.FC<{k?: number; gap?: number}> = ({k = 1, gap = 0}) => (
	<g>
		{[0, 1, 2, 3].map((i) => i < k * 4 && <g key={i} transform={`translate(${BED.x + (i === 1 ? gap : 0)} ${BED.y0 + 420 + i * 300}) rotate(${(i % 2 ? 4 : -4)})`}><R x={-80} y={-150} w={160} h={300} f={['#f6c6d8', '#c9b6ea', '#fff2b8', '#bfe0d0'][i]} r={60} sw={6} /><path d="M -50 -110 q 50 -16 100 0" stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.6} /></g>)}
	</g>
);
/* blanket over both, from the chest down */
const QuiltTop: React.FC<{y: number}> = ({y}) => (
	<g>
		<path d={`M ${BED.x - BED.w / 2 - 10} ${y} Q ${BED.x} ${y - 30} ${BED.x + BED.w / 2 + 10} ${y} L ${BED.x + BED.w / 2 + 10} ${BED.y0 + BED.h + 10} L ${BED.x - BED.w / 2 - 10} ${BED.y0 + BED.h + 10} Z`} fill="#8ab8a0" stroke={OL} strokeWidth={8} />
		{Array.from({length: 12}).map((_, i) => <path key={i} d={HEART} transform={`translate(${BED.x - 360 + (i % 4) * 240} ${y + 160 + Math.floor(i / 4) * 300}) scale(1.4)`} fill="#f6e08a" opacity={0.8} />)}
		<path d={`M ${BED.x - BED.w / 2} ${y + 40} Q ${BED.x} ${y + 10} ${BED.x + BED.w / 2} ${y + 40}`} stroke="#fffaf2" strokeWidth={16} fill="none" opacity={0.6} />
	</g>
);
/* Galya's kitchen in the morning (Nina's house through the window) */
const Kitchen: React.FC<{t: number; out?: React.ReactNode}> = ({t, out}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#f2e2c4" />
		{Array.from({length: 18}).map((_, i) => <rect key={i} x={-400 + i * 110} y={0} width={55} height={GY} fill="#ecd8b4" />)}
		<R x={200} y={300} w={680} h={620} f="#bfe0f4" r={6} sw={10} />
		<g clipPath="url(#kwin)"><clipPath id="kwin"><rect x={210} y={310} width={660} height={600} /></clipPath>{out}</g>
		<path d="M 540 300 L 540 920 M 200 610 L 880 610" stroke={OL} strokeWidth={10} />
		<path d="M 170 290 Q 260 420 200 940 L 120 940 L 120 290 Z M 910 290 Q 820 420 880 940 L 960 940 L 960 290 Z" fill="#f08aa8" stroke={OL} strokeWidth={6} />
		<R x={150} y={930} w={780} h={30} f={wood} r={6} sw={6} />
		<g transform="translate(300 900)"><path d="M -30 0 L 30 0 L 22 30 L -22 30 Z" fill="#e8a868" stroke={OL} strokeWidth={4} /><path d="M 0 0 q -20 -50 0 -80 q 20 30 0 80" fill="#5aa04a" stroke={OL} strokeWidth={4} /></g>
		<rect x={-400} y={GY} width={1880} height={600} fill="#b08a64" />
		{Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 150} y1={GY} x2={-400 + i * 150 + (i * 150 - 540) * 0.3} y2={2200} stroke="#967252" strokeWidth={5} />)}
	</g>
);
/* what Dasha sees through the kitchen window: Nina's window with the umbrella, Tim feeding the goose */
const OutView: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={200} y={300} width={700} height={640} fill="#bfe6fa" />
		<rect x={200} y={700} width={700} height={260} fill="#8cc070" />
		<R x={560} y={380} w={300} h={320} f="#b8d0c0" r={4} sw={6} />
		<R x={620} y={450} w={170} h={140} f="#fff6d0" r={4} sw={5} />
		<g transform="translate(700 590) rotate(-8)"><KidUmb open={0} s={0.17} /></g>
		<path d="M 200 760 L 900 760" stroke="#d8b890" strokeWidth={30} />
		<g transform="translate(400 880)"><Goose x={0} y={0} t={t} s={0.3} dir={-1} neck={0.3 + 0.2 * Math.sin(t * 4)} /></g>
	</g>
);
/* old photo of little Dasha in the yellow raincoat with the yellow umbrella */
const OldPhoto: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#3a2e2a" />
		<g transform={`translate(540 900) rotate(${-3 + Math.sin(t * 0.8)}) scale(${1 + 0.03 * Math.sin(t)})`}>
			<R x={-400} y={-520} w={800} h={980} f="#fbf4e4" r={6} sw={8} />
			<rect x={-360} y={-480} width={720} height={760} fill="#8a9cb0" />
			<g clipPath="url(#oph)"><clipPath id="oph"><rect x={-360} y={-480} width={720} height={760} /></clipPath>
				<g transform="translate(-360 -480) scale(0.66)"><Rain t={0.3} k={1.6} n={50} c="#dce8f6" /></g>
				<rect x={-360} y={120} width={720} height={160} fill="#6a7a5a" />
				{Array.from({length: 10}).map((_, i) => <path key={i} d={`M ${-360 + i * 76} 120 L ${-360 + i * 76} -80 L ${-340 + i * 76} -110 L ${-320 + i * 76} -80 L ${-320 + i * 76} 120 Z`} fill="#b89a78" stroke={OL} strokeWidth={4} />)}
				{/* the girl: yellow raincoat, plum hair, star clip, holding the umbrella */}
				<g transform="translate(-20 250)">
					<path d="M -110 0 L -80 -260 Q 0 -300 80 -260 L 110 0 Z" fill={YEL} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
					{[-100, -60].map((y) => <circle key={y} cx={0} cy={y - 60} r={9} fill="#fff" stroke={OL} strokeWidth={3} />)}
					<rect x={-50} y={0} width={30} height={60} fill="#f9dcca" stroke={OL} strokeWidth={4} /><rect x={20} y={0} width={30} height={60} fill="#f9dcca" stroke={OL} strokeWidth={4} />
					<ellipse cx={-36} cy={66} rx={30} ry={14} fill="#e85a4a" stroke={OL} strokeWidth={4} /><ellipse cx={36} cy={66} rx={30} ry={14} fill="#e85a4a" stroke={OL} strokeWidth={4} />
					<circle cx={0} cy={-360} r={110} fill="#f9dcca" stroke={OL} strokeWidth={6} />
					<path d="M -116 -360 Q -120 -480 0 -484 Q 120 -480 116 -360 Q 90 -430 0 -420 Q -90 -430 -116 -360 Z" fill="#8a6ca6" stroke={OL} strokeWidth={5} />
					<path d="M -116 -360 Q -130 -280 -100 -230 L -80 -330 Z M 116 -360 Q 130 -280 100 -230 L 80 -330 Z" fill="#8a6ca6" stroke={OL} strokeWidth={5} />
					<path d={STAR} transform="translate(70 -430) scale(1.1)" fill={YEL} stroke={OL} strokeWidth={3} />
					<ellipse cx={-38} cy={-350} rx={14} ry={20} fill="#3a2a48" /><ellipse cx={38} cy={-350} rx={14} ry={20} fill="#3a2a48" />
					<circle cx={-34} cy={-358} r={5} fill="#fff" /><circle cx={42} cy={-358} r={5} fill="#fff" />
					<path d="M -20 -300 Q 0 -286 20 -300" stroke={OL} strokeWidth={5} fill="none" />
					<ellipse cx={-70} cy={-318} rx={20} ry={10} fill="#f07a9a" opacity={0.5} /><ellipse cx={70} cy={-318} rx={20} ry={10} fill="#f07a9a" opacity={0.5} />
					<path d="M 90 -200 Q 150 -160 170 -120" stroke={YEL} strokeWidth={40} strokeLinecap="round" fill="none" />
					<path d="M 90 -200 Q 150 -160 170 -120" stroke={OL} strokeWidth={5} fill="none" opacity={0.4} />
					<g transform="translate(175 -110)"><KidUmb open={1} s={0.45} /></g>
				</g>
			</g>
			<Tx x={0} y={400} s={46} c="#4a4a7a" rot={-2}>Сосновка, гроза</Tx>
		</g>
	</g>
);
/* the dream: a little boy crying in the rain, a small hand gives him a yellow umbrella; no face of the girl */
const Dream: React.FC<{t: number; k: number}> = ({t, k}) => (
	<g>
		<rect width={1080} height={1920} fill="#4a5470" />
		<g transform="translate(0 0)"><Rain t={t} k={1.5} n={90} c="#c8d8ff" /></g>
		<rect x={0} y={1300} width={1080} height={620} fill="#4a5a48" />
		{Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${i * 80} 1320 L ${i * 80} 1000 L ${20 + i * 80} 970 L ${40 + i * 80} 1000 L ${40 + i * 80} 1320 Z`} fill="#7a6a5a" stroke={OL} strokeWidth={4} />)}
		{/* little boy, sitting by the fence, crying */}
		<g transform="translate(480 1420)">
			<path d="M -120 0 Q -130 -200 0 -210 Q 130 -200 120 0 Z" fill="#a9c6ea" stroke={OL} strokeWidth={6} />
			<circle cx={0} cy={-300} r={120} fill="#f9dcca" stroke={OL} strokeWidth={6} />
			<path d="M -124 -310 Q -110 -440 0 -436 Q 110 -440 124 -310 Q 60 -380 -20 -360 Q -80 -350 -124 -310 Z" fill="#3a3446" stroke={OL} strokeWidth={5} />
			<path d="M -60 -300 q 20 -14 40 0 M 20 -300 q 20 -14 40 0" stroke={OL} strokeWidth={6} fill="none" />
			<path d="M -40 -290 q -6 40 -10 70 M 40 -290 q 6 40 10 70" stroke="#a8d0ff" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
			<path d="M -24 -236 Q 0 -256 24 -236" stroke={OL} strokeWidth={6} fill="none" />
		</g>
		{/* the small hand from the right with the umbrella */}
		<g transform={`translate(${1180 - 420 * k} 1180)`}>
			<path d="M 0 0 L 400 30" stroke={YEL} strokeWidth={60} strokeLinecap="round" />
			<circle cx={-10} cy={0} r={34} fill="#f9dcca" stroke={OL} strokeWidth={5} />
			<g transform="translate(-10 20)"><KidUmb open={1} s={0.5} /></g>
		</g>
		<rect width={1080} height={1920} fill="#2a2440" opacity={0.25} />
		<rect width={1080} height={1920} fill="none" />
	</g>
);

/* ================= helpers for scenes ================= */
const SC = 0.25;
const galyaKerchief = (x: number, y: number, t: number, s = SC) => <Kerchief e={eyeAt('galya', x, y, t, 0, s)} s={s * (CAST.galya.k ?? 1)} />;
/* Nina holds the cat at her chest */
const ninaCat = (x: number, y: number, t: number): Partial<FP> => ({reachL: [-140, 1150], reachR: [160, 1180], holdL: {grip: 'palm', w: 4}, holdR: {grip: 'palm', w: 4}});
const catAt = (x: number, y: number, t: number) => {
	const F = FP_('nina', x, y, t);
	const a = palmScreen(F, -1, [-140, 1150]), b = palmScreen(F, 1, [160, 1180]);
	return <g transform={`translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - 10}) scale(0.55)`}><Cat t={t} /></g>;
};
const PHONE = (t: number, c = '#c9b6ea') => <g transform="scale(1.1)"><Phone c={c} t={t} scr="video" /></g>;
const H2 = (t: number) => <Hearts x={540} y={700} t={t} at={0} n={0} />;

/* ================= shots ================= */
const SHOTS: Shot[] = [
	/* 0. Даша приехала к бабушке. */
	{
		t0: 0,
		cam: (lt) => [520, 1250, kf(lt, [[0, 1.1], [3.2, 1.2]])],
		draw: (t) => {
			const dF = FP_('dashaS', 420, G, t);
			return (
				<g>
					<Road t={t} bus={ramp(t, 0, 3) * 1.2} />
					<g transform="translate(560 1720)"><Suitcase /></g>
					<Side id="dashaS" x={420} y={G} t={t} spk="d" expr="calm" look={0.6} reachR={reachTo(dF, 1, [560, 1300])} />
					<Side id="lyova" x={260} y={G + 20} t={t} spk="l" expr="happy" look={0.4} reachR={[150, 760]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 24}} />
				</g>
			);
		},
		over: (t) => <Cap t={t} at={0.3} until={3.2} text="КАНИКУЛЫ" y={330} />,
	},
	/* 1. Без интернета. Без людей. Без Тима. — phone: no signal; she frowns */
	{
		t0: L(1) - 0.15,
		cam: (lt) => [440, 1000, kf(lt, [[0, 1.8], [2.6, 1.95]])],
		draw: (t) => (
			<g>
				<Road t={t} bus={-1} />
				<Side id="dashaS" x={420} y={G} t={t} spk="d" expr={t > WS(1, 3) ? 'smug' : 'sad'} look={0} reachR={[170, 700]} holdR={{node: PHONE(t), grip: 'palm', w: 24}} />
			</g>
		),
		over: (t) => <g>{t < WS(1, 2) && <Bang x={760} y={620} t={t} at={L(1)} text="0 сети" c="#e8e2f0" />}</g>,
	},
	/* 2. «Наконец-то.» */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [420, 980, kf(lt, [[0, 2.0], [1.4, 2.1]])],
		draw: (t) => (
			<g>
				<Road t={t} bus={-1} />
				<Side id="dashaS" x={420} y={G} t={t} spk="d" expr="smug" look={0} tilt={-6} reachL={[-560, 300]} reachR={[560, 300]} />
			</g>
		),
	},
	/* 3. У калитки её встречает гусь Генерал. */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [380, 1380, kf(lt, [[0, 1.3], [2.2, 1.45]])],
		draw: (t) => {
			const out = ramp(t, L(3), L(3) + 0.8);
			const dx = 560 - 60 * ramp(t, WS(3, 4), WS(3, 4) + 0.5);
			return (
				<g>
					<Yards t={t} gateG={out} />
					<Goose x={GATE_G - 40 + 120 * out} y={1700} t={t} dir={-1} neck={0.6 * ramp(t, WS(3, 4), WS(3, 4) + 0.3)} hiss={t > WS(3, 4) ? 0.5 + 0.5 * Math.sin(t * 20) : 0} flap={t > WS(3, 4) ? 0.5 : 0} />
					<g transform={`translate(${dx + 140} 1760)`}><Suitcase wheel={0} /></g>
					<Side id="dashaS" x={dx} y={G + 20} t={t} spk="d" expr="shock" look={-0.8} walk={stepPh(t, WS(3, 4), WS(3, 4) + 0.5)} reachR={[260, 1250]} />
				</g>
			);
		},
		over: (t) => <g><Plate t={t} at={L(3) + 0.6} name="ГЕНЕРАЛ" sub="гусь бабы Гали" x={60} y={330} c="#e8a868" /><Bang x={300} y={720} t={t} at={WS(3, 4)} text="ШШШ!" c="#fff2a8" /></g>,
	},
	/* 4. Лёва: «Даша, беги! Я снимаю!» — goose chases her round and round */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [540, 1300, 1.0],
		draw: (t) => {
			const ph = (t - L(4)) * 1.6;
			const dx = 540 + 300 * Math.sin(ph), gx = 540 + 300 * Math.sin(ph - 0.9);
			const dir = Math.cos(ph) > 0 ? -1 : 1;
			return (
				<g>
					<Yards t={t} gateG={1} />
					<Side id="lyova" x={980} y={G + 40} t={t} spk="l" expr="happy" look={-0.8} reachR={[-60, 300]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 24}} reachL={[-200, 1300]} />
					<Side id="dashaS" x={dx} y={G + 10} t={t} spk="d" expr="tantrum" look={-dir * 0.8} walk={(t - L(4)) * 4} reachL={[-500, 200]} reachR={[500, 200]} mouth={0.8} />
					<Goose x={gx} y={1730} t={t} dir={dir} neck={0.8} hiss={0.7 + 0.3 * Math.sin(t * 20)} flap={1} run={1} />
				</g>
			);
		},
		over: (t) => <g><Bang x={540} y={520} t={t} at={L(4)} text="АААА!" c="#ffc0d8" /><g opacity={0.9}><circle cx={950} cy={360} r={14} fill="#e8384a" opacity={Math.sin(t * 6) > 0 ? 1 : 0.2} /><Tx x={1010} y={372} s={34} c="#fff">REC</Tx></g></g>,
	},
	/* 5. И тут кто-то накрывает гуся ведром. */
	{
		t0: L(5) - 0.15,
		cam: (lt) => [520, 1300, kf(lt, [[0, 1.05], [BAM - L(5) + 0.15, 1.05], [BAM - L(5) + 0.3, 1.2, 'out']])],
		draw: (t) => {
			const jump = ramp(t, L(5), BAM - 0.05);
			const tx = 1060 - 400 * jump, ty = G - 260 * Math.sin(Math.PI * jump);
			const gx = 560, gy = 1730;
			const down = t > BAM;
			const tF = FP_('timS', tx, ty, t);
			return (
				<g>
					<Yards t={t} gateG={1} />
					<Side id="dashaS" x={300} y={G + 10} t={t} spk="d" expr="shock" look={0.8} reachL={[-500, 200]} reachR={[500, 200]} />
					{!down && <Goose x={gx} y={gy} t={t} dir={1} neck={0.8} hiss={1} flap={1} />}
					<Side id="timS" x={tx} y={ty} t={t} spk="t" expr="angry" look={-0.8} reachL={down ? [-500, 1400] : reachTo(tF, -1, [gx + 40, gy - 340])} reachR={[300, 900]} holdL={down ? undefined : {node: <g transform="rotate(180) translate(0 -150)"><Bucket s={0.9} /></g>, grip: 'fist', w: 10}} />
					{down && <g transform={`translate(${gx} ${gy})`}><Bucket s={1.5} shake={1} t={t} /></g>}
				</g>
			);
		},
		over: (t) => <Bang x={560} y={900} t={t} at={BAM} until={BAM + 1} text="БАМ!" c="#fff2a8" />,
	},
	/* 6. Это Тим. */
	{
		t0: L(6) - 0.15,
		cam: (lt) => [660, 960, kf(lt, [[0, 1.9], [1.2, 2.05]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} />
				<g transform="translate(560 1730)"><Bucket s={1.5} shake={1} t={t} /></g>
				<Side id="timS" x={700} y={G} t={t} spk="t" expr="shock" look={-0.7} reachL={[-200, 1300]} reachR={[200, 1300]} />
				<Straw e={eyeAt('timS', 700, G, t)} s={SC} />
			</g>
		),
		over: (t) => <Plate t={t} at={L(6)} name="ТИМ" sub="тот самый" x={60} y={330} c="#7fa8dc" />,
	},
	/* 7. Даша: «Ты что, следишь за мной?!» */
	{
		t0: L(7) - 0.15,
		cam: (lt) => [380, 960, kf(lt, [[0, 1.9], [1.8, 2.0]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} />
				<Side id="dashaS" x={340} y={G + 10} t={t} spk="d" expr="tantrum" look={0.8} tilt={6} reachR={[640, 700]} reachL={[-260, 1250]} />
			</g>
		),
		over: (t) => <Anger x={600} y={540} t={t} at={L(7)} />,
	},
	/* 8. Тим: «Я тут каждое лето!» */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.3], [1.8, 1.38]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} />
				<g transform="translate(560 1730)"><Bucket s={1.5} shake={1} t={t} /></g>
				<Side id="dashaS" x={300} y={G + 10} t={t} spk="d" expr="angry" look={0.8} {...CROSS} />
				<Side id="timS" x={780} y={G} t={t} spk="t" expr="happy" look={-0.7} reachL={[-560, 700]} reachR={[560, 700]} />
				<Straw e={eyeAt('timS', 780, G, t)} s={SC} />
			</g>
		),
	},
	/* 9. А потом выходят бабушки. */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [560, 1250, kf(lt, [[0, 1.0], [1.8, 1.05]])],
		draw: (t) => {
			const gx = GATE_G - 160 + 120 * ramp(t, L(9), L(9) + 1), nx = GATE_N + 180 - 120 * ramp(t, L(9), L(9) + 1);
			return (
				<g>
					<Yards t={t} gateG={1} gateN={ramp(t, L(9), L(9) + 0.6)} />
					<g transform="translate(560 1730)"><Bucket s={1.5} shake={1} t={t} /></g>
					<Side id="dashaS" x={380} y={G + 30} t={t} spk="d" expr="shock" look={-0.6} />
					<Side id="timS" x={720} y={G + 30} t={t} spk="t" expr="shock" look={0.6} />
					<Side id="galya" x={gx} y={G - 60} t={t} spk="g" expr="smug" look={0.8} walk={stepPh(t, L(9), L(9) + 1)} reachL={[-200, 1200]} reachR={[260, 1100]} holdR={{node: <PieTray />, grip: 'palm', w: 30}} />
					{galyaKerchief(gx, G - 60, t)}
					<Side id="nina" x={nx} y={G - 60} t={t} spk="b" expr="smug" look={-0.8} walk={stepPh(t, L(9), L(9) + 1)} {...ninaCat(nx, G - 60, t)} />
					{catAt(nx, G - 60, t)}
				</g>
			);
		},
	},
	/* 10. Галя: «Нина, это твой?» */
	{
		t0: L(10) - 0.15,
		cam: (lt) => [260, 1000, kf(lt, [[0, 1.8], [1.6, 1.9]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} gateN={0.6} />
				<Side id="galya" x={260} y={G - 60} t={t} spk="g" expr="smug" look={0.9} reachR={[700, 900]} reachL={[-200, 1200]} />
				{galyaKerchief(260, G - 60, t)}
			</g>
		),
		over: (t) => <Plate t={t} at={L(10)} name="БАБА ГАЛЯ" sub="бабушка Даши" x={60} y={330} c="#e85a4a" />,
	},
	/* 11. Нина: «Мой. А это твоя?» */
	{
		t0: L(11) - 0.15,
		cam: (lt) => [860, 1000, kf(lt, [[0, 1.8], [2.2, 1.9]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} gateN={0.6} />
				<Side id="nina" x={860} y={G - 60} t={t} spk="b" expr="smug" look={-0.9} tilt={-5} reachL={t > WS(11, 1) ? [-700, 900] : [-140, 1150]} reachR={[160, 1180]} holdR={{grip: 'palm', w: 4}} />
				{t <= WS(11, 1) && catAt(860, G - 60, t)}
			</g>
		),
		over: (t) => <Plate t={t} at={L(11)} name="БАБА НИНА" sub="бабушка Тима" x={60} y={330} c="#a86a7a" />,
	},
	/* 12. «Какая пара красивая!» — both grannies */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [560, 1150, kf(lt, [[0, 1.15], [3, 1.25]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} gateN={0.6} />
				<Side id="galya" x={140} y={G - 60} t={t} spk="g" expr="happy" look={0.6} reachL={[-150, 300]} reachR={[150, 300]} />
				{galyaKerchief(140, G - 60, t)}
				<Side id="nina" x={980} y={G - 60} t={t} spk="g" expr="happy" look={-0.6} {...ninaCat(980, G - 60, t)} />
				{catAt(980, G - 60, t)}
				<Side id="dashaS" x={420} y={G + 30} t={t} spk="d" expr="shock" look={0.5} reachR={[180, 1200]} holdR={{node: <Pie />, grip: 'pinch', w: 20}} />
				<Side id="timS" x={700} y={G + 30} t={t} spk="t" expr="blush" look={-0.5} reachL={[-220, 1250]} reachR={[220, 1250]} holdL={{node: <g transform="translate(0 150)"><Bucket fill="water" s={0.7} /></g>, grip: 'fist', w: 8}} holdR={{node: <g transform="translate(0 150)"><Bucket fill="water" s={0.7} /></g>, grip: 'fist', w: 8}} />
			</g>
		),
		over: (t) => <Hearts x={560} y={760} t={t} at={WS(12, 1)} n={7} />,
	},
	/* 13. Тим роняет вёдра. Даша давится пирожком. */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [560, 1150, kf(lt, [[0, 1.4], [2.6, 1.5]])],
		draw: (t) => {
			const drop = L(13) + 0.25, choke = WS(13, 3);
			const fall = ramp(t, drop, drop + 0.3);
			return (
				<g>
					<Yards t={t} gateG={1} gateN={0.6} />
					<Side id="dashaS" x={420} y={G + 30} t={t} spk="d" expr={t > choke ? 'shock' : 'calm'} look={0.4} mouth={t > choke ? 0.6 + 0.3 * Math.sin(t * 25) : 0} lean={t > choke ? 6 : 0} reachR={t > choke ? [60, 560] : [160, 760]} holdR={{node: <Pie bite={1} />, grip: 'pinch', w: 20}} reachL={t > choke ? [-60, 500] : [-200, 1300]} />
					<Side id="timS" x={700} y={G + 30} t={t} spk="t" expr="shock" look={-0.6} reachL={t < drop ? [-220, 1250] : [-300, 1100]} reachR={t < drop ? [220, 1250] : [300, 1100]} holdL={t < drop ? {node: <g transform="translate(0 150)"><Bucket fill="water" s={0.7} /></g>, grip: 'fist', w: 8} : undefined} holdR={t < drop ? {node: <g transform="translate(0 150)"><Bucket fill="water" s={0.7} /></g>, grip: 'fist', w: 8} : undefined} />
					{t >= drop && [-1, 1].map((sd) => <g key={sd} transform={`translate(${700 + sd * 90} ${1640 + 120 * fall}) rotate(${sd * 80 * fall})`}><Bucket s={0.7} /></g>)}
					{t >= drop && <g opacity={1 - ramp(t, drop + 0.3, drop + 1.5)}><ellipse cx={700} cy={1780} rx={260 * fall} ry={40 * fall} fill="#8ec4e8" stroke={OL} strokeWidth={4} /></g>}
				</g>
			);
		},
		over: (t) => <g><Bang x={820} y={1100} t={t} at={L(13) + 0.25} until={L(13) + 1.4} text="ПЛЮХ" c="#c8e4ff" /><Bang x={300} y={640} t={t} at={WS(13, 3)} text="КХЕ!" c="#fff2a8" /></g>,
	},
	/* 14. Даша: «Мы не пара! Мы случайные!» */
	{
		t0: L(14) - 0.15,
		cam: (lt) => [420, 980, kf(lt, [[0, 1.9], [2, 2.05]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} gateN={0.6} />
				<Side id="dashaS" x={420} y={G + 30} t={t} spk="d" expr="tantrum" look={0} tilt={4} reachL={[-600, 500 + 60 * Math.sin(t * 9)]} reachR={[600, 500 + 60 * Math.sin(t * 9 + 1)]} />
			</g>
		),
		over: (t) => <Anger x={640} y={520} t={t} at={L(14)} />,
	},
	/* 15. Их отправляют собирать клубнику. Вдвоём. */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.05], [2.6, 1.12]])],
		draw: (t) => (
			<g>
				<Garden />
				<Side id="dashaS" x={360} y={G} t={t} spk="d" expr="angry" look={0.6} reachL={[-200, 1300]} reachR={[200, 1250]} holdR={{node: <g transform="translate(0 150)"><Bucket s={0.6} /></g>, grip: 'fist', w: 8}} />
				<Panama e={eyeAt('dashaS', 360, G, t)} s={SC} />
				<Side id="timS" x={720} y={G} t={t} spk="t" expr="happy" look={-0.6} reachL={[-200, 1250]} reachR={[200, 1300]} holdL={{node: <g transform="translate(0 150)"><Bucket s={0.6} /></g>, grip: 'fist', w: 8}} />
			</g>
		),
		over: (t) => <Cap t={t} at={L(15)} text="ОГОРОД" y={330} />,
	},
	/* 16. «Твоя половина. Моя. Не переходи.» */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [480, 1050, kf(lt, [[0, 1.6], [2.6, 1.7]])],
		draw: (t) => {
			const put = L(16) + 0.4;
			return (
				<g>
					<Garden />
					<path d="M 540 1560 L 540 2100" stroke="#fffaf2" strokeWidth={8} strokeDasharray="30 20" opacity={ramp(t, put, put + 0.4)} />
					<Side id="dashaS" x={360} y={G} t={t} spk="d" expr="angry" look={t > WS(16, 2) ? 0.9 : 0.3} tilt={4} reachR={t > WS(16, 2) ? [700, 1000] : [200, 1250]} reachL={t > WS(16, 4) ? [-500, 600] : [-200, 1300]} />
					<Panama e={eyeAt('dashaS', 360, G, t)} s={SC} />
					<Side id="timS" x={720} y={G} t={t} spk="t" expr="calm" look={-0.8} reachL={[-200, 1300]} reachR={[200, 1300]} />
				</g>
			);
		},
	},
	/* 17. Через час у Тима полное ведро. У Даши три ягоды. */
	{
		t0: L(17) - 0.15,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.1], [4, 1.18]])],
		draw: (t) => (
			<g>
				<Garden />
				<g transform="translate(860 1760)"><Bucket fill="berries" s={0.9} /></g>
				<g transform="translate(220 1760)"><Bucket fill="few" s={0.9} /></g>
				<Side id="dashaS" x={360} y={G} t={t} spk="d" expr="happy" look={0} reachR={[60, 540 + 40 * Math.sin(t * 5)]} holdR={{node: <circle cx={0} cy={-10} r={12} fill="#e8384a" stroke={OL} strokeWidth={3} />, grip: 'pinch', w: 10}} mouth={0.3 + 0.3 * Math.max(0, Math.sin(t * 5))} />
				<Panama e={eyeAt('dashaS', 360, G, t)} s={SC} />
				<Side id="timS" x={720} y={G} t={t} spk="t" expr="happy" look={-0.3} lean={8} reachL={[-200, 1500 + 60 * Math.sin(t * 6)]} reachR={[200, 1500 + 60 * Math.sin(t * 6 + 2)]} />
			</g>
		),
		over: (t) => <g><Cap t={t} at={L(17)} until={L(17) + 1.6} text="ЧЕРЕЗ ЧАС" y={330} /></g>,
	},
	/* 18. Тим молча пересыпает ей половину. */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [420, 1200, kf(lt, [[0, 1.4], [2.4, 1.5]])],
		draw: (t) => {
			const tip = ramp(t, L(18) + 0.6, L(18) + 1.3);
			const tF = FP_('timS', 620, G, t);
			const hand = reachTo(tF, -1, [470, 1380]);
			return (
				<g>
					<Garden />
					<g transform="translate(400 1760)"><Bucket fill={tip > 0.6 ? 'berries' : 'few'} s={0.9} /></g>
					<Side id="dashaS" x={220} y={G} t={t} spk="d" expr="shock" look={0.8} reachL={[-200, 1300]} reachR={[200, 1300]} />
					<Panama e={eyeAt('dashaS', 220, G, t)} s={SC} />
					<Side id="timS" x={620} y={G} t={t} spk="t" expr="calm" look={-0.6} reachL={hand} holdL={{node: <g transform="translate(0 150)"><Bucket fill="berries" s={0.6} /></g>, grip: 'fist', w: 8, rot: -70 * tip}} reachR={[200, 1300]} />
					{tip > 0.2 && tip < 0.98 && [0, 1, 2, 3].map((i) => <circle key={i} cx={410 + i * 8} cy={1500 + ((t * 600 + i * 60) % 220)} r={12} fill="#e8384a" stroke={OL} strokeWidth={3} />)}
				</g>
			);
		},
	},
	/* 19–20. «Я не просила.» Но ведро не возвращает. */
	{
		t0: L(19) - 0.15,
		cam: (lt) => [300, 1000, kf(lt, [[0, 1.8], [3, 1.95]])],
		draw: (t) => (
			<g>
				<Garden />
				<Side id="dashaS" x={300} y={G} t={t} spk="d" expr="blush" look={-0.9} tilt={-8} reachL={[-120, 1100]} reachR={[160, 1150]} holdL={{node: <g transform="translate(0 150)"><Bucket fill="berries" s={0.6} /></g>, grip: 'fist', w: 8}} />
				<Panama e={eyeAt('dashaS', 300, G, t)} s={SC} />
			</g>
		),
		
	},
	/* 21. Генерал на свободе. */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [540, 1250, 1.05],
		draw: (t) => {
			const k = ramp(t, L(21), LE(21) + 0.4);
			return (
				<g>
					<Garden />
					<Goose x={1200 - 500 * k} y={1760} t={t} dir={1} neck={0.8} hiss={1} flap={1} run={1} />
					<Side id="dashaS" x={420 - 260 * ramp(t, L(21) + 0.4, LE(21) + 0.4)} y={G} t={t} spk="d" expr="shock" look={0.8} walk={stepPh(t, L(21) + 0.4, LE(21) + 0.4, 3)} reachR={[420, 1000]} />
					<Side id="timS" x={640 - 260 * ramp(t, L(21) + 0.4, LE(21) + 0.4)} y={G} t={t} spk="t" expr="shock" look={0.8} walk={stepPh(t, L(21) + 0.4, LE(21) + 0.4, 3)} reachL={[-420, 1000]} />
				</g>
			);
		},
		over: (t) => <Bang x={800} y={700} t={t} at={L(21)} text="ГА-ГА!" c="#fff2a8" />,
	},
	/* 22. Они прячутся в сене. Рядом. Слишком близко. — from above */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [540, 960, kf(lt, [[0, 1.0], [3.6, 1.35]])],
		draw: (t) => {
			const turn = t > WS(22, 5);
			return (
				<g>
					<HayTop />
					<Side id="dashaS" x={420} y={1720} t={t} spk="d" expr={turn ? 'blush' : 'shock'} look={turn ? 0.9 : 0} tilt={turn ? 10 : 0} mouth={turn ? 0 : 0.4} shadow={false} reachL={[-400, 1300]} reachR={[280, 1400]} />
					<Side id="timS" x={690} y={1720} t={t} spk="t" expr={turn ? 'blush' : 'happy'} look={turn ? -0.9 : 0} tilt={turn ? -10 : 0} mouth={turn ? 0 : 0.4} shadow={false} reachL={[-280, 1400]} reachR={[400, 1300]} />
					<Straw e={eyeAt('timS', 690, 1720, t)} s={SC} />
					{Array.from({length: 40}).map((_, i) => <line key={i} x1={150 + (i * 53) % 800} y1={1250 + (i * 37) % 500} x2={190 + (i * 53) % 800} y2={1230 + (i * 37) % 500} stroke="#d4a84a" strokeWidth={6} strokeLinecap="round" />)}
				</g>
			);
		},
		over: (t) => t > WS(22, 5) ? <Hearts x={540} y={760} t={t} at={WS(22, 5)} n={4} /> : null,
	},
	/* 23. Даша: «У тебя сено в голове.» */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.45], [1.6, 1.55]])],
		draw: (t) => (
			<g>
				<Garden />
				<Side id="dashaS" x={360} y={G} t={t} spk="d" expr="blush" look={0.8} reachR={[620, 300]} reachL={[-200, 1300]} />
				<Side id="timS" x={720} y={G} t={t} spk="t" expr="happy" look={-0.6} reachL={[-200, 1300]} reachR={[200, 1300]} />
				<Straw e={eyeAt('timS', 720, G, t)} s={SC} />
			</g>
		),
	},
	/* 24. Уши у Даши красные. — she walks off fast */
	{
		t0: L(24) - 0.15,
		cam: (lt) => [420, 1050, kf(lt, [[0, 1.5], [1.6, 1.6]])],
		draw: (t) => {
			const x = 380 - 260 * ramp(t, L(24), LE(24) + 0.2);
			return (
				<g>
					<Garden />
					<Side id="timS" x={720} y={G} t={t} spk="t" expr="happy" look={-0.9} reachL={[-200, 1300]} reachR={[60, 260]} />
					<Straw e={eyeAt('timS', 720, G, t)} s={SC} />
					<Side id="dashaS" x={x} y={G} t={t} spk="d" expr="blush" look={-0.9} walk={stepPh(t, L(24), LE(24) + 0.2, 2.4)} {...CHEEKS} />
				</g>
			);
		},
		
	},
	/* 25. Вечером гроза. Крыша над раскладушкой течёт. */
	{
		t0: L(25) - 0.15,
		cam: (lt) => [480, 1150, kf(lt, [[0, 1.05], [4, 1.15]])],
		draw: (t) => {
			const fl = t > L(25) + 0.4 && t < L(25) + 0.9 ? 1 - (t - L(25) - 0.4) * 2 : 0;
			return (
				<g>
					<Veranda t={t} flash={fl} />
					<Side id="dashaPj" x={600} y={G} t={t} spk="d" expr="shock" look={-0.4} {...CROSS} />
				</g>
			);
		},
		over: (t) => <g><Thunder t={t} at={L(25) + 0.4} /><Cap t={t} at={L(25)} until={L(25) + 2} text="ВЕЧЕР" y={330} /><Bang x={300} y={900} t={t} at={WS(25, 5)} text="КАП" c="#c8e4ff" /></g>,
	},
	/* 26. Галя: «Ночуешь у Нины.» */
	{
		t0: L(26) - 0.15,
		cam: (lt) => [420, 1080, kf(lt, [[0, 1.5], [1.6, 1.6]])],
		draw: (t) => (
			<g>
				<Veranda t={t} />
				<Side id="galya" x={300} y={G} t={t} spk="g" expr="smug" look={0.7} reachR={[600, 700]} reachL={[-200, 1200]} />
				{galyaKerchief(300, G, t)}
				<Side id="dashaPj" x={720} y={G} t={t} spk="d" expr="shock" look={-0.7} {...CROSS} />
			</g>
		),
	},
	/* 27. Нина: «А я к Гале. Мы сто лет не болтали.» */
	{
		t0: L(27) - 0.15,
		cam: (lt) => [540, 1080, kf(lt, [[0, 1.4], [3, 1.5]])],
		draw: (t) => (
			<g>
				<Veranda t={t} />
				<Side id="galya" x={260} y={G} t={t} spk="g" expr="happy" look={0.7} reachL={[-200, 1200]} reachR={[200, 1200]} />
				{galyaKerchief(260, G, t)}
				<Side id="nina" x={800} y={G} t={t} spk="b" expr="smug" look={-0.8} tilt={-6} {...ninaCat(800, G, t)} />
				{catAt(800, G, t)}
			</g>
		),
		over: (t) => <g>{t > WS(27, 4) && <Tx x={760} y={640} s={60} c="#fffaf2">😉</Tx>}</g>,
	},
	/* 28. Лёва: «А я с бабушками! У бабы Гали телик!» */
	{
		t0: L(28) - 0.15,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.6], [2.6, 1.7]])],
		draw: (t) => (
			<g>
				<Veranda t={t} />
				<Side id="lyova" x={540} y={G - 40 * Math.abs(Math.sin((t - L(28)) * 6))} t={t} spk="l" expr="happy" look={0} reachL={[-500, -100]} reachR={[500, -100]} />
			</g>
		),
	},
	/* 29. Бабушки меняются домами. Подозрительно быстро. */
	{
		t0: L(29) - 0.15,
		cam: (lt) => [560, 1200, 1.02],
		draw: (t) => {
			const k = ramp(t, L(29), LE(29));
			const x = 760 - 700 * k;
			return (
				<g>
					<Yards t={t} gateG={1} gateN={1} />
					<rect x={-400} y={-200} width={1880} height={2400} fill="#1a2040" opacity={0.55} />
					<Rain t={t} k={1.2} />
					<Side id="nina" x={x + 260} y={G} t={t} spk="b" expr="happy" look={-0.8} walk={stepPh(t, L(29), LE(29), 3)} reachL={[-120, 1150]} reachR={[160, 1180]} holdR={{grip: 'palm', w: 4}} holdL={{grip: 'palm', w: 4}} />
					<Side id="galya" x={x + 60} y={G} t={t} spk="g" expr="happy" look={-0.8} walk={stepPh(t, L(29), LE(29), 3)} reachR={[260, -60]} holdR={{node: <g transform="scale(0.55)"><Umbrella c="#5a86c8" c2="#4a72b0" t={t} /></g>, grip: 'fist', w: 10}} />
					{galyaKerchief(x + 60, G, t)}
					<Side id="lyova" x={x - 120} y={G + 20} t={t} spk="l" expr="happy" look={-0.6} walk={stepPh(t, L(29), LE(29), 3)} />
					<Side id="dashaPj" x={980} y={G + 30} t={t} spk="d" expr="shock" look={-0.8} {...CROSS} />
				</g>
			);
		},
		over: (t) => <Bang x={360} y={700} t={t} at={L(29) + 0.5} until={LE(29)} text="хи-хи" c="#ffd8e8" />,
	},
	/* 30. В доме одна кровать. */
	{
		t0: L(30) - 0.15,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.0], [1.6, 1.05]])],
		draw: (t) => (
			<g>
				<NinaRoom t={t} />
				<JarSofa x={-120} t={t} />
				<g transform="translate(-20 0)"><Bedside /></g>
				<Side id="dashaPj" x={600} y={G + 60} t={t} spk="d" expr="shock" look={-0.4} {...CROSS} />
				<Side id="timPj" x={860} y={G + 60} t={t} spk="t" expr="shock" look={-0.5} />
			</g>
		),
		over: (t) => <Bang x={540} y={380} t={t} at={WS(30, 2)} text="1" c="#fff2a8" />,
	},
	/* 31–32. Тим: «Я на полу». Пол против. */
	{
		t0: L(31) - 0.15,
		cam: (lt) => [700, 1450, kf(lt, [[0, 1.4], [1.8, 1.5]])],
		draw: (t) => {
			const sn = L(32) + 0.1;
			return (
				<g>
					<NinaRoom t={t} />
					<R x={470} y={SEATB + 140} w={580} h={G + 170 - SEATB - 140} f="#c8d8f0" r={30} sw={7} />
					<path d={`M 500 ${SEATB + 200} L 1020 ${SEATB + 200}`} stroke="#a8b8d8" strokeWidth={6} />
					<Side id="timPj" x={760} y={G + 140} t={t} spk="t" sit={1} expr={t > sn ? 'shock' : 'calm'} look={0} lean={t > sn ? -10 * Math.max(0, 1 - (t - sn) * 2) : 0} reachL={t > sn ? [-60, 200] : [-200, 1300]} reachR={[200, 1300]} mouth={t > sn && t < sn + 0.3 ? 0.9 : undefined} />
					
					{[0, 1, 2].map((i) => <path key={i} d={`M ${1080 + i * 30} ${1780 + i * 40} q -60 ${-10 + 10 * Math.sin(t * 6 + i)} -120 0`} stroke="#e8f0ff" strokeWidth={6} fill="none" opacity={0.6} />)}
				</g>
			);
		},
		over: (t) => <g><Bang x={760} y={700} t={t} at={L(32) + 0.1} text="АПЧХИ!" c="#fff2a8" /><Bang x={300} y={1300} t={t} at={L(31) + 0.6} until={L(32)} text="скрип" c="#e8d8c0" /></g>,
	},
	/* 33. Даша строит стену из подушек: «Это граница. Перейдёшь — гусю отдам.» — top-down */
	{
		t0: L(33) - 0.15,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.0], [2.8, 1.08]])],
		draw: (t) => bedScene(t, {wall: ramp(t, L(33), WS(33, 1) + 0.3), d: {expr: 'tantrum', look: 0.8, reachR: [520, 1300 + 60 * Math.sin(t * 8)]}, t: {expr: 'shock', look: -0.6}}),
	},
	/* 34. Они лежат спиной к спине. Оба не спят. */
	{
		t0: L(34) - 0.15,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.0], [2.6, 1.1]])],
		draw: (t) => bedScene(t, {d: {expr: 'calm', look: -1, tilt: -14}, t: {expr: 'calm', look: 1, tilt: 14}, flash: t > L(34) + 1.2 && t < L(34) + 1.5 ? 1 : 0}),
	},
	/* 35. Тим: «Мне было шесть. Такая же гроза. Я потерялся и ревел.» */
	{
		t0: L(35) - 0.15,
		cam: (lt) => [740, 620, kf(lt, [[0, 2.1], [4.6, 2.3]])],
		draw: (t) => bedScene(t, {d: {expr: 'calm', look: -1, tilt: -14}, t: {expr: 'sad', look: 0.4, tilt: 6}}),
	},
	/* 36. «И какая-то девочка отдала мне свой жёлтый зонтик. Сказала: „Не реви“.» — the dream */
	{
		t0: L(36) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <Dream t={t} k={ramp(t, L(36) + 0.5, WS(36, 7))} />,
	},
	/* 37. «Вон он. Бабушка хранит. Я её так и не нашёл. Глупо, да?» — the umbrella on the nail, lightning */
	{
		t0: L(37) - 0.15,
		cam: (lt) => [180, 760, kf(lt, [[0, 1.5], [1.4, 2.0]])],
		draw: (t) => {
			const fl = t > L(37) + 0.4 && t < L(37) + 0.9 ? 1 - (t - L(37) - 0.4) * 2 : 0;
			return <NinaRoom t={t} flash={fl} umbGlow={ramp(t, L(37) + 0.4, L(37) + 0.8)} />;
		},
		over: (t) => <Thunder t={t} at={L(37) + 0.4} />,
	},
	/* 37b. Глупо, да? — back to Tim */
	{
		t0: WS(37, 8) - 0.1,
		cam: (lt) => [740, 620, kf(lt, [[0, 2.2], [1.4, 2.3]])],
		draw: (t) => bedScene(t, {d: {expr: 'calm', look: -1, tilt: -14}, t: {expr: 'sad', look: 0.2, tilt: 6}}),
	},
	/* 38. Даша замирает. */
	{
		t0: L(38) - 0.1,
		cam: (lt) => [340, 620, kf(lt, [[0, 2.1], [1.6, 2.4]])],
		draw: (t) => bedScene(t, {d: {expr: 'shock', look: -0.6, tilt: -10, mouth: 0}, t: {expr: 'sad', look: 0.4}}),
	},
	/* 39. «Не глупо.» */
	{
		t0: L(39) - 0.15,
		cam: (lt) => [380, 640, kf(lt, [[0, 2.2], [1.2, 2.3]])],
		draw: (t) => bedScene(t, {d: {expr: 'sad', look: -0.2, tilt: -4}, t: {expr: 'sad', look: 0.4}}),
	},
	/* 40. Гром. Её рука сама переходит границу. */
	{
		t0: L(40) - 0.15,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.1], [3, 1.3]])],
		draw: (t) => {
			const k = ramp(t, WS(40, 1), WS(40, 3) + 0.3);
			const pk = ramp(t, WS(40, 4), LE(40));
			return bedScene(t, {clasp: k * 0.5 + pk * 0.5, flash: t > L(40) && t < L(40) + 0.4 ? 1 : 0, d: {expr: t < WS(40, 1) ? 'shock' : 'blush', look: 0.4 * k, tilt: -14 * (1 - k), reachR: lerp2([200, 1300], [560, 1250], k)}, t: {expr: pk > 0.5 ? 'blush' : 'shock', look: -0.4 * pk, reachL: lerp2([-200, 1300], [-520, 1270], pk)}});
		},
		over: (t) => <Thunder t={t} at={L(40)} />,
	},
	/* 41. Оба делают вид, что спят. Рука остаётся. */
	{
		t0: L(41) - 0.15,
		cam: (lt) => [540, 960, kf(lt, [[0, 1.3], [3, 1.45]])],
		draw: (t) => bedScene(t, {clasp: 1, d: {expr: 'sleep', look: 0.2, tilt: 4, reachR: [560, 1250]}, t: {expr: 'sleep', look: -0.2, tilt: -4, reachL: [-520, 1270]}}),
		over: (t) => <Hearts x={540} y={1080} t={t} at={WS(41, 5)} n={4} />,
	},
	/* 42. И Даша впервые пишет первой. Хотя он в полуметре. */
	{
		t0: L(42) - 0.15,
		cam: (lt) => [420, 700, kf(lt, [[0, 1.7], [3.4, 1.8]])],
		draw: (t) => bedScene(t, {clasp: 1, d: {expr: 'blush', look: 0, tilt: -2, reachL: [-160, 720], holdL: {node: PHONE(t), grip: 'palm', w: 24}, reachR: [560, 1250]}, t: {expr: 'sleep', look: -0.2, reachL: [-520, 1270]}}),
	},
	/* 43–46. chat */
	{
		t0: L(43) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<PhoneFrame bg="#2a2440" time="00:41" c="#a9c6ea" dark>
				<rect x={0} y={200} width={708} height={1248} fill="#f4f0ea" />
				<ChatTop name="Тим" sub={t > L(43) + 0.3 && t < L(44) ? 'печатает…' : 'в сети'} c="#a9c6ea" />
				<Bubble y={300} text={['ты спишь?']} me time="00:41" read={t > L(43) + 0.4} />
				{t > L(44) - 0.1 && <Bubble y={470} text={['нет. думаю']} time="00:41" av="Т" avC="#a9c6ea" op={ramp(t, L(44) - 0.1, L(44) + 0.1)} />}
				{t > WS(44, 2) - 0.1 && <Bubble y={620} text={['о гусе 🪿']} time="00:41" av="Т" avC="#a9c6ea" op={ramp(t, WS(44, 2) - 0.1, WS(44, 2) + 0.1)} />}
				{t > L(46) - 0.1 && <Bubble y={780} text={['я тоже о гусе']} me time="00:42" op={ramp(t, L(46) - 0.1, L(46) + 0.2)} />}
			</PhoneFrame>
		),
		
	},
	/* 47. Утром Лёва прибегает раньше всех. */
	{
		t0: L(47) - 0.15,
		cam: (lt) => [620, 1250, 1.05],
		draw: (t) => {
			const x = 200 + 600 * ramp(t, L(47), LE(47));
			return (
				<g>
					<Yards t={t} gateG={1} gateN={1} />
					<Side id="lyova" x={x} y={G + 20} t={t} spk="l" expr="happy" look={0.8} walk={stepPh(t, L(47), LE(47), 3)} />
					<Goose x={300} y={1720} t={t} dir={-1} sleep neck={-0.2} />
				</g>
			);
		},
		over: (t) => <Cap t={t} at={L(47)} text="УТРО" y={330} />,
	},
	/* 48. Лёва: «Ба! Они за руку спят!» — the bed seen through the window */
	{
		t0: L(48) - 0.15,
		cam: (lt) => [540, 960, kf(lt, [[0, 1.05], [1.8, 1.12]])],
		draw: (t) => (
			<g>
				{bedScene(t, {clasp: 1, morning: true, d: {expr: 'sleep', look: 0.2, tilt: 4, reachR: [560, 1250]}, t: {expr: 'sleep', look: -0.2, tilt: -4, reachL: [-520, 1270]}})}
			</g>
		),
		over: (t) => (
			<g>
				<Side id="lyova" x={540} y={2500} t={t} spk="l" expr="happy" look={0} reachL={[-350, 250]} reachR={[350, 250]} s={0.4} shadow={false} />
				<Bang x={960} y={1000} t={t} at={WS(48, 1)} text="!!!" c="#ffe08a" />
			</g>
		),
	},
	/* 49. Бабушки дают друг другу пять. */
	{
		t0: L(49) - 0.15,
		cam: (lt) => [540, 1050, kf(lt, [[0, 1.5], [1.6, 1.6]])],
		draw: (t) => {
			const hit = L(49) + 0.5;
			const up = ramp(t, L(49), hit);
			return (
				<g>
					<Yards t={t} gateG={1} gateN={1} />
					<Side id="galya" x={420} y={G} t={t} spk="g" expr="happy" look={0.8} reachR={lerp2([200, 1200], [420, -50], up)} reachL={[-200, 1200]} />
					{galyaKerchief(420, G, t)}
					<Side id="nina" x={680} y={G} t={t} spk="b" expr="happy" look={-0.8} reachL={lerp2([-200, 1200], [-380, -150], up)} reachR={[200, 1200]} />
				</g>
			);
		},
		over: (t) => <Bang x={540} y={560} t={t} at={L(49) + 0.5} until={L(49) + 1.3} text="ХЛОП!" c="#fff2a8" />,
	},
	/* 50. Лёва: «Даш, смотри! Ты тут смешная!» — the album in the kitchen */
	{
		t0: L(50) - 0.15,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.15], [2.6, 1.22]])],
		draw: (t) => (
			<g>
				<Kitchen t={t} out={<OutView t={t} />} />
				<Side id="dashaS" x={360} y={G} t={t} spk="d" expr="calm" look={0.6} reachR={[220, 1200]} reachL={[-200, 1300]} />
				<Side id="lyova" x={700} y={G + 30} t={t} spk="l" expr="happy" look={-0.6} reachL={[-280, 1100]} reachR={[160, 1100]} holdL={{node: <g transform="rotate(-10)"><Album open={1} /></g>, grip: 'palm', w: 40}} />
			</g>
		),
	},
	/* 51. На фото Даша. Маленькая. В жёлтом дождевике. */
	{
		t0: L(51) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <OldPhoto t={t} />,
	},
	/* 52. С жёлтым зонтиком. Тем самым, который висит у бабы Нины. — out of the window */
	{
		t0: WS(52, 3) - 0.1,
		cam: (lt) => [700, 560, kf(lt, [[0, 1.4], [2.6, 2.6]])],
		draw: (t) => <Kitchen t={t} out={<OutView t={t} />} />,
	},
	/* 53. «Не может быть.» */
	{
		t0: L(53) - 0.15,
		cam: (lt) => [420, 960, kf(lt, [[0, 2.0], [1.4, 2.2]])],
		draw: (t) => (
			<g>
				<Kitchen t={t} out={<OutView t={t} />} />
				<Side id="dashaS" x={420} y={G} t={t} spk="d" expr="shock" look={0.4} reachL={[-120, 1050]} reachR={[140, 1060]} holdL={{node: <g><R x={-50} y={-66} w={100} h={130} f="#fbf4e4" r={4} sw={4} /><rect x={-42} y={-58} width={84} height={90} fill={YEL} /></g>, grip: 'palm', w: 30}} />
			</g>
		),
	},
	/* 54. end card */
	{
		t0: L(54) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#2a2440" />
				<Rain t={t} k={0.8} />
				<g transform={`translate(540 1100) rotate(${Math.sin(t * 2) * 4})`}><KidUmb open={1} s={0.9} t={t} /></g>
				<Tx x={540} y={1400} s={120} c={YEL}>ЧАСТЬ 4?</Tx>
			</g>
		),
	},
];
/* a decorated bed in the side view for shot 30 */
function Bedside() {
	return (
		<g>
			<R x={360} y={1380} w={660} h={220} f={wood} r={10} sw={8} />
			<R x={330} y={1180} w={60} h={420} f={wood} r={20} sw={7} />
			<R x={370} y={1300} w={640} h={100} f="#f4f0ea" r={20} sw={6} />
			<ellipse cx={480} cy={1290} rx={100} ry={36} fill="#fffaf2" stroke={OL} strokeWidth={5} />
			<path d="M 600 1300 Q 800 1260 1010 1300 L 1010 1400 L 600 1400 Z" fill="#8ab8a0" stroke={OL} strokeWidth={6} />
		</g>
	);
}
/* the bed from above with both of them (Dasha left, Tim right), the pillow wall, the quilt */
type BedOpt = {clasp?: number; wall?: number; d?: Partial<FP>; t?: Partial<FP>; flash?: number; morning?: boolean};
const DX3 = 300, TX3 = 780, BY = 1420;
function bedScene(t: number, o: BedOpt) {
	return (
		<g>
			<BedTop />
			<Side id="dashaPj" x={DX3} y={BY} t={t} spk="d" expr="calm" look={0} shadow={false} reachL={[-220, 1300]} reachR={[200, 1300]} {...o.d} />
			<Side id="timPj" x={TX3} y={BY} t={t} spk="t" expr="calm" look={0} shadow={false} reachL={[-200, 1300]} reachR={[220, 1300]} {...o.t} />
			<QuiltTop y={BY - 560} />
			<PillowWall k={o.wall ?? 1} />
			{o.clasp ? <Clasp k={o.clasp} /> : null}
			{o.flash ? <rect x={-400} y={-200} width={1880} height={2400} fill="#fffef0" opacity={0.45 * o.flash} /> : null}
			{!o.morning && <rect x={-400} y={-200} width={1880} height={2400} fill="#1a2040" opacity={0.35} />}
			{o.morning && <rect x={-400} y={-200} width={1880} height={2400} fill="#fff2c8" opacity={0.12} />}
		</g>
	);
}

/* her hand crosses the border; his comes to meet it (pinky) */
function Clasp({k}: {k: number}) {
	const y = BY - 540, dx = 200 * (1 - Math.min(1, k * 2)), tx = 60 + 200 * (1 - clamp(k * 2 - 1));
	return (
		<g>
			<path d={`M 380 ${y + 30} Q 460 ${y - 10} ${BED.x - 30 - dx} ${y}`} stroke={OL} strokeWidth={54} fill="none" strokeLinecap="round" />
			<path d={`M 380 ${y + 30} Q 460 ${y - 10} ${BED.x - 30 - dx} ${y}`} stroke="#f6d4e0" strokeWidth={42} fill="none" strokeLinecap="round" />
			<circle cx={BED.x - 10 - dx} cy={y} r={30} fill={SKIN} stroke={OL} strokeWidth={6} />
			{k > 0.5 && <g>
				<path d={`M 700 ${y + 30} Q 640 ${y - 10} ${BED.x + tx} ${y + 10}`} stroke={OL} strokeWidth={56} fill="none" strokeLinecap="round" />
				<path d={`M 700 ${y + 30} Q 640 ${y - 10} ${BED.x + tx} ${y + 10}`} stroke="#c8d8f0" strokeWidth={44} fill="none" strokeLinecap="round" />
				<circle cx={BED.x + tx - 10} cy={y + 10} r={32} fill={SKIN} stroke={OL} strokeWidth={6} />
				{tx < 80 && <path d={`M ${BED.x + 10} ${y - 6} q -24 -6 -30 10`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />}
			</g>}
		</g>
	);
}
const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

/* subtitles: narrator white, Dasha pink, Tim light blue, Lyova yellow, grannies lilac */
type SW = {text: string; start: number; end: number; c: string};
const SPK_C: Record<string, string> = {d: '#ffb8d2', t: '#a8d4ff', l: '#ffe08a', g: '#d8c8f0', b: '#c8e0b0', n: '#fffbee'};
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
		cur.push({text: w.replace(/[«»]/g, ''), start: a, end: b, c});
		if (i === WORDS.length - 1 || /[.?!:…»]$/.test(w) || cur.length >= 4) {
			out.push(cur);
			cur = [];
		}
	});
	return out;
})();
const HOT: Record<string, string> = {тима: '#a8d4ff', тим: '#a8d4ff', генерал: '#ff8a6a', гусь: '#ff8a6a', пара: '#ff8aa8', красивая: '#ff8aa8', клубнику: '#ff6a7a', вдвоём: '#ffd27a', близко: '#ff8aa8', красные: '#ff8aa8', гроза: '#a8d4ff', одна: '#ffd27a', кровать: '#ffd27a', границу: '#ff8aa8', первой: '#ff8aa8', жёлтом: '#ffd84a', жёлтым: '#ffd84a', зонтиком: '#ffd84a'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0 || t >= L(54) - 0.1) return null;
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

export const Zont3: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont3.wav')} />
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
