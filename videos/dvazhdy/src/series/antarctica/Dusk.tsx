import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {hash} from '../../lib';
import {timeWords} from '../../subs/Karaoke';

/** Muted "dusk" style: dusty palette, soft light cones, thin dark outline, full-body characters. */
export const OL = '#2b2420';
export const LW = 6.5;
const SKIN = '#efc6a2';

type Mood = 'calm' | 'o' | 'smile' | 'sad' | 'open' | 'flat';

export type KidProps = {
	x: number;
	y: number; // feet
	s?: number;
	mood?: Mood;
	look?: number; // -1..1
	lookY?: number; // -1 up .. 1 down
	tired?: number; // 0..1 heavy lids
	brow?: number; // -1 sad .. 1 angry
	armL?: [number, number]; // shoulder angle (deg out from down), elbow bend
	armR?: [number, number];
	coat?: string;
	pants?: string;
	hair?: string;
	hood?: boolean;
	hat?: boolean;
	hold?: React.ReactNode;
	seed?: number;
	step?: number; // walk phase amplitude
};

const seg = (x: number, y: number, ang: number, len: number) => {
	const a = (ang * Math.PI) / 180;
	return [x + Math.sin(a) * len, y + Math.cos(a) * len] as const;
};

export const Kid: React.FC<KidProps> = ({
	x,
	y,
	s = 1,
	mood = 'calm',
	look = 0,
	lookY = 0,
	tired = 0,
	brow = 0,
	armL = [10, 10],
	armR = [10, 10],
	coat = '#c25f3c',
	pants = '#4b5342',
	hair = '#5a3b26',
	hood = true,
	hat = false,
	hold,
	seed = 0,
	step = 0,
}) => {
	const t = useCurrentFrame() / 30;
	const ph = (t + seed * 1.37) % 3.8;
	const blink = ph < 0.13 ? Math.abs(ph - 0.065) / 0.065 : 1;
	const br = Math.sin(t * 2.2 + seed) * 4;
	const sw = Math.sin(t * 7) * step;
	const legs = [-1, 1].map((sd) => {
		const hx = sd * 50;
		const [kx, ky] = seg(hx, -420, sd * 3 + sw * sd * 14, 200);
		const [fx, fy] = seg(kx, ky, sd * 2 - sw * sd * 6, 190);
		return {sd, hx, kx, ky, fx, fy};
	});
	const arms = [
		{sd: -1, a: armL},
		{sd: 1, a: armR},
	].map(({sd, a}) => {
		const sx = sd * 128;
		const sy = -728 + br;
		const [ex, ey] = seg(sx, sy, sd * a[0], 170);
		const [hx, hy] = seg(ex, ey, sd * (a[0] - a[1]), 165);
		return {sd, sx, sy, ex, ey, hx, hy};
	});
	const R = arms[1];
	const eyeY = -905 + br;
	const px = look * 11;
	const py = lookY * 11;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={4} rx={190} ry={26} fill="#000" opacity={0.18} />
			{/* legs */}
			{legs.map((L) => (
				<g key={L.sd}>
					<path d={`M ${L.hx} -420 L ${L.kx} ${L.ky} L ${L.fx} ${L.fy}`} fill="none" stroke={OL} strokeWidth={100} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M ${L.hx} -420 L ${L.kx} ${L.ky} L ${L.fx} ${L.fy}`} fill="none" stroke={pants} strokeWidth={87} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M ${L.hx + L.sd * 18} -380 L ${L.kx + L.sd * 18} ${L.ky}`} stroke="#000" strokeWidth={20} opacity={0.12} strokeLinecap="round" />
					<path
						d={`M ${L.fx - 52} ${L.fy - 40} L ${L.fx + 46} ${L.fy - 40} Q ${L.fx + 56 + L.sd * 30} ${L.fy - 30} ${L.fx + 60 + L.sd * 34} ${L.fy + 6} L ${L.fx - 58 + L.sd * 6} ${L.fy + 6} Z`}
						fill="#6a4632"
						stroke={OL}
						strokeWidth={LW}
						strokeLinejoin="round"
					/>
					<rect x={L.fx - 56 + L.sd * 4} y={L.fy - 4} width={116 + L.sd * 4} height={14} rx={6} fill="#3a2a22" stroke={OL} strokeWidth={4} />
				</g>
			))}
			{/* hood fur behind head */}
			{hood && (
				<g transform={`translate(0 ${br})`}>
					<ellipse cx={0} cy={-900} rx={176} ry={182} fill="#d8cdbb" stroke={OL} strokeWidth={LW} />
					{Array.from({length: 20}).map((_, i) => {
						const a = (i / 20) * Math.PI * 2;
						return <circle key={i} cx={Math.cos(a) * 166} cy={-900 + Math.sin(a) * 172} r={22} fill="#d8cdbb" stroke={OL} strokeWidth={5} />;
					})}
					<ellipse cx={0} cy={-900} rx={150} ry={156} fill={coat} stroke={OL} strokeWidth={LW} />
					<ellipse cx={0} cy={-900} rx={150} ry={156} fill="#000" opacity={0.25} />
				</g>
			)}
			{/* parka */}
			<g transform={`translate(0 ${br * 0.6})`}>
				<path d="M -118 -772 Q -168 -760 -170 -640 L -180 -392 Q 0 -360 180 -392 L 170 -640 Q 168 -760 118 -772 Z" fill={coat} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
				<path d="M 40 -770 Q 168 -760 170 -640 L 180 -392 Q 110 -372 40 -366 Z" fill="#000" opacity={0.13} />
				{[-650, -540].map((yy) => (
					<path key={yy} d={`M -174 ${yy} Q 0 ${yy + 24} 174 ${yy}`} fill="none" stroke={OL} strokeWidth={4} opacity={0.4} />
				))}
				<path d="M -180 -420 Q 0 -388 180 -420 L 180 -392 Q 0 -360 -180 -392 Z" fill="#d8cdbb" stroke={OL} strokeWidth={5} />
				<line x1={0} y1={-770} x2={0} y2={-372} stroke={OL} strokeWidth={5} />
				<rect x={-12} y={-720} width={18} height={34} rx={5} fill="#cfc8b8" stroke={OL} strokeWidth={4} />
				<rect x={60} y={-560} width={80} height={56} rx={8} fill={coat} stroke={OL} strokeWidth={5} />
				<rect x={60} y={-560} width={80} height={56} rx={8} fill="#000" opacity={0.12} />
				{/* expedition patch */}
				<circle cx={-90} cy={-660} r={24} fill="#e9dcc0" stroke={OL} strokeWidth={4} />
				<path d="M -104 -652 L -90 -674 L -76 -652 Z" fill="#5d7a9a" />
			</g>
			{/* head */}
			<g transform={`translate(0 ${br})`}>
				<path d="M -34 -790 L -30 -760 L 30 -760 L 34 -790 Z" fill={SKIN} stroke={OL} strokeWidth={LW} />
				<ellipse cx={-116} cy={-890} rx={22} ry={30} fill={SKIN} stroke={OL} strokeWidth={LW} />
				<ellipse cx={116} cy={-890} rx={22} ry={30} fill={SKIN} stroke={OL} strokeWidth={LW} />
				<ellipse cx={0} cy={-895} rx={118} ry={132} fill={SKIN} stroke={OL} strokeWidth={LW} />
				<path d="M 40 -1010 Q 118 -960 116 -880 Q 112 -810 60 -772 Q 100 -860 40 -1010 Z" fill="#000" opacity={0.07} />
				{/* hair */}
				{!hat && (
					<g>
						<path d="M -122 -900 Q -132 -1036 -8 -1040 Q 120 -1044 124 -910 Q 96 -950 60 -962 Q 70 -940 54 -930 Q 20 -980 -30 -972 Q -20 -950 -36 -944 Q -80 -960 -122 -900 Z" fill={hair} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
						<path d="M -10 -1040 Q -30 -1080 6 -1092 Q 0 -1070 22 -1058 Q 30 -1046 18 -1038" fill={hair} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					</g>
				)}
				{hat && (
					<g>
						<path d="M -126 -900 Q -130 -1050 0 -1052 Q 130 -1050 126 -900 Z" fill="#7a8f7a" stroke={OL} strokeWidth={LW} />
						<rect x={-132} y={-930} width={264} height={40} rx={16} fill="#5f735f" stroke={OL} strokeWidth={LW} />
						<circle cx={0} cy={-1062} r={26} fill="#d8cdbb" stroke={OL} strokeWidth={LW} />
					</g>
				)}
				{/* eyes */}
				{[-1, 1].map((sd) => (
					<g key={sd} transform={`translate(${sd * 46} ${eyeY}) scale(1 ${blink})`}>
						<circle r={30} fill="#fff" stroke={OL} strokeWidth={5} />
						<circle cx={px} cy={py} r={12} fill={OL} />
						<circle cx={px + 4} cy={py - 4} r={3.5} fill="#fff" />
						{tired > 0 && (
							<path d={`M -33 -2 Q 0 ${-6 + tired * 4} 33 -2 L 33 -36 L -33 -36 Z`} transform={`translate(0 ${-34 + tired * 34})`} fill={SKIN} stroke={OL} strokeWidth={4} />
						)}
					</g>
				))}
				{[-1, 1].map((sd) => (
					<path key={sd} d={`M ${sd * 26} ${eyeY - 44 - brow * sd * -6} L ${sd * 66} ${eyeY - 44 + brow * sd * -6 + brow * 0}`} stroke={OL} strokeWidth={6} strokeLinecap="round" transform={`rotate(${sd * brow * 10} ${sd * 46} ${eyeY - 44})`} />
				))}
				<path d={`M 4 ${-880 + br * 0} q 20 10 0 24`} fill="none" stroke={OL} strokeWidth={5} strokeLinecap="round" />
				<ellipse cx={-72} cy={-850} rx={22} ry={12} fill="#e0806e" opacity={0.45} />
				<ellipse cx={72} cy={-850} rx={22} ry={12} fill="#e0806e" opacity={0.45} />
				{mood === 'o' && <ellipse cx={0} cy={-822} rx={13} ry={17} fill="#5a2a22" stroke={OL} strokeWidth={4} />}
				{mood === 'calm' && <path d="M -16 -824 Q 0 -818 16 -824" fill="none" stroke={OL} strokeWidth={5} strokeLinecap="round" />}
				{mood === 'flat' && <path d="M -18 -822 L 18 -822" stroke={OL} strokeWidth={5} strokeLinecap="round" />}
				{mood === 'smile' && <path d="M -28 -830 Q 0 -804 28 -830" fill="none" stroke={OL} strokeWidth={5} strokeLinecap="round" />}
				{mood === 'sad' && <path d="M -20 -814 Q 0 -830 20 -814" fill="none" stroke={OL} strokeWidth={5} strokeLinecap="round" />}
				{mood === 'open' && <path d="M -30 -834 Q 0 -834 30 -834 Q 26 -800 0 -798 Q -26 -800 -30 -834 Z" fill="#5a2a22" stroke={OL} strokeWidth={4} strokeLinejoin="round" />}
				{/* fur collar */}
				<path d="M -122 -770 Q 0 -730 122 -770 Q 132 -790 110 -800 Q 0 -760 -110 -800 Q -132 -790 -122 -770 Z" fill="#d8cdbb" stroke={OL} strokeWidth={5} />
			</g>
			{/* arms */}
			{arms.map((A) => (
				<g key={A.sd}>
					<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`} fill="none" stroke={OL} strokeWidth={84} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`} fill="none" stroke={coat} strokeWidth={71} strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M ${A.sx + 14} ${A.sy + 10} L ${A.ex + 14} ${A.ey}`} stroke="#000" strokeWidth={18} opacity={0.1} strokeLinecap="round" />
					<circle cx={A.hx} cy={A.hy} r={36} fill="#3e4a3a" stroke={OL} strokeWidth={LW} />
					<circle cx={A.hx - A.sd * 26} cy={A.hy - 18} r={14} fill="#3e4a3a" stroke={OL} strokeWidth={5} />
				</g>
			))}
			{hold && <g transform={`translate(${R.hx} ${R.hy})`}>{hold}</g>}
		</g>
	);
};

/** Muted Adélie penguin. */
export const Peng: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; flip?: boolean}> = ({x, y, s = 1, t, seed = 0, flip}) => {
	const wob = Math.sin(t * 3 + seed) * 4;
	const ph = (t + seed) % 3;
	const bl = ph < 0.1 ? 0.1 : 1;
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${wob})`}>
			<ellipse cx={0} cy={2} rx={70} ry={12} fill="#000" opacity={0.18} />
			<path d="M -60 -10 Q -80 -150 -40 -220 Q 0 -262 40 -220 Q 80 -150 60 -10 Z" fill="#26282e" stroke={OL} strokeWidth={LW} />
			<path d="M -40 -14 Q -56 -120 -26 -170 Q 0 -150 26 -170 Q 56 -120 40 -14 Z" fill="#e8e2d4" stroke={OL} strokeWidth={4} />
			<path d="M -58 -150 Q -96 -100 -82 -60" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" />
			<path d="M 58 -150 Q 96 -100 82 -60" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" />
			<g transform={`translate(18 -212) scale(1 ${bl})`}>
				<circle r={12} fill="#fff" stroke={OL} strokeWidth={3} />
				<circle cx={3} r={5} fill={OL} />
			</g>
			<path d="M 34 -204 L 60 -196 L 34 -188 Z" fill="#b8573c" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<ellipse cx={-22} cy={-4} rx={18} ry={7} fill="#c98a5a" stroke={OL} strokeWidth={4} />
			<ellipse cx={22} cy={-4} rx={18} ry={7} fill="#c98a5a" stroke={OL} strokeWidth={4} />
		</g>
	);
};

/** Top plate like «ДЕНЬ 1 · −32 °C». */
export const DayPlate: React.FC<{text: string; y?: number}> = ({text, y = 150}) => {
	const w = text.length * 26 + 70;
	return (
		<g transform={`translate(540 ${y})`}>
			<rect x={-w / 2} y={-44} width={w} height={88} rx={20} fill="#1f1a17" opacity={0.86} stroke="#c9a46a" strokeWidth={4} />
			<text x={0} y={15} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#f3e6cc">
				{text}
			</text>
		</g>
	);
};

/** Small sign card «ЗАГРУЗКА 3%» etc. */
export const Sign: React.FC<{x: number; y: number; title: string; big: string; color?: string}> = ({x, y, title, big, color = '#c9473a'}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-200} y={-90} width={400} height={180} rx={18} fill="#f1e2bf" stroke={OL} strokeWidth={LW} />
		<text x={0} y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={36} fill={color}>
			{title}
		</text>
		<text x={0} y={50} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={OL}>
			{big}
		</text>
	</g>
);

/** Subtitles: past+current words white, upcoming dimmed, key words coloured. Bold italic, no plates. */
export const SoftSubs: React.FC<{words: {text: string; start: number; end: number}[]; t: number; y?: number; hot?: Record<string, string>}> = ({words, t, y = 1400, hot = {}}) => (
	<div
		style={{
			position: 'absolute',
			left: 90,
			right: 90,
			top: y - 60,
			display: 'flex',
			flexWrap: 'wrap',
			justifyContent: 'center',
			gap: '0 18px',
			fontFamily: 'Inter',
			fontWeight: 800,
			fontStyle: 'italic',
			fontSize: 68,
			lineHeight: 1.18,
		}}
	>
		{words.map((w, i) => {
			const key = w.text.replace(/[^А-Яа-яЁёA-Za-z0-9]/g, '').toLowerCase();
			const said = t >= w.start;
			const col = hot[key] ?? '#fbf3e2';
			return (
				<span key={i} style={{color: col, opacity: said ? 1 : 0.38, textShadow: '0 4px 0 rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.6)'}}>
					{w.text}
				</span>
			);
		})}
	</div>
);

const Vignette: React.FC<{k?: number}> = ({k = 0.75}) => (
	<g>
		<defs>
			<radialGradient id="dv" cx="50%" cy="45%" r="70%">
				<stop offset="55%" stopColor="#000" stopOpacity={0} />
				<stop offset="100%" stopColor="#000" stopOpacity={k} />
			</radialGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#dv)" />
	</g>
);

/** Polar station at dusk: blowing snow, warm windows, floodlight cone. */
export const StationDusk: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#38455a" />
		<rect y={560} width={1080} height={300} fill="#4d5a6c" opacity={0.6} />
		<path d="M 0 700 Q 300 660 600 690 T 1080 680 L 1080 760 L 0 760 Z" fill="#c7826a" opacity={0.25} />
		{/* mountains */}
		<path d="M -40 860 L 140 620 L 250 720 L 420 560 L 600 760 L 760 600 L 900 700 L 1120 640 L 1120 860 Z" fill="#56637a" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<path d="M 140 620 L 180 672 L 158 666 L 132 700 Z M 420 560 L 462 616 L 432 610 L 404 650 Z M 760 600 L 800 650 L 776 646 L 750 680 Z" fill="#a4afbd" />
		{/* snow plain */}
		<path d="M 0 860 Q 270 830 540 852 T 1080 846 L 1080 1920 L 0 1920 Z" fill="#b9c0c6" stroke={OL} strokeWidth={LW} />
		<path d="M 0 1180 Q 300 1150 620 1190 T 1080 1170 L 1080 1920 L 0 1920 Z" fill="#a9b1b8" />
		{Array.from({length: 14}).map((_, i) => (
			<path key={i} d={`M ${hash(i + 3) * 1080} ${900 + hash(i + 7) * 900} q 50 -16 100 0`} fill="none" stroke="#d6dce0" strokeWidth={6} strokeLinecap="round" />
		))}
		{/* station modules on stilts */}
		{[
			[60, 860, 300, 150, '#8f3d33'],
			[400, 840, 330, 180, '#9a4536'],
			[780, 855, 250, 140, '#7d5a3a'],
		].map(([x, y, w, h, c], i) => (
			<g key={i}>
				{[0.15, 0.85].map((f) => (
					<rect key={f} x={(x as number) + (w as number) * f - 8} y={(y as number) - 30} width={16} height={40} fill="#3b3a3a" stroke={OL} strokeWidth={4} />
				))}
				<rect x={x as number} y={(y as number) - 30 - (h as number)} width={w as number} height={h as number} rx={12} fill={c as string} stroke={OL} strokeWidth={LW} />
				<rect x={x as number} y={(y as number) - 30 - (h as number)} width={w as number} height={22} rx={10} fill="#d4d8dc" stroke={OL} strokeWidth={5} />
				{[0, 1, 2].slice(0, (w as number) > 280 ? 3 : 2).map((k) => {
					const wx = (x as number) + 30 + k * 96;
					const wy = (y as number) - (h as number) + 20;
					const on = Math.sin(t * 2 + i * 3 + k) > -0.7;
					return (
						<g key={k}>
							{on && <circle cx={wx + 26} cy={wy + 26} r={56} fill="#f2c46a" opacity={0.18} />}
							<rect x={wx} y={wy} width={52} height={52} rx={6} fill={on ? '#f2c46a' : '#4a4038'} stroke={OL} strokeWidth={5} />
						</g>
					);
				})}
			</g>
		))}
		{/* sign */}
		<g transform="translate(-540 -40)">
		<rect x={740} y={1000} width={12} height={150} fill="#3b3a3a" stroke={OL} strokeWidth={4} />
		<rect x={640} y={940} width={260} height={84} rx={10} fill="#2a2a2e" stroke={OL} strokeWidth={5} />
		<text x={770} y={978} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill="#f3e6cc">
			СТАНЦИЯ
		</text>
		<text x={770} y={1010} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#f2c46a">
			«ЭСПЕРАНСА»
		</text>
		</g>
		{/* floodlight pole + cone */}
		<rect x={952} y={640} width={14} height={520} fill="#3b3a3a" stroke={OL} strokeWidth={4} />
		<rect x={920} y={624} width={78} height={34} rx={6} fill="#2a2a2e" stroke={OL} strokeWidth={5} />
		<path d="M 930 656 L 990 656 L 1080 1500 L 300 1500 Z" fill="#fff3d0" opacity={0.08 + 0.015 * Math.sin(t * 5)} />
		{/* antenna */}
		<line x1={560} y1={660} x2={560} y2={480} stroke={OL} strokeWidth={8} />
		<path d="M 520 540 L 600 540 M 530 510 L 590 510" stroke={OL} strokeWidth={6} />
		<circle cx={560} cy={478} r={10} fill="#e0503a" opacity={Math.sin(t * 4) > 0 ? 1 : 0.25} />
	</g>
);

export const BlowingSnow: React.FC<{t: number; n?: number}> = ({t, n = 70}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const x = (hash(i) * 1300 + t * (180 + hash(i + 9) * 160)) % 1300 - 110;
			const y = (hash(i + 50) * 1920 + t * (50 + hash(i + 4) * 50)) % 1920;
			return <ellipse key={i} cx={x} cy={y} rx={4 + hash(i + 2) * 6} ry={3 + hash(i + 2) * 3} fill="#eef2f4" opacity={0.55} />;
		})}
	</g>
);

/** Station room: metal panels, pipes, bunk, lamp cone, frosted porthole. */
export const RoomDusk: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#6c6658" />
		{Array.from({length: 6}).map((_, i) => (
			<g key={i}>
				<rect x={i * 190 - 20} y={0} width={180} height={1300} fill="#757062" stroke="#4f4a40" strokeWidth={5} />
				{[60, 1240].map((yy) => [20, 160].map((xx) => <circle key={`${yy}${xx}`} cx={i * 190 - 20 + xx} cy={yy} r={6} fill="#4f4a40" />))}
			</g>
		))}
		{/* pipes */}
		<path d="M -20 200 L 1100 200" stroke={OL} strokeWidth={46} />
		<path d="M -20 200 L 1100 200" stroke="#8a8a84" strokeWidth={34} />
		<path d="M -20 250 L 1100 250" stroke={OL} strokeWidth={26} />
		<path d="M -20 250 L 1100 250" stroke="#a0643e" strokeWidth={16} />
		{[160, 520, 880].map((x) => (
			<rect key={x} x={x} y={182} width={26} height={86} rx={6} fill="#5a5850" stroke={OL} strokeWidth={4} />
		))}
		{/* porthole with blizzard */}
		<circle cx={820} cy={560} r={150} fill="#4a4840" stroke={OL} strokeWidth={LW} />
		<circle cx={820} cy={560} r={118} fill="#2c3a4e" stroke={OL} strokeWidth={LW} />
		<g clipPath="url(#port)">
			<defs>
				<clipPath id="port">
					<circle cx={820} cy={560} r={114} />
				</clipPath>
			</defs>
			{Array.from({length: 26}).map((_, i) => {
				const x = 700 + ((hash(i) * 240 + t * 300) % 240);
				const y = 446 + ((hash(i + 9) * 230 + t * 80) % 230);
				return <line key={i} x1={x} y1={y} x2={x + 22} y2={y + 6} stroke="#dfe6ea" strokeWidth={5} strokeLinecap="round" />;
			})}
			<path d="M 706 640 Q 820 600 934 650 L 934 680 L 706 680 Z" fill="#cfd8de" opacity={0.6} />
		</g>
		{Array.from({length: 8}).map((_, i) => {
			const a = (i / 8) * Math.PI * 2;
			return <circle key={i} cx={820 + Math.cos(a) * 134} cy={560 + Math.sin(a) * 134} r={7} fill="#2e2c28" />;
		})}
		{/* shelf with stuff */}
		<rect x={70} y={470} width={380} height={18} fill="#8a5a38" stroke={OL} strokeWidth={5} />
		<rect x={90} y={380} width={70} height={90} rx={8} fill="#5d7a9a" stroke={OL} strokeWidth={5} />
		<rect x={176} y={400} width={50} height={70} rx={6} fill="#c9a46a" stroke={OL} strokeWidth={5} />
		<path d="M 260 470 L 300 384 L 340 470 Z" fill="#26282e" stroke={OL} strokeWidth={5} />
		<circle cx={310} cy={410} r={6} fill="#fff" />
		<rect x={360} y={420} width={70} height={50} rx={6} fill="#c25f3c" stroke={OL} strokeWidth={5} />
		{/* wall panel with gauges */}
		<rect x={90} y={620} width={240} height={300} rx={12} fill="#5a5850" stroke={OL} strokeWidth={LW} />
		<circle cx={160} cy={700} r={40} fill="#f1e2bf" stroke={OL} strokeWidth={5} />
		<line x1={160} y1={700} x2={160 + Math.cos(t * 0.8) * 30} y2={700 - Math.abs(Math.sin(t * 0.8)) * 30} stroke="#c9473a" strokeWidth={5} />
		<circle cx={260} cy={700} r={14} fill={Math.sin(t * 5) > 0 ? '#7ed37a' : '#2f5a2e'} stroke={OL} strokeWidth={4} />
		<text x={210} y={820} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#d8cdbb">
			−32 °C
		</text>
		<text x={210} y={870} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#a9a290">
			СНАРУЖИ
		</text>
		{/* floor */}
		<rect y={1300} width={1080} height={620} fill="#4a4136" />
		{Array.from({length: 8}).map((_, i) => (
			<line key={i} x1={i * 150} y1={1300} x2={i * 150 - 80} y2={1920} stroke="#3c342b" strokeWidth={6} />
		))}
		<rect y={1292} width={1080} height={14} fill={OL} />
		{/* bunk */}
		<rect x={20} y={1080} width={330} height={60} rx={10} fill="#6d7a5a" stroke={OL} strokeWidth={LW} />
		<rect x={20} y={1140} width={330} height={40} fill="#5a4636" stroke={OL} strokeWidth={LW} />
		<rect x={30} y={1180} width={18} height={120} fill="#3b3a3a" stroke={OL} strokeWidth={4} />
		<rect x={322} y={1180} width={18} height={120} fill="#3b3a3a" stroke={OL} strokeWidth={4} />
		<ellipse cx={90} cy={1070} rx={60} ry={26} fill="#e9dcc0" stroke={OL} strokeWidth={5} />
		{/* heater */}
		<rect x={830} y={1100} width={190} height={190} rx={14} fill="#bdb5a3" stroke={OL} strokeWidth={LW} />
		{[0, 1, 2, 3, 4].map((i) => (
			<line key={i} x1={860 + i * 32} y1={1130} x2={860 + i * 32} y2={1260} stroke={OL} strokeWidth={6} />
		))}
		<ellipse cx={925} cy={1200} rx={170} ry={130} fill="#f2a050" opacity={0.1 + 0.04 * Math.sin(t * 6)} />
		{/* ceiling lamp + cone */}
		<line x1={540} y1={250} x2={540} y2={330} stroke={OL} strokeWidth={6} />
		<path d="M 490 330 L 590 330 L 570 300 L 510 300 Z" fill="#3b3a3a" stroke={OL} strokeWidth={5} />
		<path d="M 495 332 L 585 332 L 860 1340 L 220 1340 Z" fill="#ffe7b0" opacity={0.12 + 0.02 * Math.sin(t * 9)} />
		<ellipse cx={540} cy={1330} rx={330} ry={44} fill="#ffe7b0" opacity={0.12} />
	</g>
);

const SUB1 = timeWords('Твои первые соседи — пингвины Адели.', 0, 2.6);
const SUB2 = timeWords('Мультики с материка не грузятся.', 0, 2.4);

export const AntDuskOutside: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<StationDusk t={t} />
				<Peng x={150} y={1330} s={1.0} t={t} seed={1} />
				<Peng x={300} y={1240} s={0.75} t={t} seed={2} />
				<Kid x={600} y={1300} s={0.78} mood="smile" look={-0.8} lookY={0.4} armL={[60, 40]} armR={[12, 14]} seed={1} />
				<Peng x={930} y={1420} s={1.15} t={t} seed={3} flip />
				<BlowingSnow t={t} />
				<Vignette k={0.7} />
				<DayPlate text="ДЕНЬ 1 · −32 °C" />
			</svg>
			<SoftSubs words={SUB1} t={t + 1.5} hot={{пингвины: '#f2c46a'}} />
		</AbsoluteFill>
	);
};

export const AntDuskRoom: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<RoomDusk t={t} />
				<Kid
					x={540}
					y={1330}
					s={0.82}
					mood="flat"
					look={0.5}
					lookY={1}
					tired={0.45}
					hood={false}
					coat="#5d7390"
					armL={[14, 30]}
					armR={[20, 110]}
					seed={2}
					hold={
						<g transform="rotate(-18) translate(-40 -70)">
							<rect x={-100} y={-70} width={200} height={140} rx={14} fill="#26282e" stroke={OL} strokeWidth={LW} />
							<rect x={-86} y={-56} width={172} height={112} rx={6} fill="#9fb7c9" />
							<g transform={`rotate(${t * 300})`}>
								{Array.from({length: 8}).map((_, i) => (
									<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 26} cy={Math.sin((i / 8) * Math.PI * 2) * 26} r={6} fill="#2b3a4e" opacity={0.2 + i / 10} />
								))}
							</g>
							<circle cx={0} cy={0} r={110} fill="#bcd6ea" opacity={0.12} />
						</g>
					}
				/>
				<Sign x={760} y={1000} title="ЗАГРУЗКА" big="3%" />
				<Vignette k={0.8} />
				<DayPlate text="ДЕНЬ 214 · 21:40" />
			</svg>
			<SoftSubs words={SUB2} t={t + 1.2} hot={{грузятся: '#e8604c'}} />
		</AbsoluteFill>
	);
};
