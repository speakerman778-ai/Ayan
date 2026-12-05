import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {timeWords} from '../../subs/Karaoke';
import {CondFont, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, LW, OL, Outfit, drift, kf} from '../antarctica/KidRig';

/** Hero: Max, ~25, green tee-hoodie, home slippers. */
export const MAX: Outfit = {
	kind: 'hoodie',
	top: '#5f8a6a',
	topSh: '#4b6f55',
	pants: '#4a4f5c',
	pantsSh: '#3a3e49',
	shoe: '#b8a48a',
	shoeSh: '#968268',
	hair: '#4a2e20',
	hairHi: '#7a5640',
};

export const WATER = '#5f8fa8';
export const WATER_HI = '#a9d2e2';
export const FLOOR = 1640; // top of our floor slab
export const SLAB = 70;

/* ---------- set pieces ---------- */

export const Tiles: React.FC<{x0: number; x1: number; y0: number; y1: number; c: string; line: string}> = ({x0, x1, y0, y1, c, line}) => (
	<g>
		<rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={c} />
		{Array.from({length: Math.ceil((y1 - y0) / 90)}, (_, i) => (
			<line key={'h' + i} x1={x0} x2={x1} y1={y0 + i * 90} y2={y0 + i * 90} stroke={line} strokeWidth={3} />
		))}
		{Array.from({length: Math.ceil((x1 - x0) / 90)}, (_, i) => (
			<line key={'v' + i} x1={x0 + i * 90} x2={x0 + i * 90} y1={y0} y2={y1} stroke={line} strokeWidth={3} />
		))}
	</g>
);

/** Surface ripple line for a water layer. */
const wave = (x0: number, x1: number, y: number, t: number, amp = 7, len = 70, sp = 2.2) => {
	let d = `M ${x0} ${y}`;
	for (let x = x0; x <= x1; x += 10) d += ` L ${x} ${y + amp * Math.sin((x / len) * Math.PI * 2 - t * sp * Math.PI)}`;
	return d;
};

export const WaterLayer: React.FC<{x0: number; x1: number; level: number; t: number; front?: boolean}> = ({x0, x1, level, t, front}) => {
	const y = FLOOR - level;
	const body = wave(x0, x1, y, t) + ` L ${x1} ${FLOOR} L ${x0} ${FLOOR} Z`;
	return (
		<g opacity={front ? 0.62 : 1}>
			<path d={body} fill={WATER} />
			<path d={wave(x0, x1, y, t)} fill="none" stroke={WATER_HI} strokeWidth={6} strokeLinecap="round" />
			<path d={wave(x0, x1, y + 22, t + 0.7, 4, 110, 1.4)} fill="none" stroke={WATER_HI} strokeWidth={3} opacity={0.5} />
		</g>
	);
};

/** Burst point + spray jet with droplets. */
export const Burst: React.FC<{x: number; y: number; t: number; dir?: 1 | -1; power?: number}> = ({x, y, t, dir = 1, power = 1}) => {
	const drops = Array.from({length: 26}, (_, i) => {
		const ph = (t * 1.6 + i * 0.137) % 1;
		const vx = dir * (240 + (i % 5) * 70) * power;
		const vy = -180 - (i % 4) * 60;
		const dx = vx * ph;
		const dy = vy * ph + 900 * ph * ph;
		return {dx, dy, r: 5 + (i % 3) * 3, o: 1 - ph * 0.6};
	});
	if (power < 0.02) return null;
	const jet = `M ${x} ${y} Q ${x + dir * 260 * power} ${y - 120} ${x + dir * 420 * power} ${y + 260}`;
	return (
		<g>
			<path d={jet} fill="none" stroke={WATER_HI} strokeWidth={(34 + 4 * Math.sin(t * 20)) * Math.min(1, power + 0.2)} strokeLinecap="round" opacity={0.85} />
			<path d={jet} fill="none" stroke="#e6f4fa" strokeWidth={10} strokeLinecap="round" opacity={0.9} strokeDasharray="40 30" strokeDashoffset={-t * 600} />
			{drops.map((d, i) => (
				<ellipse key={i} cx={x + d.dx} cy={y + d.dy} rx={d.r} ry={d.r * 1.3} fill={WATER_HI} stroke={OL} strokeWidth={2} opacity={d.o} />
			))}
			{/* splash ring where the jet lands */}
			<ellipse cx={x + dir * 420 * power} cy={FLOOR - 120} rx={60 + 10 * Math.sin(t * 14)} ry={14} fill="none" stroke="#e6f4fa" strokeWidth={5} opacity={0.8} />
		</g>
	);
};

/** Riser pipe with a horizontal branch, rust, clamp and the split. */
export const Pipes: React.FC<{t: number; valve?: number; leak?: number}> = ({t, valve = 0, leak = 1}) => (
	<g>
		{/* vertical riser through the slab */}
		<rect x={128} y={0} width={56} height={FLOOR + SLAB} fill="#8d8f8c" stroke={OL} strokeWidth={LW} />
		<rect x={140} y={0} width={10} height={FLOOR + SLAB} fill="#b5b7b2" />
		{/* branch */}
		<rect x={184} y={1080} width={300} height={44} fill="#8d8f8c" stroke={OL} strokeWidth={LW} />
		<rect x={184} y={1088} width={300} height={8} fill="#b5b7b2" />
		{/* clamp */}
		<rect x={118} y={700} width={76} height={26} rx={6} fill="#5d5b58" stroke={OL} strokeWidth={LW} />
		{/* valve (main shut-off) with red handle */}
		<g transform="translate(156 1300)">
			<rect x={-38} y={-34} width={76} height={68} rx={10} fill="#a98a3e" stroke={OL} strokeWidth={LW} />
			<rect x={-8} y={-70} width={16} height={40} fill="#6c6a66" stroke={OL} strokeWidth={4} />
			<rect x={-70} y={-92} width={140} height={30} rx={14} fill="#d24a3c" stroke={OL} strokeWidth={LW} transform={`rotate(${valve + drift(t, 4, 1) * (1 - Math.min(1, Math.abs(valve)))})`} />
		</g>
		{/* rust stains */}
		<ellipse cx={330} cy={1112} rx={34} ry={9} fill="#9a5a2e" opacity={0.55} />
		<ellipse cx={154} cy={1450} rx={14} ry={40} fill="#9a5a2e" opacity={0.4} />
		{/* the split */}
		<path d="M 392 1080 L 404 1072 L 414 1084 L 426 1074" fill="none" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		{/* water running down the riser */}
		<rect x={150} y={1124} width={14} height={FLOOR - 1124} fill={WATER_HI} opacity={0.55 * leak} />
	</g>
);

/** Bathroom-kitchen corner: tiles, washing machine, shelf, towel. */
export const Room: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={0} y={0} width={1080} height={FLOOR} fill="#c9bfa8" />
		<Tiles x0={0} x1={1080} y0={760} y1={FLOOR} c="#9fb4b0" line="#7f9692" />
		{/* ceiling */}
		<rect x={0} y={0} width={1080} height={240} fill="#3a2a22" />
		<rect x={0} y={240} width={1080} height={22} fill="#4c3a2e" stroke={OL} strokeWidth={LW} />
		{/* lamp */}
		<line x1={600} y1={262} x2={600} y2={360} stroke={OL} strokeWidth={6} />
		<path d="M 540 410 Q 600 340 660 410 Z" fill="#e7c06a" stroke={OL} strokeWidth={LW} />
		<path d={`M 540 410 L ${380} 1640 L ${820} 1640 L 660 410 Z`} fill="#ffe9a0" opacity={0.13 + 0.02 * Math.sin(t * 9)} />
		{/* shelf with jars */}
		<rect x={640} y={640} width={360} height={22} fill="#9c6338" stroke={OL} strokeWidth={LW} />
		{[0, 1, 2, 3].map((i) => (
			<g key={i} transform={`translate(${680 + i * 84} 640)`}>
				<rect x={-26} y={-70 - (i % 2) * 20} width={52} height={70 + (i % 2) * 20} rx={8} fill={['#d9483b', '#e8a93a', '#f2ead8', '#7aa0b8'][i]} stroke={OL} strokeWidth={4} />
				<rect x={-22} y={-86 - (i % 2) * 20} width={44} height={16} rx={4} fill="#6c5a52" stroke={OL} strokeWidth={4} />
			</g>
		))}
		{/* towel rail */}
		<line x1={250} y1={880} x2={470} y2={880} stroke="#a7a49e" strokeWidth={12} strokeLinecap="round" />
		<path d="M 280 880 L 300 1010 L 400 1004 L 410 880 Z" fill="#d9483b" stroke={OL} strokeWidth={LW} transform={`rotate(${Math.sin(t * 3) * 1.2} 345 880)`} />
		<path d="M 300 980 L 400 975" stroke="#f2ead8" strokeWidth={8} transform={`rotate(${Math.sin(t * 3) * 1.2} 345 880)`} />
		{/* washing machine */}
		<g transform="translate(500 1270)">
			<rect x={0} y={0} width={280} height={370} rx={16} fill="#e9e4da" stroke={OL} strokeWidth={LW} />
			<rect x={0} y={0} width={280} height={70} rx={16} fill="#d8d2c6" stroke={OL} strokeWidth={LW} />
			<circle cx={220} cy={36} r={16} fill="#7aa0b8" stroke={OL} strokeWidth={4} />
			<circle cx={140} cy={210} r={100} fill="#8a9aa4" stroke={OL} strokeWidth={LW} />
			<circle cx={140} cy={210} r={72} fill="#4a5a66" stroke={OL} strokeWidth={4} />
			<path d="M 100 180 Q 120 160 150 170" fill="none" stroke="#c9dce6" strokeWidth={6} strokeLinecap="round" />
		</g>
		{/* basin with a duck */}
		<g transform={`translate(300 ${1560 + Math.sin(t * 2.4) * 4}) rotate(${Math.sin(t * 2) * 3})`}>
			<path d="M -80 0 L 80 0 L 66 54 L -66 54 Z" fill="#e8a93a" stroke={OL} strokeWidth={LW} />
		</g>
	</g>
);

/** Floor slab + neighbour's flat below, with a growing stain. */
export const Below: React.FC<{t: number; stain: number}> = ({t, stain}) => (
	<g>
		<rect x={0} y={FLOOR} width={1080} height={SLAB} fill="#6e655c" stroke={OL} strokeWidth={LW} />
		<rect x={0} y={FLOOR + SLAB} width={1080} height={700} fill="#b9a88c" />
		{/* stain */}
		<ellipse cx={420} cy={FLOOR + SLAB + 10} rx={170 * stain} ry={60 * stain} fill="#8c7a5c" opacity={0.7} />
		{/* drips */}
		{[0, 1, 2].map((i) => {
			const ph = (t * 1.1 + i * 0.33) % 1;
			return <ellipse key={i} cx={360 + i * 60} cy={FLOOR + SLAB + 20 + ph * 140} rx={6} ry={9} fill={WATER_HI} stroke={OL} strokeWidth={2} opacity={stain > 0.3 ? 1 - ph : 0} />;
		})}
		{/* neighbour's chandelier */}
		<line x1={800} y1={FLOOR + SLAB} x2={800} y2={FLOOR + SLAB + 70} stroke={OL} strokeWidth={5} />
		<path d={`M 750 ${FLOOR + SLAB + 110} Q 800 ${FLOOR + SLAB + 50} 850 ${FLOOR + SLAB + 110} Z`} fill="#e7c06a" stroke={OL} strokeWidth={LW} />
	</g>
);

/* ---------- frame 1: the pipe bursts ---------- */

const SUB1 = timeWords('…прямо сейчас в твоей квартире прорвало трубу', 0, 2.2);

export const PotopTrialBurst: React.FC = () => {
	const t = useCurrentFrame() / 30 + 1.2;
	const level = 70 + 6 * Math.sin(t);
	const zoom = 1 + 0.03 * kf(t, [[0, 0], [2, 1, 'io']]);
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 960) scale(${zoom}) translate(-540 -1260)`}>
					<Room t={t} />
					<Pipes t={t} />
					<WaterLayer x0={0} x1={1080} level={level} t={t} />
					{/* Max: recoils, arms up, eyes wide */}
					<Kid
						id="max"
						x={850}
						y={FLOOR + 6}
						s={0.6}
						outfit={MAX}
						armL={[120, 70]}
						armR={[150, 40]}
						handL="open"
						handR="open"
						legL={[-14, 8]}
						legR={[18, 22]}
						look={-0.9}
						lookY={0.1}
						lid={0}
						brow={-0.8}
						mouth="O"
						turn={-0.45}
						headTilt={-6 + drift(t, 2, 1.5)}
						lean={9}
						seed={4}
					/>
					<Burst x={420} y={1078} t={t} power={0.85} />
					{/* water in front of the legs */}
					<WaterLayer x0={0} x1={1080} level={level - 8} t={t + 0.4} front />
					{/* floating slipper */}
					<g transform={`translate(${250 + Math.sin(t * 0.8) * 20} ${FLOOR - level + 6}) rotate(${Math.sin(t * 2) * 6})`}>
						<ellipse cx={0} cy={0} rx={48} ry={14} fill="#b8a48a" stroke={OL} strokeWidth={4} />
					</g>
					<Below t={t} stain={0.8} />
				</g>
				<Grade />
			</svg>
			<DayPlate text="23:47" />
			<SoftSubs words={SUB1} t={t - 1.2 + 1.4} hot={{прорвало: '#fa625b', трубу: '#fa625b'}} />
		</AbsoluteFill>
	);
};

/* ---------- frame 2: water reaches the socket ---------- */

export const Socket: React.FC<{x: number; y: number; t: number; spark: number}> = ({x, y, t, spark}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-60} y={-60} width={120} height={120} rx={18} fill="#efe9dc" stroke={OL} strokeWidth={LW} />
		<circle cx={0} cy={0} r={38} fill="#ddd6c8" stroke={OL} strokeWidth={4} />
		<circle cx={-14} cy={0} r={7} fill={OL} />
		<circle cx={14} cy={0} r={7} fill={OL} />
		{/* plug + cord into the water */}
		<rect x={-30} y={-22} width={60} height={44} rx={10} fill="#3e3a38" stroke={OL} strokeWidth={4} />
		<path d="M 0 22 Q 10 120 -60 200 Q -140 260 -220 250" fill="none" stroke="#3e3a38" strokeWidth={14} strokeLinecap="round" />
		{/* sparks */}
		{Array.from({length: 9}, (_, i) => {
			const a = (i / 9) * Math.PI * 2 + t * 7;
			const r = 50 + 40 * ((t * 5 + i * 0.37) % 1);
			return (
				<line
					key={i}
					x1={Math.cos(a) * 30}
					y1={Math.sin(a) * 30}
					x2={Math.cos(a) * r}
					y2={Math.sin(a) * r}
					stroke="#ffe27a"
					strokeWidth={6}
					strokeLinecap="round"
					opacity={spark * (0.4 + 0.6 * Math.abs(Math.sin(t * 31 + i)))}
				/>
			);
		})}
		<circle r={110} fill="#ffe9a0" opacity={spark * (0.18 + 0.1 * Math.sin(t * 40))} />
	</g>
);

const SUB2 = timeWords('Держись подальше от розеток и проводов', 0, 2.2);

export const PotopTrialSocket: React.FC = () => {
	const t = useCurrentFrame() / 30 + 1.2;
	const level = 128 + 5 * Math.sin(t);
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform="translate(0 -300)">
				{/* hallway: wallpaper, door, coat hooks */}
				<rect x={0} y={0} width={1080} height={FLOOR} fill="#b59a74" />
				{Array.from({length: 14}, (_, i) => (
					<line key={i} x1={i * 80} x2={i * 80} y1={260} y2={FLOOR} stroke="#a3875f" strokeWidth={10} />
				))}
				<rect x={0} y={0} width={1080} height={240} fill="#3a2a22" />
				<rect x={0} y={240} width={1080} height={22} fill="#4c3a2e" stroke={OL} strokeWidth={LW} />
				<rect x={0} y={FLOOR - 200} width={1080} height={22} fill="#7a5a3c" stroke={OL} strokeWidth={LW} />
				{/* front door */}
				<g transform="translate(700 760)">
					<rect x={0} y={0} width={300} height={880} fill="#6b4a32" stroke={OL} strokeWidth={LW} />
					<rect x={40} y={60} width={220} height={320} fill="#5a3c28" stroke={OL} strokeWidth={4} />
					<rect x={40} y={460} width={220} height={340} fill="#5a3c28" stroke={OL} strokeWidth={4} />
					<circle cx={250} cy={440} r={16} fill="#d8b04a" stroke={OL} strokeWidth={4} />
					<circle cx={150} cy={30} r={10} fill="#1d1612" stroke="#d8b04a" strokeWidth={4} />
				</g>
				{/* coat hooks with jacket */}
				<rect x={360} y={620} width={260} height={20} fill="#9c6338" stroke={OL} strokeWidth={LW} />
				<path d="M 400 640 L 380 900 L 520 900 L 500 640 Z" fill="#c4562e" stroke={OL} strokeWidth={LW} />
				{/* lamp cone */}
				<path d="M 520 300 L 300 1640 L 900 1640 L 640 300 Z" fill="#ffe9a0" opacity={0.12} />
				{/* boots, floating box */}
				<Socket x={250} y={FLOOR - 190} t={t} spark={1} />
				<WaterLayer x0={0} x1={1080} level={level} t={t} />
				{/* Max: steps back from the socket, hand out "stop" */}
				<Kid
					id="max"
					x={620}
					y={FLOOR + 6}
					s={0.74}
					outfit={MAX}
					armL={[70, 10]}
					armR={[30, 80]}
					handL="open"
					handR="fist"
					legL={[-20, 16]}
					legR={[12, 4]}
					look={-1}
					lookY={0.7}
					lid={0}
					brow={-0.9}
					mouth="O"
					turn={-0.55}
					headTilt={4 + drift(t, 2, 1.2)}
					lean={8}
					seed={4}
				/>
				<WaterLayer x0={0} x1={1080} level={level - 10} t={t + 0.4} front />
				<g transform={`translate(${470 + Math.sin(t) * 14} ${FLOOR - level}) rotate(${Math.sin(t * 1.7) * 5})`}>
					<rect x={-60} y={-40} width={120} height={60} fill="#c98c55" stroke={OL} strokeWidth={4} />
				</g>
				<Below t={t} stain={0.5} />
				</g>
				<Grade />
				{/* danger mark */}
				<g transform="translate(250 900)">
					<path d="M 0 -70 L 70 50 L -70 50 Z" fill="#fbd75e" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M 6 -34 L -12 8 L 6 8 L -6 40 L 20 -6 L 2 -6 L 14 -34 Z" fill={OL} />
				</g>
			</svg>
			<DayPlate text="23:49" />
			<SoftSubs words={SUB2} t={t - 1.2 + 1.4} hot={{розеток: '#fa625b', проводов: '#fa625b'}} />
		</AbsoluteFill>
	);
};
