import React from 'react';
import {useCurrentFrame} from 'remotion';

/** Rigged kid for the muted cross-section style: jointed legs/arms, lean, head tilt/turn, talk, shrug. */
export const OL = '#2a201b';
export const LW = 5.5;
export const SKIN = '#ecb98f';
export const SH = 'rgba(60,30,20,0.18)';

const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Pose-to-pose keyframes with ease-in-out between keys. */
export const kf = (t: number, keys: [number, number][]) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [t1, v1] = keys[i];
		const [t0, v0] = keys[i - 1];
		if (t <= t1) return v0 + (v1 - v0) * easeIO((t - t0) / Math.max(1e-6, t1 - t0));
	}
	return keys[keys.length - 1][1];
};

/** Mouth flap while speaking between t0 and t1. */
export const talkAt = (t: number, t0: number, t1: number) => {
	if (t < t0 || t > t1) return 0;
	const e = Math.min(1, (t - t0) / 0.08, (t1 - t) / 0.08);
	return e * (0.3 + 0.7 * Math.abs(Math.sin((t - t0) * 15) * Math.sin((t - t0) * 6.3 + 1)));
};

/** Walk cycle params for phase p (radians) and amplitude amp 0..1, facing dir. */
export const walkPose = (p: number, amp: number, dir: 1 | -1) => {
	const leg = (q: number): [number, number] => [dir * 24 * amp * Math.sin(q), amp * (6 + 44 * Math.max(0, Math.cos(q)))];
	return {
		legL: leg(p),
		legR: leg(p + Math.PI),
		// arms swing opposite to legs (absolute angles converted to sd convention)
		armL: [-(-dir * 20 * amp * Math.sin(p)) + 6, 10 + 14 * amp] as [number, number],
		armR: [-dir * 20 * amp * Math.sin(p) + 6, 10 + 14 * amp] as [number, number],
		lean: dir * 3 * amp,
		headTilt: Math.sin(p * 2) * 1.5 * amp,
	};
};

type Mood = 'calm' | 'o' | 'smile' | 'sad' | 'open' | 'flat';

export type KidProps = {
	x: number;
	y: number; // ground under feet
	s?: number;
	id: string;
	mood?: Mood;
	look?: number;
	lookY?: number;
	tired?: number;
	brow?: number; // -1 sad, 1 angry
	armL?: [number, number];
	armR?: [number, number];
	legL?: [number, number]; // hip angle (abs, deg), knee bend
	legR?: [number, number];
	dir?: 1 | -1; // facing for knees/shoes when walking
	lean?: number;
	headTilt?: number;
	turn?: number; // -1..1 head 3/4 turn
	talk?: number; // 0..1 mouth open
	shrug?: number; // px shoulders up (+) / slump (-)
	rise?: number; // px tiptoe
	top?: string;
	parka?: boolean;
	pants?: string;
	hair?: string;
	hold?: React.ReactNode;
	holdRot?: number;
	seed?: number;
};

const seg = (x: number, y: number, ang: number, len: number) => {
	const a = (ang * Math.PI) / 180;
	return [x + Math.sin(a) * len, y + Math.cos(a) * len] as const;
};

const TORSO = 'M -98 -712 Q -128 -708 -130 -640 L -136 -430 Q 0 -414 136 -430 L 130 -640 Q 128 -708 98 -712 Q 0 -696 -98 -712 Z';

export const Kid: React.FC<KidProps> = ({
	x,
	y,
	s = 1,
	id,
	mood = 'calm',
	look = 0,
	lookY = 0,
	tired = 0,
	brow = 0,
	armL = [8, 6],
	armR = [8, 6],
	legL = [-3, 0],
	legR = [3, 0],
	dir,
	lean = 0,
	headTilt = 0,
	turn = 0,
	talk = 0,
	shrug = 0,
	rise = 0,
	top = '#b8603e',
	parka = false,
	pants = '#4f5240',
	hair = '#3b2a20',
	hold,
	holdRot = 0,
	seed = 0,
}) => {
	const t = useCurrentFrame() / 30;
	const ph = (t + seed * 1.37) % 3.8;
	const blink = ph < 0.13 ? Math.max(0.08, Math.abs(ph - 0.065) / 0.065) : 1;
	const br = Math.sin(t * 2.2 + seed) * 3;
	const kd = dir ?? 1;
	// legs relative to hip centre (0,0); ground contact decides hip height
	const legs = [
		{sd: -1, l: legL},
		{sd: 1, l: legR},
	].map(({sd, l}) => {
		const hx = sd * 46;
		const [kx, ky] = seg(hx, 0, l[0], 210);
		const [ax, ay] = seg(kx, ky, l[0] - l[1] * kd, 200);
		return {sd, hx, kx, ky, ax, ay};
	});
	const hipY = -32 - Math.max(legs[0].ay, legs[1].ay) - rise;
	const up = hipY + 440; // offset applied to the upper body (designed for hip at -440)
	const arms = [
		{sd: -1, a: armL},
		{sd: 1, a: armR},
	].map(({sd, a}) => {
		const sx = sd * 104;
		const sy = -690 + br - shrug;
		const [ex, ey] = seg(sx, sy, sd * a[0], 170);
		const [hx, hy] = seg(ex, ey, sd * (a[0] - a[1]), 160);
		return {sd, sx, sy, ex, ey, hx, hy};
	});
	const R = arms[1];
	const fx = turn * 28;
	const ex = look * 12;
	const ey = lookY * 12;
	const noseSide = turn !== 0 ? Math.sign(turn) : look >= 0 ? 1 : -1;
	const glove = parka ? '#3a3f36' : SKIN;
	const headDy = br - shrug * 0.7;
	const shoe = parka ? '#5a3c2c' : '#8c4a36';
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<defs>
				<clipPath id={`kh${id}`}>
					<ellipse cx={0} cy={-838} rx={116} ry={118} />
				</clipPath>
				<clipPath id={`kb${id}`}>
					<path d={TORSO} />
				</clipPath>
			</defs>
			<ellipse cx={0} cy={4} rx={150} ry={20} fill="#000" opacity={0.22} />
			{/* legs */}
			<g transform={`translate(0 ${hipY})`}>
				{legs.map((L) => {
					const toe = dir ? dir : L.sd;
					const d = `M ${L.hx} 0 L ${L.kx} ${L.ky} L ${L.ax} ${L.ay}`;
					return (
						<g key={L.sd}>
							<path d={d} fill="none" stroke={OL} strokeWidth={82} strokeLinejoin="round" strokeLinecap="round" />
							<path d={d} fill="none" stroke={pants} strokeWidth={71} strokeLinejoin="round" strokeLinecap="round" />
							<path d={`M ${L.hx + 14} 10 L ${L.kx + 14} ${L.ky}`} stroke={SH} strokeWidth={22} strokeLinecap="round" />
							<path d={`M ${L.kx - 28} ${L.ky} L ${L.kx + 28} ${L.ky}`} stroke={OL} strokeWidth={3.5} opacity={0.45} />
							<g transform={`translate(${L.ax} ${L.ay + 2})`}>
								<path d={`M ${-toe * 42} -26 L ${toe * 30} -26 Q ${toe * 74} -22 ${toe * 80} 14 L ${-toe * 46} 14 Z`} fill={shoe} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
								<path d={`M ${-toe * 48} 14 L ${toe * 82} 14 L ${toe * 80} 28 L ${-toe * 48} 28 Z`} fill="#e8dcc8" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
							</g>
						</g>
					);
				})}
			</g>
			{/* upper body */}
			<g transform={`translate(0 ${up}) rotate(${lean} 0 -440)`}>
				{parka && (
					<g transform={`translate(0 ${headDy})`}>
						<ellipse cx={0} cy={-838} rx={156} ry={160} fill="#cbbfab" stroke={OL} strokeWidth={LW} />
						{Array.from({length: 22}).map((_, i) => {
							const a = (i / 22) * Math.PI * 2;
							return <circle key={i} cx={Math.cos(a) * 148} cy={-838 + Math.sin(a) * 152} r={18} fill="#cbbfab" stroke={OL} strokeWidth={4} />;
						})}
						<ellipse cx={0} cy={-838} rx={134} ry={138} fill={top} stroke={OL} strokeWidth={LW} />
						<ellipse cx={0} cy={-838} rx={134} ry={138} fill="#000" opacity={0.3} />
					</g>
				)}
				<g transform={`translate(0 ${br * 0.5 - shrug * 0.3})`}>
					<path d={TORSO} fill={top} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
					<g clipPath={`url(#kb${id})`}>
						<rect x={40} y={-760} width={140} height={360} fill={SH} />
					</g>
					{parka ? (
						<g>
							<line x1={0} y1={-700} x2={0} y2={-424} stroke={OL} strokeWidth={4} />
							<rect x={-9} y={-660} width={14} height={26} rx={4} fill="#d9d2c2" stroke={OL} strokeWidth={3.5} />
							{[-610, -520].map((yy) => (
								<path key={yy} d={`M -132 ${yy} Q 0 ${yy + 16} 132 ${yy}`} fill="none" stroke={OL} strokeWidth={3.5} opacity={0.45} />
							))}
							<path d="M -136 -456 Q 0 -440 136 -456 L 136 -430 Q 0 -414 -136 -430 Z" fill="#cbbfab" stroke={OL} strokeWidth={4} />
							<rect x={40} y={-560} width={64} height={46} rx={6} fill="none" stroke={OL} strokeWidth={4} />
							<circle cx={-70} cy={-640} r={18} fill="#e6d8bc" stroke={OL} strokeWidth={3.5} />
							<path d="M -80 -634 L -70 -650 L -60 -634 Z" fill="#5d7a9a" />
						</g>
					) : (
						<g>
							<path d="M -78 -706 Q -60 -660 0 -654 Q 60 -660 78 -706" fill="none" stroke={OL} strokeWidth={LW} strokeLinecap="round" />
							<path d={`M -22 -656 L ${-26 + lean} -590 M 22 -656 L ${26 + lean} -590`} stroke="#efe6d6" strokeWidth={6} strokeLinecap="round" />
							<rect x={-34 + lean} y={-594} width={14} height={18} rx={4} fill="#d9d2c2" stroke={OL} strokeWidth={3} />
							<rect x={20 + lean} y={-594} width={14} height={18} rx={4} fill="#d9d2c2" stroke={OL} strokeWidth={3} />
							<path d="M -78 -540 L 78 -540 L 96 -460 L -96 -460 Z" fill={top} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
							<path d="M -96 -440 Q 0 -428 96 -440" fill="none" stroke={OL} strokeWidth={4} opacity={0.6} />
						</g>
					)}
				</g>
				{/* neck + head */}
				<g transform={`translate(0 ${headDy}) rotate(${headTilt} 0 -720)`}>
					<rect x={-24} y={-736} width={48} height={40} fill={SKIN} stroke={OL} strokeWidth={LW} />
					<rect x={0} y={-736} width={24} height={40} fill={SH} />
					{[-1, 1].map((sd) => (
						<g key={sd} transform={`translate(${-fx * 0.6} 0)`}>
							<ellipse cx={sd * 114} cy={-826} rx={24} ry={30} fill={SKIN} stroke={OL} strokeWidth={LW} />
							<path d={`M ${sd * 112} -838 q ${sd * 10} 10 0 22`} fill="none" stroke={OL} strokeWidth={3.5} />
						</g>
					))}
					<ellipse cx={0} cy={-838} rx={116} ry={118} fill={SKIN} stroke={OL} strokeWidth={LW} />
					<g clipPath={`url(#kh${id})`}>
						<path d="M 60 -980 Q 140 -860 70 -700 L 200 -700 L 200 -980 Z" fill={SH} transform={`translate(${fx * 0.5} 0)`} />
					</g>
					<g transform={`translate(${fx * 0.35} 0)`}>
						<path
							d="M -120 -846 Q -128 -966 -6 -968 Q 118 -970 122 -850 Q 108 -896 74 -912 Q 76 -884 58 -878 Q 40 -914 4 -920 Q 8 -894 -12 -888 Q -36 -916 -70 -912 Q -64 -890 -82 -884 Q -102 -890 -120 -846 Z"
							fill={hair}
							stroke={OL}
							strokeWidth={LW}
							strokeLinejoin="round"
						/>
						<path d={`M -4 -966 Q ${-26 - headTilt} -1004 ${4 - headTilt * 0.5} -1012 Q 0 -990 18 -982 Q 22 -972 14 -966`} fill={hair} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
						<path d="M 50 -950 Q 86 -936 100 -900" fill="none" stroke="#5a4232" strokeWidth={6} strokeLinecap="round" />
					</g>
					<g transform={`translate(${fx} 0)`}>
						{[-1, 1].map((sd) => {
							const far = turn !== 0 && Math.sign(turn) !== sd;
							const sx = far ? 1 - 0.18 * Math.abs(turn) : 1;
							return (
								<g key={sd} transform={`translate(${sd * 42} -846) scale(${sx} ${blink})`}>
									<ellipse rx={32} ry={34} fill="#fbf6ec" stroke={OL} strokeWidth={LW} />
									<circle cx={ex} cy={ey} r={12.5} fill={OL} />
									{tired > 0 &&
										(() => {
											const yl = -34 + tired * 40;
											const hw = 32 * Math.sqrt(Math.max(0, 1 - (yl / 34) ** 2));
											return <path d={`M ${-hw} ${yl} A 32 34 0 0 1 ${hw} ${yl} Z`} fill={SKIN} stroke={OL} strokeWidth={4.5} strokeLinejoin="round" />;
										})()}
								</g>
							);
						})}
						{[-1, 1].map((sd) => (
							<path
								key={sd}
								d={`M ${sd * 24} -896 Q ${sd * 42} -904 ${sd * 60} -898`}
								fill="none"
								stroke={OL}
								strokeWidth={5}
								strokeLinecap="round"
								transform={`translate(0 ${-Math.abs(brow) * 4}) rotate(${sd * brow * 12} ${sd * 42} -898)`}
							/>
						))}
						<path d={`M ${noseSide * 4} -818 q ${noseSide * 22} 4 ${noseSide * 18} 18 q ${noseSide * -4} 8 ${noseSide * -16} 4`} fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
						<ellipse cx={-68} cy={-790} rx={30} ry={16} fill="#e07c6c" opacity={0.32} />
						<ellipse cx={68} cy={-790} rx={30} ry={16} fill="#e07c6c" opacity={0.32} />
						{talk > 0.04 ? (
							<path d={`M -20 -772 Q 0 -776 20 -772 Q 16 ${-768 + talk * 26} 0 ${-766 + talk * 28} Q -16 ${-768 + talk * 26} -20 -772 Z`} fill="#4a2420" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
						) : (
							<>
								{mood === 'o' && <ellipse cx={0} cy={-764} rx={11} ry={14} fill="#4a2420" stroke={OL} strokeWidth={4} />}
								{mood === 'calm' && <path d="M -12 -766 Q 0 -762 12 -766" fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
								{mood === 'flat' && <path d="M -14 -764 L 14 -764" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
								{mood === 'smile' && <path d="M -22 -772 Q 0 -750 22 -772" fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
								{mood === 'sad' && <path d="M -16 -758 Q 0 -770 16 -758" fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />}
								{mood === 'open' && <path d="M -24 -776 Q 0 -776 24 -776 Q 20 -748 0 -746 Q -20 -748 -24 -776 Z" fill="#4a2420" stroke={OL} strokeWidth={4} strokeLinejoin="round" />}
							</>
						)}
					</g>
					{parka && <path d="M -96 -716 Q 0 -684 96 -716 Q 104 -732 88 -742 Q 0 -708 -88 -742 Q -104 -732 -96 -716 Z" fill="#cbbfab" stroke={OL} strokeWidth={4} />}
				</g>
				{/* arms */}
				{arms.map((A) => (
					<g key={A.sd}>
						<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`} fill="none" stroke={OL} strokeWidth={parka ? 66 : 58} strokeLinecap="round" strokeLinejoin="round" />
						<path d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`} fill="none" stroke={top} strokeWidth={parka ? 55 : 47} strokeLinecap="round" strokeLinejoin="round" />
						<path d={`M ${A.sx + 12} ${A.sy + 8} L ${A.ex + 12} ${A.ey}`} stroke={SH} strokeWidth={14} strokeLinecap="round" />
						<g transform={`translate(${A.hx} ${A.hy})`}>
							<ellipse cx={0} cy={6} rx={26} ry={30} fill={glove} stroke={OL} strokeWidth={LW} />
							<ellipse cx={-A.sd * 22} cy={-6} rx={10} ry={16} fill={glove} stroke={OL} strokeWidth={4} transform={`rotate(${A.sd * 30} ${-A.sd * 22} -6)`} />
							{!parka && <path d="M -10 26 L -10 12 M 2 30 L 2 14 M 14 26 L 14 12" stroke={OL} strokeWidth={3} strokeLinecap="round" />}
						</g>
					</g>
				))}
				{hold && <g transform={`translate(${R.hx} ${R.hy}) rotate(${holdRot})`}>{hold}</g>}
			</g>
		</g>
	);
};
