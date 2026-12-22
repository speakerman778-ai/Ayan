import React from 'react';
import {AnimeFig} from './AnimeFig';
import {CAST} from './Cast';
import {KissCtx} from './KissCtx';

/* Поцелуй и объятие: те же фигуры, что во всём фильме, лицом к зрителю (автор 2026-12-22: «не ставь их боком»).
   Головы наклонены друг к другу, губы сходятся в одной точке C. Мио стоит чуть впереди, ладони у него на груди. */
type V = [number, number];
const rot = ([x, y]: V, d: number): V => { const a = (d * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
const LEAN_Y = 1700; // hips: the body leans about this point

export type Pair47P = {
	t: number; c?: V; /** distance between the lips, px */ gap?: number; /** 0 = kiss, 1 = hug: cheek to cheek */ hug?: number; z?: number;
	exprG?: string; exprB?: string; flushG?: number; flushB?: number; lookG?: number; lookB?: number; tiltG?: number; tiltB?: number; /** the heart over the lips, 0..1 */ pop?: number;
};
export const Pair47: React.FC<Pair47P> = ({t, c = [540, 900], gap = 0, hug = 0, z = 1, exprG = 'kiss', exprB = 'kiss', flushG = 0.35, flushB = 0.5, lookG = 0.5, lookB = -0.5, tiltG = hug ? 17 : 25, tiltB = hug ? 17 : 25, pop = 0}) => {
	const sG = 0.28 * z, sB = 0.29 * z, near = Math.max(0, 1 - gap / 130), close = gap < 48 && !hug;
	const mx = hug ? 40 : 40 + 134 * near, dxG = 45, dxB = 50, dyG = 105, dyB = 125, lean = 4;
	// where the lips are, from the eye origin of an upright figure (units)
	const mouthOff = (sd: number, my: number, piv: number, dx: number, tilt: number, sh: number): V => { const q = rot([sd * mx, my - piv], tilt), p: V = [q[0] + sd * dx, q[1] + piv + sh]; const r = rot([p[0], p[1] - LEAN_Y], sd * lean); return [r[0], r[1] + LEAN_Y]; };
	const tG = -tiltG - lean, tB = tiltB + lean;
	const oG = mouthOff(1, 206, 290, dxG, tG, dyG), oB = mouthOff(-1, 198, 300, dxB, tB, dyB);
	const eG: V = [c[0] - gap / 2 - oG[0] * sG - hug * 60, c[1] - oG[1] * sG + hug * 34], eB: V = [c[0] + gap / 2 - oB[0] * sB + hug * 60, c[1] - oB[1] * sB - hug * 20];
	const D = (eB[0] - eG[0]) / sG; // his axis in her units
	const Dy = (eB[1] - eG[1]) / sG;
	const br = 5 * Math.sin(t * 2.1);
	const body = (e: V, s: number, sd: number, n: React.ReactNode) => <g transform={`rotate(${sd * lean} ${e[0]} ${e[1] + LEAN_Y * s})`}>{n}</g>;
	const he = (k: string) => <KissCtx.Provider value={{dx: -dxB, dy: dyB, mx: -mx, hideMouth: close}}>{body(eB, sB, -1,
		<AnimeFig key={k} who="boy" x={eB[0]} y={eB[1] + 3610 * sB} s={sB} o={CAST.yuki.o} lk={CAST.yuki.lk} dims={CAST.yuki.dims} t={t} handS={1.5} expr={exprB as 'calm'} look={lookB} tilt={tB} mouth={0.03} speak={false} flush={flushB}
			reachL={[-D * 0.9, 1330]} elbowL={[-520, 1230]} armR={[9, 6]} />)}</KissCtx.Provider>;
	const she = <KissCtx.Provider value={{dx: dxG, dy: dyG, mx, hideMouth: close}}>{body(eG, sG, 1,
		<AnimeFig who="girl" x={eG[0]} y={eG[1] + 3610 * sG} s={sG} o={CAST.yuna.o} lk={CAST.yuna.lk} dims={CAST.yuna.dims} t={t} handS={1.6} expr={exprG as 'calm'} look={lookG} tilt={tG} mouth={0.03} speak={false} flush={flushG}
			reachR={[D + (hug ? 60 : 90), 850 + Dy + br]} elbowR={[430, 1150]} reachL={[D + (hug ? -190 : 20), 1190 + Dy + br]} elbowL={[-360, 1270]} />)}</KissCtx.Provider>;
	const id = `k47${Math.round(c[0])}`; // his head and neck lie over her hair
	return (
		<g>
			<defs><clipPath id={id}><path d={`M ${c[0] - 400} ${c[1] - 900} H ${c[0] + 1200} V ${c[1] + (hug ? 210 : 196) * sB} H ${c[0] + 12} L ${c[0] - 60} ${c[1] + 90 * sB} H ${c[0] - 400} Z`} /></clipPath></defs>
			{he('a')}{she}
			<g clipPath={`url(#${id})`}>{he('b')}</g>
			{/* no drawn lips (author 2026-12-22): a heart pops where the mouths meet and beats softly */}
			{pop > 0.02 && <g transform={`translate(${c[0]} ${c[1] - 2}) scale(${z * pop * (1.12 + 0.07 * Math.sin(t * 5))})`}>
				<path d="M 0 20 C -30 0 -24 -22 -10 -22 C -4 -22 0 -16 0 -12 C 0 -16 4 -22 10 -22 C 24 -22 30 0 0 20 Z" fill="#f4607a" stroke="#1e1513" strokeWidth={4} strokeLinejoin="round" />
				<path d="M -15 -8 Q -14 -15 -9 -15" stroke="#ffd0d8" strokeWidth={4} fill="none" strokeLinecap="round" />
			</g>}
		</g>
	);
};
