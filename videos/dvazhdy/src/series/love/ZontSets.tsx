import React from 'react';

/* «Один зонт», серия 1: places and props. Flat 2D, every wall faces the camera, pastel fills,
   warm dark outline, many small details. Ground line y = 1600 unless noted. */

export const OL = '#2a1c18';
const LW = 6;
const W = 1080, H = 1920;
export const GY = 1600;
const F = 'RobotoCond, Roboto Condensed, sans-serif';
export const HEART = 'M 0 10 C -26 -10 -22 -30 -10 -30 C -4 -30 0 -24 0 -20 C 0 -24 4 -30 10 -30 C 22 -30 26 -10 0 10 Z';
export const STAR = 'M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 23 L 0 12 L -17 23 L -11 4 L -26 -8 L -7 -8 Z';

export const R: React.FC<{x: number; y: number; w: number; h: number; f: string; r?: number; sw?: number; op?: number; s?: string}> = ({x, y, w, h, f, r = 0, sw = LW, op = 1, s = OL}) => (
	<rect x={x} y={y} width={w} height={h} rx={r} fill={f} stroke={sw ? s : 'none'} strokeWidth={sw} opacity={op} />
);
export const Tx: React.FC<{x: number; y: number; s: number; c?: string; a?: 'start' | 'middle' | 'end'; children: React.ReactNode; rot?: number; op?: number}> = ({x, y, s, c = OL, a = 'middle', children, rot = 0, op = 1}) => (
	<text x={x} y={y} fontFamily={F} fontWeight={700} fontSize={s} fill={c} textAnchor={a} opacity={op} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
);
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/* ---------- weather ---------- */
export const Rain: React.FC<{t: number; k?: number; n?: number; c?: string}> = ({t, k = 1, n = 90, c = '#e8f0ff'}) => (
	<g opacity={0.55 * k}>
		{Array.from({length: n}).map((_, i) => {
			const sp = 1500 + rnd(i) * 700;
			const x0 = rnd(i + 9) * 1300 - 110;
			const y = ((rnd(i + 3) * 2400 + t * sp) % 2400) - 300;
			const x = x0 - (y + 300) * 0.12;
			return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 70} stroke={c} strokeWidth={3 + rnd(i + 5) * 2} strokeLinecap="round" />;
		})}
	</g>
);
/* puddle with rings, drawn on the ground */
export const Puddle: React.FC<{x: number; y: number; w: number; t: number; c?: string}> = ({x, y, w, t, c = '#9cb4d0'}) => (
	<g>
		<ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill={c} stroke={OL} strokeWidth={5} />
		<ellipse cx={x - w * 0.25} cy={y - w * 0.03} rx={w * 0.4} ry={w * 0.04} fill="#d8e6f6" opacity={0.7} />
		{[0, 1, 2, 3].map((i) => {
			const ph = ((t * 0.9 + i * 0.27 + rnd(i)) % 1);
			const cx = x + (rnd(i + 2) - 0.5) * w * 1.4;
			return <ellipse key={i} cx={cx} cy={y + (rnd(i + 7) - 0.5) * w * 0.12} rx={8 + ph * 46} ry={(8 + ph * 46) * 0.3} fill="none" stroke="#eef4fc" strokeWidth={3} opacity={1 - ph} />;
		})}
	</g>
);
export const Splash: React.FC<{x: number; y: number; t: number; at: number; s?: number}> = ({x, y, t, at, s = 1}) => {
	const k = (t - at) / 0.7;
	if (k < 0 || k > 1) return null;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k}>
			{Array.from({length: 14}).map((_, i) => {
				const a = -Math.PI * (0.08 + 0.84 * (i / 13));
				const d = 60 + k * (160 + rnd(i) * 140);
				const yy = Math.sin(a) * d + k * k * 260;
				return <ellipse key={i} cx={Math.cos(a) * d * 1.6} cy={yy} rx={12 + rnd(i + 1) * 12} ry={18 + rnd(i + 2) * 14} fill="#c8dcf2" stroke={OL} strokeWidth={4} />;
			})}
		</g>
	);
};

/* ---------- 1. School porch in the rain ---------- */
export const Porch: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={W} height={H} fill="#8f9bb8" />
		{/* sky + far trees */}
		<rect width={W} height={420} fill="#7d88a8" />
		{[60, 200, 900, 1030].map((x, i) => <ellipse key={i} cx={x} cy={380} rx={120} ry={110} fill="#6f8a86" stroke={OL} strokeWidth={4} />)}
		{/* building: cream brick */}
		<R x={-10} y={220} w={W + 20} h={GY - 220} f="#efd9be" />
		{Array.from({length: 22}).map((_, r) => <line key={r} x1={0} y1={260 + r * 60} x2={W} y2={260 + r * 60} stroke="#dcc2a4" strokeWidth={3} />)}
		<R x={-10} y={200} w={W + 20} h={40} f="#c99c78" />
		{/* sign */}
		<R x={300} y={270} w={480} h={100} f="#4f6f9a" r={10} />
		<Tx x={540} y={340} s={58} c="#fffaf2">ШКОЛА № 7</Tx>
		{/* windows with frames, flowers and a drawing in one */}
		{[[70, 430], [830, 430], [70, 860], [830, 860]].map(([x, y], i) => (
			<g key={i}>
				<R x={x} y={y} w={180} h={260} f="#b8cfe6" r={4} />
				<line x1={x + 90} y1={y} x2={x + 90} y2={y + 260} stroke={OL} strokeWidth={6} />
				<line x1={x} y1={y + 110} x2={x + 180} y2={y + 110} stroke={OL} strokeWidth={6} />
				<path d={`M ${x + 14} ${y + 16} l 40 0 l -40 60 z`} fill="#fff" opacity={0.6} />
				<R x={x - 12} y={y + 256} w={204} h={20} f="#f4ece0" r={4} sw={4} />
				{i === 1 && <g><circle cx={x + 136} cy={y + 170} r={26} fill="#fff2a8" stroke={OL} strokeWidth={3} /><path d={STAR} transform={`translate(${x + 136} ${y + 170}) scale(0.7)`} fill="#f2c230" /></g>}
				{i === 2 && [0, 1, 2].map((k) => <circle key={k} cx={x + 40 + k * 50} cy={y + 236} r={14} fill={['#f08aa8', '#fff2a8', '#c9b6ea'][k]} stroke={OL} strokeWidth={3} />)}
			</g>
		))}
		{/* entrance: canopy, doors, steps */}
		<path d="M 300 470 L 780 470 L 820 540 L 260 540 Z" fill="#b84a5a" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		{Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${270 + i * 80} 540 q 40 24 80 0`} fill="#d65a6a" stroke={OL} strokeWidth={4} />)}
		{[330, 740].map((x) => <R key={x} x={x - 12} y={540} w={24} h={GY - 580} f="#d8ccc0" />)}
		<R x={380} y={620} w={320} h={GY - 700} f="#7a5a48" />
		<R x={396} y={636} w={136} h={GY - 730} f="#a8c4dc" sw={4} />
		<R x={548} y={636} w={136} h={GY - 730} f="#a8c4dc" sw={4} />
		<R x={500} y={1080} w={14} h={90} f="#e0c878" r={6} sw={3} />
		<R x={566} y={1080} w={14} h={90} f="#e0c878" r={6} sw={3} />
		<path d="M 410 650 l 50 0 l -50 120 z M 560 650 l 50 0 l -50 120 z" fill="#fff" opacity={0.45} />
		<R x={600} y={700} w={70} h={50} f="#fffaf2" sw={3} />
		<Tx x={635} y={734} s={22}>ВХОД</Tx>
		{[0, 1, 2].map((i) => <R key={i} x={330 - i * 40} y={GY - 80 + i * 26 - 26} w={420 + i * 80} h={30} f={i % 2 ? '#c8c0b8' : '#d8d0c8'} sw={4} />)}
		{/* drainpipe pouring water */}
		<R x={940} y={220} w={30} h={GY - 300} f="#9aa4b0" sw={4} />
		<path d="M 930 1500 L 1000 1500 L 990 1530 L 940 1530 Z" fill="#9aa4b0" stroke={OL} strokeWidth={4} />
		<path d={`M 965 1530 q 6 30 -2 ${60 + Math.sin(t * 20) * 4}`} stroke="#d8e8f8" strokeWidth={10} fill="none" strokeLinecap="round" />
		{/* bushes */}
		{[[60, 1530], [180, 1550], [880, 1540]].map(([x, y], i) => (
			<g key={i}>
				<ellipse cx={x} cy={y} rx={110} ry={80} fill="#7fae86" stroke={OL} strokeWidth={5} />
				<ellipse cx={x - 30} cy={y - 30} rx={40} ry={26} fill="#9cc8a2" />
				{[0, 1, 2].map((k) => <circle key={k} cx={x - 50 + k * 45} cy={y - 10 + (k % 2) * 30} r={9} fill="#f6c6d8" stroke={OL} strokeWidth={2} />)}
			</g>
		))}
		{/* wet asphalt */}
		<R x={-10} y={GY} w={W + 20} h={H - GY} f="#7c8496" />
		{Array.from({length: 6}).map((_, i) => <line key={i} x1={0} y1={GY + 40 + i * 50} x2={W} y2={GY + 40 + i * 50} stroke="#8e96aa" strokeWidth={3} />)}
		{[[200, 1700], [820, 1820], [520, 1880]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={90} ry={12} fill="#a6b6cc" opacity={0.8} />)}
		<rect width={W} height={H} fill="#3a4a7a" opacity={0.18} />
	</g>
);

/* ---------- 2. Canteen ---------- */
export const Canteen: React.FC = () => (
	<g>
		<rect width={W} height={H} fill="#f6ead8" />
		{/* tiled lower wall */}
		<R x={-10} y={900} w={W + 20} h={GY - 900} f="#cfe6dc" sw={0} />
		{Array.from({length: 12}).map((_, r) => Array.from({length: 14}).map((_, c) => <rect key={`${r}${c}`} x={c * 80} y={900 + r * 60} width={80} height={60} fill="none" stroke="#b4d2c6" strokeWidth={3} />))}
		<R x={-10} y={890} w={W + 20} h={20} f="#9cc4b4" />
		{/* windows */}
		{[60, 770].map((x) => (
			<g key={x}>
				<R x={x} y={220} w={250} h={380} f="#cfe4f4" r={6} />
				<line x1={x + 125} y1={220} x2={x + 125} y2={600} stroke={OL} strokeWidth={6} />
				<path d={`M ${x + 20} 240 l 60 0 l -60 100 z`} fill="#fff" opacity={0.7} />
				<R x={x - 14} y={596} w={278} h={22} f="#fffaf2" sw={4} />
				<g transform={`translate(${x + 200} 596)`}><path d="M -22 -40 L 22 -40 L 16 0 L -16 0 Z" fill="#e8a888" stroke={OL} strokeWidth={4} /><circle cx={-10} cy={-58} r={16} fill="#8cc49a" stroke={OL} strokeWidth={3} /><circle cx={10} cy={-64} r={18} fill="#a6d4a8" stroke={OL} strokeWidth={3} /></g>
			</g>
		))}
		{/* menu board */}
		<R x={360} y={200} w={360} h={330} f="#4a6a5a" r={10} />
		<R x={376} y={216} w={328} h={298} f="none" r={6} sw={3} s="#8ab0a0" />
		<Tx x={540} y={278} s={48} c="#fffaf2">МЕНЮ</Tx>
		{['Суп дня', 'Котлета с пюре', 'Булочка', 'Компот'].map((l, i) => <Tx key={l} x={400} y={340 + i * 46} s={32} c={i === 3 ? '#ffd27a' : '#e8f0ea'} a="start">{l}</Tx>)}
		{['45', '70', '20', '15'].map((l, i) => <Tx key={i} x={680} y={340 + i * 46} s={32} c="#e8f0ea" a="end">{l}</Tx>)}
		<path d={HEART} transform="translate(660 468) scale(0.7)" fill="#f08aa8" />
		{/* clock */}
		<circle cx={540} cy={640} r={46} fill="#fffaf2" stroke={OL} strokeWidth={LW} />
		<path d="M 540 640 L 540 610 M 540 640 L 562 650" stroke={OL} strokeWidth={5} strokeLinecap="round" />
		{/* serving counter in the back */}
		<R x={-10} y={1000} w={W + 20} h={60} f="#d8d0c8" />
		{[60, 250, 440, 630, 820].map((x, i) => (
			<g key={x}>
				<R x={x} y={960} w={150} h={46} f="#e8e2da" r={8} sw={4} />
				<ellipse cx={x + 75} cy={960} rx={60} ry={12} fill={['#f2c890', '#f6e0b0', '#e8a888', '#c8e0a8', '#f2c890'][i]} stroke={OL} strokeWidth={3} />
			</g>
		))}
		{/* floor */}
		<R x={-10} y={GY} w={W + 20} h={H - GY} f="#e4d2bc" />
		{Array.from({length: 4}).map((_, r) => Array.from({length: 9}).map((_, c) => (r + c) % 2 === 0 && <rect key={`${r}${c}`} x={c * 120} y={GY + r * 80} width={120} height={80} fill="#d6c2aa" />))}
		<R x={-10} y={GY - 24} w={W + 20} h={24} f="#9cc4b4" sw={4} />
	</g>
);
/* table + stools standing on the ground at x */
export const CanteenTable: React.FC<{x: number; y?: number}> = ({x, y = GY + 120}) => (
	<g>
		<R x={x - 260} y={y - 330} w={520} h={36} f="#f2d6b0" r={8} />
		<R x={x - 220} y={y - 294} w={24} h={294} f="#b8a898" sw={4} />
		<R x={x + 196} y={y - 294} w={24} h={294} f="#b8a898" sw={4} />
		<g transform={`translate(${x - 120} ${y - 330})`}><ellipse cx={0} cy={-6} rx={56} ry={12} fill="#fffaf2" stroke={OL} strokeWidth={4} /><ellipse cx={0} cy={-10} rx={34} ry={7} fill="#e8a888" /></g>
		<g transform={`translate(${x + 110} ${y - 330})`}><path d="M -18 -70 L 18 -70 L 14 0 L -14 0 Z" fill="#f2c8d8" stroke={OL} strokeWidth={4} /><rect x={-14} y={-50} width={28} height={46} fill="#d65a8a" opacity={0.6} /></g>
	</g>
);
/* her project: a folder with a hand-drawn cover */
export const Project: React.FC<{wet?: number}> = ({wet = 0}) => (
	<g>
		<R x={-150} y={-200} w={300} h={400} f="#fffaf2" r={8} />
		<Tx x={0} y={-130} s={40}>ПРОЕКТ</Tx>
		<Tx x={0} y={-90} s={26} c="#7a6a8a">«Звёзды и мы»</Tx>
		<circle cx={0} cy={20} r={80} fill="#c9b6ea" stroke={OL} strokeWidth={5} />
		<path d={STAR} transform="translate(0 20) scale(2.2)" fill="#fff2a8" stroke={OL} strokeWidth={3} />
		{[[-100, -40], [100, -30], [-90, 120], [110, 110]].map(([x, y], i) => <path key={i} d={STAR} transform={`translate(${x} ${y}) scale(0.6)`} fill="#f2c230" />)}
		<Tx x={0} y={175} s={24} c="#7a6a8a">Даша, 9 «Б»</Tx>
		{wet > 0 && (
			<g opacity={wet}>
				<path d="M -150 -60 C -80 -90 -20 -10 40 -40 C 100 -70 130 0 150 -20 L 150 200 L -150 200 Z" fill="#c84a7a" opacity={0.75} />
				{[[-110, 40], [-20, 90], [80, 60], [120, 150], [-60, 170]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 6 40 0 ${60 + i * 10}`} stroke="#a83a6a" strokeWidth={10} strokeLinecap="round" />)}
				<ellipse cx={-40} cy={-20} rx={30} ry={14} fill="#c84a7a" opacity={0.8} />
			</g>
		)}
	</g>
);

/* ---------- 3. Street (walk) ---------- */
export const Street: React.FC<{t: number; scroll?: number}> = ({t, scroll = 0}) => {
	const s = -(scroll % 1080);
	return (
		<g>
			<rect width={W} height={H} fill="#8a96b4" />
			<g transform={`translate(${s} 0)`}>
				{[0, 1080].map((ox) => (
					<g key={ox} transform={`translate(${ox} 0)`}>
						{[[0, 300, 380, '#e8c8b4'], [380, 220, 340, '#c8d4e4'], [720, 340, 360, '#e4d0e8']].map(([x, y, w, c], i) => (
							<g key={i}>
								<R x={x as number} y={y as number} w={w as number} h={GY - (y as number)} f={c as string} />
								{Array.from({length: 4}).map((_, r) => [0, 1].map((k) => (
									<g key={`${r}${k}`}>
										<R x={(x as number) + 50 + k * ((w as number) / 2)} y={(y as number) + 70 + r * 230} w={(w as number) / 2 - 100} h={150} f={(r + k + i) % 3 ? '#a8bcd4' : '#ffe6a8'} r={4} sw={4} />
										<line x1={(x as number) + 50 + k * ((w as number) / 2) + ((w as number) / 2 - 100) / 2} y1={(y as number) + 70 + r * 230} x2={(x as number) + 50 + k * ((w as number) / 2) + ((w as number) / 2 - 100) / 2} y2={(y as number) + 220 + r * 230} stroke={OL} strokeWidth={4} />
									</g>
								)))}
							</g>
						))}
						<g transform="translate(560 0)">
							<R x={-10} y={900} w={20} h={GY - 900} f="#5a6478" sw={4} />
							<path d="M -10 900 Q -10 860 30 860 L 80 860" stroke={OL} strokeWidth={14} fill="none" />
							<path d="M 60 860 L 100 860 L 110 890 L 50 890 Z" fill="#fff2a8" stroke={OL} strokeWidth={4} />
						</g>
						<g transform="translate(200 0)">
							<R x={-14} y={1200} w={28} h={GY - 1200} f="#8a6a52" sw={4} />
							<ellipse cx={0} cy={1150} rx={130} ry={150} fill="#7fae86" stroke={OL} strokeWidth={5} />
							<ellipse cx={-40} cy={1100} rx={50} ry={40} fill="#9cc8a2" />
						</g>
					</g>
				))}
			</g>
			<R x={-10} y={GY} w={W + 20} h={60} f="#b4b8c4" />
			<R x={-10} y={GY + 60} w={W + 20} h={H - GY - 60} f="#6e7688" />
			{Array.from({length: 4}).map((_, i) => <rect key={i} x={((i * 300 + s * 1.2) % 1200 + 1200) % 1200 - 100} y={GY + 160} width={140} height={18} fill="#e8e8e8" opacity={0.6} />)}
			<rect width={W} height={H} fill="#3a4a7a" opacity={0.2} />
		</g>
	);
};

/* ---------- 4. Yard with two entrances ---------- */
export const Yard: React.FC = () => (
	<g>
		<rect width={W} height={H} fill="#8a96b4" />
		<R x={-10} y={160} w={W + 20} h={GY - 160} f="#e8d6c4" />
		{Array.from({length: 3}).map((_, r) => Array.from({length: 4}).map((_, c) => (
			<g key={`${r}${c}`}>
				<R x={40 + c * 270} y={220 + r * 260} w={190} h={170} f={(r * 4 + c) % 3 ? '#a8bcd4' : '#ffe6a8'} r={4} />
				<line x1={135 + c * 270} y1={220 + r * 260} x2={135 + c * 270} y2={390 + r * 260} stroke={OL} strokeWidth={5} />
				<R x={30 + c * 270} y={386 + r * 260} w={210} h={16} f="#f6efe4" sw={3} />
			</g>
		)))}
		{[[150, '1'], [700, '2']].map(([x, n]) => (
			<g key={n as string}>
				<path d={`M ${(x as number) - 40} 1000 L ${(x as number) + 270} 1000 L ${(x as number) + 300} 1050 L ${(x as number) - 70} 1050 Z`} fill="#9aa8bc" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
				<R x={x as number} y={1080} w={230} h={GY - 1080} f="#6a8a7a" />
				<R x={(x as number) + 18} y={1100} w={194} h={GY - 1110} f="#7a9a8a" sw={4} />
				<R x={(x as number) + 160} y={1300} w={30} h={70} f="#d8d0c0" r={6} sw={4} />
				<R x={(x as number) + 240} y={1240} w={50} h={80} f="#c8c8d0" r={6} sw={4} />
				{[0, 1, 2].map((k) => <circle key={k} cx={(x as number) + 254 + (k % 2) * 22} cy={1262 + Math.floor(k / 2) * 22} r={6} fill={OL} />)}
				<circle cx={(x as number) + 115} cy={1040} r={28} fill="#fffaf2" stroke={OL} strokeWidth={4} />
				<Tx x={(x as number) + 115} y={1052} s={32}>{n}</Tx>
			</g>
		))}
		{/* bench + lamp */}
		<R x={420} y={1460} w={220} h={24} f="#c99c78" r={6} />
		<R x={420} y={1420} w={220} h={24} f="#c99c78" r={6} />
		<R x={440} y={1484} w={16} h={GY - 1484} f="#5a5a6a" sw={3} />
		<R x={604} y={1484} w={16} h={GY - 1484} f="#5a5a6a" sw={3} />
		<R x={-10} y={GY} w={W + 20} h={H - GY} f="#7c8496" />
		<ellipse cx={540} cy={GY + 120} rx={200} ry={26} fill="#a6b6cc" />
		<rect width={W} height={H} fill="#3a4a7a" opacity={0.2} />
	</g>
);

/* ---------- 5. Bus stop, morning ---------- */
export const Stop: React.FC<{t: number; bus?: number}> = ({t, bus = -1}) => (
	<g>
		<rect width={W} height={H} fill="#f6dcc8" />
		<circle cx={860} cy={300} r={110} fill="#fff2c8" opacity={0.8} />
		{/* far houses */}
		{[[0, 520, 300, '#e8c8d8'], [300, 440, 260, '#d4e0ec'], [560, 560, 240, '#f0dcc0'], [800, 480, 300, '#dcd0ec']].map(([x, y, w, c], i) => (
			<g key={i}>
				<R x={x as number} y={y as number} w={w as number} h={1200 - (y as number)} f={c as string} />
				{Array.from({length: 3}).map((_, r) => <R key={r} x={(x as number) + 40} y={(y as number) + 60 + r * 180} w={(w as number) - 80} h={110} f={(r + i) % 2 ? '#c8d8ec' : '#ffe6b8'} r={4} sw={4} />)}
			</g>
		))}
		{[[150, 1080], [700, 1100], [980, 1090]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={120} ry={90} fill="#9cc8a2" stroke={OL} strokeWidth={5} />)}
		{/* road */}
		<R x={-10} y={1160} w={W + 20} h={140} f="#8a909e" />
		{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 300 + 40} y={1222} width={160} height={14} fill="#f4f4f4" />)}
		{bus >= 0 && (
			<g transform={`translate(${1200 - bus * 1500} 0)`}>
				<R x={0} y={880} w={900} h={340} f="#f2c230" r={30} />
				{[0, 1, 2, 3].map((i) => <R key={i} x={60 + i * 200} y={920} w={170} h={140} f="#b8d4ec" r={10} />)}
				<circle cx={180} cy={1220} r={50} fill="#3a3440" stroke={OL} strokeWidth={6} />
				<circle cx={720} cy={1220} r={50} fill="#3a3440" stroke={OL} strokeWidth={6} />
				<Tx x={450} y={1130} s={44}>№ 12</Tx>
			</g>
		)}
		{/* sidewalk */}
		<R x={-10} y={1300} w={W + 20} h={H - 1300} f="#d8ccbe" />
		{Array.from({length: 8}).map((_, i) => <line key={i} x1={i * 150} y1={1300} x2={i * 150 - 80} y2={H} stroke="#c4b8a8" strokeWidth={4} />)}
		{/* shelter */}
		<R x={80} y={420} w={920} h={50} f="#6a8ab0" r={10} />
		<Tx x={540} y={460} s={36} c="#fffaf2">ОСТАНОВКА · САДОВАЯ</Tx>
		{[100, 960].map((x) => <R key={x} x={x} y={470} w={24} h={GY - 470} f="#5a6a80" sw={4} />)}
		<R x={124} y={500} w={836} h={700} f="#d8ecf8" op={0.45} sw={4} />
		<path d="M 160 520 l 120 0 l -120 200 z" fill="#fff" opacity={0.5} />
		{/* schedule + flyers */}
		<R x={780} y={560} w={150} h={210} f="#fffaf2" r={4} sw={4} />
		<Tx x={855} y={600} s={26}>№ 12</Tx>
		{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={800} y1={630 + i * 26} x2={910} y2={630 + i * 26} stroke="#9a8a80" strokeWidth={4} />)}
		<g transform="rotate(-5 260 640)"><R x={200} y={580} w={120} h={140} f="#f6c6d8" sw={3} /><Tx x={260} y={640} s={22}>КОТИК</Tx><Tx x={260} y={668} s={18}>ищет дом</Tx></g>
		{/* bench */}
		<R x={300} y={1240} w={480} h={30} f="#c99c78" r={8} />
		<R x={300} y={1190} w={480} h={30} f="#c99c78" r={8} />
		{[330, 730].map((x) => <R key={x} x={x} y={1270} w={20} h={GY - 1270} f="#5a5a6a" sw={3} />)}
		{/* sign pole */}
		<R x={1010} y={300} w={16} h={GY - 300} f="#8a8a96" sw={4} />
		<circle cx={1018} cy={300} r={44} fill="#5a8ad0" stroke={OL} strokeWidth={5} />
		<Tx x={1018} y={316} s={44} c="#fffaf2">А</Tx>
		<rect x={0} y={GY} width={W} height={4} fill={OL} opacity={0.2} />
		{/* birds */}
		{[0, 1].map((i) => <path key={i} d={`M ${300 + i * 90 + Math.sin(t + i) * 20} ${240 + i * 30} q 14 -14 28 0 q 14 -14 28 0`} stroke={OL} strokeWidth={4} fill="none" />)}
	</g>
);

/* ---------- 6. Bus interior: back wall with windows, seats in front ---------- */
export const BusBack: React.FC<{t: number; move?: number}> = ({t, move = 1}) => {
	const s = -((t * 260 * move) % 1080);
	return (
		<g>
			<rect width={W} height={H} fill="#e8e0d4" />
			{/* outside through windows */}
			<g>
				<rect x={0} y={360} width={W} height={520} fill="#bcd4ec" />
				<g transform={`translate(${s} 0)`}>
					{[0, 1080].map((ox) => (
						<g key={ox} transform={`translate(${ox} 0)`}>
							{[[0, 520, 260, '#e8c8b4'], [300, 460, 220, '#d4e0ec'], [560, 540, 260, '#f0dcc0'], [850, 480, 230, '#dcd0ec']].map(([x, y, w, c], i) => (
								<g key={i}>
									<R x={x as number} y={y as number} w={w as number} h={400} f={c as string} sw={4} />
									{[0, 1].map((r) => <R key={r} x={(x as number) + 30} y={(y as number) + 40 + r * 120} w={(w as number) - 60} h={70} f="#ffe6b8" sw={3} />)}
								</g>
							))}
						</g>
					))}
				</g>
			</g>
			{/* window frames */}
			<R x={-10} y={300} w={W + 20} h={70} f="#d8d0c4" />
			<R x={-10} y={870} w={W + 20} h={40} f="#d8d0c4" />
			{[0, 360, 720, 1080].map((x) => <R key={x} x={x - 20} y={300} w={40} h={610} f="#d8d0c4" />)}
			{[180, 540, 900].map((x) => <path key={x} d={`M ${x - 140} 390 l 80 0 l -80 140 z`} fill="#fff" opacity={0.35} />)}
			{/* ceiling + rail + straps */}
			<R x={-10} y={0} w={W + 20} h={300} f="#f0eae0" />
			<R x={-10} y={180} w={W + 20} h={22} f="#c8c4cc" r={10} />
			{[120, 340, 560, 780, 1000].map((x, i) => (
				<g key={x} transform={`rotate(${Math.sin(t * 2 + i) * 4} ${x} 200)`}>
					<line x1={x} y1={200} x2={x} y2={270} stroke="#5a5a6a" strokeWidth={8} />
					<path d={`M ${x - 26} 270 Q ${x} 330 ${x + 26} 270 Z`} fill="none" stroke="#f2c230" strokeWidth={12} />
				</g>
			))}
			<R x={340} y={40} w={400} h={90} f="#3a3440" r={12} />
			<Tx x={540} y={102} s={44} c="#7fe0a8">№ 12 · ШКОЛА</Tx>
			{/* lower wall */}
			<R x={-10} y={910} w={W + 20} h={H - 910} f="#d4ccc0" />
			<rect width={W} height={H} fill="#fff0d8" opacity={0.08} />
		</g>
	);
};
/* the seat backs in the foreground (cover the legs of seated people) */
export const BusSeats: React.FC<{x?: number}> = ({x = 0}) => (
	<g transform={`translate(${x} 0)`}>
		<R x={60} y={1360} w={960} h={600} f="#5a7ab0" r={40} />
		<R x={90} y={1390} w={900} h={40} f="#6a8ac0" r={20} sw={0} />
		{Array.from({length: 10}).map((_, i) => <line key={i} x1={110 + i * 90} y1={1450} x2={110 + i * 90} y2={1900} stroke="#4a6aa0" strokeWidth={6} />)}
		<R x={500} y={1300} w={80} h={660} f="#d8d4dc" r={20} />
	</g>
);

/* ---------- 7. School corridor with a classroom door ---------- */
export const Corridor: React.FC<{sign?: string}> = ({sign = '9 «А»'}) => (
	<g>
		<rect width={W} height={H} fill="#f4ecdc" />
		<R x={-10} y={1000} w={W + 20} h={GY - 1000} f="#c9d8ec" sw={0} />
		<R x={-10} y={990} w={W + 20} h={20} f="#9ab0cc" />
		{/* lockers */}
		{Array.from({length: 4}).map((_, i) => (
			<g key={i}>
				<R x={20 + i * 110} y={760} w={100} h={GY - 760} f={['#9ac0e8', '#c9b6ea', '#9ac0e8', '#f6c6d8'][i]} />
				{[800, 830, 860].map((y) => <line key={y} x1={40 + i * 110} y1={y} x2={100 + i * 110} y2={y} stroke={OL} strokeWidth={4} />)}
				<R x={92 + i * 110} y={1100} w={12} h={50} f="#e0c878" r={4} sw={3} />
				{i === 3 && <path d={HEART} transform={`translate(${70 + i * 110} 960) scale(0.8)`} fill="#f08aa8" stroke={OL} strokeWidth={3} />}
			</g>
		))}
		{/* classroom door */}
		<R x={560} y={620} w={340} h={GY - 620} f="#c99c78" />
		<R x={590} y={650} w={280} h={GY - 650} f="#e0b890" sw={4} />
		<R x={620} y={690} w={220} h={260} f="#d8ecf8" sw={4} />
		<R x={800} y={1180} w={60} h={20} f="#e0c878" r={8} sw={4} />
		<R x={640} y={530} w={180} h={70} f="#fffaf2" r={8} />
		<Tx x={730} y={580} s={44}>{sign}</Tx>
		{/* posters */}
		<g transform="rotate(-3 220 420)"><R x={120} y={300} w={220} h={280} f="#fff2a8" sw={5} /><Tx x={230} y={380} s={34}>КАТОК</Tx><Tx x={230} y={420} s={24}>в субботу!</Tx><circle cx={230} cy={500} r={40} fill="#c9e2f4" stroke={OL} strokeWidth={4} /></g>
		<g transform="rotate(4 980 420)"><R x={920} y={320} w={140} h={180} f="#bfe8cc" sw={5} /><Tx x={990} y={400} s={24}>КЛУБ</Tx><Tx x={990} y={430} s={24}>РИСУНКА</Tx></g>
		<R x={-10} y={GY} w={W + 20} h={H - GY} f="#d8c4a8" />
		{Array.from({length: 6}).map((_, i) => <line key={i} x1={i * 200} y1={GY} x2={i * 200 - 60} y2={H} stroke="#c4ae92" strokeWidth={4} />)}
	</g>
);
/* classroom desk seen from the front with a name card */
export const Desk: React.FC<{x: number; y: number; name?: string; empty?: boolean}> = ({x, y, name}) => (
	<g transform={`translate(${x} ${y})`}>
		<R x={-260} y={-30} w={520} h={40} f="#e8c8a0" r={6} />
		<R x={-240} y={10} w={480} h={200} f="#d4a884" />
		{name && <g><path d="M -60 -30 L 60 -30 L 50 -80 L -50 -80 Z" fill="#fffaf2" stroke={OL} strokeWidth={4} strokeLinejoin="round" /><Tx x={0} y={-42} s={30}>{name}</Tx></g>}
	</g>
);

/* ---------- small props ---------- */
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/* umbrella: origin = bottom of the shaft where the hook starts; shaft goes up (-y).
   open 0 = furled along the shaft (strap on), 1 = open dome; broken = blown inside out; t = drops sliding off */
export const Umbrella: React.FC<{c?: string; c2?: string; broken?: number; open?: number; t?: number; drops?: boolean; wet?: boolean}> = ({c = '#5a86c8', c2 = '#4a72b0', broken = 0, open = 1, t = 0, drops = true}) => {
	const apY = -650;
	const R0 = lerp(34, 360, open) * (1 + 0.12 * broken);
	const rimOpen = lerp(-250, -480, open);
	const rimY = lerp(rimOpen, apY - 230, broken);
	const N = 6; // visible panels
	const xs = Array.from({length: N + 1}).map((_, k) => -R0 + (2 * R0 * k) / N);
	// rim points of a dome: inner ribs sit a bit higher (perspective of a round canopy)
	const ry = (x: number) => rimY + (broken ? -1 : 1) * (1 - Math.abs(x) / Math.max(R0, 1)) * -18 * open + (broken ? Math.sin(x * 0.05 + t * 9) * 26 * broken : 0);
	const sag = lerp(0.1, 0.38, open);
	const rib = (x: number) => `C ${x * 0.5} ${apY - 6 * (1 - broken)} ${x * (1 + 0.06 * broken)} ${lerp(ry(x) - Math.abs(rimY - apY) * sag, ry(x) + 40, broken)} ${x} ${ry(x)}`;
	const ribBack = (x: number) => `C ${x * (1 + 0.06 * broken)} ${lerp(ry(x) - Math.abs(rimY - apY) * sag, ry(x) + 40, broken)} ${x * 0.5} ${apY - 6 * (1 - broken)} 0 ${apY}`;
	const scal = (a: number, b2: number) => `Q ${(a + b2) / 2} ${(ry(a) + ry(b2)) / 2 - lerp(4, 26, open) * (broken ? -1 : 1)} ${b2} ${ry(b2)}`;
	return (
		<g>
			{/* shaft: metal, a runner and the wooden hook handle */}
			<line x1={0} y1={-40} x2={0} y2={apY - 40} stroke={OL} strokeWidth={14} strokeLinecap="round" />
			<line x1={0} y1={-40} x2={0} y2={apY - 40} stroke="#c8ccd8" strokeWidth={6} strokeLinecap="round" />
			<rect x={-12} y={rimY + (rimOpen === rimY ? 60 : 120)} width={24} height={36} rx={8} fill="#a8acb8" stroke={OL} strokeWidth={4} />
			<path d="M 0 -80 L 0 0 Q 0 58 -38 58 Q -66 58 -66 30" stroke={OL} strokeWidth={30} fill="none" strokeLinecap="round" />
			<path d="M 0 -80 L 0 0 Q 0 58 -38 58 Q -66 58 -66 30" stroke="#9a6a48" strokeWidth={18} fill="none" strokeLinecap="round" />
			<path d="M 3 -70 L 3 -6" stroke="#c89a74" strokeWidth={5} fill="none" strokeLinecap="round" />
			<rect x={-12} y={-96} width={24} height={18} rx={4} fill="#c8ccd8" stroke={OL} strokeWidth={4} />
			{/* canopy panels, every second one in shadow */}
			{xs.slice(0, N).map((x, k) => (
				<path key={k} d={`M 0 ${apY} ${rib(x)} ${scal(x, xs[k + 1])} ${ribBack(xs[k + 1])} Z`} fill={k % 2 ? c2 : c} stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			))}
			{/* inner side seen under the rim of the open dome */}
			{open > 0.6 && !broken && <path d={`M ${xs[0]} ${ry(xs[0])} ${xs.slice(1).map((x, k) => scal(xs[k], x)).join(' ')} Q 0 ${rimY + 40 * open} ${xs[0]} ${ry(xs[0])} Z`} fill={c2} stroke={OL} strokeWidth={4} opacity={0.85} />}
			{open > 0.6 && !broken && xs.slice(1, N).map((x) => <line key={x} x1={x * 0.98} y1={ry(x) + 4} x2={0} y2={rimY + 120} stroke={OL} strokeWidth={3} opacity={0.6} />)}
			{/* highlight */}
			{open > 0.4 && <path d={`M ${-R0 * 0.72} ${lerp(ry(-R0 * 0.72) - 60, ry(-R0 * 0.72) - 60, broken)} Q ${-R0 * 0.55} ${apY + (rimY - apY) * 0.15} ${-R0 * 0.12} ${apY + 26}`} stroke="#fff" strokeWidth={12} fill="none" opacity={0.35} strokeLinecap="round" />}
			{/* rib tips and the top ferrule */}
			{xs.map((x) => <circle key={x} cx={x} cy={ry(x)} r={7} fill="#e8e4dc" stroke={OL} strokeWidth={3} />)}
			<path d={`M -10 ${apY + 4} L 0 ${apY - 46} L 10 ${apY + 4} Z`} fill="#c8ccd8" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			{/* furled: strap around the folds */}
			{open < 0.25 && <g opacity={1 - open * 4}>
				<rect x={-R0 * 0.75 - 6} y={lerp(-250, apY, 0.42)} width={R0 * 1.5 + 12} height={26} rx={8} fill={c2} stroke={OL} strokeWidth={4} />
				<circle cx={R0 * 0.4} cy={lerp(-250, apY, 0.42) + 13} r={6} fill="#e8e4dc" stroke={OL} strokeWidth={2} />
			</g>}
			{/* drops slide to the rib tips and fall */}
			{drops && open > 0.8 && !broken && xs.map((x, k) => {
				const ph = (t * 1.1 + rnd(k) * 3) % 1;
				const yy = ry(x) + (ph < 0.5 ? 0 : (ph - 0.5) * (ph - 0.5) * 900);
				return <path key={`d${k}`} d={`M ${x} ${yy - 6} q 9 14 0 20 q -9 -6 0 -20 Z`} fill="#d8ecfc" stroke={OL} strokeWidth={2.5} opacity={ph < 0.5 ? ph * 2 : 1 - (ph - 0.5) * 1.6} />;
			})}
		</g>
	);
};
/* takeaway cup: origin = bottom centre, ~120 tall */
export const Cocoa: React.FC<{steam?: number; t?: number; slosh?: number}> = ({steam = 1, t = 0, slosh = 0}) => (
	<g>
		{steam > 0 && [0, 1, 2].map((i) => {
			const ph = (t * 0.7 + i * 0.33) % 1;
			return <path key={i} d={`M ${-14 + i * 14} ${-134 - ph * 30} q ${-10 + Math.sin(t * 3 + i) * 6} -20 0 -40 q 10 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6 * steam * (1 - ph)} strokeLinecap="round" />;
		})}
		<path d="M -40 -104 L 40 -104 L 31 0 L -31 0 Z" fill="#fffaf2" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<path d="M 22 -100 L 30 -100 L 22 -4 L 15 -4 Z" fill="#e8dccc" />
		{/* cardboard sleeve with a heart */}
		<path d="M -38 -78 L 38 -78 L 34 -28 L -34 -28 Z" fill="#c88a6a" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
		<path d={HEART} transform="translate(0 -46) scale(0.7)" fill="#fffaf2" />
		<line x1={-36} y1={-70} x2={36} y2={-70} stroke="#a86a4a" strokeWidth={3} />
		{/* lid with a rim and a sip hole */}
		<path d={`M -46 -104 L 46 -104 L 42 -118 Q 0 ${-126 - slosh * 4} -42 -118 Z`} fill="#f4efe8" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		<rect x={-30} y={-132} width={60} height={16} rx={7} fill="#fffaf2" stroke={OL} strokeWidth={4} />
		<ellipse cx={14} cy={-127} rx={8} ry={3} fill={OL} />
	</g>
);
/* canteen tray, origin = its centre; long side 300 */
export const Tray: React.FC<{tip?: number; spill?: number}> = ({tip = 0, spill = 0}) => (
	<g transform={`rotate(${tip})`}>
		<path d="M -160 -16 L 160 -16 L 150 14 L -150 14 Z" fill="#e0b8a0" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
		<rect x={-140} y={-12} width={280} height={8} rx={3} fill="#ecccb6" />
		{[-1, 1].map((sd) => <rect key={sd} x={sd * 140 - 16} y={-6} width={32} height={10} rx={5} fill="#b8907a" />)}
		<g transform="translate(-70 -16)"><ellipse cx={0} cy={-6} rx={56} ry={12} fill="#fffaf2" stroke={OL} strokeWidth={4} /><ellipse cx={-10} cy={-12} rx={24} ry={8} fill="#c8906a" stroke={OL} strokeWidth={3} /><path d="M 14 -14 q 10 -8 22 -2" stroke="#7fae86" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
		<g transform={`translate(80 -16) rotate(${spill * 30})`}><path d="M -24 -90 L 24 -90 L 18 0 L -18 0 Z" fill="#fbe0ea" stroke={OL} strokeWidth={4} strokeLinejoin="round" /><rect x={-19} y={-64} width={38} height={60} fill="#c84a7a" opacity={0.7} /><path d="M -14 -80 l 0 60" stroke="#fff" strokeWidth={5} opacity={0.6} strokeLinecap="round" /></g>
		<path d="M 110 -16 l 30 -6 l 4 6" stroke="#c8ccd8" strokeWidth={6} fill="none" strokeLinecap="round" />
	</g>
);
export const Note: React.FC<{lines: string[]; w?: number; rot?: number}> = ({lines, w = 640, rot = -3}) => {
	const h = 120 + lines.length * 74;
	return (
		<g transform={`rotate(${rot})`}>
			<R x={-w / 2} y={-h / 2} w={w} h={h} f="#fffaf2" r={6} />
			{Array.from({length: lines.length + 1}).map((_, i) => <line key={i} x1={-w / 2 + 20} y1={-h / 2 + 90 + i * 74} x2={w / 2 - 20} y2={-h / 2 + 90 + i * 74} stroke="#bcd4ec" strokeWidth={3} />)}
			<line x1={-w / 2 + 70} y1={-h / 2} x2={-w / 2 + 70} y2={h / 2} stroke="#f0a0a0" strokeWidth={3} />
			{lines.map((l, i) => (
				<text key={i} x={-w / 2 + 96} y={-h / 2 + 80 + i * 74} fontFamily="'Comic Sans MS', cursive" fontSize={50} fontStyle="italic" fill="#4a3a8a">{l}</text>
			))}
		</g>
	);
};
export const Choco: React.FC = () => (
	<g transform="rotate(12)">
		<R x={-110} y={-50} w={220} h={100} f="#8a5a42" r={8} />
		<R x={-30} y={-54} w={140} h={108} f="#f6c6d8" r={4} />
		<path d={HEART} transform="translate(40 4) scale(0.9)" fill="#e85a7a" />
	</g>
);
export const Orange: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<circle r={40} fill="#f4a23a" stroke={OL} strokeWidth={5} />
		<circle cx={-12} cy={-12} r={8} fill="#ffd08a" />
		<path d="M 0 -40 q 10 -20 26 -16 q -10 14 -26 16" fill="#7fae86" stroke={OL} strokeWidth={3} />
	</g>
);
export const Bag: React.FC<{x: number; y: number; s?: number; sw?: number}> = ({x, y, s = 1, sw = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{/* handles (loops) above, the bag body hangs from them */}
		<path d="M -70 -170 Q -78 -262 -14 -262 M 70 -170 Q 78 -262 14 -262" stroke={OL} strokeWidth={16} fill="none" strokeLinecap="round" />
		<path d="M -70 -170 Q -78 -262 -14 -262 M 70 -170 Q 78 -262 14 -262" stroke="#f6efe0" strokeWidth={8} fill="none" strokeLinecap="round" />
		<g transform={`rotate(${sw * 0.5} 0 -170)`}>
			<Orange x={-46} y={-196} />
			<Orange x={34} y={-214} />
			<Orange x={-6} y={-232} />
			{/* folded homework sheets */}
			<g transform="rotate(8 40 -260)"><R x={10} y={-300} w={90} h={120} f="#fffaf2" r={4} sw={4} />{[0, 1, 2].map((i) => <line key={i} x1={22} y1={-276 + i * 22} x2={88} y2={-276 + i * 22} stroke="#bcd4ec" strokeWidth={4} />)}</g>
			<path d="M -124 -186 Q 0 -170 124 -186 L 110 -12 Q 104 4 88 4 L -88 4 Q -104 4 -110 -12 Z" fill="#f6efe0" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			{/* crinkles + shade */}
			<path d="M -96 -150 q 16 40 4 90 M 70 -160 q -10 50 8 110 M -20 -40 q 20 10 44 0" stroke="#d8ccb8" strokeWidth={5} fill="none" strokeLinecap="round" />
			<path d="M 74 -176 L 120 -184 L 108 -10 Q 100 2 86 4 Z" fill="#e0d6c4" />
			<path d={HEART} transform="translate(-8 -96) scale(1.5)" fill="#f08aa8" stroke={OL} strokeWidth={3} />
		</g>
	</g>
);
/* bag held by the handles: origin at the top of the handles */
export const BagHeld: React.FC<{s?: number; sw?: number}> = ({s = 0.42, sw = 0}) => <g transform={`scale(${s}) translate(0 258)`}><Bag x={0} y={0} sw={sw} /></g>;

/* phone in a hand, screen to the viewer: origin = centre, 52 x 104 */
export const Phone: React.FC<{c?: string; t?: number; scr?: 'chat' | 'video' | 'off'}> = ({c = '#7f9cc8', t = 0, scr = 'chat'}) => (
	<g>
		<rect x={-34} y={-62} width={68} height={124} rx={18} fill="#c8e4ff" opacity={scr === 'off' ? 0 : 0.18 + 0.05 * Math.sin(t * 3)} />
		<rect x={-26} y={-52} width={52} height={104} rx={11} fill={c} stroke={OL} strokeWidth={4} />
		<rect x={27} y={-30} width={3} height={14} rx={1.5} fill={OL} />
		<rect x={-30} y={-34} width={3} height={10} rx={1.5} fill={OL} />
		<rect x={-30} y={-20} width={3} height={10} rx={1.5} fill={OL} />
		<rect x={-22} y={-48} width={44} height={96} rx={8} fill="#1e1a24" />
		<rect x={-20} y={-46} width={40} height={92} rx={7} fill={scr === 'off' ? '#2a2632' : '#eaf2fb'} />
		{scr === 'chat' && <g>
			<rect x={-20} y={-46} width={40} height={14} rx={6} fill="#9ac0e8" />
			<rect x={-17} y={-26} width={22} height={8} rx={4} fill="#fff" stroke="#b8c8dc" strokeWidth={1} />
			<rect x={-4} y={-14} width={21} height={8} rx={4} fill="#d8ccf4" />
			<rect x={-17} y={-2} width={26} height={8} rx={4} fill="#fff" stroke="#b8c8dc" strokeWidth={1} />
			<rect x={-2} y={10} width={19} height={8} rx={4} fill="#d8ccf4" />
			<rect x={-17} y={34} width={34} height={8} rx={4} fill="#fff" stroke="#b8c8dc" strokeWidth={1} />
		</g>}
		{scr === 'video' && <g><rect x={-20} y={-20} width={40} height={30} fill="#f6ead8" /><path d="M -4 -12 L 6 -5 L -4 2 Z" fill="#2a1c28" /></g>}
		<rect x={-7} y={-43} width={14} height={4} rx={2} fill="#1e1a24" />
		<path d="M -16 -40 L -6 -40 L -16 -20 Z" fill="#fff" opacity={0.35} />
	</g>
);

/* ---------- phone screens (full frame) ---------- */
/* the screen keeps its 708 x 1448 coordinate space; a status bar and the island are drawn over it */
export const PhoneFrame: React.FC<{children: React.ReactNode; bg?: string; tilt?: number; time?: string; dark?: boolean; c?: string}> = ({children, bg = '#f6dce6', tilt = 0, time = '21:47', dark, c = '#c9b6ea'}) => {
	const sc = dark ? '#fffaf2' : '#2a2430';
	return (
		<g>
			<rect width={W} height={H} fill={bg} />
			{Array.from({length: 18}).map((_, i) => <path key={i} d={HEART} transform={`translate(${rnd(i) * 1080} ${rnd(i + 30) * 1920}) scale(${0.6 + rnd(i + 2)})`} fill="#fff" opacity={0.35} />)}
			<g transform={`rotate(${tilt} 540 960)`}>
				{/* soft glow of the screen */}
				<rect x={120} y={130} width={840} height={1580} rx={110} fill="#fff6e8" opacity={0.25} />
				{/* side buttons */}
				<R x={148} y={420} w={20} h={80} f="#3a3440" r={6} sw={4} />
				<R x={148} y={530} w={20} h={130} f="#3a3440" r={6} sw={4} />
				<R x={148} y={680} w={20} h={130} f="#3a3440" r={6} sw={4} />
				<R x={912} y={520} w={20} h={190} f="#3a3440" r={6} sw={4} />
				{/* case + body + bezel */}
				<rect x={150} y={160} width={780} height={1520} rx={84} fill={c} stroke={OL} strokeWidth={8} />
				<rect x={166} y={176} width={748} height={1488} rx={70} fill="#1e1a24" />
				<rect x={186} y={196} width={708} height={1448} rx={52} fill="#fbf6f2" />
				<svg x={186} y={196} width={708} height={1448} viewBox="0 0 708 1448">
					{children}
					{/* status bar */}
					<g>
						<text x={64} y={50} fontFamily={F} fontWeight={700} fontSize={30} fill={sc}>{time}</text>
						{[0, 1, 2, 3].map((i) => <rect key={i} x={540 + i * 11} y={44 - 8 - i * 5} width={7} height={8 + i * 5} rx={2} fill={sc} />)}
						<path d="M 596 40 q 14 -14 28 0 M 601 46 q 9 -8 18 0" stroke={sc} strokeWidth={4} fill="none" strokeLinecap="round" />
						<circle cx={610} cy={51} r={3} fill={sc} />
						<rect x={636} y={28} width={44} height={22} rx={6} fill="none" stroke={sc} strokeWidth={3} />
						<rect x={640} y={32} width={30} height={14} rx={3} fill={sc} />
						<rect x={682} y={34} width={4} height={10} rx={2} fill={sc} />
					</g>
					{/* home bar */}
					<rect x={244} y={1420} width={220} height={10} rx={5} fill={sc} opacity={0.55} />
				</svg>
				{/* island with the camera */}
				<rect x={450} y={212} width={180} height={50} rx={25} fill="#0e0c12" />
				<circle cx={600} cy={237} r={11} fill="#262438" />
				<circle cx={603} cy={234} r={4} fill="#5a6a9a" />
				{/* reflection on the glass */}
				<path d="M 200 220 L 420 220 L 200 700 Z" fill="#fff" opacity={0.07} />
				<path d="M 860 1100 L 880 1100 L 880 1620 L 640 1620 Z" fill="#fff" opacity={0.05} />
			</g>
		</g>
	);
};
export const ChatTop: React.FC<{name: string; sub?: string; c?: string}> = ({name, sub, c = '#c9b6ea'}) => (
	<g>
		<rect width={708} height={200} fill="#efe6f6" />
		<line x1={0} y1={200} x2={708} y2={200} stroke="#d8cce4" strokeWidth={3} />
		<path d="M 46 104 L 26 124 L 46 144" stroke="#7a5aa8" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		<circle cx={110} cy={124} r={46} fill={c} stroke={OL} strokeWidth={4} />
		<circle cx={98} cy={110} r={12} fill="#fff" opacity={0.35} />
		<Tx x={110} y={140} s={42} c="#fffaf2">{name[0]}</Tx>
		<circle cx={146} cy={158} r={11} fill="#5ad08a" stroke="#efe6f6" strokeWidth={4} />
		<Tx x={176} y={120} s={42} a="start">{name}</Tx>
		{sub && <Tx x={176} y={162} s={28} a="start" c="#8a7aa0">{sub}</Tx>}
		{/* call + menu */}
		<path d="M 590 106 q -6 18 10 34 q 16 16 34 10 l 4 -12 l -14 -8 l -8 8 q -12 -6 -18 -18 l 8 -8 l -8 -14 Z" fill="#7a5aa8" />
		<g fill="#7a5aa8">{[0, 1, 2].map((i) => <circle key={i} cx={676} cy={108 + i * 16} r={5} />)}</g>
	</g>
);
export const Bubble: React.FC<{y: number; text: string[]; me?: boolean; time?: string; read?: boolean; op?: number; av?: string; avC?: string}> = ({y, text, me, time = '21:47', read, op = 1, av, avC = '#f6c6d8'}) => {
	const w = Math.min(560, Math.max(...text.map((l) => l.length)) * 23 + 110);
	const h = 40 + text.length * 50 + 30;
	const x = me ? 708 - w - 30 : av ? 104 : 30;
	const fill = me ? '#d8ccf4' : '#ffffff';
	const tail = me ? `M ${x + w - 36} ${y + h - 3} Q ${x + w + 6} ${y + h + 4} ${x + w + 20} ${y + h + 10} Q ${x + w + 2} ${y + h - 14} ${x + w - 4} ${y + h - 40}` : `M ${x + 36} ${y + h - 3} Q ${x - 6} ${y + h + 4} ${x - 20} ${y + h + 10} Q ${x - 2} ${y + h - 14} ${x + 4} ${y + h - 40}`;
	return (
		<g opacity={op}>
			{av && !me && <g><circle cx={58} cy={y + h - 26} r={32} fill={avC} stroke={OL} strokeWidth={3} /><Tx x={58} y={y + h - 14} s={30} c="#fffaf2">{av}</Tx></g>}
			<path d={tail} fill={fill} stroke={OL} strokeWidth={3} strokeLinejoin="round" />
			<R x={x} y={y} w={w} h={h} f={fill} r={30} sw={3} />
			<path d={tail} fill={fill} />
			<rect x={me ? x + w - 60 : x + 4} y={y + h - 40} width={56} height={36} fill={fill} />
			{text.map((l, i) => <Tx key={i} x={x + 30} y={y + 64 + i * 50} s={38} a="start">{l}</Tx>)}
			<Tx x={x + w - 24} y={y + h - 16} s={24} a="end" c={read ? '#5a8ad0' : '#8a7aa0'}>{time}{me ? (read ? ' ✓✓' : ' ✓') : ''}</Tx>
		</g>
	);
};
/* on-screen keyboard (bottom of the 708 x 1448 screen); hit = index of the key being pressed */
export const Keyboard: React.FC<{y?: number; hit?: number}> = ({y = 900, hit = -1}) => {
	const rows = ['йцукенгшщзх', 'фывапролджэ', 'ячсмитьбю'];
	let n = 0;
	return (
		<g>
			<rect x={0} y={y} width={708} height={1448 - y} fill="#d8d2e0" />
			{rows.map((r, ri) => {
				const kw = 708 / 11;
				const x0 = (708 - r.length * kw) / 2;
				return [...r].map((ch, i) => {
					const k = n++;
					const on = k === hit;
					return (
						<g key={`${ri}${i}`}>
							<rect x={x0 + i * kw + 4} y={y + 24 + ri * 96} width={kw - 8} height={80} rx={10} fill={on ? '#b8acd0' : '#fffaf2'} stroke="#b8b0c4" strokeWidth={2} />
							<Tx x={x0 + i * kw + kw / 2} y={y + 78 + ri * 96} s={36} c="#3a3440">{ch}</Tx>
						</g>
					);
				});
			})}
			<rect x={160} y={y + 316} width={388} height={80} rx={10} fill="#fffaf2" stroke="#b8b0c4" strokeWidth={2} />
			<Tx x={354} y={y + 368} s={28} c="#8a8098">пробел</Tx>
			<rect x={20} y={y + 316} width={124} height={80} rx={10} fill="#c4bccf" />
			<Tx x={82} y={y + 368} s={30} c="#3a3440">123</Tx>
			<rect x={564} y={y + 316} width={124} height={80} rx={10} fill="#9a7ad8" />
			<path d="M 610 356 l 30 0 m -12 -12 l 12 12 l -12 12" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
		</g>
	);
};
