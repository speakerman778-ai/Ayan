import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Orlok, S096, Viy} from './Monsters';

/* probe for fork A: frames 0–99 Orlok, 100–199 SCP-096, 200–299 Viy */
export const ProbeA: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const ph = Math.floor(f / 100);
	const k = (f % 100) / 99;
	return (
		<AbsoluteFill style={{background: '#2e3a36'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={0} y={1500} width={1080} height={420} fill="#5a6060" />
				{ph === 0 && (
					<g>
						<g transform="translate(290 1500)">
							<rect x={-200} y={-260} width={400} height={36} fill="#d8dcd4" stroke="#2b1a10" strokeWidth={5} />
							<rect x={-180} y={-224} width={14} height={224} fill="#8a8e94" />
							<rect x={166} y={-224} width={14} height={224} fill="#8a8e94" />
						</g>
						<Orlok x={290} y={1240} s={0.95} t={t} sit wave={k > 0.5 ? 1 : 0} grin={1} />
						<Orlok x={790} y={1500} s={0.95} t={t} claws={k} grin={k} />
					</g>
				)}
				{ph === 1 && (
					<g>
						<S096 x={290} y={1500} s={0.85} t={t} cover={1 - k * 0.2} />
						<S096 x={790} y={1500} s={0.85} t={t} cover={0} rage={k} />
					</g>
				)}
				{ph === 2 && (
					<g>
						<Viy x={290} y={1500} s={0.8} t={t} lids={0} />
						<Viy x={790} y={1500} s={0.8} t={t} lids={k} eyes={k} />
					</g>
				)}
			</svg>
		</AbsoluteFill>
	);
};
