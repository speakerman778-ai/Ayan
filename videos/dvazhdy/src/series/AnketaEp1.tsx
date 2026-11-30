import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {ShotCtx, hash} from '../lib';
import {C, Char, OL, NameTag} from '../cartoon/parts';
import type {Hair} from '../cartoon/parts';
import {SideChar, ShnurokSide} from '../cartoon/SideChar';
import {KaraokeLine, Word} from '../subs/Karaoke';
import {Pill} from './FlatStyleDemo';
import {RBox, Box, mat, M, Room, Window, Snow, Bed, Rug, Desk, Shelf, Picture, Pendant} from './Style3D';
import {Sanya, SanyaSide, Mom as MomFront} from './Stena';
import {Damir, Sery, Bek, Arman, MomK, Sister, TyapKid, ZarKid, Uchastkovy, ArmanHurt, Timur} from './Kontrol';
import {ShnKid, ShnBig, Babushka, GalinaP, GalyaKid, Gosha, GoshaKid, TetyaValya, Pelmen} from './Anketa';
import rawWords from '../../public/shnurok/anketa01-words.json';
import envRaw from '../../public/shnurok/anketa01-env.json';

// «Анкета», серия 1 — 3D world + flat 2D heroes, cinema look.

const FPS = 30;
const VW = 1080;
const VH = 1920;
const O = OL;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => Easing.inOut(Easing.cubic)(clamp01(v));
const back = (v: number) => Easing.out(Easing.back(1.8))(clamp01(v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type V3 = [number, number, number];
const lv = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------------------------------------------------------- words / captions
const WORDS: Word[] = rawWords as Word[];
export const ANKETA01_DURATION = Math.ceil((WORDS[WORDS.length - 1]?.end ?? 90) + 3.2);
const CAPTIONS: Word[][] = (() => {
	const caps: Word[][] = [];
	let cur: Word[] = [];
	WORDS.forEach((w, i) => {
		const prev = cur[cur.length - 1];
		const gap = prev ? w.start - prev.end : 0;
		const end = prev && /[.!?:]»?$/.test(prev.text);
		if (cur.length && (cur.length >= 5 || end || gap > 0.6)) {
			caps.push(cur);
			cur = [];
		}
		cur.push(w);
		if (i === WORDS.length - 1) caps.push(cur);
	});
	return caps.map((c) => c.map((w, i) => (i < c.length - 1 ? {...w, end: c[i + 1].start} : w)));
})();
const norm = (s: string) => s.replace(/[^\p{L}\p{N}-]/gu, '').toLowerCase();
const idx = (w: string, from = 0) => WORDS.findIndex((x, k) => k >= from && norm(x.text) === w);
const T = (w: string, from = 0) => {
	const i = idx(w, from);
	return i >= 0 ? WORDS[i].start : 0;
};

// ---------------------------------------------------------------- lip sync
type Who = 'kir' | 'coach' | 'team' | 'scout' | 'marco' | 'lm' | 'doc' | 'rm' | 'shn' | 'dan' | 'max' | 'str' | 'dam' | 'sery' | 'bek' | 'mom' | 'uch' | 'sis' | 'gal' | 'gosha' | 'bab';
// «Милиция!», «Кремень…», «Армана увезли…», «уазик», «Кто бил…», «Твой друг…», «Твой Арман…», «Не ходи…»
const QUOTE_WHO: (Who | null)[] = [null, 'gal', 'gosha', 'bab', 'bab', 'bab', null, null, null, null, null, null];
const SPEAK: {who: Who; start: number; end: number}[] = (() => {
	const out: {who: Who; start: number; end: number}[] = [];
	let q = -1;
	let st = 0;
	let depth = 0;
	WORDS.forEach((w) => {
		for (const ch of w.text) {
			if (ch === '«') {
				if (depth === 0) {
					q++;
					st = w.start;
				}
				depth++;
			}
			if (ch === '»') {
				depth = Math.max(0, depth - 1);
				if (depth === 0) {
					const who = QUOTE_WHO[q];
					if (who) out.push({who, start: st, end: w.end});
				}
			}
		}
	});
	return out;
})();
const ENV = envRaw as number[];
const AbsCtx = React.createContext(0);
const talkAt = (who: Who, abs: number) => {
	const seg = SPEAK.find((sg) => sg.who === who && abs >= sg.start - 0.03 && abs <= sg.end + 0.05);
	if (!seg) return 0;
	return clamp01(((ENV[Math.round(abs * FPS)] ?? 0) - 0.12) * 1.5);
};
const useTalk = (who?: Who) => {
	const abs = React.useContext(AbsCtx);
	return who ? talkAt(who, abs) : 0;
};
const speakFocus = (abs: number) => {
	let best: {who: Who; f: number} | null = null;
	for (const sg of SPEAK) {
		const f = Math.min(ease((abs - (sg.start - 0.45)) / 0.45), 1 - ease((abs - (sg.end + 0.25)) / 0.5));
		if (f > 0 && (!best || f > best.f)) best = {who: sg.who, f};
	}
	return best;
};

// ---------------------------------------------------------------- camera + projection
type Cam = {pos: V3; look: V3; fov: number};
const makeCam = (c: Cam) => {
	const cam = new THREE.PerspectiveCamera(c.fov, VW / VH, 0.1, 300);
	cam.position.set(...c.pos);
	cam.lookAt(new THREE.Vector3(...c.look));
	cam.updateMatrixWorld();
	cam.updateProjectionMatrix();
	return cam;
};
const proj = (cam: THREE.PerspectiveCamera, p: V3) => {
	const v = new THREE.Vector3(...p).project(cam);
	return [(v.x * 0.5 + 0.5) * VW, (-v.y * 0.5 + 0.5) * VH, v.z] as const;
};
const CamRig: React.FC<{c: Cam}> = ({c}) => {
	const {camera} = useThree();
	camera.position.set(...c.pos);
	camera.lookAt(new THREE.Vector3(...c.look));
	(camera as THREE.PerspectiveCamera).fov = c.fov;
	camera.updateProjectionMatrix();
	return null;
};
const CamCtx = React.createContext<THREE.PerspectiveCamera>(makeCam({pos: [0, 1.5, 5], look: [0, 1, 0], fov: 50}));

// ---------------------------------------------------------------- 2D on 3D helpers
const PX_PER_M = 640 / 1.75;
/** A flat character standing at world (x, z). h = body height factor (1 = adult 1.75 m). lift = y offset in metres (negative = sit/sink). */
const At: React.FC<{x: number; z: number; h?: number; lift?: number; lie?: number; shadow?: boolean; children: (sx: number, sy: number, s: number) => React.ReactNode}> = ({x, z, h = 1, lift = 0, lie = 0, shadow = true, children}) => {
	const cam = React.useContext(CamCtx);
	const [gx, gy, d] = proj(cam, [x, 0, z]);
	if (d > 1) return null;
	const [fx, fy] = proj(cam, [x, lift, z]);
	const [, hy] = proj(cam, [x, lift + 1, z]);
	const ppm = fy - hy;
	const s = (ppm / PX_PER_M) * h;
	return (
		<g>
			{shadow && <ellipse cx={gx} cy={gy} rx={0.34 * ppm * h + lie * 0.5 * ppm} ry={0.07 * ppm} fill="#2a2018" opacity={0.3} />}
			<g transform={lie ? `rotate(${-82 * lie} ${fx} ${fy})` : undefined}>{children(fx, fy, s)}</g>
		</g>
	);
};
/** Flat polygon from world points (used for bench planks / seat backs in front of 2D heroes). */
const Quad: React.FC<{pts: V3[]; fill: string; sw?: number}> = ({pts, fill, sw = 5}) => {
	const cam = React.useContext(CamCtx);
	const p = pts.map((q) => proj(cam, q));
	return <path d={`M ${p.map((q) => `${q[0]} ${q[1]}`).join(' L ')} Z`} fill={fill} stroke={O} strokeWidth={sw} strokeLinejoin="round" />;
};
const Pin: React.FC<{p: V3; children: (x: number, y: number, ppm: number) => React.ReactNode}> = ({p, children}) => {
	const cam = React.useContext(CamCtx);
	const [x, y, d] = proj(cam, p);
	const [, y2] = proj(cam, [p[0], p[1] + 1, p[2]]);
	if (d > 1) return null;
	return <>{children(x, y, y - y2)}</>;
};

// ---------------------------------------------------------------- heroes
const KIT = '#d9483b';
const KIT2 = '#3d6fb5';
type CP = {x: number; y: number; s: number; dir?: 1 | -1; face?: React.ComponentProps<typeof SideChar>['face']; walk?: number; armFront?: [number, number]; phase?: number; kick?: number; crouch?: number; talk?: number; look?: number; speed?: number};
const ShnKit: React.FC<CP> = (p) => <SideChar {...p} hair="lyokha" hairColor="#7a4a2a" freckles jacket={KIT} pants="#f4f1ea" shoes="#2b2b2b" />;
const ShnHood: React.FC<CP> = (p) => <ShnurokSide {...p} />;
const Kir: React.FC<CP> = (p) => <SideChar {...p} frontHair="quiff" hairColor="#e0b04a" jacket={KIT} pants="#f4f1ea" shoes="#2b2b2b" talk={useTalk('kir')} phase={0.7} />;
const Mate: React.FC<CP & {k: number; kit?: string}> = ({k, kit = KIT, ...p}) => {
	const hairs: Hair[] = ['buzz', 'curly', 'crew', 'shaggy', 'sweep', 'guy'];
	const cols = ['#2b211d', '#7a4a2a', '#c98c55', '#3b2a22', '#e0b04a', '#5a3a22'];
	return <SideChar {...p} frontHair={hairs[k % 6]} hairColor={cols[(k * 3 + 1) % 6]} jacket={kit} pants={kit === KIT ? '#f4f1ea' : '#22325a'} shoes="#2b2b2b" talk={useTalk(kit === KIT ? 'team' : undefined)} phase={k * 0.9} />;
};
const Coach: React.FC<CP> = (p) => <SideChar {...p} frontHair="boss" hairColor="#9a9a9a" mustache jacket="#2f4f86" pants="#2f4f86" shoes="#f4f1ea" talk={useTalk('coach')} phase={2.2} />;
const Whistle: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M 0 -380 L 10 -300" stroke="#e8e8e8" strokeWidth={5} />
		<rect x={0} y={-305} width={34} height={20} rx={8} fill="#c9ced6" stroke={O} strokeWidth={4} />
	</g>
);
const Carrot: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 20}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<path d="M -26 -40 Q 0 -52 26 -40 L 4 70 Q 0 78 -4 70 Z" fill="#f08a24" stroke={O} strokeWidth={6} strokeLinejoin="round" />
		<path d="M -10 -20 L 4 -18 M -14 8 L 0 10 M -6 34 L 6 36" stroke="#c9661a" strokeWidth={4} />
		<path d="M -6 -44 Q -26 -90 -14 -96 Q 0 -70 0 -48 Q 4 -84 18 -92 Q 22 -64 6 -44 Z" fill="#5f9e55" stroke={O} strokeWidth={5} strokeLinejoin="round" />
	</g>
);
const Big: React.FC<{text: string; t: number; at: number; y?: number; size?: number; color?: string; out?: number}> = ({text, t, at, y = 700, size = 220, color = '#fff', out = 1e9}) =>
	t < at || t > out ? null : (
		<g transform={`translate(540 ${y}) scale(${back((t - at) / 0.3)})`}>
			<text textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} fill={color} stroke={O} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">
				{text}
			</text>
		</g>
	);

// ---------------------------------------------------------------- 3D sets
const G1 = mat('#5f9e55');
const G2 = mat('#6dab62');
const GOUT = mat('#4f8a47');
const LINE = mat('#f4f1ea');
const SEAT = mat('#c94b3e');
const SEAT2 = mat('#e8a93a');
const CONC = mat('#b9b2a6');
const DARK = mat('#2b2b33');
const NET = new THREE.MeshBasicMaterial({color: '#ffffff', wireframe: true, transparent: true, opacity: 0.45});
const GLASS = new THREE.MeshStandardMaterial({color: '#bfe0ff', transparent: true, opacity: 0.35, roughness: 0.2});
const BEAM = new THREE.MeshBasicMaterial({color: '#fff3c4', transparent: true, opacity: 0.12, depthWrite: false});
const LAMP = mat('#fff7d6', {emissive: '#ffe9a8', emissiveIntensity: 2});
const SHIRTS = ['#d9483b', '#3d6fb5', '#e8a93a', '#f4f1ea', '#5f9e55', '#8a5a9a', '#f2c230'].map((c) => mat(c));
const SKIN = mat('#f2c9a0');

let ballTex: THREE.CanvasTexture | null = null;
const getBallTex = () => {
	if (ballTex) return ballTex;
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = 128;
	const g = c.getContext('2d')!;
	g.fillStyle = '#fafafa';
	g.fillRect(0, 0, 256, 128);
	g.fillStyle = '#222';
	for (let i = 0; i < 10; i++) {
		const x = (i * 53) % 256;
		const y = 20 + ((i * 37) % 90);
		g.beginPath();
		for (let k = 0; k < 5; k++) {
			const a = (k / 5) * Math.PI * 2;
			g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
		}
		g.fill();
	}
	ballTex = new THREE.CanvasTexture(c);
	return ballTex;
};
const Ball: React.FC<{p: V3; spin?: number}> = ({p, spin = 0}) => {
	const m = React.useMemo(() => new THREE.MeshStandardMaterial({map: getBallTex(), roughness: 0.6}), []);
	return (
		<mesh position={p} rotation={[spin, spin * 0.6, 0]} material={m} castShadow>
			<sphereGeometry args={[0.13, 32, 20]} />
		</mesh>
	);
};

const Goal: React.FC<{x: number; dir: 1 | -1}> = ({x, dir}) => (
	<group position={[x, 0, 0]}>
		{[-3, 3].map((z) => (
			<mesh key={z} position={[0, 1.1, z]} material={LINE} castShadow>
				<cylinderGeometry args={[0.07, 0.07, 2.2, 12]} />
			</mesh>
		))}
		<mesh position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={LINE} castShadow>
			<cylinderGeometry args={[0.07, 0.07, 6.14, 12]} />
		</mesh>
		<mesh position={[dir * 0.8, 1.1, 0]} material={NET}>
			<boxGeometry args={[1.6, 2.2, 6, 6, 8, 20]} />
		</mesh>
	</group>
);

const Crowd: React.FC<{t: number; hype: number}> = ({t, hype}) => (
	<group>
		{Array.from({length: 7}).map((_, r) =>
			Array.from({length: 34}).map((_, c) => {
				const i = r * 34 + c;
				if (hash(i + 5) < 0.12) return null;
				const x = -25 + c * 1.5 + (hash(i) - 0.5) * 0.4;
				const y = 1.3 + r * 0.9;
				const z = -16 - r * 1.2;
				const j = Math.max(0, Math.sin(t * (6 + hash(i) * 4) + i)) * 0.25 * hype;
				return (
					<group key={i} position={[x, y + j, z]}>
						<mesh position={[0, 0.3, 0]} material={SHIRTS[i % SHIRTS.length]}>
							<capsuleGeometry args={[0.22, 0.35, 4, 8]} />
						</mesh>
						<mesh position={[0, 0.82, 0]} material={SKIN}>
							<sphereGeometry args={[0.18, 12, 10]} />
						</mesh>
					</group>
				);
			}),
		)}
	</group>
);

const Stands: React.FC<{t: number; crowd: number; hype: number}> = ({t, crowd, hype}) => (
	<group>
		{Array.from({length: 7}).map((_, r) => (
			<group key={r}>
				<Box size={[54, 0.9 * (r + 1), 1.2]} pos={[0, 0.45 * (r + 1), -16 - r * 1.2]} m={CONC} />
				<Box size={[54, 0.12, 0.5]} pos={[0, 0.9 * (r + 1) + 0.06, -15.8 - r * 1.2]} m={r % 2 ? SEAT : SEAT2} />
			</group>
		))}
		{/* roof */}
		<Box size={[56, 0.3, 10]} pos={[0, 9.8, -20]} m={mat('#ece7dc')} />
		{[-26, -9, 9, 26].map((x) => (
			<Box key={x} size={[0.4, 9.8, 0.4]} pos={[x, 4.9, -24.5]} m={CONC} />
		))}
		{crowd > 0 && <Crowd t={t} hype={hype} />}
		{/* flags on the roof */}
		{crowd > 0 &&
			[-20, -12, -4, 4, 12, 20].map((x, i) => (
				<group key={x} position={[x, 10, -15.5]}>
					<Box size={[0.08, 2.2, 0.08]} pos={[0, 1.1, 0]} m={CONC} />
					<mesh position={[0.6, 1.8, 0]} rotation={[0, Math.sin(t * 3 + i) * 0.4, 0]} material={i % 2 ? SHIRTS[0] : SHIRTS[1]}>
						<boxGeometry args={[1.2, 0.7, 0.04]} />
					</mesh>
				</group>
			))}
		{/* scoreboard */}
		<RBox size={[9, 3.2, 0.5]} pos={[0, 13.5, -22]} m={DARK} r={0.2} />
		<Box size={[0.4, 4, 0.4]} pos={[-3, 10.8, -22.2]} m={DARK} />
		<Box size={[0.4, 4, 0.4]} pos={[3, 10.8, -22.2]} m={DARK} />
	</group>
);

const Field: React.FC<{t: number; night: number; crowd: number; hype?: number; lamp?: number; skyCol?: string}> = ({t, night, crowd, hype = 0, lamp = 0, skyCol}) => {
	const day = 1 - night;
	const sky = skyCol ? new THREE.Color(skyCol) : new THREE.Color('#9fd0f2').lerp(new THREE.Color('#141d38'), night);
	return (
		<>
			<color attach="background" args={[sky]} />
			<fog attach="fog" args={[sky, 40, 110]} />
			<ambientLight intensity={0.35 + 0.35 * day} color={night > 0.5 ? '#8fa6d8' : '#fff4e2'} />
			<hemisphereLight args={['#dfefff', '#4f7a40', 0.25 + 0.45 * day]} />
			<directionalLight position={[-18, 30, 20]} intensity={1.6 * day + 0.12} color={night > 0.5 ? '#9ab8ff' : '#fff1d8'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
			{/* ground */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={GOUT} receiveShadow>
				<planeGeometry args={[200, 200]} />
			</mesh>
			{Array.from({length: 18}).map((_, i) => (
				<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-22.5 + i * 2.5 + 1.25, 0, 0]} material={i % 2 ? G1 : G2} receiveShadow>
					<planeGeometry args={[2.5, 28]} />
				</mesh>
			))}
			{/* lines */}
			{[
				[[42, 0.02, 0.12], [0, 0.01, 12]],
				[[42, 0.02, 0.12], [0, 0.01, -12]],
				[[0.12, 0.02, 24], [21, 0.01, 0]],
				[[0.12, 0.02, 24], [-21, 0.01, 0]],
				[[0.12, 0.02, 24], [0, 0.01, 0]],
				[[0.12, 0.02, 12], [15.5, 0.01, 0]],
				[[5.5, 0.02, 0.12], [18.25, 0.01, 6]],
				[[5.5, 0.02, 0.12], [18.25, 0.01, -6]],
				[[0.12, 0.02, 12], [-15.5, 0.01, 0]],
				[[5.5, 0.02, 0.12], [-18.25, 0.01, 6]],
				[[5.5, 0.02, 0.12], [-18.25, 0.01, -6]],
			].map(([sz, p], i) => (
				<Box key={i} size={sz as V3} pos={p as V3} m={LINE} />
			))}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={LINE}>
				<ringGeometry args={[3.0, 3.12, 64]} />
			</mesh>
			<Goal x={21} dir={1} />
			<Goal x={-21} dir={-1} />
			{/* corner flags */}
			{[[21, 12], [21, -12], [-21, 12], [-21, -12]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]}>
					<Box size={[0.05, 1.5, 0.05]} pos={[0, 0.75, 0]} m={LINE} />
					<mesh position={[0.25, 1.35, 0]} rotation={[0, Math.sin(t * 4 + i) * 0.5, 0]} material={SHIRTS[2]}>
						<boxGeometry args={[0.5, 0.3, 0.02]} />
					</mesh>
				</group>
			))}
			{/* ad boards */}
			{Array.from({length: 12}).map((_, i) => (
				<RBox key={i} size={[3.9, 0.9, 0.15]} pos={[-23.4 + i * 4.25, 0.45, -13.6]} m={SHIRTS[(i * 3) % SHIRTS.length]} r={0.05} />
			))}
			<Stands t={t} crowd={crowd} hype={hype} />
			{/* trees behind the goals */}
			{Array.from({length: 10}).map((_, i) => {
				const x = i % 2 ? 29 + hash(i) * 4 : -29 - hash(i) * 4;
				const z = -12 + (i >> 1) * 6;
				return (
					<group key={i} position={[x, 0, z]}>
						<Box size={[0.4, 2.4, 0.4]} pos={[0, 1.2, 0]} m={M.wood} />
						<mesh position={[0, 3.4, 0]} material={i % 3 ? M.green : M.green2} castShadow>
							<sphereGeometry args={[1.7 + hash(i + 2) * 0.6, 16, 12]} />
						</mesh>
					</group>
				);
			})}
			{/* the lonely lamp post */}
			<group position={[17, 0, -9.5]}>
				<mesh position={[0, 4.5, 0]} material={DARK} castShadow>
					<cylinderGeometry args={[0.12, 0.18, 9, 10]} />
				</mesh>
				<RBox size={[1.2, 0.35, 0.8]} pos={[-0.4, 9.1, 0.3]} m={DARK} r={0.08} />
				<mesh position={[-0.4, 8.9, 0.3]} material={lamp > 0 ? LAMP : DARK}>
					<boxGeometry args={[1.0, 0.06, 0.6]} />
				</mesh>
				{lamp > 0 && (
					<>
						<spotLight position={[-0.4, 8.8, 0.3]} target-position={[-1.5, 0, 6]} angle={0.62} penumbra={0.5} intensity={60 * lamp} distance={30} decay={1.4} color="#ffe8b0" castShadow shadow-mapSize={[1024, 1024]} />
						<mesh position={[-1.0, 4.5, 3.4]} rotation={[0.58, 0, 0.12]} material={BEAM}>
							<coneGeometry args={[4.6, 9.5, 32, 1, true]} />
						</mesh>
					</>
				)}
			</group>
			{/* dugout on the near side */}
			<group position={[-3, 0, 14]}>
				<RBox size={[6, 0.12, 0.6]} pos={[0, 0.5, 0]} m={M.wood} r={0.04} />
				<RBox size={[6, 0.12, 0.6]} pos={[0, 0.5, 0.0]} m={M.wood} r={0.04} />
				<mesh position={[0, 1.9, 0.4]} rotation={[0.25, 0, 0]} material={GLASS}>
					<boxGeometry args={[6.4, 0.05, 1.6]} />
				</mesh>
				{[-3.1, 3.1].map((x) => (
					<Box key={x} size={[0.08, 1.9, 0.08]} pos={[x, 0.95, 0.9]} m={CONC} />
				))}
			</group>
			{night > 0.5 &&
				Array.from({length: 40}).map((_, i) => (
					<mesh key={i} position={[-60 + hash(i) * 120, 25 + hash(i + 1) * 30, -80]} material={M.snow}>
						<sphereGeometry args={[0.15, 6, 4]} />
					</mesh>
				))}
		</>
	);
};

const TILE = mat('#d3dbe4');
const TILE2 = mat('#c3ccd7');
const LOCK = mat('#3d6fb5');
const LOCKD = mat('#335f9c');
const CARROT = mat('#f08a24');
const Locker: React.FC<{t: number; open?: number; carrot?: boolean}> = ({t, open = 0, carrot = false}) => (
	<>
		<color attach="background" args={['#cfd8e3']} />
		<ambientLight intensity={0.6} color="#fff6ea" />
		<hemisphereLight args={['#ffffff', '#8a8f99', 0.5]} />
		<pointLight position={[0, 2.8, 0]} intensity={4} distance={12} decay={1.3} color="#fff2d6" castShadow shadow-mapSize={[1024, 1024]} />
		{/* floor tiles */}
		{Array.from({length: 10}).map((_, i) =>
			Array.from({length: 8}).map((_, j) => <Box key={`${i}${j}`} size={[0.8, 0.04, 0.8]} pos={[-4 + i * 0.8 + 0.4, -0.02, -3 + j * 0.8 + 0.4]} m={(i + j) % 2 ? TILE : TILE2} />),
		)}
		<Box size={[8, 3.2, 0.2]} pos={[0, 1.6, -3.1]} m={mat('#e9eef3')} />
		<Box size={[0.2, 3.2, 7]} pos={[-4.1, 1.6, 0.4]} m={mat('#dfe6ee')} />
		<Box size={[0.2, 3.2, 7]} pos={[4.1, 1.6, 0.4]} m={mat('#dfe6ee')} />
		<Box size={[8.4, 0.2, 7]} pos={[0, 3.3, 0.4]} m={mat('#f4f6f8')} />
		{/* stripe on the wall */}
		<Box size={[8, 0.25, 0.05]} pos={[0, 2.5, -2.98]} m={M.red} />
		{/* lockers */}
		{Array.from({length: 9}).map((_, i) => {
			const x = -3.6 + i * 0.75;
			const isOpen = i === 5;
			return (
				<group key={i} position={[x, 0, -2.7]}>
					<RBox size={[0.7, 2.0, 0.5]} pos={[0, 1.05, 0]} m={i % 2 ? LOCK : LOCKD} r={0.03} />
					{[0, 1, 2].map((k) => (
						<Box key={k} size={[0.4, 0.03, 0.02]} pos={[0, 1.75 - k * 0.07, 0.26]} m={DARK} />
					))}
					{isOpen ? (
						<group position={[0.33, 1.05, 0.26]} rotation={[0, -1.9 * open, 0]}>
							<RBox size={[0.68, 1.94, 0.04]} pos={[-0.34, 0, 0]} m={LOCK} r={0.02} />
						</group>
					) : (
						<Box size={[0.05, 0.18, 0.04]} pos={[0.25, 1.05, 0.27]} m={CONC} />
					)}
					{isOpen && carrot && (
						<group position={[0, 0.55, 0.05]} rotation={[0, 0, 0.5]}>
							<mesh material={CARROT} rotation={[0, 0, Math.PI]} castShadow>
								<coneGeometry args={[0.09, 0.5, 16]} />
							</mesh>
							<mesh position={[0, 0.32, 0]} material={M.green}>
								<coneGeometry args={[0.07, 0.18, 8]} />
							</mesh>
						</group>
					)}
				</group>
			);
		})}
		{/* bench */}
		<RBox size={[4.2, 0.1, 0.45]} pos={[0, 0.45, -1.2]} m={M.woodL} r={0.03} />
		{[-1.8, 0, 1.8].map((x) => (
			<Box key={x} size={[0.08, 0.42, 0.35]} pos={[x, 0.21, -1.2]} m={CONC} />
		))}
		{/* balls + bag on the floor */}
		<Ball p={[2.9, 0.13, -1.6]} spin={0.4} />
		<Ball p={[3.2, 0.13, -1.9]} spin={1.4} />
		<RBox size={[0.7, 0.35, 0.35]} pos={[-2.8, 0.18, -1.7]} m={M.red} r={0.12} />
		{/* poster + clock */}
		<RBox size={[1.4, 1.0, 0.04]} pos={[2.9, 2.0, -2.98]} m={mat('#f2c230')} r={0.02} />
		<mesh position={[-3.0, 2.6, -2.95]} rotation={[Math.PI / 2, 0, 0]} material={M.white}>
			<cylinderGeometry args={[0.25, 0.25, 0.05, 32]} />
		</mesh>
		{/* ceiling lamps */}
		{[-2, 2].map((x) => (
			<Box key={x} size={[1.6, 0.06, 0.4]} pos={[x, 3.17, -0.5]} m={LAMP} />
		))}
	</>
);

const Bus: React.FC<{t: number}> = ({t}) => {
	const sh = Math.sin(t * 9) * 0.004;
	return (
		<group position={[0, sh, 0]}>
			<color attach="background" args={['#9fd0f2']} />
			<ambientLight intensity={0.75} color="#fff6ea" />
			<hemisphereLight args={['#ffffff', '#6a6a70', 0.5]} />
			<directionalLight position={[-6, 6, 2]} intensity={1.0} castShadow shadow-mapSize={[1024, 1024]} />
			<Box size={[2.6, 0.05, 14]} pos={[0, -0.02, -3]} m={mat('#5a5f6a')} />
			<Box size={[0.6, 0.06, 14]} pos={[0, 0.0, -3]} m={mat('#3b3f48')} />
			<Box size={[2.8, 0.1, 14]} pos={[0, 2.3, -3]} m={mat('#f4f1ea')} />
			<Box size={[2.8, 2.4, 0.1]} pos={[0, 1.15, 4]} m={mat('#e8e2d6')} />
			<mesh position={[0, 1.5, 3.94]} rotation={[0, Math.PI, 0]}>
				<planeGeometry args={[2.2, 0.9]} />
				<meshBasicMaterial color={'#cfe9ff'} />
			</mesh>
			{[-1.35, 1.35].map((x, s) => (
				<group key={x}>
					<Box size={[0.1, 0.9, 14]} pos={[x, 0.45, -3]} m={mat('#e8e2d6')} />
					<Box size={[0.1, 0.4, 14]} pos={[x, 2.1, -3]} m={mat('#e8e2d6')} />
					{Array.from({length: 7}).map((_, i) => (
						<group key={i}>
							<mesh position={[x, 1.4, 3 - i * 2]} rotation={[0, (s ? -1 : 1) * Math.PI / 2, 0]}>
								<planeGeometry args={[1.8, 1.0]} />
								<meshBasicMaterial color={'#cfe9ff'} />
							</mesh>
							{/* passing trees outside */}
							<mesh position={[x * 1.6, 1.4, ((3 - i * 2 + t * 6) % 14) - 10]} material={M.green}>
								<sphereGeometry args={[0.5, 10, 8]} />
							</mesh>
							<Box size={[0.1, 1.0, 0.12]} pos={[x, 1.4, 4 - i * 2]} m={mat('#e8e2d6')} />
						</group>
					))}
				</group>
			))}
			{/* seats */}
			{Array.from({length: 6}).map((_, i) =>
				[-0.85, 0.85].map((x) => (
					<group key={`${i}${x}`} position={[x, 0, 2 - i * 1.9]}>
						<RBox size={[0.9, 0.18, 0.55]} pos={[0, 0.5, 0]} m={SHIRTS[1]} r={0.06} />
						<RBox size={[0.9, 0.7, 0.14]} pos={[0, 0.9, 0.28]} m={SHIRTS[1]} r={0.06} />
					</group>
				)),
			)}
			{/* yellow poles */}
			{[-1, -5].map((z) => (
				<mesh key={z} position={[0.32, 1.15, z]} material={SHIRTS[6]}>
					<cylinderGeometry args={[0.03, 0.03, 2.3, 8]} />
				</mesh>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- scenes
type Scene = {
	at: number; // absolute start (s)
	cam: (t: number, dur: number) => Cam;
	world: (t: number) => React.ReactNode;
	flat: (t: number, abs: number) => React.ReactNode;
	over?: (t: number, abs: number) => React.ReactNode;
	heads?: Partial<Record<Who, V3>>;
	freezeAt?: number;
};
const S = (w: string, from = 0, pad = -0.02) => Math.max(0, T(w, from) - pad);

const Seated = (x: number, z: number, w = 0.8, col = '#c98c55') => <Quad pts={[[x - w / 2, 0.42, z + 0.25], [x + w / 2, 0.42, z + 0.25], [x + w / 2, 0.56, z + 0.25], [x - w / 2, 0.56, z + 0.25]]} fill={col} />;

const Dugout = (x0: number, x1: number) => (
	<g>
		<Quad pts={[[x0, 0, 14.75], [x1, 0, 14.75], [x1, 0.72, 14.75], [x0, 0.72, 14.75]]} fill="#2f4f86" />
		<Quad pts={[[x0, 0.45, 14.75], [x1, 0.45, 14.75], [x1, 0.53, 14.75], [x0, 0.53, 14.75]]} fill="#f4f1ea" sw={3} />
		<Quad pts={[[x0, 0.72, 14.75], [x1, 0.72, 14.75], [x1, 0.79, 14.7], [x0, 0.79, 14.7]]} fill="#d9483b" sw={3} />
	</g>
);


const Board: React.FC<{text: string; sub: string}> = ({text, sub}) => (
	<Pin p={[0, 13.5, -21.7]}>
		{(x, y, ppm) => (
			<g transform={`translate(${x} ${y}) scale(${ppm / 120})`}>
				<text textAnchor="middle" y={-20} fontFamily="Inter" fontWeight={900} fontSize={120} fill="#ffd36a">{text}</text>
				<text textAnchor="middle" y={90} fontFamily="Inter" fontWeight={800} fontSize={60} fill="#fff">{sub}</text>
			</g>
		)}
	</Pin>
);

// ---------------------------------------------------------------- extra pieces for episode 2
const SNOWG = mat('#eef2f8');
const ROAD = mat('#8e97a6');
const WALK = mat('#c9ced8');
const HOUSE = ['#efe0c2', '#e8a93a', '#c0603e', '#9fb7d6', '#d9b07a', '#b9c7a6'].map((c) => mat(c));
const WIN_ON = mat('#ffe9a8', {emissive: '#ffd36a', emissiveIntensity: 1.4});
const WIN_OFF = mat('#5a6478');
const SUNM = mat('#ffd08a', {emissive: '#ffb050', emissiveIntensity: 1.6});

const Street: React.FC<{t: number; dawn: number}> = ({t, dawn}) => {
	const sky = new THREE.Color('#26305a').lerp(new THREE.Color('#f4b98e'), dawn);
	return (
		<>
			<color attach="background" args={[sky]} />
			<fog attach="fog" args={[sky, 25, 75]} />
			<ambientLight intensity={0.35 + 0.35 * dawn} color={dawn > 0.5 ? '#ffe6d2' : '#9fb0e0'} />
			<hemisphereLight args={['#ffe0c8', '#8a96b0', 0.3 + 0.3 * dawn]} />
			<directionalLight position={[25, 6, -30]} intensity={0.4 + 1.1 * dawn} color="#ffb877" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -20]} material={SNOWG} receiveShadow>
				<planeGeometry args={[80, 100]} />
			</mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -20]} material={ROAD} receiveShadow>
				<planeGeometry args={[4, 100]} />
			</mesh>
			{[-2.8, 2.8].map((x) => (
				<Box key={x} size={[1.6, 0.12, 100]} pos={[x, 0.06, -20]} m={WALK} />
			))}
			{/* snow banks */}
			{Array.from({length: 14}).map((_, i) => (
				<mesh key={i} position={[(i % 2 ? 1 : -1) * 2.05, 0.05, 4 - i * 4]} scale={[0.5, 0.25, 1.6]} material={SNOWG}>
					<sphereGeometry args={[1, 12, 8]} />
				</mesh>
			))}
			{/* houses */}
			{Array.from({length: 16}).map((_, i) => {
				const side = i % 2 ? 1 : -1;
				const z = 4 - Math.floor(i / 2) * 7;
				const h = 6 + hash(i) * 7;
				return (
					<group key={i} position={[side * 7.5, 0, z]}>
						<RBox size={[5, h, 5.6]} pos={[0, h / 2, 0]} m={HOUSE[i % HOUSE.length]} r={0.08} />
						<Box size={[5.4, 0.3, 6]} pos={[0, h + 0.15, 0]} m={SNOWG} />
						{Array.from({length: Math.floor(h / 2)}).map((_, r) =>
							[-1.6, 0, 1.6].map((dz, c) => (
								<Box key={`${r}${c}`} size={[0.06, 0.9, 0.8]} pos={[-side * 2.52, 1.6 + r * 2, dz]} m={hash(i * 31 + r * 7 + c) > 0.55 + dawn * 0.3 ? WIN_ON : WIN_OFF} />
							)),
						)}
					</group>
				);
			})}
			{/* lamp posts: they switch off one by one at dawn */}
			{Array.from({length: 8}).map((_, i) => {
				const side = i % 2 ? 1 : -1;
				const z = 2 - i * 6;
				const on = dawn < 0.35 + i * 0.06;
				return (
					<group key={i} position={[side * 3.4, 0, z]}>
						<mesh position={[0, 2.2, 0]} material={DARK}>
							<cylinderGeometry args={[0.06, 0.08, 4.4, 8]} />
						</mesh>
						<RBox size={[0.5, 0.2, 0.3]} pos={[-side * 0.2, 4.4, 0]} m={DARK} r={0.05} />
						<mesh position={[-side * 0.2, 4.28, 0]} material={on ? LAMP : DARK}>
							<boxGeometry args={[0.4, 0.04, 0.24]} />
						</mesh>
						{on && i < 4 && <pointLight position={[-side * 0.2, 4.1, 0]} color="#ffd9a0" intensity={4} distance={9} decay={1.5} />}
					</group>
				);
			})}
			<mesh position={[30, 4 + dawn * 6, -70]} material={SUNM}>
				<sphereGeometry args={[4, 24, 16]} />
			</mesh>
			{/* falling snow */}
			{Array.from({length: 90}).map((_, i) => {
				const k = (t * (0.18 + hash(i) * 0.1) + hash(i + 3)) % 1;
				return (
					<mesh key={i} position={[-6 + hash(i + 7) * 12 + Math.sin(t + i) * 0.2, 7 - k * 7, 2 - hash(i + 9) * 24]} material={M.snow}>
						<sphereGeometry args={[0.03, 6, 4]} />
					</mesh>
				);
			})}
		</>
	);
};

const SCOUT_BLUE = '#1f3f8f';
const SCOUT_RED = '#8a1538';
const Scout: React.FC<CP> = (p) => (
	<g>
		<SideChar {...p} frontHair="boss" hairColor="#3b2a22" mustache jacket="#262a33" pants="#262a33" shoes="#111111" talk={useTalk('scout')} phase={1.7} />
		{/* blue-garnet striped scarf */}
		<g transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
			<rect x={-58} y={-452} width={116} height={34} rx={14} fill={SCOUT_BLUE} stroke={O} strokeWidth={5} />
			{[-30, 0, 30].map((dx) => (
				<rect key={dx} x={dx - 7} y={-450} width={14} height={30} fill={SCOUT_RED} />
			))}
			<path d="M 24 -424 L 34 -330 L 64 -330 L 52 -424 Z" fill={SCOUT_BLUE} stroke={O} strokeWidth={5} strokeLinejoin="round" />
			<rect x={36} y={-372} width={24} height={14} fill={SCOUT_RED} />
		</g>
	</g>
);

const Confetti: React.FC<{t: number; at: number}> = ({t, at}) =>
	t < at ? null : (
		<>
			{Array.from({length: 70}).map((_, i) => {
				const k = (t - at) * (0.35 + hash(i) * 0.3) + hash(i + 2) * 0.2;
				const y = -40 + k * 1500;
				if (y > 1960) return null;
				const x = hash(i + 5) * 1080 + Math.sin(t * 3 + i) * 30;
				return <rect key={i} x={x} y={y} width={18} height={10} fill={['#d9483b', '#f2c230', '#3d6fb5', '#5f9e55', '#fff'][i % 5]} transform={`rotate(${(t * 200 + i * 40) % 360} ${x + 9} ${y + 5})`} />;
			})}
		</>
	);

const Ticket: React.FC<{t: number; at: number; x?: number; y?: number}> = ({t, at, x = 540, y = 600}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) rotate(-6) scale(${back((t - at) / 0.4)})`}>
			<rect x={-300} y={-120} width={600} height={240} rx={26} fill="#fbf3e2" stroke={O} strokeWidth={8} />
			<rect x={-300} y={-120} width={150} height={240} rx={26} fill={SCOUT_BLUE} stroke={O} strokeWidth={8} />
			<rect x={-190} y={-120} width={40} height={240} fill={SCOUT_RED} />
			<path d="M -120 -120 L -120 120" stroke={O} strokeWidth={5} strokeDasharray="14 10" />
			<path d="M -250 10 l 40 -10 l 30 -40 l 12 0 l -14 36 l 30 -6 l 10 -14 l 10 0 l -6 22 l 6 22 l -10 0 l -10 -14 l -30 -6 l 14 36 l -12 0 l -30 -40 Z" fill="#fff" stroke={O} strokeWidth={3} />
			<text x={90} y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill={SCOUT_RED}>БАРСЕЛОНА</text>
			<text x={90} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} fill={O}>академия «Ла Масия»</text>
			<text x={90} y={80} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill={O}>1 пассажир · в одну сторону</text>
		</g>
	);


// ---------------------------------------------------------------- episode 3 pieces
const BLUE = '#1f3f8f';
const GARNET = '#8a1538';
const ShnBar: React.FC<CP> = (p) => <SideChar {...p} hair="lyokha" hairColor="#7a4a2a" freckles jacket={BLUE} pants={GARNET} shoes="#2b2b2b" />;
const Marco: React.FC<CP> = (p) => <SideChar {...p} frontHair="curly" hairColor="#1b1410" jacket={BLUE} pants={GARNET} shoes="#2b2b2b" talk={useTalk('marco')} phase={0.9} />;
const LmCoach: React.FC<CP> = (p) => <SideChar {...p} frontHair="buzz" hairColor="#3b2a22" glasses jacket="#2b2b33" pants="#2b2b33" shoes="#f4f1ea" talk={useTalk('lm')} phase={2.6} />;
const Mom: React.FC<CP> = (p) => <SideChar {...p} hair="long" hairColor="#2b211d" jacket="#c0603e" pants="#5a3a28" phase={1.1} />;

const orbit = (c: V3, r: number, h: number, a: number, fov = 50): Cam => ({pos: [c[0] + r * Math.sin(a), c[1] + h, c[2] + r * Math.cos(a)], look: c, fov});

const TRUNK = mat('#9c6338');
const LEAF = mat('#4f9a4a');
const LEAF2 = mat('#6dbb5f');
const Palm: React.FC<{p: V3; h?: number; t: number; lean?: number}> = ({p, h = 6, t, lean = 0.15}) => (
	<group position={p} rotation={[0, hash(p[0] * 3 + p[2]) * 6, lean]}>
		{Array.from({length: 6}).map((_, i) => (
			<mesh key={i} position={[i * i * 0.012 * h, (i + 0.5) * (h / 6), 0]} material={TRUNK} castShadow>
				<cylinderGeometry args={[0.16 - i * 0.012, 0.2 - i * 0.012, h / 6 + 0.05, 10]} />
			</mesh>
		))}
		<group position={[0.36 * h * 0.33, h, 0]}>
			{Array.from({length: 8}).map((_, i) => (
				<group key={i} rotation={[0, (i / 8) * Math.PI * 2, -0.5 + Math.sin(t * 1.5 + i) * 0.06]}>
					<mesh position={[1.1, 0, 0]} scale={[1.2, 0.08, 0.35]} material={i % 2 ? LEAF : LEAF2} castShadow>
						<sphereGeometry args={[1, 12, 6]} />
					</mesh>
				</group>
			))}
			<mesh material={TRUNK}>
				<sphereGeometry args={[0.28, 10, 8]} />
			</mesh>
		</group>
	</group>
);
const Palms: React.FC<{t: number}> = ({t}) => (
	<>
		{[[-24, -12], [-26, -4], [-25, 5], [24, -12], [26, -3], [25, 6], [-14, -14.8], [-6, -14.8], [6, -14.8], [14, -14.8], [-18, 15], [-6, 16], [8, 16], [18, 15]].map(([x, z], i) => (
			<Palm key={i} p={[x, 0, z]} h={5.5 + hash(i) * 2.5} t={t + i} lean={(hash(i + 3) - 0.5) * 0.3} />
		))}
	</>
);

const Panel: React.FC<{t: number; at: number; out?: number; children: React.ReactNode; tint?: string}> = ({t, at, out = 1e9, children, tint = '#fbf3e2'}) =>
	t < at || t > out + 0.3 ? null : (
		<g opacity={clamp01((t - at) / 0.3) * (1 - clamp01((t - out) / 0.3))} transform={`translate(540 860) scale(${0.9 + 0.1 * back((t - at) / 0.4)}) translate(-540 -860)`}>
			<rect x={60} y={400} width={960} height={920} rx={44} fill={tint} stroke={O} strokeWidth={9} />
			{children}
		</g>
	);

const VoteBars: React.FC<{t: number}> = ({t}) => {
	const k = ease((t - 0.3) / 1.8);
	return (
		<g transform="translate(0 0)">
			<rect x={90} y={430} width={900} height={420} rx={36} fill="#fbf3e2" stroke={O} strokeWidth={8} />
			<text x={540} y={510} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill={O}>вы выбрали</text>
			<rect x={140} y={560} width={800 * 0.35 * k} height={90} rx={20} fill={KIT} stroke={O} strokeWidth={6} />
			<text x={160 + 800 * 0.35 * k + 20} y={622} fontFamily="Inter" fontWeight={900} fontSize={40} fill={O} opacity={k}>1 · остаться</text>
			<rect x={140} y={690} width={800 * k} height={90} rx={20} fill={BLUE} stroke={O} strokeWidth={6} />
			<rect x={140 + 800 * k * 0.5} y={690} width={800 * k * 0.25} height={90} fill={GARNET} />
			<text x={160} y={752} fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff" opacity={k}>2 · «Барселона» ✓</text>
		</g>
	);
};


// ---------------------------------------------------------------- episode 4 pieces
const SPOT: V3 = [14.0, 0.13, 0.4];
const MarcoRed: React.FC<CP> = (p) => <SideChar {...p} frontHair="curly" hairColor="#1b1410" jacket={KIT} pants="#f4f1ea" shoes="#2b2b2b" talk={useTalk('marco')} phase={0.9} />;
const Armband: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-70} y={-470} width={60} height={26} rx={6} fill="#f2c230" stroke={O} strokeWidth={4} />
		<text x={-40} y={-450} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill={O}>C</text>
	</g>
);
const Shirt: React.FC<{t: number; at: number}> = ({t, at}) =>
	t < at ? null : (
		<g transform={`translate(540 640) rotate(-4) scale(${back((t - at) / 0.4)})`}>
			<path d="M -150 -170 L -60 -200 Q 0 -160 60 -200 L 150 -170 L 210 -60 L 140 -30 L 120 -80 L 120 200 L -120 200 L -120 -80 L -140 -30 L -210 -60 Z" fill={BLUE} stroke={O} strokeWidth={9} strokeLinejoin="round" />
			{[-70, 10, 90].map((x) => (
				<rect key={x} x={x - 25} y={-170} width={36} height={368} fill={GARNET} />
			))}
			<text x={0} y={-20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#fff" stroke={O} strokeWidth={6} paintOrder="stroke">ШНУРОК</text>
			<text x={0} y={130} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={150} fill="#fff" stroke={O} strokeWidth={8} paintOrder="stroke">7</text>
		</g>
	);
const Plane: React.FC<{t: number; at: number; dur?: number}> = ({t, at, dur = 2}) => {
	if (t < at || t > at + dur) return null;
	const k = (t - at) / dur;
	return (
		<g transform={`translate(${-200 + k * 1500} ${700 - k * 260}) rotate(-12) scale(2.2)`}>
			<path d="M -60 10 l 50 -12 l 36 -48 l 14 0 l -16 44 l 36 -8 l 12 -16 l 12 0 l -8 26 l 8 26 l -12 0 l -12 -16 l -36 -8 l 16 44 l -14 0 l -36 -48 Z" fill="#fff" stroke={O} strokeWidth={3} />
		</g>
	);
};
const Stretcher: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-260} y={-150} width={520} height={40} rx={10} fill="#f4f1ea" stroke={O} strokeWidth={6} />
		<path d="M -240 -110 L -240 0 M 240 -110 L 240 0" stroke={O} strokeWidth={8} />
		<rect x={-230} y={-200} width={460} height={50} rx={20} fill={KIT} stroke={O} strokeWidth={6} />
		<circle cx={-200} cy={-210} r={44} fill={C.skin} stroke={O} strokeWidth={6} />
		<path d="M -250 -230 Q -200 -290 -150 -236 Q -200 -250 -250 -230 Z" fill="#e0b04a" stroke={O} strokeWidth={5} />
	</g>
);
const SubBoard: React.FC<{t: number; at: number}> = ({t, at}) =>
	t < at ? null : (
		<g transform={`translate(540 640) scale(${back((t - at) / 0.4)})`}>
			<rect x={-220} y={-160} width={440} height={300} rx={20} fill="#1b1e2b" stroke={O} strokeWidth={8} />
			<text x={-80} y={0} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={130} fill="#ff5a4a">9</text>
			<text x={80} y={0} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={130} fill="#5cff7a">10</text>
			<text x={0} y={100} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#fff">ЗАМЕНА</text>
		</g>
	);


// ---------------------------------------------------------------- episode 5 pieces
const GROZA = '#3d6fb5';
/** A character facing the camera (front view), e.g. a goalkeeper staring at the kicker. */
const Keeper: React.FC<{x: number; y: number; s: number; kit?: string; t: number; ready?: boolean}> = ({x, y, s, kit = '#5fbf4a', t, ready = true}) => (
	<Char x={x} y={y} s={s * 0.95} hair="buzz" hairColor="#2b211d" jacket={kit} pants="#22252e" headS={0.82} bodyS={1.14} headDrop={18} face="determined" armL={ready ? [55 + Math.sin(t * 3) * 5, -30] : [12, -8]} armR={ready ? [55 + Math.sin(t * 3 + 1) * 5, -30] : [12, -8]} />
);
const PalFront: React.FC<{x: number; y: number; s: number; face?: React.ComponentProps<typeof Char>['face']; talk?: number}> = ({x, y, s, face = 'smile', talk = 0}) => (
	<Char x={x} y={y} s={s * 0.95} hair="boss" hairColor="#9a9a9a" mustache jacket="#2f4f86" pants="#2f4f86" headS={0.82} bodyS={1.14} headDrop={18} face={face} talk={talk} />
);
const PalTalkFront: React.FC<{x: number; y: number; s: number; face?: React.ComponentProps<typeof Char>['face']}> = (p) => <PalFront {...p} talk={useTalk('coach')} />;

const Letter: React.FC<{t: number; at: number; club: number}> = ({t, at, club}) =>
	t < at ? null : (
		<g transform={`translate(540 700) rotate(-3) scale(${back((t - at) / 0.4)})`}>
			<rect x={-330} y={-300} width={660} height={600} rx={18} fill="#fbf7ef" stroke={O} strokeWidth={9} />
			<rect x={-330} y={-300} width={660} height={90} rx={18} fill={BLUE} stroke={O} strokeWidth={9} />
			<rect x={-150} y={-300} width={80} height={90} fill={GARNET} />
			<rect x={70} y={-300} width={80} height={90} fill={GARNET} />
			<text x={0} y={-130} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} fill={O}>АРЕНДА</text>
			<text x={0} y={-60} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={40} fill={O}>срок: 6 месяцев</text>
			<path d="M -260 -10 L 260 -10" stroke="#d8cfc0" strokeWidth={4} />
			<text x={0} y={80} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={40} fill={O}>клуб:</text>
			{t > club && (
				<text x={0} y={190} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={92 * (0.8 + 0.2 * back((t - club) / 0.4))} fill={KIT} stroke={O} strokeWidth={5} paintOrder="stroke">
					«МЕТЕОР»
				</text>
			)}
		</g>
	);
const Calendar: React.FC<{t: number; at: number; dur: number}> = ({t, at, dur}) => {
	if (t < at) return null;
	const day = Math.min(21, 1 + Math.floor(((t - at) / dur) * 21));
	return (
		<g transform={`translate(540 600) scale(${back((t - at) / 0.35)})`}>
			<rect x={-150} y={-170} width={300} height={320} rx={22} fill="#fbf3e2" stroke={O} strokeWidth={8} />
			<rect x={-150} y={-170} width={300} height={80} rx={22} fill={KIT} stroke={O} strokeWidth={8} />
			<text x={0} y={-112} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill="#fff">день</text>
			<text x={0} y={90} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={150} fill={O}>{day}</text>
		</g>
	);
};
const Notebook: React.FC<{x: number; y: number; s: number; open: number}> = ({x, y, s, open}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-50} y={-60} width={50 * open + 2} height={70} fill="#fbf7ef" stroke={O} strokeWidth={4} transform={`translate(0 0)`} />
		<rect x={0} y={-60} width={50} height={70} fill="#fbf7ef" stroke={O} strokeWidth={4} />
		<rect x={-4} y={-62} width={8} height={74} fill={GARNET} />
	</g>
);


// ---------------------------------------------------------------- episode 6 pieces: hospital set (detailed)
const FK: V3 = [-12.5, 0.13, 1.0];
const H_WALL = mat('#dfe7e4');
const H_WALL2 = mat('#cfdad6');
const H_FLOOR = mat('#c9ccc4');
const H_FLOOR2 = mat('#bfc2ba');
const METAL = mat('#b9bec6', {roughness: 0.35, metalness: 0.6});
const SHEET = mat('#f7f8fa');
const BLANKET = mat('#8fb3d9');
const SCREEN = mat('#0f2a24', {emissive: '#0f3a30', emissiveIntensity: 0.6});
const LIGHTBOX = mat('#eaf4ff', {emissive: '#dbeeff', emissiveIntensity: 1.1});
const CITY = ['#4a5a7a', '#5b6b8a', '#3e4b66', '#6b7a96'].map((c) => mat(c));
const Doctor: React.FC<CP> = (p) => <SideChar {...p} frontHair="buzz" hairColor="#3b2a22" glasses jacket="#f4f6f8" pants="#7d93a8" shoes="#f4f1ea" talk={useTalk('doc')} phase={1.4} />;

const Hospital: React.FC<{t: number; evening?: number}> = ({t, evening = 0}) => (
	<>
		<color attach="background" args={[evening > 0.5 ? '#2b3550' : '#bcd6ef']} />
		<ambientLight intensity={0.55 - 0.2 * evening} color="#f4f8ff" />
		<hemisphereLight args={['#ffffff', '#9aa3a0', 0.45]} />
		<directionalLight position={[4, 4, 6]} intensity={0.7 - 0.4 * evening} color="#fff4e2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
		<pointLight position={[0, 2.9, 0]} intensity={3 + 2 * evening} distance={10} decay={1.4} color={evening > 0.5 ? '#ffd9a8' : '#ffffff'} castShadow shadow-mapSize={[1024, 1024]} />
		{/* floor tiles */}
		{Array.from({length: 10}).map((_, i) =>
			Array.from({length: 9}).map((_, j) => <Box key={`${i}${j}`} size={[0.6, 0.03, 0.6]} pos={[-3 + i * 0.6 + 0.3, -0.015, -3 + j * 0.6 + 0.3]} m={(i + j) % 2 ? H_FLOOR : H_FLOOR2} />),
		)}
		{/* walls with a window hole on the back wall */}
		<Box size={[2.2, 3.2, 0.15]} pos={[-1.9, 1.6, -3.1]} m={H_WALL} />
		<Box size={[2.0, 3.2, 0.15]} pos={[2.0, 1.6, -3.1]} m={H_WALL} />
		<Box size={[1.8, 0.9, 0.15]} pos={[0.1, 0.45, -3.1]} m={H_WALL} />
		<Box size={[1.8, 0.7, 0.15]} pos={[0.1, 2.85, -3.1]} m={H_WALL} />
		<Box size={[6.2, 0.8, 0.05]} pos={[0, 0.4, -3.0]} m={H_WALL2} />
		<Box size={[0.15, 3.2, 7]} pos={[-3.1, 1.6, 0.4]} m={H_WALL} />
		<Box size={[0.15, 3.2, 7]} pos={[3.1, 1.6, 0.4]} m={H_WALL} />
		<Box size={[6.4, 0.12, 7]} pos={[0, 3.25, 0.4]} m={mat('#f4f6f6')} />
		<Box size={[1.6, 0.04, 0.5]} pos={[0, 3.18, 0]} m={LAMP} />
		{/* window: frame, blinds, city outside */}
		<RBox size={[1.9, 0.08, 0.2]} pos={[0.1, 0.92, -3.0]} m={SHEET} r={0.02} />
		<RBox size={[1.9, 0.08, 0.2]} pos={[0.1, 2.48, -3.0]} m={SHEET} r={0.02} />
		{Array.from({length: 7}).map((_, i) => (
			<Box key={i} size={[1.76, 0.03, 0.04]} pos={[0.1, 2.35 - i * 0.07, -2.95]} m={SHEET} />
		))}
		{Array.from({length: 9}).map((_, i) => (
			<Box key={i} size={[0.5 + hash(i) * 0.4, 1.4 + hash(i + 2) * 2.6, 0.5]} pos={[-1.6 + i * 0.45, 0.6, -6 - hash(i + 4) * 2]} m={CITY[i % 4]} />
		))}
		{evening > 0.5 &&
			Array.from({length: 24}).map((_, i) => (
				<Box key={i} size={[0.08, 0.1, 0.02]} pos={[-1.6 + hash(i) * 3.4, 0.9 + hash(i + 1) * 2.2, -5.7]} m={WIN_ON} />
			))}
		{/* bed */}
		<group position={[0.6, 0, -1.2]}>
			<RBox size={[1.1, 0.12, 2.1]} pos={[0, 0.55, 0]} m={METAL} r={0.03} />
			{[[-0.5, -1.0], [0.5, -1.0], [-0.5, 1.0], [0.5, 1.0]].map(([x, z], i) => (
				<mesh key={i} position={[x, 0.27, z]} material={METAL} castShadow>
					<cylinderGeometry args={[0.025, 0.025, 0.55, 8]} />
				</mesh>
			))}
			<RBox size={[1.12, 0.9, 0.06]} pos={[0, 0.95, -1.05]} m={METAL} r={0.04} />
			<RBox size={[1.0, 0.16, 2.0]} pos={[0, 0.69, 0]} m={SHEET} r={0.06} />
			<RBox size={[0.7, 0.14, 0.38]} pos={[0, 0.84, -0.78]} m={SHEET} r={0.07} rot={[0.25, 0, 0]} />
			<RBox size={[1.04, 0.1, 1.3]} pos={[0, 0.8, 0.35]} m={BLANKET} r={0.05} />
		</group>
		{/* bedside table + water + flowers */}
		<group position={[-0.5, 0, -1.9]}>
			<RBox size={[0.5, 0.6, 0.45]} pos={[0, 0.3, 0]} m={mat('#e8e2d6')} r={0.03} />
			<mesh position={[-0.1, 0.68, 0]} material={new THREE.MeshStandardMaterial({color: '#cfe9ff', transparent: true, opacity: 0.6})}>
				<cylinderGeometry args={[0.04, 0.035, 0.14, 16]} />
			</mesh>
			<mesh position={[0.12, 0.7, 0]} material={mat('#c0603e')}>
				<cylinderGeometry args={[0.05, 0.04, 0.16, 16]} />
			</mesh>
			{[0, 1, 2].map((k) => (
				<mesh key={k} position={[0.12 + (k - 1) * 0.05, 0.86 + (k % 2) * 0.04, 0]} material={k === 1 ? M.red : SHIRTS[6]}>
					<sphereGeometry args={[0.04, 10, 8]} />
				</mesh>
			))}
		</group>
		{/* IV stand */}
		<group position={[1.5, 0, -1.9]}>
			<mesh position={[0, 0.9, 0]} material={METAL}>
				<cylinderGeometry args={[0.015, 0.015, 1.8, 8]} />
			</mesh>
			<RBox size={[0.16, 0.24, 0.05]} pos={[0.08, 1.65, 0]} m={new THREE.MeshStandardMaterial({color: '#e8f6ff', transparent: true, opacity: 0.8})} r={0.03} />
		</group>
		{/* x-ray light box */}
		<group position={[-1.9, 1.6, -3.0]}>
			<RBox size={[0.9, 0.7, 0.06]} pos={[0, 0, 0]} m={METAL} r={0.02} />
			<mesh position={[0, 0, 0.035]} material={LIGHTBOX}>
				<planeGeometry args={[0.8, 0.6]} />
			</mesh>
		</group>
		{/* chair */}
		<group position={[-1.4, 0, -0.2]}>
			<RBox size={[0.5, 0.06, 0.5]} pos={[0, 0.45, 0]} m={mat('#7d93a8')} r={0.03} />
			<RBox size={[0.5, 0.5, 0.06]} pos={[0, 0.72, -0.22]} m={mat('#7d93a8')} r={0.03} />
			{[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => (
				<Box key={i} size={[0.03, 0.45, 0.03]} pos={[x, 0.22, z]} m={METAL} />
			))}
		</group>
		{/* curtain rail + privacy curtain */}
		<Box size={[0.04, 0.04, 3.2]} pos={[-2.6, 3.1, 0.2]} m={METAL} />
		{Array.from({length: 6}).map((_, i) => (
			<mesh key={i} position={[-2.6, 1.9, 1.0 + i * 0.12]} material={mat('#a8c8d8')}>
				<cylinderGeometry args={[0.05, 0.06, 2.3, 10]} />
			</mesh>
		))}
	</>
);
/** Heartbeat line on the monitor + x-ray picture, drawn as 2D on top of the 3D props. */
const HospitalDetails: React.FC<{t: number}> = ({t}) => (
	<>
		<Pin p={[-1.9, 1.6, -2.96]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400})`} opacity={0.85}>
					<path d="M -40 -110 Q -30 -20 -34 0 Q -60 30 -40 50 Q -20 60 -10 30 Q 0 0 10 30 Q 20 60 40 50 Q 60 30 34 0 Q 30 -20 40 -110" fill="none" stroke="#5a6b7a" strokeWidth={18} strokeLinecap="round" />
					<ellipse cx={0} cy={18} rx={26} ry={14} fill="none" stroke="#c84a4a" strokeWidth={6} />
					<path d="M -34 120 L -30 40 M 34 120 L 30 40" stroke="#5a6b7a" strokeWidth={18} strokeLinecap="round" />
				</g>
			)}
		</Pin>
	</>
);
/** Shnurok sitting up in bed: body hidden under the blanket edge. */
const InBed: React.FC<{t: number; face: React.ComponentProps<typeof SideChar>['face']}> = ({t, face}) => (
	<>
		<At x={0.6} z={-1.35} h={0.88} lift={0.12} shadow={false}>{(x, y, s) => <ShnHood x={x} y={y} s={s} dir={1} face={face} />}</At>
		<Quad pts={[[0.04, 0.6, -0.9], [1.16, 0.6, -0.9], [1.16, 1.14, -1.0], [0.04, 1.14, -1.0]]} fill="#8fb3d9" sw={4} />
	</>
);

const ContractDoc: React.FC<{t: number; at: number; out?: number}> = ({t, at, out = 1e9}) =>
	t < at || t > out ? null : (
		<g transform={`translate(540 640) rotate(4) scale(${back((t - at) / 0.4)})`}>
			<rect x={-280} y={-260} width={560} height={520} rx={16} fill="#fbf7ef" stroke={O} strokeWidth={9} />
			<rect x={-280} y={-260} width={560} height={80} rx={16} fill={BLUE} stroke={O} strokeWidth={9} />
			<rect x={-120} y={-260} width={70} height={80} fill={GARNET} />
			<rect x={50} y={-260} width={70} height={80} fill={GARNET} />
			<text x={0} y={-110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill={O}>КОНТРАКТ</text>
			<text x={0} y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={110} fill={GARNET}>5 лет</text>
			<text x={0} y={50} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} fill={O}>операция в лучшей клинике</text>
			<text x={0} y={100} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} fill={KIT}>без возврата в «Метеор»</text>
			<path d="M -200 190 L 200 190" stroke={O} strokeWidth={4} />
			<text x={-200} y={230} fontFamily="Inter" fontWeight={600} fontSize={26} fill="#8a8a8a">подпись</text>
		</g>
	);
const MeteorBadge: React.FC<{t: number; at: number; stamp?: string; x?: number; y?: number; s?: number; stampColor?: string}> = ({t, at, stamp, x = 540, y = 640, s = 1, stampColor = '#c0392b'}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) scale(${s * back((t - at) / 0.4)})`}>
			<circle r={130} fill={KIT} stroke={O} strokeWidth={10} />
			<path d="M -64 44 L 54 -76 M -20 54 L 74 -42" stroke="#f2c230" strokeWidth={16} strokeLinecap="round" />
			<circle cx={-66} cy={46} r={28} fill="#f2c230" stroke={O} strokeWidth={6} />
			<text y={200} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={60} fill="#fff" stroke={O} strokeWidth={8} paintOrder="stroke">«МЕТЕОР»</text>
			{stamp && (
				<g transform={`rotate(-14) scale(${back((t - at - 0.5) / 0.3)})`}>
					<rect x={-190} y={-50} width={380} height={100} rx={12} fill="none" stroke={stampColor} strokeWidth={12} />
					<text y={28} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={stampColor}>{stamp}</text>
				</g>
			)}
		</g>
	);

// ---------------------------------------------------------------- episode 7 pieces
const RM_WHITE = '#f4f4f2';
const RmCap: React.FC<CP> = (p) => <SideChar {...p} frontHair="quiff" hairColor="#1b1410" jacket={RM_WHITE} pants={RM_WHITE} shoes="#2b2b2b" talk={useTalk('rm')} phase={1.7} />;
const DocTalk: React.FC<CP> = (p) => <Doctor {...p} />;

/** Concrete players' tunnel running along -z, bright stadium light at the far end. */
const T_WALL = mat('#8f8a82');
const T_WALL2 = mat('#7a766f');
const T_FLOOR = mat('#4a4f57');
const T_GLOW = new THREE.MeshBasicMaterial({color: '#fff6dc'});
const Tunnel: React.FC<{t: number; exit?: number}> = ({t, exit = 0}) => (
	<>
		<color attach="background" args={['#14161c']} />
		<fog attach="fog" args={['#1a1c22', 8, 40]} />
		<ambientLight intensity={0.25} color="#cfd8ff" />
		<pointLight position={[0, 2.5, -30]} intensity={40 + 40 * exit} distance={40} decay={1.2} color="#fff1c8" />
		{Array.from({length: 10}).map((_, i) => (
			<group key={i}>
				<pointLight position={[0, 2.7, -i * 3.2]} intensity={1.6 + 0.6 * Math.sin(t * 7 + i * 3) * (i === 4 ? 1 : 0)} distance={5} decay={1.6} color="#e6ecff" />
				<Box size={[1.2, 0.05, 0.25]} pos={[0, 2.95, -i * 3.2]} m={LAMP} />
				<Box size={[0.12, 3, 0.4]} pos={[-1.65, 1.5, -i * 3.2 - 1.6]} m={T_WALL2} />
				<Box size={[0.12, 3, 0.4]} pos={[1.65, 1.5, -i * 3.2 - 1.6]} m={T_WALL2} />
			</group>
		))}
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -13]} material={T_FLOOR} receiveShadow>
			<planeGeometry args={[3.4, 40]} />
		</mesh>
		<Box size={[0.2, 3.1, 40]} pos={[-1.8, 1.55, -13]} m={T_WALL} />
		<Box size={[0.2, 3.1, 40]} pos={[1.8, 1.55, -13]} m={T_WALL} />
		<Box size={[3.8, 0.2, 40]} pos={[0, 3.1, -13]} m={T_WALL2} />
		{/* red carpet line + wall banners */}
		<Box size={[1.2, 0.01, 30]} pos={[0, 0.01, -15]} m={mat('#8a1538')} />
		{[-6, -14, -22].map((z) => (
			<group key={z}>
				<Box size={[0.03, 1.4, 1.0]} pos={[-1.68, 1.7, z]} m={mat('#1f3f8f')} />
				<Box size={[0.03, 1.4, 1.0]} pos={[1.68, 1.7, z]} m={mat(RM_WHITE)} />
			</group>
		))}
		<mesh position={[0, 1.6, -32.9]} material={T_GLOW}>
			<planeGeometry args={[3.6, 3.2]} />
		</mesh>
	</>
);

/** Phone in hand with a chat / video. */
const Phone: React.FC<{t: number; at: number; x?: number; y?: number; s?: number; children: React.ReactNode}> = ({t, at, x = 540, y = 820, s = 1, children}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y + 40 * (1 - ease((t - at) / 0.5))}) rotate(-3) scale(${s * back((t - at) / 0.45)})`}>
			<rect x={-250} y={-440} width={500} height={880} rx={56} fill="#15171f" stroke={O} strokeWidth={10} />
			<rect x={-224} y={-400} width={448} height={800} rx={30} fill="#1e2433" />
			<rect x={-60} y={-424} width={120} height={14} rx={7} fill="#2b2f3c" />
			{children}
		</g>
	);
const Bubble: React.FC<{y: number; text: string[]; from?: string; t: number; at: number; mine?: boolean}> = ({y, text, from, t, at, mine}) =>
	t < at ? null : (
		<g transform={`translate(${mine ? 30 : -200} ${y}) scale(${back((t - at) / 0.35)})`}>
			{from && <text x={0} y={-16} fontFamily="Inter" fontWeight={800} fontSize={24} fill="#9fb7d6">{from}</text>}
			<rect x={0} y={0} width={380} height={30 + text.length * 40} rx={22} fill={mine ? '#3d6fb5' : '#f4f1ea'} />
			{text.map((l, i) => (
				<text key={i} x={22} y={44 + i * 40} fontFamily="Inter" fontWeight={700} fontSize={30} fill={mine ? '#fff' : O}>{l}</text>
			))}
		</g>
	);

/** Big knee x-ray on a lightbox (overlay). */
const XRay: React.FC<{t: number; at: number; crack: number}> = ({t, at, crack}) =>
	t < at ? null : (
		<g transform={`translate(540 700) scale(${back((t - at) / 0.4)})`}>
			<rect x={-260} y={-330} width={520} height={660} rx={18} fill="#0d1622" stroke={O} strokeWidth={10} />
			<rect x={-236} y={-306} width={472} height={612} rx={8} fill="#1b2a3c" />
			<path d="M -60 -300 Q -48 -80 -58 -10 Q -110 40 -70 90 Q -30 110 -12 60 Q 0 30 12 60 Q 30 110 70 90 Q 110 40 58 -10 Q 48 -80 60 -300" fill="none" stroke="#d6e4f0" strokeWidth={34} strokeLinecap="round" opacity={0.9} />
			<path d="M -56 300 L -50 120 M 56 300 L 50 120" stroke="#d6e4f0" strokeWidth={34} strokeLinecap="round" opacity={0.9} />
			<ellipse cx={0} cy={40} rx={70} ry={36} fill="none" stroke="#ff4b4b" strokeWidth={8} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 4))} />
			{crack > 0 && <path d={`M -30 40 L -8 22 L 6 50 L 28 30`} stroke="#ff4b4b" strokeWidth={7} fill="none" strokeDasharray={120} strokeDashoffset={120 * (1 - clamp01(crack))} />}
		</g>
	);

/** Front-facing friends in the stands with red scarves. */
const Scarf: React.FC<{x: number; y: number; s: number; t: number; k: number}> = ({x, y, s, t, k}) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 5 + k) * 8})`}>
		<rect x={-12} y={-150} width={24} height={150} fill={O} />
		<rect x={-110} y={-260} width={220} height={60} rx={8} fill={KIT} stroke={O} strokeWidth={6} />
		<rect x={-40} y={-260} width={30} height={60} fill="#f2c230" />
		<rect x={20} y={-260} width={30} height={60} fill="#f2c230" />
	</g>
);

const Rewind: React.FC<{t: number; at: number}> = ({t, at}) =>
	t < at ? null : (
		<g opacity={clamp01((t - at) / 0.3)}>
			{Array.from({length: 24}).map((_, i) => (
				<rect key={i} x={0} y={((i * 80 + t * 900) % 1920)} width={VW} height={6} fill="#fff" opacity={0.08} />
			))}
			<g transform={`translate(540 520) scale(${back((t - at) / 0.4)})`}>
				<path d="M 10 -60 L -70 0 L 10 60 Z M 100 -60 L 20 0 L 100 60 Z" fill="#fff" stroke={O} strokeWidth={8} strokeLinejoin="round" />
				<text y={130} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#fff" stroke={O} strokeWidth={8} paintOrder="stroke">ПОЛГОДА НАЗАД…</text>
			</g>
		</g>
	);

type Grade = 'warm' | 'cold' | 'gold' | 'night' | 'neutral';
const GRADE: Record<Grade, {tint: string; a: number; css: string}> = {
	warm: {tint: '#ffb35c', a: 0.22, css: 'contrast(1.08) saturate(1.15) brightness(1.03)'},
	cold: {tint: '#4f7dff', a: 0.22, css: 'contrast(1.1) saturate(0.85) brightness(0.96)'},
	gold: {tint: '#ffcf6a', a: 0.3, css: 'contrast(1.12) saturate(1.1) brightness(1.04)'},
	night: {tint: '#2b47a8', a: 0.35, css: 'contrast(1.1) saturate(0.8) brightness(0.9)'},
	neutral: {tint: '#ffffff', a: 0, css: 'contrast(1.07) saturate(1.08) brightness(1.02)'},
};
type Scene7 = Scene & {grade?: Grade; blur?: (t: number) => number};

const BAR = 150;
const DAN_HAIR = '#d9a066';
const Dan: React.FC<CP> = (p) => <SideChar frontHair="buzz" hairColor={DAN_HAIR} jacket={BLUE} pants={GARNET} shoes="#2b2b2b" talk={useTalk('dan')} phase={2.9} {...p} />;
const ShnTalk: React.FC<CP> = (p) => <ShnBar talk={useTalk('shn')} {...p} />;
const KirFan: React.FC<CP> = (p) => <SideChar frontHair="quiff" hairColor="#e0b04a" jacket={KIT} pants="#f4f1ea" shoes="#2b2b2b" talk={useTalk('kir')} phase={0.7} {...p} />;

/** kick value so that the foot meets the ball exactly at tc */
const kickV = (t: number, tc: number) => (t < tc - 0.35 || t > tc + 0.45 ? 0 : clamp01((t - (tc - 0.35)) / 0.6));
/** jump: returns lift (m) + crouch (squash before take-off and after landing) */
const jumpV = (t: number, t0: number, air = 0.55, h = 0.55) => {
	const k = (t - t0) / air;
	if (k < -0.35 || k > 1.5) return {lift: 0, crouch: 0};
	if (k < 0) return {lift: 0, crouch: ease((k + 0.35) / 0.35) * 0.8};
	if (k <= 1) return {lift: 4 * h * k * (1 - k), crouch: Math.max(0, 0.6 - k * 3) * (k < 0.2 ? 1 : 0)};
	return {lift: 0, crouch: 0.7 * Math.sin(((k - 1) / 0.5) * Math.PI)};
};
const Minute: React.FC<{t: number; at: number; text: string; out?: number}> = ({t, at, text, out = 1e9}) =>
	t < at || t > out ? null : (
		<g transform={`translate(880 ${BAR + 110}) scale(${back((t - at) / 0.3)})`}>
			<rect x={-110} y={-55} width={220} height={110} rx={22} fill="#15171f" stroke={O} strokeWidth={6} />
			<text y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={66} fill="#f5c542">{text}</text>
		</g>
	);
const Score: React.FC<{t: number; a: number; b: number}> = ({a, b}) => (
	<g transform={`translate(230 ${BAR + 70})`}>
		<rect x={-170} y={-40} width={340} height={80} rx={18} fill="#15171f" stroke={O} strokeWidth={5} />
		<rect x={-160} y={-30} width={110} height={60} rx={10} fill={BLUE} />
		<rect x={50} y={-30} width={110} height={60} rx={10} fill={RM_WHITE} />
		<text x={-105} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">БАР</text>
		<text x={105} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill={O}>МАД</text>
		<text y={16} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#f5c542">{a}:{b}</text>
	</g>
);
/** a Madrid defender slides in to the knee at time tc (relative), victim at (x,z) */
const Foul: React.FC<{t: number; tc: number; x: number; z: number; from: number}> = ({t, tc, x, z, from}) => {
	if (t < tc - 1.1 || t > tc + 1.4) return null;
	const k = ease((t - tc + 1.1) / 1.1);
	const px = lerp(x + from, x + 0.55 * Math.sign(from), k);
	const slide = t > tc - 0.25;
	return <At x={px} z={z + 0.1} h={0.93} lift={slide ? -0.55 : 0} lie={slide ? 0.55 : 0}>{(sx, sy, s) => <RmCap x={sx} y={sy} s={s} dir={from > 0 ? -1 : 1} face="determined" walk={slide ? 0 : 1} speed={2.6} kick={slide ? 0.75 : 0} />}</At>;
};
const Impact: React.FC<{t: number; tc: number; x: number; y: number}> = ({t, tc, x, y}) =>
	t < tc || t > tc + 0.45 ? null : (
		<g transform={`translate(${x} ${y}) scale(${0.6 + 1.2 * ((t - tc) / 0.45)})`} opacity={1 - (t - tc) / 0.45}>
			{Array.from({length: 8}).map((_, i) => (
				<path key={i} d={`M 0 0 L ${Math.cos((i / 8) * Math.PI * 2) * 60} ${Math.sin((i / 8) * Math.PI * 2) * 60}`} stroke="#ff4b4b" strokeWidth={10} strokeLinecap="round" />
			))}
		</g>
	);

// ---------------------------------------------------------------- «Стена» sets + cast
const MaxS: React.FC<CP> = (p) => <SideChar frontHair="quiff" hairColor="#e0b04a" jacket="#d9483b" pants="#f4f1ea" shoes="#2b2b2b" talk={useTalk('max')} phase={0.4} {...p} />;
const Kid: React.FC<CP & {k: number}> = ({k, ...p}) => {
	const tops = ['#3d6fb5', '#8a5a9a', '#e8a93a', '#5f9e55', '#c0603e', '#2b9a9a'];
	const hairs = ['#2b211d', '#7a4a2a', '#e0b04a', '#1b1410', '#a0522d', '#4a3a30'];
	return <SideChar frontHair={(['quiff', 'buzz', 'curly', 'boss', 'quiff', 'curly'] as const)[k % 6]} hairColor={hairs[k % 6]} jacket={tops[k % 6]} pants="#3a4560" shoes="#2b2b2b" phase={k * 0.7} {...p} />;
};
const Striker: React.FC<CP> = (p) => <SideChar frontHair="buzz" hairColor="#1b1410" jacket="#1d1f2a" pants="#1d1f2a" shoes="#f4f1ea" talk={useTalk('str')} phase={1.9} {...p} />;
const StrikerFront: React.FC<{x: number; y: number; s: number; face?: React.ComponentProps<typeof Char>['face']}> = (p) => <Char {...p} hair="buzz" hairColor="#1b1410" jacket="#1d1f2a" pants="#1d1f2a" hoodie headS={0.85} bodyS={1.16} headDrop={18} talk={useTalk('str')} />;
const SanyaFrontAt: React.FC<{x: number; y: number; s: number; face?: React.ComponentProps<typeof Char>['face']; armL?: [number, number]; armR?: [number, number]}> = (p) => <Sanya {...p} s={p.s * 0.95} />;

const WOOD = mat('#c98c55');
const WOOD2 = mat('#b97c48');
const WALLG = mat('#e6d8b8');
const WALLB = mat('#9fb7d6');
const BOARD = mat('#2f5a45');
const DESK = mat('#d9b07a');
const Classroom: React.FC<{t: number}> = ({t}) => (
	<>
		<color attach="background" args={['#cfe3f5']} />
		<ambientLight intensity={0.6} color="#fff6ea" />
		<hemisphereLight args={['#ffffff', '#8a8f99', 0.45]} />
		<directionalLight position={[3, 5, 6]} intensity={0.9} color="#fff1d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
		{Array.from({length: 12}).map((_, i) => (
			<Box key={i} size={[0.8, 0.03, 9]} pos={[-4.4 + i * 0.8, -0.015, 0]} m={i % 2 ? WOOD : WOOD2} />
		))}
		<Box size={[10, 3.4, 0.15]} pos={[0, 1.7, -4.5]} m={WALLG} />
		<Box size={[0.15, 3.4, 9]} pos={[-4.9, 1.7, 0]} m={WALLB} />
		<Box size={[0.15, 3.4, 9]} pos={[4.9, 1.7, 0]} m={WALLG} />
		<RBox size={[4.2, 1.5, 0.08]} pos={[0, 1.9, -4.4]} m={BOARD} r={0.03} />
		<Box size={[4.4, 0.08, 0.15]} pos={[0, 1.1, -4.35]} m={WOOD} />
		{[-2, 0, 2].map((z, i) => (
			<group key={i}>
				<RBox size={[1.2, 1.4, 0.05]} pos={[-4.8, 1.8, z]} m={mat('#bfe0ff', {emissive: '#a8d4ff', emissiveIntensity: 0.4})} r={0.02} />
			</group>
		))}
		{[-2.6, 0, 2.6].map((x) =>
			[-2.2, -0.6, 1.0].map((z) => (
				<group key={`${x}${z}`} position={[x, 0, z]}>
					<RBox size={[1.3, 0.06, 0.6]} pos={[0, 0.75, 0]} m={DESK} r={0.02} />
					{[[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].map(([a, b], k) => (
						<Box key={k} size={[0.04, 0.75, 0.04]} pos={[a, 0.37, b]} m={WOOD2} />
					))}
				</group>
			)),
		)}
		<RBox size={[1.0, 2.2, 0.08]} pos={[3.6, 1.1, 4.45]} m={WOOD2} r={0.03} />
	</>
);
const GYMF = mat('#d8a467');
const GYMF2 = mat('#cf9a5d');
const GYMW = mat('#e9dcc0');
const BENCH = mat('#3d6fb5');
const Gym: React.FC<{t: number; crowd?: number}> = ({t, crowd = 1}) => (
	<>
		<color attach="background" args={['#e9dcc0']} />
		<ambientLight intensity={0.65} color="#fff6ea" />
		<hemisphereLight args={['#ffffff', '#a08a6a', 0.45]} />
		<directionalLight position={[2, 9, 6]} intensity={0.85} color="#fff1d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
		{Array.from({length: 20}).map((_, i) => (
			<Box key={i} size={[1.2, 0.03, 14]} pos={[-12 + i * 1.2 + 0.6, -0.015, 0]} m={i % 2 ? GYMF : GYMF2} />
		))}
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={LINE}>
			<ringGeometry args={[2.0, 2.08, 48]} />
		</mesh>
		<Box size={[0.08, 0.01, 14]} pos={[0, 0.006, 0]} m={LINE} />
		<Box size={[24, 6, 0.2]} pos={[0, 3, -7.1]} m={GYMW} />
		<Box size={[0.2, 6, 14]} pos={[-12, 3, 0]} m={GYMW} />
		<Box size={[0.2, 6, 14]} pos={[12, 3, 0]} m={GYMW} />
		{[-8, -4, 0, 4, 8].map((x) => (
			<RBox key={x} size={[2.4, 1.4, 0.06]} pos={[x, 4.6, -7.0]} m={mat('#cfe9ff', {emissive: '#bfe0ff', emissiveIntensity: 0.6})} r={0.03} />
		))}
		<RBox size={[7, 0.9, 0.05]} pos={[0, 3.2, -6.95]} m={mat('#d9483b')} r={0.04} />
		{/* futsal goals 3 m */}
		<group scale={[1, 0.92, 0.5]}>
			<Goal x={-11.4} dir={-1} />
			<Goal x={11.4} dir={1} />
		</group>
		{/* benches with kids along the back wall */}
		<RBox size={[16, 0.45, 0.6]} pos={[0, 0.22, -6.3]} m={BENCH} r={0.05} />
		{crowd > 0 &&
			Array.from({length: 14}).map((_, i) => (
				<group key={i} position={[-7.5 + i * 1.15, 0.45 + Math.abs(Math.sin(t * 3 + i)) * 0.05 * crowd, -6.3]}>
					<mesh position={[0, 0.3, 0]} material={SHIRTS[i % SHIRTS.length]}>
						<capsuleGeometry args={[0.2, 0.3, 4, 8]} />
					</mesh>
					<mesh position={[0, 0.75, 0]} material={SKIN}>
						<sphereGeometry args={[0.16, 12, 10]} />
					</mesh>
				</group>
			))}
	</>
);
/** 2D overlay: gloves flying from coach to Sanya */
const Gloves: React.FC<{t: number; at: number; from: [number, number]; to: [number, number]}> = ({t, at, from, to}) => {
	if (t < at) return null;
	const k = clamp01((t - at) / 0.7);
	const x = lerp(from[0], to[0], k);
	const y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * 260;
	return (
		<g transform={`translate(${x} ${y}) rotate(${k * 540})`}>
			{[-30, 30].map((dx) => (
				<g key={dx} transform={`translate(${dx} 0)`}>
					<rect x={-26} y={-34} width={52} height={68} rx={18} fill="#f2c230" stroke={O} strokeWidth={6} />
					<rect x={-26} y={14} width={52} height={20} rx={6} fill="#2b2b2b" />
				</g>
			))}
		</g>
	);
};
const Sticker: React.FC<{t: number; at: number; text: string; x: number; y: number; r: number}> = ({t, at, text, x, y, r}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) rotate(${r}) scale(${back((t - at) / 0.3)})`}>
			<rect x={-text.length * 22 - 30} y={-50} width={text.length * 44 + 60} height={100} rx={16} fill="#d9483b" stroke={O} strokeWidth={8} />
			<text y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill="#fff">{text}</text>
		</g>
	);


// ================================================================ «Теплоконтроль» 1 «Удар» — cast
type FP = {x: number; y: number; s: number; face?: React.ComponentProps<typeof Char>['face']; armL?: [number, number]; armR?: [number, number]; bruise?: boolean; steam?: boolean};
const DamirT: React.FC<FP> = (p) => <Damir {...p} talk={useTalk('dam')} />;
const SeryT: React.FC<FP> = (p) => <Sery {...p} talk={useTalk('sery')} />;
const BekT: React.FC<FP> = (p) => <Bek {...p} talk={useTalk('bek')} />;
const MomT: React.FC<FP> = (p) => <MomK {...p} talk={useTalk('mom')} />;
const LTH = ['#2b2420'];
const Adult: React.FC<CP> = (p) => <SideChar frontHair="boss" hairColor="#6b6b6b" mustache jacket="#5a4a3a" pants="#2f3340" shoes="#2b2b2b" hat hatColor="#3f3833" phase={1.2} {...p} />;
const BekSide: React.FC<CP> = (p) => <SideChar frontHair="buzz" hairColor="#1b1410" jacket="#1b1715" pants="#1d2233" shoes="#2b2b2b" talk={useTalk('bek')} phase={2.1} {...p} />;

const flick = (t: number) => (hash(Math.floor(t * 9) + 3) > 0.22 ? 1 : 0.15);

// ---------------------------------------------------------------- yard: khrushchyovkas, garages, lamp, turnik, swings
const PANEL = mat('#b9b2a6');
const PANEL2 = mat('#a69f94');
const SNOWK = mat('#e8edf4');
const ASPH = mat('#4a4f5a');
const GAR = mat('#7d8a7a');
const GDOOR = ['#4f6b5a', '#5a6e8a', '#7a5a3a', '#6b6b6b', '#3f5a48'].map((c) => mat(c));
const RUST = mat('#8a5a3a');
const BAR_M = mat('#3a3f48');
const FRAME_W = mat('#f1ece2');
const CURT = ['#d9483b', '#e8a93a', '#6f9ad0', '#5f9e55', '#c98c55', '#f4f1ea', '#8a5a9a'].map((c) => mat(c, {emissive: c, emissiveIntensity: 0.25}));
const POT = mat('#b8643a');
const FLOWER = ['#d9483b', '#f2c230', '#e86aa0', '#f4f1ea'].map((c) => mat(c));
const LEAFK = mat('#4f8a47');
const LAUNDRY = ['#f4f1ea', '#6f9ad0', '#d9483b', '#e8a93a'].map((c) => mat(c));
const SEAM = mat('#8e877c');
const DOORK = mat('#6b4a32');
/** detailed 5-storey khrushchyovka: panel seams, framed windows with curtains and flowers, balconies with railings, laundry and flower boxes, entrances, antennas, drainpipes */
const Khrush: React.FC<{p: V3; w: number; ry?: number; seed?: number; t?: number}> = ({p, w, ry = 0, seed = 0, t = 0}) => {
	const cols = Math.floor(w / 3);
	const F = 5.02;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<Box size={[w, 14, 10]} pos={[0, 7, 0]} m={seed % 2 ? PANEL : PANEL2} />
			<Box size={[w + 0.4, 0.3, 10.4]} pos={[0, 14.15, 0]} m={SNOWK} />
			<Box size={[w + 0.2, 0.5, 10.2]} pos={[0, 0.25, 0]} m={SEAM} />
			{/* panel seams */}
			{Array.from({length: 5}).map((_, f) => <Box key={'h' + f} size={[w, 0.05, 0.04]} pos={[0, 2.8 * (f + 1), F]} m={SEAM} />)}
			{Array.from({length: cols + 1}).map((_, c) => <Box key={'v' + c} size={[0.05, 14, 0.04]} pos={[-w / 2 + c * 3, 7, F]} m={SEAM} />)}
			{Array.from({length: 5}).map((_, f) =>
				Array.from({length: cols}).map((_, c) => {
					const x = -w / 2 + 1.5 + c * 3;
					const y = 1.6 + f * 2.8;
					const id = seed * 97 + f * 13 + c;
					const lit = hash(id + Math.floor(t / 6 + hash(id) * 3)) > 0.42;
					const balcony = (c + f + seed) % 3 === 1 && f > 0;
					return (
						<group key={`${f}-${c}`}>
							<Box size={[1.5, 1.7, 0.05]} pos={[x, y, F + 0.01]} m={FRAME_W} />
							<Box size={[1.3, 1.5, 0.06]} pos={[x, y, F + 0.02]} m={lit ? WIN_ON : WIN_OFF} />
							<Box size={[0.05, 1.5, 0.08]} pos={[x, y, F + 0.04]} m={FRAME_W} />
							<Box size={[1.3, 0.05, 0.08]} pos={[x, y + 0.3, F + 0.04]} m={FRAME_W} />
							{lit && <Box size={[0.32, 1.3, 0.07]} pos={[x - 0.48, y - 0.05, F + 0.035]} m={CURT[id % 7]} />}
							{lit && <Box size={[0.32, 1.3, 0.07]} pos={[x + 0.48, y - 0.05, F + 0.035]} m={CURT[id % 7]} />}
							<Box size={[1.6, 0.08, 0.25]} pos={[x, y - 0.85, F + 0.12]} m={SNOWK} />
							{!balcony && hash(id + 5) > 0.55 && (
								<group position={[x + (hash(id) - 0.5) * 0.6, y - 0.62, F + 0.05]}>
									<Box size={[0.22, 0.2, 0.15]} pos={[0, 0, 0]} m={POT} />
									<mesh position={[0, 0.2, 0]} material={LEAFK}><sphereGeometry args={[0.15, 8, 6]} /></mesh>
									<mesh position={[0.05, 0.3, 0.06]} material={FLOWER[id % 4]}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
								</group>
							)}
							{balcony && (
								<group position={[x, y - 0.9, F]}>
									<Box size={[2.6, 0.14, 1.0]} pos={[0, 0, 0.5]} m={PANEL2} />
									<Box size={[2.6, 0.9, 0.05]} pos={[0, 0.5, 1.0]} m={hash(id + 2) > 0.5 ? BAR_M : mat('#8a6a4a')} />
									<Box size={[0.05, 0.9, 1.0]} pos={[-1.3, 0.5, 0.5]} m={BAR_M} />
									<Box size={[0.05, 0.9, 1.0]} pos={[1.3, 0.5, 0.5]} m={BAR_M} />
									<Box size={[2.7, 0.08, 1.1]} pos={[0, 0.98, 0.5]} m={SNOWK} />
									{/* flower box on the railing */}
									{hash(id + 9) > 0.4 && (
										<group position={[0, 1.05, 1.05]}>
											<Box size={[1.6, 0.18, 0.2]} pos={[0, 0, 0]} m={POT} />
											{Array.from({length: 5}).map((_, k) => (
												<mesh key={k} position={[-0.6 + k * 0.3, 0.16, 0]} material={FLOWER[(id + k) % 4]}>
													<sphereGeometry args={[0.09, 8, 6]} />
												</mesh>
											))}
										</group>
									)}
									{/* laundry line */}
									{hash(id + 11) > 0.55 && (
										<group position={[0, 1.6, 0.8]}>
											<Box size={[2.4, 0.01, 0.01]} pos={[0, 0.1, 0]} m={BAR_M} />
											{[-0.8, -0.2, 0.5].map((lx, k) => (
												<mesh key={k} position={[lx, -0.15, 0]} rotation={[Math.sin(t * 2 + id + k) * 0.25, 0, 0]} material={LAUNDRY[(id + k) % 4]}>
													<boxGeometry args={[0.4, 0.5, 0.02]} />
												</mesh>
											))}
										</group>
									)}
									{/* boxes / skis stored */}
									{hash(id + 13) > 0.6 && <Box size={[0.5, 0.4, 0.4]} pos={[0.9, 0.3, 0.5]} m={WOOD2} />}
								</group>
							)}
						</group>
					);
				}),
			)}
			{/* entrances: door, canopy, lamp, bench, number */}
			{[-w / 3, 0, w / 3].map((x, i) => (
				<group key={x}>
					<Box size={[1.4, 2.2, 0.08]} pos={[x, 1.1, F + 0.02]} m={DOORK} />
					<Box size={[0.08, 2.2, 0.1]} pos={[x, 1.1, F + 0.06]} m={BAR_M} />
					<Box size={[2.2, 0.14, 1.3]} pos={[x, 2.5, F + 0.65]} m={PANEL2} />
					<Box size={[2.3, 0.1, 1.4]} pos={[x, 2.62, F + 0.65]} m={SNOWK} />
					<Box size={[0.5, 0.3, 0.05]} pos={[x + 1.0, 2.0, F + 0.03]} m={mat('#2f4f86')} />
					<mesh position={[x, 2.35, F + 0.4]} material={LAMP}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
					<pointLight position={[x, 2.2, F + 0.9]} intensity={1.6} distance={5} decay={1.6} color="#ffd9a0" />
					<Box size={[1.6, 0.08, 0.4]} pos={[x + 2.2, 0.45, F + 1.2]} m={WOOD} />
					<Box size={[1.6, 0.4, 0.06]} pos={[x + 2.2, 0.7, F + 1.0]} m={WOOD} />
					{[-0.7, 0.7].map((bx) => <Box key={bx} size={[0.06, 0.45, 0.35]} pos={[x + 2.2 + bx, 0.22, F + 1.2]} m={BAR_M} />)}
					<Box size={[1.4, 0.4, 0.35]} pos={[x + 2.2, 0.66, F + 1.2]} m={SNOWK} />
				</group>
			))}
			{/* drainpipes */}
			{[-w / 2 + 0.3, w / 2 - 0.3].map((x) => (
				<mesh key={x} position={[x, 7, F + 0.15]} material={BAR_M}>
					<cylinderGeometry args={[0.08, 0.08, 14, 8]} />
				</mesh>
			))}
			{/* roof antennas + chimney with smoke */}
			{Array.from({length: Math.floor(w / 6)}).map((_, i) => (
				<group key={i} position={[-w / 2 + 3 + i * 6, 14.3, 2 - (i % 2) * 3]}>
					<Box size={[0.05, 1.6, 0.05]} pos={[0, 0.8, 0]} m={BAR_M} />
					<Box size={[1.0, 0.04, 0.04]} pos={[0, 1.4, 0]} m={BAR_M} />
					<Box size={[0.7, 0.04, 0.04]} pos={[0, 1.1, 0]} m={BAR_M} />
					<Box size={[0.4, 0.04, 0.04]} pos={[0, 0.8, 0]} m={BAR_M} />
				</group>
			))}
			<group position={[w / 4, 14.3, -2]}>
				<Box size={[0.8, 1.6, 0.8]} pos={[0, 0.8, 0]} m={mat('#8a4a3a')} />
				{Array.from({length: 6}).map((_, k) => {
					const ph = ((t * 0.25 + k / 6) % 1);
					return (
						<mesh key={k} position={[ph * 1.4, 1.8 + ph * 3, 0]} material={new THREE.MeshStandardMaterial({color: '#c9ced8', transparent: true, opacity: 0.5 * (1 - ph)})}>
							<sphereGeometry args={[0.3 + ph * 0.6, 10, 8]} />
						</mesh>
					);
				})}
			</group>
		</group>
	);
};
const ROOFG = mat('#5b6470');
const BRICK = mat('#9a5a44');
const BRICK2 = mat('#8a4e3a');
const ICE = new THREE.MeshStandardMaterial({color: '#dff1ff', transparent: true, opacity: 0.8, roughness: 0.2});
const TIRE = mat('#1d1d22');
/** prettier garage row: brick sides, ribbed double doors with frame, wicket door and padlock, number plate, sloped roof with snow and icicles */
const Garages: React.FC<{z: number}> = ({z}) => (
	<group position={[0, 0, z]}>
		{Array.from({length: 9}).map((_, i) => {
			const x = -14 + i * 3.4;
			const door = GDOOR[i % 5];
			const open = i === 6;
			return (
				<group key={i} position={[x, 0, 0]}>
					{/* brick body */}
					<Box size={[3.3, 2.6, 6]} pos={[0, 1.3, -3]} m={i % 2 ? BRICK : BRICK2} />
					{Array.from({length: 8}).map((_, r) => <Box key={r} size={[3.32, 0.02, 0.02]} pos={[0, 0.3 * (r + 1), 0.005]} m={mat('#c9a08a')} />)}
					{/* door frame */}
					<Box size={[2.9, 0.18, 0.12]} pos={[0, 2.3, 0.04]} m={BAR_M} />
					<Box size={[0.12, 2.3, 0.12]} pos={[-1.42, 1.15, 0.04]} m={BAR_M} />
					<Box size={[0.12, 2.3, 0.12]} pos={[1.42, 1.15, 0.04]} m={BAR_M} />
					{/* two leaves with ribs */}
					{[-1, 1].map((k) => (
						<group key={k} position={[k * 0.68, 1.1, open && k === 1 ? 0.5 : 0.06]} rotation={[0, open && k === 1 ? -1.1 : 0, 0]}>
							<Box size={[1.32, 2.1, 0.05]} pos={[0, 0, 0]} m={door} />
							{Array.from({length: 5}).map((_, r) => <Box key={r} size={[0.05, 2.0, 0.04]} pos={[-0.5 + r * 0.25, 0, 0.04]} m={door} />)}
							<Box size={[1.2, 0.06, 0.06]} pos={[0, 0.6, 0.05]} m={BAR_M} />
							<Box size={[1.2, 0.06, 0.06]} pos={[0, -0.6, 0.05]} m={BAR_M} />
						</group>
					))}
					{/* wicket door + lock */}
					<Box size={[0.6, 1.4, 0.03]} pos={[-0.62, 0.8, 0.12]} m={door} />
					<Box size={[0.08, 0.12, 0.06]} pos={[0.05, 1.1, 0.14]} m={mat('#c9a04a', {metalness: 0.6, roughness: 0.3})} />
					{/* number plate */}
					<Box size={[0.4, 0.26, 0.03]} pos={[1.0, 2.0, 0.12]} m={FRAME_W} />
					{/* rust patches */}
					{hash(i + 40) > 0.4 && <Box size={[0.5, 0.35, 0.07]} pos={[0.6, 0.35, 0.1]} m={RUST} />}
					{/* sloped roof + snow + icicles */}
					<mesh position={[0, 2.75, -3]} rotation={[0.08, 0, 0]} material={ROOFG}>
						<boxGeometry args={[3.5, 0.12, 6.6]} />
					</mesh>
					<mesh position={[0, 2.92, -3]} rotation={[0.08, 0, 0]} material={SNOWK}>
						<boxGeometry args={[3.5, 0.22, 6.6]} />
					</mesh>
					{Array.from({length: 4}).map((_, k) => (
						<mesh key={k} position={[-1.3 + k * 0.85 + hash(i * 4 + k) * 0.3, 2.48, 0.28]} rotation={[Math.PI, 0, 0]} material={ICE}>
							<coneGeometry args={[0.05, 0.25 + hash(i + k) * 0.35, 6]} />
						</mesh>
					))}
					{/* tyres / barrel next to some */}
					{i % 3 === 0 && (
						<group position={[1.55, 0, 0.6]}>
							<mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={TIRE}><torusGeometry args={[0.3, 0.12, 8, 16]} /></mesh>
							<mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]} material={TIRE}><torusGeometry args={[0.3, 0.12, 8, 16]} /></mesh>
						</group>
					)}
					{i % 4 === 2 && <mesh position={[-1.5, 0.45, 0.7]} material={mat('#3f5a8a')}><cylinderGeometry args={[0.3, 0.3, 0.9, 12]} /></mesh>}
					{open && <pointLight position={[0.6, 1.6, -1]} intensity={3} distance={5} color="#ffcf80" />}
				</group>
			);
		})}
		{/* little car in front of the open garage */}
		<group position={[6.4 + 0.4, 0, 1.6]} rotation={[0, 0.15, 0]}>
			<RBox size={[1.7, 0.6, 3.8]} pos={[0, 0.55, 0]} m={mat('#6f9ad0')} r={0.15} />
			<RBox size={[1.5, 0.5, 2.0]} pos={[0, 1.08, -0.2]} m={mat('#6f9ad0')} r={0.15} />
			<Box size={[1.4, 0.4, 0.05]} pos={[0, 1.08, 0.82]} m={GLASS} />
			<Box size={[1.6, 0.25, 1.8]} pos={[0, 1.38, -0.2]} m={SNOWK} />
			{[[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]].map(([wx, wz], k) => (
				<mesh key={k} position={[wx, 0.3, wz]} rotation={[0, 0, Math.PI / 2]} material={TIRE}><cylinderGeometry args={[0.3, 0.3, 0.2, 14]} /></mesh>
			))}
			<mesh position={[-0.55, 0.6, 1.92]} material={LAMP}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
			<mesh position={[0.55, 0.6, 1.92]} material={LAMP}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
		</group>
	</group>
);
const LampPost: React.FC<{p: V3; t: number; on?: number}> = ({p, t, on = 1}) => {
	const f = flick(t) * on;
	return (
		<group position={p}>
			<mesh position={[0, 2.4, 0]} material={DARK}>
				<cylinderGeometry args={[0.07, 0.1, 4.8, 8]} />
			</mesh>
			<RBox size={[0.6, 0.22, 0.34]} pos={[0.25, 4.8, 0]} m={DARK} r={0.05} />
			<mesh position={[0.25, 4.67, 0]} material={f > 0.5 ? LAMP : DARK}>
				<boxGeometry args={[0.46, 0.04, 0.26]} />
			</mesh>
			<pointLight position={[0.25, 4.5, 0.2]} color="#ffd9a0" intensity={14 * f} distance={14} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} />
		</group>
	);
};
const SnowFall: React.FC<{t: number; c?: V3; r?: number}> = ({t, c = [0, 0, 0], r = 8}) => (
	<>
		{Array.from({length: 120}).map((_, i) => {
			const k = (t * (0.15 + hash(i) * 0.1) + hash(i + 3)) % 1;
			return (
				<mesh key={i} position={[c[0] - r + hash(i + 7) * 2 * r + Math.sin(t + i) * 0.2, 6 - k * 6, c[2] - r + hash(i + 9) * 2 * r]} material={M.snow}>
					<sphereGeometry args={[0.03, 6, 4]} />
				</mesh>
			);
		})}
	</>
);
const DOGM = mat('#8a6a4a');
const DOGD = mat('#5a4030');
/** stray dog trotting across the yard */
const Dog: React.FC<{t: number; from: V3; to: V3; dur: number}> = ({t, from, to, dur}) => {
	const k = ((t / dur) % 1 + 1) % 1;
	const p = lv(from, to, k);
	const dir = Math.atan2(to[0] - from[0], to[2] - from[2]);
	const step = Math.sin(t * 12);
	return (
		<group position={p} rotation={[0, dir, 0]}>
			<mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} material={DOGM}><capsuleGeometry args={[0.16, 0.5, 4, 8]} /></mesh>
			<mesh position={[0, 0.62, 0.42]} material={DOGM}><sphereGeometry args={[0.15, 10, 8]} /></mesh>
			<mesh position={[0, 0.58, 0.56]} material={DOGD}><boxGeometry args={[0.1, 0.08, 0.14]} /></mesh>
			{[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.76, 0.38]} material={DOGD}><coneGeometry args={[0.05, 0.12, 6]} /></mesh>)}
			{[[-0.1, 0.25, 1], [0.1, 0.25, -1], [-0.1, -0.25, -1], [0.1, -0.25, 1]].map(([x, z, ph], i) => (
				<mesh key={i} position={[x, 0.2, z + step * 0.06 * ph]} rotation={[step * 0.4 * ph, 0, 0]} material={DOGD}><cylinderGeometry args={[0.04, 0.04, 0.4, 6]} /></mesh>
			))}
			<mesh position={[0, 0.6, -0.42]} rotation={[-0.8 + Math.sin(t * 8) * 0.3, 0, Math.sin(t * 10) * 0.4]} material={DOGM}><cylinderGeometry args={[0.03, 0.04, 0.35, 6]} /></mesh>
		</group>
	);
};
/** wires across the yard with crows */
const Wires: React.FC<{t: number}> = ({t}) => (
	<group>
		{[0, 0.25].map((dy, i) => (
			<mesh key={i} position={[0, 4.6 + dy, -1.5]} rotation={[0, 0, Math.PI / 2]} material={BAR_M}><cylinderGeometry args={[0.01, 0.01, 50, 4]} /></mesh>
		))}
		{[-6, -5.3, 3.5, 9].map((x, i) => (
			<group key={x} position={[x, 4.72, -1.5]} rotation={[0, Math.sin(t * 0.7 + i) * 0.4, 0]}>
				<mesh position={[0, 0.12, 0]} material={TIRE}><sphereGeometry args={[0.12, 8, 6]} /></mesh>
				<mesh position={[0.1, 0.24, 0]} material={TIRE}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
				<mesh position={[0.18, 0.23, 0]} rotation={[0, 0, -Math.PI / 2]} material={mat('#c9a04a')}><coneGeometry args={[0.025, 0.08, 5]} /></mesh>
			</group>
		))}
	</group>
);
const Yard: React.FC<{t: number; dark?: number}> = ({t, dark = 0}) => (
	<>
		<color attach="background" args={['#141a30']} />
		<fog attach="fog" args={['#141a30', 22, 70]} />
		<ambientLight intensity={0.28 - dark * 0.12} color="#8fa6d8" />
		<hemisphereLight args={['#9fb0e0', '#3a3f55', 0.3 - dark * 0.15]} />
		<directionalLight position={[-10, 14, 10]} intensity={0.25} color="#9ab8ff" />
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={SNOWK} receiveShadow>
			<planeGeometry args={[160, 160]} />
		</mesh>
		<Box size={[40, 0.02, 3]} pos={[0, 0, 2.2]} m={ASPH} />
		<Garages z={-4} />
		<LampPost p={[1.2, 0, -2.4]} t={t} />
		<Khrush p={[0, 0, -22]} w={42} seed={1} t={t} />
		<Khrush p={[-26, 0, 4]} w={36} ry={Math.PI / 2} seed={2} t={t} />
		<Khrush p={[26, 0, 4]} w={36} ry={-Math.PI / 2} seed={3} t={t} />
		{/* turnik */}
		<group position={[-7, 0, 7]}>
			{[-1.2, 1.2].map((x) => (
				<mesh key={x} position={[x, 1.25, 0]} material={BAR_M}>
					<cylinderGeometry args={[0.06, 0.06, 2.5, 8]} />
				</mesh>
			))}
			<mesh position={[0, 2.45, 0]} rotation={[0, 0, Math.PI / 2]} material={METAL}>
				<cylinderGeometry args={[0.03, 0.03, 2.5, 8]} />
			</mesh>
			<Box size={[3.6, 0.5, 0.4]} pos={[0, 0.25, 1.4]} m={WOOD2} />
		</group>
		{/* swings */}
		<group position={[6, 0, 7]}>
			{[-1, 1].map((x) => (
				<mesh key={x} position={[x, 1.2, 0]} rotation={[0, 0, x * 0.15]} material={BAR_M}>
					<cylinderGeometry args={[0.05, 0.05, 2.5, 8]} />
				</mesh>
			))}
			<mesh position={[0, 2.35, 0]} rotation={[0, 0, Math.PI / 2]} material={BAR_M}>
				<cylinderGeometry args={[0.05, 0.05, 2.3, 8]} />
			</mesh>
			<group position={[0, 2.35, 0]} rotation={[Math.sin(t * 0.9) * 0.12, 0, 0]}>
				<Box size={[0.02, 1.8, 0.02]} pos={[-0.3, -0.9, 0]} m={METAL} />
				<Box size={[0.02, 1.8, 0.02]} pos={[0.3, -0.9, 0]} m={METAL} />
				<Box size={[0.7, 0.06, 0.3]} pos={[0, -1.8, 0]} m={WOOD} />
			</group>
		</group>
		{/* snow heaps + bare trees */}
		{Array.from({length: 10}).map((_, i) => (
			<mesh key={i} position={[-18 + i * 4 + hash(i) * 2, 0.1, 10 + hash(i + 1) * 4]} scale={[1, 0.35, 0.8]} material={SNOWK}>
				<sphereGeometry args={[0.9, 12, 8]} />
			</mesh>
		))}
		{Array.from({length: 6}).map((_, i) => (
			<group key={i} position={[-15 + i * 6, 0, 13 + hash(i) * 3]}>
				<mesh position={[0, 1.8, 0]} material={TRUNK}>
					<cylinderGeometry args={[0.08, 0.14, 3.6, 6]} />
				</mesh>
				{[0.6, -0.5, 0.3].map((a, k) => (
					<mesh key={k} position={[a * 0.6, 3.0 + k * 0.3, 0]} rotation={[0, 0, -a * 1.2]} material={TRUNK}>
						<cylinderGeometry args={[0.03, 0.05, 1.4, 5]} />
					</mesh>
				))}
			</group>
		))}
		<Dog t={t} from={[-14, 0, 3.2]} to={[14, 0, 1.6]} dur={26} />
		<Wires t={t} />
		<SnowFall t={t} c={[0, 0, 2]} r={9} />
	</>
);

// ---------------------------------------------------------------- bridge at night
const WATER = mat('#16233d', {roughness: 0.3});
const DECK = mat('#5a5f68');
const Bridge: React.FC<{t: number}> = ({t}) => (
	<>
		<color attach="background" args={['#0f1528']} />
		<fog attach="fog" args={['#0f1528', 18, 60]} />
		<ambientLight intensity={0.4} color="#8fa6d8" />
		<pointLight position={[0, 4.5, 5]} color="#ffd9a0" intensity={10} distance={16} decay={1.3} />
		<hemisphereLight args={['#9fb0e0', '#1b2a44', 0.3]} />
		<directionalLight position={[0, 12, 10]} intensity={0.25} color="#9ab8ff" />
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]} material={WATER}>
			<planeGeometry args={[200, 200]} />
		</mesh>
		{Array.from({length: 30}).map((_, i) => (
			<Box key={i} size={[1.5 + hash(i) * 2, 0.02, 0.05]} pos={[-30 + hash(i + 1) * 60 + Math.sin(t * 0.5 + i) * 0.5, -3.98, -20 + hash(i + 2) * 40]} m={M.snow} />
		))}
		{/* deck */}
		<Box size={[60, 0.6, 6]} pos={[0, -0.3, 0]} m={DECK} />
		<Box size={[60, 0.04, 0.12]} pos={[0, 0.01, 0]} m={LINE} />
		{[-3.1, 3.1].map((z) => (
			<group key={z}>
				<Box size={[60, 0.08, 0.08]} pos={[0, 1.0, z]} m={BAR_M} />
				<Box size={[60, 0.06, 0.06]} pos={[0, 0.5, z]} m={BAR_M} />
				{Array.from({length: 31}).map((_, i) => (
					<Box key={i} size={[0.06, 1.0, 0.06]} pos={[-30 + i * 2, 0.5, z]} m={BAR_M} />
				))}
			</group>
		))}
		{/* piers */}
		{[-14, 0, 14].map((x) => (
			<Box key={x} size={[2, 4, 5]} pos={[x, -2.3, 0]} m={CONC} />
		))}
		{/* lamps */}
		{[-9, 9].map((x, i) => (
			<group key={x} position={[x, 0, -3.1]}>
				<mesh position={[0, 2.2, 0]} material={DARK}>
					<cylinderGeometry args={[0.07, 0.1, 4.4, 8]} />
				</mesh>
				<mesh position={[0, 4.45, 0]} material={LAMP}>
					<sphereGeometry args={[0.2, 12, 8]} />
				</mesh>
				<pointLight position={[0, 4.2, 0.5]} color="#ffd9a0" intensity={12 * (i === 0 ? flick(t + 7) : 1)} distance={14} decay={1.4} />
			</group>
		))}
		{/* far city lights */}
		{Array.from({length: 40}).map((_, i) => (
			<Box key={i} size={[0.5, 0.5, 0.05]} pos={[-40 + hash(i) * 80, 1 + hash(i + 1) * 8, -45]} m={hash(i + 2) > 0.4 ? WIN_ON : WIN_OFF} />
		))}
		<SnowFall t={t} c={[0, 0, 1]} r={8} />
	</>
);

// ---------------------------------------------------------------- overlays
const Fist: React.FC<{t: number; at: number; dur?: number}> = ({t, at, dur = 0.5}) => {
	if (t < at - 2) return null;
	const k = clamp01((t - at + 2) / 2);
	const hit = t > at ? clamp01((t - at) / dur) : 0;
	const sc = 0.5 + k * 0.6 + hit * 1.4;
	return (
		<g transform={`translate(540 ${880 + Math.sin(t * 2) * 6}) scale(${sc})`} opacity={1 - hit * 0.6}>
			<path d="M -150 -40 Q -160 -120 -90 -130 L 110 -130 Q 170 -120 160 -40 L 150 90 Q 140 150 60 150 L -80 150 Q -150 140 -150 60 Z" fill={C.skin} stroke={O} strokeWidth={10} strokeLinejoin="round" />
			{[-90, -30, 30, 90].map((x) => (
				<path key={x} d={`M ${x - 26} -126 Q ${x} -150 ${x + 26} -126 L ${x + 26} -20`} fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" />
			))}
			<path d="M -150 30 Q -60 10 20 40 Q 60 60 40 100" fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" />
			<path d="M -150 140 L -170 260 L 150 260 L 140 150" fill={LTH[0]} stroke={O} strokeWidth={10} strokeLinejoin="round" />
		</g>
	);
};
const RankPlate: React.FC<{t: number; at: number; out?: number; title: string; sub: string; y?: number}> = ({t, at, out = 1e9, title, sub, y = BAR + 150}) =>
	t < at || t > out ? null : (
		<g transform={`translate(540 ${y}) scale(${back((t - at) / 0.35)})`}>
			<text y={-20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={72} fill="#fff" stroke={O} strokeWidth={10} paintOrder="stroke">{title}</text>
			<rect x={-250} y={6} width={500} height={70} rx={10} fill="#b8322a" stroke="#5a1410" strokeWidth={5} />
			<text y={54} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={38} letterSpacing={2} fill="#fbe9d0">{sub}</text>
		</g>
	);
const Note: React.FC<{t: number; at: number; lines: {text: string; at: number}[]}> = ({t, at, lines}) =>
	t < at ? null : (
		<g transform={`translate(540 ${900 + 300 * (1 - ease((t - at) / 0.6))}) rotate(${-6 + 6 * ease((t - at) / 0.6)})`}>
			<rect x={-300} y={-260} width={600} height={520} fill="#efe6cf" stroke={O} strokeWidth={8} />
			{Array.from({length: 8}).map((_, i) => (
				<line key={i} x1={-270} y1={-180 + i * 60} x2={270} y2={-180 + i * 60} stroke="#a8b8d0" strokeWidth={3} />
			))}
			<line x1={-230} y1={-250} x2={-230} y2={250} stroke="#d9483b" strokeWidth={3} />
			{lines.map((l, i) =>
				t < l.at ? null : (
					<text key={i} x={-200} y={-140 + i * 110} fontFamily="'Comic Sans MS', 'Segoe Print', cursive" fontWeight={700} fontSize={70} fill="#1f3f8f" opacity={clamp01((t - l.at) / 0.3)}>
						{l.text}
					</text>
				),
			)}
		</g>
	);
const Ringing: React.FC<{t: number; at: number; out: number}> = ({t, at, out}) =>
	t < at || t > out ? null : (
		<g opacity={0.5 * (1 - clamp01((t - out + 0.6) / 0.6))}>
			{[0, 1, 2].map((i) => {
				const k = ((t - at) * 0.8 + i / 3) % 1;
				return <circle key={i} cx={540} cy={760} r={100 + k * 600} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - k} />;
			})}
		</g>
	);
const Choice: React.FC<{t: number; at: number; n: string; name: string; x: number; col: string}> = ({t, at, n, name, x, col}) =>
	t < at ? null : (
		<g transform={`translate(${x} 760) scale(${back((t - at) / 0.35)})`}>
			<rect x={-220} y={-150} width={440} height={300} rx={36} fill={col} stroke={O} strokeWidth={10} />
			<text y={10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={150} fill="#fff" stroke={O} strokeWidth={10} paintOrder="stroke">{n}</text>
			<text y={110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={60} fill="#fff" stroke={O} strokeWidth={8} paintOrder="stroke">{name}</text>
		</g>
	);
/** projected window opening of the bedroom back wall, used as a clip for whoever is outside */
const WindowClip: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => {
	const cam = React.useContext(CamCtx);
	const pts: V3[] = [[0.0, 0.9, -3.05], [1.4, 0.9, -3.05], [1.4, 2.4, -3.05], [0.0, 2.4, -3.05]];
	const p = pts.map((q) => proj(cam, q));
	return (
		<g>
			<clipPath id={id}>
				<path d={`M ${p.map((q) => `${q[0]} ${q[1]}`).join(' L ')} Z`} />
			</clipPath>
			<g clipPath={`url(#${id})`}>{children}</g>
		</g>
	);
};
const BedroomK: React.FC<{t: number; night?: number}> = ({t, night = 0}) => (
	<>
		<color attach="background" args={['#1d2b4f']} />
		<ambientLight intensity={0.5 - night * 0.3} color="#fff2df" />
		<hemisphereLight args={['#fff4e0', '#8a5a3a', 0.5 - night * 0.3]} />
		<directionalLight position={[1.2, 3, -6]} intensity={0.5} color="#9ab8ff" />
		{night < 0.5 && <pointLight position={[0.3, 2.6, 0.6]} intensity={6} distance={8} decay={1.6} color="#ffd9a0" castShadow />}
		<Room />
		<Window />
		<Snow t={t} />
		<Bed />
		<Rug />
		<Desk t={t} />
		<Shelf />
		<Picture />
		<Pendant t={t} />
	</>
);

// ================================================================ серия 2: декорации 1974 года
const UAZ_Y = mat('#e8c23a');
const UAZ_B = mat('#2f5fae');
const GLASSD = mat('#26324a', {roughness: 0.25, metalness: 0.3});
const CHROME = mat('#c9ced6', {roughness: 0.3, metalness: 0.7});
const HEAD_ON = mat('#fff4c8', {emissive: '#ffe7a0', emissiveIntensity: 2});
const BLUE_ON = mat('#5aa0ff', {emissive: '#3d86ff', emissiveIntensity: 3});
const BLUE_OFF = mat('#2b4a7a');
const WHEEL = mat('#1d1d22');
const KOPEIKA = mat('#c0603e');
const KOPEIKA2 = mat('#e6d8b8');

const Wheel: React.FC<{p: V3; r?: number}> = ({p, r = 0.36}) => (
	<group position={p}>
		<mesh rotation={[Math.PI / 2, 0, 0]} material={WHEEL} castShadow>
			<cylinderGeometry args={[r, r, 0.26, 18]} />
		</mesh>
		<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, p[2] > 0 ? 0.135 : -0.135]} material={CHROME}>
			<cylinderGeometry args={[r * 0.45, r * 0.45, 0.02, 14]} />
		</mesh>
	</group>
);
/** Militia UAZ-469 «бобик»: yellow body, blue stripe, roof beacon. Faces +x. */
const Uaz: React.FC<{p: V3; ry?: number; t: number; beacon?: boolean}> = ({p, ry = 0, t, beacon = true}) => {
	const on = beacon && Math.floor(t * 4) % 2 === 0;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<RBox size={[3.9, 0.9, 1.8]} pos={[0, 0.9, 0]} m={UAZ_Y} r={0.12} />
			<RBox size={[2.5, 0.85, 1.74]} pos={[-0.55, 1.75, 0]} m={UAZ_Y} r={0.1} />
			<Box size={[3.92, 0.18, 1.82]} pos={[0, 0.95, 0]} m={UAZ_B} />
			{/* windows */}
			<Box size={[0.05, 0.6, 1.5]} pos={[0.72, 1.8, 0]} m={GLASSD} />
			{[-0.95, 0.15].map((x) => [-0.88, 0.88].map((z) => <Box key={`${x}${z}`} size={[0.9, 0.5, 0.03]} pos={[x, 1.82, z]} m={GLASSD} />))}
			{/* hood ribs, grille, headlights, bumper */}
			<Box size={[0.05, 0.5, 1.3]} pos={[1.96, 0.95, 0]} m={DARK} />
			{[-0.62, 0.62].map((z) => (
				<mesh key={z} position={[1.97, 1.0, z]} rotation={[0, 0, Math.PI / 2]} material={HEAD_ON}>
					<cylinderGeometry args={[0.13, 0.13, 0.05, 16]} />
				</mesh>
			))}
			<Box size={[0.12, 0.14, 1.9]} pos={[2.0, 0.5, 0]} m={DARK} />
			<Box size={[0.12, 0.14, 1.9]} pos={[-2.0, 0.5, 0]} m={DARK} />
			{/* spare wheel on the back */}
			<mesh position={[-2.05, 1.05, 0.4]} rotation={[0, 0, Math.PI / 2]} material={WHEEL}>
				<cylinderGeometry args={[0.34, 0.34, 0.22, 16]} />
			</mesh>
			{/* roof: beacon + snow */}
			<Box size={[2.3, 0.06, 1.6]} pos={[-0.55, 2.2, 0]} m={SNOWK} />
			<mesh position={[0.2, 2.35, 0]} material={on ? BLUE_ON : BLUE_OFF}>
				<cylinderGeometry args={[0.13, 0.15, 0.24, 16]} />
			</mesh>
			{on && <pointLight position={[0.2, 2.6, 0]} color="#4d8dff" intensity={9} distance={9} decay={1.5} />}
			<pointLight position={[2.6, 1.0, 0]} color="#fff0c0" intensity={4} distance={7} decay={1.6} />
			{[[1.3, -0.82], [1.3, 0.82], [-1.3, -0.82], [-1.3, 0.82]].map(([x, z], i) => <Wheel key={i} p={[x, 0.36, z]} />)}
		</group>
	);
};
/** ВАЗ-2101 «копейка» under snow. Faces +x. */
const Kopeika: React.FC<{p: V3; ry?: number; col?: THREE.Material}> = ({p, ry = 0, col = KOPEIKA}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<RBox size={[4.0, 0.62, 1.6]} pos={[0, 0.62, 0]} m={col} r={0.14} />
		<RBox size={[2.0, 0.55, 1.46]} pos={[-0.2, 1.18, 0]} m={col} r={0.12} />
		<Box size={[1.7, 0.4, 1.5]} pos={[-0.2, 1.2, 0]} m={GLASSD} />
		<RBox size={[2.0, 0.12, 1.5]} pos={[-0.2, 1.48, 0]} m={SNOWK} r={0.05} />
		<RBox size={[1.0, 0.08, 1.5]} pos={[1.45, 0.96, 0]} m={SNOWK} r={0.03} />
		<Box size={[0.06, 0.26, 1.2]} pos={[2.0, 0.62, 0]} m={CHROME} />
		{[-0.55, 0.55].map((z) => (
			<mesh key={z} position={[2.02, 0.66, z]} rotation={[0, 0, Math.PI / 2]} material={KOPEIKA2}>
				<cylinderGeometry args={[0.11, 0.11, 0.04, 14]} />
			</mesh>
		))}
		<Box size={[0.08, 0.1, 1.7]} pos={[2.05, 0.38, 0]} m={CHROME} />
		<Box size={[0.08, 0.1, 1.7]} pos={[-2.05, 0.38, 0]} m={CHROME} />
		{[[1.25, -0.72], [1.25, 0.72], [-1.25, -0.72], [-1.25, 0.72]].map(([x, z], i) => <Wheel key={i} p={[x, 0.3, z]} r={0.3} />)}
		<mesh position={[0, 0.05, 1.1]} scale={[2.2, 0.3, 0.5]} material={SNOWK}><sphereGeometry args={[1, 10, 6]} /></mesh>
	</group>
);
/** Fire barrel by the garages. */
const FireBarrel: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		<mesh position={[0, 0.45, 0]} material={RUST} castShadow>
			<cylinderGeometry args={[0.32, 0.3, 0.9, 16]} />
		</mesh>
		{[0.2, 0.7].map((y) => (
			<mesh key={y} position={[0, y, 0]} material={DARK}>
				<torusGeometry args={[0.32, 0.025, 6, 20]} />
			</mesh>
		))}
		<pointLight position={[0, 1.3, 0]} color="#ff8a3a" intensity={9 + 3 * Math.sin(t * 13) + 2 * Math.sin(t * 7.3)} distance={8} decay={1.5} castShadow />
	</group>
);
const Flames: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<Pin p={p}>
		{(x, y, ppm) => (
			<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
				{[0, 1, 2, 3, 4].map((i) => {
					const h = 90 + 50 * Math.sin(t * 9 + i * 1.7) + 25 * Math.sin(t * 15 + i);
					const dx = (i - 2) * 26;
					return <path key={i} d={`M ${dx - 34} 0 Q ${dx - 30} ${-h * 0.5} ${dx + Math.sin(t * 6 + i) * 14} ${-h} Q ${dx + 30} ${-h * 0.5} ${dx + 34} 0 Z`} fill={i % 2 ? '#f2c230' : '#e8642a'} stroke={O} strokeWidth={5} strokeLinejoin="round" />;
				})}
				{[0, 1, 2].map((i) => {
					const k = (t * 0.8 + i / 3) % 1;
					return <circle key={i} cx={Math.sin(t * 3 + i * 2) * 30} cy={-120 - k * 200} r={5} fill="#ffb347" opacity={1 - k} />;
				})}
			</g>
		)}
	</Pin>
);
/** Chinese flower thermos + lid-cup, the 70s classic. */
const Thermos: React.FC<{x: number; y: number; s: number; pour?: number; t: number}> = ({x, y, s, pour = 0, t}) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${-70 * pour})`}>
		<rect x={-34} y={-150} width={68} height={150} rx={14} fill="#3f8a6a" stroke={O} strokeWidth={7} />
		<circle cx={-6} cy={-80} r={14} fill="#d9483b" stroke={O} strokeWidth={4} />
		<circle cx={14} cy={-56} r={10} fill="#f2c230" stroke={O} strokeWidth={4} />
		<path d="M -6 -66 Q 4 -40 14 -46" stroke="#2f5a45" strokeWidth={4} fill="none" />
		<rect x={-24} y={-176} width={48} height={28} rx={6} fill="#c9ced6" stroke={O} strokeWidth={6} />
		{pour > 0.6 && <path d={`M 0 -178 Q ${-30 + Math.sin(t * 20) * 3} -200 -40 -150`} stroke="#c98c55" strokeWidth={8} fill="none" opacity={0.85} />}
	</g>
);
const TeaCup: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -30 -50 L 30 -50 L 24 0 L -24 0 Z" fill="#c9ced6" stroke={O} strokeWidth={6} strokeLinejoin="round" />
		{[0, 1].map((i) => {
			const k = (t * 0.7 + i * 0.5) % 1;
			return <path key={i} d={`M ${-8 + i * 14} ${-60 - k * 60} q 10 -14 0 -28`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6 * (1 - k)} />;
		})}
	</g>
);
/** Single bare bulb on a wire (behind the garages). */
const Bulb: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const sw = Math.sin(t * 1.3) * 0.08;
	const f = flick(t * 0.4 + 3);
	return (
		<group position={p}>
			<group rotation={[0, 0, sw]}>
				<Box size={[0.015, 0.7, 0.015]} pos={[0, -0.35, 0]} m={DARK} />
				<mesh position={[0, -0.75, 0]} material={f > 0.5 ? LAMP : DARK}>
					<sphereGeometry args={[0.07, 12, 10]} />
				</mesh>
				<pointLight position={[0, -0.85, 0.1]} color="#ffcf80" intensity={7 * f} distance={6} decay={1.5} castShadow shadow-mapSize={[1024, 1024]} />
			</group>
		</group>
	);
};
/** School №17: three floors, big windows, porch, flag. */
const SCH = mat('#e6c99a');
const SCH2 = mat('#d6b47e');
const SchoolYard: React.FC<{t: number}> = ({t}) => (
	<>
		<color attach="background" args={['#b9c7dd']} />
		<fog attach="fog" args={['#b9c7dd', 25, 80]} />
		<ambientLight intensity={0.6} color="#eef3ff" />
		<hemisphereLight args={['#f4f6ff', '#8a8f9a', 0.5]} />
		<directionalLight position={[-8, 10, 8]} intensity={0.9} color="#fff1d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={SNOWK} receiveShadow>
			<planeGeometry args={[160, 160]} />
		</mesh>
		<Box size={[40, 0.02, 3.2]} pos={[0, 0, 3.4]} m={ASPH} />
		<group position={[0, 0, -9]}>
			<Box size={[26, 9.6, 8]} pos={[0, 4.8, -4]} m={SCH} />
			<Box size={[26.2, 0.4, 8.2]} pos={[0, 9.7, -4]} m={SCH2} />
			<Box size={[26.4, 0.25, 8.4]} pos={[0, 10.0, -4]} m={SNOWK} />
			{Array.from({length: 3}).map((_, f) =>
				Array.from({length: 8}).map((_, c) => {
					const x = -11 + c * 3.15;
					if (f === 0 && Math.abs(x) < 2) return null;
					return (
						<group key={`${f}${c}`}>
							<Box size={[2.0, 2.0, 0.06]} pos={[x, 1.8 + f * 3, 0.01]} m={FRAME_W} />
							<Box size={[1.8, 1.8, 0.07]} pos={[x, 1.8 + f * 3, 0.02]} m={hash(f * 8 + c) > 0.5 ? WIN_ON : WIN_OFF} />
							<Box size={[0.06, 1.8, 0.09]} pos={[x, 1.8 + f * 3, 0.04]} m={FRAME_W} />
							<Box size={[1.8, 0.06, 0.09]} pos={[x, 2.3 + f * 3, 0.04]} m={FRAME_W} />
							<Box size={[2.1, 0.08, 0.25]} pos={[x, 0.8 + f * 3, 0.12]} m={SNOWK} />
						</group>
					);
				}),
			)}
			{/* porch with columns and canopy */}
			<Box size={[4.4, 0.3, 2.2]} pos={[0, 0.15, 1.1]} m={CONC} />
			<Box size={[3.6, 0.15, 1.6]} pos={[0, 0.37, 0.9]} m={CONC} />
			{[-1.8, 1.8].map((x) => (
				<mesh key={x} position={[x, 1.6, 1.9]} material={KOPEIKA2} castShadow>
					<cylinderGeometry args={[0.16, 0.16, 2.8, 14]} />
				</mesh>
			))}
			<Box size={[4.6, 0.3, 2.4]} pos={[0, 3.1, 1.1]} m={SCH2} />
			<Box size={[4.7, 0.12, 2.5]} pos={[0, 3.31, 1.1]} m={SNOWK} />
			<Box size={[1.8, 2.4, 0.1]} pos={[0, 1.5, 0.02]} m={DOORK} />
			{/* flag pole */}
			<group position={[7, 0, 3]}>
				<mesh position={[0, 4, 0]} material={METAL}><cylinderGeometry args={[0.05, 0.06, 8, 8]} /></mesh>
				<group position={[0, 7.4, 0]} rotation={[0, Math.sin(t * 1.4) * 0.25, 0]}>
					<Box size={[1.4, 0.9, 0.02]} pos={[0.72, 0, 0]} m={M.red} />
				</group>
			</group>
		</group>
		{/* fence + bare trees */}
		{Array.from({length: 18}).map((_, i) => <Box key={i} size={[0.05, 1.1, 0.05]} pos={[-17 + i * 2, 0.55, 5.4]} m={BAR_M} />)}
		<Box size={[36, 0.05, 0.05]} pos={[0, 1.05, 5.4]} m={BAR_M} />
		<Box size={[36, 0.05, 0.05]} pos={[0, 0.4, 5.4]} m={BAR_M} />
		{[-9, -5.5, 5.5, 10].map((x, i) => (
			<group key={i} position={[x, 0, -3.5 - hash(i) * 1.5]}>
				<mesh position={[0, 1.8, 0]} material={TRUNK}><cylinderGeometry args={[0.08, 0.14, 3.6, 6]} /></mesh>
				{[0.6, -0.5, 0.3].map((a, k) => (
					<mesh key={k} position={[a * 0.6, 3.0 + k * 0.3, 0]} rotation={[0, 0, -a * 1.2]} material={TRUNK}><cylinderGeometry args={[0.03, 0.05, 1.4, 5]} /></mesh>
				))}
			</group>
		))}
		<Khrush p={[-34, 0, -20]} w={30} seed={4} t={t} />
		<Khrush p={[34, 0, -20]} w={30} seed={5} t={t} />
		<Uaz p={[-3.2, 0, -1.2]} t={t} />
		<SnowFall t={t} c={[0, 0, 2]} r={9} />
	</>
);
/** Soviet kitchen, 1974: oilcloth, gas stove, ZIL fridge, wall clock, calendar, radio point. */
const OILCLOTH = mat('#f4f1ea');
const TILEW = mat('#cfe0d8');
const ENAMEL = mat('#f4f6f6');
const KETTLE = mat('#d9483b', {roughness: 0.4});
const Kitchen74: React.FC<{t: number}> = ({t}) => (
	<>
		<color attach="background" args={['#1d2b4f']} />
		<ambientLight intensity={0.35} color="#fff2df" />
		<hemisphereLight args={['#fff4e0', '#8a5a3a', 0.35]} />
		<directionalLight position={[1.2, 3, -6]} intensity={0.35} color="#9ab8ff" />
		<pointLight position={[0.2, 2.55, -0.4]} intensity={7} distance={8} decay={1.6} color="#ffd9a0" castShadow shadow-mapSize={[1024, 1024]} />
		<Room />
		<Window />
		<Snow t={t} />
		<Pendant t={t} />
		{/* tiled splash band */}
		{Array.from({length: 12}).map((_, i) => <Box key={i} size={[0.24, 0.24, 0.02]} pos={[1.75 + (i % 6) * 0.25, 1.1 + Math.floor(i / 6) * 0.25, -2.99]} m={TILEW} />)}
		{/* gas stove + kettle + pot */}
		<group position={[2.4, 0, -2.6]}>
			<RBox size={[0.9, 0.85, 0.6]} pos={[0, 0.43, 0]} m={ENAMEL} r={0.04} />
			<Box size={[0.7, 0.3, 0.02]} pos={[0, 0.4, 0.31]} m={DARK} />
			{[[-0.2, -0.12], [0.2, -0.12], [-0.2, 0.14], [0.2, 0.14]].map(([x, z], i) => (
				<mesh key={i} position={[x, 0.87, z]} material={DARK}><torusGeometry args={[0.08, 0.015, 6, 16]} /></mesh>
			))}
			<mesh position={[-0.2, 0.98, -0.12]} material={KETTLE}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
			<mesh position={[-0.06, 1.02, -0.12]} rotation={[0, 0, -0.9]} material={KETTLE}><cylinderGeometry args={[0.02, 0.03, 0.14, 8]} /></mesh>
			<mesh position={[0.2, 0.97, 0.14]} material={ENAMEL}><cylinderGeometry args={[0.13, 0.12, 0.18, 16]} /></mesh>
		</group>
		{/* ZIL fridge */}
		<group position={[-2.5, 0, -2.55]}>
			<RBox size={[0.7, 1.55, 0.62]} pos={[0, 0.78, 0]} m={ENAMEL} r={0.14} />
			<Box size={[0.05, 0.3, 0.06]} pos={[0.3, 1.1, 0.32]} m={CHROME} />
			<Box size={[0.5, 0.08, 0.02]} pos={[0, 1.35, 0.32]} m={CHROME} />
		</group>
		{/* table with checkered oilcloth + stools */}
		<group position={[-0.6, 0, -0.9]}>
			<RBox size={[1.3, 0.06, 0.85]} pos={[0, 0.74, 0]} m={OILCLOTH} r={0.02} />
			{Array.from({length: 5}).map((_, i) => <Box key={i} size={[0.1, 0.005, 0.86]} pos={[-0.52 + i * 0.26, 0.775, 0]} m={M.red} />)}
			{[[-0.58, -0.36], [0.58, -0.36], [-0.58, 0.36], [0.58, 0.36]].map(([x, z], i) => <Box key={i} size={[0.05, 0.72, 0.05]} pos={[x, 0.36, z]} m={WOOD2} />)}
			{[-0.95, 0.95].map((x) => (
				<group key={x} position={[x, 0, 0.1]}>
					<RBox size={[0.36, 0.05, 0.36]} pos={[0, 0.46, 0]} m={WOOD} r={0.02} />
					{[[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].map(([a, b], i) => <Box key={i} size={[0.03, 0.46, 0.03]} pos={[a, 0.23, b]} m={WOOD2} />)}
				</group>
			))}
			<mesh position={[0.3, 0.84, -0.2]} material={mat('#f4f1ea')}><cylinderGeometry args={[0.06, 0.05, 0.14, 12]} /></mesh>
			<mesh position={[-0.3, 0.8, -0.25]} material={mat('#c98c55')}><boxGeometry args={[0.22, 0.08, 0.12]} /></mesh>
		</group>
		{/* door to the hallway on the back wall, left */}
		<Box size={[0.95, 2.15, 0.05]} pos={[-1.75, 1.08, -2.98]} m={mat('#2a2622')} />
		<Box size={[1.05, 0.08, 0.08]} pos={[-1.75, 2.18, -2.96]} m={M.cream} />
		{[-2.26, -1.24].map((x) => <Box key={x} size={[0.08, 2.18, 0.08]} pos={[x, 1.09, -2.96]} m={M.cream} />)}
	</>
);
/** wall clock with pendulum + weights, wall calendar 1974, radio point — 2D on the kitchen walls */
const KitchenDetails: React.FC<{t: number}> = ({t}) => (
	<>
		<Pin p={[-0.6, 2.35, -2.98]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
					<path d="M -50 -70 L 0 -100 L 50 -70 L 50 40 L -50 40 Z" fill="#9c6338" stroke={O} strokeWidth={6} strokeLinejoin="round" />
					<circle cy={-20} r={36} fill="#f4f1ea" stroke={O} strokeWidth={5} />
					<path d={`M 0 -20 L ${Math.sin(t * 0.3) * 22} ${-20 - Math.cos(t * 0.3) * 22} M 0 -20 L ${Math.sin(t * 0.03 + 2) * 14} ${-20 - Math.cos(t * 0.03 + 2) * 14}`} stroke={O} strokeWidth={5} strokeLinecap="round" />
					<g transform={`translate(0 40) rotate(${Math.sin(t * 4.2) * 14})`}>
						<line y2={90} stroke={O} strokeWidth={4} />
						<circle cy={95} r={13} fill="#e8a93a" stroke={O} strokeWidth={4} />
					</g>
					{[-22, 22].map((dx, i) => (
						<g key={dx}>
							<line x1={dx} y1={40} x2={dx} y2={110 + i * 30} stroke={O} strokeWidth={3} />
							<rect x={dx - 8} y={110 + i * 30} width={16} height={34} rx={4} fill="#5a5f68" stroke={O} strokeWidth={4} />
						</g>
					))}
				</g>
			)}
		</Pin>
		<Pin p={[2.4, 2.25, -2.98]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
					<rect x={-60} y={-80} width={120} height={150} fill="#f4f1ea" stroke={O} strokeWidth={5} />
					<rect x={-60} y={-80} width={120} height={36} fill="#d9483b" stroke={O} strokeWidth={5} />
					<text y={-52} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill="#fff">1974</text>
					<text y={-6} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill={O}>ЯНВАРЬ</text>
					{Array.from({length: 20}).map((_, i) => <rect key={i} x={-48 + (i % 5) * 20} y={8 + Math.floor(i / 5) * 14} width={12} height={8} fill={i === 13 ? '#d9483b' : '#9aa3b5'} />)}
				</g>
			)}
		</Pin>
		<Pin p={[1.0, 2.75, -2.98]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
					<rect x={-46} y={-36} width={92} height={64} rx={8} fill="#7a4a2a" stroke={O} strokeWidth={5} />
					<rect x={-36} y={-26} width={52} height={44} rx={4} fill="#c98c55" />
					{[-18, -8, 2].map((dx) => <line key={dx} x1={-30} y1={dx + 2} x2={10} y2={dx + 2} stroke={O} strokeWidth={3} />)}
					<circle cx={30} cy={-4} r={8} fill={O} />
				</g>
			)}
		</Pin>
	</>
);
/** Entrance of a khrushchevka at night: door, canopy with snow, bulb, bench, mailbox, scratched «ТЯП-ЛЯП». */
const DOORP = mat('#6b4a32');
const Podezd: React.FC<{t: number}> = ({t}) => (
	<>
		<color attach="background" args={['#141a30']} />
		<fog attach="fog" args={['#141a30', 14, 50]} />
		<ambientLight intensity={0.22} color="#8fa6d8" />
		<hemisphereLight args={['#9fb0e0', '#3a3f55', 0.22]} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={SNOWK} receiveShadow>
			<planeGeometry args={[80, 80]} />
		</mesh>
		<Box size={[16, 8.4, 0.4]} pos={[0, 4.2, -3.2]} m={PANEL} />
		{Array.from({length: 3}).map((_, f) => <Box key={f} size={[16, 0.05, 0.04]} pos={[0, 2.8 * (f + 1), -2.98]} m={SEAM} />)}
		{[-6, -3, 3, 6].map((x) => <Box key={x} size={[0.05, 8.4, 0.04]} pos={[x, 4.2, -2.98]} m={SEAM} />)}
		{[-4.5, 4.5].map((x, i) => (
			<group key={x}>
				<Box size={[1.5, 1.7, 0.05]} pos={[x, 4.4, -2.98]} m={FRAME_W} />
				<Box size={[1.3, 1.5, 0.06]} pos={[x, 4.4, -2.96]} m={i ? WIN_ON : WIN_OFF} />
			</group>
		))}
		{/* door + steps + canopy */}
		<Box size={[1.4, 2.2, 0.08]} pos={[0, 1.2, -2.98]} m={DOORP} />
		<Box size={[0.08, 0.4, 0.1]} pos={[0.5, 1.2, -2.9]} m={CHROME} />
		<Box size={[2.4, 0.2, 1.4]} pos={[0, 0.1, -2.3]} m={CONC} />
		<Box size={[2.6, 0.14, 1.6]} pos={[0, 2.75, -2.3]} m={CONC} />
		<Box size={[2.7, 0.18, 1.7]} pos={[0, 2.9, -2.3]} m={SNOWK} />
		{Array.from({length: 6}).map((_, i) => (
			<mesh key={i} position={[-1.1 + i * 0.44, 2.6 - (i % 3) * 0.06, -1.55]} material={ICE}>
				<coneGeometry args={[0.035, 0.18 + (i % 3) * 0.08, 6]} />
			</mesh>
		))}
		<mesh position={[0, 2.45, -2.8]} material={flick(t * 0.6) > 0.5 ? LAMP : DARK}><sphereGeometry args={[0.08, 12, 10]} /></mesh>
		<pointLight position={[0, 2.3, -2.4]} color="#ffcf80" intensity={7 * flick(t * 0.6)} distance={7} decay={1.5} castShadow shadow-mapSize={[1024, 1024]} />
		{/* bench + trash bin */}
		<group position={[2.6, 0, -1.6]}>
			<Box size={[1.6, 0.06, 0.4]} pos={[0, 0.45, 0]} m={WOOD} />
			<Box size={[1.6, 0.3, 0.05]} pos={[0, 0.7, -0.2]} m={WOOD} />
			<Box size={[1.6, 0.06, 0.4]} pos={[0, 0.5, 0]} m={SNOWK} />
			{[-0.7, 0.7].map((x) => <Box key={x} size={[0.06, 0.45, 0.35]} pos={[x, 0.22, 0]} m={BAR_M} />)}
		</group>
		<mesh position={[-2.2, 0.4, -2.2]} material={mat('#5a6e8a')}><cylinderGeometry args={[0.28, 0.24, 0.8, 14]} /></mesh>
		<Kopeika p={[-4.6, 0, 1.2]} ry={0.2} />
		<SnowFall t={t} c={[0, 0, 0]} r={7} />
	</>
);
const PodezdDetails: React.FC = () => (
	<>
		<Pin p={[0, 2.35, -2.9]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
					<rect x={-70} y={-30} width={140} height={44} rx={6} fill="#2f5fae" stroke={O} strokeWidth={5} />
					<text y={2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill="#fff">кв. 37–54</text>
				</g>
			)}
		</Pin>
		<Pin p={[-1.7, 1.4, -2.98]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400}) rotate(-6)`}>
					<text textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontWeight={700} fontSize={46} fill="none" stroke="#e8e2d6" strokeWidth={3}>ТЯП-ЛЯП</text>
				</g>
			)}
		</Pin>
		<Pin p={[1.3, 1.6, -2.98]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400}) rotate(3)`}>
					<rect x={-46} y={-56} width={92} height={112} fill="#f4f1ea" stroke={O} strokeWidth={4} />
					<text y={-28} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={16} fill={O}>ОБЪЯВЛЕНИЕ</text>
					{[0, 1, 2, 3].map((i) => <line key={i} x1={-34} y1={-8 + i * 14} x2={34 - (i % 2) * 14} y2={-8 + i * 14} stroke="#9aa3b5" strokeWidth={4} />)}
				</g>
			)}
		</Pin>
	</>
);
/** «МИЛИЦИЯ» lettering on the UAZ door */
const UazText: React.FC<{p: V3}> = ({p}) => (
	<Pin p={p}>
		{(x, y, ppm) => (
			<text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={ppm * 0.26} fill="#fff" stroke="#1d3a78" strokeWidth={ppm * 0.03} paintOrder="stroke">МИЛИЦИЯ</text>
		)}
	</Pin>
);
/** old photo card (kindergarten / little brother) */
const Photo: React.FC<{t: number; at: number; x: number; y: number; rot: number; caption: string; out?: number; children: React.ReactNode}> = ({t, at, x, y, rot, caption, out = 1e9, children}) =>
	t < at || t > out ? null : (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${back((t - at) / 0.4)})`}>
			<rect x={-200} y={-170} width={400} height={360} fill="#f4eee0" stroke={O} strokeWidth={8} />
			<rect x={-175} y={-145} width={350} height={260} fill="#e6c98a" />
			<g style={{filter: 'sepia(0.6)'}}>{children}</g>
			<text y={160} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontWeight={700} fontSize={30} fill={O}>{caption}</text>
		</g>
	);
/** shaking hands close-up */
const ShakyHands: React.FC<{t: number; at: number}> = ({t, at}) => {
	if (t < at) return null;
	const k = ease((t - at) / 0.4);
	const j = Math.sin(t * 46) * 5 + Math.sin(t * 31) * 3;
	return (
		<g opacity={k}>
			<rect width={VW} height={VH} fill="#0b0f1c" opacity={0.75} />
			{[-1, 1].map((d) => (
				<g key={d} transform={`translate(${540 + d * 170 + j * d} ${1050 + j}) rotate(${d * 12})`}>
					<rect x={-70} y={40} width={140} height={420} rx={30} fill={LTH[0]} stroke={O} strokeWidth={9} />
					<path d="M -90 -60 Q -100 -150 -40 -160 L 50 -160 Q 100 -150 95 -70 L 90 50 L -85 50 Z" fill={C.skin} stroke={O} strokeWidth={9} strokeLinejoin="round" />
					{[-55, -18, 18, 55].map((fx) => <path key={fx} d={`M ${fx} -158 L ${fx} -230 Q ${fx} -255 ${fx + 14} -232 L ${fx + 14} -150`} fill={C.skin} stroke={O} strokeWidth={8} strokeLinejoin="round" />)}
					<ellipse cx={-10} cy={-90} rx={34} ry={20} fill="#9b6aa8" opacity={0.55} />
				</g>
			))}
		</g>
	);
};
const Choice2: React.FC<{t: number; at: number; n: string; l1: string; l2: string; x: number; col: string}> = ({t, at, n, l1, l2, x, col}) =>
	t < at ? null : (
		<g transform={`translate(${x} 760) scale(${back((t - at) / 0.35)})`}>
			<rect x={-235} y={-170} width={470} height={340} rx={36} fill={col} stroke={O} strokeWidth={10} />
			<text y={-10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={140} fill="#fff" stroke={O} strokeWidth={10} paintOrder="stroke">{n}</text>
			<text y={70} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={42} fill="#fff" stroke={O} strokeWidth={7} paintOrder="stroke">{l1}</text>
			<text y={122} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={42} fill="#fff" stroke={O} strokeWidth={7} paintOrder="stroke">{l2}</text>
		</g>
	);
const USHK = ['#3f3833', '#5b5650', '#4a3a30'];
const UchT: React.FC<FP> = (p) => <Uchastkovy {...p} talk={useTalk('uch')} />;
const SisT: React.FC<FP> = (p) => <Sister {...p} talk={useTalk('sis')} />;


// ================================================================ «Анкета»: декорации
const CRT = mat('#e6dfcf');
const CRT2 = mat('#cfc6b2');
const SCREEN_ON = mat('#3a6fd0', {emissive: '#3a6fd0', emissiveIntensity: 1.2});
const CARPET = mat('#8a2a2a');
/** grandma's flat: wall carpet, bed, old desk with a CRT monitor and a beige tower */
const GrandmaRoom: React.FC<{t: number; night?: number}> = ({t, night = 1}) => (
	<>
		<color attach="background" args={['#1d2b4f']} />
		<ambientLight intensity={0.42 - night * 0.18} color="#fff2df" />
		<hemisphereLight args={['#fff4e0', '#8a5a3a', 0.4 - night * 0.15]} />
		<directionalLight position={[1.2, 3, -6]} intensity={0.35} color="#9ab8ff" />
		<pointLight position={[1.8, 1.4, -1.6]} intensity={2.5 + 0.5 * Math.sin(t * 7)} distance={5} decay={1.6} color="#7fa8ff" />
		{night < 0.5 && <pointLight position={[0.3, 2.6, 0.6]} intensity={6} distance={8} decay={1.6} color="#ffd9a0" castShadow />}
		<Room />
		<Window />
		<Snow t={t} />
		<Bed />
		<Rug />
		<Pendant t={t} />
		{/* wall carpet above the bed */}
		<Box size={[0.04, 1.4, 2.0]} pos={[-3.0, 1.55, -1.75]} m={CARPET} />
		{/* desk */}
		<group position={[1.95, 0, -2.4]}>
			<RBox size={[1.5, 0.07, 0.75]} pos={[0, 0.76, 0]} m={WOOD2} r={0.02} />
			{[-0.68, 0.68].map((x) => [-0.3, 0.3].map((z) => <Box key={`${x}${z}`} size={[0.06, 0.74, 0.06]} pos={[x, 0.37, z]} m={WOOD} />))}
			{/* CRT monitor */}
			<RBox size={[0.62, 0.52, 0.55]} pos={[-0.15, 1.08, -0.05]} m={CRT} r={0.06} />
			<RBox size={[0.4, 0.34, 0.3]} pos={[-0.15, 1.06, -0.38]} m={CRT2} r={0.08} />
			<Box size={[0.5, 0.38, 0.02]} pos={[-0.15, 1.1, 0.23]} m={SCREEN_ON} />
			<Box size={[0.3, 0.04, 0.25]} pos={[-0.15, 0.81, 0.0]} m={CRT2} />
			{/* keyboard + mouse */}
			<Box size={[0.48, 0.03, 0.16]} pos={[-0.15, 0.81, 0.28]} m={CRT} />
			<RBox size={[0.06, 0.03, 0.1]} pos={[0.2, 0.81, 0.28]} m={CRT} r={0.015} />
			{/* tower */}
			<RBox size={[0.22, 0.48, 0.5]} pos={[0.52, 1.04, -0.08]} m={CRT} r={0.02} />
			<Box size={[0.1, 0.02, 0.01]} pos={[0.52, 1.18, 0.18]} m={DARK} />
			{/* webcam + mic */}
			<RBox size={[0.08, 0.06, 0.06]} pos={[-0.15, 1.38, 0.05]} m={DARK} r={0.02} />
			<mesh position={[0.18, 0.9, 0.1]} material={DARK}><cylinderGeometry args={[0.03, 0.04, 0.16, 10]} /></mesh>
		</group>
		{/* stool */}
		<group position={[1.75, 0, -1.55]}>
			<RBox size={[0.4, 0.05, 0.4]} pos={[0, 0.46, 0]} m={WOOD} r={0.02} />
			{[[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map(([a, b], i) => <Box key={i} size={[0.04, 0.46, 0.04]} pos={[a, 0.23, b]} m={WOOD2} />)}
		</group>
	</>
);
/** carpet pattern + stream UI on the CRT screen */
const GrandmaRoomDetails: React.FC<{t: number; viewers: number; lag?: boolean}> = ({t, viewers, lag}) => (
	<>
		<Pin p={[-2.97, 1.55, -1.75]}>
			{(x, y, ppm) => (
				<g transform={`translate(${x} ${y}) scale(${ppm / 400})`} opacity={0.85}>
					{[0, 1, 2].map((r) =>
						[0, 1].map((c) => (
							<g key={`${r}${c}`} transform={`translate(${-60 + c * 120} ${-150 + r * 150})`}>
								<path d="M 0 -50 L 40 0 L 0 50 L -40 0 Z" fill="#e8a93a" stroke="#3b2a22" strokeWidth={4} />
								<path d="M 0 -26 L 20 0 L 0 26 L -20 0 Z" fill="#2f4f86" />
							</g>
						)),
					)}
				</g>
			)}
		</Pin>
		<Pin p={[1.8, 1.1, -2.16]}>
			{(x, y, ppm) => {
				const fr = lag ? Math.floor(t * 1.5) / 1.5 : t;
				return (
					<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
						<rect x={-92} y={-68} width={184} height={136} fill="#1b2a4a" />
						<rect x={-86} y={-62} width={120} height={86} fill="#3d6fb5" />
						<circle cx={-26 + Math.sin(fr * 2) * 30} cy={-20} r={14} fill="#f2c230" />
						<rect x={40} y={-62} width={46} height={124} fill="#0f1a30" />
						{[0, 1, 2, 3].map((i) => <rect key={i} x={44} y={-54 + i * 26} width={30 + (i % 2) * 8} height={8} fill="#9fb7d6" />)}
						<rect x={-86} y={34} width={56} height={22} rx={4} fill="#d9483b" />
						<text x={-58} y={50} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={14} fill="#fff">LIVE</text>
						<text x={0} y={52} fontFamily="Inter" fontWeight={900} fontSize={18} fill="#fff">👁 {viewers}</text>
						{lag && <g transform={`translate(-26 -20) rotate(${(t * 360) % 360})`}><circle r={16} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="60 40" /></g>}
					</g>
				);
			}}
		</Pin>
	</>
);
/** grey smoke rising from the tower */
const Smoke: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => (
	<Pin p={p}>
		{(x, y, ppm) => (
			<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
				{Array.from({length: 9}).map((_, i) => {
					const ph = (t * 0.5 + i / 9) % 1;
					return <circle key={i} cx={Math.sin(t * 2 + i) * 30 * ph} cy={-ph * 520} r={(30 + ph * 90) * k} fill="#8a8f99" opacity={(1 - ph) * 0.65 * k} stroke={OL} strokeWidth={4} strokeOpacity={0.3} />;
				})}
			</g>
		)}
	</Pin>
);
/** papers on the desks: the questionnaire */
const Paper: React.FC<{p: V3; mine?: boolean}> = ({p, mine}) => (
	<Pin p={p}>
		{(x, y, ppm) => (
			<g transform={`translate(${x} ${y}) scale(${ppm / 400}) skewX(-20)`}>
				<rect x={-40} y={-16} width={80} height={30} fill="#f7f8fa" stroke={OL} strokeWidth={3} />
				{[0, 1].map((i) => <line key={i} x1={-32} y1={-6 + i * 10} x2={24} y2={-6 + i * 10} stroke={mine ? '#d9483b' : '#9aa3b5'} strokeWidth={3} />)}
			</g>
		)}
	</Pin>
);
const BoardText: React.FC = () => (
	<Pin p={[0, 2.1, -4.32]}>
		{(x, y, ppm) => (
			<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
				<text textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={64} fill="#f4f1ea" opacity={0.9}>Кем я стану,</text>
				<text y={84} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={64} fill="#f4f1ea" opacity={0.9}>когда вырасту?</text>
			</g>
		)}
	</Pin>
);
const GalT: React.FC<FP> = (p) => <GalinaP {...p} talk={useTalk('gal')} />;
const GoshaKT: React.FC<FP> = (p) => <GoshaKid {...p} talk={useTalk('gosha')} />;
const BabT: React.FC<FP & {towel?: boolean}> = (p) => <Babushka {...p} talk={useTalk('bab')} />;
const KID_HAIR = ['buzz', 'curly', 'pigtails', 'quiff', 'long', 'crew'] as const;
const KID_COL = ['#3d6fb5', '#5f9e55', '#e8a93a', '#8a5a9a', '#d9483b', '#2f4f86'];
const ClassKid: React.FC<FP & {k: number}> = ({k, ...p}) => <Char legL={0} legR={0} armS={0.8} legS={0.8} legGap={22} legW={0.82} {...p} hair={KID_HAIR[k % 6]} hairColor={['#2b211d', '#7a4a2a', '#d9b06a', '#1b1410'][k % 4]} jacket={KID_COL[k % 6]} pants="#2f3340" kid headS={0.95} bodyS={0.85} headDrop={10} />;
const DeskFront = (x: number, z: number) => <Quad pts={[[x - 0.65, 0.52, z + 0.3], [x + 0.65, 0.52, z + 0.3], [x + 0.65, 0.78, z + 0.3], [x - 0.65, 0.78, z + 0.3]]} fill="#d9b07a" />;

// ================================================================ «Анкета»: ещё декорации
const TI = (i: number) => WORDS[i]?.start ?? 0;
const LED_P = mat('#c04bff', {emissive: '#c04bff', emissiveIntensity: 2.2});
const LED_B = mat('#3aa0ff', {emissive: '#3aa0ff', emissiveIntensity: 2.2});
const MON = mat('#14161f');
const MON_ON = mat('#2a3b6e', {emissive: '#3a5aa8', emissiveIntensity: 1.1});
const CARD = mat('#c9a06a');
const CARD2 = mat('#b98f5c');
const TAPE = mat('#e8d9b0');
/** grown-up streamer room: wide desk, two monitors, LED strips, mic arm, ring light, chair, shelf with figures */
const StreamerRoom: React.FC<{t: number; dim?: number}> = ({t, dim = 0}) => (
	<>
		<color attach="background" args={['#1d2b4f']} />
		<ambientLight intensity={0.22 - dim * 0.1} color="#e6dcff" />
		<hemisphereLight args={['#c9b8ff', '#2b2240', 0.25]} />
		<pointLight position={[-2.2, 2.6, -2.6]} intensity={6} distance={7} decay={1.5} color="#c04bff" />
		<pointLight position={[2.4, 2.6, -2.6]} intensity={6} distance={7} decay={1.5} color="#3aa0ff" />
		<pointLight position={[0, 1.7, 0.6]} intensity={4 - dim * 2} distance={5} decay={1.5} color="#fff1dc" castShadow />
		<Room />
		<Window />
		<Snow t={t} />
		{/* LED strips under the ceiling and behind the desk */}
		<Box size={[6, 0.04, 0.04]} pos={[0, 3.12, -2.95]} m={Math.sin(t * 1.5) > 0 ? LED_P : LED_B} />
		<Box size={[0.04, 0.04, 6]} pos={[-2.95, 3.12, 0.4]} m={LED_P} />
		<Box size={[0.04, 0.04, 6]} pos={[2.95, 3.12, 0.4]} m={LED_B} />
		{/* shelf with figures + acoustic panels */}
		<group position={[-2.2, 0, -2.85]}>
			<Box size={[1.2, 0.05, 0.25]} pos={[0, 1.9, 0]} m={WOOD2} />
			{[-0.4, -0.1, 0.25].map((x, i) => (
				<group key={i} position={[x, 1.92, 0]}>
					<mesh position={[0, 0.12, 0]} material={SHIRTS[i * 2]}><cylinderGeometry args={[0.06, 0.07, 0.2, 10]} /></mesh>
					<mesh position={[0, 0.27, 0]} material={SKIN}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
				</group>
			))}
			{[0, 1].map((r) => [0, 1, 2].map((c) => <Box key={`${r}${c}`} size={[0.34, 0.34, 0.06]} pos={[-0.4 + c * 0.4, 1.0 + r * 0.4, 0.02]} m={(r + c) % 2 ? mat('#3b2a5a') : mat('#2a2244')} />))}
		</group>
		{/* desk with two monitors facing the streamer (backs to the camera) */}
		<group position={[0, 0, -0.6]}>
			<RBox size={[2.2, 0.07, 0.8]} pos={[0, 0.78, 0]} m={DARK} r={0.02} />
			{[-1.0, 1.0].map((x) => <Box key={x} size={[0.06, 0.76, 0.7]} pos={[x, 0.38, 0]} m={DARK} />)}
			{[-0.62, 0.62].map((x, i) => (
				<group key={x} position={[x, 0, 0.12]} rotation={[0, i ? -0.35 : 0.35, 0]}>
					<RBox size={[0.7, 0.42, 0.04]} pos={[0, 1.18, 0]} m={MON} r={0.02} />
					<Box size={[0.66, 0.38, 0.01]} pos={[0, 1.18, -0.025]} m={MON_ON} />
					<Box size={[0.04, 0.3, 0.04]} pos={[0, 0.94, 0.02]} m={MON} />
				</group>
			))}
			{/* mic arm */}
			<mesh position={[0.35, 1.05, 0.25]} rotation={[0.4, 0, -0.3]} material={MON}><cylinderGeometry args={[0.015, 0.015, 0.6, 8]} /></mesh>
			<mesh position={[0.25, 1.32, 0.38]} material={MON}><cylinderGeometry args={[0.05, 0.05, 0.16, 12]} /></mesh>
			{/* keyboard with RGB */}
			<Box size={[0.5, 0.03, 0.16]} pos={[0, 0.82, 0.18]} m={Math.sin(t * 3) > 0 ? LED_P : LED_B} />
		</group>
		{/* ring light behind the camera side */}
		<group position={[-1.6, 0, 0.6]}>
			<mesh position={[0, 0.8, 0]} material={MON}><cylinderGeometry args={[0.02, 0.02, 1.6, 8]} /></mesh>
			<mesh position={[0, 1.7, 0]} rotation={[0, 0.5, 0]} material={LAMP}><torusGeometry args={[0.25, 0.03, 8, 30]} /></mesh>
		</group>
	</>
);
/** empty new flat: bare walls, a bulb, cardboard boxes up to the ceiling */
const NewFlat: React.FC<{t: number}> = ({t}) => (
	<>
		<color attach="background" args={['#9fb7d6']} />
		<ambientLight intensity={0.55} color="#fff6ea" />
		<hemisphereLight args={['#ffffff', '#8a7a6a', 0.4]} />
		<directionalLight position={[1, 3, -6]} intensity={0.6} color="#fff4e0" castShadow />
		<Room />
		<Bulb p={[0, 3.2, -0.5]} t={t} />
		{[
			[-2.3, -2.4, 3], [-1.6, -2.5, 4], [-2.4, -1.5, 2], [2.4, -2.4, 4], [1.7, -2.5, 2], [2.4, -1.4, 3], [-2.3, 0.4, 2], [2.3, 0.6, 1],
		].map(([x, z, h], i) => (
			<group key={i}>
				{Array.from({length: h}).map((_, k) => (
					<group key={k}>
						<RBox size={[0.62, 0.48, 0.55]} pos={[x + (k % 2) * 0.04, 0.24 + k * 0.49, z]} m={(i + k) % 2 ? CARD : CARD2} r={0.02} />
						<Box size={[0.64, 0.05, 0.12]} pos={[x + (k % 2) * 0.04, 0.48 + k * 0.49, z]} m={TAPE} />
					</group>
				))}
			</group>
		))}
		{/* bare windowsill area */}
		<RBox size={[1.8, 0.07, 0.36]} pos={[0.7, 0.86, -2.86]} m={M.cream} r={0.03} />
		<RBox size={[1.56, 0.1, 0.16]} pos={[0.7, 0.88, -3.0]} m={M.cream} r={0.03} />
		<RBox size={[1.56, 0.1, 0.16]} pos={[0.7, 2.42, -3.0]} m={M.cream} r={0.03} />
		<RBox size={[0.1, 1.6, 0.16]} pos={[-0.03, 1.65, -3.0]} m={M.cream} r={0.03} />
		<RBox size={[0.1, 1.6, 0.16]} pos={[1.43, 1.65, -3.0]} m={M.cream} r={0.03} />
	</>
);
const BoxLabels: React.FC = () => (
	<>
		{[[-2.3, 0.75, -2.12, 'КУХНЯ'], [2.4, 1.24, -2.12, 'КОМП!'], [-1.6, 1.24, -2.22, 'КНИГИ'], [2.4, 0.75, -1.12, 'БАБУШКА']].map(([x, y, z, l], i) => (
			<Pin key={i} p={[x as number, y as number, z as number]}>
				{(px, py, ppm) => (
					<text x={px} y={py} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={ppm * 0.1} fill="#3b2a22" transform={`rotate(-4 ${px} ${py})`}>{l}</text>
				)}
			</Pin>
		))}
	</>
);

// ---------------------------------------------------------------- overlays
const LiveBadge: React.FC<{n: string; x?: number; y?: number; s?: number}> = ({n, x = 60, y = BAR + 50, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect width={120} height={54} rx={10} fill="#e0312b" />
		<text x={60} y={38} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">LIVE</text>
		<rect x={132} width={60 + n.length * 22} height={54} rx={10} fill="#000" opacity={0.65} />
		<text x={150} y={38} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">👁 {n}</text>
	</g>
);
const Counter: React.FC<{t: number; at: number; from: number; to: number; dur?: number; y?: number}> = ({t, at, from, to, dur = 1.2, y = BAR + 300}) => {
	if (t < at) return null;
	const v = Math.round(lerp(from, to, ease((t - at) / dur)));
	return (
		<g transform={`translate(540 ${y}) scale(${back((t - at) / 0.35)})`}>
			<rect x={-300} y={-80} width={600} height={160} rx={30} fill="#1b1d2a" stroke={O} strokeWidth={8} />
			<circle cx={-220} cy={0} r={22} fill="#e0312b" opacity={0.6 + 0.4 * Math.sin(t * 8)} />
			<text x={40} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={92} fill="#fff">{v.toLocaleString('ru-RU')}</text>
		</g>
	);
};
const Donation: React.FC<{t: number; at: number; name: string; sum: string; lines: string[]; small?: string[]; smallAt?: number; zoom?: number}> = ({t, at, name, sum, lines, small, smallAt = 1e9, zoom = 0}) => {
	if (t < at) return null;
	const k = back((t - at) / 0.4);
	const zs = 1 + zoom * 0.22;
	return (
		<g transform={`translate(540 ${lerp(BAR + 290, BAR + 340, zoom)}) scale(${k * zs * 0.92})`}>
			<rect x={-400} y={-190} width={800} height={small ? 420 : 300} rx={30} fill="#2a1f3d" stroke="#c04bff" strokeWidth={8} />
			<circle cx={-310} cy={-100} r={56} fill="#f4ead6" stroke={O} strokeWidth={6} />
			<g transform="translate(-310 14) scale(0.2)">
				<Char x={0} y={0} s={1} hair="wife" hairColor="#6b4a32" glasses jacket="#3d6fb5" headOnly face="smile" headS={0.82} bodyS={1.12} headDrop={18} />
			</g>
			<text x={-230} y={-118} fontFamily="Inter" fontWeight={900} fontSize={44} fill="#fff">{name}</text>
			<text x={-230} y={-66} fontFamily="Inter" fontWeight={900} fontSize={40} fill="#f5c542">{sum}</text>
			{lines.map((l, i) => (
				<text key={i} x={-350} y={10 + i * 56} fontFamily="Inter" fontWeight={800} fontSize={44} fill="#fff">{l}</text>
			))}
			{small &&
				small.map((l, i) => (
					<text key={i} x={-350} y={150 + i * 34} fontFamily="Inter" fontWeight={600} fontSize={26} fill="#c9bfe0" opacity={t > smallAt ? 1 : 0.55}>{l}</text>
				))}
		</g>
	);
};
type Msg = {nick: string; col: string; text: string; at: number; big?: boolean};
const Chat: React.FC<{t: number; msgs: Msg[]; x?: number}> = ({t, msgs, x = 600}) => {
	const shown = msgs.filter((m) => t >= m.at).slice(-9);
	return (
		<g>
			<rect x={x} y={BAR + 130} width={VW - x - 30} height={900} rx={24} fill="#0e0b16" opacity={0.86} stroke="#c04bff" strokeWidth={4} />
			<text x={x + 30} y={BAR + 185} fontFamily="Inter" fontWeight={900} fontSize={30} fill="#c9bfe0">ЧАТ</text>
			{shown.map((m, i) => {
				const y = BAR + 250 + i * 92;
				const k = ease((t - m.at) / 0.2);
				return (
					<g key={i} opacity={k} transform={`translate(${(1 - k) * 40} 0)`}>
						{m.big && <rect x={x + 14} y={y - 46} width={VW - x - 58} height={84} rx={12} fill="#d9483b" opacity={0.35} />}
						<text x={x + 30} y={y - 10} fontFamily="Inter" fontWeight={900} fontSize={26} fill={m.col}>{m.nick}</text>
						<text x={x + 30} y={y + 26} fontFamily="Inter" fontWeight={800} fontSize={m.big ? 34 : 28} fill="#fff">{m.text}</text>
					</g>
				);
			})}
		</g>
	);
};
const Avatar: React.FC<{x: number; y: number; t: number; at: number; label: string; children: React.ReactNode}> = ({x, y, t, at, label, children}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) scale(${back((t - at) / 0.35)})`}>
			<circle r={100} fill="#f4ead6" stroke={O} strokeWidth={8} />
			<clipPath id={`av${x}`}><circle r={96} /></clipPath>
			<g clipPath={`url(#av${x})`}>{children}</g>
			<rect x={-110} y={110} width={220} height={52} rx={12} fill="#1b1d2a" />
			<text y={146} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">{label}</text>
		</g>
	);
const Stamp: React.FC<{t: number; at: number; text: string; x: number; y: number; r: number; col?: string}> = ({t, at, text, x, y, r, col = '#2f4f86'}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) rotate(${r}) scale(${back((t - at) / 0.3)})`}>
			<rect x={-190} y={-70} width={380} height={140} fill="#f7f8fa" stroke={O} strokeWidth={6} />
			<text y={-24} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#7a7f8a">Кем я стану?</text>
			<text y={40} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill={col} style={{fontStyle: 'italic'}}>{text}</text>
		</g>
	);
const Icon: React.FC<{t: number; at: number; x: number; y: number; label: string; children: React.ReactNode}> = ({t, at, x, y, label, children}) =>
	t < at ? null : (
		<g transform={`translate(${x} ${y}) scale(${back((t - at) / 0.35)})`}>
			<circle r={130} fill="#f4ead6" stroke={O} strokeWidth={8} />
			{children}
			<rect x={-150} y={140} width={300} height={56} rx={14} fill="#1b1d2a" />
			<text y={178} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#fff">{label}</text>
		</g>
	);
const Choice3: React.FC<{t: number; at: number; n: string; l1: string; l2: string; x: number; col: string}> = ({t, at, n, l1, l2, x, col}) =>
	t < at ? null : (
		<g transform={`translate(${x} 800) scale(${back((t - at) / 0.35)})`}>
			<rect x={-235} y={-170} width={470} height={340} rx={36} fill={col} stroke={O} strokeWidth={10} />
			<text y={-10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={140} fill="#fff" stroke={O} strokeWidth={10} paintOrder="stroke">{n}</text>
			<text y={70} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff" stroke={O} strokeWidth={7} paintOrder="stroke">{l1}</text>
			<text y={120} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff" stroke={O} strokeWidth={7} paintOrder="stroke">{l2}</text>
		</g>
	);
const ShnBigT: React.FC<FP> = (p) => <ShnBig {...p} />;
/** the streamer at his desk, facing the camera; desk front hides legs */
const StreamerAtDesk: React.FC<{t: number; face: React.ComponentProps<typeof Char>['face']}> = ({face}) => (
	<>
		<At x={0} z={-1.15} h={0.92}>{(sx, sy, s) => <ShnBigT x={sx} y={sy} s={s} face={face} armL={[40, 60]} armR={[40, 60]} />}</At>
		<Quad pts={[[-1.1, 0.0, -0.2], [1.1, 0.0, -0.2], [1.1, 0.81, -0.2], [-1.1, 0.81, -0.2]]} fill="#1b1d2a" />
		<Quad pts={[[-0.25, 0.82, -0.32], [0.25, 0.82, -0.32], [0.25, 0.85, -0.42], [-0.25, 0.85, -0.42]]} fill="#c04bff" sw={3} />
	</>
);
const streamCam = (t: number, dur: number, push = 0.6): Cam => ({pos: [0, 1.45, lerp(2.6, 2.6 - push, ease(t / dur))], look: [0, 1.3, -1.2], fov: 50});
const GOSHA_COL = '#ff6a5a';

const sc: Scene7[] = [];

// 1. hook: 8 years later, the streamer's room, a donation from «Галина Петровна»
{
	const at = 0;
	const don = TI(9) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t, dur) => streamCam(t, dur, 0.8),
		world: (t) => <StreamerRoom t={t} />,
		flat: (t) => <StreamerAtDesk t={t} face={t > don ? 'shock' : 'smile'} />,
		over: (t) => (
			<>
				<LiveBadge n="50 000" />
				{t < don && <Big text="УЧИТЕЛЬНИЦА" t={t} at={0.1} y={BAR + 260} size={96} color="#f5c542" />}
				<Big text="ЧЕРЕЗ 8 ЛЕТ" t={t} at={TI(6) - at} out={don} y={BAR + 380} size={90} color="#fff" />
				<Donation t={t} at={don} name="Галина Петровна" sum="100 ₽" lines={['…']} />
			</>
		),
	});
}

// 2. fifth grade: questionnaires, «врач, юрист, футболист… стример»
{
	const at = TI(14);
	const papers = TI(19) - at;
	sc.push({
		at,
		grade: 'warm',
		cam: (t) => (t < papers - 0.1 ? {pos: lv([0, 3.4, 6.2], [0, 2.6, 4.4], ease(t / 2.5)), look: [0, 1.0, -1.6], fov: 58} : {pos: lv([0.0, 2.1, 0.7], [0.0, 1.95, 0.35], ease((t - papers) / 5)), look: [0, 0.95, -0.9], fov: 52}),
		world: (t) => <Classroom t={t} />,
		flat: (t) => {
			const seats: [number, number][] = [[-2.6, -2.2], [0, -2.2], [2.6, -2.2], [-2.6, -0.6], [2.6, -0.6], [-2.6, 1.0], [0, 1.0], [2.6, 1.0]];
			return (
				<>
					<BoardText />
					<At x={1.6} z={-3.6} h={1.0}>{(sx, sy, s) => <GalinaP x={sx} y={sy} s={s} face="smile" armR={t > TI(18) - at ? [70, 30] : undefined} />}</At>
					{seats
						.map((p, k) => ({p, k}))
						.sort((a, b) => a.p[1] - b.p[1])
						.map(({p, k}) => (
							<React.Fragment key={k}>
								<At x={p[0] + 0.25} z={p[1] - 0.15} h={0.75}>{(sx, sy, s) => (k === 7 ? <GoshaKid x={sx} y={sy} s={s} face="smile" /> : <ClassKid k={k} x={sx} y={sy} s={s} face="think" />)}</At>
								{DeskFront(p[0], p[1])}
								{t > papers && <Paper p={[p[0] - 0.25, 0.79, p[1]]} />}
							</React.Fragment>
						))}
					<At x={-0.25} z={-0.75} h={0.75}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s} face={t > TI(31) - at ? 'joy' : 'think'} />}</At>
					{DeskFront(0, -0.6)}
					{t > papers && <Paper p={[0.25, 0.79, -0.6]} mine />}
				</>
			);
		},
		over: (t) => (
			<>
				{t < papers && <Pill text="5 класс" t={t - 0.2} y={BAR + 120} />}
				<Stamp t={t} at={TI(27) - at} text="врач" x={300} y={BAR + 300} r={-6} col="#5f6b7d" />
				<Stamp t={t} at={TI(28) - at} text="юрист" x={760} y={BAR + 380} r={5} col="#5f6b7d" />
				<Stamp t={t} at={TI(29) - at} text="футболист" x={400} y={BAR + 520} r={-3} col="#5f6b7d" />
				{t > TI(33) - at - 0.1 && <rect width={VW} height={VH} fill="#000" opacity={0.35} />}
				<Stamp t={t} at={TI(33) - at - 0.1} text="СТРИМЕР" x={540} y={760} r={-4} col="#d9483b" />
			</>
		),
	});
}


// 3. reading aloud: «Стример?» — she laughs, the whole class laughs, Gosha shouts
{
	const at = S('она', idx('стример'));
	const mine = T('стример', idx('моей')) - at;
	const laugh = T('засмеялась') - at;
	const cls = T('весь') - at;
	const gosha = T('гоша') - at;
	const seats: [number, number][] = [[-2.6, -2.2], [0, -2.2], [2.6, -2.2], [-2.6, -0.6], [2.6, -0.6], [-2.6, 1.0], [0, 1.0], [2.6, 1.0]];
	sc.push({
		at,
		grade: 'warm',
		cam: (t) => {
			if (t < laugh - 0.1) return {pos: lv([0, 1.6, 5.4], [0, 1.6, 3.4], ease(t / Math.max(1, laugh))), look: [0, 1.4, -3.0], fov: 50};
			if (t < gosha - 0.1) return {pos: lv([0, 3.4, 6.2], [0.3, 3.2, 5.6], ease((t - laugh) / 3)), look: [0, 0.8, -1.0], fov: 62};
			return {pos: [1.6, 1.4, 4.4], look: [2.6, 1.0, 1.0], fov: 40};
		},
		world: (t) => <Classroom t={t} />,
		flat: (t) => {
			const lg = (k: number) => (t > cls + k * 0.12 ? 'laugh' : 'neutral') as React.ComponentProps<typeof Char>['face'];
			return (
				<>
					<BoardText />
					<At x={-1.2} z={-3.4} h={1.0}>{(sx, sy, s) => <GalT x={sx} y={sy} s={s} face={t > laugh ? 'laugh' : 'neutral'} armR={[60, 40]} />}</At>
					{seats
						.map((p, k) => ({p, k}))
						.sort((a, b) => a.p[1] - b.p[1])
						.map(({p, k}) => (
							<React.Fragment key={k}>
								<At x={p[0] + 0.25} z={p[1] - 0.15} h={0.75}>
									{(sx, sy, s) => (k === 7 ? <GoshaKT x={sx} y={sy} s={s} face={t > laugh ? 'laugh' : 'smile'} armR={t > gosha ? [150, 20] : undefined} /> : <ClassKid k={k} x={sx} y={sy} s={s} face={lg(k)} />)}
								</At>
								{DeskFront(p[0], p[1])}
								<Paper p={[p[0] - 0.25, 0.79, p[1]]} />
							</React.Fragment>
						))}
					<At x={-0.25} z={-0.75} h={0.75}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s} face={t > laugh ? 'sad' : 'neutral'} />}</At>
					{DeskFront(0, -0.6)}
					<Paper p={[0.25, 0.79, -0.6]} mine />
				</>
			);
		},
		over: (t) => (
			<>
				{t > mine - 0.2 && t < laugh + 0.6 && (
					<g transform={`translate(540 ${BAR + 260}) rotate(-4) scale(${back((t - mine + 0.2) / 0.35)})`}>
						<rect x={-260} y={-110} width={520} height={220} fill="#f7f8fa" stroke={O} strokeWidth={8} />
						<text y={-50} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#7a7f8a">Кем я стану, когда вырасту?</text>
						<text y={50} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={86} fill="#2f4f86" style={{fontStyle: 'italic'}}>СТРИМЕР</text>
					</g>
				)}
				{t > cls && t < gosha && <Big text="ХА-ХА-ХА" t={t} at={cls} y={560} size={120} color="#f5c542" />}
			</>
		),
		heads: {gal: [-1.2, 1.6, -3.4], gosha: [2.85, 1.15, 0.85]},
	});
}

// 4. I live with grandma (and Pelmen). The questionnaire goes into the drawer. First stream: 3 viewers
{
	const at = TI(61);
	const drawer = TI(72) - at;
	const stream = TI(79) - at;
	const three = TI(88) - at;
	sc.push({
		at,
		grade: 'warm',
		cam: (t) => {
			if (t < drawer - 0.1) return orbit([0.2, 1.0, -1.2], 4.2, 0.6, -0.35 + 0.3 * ease(t / 4), 52);
			if (t < three - 0.1) return {pos: lv([0.4, 1.5, 1.4], [0.8, 1.4, 0.4], ease((t - drawer) / 4)), look: [1.8, 1.05, -2.4], fov: 46};
			return {pos: [0.6, 1.5, 1.6], look: [1.6, 1.1, -2.2], fov: 50};
		},
		world: (t) => <GrandmaRoom t={t} night={t > drawer ? 1 : 0} />,
		flat: (t) => (
			<>
				<GrandmaRoomDetails t={t} viewers={t > three ? 3 : 0} />
				{t < drawer ? (
					<>
						<At x={-0.6} z={-0.9} h={0.88}>{(sx, sy, s) => <Babushka x={sx} y={sy} s={s} face="smile" />}</At>
						<At x={0.5} z={-0.8} h={0.75}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s} face="smile" />}</At>
						<At x={1.3} z={-0.6} h={0.4}>{(sx, sy, s) => <Pelmen x={sx} y={sy} s={s * 1.1} t={t} />}</At>
					</>
				) : (
					<>
						<At x={0.95} z={-2.0} h={0.75}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s} face={t > three ? 'joy' : 'determined'} />}</At>
						<At x={2.85} z={-1.9} h={0.4}>{(sx, sy, s) => <Pelmen x={sx} y={sy} s={s * 1.1} t={t} look={-1} />}</At>
					</>
				)}
			</>
		),
		over: (t) => (
			<>
				{t < drawer && <Pill text="бабушка · я · кот Пельмень" t={t - 0.4} y={BAR + 120} />}
				{t > drawer && t < stream && (
					<g transform={`translate(540 ${lerp(700, 1000, ease((t - drawer - 0.8) / 0.8))}) rotate(-3)`} opacity={1 - ease((t - drawer - 1.4) / 0.4)}>
						<rect x={-260} y={-110} width={520} height={220} fill="#f7f8fa" stroke={O} strokeWidth={8} />
						<text y={-50} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#7a7f8a">Кем я стану, когда вырасту?</text>
						<text y={50} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={86} fill="#2f4f86" style={{fontStyle: 'italic'}}>СТРИМЕР</text>
					</g>
				)}
				{t > drawer && t < stream && (
					<g transform="translate(540 1080)">
						<rect x={-330} y={-40} width={660} height={260} fill="#9c6338" stroke={O} strokeWidth={8} />
						<rect x={-300} y={-60} width={600} height={40} fill="#c98c55" stroke={O} strokeWidth={8} />
						<circle cy={110} r={18} fill="#e8a93a" stroke={O} strokeWidth={6} />
					</g>
				)}
				{t > stream && t < three && <Pill text="первый стрим" t={t - stream} y={BAR + 120} />}
				<Avatar x={220} y={BAR + 330} t={t} at={TI(90) - at} label="бабушка">
					<g transform="translate(0 222) scale(0.42)"><Char x={0} y={0} s={1} hair="old" hairColor="#c9c4bc" hat="platok" hatColor="#d9483b" glasses jacket="#5f7fb5" headOnly face="smile" headS={0.82} bodyS={1} headDrop={18} /></g>
				</Avatar>
				<Avatar x={540} y={BAR + 330} t={t} at={TI(93) - at} label="тётя Валя">
					<g transform="translate(0 222) scale(0.42)"><Char x={0} y={0} s={1} hair="curly" hairColor="#b5652d" jacket="#8a5a9a" headOnly face="smile" headS={0.82} bodyS={1} headDrop={18} /></g>
				</Avatar>
				<Avatar x={860} y={BAR + 330} t={t} at={TI(97) - at} label="кот">
					<g transform="translate(0 120) scale(0.5)"><Pelmen x={0} y={0} s={1} t={t} /></g>
				</Avatar>
			</>
		),
	});
}

// 5. grandma scolds from the doorway; I stream at night in a whisper
{
	const at = TI(98);
	const night = TI(115) - at;
	sc.push({
		at,
		grade: 'warm',
		cam: (t) => (t < night - 0.1 ? orbit([0.2, 1.1, -1.4], 3.6, 0.5, -0.5 + 0.2 * ease(t / 5), 48) : {pos: lv([0.5, 1.35, 0.6], [0.7, 1.3, 0.0], ease((t - night) / 4)), look: [1.4, 1.1, -2.1], fov: 44}),
		world: (t) => <GrandmaRoom t={t} night={t > night ? 1 : 0} />,
		flat: (t) => (
			<>
				<GrandmaRoomDetails t={t} viewers={7} />
				{t < night && <At x={-0.9} z={-0.6} h={0.88}>{(sx, sy, s) => <BabT x={sx} y={sy} s={s} face="determined" armR={[100, 60]} />}</At>}
				<At x={0.95} z={-2.0} h={0.75}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s} face={t < night ? 'wince' : 'smile'} />}</At>
				{t > night && <At x={2.85} z={-1.9} h={0.4}>{(sx, sy, s) => <Pelmen x={sx} y={sy} s={s * 1.1} t={t} look={-1} />}</At>}
			</>
		),
		over: (t) => (
			<>
				{t < night && <Big text="СВЕТ МОТАЕШЬ!" t={t} at={TI(110) - at} out={night} y={BAR + 280} size={90} color="#ff5a4a" />}
				{t > night && <Pill text="день — уроки · ночь — стрим" t={t - night} y={BAR + 120} />}
				{t > TI(122) - at && <Big text="ш-ш-ш…" t={t} at={TI(122) - at} y={BAR + 300} size={100} color="#9fb7d6" />}
			</>
		),
		heads: {bab: [-0.9, 1.45, -0.6]},
	});
}

// 6. a year later: 100 viewers, the PC can't cope — lag, roaring fan, smoke; grandma runs in with a towel
{
	const at = S('через', idx('стример', idx('спать')));
	const lag = T('зависает') - at;
	const smoke = T('дым') - at;
	const bab = T('бабушка', idx('дым')) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t) => {
			if (t < smoke - 0.1) return {pos: lv([0.9, 1.5, 1.8], [1.3, 1.35, 0.6], ease(t / Math.max(1, smoke))), look: [1.9, 1.05, -2.4], fov: 46};
			return {pos: lv([0.0, 1.7, 2.8], [0.2, 1.6, 2.3], ease((t - smoke) / 4)), look: [1.3, 1.1, -1.8], fov: 56};
		},
		world: (t) => <GrandmaRoom t={t} night={t > bab ? 0 : 1} />,
		flat: (t) => (
			<>
				<GrandmaRoomDetails t={t} viewers={100} lag={t > lag} />
				{t > smoke && <Smoke p={[2.47, 1.3, -2.48]} t={t} k={clamp01((t - smoke) / 0.8)} />}
				<At x={0.95} z={-2.0} h={0.75} lift={0.05}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s} face={t > smoke ? 'shock' : 'wince'} />}</At>
				<At x={0.9} z={-1.5} h={0.4}>{(sx, sy, s) => <Pelmen x={sx} y={sy} s={s * 1.1} t={t} look={t > smoke ? 1 : 0} />}</At>
				{t > bab - 0.3 && <At x={lerp(-1.5, 0.1, ease((t - bab + 0.3) / 0.8))} z={-1.3} h={0.88}>{(sx, sy, s) => <BabT x={sx} y={sy} s={s} face="shock" towel />}</At>}
			</>
		),
		over: (t) => (
			<>
				{t < lag && <Pill text="через год · 100 зрителей" t={t - 0.2} y={BAR + 120} />}
				{t > lag && t < smoke && <Big text="ВЖЖЖЖ" t={t} at={T('вентилятор') - at} y={520} size={110} color="#9fb7d6" />}
			</>
		),
		heads: {bab: [0.1, 1.45, -1.3]},
	});
}


// 7. saving: no canteen, selling toys, not spending donations → upgrade: GPU, mic, camera. «Ну хоть не дымит»
{
	const at = TI(159);
	const upg = TI(178) - at;
	const bab = TI(184) - at;
	sc.push({
		at,
		grade: 'warm',
		cam: (t) => (t < bab - 0.1 ? {pos: lv([0.4, 1.5, 1.6], [0.6, 1.45, 1.0], ease(t / 8)), look: [1.5, 1.0, -2.2], fov: 50} : orbit([0.6, 1.0, -1.4], 3.4, 0.5, -0.4 + 0.15 * ease((t - bab) / 3), 50)),
		world: (t) => (
			<>
				<GrandmaRoom t={t} night={0} />
				{t > upg &&
					[[0.2, -1.5, 0.5, 0.3, 0.4], [-0.3, -1.3, 0.35, 0.25, 0.3], [0.4, -0.9, 0.3, 0.2, 0.3]].map(([x, z, w, h, d], i) => (
						<RBox key={i} size={[w, h, d]} pos={[x, h / 2, z]} m={i === 0 ? mat('#2b2b33') : CARD} r={0.02} />
					))}
			</>
		),
		flat: (t) => (
			<>
				<GrandmaRoomDetails t={t} viewers={240} />
				<At x={0.95} z={-2.0} h={0.75}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s} face={t > upg ? 'joy' : 'determined'} />}</At>
				{t > bab - 0.4 && <At x={-0.6} z={-1.0} h={0.88}>{(sx, sy, s) => <BabT x={sx} y={sy} s={s} face={t > TI(190) - at ? 'smile' : 'neutral'} />}</At>}
				<At x={2.85} z={-1.9} h={0.4}>{(sx, sy, s) => <Pelmen x={sx} y={sy} s={s * 1.1} t={t} />}</At>
			</>
		),
		over: (t) => (
			<>
				{t < upg && <rect width={VW} height={VH} fill="#000" opacity={0.35} />}
				{t < upg && (
					<>
						<Icon t={t} at={TI(162) - at} x={270} y={BAR + 330} label="без столовой">
							<rect x={-80} y={-20} width={160} height={70} rx={10} fill="#9aa3b5" stroke={O} strokeWidth={6} />
							<ellipse cy={10} rx={50} ry={20} fill="#f7f8fa" stroke={O} strokeWidth={5} />
						</Icon>
						<Icon t={t} at={TI(166) - at} x={810} y={BAR + 330} label="продал игрушки">
							<rect x={-60} y={-60} width={70} height={90} rx={8} fill="#d9483b" stroke={O} strokeWidth={6} />
							<circle cx={40} cy={10} r={36} fill="#f2c230" stroke={O} strokeWidth={6} />
							<rect x={-20} y={40} width={80} height={36} fill="#f7f8fa" stroke={O} strokeWidth={4} />
							<text x={20} y={66} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill={O}>200₽</text>
						</Icon>
						<Icon t={t} at={TI(169) - at} x={540} y={BAR + 760} label="копилка">
							<ellipse cy={10} rx={80} ry={60} fill="#f29b9b" stroke={O} strokeWidth={6} />
							<circle cx={-56} cy={-6} r={18} fill="#f29b9b" stroke={O} strokeWidth={5} />
							<rect x={-16} y={-52} width={34} height={8} rx={3} fill={O} />
							{[0, 1, 2].map((i) => {
								const k = (t * 1.2 + i / 3) % 1;
								return <circle key={i} cx={0} cy={-120 + k * 70} r={16} fill="#f2c230" stroke={O} strokeWidth={4} opacity={1 - k} />;
							})}
						</Icon>
					</>
				)}
				{t > upg && t < bab && (
					<>
						<Big text="ОБНОВКА!" t={t} at={upg} y={BAR + 230} size={110} color="#f5c542" />
						{[['видеокарта', TI(180)], ['микрофон', TI(181)], ['камера', TI(183)]].map(([l, a], i) => (
							<g key={i} transform={`translate(${220 + i * 320} ${BAR + 470}) scale(${back((t - ((a as number) - at)) / 0.3)})`} opacity={t > (a as number) - at ? 1 : 0}>
								<rect x={-130} y={-90} width={260} height={180} rx={14} fill="#c9a06a" stroke={O} strokeWidth={7} />
								<rect x={-130} y={-20} width={260} height={30} fill="#e8d9b0" />
								<text y={70} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={O}>{l as string}</text>
							</g>
						))}
					</>
				)}
			</>
		),
		heads: {bab: [-0.6, 1.45, -1.0]},
	});
}

// 8. three years: 1000 viewers. Moving: boxes to the ceiling, no internet for a month — streaming from the phone on the windowsill
{
	const at = TI(194);
	const move = TI(199) - at;
	const net = TI(211) - at;
	const sill = TI(218) - at;
	sc.push({
		at,
		grade: 'neutral',
		cam: (t) => {
			if (t < move - 0.1) return {pos: [0.6, 1.5, 1.6], look: [1.6, 1.1, -2.2], fov: 50};
			if (t < sill - 0.1) return orbit([0, 1.2, -1.2], 4.4, 0.6, Math.sin(t * 0.25) * 0.4, 56);
			return {pos: lv([0.7, 1.6, 0.8], [0.7, 1.7, 0.2], ease((t - sill) / 3)), look: [0.7, 1.3, -2.8], fov: 46};
		},
		world: (t) => (t < move - 0.1 ? <GrandmaRoom t={t} night={0} /> : <NewFlat t={t} />),
		flat: (t) =>
			t < move - 0.1 ? (
				<>
					<GrandmaRoomDetails t={t} viewers={1000} />
					<At x={0.95} z={-2.0} h={0.8}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s * 1.08} face="joy" />}</At>
				</>
			) : (
				<>
					<BoxLabels />
					{t < sill ? (
						<>
							<At x={0.2} z={-0.6} h={0.84}>{(sx, sy, s) => <ShnKid x={sx} y={sy} s={s * 1.12} face="sad" />}</At>
							<At x={-0.9} z={-0.4} h={0.88}>{(sx, sy, s) => <Babushka x={sx} y={sy} s={s} face="neutral" />}</At>
						</>
					) : (
						<At x={0.7} z={-2.75} h={0.84} lift={0.88} shadow={false}>
							{(sx, sy, s) => (
								<g>
									<ShnKid x={sx} y={sy} s={s * 1.12} face="determined" armR={[120, 60]} />
									<g transform={`translate(${sx + 70 * s} ${sy - 560 * s}) scale(${s})`}>
										<rect x={-34} y={-60} width={68} height={120} rx={12} fill="#1b1d2a" stroke={O} strokeWidth={6} />
										<rect x={-26} y={-50} width={52} height={96} rx={6} fill="#3a5aa8" />
										<circle cx={-10} cy={-36} r={6} fill="#e0312b" />
									</g>
								</g>
							)}
						</At>
					)}
					<At x={1.6} z={-0.3} h={0.4}>{(sx, sy, s) => <Pelmen x={sx} y={sy} s={s * 1.1} t={t} />}</At>
				</>
			),
		over: (t) => (
			<>
				{t < move + 1.5 && <Counter t={t} at={0.1} from={240} to={1000} dur={1.4} />}
				{t > move && t < net && <Pill text="переезд" t={t - move} y={BAR + 120} />}
				{t > net && t < sill + 0.5 && (
					<g transform={`translate(540 ${BAR + 330}) rotate(-3) scale(${back((t - net) / 0.35)})`}>
						<rect x={-330} y={-90} width={660} height={180} rx={16} fill="#f7f8fa" stroke={O} strokeWidth={8} />
						<text y={-20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={50} fill="#d9483b">ИНТЕРНЕТ</text>
						<text y={50} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill={O}>через 30 дней</text>
					</g>
				)}
				{t > sill && (
					<g transform={`translate(860 ${BAR + 120})`}>
						{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 26} y={-i * 16} width={18} height={20 + i * 16} rx={4} fill={i < 1 + Math.floor((t * 2) % 3) ? '#fff' : '#ffffff55'} />)}
					</g>
				)}
			</>
		),
	});
}

// 9. eight years: 50 000. Own room, own PC, lights. The questionnaire still in the drawer.
{
	const at = TI(230);
	const draw = TI(242) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t, dur) => (t < draw - 0.1 ? {pos: lv([1.6, 2.0, 2.8], [0.6, 1.6, 2.2], ease(t / 3)), look: [0, 1.2, -1.2], fov: 54} : streamCam(t - draw, dur - draw, 0.5)),
		world: (t) => <StreamerRoom t={t} />,
		flat: (t) => <StreamerAtDesk t={t} face={t > draw ? 'think' : 'joy'} />,
		over: (t) => (
			<>
				<Counter t={t} at={0.2} from={1000} to={50000} dur={1.6} />
				{t > draw && (
					<g transform={`translate(540 ${lerp(1200, 820, ease((t - draw) / 0.8))}) rotate(-4)`}>
						<rect x={-260} y={-110} width={520} height={220} fill="#efe6cf" stroke={O} strokeWidth={8} />
						<path d="M -260 -40 L -150 -110 M 120 110 L 260 30" stroke="#c9b48a" strokeWidth={4} />
						<text y={-50} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill="#8a7a5a">Кем я стану, когда вырасту?</text>
						<text y={50} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={86} fill="#2f4f86" style={{fontStyle: 'italic'}}>СТРИМЕР</text>
					</g>
				)}
			</>
		),
	});
}

// 10. today: big stream, 50 000 online. Donation: «Галина Петровна» — «Помнишь анкету? Я была неправа»
{
	const at = TI(258);
	const don = TI(265) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t, dur) => streamCam(t, dur, 0.9),
		world: (t) => <StreamerRoom t={t} />,
		flat: (t) => <StreamerAtDesk t={t} face={t > TI(271) - at ? 'shock' : 'smile'} />,
		over: (t) => (
			<>
				<LiveBadge n="50 000" />
				{t < don && <Pill text="большой стрим" t={t - 0.2} y={BAR + 120} />}
				{t > don - 0.3 && t < don + 0.3 && <rect width={VW} height={VH} fill="#c04bff" opacity={0.25} />}
				<Donation t={t} at={don} name="Галина Петровна" sum="100 ₽" lines={t > TI(273) - at ? ['Помнишь анкету?', t > TI(275) - at ? 'Я была неправа.' : ''] : ['…']} />
			</>
		),
	});
}

// 11. chat explodes; Gosha appears: «Прочитай вслух!» — the chat chants «ВСЛУХ!»
{
	const at = TI(278);
	const gosha = TI(285) - at;
	const chant = TI(297) - at;
	const nicks: [string, string][] = [['kotik_2009', '#7fd0ff'], ['Lena_play', '#ff9be0'], ['dimon228', '#9bff9b'], ['Shkolnik', '#ffd27f'], ['xXproXx', '#c9a6ff'], ['Mila', '#ff9b9b'], ['ToxaGG', '#7fffd4'], ['Nastya', '#ffb37f']];
	const base: Msg[] = [
		{nick: 'kotik_2009', col: '#7fd0ff', text: 'ЭТО ТА САМАЯ УЧИЛКА?!', at: 0.2},
		{nick: 'Lena_play', col: '#ff9be0', text: 'ого 😳', at: 0.6},
		{nick: 'dimon228', col: '#9bff9b', text: 'читай!!', at: 1.0},
		{nick: 'xXproXx', col: '#c9a6ff', text: 'история века', at: 1.3},
		{nick: 'Gosha_Boss', col: GOSHA_COL, text: 'ПРОЧИТАЙ ВСЛУХ!', at: TI(288) - at, big: true},
		{nick: 'Gosha_Boss', col: GOSHA_COL, text: 'посмейся над ней 😂', at: TI(290) - at, big: true},
	];
	const flood: Msg[] = Array.from({length: 16}, (_, i) => ({nick: nicks[i % 8][0], col: nicks[i % 8][1], text: 'ВСЛУХ! ВСЛУХ!', at: chant + i * 0.18}));
	sc.push({
		at,
		grade: 'night',
		cam: (t, dur) => ({pos: [0.55, 1.45, lerp(2.4, 2.0, ease(t / dur))], look: [0.55, 1.3, -1.2], fov: 50}),
		world: (t) => <StreamerRoom t={t} />,
		flat: (t) => <StreamerAtDesk t={t} face={t > chant ? 'wince' : 'shock'} />,
		over: (t) => (
			<>
				<LiveBadge n="50 000" />
				<Chat t={t} msgs={[...base, ...flood]} x={560} />
				{t > gosha && t < chant && (
					<g transform={`translate(270 ${BAR + 330}) scale(${back((t - gosha) / 0.35)})`}>
						<circle r={110} fill="#f4ead6" stroke={GOSHA_COL} strokeWidth={10} />
						<g transform="translate(0 240) scale(0.42)"><Char x={0} y={0} s={1} hair="capback" hairColor="#2b211d" jacket="#d9483b" headOnly face="laugh" headS={0.84} bodyS={1.1} headDrop={18} /></g>
						<text y={160} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill="#fff" stroke={O} strokeWidth={6} paintOrder="stroke">ГОША</text>
						<text y={200} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#f5c542" stroke={O} strokeWidth={5} paintOrder="stroke">тот самый</text>
					</g>
				)}
				{t > chant && <Big text="ВСЛУХ!" t={t} at={chant + 0.4} y={BAR + 1150 - 300} size={130} color="#ff5a4a" />}
			</>
		),
	});
}

// 12. small print: «Мою анкету в детстве тоже прочитали вслух. Я хотела стать певицей.» — inset: little Galya at the board, the class laughs
{
	const at = TI(303);
	const read = TI(310) - at;
	const past = TI(317) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t, dur) => (t < past - 0.1 ? streamCam(t, past, 0.4) : {pos: lv([0, 2.6, 5.6], [0, 2.3, 4.8], ease((t - past) / Math.max(1, dur - past))), look: [0, 1.0, -2.6], fov: 44}),
		world: (t) => (t < past - 0.1 ? <StreamerRoom t={t} dim={1} /> : <Classroom t={t} />),
		flat: (t) =>
			t < past - 0.1 ? (
				<StreamerAtDesk t={t} face={t > TI(315) - at ? 'shock' : 'neutral'} />
			) : (
				<>
					<BoardText />
					<At x={0} z={-3.4} h={0.7}>{(sx, sy, s) => <GalyaKid x={sx} y={sy} s={s} face="sad" />}</At>
					{[[-2.6, -0.6], [2.6, -0.6], [-2.6, 1.0], [0, 1.0], [2.6, 1.0]].map((p, k) => (
						<React.Fragment key={k}>
							<At x={p[0] + 0.25} z={p[1] - 0.15} h={0.75}>{(sx, sy, s) => <ClassKid k={k + 2} x={sx} y={sy} s={s} face="laugh" />}</At>
							{DeskFront(p[0], p[1])}
						</React.Fragment>
					))}
				</>
			),
		over: (t) => (
			<>
				{t < past - 0.1 && (
					<Donation
						t={t}
						at={0}
						name="Галина Петровна"
						sum="100 ₽"
						lines={['Помнишь анкету?', 'Я была неправа.']}
						small={['P.S. Мою анкету в детстве тоже', 'прочитали вслух. Я хотела стать певицей.']}
						smallAt={TI(308) - at}
						zoom={ease((t - read) / 1.2)}
					/>
				)}
				{t > past - 0.1 && (
					<>
						<rect width={VW} height={VH} fill="#c9a06a" opacity={0.28} style={{mixBlendMode: 'multiply'}} />
						<Pill text="Галя · 1985" t={t - past} y={BAR + 120} />
						<Stamp t={t} at={TI(324) - at} text="ПЕВИЦА" x={540} y={BAR + 330} r={-4} col="#c04bff" />
					</>
				)}
			</>
		),
	});
}

// 13. choice
{
	const at = TI(328);
	const c1 = TI(336) - at;
	const c2 = TI(340) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t, dur) => ({pos: [0, 1.45, lerp(2.2, 2.6, ease(t / dur))], look: [0, 1.3, -1.2], fov: 50}),
		world: (t) => <StreamerRoom t={t} dim={1} />,
		flat: (t) => <StreamerAtDesk t={t} face="think" />,
		over: (t) => (
			<>
				<LiveBadge n="50 000" />
				<rect width={VW} height={VH} fill="#000" opacity={0.45 * ease(t / 0.5)} />
				<text x={540} y={BAR + 200} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill="#fff" stroke={O} strokeWidth={10} paintOrder="stroke" opacity={ease((t - (TI(332) - at)) / 0.4)}>ЧТО БЫ СДЕЛАЛ ТЫ?</text>
				<Choice3 t={t} at={c1} n="1" l1="ПРОЧИТАТЬ" l2="ВСЁ ВСЛУХ" x={290} col="#b8322a" />
				<Choice3 t={t} at={c2} n="2" l1="ЗАКРЫТЬ ДОНАТ" l2="«СПАСИБО»" x={790} col="#3d6fb5" />
				{t > c2 + 1.2 && <text x={540} y={1110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={50} fill="#f5c542" stroke={O} strokeWidth={8} paintOrder="stroke">пиши в комментах 👇</text>}
			</>
		),
	});
}

const SCENES = sc;

// ---------------------------------------------------------------- layers (cinema look)
const FADE = 0.3;
const Layer: React.FC<{i: number; lead: number; dur: number}> = ({i, lead, dur}) => {
	const sd = SCENES[i];
	const t0 = useCurrentFrame() / FPS - lead;
	const t = sd.freezeAt !== undefined ? Math.min(t0, sd.freezeAt) : t0;
	const frozen = sd.freezeAt !== undefined && t0 > sd.freezeAt;
	const abs = t0 + sd.at;
	const a = i === 0 ? 1 : clamp01((t0 + lead) / FADE);
	let c = sd.cam(t, dur);
	const sp = speakFocus(abs);
	const head = sp && sd.heads?.[sp.who];
	if (sp && head) {
		const dir = new THREE.Vector3(...c.pos).sub(new THREE.Vector3(...head)).normalize();
		const close: V3 = [head[0] + dir.x * 2.6, head[1] + dir.y * 2.6 + 0.1, head[2] + dir.z * 2.6];
		c = {pos: lv(c.pos, close, sp.f * 0.7), look: lv(c.look, head, sp.f), fov: c.fov};
	}
	const enter = i === 0 ? 0 : 1 - Easing.out(Easing.cubic)(clamp01((t0 + lead) / 0.6));
	c = {...c, fov: c.fov * (1 - 0.18 * enter)};
	if (frozen) c = {...c, fov: c.fov * (1 - 0.08 * clamp01((t0 - (sd.freezeAt ?? 0)) / 1.2))};
	// handheld shake in the tunnel + hook
	const shake = sd.grade === 'gold' ? 0.012 : 0.004;
	c = {...c, look: [c.look[0] + Math.sin(t0 * 2.1) * shake * 3, c.look[1] + Math.sin(t0 * 2.9 + 1) * shake * 2, c.look[2]]};
	const cam = makeCam(c);
	const g = GRADE[sd.grade ?? 'neutral'];
	const blur = sd.blur?.(t) ?? 0;
	return (
		<ShotCtx.Provider value={{t, dur: 1, scatter: 0}}>
			<AbsCtx.Provider value={abs}>
				<CamCtx.Provider value={cam}>
					<AbsoluteFill style={{opacity: a, filter: frozen ? 'saturate(0.3) contrast(1.15)' : g.css}}>
						<AbsoluteFill style={{filter: blur > 0 ? `blur(${blur}px)` : undefined}}>
							<ThreeCanvas width={VW} height={VH} shadows gl={{antialias: true}} camera={{fov: c.fov, near: 0.1, far: 300, position: c.pos}}>
								<CamRig c={c} />
								{sd.world(t)}
							</ThreeCanvas>
						</AbsoluteFill>
						<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', inset: 0}}>
							{sd.flat(t, abs)}
							<rect width={VW} height={VH} fill={g.tint} opacity={g.a} style={{mixBlendMode: 'soft-light'}} />
							{sd.over?.(t, abs)}
							<defs>
								<radialGradient id="vig15" cx="50%" cy="50%" r="72%">
									<stop offset="58%" stopColor="#000" stopOpacity={0} />
									<stop offset="100%" stopColor="#000" stopOpacity={frozen ? 0.65 : 0.45} />
								</radialGradient>
								<radialGradient id="flare15" cx="50%" cy="50%" r="50%">
									<stop offset="0%" stopColor="#fff6d8" stopOpacity={0.55} />
									<stop offset="100%" stopColor="#fff6d8" stopOpacity={0} />
								</radialGradient>
							</defs>
							{sd.grade === 'gold' && <ellipse cx={540 + Math.sin(t0 * 0.5) * 120} cy={560} rx={520} ry={300} fill="url(#flare15)" style={{mixBlendMode: 'screen'}} />}
							<rect width={VW} height={VH} fill="url(#vig15)" />
							<filter id="grain15">
								<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={Math.floor(t0 * 12) % 24} />
								<feColorMatrix type="saturate" values="0" />
							</filter>
							<rect width={VW} height={VH} filter="url(#grain15)" opacity={0.08} />
						</svg>
					</AbsoluteFill>
				</CamCtx.Provider>
			</AbsCtx.Provider>
		</ShotCtx.Provider>
	);
};

export const AnketaEp1: React.FC<{audio?: string; cover?: boolean}> = ({audio = '', cover = false}) => {
	const t = useCurrentFrame() / FPS;
	let ci = -1;
	CAPTIONS.forEach((c, i) => {
		if (c[0].start - 0.05 <= t) ci = i;
	});
	const lastEnd = WORDS[WORDS.length - 1].end;
	const endFade = interpolate(t, [ANKETA01_DURATION - 0.3, ANKETA01_DURATION], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SCENES.map((sd, i) => {
				const from = sd.at;
				const to = i < SCENES.length - 1 ? SCENES[i + 1].at : ANKETA01_DURATION;
				const start = Math.max(0, Math.round(from * FPS));
				return (
					<Sequence key={i} from={start} durationInFrames={Math.max(1, Math.round((to + (i < SCENES.length - 1 ? FADE : 0)) * FPS) - start)}>
						<Layer i={i} lead={from - start / FPS} dur={to - from} />
					</Sequence>
				);
			})}
			{!cover && ci >= 0 && t < lastEnd + 0.6 && <KaraokeLine key={ci} words={CAPTIONS[ci]} t={t} keepSpoken />}
			{cover && (
				<svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{position: 'absolute', inset: 0}}>
					<defs>
						<linearGradient id="cvfade" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#000" stopOpacity={0} />
							<stop offset="1" stopColor="#000" stopOpacity={0.85} />
						</linearGradient>
					</defs>
					<rect y={1100} width={VW} height={VH - 1100} fill="url(#cvfade)" />
					<text x={540} y={1330} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} letterSpacing={6} fill="#f5c542" stroke={O} strokeWidth={10} paintOrder="stroke">ТЕПЛОКОНТРОЛЬ · 2</text>
					<text x={540} y={1500} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={140} fill="#ff4a3a" stroke={O} strokeWidth={16} paintOrder="stroke">СВИДЕТЕЛЬ</text>
					<text x={540} y={1610} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill="#fff" stroke={O} strokeWidth={9} paintOrder="stroke">ВЫ ВЫБРАЛИ — БИТЬ</text>
				</svg>
			)}
			<div style={{position: 'absolute', left: 0, top: 0, width: VW, height: BAR, background: '#000'}} />
			<div style={{position: 'absolute', left: 0, bottom: 0, width: VW, height: BAR, background: '#000'}} />
			<div style={{position: 'absolute', left: 40, top: 52, fontFamily: 'Inter', fontWeight: 800, fontSize: 34, color: '#fff', opacity: 0.85}}>Вселенная Шнурка</div>
			<div style={{position: 'absolute', right: 40, top: 56, fontFamily: 'Inter', fontWeight: 700, fontSize: 28, color: '#f5c542', opacity: 0.9}}>Анкета · 1</div>
			<AbsoluteFill style={{background: '#000', opacity: endFade}} />
			{audio && <Audio src={staticFile(audio)} />}
		</AbsoluteFill>
	);
};

