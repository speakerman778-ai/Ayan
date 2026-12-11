import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import {Classroom, LivingRoom, Sofa, SofaFront} from './Zont2Sets';
import data from './peres1_words.json';
import {Bed, Blanket, VRoom} from './SosedSets';
import {Bubble, ChatTop, Cocoa, Corridor, GY, HEART, Note, OL, Phone, PhoneFrame, R, STAR, Tx} from './ZontSets';

/* «Пересдача на двоих», серия 1. Рассказчик Kup, у героев свои голоса (Вика v, Кирилл k, Мишка m, профессор p). */
export const PERES1_SECONDS = data.total;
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
const SPLASH = L(0) + 0.85;
const IMPACTS: [number, number][] = [[SPLASH, 0.6], [L(1) + 0.3, 0.2], [L(22) + 0.05, 0.25], [L(24) + 0.05, 0.3], [L(47) + 0.3, 0.3]];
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

/* ================= «Пересдача на двоих» 1 ================= */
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

/* ---------- props ---------- */
/* closed laptop held up like a folder: lid toward us, glowing logo, LED strip. w = width (prop px) */
const LaptopLid: React.FC<{w: number; on?: number; wet?: number; t?: number; dead?: number}> = ({w, on = 1, wet = 0, t = 0, dead = 0}) => {
	const h = w * 0.66;
	return (
		<g>
			<R x={-w / 2} y={-h / 2} w={w} h={h} f="#c8ccd6" r={14} sw={4} />
			<rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={10} rx={5} fill="#e6e9f0" />
			<circle cx={0} cy={-4} r={h * 0.14} fill={on > 0.5 ? '#bfe6ff' : '#9aa0ae'} stroke={OL} strokeWidth={3} />
			{on > 0.5 && <circle cx={0} cy={-4} r={h * 0.22} fill="#bfe6ff" opacity={0.3 + 0.1 * Math.sin(t * 6)} />}
			<rect x={-w * 0.3} y={h / 2 - 12} width={w * 0.6} height={5} rx={2} fill={on > 0.5 ? '#7fe0a0' : '#6a6e7a'} />
			{/* stickers */}
			<path d={HEART} transform={`translate(${w * 0.3} ${-h * 0.22}) scale(0.9)`} fill="#f08aa8" stroke={OL} strokeWidth={2} />
			<path d={STAR} transform={`translate(${-w * 0.32} ${h * 0.18}) scale(0.5)`} fill="#f4c94c" stroke={OL} strokeWidth={2} />
			{wet > 0 && <g opacity={wet}>
				<path d={`M ${-w * 0.42} ${-h * 0.5} q ${w * 0.2} ${h * 0.18} ${w * 0.5} ${h * 0.05} q ${w * 0.2} ${-h * 0.02} ${w * 0.32} ${h * 0.1} l -4 ${h * 0.25} q -10 ${h * 0.08} -16 0 l -6 ${-h * 0.14} q ${-w * 0.2} ${h * 0.04} ${-w * 0.36} ${h * 0.08} l -4 ${h * 0.2} q -10 8 -16 0 Z`} fill="#7a4a2a" opacity={0.85} />
			</g>}
			{dead > 0 && [0, 1, 2].map((i) => {
				const ph = (t * 0.8 + i * 0.33) % 1;
				return <path key={i} d={`M ${-20 + i * 20} ${-h / 2 - ph * 120} q -14 -20 0 -40 q 14 -20 0 -40`} stroke="#a8a4b0" strokeWidth={8} fill="none" opacity={0.6 * dead * Math.sin(Math.PI * ph)} strokeLinecap="round" />;
			})}
		</g>
	);
};
/* sparks over a point */
const Sparks: React.FC<{x: number; y: number; t: number; a: number; b: number; s?: number}> = ({x, y, t, a, b, s = 1}) => {
	if (t < a || t > b) return null;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{Array.from({length: 7}).map((_, i) => {
				const ph = ((t - a) * 3 + i * 0.37) % 1;
				const ang = i * 0.9 + Math.floor((t - a) * 3 + i * 0.37) * 1.7;
				const r = 20 + ph * 90;
				return <path key={i} d={`M ${Math.cos(ang) * r} ${Math.sin(ang) * r - 20} l ${Math.cos(ang) * 22} ${Math.sin(ang) * 22}`} stroke="#ffd84a" strokeWidth={8} strokeLinecap="round" opacity={1 - ph} />;
			})}
			<path d="M -16 -40 L 4 -14 L -6 -14 L 14 16 L -4 -6 L 6 -6 Z" fill="#fff2a8" stroke={OL} strokeWidth={3} opacity={Math.sin((t - a) * 20) > 0 ? 1 : 0.2} />
		</g>
	);
};
/* paper coffee cup (held: grip cup). spill 0..1 = tilted, empty */
const CUP = (t: number, steam = 1) => <g transform="scale(0.5) translate(0 64)"><Cocoa t={t} steam={steam} /></g>;
/* the flying cup + coffee */
const FlyCup: React.FC<{p: V2; rot: number; t: number}> = ({p, rot, t}) => (
	<g transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`}>
		<g transform="scale(0.5)"><Cocoa t={t} steam={0} /></g>
		<path d="M -14 -60 q 20 -40 60 -50 q -10 30 -40 60 Z" fill="#7a4a2a" stroke={OL} strokeWidth={3} />
	</g>
);
const Splash: React.FC<{x: number; y: number; t: number; a: number}> = ({x, y, t, a}) => {
	const d = t - a;
	if (d < 0 || d > 0.7) return null;
	return (
		<g transform={`translate(${x} ${y})`}>
			{Array.from({length: 12}).map((_, i) => {
				const ang = -Math.PI * 0.9 + i * 0.32, sp = 260 + (i % 3) * 70;
				const px = Math.cos(ang) * sp * d, py = Math.sin(ang) * sp * d + 500 * d * d;
				return <circle key={i} cx={px} cy={py} r={(14 - (i % 3) * 3) * (1 - d)} fill="#7a4a2a" stroke={OL} strokeWidth={2} />;
			})}
			<ellipse cx={0} cy={0} rx={70 * Math.min(1, d * 8)} ry={40 * Math.min(1, d * 8)} fill="#8a5a36" opacity={1 - d * 1.4} />
		</g>
	);
};
/* coffee stain on her blouse (drawn over the figure). k grows */
const Stain2: React.FC<{c: V2; k: number}> = ({c, k}) => k <= 0 ? null : (
	<g transform={`translate(${c[0]} ${c[1]}) scale(${0.35 + 0.3 * k})`} opacity={0.9}>
		<path d="M -48 -30 q 20 -24 52 -12 q 34 -8 40 18 q 10 26 -8 40 l -4 50 q -6 12 -12 0 l -4 -36 q -14 8 -26 2 l -4 30 q -6 10 -12 0 l -2 -30 q -24 -8 -20 -62 Z" fill="#8a5a36" />
		<path d="M -30 -18 q 16 -8 30 -2" stroke="#a87048" strokeWidth={6} fill="none" strokeLinecap="round" />
	</g>
);
/* flash drive (prop px) */
const Flash: React.FC = () => (
	<g>
		<R x={-14} y={-46} w={28} h={22} f="#d8dce4" r={3} sw={3} />
		<rect x={-8} y={-40} width={5} height={6} fill={OL} /><rect x={3} y={-40} width={5} height={6} fill={OL} />
		<R x={-18} y={-26} w={36} h={60} f="#5a86c8" r={8} sw={3} />
		<path d={HEART} transform="translate(0 6) scale(0.55)" fill="#fff" />
	</g>
);
const Pen: React.FC = () => (
	<g transform="rotate(-20)">
		<R x={-5} y={-60} w={10} h={110} f="#5a86c8" r={4} sw={3} />
		<path d="M -5 50 L 0 64 L 5 50 Z" fill="#3a2e2a" />
		<rect x={-7} y={-70} width={14} height={14} rx={3} fill="#3a4a7a" stroke={OL} strokeWidth={3} />
	</g>
);
/* tea mug (prop px), origin at the bottom */
const Mug: React.FC<{t: number; steam?: number}> = ({t, steam = 1}) => (
	<g>
		{steam > 0 && [0, 1].map((i) => {
			const ph = (t * 0.7 + i * 0.5) % 1;
			return <path key={i} d={`M ${-8 + i * 16} ${-64 - ph * 26} q -8 -12 0 -24 q 8 -12 0 -24`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.7 * Math.sin(Math.PI * ph)} strokeLinecap="round" />;
		})}
		<path d="M 26 -46 q 26 0 24 18 q -2 16 -24 14" stroke={OL} strokeWidth={11} fill="none" />
		<path d="M 26 -46 q 26 0 24 18 q -2 16 -24 14" stroke="#f6c6d8" strokeWidth={5} fill="none" />
		<path d="M -30 -58 L 30 -58 L 26 0 L -26 0 Z" fill="#f6c6d8" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		<path d={HEART} transform="translate(0 -30) scale(0.8)" fill="#fffaf2" />
		<ellipse cx={0} cy={-58} rx={30} ry={6} fill="#c88a4a" stroke={OL} strokeWidth={3} />
	</g>
);
/* folded hoodie bunch (prop px) */
const HoodieBunch: React.FC = () => (
	<g>
		<path d="M -60 -30 q 20 -30 60 -20 q 40 -14 62 16 q 14 40 -10 70 q -40 24 -80 10 q -44 -10 -40 -40 Z" fill="#7a8496" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		<path d="M -30 -10 q 30 14 70 0 M -40 20 q 40 14 80 -6" stroke="#646e80" strokeWidth={5} fill="none" strokeLinecap="round" />
		<path d="M 40 40 q 10 30 -6 60" stroke="#7a8496" strokeWidth={26} fill="none" strokeLinecap="round" />
		<path d="M 40 40 q 10 30 -6 60" stroke={OL} strokeWidth={4} fill="none" opacity={0.5} />
	</g>
);
/* phone held in the hand (prop px) */
const PHONE = (t: number, c = '#f08aa8') => <g transform="scale(1.1)"><Phone c={c} t={t} scr="chat" /></g>;
/* the open laptop on a table, base at (x, y) (screen px), screen node 300×190 */
const LaptopOpen: React.FC<{x: number; y: number; s?: number; screen?: React.ReactNode; back?: boolean}> = ({x, y, s = 1, screen, back}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{back ? (
			<g>
				<path d="M -170 -230 L 170 -230 L 160 -10 L -160 -10 Z" fill="#c8ccd6" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				<circle cx={0} cy={-120} r={22} fill="#e6e9f0" stroke={OL} strokeWidth={3} />
			</g>
		) : (
			<g>
				<path d="M -170 -230 L 170 -230 L 160 -14 L -160 -14 Z" fill="#3a3e4a" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
				<svg x={-150} y={-214} width={300} height={190} viewBox="0 0 300 190">{screen ?? <rect width={300} height={190} fill="#1a1c24" />}</svg>
			</g>
		)}
		<path d="M -200 -14 L 200 -14 L 220 10 L -220 10 Z" fill="#d8dce4" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
	</g>
);
const DocScreen: React.FC<{t: number; empty?: boolean}> = ({t, empty}) => (
	<g>
		<rect width={300} height={190} fill="#f6f8fc" />
		<rect width={300} height={24} fill="#5a86c8" />
		<text x={10} y={17} fontFamily={COND} fontWeight={700} fontSize={14} fill="#fff">Курсовой проект.docx</text>
		{empty ? <rect x={30} y={44} width={3} height={18} fill={Math.sin(t * 8) > 0 ? '#2a2430' : 'none'} /> : Array.from({length: 6}).map((_, i) => <rect key={i} x={30} y={44 + i * 22} width={200 - (i % 3) * 40} height={8} rx={4} fill="#c8d0e0" />)}
	</g>
);
/* table seen from the front: top at y, panel down to the floor */
const Table: React.FC<{x: number; w: number; y: number; items?: React.ReactNode}> = ({x, w, y, items}) => (
	<g>
		<ellipse cx={x} cy={G - 2} rx={w * 0.55} ry={18} fill="#1a1030" opacity={0.25} />
		{[-1, 1].map((d) => <rect key={d} x={x + d * (w / 2 - 50) - 16} y={y + 30} width={32} height={G - y - 36} fill={woodSh} stroke={OL} strokeWidth={6} />)}
		{items}
		<R x={x - w / 2 - 14} y={y - 8} w={w + 28} h={40} f={wood} r={10} sw={7} />
		<R x={x - w / 2} y={y + 30} w={w} h={90} f={woodSh} r={4} sw={6} />
		<path d={`M ${x - w / 2 + 20} ${y + 8} L ${x + w / 2 - 20} ${y + 8}`} stroke="#e0bc98" strokeWidth={6} strokeLinecap="round" />
	</g>
);
/* chair back (behind a seated figure) */
const ChairBack: React.FC<{x: number; c?: string}> = ({x, c = '#9a7ad8'}) => (
	<g>
		<R x={x - 120} y={SEATG - 380} w={240} h={300} f={c} r={30} sw={7} />
		<R x={x - 90} y={SEATG - 350} w={180} h={60} f="#fffaf2" r={20} sw={0} op={0.25} />
	</g>
);
/* space helmet over Mishka's head (eye point e, scale s of the figure) */
const Helmet: React.FC<{e: V2; s: number; t: number}> = ({e, s, t}) => {
	const r = 640 * s, cy = e[1] - 130 * s;
	return (
		<g>
			<circle cx={e[0]} cy={cy} r={r} fill="#cfe8ff" opacity={0.28} />
			<circle cx={e[0]} cy={cy} r={r} fill="none" stroke={OL} strokeWidth={6} />
			<circle cx={e[0]} cy={cy} r={r - 8} fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />
			<path d={`M ${e[0] - r * 0.6} ${cy - r * 0.5} A ${r * 0.8} ${r * 0.8} 0 0 1 ${e[0] - r * 0.1} ${cy - r * 0.78}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85} />
			<R x={e[0] - r * 0.72} y={cy + r * 0.78} w={r * 1.44} h={r * 0.3} f="#e8e8f0" r={r * 0.12} sw={5} />
			<circle cx={e[0] + r * 0.45} cy={cy + r * 0.93} r={r * 0.07} fill={Math.sin(t * 5) > 0 ? '#ff5a5a' : '#7a2a2a'} stroke={OL} strokeWidth={3} />
			<line x1={e[0] + r * 0.55} y1={cy - r * 0.8} x2={e[0] + r * 0.7} y2={cy - r * 1.15} stroke={OL} strokeWidth={5} />
			<circle cx={e[0] + r * 0.7} cy={cy - r * 1.15} r={r * 0.07} fill="#f4c94c" stroke={OL} strokeWidth={3} />
		</g>
	);
};
/* long sleeves of his hoodie on her, hanging past the hands to the knees */
const LongSleeves: React.FC<{F: FigPos; rL: V2; rR: V2}> = ({F, rL, rR}) => (
	<g>
		{([[-1, rL], [1, rR]] as [number, V2][]).map(([sd, r]) => {
			const p = palmScreen(F, sd, r);
			return (
				<g key={sd}>
					<path d={`M ${p[0] - 26} ${p[1] - 40} Q ${p[0] - 30 + sd * 6} ${p[1] + 70} ${p[0] - 18} ${p[1] + 150} L ${p[0] + 22} ${p[1] + 152} Q ${p[0] + 34 + sd * 6} ${p[1] + 70} ${p[0] + 26} ${p[1] - 40} Z`} fill="#7a8496" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
					<path d={`M ${p[0] - 20} ${p[1] + 132} L ${p[0] + 20} ${p[1] + 134}`} stroke="#646e80" strokeWidth={8} />
					<path d={`M ${p[0] - 6} ${p[1] - 10} q 8 50 0 110`} stroke="#646e80" strokeWidth={4} fill="none" />
				</g>
			);
		})}
	</g>
);
/* university corridor + the door of room 305 (door 0 closed .. 1 open, opens into the room) */
const DX = 560, DW = 340, DY = 620;
const doorEdge = (open: number) => DX + DW * Math.cos(open * Math.PI * 0.42);
const UniCorridor: React.FC<{door?: number; inside?: React.ReactNode}> = ({door = 0, inside}) => {
	const e = doorEdge(door);
	return (
		<g>
			<Corridor sign="305" />
			{/* the doorway: dark room behind, the leaf swings in (hinge on the left) */}
			<rect x={DX} y={DY} width={DW} height={GY - DY} fill="#5a5048" />
			<rect x={DX} y={DY} width={DW} height={GY - DY} fill="#e8d6b4" opacity={0.35} />
			{[0, 1, 2].map((i) => <rect key={i} x={DX + 30 + i * 100} y={DY + 120} width={70} height={46} fill="#6a8a7a" opacity={0.6} />)}
			{inside}
			<path d={`M ${DX} ${DY} L ${e} ${DY + 30 * door} L ${e} ${GY - 30 * door} L ${DX} ${GY} Z`} fill="#c99c78" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d={`M ${DX + (e - DX) * 0.15} ${DY + 70} L ${DX + (e - DX) * 0.85} ${DY + 70 + 30 * door * 0.6} L ${DX + (e - DX) * 0.85} ${DY + 330} L ${DX + (e - DX) * 0.15} ${DY + 330} Z`} fill="#d8ecf8" stroke={OL} strokeWidth={4} />
			{e - DX > 60 && <R x={e - 50} y={1180} w={40} h={18} f="#e0c878" r={8} sw={4} />}
			{/* floor shine and a bench */}
			<R x={-380} y={1330} w={300} h={40} f={wood} r={8} sw={6} />
			{[-360, -120].map((x) => <rect key={x} x={x} y={1370} width={20} height={GY - 1370} fill={woodSh} stroke={OL} strokeWidth={5} />)}
			<rect x={-400} y={GY} width={1880} height={500} fill="#d8c4a8" />
			{Array.from({length: 12}).map((_, i) => <line key={i} x1={-400 + i * 200} y1={GY} x2={-400 + i * 200 + (i * 200 - 940) * 0.35} y2={2200} stroke="#c4ae92" strokeWidth={4} />)}
			<path d="M 100 1640 L 700 1640 L 820 1900 L -20 1900 Z" fill="#fff8e8" opacity={0.15} />
		</g>
	);
};
/* landing in front of Vika's flat: door 25, bell, mat */
const LandingV: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#e6ecf2" />
		<rect x={-400} y={1000} width={1880} height={GY - 1000} fill="#8cb8b0" />
		<rect x={-400} y={990} width={1880} height={20} fill="#6e9c94" stroke={OL} strokeWidth={4} />
		<ellipse cx={540} cy={210} rx={80} ry={30} fill="#fff4d2" stroke={OL} strokeWidth={5} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 1.3))} />
		<path d="M 400 236 L 680 236 L 920 900 L 160 900 Z" fill="#fff4d2" opacity={0.14} />
		<R x={360} y={480} w={420} h={GY - 480} f="#7a5a48" r={8} sw={8} />
		<R x={390} y={510} w={360} h={GY - 520} f="#a86c4c" r={6} sw={6} />
		<R x={420} y={560} w={300} h={420} f="#9a5e40" r={6} sw={4} />
		<R x={420} y={1040} w={300} h={500} f="#9a5e40" r={6} sw={4} />
		<circle cx={570} cy={700} r={16} fill="#3a2e3a" stroke={OL} strokeWidth={4} />
		<R x={520} y={600} w={100} h={60} f="#e8c860" r={8} sw={4} />
		<Tx x={570} y={644} s={40}>25</Tx>
		<g transform="translate(700 1140)"><circle r={18} fill="#e8c860" stroke={OL} strokeWidth={5} /><rect x={-40} y={-8} width={40} height={16} rx={8} fill="#e8c860" stroke={OL} strokeWidth={4} /></g>
		{/* bell */}
		<R x={830} y={1080} w={54} h={74} f="#f4f0ea" r={10} sw={5} />
		<circle cx={857} cy={1117} r={14} fill="#f08aa8" stroke={OL} strokeWidth={4} />
		{/* mat, flower pot, shoes */}
		<path d="M 380 1700 L 760 1700 L 800 1790 L 340 1790 Z" fill="#c88a6a" stroke={OL} strokeWidth={6} />
		<Tx x={570} y={1765} s={40} c="#fffaf2">ПРИВЕТ</Tx>
		<g transform="translate(120 1600)"><path d="M -50 0 L 50 0 L 40 110 L -40 110 Z" fill="#e8a888" stroke={OL} strokeWidth={5} /><path d="M 0 0 q -60 -90 -20 -170 M 0 0 q 50 -100 30 -180 M 0 0 q 0 -80 0 -200" stroke="#5a9a6a" strokeWidth={16} fill="none" strokeLinecap="round" /></g>
		<rect x={-400} y={GY} width={1880} height={500} fill="#b8a898" />
		{Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 150} y1={GY} x2={-400 + i * 150} y2={2200} stroke="#a89888" strokeWidth={4} />)}
	</g>
);
/* hall of Vika's flat seen from inside: door (hinge left) opens toward us; outside — the landing */
const HDX = 560, HDW = 360, HDY = 560;
const hallEdge = (open: number) => HDX + HDW * Math.cos(open * Math.PI * 0.4);
const HallV: React.FC<{open: number; outside?: React.ReactNode}> = ({open, outside}) => {
	const e = hallEdge(open);
	return (
		<g>
			<rect x={-400} y={0} width={1880} height={GY} fill="#f2e4cc" />
			{Array.from({length: 24}).map((_, i) => <path key={i} d={HEART} transform={`translate(${-300 + (i % 8) * 220} ${220 + Math.floor(i / 8) * 380}) scale(0.9)`} fill="#ead4b0" />)}
			<rect x={-400} y={GY - 40} width={1880} height={40} fill={wood} />
			<R x={HDX - 24} y={HDY - 24} w={HDW + 48} h={GY - HDY + 24} f="#8a7060" r={6} sw={8} />
			<rect x={HDX} y={HDY} width={HDW} height={GY - HDY} fill="#8cb8b0" />
			<rect x={HDX} y={HDY} width={HDW} height={300} fill="#e6ecf2" />
			<clipPath id="hallDoor"><rect x={HDX} y={HDY} width={HDW} height={GY - HDY + 200} /></clipPath>
			<g clipPath="url(#hallDoor)">{outside}</g>
			<path d={`M ${HDX} ${HDY} L ${e} ${HDY - 40 * open} L ${e} ${GY + 40 * open} L ${HDX} ${GY} Z`} fill="#a86c4c" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
			{e - HDX > 80 && <g><R x={HDX + (e - HDX) * 0.12} y={HDY + 80} w={(e - HDX) * 0.76} h={380} f="#9a5e40" r={6} sw={4} /><R x={HDX + (e - HDX) * 0.12} y={HDY + 520} w={(e - HDX) * 0.76} h={480} f="#9a5e40" r={6} sw={4} />
				<g transform={`translate(${e - 34} 1300)`}><circle r={16} fill="#e8c860" stroke={OL} strokeWidth={5} /><rect x={-36} y={-7} width={36} height={14} rx={7} fill="#e8c860" stroke={OL} strokeWidth={4} /></g></g>}
			{/* coat rack, mirror, shoes, a rocket drawing */}
			<R x={-80} y={420} w={420} h={26} f={wood} r={8} sw={6} />
			{[-20, 110, 250].map((x, i) => <g key={x}><circle cx={x} cy={460} r={12} fill={OL} /><path d={`M ${x - 60} 480 Q ${x} 450 ${x + 60} 480 L ${x + 80} 920 L ${x - 80} 920 Z`} fill={['#c9b6ea', '#e8b0a0', '#7a8496'][i]} stroke={OL} strokeWidth={6} /></g>)}
			<ellipse cx={1150} cy={760} rx={110} ry={170} fill="#dcebf6" stroke={wood} strokeWidth={22} />
			<ellipse cx={1150} cy={760} rx={121} ry={181} fill="none" stroke={OL} strokeWidth={6} />
			<g transform="translate(1110 1060) rotate(4)"><R x={-90} y={-70} w={180} h={140} f="#fffaf2" sw={5} /><path d="M 0 -50 l 24 50 l -48 0 Z M -20 0 l -14 30 M 20 0 l 14 30" stroke="#e85a4a" strokeWidth={8} fill="#f4c94c" strokeLinejoin="round" /></g>
			<R x={1000} y={1480} w={320} h={110} f={wood} r={6} sw={6} />
			{[1030, 1110, 1200, 1260].map((x, i) => <ellipse key={x} cx={x + 20} cy={1476} rx={36} ry={16} fill={['#f6c6d8', '#3a2e2a', '#5a7ab0', '#e85a4a'][i]} stroke={OL} strokeWidth={4} />)}
			<rect x={-400} y={GY} width={1880} height={500} fill="#c9a888" />
			{Array.from({length: 14}).map((_, i) => <line key={i} x1={-400 + i * 150} y1={GY} x2={-400 + i * 150 + (i * 150 - 540) * 0.3} y2={2200} stroke="#b08e6c" strokeWidth={4} />)}
		</g>
	);
};
/* Vika's living room: a desk table in the middle, the sofa at the back right; night tint */
const TX = 540, TW = 820, TY = G - 540;
const Living: React.FC<{night?: number; t: number; table?: React.ReactNode}> = ({night = 0, t}) => (
	<g>
		<LivingRoom evening={night > 0} />
		{/* wall clock */}
		<g transform="translate(700 420)">
			<circle r={70} fill="#fffaf2" stroke={OL} strokeWidth={8} />
			<line x1={0} y1={0} x2={night > 0 ? -28 : 0} y2={night > 0 ? -16 : -40} stroke={OL} strokeWidth={9} strokeLinecap="round" />
			<line x1={0} y1={0} x2={44 * Math.sin(t * 0.3)} y2={-44 * Math.cos(t * 0.3)} stroke="#d6455a" strokeWidth={4} strokeLinecap="round" />
		</g>
		{/* rug */}
		<ellipse cx={540} cy={1840} rx={700} ry={100} fill="#f2c4b4" stroke={OL} strokeWidth={6} />
		{night > 0 && <rect x={-400} y={0} width={1880} height={2400} fill="#1a2040" opacity={0.3 * night} />}
		{night > 0 && <circle cx={1180} cy={720} r={360} fill="#ffd8a0" opacity={0.18 * night} />}
	</g>
);
/* notebook page with her profile drawn in the margins */
const ProfilePage: React.FC<{t: number}> = ({t}) => {
	const prof = (x: number, y: number, s: number, r: number) => (
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`} stroke="#4a4a6a" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
			<path d="M 0 -60 q 30 -10 40 20 q 4 14 14 22 q -8 4 -12 10 q 4 10 -2 18 q 4 14 -14 18 q -16 4 -26 20" />
			<path d="M 0 -60 q -60 0 -70 60 q -6 60 -20 120 M 6 -62 q -40 30 -50 100 q -4 40 -16 90" />
			<path d="M 26 -14 q 6 -4 12 0" />
			<path d="M 18 0 q 6 4 12 0" stroke="#e8a0b0" />
		</g>
	);
	return (
		<g>
			<rect width={1080} height={1920} fill="#e8dcc8" />
			<g transform="translate(540 960) rotate(-4)">
				<R x={-420} y={-700} w={840} h={1400} f="#fffdf6" r={10} sw={8} />
				{Array.from({length: 22}).map((_, i) => <line key={i} x1={-400} y1={-600 + i * 60} x2={400} y2={-600 + i * 60} stroke="#bcd4ec" strokeWidth={3} />)}
				<line x1={140} y1={-700} x2={140} y2={700} stroke="#f0a0a0" strokeWidth={4} />
				{Array.from({length: 14}).map((_, i) => <path key={i} d={`M -380 ${-560 + i * 60} q 120 -10 ${240 + (i * 37) % 200} 0`} stroke="#4a4a8a" strokeWidth={4} fill="none" opacity={0.7} />)}
				<Tx x={-130} y={-630} s={40} c="#4a4a8a">Курсовой. Глава 2</Tx>
				{prof(260, -480, 1.3, 0)}
				{prof(300, -120, 1.1, 6)}
				{prof(250, 240, 1.4, -4)}
				{prof(310, 560, 1.0, 3)}
				{[[200, -300], [340, 60], [210, 420]].map(([x, y], i) => <path key={i} d={HEART} transform={`translate(${x} ${y}) scale(${1.3 + 0.15 * Math.sin(t * 3 + i)})`} fill="none" stroke="#e85a7a" strokeWidth={2.5} />)}
				<Tx x={300} y={660} s={34} c="#4a4a8a" rot={-6}>В.</Tx>
			</g>
		</g>
	);
};

/* ---------- characters at work ---------- */
const VX = 440, KX = 80, PX = 740; // corridor marks: Vika, Kirill, professor
/* the corridor scene drawn for any moment; options say who is where */
type CorOpt = {door?: number; prof?: boolean; profP?: Partial<FP>; vika?: Partial<FP>; vikaId?: CastId; kir?: Partial<FP>; kirId?: CastId; stain?: number; lapOn?: number; lapDead?: number; lap?: boolean; cupFly?: boolean; vikaX?: number; kirX?: number};
const LAP_R = {reachL: [-200, 1260] as V2, reachR: [200, 1260] as V2, elbowL: [-430, 1010] as V2, elbowR: [430, 1010] as V2};
const lapHold = (t: number, on: number, dead: number, wet: number) => ({holdL: {grip: 'palm' as Grip, w: 8}, holdR: {grip: 'palm' as Grip, w: 8, node: span((L) => <g transform="rotate(180)"><LaptopLid w={L + 70} on={on} dead={dead} wet={wet} t={t} /></g>)}});
const corridor = (t: number, o: CorOpt) => {
	const vx = o.vikaX ?? VX, kx = o.kirX ?? KX;
	const vId = o.vikaId ?? 'vetrova';
	const kId = o.kirId ?? 'kirH';
	const lap = o.lap !== false;
	const stainC = at('girl', vx, G, 0.25, 40, 860);
	const inside = o.prof ? <Side id="prof" x={PX} y={G} t={t} spk="p" expr="calm" look={-0.6} {...o.profP} /> : null;
	return (
		<g>
			<UniCorridor door={o.door ?? 0} inside={inside} />
			<Side id={kId} x={kx} y={G} t={t} spk="k" expr="calm" look={0.6} {...o.kir} />
			<Side id={vId} x={vx} y={G} t={t} spk="v" expr="calm" look={-0.3} {...(lap ? {...LAP_R, holdL: {grip: 'palm' as Grip, w: 4}, holdR: {grip: 'palm' as Grip, w: 4}} : {})} {...o.vika} />
			{vId === 'vetrova' && <Stain2 c={stainC} k={o.stain ?? 0} />}
			{lap && (() => {
				const vF = FP_(vId, vx, G, t, {lean: o.vika?.lean ?? 0});
				const a = palmScreen(vF, -1, LAP_R.reachL, LAP_R.elbowL), b = palmScreen(vF, 1, LAP_R.reachR, LAP_R.elbowR);
				const w = Math.hypot(b[0] - a[0], b[1] - a[1]) + 60;
				return <g transform={`translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 10}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI}) scale(${w / 300})`}><LaptopLid w={300} on={o.lapOn ?? 1} dead={o.lapDead ?? 0} wet={o.stain ?? 0} t={t} /></g>;
			})()}
		</g>
	);
};

/* ---------- shots ---------- */
const H = (x: number, y: number) => <path d={HEART} transform={`translate(${x} ${y}) scale(2)`} fill="#f08aa8" stroke={OL} strokeWidth={3} />;
const SHOTS: Shot[] = [
	/* 0. Кофе летит прямо на белую блузку */
	{
		t0: 0,
		cam: (lt) => [300, 1080, kf(lt, [[0, 1.55], [SPLASH, 1.45], [SPLASH + 0.15, 1.6, 'out'], [3, 1.55]])],
		draw: (t) => {
			const kF = FP_('kirH', KX, G, t, {lean: 10});
			const rel: V2 = [420, 1250];
			const p0 = palmScreen(kF, 1, rel);
			const p1 = at('girl', VX, G, 0.25, 40, 860);
			const f = fly(t, 0, SPLASH, p0, p1, 90);
			const hit = t > SPLASH;
			return (
				<g>
					{corridor(t, {stain: ramp(t, SPLASH, SPLASH + 0.4), lapOn: 1, kir: {expr: 'shock', lean: kf(t, [[0, 14], [SPLASH + 0.4, 6]]), reachR: rel, reachL: [-260, 1150], look: 0.7, mouth: 0.4},
						vika: {expr: hit ? 'shock' : 'calm', lean: hit ? kf(t, [[SPLASH, 0], [SPLASH + 0.2, 8, 'out'], [SPLASH + 0.7, 4]]) : 0, look: -0.5, mouth: hit ? 0.5 : 0}})}
					{!hit && <FlyCup p={[f[0], f[1]]} rot={-30 + f[2] * 120} t={t} />}
					{hit && <g transform={`translate(${p1[0] + 40 + (t - SPLASH) * 120} ${Math.min(G - 20, p1[1] + 500 * (t - SPLASH) ** 2 * 4)}) rotate(${150 + (t - SPLASH) * 300})`}><g transform="scale(0.5)"><Cocoa t={t} steam={0} /></g></g>}
					<Splash x={p1[0]} y={p1[1]} t={t} a={SPLASH} />
				</g>
			);
		},
		over: (t) => <Bang x={720} y={560} t={t} at={SPLASH} until={SPLASH + 1.3} text="ПЛЮХ!" c="#e8c8a0" />,
	},
	/* 1. Ноутбук шипит. И гаснет. — close on the laptop in her hands */
	{
		t0: L(1) - 0.15,
		cam: (lt) => [VX, 1150, kf(lt, [[0, 2.5], [2.2, 2.7]])],
		draw: (t) => corridor(t, {stain: 1, lapOn: t < WS(1, 2) + 0.2 ? 1 : 0, lapDead: 1, vika: {expr: 'shock', look: 0, mouth: 0.35, tilt: -4}}),
		over: (t) => <g><Sparks x={540} y={1050} t={t} a={L(1)} b={WS(1, 2) + 0.3} s={1.6} /><Bang x={820} y={640} t={t} at={L(1) + 0.1} until={WS(1, 2)} text="ПШШ" c="#e8e2f0" /></g>,
	},
	/* 2. А дверь аудитории открывается. */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [560, 1040, kf(lt, [[0, 1.05], [2, 1.12]])],
		draw: (t) => {
			const door = ramp(t, L(2) + 0.2, L(2) + 1.3);
			const pF = FP_('prof', PX, G, t);
			const handle: V2 = [doorEdge(door) - 30, 1190];
			return corridor(t, {door, prof: true, stain: 1, lapOn: 0, lapDead: 1, profP: {reachL: reachTo(pF, -1, handle), expr: 'calm', look: -0.5}, vika: {expr: 'shock', look: 0.8, mouth: 0.3}, kir: {expr: 'shock', look: 0.8, mouth: 0.3}});
		},
	},
	/* 3. Профессор: «Ветрова. Ваша защита.» */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [PX - 40, 900, kf(lt, [[0, 1.9], [2, 2.0]])],
		draw: (t) => corridor(t, {door: 1, prof: true, stain: 1, lapOn: 0, lapDead: 1, profP: {expr: 'calm', look: -0.7, tilt: -3, reachL: [-200, 1250], reachR: [260, 1500]}, vika: {expr: 'shock', look: 0.8}}),
		over: (t) => <Plate t={t} at={L(3) + 0.2} name="ПРОФЕССОР" sub="принимает защиту" x={60} y={330} c="#8a6a52" />,
	},
	/* 4. Вика: «Я… не могу.» */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [VX + 20, 980, kf(lt, [[0, 1.9], [1.8, 2.05]])],
		draw: (t) => corridor(t, {door: 1, prof: true, stain: 1, lapOn: 0, lapDead: 1, vika: {expr: 'sad', look: 0.6, tilt: 6}}),
		over: (t) => <Plate t={t} at={L(4)} name="ВИКА" sub="лучшая на курсе" x={60} y={330} c="#e8a0b8" />,
	},
	/* 5. Рядом стоит Кирилл. С пустым стаканом. */
	{
		t0: L(5) - 0.15,
		cam: (lt) => [KX + 40, 1000, kf(lt, [[0, 1.8], [3.2, 1.95]])],
		draw: (t) => corridor(t, {door: 1, prof: true, stain: 1, lapOn: 0, lapDead: 1, kir: {expr: 'sad', look: 0.6, tilt: 5, reachR: [160, 1250], holdR: {node: CUP(t, 0), grip: 'cup', w: 22}}}),
		over: (t) => <Plate t={t} at={L(5) + 0.3} name="КИРИЛЛ" sub="однокурсник" x={460} y={330} c="#7fa8dc" />,
	},
	/* 6. Кирилл: «Это был тебе кофе. На удачу.» */
	{
		t0: L(6) - 0.15,
		cam: (lt) => [280, 1000, kf(lt, [[0, 1.5], [2.6, 1.6]])],
		draw: (t) => corridor(t, {door: 1, prof: true, stain: 1, lapOn: 0, lapDead: 1, kir: {expr: 'sad', look: 0.8, tilt: 6, reachR: [200, 1200], holdR: {node: CUP(t, 0), grip: 'cup', w: 22}, reachL: [-150, 1250]}, vika: {expr: 'shock', look: -0.8}}),
	},
	/* 7. Профессор: «Ветрова, неуд. Пересдача через месяц.» — points at her */
	{
		t0: L(7) - 0.15,
		cam: (lt) => [560, 980, kf(lt, [[0, 1.35], [3.5, 1.45]])],
		draw: (t) => corridor(t, {door: 1, prof: true, stain: 1, lapOn: 0, lapDead: 1, profP: {expr: 'angry', look: -0.8, reachL: t > L(7) + 0.3 ? [-700, 900] : [-200, 1250]}, vika: {expr: 'shock', look: 0.7, mouth: 0.3}, kir: {expr: 'shock', look: 0.8}}),
		over: (t) => <Bang x={860} y={560} t={t} at={WS(7, 1)} until={LE(7) + 0.3} text="2" c="#ff8a6a" />,
	},
	/* 8. Кирилл: «Это я виноват!» — steps forward */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [300, 1000, kf(lt, [[0, 1.6], [1.4, 1.7]])],
		draw: (t) => {
			const kx = KX + 60 * ramp(t, L(8) - 0.1, L(8) + 0.5);
			return corridor(t, {door: 1, prof: true, stain: 1, lapOn: 0, lapDead: 1, kirX: kx, kir: {expr: 'angry', look: 0.9, walk: stepPh(t, L(8) - 0.1, L(8) + 0.5), reachR: [120, 1150], holdR: {node: CUP(t, 0), grip: 'cup', w: 22}, reachL: [-140, 1120]}, vika: {expr: 'shock', look: -0.8}});
		},
	},
	/* 9. Профессор: «Виноват — отвечай. Проект делаете вдвоём. Не сдадите — неуд обоим.» */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [500, 1020, kf(lt, [[0, 1.25], [6, 1.35]])],
		draw: (t) => {
			const two = t > WS(9, 3);
			return corridor(t, {door: 1, prof: true, stain: 1, lapOn: 0, lapDead: 1, kirX: KX + 60, profP: {expr: 'angry', look: two ? -0.6 : -0.9, reachL: two ? [-560, 700] : [-760, 860], reachR: t > WS(9, 6) ? [360, 600] : [260, 1500]}, kir: {expr: 'sad', look: 0.8, reachR: [160, 1250], holdR: {node: CUP(t, 0), grip: 'cup', w: 22}}, vika: {expr: two ? 'angry' : 'shock', look: 0.8}});
		},
	},
	/* 10. Вика смотрит на Кирилла. Очень долго. (the professor is gone, door shut) */
	{
		t0: L(10) - 0.15,
		cam: (lt) => [300, 940, kf(lt, [[0, 1.4], [3.2, 1.75]])],
		draw: (t) => corridor(t, {door: 0, stain: 1, lapOn: 0, lapDead: 0.5, kirX: KX + 60, kir: {expr: 'sad', look: 0.8, tilt: 6, reachR: [160, 1250], holdR: {node: CUP(t, 0), grip: 'cup', w: 22}}, vika: {expr: 'angry', look: -0.9, tilt: -4}}),
		over: (t) => <Anger x={500} y={560} t={t} at={L(10) + 1.2} />,
	},
	/* 11. Вика: «Ненавижу тебя.» */
	{
		t0: L(11) - 0.15,
		cam: (lt) => [VX, 900, kf(lt, [[0, 2.2], [1.6, 2.35]])],
		draw: (t) => corridor(t, {door: 0, stain: 1, lapOn: 0, lapDead: 0.4, kirX: KX + 60, vika: {expr: 'angry', look: -0.8, tilt: -6}}),
		over: (t) => <Anger x={690} y={520} t={t} at={L(11)} />,
	},
	/* 12. Кирилл снимает толстовку. И протягивает ей. */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [300, 1000, kf(lt, [[0, 1.45], [3, 1.55]])],
		draw: (t) => {
			const up = WS(12, 2) - 0.1, off = up + 0.45, give = WS(12, 3);
			const kid: CastId = t < off ? 'kirH' : 'kirT';
			const kir: Partial<FP> = t < up - 0.35 ? {expr: 'sad', look: 0.8, reachR: [160, 1250], reachL: [-160, 1250]}
				: t < off ? {expr: 'sad', look: 0.3, reachL: [-120, -260], reachR: [120, -260]}
				: t < give ? {expr: 'blush', look: 0.5, reachR: [140, -150], holdR: {node: <HoodieBunch />, grip: 'fist', w: 30}}
				: {expr: 'blush', look: 0.9, reachR: [520, 1150], holdR: {node: <HoodieBunch />, grip: 'fist', w: 30}};
			return corridor(t, {door: 0, stain: 1, lapOn: 0, lapDead: 0.3, kirX: KX + 60, kirId: kid, kir, vika: {expr: 'angry', look: -0.8}});
		},
	},
	/* 13a. Вика вырывает. */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [320, 1050, kf(lt, [[0, 1.6], [1, 1.7]])],
		draw: (t) => {
			const grab = WS(13, 0) + 0.25;
			const kF = FP_('kirT', KX + 60, G, t);
			const hand = palmScreen(kF, 1, [520, 1150]);
			const vF = FP_('vetrova', VX, G, t);
			return corridor(t, {door: 0, stain: 1, lap: false, kirX: KX + 60, kirId: 'kirT',
				kir: t < grab ? {expr: 'blush', look: 0.9, reachR: [520, 1150], holdR: {node: <HoodieBunch />, grip: 'fist', w: 30}} : {expr: 'shock', look: 0.9, reachR: [420, 1200]},
				vika: t < grab ? {expr: 'angry', look: -0.8, reachL: reachTo(vF, -1, [hand[0] + 10, hand[1] - 10]), reachR: [200, 1350]} : {expr: 'angry', look: -0.6, reachL: [-160, 1150], holdL: {node: <HoodieBunch />, grip: 'fist', w: 30}, reachR: [200, 1350]}});
		},
		over: (t) => <Bang x={540} y={600} t={t} at={WS(13, 0) + 0.25} until={WS(13, 1)} text="ХВАТЬ" c="#fff2a8" />,
	},
	/* 13b. Надевает. Рукава до колен. */
	{
		t0: WS(13, 1) - 0.1,
		cam: (lt) => [VX, 1260, kf(lt, [[0, 1.25], [2, 1.32]])],
		draw: (t) => {
			const vF = FP_('vetK', VX, G, t);
			const rL: V2 = [-330, 1700], rR: V2 = [330, 1700];
			return (
				<g>
					{corridor(t, {door: 0, lap: false, kirX: KX + 60, kirId: 'kirT', vikaId: 'vetK', kir: {expr: 'blush', look: 0.8}, vika: {expr: 'angry', look: -0.4, tilt: -5, reachL: rL, reachR: rR, holdL: {grip: 'fist', w: 2}, holdR: {grip: 'fist', w: 2}}})}
					<LongSleeves F={vF} rL={rL} rR={rR} />
				</g>
			);
		},
		over: (t) => <Anger x={560} y={560} t={t} at={WS(13, 1) + 0.3} />,
	},
	/* 14. Кирилл влюблён в неё с первого курса. Вика об этом не знает. */
	{
		t0: L(14) - 0.15,
		cam: (lt) => [KX + 80, 980, kf(lt, [[0, 1.7], [3.8, 1.95]])],
		draw: (t) => corridor(t, {door: 0, lap: false, kirX: KX + 60, kirId: 'kirT', vikaId: 'vetK', vikaX: VX + 520, kir: {expr: t < WS(14, 6) ? 'blush' : 'sad', look: 0.9, tilt: 6, reachR: [60, 1180], reachL: [-200, 1300]}, vika: {expr: 'angry', look: 1}}),
		over: (t) => <Hearts x={300} y={700} t={t} at={L(14) + 0.2} until={WS(14, 6)} n={5} />,
	},
	/* 15. Вечером он звонит в её дверь. */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [620, 1100, kf(lt, [[0, 1.15], [1.8, 1.22]])],
		draw: (t) => {
			const kF = FP_('kirT', 880, G, t);
			const ring = WS(15, 3);
			return (
				<g>
					<LandingV t={t} />
					<Side id="kirT" x={880} y={G} t={t} spk="k" expr="blush" look={-0.3} reachL={t > ring - 0.3 && t < ring + 0.6 ? reachTo(kF, -1, [857, 1117]) : [-180, 1250]} reachR={[220, 1300]} />
				</g>
			);
		},
		over: (t) => <g><Bang x={830} y={760} t={t} at={WS(15, 3) + 0.05} until={LE(15) + 0.4} text="ДЗЫНЬ" c="#fff2a8" /><Cap t={t} at={L(15)} until={LE(15) + 0.3} text="ВЕЧЕР" /></g>,
	},
	/* 16. Открывает мальчик. В шлеме космонавта. (inside the hall) */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [700, 1180, kf(lt, [[0, 1.2], [2.6, 1.3]])],
		draw: (t) => {
			const open = 0.8 * ramp(t, L(16) + 0.1, L(16) + 1.2);
			const mx = 1000 - 175 * open;
			const mF = FP_('mishka', mx, G, t);
			const hd: V2 = [hallEdge(open) - 30, 1300];
			const e = eyeAt('mishka', mx, G, t);
			return (
				<g>
					<HallV open={open} outside={<Side id="kirT" x={760} y={G - 60} s={0.23} t={t} spk="k" expr="calm" look={-0.4} shadow={false} />} />
					<Side id="mishka" x={mx} y={G} t={t} spk="m" expr={t > WS(16, 2) ? 'happy' : 'calm'} look={-0.3} walk={stepPh(t, L(16) + 0.1, L(16) + 1.2)} reachL={reachTo(mF, -1, hd)} />
					<Helmet e={e} s={0.25 * 0.8} t={t} />
				</g>
			);
		},
	},
	/* 17. Мишка: «Вика! К тебе жених!» */
	{
		t0: L(17) - 0.15,
		cam: (lt) => [640, 1250, kf(lt, [[0, 1.6], [1.8, 1.7]])],
		draw: (t) => {
			const e = eyeAt('mishka', 620, G, t);
			return (
				<g>
					<HallV open={1} outside={<Side id="kirT" x={760} y={G - 60} s={0.23} t={t} spk="k" expr={t > WS(17, 3) ? 'blush' : 'calm'} look={-0.5} shadow={false} />} />
					<Side id="mishka" x={620} y={G} t={t} spk="m" expr="happy" look={-0.9} tilt={-8} reachL={[-520, -60 + 60 * Math.sin(t * 9)]} reachR={[180, 1250]} />
					<Helmet e={e} s={0.2} t={t} />
				</g>
			);
		},
		over: (t) => <g><Plate t={t} at={L(17) + 0.1} name="МИШКА" sub="брат Вики, 8 лет" x={60} y={330} c="#f0a868" /><Hearts x={880} y={900} t={t} at={WS(17, 3)} n={3} /></g>,
	},
	/* 18. Вика: «Мишка! В комнату!» */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [480, 1100, kf(lt, [[0, 1.25], [1.6, 1.35]])],
		draw: (t) => {
			const e = eyeAt('mishka', 620, G, t);
			return (
				<g>
					<HallV open={1} outside={<Side id="kirT" x={760} y={G - 60} s={0.23} t={t} spk="k" expr="blush" look={-0.6} shadow={false} />} />
					<Side id="vetH" x={260} y={G} t={t} spk="v" expr="tantrum" look={0.6} reachL={[-640, 700]} reachR={[200, 1300]} />
					<Side id="mishka" x={620} y={G} t={t} spk="m" expr="shock" look={-0.8} mouth={0} lean={-4} />
					<Helmet e={e} s={0.2} t={t} />
				</g>
			);
		},
		over: (t) => <Anger x={420} y={560} t={t} at={L(18)} />,
	},
];
/* the work table at Vika's: she sits in the middle-left, he at the very right edge by the lamp */
const VS = 400, KS = 880;
type LivOpt = {night?: number; vika?: Partial<FP>; vikaId?: CastId; vikaStand?: boolean; kir?: Partial<FP>; kirId?: CastId; items?: React.ReactNode; mishka?: Partial<FP> & {x?: number; y?: number}; laptop?: React.ReactNode; flash?: boolean; mug?: boolean; dead?: boolean};
const living = (t: number, o: LivOpt) => {
	const vId = o.vikaId ?? 'vetH';
	const kId = o.kirId ?? 'kirT';
	const mk = o.mishka;
	const me = mk ? eyeAt('mishka', mk.x ?? 700, mk.y ?? G, t) : [0, 0] as V2;
	return (
		<g>
			<Living t={t} night={o.night} />
			<ChairBack x={VS} />
			<ChairBack x={KS} c="#7fa8dc" />
			{o.vikaStand ? <Side id={vId} x={VS} y={G} t={t} spk="v" expr="calm" look={0.6} {...o.vika} /> : <Side id={vId} x={VS} y={G} t={t} spk="v" sit={1} expr="calm" look={0.3} reachL={[-200, 1350]} reachR={[200, 1350]} {...o.vika} />}
			<Side id={kId} x={KS} y={G} t={t} spk="k" sit={1} expr="calm" look={-0.6} reachL={[-200, 1350]} reachR={[150, 1400]} {...o.kir} />
			<Table x={TX} w={TW} y={TY} items={null} />
			{/* things on the table */}
			{o.laptop ?? <LaptopOpen x={VS - 170} y={TY - 6} s={0.55} back />}
			{o.dead && <g transform={`translate(${VS + 190} ${TY - 8}) rotate(-4)`}><R x={-110} y={-24} w={220} h={24} f="#c8ccd6" r={6} sw={5} /><path d="M -60 -24 q 20 -16 40 0 q 20 -10 30 4" fill="#7a4a2a" /><Tx x={0} y={-36} s={30} c="#e85a5a">RIP</Tx></g>}
			<g transform={`translate(${KS - 120} ${TY - 4})`}><R x={-90} y={-20} w={180} h={20} f="#f4f0ea" r={4} sw={4} /><R x={-84} y={-34} w={168} h={16} f="#7fa8dc" r={4} sw={4} /></g>
			{o.flash && <g transform={`translate(${VS + 230} ${TY - 30}) rotate(80)`}><Flash /></g>}
			{o.mug && <g transform={`translate(${KS - 230} ${TY + 2})`}><Mug t={t} /></g>}
			{o.items}
			{mk && <Side id="mishka" x={mk.x ?? 700} y={mk.y ?? G} t={t} spk="m" expr="happy" look={0} {...mk} />}
			{mk && <Helmet e={me} s={0.2} t={t} />}
		</g>
	);
};
const RULES = ['1. Сидеть с краю', '2. Ничего не трогать', '3. Молчать'];
SHOTS.push(
	/* 19. Правила Вики. Сидеть на краю стола. Ничего не трогать. Молчать. */
	{
		t0: L(19) - 0.15,
		cam: (lt) => [600, 1180, kf(lt, [[0, 1.05], [4.3, 1.1]])],
		draw: (t) => living(t, {vika: {expr: 'angry', look: 0.8}, kir: {expr: 'calm', look: -0.6, reachL: [-200, 1700], reachR: [200, 1700]}}),
		over: (t) => {
			const n = t < WS(19, 2) ? 0 : t < WS(19, 6) ? 1 : t < WS(19, 9) ? 2 : 3;
			return <g transform={`translate(540 ${430 + (1 - ramp(t, L(19), L(19) + 0.3)) * -400})`}><Note lines={['ПРАВИЛА ВИКИ:', ...RULES.slice(0, n)]} w={620} /></g>;
		},
	},
	/* 20. Вика: «Ты дышишь громко.» */
	{
		t0: L(20) - 0.15,
		cam: (lt) => [VS + 40, 1060, kf(lt, [[0, 2.0], [1.4, 2.1]])],
		draw: (t) => living(t, {vika: {expr: 'angry', look: 0.9, tilt: 5, ...CROSS}}),
	},
	/* 21. Кирилл дышит тише. */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [KS - 20, 1080, kf(lt, [[0, 2.0], [1.4, 2.15]])],
		draw: (t) => living(t, {kir: {expr: 'blush', look: -0.4, mouth: 0, tilt: -4, reachL: [-60, 230], reachR: [200, 1700]}}),
		over: (t) => <Cap t={t} at={L(21) + 0.2} text="…" y={560} />,
	},
	/* 22. «Свет загораживаешь! Ручкой не щёлкай! Стул мой не трогай!» — she jumps up */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [620, 1100, kf(lt, [[0, 1.2], [4, 1.3]])],
		draw: (t) => {
			const a = WS(22, 2), b = WS(22, 5);
			const kir: Partial<FP> = t < a ? {expr: 'shock', look: -0.7, lean: -6} : t < b ? {expr: 'shock', look: -0.7, reachR: [300, 1200], holdR: t < a + 0.5 ? {node: <Pen />, grip: 'fist', w: 6} : undefined, reachL: [-200, 1350]} : {expr: 'sad', look: -0.7, reachR: [520, 1100], reachL: [-120, 600]};
			return living(t, {vikaStand: true, vika: {expr: 'tantrum', look: 0.9, tilt: 6, reachR: [640, 700 + 80 * Math.sin(t * 9)], reachL: [-300, 1200]}, kir,
				items: t > a + 0.5 ? <g transform={`translate(${KS - 260} ${TY - 10}) rotate(10)`}><Pen /></g> : null});
		},
		over: (t) => <g><Anger x={460} y={560} t={t} at={L(22)} /><Bang x={880} y={520} t={t} at={WS(22, 2)} until={WS(22, 5)} text="ЩЁЛК" c="#c8e4ff" /></g>,
	},
	/* 23. Мишка (шёпотом): «Она всегда такая. Это значит, ты ей нравишься.» */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [KS + 60, 1150, kf(lt, [[0, 1.6], [3.6, 1.75]])],
		draw: (t) => living(t, {vikaStand: true, vika: {expr: 'angry', look: 0.9}, kir: {expr: t > WS(23, 3) ? 'blush' : 'calm', look: 0.6, tilt: 6}, mishka: {x: 1060, expr: 'happy', look: -0.8, tilt: -6, reachL: [-420, 300], reachR: [120, 1300]}}),
		over: (t) => <Hearts x={900} y={700} t={t} at={WS(23, 6)} n={3} />,
	},
	/* 24. Вика: «Мишка!» */
	{
		t0: L(24) - 0.15,
		cam: (lt) => [560, 1080, kf(lt, [[0, 1.3], [1, 1.4]])],
		draw: (t) => living(t, {vikaStand: true, vika: {expr: 'tantrum', look: 1, tilt: 8, reachL: [-300, 1100], reachR: [700, 650]}, kir: {expr: 'shock', look: 0.6}, mishka: {x: 1060, expr: 'shock', look: -0.8, lean: 8, mouth: 0.3}}),
		over: (t) => <g><Anger x={420} y={520} t={t} at={L(24)} /><Bang x={760} y={480} t={t} at={L(24)} text="!!!" c="#ff8a6a" /></g>,
	},
	/* 25. Неделя вторая. Все Викины файлы сгорели вместе с ноутбуком. */
	{
		t0: L(25) - 0.15,
		cam: (lt) => [VS + 10, TY - 160, kf(lt, [[0, 1.75], [4, 1.9]])],
		draw: (t) => living(t, {vikaId: 'vetK', dead: true, vika: {expr: 'sad', look: -0.6, tilt: 6}, laptop: <LaptopOpen x={VS - 170} y={TY - 6} s={0.55} screen={<DocScreen t={t} empty />} />}),
		over: (t) => <Cap t={t} at={L(25)} until={WS(25, 2) + 0.6} text="НЕДЕЛЯ 2" y={330} />,
	},
	/* 26. Она сидит над пустым экраном. И впервые не злится. */
	{
		t0: L(26) - 0.15,
		cam: (lt) => [VS + 20, 1050, kf(lt, [[0, 1.9], [3, 2.05]])],
		draw: (t) => living(t, {vikaId: 'vetK', dead: true, vika: {expr: 'sad', look: 0.1, tilt: 10, reachR: [180, 330], reachL: [-200, 1350]}}),
	},
	/* 27. Кирилл кладёт на стол флешку. */
	{
		t0: L(27) - 0.15,
		cam: (lt) => [640, 1150, kf(lt, [[0, 1.45], [1.8, 1.55]])],
		draw: (t) => {
			const put = L(27) + 0.9;
			const kF = FP_('kirT', KS, G, t, {sit: 1});
			const spot: V2 = [VS + 230, TY - 30];
			const r = t < put ? reachTo(kF, -1, lerp2([KS - 150, TY - 60], spot, ramp(t, L(27), put))) : reachTo(kF, -1, lerp2(spot, [KS - 150, TY + 60], ramp(t, put, put + 0.4)));
			return living(t, {vikaId: 'vetK', dead: true, flash: t >= put, vika: {expr: 'sad', look: 0.4}, kir: {expr: 'blush', look: -0.8, lean: -5, reachL: r, holdL: t < put ? {node: <Flash />, grip: 'pinch', w: 18, rot: 80} : undefined}});
		},
	},
	/* 28. Кирилл: «Я снимал твою репетицию. Перепечатал всё. Три ночи.» */
	{
		t0: L(28) - 0.15,
		cam: (lt) => [KS - 20, 1060, kf(lt, [[0, 1.9], [4, 2.05]])],
		draw: (t) => living(t, {vikaId: 'vetK', dead: true, flash: true, kir: {expr: 'blush', look: -0.5, tilt: -6, reachR: [300, -60], elbowR: [600, 500], reachL: [-200, 1350]}}),
	},
	/* 29. Вика: «Зачем ты снимал мою репетицию?» */
	{
		t0: L(29) - 0.15,
		cam: (lt) => [VS + 30, 1050, kf(lt, [[0, 1.95], [1.8, 2.05]])],
		draw: (t) => living(t, {vikaId: 'vetK', dead: true, flash: true, vika: {expr: 'shock', look: 0.9, tilt: 4, reachL: [-100, 1250], reachR: [260, 1300]}}),
	},
	/* 30. Кирилл краснеет. И не отвечает. */
	{
		t0: L(30) - 0.15,
		cam: (lt) => [KS - 20, 1040, kf(lt, [[0, 2.1], [2, 2.25]])],
		draw: (t) => living(t, {vikaId: 'vetK', dead: true, flash: true, kir: {expr: 'blush', look: 0.8, tilt: 8, mouth: 0}}),
		over: () => <Blush x={540} y={700} w={150} />,
	},
	/* 31. Мишка: «Потому что ты ему нравишься. Это все знают.» — pops up from behind the table */
	{
		t0: L(31) - 0.15,
		cam: (lt) => [640, 1120, kf(lt, [[0, 1.35], [3, 1.45]])],
		draw: (t) => living(t, {vikaId: 'vetK', dead: true, flash: true, vika: {expr: 'shock', look: 0.5}, kir: {expr: 'shock', look: -0.7, mouth: 0.3}, mishka: {x: 640, y: G + 60 * (1 - ramp(t, L(31) - 0.15, L(31) + 0.2)), expr: 'happy', look: -0.5, reachL: [-200, 1250], reachR: [260, 200]}}),
		over: (t) => <Hearts x={640} y={760} t={t} at={WS(31, 4)} n={4} />,
	},
	/* 32a. Вика выталкивает Мишку. */
	{
		t0: L(32) - 0.15,
		cam: (lt) => [640, 1140, kf(lt, [[0, 1.2], [1.4, 1.25]])],
		draw: (t) => {
			const k = ramp(t, L(32), WS(32, 2) - 0.1);
			const mx = 640 + 420 * k, vx = mx - 170;
			const vF = FP_('vetK', vx, G, t);
			const sh = eyeAt('mishka', mx, G, t);
			return (
				<g>
					<Living t={t} />
					<Table x={TX - 460} w={TW} y={TY} />
					<Side id="mishka" x={mx} y={G} t={t} spk="m" expr="happy" look={-0.6} walk={stepPh(t, L(32), WS(32, 2) - 0.1)} />
					<Helmet e={sh} s={0.2} t={t} />
					<Side id="vetK" x={vx} y={G} t={t} spk="v" expr="angry" look={0.8} walk={stepPh(t, L(32), WS(32, 2) - 0.1)} reachL={reachTo(vF, -1, [mx - 50, sh[1] + 150])} reachR={reachTo(vF, 1, [mx + 30, sh[1] + 160])} />
				</g>
			);
		},
	},
	/* 32b. Закрывает дверь. Щёки горят. — her back against the closed door */
	{
		t0: WS(32, 2) - 0.1,
		cam: (lt) => [740, 1000, kf(lt, [[0, 1.5], [2.4, 1.7]])],
		draw: (t) => (
			<g>
				<HallV open={0} />
				<Side id="vetK" x={740} y={G} t={t} spk="v" expr="blush" look={-0.3} tilt={-8} {...CHEEKS} />
			</g>
		),
		over: (t) => <g><Blush x={540} y={760} w={140} /><Hearts x={540} y={700} t={t} at={WS(32, 4)} n={4} /></g>,
	},
	/* 33. Теперь они сидят до ночи. */
	{
		t0: L(33) - 0.15,
		cam: (lt) => [600, 1160, kf(lt, [[0, 1.05], [2, 1.12]])],
		draw: (t) => living(t, {night: 1, vikaId: 'vetK', flash: true, vika: {expr: 'calm', look: 0.2, reachL: [-160, 1280 + 20 * Math.sin(t * 12)], reachR: [140, 1290 + 20 * Math.sin(t * 13 + 1)]}, kir: {expr: 'calm', look: -0.3, reachL: [-240, 1320 + 10 * Math.sin(t * 6)], holdL: {node: <Pen />, grip: 'fist', w: 6}}, laptop: <LaptopOpen x={VS - 170} y={TY - 6} s={0.55} back />}),
		over: (t) => <Cap t={t} at={L(33)} text="23:40" y={330} />,
	},
	/* 34. Мишка засыпает на диване. Прямо в шлеме. */
	{
		t0: L(34) - 0.15,
		cam: (lt) => [520, 1380, kf(lt, [[0, 1.45], [2.6, 1.55]])],
		draw: (t) => {
			const LX = 820, LY = 1560;
			return (
				<g>
					<Living t={t} night={1} />
					<Sofa x={540} seatY={1600} w={860} />
					<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id="mishka" x={0} y={0} t={t} spk="m" expr="happy" look={0} mouth={0} shadow={false} /></g>
					<Helmet e={[LX - 2640 * 0.2 + 0, LY]} s={0.2} t={t} />
					<SofaFront x={540} seatY={1600} w={860} />
				</g>
			);
		},
		over: (t) => <Tx x={300 + 10 * Math.sin(t * 2)} y={1000 - ((t * 40) % 60)} s={70} c="#c8d8ff">Zz</Tx>,
	},
	/* 35. Кирилл укрывает его пледом. */
	{
		t0: L(35) - 0.15,
		cam: (lt) => [600, 1300, kf(lt, [[0, 1.25], [1.6, 1.3]])],
		draw: (t) => {
			const LX = 820, LY = 1560;
			const k = ramp(t, L(35), LE(35));
			const kF = FP_('kirT', 1000, G, t);
			const pl = lerp2([800, 1180], [640, 1400], k), pr = lerp2([960, 1150], [880, 1420], k);
			return (
				<g>
					<Living t={t} night={1} />
					<Sofa x={540} seatY={1600} w={860} />
					<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id="mishka" x={0} y={0} t={t} spk="m" expr="happy" look={0} mouth={0} shadow={false} /></g>
					<Helmet e={[LX - 528, LY]} s={0.2} t={t} />
					<Side id="kirT" x={1000} y={G} t={t} spk="k" expr="happy" look={-0.7} lean={-6} reachL={reachTo(kF, -1, pl)} reachR={reachTo(kF, 1, pr)} />
					{/* plaid: its top edge is in his hands, it unfolds down over the boy */}
					{(() => {
						const fl: V2 = lerp2([pl[0] - 40, pl[1] + 160], [330, LY - 40], k);
						const bl: V2 = lerp2([pl[0] - 20, pl[1] + 260], [330, LY + 46], k), br: V2 = lerp2([pr[0], pr[1] + 260], [900, LY + 46], k);
						const d = `M ${pl[0]} ${pl[1]} L ${pr[0]} ${pr[1]} Q ${pr[0] + 20} ${(pr[1] + br[1]) / 2} ${br[0]} ${br[1]} L ${bl[0]} ${bl[1]} Q ${fl[0] - 20} ${(fl[1] + bl[1]) / 2} ${fl[0]} ${fl[1]} Q ${(fl[0] + pl[0]) / 2} ${pl[1] - 10} ${pl[0]} ${pl[1]} Z`;
						return (
							<g>
								<clipPath id="plaid"><path d={d} /></clipPath>
								<path d={d} fill="#e8a868" />
								<g clipPath="url(#plaid)">
									{Array.from({length: 14}).map((_, i) => <line key={'v' + i} x1={260 + i * 50} y1={900} x2={260 + i * 50} y2={1800} stroke="#d0804a" strokeWidth={12} opacity={0.6} />)}
									{Array.from({length: 18}).map((_, i) => <line key={'h' + i} x1={200} y1={1000 + i * 50} x2={1100} y2={1000 + i * 50} stroke="#fff2dc" strokeWidth={6} opacity={0.5} />)}
								</g>
								<path d={d} fill="none" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
							</g>
						);
					})()}
					<SofaFront x={540} seatY={1600} w={860} />
				</g>
			);
		},
	},
	/* 36. Вика смотрит. И почему-то улыбается. */
	{
		t0: L(36) - 0.15,
		cam: (lt) => [VS + 30, 1050, kf(lt, [[0, 1.9], [2.6, 2.05]])],
		draw: (t) => living(t, {night: 1, vikaId: 'vetK', flash: true, vika: {expr: t > WS(36, 2) ? 'blush' : 'calm', look: 0.9, tilt: 8, reachR: [160, 380], reachL: [-200, 1350]}}),
		over: (t) => <Hearts x={540} y={720} t={t} at={WS(36, 3)} n={4} />,
	},
	/* 37. В тетради Кирилла на полях её профиль. Много раз. */
	{
		t0: L(37) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <g transform={`translate(540 960) scale(${1 + 0.06 * ramp(t, L(37), LE(37))}) translate(-540 -960)`}><ProfilePage t={t} /></g>,
	},
	/* 38. Вика видит. И делает вид, что не видела. */
	{
		t0: L(38) - 0.15,
		cam: (lt) => [VS + 30, 1050, kf(lt, [[0, 1.95], [2.2, 2.05]])],
		draw: (t) => {
			const away = t > WS(38, 2);
			return living(t, {night: 1, vikaId: 'vetK', flash: true, vika: {expr: away ? 'blush' : 'shock', look: away ? -0.9 : 0.8, tilt: away ? -10 : 4, mouth: away ? 0.2 : 0.3, reachR: away ? [160, 360] : [200, 1350]} as Partial<FP>});
		},
		over: (t) => t > WS(38, 2) ? <Tx x={760} y={620 - ((t * 30) % 40)} s={60} c="#fffaf2">♪</Tx> : null,
	},
	/* 39. Однажды она сама ставит перед ним чай. */
	{
		t0: L(39) - 0.15,
		cam: (lt) => [660, 1120, kf(lt, [[0, 1.3], [2.2, 1.38]])],
		draw: (t) => {
			const put = L(39) + 1.5;
			const vF = FP_('vetK', 640, G, t);
			const spot: V2 = [KS - 230, TY + 2];
			const r = t < put ? reachTo(vF, 1, lerp2([700, 1150], [spot[0], spot[1] - 40], ramp(t, L(39), put))) : [200, 1300] as V2;
			return living(t, {night: 1, vikaId: 'vetK', flash: true, mug: t >= put, vikaStand: true,
				vika: {x: 640, expr: 'blush', look: 0.8, walk: stepPh(t, L(39) - 0.2, L(39) + 0.6), reachR: r, holdR: t < put ? {node: <g transform="translate(0 40)"><Mug t={t} /></g>, grip: 'cup', w: 30} : undefined, reachL: [-200, 1300]} as Partial<FP>,
				kir: {expr: 'shock', look: -0.6}});
		},
	},
	/* 40. Вика: «С сахаром. Как ты любишь.» */
	{
		t0: L(40) - 0.15,
		cam: (lt) => [640, 980, kf(lt, [[0, 1.9], [1.6, 2.0]])],
		draw: (t) => living(t, {night: 1, vikaId: 'vetK', flash: true, mug: true, vikaStand: true, vika: {x: 640, expr: 'blush', look: -0.6, tilt: -6, reachR: [80, 1200], reachL: [-80, 1200]} as Partial<FP>}),
	},
	/* 41. Кирилл: «Откуда ты знаешь?» */
	{
		t0: L(41) - 0.15,
		cam: (lt) => [KS - 30, 1040, kf(lt, [[0, 2.0], [1.2, 2.1]])],
		draw: (t) => living(t, {night: 1, vikaId: 'vetK', flash: true, vikaStand: true, vika: {x: 640} as Partial<FP>, kir: {expr: 'shock', look: -0.6, tilt: 4, reachL: [-140, 560], reachR: [160, 1150], holdL: {node: <g transform="translate(0 40)"><Mug t={t} /></g>, grip: 'cup', w: 30}}}),
	},
	/* 42. Вика: «Ты три раза просил. Я не глухая.» */
	{
		t0: L(42) - 0.15,
		cam: (lt) => [640, 1000, kf(lt, [[0, 1.85], [2.8, 1.95]])],
		draw: (t) => living(t, {night: 1, vikaId: 'vetK', flash: true, vikaStand: true, vika: {x: 640, expr: 'blush', look: -0.9, tilt: -8, ...CROSS} as Partial<FP>, kir: {expr: 'happy', look: -0.6, reachL: [-140, 560], reachR: [160, 1150], holdL: {node: <g transform="translate(0 40)"><Mug t={t} /></g>, grip: 'cup', w: 30}}}),
		over: () => <Blush x={540} y={720} w={150} />,
	},
);
/* ---------- retake: the classroom ---------- */
const BOARD = (k: number) => (
	<g>
		<Tx x={370} y={80} s={56} c="#fffaf2">ПЕРЕСДАЧА</Tx>
		{k > 0 && <g opacity={k}>
			<rect x={60} y={130} width={300} height={240} fill="#fffaf2" opacity={0.9} rx={10} />
			{[0, 1, 2, 3].map((i) => <rect key={i} x={100 + i * 64} y={330 - (60 + i * 40)} width={44} height={60 + i * 40} fill={['#f08aa8', '#7fa8dc', '#f4c94c', '#8ac48a'][i]} />)}
			<Tx x={560} y={200} s={36} c="#fffaf2">Ветрова</Tx>
			<Tx x={560} y={250} s={36} c="#fffaf2">Морозов</Tx>
		</g>}
	</g>
);
const PROFX = 970;
const classroom = (t: number, o: {board?: number; prof?: Partial<FP>; vika?: Partial<FP>; kir?: Partial<FP>; vx?: number; kx?: number; cups?: boolean}) => (
	<g>
		<Classroom t={t} board={BOARD(o.board ?? 0)} />
		<Side id="prof" x={PROFX} y={G} t={t} spk="p" sit={1} expr="calm" look={-0.6} {...o.prof} />
		<g transform="translate(0 0)"><R x={760} y={1180} w={420} h={340} f={wood} r={8} sw={8} /><rect x={780} y={1200} width={380} height={40} fill={woodSh} /><R x={820} y={1130} w={120} h={50} f="#9a7ad8" r={6} sw={5} /></g>
		<Side id="vetrova" x={o.vx ?? 300} y={G} t={t} spk="v" expr="calm" look={0.5} {...o.vika} />
		<Side id="kirH" x={o.kx ?? 560} y={G} t={t} spk="k" expr="calm" look={0.3} {...o.kir} />
		<rect x={-400} y={GY} width={1880} height={500} fill="#b08a64" />
		{Array.from({length: 22}).map((_, i) => <line key={i} x1={-400 + i * 100} y1={GY} x2={-400 + i * 100 + (i * 100 - 940) * 0.4} y2={2200} stroke="#967252" strokeWidth={4} />)}
	</g>
);
SHOTS.push(
	/* 43. День пересдачи. Тот же профессор. */
	{
		t0: L(43) - 0.15,
		cam: (lt) => [700, 1060, kf(lt, [[0, 1.1], [2.4, 1.25]])],
		draw: (t) => classroom(t, {vx: -300, kx: -100, prof: {expr: 'angry', look: -0.4, reachL: [-200, 1250], reachR: [200, 1250]}}),
		over: (t) => <Cap t={t} at={L(43)} text="ДЕНЬ ПЕРЕСДАЧИ" y={560} />,
	},
	/* 44. Кирилл несёт два стакана кофе. Очень. Медленно. */
	{
		t0: L(44) - 0.15,
		cam: (lt) => [420, 1120, kf(lt, [[0, 1.4], [3.4, 1.55]])],
		draw: (t) => {
			const kx = 240 + 220 * ramp(t, L(44), LE(44) + 0.2);
			const vF = FP_('vetrova', kx + 250, G, t);
			return classroom(t, {kx, vx: kx + 250, kir: {expr: 'angry', look: 0, walk: stepPh(t, L(44), LE(44) + 0.2, 0.9), reachL: [-260, 1250], reachR: [260, 1250], holdL: {node: CUP(t), grip: 'cup', w: 22}, holdR: {node: CUP(t), grip: 'cup', w: 22}} as Partial<FP>,
				vika: {expr: 'shock', look: -0.8, walk: stepPh(t, L(44), LE(44) + 0.2, 0.9), reachL: reachTo(vF, -1, [kx + 120, 1250 + 10 * Math.sin(t * 7)]), reachR: [200, 1300]}});
		},
		over: (t) => <Drop x={560} y={600} t={t} at={WS(44, 5)} />,
	},
	/* 45. Вика начинает. Кирилл продолжает. Как одна команда. */
	{
		t0: L(45) - 0.15,
		cam: (lt) => [520, 1000, kf(lt, [[0, 1.2], [3.4, 1.3]])],
		draw: (t) => {
			const her = t < WS(45, 2);
			return classroom(t, {board: 1, vx: 300, kx: 600,
				vika: {expr: her ? 'happy' : 'calm', look: her ? 0.2 : 0.8, reachL: her ? [-520, 500] : [-200, 1300], reachR: [200, 1300]},
				kir: {expr: her ? 'calm' : 'happy', look: her ? -0.8 : -0.2, reachL: her ? [-200, 1300] : [-560, 450], reachR: [200, 1300]}});
		},
	},
	/* 46. Профессор: «Отлично. Обоим.» */
	{
		t0: L(46) - 0.15,
		cam: (lt) => [PROFX - 40, 980, kf(lt, [[0, 1.8], [1.8, 1.9]])],
		draw: (t) => classroom(t, {board: 1, vx: 300, kx: 600, prof: {expr: 'happy', look: -0.6, reachR: [300, 500], reachL: [-200, 1250]}}),
		over: (t) => <Bang x={760} y={520} t={t} at={WS(46, 1)} text="5" c="#8ad08a" />,
	},
	/* 47. В коридоре Вика визжит. И обнимает его. */
	{
		t0: L(47) - 0.15,
		cam: (lt) => [420, 1000, kf(lt, [[0, 1.45], [2.6, 1.55]])],
		draw: (t) => {
			const hug = t > WS(47, 4) - 0.1;
			const vx = hug ? 430 : 360;
			const jump = Math.max(0, Math.sin((t - L(47)) * 9)) * 30 * (t < WS(47, 4) ? 1 : 0);
			return (
				<g>
					<UniCorridor door={0} />
					<Side id="kirH" x={560} y={G} t={t} spk="k" expr={hug ? 'blush' : 'happy'} look={-0.6} reachL={[-200, 1300]} reachR={[200, 1300]} />
					<Side id="vetrova" x={vx} y={G - jump} t={t} spk="v" expr="happy" look={0.8} tilt={hug ? 10 : 0} mouth={hug ? 0 : 0.7}
						reachL={hug ? [400, 560] : [-300, 300]} reachR={hug ? [640, 600] : [300, 300]} elbowL={hug ? [-60, 900] : undefined} elbowR={hug ? [500, 1000] : undefined} />
				</g>
			);
		},
		over: (t) => <g><Bang x={300} y={560} t={t} at={L(47) + 0.3} until={WS(47, 4)} text="ИИИ!" c="#ffc0d8" /><Hearts x={480} y={700} t={t} at={WS(47, 4)} n={6} /></g>,
	},
	/* 48. Потом резко отпускает. Оба красные. */
	{
		t0: L(48) - 0.15,
		cam: (lt) => [440, 980, kf(lt, [[0, 1.5], [2.2, 1.65]])],
		draw: (t) => {
			const vx = 430 - 110 * ramp(t, L(48), L(48) + 0.5);
			return (
				<g>
					<UniCorridor door={0} />
					<Side id="kirH" x={560} y={G} t={t} spk="k" expr="blush" look={0.8} tilt={6} reachR={[60, 260]} reachL={[-200, 1300]} />
					<Side id="vetrova" x={vx} y={G} t={t} spk="v" expr="blush" look={-0.9} tilt={-8} walk={stepPh(t, L(48), L(48) + 0.5)} {...(t > L(48) + 0.5 ? CHEEKS : {})} />
				</g>
			);
		},
		over: () => <g><Blush x={370} y={740} w={90} /><Blush x={640} y={740} w={90} /></g>,
	},
	/* 49. Вечером Кириллу приходит сообщение. С Викиного номера. */
	{
		t0: L(49) - 0.15,
		cam: (lt) => [540, 1060, kf(lt, [[0, 1.5], [3, 1.6]])],
		draw: (t) => {
			const up = L(49) + 0.6;
			return (
				<g>
					<VRoom night stain={0} lamp={0.8} />
					<Bed y={SEATB + 40} />
					<Side id="kirT" x={560} y={G} t={t} spk="k" sit={1} expr={t > WS(49, 3) ? 'shock' : 'calm'} look={t > up ? 0.3 : 0} reachR={t > up ? [200, 560] : [300, 1500]} holdR={{node: PHONE(t), grip: 'palm', w: 26}} reachL={[-200, 1400]} />
					<Blanket y={SEATB + 40} bot={G + 10} />
				</g>
			);
		},
		over: (t) => <Bang x={760} y={620} t={t} at={L(49) + 0.1} until={L(49) + 1.2} text="ДЗЫНЬ" c="#c8e4ff" />,
	},
	/* 50. Мишка (в переписке): «Это Мишка. Она сказала маме, что ты нормальный. Это значит любит.» */
	{
		t0: L(50) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: () => (
			<PhoneFrame bg="#dce6f6" time="22:14" c="#f08aa8">
				<rect x={0} y={200} width={708} height={1248} fill="#f4f0ea" />
				<ChatTop name="Вика" sub="в сети" c="#f08aa8" />
				<Bubble y={260} text={['Это Мишка 😎', 'Она сказала маме,', 'что ты нормальный.', 'Это значит любит']} time="22:14" av="В" avC="#f08aa8" />
			</PhoneFrame>
		),
	},
	/* 51. Через минуту второе. */
	{
		t0: L(51) - 0.15,
		cam: (lt) => [560, 900, kf(lt, [[0, 2.0], [1.2, 2.1]])],
		draw: (t) => (
			<g>
				<VRoom night stain={0} lamp={0.8} />
				<Bed y={SEATB + 40} />
				<Side id="kirT" x={560} y={G} t={t} spk="k" sit={1} expr="happy" look={0.2} reachR={[200, 560]} holdR={{node: PHONE(t), grip: 'palm', w: 26}} reachL={[-200, 1400]} />
				<Blanket y={SEATB + 40} bot={G + 10} />
			</g>
		),
		over: (t) => <g><Bang x={780} y={600} t={t} at={L(51) + 0.3} text="ДЗЫНЬ" c="#c8e4ff" /><Hearts x={540} y={700} t={t} at={L(51)} n={3} /></g>,
	},
	/* 52–54. chat: «Это не я писала!», three dots, «Но в субботу… ты свободен?» */
	{
		t0: L(52) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const typing = t > L(53) && t < L(54) - 0.1;
			const draft = t > L(53) ? ['', 'в суб', 'в субботу ты', '', 'Но'][Math.min(4, Math.floor((t - L(53)) * 1.6))] : '';
			return (
				<PhoneFrame bg="#dce6f6" time="22:15" c="#f08aa8">
					<rect x={0} y={200} width={708} height={1248} fill="#f4f0ea" />
					<ChatTop name="Вика" sub={typing ? 'печатает…' : 'в сети'} c="#f08aa8" />
					<Bubble y={260} text={['Это Мишка 😎', 'Она сказала маме,', 'что ты нормальный.', 'Это значит любит']} time="22:14" av="В" avC="#f08aa8" />
					<Bubble y={600} text={['ЭТО НЕ Я ПИСАЛА!!!']} time="22:15" av="В" avC="#f08aa8" op={ramp(t, L(52), L(52) + 0.2)} />
					{typing && <g transform="translate(104 760)"><R x={0} y={0} w={140} h={70} f="#fff" r={30} sw={3} />{[0, 1, 2].map((i) => <circle key={i} cx={40 + i * 30} cy={35 - 8 * Math.max(0, Math.sin(t * 8 - i))} r={9} fill="#b8a8c8" />)}</g>}
					{t > L(54) - 0.1 && <Bubble y={760} text={['Но в субботу…', 'ты свободен? 🙈']} time="22:17" av="В" avC="#f08aa8" op={ramp(t, L(54) - 0.1, L(54) + 0.2)} />}
					<rect x={0} y={1330} width={708} height={118} fill="#efe6f6" />
					<R x={30} y={1350} w={560} h={70} f="#fff" r={35} sw={3} />
					<text x={60} y={1395} fontFamily={COND} fontSize={30} fill="#8a7aa0">{t > L(53) && t < L(54) - 0.1 ? '' : 'Сообщение'}</text>
				</PhoneFrame>
			);
		},
		over: (t) => t > L(54) + 0.4 ? <Hearts x={540} y={1300} t={t} at={L(54) + 0.4} n={6} /> : null,
	},
	/* 55. end card */
	{
		t0: L(55) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#3a2a48" />
				{Array.from({length: 14}).map((_, i) => <path key={i} d={HEART} transform={`translate(${(i * 197) % 1080} ${(1920 - ((t * 120 + i * 160) % 1920))}) scale(${1.4 + (i % 3) * 0.6})`} fill="#f08aa8" opacity={0.35} />)}
				<g transform="translate(400 760) rotate(-10)"><g transform="scale(1.6)"><Cocoa t={t} /></g></g>
				<g transform="translate(680 760) rotate(10)"><g transform="scale(1.6)"><Cocoa t={t + 0.5} /></g></g>
				<Tx x={540} y={1060} s={130} c="#ffc0d8">ЧАСТЬ 2?</Tx>
			</g>
		),
	},
);

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

/* subtitles: narrator white, Vika pink, Kirill light blue, Mishka orange, professor lilac */
type SW = {text: string; start: number; end: number; c: string};
const SPK_C: Record<string, string> = {v: '#ffb8d2', k: '#a8d4ff', m: '#ffc08a', p: '#d8c8f0', n: '#fffbee'};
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
const HOT: Record<string, string> = {кофе: '#e8b07a', блузку: '#e8b07a', гаснет: '#ff6a7a', неуд: '#ff6a7a', вдвоём: '#ffd27a', влюблён: '#ff8aa8', космонавта: '#a8d4ff', флешку: '#a8d4ff', профиль: '#ff8aa8', улыбается: '#ff8aa8', чай: '#ffd27a', обнимает: '#ff8aa8', красные: '#ff8aa8'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0 || t >= L(55) - 0.1) return null;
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

export const Peres1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/peres1.wav')} />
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
