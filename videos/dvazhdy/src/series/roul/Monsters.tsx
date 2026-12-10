import React from 'react';
import {OL, kf} from '../antarctica/KidRig';

/* Detailed monsters for «Рулетка кошмаров». All drawn from scratch.
 * Orlok: «Nosferatu» (1922), public domain. SCP-096: SCP Wiki, CC BY-SA 3.0 (own drawing from the text).
 * Viy: East Slavic folklore / Gogol (1835). Origin of every figure = between the feet, on the ground. */

const D2R = Math.PI / 180;
/** direction from angle a (deg, 0 = straight down, 90 = outward to side s, 180 = up) */
const dir = (s: number, a: number): [number, number] => [s * Math.sin(a * D2R), Math.cos(a * D2R)];
const P = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/* ============================== ORLOK ============================== */
const O = {
	skin: '#d7d9c3',
	skinSh: '#aeb19a',
	skinDk: '#8c8f78',
	skinHi: '#eef0dc',
	coat: '#24212b',
	coatSh: '#17151c',
	coatHi: '#4a4556',
	rim: '#7d7690',
	pants: '#1b1920',
	nail: '#d9cfa0',
	vein: '#8a9ab0',
};

/** long skeletal hand; local +y points along the forearm, away from the wrist */
const OrlokHand: React.FC<{t: number; spread: number; seed: number; side: number}> = ({t, spread, seed, side}) => {
	const fingers = [-1.5, -0.5, 0.5, 1.5];
	return (
		<g>
			{/* palm */}
			<path d="M -20 0 Q -26 26 -18 50 L 18 50 Q 26 26 20 0 Z" fill={O.skin} stroke={OL} strokeWidth={5} />
			<path d="M -8 8 L -10 44 M 4 8 L 4 46 M 14 10 L 16 44" stroke={O.skinSh} strokeWidth={3} fill="none" />
			{/* thumb */}
			<g transform={`translate(${side * -18} 18) rotate(${side * (35 + spread * 20)})`}>
				<path d="M 0 0 L 0 34 L 2 60" stroke={OL} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M 0 0 L 0 34 L 2 60" stroke={O.skin} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M 2 58 L 0 84 L 6 60 Z" fill={O.nail} stroke={OL} strokeWidth={2.5} />
			</g>
			{fingers.map((k, i) => {
				const tw = Math.sin(t * 3.1 + seed + i * 1.3) * 5;
				const a0 = k * (5 + spread * 9) + tw * 0.4;
				const curl = (1 - spread) * 22 + Math.sin(t * 2.2 + i + seed) * 4;
				const L = [46, 40, 32];
				let x = k * 10;
				let y = 46;
				let ang = a0;
				const pts: [number, number][] = [[x, y]];
				L.forEach((l, j) => {
					ang += j ? curl * (k < 0 ? -0.4 : 0.4) + curl * 0.6 * side * 0 : 0;
					const [dx, dy] = [Math.sin(-ang * D2R) * l, Math.cos(ang * D2R) * l];
					x += dx;
					y += dy;
					pts.push([x, y]);
					ang += curl * 0.5;
				});
				const [lx, ly] = pts[pts.length - 1];
				const [px, py] = pts[pts.length - 2];
				const ux = (lx - px) / 32;
				const uy = (ly - py) / 32;
				return (
					<g key={i}>
						<path d={P(pts)} stroke={OL} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						<path d={P(pts)} stroke={O.skin} strokeWidth={7.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						{pts.slice(1, 3).map(([a, b], j) => (
							<g key={j}>
								<circle cx={a} cy={b} r={5.5} fill={O.skinSh} stroke={OL} strokeWidth={2} />
								<path d={`M ${a - 3} ${b - 1} l 6 1`} stroke={O.skinDk} strokeWidth={1.5} />
							</g>
						))}
						{/* long pointed nail */}
						<path d={`M ${lx - uy * 5} ${ly + ux * 5} L ${lx + ux * 40} ${ly + uy * 40} L ${lx + uy * 5} ${ly - ux * 5} Z`} fill={O.nail} stroke={OL} strokeWidth={2.5} strokeLinejoin="round" />
						<path d={`M ${lx + ux * 4} ${ly + uy * 4} L ${lx + ux * 26} ${ly + uy * 26}`} stroke="#f4ecc4" strokeWidth={1.5} />
					</g>
				);
			})}
		</g>
	);
};

const OrlokArm: React.FC<{t: number; side: number; a1: number; a2: number; spread: number; seed: number}> = ({t, side, a1, a2, spread, seed}) => {
	const sx = side * 64;
	const sy = -450;
	const [d1x, d1y] = dir(side, a1);
	const ex = sx + d1x * 150;
	const ey = sy + d1y * 150;
	const [d2x, d2y] = dir(side, a2);
	const hx = ex + d2x * 140;
	const hy = ey + d2y * 140;
	const rot = (Math.atan2(d2y, d2x) * 180) / Math.PI - 90;
	const sleeve = (x1: number, y1: number, x2: number, y2: number, w: number) => (
		<g>
			<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={OL} strokeWidth={w + 10} strokeLinecap="round" />
			<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={O.coat} strokeWidth={w} strokeLinecap="round" />
			<line x1={x1 - side * 6} y1={y1} x2={x2 - side * 6} y2={y2} stroke={O.coatHi} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
		</g>
	);
	return (
		<g>
			{sleeve(sx, sy, ex, ey, 34)}
			{/* elbow crease */}
			<path d={`M ${ex - 10} ${ey - 4} q 10 8 20 0`} stroke={O.coatSh} strokeWidth={4} fill="none" />
			{sleeve(ex, ey, hx, hy, 30)}
			{/* worn cuff */}
			<g transform={`translate(${hx} ${hy}) rotate(${rot})`}>
				<path d="M -20 -16 L 20 -16 L 22 4 L 12 0 L 6 6 L -4 0 L -12 6 L -22 2 Z" fill={O.coatSh} stroke={OL} strokeWidth={4} />
				<g transform="translate(0 4)">
					<OrlokHand t={t} spread={spread} seed={seed} side={side} />
				</g>
			</g>
		</g>
	);
};

const OrlokHead: React.FC<{t: number; grin: number}> = ({t, grin}) => {
	const blink = (t * 0.37) % 1 > 0.965 ? 0.2 : 1;
	return (
		<g>
			{/* skinny neck with tendons */}
			<path d="M -18 -50 L -20 14 L 20 14 L 18 -50 Z" fill={O.skinSh} stroke={OL} strokeWidth={5} />
			<path d="M -8 -40 L -12 10 M 8 -40 L 10 10" stroke={O.skinDk} strokeWidth={3} />
			{/* huge pointed bat ears (behind skull) */}
			{[-1, 1].map((s) => (
				<g key={s}>
					<path d={`M ${s * 60} -170 Q ${s * 110} -220 ${s * 150} -258 Q ${s * 126} -180 ${s * 66} -100 Z`} fill={O.skin} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
					<path d={`M ${s * 70} -160 Q ${s * 108} -200 ${s * 134} -236 Q ${s * 108} -176 ${s * 72} -118 Z`} fill="#c7a89a" opacity={0.75} />
					<path d={`M ${s * 76} -150 Q ${s * 100} -180 ${s * 118} -210`} stroke={O.skinDk} strokeWidth={3} fill="none" />
				</g>
			))}
			{/* elongated bald skull: tall dome, hollow temples, narrow chin */}
			<path
				d="M -66 -120 Q -84 -230 -50 -292 Q 0 -332 50 -292 Q 84 -230 66 -120 Q 62 -70 34 -36 Q 0 -20 -34 -36 Q -62 -70 -66 -120 Z"
				fill={O.skin}
				stroke={OL}
				strokeWidth={6}
			/>
			{/* shading: right side, hollow cheeks, under brow */}
			<path d="M 30 -300 Q 84 -240 66 -120 Q 62 -70 34 -36 Q 50 -110 50 -170 Q 52 -250 30 -300 Z" fill={O.skinSh} opacity={0.85} />
			<path d="M -56 -110 Q -44 -80 -30 -70 Q -44 -96 -48 -126 Z M 56 -110 Q 44 -80 30 -70 Q 44 -96 48 -126 Z" fill={O.skinDk} opacity={0.6} />
			{/* rim light on the skull */}
			<path d="M -70 -150 Q -78 -232 -46 -284" stroke={O.skinHi} strokeWidth={5} fill="none" strokeLinecap="round" />
			<ellipse cx={-26} cy={-282} rx={20} ry={9} fill={O.skinHi} opacity={0.8} transform="rotate(-20 -26 -282)" />
			{/* veins on the temples and dome */}
			<path d="M -56 -200 q 8 -20 2 -40 q -4 -14 6 -28 M -54 -218 q -10 -6 -12 -20 M 52 -210 q -10 -22 -2 -44 M 50 -232 q 10 -8 12 -24" stroke={O.vein} strokeWidth={2.5} fill="none" opacity={0.8} />
			{/* forehead wrinkles */}
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M ${-30 + i * 4} ${-236 + i * 12} q ${30 - i * 4} -8 ${60 - i * 8} 0`} stroke={O.skinDk} strokeWidth={2.5} fill="none" opacity={0.7} />
			))}
			{/* dark rings around deep-set eyes */}
			{[-1, 1].map((s) => (
				<g key={s}>
					<ellipse cx={s * 27} cy={-164} rx={27} ry={22} fill="#6a6656" opacity={0.85} />
					<ellipse cx={s * 27} cy={-162} rx={19} ry={13 * blink} fill="#2a281e" />
					<circle cx={s * 25} cy={-162} r={7 * blink} fill="#fff1a8" />
					<circle cx={s * 25} cy={-162} r={3 * blink} fill="#1a1408" />
					<circle cx={s * 27} cy={-162} r={16} fill="#fff1a8" opacity={0.15} />
					{/* bushy brows angled down to the nose */}
					<path
						d={`M ${s * 6} -180 Q ${s * 26} -200 ${s * 52} -196 L ${s * 54} -186 Q ${s * 28} -188 ${s * 8} -170 Z`}
						fill="#1c1812"
						stroke={OL}
						strokeWidth={2}
					/>
					{[0, 1, 2, 3].map((k) => (
						<path key={k} d={`M ${s * (12 + k * 10)} ${-186 - k * 2} l ${s * 8} -8`} stroke="#3a3428" strokeWidth={2} />
					))}
				</g>
			))}
			{/* long hooked nose */}
			<path d="M -6 -172 Q -10 -130 -4 -108 Q 6 -94 18 -100 Q 22 -108 12 -112 Q 6 -140 8 -172 Z" fill={O.skin} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<path d="M 6 -168 Q 4 -134 12 -112" stroke={O.skinSh} strokeWidth={4} fill="none" />
			<ellipse cx={6} cy={-102} rx={5} ry={3} fill="#4a3a30" />
			{/* thin lips + rat incisors */}
			<path d={`M -24 ${-74 - grin * 5} Q 0 ${-84 + grin * 2} 24 ${-74 - grin * 5} Q 0 ${-62 + grin * 6} -24 ${-74 - grin * 5} Z`} fill="#3a1c1c" stroke={OL} strokeWidth={4} />
			<path d={`M -22 ${-75 - grin * 5} Q 0 ${-82 + grin * 2} 22 ${-75 - grin * 5}`} stroke="#8a6a66" strokeWidth={2} fill="none" />
			<path d="M -9 -79 L -9 -52 Q -5 -48 -1 -52 L -1 -79 Z" fill="#f0e8cc" stroke={OL} strokeWidth={3} />
			<path d="M 2 -79 L 2 -52 Q 6 -48 10 -52 L 10 -79 Z" fill="#f0e8cc" stroke={OL} strokeWidth={3} />
			<path d="M -6 -76 L -6 -58 M 5 -76 L 5 -58" stroke="#d6caa4" strokeWidth={2} />
			{/* chin crease, cheek bone */}
			<path d="M -14 -44 q 14 6 28 0" stroke={O.skinDk} strokeWidth={2.5} fill="none" />
			<path d="M -52 -128 q 10 -10 22 -8 M 52 -128 q -10 -10 -22 -8" stroke={O.skinDk} strokeWidth={2.5} fill="none" />
		</g>
	);
};

/** Count Orlok, «Nosferatu» (1922): bald, rat teeth, bat ears, long claws, hunched, buttoned frock coat. origin = feet (sit: seat edge) */
export const Orlok: React.FC<{x: number; y: number; s?: number; t: number; wave?: number; claws?: number; sit?: boolean; grin?: number; rot?: number}> = ({
	x,
	y,
	s = 1,
	t,
	wave = 0,
	claws = 0,
	sit,
	grin = 0,
	rot = 0,
}) => {
	const br = Math.sin(t * 1.6) * 3;
	const wv = Math.sin(t * 7) * 22 * wave;
	const lift = sit ? 170 : 0;
	// arms: angles from straight down, outward positive
	const aL1 = kf(claws, [[0, 12], [1, 28]]);
	const aL2 = kf(claws, [[0, 6], [1, 168]]) + Math.sin(t * 1.3) * 3;
	const aR1 = kf(claws, [[0, 12], [1, 28]]) * (1 - wave) + wave * 70;
	const aR2 = (kf(claws, [[0, 6], [1, 168]]) * (1 - wave) + wave * (165 + wv)) + Math.sin(t * 1.4 + 1) * 3;
	const spread = Math.max(claws, wave * 0.8);
	const SIT_LEGS = (
		<g>
			<path d="M -96 -40 Q -100 -6 -70 2 L 70 2 Q 100 -6 96 -40 Z" fill={O.coat} stroke={OL} strokeWidth={5} />
			<path d="M 20 -36 Q 60 -30 92 -36 Q 96 -10 70 2 L 30 2 Z" fill={O.coatSh} />
			<path d="M -84 -30 q 40 10 80 4 M 10 -24 q 40 6 74 -2" stroke={O.coatHi} strokeWidth={3} fill="none" opacity={0.7} />
				<g>
					{[-34, 34].map((d, i) => {
						const sw = i ? Math.sin(t * 2) * 3 : 4;
						return (
							<g key={d} transform={`rotate(${sw} ${d} -30)`}>
								<path d={`M ${d - 15} -30 L ${d - 13} 150 L ${d + 13} 150 L ${d + 15} -30 Z`} fill={O.pants} stroke={OL} strokeWidth={4} />
								<path d={`M ${d + 6} -20 L ${d + 6} 146`} stroke="#34303c" strokeWidth={3} />
								{/* pointed shoe hanging */}
								<path d={`M ${d - 16} 146 L ${d + 16} 146 L ${d + 14} 172 Q ${d} 186 ${d - 6} 176 L ${d - 18} 170 Z`} fill="#100e14" stroke={OL} strokeWidth={4} />
							</g>
						);
					})}
					{/* knees under the coat */}
					{[-34, 34].map((d) => (
						<g key={'k' + d}><ellipse cx={d} cy={-14} rx={34} ry={22} fill={O.coat} stroke={OL} strokeWidth={4} /><ellipse cx={d - 8} cy={-22} rx={14} ry={7} fill={O.coatHi} opacity={0.8} /></g>
					))}
				</g>
		</g>
	);
	const headRot = 14 + Math.sin(t * 0.9) * 3 + (wave ? Math.sin(t * 3.5) * 3 : 0);
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{/* ground shadow */}
			{!sit && <ellipse cx={10} cy={4} rx={130} ry={20} fill="#000" opacity={0.35} />}
			{/* legs */}
			{sit ? null : (
				<g>
					{[-26, 26].map((d) => (
						<g key={d}>
							<path d={`M ${d - 14} -240 L ${d - 11} -10 L ${d + 11} -10 L ${d + 14} -240 Z`} fill={O.pants} stroke={OL} strokeWidth={4} />
							<path d={`M ${d + 4} -230 L ${d + 3} -14`} stroke="#34303c" strokeWidth={3} />
							<path d={`M ${d - 10} -120 q 10 6 20 0`} stroke="#0c0a10" strokeWidth={3} fill="none" />
						</g>
					))}
					{/* long pointed shoes */}
					<path d="M -40 -14 L -12 -14 L -10 4 L -78 6 Q -84 0 -70 -6 Z" fill="#100e14" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<path d="M 12 -14 L 40 -14 Q 70 -6 84 0 L 80 6 L 10 4 Z" fill="#100e14" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<path d="M -60 -4 l 30 -4 M 34 -8 l 30 6" stroke="#3a3644" strokeWidth={2.5} />
				</g>
			)}
			<g transform={`translate(0 ${br + lift})`}>
				{/* back arm (left) drawn behind coat when hanging */}
				{claws < 0.3 && <OrlokArm t={t} side={-1} a1={aL1} a2={aL2} spread={spread} seed={1} />}
				{/* frock coat: hunched shoulders, long skirt, worn hem */}
				<path
					d={`M -62 -478 Q -92 -440 -86 -380 Q -94 -280 ${sit ? -84 : -100} ${sit ? -200 : -140} L -80 ${sit ? -196 : -132} L -62 ${sit ? -204 : -144} L -40 ${sit ? -196 : -134} L -14 ${sit ? -202 : -142} L 12 ${sit ? -196 : -134} L 40 ${sit ? -204 : -144} L 64 ${sit ? -196 : -134} L ${sit ? 84 : 100} ${sit ? -200 : -140} Q 94 -280 86 -380 Q 92 -440 62 -478 Q 0 -500 -62 -478 Z`}
					fill={O.coat}
					stroke={OL}
					strokeWidth={6}
					strokeLinejoin="round"
				/>
				{/* shading on the right, rim light on the left */}
				<path d={`M 30 -480 Q 92 -440 86 -380 Q 94 -280 ${sit ? 84 : 100} ${sit ? -200 : -140} L 40 ${sit ? -204 : -144} Q 56 -300 30 -480 Z`} fill={O.coatSh} opacity={0.8} />
				<path d={`M -80 -420 Q -90 -300 ${sit ? -82 : -96} ${sit ? -210 : -150}`} stroke={O.rim} strokeWidth={4} fill="none" opacity={0.7} />
				{/* folds */}
				{[[-50, -330, -60, -170], [-20, -300, -26, -150], [44, -320, 56, -160], [66, -280, 78, -170]].map(([a, b, c, d2], i) => (
					<path key={i} d={`M ${a} ${b} Q ${(a + c) / 2 + 6} ${(b + d2) / 2} ${c} ${sit ? Math.min(d2, -210) : d2}`} stroke={i % 2 ? O.coatHi : O.coatSh} strokeWidth={4} fill="none" opacity={0.75} />
				))}
				{/* front placket + double row of buttons with button holes */}
				<path d={`M 0 -470 L 2 ${sit ? -206 : -142}`} stroke={O.coatSh} strokeWidth={6} />
				{[-438, -400, -362, -324, -286, -248].map((yy) => (
					<g key={yy}>
						{[-22, 22].map((d) => (
							<g key={d}>
								<circle cx={d} cy={yy} r={7.5} fill="#3e3a48" stroke={OL} strokeWidth={2.5} />
								<circle cx={d - 2} cy={yy - 2} r={2.2} fill="#8a849a" />
							</g>
						))}
						<path d={`M -8 ${yy} l -6 0 M 8 ${yy} l 6 0`} stroke="#0c0a10" strokeWidth={2} />
					</g>
				))}
				{/* worn patches */}
				<path d="M -70 -230 l 14 -6 l 6 12 l -12 6 Z" fill="#2e2a36" stroke={O.coatSh} strokeWidth={2} />
				<path d="M 56 -380 q 6 4 4 10" stroke="#3a3644" strokeWidth={2} fill="none" />
				{/* high standing collar */}
				<path d="M -64 -476 Q -80 -506 -60 -528 L -20 -496 Z" fill={O.coat} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				<path d="M 64 -476 Q 80 -506 60 -528 L 20 -496 Z" fill={O.coatSh} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
				{/* head, hunched forward */}
				<g transform={`translate(18 -488) rotate(${headRot})`}>
					<OrlokHead t={t} grin={grin} />
				</g>
				{/* arms in front */}
				{sit && <g transform={`translate(0 ${-br - lift})`}>{SIT_LEGS}</g>}
				{claws >= 0.3 && <OrlokArm t={t} side={-1} a1={aL1} a2={aL2} spread={spread} seed={1} />}
				<OrlokArm t={t} side={1} a1={aR1} a2={aR2} spread={spread} seed={4} />
			</g>
		</g>
	);
};

/* ============================== SCP-096 ============================== */
const S = {skin: '#e4e0d8', sh: '#b9b3a8', dk: '#8d877c', hi: '#f6f4ee', mouth: '#2a0c0c'};

const Bone: React.FC<{a: [number, number]; b: [number, number]; w: number; w2?: number}> = ({a, b, w, w2 = w}) => {
	const [x1, y1] = a;
	const [x2, y2] = b;
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const nx = -(y2 - y1) / L;
	const ny = (x2 - x1) / L;
	const d = `M ${x1 + nx * w / 2} ${y1 + ny * w / 2} L ${x2 + nx * w2 / 2} ${y2 + ny * w2 / 2} L ${x2 - nx * w2 / 2} ${y2 - ny * w2 / 2} L ${x1 - nx * w / 2} ${y1 - ny * w / 2} Z`;
	return (
		<g>
			<path d={d} fill={S.skin} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
			<path d={`M ${x1 - nx * w * 0.3} ${y1 - ny * w * 0.3} L ${x2 - nx * w2 * 0.3} ${y2 - ny * w2 * 0.3}`} stroke={S.sh} strokeWidth={Math.max(3, w * 0.25)} strokeLinecap="round" />
			<path d={`M ${x1 + nx * w * 0.25} ${y1 + ny * w * 0.25} L ${x2 + nx * w2 * 0.25} ${y2 + ny * w2 * 0.25}`} stroke={S.hi} strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
		</g>
	);
};
const Knob: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
	<g>
		<circle cx={x} cy={y} r={r} fill={S.skin} stroke={OL} strokeWidth={4} />
		<path d={`M ${x - r * 0.5} ${y} q ${r * 0.5} ${r * 0.4} ${r} 0`} stroke={S.dk} strokeWidth={2.5} fill="none" />
	</g>
);
/** long bony hand; rot = direction of the fingers (deg, 0 = down) */
const S096Hand: React.FC<{x: number; y: number; rot: number; spread: number; t: number; seed: number; k?: number}> = ({x, y, rot, spread, t, seed, k: hs = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${hs})`}>
		<path d="M -22 -6 Q -28 24 -20 44 L 20 44 Q 28 24 22 -6 Z" fill={S.skin} stroke={OL} strokeWidth={4} />
		<path d="M -10 4 L -12 40 M 0 4 L 0 42 M 10 4 L 12 40" stroke={S.sh} strokeWidth={2.5} />
		{[-1.5, -0.5, 0.5, 1.5].map((k, i) => {
			const tw = Math.sin(t * 9 + seed + i) * 2;
			const a = k * (6 + spread * 10) + tw;
			const pts: [number, number][] = [[k * 11, 42]];
			let ang = a;
			let px = k * 11;
			let py = 42;
			[38, 32, 24].forEach((l) => {
				px += Math.sin(-ang * D2R) * l;
				py += Math.cos(ang * D2R) * l;
				pts.push([px, py]);
				ang += k * 2;
			});
			return (
				<g key={i}>
					<path d={P(pts)} stroke={OL} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<path d={P(pts)} stroke={S.skin} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					{pts.slice(1, 3).map(([a2, b2], j) => (
						<circle key={j} cx={a2} cy={b2} r={4.5} fill={S.sh} stroke={OL} strokeWidth={1.5} />
					))}
					<circle cx={px} cy={py} r={3} fill="#cfc6b4" />
				</g>
			);
		})}
		<g transform={`translate(-22 10) rotate(${30 + spread * 20})`}>
			<path d="M 0 0 L 0 30 L 2 52" stroke={OL} strokeWidth={12} fill="none" strokeLinecap="round" />
			<path d="M 0 0 L 0 30 L 2 52" stroke={S.skin} strokeWidth={7} fill="none" strokeLinecap="round" />
		</g>
	</g>
);
const ang = (a: [number, number], b: [number, number]) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;

/** SCP-096 (SCP Wiki, CC BY-SA 3.0) — own drawing from the text: ~2.4 m, emaciated, pale, no hair, long arms, jaw opens wide in rage. */
export const S096: React.FC<{x: number; y: number; s?: number; t: number; rage?: number; cover?: number; rot?: number}> = ({x, y, s = 1, t, rage = 0, cover = 1, rot = 0}) => {
	const sh = Math.sin(t * 40) * 3 * rage + Math.sin(t * 23) * 1.2 * cover; // rage shake / sobbing tremble
	const sob = Math.max(0, Math.sin(t * 5)) * 4 * cover;
	const hy = -738 + sob * 0.5;
	const hx = sh;
	const jaw = rage * 2;
	// arm joints
	const shL: [number, number] = [-62, -630];
	const shR: [number, number] = [62, -630];
	const elL: [number, number] = [kf(cover, [[0, -170 - rage * 60], [1, -118]]), kf(cover, [[0, -430 - rage * 120], [1, -560]])];
	const elR: [number, number] = [kf(cover, [[0, 170 + rage * 60], [1, 118]]), kf(cover, [[0, -430 - rage * 120], [1, -560]])];
	const haL: [number, number] = [kf(cover, [[0, -250 - rage * 150], [1, -24 + hx]]), kf(cover, [[0, -230 - rage * 330], [1, hy + 40]])];
	const haR: [number, number] = [kf(cover, [[0, 250 + rage * 150], [1, 24 + hx]]), kf(cover, [[0, -230 - rage * 330], [1, hy + 40]])];
	const rotL = cover > 0.5 ? 180 - 10 : ang(elL, haL);
	const rotR = cover > 0.5 ? 180 + 10 : ang(elR, haR);
	const kneeL: [number, number] = [-66, -170];
	const kneeR: [number, number] = [66, -170];
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<ellipse cx={0} cy={4} rx={130} ry={18} fill="#000" opacity={0.35} />
			{/* legs: thin, knobby knees, long feet */}
			<Bone a={[-34, -340]} b={kneeL} w={40} w2={24} />
			<Bone a={kneeL} b={[-52, -10]} w={26} w2={16} />
			<Bone a={[34, -340]} b={kneeR} w={40} w2={24} />
			<Bone a={kneeR} b={[52, -10]} w={26} w2={16} />
			<Knob x={kneeL[0]} y={kneeL[1]} r={11} />
			<Knob x={kneeR[0]} y={kneeR[1]} r={11} />
			{[-1, 1].map((d) => (
				<g key={d}>
					<path d={`M ${d * 52 - 14} -16 L ${d * 52 + d * 60} -4 Q ${d * 52 + d * 66} 6 ${d * 52 + d * 50} 6 L ${d * 52 - 16} 6 Z`} fill={S.skin} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					{[0, 1, 2, 3].map((k) => (
						<path key={k} d={`M ${d * 52 + d * (24 + k * 9)} -4 l ${d * 2} 9`} stroke={S.dk} strokeWidth={2} />
					))}
				</g>
			))}
			{/* pelvis + hip bones, loincloth-like grime */}
			<path d="M -50 -372 Q -56 -340 -40 -318 Q 0 -300 40 -318 Q 56 -340 50 -372 Z" fill={S.skin} />
			<path d="M -50 -372 Q -56 -340 -44 -322 M 50 -372 Q 56 -340 44 -322" stroke={OL} strokeWidth={5} fill="none" />
			<path d="M -30 -330 Q 0 -310 30 -330" stroke={S.dk} strokeWidth={3} fill="none" />
			<path d="M -48 -364 q 10 22 30 30 M 48 -364 q -10 22 -30 30" stroke={S.dk} strokeWidth={3} fill="none" />
			{/* emaciated torso */}
			<g transform={`translate(${sh * 0.4} ${sob * 0.3})`}>
				<path d="M -72 -646 Q -86 -540 -60 -440 Q -46 -390 -50 -368 L 50 -368 Q 46 -390 60 -440 Q 86 -540 72 -646 Q 0 -676 -72 -646 Z" fill={S.skin} stroke={OL} strokeWidth={6} />
				{/* sunken belly + side shading */}
				<path d="M 40 -650 Q 86 -540 60 -440 Q 46 -390 50 -368 L 26 -368 Q 40 -440 40 -520 Z" fill={S.sh} opacity={0.8} />
				<path d="M -30 -440 Q 0 -400 30 -440 Q 20 -390 0 -380 Q -20 -390 -30 -440 Z" fill={S.sh} opacity={0.7} />
				{/* collarbones */}
				<path d="M -66 -640 Q -36 -626 -8 -634 M 66 -640 Q 36 -626 8 -634" stroke={S.dk} strokeWidth={4} fill="none" strokeLinecap="round" />
				{/* sternum + ribs (curved, both sides) */}
				<path d="M 0 -624 L 0 -506" stroke={S.dk} strokeWidth={3.5} />
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<g key={i}>
						<path d={`M -4 ${-604 + i * 24} Q -40 ${-612 + i * 26} ${-62 + i * 2} ${-576 + i * 28}`} stroke={S.dk} strokeWidth={3} fill="none" />
						<path d={`M 4 ${-604 + i * 24} Q 40 ${-612 + i * 26} ${62 - i * 2} ${-576 + i * 28}`} stroke={S.dk} strokeWidth={3} fill="none" />
						<path d={`M -8 ${-600 + i * 24} Q -38 ${-606 + i * 26} ${-54 + i * 2} ${-578 + i * 28}`} stroke={S.hi} strokeWidth={1.5} fill="none" opacity={0.8} />
					</g>
				))}
				{/* navel, spine shadow showing through */}
				<circle cx={0} cy={-410} r={3} fill={S.dk} />
				{/* neck: thin with tendons */}
				<path d="M -16 -650 L -14 -690 L 14 -690 L 16 -650 Z" fill={S.skin} stroke={OL} strokeWidth={4} />
				<path d="M -6 -688 L -12 -652 M 6 -688 L 12 -652" stroke={S.dk} strokeWidth={2.5} />
			</g>
			{/* head: hairless, small black eyes, jaw dislocates */}
			<g transform={`translate(${hx} ${hy})`}>
				{/* jaw (drops in rage) */}
				<g transform={`translate(0 ${jaw * 56})`}>
					<path d={`M -36 10 Q -38 ${40 + jaw * 30} 0 ${58 + jaw * 40} Q 38 ${40 + jaw * 30} 36 10 Z`} fill={S.skin} stroke={OL} strokeWidth={5} />
					{jaw > 0.1 && [-24, -14, -4, 6, 16, 26].map((d) => <path key={d} d={`M ${d - 4} 14 L ${d} 4 L ${d + 4} 14 Z`} fill="#f2ecd8" stroke={OL} strokeWidth={1.5} />)}
				</g>
				{/* wide open mouth cavity */}
				{jaw > 0.05 && <path d={`M -32 14 Q 0 ${14 + jaw * 120} 32 14 Q 0 0 -32 14 Z`} fill={S.mouth} stroke={OL} strokeWidth={4} />}
				{jaw > 0.05 && <path d={`M -12 ${30 + jaw * 40} q 12 ${jaw * 20} 24 0`} fill="#7a2a2a" />}
				{/* skull */}
				<path d="M -50 4 Q -62 -76 -34 -104 Q 0 -122 34 -104 Q 62 -76 50 4 Q 40 26 0 28 Q -40 26 -50 4 Z" fill={S.skin} stroke={OL} strokeWidth={6} />
				<path d="M 30 -104 Q 62 -76 50 4 Q 40 26 18 28 Q 38 -30 30 -104 Z" fill={S.sh} opacity={0.75} />
				<ellipse cx={-22} cy={-72} rx={14} ry={6} fill={S.hi} opacity={0.8} transform="rotate(-20 -22 -72)" />
				{/* upper teeth row */}
				{jaw > 0.05 && [-24, -14, -4, 6, 16, 26].map((d) => <path key={d} d={`M ${d - 4} 12 L ${d} 24 L ${d + 4} 12 Z`} fill="#f2ecd8" stroke={OL} strokeWidth={1.5} />)}
				{jaw <= 0.05 && <path d="M -18 6 q 18 8 36 0" stroke={OL} strokeWidth={4} fill="none" />}
				{/* small black eyes, sunken */}
				{[-18, 18].map((d) => (
					<g key={d}>
						<ellipse cx={d} cy={-40} rx={12} ry={8} fill={S.sh} />
						<ellipse cx={d} cy={-40} rx={4 + rage * 2} ry={4.5 + rage * 3} fill="#0c0806" />
						<circle cx={d - 1.5} cy={-42} r={1.3} fill="#fff" opacity={0.6} />
					</g>
				))}
				<path d="M -4 -24 Q -2 -12 4 -10" stroke={S.dk} strokeWidth={3} fill="none" />
				{/* cheek hollows */}
				<path d="M -40 -12 q 8 10 18 12 M 40 -12 q -8 10 -18 12" stroke={S.dk} strokeWidth={3} fill="none" />
			</g>
			{/* long arms (over the face when covering) */}
			<Bone a={shL} b={elL} w={26} w2={18} />
			<Bone a={elL} b={haL} w={18} w2={14} />
			<Bone a={shR} b={elR} w={26} w2={18} />
			<Bone a={elR} b={haR} w={18} w2={14} />
			<path d={`M ${elL[0] - 8} ${elL[1] - 4} q 8 6 16 0 M ${elR[0] - 8} ${elR[1] - 4} q 8 6 16 0`} stroke={S.dk} strokeWidth={2.5} fill="none" />
			<S096Hand x={haL[0]} y={haL[1]} rot={rotL} spread={cover > 0.5 ? 0.9 : 0.6 + rage * 0.4} t={t} seed={1} k={cover > 0.5 ? 1.25 : 1.1} />
			<S096Hand x={haR[0]} y={haR[1]} rot={rotR} spread={cover > 0.5 ? 0.9 : 0.6 + rage * 0.4} t={t} seed={3} k={cover > 0.5 ? 1.25 : 1.1} />
		</g>
	);
};

/* ============================== VIY ============================== */
const V = {soil: '#4a3a2c', soilSh: '#33281e', soilHi: '#6a5644', moss: '#4f5c2c', mossHi: '#6c7a3a', root: '#5c4530', rootSh: '#3b2b1c', iron: '#6c6c74', ironSh: '#4a4a52', ironHi: '#9a9aa4', rust: '#7a4a2a', lid: '#a8806a', lidSh: '#7e5c4a', worm: '#c88a86'};
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/** Viy (East Slavic folklore, Gogol 1835): squat, all in black earth and roots, iron face, eyelids to the ground. */
export const Viy: React.FC<{x: number; y: number; s?: number; t: number; lids?: number; alpha?: number; eyes?: number}> = ({x, y, s = 1, t, lids = 0, alpha = 1, eyes = 0}) => {
	const st = Math.sin(t * 1.1) * 4;
	const body = 'M -200 -170 Q -236 -330 -190 -440 Q -150 -520 -110 -530 L 110 -530 Q 150 -520 190 -440 Q 236 -330 200 -170 Q 0 -126 -200 -170 Z';
	const lidLen = kf(lids, [[0, 1], [1, 0]]);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`} opacity={alpha}>
			<ellipse cx={0} cy={6} rx={280} ry={30} fill="#000" opacity={0.4} />
			{/* clods on the ground */}
			{[-230, -150, 140, 220, 60, -60].map((d, i) => (
				<ellipse key={i} cx={d} cy={-4 + (i % 2) * 6} rx={20 + (i % 3) * 8} ry={12} fill={i % 2 ? V.soilSh : V.soil} stroke={OL} strokeWidth={3} />
			))}
			{/* stumpy legs with roots growing into the floor */}
			{[-90, 90].map((d) => (
				<g key={d}>
					<path d={`M ${d - 46} -170 L ${d + 46} -170 L ${d + 56} -6 L ${d - 56} -6 Z`} fill={V.soil} stroke={OL} strokeWidth={6} />
					<path d={`M ${d + 20} -160 L ${d + 40} -10 L ${d + 56} -6 L ${d + 46} -170 Z`} fill={V.soilSh} />
					{[-40, -16, 10, 34].map((r, i) => (
						<path key={r} d={`M ${d + r} -6 q ${r * 0.6} 14 ${r * 1.4 + (i % 2 ? 10 : -10)} 18 q 10 2 16 10`} stroke={V.rootSh} strokeWidth={7 - i} fill="none" strokeLinecap="round" />
					))}
					<path d={`M ${d - 30} -110 q 10 8 22 2 M ${d + 6} -70 q 12 -6 20 4`} stroke={V.soilHi} strokeWidth={3} fill="none" />
				</g>
			))}
			{/* body */}
			<g transform={`translate(0 ${st})`}>
				<path d={body} fill={V.soil} stroke={OL} strokeWidth={7} />
				<path d="M 110 -530 Q 150 -520 190 -440 Q 236 -330 200 -170 Q 140 -150 90 -146 Q 170 -300 110 -530 Z" fill={V.soilSh} opacity={0.85} />
				<path d="M -196 -190 Q -226 -330 -186 -436" stroke={V.soilHi} strokeWidth={5} fill="none" opacity={0.7} />
				{/* cracks in dried earth */}
				{[[-120, -300], [40, -360], [130, -240], [-40, -230], [-150, -400], [80, -460]].map(([a, b], i) => (
					<path key={i} d={`M ${a} ${b} l ${12 + i * 2} 16 l -6 14 l 14 12 M ${a + 12} ${b + 16} l 16 -4`} stroke={V.soilSh} strokeWidth={3.5} fill="none" strokeLinejoin="round" />
				))}
				{/* clods + pebbles */}
				{Array.from({length: 22}).map((_, i) => {
					const a = -170 + rnd(i) * 340;
					const b = -480 + rnd(i + 50) * 300;
					const r = 5 + rnd(i + 9) * 12;
					return <ellipse key={i} cx={a} cy={b} rx={r} ry={r * 0.7} fill={i % 3 ? V.soilSh : '#7a7266'} stroke={OL} strokeWidth={i % 3 ? 0 : 2} opacity={0.9} />;
				})}
				{/* moss patches */}
				{[[-150, -470, 50], [150, -420, 40], [-60, -190, 46], [60, -510, 56]].map(([a, b, w], i) => (
					<g key={i}>
						<path d={`M ${a - w / 2} ${b} q ${w / 4} -18 ${w / 2} -6 q ${w / 4} -16 ${w / 2} 6 q -${w / 2} 14 -${w} 0 Z`} fill={V.moss} stroke={OL} strokeWidth={2.5} />
						{[0, 1, 2, 3].map((k) => (
							<path key={k} d={`M ${a - w / 3 + k * (w / 5)} ${b - 4} l 2 -8`} stroke={V.mossHi} strokeWidth={2.5} />
						))}
					</g>
				))}
				{/* roots crawling over the body */}
				{[[-180, -360, -60, -230], [180, -330, 70, -200], [-60, -520, -120, -400], [90, -520, 160, -380]].map(([a, b, c, d2], i) => (
					<g key={i}>
						<path d={`M ${a} ${b} Q ${(a + c) / 2 + 30} ${(b + d2) / 2 - 20} ${c} ${d2}`} stroke={OL} strokeWidth={14} fill="none" strokeLinecap="round" />
						<path d={`M ${a} ${b} Q ${(a + c) / 2 + 30} ${(b + d2) / 2 - 20} ${c} ${d2}`} stroke={V.root} strokeWidth={8} fill="none" strokeLinecap="round" />
						<path d={`M ${(a + c) / 2 + 15} ${(b + d2) / 2 - 10} l ${i % 2 ? 20 : -20} 18 l 4 12`} stroke={V.root} strokeWidth={4} fill="none" strokeLinecap="round" />
					</g>
				))}
				{/* worms wriggling */}
				{[[-110, -260], [150, -300], [20, -180]].map(([a, b], i) => {
					const w = Math.sin(t * 4 + i * 2) * 6;
					return (
						<g key={i}>
							<path d={`M ${a} ${b} q 8 ${-8 + w} 16 0 q 8 ${8 - w} 16 0 q 6 ${-6 + w} 12 -4`} stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
							<path d={`M ${a} ${b} q 8 ${-8 + w} 16 0 q 8 ${8 - w} 16 0 q 6 ${-6 + w} 12 -4`} stroke={V.worm} strokeWidth={4.5} fill="none" strokeLinecap="round" />
						</g>
					);
				})}
			</g>
			{/* long root-like arms */}
			{[-1, 1].map((d) => {
				const sw = d * (6 + Math.sin(t * 0.8 + d) * 4);
				const arm = `M ${d * 180} -450 Q ${d * 270} -280 ${d * 236} -64`;
				return (
					<g key={d} transform={`rotate(${sw} ${d * 180} -450)`}>
						<path d={arm} stroke={OL} strokeWidth={60} fill="none" strokeLinecap="round" />
						<path d={arm} stroke={V.soil} strokeWidth={46} fill="none" strokeLinecap="round" />
						<path d={`M ${d * 196} -430 Q ${d * 278} -280 ${d * 250} -80`} stroke={V.soilSh} strokeWidth={12} fill="none" />
						{[-360, -280, -200, -130].map((yy, i) => (
							<path key={yy} d={`M ${d * (226 + (i % 2) * 14)} ${yy} l ${d * (20 + i * 4)} ${10 + i * 3} l ${d * 6} 14`} stroke={V.root} strokeWidth={6} fill="none" strokeLinecap="round" />
						))}
						{/* root fingers, branching and twitching */}
						{[-24, -8, 8, 24].map((f, i) => {
							const tw = Math.sin(t * 2 + i + d) * 6;
							return (
								<g key={f}>
									<path d={`M ${d * 236 + f} -64 q ${f * 0.4 + tw} 30 ${f * 0.9} 66 q ${tw} 14 ${f * 0.3 + d * 6} 28`} stroke={OL} strokeWidth={14} fill="none" strokeLinecap="round" />
									<path d={`M ${d * 236 + f} -64 q ${f * 0.4 + tw} 30 ${f * 0.9} 66 q ${tw} 14 ${f * 0.3 + d * 6} 28`} stroke={V.root} strokeWidth={8} fill="none" strokeLinecap="round" />
								</g>
							);
						})}
					</g>
				);
			})}
			{/* soil crumbs falling from the body */}
			{Array.from({length: 10}).map((_, i) => {
				const p = (t * (0.6 + rnd(i) * 0.5) + rnd(i + 3)) % 1;
				const cx = -180 + rnd(i + 20) * 360;
				const cy = -420 + rnd(i + 30) * 200 + p * 420;
				return <rect key={i} x={cx} y={cy} width={6 + (i % 3) * 3} height={5 + (i % 2) * 3} fill={V.soilSh} opacity={1 - p} transform={`rotate(${p * 200} ${cx} ${cy})`} />;
			})}
			{/* earthen hood the face is sunk into */}
			<g transform={`translate(0 ${-560 + st})`}>
				<path d="M -170 80 Q -190 -150 -60 -190 Q 0 -206 60 -190 Q 190 -150 170 80 Z" fill={V.soil} stroke={OL} strokeWidth={7} />
				<path d="M 60 -190 Q 190 -150 170 80 L 120 80 Q 150 -110 60 -190 Z" fill={V.soilSh} />
				{[[-130, -90], [130, -60], [-90, -160], [70, -170], [-150, 20]].map(([a, b], i) => (
					<path key={i} d={`M ${a} ${b} q ${i % 2 ? -18 : 18} -22 ${i % 2 ? -6 : 6} -40`} stroke={V.root} strokeWidth={6} fill="none" strokeLinecap="round" />
				))}
				<path d="M -80 -186 q 20 -26 50 -14 q 10 -20 40 -6" fill={V.moss} stroke={OL} strokeWidth={3} />
			</g>
			{/* iron face */}
			<g transform={`translate(0 ${-560 + st})`}>
				<path d="M -116 -126 L 116 -126 L 126 64 Q 0 116 -126 64 Z" fill={V.iron} stroke={OL} strokeWidth={7} />
				<path d="M 60 -126 L 116 -126 L 126 64 Q 90 84 60 92 Q 86 -20 60 -126 Z" fill={V.ironSh} opacity={0.85} />
				<path d="M -110 -116 L -118 56" stroke={V.ironHi} strokeWidth={4} opacity={0.7} />
				{/* forged seams, rivets, rust */}
				<path d="M -116 -60 L 116 -60" stroke={V.ironSh} strokeWidth={5} />
				<path d="M 0 -126 L 0 -60" stroke={V.ironSh} strokeWidth={4} />
				{[-100, -60, -20, 20, 60, 100].map((d) => (
					<g key={d}>
						<circle cx={d} cy={-108} r={7} fill={V.ironSh} stroke={OL} strokeWidth={2} />
						<circle cx={d - 2} cy={-110} r={2.5} fill={V.ironHi} />
					</g>
				))}
				{[[-96, 20, 16], [86, -30, 12], [-30, 60, 18], [40, -90, 10]].map(([a, b, r], i) => (
					<ellipse key={i} cx={a} cy={b} rx={r} ry={r * 0.6} fill={V.rust} opacity={0.6} />
				))}
				{/* iron nose ridge and slit mouth */}
				<path d="M -10 -40 L 0 20 L 10 -40" stroke={V.ironSh} strokeWidth={5} fill="none" />
				<path d="M -64 54 L 64 54" stroke="#1e1e24" strokeWidth={12} strokeLinecap="round" />
				<path d="M -60 48 L 60 48" stroke={V.ironHi} strokeWidth={2} opacity={0.5} />
				{/* eyes under the lids */}
				{[-52, 52].map((d) => (
					<g key={d}>
						<ellipse cx={d} cy={-28} rx={36} ry={24} fill="#140c0a" stroke={OL} strokeWidth={4} />
						<circle cx={d} cy={-28} r={48} fill="#ff6a2a" opacity={eyes * 0.25} />
						<ellipse cx={d} cy={-28} rx={20} ry={16} fill="#ff6a2a" opacity={eyes} />
						<ellipse cx={d} cy={-28} rx={5} ry={14} fill="#2a0a04" opacity={eyes} />
						<circle cx={d - 8} cy={-34} r={4} fill="#ffe0a0" opacity={eyes} />
					</g>
				))}
				{/* enormous eyelids hanging to the ground */}
				{[-52, 52].map((d) => {
					const bot = -20 + lidLen * 580 + st * 0.5;
					const mid = -40 + lidLen * 300;
					const w = 56 + lidLen * 30;
					const sway = Math.sin(t * 1.3 + d) * 8 * lidLen;
					return (
						<g key={'l' + d}>
							<path d={`M ${d - 46} -54 C ${d - w - 20} ${mid - 60} ${d - w + 10 + sway} ${mid + 80} ${d - 18 + sway} ${bot} Q ${d + sway} ${bot + 18} ${d + 18 + sway} ${bot} C ${d + w - 10 + sway} ${mid + 80} ${d + w + 20} ${mid - 60} ${d + 46} -54 Q ${d} -64 ${d - 46} -54 Z`} fill={V.lid} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
							<path d={`M ${d + 24} -48 C ${d + w + 6} ${mid - 50} ${d + w - 14 + sway} ${mid + 80} ${d + 10 + sway} ${bot - 6}`} stroke={V.lidSh} strokeWidth={16} fill="none" opacity={0.8} />
							<path d={`M ${d - 30} -40 C ${d - w} ${mid - 50} ${d - w + 16 + sway} ${mid + 60} ${d - 12 + sway} ${bot - 20}`} stroke="#b08e76" strokeWidth={4} fill="none" opacity={0.6} />
							{/* wrinkles/folds */}
							{lidLen > 0.15 &&
								[0.15, 0.3, 0.45, 0.6, 0.75, 0.88].map((k, i) => {
									const yy = -54 + (bot + 54) * k;
									const ww = w * (1 - Math.abs(k - 0.45) * 0.8);
									return <path key={i} d={`M ${d - ww * 0.7 + sway * k} ${yy} q ${ww * 0.7} ${10 + (i % 2) * 6} ${ww * 1.4} 0`} stroke={V.lidSh} strokeWidth={3.5} fill="none" />;
								})}
							{/* soil stuck to the hem of the lids */}
							{lidLen > 0.5 && <path d={`M ${d - 26 + sway} ${bot - 24} q 26 30 52 0 q -26 46 -52 0 Z`} fill={V.soilSh} opacity={0.9} />}
							{[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => (
								<path key={'la' + k} d={`M ${d + sway + k * 5} ${bot + 6 - Math.abs(k) * 2} l ${k * 2} ${lidLen > 0.5 ? 16 : 10}`} stroke="#1a1210" strokeWidth={3} strokeLinecap="round" />
							))}
							{lidLen < 0.5 && <path d={`M ${d - 40} ${bot - 2} q 40 18 80 0`} stroke="#2a1e16" strokeWidth={5} fill="none" />}
						</g>
					);
				})}
				{/* bristle eyebrows like dry grass */}
				{[-52, 52].map((d) => (
					<g key={'b' + d}>
						{[-30, -18, -6, 6, 18, 30].map((k, i) => (
							<path key={k} d={`M ${d + k} -62 l ${k * 0.3 + (i % 2 ? 4 : -4)} -24`} stroke="#3a2c1c" strokeWidth={4} strokeLinecap="round" />
						))}
					</g>
				))}
			</g>
		</g>
	);
};
