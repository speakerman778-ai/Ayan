import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT_ACCENT, FONT_SANS, SPEAKER_COLOR, SPEAKER_NAME, easeOut} from '../theme';

// Полупрозрачная «стеклянная» плашка: размытие фона, тонкая светлая рамка, скругления.
export const Glass: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div
		style={{
			background: 'rgba(30, 41, 59, 0.42)',
			backdropFilter: 'blur(18px) saturate(1.15)',
			WebkitBackdropFilter: 'blur(18px) saturate(1.15)',
			border: '1px solid rgba(248, 245, 233, 0.22)',
			borderRadius: 30,
			boxShadow: '0 10px 40px rgba(15, 23, 42, 0.35)',
			...style,
		}}
	>
		{children}
	</div>
);

// Субтитр реплики: мягко всплывает снизу, текст в цвет говорящего.
export const Subtitle: React.FC<{who: string; text: string; from: number; to: number}> = ({who, text, from, to}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const inn = spring({frame: f - from, fps, config: {damping: 200, mass: 0.8}, durationInFrames: 14});
	const out = interpolate(f, [to - 2, to + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});
	const op = Math.min(inn, out);
	if (op <= 0.001) return null;
	const color = SPEAKER_COLOR[who] ?? C.moon;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1480, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - inn) * 36}px)`}}>
			<Glass style={{maxWidth: 900, padding: '22px 40px 26px', textAlign: 'center'}}>
				<div style={{fontFamily: FONT_ACCENT, fontStyle: 'italic', fontWeight: 600, fontSize: 40, color, opacity: 0.9, letterSpacing: 1, marginBottom: 4}}>
					{SPEAKER_NAME[who]}
				</div>
				<div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 50, lineHeight: 1.22, color, textShadow: '0 2px 14px rgba(15,23,42,0.55)'}}>{text}</div>
			</Glass>
		</div>
	);
};

// Заголовок серии: изящный акцентный шрифт + подзаголовок без засечек.
export const TitleCard: React.FC<{title: string; sub: string; from: number; to: number}> = ({title, sub, from, to}) => {
	const f = useCurrentFrame();
	const op = interpolate(f, [from, from + 18, to - 18, to], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});
	if (op <= 0) return null;
	const rise = interpolate(f, [from, from + 30], [24, 0], {extrapolateRight: 'clamp', easing: easeOut});
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${rise}px)`}}>
			<Glass style={{padding: '22px 54px 26px', textAlign: 'center'}}>
				<div style={{fontFamily: FONT_SANS, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: C.lavender, textTransform: 'uppercase'}}>{sub}</div>
				<div style={{fontFamily: FONT_ACCENT, fontStyle: 'italic', fontWeight: 600, fontSize: 84, lineHeight: 1.05, color: C.moonWarm, textShadow: `0 0 28px rgba(255,213,154,0.45)`}}>{title}</div>
			</Glass>
		</div>
	);
};
