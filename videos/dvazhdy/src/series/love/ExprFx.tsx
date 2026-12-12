import React from 'react';

/* Shared expression kit for GirlBust / BoyBust (study of the author's reference webcomic, 6 episodes, 2026-12-12).
   Head-local units: origin between the eyes, eye centres ±123, face half-width ≈ 290, crown ≈ −700, chin ≈ 320.
   SpecialEye replaces the normal eye; Fx draws the manga marks around and over the head. */

const INK = '#1e1513';

export type EyeKind = 'glass' | 'dot' | 'heart' | 'star' | 'shut';
export type FxKind =
	| 'vein' | 'sweat' | 'gloom' | 'tint' | 'sparkle' | 'hearts' | 'stress' | 'z'
	| 'tears' | 'drop' | 'teary' | 'stareyes' | 'blue' | 'steam' | 'q' | 'ex';

export const heartPath = (x: number, y: number, r: number) =>
	`M ${x} ${y + r * 0.9} C ${x - r * 1.5} ${y - r * 0.1} ${x - r * 0.9} ${y - r * 1.25} ${x} ${y - r * 0.45} C ${x + r * 0.9} ${y - r * 1.25} ${x + r * 1.5} ${y - r * 0.1} ${x} ${y + r * 0.9} Z`;
const star4 = (x: number, y: number, r: number) =>
	`M ${x} ${y - r} Q ${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q ${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q ${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q ${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r} Z`;

/** eye replacement. cx = eye centre x, cy = eye centre y; iris colours come from the rig */
export const SpecialEye: React.FC<{kind: EyeKind; cx: number; cy: number; side: -1 | 1; look: number; iris: string; irisDk: string; blink: number; t: number}> = ({kind, cx, cy, side, look, iris, irisDk, blink, t}) => {
	if (blink > 0.5 && kind !== 'shut' && kind !== 'heart') {
		return <path d={`M ${cx - 86} ${cy + 6} Q ${cx} ${cy + 40} ${cx + 86} ${cy + 6}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />;
	}
	if (kind === 'shut') {
		// calm closed eye: soft downward arc with a lash at the outer end (dreamy, proud, crying, kiss)
		return (
			<g stroke={INK} strokeLinecap="round" fill="none">
				<path d={`M ${cx - 88} ${cy - 4} Q ${cx} ${cy + 46} ${cx + 88} ${cy - 4}`} strokeWidth={24} />
				<path d={`M ${cx + side * 84} ${cy - 2} l ${side * 30} -22`} strokeWidth={16} />
			</g>
		);
	}
	if (kind === 'glass' || kind === 'dot') {
		/* reference shock eye: big white disc, very thick ink ring (heavier on top), lash prongs at the outer top,
		   coloured iris ≈ 40 % of the disc with a dark ring, pupil and highlight. 'dot' (stunned): same disc, tiny dark iris */
		const R = 100;
		const dot = kind === 'dot';
		const ir = dot ? 22 : 48;
		const px = cx + look * 14 - side * (dot ? 0 : 6);
		const py = cy + (dot ? 0 : 8);
		const sh = dot ? 0 : Math.sin(t * 40) * 2.5;
		return (
			<g transform={`translate(${sh} 0)`}>
				<circle cx={cx} cy={cy} r={R} fill="#fff" />
				{dot ? (
					<g>
						<circle cx={px} cy={py} r={ir} fill={INK} />
						<circle cx={px - 7} cy={py - 8} r={6} fill="#fff" />
					</g>
				) : (
					<g>
						<circle cx={px} cy={py} r={ir} fill={iris} stroke={irisDk} strokeWidth={8} />
						<circle cx={px} cy={py + 2} r={ir * 0.45} fill={irisDk} />
						<circle cx={px - ir * 0.36} cy={py - ir * 0.38} r={ir * 0.28} fill="#fff" />
						<circle cx={px + ir * 0.4} cy={py + ir * 0.42} r={ir * 0.12} fill="#fff" />
					</g>
				)}
				<circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={24} />
				<path d={`M ${cx - R * 0.92} ${cy - R * 0.38} A ${R} ${R} 0 0 1 ${cx + R * 0.92} ${cy - R * 0.38}`} stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
				<g stroke={INK} strokeWidth={14} strokeLinecap="round">
					<line x1={cx + side * R * 0.78} y1={cy - R * 0.66} x2={cx + side * (R + 34)} y2={cy - R * 0.9} />
					<line x1={cx + side * R * 0.94} y1={cy - R * 0.36} x2={cx + side * (R + 38)} y2={cy - R * 0.46} />
				</g>
			</g>
		);
	}
	if (kind === 'heart') {
		const k = 1 + Math.sin(t * 9) * 0.08;
		return (
			<g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>
				<path d={heartPath(cx, cy + 6, 92)} fill="#ef3f62" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
				<path d={heartPath(cx, cy + 10, 56)} fill="#ff7a92" />
				<ellipse cx={cx - 40} cy={cy - 40} rx={22} ry={14} fill="#fff" transform={`rotate(-30 ${cx - 40} ${cy - 40})`} />
			</g>
		);
	}
	// star: huge glossy iris with four-point sparkles
	const ix = cx + look * 16;
	return (
		<g>
			<ellipse cx={cx} cy={cy} rx={92} ry={100} fill="#fff" stroke={INK} strokeWidth={12} />
			<ellipse cx={ix} cy={cy + 8} rx={74} ry={84} fill={iris} stroke={irisDk} strokeWidth={8} />
			<ellipse cx={ix} cy={cy - 20} rx={60} ry={40} fill={irisDk} opacity={0.5} />
			<path d={`M ${cx - 92} ${cy - 20} Q ${cx} ${cy - 136} ${cx + 92} ${cy - 20}`} stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" />
			<path d={star4(ix - 26, cy - 22, 40 + Math.sin(t * 7) * 6)} fill="#fff" />
			<path d={star4(ix + 30, cy + 34, 22)} fill="#fff" />
			<circle cx={ix + 34} cy={cy - 40} r={8} fill="#fff" />
		</g>
	);
};

/** marks; face = the rig's face path (for the tint), ey = eye-centre y */
export const Fx: React.FC<{fx: FxKind[]; t: number; face: string; ey: number; id: string}> = ({fx, t, face, ey, id}) => {
	const has = (k: FxKind) => fx.includes(k);
	const out: React.ReactNode[] = [];
	if (has('tint') || has('blue')) {
		const col = has('blue') ? '#5a6aa8' : '#6e6a86';
		out.push(
			<g key="tint">
				<clipPath id={`${id}tf`}><path d={face} /></clipPath>
				<g clipPath={`url(#${id}tf)`}>
					<rect x={-320} y={-260} width={640} height={600} fill={col} opacity={0.42} />
					{has('blue') && [-180, -120, -60, 60, 120, 180].map((x) => <line key={x} x1={x} y1={-60} x2={x} y2={60} stroke="#3c4a8a" strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
				</g>
			</g>,
		);
	}
	if (has('gloom')) {
		out.push(
			<g key="gloom">
				<defs>
					<linearGradient id={`${id}gl`} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#1e1438" stopOpacity={0.8} />
						<stop offset="0.7" stopColor="#2a1e52" stopOpacity={0.45} />
						<stop offset="1" stopColor="#2a1e52" stopOpacity={0} />
					</linearGradient>
				</defs>
				<clipPath id={`${id}gc`}><path d="M -300 -330 C -306 -570 -190 -704 0 -704 C 190 -704 306 -570 300 -330 L 290 60 L -290 60 Z" /></clipPath>
				<g clipPath={`url(#${id}gc)`}>
					<rect x={-320} y={-720} width={640} height={790} fill={`url(#${id}gl)`} />
					{[-225, -150, -75, 0, 75, 150, 225].map((x, i) => (
						<line key={x} x1={x} y1={-600 + (i % 2) * 40} x2={x} y2={-160 - (i % 3) * 40} stroke="#b6a6ee" strokeWidth={10} strokeLinecap="round" opacity={0.75} />
					))}
				</g>
			</g>,
		);
	}
	if (has('tears')) {
		// streams from the lower lids down the cheeks
		const w = Math.sin(t * 6) * 6;
		out.push(
			<g key="tears" fill="#9ad8f6" stroke={INK} strokeWidth={7} strokeLinejoin="round">
				{[-1, 1].map((d) => (
					<g key={d}>
						<path d={`M ${d * 84} ${ey + 30} C ${d * 70 + w} ${ey + 110} ${d * 104 - w} ${ey + 170} ${d * 92 + w} ${ey + 250} Q ${d * 96} ${ey + 300} ${d * 124} ${ey + 300} Q ${d * 150} ${ey + 296} ${d * 146 - w} ${ey + 250} C ${d * 156 + w} ${ey + 170} ${d * 130 - w} ${ey + 110} ${d * 164} ${ey + 30} Z`} />
						<path d={`M ${d * 112} ${ey + 70} Q ${d * 104 + w} ${ey + 160} ${d * 116} ${ey + 240}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
					</g>
				))}
			</g>,
		);
	}
	if (has('teary')) {
		// welled-up water in the lower part of both eyes, plus a glossy line
		out.push(
			<g key="teary">
				{[-1, 1].map((d) => (
					<g key={d}>
						<path d={`M ${d * 123 - 76} ${ey + 22} Q ${d * 123} ${ey + 4 + Math.sin(t * 5 + d) * 4} ${d * 123 + 76} ${ey + 22} Q ${d * 123 + 60} ${ey + 70} ${d * 123} ${ey + 74} Q ${d * 123 - 60} ${ey + 70} ${d * 123 - 76} ${ey + 22} Z`} fill="#bfe8fb" opacity={0.75} />
						<path d={`M ${d * 123 - 50} ${ey + 30} Q ${d * 123} ${ey + 20} ${d * 123 + 50} ${ey + 30}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
					</g>
				))}
				<path d={`M 200 ${ey + 70} q -18 48 0 70 q 18 -22 0 -70 Z`} fill="#9ad8f6" stroke={INK} strokeWidth={6} />
			</g>,
		);
	}
	if (has('drop')) {
		const k = (t * 0.8) % 1;
		out.push(<path key="drop" d={`M -230 ${ey + 20 + k * 80} q -18 48 0 70 q 18 -22 0 -70 Z`} fill="#9ad8f6" stroke={INK} strokeWidth={7} opacity={1 - k * 0.6} />);
	}
	if (has('stareyes')) {
		out.push(
			<g key="se" fill="#fff">
				{[-1, 1].map((d) => <path key={d} d={star4(d * 123 - 20, ey - 20, 34 + Math.sin(t * 7 + d) * 6)} />)}
			</g>,
		);
	}
	if (has('sweat')) {
		const k = Math.sin(t * 3) * 6;
		out.push(
			<g key="sweat" transform={`translate(0 ${k})`}>
				<path d="M 340 -500 q 36 62 0 96 q -36 -34 0 -96 Z" fill="#8ccaf2" stroke={INK} strokeWidth={8} />
				<ellipse cx={330} cy={-432} rx={7} ry={12} fill="#fff" />
			</g>,
		);
	}
	if (has('vein')) {
		const k = 1 + Math.abs(Math.sin(t * 6)) * 0.12;
		out.push(
			<g key="vein" transform={`translate(360 -640) scale(${k})`} stroke="#e0485e" strokeWidth={14} strokeLinecap="round" fill="none">
				<path d="M -44 -8 q 30 0 30 -30 M 8 -40 q 0 30 30 30 M 40 12 q -30 0 -30 30 M -12 44 q 0 -30 -30 -30" />
			</g>,
		);
	}
	if (has('sparkle')) {
		const P: [number, number, number][] = [[-430, -520, 46], [440, -330, 38], [-400, 60, 30], [420, 160, 44], [300, -700, 26]];
		out.push(
			<g key="sp">
				{P.map(([x, y, r], i) => (
					<path key={i} d={star4(x, y, r * (0.75 + 0.25 * Math.sin(t * 5 + i * 1.7)))} fill="#fff4b0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
				))}
			</g>,
		);
	}
	if (has('hearts')) {
		const P: [number, number, number][] = [[-420, -420, 40], [430, -560, 52], [400, 60, 34]];
		out.push(
			<g key="hs">
				{P.map(([x, y, r], i) => {
					const k = (t * 0.5 + i * 0.33) % 1;
					return <path key={i} d={heartPath(x + Math.sin(t * 3 + i) * 12, y - k * 120, r)} fill="#f2607a" stroke={INK} strokeWidth={8} opacity={k < 0.85 ? 1 : (1 - k) / 0.15} />;
				})}
			</g>,
		);
	}
	if (has('stress')) {
		// short shock lines around the head
		const A = [-150, -120, -60, -30, 200, 230, 310, 340];
		const j = Math.sin(t * 30) * 6;
		out.push(
			<g key="st" stroke={INK} strokeWidth={14} strokeLinecap="round">
				{A.map((a) => {
					const r = (a * Math.PI) / 180;
					const r1 = 500 + j, r2 = 590 + j;
					return <line key={a} x1={Math.cos(r) * r1} y1={-260 + Math.sin(r) * r1} x2={Math.cos(r) * r2} y2={-260 + Math.sin(r) * r2} />;
				})}
			</g>,
		);
	}
	if (has('steam')) {
		const k = (t * 1.2) % 1;
		out.push(
			<g key="stm" fill="#fff" stroke={INK} strokeWidth={8} opacity={1 - k}>
				{[-1, 1].map((d) => <path key={d} d={`M ${d * 400} ${-560 - k * 80} c ${d * 40} -20 ${d * 80} 10 ${d * 60} 40 c ${d * 30} 20 ${d * -10} 60 ${d * -50} 40 c ${d * -40} 10 ${d * -50} -60 ${d * -10} -80 Z`} />)}
			</g>,
		);
	}
	if (has('z')) {
		out.push(
			<g key="z" fontFamily="Arial Black, Arial" fontWeight={900} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
				{[0, 1, 2].map((i) => {
					const k = (t * 0.6 + i / 3) % 1;
					return <text key={i} x={330 + k * 120} y={-520 - k * 220} fontSize={70 + k * 50} opacity={k < 0.8 ? 1 : (1 - k) / 0.2}>Z</text>;
				})}
			</g>,
		);
	}
	if (has('q') || has('ex')) {
		const k = 1 + Math.sin(t * 8) * 0.06;
		out.push(
			<text key="q" x={390} y={-560} fontSize={170 * k} fontFamily="Arial Black, Arial" fontWeight={900} fill={has('ex') ? '#f2c230' : '#fff'} stroke={INK} strokeWidth={12} paintOrder="stroke" transform={`rotate(12 390 -620)`}>
				{has('ex') ? '!' : '?'}
			</text>,
		);
	}
	return <g>{out}</g>;
};
