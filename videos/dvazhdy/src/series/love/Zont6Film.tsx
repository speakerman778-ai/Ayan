import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './zont6_words.json';
import {Classroom, ClassDesk, Hall, Box, LivingRoom, Sofa, SofaFront} from './Zont2Sets';
import {GirlBust} from './AnimeGirl';
import {Bubble, ChatTop, GY, HEART, OL, Phone, PhoneFrame, R, STAR, Tx, Cocoa, Canteen, CanteenTable, Corridor, Yard, Note, BagHeld} from './ZontSets';

/* «Один зонт», серия 6 «Коробки». Рассказчик Kup; Даша d, Тим t, Лёва l, Соня s, учительница u. */
export const ZONT6_SECONDS = data.total;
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
const IMPACTS: [number, number][] = [[L(39) - 0.75, 0.25]];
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

/* ================= «Один зонт» 6 ================= */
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


/* ================= «Один зонт» 6: props and sets ================= */
const D6 = 'dashaSch' as CastId, T6 = 'timSch' as CastId, S6 = 'sonyaT' as CastId;
const rnd6 = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const MUG = (c = '#f2a8b8') => (
	<g>
		<path d="M -34 -40 L 34 -40 L 30 36 Q 0 46 -30 36 Z" fill={c} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<path d="M 32 -22 Q 58 -20 56 2 Q 54 22 30 20" fill="none" stroke={OL} strokeWidth={5} />
		<ellipse cx={0} cy={-40} rx={34} ry={9} fill="#8a5a3c" stroke={OL} strokeWidth={4} />
	</g>
);
/* the album as a held thing: closed (navy, worn) or open (two pages with a sketch) */
const AlbumT: React.FC<{open?: number}> = ({open = 0}) => (
	<g>
		<R x={-80} y={-60} w={160} h={120} f="#3e4a72" r={6} sw={5} s={OL} />
		<path d="M -70 -50 L 70 -50 M -70 50 L 70 50" stroke="#2c3656" strokeWidth={4} />
		{open > 0 ? (
			<g transform={`scale(${open} 1)`}>
				<R x={-160} y={-60} w={160} h={120} f="#fffaf2" r={4} sw={5} s={OL} />
				<g transform="translate(-80 -4) scale(0.32)" stroke="#3a3440" strokeWidth={10} fill="none" strokeLinecap="round">
					<circle cx={0} cy={-40} r={40} /><path d="M -50 60 L 0 0 L 50 60 M -90 90 Q 0 70 90 90" />
				</g>
			</g>
		) : (
			<g><rect x={-30} y={-20} width={60} height={30} rx={4} fill="#fffaf2" stroke={OL} strokeWidth={3} /><path d="M -20 -8 L 20 -8 M -20 2 L 12 2" stroke="#9aaccc" strokeWidth={3} /></g>
		)}
	</g>
);
/* pencil sketch: a girl in a puddle by a fallen bike (page 1) */
const SketchPuddle: React.FC = () => (
	<g stroke="#3a3440" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
		<ellipse cx={0} cy={90} rx={160} ry={34} fill="#cfe0f0" />
		<circle cx={-80} cy={70} r={46} /><circle cx={80} cy={78} r={46} /><path d="M -80 70 L -10 20 L 80 78 M -10 20 L 30 -10 L 50 -10" />
		<circle cx={0} cy={-56} r={34} fill="#fffdf6" /><path d="M -26 -78 q 26 -20 52 0 M -34 -60 L -60 -10 M 34 -60 L 60 -10" />
		<path d="M -6 -20 L -30 60 L 30 60 L 6 -20 M -30 30 L -70 10 M 30 30 L 70 50" />
		<path d="M -12 -60 q 4 6 8 0 M 8 -60 q 4 6 8 0 M -8 -40 q 8 -6 16 0" />
		<path d="M -150 -110 L -140 -90 M 140 -120 L 150 -100 M 120 100 l 20 -14 M -130 110 l -18 -12" stroke="#7ab0d8" />
	</g>
);
/* a sketched girl's head with long hair and a fringe; mood: 'pig' pigtails, 'board', 'umbrella', 'angry', 'laugh' */
const SketchGirl: React.FC<{mood: string}> = ({mood}) => (
	<g stroke="#3a3440" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
		{mood === 'board' && <rect x={-150} y={-150} width={300} height={170} fill="#cfe2cf" />}
		{mood === 'umbrella' && <path d="M -140 -60 Q 0 -200 140 -60 Q 100 -80 70 -60 Q 35 -84 0 -60 Q -35 -84 -70 -60 Q -100 -80 -140 -60 Z M 0 -60 L 0 60" fill="#e8d4f4" />}
		<path d="M -60 -40 Q -70 -110 0 -116 Q 70 -110 60 -40 L 70 60 L -70 60 Z" fill="#d8ccf0" />
		<circle cx={0} cy={-30} r={52} fill="#fffdf6" />
		<path d="M -52 -46 Q -30 -96 0 -84 Q 30 -96 52 -46 L 38 -54 L 26 -46 L 12 -56 L 0 -46 L -14 -56 L -26 -46 L -40 -54 Z" fill="#b8a4d8" />
		{mood === 'pig' && <g fill="#b8a4d8"><circle cx={-70} cy={0} r={18} /><circle cx={-74} cy={30} r={16} /><circle cx={70} cy={0} r={18} /><circle cx={74} cy={30} r={16} /></g>}
		{mood === 'angry' ? <path d="M -30 -40 L -10 -32 M 30 -40 L 10 -32 M -24 -20 q 6 4 12 0 M 12 -20 q 6 4 12 0 M -12 0 q 12 -8 24 0" /> : <path d="M -24 -22 q 6 -6 12 0 M 12 -22 q 6 -6 12 0" />}
		{mood === 'laugh' ? <path d="M -16 -2 Q 0 18 16 -2 Z" fill="#f4b8c8" /> : mood !== 'angry' && <path d="M -10 2 q 10 6 20 0" />}
		{mood === 'angry' && <path d="M 50 -80 l 14 -14 M 58 -70 l 18 -6" stroke="#e85a6a" />}
		{mood === 'laugh' && <path d="M -70 -60 l -14 -8 M 70 -60 l 14 -8" stroke="#f2a24c" />}
	</g>
);
/* an album page close-up: big page with one or four framed sketches and a caption */
const AlbumPage6: React.FC<{t: number; kind: 0 | 1 | 2 | 3; flip?: number}> = ({t, kind, flip = 0}) => (
	<g>
		<rect width={1080} height={1920} fill="#3e4a72" />
		{Array.from({length: 14}).map((_, i) => <circle key={i} cx={80 + (i % 7) * 150} cy={300 + Math.floor(i / 7) * 1300} r={3} fill="#56608a" />)}
		<g transform={`translate(540 900) rotate(${-2 + Math.sin(t * 0.8) * 0.4})`}>
			<R x={-430} y={-560} w={860} h={1120} f="#fffaf2" r={10} sw={10} s={OL} />
			<line x1={-430} y1={-560} x2={-430} y2={560} stroke="#d8ccb8" strokeWidth={30} />
			{kind === 0 && <g><g transform="translate(0 -60) scale(2.1)"><SketchPuddle /></g><Tx x={0} y={420} s={58} c="#7a6ea8" rot={-2}>1 класс</Tx></g>}
			{kind === 1 && <g><g transform="translate(0 -60) scale(2.6)"><SketchGirl mood="pig" /></g><Tx x={0} y={420} s={58} c="#7a6ea8" rot={-2}>2 класс</Tx></g>}
			{kind === 2 && <g>
				{(['board', 'umbrella', 'angry', 'laugh'] as const).map((m, i) => (
					<g key={m} transform={`translate(${(i % 2 ? 1 : -1) * 200} ${(i < 2 ? -250 : 210)}) rotate(${(rnd6(i) - 0.5) * 6})`}>
						<rect x={-180} y={-200} width={360} height={380} fill="#fffdf6" stroke="#cfc4b0" strokeWidth={4} />
						<g transform="translate(0 0) scale(1.15)"><SketchGirl mood={m} /></g>
						<Tx x={0} y={150} s={34} c="#7a6ea8">{['у доски', 'с зонтом', 'злится', 'смеётся'][i]}</Tx>
					</g>
				))}
			</g>}
			{kind === 3 && <g>
				{Array.from({length: 9}).map((_, i) => (
					<g key={i} transform={`translate(${((i % 3) - 1) * 260} ${(Math.floor(i / 3) - 1) * 330 - 30}) scale(0.75)`}><SketchGirl mood={['board', 'pig', 'laugh', 'umbrella', 'angry', 'laugh', 'board', 'umbrella', 'laugh'][i]} /></g>
				))}
				<Tx x={0} y={480} s={58} c="#7a6ea8" rot={-2}>1 — 9 класс</Tx>
			</g>}
			{flip > 0 && flip < 1 && <path d={`M ${430 - 860 * flip} -560 Q ${430 - 900 * flip} 0 ${430 - 860 * flip} 560 L 430 560 L 430 -560 Z`} fill="#f4ecdc" stroke={OL} strokeWidth={6} />}
		</g>
	</g>
);
/* the last page: empty */
const EmptyPage: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#2e3656" />
		<g transform={`translate(540 900) rotate(${-2 + Math.sin(t * 0.6) * 0.3})`}>
			<R x={-430} y={-560} w={860} h={1120} f="#fffaf2" r={10} sw={10} s={OL} />
			<line x1={-430} y1={-560} x2={-430} y2={560} stroke="#d8ccb8" strokeWidth={30} />
			<rect x={-300} y={-380} width={600} height={640} fill="none" stroke="#e8dfcc" strokeWidth={6} strokeDasharray="24 18" />
		</g>
	</g>
);
/* landing outside Tim's flat: door that a hand pulls open from inside (open 0..1) */
const Landing: React.FC<{open?: number}> = ({open = 0}) => {
	const dx = 380, dy = 440, dw = 400, dh = 1180;
	const k = Math.cos(open * Math.PI * 0.42);
	return (
		<g>
			<rect x={-400} y={0} width={1880} height={GY} fill="#b8c4b0" />
			<rect x={-400} y={GY - 520} width={1880} height={520} fill="#8a9c8a" />
			<rect x={-400} y={GY - 530} width={1880} height={14} fill="#6e806e" />
			<rect x={-400} y={GY} width={1880} height={400} fill="#9a8a78" />
			{Array.from({length: 9}).map((_, i) => <line key={i} x1={-400 + i * 220} y1={GY} x2={-480 + i * 220} y2={1920} stroke="#86766a" strokeWidth={6} />)}
			{/* door frame and the flat's hall behind it */}
			<R x={dx - 26} y={dy - 26} w={dw + 52} h={dh + 26} f="#6a5448" r={6} sw={9} s={OL} />
			<rect x={dx} y={dy} width={dw} height={dh} fill="#efe2cc" />
			<rect x={dx} y={dy + dh - 60} width={dw} height={60} fill="#c99c78" />
			<g transform={`translate(${dx + dw} ${dy})`}>
				<path d={`M 0 0 L ${-dw * k} ${-24 * (1 - k)} L ${-dw * k} ${dh + 24 * (1 - k)} L 0 ${dh} Z`} fill="#7a4e3a" stroke={OL} strokeWidth={9} strokeLinejoin="round" />
				{k > 0.4 && <g>
					<rect x={-dw * k * 0.86} y={140} width={dw * k * 0.72} height={420} fill="#6a4232" stroke={OL} strokeWidth={4} />
					<rect x={-dw * k * 0.86} y={640} width={dw * k * 0.72} height={420} fill="#6a4232" stroke={OL} strokeWidth={4} />
					<circle cx={-dw * k * 0.5} cy={320} r={12} fill="#2a2228" stroke={OL} strokeWidth={4} />
					<g transform={`translate(${-dw * k * 0.12} 620)`}><circle r={16} fill="#d8c070" stroke={OL} strokeWidth={5} /><rect x={0} y={-7} width={36} height={14} rx={7} fill="#d8c070" stroke={OL} strokeWidth={4} /></g>
				</g>}
			</g>
			{/* flat number + doorbell */}
			<R x={dx + dw + 60} y={dy + 120} w={110} h={70} f="#f4efe6" r={8} sw={5} s={OL} />
			<Tx x={dx + dw + 115} y={dy + 168} s={40} c="#4a3a30">42</Tx>
			<R x={dx + dw + 90} y={dy + 520} w={50} h={70} f="#f4efe6" r={8} sw={5} s={OL} />
			<circle cx={dx + dw + 115} cy={dy + 555} r={14} fill="#e85a4a" stroke={OL} strokeWidth={4} />
			{/* mat */}
			<path d={`M ${dx - 30} ${GY + 30} L ${dx + dw + 30} ${GY + 30} L ${dx + dw + 60} ${GY + 110} L ${dx - 60} ${GY + 110} Z`} fill="#a8746a" stroke={OL} strokeWidth={6} />
			<Tx x={dx + dw / 2} y={GY + 88} s={34} c="#e8c8b8">ДОБРО ПОЖАЛОВАТЬ</Tx>
		</g>
	);
};
const BELL: V2 = [380 + 400 + 115, 440 + 555];
/* Tim's room: bare walls, empty shelves, a bed with the album under it, desk with a history book */
const TimRoom: React.FC<{t: number; album?: boolean}> = ({t, album = true}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#d6dce4" />
		{Array.from({length: 14}).map((_, i) => <rect key={i} x={-380 + i * 140} y={0} width={70} height={GY} fill="#cdd4de" />)}
		{/* pale squares where posters hung */}
		{[[120, 300, 220, 300], [420, 260, 180, 240], [740, 330, 240, 170]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#e2e7ee" /><circle cx={x + w / 2} cy={y + 8} r={6} fill="#9aa4b4" /></g>)}
		{/* window */}
		<R x={-330} y={240} w={330} h={520} f="#bfe0f4" r={6} sw={12} s="#f4f4f4" />
		<rect x={-330} y={240} width={330} height={520} fill="none" stroke={OL} strokeWidth={6} />
		<line x1={-165} y1={240} x2={-165} y2={760} stroke="#f4f4f4" strokeWidth={10} />
		{/* empty shelves */}
		{[560, 740, 920].map((y) => <g key={y}><R x={760} y={y} w={300} h={22} f="#c99c78" r={4} sw={5} s={OL} /><path d={`M 780 ${y + 22} l 0 30 M 1040 ${y + 22} l 0 30`} stroke={OL} strokeWidth={5} /></g>)}
		<rect x={800} y={920 - 40} width={22} height={40} fill="#c86a5a" stroke={OL} strokeWidth={3} />
		<rect x={-400} y={GY - 40} width={1880} height={40} fill="#a87c58" />
		<rect x={-400} y={GY} width={1880} height={400} fill="#c4a284" />
		{/* bed on the left */}
		<g transform="translate(-60 0)">
			<R x={-120} y={GY - 400} w={60} h={420} f="#c99c78" r={8} sw={6} s={OL} />
			<R x={-80} y={GY - 210} w={520} h={110} f="#9ab4d8" r={14} sw={6} s={OL} />
			<R x={-70} y={GY - 270} w={150} h={70} f="#f4f0ea" r={24} sw={6} s={OL} />
			<path d="M -60 1490 L 420 1490 L 440 1530 L -60 1530 Z" fill="#7e98c0" stroke={OL} strokeWidth={5} />
			<R x={-80} y={GY - 100} w={520} h={30} f="#a87c58" r={4} sw={5} s={OL} />
			<rect x={-70} y={GY - 70} width={20} height={70} fill="#8a6448" stroke={OL} strokeWidth={4} />
			<rect x={400} y={GY - 70} width={20} height={70} fill="#8a6448" stroke={OL} strokeWidth={4} />
			<rect x={-50} y={GY - 70} width={450} height={66} fill="#3a2e2a" opacity={0.55} />
			{album && <g transform={`translate(240 ${GY - 30}) scale(0.9)`}><R x={-90} y={-26} w={180} h={40} f="#3e4a72" r={4} sw={5} s={OL} /><path d="M -80 -16 L 80 -16" stroke="#2c3656" strokeWidth={3} /></g>}
		</g>
		{/* desk on the right with the history book */}
		<R x={560} y={GY - 330} w={460} h={30} f="#c99c78" r={4} sw={6} s={OL} />
		<rect x={590} y={GY - 300} width={24} height={300} fill="#a87c58" stroke={OL} strokeWidth={5} />
		<rect x={970} y={GY - 300} width={24} height={300} fill="#a87c58" stroke={OL} strokeWidth={5} />
		<g transform={`translate(720 ${GY - 352})`}><R x={-80} y={-22} w={160} h={44} f="#c8503c" r={4} sw={5} s={OL} /><Tx x={0} y={12} s={22} c="#fff2d8">ИСТОРИЯ</Tx></g>
		<g transform={`translate(900 ${GY - 360})`}><R x={-30} y={-30} w={60} h={60} f="#e8e0d0" r={6} sw={4} s={OL} /></g>
		{/* moving box by the door: a hint */}
		<g transform={`translate(1000 ${GY - 60}) scale(0.7)`}><path d="M -150 -100 L 150 -100 L 130 100 L -130 100 Z" fill="#d8b088" stroke={OL} strokeWidth={8} /><path d="M -150 -100 L -190 -150 L 110 -150 L 150 -100 Z" fill="#c89a70" stroke={OL} strokeWidth={6} /></g>
		{/* dust in the sun from the window */}
		{Array.from({length: 10}).map((_, i) => <circle key={i} cx={-100 + i * 60 + Math.sin(t * 0.7 + i) * 20} cy={500 + (i * 97) % 500 + Math.sin(t + i * 2) * 14} r={4} fill="#fffaf2" opacity={0.5} />)}
	</g>
);
/* kitchen piled with moving boxes up to the ceiling */
const LBL = ['КНИГИ', 'ПОСУДА', 'КОМНАТА ТИМА', 'ЗИМНЕЕ', 'КУХНЯ', 'ИГРУШКИ СОНИ', 'ХРУПКОЕ', 'ДОКУМЕНТЫ'];
const BOXES: [number, number, number, number][] = [
	// x, y(bottom), w, label
	[640, GY, 300, 0], [960, GY, 260, 1], [800, GY - 210, 320, 2], [1000, GY - 190, 220, 3], [700, GY - 420, 260, 4], [960, GY - 390, 240, 5], [820, GY - 610, 280, 6], [990, GY - 580, 200, 7],
];
const MBox: React.FC<{x: number; y: number; w: number; lab: string; s?: number}> = ({x, y, w, lab, s = 1}) => {
	const h = w * 0.68;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2} ${-h} L ${-w / 2} ${-h} Z`} fill="#d8b088" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
			<path d={`M ${-w / 2} ${-h} L ${-w / 2 + 24} ${-h - 26} L ${w / 2 + 24} ${-h - 26} L ${w / 2} ${-h} Z`} fill="#e6c49c" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<path d={`M ${w / 2} 0 L ${w / 2 + 24} -26 L ${w / 2 + 24} ${-h - 26} L ${w / 2} ${-h} Z`} fill="#c09068" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<rect x={-14} y={-h} width={28} height={h} fill="#c8a478" opacity={0.7} />
			<Tx x={0} y={-h / 2 + 12} s={Math.min(40, (w - 30) / Math.max(4, lab.length) * 1.7)} c="#2a2a3a">{lab}</Tx>
		</g>
	);
};
const Kitchen: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={-400} y={0} width={1880} height={GY} fill="#f2e6c8" />
		{Array.from({length: 12}).map((_, r) => Array.from({length: 7}).map((_, c) => <rect key={`${r}${c}`} x={-360 + c * 120 + (r % 2) * 60} y={700 + r * 70} width={112} height={62} fill="#fff8e4" stroke="#e8d8b4" strokeWidth={3} />))}
		{/* wall cabinets, doors open and empty */}
		<R x={-340} y={240} w={520} h={300} f="#a8c4a8" r={8} sw={7} s={OL} />
		<rect x={-320} y={260} width={230} height={260} fill="#7e9c80" stroke={OL} strokeWidth={5} />
		<rect x={-70} y={260} width={230} height={260} fill="#7e9c80" stroke={OL} strokeWidth={5} />
		{/* counter + sink + kettle */}
		<R x={-360} y={GY - 520} w={760} h={40} f="#e8e0d0" r={6} sw={7} s={OL} />
		<R x={-340} y={GY - 480} w={720} h={480} f="#a8c4a8" r={4} sw={7} s={OL} />
		{[-300, -60, 180].map((x) => <rect key={x} x={x} y={GY - 450} width={200} height={420} fill="#98b498" stroke={OL} strokeWidth={4} />)}
		<path d={`M -200 ${GY - 520} q 0 -80 60 -80 q 30 0 30 30`} fill="none" stroke="#9aa0a8" strokeWidth={12} strokeLinecap="round" />
		<g transform={`translate(240 ${GY - 520})`}>
			<path d="M -60 0 L -50 -120 Q 0 -150 50 -120 L 60 0 Z" fill="#e85a4a" stroke={OL} strokeWidth={6} />
			<path d="M 50 -100 Q 100 -90 90 -40" fill="none" stroke={OL} strokeWidth={6} />
			{[0, 1, 2].map((i) => <path key={i} d={`M ${-10 + i * 12} ${-160 - ((t * 60 + i * 30) % 90)} q 10 -16 0 -32`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} />)}
		</g>
		{/* window with winter light */}
		<R x={-120} y={-40} w={360} h={0} f="none" sw={0} />
		<rect x={-400} y={GY - 40} width={1880} height={40} fill="#a87c58" />
		<rect x={-400} y={GY} width={1880} height={400} fill="#d8c4a4" />
		{Array.from({length: 8}).map((_, i) => <line key={i} x1={-400 + i * 240} y1={GY} x2={-440 + i * 240} y2={1920} stroke="#c8b494" strokeWidth={5} />)}
		{BOXES.map(([x, y, w, li]) => <MBox key={li} x={x} y={y} w={w} lab={LBL[li]} />)}
		{/* kitchen doorway on the far left edge (Tim will stand there) */}
	</g>
);
/* sock insert: one striped sock, one bare foot, on the hall floor */
const Feet: React.FC<{t: number}> = ({t}) => {
	const st = Math.abs(Math.sin(t * 9)) * 30;
	return (
		<g>
			<rect width={1080} height={1920} fill="#efe2cc" />
			<rect x={0} y={1100} width={1080} height={820} fill="#c99c78" />
			{Array.from({length: 6}).map((_, i) => <line key={i} x1={i * 220} y1={1100} x2={i * 220 - 80} y2={1920} stroke="#b08460" strokeWidth={6} />)}
			<g transform={`translate(330 ${1250 - st})`}>
				<path d="M -60 -500 L 60 -500 L 70 -60 Q 200 -40 230 40 Q 180 90 -30 80 Q -80 70 -70 0 Z" fill="#f4f0ea" stroke={OL} strokeWidth={8} strokeLinejoin="round" />
				{[-400, -300, -200, -100].map((y) => <path key={y} d={`M -62 ${y} L 64 ${y}`} stroke="#e85a6a" strokeWidth={22} />)}
				<path d="M -65 -60 Q 100 -20 200 10" stroke="#e85a6a" strokeWidth={18} fill="none" />
			</g>
			<g transform={`translate(720 ${1250 - (30 - st)})`}>
				<path d="M -60 -500 L 60 -500 L 70 -60 Q 200 -40 230 40 Q 180 90 -30 80 Q -80 70 -70 0 Z" fill={SKIN} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
				{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={150 + i * 16 - i * i * 3} cy={36 - i * 10} rx={16 - i * 2} ry={14 - i} fill={SKIN} stroke={OL} strokeWidth={5} />)}
			</g>
			<rect x={0} y={0} width={1080} height={700} fill="#8a9ab8" opacity={0.0} />
		</g>
	);
};
/* the coat rack in the hall: Dasha's jacket hangs on the right peg until her hand takes it */
const JACKET = (c = '#c9b6ea') => (
	<g><path d="M -60 -90 Q 0 -110 60 -90 L 90 120 L -90 120 Z" fill={c} stroke={OL} strokeWidth={6} strokeLinejoin="round" /><path d="M 0 -100 L 0 120" stroke={OL} strokeWidth={4} /><path d="M -60 -90 L -100 100 M 60 -90 L 100 100" stroke={OL} strokeWidth={5} /></g>
);

const Book: React.FC = () => (
	<g><path d="M -60 -40 L 0 -30 L 60 -40 L 60 40 L 0 50 L -60 40 Z" fill="#f4efe6" stroke={OL} strokeWidth={5} strokeLinejoin="round" /><line x1={0} y1={-30} x2={0} y2={50} stroke={OL} strokeWidth={4} /><path d="M -50 -20 L -10 -16 M -50 -4 L -10 0 M 10 -16 L 50 -20 M 10 0 L 50 -4" stroke="#b8b0a4" strokeWidth={3} /></g>
);
/* ================= positions ================= */
const DX = 340, TX = 730;
const two = (t: number, de: string, te: string, p: {dl?: number; tl?: number; dp?: Partial<FP>; tp?: Partial<FP>; dt?: number; tt?: number; dx?: number; tx?: number} = {}) => (
	<g>
		<Side id={D6} x={p.dx ?? DX} y={G} t={t} spk="d" expr={de} look={p.dl ?? 0.8} tilt={p.dt ?? 0} {...p.dp} />
		<Side id={T6} x={p.tx ?? TX} y={G} t={t} spk="t" expr={te} look={p.tl ?? -0.8} tilt={p.tt ?? 0} {...p.tp} />
	</g>
);
/* a speaking gesture of the near hand */
const gest = (who: 'girl' | 'boy', t: number, k = 1, sd = 1): Partial<FP> => (sd > 0 ? {reachR: [who === 'girl' ? 400 : 440, 1060 - 150 * k + 40 * Math.sin(t * 4)]} : {reachL: [who === 'girl' ? -400 : -440, 1060 - 150 * k + 40 * Math.sin(t * 4 + 1)]});
/* hand on the back of the head (awkward) */
const SCRATCH_R: Partial<FP> = {reachR: [260, -60], elbowR: [520, 520]};
/* both hands cover the mouth / cheeks */
const FACEPALM: Partial<FP> = {reachL: [-60, 160], elbowL: [-420, 900]};
const CLASS_KIDS = (t: number) => (
	<g>
		<Side id="kolya" x={120} y={G - 120} t={t} expr="joy" look={0.6} s={0.21} />
	</g>
);
/* ================= shots ================= */
const SHOTS: Shot[] = [
	/* 0. После эфира учительница решила, что это смешно. — classroom, teacher by the board */
	{
		t0: 0,
		cam: (lt) => [540, 1200, kf(lt, [[0, 1.05], [3.8, 1.12]])],
		draw: (t) => (
			<g>
				<Classroom t={t} board={<g><Tx x={540} y={300} s={56} c="#f4f4f0">ПРОЕКТ ПО ИСТОРИИ</Tx><Tx x={540} y={380} s={40} c="#f4f4f0">работа в парах</Tx></g>} />
				<Side id="teacher" x={880} y={G} t={t} expr="happy" look={-0.7} reachR={[300, 640 + Math.sin(t * 2) * 20]} />
				{CLASS_KIDS(t)}
				<Side id={D6} x={260} y={G + 60} t={t} expr="worry" look={0.9} />
				<ClassDesk x={300} y={1470} w={420} />
				<Side id={T6} x={560} y={G + 40} t={t} expr="calm" look={0.8} s={0.24} />
				<ClassDesk x={600} y={1460} w={380} />
			</g>
		),
	},
	/* 1. «Проект по истории делают парами. Даша и Тим.» */
	{
		t0: L(1) - 0.15,
		cam: (lt) => [760, 820, kf(lt, [[0, 1.9], [4, 2.0]])],
		draw: (t) => {
			const point = t > WS(1, 5) - 0.3;
			return (
				<g>
					<Classroom t={t} board={<g><Tx x={540} y={300} s={56} c="#f4f4f0">ПРОЕКТ ПО ИСТОРИИ</Tx><Tx x={540} y={380} s={40} c="#f4f4f0">работа в парах</Tx></g>} />
					<Side id="teacher" x={820} y={G} t={t} spk="u" expr={point ? 'happy' : 'calm'} look={point ? -1.2 : -0.3} tilt={point ? -6 : 0} reachL={point ? [-620, 700] : [-200, 1050]} reachR={[260, 1000 + Math.sin(t * 3) * 30]} />
				</g>
			);
		},
	},
	/* 2. Класс сказал «у-у-у». Даша сползла под парту. */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [420, 1250, kf(lt, [[0, 1.25], [3.6, 1.35]])],
		draw: (t) => {
			const a = WS(2, 3), k = ramp(t, a, a + 1.4);
			return (
				<g>
					<Classroom t={t} />
					<Side id="kolya" x={80} y={G - 120} t={t} expr="excited" look={0.6} s={0.21} reachR={[200, 300]} />
					<Side id="vika" x={980} y={G - 120} t={t} expr="joy" look={-0.6} s={0.21} {...CHEEKS} />
					<g transform={`translate(0 ${k * 330})`}><Side id={D6} x={300} y={G + 60} t={t} expr={k > 0.1 ? 'cringe' : 'stunned'} look={0} tilt={k * 10} {...(k > 0.1 ? CHEEKS : {})} /></g>
					<ClassDesk x={300} y={1470} w={420} items={<g transform="translate(-60 -8)"><Book /></g>} />
					<Side id={T6} x={620} y={G + 40} t={t} expr="shy" look={-0.9} s={0.24} {...SCRATCH_R} />
					<ClassDesk x={640} y={1460} w={380} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(2, 2) && t < WS(2, 2) + 1.4 && <Bang x={540} y={420} t={t} at={WS(2, 2)} text="У-У-У!" c="#ffd27a" />}</g>,
	},
	/* 3-4. Дома. Лёва: «Даш, это судьба. Или радио.» — «Я тебя ненавижу.» (Лёва — младший брат, это у них дома) */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.3], [5, 1.38]])],
		draw: (t) => {
			const hate = t > L(4) - 0.1;
			return (
				<g>
					<LivingRoom evening />
					<Sofa x={420} seatY={GY + 10} w={620} />
					<Side id={D6} x={380} y={G} t={t} sit={1} sitSide={1} spk="d" expr={hate ? 'meh' : 'cringe'} look={hate ? 1.1 : -0.2} tilt={hate ? 8 : 0} reachL={[-200, 1700]} {...(hate ? gest('girl', t, 0.6) : {reachR: [200, 1700]})} />
					<SofaFront x={420} seatY={GY + 10} w={620} />
					<Side id="lyova" x={820} y={G + 20} t={t} spk="l" expr={hate ? 'innocent' : 'cocky'} look={-1} lean={-6} tilt={-8} reachL={[-200, 260]} elbowL={[-400, 900]} />
				</g>
			);
		},
	},
	/* 5. В субботу Даша впервые пришла к Тиму домой. — landing, she presses the bell */
	{
		t0: L(5) - 0.2,
		cam: (lt) => [620, 1050, kf(lt, [[0, 1.05], [3, 1.1]])],
		draw: (t) => {
			const a = L(5) + 0.1, b = L(5) + 1.6, ring = WS(5, 6);
			const dx = 160 + 480 * ramp(t, a, b);
			const dF = FP_(D6, dx, G, t);
			const press = ramp(t, ring - 0.5, ring - 0.1) * (1 - ramp(t, ring + 0.5, ring + 0.9));
			return (
				<g>
					<Landing open={0} />
					<Side id={D6} x={dx} y={G} t={t} expr={t > b ? 'shy' : 'calm'} look={t > b ? 0.6 : 1} walk={t < b ? stepPh(t, a, b, 1.8) : undefined} reachR={press > 0.02 ? reachTo(dF, 1, [BELL[0] - 4, BELL[1] + 10]) : undefined} reachL={[-120, 600]} elbowL={[-400, 1000]} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(5, 6) && t < WS(5, 6) + 0.9 && <Bang x={900} y={700} t={t} at={WS(5, 6)} text="ДЗЫНЬ" c="#fff2a8" />}</g>,
	},
	/* 6. Дверь открыл не Тим. А девочка лет семи. С косичками и ложкой варенья. */
	{
		t0: L(6) - 0.15,
		cam: (lt) => [560, 1150, kf(lt, [[0, 1.1], [1.6, 1.1], [3.2, 1.35, 'io']])],
		draw: (t) => {
			const a = L(6) + 0.2, b = a + 0.8;
			const op = ramp(t, a, b);
			const sx = 600;
									return (
				<g>
					<Landing open={op} />
					<Side id={S6} x={sx} y={G - 60} t={t} spk="s" expr={t > WS(6, 6) ? 'innocent' : 'excited'} look={-0.6} reachL={op < 1 ? [-420, 700] : [-200, 1050]} reachR={[200, 760]} holdR={{node: <g transform="rotate(-20)"><rect x={-6} y={-90} width={12} height={110} rx={6} fill="#c8ccd4" stroke={OL} strokeWidth={4} /><ellipse cx={0} cy={-100} rx={22} ry={30} fill="#c8384a" stroke={OL} strokeWidth={4} /></g>, grip: 'fist', w: 10}} />
					<Side id={D6} x={250} y={G + 20} t={t} expr={t > a + 0.4 ? 'stunned' : 'shy'} look={0.9} reachL={[-120, 600]} elbowL={[-400, 1000]} />
				</g>
			);
		},
	},
	/* 7. «Ты Даша? Та самая, с радио?» */
	{
		t0: L(7) - 0.15,
		cam: (lt) => [600, 1060, kf(lt, [[0, 1.7], [2.6, 1.78]])],
		draw: (t) => (
			<g>
				<Landing open={1} />
				<Side id={S6} x={600} y={G - 60} t={t} spk="s" expr="excited" look={-0.7} tilt={Math.sin(t * 3) * 5 - 6} reachL={[-260, 700 + Math.sin(t * 5) * 40]} reachR={[200, 760]} holdR={{node: <g transform="rotate(-20)"><rect x={-6} y={-90} width={12} height={110} rx={6} fill="#c8ccd4" stroke={OL} strokeWidth={4} /><ellipse cx={0} cy={-100} rx={22} ry={30} fill="#c8384a" stroke={OL} strokeWidth={4} /></g>, grip: 'fist', w: 10}} />
			</g>
		),
	},
	/* 8. «Да что ж такое…» */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [300, 860, kf(lt, [[0, 1.9], [1.8, 2.0]])],
		draw: (t) => (
			<g>
				<Landing open={1} />
				<Side id={D6} x={250} y={G + 20} t={t} spk="d" expr="cringe" look={0.2} tilt={-10} reachR={[60, 150]} elbowR={[420, 900]} reachL={[-120, 600]} elbowL={[-400, 1000]} />
			</g>
		),
	},
	/* 9. «Он про тебя каждый день говорит. Даже во сне.» — Sonya whispers loudly */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [430, 1100, kf(lt, [[0, 1.4], [3.6, 1.5]])],
		draw: (t) => (
			<g>
				<Landing open={1} />
				<Side id={S6} x={600} y={G - 60} t={t} spk="s" expr="kiss" look={-1} lean={-8} tilt={-10} reachL={[-140, 120]} elbowL={[-380, 700]} reachR={[200, 760]} holdR={{node: <g transform="rotate(-20)"><rect x={-6} y={-90} width={12} height={110} rx={6} fill="#c8ccd4" stroke={OL} strokeWidth={4} /><ellipse cx={0} cy={-100} rx={22} ry={30} fill="#c8384a" stroke={OL} strokeWidth={4} /></g>, grip: 'fist', w: 10}} />
				<Side id={D6} x={250} y={G + 20} t={t} expr={t > WS(9, 6) ? 'caught' : 'shy'} look={0.9} tilt={6} reachL={[-120, 600]} elbowL={[-400, 1000]} />
			</g>
		),
		over: (t) => <g>{t > WS(9, 5) && <Hearts x={300} y={520} t={t} at={WS(9, 5)} n={4} />}</g>,
	},
	/* 10. Тим: «Соня! В комнату!» — the hall inside, Tim runs in */
	{
		t0: L(10) - 0.2,
		cam: (lt) => [620, 1120, kf(lt, [[0, 1.0], [2, 1.05]])],
		draw: (t) => {
			const a = L(10) - 0.2, b = L(10) + 0.9;
			const tx = 1400 - 400 * ramp(t, a, b);
			const so = ramp(t, LE(10) - 0.1, LE(10) + 1.4);
			return (
				<g>
					<Hall open={1} />
					<Side id={D6} x={690} y={G - 40} t={t} s={0.22} expr="stunned" look={0.8} reachL={[-120, 600]} elbowL={[-400, 1000]} />
					<Side id={S6} x={560 - 500 * so} y={G} t={t} expr={so > 0 ? 'pout' : 'innocent'} look={-0.8} walk={so > 0 && so < 1 ? stepPh(t, LE(10) - 0.1, LE(10) + 1.4, 2.2) : undefined} reachR={[200, 760]} holdR={{node: <g transform="rotate(-20)"><rect x={-6} y={-90} width={12} height={110} rx={6} fill="#c8ccd4" stroke={OL} strokeWidth={4} /><ellipse cx={0} cy={-100} rx={22} ry={30} fill="#c8384a" stroke={OL} strokeWidth={4} /></g>, grip: 'fist', w: 10}} />
					<Side id={T6} x={tx} y={G + 20} t={t} spk="t" expr="panic" look={-1} lean={t < b ? -6 : 0} walk={t < b ? stepPh(t, a, b, 3) : undefined} reachL={[-620, 520 + Math.sin(t * 6) * 40]} />
				</g>
			);
		},
	},
	/* 11. Тим выбежал в прихожую. В одном носке. */
	{
		t0: L(11) - 0.1,
		cam: (lt) => (lt + L(11) - 0.1 < WS(11, 4) - 0.25 ? [700, 1000, 1.0] : [540, 960, 1]),
		draw: (t) => {
			const sock = t > WS(11, 4) - 0.25;
			return sock ? <Feet t={t} /> : (
				<g>
					<Hall open={1} />
					<Side id={D6} x={690} y={G - 40} t={t} s={0.22} expr="confused" look={0.8} reachL={[-120, 600]} elbowL={[-400, 1000]} />
					<Side id={T6} x={1000} y={G + 20} t={t} expr="caught" look={-0.6} tilt={6} {...SCRATCH_R} />
				</g>
			);
		},
	},
	/* 12. Комната у Тима была странная. Пустые полки. Стены без плакатов. */
	{
		t0: L(12) - 0.2,
		cam: (lt) => [380 + 260 * kf(lt, [[0, 0], [4.6, 1, 'io']]), 1000, 0.95],
		draw: (t) => {
			const lk = t < WS(12, 6) ? -0.4 : t < WS(12, 8) ? 1.2 : 0.4;
			return (
				<g>
					<TimRoom t={t} />
					<Side id={D6} x={430} y={G} t={t} expr="confused" look={lk} tilt={lk * 4} reachL={[-200, 1150]} reachR={[200, 1150]} />
				</g>
			);
		},
	},
	/* 13-14. «Ты тут вообще живёшь?» — «Я… прибрался.» */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [540, 1080, kf(lt, [[0, 1.3], [3.4, 1.36]])],
		draw: (t) => {
			const tim = t > L(14) - 0.1;
			return (
				<g>
					<TimRoom t={t} />
					{two(t, tim ? 'sideeye' : 'confused', tim ? 'caught' : 'calm', {dx: 380, tx: 760, dp: tim ? {} : gest('girl', t, 0.8), tp: tim ? SCRATCH_R : {}, tl: tim ? 0.2 : -0.8, tt: tim ? 8 : 0})}
				</g>
			);
		},
	},
	/* 15. Тим пошёл ставить чайник. Даша осталась одна. */
	{
		t0: L(15) - 0.2,
		cam: (lt) => [560, 1080, 1.15],
		draw: (t) => {
			const a = L(15) + 0.2, b = WS(15, 4);
			const tx = 760 + 600 * ramp(t, a, b);
			return (
				<g>
					<TimRoom t={t} />
					<Side id={D6} x={380} y={G} t={t} expr={t > b ? 'worry' : 'calm'} look={t > b ? -0.6 : 0.9} reachL={[-200, 1150]} reachR={[200, 1150]} />
					{tx < 1300 && <Side id={T6} x={tx} y={G} t={t} expr="shy" look={0.9} walk={t > a && t < b ? stepPh(t, a, b, 1.8) : undefined} />}
				</g>
			);
		},
	},
	/* 16. Под кроватью лежал толстый альбом. */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [180, 1520, kf(lt, [[0, 2.2], [2.4, 2.5, 'io']])],
		draw: (t) => <g><TimRoom t={t} /></g>,
		over: (t) => <g>{t > WS(16, 3) && <Bang x={760} y={760} t={t} at={WS(16, 3)} text="?" c="#c9d8ff" />}</g>,
	},
	/* 17. «Я только одним глазком…» — Dasha holds the album */
	{
		t0: L(17) - 0.15,
		cam: (lt) => [420, 960, kf(lt, [[0, 1.6], [2, 1.7]])],
		draw: (t) => (
			<g>
				<TimRoom t={t} album={false} />
				<Side id={D6} x={420} y={G} t={t} spk="d" expr="caught" look={-0.4} tilt={-6} reachR={[250, 1000]} reachL={[-250, 1000]} holdR={{node: <g transform="scale(1.9)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}} />
			</g>
		),
		over: (t) => <g>{t > L(17) + 0.3 && <Drop x={600} y={600} t={t} at={L(17) + 0.3} />}</g>,
	},
	/* 18. На первой странице — девочка в луже. Первый класс. */
	{t0: L(18) - 0.2, screen: true, cam: [540, 960, 1], draw: (t) => <AlbumPage6 t={t} kind={0} flip={1 - ramp(t, L(18) - 0.2, L(18) + 0.3)} />},
	/* 19. На второй — девочка с косичками. Второй класс. */
	{t0: L(19) - 0.2, screen: true, cam: [540, 960, 1], draw: (t) => <AlbumPage6 t={t} kind={1} flip={1 - ramp(t, L(19) - 0.2, L(19) + 0.3)} />},
	/* 20. Дальше — Даша у доски. С зонтом. Злится. Смеётся. */
	{t0: L(20) - 0.2, screen: true, cam: [540, 960, 1], draw: (t) => <AlbumPage6 t={t} kind={2} flip={1 - ramp(t, L(20) - 0.2, L(20) + 0.3)} />},
	/* 21. Девять лет. Почти на каждой странице. */
	{t0: L(21) - 0.2, screen: true, cam: [540, 960, 1], draw: (t) => <AlbumPage6 t={t} kind={3} flip={((t - L(21)) * 1.6) % 1} />},
	/* 22. «Ты сумасшедший…» */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [420, 880, kf(lt, [[0, 2.0], [1.6, 2.1]])],
		draw: (t) => (
			<g>
				<TimRoom t={t} album={false} />
				<Side id={D6} x={420} y={G} t={t} spk="d" expr="teary" look={0.2} tilt={-4} reachR={[250, 1180]} reachL={[-250, 1180]} holdR={{node: <g transform="scale(1.9)"><AlbumT open={1} /></g>, grip: 'palm', w: 40}} />
			</g>
		),
	},
	/* 23-24. Тим: «Это не надо было смотреть.» Тим стоял в дверях. С двумя кружками. */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [600, 1060, kf(lt, [[0, 1.3], [5, 1.38]])],
		draw: (t) => (
			<g>
				<TimRoom t={t} album={false} />
				<Side id={T6} x={820} y={G} t={t} spk="t" expr={t < L(24) ? 'caught' : 'shy'} look={-0.9} tilt={-4} reachL={[-200, 980]} holdL={{node: MUG('#9ac0e8'), grip: 'cup', w: 30}} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
				<Side id={D6} x={360} y={G} t={t} expr="caught" look={1.1} reachR={[250, 980]} reachL={[-250, 980]} holdR={{node: <g transform="scale(1.9)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}} />
			</g>
		),
	},
	/* 25-28. «Почему ты молчал девять лет?» — «Потому что ты бы сказала "дурак".» — «Дурак.» — «Вот видишь.» */
	{
		t0: L(25) - 0.15,
		cam: (lt) => [560, 1080, kf(lt, [[0, 1.3], [6.5, 1.42]])],
		draw: (t) => {
			const de = t < L(26) ? 'worry' : t < L(27) - 0.1 ? 'tender' : t < L(28) ? 'pout' : 'shy';
			const te = t < L(26) ? 'shy' : t < L(27) ? 'tender' : t < L(28) ? 'caught' : 'happy';
			return (
				<g>
					<TimRoom t={t} album={false} />
					<Side id={D6} x={380} y={G} t={t} spk="d" expr={de} look={0.9} tilt={t > L(27) - 0.1 && t < L(28) ? 8 : 0} reachR={[250, 980]} reachL={[-250, 980]} holdR={{node: <g transform="scale(1.9)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}} />
					<Side id={T6} x={740} y={G} t={t} spk="t" expr={te} look={-0.9} tilt={t > L(28) ? 6 : 0} reachL={[-200, 980]} holdL={{node: MUG('#9ac0e8'), grip: 'cup', w: 30}} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
				</g>
			);
		},
	},
	/* 29. Они засмеялись. И проект по истории так никто и не открыл. */
	{
		t0: L(29) - 0.2,
		cam: (lt) => [560, 1060, kf(lt, [[0, 1.2], [3.6, 1.3]])],
		draw: (t) => {
			const laugh = Math.sin(t * 9) * 4;
			return (
				<g>
					<TimRoom t={t} album={false} />
					<Side id={D6} x={380} y={G} t={t} expr="joy" look={0.9} tilt={laugh} reachR={[250, 980]} reachL={[-250, 980]} holdR={{node: <g transform="scale(1.9)"><AlbumT open={0} /></g>, grip: 'palm', w: 40}} />
					<Side id={T6} x={740} y={G} t={t} expr="joy" look={-0.9} tilt={-laugh} reachL={[-200, 980]} holdL={{node: MUG('#9ac0e8'), grip: 'cup', w: 30}} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
				</g>
			);
		},
	},
	/* 30. Даша пошла мыть кружку на кухню. */
	{
		t0: L(30) - 0.2,
		cam: (lt) => [540, 1060, 1.1],
		draw: (t) => {
			const a = L(30) + 0.1, b = LE(30) + 0.3;
			const dx = 300 + 700 * ramp(t, a, b);
			return (
				<g>
					<TimRoom t={t} album={false} />
					<Side id={T6} x={240} y={G} t={t} expr="happy" look={0.9} reachL={[-200, 980]} holdL={{node: MUG('#9ac0e8'), grip: 'cup', w: 30}} reachR={[200, 1150]} />
					<Side id={D6} x={dx} y={G} t={t} expr="happy" look={1} walk={stepPh(t, a, b, 1.8)} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
				</g>
			);
		},
	},
	/* 31. На кухне от пола до потолка стояли коробки. Подписанные маркером. */
	{
		t0: L(31) - 0.2,
		cam: (lt) => [540 + 120 * kf(lt, [[0, 0], [5, 1, 'io']]), 1080 - 200 * kf(lt, [[0, 0], [5, 1, 'io']]), 0.95],
		draw: (t) => {
			const a = L(31) - 0.2, b = L(31) + 0.9;
			const dx = -100 + 380 * ramp(t, a, b);
			return (
				<g>
					<Kitchen t={t} />
					<Side id={D6} x={dx} y={G} t={t} expr={t > b ? 'stunned' : 'happy'} look={t > b ? 1.1 : 0.9} walk={t < b ? stepPh(t, a, b, 1.8) : undefined} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
				</g>
			);
		},
	},
	/* 32. «Книги». «Посуда». «Комната Тима». — labels one by one */
	{
		t0: L(32) - 0.2,
		cam: (lt) => {
			const t = lt + L(32) - 0.2;
			const i = t < WS(32, 1) - 0.15 ? 0 : t < WS(32, 2) - 0.15 ? 1 : 2;
			const B = BOXES[i];
			return [B[0] + 12, B[1] - B[2] * 0.34, i === 2 ? 2.6 : 2.9];
		},
		draw: (t) => <g><Kitchen t={t} /></g>,
	},
	/* 33. «Тим… а это что?» */
	{
		t0: L(33) - 0.15,
		cam: (lt) => [300, 880, kf(lt, [[0, 1.9], [2.4, 2.0]])],
		draw: (t) => (
			<g>
				<Kitchen t={t} />
				<Side id={D6} x={280} y={G} t={t} spk="d" expr="worry" look={1.2} tilt={4} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
			</g>
		),
	},
	/* 34. Соня: «Мы переезжаем! После Нового года!» */
	{
		t0: L(34) - 0.15,
		cam: (lt) => [420, 1180, kf(lt, [[0, 1.3], [2.8, 1.36]])],
		draw: (t) => {
			const hop = Math.abs(Math.sin((t - L(34)) * 7)) * 50 * (t < LE(34) ? 1 : 0);
			return (
				<g>
					<Kitchen t={t} />
					<Side id={D6} x={260} y={G} t={t} expr="stunned" look={0.9} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
					<g transform={`translate(0 ${-hop})`}><Side id={S6} x={540} y={G + 30} t={t} spk="s" expr="joy" look={-0.7} reachL={[-280, 200]} reachR={[280, 200]} /></g>
				</g>
			);
		},
	},
	/* 35. Тим замер в дверях кухни. */
	{
		t0: L(35) - 0.1,
		cam: (lt) => [180, 1000, kf(lt, [[0, 1.5], [1.8, 1.65]])],
		draw: (t) => (
			<g>
				<Kitchen t={t} />
				<R x={-130} y={420} w={300} h={1180} f="#d6dce4" r={4} sw={9} s="#6a5448" />
				<Side id={T6} x={20} y={G} t={t} expr="dread" look={1} reachL={[-200, 980]} holdL={{node: MUG('#9ac0e8'), grip: 'cup', w: 30}} reachR={[200, 1150]} />
				<Side id={D6} x={380} y={G} t={t} expr="stunned" look={-1.1} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} />
			</g>
		),
	},
	/* 36. «Ты знал? Ты всё это время знал?» */
	{
		t0: L(36) - 0.15,
		cam: (lt) => [380, 860, kf(lt, [[0, 2.0], [3, 2.1]])],
		draw: (t) => (
			<g>
				<Kitchen t={t} />
				<Side id={D6} x={380} y={G} t={t} spk="d" expr="teary" look={-1.1} tilt={-6} reachR={[200, 980]} holdR={{node: MUG('#f2a8b8'), grip: 'cup', w: 30}} reachL={[-300, 1000]} />
			</g>
		),
	},
	/* 37. «Я хотел сказать. Сегодня.» */
	{
		t0: L(37) - 0.15,
		cam: (lt) => [60, 860, kf(lt, [[0, 2.0], [2.6, 2.1]])],
		draw: (t) => (
			<g>
				<Kitchen t={t} />
				<R x={-130} y={420} w={300} h={1180} f="#d6dce4" r={4} sw={9} s="#6a5448" />
				<Side id={T6} x={20} y={G} t={t} spk="t" expr="sad" look={0.9} tilt={6} reachL={[-200, 980]} holdL={{node: MUG('#9ac0e8'), grip: 'cup', w: 30}} reachR={[200, 1150]} />
			</g>
		),
	},
	/* 38a. Даша взяла куртку. — the hall: her hand takes the jacket off the peg, she goes to the door */
	{
		t0: L(38) - 0.2,
		cam: (lt) => [600, 1060, 1.0],
		draw: (t) => {
			const peg: V2 = [320, 520];
			const grab = WS(38, 1) - 0.1, a = WS(38, 2) + 0.2, b = WS(38, 5);
			const k = ramp(t, a, b);
			const dx = 360 + 380 * k;
			const dF = FP_(D6, dx, G, t);
			const taken = t > grab + 0.35;
			const reach = t < grab + 0.35 ? lerp2([200, 1150], reachTo(dF, 1, [peg[0], peg[1] + 80]), ramp(t, grab - 0.4, grab)) : undefined;
			return (
				<g>
					<Hall open={0.85} />
					{!taken && <g transform={`translate(${peg[0]} ${peg[1] + 120})`}>{JACKET()}</g>}
					<Side id={D6} x={dx} y={G} t={t} expr="teary" look={k > 0 ? 1 : -1} walk={t > a && t < b ? stepPh(t, a, b, 1.6) : undefined} reachR={taken ? [300, 760] : reach} holdR={taken ? {node: <g transform="translate(0 110) scale(0.9)">{JACKET()}</g>, grip: 'fist', w: 14} : undefined} />
				</g>
			);
		},
	},
	/* 38b. Альбом остался открытым. На последней странице было пусто. */
	{t0: WS(38, 3) + 0.4, screen: true, cam: [540, 960, 1], draw: (t) => <EmptyPage t={t} />},
	/* 39-41. Тим один, к зрителю: «Я не хотел, чтобы она узнала так… Что мне теперь делать? Самый залайканный комментарий решит, что я сделаю.» */
	{
		t0: L(39) - 0.3,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.6], [9, 1.85]])],
		draw: (t) => {
			const ask = t > L(40) - 0.1, viewer = t > L(41) - 0.2;
			return (
				<g>
					<TimRoom t={t} album={false} />
					<g transform={`translate(260 ${GY - 220})`}><AlbumT open={1} /></g>
					<Side id={T6} x={560} y={G} t={t} spk="t" expr={viewer ? 'worry' : ask ? 'sad' : 'teary'} look={viewer ? 0 : ask ? 0.2 : -0.9} tilt={ask && !viewer ? -6 : 0} {...(viewer ? {reachR: [250, 720 + Math.sin(t * 3) * 30], elbowR: [480, 1150], reachL: [-200, 1100]} : ask ? {reachL: [-200, 1100], reachR: [200, 1100]} : SCRATCH_R)} />
				</g>
			);
		},
		over: (t) => <g>{t > L(40) + 0.4 && <Bang x={880} y={420} t={t} at={L(40) + 0.4} text="?" c="#c9d8ff" />}</g>,
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

/* subtitles: narrator white, Dasha pink, Tim light blue, Lyova yellow, Sonya peach, teacher lilac */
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
const HOT: Record<string, string> = {альбом: '#ffd27a', коробки: '#ffd27a', девять: '#ff8aa8', носке: '#ffd27a', пусто: '#a8d4ff', луже: '#a8d4ff', косичками: '#ffc8a0', кружками: '#ffd27a', переезжаем: '#ff6a6a', залайканный: '#ffd27a', комментарий: '#ffd27a'};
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

export const Zont6: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont6.wav')} />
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
