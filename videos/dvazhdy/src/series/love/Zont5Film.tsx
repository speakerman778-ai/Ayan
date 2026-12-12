import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './zont5_words.json';
import {Classroom, ClassDesk, Lockers} from './Zont2Sets';
import {GirlBust} from './AnimeGirl';
import {Bubble, ChatTop, GY, HEART, OL, Phone, PhoneFrame, R, STAR, Tx, Cocoa, Canteen, CanteenTable, Corridor, Yard, Note, BagHeld} from './ZontSets';

/* «Один зонт», серия 5 «Правда». Рассказчик Kup; Даша d, Тим t, Лёва l, Полина p. */
export const ZONT5_SECONDS = data.total;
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
const IMPACTS: [number, number][] = [[L(34) + 0.05, 0.3], [LE(0) + 0.05, 0.15]];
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

/* ================= «Один зонт» 5 ================= */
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



/* ================= «Один зонт» 5: props and sets ================= */
const PHONE = (t: number, c = '#c9b6ea') => <g transform="scale(1.1)"><Phone c={c} t={t} scr="chat" /></g>;
const D5 = 'dashaSch' as CastId, T5 = 'timSch' as CastId;
const rnd5 = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const NUM = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const CONF = ['#f2607a', '#f4c94c', '#7fd0b8', '#9ac0e8', '#c9b6ea', '#ff9a5a'];
/* confetti falling over the whole frame */
const Confetti: React.FC<{t: number; n?: number; from?: number}> = ({t, n = 90, from = 0}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const sp = 160 + rnd5(i + 3) * 260;
			const y = ((rnd5(i + 7) * 2200 + (t - from) * sp) % 2200) - 200;
			const x = rnd5(i) * 1080 + Math.sin(t * 2 + i) * 30;
			const r = t * (90 + rnd5(i + 1) * 240) + i * 40;
			return <rect key={i} x={-9} y={-5} width={18} height={10} rx={2} fill={CONF[i % 6]} transform={`translate(${x} ${y}) rotate(${r}) scale(${1 + rnd5(i + 9)}, ${Math.abs(Math.cos(r / 30)) + 0.2})`} />;
		})}
	</g>
);
const Balloon: React.FC<{x: number; y: number; c: string; t: number; k?: number}> = ({x, y, c, t, k = 1}) => {
	const dx = Math.sin(t * 1.3 + x) * 10, dy = Math.sin(t * 1.7 + y) * 12;
	return (
		<g transform={`translate(${x + dx} ${y + dy}) scale(${k})`}>
			<path d={`M 0 90 Q ${-dx} 200 ${dx * 2} 320`} stroke={OL} strokeWidth={4} fill="none" />
			<ellipse cx={0} cy={0} rx={74} ry={90} fill={c} stroke={OL} strokeWidth={6} />
			<path d="M -8 88 L 8 88 L 0 100 Z" fill={c} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<ellipse cx={-26} cy={-34} rx={16} ry={26} fill="#fff" opacity={0.5} transform="rotate(20 -26 -34)" />
		</g>
	);
};
const Garland: React.FC<{y: number; t: number}> = ({y, t}) => (
	<g>
		<path d={`M -20 ${y} Q 540 ${y + 120} 1100 ${y}`} stroke={OL} strokeWidth={5} fill="none" />
		{Array.from({length: 11}).map((_, i) => {
			const x = i * 108 + 20;
			const yy = y + 120 * 4 * ((x + 20) / 1120) * (1 - (x + 20) / 1120) * 0.5 + 6;
			return <path key={i} d="M -34 0 L 34 0 L 0 62 Z" fill={CONF[i % 6]} stroke={OL} strokeWidth={4} strokeLinejoin="round" transform={`translate(${x} ${yy}) rotate(${Math.sin(t * 2 + i) * 6})`} />;
		})}
	</g>
);
/* bright celebration room for the 6661 greeting */
const PartySet: React.FC<{t: number}> = ({t}) => (
	<g>
		<defs>
			<radialGradient id="pty" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#fff2c8" /><stop offset="0.55" stopColor="#ffc8d8" /><stop offset="1" stopColor="#d8b8f0" /></radialGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#pty)" />
		<g transform={`translate(540 760) rotate(${t * 8})`} opacity={0.35}>
			{Array.from({length: 16}).map((_, i) => <path key={i} d="M 0 0 L -90 -1400 L 90 -1400 Z" fill="#fff" transform={`rotate(${i * 22.5})`} />)}
		</g>
		<Garland y={60} t={t} />
		<Garland y={250} t={t + 1} />
		<Balloon x={110} y={620} c="#f2607a" t={t} />
		<Balloon x={250} y={420} c="#f4c94c" t={t} k={0.8} />
		<Balloon x={960} y={560} c="#7fd0b8" t={t} />
		<Balloon x={830} y={380} c="#c9b6ea" t={t} k={0.85} />
		<Balloon x={990} y={1000} c="#9ac0e8" t={t} k={0.9} />
		<Balloon x={80} y={1060} c="#ff9a5a" t={t} k={0.9} />
	</g>
);
/* party hat on the bust head (bust origin / scale), follows the head tilt */
const PartyHat: React.FC<{x: number; y: number; s: number; tilt: number}> = ({x, y, s, tilt}) => (
	<g transform={`rotate(${tilt} ${x} ${y + 290 * s}) translate(${x + 120 * s} ${y - 690 * s}) rotate(18) scale(${s})`}>
		<path d="M -170 40 L 0 -420 L 170 40 Q 0 90 -170 40 Z" fill="#f2607a" stroke={OL} strokeWidth={18} strokeLinejoin="round" />
		<path d="M -110 -120 L 110 -120 M -60 -260 L 60 -260" stroke="#fff2a8" strokeWidth={34} />
		{[[-90, -30], [40, -190], [70, 0]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={20} fill="#7fd0b8" />)}
		<circle cx={0} cy={-430} r={52} fill="#f4c94c" stroke={OL} strokeWidth={14} />
		<path d="M -170 40 Q 0 90 170 40" stroke="#fffaf2" strokeWidth={30} fill="none" />
	</g>
);
/* subscriber counter + progress to 10 000 */
const Counter: React.FC<{t: number; a: number; b: number; bar: number}> = ({t, a, b, bar}) => {
	const k = kf(t, [[a, 0], [b, 1, 'out']]);
	const v = 6661 * k;
	const pb = ramp(t, bar, bar + 0.8);
	const pop = 1 + 0.08 * Math.max(0, Math.sin((t - b) * 10)) * Math.exp(-Math.max(0, t - b) * 3);
	return (
		<g>
			<g transform={`translate(540 200) scale(${pop})`}>
				<rect x={-330} y={-110} width={660} height={190} rx={40} fill="#2a1c28" opacity={0.85} />
				<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={140} fill="#fff2a8" stroke={OL} strokeWidth={10} paintOrder="stroke">{NUM(v)}</text>
				<text x={0} y={-62} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#ffb8d2">ПОДПИСЧИКОВ</text>
			</g>
			{pb > 0 && (
				<g opacity={pb} transform="translate(540 370)">
					<rect x={-400} y={-26} width={800} height={52} rx={26} fill="#fffaf2" stroke={OL} strokeWidth={6} />
					<rect x={-394} y={-20} width={788 * 0.6661 * pb} height={40} rx={20} fill="#f2607a" />
					<text x={0} y={78} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={48} fill="#2a1c28">ДО 10 000 — ОСТАЛОСЬ 3 339</text>
				</g>
			)}
		</g>
	);
};
/* school front on 1 September */
const SchoolFront: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#bfe0f4" />
		<circle cx={900} cy={200} r={80} fill="#fff2a8" opacity={0.9} />
		<R x={-10} y={300} w={1100} h={GY - 300} f="#f0c8a0" />
		{Array.from({length: 3}).map((_, r) => Array.from({length: 5}).map((_, c) => (
			<g key={`${r}${c}`}>
				<R x={30 + c * 210} y={380 + r * 250} w={150} h={180} f="#cfe4f4" r={6} />
				<line x1={105 + c * 210} y1={380 + r * 250} x2={105 + c * 210} y2={560 + r * 250} stroke={OL} strokeWidth={5} />
				<R x={22 + c * 210} y={556 + r * 250} w={166} h={14} f="#fffaf2" sw={3} />
			</g>
		)))}
		<R x={300} y={240} w={480} h={100} f="#fffaf2" r={14} />
		<Tx x={540} y={310} s={60}>ШКОЛА № 7</Tx>
		<R x={380} y={1150} w={320} h={GY - 1150} f="#c99c78" />
		<R x={400} y={1170} w={130} h={GY - 1180} f="#e0b890" sw={4} />
		<R x={550} y={1170} w={130} h={GY - 1180} f="#e0b890" sw={4} />
		<g transform={`rotate(${Math.sin(t * 1.5) * 1.5} 540 1080)`}>
			<path d="M 200 1040 Q 540 1110 880 1040 L 880 1110 Q 540 1180 200 1110 Z" fill="#f2607a" stroke={OL} strokeWidth={6} />
			<Tx x={540} y={1120} s={52} c="#fffaf2">1 СЕНТЯБРЯ</Tx>
		</g>
		<Balloon x={150} y={1000} c="#f4c94c" t={t} k={0.8} />
		<Balloon x={250} y={930} c="#9ac0e8" t={t} k={0.7} />
		<Balloon x={930} y={980} c="#f2607a" t={t} k={0.8} />
		<R x={-10} y={GY} w={1100} h={400} f="#b8b0a8" />
		{Array.from({length: 7}).map((_, i) => <line key={i} x1={i * 180} y1={GY} x2={i * 180 - 80} y2={1920} stroke="#a49c94" strokeWidth={4} />)}
	</g>
);
/* round bush (drawn over the figures behind it) */
const Bush: React.FC<{x: number; y: number; w: number; t: number; shake?: number}> = ({x, y, w, t, shake = 0}) => {
	const sh = shake * Math.sin(t * 40) * 6;
	return (
		<g transform={`translate(${x + sh} ${y})`}>
			{[-0.42, -0.14, 0.14, 0.42].map((k, i) => <circle key={i} cx={k * w} cy={-w * 0.28 - (i % 2) * 40} r={w * 0.3} fill={i % 2 ? '#5aa060' : '#4e9256'} stroke={OL} strokeWidth={6} />)}
			<rect x={-w * 0.62} y={-w * 0.3} width={w * 1.24} height={w * 0.3} fill="#4e9256" />
			<path d={`M ${-w * 0.62} 0 L ${w * 0.62} 0`} stroke={OL} strokeWidth={6} />
			{Array.from({length: 9}).map((_, i) => <path key={i} d="M 0 0 q 12 -18 24 0 q -12 10 -24 0 Z" fill="#7cc07a" transform={`translate(${(rnd5(i) - 0.5) * w * 1.1} ${-rnd5(i + 4) * w * 0.55}) rotate(${rnd5(i + 2) * 180})`} />)}
		</g>
	);
};
/* notebook page (screen insert) */
const NotePage: React.FC<{children: React.ReactNode; t: number}> = ({children, t}) => (
	<g>
		<rect width={1080} height={1920} fill="#d8c4a8" />
		<g transform={`rotate(${-2 + Math.sin(t) * 0.3} 540 900)`}>
			<rect x={150} y={250} width={800} height={1180} rx={16} fill="#fffdf6" stroke={OL} strokeWidth={8} />
			{Array.from({length: 18}).map((_, i) => <line key={i} x1={170} y1={360 + i * 60} x2={930} y2={360 + i * 60} stroke="#bcd4ec" strokeWidth={3} />)}
			<line x1={260} y1={260} x2={260} y2={1420} stroke="#f0a0a8" strokeWidth={4} />
			{Array.from({length: 9}).map((_, i) => <circle key={i} cx={190} cy={320 + i * 130} r={14} fill="#d8c4a8" stroke={OL} strokeWidth={4} />)}
			{children}
		</g>
	</g>
);
/* handwriting that writes itself on as the pen moves (k 0..1) */
const Hand$ = ({x, y, text, k, s = 64, c = '#3a4a9a'}: {x: number; y: number; text: string; k: number; s?: number; c?: string}) => {
	const n = Math.floor(text.length * clamp(k));
	return <text x={x} y={y} fontFamily="'Comic Sans MS', 'Marker Felt', cursive" fontWeight={700} fontSize={s} fill={c}>{text.slice(0, n)}</text>;
};
/* pen in a hand (screen insert): tip at (x, y) */
const PenHand: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`} strokeLinejoin="round" strokeLinecap="round">
		{/* sleeve and back of the hand, below-right of the pen */}
		<path d="M 150 10 L 420 150 L 380 250 L 110 100 Z" fill="#d8ccf0" stroke={OL} strokeWidth={6} />
		<path d="M 60 -30 C 80 -80 150 -90 190 -50 C 220 -20 210 40 170 70 C 130 100 70 90 50 50 C 40 25 45 0 60 -30 Z" fill={SKIN} stroke={OL} strokeWidth={6} />
		{/* curled ring and little fingers resting on the paper */}
		<path d="M 70 40 C 50 50 50 80 75 88 C 100 94 120 80 118 62" fill={SKIN} stroke={OL} strokeWidth={5} />
		{/* the pen: tip on the paper, body rising up-right through the grip */}
		<path d="M 0 0 L 22 -10 L 190 -270 L 166 -286 L -2 -26 Z" fill="#5a86c8" stroke={OL} strokeWidth={6} />
		<path d="M 0 0 L 22 -10 L 8 -26 Z" fill={OL} />
		<path d="M 166 -286 L 190 -270 L 206 -294 L 182 -310 Z" fill="#2f4f86" stroke={OL} strokeWidth={5} />
		{/* index finger lying along the pen, thumb pinching from the side */}
		<path d="M 128 -96 C 100 -100 60 -76 34 -44 C 24 -30 36 -18 50 -26 C 80 -46 112 -62 140 -66 Z" fill={SKIN} stroke={OL} strokeWidth={5} />
		<path d="M 92 -40 C 70 -46 50 -40 40 -24 C 34 -12 46 -4 58 -10 C 72 -16 86 -16 98 -14 Z" fill={SKIN} stroke={OL} strokeWidth={5} />
		<path d="M 150 -40 Q 170 -30 176 -10" stroke={OL} strokeWidth={4} fill="none" />
	</g>
);
/* the drawing: a girl in a puddle by a fallen bike, pencil sketch */
const Sketch: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`} stroke="#3a3440" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
		<rect x={-200} y={-150} width={400} height={300} fill="#fffdf6" stroke={OL} strokeWidth={6} />
		<ellipse cx={0} cy={90} rx={160} ry={34} fill="#cfe0f0" />
		<circle cx={-80} cy={70} r={46} /><circle cx={80} cy={78} r={46} /><path d="M -80 70 L -10 20 L 80 78 M -10 20 L 30 -10 L 50 -10" />
		<circle cx={0} cy={-56} r={34} fill="#fffdf6" /><path d="M -26 -78 q 26 -20 52 0 M -34 -60 L -60 -10 M 34 -60 L 60 -10" />
		<path d="M -6 -20 L -30 60 L 30 60 L 6 -20 M -30 30 L -70 10 M 30 30 L 70 50" />
		<path d="M -12 -60 q 4 6 8 0 M 8 -60 q 4 6 8 0 M -8 -40 q 8 -6 16 0" />
		<path d="M -150 -110 L -140 -90 M 140 -120 L 150 -100 M 120 100 l 20 -14 M -130 110 l -18 -12" stroke="#7ab0d8" />
		<text x={110} y={-110} fontFamily="'Comic Sans MS', cursive" fontSize={26} fill="#f2607a" stroke="none">♥</text>
	</g>
);
const Paper: React.FC<{rot?: number}> = ({rot = 0}) => (
	<g transform={`rotate(${rot})`}><rect x={-34} y={-24} width={68} height={48} fill="#fffdf6" stroke={OL} strokeWidth={4} /><path d="M -22 -10 L 20 -10 M -22 2 L 14 2 M -22 14 L 18 14" stroke="#9aaccc" strokeWidth={3} /></g>
);
const Book: React.FC = () => (
	<g><path d="M -60 -40 L 0 -30 L 60 -40 L 60 40 L 0 50 L -60 40 Z" fill="#f4efe6" stroke={OL} strokeWidth={5} strokeLinejoin="round" /><line x1={0} y1={-30} x2={0} y2={50} stroke={OL} strokeWidth={4} /><path d="M -50 -20 L -10 -16 M -50 -4 L -10 0 M 10 -16 L 50 -20 M 10 0 L 50 -4" stroke="#b8b0a4" strokeWidth={3} /></g>
);
/* the school radio room. on = red lamp «В ЭФИРЕ» lit */
const RadioRoom: React.FC<{t: number; on: number}> = ({t, on}) => (
	<g>
		<rect width={1080} height={1920} fill="#5a6488" />
		{Array.from({length: 8}).map((_, r) => Array.from({length: 7}).map((_, c) => (
			<g key={`${r}${c}`}>
				<rect x={20 + c * 150} y={120 + r * 150} width={130} height={130} rx={10} fill={(r + c) % 2 ? '#6c76a0' : '#646e96'} stroke="#3e4668" strokeWidth={4} />
				{[0, 1, 2].map((k) => <line key={k} x1={36 + c * 150} y1={150 + r * 150 + k * 36} x2={134 + c * 150} y2={150 + r * 150 + k * 36} stroke="#56608a" strokeWidth={6} />)}
			</g>
		)))}
		{/* door with the lamp */}
		<R x={760} y={600} w={280} h={GY - 600} f="#8a6a52" />
		<R x={780} y={620} w={240} h={GY - 630} f="#a07e62" sw={4} />
		<R x={970} y={1150} w={36} h={60} f="#e0c878" r={8} sw={4} />
		<g transform="translate(900 470)">
			{on > 0 && <circle cx={0} cy={0} r={170 * on} fill="#ff4a4a" opacity={0.25 * on * (0.8 + 0.2 * Math.sin(t * 6))} />}
			<rect x={-150} y={-56} width={300} height={112} rx={20} fill={on > 0.5 ? '#ff4a4a' : '#7a3a3a'} stroke={OL} strokeWidth={8} />
			<text x={0} y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={62} fill={on > 0.5 ? '#fffaf2' : '#c08a8a'}>В ЭФИРЕ</text>
		</g>
		{/* poster + shelf with records */}
		<g transform="rotate(-3 220 420)"><R x={90} y={260} w={270} h={330} f="#fff2a8" sw={6} /><Tx x={225} y={340} s={38}>РАДИО</Tx><Tx x={225} y={390} s={34}>«ПЕРЕМЕНА»</Tx><circle cx={225} cy={490} r={60} fill="#f2607a" stroke={OL} strokeWidth={5} /><circle cx={225} cy={490} r={16} fill="#fff2a8" stroke={OL} strokeWidth={4} /></g>
		<R x={430} y={330} w={280} h={22} f="#c99c78" />
		{Array.from({length: 6}).map((_, i) => <rect key={i} x={440 + i * 44} y={200} width={34} height={130} fill={CONF[i]} stroke={OL} strokeWidth={4} />)}
		<R x={-10} y={GY} w={1100} h={400} f="#3e4668" />
	</g>
);
/* console in front of them (hides the legs); btn = red button pressed 0..1 */
const ConsoleFront: React.FC<{t: number; btn: number; on: number}> = ({t, btn, on}) => (
	<g>
		<path d="M -20 1400 L 1100 1400 L 1100 1920 L -20 1920 Z" fill="#3a3e50" stroke={OL} strokeWidth={8} />
		<path d="M -20 1380 L 1100 1380 L 1100 1440 L -20 1440 Z" fill="#5a607a" stroke={OL} strokeWidth={8} />
		{Array.from({length: 8}).map((_, i) => (
			<g key={i}>
				<rect x={430 + i * 72} y={1470} width={16} height={190} rx={8} fill="#22252f" />
				<rect x={418 + i * 72} y={1500 + 120 * rnd5(i) + Math.sin(t * 2 + i) * (on ? 20 : 0)} width={40} height={30} rx={6} fill="#d8dce8" stroke={OL} strokeWidth={4} />
			</g>
		))}
		{Array.from({length: 10}).map((_, i) => <rect key={i} x={430 + i * 56} y={1700} width={40} height={20} rx={4} fill={on && i < 3 + 5 * Math.abs(Math.sin(t * 7 + i)) ? (i > 7 ? '#ff5a5a' : '#7fe08a') : '#2a2e3a'} />)}
		{/* the big red button */}
		<g transform={`translate(210 ${1388 + btn * 10})`}>
			<ellipse cx={0} cy={22} rx={86} ry={28} fill="#22252f" stroke={OL} strokeWidth={6} />
			<path d={`M -66 ${16 - (1 - btn) * 26} L -66 20 Q 0 46 66 20 L 66 ${16 - (1 - btn) * 26} Z`} fill="#b82a3a" stroke={OL} strokeWidth={6} />
			<ellipse cx={0} cy={16 - (1 - btn) * 26} rx={66} ry={22} fill={on > 0.5 ? '#ff6a6a' : '#e23a4a'} stroke={OL} strokeWidth={6} />
		</g>
		<Tx x={210} y={1500} s={30} c="#c8ccda">ЭФИР</Tx>
		{/* microphones on goosenecks */}
		{[[440, 1160], [700, 1150]].map(([x, top], i) => (
			<g key={i}>
				<path d={`M ${x} 1390 C ${x} 1300 ${x + (i ? -40 : 40)} 1250 ${x + (i ? -60 : 60)} ${top + 60}`} stroke="#22252f" strokeWidth={12} fill="none" />
				<rect x={x + (i ? -60 : 60) - 32} y={top - 40} width={64} height={110} rx={32} fill="#8a90a8" stroke={OL} strokeWidth={6} />
				{[0, 1, 2].map((k) => <line key={k} x1={x + (i ? -60 : 60) - 22} y1={top - 10 + k * 22} x2={x + (i ? -60 : 60) + 22} y2={top - 10 + k * 22} stroke="#5a6078" strokeWidth={4} />)}
			</g>
		))}
	</g>
);
/* loudspeaker on a wall; on = sound waves */
const Speaker: React.FC<{x: number; y: number; t: number; on: number}> = ({x, y, t, on}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -60 -50 L 30 -80 L 30 80 L -60 50 Z" fill="#c8ccd8" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<ellipse cx={30} cy={0} rx={22} ry={80} fill="#9aa0b4" stroke={OL} strokeWidth={6} />
		{on > 0 && [0, 1, 2].map((k) => {
			const ph = ((t * 1.6 + k / 3) % 1);
			return <path key={k} d={`M ${-80 - ph * 120} -50 Q ${-110 - ph * 140} 0 ${-80 - ph * 120} 50`} stroke="#2a1c28" strokeWidth={8} fill="none" opacity={on * (1 - ph)} strokeLinecap="round" />;
		})}
	</g>
);
/* the bus photo for the class chat: two heads, hers on his shoulder */
const BusPhoto: React.FC = () => (
	<g>
		<rect x={0} y={0} width={420} height={300} rx={16} fill="#cfe4f4" />
		<rect x={20} y={20} width={380} height={130} rx={10} fill="#a8d8a0" />
		<path d="M 20 100 Q 120 70 220 100 T 400 90 L 400 150 L 20 150 Z" fill="#8cc070" />
		<rect x={0} y={180} width={420} height={120} fill="#5a86c8" />
		<circle cx={260} cy={180} r={62} fill="#c99050" stroke={OL} strokeWidth={4} />
		<circle cx={260} cy={196} r={44} fill={SKIN} stroke={OL} strokeWidth={4} />
		<path d="M 240 196 q 8 6 16 0 M 270 196 q 8 6 16 0" stroke={OL} strokeWidth={4} fill="none" />
		<g transform="rotate(-22 170 210)">
			<circle cx={170} cy={196} r={60} fill="#8a6ca6" stroke={OL} strokeWidth={4} />
			<circle cx={170} cy={212} r={42} fill={SKIN} stroke={OL} strokeWidth={4} />
			<path d="M 150 212 q 8 6 16 0 M 178 212 q 8 6 16 0" stroke={OL} strokeWidth={4} fill="none" />
		</g>
		<text x={360} y={60} fontSize={40} fill="#f2607a">♥</text>
	</g>
);

/* ================= positions ================= */
const DX = 340, TX = 730; // two-shots: Dasha left, Tim right
const RD = 300, RT = 760; // radio room

/* the speaker's pose during a line: hands in a small gesture while speaking */
const gest = (who: 'girl' | 'boy', t: number, k = 1): Partial<FP> => ({reachR: [who === 'girl' ? 420 : 460, 1050 - 140 * k + 40 * Math.sin(t * 4)]});

/* ================= shots ================= */
const two = (t: number, de: string, te: string, p: {dl?: number; tl?: number; dp?: Partial<FP>; tp?: Partial<FP>; dt?: number; tt?: number} = {}) => (
	<g>
		<Side id={D5} x={DX} y={G} t={t} spk="d" expr={de} look={p.dl ?? 0.8} tilt={p.dt ?? 0} {...p.dp} />
		<Side id={T5} x={TX} y={G} t={t} spk="t" expr={te} look={p.tl ?? -0.8} tilt={p.tt ?? 0} {...p.tp} />
	</g>
);
const exprD0 = (t: number) => (t < WS(0, 8) ? 'joy' : t < WS(0, 13) ? 'starry' : t < WS(0, 23) ? 'excited' : 'joy');
const SHOTS: Shot[] = [
	/* 0. Даша: празднуем 6661 */
	{
		t0: 0,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const tilt = Math.sin(t * 2.2) * 5 + (talking(t, 'd') ? Math.sin(t * 5.5) * 3 : 0);
			const k = kf(t, [[0, 0.88], [0.4, 1, 'out']]);
			return (
				<g>
					<PartySet t={t} />
					<g transform={`translate(540 1250) scale(${k}) translate(-540 -1250)`}>
						<GirlBust x={540} y={1180} s={0.8} expr={exprD0(t) as 'joy'} t={t} mouth={mouthAt(t, 'd')} speak={talking(t, 'd')} tilt={tilt} look={Math.sin(t * 0.9) * 0.3} />
						<PartyHat x={540} y={1180} s={0.8} tilt={tilt} />
					</g>
					<Confetti t={t} />
					<Counter t={t} a={WS(0, 2)} b={WE(0, 7)} bar={WS(0, 13)} />
				</g>
			);
		},
	},
	/* 1a. Город. Первое сентября. — school front */
	{
		t0: L(1) - 0.2,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.0], [2.4, 1.08]])],
		draw: (t) => (
			<g>
				<SchoolFront t={t} />
				<Side id="sonya" x={150} y={G - 40} s={0.2} t={t} expr="happy" look={0.4} />
				<Side id="kolya" x={930} y={G - 40} s={0.2} t={t} expr="calm" look={-0.4} />
				<Side id={D5} x={DX + 40} y={G} t={t} spk="d" expr="calm" look={0.8} />
				<Side id={T5} x={TX - 20} y={G} t={t} spk="t" expr="calm" look={-0.6} />
				<Side id="lyova" x={DX - 150} y={G + 40} t={t} spk="l" expr="excited" look={0.6} reachR={[260, 1100]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 40}} />
			</g>
		),
		over: (t) => <Cap t={t} at={L(1) + 0.1} until={WS(1, 4) - 0.1} text="1 СЕНТЯБРЯ" y={330} />,
	},
	/* 1b. Фото из автобуса уже в чате класса. — phone */
	{
		t0: WS(1, 4) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const ph = ramp(t, WS(1, 4), WS(1, 4) + 0.5);
			return (
				<PhoneFrame time="08:12" tilt={-2}>
					<rect width={708} height={1448} fill="#f2ecf6" />
					<ChatTop name="9 «А»" sub="28 участников" />
					<Bubble y={240} text={['Всех с первым', 'сентября!']} av="К" avC="#8ac48a" time="07:58" />
					<g opacity={ph} transform={`translate(0 ${(1 - ph) * 60})`}>
						<g transform="translate(104 520)"><rect x={-10} y={-60} width={460} height={380} rx={30} fill="#fff" stroke={OL} strokeWidth={3} /><Tx x={10} y={-20} s={30} a="start" c="#c9a020">Лёва</Tx><g transform="translate(10 0)"><BusPhoto /></g></g>
						<circle cx={58} cy={820} r={32} fill="#f6d06a" stroke={OL} strokeWidth={3} /><Tx x={58} y={832} s={30} c="#fffaf2">Л</Tx>
					</g>
				</PhoneFrame>
			);
		},
	},
	/* 2. Лёва: «Я не хотел! Оно само отправилось!» — corridor, Dasha looms */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [560, 1250, kf(lt, [[0, 1.3], [2.6, 1.38]])],
		draw: (t) => (
			<g>
				<Corridor sign="9 «А»" />
				<Side id={D5} x={330} y={G} t={t} spk="d" expr="rage" look={0.9} {...CROSS} lean={4} />
				<Side id="lyova" x={720} y={G} t={t} spk="l" expr={t < WS(2, 3) ? 'panic' : 'caught'} look={-0.9} lean={-6 * ramp(t, L(2), L(2) + 0.3)}
					reachL={[-200, 900 + 40 * Math.sin(t * 9)]} reachR={[240, 1050]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 40}} />
			</g>
		),
	},
	/* 3. Под фото сорок сердечек. И вопрос: «Вы встречаетесь?» */
	{
		t0: L(3) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const hearts = Math.round(40 * ramp(t, WS(3, 1), WE(3, 3)));
			const q = ramp(t, WS(3, 5), WS(3, 5) + 0.4);
			return (
				<PhoneFrame time="08:13" tilt={2}>
					<rect width={708} height={1448} fill="#f2ecf6" />
					<ChatTop name="9 «А»" sub="28 участников" />
					<g transform="translate(104 300)"><rect x={-10} y={-60} width={460} height={380} rx={30} fill="#fff" stroke={OL} strokeWidth={3} /><Tx x={10} y={-20} s={30} a="start" c="#c9a020">Лёва</Tx><g transform="translate(10 0)"><BusPhoto /></g></g>
					<circle cx={58} cy={600} r={32} fill="#f6d06a" stroke={OL} strokeWidth={3} /><Tx x={58} y={612} s={30} c="#fffaf2">Л</Tx>
					<g transform={`translate(120 650) scale(${1 + 0.15 * Math.abs(Math.sin(t * 8)) * (hearts < 40 ? 1 : 0)})`}>
						<rect x={0} y={0} width={170} height={64} rx={32} fill="#ffe0ea" stroke={OL} strokeWidth={3} />
						<path d={HEART} transform="translate(44 40) scale(1.2)" fill="#f2607a" />
						<Tx x={120} y={46} s={38}>{String(hearts)}</Tx>
					</g>
					<g opacity={q} transform={`translate(0 ${(1 - q) * 40})`}>
						<Bubble y={780} text={['Вы встречаетесь?? 👀']} av="С" avC="#f4a8b8" time="08:13" />
					</g>
				</PhoneFrame>
			);
		},
	},
	/* 4-6. «Нет!» — «Пока нет.» — «Что значит «пока»?!» */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [540, 1180, kf(lt, [[0, 1.22], [3, 1.28]])],
		draw: (t) => {
			const dE = t < L(5) ? 'blush' : t < L(6) - 0.1 ? 'stunned' : 'panic';
			return (
				<g>
					<Corridor sign="9 «А»" />
					{two(t, dE, t < L(5) - 0.1 ? 'calm' : 'cocky', {
						dp: t < L(5) ? {reachL: [-420, 760 + 50 * Math.sin(t * 14)], reachR: [420, 760 + 50 * Math.sin(t * 14 + 1)]} : t > L(6) - 0.1 ? {reachL: [-200, 300], reachR: [200, 300], elbowL: [-420, 1000], elbowR: [420, 1000]} : {},
						tp: {reachL: [-330, 1350], reachR: [330, 1350]}, tt: t > L(5) ? -8 : 0, dt: t > L(6) ? 6 : 0,
					})}
				</g>
			);
		},
		over: (t) => <Bang x={330} y={520} t={t} at={L(6)} until={LE(6) + 0.3} text="?!" />,
	},
	/* 7. Даша решает узнать, кто эта «другая». Список подозреваемых. — notebook */
	{
		t0: L(7) - 0.2,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const k1 = ramp(t, L(7) + 1.0, WS(7, 6)), k2 = ramp(t, WS(7, 6), LE(7));
			const pen: V2 = k2 > 0 && k2 < 1 ? [300 + 560 * k2, 560] : k1 < 1 ? [300 + 500 * k1, 440] : [860, 560];
			return (
				<NotePage t={t}>
					<Hand$ x={290} y={440} text="Кто «другая»?" k={k1} s={72} c="#c83a5a" />
					<Hand$ x={290} y={560} text="ПОДОЗРЕВАЕМЫЕ:" k={k2} s={60} />
					<Hand$ x={290} y={680} text="1." k={k2 * 3} s={60} />
					<Hand$ x={290} y={800} text="2." k={k2 * 2} s={60} />
					<PenHand x={pen[0]} y={pen[1] - 40 * (1 - ramp(t, L(7) + 0.6, L(7) + 1.0)) + (k1 > 0 ? Math.sin(t * 30) * 4 : 0)} />
				</NotePage>
			);
		},
	},
	/* 8. Подозреваемая номер один. Полина. — Tim carries her bag */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.12], [5, 1.2]])],
		draw: (t) => {
			const a = L(8) + 0.2, b = LE(8) + 0.4;
			const dx = -120 * ramp(t, a, b);
			return (
				<g>
					<Corridor sign="10 «Б»" />
					<Side id="polina" x={720 + dx} y={G} t={t} spk="p" expr="proud" look={-0.5} walk={stepPh(t, a, b, 1.4)} reachL={[-120, 1000]} holdL={{node: <Book />, grip: 'palm', w: 50}} reachR={[200, 1000]} />
					<Side id={T5} x={420 + dx} y={G} t={t} spk="t" expr="calm" look={0.8} walk={stepPh(t, a, b, 1.4)} reachR={[330, 1350]} holdR={{node: <BagHeld s={0.34} sw={Math.sin(t * 4) * 3} />, grip: 'fist', w: 14}} />
				</g>
			);
		},
		over: (t) => <Plate t={t} at={WS(8, 3) - 0.1} until={LE(8) + 0.3} name="ПОЛИНА" sub="подозреваемая № 1" x={60} y={330} c="#5a6a9a" />,
	},
	/* 9. «Понятно.» — Dasha peeks round the door frame */
	{
		t0: L(9) - 0.2,
		cam: (lt) => [430, 900, kf(lt, [[0, 1.9], [1.4, 2.0]])],
		draw: (t) => {
			const dF = FP_(D5, 420, G, t, {lean: -6});
			const E0 = eyeAt(D5, 420, G, t);
			return (
				<g>
					<Corridor sign="10 «Б»" />
					<Side id={D5} x={420} y={G} t={t} spk="d" expr="evil" look={1} tilt={-6} lean={-6} reachR={reachTo(dF, 1, [560, E0[1] + 120])} />
					{/* the door frame she hides behind */}
					<R x={540} y={200} w={120} h={1700} f="#c99c78" />
					<R x={560} y={200} w={600} h={1700} f="#e8dccc" sw={0} />
				</g>
			);
		},
	},
	/* 10. Подозреваемая номер два. Вика. Она отдаёт Тиму записку. */
	{
		t0: L(10) - 0.15,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.15], [4.5, 1.22]])],
		draw: (t) => {
			const tF = FP_(T5, 720, G, t), vF = FP_('vika', 360, G, t);
			const meet: V2 = [540, 1270];
			const g0 = WS(10, 5) - 0.2, g1 = WS(10, 7) + 0.1;
			const vR = t < g0 - 0.4 ? [300, 1100] as V2 : t < g1 + 0.3 ? reachTo(vF, 1, meet) : [300, 1100] as V2;
			const tL = t < g0 ? [-300, 1300] as V2 : t < g1 + 0.6 ? reachTo(tF, -1, [meet[0] + 4, meet[1]]) : [-200, 1000] as V2;
			return (
				<g>
					<SchoolFront t={t} />
					<Side id="vika" x={360} y={G} t={t} expr="happy" look={0.8} reachR={vR} holdR={t < g1 ? {node: <Paper rot={20} />, grip: 'pinch', w: 20} : undefined} />
					<Side id={T5} x={720} y={G} t={t} spk="t" expr="calm" look={-0.8} reachL={tL} holdL={t >= g1 ? {node: <Paper rot={-10} />, grip: 'pinch', w: 20} : undefined} />
				</g>
			);
		},
		over: (t) => <Plate t={t} at={WS(10, 3) - 0.1} until={LE(10) + 0.3} name="ВИКА" sub="подозреваемая № 2" x={60} y={330} c="#7cc6b0" />,
	},
	/* 11. «И эта тоже?!» — rage */
	{
		t0: L(11) - 0.15,
		cam: (lt) => [DX, 860, kf(lt, [[0, 2.0], [1.6, 2.15]])],
		draw: (t) => (
			<g>
				<SchoolFront t={t} />
				<Side id={D5} x={DX} y={G} t={t} spk="d" expr="rage" look={0.9} reachR={[300, 400 + 30 * Math.sin(t * 14)]} reachL={[-300, 1150]} tilt={4} />
			</g>
		),
	},
	/* 12-13. Лёва: «Даш, ты сидишь в кустах.» — «Я не сижу. Я… изучаю.» */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.3], [5, 1.38]])],
		draw: (t) => (
			<g>
				<SchoolFront t={t} />
				<Side id={D5} x={430} y={G + 160} t={t} spk="d" expr={t < L(13) - 0.1 ? 'sideeye' : 'caught'} look={t < L(13) ? -1.2 : 1} tilt={t < L(13) ? 0 : 8} />
				<Bush x={430} y={G + 160} w={520} t={t} shake={t > L(13) && t < L(13) + 0.6 ? 1 : 0} />
				{/* leaves stuck in her hair */}
				<path d="M 0 0 q 14 -20 28 0 q -14 12 -28 0 Z" fill="#7cc07a" stroke={OL} strokeWidth={3} transform={`translate(${430 + 40} ${G + 160 - 3610 * 0.25 + 80}) rotate(-20)`} />
				<Side id="lyova" x={820} y={G + 80} t={t} spk="l" expr="smug" look={-1} reachR={[260, 1100]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 40}} />
			</g>
		),
	},
	/* 14. А в записке Вики… расписание дежурств. */
	{
		t0: L(14) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#bfe0f4" />
				<g transform={`translate(540 900) scale(${kf(t, [[L(14), 0.85], [L(14) + 0.4, 1, 'out']])})`}>
					<g transform="translate(0 -40)"><Note lines={['РАСПИСАНИЕ', 'ДЕЖУРСТВ', 'пн — Тим', 'вт — Вика', 'ср — Полина']} w={640} rot={-3} /></g>
				</g>
				{t > WS(14, 4) && <Bang x={850} y={480} t={t} at={WS(14, 4)} text="?" c="#bfe8cc" />}
			</g>
		),
	},
	/* 15a. На уроке у Тима из тетради выпадает рисунок. */
	{
		t0: L(15) - 0.2,
		cam: (lt) => [540, 1260, kf(lt, [[0, 1.2], [3.2, 1.28]])],
		draw: (t) => {
			const a = WS(15, 6), b = a + 0.9;
			const p = fly(t, a, b, [640, 1380], [760, 1700], -40);
			return (
				<g>
					<Classroom t={t} />
					<Side id={T5} x={600} y={G} t={t} spk="t" expr="calm" look={-0.3} reachL={[-200, 1300]} reachR={[250, 1300]} />
					<ClassDesk x={600} y={1400} w={460} items={<g transform="translate(40 -10)"><rect x={-70} y={-20} width={140} height={30} fill="#9ac0e8" stroke={OL} strokeWidth={4} /></g>} />
					{t > a - 0.1 && <g transform={`translate(${p[0]} ${p[1]}) rotate(${(t - a) * 300})`}><Paper /></g>}
					<Side id={D5} x={220} y={G + 40} t={t} spk="d" expr={t > a ? 'alert' : 'calm'} look={1} />
				</g>
			);
		},
	},
	/* 15b. Девочка в луже. С велосипедом. — the drawing */
	{
		t0: WS(15, 8) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#d8c4a8" />
				<g transform={`translate(540 880) rotate(${-3 + Math.sin(t) * 0.5}) scale(${kf(t, [[WS(15, 8), 1.7], [WS(15, 8) + 0.5, 2, 'out']])})`}><Sketch /></g>
			</g>
		),
	},
	/* 16. «Это… Полина?» — Dasha holds the drawing */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [380, 960, kf(lt, [[0, 1.75], [2, 1.85]])],
		draw: (t) => (
			<g>
				<Classroom t={t} />
				<Side id={D5} x={380} y={G} t={t} spk="d" expr="sideeye" look={1.2} tilt={-6} reachR={[200, 900]} holdR={{node: <g transform="scale(0.22)"><Sketch /></g>, grip: 'pinch', w: 30}} />
			</g>
		),
	},
	/* 17. Полина не катается на велике. Даша решает спросить прямо. */
	{
		t0: L(17) - 0.15,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.15], [3.8, 1.22]])],
		draw: (t) => {
			const sw = WS(17, 5);
			return (
				<g>
					<Classroom t={t} />
					{t < sw ? (
						<g>
							<Side id="polina" x={540} y={G} t={t} expr="bored" look={0} reachL={[-120, 1000]} holdL={{node: <Book />, grip: 'palm', w: 50}} reachR={[120, 1000]} />
							<g transform="translate(800 520)">
								<ellipse cx={0} cy={0} rx={150} ry={110} fill="#fffaf2" stroke={OL} strokeWidth={6} />
								<g transform="scale(0.45)" stroke={OL} strokeWidth={10} fill="none"><circle cx={-80} cy={30} r={60} /><circle cx={80} cy={30} r={60} /><path d="M -80 30 L -10 -30 L 80 30 M -10 -30 L 40 -60" /></g>
								<path d="M -90 -70 L 90 70 M 90 -70 L -90 70" stroke="#e23a4a" strokeWidth={16} strokeLinecap="round" />
								<circle cx={-110} cy={130} r={20} fill="#fffaf2" stroke={OL} strokeWidth={5} />
							</g>
						</g>
					) : (
						<Side id={D5} x={540} y={G} t={t} spk="d" expr="angry" look={0.6} reachR={[300, 520]} reachL={[-300, 1150]} />
					)}
				</g>
			);
		},
	},
	/* 18. Чтобы никто не слышал, Даша тащит Тима в пустую радиорубку. */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.1], [4, 1.16]])],
		draw: (t) => {
			const a = WS(18, 4) - 0.2, b = LE(18) - 0.1;
			const k = ramp(t, a, b);
			const dx = 200 + 420 * k, tx = dx - 300;
			const dF = FP_(D5, dx, G, t, {lean: 5}), tF = FP_(T5, tx, G, t, {lean: -4});
			const P = palmScreen(dF, -1, [-460, 1050]);
			return (
				<g>
					<Corridor sign="РАДИО" />
					<Side id={T5} x={tx} y={G} t={t} spk="t" expr="confused" look={0.6} lean={-4} walk={stepPh(t, a, b)} reachR={reachTo(tF, 1, P)} />
					<Side id={D5} x={dx} y={G} t={t} spk="d" expr="angry" look={0.9} lean={5} walk={stepPh(t, a, b)} reachL={[-460, 1050]} holdL={{grip: 'fist', w: 10}} />
				</g>
			);
		},
	},
	/* 19-21. «Скажи честно. Кто она?» — «Ты правда хочешь знать?» — «Нет. Да. Не знаю!» */
	{
		t0: L(19) - 0.2,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.25], [7, 1.33]])],
		draw: (t) => {
			const on = 0;
			const de = t < L(20) ? 'worry' : t < L(21) - 0.1 ? 'stunned' : 'confused';
			return (
				<g>
					<RadioRoom t={t} on={on} />
					<Side id={D5} x={RD} y={G} t={t} spk="d" expr={de} look={0.8} {...(t > L(21) ? {reachL: [-300, 500 + 60 * Math.sin(t * 12)], reachR: [300, 500 + 60 * Math.sin(t * 12 + 2)]} : t < L(20) ? gest('girl', t) : {})} tilt={t > L(21) ? Math.sin(t * 9) * 8 : 0} />
					<Side id={T5} x={RT} y={G} t={t} spk="t" expr={t < L(20) ? 'calm' : 'tender'} look={-0.8} tilt={t > L(20) ? -6 : 0} />
					<ConsoleFront t={t} btn={0} on={on} />
				</g>
			);
		},
	},
	/* 22. Даша не видит, что облокотилась на красную кнопку. «В эфире». */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [380, 1240, kf(lt, [[0, 1.35], [3.6, 1.45]])],
		draw: (t) => {
			const press = WS(22, 7);
			const k = ramp(t, press - 0.6, press);
			const dF = FP_(D5, RD, G, t, {lean: -8 * k});
			const on = t > press + 0.15 ? 1 : 0;
			return (
				<g>
					<RadioRoom t={t} on={on} />
					<Side id={D5} x={RD} y={G} t={t} spk="d" expr="sad" look={0.8} lean={-8 * k} reachL={k > 0 ? reachTo(dF, -1, [200, 1352 + 10 * clamp((t - press) * 6)]) : undefined} />
					<Side id={T5} x={RT} y={G} t={t} spk="t" expr="tender" look={-0.8} />
					<ConsoleFront t={t} btn={clamp((t - press) * 6)} on={on} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(22, 7) + 0.15 && t < WS(22, 7) + 1.2 && <Bang x={900} y={380} t={t} at={WS(22, 7) + 0.15} text="ЩЁЛК" c="#ffb0b0" />}</g>,
	},
	/* 22b. «В эфире». — the lamp lights up */
	{
		t0: WS(22, 9) - 0.25,
		cam: [900, 520, 2.4],
		draw: (t) => <g><RadioRoom t={t} on={1} /></g>,
	},
	/* 23-25. «Помнишь… в лужу?» — «Ты это видел?» — «Ты встала вся грязная…» */
	{
		t0: L(23) - 0.2,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.25], [9, 1.36]])],
		draw: (t) => {
			const de = t < L(24) - 0.1 ? 'calm' : t < L(25) ? 'cringe' : 'shy';
			return (
				<g>
					<RadioRoom t={t} on={1} />
					<Side id={D5} x={RD} y={G} t={t} spk="d" expr={de} look={0.8} {...(t > L(24) && t < L(25) ? CHEEKS : {})} />
					<Side id={T5} x={RT} y={G} t={t} spk="t" expr={t < L(25) ? 'calm' : 'joy'} look={-0.8} {...(talking(t, 't') ? gest('boy', t, 0.6) : {})} tilt={t > L(25) ? 6 : 0} />
					<ConsoleFront t={t} btn={1} on={1} />
				</g>
			);
		},
	},
	/* 26. Это слышит вся школа. Столовая замирает. Даже директор. */
	{
		t0: L(26) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.05], [4.8, 1.12]])],
		draw: (t) => {
			const freeze = WS(26, 3);
			const fr = t > freeze;
			const tt = fr ? freeze : t;
			const dir = WS(26, 5);
			return (
				<g>
					<Canteen />
					<Speaker x={900} y={760} t={t} on={1} />
					<Side id="sonya" x={170} y={G} t={tt} expr={fr ? 'stunned' : 'happy'} look={0.6} reachR={[260, fr ? 820 : 1000 + 80 * Math.sin(t * 6)]} />
					<Side id="kolya" x={430} y={G} t={tt} expr={fr ? 'stunned' : 'calm'} look={-0.6} />
					<Side id="vika" x={680} y={G} t={tt} expr={fr ? 'stunned' : 'happy'} look={-0.6} />
					<CanteenTable x={300} />
					<CanteenTable x={800} />
					{t > dir - 0.3 && <Side id="teacher" x={950} y={G + 60} t={t > dir + 0.2 ? dir + 0.2 : t} expr="stunned" look={-0.8} reachR={[200, 700]} holdR={{node: cup(t, {steam: 1}), grip: 'cup', w: 30}} />}
				</g>
			);
		},
		over: (t) => <Cap t={t} at={WS(26, 3)} until={LE(26) + 0.2} text="ВСЯ ШКОЛА СЛЫШИТ" y={330} c="#ffd27a" />,
	},
	/* 27. «Вот тогда мне и понравилась другая…» */
	{
		t0: L(27) - 0.2,
		cam: (lt) => [RT, 900, kf(lt, [[0, 1.8], [5.4, 2.0]])],
		draw: (t) => (
			<g>
				<RadioRoom t={t} on={1} />
				<Side id={T5} x={RT} y={G} t={t} spk="t" expr="tender" look={-1} tilt={-6} reachR={[330, 1300]} />
				<ConsoleFront t={t} btn={1} on={1} />
			</g>
		),
	},
	/* 28. «Подожди. Другая — это…» */
	{
		t0: L(28) - 0.2,
		cam: (lt) => [RD, 880, kf(lt, [[0, 1.9], [3, 2.05]])],
		draw: (t) => (
			<g>
				<RadioRoom t={t} on={1} />
				<Side id={D5} x={RD} y={G} t={t} spk="d" expr="stunned" look={1} reachR={[200, 700]} />
				<ConsoleFront t={t} btn={1} on={1} />
			</g>
		),
	},
	/* 29. «Ты. Два раза ты.» + Тишина. */
	{
		t0: L(29) - 0.2,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.45], [3.2, 1.6]])],
		draw: (t) => (
			<g>
				<RadioRoom t={t} on={1} />
				<Side id={D5} x={RD + 40} y={G} t={t} spk="d" expr={t < LE(29) ? 'stunned' : 'inlove'} look={0.9} {...(t > LE(29) ? CHEEKS : {})} />
				<Side id={T5} x={RT - 40} y={G} t={t} spk="t" expr="tender" look={-0.9} tilt={-5} />
				<ConsoleFront t={t} btn={1} on={1} />
			</g>
		),
		over: (t) => <Hearts x={540} y={760} t={t} at={LE(29) + 0.1} />,
	},
	/* 30. Тишина. А потом вся школа кричит «У-у-у!» — canteen explodes */
	{
		t0: WS(30, 1) - 0.1,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.05], [3.2, 1.12]])],
		draw: (t) => {
			const boom = WS(30, 2);
			const up = t > boom;
			const arm = (sd: number): V2 => [sd * 300, up ? 120 + 40 * Math.sin(t * 10 + sd) : 1150];
			return (
				<g>
					<Canteen />
					<Speaker x={900} y={760} t={t} on={1} />
					<Side id="sonya" x={170} y={G} t={t} expr={up ? 'scream' : 'stunned'} look={0.6} reachL={arm(-1)} reachR={arm(1)} />
					<Side id="kolya" x={430} y={G} t={t} expr={up ? 'excited' : 'stunned'} look={-0.6} reachL={arm(-1)} reachR={arm(1)} />
					<Side id="vika" x={680} y={G} t={t} expr={up ? 'scream' : 'stunned'} look={-0.6} reachL={arm(-1)} reachR={arm(1)} />
					<CanteenTable x={300} />
					<CanteenTable x={800} />
					<Side id="teacher" x={950} y={G + 60} t={t} expr={up ? 'joy' : 'stunned'} look={-0.8} reachR={[200, 700]} holdR={{node: cup(t, {steam: 1}), grip: 'cup', w: 30}} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(30, 5) && <Cap t={t} at={WS(30, 5)} text="У-У-У-У!" y={340} c="#ffd27a" />}</g>,
	},
	/* 31. «Почему за дверью «у-у-у»?» — shock eyes */
	{
		t0: L(31) - 0.15,
		cam: (lt) => [RD, 880, kf(lt, [[0, 1.85], [2.4, 2.0]])],
		draw: (t) => (
			<g>
				<RadioRoom t={t} on={1} />
				<Side id={D5} x={RD} y={G} t={t} spk="d" expr="panic" look={1.4} tilt={6} />
				<ConsoleFront t={t} btn={1} on={1} />
			</g>
		),
	},
	/* 32. Тим смотрит на кнопку. Кнопка горит. */
	{
		t0: L(32) - 0.15,
		cam: (lt) => (lt < (LE(32) - L(32)) * 0.45 ? [RT, 900, 1.8] : [230, 1420, 2.6]),
		draw: (t) => (
			<g>
				<RadioRoom t={t} on={1} />
				<Side id={D5} x={RD} y={G} t={t} spk="d" expr="panic" look={0.9} lean={-8} reachL={reachTo(FP_(D5, RD, G, t, {lean: -8}), -1, [200, 1362])} />
				<Side id={T5} x={RT} y={G} t={t} spk="t" expr="dread" look={-1.4} tilt={8} />
				<ConsoleFront t={t} btn={1} on={1} />
			</g>
		),
	},
	/* 33-34. «Даш… мы в эфире.» — «А-а-а!» */
	{
		t0: L(33) - 0.15,
		cam: (lt) => (lt < L(34) - L(33) ? [540, 1120, 1.4] : [RD, 900, 1.9]),
		draw: (t) => (
			<g>
				<RadioRoom t={t} on={1} />
				<Side id={D5} x={RD} y={G} t={t} spk="d" expr={t < L(34) ? 'panic' : 'scream'} look={0.9} {...(t > L(34) ? CHEEKS : {})} tilt={t > L(34) ? Math.sin(t * 20) * 4 : 0} />
				<Side id={T5} x={RT} y={G} t={t} spk="t" expr="shy" look={-0.9} reachR={[200, 330]} elbowR={[460, 900]} />
				<ConsoleFront t={t} btn={1} on={1} />
			</g>
		),
	},
	/* 35. Даша выбегает. Вся школа хлопает. — corridor applause */
	{
		t0: L(35) - 0.1,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.08], [3, 1.14]])],
		draw: (t) => {
			const a = L(35) + 0.1, b = WE(35, 1) + 0.6;
			const dx = -100 + 640 * ramp(t, a, b);
			const clap = (sd: number): V2 => [sd * (60 + 70 * Math.abs(Math.sin(t * 9))), 900];
			return (
				<g>
					<Corridor sign="РАДИО" />
					<Side id="kolya" x={120} y={G - 30} s={0.22} t={t} expr="joy" look={0.6} reachL={clap(-1)} reachR={clap(1)} />
					<Side id="sonya" x={960} y={G - 30} s={0.22} t={t} expr="joy" look={-0.6} reachL={clap(-1)} reachR={clap(1)} />
					<Side id="vika" x={800} y={G - 40} s={0.21} t={t} expr="excited" look={-0.6} reachL={clap(-1)} reachR={clap(1)} />
					<Side id={D5} x={dx} y={G} t={t} spk="d" expr="shy" look={0.9} walk={stepPh(t, a, b, 2.4)} {...CHEEKS} />
				</g>
			);
		},
	},
	/* 36. Полина: «Наконец-то.» */
	{
		t0: L(36) - 0.15,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.85], [1.6, 1.95]])],
		draw: (t) => (
			<g>
				<Corridor sign="РАДИО" />
				<Side id="polina" x={540} y={G} t={t} spk="p" expr="proud" look={0} reachL={[-120, 1000]} holdL={{node: <Book />, grip: 'palm', w: 50}} reachR={[120, 1000]} />
			</g>
		),
	},
	/* 37. Лёва: «Это я уже в чат не кидаю. Все и так слышали.» */
	{
		t0: L(37) - 0.15,
		cam: (lt) => [560, 1250, kf(lt, [[0, 1.4], [3.4, 1.48]])],
		draw: (t) => (
			<g>
				<Corridor sign="РАДИО" />
				<Side id="lyova" x={560} y={G} t={t} spk="l" expr="smug" look={-0.2} reachR={[260, 1100]} holdR={{node: PHONE(t, '#f6d06a'), grip: 'palm', w: 40}} reachL={[-280, 900 + 40 * Math.sin(t * 5)]} />
			</g>
		),
	},
	/* 38-40. «Я тебя ненавижу.» — «Меня или Лёву?» — «…Лёву.» */
	{
		t0: L(38) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.3], [5, 1.4]])],
		draw: (t) => {
			const de = t < L(39) ? 'pout' : t < L(40) - 0.1 ? 'stunned' : 'shy';
			return (
				<g>
					<Corridor sign="9 «А»" />
					{two(t, de, t < L(39) - 0.1 ? 'calm' : 'cocky', {dp: t < L(39) ? CROSS : t > L(40) ? CHEEKS : {}, tt: t > L(39) ? -8 : 0, dt: t > L(40) ? -10 : 0, tp: {reachL: [-330, 1350], reachR: [330, 1350]}})}
				</g>
			);
		},
		over: (t) => <Hearts x={540} y={700} t={t} at={L(40) + 0.2} n={4} />,
	},
	/* 41. Даша: «Спасибо, что смотрите! Помогите добить десять тысяч!» */
	{
		t0: L(41) - 0.3,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const tilt = Math.sin(t * 2.2) * 5 + (talking(t, 'd') ? Math.sin(t * 5.5) * 3 : 0);
			return (
				<g>
					<PartySet t={t} />
					<GirlBust x={540} y={1180} s={0.8} expr={(t < WS(41, 3) ? 'joy' : 'excited') as 'joy'} t={t} mouth={mouthAt(t, 'd')} speak={talking(t, 'd')} tilt={tilt} />
					<PartyHat x={540} y={1180} s={0.8} tilt={tilt} />
					<Confetti t={t} />
					<Counter t={t} a={L(41) - 0.3} b={L(41) + 0.6} bar={L(41) + 0.6} />
				</g>
			);
		},
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

/* subtitles: narrator white, Dasha pink, Tim light blue, Lyova yellow, Polina mint */
type SW = {text: string; start: number; end: number; c: string};
const SPK_C: Record<string, string> = {d: '#ffb8d2', t: '#a8d4ff', l: '#ffe08a', p: '#b8f0d8', n: '#fffbee'};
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
const HOT: Record<string, string> = {другая: '#ff8aa8', подозреваемых: '#ffd27a', полина: '#b8f0d8', вика: '#9edcc8', рисунок: '#ffd27a', радиорубку: '#ffd27a', кнопку: '#ff6a6a', эфире: '#ff6a6a', школа: '#ffd27a', директор: '#ffd27a', тишина: '#a8d4ff', хлопает: '#ffd27a', сердечек: '#ff8aa8'};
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

export const Zont5: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont5.wav')} />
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
