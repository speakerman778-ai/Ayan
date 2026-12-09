import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COND, CondFont, Grade} from '../antarctica/Dusk';
import {Kid, Outfit} from '../antarctica/KidRig';
import {HPhone} from '../real/Film2';

// «Фальшивый парень»: пробные кадры. Кадр 0: коридор школы, знакомство. Кадр 1: у бабушки, неловкое фото.
export const VLAD: Outfit = {kind: 'jacket', accent: '#f2f0ea', accent2: '#e8a93a', top: '#2e4a7a', topSh: '#22385e', pants: '#4a5a78', pantsSh: '#3a4862', shoe: '#f2f0ea', shoeSh: '#c8c4ba', hair: '#3a2a20', hairHi: '#5a4636'};
export const ANYA: Outfit = {kind: 'dress', accent: '#ffffff', accent2: '#fbf2e2', top: '#f2a6b8', topSh: '#d8889c', pants: '#f4e8e0', pantsSh: '#d8c8c0', shoe: '#8a4a5a', shoeSh: '#6a3442', hair: '#3a2418', hairHi: '#7a5038'};
export const ZINA: Outfit = {kind: 'shawl', shawl: '#b04a3a', accent: '#f2c230', top: '#7a5a8a', topSh: '#62486f', pants: '#4a3e50', pantsSh: '#3a3040', shoe: '#5a3a2a', shoeSh: '#40281c', hair: '#dcd6cc', hairHi: '#f4f0ea'};
export const VL = {id: 'vlad', s: 0.44, headS: 1.08, outfit: VLAD, seed: 61, glasses: false};
export const AN = {id: 'anya', s: 0.42, headS: 1.05, outfit: ANYA, female: true, hairdo: 'long' as const, young: true, bigEyes: true, armS: 0.86, iris: '#7a4a2a', seed: 71};
export const ZN = {id: 'zina', s: 0.4, headS: 1.0, outfit: ZINA, female: true, old: true, hairdo: 'bun' as const, headwear: 'kerchief' as const, hat: '#c0473a', hatSh: '#9a3428', seed: 81};
export const FL = 1520;

const Plate: React.FC<{x: number; y: number; name: string; sub: string; c: string}> = ({x, y, name, sub, c}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: 'rotate(-3deg)', fontFamily: COND, fontWeight: 700}}>
		<div style={{background: c, color: '#2b1a10', fontSize: 64, padding: '4px 26px', borderRadius: 16, border: '6px solid #2b1a10', display: 'inline-block'}}>{name}</div>
		<div style={{background: '#fbf2e2', color: '#2b1a10', fontSize: 34, padding: '4px 18px', borderRadius: 12, border: '4px solid #2b1a10', marginTop: 8, marginLeft: 20}}>{sub}</div>
	</div>
);

export const Corridor: React.FC = () => (
	<g>
		<rect width={1080} height={1920} fill="#e9dcc0" />
		<rect y={980} width={1080} height={FL - 980} fill="#5f8a6a" />
		<rect y={970} width={1080} height={16} fill="#3e5e48" />
		{/* window with evening light */}
		<rect x={380} y={420} width={320} height={420} fill="#f2b878" stroke="#2b1a10" strokeWidth={8} />
		<line x1={540} y1={420} x2={540} y2={840} stroke="#2b1a10" strokeWidth={8} />
		<line x1={380} y1={630} x2={700} y2={630} stroke="#2b1a10" strokeWidth={8} />
		<path d="M380 840 L700 840 L860 1520 L220 1520 Z" fill="#ffd9a0" opacity={0.25} />
		{/* lockers */}
		{[0, 1, 2].map((i) => (
			<g key={i}>
				<rect x={30 + i * 100} y={700} width={92} height={820} fill="#7a96b8" stroke="#2b1a10" strokeWidth={6} />
				<rect x={50 + i * 100} y={740} width={52} height={10} rx={4} fill="#4e6a8a" />
				<rect x={50 + i * 100} y={770} width={52} height={10} rx={4} fill="#4e6a8a" />
				<rect x={100 + i * 100} y={1060} width={10} height={40} rx={4} fill="#2b1a10" />
			</g>
		))}
		<rect x={790} y={560} width={220} height={150} fill="#fbf2e2" stroke="#2b1a10" strokeWidth={6} />
		<text x={900} y={625} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#2b1a10">ДОСКА</text>
		<text x={900} y={668} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#c0392b">ПОЧЁТА</text>
		<rect y={FL} width={1080} height={400} fill="#a5764e" />
		{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={i * 200 - 60} y1={FL} x2={i * 260 - 260} y2={1920} stroke="#8a5f3c" strokeWidth={5} />)}
	</g>
);

export const Flat: React.FC = () => (
	<g>
		<rect width={1080} height={1920} fill="#d9b48a" />
		{Array.from({length: 12}).map((_, i) => Array.from({length: 14}).map((__, k) => (
			<circle key={i + '-' + k} cx={i * 100 + (k % 2) * 50} cy={k * 110 + 60} r={9} fill="#c49a70" />
		)))}
		{/* carpet on the wall */}
		<rect x={170} y={520} width={740} height={520} rx={10} fill="#8a2e2a" stroke="#2b1a10" strokeWidth={8} />
		<rect x={210} y={560} width={660} height={440} fill="none" stroke="#e8b04a" strokeWidth={10} />
		<path d="M540 600 L780 780 L540 960 L300 780 Z" fill="#2e4a6a" stroke="#e8b04a" strokeWidth={8} />
		<circle cx={540} cy={780} r={60} fill="#e8b04a" />
		{/* sofa */}
		<rect x={120} y={1180} width={840} height={260} rx={40} fill="#5a6e4a" stroke="#2b1a10" strokeWidth={8} />
		<rect x={80} y={1240} width={110} height={260} rx={40} fill="#4a5e3c" stroke="#2b1a10" strokeWidth={8} />
		<rect x={890} y={1240} width={110} height={260} rx={40} fill="#4a5e3c" stroke="#2b1a10" strokeWidth={8} />
		{/* lamp */}
		<path d="M900 300 L980 300 L1010 400 L870 400 Z" fill="#f2c26a" stroke="#2b1a10" strokeWidth={6} />
		<path d="M870 400 L1010 400 L1080 1000 L700 1000 Z" fill="#ffe2a0" opacity={0.2} />
		<rect y={FL} width={1080} height={400} fill="#7a4a30" />
		<rect x={60} y={FL + 60} width={960} height={260} rx={20} fill="#a8443a" opacity={0.85} />
	</g>
);

export const LoveProba: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#2b1a10'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
				<g transform="translate(540 1300) scale(1.5) translate(-540 -1300)">
				{f === 0 ? (
					<>
						<Corridor />
						<Kid {...VL} x={400} y={FL} look={0.7} lookY={-0.1} lid={0} brow={0.6} mouth="smile" blush={0.7} headTilt={-6} armL={[20, 40]} armR={[30, 70]} />
						<Kid {...AN} x={690} y={FL} look={-0.6} lookY={0.1} lid={0.35} brow={-0.4} mouth="pout" blush={0.6} tsun crossed headTilt={6} turn={-0.3} />
					</>
				) : (
					<>
						<Flat />
						<Kid {...VL} x={360} y={FL} look={0.2} lookY={0} lid={0} brow={0.5} mouth="O" blush={0.9} headTilt={4} armR={[100, 10]} handR="open" armL={[20, 30]} />
						<Kid {...AN} x={545} y={FL} look={-0.5} lookY={0} lid={0.2} brow={-0.2} mouth="pout" blush={0.9} tsun headTilt={-6} turn={-0.2} armL={[20, 30]} armR={[20, 30]} />
						<Kid {...ZN} x={800} y={FL + 40} look={-0.6} lookY={0} lid={0.3} brow={0.4} mouth="smile" armR={[30, 130]} hold={<HPhone />} holdRot={0} armL={[30, 60]} />
					</>
				)}
				</g>
				<Grade k={0.7} />
			</svg>
			{f === 0 ? (
				<>
					<Plate x={90} y={300} name="ВЛАД" sub="безнадёжно влюблён" c="#ffd24a" />
					<Plate x={600} y={360} name="АНЯ" sub="староста · отличница" c="#f6a8b8" />
				</>
			) : (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center', fontFamily: COND, fontWeight: 700, fontSize: 76, color: '#fff', textShadow: '0 4px 0 #2b1a10'}}>
					<span style={{color: '#f6a8b8'}}>Положи уже.</span>
				</div>
			)}
		</AbsoluteFill>
	);
};
