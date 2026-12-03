import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ShotCtx, hash} from '../lib';
import {C, Char, OL, OW, Face} from '../cartoon/parts';
import {KaraokeLine, timeWords} from '../subs/Karaoke';

// «Что если Луна исчезнет?» — обычный парень Тёма во дворе своего дома ночью.
const HOODIE = '#3f8f8a';
const JEANS = '#3d5a8a';
const d2r = Math.PI / 180;

/** Тёма: тёмные волосы, круглые очки, бирюзовое худи с капюшоном и шнурками, джинсы. */
const Guy: React.FC<{x: number; y: number; s?: number; face?: Face; armR?: [number, number]; armL?: [number, number]; look?: number; phone?: boolean; t: number}> = ({
	x,
	y,
	s = 1,
	face = 'smile',
	armR = [12, -8],
	armL = [12, -8],
	look = 0,
	phone = false,
	t,
}) => {
	// geometry mirrors Char (bodyS = 1, adult)
	const shY = -420;
	const sx = 76;
	const sy = shY + 26;
	const jx = sx + Math.sin(armR[0] * d2r) * 110;
	const jy = sy + Math.cos(armR[0] * d2r) * 110;
	const hx = jx + Math.sin((armR[0] + armR[1]) * d2r) * 100;
	const hy = jy + Math.cos((armR[0] + armR[1]) * d2r) * 100;
	return (
		<g>
			{/* hood behind the shoulders */}
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<path d={`M -92 ${shY + 30} Q -100 ${shY - 40} 0 ${shY - 46} Q 100 ${shY - 40} 92 ${shY + 30} Z`} fill={HOODIE} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			</g>
			<Char x={x} y={y} s={s} hair="guy" glasses jacket={HOODIE} pants={JEANS} face={face} armR={armR} armL={armL} look={look} blinkSeed={2} />
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				{/* hoodie strings + front pocket */}
				<path d={`M -18 ${shY + 40} q -4 40 -10 70 M 18 ${shY + 40} q 4 40 10 70`} stroke={C.white} strokeWidth={6} fill="none" strokeLinecap="round" />
				<circle cx={-28} cy={shY + 112} r={6} fill={C.white} stroke={OL} strokeWidth={3} />
				<circle cx={28} cy={shY + 112} r={6} fill={C.white} stroke={OL} strokeWidth={3} />
				{phone && (
					<g transform={`translate(${hx} ${hy}) rotate(-6)`}>
						<path d={`M -10 -40 L -320 -900 L 320 -900 L 10 -40 Z`} fill="#fff6c8" opacity={0.16 + 0.03 * Math.sin(t * 20)} />
						<rect x={-24} y={-52} width={48} height={84} rx={10} fill="#2a2e3d" stroke={OL} strokeWidth={6} />
						<circle cx={0} cy={-38} r={7} fill="#fffbe6" />
					</g>
				)}
			</g>
		</g>
	);
};

const Stars: React.FC<{t: number; dim?: number}> = ({t, dim = 1}) => (
	<>
		{Array.from({length: 46}).map((_, i) => (
			<circle key={i} cx={hash(i) * 1080} cy={hash(i + 7) * 760 + 40} r={2.5 + hash(i + 3) * 3.5} fill="#fff6c8" opacity={dim * (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i)))} />
		))}
	</>
);

const Moon: React.FC<{gone: number}> = ({gone}) =>
	gone < 1 ? (
		<g opacity={1 - gone}>
			<circle cx={800} cy={330} r={250} fill="#fff1c0" opacity={0.12} />
			<circle cx={800} cy={330} r={170} fill="#fff1c0" stroke={OL} strokeWidth={OW} />
			<circle cx={750} cy={290} r={34} fill="#f3d98a" />
			<circle cx={860} cy={380} r={22} fill="#f3d98a" />
			<circle cx={830} cy={250} r={14} fill="#f3d98a" />
		</g>
	) : (
		// пустое место, где была Луна
		<circle cx={800} cy={330} r={170} fill="none" stroke="#3a4a72" strokeWidth={6} strokeDasharray="22 20" />
	);

/** Distant hill with a little town; windows glow. */
const Town: React.FC<{t: number; night: string}> = ({t, night}) => {
	const homes = [
		[90, 905, 110, 90, C.red],
		[230, 890, 90, 110, C.ochre],
		[560, 880, 100, 100, '#5b8f6a'],
		[690, 900, 120, 80, C.red],
		[860, 885, 90, 105, C.ochre],
		[970, 905, 100, 80, '#5b8f6a'],
	] as const;
	return (
		<g>
			<path d="M -20 960 Q 200 820 480 900 Q 760 830 1100 920 L 1100 1100 L -20 1100 Z" fill="#2f4a3e" stroke={OL} strokeWidth={OW} />
			{homes.map(([x, y, w, h, roof], i) => (
				<g key={i}>
					<rect x={x - w / 2} y={y - h} width={w} height={h} fill={night} stroke={OL} strokeWidth={5} />
					<path d={`M ${x - w / 2 - 12} ${y - h} L ${x} ${y - h - 50} L ${x + w / 2 + 12} ${y - h} Z`} fill={roof} stroke={OL} strokeWidth={5} strokeLinejoin="round" opacity={0.8} />
					<rect x={x - 14} y={y - h + 26} width={28} height={28} rx={4} fill="#ffd36a" opacity={0.7 + 0.3 * Math.sin(t * 2 + i * 1.7)} stroke={OL} strokeWidth={4} />
				</g>
			))}
		</g>
	);
};

const House: React.FC<{t: number}> = ({t}) => {
	const smoke = [0, 1, 2];
	return (
		<g>
			{/* chimney smoke */}
			{smoke.map((i) => {
				const p = (t * 0.35 + i / 3) % 1;
				return <circle key={i} cx={300 + Math.sin(p * 6) * 14 + p * 40} cy={470 - p * 220} r={22 + p * 26} fill="#c8cbd8" opacity={0.5 * (1 - p)} />;
			})}
			<rect x={270} y={470} width={60} height={120} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			{/* body */}
			<rect x={-20} y={700} width={420} height={560} fill="#efe0c2" stroke={OL} strokeWidth={OW} />
			{Array.from({length: 7}).map((_, r) => (
				<line key={r} x1={-20} y1={760 + r * 70} x2={400} y2={760 + r * 70} stroke="#dcc8a4" strokeWidth={5} />
			))}
			<path d="M -60 720 L 190 520 L 440 720 Z" fill={C.red} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M ${40 + i * 40} ${680 - i * 30} L ${340 - i * 40} ${680 - i * 30}`} stroke="#b83a30" strokeWidth={5} />
			))}
			{/* round attic window */}
			<circle cx={190} cy={640} r={36} fill="#ffd36a" stroke={OL} strokeWidth={6} />
			<path d="M 154 640 L 226 640 M 190 604 L 190 676" stroke={OL} strokeWidth={5} />
			{/* window with curtains + flower box */}
			<rect x={40} y={800} width={170} height={170} rx={10} fill="#ffd36a" stroke={OL} strokeWidth={OW} />
			<path d="M 40 800 Q 80 880 60 970 L 40 970 Z M 210 800 Q 170 880 190 970 L 210 970 Z" fill={C.red} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d="M 125 800 L 125 970" stroke={OL} strokeWidth={5} />
			<rect x={26} y={970} width={198} height={40} rx={6} fill={C.wood} stroke={OL} strokeWidth={OW} />
			{[50, 90, 130, 170, 205].map((fx, i) => (
				<g key={i} transform={`translate(${fx} 962)`}>
					{[0, 1, 2, 3, 4].map((k) => (
						<circle key={k} cx={Math.cos((k / 5) * Math.PI * 2) * 9} cy={Math.sin((k / 5) * Math.PI * 2) * 9} r={8} fill={i % 2 ? '#fff6e0' : C.red} stroke={OL} strokeWidth={3} />
					))}
					<circle r={5} fill={C.ochre} />
				</g>
			))}
			{/* door + porch lamp */}
			<rect x={260} y={980} width={110} height={280} rx={10} fill={C.woodDark} stroke={OL} strokeWidth={OW} />
			<circle cx={350} cy={1120} r={9} fill={C.ochre} stroke={OL} strokeWidth={4} />
			<circle cx={410} cy={930} r={70} fill="#ffd36a" opacity={0.25 + 0.05 * Math.sin(t * 9)} />
			<rect x={392} y={905} width={36} height={50} rx={6} fill="#fff1b0" stroke={OL} strokeWidth={5} />
			<path d="M 380 905 L 440 905 L 410 880 Z" fill="#3a3f55" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		</g>
	);
};

const Yard: React.FC<{t: number}> = ({t}) => (
	<g>
		{/* lawn with uneven top edge */}
		<path
			d="M -20 1230 Q 80 1200 180 1226 Q 300 1196 420 1222 Q 560 1192 700 1220 Q 840 1196 960 1224 Q 1040 1206 1100 1220 L 1100 1940 L -20 1940 Z"
			fill="#5f9e55"
			stroke={OL}
			strokeWidth={OW}
			strokeLinejoin="round"
		/>
		<path d="M -20 1230 Q 80 1200 180 1226 Q 300 1196 420 1222 Q 560 1192 700 1220 Q 840 1196 960 1224 Q 1040 1206 1100 1220 L 1100 1250 Q 840 1226 700 1250 Q 420 1232 180 1256 Q 80 1236 -20 1262 Z" fill="#7dbb6a" />
		{/* path stones */}
		{[[300, 1300], [360, 1390], [440, 1480], [540, 1580], [640, 1700]].map(([x, y], i) => (
			<ellipse key={i} cx={x} cy={y} rx={60 + i * 6} ry={22 + i * 3} fill="#cbb48a" stroke={OL} strokeWidth={5} />
		))}
		{/* fence */}
		<rect x={600} y={1130} width={500} height={22} fill={C.wood} stroke={OL} strokeWidth={5} />
		<rect x={600} y={1175} width={500} height={22} fill={C.wood} stroke={OL} strokeWidth={5} />
		{Array.from({length: 8}).map((_, i) => (
			<path key={i} d={`M ${620 + i * 64} 1236 L ${620 + i * 64} 1100 L ${642 + i * 64} 1080 L ${664 + i * 64} 1100 L ${664 + i * 64} 1236 Z`} fill="#e2c9a0" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		))}
		{/* bush */}
		<g transform="translate(980 1240)">
			{[[-70, -40, 60], [0, -70, 70], [70, -40, 60]].map(([x, y, r], i) => (
				<circle key={i} cx={x} cy={y} r={r} fill="#4e8a46" stroke={OL} strokeWidth={OW} />
			))}
			<circle cx={-30} cy={-80} r={9} fill={C.red} stroke={OL} strokeWidth={3} />
			<circle cx={40} cy={-60} r={9} fill={C.red} stroke={OL} strokeWidth={3} />
			<circle cx={-80} cy={-30} r={9} fill={C.red} stroke={OL} strokeWidth={3} />
		</g>
		{/* tufts + flowers over the lawn */}
		{Array.from({length: 40}).map((_, i) => {
			const x = 30 + hash(i + 20) * 1020;
			const y = 1280 + hash(i + 40) * 620;
			const sway = Math.sin(t * 2 + i) * 4;
			return i % 2 ? (
				<path key={i} transform={`translate(${x} ${y})`} d={`M -16 0 L ${-12 + sway} -26 L -4 0 M -4 0 L ${2 + sway} -34 L 6 0 M 6 0 L ${14 + sway} -24 L 16 0`} fill="#4e8a46" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			) : (
				<g key={i} transform={`translate(${x} ${y})`}>
					{[0, 1, 2, 3, 4].map((k) => (
						<circle key={k} cx={Math.cos((k / 5) * Math.PI * 2) * 8} cy={Math.sin((k / 5) * Math.PI * 2) * 8} r={7} fill={i % 4 ? '#fff6e0' : '#ffd23a'} stroke={OL} strokeWidth={2.5} />
					))}
					<circle r={4.5} fill="#e8743a" />
				</g>
			);
		})}
	</g>
);

const Scene: React.FC<{t: number; gone: boolean}> = ({t, gone}) => {
	const sky = gone ? '#121a33' : '#1d2b4f';
	return (
		<>
			<rect width={1080} height={1920} fill={sky} />
			<Stars t={t} dim={gone ? 1 : 0.8} />
			<Moon gone={gone ? 1 : 0} />
			<Town t={t} night={gone ? '#2a3350' : '#3a4566'} />
			<g transform="translate(0 1260) scale(1.2) translate(0 -1260)"><House t={t} /></g>
			<Yard t={t} />
			{gone ? (
				<Guy x={720} y={1340} s={0.74} face="shock" armR={[160, -10]} armL={[30, -20]} look={1} phone t={t} />
			) : (
				<Guy x={720} y={1340} s={0.74} face="smile" armR={[40, -60]} armL={[20, -30]} look={1} t={t} />
			)}
			{/* night tint when the moon is gone */}
			{gone && <rect width={1080} height={1920} fill="#0b1026" opacity={0.25} />}
		</>
	);
};

const L1 = timeWords('Ты выходишь ночью на улицу.', 0.1, 1.0);
const L2 = timeWords('А Луны — нет.', 1.3, 2.2);

export const LunaPreview: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const gone = frame >= 36;
	return (
		<ShotCtx.Provider value={{t, dur: 1.2, scatter: 0}}>
			<AbsoluteFill>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<Scene t={t} gone={gone} />
				</svg>
				<KaraokeLine words={gone ? L2 : L1} t={t} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
