import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {CAST, CastId} from './Cast';
import data from './cherta_words.json';
import {Corridor, GY, HEART, OL, Phone, PhoneFrame, R, Tx} from './ZontSets';
import {Anger, Bang, Cam, Cap, Drop, FP, FigPos, Hearts, Plate, Shot, Side, Vig, Wd, clamp, drawSmooth, ramp, reachTo, setDbg, setFilm, span, stepPh} from './FigKit';
import {BackDesk, ClassroomP} from './PartaSets';
import {BedBack, BedQuilt, Bedroom47, Kitchen47, QuiltGrab, Table47} from './Raz47Sets';
import {AdMark, VpnApp} from './Raz47Vpn';
import {ArmTip, Bento, Box2, Chalk, ChalkV, DS, DSH, Dust, Elbow, FridgeNote, Hall, Halves, KRAY, LastPage, Lectures, NoOnion, PenBig, Plant, Pot, Ring, Say, TallyBook, V2, WaterCan, YS} from './ChertaSets';

/* «Черта». n — Даня за кадром, d — Даня в кадре (оба Ivan), y — Юля (Lumi) */
export const CHERTA_SECONDS = data.total;
const TOTAL = data.total;
const LINES = (data as unknown as {lines: [string, string, number, number][]}).lines;
const WORDS = data.words as unknown as Wd[];
const SPKS = {yulya: 'y', danya: 'd', danyaH: 'd'};
const L = (n: number) => LINES[n][2], E = (n: number) => LINES[n][3];
const W = (n: number, k: number) => { const q = WORDS.filter((w) => w[4] === n); return (q[k] ?? q[q.length - 1])[1]; };
const WE = (n: number, k: number) => { const q = WORDS.filter((w) => w[4] === n); return (q[k] ?? q[q.length - 1])[2]; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const m2 = (a: V2, b: V2, k: number): V2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
type P = Partial<FP>;
const YU = 'yulya' as CastId, DN = 'danya' as CastId, DH = 'danyaH' as CastId, KA = 'katyaCh' as CastId;
const pos = (id: CastId, t: number, x: number, y: number, o: Partial<FigPos> = {}): FigPos => ({who: CAST[id].who, x, y, s: 0.25 * (CAST[id].k ?? 1), t, o: CAST[id].o, seed: id.length * 0.7, ...o});
const S = (id: CastId, t: number, x: number, y: number, p: P = {}) => <Side key={id} id={id} x={x} y={y} t={t} {...p} />;
/** close-up on a face: the eyes land at screen y ~ 830 */
const face = (x: number, ey: number, z: number): Cam => [x, ey + 130 / z, z];
const push = (c: Cam, k = 0.08, d = 2) => (lt: number): Cam => [c[0], c[1], c[2] * (1 + k * Math.min(1, lt / d))];

/* ---------- the desk ---------- */
const DKX = 600, DKY = 1285, DKW = 800;
const YX = 400, DX = 805, YY = 1880, DY = 1905;
const EYE_Y = YY - 3610 * 0.25, EYE_D = DY - 3610 * 0.27;
/** both hands on the desk */
const rest2 = (id: CastId, t: number, x: number, y: number, dx = -18, o: Partial<FigPos> = {}): P => { const F = pos(id, t, x, y, o); return {reachL: reachTo(F, -1, [x - dx, DKY - 12]), reachR: reachTo(F, 1, [x + dx, DKY - 12])}; };
const yu = (t: number, p: P = {}, x = YX, y = YY) => S(YU, t, x, y, {expr: 'calm', look: 0, shadow: false, ...rest2(YU, t, x, y, -18, {lean: p.lean}), ...p});
const dn = (t: number, p: P = {}, x = DX, y = DY) => S(DN, t, x, y, {expr: 'calm', look: 0, shadow: false, ...rest2(DN, t, x, y, -18, {lean: p.lean}), ...p});
const LEC = <g><Tx x={325} y={86} s={54} c="#f4f4ec">Лекция 7</Tx><path d="M 60 150 L 330 150 M 60 200 L 290 200 M 60 250 L 330 250" stroke="#f4f4ec" strokeWidth={5} opacity={0.6} strokeLinecap="round" /><path d="M 420 380 L 420 160 M 420 380 L 610 380 M 440 350 Q 520 330 590 180" stroke="#f8e8a8" strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M 90 350 L 250 350 M 90 310 L 210 310" stroke="#f8b8c4" strokeWidth={5} opacity={0.6} strokeLinecap="round" /></g>;
const NBK = (x: number, k = 1) => <g transform={`translate(${x} 4) scale(${k})`}><path d="M -70 0 L -54 -22 L 58 -22 L 76 0 Z" fill="#fffaf2" stroke={OL} strokeWidth={5} strokeLinejoin="round" /><path d="M 2 -22 L 3 0 M -44 -13 L -10 -13 M 16 -13 L 50 -13" stroke="#9aaccc" strokeWidth={3} /><rect x={-74} y={-2} width={154} height={9} rx={3} fill="#7a5a8a" stroke={OL} strokeWidth={4} /></g>;
/** the chalk line seen from the front: over the edge and down the panel */
const FrontLine: React.FC<{x: number; k?: number; op?: number}> = ({x, k = 1, op = 1}) => <g opacity={op}><ChalkV x={x} y0={2} y1={2 + 330 * k} w={15} /></g>;
type Sc = {line?: number; lk?: number; items?: React.ReactNode; front?: React.ReactNode; back?: React.ReactNode; ghosts?: number[]};
const cls = (t: number, y: React.ReactNode, d: React.ReactNode, o: Sc = {}) => (
	<g><ClassroomP t={t} board={LEC} />{o.back}{y}{d}<BackDesk x={DKX} y={DKY} w={DKW} items={<g>{o.items}{o.ghosts?.map((g, i) => <FrontLine key={i} x={g} op={0.25} />)}<FrontLine x={o.line ?? 0} k={o.lk ?? 1} /></g>} />{o.front}</g>
);
const TWO: Cam = [600, 1140, 1.3];
const glow = (t: number, c = '#ffb0c0', k = 1) => <g><defs><radialGradient id="chg"><stop offset="0" stopColor={c} stopOpacity={0.8} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs><ellipse cx={540} cy={900} rx={900} ry={900} fill="url(#chg)" opacity={k} />{Array.from({length: 16}).map((_, i) => { const q = (i * 0.37 + t * 0.1) % 1; return <path key={i} d={HEART} transform={`translate(${(i * 197) % 1080 + 20 * Math.sin(t + i)} ${1500 - q * 1300}) scale(${0.8 + (i % 3) * 0.5})`} fill="#ff8aa4" opacity={0.7 * Math.sin(Math.PI * q) * k} />; })}</g>;
const pinkV = (k = 0.5) => <Vig c="#5a1028" k={k} />;
/** one big shake-free hit: rays behind the thing */
const Rays: React.FC<{x: number; y: number; t: number; at: number; c?: string}> = ({x, y, t, at, c = '#fff2a8'}) => { const q = t - at; if (q < 0 || q > 0.45) return null; return <g>{Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2, r0 = 120 + q * 900, r1 = r0 + 130 * (1 - q / 0.45); return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={c} strokeWidth={16} strokeLinecap="round" />; })}</g>; };
const Count: React.FC<{t: number; at: number; n: number; until?: number}> = ({t, at, n, until = 1e9}) => { if (t < at || t > until) return null; const q = t - at, k = q < 0.12 ? 0.4 + q * 6.4 : 1.17 - 0.17 * clamp((q - 0.12) / 0.1); return <g transform={`translate(540 420) scale(${k}) rotate(-5)`}><circle r={150} fill="#e0405a" stroke={OL} strokeWidth={10} /><circle r={126} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="20 14" /><Tx x={0} y={52} s={n > 99 ? 130 : 158} c="#fff">{n}</Tx></g>; };

const Boom: React.FC<{x: number; y: number; t: number; at: number; text: string}> = ({x, y, t, at, text}) => { const q = t - at; if (q < 0) return null; const k = q < 0.1 ? 0.4 + q * 7.5 : 1.15 - 0.15 * clamp((q - 0.1) / 0.1), w = text.length * 30 + 70; return <g transform={`translate(${Math.min(1050 - w * 1.2, Math.max(w * 1.2 + 30, x))} ${y}) scale(${k}) rotate(-6)`}><path d={Array.from({length: 28}).map((_, i) => { const a = (i / 28) * Math.PI * 2, m = i % 2 ? 0.86 : 1.18; return `${i ? 'L' : 'M'} ${Math.cos(a) * w * m} ${Math.sin(a) * 105 * m}`; }).join(' ') + ' Z'} fill="#ffd84a" stroke={OL} strokeWidth={8} strokeLinejoin="round" /><Tx x={0} y={36} s={104}>{text}</Tx></g>; };
/* ---------- the overhead line drawing (hook) ---------- */
const HOOKE = W(0, 6) - 0.05;
const drawLine = (t: number) => { const k = clamp((t + 0.1) / HOOKE), y = 420 + 1180 * (k * k * (3 - 2 * k)); return <Halves t={t} line={y}><Dust x={540} y={y} t={(t * 3) % 1 * 0.6} at={0} n={7} s={0.5} /><ArmTip from={[-420, y + 900]} tip={[540, y]} c={YS} cs="#fffaf2" pinch item={<Chalk rot={-120} />} /></Halves>; };

/* ---------- bedroom, kitchen ---------- */
const GRAB: P = {reachL: [-330, 1090], reachR: [330, 1090], holdL: {grip: 'fist'}, holdR: {node: span((q) => <QuiltGrab L={q} />), grip: 'fist'}};
const bed = (t: number, p: P) => <g><Bedroom47 t={t} /><BedBack x={540} w={620} y={1330} />{S(DH, t, 540, 1840, {shadow: false, flush: 0.55, ...GRAB, ...p})}<BedQuilt x={540} w={620} y={1350} bot={1790} /></g>;
const HY = 1700, HX = 610; // she in the doorway
const potHold = (t: number): P => ({reachL: [-250, 1150], reachR: [250, 1150], elbowL: [-520, 1050], elbowR: [520, 1050], holdL: {grip: 'fist'}, holdR: {node: span((q) => <Pot L={q + 34} t={t} />), grip: 'fist'}});
const hall = (t: number, open: number, y: P | null, d: P | null, yx = HX) => <Hall t={t} open={open} front={d && S(DH, t, 215, 1840, {look: 0.9, flush: 0.45, ...d})}>{y && S(YU, t, yx, HY, {look: -0.6, ...potHold(t), ...y})}</Hall>;

/* ---------- phone together ---------- */
const PH: P['holdR'] = {node: <g transform="scale(1.25)"><Phone scr="chat" c="#6a8ad0" /></g>, grip: 'palm', w: 32};
const phone = (n: React.ReactNode, tilt = 0) => <PhoneFrame bg="#f4c9d2" c="#eab84e" tilt={tilt} time="23:14">{n}</PhoneFrame>;
const VON = W(12, 8) + 0.22;

/* ---------- last row: she comes with her desk ---------- */
const PUSH0 = W(10, 10) - 0.15, HIT = W(10, 15) - 0.12;
const lastRow = (t: number, o: {d: P; y?: P}) => {
	const k = clamp((t - PUSH0) / (HIT - PUSH0)), jerk = k < 1 ? k + 0.018 * Math.sin(k * 40) : 1, x = mix(-330, 268, jerk), hop = t > HIT ? 16 * Math.exp(-(t - HIT) * 9) * Math.abs(Math.sin((t - HIT) * 24)) : 0;
	const F = pos(YU, t, x, YY);
	return <g><ClassroomP t={t} board={LEC} />
		{S(YU, t, x, YY, {shadow: false, walk: k > 0 && k < 1 ? stepPh(t, PUSH0, HIT, 2.2) : undefined, expr: k < 1 ? 'pout' : 'innocent', look: 1, reachL: reachTo(F, -1, [x - 110, DKY - 12]), reachR: reachTo(F, 1, [x + 110, DKY - 12]), ...o.y})}
		{S(DN, t, 820, DY, {shadow: false, ...rest2(DN, t, 820, DY), ...o.d})}
		<BackDesk x={820} y={DKY - hop * 0.6} w={540} items={<g transform={`translate(0 ${-hop})`}>{NBK(-120)}</g>} />
		<BackDesk x={x} y={DKY} w={540} items={NBK(60)} />
		{k > 0 && k < 1 && [0, 1, 2].map((i) => <path key={i} d={`M ${x - 330 - i * 46} ${1500 + i * 70} l -120 0`} stroke="#fffdf6" strokeWidth={12} strokeLinecap="round" opacity={0.8} />)}
		<Dust x={546} y={1500} t={t} at={HIT} s={1.7} n={16} /><Rays x={546} y={1330} t={t} at={HIT} />
	</g>;
};

/* ---------- times ---------- */
const N3 = [W(3, 12), W(3, 13), W(3, 15)];
const ROWS: [string, string][] = [['2.09', 'локоть'], ['3.09', 'локоть'], ['3.09', 'тетрадь'], ['4.09', 'рюкзак!'], ['5.09', 'локоть'], ['8.09', 'локоть'], ['9.09', 'мизинец'], ['10.09', 'локоть'], ['11.09', 'нарочно ♥']];
const NAR = 190; // narrow line, desk units
const narrow = (t: number, y: P, d: P, front?: React.ReactNode) => cls(t, yu(t, y, 500), dn(t, {...d}, 905), {line: NAR, ghosts: [0, 48, 96, 144], items: <g>{NBK(-170)}{NBK(300, 0.8)}</g>, front});
const RINGA = W(25, 4) - 0.1, RINGB = E(25) + 0.1;
const ringed = (t: number, y: P, d: P, k = 1, front?: React.ReactNode) => <g><ClassroomP t={t} board={LEC} /><rect x={-600} y={1930} width={2400} height={500} fill="#d2a276" />{Array.from({length: 17}).map((_, i) => <line key={i} x1={600 + (i - 8) * 150} y1={1930} x2={600 + (i - 8) * 260} y2={2430} stroke="#b08058" strokeWidth={4} />)}<Ring k={k} half="back" />{yu(t, y, 455)}{dn(t, d, 765)}<BackDesk x={DKX} y={DKY} w={DKW} items={<g>{NBK(-250)}{NBK(250)}</g>} /><Ring k={k} half="front" />{front}</g>;

const SHOTS: Shot[] = [
	/* ===== hook ===== */
	{t0: 0, screen: true, noFlash: true, cam: [540, 960, 1], draw: (t) => <g transform={`translate(540 960) scale(${1.12 - 0.06 * clamp(t / 2)}) translate(-540 -960)`}>{drawLine(t)}</g>},
	{t0: HOOKE, cam: (lt) => [600, 1120, mix(1.45, 1.3, clamp(lt / 0.5))], draw: (t) => cls(t, yu(t, {expr: 'calm', look: 0.9, tilt: 3, reachR: reachTo(pos(YU, t, YX, YY), 1, [560, DKY - 24]), holdR: {node: <g transform="scale(.5)"><Chalk rot={60} /></g>, grip: 'pinch'}}), dn(t, {expr: 'confused', look: -0.9, tilt: -4}), {items: <g>{NBK(-290)}{NBK(260)}</g>, front: <Dust x={600} y={1340} t={t} at={HOOKE} />})},
	{t0: L(1) - 0.1, cam: (lt) => { const c = face(YX, EYE_Y, mix(1.9, 2.5, ramp(lt, 0, 1.7))); return c; }, draw: (t) => cls(t, yu(t, {expr: t > W(1, 1) - 0.1 ? 'yandere' : 'calm', look: 0.5, tilt: mix(2, -9, ramp(t, W(1, 1) - 0.2, W(1, 2)))}), dn(t)), over: (t) => <g>{pinkV(0.62 * ramp(t, W(1, 1) - 0.1, W(1, 2)))}<Hearts x={860} y={820} t={t} at={W(1, 2)} n={4} /></g>},
	{t0: L(2) - 0.12, cam: push(face(DX - 20, EYE_D, 1.8), 0.08), draw: (t) => cls(t, yu(t, {expr: 'yandere', look: 1}), dn(t, {expr: t > W(2, 2) - 0.1 ? 'happy' : 'confused', look: -0.4, tilt: t > W(2, 2) ? 7 : -3, reachR: [300, 40], elbowR: [600, 560]})), over: (t) => <Drop x={760} y={620} t={t} at={L(2) + 0.2} />},
	{t0: E(2) + 0.02, cam: (lt) => [YX + 20, EYE_Y + 40, mix(2.6, 3.0, lt)], draw: (t) => cls(t, yu(t, {expr: 'yandere', look: 0.9, tilt: -6}), dn(t)), over: () => pinkV(0.7)},
	/* ===== Юля ===== */
	{t0: L(3) - 0.12, cam: (lt) => [430, 1060, mix(1.45, 1.6, clamp(lt / 1.4))], draw: (t) => cls(t, yu(t, {expr: 'calm', look: Math.sin(t * 2) * 0.3, tilt: 3}), dn(t, {expr: 'shy', look: -1}), {items: <g>{NBK(-120)}{NBK(270)}</g>}), over: (t) => <Plate t={t} at={L(3)} name="ЮЛЯ" sub="соседка по парте" x={500} y={1240} c="#e8909e" />},
	{t0: W(3, 3) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => { const a = W(3, 3) - 0.1; return <Halves t={t} his={false} hers={false} line={1960}>{[0, 1, 2, 3].map((i) => { const k = clamp((t - a - i * 0.15) / 0.14); return k > 0 ? <g key={i} transform={`translate(${300 + (i % 2) * 460} ${560 + Math.floor(i / 2) * 620}) rotate(${[-7, 5, 4, -6][i]}) scale(${1.5 - 0.5 * k})`} opacity={k}><R x={-190} y={-250} w={380} h={500} f="#fffdf6" r={8} sw={8} />{[0, 1, 2, 3].map((j) => <line key={j} x1={-150} y1={-170 + j * 44} x2={150 - (j % 2) * 60} y2={-170 + j * 44} stroke="#b8c8dc" strokeWidth={8} />)}<circle cx={50} cy={110} r={96} fill="none" stroke="#e0304a" strokeWidth={13} /><Tx x={50} y={168} s={168} c="#e0304a">5</Tx></g> : null; })}</Halves>; }},
	{t0: W(3, 4) - 0.1, cam: push(face(YX, EYE_Y, 2.0), 0.08, 1.2), draw: (t) => cls(t, yu(t, {expr: 'tender', look: 0.6, tilt: 5, reachR: [60, 430], elbowR: [430, 950]}), dn(t)), over: (t) => <Say x={790} y={560} t={t} at={W(3, 4) + 0.1} text="Тсс…" tail={-1} s={90} />},
	{t0: W(3, 5) - 0.1, cam: (lt) => [600, 1110, mix(1.3, 1.42, clamp(lt / 2))], draw: (t) => cls(t, yu(t, {expr: 'calm', look: 0, tilt: 2}), dn(t, {expr: 'worry', look: -0.9, tilt: -7, reachR: [250, 260], elbowR: [600, 950]}), {items: <g>{NBK(-230)}{NBK(260)}</g>}), over: (t) => <Cap t={t} at={W(3, 5)} text="СЕНТЯБРЬ" />},
	...[0, 1, 2].map((i): Shot => ({t0: N3[i] - 0.08, cam: ([[470, 1000, 1.8], [420, 960, 2.1], [480, 1010, 1.75]] as Cam[])[i], draw: (t) => cls(t, yu(t, {expr: ['pout', 'angry', 'sideeye'][i], look: [0.8, 0.2, 1][i], tilt: [5, -6, 8][i], mouth: t < N3[i] + 0.35 ? 0.6 : 0.05, ...(i === 1 ? {reachR: [80, 430], elbowR: [430, 950]} as P : {})}), dn(t, {expr: ['stunned', 'worry', 'confused'][i], look: -1}), {items: NBK(-120)}), over: (t) => <g><Say x={730} y={[500, 480, 520][i]} t={t} at={N3[i]} text={['Подвинься', 'Тише', 'Локоть'][i]} s={96} /></g>})),
	/* ===== первый раз ===== */
	{t0: L(4) - 0.15, cam: push([DX - 60, 1090, 1.55], 0.08), draw: (t) => { const a = W(4, 3), F = pos(DN, t, DX, DY, {lean: -3 * ramp(t, a - 0.2, a + 0.3)}); return cls(t, yu(t, {expr: 'calm', look: 0}), dn(t, {expr: 'drowsy', look: -0.2, tilt: 8 * ramp(t, L(4), a), lean: -3 * ramp(t, a - 0.2, a + 0.3), reachL: reachTo(F, -1, m2([DX - 96, DKY - 12], [585, DKY - 12], ramp(t, a - 0.2, a + 0.4)))}), {items: NBK(270)}); }},
	{t0: W(4, 5) - 0.18, screen: true, cam: [540, 960, 1], draw: (t) => { const k = ramp(t, W(4, 5) - 0.18, W(4, 5) + 0.16); return <Halves t={t} his={false} hers={false}><g transform="translate(180 900) rotate(-4)"><R x={-120} y={-170} w={240} h={340} f="#5a3448" sw={8} r={8} /></g><Elbow x={mix(780, 400, k)} y={1010} /><Dust x={530} y={1010} t={t} at={W(4, 5) + 0.1} /><Rays x={470} y={1010} t={t} at={W(4, 5) + 0.1} c="#ffd84a" /></Halves>; }, over: (t) => <Bang x={270} y={620} t={t} at={W(4, 5) + 0.18} c="#ffd84a" />},
	{t0: L(5) - 0.22, cam: (lt) => face(YX, EYE_Y, mix(2.0, 2.35, clamp(lt / 0.8))), draw: (t) => cls(t, yu(t, {expr: 'sideeye', look: 1, tilt: 4}), dn(t, {expr: 'drowsy'})), over: (t) => <Count t={t} at={L(5)} n={1} />},
	{t0: L(6) - 0.15, screen: true, cam: [540, 960, 1], draw: (t) => { const a = L(6), k = clamp((t - a) / 1.1), x = mix(300, 830, k); return <TallyBook t={t} rows={[['2.09', 'локоть'.slice(0, Math.ceil(k * 6))]]} n={k > 0.05 ? 1 : 0}><ArmTip from={[-200, 1950]} tip={[x, 580 + Math.sin(t * 30) * 12 * (k < 1 ? 1 : 0)]} c={YS} cs="#fffaf2" pinch item={<PenBig />} /></TallyBook>; }},
	{t0: W(6, 5) - 0.1, cam: push(face(YX, EYE_Y, 2.1), 0.14, 1.6), draw: (t) => cls(t, yu(t, {expr: t > W(6, 7) - 0.15 ? 'tender' : 'calm', flush: 0.35 * ramp(t, W(6, 7), WE(6, 7)), look: 0.4, tilt: mix(0, 7, ramp(t, W(6, 6), W(6, 7))), mouth: 0.05}), dn(t, {expr: 'inlove', look: -1})), over: (t) => <Hearts x={820} y={760} t={t} at={W(6, 7)} n={5} />},
	/* ===== специально ===== */
	{t0: L(7) - 0.12, cam: push(face(DX, EYE_D, 1.75), 0.1), draw: (t) => cls(t, yu(t, {expr: 'calm'}), dn(t, {expr: 'inlove', look: -0.7, tilt: 9, reachL: [-230, 250], elbowL: [-560, 1000]}), {back: glow(t, '#ffd0a8')}), over: (t) => <Hearts x={330} y={760} t={t} at={L(7)} n={6} />},
	{t0: W(7, 5) - 0.05, cam: (lt) => [600, 1120, mix(1.35, 1.5, clamp(lt / 1.6))], draw: (t) => { const k = ramp(t, W(7, 8) - 0.3, W(7, 9)), lean = -4 * k, F = pos(DN, t, DX, DY, {lean}); return cls(t, yu(t, {expr: 'calm', look: 0.3 * k}), dn(t, {expr: 'smug', look: -1, tilt: -6, lean, reachL: reachTo(F, -1, m2([DX - 96, DKY - 12], [560, DKY - 12], k))}), {items: <g>{NBK(-230)}{NBK(270)}</g>}); }},
	{t0: W(7, 10) - 0.14, screen: true, cam: [540, 960, 1], draw: (t) => <Halves t={t} his={false}><Elbow x={mix(760, 330, ramp(t, W(7, 10) - 0.14, W(7, 10) + 0.12))} y={1060} /><Rays x={420} y={1060} t={t} at={W(7, 10) + 0.08} c="#ffd84a" /></Halves>, over: (t) => <Count t={t} at={W(7, 10) + 0.1} n={2} />},
	{t0: W(7, 11) - 0.14, screen: true, cam: [540, 960, 1], draw: (t) => { const x = mix(1150, 470, ramp(t, W(7, 11) - 0.14, W(7, 11) + 0.18)); return <Halves t={t} his={false}><g transform={`translate(${x} 1000) rotate(-8)`}><R x={-210} y={-280} w={420} h={560} f="#4a7ab8" r={14} sw={9} /><rect x={-210} y={-280} width={46} height={560} fill="#3a629a" /><R x={-110} y={-180} w={270} h={130} f="#fffaf2" r={8} sw={6} /><Tx x={25} y={-92} s={74}>Даня</Tx></g><ArmTip from={[x + 1000, 1650]} tip={[x + 130, 1130]} c={DS} cs={DSH} up={-1} /><Rays x={440} y={1000} t={t} at={W(7, 11) + 0.12} c="#ffd84a" /></Halves>; }, over: (t) => <Count t={t} at={W(7, 11) + 0.14} n={3} />},
	{t0: W(7, 12) - 0.16, cam: [560, 1090, 1.45], draw: (t) => { const a = W(7, 12) - 0.16, b = W(7, 12) + 0.12, q = clamp((t - a) / (b - a)), y = mix(-420, 0, q * q), sq = t > b ? 1 - 0.16 * Math.exp(-(t - b) * 9) * Math.cos((t - b) * 22) : 1.06; const F = pos(DN, t, DX, DY); return cls(t, yu(t, {expr: t > b ? 'stunned' : 'calm', look: 0.7, ...(t > b ? {tilt: -3} : {})}), dn(t, {expr: 'happy', look: -0.8, reachL: reachTo(F, -1, [650, DKY - 150 + y * 0.4]), reachR: [330, 1000]}), {front: <g><g transform={`translate(500 ${DKY + y}) scale(${2 - sq} ${sq})`}><R x={-170} y={-330} w={340} h={330} f="#4a8a7a" r={70} sw={9} /><R x={-130} y={-170} w={260} h={150} f="#5aa08e" r={34} sw={7} /><path d="M -110 -126 L 110 -126" stroke="#f4d468" strokeWidth={8} strokeDasharray="14 9" /><path d="M -50 -330 q 50 -76 100 0" stroke={OL} strokeWidth={16} fill="none" /><circle cx={96} cy={-70} r={26} fill="#f8e070" stroke={OL} strokeWidth={5} /></g><Dust x={500} y={DKY} t={t} at={b} s={1.8} n={16} /><Rays x={500} y={DKY - 120} t={t} at={b} /></g>}); }, over: (t) => <Boom x={880} y={470} t={t} at={W(7, 12) + 0.12} text="БУМ" />},
	...[0, 1, 2].map((i): Shot => ({t0: W(8, i) - (i ? 0.06 : 0.22), noFlash: i > 0, cam: ([face(YX, EYE_Y, 1.75), face(YX, EYE_Y, 2.15), face(YX, EYE_Y, 2.7)])[i], draw: (t) => cls(t, yu(t, {expr: (['sideeye', 'smug', 'yandere'])[i], look: [0.9, 0.5, 0][i], tilt: [3, -5, 9][i], flush: i * 0.2}), dn(t), {back: i === 2 ? glow(t) : undefined}), over: (t) => <g>{pinkV(0.15 + i * 0.2)}<Count t={t} at={W(8, i)} n={12 + i} /></g>})),
	/* ===== обед ===== */
	{t0: L(9) - 0.15, cam: push([600, 1120, 1.35], 0.08), draw: (t) => { const k = ramp(t, L(9), W(9, 3) + 0.1), x = mix(330, 660, k), F = pos(YU, t, YX, YY, {lean: 4 * k}); return cls(t, yu(t, {expr: 'happy', look: 0.9, tilt: 5, lean: 4 * k, reachR: reachTo(F, 1, [x - 60, DKY - 34])}), dn(t, {expr: k > 0.6 ? 'stunned' : 'calm', look: -0.6}), {front: <g transform={`translate(${x} ${DKY})`}><R x={-92} y={-66} w={184} h={62} f="#d85a70" r={14} sw={6} /><path d="M -92 -38 L 92 -38" stroke={OL} strokeWidth={5} /><path d={HEART} transform="translate(0 -20) scale(.9)" fill="#fff0ee" /></g>}); }},
	{t0: W(9, 4) - 0.12, screen: true, cam: [540, 960, 1], draw: (t) => { const k = ramp(t, W(9, 4) - 0.05, W(9, 4) + 0.35), n = clamp((t - W(9, 9)) / 0.16); return <Halves t={t} hers={false} his={false}><g transform={`translate(540 ${960}) scale(${1.1 + 0.05 * k})`}><Bento t={t} open={k} /></g>{n > 0 && <g transform="translate(560 1330)"><NoOnion k={(1.5 - 0.5 * n) * 1.15} /></g>}</Halves>; }},
	{t0: W(9, 12) - 0.12, cam: (lt) => face(DX, EYE_D, mix(1.8, 2.25, clamp(lt / 1.4))), draw: (t) => cls(t, yu(t, {expr: 'innocent', look: 1}), dn(t, {expr: t > W(9, 15) ? 'dread' : 'confused', look: t > W(9, 15) ? 0 : -0.8, tilt: -4})), over: (t) => <g><Drop x={790} y={560} t={t} at={W(9, 14)} /><Bang x={250} y={480} t={t} at={W(9, 16)} text="?" /></g>},
	{t0: E(9) + 0.05, cam: push(face(YX + 10, EYE_Y, 2.2), 0.1, 0.8), draw: (t) => cls(t, yu(t, {expr: 'innocent', look: 0.5, tilt: 11, reachL: [-60, 660], reachR: [60, 660], elbowL: [-430, 1150], elbowR: [430, 1150]}), dn(t)), over: (t) => <Hearts x={820} y={760} t={t} at={E(9) + 0.05} n={4} />},
	/* ===== вместе с партой ===== */
	{t0: L(10) - 0.15, cam: (lt) => [mix(660, 720, clamp(lt / 2.4)), 1110, 1.35], draw: (t) => lastRow(t, {d: {expr: t < W(10, 4) ? 'worry' : 'calm', look: 0.6, tilt: 3, reachR: t < W(10, 4) ? [240, 60] : undefined, elbowR: t < W(10, 4) ? [560, 500] : undefined}}), over: (t) => <Cap t={t} at={W(10, 5)} text="ПОСЛЕДНИЙ РЯД" />},
	{t0: W(10, 8) - 0.1, cam: push(face(820, EYE_D, 1.8), 0.12, 1.5), draw: (t) => lastRow(t, {d: {expr: t > W(10, 11) ? 'alert' : 'calm', look: t > W(10, 11) ? -1.1 : 0.2, tilt: t > W(10, 11) ? -6 : 2}}), over: (t) => <Boom x={300} y={430} t={t} at={W(10, 11)} text="СКРИ-И-ИП" />},
	{t0: W(10, 13) - 0.32, cam: (lt) => [mix(470, 545, clamp(lt / 1.2)), 1130, 1.16], draw: (t) => lastRow(t, {d: {expr: t > HIT ? 'shock' : 'stunned', look: -1, tilt: t > HIT ? 5 : -3, mouth: t > HIT ? 0.5 : 0.1}}), over: (t) => <Boom x={540} y={500} t={t} at={HIT} text="БАМ" />},
	{t0: L(11) - 0.15, cam: (lt) => face(300, EYE_Y, mix(1.9, 2.3, clamp(lt / 1))), draw: (t) => lastRow(t, {d: {expr: 'stunned', look: -1}, y: {expr: t > W(11, 1) ? 'yandere' : 'tender', look: 0.7, tilt: 7}}), over: () => pinkV(0.5)},
	{t0: E(11) + 0.08, cam: [560, 1100, 1.3], draw: (t) => lastRow(t, {d: {expr: 'shy', flush: 0.45, look: -0.7, tilt: 5}, y: {expr: 'happy', look: 1, tilt: 8}}), over: (t) => <Hearts x={540} y={760} t={t} at={E(11) + 0.1} n={5} />},
	/* ===== QuicVPN ===== */
	{t0: L(12) - 0.12, cam: push([600, 1090, 1.45], 0.08), draw: (t) => cls(t, yu(t, {expr: 'panic', look: 0.7, tilt: -4, reachL: [-250, 200], elbowL: [-600, 850], reachR: [250, 200], elbowR: [600, 850]}), dn(t, {expr: 'worry', look: 0.2, tilt: 4, reachR: [120, 1000], elbowR: [560, 1150], holdR: PH}), {items: NBK(-200)}), over: (t) => <Cap t={t} at={L(12)} text="ЗАВТРА ЭКЗАМЕН" c="#ffb0b8" />},
	{t0: W(12, 2) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => phone(<Lectures s={t - W(12, 2) + 0.1} />, -2)},
	{t0: W(12, 7) - 0.08, screen: true, cam: [540, 960, 1], draw: (t) => { const s = t - VON; return <g>{phone(<VpnApp x={0} y={76} w={708} h={1372} s={s + 1} on0={1} cur={[-200, -200]} />, 1.5)}<ArmTip from={[1300, 2300]} tip={[mix(860, 548, ramp(t, VON - 0.4, VON - 0.05)), mix(1500, 1080, ramp(t, VON - 0.4, VON - 0.05)) + 160 * ramp(t, VON + 0.25, VON + 0.7)]} c={DS} cs={DSH} up={-1} /></g>; }, over: () => <AdMark />},
	{t0: W(12, 10) - 0.08, screen: true, cam: [540, 960, 1], draw: (t) => phone(<Lectures ok s={t - W(12, 10) + 0.08} />, -1.5), over: () => <AdMark />},
	{t0: W(12, 12) - 0.05, cam: (lt) => [600, 1060, mix(1.45, 1.7, clamp(lt / 2.6))], draw: (t) => { const k = ramp(t, W(12, 13), W(12, 17)), yx = mix(YX, 478, k), dx = mix(DX, 708, k), F = pos(DN, t, dx, DY); return cls(t, yu(t, {expr: 'calm', look: 0.45, tilt: 7 * k, ...rest2(YU, t, yx, YY)}, yx), dn(t, {expr: 'calm', look: -0.5, tilt: -6 * k, ...rest2(DN, t, dx, DY), reachR: reachTo(F, 1, [612, 1215]), holdR: PH, elbowR: [250, 1300]}, dx)); }},
	{t0: W(12, 18) - 0.1, cam: (lt) => [592, 985, mix(1.9, 2.15, clamp(lt / 1.4))], draw: (t) => { const F = pos(DN, t, 708, DY); return cls(t, yu(t, {expr: 'shy', flush: 0.4, look: 0.5, tilt: 9, ...rest2(YU, t, 478, YY)}, 478), dn(t, {expr: 'shy', flush: 0.5, look: -0.5, tilt: -9, ...rest2(DN, t, 708, DY), reachR: reachTo(F, 1, [612, 1215]), holdR: PH, elbowR: [250, 1300]}, 708), {back: glow(t, '#ffd0b0', 0.8)}); }},
	{t0: W(12, 21) - 0.1, cam: (lt) => face(715, EYE_D, mix(1.9, 2.5, clamp(lt / 2))), draw: (t) => { const F = pos(DN, t, 708, DY); return cls(t, yu(t, {expr: 'tender', look: 0.5, tilt: 9, ...rest2(YU, t, 440, YY)}, 440), dn(t, {expr: t > W(12, 26) - 0.1 ? 'inlove' : 'stunned', flush: 0.45 * ramp(t, W(12, 24), W(12, 26)), look: -0.4, tilt: -7, ...rest2(DN, t, 708, DY), reachR: reachTo(F, 1, [612, 1215]), holdR: PH, elbowR: [250, 1300]}, 708), {back: glow(t, '#ffb0c0')}); }, over: (t) => <Hearts x={540} y={620} t={t} at={W(12, 26)} n={8} />},
	/* ===== Катя ===== */
	{t0: L(13) - 0.35, cam: (lt) => [mix(740, 800, clamp(lt / 1.6)), 1110, 1.35], draw: (t) => { const a = L(13) - 0.35, b = W(13, 5) + 0.1, x = mix(1500, 1075, ramp(t, a, b)); return cls(t, yu(t, {expr: 'calm', look: 0.8}), dn(t, {expr: 'calm', look: t > W(13, 3) ? 0.9 : 0}), {front: S(KA, t, x, 1790, {expr: 'happy', look: -0.9, walk: stepPh(t, a, b, 2), tilt: -4, reachL: t > b ? [-240, 1000] : undefined})}); }, over: (t) => <Plate t={t} at={W(13, 5)} name="КАТЯ" sub="просто Катя" x={60} y={1240} c="#8ec4d8" />},
	{t0: W(13, 6) - 0.1, cam: [890, 1010, 1.6], draw: (t) => cls(t, yu(t), dn(t, {expr: 'happy', look: 0.9, tilt: 4}), {front: S(KA, t, 1060, 1790, {expr: 'happy', look: -0.9, tilt: -8, lean: -3, mouth: 0.4 + 0.4 * Math.sin(t * 17), reachL: [-330, 1010], reachR: [180, 1230]})}), over: (t) => <Say x={620} y={440} t={t} at={W(13, 6)} text="Дашь конспект?" s={74} tail={1} />},
	{t0: W(13, 8) - 0.1, cam: (lt) => [YX, EYE_Y + 40, mix(1.7, 2.1, clamp(lt / 0.7))], draw: (t) => cls(t, yu(t, {expr: 'calm', look: mix(0.2, 0.9, ramp(t, W(13, 8), W(13, 9)))}), dn(t)), over: () => pinkV(0.35)},
	{t0: W(13, 10) - 0.05, cam: (lt) => [YX + 6, EYE_Y + 24, mix(2.6, 3.9, clamp(lt / 1.4))], draw: (t) => cls(t, yu(t, {expr: 'yandere', look: 0.7, tilt: -5}), dn(t), {back: <rect x={-600} y={-300} width={2400} height={2600} fill="#4a1026" opacity={0.55 * ramp(t, W(13, 10), W(13, 12))} />}), over: () => pinkV(0.75)},
	{t0: E(13) - (E(13) - W(13, 13)) - 0.55, cam: (lt) => [1000, 930, mix(1.75, 1.95, lt)], draw: (t) => cls(t, yu(t), dn(t, {expr: 'confused', look: 1}), {front: S(KA, t, 1060, 1790, {expr: 'dread', look: -0.9, tilt: 5 + Math.sin(t * 44) * 0.8, reachL: [-170, 620], reachR: [170, 620], elbowL: [-430, 1100], elbowR: [430, 1100]})}), over: (t) => <Drop x={400} y={600} t={t} at={W(13, 13) - 0.5} />},
	{t0: W(13, 13) - 0.05, cam: [600, 1060, 1.12], draw: (t) => { const a = W(13, 13) - 0.05, x = mix(120, 760, clamp((t - a) / 2)); return <g><Corridor sign="ГРУППА 2" />{S(KA, t, x, 1760, {expr: 'panic', look: -1, walk: (t - a) * 3.4, lean: 5, reachL: [-230, 1130], reachR: [230, 1130], elbowL: [-500, 1050], elbowR: [500, 1050], holdL: {grip: 'fist'}, holdR: {node: span((q) => <g transform={`scale(${(q + 20) / 120})`}><Box2 /></g>), grip: 'fist'}})}{[0, 1, 2].map((i) => <path key={i} d={`M ${x - 190 - i * 40} ${1080 + i * 160} l -150 0`} stroke="#fffdf6" strokeWidth={13} strokeLinecap="round" />)}</g>; }},
	{t0: E(13) + 0.08, cam: push(face(YX, EYE_Y, 2.0), 0.08, 1), draw: (t) => cls(t, yu(t, {expr: 'innocent', look: 0.8, tilt: 9}), dn(t, {expr: 'confused', look: 1})), over: (t) => <Hearts x={800} y={740} t={t} at={E(13) + 0.2} n={3} />},
	/* ===== болезнь ===== */
	{t0: L(14) - 0.2, cam: push([540, 1090, 1.3], 0.1, 1.6), draw: (t) => bed(t, {expr: 'worry', flush: 0.5, look: 0.2, tilt: 6}), over: (t) => <Cap t={t} at={L(14)} text="38,6" c="#ff9aa6" />},
	{t0: W(14, 3) - 0.1, cam: push(face(540, 1840 - 975, 1.8), 0.08, 1.4), draw: (t) => bed(t, {expr: 'sleep', flush: 0.5, tilt: -8}), over: (t) => <g>{[0, 1, 2].map((i) => { const q = ((t * 0.5 + i / 3) % 1); return <Tx key={i} x={760 + q * 130} y={640 - q * 260} s={60 + q * 60} c="#b8c8f0" op={1 - q}>z</Tx>; })}</g>},
	{t0: W(14, 6) - 0.1, cam: push([540, 1000, 1.5], 0.1, 1.6), draw: (t) => bed(t, t > W(14, 8) ? {expr: 'shock', flush: 0.45, look: 0.6, tilt: 4, mouth: 0.4} : {expr: 'sleep', flush: 0.5, tilt: -8}), over: (t) => <Boom x={850} y={470} t={t} at={W(14, 8)} text="ДЗЫНЬ" />},
	{t0: W(14, 11) - 0.12, cam: (lt) => [540, 1120, mix(1.12, 1.35, clamp(lt / 1.3))], draw: (t) => { const o = ramp(t, W(14, 11) - 0.05, W(14, 12) + 0.2); return hall(t, o, {expr: 'happy', tilt: 5}, {expr: t > W(14, 13) ? 'stunned' : 'worry', look: 1, reachR: [mix(420, 120, o), 1050]}); }, over: (t) => <Bang x={840} y={520} t={t} at={W(14, 13)} text="!" />},
	{t0: W(14, 14) - 0.08, cam: push([HX, 1080, 1.72], 0.08, 1), draw: (t) => hall(t, 1, {expr: 'tender', look: 0, tilt: 4}, null)},
	{t0: W(14, 16) - 0.2, cam: (lt) => face(HX, HY - 902, mix(2.1, 2.7, clamp(lt / 1))), draw: (t) => hall(t, 1, {expr: 'yandere', look: -0.3, tilt: -8}, null), over: () => pinkV(0.6)},
	{t0: L(15) - 0.2, cam: push(face(240, 1840 - 975, 1.7), 0.08, 1.5), draw: (t) => hall(t, 1, {expr: 'innocent', look: -0.8}, {expr: 'confused', look: 0.9, tilt: -5}), over: (t) => <Bang x={820} y={470} t={t} at={W(15, 4)} text="?" />},
	{t0: L(16) - 0.15, cam: (lt) => face(HX, HY - 902, mix(1.75, 2.0, clamp(lt / 1.2))), draw: (t) => hall(t, 1, {expr: t > W(16, 1) - 0.1 ? 'yandere' : 'happy', look: -0.4, tilt: 9}, null), over: (t) => <g>{pinkV(0.4)}<Hearts x={830} y={760} t={t} at={L(16)} n={5} /></g>},
	/* ===== кухня ===== */
	{t0: L(17) - 0.15, cam: push([540, 1040, 1.4], 0.06, 1.4), draw: (t) => <g><Kitchen47 t={t} />{S(YU, t, 540, 1800, {expr: 'happy', tilt: 5, look: -0.2, reachL: [-150, 1000], elbowL: [-520, 1130], holdL: {node: <g><circle r={62} fill="#fffaf2" stroke={OL} strokeWidth={5} /><circle r={40} fill="none" stroke="#8ab0d8" strokeWidth={5} /></g>, grip: 'palm', w: 58}, reachR: [40 + Math.sin(t * 13) * 70, 950 + Math.cos(t * 13) * 60], elbowR: [540, 1100], holdR: {node: <rect x={-28} y={-16} width={56} height={32} rx={8} fill="#f8e070" stroke={OL} strokeWidth={4} />, grip: 'fist'}})}{Array.from({length: 12}).map((_, i) => { const q = (t * 0.7 + i * 0.31) % 1; return <circle key={i} cx={420 + ((i * 89) % 260) + Math.sin(t * 3 + i) * 14} cy={1170 - q * 460} r={10 + (i % 4) * 7} fill="#e4f4ff" stroke="#8ab8dc" strokeWidth={4} opacity={0.85 * (1 - q)} />; })}</g>},
	{t0: W(17, 3) - 0.1, cam: push([590, 1060, 1.4], 0.06, 1.2), draw: (t) => <g><Kitchen47 t={t} />{S(YU, t, 690, 1800, {expr: 'tender', look: -0.8, tilt: -6, reachL: [-300, 900], elbowL: [-600, 760], holdL: {node: <WaterCan />, grip: 'fist', rot: -28}})}<Table47 y={1430} x={540} w={1000}><g /></Table47><Plant x={430} y={1412} t={t} />{Array.from({length: 9}).map((_, i) => { const q = (t * 2 + i / 9) % 1; return <path key={i} d={`M ${508 - q * 70 + (i % 3) * 9} ${1085 + q * q * 120} q 7 12 0 18 q -7 -6 0 -18`} fill="#8accf0" stroke={OL} strokeWidth={2.5} />; })}</g>},
	{t0: W(17, 5) - 0.05, cam: push([600, 1100, 1.35], 0.05, 1), draw: (t) => hall(t, 1 - ramp(t, WE(17, 6) + 0.05, WE(17, 6) + 0.4) * 1, {expr: 'happy', look: -0.4, tilt: 6, reachL: undefined, elbowL: undefined, holdL: undefined, holdR: undefined, reachR: [380, 330 + Math.sin(t * 14) * 60], elbowR: [640, 850]}, {expr: 'shy', flush: 0.6, look: 0.9})},
	{t0: W(17, 7) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => <g transform={`translate(540 960) scale(${1 + 0.08 * clamp((t - W(17, 7)) / 3.5)}) translate(-540 -960)`}><FridgeNote t={t} a={W(17, 9)} b={W(17, 12) - 0.05} /></g>},
	{t0: E(17) + 0.12, cam: (lt) => face(540, 1840 - 975, mix(1.9, 2.3, lt)), draw: (t) => <g><Kitchen47 t={t} />{S(DH, t, 540, 1840, {expr: 'dread', look: 0, tilt: -3, reachL: [-130, 1100], reachR: [130, 1100]})}</g>, over: (t) => <Drop x={760} y={560} t={t} at={E(17) + 0.12} />},
	/* ===== узкая половина ===== */
	{t0: L(18) - 0.15, cam: push([660, 1100, 1.3], 0.06), draw: (t) => { const k = clamp((t - L(18) + 0.15) / 1.2); return narrow(t, {expr: 'innocent', look: 1, tilt: 4}, {expr: k < 0.9 ? 'happy' : 'confused', look: -0.6, tilt: 4}); }, over: (t) => <Cap t={t} at={L(18)} text="ЧЕРЕЗ НЕДЕЛЮ" />},
	{t0: W(18, 5) - 0.1, cam: push(face(905, EYE_D, 1.75), 0.1, 1), draw: (t) => narrow(t, {expr: 'innocent', look: 0}, {expr: 'confused', look: -0.9, tilt: 7}), over: (t) => <Bang x={270} y={480} t={t} at={W(18, 6)} text="?" />},
	{t0: W(18, 7) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => { const a = W(18, 7), n = 5, k = clamp((t - a) / 1.5) * n; return <Halves t={t} his={false} lineX={540 + 58 * Math.min(n, Math.floor(k))} under={<g>{Array.from({length: n}).map((_, i) => i < Math.floor(k) ? <ChalkV key={i} x={540 + 58 * i} y1={1960} op={0.26} /> : null)}</g>}><g transform={`translate(${970} 1010) rotate(4) scale(${1 - 0.42 * clamp((t - a) / 1.7)} 1)`}><R x={-170} y={-230} w={340} h={460} f="#fffdf6" r={6} sw={8} />{Array.from({length: 10}).map((_, i) => <line key={i} x1={-140} y1={-180 + i * 40} x2={140} y2={-180 + i * 40} stroke="#c4d6ea" strokeWidth={5} />)}</g></Halves>; }},
	{t0: W(18, 11) - 0.05, cam: push([850, 1120, 1.7], 0.06, 1), draw: (t) => narrow(t, {expr: 'innocent', look: -0.5, tilt: -3}, {expr: 'pout', look: 0, tilt: -3, reachL: [-60, 900], reachR: [60, 900], elbowL: [-330, 1230], elbowR: [330, 1230]})},
	{t0: L(19) - 0.15, cam: (lt) => [760, 1040, mix(1.5, 1.65, clamp(lt / 2))], draw: (t) => narrow(t, {expr: t > W(19, 3) ? 'caught' : 'innocent', look: t > W(19, 3) ? 0.9 : -0.6, tilt: 3}, {expr: 'sideeye', look: -1, tilt: -5}), over: (t) => <Drop x={330} y={600} t={t} at={W(19, 4)} />},
	{t0: L(20) - 0.15, cam: (lt) => face(500, EYE_Y, mix(1.9, 2.15, clamp(lt / 1.4))), draw: (t) => narrow(t, {expr: 'calm', look: 0.8, tilt: 4}, {expr: 'stunned', look: -1})},
	{t0: W(20, 2) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => { const a = W(20, 2) - 0.1, k = ramp(t, a + 0.1, a + 0.8), x = 480 + 120 * k; return <Halves t={t} his={false} hers={false} line={-100}><ChalkV x={480} y1={1960} op={0.3} /><ChalkV x={x} y1={1960} /><g transform="translate(560 1050)"><R x={-420} y={-60} w={900} h={130} f="#f4e8a8" r={8} sw={8} />{Array.from({length: 38}).map((_, i) => <line key={i} x1={-400 + i * 24} y1={-60} x2={-400 + i * 24} y2={-60 + (i % 5 ? 28 : 54)} stroke={OL} strokeWidth={5} />)}</g><g opacity={ramp(t, a + 0.3, a + 0.6)}><path d={`M 480 880 L ${x} 880 M 480 850 L 480 910 M ${x} 850 L ${x} 910`} stroke="#e0304a" strokeWidth={14} strokeLinecap="round" /><Tx x={540} y={810} s={130} c="#e0304a">+1 см</Tx></g><ArmTip from={[-300, 1950]} tip={[x - 30, 1190]} c={YS} cs="#fffaf2" pinch /></Halves>; }},
	{t0: L(21) - 0.15, cam: push(face(905, EYE_D, 1.9), 0.08, 1), draw: (t) => narrow(t, {expr: 'tender', look: 1}, {expr: 'confused', look: -0.8, tilt: -6})},
	{t0: L(22) - 0.18, cam: (lt) => face(500, EYE_Y, mix(1.9, 2.7, clamp(lt / 1.9))), draw: (t) => narrow(t, {expr: t > W(22, 3) - 0.1 ? 'yandere' : 'tender', flush: 0.35, look: 0.5, tilt: mix(6, -7, ramp(t, W(22, 2), W(22, 3)))}, {expr: 'stunned', look: -1}), over: (t) => <g>{pinkV(0.65 * ramp(t, W(22, 2), W(22, 3)))}</g>},
	/* ===== блокнот ===== */
	{t0: L(23) - 0.2, cam: push([740, 1080, 1.55], 0.08, 1.4), draw: (t) => narrow(t, {expr: 'shy', flush: 0.45, look: 0.8, tilt: 7, reachL: [-250, 330], elbowL: [-560, 950], reachR: [250, 330], elbowR: [560, 950]}, {expr: 'alert', look: 0, tilt: 3, reachL: [-175, 960], reachR: [175, 960], elbowL: [-540, 1150], elbowR: [540, 1150], holdL: {grip: 'palm', w: 50}, holdR: {node: span((q) => <g transform={`scale(${(q + 60) / 320} 1)`}><R x={-160} y={-64} w={320} h={128} f="#8c2e42" r={8} sw={5} /><path d="M 0 -64 L 0 64" stroke={OL} strokeWidth={5} /><path d={HEART} transform="translate(80 12) scale(1.3)" fill="#ffd0d8" /></g>), grip: 'palm', w: 50}})},
	{t0: W(23, 4) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => <TallyBook t={t} rows={ROWS} n={1 + Math.floor(clamp((t - W(23, 4)) / 2.0) * 8.99)} />},
	{t0: W(23, 9) + 0.72, cam: push(face(905, EYE_D, 2.0), 0.08, 1.5), draw: (t) => narrow(t, {expr: 'shy', look: 1}, {expr: 'stunned', flush: 0.3, look: -0.1, tilt: -3}), over: (t) => <Drop x={780} y={560} t={t} at={W(23, 11)} />},
	{t0: W(23, 15) - 0.2, screen: true, cam: [540, 960, 1], draw: (t) => <g transform={`translate(540 900) scale(${1 + 0.1 * clamp((t - W(23, 15)) / 1.8)}) translate(-540 -900)`}><LastPage t={t} a={W(23, 15) - 0.05} b={W(23, 16)} /></g>},
	{t0: E(23) + 0.12, cam: (lt) => [505, EYE_Y + 24, mix(2.6, 3.3, clamp(lt / 0.9))], draw: (t) => narrow(t, {expr: 'yandere', flush: 0.4, look: 0.3, tilt: -7}, {expr: 'stunned'}), over: (t) => <g>{pinkV(0.7)}<Hearts x={860} y={900} t={t} at={E(23) + 0.12} n={5} /></g>},
	/* ===== финал ===== */
	{t0: L(24) - 0.12, cam: push([780, 1070, 1.45], 0.1, 1.9), draw: (t) => narrow(t, {expr: 'worry', look: 1, tilt: 4}, {expr: 'calm', look: t > W(24, 2) - 0.1 ? 1 : 0, tilt: t > W(24, 2) - 0.1 ? 5 : 0})},
	{t0: L(25) - 0.35, cam: push(face(DX - 10, EYE_D + 30, 1.75), 0.08, 1.4), draw: (t) => { const k = ramp(t, W(25, 1), W(25, 3)); return cls(t, yu(t, {expr: 'confused', look: 1}), dn(t, {expr: 'smug', look: -0.6, tilt: -5, reachR: [mix(200, 210, k), mix(1200, 430, k)], elbowR: [570, 1080], holdR: {node: <g transform="scale(.9)"><Chalk rot={-35} /></g>, grip: 'pinch'}}), {line: NAR}); }, over: (t) => <Rays x={760} y={930} t={t} at={W(25, 3)} />},
	{t0: RINGA, screen: true, cam: [540, 960, 1], draw: (t) => { const k = clamp((t - RINGA + 0.1) / (W(25, 7) - RINGA)), a = mix(4.2, 5.6, k), cx = 560, cy = 2000, r = 1180, p: V2 = [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; return <g><rect width={1080} height={1920} fill="#b88a62" />{Array.from({length: 7}).map((_, i) => <g key={i}><rect x={i * 180 - 60} y={0} width={176} height={1920} fill={i % 2 ? '#c49670' : '#b4865e'} /><line x1={i * 180 + 118} y1={0} x2={i * 180 + 118} y2={1920} stroke="#7e5636" strokeWidth={5} /><path d={`M ${i * 180} ${300 + i * 130} q 40 60 0 140`} stroke="#9c7048" strokeWidth={4} fill="none" /></g>)}<path d={`M ${cx + Math.cos(3.3) * r} ${cy + Math.sin(3.3) * r} A ${r} ${r} 0 0 1 ${p[0]} ${p[1]}`} stroke={KRAY} strokeWidth={34} fill="none" strokeLinecap="round" />{Array.from({length: 26}).map((_, i) => { const b = 3.4 + i * 0.09; return b < a ? <circle key={i} cx={cx + Math.cos(b) * (r + (i % 2 ? 30 : -28))} cy={cy + Math.sin(b) * (r + (i % 2 ? 30 : -28))} r={3 + (i % 3) * 2} fill={KRAY} opacity={0.8} /> : null; })}<ArmTip from={[p[0] + 620, p[1] + 1100]} tip={p} c={DS} cs={DSH} up={-1} pinch item={<Chalk rot={40} />} /></g>; }},
	{t0: W(25, 7) - 0.1, cam: (lt) => [600, 1210, mix(0.86, 0.94, clamp(lt / 1.4))], draw: (t) => ringed(t, {expr: 'stunned', look: 0.8}, {expr: 'happy', look: -0.8, tilt: -4}, 0.45 + 0.55 * ramp(t, W(25, 7) - 0.1, RINGB)), over: (t) => <Hearts x={540} y={700} t={t} at={RINGB} n={7} />},
	{t0: L(26) - 0.2, cam: (lt) => face(760, EYE_D, mix(1.8, 2.1, clamp(lt / 1.4))), draw: (t) => ringed(t, {expr: 'stunned', look: 1}, {expr: 'smug', look: -0.7, tilt: -8}), over: (t) => <Hearts x={250} y={780} t={t} at={W(26, 1)} n={4} />},
	{t0: L(27) - 0.18, cam: (lt) => face(455, EYE_Y, mix(1.85, 2.2, clamp(lt / 1.6))), draw: (t) => { const k = ramp(t, L(27), W(27, 3)); return ringed(t, {expr: 'blush', flush: k, look: 0.2, tilt: 5 + Math.sin(t * 20) * 1.2 * k}, {expr: 'happy', look: -1}); }, over: (t) => <g>{t > W(27, 1) && [-1, 1].map((sd) => [0, 1].map((i) => { const q = (t * 1.5 + i * 0.5) % 1; return <ellipse key={`${sd}${i}`} cx={540 + sd * (330 + q * 110)} cy={790 - q * 190} rx={34 + q * 44} ry={24 + q * 30} fill="#fff" stroke={OL} strokeWidth={5} opacity={1 - q} />; }))}</g>},
	{t0: L(28) - 0.2, cam: push([590, 1050, 1.6], 0.08, 1.6), draw: (t) => ringed(t, {expr: 'shy', flush: 0.75, look: 0.7, tilt: 6, reachL: [-80, 700], reachR: [80, 700], elbowL: [-430, 1150], elbowR: [430, 1150]}, {expr: 'tender', look: -0.8, tilt: -5})},
	{t0: L(29) - 0.18, cam: push(face(760, EYE_D, 2.0), 0.08, 0.8), draw: (t) => ringed(t, {expr: 'shy', flush: 0.6, look: 1}, {expr: 'happy', look: -0.6, tilt: -7})},
	{t0: L(30) - 0.35, cam: (lt) => face(455, EYE_Y, mix(1.8, 2.5, clamp(lt / 1.9))), draw: (t) => ringed(t, {expr: t > W(30, 3) - 0.15 ? 'yandere' : 'happycry', flush: 0.6, look: 0.4, tilt: mix(6, -9, ramp(t, W(30, 2), W(30, 3) + 0.2))}, {expr: 'happy', look: -1}), over: (t) => <g>{pinkV(0.55 * ramp(t, W(30, 2), W(30, 3)))}<Hearts x={840} y={780} t={t} at={L(30)} n={6} /></g>},
	{t0: E(30) + 0.12, cam: (lt) => [600, 1170, mix(1.12, 0.92, ramp(lt, 0, 1.6))], draw: (t) => { const F = pos(YU, t, 455, YY), G = pos(DN, t, 765, DY); return ringed(t, {expr: 'inlove', look: 0.6, tilt: 10, flush: 0.5, reachR: reachTo(F, 1, [596, DKY - 14])}, {expr: 'happy', look: -0.6, tilt: -9, flush: 0.3, reachL: reachTo(G, -1, [622, DKY - 24])}); }, over: (t) => <g><Hearts x={540} y={760} t={t} at={E(30) + 0.1} n={9} /></g>},
];
export const CHERTA_SHOTS = SHOTS.map((s) => s.t0);
const shotAt = (t: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k; const s = SHOTS[i]; return {s, i, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0}; };

/* ---------- subtitles: his white / blue, hers pink, key words yellow / red ---------- */
const YL = '#ffd84a', RD = '#ff5a70';
const HOT: Record<string, string> = {черту: YL, мой: RD, шутит: YL, юля: '#ff9ab0', подвинься: YL, тише: YL, локоть: YL, локтем: YL, улыбнулась: YL, специально: YL, тетрадью: YL, рюкзаком: YL, лук: YL, лука: YL, говорил: RD, партой: YL, quicvpn: YL, влюбился: RD, посмотрела: RD, группу: YL, заболел: YL, адрес: YL, ключ: RD, сделала: RD, узкой: YL, сантиметру: YL, датами: YL, сто: RD, теперь: RD, мел: YL, вокруг: YL, двоих: YL, моя: RD, покраснела: RD, нет: RD, надеялась: RD};
type SWd = {text: string; start: number; end: number; sp: string};
const PHRASES: SWd[][] = (() => { const out: SWd[][] = []; let cur: SWd[] = []; const len = () => cur.reduce((q, w) => q + w.text.length + 1, 0); WORDS.forEach(([w, a, b, sp, li], i) => { const prev = WORDS[i - 1]; if (cur.length && prev && prev[4] !== li) { out.push(cur); cur = []; } if (len() + w.length > 23) { const tail: SWd[] = []; while (cur.length > 1 && cur[cur.length - 1].text.length <= 3) tail.unshift(cur.pop()!); if (cur.length) out.push(cur); cur = tail; } cur.push({text: w.replace(/[«»]/g, '') + (/^Заступишь$/.test(w) ? ' —' : ''), start: a, end: b, sp}); if (i === WORDS.length - 1 || /[.?!:…»]$/.test(w) ) { out.push(cur); cur = []; } }); return out; })();
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.08) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	if (t > ph[ph.length - 1].end + 0.45) return null;
	return <div style={{position: 'absolute', left: 70, right: 70, top: y - 46, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px', fontFamily: COND, fontWeight: 700, fontSize: 80, lineHeight: 1.12}}>
		{ph.map((w, i) => { const key = w.text.replace(/[^А-Яа-яЁёA-Za-z]/g, '').toLowerCase(); return w.text.trim() ? <span key={i} style={{color: HOT[key] || (w.sp === 'y' ? '#ffb4c4' : w.sp === 'd' ? '#bfe0ff' : '#fff'), opacity: t >= w.start - 0.03 ? 1 : 0.55, WebkitTextStroke: '12px #1a1016', paintOrder: 'stroke fill'}}>{key === 'quicvpn' ? 'QuicVPN' : w.text.toUpperCase()}</span> : null; })}
	</div>;
};
export const Cherta: React.FC<{dbg?: boolean; mute?: boolean}> = ({dbg, mute}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	setFilm(WORDS, SPKS); setDbg(!!dbg);
	const {s: shot, i, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.02 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	return (
		<AbsoluteFill style={{background: '#f0dfc6'}}>
			<CondFont />
			{!mute && <Audio src={staticFile('love/cherta.wav')} />}
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{drawSmooth(shot, t)}</g>
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
				{shot.over?.(t, lt)}
				{dbg && <text x={40} y={70} fontSize={50} fill="#f0f">{i} t{t.toFixed(2)}</text>}
			</svg>
			<Subs t={t} y={shot.screen ? 1600 : 1470} />
		</AbsoluteFill>
	);
};
void Anger;
