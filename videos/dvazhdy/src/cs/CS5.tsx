import React from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import data from '../../public/cs/cs5.json';

// «5 фактов про КС» — формат: картинка сверху, размытое продолжение снизу,
// по центру одно звучащее слово. Все экраны нарисованы сами (без ассетов игры).

type Word = {w: string; s: number; e: number};
const words = data.words as Word[];
const scenes = data.scenes as number[]; // время начала каждой сцены, сек

const ORANGE = '#f2a93b';
const CT = '#5d9cec';
const T = '#e3b04b';
const PANEL_H = 1120;
const mono = 'DejaVu Sans Mono, monospace';
const sans = 'Inter, sans-serif';

const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return f / fps;
};

const ease = (t: number, a: number, b: number) =>
	interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

// лёгкий «кен бёрнс», чтобы картинка не стояла
const Drift: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => (
	<div style={{position: 'absolute', inset: 0, transform: `scale(${1.04 + t * 0.006})`, transformOrigin: '50% 45%'}}>{children}</div>
);

const Grid: React.FC<{color?: string}> = ({color = 'rgba(255,255,255,0.04)'}) => (
	<div
		style={{
			position: 'absolute',
			inset: 0,
			backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
			backgroundSize: '60px 60px',
		}}
	/>
);

/* ---------- сцены ---------- */

const Hook: React.FC<{t: number}> = ({t}) => {
	const n = Math.min(5, Math.floor(t * 6) + 1);
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #2a3140 0%, #0b0e14 70%)'}}>
			<Grid />
			<div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: sans, fontWeight: 900, color: ORANGE, fontSize: 420, lineHeight: 1, textShadow: '0 0 60px rgba(242,169,59,0.5)'}}>
				{n}
			</div>
			<div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontFamily: sans, fontWeight: 900, color: '#fff', fontSize: 92, letterSpacing: 4}}>
				ФАКТОВ ПРО КС
			</div>
			{/* прицел */}
			<svg style={{position: 'absolute', left: 440, top: 860}} width="200" height="200" viewBox="-100 -100 200 200">
				{[0, 90, 180, 270].map((r) => (
					<rect key={r} x={14 + Math.sin(t * 4) * 6} y={-4} width={44} height={8} fill="#3cff6e" transform={`rotate(${r})`} />
				))}
			</svg>
		</AbsoluteFill>
	);
};

const Mod1999: React.FC<{t: number}> = ({t}) => {
	const lines = ['> install mod: counter-strike', '> version: beta 1.0', '> base game: Half-Life', '> authors: Minh Le, Jess Cliffe', '> status: OK'];
	const shown = Math.floor(t * 2.2);
	return (
		<AbsoluteFill style={{background: '#14110d'}}>
			{/* старый монитор */}
			<div style={{position: 'absolute', left: 90, top: 140, width: 900, height: 700, background: '#d9d0bd', borderRadius: 40, boxShadow: 'inset 0 -20px 0 #b9ae96'}}>
				<div style={{position: 'absolute', left: 50, top: 50, width: 800, height: 560, background: '#061a0d', borderRadius: 24, overflow: 'hidden', padding: 40, boxSizing: 'border-box'}}>
					{lines.slice(0, shown).map((l, i) => (
						<div key={i} style={{fontFamily: mono, color: '#41ff7a', fontSize: 38, marginBottom: 22, textShadow: '0 0 12px #41ff7a'}}>
							{l}
						</div>
					))}
					<div style={{fontFamily: mono, color: '#41ff7a', fontSize: 38, opacity: Math.floor(t * 3) % 2}}>█</div>
					<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 3px, transparent 3px 6px)'}} />
				</div>
			</div>
			
			<div style={{position: 'absolute', top: 870, width: '100%', textAlign: 'center', fontFamily: sans, fontWeight: 900, fontSize: 130, color: ORANGE, opacity: ease(t, 0.3, 1)}}>
				1999
			</div>
		</AbsoluteFill>
	);
};

const Dust: React.FC<{t: number}> = ({t}) => {
	const sand = '#c9a66b';
	const wall = '#6e5634';
	const route = Math.min(1, t / 6);
	return (
		<AbsoluteFill style={{background: '#1a1510'}}>
			<div style={{position: 'absolute', left: 60, top: 60, fontFamily: mono, color: '#9aa', fontSize: 30}}>RADAR // схема карты</div>
			<svg style={{position: 'absolute', left: 90, top: 120}} width="900" height="900" viewBox="0 0 900 900">
				<rect width="900" height="900" fill={wall} />
				{/* коридоры — нарисованная схема, не копия карты */}
				<g fill={sand}>
					<rect x="80" y="80" width="260" height="220" />
					<rect x="560" y="70" width="270" height="260" />
					<rect x="390" y="140" width="110" height="560" />
					<rect x="80" y="300" width="110" height="420" />
					<rect x="80" y="640" width="420" height="110" />
					<rect x="700" y="330" width="110" height="420" />
					<rect x="500" y="640" width="310" height="110" />
					<rect x="340" y="140" width="220" height="90" />
				</g>
				<text x="210" y="205" fontSize="90" fontWeight="900" fill="#fff" fontFamily="Inter" textAnchor="middle" opacity="0.9">B</text>
				<text x="695" y="215" fontSize="90" fontWeight="900" fill="#fff" fontFamily="Inter" textAnchor="middle" opacity="0.9">A</text>
				<text x="445" y="440" fontSize="40" fontWeight="900" fill="#3b2a12" fontFamily="Inter" textAnchor="middle">MID</text>
				<path d="M445 690 L445 200 L620 200" stroke={T} strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray="1200" strokeDashoffset={1200 * (1 - route)} />
				<circle cx="445" cy="700" r="18" fill={T} />
				<circle cx="755" cy="110" r="18" fill={CT} />
			</svg>
			<div style={{position: 'absolute', top: 50, right: 90, fontFamily: mono, fontSize: 40, color: '#fff', opacity: ease(t, 0.5, 1.2)}}>
				2001 · 1 автор
			</div>
		</AbsoluteFill>
	);
};

const Awp: React.FC<{t: number}> = ({t}) => {
	const money = Math.round(interpolate(t, [3, 5], [4850, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	const items = [
		['P250', 300],
		['Галил', 1800],
		['M4A4', 3100],
		['AK-47', 2700],
		['AWP', 4750],
	] as const;
	return (
		<AbsoluteFill style={{background: '#0f1318'}}>
			<Grid />
			<div style={{position: 'absolute', left: 80, top: 90, fontFamily: mono, color: '#9fb', fontSize: 34}}>МЕНЮ ЗАКУПКИ</div>
			<div style={{position: 'absolute', right: 80, top: 80, fontFamily: mono, fontWeight: 700, color: money < 1000 ? '#ff5a4e' : '#7dff8a', fontSize: 64}}>${money}</div>
			{items.map(([n, p], i) => {
				const hot = n === 'AWP';
				const pulse = hot ? 1 + Math.sin(t * 6) * 0.015 : 1;
				return (
					<div
						key={n}
						style={{
							position: 'absolute',
							left: 80,
							top: 210 + i * 160,
							width: 920,
							height: 130,
							background: hot ? 'rgba(242,169,59,0.18)' : 'rgba(255,255,255,0.05)',
							border: `4px solid ${hot ? ORANGE : 'rgba(255,255,255,0.12)'}`,
							borderRadius: 14,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
							padding: '0 40px',
							boxSizing: 'border-box',
							transform: `scale(${pulse})`,
							opacity: ease(t, i * 0.12, i * 0.12 + 0.4),
						}}
					>
						<span style={{fontFamily: sans, fontWeight: 900, color: '#fff', fontSize: 56}}>{n}</span>
						<span style={{fontFamily: mono, fontWeight: 700, color: hot ? ORANGE : '#cfd6de', fontSize: 52}}>${p}</span>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

const Bomb: React.FC<{t: number}> = ({t}) => {
	const left = Math.max(0, 40 - t * 4);
	const defuse = t > 4.5;
	const bar = ease(t, 5, 8);
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3a1414 0%, #0c0707 70%)'}}>
			<div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: mono, color: '#ff6b5e', fontSize: 40, letterSpacing: 6}}>
				БОМБА УСТАНОВЛЕНА
			</div>
			<div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: mono, fontWeight: 700, color: '#ff3b30', fontSize: 300, textShadow: '0 0 50px rgba(255,59,48,0.6)', opacity: Math.floor(t * 2) % 2 ? 1 : 0.75}}>
				{left.toFixed(0).padStart(2, '0')}
			</div>
			<div style={{position: 'absolute', top: 640, left: 100, width: 880, opacity: defuse ? 1 : 0.25}}>
				<div style={{fontFamily: mono, color: '#fff', fontSize: 40, marginBottom: 20}}>РАЗМИНИРОВАНИЕ</div>
				{[
					['без набора', 10, 1],
					['с набором', 5, 2],
				].map(([l, s, k], i) => (
					<div key={i} style={{marginBottom: 40}}>
						<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: mono, color: '#cfd6de', fontSize: 36, marginBottom: 10}}>
							<span>{l}</span>
							<span style={{color: i ? '#7dff8a' : '#fff'}}>{s} сек</span>
						</div>
						<div style={{height: 46, background: 'rgba(255,255,255,0.1)', borderRadius: 8}}>
							<div style={{height: '100%', width: `${Math.min(1, bar * (k as number)) * 100}%`, background: i ? '#3cff6e' : CT, borderRadius: 8}} />
						</div>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

const Release: React.FC<{t: number}> = ({t}) => {
	const fill = ease(t, 2.5, 5.5);
	return (
		<AbsoluteFill style={{background: '#0d1016'}}>
			<Grid />
			<div style={{position: 'absolute', left: 290, top: 110, width: 500, height: 480, background: '#f4f1ea', borderRadius: 24, overflow: 'hidden', transform: `rotate(${-2 + ease(t, 0, 0.6) * 2}deg)`}}>
				<div style={{height: 120, background: '#d9483b', color: '#fff', fontFamily: sans, fontWeight: 900, fontSize: 60, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>СЕНТЯБРЬ 2023</div>
				<div style={{textAlign: 'center', fontFamily: sans, fontWeight: 900, fontSize: 280, color: '#1b1f27', lineHeight: '340px'}}>27</div>
			</div>
			<div style={{position: 'absolute', left: 100, top: 700, width: 880}}>
				<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: mono, color: '#cfd6de', fontSize: 38, marginBottom: 14}}>
					<span>CS:GO</span>
					<span>2012 → 2023</span>
				</div>
				<div style={{height: 60, background: 'rgba(255,255,255,0.08)', borderRadius: 10}}>
					<div style={{height: '100%', width: `${fill * 100}%`, background: ORANGE, borderRadius: 10}} />
				</div>
				<div style={{textAlign: 'center', marginTop: 40, fontFamily: sans, fontWeight: 900, color: '#fff', fontSize: 110, opacity: fill}}>11 ЛЕТ</div>
			</div>
		</AbsoluteFill>
	);
};

const Outro: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #263042 0%, #0b0e14 70%)'}}>
		{[1, 2, 3, 4, 5].map((n, i) => (
			<div
				key={n}
				style={{
					position: 'absolute',
					left: 90 + i * 186,
					top: 330,
					width: 150,
					height: 150,
					borderRadius: 20,
					border: `5px solid ${ORANGE}`,
					color: ORANGE,
					fontFamily: sans,
					fontWeight: 900,
					fontSize: 100,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					transform: `translateY(${Math.sin(t * 3 + i) * 10}px)`,
				}}
			>
				{n}
			</div>
		))}
		<div style={{position: 'absolute', top: 620, width: '100%', textAlign: 'center', fontFamily: sans, fontWeight: 900, color: '#fff', fontSize: 84}}>КАКОЙ ЗНАЛ ТЫ?</div>
		<div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', fontFamily: mono, color: '#9fb', fontSize: 44}}>💬 пиши в комментах</div>
	</AbsoluteFill>
);

const SCENES = [Hook, Mod1999, Dust, Awp, Bomb, Release, Outro];

const Scene: React.FC<{time: number}> = ({time}) => {
	let i = 0;
	for (let k = 0; k < scenes.length; k++) if (time >= scenes[k]) i = k;
	const S = SCENES[i];
	const t = time - scenes[i];
	return (
		<Drift t={t}>
			<S t={t} />
		</Drift>
	);
};

/* ---------- слово по центру ---------- */

const Word: React.FC<{time: number}> = ({time}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	let cur: Word | null = null;
	for (const w of words) if (time >= w.s - 0.04 && time < w.e + 0.25) cur = w;
	if (!cur) return null;
	const pop = spring({frame: f - Math.round(cur.s * fps), fps, config: {damping: 12, stiffness: 220}});
	return (
		<div
			style={{
				position: 'absolute',
				top: PANEL_H - 70,
				width: '100%',
				textAlign: 'center',
				fontFamily: sans,
				fontWeight: 900,
				fontSize: 118,
				color: '#fff',
				letterSpacing: -2,
				WebkitTextStroke: '10px #000',
				paintOrder: 'stroke fill',
				textShadow: '0 8px 24px rgba(0,0,0,0.6)',
				transform: `scale(${0.85 + pop * 0.15})`,
			}}
		>
			{cur.w.replace(/[«»"]/g, '')}
		</div>
	);
};

/* ---------- рекламный баннер в середине каждой минуты ---------- */

const BANNER_LEN = 6;
const Banner: React.FC<{time: number}> = ({time}) => {
	const at = [30, 90, 150, 210].find((s) => time >= s && time < s + BANNER_LEN);
	if (at === undefined) return null;
	const t = time - at;
	const inn = ease(t, 0, 0.4) * (1 - ease(t, BANNER_LEN - 0.4, BANNER_LEN));
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				top: 1330,
				width: 960,
				height: 360,
				borderRadius: 30,
				background: 'linear-gradient(135deg, #1f8f4e, #12603a)',
				border: '5px solid #fff',
				opacity: inn,
				transform: `translateY(${(1 - inn) * 80}px)`,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				color: '#fff',
				fontFamily: sans,
				boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
			}}
		>
			<div style={{fontSize: 36, fontWeight: 700, opacity: 0.8, letterSpacing: 6}}>РЕКЛАМА</div>
			<div style={{fontSize: 80, fontWeight: 900}}>ТУТ БУДЕТ БАННЕР</div>
			<div style={{fontSize: 34, fontWeight: 700, opacity: 0.8}}>место для рекламодателя</div>
		</div>
	);
};

export const CS5: React.FC = () => {
	const time = useT();
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{/* размытое продолжение снизу */}
			<div style={{position: 'absolute', left: -60, top: 0, width: 1200, height: 1920, filter: 'blur(48px) brightness(0.45)', transform: 'scaleY(1.75)', transformOrigin: 'top'}}>
				<div style={{position: 'absolute', left: 60, width: 1080, height: PANEL_H, overflow: 'hidden'}}>
					<Scene time={time} />
				</div>
			</div>
			{/* резкая картинка сверху */}
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: PANEL_H, overflow: 'hidden'}}>
				<Scene time={time} />
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 160, background: 'linear-gradient(transparent, rgba(0,0,0,0.55))'}} />
			</div>
			<Word time={time} />
			<Banner time={time} />
			<Audio src={staticFile('cs/cs5.mp3')} />
		</AbsoluteFill>
	);
};
