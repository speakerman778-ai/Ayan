import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {GirlBust} from './AnimeGirl';
import {BoyBust} from './AnimeBoy';

/* eye probe: shock («шок-глаза») and stunned («оцепенение») close-ups on Даша and Тим */
export const EyeProba: React.FC = () => {
	const t = useCurrentFrame() / 30 + 0.6;
	const cell = (x: number, y: number, label: string, node: React.ReactNode, id: string) => (
		<g>
			<clipPath id={id}><rect x={x} y={y} width={540} height={800} /></clipPath>
			<g clipPath={`url(#${id})`}>
				<rect x={x} y={y} width={540} height={800} fill="#f3e6d6" />
				{node}
				<rect x={x} y={y + 730} width={540} height={70} fill="#2b1a10" opacity={0.85} />
				<text x={x + 270} y={y + 778} textAnchor="middle" fontFamily="Roboto Condensed, Arial" fontWeight={700} fontSize={38} fill="#fff">{label}</text>
			</g>
			<rect x={x} y={y} width={540} height={800} fill="none" stroke="#000" strokeWidth={4} />
		</g>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{cell(0, 0, 'Даша — шок', <GirlBust x={270} y={500} s={0.62} expr="panic" t={t} />, 'a')}
				{cell(540, 0, 'Даша — оцепенение', <GirlBust x={810} y={500} s={0.62} expr="stunned" t={t} />, 'b')}
				{cell(0, 800, 'Тим — шок', <BoyBust x={270} y={1300} s={0.66} expr="panic" t={t} />, 'c')}
				{cell(540, 800, 'Тим — оцепенение', <BoyBust x={810} y={1300} s={0.66} expr="stunned" t={t} />, 'd')}
				<rect x={0} y={1600} width={1080} height={320} fill="#111" />
			</svg>
			<Img src={staticFile('love/ref_eyes.jpg')} style={{position: 'absolute', left: 0, top: 1600, width: 1080, height: 320, objectFit: 'contain'}} />
		</AbsoluteFill>
	);
};
