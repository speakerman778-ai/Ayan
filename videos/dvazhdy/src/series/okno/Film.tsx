import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {COND, CondFont, CutFlash, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, Mouth, OL, Outfit, drift, kf, mouthAt} from '../antarctica/KidRig';
import {AresFrame, MontFont, MONT as MONT_F} from '../zamelo/AresFrame';
import {PhoneProp} from '../zamelo/Cast';
import {AdTag, AresCard} from './Ad';
import {BinoBack, BinoFront, GAP0, GLINT} from './Bino';
import {BedFrontBig, CEIL, FLY, FlatDark, FlatSet, FlatState, KLAMP, SWITCH, ToyCar, WIN} from './Flat';
import {Finger, HOODIE, HoldBack, HoldHand, KOFTA, PhoneBig, Pinch, SH, SW, Screen} from './Phone';
import {BFLOOR, BathSet, FoodBag, GDOOR, GenaRoom, Knees, LANDING, LATCH, PHOTO_DAISY, PoliceCar, Stairwell, stairY} from './Places';
import {Side, SideProps, sideHand} from './Side';
import {GENA, MsgBubble} from './Trial';
import {kidHand, reachArm} from './rig';
import tl from './timeline.json';
import {BedFront, Bench, Bowl, Bush, Cat, DaisyCurtain, Facade, GROUND, Lamp, LeftBlock, Sky, SonyaRoom, TrashBin, Yard} from './World';

export const OKNO_SECONDS = tl.total;
const TOTAL = tl.total;

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */
type Seg = {who: string; start: number; end: number; words: [string, number, number][]};
const SEGS = tl.segs as unknown as Seg[];
const pulse = (t: number, at: number, len = 0.25) => (t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI) : 0);
const ramp = (t: number, a: number, b: number) => kf(t, [
	[a, 0],
	[b, 1],
]);

/** Mouth for a speaker at time t (moving only inside words). */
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

const TEMA: Outfit = {kind: 'pajama', accent: '#f2e6a0', top: '#6a8ab4', topSh: '#55709a', pants: '#6a8ab4', pantsSh: '#55709a', shoe: '#e8e0d8', shoeSh: '#c8bfb6', hair: '#6a4a2c', hairHi: '#8e6a4a'};
const PAPA: Outfit = {kind: 'sweater', accent: '#c8b89a', top: '#4a5a6a', topSh: '#3a4858', pants: '#3a3e49', pantsSh: '#2c3038', shoe: '#4a3a32', shoeSh: '#3a2c26', hair: '#3a2a22', hairHi: '#5a4a40'};
const POLICE: Outfit = {kind: 'hoodie', top: '#2f3e5e', topSh: '#23304a', pants: '#2a3248', pantsSh: '#1e2538', shoe: '#1c1a1e', shoeSh: '#141216', hair: '#3a2a22', hairHi: '#5a4a40'};
const NEIGH: Outfit = {kind: 'sweater', accent: '#e8c8a0', top: '#8a5a6a', topSh: '#704858', pants: '#4a4f5c', pantsSh: '#3a3e49', shoe: '#5a4a3e', shoeSh: '#433729', hair: '#cfc8c0', hairHi: '#eee8e0'};

const SON = (o: Outfit): Omit<KidProps, 'x' | 'y'> => ({id: 'son', s: 0.42, headS: 1.12, girl: true, ponytail: -1, outfit: o, seed: 3});
const TEM: Omit<KidProps, 'x' | 'y'> = {id: 'tema', s: 0.31, headS: 1.14, outfit: TEMA, seed: 8};

/** Phone held in the right hand, small. */
const Ph: React.FC<{glow?: number}> = ({glow = 1}) => <PhoneProp glow={glow} />;

/** Sonya's phone in her right hand in the bathroom (drawn over the knees) + callout to the inset. */
const BATH_HAND = () => kidHand({...SON(KOFTA), x: 820, y: BFLOOR + 0.42 * 330, noLegs: true, armR: [30, 120]}, 1);
const BathPhone: React.FC = () => {
	const h = BATH_HAND();
	return (
		<g transform={`translate(${h[0]} ${h[1] - 8}) rotate(-24) scale(0.42)`}>
			<Ph glow={0.8} />
		</g>
	);
};
const BathCallout: React.FC = () => {
	const h = BATH_HAND();
	const sx = 540 + (h[0] - 700) * 1.5;
	const sy = 960 + (h[1] - 8 - 1250) * 1.5 + 40;
	return (
		<g opacity={0.55}>
			<line x1={sx} y1={sy} x2={800 - 131} y2={430 + 267} stroke="#fff" strokeWidth={4} strokeDasharray="12 10" />
			<line x1={sx} y1={sy} x2={800 + 131} y2={430 + 267} stroke="#fff" strokeWidth={4} strokeDasharray="12 10" />
			<circle cx={sx} cy={sy} r={34} fill="none" stroke="#fff" strokeWidth={4} />
		</g>
	);
};

/** Soft light from a phone screen (screen blend), drawn above darkness. */
const Glow: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 0.3}) => (
	<g>
		<defs>
			<radialGradient id="okGlowG" cx="50%" cy="50%" r="50%">
				<stop offset="0" stopColor="#d8ecff" stopOpacity={0.55} />
				<stop offset="0.5" stopColor="#bcd8f0" stopOpacity={0.18} />
				<stop offset="1" stopColor="#bcd8f0" stopOpacity={0} />
			</radialGradient>
		</defs>
		<circle cx={x} cy={y} r={r} fill="url(#okGlowG)" opacity={o} style={{mixBlendMode: 'screen'}} />
	</g>
);

/** Name plate (dusk style) in screen space. */
const NamePlate: React.FC<{x: number; y: number; name: string; role: string; k: number}> = ({x, y, name, role, k}) => (
	<g transform={`translate(${x} ${y + (1 - k) * 20})`} opacity={k}>
		<rect x={-170} y={-56} width={340} height={112} rx={16} fill="rgba(22,15,12,0.9)" stroke="#b4946e" strokeOpacity={0.7} strokeWidth={2} />
		<text x={0} y={-6} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={48} fill="#f7d296">
			{name}
		</text>
		<text x={0} y={36} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#c8a882">
			{role}
		</text>
	</g>
);

/** Kid's speech bubble (Тёма's line, text only). Tail points to (tx,ty). */
const KidBubble: React.FC<{x: number; y: number; text: string; k: number; tx: number; ty: number}> = ({x, y, text, k, tx, ty}) => (
	<g opacity={k} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * k}) translate(${-x} ${-y})`}>
		<path d={`M ${x - 60} ${y + 40} L ${tx} ${ty} L ${x + 20} ${y + 40} Z`} fill="#f3ede2" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<rect x={x - 330} y={y - 70} width={660} height={130} rx={60} fill="#f3ede2" stroke={OL} strokeWidth={6} />
		<rect x={x - 66} y={y + 30} width={92} height={24} fill="#f3ede2" />
		<text x={x} y={y + 18} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={62} fill="#2a1d16">
			{text}
		</text>
	</g>
);

/** Curtain overlay for the small exterior SonyaRoom (window 318..488). */
const ExtCurtains: React.FC<{t: number; night: number}> = ({t, night}) => (
	<g>
		<DaisyCurtain x={292} y={591} w={112} h={226} t={t} night={night} sway={0.4} />
		<DaisyCurtain x={403} y={591} w={112} h={226} t={t + 1} night={night} sway={0.4} />
	</g>
);

/** Exterior: both blocks + yard. */
const Ext: React.FC<{t: number; night: number; lamp: number; closed: boolean; sonya?: React.ReactNode; yard?: React.ReactNode; glint?: number; dark?: number}> = ({t, night, lamp, closed, sonya, yard, glint = 0, dark = 0}) => (
	<g>
		<Sky t={t} night={night} />
		<Facade x={652} y={GROUND - 10} s={0.8} t={t} night={night} glint={glint} />
		<LeftBlock t={t} night={night}>
			<SonyaRoom t={t} night={Math.max(night, dark)} lamp={lamp} />
			{sonya}
			{closed && <ExtCurtains t={t} night={Math.max(night * 0.6, dark * 0.7)} />}
			{dark > 0 && <rect x={-20} y={563} width={596} height={364} fill="#0a0812" opacity={0.6 * dark} />}
		</LeftBlock>
		<Yard t={t} night={night} />
		<Lamp x={640} t={t} h={600} />
		<Bench x={330} y={GROUND + 98} />
		<TrashBin x={1010} y={GROUND + 100} />
		{yard}
		<Bush x={90} y={1925} s={1.1} night={night} flowers="#e8a0a8" />
		<Bush x={560} y={1935} s={0.9} night={night} flowers="#f2ead8" />
		<Bush x={1000} y={1930} s={1.05} night={night} flowers="#e8b23a" />
	</g>
);

/** Gena squatting with cats (yard). */
const GenaYard: React.FC<{t: number; lookUp?: number; wave?: number; smile?: boolean}> = ({t, lookUp = 0, wave = 0, smile = true}) => {
	const rub = Math.sin(t * 1.1);
	const waveA = wave > 0 ? 150 + Math.sin(t * 12) * 12 * wave : 34;
	return (
		<g>
			<Cat x={700 + rub * 26} y={GROUND + 98} s={0.62} t={t} c="#8a8a90" sh="#6e6e76" seed={2} />
			<Kid
				id="gena"
				x={790}
				y={GROUND + 100}
				s={0.27}
				outfit={GENA}
				legL={[-84, -84]}
				legR={[84, 84]}
				armL={[18 + Math.sin(t * 2) * 6, 30]}
				armR={wave > 0 ? [kf(wave, [[0, 34], [1, waveA]]), kf(wave, [[0, -44], [1, 20]])] : [34, -44]}
				handR="open"
				look={wave > 0 ? -0.8 : 0.4 - lookUp * 0.2}
				lookY={kf(lookUp, [
					[0, 0.8],
					[1, -1],
				])}
				lid={lookUp > 0.5 ? 0.12 : 0.35}
				mouth={smile ? 'smile' : 'X'}
				headwear="pompom"
				hat="#5a6a5a"
				hatSh="#46544a"
				lean={8 - lookUp * 6}
				turn={wave > 0 ? -0.5 : lookUp * -0.3}
				headTilt={drift(t, 9, 2) + 6 - lookUp * 8 + (wave > 0 ? Math.sin(t * 6) * 3 : 0)}
				seed={9}
			/>
			<Bowl x={866} y={GROUND + 98} />
			<Cat x={930} y={GROUND + 98} s={0.62} t={t} c="#c8803e" sh="#a8662c" flip eat seed={5} />
			<Cat x={1010} y={GROUND + 108} s={0.5} t={t} c="#3a3432" sh="#2a2422" flip seed={7} />
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* Flat state over time                                               */
/* ------------------------------------------------------------------ */
const flatBase = (t: number): FlatState => {
	const lampS = t < 44.06 ? 1 : t < 109.8 ? 0 : t < 115.4 ? 1 : 0;
	return {
		t,
		night: t < 40 ? 0.25 : 0.8,
		lampS,
		lampT: t < 115.4 ? 1 : 0.15,
		lampC: t >= 109.8 && t < 115.4 ? 1 : t < 44 ? 1 : 0.15,
		klamp: t >= 53.8 && t < 115.4 ? 1 : 0,
		curL: t < 27.4 ? WIN.x0 + 2 : (WIN.x0 + WIN.x1) / 2,
		curR: t < 27.4 ? WIN.x1 - 2 : (WIN.x0 + WIN.x1) / 2,
		fridge: t < 46.3 ? 1 : 0,
	};
};

/* ------------------------------------------------------------------ */
/* Shots                                                               */
/* ------------------------------------------------------------------ */
type Cam = [number, number, number];
type Shot = {
	t0: number;
	cam: Cam | ((lt: number) => Cam);
	draw: (t: number, lt: number) => React.ReactNode;
	over?: (t: number, lt: number) => React.ReactNode;
	html?: (t: number, lt: number) => React.ReactNode;
	subY?: number;
	plate?: string;
	noFlash?: boolean;
	grade?: number;
	noSubs?: boolean;
};

const flatShot = (t: number, kids: React.ReactNode, st: FlatState, after?: React.ReactNode, bedFront?: boolean) => (
	<g>
		<FlatSet {...st}>
			{kids}
			{bedFront && <BedFrontBig dim={st.lampS < 0.5 ? 0.7 : 0} />}
		</FlatSet>
		<FlatDark {...st} />
		{after}
	</g>
);

/* ---- character poses reused ---- */
const sonyaBed = (t: number, o: Outfit, extra: Partial<KidProps> = {}): KidProps => ({
	...SON(o),
	x: 1000,
	y: 1492,
	noLegs: true,
	armL: [16, 70],
	armR: [26, 116],
	hold: <Ph glow={1} />,
	holdRot: -14,
	look: 0.3,
	lookY: 0.85,
	lid: 0.2,
	headTilt: drift(t, 3, 2) + 4,
	...extra,
});

const SHOTS: Shot[] = [
	/* 1. selfie in the lit room — Sonya tells it */
	{
		t0: 0,
		cam: [1000, 1230, 2.2],
		draw: (t) => {
			const up = kf(t, [
				[0, 1],
				[1.0, 1],
				[1.35, 0, 'io'],
			]);
			const m = talk(t, 'sonya');
			const p = sonyaBed(t, HOODIE, {
				armR: [kf(up, [[0, 26], [1, 150]]), kf(up, [[0, 116], [1, 40]])],
				holdRot: kf(up, [[0, -14], [1, 160]]),
				armL: t > 1.4 ? [kf(t, [[1.4, 16], [1.7, 40, 'out'], [2.1, 30]]), kf(t, [[1.4, 70], [1.7, 120]])] : [16, 70],
				look: up > 0.5 ? 0.6 : 0,
				lookY: up > 0.5 ? -0.6 : 0,
				turn: up > 0.5 ? 0.3 : 0,
				mouth: up > 0.5 && t < 0.62 ? 'smile' : m ?? 'smile',
				lid: 0.12,
				headTilt: (up > 0.5 ? -8 : 0) + drift(t, 3, 2) + (t > 1.4 ? Math.sin(t * 5) * 2 : 0),
				brow: 0,
			});
			return flatShot(t, <Kid {...p} />, flatBase(t), (
				<g opacity={pulse(t, 0.45, 0.16)}>
					<rect x={600} y={600} width={900} height={1200} fill="#fff" opacity={0.5} />
				</g>
			), true);
		},
	},
	/* 2. POV phone: story posted, the message drops in */
	{
		t0: 2.3,
		cam: [540, 960, 1],
		subY: 1700,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#3a2e34" />,
		over: (t) => {
			const ban = kf(t, [
				[3.25, 0],
				[3.5, 1, 'out'],
			]);
			return (
				<g>
					<HoldBack x={540} y={880} k={0.92} tilt={-2} sleeve="#8c8a92" sleeveSh="#706e78" />
					<PhoneBig x={540} y={880} k={0.92} s={{k: 'story'}} t={t} tilt={-2} />
					<HoldHand x={540} y={880} k={0.92} tilt={-2} sleeve="#8c8a92" sleeveSh="#706e78" />
					<MsgBubble y={150 - (1 - ban) * 80} lines={['Третий этаж.', 'Шторы в ромашку']} k={ban} time="19:42" />
				</g>
			);
		},
	},
	/* 3. the approved hook frame */
	{
		t0: 4.0,
		cam: [540, 960, 1],
		draw: (t) => (
			<Ext
				t={t}
				night={0}
				lamp={1}
				closed={false}
				sonya={
					<>
						<Kid id="sonyaS" x={176} y={940} s={0.36} headS={1.15} girl ponytail={-1} outfit={HOODIE} noLegs armL={[24, 118]} armR={[22, 112]} hold={<Ph />} holdRot={-8} look={0.25} lookY={0.75} lid={0.02} brow={-0.6} mouth={talk(t, 'sonya') ?? 'O'} turn={0.2} headTilt={drift(t, 3, 1.5) - 3} lean={2} seed={3} />
						<circle cx={196} cy={720} r={70} fill="#cfe6ff" opacity={0.1} style={{mixBlendMode: 'screen'}} />
						<BedFront night={0} />
					</>
				}
				yard={<GenaYard t={t} />}
			/>
		),
		over: () => <MsgBubble y={250} lines={['Третий этаж.', 'Шторы в ромашку']} k={1} />,
	},
	/* 4. establishing: Sonya, 15 */
	{
		t0: 6.87,
		cam: [540, 1060, 0.9],
		draw: (t) => (
			<Ext
				t={t}
				night={0.05}
				lamp={1}
				closed={false}
				sonya={
					<>
						<Kid id="sonyaS" x={176} y={940} s={0.36} headS={1.15} girl ponytail={-1} outfit={HOODIE} noLegs armL={[24, 118]} armR={[22, 112]} hold={<Ph />} holdRot={-8} look={kf(t, [[8.4, 0.25], [8.7, 1]])} lookY={kf(t, [[8.4, 0.75], [8.7, 0]])} lid={0.2} brow={-0.4} mouth="sad" turn={kf(t, [[8.4, 0.2], [8.7, 0.6]])} headTilt={drift(t, 3, 1.5)} lean={2} seed={3} />
						<BedFront night={0} />
					</>
				}
				yard={<GenaYard t={t} />}
			/>
		),
		over: (t, lt) => <NamePlate x={300} y={470} name="Соня, 15" role="дома одна с братом" k={ramp(lt, 0.3, 0.6)} />,
	},
	/* 5. Тёма plays with cars */
	{
		t0: 10.0,
		cam: [450, 1300, 2.0],
		subY: 1740,
		draw: (t, lt) => {
			// Тёма sits on the floor; the car rolls only because his hand pushes it
			const push = Math.sin(lt * 3.2);
			const sx = 400;
			const S = TEM.s ?? 0.31;
			const p: KidProps = {...TEM, x: sx, y: FLY - 30 + S * 330, noLegs: true, lean: 8 + push * 3, look: 0.8 + push * 0.15, lookY: 0.95, lid: 0.15, mouth: Math.sin(lt * 9) > 0 ? 'O' : 'smile', turn: 0.5, headTilt: 8 + push * 3 + drift(t, 8, 1.5), armL: [24 + push * 4, 60]};
			const carTX = sx + 150 + push * 55;
			const arm = reachArm(p, 1, carTX, FLY - 36);
			const pp: KidProps = {...p, armR: arm, handR: 'fist'};
			const h = kidHand(pp, 1);
			return flatShot(t, (
				<g>
					<ToyCar x={250} y={FLY - 6} s={0.5} c="#4f6a8a" t={0} />
					<defs>
						<clipPath id="okTemaFloor">
							<rect x={-1000} y={0} width={4000} height={FLY + 6} />
						</clipPath>
					</defs>
					<g clipPath="url(#okTemaFloor)">
						<Kid {...pp} />
					</g>
					<Knees x={sx} y={FLY - 2} s={S} O={TEMA} />
					<ToyCar x={h[0]} y={FLY - 6} s={0.55} c="#e8a93a" t={(h[0] - sx) * 0.05} />
					<g transform={`translate(${h[0]} ${h[1] + 4}) scale(${S})`}>
						<circle r={36} fill="#efbe96" stroke="#2b1a10" strokeWidth={8} />
					</g>
				</g>
			), flatBase(t));
		},
		over: (t, lt) => <NamePlate x={760} y={560} name="Тёма, 7" role="младший брат" k={ramp(lt, 0.2, 0.5)} />,
	},
	/* 6. Gena feeds the cats, glances up */
	{
		t0: 12.1,
		cam: [800, 1610, 2.0],
		draw: (t) => {
			const lookUp = kf(t, [
				[14.5, 0],
				[14.75, 1, 'out'],
				[15.25, 1],
				[15.5, 0],
			]);
			return <Ext t={t} night={0.05} lamp={1} closed={false} yard={<GenaYard t={t} lookUp={lookUp} smile={lookUp < 0.5} />} />;
		},
		over: (t, lt) => <NamePlate x={300} y={520} name="Дядя Гена" role="сосед, кормит кошек" k={ramp(lt, 0.3, 0.6)} />,
	},
	/* 7. everyone loves him: a neighbour waves */
	{
		t0: 15.9,
		cam: [720, 1590, 1.6],
		draw: (t, lt) => {
			const nx = kf(lt, [
				[0, 300],
				[1.82, 560, 'lin'],
			]);
			const wave = kf(lt, [
				[0.3, 0],
				[0.55, 1, 'out'],
				[1.5, 1],
				[1.8, 0],
			]);
			const ph = (nx - 300) / 42;
			return (
				<Ext
					t={t}
					night={0.05}
					lamp={1}
					closed={false}
					yard={
						<g>
							<GenaYard t={t} wave={wave} />
							<Side x={nx} y={GROUND + 104} s={0.27} outfit={NEIGH} phase={ph} walk={1} girl look={1} mouth="smile" headwear="pompom" hat="#8a3a3a" hatSh="#6a2a2a" armNear={wave > 0.4 ? [130, 20] : undefined} />
						</g>
					}
				/>
			);
		},
	},
	/* 8. Sonya does not answer */
	{
		t0: 17.72,
		cam: [1010, 1240, 2.3],
		draw: (t) => {
			const shake = t > 18.6 && t < 19.5 ? Math.sin((t - 18.6) * 16) * 6 : 0;
			const p = sonyaBed(t, KOFTA, {lid: 0.3, brow: -0.5, mouth: 'sad', turn: shake / 20, headTilt: drift(t, 3, 2) + 3 + shake, look: 0.3 + shake / 10, armL: [kf(t, [[19.6, 16], [19.9, 40]]), kf(t, [[19.6, 70], [19.9, 110]])]});
			return flatShot(t, <Kid {...p} />, flatBase(t), undefined, true);
		},
	},
	/* 9. she zooms into the photo — reflection of АПТЕКА */
	{
		t0: 20.0,
		cam: [540, 960, 1],
		subY: 1700,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#3a2e34" />,
		over: (t) => {
			const z = kf(t, [
				[20.25, 1],
				[21.2, 2.4, 'io'],
			]);
			const d = kf(t, [
				[20.2, 30],
				[21.2, 150, 'io'],
			]);
			const hi = kf(t, [
				[22.6, 0],
				[23.0, 1, 'out'],
			]);
			const ok = t < 21.5;
			return (
				<g>
					<HoldBack x={540} y={880} k={0.92} />
					<PhoneBig x={540} y={880} k={0.92} s={{k: 'story', zoom: z}} t={t} />
					<HoldHand x={540} y={880} k={0.92} />
					{ok && <Pinch x={600} y={820} d={d} sleeve="#5f9a5a" />}
					{hi > 0 && <ellipse cx={540 + (400 - 286) * 0.92} cy={880 + (400 - 596) * 0.92} rx={210 * hi} ry={90 * hi} fill="none" stroke="#fa625b" strokeWidth={8} opacity={0.9} />}
				</g>
			);
		},
	},
	/* 10. the pharmacy across the yard */
	{
		t0: 24.7,
		cam: [820, 1560, 2.2],
		draw: (t) => <Ext t={t} night={0.1} lamp={1} closed={false} yard={<GenaYard t={t} />} />,
	},
	/* 11. «Ладно. Шторы.» — she draws the curtains with both hands */
	{
		t0: 26.69,
		cam: [1200, 1150, 1.75],
		draw: (t) => {
			const st = flatBase(t);
			const grab = kf(t, [
				[26.9, 0],
				[27.35, 1, 'out'],
			]);
			const close = kf(t, [
				[27.45, 0],
				[28.25, 1, 'io'],
			]);
			const base: KidProps = {...SON(KOFTA), x: 1200, y: FLY - 6, look: kf(t, [[27.2, 0], [27.4, -0.7], [27.9, 0.6], [28.3, 0]]), lookY: -0.1, lid: 0.15, brow: -0.6, mouth: talk(t, 'sonya') ?? 'X', headTilt: (t > 26.85 && t < 27.2 ? Math.sin((t - 26.85) * 18) * 5 : 0) + drift(t, 3, 2), turn: kf(t, [[27.2, 0], [27.4, -0.3], [27.9, 0.3], [28.3, 0]]), lean: 0};
			const lx = kf(close, [
				[0, WIN.x0 + 14],
				[1, 1186],
			]);
			const rx = kf(close, [
				[0, WIN.x1 - 14],
				[1, 1214],
			]);
			const hy = kf(close, [[0, 1170], [1, 1262]]);
			const rest: [number, number] = [8, 14];
			const aL = reachArm(base, -1, lx, hy);
			const aR = reachArm(base, 1, rx, hy);
			const mixA = (a: [number, number]): [number, number] => [rest[0] + (a[0] - rest[0]) * grab, rest[1] + (a[1] - rest[1]) * grab];
			const p: KidProps = {...base, armL: mixA(aL), armR: mixA(aR)};
			const hL = kidHand(p, -1);
			const hR = kidHand(p, 1);
			const s2 = {...st, curL: grab >= 0.98 ? hL[0] : WIN.x0 + 2, curR: grab >= 0.98 ? hR[0] : WIN.x1 - 2};
			return flatShot(t, <Kid {...p} />, s2);
		},
	},
	/* 12. «Скрин. Не отвечать.» — profile with zero posts */
	{
		t0: 28.4,
		cam: [1200, 1180, 2.1],
		draw: (t) => {
			const st = flatBase(t);
			const shake = t > 29.45 && t < 30.6 ? Math.sin((t - 29.45) * 14) * 6 : 0;
			const p: KidProps = {...SON(KOFTA), x: 1200, y: FLY - 6, armR: [40, 120], armL: [44, 126], hold: <Ph />, holdRot: 30, look: 0.4 + shake / 12, lookY: 0.7, lid: 0.15, brow: -0.7, mouth: talk(t, 'sonya') ?? 'X', turn: shake / 18, headTilt: drift(t, 3, 2) + shake, lean: 2};
			const hR = kidHand(p, 1);
			return flatShot(t, <Kid {...p} />, st, <g opacity={pulse(t, 28.6, 0.15) + pulse(t, 29.5, 0.15)}><circle cx={hR[0]} cy={hR[1]} r={60} fill="#fff" /></g>);
		},
		over: (t) => {
			const flash = pulse(t, 28.62, 0.18) + pulse(t, 29.52, 0.18);
			const toast = kf(t, [
				[28.7, 0],
				[28.9, 1],
			]);
			return (
				<g>
					<PhoneBig x={540} y={430} k={0.5} s={{k: 'profile', toast}} t={t} />
					<rect x={540 - 156} y={430 - 318} width={312} height={636} rx={30} fill="none" stroke="#fff" strokeWidth={14} opacity={flash} />
				</g>
			);
		},
	},
	/* 13. «Тебе идёт зелёная кофта» */
	{
		t0: 31.24,
		cam: [1000, 1250, 2.2],
		draw: (t) => {
			const down = kf(t, [
				[34.3, 0],
				[34.6, 1, 'out'],
			]);
			const p = sonyaBed(t, KOFTA, {
				look: kf(down, [[0, 0.3], [1, -0.1]]),
				lookY: kf(down, [[0, 0.85], [1, 1]]),
				lid: t > 33.4 ? 0.05 : 0.2,
				brow: t > 33.4 ? -0.7 : -0.2,
				mouth: t > 33.4 ? 'O' : 'X',
				headTilt: drift(t, 3, 2) + 4 + down * 8,
				armL: [kf(down, [[0, 16], [1, 34]]), kf(down, [[0, 70], [1, 150]])],
				handL: down > 0.5 ? 'fist' : 'open',
			});
			return flatShot(t, <Kid {...p} />, flatBase(t), undefined, true);
		},
		over: (t) => {
			const k = kf(t, [
				[33.15, 0],
				[33.4, 1, 'out'],
			]);
			return k > 0 ? <MsgBubble y={200} lines={['Тебе идёт', 'зелёная кофта']} k={k} time="19:50" /> : null;
		},
	},
	/* 14. flashback: five minutes ago, at the open window */
	{
		t0: 35.0,
		cam: [1200, 1150, 1.8],
		plate: '5 МИНУТ НАЗАД',
		draw: (t) => {
			const st = {...flatBase(t), curL: WIN.x0 + 2, curR: WIN.x1 - 2, open: 1, night: 0.1};
			const pull = kf(t, [
				[35.2, 0],
				[35.8, 1, 'io'],
				[36.3, 1],
				[36.7, 0.6],
			]);
			const p: KidProps = {...SON(KOFTA), x: 1200, y: FLY - 6, armL: [kf(pull, [[0, 150], [1, 30]]), kf(pull, [[0, 30], [1, 130]])], armR: [kf(pull, [[0, 150], [1, 30]]), kf(pull, [[0, 30], [1, 130]])], handL: 'fist', handR: 'fist', look: -0.2, lookY: 0.6, lid: 0.25, mouth: 'smile', headTilt: drift(t, 3, 2) - 4 + Math.sin(t * 3) * 2, rootY: pull > 0.5 ? 0 : 6};
			return flatShot(t, <Kid {...p} />, st);
		},
		over: () => <rect width={1080} height={1920} fill="#c9a26a" opacity={0.22} style={{mixBlendMode: 'multiply'}} />,
	},
	/* 15. her photos: grey hoodie everywhere */
	{
		t0: 37.9,
		cam: [540, 960, 1],
		subY: 1700,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#2e2832" />,
		over: (t, lt) => {
			const sw = (lt * 1.25) % 1;
			const fy = 1150 - sw * 420;
			const scroll = lt * 1.25 * 420 * 0.8;
			return (
				<g>
					<HoldBack x={540} y={880} k={0.92} />
					<PhoneBig x={540} y={880} k={0.92} s={{k: 'gallery', scroll: Math.min(scroll, 1400)}} t={t} />
					<HoldHand x={540} y={880} k={0.92} />
					<Finger x={600} y={fy} k={0.9} />
				</g>
			);
		},
	},
	/* 16. «Он не вычисляет. Он смотрит.» */
	{
		t0: 39.6,
		cam: [1040, 1080, 3.0],
		draw: (t) => {
			const up = kf(t, [
				[39.9, 0],
				[41.4, 1, 'io'],
			]);
			const p = sonyaBed(t, KOFTA, {
				x: 1000,
				look: kf(up, [[0, 0.3], [1, 1]]),
				lookY: kf(up, [[0, 0.85], [1, -0.7]]),
				turn: up * 0.6,
				lid: kf(up, [[0, 0.25], [1, 0]]),
				brow: -0.8,
				mouth: up > 0.8 ? 'O' : 'X',
				headTilt: drift(t, 3, 1) - up * 6,
			});
			return flatShot(t, <Kid {...p} />, {...flatBase(t), curL: 1200, curR: 1200}, undefined, true);
		},
	},
	/* 17. she switches the light off: finger on the switch */
	{
		t0: 42.67,
		cam: [1500, 1170, 2.4],
		draw: (t) => {
			const base: KidProps = {...SON(KOFTA), x: 1405, y: FLY - 6, look: 0.9, lookY: -0.2, lid: 0.15, brow: -0.6, mouth: 'X', turn: 0.6, headTilt: drift(t, 3, 2) + 4, armL: [10, 30], hold: <Ph glow={1} />, holdRot: 0};
			const reach = kf(t, [
				[43.2, 0],
				[43.75, 1, 'out'],
				[44.05, 1],
				[44.25, 1.08],
				[44.7, 1.08],
				[45.2, 0],
			]);
			// fingertip goes to the upper half of the switch, then pushes it down
			const ty = kf(t, [
				[43.75, SWITCH.y - 12],
				[44.05, SWITCH.y + 6, 'out'],
			]);
			const aTarget = reachArm(base, 1, SWITCH.x, ty, true);
			const rest: [number, number] = [8, 14];
			const k = Math.min(1, reach);
			const p: KidProps = {...base, armR: [rest[0] + (aTarget[0] - rest[0]) * k, rest[1] + (aTarget[1] - rest[1]) * k], handR: k > 0.3 ? 'point' : 'open', hold: undefined, armL: [26, 110], handL: 'open'};
			const st = {...flatBase(t), curL: 1200, curR: 1200, lampS: t < 44.05 ? 1 : 0};
			const left = kidHand({...p, hold: undefined}, -1);
			return flatShot(t, (
				<g>
					<Kid {...p} />
					<g transform={`translate(${left[0]} ${left[1] - 14}) scale(0.42)`}>
						<Ph glow={1} />
					</g>
				</g>
			), st, t > 44.05 ? <Glow x={left[0] + 10} y={left[1] - 60} r={160} o={0.6} /> : null);
		},
	},
	/* 18. «У тебя свет погас» — dark room, only the phone */
	{
		t0: 45.4,
		cam: [1440, 1150, 2.2],
		draw: (t) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200};
			const back = kf(t, [
				[46.4, 0],
				[46.6, 1, 'out'],
			]);
			const p: KidProps = {...SON(KOFTA), x: 1440 - back * 14, y: FLY - 6, armR: [30, 118], hold: <Ph />, holdRot: -20, armL: [kf(back, [[0, 10], [1, 30]]), kf(back, [[0, 20], [1, 120]])], look: kf(t, [[47.4, 0.4], [47.8, -0.8]]), lookY: kf(t, [[47.4, 0.8], [47.8, -0.3]]), lid: t > 46.3 ? 0 : 0.2, brow: -0.8, mouth: t > 46.3 ? 'O' : 'X', turn: kf(t, [[47.4, 0.2], [47.8, -0.6]]), headTilt: drift(t, 3, 1) - back * 4, rootY: back * 4, legL: [-2 - back * 8, 3], legR: [2, 3 + back * 10]};
			const h = kidHand(p, 1);
			return flatShot(t, <Kid {...p} />, st, (
				<g>
					<Glow x={h[0]} y={h[1] - 40} r={110} o={0.8} />
					<Glow x={p.x} y={p.y - 360} r={120} o={0.55} />
				</g>
			));
		},
		over: (t) => {
			const k = kf(t, [
				[46.2, 0],
				[46.45, 1, 'out'],
			]);
			return k > 0 ? <MsgBubble y={200} lines={['У тебя свет погас']} k={k} time="19:53" /> : null;
		},
	},
	/* 19. exterior night: her window dark among the lit ones */
	{
		t0: 48.2,
		cam: (lt) => [kf(lt, [[0, 600], [2.7, 760]]), 1020, kf(lt, [[0, 0.95], [2.7, 1.1]])],
		draw: (t) => <Ext t={t} night={0.85} lamp={0} closed dark={1} />,
	},
	/* 20. she comes up with a trap */
	{
		t0: 50.97,
		cam: [560, 960, 1.05],
		draw: (t) => {
			const tap = t > 51.6 && t < 52.8 ? Math.abs(Math.sin((t - 51.6) * 9)) : 0;
			const think = kf(t, [
				[51.3, 0],
				[51.6, 1, 'out'],
				[52.8, 1],
				[53.1, 0],
			]);
			const base: KidProps = {id: 'sB', x: 500, y: 1550, s: 0.74, armL: [22, 124], armR: [150, -18]};
			const armR: [number, number] = think > 0 ? [kf(think, [[0, 60], [1, 52]]), kf(think, [[0, 60], [1, 150]]) - tap * 8] : [60, 60];
			void base;
			return (
				<g>
					<BinoBack t={t} glint={0} />
					<BinoFront t={t} p={{armR, handR: think > 0.5 ? 'point' : 'open', look: kf(think, [[0, 1], [1, 0.4]]), lookY: kf(think, [[0, -0.45], [1, -0.8]]), lid: 0.2, brow: -0.4, mouth: think > 0.5 ? 'sad' : 'X', turn: kf(think, [[0, 0.9], [1, 0.4]]), headTilt: 7 + think * 4 + drift(t, 5, 1)}} />
				</g>
			);
		},
		grade: 1.15,
	},
	/* 21. the kitchen lamp: her finger on the button */
	{
		t0: 53.3,
		cam: [2150, 1190, 2.3],
		draw: (t) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200, klamp: t >= 53.86 ? 1 : 0};
			const base: KidProps = {...SON(KOFTA), x: 2115, y: FLY - 4, legL: [-30, -50], legR: [26, 50], lean: 8, look: 1, lookY: 0.1, lid: 0.1, brow: -0.6, mouth: 'X', turn: 0.8, headTilt: drift(t, 3, 1) - 6, armL: [20, 100], hold: undefined};
			const reach = kf(t, [
				[53.4, 0],
				[53.8, 1, 'out'],
				[54.4, 1],
				[54.9, 0],
			]);
			const ty = kf(t, [
				[53.75, KLAMP.btnY - 4],
				[53.86, KLAMP.btnY + 2, 'out'],
			]);
			const tgt = reachArm(base, 1, KLAMP.btnX - 2, ty, true);
			const rest: [number, number] = [30, 60];
			const p: KidProps = {...base, armR: [rest[0] + (tgt[0] - rest[0]) * reach, rest[1] + (tgt[1] - rest[1]) * reach], handR: reach > 0.4 ? 'point' : 'open'};
			const hl = kidHand(p, -1);
			return flatShot(t, (
				<g>
					<Kid {...p} />
					<g transform={`translate(${hl[0]} ${hl[1] - 14}) scale(0.42)`}>
						<Ph glow={0.6} />
					</g>
				</g>
			), st, <Glow x={hl[0]} y={hl[1] - 40} r={90} o={0.5} />);
		},
	},
	/* 22. «Угадай, где я?» … «На кухне» */
	{
		t0: 55.4,
		cam: [540, 960, 1],
		subY: 1720,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#16131a" />,
		over: (t) => {
			const typed = kf(t, [
				[55.5, 0],
				[56.0, 1, 'lin'],
			]);
			const sent = kf(t, [
				[56.08, 0],
				[56.2, 1],
			]);
			const reply = kf(t, [
				[56.92, 0],
				[57.1, 1, 'out'],
			]);
			const tap = Math.abs(Math.sin(t * 22)) * (t > 55.5 && t < 56.0 ? 1 : 0);
			const fx = t < 56.05 ? 420 + Math.sin(t * 11) * 60 : 840;
			const fy = t < 56.05 ? 1370 + tap * 12 : 1460 + (t > 56.0 && t < 56.15 ? 8 : 0);
			return (
				<g>
					<HoldBack x={540} y={850} k={0.9} />
					<PhoneBig x={540} y={850} k={0.9} s={{k: 'trap', typed, sent, reply}} t={t} />
					<HoldHand x={540} y={850} k={0.9} />
					{t < 56.4 && <Finger x={fx} y={fy} k={0.85} />}
				</g>
			);
		},
	},
	/* 23. the block opposite: the lens flashes */
	{
		t0: 57.5,
		cam: (lt) => [kf(lt, [[0, 840], [3.4, 846]]), kf(lt, [[0, 900], [3.4, 860]]), kf(lt, [[0, 1.6], [3.4, 2.4]])],
		draw: (t) => {
			const g = kf(t, [
				[59.35, 0],
				[59.5, 1, 'out'],
				[60.2, 0.8],
			]);
			return <Ext t={t} night={0.85} lamp={0} closed dark={1} glint={g} />;
		},
	},
	/* 24. «Второй подъезд. Пятый этаж.» — she counts with her finger */
	{
		t0: 60.9,
		cam: [560, 960, 1.05],
		draw: (t) => {
			const glint = 0.75 + 0.25 * Math.sin(t * 5);
			const point = kf(t, [
				[61.6, 0],
				[61.9, 1, 'out'],
			]);
			const step = t < 62.2 ? 0 : t < 63.0 ? 1 : t < 63.7 ? 2 : 3;
			const bob = step > 0 ? pulse(t, [0, 62.2, 63.0, 63.7][step], 0.2) * 6 : 0;
			const ty = 820 - step * 50;
			const p: Partial<KidProps> = {id: 'sonyaB', x: 500, y: 1550, s: 0.74, headS: 1.12, armL: [22, 124]};
			const reachP = {...p, x: 500, y: 1550, s: 0.74, lean: 6} as KidProps;
			const tgt = reachArm(reachP, 1, GAP0 + 70, ty - bob, true);
			const armR: [number, number] = [60 + (tgt[0] - 60) * point, 60 + (tgt[1] - 60) * point];
			const hand = kidHand({...reachP, armR, handR: 'point'}, 1);
			void hand;
			return (
				<g>
					<BinoBack t={t} glint={glint} />
					<BinoFront t={t} p={{armR, handR: point > 0.5 ? 'point' : 'open', look: 1, lookY: -0.5, lid: 0, brow: -0.8, mouth: 'O', turn: 0.9, headTilt: 7 + drift(t, 5, 1)}} />
				</g>
			);
		},
		over: (t) => <circle cx={GLINT.x} cy={GLINT.y} r={9} fill="#fffaf0" opacity={0.75 + 0.25 * Math.sin(t * 5)} />,
		grade: 1.15,
	},
	/* 25. «Я вижу твой телефон» — she presses it to her chest */
	{
		t0: 64.9,
		cam: [1000, 1250, 2.4],
		draw: (t) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200};
			const hide = kf(t, [
				[68.65, 0],
				[68.85, 1, 'out'],
			]);
			const p = sonyaBed(t, KOFTA, {
				armR: [kf(hide, [[0, 26], [1, 20]]), kf(hide, [[0, 116], [1, 150]])],
				holdRot: kf(hide, [[0, -14], [1, 150]]),
				hold: <Ph glow={1 - hide} />,
				lid: t > 66.7 ? 0 : 0.2,
				brow: -0.8,
				mouth: t > 66.7 ? 'O' : 'X',
				lookY: hide > 0.5 ? -0.2 : 0.85,
				look: hide > 0.5 ? -0.6 : 0.3,
				turn: hide > 0.5 ? -0.4 : 0,
				headTilt: drift(t, 3, 1) + 4 - hide * 6,
				lean: -hide * 3,
			});
			const h = kidHand(p, 1);
			return flatShot(t, <Kid {...p} />, st, (
				<g opacity={1 - hide}>
					<Glow x={h[0]} y={h[1] - 30} r={110} o={0.9} />
					<Glow x={p.x} y={p.y - 420} r={130} o={0.6} />
				</g>
			), true);
		},
		over: (t) => {
			const k = kf(t, [
				[66.55, 0],
				[66.8, 1, 'out'],
			]);
			return k > 0 ? <MsgBubble y={190} lines={['Никому не говори.', 'Я вижу твой телефон']} k={k} time="19:58" /> : null;
		},
	},
	/* 26. Тёма in the doorway; «Тёма. Тихо. В ванную.» */
	{
		t0: 68.9,
		cam: [1000, 1150, 1.55],
		draw: (t) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200};
			const toTema = kf(t, [
				[69.3, 0],
				[69.6, 1, 'out'],
			]);
			const shh = kf(t, [
				[70.3, 0],
				[70.55, 1, 'out'],
				[71.1, 1],
				[71.35, 0],
			]);
			const base = sonyaBed(t, KOFTA, {x: 1000});
			const lipT = kidHand({...base, armL: [0, 0]}, -1, 0);
			void lipT;
			const lips: [number, number] = [base.x, base.y - 0.42 * 790];
			const shhArm = reachArm(base, -1, lips[0] - 6, lips[1], true);
			const reachTema = kf(t, [
				[71.3, 0],
				[71.6, 1, 'out'],
			]);
			const p = sonyaBed(t, KOFTA, {
				x: 1000,
				hold: <Ph glow={0} />,
				armR: [20, 150],
				holdRot: 150,
				armL: shh > 0 ? [10 + (shhArm[0] - 10) * shh, 40 + (shhArm[1] - 40) * shh] : [kf(reachTema, [[0, 16], [1, 70]]), kf(reachTema, [[0, 70], [1, 10]])],
				handL: shh > 0.3 ? 'point' : 'open',
				look: kf(toTema, [[0, 0.3], [1, -1]]),
				lookY: kf(toTema, [[0, 0.85], [1, 0]]),
				turn: kf(toTema, [[0, 0], [1, -0.7]]),
				lid: 0.05,
				brow: -0.6,
				mouth: talk(t, 'sonya') ?? 'X',
				headTilt: drift(t, 3, 1) - (t > 70.5 && t < 70.7 ? 4 : 0),
			});
			const tem: KidProps = {...TEM, x: 790, y: FLY - 4, look: 0.8, lookY: 0.1, lid: kf(t, [[69.0, 0.45], [69.6, 0.3]]), mouth: t > 69 && t < 70.2 ? (Math.floor(t * 8) % 2 ? 'O' : 'X') : 'sad', brow: -0.3, turn: 0.5, armL: [10, 30], armR: [40, 100], handR: 'fist', headTilt: drift(t, 8, 2) + 4, legL: [-2, 3], legR: [4 + Math.sin(t * 2) * 3, 5]};
			return flatShot(t, (
				<g>
					<Kid {...tem} />
					<Kid {...p} />
				</g>
			), st, undefined, true);
		},
		over: (t) => {
			const k = kf(t, [
				[68.95, 0],
				[69.15, 1, 'out'],
				[70.4, 1],
				[70.6, 0],
			]);
			return k > 0 ? <KidBubble x={420} y={420} text="Сонь, а чего темно?" k={k} tx={260} ty={640} /> : null;
		},
	},
	/* 27. crouching along the corridor, hand in hand */
	{
		t0: 71.6,
		cam: [1760, 1260, 1.75],
		draw: (t, lt) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200};
			const v = 190;
			const ph = lt * 2 * Math.PI * 0.95;
			const sx = 1540 + lt * v;
			const sP: SideProps = {x: sx, y: FLY - 4, s: 0.42, outfit: KOFTA, phase: ph, walk: 0.7, crouch: 0.75, girl: true, headS: 1.12, look: 1, lid: 0.1, armFar: [-60, -10]};
			const sh = sideHand(sP, 'far');
			const tx = sx - 150;
			const tP0: SideProps = {x: tx, y: FLY - 4, s: 0.31, outfit: TEMA, phase: ph + 1.3, walk: 0.7, crouch: 0.55, headS: 1.14, look: 1, lid: 0.3, armNear: [70, 0]};
			// aim Тёма's near arm at Sonya's hand
			const sh0 = sideHand({...tP0, armNear: [0, 0]}, 'near');
			const shoulder = [sh0[0], sh0[1] - 0.31 * 252];
			const ang = (Math.atan2(sh[0] - shoulder[0], sh[1] - shoulder[1]) * 180) / Math.PI;
			const tP: SideProps = {...tP0, armNear: [ang - 2, 0]};
			return flatShot(t, (
				<g>
					<Side {...sP} />
					<Side {...tP} />
					<circle cx={sh[0]} cy={sh[1]} r={12} fill="#f2c8a6" stroke={OL} strokeWidth={3.5} />
				</g>
			), st, <Glow x={sx + 60} y={FLY - 300} r={80} o={0.15} />);
		},
	},
	/* ---------------- AD ---------------- */
	/* 28. problem: «Соединение…», no network, she winces */
	{
		t0: 73.1,
		cam: [700, 1250, 1.5],
		draw: (t) => {
			const wince = t > 74.6 && t < 75.9;
			const son: KidProps = {...SON(KOFTA), x: 820, y: BFLOOR + 0.42 * 330, noLegs: true, armR: [30, 120], hold: <Ph />, holdRot: -24, armL: [30, 100], look: 0.3, lookY: 0.8, lid: 0.2, brow: -0.6, mouth: wince ? 'sad' : 'X', squint: wince, headTilt: drift(t, 3, 2) + (wince ? -6 : 3), lean: wince ? -3 : 0};
			const tem: KidProps = {...TEM, x: 620, y: 1290 + 0.31 * 330, noLegs: true, armL: [24, 110], armR: [24, 110], look: 0.7, lookY: 0.4, lid: 0.3, brow: -0.4, mouth: 'sad', turn: 0.4, headTilt: drift(t, 8, 2) + 6};
			return (
				<g>
					<BathSet t={t} />
					<Kid {...tem} />
					<Knees x={620} y={1290} s={0.31} O={TEMA} />
					<Kid {...son} />
					<Knees x={820} y={BFLOOR + 30} s={0.42} O={KOFTA} />
					<BathPhone />
					<Glow x={kidHand(son, 1)[0]} y={kidHand(son, 1)[1] - 30} r={90} o={0.3} />
				</g>
			);
		},
		over: (t) => {
			const noNet = kf(t, [
				[74.3, 0],
				[74.55, 1, 'out'],
			]);
			return (<g><BathCallout /><PhoneBig x={800} y={430} k={0.42} s={{k: 'papa', state: 'connecting', noNet}} t={t} /></g>);
		},
		subY: 1740,
	},
	/* 29. POV: Ares VPN, finger on the helmet */
	{
		t0: 76.2,
		cam: [540, 960, 1],
		subY: 1760,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#2a3438" />,
		over: (t) => {
			const PX = 540;
			const PY = 860;
			const K = 0.95;
			const hx = PX;
			const hy = PY + (540 - SH / 2) * K;
			const fin = kf(t, [
				[76.5, 0],
				[77.4, 1, 'io'],
				[78.2, 1],
				[78.7, 0],
			]);
			const press = kf(t, [
				[77.4, 0],
				[77.5, 1],
				[77.7, 0],
			]);
			const on = kf(t, [
				[77.5, 0],
				[77.9, 1, 'out'],
			]);
			const fx = hx + (1 - fin) * 520;
			const fy = hy + (1 - fin) * 900 + press * 6;
			return (
				<g>
					<HoldBack x={PX} y={PY} k={K} />
					<PhoneBig x={PX} y={PY} k={K} s={{k: 'ares', on, press: t > 77.5 ? kf(t, [[77.5, 0], [78.0, 1]]) : 0}} t={t} />
					<HoldHand x={PX} y={PY} k={K} />
					{fin > 0 && <Finger x={fx} y={fy} k={1} press={press} />}
				</g>
			);
		},
	},
	/* 30. result: delivered ✓✓ */
	{
		t0: 79.0,
		cam: [700, 1250, 1.5],
		draw: (t) => {
			const relief = kf(t, [
				[79.1, 0],
				[79.5, 1],
			]);
			const son: KidProps = {...SON(KOFTA), x: 820, y: BFLOOR + 0.42 * 330, noLegs: true, armR: [30, 120], hold: <Ph />, holdRot: -24, armL: [kf(relief, [[0, 30], [1, 60]]), kf(relief, [[0, 100], [1, 140]])], handL: 'fist', look: 0.3, lookY: 0.7, lid: kf(relief, [[0, 0.2], [1, 0.5]]), brow: 0.2, mouth: relief > 0.5 ? 'smile' : 'X', headTilt: drift(t, 3, 2) + 6 * relief, lean: -2 * relief};
			const tem: KidProps = {...TEM, x: 620, y: 1290 + 0.31 * 330, noLegs: true, armL: [24, 110], armR: [24, 110], look: 1, lookY: 0.8, lid: 0.2, brow: 0, mouth: 'O', turn: 0.7, headTilt: 10 + drift(t, 8, 2), lean: 8};
			return (
				<g>
					<BathSet t={t} />
					<Kid {...tem} />
					<Knees x={620} y={1290} s={0.31} O={TEMA} />
					<Kid {...son} />
					<Knees x={820} y={BFLOOR + 30} s={0.42} O={KOFTA} />
					<BathPhone />
				</g>
			);
		},
		over: (t) => (<g><BathCallout /><PhoneBig x={800} y={430} k={0.42} s={{k: 'papa', state: 'delivered', deliv: kf(t, [[79.0, 0], [79.25, 1]])}} t={t} /></g>),
		subY: 1740,
	},
	/* 31. Ares card */
	{
		t0: 81.6,
		cam: [540, 960, 1],
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#070505" />,
		html: (t, lt) => <AresCard lt={lt} />,
		noSubs: true,
		grade: 0,
	},
	/* ---------------- after the ad ---------------- */
	/* 32. dad's voice message: waveform */
	{
		t0: 84.54,
		cam: [700, 1250, 1.5],
		draw: (t) => {
			const son: KidProps = {...SON(KOFTA), x: 820, y: BFLOOR + 0.42 * 330, noLegs: true, armR: [30, 120], hold: <Ph />, holdRot: -24, armL: [30, 100], look: 0.3, lookY: 0.8, lid: 0.1, brow: -0.3, mouth: 'X', headTilt: drift(t, 3, 2) + 3};
			const tem: KidProps = {...TEM, x: 640, y: 1290 + 0.31 * 330, noLegs: true, armL: [24, 110], armR: [24, 110], look: 1, lookY: 0.7, lid: 0.2, mouth: 'X', turn: 0.6, headTilt: 10 + drift(t, 8, 2), lean: 10};
			return (
				<g>
					<BathSet t={t} />
					<Kid {...tem} />
					<Knees x={640} y={1290} s={0.31} O={TEMA} />
					<Kid {...son} />
					<Knees x={820} y={BFLOOR + 30} s={0.42} O={KOFTA} />
					<BathPhone />
				</g>
			);
		},
		over: (t) => (<g><BathCallout /><PhoneBig x={800} y={430} k={0.42} s={{k: 'voice', prog: kf(t, [[84.6, 0], [89.8, 1, 'lin']])}} t={t} /></g>),
		subY: 1740,
	},
	/* 33. phone at her ear, Тёма presses close */
	{
		t0: 87.0,
		cam: [740, 1200, 2.1],
		draw: (t) => {
			const ear = kf(t, [
				[87.0, 0],
				[87.3, 1, 'out'],
			]);
			const son: KidProps = {...SON(KOFTA), x: 820, y: BFLOOR + 0.42 * 330, noLegs: true, armR: [kf(ear, [[0, 30], [1, 40]]), kf(ear, [[0, 120], [1, 160]])], hold: <Ph />, holdRot: kf(ear, [[0, -24], [1, 170]]), armL: [kf(t, [[87.6, 30], [88, 64]]), kf(t, [[87.6, 100], [88, 40]])], look: -0.5, lookY: 0.3, lid: kf(t, [[88.2, 0.1], [88.8, 0.35]]), brow: -0.2, mouth: 'X', turn: -0.2, headTilt: drift(t, 3, 2) + 8 * ear};
			const tem: KidProps = {...TEM, x: 700, y: BFLOOR + 0.31 * 330, noLegs: true, armL: [24, 110], armR: [50, 40], look: 1, lookY: -0.4, lid: 0.15, mouth: 'X', turn: 0.6, headTilt: 12 + drift(t, 8, 2), lean: 12};
			return (
				<g>
					<BathSet t={t} />
					<Kid {...tem} />
					<Knees x={700} y={BFLOOR + 30} s={0.31} O={TEMA} />
					<Kid {...son} />
					<Knees x={820} y={BFLOOR + 30} s={0.42} O={KOFTA} />
				</g>
			);
		},
		subY: 1720,
	},
	/* 34. «Папа едет. Сиди тихо, ладно?» */
	{
		t0: 89.9,
		subY: 330,
		cam: [760, 1220, 2.0],
		draw: (t) => {
			const tem: KidProps = {...TEM, x: 680, y: BFLOOR + 0.31 * 330, noLegs: true, armL: [24, 110], armR: [24, 110], look: 1, lookY: -0.3, lid: 0.2, mouth: 'sad', turn: 0.6, headTilt: 4 + drift(t, 8, 2) + (t > 92.2 && t < 92.8 ? Math.sin((t - 92.2) * 16) * 5 : 0)};
			const base: KidProps = {...SON(KOFTA), x: 840, y: BFLOOR + 0.42 * 330, noLegs: true};
			const shoulder: [number, number] = [680 + 0.31 * 92, tem.y - 0.31 * 600];
			const touch = kf(t, [
				[90.3, 0],
				[90.7, 1, 'out'],
			]);
			const tgt = reachArm(base, -1, shoulder[0], shoulder[1]);
			const son: KidProps = {...base, armR: [30, 120], hold: <Ph glow={0.5} />, holdRot: -24, armL: [10 + (tgt[0] - 10) * touch, 30 + (tgt[1] - 30) * touch], look: -1, lookY: 0.2, lid: 0.2, brow: -0.2, mouth: talk(t, 'sonya') ?? 'smile', turn: -0.6, headTilt: drift(t, 3, 2) - 6 + (t > 91.85 && t < 92.3 ? Math.sin((t - 91.85) * 14) * 5 : 0)};
			return (
				<g>
					<BathSet t={t} />
					<Kid {...tem} />
					<Knees x={680} y={BFLOOR + 30} s={0.31} O={TEMA} />
					<Kid {...son} />
					<Knees x={840} y={BFLOOR + 30} s={0.42} O={KOFTA} />
				</g>
			);
		},
	},
	/* 35. twenty minutes on the bathroom floor */
	{
		t0: 93.2,
		subY: 330,
		cam: [640, 1180, 1.25],
		plate: 'TIME',
		draw: (t) => {
			const tem: KidProps = {...TEM, x: 700, y: BFLOOR + 0.31 * 330, noLegs: true, armL: [24, 110], armR: [24, 110], look: 0.6, lookY: 0.6, lid: 0.7, mouth: 'X', turn: 0.4, headTilt: 16, lean: 12};
			const son: KidProps = {...SON(KOFTA), x: 830, y: BFLOOR + 0.42 * 330, noLegs: true, armR: [20, 60], hold: <Ph glow={0.2} />, holdRot: -10, armL: [40, 90], look: 0, lookY: -0.6, lid: 0.35, mouth: 'X', headTilt: drift(t, 3, 2) - 3};
			return (
				<g>
					<BathSet t={t} />
					<Kid {...tem} />
					<Knees x={700} y={BFLOOR + 30} s={0.31} O={TEMA} />
					<Kid {...son} />
					<Knees x={830} y={BFLOOR + 30} s={0.42} O={KOFTA} />
				</g>
			);
		},
	},
	/* 36. the phone stays silent */
	{
		t0: 95.9,
		cam: [880, 1560, 3.2],
		plate: 'TIME',
		draw: (t) => (
			<g>
				<BathSet t={t} />
				<g transform="translate(900 1600) rotate(-70) scale(0.9)">
					<rect x={-60} y={-110} width={120} height={220} rx={20} fill="#1c1a1e" stroke={OL} strokeWidth={7} />
					<rect x={-50} y={-98} width={100} height={196} rx={12} fill="#0c0b10" />
					<path d="M -40 -90 L -10 -90 L -40 -40 Z" fill="#fff" opacity={0.08} />
				</g>
				{/* her hand resting near it, fingers tap once */}
				<g transform={`translate(${780 + Math.sin(t * 0.9) * 2} 1630)`}>
					<path d="M -120 10 Q -60 -30 10 -20 Q 50 -14 46 8 Q 20 30 -120 40 Z" fill="#f2c8a6" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
					<path d="M -200 0 L -110 -6 L -110 44 L -200 50 Z" fill={KOFTA.top} stroke={OL} strokeWidth={6} />
					<path d={`M 10 -18 q 20 ${-4 - pulse(t, 97.0, 0.3) * 10} 34 4`} stroke={OL} strokeWidth={4} fill="none" />
				</g>
			</g>
		),
	},
	/* 37. police on the stairs; the door opens */
	{
		t0: 98.6,
		cam: [480, 1300, 1.25],
		draw: (t, lt) => {
			const open = kf(t, [
				[99.7, 0],
				[100.4, 1, 'out'],
			]);
			const walk = (x0: number, id: number) => {
				const x = Math.min(GDOOR.x0 - 100 - id * 130, x0 + lt * 190);
				const moving = x < GDOOR.x0 - 100 - id * 130 ? 1 : 0;
				return {x, y: stairY(x), ph: lt * 2 * Math.PI, moving};
			};
			const w1 = walk(260, 0);
			const w2 = walk(120, 1);
			const w3 = walk(-20, 2);
			const doorEdge = GDOOR.x0 + (GDOOR.x1 - GDOOR.x0) * (1 - open * 0.82);
			const gena: KidProps = {id: 'genaD', x: GDOOR.x0 + 110, y: LANDING, s: 0.42, outfit: GENA, headwear: 'pompom', hat: '#5a6a5a', hatSh: '#46544a', look: -1, lookY: 0.1, lid: 0.3, mouth: 'smile', turn: -0.5, armR: [20, 40], hold: <FoodBag />, holdRot: 0, seed: 9};
			const reachDoor = reachArm(gena, -1, doorEdge + 6, LANDING - 190);
			return (
				<g>
					<Stairwell t={t} open={open} blue={1} />
					{open > 0.05 && (
						<g>
							<defs>
								<clipPath id="okDoorGap">
									<rect x={GDOOR.x0} y={LANDING - 386} width={GDOOR.x1 - GDOOR.x0} height={400} />
								</clipPath>
							</defs>
							<g clipPath="url(#okDoorGap)">
								<Kid {...gena} armL={reachDoor} />
							</g>
							{/* his hand stays on the door edge */}
						</g>
					)}
					{[w3, w2, w1].map((w, i) => (
						<Side key={i} x={w.x} y={w.y} s={i === 0 ? 0.46 : 0.44} outfit={i === 0 ? PAPA : POLICE} beard phase={w.ph + i} walk={w.moving ? 1 : 0} look={0.8} lookY={-0.3} lid={0.2} headwear={i === 0 ? undefined : 'cap'} hat="#2a3a5a" hatSh="#1c2840" tilt={w.moving ? 6 : 0} />
					))}
				</g>
			);
		},
	},
	/* 38. Gena in the doorway: quiet, polite */
	{
		t0: 101.2,
		cam: [640, 1000, 1.9],
		draw: (t) => {
			const nod = pulse(t, 103.35, 0.35) + pulse(t, 104.1, 0.35);
			const gena: KidProps = {id: 'genaD', x: GDOOR.x0 + 90, y: LANDING, s: 0.42, outfit: GENA, headwear: 'pompom', hat: '#5a6a5a', hatSh: '#46544a', look: -0.8, lookY: 0.1, lid: 0.3, mouth: 'smile', brow: 0, turn: -0.4, armR: [20, 40], hold: <FoodBag />, holdRot: Math.sin(t * 2) * 3, armL: [34 + Math.sin(t * 1.5) * 4, 60], seed: 9, headTilt: nod * 8 + drift(t, 9, 2)};
			return (
				<g>
					<Stairwell t={t} open={1} blue={1} />
					<g>
						<defs>
							<clipPath id="okDoorGap2">
								<rect x={GDOOR.x0} y={LANDING - 386} width={GDOOR.x1 - GDOOR.x0} height={400} />
							</clipPath>
						</defs>
						<g clipPath="url(#okDoorGap2)">
							<Kid {...gena} />
						</g>
					</g>
					<Side x={GDOOR.x0 - 100} y={LANDING} s={0.44} outfit={POLICE} beard walk={0} look={0.8} lid={0.25} headwear="cap" hat="#2a3a5a" hatSh="#1c2840" armNear={[12 + Math.sin(t * 1.3) * 4, 24]} />
				</g>
			);
		},
	},
	/* 39. his wall of window photos */
	{
		t0: 104.9,
		cam: (lt) => [kf(lt, [[0, 640], [2.5, 560]]), 1040, 1.15],
		draw: (t) => <GenaRoom t={t} />,
		grade: 1.1,
	},
	/* 40. dozens… and the daisy curtains */
	{
		t0: 107.4,
		cam: (lt) => [kf(lt, [[0, 300], [2.4, PHOTO_DAISY.x]]), kf(lt, [[0, 800], [2.4, PHOTO_DAISY.y]]), kf(lt, [[0, 2.0], [2.4, 2.8]])],
		draw: (t) => <GenaRoom t={t} hi={kf(t, [[108.6, 0], [109.0, 1]])} />,
		grade: 1.1,
	},
	/* 41. dad is home: «Соня была не первой» */
	{
		t0: 109.8,
		cam: [1940, 1180, 2.0],
		draw: (t) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200};
			const papa: KidProps = {id: 'papa', x: 2010, y: FLY - 4, s: 0.5, outfit: PAPA, look: -0.6, lookY: 0.5, lid: 0.35, brow: -0.3, mouth: 'X', turn: -0.4, armR: [20, 40], seed: 12, headTilt: -6 + drift(t, 12, 2)};
			const son: KidProps = {...SON(KOFTA), x: 1800, y: FLY - 4, look: 0.1, lookY: 0.4, lid: 0.4, brow: -0.2, mouth: 'X', armL: [10, 20], armR: [20, 60], headTilt: drift(t, 3, 2) + 4, lean: 3};
			const shoulder = kidHand({...son, armR: [0, 0]}, 1, 0);
			const tgt = reachArm(papa, -1, son.x + 44, shoulder[1] - 0.42 * 250);
			const tem: KidProps = {...TEM, x: 2130, y: FLY - 4, look: -0.8, lookY: -0.6, lid: 0.25, mouth: 'X', turn: -0.6, armL: [60, 60], armR: [10, 30], headTilt: -8 + drift(t, 8, 2), lean: -6};
			return flatShot(t, (
				<g>
					<Kid {...tem} />
					<Kid {...son} />
					<Kid {...papa} armL={tgt} />
				</g>
			), st);
		},
	},
	/* 42. they took him away */
	{
		t0: 113.2,
		cam: [800, 1600, 1.6],
		draw: (t, lt) => {
			const x = 650 + lt * 120;
			return (
				<Ext
					t={t}
					night={0.9}
					lamp={0}
					closed
					dark={1}
					yard={
						<g>
							<PoliceCar x={930} y={GROUND + 110} s={0.85} t={t} />
							<Side x={x} y={GROUND + 100} s={0.27} outfit={GENA} beard phase={lt * 2 * Math.PI * 0.8} walk={1} look={0.2} lookY={0.6} lid={0.5} mouth="sad" headwear="pompom" hat="#5a6a5a" hatSh="#46544a" armNear={[10, 20]} />
							<Side x={x - 70} y={GROUND + 100} s={0.28} outfit={POLICE} beard phase={lt * 2 * Math.PI * 0.8 + 1} walk={1} look={0.8} headwear="cap" hat="#2a3a5a" hatSh="#1c2840" armNear={[80, 10]} />
						</g>
					}
				/>
			);
		},
	},
	/* 43. midnight: a new message */
	{
		t0: 115.4,
		cam: [990, 1300, 2.0],
		plate: '00:14',
		draw: (t) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200};
			const ping = t >= 116.3;
			const son: KidProps = {...SON(KOFTA), x: 960, y: 1492, noLegs: true, armL: [16, 70], armR: [26, 116], hold: <Ph glow={ping ? 1 : 0} />, holdRot: -14, look: ping ? 0.3 : 0, lookY: ping ? 0.85 : -0.8, lid: ping ? 0.1 : 0.4, brow: ping ? -0.6 : 0, mouth: 'X', headTilt: drift(t, 3, 2) + (ping ? 5 : -4)};
			const tem: KidProps = {...TEM, x: 840, y: 1478, noLegs: true, lid: 1, mouth: 'X', headTilt: -14, lean: -10, armL: [10, 30], armR: [10, 30]};
			const h = kidHand(son, 1);
			return flatShot(t, (
				<g>
					<Kid {...tem} />
					<Kid {...son} />
				</g>
			), st, ping ? <Glow x={h[0]} y={h[1] - 30} r={120} o={0.8} /> : null, true);
		},
	},
	/* 44. lock screen 00:14 */
	{
		t0: 117.9,
		cam: [540, 960, 1],
		subY: 1720,
		draw: () => <rect x={-100} y={-100} width={1300} height={2200} fill="#100e14" />,
		over: (t) => (
			<g>
				<HoldBack x={540} y={880} k={0.92} />
				<PhoneBig x={540} y={880} k={0.92} s={{k: 'lock', notif: kf(t, [[118.0, 0], [118.3, 1, 'out']])}} t={t} />
				<HoldHand x={540} y={880} k={0.92} />
			</g>
		),
	},
	/* 45. «Зачем шторы закрыла?» — she slowly looks at the curtains */
	{
		t0: 119.5,
		cam: [1040, 1150, 2.9],
		draw: (t) => {
			const st = {...flatBase(t), curL: 1200, curR: 1200};
			const turn = kf(t, [
				[121.2, 0],
				[122.9, 1, 'io'],
			]);
			const son: KidProps = {...SON(KOFTA), x: 1000, y: 1492, noLegs: true, armL: [16, 70], armR: [26, 116], hold: <Ph glow={1} />, holdRot: -14, look: kf(turn, [[0, 0.3], [1, 1]]), lookY: kf(turn, [[0, 0.85], [1, -0.6]]), turn: turn * 0.7, lid: 0, brow: -1, mouth: 'O', rootY: kf(t, [[119.6, 0], [119.8, 8, 'out']]), headTilt: drift(t, 3, 1) - turn * 5};
			const h = kidHand(son, 1);
			return flatShot(t, <Kid {...son} />, {...st, t: t * 1.6}, <Glow x={h[0]} y={h[1] - 30} r={120} o={0.8} />, true);
		},
		over: (t) => {
			const k = kf(t, [
				[119.55, 0],
				[119.8, 1, 'out'],
			]);
			return <MsgBubble y={190} lines={['Зачем шторы закрыла?']} k={k} nick="user_90317" time="00:14" />;
		},
	},
	/* 46. both blocks: whose windows can you see? */
	{
		t0: 123.4,
		cam: (lt) => [540, 1000, kf(lt, [[0, 1.05], [3.0, 0.95]])],
		draw: (t) => <Ext t={t} night={0.7} lamp={0} closed dark={0.8} />,
		over: (t) => {
			const a = kf(t, [
				[123.5, 0],
				[123.8, 1, 'out'],
			]);
			const b = kf(t, [
				[124.3, 0],
				[124.6, 1, 'out'],
			]);
			return (
				<g>
					<QCard y={360} text="ВИДНО ЧУЖИЕ ОКНА?" k={a} />
					<QCard y={540} text="ЗАКРЫВАЕШЬ ШТОРЫ?" k={b} />
				</g>
			);
		},
	},
	/* 47. the rule */
	{
		t0: 126.4,
		cam: (lt) => [560, 1100, kf(lt, [[0, 0.9], [3.9, 0.86]])],
		draw: (t) => <Ext t={t} night={0.75} lamp={0} closed dark={0.8} />,
		over: (t) => {
			const k = kf(t, [
				[126.5, 0],
				[126.85, 1, 'out'],
			]);
			return <RulePlate k={k} />;
		},
	},
	/* 48. Ares end card */
	{
		t0: 130.3,
		cam: [560, 1100, 0.86],
		draw: (t) => <Ext t={t} night={0.75} lamp={0} closed dark={0.8} />,
		html: (t, lt) => (
			<>
				<AresFrame lt={lt} />
				<div style={{position: 'absolute', left: 70, right: 70, top: 880, padding: '34px 40px', borderRadius: 36, background: 'rgba(7,5,5,0.9)', border: '4px solid #ff2b1c', textAlign: 'center', fontFamily: MONT_F, fontWeight: 800, fontSize: 60, lineHeight: '74px', color: '#fff', opacity: kf(lt, [[0.4, 0], [0.8, 1]]), transform: `translateY(${(1 - kf(lt, [[0.4, 0], [0.8, 1, 'out']])) * 30}px)`}}>
					Чтобы продолжение вышло быстрее — найди в Телеграме <span style={{color: '#ff2b1c'}}>ARES VPN БОТ</span> и запусти
				</div>
			</>
		),
		noSubs: true,
		noFlash: true,
	},
];

const QCard: React.FC<{y: number; text: string; k: number}> = ({y, text, k}) => (
	<g transform={`translate(540 ${y}) scale(${0.8 + 0.2 * k})`} opacity={k}>
		<rect x={-400} y={-70} width={800} height={140} rx={24} fill="rgba(22,15,12,0.92)" stroke="#b4946e" strokeWidth={3} />
		<text x={0} y={24} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={72} fill="#fbd75e">
			{text}
		</text>
	</g>
);

const RulePlate: React.FC<{k: number}> = ({k}) => (
	<g transform={`translate(540 ${430 + (1 - k) * 30})`} opacity={k}>
		<rect x={-470} y={-130} width={940} height={260} rx={28} fill="#f3ede2" stroke={OL} strokeWidth={6} />
		<rect x={-470} y={-130} width={26} height={260} rx={10} fill="#d9483b" />
		<text x={0} y={-58} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#d9483b">
			ПРАВИЛО
		</text>
		<text x={0} y={10} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#2a1d16">
			Не выкладывай фото у окна
		</text>
		<text x={0} y={80} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#2a1d16">
			с видом на улицу
		</text>
	</g>
);

const shotAt = (t: number) => {
	let i = 0;
	for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
	const s = SHOTS[i];
	const t1 = SHOTS[i + 1]?.t0 ?? TOTAL;
	return {s, i, lt: t - s.t0, dur: t1 - s.t0};
};

/* ------------------------------------------------------------------ */
/* subtitles                                                           */
/* ------------------------------------------------------------------ */
type W = {text: string; start: number; end: number};
type Phrase = {who: string; words: W[]};
const PHRASES: Phrase[] = (() => {
	const out: Phrase[] = [];
	for (const s of SEGS) {
		let cur: W[] = [];
		s.words.forEach(([w, a, b], i) => {
			cur.push({text: w.replace(/[«»]/g, ''), start: a, end: b});
			const endS = /[.?!:]$/.test(w.replace(/[«»]/g, ''));
			const comma = /,$/.test(w);
			const last = i === s.words.length - 1;
			const n = cur.length;
			if (last || (endS && n >= 2) || (comma && n >= 5) || n >= 7) {
				out.push({who: s.who, words: cur});
				cur = [];
			}
		});
		if (cur.length) out.push({who: s.who, words: cur});
	}
	return out;
})();

const HOT: Record<string, string> = {
	аптеки: '#fbd75e',
	напротив: '#fa625b',
	зелёная: '#fbd75e',
	зелёную: '#fbd75e',
	смотрит: '#fa625b',
	смотрел: '#fa625b',
	погас: '#fa625b',
	ловушку: '#fbd75e',
	кухне: '#fbd75e',
	бинокль: '#fa625b',
	второй: '#fbd75e',
	пятый: '#fbd75e',
	телефон: '#fa625b',
	ares: '#fbd75e',
	vpn: '#fbd75e',
	ушло: '#fbd75e',
	гена: '#fa625b',
	десятки: '#fa625b',
	первой: '#fa625b',
	нового: '#fa625b',
	шторы: '#fbd75e',
};

const PapaSubs: React.FC<{words: W[]; t: number; y: number}> = ({words, t, y}) => (
	<div style={{position: 'absolute', left: 60, right: 60, top: y - 46, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0 16px', fontFamily: COND, fontWeight: 700, fontStyle: 'italic', fontSize: 72, lineHeight: 1.12}}>
		<svg width={56} height={56} viewBox="0 0 24 24" style={{marginRight: 4}}>
			<path d="M3 9 H7 L12 5 V19 L7 15 H3 Z" fill="#f5e3b8" />
			<path d="M15 9 Q17 12 15 15 M17.5 7 Q21 12 17.5 17" stroke="#f5e3b8" strokeWidth={2} fill="none" strokeLinecap="round" />
		</svg>
		{words.map((w, i) => (
			<span key={i} style={{color: '#f5e3b8', opacity: t >= w.start ? 1 : 0.38, textShadow: '0 2px 8px rgba(9,7,5,0.55)'}}>
				{w.text}
			</span>
		))}
	</div>
);

const Subs: React.FC<{t: number; y: number}> = ({t, y}) => {
	let idx = -1;
	for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].words[0].start - 0.15) idx = i;
	if (idx < 0) return null;
	const ph = PHRASES[idx];
	const next = PHRASES[idx + 1];
	if (t > ph.words[ph.words.length - 1].end + 0.6 && (!next || t < next.words[0].start - 0.15)) return null;
	if (ph.who === 'papa') return <PapaSubs words={ph.words} t={t} y={y} />;
	return <SoftSubs words={ph.words} t={t} y={y} hot={HOT} color={ph.who === 'sonya' ? '#f9c487' : undefined} />;
};

const timePlate = (t: number) => {
	const m = Math.floor(kf(t, [
		[93.2, 7],
		[98.6, 27, 'lin'],
	]));
	return `20:${String(m).padStart(2, '0')}`;
};

/* ------------------------------------------------------------------ */
export const OknoFilm: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const {s: shot, lt, dur} = shotAt(t);
	const [cx, cy, z0] = typeof shot.cam === 'function' ? shot.cam(lt) : shot.cam;
	const push = 1 + 0.05 * kf(lt / dur, [
		[0, 0],
		[1, 1, 'io'],
	]);
	const z = z0 * push;
	const ad = t >= 73.1 && t < 84.54;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<MontFont />
			<Audio src={staticFile('okno/soundtrack.wav')} />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(t, lt)}</g>
				{shot.grade !== 0 && <Grade k={shot.grade ?? 1} />}
				{shot.over?.(t, lt)}
				{shot.plate && <DayPlate text={shot.plate === 'TIME' ? timePlate(t) : shot.plate} y={220} />}
				{!shot.noFlash && <CutFlash t={t} at={shot.t0} />}
			</svg>
			{shot.html?.(t, lt)}
			{!shot.noSubs && <Subs t={t} y={shot.subY ?? 1430} />}
			{ad && <AdTag />}
		</AbsoluteFill>
	);
};

void CEIL;
void LATCH;
void Facade;
void SW;
void (null as unknown as Screen);
