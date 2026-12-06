import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COND, CondFont, DayPlate, Grade} from '../antarctica/Dusk';
import {Kid, KidProps, OL, drift} from '../antarctica/KidRig';
import {Ball, GG, GOSHA_FIT, Garages, KID2, KID3, TIMUR} from './Sets';
import {Dog, GO, LZ, Post, phoneUp} from './Film2';

/** chain-link fence (the crowd stands behind it) */
export const Fence: React.FC<{x0: number; x1: number; h?: number; y?: number}> = ({x0, x1, h = 400, y = GG}) => (
	<g transform={`translate(0 ${y - GG})`}>
		<rect x={x0 - 400} y={GG - 4} width={x1 - x0 + 800} height={10} fill="#000" opacity={0.25} />
		<g stroke="#9aa0a6" strokeWidth={3} opacity={0.55}>
			{Array.from({length: Math.ceil((x1 - x0 + h) / 34)}).map((_, k) => (
				<g key={k}>
					<line x1={x0 + k * 34} y1={GG - h} x2={x0 + k * 34 - h} y2={GG} />
					<line x1={x0 + k * 34 - h} y1={GG - h} x2={x0 + k * 34} y2={GG} />
				</g>
			))}
		</g>
		<rect x={x0 - 400} y={GG - h - 8} width={x1 - x0 + 800} height={12} fill="#7a8088" stroke={OL} strokeWidth={4} />
		{Array.from({length: Math.ceil((x1 - x0) / 300) + 3}).map((_, k) => (
			<rect key={k} x={x0 - 300 + k * 300} y={GG - h - 10} width={16} height={h + 10} fill="#6a7078" stroke={OL} strokeWidth={4} />
		))}
	</g>
);

export const Score: React.FC<{a: number; b: number}> = ({a, b}) => (
	<g transform="translate(540 340)">
		<rect x={-280} y={-44} width={560} height={88} rx={14} fill="rgba(22,15,12,0.9)" stroke="#b4946e" strokeOpacity={0.7} strokeWidth={2} />
		<text x={-160} y={17} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={48} fill="#f2f0ea">ТИМУР</text>
		<text x={0} y={19} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={58} fill="#fbd75e">{a} : {b}</text>
		<text x={160} y={17} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={48} fill="#7ac84a">ГОША</text>
	</g>
);

const Crowd: React.FC<{t: number; xs: number[]}> = ({t, xs}) => (
	<g>
		{xs.map((x, i) => {
			const o = [KID2, KID3, TIMUR, KID2][i % 4];
			const P: KidProps = {id: 'c' + i, x, y: GG - 80, s: 0.34, headS: 1.1, outfit: i % 4 === 2 ? {...KID3, top: '#8a5a9a', topSh: '#6e4880'} : o, seed: 60 + i, look: 0, lookY: 0.2, mouth: i % 2 ? 'smile' : 'O', turn: (i % 3 - 1) * 0.2, headTilt: drift(t, 60 + i, 3)};
			return <Kid key={i} {...P} {...(i % 2 === 0 ? phoneUp(P) : {armL: [30, 120], armR: [30, 120]})} />;
		})}
	</g>
);

/** Trial frames for episode 3: 0 = hook in the tyre goal, 1 = tsundere Liza at the fence. */
export const Proba3: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const B = f >= 30;
	const knees = Math.sin(t * 40) * 5;
	const go: KidProps = {...GO(true), x: 530, y: GG - 4, look: 0.3, lookY: 0.2, lid: 0, brow: -0.6, mouth: 'O', turn: 0.15, legL: [-14 + knees, 18], legR: [14 - knees, 18], armL: [48, 40], armR: [48, 40], handL: 'open', handR: 'open', lean: 6, headTilt: drift(t, 5, 2)};
	const tim: KidProps = {...({id: 'tim', s: 0.45, headS: 1.08, outfit: TIMUR, seed: 11} as KidProps), x: 890, y: GG + 230, look: -0.8, lookY: 0, lid: 0.35, brow: 0.6, mouth: 'smile', turn: -0.5, armL: [16, 30], armR: [16, 30], legL: [-4, 3], legR: [30, 40]};
	const lz: KidProps = {...LZ, x: 840, y: GG - 80, s: 0.4, crossed: true, tsun: true, brow: 0.7, mouth: 'pout', turn: 0.6, look: 1, lookY: -0.1, lid: 0.3, headTilt: -8 + drift(t, 41, 2)} as KidProps;
	const goB: KidProps = {...GO(true), x: 430, y: GG - 4, look: 1, lookY: 0, lid: 0.1, brow: -0.3, mouth: 'smile', turn: 0.5, blush: 0.8, headTilt: 5, armL: [16, 30], armR: [16, 30]};
	const cam = B ? 'translate(540 960) scale(1.55) translate(-640 -1290)' : 'translate(540 960) scale(1.3) translate(-560 -1190)';
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={cam}>
					<Garages t={t} dawn={1}>
						{!B ? (
							<>
								<Crowd t={t} xs={[150, 445, 660, 970]} />
								<Fence x0={-300} x1={1500} h={250} y={GG - 60} />
								<Post x={300} />
								<Post x={760} />
								<Kid {...go} />
								<Kid {...tim} />
								<Ball x={812} y={GG + 214} r={26} />
							</>
						) : (
							<>
								<ellipse cx={840} cy={GG - 78} rx={70} ry={10} fill="#000" opacity={0.3} />
								<Kid {...lz} />
								<Dog x={700} y={GG - 72} s={0.5} t={t} sit />
								<Fence x0={600} x1={1400} h={250} y={GG - 60} />
								<Post x={250} />
								<Kid {...goB} />
							</>
						)}
					</Garages>
				</g>
				<Grade k={1} />
				<DayPlate text="СУББОТА · 5 ПЕНАЛЬТИ" y={220} />
				<Score a={0} b={0} />
			</svg>
		</AbsoluteFill>
	);
};
