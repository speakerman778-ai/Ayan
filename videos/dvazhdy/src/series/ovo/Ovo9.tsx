import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ShotCtx, clamp, easeInOut, easeOut, hash} from '../../lib';
import {C, Char, CharProps, OL} from '../../cartoon/parts';
import {KaraokeLine, Word} from '../../subs/Karaoke';
import {AdLabel, Finger, Phone} from '../FutFilm';
import {CamSpec, LockerSet, Scene3D, StadiumSet} from './Sets3D';
import wordsJson from '../../../public/ovo9/words.json';
import envJson from '../../../public/ovo9/env.json';

// «Овощ · 9 · Расплата» — Вселенная Шнурка. 3D sets, 2D characters. Voice 0..94 s.
export const OVO9_SECONDS = 95.0;
const PHRASES = (wordsJson as {phrases: Word[][]}).phrases;
const ENV = envJson as number[];
const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ek = (t: number, a: number, b: number) => easeInOut(k(t, a, b));
const pop = (t: number, a: number, d = 0.3) => easeOut(k(t, a, a + d));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const mixV = (a: number[], b: number[], p: number) => a.map((v, i) => mix(v, b[i], p)) as [number, number, number];
const talk = (T: number, a: number, b: number) => {
	if (T < a || T > b) return 0;
	const v = ENV[Math.floor(T * 30)] ?? 0;
	return v < 0.12 ? 0 : clamp(v * 1.15);
};
const walk = (t: number, rate = 9) => {
	const w = Math.sin(t * rate);
	return {legL: 3 + w * 10, legR: 3 - w * 10, armL: [12 - w * 14, -12] as [number, number], armR: [12 + w * 14, -12] as [number, number], bob: -Math.abs(Math.cos(t * rate)) * 10};
};
const AD = 18.4; // Ares phone from «Запасной»: its tap (29.2) lands on «кнопка» (47.6)

// ================================================================== cast (2D)
type Pose = Partial<CharProps> & {x: number; y: number; s?: number};
const TEEN = {headS: 0.9, bodyS: 1.1, headDrop: 12, mouthS: 0.7} as const;
const BARCA = {outfit: 'tee' as const, jacket: '#1f3a8a', trim: '#7b1e3a', shorts: '#7b1e3a', socks: '#1f3a8a', shoes: '#2b2b33'};
const MAD = {outfit: 'tee' as const, jacket: '#f4f4f0', trim: '#e8a93a', shorts: '#f4f4f0', socks: '#f4f4f0', shoes: '#2b2b33'};
const Shnurok: React.FC<Pose> = (p) => <Char {...TEEN} {...BARCA} shoulderW={86} hair="boy" hairColor="#8a5530" eyeColor="#4a3426" blinkSeed={1.1} {...p} />;
const Danya: React.FC<Pose> = (p) => <Char {...TEEN} {...BARCA} shoulderW={84} hair="buzz" hairColor="#e8c38a" blinkSeed={2.1} {...p} />;
const Captain: React.FC<Pose> = (p) => <Char {...TEEN} {...MAD} shoulderW={92} hair="quiff" hairColor="#1b1b20" blinkSeed={3.1} {...p} />;
const Coach: React.FC<Pose> = (p) => <Char headS={0.88} bodyS={1.12} headDrop={14} shoulderW={96} hair="boss" hairColor="#3d3d3d" outfit="jacket" jacket="#24324f" trim="#fffaf0" pants="#24324f" shoes="#1b1b20" mouthS={0.7} blinkSeed={0.6} {...p} />;
const Palych: React.FC<Pose> = (p) => <Char headS={0.9} bodyS={1.0} headDrop={16} shoulderW={96} hair="bald" hairColor="#b0b0b0" mustache outfit="jacket" jacket="#2e4a8a" trim="#fffaf0" pants="#2e4a8a" shoes="#1b1b20" mouthS={0.7} blinkSeed={1.9} {...p} />;
const Kiryukha: React.FC<Pose & {scarf?: number}> = ({scarf = 0, ...p}) => {
	const s = p.s ?? 1;
	const lift = 470 * s + scarf * 160 * s;
	return (
		<g>
			<Char {...TEEN} shoulderW={84} hair="guy" hairColor="#e67e22" outfit="jacket" jacket="#c0392b" trim="#f1c40f" pants="#3d4a66" shoes="#2b2b33" blinkSeed={0.4} {...p} />
			{scarf > 0 && (
				<g transform={`translate(${p.x} ${p.y - lift}) rotate(${Math.sin((p.y + p.x) * 0.01) * 3})`}>
					{Array.from({length: 8}).map((_, i) => (
						<rect key={i} x={-200 * s + i * 50 * s} y={-24 * s} width={50 * s} height={48 * s} fill={i % 2 ? '#f1c40f' : '#c0392b'} stroke={OL} strokeWidth={5} />
					))}
				</g>
			)}
		</g>
	);
};
const Doctor: React.FC<Pose> = (p) => <Char headS={0.88} bodyS={1.1} headDrop={14} shoulderW={88} hair="neat" hairColor="#1b1b20" glasses outfit="jacket" jacket="#f4f4f0" trim="#6f9ad0" pants="#3d4a66" shoes="#1b1b20" mouthS={0.7} blinkSeed={2.9} {...p} />;
const Referee: React.FC<Pose> = (p) => <Char {...TEEN} outfit="tee" jacket="#1b1b20" trim="#f1c40f" shorts="#1b1b20" socks="#1b1b20" shoes="#1b1b20" shoulderW={88} hair="buzz" hairColor="#3d3d3d" blinkSeed={0.8} {...p} />;
const Rookie: React.FC<Pose> = (p) => <Char {...TEEN} {...BARCA} shoulderW={82} hair="neat" hairColor="#f1c40f" blinkSeed={3.7} {...p} />;

// ================================================================== 2D UI pieces
const Pill: React.FC<{x: number; y: number; text: string; p: number; bg?: string; fg?: string; fs?: number}> = ({x, y, text, p, bg = '#f1c40f', fg = '#1b1b20', fs = 40}) => {
	if (p <= 0) return null;
	const w = text.length * fs * 0.58 + 64;
	return (
		<g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * p})`} opacity={p}>
			<rect x={-w / 2} y={-fs * 0.85} width={w} height={fs * 1.7} rx={fs * 0.85} fill={bg} stroke={OL} strokeWidth={5} />
			<text x={0} y={fs * 0.35} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={fs} fill={fg}>{text}</text>
		</g>
	);
};
const Bubble: React.FC<{x: number; y: number; text: string; p: number; fs?: number; tail?: number}> = ({x, y, text, p, fs = 44, tail = 0}) => {
	if (p <= 0) return null;
	const w = text.length * fs * 0.6 + 70;
	return (
		<g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`} opacity={p}>
			<rect x={-w / 2} y={-fs * 0.95} width={w} height={fs * 1.9} rx={fs * 0.6} fill="#fffaf0" stroke={OL} strokeWidth={6} />
			{tail !== 0 && <path d={`M ${tail * 20} ${fs * 0.9} L ${tail * 50} ${fs * 1.9} L ${tail * 60} ${fs * 0.9}`} fill="#fffaf0" stroke={OL} strokeWidth={6} strokeLinejoin="round" />}
			{tail !== 0 && <rect x={tail * 18 - 2} y={fs * 0.75} width={46} height={16} fill="#fffaf0" />}
			<text x={0} y={fs * 0.36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={fs} fill="#1b1b20">{text}</text>
		</g>
	);
};
const TopBar: React.FC = () => (
	<g>
		<rect width={1080} height={86} fill="#0b0d12" />
		<text x={36} y={56} fontFamily="Inter" fontWeight={800} fontSize={30} fill="#fff">Вселенная Шнурка</text>
		<text x={1044} y={56} textAnchor="end" fontFamily="Inter" fontWeight={700} fontSize={28} fill="#f1c40f">Овощ · 9 · Расплата</text>
	</g>
);
const Score: React.FC<{min: string; red?: boolean; score?: string}> = ({min, score = '1:1'}) => (
	<g transform="translate(40 120)">
		<rect width={250} height={64} rx={14} fill="#0b0d12" stroke="#fff" strokeWidth={3} />
		<rect x={10} y={12} width={62} height={40} rx={8} fill="#1f3a8a" />
		<text x={41} y={41} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#fff">БАР</text>
		<text x={125} y={44} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">{score}</text>
		<rect x={178} y={12} width={62} height={40} rx={8} fill="#f4f4f0" />
		<text x={209} y={41} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#1b1b20">МАД</text>
		<rect x={850} y={0} width={150} height={64} rx={14} fill="#0b0d12" stroke="#fff" strokeWidth={3} />
		<text x={925} y={45} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#f1c40f">{min}</text>
	</g>
);
/** Chat on a phone, drawn flat (series look). */
const ChatPhone: React.FC<{x: number; y: number; s: number; title: string; msgs: {text: string; me?: boolean; at: number}[]; T: number; status?: 'clock' | 'none' | 'ok'; nosignal?: boolean}> = ({x, y, s, title, msgs, T, status = 'none', nosignal}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-230} y={-420} width={460} height={840} rx={56} fill="#1b1f2e" stroke={OL} strokeWidth={8} />
		<rect x={-206} y={-390} width={412} height={780} rx={36} fill="#10131c" />
		<text x={0} y={-320} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#fff">{title}</text>
		<text x={0} y={-286} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={20} fill="#8a8f99">{nosignal ? 'нет сети…' : 'в сети'}</text>
		{nosignal && (
			<g transform="translate(150 -350)">
				{[0, 1, 2, 3].map((i) => (
					<rect key={i} x={i * 10} y={12 - i * 6} width={7} height={8 + i * 6} fill="#555" />
				))}
				<path d="M -4 -6 L 40 24 M 40 -6 L -4 24" stroke={C.red} strokeWidth={5} />
			</g>
		)}
		{msgs.map((m, i) => {
			const p = pop(T, m.at, 0.25);
			if (p <= 0) return null;
			const w = Math.min(330, m.text.length * 15 + 40);
			const bx = m.me ? 190 - w : -190;
			return (
				<g key={i} opacity={p} transform={`translate(0 ${-200 + i * 110 + (1 - p) * 20})`}>
					<rect x={bx} y={-40} width={w} height={80} rx={20} fill={m.me ? '#2e86de' : '#2a3044'} />
					<text x={bx + 20} y={8} fontFamily="Inter" fontWeight={700} fontSize={24} fill="#fff">{m.text}</text>
					{m.me && i === msgs.length - 1 && status !== 'none' && (
						<text x={bx + w - 14} y={34} textAnchor="end" fontFamily="Inter" fontWeight={900} fontSize={22} fill={status === 'ok' ? '#7ee08a' : '#c9c4bd'}>
							{status === 'ok' ? '✓✓' : '◷'}
						</text>
					)}
				</g>
			);
		})}
	</g>
);

const Choice: React.FC<{T: number; t: number}> = ({T, t}) => {
	const c1 = pop(T, 85.1, 0.35);
	const c2 = pop(T, 88.5, 0.35);
	return (
		<g>
			<rect width={1080} height={1920} fill="#05070d" opacity={0.55} />
			<Pill x={540} y={300} text="Что бы сделал ты?" p={pop(T, 83.0)} bg="#fffaf0" fs={46} />
			<g transform={`translate(${290} ${780}) scale(${0.8 + 0.2 * c1})`} opacity={c1}>
				<rect x={-230} y={-380} width={460} height={760} rx={30} fill="#1f3a8a" stroke={OL} strokeWidth={7} />
				<circle cx={0} cy={-290} r={52} fill="#f1c40f" stroke={OL} strokeWidth={6} />
				<text x={0} y={-270} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={60} fill="#1b1b20">1</text>
				<text x={0} y={-180} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#fff">бить самому</text>
				<Shnurok x={0} y={340} s={0.62} face="determined" look={0} armL={[12, -10]} armR={[12, -10]} />
				<circle cx={-28} cy={250} r={26 + 6 * Math.sin(t * 8)} fill="none" stroke={C.red} strokeWidth={6} />
			</g>
			<g transform={`translate(${790} ${780}) scale(${0.8 + 0.2 * c2})`} opacity={c2}>
				<rect x={-230} y={-380} width={460} height={760} rx={30} fill="#c0392b" stroke={OL} strokeWidth={7} />
				<circle cx={0} cy={-290} r={52} fill="#f1c40f" stroke={OL} strokeWidth={6} />
				<text x={0} y={-270} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={60} fill="#1b1b20">2</text>
				<text x={0} y={-180} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">отдать новичку</text>
				<Rookie x={0} y={340} s={0.62} face="shock" look={0} armL={[12, -10]} armR={[12, -10]} />
			</g>
		</g>
	);
};

// ================================================================== shots
type Out = {bg?: React.ReactNode; fg?: React.ReactNode};
type Shot = {a: number; b: number; cam?: (t: number, T: number) => CamSpec; set?: (T: number) => React.ReactNode; r: (t: number, T: number) => React.ReactNode};
const LOCK_CAM: CamSpec = {pos: [0, 2.6, 9], look: [0, 2.2, -2], fov: 50};
const lock = (dim = 0, door = 0) => (T: number) => <LockerSet t={T} dim={dim} door={door} />;
const stad = (o: {roar?: number; var?: boolean; score?: string} = {}) => (T: number) => <StadiumSet t={T} {...o} />;
const STAND_CAM = (t: number): CamSpec => ({pos: [-22 + t * 0.2, 4, 4], look: [-50, 9, 2], fov: 40});

const SHOTS: Shot[] = [
	// 1. «Вы выбрали сдать Даню» — I hand the phone to the coach (0 - 5.06)
	{
		a: 0, b: 5.06, cam: (t) => ({...LOCK_CAM, pos: [0.4 - t * 0.08, 2.6, 9.4 - t * 0.2]}), set: lock(),
		r: (t, T) => {
			const give = ek(T, 2.1, 3.6);
			return (
				<>
					<Danya x={140} y={1760} s={0.86} face="shock" look={0.8} armL={[12, -10]} armR={[12, -10]} />
					<Shnurok x={460} y={1780} s={0.92} face="determined" look={0.9} armL={[12, -10]} armR={[mix(12, 80, give), -10]} />
					<Coach x={860} y={1790} s={0.96} face="neutral" look={-0.8} armL={[mix(12, 70, give), -10]} armR={[12, -10]} />
					<g transform={`translate(${mix(560, 650, give)} ${mix(1420, 1300, give)}) rotate(-10)`}>
						<rect x={-34} y={-60} width={68} height={120} rx={12} fill="#1b1f2e" stroke={OL} strokeWidth={5} />
						<rect x={-26} y={-50} width={52} height={96} rx={6} fill="#2a3044" />
					</g>
					<Pill x={540} y={240} text="вы выбрали: сдать Даню" p={pop(T, 0.1) * (1 - k(T, 4.6, 5.0))} />
				</>
			);
		},
	},
	// 2. the coach reads; then looks at Danya (5.06 - 10.34)
	{
		a: 5.06, b: 10.34, cam: (t) => ({pos: [1.2, 2.8, 7 - t * 0.25], look: [1.2, 2.6, -2], fov: 46}), set: lock(),
		r: (t, T) => {
			const look = T > 7.96;
			return (
				<>
					<Coach x={600} y={1880} s={1.25} face={look ? 'determined' : 'think'} look={look ? -0.9 : 0.2} headTilt={look ? 0 : 6} armL={[60, -80]} armR={[12, -10]} />
					{!look && (
						<g transform="translate(440 1180) rotate(-8)">
							<rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1b1f2e" stroke={OL} strokeWidth={6} />
							<rect x={-48} y={-96} width={96} height={190} rx={8} fill="#2a3044" />
							{[0, 1].map((i) => (
								<rect key={i} x={-40} y={-70 + i * 50} width={70} height={30} rx={8} fill="#2e86de" />
							))}
						</g>
					)}
				</>
			);
		},
	},
	// 3. «Форму на стол. Ты больше не в академии» (10.34 - 13.44)
	{
		a: 10.34, b: 13.44, cam: () => ({pos: [-1.8, 2.5, 7.4], look: [-1.8, 2.3, -2], fov: 44}), set: lock(),
		r: (t, T) => (
			<>
				<Danya x={330} y={1840} s={1.1} face={T > 11.6 ? 'sad' : 'shock'} look={0.8} armL={[12, -10]} armR={[12, -10]} />
				<Coach x={900} y={1900} s={1.2} face="determined" look={-0.9} talk={talk(T, 10.3, 13.4)} armL={[12, -10]} armR={T > 10.9 ? [96, -6] : [12, -10]} />
			</>
		),
	},
	// 4. Danya leaves; the door slams; «нас десять» (13.44 - 18.7)
	{
		a: 13.44, b: 18.7, cam: (t) => ({pos: [1, 2.6, 9.6], look: [1.4, 2.2, -2], fov: 50}),
		set: (T) => <LockerSet t={T} door={T < 15.9 ? ek(T, 14.2, 14.8) : 1 - ek(T, 15.9, 16.1)} dim={k(T, 16.2, 17.2) * 0.3} />,
		r: (t, T) => {
			const go = ek(T, 13.6, 15.9);
			const w = walk(t, 7);
			return (
				<>
					<Shnurok x={240} y={1790} s={0.9} face="sad" look={0.7} armL={[12, -10]} armR={[12, -10]} />
					{T < 15.9 && <Danya x={mix(520, 940, go)} y={1700 + w.bob} s={0.82 - go * 0.12} face="sad" look={0.9} legL={w.legL} legR={w.legR} armL={w.armL} armR={w.armR} />}
					<Pill x={540} y={240} text="10 игроков" p={pop(T, 17.18)} bg="#c0392b" fg="#fff" fs={46} />
				</>
			);
		},
	},
	// 5. second half: Madrid presses (18.7 - 22.28)
	{
		a: 18.7, b: 22.28, cam: (t) => ({pos: [6 - t * 0.8, 3.2, 14 - t * 1.4], look: [0, 1.6, -8], fov: 52}), set: stad(),
		r: (t, T) => {
			const w = walk(t, 10);
			return (
				<>
					<Score min="46'" />
					{[0, 1, 2].map((i) => (
						<Captain key={i} x={180 + i * 330 + Math.sin(t * 2 + i) * 30} y={1500 + i * 60 + w.bob} s={0.56 + i * 0.05} face="determined" look={0.2} legL={w.legL} legR={w.legR} armL={w.armL} armR={w.armR} hair={(['buzz', 'neat', 'guy'] as const)[i]} />
					))}
					<Shnurok x={560} y={1860} s={1.0} face="wince" look={0} armL={[30, -20]} armR={[30, -20]} />
				</>
			);
		},
	},
	// 6. the captain whispers (22.28 - 26.88)
	{
		a: 22.28, b: 26.88, cam: (t) => ({pos: [2, 2.2, 10], look: [0, 1.8, 0], fov: 40}), set: stad(),
		r: (t, T) => {
			const come = ek(T, 22.3, 23.9);
			return (
				<>
					<Score min="52'" />
					<Shnurok x={330} y={1880} s={1.15} face={T > 25 ? 'wince' : 'neutral'} look={0.6} armL={[12, -10]} armR={[12, -10]} />
					<Captain x={mix(1200, 760, come)} y={1880} s={1.2} face="smirk" look={-0.9} talk={talk(T, 24.7, 26.8)} armL={[12, -10]} armR={[12, -10]} headTilt={-6 * come} />
					<Bubble x={640} y={520} text="колено ещё целое, овощ?" p={pop(T, 24.76)} fs={38} tail={1} />
				</>
			);
		},
	},
	// 7. Kiryukha and Palych in the stand (26.88 - 31.98)
	{
		a: 26.88, b: 31.98, cam: STAND_CAM, set: stad(),
		r: (t, T) => {
			const shout = T > 28.4;
			return (
				<>
					<Pill x={540} y={240} text="Кирюха и Палыч на трибуне" p={pop(T, 26.9) * (1 - k(T, 28.2, 28.5))} />
					<Palych x={760} y={1800} s={0.95} face={shout ? 'wince' : 'neutral'} look={-0.7} armL={[12, -10]} armR={shout ? [150, -150] : [12, -10]} />
					<Kiryukha x={330} y={1780 - (shout ? Math.abs(Math.sin(T * 9)) * 30 : 0)} s={0.95} scarf={shout ? 1 : 0.3} face={shout ? 'shock' : 'determined'} look={0.4} talk={talk(T, 28.4, 31.9)} armL={[170, -10]} armR={[170, -10]} />
					{shout && <Bubble x={560} y={640} text="КУКУРУЗНЫЙ ТРАКТОР!" p={pop(T, 29.4, 0.2)} fs={46} tail={-1} />}
				</>
			);
		},
	},
	// 8. Palych remembers: the screenshot (31.98 - 38.36)
	{
		a: 31.98, b: 38.36, cam: STAND_CAM, set: stad(),
		r: (t, T) => (
			<>
				<rect width={1080} height={1920} fill="#05070d" opacity={0.45} />
				<Palych x={820} y={1900} s={1.1} face={T > 34.4 ? 'shock' : 'think'} look={-0.5} armL={[12, -10]} armR={[60, -100]} />
				<g transform={`translate(0 ${(1 - pop(T, 34.4, 0.4)) * 900})`}>
					<ChatPhone x={420} y={980} s={1.0} T={T} title="Капитан «Мадрида»" msgs={[{text: 'У Шнурка больное', at: 35.0}, {text: 'колено.', at: 35.5}, {text: 'Бейте туда.', at: 37.18}]} />
				</g>
				<Pill x={540} y={240} text="СКРИН" p={pop(T, 34.48)} bg={C.red} fg="#fff" />
			</>
		),
	},
	// 9. sending to the match delegate — no signal (38.36 - 45.1)
	{
		a: 38.36, b: 45.1, cam: (t) => ({pos: [-20, 4, 4], look: [-50, 9, 2], fov: 40}), set: stad({roar: 0.3}),
		r: (t, T) => (
			<>
				<rect width={1080} height={1920} fill="#05070d" opacity={0.45} />
				<ChatPhone x={540} y={960} s={1.15} T={T} title="Делегат матча" nosignal={T > 41.5} status={T > 40.8 ? 'clock' : 'none'} msgs={[{text: '📎 скрин.jpg', me: true, at: 39.3}, {text: 'Посмотрите это!', me: true, at: 39.9}]} />
				<Pill x={540} y={240} text="90 000 человек · сеть забита" p={pop(T, 42.5)} bg="#fffaf0" fs={36} />
			</>
		),
	},
	// 10. AD: Ares VPN, one button (45.1 - 49.4)
	{
		a: 45.1, b: 49.4, cam: () => ({pos: [-20, 4, 4], look: [-50, 9, 2], fov: 40}), set: stad({roar: 0.3}),
		r: (t, T) => (
			<>
				<rect width={1080} height={1920} fill="#05070d" opacity={0.7} />
				<Phone x={540} y={960} s={1.35} t={t} T={T - AD} mode="ares" />
				<Finger T={T - AD} />
			</>
		),
	},
	// 11. AD: two ticks; ARES VPN, bot in Telegram (49.4 - 52.9)
	{
		a: 49.4, b: 52.9, cam: () => ({pos: [-20, 4, 4], look: [-50, 9, 2], fov: 40}), set: stad({roar: 0.3}),
		r: (t, T) => (
			<>
				<rect width={1080} height={1920} fill="#05070d" opacity={0.45} />
				<ChatPhone x={540} y={900} s={1.05} T={T + 20} title="Делегат матча" status="ok" msgs={[{text: '📎 скрин.jpg', me: true, at: 0}, {text: 'Посмотрите это!', me: true, at: 0}]} />
				<g transform={`translate(540 1300) scale(${0.8 + 0.2 * pop(T, 50.36)})`} opacity={pop(T, 50.36)}>
					<rect x={-300} y={-60} width={600} height={120} rx={60} fill="#1b1414" stroke={C.red} strokeWidth={6} />
					<text x={0} y={-6} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff">ARES VPN</text>
					<text x={0} y={36} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={28} fill="#c9c4bd">@Aress_vpn_bot</text>
				</g>
			</>
		),
	},
	// 12. 60': the referee runs to the screen (52.9 - 56.82)
	{
		a: 52.9, b: 56.82, cam: (t) => ({pos: [-24, 3, 10 - t * 0.6], look: [-36, 2.4, 0], fov: 46}), set: stad({var: true}),
		r: (t, T) => {
			const run = ek(T, 54.2, 56.4);
			const w = walk(t, 11);
			return (
				<>
					<Score min="60'" />
					<Referee x={mix(980, 380, run)} y={1760 + (run > 0 && run < 1 ? w.bob : 0)} s={0.9} face="determined" look={-0.8} legL={run < 1 ? w.legL : 3} legR={run < 1 ? w.legR : 3} armL={w.armL} armR={T > 56.4 ? [150, -60] : w.armR} />
					<Pill x={540} y={240} text="VAR" p={pop(T, 54.66)} bg="#2e86de" fg="#fff" fs={46} />
				</>
			);
		},
	},
	// 13. red card for the Madrid captain (56.82 - 60.42)
	{
		a: 56.82, b: 60.42, cam: (t) => ({pos: [1, 2.2, 9 - t * 0.3], look: [0, 1.8, 0], fov: 42}), set: stad({roar: 0.6}),
		r: (t, T) => {
			const card = pop(T, 56.9, 0.25);
			return (
				<>
					<Score min="60'" />
					<Referee x={330} y={1880} s={1.1} face="determined" look={0.8} armL={[12, -10]} armR={[170 * card, -5]} />
					<g transform={`translate(${330 + 105 * 1.1} ${1880 - 1050 * card}) rotate(${8})`} opacity={card}>
						<rect x={-44} y={-64} width={88} height={128} rx={10} fill={C.red} stroke={OL} strokeWidth={6} />
					</g>
					<Captain x={800} y={1880} s={1.15} face={T > 58.7 ? 'shock' : 'wince'} look={-0.8} armL={[40, -60]} armR={[40, -60]} />
					<rect width={1080} height={1920} fill={C.red} opacity={T > 56.9 && T < 57.15 ? 0.35 : 0} />
				</>
			);
		},
	},
	// 14. Kiryukha: «Якорный бабай!» (60.42 - 64.56)
	{
		a: 60.42, b: 64.56, cam: STAND_CAM, set: stad({roar: 1}),
		r: (t, T) => (
			<>
				<Palych x={770} y={1800 - Math.abs(Math.sin(T * 7 + 1)) * 20} s={0.95} face="smile" look={-0.6} armL={[150, -20]} armR={[150, -20]} />
				<Kiryukha x={330} y={1760 - Math.abs(Math.sin(T * 9)) * 40} s={0.95} scarf={1} face="laugh" look={0.4} talk={talk(T, 61.5, 64.4)} armL={[170, -10]} armR={[170, -10]} />
				<Bubble x={560} y={640} text="ЯКОРНЫЙ БАБАЙ!" p={pop(T, 61.56, 0.2)} fs={50} tail={-1} />
			</>
		),
	},
	// 15. 10 vs 10 (64.56 - 66.1)
	{
		a: 64.56, b: 66.1, cam: (t) => ({pos: [0, 26 - t * 2, 34], look: [0, 0, -12], fov: 55}), set: stad({roar: 0.4}),
		r: (t, T) => (
			<>
				<Score min="61'" />
				<Pill x={540} y={760} text="10 на 10" p={pop(T, 64.6)} bg="#fffaf0" fs={70} />
			</>
		),
	},
	// 16. 89': into the box, foul (66.1 - 70.36)
	{
		a: 66.1, b: 70.36, cam: (t) => ({pos: [3, 2.4, -32 - t * 1.6], look: [0, 1.6, -51], fov: 50}), set: stad({roar: 0.5}),
		r: (t, T) => {
			const fall = ek(T, 69.16, 69.7);
			const w = walk(t, 12);
			return (
				<>
					<Score min="89'" />
					<g transform={`rotate(${-80 * fall} 560 1800) translate(${fall * 80} 0)`}>
						<Shnurok x={560} y={1800 + (fall ? 0 : w.bob)} s={1.0} face={fall > 0 ? 'wince' : 'determined'} look={0} legL={fall > 0 ? 20 : w.legL} legR={fall > 0 ? -10 : w.legR} armL={fall > 0 ? [120, -10] : w.armL} armR={fall > 0 ? [120, -10] : w.armR} />
					</g>
					{T > 68.8 && <Captain x={mix(1200, 820, ek(T, 68.8, 69.2))} y={1820} s={1.0} hair="buzz" face="determined" look={-0.9} legL={-50} armL={[30, -20]} armR={[30, -20]} />}
				</>
			);
		},
	},
	// 17. «Пенальти» (70.36 - 71.26)
	{
		a: 70.36, b: 71.26, cam: () => ({pos: [0, 2.4, -36], look: [0, 1.4, -51], fov: 50}), set: stad({roar: 0.8}),
		r: (t, T) => (
			<>
				<Score min="89'" />
				<Referee x={540} y={1860} s={1.05} face="determined" look={0} armL={[12, -10]} armR={[100, 0]} />
				<Pill x={540} y={420} text="ПЕНАЛЬТИ" p={pop(T, 70.36, 0.15)} bg={C.red} fg="#fff" fs={72} />
			</>
		),
	},
	// 18. I stand up... the knee crunches (71.26 - 75.46)
	{
		a: 71.26, b: 75.46, cam: (t) => ({pos: [1.5, 1.4, -40], look: [0, 1.2, -51], fov: 44}), set: stad(),
		r: (t, T) => {
			const crack = T > 74.08;
			return (
				<>
					<g transform={`translate(-260 -500) scale(1.6)`}>
						<Shnurok x={500} y={1500 + (1 - ek(T, 71.3, 72.4)) * 200} s={0.95} face={crack ? 'wince' : 'neutral'} look={0} armL={[12, -10]} armR={[12, -10]} />
					</g>
					<g transform="translate(470 1720)">
						<circle r={60 + Math.sin(T * 10) * 10} fill={C.red} opacity={T > 72.8 ? 0.35 : 0} />
						{crack && <path d="M -40 -30 L -10 -5 L -30 10 L 10 30 M 30 -36 L 10 -10 L 36 4" fill="none" stroke="#fffaf0" strokeWidth={8} strokeLinecap="round" />}
					</g>
					<rect width={1080} height={1920} fill={C.red} opacity={crack && T < 74.3 ? 0.25 : 0} />
				</>
			);
		},
	},
	// 19. the doctor shouts from the touchline (75.46 - 79.34)
	{
		a: 75.46, b: 79.34, cam: () => ({pos: [-30, 2.2, -30], look: [-40, 2, -36], fov: 44}), set: stad(),
		r: (t, T) => (
			<>
				<Doctor x={560} y={1880} s={1.15} face="shock" look={0.2} talk={talk(T, 76.9, 79.3)} armL={[12, -10]} armR={[150, -80]} />
				<Bubble x={540} y={560} text="МОЖЕТ ПОРВАТЬСЯ!" p={pop(T, 77.98, 0.2)} fs={48} tail={0} />
			</>
		),
	},
	// 20. the whole stadium watches; ball in my hands (79.34 - 83.02)
	{
		a: 79.34, b: 83.02, cam: (t) => ({pos: [0, 2.0 + t * 0.2, -34 + t * 1.2], look: [0, 1.6, -51], fov: 50 - t * 2}), set: stad({roar: 0.2}),
		r: (t, T) => (
			<>
				<Score min="89'" />
				<Shnurok x={540} y={1900} s={1.2} face="determined" look={0} armL={[60, -110]} armR={[60, -110]} />
				<g transform="translate(540 1330)">
					<circle r={64} fill="#fffaf0" stroke={OL} strokeWidth={6} />
					<path d="M 0 -20 L 20 -6 L 12 18 L -12 18 L -20 -6 Z" fill="#1b1b20" />
				</g>
			</>
		),
	},
	// 21. choice (83.02 - end)
	{
		a: 83.02, b: 999, cam: (t) => ({pos: [0, 2.6, -34], look: [0, 1.6, -51], fov: 50}), set: stad({roar: 0.1}),
		r: (t, T) => <Choice T={T} t={t} />,
	},
];

export const Ovo9Film: React.FC = () => {
	const frame = useCurrentFrame();
	const T = frame / 30;
	const sh = SHOTS.find((s) => T >= s.a && T < s.b) ?? SHOTS[SHOTS.length - 1];
	const t = T - sh.a;
	let phrase: Word[] | undefined;
	for (const p of PHRASES) if (T >= p[0].start - 0.25) phrase = p;
	if (phrase && T > phrase[phrase.length - 1].end + 0.35) phrase = undefined;
	const shake = T > 15.94 && T < 16.3 ? Math.sin(T * 90) * 10 : T > 69.16 && T < 69.6 ? Math.sin(T * 90) * 14 : 0;
	return (
		<ShotCtx.Provider value={{t: T, dur: OVO9_SECONDS, scatter: 0}}>
			<AbsoluteFill style={{backgroundColor: '#0b0d12'}}>
				<Audio src={staticFile('ovo9/soundtrack.wav')} />
				<div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
					{sh.set && sh.cam && <Scene3D cam={sh.cam(t, T)}>{sh.set(T)}</Scene3D>}
					<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
						{sh.r(t, T)}
					</svg>
				</div>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
					<TopBar />
					{T > 45.1 && T < 52.9 && (
						<g transform="translate(0 60)">
							<AdLabel />
						</g>
					)}
				</svg>
				{phrase && <KaraokeLine words={phrase} t={T} />}
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
void hash;
void mixV;
