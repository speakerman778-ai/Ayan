import React from 'react';

/* full-face blush: the whole face goes red (k 0..1). Drawn over the skin, under nose / mouth / eyes.
   face = the head's face path (head units), cy = cheek line, w = cheek half spacing */
export const FaceFlush: React.FC<{face: string; k?: number; id: string; cy: number; w: number}> = ({face, k = 0, id, cy, w}) => {
	if (!(k > 0)) return null;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}fl`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0.05" stopColor="#f2607a" stopOpacity={0.35} />
					<stop offset="0.45" stopColor="#ee3f5c" stopOpacity={0.85} />
					<stop offset="1" stopColor="#e8445e" stopOpacity={0.6} />
				</linearGradient>
				<radialGradient id={`${id}fc`}>
					<stop offset="0" stopColor="#e02c4c" stopOpacity={0.9} />
					<stop offset="1" stopColor="#e02c4c" stopOpacity={0} />
				</radialGradient>
				<clipPath id={`${id}fk`}><path d={face} /></clipPath>
			</defs>
			<g clipPath={`url(#${id}fk)`} opacity={Math.min(1, k)}>
				<path d={face} fill={`url(#${id}fl)`} opacity={0.75} />
				{[-1, 1].map((d) => <ellipse key={d} cx={d * w} cy={cy} rx={150} ry={95} fill={`url(#${id}fc)`} />)}
				{/* hatch across the nose bridge, from cheek to cheek */}
				{k > 0.35 && Array.from({length: 9}).map((_, i) => {
					const x0 = -w - 40 + i * ((2 * w + 80) / 8);
					return <line key={i} x1={x0 - 10} y1={cy + 34} x2={x0 + 14} y2={cy - 30} stroke="#b8304a" strokeWidth={9} strokeLinecap="round" opacity={0.75 * Math.min(1, (k - 0.35) * 3)} />;
				})}
			</g>
		</g>
	);
};

/* little steam puffs rising from the top of the head (k > 0.7) */
export const FlushSteam: React.FC<{k?: number; t: number; y: number; ink: string}> = ({k = 0, t, y, ink}) => {
	if (!(k > 0.7)) return null;
	const a = Math.min(1, (k - 0.7) / 0.2);
	return (
		<g opacity={a}>
			{[-1, 0, 1].map((i) => {
				const ph = (t * 0.9 + (i + 1) * 0.33) % 1;
				const x = i * 190 + Math.sin(t * 3 + i) * 18;
				const yy = y - ph * 260;
				const r = 46 + ph * 40;
				return (
					<g key={i} opacity={1 - ph}>
						<path d={`M ${x - r} ${yy} q ${-r * 0.2} ${-r * 0.9} ${r * 0.5} ${-r * 0.9} q ${r * 0.3} ${-r * 0.7} ${r * 0.9} ${-r * 0.2} q ${r * 0.8} ${r * 0.1} ${r * 0.6} ${r * 1.1} Z`}
							fill="#fffaf6" stroke={ink} strokeWidth={9} strokeLinejoin="round" />
					</g>
				);
			})}
		</g>
	);
};
