import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COND, CondFont} from '../antarctica/Dusk';
import {AnimeFig} from './AnimeFig';
import {CAST} from './Cast';
import {CharLook} from './Looks';
import {FigPos, Side, Vig, reachTo, setDbg, span} from './FigKit';
import {BedBack, BedQuilt, Bedroom47, Kitchen47, LAP, LaptopView, MoonBook, Mug, Omelette, QuiltGrab, ChairBack, Table47} from './Raz47Sets';

import {Corridor47, FileList, PhonePhotos, RoadNight, SecretDesk, SecretRoom, Shards, TallyPage} from './Raz47Sets2';

/* проба «47 раз»: 0 — спальня, 1 — кухня, 2 — ноутбук */
const Sub: React.FC<{a: string; b?: string; c: string; y?: number}> = ({a, b, c, y = 1500}) => (
	<div style={{position: 'absolute', left: 60, right: 60, top: y - 46, textAlign: 'center', fontFamily: COND, fontWeight: 700, fontSize: 76, lineHeight: 1.12, color: c, WebkitTextStroke: '10px #15101c', paintOrder: 'stroke fill'}}>{a} <span style={{color: '#ffd84a'}}>{b}</span></div>
);
const EYEV: CharLook[] = [
	{neat: true, eyes: undefined},
	{neat: true, eyes: 'yan', eyeK: {top: 92, bot: 78, w: 84, lash: 18, iris: 0.92, lashes: 1}},
	{neat: true, eyes: 'yan', eyeK: {top: 78, bot: 80, w: 90, lash: 22, drop: 34, iris: 0.94, lashes: 1}},
	{neat: true, eyes: 'yan', eyeK: {top: 58, bot: 66, w: 96, lash: 22, drop: -14, iris: 0.9, lashes: 2}},
];
export const Raz47Proba: React.FC<{k: number; dbg?: boolean}> = ({k, dbg}) => {
	const t = useCurrentFrame() / 30 + 0.7;
	setDbg(!!dbg);
	const cam = (x: number, y: number, z: number) => `translate(540 960) scale(${z}) translate(${-x} ${-y})`;
	const yk: FigPos = {who: 'boy', x: 350, y: 1912, s: 0.26, t, lean: 0, o: CAST.yuki.o};
	const yn: FigPos = {who: 'girl', x: 740, y: 1822, s: 0.25, t, lean: -5, o: CAST.yuna.o, seed: 2.8};
	void yk;
	return (
		<AbsoluteFill style={{background: '#1a1420'}}>
			<CondFont />
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{k === 0 && <g transform={cam(520, 1010, 1.28)}>
					<Bedroom47 t={t} />
					<BedBack x={390} w={620} y={1330} />
					<Side id="yuki" x={370} y={1800} t={t} expr="shock" look={0.9} tilt={-7} lean={-4} reachL={[-330, 1090]} reachR={[330, 1090]} holdL={{grip: 'fist'}} holdR={{node: span((L) => <QuiltGrab L={L} />), grip: 'fist'}} shadow={false} mouth={0.75} />
					<BedQuilt x={390} w={620} y={1345} bot={1790} />
					<Side id="yuna" x={800} y={1800} t={t} expr="sad" look={-0.7} tilt={-7} lean={-5} mouth={0.35} reachL={[-230, 1130]} reachR={[330, 1500]} holdL={{node: <g transform="translate(0 60)"><MoonBook /></g>, grip: 'palm', w: 56, rot: 6}} />
				</g>}
				{k === 1 && <g transform={cam(560, 1040, 1.24)}>
					<Kitchen47 t={t} />
					<Side id="yuna" x={740} y={1822} t={t} expr="cocky" look={-0.8} tilt={-11} lean={-5} mouth={0.5} reachL={reachTo(yn, -1, [618, 1346])} reachR={[250, 1050]} holdR={{node: <Mug t={t} />, grip: 'cup', w: 44}} />
					<ChairBack x={350} y={1220} />
					<Side id="yuki" x={350} y={1762} sit={1} t={t} expr="blush" flush={0.35} look={0.4} tilt={5} mouth={0.05} reachL={[-330, 1250]} reachR={[330, 1250]} shadow={false} />
					<Table47 y={1406} x={560} w={960}><Omelette x={400} y={1388} /></Table47>
				</g>}
				{k === 2 && <LaptopView over={<g>
					<g opacity={0.42}><AnimeFig who="girl" x={800} y={2160} s={0.4} o={CAST.yuna.o} lk={CAST.yuna.lk} t={t} expr="yandere" look={-0.5} tilt={-9} mouth={0.05} speak={false} /></g>
				</g>}>
					<rect x={LAP.x} y={LAP.y} width={LAP.w} height={LAP.h} fill="#2c3656" />
					<rect x={LAP.x + 60} y={LAP.y} width={200} height={LAP.h} fill="#3a4670" /><rect x={LAP.x + 620} y={LAP.y + 60} width={240} height={500} fill="#222a48" />
					<AnimeFig who="boy" x={430} y={2280} s={0.4} o={CAST.yuki.o} lk={CAST.yuki.lk} t={t} expr="dread" look={0} tilt={4} mouth={0.8} speak />
					<rect x={LAP.x} y={LAP.y} width={LAP.w} height={LAP.h} fill="#28407e" opacity={0.3} />
					<circle cx={LAP.x + 44} cy={LAP.y + 48} r={12} fill="#ff5a5a" /><text x={LAP.x + 68} y={LAP.y + 62} fontFamily={COND} fontWeight={700} fontSize={38} fill="#eaf2ff">ЗАПИСЬ 47</text>
					<rect x={LAP.x + 30} y={LAP.y + LAP.h - 40} width={LAP.w - 60} height={8} rx={4} fill="#8a9cc8" opacity={0.6} /><rect x={LAP.x + 30} y={LAP.y + LAP.h - 40} width={560} height={8} rx={4} fill="#ff5a5a" /><circle cx={LAP.x + 590} cy={LAP.y + LAP.h - 36} r={13} fill="#ff5a5a" />
				</LaptopView>}
				{k === 3 && <g>
					<rect width={1080} height={1920} fill="#e9e2ea" />
					{([['calm', 'обычная'], ['tender', 'нежная'], ['happy', 'смеётся'], ['shock', 'испуг'], ['sad', 'грусть'], ['yandere', 'переклинило']] as const).map(([ex, l], i) => { const ox = (i % 2) * 540, oy = Math.floor(i / 2) * 640; return <g key={ex}>
						<clipPath id={`ey${i}`}><rect x={ox} y={oy} width={540} height={640} /></clipPath>
						<g clipPath={`url(#ey${i})`}><rect x={ox} y={oy} width={540} height={640} fill={i === 5 ? '#4a4878' : (i + Math.floor(i / 2)) % 2 ? '#dfe6f0' : '#f2e8e2'} /><AnimeFig who="girl" x={ox + 270} y={oy + 340 + 3610 * 0.42} s={0.42} o={CAST.yuna.o} lk={CAST.yuna.lk} t={t} expr={ex} speak={false} mouth={0.05} /></g>
						<text x={ox + 270} y={oy + 610} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#fff" stroke="#2a1c28" strokeWidth={9} paintOrder="stroke">{l}</text>
					</g>; })}
				</g>}
				{k === 4 && <g>{EYEV.map((v, i) => (['calm', 'yandere'] as const).map((ex, q) => { const ox = q * 540, oy = i * 480; return <g key={ex + i}>
					<clipPath id={`ev${i}${q}`}><rect x={ox} y={oy} width={540} height={480} /></clipPath>
					<g clipPath={`url(#ev${i}${q})`}><rect x={ox} y={oy} width={540} height={480} fill={q ? '#4a4878' : i % 2 ? '#dfe6f0' : '#f2e8e2'} /><AnimeFig who="girl" x={ox + 270} y={oy + 262 + 3610 * 0.47} s={0.47} o={CAST.yuna.o} lk={{...CAST.yuna.lk, eyeK: undefined, ...v}} t={t} expr={ex} speak={false} mouth={0.05} /></g>
					{q === 0 && <g><circle cx={62} cy={oy + 62} r={42} fill="#2a1c28" /><text x={62} y={oy + 82} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={58} fill="#fff">{i + 1}</text></g>}
				</g>; }))}</g>}
				{k === 5 && <Corridor47 t={t} open={0.3} />}
				{k === 6 && <g transform={cam(560, 960, 1)}><SecretRoom t={t} /><SecretDesk /></g>}
				{k === 7 && <TallyPage k={0.6} />}
				{k === 8 && <g><rect width={1080} height={1920} fill="#5f76a8" /><PhonePhotos p={0.2} t={t} /></g>}
				{k === 9 && <g><RoadNight t={t} k={0.5} /><Shards k={0.4} /></g>}
				{k === 10 && <LaptopView><FileList x={LAP.x} y={LAP.y} w={LAP.w} h={LAP.h} stage="folder" sel={1} cur={[600, 800]} /></LaptopView>}
				{k === 11 && <LaptopView><FileList x={LAP.x} y={LAP.y} w={LAP.w} h={LAP.h} stage="files" sel={1} scroll={39.6} cur={[600, 1100]} /></LaptopView>}
				<Vig c={k === 2 ? '#05060f' : '#2a2038'} k={k === 2 ? 0.7 : 0.34} />
				{dbg && <rect width={1080} height={470} fill="#00ff00" opacity={0.25} />}
			</svg>
			{k === 0 && <Sub a="УЖЕ" b="СОРОК СЕДЬМОЙ РАЗ" c="#ffc6d6" />}
			{k === 1 && <Sub a="УЖЕ НАЧИНАЕШЬ" b="ВЛЮБЛЯТЬСЯ?" c="#ffc6d6" />}
			{k === 2 && <Sub a="НЕ" b="ДОВЕРЯЙ ЕЙ" c="#a8d4ff" y={1660} />}
		</AbsoluteFill>
	);
};
