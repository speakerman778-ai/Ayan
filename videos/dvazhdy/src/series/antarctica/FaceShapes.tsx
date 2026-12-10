import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Kid, HeadShape, OL} from './KidRig';
import {TEEN, DAD} from '../motiv/Sets';
import {ANYA} from '../love/Proba';

type Cell = {shape: HeadShape; label: string; extra: Record<string, unknown>};
const cells: Cell[] = [
	{shape: 'egg', label: '1. Овал (как сейчас)', extra: {outfit: TEEN, mouth: 'smile'}},
	{shape: 'cheeky', label: '2. Щёчки', extra: {outfit: TEEN, mouth: 'smile'}},
	{shape: 'jaw', label: '3. Челюсть', extra: {outfit: DAD, adult: true, mouth: 's'}},
	{shape: 'chin', label: '4. Острый подбородок', extra: {outfit: TEEN, mouth: 's', brow: 0.6}},
	{shape: 'wide', label: '5. Широкие скулы', extra: {outfit: DAD, adult: true, mouth: 'smile'}},
	{shape: 'heart', label: '6. Сердечко', extra: {outfit: ANYA, female: true, young: true, mouth: 'smile'}},
];

export const FaceShapes: React.FC = () => (
	<AbsoluteFill style={{background: '#3a3a3c'}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<defs>
				{cells.map((_, i) => (
					<clipPath key={i} id={`fs${i}`}>
						<rect x={(i % 2) * 540 + 10} y={Math.floor(i / 2) * 630 + 20} width={520} height={600} rx={24} />
					</clipPath>
				))}
			</defs>
			{cells.map((c, i) => {
				const cx = (i % 2) * 540 + 270;
				const top = Math.floor(i / 2) * 630 + 20;
				const s = 1.2;
				return (
					<g key={c.shape}>
						<rect x={cx - 260} y={top} width={520} height={600} rx={24} fill="#cdbfa8" />
						<g clipPath={`url(#fs${i})`}>
							<Kid id={`fs${i}`} x={cx} y={top + 250 + 834 * s} s={s} headShape={c.shape} {...(c.extra as object)} />
						</g>
						<rect x={cx - 260} y={top} width={520} height={600} rx={24} fill="none" stroke={OL} strokeWidth={6} />
						<rect x={cx - 220} y={top + 520} width={440} height={64} rx={14} fill="#f6ecd8" stroke={OL} strokeWidth={5} />
						<text x={cx} y={top + 564} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={900} fontSize={32} fill={OL}>{c.label}</text>
					</g>
				);
			})}
		</svg>
	</AbsoluteFill>
);
