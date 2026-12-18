import React, {createContext, useContext} from 'react';

// Камера кадра: x/y — смещение (px), z — зум. Слои двигаются с разной глубиной → параллакс.
export type Cam = {x: number; y: number; z: number};
export const CamCtx = createContext<Cam>({x: 0, y: 0, z: 1});

export const W = 1080;
export const H = 1920;

// depth: 0 — бесконечность (не двигается), 1 — плоскость героев, >1 — ближе к зрителю
export const Layer: React.FC<{depth: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth, children, style}) => {
	const cam = useContext(CamCtx);
	const s = 1 + (cam.z - 1) * depth;
	const tx = -cam.x * depth;
	const ty = -cam.y * depth;
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				transformOrigin: '50% 55%',
				transform: `translate(${tx}px, ${ty}px) scale(${s})`,
				...style,
			}}
		>
			{children}
		</div>
	);
};

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
		{children}
	</svg>
);
