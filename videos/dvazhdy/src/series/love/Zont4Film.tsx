import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './zont4_words.json';
import {Album} from './Zont2Sets';
import {Bubble, ChatTop, GY, HEART, OL, Phone, PhoneFrame, R, Rain, STAR, Tx, Umbrella, Cocoa} from './ZontSets';

/* «Один зонт», серия 4 «Не реви». Рассказчик Kup; Даша d, Тим t, Лёва l, баба Галя g, баба Нина b. */
export const ZONT4_SECONDS = data.total;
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
const THUNDER = L(23) + 0.1;
const IMPACTS: [number, number][] = [[THUNDER, 0.25]];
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

/* ================= «Один зонт» 4 ================= */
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
const PillowWall: React.FC<{k?: number; gap?: number; from?: number; to?: number}> = ({k = 1, gap = 0, from = 0, to = 3}) => (
	<g>
		{[0, 1, 2, 3].map((i) => i >= from && i <= to && i < k * 4 && <g key={i} transform={`translate(${BED.x + (i === 1 ? gap : 0)} ${BED.y0 + 420 + i * 300}) rotate(${(i % 2 ? 4 : -4)})`}><R x={-80} y={-150} w={160} h={300} f={['#f6c6d8', '#c9b6ea', '#fff2b8', '#bfe0d0'][i]} r={60} sw={6} /><path d="M -50 -110 q 50 -16 100 0" stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.6} /></g>)}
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
				{/* little Dasha herself (the same rig, child proportions): yellow raincoat, the umbrella with the star */}
				<Side id="dashaKid" x={-60} y={300} s={0.3} t={0.4} spk="-" expr="happy" look={0.2} mouth={0} shadow={false} reachR={[480, 480]} holdR={{node: <KidUmb open={1} s={0.34} />, grip: 'fist', w: 10}} />
			</g>
			<Tx x={0} y={400} s={46} c="#4a4a7a" rot={-2}>Сосновка, гроза</Tx>
		</g>
	</g>
);
/* the same photo, small, in Dasha's hands */
const MiniPhoto: React.FC = () => (
	<g>
		<R x={-62} y={-84} w={124} h={160} f="#fbf4e4" r={4} sw={4} />
		<rect x={-54} y={-76} width={108} height={112} fill="#8a9cb0" />
		<rect x={-54} y={8} width={108} height={28} fill="#6a7a5a" />
		{[-46, -26, -6, 14, 34].map((x) => <rect key={x} x={x} y={-14} width={10} height={24} fill="#b89a78" />)}
		<clipPath id="miniph"><rect x={-54} y={-76} width={108} height={112} /></clipPath>
		<g clipPath="url(#miniph)"><Side id="dashaKid" x={-8} y={40} s={0.04} t={0.4} spk="-" expr="happy" look={0.2} mouth={0} shadow={false} reachR={[480, 480]} holdR={{node: <KidUmb open={1} s={0.34} />, grip: 'fist', w: 10}} /></g>
	</g>
);
/* the dream: a little boy crying in the rain, a small hand gives him a yellow umbrella; no face of the girl */
const Dream: React.FC<{t: number; k: number}> = ({t, k}) => (
	<g>
		<rect width={1080} height={1920} fill="#4a5470" />
		<g transform="translate(0 0)"><Rain t={t} k={1.5} n={90} c="#c8d8ff" /></g>
		<rect x={0} y={1300} width={1080} height={620} fill="#4a5a48" />
		{Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${i * 80} 1320 L ${i * 80} 1000 L ${20 + i * 80} 970 L ${40 + i * 80} 1000 L ${40 + i * 80} 1320 Z`} fill="#7a6a5a" stroke={OL} strokeWidth={4} />)}
		{/* little Tim (the same rig), crying in the rain by the fence */}
		<Side id="timKid" x={330} y={1720} s={0.5} t={t} spk="-" expr="sad" look={0.6 * k} tilt={-6 + 8 * k} mouth={0.35 + 0.15 * Math.sin(t * 7)} shadow={false} reachL={[-230, 430]} elbowL={[-420, 900]} reachR={k > 0.6 ? [420, 1000] : [230, 430]} elbowR={k > 0.6 ? undefined : [420, 900]} />
		{[-1, 1].map((sd) => { const e = eyeAt('timKid', 330, 1720, t, 0, 0.5); return <path key={sd} d={`M ${e[0] + sd * 44} ${e[1] + 26} q ${sd * 4} 50 ${sd * 2} ${100 + 20 * Math.sin(t * 5 + sd)}`} stroke="#a8d0ff" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.85} />; })}
		{/* the girl who gives him the umbrella: little Dasha, though he does not know it */}
		<Side id="dashaKid" x={1250 - 490 * k} y={1720} s={0.5} t={t} spk="-" expr="calm" look={-0.8} mouth={0} shadow={false} walk={k < 1 ? (t * 3) % 4 : undefined} reachL={[-560, 420]} holdL={{node: <KidUmb open={1} s={0.55} t={t} />, grip: 'fist', w: 10}} />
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

/* ================= «Один зонт» 4: new props and sets ================= */
const seatY = (id: CastId, y: number) => y - animeSit(CAST[id].who, 'bench', CAST[id].dims).seatH * 0.25 * (CAST[id].k ?? 1);
const BUCKET = <g transform="translate(0 70)"><Bucket fill="water" s={0.7} /></g>;
const bucketHold: Hold = {node: BUCKET, grip: 'fist', w: 8};
/* Dasha's own big yellow umbrella (no star: the star one is the little one) */
const BigUmb: React.FC<{open?: number; t?: number}> = ({open = 1, t = 0}) => (
	<g transform="scale(0.62) translate(0 40)"><Umbrella c={YEL} c2={YEL2} open={open} t={t} drops={open > 0.6} /></g>
);
const Comb: React.FC = () => (
	<g transform="rotate(-20)">
		<R x={-60} y={-16} w={120} h={24} f="#f08aa8" r={8} sw={4} />
		{Array.from({length: 10}).map((_, i) => <rect key={i} x={-54 + i * 11} y={6} width={6} height={22} rx={2} fill="#f08aa8" stroke={OL} strokeWidth={2} />)}
	</g>
);
const Apple: React.FC<{bite?: number}> = ({bite = 1}) => (
	<g>
		<path d="M 0 -30 C -40 -46 -56 -6 -44 22 C -34 46 -12 50 0 42 C 12 50 34 46 44 22 C 56 -6 40 -46 0 -30 Z" fill="#e8384a" stroke={OL} strokeWidth={5} />
		{bite > 0 && <path d="M 44 -6 q -18 4 -16 20 q 2 14 18 18" fill="#fff6d8" stroke={OL} strokeWidth={4} />}
		<path d="M 0 -30 q 2 -16 8 -24" stroke="#6a4020" strokeWidth={5} fill="none" strokeLinecap="round" />
		<path d="M 6 -44 q 20 -14 30 0 q -16 10 -30 0 Z" fill="#5aa04a" stroke={OL} strokeWidth={3} />
		<path d="M -26 -14 q -8 10 -6 22" stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
	</g>
);
const Backpack: React.FC<{c?: string}> = ({c = '#4a7ab8'}) => (
	<g>
		<R x={-90} y={-230} w={180} h={230} f={c} r={40} sw={6} />
		<R x={-70} y={-110} w={140} h={90} f="#3a649e" r={20} sw={5} />
		<path d="M -40 -230 q 40 -50 80 0" stroke={OL} strokeWidth={10} fill="none" />
		<path d="M -40 -230 q 40 -50 80 0" stroke="#3a649e" strokeWidth={5} fill="none" />
		<rect x={-30} y={-80} width={60} height={10} rx={4} fill="#f4c94c" stroke={OL} strokeWidth={3} />
		<path d="M -60 -180 L 60 -180" stroke="#3a649e" strokeWidth={6} />
	</g>
);
/* the little dresser + mirror in Galya's room */
const MirrorRoom: React.FC<{t: number; refl?: React.ReactNode}> = ({t, refl}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#e8d4b0" />
		{Array.from({length: 22}).map((_, i) => <g key={i}><rect x={-400 + i * 90} y={0} width={45} height={GY} fill="#e0caa2" />{Array.from({length: 8}).map((_, j) => <circle key={j} cx={-378 + i * 90} cy={120 + j * 190 + (i % 2) * 95} r={9} fill="#d4b48a" />)}</g>)}
		{/* window with morning light */}
		<R x={-300} y={340} w={360} h={520} f="#cfe8f6" r={6} sw={9} />
		<path d="M -120 340 L -120 860 M -300 600 L 60 600" stroke={OL} strokeWidth={7} />
		<path d="M 60 340 L 520 1600 L 220 1600 L -300 860 Z" fill="#fff6d0" opacity={0.16} />
		{/* mirror */}
		<ellipse cx={850} cy={900} rx={230} ry={330} fill="#8a6a4a" stroke={OL} strokeWidth={9} />
		<clipPath id="mir4"><ellipse cx={850} cy={900} rx={200} ry={300} /></clipPath>
		<ellipse cx={850} cy={900} rx={200} ry={300} fill="#c8dce4" />
		<g clipPath="url(#mir4)">
			<rect x={600} y={560} width={500} height={700} fill="#d8c4a4" />
			{refl}
			<path d="M 700 640 L 760 600 L 620 1100 L 600 1060 Z M 760 700 L 790 680 L 680 1080 L 660 1070 Z" fill="#fff" opacity={0.35} />
		</g>
		{/* dresser under it */}
		<R x={620} y={1250} w={460} h={350} f={wood} r={8} sw={8} />
		{[1300, 1430].map((y) => <g key={y}><R x={650} y={y} w={400} h={110} f="#d4ac84" r={6} sw={5} /><circle cx={850} cy={y + 55} r={10} fill="#f4c94c" stroke={OL} strokeWidth={3} /></g>)}
		<g transform="translate(700 1230)"><path d="M -24 0 L 24 0 L 18 -60 L -18 -60 Z" fill="#c9b6ea" stroke={OL} strokeWidth={4} /><circle cx={0} cy={-70} r={10} fill="#f08aa8" stroke={OL} strokeWidth={3} /></g>
		{/* door on the right */}
		<R x={1010} y={560} w={300} h={1060} f="#b8946c" r={6} sw={8} />
		<R x={1030} y={580} w={260} h={1020} f="#3a2a26" r={4} sw={5} />
		<rect x={-400} y={GY} width={1880} height={600} fill="#a88462" />
		{Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 150} y1={GY} x2={-400 + i * 150 + (i * 150 - 540) * 0.3} y2={2200} stroke="#8e6c4e" strokeWidth={5} />)}
		<ellipse cx={300} cy={1800} rx={260} ry={60} fill="#c8584a" stroke={OL} strokeWidth={5} opacity={0.9} />
		<ellipse cx={300} cy={1800} rx={200} ry={40} fill="none" stroke="#f4c94c" strokeWidth={6} />
	</g>
);
/* the table for the farewell lunch (front panel hides the legs of whoever stands behind it) */
const TABLE_Y = G - 400;
const LunchTable: React.FC<{t: number; pieX?: number}> = ({t, pieX = 660}) => (
	<g>
		<path d={`M -60 ${TABLE_Y} L 1140 ${TABLE_Y} L 1180 ${TABLE_Y + 70} L -100 ${TABLE_Y + 70} Z`} fill="#fffaf2" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
		<path d={`M -100 ${TABLE_Y + 70} L 1180 ${TABLE_Y + 70} L 1170 ${TABLE_Y + 300} Q 540 ${TABLE_Y + 330} -90 ${TABLE_Y + 300} Z`} fill="#f6f0e2" stroke={OL} strokeWidth={7} />
		{Array.from({length: 14}).map((_, i) => <g key={i}><rect x={-90 + i * 92} y={TABLE_Y + 70} width={46} height={232} fill="#e85a4a" opacity={0.18} /></g>)}
		{Array.from({length: 13}).map((_, i) => <path key={i} d={`M ${-80 + i * 96} ${TABLE_Y + 300} q 24 30 48 0`} fill="#f6f0e2" stroke={OL} strokeWidth={4} />)}
		<rect x={-100} y={TABLE_Y + 330} width={1280} height={G + 200 - TABLE_Y - 330} fill="#8a6a4a" stroke={OL} strokeWidth={6} />
		{[0, 1100].map((x) => <rect key={x} x={x - 20} y={TABLE_Y + 320} width={40} height={G - TABLE_Y - 300} fill="#7a5a3e" stroke={OL} strokeWidth={5} />)}
		{/* samovar */}
		<g transform={`translate(160 ${TABLE_Y + 30})`}>
			<path d="M -70 0 L 70 0 L 56 -40 Q 80 -120 50 -170 L -50 -170 Q -80 -120 -56 -40 Z" fill="#e8b860" stroke={OL} strokeWidth={6} />
			<R x={-30} y={-210} w={60} h={40} f="#d8a050" r={8} sw={5} />
			<path d="M 60 -100 q 40 0 40 24" stroke={OL} strokeWidth={10} fill="none" />
			<path d="M -40 -150 q 10 60 0 110" stroke="#fff6d0" strokeWidth={8} fill="none" opacity={0.6} />
			{[0, 1].map((i) => <path key={i} d={`M ${-10 + i * 20} -220 q ${-14 + 6 * Math.sin(t * 3 + i)} -30 0 -60 q 14 -26 0 -50`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} />)}
		</g>
		{[400, 900].map((x, i) => <g key={x} transform={`translate(${x} ${TABLE_Y + 34})`}><path d="M -40 0 L 40 0 L 34 -46 L -34 -46 Z" fill={['#c9b6ea', '#bfe0d0'][i]} stroke={OL} strokeWidth={5} /><path d="M 38 -36 q 22 4 16 22 q -6 10 -18 6" stroke={OL} strokeWidth={5} fill="none" /></g>)}
		<g transform={`translate(1000 ${TABLE_Y + 40})`}><ellipse cx={0} cy={0} rx={80} ry={20} fill="#fffaf2" stroke={OL} strokeWidth={5} />{[-40, 0, 40].map((x) => <circle key={x} cx={x} cy={-16} r={22} fill="#e8384a" stroke={OL} strokeWidth={4} />)}</g>
		{/* the plate with the pie Tim pushes */}
		<g transform={`translate(${pieX} ${TABLE_Y + 40})`}><ellipse cx={0} cy={0} rx={90} ry={22} fill="#fffaf2" stroke={OL} strokeWidth={5} /><g transform="translate(0 -16) scale(0.9)"><Pie /></g></g>
	</g>
);
/* path along the river, scrolls for walking; tractor on the far track */
const RiverPath: React.FC<{t: number; scroll: number; tractor?: number}> = ({t, scroll, tractor = -2}) => {
	const sx = (x: number, k: number, w: number) => (((x - scroll * k) % w) + w) % w - 400;
	return (
		<g>
			<Sky c1="#8cc8ee" />
			{Array.from({length: 10}).map((_, i) => <g key={i} transform={`translate(${sx(i * 230, 0.2, 2300)} 1080)`}><circle cx={0} cy={0} r={90} fill="#6aa060" stroke={OL} strokeWidth={5} /><circle cx={70} cy={30} r={70} fill="#5a9050" stroke={OL} strokeWidth={5} /></g>)}
			<rect x={-400} y={1100} width={1880} height={200} fill="#8ec4e8" />
			{Array.from({length: 16}).map((_, i) => <path key={i} d={`M ${sx(i * 140, 0.35, 2240)} ${1150 + (i % 3) * 40} q 30 -10 60 0`} stroke="#d8f0ff" strokeWidth={6} fill="none" strokeLinecap="round" />)}
			{/* far dirt track with the tractor */}
			<rect x={-400} y={1290} width={1880} height={90} fill="#c8a878" />
			{tractor > -1.5 && tractor < 1.5 && <g transform={`translate(${540 + tractor * 1100} 1380) scale(0.8)`}><Tractor t={t} /></g>}
			<Ground />
			{Array.from({length: 14}).map((_, i) => <g key={i} transform={`translate(${sx(i * 170, 1, 2380)} 1470)`}><path d="M 0 0 q -6 -60 4 -110 M 14 0 q 6 -50 18 -90 M -14 0 q -16 -40 -30 -70" stroke="#5a9040" strokeWidth={7} fill="none" strokeLinecap="round" /><ellipse cx={6} cy={-118} rx={8} ry={22} fill="#8a5a3a" stroke={OL} strokeWidth={3} /></g>)}
			<path d="M -400 1700 Q 540 1660 1480 1700 L 1480 1800 Q 540 1760 -400 1800 Z" fill="#d8b88a" />
			{Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={sx(i * 160, 1, 2240)} cy={1740 + (i % 3) * 14} rx={14} ry={6} fill="#b89868" />)}
		</g>
	);
};
/* red tractor, faces left */
const Tractor: React.FC<{t: number}> = ({t}) => {
	const sh = Math.sin(t * 40) * 3;
	return (
		<g transform={`translate(0 ${sh})`}>
			<R x={-200} y={-300} w={300} h={170} f="#d84a3a" r={14} sw={7} />
			<R x={20} y={-480} w={190} h={240} f="#d84a3a" r={10} sw={7} />
			<R x={40} y={-460} w={150} h={130} f="#bfe0f4" r={6} sw={5} />
			<path d="M 60 -450 L 90 -450 L 60 -360 Z" fill="#fff" opacity={0.5} />
			<rect x={-150} y={-380} width={20} height={90} fill="#5a5a60" stroke={OL} strokeWidth={4} />
			{[0, 1, 2].map((i) => { const k = ((t * 1.5 + i / 3) % 1); return <circle key={i} cx={-140 - k * 40} cy={-400 - k * 160} r={20 + k * 40} fill="#8a8a90" opacity={0.5 * (1 - k)} />; })}
			<R x={-226} y={-250} w={40} h={60} f="#f6e6a0" r={8} sw={4} />
			<circle cx={-120} cy={-90} r={80} fill="#3a3440" stroke={OL} strokeWidth={7} /><circle cx={-120} cy={-90} r={34} fill="#d8b860" stroke={OL} strokeWidth={5} />
			<circle cx={130} cy={-130} r={130} fill="#3a3440" stroke={OL} strokeWidth={8} /><circle cx={130} cy={-130} r={56} fill="#d8b860" stroke={OL} strokeWidth={6} />
			{Array.from({length: 10}).map((_, i) => { const a = i * 0.628 + t * 4; return <line key={i} x1={130 + Math.cos(a) * 96} y1={-130 + Math.sin(a) * 96} x2={130 + Math.cos(a) * 128} y2={-130 + Math.sin(a) * 128} stroke="#2a242e" strokeWidth={12} />; })}
			{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-180 + i * 110} cy={-20} rx={30} ry={10} fill="#7a5a3a" opacity={0.6} />)}
		</g>
	);
};
/* Galya's porch in the evening: steps, door, lamp, the big yellow umbrella by the door; Nina's lit window far left */
const Porch: React.FC<{t: number; rain?: number; flash?: number; umb?: boolean; door?: number}> = ({t, rain = 0, flash = 0, umb = true, door = 0}) => (
	<g>
		<defs><linearGradient id="dusk4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rain ? '#3a4060' : '#5a4a8a'} /><stop offset="1" stopColor={rain ? '#5a6078' : '#f0a070'} /></linearGradient></defs>
		<rect x={-400} y={-200} width={1880} height={1900} fill="url(#dusk4)" />
		{/* Nina's house far away, the lit window */}
		<g transform="translate(-60 900) scale(0.5)">
			<R x={-300} y={0} w={600} h={560} f="#7a8a90" r={6} sw={10} />
			<path d="M -360 20 L 0 -260 L 360 20 Z" fill="#4a5a80" stroke={OL} strokeWidth={10} />
			<R x={-120} y={140} w={240} h={220} f="#ffe08a" r={8} sw={8} />
			<path d="M 0 140 L 0 360 M -120 250 L 120 250" stroke={OL} strokeWidth={7} />
		</g>
		<circle cx={-60} cy={1095} r={140} fill="#ffe08a" opacity={0.15} />
		<rect x={-400} y={1180} width={1880} height={500} fill={rain ? '#4a5a48' : '#6a8a58'} />
		{/* Galya's wall + door on the right */}
		<rect x={500} y={-200} width={980} height={1600} fill="#c8a880" stroke={OL} strokeWidth={8} />
		{Array.from({length: 26}).map((_, i) => <line key={i} x1={504} y1={-160 + i * 60} x2={1476} y2={-160 + i * 60} stroke="#00000022" strokeWidth={5} />)}
		<R x={760} y={720} w={280} h={680} f="#2a1e1a" r={6} sw={8} />
		<g transform={`translate(760 0) scale(${Math.cos(door * 1.3)} 1)`}><R x={0} y={720} w={280} h={680} f="#8a5a3a" r={6} sw={8} /><R x={30} y={760} w={220} h={260} f="#7a4a2e" r={4} sw={5} /><R x={30} y={1060} w={220} h={300} f="#7a4a2e" r={4} sw={5} /><circle cx={240} cy={1080} r={12} fill="#f4c94c" stroke={OL} strokeWidth={3} /></g>
		{/* lamp + light cone */}
		<path d="M 700 640 L 680 700 L 720 700 Z" fill="#3a3440" stroke={OL} strokeWidth={4} />
		<circle cx={700} cy={712} r={16} fill="#fff2a0" stroke={OL} strokeWidth={3} />
		<path d="M 690 712 L 300 1700 L 1160 1700 L 710 712 Z" fill="#fff2a0" opacity={0.12} />
		{umb && <g transform="translate(1080 1400) rotate(14)"><BigUmb open={0} /></g>}
		{/* steps */}
		<R x={180} y={1400} w={1300} h={110} f={wood} r={6} sw={7} />
		<R x={120} y={1510} w={1360} h={110} f={woodSh} r={6} sw={7} />
		<R x={60} y={1620} w={1420} h={110} f={wood} r={6} sw={7} />
		<rect x={-400} y={1730} width={1880} height={500} fill={rain ? '#5a5a50' : '#8a7a5a'} />
		<rect x={-400} y={-200} width={1880} height={2400} fill="#fffef0" opacity={flash * 0.6} />
		{rain > 0 && <g opacity={rain}>{Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={-300 + i * 190} cy={1800 + (i % 3) * 60} rx={60} ry={10} fill="#8ea8c8" opacity={0.5} />)}</g>}
	</g>
);
/* the old fence by the field, in the rain */
const Field: React.FC<{t: number}> = ({t}) => (
	<g>
		<defs><linearGradient id="fld4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4462" /><stop offset="1" stopColor="#6a7490" /></linearGradient></defs>
		<rect x={-400} y={-200} width={1880} height={1700} fill="url(#fld4)" />
		{[[100, 300], [800, 200], [1300, 380]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse cx={0} cy={0} rx={240} ry={80} fill="#2e3650" /><ellipse cx={-120} cy={20} rx={140} ry={60} fill="#343c58" /></g>)}
		<path d="M -400 1150 Q 300 1080 800 1130 Q 1200 1170 1480 1120 L 1480 1700 L -400 1700 Z" fill="#7a7a50" />
		{Array.from({length: 60}).map((_, i) => <path key={i} d={`M ${-390 + i * 32} 1200 q 4 -40 ${10 + 6 * Math.sin(t * 2 + i)} -70`} stroke="#9a9a5a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
		<Ground c="#4a5a40" />
		{/* the old fence: grey boards, one leaning, one missing */}
		{Array.from({length: 26}).map((_, i) => {
			const x = -400 + i * 74;
			if (i === 13) return null;
			const lean = i === 9 ? 8 : i === 17 ? -6 : 0;
			return <g key={i} transform={`rotate(${lean} ${x + 22} 1560)`}><path d={`M ${x} 1560 L ${x} 1270 L ${x + 22} 1240 L ${x + 44} 1270 L ${x + 44} 1560 Z`} fill={i % 3 ? '#8a8a8e' : '#7a7a80'} stroke={OL} strokeWidth={5} strokeLinejoin="round" /><path d={`M ${x + 14} 1300 L ${x + 14} 1520`} stroke="#6a6a70" strokeWidth={4} /></g>;
		})}
		<rect x={-400} y={1330} width={1880} height={22} fill="#6a6a70" stroke={OL} strokeWidth={4} />
		<rect x={-400} y={1470} width={1880} height={22} fill="#6a6a70" stroke={OL} strokeWidth={4} />
		{Array.from({length: 12}).map((_, i) => <ellipse key={i} cx={-300 + i * 170} cy={1700 + (i % 3) * 50} rx={70} ry={12} fill="#8ea8c8" opacity={0.55} />)}
	</g>
);
/* a log to sit on by the fence (x = centre, top at y) */
const Log: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<R x={-170} y={0} w={340} h={90} f="#8a6a4a" r={40} sw={6} />
		<ellipse cx={170} cy={45} rx={30} ry={45} fill="#c8a070" stroke={OL} strokeWidth={5} />
		<ellipse cx={170} cy={45} rx={14} ry={22} fill="none" stroke="#8a6a4a" strokeWidth={4} />
		<path d="M -130 30 L 100 30 M -100 60 L 60 60" stroke="#6a4e34" strokeWidth={4} />
	</g>
);
/* inside the bus: back of the row in front at the bottom, window band with fields running past */
const BusIn: React.FC<{t: number; behind?: React.ReactNode}> = ({t, behind}) => (
	<g>
		<rect x={-400} y={-200} width={1880} height={2400} fill="#c8c4b8" />
		<rect x={-400} y={560} width={1880} height={520} fill="#9ad0f0" />
		<g clipPath="url(#bw4)"><clipPath id="bw4"><rect x={-400} y={560} width={1880} height={520} /></clipPath>
			{Array.from({length: 12}).map((_, i) => <g key={i} transform={`translate(${((i * 260 - t * 420) % 3120 + 3120) % 3120 - 600} 900)`}><circle cx={0} cy={0} r={90} fill="#6aa060" stroke={OL} strokeWidth={5} /><rect x={-10} y={70} width={20} height={120} fill="#6a4a30" /></g>)}
			<rect x={-400} y={1000} width={1880} height={80} fill="#a8d088" />
		</g>
		{[-260, 240, 740, 1240].map((x) => <rect key={x} x={x - 20} y={540} width={40} height={560} fill="#a8a49a" stroke={OL} strokeWidth={6} />)}
		<rect x={-400} y={540} width={1880} height={30} fill="#a8a49a" stroke={OL} strokeWidth={6} />
		<rect x={-400} y={1070} width={1880} height={40} fill="#a8a49a" stroke={OL} strokeWidth={6} />
		<rect x={-400} y={380} width={1880} height={18} fill="#d8d4cc" stroke={OL} strokeWidth={4} />
		{behind}
		{/* their seat back */}
		{[300, 800].map((x) => <R key={x} x={x - 240} y={1080} w={480} h={600} f="#5a7ab0" r={50} sw={8} />)}
		{[300, 800].map((x) => <path key={x} d={`M ${x - 200} 1150 L ${x + 200} 1150`} stroke="#4a68a0" strokeWidth={10} />)}
	</g>
);
const BusFront: React.FC = () => (
	<g>
		{[300, 800].map((x) => <g key={x}><R x={x - 260} y={1500} w={520} h={500} f="#5a7ab0" r={50} sw={8} /><R x={x - 200} y={1460} w={400} h={70} f="#d8d4cc" r={30} sw={6} /></g>)}
	</g>
);
const Speech: React.FC<{x: number; y: number; text: string; t: number; a: number; b: number; c?: string}> = ({x, y, text, t, a, b, c = '#fffaf2'}) => {
	if (t < a || t > b) return null;
	const k = Math.min(1, (t - a) * 8);
	return (
		<g transform={`translate(${x} ${y}) scale(${k})`}>
			<path d="M -110 -60 Q -120 -100 -60 -100 L 60 -100 Q 120 -100 110 -60 L 110 0 Q 110 30 60 30 L 10 30 L -20 64 L -20 30 L -60 30 Q -110 30 -110 0 Z" fill={c} stroke={OL} strokeWidth={5} />
			<Tx x={0} y={-18} s={52} c="#2a1424">{text}</Tx>
		</g>
	);
};
const Tear: React.FC<{e: V2; s: number; t: number}> = ({e, s, t}) => (
	<g>{[-1, 1].map((sd) => <path key={sd} d={`M ${e[0] + sd * 46 * s / 0.25} ${e[1] + 36} q ${sd * 3} 30 ${sd * 1} ${40 + 8 * Math.sin(t * 4 + sd)}`} stroke="#a8d0ff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8} />)}</g>
);
const RAIN = (t: number, op = 1) => <g opacity={op}><Rain t={t} k={1.3} n={110} c="#c8d8ff" /></g>;

/* positions */
const DM = 360, LM = 900; // mirror room: Dasha, Lyova
const YT = 860, YD = 300; // yard: Tim at Nina's, Dasha comes
const GA = 120, LY = 300, DA = 500, TI = 720, NI = 950; // lunch
const RT = 380, RD = 720; // river: Tim left, Dasha right
const PD = 380, PL = 640; // porch: Dasha, Lyova on the step
const FT = 380, FD = 640; // field: Tim on the log, Dasha with the umbrella
const STEP = 1400; // top step of the porch (seat)
const LOGY = G - 60;
const BT = 760, BD = 520, BG = 110, BN = 980, BL = 300; // bus stop: Tim, Dasha, Galya, Nina, Lyova

/* ================= shots ================= */
const SHOTS: Shot[] = [
	/* 0. Последний день в деревне. Даша репетирует. — mirror */
	{
		t0: 0,
		cam: (lt) => [560, 1180, kf(lt, [[0, 1.05], [3.6, 1.15]])],
		draw: (t) => (
			<g>
				<MirrorRoom t={t} refl={<g transform="translate(1700 0) scale(-1 1)"><Side id="dashaS" x={850} y={G + 40} s={0.2} t={t} spk="d" expr="angry" look={0.6} shadow={false} reachL={[-150, 1150]} holdL={{node: <MiniPhoto />, grip: 'palm', w: 60}} /></g>} />
				<Side id="dashaS" x={DM} y={G} t={t} spk="d" expr="angry" look={0.7} reachL={[-150, 1150]} holdL={{node: <MiniPhoto />, grip: 'palm', w: 60}} reachR={t > 1.6 ? [420, 700 + 40 * Math.sin(t * 5)] : undefined} />
			</g>
		),
		over: (t) => <Cap t={t} at={0.3} until={3.4} text="ПОСЛЕДНИЙ ДЕНЬ" y={330} />,
	},
	/* 1. «Тим, это была я.» — strict, cute, scary */
	{
		t0: L(1) - 0.15,
		cam: (lt) => [DM + 40, 1000, kf(lt, [[0, 1.9], [2, 2.05]])],
		draw: (t) => {
			const a = WS(1, 2), b = LE(1) + 0.1;
			const ex = t < a ? 'angry' : t < b ? 'blush' : 'tantrum';
			return (
				<g>
					<MirrorRoom t={t} />
					<Side id="dashaS" x={DM} y={G} t={t} spk="d" expr={ex} look={0.7} tilt={t < a ? 0 : t < b ? -10 : 6}
						reachL={[-150, 1150]} holdL={{node: <MiniPhoto />, grip: 'palm', w: 60}}
						reachR={t < a ? [420, 760] : t < b ? [160, 330] : [380, 520 + 30 * Math.sin(t * 12)]} />
				</g>
			);
		},
		over: (t) => <g>{t > LE(1) + 0.1 && <Anger x={640} y={560} t={t} at={LE(1) + 0.1} />}</g>,
	},
	/* 2. Лёва: «Звучит, как будто ты его сейчас побьёшь.» — apple; Dasha takes the comb from the dresser */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [620, 1180, kf(lt, [[0, 1.1], [3.4, 1.18]])],
		draw: (t) => {
			const dF = FP_('dashaS', DM + 120, G, t);
			const COMB: V2 = [690, 1236];
			const take = L(2) + 1.1;
			const reach = t < take - 0.5 ? undefined : t < LE(2) ? reachTo(dF, 1, COMB) : [520, 520 - 40 * ramp(t, LE(2), LE(2) + 0.4)] as V2;
			const bite = t > L(2) - 0.1 && t < L(2) + 0.25;
			return (
				<g>
					<MirrorRoom t={t} />
					{t < take && <g transform={`translate(${COMB[0]} ${COMB[1]})`}><Comb /></g>}
					<Side id="lyova" x={LM} y={G + 20} t={t} spk="l" expr="smug" look={-0.8} reachR={bite ? [120, 760] : [260, 1150]} holdR={{node: <Apple />, grip: 'cup', w: 40}} />
					<Side id="dashaS" x={DM + 120} y={G} t={t} spk="d" expr={t > take ? 'tantrum' : 'angry'} look={0.8} reachL={[-150, 1150]} holdL={{node: <MiniPhoto />, grip: 'palm', w: 60}} reachR={reach} holdR={t > take ? {node: <Comb />, grip: 'fist', w: 10} : undefined} />
				</g>
			);
		},
	},
	/* 3a. Лёва уворачивается. — the comb flies, he ducks, it hits the door frame and drops */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [620, 1180, 1.18],
		draw: (t) => {
			const rel = L(3) - 0.05, hit = L(3) + 0.4;
			const lean = -22 * kf(t, [[rel, 0], [rel + 0.2, 1, 'out'], [L(3) + 1.4, 1], [L(3) + 1.8, 0.3, 'io']]);
			const dF = FP_('dashaS', DM + 120, G, t);
			const hand = palmScreen(dF, 1, [520, 480]);
			const p = t < hit ? fly(t, rel, hit, hand, [1010, 900], 120) : fly(t, hit, hit + 0.5, [1010, 900], [980, 1700], -40);
			return (
				<g>
					<MirrorRoom t={t} />
					<Side id="lyova" x={LM} y={G + 20} t={t} spk="l" expr={t > rel ? 'shock' : 'smug'} look={-0.8} lean={lean} reachR={[260, 1150]} holdR={{node: <Apple />, grip: 'cup', w: 40}} />
					<Side id="dashaS" x={DM + 120} y={G} t={t} spk="d" expr="tantrum" look={0.8} reachL={[-150, 1150]} holdL={{node: <MiniPhoto />, grip: 'palm', w: 60}} reachR={t < rel ? [520, 480] : [620, 900]} holdR={t < rel ? {node: <Comb />, grip: 'fist', w: 10} : undefined} />
					{t >= rel && <g transform={`translate(${p[0]} ${p[1]}) rotate(${(t - rel) * 900})`}><Comb /></g>}
				</g>
			);
		},
		over: (t) => <Bang x={880} y={780} t={t} at={L(3) + 0.4} until={L(3) + 1.3} text="ТУК!" c="#fff2a8" />,
	},
	/* 3b. А Даша идёт сказать правду. — the yard: Tim packs at Nina's, the umbrella on the wall */
	{
		t0: WS(3, 2) - 0.1,
		cam: (lt) => [560, 1250, kf(lt, [[0, 1.0], [2.2, 1.06]])],
		draw: (t) => {
			const a = WS(3, 2), b = L(4) - 0.15;
			const dx = YD + 200 * ramp(t, a, b);
			return (
				<g>
					<Yards t={t} gateG={1} />
					<R x={940} y={1590} w={240} h={30} f={wood} r={6} sw={5} />
					<g transform="translate(1060 1590)"><Backpack /></g>
					<Side id="timS" x={YT} y={G} t={t} spk="t" expr="calm" look={0.8} reachR={[420, 1500]} />
					<Side id="dashaS" x={dx} y={G + 20} t={t} spk="d" expr="angry" look={0.7} walk={stepPh(t, a, b)} {...CROSS} />
				</g>
			);
		},
	},
	/* 4. Попытка номер один. — she opens her mouth; the goose grabs her lace, she hops */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [600, 1190, kf(lt, [[0, 1.05], [3, 1.1]])],
		draw: (t) => {
			const open = L(4) + 0.2, grab = L(4) + 0.9, shoo = LE(4) + 0.9, run = LE(4) + 1.3;
			const hop = t > grab && t < run + 0.3 ? Math.abs(Math.sin((t - grab) * 9)) * 70 : 0;
			const gx = t < grab ? 100 + 280 * ramp(t, L(4), grab) : t < run ? 380 - 20 * Math.sin(t * 9) : 380 - 900 * ramp(t, run, run + 1);
			const tF = FP_('timS', YT, G, t);
			return (
				<g>
					<Yards t={t} gateG={1} />
					<R x={940} y={1590} w={240} h={30} f={wood} r={6} sw={5} />
					<g transform="translate(1060 1590)"><Backpack /></g>
					<Side id="dashaS" x={500} y={G + 20 - hop} t={t} spk="d" expr={t > grab ? 'tantrum' : 'calm'} look={t > grab ? -0.8 : 0.7} mouth={t > open && t < grab ? 0.5 : t > grab && t < run ? 0.8 : undefined}
						reachL={t > grab ? [-560, 300 + 60 * Math.sin(t * 14)] : undefined} reachR={t > grab ? [560, 300 + 60 * Math.sin(t * 14 + 1)] : [300, 1000]} shadow={hop < 10} />
					<Goose x={gx} y={G + 30} t={t} dir={t < run ? -1 : 1} neck={t > grab - 0.3 && t < run ? 1 : 0.3} hiss={t > grab && t < run ? 0.6 : 0} flap={t > shoo ? 1 : 0} run={t > run ? 1 : 0} />
					{t > grab && t < run && <path d={`M ${gx + 160} ${G - 60} Q ${(gx + 480) / 2} ${G - 20} 470 ${G - hop}`} stroke="#fffaf2" strokeWidth={8} fill="none" />}
					<Side id="timS" x={YT} y={G} t={t} spk="t" expr={t > shoo ? 'angry' : 'calm'} look={t > grab ? -0.8 : -0.6}
						reachL={t > shoo - 0.3 && t < run + 0.6 ? reachTo(tF, -1, [640 + 40 * Math.sin(t * 16), 1360]) : undefined} />
				</g>
			);
		},
		over: (t) => <g><Bang x={300} y={900} t={t} at={L(4) + 0.9} until={LE(4) + 1.4} text="ГА-ГА!" c="#fff2a8" /><Cap t={t} at={L(4)} until={LE(4) + 0.5} text="ПОПЫТКА №1" y={330} c="#ffd27a" /></g>,
	},
	/* 5. Тим: «Ты что-то хотела?» */
	{
		t0: L(5) - 0.15,
		cam: (lt) => [680, 1020, kf(lt, [[0, 1.7], [1.6, 1.8]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} />
				<Side id="dashaS" x={500} y={G + 20} t={t} spk="d" expr="shock" look={0.7} />
				<Side id="timS" x={YT} y={G} t={t} spk="t" expr="calm" look={-0.7} tilt={-6} />
			</g>
		),
	},
	/* 6. Даша: «Ничего!» */
	{
		t0: L(6) - 0.15,
		cam: (lt) => [500, 990, kf(lt, [[0, 1.95], [1.6, 2.1]])],
		draw: (t) => (
			<g>
				<Yards t={t} gateG={1} />
				<Side id="dashaS" x={500} y={G + 20} t={t} spk="d" expr="tantrum" look={t < L(6) + 0.2 ? 0.6 : -0.8} tilt={8} {...CROSS} />
			</g>
		),
		over: (t) => <g><Anger x={700} y={560} t={t} at={L(6)} /></g>,
	},
	/* 7. Попытка номер два. — the farewell lunch */
	{
		t0: L(7) - 0.15,
		cam: (lt) => [540, 1240, kf(lt, [[0, 1.0], [2.6, 1.06]])],
		draw: (t) => lunch(t, {d: {expr: 'calm', look: 0.8, mouth: t > LE(7) + 0.2 ? 0.45 : undefined, reachR: t > LE(7) ? [300, 900] : undefined}}),
		over: (t) => <g><Cap t={t} at={L(7)} until={LE(7) + 0.6} text="ПОПЫТКА №2" y={330} c="#ffd27a" /><Speech x={560} y={760} text="Тим…" t={t} a={LE(7) + 0.3} b={L(8) + 0.1} c="#ffd6e4" /></g>,
	},
	/* 8. Лёва: «Ба! Даша покраснела!» */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [420, 1080, kf(lt, [[0, 1.5], [2.2, 1.6]])],
		draw: (t) => lunch(t, {l: {expr: 'happy', look: 0.8, reachR: [700, 700 + 40 * Math.sin(t * 10)]}, d: {expr: 'blush', look: -0.6, tilt: -6}}),
		over: (t) => <g><Bang x={240} y={600} t={t} at={L(8)} text="БА!" c="#ffe08a" /></g>,
	},
	/* 9. Бабушки: «Ооо!» */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [540, 1220, kf(lt, [[0, 1.0], [1.6, 1.05]])],
		draw: (t) => lunch(t, {g: {expr: 'happy', look: 0.8, ...CHEEKS}, b: {expr: 'happy', look: -0.8, reachL: [-60, 1000], reachR: [60, 1000]}, d: {expr: 'blush', look: 0}, t: {expr: 'blush', look: -0.4}}),
		over: (t) => <Hearts x={540} y={700} t={t} at={L(9)} n={7} />,
	},
	/* 10. Даша сдаётся. Тим молча двигает ей пирожок. */
	{
		t0: L(10) - 0.15,
		cam: (lt) => [600, 1180, kf(lt, [[0, 1.45], [4.5, 1.55]])],
		draw: (t) => {
			const sink = ramp(t, L(10) + 0.1, L(10) + 0.7);
			const a = WS(10, 2) + 0.2, b = WS(10, 4), c = b + 0.6, d = LE(10) + 0.6;
			const tF = FP_('timS', TI, G, t);
			const pieX = 660 - 120 * ramp(t, b, c);
			const touch = t > b - 0.05 && t < c + 0.05;
			return lunch(t, {
				d: {expr: 'sad', look: 0, y: G + 230 * sink, ...(sink > 0.5 ? CHEEKS : {})},
				t: {expr: 'calm', look: -0.6, reachL: t > a && t < d ? reachTo(tF, -1, [pieX + 20, TABLE_Y + 20]) : undefined},
				pieX, touch,
			});
		},
		over: (t) => <Drop x={600} y={900} t={t} at={L(10) + 0.6} until={WS(10, 2)} />,
	},
	/* 11. Тим: «Я решил больше не искать ту девочку.» — buckets, the river path */
	{
		t0: L(11) - 0.15,
		cam: (lt) => [540, 1220, kf(lt, [[0, 1.05], [2.6, 1.12]])],
		draw: (t) => river(t, {t: {expr: 'calm', look: 0.1}, d: {expr: 'calm', look: -0.7}}),
	},
	/* 12. Даша: «Почему?» */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [RD - 20, 1000, kf(lt, [[0, 1.9], [0.9, 2.0]])],
		draw: (t) => river(t, {d: {expr: 'shock', look: -0.7, tilt: -6}}),
	},
	/* 13. Тим: «Мне другая нравится.» — he looks ahead, ears red */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [RT + 20, 1000, kf(lt, [[0, 1.95], [1.8, 2.1]])],
		draw: (t) => river(t, {t: {expr: 'blush', look: 0.1, tilt: 4}}),
	},
	/* 14. Даша останавливается. — water splashes on her sneakers */
	{
		t0: L(14) - 0.15,
		cam: (lt) => [600, 1250, kf(lt, [[0, 1.22], [2.4, 1.3]])],
		draw: (t) => {
			const stop = L(14) + 0.1;
			const sp = ramp(t, stop, stop + 0.6);
			return (
				<g>
					{river(t, {stopD: stop, stopT: stop + 0.3, d: {expr: 'shock', look: -0.4}})}
					{t > stop && <g opacity={1 - ramp(t, stop + 0.8, stop + 2.2)}>
						{[[-80, -90], [-30, -150], [30, -120], [90, -70]].map(([dx, dy], i) => <path key={i} d="M 0 -16 Q 9 0 0 7 Q -9 0 0 -16 Z" transform={`translate(${RD + 200 + dx * sp} ${1560 + dy * Math.sin(Math.PI * sp)})`} fill="#a8d0ff" stroke={OL} strokeWidth={3} />)}
						<ellipse cx={RD + 60} cy={G + 20} rx={170 * sp} ry={24 * sp} fill="#8ec4e8" stroke={OL} strokeWidth={4} opacity={0.8} />
					</g>}
				</g>
			);
		},
		over: (t) => <Bang x={820} y={1200} t={t} at={L(14) + 0.3} until={L(14) + 1.4} text="ПЛЮХ" c="#c8e4ff" />,
	},
	/* 15. Даша слишком весело: «А, ну и правильно!» — the tractor starts to roll by */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [560, 1150, kf(lt, [[0, 1.25], [1.8, 1.3]])],
		draw: (t) => river(t, {stopD: L(14) + 0.1, stopT: L(14) + 0.4, d: {expr: 'happy', look: -0.6, tilt: 10, reachL: [-520, 500]}, t: {expr: 'shock', look: 0.7}}),
		over: (t) => <Drop x={830} y={430} t={t} at={L(15) + 0.4} />,
	},
	/* 16. Тим: «Что?» — the tractor is loud */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [560, 1150, 1.3],
		draw: (t) => river(t, {stopD: L(14) + 0.1, stopT: L(14) + 0.4, d: {expr: 'happy', look: -0.6}, t: {expr: 'calm', look: 0.7, tilt: 8, reachR: [330, 330]}}),
		over: (t) => <Bang x={820} y={500} t={t} at={L(15) + 0.2} until={LE(17) + 0.4} text="ТР-Р-Р" c="#e8d8c0" />,
	},
	/* 17. Даша: «Вёдра тяжёлые!» */
	{
		t0: L(17) - 0.1,
		cam: (lt) => [RD, 1000, kf(lt, [[0, 1.85], [2.4, 2.0]])],
		draw: (t) => river(t, {stopD: L(14) + 0.1, stopT: L(14) + 0.4, d: {expr: 'tantrum', look: -0.7, tilt: -6}}),
		over: (t) => <Bang x={760} y={560} t={t} at={L(17) + 0.1} until={LE(17) + 0.8} text="!!!" c="#ffc0d8" />,
	},
	/* 18. Вечер. Лёва: «Почему ты просто не покажешь фото?» */
	{
		t0: LE(17) + 1.2,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.1], [4.4, 1.18]])],
		draw: (t) => porch(t, {l: {expr: 'calm', look: -0.7, reachR: [260, 900], holdR: {node: <Apple bite={1} />, grip: 'cup', w: 40}}}),
		over: (t) => <Cap t={t} at={LE(17) + 1.3} until={L(18) + 1.8} text="ВЕЧЕР" y={330} />,
	},
	/* 19. Даша: «Зачем? Ему другая нравится.» — looking at Nina's lit window */
	{
		t0: L(19) - 0.15,
		cam: (lt) => [PD - 40, 1180, kf(lt, [[0, 1.85], [2.6, 2.0]])],
		draw: (t) => porch(t, {d: {expr: 'sad', look: -0.9, tilt: -6}}),
	},
	/* 20. Лёва: «Ты дура.» */
	{
		t0: L(20) - 0.15,
		cam: (lt) => [560, 1250, kf(lt, [[0, 1.2], [1.2, 1.25]])],
		draw: (t) => porch(t, {l: {expr: 'smug', look: -0.8, ...CROSS}, d: {expr: 'sad', look: -0.9}}),
	},
	/* 21. Подушка не летит. Лёва пугается. — he braces, nothing comes */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.2], [3, 1.28]])],
		draw: (t) => {
			const scared = WS(21, 3) - 0.1;
			return porch(t, {
				l: t < scared ? {expr: 'shock', look: -0.6, reachL: [-160, 20], reachR: [160, 20], elbowL: [-500, 300], elbowR: [500, 300]} : {expr: 'shock', look: -0.8},
				d: {expr: 'sad', look: 0.2, reachL: [-120, 1150], reachR: [140, 1160], holdL: {node: <MiniPhoto />, grip: 'palm', w: 60}},
			});
		},
		over: (t) => <g><Bang x={680} y={760} t={t} at={WS(21, 3)} text="?!" c="#ffe08a" /></g>,
	},
	/* 22. Лёва: «Даш, ты заболела?» — his palm on her forehead */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [520, 1150, kf(lt, [[0, 1.6], [1.8, 1.7]])],
		draw: (t) => {
			const lF = FP_('lyova', PL, STEP + 330, t, {sit: 1});
			const fh = eyeAt('dashaS', PD, STEP + 330, t, 1);
			const touch = t > L(22) + 0.2 && t < LE(22) + 0.6;
			return porch(t, {
				l: {expr: 'shock', look: -0.8, reachL: touch ? reachTo(lF, -1, [fh[0] + 40, fh[1] + 90]) : undefined},
				d: {expr: 'sad', look: 0.2, reachL: [-120, 1150], reachR: [140, 1160], holdL: {node: <MiniPhoto />, grip: 'palm', w: 60}},
			});
		},
	},
	/* 22b. the photo in her hands: little her in the yellow raincoat */
	{
		t0: LE(22) + 0.7,
		cam: (lt) => [380, 1290, kf(lt, [[0, 3.0], [2.2, 3.4]])],
		draw: (t) => porch(t, {d: {expr: 'sad', look: 0, reachL: [-120, 1150], reachR: [140, 1160], holdL: {node: <MiniPhoto />, grip: 'palm', w: 60}}}),
	},
	/* 23a. Гремит гром. — porch, the rain starts, Dasha looks up */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.15], [1.2, 1.2]])],
		draw: (t) => {
			const fl = t > THUNDER && t < THUNDER + 0.5 ? 1 - (t - THUNDER) * 2 : 0;
			return porch(t, {flash: fl, rain: ramp(t, THUNDER, THUNDER + 0.8), d: {expr: 'shock', look: -0.6, tilt: -8, reachL: [-120, 1150], holdL: {node: <MiniPhoto />, grip: 'palm', w: 60}}, l: {expr: 'shock', look: -0.4}});
		},
		over: (t) => <g>{RAIN(t, ramp(t, THUNDER, THUNDER + 0.8))}<Thunder t={t} at={THUNDER} /></g>,
	},
	/* 23b. Тим идёт к старому забору. Под дождём. */
	{
		t0: WS(23, 2) - 0.1,
		cam: (lt) => [520, 1250, kf(lt, [[0, 1.0], [3.4, 1.08]])],
		draw: (t) => {
			const a = WS(23, 2), b = WS(23, 5) + 0.2;
			const x = 40 + (FT - 40) * ramp(t, a, b);
			const sit = ramp(t, b + 0.1, b + 0.7);
			return (
				<g>
					<Field t={t} />
					<Log x={FT} y={seatY('timS', LOGY)} />
					<Side id="timS" x={x} y={LOGY} t={t} spk="t" expr="sad" look={0.3} walk={stepPh(t, a, b)} sit={sit} />
				</g>
			);
		},
		over: (t) => RAIN(t),
	},
	/* 24. И Даша выбегает. С зонтом. — she takes the big umbrella by the door and runs */
	{
		t0: L(24) - 0.15,
		cam: (lt) => [620, 1250, kf(lt, [[0, 1.1], [2.6, 1.05]])],
		draw: (t) => {
			const up = L(24) + 0.1, grab = WS(24, 1) + 0.1, go = WS(24, 3) - 0.1;
			const stand = ramp(t, up, up + 0.4);
			const x = PD + (860 - PD) * ramp(t, up + 0.2, grab - 0.05) + 600 * ramp(t, go, go + 1.4);
			const yy = STEP + 330;
			const dF = FP_('dashaS', x, yy, t);
			const UH: V2 = [1080 + 20, 1400 - 70];
			const has = t > grab;
			return (
				<g>
					<Porch t={t} rain={1} umb={!has} door={0} />
					<Side id="lyova" x={PL + 60} y={STEP + 330} t={t} spk="l" expr="shock" look={0.6} sit={1} />
					<Side id="dashaS" x={x} y={yy} t={t} spk="d" expr={has ? 'angry' : 'shock'} look={0.8} sit={1 - stand}
						walk={stepPh(t, up + 0.2, grab - 0.05) ?? stepPh(t, go, go + 1.4, 3)}
						reachR={t > grab - 0.4 && !has ? reachTo(dF, 1, UH) : has ? [420, 1200] : undefined}
						holdR={has ? {node: <BigUmb open={0} />, grip: 'fist', w: 10, rot: 30} : undefined} />
				</g>
			);
		},
		over: (t) => RAIN(t),
	},
	/* 25. Восемь лет назад здесь плакал маленький Тим. — memory */
	{
		t0: L(25) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <Dream t={t} k={-1.2} />,
	},
	/* 26. Над ним раскрывается жёлтый зонт. */
	{
		t0: L(26) - 0.15,
		cam: (lt) => [520, 1300, kf(lt, [[0, 1.05], [3.2, 1.12]])],
		draw: (t) => {
			const arrive = L(26) + 0.5, op0 = WS(26, 2) - 0.1, op1 = op0 + 0.8;
			const x = 1200 - (1200 - FD) * ramp(t, L(26) - 0.15, arrive);
			const open = ramp(t, op0, op1);
			return field(t, {dx: x, open, d: {walk: stepPh(t, L(26) - 0.15, arrive, 2.4), expr: 'angry', look: -0.6}, push: t > op0 - 0.3 && t < op1 + 0.1, t: {expr: 'sad', look: 0.2}});
		},
		over: (t) => RAIN(t),
	},
	/* 27. Даша: «Не реви.» */
	{
		t0: L(27) - 0.15,
		cam: (lt) => [FD, 1010, kf(lt, [[0, 1.9], [1.6, 2.05]])],
		draw: (t) => field(t, {d: {expr: 'angry', look: -0.7, tilt: -8}}),
		over: (t) => RAIN(t),
	},
	/* 28a. Тим застывает. — slowly lifts his head */
	{
		t0: L(28) - 0.15,
		cam: (lt) => [FT + 20, 990, kf(lt, [[0, 1.9], [1.4, 2.2]])],
		draw: (t) => field(t, {t: {expr: 'shock', look: 0.5, tilt: 10 * (1 - ramp(t, L(28), L(28) + 1))}}),
		over: (t) => RAIN(t),
	},
	/* 28b. Те же слова. — the memory: little Dasha gives him the umbrella */
	{
		t0: WS(28, 2) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <Dream t={t} k={ramp(t, WS(28, 2) - 0.6, WS(28, 4) + 0.2)} />,
	},
	/* 28c. Та же звёздочка. — the star clip in her hair */
	{
		t0: WS(28, 5) - 0.1,
		cam: (lt) => [FD - 90, 760, kf(lt, [[0, 3.2], [1.6, 3.6]])],
		draw: (t) => field(t, {d: {expr: 'calm', look: -0.6, tilt: -6}}),
		over: (t) => RAIN(t, 0.6),
	},
	/* 29. Тим: «Это… ты?» */
	{
		t0: L(29) - 0.15,
		cam: (lt) => [FT + 20, 990, kf(lt, [[0, 2.0], [1.4, 2.1]])],
		draw: (t) => field(t, {t: {expr: 'shock', look: 0.6}}),
		over: (t) => RAIN(t),
	},
	/* 30. Она молча отдаёт фото. — hand to hand; he looks at it, smiles */
	{
		t0: L(30) - 0.15,
		cam: (lt) => [520, 1250, kf(lt, [[0, 1.35], [3.4, 1.45]])],
		draw: (t) => field(t, {give: true, d: {expr: 'calm', look: -0.6}, t: {expr: t > LE(30) + 0.6 ? 'happy' : 'shock', look: t > WS(30, 2) + 0.6 && t < LE(30) + 0.6 ? -0.1 : 0.6}}),
		over: (t) => RAIN(t),
	},
	/* 31. Тим: «Ты тогда сказала «не реви» и убежала. Я даже спасибо не сказал.» */
	{
		t0: L(31) - 0.15,
		cam: (lt) => [FT + 30, 990, kf(lt, [[0, 1.8], [4, 1.95]])],
		draw: (t) => field(t, {gave: true, t: {expr: 'happy', look: 0.6, tilt: 6}}),
		over: (t) => RAIN(t),
	},
	/* 32. Даша: «Ну так скажи.» */
	{
		t0: L(32) - 0.15,
		cam: (lt) => [FD, 1010, kf(lt, [[0, 1.9], [1.2, 2.0]])],
		draw: (t) => field(t, {gave: true, d: {expr: 'smug', look: -0.7, tilt: -8}}),
		over: (t) => RAIN(t),
	},
	/* 33–34. «Спасибо.» — «Пожалуйста.» */
	{
		t0: L(33) - 0.15,
		cam: (lt) => [520, 1200, kf(lt, [[0, 1.5], [1.6, 1.58]])],
		draw: (t) => field(t, {gave: true, t: {expr: 'happy', look: 0.6}, d: {expr: t > L(34) - 0.1 ? 'happy' : 'calm', look: -0.6}}),
		over: (t) => RAIN(t),
	},
	/* 35. Они три раза начинают говорить одновременно. */
	{
		t0: L(35) - 0.15,
		cam: (lt) => [520, 1200, kf(lt, [[0, 1.5], [3.4, 1.6]])],
		draw: (t) => {
			const tries = [L(35) + 0.2, L(35) + 1.0, L(35) + 1.8];
			const on = tries.some((a) => t > a && t < a + 0.35);
			const laugh = t > LE(35) + 0.2;
			return field(t, {gave: true, t: {expr: laugh ? 'happy' : 'shock', look: 0.6, mouth: on ? 0.7 : laugh ? 0.5 + 0.3 * Math.sin(t * 16) : 0}, d: {expr: laugh ? 'happy' : 'shock', look: -0.6, mouth: on ? 0.7 : laugh ? 0.5 + 0.3 * Math.sin(t * 16 + 1) : 0}});
		},
		over: (t) => (
			<g>
				{RAIN(t)}
				{[['Я…', 'Ты…'], ['Слушай…', 'Слушай…'], ['А…', 'А…']].map(([a, b], i) => <g key={i}><Speech x={340} y={700} text={a} t={t} a={L(35) + 0.2 + i * 0.8} b={L(35) + 0.65 + i * 0.8} c="#d8ecff" /><Speech x={760} y={640} text={b} t={t} a={L(35) + 0.2 + i * 0.8} b={L(35) + 0.65 + i * 0.8} c="#ffd6e4" /></g>)}
			</g>
		),
	},
	/* 36. Тим встаёт под зонт. Даша, не глядя: «А та… другая. Она кто?» */
	{
		t0: LE(35) + 0.9,
		cam: (lt) => [540, 1120, kf(lt, [[0, 1.45], [4, 1.6]])],
		draw: (t) => {
			const st = ramp(t, LE(35) + 1.0, LE(35) + 1.7);
			return field(t, {gave: true, stand: st, t: {expr: 'calm', look: 0.6}, d: {expr: t > L(36) ? 'sad' : 'calm', look: t > L(36) - 0.2 ? 0.8 : -0.6, tilt: t > L(36) ? 6 : 0}});
		},
		over: (t) => RAIN(t),
	},
	/* 37. Тим: «Потом скажу.» — red to the ears */
	{
		t0: L(37) - 0.15,
		cam: (lt) => [FT + 80, 1000, kf(lt, [[0, 1.95], [1.2, 2.05]])],
		draw: (t) => field(t, {gave: true, stand: 1, t: {expr: 'blush', look: 0.3, tilt: -4}}),
		over: (t) => <g>{RAIN(t, 0.7)}</g>,
	},
	/* 38. Даша: «Ну и не надо.» — turns away, pouting; they stand under one umbrella */
	{
		t0: L(38) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.5], [3.4, 1.35]])],
		draw: (t) => field(t, {gave: true, stand: 1, t: {expr: 'blush', look: 0.5}, d: {expr: 'angry', look: 0.9, tilt: 8}}),
		over: (t) => <g>{RAIN(t)}<Anger x={800} y={640} t={t} at={L(38) + 0.1} s={0.8} /></g>,
	},
	/* 39. Утром их провожают. — bus stop */
	{
		t0: L(39) - 0.15,
		cam: (lt) => [540, 1250, kf(lt, [[0, 1.0], [2, 1.05]])],
		draw: (t) => stop(t, {}),
		over: (t) => <Cap t={t} at={L(39)} until={L(39) + 2} text="УТРО" y={330} />,
	},
	/* 40. Нина: «Теперь он твой. Ты нашёл.» — gives Tim the little umbrella */
	{
		t0: L(40) - 0.15,
		cam: (lt) => [860, 1090, kf(lt, [[0, 1.4], [2.6, 1.48]])],
		draw: (t) => stop(t, {give: LE(40) - 0.3, b: {expr: 'happy', look: -0.8}, t: {expr: 'shock', look: 0.7}}),
	},
	/* 41. Тим: «Вообще-то он твой.» — holds it out to Dasha */
	{
		t0: L(41) - 0.15,
		cam: (lt) => [640, 1080, kf(lt, [[0, 1.45], [1.6, 1.5]])],
		draw: (t) => stop(t, {give: -1, swap: L(41) - 0.1, offer: L(41) + 0.25, t: {expr: 'blush', look: -0.7}, d: {expr: 'shock', look: 0.7}}),
	},
	/* 42. Даша: «Оставь. Вдруг опять реветь будешь.» — pushes it back with her palm */
	{
		t0: L(42) - 0.15,
		cam: (lt) => [640, 1080, kf(lt, [[0, 1.5], [2.6, 1.58]])],
		draw: (t) => stop(t, {give: -1, swap: -1, offer: -1, push: L(42) + 0.1, t: {expr: 'blush', look: -0.7}, d: {expr: 'smug', look: 0.7, tilt: 8}}),
	},
	/* 43. В автобусе Даша засыпает. У него на плече. */
	{
		t0: L(43) - 0.15,
		cam: (lt) => [560, 1150, kf(lt, [[0, 1.2], [5, 1.35]])],
		draw: (t) => bus(t, {k: ramp(t, WS(43, 2), WS(43, 3) + 0.8), t: {expr: t > WS(43, 4) ? 'blush' : 'calm', look: t > WS(43, 4) ? -0.5 : 0, tilt: t > WS(43, 4) ? -4 : 0}}),
		over: (t) => <g></g>,
	},
	/* 44. Лёва сзади снимает: «Это в чат класса.» */
	{
		t0: L(44) - 0.15,
		cam: (lt) => [620, 1050, kf(lt, [[0, 1.4], [1.4, 1.45]])],
		draw: (t) => bus(t, {k: 1, ly: 1, t: {expr: 'blush', look: -0.4}}),
		over: (t) => <g><circle cx={980} cy={360} r={14} fill="#e8384a" opacity={Math.sin(t * 6) > 0 ? 1 : 0.2} /><Tx x={1030} y={372} s={34} c="#fff">REC</Tx></g>,
	},
	/* 45. Тим, не двигаясь, шёпотом: «Только попробуй.» */
	{
		t0: L(45) - 0.15,
		cam: (lt) => [680, 1020, kf(lt, [[0, 1.8], [1.6, 1.9]])],
		draw: (t) => bus(t, {k: 1, ly: 1, t: {expr: 'angry', look: 0.9, tilt: 0}}),
		over: (t) => <Anger x={800} y={600} t={t} at={L(45)} s={0.7} />,
	},
	/* 46. end card */
	{
		t0: L(46) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#2a2440" />
				<Rain t={t} k={0.6} />
				<g transform={`translate(540 1060) rotate(${Math.sin(t * 2) * 4})`}><KidUmb open={1} s={0.9} t={t} /></g>
				<Tx x={540} y={1380} s={120} c={YEL}>ЧАСТЬ 5?</Tx>
				<Tx x={540} y={1480} s={70} c="#ffd6e4">«НЕЛОВКО»</Tx>
			</g>
		),
	},
];

/* ---------- scene builders ---------- */
type Who = Partial<FP> & {y?: number};
function lunch(t: number, o: {g?: Who; b?: Who; l?: Who; d?: Who; t?: Who; pieX?: number; touch?: boolean}) {
	return (
		<g>
			<Yards t={t} gateG={1} gateN={0.6} />
			<Side id="galya" x={GA} y={G - 40} t={t} spk="g" expr="happy" look={0.4} {...o.g} />
			{galyaKerchief(GA, G - 40, t)}
			<Side id="lyova" x={LY} y={G - 150} t={t} spk="l" expr="calm" look={0.4} {...o.l} />
			<Side id="dashaS" x={DA} t={t} spk="d" expr="calm" look={0.6} {...o.d} y={o.d?.y ?? G} />
			<Side id="timS" x={TI} y={G} t={t} spk="t" expr="calm" look={-0.5} {...o.t} />
			<Side id="nina" x={NI} y={G - 40} t={t} spk="b" expr="happy" look={-0.5} {...o.b} />
			<LunchTable t={t} pieX={o.pieX} />
		</g>
	);
}
function river(t: number, o: {d?: Who; t?: Who; stopD?: number; stopT?: number}) {
	const sD = o.stopD ?? 1e9, sT = o.stopT ?? 1e9;
	const stopped = Math.min(sD, sT);
	const scroll = (t < stopped ? t : stopped) * 160;
	const tr = (t - (L(15) - 0.3)) / 3.6;
	return (
		<g>
			<RiverPath t={t} scroll={scroll} tractor={1 - tr * 2} />
			<Side id="timS" x={RT} y={G} t={t} spk="t" expr="calm" look={0.4} walk={t < sT ? t * 1.8 : undefined} holdL={bucketHold} {...o.t} />
			<Side id="dashaS" x={RD} y={G + 10} t={t} spk="d" expr="calm" look={-0.4} walk={t < sD ? t * 1.8 + 0.5 : undefined} holdR={bucketHold} {...o.d} />
		</g>
	);
}
function porch(t: number, o: {d?: Who; l?: Who; rain?: number; flash?: number}) {
	const y = STEP + 330;
	return (
		<g>
			<Porch t={t} rain={o.rain ?? 0} flash={o.flash ?? 0} />
			<g transform={`translate(${(PD + PL) / 2 + 10} ${STEP - 10})`}><R x={-70} y={-60} w={140} h={70} f="#f6c6d8" r={30} sw={5} /><path d="M -40 -40 q 40 -12 80 0" stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} /></g>
			<Side id="dashaS" x={PD} y={y} t={t} spk="d" expr="sad" look={-0.6} sit={1} {...o.d} />
			<Side id="lyova" x={PL + 60} y={y} t={t} spk="l" expr="calm" look={-0.6} sit={1} {...o.l} />
		</g>
	);
}
/* the field under the rain. dx: Dasha x; open: umbrella; give: photo handover in line 30; stand: Tim gets up and steps under the umbrella */
function field(t: number, o: {d?: Who; t?: Who; dx?: number; open?: number; push?: boolean; give?: boolean; gave?: boolean; stand?: number}) {
	const st = o.stand ?? 0;
	const tx = FT + 90 * st, dx = o.dx ?? FD;
	const tF = FP_('timS', tx, LOGY, t, {sit: 1 - st});
	const dF = FP_('dashaS', dx, G, t);
	/* the umbrella in her left hand, over his head; with both standing: between them */
	const UP: V2 = st > 0 ? lerp2([FD - 140, 900], [FD - 110, 880], st) : [FD - 140, 900];
	const uRot = -14 + 9 * st;
	const tilt = o.open !== undefined && o.open < 1 ? -10 : uRot;
	const hold = dx < FD + 60 ? reachTo(dF, -1, UP) : [-300, 900] as V2;
	/* photo handover */
	const a = WS(30, 0) + 0.1, hOff = WS(30, 2) + 0.2;
	const PH: V2 = [dx - 125, 1330];
	const dHas = o.give ? t < hOff : false, tHas = o.gave || (o.give && t >= hOff);
	const dReachR = o.give && t > a && t < hOff + 0.3 ? reachTo(dF, 1, t < a + 0.4 ? [dx + 120, 1500] : PH) : undefined;
	const tHold: V2 = tHas ? (o.give && t < hOff + 0.6 ? PH : [tx + 60, 1230 - 120 * st]) : PH;
	const tReachR = o.give ? (t > hOff - 0.5 ? reachTo(tF, 1, tHold) : undefined) : tHas ? reachTo(tF, 1, tHold) : undefined;
	/* while opening, her other hand pushes the runner up the shaft */
	const runner = palmScreen(dF, -1, hold);
	const dReachRPush = o.push ? reachTo(dF, 1, [runner[0] + 30, runner[1] - 140 - 120 * (o.open ?? 1)]) : undefined;
	return (
		<g>
			<Field t={t} />
			<Log x={FT + 30} y={seatY('timS', LOGY)} />
			<Side id="timS" x={tx} y={LOGY} t={t} spk="t" expr="sad" look={0.4} sit={1 - st} {...o.t}
				reachR={tReachR ?? o.t?.reachR} holdR={tHas ? {node: <MiniPhoto />, grip: 'pinch', w: 50} : undefined} />
			<Side id="dashaS" x={dx} y={G} t={t} spk="d" expr="calm" look={-0.6} {...o.d}
				reachL={hold} holdL={{node: <BigUmb open={o.open ?? 1} t={t} />, grip: 'fist', w: 10, rot: tilt}}
				reachR={dReachRPush ?? dReachR ?? o.d?.reachR} holdR={dHas && t > a + 0.3 ? {node: <MiniPhoto />, grip: 'pinch', w: 50} : undefined} />
		</g>
	);
}
/* bus stop in the morning. give: Nina hands the little umbrella to Tim at that time; swap: it goes to his left hand; offer: held out to Dasha; push: her palm pushes it back */
function stop(t: number, o: {b?: Who; t?: Who; d?: Who; give?: number; swap?: number; offer?: number; push?: number}) {
	const tF = FP_('timS', BT, G, t), nF = FP_('nina', BN, G - 40, t), dF = FP_('dashaS', BD, G + 10, t);
	const P1: V2 = [(BT + BN) / 2 - 10, 1320];
	const give = o.give, swap = o.swap, offer = o.offer, push = o.push;
	let nina: Partial<FP> = {}, tim: Partial<FP> = {}, dasha: Partial<FP> = {};
	const umb = {node: <KidUmb open={0} s={0.45} />, grip: 'fist' as Grip, w: 10, rot: 0};
	if (give !== undefined && give > 0) {
		const nHas = t < give;
		nina = {reachL: t > L(40) + 0.2 ? reachTo(nF, -1, P1) : undefined, holdL: nHas ? umb : undefined};
		if (t > give - 0.5) tim = {reachR: reachTo(tF, 1, t < give + 0.4 ? P1 : [BT + 70, 1360]), holdR: !nHas ? umb : undefined};
	} else if (give === -1) {
		const PO: V2 = [BD + 150, 1320], PB: V2 = [BT - 100, 1330];
		if (swap !== undefined && swap > 0) {
			const sw = t > swap + 0.3;
			const mid: V2 = [BT, 1330];
			tim = {reachR: t < swap + 0.4 ? reachTo(tF, 1, mid) : undefined, holdR: !sw ? umb : undefined,
				reachL: t > swap - 0.1 ? reachTo(tF, -1, t < offer! + 0.1 ? mid : lerp2(mid, PO, ramp(t, offer!, offer! + 0.35))) : undefined, holdL: sw ? umb : undefined};
		} else if (push !== undefined) {
			const k = ramp(t, push + 0.25, push + 0.7);
			const P = lerp2(PO, PB, k);
			tim = {reachL: reachTo(tF, -1, P), holdL: umb};
			if (t > push - 0.2 && t < push + 1.0) dasha = {reachR: reachTo(dF, 1, [P[0] + 26, P[1] - 120])};
		}
	}
	return (
		<g>
			<Road t={t} bus={0} />
			<g transform={`translate(${BD + 150} 1745)`}><Suitcase wheel={0} /></g>
			<g transform={`translate(${BT + 30} 1660)`}><Backpack /></g>
			<Side id="galya" x={BG} y={G - 40} t={t} spk="g" expr="happy" look={0.6} reachR={[260, 1100]} holdR={{node: <PieTray />, grip: 'palm', w: 30}} />
			{galyaKerchief(BG, G - 40, t)}
			<Side id="lyova" x={BL} y={G + 20} t={t} spk="l" expr="happy" look={0.5} reachR={[150, 760]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 24}} />
			<Side id="dashaS" x={BD} y={G + 10} t={t} spk="d" expr="calm" look={0.6} {...dasha} {...o.d} />
			<Side id="timS" x={BT} y={G} t={t} spk="t" expr="calm" look={0.4} {...tim} {...o.t} />
			<Side id="nina" x={BN} y={G - 40} t={t} spk="b" expr="happy" look={-0.7} {...nina} {...o.b} />
		</g>
	);
}
/* bus: Dasha by the window (left), Tim (right). k = how far her head has come down on his shoulder; ly = Lyova behind */
function bus(t: number, o: {k: number; t?: Who; ly?: number}) {
	const k = o.k;
	const yD = 1720, yT = 1720;
	return (
		<g>
			<BusIn t={t} behind={o.ly ? <Side id="lyova" x={900} y={1400} s={0.2} t={t} spk="l" expr="happy" look={-0.7} reachR={[-160, 500]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 24}} shadow={false} /> : null} />
			<Side id="timS" x={730} y={yT} t={t} spk="t" expr="calm" look={0} sit={1} shadow={false} {...o.t} />
			<Side id="dashaS" x={400} y={yD} t={t} spk="d" expr={k > 0.4 ? 'sleep' : 'calm'} look={k > 0.4 ? 0.3 : 0.2} sit={1} lean={8 * k} tilt={22 * k} shadow={false} reachL={[-200, 1300]} reachR={[200, 1300]} />
			<BusFront />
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
const HOT: Record<string, string> = {тим: '#a8d4ff', правду: '#ffd27a', гром: '#a8d4ff', дождём: '#a8d4ff', зонтом: '#ffd84a', жёлтый: '#ffd84a', зонт: '#ffd84a', слова: '#ff8aa8', звёздочка: '#ffd84a', фото: '#ffd27a', плече: '#ff8aa8', другая: '#ff8aa8', пирожок: '#ffd27a'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0 || t >= L(46) - 0.1) return null;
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

export const Zont4: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont4.wav')} />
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
