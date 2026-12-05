import React from 'react';
import {hash} from '../../lib';
import {COND} from '../antarctica/Dusk';
import {LW, OL, Outfit} from '../antarctica/KidRig';
import {Facade, LIT, Sky} from './World';

/* ---------------- Bathroom (screen-sized set, floor y=1560) ---------------- */
export const BFLOOR = 1560;
export const LATCH = {x: 236, y: 1170};

export const BathSet: React.FC<{t: number; light?: number}> = ({t, light = 1}) => {
	const drip = (t * 0.8) % 1;
	return (
		<g>
			{/* tiles */}
			<rect x={-200} y={500} width={1500} height={1100} fill="#9fb4b8" />
			{Array.from({length: 22}).map((_, r) => (
				<line key={r} x1={-200} y1={520 + r * 50} x2={1300} y2={520 + r * 50} stroke="#8aa0a4" strokeWidth={4} />
			))}
			{Array.from({length: 32}).map((_, c) => (
				<line key={c} x1={-200 + c * 50} y1={500} x2={-200 + c * 50} y2={BFLOOR} stroke="#8aa0a4" strokeWidth={4} />
			))}
			<rect x={-200} y={1180} width={1500} height={BFLOOR - 1180} fill="#6a8a94" opacity={0.55} />
			<rect x={-200} y={1176} width={1500} height={14} fill="#4e6a74" />
			{/* ceiling + lamp */}
			<rect x={-200} y={470} width={1500} height={40} fill="#5e4e44" stroke={OL} strokeWidth={LW} />
			<ellipse cx={560} cy={530} rx={70} ry={22} fill="#f7e2b0" stroke={OL} strokeWidth={4} />
			<path d="M 500 545 L 620 545 L 960 1560 L 160 1560 Z" fill="#ffe9a0" style={{mixBlendMode: 'screen'}} opacity={0.09 * light} />
			{/* door with latch (left) */}
			<rect x={30} y={830} width={230} height={BFLOOR - 830} fill="#c8a478" stroke={OL} strokeWidth={LW} />
			<rect x={56} y={860} width={178} height={290} rx={8} fill="none" stroke="#a8845a" strokeWidth={6} />
			<rect x={56} y={1200} width={178} height={300} rx={8} fill="none" stroke="#a8845a" strokeWidth={6} />
			<circle cx={226} cy={1260} r={14} fill="#c9a050" stroke={OL} strokeWidth={4} />
			{/* latch: bolt slides right into the catch on the frame */}
			<rect x={LATCH.x - 60} y={LATCH.y - 14} width={56} height={28} rx={5} fill="#b8b0a0" stroke={OL} strokeWidth={4} />
			<rect x={LATCH.x - 20} y={LATCH.y - 7} width={58} height={14} rx={4} fill="#d8d0c0" stroke={OL} strokeWidth={3} />
			<rect x={LATCH.x + 24} y={LATCH.y - 18} width={20} height={36} rx={4} fill="#a8a090" stroke={OL} strokeWidth={4} />
			<rect x={LATCH.x - 40} y={LATCH.y - 24} width={10} height={14} rx={3} fill="#d8d0c0" stroke={OL} strokeWidth={2.5} />
			{/* towels on hooks */}
			{[0, 1].map((i) => (
				<g key={i} transform={`rotate(${Math.sin(t * 0.8 + i) * 1} ${300 + i * 70} 860)`}>
					<circle cx={300 + i * 70} cy={856} r={8} fill="#c9a050" stroke={OL} strokeWidth={3} />
					<path d={`M ${276 + i * 70} 860 L ${324 + i * 70} 860 L ${330 + i * 70} 1060 L ${270 + i * 70} 1060 Z`} fill={i ? '#e8a0a8' : '#f2c230'} stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<path d={`M ${274 + i * 70} 1020 L ${328 + i * 70} 1020`} stroke={OL} strokeWidth={3} opacity={0.5} />
				</g>
			))}
			{/* sink + mirror */}
			<rect x={360} y={760} width={170} height={200} rx={16} fill="#a7b8c0" stroke={OL} strokeWidth={LW} />
			<path d="M 380 780 L 420 780 L 384 840 Z" fill="#fff" opacity={0.3} />
			<rect x={350} y={980} width={190} height={24} rx={6} fill="#efe8da" stroke={OL} strokeWidth={4} />
			<rect x={330} y={1004} width={230} height={60} rx={20} fill="#efe8da" stroke={OL} strokeWidth={LW} />
			{/* wall-hung: brackets into the wall + drain trap going into the wall */}
			<path d="M 350 1050 L 350 1110 L 372 1110 L 380 1060 Z" fill="#9a958c" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<path d="M 540 1050 L 540 1110 L 518 1110 L 510 1060 Z" fill="#9a958c" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<circle cx={358} cy={1100} r={4} fill={OL} />
			<circle cx={532} cy={1100} r={4} fill={OL} />
			<path d="M 445 1064 L 445 1120 Q 445 1150 470 1150 Q 494 1150 494 1124 L 494 1112 L 560 1112" fill="none" stroke={OL} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
			<path d="M 445 1064 L 445 1120 Q 445 1150 470 1150 Q 494 1150 494 1124 L 494 1112 L 560 1112" fill="none" stroke="#c8c2b6" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
			<rect x={556} y={1098} width={18} height={28} rx={4} fill="#b8b0a0" stroke={OL} strokeWidth={3.5} />
			<path d="M 340 1064 Q 445 1080 550 1064" fill="none" stroke={OL} strokeWidth={3} opacity={0.35} />
			<path d="M 444 980 L 444 954 L 470 954" fill="none" stroke="#b8b0a0" strokeWidth={10} strokeLinecap="round" />
			{/* toothbrush cup */}
			<rect x={366} y={950} width={28} height={30} rx={4} fill="#6aa0c0" stroke={OL} strokeWidth={3} />
			<line x1={374} y1={950} x2={368} y2={918} stroke="#c9473a" strokeWidth={5} />
			<line x1={386} y1={950} x2={392} y2={922} stroke="#5f9e55" strokeWidth={5} />
			{/* washing machine */}
			<rect x={280} y={1250} width={200} height={300} rx={14} fill="#e8e4dc" stroke={OL} strokeWidth={LW} />
			<rect x={280} y={1250} width={200} height={50} rx={10} fill="#d8d2c4" stroke={OL} strokeWidth={4} />
			<circle cx={440} cy={1275} r={12} fill="#b8b0a0" stroke={OL} strokeWidth={3} />
			<circle cx={380} cy={1420} r={74} fill="#5a6a74" stroke={OL} strokeWidth={LW} />
			<circle cx={380} cy={1420} r={54} fill="#7a8e98" stroke={OL} strokeWidth={4} />
			<path d="M 350 1390 Q 360 1380 376 1384" stroke="#fff" strokeWidth={5} fill="none" opacity={0.5} />
			<path d="M 300 1250 Q 290 1230 320 1226 L 340 1250 Z" fill="#e8a0a8" stroke={OL} strokeWidth={3} />
			{/* shelf with bottles */}
			<rect x={590} y={900} width={260} height={14} fill="#efe8da" stroke={OL} strokeWidth={4} />
			{['#e8a93a', '#6aa0c0', '#c9473a', '#f2ead8', '#8a6aa0'].map((c, i) => (
				<rect key={i} x={604 + i * 48} y={846 + (i % 2) * 12} width={30} height={54 - (i % 2) * 12} rx={8} fill={c} stroke={OL} strokeWidth={3.5} />
			))}
			{/* shower rail + curtain */}
			<line x1={560} y1={760} x2={1080} y2={760} stroke="#b8b0a0" strokeWidth={8} />
			<path d={`M 940 762 L 1080 762 L 1080 1290 Q ${1000 + Math.sin(t * 1.1) * 6} 1300 ${940 + Math.sin(t * 1.1) * 8} 1290 Z`} fill="#c8e0e0" opacity={0.85} stroke={OL} strokeWidth={4} />
			{[960, 990, 1020, 1050].map((xx) => (
				<line key={xx} x1={xx} y1={770} x2={xx + Math.sin(t * 1.1) * 4} y2={1280} stroke="#a0c4c4" strokeWidth={5} />
			))}
			{/* tap with a drip */}
			<path d="M 1000 1150 L 1000 1120 L 960 1120" fill="none" stroke="#b8b0a0" strokeWidth={14} strokeLinecap="round" />
			<circle cx={960} cy={1146 + drip * 120} r={6} fill="#cfe6ff" opacity={1 - drip} />
			{/* bathtub */}
			<rect x={540} y={1290} width={540} height={36} rx={16} fill="#f4f0e8" stroke={OL} strokeWidth={LW} />
			<rect x={556} y={1326} width={508} height={BFLOOR - 1326} fill="#e8e2d6" stroke={OL} strokeWidth={LW} />
			<path d="M 980 1330 L 1060 1330 L 1060 1550 L 1010 1550 Z" fill="#d6cec0" />
			{/* rubber duck on the rim */}
			<g transform={`translate(1020 1290) rotate(${Math.sin(t * 2) * 4})`}>
				<ellipse cx={0} cy={-18} rx={26} ry={18} fill="#f2c230" stroke={OL} strokeWidth={3.5} />
				<circle cx={12} cy={-40} r={14} fill="#f2c230" stroke={OL} strokeWidth={3.5} />
				<path d="M 24 -40 l 14 4 l -14 4 Z" fill="#e8742a" stroke={OL} strokeWidth={2.5} />
				<circle cx={15} cy={-44} r={2.5} fill={OL} />
			</g>
			{/* floor */}
			<rect x={-200} y={BFLOOR} width={1500} height={400} fill="#5a6e74" />
			{Array.from({length: 16}).map((_, i) => (
				<line key={i} x1={-200 + i * 100} y1={BFLOOR} x2={-260 + i * 100} y2={1920} stroke="#4a5e64" strokeWidth={4} />
			))}
			<rect x={-200} y={BFLOOR - 4} width={1500} height={12} fill="#3e4e54" stroke={OL} strokeWidth={4} />
			{/* mat + laundry basket */}
			<ellipse cx={720} cy={BFLOOR + 40} rx={200} ry={26} fill="#6aa060" stroke={OL} strokeWidth={4} />
			<path d="M 80 1560 L 96 1640 L 214 1640 L 230 1560 Z" fill="#c8a070" stroke={OL} strokeWidth={4} transform="translate(0 0)" opacity={0} />
		</g>
	);
};

/** Knees + shins of a sitting kid seen from the front (knees up). x centre, y = floor (seat) line, s scale. */
export const Knees: React.FC<{x: number; y: number; s: number; O: Outfit; spread?: number}> = ({x, y, s, O, spread = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{[-1, 1].map((sd) => (
			<g key={sd} transform={`translate(${sd * (54 + spread)} 0)`}>
				<rect x={-50} y={-250} width={100} height={250} rx={46} fill={O.pants} stroke={OL} strokeWidth={8.4} />
				<path d={`M ${sd * 22} -220 L ${sd * 22} -20`} stroke={O.pantsSh} strokeWidth={16} strokeLinecap="round" />
				<path d="M -56 -30 Q -60 30 0 34 Q 60 30 56 -30 Z" fill={O.shoe} stroke={OL} strokeWidth={8.4} strokeLinejoin="round" />
			</g>
		))}
	</g>
);

/* ---------------- Opposite block, entrance 2: stairwell + Gena's door ---------------- */
export const LANDING = 1180; // floor-5 landing level
export const GDOOR = {x0: 520, x1: 700};

export const Stairwell: React.FC<{t: number; open: number; blue?: number}> = ({t, open, blue = 0}) => {
	const steps = 9;
	const sx0 = 40;
	const sx1 = 470;
	const sy0 = 1700;
	const rise = (sy0 - LANDING) / steps;
	const run = (sx1 - sx0) / steps;
	const fl = Math.sin(t * 23) > -0.85 ? 1 : 0.5;
	return (
		<g>
			<rect x={-300} y={300} width={1700} height={1700} fill="#6a7a74" />
			<rect x={-300} y={LANDING - 260} width={1700} height={260} fill="#5a6a64" />
			<rect x={-300} y={1200} width={1700} height={800} fill="#3e544e" opacity={0.6} />
			{/* scribbles and peeling paint */}
			<path d="M 120 1080 q 20 -20 40 0 q 20 20 40 0 M 760 980 l 40 10 l -10 20" stroke="#2a3430" strokeWidth={4} fill="none" opacity={0.5} />
			<ellipse cx={880} cy={860} rx={50} ry={30} fill="#7a8a84" />
			{/* stairwell window with siren light */}
			<rect x={100} y={560} width={160} height={240} fill="#1b1822" stroke={OL} strokeWidth={LW} />
			<rect x={100} y={560} width={160} height={240} fill={Math.sin(t * 8) > 0 ? '#3a6ae0' : '#e03a3a'} opacity={0.35 * blue} />
			<line x1={180} y1={560} x2={180} y2={800} stroke={OL} strokeWidth={6} />
			<rect x={88} y={800} width={184} height={16} fill="#8a9a94" stroke={OL} strokeWidth={4} />
			{/* electric box + wires */}
			<rect x={780} y={620} width={140} height={190} fill="#5a6470" stroke={OL} strokeWidth={LW} />
			<path d="M 850 620 L 850 400 M 870 620 Q 900 500 1100 520" stroke={OL} strokeWidth={5} fill="none" />
			<path d="M 820 700 l 30 -40 l -10 34 l 30 -6 l -34 46 l 10 -34 Z" fill="#e8c050" stroke={OL} strokeWidth={2.5} />
			{/* mailbox-like number plate */}
			<rect x={GDOOR.x1 + 30} y={LANDING - 330} width={70} height={44} rx={6} fill="#3e5a8a" stroke={OL} strokeWidth={3.5} />
			<text x={GDOOR.x1 + 65} y={LANDING - 296} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#f2ead8">
				54
			</text>
			{/* Gena's door on the back wall: dark gap grows as the leaf swings inward */}
			<rect x={GDOOR.x0 - 16} y={LANDING - 400} width={GDOOR.x1 - GDOOR.x0 + 32} height={400} fill="#4a3a32" stroke={OL} strokeWidth={LW} />
			<rect x={GDOOR.x0} y={LANDING - 386} width={GDOOR.x1 - GDOOR.x0} height={386} fill="#120e10" />
			<rect x={GDOOR.x0} y={LANDING - 386} width={(GDOOR.x1 - GDOOR.x0) * (1 - open * 0.82)} height={386} fill="#7a4a36" stroke={OL} strokeWidth={LW} />
			{open < 0.5 &&
				[0, 1].map((r) => (
					<rect key={r} x={GDOOR.x0 + 20} y={LANDING - 360 + r * 180} width={(GDOOR.x1 - GDOOR.x0) * (1 - open * 0.82) - 40} height={150} rx={6} fill="none" stroke="#5e3626" strokeWidth={5} />
				))}
			<circle cx={GDOOR.x0 + (GDOOR.x1 - GDOOR.x0) * (1 - open * 0.82) - 24} cy={LANDING - 190} r={10} fill="#c9a050" stroke={OL} strokeWidth={3} />
			{/* doormat */}
			<rect x={GDOOR.x0 - 10} y={LANDING - 10} width={GDOOR.x1 - GDOOR.x0 + 20} height={14} rx={4} fill="#8a6a3a" stroke={OL} strokeWidth={3} />
			{/* landing slab */}
			<rect x={300} y={LANDING} width={1100} height={40} fill="#8a8278" stroke={OL} strokeWidth={LW} />
			{/* the flight of stairs */}
			<path
				d={`M ${sx0 - 60} ${sy0 + 40} L ${sx0 - 60} ${sy0} ${Array.from({length: steps})
					.map((_, i) => `L ${sx0 + i * run} ${sy0 - i * rise} L ${sx0 + i * run} ${sy0 - (i + 1) * rise} L ${sx0 + (i + 1) * run} ${sy0 - (i + 1) * rise}`)
					.join(' ')} L ${sx1 + 40} ${LANDING} L ${sx1 + 40} ${LANDING + 40} L ${sx0 + 60} ${sy0 + 40} Z`}
				fill="#8a8278"
				stroke={OL}
				strokeWidth={LW}
				strokeLinejoin="round"
			/>
			{/* railing */}
			<path d={`M ${sx0 - 20} ${sy0 - 210} L ${sx1 + 20} ${LANDING - 210}`} stroke="#5a3a2a" strokeWidth={14} strokeLinecap="round" />
			{Array.from({length: steps + 1}).map((_, i) => (
				<line key={i} x1={sx0 + i * run} y1={sy0 - i * rise - 200} x2={sx0 + i * run} y2={sy0 - i * rise} stroke={OL} strokeWidth={4} />
			))}
			{/* flickering lamp */}
			<rect x={900} y={330} width={140} height={18} rx={8} fill="#e8f2ee" opacity={fl} stroke={OL} strokeWidth={3} />
			<path d={`M 940 348 L 1000 348 L 1300 ${LANDING} L 640 ${LANDING} Z`} fill="#e8f2ee" style={{mixBlendMode: 'screen'}} opacity={0.08 * fl} />
		</g>
	);
};

/** y of the stairs surface at x (for walkers). */
export const stairY = (x: number) => {
	const sx0 = 40;
	const sx1 = 470;
	const sy0 = 1700;
	if (x <= sx0) return sy0;
	if (x >= sx1) return LANDING;
	return sy0 - ((x - sx0) / (sx1 - sx0)) * (sy0 - LANDING);
};

/** Cat-food bag held in a hand (hand-local, pointing down). */
export const FoodBag: React.FC = () => (
	<g transform="translate(0 70)">
		<path d="M -60 -20 L 60 -20 L 70 160 L -70 160 Z" fill="#e8a93a" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
		<path d="M -60 -20 L -50 -50 L 50 -50 L 60 -20 Z" fill="#c9873a" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
		<circle cx={0} cy={60} r={36} fill="#f2ead8" stroke={OL} strokeWidth={5} />
		<path d="M -22 40 l 6 -22 l 10 16 M 22 40 l -6 -22 l -10 16" fill="#f2ead8" stroke={OL} strokeWidth={4} />
		<circle cx={-12} cy={58} r={4} fill={OL} />
		<circle cx={12} cy={58} r={4} fill={OL} />
		<text x={0} y={130} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#7a3a1a">
			КОРМ
		</text>
	</g>
);

/* ---------------- Gena's room: binoculars + the wall of window photos ---------------- */
const WinPhoto: React.FC<{x: number; y: number; seed: number; daisy?: boolean; rot?: number; hi?: number}> = ({x, y, seed, daisy, rot = 0, hi = 0}) => {
	const c = ['#b5503e', '#5f7d6a', '#8a6aa0', '#c08a3a', '#4f6a8a', '#d8c49a'][Math.floor(hash(seed) * 6)];
	const kind = Math.floor(hash(seed + 7) * 3);
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot})`}>
			{hi > 0 && <rect x={-58} y={-68} width={116} height={146} fill="#fa625b" opacity={0.35 * hi} />}
			<rect x={-50} y={-60} width={100} height={130} fill="#ece4d6" stroke={OL} strokeWidth={3.5} />
			<rect x={-42} y={-52} width={84} height={96} fill="#6a5a4e" />
			<rect x={-32} y={-44} width={64} height={80} fill={daisy ? '#2a2530' : LIT} opacity={daisy ? 1 : 0.85} />
			{daisy ? (
				<g>
					<rect x={-32} y={-44} width={30} height={80} fill="#d8c49a" />
					<rect x={2} y={-44} width={30} height={80} fill="#d8c49a" />
					{[0, 1, 2, 3, 4, 5].map((i) => (
						<circle key={i} cx={-24 + (i % 2) * 30 + (i % 3) * 4} cy={-34 + Math.floor(i / 2) * 26} r={6} fill="#f4efe2" stroke="#e8b23a" strokeWidth={4} />
					))}
				</g>
			) : kind === 0 ? (
				<g>
					<path d="M -32 -44 L -14 -44 Q -18 0 -10 36 L -32 36 Z M 32 -44 L 14 -44 Q 18 0 10 36 L 32 36 Z" fill={c} />
				</g>
			) : kind === 1 ? (
				<g fill="#4a5a3a">
					<rect x={-20} y={20} width={14} height={16} fill="#9a5a3a" />
					<circle cx={-13} cy={12} r={10} />
					<rect x={8} y={22} width={12} height={14} fill="#9a5a3a" />
				</g>
			) : (
				Array.from({length: 5}).map((_, i) => <line key={i} x1={-32} y1={-36 + i * 16} x2={32} y2={-36 + i * 16} stroke="#c99a50" strokeWidth={4} />)
			)}
			<line x1={0} y1={-44} x2={0} y2={36} stroke={OL} strokeWidth={3} />
			<circle cx={0} cy={-56} r={5} fill="#c9473a" stroke={OL} strokeWidth={2} />
			<text x={-40} y={64} fontFamily={COND} fontWeight={700} fontSize={14} fill="#6a5a4e">
				{`${3 + Math.floor(hash(seed + 2) * 5)}/${1 + Math.floor(hash(seed + 3) * 9)}`}
			</text>
		</g>
	);
};

export const PHOTO_DAISY = {x: 520, y: 980};

export const GenaRoom: React.FC<{t: number; hi?: number}> = ({t, hi = 0}) => (
	<g>
		<rect x={-200} y={300} width={1500} height={1700} fill="#2e2a2c" />
		{Array.from({length: 40}).map((_, i) => (
			<line key={i} x1={-200 + i * 44} y1={300} x2={-200 + i * 44} y2={1560} stroke="#2a2628" strokeWidth={12} />
		))}
		{/* photo wall */}
		<rect x={60} y={560} width={760} height={760} fill="#3a3430" opacity={0.5} />
		{Array.from({length: 6}).map((_, r) =>
			Array.from({length: 6}).map((__, c) => {
				const seed = r * 6 + c;
				const x = 120 + c * 130 + (hash(seed + 30) - 0.5) * 14;
				const y = 640 + r * 148 + (hash(seed + 40) - 0.5) * 12;
				const daisy = r === 2 && c === 3;
				return <WinPhoto key={seed} x={daisy ? PHOTO_DAISY.x : x} y={daisy ? PHOTO_DAISY.y : y} seed={seed} daisy={daisy} rot={(hash(seed + 9) - 0.5) * 10} hi={daisy ? hi : 0} />;
			}),
		)}
		{/* red string connecting some photos */}
		<path d="M 120 640 L 380 788 L 520 980 L 770 1084" stroke="#c9473a" strokeWidth={3} fill="none" opacity={0.7} />
		{/* window with binoculars on tripod */}
		<rect x={880} y={620} width={300} height={420} fill="#1b1822" stroke={OL} strokeWidth={LW} />
		<g>
			<defs>
				<clipPath id="okGW">
					<rect x={880} y={620} width={300} height={420} />
				</clipPath>
			</defs>
			<g clipPath="url(#okGW)">
				<g transform="translate(880 620) scale(0.3)">
					<Sky t={t} night={1} />
				</g>
				{/* Sonya's block seen from here: lit windows, one with daisy curtains */}
				<rect x={900} y={700} width={300} height={400} fill="#4e4440" />
				{[0, 1].map((c) =>
					[0, 1, 2].map((r) => (
						<rect key={`${c}${r}`} x={930 + c * 130} y={720 + r * 110} width={90} height={80} fill={r === 1 && c === 0 ? '#3a3238' : LIT} opacity={0.85} stroke={OL} strokeWidth={3} />
					)),
				)}
				<rect x={930} y={830} width={44} height={80} fill="#d8c49a" />
				<rect x={976} y={830} width={44} height={80} fill="#d8c49a" />
			</g>
		</g>
		<line x1={1030} y1={620} x2={1030} y2={1040} stroke={OL} strokeWidth={8} />
		<rect x={860} y={1040} width={340} height={20} fill="#4a4440" stroke={OL} strokeWidth={4} />
		{/* tripod + binoculars */}
		<g transform="translate(960 1560)">
			<path d="M 0 -560 L -90 0 M 0 -560 L 90 0 M 0 -560 L 10 0" stroke="#1c1a1e" strokeWidth={12} />
			<path d="M 0 -560 L -90 0 M 0 -560 L 90 0 M 0 -560 L 10 0" stroke="#3a3840" strokeWidth={5} />
			<g transform="translate(0 -590) rotate(-8)">
				<rect x={-10} y={-56} width={120} height={50} rx={18} fill="#2a2a30" stroke={OL} strokeWidth={5} />
				<rect x={-10} y={4} width={120} height={50} rx={18} fill="#2a2a30" stroke={OL} strokeWidth={5} />
				<ellipse cx={112} cy={-31} rx={10} ry={22} fill="#8ab0d0" stroke={OL} strokeWidth={4} />
				<ellipse cx={112} cy={29} rx={10} ry={22} fill="#8ab0d0" stroke={OL} strokeWidth={4} />
				<rect x={-20} y={-14} width={50} height={28} rx={6} fill="#1c1c20" stroke={OL} strokeWidth={4} />
			</g>
		</g>
		{/* desk with printer, cat food bags, bowl */}
		<rect x={60} y={1380} width={360} height={18} fill="#5a4030" stroke={OL} strokeWidth={4} />
		<rect x={80} y={1398} width={16} height={162} fill="#4a3426" />
		<rect x={384} y={1398} width={16} height={162} fill="#4a3426" />
		<rect x={110} y={1300} width={170} height={80} rx={8} fill="#c8c2b6" stroke={OL} strokeWidth={4} />
		<rect x={130} y={1290} width={130} height={14} fill="#f2ead8" stroke={OL} strokeWidth={2.5} />
		<circle cx={256} cy={1340} r={6} fill={Math.sin(t * 5) > 0 ? '#5fe0a0' : '#2a4a3a'} />
		{[0, 1, 2].map((i) => (
			<g key={i} transform={`translate(${500 + i * 90} ${1560}) rotate(${(i - 1) * 4})`}>
				<path d="M -40 0 L -46 -150 L 46 -150 L 40 0 Z" fill="#e8a93a" stroke={OL} strokeWidth={5} />
				<circle cx={0} cy={-90} r={22} fill="#f2ead8" stroke={OL} strokeWidth={3.5} />
			</g>
		))}
		{/* floor */}
		<rect x={-200} y={1560} width={1500} height={400} fill="#241c18" />
		<rect x={-200} y={1556} width={1500} height={16} fill="#1c1512" stroke={OL} strokeWidth={4} />
		<ellipse cx={330} cy={1600} rx={36} ry={12} fill="#c9473a" stroke={OL} strokeWidth={3} />
	</g>
);

/* ---------------- Police car ---------------- */
export const PoliceCar: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
	const blink = Math.sin(t * 10) > 0;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={6} rx={250} ry={20} fill="#000" opacity={0.3} />
			<circle cx={0} cy={-170} r={200} fill={blink ? '#3a6ae0' : '#e03a3a'} opacity={0.12} />
			<path d="M -240 -30 L -230 -100 L -130 -110 L -80 -180 L 90 -180 L 150 -110 L 236 -96 L 244 -30 Z" fill="#eeeae2" stroke={OL} strokeWidth={LW} strokeLinejoin="round" />
			<path d="M -70 -170 L -10 -170 L -10 -112 L -116 -112 Z M 4 -170 L 84 -170 L 132 -112 L 4 -112 Z" fill="#8ab0d0" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
			<rect x={-236} y={-84} width={476} height={30} fill="#2f5aa8" />
			<text x={0} y={-62} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={24} fill="#fff" letterSpacing={3}>
				ПОЛИЦИЯ
			</text>
			<rect x={-50} y={-200} width={100} height={22} rx={6} fill="#2a2a30" stroke={OL} strokeWidth={4} />
			<rect x={-46} y={-198} width={44} height={18} rx={4} fill={blink ? '#5a8aff' : '#24305a'} />
			<rect x={2} y={-198} width={44} height={18} rx={4} fill={blink ? '#5a2020' : '#ff4a3a'} />
			{[-150, 150].map((wx) => (
				<g key={wx}>
					<circle cx={wx} cy={-24} r={42} fill="#2a2420" stroke={OL} strokeWidth={LW} />
					<circle cx={wx} cy={-24} r={18} fill="#8a8680" stroke={OL} strokeWidth={3} />
				</g>
			))}
			<circle cx={232} cy={-70} r={10} fill="#fff6d0" />
			<path d="M 240 -76 L 520 -130 L 520 0 Z" fill="#fff2c2" opacity={0.12} />
		</g>
	);
};
