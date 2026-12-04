import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {ShotCtx, clamp, easeInOut, easeOut, hash} from '../lib';
import {C, Char, CharProps, NameTag, OL, OW, Face} from '../cartoon/parts';
import {KaraokeLine, Word} from '../subs/Karaoke';
import {Artem, Ball, DugoutRoof, FCoach, FPAL, Garages, Kostya, Mate, Seated, Stadium, WaterCrate} from './Futbol';
import wordsJson from '../../public/futbol/words.json';
import envJson from '../../public/futbol/env.json';

// «Запасной»: voice 0..85.1 s, then the Ares VPN banner (5.5 s)
export const BANNER_AT = 92.78; // end of the CTA voice
export const FUT_SECONDS = BANNER_AT + 0.7; // banner removed by author request
const PHRASES = (wordsJson as {phrases: Word[][]}).phrases;
const ENV = envJson as number[];

// ================================================================== helpers
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ek = (t: number, a: number, b: number) => easeInOut(k(t, a, b));
export type Arm = [number, number];
/** mouth opening from the voice envelope, only inside a quote window */
const talk = (T: number, a: number, b: number) => {
	if (T < a || T > b) return 0;
	const v = ENV[Math.floor(T * 30)] ?? 0;
	return v < 0.12 ? 0 : clamp(v * 1.15);
};
export const walk = (t: number, rate = 9) => {
	const w = Math.sin(t * rate);
	return {legL: 3 + w * 8, legR: 3 - w * 8, armL: [12 - w * 12, -12] as Arm, armR: [12 + w * 12, -12] as Arm, bob: -Math.abs(Math.cos(t * rate)) * 10};
};
export const OPP = {outfit: 'tee' as const, jacket: '#2f5fa8', shorts: '#fffaf0', socks: '#2f5fa8', shoes: '#2b2b33', trim: '#fffaf0', headS: 0.84, bodyS: 1.1, headDrop: 14, mouthS: 0.65};

// ================================================================== overlays
export const Vignette: React.FC<{a?: number}> = ({a = 0.4}) => (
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
export const Flash: React.FC<{a: number; color?: string}> = ({a, color = '#fff'}) => (a > 0 ? <rect width={1080} height={1920} fill={color} opacity={a} /> : null);
export const Confetti: React.FC<{t: number; n?: number}> = ({t, n = 70}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const x = hash(i) * 1080 + Math.sin(t * 2 + i) * 30;
			const y = ((hash(i + 9) * 1920 + t * (260 + hash(i + 3) * 200)) % 2000) - 60;
			const col = ['#f2c230', C.red, '#fffaf0', '#6f9ad0', '#e8a93a'][i % 5];
			return <rect key={i} x={x} y={y} width={16} height={26} rx={3} fill={col} transform={`rotate(${t * 200 + i * 37} ${x + 8} ${y + 13})`} />;
		})}
	</g>
);
export const Speed: React.FC<{t: number; a?: number}> = ({t, a = 0.5}) => (
	<g opacity={a}>
		{Array.from({length: 22}).map((_, i) => {
			const ang = (i / 22) * Math.PI * 2 + hash(i) * 0.2;
			const r0 = 520 + ((t * 900 + hash(i + 5) * 400) % 400);
			return <line key={i} x1={540 + Math.cos(ang) * r0} y1={960 + Math.sin(ang) * r0} x2={540 + Math.cos(ang) * (r0 + 220)} y2={960 + Math.sin(ang) * (r0 + 220)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />;
		})}
	</g>
);

// ================================================================== sets & props
const SCORE: React.FC<{left: string; clock: string; hl?: number; teams?: [string, string]}> = ({left, clock, hl = 0, teams = ['НАШИ', 'ГОСТИ']}) => (
	<g transform="translate(540 190)">
		<rect x={-290} y={-70} width={580} height={150} rx={18} fill="#1b1f2e" stroke={OL} strokeWidth={OW} />
		<text x={teams[0].length > 6 ? -200 : -185} y={26} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={teams[0].length > 6 ? 27 : 44} fill="#f2c230">{teams[0]}</text>
		<text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill="#fff">{left}</text>
		<text x={teams[1].length > 6 ? 200 : 185} y={26} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={teams[1].length > 6 ? 27 : 44} fill="#6f9ad0">{teams[1]}</text>
		<rect x={-90} y={88} width={180} height={64} rx={12} fill={hl ? C.red : '#1b1f2e'} stroke={OL} strokeWidth={5} />
		<text x={0} y={134} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill="#fff">{clock}</text>
	</g>
);

/** Goal seen from the free-kick spot, standing on the pitch. */
export const Goal: React.FC<{x?: number; y?: number; s?: number; net?: number}> = ({x = 540, y = 930, s = 1, net = 0}) => (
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

export const Pitch: React.FC<{t: number; score?: string; clock?: string; hl?: number; roar?: number; teams?: [string, string]}> = ({t, score = '1 : 1', clock = '89:12', hl = 0, roar = 0, teams}) => (
	<g>
		<Stadium t={t * (1 + roar * 2)} bench={false} />
		<SCORE left={score} clock={clock} hl={hl} teams={teams} />
		<rect x={0} y={930} width={1080} height={6} fill="#fffaf0" opacity={0.8} />
		<path d="M 170 930 L 60 1240 L 1020 1240 L 910 930" fill="none" stroke="#fffaf0" strokeWidth={7} opacity={0.8} />
		<Goal />
		{[30, 1050].map((x, i) => (
			<g key={i}>
				<line x1={x} y1={940} x2={x} y2={860} stroke="#fffaf0" strokeWidth={5} />
				<path d={`M ${x} 860 L ${x + (i ? -40 : 40)} ${872 + Math.sin(t * 5 + i) * 5} L ${x} 884 Z`} fill={C.red} stroke={OL} strokeWidth={3} />
			</g>
		))}
		{/* tufts so the grass is not flat */}
		{Array.from({length: 16}).map((_, i) => {
			const x = hash(i + 70) * 1080;
			const y = 1300 + hash(i + 80) * 600;
			return <path key={i} d={`M ${x - 10} ${y} L ${x - 4} ${y - 22} L ${x + 2} ${y} M ${x + 4} ${y} L ${x + 10} ${y - 18} L ${x + 14} ${y}`} fill="#4e8a46" stroke={OL} strokeWidth={3} />;
		})}
	</g>
);

export const OppWall: React.FC<{t: number; y?: number; s?: number}> = ({t, y = 1170, s = 0.36}) => (
	<g>
		{[0, 1, 2, 3].map((i) => (
			<Char key={i} {...OPP} x={400 + i * 74} y={y + Math.sin(t * 3 + i) * 2} s={s} hair={(['buzz', 'guy', 'neat', 'buzz'] as const)[i]} hairColor={['#2b211d', '#c98c55', '#2b211d', '#6b4a32'][i]} face="determined" armL={[14, -150]} armR={[14, -150]} blinkSeed={i} />
		))}
	</g>
);

export const Bedroom: React.FC<{t: number}> = ({t}) => {
	const lamp = 0.9 + 0.1 * Math.sin(t * 11) * Math.sin(t * 3.1);
	return (
		<g>
			{/* wall with soft vertical wallpaper stripes */}
			<rect width={1080} height={1300} fill="#34406a" />
			{Array.from({length: 14}).map((_, i) => (
				<rect key={i} x={i * 80 + 20} y={0} width={34} height={1300} fill="#3a4775" />
			))}
			<rect x={0} y={1180} width={1080} height={26} fill="#2a3355" stroke={OL} strokeWidth={5} />
			{/* window: moon, stars, far houses and the stadium glow */}
			<rect x={640} y={150} width={360} height={430} rx={10} fill="#1d2b4f" stroke={OL} strokeWidth={OW} />
			<circle cx={720} cy={420} r={150} fill="#fff6c8" opacity={0.08} />
			<circle cx={900} cy={240} r={42} fill="#fff1c0" />
			<circle cx={888} cy={230} r={10} fill="#f3d98a" />
			{Array.from({length: 12}).map((_, i) => (
				<circle key={i} cx={660 + hash(i + 40) * 320} cy={170 + hash(i + 41) * 200} r={2.5} fill="#fff6c8" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
			))}
			{[0, 1, 2, 3].map((i) => (
				<g key={i}>
					<rect x={650 + i * 88} y={470 - (i % 2) * 40} width={80} height={110 + (i % 2) * 40} fill="#2a3a63" />
					{[0, 1, 2, 3].map((w) => (
						<rect key={w} x={660 + i * 88 + (w % 2) * 34} y={485 - (i % 2) * 40 + Math.floor(w / 2) * 40} width={20} height={22} fill={hash(i * 7 + w) > 0.45 ? '#ffd36a' : '#3d4f80'} />
					))}
				</g>
			))}
			<line x1={820} y1={150} x2={820} y2={580} stroke={OL} strokeWidth={OW} />
			<line x1={640} y1={365} x2={1000} y2={365} stroke={OL} strokeWidth={OW} />
			<rect x={620} y={575} width={400} height={28} rx={6} fill="#efe0c2" stroke={OL} strokeWidth={5} />
			{/* cactus on the window sill */}
			<rect x={950} y={540} width={44} height={36} rx={6} fill={C.red} stroke={OL} strokeWidth={4} />
			<rect x={960} y={490} width={24} height={56} rx={12} fill="#5f9e55" stroke={OL} strokeWidth={4} />
			{/* curtains both sides with a rod */}
			<rect x={600} y={126} width={440} height={14} rx={7} fill={C.woodDark} stroke={OL} strokeWidth={4} />
			<path d="M 606 140 L 680 140 Q 650 380 690 640 L 606 640 Z" fill="#c9604f" stroke={OL} strokeWidth={OW} />
			<path d="M 1034 140 L 970 140 Q 1000 380 960 640 L 1034 640 Z" fill="#c9604f" stroke={OL} strokeWidth={OW} />
			{/* poster, scarf, pennant, clock */}
			<rect x={80} y={180} width={230} height={300} rx={8} fill="#e8a93a" stroke={OL} strokeWidth={OW} />
			<circle cx={195} cy={290} r={60} fill="#fffaf0" stroke={OL} strokeWidth={5} />
			<path d="M 195 262 L 219 280 L 210 310 L 180 310 L 171 280 Z" fill={OL} />
			<rect x={115} y={390} width={160} height={22} rx={8} fill={C.red} />
			<rect x={135} y={428} width={120} height={14} rx={7} fill="#9c6338" />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<rect key={i} x={340 + i * 40} y={210 + Math.sin(i * 0.8) * 12} width={40} height={46} fill={i % 2 ? '#24324f' : '#f2c230'} stroke={OL} strokeWidth={4} />
			))}
			<path d="M 340 220 L 320 330 M 580 220 L 600 330" stroke="#f2c230" strokeWidth={10} strokeLinecap="round" />
			<path d="M 400 300 L 540 340 L 400 380 Z" fill={C.red} stroke={OL} strokeWidth={5} />
			<text x={440} y={350} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fffaf0">17</text>
			<g transform="translate(480 120)">
				<circle r={46} fill="#fffaf0" stroke={OL} strokeWidth={5} />
				<line x1={0} y1={0} x2={0} y2={-30} stroke={OL} strokeWidth={6} strokeLinecap="round" />
				<line x1={0} y1={0} x2={18} y2={-6} stroke={OL} strokeWidth={5} strokeLinecap="round" />
				<circle r={5} fill={C.red} />
			</g>
			{/* shelf: ball, cup, books, a toy car */}
			<rect x={70} y={600} width={460} height={22} fill={C.wood} stroke={OL} strokeWidth={5} />
			<path d="M 110 600 L 100 540 L 160 540 L 150 600 Z" fill="#f2c230" stroke={OL} strokeWidth={5} />
			<Ball x={230} y={566} r={32} />
			{['#6f9ad0', C.red, '#5f9e55', '#e8a93a'].map((c, i) => (
				<rect key={i} x={300 + i * 30} y={530 + (i % 2) * 10} width={26} height={70 - (i % 2) * 10} fill={c} stroke={OL} strokeWidth={4} />
			))}
			<rect x={430} y={566} width={74} height={30} rx={10} fill={C.red} stroke={OL} strokeWidth={4} />
			<circle cx={448} cy={598} r={9} fill={OL} />
			<circle cx={488} cy={598} r={9} fill={OL} />
			{/* desk with lamp, books, notebook; chair with the №17 shirt */}
			<rect x={20} y={880} width={330} height={24} fill={C.wood} stroke={OL} strokeWidth={5} />
			<rect x={36} y={904} width={20} height={300} fill={C.woodDark} stroke={OL} strokeWidth={4} />
			<rect x={314} y={904} width={20} height={300} fill={C.woodDark} stroke={OL} strokeWidth={4} />
			<rect x={200} y={904} width={130} height={110} fill={C.wood} stroke={OL} strokeWidth={4} />
			<circle cx={265} cy={960} r={7} fill={OL} />
			<path d="M 70 880 L 70 780 L 130 730" fill="none" stroke="#3a3f55" strokeWidth={10} strokeLinecap="round" />
			<path d="M 108 712 L 170 712 L 150 760 L 120 760 Z" fill="#e8a93a" stroke={OL} strokeWidth={5} />
			<path d="M 120 760 L 60 880 L 220 880 L 150 760 Z" fill="#ffe9a8" opacity={0.25 * lamp} />
			<ellipse cx={70} cy={882} rx={36} ry={8} fill="#3a3f55" stroke={OL} strokeWidth={4} />
			{['#5f9e55', '#d9483b', '#6f9ad0'].map((c, i) => (
				<rect key={i} x={190 + i * 4} y={850 - i * 22} width={130} height={22} rx={4} fill={c} stroke={OL} strokeWidth={4} />
			))}
			<rect x={110} y={862} width={70} height={18} rx={3} fill="#fffaf0" stroke={OL} strokeWidth={3} transform="rotate(-6 145 870)" />
			<rect x={60} y={1000} width={150} height={20} rx={6} fill={C.woodDark} stroke={OL} strokeWidth={4} />
			<rect x={70} y={860} width={20} height={140} fill={C.woodDark} stroke={OL} strokeWidth={4} transform="rotate(-6 80 930)" />
			<path d="M 64 880 L 150 880 L 160 990 L 60 990 Z" fill="#f2c230" stroke={OL} strokeWidth={5} />
			<text x={110} y={950} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#24324f">17</text>
			{/* floor boards */}
			<rect x={0} y={1206} width={1080} height={714} fill="#8a5a36" />
			{Array.from({length: 8}).map((_, i) => (
				<line key={i} x1={0} y1={1260 + i * 85} x2={1080} y2={1260 + i * 85} stroke="#6f4528" strokeWidth={5} />
			))}
			{Array.from({length: 18}).map((_, i) => (
				<line key={i} x1={(i * 260 + (Math.floor(i / 4) % 2) * 130) % 1080} y1={1206 + Math.floor(i / 4) * 85 + 54} x2={(i * 260 + (Math.floor(i / 4) % 2) * 130) % 1080} y2={1206 + Math.floor(i / 4) * 85 + 139} stroke="#6f4528" strokeWidth={4} />
			))}
			{/* rug */}
			<ellipse cx={540} cy={1760} rx={430} ry={110} fill="#d9483b" stroke={OL} strokeWidth={OW} />
			<ellipse cx={540} cy={1760} rx={320} ry={74} fill="none" stroke="#e8a93a" strokeWidth={10} />
			{/* nightstand with alarm clock and a glass of water */}
			<rect x={40} y={1150} width={190} height={180} rx={8} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<rect x={58} y={1200} width={154} height={50} rx={6} fill={C.woodDark} stroke={OL} strokeWidth={4} />
			<circle cx={135} cy={1225} r={7} fill="#f2c230" stroke={OL} strokeWidth={3} />
			<rect x={70} y={1100} width={86} height={50} rx={10} fill="#1b1f2e" stroke={OL} strokeWidth={4} />
			<text x={113} y={1136} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={C.red}>23:02</text>
			<rect x={170} y={1090} width={34} height={60} rx={4} fill="#9fd0e8" opacity={0.8} stroke={OL} strokeWidth={4} />
			{/* bed: headboard, legs */}
			<rect x={240} y={1020} width={36} height={420} rx={10} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			<rect x={1040} y={1140} width={36} height={300} rx={10} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			<rect x={260} y={1300} width={800} height={110} fill={C.wood} stroke={OL} strokeWidth={OW} />
			<rect x={270} y={1220} width={790} height={90} rx={20} fill="#fffaf0" stroke={OL} strokeWidth={OW} />
			{/* boots with blue laces, a ball and the school bag on the floor */}
			{[0, 1].map((i) => (
				<g key={i} transform={`translate(${620 + i * 110} ${1520}) rotate(${i ? 8 : -6})`}>
					<path d="M -50 0 Q -50 -40 -10 -44 L 20 -44 Q 30 -20 56 -10 Q 60 10 50 14 L -50 14 Z" fill={FPAL.kostyaBoots} stroke={OL} strokeWidth={5} />
					<path d="M -6 -36 L 14 -20 M 2 -40 L 22 -26" stroke={FPAL.laces} strokeWidth={5} strokeLinecap="round" />
					<rect x={-48} y={12} width={104} height={8} rx={3} fill="#2b2b33" />
				</g>
			))}
			<Ball x={900} y={1560} r={44} />
			<g transform="translate(360 1560)">
				<rect x={-80} y={-90} width={160} height={120} rx={26} fill="#5b6f8f" stroke={OL} strokeWidth={OW} />
				<rect x={-56} y={-40} width={112} height={56} rx={12} fill="#4a5d7d" stroke={OL} strokeWidth={4} />
				<path d="M -50 -90 Q 0 -140 50 -90" fill="none" stroke={OL} strokeWidth={8} />
			</g>
		</g>
	);
};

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

export const Phone: React.FC<{x: number; y: number; s: number; t: number; T: number; vpn?: number; mode: 'video' | 'chalk' | 'tg' | 'ares'; tilt?: number}> = ({x, y, s, t, T, vpn = 0, mode, tilt = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
		<rect x={-200} y={-360} width={400} height={720} rx={48} fill="#1b1f2e" stroke={OL} strokeWidth={OW} />
		<svg x={-180} y={-320} width={360} height={640} viewBox="0 0 360 640">
			<Screen t={t} T={T} vpn={vpn} mode={mode} />
		</svg>
		<rect x={-50} y={-346} width={100} height={14} rx={7} fill="#3a3f55" />
	</g>
);

export const Hand: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
	<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
		<path d="M -40 120 L -40 20 Q -40 -10 -10 -10 L 40 -10 Q 60 -10 60 10 L 60 120 Z" fill={C.skin} stroke={OL} strokeWidth={OW} />
		<path d="M 60 10 Q 90 0 90 30 L 70 60" fill={C.skin} stroke={OL} strokeWidth={OW} />
		<rect x={-50} y={110} width={120} height={140} fill="#5b6f8f" stroke={OL} strokeWidth={OW} />
	</g>
);



/** Отец Артёма: высокий, седой кок как у сына, тёмное пальто, красный шарф. */
export const ArtemDad: React.FC<Partial<CharProps> & {x: number; y: number; s?: number}> = (p) => (
	<Char headS={0.86} bodyS={1.16} headDrop={16} shoulderW={100} hair="quiff" hairColor="#8a8f99" mustache outfit="jacket" jacket="#2b2b33" pants="#2b2b33" shoes="#1b1b20" trim={C.red} blinkSeed={4.2} {...p} />
);

// ---- Ares VPN ad pieces (layout follows the author's reference)
export const AdLabel: React.FC = () => (
	<g>
		<rect x={36} y={36} width={150} height={44} rx={10} fill="#fffaf0" stroke={OL} strokeWidth={4} />
		<text x={111} y={66} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#24324f">Реклама</text>
	</g>
);
export const NoSignal: React.FC<{T: number}> = ({T}) => (
	<g transform={`translate(720 900) scale(${easeOut(k(T, 25.6, 25.9))})`}>
		<circle r={62} fill="#fffaf0" stroke={OL} strokeWidth={5} />
		{[0, 1, 2].map((i) => (
			<rect key={i} x={-34 + i * 22} y={20 - i * 18} width={14} height={14 + i * 18} rx={3} fill="#8a8f99" />
		))}
		<path d="M 14 -38 L 38 -14 M 38 -38 L 14 -14" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
	</g>
);
/** Kostya lying in bed at night, head on the pillow, phone above his face: watching / stuck / happy. */
export const NightKostya: React.FC<{T: number; mode: 'watch' | 'stuck' | 'happy'}> = ({T, mode}) => {
	const happy = mode === 'happy';
	const face: Face = happy ? 'laugh' : mode === 'stuck' ? 'wince' : 'think';
	const ph: [number, number] = happy ? [520, 1000 - Math.abs(Math.sin(T * 6)) * 14] : [500, 1040];
	return (
		<g>
			{/* pillow */}
			<path d="M 280 1130 Q 270 1080 330 1074 L 470 1074 Q 520 1080 510 1130 Q 520 1200 470 1206 L 330 1206 Q 272 1200 280 1130 Z" fill="#fffaf0" stroke={OL} strokeWidth={OW} />
			{/* Kostya lying: rotated so the head rests on the pillow */}
			<g transform="rotate(-90 860 1190)">
				<Kostya x={860} y={1190} s={0.78} kit={false} face={face} look={0.9} headTilt={14} armL={[10, -6]} armR={[10, -6]} />
			</g>
			{/* blanket over the body */}
			<path d="M 470 1150 Q 500 1100 560 1096 L 1050 1096 Q 1070 1180 1060 1320 L 470 1320 Q 450 1240 470 1150 Z" fill="#6f9ad0" stroke={OL} strokeWidth={OW} />
			{Array.from({length: 6}).map((_, i) => (
				<line key={i} x1={560 + i * 90} y1={1100} x2={540 + i * 90} y2={1318} stroke="#5b85c0" strokeWidth={14} />
			))}
			{Array.from({length: 2}).map((_, i) => (
				<line key={i} x1={480} y1={1160 + i * 90} x2={1058} y2={1160 + i * 90} stroke="#5b85c0" strokeWidth={14} />
			))}
			<path d="M 520 1110 Q 560 1150 520 1200" fill="none" stroke={OL} strokeWidth={4} opacity={0.4} />
			{/* arm out of the blanket holding the phone above the face */}
			<path d={`M 560 1150 Q ${(560 + ph[0]) / 2 + 40} ${(1150 + ph[1]) / 2} ${ph[0] + 20} ${ph[1] + 60}`} fill="none" stroke={OL} strokeWidth={50} strokeLinecap="round" />
			<path d={`M 560 1150 Q ${(560 + ph[0]) / 2 + 40} ${(1150 + ph[1]) / 2} ${ph[0] + 20} ${ph[1] + 60}`} fill="none" stroke="#5b6f8f" strokeWidth={36} strokeLinecap="round" />
			<g transform={`translate(${ph[0]} ${ph[1]}) rotate(-12) scale(0.55)`}>
				<rect x={-62} y={-110} width={124} height={220} rx={20} fill="#1b1f2e" stroke={OL} strokeWidth={8} />
				<rect x={-52} y={-96} width={104} height={190} rx={8} fill={happy ? '#5f9e55' : '#e8ecf2'} />
				{happy ? (
					<Ball x={-10 + ((T * 90) % 60)} y={-20 - Math.abs(Math.sin(T * 5)) * 40} r={14} spin={T * 400} />
				) : (
					<g transform={`rotate(${T * 300})`}>
						{Array.from({length: 8}).map((_, i) => (
							<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 26} cy={Math.sin((i / 8) * Math.PI * 2) * 26} r={6} fill="#2f8fd6" opacity={0.2 + i / 10} />
						))}
					</g>
				)}
			</g>
			<circle cx={ph[0] + 20} cy={ph[1] + 60} r={18} fill={C.skin} stroke={OL} strokeWidth={5} />
			{/* phone light on the face */}
			<ellipse cx={400} cy={1110} rx={170} ry={120} fill="#cfe9ff" opacity={0.1 + 0.03 * Math.sin(T * 7)} />
		</g>
	);
};
export const Finger: React.FC<{T: number}> = ({T}) => {
	const p = ek(T, 28.6, 29.2) * (1 - ek(T, 29.7, 30.3));
	const y = mix(1900, 969, p);
	return (
		<g transform={`translate(${mix(760, 635, p)} ${y}) rotate(-24)`}>
			<rect x={-50} y={0} width={100} height={700} rx={40} fill="#5b6f8f" stroke={OL} strokeWidth={OW} />
			<rect x={-26} y={-170} width={52} height={230} rx={26} fill={C.skin} stroke={OL} strokeWidth={OW} />
			<ellipse cx={0} cy={-140} rx={16} ry={22} fill="#f7dcc4" />
			{T > 29.2 && T < 29.7 && <circle cx={0} cy={-185} r={30 + (T - 29.2) * 160} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - (T - 29.2) * 2} />}
		</g>
	);
};
export const AresCard: React.FC<{t: number; T: number}> = ({t, T}) => {
	const pop = easeOut(k(t, 0, 0.5));
	const pill = easeOut(k(T, 87.68, 88.08));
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
			<g opacity={pill} transform={`translate(540 1290) scale(${0.9 + 0.1 * pill + (T > 90.1 && T < 90.7 ? 0.06 * Math.sin((T - 90.1) * 10) : 0)})`}>
				<rect x={-250} y={-48} width={500} height={96} rx={48} fill="#1b1414" stroke={C.red} strokeWidth={5} />
				<circle cx={-190} cy={0} r={28} fill="#2f8fd6" />
				<path d="M -204 0 L -176 -12 L -184 14 Z" fill="#fff" />
				<text x={30} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={42} fill="#fff">@Aress_vpn_bot</text>
			</g>
		</g>
	);
};

// ================================================================== shot system
export type Cam = [number, number, number];
export type Out = {bg?: React.ReactNode; fg: React.ReactNode; over?: React.ReactNode; blur?: number};
export type Shot = {a: number; b: number; c0: Cam; c1?: Cam; blur?: number; ease?: 'io' | 'out' | 'lin'; r: (t: number, T: number) => Out};
export const WIDE: Cam = [1, 540, 960];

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
		a: 22.36, b: 27.2, c0: [1.0, 540, 960], c1: [1.35, 560, 1120],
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
					<Phone x={560} y={820} s={1.05} t={t} T={T} mode="ares" tilt={-4} />
					<Finger T={T} />
				</>
			),
			over: <AdLabel />,
		}),
	},
	// ---- 7c. AD: and everything flies (30.9 - 32.14)
	{
		a: 30.9, b: 32.14, c0: [1.3, 560, 1100], c1: [1.4, 540, 1080],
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
					<Bedroom t={T} />
					<rect width={1080} height={1920} fill="#000" opacity={0.45} />
					<Phone x={540} y={860} s={1.05} t={t} T={T} vpn={1} mode="chalk" />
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
					<g transform={`translate(${300 * fall} ${-300 * fall}) rotate(${-86 * fall} 520 1640)`}>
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
	// ---- 21. after the match: a man from the stands walks up (71.3 - 74.85)
	{
		a: 71.3, b: 74.85, c0: [1.0, 540, 1000], c1: [1.2, 600, 1120],
		r: (t, T) => {
			const w = walk(t, 7);
			const fx = mix(1250, 760, ek(t, 0.4, 3.0));
			const walking = t > 0.4 && t < 3.0;
			return {
				bg: <Pitch t={T} score="2 : 1" clock="90:00" />,
				fg: (
					<>
						<Kostya x={380} y={1660} s={0.86} face={t > 2.4 ? 'neutral' : 'smile'} look={t > 1.6 ? 0.8 : 0} armL={[16, -10]} armR={[30, -60]} />
						<ArtemDad x={fx} y={1700 + (walking ? w.bob : 0)} s={0.95} face="neutral" look={-0.8} legL={walking ? w.legL : 3} legR={walking ? w.legR : 3} armL={walking ? w.armL : [12, -8]} armR={[10, -6]} />
					</>
				),
				over: <rect width={1080} height={1920} fill="#05070d" opacity={0.25} />,
			};
		},
	},
	// ---- 21b. it was the captain's father (74.85 - 77.55)
	{
		a: 74.85, b: 77.55, c0: [1.5, 700, 1150], c1: [1.7, 720, 1120],
		r: (t, T) => ({
			bg: <Pitch t={T} score="2 : 1" clock="90:00" />,
			fg: (
				<>
					<Artem x={1000} y={1560} s={0.66} face="smirk" look={-0.6} armL={[8, -4]} armR={[8, -4]} />
					<ArtemDad x={720} y={1700} s={0.95} face="neutral" look={-0.6} armL={[12, -8]} armR={[10, -6]} />
				</>
			),
			over: (
				<>
					<Vignette a={0.5} />
					<NameTag name="Отец Артёма" role="с трибуны" from={75.0} to={77.3} x={50} y={140} avatar={<ArtemDad x={0} y={240} s={0.4} />} />
				</>
			),
		}),
	},
	// ---- 21c. «Ты унизил моего сына…» (77.55 - 82.4)
	{
		a: 77.55, b: 82.4, c0: [2.0, 560, 1180], c1: [2.3, 560, 1160], ease: 'lin',
		r: (t, T) => ({
			bg: <Pitch t={T} score="2 : 1" clock="90:00" />,
			fg: <ArtemDad x={560} y={1700} s={0.95} face={T > 79.4 ? 'determined' : 'smirk'} look={0} talk={talk(T, 77.6, 81.8)} armL={[12, -8]} armR={T > 79.4 ? [96, -10] : [10, -6]} />,
			over: <Vignette a={0.6} />,
		}),
	},
	// ---- 21d. «…это только начало» — floodlights go out (82.4 - 85.5)
	{
		a: 82.4, b: 85.5, c0: [1.9, 380, 1170], c1: [2.2, 380, 1150], ease: 'lin',
		r: (t, T) => ({
			bg: <Pitch t={T} score="2 : 1" clock="90:00" />,
			fg: <Kostya x={380} y={1660} s={0.86} face="sad" look={0.3} armL={[10, -6]} armR={[10, -6]} />,
			over: (
				<>
					<rect width={1080} height={1920} fill="#05070d" opacity={T < 83.85 ? 0.3 : T < 84.6 ? 0.55 : 0.8} />
					<Vignette a={0.7} />
				</>
			),
		}),
	},
	// ---- 22. AD end card: Ares VPN bot in Telegram (78.06 - BANNER_AT)
	{
		a: 85.5, b: 999, c0: [1.0, 540, 960], c1: [1.05, 540, 940], ease: 'lin',
		r: (t, T) => ({fg: <AresCard t={t} T={T} />, over: <AdLabel />}),
	},
];

export const camAt = (sh: Shot, t: number): Cam => {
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
export const Layer: React.FC<{cam: Cam; blur?: number; shake: [number, number]; children: React.ReactNode}> = ({cam, blur = 0, shake, children}) => (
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
