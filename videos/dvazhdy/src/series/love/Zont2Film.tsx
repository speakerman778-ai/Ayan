import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, DASHA_WEAR, FigOutfit, TIM_FIG, TIM_WEAR} from './AnimeFig';
import {CAST, CastId} from './Cast';
import {Album, AlbumPage, Box, ClassDesk, Classroom, DistrictMap, Hall, HonorBoard, JuiceBox, LivingRoom, Lockers, Pencil, Plush, Sketchbook, Sofa, SofaFront, Ticket} from './Zont2Sets';
import {FlatLanding, FlatRoom} from './AnimeFlat';
import data from './zont2_words.json';
import {
	Bag, BusBack, BusSeats, Bubble, Canteen, CanteenTable, ChatTop, Choco, Cocoa, Corridor, Desk, GY, HEART, Note, OL, Orange, Phone, BagHeld, Keyboard, PhoneFrame, Porch, Project, Puddle, R, Rain, Splash, STAR, Stop, Street, Tray, Tx, Umbrella, Yard,
} from './ZontSets';

/* «Один зонт», серия 2 «Прочитано». Рассказчик Kup, у всех героев свои голоса. Свои персонажи. */
export const ZONT2_SECONDS = data.total;
const TOTAL = data.total;
type Wd = [string, number, number, string, number];
const LINES = (data as unknown as {lines: [string, string, number, number][]}).lines;
/** start / end of script line i (tts_zont2/lines.txt) */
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
const mouthAt = (t: number, who: string) => (talking(t, who) ? 0.25 + 0.75 * Math.abs(Math.sin(t * 17 + who.charCodeAt(0))) : undefined);

/* ---------- physics ---------- */
const IMPACTS: [number, number][] = [[L(4) + 0.1, 0.6], [L(7) + 0.1, 0.5], [L(11) + 0.1, 0.4], [L(31) + 2.2, 1.0], [L(20) + 0.05, 0.3]];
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
	reachL?: [number, number]; reachR?: [number, number]; elbowL?: [number, number]; elbowR?: [number, number]; lean?: number; seed?: number; holdL?: Hold; holdR?: Hold; walk?: number; sit?: number; sitSide?: -1 | 1; spk?: string; id?: CastId; eyes?: 'closed'};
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
const Fig: React.FC<FP & {who: 'girl' | 'boy'}> = ({who, x, y, s = 0.25, o, expr = 'calm', look = 0, tilt = 0, t, mouth, lean: lean0 = 0, seed = 0, walk, sit = 0, sitSide = 1, spk, id, reachL, reachR, elbowL, elbowR, armL, armR, holdL, holdR}) => {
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
			armL={armL} armR={armR} reachL={rL} reachR={rR} elbowL={eL} elbowR={eR} walk={walk} walkSway={false} sit={sit} sitSide={sitSide} lk={C?.lk} dims={C?.dims} />
	);
	const D = handDims(who, oo);
	const br = Math.sin((t + seed) * 2.3) * 1.2 - wp.bob + (sit ? animeSit(who).drop * clamp(sit) : 0);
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

const G = GY + 120, B = GY + 110;
const seatOf = (who: 'girl' | 'boy', s = 0.25) => animeSit(who).seatH * s;
const SEAT = G - (seatOf('girl') + seatOf('boy')) / 2;
const ALBUM = (open: number) => <g transform="scale(0.55)"><Album open={open} /></g>;
const SHOTS: Shot[] = [
	/* 1. phone: «Тим печатает…» → «Я не тебя рисую» → «Ладно. Тебя» */
	{
		t0: 0,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<PhoneFrame bg="#3a3460" time="21:48" dark c="#c9b6ea" tilt={t > L(3) ? Math.sin(t * 30) * 0.5 * Math.exp(-(t - L(3)) * 3) : 0}>
				<rect width={708} height={1448} fill="#f4f0ea" />
				<ChatTop name="Тим" sub={t < L(2) ? 'печатает…' : t < L(3) - 0.3 ? 'печатает…' : 'в сети'} c="#9ac0e8" />
				<Bubble y={240} text={['он сегодня в пижаме с', 'динозаврами 😭 и он опять', 'меня рисовал']} me read time="21:47" />
				{t > L(2) && <g transform={`translate(0 ${kf(t, [[L(2), 30], [L(2) + 0.25, 0, 'out']])})`} opacity={clamp((t - L(2)) * 5)}><Bubble y={520} text={['я не тебя рисую']} time="21:48" av="Т" avC="#9ac0e8" /></g>}
				{t > L(3) && <g transform={`translate(0 ${kf(t, [[L(3), 30], [L(3) + 0.25, 0, 'out']])})`} opacity={clamp((t - L(3)) * 5)}><Bubble y={680} text={['ладно. тебя']} time="21:48" av="Т" avC="#9ac0e8" /></g>}
				{t < L(2) && <g>{[0, 1, 2].map((i) => <circle key={i} cx={110 + i * 34} cy={600} r={12} fill="#9ac0e8" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i))} />)}</g>}
			</PhoneFrame>
		),
		over: (t) => <Bang x={880} y={1180} t={t} at={L(3) + 0.1} text="!!!" c="#f6c6d8" />,
	},
	/* 2. she screams into the pillow on her bed */
	{
		t0: L(4) - 0.15,
		cam: (lt) => [540, 1080, kf(lt, [[0, 1.35], [3, 1.45]])],
		draw: (t) => {
			const kick = Math.sin(t * 16);
			return (
				<g>
					<FlatRoom night />
					<Sofa x={540} seatY={SEAT} w={760} />
					<Dasha x={540} y={G} t={t} o={DASHA_WEAR.pajama} expr="angry" mouth={0.9} sit={1} sitSide={kick > 0 ? 1 : -1} lean={kick * 3} tilt={Math.sin(t * 9) * 5}
						reachL={[-150, 1000]} reachR={[150, 1000]} elbowL={[-420, 1150]} elbowR={[420, 1150]}
						holdR={{node: span((Lp) => <g><rect x={-Lp / 2 - 70} y={-150} width={Lp + 140} height={170} rx={50} fill="#f6c6d8" stroke={OL} strokeWidth={7} /><path d={HEART} transform="translate(0 -60) scale(2)" fill="#fffaf2" /></g>), grip: 'palm', w: 30}} />
					<SofaFront x={540} seatY={SEAT} w={760} />
				</g>
			);
		},
		over: (t) => <g><Bang x={820} y={640} t={t} at={L(4) + 0.1} text="А-А-А!" c="#f6c6d8" /><Drop x={300} y={700} t={t} at={L(4) + 1.2} /></g>,
	},
	/* 3. 6:20, empty stop: she comes an hour early, pleased with herself */
	{
		t0: L(5) - 0.15,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.05], [6, 1.15]])],
		draw: (t) => {
			const dx = kf(t, [[L(5), 1200], [L(5) + 2.4, 640, 'out']]);
			return (
				<g>
					<Stop t={t} />
					<rect x={0} y={0} width={1080} height={1920} fill="#6a6a9a" opacity={0.18} />
					<Dasha x={dx} y={G} walk={stepPh(t, L(5), L(5) + 2.4)} t={t} expr={t > L(6) ? 'smug' : 'calm'} look={t > L(6) ? 0 : -1} tilt={t > L(6) ? 6 : 0}
						{...(t > L(6) ? CROSS : {})} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(5)} text="6:20" until={L(7)} /></g>,
	},
	/* 4. Тим steps out from behind the stop with two cocoas; both freeze */
	{
		t0: L(7) - 0.15,
		cam: (lt) => [540, 1050, kf(lt, [[0, 1.2], [2.3, 1.3]])],
		draw: (t) => {
			const tx = kf(t, [[L(7), 160], [L(7) + 0.9, 380, 'out']]);
			return (
				<g>
					<Stop t={t} />
					<rect x={0} y={0} width={1080} height={1920} fill="#6a6a9a" opacity={0.18} />
					<Tim x={tx} y={B} walk={stepPh(t, L(7), L(7) + 0.9)} t={t} expr={t > L(7) + 0.5 ? 'shock' : 'happy'} look={1} reachL={[-460, 1500]} reachR={[460, 1500]}
						holdL={{node: cup(t), grip: 'cup', w: 22, sw: 1.5}} holdR={{node: cup(t), grip: 'cup', w: 22, sw: 1.5}} />
					<Dasha x={700} y={G} t={t} expr="shock" look={-1} {...(t < L(7) + 0.4 ? CROSS : {reachL: [-420, 1300] as [number, number], reachR: [420, 1300] as [number, number]})} />
				</g>
			);
		},
		over: (t) => <Bang x={540} y={560} t={t} at={L(7) + 0.5} text="?!" />,
	},
	/* 5. she walks to school. Three kilometres */
	{
		t0: L(8) - 0.15,
		cam: (lt) => [540, 1050, kf(lt, [[0, 1.25], [3.6, 1.35]])],
		draw: (t) => (
			<g>
				<Street t={t} scroll={t * 220} />
				<Dasha x={560} y={G} walk={t * 2.2} t={t} expr="angry" look={1} tilt={4} reachL={[-330, 1500]} reachR={[330, 1500]} />
			</g>
		),
		over: (t) => <g><Cap t={t} at={L(8) + 1.4} text="3 КМ" /><Anger x={760} y={600} t={t} at={L(8)} /></g>,
	},
	/* 6. all day she hides: behind the honour board */
	{
		t0: L(9) - 0.15,
		cam: (lt) => [540, 1060, kf(lt, [[0, 1.15], [2.2, 1.22]])],
		draw: (t) => {
			const peek = kf(t, [[L(9), 0], [L(9) + 0.5, 1, 'out'], [LE(9) - 0.3, 1], [LE(9), 0, 'in']]);
			return (
				<g>
					<Corridor />
					<Dasha x={330 + peek * 150} y={G} t={t} expr="smug" look={1} tilt={peek * 10} lean={peek * 6} />
					<HonorBoard x={300} y={G - 60} />
					<Tim x={kf(t, [[L(9), 1300], [LE(9) + 0.3, 760]])} y={B} walk={stepPh(t, L(9), LE(9) + 0.3)} t={t} expr="calm" look={-0.6} />
				</g>
			);
		},
	},
	/* 7. the classroom: the teacher announces pairs */
	{
		t0: L(10) - 0.15,
		cam: (lt) => (lt < LE(10) - L(10) + 0.3 ? [700, 920, 1.3] : [640, 780, kf(lt, [[0, 1.3], [6, 1.38]])]),
		draw: (t) => {
			const n = Math.round(kf(t, [[L(11) - 0.2, 0], [LE(11), 11]]));
			return (
				<g>
					<Classroom t={t} board={<g>
						<Tx x={370} y={90} s={54} c="#fffaf2">ПРОЕКТ «МОЙ РАЙОН»</Tx>
						<Tx x={370} y={170} s={40} c="#d8e8d8">пары:</Tx>
						<Tx x={250} y={250} s={40} c="#d8e8d8">Коля — Соня</Tx>
						<Tx x={250} y={310} s={40} c="#d8e8d8">Вика — Петя</Tx>
						<Tx x={250} y={380} s={48} c="#fff2a8">{'Даша — Тим'.slice(0, n)}</Tx>
						{n >= 10 && <path d={HEART} transform="translate(500 370) scale(1.2)" fill="none" stroke="#f6c6d8" strokeWidth={4} />}
					</g>} />
					<Side id="teacher" x={kf(t, [[L(10), 900], [L(11) - 0.3, 940]])} y={G} t={t} spk="u" expr={t > L(11) ? 'smug' : 'calm'} look={t > L(11) - 0.3 ? -1 : 0.3}
						reachR={t > L(11) - 0.3 && t < LE(11) + 0.3 ? [-160, -200] : [330, 1300]} elbowR={t > L(11) - 0.3 && t < LE(11) + 0.3 ? [200, 900] : undefined}
						holdR={t > L(11) - 0.3 && t < LE(11) + 0.3 ? {node: <rect x={-6} y={-60} width={12} height={60} fill="#fffaf2" stroke={OL} strokeWidth={3} />, grip: 'pinch'} : undefined} />
				</g>
			);
		},
	},
	/* 8. the class: «у-у-у»; Даша lowers her forehead onto the desk */
	{
		t0: L(12) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.0], [5, 1.08]])],
		draw: (t) => {
			const oo = t > L(12) && t < L(13) - 0.1;
			const down = kf(t, [[L(12) + 0.6, 0], [L(12) + 1.1, 1, 'in'], [L(13) - 0.3, 1], [L(13), 0, 'out']]);
			const hand = t > L(13) - 0.1 && t < L(14) + 0.2;
			return (
				<g>
					<Classroom t={t} />
					{/* back row */}
					<Side id="kolya" x={170} y={G - 260} s={0.21} t={t} expr={oo ? 'happy' : 'calm'} mouth={oo ? 0.9 : undefined} look={0.6} tilt={oo ? -8 : 0} reachL={oo ? [-140, 300] : undefined} />
					<Side id="vika" x={500} y={G - 260} s={0.2} t={t} expr={oo ? 'smug' : 'calm'} mouth={oo ? 0.8 : undefined} look={0.6} tilt={oo ? 6 : 0} />
					<Side id="sonya" x={850} y={G - 260} s={0.2} t={t} expr={oo ? 'happy' : 'calm'} mouth={oo ? 0.8 : undefined} look={-0.6} reachR={oo ? [150, 300] : undefined} />
					<ClassDesk x={170} y={G - 740} w={330} />
					<ClassDesk x={500} y={G - 740} w={330} />
					<ClassDesk x={850} y={G - 740} w={330} />
					{/* front row: Тим and Даша at neighbouring desks */}
					<Tim x={300} y={G + 140} s={0.27} t={t} expr={oo ? 'blush' : 'calm'} look={1} tilt={oo ? 5 : 0} reachR={[300, 1700]} reachL={[-300, 1700]} />
					<Dasha x={780} y={G + 140 + down * 90} s={0.26} t={t} expr={hand ? 'sad' : down > 0.5 ? 'sad' : 'shock'} look={hand ? 0.5 : -0.5} tilt={down * 22}
						reachR={hand ? [260, -420] : [300, 1600]} elbowR={hand ? [430, 500] : undefined} reachL={[-300, 1600]} />
					<ClassDesk x={300} y={G - 210} w={440} items={<g><rect x={-120} y={-14} width={110} height={16} fill="#fffaf2" stroke={OL} strokeWidth={3} /><rect x={30} y={-20} width={70} height={22} fill="#9ac0e8" stroke={OL} strokeWidth={3} /></g>} />
					<ClassDesk x={780} y={G - 210} w={440} items={<g><rect x={-100} y={-14} width={120} height={16} fill="#f6c6d8" stroke={OL} strokeWidth={3} /><circle cx={80} cy={-12} r={12} fill="#f4c94c" stroke={OL} strokeWidth={3} /></g>} />
				</g>
			);
		},
		over: (t) => <g><Tx x={540} y={520} s={110} c="#fff2a8" op={t > L(12) && t < L(13) ? 1 : 0}>У-У-У!</Tx><Hearts x={540} y={700} t={t} at={L(12)} until={L(13)} n={6} /></g>,
	},
	/* 9. «Нет.» — the teacher, glasses glint */
	{
		t0: L(14) - 0.1,
		cam: (lt) => [900, 760, kf(lt, [[0, 1.9], [0.8, 2.0]])],
		draw: (t) => (
			<g>
				<Classroom t={t} />
				<Side id="teacher" x={940} y={G} t={t} spk="u" expr="smug" look={-1} reachR={[330, 1300]} />
				<path d={`M ${880 + (t - L(14)) * 200} 610 l 40 -40 l 10 10 l -40 40 Z`} fill="#fff" opacity={clamp(1 - (t - L(14)) * 2)} />
			</g>
		),
	},
	/* 10. break: Тим draws by the window; Вика comes up */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [540, 1050, kf(lt, [[0, 1.2], [3.6, 1.3]])],
		draw: (t) => {
			const vx = kf(t, [[L(15), 1250], [L(15) + 1.6, 720, 'out']]);
			const lean = t > L(16) - 0.3 ? 8 : 0;
			return (
				<g>
					<Corridor />
					<Tim x={360} y={B} t={t} expr={t > L(16) ? 'blush' : 'calm'} look={t > L(16) - 0.3 ? 1 : 0.2} tilt={t > L(16) - 0.3 ? 0 : 8}
						reachL={[-120, 1250]} reachR={[160, 1180]} elbowL={[-380, 1250]} elbowR={[400, 1200]}
						holdL={{node: <g transform="scale(1.5) rotate(-8)"><Sketchbook drawing={clamp((t - L(15)) / 3)} /></g>, grip: 'palm', w: 20}}
						holdR={{node: <g transform="rotate(-40)"><Pencil /></g>, grip: 'pinch', rot: Math.sin(t * 9) * 8}} />
					<Side id="vika" x={vx} y={G} t={t} spk="v" walk={stepPh(t, L(15), L(15) + 1.6)} expr={t > L(16) - 0.2 ? 'happy' : 'calm'} look={-1} lean={-lean}
						reachL={t > L(16) - 0.3 ? [-300, 700] : undefined} />
				</g>
			);
		},
		over: (t) => <Hearts x={700} y={600} t={t} at={L(16)} n={3} />,
	},
	/* 11. Даша from behind the corner: squeezes her juice box */
	{
		t0: L(17) - 0.15,
		cam: (lt) => [480, 900, kf(lt, [[0, 1.55], [2.6, 1.65]])],
		draw: (t) => {
			const sq = ramp(t, L(17) + 1.0, L(17) + 1.3);
			return (
				<g>
					<Corridor />
					<rect x={620} y={0} width={500} height={1920} fill="#d8ccb8" stroke={OL} strokeWidth={8} />
					<Dasha x={430} y={G} t={t} expr={sq > 0 ? 'angry' : 'smug'} look={1} tilt={-4} reachR={[140, 1100]} elbowR={[380, 1300]}
						holdR={{node: <g transform="scale(1.4)"><JuiceBox squeeze={sq} t={t} /></g>, grip: 'fist', rot: -10}} />
				</g>
			);
		},
		over: (t) => <Anger x={640} y={560} t={t} at={L(17) + 1.1} />,
	},
	/* 12. Соня: «Ты ревнуешь?» — «Мне всё равно» — the pencil snaps */
	{
		t0: L(18) - 0.15,
		cam: (lt) => [540, 980, kf(lt, [[0, 1.3], [4.4, 1.4]])],
		draw: (t) => {
			const br = ramp(t, L(20) - 0.05, L(20) + 0.25);
			return (
				<g>
					<Corridor />
					<Side id="sonya" x={330} y={G} t={t} spk="s" expr="smug" look={1} tilt={-6} reachR={[200, 900]} />
					<Dasha x={730} y={G} t={t} expr={t > L(20) ? 'shock' : 'angry'} look={t > L(19) ? 0 : -1} tilt={t > L(19) ? 0 : 5}
						reachL={[-120, 1150]} reachR={[120, 1150]} elbowL={[-380, 1250]} elbowR={[380, 1250]}
						holdR={{node: <g transform="scale(1.2)"><Pencil broken={br} /></g>, grip: 'fist'}} />
				</g>
			);
		},
		over: (t) => <g><Bang x={930} y={1000} t={t} at={L(20)} text="ХРУСЬ" /></g>,
	},
	/* 13. lockers: she gives orders without looking at him */
	{
		t0: L(21) - 0.15,
		cam: (lt) => [540, 1000, kf(lt, [[0, 1.25], [4.4, 1.35]])],
		draw: (t) => (
			<g>
				<Lockers />
				<Tim x={340} y={B} t={t} expr={t > LE(21) - 0.6 ? 'blush' : 'calm'} look={1} reachR={[300, 1500]} />
				<Dasha x={720} y={G} t={t} expr="smug" look={1} tilt={-7} {...(t < L(21) + 2 ? CROSS : {reachL: [-300, 1400] as [number, number], reachR: [-160, 300] as [number, number]})} />
			</g>
		),
		over: (t) => <Cap t={t} at={L(21)} text="ПОСЛЕ УРОКОВ" until={L(21) + 1.6} />,
	},
	/* 14. 16:55: she hides everything pink */
	{
		t0: L(22) - 0.15,
		cam: (lt) => [540, 1060, kf(lt, [[0, 1.1], [2.6, 1.18]])],
		draw: (t) => {
			const tb = L(22) + 0.5;
			const dx = kf(t, [[L(22), 330], [tb, 330], [tb + 0.9, 700, 'io']]);
			const pr = palmScreen({who: 'girl', x: dx, y: G, t: tb + 0.9}, 1, [300, 1250]);
			const [bx, by, bk] = fly(t, tb + 0.9, tb + 1.4, pr, [900, 1500], 160);
			return (
				<g>
					<LivingRoom />
					<Sofa x={420} seatY={SEAT} w={700} />
					<Box x={900} y={1530} />
					<Dasha x={dx} y={G} walk={stepPh(t, tb, tb + 0.9)} t={t} expr="shock" look={1} tilt={-4}
						reachR={t < tb + 0.9 ? [300, 1250] : [500, 900]} holdR={t < tb + 0.9 ? {node: <g transform="scale(1.3)"><Plush /></g>, grip: 'fist'} : undefined} />
					{t >= tb + 0.9 && bk < 1 && <g transform={`translate(${bx} ${by}) rotate(${bk * 300}) scale(1.3)`}><Plush /></g>}
					<SofaFront x={420} seatY={SEAT} w={700} />
				</g>
			);
		},
		over: (t) => <Cap t={t} at={L(22)} text="16:55" />,
	},
	/* 15. the door: Тим. Лёва peeks out from behind her */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [620, 1100, kf(lt, [[0, 1.15], [8, 1.25]])],
		draw: (t) => {
			const tOpen = L(23) + 0.8;
			const hx = 560 + 380 * Math.cos(clamp((t - tOpen) / 0.6) * Math.PI * 0.45) * 0.86;
			const handle: [number, number] = [hx, 520 + 560];
			const dF = {who: 'girl' as const, x: 420, y: G, t};
			const open = ramp(t, tOpen, tOpen + 0.6);
			const covers = t > L(25) + 0.3 && t < L(26) + 1;
			return (
				<g>
					<Hall open={open} />
					{open > 0.3 && <Tim x={760} y={B - 30} s={0.23} t={t} expr={t > L(25) ? 'shock' : 'happy'} look={-1} reachR={[300, 1400]} />}
					<Dasha x={420} y={G} t={t} expr={t > L(24) ? 'blush' : 'calm'} look={t > L(24) && t < L(26) ? -1 : 1}
						reachR={t > tOpen - 0.4 && t < tOpen + 0.8 ? reachTo(dF, 1, handle) : [300, 1400]}
						reachL={covers ? [-420, 1900] : undefined} elbowL={covers ? [-520, 1250] : undefined} />
					<Side id="lyova" x={kf(t, [[L(24) - 0.6, 320], [L(24), 290]])} y={G + 20} t={t} spk="l" expr={covers ? 'shock' : 'happy'} look={1} armL={[10, 4]} armR={[14, 30]}
						tilt={t > L(24) - 0.6 ? -8 : 0} />
				</g>
			);
		},
		over: (t) => <g><Bang x={800} y={420} t={t} at={L(23)} until={L(23) + 1} text="ДЗЫНЬ" /><Hearts x={480} y={680} t={t} at={L(26)} n={3} /></g>,
	},
	/* 16. on the sofa: «Ты сидишь тут. Не смотришь. Не рисуешь» */
	{
		t0: L(27) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.1], [3.2, 1.18]])],
		draw: (t) => (
			<g>
				<LivingRoom evening />
				<Sofa x={540} seatY={SEAT} w={900} />
				<Tim x={320} y={B} t={t} sit={1} sitSide={1} expr={t > L(27) + 1.6 ? 'blush' : 'calm'} look={1} reachR={[200, 1900]} reachL={[-200, 1900]} />
				<Dasha x={760} y={G} t={t} sit={1} sitSide={-1} expr="smug" look={-1} tilt={-6}
					reachR={t > L(27) && t < LE(27) ? [-560, 1400] : [200, 1900]} elbowR={t > L(27) && t < LE(27) ? [-200, 1200] : undefined} reachL={[-200, 1900]} />
				<SofaFront x={540} seatY={SEAT} w={900} />
				{/* the line she draws with her finger */}
				<line x1={540} y1={SEAT - 20} x2={540} y2={SEAT - 20 - 300 * ramp(t, L(27), L(27) + 0.8)} stroke="#d6455a" strokeWidth={8} strokeDasharray="20 14" />
			</g>
		),
	},
	/* 17. Лёва brings the album */
	{
		t0: L(28) - 0.15,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.1], [2.4, 1.15]])],
		draw: (t) => {
			const lx = kf(t, [[L(28), 1250], [L(28) + 1.6, 620, 'out']]);
			return (
				<g>
					<LivingRoom evening />
					<Sofa x={540} seatY={SEAT} w={900} />
					<Tim x={320} y={B} t={t} sit={1} sitSide={1} expr="calm" look={1} reachR={[200, 1900]} reachL={[-200, 1900]} />
					<Dasha x={760} y={G} t={t} sit={1} sitSide={-1} expr={t > L(28) + 1 ? 'shock' : 'smug'} look={1} reachL={[-200, 1900]} reachR={[200, 1900]} />
					<SofaFront x={540} seatY={SEAT} w={900} />
					<Side id="lyova" x={lx} y={G + 120} t={t} walk={stepPh(t, L(28), L(28) + 1.6, 2.6)} expr="happy" look={-1} armL={[60, 80]} armR={[60, 80]} />
					<g transform={`translate(${lx - 6} ${G + 120 - 330})`}>{ALBUM(0)}</g>
				</g>
			);
		},
	},
	/* 18. the album page — then «Милая» */
	{
		t0: L(29) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#f6e4d4" />
				<g transform={`translate(540 960) scale(${kf(t, [[L(29), 0.9], [L(29) + 0.4, 1, 'out']])}) translate(-540 -960)`}><AlbumPage t={t} /></g>
			</g>
		),
		over: (t) => <Hearts x={540} y={500} t={t} at={L(30)} n={5} />,
	},
	/* 19. she leaps for the album: both fall off the sofa */
	{
		t0: L(31) - 0.15,
		cam: (lt) => (lt < 2.2 ? [540, 1150, 1.1] : [540, 1500, kf(lt, [[2.2, 1.7], [4, 1.8]])]),
		draw: (t) => {
			const jump = ramp(t, L(31) + 0.3, L(31) + 0.8);
			const fall = ramp(t, L(31) + 1.6, L(31) + 2.2);
			const down = t > L(31) + 2.2;
			return (
				<g>
					<LivingRoom evening />
					<Sofa x={540} seatY={SEAT} w={900} />
					{!down && <Tim x={320 + fall * 60} y={B + fall * 160} t={t} sit={1 - fall} sitSide={1} expr={jump > 0.5 ? 'shock' : 'blush'} look={1} lean={-fall * 70}
						reachL={[-300, 700]} reachR={[300, 700]} holdR={jump < 0.6 ? {node: ALBUM(1), grip: 'palm', w: 30} : undefined} />}
					{!down && <Dasha x={760 - jump * 260} y={G - jump * 60 + fall * 220} t={t} sit={1 - jump} sitSide={-1} expr="shock" look={-1} lean={-jump * 30 - fall * 50}
						reachL={[-500, 600]} reachR={[-200, 500]} />}
					<SofaFront x={540} seatY={SEAT} w={900} />
					{down && <g>
						<g transform="translate(560 1640) rotate(90)"><Tim x={0} y={0} t={t} expr="blush" look={1} reachL={[-300, 1500]} reachR={[300, 1500]} /></g>
						<g transform="translate(500 1560) rotate(-90)"><Dasha x={0} y={0} t={t} expr="blush" look={-1} reachL={[-300, 1500]} reachR={[300, 1500]} /></g>
					</g>}
					{fall > 0.3 && !down && <g transform={`translate(${300 - fall * 200} ${1300 + fall * 300}) rotate(${fall * 200})`}>{ALBUM(0)}</g>}
				</g>
			);
		},
		over: (t) => <g><Bang x={540} y={700} t={t} at={L(31) + 2.2} until={L(31) + 3} text="БУХ!" /><Hearts x={540} y={760} t={t} at={L(31) + 2.6} n={4} /></g>,
	},
	/* 20. mum with the tea; they jump apart; Лёва: «вы обнимались!» */
	{
		t0: L(32) - 0.15,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.05], [7.5, 1.12]])],
		draw: (t) => {
			const apart = ramp(t, L(32) + 0.4, L(32) + 0.8);
			return (
				<g>
					<LivingRoom evening />
					<Sofa x={540} seatY={SEAT} w={900} />
					<Side id="momD" x={170} y={G} t={t} spk="m" expr={t > L(35) ? 'smug' : 'happy'} look={1} reachL={[-200, 1280]} reachR={[200, 1280]} elbowL={[-420, 1300]} elbowR={[420, 1300]}
						holdR={{node: span((Lp) => <g><rect x={-Lp / 2 - 40} y={-20} width={Lp + 80} height={22} rx={8} fill="#e8d6a8" stroke={OL} strokeWidth={5} />{[-40, 40].map((x) => <g key={x}><path d={`M ${x - 26} -70 L ${x + 26} -70 L ${x + 20} -20 L ${x - 20} -20 Z`} fill="#fffaf2" stroke={OL} strokeWidth={4} /><path d={`M ${x} -80 q 10 -20 0 -40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.7} /></g>)}</g>), grip: 'palm', w: 24}} />
					<Tim x={480 - apart * 60} y={B} walk={stepPh(t, L(32) + 0.4, L(32) + 0.9, 4)} t={t} expr="blush" look={t > L(34) && t < L(35) ? 1 : -1} tilt={t > L(34) ? 6 : 0}
						reachL={t > L(34) && t < LE(34) ? [-220, 300] : undefined} />
					<Dasha x={700 + apart * 120} y={G} walk={stepPh(t, L(32) + 0.4, L(32) + 0.9, 4)} t={t} expr={t > L(35) ? 'angry' : 'blush'} look={t > L(35) ? 1 : -1}
						reachR={t > L(33) && t < LE(33) ? [-300, 300] : undefined} />
					<SofaFront x={540} seatY={SEAT} w={900} />
					{t > L(35) - 0.6 && <Side id="lyova" x={kf(t, [[L(35) - 0.6, 1200], [L(35), 960]])} y={G + 60} t={t} spk="l" expr="smug" look={-1} armL={[160, 30]} armR={[20, 8]} tilt={-10} />}
				</g>
			);
		},
		over: (t) => <g><Bang x={540} y={560} t={t} at={L(32) + 0.4} until={L(33)} text="!" /><Anger x={820} y={640} t={t} at={L(35) + 0.5} /></g>,
	},
	/* 21. they work: the map, and two figures under one umbrella */
	{
		t0: L(36) - 0.15,
		cam: (lt) => (lt < LE(36) - L(36) + 0.2 ? [540, 1200, kf(lt, [[0, 1.15], [3, 1.2]])] : [540, 1520, kf(lt, [[3, 2.2], [7, 2.6]])]),
		draw: (t) => (
			<g>
				<LivingRoom evening />
				<Sofa x={540} seatY={SEAT} w={900} />
				<Tim x={360} y={B} t={t} sit={1} sitSide={1} expr="calm" look={0.4} tilt={10} reachR={[300, 1650]} reachL={[-100, 1700]}
					holdR={{node: <g transform="rotate(-30)"><Pencil /></g>, grip: 'pinch', rot: Math.sin(t * 8) * 10}} />
				<Dasha x={760} y={G} t={t} sit={1} sitSide={-1} expr="calm" look={-0.5} tilt={6} reachL={[-200, 1700]} reachR={[200, 1800]} />
				<SofaFront x={540} seatY={SEAT} w={900} />
				<g transform="translate(540 1560) scale(0.62)"><DistrictMap k={ramp(t, L(36), LE(36))} pair={ramp(t, L(37) + 1.6, L(37) + 2.4)} /></g>
			</g>
		),
		over: (t) => <Hearts x={700} y={900} t={t} at={L(37) + 2.2} n={3} />,
	},
	/* 22. «Это что?» — «Это… масштаб» — she does not argue. Лёва under the table */
	{
		t0: L(38) - 0.15,
		cam: (lt) => [540, 980, kf(lt, [[0, 1.35], [8, 1.45]])],
		draw: (t) => {
			const tE = L(41) + 1.2;
			const pr = palmScreen({who: 'girl', x: 760, y: G, t: tE}, 1, [600, 500]);
			const [ex, ey, ek] = fly(t, tE, tE + 0.4, pr, [1000, 1700], 120);
			return (
				<g>
					<LivingRoom evening />
					<Sofa x={540} seatY={SEAT} w={900} />
					<Tim x={360} y={B} t={t} sit={1} sitSide={1} expr={t > L(39) ? 'blush' : 'calm'} look={1} tilt={t > L(39) ? -6 : 0} reachL={t > L(39) && t < LE(39) ? [-200, 300] : [-100, 1700]} reachR={[300, 1700]} />
					<Dasha x={760} y={G} t={t} sit={1} sitSide={-1} expr={t > L(40) ? 'blush' : 'smug'} look={t > L(40) && t < L(41) ? 1 : -1} tilt={t > L(40) && t < L(41) ? 14 : -4}
						reachR={t > L(38) && t < LE(38) + 0.3 ? [-500, 1300] : t > tE - 0.4 && t < tE + 0.1 ? [600, 500] : [200, 1800]} reachL={[-200, 1800]}
						holdR={t > tE - 0.4 && t < tE ? {node: <rect x={-30} y={-16} width={60} height={32} rx={8} fill="#f6c6d8" stroke={OL} strokeWidth={4} />, grip: 'fist'} : undefined} />
					<SofaFront x={540} seatY={SEAT} w={900} />
					{t > L(41) - 0.5 && <g>
						<Side id="lyova" x={1000} y={G + 200} t={t} spk="l" expr="smug" look={-1} armL={[150, 60]} armR={[20, 8]} />
						<R x={760} y={1560} w={480} h={36} f="#a87850" r={8} sw={7} s={OL} />
					</g>}
					{t > tE && ek < 1 && <g transform={`translate(${ex} ${ey}) rotate(${ek * 400})`}><rect x={-30} y={-16} width={60} height={32} rx={8} fill="#f6c6d8" stroke={OL} strokeWidth={4} /></g>}
				</g>
			);
		},
		over: (t) => <g><Hearts x={760} y={600} t={t} at={L(40)} until={L(41)} n={4} /><Bang x={900} y={1100} t={t} at={L(41) + 1.6} until={L(42)} text="ПУК" c="#f6c6d8" /></g>,
	},
	/* 23. the hall: «Слушай, про сообщение…» — «Не начинай» — «Я не начинаю. Я продолжаю» */
	{
		t0: L(42) - 0.15,
		cam: (lt) => [620, 1050, kf(lt, [[0, 1.2], [8, 1.32]])],
		draw: (t) => {
			const gone = t > LE(45) + 0.5;
			const close = ramp(t, LE(45) + 0.5, LE(45) + 1.0);
			return (
				<g>
					<Hall open={gone ? 1 - close : 1} />
					{!gone && <Tim x={kf(t, [[LE(45), 760], [LE(45) + 0.5, 900]])} y={B - 20} s={0.24} walk={stepPh(t, LE(45), LE(45) + 0.5, 3)} t={t} expr={t > L(45) ? 'happy' : 'calm'} look={-1} tilt={t > L(45) ? -6 : 0} reachL={t > L(43) && t < LE(43) ? [-250, 320] : undefined} />}
					<Dasha x={kf(t, [[LE(45) + 1, 440], [LE(45) + 1.5, 560]])} y={G} t={t} expr={gone ? 'blush' : t > L(44) ? 'blush' : 'smug'} look={1} tilt={gone ? -10 : 0}
						lean={gone ? -6 : 0} {...(t < L(44) ? CROSS : {})} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(42)} text="ВЕЧЕР" until={L(43)} /><Hearts x={520} y={620} t={t} at={LE(45) + 1.4} n={5} /></g>,
	},
	/* 24. night: Вика's story */
	{
		t0: L(46) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<PhoneFrame bg="#3a3460" time="23:10" dark c="#ffc08a">
				<rect width={708} height={1448} fill="#ffe0c8" />
				{[0, 1, 2].map((i) => <rect key={i} x={20 + i * 226} y={30} width={214} height={8} rx={4} fill={i === 0 ? '#fff' : '#fff8'} />)}
				<circle cx={70} cy={100} r={34} fill="#e07e40" stroke="#fff" strokeWidth={5} />
				<Tx x={120} y={112} s={32} a="start">vika_ryzhaya</Tx>
				<g transform="translate(354 640) scale(2.4)">{cup(t)}</g>
				<g transform="translate(354 640) scale(2.4) translate(70 10)">{cup(t)}</g>
				<g transform={`translate(354 1050) rotate(-4) scale(${kf(t, [[L(47), 0.6], [L(47) + 0.3, 1, 'out']])})`}>
					<R x={-300} y={-60} w={600} h={110} f="#fff" r={20} sw={0} />
					<Tx x={0} y={20} s={46}>завтра с утра какао 😉</Tx>
				</g>
			</PhoneFrame>
		),
	},
	/* 25. «Мне всё равно. Абсолютно» — on her bed, staring at the ceiling */
	{
		t0: L(48) - 0.15,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.5], [2.2, 1.6]])],
		draw: (t) => (
			<g>
				<FlatRoom night />
				<Sofa x={540} seatY={SEAT} w={760} />
				<Dasha x={540} y={G} t={t} o={DASHA_WEAR.pajama} sit={1} sitSide={1} expr="angry" look={0} tilt={-4} {...CROSS} />
				<SofaFront x={540} seatY={SEAT} w={760} />
			</g>
		),
		over: (t) => <Anger x={760} y={560} t={t} at={L(48)} />,
	},
	/* 26. 7:20 sharp. Тим is there — and Вика runs up with two cocoas */
	{
		t0: L(49) - 0.15,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.05], [5.4, 1.12]])],
		draw: (t) => {
			const tv = L(49) + 2.4;
			const vx = kf(t, [[tv, 1250], [tv + 1.4, 600, 'out']]);
			return (
				<g>
					<Stop t={t} />
					<Tim x={380} y={B} t={t} expr="happy" look={t > tv ? 1 : -1} reachL={[-330, 1500]} />
					<Dasha x={kf(t, [[L(49), -150], [L(49) + 1.8, 160, 'out']])} y={G} walk={stepPh(t, L(49), L(49) + 1.8)} t={t} expr={t > tv + 0.4 ? 'shock' : 'calm'} look={1} />
					{t > tv && <Side id="vika" x={vx} y={G} t={t} walk={stepPh(t, tv, tv + 1.4, 2.6)} expr="happy" look={-1} reachL={[-400, 1300]} reachR={[400, 1300]}
						holdL={{node: cup(t), grip: 'cup', w: 22, sw: 1.5}} holdR={{node: cup(t), grip: 'cup', w: 22, sw: 1.5}} />}
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(49)} text="7:20" until={L(49) + 2} /><Bang x={200} y={600} t={t} at={L(49) + 2.9} text="!" /></g>,
	},
	/* 27. «Это тебе!» — «Спасибо. Я не люблю какао» */
	{
		t0: L(50) - 0.15,
		cam: (lt) => [620, 1000, kf(lt, [[0, 1.3], [3.2, 1.38]])],
		draw: (t) => {
			const offer = t > L(50) - 0.1;
			const push = t > L(51) + 0.5;
			return (
				<g>
					<Stop t={t} />
					<Tim x={420} y={B} t={t} expr={push ? 'calm' : 'shock'} look={1} reachR={push && t < LE(51) + 0.3 ? [560, 1000] : [300, 1500]} />
					<Side id="vika" x={860} y={G} t={t} spk="v" expr={t > LE(51) ? 'angry' : 'happy'} look={-1} reachL={offer && !push ? [-560, 1000] : [-400, 1300]} reachR={[400, 1300]}
						holdL={{node: cup(t), grip: 'cup', w: 22, sw: 1.5}} holdR={{node: cup(t), grip: 'cup', w: 22, sw: 1.5}} />
				</g>
			);
		},
	},
	/* 28. her own phrase: Даша's eyes; Вика huffs and walks off */
	{
		t0: L(52) - 0.1,
		cam: (lt) => [180, 760, kf(lt, [[0, 2.2], [1.2, 2.35]])],
		draw: (t) => (
			<g>
				<Stop t={t} />
				<Dasha x={180} y={G} t={t} expr="shock" look={1} />
			</g>
		),
		over: (t) => <Bang x={800} y={500} t={t} at={L(52)} text="!" c="#ffb8d2" />,
	},
	/* 29. the second cup is for her. «Я не люблю какао». She drinks it all */
	{
		t0: L(53) - 0.15,
		cam: (lt) => [540, 1080, kf(lt, [[0, 1.2], [6.4, 1.3]])],
		draw: (t) => {
			const tD = L(53) + 1.6, tS = L(53) + 2.1;
			const drink = ramp(t, L(55), L(55) + 0.8);
			const tF = {who: 'boy' as const, x: 400, y: B, t};
			const dF = {who: 'girl' as const, x: 700, y: G, t};
			const pT = palmScreen(tF, 1, [560, 1250]);
			const off: [number, number] = [-24, 6];
			const herL = t < tS + 0.4 ? reachTo(dF, -1, addV(pT, off)) : drink > 0 ? reachTo(dF, -1, [735, 872]) : ([-300, 1350] as [number, number]);
			const out = t > L(53) + 0.4 && t < tS + 0.05;
			const vx = kf(t, [[L(53) - 0.1, 1000], [L(53) + 1.4, 1400]]);
			return (
				<g>
					<Stop t={t} />
					{vx < 1350 && <Side id="vika" x={vx} y={G} t={t} walk={stepPh(t, L(53) - 0.1, L(53) + 1.4, 2.4)} expr="angry" look={1} reachL={[-400, 1300]} reachR={[400, 1300]}
						holdL={{node: cup(t), grip: 'cup', w: 22}} holdR={{node: cup(t), grip: 'cup', w: 22}} />}
					<Tim x={400} y={B} t={t} expr="happy" look={1} reachR={out ? [560, 1250] : [500, 1700]}
						holdR={t < tS && t > L(53) + 0.3 ? {node: cup(t), grip: 'cup', w: 22, sw: out ? 0 : 1.5} : undefined} />
					<Dasha x={700} y={G} t={t} expr={drink > 0 ? 'happy' : t > tS ? 'blush' : 'shock'} look={t > tS && drink === 0 ? -1 : -1} tilt={drink * -14}
						{...(t < tD ? {} : {reachL: herL})}
						holdL={t < tD + 0.25 ? undefined : t < tS ? {grip: 'cup', w: 22} : {node: cup(t, {dx: -off[0], dy: -off[1], steam: 1 - drink}), grip: 'cup', w: 22, rot: -drink * 38}} />
				</g>
			);
		},
		over: (t) => <g><Bang x={820} y={560} t={t} at={L(55) + 0.5} until={L(55) + 1.4} text="БУЛЬК" c="#f2c8a0" /><Hearts x={560} y={700} t={t} at={L(54)} n={4} /></g>,
	},
	/* 30. the bus: asleep on his shoulder; he does not breathe */
	{
		t0: L(56) - 0.15,
		cam: (lt) => [480, 950, kf(lt, [[0, 1.3], [5, 1.42]])],
		draw: (t) => (
			<g>
				<BusBack t={t} move={1} />
				<Tim x={350} y={B + 50} t={t} expr={t > L(56) + 2.4 ? 'blush' : 'shock'} mouth={0} look={1} tilt={-3} reachR={[260, 1350]} />
				<Dasha x={610} y={G + 70} t={t} expr="happy" mouth={0} look={-1} tilt={-14} lean={-6} reachL={[-200, 1300]} reachR={[200, 1300]} />
				{[0, 1, 2].map((i) => <Tx key={i} x={760 + i * 40} y={700 - ((t * 40 + i * 50) % 150)} s={48} c="#9a7ad8" op={0.7}>z</Tx>)}
				<BusSeats />
			</g>
		),
		over: (t) => <g><Hearts x={520} y={620} t={t} at={L(56) + 1} n={5} /><Drop x={300} y={640} t={t} at={L(56) + 2.6} /></g>,
	},
	/* 31. evening: his message about Сосновка */
	{
		t0: L(57) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<PhoneFrame bg="#3a3460" time="20:31" dark c="#c9b6ea">
				<rect width={708} height={1448} fill="#f4f0ea" />
				<ChatTop name="Тим" sub="в сети" c="#9ac0e8" />
				<Bubble y={240} text={['спасибо за проект :)']} time="20:20" av="Т" avC="#9ac0e8" />
				<Bubble y={380} text={['не придумывай']} me read time="20:22" />
				{t > L(58) - 0.1 && <g opacity={clamp((t - L(58) + 0.1) * 5)}><Bubble y={540} text={['на каникулах уезжаю к', 'бабушке. в сосновку 🌲']} time="20:31" av="Т" avC="#9ac0e8" /></g>}
			</PhoneFrame>
		),
	},
	/* 32. her ticket: СОСНОВКА */
	{
		t0: L(59) - 0.15,
		cam: (lt) => (lt < 1.2 ? [540, 960, 1.4] : [540, 1250, kf(lt, [[1.2, 1.7], [2.8, 1.9]])]),
		draw: (t) => (
			<g>
				<FlatRoom night />
				<Dasha x={540} y={G} t={t} o={DASHA_WEAR.pajama} expr={t > L(59) + 1.4 ? 'shock' : 'calm'} look={0} reachL={[-200, 1000]} reachR={[200, 1000]} />
				<R x={60} y={1500} w={960} h={60} f="#a87850" r={8} sw={8} s={OL} />
				<g transform="translate(540 1420) scale(0.7) rotate(-4)"><Ticket /></g>
			</g>
		),
		over: (t) => <Bang x={540} y={1100} t={t} at={L(59) + 1.4} text="!!" c="#8ee0a8" />,
	},
	/* 33. end card */
	{
		t0: L(60) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#2a1c28" />
				{Array.from({length: 14}).map((_, i) => <path key={i} d={HEART} transform={`translate(${(i * 173) % 1080} ${(1900 - ((t * 60 + i * 140) % 2000))}) scale(1.4)`} fill="#f08aa8" opacity={0.35} />)}
				<Tx x={540} y={980} s={130} c="#f6c6d8">ЧАСТЬ 3?</Tx>
				<g transform="translate(540 1140)"><path d="M -60 0 Q 0 -60 60 0 Z" fill="#5a86c8" /><line x1={0} y1={0} x2={0} y2={60} stroke="#fffaf2" strokeWidth={6} /></g>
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
const SPK_C: Record<string, string> = {d: '#ffb8d2', t: '#a8d4ff', l: '#c9b6ea', u: '#d8e4b0', v: '#ffc08a', s: '#f6c6d8', m: '#f2c8a6', n: '#fffbee'};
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
const HOT: Record<string, string> = {тебя: '#ff8aa8', раньше: '#ffd27a', пешком: '#ffd27a', вика: '#ffc08a', ломается: '#ff6a7a', розовое: '#f6c6d8', альбом: '#ff6a7a', дивана: '#ff6a7a', зонтом: '#9ad0ff', какао: '#e8b48a', сосновка: '#8ee0a8', сторис: '#ffc08a', впервые: '#ffb8d2', плече: '#ffb8d2'};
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

export const Zont2: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/zont2.wav')} />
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

