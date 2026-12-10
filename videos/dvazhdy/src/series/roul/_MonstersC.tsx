import React from 'react';
import {OL, kf} from '../antarctica/KidRig';
/** Count Orlok, «Nosferatu» (1922, public domain): bald, rat teeth, pointed ears, long claws, hunched. origin = feet */
export const Orlok: React.FC<{x: number; y: number; s?: number; t: number; wave?: number; claws?: number; sit?: boolean; grin?: number; rot?: number}> = ({x, y, s = 1, t, wave = 0, claws = 0, sit, grin = 0, rot = 0}) => {
	const br = Math.sin(t * 1.6) * 3;
	const wv = wave ? Math.sin(t * 7) * 30 * wave : 0;
	const arm = (side: number, up: number) => {
		const a = side < 0 ? 160 - up : 20 + up;
		const r = (a * Math.PI) / 180;
		const sx = side * 70;
		const ex = sx + Math.cos(r) * 150;
		const ey = -440 + Math.sin(r) * -150 * (up > 40 ? 1 : -1) * (up > 40 ? 1 : 1);
		return {sx, ex, ey};
	};
	const L = arm(-1, 20 + claws * 60);
	const Rr = arm(1, 20 + claws * 60 + wave * 110 + wv);
	const fingers = (hx: number, hy: number, dir: number) => (
		<g>
			{[-24, -8, 8, 24].map((d, i) => (
				<path key={i} d={`M ${hx} ${hy} q ${dir * 20} ${d - 30} ${dir * (46 + (i % 2) * 12)} ${d - 70}`} stroke="#1a1410" strokeWidth={14} fill="none" strokeLinecap="round" />
			))}
			{[-24, -8, 8, 24].map((d, i) => (
				<path key={'f' + i} d={`M ${hx} ${hy} q ${dir * 20} ${d - 30} ${dir * (46 + (i % 2) * 12)} ${d - 70}`} stroke="#d8dcc4" strokeWidth={8} fill="none" strokeLinecap="round" />
			))}
		</g>
	);
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{/* legs */}
			{sit ? (
				<g>
					{[-34, 34].map((d) => (
						<g key={d}>
							<rect x={d - 15} y={-30} width={30} height={190} fill="#14121a" stroke={OL} strokeWidth={4} transform={`rotate(${d < 0 ? 4 : -4 + Math.sin(t * 2) * 3} ${d} -30)`} />
							<ellipse cx={d} cy={-24} rx={30} ry={18} fill="#22202a" stroke={OL} strokeWidth={4} />
						</g>
					))}
				</g>
			) : (
				<g>
					<rect x={-40} y={-230} width={26} height={230} fill="#14121a" stroke={OL} strokeWidth={4} />
					<rect x={14} y={-230} width={26} height={230} fill="#14121a" stroke={OL} strokeWidth={4} />
					<path d="M -48 0 L -6 0 L -10 -16 L -44 -16 Z M 10 0 L 60 0 L 40 -16 L 12 -16 Z" fill="#0c0a10" />
				</g>
			)}
			{/* coat */}
			<g transform={`translate(0 ${br + (sit ? 170 : 0)})`}>
				<path d={`M -70 -470 Q -90 -300 ${sit ? -60 : -95} ${sit ? -200 : -150} L ${sit ? 70 : 95} ${sit ? -200 : -150} Q 90 -300 70 -470 Q 0 -500 -70 -470 Z`} fill="#22202a" stroke={OL} strokeWidth={6} />
				{[-400, -340, -280, -220].map((yy) => (
					<circle key={yy} cx={0} cy={yy} r={7} fill="#4a4652" />
				))}
				<path d="M -70 -470 L 0 -420 L 70 -470" stroke="#3a3842" strokeWidth={8} fill="none" />
				{/* arms */}
				{[L, Rr].map((A, i) => (
					<g key={i}>
						<line x1={A.sx} y1={-450} x2={A.ex} y2={A.ey} stroke={OL} strokeWidth={34} strokeLinecap="round" />
						<line x1={A.sx} y1={-450} x2={A.ex} y2={A.ey} stroke="#22202a" strokeWidth={24} strokeLinecap="round" />
						{fingers(A.ex, A.ey, i ? 1 : -1)}
					</g>
				))}
				{/* hunched neck + head */}
				<g transform={`translate(20 -480) rotate(${12 + Math.sin(t * 0.9) * 3})`}>
					<rect x={-16} y={-40} width={32} height={50} fill="#c8ccb4" stroke={OL} strokeWidth={5} />
					<path d="M -70 -120 Q -78 -250 0 -262 Q 78 -250 70 -120 Q 60 -40 0 -30 Q -60 -40 -70 -120 Z" fill="#d8dcc4" stroke={OL} strokeWidth={6} />
					{/* pointed ears */}
					<path d="M -68 -150 L -128 -210 L -70 -110 Z" fill="#d0d4bc" stroke={OL} strokeWidth={5} />
					<path d="M 68 -150 L 128 -210 L 70 -110 Z" fill="#d0d4bc" stroke={OL} strokeWidth={5} />
					{/* sunken eyes */}
					{[-28, 28].map((d) => (
						<g key={d}>
							<ellipse cx={d} cy={-150} rx={22} ry={16} fill="#3a3a30" />
							<circle cx={d} cy={-150} r={7} fill="#fff4b0" />
							<path d={`M ${d - 24} -172 L ${d + 20} ${d < 0 ? -164 : -180}`} stroke="#1a1410" strokeWidth={8} strokeLinecap="round" />
						</g>
					))}
					<path d="M 0 -150 Q 14 -110 6 -96 L -6 -100" stroke={OL} strokeWidth={5} fill="#c8ccb4" />
					{/* mouth with two rat incisors */}
					<path d={`M -26 ${-76 - grin * 6} Q 0 ${-66 + grin * 6} 26 ${-76 - grin * 6}`} stroke={OL} strokeWidth={5} fill="#3a1a1a" />
					<rect x={-10} y={-78} width={9} height={24} rx={2} fill="#f2ecd8" stroke={OL} strokeWidth={3} />
					<rect x={2} y={-78} width={9} height={24} rx={2} fill="#f2ecd8" stroke={OL} strokeWidth={3} />
				</g>
			</g>
		</g>
	);
};
/** SCP-096 (SCP Wiki, CC BY-SA 3.0) — own drawing from the text: tall, emaciated, pale, long arms. */
export const S096: React.FC<{x: number; y: number; s?: number; t: number; rage?: number; cover?: number; rot?: number}> = ({x, y, s = 1, t, rage = 0, cover = 1, rot = 0}) => {
	const sh = rage ? Math.sin(t * 40) * 3 * rage : 0;
	const skin = '#e8e4dc';
	const armUp = cover;
	const limb = (x1: number, y1: number, x2: number, y2: number, w = 22) => (
		<g>
			<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={OL} strokeWidth={w + 10} strokeLinecap="round" />
			<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={skin} strokeWidth={w} strokeLinecap="round" />
		</g>
	);
	const hx = sh;
	const hy = -720;
	const elbowL: [number, number] = [kf(armUp, [[0, -150], [1, -120]]), kf(armUp, [[0, -420], [1, -560]])];
	const elbowR: [number, number] = [kf(armUp, [[0, 150], [1, 120]]), kf(armUp, [[0, -420], [1, -560]])];
	const handL: [number, number] = [kf(armUp, [[0, -260 - rage * 60], [1, -30]]), kf(armUp, [[0, -250 - rage * 200], [1, hy]])];
	const handR: [number, number] = [kf(armUp, [[0, 260 + rage * 60], [1, 30]]), kf(armUp, [[0, -250 - rage * 200], [1, hy]])];
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{limb(-30, -330, -60, -160, 26)}
			{limb(-60, -160, -50, 0, 22)}
			{limb(30, -330, 60, -160, 26)}
			{limb(60, -160, 50, 0, 22)}
			{/* torso: ribs */}
			<path d="M -70 -640 Q -80 -480 -46 -330 L 46 -330 Q 80 -480 70 -640 Q 0 -670 -70 -640 Z" fill={skin} stroke={OL} strokeWidth={6} />
			{[0, 1, 2, 3].map((i) => (
				<path key={i} d={`M -50 ${-590 + i * 50} q 50 20 100 0`} stroke="#b8b2a6" strokeWidth={4} fill="none" />
			))}
			<rect x={-40} y={-350} width={80} height={40} fill="#c8c0b0" stroke={OL} strokeWidth={4} />
			{/* head */}
			<g transform={`translate(${hx} 0)`}>
				<rect x={-12} y={-680} width={24} height={50} fill={skin} stroke={OL} strokeWidth={4} />
				<ellipse cx={0} cy={hy} rx={46 + rage * 6} ry={56 + rage * 10} fill={skin} stroke={OL} strokeWidth={6} />
				{[-16, 16].map((d) => (
					<ellipse key={d} cx={d} cy={hy - 14} rx={9} ry={12} fill="#2a2420" />
				))}
				{rage > 0 ? (
					<ellipse cx={0} cy={hy + 28} rx={22 + rage * 14} ry={14 + rage * 40} fill="#2a0c0c" stroke={OL} strokeWidth={4} />
				) : (
					<path d={`M -16 ${hy + 26} q 16 8 32 0`} stroke={OL} strokeWidth={4} fill="none" />
				)}
			</g>
			{/* arms (over the face when covering) */}
			{limb(-66, -620, elbowL[0], elbowL[1], 20)}
			{limb(elbowL[0], elbowL[1], handL[0], handL[1], 18)}
			{limb(66, -620, elbowR[0], elbowR[1], 20)}
			{limb(elbowR[0], elbowR[1], handR[0], handR[1], 18)}
			{[handL, handR].map(([a, b], i) => (
				<g key={i}>
					<ellipse cx={a} cy={b} rx={30} ry={38} fill={skin} stroke={OL} strokeWidth={5} />
					{[-18, -6, 6, 18].map((d) => (
						<line key={d} x1={a + d} y1={b - 20} x2={a + d * 1.2} y2={b - 60} stroke={skin} strokeWidth={9} strokeLinecap="round" />
					))}
				</g>
			))}
		</g>
	);
};
/** Viy (East Slavic folklore, Gogol 1835): squat, earthy, iron face, eyelids to the ground. */
export const Viy: React.FC<{x: number; y: number; s?: number; t: number; lids?: number; alpha?: number; eyes?: number}> = ({x, y, s = 1, t, lids = 0, alpha = 1, eyes = 0}) => {
	const st = Math.sin(t * 1.1) * 4;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`} opacity={alpha}>
			{/* stumpy legs, roots */}
			{[-80, 80].map((d) => (
				<g key={d}>
					<path d={`M ${d - 40} -160 L ${d + 40} -160 L ${d + 50} 0 L ${d - 50} 0 Z`} fill="#4a3a2c" stroke={OL} strokeWidth={6} />
					{[-30, 0, 30].map((r) => (
						<path key={r} d={`M ${d + r} 0 q ${r} 20 ${r * 2} 10`} stroke="#3a2c20" strokeWidth={8} fill="none" />
					))}
				</g>
			))}
			{/* body */}
			<path d={`M -190 -170 Q -220 -420 -120 -520 L 120 -520 Q 220 -420 190 -170 Q 0 -130 -190 -170 Z`} fill="#5a4a38" stroke={OL} strokeWidth={7} transform={`translate(0 ${st})`} />
			{[[-120, -300], [60, -380], [130, -240], [-40, -230], [-150, -420]].map(([a, b], i) => (
				<ellipse key={i} cx={a} cy={b + st} rx={30} ry={18} fill="#3e3226" />
			))}
			{[[-170, -340], [170, -330]].map(([a, b], i) => (
				<path key={'r' + i} d={`M ${a} ${b} q ${i ? 40 : -40} 60 ${i ? 20 : -20} 140`} stroke="#3a2c20" strokeWidth={10} fill="none" />
			))}
			{/* long arms */}
			{[-1, 1].map((d) => (
				<g key={d} transform={`rotate(${d * (6 + Math.sin(t * 0.8 + d) * 4)} ${d * 180} -440)`}>
					<path d={`M ${d * 180} -440 Q ${d * 260} -260 ${d * 230} -60`} stroke={OL} strokeWidth={56} fill="none" strokeLinecap="round" />
					<path d={`M ${d * 180} -440 Q ${d * 260} -260 ${d * 230} -60`} stroke="#5a4a38" strokeWidth={42} fill="none" strokeLinecap="round" />
					{[-16, 0, 16].map((f) => (
						<path key={f} d={`M ${d * 230 + f} -60 l ${f * 0.6} 46`} stroke="#2a2018" strokeWidth={12} strokeLinecap="round" />
					))}
				</g>
			))}
			{/* iron face */}
			<g transform={`translate(0 ${-560 + st})`}>
				<path d="M -110 -120 L 110 -120 L 120 60 Q 0 110 -120 60 Z" fill="#6a6a72" stroke={OL} strokeWidth={7} />
				{[-90, 90].map((d) => (
					<circle key={d} cx={d} cy={-96} r={8} fill="#4a4a52" />
				))}
				<path d="M -60 50 L 60 50" stroke="#2a2a30" strokeWidth={10} />
				{/* eyes under the lids */}
				{[-50, 50].map((d) => (
					<g key={d}>
						<ellipse cx={d} cy={-30} rx={34} ry={22} fill="#1a1010" />
						<circle cx={d} cy={-30} r={12} fill="#ff6a2a" opacity={eyes} />
						<circle cx={d} cy={-30} r={40} fill="#ff6a2a" opacity={eyes * 0.3} />
					</g>
				))}
				{/* huge eyelids that hang to the ground */}
				{[-50, 50].map((d) => (
					<path key={'l' + d} d={`M ${d - 44} -52 Q ${d - 54} ${kf(lids, [[0, 400], [1, -10]])} ${d} ${kf(lids, [[0, 560 + st], [1, -20]])} Q ${d + 54} ${kf(lids, [[0, 400], [1, -10]])} ${d + 44} -52 Z`} fill="#7a6450" stroke={OL} strokeWidth={6} />
				))}
			</g>
		</g>
	);
};
