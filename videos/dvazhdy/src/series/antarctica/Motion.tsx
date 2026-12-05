import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {timeWords} from '../../subs/Karaoke';
import {COND, CondFont, DayPlate, Flakes, Grade, Peng, RoomDusk, SoftSubs, StationDusk} from './Dusk';
import {Kid, OL, LW, kf, talkAt, walkPose} from './KidRig';

export const MOTION_SECONDS = 8.5;
const CUT = 4.0;

/** Character line: italic, warm yellow, speaker icon (narrator lines use SoftSubs). */
export const SpeechSub: React.FC<{text: string; t: number; t0: number; t1: number; y?: number}> = ({text, t, t0, t1, y = 1300}) => {
	if (t < t0 || t > t1 + 0.3) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y - 40, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
			<svg width={44} height={44} viewBox="0 0 24 24">
				<path d="M3 9 H7 L12 5 V19 L7 15 H3 Z" fill="#f1d48a" />
				<path d="M15 9 Q17 12 15 15 M17.5 7 Q21 12 17.5 17" stroke="#f1d48a" strokeWidth={2} fill="none" strokeLinecap="round" />
			</svg>
			<span style={{fontFamily: COND, fontWeight: 700, fontStyle: 'italic', fontSize: 64, color: '#f1d48a', textShadow: '0 3px 6px rgba(0,0,0,0.6)'}}>{text}</span>
		</div>
	);
};

const Tablet: React.FC<{t: number}> = ({t}) => (
	<g transform="rotate(-14) translate(-30 -60) scale(0.8)">
		<rect x={-90} y={-62} width={180} height={124} rx={12} fill="#26262c" stroke={OL} strokeWidth={LW} />
		<rect x={-78} y={-50} width={156} height={100} rx={5} fill="#8faabd" />
		<g transform={`rotate(${t * 300})`}>
			{Array.from({length: 8}).map((_, i) => (
				<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 22} cy={Math.sin((i / 8) * Math.PI * 2) * 22} r={5} fill="#2b3a4e" opacity={0.2 + i / 10} />
			))}
		</g>
	</g>
);

const SUB1 = timeWords('Твои первые соседи — пингвины Адели.', 0.3, 2.9);
const SUB2 = timeWords('А мультики с материка не грузятся.', 0.2, 2.0);

const Outside: React.FC<{t: number}> = ({t}) => {
	const f = 0.95;
	const amp = kf(t, [
		[0, 1],
		[1.9, 1],
		[2.25, 0],
	]);
	const x = t < 1.9 ? -200 + 393 * t : 547 + 34 * Math.sin(Math.min(1, (t - 1.9) / 0.35) * (Math.PI / 2));
	const w = walkPose(2 * Math.PI * f * Math.min(t, 2.25), amp, 1);
	const waveOn = kf(t, [
		[2.4, 0],
		[2.75, 1],
		[3.6, 1],
		[3.95, 0],
	]);
	const turn = kf(t, [
		[0, 0.8],
		[2.1, 0.8],
		[2.5, 0.3],
	]);
	// penguin waddles in from the right
	const px = kf(t, [
		[0.8, 1160],
		[3.0, 840],
	]);
	const moving = t > 0.8 && t < 3.0;
	const hop = moving ? Math.abs(Math.sin(t * 9)) * 12 : 0;
	const rock = moving ? Math.sin(t * 9) * 9 : 0;
	const k = 1 + 0.035 * (t / CUT);
	return (
		<>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 1000) scale(${k}) translate(-540 -1000)`}>
					<StationDusk t={t} />
					<Peng x={170} y={1380} s={0.92} t={t} seed={2} />
					<Kid
						id="mo"
						x={x}
						y={1250}
						s={0.62}
						parka
						top="#b65a38"
						dir={1}
						legL={w.legL}
						legR={w.legR}
						armL={w.armL}
						armR={[w.armR[0] * (1 - waveOn) + 150 * waveOn, w.armR[1] * (1 - waveOn) + (34 + 26 * Math.sin(t * 13)) * waveOn]}
						lean={w.lean}
						headTilt={w.headTilt + waveOn * 5}
						turn={turn}
						look={kf(t, [
							[0, 0.6],
							[2.2, 0.6],
							[2.5, 1],
						])}
						lookY={0.35}
						mood={t > 2.3 ? 'smile' : 'calm'}
						seed={1}
					/>
					<g transform={`translate(0 ${-hop}) rotate(${rock} ${px} 1430)`}>
						<Peng x={px} y={1430} s={1.0} t={t} seed={3} flip />
					</g>
					<Flakes t={t} />
				</g>
				<Grade t={t} k={0.75} />
				<DayPlate text="ДЕНЬ 1 · МИНУС 32°" />
			</svg>
			<SoftSubs words={SUB1} t={t} hot={{пингвины: '#e9b44c'}} />
		</>
	);
};

const Inside: React.FC<{t: number}> = ({t}) => {
	const shakeEnv = kf(t, [
		[2.05, 0],
		[2.2, 1],
		[2.8, 1],
		[2.95, 0],
	]);
	const armA =
		kf(t, [
			[0, 16],
			[1.5, 16],
			[2.0, 155],
			[3.9, 155],
			[4.35, 22],
		]) +
		7 * Math.sin(t * 30) * shakeEnv;
	const armB =
		kf(t, [
			[0, 118],
			[1.5, 118],
			[2.0, 25],
			[3.9, 25],
			[4.35, 105],
		]) +
		14 * Math.sin(t * 30 + 1) * shakeEnv;
	const talk = talkAt(t, 2.95, 3.85);
	const k = 1 + 0.04 * (t / (MOTION_SECONDS - CUT));
	return (
		<>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(540 900) scale(${k}) translate(-540 -900)`}>
					<RoomDusk t={t} />
					<Kid
						id="mi"
						x={560}
						y={2100}
						s={1.55}
						top="#56708e"
						look={kf(t, [
							[0, 0.4],
							[1.5, 0.4],
							[2.0, 0.55],
							[3.9, 0.55],
							[4.3, 0.2],
						])}
						lookY={kf(t, [
							[0, 1],
							[1.5, 1],
							[1.95, -1],
							[3.9, -1],
							[4.3, 1],
						])}
						tired={kf(t, [
							[0, 0.35],
							[1.5, 0.35],
							[1.8, 0],
							[3.9, 0],
							[4.3, 0.55],
						])}
						brow={kf(t, [
							[2.8, 0],
							[3.0, 0.8],
							[3.8, 0.8],
							[4.1, -0.6],
						])}
						shrug={kf(t, [
							[0, 0],
							[0.6, 0],
							[0.95, 18],
							[1.4, -6],
							[1.6, 0],
							[3.9, 0],
							[4.3, -14],
						])}
						headTilt={
							kf(t, [
								[0, 0],
								[0.95, -3],
								[1.4, 6],
								[1.6, 0],
								[2.0, -8],
								[3.9, -8],
								[4.3, 7],
							]) +
							talk * 3 * Math.sin(t * 9)
						}
						lean={kf(t, [
							[0, 0],
							[1.5, 0],
							[2.0, -5],
							[3.9, -5],
							[4.3, 3],
						])}
						rise={kf(t, [
							[1.5, 0],
							[2.0, 16],
							[3.0, 16],
							[3.3, 0],
						])}
						turn={kf(t, [
							[0, 0.1],
							[1.5, 0.1],
							[2.0, 0.3],
							[3.9, 0.3],
							[4.3, 0],
						])}
						armL={[
							kf(t, [
								[0, 10],
								[2.9, 10],
								[3.15, 34],
								[3.8, 34],
								[4.1, 8],
							]),
							kf(t, [
								[0, 8],
								[2.9, 8],
								[3.15, 70],
								[3.8, 70],
								[4.1, 6],
							]) + talk * 10,
						]}
						armR={[armA, armB]}
						talk={talk}
						mood={t > 3.95 ? 'sad' : 'flat'}
						hold={<Tablet t={t} />}
						seed={2}
					/>
				</g>
				<Grade t={t} k={0.8} />
				<DayPlate text="ДЕНЬ 214 · 21:40" />
			</svg>
			<SoftSubs words={SUB2} t={t} hot={{грузятся: '#e0573f'}} />
			<SpeechSub text="Ну грузись уже!" t={t} t0={2.95} t1={3.85} />
		</>
	);
};

export const AntMotion: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<CondFont />
			{t < CUT ? <Outside t={t} /> : <Inside t={t - CUT} />}
		</AbsoluteFill>
	);
};
