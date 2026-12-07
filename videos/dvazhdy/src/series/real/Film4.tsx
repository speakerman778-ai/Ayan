import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, drift, kf, mouthAt} from '../antarctica/KidRig';
import {AresFrame, MontFont, MONT as MONT_F} from '../zamelo/AresFrame';
import {reachArm} from '../okno/rig';
import tl from './timeline4.json';
import {Ball, GG, GOSHA_FIT, Garages, TIMUR} from './Sets';
import {Choice, Dog, GO, LZ, PAL, Post} from './Film2';
import {BackHead, Crowd, TIM} from './Film3';

export const REAL4_SECONDS = tl.total;
const TOTAL = tl.total;

type Seg = {who: string; start: number; end: number; words: [string, number, number][]};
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
const step = (t: number, a: number, b: number, per = 0.5) => (t > a && t < b ? Math.sin(((t - a) / per) * Math.PI) : 0);

/* ---- viewer comment card (TikTok-like) ---- */
const Comment: React.FC<{k: number}> = ({k}) => (
	<g transform={`translate(540 ${400 - (1 - k) * 40})`} opacity={k}>
		<rect x={-470} y={-110} width={940} height={220} rx={30} fill="rgba(250,247,240,0.96)" stroke={OL} strokeWidth={5} />
		<circle cx={-380} cy={-30} r={46} fill="#5a7ab0" stroke={OL} strokeWidth={4} />
		<path d="M -405 -20 q 25 -40 50 0 M -395 -45 a 6 6 0 1 0 1 0 M -365 -45 a 6 6 0 1 0 1 0" stroke="#fff" strokeWidth={5} fill="none" />
		<text x={-310} y={-58} fontFamily={COND} fontWeight={700} fontSize={34} fill="#8a8a8a">
			комментарий зрителя
		</text>
		<text x={-310} y={-8} fontFamily={COND} fontWeight={700} fontSize={44} fill="#1a1a1a">
			Год учился стоять на воротах.
		</text>
		<text x={-310} y={46} fontFamily={COND} fontWeight={700} fontSize={44} fill="#1a1a1a">
			Реал уже приехать и уехать успел
		</text>
		<path d="M 400 70 c -14 -14 -30 0 -16 14 l 16 14 l 16 -14 c 14 -14 -2 -28 -16 -14 z" fill="#fa625b" />
	</g>
);
const Counter: React.FC<{k: number}> = ({k}) => (
	<g transform={`translate(540 640) scale(${0.8 + 0.2 * k})`} opacity={k}>
		<rect x={-330} y={-62} width={660} height={124} rx={20} fill="#fbd75e" stroke={OL} strokeWidth={6} />
		<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={66} fill="#2a1d16">
			ДО РЕАЛА: 275 ДНЕЙ
		</text>
	</g>
);

/* ---- close-up of a support foot (dir 1 = toe points right) ---- */
const Foot: React.FC<{t: number; dir: 1 | -1; pants: string; pantsSh: string; shoe: string; shoeSh: string; arrowAt: number; ball?: boolean}> = ({t, dir, pants, pantsSh, shoe, shoeSh, arrowAt, ball = true}) => {
	const arrow = kf(t, [[arrowAt, 0], [arrowAt + 0.4, 1, 'out']]);
	const plant = kf(t, [[arrowAt - 1.0, -260], [arrowAt - 0.6, 0, 'out']]);
	return (
		<g>
			<rect x={-200} y={0} width={1500} height={2200} fill="#4a4a44" />
			<rect x={-200} y={1200} width={1500} height={1000} fill="#3a3a36" />
			{Array.from({length: 30}).map((_, k) => (
				<circle key={k} cx={(k * 197) % 1100} cy={1250 + ((k * 131) % 600)} r={6 + (k % 4) * 3} fill="#2c2c28" />
			))}
			<g transform={`translate(${dir === 1 ? 1080 : 0} ${plant}) scale(${dir === 1 ? -1 : 1} 1)`}>
				<path d="M 640 300 L 760 300 L 740 1000 L 620 1000 Z" fill={pants} stroke={OL} strokeWidth={10} />
				<path d="M 650 400 L 700 980" stroke={pantsSh} strokeWidth={26} />
				<path d="M 760 980 Q 770 1180 720 1220 L 330 1230 Q 250 1220 260 1150 Q 300 1080 450 1060 L 620 990 Z" fill={shoe} stroke={OL} strokeWidth={10} strokeLinejoin="round" />
				<path d="M 262 1170 L 740 1180" stroke={shoeSh} strokeWidth={22} />
				{[0, 1, 2].map((k) => (
					<line key={k} x1={480 + k * 50} y1={1075 - k * 18} x2={520 + k * 50} y2={1100 - k * 18} stroke={OL} strokeWidth={8} />
				))}
			</g>
			<ellipse cx={540} cy={1240} rx={300} ry={26} fill="#000" opacity={0.35} />
			{ball && (
				<g transform={`translate(${dir === 1 ? 140 : 940} 1060)`}>
					<Ball x={0} y={0} r={150} />
				</g>
			)}
			{arrow > 0 && (
				<g opacity={arrow} transform={dir === 1 ? `translate(${700 + arrow * 60} 820) scale(-1 1)` : `translate(${380 - arrow * 60} 820)`}>
					<path d="M 260 0 L 0 0 M 0 0 L 70 -60 M 0 0 L 70 60" stroke="#fbd75e" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />
				</g>
			)}
		</g>
	);
};

/* ---- the last kick, seen from behind Gosha ---- */
const KICK = 34.0;
const GOAL = 36.2;
const RUN0 = 27.7;
const RUN1 = 29.6;
const KickScene: React.FC<{t: number; cheer?: number}> = ({t, cheer = 0}) => {
	// run-up (two parts: before the foot close-up and the last step before the kick)
	const r1 = kf(t, [[RUN0, 0], [RUN1, 1, 'io']]);
	const r2 = kf(t, [[33.3, 0], [KICK, 1, 'out']]);
	const gx = 940 - 120 * r1 - 70 * r2;
	const gy = GG + 330 - 50 * r1 - 30 * r2;
	const st = step(t, RUN0, RUN1, 0.48) + step(t, 33.3, KICK, 0.35);
	const kickLeg = kf(t, [[KICK - 0.2, -25], [KICK, 55, 'out'], [KICK + 0.4, 10]]);
	const kicking = t > KICK - 0.2 && t < KICK + 0.6;
	const go: KidProps = {...GO(true), x: gx, y: gy, s: 0.5, look: 0, lookY: -0.2, lid: 0, brow: -0.4, mouth: 'X', turn: 0, armL: [20 + st * 18, 30], armR: [20 - st * 18, 30], legL: kicking ? [-8, 4] : [-6 - st * 18, 5], legR: kicking ? [kickLeg, 20] : [6 + st * 18, 5], lean: (r1 > 0 && r1 < 1) || (r2 > 0 && r2 < 1) ? 6 : 0, headTilt: drift(t, 5, 2), rootY: Math.abs(st) * 6};
	if (cheer > 0) {
		go.armL = [150, 20];
		go.armR = [150, 20];
		go.handL = 'fist';
		go.handR = 'fist';
		go.rootY = Math.max(0, Math.sin(t * 9)) * 30 * cheer;
	}
	// Timur: watches the foot, dives right (screen right) at the kick
	const dk = kf(t, [[KICK + 0.05, 0], [KICK + 0.4, 1, 'out']]);
	const land = kf(t, [[KICK + 0.4, 0], [KICK + 0.65, 1, 'in']]);
	const tx = 540 + 130 * dk;
	const rot = 72 * dk + 18 * land;
	const lift = Math.sin(Math.min(1, dk) * Math.PI) * 60 - dk * 20 - land * 95;
	const tim: KidProps = {...TIM, x: tx, y: GG - 4, look: t < KICK ? 0.2 : -0.9, lookY: t < KICK ? 0.9 : 0.1, lid: 0.15, brow: 0.6, mouth: t > GOAL ? 'O' : 'X', turn: 0, armL: dk > 0 ? [150, 10] : [60, 40], armR: dk > 0 ? [150, 10] : [60, 40], handL: 'open', handR: 'open', legL: [-14, 14], legR: [14, 14], headTilt: drift(t, 11, 2)};
	// ball: rolls slowly into the left corner
	const bf = kf(t, [[KICK, 0], [GOAL, 1, 'out']]);
	const bx0 = 700;
	const by0 = GG + 236;
	const bx = bx0 + (390 - bx0) * bf;
	const by = by0 + (GG - 34 - by0) * bf;
	const net = t > GOAL && t < GOAL + 1.2 ? Math.sin((t - GOAL) * 20) * 10 * (1 - (t - GOAL) / 1.2) : 0;
	const ballX = t < KICK ? bx0 - 4 + 90 * r2 * 0 : bx;
	return (
		<Garages t={t} dawn={1}>
			<Crowd t={t} xs={[115, 215, 905, 1005]} cheer={cheer} />
			<g transform={`translate(${net} 0)`}>
				<Post x={320} />
			</g>
			<Post x={760} />
			<g transform={`translate(0 ${-lift}) rotate(${rot} ${tx} ${GG - 150})`}>
				<Kid {...tim} />
			</g>
			<Ball x={ballX} y={t < KICK ? by0 : by} r={30 - 14 * bf} rot={bf * 700} />
			<Kid {...go} />
			<BackHead x={gx} y={gy + (go.rootY ? -go.rootY : 0)} s={0.5} />
		</Garages>
	);
};

type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; html?: (t: number, lt: number) => React.ReactNode; subY?: number; plate?: string | null; noFlash?: boolean; grade?: number; noSubs?: boolean};

const SHOTS: Shot[] = [
	/* 1. hook: Gosha at the spot, viewer's comment, embarrassed */
	{
		t0: 0,
		cam: [560, 1260, 1.6],
		draw: (t) => {
			const gb: KidProps = {...GO(true), x: 540, y: GG - 4, look: t < 7.3 ? 0 : 0.2, lookY: t < 7.3 ? (t < 2 ? -0.5 : 0) : 0.9, lid: t > 7.3 ? 0.35 : 0.1, brow: t < 2.2 ? 0.6 : -0.2, mouth: talk(t, 'gosha') ?? 'X', turn: 0, blush: kf(t, [[0.3, 0], [1.2, 0.8], [6, 0.8], [7, 0.3]]), headTilt: drift(t, 5, 2) + nod(t, 0.5, 0.5, 6) + shake(t, 2.25, 2.75, 5) + (t > 7.3 ? 8 : 0), armL: [16, 30], armR: [kf(t, [[2.8, 16], [3.1, 70], [4.0, 70], [4.3, 16]]), kf(t, [[2.8, 30], [3.1, 100], [4.0, 100], [4.3, 30]])], handR: t > 2.9 && t < 4.1 ? 'point' : 'open', legL: [-4 + Math.sin(t * 2.2) * 3, 3], legR: [4, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Post x={250} />
					<Kid {...gb} />
					<Ball x={690} y={GG - 34} r={34} rot={0} />
				</Garages>
			);
		},
		over: (t) => (
			<g>
				<Comment k={kf(t, [[0.1, 0], [0.5, 1, 'out'], [8.9, 1], [9.4, 0]])} />
				<Counter k={kf(t, [[5.9, 0], [6.25, 1, 'out'], [8.9, 1], [9.4, 0]])} />
			</g>
		),
	},
	/* 2. Timur in the goal, claps the gloves, mocks */
	{
		t0: 9.6,
		cam: [560, 1200, 1.4],
		draw: (t) => {
			const tb: KidProps = {...TIM, x: 540, y: GG - 4, look: 0.3, lookY: 0.4, lid: 0.35, brow: 0.6, mouth: talk(t, 'timur') ?? 'smile', turn: 0, headTilt: drift(t, 11, 2) + nod(t, 11.6, 0.5, 6), legL: [-14, 14], legR: [14, 14]};
			const clap = Math.abs(Math.sin(t * 9));
			const cy = GG - 4 - 0.45 * 340;
			const clapping = t < 10.6 || t > 13.4;
			return (
				<Garages t={t} dawn={1}>
					<Crowd t={t} xs={[115, 215, 905, 1005]} />
					<Post x={320} />
					<Post x={760} />
					<Kid {...tb} {...(clapping ? {armR: reachArm(tb, 1, 548 + clap * 34, cy), armL: reachArm(tb, -1, 532 - clap * 34, cy), handL: 'open', handR: 'open'} : {armL: [60, 40], armR: [kf(t, [[11.3, 60], [11.6, 80]]), 40], handL: 'open', handR: 'point'})} />
				</Garages>
			);
		},
	},
	/* 3. Palych puts a hand on Gosha's shoulder: «Не торопись. Обмани его» */
	{
		t0: 14.3,
		cam: [660, 1240, 1.75],
		draw: (t) => {
			const gb: KidProps = {...GO(true), x: 540, y: GG - 4, look: 0.8, lookY: 0.1, lid: 0, brow: -0.3, mouth: 'X', turn: 0.4, headTilt: drift(t, 5, 2) + nod(t, 16.6, 0.5, 6), armL: [16, 30], armR: [16, 30], legL: [-4, 3], legR: [4, 3]};
			const pb: KidProps = {...PAL, x: 790, y: GG - 4, look: -0.9, lookY: 0.3, lid: 0.35, brow: 0.5, mouth: talk(t, 'palych') ?? 'X', turn: -0.5, headTilt: drift(t, 31, 2) + nod(t, 15.9, 0.5, 4)};
			const sh: [number, number] = [610, GG - 4 - 0.42 * 640];
			const reach = kf(t, [[14.4, 0], [14.8, 1, 'out']]);
			const pr = reachArm(pb, 1, sh[0], sh[1]);
			return (
				<Garages t={t} dawn={1}>
					<Post x={320} />
					<Kid {...gb} />
					<Kid {...pb} armR={[16 + (pr[0] - 16) * reach, 30 + (pr[1] - 30) * reach]} handR="open" armL={[16, 30]} />
				</Garages>
			);
		},
	},
	/* 4. Gosha closes his eyes */
	{
		t0: 17.4,
		cam: [540, 1330, 2.5],
		draw: (t) => {
			const gb: KidProps = {...GO(true), x: 540, y: GG - 4, look: 0, lookY: 0.2, lid: kf(t, [[17.6, 0.2], [18.4, 1]]), brow: -0.4, mouth: talk(t, 'gosha') ?? 'X', turn: 0, headTilt: drift(t, 5, 2) + kf(t, [[18, 0], [19, -5]]), armL: [16, 30], armR: [16, 30]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...gb} />
				</Garages>
			);
		},
		over: (t) => <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={ramp(t, 18.9, 19.4) * 0.85} />,
	},
	/* 5. memory: the support foot */
	{
		t0: 19.4,
		cam: [540, 960, 1],
		plate: 'НОЧЬ ПЕРЕД МАТЧЕМ',
		draw: (t) => <Foot t={t} dir={-1} pants={TIMUR.pants} pantsSh={TIMUR.pantsSh} shoe={TIMUR.shoe} shoeSh={TIMUR.shoeSh} arrowAt={22.2} />,
		over: (t) => (
			<g opacity={ramp(t, 20.8, 21.2)} transform="translate(540 560)">
				<rect x={-440} y={-64} width={880} height={128} rx={20} fill="#fbd75e" stroke={OL} strokeWidth={5} />
				<text y={22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={58} fill="#2a1d16">
					СМОТРИ НА ОПОРНУЮ НОГУ
				</text>
			</g>
		),
	},
	/* 6. eyes open, sly: «Значит, его можно обмануть» */
	{
		t0: 24.6,
		cam: [540, 1330, 2.5],
		draw: (t) => {
			const gb: KidProps = {...GO(true), x: 540, y: GG - 4, look: kf(t, [[25.6, 0], [25.9, 0.6]]), lookY: 0.1, lid: kf(t, [[24.7, 1], [25.0, 0.3]]), brow: kf(t, [[25.6, 0], [25.9, 0.7]]), mouth: talk(t, 'gosha') ?? 'smile', turn: 0.15, headTilt: drift(t, 5, 2) + nod(t, 26.4, 0.6, 5) + 4, armL: [16, 30], armR: [16, 30]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...gb} />
				</Garages>
			);
		},
	},
	/* 7. run-up from behind */
	{
		t0: 27.4,
		cam: (lt) => [670, 1180, 1.35 + lt * 0.03],
		draw: (t) => <KickScene t={t} />,
	},
	/* 8. Gosha's foot plants pointing right */
	{
		t0: 29.6,
		cam: [540, 960, 1],
		draw: (t) => <Foot t={t} dir={1} pants={GOSHA_FIT.pants} pantsSh={GOSHA_FIT.pantsSh} shoe={GOSHA_FIT.shoe} shoeSh={GOSHA_FIT.shoeSh} arrowAt={30.3} />,
	},
	/* 9. Timur's eyes on the foot — he believes */
	{
		t0: 31.1,
		cam: [540, 1330, 2.5],
		draw: (t) => {
			const tb: KidProps = {...TIM, x: 540, y: GG - 4, look: kf(t, [[32.2, 0], [32.5, 0.7]]), lookY: kf(t, [[31.1, 0.9], [32.2, 0.9], [32.5, 0.2]]), lid: 0.15, brow: 0.7, mouth: t > 32.4 ? 'smile' : 'X', turn: kf(t, [[32.2, 0], [32.6, 0.25]]), headTilt: drift(t, 11, 2) + kf(t, [[32.2, 0], [32.6, 6]]), armL: [60, 40], armR: [60, 40], handL: 'open', handR: 'open'};
			return (
				<Garages t={t} dawn={1}>
					<Post x={320} />
					<Post x={760} />
					<Kid {...tb} />
				</Garages>
			);
		},
	},
	/* 10. the kick: Timur dives right, the ball rolls left */
	{
		t0: 33.3,
		cam: [600, 1200, 1.2],
		draw: (t) => <KickScene t={t} />,
		over: (t) => (t > GOAL + 0.1 ? <text x={540} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={170} fill="#fbd75e" stroke={OL} strokeWidth={10} paintOrder="stroke" opacity={ramp(t, GOAL + 0.1, GOAL + 0.3)} transform={`translate(540 760) scale(${1 + 0.15 * (1 - ramp(t, GOAL + 0.1, GOAL + 0.4))}) translate(-540 -760)`}>ГОЛ!</text> : null),
	},
	/* 11. the district goes wild */
	{
		t0: 38.3,
		cam: [560, 1220, 1.15],
		draw: (t) => <KickScene t={t} cheer={ramp(t, 38.3, 38.6)} />,
	},
	/* 12. Timur lies in the grass, Gosha can't believe it either */
	{
		t0: 40.5,
		cam: [600, 1300, 1.55],
		draw: (t) => {
			const tb: KidProps = {...TIM, x: 760, y: GG - 4, look: 0, lookY: -0.6, lid: 0.4, brow: -0.6, mouth: 'sad', turn: 0, armL: [16, 30], armR: [kf(t, [[41.8, 30], [42.0, 120], [42.2, 30], [42.4, 120], [42.6, 30]]), 40], handR: 'fist', headTilt: drift(t, 11, 2)};
			const gb: KidProps = {...GO(true), x: 360, y: GG - 4, look: 0.9, lookY: 0.3, lid: 0, brow: 0.8, mouth: talk(t, 'gosha') ?? 'O', turn: 0.4, headTilt: drift(t, 5, 2) + shake(t, 43.4, 44.0, 5), armL: [30, 60], armR: [30, 60], handL: 'open', handR: 'open', legL: [-4 + Math.sin(t * 2.4) * 3, 3], legR: [4, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Post x={250} />
					<ellipse cx={760} cy={GG - 4} rx={190} ry={18} fill="#000" opacity={0.3} />
					<g transform={`rotate(-84 ${760} ${GG - 40}) translate(0 ${-90})`}>
						<Kid {...tb} />
					</g>
					<Kid {...gb} />
					<Ball x={180} y={GG - 22} r={22} />
				</Garages>
			);
		},
	},
	/* 13. Liza claps, catches herself, crosses arms; soft: «Нормально ударил. Для вратаря» */
	{
		t0: 44.6,
		cam: [720, 1260, 1.6],
		draw: (t) => {
			const clapping = t < 45.9;
			const clap = Math.abs(Math.sin(t * 14));
			const lb: KidProps = {...LZ, x: 800, y: GG - 10, brow: clapping ? -0.2 : 0.3, mouth: clapping ? 'smile' : talk(t, 'liza') ?? (t > 48.6 ? 'smile' : 'X'), turn: clapping ? -0.3 : kf(t, [[45.9, 0.5], [47.8, 0.5], [48.2, -0.2]]), look: clapping ? -0.8 : kf(t, [[45.9, 1], [47.8, 1], [48.2, -0.8]]), lookY: 0, lid: clapping ? 0 : 0.25, blush: clapping ? 0.2 : kf(t, [[46, 0.3], [48.6, 0.7]]), headTilt: drift(t, 41, 2) + (clapping ? 0 : -5) + nod(t, 47.9, 0.5, 4), legL: [-3 + Math.sin(t * 2) * 3, 3], legR: [3, 3]} as KidProps;
			const cx = 800;
			const cy = GG - 10 - 0.42 * 360;
			return (
				<Garages t={t} dawn={1}>
					<Kid {...lb} {...(clapping ? {armR: reachArm(lb, 1, cx + 6 + clap * 30, cy), armL: reachArm(lb, -1, cx - 6 - clap * 30, cy), handR: 'open', handL: 'open'} : {crossed: true})} />
					<Dog x={640} y={GG - 6} s={0.55} t={t} sit />
					<Kid {...GO(true)} x={470} y={GG - 4} look={1} lookY={0} lid={0} brow={0.4} mouth={t > 48.4 ? 'smile' : 'O'} turn={0.5} blush={kf(t, [[46.5, 0], [47.5, 0.7]])} armL={[16, 30]} armR={[16, 30]} headTilt={drift(t, 5, 2) + 4} />
				</Garages>
			);
		},
	},
	/* 14. Gosha smiles, blushes: «Для Лизы это почти как „ты лучший“» */
	{
		t0: 49.2,
		cam: [540, 1330, 2.4],
		draw: (t) => {
			const gb: KidProps = {...GO(true), x: 540, y: GG - 4, look: 0.6, lookY: 0, lid: 0.2, brow: 0.3, mouth: talk(t, 'gosha') ?? 'smile', turn: 0.2, blush: 0.8, headTilt: drift(t, 5, 2) + nod(t, 49.5, 0.5, 5) + 5, armL: [16, 30], armR: [kf(t, [[50.4, 16], [50.7, 60], [52.2, 60], [52.5, 16]]), kf(t, [[50.4, 30], [50.7, 90], [52.2, 90], [52.5, 30]])], handR: 'open'};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...gb} />
				</Garages>
			);
		},
	},
	/* 15. Timur gets up, steps up to Gosha: «Это ничья. В воскресенье — матч» */
	{
		t0: 53.2,
		cam: [600, 1240, 1.6],
		draw: (t) => {
			const up = kf(t, [[53.4, 0], [54.2, 1, 'out']]);
			const stp = kf(t, [[54.3, 0], [55.0, 1, 'io']]);
			const sw = step(t, 54.3, 55.0, 0.35);
			const tb: KidProps = {...TIM, x: 860 - 90 * stp, y: GG - 4, look: -0.9, lookY: 0.1, lid: 0.3, brow: 0.9, mouth: talk(t, 'timur') ?? 'sad', turn: -0.5, rootY: -(1 - up) * 120, lean: (1 - up) * 35 - wob(t, 54.2, 5, 0.6), legL: [-4 - sw * 16 - (1 - up) * 30, 3 + (1 - up) * 30], legR: [4 + sw * 16 + (1 - up) * 30, 3 + (1 - up) * 30], armL: [16, 30], armR: [kf(t, [[56.6, 16], [56.9, 80], [58.4, 80], [58.7, 16]]), kf(t, [[56.6, 30], [56.9, 5], [58.4, 5], [58.7, 30]])], handR: 'point', headTilt: drift(t, 11, 2) - 5 + nod(t, 55.5, 0.5, 5)};
			const gb: KidProps = {...GO(true), x: 470, y: GG - 4, look: 0.9, lookY: 0, lid: 0, brow: 0.4, mouth: 'X', turn: 0.4, headTilt: drift(t, 5, 2), armL: [16, 30], armR: [16, 30], legL: [-4 - kf(t, [[54.7, 0], [55.0, 12], [55.4, 0]]), 3], legR: [4, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...gb} />
					<Kid {...tb} />
				</Garages>
			);
		},
	},
	/* 16. «А у меня в команде — только Палыч. И собака» */
	{
		t0: 59.5,
		cam: [620, 1260, 1.5],
		draw: (t) => {
			const lookPal = t > 61.9 && t < 63.0;
			const lookDog = t > 63.0;
			const gb: KidProps = {...GO(true), x: 540, y: GG - 4, look: lookPal ? 0.9 : lookDog ? -0.7 : 0, lookY: lookDog ? 0.6 : 0, lid: 0.3, brow: -0.3, mouth: talk(t, 'gosha') ?? 'X', turn: lookPal ? 0.4 : lookDog ? -0.3 : 0, headTilt: drift(t, 5, 2) + (lookDog ? -6 : 0), armL: [16, 30], armR: [16, 30], legL: [-4 + Math.sin(t * 2) * 3, 3], legR: [4, 3]};
			return (
				<Garages t={t} dawn={1}>
					<Kid {...PAL} x={800} y={GG - 4} look={-0.8} lookY={0.2} lid={0.35} brow={0.3} mouth="X" turn={-0.4} armL={[30, 120]} armR={[30, 120]} headTilt={drift(t, 31, 3) + nod(t, 62.3, 0.5, 5)} />
					<Kid {...gb} />
					<Dog x={330} y={GG - 6} s={0.55} t={t} sit />
				</Garages>
			);
		},
	},
	/* 17. the choice */
	{
		t0: 64.8,
		cam: [600, 1240, 1.15],
		draw: (t) => (
			<Garages t={t} dawn={1}>
				<Crowd t={t} xs={[115, 215, 905, 1005]} />
				<Kid {...PAL} x={800} y={GG - 4} look={-0.8} lookY={0.2} lid={0.35} mouth="X" turn={-0.4} armL={[30, 120]} armR={[30, 120]} headTilt={drift(t, 31, 3)} />
				<Kid {...GO(true)} x={540} y={GG - 4} look={0} lookY={-0.1} lid={0.1} brow={0.3} mouth={talk(t, 'gosha') ?? 'X'} armL={[16, 30]} armR={[30, 90]} hold={<Ball x={0} y={-10} r={40} />} holdRot={0} headTilt={drift(t, 5, 2)} />
				<Dog x={330} y={GG - 6} s={0.55} t={t} sit />
			</Garages>
		),
		over: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.5 * ramp(t, 65.0, 65.4)} />
				<Choice y={560} letter="А" title="ПОЗВАТЬ ЛИЗУ" sub="она же хлопала громче всех" c="#f6a8b8" k={ramp(t, 65.2, 65.55)} />
				<Choice y={800} letter="Б" title="ПАЦАНОВ СО ДВОРА" sub="те, что снимали на телефоны" c="#9ad0ff" k={ramp(t, 65.7, 66.05)} />
				<Choice y={1040} letter="В" title="УГОВОРИТЬ ТИМУРА" sub="играть за нас" c="#fbd75e" k={ramp(t, 66.2, 66.55)} />
			</g>
		),
	},
	/* 18. end card */
	{
		t0: 68.1,
		cam: [600, 1240, 1.1],
		draw: (t) => (
			<Garages t={t} dawn={1}>
				<Kid {...PAL} x={800} y={GG - 4} look={-0.6} lookY={0} lid={0.35} brow={0.4} mouth="X" turn={-0.3} armL={[30, 120]} armR={[30, 120]} headTilt={drift(t, 31, 3) + nod(t, 71, 0.6, 6)} />
				<Kid {...GO(true)} x={540} y={GG - 4} look={0.4} lookY={0} lid={0.1} brow={0.3} mouth="smile" armL={[16, 30]} armR={[30, 90]} hold={<Ball x={0} y={-10} r={40} />} holdRot={0} turn={0.2} headTilt={drift(t, 5, 3)} legL={[-2 + Math.sin(t * 2) * 3, 3]} legR={[2, 3]} />
				<Kid {...LZ} x={260} y={GG - 10} crossed look={0.8} lookY={0} lid={0.25} mouth="smile" turn={0.4} blush={0.5} headTilt={drift(t, 41, 3) + 4} />
				<Dog x={380} y={GG - 6} s={0.55} t={t} sit />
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
	'приврал.': '#fbd75e',
	'дней.': '#fbd75e',
	'пять.': '#fbd75e',
	'Плесень.': '#fa625b',
	'опорную': '#fbd75e',
	'ногу.': '#fbd75e',
	'обмануть.': '#fbd75e',
	'вправо.': '#fbd75e',
	'верит.': '#fa625b',
	'…Гол.': '#fbd75e',
	'ничья.': '#fa625b',
	'матч.': '#fa625b',
	'собака.': '#fbd75e',
	'лучший».': '#f6a8b8',
	'лучший.': '#f6a8b8',
	'комментариях.': '#fbd75e',
};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} strong color={ph.who === 'gosha' ? undefined : ph.who === 'liza' ? '#f6b8c8' : '#f9c487'} />;
};

export const RealFilm4: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = z0 * (1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const plate = shot.plate === undefined ? 'СУББОТА · ПОСЛЕДНИЙ УДАР' : shot.plate;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<MontFont />
			<Audio src={staticFile('real/soundtrack4.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.grade !== 0 && <Grade k={shot.grade ?? 1} />}
				{shot.over?.(t, lt)}
				{plate && t < 68.1 && <DayPlate text={plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{shot.html?.(t, lt)}
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1340} />}
		</AbsoluteFill>
	);
};
