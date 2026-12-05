import React from 'react';
import {Img, staticFile} from 'remotion';
import {hash} from '../../lib';
import {COND} from '../antarctica/Dusk';
import {kf} from '../antarctica/KidRig';
import {MONT} from '../zamelo/AresFrame';

const RED = '#ff2b1c';

/** Small «Реклама» tag, top-left, for the whole mid-roll. */
export const AdTag: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			left: 34,
			top: 40,
			padding: '8px 20px',
			borderRadius: 12,
			background: 'rgba(22,15,12,0.78)',
			border: '2px solid rgba(180,148,110,0.7)',
			fontFamily: COND,
			fontWeight: 700,
			fontSize: 34,
			color: '#f7d296',
		}}
	>
		Реклама
	</div>
);

const Tg: React.FC<{size?: number}> = ({size = 70}) => (
	<svg width={size} height={size} viewBox="0 0 24 24">
		<circle cx={12} cy={12} r={12} fill="#2aa3e0" />
		<path
			d="M5.2 11.6 L17.6 6.8 C18.2 6.6 18.7 7 18.5 7.9 L16.4 17.2 C16.2 17.9 15.8 18 15.2 17.7 L12 15.3 L10.4 16.8 C10.2 17 10 17.1 9.7 17.1 L9.9 13.9 L15.8 8.6 C16.1 8.3 15.8 8.2 15.4 8.4 L8.1 13 L5 12 C4.3 11.8 4.3 11.3 5.2 11.6 Z"
			fill="#fff"
		/>
	</svg>
);

/** Dark mid-roll card: helmet in glowing red rings with sparks, ARES VPN, «VPN-сервис в Telegram», @Aress_vpn_bot. */
export const AresCard: React.FC<{lt: number}> = ({lt}) => {
	const k = kf(lt, [
		[0, 0],
		[0.35, 1, 'out'],
	]);
	const pulse = 1 + 0.03 * Math.sin(lt * 5);
	return (
		<div style={{position: 'absolute', inset: 0, background: '#070505', opacity: k}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="acG" cx="50%" cy="50%" r="50%">
						<stop offset="0" stopColor={RED} stopOpacity={0.5} />
						<stop offset="1" stopColor={RED} stopOpacity={0} />
					</radialGradient>
				</defs>
				<circle cx={540} cy={720} r={460} fill="url(#acG)" opacity={0.6 + 0.2 * Math.sin(lt * 4)} />
				{[0, 1, 2].map((i) => {
					const r = 250 + i * 70 + ((lt * 60 + i * 30) % 70);
					return <circle key={i} cx={540} cy={720} r={r} fill="none" stroke={RED} strokeWidth={10 - i * 3} opacity={(0.9 - i * 0.25) * (1 - ((lt * 60 + i * 30) % 70) / 140)} />;
				})}
				<circle cx={540} cy={720} r={240} fill="none" stroke={RED} strokeWidth={14} opacity={0.95} />
				{/* sparks */}
				{Array.from({length: 26}).map((_, i) => {
					const a = hash(i) * Math.PI * 2;
					const sp = 120 + hash(i + 5) * 220;
					const ph = (lt * (0.5 + hash(i + 9)) + hash(i + 3)) % 1;
					const d = 250 + ph * sp;
					return <circle key={i} cx={540 + Math.cos(a) * d} cy={720 + Math.sin(a) * d} r={3 + hash(i + 2) * 5} fill={i % 3 ? '#ffb070' : '#fff2d0'} opacity={1 - ph} />;
				})}
			</svg>
			<Img src={staticFile('zamelo/ares_helmet.png')} style={{position: 'absolute', left: 540 - 210 * pulse, top: 720 - 210 * pulse, width: 420 * pulse, height: 420 * pulse, filter: 'drop-shadow(0 0 30px rgba(255,40,20,0.6))'}} />
			<Img src={staticFile('zamelo/ares_word.png')} style={{position: 'absolute', left: 140, top: 1010, width: 800, height: 304, mixBlendMode: 'screen'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 1320, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontSize: 52, color: '#fff'}}>VPN-сервис в Telegram</div>
			<div
				style={{
					position: 'absolute',
					left: 120,
					right: 120,
					top: 1430,
					height: 120,
					borderRadius: 60,
					border: `4px solid ${RED}`,
					background: '#2a0806',
					boxShadow: '0 0 30px rgba(255,43,28,0.5)',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 22,
					transform: `scale(${pulse})`,
				}}
			>
				<Tg />
				<span style={{fontFamily: MONT, fontWeight: 800, fontSize: 58, color: '#fff'}}>@Aress_vpn_bot</span>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, top: 1660, textAlign: 'center', fontFamily: COND, fontWeight: 700, fontSize: 64, color: '#fffbee'}}>
				Ares VPN — бот в Телеграме
			</div>
		</div>
	);
};
