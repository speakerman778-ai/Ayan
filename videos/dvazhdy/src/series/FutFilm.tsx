import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {ShotCtx, clamp, easeInOut, easeOut, hash} from '../lib';
import {C, Char, NameTag, OL, OW, Face} from '../cartoon/parts';
import {KaraokeLine, Word} from '../subs/Karaoke';
import {Artem, Ball, DugoutRoof, FCoach, FPAL, Garages, Kostya, Mate, Seated, Stadium, WaterCrate} from './Futbol';
import wordsJson from '../../public/futbol/words.json';
import envJson from '../../public/futbol/env.json';

// «Запасной»: voice 0..85.1 s, then the Ares VPN banner (5.5 s)
export const BANNER_AT = 85.3;
export const FUT_SECONDS = BANNER_AT + 0.7; // banner removed by author request
const PHRASES = (wordsJson as {phrases: Word[][]}).phrases;
const ENV = envJson as number[];

// ================================================================== helpers
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ek = (t: number, a: number, b: number) => easeInOut(k(t, a, b));
type Arm = [number, number];
/** mouth opening from the voice envelope, only inside a quote window */
const talk = (T: number, a: number, b: number) => {
	if (T < a || T > b) return 0;
	const v = ENV[Math.floor(T * 30)] ?? 0;
	return v < 0.12 ? 0 : clamp(v * 1.15);
};
const walk = (t: number, rate = 9) => {
	const w = Math.sin(t * rate);
	return {legL: 3 + w * 8, legR: 3 - w * 8, armL: [12 - w * 12, -12] as Arm, armR: [12 + w * 12, -12] as Arm, bob: -Math.abs(Math.cos(t * rate)) * 10};
};
const OPP = {outfit: 'tee' as const, jacket: '#2f5fa8', shorts: '#fffaf0', socks: '#2f5fa8', shoes: '#2b2b33', trim: '#fffaf0', headS: 0.84, bodyS: 1.1, headDrop: 14, mouthS: 0.65};

// ================================================================== overlays
const Vignette: React.FC<{a?: number}> = ({a = 0.4}) => (
	<>
		<defs>
			<radialGradient id="fvig" cx="50%" cy="45%" r="75%">
				<stop offset="55%" stopColor="#000" stopOpacity={0} />
				<stop offset="100%" stopColor="#000" stopOpacity={a} />
			</radialGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#fvig)" />
	</>
);
const Flash: React.FC<{a: number; color?: string}> = ({a, color = '#fff'}) => (a > 0 ? <rect width={1080} height={1920} fill={color} opacity={a} /> : null);
const Confetti: React.FC<{t: number; n?: number}> = ({t, n = 70}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const x = hash(i) * 1080 + Math.sin(t * 2 + i) * 30;
			const y = ((hash(i + 9) * 1920 + t * (260 + hash(i + 3) * 200)) % 2000) - 60;
			const col = ['#f2c230', C.red, '#fffaf0', '#6f9ad0', '#e8a93a'][i % 5];
			return <rect key={i} x={x} y={y} width={16} height={26} rx={3} fill={col} transform={`rotate(${t * 200 + i * 37} ${x + 8} ${y + 13})`} />;
		})}
	</g>
);
const Speed: React.FC<{t: number; a?: number}> = ({t, a = 0.5}) => (
	<g opacity={a}>
		{Array.from({length: 22}).map((_, i) => {
			const ang = (i / 22) * Math.PI * 2 + hash(i) * 0.2;
			const r0 = 520 + ((t * 900 + hash(i + 5) * 400) % 400);
			return <line key={i} x1={540 + Math.cos(ang) * r0} y1={960 + Math.sin(ang) * r0} x2={540 + Math.cos(ang) * (r0 + 220)} y2={960 + Math.sin(ang) * (r0 + 220)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />;
		})}
	</g>
);

// ================================================================== sets & props
const SCORE: React.FC<{left: string; clock: string; hl?: number}> = ({left, clock, hl = 0}) => (
	<g transform="translate(540 190)">
		<rect x={-290} y={-70} width={580} height={150} rx={18} fill="#1b1f2e" stroke={OL} strokeWidth={OW} />
		<text x={-185} y={26} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#f2c230">НАШИ</text>
		<text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill="#fff">{left}</text>
		<text x={185} y={26} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#6f9ad0">ГОСТИ</text>
		<rect x={-90} y={88} width={180} height={64} rx={12} fill={hl ? C.red : '#1b1f2e'} stroke={OL} strokeWidth={5} />
		<text x={0} y={134} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill="#fff">{clock}</text>
	</g>
);

/** Goal seen from the free-kick spot, standing on the pitch. */
const Goal: React.FC<{x?: number; y?: number; s?: number; net?: number}> = ({x = 540, y = 930, s = 1, net = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -230 0 L -200 -40 L 200 -40 L 230 0" fill="none" stroke="#c9c4bd" strokeWidth={4} />
		{Array.from({length: 15}).map((_, i) => (
			<line key={i} x1={-220 + i * 31} y1={-176} x2={-200 + i * 28.5 + (Math.abs(i - 7) < 2 ? net * 10 : 0)} y2={-40 + (Math.abs(i - 7) < 3 ? net * 14 : 0)} stroke="#e8e4dc" strokeWidth={2.5} />
		))}
		{Array.from({length: 5}).map((_, i) => (
			<line key={i} x1={-222} y1={-150 + i * 26} x2={222} y2={-150 + i * 26 + (i > 2 ? net * 10 : 0)} stroke="#e8e4dc" strokeWidth={2.5} />
		))}
		<rect x={-236} y={-190} width={16} height={190} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		<rect x={220} y={-190} width={16} height={190} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		<rect x={-236} y={-196} width={472} height={16} fill="#fffaf0" stroke={OL} strokeWidth={5} />
	</g>
);

const Pitch: React.FC<{t: number; score?: string; clock?: string; hl?: number; roar?: number}> = ({t, score = '1 : 1', clock = '89:12', hl = 0, roar = 0}) => (
	<g>
		<Stadium t={t * (1 + roar * 2)} bench={false} />
		<SCORE left={score} clock={clock} hl={hl} />
		<rect x={0} y={930} width={1080} height={6} fill="#fffaf0" opacity={0.8} />
		<path d="M 170 930 L 60 1240 L 1020 1240 L 910 930" fill="none" stroke="#fffaf0" strokeWidth={7} opacity={0.8} />
		<Goal />
		{/* tufts so the grass is not flat */}
		{Array.from({length: 16}).map((_, i) => {
			const x = hash(i + 70) * 1080;
			const y = 1300 + hash(i + 80) * 600;
			return <path key={i} d={`M ${x - 10} ${y} L ${x - 4} ${y - 22} L ${x + 2} ${y} M ${x + 4} ${y} L ${x + 10} ${y - 18} L ${x + 14} ${y}`} fill="#4e8a46" stroke={OL} strokeWidth={3} />;
		})}
	</g>
);

const OppWall: React.FC<{t: number; y?: number; s?: number}> = ({t, y = 1170, s = 0.36}) => (
	<g>
		{[0, 1, 2, 3].map((i) => (
			<Char key={i} {...OPP} x={400 + i * 74} y={y + Math.sin(t * 3 + i) * 2} s={s} hair={(['buzz', 'guy', 'neat', 'buzz'] as const)[i]} hairColor={['#2b211d', '#c98c55', '#2b211d', '#6b4a32'][i]} face="determined" armL={[14, -150]} armR={[14, -150]} blinkSeed={i} />
		))}
	</g>
);

const Bedroom: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#2b3557" />
		{/* window with moon and the far stadium glow */}
		<rect x={600} y={260} width={380} height={420} rx={10} fill="#1d2b4f" stroke={OL} strokeWidth={OW} />
		<circle cx={860} cy={360} r={46} fill="#fff1c0" />
		{Array.from({length: 10}).map((_, i) => (
			<circle key={i} cx={630 + hash(i + 40) * 330} cy={300 + hash(i + 41) * 300} r={3} fill="#fff6c8" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
		))}
		<line x1={790} y1={260} x2={790} y2={680} stroke={OL} strokeWidth={OW} />
		<line x1={600} y1={470} x2={980} y2={470} stroke={OL} strokeWidth={OW} />
		{/* curtain */}
		<path d="M 570 240 L 640 240 Q 620 470 650 700 L 570 700 Z" fill="#9c6338" stroke={OL} strokeWidth={OW} />
		{/* poster: a goalkeeper silhouette, no real people */}
		<rect x={110} y={300} width={260} height={340} rx={8} fill="#e8a93a" stroke={OL} strokeWidth={OW} />
		<circle cx={240} cy={420} r={56} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		<path d="M 240 390 L 262 408 L 254 436 L 226 436 L 218 408 Z" fill={OL} />
		<rect x={150} y={520} width={180} height={22} rx={8} fill={C.red} />
		<rect x={170} y={560} width={140} height={14} rx={7} fill="#9c6338" />
		{/* shelf with a cup and a ball */}
		<rect x={90} y={760} width={420} height={24} fill={C.wood} stroke={OL} strokeWidth={5} />
		<path d="M 150 760 L 140 700 L 200 700 L 190 760 Z" fill="#f2c230" stroke={OL} strokeWidth={5} />
		<Ball x={300} y={726} r={32} />
		<rect x={380} y={690} width={36} height={70} fill="#6f9ad0" stroke={OL} strokeWidth={5} />
		<rect x={420} y={704} width={30} height={56} fill={C.red} stroke={OL} strokeWidth={5} />
		{/* bed */}
		<rect x={0} y={1180} width={1080} height={740} fill="#3a3f55" />
		<rect x={-20} y={1120} width={1120} height={240} rx={40} fill="#5b6f8f" stroke={OL} strokeWidth={OW} />
		<rect x={60} y={1060} width={300} height={120} rx={40} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
		{Array.from({length: 6}).map((_, i) => (
			<line key={i} x1={i * 200} y1={1140} x2={i * 200 + 80} y2={1350} stroke="#4a5d7d" strokeWidth={8} />
		))}
		{/* rug */}
		<ellipse cx={540} cy={1720} rx={420} ry={110} fill="#d9483b" stroke={OL} strokeWidth={OW} />
		<ellipse cx={540} cy={1720} rx={300} ry={70} fill="none" stroke="#e8a93a" strokeWidth={10} />
	</g>
);

/** Phone screen content, in a 360×640 box. */
const Screen: React.FC<{t: number; T: number; vpn: number; mode: 'video' | 'chalk' | 'tg' | 'ares'}> = ({t, T, vpn, mode}) => {
	if (mode === 'ares') {
		const on = T > 29.3;
		const glow = on ? 0.5 + 0.2 * Math.sin(t * 6) : 0.12;
		return (
			<g>
				<rect width={360} height={640} fill="#141015" />
				{Array.from({length: 24}).map((_, i) => (
					<circle key={i} cx={hash(i + 3) * 360} cy={hash(i + 8) * 640} r={1.5 + hash(i) * 2} fill={C.red} opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 2 + i))} />
				))}
				<text x={20} y={34} fontFamily="Inter" fontWeight={700} fontSize={16} fill="#fff">23:02</text>
				{on && <rect x={296} y={20} width={44} height={20} rx={6} fill={C.red} />}
				{on && <text x={318} y={35} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={13} fill="#fff">VPN</text>}
				<text x={180} y={110} textAnchor="middle" fontFamily="Inter" fontWeight={300} fontSize={44} letterSpacing={10} fill="#fff">ΛRES</text>
				<text x={180} y={136} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={13} letterSpacing={6} fill="#c9c4bd">VPN</text>
				<circle cx={180} cy={300} r={130} fill={C.red} opacity={glow * 0.5} />
				<circle cx={180} cy={300} r={104} fill="none" stroke={C.red} strokeWidth={on ? 6 : 3} opacity={on ? 1 : 0.5} />
				<image href={staticFile('futbol/helmet.png')} x={84} y={204} width={192} height={192} opacity={on ? 1 : 0.55} />
				<text x={180} y={470} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill="#fff">{on ? 'ПОДКЛЮЧЕНО' : 'НАЖМИ НА ШЛЕМ'}</text>
				<rect x={80} y={494} width={200} height={38} rx={19} fill="none" stroke={on ? C.red : '#555'} strokeWidth={2} />
				<circle cx={102} cy={513} r={6} fill={on ? '#4fd46b' : '#777'} />
				<text x={190} y={519} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={15} fill="#e8e4dc">Защищено · быстро</text>
			</g>
		);
	}
	if (mode === 'tg') {
		const typed = 'Ares VPN бот'.slice(0, Math.floor(clamp((T - 80.3) / 1.2) * 12));
		const found = T > 81.6;
		const pressed = T > 82.7;
		return (
			<g>
				<rect width={360} height={640} fill="#f2f5f9" />
				<rect width={360} height={70} fill="#2f8fd6" />
				<text x={20} y={46} fontFamily="Inter" fontWeight={800} fontSize={24} fill="#fff">Telegram</text>
				<rect x={16} y={88} width={328} height={48} rx={24} fill="#fff" stroke="#c9d3df" strokeWidth={2} />
				<text x={36} y={120} fontFamily="Inter" fontWeight={600} fontSize={22} fill="#24324f">{typed}{Math.floor(t * 3) % 2 && !found ? '|' : ''}</text>
				{found && (
					<g opacity={easeOut(k(T, 81.6, 81.9))}>
						<rect x={10} y={150} width={340} height={90} rx={14} fill={pressed ? '#dbe9f7' : '#fff'} />
						<circle cx={56} cy={195} r={32} fill="#1b1414" stroke={C.red} strokeWidth={4} />
						<path d="M 56 172 C 44 176 40 192 44 210 L 56 218 L 68 210 C 72 192 68 176 56 172 Z" fill="#e8e4dc" stroke={OL} strokeWidth={2} />
						<rect x={54} y={168} width={4} height={50} fill={C.red} />
						<text x={102} y={188} fontFamily="Inter" fontWeight={800} fontSize={22} fill="#24324f">Ares VPN</text>
						<text x={102} y={218} fontFamily="Inter" fontWeight={600} fontSize={18} fill="#2f8fd6">@Aress_vpn_bot</text>
					</g>
				)}
				{pressed && (
					<g opacity={easeOut(k(T, 82.7, 83.0))}>
						<rect x={40} y={540} width={280} height={64} rx={14} fill="#2f8fd6" transform={`translate(180 572) scale(${1 - 0.06 * Math.max(0, Math.sin(clamp((T - 82.7) / 0.3) * Math.PI))}) translate(-180 -572)`} />
						<text x={180} y={582} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill="#fff">ЗАПУСТИТЬ</text>
					</g>
				)}
			</g>
		);
	}
	if (mode === 'chalk') {
		// tactics board: run-up, foot, impact point
		const p1 = easeOut(k(T, 32.1, 33.0));
		const p2 = easeOut(k(T, 33.0, 33.8));
		const p3 = easeOut(k(T, 33.86, 34.6));
		return (
			<g>
				<rect width={360} height={640} fill="#1f3d2b" />
				<path d={`M 60 600 Q 100 ${600 - 260 * p1} ${80 + 60 * p1} ${600 - 300 * p1}`} fill="none" stroke="#fffaf0" strokeWidth={6} strokeDasharray="14 12" />
				{p2 > 0 && (
					<g opacity={p2} transform="translate(150 330)">
						<path d="M -50 -10 Q -10 -40 40 -20 L 60 6 Q 0 20 -50 10 Z" fill={FPAL.kostyaBoots} stroke="#fffaf0" strokeWidth={4} />
						<line x1={-10} y1={-24} x2={30} y2={-12} stroke={FPAL.laces} strokeWidth={5} />
					</g>
				)}
				{p3 > 0 && (
					<g opacity={p3}>
						<Ball x={250} y={230} r={56} />
						<circle cx={232} cy={262} r={14 + 6 * Math.sin(t * 8)} fill={C.red} opacity={0.85} />
						<path d="M 250 160 Q 300 60 220 20" fill="none" stroke="#f2c230" strokeWidth={6} strokeDasharray="12 10" />
					</g>
				)}
			</g>
		);
	}
	// video of a free kick: buffering until VPN is on, then smooth playback
	const play = vpn > 0.5;
	const ph = play ? ((T - 29.5) * 0.7) % 1 : 0.18;
	const bx = mix(90, 250, ph);
	const by = mix(500, 170, ph) - Math.sin(ph * Math.PI) * 90;
	return (
		<g>
			<rect width={360} height={640} fill="#5f9e55" />
			<rect y={0} width={360} height={110} fill="#3a3f55" />
			{Array.from({length: 18}).map((_, i) => (
				<circle key={i} cx={10 + i * 20} cy={30 + (i % 3) * 24} r={8} fill={['#d9483b', '#f2c230', '#fffaf0'][i % 3]} />
			))}
			<rect x={110} y={120} width={150} height={60} fill="none" stroke="#fffaf0" strokeWidth={6} />
			{[0, 1, 2].map((i) => (
				<g key={i}>
					<circle cx={140 + i * 36} cy={300} r={14} fill="#2f5fa8" stroke={OL} strokeWidth={3} />
					<rect x={128 + i * 36} y={312} width={24} height={40} rx={8} fill="#2f5fa8" stroke={OL} strokeWidth={3} />
				</g>
			))}
			<Ball x={bx} y={by} r={14} spin={T * 500} />
			<circle cx={70} cy={540} r={16} fill={FPAL.kostyaHair} stroke={OL} strokeWidth={3} />
			<rect x={56} y={554} width={28} height={50} rx={8} fill="#d9483b" stroke={OL} strokeWidth={3} />
			{!play && (
				<g transform={`translate(180 330) rotate(${t * 360})`}>
					{Array.from({length: 8}).map((_, i) => (
						<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 34} cy={Math.sin((i / 8) * Math.PI * 2) * 34} r={7} fill="#fff" opacity={0.2 + i / 10} />
					))}
				</g>
			)}
			{/* progress bar */}
			<rect x={20} y={612} width={320} height={8} rx={4} fill="#fff" opacity={0.3} />
			<rect x={20} y={612} width={play ? 60 + ph * 260 : 50} height={8} rx={4} fill={C.red} />
			{/* VPN badge */}
			<g opacity={vpn} transform="translate(250 130)">
				<rect x={-10} y={-26} width={110} height={36} rx={18} fill="#1b1414" stroke={C.red} strokeWidth={3} />
				<text x={45} y={-2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={16} fill="#fff">ARES ✓</text>
			</g>
		</g>
	);
};

const Phone: React.FC<{x: number; y: number; s: number; t: number; T: number; vpn?: number; mode: 'video' | 'chalk' | 'tg' | 'ares'; tilt?: number}> = ({x, y, s, t, T, vpn = 0, mode, tilt = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
		<rect x={-200} y={-360} width={400} height={720} rx={48} fill="#1b1f2e" stroke={OL} strokeWidth={OW} />
		<svg x={-180} y={-320} width={360} height={640} viewBox="0 0 360 640">
			<Screen t={t} T={T} vpn={vpn} mode={mode} />
		</svg>
		<rect x={-50} y={-346} width={100} height={14} rx={7} fill="#3a3f55" />
	</g>
);

const Hand: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
	<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
		<path d="M -40 120 L -40 20 Q -40 -10 -10 -10 L 40 -10 Q 60 -10 60 10 L 60 120 Z" fill={C.skin} stroke={OL} strokeWidth={OW} />
		<path d="M 60 10 Q 90 0 90 30 L 70 60" fill={C.skin} stroke={OL} strokeWidth={OW} />
		<rect x={-50} y={110} width={120} height={140} fill="#5b6f8f" stroke={OL} strokeWidth={OW} />
	</g>
);


// ---- Ares VPN ad pieces (layout follows the author's reference)
const AdLabel: React.FC = () => (
	<g>
		<rect x={36} y={36} width={150} height={44} rx={10} fill="#fffaf0" stroke={OL} strokeWidth={4} />
		<text x={111} y={66} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#24324f">Реклама</text>
	</g>
);
const NoSignal: React.FC<{T: number}> = ({T}) => (
	<g transform={`translate(860 1060) scale(${easeOut(k(T, 25.6, 25.9))})`}>
		<circle r={62} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		{[0, 1, 2].map((i) => (
			<rect key={i} x={-34 + i * 22} y={20 - i * 18} width={14} height={14 + i * 18} rx={3} fill="#8a8f99" />
		))}
		<path d="M 14 -38 L 38 -14 M 38 -38 L 14 -14" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
	</g>
);
/** Kostya on his bed at night, phone in hand: watching / stuck on loading / happy. */
const NightKostya: React.FC<{T: number; mode: 'watch' | 'stuck' | 'happy'}> = ({T, mode}) => {
	const happy = mode === 'happy';
	const ph: [number, number] = happy ? [690, 1130] : [628, 1400];
	return (
		<g>
			<Kostya x={480} y={1780} s={0.95} kit={false} face={happy ? 'laugh' : mode === 'stuck' ? 'wince' : 'think'} look={0.6} armL={happy ? [150, -20] : [14, -10]} armR={happy ? [150, -30] : [70, -90]} />
			<g transform={`translate(${ph[0]} ${ph[1]}) rotate(8) scale(0.8)`}>
				<rect x={-62} y={-110} width={124} height={220} rx={20} fill="#1b1f2e" stroke={OL} strokeWidth={5} />
				<rect x={-52} y={-96} width={104} height={190} rx={8} fill={happy ? '#5f9e55' : '#e8ecf2'} />
				{happy ? (
					<Ball x={-10 + ((T * 90) % 60)} y={-20 - Math.abs(Math.sin(T * 5)) * 40} r={12} spin={T * 400} />
				) : (
					<g transform={`rotate(${T * 300})`}>
						{Array.from({length: 8}).map((_, i) => (
							<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 26} cy={Math.sin((i / 8) * Math.PI * 2) * 26} r={5} fill="#2f8fd6" opacity={0.2 + i / 10} />
						))}
					</g>
				)}
				{!happy && <text x={0} y={70} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={15} fill="#5b6f8f">Загрузка…</text>}
			</g>
			<circle cx={ph[0]} cy={ph[1]} r={240} fill="#bfe3ff" opacity={0.07} />
		</g>
	);
};
const Finger: React.FC<{T: number}> = ({T}) => {
	const p = ek(T, 28.6, 29.2) * (1 - ek(T, 29.7, 30.3));
	const y = mix(1900, 1240, p);
	return (
		<g transform={`translate(${mix(700, 600, p)} ${y}) rotate(-24)`}>
			<rect x={-50} y={0} width={100} height={700} rx={40} fill="#5b6f8f" stroke={OL} strokeWidth={OW} />
			<rect x={-26} y={-170} width={52} height={230} rx={26} fill={C.skin} stroke={OL} strokeWidth={OW} />
			<ellipse cx={0} cy={-140} rx={16} ry={22} fill="#f7dcc4" />
			{T > 29.2 && T < 29.7 && <circle cx={0} cy={-185} r={30 + (T - 29.2) * 160} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - (T - 29.2) * 2} />}
		</g>
	);
};
const AresCard: React.FC<{t: number; T: number}> = ({t, T}) => {
	const pop = easeOut(k(t, 0, 0.5));
	const pill = easeOut(k(T, 80.2, 80.6));
	return (
		<g>
			<rect width={1080} height={1920} fill="#141015" />
			{Array.from({length: 40}).map((_, i) => (
				<circle key={i} cx={hash(i + 11) * 1080} cy={(hash(i + 17) * 1920 - t * 40 * (1 + hash(i))) % 1920 + (hash(i + 17) * 1920 - t * 40 < 0 ? 1920 : 0)} r={2 + hash(i) * 4} fill={C.red} opacity={0.25 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />
			))}
			<g transform={`translate(540 640) scale(${0.85 + 0.15 * pop})`} opacity={pop}>
				<circle r={330} fill={C.red} opacity={0.12 + 0.06 * Math.sin(t * 4)} />
				<circle r={262} fill={C.red} opacity={0.18} />
				<circle r={214} fill="none" stroke={C.red} strokeWidth={10} />
				<image href={staticFile('futbol/helmet.png')} x={-200} y={-200} width={400} height={400} />
			</g>
			<text x={540} y={1080} textAnchor="middle" fontFamily="Inter" fontWeight={300} fontSize={120} letterSpacing={30} fill="#fff" opacity={pop}>ΛRES</text>
			<text x={540} y={1140} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={36} letterSpacing={18} fill="#e8e4dc" opacity={pop}>VPN</text>
			<text x={540} y={1200} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} letterSpacing={4} fill="#c9c4bd" opacity={pop}>VPN-СЕРВИС В TELEGRAM</text>
			<g opacity={pill} transform={`translate(540 1290) scale(${0.9 + 0.1 * pill + (T > 82.6 && T < 83.2 ? 0.06 * Math.sin((T - 82.6) * 10) : 0)})`}>
				<rect x={-250} y={-48} width={500} height={96} rx={48} fill="#1b1414" stroke={C.red} strokeWidth={5} />
				<circle cx={-190} cy={0} r={28} fill="#2f8fd6" />
				<path d="M -204 0 L -176 -12 L -184 14 Z" fill="#fff" />
				<text x={30} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={42} fill="#fff">@Aress_vpn_bot</text>
			</g>
		</g>
	);
};

// ================================================================== shot system
type Cam = [number, number, number];
type Out = {bg?: React.ReactNode; fg: React.ReactNode; over?: React.ReactNode; blur?: number};
type Shot = {a: number; b: number; c0: Cam; c1?: Cam; blur?: number; ease?: 'io' | 'out' | 'lin'; r: (t: number, T: number) => Out};
const WIDE: Cam = [1, 540, 960];

const BenchRow: React.FC<{T: number; kFace?: Face; kLook?: number; laugh?: number; slump?: number}> = ({T, kFace = 'sad', kLook = 0.4, laugh = 0, slump = 0}) => (
	<g>
		<Seated hx={180} hy={1150} s={0.72}>
			{(fy) => <Mate i={0} num={4} x={180} y={fy - Math.abs(Math.sin(T * 9)) * 6 * laugh} s={0.72} face={laugh ? 'laugh' : 'neutral'} look={0.6} armL={[20, -30]} armR={laugh ? [30, -100] : [20, -30]} />}
		</Seated>
		<Seated hx={400} hy={1150} s={0.76} shoes={FPAL.kostyaBoots}>
			{(fy) => <Kostya x={400} y={fy + slump * 14} s={0.76} face={kFace} look={kLook} headTilt={-slump * 8} armL={[14, -20]} armR={[14, -20]} />}
		</Seated>
		<Seated hx={640} hy={1150} s={0.72}>
			{(fy) => <Mate i={2} num={11} x={640} y={fy - Math.abs(Math.sin(T * 9 + 1)) * 6 * laugh} s={0.72} face={laugh ? 'laugh' : 'think'} look={-0.5} armL={[20, -30]} armR={[20, -30]} />}
		</Seated>
	</g>
);

const SHOTS: Shot[] = [
	// ---- 1. bench, two years (0 - 2.16)
	{
		a: 0, b: 2.16, c0: [1.05, 540, 960], c1: [1.35, 420, 1000], ease: 'lin',
		r: (t, T) => ({
			bg: <Stadium t={T} />,
			fg: (<><BenchRow T={T} kFace="sad" slump={0.4} /><WaterCrate x={540} y={1330} /><DugoutRoof /></>),
			over: <Vignette a={0.45} />,
		}),
	},
	// ---- 2. coach: «Посиди пока, малой» (2.16 - 6.32)
	{
		a: 2.16, b: 6.32, c0: [1.6, 620, 1000], c1: [1.75, 640, 980],
		r: (t, T) => ({
			bg: <Stadium t={T} />,
			fg: (
				<>
					<BenchRow T={T} kFace={T > 4.6 ? 'sad' : 'neutral'} kLook={0.8} slump={T > 5 ? 1 : 0.3} />
					<FCoach x={860} y={1500} s={0.82} face="neutral" look={-0.8} talk={talk(T, 4.6, 6.3)} armL={[18, -20]} armR={T > 4.6 ? [70, -30] : [24, -110]} />
					<DugoutRoof />
				</>
			),
		}),
	},
	// ---- 3. captain Artem laughing, name tags (6.32 - 11.78)
	{
		a: 6.32, b: 11.78, c0: [1.25, 560, 1080], c1: [1.45, 600, 1040],
		r: (t, T) => {
			const hand = ek(T, 8.6, 9.2);
			return {
				bg: <Stadium t={T} />,
				fg: (
					<>
						<Kostya x={300} y={1640} s={0.86} face={T > 9.5 ? 'sad' : 'neutral'} look={0.8} armL={[30, -80]} armR={[30, -80]} />
						<WaterCrate x={300} y={1420} />
						<Artem x={720} y={1660} s={0.92} face={T < 8.6 ? 'smirk' : 'laugh'} look={-0.8} talk={talk(T, 8.8, 10.8)} armL={[mix(20, 96, hand), mix(-40, -6, hand)]} armR={[20, -40]} />
					</>
				),
				over: (
					<>
						<NameTag name="Артём" role="капитан, №10" from={6.5} to={11.4} x={50} y={140} avatar={<Artem x={0} y={232} s={0.42} />} />
						<NameTag name="Костя" role="№17, запасной" from={7.6} to={11.4} x={50} y={310} avatar={<Kostya x={0} y={232} s={0.42} />} />
					</>
				),
			};
		},
	},
	// ---- 4. whole team laughs (11.78 - 14.1)
	{
		a: 11.78, b: 14.1, c0: [1.0, 540, 980], c1: [1.12, 540, 1000], ease: 'lin',
		r: (t, T) => ({
			bg: <Stadium t={T} />,
			fg: (
				<>
					{[0, 1, 2].map((i) => (
						<Mate key={i} i={i} num={[4, 7, 11][i]} x={[160, 920, 760][i]} y={[1440, 1460, 1380][i] - Math.abs(Math.sin(T * 9 + i)) * 8} s={0.66} face="laugh" look={i === 0 ? 0.6 : -0.6} armL={[16, -30]} armR={[30, -100]} />
					))}
					<Artem x={600} y={1500} s={0.74} face="laugh" look={-0.6} armL={[96, -6]} armR={[20, -40]} />
					<Kostya x={300} y={1700} s={0.9} face="sad" look={0.3} armL={[30, -80]} armR={[30, -80]} />
					<WaterCrate x={300} y={1380} />
				</>
			),
		}),
	},
	// ---- 5. garages: he comes alone (14.1 - 17.88)
	{
		a: 14.1, b: 17.88, c0: [1.0, 540, 960], c1: [1.15, 560, 1040],
		r: (t, T) => {
			const w = walk(t);
			const x = mix(1180, 720, ek(t, 0, 2.6));
			return {
				bg: <Garages t={T} />,
				fg: (
					<>
						<Kostya x={x} y={1640 + (t < 2.6 ? w.bob : 0)} s={0.95} kit={false} face="calm" look={-0.6} legL={t < 2.6 ? w.legL : 3} legR={t < 2.6 ? w.legR : 3} armL={t < 2.6 ? w.armL : [12, -8]} armR={[30, -60]} />
						<Ball x={x + 96} y={1300 + (t < 2.6 ? w.bob : 0)} r={30} />
					</>
				),
				over: <Vignette a={0.35} />,
			};
		},
	},
	// ---- 6a. lamp (17.88 - 20.28)
	{
		a: 17.88, b: 20.28, c0: [2.6, 830, 700], c1: [2.3, 820, 760], ease: 'lin',
		r: (t, T) => ({fg: <Garages t={T} />, over: <Vignette a={0.4} />}),
	},
	// ---- 6b. one ball (20.28 - 20.86)
	{
		a: 20.28, b: 20.86, c0: [2.6, 600, 1460],
		r: (t, T) => ({fg: (<><Garages t={T} /><Ball x={600} y={1460} r={34} spin={t * 30} /></>)}),
	},
	// ---- 6c. crossbar (20.86 - 22.36)
	{
		a: 20.86, b: 22.36, c0: [2.2, 370, 1010], c1: [1.9, 370, 1060], ease: 'lin',
		r: (t, T) => ({fg: <Garages t={T} />, over: <Vignette a={0.45} />}),
	},
	// ---- 7. night: free-kick videos won't load (22.36 - 27.2)
	{
		a: 22.36, b: 27.2, c0: [1.0, 540, 980], c1: [1.3, 540, 1180],
		r: (t, T) => ({
			bg: <Bedroom t={T} />,
			fg: <NightKostya T={T} mode={T > 25.6 ? 'stuck' : 'watch'} />,
			over: (<><Vignette a={0.5} />{T > 25.6 && <NoSignal T={T} />}</>),
		}),
	},
	// ---- 7b. AD: Ares VPN app, tap the helmet (27.2 - 30.9)
	{
		a: 27.2, b: 30.9, c0: [1.0, 540, 960], c1: [1.05, 540, 940],
		r: (t, T) => ({
			fg: (
				<>
					<Bedroom t={T} />
					<rect width={1080} height={1920} fill="#000" opacity={0.35} />
					<Phone x={560} y={860} s={1.55} t={t} T={T} mode="ares" tilt={-4} />
					<Finger T={T} />
				</>
			),
			over: <AdLabel />,
		}),
	},
	// ---- 7c. AD: and everything flies (30.9 - 32.14)
	{
		a: 30.9, b: 32.14, c0: [1.15, 540, 1120],
		r: (t, T) => ({
			bg: <Bedroom t={T} />,
			fg: <NightKostya T={T} mode="happy" />,
			over: <AdLabel />,
		}),
	},
	// ---- 8. run-up, foot, impact point (32.14 - 34.98)
	{
		a: 32.14, b: 34.98, c0: [1.0, 540, 900], c1: [1.18, 540, 880],
		r: (t, T) => ({
			fg: (
				<>
					<rect width={1080} height={1920} fill="#202a47" />
					<Phone x={540} y={900} s={1.5} t={t} T={T} vpn={1} mode="chalk" />
				</>
			),
		}),
	},
	// ---- 9. a hundred kicks, ball touches the bar and drops in (34.98 - 40.36)
	{
		a: 34.98, b: 40.36, c0: [1.0, 540, 1000], c1: [1.25, 470, 1080],
		r: (t, T) => {
			const cyc = T < 38.1 ? ((T - 34.98) % 0.9) / 0.9 : clamp((T - 38.1) / 1.4);
			const fin = T >= 38.1;
			// ball path: from his foot to the bar, then down behind the line
			const hit = fin ? 0.55 : 0.6;
			const bx = cyc < hit ? mix(720, 400, cyc / hit) : mix(400, 380, (cyc - hit) / (1 - hit));
			const by = cyc < hit ? mix(1600, 1000, easeOut(cyc / hit)) : mix(1000, fin ? 1180 : 1300, easeInOut((cyc - hit) / (1 - hit)));
			const kick = cyc < 0.12;
			const count = Math.min(100, Math.floor(k(T, 34.98, 38.1) * 99) + 1);
			return {
				bg: <Garages t={T} />,
				fg: (
					<>
						<Ball x={bx} y={by} r={28} spin={T * 600} />
						<Kostya x={780} y={1660} s={0.92} kit={false} face="determined" look={-0.7} legL={kick ? -48 : 3} legR={3} armL={kick ? [60, -10] : [16, -10]} armR={kick ? [46, -30] : [16, -10]} />
					</>
				),
				over: (
					<>
						<g transform="translate(860 300)">
							<rect x={-120} y={-70} width={240} height={110} rx={20} fill="#1b1f2e" opacity={0.85} stroke={OL} strokeWidth={5} />
							<text x={0} y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={count === 100 ? '#f2c230' : '#fff'}>{count}</text>
						</g>
						<Flash a={fin && Math.abs(T - (38.1 + 0.55 * 1.4)) < 0.08 ? 0.35 : 0} />
					</>
				),
			};
		},
	},
	// ---- 10. the final: score 1:1, clock 90 (40.36 - 44.68)
	{
		a: 40.36, b: 44.68, c0: [1.0, 540, 960], c1: [1.5, 540, 600],
		r: (t, T) => ({
			fg: (
				<>
					<Pitch t={T} clock={T < 43.4 ? '87:40' : '90:00'} hl={T > 43.4 ? 1 : 0} />
					<OppWall t={T} y={1500} s={0.5} />
				</>
			),
			over: <Vignette a={0.35} />,
		}),
	},
	// ---- 11. our striker falls, holding his leg (44.68 - 47.46)
	{
		a: 44.68, b: 47.46, c0: [1.25, 540, 1200],
		r: (t, T) => {
			const fall = ek(T, 44.9, 45.5);
			return {
				bg: <Pitch t={T} clock="90:00" />,
				fg: (
					<g transform={`translate(${260 * fall} ${-60 * fall}) rotate(${-82 * fall} 520 1640)`}>
						<Mate i={1} num={9} x={520} y={1640} s={0.9} face={fall > 0.5 ? 'wince' : 'determined'} look={0} legL={3} legR={fall > 0.5 ? -40 : 3} armL={fall > 0.5 ? [40, -150] : [20, -20]} armR={fall > 0.5 ? [150, -20] : [20, -20]} />
					</g>
				),
				over: <Flash a={T > 45.3 && T < 45.42 ? 0.25 : 0} />,
			};
		},
	},
	// ---- 12. coach scans the bench, looks at me (47.46 - 50.22)
	{
		a: 47.46, b: 50.22, c0: [1.2, 540, 1080], c1: [1.7, 400, 1040],
		r: (t, T) => ({
			bg: <Stadium t={T} />,
			fg: (
				<>
					<BenchRow T={T} kFace={T > 48.8 ? 'shock' : 'neutral'} kLook={0.8} />
					<FCoach x={860} y={1560} s={0.86} face="think" look={mix(0.8, -0.9, ek(T, 47.6, 48.7))} armL={[30, -120]} armR={[30, -120]} />
					<DugoutRoof />
				</>
			),
		}),
	},
	// ---- 13. captain: «Серьёзно? Водоноса?» (50.22 - 53.26)
	{
		a: 50.22, b: 53.26, c0: [1.9, 560, 1180], c1: [2.05, 560, 1160],
		r: (t, T) => ({
			bg: <Pitch t={T} clock="90:00" />,
			fg: <Artem x={560} y={1660} s={0.95} face={T < 51 ? 'smirk' : T < 52.4 ? 'smile' : 'laugh'} look={0.3} talk={talk(T, 51.0, 53.2)} armL={[20, -40]} armR={[70, -140]} />,
		}),
	},
	// ---- 14. last minute, free kick, wall (53.26 - 55.56)
	{
		a: 53.26, b: 55.56, c0: [1.0, 540, 960], c1: [1.2, 540, 1040],
		r: (t, T) => ({
			fg: (
				<>
					<Pitch t={T} clock="90:00" hl={1} />
					<OppWall t={T} />
					<Ball x={560} y={1520} r={34} />
				</>
			),
			over: <Vignette a={0.4} />,
		}),
	},
	// ---- 15. ball on the spot, captain reaches for it (55.56 - 59.08)
	{
		a: 55.56, b: 59.08, c0: [1.4, 560, 1260],
		r: (t, T) => {
			const reach = ek(T, 56.9, 57.8);
			return {
				bg: <Pitch t={T} clock="90:00" hl={1} />,
				fg: (
					<>
						<OppWall t={T} />
						<Ball x={560} y={1560} r={34} />
						<Artem x={mix(760, 700, reach)} y={1640} s={0.82} face="smirk" look={-0.7} armL={[mix(20, 70, reach), mix(-30, 10, reach)]} armR={[20, -30]} lean={-6 * reach} />
						<Kostya x={320} y={1660} s={0.8} face="neutral" look={0.6} />
					</>
				),
			};
		},
	},
	// ---- 16. coach: «Пусть бьёт он» (59.08 - 61.72)
	{
		a: 59.08, b: 61.72, c0: [1.8, 560, 1150],
		r: (t, T) => ({
			bg: <Pitch t={T} clock="90:00" hl={1} />,
			fg: <FCoach x={560} y={1660} s={0.95} face="determined" look={Math.sin(T * 10) * (T < 60.3 ? 0.8 : 0)} talk={talk(T, 60.4, 61.7)} armL={[18, -20]} armR={T > 60.4 ? [96, -6] : [20, -20]} headTilt={T < 60.3 ? Math.sin(T * 10) * 6 : 0} />,
		}),
	},
	// ---- 17. run-up, whisper (61.72 - 62.72)
	{
		a: 61.72, b: 62.72, c0: [1.6, 560, 1300], c1: [1.9, 560, 1300], ease: 'lin',
		r: (t, T) => {
			const w = walk(t, 7);
			return {
				bg: <Pitch t={T} clock="90:00" hl={1} />,
				fg: (
					<>
						<Ball x={560} y={1560} r={34} />
						<Kostya x={mix(380, 470, t)} y={1680 + w.bob} s={0.86} face="determined" look={0.7} legL={w.legL} legR={w.legR} armL={w.armL} armR={w.armR} />
					</>
				),
				over: <rect width={1080} height={1920} fill="#05070d" opacity={0.35} />,
			};
		},
	},
	// ---- 18. slow motion: the bar ... and over the line (62.72 - 66.42)
	{
		a: 62.72, b: 66.42, c0: [1.15, 540, 1200], c1: [1.9, 540, 860], blur: 0,
		r: (t, T) => {
			const f = clamp((T - 62.9) / 1.6);
			const hit = 64.5;
			const bx = T < hit ? mix(560, 540, f) : mix(540, 548, k(T, hit, 66));
			const by = T < hit ? mix(1560, 738, easeOut(f)) - Math.sin(f * Math.PI) * 120 : mix(738, 870, easeInOut(k(T, hit, 65.5)));
			const br = T < hit ? mix(34, 14, f) : 14;
			return {
				fg: (
					<>
						<Pitch t={T} clock="90:00" hl={1} />
						<OppWall t={T} />
						<Ball x={bx} y={by} r={br} spin={T * 260} />
						<Kostya x={470} y={1680} s={0.86} face="determined" look={0.6} legL={T < 62.95 ? -50 : 3} legR={3} armL={[60, -10]} armR={[46, -30]} />
					</>
				),
				over: (
					<>
						<Vignette a={0.55} />
						<Flash a={Math.abs(T - hit) < 0.06 ? 0.4 : 0} />
					</>
				),
			};
		},
	},
	// ---- 19. GOAL (66.42 - 68.76)
	{
		a: 66.42, b: 68.76, c0: [1.0, 540, 960], c1: [1.1, 540, 1000],
		r: (t, T) => ({
			fg: (
				<>
					<Pitch t={T} score="2 : 1" clock="90:00" roar={1} />
					<Kostya x={540} y={1700 - Math.abs(Math.sin(T * 6)) * 30} s={0.9} face="laugh" look={0} armL={[150, -10]} armR={[150, -10]} />
					<Mate i={0} num={4} x={220} y={1660 - Math.abs(Math.sin(T * 7)) * 30} s={0.78} face="laugh" armL={[150, -20]} armR={[150, -20]} />
					<Mate i={2} num={11} x={860} y={1660 - Math.abs(Math.sin(T * 7 + 1)) * 30} s={0.78} face="laugh" armL={[150, -20]} armR={[150, -20]} />
				</>
			),
			over: (
				<>
					<Confetti t={t} />
					<Flash a={1 - k(T, 66.42, 66.7)} />
				</>
			),
		}),
	},
	// ---- 20. captain stands silent (68.76 - 71.3)
	{
		a: 68.76, b: 71.3, c0: [2.0, 560, 1170], c1: [2.25, 560, 1140], ease: 'lin',
		r: (t, T) => ({
			bg: <Pitch t={T} score="2 : 1" clock="90:00" roar={1} />,
			blur: 6,
			fg: <Artem x={560} y={1660} s={0.95} face="sad" look={0} armL={[8, -4]} armR={[8, -4]} />,
			over: <Vignette a={0.5} />,
		}),
	},
	// ---- 21. moral: alone under the lamp again (71.3 - 78.06)
	{
		a: 71.3, b: 78.06, c0: [1.5, 620, 1220], c1: [1.0, 540, 960],
		r: (t, T) => {
			const cyc = ((T - 71.3) % 1.6) / 1.6;
			return {
				bg: <Garages t={T} />,
				fg: (
					<>
						<Ball x={cyc < 0.6 ? mix(700, 400, cyc / 0.6) : 400} y={cyc < 0.6 ? mix(1600, 1000, easeOut(cyc / 0.6)) : mix(1000, 1180, (cyc - 0.6) / 0.4)} r={28} spin={T * 500} />
						<Kostya x={760} y={1660} s={0.92} kit={false} face="determined" look={-0.7} legL={cyc < 0.1 ? -48 : 3} armL={cyc < 0.1 ? [60, -10] : [16, -10]} armR={cyc < 0.1 ? [46, -30] : [16, -10]} />
					</>
				),
				over: <Vignette a={0.45} />,
			};
		},
	},
	// ---- 22. AD end card: Ares VPN bot in Telegram (78.06 - BANNER_AT)
	{
		a: 78.06, b: BANNER_AT, c0: [1.0, 540, 960], c1: [1.05, 540, 940], ease: 'lin',
		r: (t, T) => ({fg: <AresCard t={t} T={T} />, over: <AdLabel />}),
	},
];

const camAt = (sh: Shot, t: number): Cam => {
	const c1 = sh.c1 ?? sh.c0;
	const p0 = t / (sh.b - sh.a);
	const p = sh.ease === 'lin' ? p0 : sh.ease === 'out' ? easeOut(p0) : easeInOut(p0);
	return [mix(sh.c0[0], c1[0], p), mix(sh.c0[1], c1[1], p), mix(sh.c0[2], c1[2], p)];
};
const IMPACTS: [number, number, number][] = [
	[45.3, 10, 0.35],
	[64.5, 18, 0.5],
	[66.42, 24, 0.7],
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
	if (T > 53 && T < 62.7) {
		x += Math.sin(T * 1.3) * 3;
		y += Math.cos(T * 1.1) * 3;
	}
	return [x, y];
};
const Layer: React.FC<{cam: Cam; blur?: number; shake: [number, number]; children: React.ReactNode}> = ({cam, blur = 0, shake, children}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, filter: blur ? `blur(${blur}px)` : undefined}}>
		<g transform={`translate(${540 + shake[0]} ${960 + shake[1]}) scale(${cam[0]}) translate(${-cam[1]} ${-cam[2]})`}>{children}</g>
	</svg>
);

export const FutFilm: React.FC = () => {
	const frame = useCurrentFrame();
	const T = frame / 30;
	const sh = SHOTS.find((s) => T >= s.a && T < s.b);
	let phrase: Word[] | undefined;
	for (const p of PHRASES) if (T >= p[0].start - 0.25) phrase = p;
	if (phrase && T > phrase[phrase.length - 1].end + 0.35) phrase = undefined;
	return (
		<ShotCtx.Provider value={{t: T, dur: FUT_SECONDS, scatter: 0}}>
			<AbsoluteFill style={{backgroundColor: '#0c0f1c'}}>
				<Audio src={staticFile('futbol/soundtrack.wav')} />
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
				{phrase && T < BANNER_AT && <KaraokeLine words={phrase} t={T} />}
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
