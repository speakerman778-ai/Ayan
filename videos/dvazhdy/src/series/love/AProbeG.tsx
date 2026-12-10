import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GirlBust, GirlExpr} from './AnimeGirl';

const EXPRS: GirlExpr[] = ['calm', 'smug', 'shock', 'happy', 'blush', 'talk', 'angry', 'sad'];
const BG = ['#f3e6d6', '#e9dccf', '#1c2448', '#f6d9cf', '#f2d2c4', '#dfe8ef', '#e8e0c8', '#d8dde8'];
/** onion: dev-only overlay mode — one bust placed where the reference close-up head sits */
export const AProbeG: React.FC<{onion?: GirlExpr; look?: number}> = ({onion, look = 0}) => {
	const t = useCurrentFrame() / 30;
	if (onion) {
		return (
			<AbsoluteFill style={{background: '#fff'}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<GirlBust x={539} y={1022} s={0.9375} expr={onion} t={0.5} look={look} />
				</svg>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<clipPath id="cu">
					<rect x={0} y={0} width={1080} height={960} />
				</clipPath>
				<g clipPath="url(#cu)">
					<rect width={1080} height={960} fill="#f1ddd0" />
					<GirlBust x={540} y={560} s={0.8} expr="smug" t={t} look={0.4} />
				</g>
				{EXPRS.map((e, i) => {
					const ox = (i % 4) * 270;
					const oy = 960 + Math.floor(i / 4) * 480;
					return (
						<g key={e}>
							<clipPath id={`c${i}`}>
								<rect x={ox} y={oy} width={270} height={480} />
							</clipPath>
							<g clipPath={`url(#c${i})`}>
								<rect x={ox} y={oy} width={270} height={480} fill={BG[i]} />
								<GirlBust x={ox + 135} y={oy + 270} s={0.3} expr={e} t={t + i * 0.37} />
								<text x={ox + 135} y={oy + 466} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={22} fill={i === 2 ? '#fff' : '#333'}>
									{e}
								</text>
							</g>
							<rect x={ox} y={oy} width={270} height={480} fill="none" stroke="#000" strokeWidth={4} />
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
