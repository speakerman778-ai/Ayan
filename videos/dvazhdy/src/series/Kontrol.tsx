import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Char, OL} from '../cartoon/parts';
import {ShotCtx} from '../lib';

// «Контроль» — мультик про район Теплоконтроль и группировку Тяп-ляп. Character sheet.

type F = React.ComponentProps<typeof Char>['face'];
type P = {x: number; y: number; s: number; face?: F; armL?: [number, number]; armR?: [number, number]; talk?: number; bruise?: boolean; steam?: boolean};
const LEATHER = '#2b2420';
const LEATHER2 = '#3a2c24';
export const Damir: React.FC<P> = (p) => (
	<g>
		<Char {...p} hair="buzz" hairColor="#2b211d" hat="ushanka" hatColor="#3f3833" fringe="#2b211d" chin jacket={LEATHER} leather tough pants="#2f3340" headS={0.84} bodyS={1.08} headDrop={18} />
		{p.steam && <Steam x={p.x} y={p.y} s={p.s} seed={1} />}
	</g>
);
export const Sery: React.FC<P> = (p) => (
	<g>
		<Char {...p} hair="buzz" hairColor="#a0522d" hat="ushanka" hatColor="#5b5650" fringe="#b5652d" noseType="snub" gap faceW={1.06} skinTone="#f3d3b5" freckles jacket={LEATHER2} leather tough scar="cheek" pants="#3d4a66" headS={0.84} bodyS={1.1} headDrop={18} />
	</g>
);
/** Бек — главный: старше, выше, без шапки, шрам на брови, длинная кожанка. */
export const Bek: React.FC<P> = (p) => <Char {...p} hair="buzz" hairColor="#1b1410" jacket="#1b1715" leather tough stubble scar="brow" noseType="hook" faceW={1.08} skinTone="#e6b089" pants="#1d2233" headS={0.8} bodyS={1.24} headDrop={18} />;
/** Арман — из Заречья: вязаная шапка, синий пуховик, полосатый шарф. */
export const Arman: React.FC<P> = (p) => (
	<Char {...p} hair="beanie" hairColor="#3d6fb5" jacket="#4a5f86" tough scar="nose" noseType="big" earS={1.25} faceW={0.94} mole={[-60, 40]} skinTone="#e8b48c" pants="#2f3340" headS={0.84} bodyS={1.08} headDrop={18} />
);
export const MomK: React.FC<P> = (p) => <Char {...p} hair="wife" hairColor="#3b2a22" tough jacket="#8a5a9a" pants="#3a4560" skirt="#3a4560" headS={0.82} bodyS={1.1} headDrop={18} />;
export const Sister: React.FC<P> = (p) => <Char {...p} hair="pigtails" hairColor="#2b211d" tough jacket="#e8a93a" pants="#d9483b" skirt="#d9483b" headS={0.9} bodyS={0.8} headDrop={14} />;

const Label: React.FC<{x: number; y: number; name: string; role: string}> = ({x, y, name, role}) => (
	<g>
		<text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#f4f1ea">{name}</text>
		<text x={x} y={y + 38} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={24} fill="#e8a93a">{role}</text>
	</g>
);
export const KontrolSheet: React.FC = () => (
	<ShotCtx.Provider value={{t: 1.3, dur: 1, scatter: 0}}>
		<AbsoluteFill style={{background: '#1d2236'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<text x={540} y={90} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#f4f1ea">«ТЕПЛОКОНТРОЛЬ» · персонажи</text>
				<Damir x={200} y={820} s={0.7} face="determined" />
				<Damir x={470} y={820} s={0.55} face="wince" />
				<Damir x={700} y={820} s={0.55} face="determined" />
				<Damir x={920} y={820} s={0.55} face="determined" bruise />
				<Label x={560} y={900} name="Дамир «Кремень»" role="главный герой · скорлупа · 14 лет" />
				<Bek x={170} y={1530} s={0.6} face="neutral" />
				<Label x={170} y={1580} name="Бек" role="главный" />
				<Sery x={420} y={1530} s={0.6} face="smile" />
				<Label x={420} y={1580} name="Серый" role="из Тяп-ляпа" />
				<Arman x={660} y={1530} s={0.6} face="sad" />
				<Label x={660} y={1580} name="Арман" role="Заречье" />
				<MomK x={880} y={1530} s={0.5} face="sad" />
				<Sister x={1000} y={1530} s={0.45} face="neutral" />
				<Label x={930} y={1580} name="Мама и сестра" role="дома" />
				{Array.from({length: 6}).map((_, i) => <TyapKid key={i} k={i} x={100 + i * 176} y={1900} s={0.3} face="determined" />)}
			</svg>
		</AbsoluteFill>
	</ShotCtx.Provider>
);

/** breath steam in the cold — drifts up from the mouth */
export const Steam: React.FC<{x: number; y: number; s: number; seed?: number}> = ({x, y, s, seed = 0}) => {
	const t = useCurrentFrame() / 30 + seed * 1.37;
	const ph = (t % 2.6) / 2.6;
	if (ph > 0.55) return null;
	const k = ph / 0.55;
	return (
		<g opacity={0.55 * (1 - k)}>
			{[0, 1, 2].map((i) => (
				<circle key={i} cx={x + (20 + i * 22 + k * 50) * s} cy={y - (640 + k * 60 + i * 10) * s} r={(16 + i * 6 + k * 20) * s} fill="#ffffff" />
			))}
		</g>
	);
};
const SKINS = ['#f6c9a0', '#eab48a', '#f3d3b5', '#d9a27a', '#f0be96', '#e2ad86'];
const HAIRS = ['#2b211d', '#5a3a24', '#b5652d', '#1b1410', '#7a5a3a', '#d9b06a'];
const NOSES = [undefined, 'hook', 'big', 'flat', 'long', 'snub'] as const;
const USH = ['#3f3833', '#5b5650', '#4a3a30', '#2e2a28', '#6b5a48'];
const LTH = ['#2b2420', '#3a2c24', '#1b1715', '#33261e', '#241c18'];
/** face variety: every index gets its own combination */
const look = (k: number) => ({
	skinTone: SKINS[k % 6],
	faceW: [1, 0.92, 1.08, 0.96, 1.12, 0.9, 1.04][k % 7],
	noseType: NOSES[(k * 5 + 1) % 6],
	earS: [1, 1.2, 0.85, 1.1, 1.3, 0.9][(k * 7) % 6],
	mole: k % 5 === 2 ? ([-58, 44] as [number, number]) : k % 7 === 4 ? ([62, -40] as [number, number]) : undefined,
	unibrow: k % 6 === 3,
	chin: k % 4 === 1,
	gap: k % 7 === 5,
	freckles: k % 5 === 0,
	stubble: k % 6 === 4,
});
export const TyapKid: React.FC<P & {k: number}> = ({k, ...p}) => (
	<g>
		<Char {...p} {...look(k)} hair="buzz" hairColor="#2b211d" hat="ushanka" hatColor={USH[k % 5]} fringe={HAIRS[(k * 3) % 6]} jacket={LTH[(k * 3) % 5]} leather tough scar={k % 4 === 1 ? 'cheek' : k % 5 === 3 ? 'nose' : undefined} pants={['#2f3340', '#3a3f4a', '#2b2f3a'][k % 3]} headS={0.8 + (k % 4) * 0.025} bodyS={1.02 + (k % 3) * 0.05} headDrop={18} />
		{p.steam && <Steam x={p.x} y={p.y} s={p.s} seed={k + 3} />}
	</g>
);
const PUF = ['#4a5f86', '#6b3a3a', '#3f5a48', '#5a4a6e', '#7a5a3a'];
const BEAN = ['#d9483b', '#2f4f86', '#e8a93a', '#3f3833', '#5f9e55'];
export const ZarKid: React.FC<P & {k: number}> = ({k, ...p}) => (
	<g>
		<Char {...p} {...look(k + 11)} hair="beanie" hairColor={BEAN[k % 5]} jacket={PUF[(k * 2) % 5]} tough scar={k % 4 === 2 ? 'brow' : undefined} pants="#2f3340" headS={0.8 + (k % 4) * 0.025} bodyS={1.02 + (k % 3) * 0.05} headDrop={18} />
		{p.steam && <Steam x={p.x} y={p.y} s={p.s} seed={k + 17} />}
	</g>
);

// ---------------------------------------------------------------- серия 2 «Свидетель»
/** Участковый: шинель серо-синяя, ушанка со звездой, усы, усталое лицо. */
export const Uchastkovy: React.FC<P> = (p) => (
	<g>
		<Char {...p} hair="boss" hairColor="#7a7570" hat="ushanka" hatColor="#4a4f58" cockade mustache stubble noseType="big" faceW={1.1} earS={1.1} skinTone="#eab48a" jacket="#5f6b7d" longSleeves pants="#2f3542" headS={0.8} bodyS={1.2} headDrop={18} />
		{p.steam && <Steam x={p.x} y={p.y} s={p.s} seed={5} />}
	</g>
);
/** Арман после моста: бинт на голове, синяк. */
export const ArmanHurt: React.FC<P> = (p) => (
	<Char {...p} hair="buzz" hairColor="#2b211d" bandage bruise jacket="#7d93a8" scar="nose" noseType="big" earS={1.25} faceW={0.94} mole={[-60, 40]} skinTone="#e8b48c" pants="#7d93a8" headS={0.84} bodyS={1.08} headDrop={18} />
);
/** Тимур — младший брат Армана, 8 лет: красная шапка, тот же нос и уши. */
export const Timur: React.FC<P> = (p) => <Char {...p} hair="beanie" hairColor="#d9483b" jacket="#4a5f86" noseType="big" earS={1.25} faceW={0.94} skinTone="#e8b48c" pants="#2f3340" kid headS={0.95} bodyS={0.85} headDrop={10} />;

export const Kontrol2Sheet: React.FC = () => (
	<ShotCtx.Provider value={{t: 1.3, dur: 1, scatter: 0}}>
		<AbsoluteFill style={{background: '#1d2236'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<text x={540} y={90} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#f4f1ea">ТЕПЛОКОНТРОЛЬ · 2 · новые лица</text>
				<Uchastkovy x={190} y={800} s={0.62} face="neutral" />
				<Uchastkovy x={450} y={800} s={0.5} face="determined" />
				<Label x={320} y={880} name="Участковый" role="милиция · спрашивает про мост" />
				<ArmanHurt x={730} y={800} s={0.55} face="smile" />
				<ArmanHurt x={940} y={800} s={0.5} face="sad" />
				<Label x={835} y={880} name="Арман" role="в больнице · не сдал" />
				<Timur x={190} y={1500} s={0.6} face="neutral" />
				<Label x={190} y={1570} name="Тимур" role="младший брат Армана" />
				<Damir x={470} y={1500} s={0.5} face="sad" bruise />
				<Damir x={690} y={1500} s={0.5} face="shock" bruise />
				<Label x={580} y={1570} name="Дамир «Кремень»" role="после моста" />
				<Bek x={920} y={1500} s={0.5} face="determined" />
				<Label x={920} y={1570} name="Бек" role="«откроет рот —…»" />
			</svg>
		</AbsoluteFill>
	</ShotCtx.Provider>
);
