import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {loadFonts} from './fonts';
import {CamCtx, Svg, Layer} from './world/camera';
import {Sky} from './world/Sky';
import {City} from './world/City';
import {Street} from './world/Street';
import {Atmosphere, FrontSnow, Vignette} from './world/Atmos';
import {Person} from './chars/Person';
import {Subtitle, TitleCard} from './ui/Overlays';

loadFonts();

// Пробный кадр: улица под фонарём, Тёма с двумя какао, Ника.
export const Preview: React.FC = () => {
	const f = useCurrentFrame();
	const cam = {x: Math.sin(f / 90) * 8, y: 0, z: 1.02 + f * 0.0004};
	return (
		<AbsoluteFill style={{background: '#0F172A'}}>
			<CamCtx.Provider value={cam}>
				<Sky />
				<City />
				<Atmosphere />
				<Street />
				<Layer depth={1}>
					<Svg>
						<Person who="tema" x={420} y={1450} scale={0.88} look={0.5} expr="shy" mouth={0.45} talking={1} pose="cups" props={{cups: true}} seed={1} />
						<Person who="nika" x={730} y={1450} scale={0.88} look={-0.55} expr="soft" pose="down" seed={2} />
					</Svg>
				</Layer>
				<FrontSnow />
			</CamCtx.Provider>
			<Vignette />
			<TitleCard title="Семь зефирок" sub="Под фонарём · серия 1" from={0} to={300} />
			<Subtitle who="tema" text="Нет! То есть… да. Он хороший слушатель." from={-20} to={300} />
		</AbsoluteFill>
	);
};
