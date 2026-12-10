import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CondFont} from '../antarctica/Dusk';
import {Boom, NameTag, Phone, VanHelsing, Wheels} from './Wheel';

/* fork C probe: wheels 0–150, phone 150–210 (msg at 9.76 => shifted), VH + booms 210–300 */
export const ProbeC: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	let body: React.ReactNode;
	if (f < 150) body = <Wheels t={t} lt={t} />;
	else if (f < 210) body = <Phone t={9.5 + (f - 150) / 30} lt={(f - 150) / 30} />;
	else {
		const lt = (f - 210) / 30;
		body = (
			<g>
				<rect width={1080} height={1920} fill="#2a3036" />
				<rect y={1600} width={1080} height={320} fill="#4a5250" />
				<VanHelsing x={540} y={1600} t={t} swing={Math.max(0, Math.sin(lt * 2))} look={-0.5} s={0.9} />
				<Boom t={lt} at={0.3} x={540} y={420} text="БАМ!" c="#fa625b" />
				<NameTag t={lt} at={0} name="ВАН ХЕЛЬСИНГ" sub="охотник на вампиров · спаситель" c="#7ab8ff" />
			</g>
		);
	}
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{body}
			</svg>
		</AbsoluteFill>
	);
};
