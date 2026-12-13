import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './parta2_words.json';
import {GY, HEART, OL, R, Tx} from './ZontSets';
import {MiraRoom} from './PartaSets';
import {SnapPencil} from './PartaProps';
import {LivingRoom, Sofa, SofaFront} from './Zont2Sets';
import {Bubble, ChatTop, Keyboard, Phone, PhoneFrame} from './ZontSets';
import {AptHall, DOOR, Kitchen2, FRIDGE, COUNTER_Y, PlanInsert, TvGlow, Dark, TvInsert, Easel, PortraitInsert, Knife, Board, TissueJar, Tissue, KeyCord, Confetti, TenK} from './PartaSets2';

/* «Сосед по парте», серия 2 «Прогул». Рассказчик Kup n; Мира m, Егор e, Катя k. */
export const PARTA2_SECONDS = data.total;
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
const IMPACTS: [number, number][] = [[WS0(3, 2), 0.12], [WS0(20, 7), 0.3]];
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
	const rL = armL ? undefined : reachL ?? rest(who, -1, t + seed);
	const rR = armR ? undefined : reachR ?? rest(who, 1, t + seed);
	const eL = rL ? elbowL ?? elbowOf(who, -1, rL) : undefined;
	const eR = rR ? elbowR ?? elbowOf(who, 1, rR) : undefined;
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
const PHONE = (t: number) => <g transform="scale(1.1)"><Phone c="#f4b4c8" t={t} scr="chat" /></g>;
/* a pink chair for posing: back behind her, seat, front legs drawn after */
const Chair: React.FC<{x: number; seatY?: number}> = ({x, seatY = GY + 10}) => (
	<g>
		<R x={x - 170} y={seatY - 470} w={340} h={460} f="#f4b4c8" r={70} sw={8} s={OL} />
		<path d={HEART} transform={`translate(${x} ${seatY - 270}) scale(4)`} fill="#f08aa8" />
		<R x={x - 190} y={seatY - 30} w={380} h={70} f="#f6c6d8" r={30} sw={8} s={OL} />
	</g>
);
const ChairFront: React.FC<{x: number; seatY?: number}> = ({x, seatY = GY + 10}) => (
	<g>{[-1, 1].map((k) => <rect key={k} x={x + k * 150 - 12} y={seatY + 40} width={24} height={180} fill={OL} />)}</g>
);
/* sofa layout: Mira left, Egor right */
const SX = 540, SW_ = 760, SMX = 400, SEX = 690;
const SofaScene: React.FC<{t: number; m?: Partial<FP>; e?: Partial<FP>; dark?: number; glow?: number; scare?: number; swap?: boolean; children?: React.ReactNode; front?: React.ReactNode}> = ({t, m = {}, e = {}, dark = 0.5, glow = 1, scare = 0, swap = false, children, front}) => {
	const M = <Side id={MI} x={SMX} y={G} t={t} sit={1} sitSide={1} expr="calm" look={0.2} reachL={[-200, 1650]} reachR={[200, 1650]} {...m} />;
	const E = <Side id={EG} x={SEX} y={G} s={ES} t={t} sit={1} sitSide={-1} expr="calm" look={-0.1} reachL={[-200, 1650]} reachR={[200, 1650]} {...e} />;
	return (
	<g>
		<LivingRoom evening />
		<Sofa x={SX} seatY={GY + 10} w={SW_} />
		{children}
		{swap ? E : M}
		{swap ? M : E}
		<SofaFront x={SX} seatY={GY + 10} w={SW_} />
		{front}
		{dark > 0 && <Dark k={dark} />}
		{glow > 0 && <TvGlow t={t} k={glow} scare={scare} />}
	</g>
	);
};
/* where the key hangs on sleeping Mira (screen) */
const keyAt = (t: number): V2 => {
	const e = eyeAt(MI, SMX, G, t, 1);
	return [e[0] + 6, e[1] + 250];
};

/* ================= shots ================= */
const SHOTS: Shot[] = [
	/* 0-2. 10 000: «Нас уже десять тысяч!» — «Э… спасибо.» — «А теперь смотрите, как мы прогуляли пары.» */
	{
		t0: 0,
		cam: (lt) => [560, 900, kf(lt, [[0, 1.15], [9.9, 1.25]])],
		draw: (t) => {
			const hug = ramp(t, L(2) - 0.1, L(2) + 0.4);
			const mx = 380 + 120 * hug;
			const eF = EF(t, 720);
			return (
				<g>
					<LivingRoom />
					<Side id={MI} x={mx} y={G} t={t} spk="m" expr={t > L(2) ? 'smug' : 'joy'} look={t > L(1) - 0.2 && t < L(2) ? 1 : 0} tilt={t > L(2) ? 8 : 4}
						{...(t < L(1) - 0.2 ? WAVE(t) : hug > 0 ? {reachR: reachTo(MF(t, mx), 1, [eF.x - 70, G - 560]), reachL: [-120, 1500] as V2} : HANDS_LOW)} />
					<Side id={EG} x={720} y={G} s={ES} t={t} spk="e" expr={t > L(1) - 0.2 ? 'shy' : 'stunned'} flush={ramp(t, L(1) - 0.2, L(1) + 0.3)} look={t > L(1) - 0.2 ? -0.5 : 0} tilt={-4}
						{...(t > L(1) - 0.2 && t < L(2) ? SCRATCH_R : {reachR: [200, 1500] as V2})} />
				</g>
			);
		},
		over: (t) => <g><Confetti t={t} at={0.05} /><TenK t={t} at={0.25} until={L(2) - 0.2} /></g>,
	},
	/* 3. Утро. Егор дёрнул входную дверь. Заперто. */
	{
		t0: L(3) - 0.3,
		cam: (lt) => [640, 1000, kf(lt, [[0, 1.2], [4, 1.32]])],
		draw: (t) => {
			const a = SW(3, 2), pull = t > a - 0.1 && t < a + 0.8;
			const eF = EF(t, 900);
			const h: V2 = [DOOR.handle[0] + (pull ? Math.sin(t * 40) * 10 : 0), DOOR.handle[1]];
			const reach = ramp(t, L(3), a - 0.1);
			return (
				<g>
					<AptHall t={t} rattle={pull ? 1 : 0} />
					<Side id={EG} x={900} y={G} s={ES} t={t} expr={t > SW(3, 5) ? 'dread' : 'worry'} look={-1} tilt={-4}
						reachL={reach > 0 ? lerp2([-200, 1500], reachTo(eF, -1, h), reach) : undefined} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(3) - 0.1} until={SW(3, 4)} text="УТРО" c="#ffd8a8" /><Cap t={t} at={SW(3, 5)} text="ЗАПЕРТО" c="#ff8aa8" y={330} /></g>,
	},
	/* 4. «Сегодня пар не будет. Я написала старосте, что мы заболели. Оба.» — she is right behind him */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [620, 970, kf(lt, [[0, 1.4], [5, 1.55]])],
		draw: (t) => (
			<g>
				<AptHall t={t} />
				<Side id={EG} x={880} y={G} s={ES} t={t} expr={t > L(4) + 0.4 ? 'shock' : 'worry'} look={-1} tilt={-6} reachL={[-200, 1300]} reachR={[200, 1300]} />
				<Side id={MI} x={420} y={G + 20} t={t} spk="m" expr="yandere" look={1} tilt={-8} {...(t > SW(4, 9) ? {reachR: [260, 280], elbowR: [480, 900] as V2} : HANDS_LOW)} />
			</g>
		),
		over: (t) => <Vig c="#2a0c1c" k={0.4} />,
	},
	/* 5. Егор: «Мы? Оба?» */
	{
		t0: L(5) - 0.1,
		cam: (lt) => [860, 880, kf(lt, [[0, 2.0], [1.6, 2.1]])],
		draw: (t) => (
			<g>
				<AptHall t={t} />
				<Side id={EG} x={880} y={G} s={ES} t={t} spk="e" expr="confused" look={-1} tilt={-6} reachR={t > SW(5, 1) ? [60, 950] : [200, 1300]} elbowR={t > SW(5, 1) ? [420, 1300] : undefined} />
			</g>
		),
	},
	/* 6. «Вместе болеем. Вместе выздоравливаем.» */
	{
		t0: L(6) - 0.1,
		cam: (lt) => [460, 900, kf(lt, [[0, 1.9], [2.7, 2.0]])],
		draw: (t) => (
			<g>
				<AptHall t={t} />
				<Side id={MI} x={420} y={G + 20} t={t} spk="m" expr="happy" look={0.8} tilt={8} {...gest('girl', t, 0.7)} />
			</g>
		),
	},
	/* 7. На холодильнике висел план. С сердечками. */
	{
		t0: L(7) - 0.3,
		cam: (lt) => [760, 1060, kf(lt, [[0, 1.15], [3, 1.3]])],
		draw: (t) => {
			const mF = MF(t, 760);
			const pt = t > SW(7, 3) - 0.3;
			return (
				<g>
					<Kitchen2 t={t} />
					<Side id={EG} x={360} y={G} s={ES} t={t} expr="worry" look={1} reachL={[-200, 1400]} reachR={[200, 1400]} />
					<Side id={MI} x={760} y={G + 10} t={t} expr="happy" look={pt ? 1 : -0.6} tilt={4} reachR={pt ? reachTo(mF, 1, [FRIDGE.x + 160, FRIDGE.y + 640]) : [200, 1450]} reachL={[-200, 1450]} />
				</g>
			);
		},
	},
	/* 8. План на весь экран; она читает */
	{
		t0: L(8) - 0.2,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <PlanInsert t={t} k={kf(t, [[L(8) - 0.2, 0], [SW(8, 0), 0.25], [SW(8, 4) - 0.1, 0.25], [SW(8, 4) + 0.1, 0.5], [SW(8, 7) - 0.1, 0.5], [SW(8, 7) + 0.1, 0.75], [SW(8, 10) - 0.1, 0.75], [SW(8, 12) + 0.1, 1]])} />,
	},
	/* 9-10. «А можно…» — «Нельзя.» */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [560, 980, kf(lt, [[0, 1.45], [2.8, 1.55]])],
		draw: (t) => {
			const no = t > L(10) - 0.15;
			return (
				<g>
					<Kitchen2 t={t} />
					<Side id={EG} x={720} y={G} s={ES} t={t} spk="e" expr={no ? 'sad' : 'worry'} look={-1} tilt={no ? 6 : -4} {...(no ? {reachR: [200, 1400] as V2} : {reachR: [300, 420] as V2, elbowR: [480, 950] as V2})} />
					<Side id={MI} x={400} y={G + 10} t={t} spk="m" expr={no ? 'yandere' : 'calm'} look={1} tilt={no ? -8 : 0} {...(no ? {reachR: [220, 300 + Math.sin(t * 12) * 20] as V2, elbowR: [460, 900] as V2} : {reachR: [200, 1450] as V2})} />
				</g>
			);
		},
	},
	/* 11. Мира позировала час. И ни разу не моргнула. */
	{
		t0: L(11) - 0.3,
		cam: (lt) => [540, 1060, kf(lt, [[0, 1.15], [3.4, 1.25]])],
		draw: (t) => {
			const eF = EF(t, 880);
			return (
				<g>
					<MiraRoom t={t} photos={1} />
					<Chair x={300} />
					<Side id={MI} x={300} y={G} t={t} sit={1} sitSide={1} expr="alert" look={1} tilt={0} reachL={[-150, 1650]} reachR={[150, 1650]} elbowL={[-380, 1250]} elbowR={[380, 1250]} />
					<ChairFront x={300} />
					<Easel x={700} />
					<Side id={EG} x={880} y={G} s={ES} t={t} expr="calm" look={-1} reachL={reachTo(eF, -1, [740 + Math.sin(t * 6) * 20, 980 + Math.cos(t * 5) * 30])} holdL={{node: <g transform="rotate(90)"><SnapPencil /></g>, grip: 'fist', rot: 40}} />
				</g>
			);
		},
		over: (t) => <Cap t={t} at={L(11)} until={LE(11) + 0.2} text="10:00 → 11:00" />,
	},
	/* 12. «Почему я тут не улыбаюсь?» — the portrait */
	{
		t0: L(12) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <PortraitInsert t={t} smile={0} />,
	},
	/* 13. Егор: «Ты так… смотришь.» */
	{
		t0: L(13) - 0.1,
		cam: (lt) => [860, 900, kf(lt, [[0, 1.9], [1.8, 2.0]])],
		draw: (t) => (
			<g>
				<MiraRoom t={t} photos={1} />
				<Easel x={700} />
				<Side id={EG} x={880} y={G} s={ES} t={t} spk="e" expr="worry" look={-1} tilt={-6} reachL={[-200, 1300]} {...SCRATCH_R} />
			</g>
		),
	},
	/* 14. Мира улыбнулась. Слишком широко. */
	{
		t0: L(14) - 0.15,
		cam: (lt) => [300, 960, kf(lt, [[0, 1.9], [0.8, 1.9], [1.4, 2.4, 'out']])],
		draw: (t) => (
			<g>
				<MiraRoom t={t} photos={1} />
				<Chair x={300} />
				<Side id={MI} x={300} y={G} t={t} sit={1} sitSide={1} expr={t > SW(14, 0) + 0.3 ? 'evil' : 'alert'} look={0.6} tilt={t > SW(14, 0) + 0.3 ? -6 : 0} reachL={[-150, 1650]} reachR={[150, 1650]} elbowL={[-380, 1250]} elbowR={[380, 1250]} />
				<ChairFront x={300} />
			</g>
		),
		over: (t) => <Vig c="#2a0c1c" k={t > SW(14, 2) ? 0.55 : 0.3} />,
	},
	/* 14b. the redrawn portrait */
	{
		t0: SW(14, 2) + 0.2,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <PortraitInsert t={t} smile={ramp(t, SW(14, 2) + 0.2, SW(14, 2) + 0.7)} />,
	},
	/* 15. Егор: «Так… тоже страшно.» */
	{
		t0: L(15) - 0.1,
		cam: (lt) => [860, 900, kf(lt, [[0, 2.0], [2, 2.1]])],
		draw: (t) => (
			<g>
				<MiraRoom t={t} photos={1} />
				<Easel x={700} />
				<Side id={EG} x={880} y={G} s={ES} t={t} spk="e" expr="dread" flush={0.8} look={-1} tilt={6} reachL={[-200, 1050]} reachR={[200, 1050]} elbowL={[-450, 1300]} elbowR={[450, 1300]} />
			</g>
		),
		over: (t) => <Drop x={720} y={620} t={t} at={L(15)} />,
	},
	/* 16-17. Егору доверили лук. «Он… щиплется.» */
	{
		t0: L(16) - 0.3,
		cam: (lt) => [560, 1020, kf(lt, [[0, 1.4], [3.6, 1.5]])],
		draw: (t) => {
			const eF = EF(t, 520);
			const cut = ramp(t, L(16) + 0.3, L(16) + 2.2);
			const chop = Math.abs(Math.sin((t - L(16)) * Math.PI / 0.32));
			const cry = t > L(17) - 0.3;
			return (
				<g>
					<Kitchen2 t={t}><g transform={`translate(600 ${COUNTER_Y - 2})`}><Board cut={cut} /></g></Kitchen2>
					<Side id={EG} x={520} y={G} s={ES} t={t} spk="e" expr={cry ? 'cry' : 'calm'} look={0.3} tilt={cry ? 6 : 0}
						reachR={reachTo(eF, 1, [600 + 40 * cut, COUNTER_Y - 70 - (cry ? 30 : chop * 40)])} holdR={{node: <Knife />, grip: 'fist', rot: 180}}
						reachL={cry ? [-60, 300] : reachTo(eF, -1, [520, COUNTER_Y - 30])} elbowL={cry ? [-420, 950] as V2 : undefined} />
					<Side id={MI} x={880} y={G + 10} t={t} expr="dreamy" look={-1} tilt={6} reachL={[-200, 1450]} reachR={[200, 1450]} />
				</g>
			);
		},
	},
	/* 18. Мира вытерла ему слёзы. А салфетку убрала в баночку. */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [640, 980, kf(lt, [[0, 1.45], [4, 1.55]])],
		draw: (t) => {
			const eF = EF(t, 520), mF = MF(t, 820, G + 10);
			const cheek: V2 = [eyeAt(EG, 520, G, t, 0, ES)[0] + 50, eyeAt(EG, 520, G, t, 0, ES)[1] + 60];
			const wipe = ramp(t, L(18), SW(18, 3)) * (1 - ramp(t, SW(18, 4), SW(18, 5)));
			const put = ramp(t, SW(18, 5), SW(18, 7));
			const jar: V2 = [1010, COUNTER_Y - 60];
			const inJar = t > SW(18, 7) + 0.1;
			const handTo = wipe > 0.02 ? lerp2([200, 1450], reachTo(mF, -1, [cheek[0] + Math.sin(t * 10) * 12, cheek[1]]), wipe) : put > 0 ? reachTo(mF, -1, lerp2([700, 1250], [jar[0] - 40, jar[1] - 40], put)) : undefined;
			return (
				<g>
					<Kitchen2 t={t}>
						<g transform={`translate(600 ${COUNTER_Y - 2})`}><Board cut={1} /></g>
						<g transform={`translate(${jar[0]} ${COUNTER_Y + 2})`}><TissueJar n={inJar ? 3 : 2} /></g>
					</Kitchen2>
					<Side id={EG} x={520} y={G} s={ES} t={t} expr={wipe > 0.5 ? 'shy' : 'cry'} flush={wipe > 0.5 ? 0.6 : 0} look={0.8} tilt={4} reachR={reachTo(eF, 1, [610, COUNTER_Y - 40])} holdR={{node: <Knife />, grip: 'fist', rot: 180}} />
					<Side id={MI} x={820} y={G + 10} t={t} expr="tender" look={put > 0.3 ? 0.6 : -1} tilt={-6} reachL={handTo ?? [-200, 1450]} holdL={!inJar && (wipe > 0.02 || put > 0) ? {node: <Tissue />, grip: 'pinch'} : undefined} reachR={[200, 1450]} />
				</g>
			);
		},
	},
	/* 19. «На память.» */
	{
		t0: L(19) - 0.1,
		cam: (lt) => [820, 900, kf(lt, [[0, 2.0], [1.5, 2.15]])],
		draw: (t) => (
			<g>
				<Kitchen2 t={t} />
				<Side id={MI} x={820} y={G + 10} t={t} spk="m" expr="inlove" look={0} tilt={10} reachR={[110, 600]} elbowR={[430, 1150]} holdR={{node: <g transform="translate(0 30)"><TissueJar n={3} /></g>, grip: 'cup', w: 44}} reachL={[-150, 1300]} />
			</g>
		),
		over: (t) => <g><Hearts x={540} y={700} t={t} at={L(19)} n={5} /><Vig c="#2a0c1c" k={0.35} /></g>,
	},
	/* 20a. Вечером включили ужастик. */
	{
		t0: L(20) - 0.3,
		cam: (lt) => [545, 1180, kf(lt, [[0, 1.3], [2.5, 1.4]])],
		draw: (t) => <SofaScene t={t} m={{expr: 'calm', look: 0}} e={{expr: 'worry', look: 0}} />,
		over: (t) => <Cap t={t} at={L(20) - 0.2} until={SW(20, 3)} text="18:00 · КИНО" c="#c9d8ff" />,
	},
	/* 20b. the film: the scare */
	{
		t0: SW(20, 3) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <TvInsert t={t} scare={ramp(t, SW(20, 7) - 0.2, SW(20, 7) + 0.05)} />,
	},
	/* 20c. Егор схватил Миру за руку. */
	{
		t0: SW(20, 8) - 0.15,
		cam: (lt) => [545, 1080, kf(lt, [[0, 1.6], [1.6, 1.75]])],
		draw: (t) => {
			const P: V2 = [545, G - 330];
			const k = ramp(t, SW(20, 8) - 0.15, SW(20, 8) + 0.15);
			return (
				<SofaScene t={t} swap scare={1 - ramp(t, SW(20, 8), SW(20, 8) + 0.4)}
					m={{expr: 'stunned', look: 0.6, reachR: lerp2([200, 1650], reachTo(FP_(MI, SMX, G, t, {sit: 1}), 1, P), k)}}
					e={{expr: 'panic', look: -0.4, tilt: -6, lean: -3, reachL: lerp2([-200, 1650], reachTo(FP_(EG, SEX, G, t, {sit: 1, s: ES * 1.1, lean: -3}), -1, [P[0] + 38, P[1] + 14]), k), reachR: [200, 1200]}} />
			);
		},
		over: (t) => <Bang x={760} y={560} t={t} at={SW(20, 8)} until={LE(20) + 0.2} />,
	},
	/* 21. «Ты… сам взял меня за руку.» */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [430, 1000, kf(lt, [[0, 1.85], [2.3, 2.0]])],
		draw: (t) => {
			const P: V2 = [545, G - 330];
			return <SofaScene t={t} swap m={{spk: 'm', expr: 'blush', flush: ramp(t, L(21), L(21) + 0.6), look: 0.8, tilt: 6, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1}), 1, P)}} e={{expr: 'panic', look: 0, reachL: reachTo(FP_(EG, SEX, G, t, {sit: 1, s: ES * 1.1}), -1, [P[0] + 38, P[1] + 14])}} />;
		},
	},
	/* 22. «Это случайно.» */
	{
		t0: L(22) - 0.1,
		cam: (lt) => [660, 1000, kf(lt, [[0, 1.85], [1.2, 1.95]])],
		draw: (t) => {
			const P: V2 = [545, G - 330];
			return <SofaScene t={t} swap m={{expr: 'blush', flush: 1, look: 0.8, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1}), 1, P)}} e={{spk: 'e', expr: 'shy', flush: 1, look: 1, tilt: 8, reachL: reachTo(FP_(EG, SEX, G, t, {sit: 1, s: ES * 1.1}), -1, [P[0] + 38, P[1] + 14])}} />;
		},
	},
	/* 23. «Это считается.» */
	{
		t0: L(23) - 0.1,
		cam: (lt) => [545, 1060, kf(lt, [[0, 1.6], [1.8, 1.7]])],
		draw: (t) => {
			const P: V2 = [545, G - 330];
			return <SofaScene t={t} swap m={{spk: 'm', expr: 'smug', flush: 0.5, look: 1, tilt: 10, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1}), 1, P)}} e={{expr: 'shy', flush: 1, look: 1, tilt: 8, reachL: reachTo(FP_(EG, SEX, G, t, {sit: 1, s: ES * 1.1}), -1, [P[0] + 38, P[1] + 14])}} />;
		},
		over: (t) => <Hearts x={420} y={760} t={t} at={L(23)} n={5} />,
	},
	/* 24. В кармане у Миры завибрировал телефон Егора. */
	{
		t0: L(24) - 0.15,
		cam: (lt) => [480, 1100, kf(lt, [[0, 1.6], [2.8, 1.7]])],
		draw: (t) => {
			const take = ramp(t, SW(24, 5), SW(24, 5) + 0.5);
			const buzz = t > SW(24, 4) && t < SW(24, 4) + 1.6 ? Math.sin(t * 70) * 4 : 0;
			const pocket: V2 = [SMX + 70, G - 150];
			return (
				<SofaScene t={t} glow={0.6}
					m={{expr: take > 0.5 ? 'sideeye' : 'alert', look: take > 0.5 ? 0 : 0.2, reachR: take > 0 ? lerp2(reachTo(FP_(MI, SMX, G, t, {sit: 1}), 1, pocket), [150, 1050], take) : [200, 1650], elbowR: take > 0.5 ? [420, 1350] as V2 : undefined, holdR: take > 0 ? {node: PHONE(t), grip: 'palm', w: 40} : undefined}}
					e={{expr: 'confused', look: -1}}
					front={take <= 0 ? <g transform={`translate(${pocket[0] + buzz} ${pocket[1]}) rotate(80) scale(0.3)`}><Phone c="#4a5060" t={t} scr="chat" /></g> : null} />
			);
		},
		over: (t) => <g>{t > SW(24, 4) && t < SW(24, 4) + 1.6 && <Bang x={380} y={1000} t={t} at={SW(24, 4)} text="ВЖЖ" c="#c9d8ff" />}</g>,
	},
	/* 25-27. переписка: Катя — «Ты живой? Тебя нет на парах.» Мира печатает: «Живой. Занят. Не пиши.» */
	{
		t0: L(25) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const nW = Math.max(0, [0, 1, 2, 3].filter((k) => t >= SW(27, k) + 0.1).length);
			const typed = ['Живой.', 'Занят.', 'Не', 'пиши.'].slice(0, nW).join(' ');
			const typing = t > L(26) && t < LE(27) + 0.2;
			const sent = t > LE(27) + 0.2;
			return (
				<PhoneFrame time="19:42" tilt={-2} dark bg="#2a1c30">
					<rect width={708} height={1448} fill="#f2ecf6" />
					<ChatTop name="Катя" sub="в сети" c="#e8a070" />
					<Bubble y={260} text={['Егор, ты где?']} av="К" avC="#e8a070" time="10:15" />
					<g opacity={ramp(t, L(25) - 0.1, L(25) + 0.2)}><Bubble y={430} text={['Ты живой?', 'Тебя нет на парах.']} av="К" avC="#e8a070" time="19:42" /></g>
					{sent && <Bubble y={680} text={['Живой. Занят.', 'Не пиши.']} me read time="19:43" />}
					{typing && (
						<g>
							<rect x={20} y={780} width={668} height={100} rx={50} fill="#fff" stroke="#cfc4dc" strokeWidth={3} />
							<Tx x={60} y={845} s={40} a="start">{typed}{Math.floor(t * 3) % 2 ? '|' : ''}</Tx>
							<Keyboard y={900} hit={nW > 0 || t > L(26) + 0.4 ? Math.floor(t * 9) % 31 : -1} />
						</g>
					)}
				</PhoneFrame>
			);
		},
	},
	/* 27b. Мира кладёт телефон обратно, холодно */
	{
		t0: LE(27) + 0.25,
		cam: (lt) => [420, 980, 1.9],
		draw: (t) => <SofaScene t={t} glow={0.6} m={{expr: 'yandere', look: 0, tilt: -6, reachR: [150, 1050], elbowR: [420, 1350], holdR: {node: PHONE(t), grip: 'palm', w: 40}}} e={{expr: 'worry', look: -1}} />,
		over: () => <Vig c="#1a0410" k={0.5} />,
	},
	/* 28. Ночью Мира уснула на диване. Держа Егора за рукав. */
	{
		t0: L(28) - 0.4,
		cam: (lt) => [545, 1120, kf(lt, [[0, 1.3], [4.2, 1.45]])],
		draw: (t) => {
			const sleeve: V2 = [SEX - 70, G - 420];
			return (
				<SofaScene t={t} dark={0.62} glow={0.25}
					m={{expr: 'sleep', mouth: 0, look: 0.4, tilt: 14, lean: 4, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1, lean: 4}), 1, sleeve)}}
					e={{expr: 'worry', look: -0.8, tilt: -4}}
					front={<Zz x={300} y={1000} t={t} />} />
			);
		},
		over: (t) => <Cap t={t} at={L(28) - 0.2} until={SW(28, 4)} text="НОЧЬ" c="#c9b6ea" />,
	},
	/* 29. Ключ от двери висел у неё на шее. */
	{
		t0: L(29) - 0.15,
		cam: (lt) => {
			const k = keyAt(lt + L(29));
			return [k[0], k[1] - 60, kf(lt, [[0, 2.4], [2.4, 2.7]])];
		},
		draw: (t) => {
			const k = keyAt(t);
			return (
				<SofaScene t={t} dark={0.55} glow={0.25} m={{expr: 'sleep', mouth: 0, look: 0.4, tilt: 14, lean: 4, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1, lean: 4}), 1, [SEX - 70, G - 420])}} e={{expr: 'worry', look: -0.8}}
					front={<g><path d={`M ${k[0] - 60} ${k[1] - 120} Q ${k[0]} ${k[1] - 10} ${k[0] + 60} ${k[1] - 120}`} stroke="#f08aa8" strokeWidth={5} fill="none" /><g transform={`translate(${k[0]} ${k[1]}) scale(0.9)`}><KeyCord /></g><circle cx={k[0]} cy={k[1] + 20} r={60} fill="#fff4c8" opacity={0.15 + 0.1 * Math.sin(t * 4)} /></g>} />
			);
		},
	},
	/* 30. Егор: «Можно уйти…» */
	{
		t0: L(30) - 0.2,
		cam: (lt) => [SEX - 20, 960, kf(lt, [[0, 1.9], [1.3, 2.0]])],
		draw: (t) => <SofaScene t={t} dark={0.55} glow={0.25} m={{expr: 'sleep', mouth: 0, look: 0.4, tilt: 14, lean: 4, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1, lean: 4}), 1, [SEX - 70, G - 420])}} e={{spk: 'e', expr: 'worry', look: -0.6, tilt: -8}} />,
	},
	/* 31. Он снял ключ. Посмотрел на Миру. И повесил обратно. */
	{
		t0: L(31) - 0.1,
		cam: (lt) => [530, 1000, kf(lt, [[0, 1.75], [4.6, 1.9]])],
		draw: (t) => {
			const k = keyAt(t);
			const off = ramp(t, SW(31, 1) - 0.1, SW(31, 2) + 0.2), back = ramp(t, SW(31, 6), SW(31, 7) + 0.2);
			const eF = FP_(EG, SEX, G, t, {sit: 1, s: ES * 1.1});
			const hold = lerp2(k, [SEX - 40, G - 520], off * (1 - back));
			const reachK = ramp(t, L(31) - 0.1, SW(31, 1) - 0.1) * (1 - ramp(t, SW(31, 7) + 0.3, SW(31, 7) + 0.8));
			const holding = t > SW(31, 1) - 0.1 && t < SW(31, 7) + 0.3;
			return (
				<SofaScene t={t} dark={0.55} glow={0.25} m={{expr: 'sleep', mouth: 0, look: 0.4, tilt: 14, lean: 4, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1, lean: 4}), 1, [SEX - 70, G - 420])}}
					e={{expr: t > SW(31, 3) && t < SW(31, 6) ? 'tender' : 'worry', look: -1, tilt: -6, reachL: reachK > 0 ? lerp2([-200, 1650], reachTo(eF, -1, [hold[0] + 6, hold[1] + 30]), reachK) : undefined, holdL: holding ? {node: <KeyCord len={60} />, grip: 'pinch'} : undefined}}
					front={!holding ? <g><path d={`M ${k[0] - 60} ${k[1] - 120} Q ${k[0]} ${k[1] - 10} ${k[0] + 60} ${k[1] - 120}`} stroke="#f08aa8" strokeWidth={5} fill="none" /><g transform={`translate(${k[0]} ${k[1]}) scale(0.9)`}><KeyCord /></g></g> : null} />
			);
		},
	},
	/* 32. Ключ был в руке. Но Егор почему-то остался. */
	{
		t0: L(32) - 0.2,
		cam: (lt) => [545, 1100, kf(lt, [[0, 1.45], [3.8, 1.6]])],
		draw: (t) => {
			const k = keyAt(t);
			return (
				<SofaScene t={t} dark={0.55} glow={0.25} m={{expr: 'sleep', mouth: 0, look: 0.4, tilt: 14, lean: 4, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1, lean: 4}), 1, [SEX - 70, G - 420])}}
					e={{expr: 'tender', flush: 0.4, look: -0.9, tilt: -10, lean: -2}}
					front={<g><path d={`M ${k[0] - 60} ${k[1] - 120} Q ${k[0]} ${k[1] - 10} ${k[0] + 60} ${k[1] - 120}`} stroke="#f08aa8" strokeWidth={5} fill="none" /><g transform={`translate(${k[0]} ${k[1]}) scale(0.9)`}><KeyCord /></g></g>} />
			);
		},
		over: (t) => <Hearts x={540} y={800} t={t} at={SW(32, 5)} n={3} />,
	},
	/* 33. Мира приоткрывает глаз: «Я знала.» */
	{
		t0: L(33) - 0.3,
		cam: (lt) => [SMX + 20, 930, kf(lt, [[0, 2.2], [1.8, 2.5]])],
		draw: (t) => {
			const k = keyAt(t);
			return (
				<SofaScene t={t} dark={0.5} glow={0.25} m={{spk: 'm', expr: t > L(33) - 0.1 ? 'yandere' : 'sleep', look: 0.3, tilt: 14, lean: 4, reachR: reachTo(FP_(MI, SMX, G, t, {sit: 1, lean: 4}), 1, [SEX - 70, G - 420])}} e={{expr: 'tender', look: -0.9}}
					front={<g><path d={`M ${k[0] - 60} ${k[1] - 120} Q ${k[0]} ${k[1] - 10} ${k[0] + 60} ${k[1] - 120}`} stroke="#f08aa8" strokeWidth={5} fill="none" /><g transform={`translate(${k[0]} ${k[1]}) scale(0.9)`}><KeyCord /></g></g>} />
			);
		},
		over: (t) => <g><Vig c="#1a0410" k={0.6} /><Cap t={t} at={LE(33) + 0.3} text="ПРОДОЛЖЕНИЕ СЛЕДУЕТ…" c="#ffb8d2" y={330} /></g>,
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
const HOT: Record<string, string> = {тысяч: '#ffd27a', заперто: '#ff6a8a', оба: '#ff6a8a', вместе: '#ff8aa8', нельзя: '#ff6a8a', широко: '#ff6a8a', страшно: '#a8d4ff', баночку: '#ffd27a', память: '#ff8aa8', руку: '#ffd27a', считается: '#ff8aa8', пиши: '#ff6a8a', ключ: '#ffd27a', остался: '#ff8aa8', знала: '#ff6a8a'};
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

export const Parta2: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/parta2.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 16} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{drawSmooth(shot, t)}</g>
				{!shot.screen && <Vig />}
				{shot.over?.(t, lt)}
				<CutFlash t={t} at={shot.t0} />
				{black(kf(t, [[TOTAL - 0.6, 0], [TOTAL, 1]]))}
			</svg>
			<Subs t={t} y={shot.screen ? 1700 : 1500} />
		</AbsoluteFill>
	);
};
