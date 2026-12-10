import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BoyBust, BoyExpr} from './AnimeBoy';

const EX: BoyExpr[] = ['calm', 'smug', 'shock', 'happy', 'blush', 'talk', 'angry', 'sad'];
const BG = ['#efe2cc', '#f1dcc2', '#2a3266', '#a890e0', '#f3d6cc', '#e8e0c6', '#e9c9b4', '#cfd8e0'];
/** onion: dev-only overlay mode — one bust placed where the reference close-up head sits (fr133: eye midpoint 288.35,473.3 @576) */
export const AProbeB: React.FC<{onion?: BoyExpr; look?: number; mouth?: number; ox?: number; oy?: number; os?: number}> = ({onion, look = 0, mouth, ox = 540.7, oy = 887.4, os = 0.9375}) => {
	const t = useCurrentFrame() / 30;
	if (onion) {
		return (
			<AbsoluteFill style={{background: '#fff'}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<BoyBust x={ox} y={oy} s={os} expr={onion} t={0} look={look} mouth={mouth} />
				</svg>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{/* big close-up */}
				<clipPath id="bigc">
					<rect x={0} y={0} width={1080} height={900} />
				</clipPath>
				<g clipPath="url(#bigc)">
					<rect x={0} y={0} width={1080} height={900} fill="#efe2cc" />
					{Array.from({length: 40}).map((_, i) => (
						<circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 900} r={6} fill="#d9c6a8" />
					))}
					{useCurrentFrame() >= 100 ? <BoyBust x={540} y={590} s={0.8} expr="calm" t={t} mouth={0.7} /> : <BoyBust x={540} y={590} s={0.8} expr="smug" t={t} look={0.5} />}
				</g>
				{EX.map((e, i) => {
					const ox = (i % 4) * 270;
					const oy = 900 + Math.floor(i / 4) * 510;
					return (
						<g key={e}>
							<clipPath id={`c${i}`}>
								<rect x={ox} y={oy} width={270} height={510} />
							</clipPath>
							<g clipPath={`url(#c${i})`}>
								<rect x={ox} y={oy} width={270} height={510} fill={BG[i]} />
								<BoyBust x={ox + 135} y={oy + 250} s={0.3} expr={e} t={t + i * 0.3} look={i === 1 ? 0.5 : 0} />
								<text x={ox + 135} y={oy + 490} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={26} fill="#222">
									{e}
								</text>
							</g>
							<rect x={ox} y={oy} width={270} height={510} fill="none" stroke="#000" strokeWidth={4} />
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
