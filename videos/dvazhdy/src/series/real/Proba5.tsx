import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COND, CondFont, DayPlate, Grade, SoftSubs} from '../antarctica/Dusk';
import {Kid, KidProps, OL} from '../antarctica/KidRig';
import {GG, Garages, KID2, KID3} from './Sets';
import {reachArm} from '../okno/rig';
import {Dog, GO, LZ, PAL, phoneUp} from './Film2';

const W = (s: string, a: number) => s.split(' ').map((w, i) => ({text: w, start: a + i * 0.3, end: a + i * 0.3 + 0.28}));
const kid = (i: number, x: number, extra: Partial<KidProps> = {}): KidProps => {
	const hairs = [['#c89a5a', '#e0b87a'], ['#2a1c14', '#4a3a2e'], ['#a85a2a', '#c87a4a'], ['#6a3e24', '#8a5a3a']];
	const o = [KID2, KID3, {...KID3, top: '#8a5a9a', topSh: '#6e4880'}, KID2][i];
	return {id: 'p' + i, x, y: GG - 4, s: 0.4, headS: 1.08, outfit: {...o, hair: hairs[i][0], hairHi: hairs[i][1]}, seed: 70 + i, look: -0.6, lookY: 0, turn: -0.3, ...extra};
};
const Poster: React.FC<{flip?: boolean}> = () => (
	<g transform="translate(0 -40)">
		<rect x={-170} y={-70} width={340} height={140} rx={6} fill="#f6f2e6" stroke={OL} strokeWidth={6} />
		<text x={0} y={-12} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill="#d83a2a">
			ГОША,
		</text>
		<text x={0} y={44} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={46} fill="#2a4a8a">
			НЕ ПРОПУСТИ
		</text>
		<path d="M 120 -50 l 10 10 m 0 -10 l -10 10" stroke="#d83a2a" strokeWidth={4} />
	</g>
);
const Bench: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		{[-150, 150].map((l) => <rect key={l} x={l - 10} y={-80} width={20} height={80} fill="#4a3424" stroke={OL} strokeWidth={5} />)}
		<rect x={-200} y={-100} width={400} height={26} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
		<rect x={-200} y={-200} width={400} height={22} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
		<rect x={-200} y={-160} width={400} height={22} rx={6} fill="#a8743a" stroke={OL} strokeWidth={6} />
	</g>
);

export const Proba5: React.FC = () => {
	const f = useCurrentFrame();
	const t = 3;
	if (f === 0) {
		const g: KidProps = {...GO(true), id: 'go', x: 300, y: GG - 4, look: 0.7, lookY: 0, lid: 0.3, brow: 0.2, mouth: 'smile', turn: 0.4, headTilt: 6, armL: [16, 30], armR: [60, 110], handR: 'open'};
		const k0 = kid(0, 600, {mouth: 'O', brow: -0.3});
		const k1 = kid(1, 760, {glasses: true, mouth: 'X', lid: 0.35, look: -0.8});
		const k2 = kid(2, 920, {mouth: 'smile', look: -0.9, headwear: 'pompom', hat: '#3a7ac8', hatSh: '#2a5a98'});
		return (
			<AbsoluteFill style={{background: '#090705'}}>
				<CondFont />
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<g transform="translate(540 960) scale(1.35) translate(-600 -1430)">
						<Garages t={t} dawn={1}>
							<Kid {...g} />
							<Kid {...k0} {...phoneUp(k0, 0.45)} />
							<Kid {...k1} armL={[16, 30]} armR={[-30, 40]} armRBehind handR="fist" />
							<Kid {...k2} {...phoneUp(k2, 0.2)} />
						</Garages>
					</g>
					<Grade />
					<DayPlate text="ВОСКРЕСЕНЬЕ · МАТЧ 5 НА 5" y={220} />
				</svg>
				<SoftSubs words={W('Пацаны со двора выбрали — снимать.', 0)} t={1.2} y={1340} strong />
			</AbsoluteFill>
		);
	}
	const lz: KidProps = {...LZ, x: 470, y: GG - 120 + 0.42 * 330, noLegs: true, look: -0.4, lookY: 0.1, lid: 0.3, brow: 0.4, mouth: 'X', turn: -0.35, headTilt: -6, blush: 0.35, };
	const py = GG - 200;
	const lzA: KidProps = {...lz, armL: reachArm(lz, -1, 400, py), armR: reachArm(lz, 1, 540, py), handL: 'fist', handR: 'fist'};
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform="translate(540 960) scale(1.4) translate(-560 -1440)">
					<Garages t={t} dawn={1}>
						<Bench x={480} y={GG - 4} />
						<Kid {...lzA} />
						<g transform={`translate(470 ${py + 20}) scale(0.7)`}>
							<Poster />
						</g>
						<Kid {...PAL} id="pal" x={860} y={GG - 4} look={-0.6} lookY={0} lid={0.3} mouth="X" turn={-0.3} armL={[16, 30]} armR={[30, 60]} />
						<Dog x={720} y={GG + 6} s={0.8} t={t} sit />
					</Garages>
				</g>
				<Grade />
			</svg>
			<SoftSubs words={W('Я тут случайно. Плакат тоже случайно.', 0)} t={1.0} y={1340} strong color="#f6b8c8" />
		</AbsoluteFill>
	);
};
