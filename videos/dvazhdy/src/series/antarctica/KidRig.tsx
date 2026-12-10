import React from "react";
import { useCurrentFrame } from "remotion";
import { hash } from "../../lib";

/**
 * Cut-out rig in the «dusk» style (style-guide/dusk). Units: H = 300 (head height) at s=1.
 * Ground at y=0, height 3.3H. Limbs are hinged capsules; mouth/lids/hands are swapped drawings.
 */
export const OL = "#2b1a10";
export const LW = 5.5; // props/background line
export const SKIN = "#efbe96";
export const SKIN_SH = "#d9a681";
export const SKIN_F = "#f2c8a6"; // women and girls: lighter, no lower-face shadow
export const SH = "rgba(70,35,15,0.2)";
const H = 300;
const LINE = 0.028 * H; // 8.4
const LINE2 = LINE * 0.6;

type Ease = "io" | "out" | "in" | "lin";
const EASE: Record<Ease, (x: number) => number> = {
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - (1 - x) * (1 - x),
  in: (x) => x * x,
  lin: (x) => x,
};

/** Keyframes [time, value, easeOfSegmentEndingHere?]. */
export const kf = (t: number, keys: [number, number, Ease?][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = "io"] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1)
      return v0 + (v1 - v0) * EASE[e]((t - t0) / Math.max(1e-6, t1 - t0));
  }
  return keys[keys.length - 1][1];
};

/** Slow hold drift, 1–3 px. */
export const drift = (t: number, seed: number, amp = 2) =>
  Math.sin(t * 0.9 + seed * 2.1) * amp + Math.sin(t * 0.37 + seed) * amp * 0.5;

export type Mouth = "X" | "s" | "A" | "O" | "smile" | "sad" | "pout";

/** Swapped mouth shapes ~8/s while speaking [t0,t1]; returns null outside. */
export const mouthAt = (
  t: number,
  t0: number,
  t1: number,
  seed = 0,
): Mouth | null => {
  if (t < t0 || t > t1) return null;
  const seq: Mouth[] = ["s", "A", "X", "O", "s", "A", "s", "X", "A", "O"];
  const i = Math.floor((t - t0) / 0.125 + seed);
  return seq[((i % seq.length) + seq.length) % seq.length];
};

/** Lid closure from blinks every 2.4–4 s; 5 frames @30fps: .5 1 1 .4 0. */
export const blinkLid = (t: number, seed: number) => {
  let bt = 0.6 + hash(seed + 1) * 1.4;
  let n = 0;
  while (bt + 0.2 < t && n < 200) {
    n++;
    bt += 2.4 + hash(seed * 7 + n) * 1.6;
  }
  const d = t - bt;
  if (d < 0 || d > 0.167) return 0;
  const f = Math.floor(d * 30);
  return [0.5, 1, 1, 0.4, 0][f] ?? 0;
};

export type Outfit = {
  kind: "hoodie" | "parka" | "sweater" | "pajama" | "shawl" | "dress" | "cardigan" | "jacket" | "jersey";
  accent2?: string;
  num?: string;
  accent?: string;
  shawl?: string;
  top: string;
  topSh: string;
  pants: string;
  pantsSh: string;
  shoe: string;
  shoeSh: string;
  hair: string;
  hairHi: string;
  glove?: string;
};

export const ANTON_HOME: Outfit = {
  kind: "hoodie",
  top: "#557591",
  topSh: "#435d75",
  pants: "#4a4f5c",
  pantsSh: "#3a3e49",
  shoe: "#9a4a2c",
  shoeSh: "#743620",
  hair: "#37251c",
  hairHi: "#6c5a52",
};
export const ANTON_OUT: Outfit = {
  kind: "parka",
  top: "#c4562e",
  topSh: "#9e4322",
  pants: "#4a4f5c",
  pantsSh: "#3a3e49",
  shoe: "#6a4a36",
  shoeSh: "#4f3628",
  hair: "#37251c",
  hairHi: "#6c5a52",
  glove: "#3d3a36",
};

const WAIST = 'M -100 -651 Q -100 -675 -76 -675 L 76 -675 Q 100 -675 100 -651 C 100 -585 58 -540 58 -485 C 58 -430 96 -405 96 -384 Q 96 -360 72 -360 L -72 -360 Q -96 -360 -96 -384 C -96 -405 -58 -430 -58 -485 C -58 -540 -100 -585 -100 -651 Z';
const WAIST_SOFT = 'M -96 -651 Q -96 -675 -72 -675 L 72 -675 Q 96 -675 96 -651 C 96 -585 64 -545 64 -500 C 64 -445 96 -420 96 -384 Q 94 -360 70 -360 L -70 -360 Q -96 -360 -96 -384 C -96 -420 -64 -445 -64 -500 C -64 -545 -96 -585 -96 -651 Z';
export type KidProps = {
  x: number;
  y: number;
  s?: number;
  id: string;
  outfit?: Outfit;
  look?: number; // pupils -1..1 (x)
  lookY?: number; // -1 up .. 1 down (default -0.3 like the reference)
  lid?: number; // 0.18 normal .. 0.5 tired .. 1 closed
  mouth?: Mouth;
  brow?: number; // 0 none, + angry, - worried
  armL?: [number, number]; // shoulder (deg, + outward/up), elbow bend
  armR?: [number, number];
  handL?: "open" | "fist" | "point";
  handR?: "open" | "fist" | "point";
  legL?: [number, number]; // hip (abs deg, + towards +x), knee bend
  legR?: [number, number];
  dir?: 1 | -1;
  lean?: number;
  headTilt?: number;
  turn?: number; // -1..1 face slide
  rootY?: number; // px lift (tiptoe/jump)
  hold?: React.ReactNode;
  holdRot?: number;
  armRBehind?: boolean;
  seed?: number;
  breathe?: boolean;
  headwear?: "pompom" | "bunny" | "kerchief";
  hat?: string;
  hatSh?: string;
  glasses?: boolean;
  waist?: boolean; // hourglass torso for women and girls
  armS?: number; // arm length scale
  armW?: number; // arm thickness scale
  headS?: number;
  /** форма лица, по умолчанию прежний овал 'egg' */
  headShape?: HeadShape;
  noLegs?: boolean;
  old?: boolean;
  girl?: boolean;
  female?: boolean;
  /** girl only: high ponytail on this side instead of the two braids */
  ponytail?: -1 | 1;
  /** women/girls hairstyle. Women default to 'long'. */
  hairdo?: 'long' | 'braids' | 'bun' | 'scarf';
  /** long hair: show a neck in front of the hair (test) */
  hairNeck?: boolean;
  /** grown man: lower-face stubble shadow (old men get it automatically) */
  adult?: boolean;
  /** young woman (love interest): big glossy eyes, soft blunt bangs. Without it a woman gets the mum face. */
  young?: boolean;
  /** big glossy eyes without the girlish bangs (e.g. a young-looking mum) */
  bigEyes?: boolean;
  /** iris colour for big eyes */
  iris?: string;
  /** eyes squeezed shut «> <» (wince) */
  squint?: boolean;
  /** unwashed gamer: stains + crumbs on the top, greasy spiky hair, eye bags (0..1) */
  messy?: number;
  /** Gosha's spiky tufts without the dirt */
  spiky?: boolean;
  /** tsundere: strong blush with hatch lines */
  tsun?: boolean;
  /** face flush 0..1 (below the eyes down to the mouth); tsun = 1 */
  blush?: number;
  /** arms crossed on the chest (overrides armL/armR drawing) */
  crossed?: boolean;
  /** replace the whole drawn head (and hair) with this node; origin = head pivot (0,-684) */
  customHead?: React.ReactNode;
  /** leg length / thickness scale */
  legLen?: number;
  legW?: number;
  /** extra torso length in px (raises shoulders and head) */
  torsoLen?: number;
  /** shoe size scale */
  shoeS?: number;
  /** hand size scale */
  handS?: number;
  /** semicircle crease at the elbows */
  elbowArc?: boolean;
};

const seg = (x: number, y: number, ang: number, len: number) => {
  const a = (ang * Math.PI) / 180;
  return [x + Math.sin(a) * len, y + Math.cos(a) * len] as const;
};

const Capsule: React.FC<{ d: string; w: number; fill: string }> = ({
  d,
  w,
  fill,
}) => (
  <>
    <path
      d={d}
      fill="none"
      stroke={OL}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d={d}
      fill="none"
      stroke={fill}
      strokeWidth={w - LINE * 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

// head geometry (top of head yT)
const egg = (yT: number, k = 1) => {
  const w = 127.5 * k;
  return `M 0 ${yT - (k - 1) * 150} C ${w * 0.6} ${yT - (k - 1) * 150} ${w} ${yT + 60} ${w} ${yT + 150} C ${w} ${yT + 235} ${w * 0.62} ${yT + 300} 0 ${yT + 300} C ${-w * 0.62} ${yT + 300} ${-w} ${yT + 235} ${-w} ${yT + 150} C ${-w} ${yT + 60} ${-w * 0.6} ${yT - (k - 1) * 150} 0 ${yT - (k - 1) * 150} Z`;
};

/** Форма лица (не просто овал): характер героя. Высота ~300 от yT, ширина ±~128. */
export type HeadShape = 'egg' | 'cheeky' | 'jaw' | 'chin' | 'wide' | 'heart' | 'chinGirl';
const HALF: Record<Exclude<HeadShape, 'egg'>, string> = {
  // пухлые щёки внизу, лоб чуть уже (дети, добряки)
  cheeky: 'C 72 0 116 50 118 128 C 120 170 134 212 120 248 C 102 290 54 302 0 302',
  // прямые скулы, широкий подбородок с углами (папа, качок, охранник)
  jaw: 'C 78 0 128 54 128 140 C 128 196 126 232 112 260 Q 98 290 56 297 L 0 299',
  // вытянутое, острый подбородок (худой, хитрый, нервный)
  chin: 'C 78 0 124 52 124 138 C 124 196 104 238 70 268 C 46 288 22 298 0 298',
  // острый подбородок для девушек: щёки выше, нижняя часть уже и изящнее, кончик мягкий
  chinGirl: 'C 78 0 124 52 124 138 C 124 196 104 238 70 268 C 46 288 22 298 0 298',
  // широкие скулы, лицо-«картошка» (деревенский дядька, повар)
  wide: 'C 70 4 114 46 132 118 C 144 170 136 228 106 268 C 80 300 42 302 0 302',
  // сердечко: широкие щёки-скулы, маленький круглый подбородок (девушки)
  heart: 'C 80 0 126 50 126 124 C 126 190 92 240 52 278 Q 26 300 0 300',
};
const mirror = (half: string) => {
  // reverse a chain of C/Q/L segments starting at (0,0) and mirror x
  const toks = half.match(/[CQL]|-?\d+(?:\.\d+)?/g)!;
  const segs: { cmd: string; pts: number[][] }[] = [];
  let i = 0;
  while (i < toks.length) {
    const cmd = toks[i++];
    const n = cmd === 'C' ? 3 : cmd === 'Q' ? 2 : 1;
    const pts: number[][] = [];
    for (let k = 0; k < n; k++) pts.push([+toks[i++], +toks[i++]]);
    segs.push({ cmd, pts });
  }
  let prev = [0, 0];
  const starts = segs.map((sg) => { const st = prev; prev = sg.pts[sg.pts.length - 1]; return st; });
  return segs
    .map((sg, j) => ({ cmd: sg.cmd, pts: [...sg.pts.slice(0, -1).reverse(), starts[j]] }))
    .reverse()
    .map((sg) => `${sg.cmd} ${sg.pts.map(([x, y]) => `${-x} ${y}`).join(' ')}`)
    .join(' ');
};
const shiftY = (d: string, yT: number) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, a, b) => `${a} ${+b + yT}`);
export const headPath = (yT: number, shape: HeadShape = 'egg') => {
  if (shape === 'egg') return egg(yT);
  const h = HALF[shape];
  return shiftY(`M 0 0 ${h} ${mirror(h)} Z`, yT);
};

/** long women's hair: one soft silhouette from the crown, wavy sides, curled tips; inner edge hugs the jaw */
const longHair = (yT: number) => {
  const side = (k: number) =>
    `C ${k * 104} ${yT - 22} ${k * 168} ${yT + 60} ${k * 166} ${yT + 190} C ${k * 164} ${yT + 300} ${k * 196} ${yT + 370} ${k * 182} ${yT + 450} C ${k * 174} ${yT + 502} ${k * 150} ${yT + 528} ${k * 114} ${yT + 516} Q ${k * 140} ${yT + 494} ${k * 136} ${yT + 456} C ${k * 132} ${yT + 400} ${k * 104} ${yT + 350} ${k * 96} ${yT + 344}`;
  return `M 0 ${yT - 22} ${side(1)} L ${-96} ${yT + 344} C ${-104} ${yT + 350} ${-132} ${yT + 400} ${-136} ${yT + 456} Q ${-140} ${yT + 494} ${-114} ${yT + 516} C ${-150} ${yT + 528} ${-174} ${yT + 502} ${-182} ${yT + 450} C ${-196} ${yT + 370} ${-164} ${yT + 300} ${-166} ${yT + 190} C ${-168} ${yT + 60} ${-104} ${yT - 22} 0 ${yT - 22} Z`;
};

/** almond eye for grown-up women: inner corner a bit lower, outer corner lifted */
const almond = (sd: number, cy: number, big: boolean | 2 = false) => {
  const cx = sd * 49.5;
  if (big === 2) return `M ${cx - sd * 33} ${cy + 4} C ${cx - sd * 34} ${cy - 48} ${cx + sd * 33} ${cy - 50} ${cx + sd * 35} ${cy - 2} C ${cx + sd * 34} ${cy + 48} ${cx - sd * 30} ${cy + 50} ${cx - sd * 33} ${cy + 4} Z`;
  if (!big) return `M ${cx - sd * 31} ${cy + 2} C ${cx - sd * 28} ${cy - 36} ${cx + sd * 28} ${cy - 38} ${cx + sd * 32} ${cy} C ${cx + sd * 28} ${cy + 32} ${cx - sd * 26} ${cy + 34} ${cx - sd * 31} ${cy + 2} Z`;
  return `M ${cx - sd * 32} ${cy + 6} C ${cx - sd * 33} ${cy - 40} ${cx + sd * 32} ${cy - 44} ${cx + sd * 33} ${cy + 2} C ${cx + sd * 33} ${cy + 38} ${cx - sd * 28} ${cy + 42} ${cx - sd * 32} ${cy + 6} Z`;
};
const qpt = (p0: number[], c: number[], p2: number[], t: number) => [
  (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p2[0],
  (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p2[1],
];

export const Kid: React.FC<KidProps> = ({
  x,
  y,
  s = 1,
  id,
  outfit = ANTON_HOME,
  look = 0,
  lookY = -0.3,
  lid = 0.18,
  mouth = "X",
  brow = 0,
  armL = [6, 14],
  armR = [6, 14],
  handL = "open",
  handR = "open",
  legL = [-2, 3],
  legR = [2, 3],
  dir,
  lean = 0,
  headTilt = 0,
  turn = 0,
  rootY = 0,
  hold,
  holdRot = 0,
  armRBehind = false,
  seed = 0,
  breathe = true,
  headwear,
  hat = "#d9772e",
  hatSh = "#b55e22",
  glasses = false,
  waist = false,
  armS = 1,
  armW = 1,
  headS = 1,
  headShape: headShapeIn,
  noLegs = false,
  old = false,
  girl = false,
  female = false,
  ponytail,
  hairdo,
  hairNeck = false,
  adult = false,
  young = false,
  bigEyes,
  iris = '#b0643e',
  messy = 0,
  spiky = false,
  tsun = false,
  blush,
  crossed = false,
  squint = false,
  customHead,
  legLen = 1,
  legW = 1,
  torsoLen = 0,
  shoeS = 1,
  handS = 1,
  elbowArc = false,
}) => {
  const t = useCurrentFrame() / 30;
  const O = outfit;
  const kd = dir ?? 1;
  const bTorso = breathe ? 5.6 * Math.sin((2 * Math.PI * t) / 2.7 + seed) : 0;
  const bHead = breathe
    ? 5.6 * Math.sin((2 * Math.PI * (t - 0.15)) / 2.7 + seed)
    : 0;
  const fem = female || girl;
  // утверждено автором 2026-12-10: мягкий острый подбородок по умолчанию; Лиза (young) остаётся с овалом
  const headShape: HeadShape = headShapeIn ?? (young ? 'egg' : female && !girl ? 'chinGirl' : 'chin');
  const pretty = female && !girl;
  const yg = pretty && (young || !!bigEyes);
  const ygHair = pretty && young;
  const lz = ygHair;
  const bd = headShape === 'chinGirl' ? 12 : 0; // bangs lower: smaller forehead
  const hime = pretty && (hairdo ?? 'long') === 'long' && headShape === 'chinGirl'; // thick bangs to the brows + side locks over the cheeks
  const lo = hime ? -8 : lz ? 26 : 0; // Liza: side locks off the face
  const hd = hairdo ?? (female && !girl ? 'long' : undefined);
  const headwearX = hd === 'scarf' && !headwear ? 'kerchief' : headwear;
  const sk = fem ? SKIN_F : SKIN;
  const lidNow = Math.max(lid, blinkLid(t, seed + 3));
  // legs from hip centre
  const legs = [
    { sd: -1, l: legL },
    { sd: 1, l: legR },
  ].map(({ sd, l }) => {
    const hx = sd * 46;
    const [kx, ky] = seg(hx, 0, l[0], 140 * legLen);
    const [ax, ay] = seg(kx, ky, l[0] - l[1] * kd, 130 * legLen);
    return { sd, hx, kx, ky, ax, ay, l };
  });
  const hipY = -36 - Math.max(legs[0].ay, legs[1].ay) - rootY;
  const up = hipY + 350; // design hip at -350
  const sx = 0;
  const shoulderY = -640 - torsoLen - bTorso * 0.4 + (pretty && !customHead ? 44 : 0);
  const tf = (315 + torsoLen) / 315;
  const arms = [
    { sd: -1, a: armL, hand: handL },
    { sd: 1, a: armR, hand: handR },
  ].map(({ sd, a, hand }) => {
    const px = sd * 92;
    const [ex, ey] = seg(px, shoulderY, sd * a[0], 132 * armS);
    const [wx, wy] = seg(ex, ey, sd * (a[0] - a[1]), 120 * armS);
    return {
      sd,
      px,
      py: shoulderY,
      ex,
      ey,
      wx,
      wy,
      hand,
      ang: sd * (a[0] - a[1]),
      ua: sd * a[0],
    };
  });
  const yT = -984;
  const fx = turn * 20;
  const px = look * 11;
  const py = lookY * 13;
  const nside = turn !== 0 ? Math.sign(turn) : look !== 0 ? Math.sign(look) : 1;
  const glove = O.glove ?? sk;
  const parka = O.kind === "parka";

  const arm = (A: (typeof arms)[number]) => {
    const w = (parka ? 92 : 81) * armW;
    return (
      <g key={A.sd}>
        <Capsule
          d={`M ${A.px} ${A.py} L ${A.ex} ${A.ey} L ${A.wx} ${A.wy}`}
          w={w}
          fill={O.top}
        />
        <path
          d={`M ${A.px + 14} ${A.py + 6} L ${A.ex + 14} ${A.ey}`}
          stroke={O.topSh}
          strokeWidth={14}
          strokeLinecap="round"
          opacity={0.8}
        />
        {/* cuff in shadow tone */}
        {(() => {
          const [cx, cy] = seg(A.wx, A.wy, A.ang, -14);
          return (
            <path
              d={`M ${cx} ${cy} L ${A.wx} ${A.wy}`}
              stroke={parka ? "#cdbfa6" : O.topSh}
              strokeWidth={w - LINE * 2}
              strokeLinecap="butt"
            />
          );
        })()}
        {elbowArc && (() => {
          const r0 = w * 0.3;
          return (
            <path
              transform={`translate(${A.ex} ${A.ey}) rotate(${-(A.ua + A.ang) / 2})`}
              d={`M ${-r0} ${-r0 * 0.2} A ${r0} ${r0} 0 0 0 ${r0} ${-r0 * 0.2}`}
              fill="none"
              stroke={OL}
              strokeWidth={LINE2}
              strokeLinecap="round"
            />
          );
        })()}
        <g transform={`translate(${A.wx} ${A.wy}) rotate(${-A.ang}) scale(${handS})`}>
          {A.hand === "point" ? (
            <>
              <path
                d="M 0 36 L 0 100"
                stroke={OL}
                strokeWidth={26 + LINE * 2 - 8}
                strokeLinecap="round"
              />
              <path
                d="M 0 36 L 0 100"
                stroke={glove}
                strokeWidth={26 - 8}
                strokeLinecap="round"
              />
              <circle
                cx={0}
                cy={30}
                r={34}
                fill={glove}
                stroke={OL}
                strokeWidth={LINE}
              />
              <path
                d={`M ${-A.sd * 6} 44 L ${-A.sd * 6} 54`}
                stroke={OL}
                strokeWidth={LINE2}
                strokeLinecap="round"
              />
            </>
          ) : A.hand === "fist" ? (
            <circle
              cx={0}
              cy={30}
              r={36}
              fill={glove}
              stroke={OL}
              strokeWidth={LINE}
            />
          ) : (
            <>
              <path
                d="M -32 14 Q -38 70 0 76 Q 38 70 32 14 Q 0 0 -32 14 Z"
                fill={glove}
                stroke={OL}
                strokeWidth={LINE}
                strokeLinejoin="round"
              />
              <circle
                cx={-A.sd * 34}
                cy={24}
                r={15}
                fill={glove}
                stroke={OL}
                strokeWidth={LINE2}
              />
              {!O.glove && (
                <path
                  d={`M ${A.sd * 4} 56 L ${A.sd * 4} 76 M ${A.sd * 18} 50 L ${A.sd * 18} 70`}
                  stroke={OL}
                  strokeWidth={LINE2}
                  strokeLinecap="round"
                />
              )}
            </>
          )}
        </g>
      </g>
    );
  };

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={`kh${id}`}>
          <path d={headPath(yT, headShape)} />
        </clipPath>
        <clipPath id={`kt${id}`}>
          {waist ? <path d={customHead ? WAIST_SOFT : WAIST} /> : <rect x={-100.5} y={-675} width={201} height={315} rx={24} />}
        </clipPath>
        {[-1, 1].map((sd) => (
          <clipPath key={sd} id={`ke${id}${sd}`}>
            {pretty ? <path d={almond(sd, yT + 162, lz ? 2 : yg)} /> : <ellipse cx={sd * 49.5} cy={yT + 162} rx={31.5} ry={36.75} />}
          </clipPath>
        ))}
        <filter id={`kbl${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
      </defs>
      <ellipse cx={0} cy={4} rx={130} ry={16} fill="#000" opacity={0.25} />
      {/* legs */}
      {!noLegs && (
        <g transform={`translate(0 ${hipY})`}>
          {legs.map((L) => {
            const toe = dir ? dir : L.sd;
            return (
              <g key={L.sd}>
                <Capsule
                  d={`M ${L.hx} 0 L ${L.kx} ${L.ky} L ${L.ax} ${L.ay}`}
                  w={94 * legW}
                  fill={O.pants}
                />
                {O.kind === "pajama" &&
                  [0.2, 0.45, 0.7, 0.92].map((f, k) => (
                    <circle
                      key={k}
                      cx={L.hx + (L.ax - L.hx) * f + (k % 2 ? 14 : -12)}
                      cy={L.ay * f}
                      r={7}
                      fill={O.accent ?? "#fff"}
                    />
                  ))}
                <path
                  d={`M ${L.hx + 22 * legW} 0 L ${L.kx + 22 * legW} ${L.ky} L ${L.ax + 22 * legW} ${L.ay - 10}`}
                  stroke={O.pantsSh}
                  strokeWidth={16}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {/* cargo pocket */}
                <g
                  transform={`translate(${(L.hx + L.kx) / 2 + L.sd * 16 * legW} ${L.ky * 0.55}) rotate(${-L.l[0] * 0.9}) scale(${legW})`}
                >
                  <rect
                    x={-22}
                    y={-24}
                    width={44}
                    height={60}
                    rx={5}
                    fill={O.pantsSh}
                    stroke={OL}
                    strokeWidth={LINE2}
                  />
                  <rect
                    x={-22}
                    y={-24}
                    width={44}
                    height={14}
                    rx={4}
                    fill={O.pants}
                    stroke={OL}
                    strokeWidth={LINE2}
                  />
                </g>
                <g transform={`translate(${L.ax} ${L.ay}) scale(${shoeS})`}>
                  <path
                    d={`M ${-toe * 40} 0 Q ${-toe * 44} -26 ${-toe * 10} -30 L ${toe * 22} -30 Q ${toe * 60} -26 ${toe * 62} 4 L ${toe * 62} 18 L ${-toe * 44} 18 Z`}
                    fill={O.shoe}
                    stroke={OL}
                    strokeWidth={LINE}
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${-toe * 44} 18 L ${toe * 62} 18 L ${toe * 62} 30 L ${-toe * 44} 30 Z`}
                    fill="#dcbda3"
                    stroke={OL}
                    strokeWidth={LINE2}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            );
          })}
        </g>
      )}
      {/* upper body */}
      <g
        transform={`translate(${sx} ${up - bTorso * 0.3}) rotate(${lean} 0 -360)`}
      >
        {!crossed && armRBehind && arm(arms[1])}
        {parka && (
          <g
            transform={`translate(0 ${-bHead * 0.3}) rotate(${headTilt} 0 -684)`}
          >
            <path
              d={egg(yT, 1.22)}
              fill="#d6c7ad"
              stroke={OL}
              strokeWidth={LINE}
            />
            {Array.from({ length: 22 }).map((_, i) => {
              const a = (i / 22) * Math.PI * 2;
              return (
                <circle
                  key={i}
                  cx={Math.cos(a) * 150}
                  cy={yT + 150 + Math.sin(a) * 178}
                  r={20}
                  fill="#d6c7ad"
                  stroke={OL}
                  strokeWidth={LINE2}
                />
              );
            })}
            <path
              d={egg(yT, 1.1)}
              fill={O.topSh}
              stroke={OL}
              strokeWidth={LINE}
            />
          </g>
        )}
        <g transform={torsoLen ? `translate(0 -360) scale(1 ${tf}) translate(0 360)` : undefined}>
        {/* torso */}
        {waist ? (
          <path d={customHead ? WAIST_SOFT : WAIST} fill={O.top} stroke={OL} strokeWidth={LINE} />
        ) : (
          <rect
            x={-100.5}
            y={-675}
            width={201}
            height={315}
            rx={24}
            fill={O.top}
            stroke={OL}
            strokeWidth={LINE}
          />
        )}
        <g clipPath={`url(#kt${id})`}>
          <rect x={86} y={-680} width={20} height={330} fill={O.topSh} />
          <rect x={-104} y={-393} width={210} height={36} fill={O.topSh} />
          {parka ? (
            <>
              <rect x={-104} y={-410} width={210} height={30} fill="#d6c7ad" />
              <line
                x1={-104}
                y1={-410}
                x2={106}
                y2={-410}
                stroke={OL}
                strokeWidth={LINE2}
              />
              <line
                x1={0}
                y1={-670}
                x2={0}
                y2={-380}
                stroke={OL}
                strokeWidth={LINE2}
              />
              <rect
                x={-7}
                y={-640}
                width={12}
                height={22}
                rx={3}
                fill="#e0d6c2"
                stroke={OL}
                strokeWidth={3}
              />
              {[-590, -500].map((yy) => (
                <path
                  key={yy}
                  d={`M -104 ${yy} Q 0 ${yy + 12} 106 ${yy}`}
                  fill="none"
                  stroke={O.topSh}
                  strokeWidth={4}
                />
              ))}
              <rect
                x={30}
                y={-540}
                width={52}
                height={40}
                rx={5}
                fill={O.topSh}
                stroke={OL}
                strokeWidth={LINE2}
              />
              <circle
                cx={-56}
                cy={-610}
                r={16}
                fill="#e6d8bc"
                stroke={OL}
                strokeWidth={3}
              />
              <path d="M -65 -605 L -56 -619 L -47 -605 Z" fill="#5d7a9a" />
            </>
          ) : O.kind === "hoodie" ? (
            <>
              <path
                d="M -82.5 -488 L 82.5 -488 L 82.5 -412 L -82.5 -412 Z"
                fill={O.topSh}
                stroke={OL}
                strokeWidth={LINE2}
                strokeLinejoin="round"
              />
              <path
                d="M -40 -470 Q -42 -440 -40 -414 M 40 -470 Q 42 -440 40 -414"
                fill="none"
                stroke={OL}
                strokeWidth={LINE2 * 0.8}
                opacity={0.5}
              />
              <path
                d="M -60 -560 Q -30 -548 -10 -560"
                fill="none"
                stroke={O.topSh}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </>
          ) : O.kind === "sweater" ? (
            <>
              <rect x={-104} y={-610} width={210} height={56} fill={O.topSh} />
              <path
                d={`M -104 -582 ${Array.from({ length: 9 })
                  .map((_, k) => `L ${-92 + k * 24} ${k % 2 ? -598 : -566}`)
                  .join(" ")}`}
                fill="none"
                stroke={O.accent ?? "#efe6d6"}
                strokeWidth={7}
                strokeLinejoin="round"
              />
              {[-60, 0, 60].map((dx) => (
                <g
                  key={dx}
                  transform={`translate(${dx} -520)`}
                  fill={O.accent ?? "#efe6d6"}
                >
                  <rect x={-14} y={-6} width={28} height={12} rx={4} />
                  <rect x={-12} y={4} width={5} height={14} />
                  <rect x={8} y={4} width={5} height={14} />
                  <rect x={12} y={-20} width={8} height={16} rx={3} />
                  <path
                    d="M 14 -20 L 10 -32 M 18 -20 L 24 -32"
                    stroke={O.accent ?? "#efe6d6"}
                    strokeWidth={3}
                  />
                </g>
              ))}
              <rect x={-104} y={-400} width={210} height={44} fill={O.topSh} />
              {[-80, -50, -20, 10, 40, 70].map((xx) => (
                <line
                  key={xx}
                  x1={xx}
                  y1={-398}
                  x2={xx}
                  y2={-360}
                  stroke={OL}
                  strokeWidth={3}
                  opacity={0.35}
                />
              ))}
            </>
          ) : O.kind === "pajama" ? (
            <>
              {Array.from({ length: 14 }).map((_, k) => (
                <circle
                  key={k}
                  cx={-80 + (k % 4) * 52 + (Math.floor(k / 4) % 2) * 26}
                  cy={-630 + Math.floor(k / 4) * 70}
                  r={8}
                  fill={O.accent ?? "#fff"}
                />
              ))}
              <line
                x1={0}
                y1={-660}
                x2={0}
                y2={-380}
                stroke={OL}
                strokeWidth={LINE2}
              />
              {[-620, -550, -480].map((yy) => (
                <circle
                  key={yy}
                  cx={-12}
                  cy={yy}
                  r={7}
                  fill="#f3ead8"
                  stroke={OL}
                  strokeWidth={3}
                />
              ))}
            </>
          ) : O.kind === "dress" ? (
            <>
              <rect x={-104} y={-420} width={210} height={30} fill={O.accent2 ?? "#f6e6d0"} />
              <line x1={-104} y1={-420} x2={106} y2={-420} stroke={OL} strokeWidth={LINE2} />
              <line x1={-104} y1={-390} x2={106} y2={-390} stroke={OL} strokeWidth={LINE2} />
              {Array.from({ length: 10 }).map((_, k) => (
                <circle key={k} cx={-80 + (k % 4) * 52 + (Math.floor(k / 4) % 2) * 26} cy={-610 + Math.floor(k / 4) * 70} r={6} fill={O.accent ?? "#fff"} opacity={0.85} />
              ))}
            </>
          ) : O.kind === "cardigan" ? (
            <>
              <path d="M -40 -690 L 40 -690 L 30 -360 L -30 -360 Z" fill={O.accent ?? "#f4ece0"} stroke={OL} strokeWidth={LINE2} />
              <path d="M -24 -690 L 0 -640 L 24 -690" fill="none" stroke={OL} strokeWidth={LINE2} />
              {[-600, -540, -480, -420].map((yy) => (
                <g key={yy}>
                  <circle cx={-46} cy={yy} r={7} fill={O.accent2 ?? "#f2d36a"} stroke={OL} strokeWidth={3} />
                  {[-92, -78, -64].map((xx) => <line key={xx} x1={xx} y1={yy - 30} x2={xx} y2={yy + 30} stroke={O.topSh} strokeWidth={3} opacity={0.6} />)}
                </g>
              ))}
              <rect x={-96} y={-470} width={44} height={40} rx={6} fill={O.topSh} stroke={OL} strokeWidth={LINE2} />
              <rect x={56} y={-470} width={44} height={40} rx={6} fill={O.topSh} stroke={OL} strokeWidth={LINE2} />
              <rect x={-104} y={-392} width={210} height={30} fill={O.topSh} />
            </>
          ) : O.kind === "jacket" ? (
            <>
              <path d="M -34 -690 L 34 -690 L 34 -360 L -34 -360 Z" fill={O.accent ?? "#2a2a30"} />
              <text x={0} y={-560} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={34} fill={O.accent2 ?? "#f2c230"}>★</text>
              <path d="M -26 -530 L 26 -530" stroke={O.accent2 ?? "#f2c230"} strokeWidth={5} />
              <line x1={-34} y1={-690} x2={-34} y2={-360} stroke={OL} strokeWidth={LINE2} />
              <line x1={34} y1={-690} x2={34} y2={-360} stroke={OL} strokeWidth={LINE2} />
              {Array.from({ length: 12 }).map((_, k) => (
                <line key={k} x1={-40} y1={-660 + k * 24} x2={-34} y2={-660 + k * 24} stroke="#d8d0c0" strokeWidth={3} />
              ))}
              <path d="M -100 -480 L -60 -500 M 100 -480 L 60 -500" stroke={OL} strokeWidth={LINE2} opacity={0.7} />
              <rect x={-104} y={-400} width={210} height={40} fill={O.topSh} />
              {[-392, -380, -368].map((yy) => <line key={yy} x1={-104} y1={yy} x2={106} y2={yy} stroke={O.accent2 ?? "#f2c230"} strokeWidth={3} opacity={yy === -380 ? 1 : 0} />)}
              <rect x={52} y={-640} width={36} height={36} rx={18} fill={O.accent2 ?? "#f2c230"} stroke={OL} strokeWidth={3} />
            </>
          ) : O.kind === "jersey" ? (
            <>
              <path d="M -40 -684 L 0 -620 L 40 -684" fill={O.accent ?? "#fff"} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
              <rect x={-104} y={-680} width={22} height={330} fill={O.accent ?? "#fff"} />
              <rect x={84} y={-680} width={22} height={330} fill={O.accent ?? "#fff"} />
              <text x={0} y={-470} textAnchor="middle" fontFamily="Roboto Condensed, sans-serif" fontWeight={700} fontSize={110} fill={O.accent ?? "#fff"} stroke={OL} strokeWidth={4} paintOrder="stroke">{O.num ?? "10"}</text>
              <circle cx={-50} cy={-610} r={14} fill={O.accent2 ?? "#f2c230"} stroke={OL} strokeWidth={3} />
            </>
          ) : (
            <path
              d="M -60 -560 Q -30 -548 -10 -560"
              fill="none"
              stroke={O.topSh}
              strokeWidth={4}
              strokeLinecap="round"
            />
          )}
          {/* neck crescent shadow */}
          <path
            d="M -67.5 -676 Q 0 -630 67.5 -676 Z"
            fill={parka ? "#b8a88f" : O.topSh}
          />
          {messy > 0 && (
            <g opacity={messy}>
              <ellipse cx={-38} cy={-560} rx={30} ry={22} fill="#b8432e" opacity={0.75} transform="rotate(-20 -38 -560)" />
              <ellipse cx={-52} cy={-535} rx={10} ry={8} fill="#b8432e" opacity={0.7} />
              <ellipse cx={44} cy={-470} rx={34} ry={26} fill="#8a7440" opacity={0.45} />
              <ellipse cx={10} cy={-610} rx={18} ry={12} fill="#6a5434" opacity={0.4} />
              <path d="M 60 -620 q 10 30 -4 52" stroke="#8a7440" strokeWidth={8} opacity={0.45} fill="none" strokeLinecap="round" />
              {[[-70,-600],[-20,-520],[30,-560],[64,-540],[-6,-455],[-60,-470],[20,-640]].map(([cx, cy], k) => (
                <circle key={k} cx={cx} cy={cy} r={6 + (k % 3) * 2} fill="#f0c45a" stroke={OL} strokeWidth={2} />
              ))}
            </g>
          )}
        </g>
        {O.kind === "hoodie" && (
          <g>
            <path
              d="M -21 -664 L -21 -574 M 21 -664 L 21 -574"
              stroke={OL}
              strokeWidth={10.5 + LINE2}
              strokeLinecap="round"
            />
            <path
              d="M -21 -664 L -21 -574 M 21 -664 L 21 -574"
              stroke="#f6e4c4"
              strokeWidth={10.5}
              strokeLinecap="round"
            />
            <rect
              x={-28}
              y={-580}
              width={14}
              height={18}
              rx={3}
              fill="#cdbfa6"
              stroke={OL}
              strokeWidth={LINE2}
            />
            <rect
              x={14}
              y={-580}
              width={14}
              height={18}
              rx={3}
              fill="#cdbfa6"
              stroke={OL}
              strokeWidth={LINE2}
            />
          </g>
        )}
        {O.kind === "dress" && (
          <g>
            <path d="M -108 -392 L 110 -392 L 150 -230 Q 0 -206 -148 -230 Z" fill={O.top} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
            {[-80, -30, 20, 70].map((xx, k) => (
              <path key={xx} d={`M ${xx} -390 L ${xx * 1.35} -226`} stroke={O.topSh} strokeWidth={k % 2 ? 6 : 10} opacity={0.8} />
            ))}
            <path d="M -148 -230 Q 0 -206 150 -230 L 146 -246 Q 0 -222 -144 -246 Z" fill={O.accent2 ?? "#f6e6d0"} stroke={OL} strokeWidth={LINE2} />
            <path d="M -62 -684 Q -60 -636 -8 -640 L 0 -664 L 8 -640 Q 60 -636 62 -684 Q 0 -660 -62 -684 Z" fill={O.accent2 ?? "#f6e6d0"} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
            <g transform="translate(0 -404)">
              <path d="M 0 0 L -30 -16 L -30 16 Z M 0 0 L 30 -16 L 30 16 Z" fill={O.accent ?? "#f6a8b8"} stroke={OL} strokeWidth={3} strokeLinejoin="round" />
              <circle r={8} fill={O.accent ?? "#f6a8b8"} stroke={OL} strokeWidth={3} />
            </g>
          </g>
        )}
        {O.kind === "shawl" && (
          <g>
            <path
              d="M -116 -680 Q 0 -700 116 -680 L 104 -560 Q 0 -440 -104 -560 Z"
              fill={O.shawl ?? "#7a2e36"}
              stroke={OL}
              strokeWidth={LINE}
              strokeLinejoin="round"
            />
            <path
              d="M 40 -680 Q 116 -680 104 -560 Q 70 -520 40 -510 Z"
              fill="rgba(40,10,10,0.25)"
            />
            {[-80, -50, -20, 10, 40, 70].map((xx, k) => (
              <path
                key={k}
                d={`M ${xx} ${-470 - Math.abs(xx) * 0.9} l -4 26`}
                stroke={O.shawl ?? "#7a2e36"}
                strokeWidth={5}
                strokeLinecap="round"
              />
            ))}
          </g>
        )}
        </g>
        {/* head */}
        {customHead ? <g transform={`translate(0 ${-torsoLen - bHead * 0.3}) rotate(${headTilt} 0 -684) translate(0 -684) scale(${headS}) translate(0 684)`}><g transform="translate(0 -684)">{customHead}</g></g> : (
        <g
          transform={`translate(0 ${-bHead * 0.3}) rotate(${headTilt} 0 -684) translate(0 -684) scale(${headS}) translate(0 684)`}
        >
          {ponytail && (
            <g
              transform={`translate(${fx * 0.3} 0) rotate(${Math.sin(t * 2.2 + seed) * 3} ${ponytail * 96} ${yT + 44})`}
            >
              <path
                d={`M ${ponytail * 84} ${yT + 30} C ${ponytail * 150} ${yT + 10} ${ponytail * 205} ${yT + 90} ${ponytail * 196} ${yT + 190} C ${ponytail * 190} ${yT + 250} ${ponytail * 168} ${yT + 290} ${ponytail * 150} ${yT + 312} C ${ponytail * 158} ${yT + 250} ${ponytail * 150} ${yT + 160} ${ponytail * 104} ${yT + 92} Z`}
                fill={O.hair}
                stroke={OL}
                strokeWidth={LINE}
                strokeLinejoin="round"
              />
              <path
                d={`M ${ponytail * 140} ${yT + 60} Q ${ponytail * 178} ${yT + 120} ${ponytail * 172} ${yT + 200}`}
                fill="none"
                stroke={O.hairHi}
                strokeWidth={9}
                strokeLinecap="round"
              />
              <ellipse
                cx={ponytail * 104}
                cy={yT + 46}
                rx={22}
                ry={30}
                transform={`rotate(${ponytail * -40} ${ponytail * 104} ${yT + 46})`}
                fill="#b8586c"
                stroke={OL}
                strokeWidth={LINE2}
              />
            </g>
          )}
          {hd === 'long' && (
            <g transform={`translate(${fx * 0.3} 0) rotate(${Math.sin(t * 1.6 + seed) * 0.8} 0 ${yT})`}>
              <path d={longHair(yT)} fill={O.hair} stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
              {/* soft neck, its base hidden by a round sweater collar */}
              <path d={`M -36 ${yT + 250} Q -40 ${yT + 310} -50 ${yT + 340} L 50 ${yT + 340} Q 40 ${yT + 310} 36 ${yT + 250} Z`} fill={sk} stroke={OL} strokeWidth={LINE2} />
              <path d={`M -38 ${yT + 286} Q 0 ${yT + 316} 38 ${yT + 286} L 38 ${yT + 270} L -38 ${yT + 270} Z`} fill="#e3a98a" opacity={0.45} />
              {/* collar stays on the body: undo head tilt / scale / hair sway */}
              <g transform={`rotate(${-Math.sin(t * 1.6 + seed) * 0.8} 0 ${yT}) translate(${-fx * 0.3} 0) translate(0 -684) scale(${1 / headS}) translate(0 684) rotate(${-headTilt} 0 -684) translate(0 ${bHead * 0.3})`}>
              <path d={`M -78 ${yT + 326} Q 0 ${yT + 368} 78 ${yT + 326} L 84 ${yT + 352} Q 0 ${yT + 396} -84 ${yT + 352} Z`} fill={O.topSh} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
              {[-48, -24, 0, 24, 48].map((xx) => (
                <line key={xx} x1={xx} y1={yT + 340 + (1 - (xx / 80) ** 2) * 20} x2={xx * 1.05} y2={yT + 360 + (1 - (xx / 80) ** 2) * 22} stroke={OL} strokeWidth={2.5} opacity={0.35} />
              ))}
              </g>
              {[-1, 1].map((sd) => (
                <g key={sd} fill="none" strokeLinecap="round">
                  <path d={`M ${sd * 140} ${yT + 120} C ${sd * 156} ${yT + 220} ${sd * 150} ${yT + 300} ${sd * 168} ${yT + 380} Q ${sd * 176} ${yT + 440} ${sd * 156} ${yT + 486}`} stroke={O.hairHi} strokeWidth={9} opacity={0.75} />
                  <path d={`M ${sd * 118} ${yT + 300} C ${sd * 126} ${yT + 360} ${sd * 146} ${yT + 400} ${sd * 140} ${yT + 470}`} stroke={OL} strokeWidth={LINE2 * 0.8} opacity={0.45} />
                </g>
              ))}
            </g>
          )}
          {hd === 'bun' && (
            <g transform={`translate(${fx * 0.3} 0)`}>
              <circle cx={0} cy={yT - 44} r={62} fill={O.hair} stroke={OL} strokeWidth={LINE} />
              <path d={`M -40 ${yT - 70} Q 0 ${yT - 104} 40 ${yT - 70}`} fill="none" stroke={O.hairHi} strokeWidth={8} strokeLinecap="round" />
              <path d={`M -34 ${yT - 6} Q 0 ${yT + 6} 34 ${yT - 6}`} fill="none" stroke="#c9473a" strokeWidth={14} strokeLinecap="round" />
            </g>
          )}
          {hd !== 'long' && [-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${-fx * 0.5} 0)`}>
              <ellipse
                cx={sd * 129}
                cy={yT + 171}
                rx={21}
                ry={33}
                fill={sk}
                stroke={OL}
                strokeWidth={LINE}
              />
              <path
                d={`M ${sd * 124} ${yT + 156} Q ${sd * 140} ${yT + 171} ${sd * 124} ${yT + 188}`}
                fill="none"
                stroke={OL}
                strokeWidth={LINE2}
                strokeLinecap="round"
              />
            </g>
          ))}
          <path d={headPath(yT, headShape)} fill={sk} />
          <g clipPath={`url(#kh${id})`} opacity={fem || !(old || adult) ? 0 : 1}>
            <path
              d={`M -150 ${yT + 189} Q ${fx * 0.4} ${yT + 213} 150 ${yT + 189} L 150 ${yT + 330} L -150 ${yT + 330} Z`}
              fill={SKIN_SH}
            />
            <path
              d={`M -90 ${yT + 296} Q 0 ${yT + 286} 90 ${yT + 296}`}
              fill="none"
              stroke={sk}
              strokeWidth={7}
            />
          </g>
          <path d={headPath(yT, headShape)} fill="none" stroke={OL} strokeWidth={LINE} strokeLinejoin="round" />
          {/* hair */}
          {hd === 'long' && (
            <g transform={`translate(${fx * 0.3} 0)`}>
              <path
                d={hime ? `M 150 ${yT + 190} C 154 ${yT + 40} 76 ${yT - 16} 0 ${yT - 16} C -76 ${yT - 16} -154 ${yT + 40} -150 ${yT + 190} Q -146 ${yT + 132} -128 ${yT + 110} L -112 ${yT + 124} L -98 ${yT + 100} L -78 ${yT + 118} L -60 ${yT + 98} L -40 ${yT + 116} L -20 ${yT + 96} L 0 ${yT + 114} L 20 ${yT + 96} L 40 ${yT + 116} L 60 ${yT + 98} L 78 ${yT + 118} L 98 ${yT + 100} L 112 ${yT + 124} L 128 ${yT + 110} Q 146 ${yT + 132} 150 ${yT + 190} Z` : lz ? `M 150 ${yT + 170} C 154 ${yT + 40} 76 ${yT - 16} 0 ${yT - 16} C -76 ${yT - 16} -154 ${yT + 40} -150 ${yT + 170} Q -142 ${yT + 104 + bd} -120 ${yT + 88 + bd} C -86 ${yT + 96 + bd} -48 ${yT + 86 + bd} -22 ${yT + 70 + bd} C 2 ${yT + 82 + bd} 30 ${yT + 72 + bd} 50 ${yT + 62 + bd} C 76 ${yT + 70 + bd} 104 ${yT + 62 + bd} 122 ${yT + 72 + bd} Q 144 ${yT + 104 + bd} 150 ${yT + 170} Z` : ygHair ? `M 138 ${yT + 190} C 148 ${yT + 40} 76 ${yT - 16} 0 ${yT - 16} C -76 ${yT - 16} -148 ${yT + 40} -138 ${yT + 190} Q -136 ${yT + 110} -110 ${yT + 92} Q -88 ${yT + 104} -70 ${yT + 86} Q -48 ${yT + 100} -24 ${yT + 82} Q 0 ${yT + 98} 24 ${yT + 82} Q 48 ${yT + 100} 70 ${yT + 86} Q 88 ${yT + 104} 110 ${yT + 92} Q 136 ${yT + 110} 138 ${yT + 190} Z` : `M 136 ${yT + 176} C 146 ${yT + 40} 74 ${yT - 16} 0 ${yT - 16} C -84 ${yT - 16} -146 ${yT + 50} -138 ${yT + 196} Q -128 ${yT + 120} -92 ${yT + 92} Q -30 ${yT + 116} 40 ${yT + 66} Q 96 ${yT + 92} 136 ${yT + 176} Z`}
                fill={O.hair}
                stroke={OL}
                strokeWidth={LINE}
                strokeLinejoin="round"
              />
              {hime ? (
                <>
                  {[-98, -60, -20, 20, 60, 98].map((tx, k) => (
                    <path key={k} d={`M ${tx * 0.45} ${yT + 10} Q ${tx * 0.8} ${yT + 50} ${tx} ${yT + 92}`} fill="none" stroke={OL} strokeWidth={LINE2 * 0.6} opacity={0.32} strokeLinecap="round" />
                  ))}
                  {[-70, -34, 34, 70].map((tx, k) => (
                    <path key={k} d={`M ${tx - 6} ${yT + 34} L ${tx + 6} ${yT + 30}`} fill="none" stroke={O.hairHi} strokeWidth={11} strokeLinecap="round" opacity={0.9} />
                  ))}
                  <path d={`M -14 ${yT + 30} L 10 ${yT + 26}`} fill="none" stroke={O.hairHi} strokeWidth={11} strokeLinecap="round" opacity={0.9} />
                  <g transform={`translate(104 ${yT + 66})`}>
                    {[0, 72, 144, 216, 288].map((a) => (
                      <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 11} cy={Math.sin((a * Math.PI) / 180) * 11} r={9} fill="#f6a8b8" stroke={OL} strokeWidth={LINE2 * 0.7} />
                    ))}
                    <circle r={6} fill="#f6d36a" stroke={OL} strokeWidth={LINE2 * 0.6} />
                  </g>
                </>
              ) : lz ? (
                <>
                  {[[-40, -90], [0, -40], [44, 20], [86, 70]].map(([a, b], k) => (
                    <path key={k} d={`M ${a + 30} ${yT + 4} Q ${a + 6} ${yT + 40} ${b} ${yT + 70 + (k < 2 ? 14 : 0)}`} fill="none" stroke={OL} strokeWidth={LINE2 * 0.6} opacity={0.3} strokeLinecap="round" />
                  ))}
                  <path d={`M -96 ${yT + 40} Q -20 ${yT + 8} 74 ${yT + 26}`} fill="none" stroke={O.hairHi} strokeWidth={13} strokeLinecap="round" opacity={0.95} />
                  <path d={`M 30 ${yT + 14} Q 58 ${yT + 16} 78 ${yT + 26}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.45} />
                  <g transform={`translate(104 ${yT + 66})`}>
                    {[0, 72, 144, 216, 288].map((a) => (
                      <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 11} cy={Math.sin((a * Math.PI) / 180) * 11} r={9} fill="#f6a8b8" stroke={OL} strokeWidth={LINE2 * 0.7} />
                    ))}
                    <circle r={6} fill="#f6d36a" stroke={OL} strokeWidth={LINE2 * 0.6} />
                  </g>
                </>
              ) : ygHair ? (
                <>
                  {[-88, -52, -16, 22, 58, 92].map((xx, k) => (
                    <path key={k} d={`M ${xx * 0.7} ${yT + 4} Q ${xx * 0.95} ${yT + 50} ${xx + (k % 2 ? 4 : -4)} ${yT + 84}`} fill="none" stroke={OL} strokeWidth={LINE2 * 0.6} opacity={0.28} strokeLinecap="round" />
                  ))}
                  <path d={`M -92 ${yT + 46} Q -20 ${yT + 18} 70 ${yT + 34}`} fill="none" stroke={O.hairHi} strokeWidth={12} strokeLinecap="round" opacity={0.9} />
                  <path d={`M 40 ${yT + 22} Q 66 ${yT + 24} 82 ${yT + 34}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.35} />
                </>
              ) : (
                <>
                  <path d={`M -96 ${yT + 46} Q -40 ${yT + 4} 36 ${yT + 10}`} fill="none" stroke={O.hairHi} strokeWidth={11} strokeLinecap="round" />
                  <path d={`M 50 ${yT + 4} Q 72 ${yT + 6} 86 ${yT + 18}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.35} />
                  <path d={`M -60 ${yT + 96} Q 0 ${yT + 70} 40 ${yT + 66}`} fill="none" stroke={OL} strokeWidth={LINE2 * 0.8} strokeLinecap="round" opacity={0.5} />
                </>
              )}
              {[-1, 1].map((sd) => (
                <path
                  key={sd}
                  d={hime ? `M ${sd * 152} ${yT + 112} C ${sd * 162} ${yT + 200} ${sd * 158} ${yT + 280} ${sd * 152} ${yT + 350} L ${sd * 140} ${yT + 330} L ${sd * 128} ${yT + 352} C ${sd * 124} ${yT + 280} ${sd * 118} ${yT + 210} ${sd * 120} ${yT + 150} Q ${sd * 122} ${yT + 126} ${sd * 132} ${yT + 114} Z` : `M ${sd * (128 + lo)} ${yT + 96} C ${sd * (142 + lo)} ${yT + 190} ${sd * (122 + lo)} ${yT + 250} ${sd * (126 + lo)} ${yT + 312} Q ${sd * (112 + lo)} ${yT + 270} ${sd * (112 + lo)} ${yT + 200} Q ${sd * (110 + lo)} ${yT + 140} ${sd * (100 + lo)} ${yT + 100} Z`}
                  fill={O.hair}
                  stroke={OL}
                  strokeWidth={LINE2}
                  strokeLinejoin="round"
                />
              ))}
            </g>
          )}
          {hd && hd !== 'scarf' && hd !== 'long' && (
            <g transform={`translate(${fx * 0.3} 0)`}>
              <path
                d={`M -138 ${yT + 182} C -144 ${yT + 40} -72 ${yT - 14} 0 ${yT - 14} C 72 ${yT - 14} 144 ${yT + 40} 138 ${yT + 182} Q 128 ${yT + 112} 80 ${yT + 92} Q 30 ${yT + 128} -20 ${yT + 82} Q -84 ${yT + 104} -138 ${yT + 182} Z`}
                fill={O.hair}
                stroke={OL}
                strokeWidth={LINE}
                strokeLinejoin="round"
              />
              <path d={`M -90 ${yT + 40} Q -30 ${yT + 6} 40 ${yT + 16}`} fill="none" stroke={O.hairHi} strokeWidth={10} strokeLinecap="round" />
              <path d={`M -20 ${yT + 82} Q -6 ${yT + 30} 10 ${yT}`} fill="none" stroke={OL} strokeWidth={LINE2} strokeLinecap="round" opacity={0.7} />
              {hd === 'braids' &&
                [-1, 1].map((sd) => (
                  <g key={sd} transform={`rotate(${Math.sin(t * 2 + sd) * 2} ${sd * 130} ${yT + 200})`}>
                    {[0, 1, 2, 3, 4, 5].map((k) => (
                      <ellipse key={k} cx={sd * (136 + k * 2)} cy={yT + 210 + k * 40} rx={26 - k * 1.6} ry={25} fill={k % 2 ? O.hairHi : O.hair} stroke={OL} strokeWidth={LINE2} />
                    ))}
                    <rect x={sd * 148 - 14} y={yT + 448} width={28} height={14} rx={6} fill="#c9473a" stroke={OL} strokeWidth={LINE2} />
                    <path d={`M ${sd * 148 - 10} ${yT + 462} L ${sd * 148 - 14} ${yT + 500} L ${sd * 148 + 14} ${yT + 500} L ${sd * 148 + 10} ${yT + 462} Z`} fill={O.hair} stroke={OL} strokeWidth={LINE2} strokeLinejoin="round" />
                  </g>
                ))}
            </g>
          )}
          {!hd && (
          <g transform={`translate(${fx * 0.3} 0)`}>
            {(messy > 0 || spiky) &&
              [[-110, 70, -150, 20, -40], [-60, 0, -80, -60, -12], [0, -8, 20, -78, 8], [60, 0, 96, -54, 24], [108, 64, 158, 30, 40]].map(([bx, by, tx, ty, r], k) => (
                <path
                  key={k}
                  d={`M ${bx - 26} ${yT + by + 20} Q ${(bx + tx) / 2 - 10} ${yT + (by + ty) / 2} ${tx} ${yT + ty} Q ${(bx + tx) / 2 + 14} ${yT + (by + ty) / 2 + 8} ${bx + 26} ${yT + by + 20} Z`}
                  fill={O.hair}
                  stroke={OL}
                  strokeWidth={LINE}
                  strokeLinejoin="round"
                  transform={`rotate(${Math.sin(t * 1.3 + k) * 2 + r * 0} ${bx} ${yT + by})`}
                />
              ))}
            <path
              d={`M -133 ${yT + 160} C -136 ${yT + 50} -72 ${yT - 10} 0 ${yT - 10} C 72 ${yT - 10} 136 ${yT + 50} 133 ${yT + 160} L 112 ${yT + 112} Q 85 ${yT + 146} 58 ${yT + 114} Q 31 ${yT + 146} 4 ${yT + 114} Q -23 ${yT + 146} -50 ${yT + 114} Q -77 ${yT + 146} -104 ${yT + 114} Z`}
              fill={O.hair}
              stroke={OL}
              strokeWidth={LINE}
              strokeLinejoin="round"
            />
            <path
              d={`M -96 ${yT + 44} Q -40 ${yT + 14} 18 ${yT + 18}`}
              fill="none"
              stroke={O.hairHi}
              strokeWidth={10.5}
              strokeLinecap="round"
            />
            <path
              d={`M 6 ${yT - 6} Q -4 ${yT - 44} 30 ${yT - 46} Q 44 ${yT - 44} 40 ${yT - 30} Q 34 ${yT - 36} 26 ${yT - 30} Q 22 ${yT - 18} 30 ${yT - 6} Z`}
              fill={O.hair}
              stroke={OL}
              strokeWidth={LINE}
              strokeLinejoin="round"
            />
          </g>
          )}
          {headwearX === "pompom" && (
            <g transform={`translate(${fx * 0.3} 0)`}>
              <path
                d={`M -136 ${yT + 120} C -140 ${yT + 20} -76 ${yT - 30} 0 ${yT - 30} C 76 ${yT - 30} 140 ${yT + 20} 136 ${yT + 120} Z`}
                fill={hat}
                stroke={OL}
                strokeWidth={LINE}
                strokeLinejoin="round"
              />
              {[-80, -40, 0, 40, 80].map((xx) => (
                <path
                  key={xx}
                  d={`M ${xx} ${yT - 18 + Math.abs(xx) * 0.35} Q ${xx * 1.08} ${yT + 40} ${xx * 1.12} ${yT + 88}`}
                  fill="none"
                  stroke={hatSh}
                  strokeWidth={6}
                />
              ))}
              <rect
                x={-142}
                y={yT + 84}
                width={284}
                height={52}
                rx={20}
                fill={hatSh}
                stroke={OL}
                strokeWidth={LINE}
              />
              {Array.from({ length: 11 }).map((_, k) => (
                <line
                  key={k}
                  x1={-120 + k * 24}
                  y1={yT + 92}
                  x2={-120 + k * 24}
                  y2={yT + 128}
                  stroke={OL}
                  strokeWidth={3}
                  opacity={0.3}
                />
              ))}
              <circle
                cx={10}
                cy={yT - 44}
                r={34}
                fill="#efe6d6"
                stroke={OL}
                strokeWidth={LINE}
              />
              <circle cx={20} cy={yT - 40} r={18} fill="#d8cdb8" />
            </g>
          )}
          {headwearX === "bunny" && (
            <g transform={`translate(${fx * 0.3} 0)`}>
              {[-1, 1].map((sd) => (
                <g
                  key={sd}
                  transform={`rotate(${sd * 14 + Math.sin(t * 2 + sd) * 3} ${sd * 60} ${yT + 10})`}
                >
                  <ellipse
                    cx={sd * 60}
                    cy={yT - 90}
                    rx={34}
                    ry={100}
                    fill={hat}
                    stroke={OL}
                    strokeWidth={LINE}
                  />
                  <ellipse
                    cx={sd * 60}
                    cy={yT - 84}
                    rx={16}
                    ry={70}
                    fill="#e8a8a0"
                  />
                </g>
              ))}
              <path
                d={`M -136 ${yT + 124} C -140 ${yT + 20} -76 ${yT - 26} 0 ${yT - 26} C 76 ${yT - 26} 140 ${yT + 20} 136 ${yT + 124} Z`}
                fill={hat}
                stroke={OL}
                strokeWidth={LINE}
                strokeLinejoin="round"
              />
              <path
                d={`M 60 ${yT - 14} Q 132 ${yT + 30} 132 ${yT + 120} L 100 ${yT + 120} Q 100 ${yT + 40} 50 ${yT} Z`}
                fill={hatSh}
              />
            </g>
          )}
          {headwearX === "kerchief" && (
            <g transform={`translate(${fx * 0.3} 0)`}>
              <path
                d={`M -150 ${yT + 230} C -160 ${yT + 40} -86 ${yT - 22} 0 ${yT - 22} C 86 ${yT - 22} 160 ${yT + 40} 150 ${yT + 230} Q 132 ${yT + 250} 120 ${yT + 236} Q 132 ${yT + 120} 96 ${yT + 92} Q 0 ${yT + 70} -96 ${yT + 92} Q -132 ${yT + 120} -120 ${yT + 236} Q -132 ${yT + 250} -150 ${yT + 230} Z`}
                fill={hat}
                stroke={OL}
                strokeWidth={LINE}
                strokeLinejoin="round"
              />
              <path
                d={`M 70 ${yT - 8} Q 150 ${yT + 50} 148 ${yT + 220} L 126 ${yT + 230} Q 128 ${yT + 110} 90 ${yT + 88} Z`}
                fill={hatSh}
              />
              {[
                [-80, 20],
                [-20, 0],
                [50, 14],
                [-110, 120],
                [104, 110],
                [-40, 50],
                [30, 56],
                [96, 50],
                [-96, 66],
              ].map(([dx, dy], k) => (
                <g key={k} transform={`translate(${dx} ${yT + dy})`}>
                  {[0, 72, 144, 216, 288].map((a) => (
                    <circle
                      key={a}
                      cx={Math.cos((a * Math.PI) / 180) * 7}
                      cy={Math.sin((a * Math.PI) / 180) * 7}
                      r={5}
                      fill="#f2d39a"
                    />
                  ))}
                  <circle r={4} fill="#e8a93a" />
                </g>
              ))}
              <path
                d={`M -70 ${yT + 92} Q 0 ${yT + 80} 70 ${yT + 92}`}
                fill="none"
                stroke="#c9c2b8"
                strokeWidth={14}
                strokeLinecap="round"
              />
            </g>
          )}
          {girl && !ponytail && !hairdo &&
            [-1, 1].map((sd) => (
              <g key={`br${sd}`} transform={`translate(${fx * 0.3} 0)`}>
                {[0, 1, 2, 3].map((k) => (
                  <ellipse
                    key={k}
                    cx={sd * (118 + k * 5)}
                    cy={yT + 200 + k * 34}
                    rx={22 - k * 1.5}
                    ry={22}
                    fill={k % 2 ? O.hairHi : O.hair}
                    stroke={OL}
                    strokeWidth={LINE2}
                  />
                ))}
                <g transform={`translate(${sd * 136} ${yT + 336})`}>
                  <path
                    d="M 0 0 L -26 -16 L -26 16 Z M 0 0 L 26 -16 L 26 16 Z"
                    fill="#e0607a"
                    stroke={OL}
                    strokeWidth={LINE2}
                    strokeLinejoin="round"
                  />
                  <circle
                    r={8}
                    fill="#e0607a"
                    stroke={OL}
                    strokeWidth={LINE2}
                  />
                </g>
              </g>
            ))}
          {/* face */}
          <g transform={`translate(${fx} 0)`}>
            {messy > 0 &&
              [-1, 1].map((sd) => (
                <path
                  key={`bag${sd}`}
                  d={`M ${sd * 49.5 - 30} ${yT + 202} Q ${sd * 49.5} ${yT + 222} ${sd * 49.5 + 30} ${yT + 202}`}
                  fill="none"
                  stroke="#8a5a7a"
                  strokeWidth={7}
                  strokeLinecap="round"
                  opacity={0.55 * messy}
                />
              ))}
            {[-1, 1].map((sd) => {
              const lidH = 73.5 * lidNow;
              const top = yT + 162 - 36.75;
              return (
                <g key={sd}>
                  {pretty ? (
                    <path d={almond(sd, yT + 162, lz ? 2 : yg)} fill="#fbf6ee" />
                  ) : (
                  <ellipse
                    cx={sd * 49.5}
                    cy={yT + 162}
                    rx={31.5}
                    ry={36.75}
                    fill="#fbf6ee"
                  />
                  )}
                  <g clipPath={`url(#ke${id}${sd})`}>
                    {pretty && !yg ? (
                      <>
                        <circle cx={sd * 49.5 + px} cy={yT + 162 + py} r={16} fill="#6a4426" />
                        <circle cx={sd * 49.5 + px} cy={yT + 162 + py} r={8} fill="#1c120a" />
                        <circle cx={sd * 49.5 + px + 5} cy={yT + 162 + py + 6} r={2.5} fill="#fff" opacity={0.8} />
                        <ellipse cx={sd * 49.5 + px - 4} cy={yT + 162 + py - 5} rx={4} ry={3} fill="#fff" />
                      </>
                    ) : lz ? (
                      <g transform={`translate(${sd * 49.5 + px} ${yT + 166 + py})`}>
                        <ellipse rx={21} ry={27} fill={iris} />
                        <ellipse cy={-11} rx={20} ry={16} fill="#1f3010" opacity={0.55} />
                        <ellipse cy={15} rx={14} ry={9} fill="#c4e67a" opacity={0.7} />
                        <ellipse rx={21} ry={27} fill="none" stroke="#24321a" strokeWidth={3} />
                        <ellipse rx={7} ry={11} fill="#121a08" />
                        <ellipse cx={-8} cy={-11} rx={8} ry={10} fill="#fff" />
                        <circle cx={9} cy={-4} r={3.2} fill="#fff" opacity={0.9} />
                        <circle cx={5} cy={16} r={2.8} fill="#fff" opacity={0.85} />
                      </g>
                    ) : yg ? (
                      <g transform={`translate(${sd * 49.5 + px} ${yT + 164 + py})`}>
                        <ellipse rx={23} ry={30} fill={iris} />
                        <ellipse cy={17} rx={17} ry={11} fill="#e0a070" opacity={0.85} />
                        <ellipse cy={-16} rx={20} ry={13} fill="#5a2c1c" opacity={0.55} />
                        <ellipse rx={9} ry={13} fill="#1c0e0a" />
                        <ellipse cx={-8} cy={-11} rx={9} ry={11} fill="#fff" />
                        <circle cx={-14} cy={4} r={2.5} fill="#fff" opacity={0.8} />
                        <circle cx={8} cy={13} r={3.5} fill="#fff" opacity={0.9} />
                      </g>
                    ) : (
                    <>
                    <circle
                      cx={sd * 49.5 + px}
                      cy={yT + 162 + py}
                      r={12}
                      fill="#23170e"
                    />
                    <ellipse
                      cx={sd * 49.5 + px - 4}
                      cy={yT + 162 + py - 5}
                      rx={4}
                      ry={3}
                      fill="#fff"
                    />
                    </>
                    )}
                    <rect
                      x={sd * 49.5 - 34}
                      y={top - 2}
                      width={68}
                      height={lidH + 2}
                      fill={sk}
                    />
                    {lidNow > 0.25 && (
                      <rect
                        x={sd * 49.5 - 34}
                        y={top + lidH - 6}
                        width={68}
                        height={4.5}
                        fill="#f6d3b5"
                      />
                    )}
                    {lidNow > 0.25 && (
                      <line
                        x1={sd * 49.5 - 34}
                        y1={top + lidH}
                        x2={sd * 49.5 + 34}
                        y2={top + lidH}
                        stroke={OL}
                        strokeWidth={LINE}
                      />
                    )}
                  </g>
                  {squint ? (
                    <g>
                      <ellipse
                        cx={sd * 49.5}
                        cy={yT + 162}
                        rx={36}
                        ry={41}
                        fill={sk}
                      />
                      <path
                        d={`M ${sd * 49.5 + sd * 22} ${yT + 140} L ${sd * 49.5 - sd * 20} ${yT + 164} L ${sd * 49.5 + sd * 22} ${yT + 186}`}
                        fill="none"
                        stroke={OL}
                        strokeWidth={LINE * 1.1}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  ) : pretty && !yg ? (
                    <g fill="none" stroke={OL} strokeLinecap="round" strokeLinejoin="round">
                      <path d={`M ${sd * 49.5 + sd * 32} ${yT + 162} C ${sd * 49.5 + sd * 28} ${yT + 194} ${sd * 49.5 - sd * 26} ${yT + 196} ${sd * 49.5 - sd * 31} ${yT + 164}`} strokeWidth={LINE2} opacity={0.7} />
                      <path d={`M ${sd * 49.5 - sd * 31} ${yT + 164} C ${sd * 49.5 - sd * 28} ${yT + 126} ${sd * 49.5 + sd * 28} ${yT + 124} ${sd * 49.5 + sd * 32} ${yT + 162}`} strokeWidth={LINE * 1.2} />
                    </g>
                  ) : lz ? (
                    <g fill="none" stroke={OL} strokeLinecap="round" strokeLinejoin="round">
                      <path d={`M ${sd * 49.5 - sd * 26} ${yT + 110} Q ${sd * 49.5 + sd * 4} ${yT + 96} ${sd * 49.5 + sd * 30} ${yT + 112}`} strokeWidth={LINE2 * 0.7} opacity={0.35} />
                      <path d={`M ${sd * 49.5 + sd * 33} ${yT + 174} Q ${sd * 49.5 + sd * 24} ${yT + 200} ${sd * 49.5 - sd * 4} ${yT + 201}`} stroke="#5a3020" strokeWidth={LINE2 * 0.8} opacity={0.55} />
                      <path d={`M ${sd * 49.5 - sd * 35} ${yT + 172} C ${sd * 49.5 - sd * 36} ${yT + 112} ${sd * 49.5 + sd * 33} ${yT + 106} ${sd * 49.5 + sd * 39} ${yT + 162} L ${sd * 49.5 + sd * 37} ${yT + 172} C ${sd * 49.5 + sd * 30} ${yT + 122} ${sd * 49.5 - sd * 28} ${yT + 122} ${sd * 49.5 - sd * 35} ${yT + 172} Z`} fill={OL} strokeWidth={2} />
                      {[0.55, 0.72, 0.88].map((tt, k) => {
                        const cx = sd * 49.5;
                        const [lx, ly] = qpt([cx - sd * 35, yT + 172], [cx, yT + 100], [cx + sd * 39, yT + 162], tt);
                        const L = 8 + k * 2;
                        return <path key={k} d={`M ${lx} ${ly} q ${sd * 2} ${-L * 0.7} ${sd * (3 + k * 2)} ${-L}`} strokeWidth={LINE2 * 0.9} />;
                      })}
                    </g>
                  ) : yg ? (
                    <g fill="none" stroke={OL} strokeLinecap="round" strokeLinejoin="round">
                      <path d={`M ${sd * 49.5 + sd * 32} ${yT + 164} C ${sd * 49.5 + sd * 32} ${yT + 200} ${sd * 49.5 - sd * 28} ${yT + 204} ${sd * 49.5 - sd * 31} ${yT + 166}`} strokeWidth={LINE2} opacity={0.6} />
                      <path d={`M ${sd * 49.5 - sd * 32} ${yT + 168} C ${sd * 49.5 - sd * 33} ${yT + 120} ${sd * 49.5 + sd * 32} ${yT + 116} ${sd * 49.5 + sd * 33} ${yT + 164}`} strokeWidth={LINE * 1.15} />
                      {[0.3, 0.5, 0.68, 0.84].map((tt, k) => {
                        const cx = sd * 49.5;
                        const [lx, ly] = qpt([cx - sd * 32, yT + 168], [cx, yT + 112], [cx + sd * 33, yT + 164], tt);
                        const ang = (-100 + k * 14) * (Math.PI / 180);
                        const L = 9 + k * 1.5;
                        return <path key={k} d={`M ${lx} ${ly} q ${sd * Math.cos(ang) * L * 0.4} ${Math.sin(ang) * L} ${sd * Math.cos(ang) * L + sd * 4} ${Math.sin(ang) * L - 2}`} strokeWidth={LINE2 * 0.9} />;
                      })}
                    </g>
                  ) : (
                  <ellipse
                    cx={sd * 49.5}
                    cy={yT + 162}
                    rx={31.5}
                    ry={36.75}
                    fill="none"
                    stroke={OL}
                    strokeWidth={LINE}
                  />
                  )}
                  {fem && !squint && (
                    <g
                      stroke={OL}
                      strokeWidth={LINE2}
                      strokeLinecap="round"
                      fill="none"
                    >
                      {pretty && !yg && [0.62, 0.78, 0.92].map((tt, k) => {
                        const cx = sd * 49.5;
                        const [lx, ly] = qpt([cx - sd * 31, yT + 164], [cx, yT + 118], [cx + sd * 32, yT + 162], tt);
                        const ang = (-60 + k * 18) * (Math.PI / 180);
                        return <line key={`pl${k}`} x1={lx} y1={ly} x2={lx + sd * Math.cos(ang) * 11} y2={ly + Math.sin(ang) * 11} />;
                      })}
                      {!pretty && [0, 1, 2].map((k) => {
                        const a = (-50 - k * 28) * (Math.PI / 180);
                        const ex = sd * 49.5 + sd * Math.cos(a) * 31.5;
                        const ey = yT + 162 + Math.sin(a) * 36.75;
                        return (
                          <line
                            key={k}
                            x1={ex}
                            y1={ey}
                            x2={ex + sd * Math.cos(a) * (pretty ? 20 : 16)}
                            y2={ey + Math.sin(a) * (pretty ? 20 : 16)}
                          />
                        );
                      })}
                      <path
                        d={lz ? `M ${sd * 49.5 - sd * 22} ${top - 12} Q ${sd * 49.5 + sd * 6} ${top - 26 - brow * 6} ${sd * 49.5 + sd * 28} ${top - 14}` : yg ? `M ${sd * 49.5 - sd * 24} ${top - 14} Q ${sd * 49.5 + sd * 4} ${top - 26 - brow * 6} ${sd * 49.5 + sd * 30} ${top - 16}` : `M ${sd * 49.5 - 24} ${top - 18 + brow * sd * 0} Q ${sd * 49.5} ${top - 32 - brow * 6} ${sd * 49.5 + 24} ${top - 18}`}
                        strokeWidth={lz ? LINE2 * 0.9 : yg ? LINE2 * 1.1 : undefined}
                        stroke={lz ? '#8a4a26' : yg ? '#4a2c1c' : undefined}
                        transform={`rotate(${sd * brow * 10} ${sd * 49.5} ${top - 24})`}
                      />
                    </g>
                  )}
                  {brow !== 0 && !fem && (
                    <rect
                      x={sd * 49.5 - 33}
                      y={top - 30}
                      width={66}
                      height={14}
                      rx={7}
                      fill="#5a4032"
                      stroke={OL}
                      strokeWidth={LINE2}
                      transform={`rotate(${sd * brow * 12} ${sd * 49.5} ${top - 23})`}
                    />
                  )}
                </g>
              );
            })}
            <path
              d={
                yg
                  ? `M ${nside * 2} ${yT + 202} L ${nside * 0} ${yT + 209}`
                  : pretty
                  ? `M ${nside * 3 - 9} ${yT + 204} Q ${nside * 3} ${yT + 213} ${nside * 3 + 9} ${yT + 204}`
                  : girl
                  ? `M ${nside * 4} ${yT + 186} Q ${nside * 10} ${yT + 194} ${nside * -2} ${yT + 196}`
                  : `M ${nside * 2} ${yT + 159} Q ${nside * 16} ${yT + 178} ${nside * 13} ${yT + 189} Q ${nside * 9} ${yT + 198} ${nside * -3} ${yT + 195}`
              }
              fill="none"
              stroke={OL}
              strokeWidth={LINE}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g filter={`url(#kbl${id})`}>
              <ellipse
                cx={-75}
                cy={yT + 197}
                rx={27}
                ry={12}
                fill={yg ? "#f08a90" : "#e8907a"}
                opacity={tsun ? 0.95 : lz ? 0.55 : fem ? 0.85 : 0.45}
              />
              <ellipse
                cx={75}
                cy={yT + 197}
                rx={27}
                ry={12}
                fill={yg ? "#f08a90" : "#e8907a"}
                opacity={tsun ? 0.95 : lz ? 0.55 : fem ? 0.85 : 0.45}
              />
            </g>
            {(blush ?? (tsun ? 1 : 0)) > 0 && (
              <g clipPath={`url(#kh${id})`} opacity={blush ?? 1}>
                <ellipse cx={fx * 0.5} cy={yT + 222} rx={124} ry={52} fill="#ee6a78" opacity={0.55} filter={`url(#kbl${id})`} />
                <ellipse cx={fx * 0.5} cy={yT + 210} rx={92} ry={30} fill="#e8505e" opacity={0.35} filter={`url(#kbl${id})`} />
              </g>
            )}
            {tsun &&
              [-1, 1].map((sd) =>
                [0, 1, 2].map((k) => (
                  <g key={sd + '' + k}>
                    <line x1={sd * 76 - 22 + k * 18} y1={yT + 214} x2={sd * 76 - 10 + k * 18} y2={yT + 190} stroke="#b8344c" strokeWidth={5} strokeLinecap="round" />
                    {k === 1 && <circle cx={sd * 76 + 18 * sd} cy={yT + 188} r={4} fill="#fff" opacity={0.8} />}
                  </g>
                )),
              )}
            {glasses && (
              <g fill="none" stroke={OL} strokeWidth={LINE * 0.8}>
                <circle
                  cx={-49.5}
                  cy={yT + 162}
                  r={46}
                  fill="rgba(255,255,255,0.08)"
                />
                <circle
                  cx={49.5}
                  cy={yT + 162}
                  r={46}
                  fill="rgba(255,255,255,0.08)"
                />
                <path d={`M -8 ${yT + 158} Q 0 ${yT + 150} 8 ${yT + 158}`} />
              </g>
            )}
            {old && (
              <path
                d={`M -98 ${yT + 214} q 10 12 20 14 M 98 ${yT + 214} q -10 12 -20 14 M -40 ${yT + 230} q -6 10 -2 20 M 40 ${yT + 230} q 6 10 2 20`}
                fill="none"
                stroke={OL}
                strokeWidth={LINE2 * 0.8}
                opacity={0.55}
                strokeLinecap="round"
              />
            )}
            <g
              transform={`translate(0 ${yT + 246})`}
              fill={fem ? "#8a2f3a" : "#361907"}
              stroke={OL}
              strokeWidth={LINE2}
              strokeLinejoin="round"
            >
              {mouth === "X" && (
                <path d="M -22 -2 Q 0 -8 22 -2 Q 0 6 -22 -2 Z" />
              )}
              {mouth === "pout" && <path d="M -16 2 Q -8 -6 0 0 Q 8 -6 16 2" fill="none" stroke={OL} strokeWidth={LINE2} strokeLinecap="round" />}
              {mouth === "sad" && (
                <path d="M -22 4 Q 0 -10 22 4 Q 0 -2 -22 4 Z" />
              )}
              {mouth === "smile" && (
                <path d="M -26 -6 Q 0 16 26 -6 Q 0 2 -26 -6 Z" />
              )}
              {mouth === "s" && (
                <path d="M -18 -6 L 18 -6 Q 14 10 0 10 Q -14 10 -18 -6 Z" />
              )}
              {mouth === "A" && (
                <>
                  <path d="M -24 -10 L 24 -10 Q 22 22 0 24 Q -22 22 -24 -10 Z" />
                  <path
                    d="M -12 16 Q 0 8 12 16 Q 0 24 -12 16 Z"
                    fill="#c4614f"
                    stroke="none"
                  />
                </>
              )}
              {mouth === "O" && <ellipse cx={0} cy={2} rx={10} ry={13} />}
            </g>
          </g>
        </g>)}
        {!crossed && !armRBehind && arm(arms[1])}
        {!crossed && arm(arms[0])}
        {crossed && (
          <g>
            {[1, -1].map((sd) => {
              const y0 = shoulderY;
              const ex = sd * 104, ey = y0 + 120;
              const wx = -sd * 70, wy = y0 + 112 + (sd > 0 ? -14 : 8);
              return (
                <g key={sd}>
                  <Capsule d={`M ${sd * 92} ${y0} L ${ex} ${ey} L ${wx} ${wy}`} w={81} fill={sd > 0 ? O.topSh : O.top} />
                  <ellipse cx={wx - sd * 6} cy={wy - 4} rx={24} ry={20} fill={sk} stroke={OL} strokeWidth={LINE2} />
                </g>
              );
            })}
          </g>
        )}

        {hold && (
          <g
            transform={`translate(${arms[1].wx} ${arms[1].wy}) rotate(${holdRot})`}
          >
            {hold}
          </g>
        )}
      </g>
    </g>
  );
};
