import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BoyBust} from './AnimeBoy';
import {CharLook, HAIRS, IRISES, LookCtx} from './Looks';

/* проба причёсок Димы («Ночь звездопада»): 6 вариантов, автор выбирает */
const V: [string, CharLook][] = [
	['1 · рваная, чёрная', {bstyle: 'jagged', hair: HAIRS.black, iris: IRISES.blue}],
	['2 · набок, чёрная', {bstyle: 'jagged2', hair: HAIRS.black, iris: IRISES.blue}],
	['3 · рваная, серые глаза', {bstyle: 'jagged', hair: HAIRS.black, iris: IRISES.grey}],
	['4 · набок, синяя', {bstyle: 'jagged2', hair: HAIRS.navy, iris: IRISES.grey}],
	['5 · рваная, каштан', {bstyle: 'jagged', hair: HAIRS.chestnut, iris: IRISES.brown}],
	['6 · набок, глаза карие', {bstyle: 'jagged2', hair: HAIRS.black, iris: IRISES.amber}],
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
							<rect x={ox + 50} y={oy + 560} width={440} height={60} rx={14} fill="#2b1a10" opacity={0.85} />
							<text x={ox + 270} y={oy + 603} textAnchor="middle" fontFamily="Roboto Condensed, Arial" fontWeight={700} fontSize={36} fill="#fff">{l}</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
