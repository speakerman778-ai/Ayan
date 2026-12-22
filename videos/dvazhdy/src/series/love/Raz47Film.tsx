import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COND, CondFont, CutFlash} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {AnimeFig} from './AnimeFig';
import {CAST} from './Cast';
import data from './raz47_words.json';
import {OL} from './ZontSets';
import {Cam, FP, FigPos, Hearts, Shot, Side, Vig, Wd, clamp, drawSmooth, ramp, reachTo, setDbg, setFilm, span, stepPh} from './FigKit';
import {BedBack, BedQuilt, Bedroom47, ChairBack, Kitchen47, LAP, LaptopView, MOON, MoonBook, Mug, Omelette, QuiltGrab, Table47} from './Raz47Sets';
import {Corridor47, FileList, PhonePhotos, RoadNight, SecretDesk, SecretRoom, Shards, TallyPage} from './Raz47Sets2';
import {AdMark, StickyNote, VideoFail, VpnApp} from './Raz47Vpn';

/* «Я уже умирал 47 раз», серия 1 «Не доверяй ей». Рассказчик n, Юна u, Юки y (на записи v). Реплики нумеруются с 1, как в videos/raz47/tts/lines.txt */
export const RAZ47_SECONDS = data.total;
const TOTAL = data.total;
const LINES = (data as unknown as {lines: [string, string, number, number][]}).lines;
const WORDS = data.words as unknown as Wd[];
setFilm(WORDS, {yuki: 'y', yuna: 'u'});
const L = (n: number) => LINES[n - 1][2], E = (n: number) => LINES[n - 1][3];
/** start of word k of line n */
const W = (n: number, k: number) => { const q = WORDS.filter((w) => w[4] === n - 1); return (q[k] ?? q[q.length - 1])[1]; };
type V2 = [number, number];
const damp = (t: number, t0: number, w: number, d: number) => (t < t0 ? 0 : Math.exp(-d * (t - t0)) * Math.sin(w * (t - t0)));
const io = (t: number, a: number, b: number) => ramp(t, a, b);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const S1 = 0.25, SK = 0.26; // Юна, Юки
const eyeU = (y: number) => y - 3610 * S1, eyeK = (y: number) => y - 3610 * SK;
/** close-up: the eyes land at screen y ≈ 880 */
const face = (x: number, ey: number, z: number): Cam => [x, ey + 80 / z, z];
const push = (c: Cam, k = 0.06, d = 4) => (lt: number): Cam => [c[0], c[1], c[2] * (1 + k * Math.min(1, lt / d))];
type P = Partial<FP>;
const yk = (t: number, x: number, y: number, p: P = {}) => <Side id="yuki" x={x} y={y} t={t} {...p} />;
const yn = (t: number, x: number, y: number, p: P = {}) => <Side id="yuna" x={x} y={y} t={t} {...p} />;
const posK = (t: number, x: number, y: number, o: Partial<FigPos> = {}): FigPos => ({who: 'boy', x, y, s: SK, t, o: CAST.yuki.o, seed: 2.8, ...o});
const posU = (t: number, x: number, y: number, o: Partial<FigPos> = {}): FigPos => ({who: 'girl', x, y, s: S1, t, o: CAST.yuna.o, seed: 2.8, ...o});
const solid = (c: string, o = 1) => <rect x={-200} y={-200} width={1480} height={2320} fill={c} opacity={o} />;

/* ---------- QuicVPN ---------- */
const V0 = E(36) + 5.0, V1 = V0 + 3.3, V3 = E(45) + 0.35, V4 = E(46) + 0.3;
const SCR = {x: LAP.x, y: LAP.y, w: LAP.w, h: LAP.h};
const lapZoom = (z: number, n: React.ReactNode) => <g transform={`translate(540 850) scale(${z}) translate(-540 -850)`}><LaptopView>{n}</LaptopView></g>;

/* ---------- physics ---------- */
const HORN1 = 0.7, CRASH = Math.max(E(1) + 0.15, 3.2), WAKE = CRASH + 1.0, BASS = L(5) + 0.1, HORN2 = E(19) + 2.6, SLAM = L(22) - 0.05;
const IMPACTS: [number, number][] = [[CRASH, 2.2], [HORN2, 0.5], [HORN2 + 3.4, 1.8], [SLAM, 0.7], [BASS, 0.35], [E(44) + 0.5, 0.6]];
const quake = (t: number) => IMPACTS.reduce((a, [t0, k]) => a + k * damp(t, t0, 55, 7), 0);

/* ---------- bedroom ---------- */
const BX = 390, BW = 620, BY = 1330;
const GRAB: P = {reachL: [-330, 1090], reachR: [330, 1090], holdL: {grip: 'fist'}, holdR: {node: span((q) => <QuiltGrab L={q} />), grip: 'fist'}};
const bed = (t: number, k: React.ReactNode, u: React.ReactNode, under?: React.ReactNode) => (
	<g><Bedroom47 t={t} /><BedBack x={BX} w={BW} y={BY} />{under}{k}<BedQuilt x={BX} w={BW} y={1345} bot={1790} />{u}</g>
);
const BOOK: P['holdL'] = {node: <g transform="translate(0 60)"><MoonBook /></g>, grip: 'palm', w: 56, rot: 6};
/** Yuna on the edge of the bed */
const US = {x: 742, y: 1706};
const phoneNode = <g><rect x={-46} y={-86} width={92} height={172} rx={14} fill="#34406a" stroke={OL} strokeWidth={6} /><path d={MOON} transform="rotate(20) scale(.42)" fill="#f2e2a4" /></g>;

/* ---------- kitchen ---------- */
const KX = 740, KY = 1762, TB = 1406; // Yuki at the table
const plateAt: V2 = [690, 1388], mugAt: V2 = [530, 1346];
const kit = (t: number, uBack: React.ReactNode, k: React.ReactNode, o: {plate?: boolean; mug?: boolean; front?: React.ReactNode; table?: boolean} = {}) => (
	<g><Kitchen47 t={t} />{uBack}<ChairBack x={KX} y={1220} />{k}
		{o.table !== false && <Table47 y={TB} x={620} w={960}>{o.plate && <Omelette x={plateAt[0]} y={plateAt[1]} />}{o.mug && <g transform={`translate(${mugAt[0]} ${mugAt[1]})`}><Mug t={t} /></g>}</Table47>}{o.front}</g>
);
const sitK = (t: number, p: P) => yk(t, KX, KY, {sit: 1, sitSide: -1, shadow: false, reachL: [-330, 1250], reachR: [330, 1250], ...p});
const KEYE = eyeK(KY) + 175; // seated eye line
const HEADGRAB: P = {reachL: [-250, -330], elbowL: [-760, 260], reachR: [250, -330], elbowR: [760, 260]};
const spat = <g><path d="M -5 -10 L 5 -10 L 5 -150 L -5 -150 Z" fill="#c59c78" stroke={OL} strokeWidth={4} /><path d="M -24 -150 L 24 -150 L 20 -220 L -20 -220 Z" fill="#5a5666" stroke={OL} strokeWidth={5} strokeLinejoin="round" /></g>;

/* ---------- standing two-shot (S5) ---------- */
const PX = 660, PY = 1860, QX = 420, QY = 1850;
const soft = (t: number, k = 1) => (
	<g><defs><radialGradient id="r47soft"><stop offset="0" stopColor="#ffe9b8" stopOpacity={0.75} /><stop offset="1" stopColor="#ffd0c0" stopOpacity={0} /></radialGradient></defs>
		<ellipse cx={540} cy={880} rx={760} ry={820} fill="url(#r47soft)" opacity={k} />
		{Array.from({length: 18}).map((_, i) => { const q = (i * 0.37 + t * 0.05) % 1; return <circle key={i} cx={(i * 197) % 1080 + 20 * Math.sin(t * 0.7 + i)} cy={1500 - q * 1000} r={5 + (i % 4) * 3} fill="#fff6d8" opacity={0.55 * Math.sin(Math.PI * q) * k} />; })}</g>
);
/** a sleeve going round somebody's back, seen from behind: from the side edge to the hand */
const Embrace: React.FC<{x: number; y: number; w: number; c: string; sh: string; t: number; dy?: number}> = ({x, y, w, c, sh, t, dy = 40}) => {
	const q = 3 * Math.sin(t * 1.6);
	return (
		<g>{[-1, 1].map((d) => { const yy = y + (d > 0 ? dy : 0), hx = x - d * 8; return <g key={d}>
			<path d={`M ${x + d * w} ${yy - 34} Q ${x + d * w * 0.55} ${yy - 40 + q} ${hx + d * 40} ${yy - 24 + q} L ${hx + d * 40} ${yy + 26 + q} Q ${x + d * w * 0.55} ${yy + 24 + q} ${x + d * w} ${yy + 40} Z`} fill={c} stroke={OL} strokeWidth={5.5} strokeLinejoin="round" />
			<path d={`M ${hx + d * 58} ${yy - 20 + q} L ${hx + d * 58} ${yy + 22 + q} M ${x + d * w * 0.7} ${yy + 14} q ${-d * 14} -8 ${-d * 26} 4`} stroke={sh} strokeWidth={5} strokeLinecap="round" fill="none" />
			<path d={`M ${hx + d * 40} ${yy - 22 + q} Q ${hx + d * 10} ${yy - 34 + q} ${hx - d * 14} ${yy - 22 + q} Q ${hx - d * 28} ${yy + q} ${hx - d * 12} ${yy + 20 + q} Q ${hx + d * 14} ${yy + 30 + q} ${hx + d * 40} ${yy + 24 + q} Z`} fill="#f9dcca" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			{[-10, 2, 13].map((v) => <path key={v} d={`M ${hx - d * 20} ${yy + v + q} l ${d * 22} ${-2}`} stroke={OL} strokeWidth={3.4} strokeLinecap="round" />)}
		</g>; })}</g>
	);
};
/** flashback of another morning: the same question */
const again = (t: number, i: number) => <g>{bed(t, yk(t, 370, 1830, {expr: ['shock', 'worry', 'confused'][i % 3], look: 0.8, tilt: [-6, 4, -2][i % 3], mouth: 0.5 + 0.4 * Math.sin(t * 14), shadow: false, ...GRAB}), yn(t, 800, 1800, {expr: 'sad', look: -0.7, tilt: -6, mouth: 0.05, reachL: [-150, 1330], reachR: [150, 1330]}))}<rect x={-600} y={-300} width={2400} height={2600} fill={['#4a5a9a', '#8a5a7a', '#4a7a8a'][i % 3]} opacity={0.42} /></g>;

/* ---------- secret room ---------- */
const DX = 760, DY = 1290;
const cold = (o: number) => <rect x={-600} y={-300} width={2400} height={2600} fill="#1a2c6a" opacity={o} />;
const roomK = (t: number, p: P, x = 520, y = 1830) => <g><SecretRoom t={t} /><SecretDesk x={DX} y={DY} />{yk(t, x, y, p)}{cold(0.24)}</g>;
/** the recording */
const record = (t: number, o: {expr: string; look?: number; prog: number; tilt?: number; k?: number; reflect?: number; glitch?: number; off?: number}) => (
	<LaptopView over={<g>
		{(o.off ?? 0) > 0 && <rect x={LAP.x} y={LAP.y} width={LAP.w} height={LAP.h} fill="#0a0d1e" opacity={o.off} />}
		{(o.reflect ?? 0) > 0 && <g opacity={o.reflect}><AnimeFig who="girl" x={mix(1010, 760, io(o.reflect as number, 0, 0.6))} y={2160} s={0.4} o={CAST.yuna.o} lk={CAST.yuna.lk} t={t} expr="yandere" look={-0.5} tilt={-9} mouth={0.05} speak={false} /></g>}
	</g>}>
		<rect x={LAP.x} y={LAP.y} width={LAP.w} height={LAP.h} fill="#2c3656" /><rect x={LAP.x + 60} y={LAP.y} width={200} height={LAP.h} fill="#3a4670" /><rect x={LAP.x + 620} y={LAP.y + 60} width={240} height={500} fill="#222a48" />
		<g transform={`translate(${Math.sin(t * 2.3) * 5} ${Math.sin(t * 3.1) * 5})`}>{yk(t, 510 + (o.look ?? 0) * 10, 1870 + 3610 * 0.26 * ((o.k ?? 1.5) - 1) + (o.k ?? 1.5) * 0, {s: 0.25 * (o.k ?? 1.5), spk: 'v', expr: o.expr, look: o.look ?? 0, tilt: o.tilt ?? 3, shadow: false})}</g>
		<rect x={LAP.x} y={LAP.y} width={LAP.w} height={LAP.h} fill="#28407e" opacity={0.26} />
		{(o.glitch ?? 0) > 0 && [0, 1, 2, 3].map((i) => <rect key={i} x={LAP.x} y={LAP.y + ((i * 197 + Math.floor(t * 20) * 83) % LAP.h)} width={LAP.w} height={10 + i * 7} fill={i % 2 ? '#bfe0ff' : '#ff6a8a'} opacity={0.35 * (o.glitch as number)} />)}
		<circle cx={LAP.x + 44} cy={LAP.y + 48} r={12} fill="#ff5a5a" opacity={Math.sin(t * 6) > -0.4 ? 1 : 0.2} /><text x={LAP.x + 68} y={LAP.y + 62} fontFamily={COND} fontWeight={700} fontSize={38} fill="#eaf2ff">ЗАПИСЬ 47</text>
		<rect x={LAP.x + 30} y={LAP.y + LAP.h - 40} width={LAP.w - 60} height={8} rx={4} fill="#8a9cc8" opacity={0.6} /><rect x={LAP.x + 30} y={LAP.y + LAP.h - 40} width={(LAP.w - 60) * o.prog} height={8} rx={4} fill="#ff5a5a" /><circle cx={LAP.x + 30 + (LAP.w - 60) * o.prog} cy={LAP.y + LAP.h - 36} r={13} fill="#ff5a5a" />
	</LaptopView>
);
const PLAY = L(37) - 0.7, prog = (t: number) => clamp((t - PLAY) / (E(41) + 0.5 - PLAY));
/** Yuki in front of the screen, blue light from below */
const watch = (t: number, p: P) => <g><SecretRoom t={t} />{yk(t, 540, 1830, {shadow: false, ...p})}<defs><linearGradient id="r47wl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#a8dcff" stopOpacity={0.6} /><stop offset="0.6" stopColor="#6aa8f0" stopOpacity={0.12} /><stop offset="1" stopColor="#0c1238" stopOpacity={0.45} /></linearGradient></defs><rect x={-600} y={500} width={2400} height={1100} fill="url(#r47wl)" /></g>;
/** Yuna in the dark doorway behind him */
const doorway = (t: number, u: React.ReactNode) => <g><rect x={-600} y={-300} width={2400} height={2600} fill="#1a2146" /><rect x={250} y={420} width={580} height={1500} fill="#2c3666" stroke={OL} strokeWidth={10} /><rect x={210} y={380} width={660} height={1540} fill="none" stroke="#4a5690" strokeWidth={34} /><rect x={190} y={360} width={700} height={1560} fill="none" stroke={OL} strokeWidth={8} /><ellipse cx={540} cy={1100} rx={420} ry={700} fill="#8ac0ff" opacity={0.18} />{u}{cold(0.2)}</g>;

/* ---------- the time loop insert ---------- */
const LoopClock: React.FC<{t: number; a: number}> = ({t, a}) => {
	const q = t - a, back = -kf(q, [[0, 0], [0.8, 0], [4.6, 1, 'io']]) * 720 * 2;
	return (
		<g>
			<rect width={1080} height={1920} fill="#1c2450" />{Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 419) % 1920} r={2 + (i % 3) * 2} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 1.5 + i))} />)}
			{[0, 1, 2].map((i) => <path key={i} d={`M ${540 + 470 + i * 26} 960 A ${470 + i * 26} ${470 + i * 26} 0 1 0 540 ${960 + 470 + i * 26}`} transform={`rotate(${back * 0.4 - i * 40} 540 960)`} stroke={['#f2e2a4', '#8ac0ff', '#ff9ab8'][i]} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} strokeDasharray="60 26" />)}
			<circle cx={540} cy={960} r={400} fill="#fffaf0" stroke={OL} strokeWidth={14} /><circle cx={540} cy={960} r={362} fill="none" stroke="#c4cde2" strokeWidth={7} />
			{Array.from({length: 12}).map((_, i) => <path key={i} d={MOON} transform={`translate(${540 + 306 * Math.sin((i * Math.PI) / 6)} ${960 - 306 * Math.cos((i * Math.PI) / 6)}) rotate(${i * 30}) scale(${i % 3 ? 0.36 : 0.62})`} fill={i % 3 ? '#8a9cc4' : '#34406a'} />)}
			<g transform={`rotate(${back / 12 + 30} 540 960)`}><rect x={526} y={760} width={28} height={220} rx={14} fill="#34406a" stroke={OL} strokeWidth={6} /></g><g transform={`rotate(${back} 540 960)`}><rect x={531} y={670} width={18} height={310} rx={9} fill="#c8485e" stroke={OL} strokeWidth={6} /></g><circle cx={540} cy={960} r={26} fill="#f2e2a4" stroke={OL} strokeWidth={7} />
			<g transform="translate(540 1180)"><rect x={-150} y={-44} width={300} height={88} rx={18} fill="#34406a" stroke={OL} strokeWidth={6} /><text y={20} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#ffd84a">{q < 1.4 ? 'СЕГОДНЯ' : q < 3.4 ? '−24 ЧАСА' : 'СНОВА УТРО'}</text></g>
		</g>
	);
};
const Tear: React.FC<{x: number; y: number; t: number; at: number}> = ({x, y, t, at: a}) => { if (t < a) return null; const k = clamp((t - a) / 2.2), yy = y + k * k * 74; return <g opacity={k > 0.96 ? 0 : 1}><path d={`M ${x} ${y} L ${x + 2} ${yy}`} stroke="#bfe6ff" strokeWidth={5} opacity={0.7} strokeLinecap="round" /><path d={`M ${x + 2} ${yy - 14} q 10 14 0 20 q -10 -6 0 -20 Z`} fill="#d8f0ff" stroke={OL} strokeWidth={2.4} /></g>; };
const PhoneShot = L(11) + 1.0;

const SHOTS: Shot[] = [
	/* ===== 1. 0:00–0:20 ===== */
	{t0: 0, screen: true, noFlash: true, cam: [540, 960, 1], draw: (t) => <g>{solid('#000')}{t > HORN1 + 0.5 && <g opacity={io(t, HORN1 + 0.5, HORN1 + 1.0)}><RoadNight t={t} k={io(t, HORN1 + 0.5, CRASH)} /></g>}{solid('#fff', 0.95 * kf(t, [[CRASH - 0.35, 0], [CRASH, 1]]))}</g>},
	{t0: CRASH, screen: true, noFlash: true, cam: [540, 960, 1], draw: (t) => <g>{solid('#000')}{t < CRASH + 0.45 && <g opacity={kf(t, [[CRASH, 1], [CRASH + 0.45, 0]])}><Shards k={(t - CRASH) * 2.4} /></g>}</g>},
	// the gasp: sits up in bed
	{t0: WAKE, cam: (lt) => [430, 1060, kf(lt, [[0, 1.42], [1.8, 1.34, 'io']])], draw: (t) => { const u = kf(t, [[WAKE + 0.05, 0], [WAKE + 0.4, 1, 'out']]); return bed(t, yk(t, 370, mix(2170, 1812, u), {expr: 'shock', mouth: 0.35 + 0.35 * Math.abs(Math.sin((t - WAKE) * 5)), tilt: -4 + 6 * Math.sin((t - WAKE) * 5) * (1 - u * 0.5), look: 0, lean: -2 * u, shadow: false, ...(u > 0.6 ? GRAB : {reachL: [-420, 1500], reachR: [420, 1500]})}), yn(t, 800, 1800, {expr: 'tender', look: -0.9, tilt: -13, lean: -9, mouth: 0.05, reachL: [-160, 1340], reachR: [120, 1340]})); }},
	{t0: L(2) - 0.15, cam: push(face(700, eyeU(1800) + 20, 1.75)), draw: (t) => bed(t, null, yn(t, 800, 1800, {expr: 'tender', look: -0.8, tilt: -12 + 2 * Math.sin(t * 2), lean: -8, reachL: [-160, 1340], reachR: [120, 1340]}))},
	{t0: L(3) - 0.2, cam: (lt) => [470, 1000, kf(lt, [[0, 1.35], [0.25, 1.5, 'out']])], draw: (t) => bed(t, yk(t, mix(400, 330, io(t, L(3) - 0.2, L(3) + 0.15)), 1808, {expr: 'shock', look: 0.95, tilt: -9, lean: -6, shadow: false, ...GRAB}), yn(t, 800, 1800, {expr: 'tender', look: -0.8, tilt: -10, lean: -6, reachL: [-160, 1340], reachR: [120, 1340]}))},
	// the smile fades, eyes close, sigh
	{t0: E(3) + 0.45, cam: push(face(760, eyeU(1800), 1.85), 0.1, 5), draw: (t) => { const a = E(3) + 0.45, s = t - a; return bed(t, null, yn(t, 800, 1800, {expr: s < 0.8 ? 'tender' : s < 1.5 ? 'sad' : 'doom', look: -0.5, tilt: mix(-10, -3, io(s, 0.6, 1.8)), lean: mix(-5, 0, io(s, 0.6, 1.8)), reachL: [-160, 1340], reachR: [160, 1340]})); }},
	// takes the notebook from the bedside table
	{t0: E(4) + 0.3, cam: push([700, 1090, 1.3], 0.08, 3), draw: (t) => { const a = E(4) + 0.3, s = t - a, got = s > 0.7, q = io(s, 0.7, 1.3); const H = reachTo(posU(t, 800, 1800), 1, [958, 1222]); return bed(t, yk(t, 335, 1808, {expr: 'confused', look: 0.9, tilt: -4, shadow: false, ...GRAB}), <g>{!got && <g transform="translate(958 1244) rotate(4)"><MoonBook s={0.95} /></g>}{yn(t, 800, 1800, {expr: 'bored', look: got ? -0.2 : 0.9, tilt: got ? 4 : 7, reachL: q > 0.4 ? [-60, 1130] : [-160, 1340], reachR: [mix(H[0], 130, q), mix(H[1], 1120, q)], holdR: got ? {node: <g transform="translate(-10 60)"><MoonBook /></g>, grip: 'palm', w: 56, rot: -6} : undefined})}</g>); }},
	{t0: E(4) + 2.1, screen: true, cam: [540, 960, 1], draw: (t) => { const a = E(4) + 2.1, s = t - a; const z = kf(s, [[0, 1], [1.4, 1.08, 'io'], [3, 1.22, 'io']]); return <g transform={`translate(540 1100) scale(${z}) translate(-540 -1100)`}><TallyPage k={kf(s, [[0.35, 0.001], [0.75, 1, 'io'], [1.3, 1], [1.9, 3.4, 'io']])} /></g>; }},
	{t0: L(5) - 0.15, cam: push([560, 1010, 1.28], 0.08, 3), draw: (t) => bed(t, yk(t, 350, 1808, {expr: 'shock', look: 0.9, tilt: -6, lean: -4, shadow: false, ...GRAB}), yn(t, 800, 1800, {expr: 'sad', look: -0.7, tilt: -7, lean: -5, reachL: [-230, 1130], reachR: [130, 1330], holdL: BOOK}))},
	/* ===== 2. 0:20–0:55 ===== */
	{t0: E(5) + 1.0, cam: (lt) => [kf(lt, [[0, 220], [2.4, 700, 'io']]), 830, 1.18], draw: (t) => bed(t, yk(t, 370, 1808, {expr: 'confused', look: Math.sin((t - E(5)) * 1.8) * 1.2, tilt: Math.sin((t - E(5)) * 1.8) * 6, shadow: false, ...GRAB}), null)},
	{t0: L(6) - 0.1, cam: push(face(390, eyeK(1808), 1.75)), draw: (t) => bed(t, yk(t, 370, 1808, {expr: t > W(6, 5) - 0.1 ? 'scream' : 'confused', look: t > W(6, 5) - 0.1 ? 0.8 : 0.4, tilt: t > W(6, 5) ? 6 : -5, shadow: false, ...GRAB}), null)},
	{t0: E(6) + 0.25, cam: push([600, 1020, 1.22]), draw: (t) => { const a = E(6) + 0.25, k = io(t, a + 0.1, a + 0.9); return bed(t, yk(t, 340, 1830, {expr: t > L(8) - 0.1 ? 'scream' : 'confused', look: 0.9, tilt: t > L(8) - 0.1 ? 5 : -4, shadow: false, ...GRAB}), yn(t, mix(810, US.x, k), mix(1800, US.y, k), {sit: k, sitSide: 1, expr: 'calm', look: -0.8, tilt: -4, shadow: false, reachL: [-90, 1380], reachR: [110, 1390]})); }},
	{t0: L(9) - 0.15, cam: push(face(US.x - 20, eyeU(US.y) + 176, 1.75), 0.08, 6), draw: (t) => bed(t, null, yn(t, US.x, US.y, {sit: 1, sitSide: 1, shadow: false, expr: t > W(9, 6) ? 'tender' : 'calm', look: -0.8, tilt: -5 + 3 * Math.sin(t * 1.6), reachL: t < W(9, 3) ? [40, 900] : [-90, 1380], reachR: [110, 1390]}))},
	{t0: L(10) - 0.12, cam: (lt) => [420, 1000, kf(lt, [[0, 1.4], [0.3, 1.55, 'out'], [4, 1.62]])], draw: (t) => { const w = Math.sin((t - L(10)) * 7) * 60; return bed(t, yk(t, 350, 1822, {expr: 'scream', look: 0.6, tilt: 7 * Math.sin((t - L(10)) * 6), shadow: false, reachL: [-470 + w, 760], elbowL: [-640, 1180], reachR: [470 + w, 760], elbowR: [640, 1180]}), yn(t, US.x, US.y, {sit: 1, sitSide: 1, shadow: false, expr: 'bored', look: -0.9, tilt: -3, mouth: 0.02, reachL: [-90, 1380], reachR: [110, 1390]})); }},
	{t0: L(11) - 0.3, cam: push([600, 1030, 1.34]), draw: (t) => { const k = io(t, L(11) - 0.2, L(11) + 0.3); return bed(t, yk(t, 340, 1830, {expr: 'confused', look: 0.9, tilt: 3, shadow: false, ...GRAB}), yn(t, US.x, US.y, {sit: 1, sitSide: 1, shadow: false, expr: 'cocky', look: -0.9, tilt: -6, reachL: [mix(-90, -430, k), mix(1380, 860, k)], reachR: [110, 1390], holdL: {node: phoneNode, grip: 'palm', w: 46, rot: -8}})); }},
	{t0: PhoneShot, screen: true, cam: [540, 960, 1], draw: (t) => { const s = t - PhoneShot, d = Math.max(3, L(12) - 0.5 - PhoneShot); return <g><rect width={1080} height={1920} fill="#5f76a8" />{Array.from({length: 20}).map((_, i) => <path key={i} d={MOON} transform={`translate(${(i * 311) % 1080} ${(i * 487) % 1920}) rotate(${i * 40}) scale(.7)`} fill="#7d92c0" />)}<g transform={`translate(0 ${10 * Math.sin(s * 1.3)}) rotate(${1.4 * Math.sin(s)} 540 960)`}><PhonePhotos p={clamp(s / d) * 3.55} t={t} /></g></g>; }},
	{t0: L(12) - 0.5, cam: (lt) => [370, 1000, kf(lt, [[0, 1.5], [2.4, 1.85, 'io']])], draw: (t) => { const k = io(t, L(12) - 0.5, L(12) - 0.05); return bed(t, yk(t, 370, 1822, {expr: 'shock', look: 0.2, tilt: 5 * k, lean: 0, shadow: false, reachL: [mix(-200, -130, k), mix(1000, 700, k)], elbowL: [-600, 1130], reachR: [mix(200, 130, k), mix(1000, 700, k)], elbowR: [600, 1130], holdL: {grip: 'palm', w: 46}, holdR: {node: ({other}) => <g transform={`translate(${other[0] / 2} ${other[1] / 2})`}>{phoneNode}</g>, grip: 'palm', w: 0}}), null); }},
	{t0: L(13) - 0.25, cam: push([590, 1010, 1.4]), draw: (t) => bed(t, yk(t, 340, 1830, {expr: 'sideeye', look: 0.3, tilt: -4, shadow: false, ...GRAB}), yn(t, US.x, US.y, {sit: 1, sitSide: 1, shadow: false, expr: t > E(13) ? 'happy' : 'cocky', look: -0.8, tilt: -9 + 3 * Math.sin(t * 4), reachL: [-90, 1380], reachR: t > L(13) + 0.3 ? [60, 420] : [110, 1390], elbowR: [420, 980]}))},
	/* ===== 3. 0:55–1:30 kitchen ===== */
	{t0: L(14) - 2.0, cam: (lt) => [mix(420, 500, io(lt, 0, 5)), 1060, 1.06], draw: (t) => { const q = Math.sin(t * 5); return kit(t, yn(t, 250, 1690, {expr: 'happy', look: -0.6, tilt: 4 * Math.sin(t * 2.5), lean: 1.5 * Math.sin(t * 2.5), mouth: 0.05, reachL: [-370 + 30 * q, 1230], reachR: [150, 1330], holdL: {node: spat, grip: 'fist', rot: 262 + 12 * q}}), sitK(t, {expr: 'calm', look: -0.9, tilt: -4, mouth: 0.02})); }},
	{t0: W(14, 5) - 0.1, cam: push(face(KX - 20, KEYE, 1.75), 0.08, 5), draw: (t) => kit(t, null, sitK(t, {expr: 'confused', look: -0.9, tilt: -7 + 2 * Math.sin(t * 1.3), mouth: 0.02, reachL: [-160, 420], elbowL: [-430, 1080]}))},
	{t0: W(14, 11) - 0.1, cam: push([300, 900, 1.55], 0.08, 5), draw: (t) => { const q = Math.sin(t * 5); return kit(t, yn(t, 250, 1690, {expr: Math.sin(t * 1.2) > 0 ? 'calm' : 'tender', look: 0.8, tilt: 7, lean: 1.5 * Math.sin(t * 2.5), mouth: 0.02, reachL: [-370 + 30 * q, 1230], reachR: [150, 1330], holdL: {node: spat, grip: 'fist', rot: 262 + 12 * q}}), null); }},
	// the plate
	{t0: L(15) - 1.3, cam: push([560, 1060, 1.22], 0.07, 4), draw: (t) => { const a = L(15) - 1.3, k = io(t, a, a + 0.9), d = io(t, a + 0.9, a + 1.4), done = t > a + 1.42, x = mix(150, 440, k), P0: V2 = [x + 40, 1190], P1: V2 = [plateAt[0] - 118, plateAt[1] - 16]; const q: V2 = [mix(P0[0], P1[0], d), mix(P0[1], P1[1], d)]; const U = posU(t, x, 1800, {lean: 6 * d}); return kit(t, yn(t, x, 1800, {walk: stepPh(t, a, a + 0.9), expr: 'tender', look: 0.8, tilt: 8, lean: 6 * d, reachR: done ? [mix(320, 190, io(t, a + 1.45, a + 1.9)), 1300] : reachTo(U, 1, q), reachL: [-200, 1360]}), sitK(t, {expr: 'innocent', look: -0.5, tilt: -3, mouth: 0.05}), {plate: done, front: done ? null : <Omelette x={q[0] + 118} y={q[1] + 16} />}); }},
	{t0: L(16) - 0.15, cam: push(face(KX, KEYE, 1.8)), draw: (t) => kit(t, null, sitK(t, {expr: 'shock', look: t < L(16) + 0.4 ? 0 : -0.9, tilt: -5}), {plate: true})},
	{t0: L(17) - 0.5, cam: push([540, 1060, 1.35], 0.06, 3), draw: (t) => { const a = L(17) - 0.5, d = io(t, a, a + 0.7), done = t > a + 0.72, q: V2 = [mix(560, mugAt[0], d), mix(1180, mugAt[1], d)]; const U = posU(t, 440, 1822, {lean: 4}); return kit(t, yn(t, 440, 1822, {expr: 'tender', look: 0.8, tilt: 6, lean: 4, reachR: done ? [190, 1300] : reachTo(U, 1, [q[0] + 40, q[1]]), reachL: [-200, 1360]}), sitK(t, {expr: 'confused', look: -0.4, tilt: 4, mouth: 0.02}), {plate: true, mug: done, front: done ? null : <g transform={`translate(${q[0]} ${q[1]})`}><Mug t={t} /></g>}); }},
	{t0: L(18) - 0.7, cam: push([600, 990, 1.42], 0.1, 4), draw: (t) => { const k = io(t, L(18) - 0.7, L(18) - 0.1), x = mix(440, 500, k); return kit(t, yn(t, x, 1822, {expr: 'cocky', look: 0.9, tilt: mix(6, 13, k), lean: mix(4, 9, k), reachR: reachTo(posU(t, x, 1822, {lean: mix(4, 9, k)}), 1, [610, 1346]), reachL: [-170, 1290]}), sitK(t, {expr: k > 0.7 ? 'blush' : 'innocent', flush: 0.5 * k, look: -0.5, tilt: 4 * k, lean: 3 * k, mouth: 0.02}), {plate: true, mug: true}); }},
	{t0: L(19) - 0.12, cam: (lt) => { const c = face(KX, KEYE, 1.75); return [c[0], c[1], kf(lt, [[0, 1.65], [0.25, 1.85, 'out']])]; }, draw: (t) => kit(t, null, sitK(t, {expr: 'shy', flush: 0.8, look: 0.9, tilt: 6 * Math.sin((t - L(19)) * 7), reachL: [-420, 700], elbowL: [-620, 1150], reachR: [420, 700], elbowR: [620, 1150]}), {plate: true, mug: true}), over: (t) => <Hearts x={860} y={860} t={t} at={L(19) + 0.3} n={3} />},
	{t0: E(19) + 0.35, cam: push(face(440, eyeU(1822), 1.7)), draw: (t) => kit(t, yn(t, 440, 1822, {expr: 'happy', look: 0.6, tilt: 6 + 4 * Math.sin(t * 6), lean: 1.5 * Math.sin(t * 6), mouth: 0.25 + 0.2 * Math.abs(Math.sin(t * 9)), reachR: [60, 420], elbowR: [420, 980], reachL: [-170, 1290]}), null, {plate: true, mug: true})},
	// the horn
	{t0: HORN2 - 0.5, cam: (lt) => [620, 1000, kf(lt, [[0, 1.35], [0.5, 1.38], [0.65, 1.6, 'out']])], draw: (t) => { const h = t > HORN2 + 0.05; return kit(t, yn(t, 440, 1822, {expr: h ? 'shock' : 'happy', look: 0.7, tilt: 4, reachL: [-170, 1290], reachR: [170, 1290], mouth: 0.05}), sitK(t, {expr: h ? 'panic' : 'calm', look: h ? 0.9 : -0.4, tilt: h ? -8 : 0, lean: h ? 4 : 0, mouth: h ? 0.4 : 0.02}), {plate: true, mug: true}); }},
	{t0: HORN2 + 0.7, screen: true, cam: [540, 960, 1], draw: (t) => <RoadNight t={t} k={0.1 + 0.2 * (t - HORN2 - 0.7)} />},
	{t0: HORN2 + 1.6, cam: push(face(KX, KEYE, 2.0), 0.15, 0.6), draw: (t) => <g>{kit(t, null, sitK(t, {expr: 'panic', tilt: 5, mouth: 0.4, ...HEADGRAB}), {})}<rect x={-600} y={-300} width={2400} height={2600} fill="#3a2a6a" opacity={0.35} /></g>},
	{t0: HORN2 + 2.1, screen: true, cam: [540, 960, 1], draw: (t) => <g><RoadNight t={t} k={0.3 + (t - HORN2 - 2.1) * 0.9} />{solid('#fffbe0', io(t, HORN2 + 2.4, HORN2 + 2.75) * 0.9)}</g>},
	{t0: HORN2 + 2.75, cam: [540, 880, 1.9], draw: (t) => <g><RoadNight t={t} k={0.02} />{yn(t, 540, 1782, {expr: 'cry', tilt: 6 * Math.sin(t * 9), mouth: 0.9, reachL: [-520, 500], elbowL: [-660, 1100], reachR: [520, 500], elbowR: [660, 1100], shadow: false})}<rect x={-200} y={-200} width={1500} height={2400} fill="#1c2460" opacity={0.3} /></g>},
	{t0: HORN2 + 3.4, screen: true, cam: [540, 960, 1], draw: (t) => <g>{solid('#101430')}<Shards k={(t - HORN2 - 3.4) * 0.9} /></g>},
	{t0: HORN2 + 4.0, cam: (lt) => { const c = face(KX, KEYE, 1.7); return [c[0] + 5 * Math.sin(lt * 23), c[1], mix(1.95, 1.55, io(lt, 0, 2))]; }, draw: (t) => kit(t, yn(t, 440, 1822, {expr: 'worry', look: 0.9, tilt: 6, reachL: [-170, 1290], reachR: [170, 1290], mouth: 0.05}), sitK(t, {expr: 'cringe', tilt: 8 * Math.sin(t * 3), lean: 3, mouth: 0.25 + 0.2 * Math.sin(t * 8), ...HEADGRAB}), {plate: true, mug: true})},
	/* ===== 4. 1:30–2:05 ===== */
	{t0: L(20) - 0.35, cam: push([610, 1010, 1.4]), draw: (t) => { const k = io(t, L(20) - 0.35, L(20) + 0.2), x = mix(330, 430, k); return kit(t, yn(t, x, 1822, {walk: stepPh(t, L(20) - 0.35, L(20) + 0.2, 4), expr: 'worry', look: 0.9, tilt: 10, lean: 6 * k, reachR: k > 0.8 ? reachTo(posU(t, x, 1822, {lean: 6 * k}), 1, [KX - 130, 1190]) : [260, 900], reachL: [-170, 1290]}), sitK(t, {expr: 'cringe', look: -0.2, tilt: 6, mouth: 0.2, ...HEADGRAB}), {plate: true, mug: true}); }},
	{t0: L(21) - 0.15, cam: push(face(KX, KEYE, 1.85), 0.12, 4), draw: (t) => <g>{kit(t, null, sitK(t, {expr: 'panic', look: Math.sin(t * 5) * 0.4, tilt: 5 * Math.sin(t * 2.2), ...HEADGRAB}), {plate: true, mug: true})}</g>, over: (t) => { const w = t > W(21, 2) ? 2 : t > W(21, 1) ? 1 : 0, q = t - W(21, w), o = 0.5 * Math.max(0, Math.sin(Math.min(1, q / 0.8) * Math.PI)); return <g opacity={o}>{w < 2 ? <RoadNight t={t} k={w ? 0.1 : 0.6} /> : <Shards k={0.4 + q * 0.3} />}</g>; }},
	{t0: L(22) - 0.12, cam: (lt) => [KX - 60, KEYE + 110, kf(lt, [[0, 1.35], [0.2, 1.62, 'out'], [3, 1.72]])], draw: (t) => kit(t, yn(t, 440, 1822, {expr: 'shock', look: 0.8, tilt: -4, lean: -3, reachL: [-170, 1290], reachR: [170, 1290], mouth: 0.05}), sitK(t, {expr: 'angry', look: -0.8, tilt: -6 + 4 * Math.sin(t * 6), lean: -4, reachL: [-330, 1240], reachR: [330, 1240]}), {plate: true, mug: true})},
	// several seconds of silence, only the rain
	{t0: E(22) + 0.4, cam: push([550, 700, 1.75], 0.12, 5), draw: (t) => kit(t, null, null, {plate: true, mug: true})},
	{t0: E(22) + 2.3, cam: push(face(440, eyeU(1822), 1.8), 0.14, 6), draw: (t) => { const a = E(22) + 2.3; return kit(t, yn(t, 440, 1822, {expr: t < a + 0.9 ? 'sad' : t < L(23) - 0.3 ? 'doom' : 'sad', look: t > L(23) - 0.3 ? 0.8 : 0, tilt: t < L(23) - 0.3 ? 9 : 3, reachL: [-70, 1240], reachR: [70, 1240]}), null, {plate: true, mug: true}); }},
	{t0: L(24) - 0.4, cam: (lt) => { const c = face(KX, KEYE, 1.6); return [c[0], c[1], kf(lt, [[0, 1.55], [2, 1.95, 'io']])]; }, draw: (t) => kit(t, null, sitK(t, {expr: 'stunned', look: -0.6, tilt: -3}), {plate: true, mug: true})},
	{t0: L(25) - 0.15, cam: push([470, 1000, 1.5], 0.06, 3), draw: (t) => kit(t, yn(t, 440, 1822, {expr: 'sad', look: 0.7, tilt: 5, reachL: [-70, 1240], reachR: [70, 1240]}), sitK(t, {expr: 'stunned', look: -0.8, tilt: -3, mouth: 0.02}), {plate: true, mug: true})},
	{t0: W(25, 3) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => <LoopClock t={t} a={W(25, 3) - 0.1} />},
	{t0: W(25, 10) - 0.15, cam: push(face(450, eyeU(1822), 1.75), 0.12, 4), draw: (t) => kit(t, yn(t, 440, 1822, {expr: t > W(25, 14) - 0.1 ? 'teary' : 'sad', look: 0.8, tilt: t > W(25, 14) ? -3 : 6, reachL: [-170, 1290], reachR: t > W(25, 14) - 0.2 ? [40, 900] : [170, 1290]}), null, {plate: true, mug: true})},
	{t0: L(26) - 0.15, cam: push(face(KX, KEYE, 1.7), 0.14, 4), draw: (t) => kit(t, null, sitK(t, {expr: 'dread', look: -0.6, tilt: -5 + 2 * Math.sin(t * 2), reachL: [-130, 640], elbowL: [-520, 1130]}), {plate: true, mug: true})},
	{t0: L(27) - 0.25, cam: push(face(450, eyeU(1822), 2.0), 0.08, 3), draw: (t) => kit(t, yn(t, 440, 1822, {expr: 'teary', look: 0.6, tilt: t > L(27) ? 5 : 0, reachL: [-70, 1240], reachR: [70, 1240]}), null, {plate: true, mug: true}), over: undefined},
	{t0: L(28) - 0.12, cam: push(face(450, eyeU(1822), 1.9), 0.14, 4), draw: (t) => kit(t, <g>{yn(t, 440, 1822, {expr: 'teary', look: 0.4, tilt: 4 + 1.6 * Math.sin(t * 13), lean: 0.4 * Math.sin(t * 13), reachL: [-70, 1240], reachR: [70, 1240]})}<Tear x={411} y={eyeU(1822) + 22} t={t} at={L(28) + 0.5} /></g>, null, {plate: true, mug: true})},
	{t0: E(28) + 0.25, cam: push(face(KX, KEYE, 1.7), 0.12, 3), draw: (t) => kit(t, null, sitK(t, {expr: 'sad', look: -0.8, tilt: -6, mouth: 0.02}), {plate: true, mug: true})},
	/* ===== 5. 2:05–2:35 ===== */
	// he stands beside her and takes her hand
	{t0: L(29) - 1.3, cam: push([545, 1080, 1.3], 0.1, 4), draw: (t) => { const k = io(t, L(29) - 1.1, L(29) - 0.3), P0: V2 = [548, 1372], ux = 385, kx = mix(PX + 110, 716, k); const Kp = posK(t, kx, PY, {lean: -2 * k}); return kit(t, null, null, {table: false, front: <g>{yk(t, kx, PY, {expr: 'sad', look: -0.9, tilt: -6, lean: -2 * k, walk: stepPh(t, L(29) - 1.3, L(29) - 0.5), reachL: k > 0.05 ? reachTo(Kp, -1, [mix(620, P0[0] + 14, k), mix(1420, P0[1] - 6, k)]) : undefined, elbowL: [-420, 1010]})}{yn(t, ux, QY, {expr: 'teary', look: k > 0.7 ? 0.9 : 0, tilt: 5, mouth: t > L(29) - 0.4 ? 0.03 : 0.1, reachL: [-150, 1320], reachR: reachTo(posU(t, ux, QY), 1, P0), elbowR: [440, 1010]})}</g>}); }},
	{t0: L(30) - 0.15, cam: push(face(QX, eyeU(QY), 1.8), 0.1, 3), draw: (t) => kit(t, null, null, {table: false, front: yn(t, QX, QY, {expr: 'sad', look: 0.6, tilt: 6, reachL: [-150, 1320], reachR: [300, 1380]})})},
	...[0, 1, 2].map((i): Shot => ({t0: mix(W(30, 3), W(30, 15), i / 3) - 0.1, cam: push([430 + i * 30, 1010, 1.4 + i * 0.12], 0.08, 2), draw: (t) => again(t, i)})),
	{t0: W(30, 15) - 0.1, cam: push(face(QX, eyeU(QY), 1.85), 0.1, 3), draw: (t) => kit(t, null, null, {table: false, front: <g>{yn(t, QX, QY, {expr: 'teary', look: 0.7, tilt: -3, reachL: [-150, 1320], reachR: [300, 1380]})}<Tear x={391} y={eyeU(QY) + 22} t={t} at={W(30, 15) + 0.2} /></g>})},
	{t0: L(31) - 0.2, cam: push(face(PX, eyeK(PY), 1.75), 0.1, 4), draw: (t) => kit(t, null, null, {table: false, front: yk(t, PX, PY, {expr: t > W(31, 1) ? 'sad' : 'teary', look: -0.7, tilt: -7 + 2 * Math.sin(t * 1.7)})})},
	// the hug: her face over his shoulder, her arms on his back; then the other side
	{t0: E(31) + 0.3, cam: (lt) => [mix(560, 520, io(lt, 0, 2)), 1060, mix(1.42, 1.6, io(lt, 0, 2))], draw: (t) => { const a = E(31) + 0.3, k = io(t, a, a + 0.5), s = Math.sin(t * 1.4) * 5; return <g><Kitchen47 t={t} />{soft(t, 0.7 * k)}{yn(t, mix(400, 462, k) + s, 1826, {expr: k > 0.8 ? 'kiss' : 'shock', look: 0.4, tilt: 12 * k, mouth: 0.03, reachL: [-330, 900], reachR: [330, 900]})}<Side id="yuki" x={mix(720, 610, k) + s} y={1884} t={t} back look={0} tilt={-7 * k} reachL={[-430, 1010]} reachR={[430, 1010]} />{k > 0.6 && <g opacity={clamp((k - 0.6) / 0.35)}><Embrace x={606 + s} y={1240} w={100} c={CAST.yuna.o.top} sh={CAST.yuna.o.topSh} t={t} /></g>}</g>; }},
	{t0: E(31) + 1.9, cam: push([560, 1040, 1.6], 0.08, 3), draw: (t) => { const s = Math.sin(t * 1.4) * 5; return <g><Kitchen47 t={t} />{soft(t, 0.8)}{yk(t, 620 + s, 1850, {expr: 'tender', look: -0.4, tilt: -11, flush: 0.25, mouth: 0.03, reachL: [-330, 900], reachR: [330, 900]})}<Side id="yuna" x={490 + s} y={1842} t={t} back look={0} tilt={7} reachL={[-360, 900]} reachR={[360, 900]} /><Embrace x={494 + s} y={1262} w={92} c={CAST.yuki.o.top} sh={CAST.yuki.o.topSh} t={t} dy={64} /></g>; }},
	{t0: L(32) - 0.3, cam: push([545, 1010, 1.62], 0.1, 4), draw: (t) => <g><Kitchen47 t={t} />{soft(t)}{yn(t, 420, QY, {expr: 'tender', look: 0.8, tilt: 8, reachL: [-150, 1320], reachR: reachTo(posU(t, 420, QY), 1, [540, 1320])})}{yk(t, 660, PY, {expr: 'blush', flush: 0.5, look: t > E(32) ? 0.5 : -0.6, tilt: t > E(32) + 0.35 ? -4 + 9 * Math.sin((t - E(32) - 0.35) * 7) * Math.exp(-(t - E(32) - 0.35) * 1.6) : -4, mouth: 0.03, reachL: reachTo(posK(t, 660, PY), -1, [546, 1312])})}</g>},
	// the kiss: the camera glides round them, his head covers the touch, her eyes are closed
	{t0: E(32) + 1.5, cam: (lt) => [mix(470, 610, io(lt, 0, 3.8)), 960, mix(1.7, 2.05, io(lt, 0, 3.6))], draw: (t, lt) => { const k = io(lt, 0.2, 1.1), px = mix(-70, 70, io(lt, 0, 3.8)), w = Math.sin(t * 1.2) * 3; return <g><g transform={`translate(${-px * 1.2} 0)`}><Kitchen47 t={t} /></g>{soft(t, 1.1)}{yn(t, mix(430, 476, k) + w - px * 0.12, mix(1850, 1836, k), {expr: 'kiss', flush: 0.35, look: 0.3, tilt: mix(4, 9, k), mouth: 0.02, reachL: [-330, 760], reachR: [330, 760]})}<Side id="yuki" x={mix(700, 640, k) + w + px * 0.2} y={1888} t={t} back tilt={mix(-3, -16, k)} lean={-2 * k} reachL={[-380, 1000]} reachR={[380, 1000]} />{k > 0.5 && <g opacity={clamp((k - 0.5) / 0.4)}><Embrace x={640 + w + px * 0.2} y={1200} w={98} c={CAST.yuna.o.top} sh={CAST.yuna.o.topSh} t={t} /></g>}</g>; }, over: (t) => <Hearts x={110} y={960} t={t} at={E(32) + 2.6} n={5} />},
	{t0: L(33) - 0.4, cam: push([540, 1000, 1.6], 0.08, 4), draw: (t) => <g><Kitchen47 t={t} />{soft(t, 0.8)}{yk(t, 660, PY, {expr: 'shy', flush: 0.9, look: -0.4, tilt: 5, mouth: 0.02, reachL: [-200, 1420]})}{yn(t, 420, QY, {expr: t > L(33) + 0.2 ? 'tender' : 'blush', flush: 0.2, look: 0.8, tilt: 9, reachL: [-150, 1320], reachR: t > L(33) + 0.2 ? reachTo(posU(t, 420, QY), 1, [612, eyeK(PY) + 62]) : [160, 1300]})}</g>},
	{t0: L(34) - 0.12, cam: (lt) => { const c = face(PX, eyeK(PY), 1.7); return [c[0], c[1], kf(lt, [[0, 1.6], [0.25, 1.9, 'out']])]; }, draw: (t) => <g><Kitchen47 t={t} />{soft(t, 0.4)}{yk(t, PX, PY, {expr: 'scream', flush: 0.9, look: -0.7, tilt: -7 + 3 * Math.sin(t * 8), reachL: [-60, 470], elbowL: [-430, 1000]})}</g>},
	{t0: E(34) + 0.3, cam: push([530, 1020, 1.45]), draw: (t) => <g><Kitchen47 t={t} />{soft(t, 0.5)}{yn(t, 420, QY, {expr: 'happy', look: 0.6, tilt: 6 + 5 * Math.sin(t * 6), lean: 1.5 * Math.sin(t * 6), mouth: 0.3 + 0.25 * Math.abs(Math.sin(t * 9)), reachR: [60, 420], elbowR: [420, 980], reachL: [-150, 1320]})}{yk(t, 660, PY, {expr: 'pout', flush: 0.8, look: 0.8, tilt: 5, mouth: 0.02, reachL: [170, 1250], elbowL: [-330, 1360], reachR: [-170, 1200], elbowR: [330, 1310]})}</g>},
	/* ===== 6. 2:35–3:10 ===== */
	// the doorbell: her smile is cut off
	{t0: L(35) - 2.0, cam: (lt) => { const c = face(430, eyeU(QY), 1.6); return [c[0], c[1], kf(lt, [[0, 1.6], [0.75, 1.62], [1.0, 1.9, 'out'], [4, 2.05]])]; }, draw: (t) => { const c = t > L(35) - 1.25; return <g><Kitchen47 t={t} />{!c && soft(t, 0.4)}{yn(t, 420, QY, {expr: c ? (t > L(35) - 0.6 ? 'yandere' : 'calm') : 'happy', look: c ? 1.1 : 0.6, tilt: c ? 0 : 6 + 4 * Math.sin(t * 6), mouth: c && t < L(35) ? 0.02 : undefined, reachL: [-150, 1320], reachR: [150, 1320]})}{c && <rect x={-600} y={-300} width={2400} height={2600} fill="#1c2450" opacity={0.22 * io(t, L(35) - 1.25, L(35) - 0.6)} />}</g>; }},
	{t0: E(35) + 0.2, cam: push([560, 1040, 1.16], 0.05, 3), draw: (t) => { const a = E(35) + 0.2, k = clamp((t - a - 0.2) / 2.2); return <g><Kitchen47 t={t} /><Side id="yuna" x={mix(420, -140, k)} y={mix(QY, 1740, k)} s={mix(0.25, 0.225, k)} t={t} back walk={stepPh(t, a + 0.2, a + 2.4)} />{yk(t, 660, PY, {expr: 'confused', look: -1, tilt: mix(-4, -7, k), mouth: 0.02})}<rect x={-600} y={-300} width={2400} height={2600} fill="#1c2450" opacity={0.2} /></g>; }},
	// the corridor
	{t0: E(35) + 2.7, cam: (lt) => [540, 1000, mix(1.0, 1.12, io(lt, 0, 3))], draw: (t) => <g><Corridor47 t={t} open={0.25} /></g>},
	{t0: E(35) + 4.3, cam: push(face(540, eyeK(1830), 1.75), 0.1, 3), draw: (t) => <g><rect x={-600} y={-300} width={2400} height={2600} fill="#5a607e" /><path d="M -600 -300 L 420 520 L 420 1300 L -600 2200 Z M 1800 -300 L 660 520 L 660 1300 L 1800 2200 Z" fill="#7a809c" stroke={OL} strokeWidth={7} />{yk(t, 540, 1830, {expr: 'worry', look: 0.1, tilt: 4, lean: 1, mouth: 0.02})}<rect x={-600} y={-300} width={2400} height={2600} fill="#2a4a9a" opacity={0.25} /></g>},
	{t0: E(35) + 5.8, cam: (lt) => [540, mix(1060, 1000, io(lt, 0, 5)), mix(1.0, 1.22, io(lt, 0, 5))], draw: (t) => { const a = E(35) + 5.8, k = clamp((t - a) / 4.2), s = mix(0.27, 0.185, k), y = mix(1900, 1500, k); return <g><Corridor47 t={t} open={0.25} /><Side id="yuki" x={mix(560, 600, k)} y={y} s={s} t={t} back walk={stepPh(t, a, a + 4.2, 1.35)} /></g>; }},
	{t0: E(35) + 10.0, cam: (lt) => [550, 960, mix(1.3, 1.75, io(lt, 0, 3))], draw: (t) => { const a = E(35) + 10, k = io(t, a + 0.9, a + 2.4), op = mix(0.25, 0.95, k), w = 276 * Math.cos(op * 1.35), sk = 150 * Math.sin(op * 1.35), hx = 402 + w * 0.88, hy = 950 + sk * 0.25; const g: FigPos = posK(t, 672, 1560, {s: 0.2}); return <g><Corridor47 t={t} open={op} cold={1 + k * 0.4} /><Side id="yuki" x={672} y={1560} s={0.2 / 1.04} t={t} back tilt={-3} reachL={t > a + 0.3 ? reachTo(g, -1, [hx + 4, hy]) : undefined} elbowL={t > a + 0.3 ? [-380, 900] : undefined} /></g>; }},
	// inside
	{t0: E(35) + 13.0, cam: (lt) => [540, eyeK(1830) + 40, mix(1.5, 1.72, io(lt, 0, 1.6))], draw: (t) => { const a = E(35) + 13; return doorway(t, yk(t, 540, 1830, {expr: t > a + 0.5 ? 'shock' : 'worry', look: Math.sin((t - a) * 2.5) * 0.9, tilt: Math.sin((t - a) * 2.5) * 5, mouth: 0.12})); }},
	{t0: E(35) + 14.6, cam: (lt) => [mix(80, 560, io(lt, 0, 3)), 640, 1.55], draw: (t) => <g><SecretRoom t={t} /><SecretDesk x={DX} y={DY} />{cold(0.12)}</g>},
	{t0: L(36) - 1.3, cam: push([865, 720, 2.0], 0.12, 2), draw: (t) => <g><SecretRoom t={t} />{cold(0.12)}</g>},
	{t0: L(36) - 0.15, cam: push(face(500, eyeK(1830), 1.65), 0.12, 2), draw: (t) => roomK(t, {expr: 'dread', look: 0.5, tilt: -4}, 480)},
	{t0: E(36) + 0.7, cam: push([600, 1080, 1.2], 0.12, 2), draw: (t) => { const a = E(36) + 0.7, k = io(t, a, a + 1.0); return <g><SecretRoom t={t} /><SecretDesk x={DX} y={DY} /><Side id="yuki" x={mix(360, 640, k)} y={1800} t={t} back walk={stepPh(t, a, a + 1.0)} tilt={5} reachR={k > 0.9 ? [300, 1280] : undefined} />{cold(0.2)}</g>; }},
	{t0: E(36) + 2.3, screen: true, cam: [540, 960, 1], draw: (t) => { const a = E(36) + 2.3, s = t - a, m = io(s, 0.3, 1.3), z = 1 + 0.08 * io(s, 0, 3); return <g transform={`translate(540 850) scale(${z}) translate(-540 -850)`}><LaptopView><FileList x={LAP.x} y={LAP.y} w={LAP.w} h={LAP.h} stage="folder" sel={s > 1.3 ? 1 : 0} cur={[mix(300, 560, m), mix(1100, 790, m)]} /></LaptopView></g>; }},
	{t0: V0, screen: true, cam: [540, 960, 1], draw: (t) => { const a = V0, s = t - a, sc = kf(s, [[0.4, 0], [2.0, 39.6, 'io']]); return <g transform={`translate(540 850) scale(${1.06 + 0.018 * s}) translate(-540 -850)`}><LaptopView><FileList x={LAP.x} y={LAP.y} w={LAP.w} h={LAP.h} stage="files" scroll={sc} sel={s > 2.5 ? 1 : 0} cur={[mix(760, 620, io(s, 1.9, 2.5)), mix(800, 1130, io(s, 1.9, 2.5))]} /></LaptopView></g>; }},
	// the last file does not open: the note in his own hand, QuicVPN, access
	{t0: V1, screen: true, cam: [540, 960, 1], draw: (t) => lapZoom(1.1 + 0.02 * (t - V1), <VideoFail {...SCR} s={t - V1} />)},
	{t0: L(45) - 0.15, cam: push(face(540, eyeK(1830), 1.75), 0.1, 2), draw: (t) => watch(t, {expr: 'confused', look: t > E(45) ? 0.9 : 0, tilt: t > E(45) ? 7 : -5})},
	{t0: V3, screen: true, cam: [540, 960, 1], draw: (t) => <g transform={`translate(540 880) scale(${1 + 0.05 * (t - V3)}) translate(-540 -880)`}><StickyNote s={t - V3} /></g>, over: () => <AdMark />},
	{t0: V4, screen: true, cam: [540, 960, 1], draw: (t) => { const s = t - V4, m = io(s, 0.2, 0.85); return lapZoom(1.12 + 0.02 * s, <VpnApp {...SCR} s={s} on0={1.0} cur={[mix(820, 560, m), mix(1090, LAP.y + LAP.h * 0.62, m)]} />); }, over: () => <AdMark />},
	{t0: PLAY - 1.5, cam: push(face(540, eyeK(1830), 1.8), 0.1, 2), draw: (t) => watch(t, {expr: 'worry', look: 0, tilt: 3, mouth: 0.02})},
	/* ===== 7. 3:10–3:45 ===== */
	{t0: PLAY, screen: true, cam: [540, 960, 1], draw: (t) => record(t, {expr: 'panic', prog: prog(t), glitch: 1 - io(t, PLAY, PLAY + 0.8), tilt: 4})},
	{t0: W(37, 4) - 0.1, cam: push(face(540, eyeK(1830), 1.75), 0.1, 3), draw: (t) => watch(t, {expr: 'shock', look: 0, tilt: -3, mouth: 0.05})},
	{t0: L(38) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => <g transform="translate(540 850) scale(1.12) translate(-540 -850)">{record(t, {expr: 'worry', prog: prog(t), look: Math.sin(t * 1.3) * 0.5, tilt: -4 + 3 * Math.sin(t * 2)})}</g>},
	{t0: W(38, 6) - 0.1, cam: push(face(540, eyeK(1830), 1.85), 0.12, 3), draw: (t) => watch(t, {expr: 'dread', look: 0, tilt: 4, lean: 1, mouth: 0.03})},
	{t0: W(38, 9) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => <g transform="translate(540 830) scale(1.18) translate(-540 -830)">{record(t, {expr: 'angry', prog: prog(t), tilt: 3})}</g>},
	{t0: L(39) - 0.1, screen: true, cam: [540, 960, 1], draw: (t) => <g transform={`translate(540 830) scale(${1.18 + 0.12 * io(t, L(39), E(39) + 0.4)}) translate(-540 -830)`}>{record(t, {expr: 'worry', prog: prog(t), tilt: -2, k: mix(1.5, 1.8, io(t, L(39), E(39)))})}</g>},
	// footsteps in the corridor
	{t0: E(39) + 0.25, cam: push(face(540, eyeK(1830), 1.7), 0.08, 2), draw: (t) => { const g = t > E(39) + 0.9; return watch(t, {expr: 'panic', look: g ? 1.2 : 0, tilt: g ? 8 : 0, mouth: 0.03}); }},
	{t0: L(40) - 0.12, screen: true, cam: [540, 960, 1], draw: (t) => <g transform="translate(540 830) scale(1.22) translate(-540 -830)">{record(t, {expr: 'dread', prog: prog(t), k: 1.8, tilt: 2, glitch: t > E(40) - 0.4 ? 0.5 : 0})}</g>},
	{t0: E(40) + 0.1, cam: (lt) => { const c = face(540, eyeK(1830), 2.0); return [c[0], c[1], 2.0 * (1 + 0.05 * Math.max(0, Math.sin(lt * 7.4)) + 0.05 * lt)]; }, draw: (t) => watch(t, {expr: 'stunned', look: 0, tilt: 0, mouth: 0.05})},
	{t0: L(41) - 0.12, screen: true, cam: [540, 960, 1], draw: (t) => { const o = io(t, E(41) + 0.1, E(41) + 0.4); return <g transform={`translate(540 850) scale(${1.1 + 0.12 * io(t, L(41), E(41) + 1.4)}) translate(-540 -850)`}>{record(t, {expr: 'panic', prog: prog(t), k: 1.6, tilt: 3 * Math.sin(t * 3), glitch: t > E(41) - 0.3 && t < E(41) + 0.4 ? 1 : 0, off: 0.9 * o, reflect: 0.75 * io(t, E(41) + 0.3, E(41) + 1.0)})}</g>; }},
	{t0: L(42) - 0.1, cam: (lt) => { const c = face(540, eyeK(1830), 1.8); return [c[0] + 3 * Math.sin(lt * 40), c[1], 1.8 + 0.1 * lt]; }, draw: (t) => <g>{watch(t, {expr: 'panic', look: mix(0, 1.3, io(t, L(42) + 0.4, L(42) + 1.6)), tilt: mix(0, 7, io(t, L(42) + 0.4, L(42) + 1.6)), mouth: 0.05})}</g>},
	{t0: L(43) - 0.6, cam: (lt) => [540, eyeU(1810) + 60, mix(1.5, 1.95, io(lt, 0, 3.4))], draw: (t) => doorway(t, yn(t, 540, 1810, {expr: 'yandere', look: 0, tilt: mix(3, 15, io(t, L(43) - 0.6, L(43) + 0.8)), reachL: [-90, 1300], reachR: [90, 1300]}))},
	{t0: E(43) + 0.15, cam: (lt) => face(540, eyeK(1830), mix(2.2, 2.9, io(lt, 0, 0.7))), draw: (t) => watch(t, {expr: 'shock', look: 0.1, tilt: 2, mouth: 0.1})},
	{t0: L(44) - 0.15, cam: (lt) => face(540, eyeU(1810) + 10, mix(2.3, 3.3, io(lt, 0, 2.2))), draw: (t) => doorway(t, yn(t, 540, 1810, {expr: 'yandere', look: 0, tilt: 10, reachL: [-90, 1300], reachR: [90, 1300]}))},
	{t0: E(44) + 0.2, screen: true, noFlash: true, cam: [540, 960, 1], draw: () => solid('#000'), over: (t) => { const a = E(44) + 1.3; return t < a ? null : <g opacity={io(t, a, a + 0.5)}><text x={540} y={900} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={92} fill="#fff" letterSpacing={3}>ПРОДОЛЖЕНИЕ</text><text x={540} y={1006} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={92} fill="#ff4a5e" letterSpacing={3}>СЛЕДУЕТ</text><path d={MOON} transform="translate(540 1130) rotate(20) scale(1)" fill="#f2e2a4" /></g>; }},
];

export const RAZ47_SHOTS = SHOTS.map((s) => s.t0);
const shotAt = (t: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k; const s = SHOTS[i]; return {s, lt: t - s.t0, dur: (SHOTS[i + 1]?.t0 ?? TOTAL) - s.t0}; };

/* ---------- subtitles: white with a black outline, key words yellow / red ---------- */
const YL = '#ffd84a', RD = '#ff4a5e';
const HOT: Record<string, string> = {почерк: YL, открывается: RD, юнааа: RD, любимый: YL, кто: YL, опять: YL, сорок: YL, седьмой: YL, семь: YL, где: YL, девушка: YL, два: YL, никогда: RD, я: '', всё: YL, никому: RD, омлет: YL, сахара: YL, влюбляться: YL, вспомнил: YL, машина: RD, дорога: RD, кричала: RD, хватит: RD, произошло: RD, умер: RD, погибаешь: RD, назад: YL, помню: YL, спасти: YL, одна: YL, любишь: YL, прости: YL, поцелую: YL, краснеешь: YL, каждый: '', подожди: YL, запись: YL, повторилось: RD, внимательно: YL, знакомы: RD, позволяй: RD, узнать: RD, быстрее: RD, двадцать: RD, минут: RD};
type SWd = {text: string; start: number; end: number};
const PHRASES: SWd[][] = (() => { const out: SWd[][] = []; let cur: SWd[] = []; WORDS.forEach(([w, a, b, , li], i) => { const prev = WORDS[i - 1]; if (cur.length && prev && prev[4] !== li) { out.push(cur); cur = []; } cur.push({text: w.replace(/[«»—]/g, ''), start: a, end: b}); if (i === WORDS.length - 1 || /[.?!:…»]$/.test(w) || cur.length >= 4) { out.push(cur); cur = []; } }); return out; })();
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].start - 0.08) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	if (t > ph[ph.length - 1].end + 0.45) return null;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: y - 46, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px', fontFamily: COND, fontWeight: 700, fontSize: 76, lineHeight: 1.12}}>
			{ph.map((w, i) => { const key = w.text.replace(/[^А-Яа-яЁё]/g, '').toLowerCase(); return w.text.trim() ? <span key={i} style={{color: HOT[key] || '#fff', opacity: t >= w.start ? 1 : 0.62, WebkitTextStroke: '11px #000', paintOrder: 'stroke fill'}}>{w.text.toUpperCase()}</span> : null; })}
		</div>
	);
};
export const Raz47: React.FC<{dbg?: boolean; mute?: boolean; fps?: number}> = ({dbg, mute}) => {
	const {fps} = useVideoConfig();
	const t = useCurrentFrame() / fps;
	setDbg(!!dbg);
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = shot.screen ? 1 : z0 * (1 + 0.03 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const q = quake(t), night = t > E(35) + 2.7;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<CondFont />
			{!mute && <Audio src={staticFile('love/raz47.wav')} />}
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + q * 16} ${960 + q * 10}) rotate(${q * 0.6}) scale(${z}) translate(${-cx} ${-cy})`}>{drawSmooth(shot, t)}</g>
				{!shot.screen && <Vig c={night ? '#04061a' : '#2a2038'} k={night ? 0.62 : 0.34} />}
				{!shot.noFlash && t < L(34) && t > WAKE + 0.1 && <CutFlash t={t} at={shot.t0} />}
				{shot.over?.(t, lt)}
				{dbg && <rect width={1080} height={470} fill="#00ff00" opacity={0.2} />}
			</svg>
			{t < E(44) + 0.2 && <Subs t={t} y={shot.screen ? 1690 : 1500} />}
		</AbsoluteFill>
	);
};
