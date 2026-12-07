import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, drift, kf, mouthAt} from '../antarctica/KidRig';
import {AresFrame, MontFont, MONT as MONT_F} from '../zamelo/AresFrame';
import {AdTag, AresCard} from '../okno/Ad';
import {Finger, HoldBack, HoldHand, PhoneBig, SH} from '../okno/Phone';
import {reachArm} from '../okno/rig';
import tl from './timeline3.json';
import {Ball, GG, GOSHA_FIT, Garages, GoshaRoom, KID2, KID3, MOM, RFY, TIMUR} from './Sets';
import {Choice, DESK_X, Desk, Dog, GO, HPhone, LZ, PAL, Post, phoneUp} from './Film2';
import {Score} from './Proba3';

export const REAL3_SECONDS = tl.total;
const TOTAL = tl.total;

type Seg = {who: string; start: number; end: number; words: [string, number, number][]; silent?: boolean};
const SEGS = tl.segs as unknown as Seg[];
const ramp = (t: number, a: number, b: number) => kf(t, [[a, 0], [b, 1]]);
const talk = (t: number, who: string): Mouth | null => {
	for (const s of SEGS) {
		if (s.who !== who || t < s.start - 0.05 || t > s.end + 0.05) continue;
		for (let i = 0; i < s.words.length; i++) {
			const [, a, b] = s.words[i];
			if (t >= a - 0.03 && t <= b) return mouthAt(t, a, b, i) ?? 'X';
		}
		return 'X';
	}
	return null;
};
const nod = (t: number, at: number, len = 0.5, amp = 7) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI * 2) * amp : 0);
const shake = (t: number, a: number, b: number, amp = 6) => (t >= a && t < b ? Math.sin((t - a) * 18) * amp : 0);
const wob = (t: number, at: number, amp = 8, len = 1.1) => (t >= at && t < at + len ? Math.sin((t - at) * 14) * amp * (1 - (t - at) / len) : 0);
export const TIM: Omit<KidProps, 'x' | 'y'> = {id: 'tim', s: 0.45, headS: 1.08, outfit: TIMUR, seed: 11};
export const MAMA: Omit<KidProps, 'x' | 'y'> = {id: 'mom', s: 0.5, headS: 1.0, outfit: MOM, female: true, hairdo: 'long', bigEyes: true, iris: '#7a4a2a', seed: 21};

/* goals (score) over time */
const G1 = 26.55;
const G3 = 45.95;
const scoreA = (t: number) => (t >= G3 ? 2 : t >= G1 ? 1 : 0);

/* ---- crowd at the sides of the goal ---- */
export const Crowd: React.FC<{t: number; xs: number[]; cheer?: number}> = ({t, xs, cheer = 0}) => (
	<g>
		{xs.map((x, i) => {
			const o = i % 4 === 2 ? {...KID3, top: '#8a5a9a', topSh: '#6e4880'} : [KID2, KID3, KID2, KID3][i % 4];
			const jump = cheer > 0 ? Math.max(0, Math.sin(t * 9 + i * 1.3)) * 18 * cheer : 0;
			const hairs = [['#c89a5a', '#e0b87a'], ['#2a1c14', '#4a3a2e'], ['#6a3e24', '#8a5a3a'], ['#1e1612', '#3a2e26'], ['#a85a2a', '#c87a4a']];
			const [hc, hh] = hairs[i % hairs.length];
			const extra: Partial<KidProps> = i % 5 === 1 ? {glasses: true} : i % 5 === 3 ? {headwear: 'pompom', hat: '#3a7ac8', hatSh: '#2a5a98'} : i % 5 === 4 ? {girl: true, hairdo: 'braids'} : {};
			const P: KidProps = {id: 'c' + i, x, y: GG - 24, s: 0.33 + (i % 3) * 0.025, headS: 1.05 + (i % 2) * 0.1, outfit: {...o, hair: hc, hairHi: hh}, ...extra, seed: 60 + i, look: (540 - x) / 500, lookY: 0.1, mouth: cheer > 0 ? 'O' : i % 2 ? 'smile' : 'X', turn: x < 540 ? 0.3 : -0.3, headTilt: drift(t, 60 + i, 3), rootY: jump};
			return <Kid key={i} {...P} {...(i % 2 === 0 ? phoneUp(P) : cheer > 0 ? {armL: [150, 20], armR: [150, 20], handL: 'open', handR: 'open'} : {armL: [30, 120], armR: [30, 120]})} />;
		})}
	</g>
);

/* ---- a penalty: Timur runs up in the foreground, kicks; the ball flies at the goal ---- */
type Pen = {kick: number; tx: number; ty: number; dive?: -1 | 0 | 1; diveT?: number; save?: 'face' | 'catch'; who?: 'tim' | 'go'};
const flyT = 0.5;
const ballPos = (t: number, P: Pen) => {
	const f = kf(t, [[P.kick, 0], [P.kick + flyT, 1, 'out']]);
	const x0 = 640;
	const y0 = GG + 236;
	return {f, x: x0 + (P.tx - x0) * f, y: y0 + (P.ty - y0) * f - Math.sin(f * Math.PI) * 60, r: 28 - 12 * f};
};
const PenScene: React.FC<{t: number; P: Pen; go: Partial<KidProps>; tim?: Partial<KidProps>; cheer?: number}> = ({t, P, go, tim = {}, cheer = 0}) => {
	const run = kf(t, [[P.kick - 1.0, 0], [P.kick, 1]]);
	const back = kf(t, [[P.kick + 0.5, 0], [P.kick + 1.6, 1, 'io']]);
	const tx = 940 - 220 * run + 160 * back;
	const step = run > 0 && run < 1 ? Math.sin(run * Math.PI * 6) : 0;
	const kickLeg = kf(t, [[P.kick - 0.2, -25], [P.kick, 55, 'out'], [P.kick + 0.35, 10]]);
	const tb: KidProps = {...TIM, x: tx, y: GG + 250, s: 0.5, look: -0.6, lookY: -0.3, lid: 0.2, brow: 0.7, mouth: 'X', turn: -0.5, legL: [-6 - step * 20, 6], legR: [t > P.kick - 0.2 && t < P.kick + 0.5 ? kickLeg : step * 20, t > P.kick - 0.2 && t < P.kick + 0.5 ? 20 : 6], armL: [30 + step * 20, 20], armR: [30 - step * 20, 20], lean: run > 0 && run < 1 ? 8 : 0, headTilt: drift(t, 11, 2) + (back > 0 && back < 1 ? Math.sin(back * Math.PI * 4) * 3 : 0), ...tim};
	if (back > 0 && back < 1) {
		const st = Math.sin(back * Math.PI * 4);
		tb.legL = [-6 - st * 16, 6];
		tb.legR = [6 + st * 16, 6];
	}
	const b = ballPos(t, P);
	const hit = t > P.kick + flyT;
	// Gosha dive
	const dv = P.dive ?? 0;
	const dk = P.diveT !== undefined ? kf(t, [[P.diveT, 0], [P.diveT + 0.35, 1, 'out']]) : 0;
	const land = P.diveT !== undefined ? kf(t, [[P.diveT + 0.35, 0], [P.diveT + 0.6, 1, 'in']]) : 0;
	const gx = 540 + dv * 120 * dk;
	const rot = dv * (72 * dk + 18 * land);
	const lift = Math.sin(Math.min(1, dk) * Math.PI) * 60 - dk * 20 - land * 95 - (land >= 1 ? wob(t, P.diveT! + 0.6, 6, 0.5) : 0);
	const gb: KidProps = {...GO(true), x: gx, y: GG - 4, look: (b.x - gx) / 300, lookY: 0.2, lid: 0, brow: -0.4, mouth: 'O', turn: 0.15, armL: dk > 0 ? [150, 10] : [48, 40], armR: dk > 0 ? [150, 10] : [48, 40], handL: 'open', handR: 'open', legL: [-12, 14], legR: [12, 14], headTilt: drift(t, 5, 2), ...go} as KidProps;
	const caught = P.save === 'catch' && hit;
	const ballInGoal = !P.save && hit;
	return (
		<Garages t={t} dawn={1}>
			<Crowd t={t} xs={[115, 215, 905, 1005]} cheer={cheer} />
			<Post x={320} />
			<Post x={760} />
			{ballInGoal && <Ball x={P.tx} y={Math.min(GG - 20, P.ty + (t - P.kick - flyT) * 600)} r={16} rot={t * 300} />}
			<g transform={`translate(0 ${-lift}) rotate(${rot} ${gx} ${GG - 150})`}>
				<Kid {...gb} hold={caught ? <Ball x={-10} y={-20} r={40} /> : undefined} holdRot={0} />
			</g>
			{P.save === 'face' && hit && t < P.kick + flyT + 0.8 && <Ball x={kf(t, [[P.kick + flyT, P.tx], [P.kick + flyT + 0.8, P.tx + 400]])} y={kf(t, [[P.kick + flyT, P.ty], [P.kick + flyT + 0.8, GG - 500, 'out']])} r={16} rot={t * 600} />}
			<Kid {...tb} />
			{!hit && <Ball x={b.x} y={b.y} r={b.r} rot={b.f * 900} />}
		</Garages>
	);
};

/* back of Gosha's head (he faces the goal) */
export const BackHead: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
	const r = 150 * 1.15 * s;
	const cy = y - 857 * s;
	return (
		<g>
			{[-1, 1].map((sd) => (
				<ellipse key={sd} cx={x + sd * r * 0.98} cy={cy + r * 0.15} rx={r * 0.16} ry={r * 0.24} fill="#efbe96" stroke={OL} strokeWidth={5} />
			))}
			<ellipse cx={x} cy={cy} rx={r * 0.97} ry={r * 1.02} fill={GOSHA_FIT.hair} stroke={OL} strokeWidth={6} />
			{[-0.7, -0.35, 0, 0.35, 0.7].map((k, i) => (
				<path key={i} d={`M ${x + k * r - r * 0.2} ${cy - r * 0.8 + Math.abs(k) * r * 0.4} L ${x + k * r * 1.25} ${cy - r * 1.25 + Math.abs(k) * r * 0.5} L ${x + k * r + r * 0.2} ${cy - r * 0.8 + Math.abs(k) * r * 0.4} Z`} fill={GOSHA_FIT.hair} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			))}
			<path d={`M ${x - r * 0.5} ${cy - r * 0.3} Q ${x} ${cy - r * 0.6} ${x + r * 0.5} ${cy - r * 0.3}`} stroke={GOSHA_FIT.hairHi} strokeWidth={8} fill="none" strokeLinecap="round" />
			<path d={`M ${x - r * 0.6} ${cy + r * 0.75} Q ${x} ${cy + r * 1.0} ${x + r * 0.6} ${cy + r * 0.75}`} stroke={OL} strokeWidth={4} fill="none" opacity={0.5} />
		</g>
	);
};

/* ---- binoculars ---- */
const Binos: React.FC = () => (
	<g>
		{[-1, 1].map((sd) => (
			<g key={sd}>
				<rect x={sd * 34 - 26} y={-30} width={52} height={70} rx={14} fill="#26262c" stroke={OL} strokeWidth={6} />
				<ellipse cx={sd * 34} cy={40} rx={24} ry={10} fill="#8ab0d0" stroke={OL} strokeWidth={5} />
			</g>
		))}
		<rect x={-12} y={-6} width={24} height={20} fill="#3a3a40" stroke={OL} strokeWidth={4} />
	</g>
);
/* panel block wall with a window, mum inside */
const MomWindow: React.FC<{t: number}> = ({t}) => {
	const up = kf(t, [[21.9, 0], [22.4, 1, 'out']]);
	const mb: KidProps = {...MAMA, s: 0.95, x: 540, y: 1960, noLegs: true, look: 0, lookY: 0, lid: 0, mouth: 'O', turn: 0, headTilt: drift(t, 21, 2)} as KidProps;
	const eye: [number, number] = [540, 1960 - 0.95 * 830];
		return (
		<g>
			<rect x={-200} y={0} width={1500} height={2000} fill="#b8a890" />
			{Array.from({length: 8}).map((_, k) => (
				<line key={k} x1={-200} y1={300 + k * 260} x2={1300} y2={300 + k * 260} stroke="#9a8c76" strokeWidth={6} />
			))}
			<rect x={250} y={820} width={580} height={760} fill="#3a4a5e" stroke={OL} strokeWidth={10} />
			<rect x={270} y={840} width={540} height={720} fill="#c8a070" opacity={0.55} />
			<defs>
				<clipPath id="momwin">
					<rect x={260} y={830} width={560} height={740} />
				</clipPath>
			</defs>
			<g clipPath="url(#momwin)">
				<Kid {...mb} armR={[4, 0]} armL={[4, 0]} />
				{[-1, 1].map((sd) => {
					const hx = eye[0] + sd * 122;
					const hy = eye[1] + 60 + (1 - up) * 300;
					return (
						<g key={sd}>
							<path d={`M ${eye[0] + sd * 120} 1600 L ${eye[0] + sd * 140} 1420 L ${hx} ${hy}`} fill="none" stroke={OL} strokeWidth={78} strokeLinecap="round" strokeLinejoin="round" />
							<path d={`M ${eye[0] + sd * 120} 1600 L ${eye[0] + sd * 140} 1420 L ${hx} ${hy}`} fill="none" stroke={MOM.top} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
						</g>
					);
				})}
				<g transform={`translate(${eye[0]} ${eye[1] + 30 + (1 - up) * 300}) scale(1.9)`}>
					<Binos />
				</g>
				{[-1, 1].map((sd) => (
					<ellipse key={sd} cx={eye[0] + sd * 116} cy={eye[1] + 50 + (1 - up) * 300} rx={26} ry={34} fill="#f2c8a6" stroke={OL} strokeWidth={5} />
				))}
			</g>
			<line x1={540} y1={830} x2={540} y2={960} stroke="#e8e0d0" strokeWidth={18} />
			<line x1={260} y1={960} x2={820} y2={960} stroke="#e8e0d0" strokeWidth={18} />
			<rect x={250} y={820} width={580} height={760} fill="none" stroke="#e8e0d0" strokeWidth={22} />
			<rect x={220} y={1570} width={640} height={40} fill="#d8d0c0" stroke={OL} strokeWidth={6} />
			<path d="M 270 840 L 420 840 L 270 1000 Z" fill="#fff" opacity={0.18} />
		</g>
	);
};
/* big close-up of Timur's support foot pointing left */
const FootClose: React.FC<{t: number}> = ({t}) => {
	const arrow = kf(t, [[73.8, 0], [74.2, 1, 'out']]);
	return (
		<g>
			<rect x={-200} y={0} width={1500} height={2200} fill="#4a4a44" />
			<rect x={-200} y={1200} width={1500} height={1000} fill="#3a3a36" />
			{Array.from({length: 30}).map((_, k) => (
				<circle key={k} cx={(k * 197) % 1100} cy={1250 + ((k * 131) % 600)} r={6 + (k % 4) * 3} fill="#2c2c28" />
			))}
			{/* leg */}
			<path d="M 640 300 L 760 300 L 740 1000 L 620 1000 Z" fill={TIMUR.pants} stroke={OL} strokeWidth={10} />
			<path d="M 650 400 L 700 980" stroke={TIMUR.pantsSh} strokeWidth={26} />
			{/* shoe pointing left */}
			<path d="M 760 980 Q 770 1180 720 1220 L 330 1230 Q 250 1220 260 1150 Q 300 1080 450 1060 L 620 990 Z" fill={TIMUR.shoe} stroke={OL} strokeWidth={10} strokeLinejoin="round" />
			<path d="M 262 1170 L 740 1180" stroke={TIMUR.shoeSh} strokeWidth={22} />
			{[0, 1, 2].map((k) => (
				<line key={k} x1={480 + k * 50} y1={1075 - k * 18} x2={520 + k * 50} y2={1100 - k * 18} stroke={OL} strokeWidth={8} />
			))}
			<path d="M 640 1060 L 700 1020" stroke="#e0402e" strokeWidth={16} strokeLinecap="round" />
			<ellipse cx={500} cy={1240} rx={300} ry={26} fill="#000" opacity={0.35} />
			{/* ball next to it */}
			<g transform="translate(940 1060)">
				<Ball x={0} y={0} r={150} />
			</g>
			{arrow > 0 && (
				<g opacity={arrow} transform={`translate(${380 - arrow * 60} 820)`}>
					<path d="M 260 0 L 0 0 M 0 0 L 70 -60 M 0 0 L 70 60" stroke="#fbd75e" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />
				</g>
			)}
		</g>
	);
};

type Cam = [number, number, number];
type Shot = {
	t0: number;
	cam: Cam | ((lt: number) => Cam);
	draw: (t: number, lt: number) => React.ReactNode;
	over?: (t: number, lt: number) => React.ReactNode;
	html?: (t: number, lt: number) => React.ReactNode;
	subY?: number;
	plate?: string | null;
	noFlash?: boolean;
	grade?: number;
	noSubs?: boolean;
	score?: boolean;
};
const PEN1: Pen = {kick: 26.05, tx: 640, ty: GG - 110, dive: -1, diveT: 25.75};
const PEN2: Pen = {kick: 36.2, tx: 540, ty: GG - 330, save: 'face'};
const PEN3: Pen = {kick: 45.45, tx: 640, ty: GG - 260, dive: -1, diveT: 45.6};
const PEN4: Pen = {kick: 75.25, tx: 400, ty: GG - 160, dive: -1, diveT: 75.15, save: 'catch'};

const SHOTS: Shot[] = [
	/* 1. HOOK — Gosha in the tyre goal, knees shaking, crowd with phones, Timur with the ball */
	{
		t0: 0,
		cam: [560, 1160, 1.15],
		score: true,
		draw: (t) => {
			const knees = Math.sin(t * 40) * 5;
			const ears = t > 3.8 && t < 5.3;
			const go: KidProps = {...GO(true), x: 540, y: GG - 4, look: 0.3, lookY: 0.2, lid: 0, brow: -0.6, mouth: talk(t, 'narr') ?? 'O', turn: 0.15, legL: [-14 + knees, 18], legR: [14 - knees, 18], armL: [48, 40], armR: [48, 40], handL: 'open', handR: 'open', lean: 6, headTilt: drift(t, 5, 2) + (ears ? Math.sin(t * 50) * 3 : 0) + nod(t, 2.1, 0.5, 5)};
			const tim: KidProps = {...TIM, x: 900, y: GG + 250, s: 0.5, look: -0.8, lookY: 0, lid: 0.35, brow: 0.6, mouth: 'smile', turn: -0.5, armL: [16, 30], armR: [16, 30], legL: [-4, 3], legR: [30, 40], headTilt: drift(t, 11, 2)};
			return (
				<Garages t={t} dawn={1}>
					<Crowd t={t} xs={[115, 215, 905, 1005]} />
					<Post x={320} />
					<Post x={760} />
					<Kid {...go} />
					<Kid {...tim} />
					<Ball x={640} y={GG + 236} r={28} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 2. Palych fixes the gloves: hands meet Gosha's hands; quiet advice */
	{
		t0: 6.6,
		cam: [690, 1240, 1.75],
		draw: (t) => {
			const gb: KidProps = {...GO(true), x: 540, y: GG - 4, look: 0.8, lookY: 0.1, lid: 0, brow: -0.3, mouth: 'X', turn: 0.4, headTilt: drift(t, 5, 2) + nod(t, 10.9, 0.5, 6), legL: [-6, 3], legR: [6, 3]};
			const hands: [number, number] = [640, GG - 4 - 0.42 * 330];
			const ga = reachArm(gb, 1, hands[0] - 14, hands[1]);
			const pb: KidProps = {...PAL, x: 790, y: GG - 4, look: -0.9, lookY: 0.4, lid: 0.35, brow: 0.5, mouth: talk(t, 'palych') ?? 'X', turn: -0.5, headTilt: drift(t, 31, 2) + (t > 9 ? -4 : 0)};
			const reach = kf(t, [[6.9, 0], [7.3, 1, 'out'], [9.6, 1], [9.9, 0]]);
			const pr = reachArm(pb, 1, hands[0] + 10, hands[1] + kf(t, [[7.3, 0], [7.6, -8], [7.9, 0], [8.2, -8], [8.5, 0]]));
			const pl = reachArm(pb, -1, hands[0] + 4, hands[1] + 16);
			const mix = (a: [number, number], b: [number, number]): [number, number] => [a[0] + (b[0] - a[0]) * reach, a[1] + (b[1] - a[1]) * reach];
			const point = kf(t, [[9.9, 0], [10.2, 1, 'out']]);
			return (
				<Garages t={t} dawn={1}>
					<Post x={320} />
					<Kid {...gb} armR={ga} armL={[16, 30]} handR="open" />
					<Kid {...pb} armR={reach > 0 ? mix([16, 30], pr) : [kf(point, [[0, 16], [1, 70]]), kf(point, [[0, 30], [1, 100]])]} armL={reach > 0 ? mix([16, 30], pl) : [16, 30]} handR={point > 0.5 ? 'point' : 'open'} handL="open" />
				</Garages>
			);
		},
		subY: 1640,
	},
	/* 3. Liza at the side with the dog — tsundere: arms crossed, looks away */
	{
		t0: 11.9,
		cam: [640, 1290, 1.55],
		draw: (t) => {
			const lz: KidProps = {...LZ, x: 840, y: GG - 10, crossed: true, tsun: true, brow: 0.7, mouth: talk(t, 'liza') ?? 'pout', turn: kf(t, [[12, 0.6], [14.6, 0.6], [14.9, 0.2], [15.4, 0.6]]), look: kf(t, [[14.6, 1], [14.9, -0.8], [15.4, 1]]), lookY: -0.1, lid: 0.3, headTilt: -8 + drift(t, 41, 2) + shake(t, 13.2, 13.6, 4), legL: [-3 + Math.sin(t * 2.4) * 3, 3], legR: [3, 3]} as KidProps;
			const go: KidProps = {...GO(true), x: 430, y: GG - 4, look: 1, lookY: 0, lid: 0.1, brow: -0.3, mouth: t > 15 ? 'smile' : 'O', turn: 0.5, blush: kf(t, [[12.3, 0], [13, 0.8]]), headTilt: 5 + drift(t, 5, 2), armL: [16, 30], armR: [kf(t, [[15.6, 16], [15.9, 140]]), kf(t, [[15.6, 30], [15.9, 40]]) + (t > 15.9 ? Math.sin((t - 15.9) * 12) * 15 : 0)], handR: 'open'};
			return (
				<Garages t={t} dawn={1}>
					<ellipse cx={840} cy={GG - 8} rx={70} ry={10} fill="#000" opacity={0.3} />
					<Kid {...lz} />
					<Dog x={690} y={GG - 6} s={0.55} t={t} sit />
					<Post x={250} />
					<Kid {...go} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 4. the whole district came — crowd cheers, dog asleep */
	{
		t0: 17.2,
		cam: (lt) => [kf(lt, [[0, 400], [4.4, 800]]), 1250, 1.25],
		draw: (t) => (
			<Garages t={t} dawn={1}>
				<Crowd t={t} xs={[80, 180, 280, 380, 820]} cheer={kf(t, [[17.4, 0], [17.8, 1], [19.2, 1], [19.6, 0.3]])} />
				<Post x={480} />
				<Post x={700} />
				<Kid {...LZ} x={960} y={GG - 10} crossed tsun brow={0.6} mouth="pout" turn={-0.5} look={-1} lid={0.3} headTilt={drift(t, 41, 2)} />
				<g transform={`translate(1100 ${GG - 4}) scale(0.8)`}>
					<ellipse cx={0} cy={0} rx={80} ry={14} fill="#000" opacity={0.3} />
					<path d="M -70 0 Q -70 -60 0 -62 Q 70 -60 70 0 Z" fill="#c89a5a" stroke={OL} strokeWidth={6} />
					<ellipse cx={58} cy={-30} rx={30} ry={24} fill="#c89a5a" stroke={OL} strokeWidth={6} />
					<path d="M 50 -32 q 8 6 16 0" stroke={OL} strokeWidth={4} fill="none" />
					{t > 21 && (
						<text x={90} y={-70 - ((t * 30) % 30)} fontFamily={COND} fontWeight={700} fontSize={44} fill="#f2f0ea" opacity={0.8}>
							z z
						</text>
					)}
				</g>
			</Garages>
		),
		subY: 1780,
	},
	/* 5. Mum in the window with binoculars */
	{
		t0: 21.7,
		cam: [540, 1200, 1.15],
		draw: (t) => <MomWindow t={t} />,
		subY: 1720,
	},
	/* 6. penalty 1 — Gosha jumps too early, goal */
	{
		t0: 24.8,
		cam: [560, 1200, 1.15],
		score: true,
		draw: (t) => {
			const down = t > PEN1.diveT! + 0.35;
			return <PenScene t={t} P={PEN1} go={down ? {mouth: 'A', lid: 0.4, look: 1} : {}} tim={{mouth: talk(t, 'timur') ?? (t > G1 ? 'smile' : 'X'), turn: t > 27 ? -0.2 : -0.5, look: t > 27 ? 0 : -0.6}} />;
		},
		over: (t) => (t > G1 && t < G1 + 1.4 ? <text x={540} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={150} fill="#fa625b" stroke={OL} strokeWidth={10} paintOrder="stroke" opacity={1 - ramp(t, G1 + 1, G1 + 1.4)}>ГОЛ</text> : null),
		subY: 1780,
	},
	/* 7. Gosha gets up, sways; Palych shakes his head */
	{
		t0: 30.6,
		cam: [600, 1250, 1.7],
		score: true,
		draw: (t) => {
			const up = kf(t, [[31.0, 0], [31.8, 1, 'out']]);
			const go: KidProps = {...GO(true), x: 440, y: GG - 4, look: 0.8, lookY: 0.3, lid: 0.45, brow: -0.6, mouth: talk(t, 'narr') ?? 'sad', turn: 0.3, rootY: -(1 - up) * 90, legL: [-14 - (1 - up) * 30 - wob(t, 31.8, 10), 30 * (1 - up) + 3], legR: [14 + (1 - up) * 30 + wob(t, 31.95, 10), 30 * (1 - up) + 3], lean: (1 - up) * 30 - wob(t, 31.8, 6), headTilt: drift(t, 5, 2) - 6, armL: [20, 30], armR: [kf(up, [[0, 60], [1, 16]]), 30]};
			const pal: KidProps = {...PAL, x: 770, y: GG - 4, look: -0.9, lookY: 0.2, lid: 0.4, brow: 0.8, mouth: 'sad', turn: -0.5, headTilt: drift(t, 31, 2) + shake(t, 33.0, 34.2, 7), armL: [30, 120], armR: [30, 120]};
			return (
				<Garages t={t} dawn={1}>
					<Post x={320} />
					<Kid {...pal} />
					<Kid {...go} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 8. penalty 2 — ball in the face, he stays on his feet */
	{
		t0: 34.9,
		cam: [560, 1200, 1.15],
		score: true,
		draw: (t) => {
			const hitT = PEN2.kick + flyT;
			const hit = t > hitT;
			return <PenScene t={t} P={PEN2} go={hit ? {squint: t < hitT + 0.6, mouth: 'A', lid: 0.5, headTilt: -14 * (1 - ramp(t, hitT, hitT + 1)), lean: -wob(t, hitT, 10), legL: [-12 - wob(t, hitT, 14), 14], legR: [12 + wob(t, hitT + 0.15, 14), 14]} : {}} cheer={hit ? kf(t, [[hitT, 0], [hitT + 0.3, 1]]) : 0} />;
		},
		over: (t) => (t > PEN2.kick + flyT && t < PEN2.kick + flyT + 1.6 ? <text x={540} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={130} fill="#fbd75e" stroke={OL} strokeWidth={10} paintOrder="stroke">СЕЙВ!</text> : null),
		subY: 1780,
	},
	/* 9. close-up: red ball mark on his face, dizzy, proud */
	{
		t0: 38.2,
		cam: [540, 1180, 2.5],
		score: true,
		draw: (t) => {
			const go: KidProps = {...GO(true), x: 540, y: GG - 4, look: Math.sin(t * 3) * 0.6, lookY: Math.cos(t * 3) * 0.4, lid: 0.25, brow: 0.3, mouth: talk(t, 'narr') ?? 'smile', turn: 0, headTilt: Math.sin(t * 2.5) * 6, armL: [16, 30], armR: [kf(t, [[40.8, 16], [41.1, 150]]), kf(t, [[40.8, 30], [41.1, 40]])], handR: 'fist'};
			const fy = GG - 4 - 0.42 * 1.15 * 700;
			return (
				<Garages t={t} dawn={1}>
					<Kid {...go} />
					<circle cx={548} cy={fy} r={48} fill="none" stroke="#e8505e" strokeWidth={8} opacity={0.55} />
					<path d={`M 510 ${fy - 20} Q 548 ${fy - 50} 586 ${fy - 20} M 510 ${fy + 20} Q 548 ${fy + 50} 586 ${fy + 20}`} stroke="#e8505e" strokeWidth={6} fill="none" opacity={0.4} />
					{[0, 1, 2].map((k) => {
						const a = t * 3 + (k * Math.PI * 2) / 3;
						return <text key={k} x={540 + Math.cos(a) * 110} y={fy - 200 + Math.sin(a) * 26} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill="#fbd75e">★</text>;
					})}
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 10. penalty 3 — goal, 2:0; Gosha on his knees, Timur laughs */
	{
		t0: 44.0,
		cam: [560, 1200, 1.15],
		score: true,
		draw: (t) => {
			return <PenScene t={t} P={PEN3} go={t > PEN3.diveT! + 0.35 ? {mouth: 'A'} : {}} />;
		},
		over: (t) => (t > G3 && t < G3 + 1.3 ? <text x={540} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={150} fill="#fa625b" stroke={OL} strokeWidth={10} paintOrder="stroke">ГОЛ</text> : null),
		subY: 1780,
	},
	/* 10b. Gosha on his knees, Timur laughs */
	{
		t0: 47.0,
		cam: [640, 1300, 1.45],
		draw: (t) => {
			const go: KidProps = {...GO(true), x: 520, y: GG + 140, noLegs: true, look: 0, lookY: 0.8, lid: 0.55, brow: -0.7, mouth: talk(t, 'narr') ?? 'sad', turn: 0, headTilt: drift(t, 5, 2) - 8 + wob(t, 47.0, 4, 0.6), armL: [10, 10], armR: [10, 10], lean: 10};
			const tim: KidProps = {...TIM, x: 860, y: GG + 60, look: -0.8, lookY: 0.4, lid: 0.5, brow: 0.5, mouth: 'A', turn: -0.4, headTilt: Math.sin(t * 14) * 4 + 8, armL: [40, 120], armR: [40, 120], lean: -6, legL: [-4, 3], legR: [4, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Crowd t={t} xs={[115, 215, 1005]} />
					<Post x={320} />
					<Ball x={380} y={GG - 20} r={16} />
					<ellipse cx={520} cy={GG + 8} rx={120} ry={16} fill="#000" opacity={0.3} />
					{[-1, 1].map((sd) => (
						<g key={sd}>
							<ellipse cx={520 + sd * 44} cy={GG - 30} rx={42} ry={30} fill={GOSHA_FIT.pants} stroke={OL} strokeWidth={6} />
							<path d={`M ${520 + sd * 30} ${GG - 2} L ${520 + sd * 110} ${GG + 4}`} stroke={GOSHA_FIT.pantsSh} strokeWidth={30} strokeLinecap="round" />
						</g>
					))}
					<Kid {...go} />
					<Kid {...tim} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* ---------------- FLASHBACK + AD ---------------- */
	/* 11. Gosha in the goal closes his eyes */
	{
		t0: 50.6,
		cam: [540, 1150, 2.6],
		score: true,
		draw: (t) => {
			const go: KidProps = {...GO(true), x: 540, y: GG - 4, look: 0, lookY: 0.2, lid: kf(t, [[51.0, 0.2], [51.8, 1]]), brow: -0.4, mouth: 'X', turn: 0, headTilt: drift(t, 5, 2) + kf(t, [[51, 0], [52, -5]]), armL: [16, 30], armR: [16, 30]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...go} />
				</Garages>
			);
		},
		over: (t) => <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={ramp(t, 52.3, 52.8) * 0.85} />,
		subY: 1780,
	},
	/* 12. the night: Gosha at the desk, the video won't load */
	{
		t0: 52.8,
		score: false,
		cam: [760, 1200, 1.5],
		plate: 'НОЧЬ ПЕРЕД МАТЧЕМ · 2:14',
		draw: (t) => {
			const gb: KidProps = {...GO(false), x: DESK_X - 140, y: RFY - 4, look: 0.2, lookY: 0.3, lid: 0.3, brow: kf(t, [[56.6, 0], [57.2, 0.7]]), mouth: t > 57.5 ? 'sad' : 'X', turn: 0.3, headTilt: drift(t, 5, 2) + shake(t, 57.6, 58.2, 4)};
			return (
				<GoshaRoom t={t} night={0.55} clean={0.5}>
					<Kid {...gb} {...phoneUp(gb)} />
					<Desk />
				</GoshaRoom>
			);
		},
		over: (t) => {
			const k = ramp(t, 53.3, 53.6);
			return (
				<g opacity={k}>
					<path d="M 330 990 L 650 760 L 930 760 Z" fill="#fff" opacity={0.12} />
					<circle cx={330} cy={990} r={34} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />
					<PhoneBig x={790} y={560} k={0.44} s={{k: 'vid', state: 'loading', noNet: kf(t, [[56.8, 0], [57.1, 1, 'out']])}} t={t} />
				</g>
			);
		},
		subY: 1780,
	},
	/* 13. POV: finger on the helmet */
	{
		t0: 58.2,
		score: false,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => {
			const PX = 540;
			const PY = 860;
			const K = 0.95;
			const hy = PY + (540 - SH / 2) * K;
			const fin = kf(t, [[58.3, 0], [58.8, 1, 'io'], [59.3, 1], [59.55, 0]]);
			const press = kf(t, [[58.8, 0], [58.9, 1], [59.1, 0]]);
			const on = kf(t, [[58.9, 0], [59.3, 1, 'out']]);
			return (
				<g>
					<HoldBack x={PX} y={PY} k={K} sleeve={'#3a4a5e'} sleeveSh={'#2c3a4c'} />
					<PhoneBig x={PX} y={PY} k={K} s={{k: 'ares', on, press: t > 58.9 ? kf(t, [[58.9, 0], [59.4, 1]]) : 0}} t={t} />
					<HoldHand x={PX} y={PY} k={K} />
					{fin > 0 && <Finger x={PX + (1 - fin) * 520} y={hy + (1 - fin) * 900 + press * 6} k={1} press={press} sleeve={'#3a4a5e'} />}
				</g>
			);
		},
		subY: 1740,
	},
	/* 14. POV: the goalkeeper video plays */
	{
		t0: 59.9,
		score: false,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#1e2028" />,
		over: (t) => (
			<g>
				<HoldBack x={540} y={860} k={0.95} sleeve={'#3a4a5e'} sleeveSh={'#2c3a4c'} />
				<PhoneBig x={540} y={860} k={0.95} s={{k: 'vid', state: 'play', prog: kf(t, [[59.9, 0.05], [60.9, 0.3]])}} t={t} />
				<HoldHand x={540} y={860} k={0.95} />
			</g>
		),
		subY: 1740,
	},
	/* 15. Ares card */
	{
		t0: 60.9,
		score: false,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#070505" />,
		html: (t, lt) => <AresCard lt={lt} />,
		noSubs: true,
		grade: 0,
	},
	/* 16. the lesson: look at the support foot */
	{
		t0: 63.15,
		cam: [540, 960, 1],
		plate: 'НОЧЬ ПЕРЕД МАТЧЕМ · 2:31',
		score: false,
		draw: (t) => <FootClose t={t + 10.8} />,
		over: (t) => {
			const k = ramp(t, 64.5, 64.9);
			const k2 = ramp(t, 66.1, 66.5);
			return (
				<g>
					<g opacity={k} transform="translate(540 520)">
						<rect x={-330} y={-60} width={660} height={120} rx={20} fill="rgba(22,15,12,0.9)" stroke="#fa625b" strokeWidth={5} />
						<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#fff" textDecoration="line-through">СМОТРИ НА МЯЧ</text>
					</g>
					<g opacity={k2} transform="translate(540 680)">
						<rect x={-440} y={-64} width={880} height={128} rx={20} fill="#fbd75e" stroke={OL} strokeWidth={5} />
						<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={58} fill="#2a1d16">СМОТРИ НА ОПОРНУЮ НОГУ</text>
					</g>
				</g>
			);
		},
		subY: 1720,
	},
	/* 17. back in the goal: eyes open, he stares at the foot */
	{
		t0: 68.4,
		cam: [560, 1150, 2.3],
		score: true,
		draw: (t) => {
			const go: KidProps = {...GO(true), x: 540, y: GG - 4, look: 0.4, lookY: kf(t, [[70.6, 0], [71.2, 0.9]]), lid: kf(t, [[68.5, 1], [68.9, 0]]), brow: 0.8, mouth: talk(t, 'narr') ?? 'X', turn: 0.2, headTilt: drift(t, 5, 2) + kf(t, [[70.6, 0], [71.2, 8]]), armL: [48, 40], armR: [48, 40], handL: 'open', handR: 'open', legL: [-14, 16], legR: [14, 16]};
			return (
				<Garages t={t} dawn={1}>
					<Post x={320} />
					<Post x={760} />
					<Kid {...go} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 18. close-up: the support foot points left */
	{
		t0: 72.6,
		cam: [540, 960, 1],
		draw: (t) => <FootClose t={t} />,
		subY: 1720,
	},
	/* 19. penalty 4 — he waits, jumps left, catches it */
	{
		t0: 74.7,
		cam: [560, 1200, 1.15],
		score: true,
		draw: (t) => {
			const caught = t > PEN4.kick + flyT;
			return <PenScene t={t} P={PEN4} go={caught ? {mouth: 'smile', brow: 0.6} : {mouth: 'X', brow: 0.8}} cheer={caught ? ramp(t, PEN4.kick + flyT, PEN4.kick + flyT + 0.3) : 0} tim={{mouth: caught ? 'O' : 'X'}} />;
		},
		over: (t) => (t > PEN4.kick + flyT && t < 77.5 ? <text x={540} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={130} fill="#fbd75e" stroke={OL} strokeWidth={10} paintOrder="stroke">ПОЙМАЛ!</text> : null),
		subY: 1780,
	},
	/* 20. Liza claps — catches herself — crosses arms: «Пф. Случайно поймал, дурак» */
	{
		t0: 77.4,
		cam: [720, 1260, 1.6],
		draw: (t) => {
			const clapping = t < 78.6;
			const clap = Math.abs(Math.sin(t * 14));
			const lb: KidProps = {...LZ, x: 800, y: GG - 10, brow: clapping ? -0.2 : 0.7, mouth: clapping ? 'smile' : talk(t, 'liza') ?? 'pout', turn: clapping ? -0.3 : 0.6, look: clapping ? -0.8 : 1, lookY: 0, lid: clapping ? 0 : 0.3, tsun: !clapping, blush: clapping ? 0.3 : undefined, headTilt: drift(t, 41, 2) + (clapping ? 0 : -8), legL: [-3, 3], legR: [3, 3]} as KidProps;
			const cx = 800;
			const cy = GG - 10 - 0.42 * 360;
			const ar = reachArm(lb, 1, cx + 6 + clap * 30, cy);
			const al = reachArm(lb, -1, cx - 6 - clap * 30, cy);
			const pal: KidProps = {...PAL, x: 990, y: GG - 4, look: -0.9, lookY: 0.2, lid: 0.35, brow: 0.2, mouth: 'smile', turn: -0.5, headTilt: drift(t, 31, 2) + nod(t, 79.2, 0.6, 8), armL: [30, 120], armR: [30, 120]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...pal} />
					<Kid {...lb} {...(clapping ? {armR: ar, armL: al, handR: 'open', handL: 'open'} : {crossed: true})} />
					<Dog x={640} y={GG - 6} s={0.55} t={t} sit />
					<Kid {...GO(true)} x={480} y={GG - 4} look={1} lookY={0} lid={0} brow={0.3} mouth={t > 80.5 ? 'smile' : 'O'} turn={0.5} blush={kf(t, [[79.5, 0], [80.2, 0.8]])} armL={[16, 30]} armR={[30, 90]} hold={<Ball x={0} y={-10} r={40} />} holdRot={0} headTilt={drift(t, 5, 2) + 4} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 21. Timur, furious: «Последний бьёшь ты» — points at Gosha */
	{
		t0: 82.5,
		cam: [680, 1240, 1.7],
		score: true,
		draw: (t) => {
			const tim: KidProps = {...TIM, x: 840, y: GG - 4, look: -0.9, lookY: 0.1, lid: 0.35, brow: 1, mouth: talk(t, 'timur') ?? 'sad', turn: -0.5, headTilt: drift(t, 11, 2) - 6 + shake(t, 86.2, 87.0, 5), armR: [16, 30], armL: [kf(t, [[83.4, 16], [83.7, 80]]), kf(t, [[83.4, 30], [83.7, 5]])], handL: 'point', legL: [-4, 3], legR: [4 + kf(t, [[83.5, 0], [83.8, -18], [84.1, 0]]), 3]};
			const go: KidProps = {...GO(true), x: 500, y: GG - 4, look: 0.9, lookY: 0, lid: 0, brow: -0.5, mouth: 'O', turn: 0.4, headTilt: drift(t, 5, 2), armL: [16, 30], armR: [30, 90], hold: <Ball x={0} y={-10} r={40} />, holdRot: 0, legL: [-4 - kf(t, [[83.8, 0], [84.1, 14]]), 3], legR: [4, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...go} />
					<Kid {...tim} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 22. Liza shouts, then blushes: «Я… я не переживаю, ясно?!» */
	{
		t0: 88.6,
		cam: [820, 1150, 2.4],
		draw: (t) => {
			const shout = t < 91.0;
			void 0;
			const lb: KidProps = {...LZ, x: 820, y: GG - 10, brow: shout ? 1 : -0.3, mouth: talk(t, 'liza') ?? (shout ? 'A' : 'pout'), turn: shout ? -0.4 : 0.6, look: shout ? -0.9 : 1, lookY: shout ? 0 : 0.3, lid: shout ? 0 : 0.35, blush: shout ? 0.4 : 1, tsun: !shout, headTilt: drift(t, 41, 2) + (shout ? 6 : -10), legL: [-3, 3], legR: [3, 3]} as KidProps;
			return (
				<Garages t={t} dawn={1}>
					<Kid {...lb} {...(shout ? {armL: [14, 6], armR: [14, 6], handL: 'fist', handR: 'fist', lean: 6} : t < 91.2 ? {armL: [40, 100], armR: [40, 100], handL: 'fist', handR: 'fist'} : {crossed: true})} />
				</Garages>
			);
		},
		subY: 1780,
	},
	/* 23. Gosha at the spot with the ball; Timur in the goal */
	{
		t0: 95.3,
		cam: (lt) => [670, 1180, 1.5 + lt * 0.04],
		score: true,
		draw: (t) => {
			const go: KidProps = {...GO(true), x: 800, y: GG + 250, s: 0.5, look: -0.6, lookY: -0.2, lid: kf(t, [[98.4, 0.1], [98.7, 0.45]]), brow: -0.6, mouth: talk(t, 'narr') ?? 'X', turn: 0, blush: 0, headTilt: drift(t, 5, 2), armL: [16, 30], armR: [16, 30], legL: [-6 + Math.sin(t * 30) * 3, 4], legR: [6, 4]};
			const tim: KidProps = {...TIM, x: 540, y: GG - 4, look: 0, lookY: 0.2, lid: 0.2, brow: 0.8, mouth: 'smile', turn: 0, armL: [60, 40], armR: [60, 40], handL: 'open', handR: 'open', legL: [-14, 14], legR: [14, 14], headTilt: drift(t, 11, 2)};
			return (
				<Garages t={t} dawn={1}>
					<Crowd t={t} xs={[115, 215, 905, 1005]} />
					<Post x={320} />
					<Post x={760} />
					<Kid {...tim} />
					<Kid {...go} />
					<BackHead x={800} y={GG + 250} s={0.5} />
					<Ball x={700} y={GG + 236} r={30} />
				</Garages>
			);
		},
		subY: 1720,
	},
	/* 24. the choice А/Б/В */
	{
		t0: 101.2,
		cam: [560, 1200, 1.15],
		score: true,
		draw: (t) => (
			<Garages t={t} dawn={1}>
				<Crowd t={t} xs={[115, 215, 905, 1005]} />
				<Post x={320} />
				<Post x={760} />
				<Kid {...TIM} x={540} y={GG - 4} look={0} lookY={0.2} lid={0.2} brow={0.8} mouth="smile" armL={[60, 40]} armR={[60, 40]} handL="open" handR="open" legL={[-14, 14]} legR={[14, 14]} />
				<Kid {...GO(true)} x={800} y={GG + 250} s={0.5} turn={0} look={0} lookY={-0.2} lid={0.2} brow={-0.4} mouth={talk(t, 'narr') ?? 'X'} armL={[16, 30]} armR={[16, 30]} headTilt={drift(t, 5, 2)} />
				<BackHead x={800} y={GG + 250} s={0.5} />
				<Ball x={700} y={GG + 236} r={30} />
			</Garages>
		),
		over: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.5 * ramp(t, 101.5, 101.9)} />
				<Choice y={600} letter="А" title="В УГОЛ СО ВСЕЙ СИЛЫ" sub="как в стену гаража в первой серии" c="#fbd75e" k={ramp(t, 101.7, 102.05)} />
				<Choice y={840} letter="Б" title="ПАНЕНКА ПО ЦЕНТРУ" sub="нагло — Тимур прыгнет" c="#9ad0ff" k={ramp(t, 102.2, 102.55)} />
				<Choice y={1080} letter="В" title="ОБМАНУТЬ ОПОРНОЙ НОГОЙ" sub="то, что он узнал ночью" c="#f9a487" k={ramp(t, 102.7, 103.05)} />
			</g>
		),
		subY: 1440,
	},
	/* 25. end card */
	{
		t0: 108.7,
		cam: [600, 1240, 1.1],
		draw: (t) => (
			<Garages t={t} dawn={1}>
				<Kid {...PAL} x={760} y={GG - 4} look={-0.6} lookY={0} lid={0.35} brow={0.4} mouth="X" turn={-0.3} armL={[30, 120]} armR={[30, 120]} headTilt={drift(t, 31, 3) + nod(t, 112, 0.6, 6)} />
				<Kid {...GO(true)} x={430} y={GG - 4} look={0.8} lookY={0} lid={0.1} brow={-0.4} mouth="X" armL={[16, 30]} armR={[30, 90]} hold={<Ball x={0} y={-10} r={40} />} holdRot={0} blush={0.5} turn={0.4} headTilt={drift(t, 5, 3)} legL={[-2 + Math.sin(t * 2) * 3, 3]} legR={[2, 3]} />
				<Kid {...LZ} x={1000} y={GG - 10} crossed tsun look={-1} lookY={0} lid={0.3} mouth="pout" turn={kf(t, [[113, -0.5], [113.3, 0.4], [114.5, 0.4], [114.8, -0.5]])} headTilt={-6 + drift(t, 41, 3)} blush={kf(t, [[113.2, 0.6], [113.6, 1]])} />
			</Garages>
		),
		html: (t, lt) => (
			<>
				<AresFrame lt={lt} />
				<div style={{position: 'absolute', left: 70, right: 70, top: 560, padding: '34px 40px', borderRadius: 36, background: 'rgba(7,5,5,0.9)', border: '4px solid #ff2b1c', textAlign: 'center', fontFamily: MONT_F, fontWeight: 800, fontSize: 60, lineHeight: '74px', color: '#fff', opacity: kf(lt, [[0.3, 0], [0.7, 1]]), transform: `translateY(${(1 - kf(lt, [[0.3, 0], [0.7, 1, 'out']])) * 30}px)`}}>
					Чтобы продолжение вышло быстрее — найди в Телеграме <span style={{color: '#ff2b1c'}}>ARES VPN БОТ</span> и запусти
				</div>
			</>
		),
		noSubs: true,
		noFlash: true,
	},
];

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	const t1 = SHOTS[i + 1]?.t0 ?? TOTAL;
	return {s, i, lt: t - s.t0, dur: t1 - s.t0};
};

/* ---- subtitles ---- */
type W = {text: string; start: number; end: number};
type Phrase = {who: string; words: W[]};
const PHRASES: Phrase[] = (() => {
	const out: Phrase[] = [];
	for (const s of SEGS) {
		let cur: W[] = [];
		s.words.forEach(([w, a, b], i) => {
			cur.push({text: w.replace(/[«»]/g, ''), start: a, end: b});
			const endS = /[.?!:…]$/.test(w.replace(/[«»]/g, ''));
			const comma = /,$/.test(w);
			const last = i === s.words.length - 1;
			const n = cur.length;
			if (last || (endS && n >= 2) || (comma && n >= 5) || n >= 6) {
				out.push({who: s.who, words: cur});
				cur = [];
			}
		});
		if (cur.length) out.push({who: s.who, words: cur});
	}
	return out;
})();
const HOT: Record<string, string> = {
	'ворота.': '#fbd75e',
	'уши.': '#fbd75e',
	'Лиза.': '#f6a8b8',
	'биноклем.': '#fbd75e',
	'Плесень.': '#fa625b',
	'раньше.': '#fa625b',
	'Лицом.': '#fbd75e',
	'гол.': '#fa625b',
	'ноль.': '#fa625b',
	'ночь.': '#fbd75e',
	'Ares': '#fa625b',
	'VPN': '#fa625b',
	'VPN,': '#fa625b',
	'Телеграме.': '#fbd75e',
	'Телеграме': '#fbd75e',
	'опорную': '#fbd75e',
	'ногу.': '#fbd75e',
	'влево.': '#fbd75e',
	'поймал.': '#fbd75e',
	'дурак.': '#f6a8b8',
	'район.': '#fa625b',
	'ясно?!': '#f6a8b8',
	'учил.': '#fa625b',
	'комментариях.': '#fbd75e',
};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} color={ph.who === 'narr' ? undefined : ph.who === 'liza' ? '#f6b8c8' : '#f9c487'} />;
};

export const RealFilm3: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const push = 1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]);
	const z = z0 * push;
	const ad = t >= 52.8 && t < 63.15;
	const plate = shot.plate === undefined ? 'СУББОТА · 5 ПЕНАЛЬТИ' : shot.plate;
	const noPlate = t >= 58.2 && t < 63.15;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<MontFont />
			<Audio src={staticFile('real/soundtrack3.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.grade !== 0 && <Grade k={shot.grade ?? 1} />}
				{shot.over?.(t, lt)}
				{plate && !noPlate && t < 108.7 && <DayPlate text={plate} y={220} />}
				{shot.score !== false && t < 108.7 && <Score a={scoreA(t)} b={0} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{shot.html?.(t, lt)}
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1430} />}
			{ad && <AdTag />}
		</AbsoluteFill>
	);
};
