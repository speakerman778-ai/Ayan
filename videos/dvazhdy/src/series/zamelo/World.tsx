import React from "react";
import { hash } from "../../lib";
import { OL, SH } from "../antarctica/KidRig";

/**
 * «ЗАМЕЛО»: one big cross-section world (1800×3200): sky + surface, snow strata, izba under snow.
 * Shots are camera crops of this world.
 */
export const W = 1800;
export const SURF = 900; // snow surface
export const EAVE = 2350; // ceiling / eaves
export const APEX = 1900;
export const FLOOR = 3000;
export const WALL_L = 340;
export const WALL_R = 1460;
export const PART = 600; // partition between сени and room
export const CHIM_X = 790; // chimney left edge (width 60)
export const WIN = { x: 1440, y: 2540, w: 40, h: 220 };
export const HATCH_X = 1330;
const LW = 6;

const mix = (a: string, b: string, k: number) => {
  const pa = a.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  return (
    "#" +
    pa
      .map((v, i) =>
        Math.round(v + (pb[i] - v) * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};

/** Sky + forest + surface + strata + roof shell. night 0..1, day 0..1 (brighter at 11:00). */
export const Exterior: React.FC<{ t: number; night: number; day: number }> = ({
  t,
  night,
  day,
}) => {
  const top = mix(mix("#3d3646", "#6d6370", day), "#141420", night);
  const hor = mix(mix("#7a6670", "#a8949a", day), "#2a2634", night);
  const snowTop = mix(mix("#c9c3cf", "#ddd6d8", day), "#6c6a80", night);
  return (
    <g>
      <defs>
        <linearGradient id="zsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={hor} />
        </linearGradient>
        <linearGradient id="zstrata" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix("#b9b4c4", "#5e5c70", night)} />
          <stop offset="0.5" stopColor={mix("#9d9ab0", "#4c4a5e", night)} />
          <stop offset="1" stopColor={mix("#827f98", "#3c3a4c", night)} />
        </linearGradient>
      </defs>
      <rect
        x={-200}
        y={-200}
        width={W + 400}
        height={SURF + 260}
        fill="url(#zsky)"
      />
      {night > 0.3 &&
        Array.from({ length: 40 }).map((_, i) => (
          <circle
            key={i}
            cx={hash(i + 3) * W}
            cy={hash(i + 9) * 700}
            r={2 + hash(i) * 2}
            fill="#f2e6cc"
            opacity={(0.3 + 0.4 * Math.sin(t * 2 + i)) * night}
          />
        ))}
      {/* forest silhouette */}
      <path
        d={`M -200 ${SURF} ${Array.from({ length: 46 })
          .map((_, i) => {
            const x = -200 + i * 48;
            const h = 70 + hash(i + 40) * 110;
            return `L ${x} ${SURF - 20} L ${x + 24} ${SURF - 20 - h} L ${x + 48} ${SURF - 20}`;
          })
          .join(" ")} L ${W + 200} ${SURF} Z`}
        fill={mix("#2e2a36", "#121018", night)}
      />
      {/* snow strata (whole depth) */}
      <rect
        x={-200}
        y={SURF}
        width={W + 400}
        height={FLOOR - SURF}
        fill="url(#zstrata)"
      />
      {Array.from({ length: 9 }).map((_, i) => {
        const y = SURF + 90 + i * 120;
        return (
          <path
            key={i}
            d={`M -200 ${y} ${Array.from({ length: 12 })
              .map(
                (__, k) =>
                  `Q ${-200 + k * 190 + 95} ${y + (hash(i * 13 + k) - 0.5) * 34} ${-200 + (k + 1) * 190} ${y}`,
              )
              .join(" ")}`}
            fill="none"
            stroke={mix("#7d7a92", "#2c2a3a", night)}
            strokeWidth={4}
            opacity={0.55}
          />
        );
      })}
      {Array.from({ length: 26 }).map((_, i) => (
        <ellipse
          key={i}
          cx={hash(i + 70) * W}
          cy={SURF + 80 + hash(i + 90) * 1900}
          rx={10 + hash(i) * 18}
          ry={6}
          fill={mix("#d6d2de", "#6a687e", night)}
          opacity={0.6}
        />
      ))}
      {/* surface lip */}
      <path
        d={`M -200 ${SURF} Q 400 ${SURF - 16} 900 ${SURF - 4} T ${W + 200} ${SURF - 6} L ${W + 200} ${SURF + 26} L -200 ${SURF + 26} Z`}
        fill={snowTop}
        stroke={OL}
        strokeWidth={LW}
      />
      {/* soil under floor */}
      <rect
        x={-200}
        y={FLOOR}
        width={W + 400}
        height={400}
        fill={mix("#5a3e2c", "#2a1c14", night)}
      />
      {Array.from({ length: 14 }).map((_, i) => (
        <ellipse
          key={i}
          cx={hash(i + 5) * W}
          cy={FLOOR + 50 + hash(i + 6) * 140}
          rx={20 + hash(i) * 14}
          ry={10}
          fill={mix("#7b5139", "#3a2820", night)}
          stroke={OL}
          strokeWidth={3}
        />
      ))}
      {/* roof */}
      <path
        d={`M ${WALL_L - 90} ${EAVE} L 900 ${APEX} L ${WALL_R + 90} ${EAVE} Z`}
        fill={mix("#4a3428", "#22160f", night)}
        stroke={OL}
        strokeWidth={LW}
        strokeLinejoin="round"
      />
      <path
        d={`M ${WALL_L - 60} ${EAVE - 20} L 900 ${APEX + 34} L ${WALL_R + 60} ${EAVE - 20} Z`}
        fill={mix("#6e4a32", "#2f2016", night)}
      />
    </g>
  );
};

/** Attic interior: beams, hatch. Beam bend 0..1 (cracks). */
export const Attic: React.FC<{ night: number; bend: number; t: number }> = ({
  night,
  bend,
  t,
}) => {
  const dark = mix("#5b4030", "#21160f", night);
  const sag = bend * 8 + (bend > 0 ? Math.sin(t * 30) * bend * 2 : 0);
  return (
    <g>
      <path
        d={`M ${WALL_L - 20} ${EAVE - 20} L 900 ${APEX + 60} L ${WALL_R + 20} ${EAVE - 20} Z`}
        fill={dark}
      />
      {[700, 900, 1100].map((x) => (
        <line
          key={x}
          x1={x}
          y1={EAVE - 20}
          x2={x}
          y2={APEX + 60 + Math.abs(x - 900) * 0.75}
          stroke={mix("#7a5236", "#30201a", night)}
          strokeWidth={22}
        />
      ))}
      <line
        x1={500}
        y1={EAVE - 150}
        x2={1300}
        y2={EAVE - 150}
        stroke={mix("#7a5236", "#30201a", night)}
        strokeWidth={22}
      />
      {/* ceiling beam (sags) */}
      <path
        d={`M ${WALL_L - 20} ${EAVE - 10} Q 900 ${EAVE - 10 + sag * 2} ${WALL_R + 20} ${EAVE - 10} L ${WALL_R + 20} ${EAVE + 22} Q 900 ${EAVE + 22 + sag * 2} ${WALL_L - 20} ${EAVE + 22} Z`}
        fill={mix("#8a5e3e", "#3a2618", night)}
        stroke={OL}
        strokeWidth={LW}
      />
      {bend > 0.3 && (
        <path
          d={`M 860 ${EAVE + 22 + sag * 2} l 14 22 l -10 16 l 16 24`}
          fill="none"
          stroke={OL}
          strokeWidth={4}
        />
      )}
      {/* hatch */}
      <rect
        x={HATCH_X}
        y={EAVE - 8}
        width={80}
        height={30}
        fill={mix("#5e3e28", "#2a1a12", night)}
        stroke={OL}
        strokeWidth={4}
      />
    </g>
  );
};

/** Log walls, partition, door, stove, window, shelves, ladder, cot, bed, lamp. */
export const Interior: React.FC<{
  t: number;
  night: number;
  lamp: number;
  fire: number;
  wood: number;
  doorOpen: number;
  pour: number;
  shake: number;
  curtain?: number;
  tunnel?: number;
  dust?: number;
}> = ({
  t,
  night,
  lamp,
  fire,
  wood,
  doorOpen,
  pour,
  shake,
  curtain = 0,
  tunnel = 0,
  dust = 0,
}) => {
  const k = 0.55 * night * (1 - lamp * 0.2);
  const wall = mix("#9a6a44", "#3a2618", k);
  const wall2 = mix("#86593a", "#301f14", k);
  const floor = mix("#6a452c", "#2a1a10", k);
  const fireA = fire * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3));
  return (
    <g>
      {/* walls (logs) */}
      <rect
        x={WALL_L}
        y={EAVE + 22}
        width={WALL_R - WALL_L}
        height={FLOOR - EAVE - 22}
        fill={wall}
      />
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i}>
          <rect
            x={WALL_L}
            y={EAVE + 22 + i * 70}
            width={WALL_R - WALL_L}
            height={70}
            fill={i % 2 ? wall2 : wall}
          />
          <line
            x1={WALL_L}
            y1={EAVE + 22 + i * 70}
            x2={WALL_R}
            y2={EAVE + 22 + i * 70}
            stroke={OL}
            strokeWidth={3}
            opacity={0.35}
          />
        </g>
      ))}
      <rect
        x={WALL_L - 30}
        y={EAVE}
        width={30}
        height={FLOOR - EAVE}
        fill={wall2}
        stroke={OL}
        strokeWidth={LW}
      />
      <rect
        x={WALL_R}
        y={EAVE}
        width={30}
        height={FLOOR - EAVE}
        fill={wall2}
        stroke={OL}
        strokeWidth={LW}
      />
      {/* window in right wall: snow pressed to glass */}
      <rect
        x={WIN.x - 6}
        y={WIN.y}
        width={WIN.w + 42}
        height={WIN.h}
        fill={mix("#e9e6ee", "#7a7890", night)}
        stroke={OL}
        strokeWidth={LW}
      />
      <g transform={`translate(${Math.sin(t * 60) * shake * 3} 0)`}>
        <rect
          x={WIN.x - 70}
          y={WIN.y - 10}
          width={80}
          height={WIN.h + 20}
          fill={tunnel > 0 ? "#2c2a3c" : mix("#eeebf2", "#8a889e", night)}
          stroke={OL}
          strokeWidth={LW}
        />
        {tunnel > 0 && (
          <ellipse
            cx={WIN.x - 30}
            cy={WIN.y + 60}
            rx={40}
            ry={50}
            fill="#ffd27a"
            opacity={0.35 * tunnel + 0.1 * Math.sin(t * 3)}
          />
        )}
        {tunnel <= 0 &&
          [0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M ${WIN.x - 70} ${WIN.y + 40 + i * 70} q 40 ${10 + i * 6} 80 -4`}
              fill="none"
              stroke={mix("#c9c5d4", "#6c6a80", night)}
              strokeWidth={4}
            />
          ))}
        <rect
          x={WIN.x - 70}
          y={WIN.y - 10}
          width={80}
          height={WIN.h + 20}
          fill="#c9dbe6"
          opacity={0.18}
        />
        <line
          x1={WIN.x - 30}
          y1={WIN.y - 10}
          x2={WIN.x - 30}
          y2={WIN.y + WIN.h + 10}
          stroke={OL}
          strokeWidth={5}
        />
        <line
          x1={WIN.x - 70}
          y1={WIN.y + WIN.h / 2}
          x2={WIN.x + 10}
          y2={WIN.y + WIN.h / 2}
          stroke={OL}
          strokeWidth={5}
        />
        {night > 0.5 && (
          <path
            d={`M ${WIN.x - 68} ${WIN.y + 40} q 20 -20 40 0 q 10 30 30 10 M ${WIN.x - 66} ${WIN.y + 180} q 22 10 34 -10`}
            fill="none"
            stroke="#eef3f6"
            strokeWidth={4}
            opacity={0.7}
          />
        )}
      </g>
      {/* curtain */}
      {(() => {
        const r = WIN.x - 90 + curtain * 110;
        const l = WIN.x - 140 + curtain * 50;
        return (
          <path
            d={`M ${r} ${WIN.y - 26} L ${r} ${WIN.y + WIN.h + 20} Q ${(r + l) / 2} ${WIN.y + 110} ${l + 20} ${WIN.y + WIN.h + 20} L ${l} ${WIN.y - 26} Z`}
            fill={mix("#b85a40", "#4a2418", k)}
            stroke={OL}
            strokeWidth={5}
          />
        );
      })()}
      <line
        x1={WIN.x - 160}
        y1={WIN.y - 30}
        x2={WIN.x + 10}
        y2={WIN.y - 30}
        stroke={OL}
        strokeWidth={8}
      />
      {/* partition + сени door to outside */}
      <rect
        x={PART - 14}
        y={EAVE + 22}
        width={28}
        height={FLOOR - EAVE - 22 - 260}
        fill={wall2}
        stroke={OL}
        strokeWidth={LW}
      />
      <rect
        x={WALL_L - 30}
        y={FLOOR - 270}
        width={30}
        height={270}
        fill={mix("#c9c3cf", "#55536a", night)}
      />
      <g transform={`rotate(${-doorOpen * 28} ${WALL_L} ${FLOOR})`}>
        <rect
          x={WALL_L - 4}
          y={FLOOR - 270}
          width={30}
          height={270}
          fill={mix("#6e4a32", "#2a1a12", k)}
          stroke={OL}
          strokeWidth={LW}
        />
      </g>
      {/* snow pouring in */}
      {pour > 0 && (
        <g>
          <path
            d={`M ${WALL_L} ${FLOOR} Q ${WALL_L + 40 + pour * 60} ${FLOOR - 50 * pour} ${WALL_L + 40 + pour * 160} ${FLOOR} Z`}
            fill="#dcd8e2"
            stroke={OL}
            strokeWidth={4}
          />
          {Array.from({ length: 18 }).map((_, i) => {
            const ph = (t * 1.6 + hash(i)) % 1;
            return (
              <circle
                key={i}
                cx={WALL_L + 6 + ph * 70 * pour + hash(i + 3) * 20}
                cy={FLOOR - 250 + ph * 230 + hash(i + 1) * 20}
                r={5 + hash(i + 2) * 5}
                fill="#e6e2ea"
                opacity={pour > 0.05 && pour < 0.98 ? 1 : 0}
              />
            );
          })}
        </g>
      )}
      {/* woodpile in сени (count) */}
      {Array.from({ length: wood }).map((_, i) => {
        const row = Math.floor(i / 3);
        const col = i % 3;
        return (
          <g
            key={i}
            transform={`translate(${430 + col * 50 + (row % 2) * 25} ${FLOOR - 26 - row * 46})`}
          >
            <rect
              x={-24}
              y={-22}
              width={48}
              height={44}
              rx={20}
              fill={mix("#a06a3e", "#3e2818", k)}
              stroke={OL}
              strokeWidth={4}
            />
            <circle
              r={12}
              fill={mix("#d8a870", "#5a3e26", k)}
              stroke={OL}
              strokeWidth={3}
            />
          </g>
        );
      })}
      {/* potato sack + jars */}
      <path
        d={`M 520 ${FLOOR} Q 500 ${FLOOR - 110} 540 ${FLOOR - 130} L 580 ${FLOOR - 130} Q 600 ${FLOOR - 110} 590 ${FLOOR} Z`}
        fill={mix("#b09070", "#4a3a2a", k)}
        stroke={OL}
        strokeWidth={4}
      />
      <rect
        x={380}
        y={2600}
        width={200}
        height={14}
        fill={mix("#7a5236", "#30201a", k)}
        stroke={OL}
        strokeWidth={4}
      />
      {[400, 450, 500, 545].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y={2540}
            width={36}
            height={60}
            rx={6}
            fill={["#c9a24a", "#a8493a", "#6a8a4a", "#c9a24a"][i]}
            stroke={OL}
            strokeWidth={4}
            opacity={0.95}
          />
          <rect
            x={x - 2}
            y={2534}
            width={40}
            height={12}
            rx={3}
            fill="#d9d2c2"
            stroke={OL}
            strokeWidth={3}
          />
        </g>
      ))}
      {/* stove */}
      <rect
        x={640}
        y={2560}
        width={220}
        height={440}
        rx={10}
        fill={mix("#d8cbb5", "#5a5246", k)}
        stroke={OL}
        strokeWidth={LW}
      />
      <rect x={800} y={2560} width={60} height={440} fill={SH} />
      <rect
        x={630}
        y={2540}
        width={240}
        height={34}
        rx={6}
        fill={mix("#c4b59c", "#4c463c", k)}
        stroke={OL}
        strokeWidth={LW}
      />
      <rect
        x={690}
        y={2800}
        width={120}
        height={90}
        rx={30}
        fill="#1e130d"
        stroke={OL}
        strokeWidth={LW}
      />
      {fireA > 0.02 && (
        <g opacity={Math.min(1, fireA * 1.2)}>
          <ellipse
            cx={750}
            cy={2860}
            rx={120}
            ry={90}
            fill="#ffb24a"
            opacity={0.18 * fireA}
          />
          <path
            d={`M 712 2884 Q 720 ${2840 - 26 * fireA} 744 ${2826 - 30 * fireA * (1 + 0.15 * Math.sin(t * 9))} Q 750 2850 768 ${2830 - 24 * fireA} Q 790 2860 790 2884 Z`}
            fill="#e47d2e"
          />
          <path
            d={`M 730 2884 Q 740 ${2856 - 14 * fireA} 752 ${2848 - 16 * fireA} Q 762 2864 772 2884 Z`}
            fill="#e3b755"
          />
        </g>
      )}
      {/* chimney inside to ceiling */}
      <rect
        x={CHIM_X}
        y={EAVE + 22}
        width={60}
        height={2540 - EAVE - 22}
        fill={mix("#c4b59c", "#4c463c", k)}
        stroke={OL}
        strokeWidth={LW}
      />
      {/* ladder to hatch */}
      {[HATCH_X + 6, HATCH_X + 70].map((x) => (
        <line
          key={x}
          x1={x}
          y1={EAVE + 20}
          x2={x + 10}
          y2={FLOOR}
          stroke={mix("#9a6a40", "#3a2818", k)}
          strokeWidth={14}
        />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={i}
          x1={HATCH_X + 6 + i * 1.3}
          y1={EAVE + 80 + i * 80}
          x2={HATCH_X + 72 + i * 1.3}
          y2={EAVE + 80 + i * 80}
          stroke={mix("#9a6a40", "#3a2818", k)}
          strokeWidth={10}
        />
      ))}
      {/* shovel by ladder */}
      <g transform={`rotate(8 ${HATCH_X + 120} ${FLOOR})`}>
        <line
          x1={HATCH_X + 120}
          y1={FLOOR - 40}
          x2={HATCH_X + 120}
          y2={FLOOR - 330}
          stroke={mix("#8a5e3e", "#3a2618", k)}
          strokeWidth={12}
        />
        <path
          d={`M ${HATCH_X + 92} ${FLOOR - 70} L ${HATCH_X + 148} ${FLOOR - 70} L ${HATCH_X + 140} ${FLOOR} L ${HATCH_X + 100} ${FLOOR} Z`}
          fill="#7d8790"
          stroke={OL}
          strokeWidth={4}
        />
      </g>
      {/* icon corner shelf + clock */}
      <circle
        cx={1000}
        cy={2560}
        r={36}
        fill="#efe1c4"
        stroke={OL}
        strokeWidth={5}
      />
      <line
        x1={1000}
        y1={2560}
        x2={1000 + Math.sin(t * 0.3) * 24}
        y2={2560 - Math.cos(t * 0.3) * 24}
        stroke={OL}
        strokeWidth={4}
      />
      <line
        x1={1000}
        y1={2560}
        x2={1016}
        y2={2566}
        stroke={OL}
        strokeWidth={5}
      />
      {/* granny bed (back part) */}
      <rect
        x={1080}
        y={FLOOR - 200}
        width={26}
        height={200}
        fill={mix("#7a5236", "#30201a", k)}
        stroke={OL}
        strokeWidth={5}
      />
      <rect
        x={1300}
        y={FLOOR - 160}
        width={26}
        height={160}
        fill={mix("#7a5236", "#30201a", k)}
        stroke={OL}
        strokeWidth={5}
      />
      <rect
        x={1090}
        y={FLOOR - 150}
        width={230}
        height={60}
        rx={14}
        fill={mix("#e6dccb", "#5a544a", k)}
        stroke={OL}
        strokeWidth={5}
      />
      <ellipse
        cx={1140}
        cy={FLOOR - 160}
        rx={50}
        ry={22}
        fill={mix("#f0e6d6", "#605a50", k)}
        stroke={OL}
        strokeWidth={4}
      />
      {dust > 0 &&
        Array.from({ length: 24 }).map((_, i) => {
          const ph = (t * 0.9 + hash(i + 11)) % 1;
          return (
            <circle
              key={i}
              cx={700 + hash(i + 2) * 500}
              cy={EAVE + 30 + ph * 560}
              r={3 + hash(i) * 3}
              fill="#d9c8a8"
              opacity={dust * (1 - ph) * 0.8}
            />
          );
        })}
      {/* floor */}
      <rect
        x={WALL_L - 30}
        y={FLOOR}
        width={WALL_R - WALL_L + 60}
        height={26}
        fill={floor}
        stroke={OL}
        strokeWidth={LW}
      />
      {/* hanging lamp */}
      <line
        x1={1060}
        y1={EAVE + 22}
        x2={1060}
        y2={EAVE + 90}
        stroke={OL}
        strokeWidth={4}
      />
      <path
        d={`M 1036 ${EAVE + 90} L 1084 ${EAVE + 90} L 1072 ${EAVE + 70} L 1048 ${EAVE + 70} Z`}
        fill="#3a3430"
        stroke={OL}
        strokeWidth={4}
      />
      {lamp > 0 && (
        <g>
          <path
            d={`M 1040 ${EAVE + 92} L 1080 ${EAVE + 92} L 1300 ${FLOOR} L 820 ${FLOOR} Z`}
            fill="#ffe9a0"
            opacity={0.16 * lamp}
            style={{ mixBlendMode: "screen" }}
          />
          <circle
            cx={1060}
            cy={EAVE + 96}
            r={30}
            fill="#fff4d6"
            opacity={0.3 * lamp}
          />
          <circle
            cx={1060}
            cy={EAVE + 96}
            r={11}
            fill="#fffaf0"
            opacity={lamp}
          />
        </g>
      )}
      {/* night: candle on stool + stove glow */}
      {night > 0.5 && (
        <g>
          <rect
            x={1150}
            y={FLOOR - 60}
            width={70}
            height={60}
            fill={mix("#7a5236", "#30201a", 0.5)}
            stroke={OL}
            strokeWidth={4}
          />
          <rect
            x={1176}
            y={FLOOR - 110}
            width={18}
            height={50}
            fill="#efe6d6"
            stroke={OL}
            strokeWidth={3}
          />
          <path
            d={`M 1185 ${FLOOR - 112} q -8 -14 0 -${26 + Math.sin(t * 11) * 3} q 8 12 0 ${26 + Math.sin(t * 11) * 3}`}
            fill="#f2c060"
          />
          <circle
            cx={1185}
            cy={FLOOR - 124}
            r={160}
            fill="#ffcf7a"
            opacity={0.12 + 0.02 * Math.sin(t * 9)}
            style={{ mixBlendMode: "screen" }}
          />
        </g>
      )}
    </g>
  );
};

/** Granny bed front: blanket over lap + bandaged leg on stool. */
export const BedFront: React.FC<{ night: number; legX?: number }> = ({
  night,
}) => {
  const k = 0.5 * night;
  return (
    <g>
      <path
        d={`M 1110 ${FLOOR - 140} Q 1200 ${FLOOR - 170} 1290 ${FLOOR - 140} L 1316 ${FLOOR - 92} L 1094 ${FLOOR - 92} Z`}
        fill={mix("#6a7f9a", "#2a3240", k)}
        stroke={OL}
        strokeWidth={5}
      />
      {[1140, 1180, 1220, 1260].map((x) => (
        <line
          key={x}
          x1={x}
          y1={FLOOR - 150}
          x2={x - 6}
          y2={FLOOR - 94}
          stroke={mix("#55667e", "#22283a", k)}
          strokeWidth={5}
        />
      ))}
      {/* stool + leg */}
      <rect
        x={1005}
        y={FLOOR - 70}
        width={64}
        height={70}
        fill={mix("#7a5236", "#30201a", k)}
        stroke={OL}
        strokeWidth={4}
      />
      <path
        d={`M 1150 ${FLOOR - 110} L 1036 ${FLOOR - 86}`}
        stroke={OL}
        strokeWidth={46}
        strokeLinecap="round"
      />
      <path
        d={`M 1150 ${FLOOR - 110} L 1036 ${FLOOR - 86}`}
        stroke={mix("#4a4f5c", "#20232a", k)}
        strokeWidth={36}
        strokeLinecap="round"
      />
      <path
        d={`M 1100 ${FLOOR - 101} L 1046 ${FLOOR - 89}`}
        stroke="#efe9de"
        strokeWidth={36}
        strokeLinecap="butt"
      />
      {[1060, 1074, 1088].map((x) => (
        <line
          key={x}
          x1={x}
          y1={FLOOR - 108}
          x2={x - 3}
          y2={FLOOR - 74}
          stroke="#c9c2b6"
          strokeWidth={3}
        />
      ))}
      <ellipse
        cx={1026}
        cy={FLOOR - 84}
        rx={22}
        ry={18}
        fill="#8a6a8a"
        stroke={OL}
        strokeWidth={4}
      />
    </g>
  );
};

/** Smoke puffs from chimney top. */
export const Smoke: React.FC<{ t: number; on: number }> = ({ t, on }) => (
  <g opacity={on}>
    {Array.from({ length: 10 }).map((_, i) => {
      const ph = (t * 0.25 + i / 10) % 1;
      return (
        <circle
          key={i}
          cx={CHIM_X + 30 + Math.sin(ph * 6 + i) * 30 + ph * 120}
          cy={SURF - 90 - ph * 420}
          r={22 + ph * 50}
          fill="#bdb6bf"
          opacity={(1 - ph) * 0.5}
        />
      );
    })}
  </g>
);

/** Chimney through snow above roof, sticking out of the surface. */
export const ChimneyOut: React.FC<{
  night: number;
  shake?: number;
  t: number;
}> = ({ night, shake = 0, t }) => (
  <g transform={`translate(${Math.sin(t * 40) * shake * 2} 0)`}>
    <rect
      x={CHIM_X}
      y={SURF - 90}
      width={60}
      height={EAVE + 22 - SURF + 90}
      fill={mix("#8a5a44", "#3a241a", night)}
      stroke={OL}
      strokeWidth={LW}
    />
    {Array.from({ length: 18 }).map((_, i) => (
      <line
        key={i}
        x1={CHIM_X}
        y1={SURF - 60 + i * 80}
        x2={CHIM_X + 60}
        y2={SURF - 60 + i * 80}
        stroke={OL}
        strokeWidth={3}
        opacity={0.4}
      />
    ))}
    <rect
      x={CHIM_X - 10}
      y={SURF - 104}
      width={80}
      height={22}
      fill={mix("#6e4634", "#2e1c14", night)}
      stroke={OL}
      strokeWidth={LW}
    />
    <path
      d={`M ${CHIM_X - 12} ${SURF - 104} q 50 -18 84 0`}
      fill="#e6e2ea"
      stroke={OL}
      strokeWidth={4}
    />
  </g>
);

export const Flakes: React.FC<{
  t: number;
  y0?: number;
  y1?: number;
  n?: number;
}> = ({ t, y0 = -200, y1 = SURF, n = 70 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x =
        ((hash(i) * (W + 400) + t * (40 + hash(i + 9) * 40)) % (W + 400)) -
        200 +
        Math.sin(t * 1.3 + i) * 12;
      const y =
        y0 +
        ((hash(i + 50) * (y1 - y0) + t * (60 + hash(i + 4) * 60)) % (y1 - y0));
      const r = 3 + hash(i + 2) * 5;
      return (
        <rect
          key={i}
          x={x}
          y={y}
          width={r * 1.6}
          height={r}
          rx={2}
          fill="#eeeaf0"
          opacity={0.8}
          transform={`rotate(${hash(i + 7) * 90 + t * 50} ${x} ${y})`}
        />
      );
    })}
  </g>
);

/** Shaggy bear in profile (faces +x unless flip). phase drives the walk; sniff 0..1 lifts head. */
export const Bear: React.FC<{
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  phase: number;
  walk: number;
  sniff: number;
  t: number;
  paw?: number;
}> = ({ x, y, s = 1, flip, phase, walk, sniff, t, paw = 0 }) => {
  const fur = "#5a3a26";
  const furSh = "#46301f";
  const bob = Math.abs(Math.sin(phase)) * 6 * walk;
  const leg = (bx: number, ph: number, front: boolean, raise = 0) => {
    const a = Math.sin(phase + ph) * 22 * walk;
    const r = (a * Math.PI) / 180;
    const kx = bx + Math.sin(r) * 60;
    const ky = 40 + Math.cos(r) * 60 - raise * 70;
    const fx = kx + Math.sin(r * 0.4) * 60 + raise * 30;
    const fy = ky + 60 - raise * 30;
    return (
      <g key={bx + ph}>
        <path
          d={`M ${bx} 0 L ${kx} ${ky} L ${fx} ${fy}`}
          fill="none"
          stroke={OL}
          strokeWidth={58}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${bx} 0 L ${kx} ${ky} L ${fx} ${fy}`}
          fill="none"
          stroke={front ? fur : furSh}
          strokeWidth={46}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  };
  const headUp = sniff * 30;
  const nose = sniff > 0.5 ? Math.sin(t * 22) * 3 : 0;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -s : s} ${s})`}>
      {leg(-110, Math.PI, false)}
      {leg(90, 0, false)}
      {/* body */}
      <path
        d={`M -190 -20 ${Array.from({ length: 14 })
          .map((_, i) => {
            const a = Math.PI + (i / 13) * Math.PI;
            return `L ${Math.cos(a) * 190 + (hash(i) - 0.5) * 10} ${-40 + Math.sin(a) * 110 + (i % 2 ? -10 : 6)}`;
          })
          .join(" ")} L 190 20 Q 0 80 -190 20 Z`}
        fill={fur}
        stroke={OL}
        strokeWidth={LW}
        strokeLinejoin="round"
      />
      <path d="M -150 30 Q 0 70 160 30 Q 0 50 -150 30 Z" fill={furSh} />
      {/* ribs (thin) */}
      {[-30, 0, 30].map((dx) => (
        <path
          key={dx}
          d={`M ${dx} -40 q 10 30 0 60`}
          fill="none"
          stroke={furSh}
          strokeWidth={5}
        />
      ))}
      {leg(-80, 0, true)}
      {leg(120, Math.PI, true, paw)}
      {/* head */}
      <g
        transform={`translate(190 -60) rotate(${-headUp}) translate(${nose} 0)`}
      >
        <path
          d="M -30 -30 Q 30 -60 80 -30 L 140 -6 Q 150 10 136 20 L 70 30 Q 0 50 -40 20 Z"
          fill={fur}
          stroke={OL}
          strokeWidth={LW}
          strokeLinejoin="round"
        />
        <path d="M 80 0 L 140 -6 Q 150 10 136 20 L 76 26 Z" fill="#8a6a50" />
        <ellipse
          cx={142}
          cy={2}
          rx={12}
          ry={10}
          fill="#1c120c"
          stroke={OL}
          strokeWidth={3}
        />
        <circle
          cx={-6}
          cy={-40}
          r={20}
          fill={fur}
          stroke={OL}
          strokeWidth={LW}
        />
        <circle cx={-6} cy={-40} r={9} fill={furSh} />
        <circle cx={60} cy={-16} r={7} fill="#1c120c" />
        <circle cx={62} cy={-18} r={2} fill="#fff" />
        <path
          d="M 100 24 L 110 30 L 120 26"
          fill="none"
          stroke={OL}
          strokeWidth={3}
        />
      </g>
    </g>
  );
};

/** Tunnel dug from the surface to the window (shown at night). */
export const Tunnel: React.FC<{ night: number }> = ({ night }) => {
  const d = `M 1600 ${SURF - 10} C 1660 1300 1560 1700 1660 2100 C 1720 2400 1600 2560 ${WIN.x + 40} 2600`;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={OL}
        strokeWidth={142}
        strokeLinecap="round"
      />
      <path
        d={d}
        fill="none"
        stroke={mix("#5a5670", "#34324a", night)}
        strokeWidth={128}
        strokeLinecap="round"
      />
      <path
        d={`M ${WIN.x + 30} 2520 Q 1700 2500 1720 2700 Q 1700 2860 ${WIN.x + 30} 2860 Z`}
        fill={mix("#5a5670", "#34324a", night)}
        stroke={OL}
        strokeWidth={LW}
      />
      <path
        d={`M 1540 ${SURF - 10} Q 1600 ${SURF - 40} 1660 ${SURF - 10}`}
        fill="#2a2838"
      />
    </g>
  );
};

/** Stranger in a long coat with hood, lantern, bloody mitten. raise 0..1 lifts the mitten to the glass. */
export const Stranger: React.FC<{
  x: number;
  y: number;
  s?: number;
  t: number;
  raise: number;
  lantern: number;
}> = ({ x, y, s = 1, t, raise, lantern }) => {
  const coat = "#3e3028";
  const coatSh = "#2e231d";
  const br = Math.sin(t * 2.2) * 3;
  const ang = -20 - raise * 100;
  const a = (ang * Math.PI) / 180;
  const ex = -70 + Math.sin(a) * 120;
  const ey = -520 + Math.cos(a) * 120;
  const hx = ex + Math.sin(a - 0.4) * 110;
  const hy = ey + Math.cos(a - 0.4) * 110;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* lantern glow */}
      <circle
        cx={110}
        cy={-330}
        r={220}
        fill="#ffd27a"
        opacity={0.18 * lantern}
        style={{ mixBlendMode: "screen" }}
      />
      {/* coat */}
      <path
        d={`M -90 ${-560 + br} Q -120 -300 -130 0 L 130 0 Q 120 -300 90 ${-560 + br} Q 0 ${-600 + br} -90 ${-560 + br} Z`}
        fill={coat}
        stroke={OL}
        strokeWidth={LW * 1.2}
        strokeLinejoin="round"
      />
      <path
        d={`M 20 ${-570 + br} Q 120 -300 130 0 L 60 0 Q 50 -300 20 ${-570 + br} Z`}
        fill={coatSh}
      />
      <line x1={0} y1={-540} x2={-10} y2={0} stroke={OL} strokeWidth={5} />
      <path
        d={`M -100 -560 Q 0 -500 100 -560 Q 110 -600 80 -610 Q 0 -560 -80 -610 Q -110 -600 -100 -560 Z`}
        fill="#8a7660"
        stroke={OL}
        strokeWidth={5}
      />
      {/* hood + shadowed face + scarf */}
      <path
        d={`M -100 ${-600 + br} Q -110 ${-800 + br} 0 ${-820 + br} Q 110 ${-800 + br} 100 ${-600 + br} Z`}
        fill={coat}
        stroke={OL}
        strokeWidth={LW * 1.2}
      />
      <ellipse cx={8} cy={-690 + br} rx={64} ry={78} fill="#140d0a" />
      <circle cx={-14} cy={-705 + br} r={4} fill="#d8c8a8" opacity={0.8} />
      <circle cx={28} cy={-705 + br} r={4} fill="#d8c8a8" opacity={0.8} />
      <path
        d={`M -70 ${-660 + br} Q 8 ${-630 + br} 80 ${-660 + br} L 84 ${-600 + br} Q 8 ${-580 + br} -74 ${-600 + br} Z`}
        fill="#6a3a2e"
        stroke={OL}
        strokeWidth={5}
      />
      <path
        d={`M 60 ${-600 + br} L 74 -500 L 50 -500 Z`}
        fill="#6a3a2e"
        stroke={OL}
        strokeWidth={4}
      />
      {/* lantern arm (right) */}
      <path
        d={`M 80 -520 L 110 -400`}
        stroke={OL}
        strokeWidth={60}
        strokeLinecap="round"
      />
      <path
        d={`M 80 -520 L 110 -400`}
        stroke={coat}
        strokeWidth={48}
        strokeLinecap="round"
      />
      <g
        transform={`translate(110 ${-360 + Math.sin(t * 2) * 4}) rotate(${Math.sin(t * 2) * 4})`}
      >
        <line x1={0} y1={-40} x2={0} y2={-10} stroke={OL} strokeWidth={4} />
        <rect
          x={-26}
          y={-10}
          width={52}
          height={70}
          rx={10}
          fill="#3a3430"
          stroke={OL}
          strokeWidth={5}
        />
        <rect
          x={-16}
          y={2}
          width={32}
          height={46}
          rx={6}
          fill="#ffe2a0"
          opacity={0.6 + 0.4 * lantern}
        />
      </g>
      {/* mitten arm (left) */}
      <path
        d={`M -70 -520 L ${ex} ${ey} L ${hx} ${hy}`}
        fill="none"
        stroke={OL}
        strokeWidth={60}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M -70 -520 L ${ex} ${ey} L ${hx} ${hy}`}
        fill="none"
        stroke={coat}
        strokeWidth={48}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform={`translate(${hx} ${hy})`}>
        <ellipse
          cx={0}
          cy={0}
          rx={34}
          ry={40}
          fill="#4a4038"
          stroke={OL}
          strokeWidth={5}
        />
        <ellipse cx={8} cy={6} rx={16} ry={14} fill="#5a1a14" opacity={0.9} />
      </g>
    </g>
  );
};

/** Snow in front of things standing on the surface (bear sinks belly-deep). */
export const SnowFront: React.FC<{ night: number; day: number }> = ({
  night,
  day,
}) => {
  const snowTop = mix(mix("#c9c3cf", "#ddd6d8", day), "#6c6a80", night);
  const strata = mix("#b9b4c4", "#5e5c70", night);
  return (
    <g>
      <rect x={-200} y={SURF + 10} width={W + 400} height={110} fill={strata} />
      <path
        d={`M -200 ${SURF} Q 400 ${SURF - 16} 900 ${SURF - 4} T ${W + 200} ${SURF - 6} L ${W + 200} ${SURF + 26} L -200 ${SURF + 26} Z`}
        fill={snowTop}
        stroke={OL}
        strokeWidth={LW}
      />
      <rect x={-200} y={SURF + 26} width={W + 400} height={10} fill={snowTop} />
    </g>
  );
};
