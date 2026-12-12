import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, FigOutfit, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';
import data from './parta1_words.json';
import {GY, HEART, OL, R, Tx} from './ZontSets';
import {Pen} from './SosedSets';
import {ClassroomP, BackDesk, DeskTop, SchoolGate, NightPark, ParkBench, ParkBenchFront, MiraRoom, PinkBed, PinkBlanket} from './PartaSets';
import {Thermos, ThermoCup, Notebook, NotebookPage, BreakfastTray, SnapPencil} from './PartaProps';

/* «Сосед по парте», серия 1 «Тетрадь». Рассказчик Kup n; Мира m, Егор e, Катя k, учительница u. */
export const PARTA1_SECONDS = data.total;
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
const SPK: Record<string, string> = {mira: 'm', egor: 'e', katya: 'k', teacher: 'u'};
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
const IMPACTS: [number, number][] = [[WS0(0, 4), 0.18], [L(25) + 0.05, 0.3], [L(35) + 0.2, 0.2]];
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

/* ================= «Сосед по парте» 1 ================= */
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



const MI = 'mira' as CastId, EG = 'egor' as CastId, KA = 'katya' as CastId, TE = 'teacher' as CastId;
/* the last desk: Mira on the left seat, Egor on the right */
const DK = {x: 600, y: 1340, w: 760};
const MX = 420, EX = 790, MY = G + 60, EY = G + 40, ES = 0.24;
const MF = (t: number, x = MX, y = MY) => FP_(MI, x, y, t);
const EF = (t: number, x = EX, y = EY) => FP_(EG, x, y, t, {s: ES * 1.1});
const gest = (who: 'girl' | 'boy', t: number, k = 1, sd = 1): Partial<FP> => (sd > 0 ? {reachR: [who === 'girl' ? 400 : 440, 1060 - 150 * k + 40 * Math.sin(t * 4)]} : {reachL: [who === 'girl' ? -400 : -440, 1060 - 150 * k + 40 * Math.sin(t * 4 + 1)]});
const SCRATCH_R: Partial<FP> = {reachR: [260, -60], elbowR: [520, 520]};
const CHEEK_R = (t: number): Partial<FP> => ({reachR: [210 + Math.sin(t * 2.4) * 25, 300 + Math.sin(t * 2.4) * 30], elbowR: [440, 1000]});
const WHISPER_L: Partial<FP> = {reachL: [-150, 330], elbowL: [-430, 950]};
const PENCIL = (snap = 0) => <SnapPencil snap={snap} />;
/* Egor drawing: the right hand moves on the desk with a pencil */
const drawHand = (t: number, F: FigPos, on = true): Partial<FP> => (on ? {reachR: reachTo(F, 1, [F.x + 70 + Math.sin(t * 7) * 14, DK.y - 6 + Math.cos(t * 9) * 5]), holdR: {node: PENCIL(), grip: 'fist', rot: -30}} : {});
/* a notebook lying on the desk (seen from the front: squashed) */
const NB = (x: number, open = 0) => <g transform={`translate(${x} -10) scale(1.1 0.34)`}><Notebook open={open} /></g>;
const dim = (k = 0.25, c = '#1a0c18') => <rect x={-600} y={-200} width={2400} height={2400} fill={c} opacity={k} />;
const black = (k: number) => (k > 0 ? <rect width={1080} height={1920} fill="#000" opacity={clamp(k)} /> : null);
const Zz: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g>
		<Tx x={x} y={y - ((t * 30) % 60)} s={50} c="#c9b6ea" op={0.7}>z</Tx>
		<Tx x={x + 50} y={y - 60 - ((t * 30 + 30) % 60)} s={64} c="#c9b6ea" op={0.6}>Z</Tx>
	</g>
);
/* a close-up arm entering the frame: sleeve from `from` to the wrist `to`, a hand, maybe holding something */
const ArmIn: React.FC<{from: V2; to: V2; c: string; cs?: string; w?: number; grip?: 'open' | 'pinch'; item?: React.ReactNode; up?: number}> = ({from, to, c, cs, w = 130, grip = 'open', item, up = 1}) => {
	const deg = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
	const fl = grip === 'pinch' ? 0.32 : 0.6;
	return (
		<g>
			<line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={OL} strokeWidth={w + 14} strokeLinecap="round" />
			<line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />
			<g transform={`translate(${to[0]} ${to[1]}) rotate(${deg})`}>
				<rect x={-w * 0.25} y={-w * 0.56} width={w * 0.34} height={w * 1.12} rx={w * 0.14} fill={cs ?? c} stroke={OL} strokeWidth={6} />
				<ellipse cx={w * 0.5} cy={0} rx={w * 0.46} ry={w * 0.4} fill={SKIN} stroke={INK} strokeWidth={6} />
				{item && <g transform={`translate(${w * (0.75 + fl)} ${up * w * 0.05})`}>{item}</g>}
				{[-0.27, -0.09, 0.09, 0.27].map((k, i) => (
					<rect key={i} x={w * 0.62} y={k * w - w * 0.085} width={w * (fl + (i === 1 || i === 2 ? 0.08 : 0))} height={w * 0.17} rx={w * 0.085} fill={SKIN} stroke={INK} strokeWidth={5} />
				))}
				<rect x={w * 0.42} y={-up * w * 0.5 - w * 0.09} width={w * 0.5} height={w * 0.18} rx={w * 0.09} fill={SKIN} stroke={INK} strokeWidth={5} transform={`rotate(${up * 24} ${w * 0.45} ${-up * w * 0.45})`} />
			</g>
		</g>
	);
};
const MIRA_SLV = '#fffaf2', EGOR_SLV = '#4a5060';
/* wooden floor under the desk (close-up) */
const Floor: React.FC = () => (
	<g>
		<rect x={-200} y={-200} width={1480} height={2400} fill="#b88a62" />
		{Array.from({length: 9}).map((_, i) => (
			<g key={i}>
				<rect x={-200 + i * 180} y={-200} width={176} height={2400} fill={i % 2 ? '#c49670' : '#b4865e'} />
				<line x1={-24 + i * 180} y1={-200} x2={-24 + i * 180} y2={2200} stroke="#7e5636" strokeWidth={5} />
				<line x1={-200 + i * 180} y1={300 + ((i * 530) % 1400)} x2={-24 + i * 180} y2={300 + ((i * 530) % 1400)} stroke="#7e5636" strokeWidth={4} />
				<path d={`M ${-150 + i * 180} ${200 + i * 140} q 40 60 0 140 M ${-90 + i * 180} ${900 + i * 70} q 30 50 0 110`} stroke="#9c7048" strokeWidth={4} fill="none" opacity={0.6} />
			</g>
		))}
		<ellipse cx={540} cy={420} rx={900} ry={300} fill="#1a0c10" opacity={0.25} />
	</g>
);
/* the classroom with both of them at the last desk */
const AtDesk: React.FC<{t: number; m?: Partial<FP>; e?: Partial<FP> | null; items?: React.ReactNode; extra?: React.ReactNode; front?: React.ReactNode}> = ({t, m = {}, e = {}, items, extra, front}) => (
	<g>
		<ClassroomP t={t} />
		{extra}
		<Side id={MI} x={MX} y={MY} t={t} expr="calm" look={0.6} {...m} />
		{e && <Side id={EG} x={EX} y={EY} s={ES} t={t} expr="calm" look={-0.2} {...e} />}
		<BackDesk x={DK.x} y={DK.y} w={DK.w} items={items} />
		{front}
	</g>
);
/* bench in the night park */
const BMX = 450, BEX = 720, LEAN31 = 6;
const MB = (t: number) => FP_(MI, BMX, G, t, {sit: 1});
const EB = (t: number) => FP_(EG, BEX, G, t, {sit: 1});
/* bed in Mira's room: Egor lying, head on the pillow at the left */
const LX = 1290, LY = 1385, BED_Y = 1500, BX = 725, BW = 1230;
const PIL: [number, number, number, number] = [LX - 1000, LY + 15, 420, 240];
const BLK = LX - 520;

/* ================= shots ================= */
const SHOTS: Shot[] = [
	/* 0. Хук: карандаш ломается в кулаке. «Он сидит со мной. Только со мной.» */
	{
		t0: 0,
		cam: (lt) => [MX + 170, 930, kf(lt, [[0, 1.6], [3.9, 1.95]])],
		draw: (t) => {
			const sn = WS(0, 4);
			const jit = t > sn - 1 && t < sn ? Math.sin(t * 60) * 6 : 0;
			return (
				<AtDesk t={t} m={{spk: 'm', expr: t > sn ? 'yandere' : 'tender', look: 1, tilt: t > sn ? -8 : -3, reachR: [150 + jit, 1020], elbowR: [440, 1300], holdR: {node: PENCIL(ramp(t, sn, sn + 0.12)), grip: 'fist'}}} e={{expr: 'calm', look: -0.1, ...drawHand(t, EF(t))}} items={NB(120)} />
			);
		},
		over: (t) => <g><Cap t={t} at={0.2} until={4.6} text="СОСЕД ПО ПАРТЕ" c="#ffb8d2" /><Vig c="#2a0c1c" k={0.5} /></g>,
	},
	/* 1. Мира перевелась в эту школу вчера. И уже кое-кого выбрала. */
	{
		t0: L(1) - 0.3,
		cam: (lt) => {
			const k = ramp(lt + L(1) - 0.3, WS(1, 8) - 0.3, WE(1, 9));
			return [540 - 120 * k, 1150 - 270 * k, 1.1 + 0.8 * k];
		},
		draw: (t) => {
			const pick = t > WS(1, 8);
			return (
				<g>
					<ClassroomP t={t} />
					<Side id={TE} x={860} y={G} t={t} expr="calm" look={-0.6} reachL={[-220, 1100]} reachR={[240, 1150]} />
					<Side id={MI} x={420} y={G} t={t} expr={pick ? 'yandere' : 'happy'} look={pick ? 0 : Math.sin(t * 1.3) * 1.1} tilt={pick ? -6 : 3} reachL={[-140, 1450]} reachR={[140, 1450]} elbowL={[-380, 1150]} elbowR={[380, 1150]} />
				</g>
			);
		},
		over: (t) => <Plate t={t} at={L(1) + 0.4} until={WS(1, 7)} name="МИРА" sub="новенькая" x={60} y={1180} c="#f4a8c4" />,
	},
	/* 2. Учительница: «Мира, садись к Егору. Последняя парта.» */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [600, 1120, kf(lt, [[0, 1.12], [3, 1.2]])],
		draw: (t) => {
			const pt = t > WS(2, 1);
			return (
				<AtDesk t={t} m={null as unknown as Partial<FP>} e={{expr: t > WS(2, 3) ? 'shy' : 'calm', look: t > WS(2, 3) ? -0.5 : -0.1, ...drawHand(t, EF(t), t < WS(2, 3))}} items={NB(120)}
					extra={<g>
						<Side id={TE} x={1010} y={G - 60} t={t} spk="u" expr="calm" look={-1} tilt={-4} reachL={pt ? [-640, 820] : [-220, 1100]} reachR={[240, 1150]} />
					</g>}
					front={<Side id={MI} x={120} y={G + 120} t={t} expr="happy" look={1} reachL={[-140, 1450]} reachR={[300, 1000]} elbowR={[420, 1250]} holdR={{node: <g transform="translate(0 40)"><Notebook /></g>, grip: 'palm', w: 70}} />}
				/>
			);
		},
		over: (t) => <Plate t={t} at={WS(2, 3)} name="ЕГОР" sub="последняя парта" x={500} y={1180} c="#7a8498" />,
	},
	/* 3. Катя шепчет: «С ним никто не сидит. Он вообще не разговаривает.» */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [380, 960, kf(lt, [[0, 1.55], [3.4, 1.65]])],
		draw: (t) => {
			const look = t > WS(3, 5);
			return (
				<g>
					<ClassroomP t={t} />
					<Side id={MI} x={250} y={G} t={t} expr={look ? 'dreamy' : 'confused'} look={look ? 1.2 : 0.9} tilt={look ? 4 : -4} reachL={[-140, 1450]} reachR={[140, 1450]} />
					<Side id={KA} x={560} y={G + 30} t={t} spk="k" expr="worry" look={-1.1} lean={-5} tilt={-10} {...WHISPER_L} reachR={[200, 1350]} />
				</g>
			);
		},
		over: (t) => <Plate t={t} at={L(3) + 0.2} until={LE(3)} name="КАТЯ" sub="одноклассница" x={500} y={1220} c="#e8a070" />,
	},
	/* 4. «Привет. Я Мира.» */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [600, 960, kf(lt, [[0, 1.5], [2.3, 1.58]])],
		draw: (t) => {
			const glance = t > WS(4, 2);
			return <AtDesk t={t} m={{spk: 'm', expr: 'happy', look: 1, tilt: 6, reachR: [360, 260 + Math.sin(t * 9) * 40], elbowR: [480, 900]}} e={{expr: glance ? 'shy' : 'calm', look: glance ? -0.8 : -0.1, ...drawHand(t, EF(t), !glance)}} items={NB(120)} />;
		},
	},
	/* 5. Егор молча кивнул. И снова уткнулся в тетрадь. */
	{
		t0: L(5) - 0.15,
		cam: (lt) => [EX - 40, 930, kf(lt, [[0, 1.9], [3.6, 2.0]])],
		draw: (t) => {
			const a = WS(5, 1);
			const nod = t > a && t < a + 0.9 ? Math.abs(Math.sin((t - a) * 7)) * 14 : 0;
			const down = t > WS(5, 4) - 0.2;
			return (
				<AtDesk t={t} m={{look: 1, expr: 'happy'}} e={{expr: down ? 'calm' : 'shy', look: down ? 0.1 : -0.7, tilt: down ? 6 : 2, ...drawHand(t, EF(t, EX, EY + nod), down)}} items={NB(120)} />
			);
		},
	},
	/* 6. «Какой милый…» */
	{
		t0: L(6) - 0.1,
		cam: (lt) => [MX + 40, 930, kf(lt, [[0, 2.0], [1.2, 2.15]])],
		draw: (t) => <AtDesk t={t} m={{spk: 'm', expr: 'inlove', look: 0.9, tilt: 8, ...CHEEKS}} e={{expr: 'calm', look: 0.1, ...drawHand(t, EF(t))}} items={NB(120)} />,
		over: (t) => <Hearts x={420} y={760} t={t} at={L(6)} n={6} />,
	},
	/* 7a. У Егора упала ручка. — the pen rolls off the desk */
	{
		t0: L(7) - 0.15,
		cam: [620, 1240, 1.5],
		draw: (t) => {
			const a = WS(7, 2) - 0.1;
			const [px, py] = fly(t, a, a + 0.6, [EX - 60, DK.y - 8], [EX - 180, 2050], -60);
			return (
				<AtDesk t={t} m={{look: 0.7, expr: 'happy'}} e={{expr: t > a ? 'alert' : 'calm', look: t > a ? -0.3 : 0.1, ...drawHand(t, EF(t), t < a - 0.2)}} items={NB(120)}
					front={<g transform={`translate(${px} ${py}) rotate(${90 + clamp((t - a) / 0.6) * 300}) scale(0.5)`}><Pen /></g>} />
			);
		},
	},
	/* 7b. Мира подняла. — a close-up of the floor, her hand picks the pen up */
	{
		t0: WS(7, 4) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const a = WS(7, 4) - 0.1, g = WS(7, 5), up = ramp(t, g + 0.15, g + 0.7);
			const hand = lerp2(lerp2([-160, 300], [330, 1080], ramp(t, a, g)), [-100, 200], up);
			return (
				<g>
					<Floor />
					{t < g && <g transform="translate(560 1180) rotate(78) scale(2.2)"><Pen /></g>}
					<ArmIn from={[-400, -200]} to={hand} c={MIRA_SLV} w={150} grip={t > g ? 'pinch' : 'open'} item={t > g ? <g transform="rotate(-12) scale(2.2)"><Pen /></g> : undefined} />
				</g>
			);
		},
	},
	/* 7c-8a. Их пальцы коснулись. Он отдёрнул руку. — two hands over the desk */
	{
		t0: WS(7, 6) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const touch = WS(7, 8), back = WS(8, 1);
			const mH = lerp2([-60, 1500], [430, 1080], ramp(t, WS(7, 6) - 0.1, touch - 0.1));
			const eH = lerp2(lerp2([1300, 500], [690, 980], ramp(t, WS(7, 6), touch)), [1500, 300], ramp(t, back, back + 0.25));
			return (
				<g>
					<DeskTop t={t} />
					<ArmIn from={[1500, 100]} to={eH} c={EGOR_SLV} cs="#3a4050" w={170} />
					<ArmIn from={[-400, 2000]} to={mH} c={MIRA_SLV} w={150} grip="pinch" item={<g transform="rotate(-80) scale(2.2)"><Pen /></g>} />
				</g>
			);
		},
		over: (t) => <g>{t > WS(7, 8) && t < WS(8, 1) && <Hearts x={560} y={1000} t={t} at={WS(7, 8)} n={4} />}{t > WS(7, 8) && t < WS(7, 8) + 0.8 && <Bang x={560} y={900} t={t} at={WS(7, 8)} text="♡" c="#ffd0e0" />}</g>,
	},
	/* 8b. А она этой рукой весь урок гладила свою щёку. */
	{
		t0: WS(8, 3) - 0.1,
		cam: (lt) => [MX + 120, 940, kf(lt, [[0, 1.75], [3.2, 1.9]])],
		draw: (t) => <AtDesk t={t} m={{expr: 'dreamy', look: 0.6, tilt: 10, ...CHEEK_R(t)}} e={{expr: 'shy', flush: 1, look: 1, tilt: 6, reachL: [-200, 1250], ...drawHand(t, EF(t))}} items={NB(120)} />,
		over: (t) => <Cap t={t} at={WS(8, 7)} text="ВЕСЬ УРОК" c="#ffb8d2" />,
	},
	/* 9. На перемене к Егору подошла Катя. */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [680, 1130, kf(lt, [[0, 1.2], [2.4, 1.25]])],
		draw: (t) => {
			const a = L(9) + 0.2, b = LE(9) + 0.2;
			const kx = 1350 - 300 * ramp(t, a, b);
			return <AtDesk t={t} m={{expr: 'calm', look: 1}} e={{expr: 'calm', look: 0.2, ...drawHand(t, EF(t))}} items={NB(120)}
				front={<Side id={KA} x={kx} y={G + 20} t={t} expr="happy" look={-1} walk={stepPh(t, a, b, 1.8)} reachL={[-200, 1300]} reachR={[200, 1300]} />} />;
		},
		over: (t) => <Cap t={t} at={L(9) + 0.3} text="ПЕРЕМЕНА" />,
	},
	/* 10. Катя: «Егор, дашь списать?» */
	{
		t0: L(10) - 0.1,
		cam: (lt) => [860, 1000, kf(lt, [[0, 1.55], [1.6, 1.62]])],
		draw: (t) => {
			const kF = FP_(KA, 1050, G + 20, t, {lean: -5});
			return <AtDesk t={t} m={{expr: 'sideeye', look: 1}} e={{expr: 'confused', look: 1, tilt: -4, reachR: [200, 1200]}} items={NB(120)}
				front={<Side id={KA} x={1050} y={G + 20} t={t} spk="k" expr="happy" look={-1} lean={-5} tilt={-6} reachL={reachTo(kF, -1, [930, DK.y - 4])} reachR={[300, 1000]} elbowR={[420, 1250]} />} />;
		},
	},
	/* 11. Мира: «Катя… а тебе разве не пора?» */
	{
		t0: L(11) - 0.1,
		cam: (lt) => [MX + 60, 920, kf(lt, [[0, 1.9], [3.2, 2.25]])],
		draw: (t) => <AtDesk t={t} m={{spk: 'm', expr: 'yandere', look: 1.1, tilt: -10, reachR: [150, 1020], elbowR: [440, 1300], holdR: {node: PENCIL(), grip: 'fist'}}} e={{expr: 'confused', look: -0.4}} items={NB(120)} />,
		over: () => <Vig c="#2a0c1c" k={0.55} />,
	},
	/* 12. Катя: «Э… да. Пора.» — steps back, goes */
	{
		t0: L(12) - 0.1,
		cam: (lt) => [1000, 980, kf(lt, [[0, 1.65], [2, 1.55]])],
		draw: (t) => {
			const back = ramp(t, L(12), L(12) + 0.5);
			const a = WS(12, 2), b = LE(12) + 0.6;
			const kx = 1050 + 70 * back + 500 * ramp(t, a, b);
			return <AtDesk t={t} m={{expr: 'yandere', look: 1}} e={{expr: 'confused', look: 1}} items={NB(120)}
				front={<Side id={KA} x={kx} y={G + 20} t={t} spk="k" expr="dread" look={-0.9} tilt={4} walk={stepPh(t, L(12), L(12) + 0.5, 4) ?? stepPh(t, a, b, 1.8)} reachL={[-300, 1000]} reachR={[300, 1000]} />} />;
		},
		over: (t) => <Drop x={760} y={640} t={t} at={L(12)} />,
	},
	/* 13. «Егор, к доске.» — he stands up and goes; the notebook stays */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [600, 1100, kf(lt, [[0, 1.15], [2.5, 1.2]])],
		draw: (t) => {
			const up = ramp(t, WS(13, 2) - 0.1, WS(13, 2) + 0.4);
			const a = WS(13, 2) + 0.4, b = a + 1.6;
			const ex = EX - 1000 * ramp(t, a, b);
			return (
				<g>
					<ClassroomP t={t} />
					<Side id={TE} x={-120} y={G - 40} t={t} spk="u" expr="calm" look={1} reachR={[640, 820]} reachL={[-220, 1100]} />
					{ex > -200 && <Side id={EG} x={ex} y={EY - 160 * up} s={ES} t={t} expr="worry" look={t > a ? -1 : 0} walk={stepPh(t, a, b, 1.8)} />}
					<Side id={MI} x={MX} y={MY} t={t} expr="calm" look={ex < MX ? -1 : 1} />
					<BackDesk x={DK.x} y={DK.y} w={DK.w} items={NB(120)} />
				</g>
			);
		},
	},
	/* 14a. Тетрадь Егора осталась на парте. */
	{
		t0: L(14) - 0.1,
		cam: (lt) => [560, 1080, kf(lt, [[0, 1.55], [2.6, 1.7]])],
		draw: (t) => {
			const r = ramp(t, WS(14, 3), WS(14, 4) + 0.2);
			const mF = MF(t, MX + 140 * r);
			return <AtDesk t={t} e={null} m={{x: MX + 140 * r, expr: r > 0.5 ? 'alert' : 'confused', look: 0.8, tilt: 6, reachR: r > 0 ? lerp2([140, 1450], reachTo(mF, 1, [DK.x + 80, DK.y - 8]), r) : undefined}} items={NB(120)} />;
		},
	},
	/* 14b. Мира открыла её. — close-up: her hand turns the cover */
	{
		t0: WS(14, 5) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const op = ramp(t, WS(14, 5), WE(14, 6) + 0.2);
			const edge: V2 = [540 + 300 * Math.cos(op * Math.PI), 1000 - 90 * Math.sin(op * Math.PI)];
			return (
				<g>
					<DeskTop t={t} />
					<g transform="translate(540 1000) scale(3.2)"><Notebook open={op} /></g>
					<ArmIn from={[-300, 2100]} to={[edge[0] - 60, edge[1] + 170]} c={MIRA_SLV} w={150} />
				</g>
			);
		},
	},
	/* 15. Там была Мира. Мира на уроке. Мира у окна. Мира смеётся. */
	{
		t0: L(15) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <NotebookPage t={t} reveal={kf(t, [[WS(15, 3) - 0.1, 0], [WS(15, 3) + 0.2, 1 / 3], [WS(15, 6) - 0.1, 1 / 3], [WS(15, 6) + 0.2, 2 / 3], [WS(15, 9) - 0.1, 2 / 3], [WS(15, 9) + 0.2, 1]])} />,
	},
	/* 16. «Ты меня рисуешь… Ты тоже мой.» */
	{
		t0: L(16) - 0.15,
		cam: (lt) => [MX + 60, 950, kf(lt, [[0, 1.8], [3.3, 2.15]])],
		draw: (t) => {
			const mine = t > WS(16, 3) - 0.1;
			return <AtDesk t={t} e={null} m={{spk: 'm', expr: mine ? 'yandere' : 'stunned', flush: mine ? 0.3 : ramp(t, WS(16, 1), WS(16, 2)), look: 0.2, tilt: mine ? -8 : 4, reachL: [-170, 1080], reachR: [170, 1080], holdR: {node: span(() => <g transform="scale(1.15)"><Notebook open={1} /></g>), grip: 'palm', w: 60}, holdL: {grip: 'palm', w: 60}}} />;
		},
		over: (t) => <g>{t > WS(16, 3) && <Hearts x={540} y={700} t={t} at={WS(16, 3)} n={5} />}<Vig c="#2a0c1c" k={t > WS(16, 3) ? 0.5 : 0.25} /></g>,
	},
	/* 17. Рядом она нарисовала сердечко. «Мира плюс Егор». */
	{
		t0: L(17) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => <NotebookPage t={t} reveal={1} heart={ramp(t, WS(17, 2), WE(17, 5))} />,
	},
	/* 18. Егор вернулся: «Это… просто рисунки.» */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [720, 960, kf(lt, [[0, 1.45], [2.2, 1.5]])],
		draw: (t) => (
			<AtDesk t={t} e={null} m={{expr: 'innocent', look: 1.1, tilt: 6, reachL: [-170, 1250], reachR: [170, 1250]}} items={NB(-160, 1)}
				front={<Side id={EG} x={1010} y={G} t={t} spk="e" expr="shy" flush={1} look={-0.6} tilt={-6} {...SCRATCH_R} />} />
		),
	},
	/* 19. «Красивые. Рисуй меня дальше. Только меня.» */
	{
		t0: L(19) - 0.15,
		cam: (lt) => {
			const k = ramp(lt + L(19) - 0.15, WS(19, 4) - 0.2, WS(19, 4) + 0.3);
			return [MX + 140 - 100 * k, 960 - 40 * k, 1.6 + 0.6 * k];
		},
		draw: (t) => {
			const only = t > WS(19, 4) - 0.2;
			const mF = MF(t);
			return <AtDesk t={t} e={null} m={{spk: 'm', expr: only ? 'yandere' : 'happy', look: only ? 0.2 : 1.1, tilt: only ? -10 : 6, reachR: only ? [170, 1080] : reachTo(mF, 1, [MX + 300, 1180]), elbowR: only ? undefined : [440, 1150], holdR: {node: <g transform="translate(0 30)"><Notebook /></g>, grip: 'palm', w: 70}}}
				front={<Side id={EG} x={1010} y={G} t={t} expr="shy" flush={0.6} look={-1} />} />;
		},
		over: (t) => <Vig c="#2a0c1c" k={t > WS(19, 4) ? 0.55 : 0.25} />,
	},
	/* 20. После уроков Мира догнала Егора у ворот. */
	{
		t0: L(20) - 0.4,
		cam: (lt) => [560 + lt * 30, 1150, 1.15],
		draw: (t) => {
			const a = L(20) - 0.4, b = LE(20) + 0.2;
			const ex = 380 + 300 * ramp(t, a, b), mx = -250 + 680 * ramp(t, a, b);
			return (
				<g>
					<SchoolGate t={t} />
					<Side id={EG} x={ex} y={G} t={t} expr="calm" look={1} walk={stepPh(t, a, b, 1.6)} reachR={[260, 1500]} />
					<Side id={MI} x={mx} y={G + 20} t={t} expr="happy" look={1} walk={stepPh(t, a, b, 2.6)} reachL={[-300, 1100]} reachR={[300, 1100]} />
				</g>
			);
		},
		over: (t) => <Cap t={t} at={L(20) - 0.2} text="ПОСЛЕ УРОКОВ" />,
	},
	/* 21. «Егор… Пойдём погуляем?» */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [580, 980, kf(lt, [[0, 1.45], [2, 1.52]])],
		draw: (t) => (
			<g>
				<SchoolGate t={t} />
				<Side id={MI} x={430} y={G + 20} t={t} spk="m" expr="shy" look={1} tilt={8} reachL={[-120, 1500]} reachR={[120, 1500]} elbowL={[-380, 1150]} elbowR={[380, 1150]} />
				<Side id={EG} x={730} y={G} t={t} expr="confused" look={-1} tilt={-3} reachR={[260, 1500]} />
			</g>
		),
	},
	/* 22. Егор: «Я?.. С тобой?» */
	{
		t0: L(22) - 0.1,
		cam: (lt) => [730, 880, kf(lt, [[0, 2.0], [1.4, 2.1]])],
		draw: (t) => (
			<g>
				<SchoolGate t={t} />
				<Side id={MI} x={430} y={G + 20} t={t} expr="shy" look={1} />
				<Side id={EG} x={730} y={G} t={t} spk="e" expr="stunned" flush={ramp(t, WS(22, 1), WS(22, 1) + 0.4) * 0.8} look={-0.6} reachR={[60, 950]} elbowR={[420, 1300]} />
			</g>
		),
	},
	/* 23. «Ты же меня рисуешь. Хочу, чтобы ты рисовал меня в парке.» */
	{
		t0: L(23) - 0.1,
		cam: (lt) => [470, 930, kf(lt, [[0, 1.8], [4, 1.9]])],
		draw: (t) => {
			const park = t > WS(23, 4);
			return (
				<g>
					<SchoolGate t={t} />
					<Side id={MI} x={430} y={G + 20} t={t} spk="m" expr={park ? 'dreamy' : 'happy'} look={park ? 0.3 : 1} tilt={park ? 8 : 4} {...(park ? {reachL: [-120, 1500], reachR: [120, 1500], elbowL: [-380, 1150] as V2, elbowR: [380, 1150] as V2} : gest('girl', t, 0.8))} />
					<Side id={EG} x={730} y={G} t={t} expr="shy" look={-1} flush={0.4} />
				</g>
			);
		},
	},
	/* 24. Катя проходит мимо: «Егор, пока!» */
	{
		t0: L(24) - 0.3,
		cam: (lt) => [620, 1080, kf(lt, [[0, 1.25], [1.4, 1.3]])],
		draw: (t) => {
			const a = L(24) - 0.3, b = a + 2.2;
			const kx = 1120 - 800 * ramp(t, a, b);
			return (
				<g>
					<SchoolGate t={t} />
					<Side id={KA} x={kx} y={G - 120} s={0.22} t={t} spk="k" expr="happy" look={-0.6} walk={stepPh(t, a, b, 1.8)} reachR={[330, 200 + Math.sin(t * 10) * 50]} elbowR={[480, 800]} />
					<Side id={MI} x={430} y={G + 20} t={t} expr="happy" look={1} />
					<Side id={EG} x={730} y={G} t={t} expr="calm" look={0.8} reachR={t > L(24) + 0.3 ? [300, 400] : [260, 1500]} elbowR={t > L(24) + 0.3 ? [480, 950] : undefined} />
				</g>
			);
		},
	},
	/* 25a. «Он мой.» */
	{
		t0: L(25) - 0.05,
		cam: (lt) => [440, 890, kf(lt, [[0, 2.1], [1, 2.4, 'out']])],
		draw: (t) => (
			<g>
				<SchoolGate t={t} />
				{dim(0.25)}
				<Side id={MI} x={430} y={G + 20} t={t} spk="m" expr="yandere" look={1.2} tilt={-12} />
			</g>
		),
		over: () => <Vig c="#1a0410" k={0.7} />,
	},
	/* 25b. Катя застыла */
	{
		t0: LE(25) + 0.05,
		cam: [760, 900, 2.0],
		draw: (t) => (
			<g>
				<SchoolGate t={t} />
				<Side id={KA} x={760} y={G} t={t} expr="dread" look={-0.8} tilt={6} reachL={[-200, 1300]} reachR={[200, 1300]} />
			</g>
		),
		over: (t) => <Drop x={700} y={620} t={t} at={LE(25) + 0.1} />,
	},
	/* 26. Вечером в парке было пусто. */
	{
		t0: L(26) - 0.4,
		cam: (lt) => [540 + lt * 25, 1100, kf(lt, [[0, 1.0], [2.6, 1.08]])],
		draw: (t) => (
			<g>
				<NightPark t={t} />
				<ParkBench x={585} seatY={GY + 10} w={620} />
				<ParkBenchFront x={585} seatY={GY + 10} w={620} />
			</g>
		),
		over: (t) => <Cap t={t} at={L(26) - 0.2} text="ВЕЧЕР" c="#c9d8ff" />,
	},
	/* 27. «Замёрз? У меня какао. Мама делает самое сладкое.» — she pours from the thermos */
	{
		t0: L(27) - 0.15,
		cam: (lt) => [590, 1120, kf(lt, [[0, 1.55], [4.2, 1.65]])],
		draw: (t) => {
			const a = WS(27, 3), pour = ramp(t, a, a + 0.4) * (1 - ramp(t, a + 1.6, a + 2));
			return (
				<g>
					<NightPark t={t} />
					<ParkBench x={585} seatY={GY + 10} w={620} />
					<Side id={MI} x={BMX} y={G} t={t} sit={1} sitSide={1} spk="m" expr="happy" look={pour > 0.2 ? 0.2 : 1} tilt={5}
						reachL={pour > 0 ? lerp2([-150, 1300], [70, 1020], pour) : [-150, 1300]} reachR={[60, 1290]} elbowR={[420, 1350]}
						holdL={{node: <g transform="translate(0 -20)"><Thermos open={t > a - 0.3 ? 1 : 0} /></g>, grip: 'fist', rot: 100 * pour}}
						holdR={{node: <ThermoCup t={t} steam={t > a + 0.6 ? 1 : 0} fill={ramp(t, a + 0.3, a + 1.6)} />, grip: 'cup', w: 30}} />
					<Side id={EG} x={BEX} y={G} t={t} sit={1} sitSide={-1} expr="shy" look={-0.9} tilt={-3} {...CROSS} />
					<ParkBenchFront x={585} seatY={GY + 10} w={620} />
					{pour > 0.6 && <path d={`M ${BMX + 22} ${G - 520} q -4 40 0 70`} stroke="#7a4a2c" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0} />}
				</g>
			);
		},
	},
	/* 28. Егор: «Спасибо…» — the cup goes from her hand to his */
	{
		t0: L(28) - 0.5,
		cam: (lt) => [590, 1120, 1.6],
		draw: (t) => {
			const a = L(28) - 0.5, meet = L(28) - 0.05;
			const P: V2 = [BMX + (BEX - BMX) / 2, G - 300];
			const k = ramp(t, a, meet), taken = t > meet;
			const mR = lerp2([60, 1290], reachTo(MB(t), 1, P), taken ? 1 - ramp(t, meet + 0.2, meet + 0.7) : k);
			const eL = taken ? lerp2(reachTo(EB(t), -1, P), [40, 1180], ramp(t, meet + 0.2, meet + 0.8)) : lerp2([-200, 1300], reachTo(EB(t), -1, P), ramp(t, meet - 0.35, meet));
			const CUP = {node: <ThermoCup t={t} steam={1} fill={1} />, grip: 'cup' as Grip, w: 30};
			return (
				<g>
					<NightPark t={t} />
					<ParkBench x={585} seatY={GY + 10} w={620} />
					<Side id={MI} x={BMX} y={G} t={t} sit={1} sitSide={1} expr="tender" look={1} tilt={6} reachL={[-150, 1300]} holdL={{node: <g transform="translate(0 -20)"><Thermos open={1} /></g>, grip: 'fist'}} reachR={mR} {...(taken ? {} : {holdR: CUP})} />
					<Side id={EG} x={BEX} y={G} t={t} sit={1} sitSide={-1} spk="e" expr="shy" flush={0.5} look={-0.8} reachL={eL} reachR={[200, 1300]} {...(taken ? {holdL: CUP} : {})} />
					<ParkBenchFront x={585} seatY={GY + 10} w={620} />
				</g>
			);
		},
	},
	/* 29. «Пей-пей. До дна.» — he drinks */
	{
		t0: L(29) - 0.15,
		cam: (lt) => [560, 1000, kf(lt, [[0, 1.7], [2, 1.9]])],
		draw: (t) => {
			const sip = ramp(t, L(29), L(29) + 0.5);
			return (
				<g>
					<NightPark t={t} />
					<ParkBench x={585} seatY={GY + 10} w={620} />
					<Side id={MI} x={BMX} y={G} t={t} sit={1} sitSide={1} spk="m" expr="yandere" look={1} tilt={-6} reachL={[-150, 1300]} holdL={{node: <g transform="translate(0 -20)"><Thermos open={1} /></g>, grip: 'fist'}} reachR={[200, 1300]} />
					<Side id={EG} x={BEX} y={G} t={t} sit={1} sitSide={-1} expr={sip > 0.5 ? 'happy' : 'shy'} look={-0.3} tilt={-6 * sip} reachL={lerp2([40, 1180], [-60, 440], sip)} elbowL={sip > 0.5 ? [-420, 1000] : undefined} holdL={{node: <ThermoCup t={t} steam={1} fill={1 - sip * 0.7} />, grip: 'cup', w: 30, rot: 40 * sip}} reachR={[200, 1300]} />
					<ParkBenchFront x={585} seatY={GY + 10} w={620} />
				</g>
			);
		},
		over: () => <Vig c="#0a0418" k={0.45} />,
	},
	/* 30. «Что-то… я… устал…» */
	{
		t0: L(30) - 0.15,
		cam: (lt) => [660, 1000, kf(lt, [[0, 1.85], [2.6, 2.0]])],
		draw: (t) => {
			const k = ramp(t, L(30), LE(30));
			return (
				<g>
					<NightPark t={t} />
					<ParkBench x={585} seatY={GY + 10} w={620} />
					<Side id={MI} x={BMX} y={G} t={t} sit={1} sitSide={1} expr="tender" look={1} tilt={-4} reachL={[-150, 1300]} reachR={[200, 1300]} />
					<Side id={EG} x={BEX} y={G} t={t} sit={1} sitSide={-1} spk="e" expr="drowsy" look={-0.1} tilt={-6 - 10 * k} lean={-3 * k} reachL={lerp2([40, 1180], [-100, 1450], k)} holdL={{node: <ThermoCup t={t} steam={0.5} fill={0.3} />, grip: 'cup', w: 30}} reachR={[200, 1350]} />
					<ParkBenchFront x={585} seatY={GY + 10} w={620} />
				</g>
			);
		},
		over: (t) => black(kf(t, [[L(30), 0], [LE(30), 0.15]]) + 0.1 * Math.max(0, Math.sin(t * 3))),
	},
	/* 31. «Спи. Теперь ты никуда не денешься.» — his head drops on her shoulder, the cup falls; fade out */
	{
		t0: L(31) - 0.2,
		cam: (lt) => [570, 1080, kf(lt, [[0, 1.55], [3.5, 1.8]])],
		draw: (t) => {
			const a = L(31) - 0.2, drop = ramp(t, a, a + 0.6);
			const hd = rotAbout(eyeAt(EG, BEX, G, t, 1), -LEAN31 * drop, [BEX, G]);
			const [cx, cy, ck] = fly(t, a + 0.1, a + 0.6, [BEX - 90, G - 200], [BEX - 40, G + 40], -20);
			return (
				<g>
					<NightPark t={t} />
					<ParkBench x={585} seatY={GY + 10} w={620} />
					<Side id={EG} x={BEX} y={G} t={t} sit={1} sitSide={-1} expr="sleep" mouth={0} look={-0.2} tilt={-8 - 12 * drop} lean={-LEAN31 * drop} reachL={[-100, 1450]} reachR={[200, 1350]} />
					<Side id={MI} x={BMX} y={G} t={t} sit={1} sitSide={1} spk="m" expr="yandere" look={0.9} tilt={8} reachL={[-150, 1300]} reachR={t > WS(31, 1) ? reachTo(MB(t), 1, [hd[0] + 20 + Math.sin(t * 2.5) * 16, hd[1] - 120]) : [200, 1300]} />
					<ParkBenchFront x={585} seatY={GY + 10} w={620} />
					{ck < 1 ? <g transform={`translate(${cx} ${cy}) rotate(${ck * 120})`}><ThermoCup t={t} steam={0} fill={0.3} /></g> : <g transform={`translate(${BEX - 40} ${G + 40}) rotate(100)`}><ThermoCup t={t} steam={0} fill={0} /></g>}
				</g>
			);
		},
		over: (t) => <g><Vig c="#0a0418" k={0.6} />{black(kf(t, [[LE(31) - 0.5, 0], [LE(31) + 0.9, 1]]))}</g>,
	},
	/* 32. Утро. Чужая комната. */
	{
		t0: L(32) - 0.5,
		cam: (lt) => [560, 1150, kf(lt, [[0, 1.0], [2.6, 1.06]])],
		draw: (t) => (
			<g>
				<MiraRoom t={t} photos={0.15} />
				<PinkBed x={BX} w={BW} y={BED_Y} pillow={PIL} />
				<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id={EG} x={0} y={0} t={t} expr="sleep" mouth={0} shadow={false} /></g>
				<PinkBlanket x={BX} w={BW} y={BED_Y} x0={BLK} />
				<Zz x={320} y={1120} t={t} />
			</g>
		),
		over: (t) => <g><Cap t={t} at={L(32)} text="УТРО" c="#ffd8a8" />{black(kf(t, [[L(32) - 0.5, 1], [L(32) + 0.3, 0]]))}</g>,
	},
	/* 33. «Где… я?» */
	{
		t0: L(33) - 0.3,
		cam: (lt) => [190, 1020, kf(lt, [[0, 1.35], [1.6, 1.42]])],
		draw: (t) => (
			<g>
				<MiraRoom t={t} photos={0.15} />
				<PinkBed x={160} y={SEATB + 40} w={760} />
				<Side id={EG} x={170} y={G} t={t} sit={1} sitSide={1} spk="e" expr="confused" look={Math.sin((t - L(33)) * 2.4) * 1.1} tilt={-4} reachL={[-220, 1500]} reachR={[220, 1500]} />
				<PinkBlanket x={160} y={SEATB + 40} w={760} bot={G + 10} />
			</g>
		),
	},
	/* 34. «Парк… какао… а дальше? Ничего не помню…» */
	{
		t0: L(34) - 0.1,
		cam: (lt) => [180, 930, kf(lt, [[0, 1.75], [4.6, 1.95]])],
		draw: (t) => {
			const none = t > WS(34, 4) - 0.1;
			return (
				<g>
					<MiraRoom t={t} photos={0.15} />
					<PinkBed x={160} y={SEATB + 40} w={760} />
					<Side id={EG} x={170} y={G} t={t} sit={1} sitSide={1} spk="e" expr={none ? 'worry' : 'confused'} look={none ? 0 : -0.6} tilt={none ? 8 : -6} reachR={[230, 160]} elbowR={[500, 880]} reachL={none ? [-230, 160] : [-220, 1500]} elbowL={none ? [-500, 880] : undefined} />
					<PinkBlanket x={160} y={SEATB + 40} w={760} bot={G + 10} />
				</g>
			);
		},
	},
	/* 35a. Вся стена была в его фотографиях. — the camera slides along the wall */
	{
		t0: L(35) - 0.15,
		cam: (lt) => [320 + lt * 190, 720, 1.45],
		draw: (t) => <MiraRoom t={t} photos={ramp(t, L(35) - 0.15, L(35) + 1.6)} />,
	},
	/* 35b. Егор в ужасе */
	{
		t0: WE(35, 4) + 0.05,
		cam: (lt) => [560, 930, kf(lt, [[0, 1.8], [0.25, 2.05, 'out']])],
		draw: (t) => (
			<g>
				<MiraRoom t={t} photos={1} />
				<PinkBed y={SEATB + 40} />
				<Side id={EG} x={560} y={G} t={t} sit={1} sitSide={1} expr="dread" look={-1} tilt={6} reachL={[-200, 1050]} reachR={[200, 1050]} elbowL={[-450, 1300]} elbowR={[450, 1300]} />
				<PinkBlanket y={SEATB + 40} bot={G + 10} />
			</g>
		),
		over: (t) => <Bang x={820} y={560} t={t} at={WE(35, 4) + 0.1} until={L(36) - 0.4} />,
	},
	/* 36a. Скрип. Мира с подносом: «Проснулся? Доброе утро, Егор.» */
	{
		t0: L(36) - 0.7,
		cam: (lt) => [540, 1060, kf(lt, [[0, 1.2], [3, 1.28]])],
		draw: (t) => {
			const a = L(36) - 0.7, b = L(36) + 0.6;
			const mx = -250 + 550 * ramp(t, a, b);
			return (
				<g>
					<MiraRoom t={t} photos={1} />
					<PinkBed x={720} y={SEATB + 40} w={760} />
					<Side id={EG} x={760} y={G} t={t} sit={1} sitSide={1} expr={t > L(36) ? 'panic' : 'dread'} look={-1} tilt={4} reachL={[-200, 1050]} reachR={[200, 1050]} elbowL={[-450, 1300]} elbowR={[450, 1300]} />
					<PinkBlanket x={720} y={SEATB + 40} w={760} bot={G + 10} />
					<Side id={MI} x={mx} y={G + 30} t={t} spk="m" expr="happy" look={1} tilt={6} walk={stepPh(t, a, b, 1.8)} reachL={[-200, 1150]} reachR={[200, 1150]} elbowL={[-430, 1250]} elbowR={[430, 1250]} holdR={{node: span(() => <g transform="translate(0 -40) scale(0.9)"><BreakfastTray t={t} /></g>), grip: 'palm', w: 40}} holdL={{grip: 'palm', w: 40}} />
				</g>
			);
		},
	},
	/* 36b. «Теперь ты живёшь у меня.» */
	{
		t0: WS(36, 4) - 0.15,
		cam: (lt) => [300, 900, kf(lt, [[0, 2.0], [2, 2.35]])],
		draw: (t) => (
			<g>
				<MiraRoom t={t} photos={1} />
				<Side id={MI} x={300} y={G + 30} t={t} spk="m" expr="yandere" look={0.6} tilt={-8} reachL={[-200, 1150]} reachR={[200, 1150]} elbowL={[-430, 1250]} elbowR={[430, 1250]} holdR={{node: span(() => <g transform="translate(0 -40) scale(0.9)"><BreakfastTray t={t} /></g>), grip: 'palm', w: 40}} holdL={{grip: 'palm', w: 40}} />
			</g>
		),
		over: (t) => <g><Hearts x={540} y={760} t={t} at={WS(36, 6)} n={5} /><Vig c="#2a0c1c" k={0.6} /></g>,
	},
	/* 37. Егор ничего не помнит. А Мира помнит всё. */
	{
		t0: L(37) - 0.2,
		cam: (lt) => {
			const k = ramp(lt + L(37) - 0.2, WS(37, 3) - 0.2, WS(37, 3) + 0.3);
			return [560 - 260 * k, 960 - 60 * k, 1.5 + 0.8 * k];
		},
		draw: (t) => {
			const her = t > WS(37, 3) - 0.2;
			return (
				<g>
					<MiraRoom t={t} photos={1} />
					<PinkBed x={720} y={SEATB + 40} w={760} />
					<Side id={EG} x={760} y={G} t={t} sit={1} sitSide={1} expr="worry" look={-0.8} tilt={6} reachL={[-200, 1050]} reachR={[200, 1050]} elbowL={[-450, 1300]} elbowR={[450, 1300]} />
					<PinkBlanket x={720} y={SEATB + 40} w={760} bot={G + 10} />
					<Side id={MI} x={300} y={G + 30} t={t} expr={her ? 'yandere' : 'happy'} look={her ? 0 : 1} tilt={her ? -6 : 4} reachR={her ? [30, 380] : [200, 1300]} elbowR={her ? [400, 1000] : undefined} reachL={[-200, 1300]} />
				</g>
			);
		},
		over: (t) => <g><Vig c="#1a0410" k={t > WS(37, 3) ? 0.7 : 0.35} /><Cap t={t} at={LE(37) - 0.4} text="ПРОДОЛЖЕНИЕ СЛЕДУЕТ…" c="#ffb8d2" y={330} /></g>,
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0};
};

/* subtitles: narrator white, Mira pink, Egor light blue, Katya peach, teacher lilac */
type SW = {text: string; start: number; end: number; c: string};
const SPK_C: Record<string, string> = {m: '#ffb8d2', e: '#a8d4ff', k: '#ffc8a0', u: '#d8c8ff', n: '#fffbee'};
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
const HOT: Record<string, string> = {мой: '#ff6a8a', только: '#ff6a8a', меня: '#ff8aa8', тетрадь: '#ffd27a', рисуешь: '#ffd27a', сердечко: '#ff8aa8', какао: '#ffd27a', спи: '#ff6a8a', денешься: '#ff6a8a', фотографиях: '#ff6a8a', помнит: '#ffd27a', всё: '#ff6a8a', живёшь: '#ff6a8a', пусто: '#a8d4ff', пальцы: '#ffd27a'};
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

export const Parta1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/parta1.wav')} />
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
