import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {hash} from '../../lib';
import {Big, OL2, Penguin, PlateSubs, SpeechTag, TitleStack, W2} from './Big';
import {timeWords} from '../../subs/Karaoke';

/** Esperanza-like polar station: red huts on snow, mountains, sea ice, falling snow. */
export const Station: React.FC<{t: number; snow?: number}> = ({t, snow = 0.6}) => (
	<g>
		<rect width={1080} height={1920} fill="#bfe3f7" />
		<circle cx={860} cy={260} r={90} fill="#fff6d6" stroke={OL2} strokeWidth={W2} />
		{/* far mountains */}
		<path d="M -40 900 L 160 560 L 300 760 L 470 470 L 640 760 L 800 540 L 1120 900 Z" fill="#e8f1f8" stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
		<path d="M 160 560 L 210 650 L 180 640 L 150 700 Z M 470 470 L 520 560 L 480 550 L 450 620 Z M 800 540 L 860 630 L 820 620 L 790 680 Z" fill="#a9c6dc" />
		{/* sea with ice floes */}
		<rect x={0} y={880} width={1080} height={90} fill="#3d7fb8" stroke={OL2} strokeWidth={W2} />
		{[60, 330, 610, 880].map((x, i) => (
			<ellipse key={i} cx={x + Math.sin(t * 0.5 + i) * 10} cy={922} rx={70} ry={14} fill="#fffaf0" stroke={OL2} strokeWidth={5} />
		))}
		{/* snow ground */}
		<path d="M 0 960 Q 270 920 540 950 T 1080 940 L 1080 1920 L 0 1920 Z" fill="#f4f8fc" stroke={OL2} strokeWidth={W2} />
		{Array.from({length: 10}).map((_, i) => (
			<path key={i} d={`M ${hash(i + 3) * 1080} ${1040 + hash(i + 7) * 700} q 40 -14 80 0`} fill="none" stroke="#c9dceb" strokeWidth={6} strokeLinecap="round" />
		))}
		{/* red station huts */}
		{[
			[120, 980, 210, 130],
			[380, 960, 250, 150],
			[700, 975, 200, 120],
		].map(([x, y, w, h], i) => (
			<g key={i}>
				<rect x={x} y={y - h} width={w} height={h} fill="#d9343b" stroke={OL2} strokeWidth={W2} />
				<path d={`M ${x - 16} ${y - h} L ${x + w / 2} ${y - h - 50} L ${x + w + 16} ${y - h} Z`} fill="#f4f8fc" stroke={OL2} strokeWidth={W2} strokeLinejoin="round" />
				{[0, 1].map((k) => (
					<rect key={k} x={x + 26 + k * (w - 96)} y={y - h + 30} width={44} height={44} rx={4} fill={Math.sin(t * 3 + i + k) > 0.6 ? '#ffe9a0' : '#ffd36a'} stroke={OL2} strokeWidth={5} />
				))}
				<rect x={x + w / 2 - 20} y={y - 64} width={40} height={64} fill="#8a2a22" stroke={OL2} strokeWidth={5} />
			</g>
		))}
		{/* antenna */}
		<line x1={980} y1={980} x2={980} y2={700} stroke={OL2} strokeWidth={8} />
		<path d="M 940 760 L 1020 760 M 950 720 L 1010 720" stroke={OL2} strokeWidth={6} />
		<circle cx={980} cy={700} r={10} fill="#d9343b" opacity={Math.sin(t * 4) > 0 ? 1 : 0.3} />
		{/* falling snow */}
		{Array.from({length: 40}).map((_, i) => {
			const x = (hash(i) * 1080 + Math.sin(t + i) * 30) % 1080;
			const y = (hash(i + 50) * 1920 + t * (60 + hash(i + 9) * 80)) % 1920;
			return <circle key={i} cx={x} cy={y} r={3 + hash(i + 2) * 5} fill="#fff" opacity={snow} />;
		})}
	</g>
);

/** Small room inside the station: bunk, window with blizzard, heater, posters. */
export const Room: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#f0d9a8" />
		{Array.from({length: 9}).map((_, i) => (
			<rect key={i} x={i * 130} y={0} width={64} height={1250} fill="#ebd09a" />
		))}
		<rect y={1250} width={1080} height={670} fill="#b8743f" />
		{Array.from({length: 6}).map((_, i) => (
			<line key={i} x1={0} y1={1300 + i * 110} x2={1080} y2={1300 + i * 110} stroke="#a3632f" strokeWidth={7} />
		))}
		<rect y={1244} width={1080} height={14} fill={OL2} />
		{/* window with blizzard */}
		<rect x={620} y={200} width={380} height={440} rx={20} fill="#7fa9c9" stroke={OL2} strokeWidth={W2} />
		{Array.from({length: 30}).map((_, i) => {
			const x = 640 + ((hash(i) * 340 + t * 220) % 340);
			const y = 220 + ((hash(i + 9) * 400 + t * 90) % 400);
			return <line key={i} x1={x} y1={y} x2={x + 18} y2={y + 6} stroke="#fff" strokeWidth={5} strokeLinecap="round" />;
		})}
		<line x1={810} y1={200} x2={810} y2={640} stroke={OL2} strokeWidth={W2} />
		<line x1={620} y1={420} x2={1000} y2={420} stroke={OL2} strokeWidth={W2} />
		{/* penguin poster + map */}
		<rect x={90} y={220} width={240} height={300} rx={10} fill="#fffaf0" stroke={OL2} strokeWidth={W2} transform="rotate(-4 210 370)" />
		<g transform="rotate(-4 210 370)">
			<Penguin x={210} y={480} s={0.8} t={0} />
		</g>
		<rect x={360} y={300} width={200} height={150} rx={8} fill="#cfe3f0" stroke={OL2} strokeWidth={W2} />
		<path d="M 400 380 Q 440 340 480 370 Q 520 350 530 400 Q 480 430 410 420 Z" fill="#fffaf0" stroke={OL2} strokeWidth={5} />
		{/* heater with glow */}
		<rect x={80} y={1060} width={200} height={180} rx={14} fill="#e9e4da" stroke={OL2} strokeWidth={W2} />
		{[0, 1, 2, 3, 4].map((i) => (
			<line key={i} x1={110 + i * 36} y1={1090} x2={110 + i * 36} y2={1210} stroke={OL2} strokeWidth={6} />
		))}
		<ellipse cx={180} cy={1150} rx={150} ry={120} fill="#ffb347" opacity={0.12 + 0.04 * Math.sin(t * 6)} />
		{/* bunk */}
		<rect x={0} y={1130} width={620} height={60} rx={10} fill="#5b7fb0" stroke={OL2} strokeWidth={W2} />
	</g>
);

const SUB1 = timeWords('Твои первые соседи — пингвины Адели.', 0, 2.6);
const SUB2 = timeWords('Мультики с материка не грузятся.', 0, 2.4);

/** Пробный кадр 1: улица станции, Антон и пингвины. */
export const AntTrialOutside: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<Station t={t} />
				<Penguin x={140} y={1300} s={1.0} t={t} seed={1} />
				<Penguin x={900} y={1240} s={0.85} t={t} seed={2} flip />
				<Penguin x={980} y={1420} s={1.1} t={t} seed={3} flip />
				<Big x={520} y={1180} s={0.95} face="laugh" look={0.4} hood coat="#d9343b" armL={20} armR={150} />
				<Penguin x={250} y={1760} s={1.3} t={t} seed={4} />
				<TitleStack x={540} y={240} lines={['ГДЕ ТЫ', 'РОДИШЬСЯ', 'НА ЭТОТ РАЗ?']} red={1} p={1} />
			</svg>
			<PlateSubs words={SUB1} t={t + 1.5} hot={{пингвины: '#7ee08a'}} />
		</AbsoluteFill>
	);
};

/** Пробный кадр 2: комната станции, мультики не грузятся. */
export const AntTrialRoom: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<AbsoluteFill>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<Room t={t} />
				<Big
					x={520}
					y={1060}
					s={1.05}
					face="sad"
					look={0.6}
					lookY={0.6}
					coat="#3d6fb8"
					armL={30}
					armR={40}
					hold={
						<g transform="rotate(-20) translate(-60 -120)">
							<rect x={-110} y={-80} width={220} height={160} rx={16} fill="#24324f" stroke={OL2} strokeWidth={8} />
							<rect x={-94} y={-66} width={188} height={132} rx={8} fill="#cfe3f0" />
							<g transform={`rotate(${t * 300})`}>
								{Array.from({length: 8}).map((_, i) => (
									<circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 30} cy={Math.sin((i / 8) * Math.PI * 2) * 30} r={7} fill="#3d6fb8" opacity={0.2 + i / 10} />
								))}
							</g>
						</g>
					}
				/>
				<SpeechTag x={540} y={240} who="АНТОН" text="Ну грузись уже!" p={1} />
			</svg>
			<PlateSubs words={SUB2} t={t + 1.2} hot={{грузятся: '#ff6b6b'}} />
		</AbsoluteFill>
	);
};
