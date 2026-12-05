import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ShotCtx, clamp, easeInOut, easeOut, hash} from '../lib';
import {C, NameTag, OL, OW} from '../cartoon/parts';
import {KaraokeLine, Word} from '../subs/Karaoke';
import {Ball, FPAL, Garages, Kostya, Mate, Stadium} from './Futbol';
import {ArtemKeeper, YardKid} from './Futbol2';
import {AdLabel, AresCard, ArtemDad, Bedroom, Cam, Confetti, Finger, Flash, Goal, Layer, NightKostya, NoSignal, Phone, Pitch, Shot, Vignette, camAt, ek, k, mix, walk} from './FutFilm';
import wordsJson from '../../public/futbol2/words.json';
import envJson from '../../public/futbol2/env.json';

// «Запасной 2: Без команды». Voice 0..99.1 s, CTA card from 91.9 s.
export const FUT2_SECONDS = 99.8;
const CTA_AT = 91.9;
const PHRASES = (wordsJson as {phrases: Word[][]}).phrases;
const ENV = envJson as number[];
const talk = (T: number, a: number, b: number) => {
	if (T < a || T > b) return 0;
	const v = ENV[Math.floor(T * 30)] ?? 0;
	return v < 0.12 ? 0 : clamp(v * 1.15);
};
// the night/ad scene and CTA card are reused from episode 1: their inner clocks are shifted
const AD = 10.45; // S1 time = S2 time - AD
const CTA = 7.6;
const TEAMS: [string, string] = ['ДВОР', 'АКАДЕМИЯ'];
const KOSTYA_TEE = {outfit: 'tee' as const, jacket: '#8fa3bf', shorts: '#2b2b33', socks: '#fffaf0', shoes: FPAL.kostyaBoots, trim: '#fffaf0'};

// ================================================================== props
/** Team sheet on a clipboard; Kostya's line gets crossed out in red. */
const TeamSheet: React.FC<{T: number}> = ({T}) => {
	const cross = easeOut(k(T, 5.64, 6.5));
	const rows: [string, string][] = [['1', 'Лёша'], ['4', 'Миша'], ['7', 'Даня'], ['10', 'Артём (К)'], ['17', 'Костя'], ['11', 'Влад']];
	return (
		<g>
			<rect width={1080} height={1920} fill="#9c6338" />
			{Array.from({length: 9}).map((_, i) => (
				<line key={i} x1={0} y1={120 + i * 220} x2={1080} y2={160 + i * 220} stroke="#8a5530" strokeWidth={10} />
			))}
			<g transform="rotate(-4 540 960)">
				<rect x={170} y={330} width={740} height={1180} rx={30} fill="#c98c55" stroke={OL} strokeWidth={OW} />
				<rect x={210} y={400} width={660} height={1060} fill="#fffaf0" stroke={OL} strokeWidth={5} />
				<rect x={420} y={300} width={240} height={90} rx={16} fill="#8a8f99" stroke={OL} strokeWidth={OW} />
				<text x={540} y={500} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={60} fill="#24324f">СОСТАВ</text>
				{rows.map(([n, name], i) => (
					<g key={i}>
						<text x={270} y={630 + i * 130} fontFamily="Inter" fontWeight={900} fontSize={54} fill={C.red}>{n}</text>
						<text x={390} y={630 + i * 130} fontFamily="Inter" fontWeight={700} fontSize={54} fill="#24324f">{name}</text>
						<line x1={250} y1={660 + i * 130} x2={830} y2={660 + i * 130} stroke="#c9d3df" strokeWidth={4} />
					</g>
				))}
				{cross > 0 && <path d={`M 250 1132 L ${250 + 590 * cross} ${1132 - 30 * cross}`} stroke={C.red} strokeWidth={16} strokeLinecap="round" />}
				{/* red marker */}
				<g transform={`translate(${250 + 590 * cross} ${1132 - 30 * cross}) rotate(-35)`} opacity={T > 5.2 ? 1 : 0}>
					<rect x={-14} y={-210} width={28} height={190} rx={8} fill={C.red} stroke={OL} strokeWidth={5} />
					<path d="M -14 -20 L 0 6 L 14 -20 Z" fill="#2b2b33" stroke={OL} strokeWidth={4} />
					<rect x={-46} y={-330} width={92} height={150} rx={40} fill={C.skin} stroke={OL} strokeWidth={OW} />
					<rect x={-56} y={-560} width={112} height={240} fill="#2b2b33" stroke={OL} strokeWidth={OW} />
				</g>
			</g>
		</g>
	);
};

/** Folded yellow shirt №17 on the bench. */
const Shirt: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -130 -90 L -60 -120 Q 0 -96 60 -120 L 130 -90 L 150 -20 L 100 -10 L 100 90 L -100 90 L -100 -10 L -150 -20 Z" fill={FPAL.kit} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
		<path d="M -40 -114 Q 0 -80 40 -114" fill="none" stroke={FPAL.kitTrim} strokeWidth={10} />
		<text x={0} y={60} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={110} fill={FPAL.kitTrim}>17</text>
	</g>
);

/** Locker room: tiles, lockers, bench. */
const Locker: React.FC = () => (
	<g>
		<rect width={1080} height={1920} fill="#cfd8e3" />
		{Array.from({length: 12}).map((_, r) =>
			Array.from({length: 8}).map((__, c) => <rect key={`${r}-${c}`} x={c * 140 - (r % 2) * 70} y={r * 110} width={140} height={110} fill="none" stroke="#b9c4d2" strokeWidth={4} />),
		)}
		{Array.from({length: 5}).map((_, i) => (
			<g key={i}>
				<rect x={30 + i * 210} y={300} width={190} height={900} rx={8} fill={i === 3 ? '#8a8f99' : '#5f7fa8'} stroke={OL} strokeWidth={OW} />
				{[0, 1, 2].map((j) => (
					<line key={j} x1={70 + i * 210} y1={360 + j * 24} x2={180 + i * 210} y2={360 + j * 24} stroke={OL} strokeWidth={5} />
				))}
				<circle cx={190 + i * 210} cy={760} r={12} fill="#c9c4bd" stroke={OL} strokeWidth={4} />
				<rect x={80 + i * 210} y={460} width={90} height={50} rx={6} fill="#fffaf0" stroke={OL} strokeWidth={4} />
				<text x={125 + i * 210} y={497} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#24324f">{['1', '4', '10', '17', '11'][i]}</text>
			</g>
		))}
		<rect y={1200} width={1080} height={720} fill="#8a8f99" />
		<rect x={0} y={1196} width={1080} height={12} fill={OL} />
		<rect x={60} y={1390} width={960} height={50} rx={10} fill="#c98c55" stroke={OL} strokeWidth={OW} />
		{[140, 940].map((x) => (
			<rect key={x} x={x - 20} y={1430} width={40} height={180} fill="#9c6338" stroke={OL} strokeWidth={OW} />
		))}
		<g transform="translate(260 1380)">
			<rect x={-90} y={-70} width={180} height={70} rx={20} fill="#3d4a66" stroke={OL} strokeWidth={OW} />
			<path d="M -50 -70 Q 0 -110 50 -70" fill="none" stroke={OL} strokeWidth={8} />
		</g>
	</g>
);

/** Poster on the garage wall. */
const Poster: React.FC<{T: number}> = ({T}) => {
	const vs = easeOut(k(T, 24.06, 24.5));
	return (
		<g transform="translate(540 820) rotate(-3)">
			<rect x={-330} y={-420} width={660} height={860} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
			<rect x={-330} y={-420} width={660} height={170} fill={C.red} stroke={OL} strokeWidth={OW} />
			<text x={0} y={-310} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill="#fffaf0">КУБОК</text>
			<text x={0} y={-180} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill="#24324f">РАЙОНА</text>
			<path d="M -80 -120 L 80 -120 L 64 -10 Q 0 30 -64 -10 Z" fill="#e8a93a" stroke={OL} strokeWidth={OW} />
			<rect x={-20} y={10} width={40} height={50} fill="#e8a93a" stroke={OL} strokeWidth={5} />
			<rect x={-70} y={56} width={140} height={30} rx={6} fill="#9c6338" stroke={OL} strokeWidth={5} />
			<g opacity={vs} transform={`translate(0 ${30 * (1 - vs)})`}>
				<text x={-200} y={200} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#5f9e55">ДВОР</text>
				<text x={-75} y={200} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill={C.red}>VS</text>
				<text x={130} y={200} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#e8a93a">АКАДЕМИЯ</text>
				<text x={0} y={300} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={40} fill="#24324f">СУББОТА · 12:00</text>
				<text x={0} y={380} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={30} fill="#8a8f99">стадион «Заря»</text>
			</g>
			{[-300, 300].map((x) => (
				<rect key={x} x={x - 28} y={-438} width={56} height={34} fill="#e8e4dc" opacity={0.85} transform={`rotate(${x > 0 ? 20 : -20} ${x} -420)`} />
			))}
		</g>
	);
};

/** Tablet replays: Artem dives left, every time. */
const Replays: React.FC<{T: number; t: number}> = ({T, t}) => {
	const n = Math.min(40, 1 + Math.floor(Math.max(0, T - 41.9) * 9));
	const slow = T > 45.3;
	const ph = slow ? clamp((T - 45.4) / 1.4) : ((T - 41.9) * 2.2) % 1;
	const dive = easeOut(clamp(ph * 1.6));
	const arrow = slow ? easeOut(k(T, 45.9, 46.3)) : 0;
	return (
		<g>
			<rect width={1080} height={1920} fill="#141823" />
			<rect x={60} y={360} width={960} height={1160} rx={50} fill="#1b1f2e" stroke={OL} strokeWidth={OW} />
			<svg x={100} y={400} width={880} height={1080} viewBox="0 0 880 1080">
				<rect width={880} height={1080} fill="#5f9e55" />
				{Array.from({length: 6}).map((_, i) => (
					<rect key={i} y={i * 180} width={880} height={90} fill="#579450" />
				))}
				<rect width={880} height={330} fill="#3a3f55" />
				{Array.from({length: 40}).map((_, i) => (
					<circle key={i} cx={(i % 20) * 46 + 20} cy={60 + Math.floor(i / 20) * 70} r={16} fill={['#d9483b', '#f2c230', '#fffaf0', '#6f9ad0'][i % 4]} />
				))}
				<Goal x={440} y={640} s={1.5} />
				<g transform={`translate(${440 - 150 * dive} ${640 - 85 - 40 * dive}) rotate(${-75 * dive})`}>
					<ArtemKeeper x={0} y={85} s={0.5} armL={[150, -10]} armR={[150, -10]} face="determined" />
				</g>
				<Ball x={mix(440, 640, ph)} y={mix(1000, 470, ph)} r={mix(34, 20, ph)} spin={T * 300} />
				{arrow > 0 && (
					<g opacity={arrow} transform={`translate(470 820) scale(${0.8 + 0.2 * arrow + 0.04 * Math.sin(t * 10)})`}>
						<path d="M 160 -40 L -60 -40 L -60 -100 L -200 0 L -60 100 L -60 40 L 160 40 Z" fill={C.red} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
						<text x={60} y={-120} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={84} fill="#fffaf0" stroke={OL} strokeWidth={4}>ВЛЕВО</text>
					</g>
				)}
			</svg>
			<rect x={120} y={420} width={300} height={70} rx={14} fill="#1b1414" stroke={C.red} strokeWidth={4} />
			<text x={270} y={468} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#fff">ПЕНАЛЬТИ {n}/40</text>
			<circle cx={900} cy={455} r={16} fill={C.red} opacity={0.5 + 0.5 * Math.sin(t * 8)} />
			<rect x={140} y={1430} width={800} height={10} rx={5} fill="#fff" opacity={0.3} />
			<rect x={140} y={1430} width={800 * (n / 40)} height={10} rx={5} fill={C.red} />
		</g>
	);
};

/** Academy office at night: tall armchair turned away, someone waiting. */
const Office: React.FC<{T: number; t: number}> = ({T, t}) => {
	const dim = ek(T, 90.5, 91.4);
	return (
		<g>
			<rect width={1080} height={1920} fill="#2a3355" />
			{Array.from({length: 10}).map((_, i) => (
				<rect key={i} x={i * 110} y={0} width={50} height={1300} fill="#2f3a60" />
			))}
			{/* window with rain and the stadium lights */}
			<rect x={280} y={200} width={520} height={600} rx={10} fill="#1d2b4f" stroke={OL} strokeWidth={OW} />
			<line x1={540} y1={200} x2={540} y2={800} stroke={OL} strokeWidth={OW} />
			<line x1={280} y1={500} x2={800} y2={500} stroke={OL} strokeWidth={OW} />
			{[380, 700].map((x) => (
				<g key={x}>
					<rect x={x - 6} y={560} width={12} height={240} fill="#3a3f55" />
					<circle cx={x} cy={560} r={30} fill="#fff6c8" opacity={0.6} />
				</g>
			))}
			{Array.from({length: 16}).map((_, i) => {
				const x = 290 + hash(i + 40) * 500;
				const y = 210 + ((hash(i + 50) * 580 + t * 500) % 580);
				return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 30} stroke="#6f9ad0" strokeWidth={3} opacity={0.6} />;
			})}
			{/* trophies shelf */}
			<rect x={60} y={420} width={180} height={20} fill="#9c6338" stroke={OL} strokeWidth={5} />
			{[100, 160, 210].map((x, i) => (
				<path key={x} d={`M ${x - 18} ${420 - 60 - i * 10} L ${x + 18} ${420 - 60 - i * 10} L ${x + 10} ${410} L ${x - 10} ${410} Z`} fill="#e8a93a" stroke={OL} strokeWidth={4} />
			))}
			<rect x={850} y={300} width={160} height={200} fill="#fffaf0" stroke={OL} strokeWidth={5} />
			<text x={930} y={390} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill={C.red}>ФК</text>
			<text x={930} y={440} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#24324f">АКАДЕМИЯ</text>
			{/* floor + desk */}
			<rect y={1300} width={1080} height={620} fill="#6b4a32" />
			<rect y={1296} width={1080} height={10} fill={OL} />
			<rect x={140} y={1180} width={800} height={60} rx={10} fill="#9c6338" stroke={OL} strokeWidth={OW} />
			<rect x={180} y={1240} width={60} height={300} fill="#7a4d2c" stroke={OL} strokeWidth={OW} />
			<rect x={840} y={1240} width={60} height={300} fill="#7a4d2c" stroke={OL} strokeWidth={OW} />
			<rect x={600} y={1110} width={220} height={70} rx={6} fill="#fffaf0" stroke={OL} strokeWidth={5} transform="rotate(-6 700 1145)" />
			<text x={700} y={1158} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill={C.red} transform="rotate(-6 700 1145)">№17</text>
			{/* desk lamp */}
			<path d="M 260 1180 L 300 1060 L 380 1020" fill="none" stroke={OL} strokeWidth={10} />
			<path d="M 340 990 L 440 1010 L 400 1070 Z" fill="#2f6b4f" stroke={OL} strokeWidth={5} />
			<path d="M 420 1040 L 600 1180 L 300 1180 Z" fill="#fff1c0" opacity={0.25 * (1 - dim)} />
			{/* the armchair, turned away */}
			<g transform="translate(540 1240)">
				<path d="M -230 -520 Q -240 -620 0 -630 Q 240 -620 230 -520 L 210 40 L -210 40 Z" fill="#7a2a24" stroke={OL} strokeWidth={OW} />
				{[-120, 0, 120].map((x) => [-430, -260, -90].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill="#5a1d19" />))}
				<path d="M -300 -120 L -210 -150 L -210 40 L -300 40 Z" fill="#6a241f" stroke={OL} strokeWidth={OW} />
				<path d="M 300 -120 L 210 -150 L 210 40 L 300 40 Z" fill="#6a241f" stroke={OL} strokeWidth={OW} />
				{/* hand with a ring tapping on the armrest */}
				<g transform={`translate(270 ${-160 - Math.max(0, Math.sin(t * 7)) * 10})`}>
					<rect x={-30} y={-20} width={70} height={50} rx={22} fill={C.skin} stroke={OL} strokeWidth={5} />
					<rect x={-4} y={-24} width={16} height={16} rx={4} fill="#e8a93a" stroke={OL} strokeWidth={3} />
				</g>
			</g>
			<rect x={640} y={1060} width={60} height={60} rx={8} fill="#fffaf0" stroke={OL} strokeWidth={5} />
			{[0, 1].map((i) => (
				<path key={i} d={`M ${660 + i * 22} 1050 q 12 -26 0 -50 q -12 -26 0 -50`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.35 + 0.2 * Math.sin(t * 3 + i)} transform={`translate(0 ${-((t * 30) % 20)})`} />
			))}
			<rect width={1080} height={1920} fill="#05070d" opacity={0.55 * dim} />
		</g>
	);
};

// ================================================================== shots
const DIVE_AT = 71.8;
const SHOTS: Shot[] = [
	// 1. kicked out: Kostya leaves the stadium at night with a bag (0 - 4.16)
	{
		a: 0, b: 4.16, c0: [1.0, 540, 980], c1: [1.2, 560, 1060], ease: 'lin',
		r: (t, T) => {
			const w = walk(t, 6);
			return {
				bg: <Stadium t={T} bench={false} />,
				fg: (
					<>
						<rect x={0} y={1180} width={1080} height={740} fill="#4e8a46" opacity={0.6} />
						<Kostya x={mix(620, 360, t / 4.16)} y={1640 + w.bob} s={0.86} kit={false} face="sad" look={-0.6} legL={w.legL} legR={w.legR} armL={w.armL} armR={[30, -20]} />
						<g transform={`translate(${mix(620, 360, t / 4.16) - 110} ${1500 + w.bob})`}>
							<rect x={-60} y={-40} width={120} height={70} rx={22} fill="#3d4a66" stroke={OL} strokeWidth={OW} />
						</g>
					</>
				),
				over: <Vignette a={0.55} />,
			};
		},
	},
	// 2. team sheet, red line through «Костя» (4.16 - 7.4)
	{
		a: 4.16, b: 7.4, c0: [1.0, 540, 960], c1: [1.18, 540, 1080],
		r: (t, T) => ({fg: <TeamSheet T={T} />, over: <Vignette a={0.35} />}),
	},
	// 3. shirt №17 left on the locker-room bench (7.4 - 9.6)
	{
		a: 7.4, b: 9.6, c0: [1.25, 420, 1300], c1: [1.4, 420, 1320],
		r: (t, T) => {
			const put = ek(T, 7.5, 8.4);
			return {
				fg: (
					<>
						<Locker />
						<Shirt x={mix(560, 470, put)} y={mix(1150, 1320, put)} s={0.8} />
						<Kostya x={720} y={1720} s={0.9} kit={false} face="sad" look={-0.8} armL={[mix(70, 20, put), -10]} armR={[20, -20]} />
					</>
				),
			};
		},
	},
	// 4. ...but the ball he kept: walks out with it under his arm (9.6 - 11.32)
	{
		a: 9.6, b: 11.32, c0: [1.3, 540, 1300], c1: [1.15, 560, 1240],
		r: (t, T) => ({
			fg: (
				<>
					<Locker />
					<Shirt x={470} y={1320} s={0.8} />
					<Kostya x={720} y={1720} s={0.9} kit={false} face="determined" look={0.6} armL={[40, -110]} armR={[20, -20]} />
					<Ball x={640} y={1340} r={50} />
				</>
			),
		}),
	},
	// 5. garages, a week later; the yard kids walk up (11.32 - 17.38)
	{
		a: 11.32, b: 17.38, c0: [1.0, 540, 960], c1: [1.1, 520, 1080],
		r: (t, T) => {
			const arr = ek(T, 12.4, 14.4);
			const w = walk(t, 8);
			const moving = arr > 0 && arr < 1;
			const st = (i: number) => (moving ? {legL: w.legL, legR: w.legR, bob: w.bob} : {legL: 3, legR: 3, bob: 0});
			return {
				fg: (
					<>
						<Garages t={T} />
						{T > 15.6 && (
							<>
								<g transform={`translate(0 ${30 * (1 - ek(T, 15.9, 16.3))})`} opacity={ek(T, 15.9, 16.3)}>
									<Backpack2 x={160} y={1290} c="#2b4a7a" />
									<Backpack2 x={420} y={1290} c={C.red} />
								</g>
							</>
						)}
						<YardKid i={2} x={mix(-120, 520, arr)} y={1500 + st(2).bob} s={0.72} face="smile" look={0.7} legL={st(2).legL} legR={st(2).legR} armL={[16, -14]} armR={[30, -20]} />
						<YardKid i={0} x={mix(-260, 320, arr)} y={1620 + st(0).bob} s={0.84} face="smirk" look={0.9} legL={st(0).legL} legR={st(0).legR} armL={[20, -30]} armR={[20, -30]} />
						<YardKid i={1} x={mix(-400, 120, arr)} y={1720 + st(1).bob} s={0.78} face="smile" look={0.9} legL={st(1).legL} legR={st(1).legR} armL={[14, -40]} armR={[14, -40]} />
						<Kostya x={820} y={1700} s={0.92} kit={false} face={T > 14 ? 'think' : 'calm'} look={T > 12.6 ? -0.8 : 0.3} armL={[40, -110]} armR={[12, -10]} />
						<Ball x={740} y={1310} r={40} />
						{T > 14.4 && (
							<g opacity={ek(T, 14.4, 14.8)}>
								<ellipse cx={200} cy={1800} rx={60} ry={18} fill={OL} opacity={0.2} />
							</g>
						)}
					</>
				),
				over: <NameTag name="Дворовые" role="гаражи, без формы" from={13.0} to={17.2} x={50} y={130} avatar={<YardKid i={0} x={0} y={232} s={0.42} />} />,
			};
		},
	},
	// 6. Ryzhy: «Нам вратарь не нужен...» (17.38 - 20.98)
	{
		a: 17.38, b: 20.98, c0: [1.45, 440, 1180], c1: [1.55, 520, 1160],
		r: (t, T) => ({
			fg: (
				<>
					<Garages t={T} />
					<Backpack2 x={160} y={1290} c="#2b4a7a" />
					<Backpack2 x={420} y={1290} c={C.red} />
					<YardKid i={2} x={520} y={1500} s={0.72} face="smile" look={0.7} armL={[16, -14]} armR={[30, -20]} />
					<YardKid i={0} x={320} y={1620} s={0.84} face={T > 19.6 ? 'smile' : 'smirk'} look={0.9} talk={talk(T, 17.38, 20.9)} armL={[20, -30]} armR={T > 19.6 ? [96, -6] : [30, -40]} />
					<YardKid i={1} x={120} y={1720} s={0.78} face="smile" look={0.9} armL={[14, -40]} armR={[20, -120]} />
					<Kostya x={820} y={1700} s={0.92} kit={false} face={T > 20.2 ? 'smile' : 'think'} look={-0.8} armL={[40, -110]} armR={[12, -10]} />
					<Ball x={740} y={1310} r={40} />
				</>
			),
		}),
	},
	// 7. poster: district cup, yard vs academy (20.98 - 28.08)
	{
		a: 20.98, b: 28.08, c0: [0.8, 540, 1000], c1: [1.05, 540, 900],
		r: (t, T) => ({
			fg: (
				<>
					<rect width={1080} height={1920} fill="#6b6f7a" />
					{Array.from({length: 12}).map((_, i) => (
						<rect key={i} x={0} y={i * 170} width={1080} height={10} fill="#5b5f6a" />
					))}
					{Array.from({length: 14}).map((_, i) => (
						<path key={i} d={`M ${hash(i) * 1080} ${hash(i + 4) * 1920} l 30 0`} stroke="#5b5f6a" strokeWidth={6} />
					))}
					<Poster T={T} />
					<g transform={`translate(${mix(1180, 860, ek(T, 25.6, 26.4))} 0)`}>
						<Kostya x={0} y={1900} s={1.1} kit={false} face={T > 26.4 ? 'determined' : 'think'} look={-0.9} armL={[40, -110]} armR={[12, -10]} />
					</g>
				</>
			),
			over: <Vignette a={0.4} />,
		}),
	},
	// 8. ...and in their goal now: Artem (28.08 - 31.7)
	{
		a: 28.08, b: 31.7, c0: [1.0, 540, 960], c1: [2.6, 540, 790], ease: 'io',
		r: (t, T) => ({
			fg: (
				<>
					<Pitch t={T} score="0 : 0" clock="00:00" teams={TEAMS} />
					<ArtemKeeper x={540} y={926} s={0.34} armL={[70, -20]} armR={[70, -20]} face={T > 30.3 ? 'smirk' : 'determined'} look={0.3 * Math.sin(T)} />
				</>
			),
			over: (
				<>
					<Vignette a={0.5} />
					<NameTag name="Артём" role="вратарь академии" from={30.4} to={31.6} x={50} y={1240} avatar={<ArtemKeeper x={0} y={232} s={0.42} />} />
				</>
			),
		}),
	},
	// 9. night: Kostya in bed, academy videos do not load (31.7 - 36.82)
	{
		a: 31.7, b: 36.82, c0: [1.15, 640, 1100], c1: [1.35, 600, 1080], ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<Bedroom t={T} />
					<NightKostya T={T - AD} mode={T > 35.9 ? 'stuck' : 'watch'} />
					{T > 36.0 && <NoSignal T={T - AD} />}
				</>
			),
			over: <Vignette a={0.45} />,
		}),
	},
	// 10. AD: Ares VPN app, tap on the helmet (36.82 - 40.1)
	{
		a: 36.82, b: 40.1, c0: WIDE2(),
		r: (t, T) => ({
			bg: <Bedroom t={T} />,
			fg: (
				<>
					<rect width={1080} height={1920} fill="#05070d" opacity={0.55} />
					<Phone x={540} y={980} s={1.35} t={t} T={T - AD} mode="ares" />
					<Finger T={T - AD} />
				</>
			),
			over: <AdLabel />,
		}),
	},
	// 11. AD: everything flies (40.1 - 41.68)
	{
		a: 40.1, b: 41.68, c0: [1.2, 600, 1080],
		r: (t, T) => ({fg: (<><Bedroom t={T} /><NightKostya T={T - AD} mode="happy" /></>), over: <AdLabel />}),
	},
	// 12. forty penalties: he always dives left (41.68 - 48.72)
	{
		a: 41.68, b: 48.72, c0: [1.0, 540, 960], c1: [1.12, 540, 920],
		r: (t, T) => ({fg: <Replays T={T} t={t} />, over: <Flash a={T > 47.84 && T < 48.0 ? 0.25 : 0} />}),
	},
	// 13. match day: academy in new kit, us in mixed shirts (48.72 - 53.58)
	{
		a: 48.72, b: 53.58, c0: [1.05, 540, 1100], c1: [1.2, 540, 1160], ease: 'lin',
		r: (t, T) => {
			const ours = T > 51.4;
			return {
				bg: <Stadium t={T} bench={false} />,
				fg: (
					<>
						<rect x={0} y={1180} width={1080} height={740} fill="#5f9e55" opacity={0.5} />
						{!ours ? (
							<>
								<Mate i={0} num={4} x={220} y={1600} s={0.8} face="smirk" look={0.4} armL={[12, -10]} armR={[12, -10]} />
								<Mate i={2} num={7} x={860} y={1600} s={0.8} face="smirk" look={-0.4} armL={[12, -10]} armR={[12, -10]} />
								<Mate i={1} num={11} x={540} y={1680} s={0.86} face="smirk" look={0} armL={[30, -120]} armR={[30, -120]} />
							</>
						) : (
							<>
								<YardKid i={1} x={160} y={1640} s={0.78} face="determined" look={0.5} armL={[12, -10]} armR={[12, -10]} />
								<YardKid i={2} x={900} y={1600} s={0.74} face="determined" look={-0.5} armL={[12, -10]} armR={[12, -10]} />
								<YardKid i={0} x={360} y={1680} s={0.84} face="smile" look={0.6} armL={[12, -10]} armR={[30, -120]} />
								<Kostya x={660} y={1700} s={0.9} {...KOSTYA_TEE} face="determined" look={-0.2} armL={[12, -10]} armR={[12, -10]} />
							</>
						)}
					</>
				),
				over: <Flash a={Math.abs(T - 51.4) < 0.08 ? 0.5 : 0} />,
			};
		},
	},
	// 14. Artem's father in the stands (53.58 - 55.5)
	{
		a: 53.58, b: 55.5, c0: [1.25, 540, 1240], c1: [1.4, 540, 1200],
		r: (t, T) => ({
			bg: <Stadium t={T} bench={false} />,
			fg: (
				<>
					<ArtemDad x={540} y={1760} s={0.92} face="neutral" look={0} armL={[30, -110]} armR={[30, -110]} />
					<rect x={0} y={1500} width={1080} height={30} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
					{[100, 300, 780, 980].map((x) => (
						<rect key={x} x={x - 10} y={1500} width={20} height={420} fill="#3a3f55" stroke={OL} strokeWidth={5} />
					))}
				</>
			),
			over: <NameTag name="Отец Артёма" role="на трибуне" from={54.0} to={55.4} x={50} y={140} avatar={<ArtemDad x={0} y={232} s={0.4} />} />,
		}),
	},
	// 15. scoreboard 0:1, last minute, penalty (55.5 - 59.2)
	{
		a: 55.5, b: 59.2, c0: [1.9, 540, 360], c1: [1.0, 540, 960], ease: 'io',
		r: (t, T) => ({
			fg: (
				<>
					<Pitch t={T} score="0 : 1" clock={T < 57.0 ? '89:40' : '90:00'} hl={T > 57.0 ? 1 : 0} teams={TEAMS} />
					<ArtemKeeper x={540} y={926} s={0.34} armL={[70, -20]} armR={[70, -20]} look={0.3} />
					{T > 58.2 && <Ball x={560} y={1560} r={34} />}
					{T > 58.2 && <circle cx={560} cy={1604} r={8} fill="#fffaf0" opacity={0.8} />}
				</>
			),
			over: <Flash a={T > 58.28 && T < 58.42 ? 0.4 : 0} />,
		}),
	},
	// 16. father shouts: «Он бьёт вправо! Я его знаю!» (59.2 - 63.04)
	{
		a: 59.2, b: 63.04, c0: [1.3, 540, 1180], c1: [1.55, 540, 1120],
		r: (t, T) => ({
			bg: <Stadium t={T} bench={false} />,
			fg: (
				<>
					<ArtemDad x={540} y={1760 - ek(T, 59.3, 59.8) * 60} s={0.92} face={T > 60.6 ? 'shock' : 'determined'} look={0.2} talk={talk(T, 60.6, 62.9)} armL={[30, -110]} armR={T > 61.2 ? [150, -20] : [96, -6]} headTilt={Math.sin(T * 9) * 3} />
					<rect x={0} y={1500} width={1080} height={30} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
					{[100, 300, 780, 980].map((x) => (
						<rect key={x} x={x - 10} y={1500} width={20} height={420} fill="#3a3f55" stroke={OL} strokeWidth={5} />
					))}
				</>
			),
			over: <Vignette a={0.4} />,
		}),
	},
	// 17. Artem looks at me (63.04 - 64.66)
	{
		a: 63.04, b: 64.66, c0: [3.2, 540, 800], c1: [3.4, 540, 800],
		r: (t, T) => ({
			fg: (
				<>
					<Pitch t={T} score="0 : 1" clock="90:00" hl={1} teams={TEAMS} />
					<ArtemKeeper x={540} y={926} s={0.34} armL={[70, -20]} armR={[70, -20]} look={0} face="calm" />
				</>
			),
			over: <Vignette a={0.6} />,
		}),
	},
	// 18. I look at Artem (64.66 - 66.26)
	{
		a: 64.66, b: 66.26, c0: [1.9, 520, 1200], c1: [2.0, 520, 1190],
		r: (t, T) => ({
			bg: <Pitch t={T} score="0 : 1" clock="90:00" hl={1} teams={TEAMS} />,
			fg: <Kostya x={520} y={1700} s={0.86} {...KOSTYA_TEE} face="calm" look={0} armL={[12, -10]} armR={[12, -10]} />,
			over: <Vignette a={0.6} />,
		}),
	},
	// 19. we both know (66.26 - 69.0)
	{
		a: 66.26, b: 69.0, c0: [1.0, 540, 1100], c1: [1.25, 540, 1150], ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<Pitch t={T} score="0 : 1" clock="90:00" hl={1} teams={TEAMS} />
					<ArtemKeeper x={540} y={926} s={0.34} armL={[70, -20]} armR={[70, -20]} look={0} face="calm" />
					<circle cx={560} cy={1604} r={8} fill="#fffaf0" opacity={0.8} />
					<Ball x={560} y={1560} r={34} />
					<Kostya x={330} y={1700} s={0.86} {...KOSTYA_TEE} face="determined" look={0.7} armL={[16, -10]} armR={[16, -10]} />
				</>
			),
			over: <rect width={1080} height={1920} fill="#05070d" opacity={0.3} />,
		}),
	},
	// 20. run-up... and a shot down the middle (69.0 - 71.8)
	{
		a: 69.0, b: 71.8, c0: [1.25, 540, 1250], c1: [1.05, 540, 1000],
		r: (t, T) => {
			const run = k(T, 69.0, 70.6);
			const w = walk(T, 9);
			const f = easeOut(k(T, 70.64, 71.8));
			const kicked = T > 70.64;
			return {
				fg: (
					<>
						<Pitch t={T} score="0 : 1" clock="90:00" hl={1} teams={TEAMS} />
						<ArtemKeeper x={540} y={926} s={0.34} armL={[70, -20]} armR={[70, -20]} look={0} face="determined" />
						<Ball x={mix(560, 540, f)} y={mix(1560, 840, f) - Math.sin(f * Math.PI) * 60} r={mix(34, 14, f)} spin={T * 400} />
						<Kostya x={mix(330, 470, run)} y={1700 + (kicked ? 0 : w.bob)} s={0.86} {...KOSTYA_TEE} face="determined" look={0.7} legL={kicked ? (T < 70.9 ? -50 : 3) : w.legL} legR={kicked ? 3 : w.legR} armL={kicked ? [60, -10] : w.armL} armR={kicked ? [46, -30] : w.armR} />
					</>
				),
				over: <Vignette a={0.55} />,
			};
		},
	},
	// 21. Artem dives left. Goal. 1:1 (71.8 - 75.02)
	{
		a: 71.8, b: 75.02, c0: [2.2, 540, 860], c1: [1.0, 540, 960],
		r: (t, T) => {
			const d = easeOut(k(T, DIVE_AT, DIVE_AT + 0.5));
			const goal = T > 73.3;
			return {
				fg: (
					<>
						<Pitch t={T} score={T > 74.4 ? '1 : 1' : '0 : 1'} clock="90:00" hl={1} teams={TEAMS} roar={goal ? 1 : 0} />
						<g transform={`translate(${540 - 90 * d} ${926 - 60 - 20 * d}) rotate(${-80 * d})`}>
							<ArtemKeeper x={0} y={60} s={0.34} armL={[150, -10]} armR={[150, -10]} face="determined" />
						</g>
						<Ball x={540} y={mix(840, 860, k(T, 72, 73.3))} r={14} spin={T * 100} />
						{T > 74.44 && <Confetti t={T - 74.44} />}
					</>
				),
				over: <Flash a={T > 74.44 && T < 74.6 ? 0.5 : 0} />,
			};
		},
	},
	// 22. father gets up and leaves (75.02 - 77.42)
	{
		a: 75.02, b: 77.42, c0: [1.3, 540, 1180],
		r: (t, T) => {
			const go = ek(T, 75.9, 77.3);
			const w = walk(t, 6);
			return {
				bg: <Stadium t={T} bench={false} />,
				fg: (
					<>
						<ArtemDad x={mix(540, 1200, go)} y={1700 + (go > 0 ? w.bob : 0)} s={0.92} face="neutral" look={0.9} legL={go > 0 ? w.legL : 3} legR={go > 0 ? w.legR : 3} armL={[12, -10]} armR={[12, -10]} />
						<rect x={0} y={1500} width={1080} height={30} fill="#3a3f55" stroke={OL} strokeWidth={OW} />
						{[100, 300, 780, 980].map((x) => (
							<rect key={x} x={x - 10} y={1500} width={20} height={420} fill="#3a3f55" stroke={OL} strokeWidth={5} />
						))}
					</>
				),
				over: <Vignette a={0.5} />,
			};
		},
	},
	// 23. Artem lies on the grass... and smiles for the first time (77.42 - 81.58)
	{
		a: 77.42, b: 81.58, c0: [1.2, 540, 1200], c1: [1.5, 470, 1180], ease: 'lin',
		r: (t, T) => ({
			fg: (
				<>
					<rect width={1080} height={1920} fill="#5f9e55" />
					{Array.from({length: 10}).map((_, i) => (
						<rect key={i} y={i * 200} width={1080} height={100} fill="#579450" />
					))}
					{Array.from({length: 30}).map((_, i) => {
						const x = hash(i + 7) * 1080;
						const y = hash(i + 9) * 1920;
						return <path key={i} d={`M ${x - 10} ${y} L ${x - 4} ${y - 22} L ${x + 2} ${y} M ${x + 4} ${y} L ${x + 10} ${y - 18} L ${x + 14} ${y}`} fill="#4e8a46" stroke={OL} strokeWidth={3} />;
					})}
					<g transform="rotate(-90 760 1260)">
						<ArtemKeeper x={760} y={1260} s={0.8} face={T > 80.4 ? 'smile' : 'calm'} look={0} armL={[100, -10]} armR={[100, -10]} />
					</g>
					<Ball x={900} y={1480} r={40} />
				</>
			),
			over: <Vignette a={0.35} />,
		}),
	},
	// 24. «В следующем году... я ухожу к вам» (81.58 - 86.62)
	{
		a: 81.58, b: 86.62, c0: [1.05, 540, 1150], c1: [1.3, 560, 1180],
		r: (t, T) => {
			const w = walk(t, 7);
			const come = ek(T, 81.6, 83.0);
			const moving = come > 0 && come < 1;
			return {
				bg: <Stadium t={T} bench={false} />,
				fg: (
					<>
						<rect x={0} y={1180} width={1080} height={740} fill="#5f9e55" opacity={0.6} />
						<Kostya x={320} y={1700} s={0.9} {...KOSTYA_TEE} face={T > 85.2 ? 'smile' : 'calm'} look={0.8} armL={[12, -10]} armR={[12, -10]} />
						<ArtemKeeper x={mix(1200, 720, come)} y={1700 + (moving ? w.bob : 0)} s={0.92} face={T > 84.9 ? 'smile' : 'calm'} look={-0.8} talk={talk(T, 83.8, 86.4)} legL={moving ? w.legL : 3} legR={moving ? w.legR : 3} armL={[12, -10]} armR={T > 85.6 ? [80, -30] : [12, -10]} />
					</>
				),
			};
		},
	},
	// 25. next day: called to the academy... and it wasn't the coach waiting (86.62 - 91.9)
	{
		a: 86.62, b: CTA_AT, c0: [1.0, 540, 960], c1: [1.5, 540, 1000], ease: 'lin',
		r: (t, T) => ({fg: <Office T={T} t={t} />, over: <Vignette a={0.6} />}),
	},
	// 26. CTA: Ares VPN card
	{
		a: CTA_AT, b: 999, c0: [1, 540, 960],
		r: (t, T) => ({fg: <AresCard t={t} T={T - CTA} />, over: <AdLabel />}),
	},
];
function WIDE2(): Cam {
	return [1, 540, 960];
}

const Backpack2: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -46 0 L -50 -96 Q -50 -126 0 -128 Q 50 -126 50 -96 L 46 0 Z" fill={c} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
		<rect x={-32} y={-62} width={64} height={44} rx={10} fill={c} stroke={OL} strokeWidth={5} />
		<line x1={-24} y1={-48} x2={24} y2={-48} stroke={OL} strokeWidth={4} />
		<path d="M -20 -128 Q 0 -150 20 -128" fill="none" stroke={OL} strokeWidth={6} />
	</g>
);

const IMPACTS: [number, number, number][] = [
	[70.64, 12, 0.3],
	[73.34, 18, 0.5],
	[74.44, 24, 0.7],
];
const shakeOf = (T: number): [number, number] => {
	let x = 0;
	let y = 0;
	for (const [at, amp, dur] of IMPACTS) {
		if (T > at && T < at + dur) {
			const f = 1 - (T - at) / dur;
			x += Math.sin(T * 93) * amp * f;
			y += Math.cos(T * 77) * amp * f;
		}
	}
	if (T > 55.5 && T < 70.6) {
		x += Math.sin(T * 1.3) * 3;
		y += Math.cos(T * 1.1) * 3;
	}
	return [x, y];
};

export const Fut2Film: React.FC = () => {
	const frame = useCurrentFrame();
	const T = frame / 30;
	const sh = SHOTS.find((s) => T >= s.a && T < s.b);
	let phrase: Word[] | undefined;
	for (const p of PHRASES) if (T >= p[0].start - 0.25) phrase = p;
	if (phrase && T > phrase[phrase.length - 1].end + 0.35) phrase = undefined;
	return (
		<ShotCtx.Provider value={{t: T, dur: FUT2_SECONDS, scatter: 0}}>
			<AbsoluteFill style={{backgroundColor: '#0c0f1c'}}>
				<Audio src={staticFile('futbol2/soundtrack.wav')} />
				{sh &&
					(() => {
						const lt = T - sh.a;
						const cam = camAt(sh, lt);
						const out = sh.r(lt, T);
						const shake = shakeOf(T);
						return (
							<>
								{out.bg && (
									<Layer cam={cam} blur={sh.blur ?? out.blur ?? 3} shake={shake}>
										{out.bg}
									</Layer>
								)}
								<Layer cam={cam} shake={shake}>
									{out.fg}
								</Layer>
								{out.over && (
									<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
										{out.over}
									</svg>
								)}
							</>
						);
					})()}
				{phrase && <KaraokeLine words={phrase} t={T} />}
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
