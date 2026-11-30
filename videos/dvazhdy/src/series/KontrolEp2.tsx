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
import rawWords from '../../public/shnurok/kontrol02-words.json';
import envRaw from '../../public/shnurok/kontrol02-env.json';

// «Теплоконтроль», серия 2 «Свидетель» — 3D world + flat 2D heroes, cinema look.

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
export const KONTROL02_DURATION = Math.ceil((WORDS[WORDS.length - 1]?.end ?? 90) + 3.2);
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
type Who = 'kir' | 'coach' | 'team' | 'scout' | 'marco' | 'lm' | 'doc' | 'rm' | 'shn' | 'dan' | 'max' | 'str' | 'dam' | 'sery' | 'bek' | 'mom' | 'uch' | 'sis';
// «Милиция!», «Кремень…», «Армана увезли…», «уазик», «Кто бил…», «Твой друг…», «Твой Арман…», «Не ходи…»
const QUOTE_WHO: (Who | null)[] = [null, 'bek', 'sis', null, 'uch', 'uch', 'bek', 'sery'];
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

const sc: Scene7[] = [];
// rows on the bridge
const TYAP: [number, number][] = Array.from({length: 12}, (_, i) => [-2.2 - (i % 4) * 0.9 - Math.floor(i / 4) * 0.5, 1.6 - Math.floor(i / 4) * 1.2 + (i % 4) * 0.15]);
const ZAR: [number, number][] = Array.from({length: 12}, (_, i) => [2.2 + (i % 4) * 0.9 + Math.floor(i / 4) * 0.5, 1.6 - Math.floor(i / 4) * 1.2 + (i % 4) * 0.15]);
const KIDS = (Ty: [number, number][], Za: [number, number][], opt: {damir?: React.ReactNode; arman?: React.ReactNode; skip0?: boolean; face?: (z: 'T' | 'Z', i: number) => React.ComponentProps<typeof Char>['face']; lift?: (z: 'T' | 'Z', i: number) => number} = {}) =>
	[...Ty.map((p, i) => ({p, i, z: 'T' as const})), ...Za.map((p, i) => ({p, i, z: 'Z' as const}))]
		.filter(({i}) => !(opt.skip0 && i === 0))
		.sort((a, b) => a.p[1] - b.p[1])
		.map(({p, i, z}) => (
			<At key={z + i} x={p[0]} z={p[1]} h={0.97} lift={opt.lift?.(z, i) ?? 0}>
				{(sx, sy, s) =>
					z === 'T' ? (i === 0 ? <Damir x={sx} y={sy} s={s} steam bruise face={opt.face?.(z, i) ?? 'determined'} /> : <TyapKid x={sx} y={sy} s={s} steam k={i} face={opt.face?.(z, i) ?? 'determined'} />) : i === 0 ? <Arman x={sx} y={sy} s={s} steam face={opt.face?.(z, i) ?? 'sad'} /> : <ZarKid x={sx} y={sy} s={s} steam k={i} face={opt.face?.(z, i) ?? 'determined'} />
				}
			</At>
		));
const KidsPhoto = (
	<>
		<Char x={-70} y={105} s={0.3} hair="buzz" hairColor="#2b211d" jacket="#d9483b" pants="#3a4560" face="joy" kid />
		<Char x={70} y={105} s={0.3} hair="curly" hairColor="#2b211d" jacket="#3d6fb5" pants="#3a4560" face="joy" kid />
	</>
);

// 1. hook: «Я ударил первым. И это был мой лучший друг.»
{
	const at = 0;
	const hit = T('первым') + 0.1;
	const friend = T('и', idx('первым')) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t, dur) => ({pos: [-1.4, 1.5, lerp(6.4, 5.4, ease(t / dur))], look: [-1.6, 1.25, 1.6], fov: 50}),
		world: (t) => <Bridge t={t} />,
		flat: (t) => <At x={-1.6} z={1.6} h={0.97}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face={t > hit ? 'sad' : 'determined'} />}</At>,
		over: (t) => (
			<>
				<rect width={VW} height={VH} fill="#000" opacity={0.25} />
				{t < friend && <Fist t={t} at={hit} />}
				{t > hit && t < hit + 0.25 && <rect width={VW} height={VH} fill="#fff" opacity={0.8 * (1 - (t - hit) / 0.25)} />}
				<Photo t={t} at={T('лучший') - at - 0.2} x={540} y={560} rot={-5} caption="Дамир + Арман · 1966">{KidsPhoto}</Photo>
			</>
		),
	});
}

// 2. recap: 1974, Teplokontrol, Damir — now «Кремень». You chose: BEAT.
{
	const at = S('семьдесят');
	const name = T('дамир') - at;
	const kremen = T('кремень') - at;
	const chose = T('выбрали') - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t) => (t < kremen - 0.2 ? {pos: lv([0, 6, 16], [1.2, 2.2, 6.8], ease(t / 3.2)), look: [1.0, 1.4, -2.2], fov: 48} : orbit([0.6, 1.25, -2.2], 3.6, 0.25, 0.3 - 0.25 * ease((t - kremen) / 4), 46)),
		world: (t) => (
			<>
				<Yard t={t} />
				<Kopeika p={[-5, 0, 0.6]} ry={0.1} />
				<Kopeika p={[9, 0, 0.9]} ry={Math.PI + 0.1} col={KOPEIKA2} />
			</>
		),
		flat: (t) => (
			<>
				<At x={0.6} z={-2.2} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face={t > kremen ? 'determined' : 'neutral'} />}</At>
				{[0, 1, 2].map((i) => (
					<At key={i} x={-1.6 - i * 0.8} z={-3.0 + i * 0.3} h={0.97}>{(sx, sy, s) => <TyapKid x={sx} y={sy} s={s} steam k={i + 2} face="smile" />}</At>
				))}
			</>
		),
		over: (t) => (
			<>
				{t < name && <Pill text="1974 · Теплоконтроль" t={t - 0.2} y={BAR + 120} />}
				<RankPlate t={t} at={kremen} out={chose - 0.2} title="КРЕМЕНЬ" sub="ТЯП-ЛЯП · СКОРЛУПА" />
				{t > chose - 0.2 && <rect width={VW} height={VH} fill="#000" opacity={0.45 * ease((t - chose + 0.2) / 0.4)} />}
				<Choice t={t} at={chose} n="1" name="БИТЬ" x={540} col="#b8322a" />
				{t > T('бить', idx('выбрали')) - at + 0.15 && (
					<g transform={`translate(560 1000) rotate(-10) scale(${back((t - (T('бить', idx('выбрали')) - at + 0.15)) / 0.3)})`}>
						<rect x={-260} y={-50} width={520} height={100} rx={12} fill="none" stroke="#f5c542" strokeWidth={10} />
						<text y={20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#f5c542">ВЫБОР ЗРИТЕЛЕЙ</text>
					</g>
				)}
			</>
		),
	});
}

// 3. the bridge: Arman doesn't raise his hands → the punch → he falls on the railing → the bridge explodes
{
	const at = S('мост');
	const arman = T('арман', idx('двадцать')) - at;
	const looks = T('просто') - at;
	const punch = T('бью') - at;
	const fall = T('падает') - at;
	const boom = T('взрывается') - at;
	const walk = ease((punch - 2.2 - (looks - 2)) / 2);
	sc.push({
		at,
		grade: 'night',
		cam: (t) => {
			const sh = t > boom ? Math.sin(t * 70) * 0.08 : t > punch && t < punch + 0.4 ? Math.sin(t * 90) * 0.06 : 0;
			if (t < arman - 0.1) return {pos: [0, 3.2, lerp(19.5, 17, ease(t / 2.5))], look: [0, 2.3, 0.4], fov: 50};
			if (t < looks - 0.1) return {pos: lv([1.0, 1.5, 5.2], [1.6, 1.55, 4.4], ease((t - arman) / 2)), look: [2.2, 1.45, 1.6], fov: 40};
			if (t < fall) return {pos: [0.6 + sh, 1.7, 8.6], look: [0.6, 1.2, 1.6], fov: 50};
			return {pos: [0.4 + sh, 1.7 + sh, 7.4], look: [1.0, 1.0, -0.4], fov: 52};
		},
		world: (t) => <Bridge t={t} />,
		flat: (t) => {
			const dx = t < arman ? -2.2 : t < looks ? lerp(-2.2, -0.6, ease((t - arman) / 2)) : lerp(-0.6, 1.1, ease((t - looks) / Math.max(0.6, punch - looks - 0.2)));
			const fk = ease((t - fall) / 0.6);
			const rush = t > boom ? ease((t - boom) / 1.2) : 0;
			return (
				<>
					{KIDS(
						TYAP.map(([x, z]) => [lerp(x, x + 1.6, rush), z]),
						ZAR.map(([x, z]) => [lerp(x, x - 1.6, rush), z]),
						{skip0: true},
					)}
					<At x={lerp(2.2, 2.6, fk)} z={lerp(1.6, -2.4, fk)} h={0.97} lift={0} lie={t > fall ? 0.8 * fk : 0}>
						{(sx, sy, s) => <Arman x={sx} y={sy} s={s} steam face={t > punch ? 'wince' : 'sad'} armL={[8, -4]} armR={[8, -4]} />}
					</At>
					<At x={dx} z={1.6} h={0.97}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face={t > punch ? 'wince' : 'determined'} />}</At>
					{walk > 2 && null}
				</>
			);
		},
		over: (t) => (
			<>
				<RankPlate t={t} at={0.2} out={arman - 0.2} title="20 НА 20" sub="ТЯП-ЛЯП · ЗАРЕЧЬЕ" />
				{t > arman && t < looks && <Pill text="руки опущены" t={t - (T('не', idx('стоит')) - at)} y={BAR + 120} />}
				{t > punch - 0.7 && t < punch + 0.3 && <Fist t={t} at={punch} dur={0.3} />}
				{t > punch && t < punch + 0.15 && <rect width={VW} height={VH} fill="#fff" opacity={0.95} />}
				{t > boom && <Big text="БАХ!" t={t} at={boom} y={760} size={180} color="#ff5a4a" />}
			</>
		),
		blur: (t) => (t > boom ? 2 : 0),
	});
}

// 4. the brawl: shouts, snow, someone yanks my collar — whistle — «Милиция!» — everybody runs
{
	const at = S('крики');
	const whistle = T('свисток') - at;
	const mil = T('милиция') - at;
	const run = T('бегут') - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t) => {
			const sh = t < whistle ? Math.sin(t * 40) * 0.05 + Math.sin(t * 23) * 0.04 : 0;
			if (t < whistle - 0.1) return {pos: [0.3 + sh, 1.4 + sh, lerp(5.8, 5.0, ease(t / 3))], look: [0, 1.2, 0.6], fov: 50};
			if (t < run - 0.1) return {pos: [-8, 1.9, 7.5], look: [-16, 1.0, 1.0], fov: 50};
			return {pos: [0, 3.0, lerp(11, 13, ease((t - run) / 2))], look: [0, 1.3, 0], fov: 54};
		},
		world: (t) => (
			<>
				<Bridge t={t} />
				{t > whistle - 0.3 && <Uaz p={[lerp(-30, -14, ease((t - whistle + 0.3) / 1.6)), 0, 1.0]} t={t} />}
			</>
		),
		flat: (t) => {
			const melee = (p: [number, number], i: number, d: number): [number, number] => {
				const jx = Math.sin(t * 6 + i * 1.7) * 0.35;
				const jz = Math.cos(t * 5 + i * 2.3) * 0.2;
				const runK = t > run - 0.3 ? ease((t - run + 0.3 - (i % 5) * 0.1) / 1.4) : 0;
				const base: [number, number] = [p[0] * 0.35 + jx, p[1] * 0.8 + jz];
				return [lerp(base[0], d * (12 + i), runK), base[1]];
			};
			const face = (z: 'T' | 'Z', i: number): React.ComponentProps<typeof Char>['face'] => (t > run - 0.3 ? 'shock' : (i + Math.floor(t * 2)) % 3 === 0 ? 'wince' : 'determined');
			return (
				<>
					{KIDS(
						TYAP.map((p, i) => melee(p, i, 1)),
						ZAR.map((p, i) => melee(p, i + 3, 1)),
						{skip0: true, face, lift: (z, i) => Math.abs(Math.sin(t * 9 + i)) * 0.06},
					)}
					<At x={t < run ? 0.2 + Math.sin(t * 5) * 0.2 : lerp(0.2, 9, ease((t - run) / 1.3))} z={2.2} h={0.97}>
						{(sx, sy, s) => (
							<g>
								<Damir x={sx} y={sy} s={s} steam bruise face={t > whistle ? 'shock' : 'wince'} />
								{t > T('тянет') - at && t < whistle && (
									<g transform={`translate(${sx} ${sy}) scale(${s})`}>
										<path d={`M -260 -620 Q -170 ${-640 + Math.sin(t * 30) * 10} -70 -580`} stroke={O} strokeWidth={60} fill="none" strokeLinecap="round" />
										<path d={`M -260 -620 Q -170 ${-640 + Math.sin(t * 30) * 10} -70 -580`} stroke="#4a5f86" strokeWidth={46} fill="none" strokeLinecap="round" />
										<ellipse cx={-60} cy={-576} rx={36} ry={26} fill={C.skin} stroke={O} strokeWidth={7} />
									</g>
								)}
							</g>
						)}
					</At>
				</>
			);
		},
		over: (t) => (
			<>
				{t < whistle && <Big text="КРИКИ" t={t} at={0.1} out={T('снег') - at} y={560} size={120} color="#ff5a4a" />}
				{t < whistle &&
					Array.from({length: 26}).map((_, i) => {
						const k = (t * (0.6 + hash(i) * 0.6) + hash(i + 3)) % 1;
						return <circle key={i} cx={hash(i + 9) * VW + Math.sin(t * 3 + i) * 40} cy={lerp(1400, 300, k)} r={6 + hash(i) * 10} fill="#fff" opacity={0.7 * (1 - k)} />;
					})}
				<Big text="ФЬЮ-Ю-ЮТЬ!" t={t} at={whistle} out={mil} y={620} size={110} color="#f5c542" />
				{t > whistle && <rect width={VW} height={VH} fill={Math.floor(t * 4) % 2 ? '#2b5bff' : '#d9283b'} opacity={0.18} style={{mixBlendMode: 'screen'}} />}
				<Big text="МИЛИЦИЯ!" t={t} at={mil} out={run + 0.3} y={620} size={130} color="#7fb2ff" />
			</>
		),
	});
}

/** striped scarf dropped on the snow (Arman's) */
const DroppedScarf: React.FC<{p: V3}> = ({p}) => (
	<Pin p={p}>
		{(x, y, ppm) => (
			<g transform={`translate(${x} ${y}) scale(${ppm / 260})`}>
				<path d="M -150 0 Q -60 -30 20 -6 Q 90 14 150 -20 L 160 8 Q 90 44 16 22 Q -60 0 -146 30 Z" fill="#f4f1ea" stroke={O} strokeWidth={8} strokeLinejoin="round" />
				{[-110, -50, 10, 70, 125].map((sx, i) => (
					<path key={i} d={`M ${sx} ${-14 + (i % 2) * 6} l 22 2 l -4 34 l -22 -2 Z`} fill={i % 2 ? '#3d6fb5' : '#d9483b'} />
				))}
				<path d="M 150 -20 l 18 -8 M 154 -12 l 20 -2 M 158 -4 l 18 6" stroke={O} strokeWidth={6} strokeLinecap="round" />
			</g>
		)}
	</Pin>
);

// 5. «Я тоже бегу. А потом оборачиваюсь.» — Arman lies by the railing and doesn't get up
{
	const at = S('я', idx('бегут'));
	const turn = T('оборачиваюсь') - at;
	const lies = T('у', idx('оборачиваюсь')) - at;
	const scarf = T('полосатый') - at;
	const still = T('арман', idx('шарф')) - at;
	sc.push({
		at,
		grade: 'cold',
		cam: (t) => {
			if (t < turn) {
				const dx = lerp(-6.0, -7.4, ease(t / Math.max(0.5, turn)));
				return {pos: [dx - 0.4, 1.4, 4.4], look: [dx, 1.0, 1.0], fov: 44};
			}
			if (t < scarf) return {pos: lv([-6.4, 1.6, 3.6], [-3.2, 1.3, 1.4], ease((t - turn) / 3)), look: [2.6, 0.4, -2.4], fov: lerp(46, 34, ease((t - turn) / 3))};
			if (t < still) return {pos: lv([0.9, 1.5, 1.2], [1.1, 1.3, 0.6], ease((t - scarf) / 2)), look: [1.25, 0.1, -2.3], fov: 42};
			return {pos: lv([0.2, 2.2, 3.4], [0.2, 3.0, 5.6], ease((t - still) / 3)), look: [2.6, 0.3, -2.4], fov: 46};
		},
		world: (t) => <Bridge t={t} />,
		flat: (t) => (
			<>
				<DroppedScarf p={[1.1, 0.01, -1.7]} />
				<At x={2.6} z={-2.55} h={0.97} lift={0.05} lie={1}>{(sx, sy, s) => <Arman x={sx} y={sy} s={s} face="closed" />}</At>
				{t < scarf && (
					<At x={lerp(-6.0, -7.4, ease(t / Math.max(0.5, turn)))} z={1.0} h={0.92}>
						{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face={t > turn ? 'shock' : 'determined'} />}
					</At>
				)}
				{t > still && <At x={-7.2} z={1.2} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face="sad" />}</At>}
			</>
		),
		over: (t) => (
			<>
				{t > lies && t < scarf && <Pill text="синий пуховик" t={t - (T('синий') - at)} y={BAR + 120} />}
				{t > still && <rect width={VW} height={VH} fill="#000" opacity={0.25 * ease((t - still) / 1.5)} />}
			</>
		),
		blur: (t) => (t < turn ? 0 : t < turn + 0.4 ? 3 * (1 - (t - turn) / 0.4) : 0),
	});
}



// 6. garages: Bek pours tea from a thermos by the fire barrel. «Кремень ударил первым. Кремень — наш». Hands shake.
{
	const at = S('в', idx('встаёт'));
	const pour = T('наливает') - at;
	const clap = T('старшие') - at;
	const hands = T('а', idx('плечу')) - at;
	const pat = (i: number) => (t: number) => (t > clap && t < hands ? Math.max(0, Math.sin((t - clap) * 7 + i)) : 0);
	sc.push({
		at,
		grade: 'warm',
		cam: (t) => (t < clap - 0.1 ? orbit([-1.6, 1.25, -2.0], 5.2, 0.3, 0.45 - 0.3 * ease(t / 6), 48) : {pos: lv([1.0, 1.5, 1.6], [0.7, 1.5, 1.0], ease((t - clap) / 2)), look: [-0.3, 1.3, -1.8], fov: 46}),
		world: (t) => (
			<>
				<Yard t={t} />
				<FireBarrel p={[-1.4, 0, -2.6]} t={t} />
			</>
		),
		flat: (t) => (
			<>
				<Flames p={[-1.4, 0.92, -2.6]} t={t} />
				{[0, 1].map((i) => (
					<At key={i} x={-3.1 - i * 0.8} z={-3.0 + i * 0.2} h={0.97}>{(sx, sy, s) => <TyapKid x={sx} y={sy} s={s} steam k={i + 5} face="smile" armR={[12 + 60 * pat(i)(t), -8]} />}</At>
				))}
				<At x={-2.7} z={-2.5} h={1.05}>
					{(sx, sy, s) => (
						<g>
							<BekT x={sx} y={sy} s={s} steam face="smile" armR={t > pour - 0.3 ? [60, 40] : undefined} />
							<Thermos x={sx + 150 * s} y={sy - 380 * s} s={s * 0.9} pour={clamp01((t - pour) / 0.6) * (t < clap ? 1 : 0)} t={t} />
						</g>
					)}
				</At>
				<At x={-0.4} z={-1.6} h={0.92}>
					{(sx, sy, s) => (
						<g>
							<Damir x={sx} y={sy} s={s} steam bruise face={t > clap ? 'sad' : 'neutral'} armL={[50, 40]} />
							<TeaCup x={sx - 150 * s} y={sy - 380 * s} s={s * 0.9} t={t} />
						</g>
					)}
				</At>
				<At x={0.6} z={-2.5} h={0.97}>{(sx, sy, s) => <TyapKid x={sx} y={sy} s={s} steam k={7} face="smile" armL={[12 + 70 * pat(2)(t), -8]} />}</At>
			</>
		),
		over: (t) => (
			<>
				{t < pour + 2 && <Pill text="гаражи · после моста" t={t - 0.2} y={BAR + 120} />}
				<RankPlate t={t} at={T('наш') - at} out={hands} title="КРЕМЕНЬ — НАШ" sub="ТЯП-ЛЯП" />
				<ShakyHands t={t} at={hands} />
			</>
		),
		heads: {bek: [-2.7, 1.75, -2.5]},
	});
}

// 7. home: the sister waits by the door and whispers; mom puts down a plate and doesn't look at me
{
	const at = S('дома');
	const whisper = T('шёпотом') - at;
	const mom = T('мама', idx('плакала')) - at;
	const plate = T('ставит') - at;
	sc.push({
		at,
		grade: 'warm',
		cam: (t) => {
			if (t < mom - 0.1) return {pos: lv([0.4, 1.4, 3.2], [-0.6, 1.25, 1.6], ease(t / 3)), look: [-1.7, 1.05, -2.4], fov: 46};
			return orbit([-0.5, 1.0, -0.9], 4.6, 0.4, 0.15 - 0.15 * ease((t - mom) / 5), 52);
		},
		world: (t) => <Kitchen74 t={t} />,
		flat: (t) => (
			<>
				<KitchenDetails t={t} />
				{t < mom - 0.1 ? (
					<>
						<At x={-1.75} z={-2.55} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} bruise face="neutral" />}</At>
						<At x={-0.9} z={-1.6} h={0.88}>{(sx, sy, s) => <SisT x={sx} y={sy} s={s} face={t > whisper ? 'sad' : 'neutral'} />}</At>
					</>
				) : (
					<>
						<At x={-1.45} z={-0.6} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} bruise face="sad" />}</At>
						<At x={0.35} z={-1.4} h={0.92} lift={0}>{(sx, sy, s) => <MomK x={sx} y={sy} s={s} face="sad" armR={t > plate && t < plate + 1.2 ? [70, 20] : undefined} />}</At>
						<Pin p={[lerp(0.2, -0.4, ease((t - plate) / 0.8)), 0.79, -0.7]}>
							{(x, y, ppm) =>
								t < plate ? null : (
									<g transform={`translate(${x} ${y}) scale(${ppm / 400})`}>
										<ellipse rx={70} ry={22} fill="#f4f6f6" stroke={O} strokeWidth={5} />
										<ellipse rx={44} ry={12} fill="#e8a93a" />
										{[0, 1].map((i) => {
											const k = (t * 0.6 + i * 0.5) % 1;
											return <path key={i} d={`M ${-10 + i * 20} ${-20 - k * 60} q 10 -14 0 -28`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6 * (1 - k)} />;
										})}
									</g>
								)
							}
						</Pin>
					</>
				)}
			</>
		),
		over: (t) => (
			<>
				{t > whisper && t < mom && <Pill text="шёпотом" t={t - whisper} y={BAR + 120} />}
				{t > T('скорой') - at && t < mom - 0.2 && <Big text="03" t={t} at={T('скорой') - at} y={560} size={140} color="#ff5a4a" />}
			</>
		),
		heads: {sis: [-0.9, 1.25, -1.6]},
	});
}

// 8. morning by the school: militia UAZ, the district officer asks — I keep silent — «your friend is silent too»
{
	const at = S('утром');
	const uch = T('участковый') - at;
	const silent = T('молчу') - at;
	const friend = T('твой') - at;
	const ice = T('льду') - at;
	sc.push({
		at,
		grade: 'cold',
		cam: (t) => {
			if (t < uch - 0.1) return {pos: lv([6, 4, 16], [3, 2.2, 9], ease(t / 2.6)), look: [-1, 1.6, -3], fov: 50};
			if (t < silent) return orbit([0.4, 1.3, 0.8], 4.2, 0.2, -0.35, 46);
			if (t < friend - 0.1) return {pos: lv([1.8, 1.55, 3.4], [1.5, 1.55, 2.6], ease((t - silent) / 1.4)), look: [1.2, 1.5, 0.7], fov: 36};
			return orbit([0.4, 1.3, 0.8], 4.0, 0.2, 0.35 - 0.2 * ease((t - friend) / 4), 44);
		},
		world: (t) => <SchoolYard t={t} />,
		flat: (t) => (
			<>
				<UazText p={[-3.2, 1.05, -0.3]} />
				{Array.from({length: 4}).map((_, i) => (
					<At key={i} x={-6 + i * 1.3 + (t * 0.25 * (i % 2 ? 1 : -1)) % 2} z={-6.5} h={0.7}>
						{(sx, sy, s) => <Char x={sx} y={sy} s={s} kid hair="buzz" hat="ushanka" hatColor={USHK[i % 3]} jacket="#2f4f86" pants="#2f3340" face="neutral" />}
					</At>
				))}
				<At x={-0.4} z={0.6} h={1.0}>{(sx, sy, s) => <UchT x={sx} y={sy} s={s} steam face={t > friend ? 'neutral' : 'determined'} />}</At>
				<At x={1.2} z={0.7} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face={t > ice ? 'shock' : 'sad'} />}</At>
			</>
		),
		over: (t) => (
			<>
				{t < uch && <Pill text="школа №17 · утро" t={t - 0.2} y={BAR + 120} />}
				<RankPlate t={t} at={uch} out={silent - 0.2} title="УЧАСТКОВЫЙ" sub="МИЛИЦИЯ" />
				{t > ice && <Big text="«УПАЛ САМ»" t={t} at={ice} y={560} size={100} color="#7fb2ff" />}
			</>
		),
		heads: {uch: [-0.4, 1.75, 0.6]},
	});
}

// 9. «Арман меня не сдал.» — close-up, silence
{
	const at = S('арман', idx('льду'));
	sc.push({
		at,
		grade: 'cold',
		cam: (t, dur) => ({pos: [1.2, 1.6, lerp(3.4, 2.9, ease(t / dur))], look: [1.2, 1.5, 0.7], fov: 36}),
		world: (t) => <SchoolYard t={t} />,
		flat: () => <At x={1.2} z={0.7} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face="sad" />}</At>,
		over: (t) => (
			<>
				<rect width={VW} height={VH} fill="#000" opacity={0.3} />
				<Big text="НЕ СДАЛ" t={t} at={T('сдал') - at} y={600} size={150} color="#fff" />
			</>
		),
	});
}

// 10. evening behind the garages, one bulb: Bek, quietly — «his little brother won't live»
{
	const at = S('вечером');
	const talk = T('твой', idx('тихо')) - at;
	const bro = T('его', idx('рот')) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t) => (t < talk - 0.1 ? {pos: lv([9.5, 1.6, 2.4], [8.4, 1.5, 0.6], ease(t / 3)), look: [6.6, 1.3, -2.8], fov: 46} : orbit([6.5, 1.35, -2.6], 3.0, 0.2, 0.55 - 0.3 * ease((t - talk) / 6), 42)),
		world: (t) => (
			<>
				<Yard t={t} dark={0.8} />
				<Bulb p={[6.6, 3.2, -3.2]} t={t} />
			</>
		),
		flat: (t) => (
			<>
				<At x={6.0} z={-2.8} h={1.05}>{(sx, sy, s) => <BekT x={sx} y={sy} s={s} steam face="neutral" />}</At>
				<At x={7.1} z={-2.4} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face={t > bro ? 'shock' : 'sad'} />}</At>
			</>
		),
		over: (t) => (
			<>
				{t < talk && <Pill text="за гаражами" t={t - 0.2} y={BAR + 120} />}
				<RankPlate t={t} at={T('свидетель') - at} out={T('завтра') - at} title="СВИДЕТЕЛЬ" sub="АРМАН · ЗАРЕЧЬЕ" />
				<Photo t={t} at={bro} x={540} y={540} rot={5} caption="Тимур · 8 лет">
					<Timur x={0} y={105} s={0.3} face="smile" />
				</Photo>
			</>
		),
		heads: {bek: [6.0, 1.75, -2.8]},
	});
}

// 11. by the entrance: Sery catches up — «Не ходи. Но и не отказывайся. Из Тяп-ляпа не уходят.»
{
	const at = S('серый', idx('жить'));
	const say = T('не', idx('подъезда')) - at;
	sc.push({
		at,
		grade: 'night',
		cam: (t) => (t < say - 0.1 ? {pos: lv([3.6, 1.9, 7.0], [2.6, 1.7, 5.4], ease(t / 2)), look: [0.4, 1.2, -1.5], fov: 50} : orbit([0.3, 1.3, -1.4], 4.4, 0.25, -0.35 + 0.25 * ease((t - say) / 5), 46)),
		world: (t) => <Podezd t={t} />,
		flat: (t) => (
			<>
				<PodezdDetails />
				<At x={-0.3} z={-1.5} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} steam bruise face="sad" />}</At>
				<At x={lerp(3.5, 0.9, ease(t / 1.2))} z={-1.2} h={0.94}>{(sx, sy, s) => <SeryT x={sx} y={sy} s={s} steam face="sad" />}</At>
			</>
		),
		over: (t) => <RankPlate t={t} at={T('уходят') - at - 0.6} title="НЕ УХОДЯТ" sub="ИЗ ТЯП-ЛЯПА" />,
		heads: {sery: [0.9, 1.6, -1.2]},
	});
}

// 12. hospital, third floor: Arman at the window, head in bandages, smiles
{
	const at = S('больница');
	const win = T('арман', idx('этаж')) - at;
	const sees = T('он', idx('бинтах')) - at;
	const smile = T('улыбается') - at;
	sc.push({
		at,
		grade: 'cold',
		cam: (t, dur) => {
			if (t < win - 0.1) return {pos: [0, 1.5, lerp(4.4, 3.6, ease(t / 2))], look: [0, 1.3, -1], fov: 52};
			if (t < sees - 0.1) return {pos: lv([1.6, 1.5, 1.6], [1.2, 1.5, 0.9], ease((t - win) / 2)), look: [0.2, 1.4, -2.5], fov: 44};
			return {pos: lv([-1.6, 1.5, 2.2], [-1.0, 1.55, 1.2], ease((t - sees) / Math.max(1, dur - sees))), look: [0.3, 1.45, -2.5], fov: lerp(44, 32, ease((t - smile) / 1.6))};
		},
		world: (t) => <Hospital t={t} evening={1} />,
		flat: (t) => (
			<>
				<At x={0.3} z={-2.55} h={0.96}>{(sx, sy, s) => <ArmanHurt x={sx} y={sy} s={s} face={t > smile ? 'smile' : 'neutral'} />}</At>
				{t < win - 0.1 && <At x={-1.4} z={1.2} h={0.92}>{(sx, sy, s) => <Damir x={sx} y={sy} s={s} bruise face="sad" />}</At>}
			</>
		),
		over: (t) => <>{t < win && <Pill text="3 этаж · травматология" t={t - 0.3} y={BAR + 120} />}</>,
		freezeAt: T('саду') - at + 0.8,
	});
}

// 13. choice
{
	const at = S('что', idx('саду'));
	const c1 = T('один', idx('сделал')) - at;
	const c2 = T('два', idx('бека')) - at;
	sc.push({
		at,
		grade: 'cold',
		cam: (t, dur) => ({pos: lv([-1.0, 1.55, 1.2], [-1.2, 1.6, 2.2], ease(t / dur)), look: [0.3, 1.45, -2.5], fov: 40}),
		world: (t) => <Hospital t={t} evening={1} />,
		flat: () => <At x={0.3} z={-2.55} h={0.96}>{(sx, sy, s) => <ArmanHurt x={sx} y={sy} s={s} face="smile" />}</At>,
		over: (t) => (
			<>
				<rect width={VW} height={VH} fill="#000" opacity={0.45 * ease(t / 0.5)} />
				<text x={540} y={BAR + 170} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill="#fff" stroke={O} strokeWidth={10} paintOrder="stroke" opacity={ease(t / 0.4)}>ЧТО БЫ СДЕЛАЛ ТЫ?</text>
				<Choice2 t={t} at={c1} n="1" l1="ПЕРЕДАТЬ" l2="СЛОВА БЕКА" x={290} col="#b8322a" />
				<Choice2 t={t} at={c2} n="2" l1="СКАЗАТЬ ПРАВДУ" l2="И УЙТИ" x={790} col="#3d6fb5" />
				{t > c2 + 1.2 && <text x={540} y={1080} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={50} fill="#f5c542" stroke={O} strokeWidth={8} paintOrder="stroke">пиши в комментах 👇</text>}
			</>
		),
	});
}

// 14. Ares outro: TikTok doesn't load → tap the helmet → end card
{
	const at = S('а', idx('комментариях'));
	const tap = T('включай') - at;
	const card = T('бот', idx('vpn')) - at;
	sc.push({
		at,
		grade: 'neutral',
		cam: () => ({pos: [0, 3.2, 18.5], look: [0, 2.3, 0.4], fov: 50}),
		world: () => <Bridge t={0} />,
		flat: (t) => {
			if (t > card) {
				const k = ease((t - card) / 0.5);
				return (
					<g>
						<rect width={VW} height={VH} fill="#0d0b10" />
						{Array.from({length: 30}).map((_, i) => <circle key={i} cx={(i * 337) % VW} cy={(i * 211) % VH} r={2 + (i % 3)} fill="#d9283b" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}
						<circle cx={540} cy={640} r={330 + 20 * Math.sin(t * 4)} fill="#d9283b" opacity={0.12} />
						<g transform={`translate(540 640) scale(${0.85 + 0.15 * k})`}>
							<foreignObject x={-300} y={-300} width={600} height={600}><Img src={staticFile('shnurok/ares-helmet.png')} style={{width: 600, height: 600}} /></foreignObject>
						</g>
						<foreignObject x={155} y={960} width={770} height={300} opacity={k}><Img src={staticFile('shnurok/ares-logo.png')} style={{width: 770, height: 300}} /></foreignObject>
						<g opacity={k} transform="translate(540 1300)">
							<rect x={-250} y={-48} width={500} height={96} rx={48} fill="none" stroke="#d9283b" strokeWidth={5} />
							<circle cx={-195} cy={0} r={24} fill="#2aa3e0" />
							<path d="M -206 2 L -184 -10 L -190 12 Z" fill="#fff" />
							<text x={-160} y={14} fontFamily="Inter" fontWeight={900} fontSize={42} fill="#fff">@Aress_vpn_bot</text>
						</g>
					</g>
				);
			}
			const on = t > tap + 0.25;
			const fx = lerp(820, 540, ease((t - tap + 0.6) / 0.5));
			const fy = lerp(1700, 830, ease((t - tap + 0.6) / 0.5));
			const back2 = t > tap + 0.5 ? ease((t - tap - 0.5) / 0.4) : 0;
			return (
				<g>
					<rect width={VW} height={VH} fill="#0b1226" opacity={0.7} />
					<g transform="translate(540 980) rotate(-4)">
						<rect x={-300} y={-620} width={600} height={1180} rx={70} fill="#1b1c26" stroke={O} strokeWidth={12} />
						<rect x={-270} y={-585} width={540} height={1110} rx={46} fill="#141017" />
						{on && <rect x={150} y={-555} width={70} height={32} rx={8} fill="#d9283b" />}
						{on && <text x={185} y={-530} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#fff">VPN</text>}
						{t < tap - 0.7 ? (
							<g>
								<g transform={`translate(0 -60) rotate(${(t * 300) % 360})`}>
									<circle r={54} fill="none" stroke="#333846" strokeWidth={12} />
									<path d="M 0 -54 A 54 54 0 0 1 54 0" fill="none" stroke="#ff3b5c" strokeWidth={12} strokeLinecap="round" />
								</g>
								<text x={0} y={80} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={34} fill="#9aa3b5">Теплоконтроль · 3</text>
								<text x={0} y={130} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30} fill="#ff7a7a">не грузится…</text>
							</g>
						) : (
							<g>
								<text x={0} y={-400} textAnchor="middle" fontFamily="Inter" fontWeight={300} fontSize={96} letterSpacing={22} fill="#e8e8e8">ΛRES</text>
								<text x={0} y={-345} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={30} letterSpacing={10} fill="#bbb">VPN</text>
								<circle cx={0} cy={-80} r={on ? 230 : 200} fill="#d9283b" opacity={on ? 0.22 + 0.08 * Math.sin(t * 6) : 0.06} />
								<foreignObject x={-180} y={-260} width={360} height={360} style={{filter: on ? 'none' : 'grayscale(0.85) brightness(0.6)'}}><Img src={staticFile('shnurok/ares-helmet.png')} style={{width: 360, height: 360}} /></foreignObject>
								<text x={0} y={200} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={50} fill="#fff">{on ? 'ПОДКЛЮЧЕНО' : 'НАЖМИ НА ШЛЕМ'}</text>
							</g>
						)}
					</g>
					<ellipse cx={300} cy={1520} rx={70} ry={46} fill={C.skin} stroke={O} strokeWidth={7} transform="rotate(-30 300 1520)" />
					<g transform={`translate(${lerp(fx, 900, back2)} ${lerp(fy, 1800, back2)}) rotate(-25)`}>
						<rect x={-42} y={0} width={84} height={700} rx={42} fill={C.skin} stroke={O} strokeWidth={7} />
						<ellipse cx={0} cy={30} rx={26} ry={16} fill="#f3d7c2" />
					</g>
					{on && t < tap + 0.7 && <circle cx={540} cy={890} r={60 + 200 * (t - tap - 0.25)} fill="none" stroke="#ff4b4b" strokeWidth={10} opacity={1 - (t - tap - 0.25) / 0.45} />}
				</g>
			);
		},
		over: () => (
			<g transform={`translate(40 ${BAR + 30})`}>
				<rect width={150} height={46} rx={10} fill="#ffffff" opacity={0.9} />
				<text x={75} y={32} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={O}>Реклама</text>
			</g>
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

export const KontrolEp2: React.FC<{audio?: string; cover?: boolean}> = ({audio = '', cover = false}) => {
	const t = useCurrentFrame() / FPS;
	let ci = -1;
	CAPTIONS.forEach((c, i) => {
		if (c[0].start - 0.05 <= t) ci = i;
	});
	const lastEnd = WORDS[WORDS.length - 1].end;
	const endFade = interpolate(t, [KONTROL02_DURATION - 0.3, KONTROL02_DURATION], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SCENES.map((sd, i) => {
				const from = sd.at;
				const to = i < SCENES.length - 1 ? SCENES[i + 1].at : KONTROL02_DURATION;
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
			<div style={{position: 'absolute', right: 40, top: 56, fontFamily: 'Inter', fontWeight: 700, fontSize: 28, color: '#f5c542', opacity: 0.9}}>Теплоконтроль · 2 · Свидетель</div>
			<AbsoluteFill style={{background: '#000', opacity: endFade}} />
			{audio && <Audio src={staticFile(audio)} />}
		</AbsoluteFill>
	);
};

