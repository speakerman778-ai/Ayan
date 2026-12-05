import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/zamelo/words.json";
import {
  CondFont,
  CutFlash,
  DayPlate,
  Grade,
  SoftSubs,
} from "../antarctica/Dusk";
import { Kid, KidProps, Mouth, drift, kf, mouthAt } from "../antarctica/KidRig";
import {
  Choice,
  GRANNY,
  HERO,
  LogProp,
  MooseToy,
  PhoneInsert,
  PhoneProp,
  SONYA,
  Screen,
  Snowmobile,
  StatRow,
  Stool,
} from "./Cast";
import { AdSubs, AresFrame, MontFont } from "./AresFrame";
import {
  Attic,
  Bear,
  BedFront,
  ChimneyOut,
  EAVE,
  Exterior,
  FLOOR,
  Flakes,
  Interior,
  SURF,
  Smoke,
  SnowFront,
  Stranger,
  Tunnel,
} from "./World";

export const ZAMELO_SECONDS = 110.6;

type W = { text: string; start: number; end: number };
const PHRASES = (words as { phrases: W[][] }).phrases;

/** piecewise-constant value. */
const step = (t: number, keys: [number, number][]) => {
  let v = keys[0][1];
  for (const [k, val] of keys) if (t >= k) v = val;
  return v;
};
const pulse = (t: number, at: number, len = 0.25) =>
  t >= at && t < at + len ? Math.sin(((t - at) / len) * Math.PI) : 0;

type Cam = [number, number, number];
type Shot = {
  t0: number;
  cam: (lt: number) => Cam;
  plate?: string;
  flash?: boolean;
};
const fix = (c: Cam) => () => c;
const move = (a: Cam, b: Cam, t0: number, t1: number) => (lt: number) =>
  [0, 1, 2].map((i) =>
    kf(lt, [
      [t0, a[i]],
      [t1, b[i]],
    ]),
  ) as Cam;

const SHOTS: Shot[] = [
  {
    t0: 0,
    cam: move([820, 880, 1.5], [900, 1780, 0.62], 0.4, 3.4),
    plate: "07:40",
  },
  { t0: 4.78, cam: fix([1340, 2690, 2.3]), plate: "07:41", flash: true },
  { t0: 11.78, cam: fix([1220, 2780, 2.4]), plate: "07:44", flash: true },
  { t0: 14.72, cam: fix([930, 2740, 2.0]), plate: "07:44", flash: true },
  { t0: 17.9, cam: fix([480, 2780, 2.1]), plate: "07:46", flash: true },
  {
    t0: 21.74,
    cam: move([480, 2780, 1.9], [760, 2780, 1.9], 0.6, 3.0),
    plate: "07:47",
  },
  { t0: 25.84, cam: fix([1370, 2640, 2.3]), plate: "07:52", flash: true },
  {
    t0: 41.42,
    cam: move([780, 2790, 2.2], [820, 1150, 1.0], 1.9, 3.9),
    plate: "08:15",
    flash: true,
  },
  { t0: 45.48, cam: fix([900, 1250, 0.8]), plate: "08:20", flash: true },
  {
    t0: 48.8,
    cam: move([380, 1060, 1.1], [640, 1060, 1.1], 0, 4.9),
    plate: "11:03",
    flash: true,
  },
  { t0: 53.74, cam: fix([760, 820, 2.0]), plate: "11:04" },
  { t0: 56.92, cam: fix([1000, 2720, 2.6]), plate: "11:04", flash: true },
  { t0: 60.16, cam: fix([820, 1440, 0.8]), plate: "11:05", flash: true },
  { t0: 64.52, cam: fix([1100, 1020, 0.85]), plate: "11:08", flash: true },
  { t0: 68.42, cam: fix([760, 2680, 2.8]), plate: "11:09", flash: true },
  { t0: 70.52, cam: fix([900, 2740, 1.6]), plate: "21:40", flash: true },
  { t0: 74.28, cam: fix([1380, 2660, 2.5]), plate: "23:17", flash: true },
  { t0: 78.0, cam: fix([1560, 2620, 1.5]), plate: "23:17", flash: true },
  { t0: 82.2, cam: fix([1560, 2640, 2.6]), plate: "23:18" },
  { t0: 85.22, cam: fix([1260, 2690, 2.8]), plate: "23:18", flash: true },
  { t0: 87.0, cam: fix([1490, 2590, 4.0]), plate: "23:18" },
  { t0: 88.9, cam: fix([1220, 2780, 2.4]), plate: "23:19", flash: true },
  { t0: 92.64, cam: fix([450, 900, 1.4]), plate: "23:19", flash: true },
  { t0: 97.24, cam: fix([1080, 2420, 0.95]), plate: "23:20", flash: true },
  { t0: 104.22, cam: fix([1180, 2810, 2.0]), flash: true },
];

const shotAt = (t: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
  const s = SHOTS[i];
  const t1 = SHOTS[i + 1]?.t0 ?? ZAMELO_SECONDS;
  return { s, i, lt: t - s.t0, dur: t1 - s.t0 };
};

// ---------- characters over time ----------
const BASE: Omit<KidProps, "x" | "y" | "id"> = {
  s: 0.46,
  outfit: HERO,
  headwear: "pompom",
  hat: "#d9772f",
  hatSh: "#b25e22",
  seed: 1,
};

const heroAt = (t: number): KidProps => {
  const p: KidProps = { ...BASE, id: "hero", x: 1250, y: FLOOR };
  const d = drift(t, 1, 1.2);
  if (t < 4.78) return { ...p, x: 1250, lid: 0.5, look: 0.3 };
  if (t < 8.92) {
    const shock = t > 6.26;
    return {
      ...p,
      x: 1250,
      armR: [
        kf(t, [
          [4.9, 6],
          [5.15, 135, "out"],
          [5.3, 135],
          [5.75, 40],
          [6.4, 10],
        ]),
        kf(t, [
          [4.9, 14],
          [5.15, 20, "out"],
          [5.75, 40],
          [6.4, 20],
        ]),
      ],
      handR: "open",
      look: 0.8,
      lookY: shock ? 0 : -0.2,
      lid: shock ? 0.02 : 0.4,
      brow: shock ? -0.7 : 0,
      mouth: shock ? "O" : "X",
      lean: kf(t, [
        [6.26, 0],
        [6.5, -4, "out"],
      ]),
      headTilt: d + (shock ? -3 : 0),
      turn: 0.4,
    };
  }
  if (t < 14.72) {
    const atGran = t >= 11.78;
    return {
      ...p,
      x: 1330,
      armR: [28, 112],
      hold: <PhoneProp glow={t < 11.7 ? 1 : 0.5} />,
      holdRot: -20,
      look: atGran ? -1 : 0.2,
      lookY: atGran ? 0 : 0.8,
      turn: atGran ? -0.5 : 0,
      lid: 0.3,
      brow: -0.4,
      mouth: "sad",
      headTilt: d,
    };
  }
  if (t < 17.9) {
    const adult = t >= 15.94;
    return {
      ...p,
      x: 850,
      look: adult ? 0 : 0.8,
      lookY: adult ? -0.2 : 0.6,
      turn: adult ? 0 : 0.4,
      lid: adult ? 0.25 : 0.3,
      brow: adult ? 0.45 : -0.3,
      mouth: adult ? "X" : "sad",
      headTilt: d + (adult ? 0 : 5),
      rootY: kf(t, [
        [15.9, 0],
        [16.1, 8, "out"],
        [16.4, 0],
      ]),
    };
  }
  if (t < 21.74) {
    const jump = kf(t, [
      [19.56, 0],
      [19.9, 1, "out"],
    ]);
    return {
      ...p,
      x: 470 + jump * 70,
      armL: [
        kf(t, [
          [18.0, 6],
          [18.3, 85, "out"],
          [19.3, 85],
          [19.7, 20, "out"],
        ]),
        kf(t, [
          [18.0, 14],
          [18.3, 6, "out"],
          [19.3, 6],
          [19.7, 70, "out"],
        ]),
      ],
      lean: kf(t, [
        [18.1, 0],
        [18.4, -5],
        [19.3, -5],
        [19.7, 5, "out"],
        [21.0, 2],
      ]),
      look: -1,
      turn: -0.6,
      lid: jump > 0.1 ? 0.02 : 0.25,
      brow: jump > 0.1 ? -0.6 : 0.3,
      mouth: jump > 0.1 ? "O" : "X",
      headTilt: d,
    };
  }
  if (t < 25.84) {
    const lk = kf(t, [
      [22.4, -0.9],
      [23.6, -0.9],
      [23.9, 0.9],
    ]);
    return {
      ...p,
      x: 560,
      look: lk,
      turn: lk * 0.5,
      lid: kf(t, [
        [21.74, 0.45],
        [22.2, 0.25],
      ]),
      mouth: t > 24.9 ? "smile" : "X",
      brow: t > 24.9 ? 0 : -0.2,
      headTilt: d + (t > 24.9 ? 4 : 0),
    };
  }
  if (t < 41.42) {
    return {
      ...p,
      x: 1400,
      y: FLOOR - 64,
      armR: [
        kf(t, [
          [25.9, 30],
          [26.3, 168, "out"],
        ]),
        kf(t, [
          [25.9, 100],
          [26.3, 8, "out"],
        ]),
      ],
      hold: <PhoneProp />,
      holdRot: 180,
      look: 0.4,
      lookY: -1,
      turn: 0.3,
      lid: 0.2,
      headTilt: d + 6,
      rootY: kf(t, [
        [26.0, 0],
        [26.3, 10, "out"],
      ]),
    };
  }
  if (t < 45.48) {
    const sq = kf(t, [
      [41.5, 0],
      [41.8, 1, "out"],
      [43.3, 1],
      [43.7, 0],
    ]);
    return {
      ...p,
      x: 860,
      legL: [-2 - 58 * sq, 3 - 70 * sq],
      legR: [2 + 58 * sq, 3 + 70 * sq],
      armL: [
        kf(t, [
          [41.5, 6],
          [41.8, 30, "out"],
          [42.5, 40],
          [43.3, 30],
          [43.7, 6],
        ]),
        6,
      ],
      look: -1,
      lookY: 0.7,
      turn: -0.5,
      lid: 0.3,
      mouth: t > 43 ? "smile" : "X",
      lean: 3 * sq,
      headTilt: d,
    };
  }
  if (t < 68.42) {
    const up = t >= 53.74;
    return {
      ...p,
      x: 760,
      look: up ? 0.2 : 0,
      lookY: up ? -1 : -0.3,
      lid: up ? 0.05 : 0.25,
      brow: up ? -0.6 : 0,
      mouth: up ? "sad" : "X",
      headTilt: d,
    };
  }
  if (t < 70.52) {
    const rano = t >= 69.66;
    return {
      ...p,
      x: 760,
      lid: rano
        ? 0.02
        : kf(t, [
            [68.5, 0.2],
            [69.0, 0.65],
          ]),
      lookY: rano ? -0.2 : 0.3,
      look: rano ? 0.6 : 0,
      brow: rano ? -0.8 : 0,
      mouth: rano ? "O" : "s",
      headTilt: d + (rano ? -3 : 3),
      rootY: kf(t, [
        [68.5, 0],
        [69.0, -4],
        [69.66, -4],
        [69.8, 6, "out"],
        [70.1, 0],
      ]),
    };
  }
  if (t < 74.28)
    return {
      ...p,
      x: 900,
      armR: [28, 112],
      hold: <PhoneProp glow={0.4} />,
      holdRot: -20,
      look: 0.2,
      lookY: 0.8,
      lid: 0.45,
      mouth: "sad",
      brow: -0.3,
      headTilt: d,
    };
  if (t < 85.22) {
    const knock =
      t < 78 &&
      (pulse(t, 74.28) > 0 || pulse(t, 75.06) > 0 || pulse(t, 75.32) > 0);
    return {
      ...p,
      x: 1250,
      look: 1,
      lookY: 0,
      turn: 0.6,
      lid: 0.02,
      brow: -0.7,
      mouth: knock ? "O" : "X",
      rootY: knock ? 6 : 0,
      headTilt: d,
    };
  }
  if (t < 88.9)
    return {
      ...p,
      x: 1250,
      look: 0.8,
      lookY: 0,
      turn: 0.5,
      lid: 0.4,
      brow: 0.6,
      mouth: "X",
      headTilt: d - 3,
    };
  if (t < 97.24)
    return {
      ...p,
      x: 1340,
      look: -1,
      lookY: 0.2,
      turn: -0.6,
      lid: 0.2,
      brow: -0.4,
      mouth: "X",
      headTilt: d,
    };
  const upLook = t > 99.08;
  return {
    ...p,
    x: 1250,
    look: upLook ? 0.4 : 1,
    lookY: upLook ? -1 : 0,
    turn: upLook ? 0.2 : 0.6,
    lid: 0.15,
    brow: -0.4,
    headTilt: d,
  };
};

const sonyaAt = (t: number): KidProps => {
  const ceil = t >= 56.92 && t < 70.5;
  const talk = mouthAt(t, 58.48, 59.95, 2);
  return {
    id: "sonya",
    x: 990,
    y: FLOOR,
    s: 0.33,
    headS: 1.2,
    girl: true,
    outfit: SONYA,
    headwear: "bunny",
    hat: "#efe6e8",
    hatSh: "#cdbfc4",
    armR: [18, 118],
    armL: [14, 60],
    hold: <MooseToy />,
    holdRot: -6,
    look: ceil ? 0.1 : t >= 74.28 ? 1 : -0.7,
    lookY: ceil ? -1 : -0.1,
    lid: ceil || t >= 74.28 ? 0.05 : 0.25,
    brow: ceil ? -0.7 : -0.3,
    mouth: (talk ?? (ceil ? "O" : "sad")) as Mouth,
    turn: ceil ? 0 : -0.3,
    seed: 4,
    headTilt: drift(t, 4, 1.5),
  };
};

const grannyAt = (t: number): KidProps => {
  const talk = mouthAt(t, 88.95, 92.4, 1);
  return {
    id: "granny",
    x: 1170,
    y: FLOOR,
    s: 0.44,
    outfit: GRANNY,
    headwear: "kerchief",
    hat: "#b8433a",
    hatSh: "#93342d",
    glasses: true,
    female: true,
    old: true,
    noLegs: true,
    armL: [10, 40],
    armR: [10, 40],
    look: t >= 88.9 ? 0.8 : t >= 11.78 && t < 14.72 ? 0.9 : 0.3,
    lookY: 0,
    turn: t >= 88.9 ? 0.4 : 0.2,
    lid: t >= 88.9 ? 0.3 : 0.4,
    brow: t >= 88.9 ? -0.6 : -0.3,
    mouth: (talk ?? "sad") as Mouth,
    seed: 7,
    headTilt: drift(t, 7, 1.5) + (t >= 88.9 ? -4 : 0),
    breathe: true,
  };
};

const bearAt = (t: number) => {
  if (t < 48.8 || t > 70) return null;
  const STOP = 597;
  if (t < 53.74) {
    const x = kf(t, [
      [48.8, -300],
      [53.6, STOP, "out"],
    ]);
    const walk = kf(t, [
      [52.6, 1],
      [53.6, 0],
    ]);
    return { x, phase: t * 5.2, walk, sniff: 0 };
  }
  if (t < 66.8) {
    const sniff = kf(t, [
      [54.0, 0],
      [54.8, 1],
      [64.6, 1],
      [65.2, 0.2],
    ]);
    return {
      x: STOP + drift(t, 3, 3),
      phase: 0,
      walk: 0,
      sniff,
      paw: pulse(t, 60.16, 0.8) * 0.6,
    };
  }
  const x = kf(t, [
    [66.8, STOP],
    [70, 1900, "in"],
  ]);
  return {
    x,
    phase: t * 5.2,
    walk: kf(t, [
      [66.8, 0],
      [67.2, 1],
    ]),
    sniff: 0,
  };
};

const hotFor = (start: number): Record<string, string> => {
  const R = "#fa625b";
  const Y = "#fbd75e";
  if (start > 102 && start < 102.5) return { а: Y };
  if (start > 102.5 && start < 103) return { б: R };
  return {
    засыпало: R,
    медведь: R,
    шатун: R,
    голодный: R,
    крови: R,
    дым: R,
    никого: R,
    печь: Y,
    ares: Y,
    vpn: Y,
    снегоход: Y,
    снегоходу: Y,
    ушло: Y,
    галочки: Y,
  };
};
const colorFor = (start: number) => {
  if (start >= 58.4 && start < 60.1) return "#f9c487";
  if (start >= 82.1 && start < 85.2) return "#f5e3b8";
  if (start >= 88.85 && start < 92.6) return "#f9c487";
  return undefined;
};

const adText = (t: number) => {
  let idx = -1;
  for (let i = 0; i < PHRASES.length; i++)
    if (t >= PHRASES[i][0].start - 0.15) idx = i;
  if (idx < 0) return "";
  const ph = PHRASES[idx];
  return ph.map((w) => w.text).join(" ");
};

const Subs: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < PHRASES.length; i++)
    if (t >= PHRASES[i][0].start - 0.15) idx = i;
  if (idx < 0) return null;
  const ph = PHRASES[idx];
  const next = PHRASES[idx + 1];
  if (t > ph[ph.length - 1].end + 0.6 && (!next || t < next[0].start - 0.15))
    return null;
  const st = ph[0].start;
  return <SoftSubs words={ph} t={t} hot={hotFor(st)} color={colorFor(st)} />;
};

// ---------- phone screens ----------
const phoneAt = (
  t: number,
): {
  screen: Screen;
  t0: number;
  out: number;
  bat: number;
  bars: number;
  checks: 0 | 1 | 2;
  vpnOn: number;
  tap: number;
} | null => {
  const bat = t < 40.74 ? 4 : 3;
  if (t >= 8.92 && t < 11.78)
    return {
      screen: "nosignal",
      t0: 8.92,
      out: kf(t, [
        [11.5, 0],
        [11.78, 1],
      ]),
      bat: 4,
      bars: 0,
      checks: 0,
      vpnOn: 0,
      tap: 0,
    };
  if (t >= 29.2 && t < 41.42) {
    const out = kf(t, [
      [41.15, 0],
      [41.42, 1],
    ]);
    if (t < 33.7)
      return {
        screen: "chat",
        t0: 29.2,
        out,
        bat,
        bars: 1,
        checks: 1,
        vpnOn: 0,
        tap: 0,
      };
    if (t < 36.46) {
      const on = kf(t, [
        [35.4, 0],
        [35.9, 1, "out"],
      ]);
      return {
        screen: "vpn",
        t0: 29.2,
        out,
        bat,
        bars: 1,
        checks: 1,
        vpnOn: on,
        tap: t > 35.4 ? (t - 35.4) / 0.5 : 0,
      };
    }
    if (t < 38.34)
      return {
        screen: "chat",
        t0: 29.2,
        out,
        bat,
        bars: 2,
        checks: 2,
        vpnOn: 1,
        tap: 0,
      };
    return {
      screen: "bot",
      t0: 29.2,
      out,
      bat,
      bars: 2,
      checks: 2,
      vpnOn: 1,
      tap: 0,
    };
  }
  return null;
};

export const ZameloFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const { s: shot, lt, dur } = shotAt(t);
  const [cx, cy, z0] = shot.cam(lt);
  const push =
    1 +
    0.05 *
      kf(lt / dur, [
        [0, 0],
        [1, 1, "lin"],
      ]);
  const z = z0 * push;

  const night = step(t, [
    [0, 0.4],
    [4.78, 0.2],
    [45.48, 0.05],
    [48.8, 0],
    [68.42, 0.1],
    [70.52, 0.85],
  ]);
  const day = step(t, [
    [0, 0.2],
    [45.48, 0.6],
    [48.8, 1],
    [70.52, 0],
  ]);
  const lamp = t < 69.66 ? 1 : t < 69.8 ? (frame % 2 ? 1 : 0) : 0;
  const fire =
    t < 42.2
      ? 0
      : t < 70.52
        ? kf(t, [
            [42.2, 0],
            [43.2, 1],
          ])
        : t < 85.22
          ? 0.65
          : 0.4;
  const wood = t < 42 ? 9 : t < 70.52 ? 8 : 3;
  const doorOpen = kf(t, [
    [18.25, 0],
    [18.9, 1, "out"],
    [22.4, 1],
    [22.9, 0],
  ]);
  const pour = kf(t, [
    [19.4, 0],
    [21.2, 1, "out"],
  ]);
  const curtain = kf(t, [
    [5.25, 1],
    [5.8, 0, "out"],
  ]);
  const bend =
    t < 60.1
      ? 0
      : kf(t, [
          [60.1, 0],
          [60.4, 0.6, "out"],
          [62.8, 1],
        ]);
  const beamShake = t > 60.1 && t < 64.5 ? 1 : 0;
  const dust = t >= 53.74 && t < 66.8 ? (t >= 60.16 && t < 62 ? 1 : 0.4) : 0;
  const knocks =
    t >= 74 && t < 78
      ? Math.max(
          pulse(t, 74.28, 0.2),
          pulse(t, 75.06, 0.2),
          pulse(t, 75.32, 0.2),
        )
      : 0;
  const tunnel = t >= 74.28 ? 1 : 0;
  const bear = bearAt(t);
  const smokeOn =
    t < 43.3
      ? 0
      : t < 85.22
        ? kf(t, [
            [43.3, 0],
            [44, 1],
          ])
        : kf(t, [
            [85.22, 1],
            [88, 0.3],
          ]);
  const strRaise =
    t < 82.2
      ? kf(t, [
          [78.2, 0.3],
          [79, 0],
        ]) +
        knocks * 0.9
      : t < 87
        ? kf(t, [
            [82.2, 0],
            [83, 0.8],
          ])
        : 1;
  const phone = phoneAt(t);
  const plate = shot.plate;
  const statsOn = t >= 8.92 && t < 104.22;
  const adLt =
    t >= 33.7 && t < 41.42 ? t - 33.7 : t >= 104.22 ? t - 104.22 : null;
  const adOut =
    t < 41.42
      ? 1 -
        kf(t, [
          [41.15, 0],
          [41.42, 1],
        ])
      : 1;

  return (
    <AbsoluteFill style={{ background: "#090705" }}>
      <CondFont />
      <MontFont />
      <Audio src={staticFile("zamelo/soundtrack.wav")} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g
          transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}
        >
          <Exterior t={t} night={night} day={day} />
          {tunnel > 0 && <Tunnel night={night} />}
          <Attic night={night} bend={bend * (beamShake ? 1 : 1)} t={t} />
          {bear && (
            <Bear
              x={bear.x}
              y={SURF - 60}
              s={0.55}
              phase={bear.phase}
              walk={bear.walk}
              sniff={bear.sniff}
              t={t}
              paw={bear.paw ?? 0}
            />
          )}
          <ChimneyOut night={night} t={t} shake={beamShake * 0.5} />
          <SnowFront night={night} day={day} />
          {t < 45.48 && <Flakes t={t} n={60} />}
          {t >= 70.52 && <Flakes t={t} n={40} />}
          <Smoke t={t} on={smokeOn} />
          {t >= 64.52 && t < 70 && (
            <Snowmobile
              x={kf(t, [
                [64.52, 1950],
                [70, 1500],
              ])}
              y={SURF - 6}
              s={0.45}
              t={t}
              dir={-1}
            />
          )}
          {t >= 92.64 && t < 97.24 && (
            <>
              <Bear
                x={kf(t, [
                  [92.64, 180],
                  [97.24, 330, "lin"],
                ])}
                y={SURF - 50}
                s={0.4}
                phase={t * 4}
                walk={1}
                sniff={0}
                t={t}
              />
              <SnowFront night={night} day={day} />
              <Snowmobile
                x={kf(t, [
                  [92.64, 900],
                  [97.24, 560, "lin"],
                ])}
                y={SURF - 6}
                s={0.6}
                t={t}
                dir={-1}
              />
            </>
          )}
          <g
            transform={`translate(0 ${beamShake ? Math.sin(t * 50) * 1.5 : 0})`}
          >
            <Interior
              t={t}
              night={night}
              lamp={lamp}
              fire={fire}
              wood={wood}
              doorOpen={doorOpen}
              pour={pour}
              shake={knocks}
              curtain={curtain}
              tunnel={tunnel}
              dust={dust}
            />
          </g>
          {t >= 25.84 && t < 41.42 && <Stool x={1400} y={FLOOR - 64} />}
          <Kid {...grannyAt(t)} />
          <BedFront night={night} />
          <Kid {...sonyaAt(t)} />
          <Kid {...heroAt(t)} />
          {t >= 41.5 && t < 42.6 && (
            <g
              transform={`translate(${kf(t, [
                [41.5, 800],
                [42.4, 750],
              ])} 2850) scale(0.42)`}
              opacity={kf(t, [
                [42.3, 1],
                [42.6, 0],
              ])}
            >
              <LogProp />
            </g>
          )}
          {tunnel > 0 && (
            <Stranger
              x={1610}
              y={2850}
              s={0.42}
              t={t}
              raise={strRaise}
              lantern={1}
            />
          )}
        </g>
        <Grade />
        {plate && <DayPlate text={`ДЕНЬ 1 · ${plate}`} />}
        {statsOn && (
          <StatRow
            phone={t < 40.74 ? 4 : t < 72.66 ? 3 : 1}
            wood={wood}
            flash={pulse(t, 40.74, 0.4) + pulse(t, 72.66, 0.4)}
          />
        )}
        {phone && (
          <PhoneInsert
            t={t}
            tl={t - phone.t0}
            out={phone.out}
            screen={phone.screen}
            bat={phone.bat}
            bars={phone.bars}
            checks={phone.checks}
            vpnOn={phone.vpnOn}
            tap={phone.tap}
            sc={t >= 33.7 ? 0.74 : 1}
            cy={t >= 33.7 ? 850 : 880}
          />
        )}
        {t >= 97.3 && t < 104.22 && <Choice t={t} t0={97.3} />}

        {shot.flash && <CutFlash t={t} at={shot.t0} />}
      </svg>
      {adLt !== null ? (
        <div style={{ position: "absolute", inset: 0, opacity: adOut }}>
          <AresFrame lt={adLt} />
          <AdSubs text={adText(t)} red={["ARES", "VPN", "@ARESS", "БОТ"]} />
        </div>
      ) : (
        <Subs t={t} />
      )}
    </AbsoluteFill>
  );
};
