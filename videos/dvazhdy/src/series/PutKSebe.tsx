import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

// Реклама «Путь к себе» — склейка 3 клипов Veo + надписи. 1080×1920, 30 fps, ~20.8 с.
const FPS = 30;
const SEGS: {src: string; from: number; dur: number; zoom?: number; xf?: number}[] = [
	{src: 'put/1.mp4', from: 0.8, dur: 6.7},
	{src: 'put/2.mp4', from: 0, dur: 0.85},
	// cut the garbled word after «Путь к себе» (0.85–1.95 s of clip 2)
	{src: 'put/2.mp4', from: 1.95, dur: 5.35, xf: 0.1},
	{src: 'put/3.mp4', from: 0, dur: 6.8, zoom: 1280 / 1066},
];
const XF = 0.25;
const starts = SEGS.reduce<number[]>((a, s, i) => [...a, i === 0 ? 0 : a[i - 1] + SEGS[i - 1].dur], []);
const LAST = SEGS.length - 1;
export const PUT_DURATION = starts[LAST] + SEGS[LAST].dur;

const LILAC = '#8b6fd6';
const GOLD = '#f2c46a';
const pop = (t: number) => Easing.out(Easing.back(1.6))(Math.max(0, Math.min(1, t)));
const fade = (t: number, a: number, b: number) => interpolate(t, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Title: React.FC<{t: number; a: number; b: number; y: number}> = ({t, a, b, y}) => {
	const o = fade(t, a, b);
	if (o <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * pop((t - a) / 0.5)})`}}>
			<div style={{background: 'rgba(255,255,255,0.92)', borderRadius: 48, padding: '26px 64px 30px', boxShadow: '0 12px 40px rgba(60,30,90,0.25)', border: `5px solid ${GOLD}`}}>
				<div style={{fontFamily: 'Inter', fontWeight: 900, fontSize: 92, color: LILAC, letterSpacing: -1, textAlign: 'center', lineHeight: 1}}>Путь к себе</div>
				<div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 38, color: '#5b4a6e', textAlign: 'center', marginTop: 12}}>4 аудиосессии для работы с собой</div>
			</div>
		</div>
	);
};
const Pill: React.FC<{t: number; a: number; b: number; y: number; children: React.ReactNode; bg?: string; color?: string; size?: number}> = ({t, a, b, y, children, bg = LILAC, color = '#fff', size = 64}) => {
	const o = fade(t, a, b);
	if (o <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${pop((t - a) / 0.45)})`}}>
			<div style={{background: bg, color, fontFamily: 'Inter', fontWeight: 900, fontSize: size, padding: '18px 52px', borderRadius: 999, boxShadow: '0 10px 30px rgba(60,30,90,0.3)'}}>{children}</div>
		</div>
	);
};
const Topics: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
	const items = ['чувства', 'мама и папа', 'мужчина'];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1380, display: 'flex', justifyContent: 'center', gap: 18}}>
			{items.map((s, i) => {
				const o = fade(t, a + i * 0.7, b);
				return o <= 0 ? null : (
					<div key={s} style={{opacity: o, transform: `scale(${pop((t - a - i * 0.7) / 0.4)})`, background: 'rgba(255,255,255,0.92)', border: `4px solid ${LILAC}`, color: '#5b4a6e', fontFamily: 'Inter', fontWeight: 800, fontSize: 40, padding: '12px 28px', borderRadius: 999}}>
						{s}
					</div>
				);
			})}
		</div>
	);
};

export const PutKSebe: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const s2 = starts[1];
	const s3 = starts[LAST];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SEGS.map((s, i) => (
				<Sequence key={i} from={Math.round(starts[i] * FPS)} durationInFrames={Math.round((s.dur + (i < LAST ? SEGS[i + 1].xf ?? XF : 0)) * FPS)}>
					<AbsoluteFill style={{opacity: i === 0 ? 1 : interpolate(f - Math.round(starts[i] * FPS), [0, (s.xf ?? XF) * FPS], [0, 1], {extrapolateRight: 'clamp'})}}>
						<OffthreadVideo src={staticFile(s.src)} startFrom={Math.round(s.from * FPS)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.zoom ?? 1})`, transformOrigin: '50% 100%'}} volume={(fr) => interpolate(fr, [0, 4, (s.dur - 0.15) * FPS, (s.dur + XF) * FPS], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
					</AbsoluteFill>
				</Sequence>
			))}
			{/* clip 2: program name + topics */}
			<Title t={t} a={s2 + 0.2} b={s3 - 0.1} y={170} />
			<Topics t={t} a={s2 + 3.2} b={s3 - 0.1} />
			{/* clip 3: title stays, price, CTA */}
			<Title t={t} a={s3} b={PUT_DURATION + 1} y={170} />
			<Pill t={t} a={s3 + 0.3} b={PUT_DURATION + 1} y={1230} bg={GOLD} color="#3b2a22" size={96}>2 990 ₸</Pill>
			<Pill t={t} a={s3 + 3.2} b={PUT_DURATION + 1} y={1560} size={58}>Напиши «ПУТЬ» 👇</Pill>
			<AbsoluteFill style={{background: '#000', opacity: interpolate(t, [PUT_DURATION - 0.3, PUT_DURATION], [0, 1], {extrapolateLeft: 'clamp'})}} />
		</AbsoluteFill>
	);
};
