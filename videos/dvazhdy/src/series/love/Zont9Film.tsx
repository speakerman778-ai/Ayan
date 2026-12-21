import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, DASHA_WEAR, FigOutfit, TIM_FIG, TIM_WEAR} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './zont9_words.json'; // placeholder until the voices exist (build_voice.py overwrites it)
import {Bubble, ChatTop, GY, HEART, OL, PhoneFrame, R, STAR, Tx, Cocoa} from './ZontSets';

/* «Один зонт», серия 9 «Обещание из садика». Рассказчик Kup; Даша d, Тим t, Лёва l, Соня s, Артём a. */
export const ZONT9_SECONDS = data.total;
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
const IMPACTS = (): [number, number][] => (WORDS.length ? [] : []);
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
/* ================= «Один зонт» 9: props and sets ================= */
const D9 = 'dashaSch' as CastId, T9 = 'timSch' as CastId, S9 = 'sonyaT' as CastId, L9 = 'lyova' as CastId, A9 = 'artem' as CastId;
const rnd9 = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/* falling snow over a set */
const Snow: React.FC<{t: number; n?: number; k?: number}> = ({t, n = 70, k = 1}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const sp = 60 + rnd9(i) * 70;
			const y = ((rnd9(i + 7) * 2200 + t * sp * k) % 2300) - 300;
			const x = -300 + rnd9(i + 3) * 1700 + Math.sin(t * 0.9 + i) * 26;
			return <circle key={i} cx={x} cy={y} r={4 + rnd9(i + 11) * 6} fill="#ffffff" opacity={0.85} />;
		})}
	</g>
);
/* outfits of this episode */
const DW = DASHA_WEAR.winter; // lilac puffer
const DASHA_SK: FigOutfit = {...DW, shoeKind: 'skate', shoe: '#f6f2ea', shoeSh: '#d8d0c4'};
const TIM_W: FigOutfit = TIM_WEAR.winter;
const SONYA_W: FigOutfit = {kind: 'puffer', top: '#f6a8c0', topSh: '#e48aa6', scarf: '#fff2b8', hat: '#fff2b8', mitt: '#fff2b8', pants: '#f4e08a', pantsSh: '#e0c86a', shoeKind: 'boot', shoe: '#c8384a', shoeSh: '#a82a3a'};
const LYOVA_W: FigOutfit = {kind: 'puffer', top: '#f6d06a', topSh: '#e4b84a', scarf: '#e85a4a', hat: '#e85a4a', mitt: '#e85a4a', pants: '#6a9ad0', pantsSh: '#5682bc', shoeKind: 'boot', shoe: '#e85a4a', shoeSh: '#c4463a'};

/* evening yard in winter (from ep. 7): block with the entrance (right), a lamp, an ice slide, snow */
const DOOR7 = {x: 900, w: 220, h: 400};
const SLIDE_X = 560;
const WinterYard: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={-500} y={-300} width={2600} height={GY} fill="#1d2b4f" />
		{Array.from({length: 24}).map((_, i) => <circle key={i} cx={-400 + rnd9(i + 40) * 1900} cy={-200 + rnd9(i + 80) * 700} r={2 + rnd9(i) * 3} fill="#fffaf2" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
		{/* far blocks */}
		<rect x={-500} y={560} width={760} height={GY - 560} fill="#2c3a62" />
		{Array.from({length: 18}).map((_, i) => <rect key={i} x={-460 + (i % 6) * 120} y={620 + Math.floor(i / 6) * 160} width={60} height={80} fill={rnd9(i + 5) > 0.45 ? '#f4d27a' : '#3a4a74'} />)}
		{/* Tim's block */}
		<rect x={640} y={140} width={960} height={GY - 140} fill="#c8b4a0" stroke={OL} strokeWidth={8} />
		{Array.from({length: 12}).map((_, i) => {
			const x = 700 + (i % 4) * 200, y = 220 + Math.floor(i / 4) * 300;
			const lit = rnd9(i + 21) > 0.35;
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
/* a crutch (forearm crutch), drawn upright, top at 0,0, length len */
const Crutch: React.FC<{len?: number}> = ({len = 560}) => (
	<g>
		<rect x={-9} y={0} width={18} height={len} rx={8} fill="#9aa4b4" stroke={OL} strokeWidth={5} />
		<rect x={-9} y={len * 0.55} width={18} height={len * 0.45} rx={8} fill="#7a8494" stroke={OL} strokeWidth={5} />
		{[0.62, 0.7, 0.78].map((k) => <circle key={k} cx={0} cy={len * k} r={4} fill={OL} />)}
		<path d="M -9 70 L -70 110 L -70 140 L -9 110 Z" fill="#3a3a4a" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<path d="M -30 -6 Q 0 -40 30 -6 L 22 6 Q 0 -20 -22 6 Z" fill="#3a3a4a" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<rect x={-13} y={len - 6} width={26} height={30} rx={8} fill="#2e2e38" stroke={OL} strokeWidth={4} />
	</g>
);
/* a paper cup of tea with a lid (held thing, prop space: centre of the palm at 0,0) */
const TeaCup: React.FC<{t: number; steam?: number}> = ({t, steam = 1}) => (
	<g>
		<path d="M -24 -36 L 24 -36 L 19 34 L -19 34 Z" fill="#fffaf2" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		<rect x={-24} y={-8} width={48} height={20} fill="#e8a24a" />
		<path d="M -24 -8 L 24 -8 M -22 12 L 22 12" stroke={OL} strokeWidth={2.5} />
		<rect x={-28} y={-44} width={56} height={10} rx={4} fill="#c8384a" stroke={OL} strokeWidth={4} />
		{steam > 0 && [0, 1].map((i) => <path key={i} d={`M ${-6 + i * 12} -50 q ${8 * Math.sin(t * 3 + i)} -14 0 -28 q ${-8 * Math.sin(t * 3 + i)} -14 0 -28`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.5 * steam} strokeLinecap="round" />)}
	</g>
);
/* evening rink in the park: ice on the left (to ICE_X1), a gap in the boards, snow on the right with a bench and a tea kiosk */
const ICE_X1 = 900;
const BENCH9 = {x0: 1000, x1: 1420};
const SEATT = G - animeSit('boy').seatH * 0.25 * (CAST[T9].k ?? 1);
const bulbC = ['#ffd27a', '#ff8aa8', '#a8d4ff', '#9fe0b0', '#ffb060'];
const Fir: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = '#1e4a4a'}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-14} y={-20} width={28} height={60} fill="#3a2e3a" />
		{[0, 1, 2].map((k) => <g key={k}><path d={`M 0 ${-300 + k * 90} L ${110 + k * 40} ${-120 + k * 100} L ${-110 - k * 40} ${-120 + k * 100} Z`} fill={c} stroke={OL} strokeWidth={6} strokeLinejoin="round" /><path d={`M ${-60 - k * 30} ${-150 + k * 100} Q 0 ${-180 + k * 100} ${60 + k * 30} ${-150 + k * 100} L ${90 + k * 40} ${-122 + k * 100} Q 0 ${-150 + k * 100} ${-90 - k * 40} ${-122 + k * 100} Z`} fill="#e8eef8" opacity={0.85} /></g>)}
	</g>
);
const Rink: React.FC<{t: number}> = ({t}) => {
	const BY = GY - 40; // top of the far edge of the ice
	return (
		<g>
			{/* sky */}
			<rect x={-600} y={-400} width={2800} height={BY + 400} fill="#1d2b4f" />
			<rect x={-600} y={700} width={2800} height={BY - 700} fill="#24345a" />
			{Array.from({length: 26}).map((_, i) => <circle key={i} cx={-500 + rnd9(i + 40) * 2100} cy={-250 + rnd9(i + 80) * 800} r={2 + rnd9(i) * 3} fill="#fffaf2" opacity={0.45 + 0.4 * Math.sin(t * 2 + i)} />)}
			{/* far blocks of flats with lit windows */}
			{[[-560, 640, 520], [20, 760, 380], [480, 600, 460], [1020, 700, 560]].map(([x, y, w], b) => (
				<g key={b}>
					<rect x={x} y={y} width={w} height={BY - y} fill="#2c3a62" />
					{Array.from({length: Math.floor(w / 90) * 4}).map((_, i) => <rect key={i} x={x + 30 + (i % Math.floor(w / 90)) * 90} y={y + 40 + Math.floor(i / Math.floor(w / 90)) * 110} width={44} height={60} fill={rnd9(i + b * 31) > 0.5 ? '#f4d27a' : '#3a4a74'} opacity={0.9} />)}
				</g>
			))}
			{/* firs behind the rink */}
			{[[-420, BY - 150, 1.1], [-160, BY - 150, 0.9], [360, BY - 150, 1.2], [760, BY - 150, 0.95], [1180, BY - 150, 1.15], [1500, BY - 150, 1]].map(([x, y, s], i) => <Fir key={i} x={x} y={y} s={s} />)}
			{/* string of lights over the rink */}
			{[[-500, 560, 420, 640], [420, 640, 1500, 540]].map(([x0, y0, x1, y1], k) => {
				const sag = 120;
				const P = (u: number): V2 => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)];
				return (
					<g key={k}>
						<path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`} stroke="#141c34" strokeWidth={5} fill="none" />
						{Array.from({length: 11}).map((_, i) => {
							const [bx, by] = P((i + 0.5) / 11);
							const c = bulbC[(i + k * 3) % bulbC.length];
							const on = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7 + k);
							return <g key={i}><circle cx={bx} cy={by + 18} r={30} fill={c} opacity={0.18 * on} /><ellipse cx={bx} cy={by + 16} rx={11} ry={15} fill={c} stroke={OL} strokeWidth={3} opacity={on} /><rect x={bx - 6} y={by - 2} width={12} height={8} fill="#3a3a4a" /></g>;
						})}
					</g>
				);
			})}
			{/* tea kiosk on the snow, right */}
			<g transform="translate(1080 0)">
				<rect x={0} y={BY - 560} width={460} height={560} fill="#a86a48" stroke={OL} strokeWidth={8} />
				{Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={BY - 500 + i * 76} x2={460} y2={BY - 500 + i * 76} stroke="#8a5238" strokeWidth={5} />)}
				<path d={`M -40 ${BY - 560} L 230 ${BY - 720} L 500 ${BY - 560} Z`} fill="#6a4a3a" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
				<path d={`M -46 ${BY - 556} Q 60 ${BY - 680} 230 ${BY - 726} Q 400 ${BY - 680} 506 ${BY - 556} Q 400 ${BY - 610} 230 ${BY - 660} Q 60 ${BY - 610} -46 ${BY - 556} Z`} fill="#f6f9ff" stroke={OL} strokeWidth={5} />
				<R x={60} y={BY - 470} w={340} h={200} f="#ffe2a0" r={8} sw={8} s={OL} />
				<path d={`M 60 ${BY - 270} L 400 ${BY - 270} L 520 ${BY + 60} L -60 ${BY + 60} Z`} fill="#ffe8a8" opacity={0.12} />
				{[0, 1, 2].map((i) => <path key={i} d={`M ${130 + i * 90} ${BY - 330} q 0 -40 30 -40 q 30 0 30 40 Z`} fill="#fffaf2" stroke={OL} strokeWidth={4} />)}
				<R x={40} y={BY - 280} w={380} h={30} f="#8a5238" r={4} sw={6} s={OL} />
				<R x={120} y={BY - 548} w={220} h={64} f="#d9483b" r={10} sw={6} s={OL} />
				<Tx x={230} y={BY - 500} s={44} c="#fffaf2">ЧАЙ</Tx>
			</g>
			{/* lamp posts with cones of light */}
			{[60, 760].map((lx, i) => (
				<g key={lx}>
					<path d={`M ${lx + 60} ${560} L ${lx - 140} ${GY + 200} L ${lx + 260} ${GY + 200} Z`} fill="#fff2b8" opacity={0.1 + 0.02 * Math.sin(t * 3 + i)} />
					<rect x={lx - 9} y={540} width={18} height={BY - 540} fill="#3a3a4a" stroke={OL} strokeWidth={4} />
					<path d={`M ${lx} ${550} q 0 -50 60 -50`} fill="none" stroke="#3a3a4a" strokeWidth={12} />
					<R x={lx + 34} y={496} w={54} h={34} f="#ffe8a0" r={10} sw={5} s={OL} />
				</g>
			))}
			{/* boards round the far edge of the ice, with a gap at ICE_X1 */}
			{[[-600, ICE_X1 - 60]].map(([x0, x1]) => (
				<g key={x0}>
					<rect x={x0} y={BY - 150} width={x1 - x0} height={150} fill="#f4f6fa" stroke={OL} strokeWidth={7} />
					<rect x={x0} y={BY - 110} width={x1 - x0} height={26} fill="#5a86c8" />
					<rect x={x0} y={BY - 160} width={x1 - x0} height={18} fill="#d8e0ec" stroke={OL} strokeWidth={5} />
					{Array.from({length: Math.floor((x1 - x0) / 240) + 1}).map((_, i) => <line key={i} x1={x0 + 120 + i * 240} y1={BY - 140} x2={x0 + 120 + i * 240} y2={BY} stroke="#c8d0dc" strokeWidth={5} />)}
					<path d={`M ${x0} ${BY - 160} Q ${x0 + 300} ${BY - 186} ${x0 + 600} ${BY - 166} Q ${x0 + 900} ${BY - 150} ${x1} ${BY - 170} L ${x1} ${BY - 156} L ${x0} ${BY - 156} Z`} fill="#ffffff" stroke={OL} strokeWidth={4} />
				</g>
			))}
			<rect x={ICE_X1 - 70} y={BY - 200} width={26} height={200} fill="#c8d0dc" stroke={OL} strokeWidth={5} />
			{/* snow ground on the right */}
			<path d={`M ${ICE_X1 - 20} ${BY} Q ${ICE_X1 + 200} ${BY - 40} ${ICE_X1 + 420} ${BY - 10} Q ${ICE_X1 + 620} ${BY + 20} 2200 ${BY - 10} L 2200 2800 L ${ICE_X1 - 20} 2800 Z`} fill="#e8eef8" stroke={OL} strokeWidth={7} />
			{/* the ice: pale blue, lamp reflections, skate scratches */}
			<path d={`M -600 ${BY} L ${ICE_X1} ${BY} L ${ICE_X1 + 280} 2800 L -600 2800 Z`} fill="#cfe4f4" stroke={OL} strokeWidth={7} />
			<path d={`M -600 ${BY} L ${ICE_X1} ${BY} L ${ICE_X1} ${BY + 34} L -600 ${BY + 34} Z`} fill="#b4d0e6" />
			{[60, 760].map((lx) => <path key={lx} d={`M ${lx + 20} ${BY + 40} L ${lx + 100} ${BY + 40} L ${lx + 140} 2400 L ${lx - 20} 2400 Z`} fill="#ffffff" opacity={0.28} />)}
			{Array.from({length: 12}).map((_, i) => {
				const x = -500 + rnd9(i + 7) * 1300, y = BY + 80 + rnd9(i + 70) * 700, w = 120 + rnd9(i + 3) * 220;
				return <path key={i} d={`M ${x} ${y} q ${w / 2} ${-30 - rnd9(i) * 30} ${w} ${-6}`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />;
			})}
			{/* snow bank between the ice and the snow, with a shovel stuck in it */}
			{/* ragged edge where the ice meets the snow */}
			<path d={`M ${ICE_X1 - 20} ${BY + 4} ${Array.from({length: 12}).map((_, k) => `Q ${ICE_X1 + 24 * k + 30 + (k % 2) * 26} ${BY + 100 * k + 50} ${ICE_X1 + 24 * (k + 1)} ${BY + 100 * (k + 1)}`).join(' ')} L ${ICE_X1 + 400} 2800 L ${ICE_X1 + 600} 2800 L ${ICE_X1 + 600} ${BY} Z`} fill="#e8eef8" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			{/* bench on the snow: wooden slats, cast legs */}
			<rect x={BENCH9.x0} y={SEATT - 300} width={BENCH9.x1 - BENCH9.x0} height={34} rx={6} fill={wood} stroke={OL} strokeWidth={6} />
			<rect x={BENCH9.x0} y={SEATT - 220} width={BENCH9.x1 - BENCH9.x0} height={34} rx={6} fill={wood} stroke={OL} strokeWidth={6} />
			<path d={`M ${BENCH9.x0} ${SEATT - 312} Q ${(BENCH9.x0 + BENCH9.x1) / 2} ${SEATT - 336} ${BENCH9.x1} ${SEATT - 312} L ${BENCH9.x1} ${SEATT - 298} L ${BENCH9.x0} ${SEATT - 298} Z`} fill="#ffffff" stroke={OL} strokeWidth={4} />
			{[BENCH9.x0 + 40, BENCH9.x1 - 60].map((x) => <g key={x}><rect x={x} y={SEATT - 310} width={20} height={G - SEATT + 300} fill="#4a4a5a" stroke={OL} strokeWidth={4} /></g>)}
			<R x={BENCH9.x0 - 20} y={SEATT - 26} w={BENCH9.x1 - BENCH9.x0 + 40} h={34} f={wood} r={8} sw={6} s={OL} />
			<rect x={BENCH9.x0 - 10} y={SEATT + 6} width={BENCH9.x1 - BENCH9.x0 + 20} height={14} fill={woodSh} />
		</g>
	);
};

/* ---------- probe frames (until the voices exist) ---------- */
const probeA = (t: number) => {
	// Артём катит Дашу за руку; Даша шатается; на скамейке Тим с костылём, Лёва и Соня с чаем
	const aF = FP_(A9, 180, G, t, {lean: 6});
	const dF = FP_(D9, 660, G, t, {lean: -9, o: DASHA_SK});
	const hand: V2 = [430, G - 470];
	return (
		<g>
			<Rink t={t} />
			<g transform={`translate(${BENCH9.x0 + 30} ${SEATT - 560}) rotate(-12)`}><Crutch /></g>
			<Side id={T9} x={1120} y={G} t={t} o={TIM_W} sit={1} sitSide={-1} expr="sad" look={-1} tilt={-6} reachR={[200, 2100]} reachL={[-150, 2050]} />
			<Side id={L9} x={1270} y={G} t={t} o={LYOVA_W} expr="smug" look={-1} reachL={[-150, 1250]} holdL={{node: <TeaCup t={t} />, grip: 'cup', w: 24}} />
			<Side id={S9} x={1385} y={G} t={t} o={SONYA_W} expr="happy" look={-1} reachL={[-140, 1200]} holdL={{node: <TeaCup t={t} />, grip: 'cup', w: 24}} />
			<Side id={A9} x={180} y={G} t={t} lean={6} expr="cocky" look={0.8} tilt={4} reachR={reachTo(aF, 1, hand)} reachL={[-420, 1500]} />
			<Side id={D9} x={660} y={G} t={t} o={DASHA_SK} lean={-9} expr="worry" look={1} tilt={-5} reachL={reachTo(dF, -1, hand)} reachR={[460, 700]} />
			<Snow t={t} n={40} k={0.6} />
		</g>
	);
};
const probeB = (t: number) => {
	// оба на льду после падения: Тим сидит на льду, Даша у него на коленях и смеётся; костыль остался у скамейки
	return (
		<g>
			<Rink t={t} />
			<g transform={`translate(${BENCH9.x0 + 30} ${SEATT - 560}) rotate(-12)`}><Crutch /></g>
			<Side id={T9} x={340} y={G + 60} t={t} o={TIM_W} sit={1} sitKind="ground" expr="shock" look={0.6} tilt={6} mouth={0.4} reachL={[-380, 1500]} reachR={[300, 1700]} />
			<Side id={D9} x={700} y={G + 120} t={t} o={DASHA_SK} sit={1} sitKind="ground" lean={-6} expr="happy" mouth={0.8} look={-1} tilt={-8} reachL={[-380, 1300]} reachR={[420, 2200]} />
			<Hearts x={540} y={1130} t={t} at={0} n={4} />
			<Snow t={t} n={40} k={0.6} />
		</g>
	);
};
export const Zont9Proba: React.FC = () => {
	const frame = useCurrentFrame();
	const t = 2 + frame * 0.37;
	const B = frame % 2 === 1;
	const [cx, cy, z] = B ? [560, 1240, 1.1] : [770, 1090, 0.78];
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{B ? probeB(t) : probeA(t)}</g>
				<Vig />
				<rect x={0} y={0} width={1080} height={470} fill="#000" opacity={0.35} />
				<Tx x={540} y={250} s={40} c="#fffaf2">ЗОНА БАННЕРА</Tx>
			</svg>
		</AbsoluteFill>
	);
};

/* ================= «Один зонт» 9: the film ================= */
const AY: FigOutfit = {...CAST[A9].o, shoeKind: 'boot', shoe: '#5a4a44', shoeSh: '#463832'}; // Artyom in the yard: boots, skates over the shoulder
/* Tim on two crutches: the palms on the grips, the crutches stand on the ground */
const CR = (len = 470): Hold => ({node: <g transform="translate(0 -96)"><Crutch len={len} /></g>, grip: 'fist', w: 10});
const crutches = (sw = 0): Partial<FP> => ({reachL: [-470, 1900 + sw], reachR: [470, 1900 - sw], holdL: CR(), holdR: CR()});
/* skates tied by the laces, hanging from a hand */
const SkatesHeld: React.FC = () => (
	<g transform="translate(0 10)">
		<path d="M -6 0 Q -30 40 -40 80 M 6 0 Q 30 40 40 80" stroke="#fffaf2" strokeWidth={4} fill="none" />
		{[-1, 1].map((sd) => (
			<g key={sd} transform={`translate(${sd * 40} 80) rotate(${sd * 10})`}>
				<path d="M -22 0 L 18 0 L 20 40 Q 46 42 46 58 L -24 58 Z" fill="#f6f2ea" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
				<path d="M -30 66 L 52 66" stroke="#9aa4b4" strokeWidth={6} strokeLinecap="round" />
				<path d="M -20 58 L -20 66 M 40 58 L 40 66" stroke={OL} strokeWidth={4} />
			</g>
		))}
	</g>
);
/* a ring made of a candy wrapper (thought bubble) */
const WrapRing: React.FC<{x: number; y: number; k: number; t: number}> = ({x, y, k, t}) => k <= 0 ? null : (
	<g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}>
		{[[-150, 170, 16], [-120, 120, 24]].map(([dx, dy, r], i) => <circle key={i} cx={dx} cy={dy} r={r} fill="#fffaf2" stroke={OL} strokeWidth={5} />)}
		<ellipse cx={0} cy={0} rx={170} ry={130} fill="#fffaf2" stroke={OL} strokeWidth={7} />
		<g transform={`rotate(${Math.sin(t * 2) * 6})`}>
			<ellipse cx={0} cy={20} rx={70} ry={36} fill="none" stroke="#f2c230" strokeWidth={18} />
			<ellipse cx={0} cy={20} rx={70} ry={36} fill="none" stroke={OL} strokeWidth={4} />
			<path d="M -40 -30 L -10 -10 L -40 10 Z M 40 -30 L 10 -10 L 40 10 Z" fill="#e85a6a" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<rect x={-14} y={-24} width={28} height={28} rx={6} fill="#ff8aa8" stroke={OL} strokeWidth={4} />
		</g>
		<Tx x={0} y={100} s={26} c="#7a6a70">5 ЛЕТ</Tx>
	</g>
);
/* the big snowdrift with the war council behind it */
const Drift: React.FC<{t: number; x: number}> = ({t, x}) => (
	<g>
		<path d={`M ${x - 420} ${G + 40} Q ${x - 360} ${G - 300} ${x - 120} ${G - 330} Q ${x + 80} ${G - 420} ${x + 260} ${G - 300} Q ${x + 440} ${G - 240} ${x + 460} ${G + 40} Z`} fill="#f6f9ff" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		<path d={`M ${x - 300} ${G - 200} Q ${x - 100} ${G - 260} ${x + 60} ${G - 220}`} stroke="#c8d4ea" strokeWidth={10} fill="none" strokeLinecap="round" />
		<path d={`M ${x + 120} ${G - 120} Q ${x + 260} ${G - 160} ${x + 360} ${G - 90}`} stroke="#c8d4ea" strokeWidth={10} fill="none" strokeLinecap="round" />
		{Array.from({length: 6}).map((_, i) => <circle key={i} cx={x - 300 + i * 120} cy={G - 260 + Math.sin(i * 2) * 40 - ((t * 30 + i * 40) % 80)} r={4} fill="#fff" opacity={0.6} />)}
	</g>
);
const PhoneT: React.FC<{on: number}> = ({on}) => (
	<g>
		<R x={-30} y={-56} w={60} h={112} f="#3a3a4a" r={10} sw={4} s={OL} />
		<rect x={-24} y={-48} width={48} height={92} rx={6} fill={on > 0.5 ? '#9fd8ff' : '#1a1a24'} />
		{on > 0.5 && <circle cx={0} cy={-6} r={10} fill="#ff4a5a" />}
	</g>
);
/* sparkle trail behind a skater */
const Trail: React.FC<{x: number; t: number; dir: number}> = ({x, t, dir}) => (
	<g>
		{Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${x - dir * (60 + i * 50)} ${G + 6 + (i % 2) * 10} q ${-dir * 30} -6 ${-dir * 60} 0`} stroke="#ffffff" strokeWidth={6 - i * 0.6} opacity={0.8 - i * 0.1} fill="none" strokeLinecap="round" />)}
		{Array.from({length: 5}).map((_, i) => <path key={i} d={STAR} transform={`translate(${x - dir * (80 + i * 70)} ${G - 60 - ((t * 120 + i * 37) % 120)}) scale(0.5)`} fill="#fff2a8" opacity={0.7} />)}
	</g>
);
const OUTRO = LE(26);
const benchKids = (t: number, ex: {tim?: Partial<FP> | null; lyova?: Partial<FP>; sonya?: Partial<FP>; crutch?: number; phoneOn?: number} = {}) => (
	<g>
		{(ex.crutch ?? 1) > 0 && <g transform={`translate(${BENCH9.x0 + 30} ${SEATT - 560}) rotate(-12)`}><Crutch /></g>}
		{ex.tim !== null && <Side id={T9} x={1120} y={G} t={t} o={TIM_W} sit={1} sitSide={-1} expr="sad" look={-1} tilt={-6} reachR={[200, 2100]} reachL={[-150, 2050]} {...ex.tim} />}
		<Side id={L9} x={1270} y={G} t={t} o={LYOVA_W} spk="l" expr="smug" look={-1} reachL={[-150, 1250]} holdL={{node: <TeaCup t={t} />, grip: 'cup', w: 24}} reachR={[230, 950]} holdR={{node: <PhoneT on={ex.phoneOn ?? 1} />, grip: 'fist', w: 30}} {...ex.lyova} />
		<Side id={S9} x={1385} y={G} t={t} o={SONYA_W} spk="s" expr="happy" look={-1} reachL={[-140, 1200]} holdL={{node: <TeaCup t={t} />, grip: 'cup', w: 24}} {...ex.sonya} />
	</g>
);
const SHOTS: Shot[] = [
	/* 0. У Тима появился соперник. Высокий, на коньках и с обещанием из садика. — the yard: Tim on crutches with Dasha, Artyom walks in from the left */
	{
		t0: 0,
		cam: (lt) => [560, 890, kf(lt, [[0, 0.92], [5.5, 0.98]])],
		draw: (t) => {
			const a = 0.3, b = WS(0, 4);
			const ax = -250 + 420 * ramp(t, a, b);
			return (
				<g>
					<WinterYard t={t} />
					<Side id={T9} x={880} y={G + 10} t={t} o={TIM_W} expr={t > WS(0, 3) ? 'worry' : 'happy'} look={t > WS(0, 3) ? -1 : 0.6} {...crutches(Math.sin(t * 2) * 20)} />
					<Side id={D9} x={640} y={G} t={t} o={DW} expr={t > WS(0, 3) ? 'shock' : 'happy'} look={t > WS(0, 3) ? -1 : 1} reachL={[-200, 1150]} reachR={[200, 1150]} />
					<Side id={A9} x={ax} y={G} t={t} o={AY} expr="cocky" look={1} walk={stepPh(t, a, b, 1.7)} reachL={[-300, 900]} holdL={{node: <SkatesHeld />, grip: 'fist', w: 8}} reachR={[200, 1300]} />
					<Snow t={t} />
				</g>
			);
		},
		over: (t) => <g><Plate t={t} at={WS(0, 4)} until={LE(0)} name="АРТЁМ" sub="соперник" x={60} y={1330} c="#d8463a" /></g>,
	},
	/* 1. «Даша, помнишь? Ты мне кольцо из фантика подарила!» */
	{
		t0: L(1) - 0.15,
		cam: (lt) => [300, 690, kf(lt, [[0, 1.55], [3.4, 1.65]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={D9} x={640} y={G} t={t} o={DW} expr="shock" look={-1} reachL={[-200, 1150]} reachR={[200, 1150]} />
				<Side id={A9} x={190} y={G} t={t} o={AY} spk="a" expr="happy" look={1} tilt={4} reachR={t > WS(1, 2) ? [460, 900 + Math.sin(t * 5) * 60] : [200, 1300]} reachL={[-300, 900]} holdL={{node: <SkatesHeld />, grip: 'fist', w: 8}} />
				<Snow t={t} />
			</g>
		),
		over: (t) => <WrapRing x={790} y={700} k={ramp(t, WS(1, 4), WS(1, 4) + 0.3)} t={t} />,
	},
	/* 2. «Мне было пять…» — Dasha, embarrassed, scratching her cheek */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [640, 780, kf(lt, [[0, 1.85], [1.8, 1.95]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={D9} x={640} y={G} t={t} o={DW} spk="d" expr="shy" look={-0.6} tilt={-7} reachR={[220, 260]} elbowR={[460, 760]} reachL={[-200, 1150]} />
				<Snow t={t} />
			</g>
		),
		over: (t) => <Drop x={760} y={560} t={t} at={L(2) + 0.2} />,
	},
	/* 3. «Обещания срока не имеют. Завтра каток. В шесть.» — he points at her, Tim behind looks down */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [520, 810, kf(lt, [[0, 1.12], [3.6, 1.2]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={T9} x={900} y={G + 10} t={t} o={TIM_W} expr="sad" look={-0.2} tilt={-8} {...crutches()} />
				<Side id={D9} x={620} y={G} t={t} o={DW} expr="worry" look={-1} reachL={[-200, 1150]} reachR={[200, 1150]} />
				<Side id={A9} x={250} y={G} t={t} o={AY} spk="a" expr="cocky" look={1} tilt={5} reachR={t > WS(3, 4) ? [600, 700] : [200, 1300]} reachL={[-300, 900]} holdL={{node: <SkatesHeld />, grip: 'fist', w: 8}} />
				<Snow t={t} />
			</g>
		),
		over: (t) => <g><Cap t={t} at={WS(3, 4)} until={LE(3) + 0.3} text="ЗАВТРА · 18:00" y={560} c="#ffd27a" /></g>,
	},
	/* 4. Даша посмотрела на Тима. Тим смотрел в снег. */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [760, 790, kf(lt, [[0, 1.45], [3.4, 1.52]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={D9} x={620} y={G} t={t} o={DW} expr="worry" look={1} tilt={4} reachL={[-200, 1150]} reachR={[200, 1150]} />
				<Side id={T9} x={900} y={G + 10} t={t} o={TIM_W} expr="sad" look={t > WS(4, 4) ? 0 : -0.3} tilt={t > WS(4, 4) ? -12 : -6} {...crutches()} />
				<Snow t={t} />
			</g>
		),
	},
	/* 5. «Иди, конечно. Я всё равно на костылях.» — close on Tim */
	{
		t0: L(5) - 0.15,
		cam: (lt) => [900, 760, kf(lt, [[0, 1.9], [3, 2.0]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={T9} x={900} y={G + 10} t={t} o={TIM_W} spk="t" expr="sad" look={t > WS(5, 2) ? 0.3 : -0.8} tilt={-8} {...crutches(Math.sin(t * 3) * 30)} />
				<Snow t={t} />
			</g>
		),
	},
	/* 6. А в сугробе шёл военный совет. — Lyova and Sonya peep over a snowdrift */
	{
		t0: L(6) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.2], [2.4, 1.3]])],
		draw: (t) => {
			const up = ramp(t, L(6), L(6) + 0.5);
			return (
				<g>
					<WinterYard t={t} />
					<g transform={`translate(0 ${260 * (1 - up)})`}>
						<Side id={L9} x={440} y={G - 60} t={t} o={LYOVA_W} expr="sideeye" look={1} reachL={[-200, 1100]} reachR={[300, 700]} />
						<Side id={S9} x={650} y={G - 60} t={t} o={SONYA_W} expr="sideeye" look={-0.4} reachL={[-200, 1100]} reachR={[200, 1100]} />
					</g>
					<Drift t={t} x={540} />
					<Snow t={t} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={WS(6, 3)} until={LE(6) + 0.3} text="ВОЕННЫЙ СОВЕТ" y={560} c="#a8d4ff" /></g>,
	},
	/* 7. «Он сдался?» */
	{
		t0: L(7) - 0.15,
		cam: (lt) => [440, 1100, kf(lt, [[0, 2.0], [1.2, 2.05]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={L9} x={440} y={G - 60} t={t} o={LYOVA_W} spk="l" expr="worry" look={0.6} tilt={6} reachL={[-200, 1100]} reachR={[160, 230]} elbowR={[420, 700]} />
				<Drift t={t} x={540} />
				<Snow t={t} />
			</g>
		),
	},
	/* 8. «Нет. Он просто дурак.» */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [650, 1120, kf(lt, [[0, 2.0], [2, 2.1]])],
		draw: (t) => (
			<g>
				<WinterYard t={t} />
				<Side id={S9} x={650} y={G - 60} t={t} o={SONYA_W} spk="s" expr="pout" look={-0.6} tilt={-6} reachL={[-200, 1100]} reachR={[200, 1100]} />
				<Drift t={t} x={540} />
				<Snow t={t} />
			</g>
		),
		over: (t) => <Anger x={780} y={640} t={t} at={WS(8, 3)} />,
	},
	/* 9. «Тогда план «Костыль». Мы идём на каток.» — Lyova jumps up with a fist */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [540, 1080, kf(lt, [[0, 1.35], [3, 1.45]])],
		draw: (t) => {
			const jump = Math.max(0, Math.sin(Math.PI * clamp((t - WS(9, 3)) / 0.45))) * 90;
			return (
				<g>
					<WinterYard t={t} />
					<g transform={`translate(0 ${-jump})`}><Side id={L9} x={440} y={G - 60} t={t} o={LYOVA_W} spk="l" expr="cocky" look={0.6} tilt={4} reachL={[-200, 1100]} reachR={t > WS(9, 1) ? [300, -200] : [200, 1100]} /></g>
					<Side id={S9} x={650} y={G - 60} t={t} o={SONYA_W} expr={t > WS(9, 3) ? 'excited' : 'happy'} look={-0.8} reachL={[-200, 1100]} reachR={t > WS(9, 3) ? [260, -100] : [200, 1100]} />
					<Drift t={t} x={540} />
					<Snow t={t} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={WS(9, 1)} until={LE(9) + 0.3} text="ПЛАН «КОСТЫЛЬ»" y={560} c="#ffd27a" /></g>,
	},
	/* 10. Вечер. Каток. Артём катался как в кино. — the rink; Artyom glides across */
	{
		t0: L(10) - 0.2,
		cam: (lt) => [620, 1090, kf(lt, [[0, 0.8], [3.6, 0.86]])],
		draw: (t) => {
			const a = WS(10, 2), b = LE(10) + 0.4;
			const ax = -200 + 900 * ramp(t, a, b);
			return (
				<g>
					<Rink t={t} />
					<Trail x={ax} t={t} dir={1} />
					<Side id={A9} x={ax} y={G} t={t} expr="cocky" look={1} lean={10} reachL={[-560, 900]} reachR={[300, 1700]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(10)} until={WS(10, 2) + 0.6} text="ВЕЧЕР · КАТОК" y={560} /></g>,
	},
	/* 11. Даша — как корова на льду. — she wobbles, arms windmilling */
	{
		t0: L(11) - 0.15,
		cam: (lt) => [540, 850, kf(lt, [[0, 1.25], [2.2, 1.32]])],
		draw: (t) => {
			const w = Math.sin(t * 7);
			return (
				<g>
					<Rink t={t} />
					<Side id={D9} x={540 + w * 30} y={G} t={t} o={DASHA_SK} expr="panic" look={w * 0.6} lean={w * 12} tilt={-w * 8} reachL={[-480, 500 + 300 * Math.sin(t * 9)]} reachR={[480, 500 - 300 * Math.sin(t * 9)]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
		over: (t) => <g><Bang x={850} y={700} t={t} at={WS(11, 2)} text="МУ!" c="#ffd27a" /></g>,
	},
	/* 12. «Держись за меня!» — he glides up and holds out his hand */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [420, 815, kf(lt, [[0, 1.4], [1.3, 1.5]])],
		draw: (t) => {
			const ax = 80 + 140 * ramp(t, L(12) - 0.15, L(12) + 0.4);
			const w = Math.sin(t * 7);
			return (
				<g>
					<Rink t={t} />
					<Side id={A9} x={ax} y={G} t={t} spk="a" expr="happy" look={1} lean={4} reachR={[560, 1100]} reachL={[-300, 1600]} />
					<Side id={D9} x={620 + w * 20} y={G} t={t} o={DASHA_SK} expr="worry" look={-1} lean={w * 8} reachL={[-480, 700]} reachR={[480, 600]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
	},
	/* 13. Артём ловил её каждый раз. Красиво. Но Даша всё время оглядывалась на скамейку. — hand in hand; she keeps looking right */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [770, 940, kf(lt, [[0, 0.78], [5.6, 0.84]])],
		draw: (t) => {
			const glide = 60 * ramp(t, L(13), L(13) + 3);
			const back = t > WS(13, 8) - 0.1;
			const aF = FP_(A9, 180 + glide, G, t, {lean: 6});
			const dF = FP_(D9, 660 + glide, G, t, {lean: back ? -4 : -9, o: DASHA_SK});
			const hand: V2 = [430 + glide, G - 470];
			const catchK = Math.abs(Math.sin(t * 2.4));
			return (
				<g>
					<Rink t={t} />
					{benchKids(t, {tim: {expr: 'sad', look: -1}})}
					<Side id={A9} x={180 + glide} y={G} t={t} lean={6} expr={t > WS(13, 5) - 0.1 ? 'happy' : 'cocky'} look={0.8} tilt={4} reachR={reachTo(aF, 1, hand)} reachL={[-420, 1500]} />
					<Side id={D9} x={660 + glide} y={G} t={t} o={DASHA_SK} lean={back ? -4 : -9 + 4 * catchK} expr={back ? 'worry' : 'panic'} look={back ? 1.3 : -0.4} tilt={back ? 8 : -5} reachL={reachTo(dF, -1, hand)} reachR={[460, 700 + 200 * catchK]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(13, 5) && t < WS(13, 6) + 0.4 && <Hearts x={300} y={700} t={t} at={WS(13, 5)} n={3} />}</g>,
	},
	/* 14. «Ты кого-то ждёшь?» */
	{
		t0: L(14) - 0.15,
		cam: (lt) => [300, 725, kf(lt, [[0, 1.8], [1.4, 1.88]])],
		draw: (t) => (
			<g>
				<Rink t={t} />
				<Side id={D9} x={660} y={G} t={t} o={DASHA_SK} expr="caught" look={-1} lean={-4} reachL={[-460, 1500]} reachR={[300, 1300]} />
				<Side id={A9} x={260} y={G} t={t} spk="a" expr="sideeye" look={1} tilt={8} reachR={[480, 1500]} reachL={[-300, 1600]} />
				<Snow t={t} n={40} k={0.6} />
			</g>
		),
	},
	/* 15. А на скамейке сидели Тим, Лёва и Соня. Делали вид, что пришли за чаем. */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [1220, 960, kf(lt, [[0, 1.15], [5, 1.25]])],
		draw: (t) => {
			const fake = t > WS(15, 7) - 0.1;
			const sip = (k: number) => fake ? [-60 + k, 700] as [number, number] : [-150, 1250] as [number, number];
			return (
				<g>
					<Rink t={t} />
					{benchKids(t, {
						tim: {expr: fake ? 'sideeye' : 'sad', look: fake ? 1 : -1, tilt: fake ? 8 : -6},
						lyova: {expr: fake ? 'innocent' : 'smug', look: fake ? 1 : -1, tilt: fake ? 10 : 0, reachL: sip(0)},
						sonya: {expr: fake ? 'innocent' : 'happy', look: fake ? 1 : -1, tilt: fake ? -10 : 0, reachL: sip(20)},
					})}
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(15, 9) && <g opacity={0.8}>{[0, 1, 2].map((i) => <path key={i} d={`M ${720 + i * 40} ${700 - ((t * 60 + i * 30) % 90)} q 10 -10 20 0`} stroke="#fffaf2" strokeWidth={5} fill="none" />)}</g>}</g>,
	},
	/* 16. «Чай очень вкусный!» — Sonya */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [1385, 1180, kf(lt, [[0, 2.1], [1.6, 2.2]])],
		draw: (t) => (
			<g>
				<Rink t={t} />
				{benchKids(t, {sonya: {expr: 'joy', look: -0.3, tilt: 8, reachL: [-60, 650]}})}
				<Snow t={t} n={40} k={0.6} />
			</g>
		),
	},
	/* 17. Даша поехала к ним. А коньки поехали быстрее неё. — she slides to the right, faster and faster */
	{
		t0: L(17) - 0.15,
		cam: (lt) => {
			const t = lt + L(17) - 0.15;
			return [340 + 420 * kf(t, [[L(17), 0], [LE(17) + 0.3, 1, 'in']]), 890, 0.95];
		},
		draw: (t) => {
			const k = kf(t, [[L(17), 0], [LE(17) + 0.4, 1, 'in']]);
			const dx = 200 + 640 * k;
			const fast = t > WS(17, 4) - 0.1;
			return (
				<g>
					<Rink t={t} />
					{benchKids(t, {tim: {expr: fast ? 'shock' : 'sad', look: -1}, lyova: {expr: fast ? 'shock' : 'innocent'}, sonya: {expr: fast ? 'shock' : 'innocent'}})}
					{fast && <Trail x={dx} t={t} dir={1} />}
					<Side id={D9} x={dx} y={G} t={t} o={DASHA_SK} expr={fast ? 'panic' : 'shy'} look={1} lean={fast ? -14 : 2} reachL={fast ? [-480, 300] : [-200, 1300]} reachR={fast ? [480, 300] : [200, 1300]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
	},
	/* 18. «А-а-а! Тим!» */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [840, 850, kf(lt, [[0, 1.8], [1.4, 1.95]])],
		draw: (t) => (
			<g>
				<Rink t={t} />
				<Side id={D9} x={840 + Math.sin(t * 30) * 4} y={G} t={t} o={DASHA_SK} spk="d" expr="scream" look={1} lean={-14} reachL={[-500, 260]} reachR={[500, 260]} />
				<Snow t={t} n={40} k={0.6} />
			</g>
		),
	},
	/* 19. Тим вскочил. Без костыля. Поймал её. И оба грохнулись на лёд. */
	{
		t0: L(19) - 0.15,
		cam: (lt) => {
			const t = lt + L(19) - 0.15;
			const f0 = WS(19, 7) - 0.1;
			const k = ramp(t, f0 + 0.15, f0 + 0.45);
			const p = ramp(t, WS(19, 2) - 0.1, WS(19, 4));
			return [1000 - 200 * p - 60 * k, 720 + 520 * k, 0.95 + 0.15 * k];
		},
		draw: (t) => {
			const up = ramp(t, L(19), L(19) + 0.35);
			const tx = 1120 - 260 * ramp(t, WS(19, 2) - 0.1, WS(19, 4));
			const dx = 560 + 260 * ramp(t, L(19) - 0.2, WS(19, 4));
			const fall = WS(19, 7) - 0.1;
			const down = t > fall + 0.25;
			if (down) return (
				<g>
					<Rink t={t} />
					{benchKids(t, {tim: null, lyova: {expr: 'shock', look: -1}, sonya: {expr: 'shock', look: -1}})}
					<Side id={T9} x={680} y={G + 60} t={t} o={TIM_W} sit={1} sitKind="ground" expr="shock" look={0.6} tilt={6} reachL={[-380, 1500]} reachR={[300, 1700]} />
					<Side id={D9} x={900} y={G + 120} t={t} o={DASHA_SK} sit={1} sitKind="ground" lean={-6} expr="stunned" look={-1} tilt={-8} reachL={[-380, 1300]} reachR={[420, 2200]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
			return (
				<g>
					<Rink t={t} />
					{benchKids(t, {tim: {sit: 1 - up, x: tx, expr: 'panic', look: -1, reachL: t > WS(19, 4) ? [-520, 900] : [-300, 1500], reachR: [200, 1500]}, lyova: {expr: 'shock', look: -1}, sonya: {expr: 'shock', look: -1}, crutch: 1})}
					<Side id={D9} x={dx} y={G} t={t} o={DASHA_SK} expr="scream" look={1} lean={-14 + 30 * ramp(t, fall - 0.2, fall + 0.2)} reachL={[-480, 300]} reachR={[480, 300]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(19, 7) && <Bang x={880} y={660} t={t} at={WS(19, 7)} until={WS(19, 7) + 1.2} text="БУХ!" c="#ffd27a" />}{t > WS(19, 7) && t < WS(19, 7) + 0.3 && <rect width={1080} height={1920} fill="#fff" opacity={0.3 * (1 - (t - WS(19, 7)) / 0.3)} />}</g>,
	},
	/* 20. «Ты же на костылях!» — on the ice, she laughs */
	{
		t0: L(20) - 0.15,
		cam: (lt) => [790, 1240, kf(lt, [[0, 1.1], [1.4, 1.18]])],
		draw: (t) => (
			<g>
				<Rink t={t} />
				{benchKids(t, {tim: null, lyova: {expr: 'shock', look: -1}, sonya: {expr: 'shock', look: -1}})}
				<Side id={T9} x={680} y={G + 60} t={t} o={TIM_W} sit={1} sitKind="ground" expr="shock" look={0.6} tilt={6} reachL={[-380, 1500]} reachR={[300, 1700]} />
				<Side id={D9} x={900} y={G + 120} t={t} o={DASHA_SK} spk="d" sit={1} sitKind="ground" lean={-6} expr="joy" look={-1} tilt={-8 + Math.sin(t * 9) * 3} reachL={[-380, 1300]} reachR={[420, 2200]} />
				<Snow t={t} n={40} k={0.6} />
			</g>
		),
	},
	/* 21. «…Забыл.» */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [680, 1180, kf(lt, [[0, 2.0], [1, 2.06]])],
		draw: (t) => (
			<g>
				<Rink t={t} />
				<Side id={T9} x={680} y={G + 60} t={t} o={TIM_W} spk="t" sit={1} sitKind="ground" expr={t > LE(21) - 0.2 ? 'happy' : 'stunned'} look={0.2} tilt={6} reachL={[-380, 1500]} reachR={[260, 260]} elbowR={[520, 760]} />
				<Snow t={t} n={40} k={0.6} />
			</g>
		),
	},
	/* 22. Тишина. Даже Лёва выключил телефон. — at the bench Lyova lowers the phone, taps it off */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [1300, 1080, kf(lt, [[0, 1.55], [3.4, 1.62]])],
		draw: (t) => {
			const off = t > WS(22, 3) + 0.2;
			return (
				<g>
					<Rink t={t} />
					{benchKids(t, {tim: null, crutch: 1,
						phoneOn: off ? 0 : 1, lyova: {expr: off ? 'innocent' : 'smug', look: -0.8, reachR: off ? [200, 1250] : [230, 950]},
						sonya: {expr: 'shy', look: -1, reachL: [-60, 300], elbowL: [-300, 800], reachR: [60, 300], elbowR: [300, 800]}})}
					<Snow t={t} n={20} k={0.4} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(22)} until={WS(22, 1)} text="…" y={560} /></g>,
	},
	/* 23. «Даша. Ты мне нравишься. Давно.» */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [790, 1150, kf(lt, [[0, 1.4], [3.2, 1.55]])],
		draw: (t) => (
			<g>
				<Rink t={t} />
				<Side id={T9} x={680} y={G + 60} t={t} o={TIM_W} spk="t" sit={1} sitKind="ground" expr="blush" look={1} tilt={8} reachL={[-380, 1500]} reachR={[300, 1700]} />
				<Side id={D9} x={900} y={G + 120} t={t} o={DASHA_SK} sit={1} sitKind="ground" lean={-4} expr={t > WS(23, 3) ? 'shy' : 'calm'} look={-1} tilt={-6} reachL={[-380, 1300]} reachR={[420, 2200]} />
				<Snow t={t} n={20} k={0.4} />
			</g>
		),
	},
	/* 24. «Я знаю. Я две недели мимо шла. К тебе.» */
	{
		t0: L(24) - 0.15,
		cam: (lt) => [900, 1120, kf(lt, [[0, 1.85], [3.6, 1.98]])],
		draw: (t) => (
			<g>
				<Rink t={t} />
				<Side id={T9} x={680} y={G + 60} t={t} o={TIM_W} sit={1} sitKind="ground" expr="blush" look={1} tilt={8} reachL={[-380, 1500]} reachR={[300, 1700]} />
				<Side id={D9} x={900} y={G + 120} t={t} o={DASHA_SK} spk="d" sit={1} sitKind="ground" lean={-6} expr={t > WS(24, 7) - 0.1 ? 'inlove' : 'tender'} look={-1} tilt={-10} reachL={[-380, 1300]} reachR={[420, 2200]} />
				<Snow t={t} n={20} k={0.4} />
			</g>
		),
		over: (t) => <g>{t > WS(24, 7) && <Hearts x={540} y={760} t={t} at={WS(24, 7)} n={5} />}</g>,
	},
	/* 25. Подъехал Артём. Посмотрел на них. И улыбнулся. */
	{
		t0: L(25) - 0.15,
		cam: (lt) => [620, 920, kf(lt, [[0, 0.95], [4, 1.02]])],
		draw: (t) => {
			const ax = 0 + 330 * kf(t, [[L(25) - 0.1, 0], [WS(25, 1) + 0.3, 1, 'out']]);
			const smile = t > WS(25, 5) - 0.1;
			return (
				<g>
					<Rink t={t} />
					<Trail x={ax} t={t} dir={1} />
					<Side id={T9} x={680} y={G + 60} t={t} o={TIM_W} sit={1} sitKind="ground" expr="blush" look={t > WS(25, 2) ? -1 : 1} tilt={8} reachL={[-380, 1500]} reachR={[300, 1700]} />
					<Side id={D9} x={900} y={G + 120} t={t} o={DASHA_SK} sit={1} sitKind="ground" lean={-6} expr="inlove" look={-1} tilt={-10} reachL={[-380, 1300]} reachR={[420, 2200]} />
					<Side id={A9} x={ax} y={G} t={t} expr={smile ? 'happy' : 'calm'} look={1} tilt={smile ? 6 : 10} lean={ax < 320 ? 6 : 0} reachL={[-300, 1600]} reachR={[300, 1600]} />
					<Snow t={t} n={30} k={0.5} />
				</g>
			);
		},
	},
	/* 26. «В садике ты так на меня не смотрела. Ладно. Подожду до весны.» — then he skates away, waving */
	{
		t0: L(26) - 0.15,
		cam: (lt) => [380, 750, kf(lt, [[0, 1.7], [3.6, 1.8]])],
		draw: (t) => {
			const ok = t > WS(26, 7) - 0.1;
			return (
				<g>
					<Rink t={t} />
					<Side id={A9} x={330} y={G} t={t} spk="a" expr={ok ? 'happy' : 'smug'} look={0.8} tilt={ok ? -8 : 6} reachR={ok ? [420, 200 + Math.sin(t * 5) * 40] : [300, 1600]} reachL={ok ? [-420, 700] : [-300, 1600]} />
					<Snow t={t} n={30} k={0.5} />
				</g>
			);
		},
	},
	/* outro: wide, Artyom skates off waving, the two on the ice, the kids cheer */
	{
		t0: OUTRO + 0.1,
		cam: (lt) => [770, 1090, kf(lt, [[0, 0.8], [2.5, 0.84]])],
		draw: (t) => {
			const ax = 330 - 700 * ramp(t, OUTRO + 0.1, OUTRO + 2.5);
			return (
				<g>
					<Rink t={t} />
					{benchKids(t, {tim: null, phoneOn: 0, lyova: {expr: 'proud', look: -1, reachR: [300, -100]}, sonya: {expr: 'joy', look: -1, reachR: [260, -100]}})}
					<Side id={T9} x={680} y={G + 60} t={t} o={TIM_W} sit={1} sitKind="ground" expr="happy" look={1} tilt={8} reachL={[-380, 1500]} reachR={[300, 1700]} />
					<Side id={D9} x={900} y={G + 120} t={t} o={DASHA_SK} sit={1} sitKind="ground" lean={-6} expr="inlove" look={-1} tilt={-10} reachL={[-380, 1300]} reachR={[420, 2200]} />
					<Side id={A9} x={ax} y={G} t={t} expr="happy" look={1} lean={-8} reachR={[420, 200 + Math.sin(t * 6) * 60]} reachL={[-420, 1300]} />
					<Snow t={t} n={40} k={0.6} />
				</g>
			);
		},
		over: (t) => <g><Hearts x={600} y={900} t={t} at={OUTRO + 0.4} n={5} /></g>,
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
const SPK_C: Record<string, string> = {d: '#ffb8d2', t: '#a8d4ff', l: '#ffe08a', s: '#ffc8a0', a: '#ff9a8a', n: '#fffbee'};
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
const HOT: Record<string, string> = {соперник: '#ff8a8a', фантика: '#ffd27a', каток: '#a8d4ff', костыль: '#ffd27a', корова: '#ffd27a', чаем: '#ffb060', вкусный: '#ffb060', грохнулись: '#ff8a8a', забыл: '#ffd27a', нравишься: '#ff8aa8', тебе: '#ff8aa8', весны: '#7fe0a0'};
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

export const Zont9: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont9.wav')} />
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
