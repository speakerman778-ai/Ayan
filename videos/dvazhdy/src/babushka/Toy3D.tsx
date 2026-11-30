import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {ShotCtx} from '../lib';
import {Subs} from './Babushka';

// ------------------------------------------------------------------ materials & textures
const plastic = (color: string, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
	new THREE.MeshPhysicalMaterial({color, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25, ...extra});

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	draw(c.getContext('2d')!);
	const tx = new THREE.CanvasTexture(c);
	tx.colorSpace = THREE.SRGBColorSpace;
	tx.anisotropy = 8;
	if (repeat) {
		tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
		tx.repeat.set(...repeat);
	}
	return tx;
};

const useTextures = () =>
	useMemo(() => {
		const checker = canvasTex(
			128,
			128,
			(g) => {
				g.fillStyle = '#fffaf0';
				g.fillRect(0, 0, 128, 128);
				g.fillStyle = 'rgba(217,72,59,0.85)';
				g.fillRect(0, 0, 64, 64);
				g.fillRect(64, 64, 64, 64);
				g.fillStyle = 'rgba(217,72,59,0.4)';
				g.fillRect(64, 0, 64, 64);
				g.fillRect(0, 64, 64, 64);
			},
			[6, 4],
		);
		const wallpaper = canvasTex(
			256,
			256,
			(g) => {
				g.fillStyle = '#f3e3c3';
				g.fillRect(0, 0, 256, 256);
				const flower = (x: number, y: number) => {
					g.fillStyle = '#e5c999';
					for (let k = 0; k < 4; k++) {
						g.beginPath();
						g.arc(x + Math.cos((k * Math.PI) / 2) * 9, y + Math.sin((k * Math.PI) / 2) * 9, 7, 0, Math.PI * 2);
						g.fill();
					}
					g.fillStyle = '#d9a86a';
					g.beginPath();
					g.arc(x, y, 5, 0, Math.PI * 2);
					g.fill();
				};
				flower(64, 64);
				flower(192, 192);
			},
			[6, 4],
		);
		const planks = canvasTex(
			256,
			256,
			(g) => {
				g.fillStyle = '#c98c55';
				g.fillRect(0, 0, 256, 256);
				g.strokeStyle = '#a8713f';
				g.lineWidth = 5;
				for (let i = 0; i <= 4; i++) {
					g.beginPath();
					g.moveTo(i * 64, 0);
					g.lineTo(i * 64, 256);
					g.stroke();
				}
			},
			[4, 3],
		);
		const apron = canvasTex(
			256,
			256,
			(g) => {
				g.fillStyle = '#fbf3e2';
				g.fillRect(0, 0, 256, 256);
				g.fillStyle = '#d9483b';
				for (let r = 0; r < 5; r++)
					for (let c = 0; c < 5; c++) {
						g.beginPath();
						g.arc(c * 52 + (r % 2) * 26 + 12, r * 52 + 20, 9, 0, Math.PI * 2);
						g.fill();
					}
			},
			[2, 1],
		);
		const tile = canvasTex(
			128,
			128,
			(g) => {
				g.fillStyle = '#f7f3ea';
				g.fillRect(0, 0, 128, 128);
				g.fillStyle = '#dbe7f1';
				g.fillRect(4, 4, 56, 56);
				g.fillRect(68, 68, 56, 56);
				g.fillStyle = '#fbf8f1';
				g.fillRect(68, 4, 56, 56);
				g.fillRect(4, 68, 56, 56);
			},
			[11, 2],
		);
		return {checker, wallpaper, planks, apron, tile};
	}, []);

// ------------------------------------------------------------------ helpers
type V3 = [number, number, number];
const M: React.FC<{geo: React.ReactNode; mat: THREE.Material; p?: V3; r?: V3; s?: V3 | number; noShadow?: boolean}> = ({geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1, noShadow}) => (
	<mesh position={p} rotation={r} scale={typeof s === 'number' ? [s, s, s] : s} castShadow={!noShadow} receiveShadow material={mat}>
		{geo}
	</mesh>
);

/** Capsule limb from a to b. */
const Limb: React.FC<{a: V3; b: V3; r: number; mat: THREE.Material}> = ({a, b, r, mat}) => {
	const va = new THREE.Vector3(...a);
	const vb = new THREE.Vector3(...b);
	const mid = va.clone().add(vb).multiplyScalar(0.5);
	const dir = vb.clone().sub(va);
	const len = dir.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
	const e = new THREE.Euler().setFromQuaternion(q);
	return (
		<mesh position={mid} rotation={e} castShadow material={mat}>
			<capsuleGeometry args={[r, Math.max(0.01, len), 8, 16]} />
		</mesh>
	);
};

// ------------------------------------------------------------------ characters
const SKIN = '#f6c9a0';

/** Баба Валя, toy version. Origin = between the feet. */
const Granny: React.FC<{t: number; p: V3; ry?: number; apronTex: THREE.Texture}> = ({t, p, ry = 0, apronTex}) => {
	const m = useMemo(
		() => ({
			skin: plastic(SKIN),
			dress: plastic('#7d5fa6'),
			apron: plastic('#ffffff', {map: apronTex}),
			hair: plastic('#cfcac2', {roughness: 0.6}),
			black: plastic('#2a1f1b', {roughness: 0.2}),
			white: new THREE.MeshBasicMaterial({color: '#ffffff'}),
			cheek: plastic('#f29b8a', {transparent: true, opacity: 0.75}),
			glass: plastic('#3b2a22', {metalness: 0.4}),
			stock: plastic('#c79d7f'),
			shoe: plastic('#5a3a28'),
			ladle: new THREE.MeshStandardMaterial({color: '#d9d9de', metalness: 0.85, roughness: 0.25}),
		}),
		[apronTex],
	);
	const breathe = 1 + Math.sin(t * 2.2) * 0.012;
	const blink = (t % 3.4) > 3.25 ? 0.12 : 1;
	const nod = Math.sin(t * 1.6) * 0.05;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{/* legs + shoes */}
			{[-0.2, 0.2].map((x) => (
				<group key={x}>
					<M geo={<cylinderGeometry args={[0.12, 0.13, 0.7, 16]} />} mat={m.stock} p={[x, 0.42, 0]} />
					<M geo={<sphereGeometry args={[0.2, 20, 14]} />} mat={m.shoe} p={[x, 0.1, 0.07]} s={[1, 0.55, 1.35]} />
				</group>
			))}
			<group scale={[1, breathe, 1]}>
				{/* dress */}
				<M geo={<cylinderGeometry args={[0.5, 0.86, 1.35, 40]} />} mat={m.dress} p={[0, 1.38, 0]} />
				<M geo={<sphereGeometry args={[0.86, 40, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />} mat={m.dress} p={[0, 0.71, 0]} s={[1, 0.12, 1]} />
				{/* apron front */}
				<M geo={<cylinderGeometry args={[0.52, 0.89, 1.15, 32, 1, true, -0.75, 1.5]} />} mat={m.apron} p={[0, 1.3, 0.005]} />
				{/* shoulders */}
				<M geo={<sphereGeometry args={[0.55, 32, 20]} />} mat={m.dress} p={[0, 2.02, 0]} s={[1, 0.55, 0.85]} />
				{/* arms: left hangs, right reaches to the table with a ladle */}
				<Limb a={[-0.52, 2.0, 0]} b={[-0.66, 1.35, 0.12]} r={0.15} mat={m.dress} />
				<M geo={<sphereGeometry args={[0.16, 20, 14]} />} mat={m.skin} p={[-0.68, 1.18, 0.15]} />
				<Limb a={[0.52, 2.0, 0]} b={[1.05, 1.6, 0.45]} r={0.15} mat={m.dress} />
				<M geo={<sphereGeometry args={[0.16, 20, 14]} />} mat={m.skin} p={[1.16, 1.55, 0.52]} />
				{/* ladle */}
				<group position={[1.16, 1.55, 0.52]} rotation={[0.2, 0, -0.35]}>
					<M geo={<cylinderGeometry args={[0.035, 0.035, 1.1, 10]} />} mat={m.ladle} p={[0, 0.5, 0]} />
					<M geo={<sphereGeometry args={[0.18, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />} mat={m.ladle} p={[0, 1.08, 0]} r={[Math.PI, 0, 0]} s={[1, 0.6, 1]} />
				</group>
				{/* neck + head */}
				<M geo={<cylinderGeometry args={[0.14, 0.16, 0.3, 16]} />} mat={m.skin} p={[0, 2.3, 0]} />
				<group position={[0, 2.85, 0]} rotation={[nod, 0, Math.sin(t * 1.1) * 0.04]}>
					<M geo={<sphereGeometry args={[0.62, 40, 30]} />} mat={m.skin} s={[1, 1.05, 0.95]} />
					{/* ears */}
					{[-1, 1].map((k) => (
						<M key={k} geo={<sphereGeometry args={[0.13, 16, 12]} />} mat={m.skin} p={[k * 0.6, 0, 0]} s={[0.6, 1, 0.8]} />
					))}
					{/* hair cap + bun */}
					<M geo={<sphereGeometry args={[0.66, 40, 24, 0, Math.PI * 2, 0, 1.25]} />} mat={m.hair} r={[-0.55, 0, 0]} s={[1, 1.04, 0.98]} />
					<M geo={<sphereGeometry args={[0.3, 24, 18]} />} mat={m.hair} p={[0, 0.62, -0.28]} />
					{/* eyes */}
					{[-1, 1].map((k) => (
						<group key={k} position={[k * 0.22, 0.06, 0.55]}>
							<M geo={<sphereGeometry args={[0.1, 20, 16]} />} mat={m.black} s={[0.85, 1.15 * blink, 0.5]} noShadow />
							<M geo={<sphereGeometry args={[0.035, 10, 8]} />} mat={m.white} p={[0.03, 0.05, 0.05]} s={blink} noShadow />
							<M geo={<torusGeometry args={[0.17, 0.022, 10, 32]} />} mat={m.glass} p={[0, 0, 0.06]} noShadow />
						</group>
					))}
					<M geo={<cylinderGeometry args={[0.018, 0.018, 0.12, 8]} />} mat={m.glass} p={[0, 0.07, 0.63]} r={[0, 0, Math.PI / 2]} noShadow />
					{/* brows */}
					{[-1, 1].map((k) => (
						<M key={k} geo={<capsuleGeometry args={[0.025, 0.14, 4, 8]} />} mat={m.black} p={[k * 0.22, 0.3, 0.55]} r={[0, 0, Math.PI / 2 + k * 0.12]} noShadow />
					))}
					{/* cheeks, nose, smile */}
					{[-1, 1].map((k) => (
						<M key={k} geo={<sphereGeometry args={[0.1, 16, 10]} />} mat={m.cheek} p={[k * 0.36, -0.14, 0.48]} s={[1.2, 0.7, 0.4]} noShadow />
					))}
					<M geo={<sphereGeometry args={[0.08, 16, 12]} />} mat={m.skin} p={[0, -0.06, 0.62]} />
					<M geo={<torusGeometry args={[0.12, 0.025, 8, 24, Math.PI]} />} mat={m.black} p={[0, -0.2, 0.56]} r={[0.25, 0, Math.PI]} noShadow />
				</group>
			</group>
		</group>
	);
};

/** Speaker «Аня» with a glowing LED face. Origin = bottom centre. */
const Speaker: React.FC<{t: number; p: V3; s?: number}> = ({t, p, s = 1}) => {
	const pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 2.2));
	const blink = (t % 3.7) > 3.55 ? 0.15 : 1;
	const m = useMemo(
		() => ({
			body: plastic('#ece6f6', {roughness: 0.55, clearcoat: 0.3}),
			top: plastic('#d9d1ea'),
			screen: plastic('#2b2540', {roughness: 0.15}),
			led: new THREE.MeshBasicMaterial({color: '#8f7dff'}),
			cheek: plastic('#f29b8a', {transparent: true, opacity: 0.6}),
		}),
		[],
	);
	return (
		<group position={p} scale={s}>
			<M geo={<cylinderGeometry args={[0.55, 0.55, 1.3, 48]} />} mat={m.body} p={[0, 0.65, 0]} />
			<M geo={<torusGeometry args={[0.5, 0.06, 12, 48]} />} mat={m.body} p={[0, 1.3, 0]} r={[Math.PI / 2, 0, 0]} />
			<M geo={<cylinderGeometry args={[0.5, 0.5, 0.06, 48]} />} mat={m.top} p={[0, 1.33, 0]} />
			<mesh position={[0, 1.37, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.led}>
				<torusGeometry args={[0.36, 0.035 * (0.8 + pulse * 0.4), 10, 48]} />
			</mesh>
			<pointLight position={[0, 1.5, 0]} color="#8f7dff" intensity={pulse * 1.2} distance={2.5} />
			{/* curved screen on the front */}
			<M geo={<cylinderGeometry args={[0.565, 0.565, 0.5, 32, 1, true, -0.62, 1.24]} />} mat={m.screen} p={[0, 0.85, 0]} />
			{[-1, 1].map((k) => (
				<mesh key={k} position={[k * 0.15, 0.9, 0.566]} scale={[1, blink, 1]} material={m.led}>
					<capsuleGeometry args={[0.045, 0.08, 4, 10]} />
				</mesh>
			))}
			<mesh position={[0, 0.74, 0.56]} rotation={[0, 0, Math.PI]} material={m.led}>
				<torusGeometry args={[0.08, 0.02, 8, 20, Math.PI]} />
			</mesh>
			{[-1, 1].map((k) => (
				<M key={k} geo={<sphereGeometry args={[0.07, 12, 8]} />} mat={m.cheek} p={[k * 0.33, 0.7, 0.5]} s={[1.2, 0.6, 0.4]} noShadow />
			))}
		</group>
	);
};

const Borscht: React.FC<{t: number; p: V3}> = ({t, p}) => {
	const m = useMemo(
		() => ({
			plate: plastic('#fffaf0'),
			soup: plastic('#b3233a', {roughness: 0.15}),
			cream: plastic('#ffffff'),
			herb: plastic('#5f9e55'),
			spoon: new THREE.MeshStandardMaterial({color: '#d9d9de', metalness: 0.85, roughness: 0.25}),
			steam: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false}),
		}),
		[],
	);
	return (
		<group position={p}>
			<M geo={<cylinderGeometry args={[0.55, 0.42, 0.14, 40]} />} mat={m.plate} p={[0, 0.07, 0]} />
			<M geo={<cylinderGeometry args={[0.44, 0.44, 0.02, 40]} />} mat={m.soup} p={[0, 0.13, 0]} />
			<M geo={<sphereGeometry args={[0.1, 16, 10]} />} mat={m.cream} p={[-0.05, 0.14, 0.05]} s={[1.2, 0.3, 1]} />
			{[[0.15, -0.1], [-0.2, 0.15], [0.1, 0.2]].map(([x, z], i) => (
				<M key={i} geo={<boxGeometry args={[0.1, 0.02, 0.03]} />} mat={m.herb} p={[x, 0.145, z]} r={[0, i, 0]} noShadow />
			))}
			<group position={[0.25, 0.15, 0.1]} rotation={[0, -0.6, 0.9]}>
				<M geo={<cylinderGeometry args={[0.025, 0.025, 0.8, 8]} />} mat={m.spoon} p={[0, 0.4, 0]} />
			</group>
			{[0, 1, 2, 3].map((i) => {
				const ph = (t * 0.5 + i * 0.25) % 1;
				return (
					<mesh key={i} position={[Math.sin(ph * 6 + i) * 0.12 - 0.1 + i * 0.06, 0.25 + ph * 1.2, 0]} scale={[0.08 + ph * 0.1, 0.14 + ph * 0.2, 0.08 + ph * 0.1]} material={m.steam}>
						<sphereGeometry args={[1, 12, 10]} />
					</mesh>
				);
			})}
		</group>
	);
};

// ------------------------------------------------------------------ the kitchen diorama
const Kitchen: React.FC<{t: number}> = ({t}) => {
	const tx = useTextures();
	const m = useMemo(
		() => ({
			wall: plastic('#ffffff', {map: tx.wallpaper, roughness: 0.8, clearcoat: 0}),
			tile: plastic('#ffffff', {map: tx.tile, roughness: 0.3}),
			floor: plastic('#ffffff', {map: tx.planks, roughness: 0.6, clearcoat: 0.2}),
			wood: plastic('#c98c55'),
			woodDark: plastic('#9c6338'),
			cloth: plastic('#ffffff', {map: tx.checker, roughness: 0.7, clearcoat: 0}),
			glass: new THREE.MeshBasicMaterial({color: '#9fd0e8'}),
			grass: plastic('#7dbb6a'),
			curtain: plastic('#f4efe4', {roughness: 0.8, clearcoat: 0}),
			red: plastic('#d9483b'),
			ochre: plastic('#e8a93a'),
			yellow: plastic('#f2c230'),
			green: plastic('#5f9e55'),
			cream: plastic('#fffaf0'),
			jar: new THREE.MeshPhysicalMaterial({color: '#ffffff', transmission: 0.6, roughness: 0.1, thickness: 0.2, transparent: true, opacity: 0.6}),
			pot: plastic('#c7643c'),
			table: plastic('#b98a5e'),
			pie: plastic('#e0a45a'),
			sky: new THREE.MeshBasicMaterial({color: '#fff1c0'}),
		}),
		[tx],
	);
	const pend = Math.sin(t * 3.2) * 0.3;
	const sway = Math.sin(t * 1.4) * 0.05;
	return (
		<group>
			{/* tabletop the diorama sits on */}
			<M geo={<boxGeometry args={[40, 0.4, 30]} />} mat={m.table} p={[0, -0.5, 0]} noShadow />
			{/* base */}
			<M geo={<boxGeometry args={[11, 0.3, 7]} />} mat={m.floor} p={[0, -0.15, 0]} />
			{/* back wall + tiles */}
			<M geo={<boxGeometry args={[11, 7.2, 0.3]} />} mat={m.wall} p={[0, 3.6, -3.35]} />
			<M geo={<boxGeometry args={[11, 1.6, 0.06]} />} mat={m.tile} p={[0, 2.35, -3.18]} />
			{/* window */}
			<group position={[-1.9, 4.75, -3.15]}>
				<M geo={<boxGeometry args={[2.5, 2.6, 0.12]} />} mat={m.woodDark} />
				<M geo={<boxGeometry args={[2.2, 2.3, 0.02]} />} mat={m.glass} p={[0, 0, 0.07]} noShadow />
				<M geo={<boxGeometry args={[2.2, 0.8, 0.03]} />} mat={m.grass} p={[0, -0.75, 0.08]} noShadow />
				<M geo={<sphereGeometry args={[0.26, 20, 14]} />} mat={m.sky} p={[0.55, 0.6, 0.09]} s={[1, 1, 0.1]} noShadow />
				<M geo={<boxGeometry args={[0.08, 2.3, 0.08]} />} mat={m.woodDark} p={[0, 0, 0.1]} />
				<M geo={<boxGeometry args={[2.2, 0.08, 0.08]} />} mat={m.woodDark} p={[0, 0.1, 0.1]} />
				{/* sill + geraniums */}
				<M geo={<boxGeometry args={[2.9, 0.14, 0.55]} />} mat={m.cream} p={[0, -1.35, 0.25]} />
				{[-0.85, 0.85].map((x, i) => (
					<group key={i} position={[x, -1.28, 0.3]}>
						<M geo={<cylinderGeometry args={[0.2, 0.15, 0.32, 20]} />} mat={m.pot} p={[0, 0.16, 0]} />
						<M geo={<sphereGeometry args={[0.3, 20, 14]} />} mat={m.green} p={[0, 0.5, 0]} s={[1, 0.75, 1]} />
						{[[-0.12, 0.7, 0.1], [0.12, 0.74, 0.05], [0, 0.66, 0.22], [0.18, 0.6, 0.18]].map((q, k) => (
							<M key={k} geo={<sphereGeometry args={[0.09, 12, 10]} />} mat={m.red} p={[q[0], q[1] + Math.sin(t * 2 + k) * 0.01, q[2]]} />
						))}
					</group>
				))}
				{/* curtains */}
				{[-1, 1].map((k) => (
					<group key={k} position={[k * 1.05, 0.15, 0.25]} rotation={[0, 0, k * sway]}>
						<M geo={<cylinderGeometry args={[0.28, 0.42, 2.5, 20, 1, false]} />} mat={m.curtain} p={[0, -0.1, 0]} s={[1, 1, 0.35]} />
					</group>
				))}
				<M geo={<cylinderGeometry args={[0.05, 0.05, 3.2, 10]} />} mat={m.wood} p={[0, 1.42, 0.3]} r={[0, 0, Math.PI / 2]} />
			</group>
			{/* cuckoo-style wall clock with pendulum */}
			<group position={[2.45, 6.6, -3.12]}>
				<group rotation={[0, 0, pend]}>
					<M geo={<cylinderGeometry args={[0.025, 0.025, 1.2, 8]} />} mat={m.woodDark} p={[0, -0.6, 0]} />
					<M geo={<cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />} mat={m.ochre} p={[0, -1.22, 0]} r={[Math.PI / 2, 0, 0]} />
				</group>
				<M geo={<boxGeometry args={[1.0, 1.1, 0.3]} />} mat={m.wood} p={[0, 0.2, 0.05]} />
				<M geo={<cylinderGeometry args={[0.36, 0.36, 0.05, 32]} />} mat={m.cream} p={[0, 0.2, 0.22]} r={[Math.PI / 2, 0, 0]} />
				<M geo={<boxGeometry args={[0.04, 0.26, 0.02]} />} mat={m.woodDark} p={[0, 0.3, 0.26]} />
				<M geo={<boxGeometry args={[0.2, 0.04, 0.02]} />} mat={m.woodDark} p={[0.08, 0.2, 0.26]} />
				<M geo={<coneGeometry args={[0.8, 0.5, 4]} />} mat={m.woodDark} p={[0, 0.98, 0.05]} r={[0, Math.PI / 4, 0]} s={[1, 1, 0.4]} />
			</group>
			{/* shelf with jars */}
			<group position={[1.55, 4.3, -2.9]}>
				<M geo={<boxGeometry args={[2.8, 0.12, 0.6]} />} mat={m.wood} />
				{[[-1.0, 0.55, m.ochre], [-0.35, 0.7, m.red], [0.3, 0.48, m.green], [0.95, 0.62, m.yellow]].map(([x, h, mat], i) => (
					<group key={i} position={[x as number, 0.06, 0]}>
						<M geo={<cylinderGeometry args={[0.2, 0.2, (h as number) * 0.7, 20]} />} mat={mat as THREE.Material} p={[0, (h as number) * 0.35, 0]} />
						<M geo={<cylinderGeometry args={[0.23, 0.23, h as number, 20]} />} mat={m.jar} p={[0, (h as number) / 2, 0]} noShadow />
						<M geo={<cylinderGeometry args={[0.25, 0.25, 0.1, 20]} />} mat={m.red} p={[0, (h as number) + 0.05, 0]} />
					</group>
				))}
			</group>
			{/* rug */}
			<M geo={<cylinderGeometry args={[2.2, 2.2, 0.05, 48]} />} mat={m.red} p={[-1.4, 0.03, 0.9]} s={[0.8, 1, 0.6]} />
			<M geo={<torusGeometry args={[1.65, 0.07, 8, 48]} />} mat={m.yellow} p={[-1.4, 0.06, 0.9]} r={[Math.PI / 2, 0, 0]} s={[0.8, 0.6, 1]} />
			{/* table with checked cloth */}
			<group position={[1.75, 0, -0.4]}>
				{[[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]].map(([x, z], i) => (
					<M key={i} geo={<cylinderGeometry args={[0.09, 0.07, 1.6, 12]} />} mat={m.woodDark} p={[x, 0.8, z]} />
				))}
				<M geo={<boxGeometry args={[3.1, 0.4, 2.1]} />} mat={m.cloth} p={[0, 1.6, 0]} />
				<Speaker t={t} p={[-0.25, 1.8, -0.1]} s={1.05} />
				<Borscht t={t} p={[-0.25, 3.27, -0.1]} />
				{/* pirozhok on a saucer */}
				<group position={[1.0, 1.8, 0.45]}>
					<M geo={<cylinderGeometry args={[0.36, 0.3, 0.06, 32]} />} mat={m.cream} p={[0, 0.03, 0]} />
					<M geo={<capsuleGeometry args={[0.16, 0.3, 8, 16]} />} mat={m.pie} p={[0, 0.18, 0]} r={[0, 0.4, Math.PI / 2]} s={[1, 1, 0.8]} />
				</group>
			</group>
		</group>
	);
};

const Rig: React.FC<{t: number}> = ({t}) => {
	const {camera} = useThree();
	const x = Math.sin(t * 0.25) * 0.6;
	camera.position.set(x, 5.0, 27);
	camera.lookAt(0.2, 2.35, 0);
	return null;
};

const Scene: React.FC<{t: number}> = ({t}) => {
	const tx = useTextures();
	return (
		<>
			<Rig t={t} />
			<hemisphereLight args={['#dff0ff', '#d9b38c', 0.9]} />
			<directionalLight
				position={[-6, 12, 10]}
				intensity={2.4}
				color="#fff1dc"
				castShadow
				shadow-mapSize-width={2048}
				shadow-mapSize-height={2048}
				shadow-camera-left={-10}
				shadow-camera-right={10}
				shadow-camera-top={10}
				shadow-camera-bottom={-6}
				shadow-radius={6}
				shadow-bias={-0.0004}
			/>
			<directionalLight position={[8, 4, 6]} intensity={0.5} color="#cfe2ff" />
			<Kitchen t={t} />
			<Granny t={t} p={[-1.55, 0, 0.9]} ry={0.4} apronTex={tx.apron} />
		</>
	);
};

/** Tilt-shift: blur top and bottom of the frame, sharp band in the middle. */
const TiltShift: React.FC = () => (
	<>
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 520, backdropFilter: 'blur(9px)', WebkitMaskImage: 'linear-gradient(to bottom, black 20%, transparent 100%)', maskImage: 'linear-gradient(to bottom, black 20%, transparent 100%)'}} />
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 560, backdropFilter: 'blur(9px)', WebkitMaskImage: 'linear-gradient(to top, black 30%, transparent 100%)', maskImage: 'linear-gradient(to top, black 30%, transparent 100%)'}} />
	</>
);

export const BabushkaToy: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	return (
		<ShotCtx.Provider value={{t, dur: 80, scatter: 0}}>
			<AbsoluteFill style={{background: 'linear-gradient(to bottom, #bfe0f2 0%, #e9e2d2 60%, #e8d6bb 100%)'}}>
				<ThreeCanvas
					width={1080}
					height={1920}
					camera={{fov: 26, near: 0.5, far: 200, position: [0, 6, 34]}}
					shadows={{type: THREE.PCFSoftShadowMap}}
					gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, alpha: true}}
				>
					<Scene t={t} />
				</ThreeCanvas>
				<TiltShift />
				<Subs t={t} />
			</AbsoluteFill>
		</ShotCtx.Provider>
	);
};
