import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {KaraokeLine, Word} from '../subs/Karaoke';
import rawWords from '../../public/put/words2.json';

// «Путь к себе» v2 — новый текст (голос Kari, ElevenLabs) поверх старых клипов, удлинено до 28.4 с.
const FPS = 30;
const WORDS = rawWords as Word[];
const norm = (s: string) => s.replace(/[^\p{L}\p{N}-]/gu, '').toLowerCase();
const T = (w: string, after = 0) => WORDS.find((x) => x.start >= after && norm(x.text) === w)?.start ?? 0;
export const PUT2_DURATION = 28.4;
const CAPS: Word[][] = (() => {
	const caps: Word[][] = [];
	let cur: Word[] = [];
	WORDS.forEach((w, i) => {
		const prev = cur[cur.length - 1];
		if (cur.length && (cur.length >= 4 || /[.!?»]$/.test(prev.text) || w.start - prev.end > 0.5)) {
			caps.push(cur);
			cur = [];
		}
		cur.push(w);
		if (i === WORDS.length - 1) caps.push(cur);
	});
	return caps.map((c) => c.map((w, i) => (i < c.length - 1 ? {...w, end: c[i + 1].start} : w)));
})();

// [src, srcFrom, srcTo, timelineStart, timelineEnd, zoom, originY]
const SEGS: [string, number, number, number, number, number, string][] = [
	['put/1.mp4', 0, 7.93, 0, 9.0, 1, '50%'],
	['put/2.mp4', 0, 7.93, 9.0, 16.3, 1, '50%'],
	['put/2.mp4', 3.4, 7.93, 16.3, 20.2, 1.18, '35%'],
	['put/3.mp4', 0, 7.93, 20.2, PUT2_DURATION, 1280 / 1066, '100%'],
];
const XF = 0.25;
const LILAC = '#8b6fd6';
const GOLD = '#f2c46a';
const pop = (t: number) => Easing.out(Easing.back(1.6))(Math.max(0, Math.min(1, t)));
const fade = (t: number, a: number, b: number) => interpolate(t, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Title: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
	const o = fade(t, a, b);
	if (o <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * pop((t - a) / 0.5)})`}}>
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
const Topics: React.FC<{t: number; at: number[]; b: number}> = ({t, at, b}) => {
	const items = ['мама', 'папа', 'мужчина', 'ты сама'];
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: 1150, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18}}>
			{items.map((s, i) => {
				const o = fade(t, at[i], b);
				return o <= 0 ? null : (
					<div key={s} style={{opacity: o, transform: `scale(${pop((t - at[i]) / 0.4)})`, background: 'rgba(255,255,255,0.94)', border: `4px solid ${LILAC}`, color: '#5b4a6e', fontFamily: 'Inter', fontWeight: 800, fontSize: 46, padding: '12px 30px', borderRadius: 999}}>
						{s}
					</div>
				);
			})}
		</div>
	);
};

export const PutKSebe2: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const tPut = T('путь');
	const tMama = T('мама');
	const tPrice = T('всего', T('это'));
	const tCta = T('пиши');
	let ci = -1;
	CAPS.forEach((c, i) => {
		if (c[0].start - 0.05 <= t) ci = i;
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SEGS.map(([src, a, b, s, e, zoom, oy], i) => {
				const rate = (b - a) / (e - s);
				const from = Math.round(s * FPS);
				return (
					<Sequence key={i} from={from} durationInFrames={Math.round((e - s + (i < SEGS.length - 1 ? XF : 0)) * FPS)}>
						<AbsoluteFill style={{opacity: i === 0 ? 1 : interpolate(f - from, [0, XF * FPS], [0, 1], {extrapolateRight: 'clamp'})}}>
							<OffthreadVideo src={staticFile(src)} startFrom={Math.round(a * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: `50% ${oy}`}} />
						</AbsoluteFill>
					</Sequence>
				);
			})}
			<Title t={t} a={tPut} b={PUT2_DURATION + 1} />
			<Topics t={t} at={[tMama, T('папа'), T('мужчина'), T('отношения')]} b={tPrice - 0.1} />
			<Pill t={t} a={tPrice} b={PUT2_DURATION + 1} y={1150} bg={GOLD} color="#3b2a22" size={96}>2 990 ₸</Pill>
			<Pill t={t} a={tCta} b={PUT2_DURATION + 1} y={1640} size={60}>Пиши «ПУТЬ» 👇</Pill>
			{ci >= 0 && <KaraokeLine key={ci} words={CAPS[ci]} t={t} y={1440} />}
			<AbsoluteFill style={{background: '#000', opacity: interpolate(t, [PUT2_DURATION - 0.35, PUT2_DURATION], [0, 1], {extrapolateLeft: 'clamp'})}} />
			<Audio src={staticFile('put/mix2.wav')} />
		</AbsoluteFill>
	);
};
