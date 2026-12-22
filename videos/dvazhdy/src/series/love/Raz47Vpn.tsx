import React from 'react';
import {COND} from '../antarctica/Dusk';
import {MOON} from './Raz47Sets';
import {OL} from './ZontSets';

/* QuicVPN в сюжете «47 раз»: запись не открывается -> записка своим почерком -> VPN включён -> запись открылась */
export const QV = '#4b34dc';
export const QuicLogo: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" fill="none">
		<path d="M -10.2 -102.5 A 103 103 0 1 0 88.7 52.4 M 64 80.7 A 103 103 0 0 0 94 -42 M 72 66 L 101 92" stroke={QV} strokeWidth={33} />
		<circle cx={25} cy={-6} r={66} fill="#f6c343" /><path d="M 41 0 A 42 42 0 0 1 -26 10" stroke="#dea534" strokeWidth={11} /><circle cx={41} cy={-25} r={13} fill="#12163a" /><circle cx={46} cy={-31} r={4} fill="#fff" />
		<path d="M 82 -18 Q 120 -20 140 -6 Q 118 8 82 5 Q 74 -6 82 -18 Z" fill="#ef8432" /><path d="M 80 -124 L 89 -102 L 73 -101 Z M 108 -89 L 99 -66 L 87 -77 Z" fill={QV} />
	</g>
);
export const AdMark: React.FC = () => <g><rect x={60} y={150} width={196} height={54} rx={14} fill="#0c1024" opacity={0.6} /><text x={158} y={190} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={34} fill="#fff" opacity={0.9}>РЕКЛАМА</text></g>;
type Box = {x: number; y: number; w: number; h: number};
/** окно видео: крутилка, потом «нет доступа» */
export const VideoFail: React.FC<Box & {s: number}> = ({x, y, w, h, s}) => {
	const cx = x + w / 2, cy = y + h * 0.42, bad = s > 0.75, j = bad ? Math.sin((s - 0.75) * 60) * 14 * Math.exp(-(s - 0.75) * 7) : 0;
	return (
		<g>
			<rect x={x} y={y} width={w} height={h} fill="#141a30" /><rect x={x} y={y} width={w} height={64} fill="#2c3a66" /><text x={x + 30} y={y + 46} fontFamily={COND} fontWeight={700} fontSize={40} fill="#fff">запись_47.mp4</text>
			{!bad ? <circle cx={cx} cy={cy} r={62} fill="none" stroke="#8ac0ff" strokeWidth={16} strokeDasharray="250 140" strokeLinecap="round" transform={`rotate(${s * 520} ${cx} ${cy})`} /> : <g transform={`translate(${j} 0)`}>
				<circle cx={cx} cy={cy} r={78} fill="none" stroke="#ff4a5e" strokeWidth={18} /><path d={`M ${cx - 54} ${cy - 54} L ${cx + 54} ${cy + 54}`} stroke="#ff4a5e" strokeWidth={18} />
				<text x={cx} y={cy + 170} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#fff">НЕТ ДОСТУПА</text><text x={cx} y={cy + 226} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={36} fill="#9fb0d8">видео в облаке не открывается</text></g>}
		</g>
	);
};
/** крупно: край ноутбука и записка, написанная рукой Юки */
export const StickyNote: React.FC<{s: number}> = ({s}) => (
	<g>
		<rect width={1080} height={1920} fill="#1a2146" /><path d="M -40 -40 L 1120 -40 L 1120 760 L -40 760 Z" fill="#2c4a86" /><rect x={-40} y={700} width={1160} height={330} fill="#4a4f6a" stroke={OL} strokeWidth={12} /><rect x={-40} y={1040} width={1160} height={900} fill="#565c7a" stroke={OL} strokeWidth={12} />
		{Array.from({length: 24}).map((_, i) => <rect key={i} x={-60 + (i % 6) * 196 + (Math.floor(i / 6) % 2) * 40} y={1130 + Math.floor(i / 6) * 190} width={172} height={164} rx={22} fill="#34384f" stroke={OL} strokeWidth={7} />)}
		<ellipse cx={540} cy={420} rx={760} ry={460} fill="#8ac8ff" opacity={0.16 + 0.03 * Math.sin(s * 9)} />
		<g transform={`rotate(${-5 + 0.8 * Math.sin(s * 2)} 540 560)`}>
			<path d="M 226 586 L 886 560 L 906 1190 Q 700 1236 250 1220 Z" fill="#0c1024" opacity={0.4} /><path d="M 210 560 L 870 560 L 878 1170 Q 660 1212 214 1190 Z" fill="#ffe27a" stroke={OL} strokeWidth={9} strokeLinejoin="round" /><path d="M 210 560 L 870 560 L 871 640 L 211 640 Z" fill="#f4cf56" /><path d="M 878 1170 L 790 1190 L 838 1100 Z" fill="#fff1b4" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
			<g fontFamily={COND} fontWeight={700} textAnchor="middle" fontStyle="italic"><text x={540} y={776} fontSize={92} fill="#2a3158" transform="rotate(-2 540 776)">НЕ ОТКРОЕТСЯ —</text><text x={540} y={886} fontSize={92} fill="#2a3158" transform="rotate(1 540 886)">ВКЛЮЧИ</text></g>
			<QuicLogo x={302} y={1016} s={0.56} /><text x={612} y={1048} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={108} fill={QV}>QuicVPN</text>
			<path d="M 420 1080 Q 590 1104 770 1074" stroke="#c8304a" strokeWidth={10} fill="none" strokeLinecap="round" /><text x={770} y={1156} textAnchor="end" fontFamily={COND} fontWeight={700} fontStyle="italic" fontSize={48} fill="#2a3158">Рику</text>
		</g>
	</g>
);
/** окно приложения: клик в on0 — включён */
export const VpnApp: React.FC<Box & {s: number; on0: number; cur: [number, number]}> = ({x, y, w, h, s, on0, cur}) => {
	const cx = x + w / 2, by = y + h * 0.58, k = Math.max(0, Math.min(1, (s - on0) / 0.3)), on = s > on0, pr = Math.abs(s - on0) < 0.12 ? 0.92 : 1, wv = s - on0;
	return (
		<g>
			<clipPath id="r47va"><rect x={x} y={y} width={w} height={h} /></clipPath>
			<g clipPath="url(#r47va)">
				<rect x={x} y={y} width={w} height={h} fill="#f6f4ff" />{on && <circle cx={cx} cy={by} r={wv * 900} fill="#d8d0ff" opacity={Math.max(0, 0.9 - wv * 0.7)} />}
				<QuicLogo x={cx - 200} y={y + 118} s={0.6} /><text x={cx + 78} y={y + 146} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={92} fill="#12163a">QuicVPN</text>
				<g transform={`translate(${cx} ${by}) scale(${pr})`}><circle r={128} fill={on ? '#c9c0ff' : '#e4e0f2'} /><circle r={104} fill={on ? QV : '#b9b3d2'} stroke={OL} strokeWidth={6} /><path d="M -34 -34 A 48 48 0 1 0 34 -34 M 0 -62 L 0 -10" stroke="#fff" strokeWidth={17} fill="none" strokeLinecap="round" /></g>
				<text x={cx} y={y + h - 34} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={60} fill={on ? QV : '#6a6488'} opacity={on ? k : 1}>{on ? 'ВКЛЮЧЁН' : 'ВЫКЛЮЧЕН'}</text>
			</g>
			<path d="M 0 0 L 0 46 L 12 36 L 22 56 L 32 52 L 22 32 L 38 32 Z" transform={`translate(${cur[0]} ${cur[1]}) scale(1.4)`} fill="#fff" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
		</g>
	);
};
