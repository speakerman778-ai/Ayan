import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig, animeSit, walkPose, DASHA_FIG, DASHA_WEAR, FigOutfit, TIM_FIG, TIM_WEAR} from './AnimeFig';
import {CAST, CastId} from './Cast';
import {Album, AlbumPage, Box, ClassDesk, Classroom, DistrictMap, Hall, HonorBoard, JuiceBox, LivingRoom, Lockers, Pencil, Plush, Sketchbook, Sofa, SofaFront, Ticket} from './Zont2Sets';
import {FlatLanding, FlatRoom} from './AnimeFlat';
import data from './sosed1_words.json';
import {Bathroom, Bed, Ceiling, Blanket, DropFall, Flashlight, Guitar, Landing, Mop, MusicBoard, Pen, SongBook, Stain, STAIR, Stairwell, Toolbox, VRoom, WaterFront, Wrench} from './SosedSets';
import {
	Bag, BusBack, BusSeats, Bubble, Canteen, CanteenTable, ChatTop, Choco, Cocoa, Corridor, Desk, GY, HEART, Note, OL, Orange, Phone, BagHeld, Keyboard, PhoneFrame, Porch, Project, Puddle, R, Rain, Splash, STAR, Stop, Street, Tray, Tx, Umbrella, Yard,
} from './ZontSets';

/* «Сосед сверху», серия 1 «Капает». Рассказчик Kup, у всех героев свои голоса. Рот открывается под слова (по слогам). */
export const SOSED1_SECONDS = data.total;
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
const IMPACTS: [number, number][] = [[L(4) + 0.05, 0.15], [L(4) + 0.2, 0.15], [L(4) + 0.35, 0.15], [L(6) + 0.45, 0.25], [L(7) + 0.02, 0.6], [L(19) + 0.3, 0.7], [L(52) + 0.02, 0.8]];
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
type FigPos = {who: 'girl' | 'boy'; x: number; y: number; s?: number; t: number; seed?: number; lean?: number; o?: FigOutfit; sit?: number};
const SEED = {girl: 0.3, boy: 2.1};
/* centre of the palm on screen, for a wrist at r (figure units) */
const palmScreen = (F: FigPos, sd: number, r: [number, number], el?: [number, number]): [number, number] => {
	const s = F.s ?? 0.25, seed = F.seed ?? SEED[F.who];
	const e = el ?? elbowOf(F.who, sd, r);
	const a = Math.atan2(r[0] - e[0], r[1] - e[1]);
	const {pc} = handDims(F.who, F.o);
	const br = Math.sin((F.t + seed) * 2.3) * 1.2;
	const p = at(F.who, F.x, F.y, s, r[0] + Math.sin(a) * pc, r[1] + br + (F.sit ? animeSit(F.who).drop * F.sit : 0) + Math.cos(a) * pc);
	return wrapFwd(p, F.x, F.y, F.lean ?? 0, F.t, seed);
};
/* the wrist position that puts the palm centre on a screen point */
const reachTo = (F: FigPos, sd: number, P: [number, number]): [number, number] => {
	const s = F.s ?? 0.25, seed = F.seed ?? SEED[F.who];
	const q = wrapInv(P, F.x, F.y, F.lean ?? 0, F.t, seed);
	const u = (q[0] - F.x) / s, v = (q[1] - F.y) / s + (F.who === 'girl' ? FG : FB) - Math.sin((F.t + seed) * 2.3) * 1.2 - (F.sit ? animeSit(F.who).drop * F.sit : 0);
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
const SEATG = G - animeSit('girl').seatH * 0.25;
const SEATB = B - animeSit('boy').seatH * 0.25;
/* lying in bed: feet to the right under the blanket, head on the pillow at the left */
const LX = 1250, LY = 1385;
const BED_Y = 1500;
const BX = 725, BW = 1230;
/* the pillow under her head, the blanket edge over the chest, the spot on the pyjama where the drops land */
const PIL: [number, number, number, number] = [LX - 935, LY + 15, 420, 240];
const BLK = LX - 490;
const CHEST: [number, number] = [LX - 600, LY - 95];
const BedL = () => <Bed x={BX} w={BW} y={BED_Y} pillow={PIL} />;
const BlanketL = () => <Blanket x={BX} w={BW} y={BED_Y} x0={BLK} />;
/* guitar in the hands of a figure at (x, y): neck to the left hand, body at the right hand */
const gtr = (x: number, y: number, sit = 0, t = 0, strum = 0) => {
	const o = at('boy', x, y, 0.25, -150, 1550 + animeSit('boy').drop * sit);
	return <g transform={`translate(${o[0]} ${o[1]}) rotate(-20) scale(0.36)`}><Guitar t={t} strum={strum} /></g>;
};
const GTR_L = (sit = 0): [number, number] => [-330, 1400 + animeSit('boy').drop * sit];
const GTR_R = (t: number, sit = 0, k = 1): [number, number] => [250, 1880 + animeSit('boy').drop * sit + Math.sin(t * 14) * 40 * k];
/* music notes drifting down from the ceiling */
const Notes: React.FC<{t: number; a: number; b: number; x?: number; y?: number; c?: string; n?: number}> = ({t, a, b, x = 540, y = 280, c = '#fff4c8', n = 6}) => {
	if (t < a || t > b + 1) return null;
	const op = clamp((t - a) * 2) * clamp((b + 1 - t));
	return (
		<g opacity={op}>
			{Array.from({length: n}).map((_, i) => {
				const ph = ((t - a) * 0.35 + i / n) % 1;
				const nx = x + Math.sin(i * 2.7) * 320 + Math.sin(t * 1.5 + i) * 30;
				const ny = y + ph * 700;
				return <Tx key={i} x={nx} y={ny} s={70 + (i % 3) * 16} c={c} op={Math.sin(ph * Math.PI)} rot={Math.sin(t * 2 + i) * 15}>{i % 2 ? '♪' : '♫'}</Tx>;
			})}
		</g>
	);
};
const FV = (x: number, y: number, t: number, id: CastId = 'varyaPj', ex: Partial<FigPos> = {}): FigPos => ({who: CAST[id].who, x, y, t, seed: id.length * 0.7, s: 0.25 * (CAST[id].k ?? 1), o: CAST[id].o, ...ex});
const FY = (x: number, y: number, t: number, id: CastId = 'yanWet', ex: Partial<FigPos> = {}): FigPos => FV(x, y, t, id, ex);
const TOOLS = <g transform="translate(0 92)"><Toolbox s={0.4} /></g>;
type V2 = [number, number];
const lerp2 = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/* the mop held by the handle: tassels 450 px under the palm, the handle end ~400 px above it */
const MOPN = <g transform="translate(0 -54)"><Mop s={0.8} down ext={232} /></g>;
const MopAt: React.FC<{p: V2; rot: number}> = ({p, rot}) => <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`}>{MOPN}</g>;
/* a chest of drawers: top at y, standing on the floor at G */
const Dresser: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 280}) => (
	<g>
		<ellipse cx={x} cy={G - 4} rx={w * 0.6} ry={16} fill="#1a1030" opacity={0.25} />
		<R x={x - w / 2} y={y} w={w} h={G - 20 - y} f="#c99c78" r={8} sw={7} />
		<R x={x - w / 2 - 12} y={y - 18} w={w + 24} h={24} f="#a87c58" r={6} sw={6} />
		{[0, 1, 2].map((i) => <g key={i}><R x={x - w / 2 + 18} y={y + 24 + i * ((G - 70 - y) / 3)} w={w - 36} h={(G - 70 - y) / 3 - 14} f="#d8ae88" r={6} sw={5} /><circle cx={x} cy={y + 24 + i * ((G - 70 - y) / 3) + ((G - 70 - y) / 3 - 14) / 2} r={9} fill="#e8c860" stroke={OL} strokeWidth={4} /></g>)}
	</g>
);
/* the music classroom with a plank floor */
const SClass: React.FC<{t: number}> = ({t}) => (
	<g>
		<Classroom t={t} board={<MusicBoard />} />
		<rect x={-400} y={GY - 40} width={1880} height={500} fill="#b08a64" />
		<rect x={-400} y={GY - 52} width={1880} height={16} fill="#8a6a4c" stroke={OL} strokeWidth={4} />
		{Array.from({length: 22}).map((_, i) => <line key={i} x1={-400 + i * 100} y1={GY - 36} x2={-400 + i * 100 + (i * 100 - 940) * 0.4} y2={2100} stroke="#967252" strokeWidth={4} />)}
		{[GY + 40, GY + 140].map((yy) => <line key={yy} x1={-400} y1={yy} x2={1480} y2={yy} stroke="#967252" strokeWidth={3} opacity={0.6} />)}
		<path d="M 160 1600 L 620 1600 L 760 2000 L 0 2000 Z" fill="#fff8d8" opacity={0.12} />
	</g>
);
/* pupils' desks: top at DESK_Y, legs on the floor */
const DESK_Y = G - 540;
const Chair: React.FC<{x: number}> = ({x}) => (
	<g>
		<ellipse cx={x} cy={G - 2} rx={130} ry={14} fill="#1a1030" opacity={0.2} />
		{[-95, 95].map((d) => <line key={d} x1={x + d} y1={SEATG} x2={x + d * 1.05} y2={G - 10} stroke="#5a6a80" strokeWidth={12} strokeLinecap="round" />)}
		<R x={x - 120} y={SEATG - 20} w={240} h={30} f="#c99c78" r={8} sw={6} />
	</g>
);
/* guitar transforms: origin = the grip on the neck */
const gtrAt = (o: V2, rot: number, t = 0, strum = 0, sc = 0.36) => <g transform={`translate(${o[0]} ${o[1]}) rotate(${rot}) scale(${sc})`}><Guitar t={t} strum={strum} /></g>;
const gtrO = (x: number, y: number, sit = 0): V2 => at('boy', x, y, 0.25, -150, 1550 + animeSit('boy').drop * sit);
/* the guitar held flat over the head between both palms: neck in the left hand, the body in the right */
const OVER = {
	reachL: [-300, -520] as V2, reachR: [300, -520] as V2, holdL: {grip: 'fist' as Grip},
	holdR: {node: span(() => <g transform="translate(-62 -24) scale(0.36) rotate(-60)"><Guitar /></g>), grip: 'fist' as Grip},
};
/* the guitar hanging from the hand by its neck, body down */
const GTR_HANG = <g transform="scale(0.32) rotate(30)"><Guitar /></g>;
const WRENCH = <g transform="rotate(30)"><Wrench s={0.5} /></g>;
/* where the toolbox lands in the water when she drops it (shot 11) and lies afterwards */
const TB_REL: V2 = [330, 1600];
const TBX = palmScreen(FV(330, G, 0), 1, TB_REL)[0];
const TBox: React.FC<{x?: number; rot?: number}> = ({x = TBX, rot = -12}) => <g transform={`translate(${x} ${G - 6}) rotate(${rot})`}><Toolbox s={0.4} /></g>;
/* stairs: step k (continuous) → feet position */
const STAIR_A = 0, STAIR_N = 6;
const climb = (t: number): [number, number, number] => {
	const a = L(8) + 1.5, b = L(9) - 0.3;
	const k = STAIR_N * clamp((t - a) / (b - a));
	return [STAIR.x0 + STAIR.run * (k + 0.5), STAIR.y0 - STAIR.rise * k, k + STAIR_A];
};
/* seated eye line */
const SEAT_DROP = animeSit('girl').drop * 0.25;
const SongLap: V2 = [640, SEATB - 70];
/* Ян on his bed at night: the notebook on his lap in the left hand, writing with the right; the guitar leans on the bed */
const yanWrites = (t: number, happy: boolean) => {
	const fy = FY(540, B, t, 'yanWet', {sit: 1});
	const bk = SongLap;
	const wr = happy ? 0 : 1;
	const l1 = 'девочка снизу', l2 = 'стучит в потолок…';
	const n = happy ? 99 : Math.round(kf(t, [[L(46) + 0.3, 0], [LE(46) + 0.3, l1.length]]));
	const tip: V2 = [bk[0] - 10 + wr * 26 * Math.sin(t * 2.2), bk[1] - 18 + wr * 5 * Math.sin(t * 14)];
	return (
		<g>
			<FlatRoom night />
			<Bed x={540} y={SEATB + 40} w={760} />
			{gtrAt([862, 1500], -15)}
			<Side id="yanWet" x={540} y={B} t={t} spk="y" sit={1} sitSide={1} expr={happy ? 'happy' : 'calm'} look={happy ? 0 : 0.5} tilt={happy ? -4 : 12}
				reachL={reachTo(fy, -1, [bk[0] - 70, bk[1] + 6])} holdL={{node: <g transform="translate(70 -6) rotate(-4) scale(0.32)"><SongBook lines={[l1.slice(0, n), happy ? l2 : '']} /></g>, grip: 'palm', w: 8, rot: 0}}
				reachR={reachTo(fy, 1, [tip[0] + 10, tip[1] - 30])} holdR={{node: <g transform="scale(0.7)"><Pen /></g>, grip: 'fist', rot: 20}} />
		</g>
	);
};
const SHOTS: Shot[] = [
	/* 1. 2:14, she sleeps: head on the pillow */
	{
		t0: 0,
		cam: (lt) => [540, 1150, kf(lt, [[0, 1.0], [2.5, 1.08]])],
		draw: (t) => (
			<g>
				<VRoom stain={0.6} />
				<BedL />
				<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id="varyaPj" x={0} y={0} t={t} spk="v" expr="sleep" mouth={0} shadow={false} /></g>
				<BlanketL />
				<Tx x={430} y={1170 - ((t * 30) % 60)} s={50} c="#c9d6ff" op={0.7}>z</Tx>
				<Tx x={480} y={1110 - ((t * 30 + 30) % 60)} s={64} c="#c9d6ff" op={0.6}>Z</Tx>
			</g>
		),
		over: (t) => <Cap t={t} at={0.3} text="2:14" />,
	},
	/* 2. a drop on her pyjamas: she opens her eyes */
	{
		t0: L(1) - 0.45,
		cam: [462, 1290, 1.45],
		draw: (t) => {
			const open = t > L(1) + 0.3;
			return (
				<g>
					<VRoom stain={0.6} />
					<BedL />
					<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id="varyaPj" x={0} y={0} t={t} spk="v" expr={open ? 'angry' : 'sleep'} mouth={0} look={open ? 0.6 : 0} shadow={false} /></g>
					<BlanketL />
					<DropFall x={CHEST[0]} y0={700} y1={CHEST[1]} t={t} a={L(1) - 0.15} />
				</g>
			);
		},
	},
	/* 3. the ceiling: a stain shaped like a heart */
	{
		t0: L(2) - 0.15,
		cam: (lt) => [540, 960, kf(lt, [[0, 1.0], [3, 1.1]])],
		draw: (t) => <Ceiling k={kf(t, [[L(2), 0.6], [LE(2), 1, 'io']])} />,
		over: (t) => <Hearts x={540} y={700} t={t} at={L(2) + 1.6} n={3} />,
	},
	/* 4. above someone plays the same thing round and round: she sits up, glares at the ceiling */
	{
		t0: L(3) - 0.15,
		cam: (lt) => [540, 1000, kf(lt, [[0, 1.05], [4, 1.12]])],
		draw: (t) => (
			<g>
				<VRoom stain={1} />
				<Bed y={SEATG + 40} />
				<Side id="varyaPj" x={560} y={G} t={t} spk="v" sit={1} sitSide={1} expr={t > L(3) + 1.5 ? 'angry' : 'calm'} look={0.3} tilt={-8} {...CROSS} />
				<Blanket y={SEATG + 40} bot={G + 10} />
			</g>
		),
		over: (t) => <g><Notes t={t} a={L(3)} b={L(4)} /><Anger x={760} y={600} t={t} at={L(3) + 1.8} /></g>,
	},
	/* 5. she takes the mop leaning on the bed, knock-knock-knock, puts it back: silence, pleased */
	{
		t0: L(4) - 1.2,
		cam: (lt) => [540, 900, kf(lt, [[0, 0.95], [3.5, 1.0]])],
		draw: (t) => {
			const fv = FV(600, G, t);
			const P: V2 = [748, 1245];
			const knock = (k: number) => Math.max(0, Math.sin(clamp((t - L(4) - k * 0.16) / 0.16) * Math.PI));
			const up = knock(0) + knock(1) + knock(2);
			const UP: V2 = [470, -380 - up * 120];
			const g0 = L(4) - 1.1, g1 = L(4) - 0.7, l1 = L(4) - 0.1, d0 = L(5) + 0.05, d1 = L(5) + 0.6, rel = d1 + 0.3;
			const atMop = reachTo(fv, 1, P);
			const held = t >= g1 && t < rel;
			let rr: V2 | undefined;
			let rot = -10;
			if (t < g0) rr = undefined;
			else if (t < g1) rr = atMop;
			else if (t < l1) {
				const k = ramp(t, g1, l1);
				rr = lerp2(atMop, UP, k);
				rot = -10 + 10 * k;
			} else if (t < d0) {
				rr = UP;
				rot = 0;
			} else if (t < rel) {
				const k = ramp(t, d0, d1);
				rr = lerp2(UP, atMop, k);
				rot = -10 * k;
			}
			const down = t > L(5);
			return (
				<g>
					<VRoom stain={1} />
					<BedL />
					{!held && <MopAt p={P} rot={-10} />}
					<Side id="varyaPj" x={600} y={G} t={t} spk="v" expr={down ? 'smug' : t > g0 ? 'angry' : 'calm'} look={t < g1 ? 0.7 : 0} tilt={down ? 8 : t > g1 ? -12 : 4}
						reachR={rr} holdR={held ? {node: MOPN, grip: 'fist', rot} : undefined}
						reachL={t > rel ? CROSS.reachL : undefined} elbowL={t > rel ? CROSS.elbowL : undefined} />
				</g>
			);
		},
		over: (t) => <g>{[0, 1, 2].map((k) => <Bang key={k} x={420 + k * 130} y={330 + k * 20} t={t} at={L(4) + k * 0.16} until={L(4) + 0.9} text="ТУК" />)}<Cap t={t} at={L(5)} text="тишина…" until={L(6) - 0.4} y={420} /></g>,
	},
	/* 6. asleep again — the drop lands on her pyjamas: eyes wide open */
	{
		t0: L(6) - 0.15,
		cam: [462, 1290, 1.45],
		draw: (t) => (
			<g>
				<VRoom stain={1} />
				<BedL />
				<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id="varyaPj" x={0} y={0} t={t} spk="v" expr={t > L(6) + 0.75 ? 'shock' : 'sleep'} mouth={t < L(6) + 0.75 ? 0 : 0.35} tilt={t > L(6) + 0.75 ? -6 : 0} shadow={false} /></g>
				<BlanketL />
				<DropFall x={CHEST[0]} y0={700} y1={CHEST[1]} t={t} a={L(6) + 0.3} />
			</g>
		),
		over: (t) => <Bang x={760} y={640} t={t} at={L(6) + 0.8} text="КАП" c="#9ad4f4" />,
	},
	/* 7. «Всё!» — tantrum; she steps to the dresser and takes the toolbox by its handle */
	{
		t0: L(7) - 0.25,
		cam: (lt) => [560, 1000, kf(lt, [[0, 1.25], [1.2, 1.1, 'out'], [4.5, 1.1]])],
		draw: (t) => {
			const w0 = L(8) - 0.35, w1 = L(8) + 0.45, gr = L(8) + 0.85, l1 = L(8) + 1.2;
			const vx = kf(t, [[w0, 560], [w1, 740, 'io']]);
			const lean = kf(t, [[w1 - 0.2, 0], [w1 + 0.2, 4, 'io'], [gr + 0.1, 4], [l1, 0, 'io']]);
			const fv = FV(vx, G, t, 'varyaPj', {lean});
			const H: V2 = [905, 1248];
			const atBox = reachTo(fv, 1, H);
			const grab = t >= gr;
			const rr: V2 | undefined = t < L(8) - 0.1 ? [230, -150] : t < w1 ? undefined : !grab ? atBox : lerp2(atBox, [330, 1450], ramp(t, gr, l1));
			return (
				<g>
					<VRoom stain={1} />
					<BedL />
					<Dresser x={905} y={1340} />
					{!grab && <g transform={`translate(905 1340)`}><Toolbox s={0.4} /></g>}
					<Side id="varyaPj" x={vx} y={G} walk={stepPh(t, w0, w1, 2.6)} t={t} spk="v" expr={t < L(8) ? 'tantrum' : 'angry'} look={t > L(8) ? 1 : 0} tilt={t < L(8) ? Math.sin(t * 20) * 4 : t > w1 && !grab ? 8 : 0} lean={lean}
						reachL={t < L(8) - 0.1 ? [-230, -150] : undefined} reachR={rr} holdR={grab ? {node: TOOLS, grip: 'fist'} : undefined} />
				</g>
			);
		},
		over: (t) => <g><Anger x={780} y={560} t={t} at={L(7)} /><Bang x={300} y={520} t={t} at={L(7)} until={L(8)} text="ВСЁ!" c="#ff8a6a" /></g>,
	},
	/* 8. up the stairs in her pyjamas, step by step */
	{
		t0: L(8) + 1.3,
		cam: (lt) => {
			const p = climb(lt + L(8) + 1.3);
			return [clamp(p[0] + 60, 440, 720), p[1] - 470, 1.05];
		},
		draw: (t) => {
			const [x, y] = climb(t);
			return (
				<g>
					<Stairwell />
					<Side id="varyaPj" x={x} y={y} walk={stepPh(t, L(8) + 1.5, L(9) - 0.3, STAIR_N / (L(9) - 1.8 - L(8)))} t={t} spk="v" expr="angry" look={1} tilt={-4} reachR={[330, 1450]} holdR={{node: TOOLS, grip: 'fist', sw: 3}} />
				</g>
			);
		},
	},
	/* 9. she knocks; the little girl inside pushes the door open. «Ян! К нам пришла красивая тётя!» */
	{
		t0: L(9) - 0.6,
		cam: (lt) => [600, 1100, kf(lt, [[0, 1.12], [6, 1.2]])],
		draw: (t) => {
			const k0 = L(9) - 0.45;
			const kn = t > k0 && t < L(9) + 0.3;
			const knock = Math.max(0, Math.sin(((t - k0) * Math.PI) / 0.18));
			const open = ramp(t, L(9) + 0.3, L(9) + 1.1);
			const k = Math.cos(open * Math.PI * 0.45);
			const fv = FV(330, G, t);
			const sy = G - 20;
			const edge = 560 + 380 * k + 16;
			return (
				<g>
					<Landing open={open} water={open} t={t} toma={false}>
						<Side id="sonyaK" x={800} y={sy} t={t} spk="s" expr={t > L(10) - 0.2 ? 'happy' : 'shock'} look={t > L(10) && t < L(10) + 0.8 ? 1 : -1} tilt={t > L(10) && t < L(10) + 0.8 ? 10 : 0}
							reachR={open < 0.5 ? [(edge - (open < 0.04 ? 50 : 0) - 800) / 0.175, 3610 + (1180 - sy) / 0.175] : t > LE(10) + 0.1 ? [-150, 300] : undefined} />
					</Landing>
					<Side id="varyaPj" x={330} y={G} t={t} spk="v" expr={t > L(10) + 0.9 ? 'shock' : 'angry'} look={1} reachL={[-330, 1450]} holdL={{node: TOOLS, grip: 'fist'}}
						reachR={kn ? reachTo(fv, 1, [640 - 30 * knock, 1080]) : undefined} />
				</g>
			);
		},
		over: (t) => <Hearts x={760} y={720} t={t} at={L(10) + 1.3} n={3} />,
	},
	/* 10. behind her — a boy knee-deep in water, the guitar held up over his head */
	{
		t0: L(11) - 0.15,
		cam: (lt) => [540, kf(lt, [[0, 1300], [2.5, 1000, 'io']]), 1.25],
		draw: (t) => (
			<g>
				<Bathroom spray={0.7} t={t} />
				<Side id="yanWet" x={560} y={B} t={t} spk="y" expr="shock" look={0} tilt={Math.sin(t * 3) * 3} {...OVER} />
				<WaterFront t={t} level={1} />
			</g>
		),
		over: (t) => <Plate t={t} at={L(12)} name="ЯН" sub="новенький из её класса" x={540} y={420} c="#a8d4ff" />,
	},
	/* 11. «Красивые коты» — «А у тебя потоп!»: she lets the toolbox drop into the water */
	{
		t0: L(13) - 0.15,
		cam: (lt) => [540, 1000, kf(lt, [[0, 1.25], [3.4, 1.32]])],
		draw: (t) => {
			const rel = L(14) - 0.15;
			const p0 = palmScreen(FV(330, G, rel), 1, TB_REL);
			const yF = G - 6, y0 = p0[1] + 92;
			const tf = Math.sqrt((2 * Math.max(1, yF - y0)) / 4200);
			const ft = t - rel;
			const by = ft < tf ? y0 + 2100 * ft * ft : yF;
			const brot = -12 * clamp(ft / tf);
			const sp = (t - rel - tf) / 0.5;
			return (
				<g>
					<Bathroom spray={0.7} t={t} />
					<Side id="yanWet" x={720} y={B} t={t} spk="y" expr={t < L(14) ? 'blush' : 'shock'} look={-1} tilt={-6} {...OVER} />
					{t >= rel && <g transform={`translate(${TBX} ${by}) rotate(${brot})`}><Toolbox s={0.4} /></g>}
					<Side id="varyaPj" x={330} y={G} t={t} spk="v" expr={t > L(14) - 0.1 ? 'tantrum' : 'shock'} look={1} tilt={t > L(14) ? -6 : 0}
						reachR={t < rel - 0.4 ? [330, 1450] : t < L(14) + 0.1 ? TB_REL : [430, 620]} holdR={t < rel ? {node: TOOLS, grip: 'fist'} : undefined} reachL={t > L(14) + 0.1 ? [-430, 620] : undefined} />
					<WaterFront t={t} level={1} />
					{sp > 0 && sp < 1 && Array.from({length: 8}).map((_, i) => <path key={i} d="M 0 -14 Q 9 0 0 7 Q -9 0 0 -14 Z" transform={`translate(${TBX + Math.cos(i * 0.8 + 0.4) * 160 * sp * (i % 2 ? 1 : -1)} ${yF - 60 - 220 * Math.sin(sp * Math.PI) * (0.6 + (i % 3) * 0.2)}) scale(1.6)`} fill="#9ad4f4" stroke={OL} strokeWidth={2} />)}
				</g>
			);
		},
		over: (t) => <g><Hearts x={720} y={520} t={t} at={L(13) + 0.3} until={L(14)} n={3} /><Anger x={330} y={480} t={t} at={L(14)} /></g>,
	},
	/* 12. the fountain. «Отойдите. Оба.» — she waves them aside, they step away from the sink */
	{
		t0: L(15) - 0.15,
		cam: (lt) => [560, 1110, kf(lt, [[0, 1.28], [LE(15) - L(15) + 0.1, 1.28], [LE(15) - L(15) + 1.1, 1.16, 'io']])],
		draw: (t) => {
			const s0 = L(16) + 0.4, s1 = L(16) + 1.1;
			const step = ramp(t, s0, s1);
			return (
				<g>
					<Bathroom spray={1} t={t} />
					<TBox />
					<Side id="sonyaK" x={860 + step * 50} y={G} walk={stepPh(t, s0, s1, 3)} t={t} spk="s" expr="happy" look={-1} />
					<Side id="yanWet" x={640 + step * 150} y={B} walk={stepPh(t, s0, s1, 3)} t={t} spk="y" expr="shock" look={-1} reachR={[300, 1450]} />
					<Side id="varyaPj" x={kf(t, [[s1, 250], [s1 + 0.6, 300, 'io']])} walk={stepPh(t, s1, s1 + 0.6, 2)} y={G} t={t} spk="v" expr="angry" look={1} tilt={4}
						reachR={t > L(16) - 0.1 && t < LE(16) + 0.4 ? [580, 640] : undefined} />
					<WaterFront t={t} level={1} />
				</g>
			);
		},
	},
	/* 13. she works the wrench on the nut; he shines the torch — in her eyes. «Не мне! На трубу!» */
	{
		t0: L(17) - 0.15,
		cam: (lt) => [540, 1060, kf(lt, [[0, 1.22], [5, 1.3]])],
		draw: (t) => {
			const fv = FV(300, G, t, 'varyaPj', {lean: 5});
			const turn = Math.sin(t * 6) * 10;
			const onPipe = t > L(18) + 0.9;
			const glare = t > L(17) + 1.0 && t < L(18) - 0.1;
			return (
				<g>
					<Bathroom spray={0.9} t={t} />
					<TBox />
					<Side id="yanWet" x={770} y={B} t={t} spk="y" expr={onPipe ? 'blush' : 'calm'} look={onPipe ? -0.6 : -1} tilt={onPipe ? 6 : -3}
						reachL={[-330, 1120]} holdL={{node: <Flashlight s={0.6} />, grip: 'fist', rot: onPipe ? 142 : 212 + Math.sin(t * 3) * 3}} />
					<Side id="varyaPj" x={300} y={G} t={t} spk="v" expr={t > L(18) - 0.1 && t < LE(18) + 0.3 ? 'tantrum' : 'angry'} look={1} tilt={glare ? -8 : 10} lean={5}
						reachR={reachTo(fv, 1, [433, 1200])} holdR={{node: <g transform="rotate(90)"><Wrench s={0.5} /></g>, grip: 'fist', rot: turn}}
						reachL={glare ? [-60, 30] : t > L(18) && t < L(18) + 0.9 ? [200, 1050] : undefined} />
					<WaterFront t={t} level={1} />
				</g>
			);
		},
	},
	/* 14. the fountain hits Ян in the face */
	{
		t0: L(19) - 0.15,
		cam: (lt) => [600, 1000, kf(lt, [[0, 1.3], [2.4, 1.38]])],
		draw: (t) => {
			const hit = ramp(t, L(19) + 0.2, L(19) + 0.4);
			const fp = at('boy', 770, B, 0.25, -60, 120);
			const fv = FV(300, G, t, 'varyaPj', {lean: 5});
			return (
				<g>
					<Bathroom spray={0.4} t={t} />
					<TBox />
					<Side id="varyaPj" x={300} y={G} t={t} spk="v" expr={hit > 0.5 ? 'shock' : 'angry'} look={1} tilt={6} lean={5}
						reachR={reachTo(fv, 1, [433, 1200])} holdR={{node: <g transform="rotate(90)"><Wrench s={0.5} /></g>, grip: 'fist'}} />
					<Side id="yanWet" x={770} y={B} t={t} spk="y" expr={hit > 0.5 ? 'shock' : 'blush'} look={-1} tilt={hit * 14} lean={hit * 6}
						reachL={[-330, 1120]} holdL={{node: <Flashlight s={0.6} beam={1 - hit} />, grip: 'fist', rot: 142 + hit * 60}} />
					{hit > 0 && <g opacity={hit}>
						<path d={`M 521 1200 Q 600 640 ${fp[0] - 30} ${fp[1]}`} stroke="#8ccaf2" strokeWidth={30} fill="none" strokeLinecap="round" />
						<path d={`M 521 1200 Q 600 640 ${fp[0] - 30} ${fp[1]}`} stroke="#e8f6ff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
						{Array.from({length: 12}).map((_, i) => <path key={i} d="M 0 -12 Q 8 0 0 6 Q -8 0 0 -12 Z" transform={`translate(${fp[0] + Math.sin(i * 1.9 + t * 9) * 110} ${fp[1] - 40 + ((t * 420 + i * 40) % 300)}) scale(1.4)`} fill="#9ad4f4" stroke={OL} strokeWidth={2} />)}
					</g>}
					<WaterFront t={t} level={1} />
				</g>
			);
		},
		over: (t) => <Bang x={760} y={380} t={t} at={L(19) + 0.3} until={L(20)} text="ПШШ!" c="#9ad4f4" />,
	},
	/* 15. silence: she fixed it. Соня: «Ян, женись на ней!» — he chokes */
	{
		t0: L(20) - 0.15,
		cam: (lt) => [560, 1060, kf(lt, [[0, 1.08], [9, 1.16]])],
		draw: (t) => {
			const spray = 1 - ramp(t, L(20) - 0.1, L(20) + 0.5);
			return (
				<g>
					<Bathroom spray={spray} t={t} />
					<TBox />
					<Side id="sonyaK" x={900} y={G} t={t} spk="s" expr="happy" look={-1} tilt={Math.sin(t * 4) * 6}
						reachL={t > L(21) && t < LE(21) ? [-300, 300] : [40, 1000]} reachR={t > L(21) && t < LE(21) ? [100, 600] : [-40, 1000]} />
					<Side id="yanWet" x={660} y={B} t={t} spk="y" expr={t > L(22) ? 'blush' : 'calm'} look={-1} tilt={t > L(22) ? 8 : 0} reachL={t > L(22) && t < L(22) + 1.2 ? [-180, 300] : undefined} />
					<Side id="varyaPj" x={300} y={G} t={t} spk="v" expr={t > L(21) + 0.6 ? 'blush' : 'smug'} look={1} tilt={t > L(21) + 0.6 ? -10 : 4}
						reachR={[330, 1400]} holdR={{node: WRENCH, grip: 'fist', sw: 4}} />
					<WaterFront t={t} level={1 - ramp(t, L(20), LE(22)) * 0.6} />
				</g>
			);
		},
		over: (t) => <g><Hearts x={540} y={560} t={t} at={L(21) + 0.3} until={L(22) + 1} n={5} /><Drop x={760} y={600} t={t} at={L(22) + 0.2} /></g>,
	},
	/* 16. at the door: «Ещё раз зальёте — позову брата. Он большой.» «И не играй ночью.» */
	{
		t0: L(23) - 0.15,
		cam: (lt) => [600, 1060, kf(lt, [[0, 1.15], [5.5, 1.22]])],
		draw: (t) => {
			const hide = t > L(24) + 0.3;
			const leave = ramp(t, LE(24) - 0.2, LE(24) + 0.6);
			const point = t > L(23) && t < L(23) + 1.6;
			return (
				<g>
					<Landing open={1} water={0.5} t={t} toma={false}>
						<Side id="yanWet" x={750} y={B - 20} t={t} spk="y" expr={hide ? 'blush' : 'calm'} look={-1} tilt={hide ? 8 : 0}
							reachR={hide ? [260, 1600] : [330, 1400]} holdR={{node: GTR_HANG, grip: 'fist'}} reachL={hide ? [-160, 120] : undefined} />
					</Landing>
					<Side id="varyaPj" x={380 - leave * 140} y={G} walk={stepPh(t, LE(24) - 0.2, LE(24) + 0.6, 2.5)} t={t} spk="v" expr={t > L(23) + 2 ? 'blush' : 'angry'} look={1} tilt={-6}
						reachL={[-330, 1450]} holdL={{node: TOOLS, grip: 'fist'}} reachR={point ? [470, 640] : [330, 1400]} holdR={{node: WRENCH, grip: 'fist'}} />
				</g>
			);
		},
	},
	/* 17. the landing below: the peephole lights up, the door opens — Баба Тома */
	{
		t0: L(25) - 0.15,
		cam: (lt) => (lt < 1.6 ? [1240, 840, 2.4] : [760, 1060, 1.15]),
		draw: (t) => {
			const o0 = L(26) - 0.7, o1 = L(26) - 0.2;
			const back0 = L(28) + 0.35, back1 = L(28) + 0.85;
			const open46 = t < back1 ? ramp(t, o0, o1) : 1 - ramp(t, back1, back1 + 0.4);
			const tx = t < back0 ? kf(t, [[o1, 1240], [o1 + 0.7, 1000, 'io']]) : kf(t, [[back0, 1000], [back1, 1240, 'io']]);
			const ft = FV(tx, G, t, 'toma');
			const k2 = Math.cos(open46 * Math.PI * 0.45);
			const edge: V2 = [1440 - 380 * k2 - 18, 1150];
			const pull = t > back1 - 0.1;
			const yell = t > L(27) - 0.1 && t < L(28);
			return (
				<g>
					<Landing open={0} open46={open46} peep={ramp(t, L(25) + 0.4, L(25) + 0.8) * (1 - ramp(t, o0 - 0.3, o0))} t={t}>
						<Side id="toma" x={tx} y={G} walk={t < back0 ? stepPh(t, o1, o1 + 0.7, 2.8) : stepPh(t, back0, back1, 2.8)} t={t} spk="b" expr={t > L(28) - 0.1 ? 'smug' : 'calm'} look={-1} tilt={t > L(28) ? -8 : 0}
							reachL={t > L(26) && t < LE(26) ? [-220, 420 + Math.sin(t * 10) * 60] : undefined} reachR={pull ? reachTo(ft, 1, edge) : undefined} />
					</Landing>
					<Side id="varyaPj" x={kf(t, [[L(25), 300], [L(25) + 1.6, 520, 'out']])} y={G} walk={stepPh(t, L(25), L(25) + 1.6)} t={t} spk="v"
						expr={yell ? 'tantrum' : t > L(26) ? 'shock' : 'calm'} look={t > L(26) - 0.6 ? 1 : 0}
						reachL={[-330, 1450]} holdL={{node: TOOLS, grip: 'fist'}} reachR={yell ? [380, 260] : [330, 1400]} holdR={{node: WRENCH, grip: 'fist'}} />
				</g>
			);
		},
		over: (t) => <g><Bang x={860} y={560} t={t} at={L(28) + 0.3} until={L(29)} text="НУ-НУ" c="#d8c8f0" /></g>,
	},
	/* 18. morning, the class: both sit behind their desks and yawn; he raises his hand, takes the guitar from his desk, steps out, plays */
	{
		t0: L(29) - 0.15,
		cam: (lt) => [540, 1100, kf(lt, [[0, 1.0], [6, 1.06]])],
		draw: (t) => {
			const a = L(30);
			const sit = 1 - ramp(t, a + 0.9, a + 1.2);
			const yx = kf(t, [[a + 1.9, 800], [a + 2.6, 560, 'io']]);
			const fy = FY(yx, G, t, 'yan', {sit});
			const GD: V2 = [690, DESK_Y - 52];
			const lift = ramp(t, a + 1.5, a + 1.9);
			const go = gtrO(yx, G);
			const gO = lerp2(GD, go, lift);
			const gR = -60 + 40 * lift;
			const held = t >= a + 1.5;
			const play = t > a + 2.6;
			const rl: V2 | undefined = t < a + 1.15 ? undefined : t < a + 1.9 ? reachTo(fy, -1, gO) : GTR_L();
			const rr: V2 | undefined = t > a + 0.1 && t < a + 0.9 ? [200, -520] : t > a + 1.9 ? GTR_R(t, 0, play ? 1 : 0) : undefined;
			return (
				<g>
					<SClass t={t} />
					<Chair x={280} />
					<Chair x={800} />
					<Side id="varya" x={280} y={G} t={t} spk="v" sit={1} sitSide={1} expr={t > a + 2.6 ? 'shock' : 'sad'} look={t > a + 0.2 ? 1 : 0} tilt={play ? 6 : -4} reachL={t < a ? [-100, 230] : undefined} />
					<ClassDesk x={280} y={DESK_Y} w={340} items={<g><rect x={-100} y={-14} width={120} height={16} fill="#f0c050" stroke={OL} strokeWidth={3} /><circle cx={80} cy={-12} r={12} fill="#9edcc8" stroke={OL} strokeWidth={3} /></g>} />
					<Side id="yan" x={yx} y={G} t={t} spk="y" sit={sit} sitSide={1} walk={stepPh(t, a + 1.9, a + 2.6, 2.9)} expr={play ? 'calm' : 'sad'} look={t > a + 1.1 && t < a + 1.9 ? -0.7 : -0.3} tilt={play ? -8 : 4}
						reachL={rl} holdL={held ? {grip: 'fist'} : undefined} reachR={rr} />
					<ClassDesk x={800} y={DESK_Y} w={340} items={<rect x={60} y={-14} width={100} height={16} fill="#a8acb8" stroke={OL} strokeWidth={3} />} />
					{gtrAt(t < a + 1.5 ? GD : gO, t < a + 1.5 ? -60 : gR, t, play ? 1 : 0)}
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(29)} text="УТРО" until={L(30)} y={110} /><Notes t={t} a={L(30) + 2.6} b={LE(32)} x={720} y={420} c="#5a86c8" /></g>,
	},
	/* 19. she knows this melody */
	{
		t0: L(31) - 0.1,
		cam: (lt) => [300, G - 902 + SEAT_DROP + 120, kf(lt, [[0, 2.0], [1.4, 2.15]])],
		draw: (t) => (
			<g>
				<SClass t={t} />
				<Chair x={280} />
				<Side id="varya" x={280} y={G} t={t} spk="v" sit={1} sitSide={1} expr="shock" look={1} />
				<ClassDesk x={280} y={DESK_Y} w={340} />
			</g>
		),
		over: (t) => <Notes t={t} a={L(31) - 0.1} b={LE(31)} x={620} y={300} c="#5a86c8" n={4} />,
	},
	/* 20. «Дальше пока нет. Не знаю, чем закончится.» — a look at her */
	{
		t0: L(32) - 0.15,
		cam: (lt) => [430, 1020, kf(lt, [[0, 1.28], [3.4, 1.36]])],
		draw: (t) => {
			const glance = t > L(32) + 1.6;
			return (
				<g>
					<SClass t={t} />
					<Chair x={280} />
					<Chair x={800} />
					<Side id="varya" x={280} y={G} t={t} spk="v" sit={1} sitSide={1} expr={glance ? 'blush' : 'shock'} look={1} tilt={glance ? -10 : 0} />
					<ClassDesk x={280} y={DESK_Y} w={340} />
					<ClassDesk x={800} y={DESK_Y} w={340} />
					<Side id="yan" x={560} y={G} t={t} spk="y" expr={glance ? 'blush' : 'calm'} look={glance ? -1 : 0} tilt={glance ? -6 : 4} reachL={GTR_L()} holdL={{grip: 'fist'}} reachR={GTR_R(t, 0, 0)} />
					{gtrAt(gtrO(560, G), -20)}
				</g>
			);
		},
	},
	/* 21. Злата, the school star: «Ты пишешь песни? Напиши про меня.» Варя by the lockers squeezes her pen, the cap flies */
	{
		t0: L(33) - 0.15,
		cam: (lt) => [560, 1040, kf(lt, [[0, 1.1], [6, 1.16]])],
		draw: (t) => {
			const zx = kf(t, [[L(33), 1250], [L(33) + 1.6, 860, 'out']]);
			const pop = ramp(t, L(35) + 1.0, L(35) + 1.6);
			return (
				<g>
					<Corridor />
					<Side id="varya" x={280} y={G} t={t} spk="v" expr={pop > 0 ? 'angry' : t > L(34) ? 'smug' : 'calm'} look={1} tilt={-6}
						reachR={[230, 1150]} holdR={{node: <g transform="scale(1.3)"><Pen pop={pop} /></g>, grip: 'fist', rot: 60}} />
					<Side id="yan" x={580} y={B} t={t} spk="y" expr={t > L(34) ? 'shock' : 'calm'} look={1} reachR={[300, 1450]} />
					<Side id="zlata" x={zx} y={G} walk={stepPh(t, L(33), L(33) + 1.6)} t={t} spk="z" expr={t > L(34) - 0.3 ? 'happy' : 'smug'} look={-1} lean={t > L(34) ? -4 : 0} tilt={t > L(34) ? -8 : 0}
						reachL={t > L(34) + 1 ? [-380, 700] : undefined} />
				</g>
			);
		},
		over: (t) => <g><Hearts x={860} y={420} t={t} at={L(34)} until={L(35)} n={4} /><Anger x={250} y={520} t={t} at={L(35) + 1.0} /><Bang x={260} y={1180} t={t} at={L(35) + 1.05} until={L(35) + 1.8} text="ЩЁЛК" c="#a8d4ff" /></g>,
	},
	/* 22. «Мне всё равно! Пусть пишет про кого хочет!» — tantrum close */
	{
		t0: L(36) - 0.15,
		cam: (lt) => [300, 820, kf(lt, [[0, 1.9], [3, 2.05]])],
		draw: (t) => (
			<g>
				<Corridor />
				<Side id="varya" x={300} y={G} t={t} spk="v" expr="tantrum" look={0} tilt={Math.sin(t * 9) * 6} {...CROSS} />
			</g>
		),
		over: (t) => <Anger x={460} y={520} t={t} at={L(36)} />,
	},
	/* 23. evening: the brother in the hall. «Кто такой Ян?» «Никто!» «Пойду проверю его трубу.» «Не надо!» — she steps up and grabs his arm */
	{
		t0: L(37) - 0.15,
		cam: (lt) => [600, 1000, kf(lt, [[0, 1.08], [8, 1.16]])],
		draw: (t) => {
			const go = t > L(40) + 0.3;
			const tx = kf(t, [[L(40) + 0.3, 520], [L(40) + 1.4, 680, 'io']]);
			const g0 = L(41) - 0.25, g1 = L(41) + 0.35;
			const vx = kf(t, [[g0, 250], [g1, 400, 'io']]);
			const grab = t > g1 - 0.1;
			const crack = t > L(42) - 0.2;
			const tL: V2 = crack || (t > L(38) && t < L(40)) ? [80, 1250] : [-330, 1450];
			const ft = FY(tx, B, t, 'timur');
			return (
				<g>
					<Hall open={0} />
					<Side id="timur" x={tx} y={B} walk={stepPh(t, L(40) + 0.3, L(40) + 1.4)} t={t} spk="t" expr={t > L(38) ? 'smug' : 'calm'} look={go && !grab ? 1 : -1} tilt={-4}
						reachL={tL[0] === -330 ? undefined : tL} reachR={crack || (t > L(38) && t < L(40)) ? [-80, 1230 + Math.sin(t * 12) * 20] : undefined} />
					<Side id="varya" x={vx} y={G} walk={stepPh(t, g0, g1, 3)} t={t} spk="v" expr={t > g0 && t < LE(41) + 0.3 ? 'tantrum' : t > LE(41) + 0.3 ? 'angry' : t > L(39) - 0.2 ? 'blush' : 'calm'} look={1} tilt={t > L(39) ? -8 : 0}
						lean={grab ? 6 : 0} reachR={grab ? reachTo(FV(vx, G, t, 'varya', {lean: 6}), 1, palmScreen(ft, -1, crack ? [-200, 1250] : [-330, 1350])) : undefined} />
				</g>
			);
		},
		over: (t) => <g><Cap t={t} at={L(37)} text="ВЕЧЕР" until={L(38)} /><Bang x={800} y={520} t={t} at={L(42) + 0.1} until={L(42) + 1.5} text="ХРУСЬ" c="#b8e0a8" /></g>,
	},
	/* 24. she hides her face in the pillow up to the eyes */
	{
		t0: L(42) + 1.6,
		cam: (lt) => [540, 1000, kf(lt, [[0, 1.3], [2, 1.38]])],
		draw: (t) => (
			<g>
				<VRoom night={false} stain={1} />
				<Bed y={SEATG + 40} />
				<Side id="varya" x={540} y={G} t={t} spk="v" sit={1} sitSide={1} expr="blush" tilt={Math.sin(t * 7) * 5}
					reachL={[-300, 420]} reachR={[300, 420]} elbowL={[-430, 1150]} elbowR={[430, 1150]}
					holdL={{grip: 'palm', w: 8}}
					holdR={{node: span((Lp) => <g><rect x={-Lp / 2 - 40} y={-90} width={Lp + 80} height={240} rx={60} fill="#fffaf2" stroke={OL} strokeWidth={7} /><path d={`M ${-Lp / 2 - 20} -70 Q 0 -60 ${Lp / 2 + 20} -70`} stroke="#e6ddd0" strokeWidth={5} fill="none" strokeDasharray="12 8" /><path d={HEART} transform="translate(0 40) scale(2.2)" fill="#f0c050" /></g>), grip: 'palm', w: 8}} />
				<Blanket y={SEATG + 40} bot={G + 10} />
			</g>
		),
	},
	/* 25. night. She does not sleep. Waits. */
	{
		t0: L(43) - 0.15,
		cam: (lt) => [520, 1250, kf(lt, [[0, 1.28], [2.2, 1.33]])],
		draw: (t) => (
			<g>
				<VRoom stain={1} lamp={0.6} />
				<BedL />
				<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id="varyaPj" x={0} y={0} t={t} spk="v" expr="calm" look={1} mouth={0} shadow={false} /></g>
				<BlanketL />
			</g>
		),
		over: (t) => <Cap t={t} at={L(43)} text="2:14" />,
	},
	/* 26. the song starts, very quietly */
	{
		t0: L(44) - 0.15,
		cam: (lt) => [540, 960, kf(lt, [[0, 1.0], [3, 1.08]])],
		draw: () => <Ceiling lamp={1} />,
		over: (t) => <Notes t={t} a={L(44)} b={LE(44) + 0.5} y={760} c="#fff4c8" n={5} />,
	},
	/* 27. she takes the mop from beside the bed — and does not knock; puts it back */
	{
		t0: L(45) - 0.15,
		cam: (lt) => [560, 1000, kf(lt, [[0, 1.05], [3, 1.12]])],
		draw: (t) => {
			const fv = FV(560, G, t, 'varyaPj', {sit: 1});
			const P: V2 = [790, 1250];
			const atMop = reachTo(fv, 1, P);
			const r0 = L(45) - 0.05, g1 = L(45) + 0.4, l1 = L(45) + 1.1, d0 = LE(45) - 0.4, d1 = LE(45) + 0.2, rel = d1 + 0.35;
			const UP: V2 = [560, 260];
			const held = t >= g1 && t < rel;
			let rr: V2 | undefined;
			let rot = -10;
			if (t < r0) rr = undefined;
			else if (t < g1) rr = atMop;
			else if (t < l1) {
				const k = ramp(t, g1, l1);
				rr = lerp2(atMop, UP, k);
				rot = -10 + 10 * k;
			} else if (t < d0) {
				rr = UP;
				rot = 0;
			} else if (t < rel) {
				const k = ramp(t, d0, d1);
				rr = lerp2(UP, atMop, k);
				rot = -10 * k;
			}
			const hold = t > l1 && t < d0;
			return (
				<g>
					<VRoom stain={1} lamp={0.6} />
					<Bed y={SEATG + 40} />
					{!held && <MopAt p={P} rot={-10} />}
					<Side id="varyaPj" x={560} y={G} t={t} spk="v" sit={1} sitSide={1} expr={hold && t > l1 + 0.4 ? 'blush' : 'calm'} look={t < l1 ? 0.8 : -0.3} tilt={hold ? -10 : 0}
						reachR={rr} holdR={held ? {node: MOPN, grip: 'fist', rot} : undefined} />
					<Blanket y={SEATG + 40} bot={G + 10} />
				</g>
			);
		},
		over: (t) => <Notes t={t} a={L(45) - 0.2} b={LE(45)} y={250} n={4} />,
	},
	/* 28. upstairs: Ян writes the first line in his notebook, the guitar leans on the bed */
	{
		t0: L(46) - 0.15,
		cam: (lt) => [560, 1080, kf(lt, [[0, 1.12], [2, 1.17]])],
		draw: (t) => yanWrites(t, false),
	},
	/* 29. the notebook: «Девочка снизу стучит в потолок…» */
	{
		t0: L(47) - 0.15,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => {
			const l1 = 'девочка снизу', l2 = 'стучит в потолок…';
			const n = Math.round(kf(t, [[L(47), 0], [LE(47), l1.length + l2.length]]));
			return (
				<g>
					<rect width={1080} height={1920} fill="#2e3458" />
					<g transform="translate(540 900) scale(1.75) rotate(-3)"><SongBook lines={[l1.slice(0, n), l2.slice(0, Math.max(0, n - l1.length))]} /></g>
				</g>
			);
		},
		over: (t) => <Notes t={t} a={L(47)} b={LE(47)} y={400} n={4} />,
	},
	/* 30. no knock. He smiles */
	{
		t0: L(48) - 0.15,
		cam: (lt) => [560, 900, kf(lt, [[0, 1.55], [2.4, 1.65]])],
		draw: (t) => yanWrites(t, t > L(48) + 0.9),
	},
	/* 31. «Красиво.» — кап. On her pyjamas. Again. */
	{
		t0: L(49) - 0.15,
		cam: (lt) => [462, 1280, kf(lt, [[0, 1.45], [3.6, 1.5]])],
		draw: (t) => (
			<g>
				<VRoom stain={1} stain2={ramp(t, L(51) - 0.3, L(51) + 0.4)} lamp={0.6} />
				<BedL />
				<g transform={`translate(${LX} ${LY}) rotate(-90)`}><Side id="varyaPj" x={0} y={0} t={t} spk="v" expr={t > L(50) + 0.3 ? 'shock' : 'happy'} mouth={t > L(50) + 0.3 ? 0.35 : undefined} tilt={t > L(50) + 0.3 ? -8 : 0} shadow={false}
					reachL={t > L(50) + 0.45 ? [-90, 1060] : undefined} elbowL={t > L(50) + 0.45 ? [-340, 1200] : undefined}
					reachR={t > L(50) + 0.45 ? [110, 1010] : undefined} elbowR={t > L(50) + 0.45 ? [340, 1200] : undefined} /></g>
				<BlanketL />
				<DropFall x={CHEST[0]} y0={700} y1={CHEST[1]} t={t} a={L(50) - 0.15} />
			</g>
		),
		over: (t) => <g><Hearts x={420} y={680} t={t} at={L(49)} until={L(50)} n={3} /><Bang x={780} y={640} t={t} at={L(50) + 0.3} until={L(51) + 0.5} text="КАП" c="#9ad4f4" /></g>,
	},
	/* 32. «Ян!» — the next drop lands on her shoulder */
	{
		t0: L(52) - 0.2,
		cam: (lt) => [540, 900, kf(lt, [[0, 1.5], [0.6, 1.35, 'out']])],
		draw: (t) => (
			<g>
				<VRoom stain={1} stain2={1} lamp={0.6} />
				<Bed y={SEATG + 40} />
				<Side id="varyaPj" x={560} y={G} t={t} spk="v" sit={1} sitSide={1} expr="tantrum" look={0} tilt={-14} reachL={[-230, -150]} reachR={[230, -150]} />
				<Blanket y={SEATG + 40} bot={G + 10} />
				<DropFall x={640} y0={250} y1={G - 754 + SEAT_DROP + 40} t={t} a={L(52) + 0.3} dur={0.6} s={1.4} />
			</g>
		),
		over: (t) => <g><Anger x={780} y={520} t={t} at={L(52)} /><Bang x={540} y={380} t={t} at={L(52)} text="ЯН!!!" c="#ff8a6a" /></g>,
	},
	/* 33. end card */
	{
		t0: L(53) - 0.1,
		screen: true,
		cam: [540, 960, 1],
		draw: (t) => (
			<g>
				<rect width={1080} height={1920} fill="#2e3458" />
				<g transform="translate(540 700)"><Stain x={0} y={0} k={1} s={1.6} /></g>
				{Array.from({length: 10}).map((_, i) => <path key={i} d="M 0 -26 Q 16 0 0 12 Q -16 0 0 -26 Z" transform={`translate(${(i * 197) % 1080} ${(t * 300 + i * 190) % 1920})`} fill="#9ad4f4" opacity={0.5} />)}
				<Tx x={540} y={1000} s={130} c="#ffc08a">ЧАСТЬ 2?</Tx>
				<g transform={`translate(560 1180) rotate(${50 + Math.sin(t * 2) * 4}) scale(0.5)`}><Guitar /></g>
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
const SPK_C: Record<string, string> = {v: '#ffc08a', y: '#a8d4ff', s: '#f6c6d8', b: '#d8c8f0', z: '#ffb8d2', t: '#b8e0a8', n: '#fffbee'};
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
const HOT: Record<string, string> = {сердца: '#ff8aa8', рот: '#ffd27a', новенький: '#a8d4ff', потоп: '#7fc4f4', фонтан: '#7fc4f4', глаза: '#ffd27a', лицо: '#7fc4f4', женись: '#ff8aa8', брата: '#ffd27a', глазок: '#d8c8f0', сантехник: '#ffd27a', мелодию: '#a8d4ff', злата: '#ffb8d2', ручку: '#ff6a7a', брат: '#b8e0a8', трубу: '#ff6a7a', песня: '#a8d4ff', стучит: '#ffc08a', течёт: '#7fc4f4'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.1) idx = i;
	if (idx < 0 || t >= L(53) - 0.1) return null;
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

export const Sosed1: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.04 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t);
	return (
		<AbsoluteFill style={{background: '#2a1c28'}}>
			<CondFont />
			<Audio src={staticFile('love/sosed1.wav')} />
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

