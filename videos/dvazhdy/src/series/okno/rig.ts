import {KidProps} from '../antarctica/KidRig';

const seg = (x: number, y: number, ang: number, len: number) => {
	const a = (ang * Math.PI) / 180;
	return [x + Math.sin(a) * len, y + Math.cos(a) * len] as const;
};

/**
 * World position of a Kid's palm centre (or fingertip for «point»), ignoring breathing.
 * side -1 = left arm (armL), +1 = right arm (armR).
 */
export const kidHand = (P: KidProps, side: -1 | 1, reach = 40) => {
	const {x, y, s = 1, legL = [-2, 3], legR = [2, 3], dir, rootY = 0, lean = 0} = P;
	const kd = dir ?? 1;
	const ay = (l: [number, number], sd: number) => {
		const [kx, ky] = seg(sd * 46, 0, l[0], 140);
		return seg(kx, ky, l[0] - l[1] * kd, 130)[1];
	};
	const hipY = -36 - Math.max(ay(legL, -1), ay(legR, 1)) - rootY;
	const up = hipY + 350;
	const a = side === -1 ? P.armL ?? [6, 14] : P.armR ?? [6, 14];
	const hand = side === -1 ? P.handL : P.handR;
	const px = side * 92;
	const py = -640 + (P.female && !P.girl ? 44 : 0); // in step with KidRig shoulderY
	const [ex, ey] = seg(px, py, side * a[0], 132);
	const ang = side * (a[0] - a[1]);
	const [wx, wy] = seg(ex, ey, ang, 120);
	const [hx, hy] = seg(wx, wy, ang, hand === 'point' ? 100 : reach);
	// rotate by lean around (0,-360)
	const r = (lean * Math.PI) / 180;
	const dx = hx;
	const dy = hy + 360;
	const rx = dx * Math.cos(r) - dy * Math.sin(r);
	const ry = dx * Math.sin(r) + dy * Math.cos(r) - 360;
	return [x + s * rx, y + s * (ry + up)] as const;
};

/** Arm angles [shoulder, elbow] so that the hand of side reaches world point (tx,ty). */
export const reachArm = (P: KidProps, side: -1 | 1, tx: number, ty: number, point = false): [number, number] => {
	const {x, y, s = 1, lean = 0} = P;
	const base = kidHand({...P, armL: [0, 0], armR: [0, 0]}, side, 0); // wrist with arm straight down: shoulder + 252 down
	const shX = base[0];
	const shY = base[1] - 252 * s;
	void x;
	void y;
	const L1 = 132;
	const L2 = 120 + (point ? 100 : 40);
	const dx = (tx - shX) / s;
	const dy = (ty - shY) / s;
	const d = Math.min(L1 + L2 - 1, Math.max(20, Math.hypot(dx, dy)));
	// angle measured from down (0) towards +x
	const aim = (Math.atan2(dx, dy) * 180) / Math.PI - lean * 0;
	const cosE = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
	const off = (Math.acos(Math.max(-1, Math.min(1, cosE))) * 180) / Math.PI;
	const cosK = (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2);
	const bend = 180 - (Math.acos(Math.max(-1, Math.min(1, cosK))) * 180) / Math.PI;
	// upper arm swings outward by `off`, forearm bends back by `bend`
	const sh = side * aim + off;
	return [sh, bend];
};
