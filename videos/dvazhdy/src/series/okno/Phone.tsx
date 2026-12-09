import React from 'react';
import {staticFile} from 'remotion';
import {hash} from '../../lib';
import {COND} from '../antarctica/Dusk';
import {Kid, OL, Outfit, SKIN_F, kf} from '../antarctica/KidRig';
import {Facade, LIT, Sky} from './World';

export const SW = 572;
export const SH = 1192;

/** Sonya's outfits. */
export const HOODIE: Outfit = {
	kind: 'hoodie',
	top: '#8c8a92',
	topSh: '#706e78',
	pants: '#4a4f5c',
	pantsSh: '#3a3e49',
	shoe: '#e8e0d8',
	shoeSh: '#c8bfb6',
	hair: '#5a3424',
	hairHi: '#8a5a3c',
};
export const KOFTA: Outfit = {
	kind: 'sweater',
	accent: '#d8e8c8',
	top: '#5f9a5a',
	topSh: '#4a7e46',
	pants: '#4a4f5c',
	pantsSh: '#3a3e49',
	shoe: '#e8e0d8',
	shoeSh: '#c8bfb6',
	hair: '#5a3424',
	hairHi: '#8a5a3c',
};

const Status: React.FC<{time: string; dark?: boolean; bars?: number}> = ({time, dark, bars = 3}) => {
	const c = dark ? '#f2ead8' : '#2a1d16';
	return (
		<g>
			<text x={40} y={46} fontFamily={COND} fontWeight={700} fontSize={30} fill={c}>
				{time}
			</text>
			{[0, 1, 2, 3].map((i) => (
				<rect key={i} x={440 + i * 12} y={40 - i * 7} width={8} height={8 + i * 7} rx={2} fill={c} opacity={i < bars ? 1 : 0.25} />
			))}
			<rect x={496} y={22} width={40} height={20} rx={5} fill="none" stroke={c} strokeWidth={3} />
			<rect x={500} y={26} width={26} height={12} rx={2} fill={c} />
		</g>
	);
};

/** The selfie from the story: Sonya at the window, evening yard and the pharmacy reflection. */
export const Selfie: React.FC<{t: number; id: string; reflect?: number}> = ({t, id, reflect = 1}) => (
	<g>
		<defs>
			<clipPath id={`sf${id}`}>
				<rect x={0} y={0} width={SW} height={SH} />
			</clipPath>
		</defs>
		<g clipPath={`url(#sf${id})`}>
			<rect width={SW} height={SH} fill="#b69a8c" />
			{Array.from({length: 14}).map((_, i) => (
				<line key={i} x1={i * 44 + 10} y1={0} x2={i * 44 + 10} y2={SH} stroke="#a68a7e" strokeWidth={11} />
			))}
			{/* window behind her shoulder */}
			<rect x={250} y={120} width={300} height={560} fill="#e6dccb" stroke={OL} strokeWidth={6} />
			<g>
				<defs>
					<clipPath id={`sw${id}`}>
						<rect x={268} y={138} width={264} height={524} />
					</clipPath>
				</defs>
				<g clipPath={`url(#sw${id})`}>
					<g transform="translate(268 138) scale(0.3)">
						<Sky t={t} night={0} />
					</g>
					<Facade x={250} y={1060} s={0.6} t={t} night={0} />
					{/* reflection of the pharmacy sign (mirrored) */}
					<g opacity={0.5 * reflect} transform="translate(400 400) scale(-1 1)">
						<rect x={-110} y={-36} width={220} height={60} rx={8} fill="#5fe0a0" opacity={0.25} />
						<text x={0} y={12} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} letterSpacing={4} fill="#9ff8c8">
							АПТЕКА
						</text>
					</g>
					<path d="M 268 138 L 360 138 L 268 300 Z" fill="#fff" opacity={0.12} />
				</g>
			</g>
			<line x1={400} y1={138} x2={400} y2={662} stroke={OL} strokeWidth={8} />
			{/* daisy curtain edge */}
			<rect x={520} y={100} width={60} height={620} fill="#d8c49a" stroke={OL} strokeWidth={5} />
			{Array.from({length: 12}).map((_, i) => (
				<circle key={i} cx={545 + (i % 2) * 14} cy={130 + i * 50} r={8} fill="#f4efe2" stroke="#e8b23a" strokeWidth={5} />
			))}
			{/* Sonya, smiling, close */}
			<Kid id={`self${id}`} x={210} y={1820} s={1.05} headS={1.1} girl ponytail={-1} outfit={HOODIE} noLegs armL={[8, 10]} armR={[60, 40]} look={0.2} lookY={0.2} lid={0.15} mouth="smile" turn={0.2} headTilt={-6} seed={11} />
		</g>
	</g>
);

const Avatar: React.FC<{x: number; y: number; r: number; face?: boolean}> = ({x, y, r}) => (
	<g>
		<circle cx={x} cy={y} r={r} fill="#a6a29c" stroke={OL} strokeWidth={4} />
		<circle cx={x} cy={y - r * 0.25} r={r * 0.36} fill="#c6c2bc" />
		<path d={`M ${x - r * 0.66} ${y + r * 0.72} Q ${x} ${y + r * 0.05} ${x + r * 0.66} ${y + r * 0.72}`} fill="#c6c2bc" />
	</g>
);

const Ticks: React.FC<{x: number; y: number; n: number; c?: string}> = ({x, y, n, c = '#4fa3e0'}) => (
	<g stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
		<path d={`M ${x} ${y} l 8 8 l 14 -16`} />
		{n > 1 && <path d={`M ${x + 12} ${y} l 8 8 l 14 -16`} />}
	</g>
);

/** Photo of the opposite window that Sonya sends to dad. */
const WindowPhoto: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => (
	<g>
		<defs>
			<clipPath id="okWP">
				<rect x={x} y={y} width={w} height={h} rx={14} />
			</clipPath>
		</defs>
		<g clipPath="url(#okWP)">
			<rect x={x} y={y} width={w} height={h} fill="#1b1822" />
			<Facade x={x - 60} y={y + h + 900} s={0.62} t={t} night={0.8} allLit />
			{/* red circle round the dark window */}
			<ellipse cx={x - 60 + 242 * 0.62} cy={y + h + 900 - 1114 * 0.62} rx={52} ry={60} fill="none" stroke="#fa625b" strokeWidth={6} />
		</g>
		<rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke={OL} strokeWidth={3} />
	</g>
);

export type Screen =
	| {k: 'story'; zoom?: number; pinch?: number}
	| {k: 'profile'; toast?: number}
	| {k: 'gallery'; scroll: number}
	| {k: 'trap'; typed: number; sent: number; reply: number}
	| {k: 'papa'; state: 'connecting' | 'delivered'; noNet?: number; deliv?: number; title?: string; caption?: string; photo?: React.ReactNode}
	| {k: 'ares'; on: number; press?: number}
	| {k: 'voice'; prog: number}
	| {k: 'lock'; notif: number}
	| {k: 'off'}
	| {k: 'post'; zoom?: number}
	| {k: 'vid'; state: 'loading' | 'play'; noNet?: number; prog?: number};

export const ScreenView: React.FC<{s: Screen; t: number}> = ({s, t}) => {
	if (s.k === 'off') return <rect width={SW} height={SH} fill="#0c0b10" />;
	if (s.k === 'story') {
		const z = s.zoom ?? 1;
		return (
			<g>
				<g transform={`translate(400 400) scale(${z}) translate(-400 -400)`}>
					<Selfie t={t} id="st" />
				</g>
				{/* story chrome */}
				<rect x={0} y={0} width={SW} height={140} fill="#000" opacity={0.25} />
				{[0, 1, 2].map((i) => (
					<rect key={i} x={24 + i * 178} y={64} width={170} height={6} rx={3} fill="#fff" opacity={i < 2 ? 0.9 : 0.4} />
				))}
				<circle cx={60} cy={108} r={24} fill="#c98a6a" stroke="#f2ead8" strokeWidth={3} />
				<text x={96} y={118} fontFamily={COND} fontWeight={700} fontSize={28} fill="#fff">
					sonya.15 · 1 мин
				</text>
				{z < 1.2 && (
					<g>
						<rect x={30} y={SH - 110} width={420} height={70} rx={35} fill="none" stroke="#fff" strokeWidth={3} opacity={0.8} />
						<text x={60} y={SH - 64} fontFamily={COND} fontWeight={700} fontSize={28} fill="#fff" opacity={0.8}>
							Отправить сообщение
						</text>
						<path d={`M 490 ${SH - 90} q 20 -20 40 0 q -20 30 -20 34 q 0 -4 -20 -34`} fill="none" stroke="#fff" strokeWidth={4} />
					</g>
				)}
			</g>
		);
	}
	if (s.k === 'profile') {
		return (
			<g>
				<rect width={SW} height={SH} fill="#f3ede2" />
				<Status time="19:44" />
				<text x={40} y={130} fontFamily={COND} fontWeight={700} fontSize={40} fill="#2a1d16">
					‹ user_48213
				</text>
				<Avatar x={110} y={260} r={74} />
				{[
					['0', 'публикаций'],
					['0', 'подписчиков'],
					['0', 'подписок'],
				].map(([n, l], i) => (
					<g key={i}>
						<text x={280 + i * 110} y={250} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={46} fill="#2a1d16">
							{n}
						</text>
						<text x={280 + i * 110} y={286} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={20} fill="#8a7f76">
							{l}
						</text>
					</g>
				))}
				<rect x={40} y={370} width={SW - 80} height={60} rx={12} fill="#e2d8c8" />
				<text x={SW / 2} y={410} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={28} fill="#5a4a40">
					Написать
				</text>
				<line x1={0} y1={470} x2={SW} y2={470} stroke="#d8cec0" strokeWidth={3} />
				<g transform={`translate(${SW / 2} 640)`}>
					<rect x={-60} y={-46} width={120} height={92} rx={14} fill="none" stroke="#b8aea2" strokeWidth={6} />
					<circle r={24} fill="none" stroke="#b8aea2" strokeWidth={6} />
				</g>
				<text x={SW / 2} y={760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={36} fill="#8a7f76">
					Публикаций пока нет
				</text>
				{(s.toast ?? 0) > 0 && (
					<g opacity={s.toast} transform={`translate(0 ${(1 - (s.toast ?? 0)) * 40})`}>
						<rect x={60} y={SH - 200} width={SW - 120} height={80} rx={40} fill="#2a2420" />
						<text x={SW / 2} y={SH - 148} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#f2ead8">
							Скриншот сохранён ✓
						</text>
					</g>
				)}
			</g>
		);
	}
	if (s.k === 'gallery') {
		return (
			<g>
				<rect width={SW} height={SH} fill="#f3ede2" />
				<g transform={`translate(0 ${-s.scroll})`}>
					{Array.from({length: 30}).map((_, i) => {
						const c = i % 3;
						const r = Math.floor(i / 3);
						const x = 8 + c * 188;
						const y = 150 + r * 236;
						const bg = ['#b69a8c', '#8fa3b4', '#a89270', '#9aa088', '#c8a0a0'][Math.floor(hash(i + 4) * 5)];
						return (
							<g key={i}>
								<rect x={x} y={y} width={180} height={228} fill={bg} />
								<circle cx={x + 90 + (hash(i) - 0.5) * 30} cy={y + 110} r={46} fill={SKIN_F} stroke={OL} strokeWidth={3} />
								<path d={`M ${x + 44 + (hash(i) - 0.5) * 30} ${y + 100} Q ${x + 90} ${y + 40} ${x + 136 + (hash(i) - 0.5) * 30} ${y + 100} Q ${x + 90} ${y + 80} ${x + 44 + (hash(i) - 0.5) * 30} ${y + 100} Z`} fill="#5a3424" />
								<circle cx={x + 76 + (hash(i) - 0.5) * 30} cy={y + 116} r={6} fill={OL} />
								<circle cx={x + 104 + (hash(i) - 0.5) * 30} cy={y + 116} r={6} fill={OL} />
								<path d={`M ${x + 20} ${y + 228} Q ${x + 30} ${y + 164} ${x + 90} ${y + 162} Q ${x + 150} ${y + 164} ${x + 160} ${y + 228} Z`} fill="#8c8a92" stroke={OL} strokeWidth={3} />
							</g>
						);
					})}
				</g>
				<rect width={SW} height={140} fill="#f3ede2" />
				<Status time="19:49" />
				<text x={40} y={124} fontFamily={COND} fontWeight={700} fontSize={44} fill="#2a1d16">
					Мои фото
				</text>
			</g>
		);
	}
	if (s.k === 'trap') {
		const msg = 'Угадай, где я?';
		const typed = msg.slice(0, Math.round(s.typed * msg.length));
		return (
			<g>
				<rect width={SW} height={SH} fill="#1e1c22" />
				<Status time="19:56" dark bars={2} />
				<Avatar x={70} y={110} r={30} />
				<text x={116} y={120} fontFamily={COND} fontWeight={700} fontSize={32} fill="#f2ead8">
					user_48213
				</text>
				{/* history */}
				{[
					['Третий этаж. Шторы в ромашку', 210],
					['Тебе идёт зелёная кофта', 330],
					['У тебя свет погас', 450],
				].map(([m, y], i) => (
					<g key={i}>
						<rect x={24} y={y as number} width={420} height={84} rx={26} fill="#3a3640" />
						<text x={46} y={(y as number) + 52} fontFamily={COND} fontWeight={700} fontSize={26} fill="#e8e0d8">
							{m}
						</text>
					</g>
				))}
				{s.sent > 0 && (
					<g opacity={s.sent}>
						<rect x={SW - 300} y={580} width={276} height={84} rx={26} fill="#4f6a8a" />
						<text x={SW - 278} y={632} fontFamily={COND} fontWeight={700} fontSize={32} fill="#fff">
							{msg}
						</text>
						<Ticks x={SW - 70} y={648} n={2} c="#bfe0ff" />
					</g>
				)}
				{s.reply > 0 && (
					<g opacity={s.reply} transform={`translate(0 ${(1 - s.reply) * 20})`}>
						<rect x={24} y={690} width={220} height={84} rx={26} fill="#3a3640" />
						<text x={46} y={744} fontFamily={COND} fontWeight={700} fontSize={34} fill="#fff">
							На кухне
						</text>
					</g>
				)}
				{/* input */}
				<rect x={20} y={SH - 120} width={SW - 120} height={80} rx={40} fill="#2c2a32" stroke="#4a4650" strokeWidth={3} />
				<text x={50} y={SH - 68} fontFamily={COND} fontWeight={700} fontSize={32} fill={s.sent > 0 ? '#6a6670' : '#f2ead8'}>
					{s.sent > 0 ? 'Сообщение' : typed + (Math.floor(t * 3) % 2 ? '|' : '')}
				</text>
				<circle cx={SW - 54} cy={SH - 80} r={36} fill="#4f6a8a" />
				<path d={`M ${SW - 68} ${SH - 80} l 28 0 m -12 -12 l 12 12 l -12 12`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
			</g>
		);
	}
	if (s.k === 'papa') {
		const del = s.state === 'delivered';
		const spin = t * 6;
		return (
			<g>
				<rect width={SW} height={SH} fill="#f3ede2" />
				<Status time="20:02" bars={del ? 3 : 0} />
				<rect x={0} y={64} width={SW} height={100} fill="#e8dfd0" />
				<circle cx={70} cy={114} r={32} fill="#6a87a4" stroke={OL} strokeWidth={3} />
				<text x={70} y={126} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={32} fill="#fff">
					П
				</text>
				<text x={118} y={108} fontFamily={COND} fontWeight={700} fontSize={34} fill="#2a1d16">
					{s.title ?? 'Папа'}
				</text>
				{del ? (
					<text x={118} y={142} fontFamily={COND} fontWeight={700} fontSize={24} fill="#4fa36a">
						в сети
					</text>
				) : (
					<g>
						<g transform={`translate(132 134) rotate(${(spin * 57) % 360})`}>
							<path d="M 0 -10 A 10 10 0 1 1 -10 0" fill="none" stroke="#8a7f76" strokeWidth={4} strokeLinecap="round" />
						</g>
						<text x={150} y={142} fontFamily={COND} fontWeight={700} fontSize={26} fill="#8a7f76">
							Соединение…
						</text>
					</g>
				)}
				{s.photo ? (
					<g>
						<rect x={SW - 380} y={300} width={356} height={480} rx={24} fill="#d8e6f0" stroke={OL} strokeWidth={3} />
						<g transform={`translate(${SW - 368} 312)`}>{s.photo}</g>
						<text x={SW - 360} y={756} fontFamily={COND} fontWeight={700} fontSize={26} fill="#2a1d16">
							{s.caption}
						</text>
					</g>
				) : (
					<g>
				{/* photo + geotag message */}
				<rect x={SW - 380} y={220} width={356} height={560} rx={24} fill="#d8e6f0" stroke={OL} strokeWidth={3} />
				<WindowPhoto x={SW - 368} y={232} w={332} h={360} t={t} />
				<rect x={SW - 368} y={604} width={332} height={110} rx={14} fill="#e8eef2" />
				<path d={`M ${SW - 320} 630 q -22 0 -22 22 q 0 18 22 40 q 22 -22 22 -40 q 0 -22 -22 -22 Z`} fill="#fa625b" stroke={OL} strokeWidth={3} />
				<circle cx={SW - 320} cy={652} r={7} fill="#fff" />
				<text x={SW - 284} y={650} fontFamily={COND} fontWeight={700} fontSize={26} fill="#2a1d16">
					Геопозиция
				</text>
				<text x={SW - 284} y={684} fontFamily={COND} fontWeight={700} fontSize={22} fill="#6a5f56">
					ул. Садовая, 14, подъезд 2
				</text>
				<text x={SW - 360} y={756} fontFamily={COND} fontWeight={700} fontSize={26} fill="#2a1d16">
					Папа, он смотрит из этого окна
				</text>
					</g>
				)}
				{del ? (
					<g opacity={s.deliv ?? 1}>
						<text x={SW - 190} y={826} fontFamily={COND} fontWeight={700} fontSize={26} fill="#4f6a8a">
							Доставлено
						</text>
						<Ticks x={SW - 62} y={810} n={2} />
					</g>
				) : (
					<g transform={`translate(${SW - 50} 812)`}>
						<circle r={14} fill="none" stroke="#8a7f76" strokeWidth={3.5} />
						<path d={`M 0 0 L 0 -9 M 0 0 L ${Math.sin(spin) * 7} ${-Math.cos(spin) * 7}`} stroke="#8a7f76" strokeWidth={3} strokeLinecap="round" />
					</g>
				)}
				{/* no network badge */}
				{!del && (s.noNet ?? 0) > 0 && (
					<g transform={`translate(${SW / 2} 940) scale(${0.6 + 0.4 * (s.noNet ?? 0)})`} opacity={s.noNet}>
						<rect x={-150} y={-46} width={300} height={92} rx={46} fill="#fa625b" stroke={OL} strokeWidth={4} />
						<g transform="translate(-92 6)" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round">
							<path d="M -30 -10 Q 0 -36 30 -10" />
							<path d="M -18 2 Q 0 -14 18 2" />
							<circle cx={0} cy={14} r={3} fill="#fff" />
							<path d="M -30 -30 L 30 26" />
						</g>
						<text x={14} y={16} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#fff">
							нет сети
						</text>
					</g>
				)}
				<rect x={20} y={SH - 120} width={SW - 40} height={80} rx={40} fill="#e2d8c8" />
				<text x={50} y={SH - 68} fontFamily={COND} fontWeight={700} fontSize={30} fill="#9a8f86">
					Сообщение
				</text>
			</g>
		);
	}
	if (s.k === 'post') {
		return (
			<g>
				<rect width={SW} height={SH} fill="#f3ede2" />
				<Status time="14:12" />
				<rect x={0} y={64} width={SW} height={96} fill="#fff" />
				<circle cx={62} cy={112} r={30} fill="#fff" stroke="#c9a050" strokeWidth={5} />
				<path d="M 50 98 L 74 98 L 74 116 Q 62 132 50 116 Z" fill="#3a5aa0" stroke={OL} strokeWidth={2} />
				<text x={106} y={106} fontFamily={COND} fontWeight={700} fontSize={30} fill="#2a1d16">
					Футбол города
				</text>
				<text x={106} y={140} fontFamily={COND} fontWeight={700} fontSize={22} fill="#8a7f76">
					2 мин назад
				</text>
				<rect x={24} y={186} width={SW - 48} height={420} rx={18} fill="#1d4a2e" />
				{[0, 1, 2, 3, 4].map((i) => (
					<rect key={i} x={24} y={186 + i * 84} width={SW - 48} height={42} fill="#235a37" />
				))}
				<circle cx={SW / 2} cy={396} r={70} fill="none" stroke="#e8f0e0" strokeWidth={5} opacity={0.8} />
				<line x1={SW / 2} y1={186} x2={SW / 2} y2={606} stroke="#e8f0e0" strokeWidth={5} opacity={0.8} />
				<g transform={`translate(${SW / 2} 380)`}>
					<path d="M -70 -90 L 70 -90 L 70 10 Q 0 90 -70 10 Z" fill="#f6f2e8" stroke="#c9a050" strokeWidth={8} />
					<path d="M -40 -130 L -20 -100 L 0 -140 L 20 -100 L 40 -130 L 40 -96 L -40 -96 Z" fill="#e8b23a" stroke={OL} strokeWidth={4} strokeLinejoin="round" />
					<text x={0} y={-10} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill="#3a5aa0">
						RM
					</text>
				</g>
				<text x={36} y={680} fontFamily={COND} fontWeight={700} fontSize={44} fill="#2a1d16">
					Академия «Реала» —
				</text>
				<text x={36} y={732} fontFamily={COND} fontWeight={700} fontSize={44} fill="#2a1d16">
					открытый просмотр
				</text>
				<text x={36} y={790} fontFamily={COND} fontWeight={700} fontSize={36} fill="#c9473a">
					В нашем городе · через 365 дней
				</text>
				<rect x={36} y={826} width={SW - 72} height={92} rx={18} fill="#fbd75e" stroke={OL} strokeWidth={3} />
				<text x={SW / 2} y={886} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={42} fill="#2a1d16">
					ВОЗЬМУТ ОДНОГО
				</text>
				<text x={36} y={980} fontFamily={COND} fontWeight={700} fontSize={28} fill="#8a7f76">
					❤ 12 340 · 💬 1 802
				</text>
			</g>
		);
	}
	if (s.k === 'vid') {
		const play = s.state === 'play';
		const spin = t * 6;
		const pr = s.prog ?? 0;
		// a kicker: run-up and strike, loops
		const ph = (t * 0.8) % 1;
		const kx = 120 + Math.min(ph, 0.6) * 260;
		const leg = ph > 0.55 && ph < 0.7 ? -60 + (ph - 0.55) * 900 : 20 * Math.sin(ph * 30);
		const bx = ph < 0.62 ? 300 : 300 + (ph - 0.62) * 900;
		const by = ph < 0.62 ? 520 : 520 - (ph - 0.62) * 600;
		return (
			<g>
				<rect width={SW} height={SH} fill="#101014" />
				<Status time="22:41" dark bars={play ? 3 : 0} />
				<rect x={0} y={64} width={SW} height={80} fill="#18181e" />
				<text x={30} y={116} fontFamily={COND} fontWeight={700} fontSize={32} fill="#fff">
					Разбор удара · штрафной
				</text>
				<rect x={0} y={160} width={SW} height={420} fill={play ? '#2a6a3c' : '#1c1c22'} />
				{play ? (
					<g>
						{[0, 1, 2, 3].map((i) => (
							<rect key={i} x={0} y={160 + i * 105} width={SW} height={52} fill="#307545" />
						))}
						<rect x={430} y={300} width={130} height={150} fill="none" stroke="#f2f2f2" strokeWidth={8} />
						<path d="M 430 300 L 560 300 L 560 450" fill="none" stroke="#cfcfcf" strokeWidth={2} strokeDasharray="6 6" />
						{/* wall of defenders */}
						{[0, 1, 2].map((i) => (
							<g key={i} transform={`translate(${360 + i * 22} 520)`}>
								<rect x={-9} y={-70} width={18} height={50} rx={6} fill="#e8e8e8" stroke={OL} strokeWidth={2} />
								<circle cy={-82} r={11} fill="#c8956a" stroke={OL} strokeWidth={2} />
								<rect x={-8} y={-22} width={6} height={30} fill="#222" />
								<rect x={2} y={-22} width={6} height={30} fill="#222" />
							</g>
						))}
						{/* kicker */}
						<g transform={`translate(${kx} 528)`}>
							<rect x={-10} y={-80} width={22} height={52} rx={6} fill="#f2f2f2" stroke={OL} strokeWidth={2} />
							<circle cy={-94} r={12} fill="#c8956a" stroke={OL} strokeWidth={2} />
							<line x1={-2} y1={-30} x2={-6} y2={4} stroke="#f2f2f2" strokeWidth={8} strokeLinecap="round" />
							<line x1={6} y1={-30} x2={6 + Math.sin((leg * Math.PI) / 180) * 34} y2={-30 + Math.cos((leg * Math.PI) / 180) * 34} stroke="#f2f2f2" strokeWidth={8} strokeLinecap="round" />
						</g>
						<circle cx={bx} cy={by} r={9} fill="#fff" stroke={OL} strokeWidth={2} />
						<path d={`M 300 520 Q 420 300 ${Math.min(bx, 520)} ${Math.max(by, 330)}`} fill="none" stroke="#fbd75e" strokeWidth={4} strokeDasharray="10 8" opacity={ph > 0.62 ? 0.9 : 0} />
						<text x={SW - 24} y={210} textAnchor="end" fontFamily={COND} fontWeight={700} fontSize={30} fill="#fbd75e">
							стопа · 3 точки
						</text>
					</g>
				) : (
					<g transform={`translate(${SW / 2} 370)`}>
						<path d="M 0 -40 A 40 40 0 1 1 -40 0" fill="none" stroke="#8a8a96" strokeWidth={8} strokeLinecap="round" transform={`rotate(${(spin * 57) % 360})`} />
						<text y={90} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#8a8a96">
							Соединение…
						</text>
					</g>
				)}
				<rect x={0} y={576} width={SW} height={8} fill="#333" />
				<rect x={0} y={576} width={SW * (play ? pr : 0)} height={8} fill="#ff2b1c" />
				{!play && (s.noNet ?? 0) > 0 && (
					<g transform={`translate(${SW / 2} 760) scale(${0.6 + 0.4 * (s.noNet ?? 0)})`} opacity={s.noNet}>
						<rect x={-170} y={-46} width={340} height={92} rx={46} fill="#fa625b" stroke={OL} strokeWidth={4} />
						<text x={0} y={16} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#fff">
							сайт не грузится
						</text>
					</g>
				)}
				{[0, 1, 2].map((i) => (
					<g key={i} transform={`translate(24 ${640 + i * 150})`}>
						<rect width={200} height={120} rx={12} fill="#24242c" />
						<rect x={220} y={18} width={300} height={22} rx={8} fill="#2e2e38" />
						<rect x={220} y={58} width={200} height={18} rx={8} fill="#2a2a32" />
					</g>
				))}
			</g>
		);
	}
	if (s.k === 'ares') {
		const on = s.on;
		const R = '#ff2b1c';
		return (
			<g>
				<rect width={SW} height={SH} fill="#120808" />
				<Status time="20:03" dark bars={on > 0.5 ? 3 : 0} />
				<text x={SW / 2} y={190} textAnchor="middle" fontFamily="MontX" fontWeight={800} fontSize={66} fill="#fff" letterSpacing={2}>
					ARES <tspan fill={R}>VPN</tspan>
				</text>
				<g transform={`translate(${SW / 2} 540)`}>
					<circle r={240} fill={R} opacity={0.08 + 0.22 * on} />
					<circle r={200} fill="none" stroke={R} strokeWidth={10} opacity={0.35 + 0.65 * on} />
					<circle r={176} fill="none" stroke={R} strokeWidth={4} opacity={0.25 + 0.5 * on} strokeDasharray="18 12" transform={`rotate(${t * 40})`} />
					<circle r={160} fill="#1e0c0a" />
					<image href={staticFile('zamelo/ares_helmet.png')} x={-150} y={-150} width={300} height={300} />
					{(s.press ?? 0) > 0 && <circle r={170 + 60 * (s.press ?? 0)} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - (s.press ?? 0)} />}
				</g>
				{on < 0.5 ? (
					<g>
						<text x={SW / 2} y={860} textAnchor="middle" fontFamily="MontX" fontWeight={800} fontSize={44} fill="#fff" opacity={0.7 + 0.3 * Math.sin(t * 6)}>
							НАЖМИ НА ШЛЕМ
						</text>
						<text x={SW / 2} y={920} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#b8a8a0">
							Защищено · быстро
						</text>
					</g>
				) : (
					<g opacity={kf(on, [
						[0.5, 0],
						[1, 1],
					])}>
						<circle cx={SW / 2 - 150} cy={850} r={16} fill="#3ee07a" />
						<circle cx={SW / 2 - 150} cy={850} r={28} fill="#3ee07a" opacity={0.25} />
						<text x={SW / 2 + 16} y={866} textAnchor="middle" fontFamily="MontX" fontWeight={800} fontSize={48} fill="#3ee07a">
							ПОДКЛЮЧЕНО
						</text>
						<text x={SW / 2} y={930} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#b8a8a0">
							Защищено · быстро
						</text>
					</g>
				)}
				<rect x={60} y={SH - 160} width={SW - 120} height={76} rx={38} fill="none" stroke="#5a2a24" strokeWidth={3} />
				<text x={SW / 2} y={SH - 110} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={28} fill="#b8a8a0">
					@Aress_vpn_bot
				</text>
			</g>
		);
	}
	if (s.k === 'voice') {
		return (
			<g>
				<rect width={SW} height={SH} fill="#f3ede2" />
				<Status time="20:04" />
				<rect x={0} y={64} width={SW} height={100} fill="#e8dfd0" />
				<circle cx={70} cy={114} r={32} fill="#6a87a4" stroke={OL} strokeWidth={3} />
				<text x={70} y={126} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={32} fill="#fff">
					П
				</text>
				<text x={118} y={124} fontFamily={COND} fontWeight={700} fontSize={34} fill="#2a1d16">
					Папа
				</text>
				<rect x={SW - 250} y={220} width={226} height={70} rx={22} fill="#cfe0ec" />
				<text x={SW - 232} y={265} fontFamily={COND} fontWeight={700} fontSize={26} fill="#2a1d16">
					Фото · Геопозиция
				</text>
				<Ticks x={SW - 58} y={300} n={2} />
				<rect x={24} y={420} width={SW - 80} height={150} rx={30} fill="#fff" stroke="#d8cec0" strokeWidth={3} />
				<circle cx={100} cy={495} r={46} fill="#4f6a8a" />
				{s.prog < 1 ? <path d="M 88 470 L 88 520 M 110 470 L 110 520" stroke="#fff" strokeWidth={10} strokeLinecap="round" /> : <path d="M 86 470 L 120 495 L 86 520 Z" fill="#fff" />}
				{Array.from({length: 26}).map((_, i) => {
					const h = 10 + hash(i + 2) * 50 * (i / 26 < s.prog ? 1 + 0.25 * Math.sin(t * 14 + i) : 1);
					return <rect key={i} x={168 + i * 12} y={495 - h / 2} width={7} height={h} rx={3} fill={i / 26 < s.prog ? '#4f6a8a' : '#c8d0d8'} />;
				})}
				<text x={168} y={556} fontFamily={COND} fontWeight={700} fontSize={22} fill="#8a7f76">
					0:{String(Math.floor(s.prog * 5)).padStart(2, '0')} / 0:05
				</text>
			</g>
		);
	}
	// lock
	return (
		<g>
			<rect width={SW} height={SH} fill="#15131c" />
			<rect width={SW} height={SH} fill="#2a2440" opacity={0.6} />
			<text x={SW / 2} y={300} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={150} fill="#f2ead8">
				00:14
			</text>
			<text x={SW / 2} y={360} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={32} fill="#b8b0c8">
				суббота, 14 ноября
			</text>
			{s.notif > 0 && (
				<g opacity={s.notif} transform={`translate(0 ${(1 - s.notif) * -30})`}>
					<rect x={24} y={460} width={SW - 48} height={150} rx={30} fill="#f3ede2" opacity={0.92} />
					<Avatar x={90} y={535} r={38} />
					<text x={146} y={520} fontFamily={COND} fontWeight={700} fontSize={30} fill="#2a1d16">
						user_90317
					</text>
					<text x={146} y={562} fontFamily={COND} fontWeight={700} fontSize={28} fill="#6a5f56">
						Новое сообщение
					</text>
					<text x={SW - 50} y={520} textAnchor="end" fontFamily={COND} fontWeight={700} fontSize={24} fill="#8a7f76">
						сейчас
					</text>
				</g>
			)}
		</g>
	);
};

/** Big phone on screen: body + screen. (x,y) centre, scale k. tilt deg. */
export const PhoneBig: React.FC<{x: number; y: number; k?: number; tilt?: number; s: Screen; t: number; glow?: number}> = ({x, y, k = 1, tilt = 0, s, t, glow = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
		<rect x={-SW / 2 - 40} y={-SH / 2 - 40} width={SW + 80} height={SH + 80} rx={80} fill="#cfe6ff" opacity={0.06 * glow} />
		<rect x={-SW / 2 - 26} y={-SH / 2 - 30} width={SW + 52} height={SH + 60} rx={66} fill="#1c1a1e" stroke={OL} strokeWidth={8} />
		<rect x={SW / 2 + 24} y={-300} width={8} height={90} rx={4} fill="#2c2a2e" stroke={OL} strokeWidth={3} />
		<defs>
			<clipPath id="okScr">
				<rect x={-SW / 2} y={-SH / 2} width={SW} height={SH} rx={44} />
			</clipPath>
		</defs>
		<g clipPath="url(#okScr)">
			<g transform={`translate(${-SW / 2} ${-SH / 2})`}>
				<ScreenView s={s} t={t} />
			</g>
		</g>
		<rect x={-60} y={-SH / 2 + 10} width={120} height={30} rx={15} fill="#0c0b10" />
	</g>
);

/** POV left hand behind the phone: palm cradling the bottom + sleeve. Draw BEFORE PhoneBig. */
export const HoldBack: React.FC<{x: number; y: number; k?: number; tilt?: number; sleeve?: string; sleeveSh?: string}> = ({x, y, k = 1, tilt = 0, sleeve = '#5f9a5a', sleeveSh = '#4a7e46'}) => (
	<g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
		<path d={`M -150 ${SH / 2 + 200} L 170 ${SH / 2 + 200} L 230 ${SH / 2 + 700} L -230 ${SH / 2 + 700} Z`} fill={sleeve} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		<path d={`M -150 ${SH / 2 + 200} L 170 ${SH / 2 + 200} L 176 ${SH / 2 + 250} L -156 ${SH / 2 + 250} Z`} fill={sleeveSh} stroke={OL} strokeWidth={6} strokeLinejoin="round" />
		<path d={`M -330 ${SH / 2 - 120} Q -350 ${SH / 2 + 120} -150 ${SH / 2 + 220} L 170 ${SH / 2 + 220} Q 350 ${SH / 2 + 120} 330 ${SH / 2 - 160} Z`} fill={SKIN_F} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		<path d={`M -120 ${SH / 2 + 150} Q 0 ${SH / 2 + 180} 120 ${SH / 2 + 150}`} stroke={OL} strokeWidth={5} fill="none" opacity={0.4} />
	</g>
);

/** POV left hand, front parts: thumb over the left edge, fingertips over the right edge. Draw AFTER PhoneBig. */
export const HoldHand: React.FC<{x: number; y: number; k?: number; tilt?: number; sleeve?: string; sleeveSh?: string}> = ({x, y, k = 1, tilt = 0}) => {
	const L = SW / 2 + 26;
	const cap = (x1: number, y1: number, x2: number, y2: number, w: number, key?: number) => (
		<g key={key}>
			<path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={OL} strokeWidth={w + 16} strokeLinecap="round" />
			<path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={SKIN_F} strokeWidth={w} strokeLinecap="round" />
		</g>
	);
	return (
		<g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
			{/* thumb wraps the left edge */}
			{cap(-L - 40, SH / 2 - 60, -L + 30, SH / 2 - 250, 66)}
			<path d={`M ${-L + 14} ${SH / 2 - 268} q 16 -6 26 8`} stroke={OL} strokeWidth={4} fill="none" opacity={0.5} />
			{/* fingertips over the right edge */}
			{[0, 1, 2].map((i) => cap(L + 40, SH / 2 - 330 + i * 92, L - 14, SH / 2 - 344 + i * 92, 58, i))}
		</g>
	);
};

/** Index finger of the other hand, tip at (x,y), coming from bottom-right. */
export const Finger: React.FC<{x: number; y: number; k?: number; ang?: number; sleeve?: string; press?: number; thumb?: [number, number]}> = ({x, y, k = 1, ang = -28, sleeve = '#5f9a5a', press = 0, thumb}) => (
	<g transform={`translate(${x} ${y}) rotate(${ang}) scale(${k * (1 - press * 0.04)})`}>
		{/* curled fist behind */}
		<path d="M -70 120 Q -90 230 -40 300 L 110 300 Q 140 200 90 120 Q 10 90 -70 120 Z" fill={SKIN_F} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		{[0, 1, 2].map((i) => (
			<path key={i} d={`M ${-10 + i * 40} ${130 + i * 4} q 22 -10 34 14`} stroke={OL} strokeWidth={5} fill="none" opacity={0.5} />
		))}
		<path d="M -60 300 L 120 300 L 140 520 L -80 520 Z" fill={sleeve} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		{thumb && (
			<g>
				<path d={`M -50 170 L ${thumb[0]} ${thumb[1]}`} stroke={OL} strokeWidth={80} strokeLinecap="round" />
				<path d={`M -50 170 L ${thumb[0]} ${thumb[1]}`} stroke={SKIN_F} strokeWidth={64} strokeLinecap="round" />
			</g>
		)}
		{/* index finger */}
		<path d="M -34 0 Q -36 -40 0 -42 Q 36 -40 34 0 L 36 140 L -36 140 Z" fill={SKIN_F} stroke={OL} strokeWidth={8} strokeLinejoin="round" />
		<path d="M -18 -30 Q 0 -38 18 -30 L 16 -6 Q 0 -2 -16 -6 Z" fill="#fbe3d0" stroke={OL} strokeWidth={3} opacity={0.9} />
		<path d="M -20 60 q 20 8 40 0" stroke={OL} strokeWidth={4} fill="none" opacity={0.5} />
	</g>
);

/** Pinch-zoom: index tip at (x,y), thumb spread by d. */
export const Pinch: React.FC<{x: number; y: number; d: number; sleeve?: string}> = ({x, y, d, sleeve = '#8c8a92'}) => (
	<Finger x={x} y={y} ang={-30} sleeve={sleeve} thumb={[-60 - d * 1.1, 200 + d * 0.5]} />
);

export {LIT};
