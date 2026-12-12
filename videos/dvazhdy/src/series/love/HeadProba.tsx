import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GirlBust, GirlExpr} from './AnimeGirl';
import {BoyBust, BoyExpr} from './AnimeBoy';
import {HeadStyleCtx} from './HeadV2';
import {AnimeFig, DASHA_FIG, TIM_FIG} from './AnimeFig';
import {CAST, CastId} from './Cast';

/* проба своего стиля голов: слева было, справа стало; внизу эмоции в новом стиле */
const lab = (x: number, y: number, s: string) => (
	<g>
		<rect x={x - 150} y={y - 44} width={300} height={60} rx={14} fill="#2b1a10" opacity={0.85} />
		<text x={x} y={y} textAnchor="middle" fontFamily="Roboto Condensed, Arial" fontWeight={700} fontSize={38} fill="#fff">{s}</text>
	</g>
);
const EX: [GirlExpr & BoyExpr, string][] = [['happy', 'радость'], ['shock', 'удивление'], ['angry', 'злость'], ['sad', 'грусть'], ['shy', 'смущение'], ['tender', 'нежно'], ['scream', 'крик'], ['cocky', 'ухмылка']];
export const HeadProba: React.FC = () => {
	const t = useCurrentFrame() / 30 + 0.6;
	return (
		<AbsoluteFill style={{background: '#efe3d3'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={540} y={0} width={540} height={1100} fill="#f6ecdf" />
				<HeadStyleCtx.Provider value="v1">
					<GirlBust x={270} y={340} s={0.4} expr="calm" t={t} headOnly neckEnd={420} lockLen={560} hairLen={600} />
					<BoyBust x={270} y={830} s={0.42} expr="calm" t={t} headOnly neckEnd={420} />
				</HeadStyleCtx.Provider>
				<HeadStyleCtx.Provider value="v2">
					<GirlBust x={810} y={340} s={0.4} expr="calm" t={t} headOnly neckEnd={420} lockLen={560} hairLen={600} />
					<BoyBust x={810} y={830} s={0.42} expr="calm" t={t} headOnly neckEnd={420} />
				</HeadStyleCtx.Provider>
				{lab(270, 70, 'было')}
				{lab(810, 70, 'стало')}
				<HeadStyleCtx.Provider value="v2">
					{EX.map(([e, l], i) => {
						const ox = (i % 4) * 270 + 135;
						const oy = 1100 + Math.floor(i / 4) * 410;
						return (
							<g key={e}>
								<clipPath id={`hp${i}`}><rect x={ox - 135} y={oy} width={270} height={410} /></clipPath>
								<g clipPath={`url(#hp${i})`}>
									<rect x={ox - 135} y={oy} width={270} height={410} fill={i % 2 ? '#f3e6d6' : '#e9dccb'} />
									{i % 2 ? <BoyBust x={ox} y={oy + 260} s={0.24} expr={e} t={t} headOnly neckEnd={400} />
										: <GirlBust x={ox} y={oy + 260} s={0.24} expr={e} t={t} headOnly neckEnd={400} lockLen={500} />}
								</g>
								<text x={ox} y={oy + 395} textAnchor="middle" fontFamily="Roboto Condensed, Arial" fontWeight={700} fontSize={30} fill="#2b1a10">{l}</text>
							</g>
						);
					})}
				</HeadStyleCtx.Provider>
			</svg>
		</AbsoluteFill>
	);
};

/* в полный рост: тела прежние, меняется только голова; внизу второстепенные герои в новом стиле */
export const HeadProbaFull: React.FC = () => {
	const t = useCurrentFrame() / 30 + 0.6;
	const side: CastId[] = ['teacher', 'momD', 'vika', 'sonya', 'lyova'];
	return (
		<AbsoluteFill style={{background: '#efe3d3'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<rect x={540} y={0} width={540} height={960} fill="#f6ecdf" />
				<rect x={0} y={900} width={1080} height={30} fill="#d8c8b4" />
				<HeadStyleCtx.Provider value="v1">
					<AnimeFig who="girl" x={150} y={890} s={0.17} o={DASHA_FIG} t={t} expr="calm" />
					<AnimeFig who="boy" x={390} y={890} s={0.18} o={TIM_FIG} t={t} expr="calm" />
				</HeadStyleCtx.Provider>
				<HeadStyleCtx.Provider value="v2">
					<AnimeFig who="girl" x={690} y={890} s={0.17} o={DASHA_FIG} t={t} expr="calm" />
					<AnimeFig who="boy" x={930} y={890} s={0.18} o={TIM_FIG} t={t} expr="calm" />
					<rect x={0} y={1840} width={1080} height={30} fill="#d8c8b4" />
					{side.map((id, i) => {
						const c = CAST[id];
						return <AnimeFig key={id} who={c.who} x={120 + i * 210} y={1840} s={0.16 * (c.k ?? 1)} o={c.o} t={t} expr="calm" lk={c.lk} dims={c.dims} />;
					})}
				</HeadStyleCtx.Provider>
				{lab(270, 70, 'было')}
				{lab(810, 70, 'стало')}
			</svg>
		</AbsoluteFill>
	);
};
