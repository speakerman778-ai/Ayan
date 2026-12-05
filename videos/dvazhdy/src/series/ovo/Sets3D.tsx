import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';

// ================================================================== 3D sets for «Овощ» (Вселенная Шнурка)
// Low-poly toy look: flat colours, soft light, crowd made of little capsule people.

export type CamSpec = {pos: [number, number, number]; look: [number, number, number]; fov?: number};

const KITS = ['#c0392b', '#2e86de', '#f1c40f', '#27ae60', '#8e44ad', '#ecf0f1', '#e67e22', '#1f3a8a', '#7b1e3a'];
const rand = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/** Pitch with mown stripes and white lines. */
const Pitch: React.FC = () => {
	const tex = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = 1024;
		c.height = 1536;
		const g = c.getContext('2d')!;
		for (let i = 0; i < 12; i++) {
			g.fillStyle = i % 2 ? '#2f8a3a' : '#36993f';
			g.fillRect(0, i * 128, 1024, 128);
		}
		g.strokeStyle = '#f4f4f0';
		g.lineWidth = 8;
		g.strokeRect(40, 40, 944, 1456);
		g.beginPath();
		g.moveTo(40, 768);
		g.lineTo(984, 768);
		g.stroke();
		g.beginPath();
		g.arc(512, 768, 120, 0, Math.PI * 2);
		g.stroke();
		g.strokeRect(232, 40, 560, 230);
		g.strokeRect(372, 40, 280, 90);
		g.strokeRect(232, 1266, 560, 230);
		g.strokeRect(372, 1406, 280, 90);
		g.beginPath();
		g.arc(512, 190, 6, 0, Math.PI * 2);
		g.fillStyle = '#f4f4f0';
		g.fill();
		const t = new THREE.CanvasTexture(c);
		t.anisotropy = 8;
		return t;
	}, []);
	return (
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
			<planeGeometry args={[68, 102]} />
			<meshStandardMaterial map={tex} roughness={0.95} />
		</mesh>
	);
};

/** One side stand: stepped concrete with seated capsule fans. */
const Stand: React.FC<{side: 'n' | 's' | 'e' | 'w'; t: number; roar: number}> = ({side, t, roar}) => {
	const len = side === 'e' || side === 'w' ? 112 : 80;
	const rows = 9;
	const fans = useMemo(() => {
		const arr: {x: number; row: number; c: string; ph: number}[] = [];
		let n = 0;
		for (let r = 0; r < rows; r++) {
			for (let x = -len / 2 + 1.2; x < len / 2 - 1; x += 1.6) {
				n++;
				if (rand(n + side.charCodeAt(0)) < 0.12) continue;
				arr.push({x: x + (rand(n * 3) - 0.5) * 0.4, row: r, c: KITS[Math.floor(rand(n * 7 + side.charCodeAt(0)) * KITS.length)], ph: rand(n * 11) * 6});
			}
		}
		return arr;
	}, [len, side]);
	const rot = {n: 0, s: Math.PI, e: -Math.PI / 2, w: Math.PI / 2}[side];
	const dist = side === 'e' || side === 'w' ? 40 : 57;
	return (
		<group rotation={[0, rot, 0]}>
			<group position={[0, 0, -dist]}>
				{Array.from({length: rows}).map((_, r) => (
					<mesh key={r} position={[0, 0.6 + r * 1.2, -r * 1.6]}>
						<boxGeometry args={[len, 1.2 + r * 2.4, 1.6]} />
						<meshStandardMaterial color={r % 2 ? '#b9bcc4' : '#c9ccd3'} />
					</mesh>
				))}
				{/* ad boards */}
				<mesh position={[0, 0.6, 2.2]}>
					<boxGeometry args={[len, 1.2, 0.3]} />
					<meshStandardMaterial color="#1f3a8a" emissive="#1f3a8a" emissiveIntensity={0.3} />
				</mesh>
				{Array.from({length: Math.floor(len / 12)}).map((_, i) => (
					<mesh key={i} position={[-len / 2 + 6 + i * 12, 0.6, 2.4]}>
						<boxGeometry args={[6, 0.8, 0.05]} />
						<meshStandardMaterial color={i % 2 ? '#f1c40f' : '#c0392b'} emissive={i % 2 ? '#f1c40f' : '#c0392b'} emissiveIntensity={0.4} />
					</mesh>
				))}
				{fans.map((f, i) => {
					const jump = Math.max(0, Math.sin(t * (4 + roar * 6) + f.ph)) * (0.08 + roar * 0.45);
					return (
						<group key={i} position={[f.x, 1.25 + f.row * 2.4 + jump, -f.row * 1.6 - 0.2]}>
							<mesh>
								<capsuleGeometry args={[0.34, 0.5, 3, 6]} />
								<meshStandardMaterial color={f.c} />
							</mesh>
							<mesh position={[0, 0.72, 0]}>
								<sphereGeometry args={[0.28, 8, 6]} />
								<meshStandardMaterial color="#f2c9a0" />
							</mesh>
						</group>
					);
				})}
				{/* roof */}
				<mesh position={[0, rows * 2.4 + 5, -rows * 1.6 / 2]}>
					<boxGeometry args={[len + 4, 0.6, rows * 1.6 + 6]} />
					<meshStandardMaterial color="#d7dae0" />
				</mesh>
			</group>
		</group>
	);
};

const Goal: React.FC<{z: number}> = ({z}) => {
	const d = z > 0 ? 1 : -1;
	return (
		<group position={[0, 0, z]}>
			{[-3.66, 3.66].map((x) => (
				<mesh key={x} position={[x, 1.22, 0]}>
					<cylinderGeometry args={[0.08, 0.08, 2.44, 8]} />
					<meshStandardMaterial color="#ffffff" />
				</mesh>
			))}
			<mesh position={[0, 2.44, 0]} rotation={[0, 0, Math.PI / 2]}>
				<cylinderGeometry args={[0.08, 0.08, 7.4, 8]} />
				<meshStandardMaterial color="#ffffff" />
			</mesh>
			<mesh position={[0, 1.22, d * 1.2]}>
				<boxGeometry args={[7.3, 2.4, 2.4]} />
				<meshStandardMaterial color="#ffffff" wireframe transparent opacity={0.5} />
			</mesh>
		</group>
	);
};

const Floodlight: React.FC<{x: number; z: number}> = ({x, z}) => (
	<group position={[x, 0, z]}>
		<mesh position={[0, 16, 0]}>
			<cylinderGeometry args={[0.4, 0.6, 32, 8]} />
			<meshStandardMaterial color="#6b6f7a" />
		</mesh>
		<mesh position={[0, 33, 0]}>
			<boxGeometry args={[6, 3, 1]} />
			<meshStandardMaterial color="#fffbe6" emissive="#fffbe6" emissiveIntensity={1.5} />
		</mesh>
	</group>
);

/** Big screen showing the score. */
const Screen: React.FC<{text: string}> = ({text}) => {
	const tex = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = 512;
		c.height = 192;
		const g = c.getContext('2d')!;
		g.fillStyle = '#10131c';
		g.fillRect(0, 0, 512, 192);
		g.fillStyle = '#f1c40f';
		g.font = '900 44px Inter, sans-serif';
		g.textAlign = 'center';
		g.fillText('ФИНАЛ', 256, 70);
		g.fillStyle = '#ffffff';
		g.font = '900 64px Inter, sans-serif';
		g.fillText(text, 256, 150);
		return new THREE.CanvasTexture(c);
	}, [text]);
	return (
		<mesh position={[0, 21, -66]}>
			<planeGeometry args={[20, 7.5]} />
			<meshBasicMaterial map={tex} />
		</mesh>
	);
};

export const StadiumSet: React.FC<{t: number; roar?: number; score?: string; night?: boolean; var?: boolean}> = ({t, roar = 0, score = '1 : 1', var: showVar = false}) => (
	<>
		<color attach="background" args={['#1b2440']} />
		<fog attach="fog" args={['#1b2440', 80, 190]} />
		<ambientLight intensity={0.75} />
		<hemisphereLight args={['#cfe0ff', '#2f6b3a', 0.6]} />
		<directionalLight position={[20, 40, 10]} intensity={1.4} />
		<Pitch />
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
			<planeGeometry args={[110, 150]} />
			<meshStandardMaterial color="#2a7a34" />
		</mesh>
		<Goal z={-51} />
		<Goal z={51} />
		{(['n', 's', 'e', 'w'] as const).map((s) => (
			<Stand key={s} side={s} t={t} roar={roar} />
		))}
		{[-48, 48].map((x) => [-70, 70].map((z) => <Floodlight key={`${x}${z}`} x={x} z={z} />))}
		<Screen text={score} />
		{showVar && (
			<group position={[-36, 0, 0]}>
				<mesh position={[0, 1.4, 0]}>
					<boxGeometry args={[0.3, 2.8, 0.3]} />
					<meshStandardMaterial color="#2b2b33" />
				</mesh>
				<mesh position={[0, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
					<boxGeometry args={[2.4, 1.5, 0.2]} />
					<meshStandardMaterial color="#10131c" emissive="#3a6fd8" emissiveIntensity={0.6} />
				</mesh>
			</group>
		)}
	</>
);

/** Locker room: white walls with a red band, blue lockers, wooden bench. */
export const LockerSet: React.FC<{t: number; dim?: number; door?: number}> = ({t, dim = 0, door = 0}) => (
	<>
		<color attach="background" args={['#cfd3da']} />
		<ambientLight intensity={0.9 - dim * 0.5} />
		<directionalLight position={[3, 8, 6]} intensity={1.1 - dim * 0.6} />
		<pointLight position={[0, 5, 2]} intensity={20 * (1 - dim * 0.6) * (0.97 + 0.03 * Math.sin(t * 40))} distance={20} />
		{/* floor */}
		<mesh rotation={[-Math.PI / 2, 0, 0]}>
			<planeGeometry args={[30, 30]} />
			<meshStandardMaterial color="#9a9da6" />
		</mesh>
		{/* back wall */}
		<mesh position={[0, 4, -3]}>
			<planeGeometry args={[30, 8]} />
			<meshStandardMaterial color="#e9ebef" />
		</mesh>
		<mesh position={[0, 6.2, -2.98]}>
			<planeGeometry args={[30, 0.6]} />
			<meshStandardMaterial color="#c0392b" />
		</mesh>
		{/* lockers */}
		{Array.from({length: 9}).map((_, i) => (
			<group key={i} position={[-8 + i * 2, 0, -2.6]}>
				<mesh position={[0, 2.3, 0]}>
					<boxGeometry args={[1.9, 4.6, 0.8]} />
					<meshStandardMaterial color="#1f4fa8" />
				</mesh>
				{[0, 1, 2, 3].map((k) => (
					<mesh key={k} position={[0, 4.0 - k * 0.18, 0.41]}>
						<boxGeometry args={[1.2, 0.07, 0.02]} />
						<meshStandardMaterial color="#13306b" />
					</mesh>
				))}
				<mesh position={[0.7, 2.3, 0.42]}>
					<boxGeometry args={[0.08, 0.4, 0.04]} />
					<meshStandardMaterial color="#c9ccd3" />
				</mesh>
			</group>
		))}
		{/* exit door (swings open by `door` 0..1) */}
		<group position={[3.9, 0, -2.12]}>
			<mesh position={[0, 2.4, -0.05]}>
				<boxGeometry args={[2.0, 4.8, 0.1]} />
				<meshStandardMaterial color="#2b2b33" />
			</mesh>
			<group position={[-0.9, 0, 0]} rotation={[0, -door * 1.4, 0]}>
				<mesh position={[0.9, 2.3, 0.05]}>
					<boxGeometry args={[1.8, 4.6, 0.12]} />
					<meshStandardMaterial color="#8a5a35" />
				</mesh>
				<mesh position={[1.55, 2.2, 0.15]}>
					<boxGeometry args={[0.1, 0.5, 0.08]} />
					<meshStandardMaterial color="#d7dae0" />
				</mesh>
				<mesh position={[0.9, 3.9, 0.12]}>
					<boxGeometry args={[1.0, 0.4, 0.02]} />
					<meshStandardMaterial color="#27ae60" emissive="#27ae60" emissiveIntensity={0.6} />
				</mesh>
			</group>
		</group>
		{/* bench */}
		<mesh position={[0, 0.9, -1.4]}>
			<boxGeometry args={[18, 0.2, 0.9]} />
			<meshStandardMaterial color="#b9773d" />
		</mesh>
		{[-7, 0, 7].map((x) => (
			<mesh key={x} position={[x, 0.45, -1.4]}>
				<boxGeometry args={[0.2, 0.9, 0.7]} />
				<meshStandardMaterial color="#6b6f7a" />
			</mesh>
		))}
		{/* ball + towel */}
		<mesh position={[5.2, 0.36, 0.2]}>
			<sphereGeometry args={[0.36, 16, 12]} />
			<meshStandardMaterial color="#f4f4f0" />
		</mesh>
		<mesh position={[-3, 1.04, -1.4]}>
			<boxGeometry args={[1.2, 0.08, 0.7]} />
			<meshStandardMaterial color="#f1c40f" />
		</mesh>
	</>
);

export const Scene3D: React.FC<{cam: CamSpec; children: React.ReactNode}> = ({cam, children}) => (
	<ThreeCanvas
		width={1080}
		height={1920}
		style={{position: 'absolute', inset: 0}}
		camera={{position: cam.pos, fov: cam.fov ?? 50, near: 0.1, far: 400}}
		gl={{antialias: true}}
		onCreated={({camera}) => camera.lookAt(...cam.look)}
	>
		<CamUpdate cam={cam} />
		{children}
	</ThreeCanvas>
);

const CamUpdate: React.FC<{cam: CamSpec}> = ({cam}) => {
	const {camera} = useThree();
	camera.position.set(...cam.pos);
	(camera as THREE.PerspectiveCamera).fov = cam.fov ?? 50;
	camera.lookAt(...cam.look);
	camera.updateProjectionMatrix();
	return null;
};
