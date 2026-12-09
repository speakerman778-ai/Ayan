import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {timeWords} from '../../subs/Karaoke';
import {COND, CondFont, CutFlash, DayPlate, Flakes, Grade, Peng, RoomDusk, SoftSubs, StationDusk, Tablet} from './Dusk';
import {ANTON_HOME, ANTON_OUT, Kid, drift, kf, mouthAt} from './KidRig';

export const MOTION_SECONDS = 8.5;
const CUT = 4.0;

/** Loudspeaker / off-screen voice: italic with speaker icon. */
export const SpeakerSub: React.FC<{text: string; t: number; t0: number; t1: number; y?: number}> = ({text, t, t0, t1, y = 1408}) => {
	if (t < t0 || t > t1 + 0.4) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y - 46, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
			<svg width={52} height={52} viewBox="0 0 24 24">
				<path d="M3 9 H7 L12 5 V19 L7 15 H3 Z" fill="#f5e3b8" />
				<path d="M15 9 Q17 12 15 15 M17.5 7 Q21 12 17.5 17" stroke="#f5e3b8" strokeWidth={2} fill="none" strokeLinecap="round" />
			</svg>
			<span style={{fontFamily: COND, fontWeight: 700, fontStyle: 'italic', fontSize: 76, color: '#f5e3b8', textShadow: '0 2px 8px rgba(9,7,5,0.55)'}}>{text}</span>
		</div>
	);
};

/** Forced blink at time b (5 frames: .5 1 1 .4 0). */
const blinkAt = (t: number, b: number) => {
	const f = Math.floor((t - b) * 30);
	return f >= 0 && f < 5 ? [0.5, 1, 1, 0.4, 0][f] : 0;
};

/** Camera: centred push-in +5% over the shot, ease-in-out. */
const Cam: React.FC<{t: number; dur: number; children: React.ReactNode}> = ({t, dur, children}) => {
	const k = kf(t, [
		[0, 1],
		[dur, 1.05],
	]);
	return <g transform={`translate(540 1005) scale(${k}) translate(-540 -1005)`}>{children}</g>;
};

const SUB1 = timeWords('Твои первые соседи — пингвины Адели.', 0.3, 2.9);
const SUB2 = timeWords('А мультики с материка не грузятся.', 0.15, 1.9);
const SUB3 = timeWords('Ну грузись уже!', 3.0, 3.9);

const Outside: React.FC<{t: number}> = ({t}) => {
	const waveEnv = kf(t, [
		[2.08, 0],
		[2.15, 1, 'lin'],
		[3.05, 1],
		[3.12, 0, 'lin'],
	]);
	const elbowWave = 20 + 20 * Math.sin(((t - 2.1) / 0.33) * Math.PI * 2) * waveEnv;
	const raised = t >= 1.8 && t < 3.85;
	const armRA = kf(t, [
		[1.8, 6],
		[2.05, 165, 'out'],
		[3.5, 165],
		[3.82, 6],
	]);
	const armRB = raised
		? t < 1.88
			? kf(t, [
					[1.8, 14],
					[1.88, 110, 'out'],
				])
			: t < 2.05
				? kf(t, [
						[1.88, 110],
						[2.05, 20, 'out'],
					])
				: t < 3.5
					? elbowWave
					: kf(t, [
							[3.5, 20],
							[3.82, 14],
						])
		: 14;
	const pupilJump = t >= 1.05;
	const px = kf(t, [
		[0.3, 1160],
		[2.4, 830],
	]);
	const moving = t > 0.3 && t < 2.4;
	const hop = moving ? Math.abs(Math.sin(t * 9)) * 12 : 0;
	const rock = moving ? Math.sin(t * 9) * 9 : 0;
	return (
		<>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<Cam t={t} dur={CUT}>
					<StationDusk t={t} />
					<Peng x={250} y={1300} s={0.8} t={t} seed={1} />
					<Peng x={130} y={1380} s={0.92} t={t} seed={2} />
					<Kid
						id="mo"
						x={560}
						y={1270}
						s={0.86}
						outfit={ANTON_OUT}
						look={pupilJump ? 0.9 : -0.5}
						lookY={pupilJump ? 0.45 : 0.2}
						lid={Math.max(0.18, blinkAt(t, 1.0))}
						turn={kf(t, [
							[1.05, -0.3],
							[1.45, 0.5],
						])}
						headTilt={
							kf(t, [
								[1.1, 0],
								[1.5, 6],
							]) + drift(t, 1, 1)
						}
						mouth={t > 1.5 ? 'smile' : 'X'}
						armR={[armRA, armRB]}
						handR={t > 1.84 && t < 3.6 ? 'open' : 'fist'}
						armL={[6 + drift(t, 2, 1.5), 14]}
						seed={1}
					/>
					<g transform={`translate(0 ${-hop}) rotate(${rock} ${px} 1430)`}>
						<Peng x={px} y={1430} s={1.0} t={t} seed={3} flip />
					</g>
					<Flakes t={t} />
				</Cam>
				<Grade />
				<DayPlate text="ДЕНЬ 1 · МИНУС 32°" />
			</svg>
			<SoftSubs words={SUB1} t={t} hot={{пингвины: '#fbd75e'}} />
		</>
	);
};

const Inside: React.FC<{t: number}> = ({t}) => {
	const S = 1.75;
	const shake = t > 2.4 && t < 3.0 ? Math.sin(((t - 2.4) / 0.2) * Math.PI * 2) : 0;
	const armRA = kf(t, [
		[2.0, 18],
		[2.25, 160, 'out'],
		[3.95, 160],
		[4.3, 18],
	]) + shake * 6;
	const armRB = kf(t, [
		[2.0, 120],
		[2.25, 30, 'out'],
		[3.95, 30],
		[4.3, 110],
	]) + shake * 14;
	const gest = kf(t, [
		[3.5, 0],
		[3.7, 1, 'out'],
		[3.95, 1],
		[4.3, 0],
	]);
	const talk = mouthAt(t, 3.0, 3.9, 1);
	const lookUp = t >= 1.75 && t < 4.0;
	return (
		<>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<Cam t={t} dur={MOTION_SECONDS - CUT}>
					<RoomDusk t={t} />
					<Kid
						id="mi"
						x={560}
						y={2130}
						s={S}
						outfit={ANTON_HOME}
						look={lookUp ? 0.55 : 0.35}
						lookY={lookUp ? -1 : 1}
						lid={Math.max(
							kf(t, [
								[0, 0.3],
								[0.4, 0.4],
								[1.7, 0.4],
								[1.72, 0.18, 'lin'],
								[3.95, 0.18],
								[4.3, 0.45],
							]),
							blinkAt(t, 1.7),
						)}
						brow={kf(t, [
							[2.9, 0],
							[3.05, 0.8, 'out'],
							[3.9, 0.8],
							[4.2, 0],
						])}
						rootY={
							kf(t, [
								[0, 0],
								[0.4, 6 / S],
								[0.55, 6 / S],
								[1.2, -10 / S, 'out'],
								[1.6, 0],
								[2.0, 0],
								[2.25, 14 / S, 'out'],
								[3.0, 14 / S],
								[3.3, 0],
								[3.95, 0],
								[4.4, -8 / S],
							])
						}
						headTilt={
							kf(t, [
								[0, 0],
								[0.4, -3],
								[0.55, -3],
								[1.2, 8, 'out'],
								[1.6, 3],
								[1.75, 3],
								[2.1, -5],
								[3.0, -5],
								[3.9, -2],
								[4.4, 8],
							]) + drift(t, 4, 1)
						}
						lean={kf(t, [
							[2.0, 0],
							[2.25, -4, 'out'],
							[3.95, -4],
							[4.3, 2],
						])}
						turn={kf(t, [
							[1.75, 0.1],
							[2.1, 0.3],
							[3.9, 0.3],
							[4.3, 0],
						])}
						mouth={talk ?? (t < 0.55 ? 'X' : t < 1.2 ? 's' : t > 3.9 ? 'sad' : 'X')}
						armL={[6 + 34 * gest + drift(t, 5, 1.2), 14 + 80 * gest]}
						handL="open"
						armR={[armRA, armRB]}
						hold={<Tablet t={t} />}
						seed={2}
					/>
				</Cam>
				<Grade />
				<DayPlate text="ДЕНЬ 214 · 21:40" />
				<CutFlash t={t} at={0} />
			</svg>
			<SoftSubs words={SUB2} t={t} hot={{грузятся: '#fa625b'}} />
			<SoftSubs words={SUB3} t={t} color="#f9c487" />
		</>
	);
};

export const AntMotion: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#090705'}}>
			<CondFont />
			{t < CUT ? <Outside t={t} /> : <Inside t={t - CUT} />}
		</AbsoluteFill>
	);
};
