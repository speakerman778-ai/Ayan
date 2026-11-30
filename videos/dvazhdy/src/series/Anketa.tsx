import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Char, OL} from '../cartoon/parts';
import {ShotCtx} from '../lib';
import {Shnurok} from './Shnurok';
import {Cat} from './Keeper';

// «Анкета» — Шнурок, бабушка, кот Пельмень, Галина Петровна, Гоша, тётя Валя.

type F = React.ComponentProps<typeof Char>['face'];
type P = {x: number; y: number; s: number; face?: F; armL?: [number, number]; armR?: [number, number]; talk?: number};
/** общие пропорции «Анкеты»: прямые ноги, руки короче */
const B = {legL: 0, legR: 0, armS: 0.8, legGap: 34} as const;

/** Шнурок в 5 классе: тот же, но ребёнок. */
export const ShnKid: React.FC<P> = (p) => <Shnurok {...B} {...p} legS={0.8} legGap={22} legW={0.82} s={p.s * 0.82} kid />;
/** Шнурок через 8 лет: наушники на шее. */
export const ShnBig: React.FC<P> = (p) => <Shnurok {...B} {...p} acc="phonesNeck" />;
/** Бабушка: платок в горошек, очки, халат в цветочек. */
export const Babushka: React.FC<P & {towel?: boolean}> = ({towel, ...p}) => {
	const t = useCurrentFrame() / 30;
	return (
		<g>
			<Char {...B} {...p} hair="old" hairColor="#c9c4bc" hat="platok" hatColor="#d9483b" glasses jacket="#5f7fb5" skirt="#5f7fb5" pants="#5f7fb5" headS={0.82} bodyS={1.0} headDrop={18} stoop={0.15} />
			<g transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
				{[[-50, -330], [40, -290], [-30, -220], [60, -380], [-60, -150], [30, -150], [0, -260]].map(([dx, dy], i) => (
					<g key={i} transform={`translate(${dx} ${dy})`}>
						{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 9} cy={Math.sin((a * Math.PI) / 180) * 9} r={7} fill="#f4f1ea" />)}
						<circle r={5} fill="#f2c230" />
					</g>
				))}
				{towel && (
					<g transform={`translate(112 ${-380 + Math.sin(t * 9) * 10}) rotate(${-20 + Math.sin(t * 9) * 25})`}>
						<path d="M -20 0 L 30 0 L 40 160 Q 10 176 -14 160 Z" fill="#f4f1ea" stroke={OL} strokeWidth={7} strokeLinejoin="round" />
						<path d="M -16 120 L 38 120 M -15 136 L 39 136" stroke="#d9483b" strokeWidth={6} />
					</g>
				)}
			</g>
		</g>
	);
};
/** Галина Петровна: пучок, очки, синяя кофта, юбка. */
export const GalinaP: React.FC<P> = (p) => <Char {...B} {...p} hair="wife" hairColor="#6b4a32" glasses jacket="#3d6fb5" skirt="#3a4560" pants="#3a4560" headS={0.82} bodyS={1.12} headDrop={18} />;
/** Маленькая Галя (вставка «в детстве»): косички, бант. */
export const GalyaKid: React.FC<P> = (p) => <Char {...B} {...p} legS={0.8} legGap={22} legW={0.82} hair="pigtails" hairColor="#6b4a32" acc="bow" jacket="#8a5a3a" skirt="#8a5a3a" pants="#3a4560" kid headS={0.95} bodyS={0.85} headDrop={10} />;
/** Гоша: кепка козырьком назад, красная олимпийка. */
export const Gosha: React.FC<P> = (p) => <Char {...B} {...p} hair="capback" hairColor="#2b211d" jacket="#d9483b" pants="#2f3340" headS={0.84} bodyS={1.1} headDrop={18} />;
export const GoshaKid: React.FC<P> = (p) => <Char {...B} {...p} legS={0.8} legGap={22} legW={0.82} hair="capback" hairColor="#2b211d" jacket="#d9483b" pants="#2f3340" kid headS={0.95} bodyS={0.85} headDrop={10} />;
/** Тётя Валя: кудри, фиолетовая кофта. */
export const TetyaValya: React.FC<P> = (p) => <Char {...B} {...p} hair="curly" hairColor="#b5652d" jacket="#8a5a9a" skirt="#5a3a6e" pants="#5a3a6e" headS={0.82} bodyS={1.05} headDrop={18} />;
/** Кот Пельмень: рыжий, толстый. */
export const Pelmen: React.FC<{x: number; y: number; s?: number; t: number; look?: number}> = (p) => <Cat {...p} fur="#e8933a" furDark="#c0702a" scarf={false} />;

const Label: React.FC<{x: number; y: number; name: string; role: string}> = ({x, y, name, role}) => (
	<g>
		<text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#3b2a22">{name}</text>
		<text x={x} y={y + 38} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={24} fill="#d9483b">{role}</text>
	</g>
);
export const AnketaSheet: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 1, scatter: 0}}>
			<AbsoluteFill style={{background: '#f4ead6'}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<text x={540} y={90} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill="#3b2a22">«АНКЕТА» · персонажи</text>
					<ShnKid x={170} y={760} s={0.62} face="smile" />
					<ShnKid x={370} y={760} s={0.62} face="sad" />
					<ShnBig x={620} y={760} s={0.55} face="smile" />
					<Label x={400} y={840} name="Шнурок" role="5 класс · через 8 лет" />
					<Babushka x={890} y={760} s={0.55} face="determined" towel />
					<Label x={890} y={840} name="Бабушка" role="ворчит, но любит" />
					<GalinaP x={150} y={1420} s={0.55} face="laugh" />
					<GalyaKid x={320} y={1420} s={0.5} face="sad" />
					<Label x={235} y={1490} name="Галина Петровна" role="учительница · в детстве" />
					<GoshaKid x={560} y={1420} s={0.55} face="laugh" />
					<Gosha x={720} y={1420} s={0.5} face="smile" />
					<Label x={640} y={1490} name="Гоша" role="насмешник" />
					<TetyaValya x={930} y={1420} s={0.5} face="smile" />
					<Label x={930} y={1490} name="Тётя Валя" role="соседка" />
					<Pelmen x={540} y={1840} s={0.6} t={t} />
					<Label x={800} y={1780} name="Кот Пельмень" role="первый зритель" />
				</svg>
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};

/** варианты ног для выбора */
export const AnketaLegs: React.FC = () => {
	const t = useCurrentFrame() / 30;
	const V: {n: string; o: Partial<React.ComponentProps<typeof Char>>}[] = [
		{n: 'А', o: {legGap: 26, legL: 0, legR: 0}},
		{n: 'Б', o: {legGap: 30, legL: 4, legR: 4}},
		{n: 'В', o: {legGap: 34, legL: 0, legR: 0, kid: false}},
		{n: 'Г', o: {legGap: 24, legL: 8, legR: 8}},
		{n: 'Д', o: {legGap: 34, legL: -3, legR: -3}},
		{n: 'Е', o: {legGap: 40, legL: 6, legR: 6}},
	];
	return (
		<ShotCtx.Provider value={{t, dur: 1, scatter: 0}}>
			<AbsoluteFill style={{background: '#f4ead6'}}>
				<svg width={1080} height={1920} viewBox="0 0 1080 1920">
					<text x={540} y={100} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill="#3b2a22">Какие ноги? Выбери букву</text>
					{V.map((v, i) => {
						const x = 190 + (i % 3) * 350;
						const y = 860 + Math.floor(i / 3) * 860;
						return (
							<g key={v.n}>
								<Shnurok x={x - 70} y={y} s={0.62} armS={0.8} {...v.o} face="smile" />
								<g>
									<Char x={x + 90} y={y} s={0.5} hair="old" hairColor="#c9c4bc" hat="platok" hatColor="#d9483b" glasses jacket="#5f7fb5" skirt="#5f7fb5" pants="#5f7fb5" headS={0.82} bodyS={1.0} headDrop={18} armS={0.8} {...v.o} face="smile" />
								</g>
								<circle cx={x} cy={y + 80} r={44} fill="#d9483b" stroke={OL} strokeWidth={6} />
								<text x={x} y={y + 98} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={50} fill="#fff">{v.n}</text>
							</g>
						);
					})}
				</svg>
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
