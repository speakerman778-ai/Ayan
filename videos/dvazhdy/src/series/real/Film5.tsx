import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, Outfit, drift, kf, mouthAt} from '../antarctica/KidRig';
import {kidHand, reachArm} from '../okno/rig';
import tl from './timeline5.json';
import {Ball, GG, Garages, KID2, KID3, TIMUR} from './Sets';
import {Choice, Dog, GO, LZ, PAL, Post, phoneUp} from './Film2';

export const REAL5_SECONDS = tl.total;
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
const hop = (t: number, at: number, len = 0.45, h = 40) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI) * h : 0);

/* ---------------- cast ---------------- */
const hairs: [string, string][] = [['#c89a5a', '#e0b87a'], ['#2a1c14', '#4a3a2e'], ['#a85a2a', '#c87a4a']];
const RON_O: Outfit = {...KID2, hair: hairs[0][0], hairHi: hairs[0][1]};
const MES_O: Outfit = {...KID3, hair: hairs[1][0], hairHi: hairs[1][1]};
const SEN_O: Outfit = {...KID3, top: '#8a5a9a', topSh: '#6e4880', hair: hairs[2][0], hairHi: hairs[2][1]};
const SIX_O: Outfit = {kind: 'hoodie', top: '#e8a93a', topSh: '#c98e28', pants: '#3a3e4a', pantsSh: '#2a2e38', shoe: '#e8e4dc', shoeSh: '#bdb8ae', hair: '#5a4630', hairHi: '#7a6648'};
const TEAM_T: Outfit = {kind: 'jersey', accent: '#f2f0ea', accent2: '#e0402e', num: '7', top: '#22242a', topSh: '#16181c', pants: '#22242a', pantsSh: '#16181c', shoe: '#f2f0ea', shoeSh: '#c8c4ba', hair: '#3a2a20', hairHi: '#5a4636'};
type P = Omit<KidProps, 'x' | 'y'>;
const RON: P = {id: 'ron', s: 0.4, headS: 1.08, outfit: RON_O, seed: 70};
const MES: P = {id: 'mes', s: 0.4, headS: 1.08, outfit: MES_O, seed: 71, glasses: true};
const SEN: P = {id: 'sen', s: 0.4, headS: 1.08, outfit: SEN_O, seed: 72, headwear: 'pompom', hat: '#3a7ac8', hatSh: '#2a5a98'};
const SIX: P = {id: 'six', s: 0.3, headS: 1.22, outfit: SIX_O, seed: 73};
const TIM: P = {id: 'tim', s: 0.45, headS: 1.08, outfit: TIMUR, seed: 11};
const G = (o: Partial<KidProps> = {}): KidProps => ({...GO(true), x: 300, y: GG - 4, ...o} as KidProps);
const idle = (t: number, seed: number): Partial<KidProps> => ({headTilt: drift(t, seed, 3), legL: [-3 + Math.sin(t * 1.7 + seed) * 2, 3], legR: [3, 3]});
const phones = (P: KidProps, k: number) => (k > 0.02 ? phoneUp(P, k) : {});

/* big cap for the little one */
const Cap: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -130 0 Q -130 -120 0 -124 Q 130 -120 130 0 Z" fill="#d83a2a" stroke={OL} strokeWidth={8} />
		<path d="M 60 -6 L 250 8 Q 250 30 90 24 Z" fill="#a82a1e" stroke={OL} strokeWidth={7} />
		<text x={0} y={-40} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={70} fill="#fff">
			6
		</text>
	</g>
);
const Poster: React.FC = () => (
	<g>
		<rect x={-170} y={-70} width={340} height={140} rx={6} fill="#f6f2e6" stroke={OL} strokeWidth={6} />
		<text x={0} y={-12} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill="#d83a2a">
			ГОША,
		</text>
		<text x={0} y={44} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={46} fill="#2a4a8a">
			НЕ ПРОПУСТИ
		</text>
	</g>
);
const Bench: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		{[-150, 150].map((l) => <rect key={l} x={l - 10} y={-80} width={20} height={80} fill="#4a3424" stroke={OL} strokeWidth={5} />)}
		<rect x={-200} y={-100} width={400} height={26} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
		<rect x={-200} y={-200} width={400} height={22} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
		<rect x={-200} y={-160} width={400} height={22} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
	</g>
);
const Tag: React.FC<{x: number; y: number; text: string; c: string; k: number}> = ({x, y, text, c, k}) =>
	k > 0 ? (
		<g transform={`translate(${x} ${y - (1 - k) * 30}) scale(${0.7 + 0.3 * k})`} opacity={k}>
			<rect x={-text.length * 13 - 20} y={-34} width={text.length * 26 + 40} height={58} rx={14} fill="rgba(22,15,12,0.92)" stroke={c} strokeWidth={4} />
			<text y={10} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill={c}>
				{text}
			</text>
		</g>
	) : null;
/* chalk/stick scheme on the ground */
const Scheme: React.FC<{k: number}> = ({k}) => {
	const L = (d: string, a: number, b: number) => <path d={d} stroke="#e8e2d0" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, (k - a) / (b - a)))} />;
	return (
		<g>
			{L(`M 330 ${GG + 140} L 830 ${GG + 140} L 830 ${GG + 260} L 330 ${GG + 260} Z`, 0, 0.25)}
			{L(`M 420 ${GG + 220} Q 520 ${GG + 170} 600 ${GG + 210}`, 0.25, 0.45)}
			{L(`M 600 ${GG + 210} Q 680 ${GG + 240} 760 ${GG + 180}`, 0.45, 0.65)}
			{[[420, 220], [600, 210], [760, 180]].map(([x, y], i) => (k > 0.2 + i * 0.2 ? <circle key={i} cx={x} cy={GG + y} r={14} fill="none" stroke="#e8e2d0" strokeWidth={6} /> : null))}
			{k > 0.7 && <path d={`M 360 ${GG + 160} l 30 30 m 0 -30 l -30 30`} stroke="#e8e2d0" strokeWidth={6} />}
		</g>
	);
};

type Cam = [number, number, number];
type Shot = {t0: number; cam: Cam | ((lt: number) => Cam); draw: (t: number, lt: number) => React.ReactNode; over?: (t: number, lt: number) => React.ReactNode; subY?: number; plate?: string | null; noFlash?: boolean; grade?: number; noSubs?: boolean};
const DAWN = 1;

/* the four of them at the garages */
const Yard: React.FC<{t: number; g: Partial<KidProps>; ron?: Partial<KidProps>; mes?: Partial<KidProps>; sen?: Partial<KidProps>; ph?: number; six?: React.ReactNode}> = ({t, g, ron = {}, mes = {}, sen = {}, ph = 1, six}) => {
	const r: KidProps = {...RON, x: 600, y: GG - 4, look: -0.6, lookY: 0, turn: -0.3, mouth: talk(t, 'ron') ?? 'X', ...idle(t, 1), ...ron};
	const m: KidProps = {...MES, x: 760, y: GG - 4, look: -0.7, lookY: 0, turn: -0.3, mouth: talk(t, 'messi') ?? 'smile', ...idle(t, 2), ...mes};
	const s: KidProps = {...SEN, x: 910, y: GG - 4, look: -0.8, lookY: 0, turn: -0.35, mouth: 'smile', ...idle(t, 3), ...sen};
	return (
		<Garages t={t} dawn={DAWN}>
			{six}
			<Kid {...G({mouth: talk(t, 'gosha') ?? 'X', look: 0.7, turn: 0.35, ...idle(t, 4), ...g})} />
			<Kid {...r} {...(ron.armL ? {} : phones(r, ph))} />
			<Kid {...m} {...(mes.armL ? {} : phones(m, ph * 0.9))} />
			<Kid {...s} {...(sen.armL ? {} : phones(s, ph))} />
		</Garages>
	);
};

const SHOTS: Shot[] = [
	/* 1. hook: he walks up to the guys, they film him */
	{
		t0: 0,
		cam: (lt) => [600, 1460, kf(lt, [[0, 1.3], [4.8, 1.42]])],
		draw: (t, lt) => {
			const wx = kf(lt, [[0, 120], [1.4, 300, 'out']]);
			const st = lt < 1.4 ? Math.sin(lt * 11) : 0;
			return <Yard t={t} g={{x: wx, look: lt > 2.6 ? 0 : 0.7, turn: lt > 2.6 ? 0 : 0.4, lid: lt > 2.6 ? 0.4 : 0.15, brow: 0.1, legL: [-4 - st * 16, 4], legR: [4 + st * 16, 4], headTilt: drift(t, 4, 2) + (lt > 2.6 ? 6 : 0), armL: [16 + st * 10, 30], armR: lt > 2.7 && lt < 3.8 ? [60, 110] : [16 - st * 10, 30], handR: 'open'}} />;
		},
	},
	/* 2. «Мы не играем. Мы — контент.» */
	{
		t0: 4.95,
		cam: [700, 1300, 2.0],
		draw: (t, lt) => <Yard t={t} g={{}} ron={{look: -0.3, lid: 0.35, brow: 0.3, headTilt: drift(t, 1, 3) + nod(lt, 2.3, 0.5, 5), turn: -0.1}} mes={{mouth: 'smile', look: -0.5}} ph={1} />,
	},
	/* 3. Gosha's offer; they lower the phones */
	{
		t0: 8.55,
		cam: (lt) => (lt < 2.6 ? [330, 1250, 2.1] : [640, 1380, 1.45]),
		draw: (t, lt) => {
			const down = 1 - ramp(lt, 3.2, 4.2);
			return (
				<Yard
					t={t}
					g={{look: 0.6, lid: 0.15, brow: 0.2, mouth: talk(t, 'gosha') ?? 'smile', turn: 0.3, headTilt: drift(t, 4, 2) + nod(lt, 1.6, 0.5, 6), armL: [16, 30], armR: [kf(lt % 1.6, [[0, 30], [0.5, 80], [1.0, 60], [1.6, 30]]), 100], handR: 'open'}}
					ron={{look: lt > 3 ? 0.6 : -0.6, turn: lt > 3 ? 0.3 : -0.3, brow: -0.2, mouth: lt > 4 ? 'smile' : 'X'}}
					mes={{look: lt > 3.2 ? -0.9 : -0.7, mouth: lt > 4 ? 'O' : 'smile'}}
					ph={down}
				/>
			);
		},
	},
	/* 4. «Тогда я Роналду!» — fist up */
	{
		t0: 13.6,
		cam: [700, 1290, 1.9],
		draw: (t, lt) => {
			const up = ramp(lt, 0.3, 0.6);
			return <Yard t={t} g={{}} ron={{look: 0, turn: 0, lid: 0.1, brow: 0.3, rootY: hop(lt, 1.0, 0.45, 30), armL: [16, 30], armR: [16 + up * 150, 30 - up * 20], handR: 'fist', headTilt: drift(t, 1, 3) - up * 6}} mes={{look: -0.8, mouth: 'O'}} ph={0} />;
		},
	},
	/* 5. «А я Месси!» — points at himself */
	{
		t0: 16.0,
		cam: [800, 1290, 1.9],
		draw: (t, lt) => <Yard t={t} g={{}} ron={{armL: [16, 30], armR: [166, 10], handR: 'fist', look: 0.6, turn: 0.3}} mes={{look: 0, turn: 0, lid: 0.1, brow: 0.2, armL: [16, 30], armR: [kf(lt, [[0.1, 16], [0.4, 70]]), kf(lt, [[0.1, 30], [0.4, 150]])], handR: 'point', rootY: hop(lt, 0.6, 0.4, 24)}} ph={0} />,
	},
	/* 6. the little one peeks out: «А я шестой! Запасной!» */
	{
		t0: 17.95,
		cam: (lt) => (lt < 2.0 ? [190, 1420, 2.2] : [520, 1400, 1.25]),
		draw: (t, lt) => {
			const out = ramp(lt, 0.2, 0.7);
			const sx = 60 + out * 120;
			const sk: KidProps = {...SIX, x: sx, y: GG - 4, look: 0.6, lookY: -0.2, lid: 0.05, brow: 0.4, mouth: talk(t, 'six') ?? 'smile', turn: 0.3, rootY: hop(lt, 0.9, 0.4, 36) + hop(lt, 2.1, 0.4, 30), armL: [16, 30], armR: [kf(lt, [[0.6, 16], [0.9, 160]]), 20], handR: 'open', headTilt: drift(t, 9, 3)};
			const all = lt > 2.0;
			return (
				<Yard
					t={t}
					g={{x: 360, look: -0.8, turn: -0.4, mouth: 'O', lid: 0.05}}
					ron={{look: all ? -0.9 : -0.6, armL: [16, 30], armR: [16, 30], mouth: all ? 'O' : 'X'}}
					mes={{look: -0.9, armL: [16, 30], armR: [16, 30]}}
					sen={{look: -0.9, armL: [16, 30], armR: [16, 30], mouth: 'O'}}
					ph={0}
					six={
						<g>
							<Kid {...sk} />
							<Cap x={sx + 6} y={GG - 4 - 0.3 * 1000 - sk.rootY! + 14} s={0.32} />
						</g>
					}
				/>
			);
		},
	},
	/* 7. lineup with name tags */
	{
		t0: 21.75,
		cam: (lt) => (lt < 2.1 ? [330, 1260, 2.0] : [540, 1420, kf(lt, [[2.1, 1.05], [9.6, 1.12]])]),
		draw: (t, lt) => {
			if (lt < 2.1) return <Yard t={t} g={{look: -0.4, turn: -0.2, mouth: talk(t, 'gosha') ?? 'smile', lid: 0.15, headTilt: drift(t, 4, 2) + 5}} ph={0} ron={{armL: [16, 30], armR: [16, 30]}} mes={{armL: [16, 30], armR: [16, 30]}} sen={{armL: [16, 30], armR: [16, 30]}} />;
			const row = [140, 300, 450, 600, 740];
			return (
				<Garages t={t} dawn={DAWN}>
					<Kid {...PAL} id="pal" x={920} y={GG - 4} look={-0.5} lookY={0} lid={0.3} mouth="X" turn={-0.3} armL={[30, 120]} armR={[30, 120]} headTilt={drift(t, 31, 2) + nod(t, 30.6, 0.6, 5)} />
					<Dog x={1010} y={GG + 6} s={0.7} t={t} sit flip />
					<Kid {...G({x: row[0], look: 0, turn: 0, mouth: talk(t, 'gosha') ?? 'smile', lid: 0.15, armL: [30, 120], armR: [30, 120], ...idle(t, 4)})} />
					<Kid {...RON} x={row[1]} y={GG - 4} look={0} mouth="smile" armL={[16, 30]} armR={t > 26.6 && t < 27.5 ? [160, 20] : [16, 30]} handR="fist" {...idle(t, 1)} />
					<Kid {...MES} x={row[2]} y={GG - 4} look={0} mouth="smile" armL={[16, 30]} armR={t > 27.5 && t < 28.3 ? [60, 150] : [16, 30]} handR="point" {...idle(t, 2)} />
					<Kid {...SEN} x={row[3]} y={GG - 4} look={0} mouth="smile" armL={[16, 30]} armR={t > 28.2 && t < 28.9 ? [130, 20] : [16, 30]} handR="open" {...idle(t, 3)} />
					<Kid {...SIX} x={row[4]} y={GG - 4} look={0} mouth="smile" lid={0.05} armL={[16, 30]} armR={[16, 30]} rootY={hop(t, 28.9, 0.4, 34)} {...idle(t, 9)} />
					<Cap x={row[4] + 6} y={GG - 4 - 300 - hop(t, 28.9, 0.4, 34) + 14} s={0.32} />
				</Garages>
			);
		},
		over: (t) => {
			const yy = 960 + (GG - 4 - 520 - 1420) * 1.1;
			const X = (x: number) => 540 + (x - 540) * 1.1;
			return t < 23.85 ? null : (
				<g>
					<Tag x={X(140)} y={yy} text="ВОРОТА" c="#fbd75e" k={ramp(t, 25.7, 26.0)} />
					<Tag x={X(300)} y={yy - 70} text="РОНАЛДУ" c="#9ad0ff" k={ramp(t, 26.5, 26.8)} />
					<Tag x={X(450)} y={yy} text="МЕССИ" c="#9ad0ff" k={ramp(t, 27.3, 27.6)} />
					<Tag x={X(600)} y={yy - 70} text="СЕНЯ" c="#9ad0ff" k={ramp(t, 28.0, 28.3)} />
					<Tag x={X(740)} y={yy + 40} text="ШЕСТОЙ" c="#f9c487" k={ramp(t, 28.7, 29.0)} />
					<Tag x={X(920)} y={yy - 60} text="ТРЕНЕР" c="#c8e0a8" k={ramp(t, 30.4, 30.7)} />
				</g>
			);
		},
	},
	/* 8. Liza on the bench, flips the poster — same text on the back */
	{
		t0: 31.4,
		cam: (lt) => [480, 1330, kf(lt, [[0, 1.6], [7, 1.85]])],
		draw: (t, lt) => {
			const flip = kf(lt, [[1.3, 1], [1.6, 0], [1.9, -1]]);
			const look = lt < 1.1 ? 0.6 : -0.5;
			const lz: KidProps = {...LZ, x: 470, y: GG - 120 + 0.42 * 330, noLegs: true, look, lookY: 0.1, lid: lt < 1.1 ? 0.1 : 0.3, brow: lt < 1.1 ? 0 : 0.4, mouth: talk(t, 'liza') ?? (lt < 1.1 ? 'smile' : 'X'), turn: lt < 1.1 ? 0.3 : -0.35, headTilt: drift(t, 41, 2) + (lt < 1.1 ? 4 : -6) + shake(lt, 4.6, 5.2, 3), blush: kf(lt, [[1.0, 0.1], [1.4, 0.55]])};
			const py = GG - 200;
			const P2: KidProps = {...lz, armL: reachArm(lz, -1, 400, py), armR: reachArm(lz, 1, 540, py), handL: 'fist', handR: 'fist'};
			return (
				<Garages t={t} dawn={DAWN}>
					<Bench x={480} y={GG - 4} />
					<Kid {...P2} />
					<g transform={`translate(470 ${py + 20}) scale(${0.7 * Math.max(0.05, Math.abs(flip))} 0.7)`}>
						<Poster />
					</g>
				</Garages>
			);
		},
	},
	/* 9. Palych draws the scheme with a stick */
	{
		t0: 38.4,
		cam: [560, 1560, 1.2],
		draw: (t, lt) => {
			const k = ramp(lt, 0.3, 5.4);
			const sx = kf(k, [[0, 330], [0.25, 830], [0.45, 600], [0.65, 760], [1, 380]]);
			const sy = kf(k, [[0, 140], [0.25, 260], [0.45, 210], [0.65, 180], [1, 170]]);
			const pal: KidProps = {...PAL, id: 'pal', x: 880, y: GG - 4, look: -0.4, lookY: 0.7, lid: 0.3, mouth: talk(t, 'palych') ?? 'X', turn: -0.3, lean: 10, headTilt: drift(t, 31, 2) + nod(lt, 2.0, 0.5, 4), armL: [16, 30]};
			const arm = reachArm(pal, -1, sx + 90, GG + sy - 150);
			return (
				<Garages t={t} dawn={DAWN} front={<Scheme k={k} />}>
					<Kid {...G({x: 170, look: 0.5, lookY: 0.6, mouth: 'X', turn: 0.3})} />
					<Kid {...RON} x={330} y={GG - 4} look={0.6} lookY={0.6} mouth="X" armL={[16, 30]} armR={[16, 30]} {...idle(t, 1)} />
					<Kid {...SIX} x={460} y={GG - 4} look={0.6} lookY={0.6} mouth="O" armL={[16, 30]} armR={[16, 30]} {...idle(t, 9)} />
					<Cap x={466} y={GG - 4 - 300 + 14} s={0.32} />
					<Kid {...pal} armL={arm} handL="fist" />
					<line x1={kidHandX(pal, arm)} y1={kidHandY(pal, arm)} x2={sx} y2={GG + sy} stroke="#6a4a2a" strokeWidth={9} strokeLinecap="round" />
				</Garages>
			);
		},
	},
	/* 10. the dog sits right on the plan */
	{
		t0: 44.35,
		cam: [600, 1560, 1.35],
		draw: (t, lt) => {
			const walk = ramp(lt, 0, 0.9);
			const dx = 980 - walk * 360;
			return (
				<Garages t={t} dawn={DAWN} front={
					<g>
						<Scheme k={1} />
						<Dog x={dx} y={GG + 200} s={0.85} t={t} run={walk > 0 && walk < 1 ? 1 : 0} flip sit={lt > 1.0} />
					</g>
				}>
					<Kid {...PAL} id="pal" x={880} y={GG - 4} look={-0.6} lookY={0.7} lid={0.45} mouth="X" turn={-0.3} armL={[16, 30]} armR={[16, 30]} brow={-0.3} />
					<Kid {...G({x: 300, look: 0.6, lookY: 0.6, lid: lt > 1.2 ? 0.45 : 0.15, mouth: talk(t, 'gosha') ?? 'X', turn: 0.3, headTilt: drift(t, 4, 2) + (lt > 1.2 ? 5 : 0)})} />
				</Garages>
			);
		},
	},
	/* 11. Timur's team comes out; Timur mocks */
	{
		t0: 48.6,
		cam: (lt) => (lt < 1.6 ? [640, 1400, 1.1] : [700, 1270, 1.8]),
		draw: (t, lt) => {
			const inn = ramp(lt, 0, 1.4);
			const st = inn < 1 ? Math.sin(lt * 11) : 0;
			const xs = [620, 780, 900, 1010];
			return (
				<Garages t={t} dawn={DAWN}>
					{xs.slice(1).map((x, i) => (
						<Kid key={i} id={'tt' + i} s={0.47} headS={1.0} outfit={{...TEAM_T, hair: ['#3a2a20', '#1e1612', '#6a3e24'][i], num: ['3', '5', '10'][i]}} seed={80 + i} x={x + (1 - inn) * 400} y={GG - 4} look={-0.6} lookY={0} lid={0.3} brow={0.5} mouth="X" turn={-0.3} armL={[16, 30]} armR={[16, 30]} legL={[-3 - st * 14, 4]} legR={[3 + st * 14, 4]} />
					))}
					<Kid {...TIM} x={xs[0] + (1 - inn) * 400} y={GG - 4} look={-0.7} lookY={0} lid={0.25} brow={0.6} mouth={talk(t, 'timur') ?? 'smile'} turn={-0.35} headTilt={drift(t, 11, 2) + nod(lt, 2.8, 0.5, 5)} armL={[16, 30]} armR={lt > 3.1 ? [70, 100] : [16, 30]} handR="point" legL={[-3 - st * 14, 4]} legR={[3 + st * 14, 4]} />
					<Kid {...G({x: 360, look: 0.7, lookY: 0, lid: 0.25, brow: 0.3, mouth: 'X', turn: 0.4})} />
				</Garages>
			);
		},
	},
	/* 12. «Это моя команда.» — team steps up behind him */
	{
		t0: 53.3,
		cam: [420, 1290, 1.55],
		draw: (t, lt) => {
			const st = ramp(lt, 0.4, 1.0);
			return (
				<Garages t={t} dawn={DAWN}>
					<Kid {...RON} x={180 + st * 40} y={GG - 20} look={0.6} mouth="X" brow={0.4} armL={[16, 30]} armR={[16, 30]} />
					<Kid {...MES} x={560 - st * 20} y={GG - 20} look={0.5} mouth="X" brow={0.4} armL={[16, 30]} armR={[16, 30]} />
					<Kid {...SEN} x={660 - st * 20} y={GG - 20} look={0.5} mouth="X" brow={0.4} armL={[16, 30]} armR={[16, 30]} />
					<Kid {...SIX} x={90 + st * 30} y={GG - 10} look={0.6} mouth="X" brow={0.5} armL={[16, 30]} armR={[16, 30]} />
					<Cap x={96 + st * 30} y={GG - 10 - 300 + 14} s={0.32} />
					<Kid {...G({x: 400, y: GG + 10, look: 0.3, lookY: 0, lid: 0.2, brow: 0.5, mouth: talk(t, 'gosha') ?? 'X', turn: 0.15, headTilt: nod(lt, 0.3, 0.5, 5), armL: [20, 40], armR: [20, 40], handL: 'fist', handR: 'fist'})} />
				</Garages>
			);
		},
	},
	/* 13. kick-off, Timur shoots point-blank, Gosha dives — freeze */
	{
		t0: 55.3,
		cam: (lt) => (lt < 4.4 ? [560, 1440, 1.1] : [430, 1360, kf(lt, [[4.4, 1.5], [5.7, 1.8]])]),
		draw: (t, lt) => {
			const tt = Math.min(t, 60.85);
			const run = ramp(tt, 56.0, 59.5);
			const tx = 980 - run * 260;
			const st = run > 0 && run < 1 ? Math.sin(tt * 12) : 0;
			const KICK = 59.8;
			const bf = ramp(tt, KICK, KICK + 0.55);
			const bx = tt < KICK ? tx - 60 : tx - 60 + (180 - (tx - 60)) * bf;
			const by = tt < KICK ? GG - 20 : GG - 20 - Math.sin(bf * Math.PI * 0.8) * 260;
			const dive = ramp(tt, 60.25, 60.75);
			const kick = tt > KICK - 0.2 && tt < KICK + 0.4;
			return (
				<Garages t={t} dawn={DAWN}>
					<Post x={90} />
					<Post x={520} />
					<g transform={`translate(${-dive * 60} ${-dive * 120}) rotate(${-dive * 70} 300 ${GG - 200})`}>
						<Kid {...G({x: 300, look: 0.8, lookY: -0.3, lid: 0.05, brow: 0.6, mouth: dive > 0 ? 'O' : 'X', turn: 0.3, armL: [30 + dive * 140, 20], armR: [30 + dive * 140, 20], handL: 'open', handR: 'open', legL: [-12 - dive * 20, 20], legR: [12 + dive * 30, 30]})} />
					</g>
					<Kid {...TIM} x={tx} y={GG - 4} look={-0.8} lookY={0.2} lid={0.2} brow={0.7} mouth="X" turn={-0.4} lean={run > 0 && run < 1 ? 8 : 0} armL={[30 + st * 20, 20]} armR={[30 - st * 20, 20]} legL={[-6 - st * 20, 6]} legR={kick ? [-55, 20] : [st * 20, 6]} />
					<Ball x={bx} y={by} r={30} rot={tt * 500} />
				</Garages>
			);
		},
		over: (t) => (t > 55.4 && t < 56.2 ? <text x={540} y={560} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#fbd75e" stroke="#1a0f08" strokeWidth={12} paintOrder="stroke" opacity={ramp(t, 55.4, 55.6)}>МАТЧ!</text> : null),
	},
	/* 14. choice over the freeze */
	{
		t0: 60.85,
		cam: [430, 1360, 1.8],
		noFlash: false,
		plate: null,
		draw: (t) => SHOTS[12].draw(60.85, 5.55),
		over: (t) => (
			<g>
				<rect x={0} y={0} width={1080} height={1920} fill="#070505" opacity={0.5 * ramp(t, 61.0, 61.4)} />
				<Choice y={560} letter="А" title="ГОША ТАЩИТ" sub="ловит в прыжке" c="#9ad0ff" k={ramp(t, 63.3, 63.65)} />
				<Choice y={800} letter="Б" title="МЯЧ В ШТАНГУ" sub="повезло" c="#fbd75e" k={ramp(t, 63.8, 64.15)} />
				<Choice y={1040} letter="В" title="ГОЛ" sub="и на замену выходит Шестой" c="#fa625b" k={ramp(t, 64.3, 64.65)} />
			</g>
		),
	},
];

const kidHandX = (P: KidProps, arm: [number, number]) => kidHand({...P, armL: arm}, -1)[0];
const kidHandY = (P: KidProps, arm: [number, number]) => kidHand({...P, armL: arm}, -1)[1];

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
			cur.push({text: w, start: a, end: b});
			const endS = /[.?!:…]$/.test(w);
			const comma = /,$/.test(w);
			const last = i === s.words.length - 1;
			const n = cur.length;
			if (last || (endS && n >= 2) || (comma && n >= 4) || n >= 6) {
				out.push({who: s.who, words: cur});
				cur = [];
			}
		});
		if (cur.length) out.push({who: s.who, words: cur});
	}
	return out;
})();
const HOT: Record<string, string> = {
	'снимать.': '#fbd75e',
	'контент.': '#fa625b',
	'залетевшие.': '#fbd75e',
	'Роналду!': '#9ad0ff',
	'Месси!': '#9ad0ff',
	'шестой!': '#f9c487',
	'Запасной!': '#f9c487',
	'Палыч.': '#fbd75e',
	'случайно.': '#f6a8b8',
	'Пасуйте.': '#fbd75e',
	'согласна.': '#fbd75e',
	'сад?': '#fa625b',
	'моя': '#fbd75e',
	'команда.': '#fbd75e',
	'лечу.': '#fa625b',
	'комментариях.': '#fbd75e',
};
const COL: Record<string, string | undefined> = {gosha: undefined, liza: '#f6b8c8', timur: '#f9c487', palych: '#c8e0a8', ron: '#9ad0ff', messi: '#9ad0ff', six: '#f9c487'};
const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} strong color={COL[ph.who]} />;
};

export const RealFilm5: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const z = z0 * (1 + 0.05 * kf(lt / dur, [[0, 0], [1, 1, 'io']]));
	const plate = shot.plate === undefined ? 'ВОСКРЕСЕНЬЕ · МАТЧ 5 НА 5' : shot.plate;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<Audio src={staticFile('real/soundtrack5.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.grade !== 0 && <Grade k={shot.grade ?? 1} />}
				{shot.over?.(t, lt)}
				{plate && <DayPlate text={plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1340} />}
		</AbsoluteFill>
	);
};
