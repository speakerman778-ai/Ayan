import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CondFont} from '../antarctica/Dusk';
import {Corridor, Door, Exterior, Gurney, Hall, Shower} from './Sets';

/* preview of the detailed sets: 50 frames each */
export const ProbeB: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const i = Math.floor(f / 50);
	const lt = (f % 50) / 30;
	const body = [
		<Exterior key={0} t={t} door={Math.min(1, lt)} />,
		<Corridor key={1} t={t} flick={1} far={<Gurney x={540} y={1180} s={0.4} />} />,
		<Gurney key={2} x={540} y={1400} s={2.4} />,
		<Shower key={3} t={t} water={1} />,
		<Hall key={4} t={t} dark={0.15} pipe={1} crack={1} />,
		<Hall key={5} t={t} dark={0.15}>
			<Door t={t} fly={Math.min(1, lt * 1.2)} />
		</Hall>,
	][Math.min(5, i)];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{body}
			</svg>
		</AbsoluteFill>
	);
};
