import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BoyBust} from './AnimeBoy';
import {CharLook, HAIRS, IRISES, LookCtx} from './Looks';

/* проба причёсок Димы («Ночь звездопада»): 6 вариантов, автор выбирает */
const V: [string, CharLook][] = [
	['1 · короткая', {bstyle: 'short', hair: HAIRS.chestnut, iris: IRISES.brown}],
	['2 · косая чёлка', {bstyle: 'side', hair: HAIRS.black, iris: IRISES.brown}],
	['3 · ёжик', {bstyle: 'spiky', hair: HAIRS.sand, iris: IRISES.amber}],
	['4 · лохматая', {bstyle: 'messy', hair: HAIRS.chestnut, iris: IRISES.green}],
	['5 · длинная', {bstyle: 'long', hair: HAIRS.black, iris: IRISES.grey}],
	['6 · косая, синяя', {bstyle: 'side', hair: HAIRS.navy, iris: IRISES.blue}],
];
export const DimaHair: React.FC = () => {
	const t = useCurrentFrame() / 30 + 0.6;
	return (
		<AbsoluteFill style={{background: '#efe3d3'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{V.map(([l, lk], i) => {
					const ox = (i % 2) * 540, oy = Math.floor(i / 2) * 640;
					return (
						<g key={l}>
							<clipPath id={`dh${i}`}><rect x={ox} y={oy} width={540} height={640} /></clipPath>
							<g clipPath={`url(#dh${i})`}>
								<rect x={ox} y={oy} width={540} height={640} fill={(i + Math.floor(i / 2)) % 2 ? '#f6ecdf' : '#eadbc8'} />
								<LookCtx.Provider value={lk}>
									<BoyBust x={ox + 270} y={oy + 330} s={0.36} expr="calm" t={t} />
								</LookCtx.Provider>
							</g>
							<rect x={ox + 110} y={oy + 560} width={320} height={60} rx={14} fill="#2b1a10" opacity={0.85} />
							<text x={ox + 270} y={oy + 603} textAnchor="middle" fontFamily="Roboto Condensed, Arial" fontWeight={700} fontSize={36} fill="#fff">{l}</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
