import React from "react";
import { COND } from "../antarctica/Dusk";
import { OL, Outfit, kf } from "../antarctica/KidRig";

export const HERO: Outfit = {
  kind: "sweater",
  accent: "#eadcbc",
  top: "#5f7c4b",
  topSh: "#4b633a",
  pants: "#5a5860",
  pantsSh: "#47454c",
  shoe: "#8e877c",
  shoeSh: "#6e685f",
  hair: "#5a3a24",
  hairHi: "#86644a",
};
export const SONYA: Outfit = {
  kind: "pajama",
  accent: "#f2e6f4",
  top: "#b29ac6",
  topSh: "#917ba8",
  pants: "#b29ac6",
  pantsSh: "#917ba8",
  shoe: "#e9dadf",
  shoeSh: "#c9b8be",
  hair: "#7a4a2c",
  hairHi: "#a06a46",
};
export const GRANNY: Outfit = {
  kind: "shawl",
  shawl: "#7c2c36",
  top: "#6c5e70",
  topSh: "#564a5a",
  pants: "#4a4f5c",
  pantsSh: "#3a3e49",
  shoe: "#6a4a36",
  shoeSh: "#4f3628",
  hair: "#cfc8c0",
  hairHi: "#eee8e0",
};

/** Held items (hand-local coords, hand at 0,0 pointing down). */
export const PhoneProp: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g transform="translate(0 40)">
    <rect
      x={-30}
      y={-52}
      width={60}
      height={104}
      rx={12}
      fill="#222"
      stroke={OL}
      strokeWidth={6}
    />
    <rect
      x={-22}
      y={-42}
      width={44}
      height={82}
      rx={6}
      fill="#bfe0ff"
      opacity={0.5 + 0.5 * glow}
    />
    <circle r={90} fill="#cfe6ff" opacity={0.12 * glow} />
  </g>
);
export const LogProp: React.FC = () => (
  <g transform="translate(0 40) rotate(70)">
    <rect
      x={-70}
      y={-24}
      width={140}
      height={48}
      rx={22}
      fill="#a06a3e"
      stroke={OL}
      strokeWidth={6}
    />
    <ellipse
      cx={66}
      cy={0}
      rx={14}
      ry={22}
      fill="#d8a870"
      stroke={OL}
      strokeWidth={5}
    />
  </g>
);
export const MooseToy: React.FC = () => (
  <g transform="translate(0 70)">
    <ellipse
      cx={0}
      cy={30}
      rx={60}
      ry={70}
      fill="#9a6a44"
      stroke={OL}
      strokeWidth={7}
    />
    <ellipse
      cx={0}
      cy={-50}
      rx={44}
      ry={40}
      fill="#9a6a44"
      stroke={OL}
      strokeWidth={7}
    />
    <ellipse cx={0} cy={-32} rx={26} ry={16} fill="#c49a72" />
    <circle cx={-16} cy={-58} r={6} fill={OL} />
    <circle cx={16} cy={-58} r={6} fill={OL} />
    {[-1, 1].map((sd) => (
      <path
        key={sd}
        d={`M ${sd * 34} -78 l ${sd * 30} -40 l ${sd * 6} 20 l ${sd * 14} -26 l ${sd * 4} 30 l ${sd * 14} -14 l ${-sd * 20} 40 Z`}
        fill="#e3c79a"
        stroke={OL}
        strokeWidth={5}
        strokeLinejoin="round"
      />
    ))}
  </g>
);

export const Stool: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect
      x={x - 46}
      y={y}
      width={92}
      height={18}
      rx={4}
      fill="#8a5e3e"
      stroke={OL}
      strokeWidth={5}
    />
    <line
      x1={x - 34}
      y1={y + 18}
      x2={x - 40}
      y2={y + 64}
      stroke={OL}
      strokeWidth={10}
    />
    <line
      x1={x + 34}
      y1={y + 18}
      x2={x + 40}
      y2={y + 64}
      stroke={OL}
      strokeWidth={10}
    />
  </g>
);

/** Snowmobile far away: dark body + headlight cone. dir -1 drives left. */
export const Snowmobile: React.FC<{
  x: number;
  y: number;
  s?: number;
  t: number;
  dir?: number;
}> = ({ x, y, s = 1, t, dir = -1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <path
      d="M 0 -10 L 260 -60 L 260 40 Z"
      fill="#fff2c2"
      opacity={0.25 + 0.05 * Math.sin(t * 20)}
    />
    <path
      d="M -80 0 L -60 -30 L -10 -34 L 10 -10 L 20 6 L -90 8 Z"
      fill="#2a2420"
      stroke={OL}
      strokeWidth={4}
    />
    <circle cx={-40} cy={-44} r={14} fill="#2a2420" />
    <circle cx={14} cy={-8} r={8} fill="#fff6d0" />
  </g>
);

/** Two chips under the day plate: phone %, wood count. */
export const StatRow: React.FC<{
  phone: number;
  wood: number;
  flash?: number;
}> = ({ phone, wood, flash = 0 }) => {
  const red = phone <= 3;
  return (
    <g transform="translate(540 318)">
      {[
        {
          x: -130,
          label: `${phone}%`,
          c: red ? "#fa625b" : "#f7d296",
          icon: "bat",
        },
        {
          x: 130,
          label: `${wood}`,
          c: wood <= 3 ? "#fa625b" : "#f7d296",
          icon: "wood",
        },
      ].map((c, i) => (
        <g
          key={i}
          transform={`translate(${c.x} 0) scale(${i === 0 ? 1 + flash * 0.15 : 1})`}
        >
          <rect
            x={-110}
            y={-34}
            width={220}
            height={68}
            rx={14}
            fill="rgba(22,15,12,0.85)"
            stroke="#b4946e"
            strokeOpacity={0.6}
            strokeWidth={2}
          />
          {c.icon === "bat" ? (
            <g transform="translate(-64 0)">
              <rect
                x={-26}
                y={-14}
                width={48}
                height={28}
                rx={5}
                fill="none"
                stroke={c.c}
                strokeWidth={4}
              />
              <rect x={23} y={-6} width={5} height={12} fill={c.c} />
              <rect
                x={-22}
                y={-10}
                width={Math.max(3, (40 * phone) / 100)}
                height={20}
                fill={c.c}
              />
            </g>
          ) : (
            <g transform="translate(-64 0)">
              <rect
                x={-26}
                y={-12}
                width={52}
                height={24}
                rx={11}
                fill="#a06a3e"
                stroke={c.c}
                strokeWidth={3}
              />
              <circle
                cx={22}
                cy={0}
                r={9}
                fill="#d8a870"
                stroke={c.c}
                strokeWidth={3}
              />
            </g>
          )}
          <text
            x={24}
            y={16}
            textAnchor="middle"
            fontFamily={COND}
            fontWeight={700}
            fontSize={44}
            fill={c.c}
          >
            {c.label}
          </text>
        </g>
      ))}
    </g>
  );
};

export type Screen = "nosignal" | "chat" | "vpn" | "bot";

const Bars: React.FC<{ n: number; x: number; y: number }> = ({ n, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3].map((i) => (
      <rect
        key={i}
        x={i * 12}
        y={-8 - i * 6}
        width={8}
        height={8 + i * 6}
        rx={2}
        fill={i < n ? "#f4f1ea" : "#5c5852"}
      />
    ))}
    {n === 0 && <path d="M -4 -30 L 46 4" stroke="#fa625b" strokeWidth={5} />}
  </g>
);

/** Big phone over a dark overlay. tl = local time since phone appeared (slide-in). */
export const PhoneInsert: React.FC<{
  t: number;
  tl: number;
  out: number;
  screen: Screen;
  bat: number;
  bars: number;
  checks: 0 | 1 | 2;
  vpnOn: number;
  tap: number;
  sc?: number;
  cy?: number;
}> = ({
  t,
  tl,
  out,
  screen,
  bat,
  bars,
  checks,
  vpnOn,
  tap,
  sc = 1,
  cy = 880,
}) => {
  const inK = kf(tl, [
    [0, 0],
    [0.3, 1, "out"],
  ]);
  const k = Math.min(inK, 1 - out);
  if (k <= 0) return null;
  const y = cy + (1 - k) * 900;
  const W = 560;
  const H = 1040;
  const sx = -W / 2 + 28;
  const sw = W - 56;
  const top = -H / 2 + 36;
  const batC = bat <= 3 ? "#fa625b" : "#f4f1ea";
  return (
    <g>
      <rect width={1080} height={1920} fill="rgba(9,6,4,0.84)" opacity={k} />
      <g
        transform={`translate(540 ${y}) scale(${sc}) rotate(${-3 + Math.sin(t * 0.8) * 0.6})`}
      >
        <rect
          x={-W / 2 - 10}
          y={-H / 2 - 10}
          width={W + 20}
          height={H + 20}
          rx={66}
          fill="#1b1714"
          stroke={OL}
          strokeWidth={8}
        />
        <rect
          x={sx}
          y={top}
          width={sw}
          height={H - 72}
          rx={40}
          fill={
            screen === "vpn"
              ? "#141a22"
              : screen === "nosignal"
                ? "#1d1a18"
                : "#e9e3d8"
          }
        />
        {/* status bar */}
        <g fill={screen === "chat" || screen === "bot" ? "#2a2420" : "#f4f1ea"}>
          <text
            x={sx + 34}
            y={top + 54}
            fontFamily={COND}
            fontWeight={700}
            fontSize={32}
          >
            {screen === "nosignal"
              ? "07:44"
              : screen === "chat" || screen === "vpn"
                ? "07:53"
                : "07:54"}
          </text>
        </g>
        <g transform={`translate(${sx + sw - 196} ${top + 50})`}>
          <rect
            x={0}
            y={-12}
            width={34}
            height={20}
            rx={4}
            fill="rgba(0,0,0,0.5)"
          />
          <Bars n={bars} x={4} y={6} />
        </g>
        <g transform={`translate(${sx + sw - 120} ${top + 40})`}>
          <rect
            x={0}
            y={-14}
            width={50}
            height={28}
            rx={6}
            fill="none"
            stroke={batC}
            strokeWidth={4}
          />
          <rect
            x={4}
            y={-10}
            width={Math.max(3, (42 * bat) / 100)}
            height={20}
            fill={batC}
          />
          <text
            x={60}
            y={12}
            fontFamily={COND}
            fontWeight={700}
            fontSize={30}
            fill={batC}
          >
            {bat}%
          </text>
        </g>
        {screen === "nosignal" && (
          <g>
            <g transform={`translate(0 -90)`}>
              <path
                d="M 0 -60 L 0 60 M -40 -40 Q 0 -100 40 -40 M -70 -70 Q 0 -150 70 -70"
                fill="none"
                stroke="#bdb6aa"
                strokeWidth={12}
                strokeLinecap="round"
              />
              <path
                d="M -90 -120 L 90 80"
                stroke="#fa625b"
                strokeWidth={14}
                strokeLinecap="round"
              />
            </g>
            <text
              x={0}
              y={90}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={72}
              fill="#f4f1ea"
            >
              Нет сети
            </text>
            <text
              x={0}
              y={160}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={40}
              fill="#fa625b"
              opacity={0.6 + 0.4 * Math.sin(t * 6)}
            >
              Батарея {bat}%
            </text>
          </g>
        )}
        {screen === "chat" && (
          <g>
            <rect x={sx} y={top + 80} width={sw} height={110} fill="#d8d0c2" />
            <circle cx={sx + 70} cy={top + 135} r={36} fill="#7d8f9e" />
            <text
              x={sx + 70}
              y={top + 150}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={40}
              fill="#fff"
            >
              П
            </text>
            <text
              x={sx + 126}
              y={top + 130}
              fontFamily={COND}
              fontWeight={700}
              fontSize={44}
              fill="#2a2420"
            >
              Папа
            </text>
            <text
              x={sx + 126}
              y={top + 168}
              fontFamily={COND}
              fontWeight={700}
              fontSize={28}
              fill={checks === 2 ? "#3f8f4a" : "#8a8076"}
            >
              {checks === 2 ? "в сети" : "был давно"}
            </text>
            <g transform={`translate(${sx + sw - 30} 120)`}>
              <rect
                x={-380}
                y={-70}
                width={380}
                height={140}
                rx={30}
                fill="#cfe7b8"
                stroke="#a9c48f"
                strokeWidth={3}
              />
              <text
                x={-350}
                y={-6}
                fontFamily={COND}
                fontWeight={700}
                fontSize={56}
                fill="#2a2420"
              >
                Нас замело
              </text>
              <text
                x={-130}
                y={48}
                fontFamily={COND}
                fontWeight={700}
                fontSize={28}
                fill="#6a7a5a"
              >
                07:53
              </text>
              {checks < 2 ? (
                <g transform={`translate(-44 38)`}>
                  <circle r={14} fill="none" stroke="#6a7a5a" strokeWidth={4} />
                  <line
                    x1={0}
                    y1={0}
                    x2={Math.sin(t * 4) * 9}
                    y2={-Math.cos(t * 4) * 9}
                    stroke="#6a7a5a"
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                  <line
                    x1={0}
                    y1={0}
                    x2={6}
                    y2={2}
                    stroke="#6a7a5a"
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g
                  transform="translate(-60 40)"
                  fill="none"
                  stroke="#2f9a4a"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M -10 0 L 0 10 L 18 -12" />
                  <path d="M 6 0 L 16 10 L 34 -12" />
                </g>
              )}
            </g>
          </g>
        )}
        {screen === "vpn" && (
          <g>
            <text
              x={0}
              y={-300}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={84}
              fill="#f4f1ea"
              letterSpacing={4}
            >
              ARES VPN
            </text>
            <g transform="translate(0 0)">
              <circle
                r={170}
                fill="none"
                stroke={vpnOn > 0.5 ? "#38c76a" : "#4a5260"}
                strokeWidth={14}
                opacity={0.9}
              />
              {vpnOn > 0 && (
                <circle
                  r={170 + 40 * vpnOn}
                  fill="none"
                  stroke="#38c76a"
                  strokeWidth={6}
                  opacity={0.6 * (1 - vpnOn) + 0.15}
                />
              )}
              <circle r={130} fill={vpnOn > 0.5 ? "#1f6b3a" : "#252c36"} />
              <path
                d="M -46 -36 A 64 64 0 1 0 46 -36"
                fill="none"
                stroke="#f4f1ea"
                strokeWidth={16}
                strokeLinecap="round"
              />
              <line
                x1={0}
                y1={-76}
                x2={0}
                y2={-6}
                stroke="#f4f1ea"
                strokeWidth={16}
                strokeLinecap="round"
              />
            </g>
            <text
              x={0}
              y={280}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={54}
              fill={vpnOn > 0.5 ? "#38c76a" : "#9aa3ad"}
            >
              {vpnOn > 0.5 ? "Подключено" : "Отключено"}
            </text>
            {tap > 0 && tap < 1 && (
              <circle
                r={40 + tap * 120}
                fill="#ffffff"
                opacity={0.5 * (1 - tap)}
              />
            )}
          </g>
        )}
        {screen === "bot" && (
          <g>
            <rect x={sx} y={top + 80} width={sw} height={110} fill="#d8d0c2" />
            <circle cx={sx + 70} cy={top + 135} r={36} fill="#1f6b3a" />
            <text
              x={sx + 70}
              y={top + 149}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={36}
              fill="#fff"
            >
              A
            </text>
            <text
              x={sx + 126}
              y={top + 130}
              fontFamily={COND}
              fontWeight={700}
              fontSize={44}
              fill="#2a2420"
            >
              Ares VPN
            </text>
            <text
              x={sx + 126}
              y={top + 168}
              fontFamily={COND}
              fontWeight={700}
              fontSize={28}
              fill="#5a7ea8"
            >
              бот
            </text>
            <rect
              x={sx + 30}
              y={-140}
              width={sw - 60}
              height={260}
              rx={30}
              fill="#fff"
              stroke="#cfc6b8"
              strokeWidth={3}
            />
            <text
              x={0}
              y={-60}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={52}
              fill="#2a2420"
            >
              ARES VPN
            </text>
            <text
              x={0}
              y={0}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={40}
              fill="#5a7ea8"
            >
              @Aress_vpn_bot
            </text>
            <text
              x={0}
              y={60}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={34}
              fill="#6a625a"
            >
              бот в Телеграме
            </text>
            <rect
              x={sx + 30}
              y={300}
              width={sw - 60}
              height={100}
              rx={24}
              fill="#3c86c8"
            />
            <text
              x={0}
              y={366}
              textAnchor="middle"
              fontFamily={COND}
              fontWeight={700}
              fontSize={46}
              fill="#fff"
            >
              ЗАПУСТИТЬ
            </text>
          </g>
        )}
      </g>
    </g>
  );
};

/** Choice cards A / Б. */
export const Choice: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const card = (i: number, label: string, text: string[], c: string) => {
    const k = kf(t - t0 - i * 1.8, [
      [0, 0],
      [0.22, 1.08, "out"],
      [0.34, 1],
    ]);
    if (k <= 0) return null;
    const pulse = 1 + 0.02 * Math.sin((t - t0) * 5 + i * 2);
    return (
      <g
        key={i}
        transform={`translate(${290 + i * 470} 1020) scale(${k * pulse}) rotate(${i ? 3 : -3})`}
      >
        <rect
          x={-210}
          y={-220}
          width={420}
          height={440}
          rx={30}
          fill="rgba(22,15,12,0.92)"
          stroke={c}
          strokeWidth={8}
        />
        <text
          x={0}
          y={-40}
          textAnchor="middle"
          fontFamily={COND}
          fontWeight={700}
          fontSize={190}
          fill={c}
        >
          {label}
        </text>
        {text.map((s, j) => (
          <text
            key={j}
            x={0}
            y={70 + j * 58}
            textAnchor="middle"
            fontFamily={COND}
            fontWeight={700}
            fontSize={50}
            fill="#fffbee"
          >
            {s}
          </text>
        ))}
      </g>
    );
  };
  return (
    <g>
      {card(0, "А", ["ОТКРЫТЬ", "ОКНО"], "#fbd75e")}
      {card(1, "Б", ["ЧЕРЕЗ ЧЕРДАК", "К СНЕГОХОДУ"], "#fa625b")}
    </g>
  );
};

/** End card: Ares VPN bot. */
export const AresEnd: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const lt = t - t0;
  const k = kf(lt, [
    [0, 0],
    [0.35, 1, "out"],
  ]);
  const pulse = 1 + 0.04 * Math.sin(lt * 6);
  return (
    <g opacity={k}>
      <rect width={1080} height={1920} fill="#0d0a08" />
      <circle cx={540} cy={700} r={420} fill="#1f6b3a" opacity={0.12} />
      <g transform={`translate(540 ${560 + (1 - k) * 60})`}>
        <path
          d="M 0 -170 L 140 -110 L 130 40 Q 100 140 0 190 Q -100 140 -130 40 L -140 -110 Z"
          fill="#1f6b3a"
          stroke="#38c76a"
          strokeWidth={10}
        />
        <text
          x={0}
          y={60}
          textAnchor="middle"
          fontFamily={COND}
          fontWeight={700}
          fontSize={200}
          fill="#f4f1ea"
        >
          A
        </text>
      </g>
      <text
        x={540}
        y={880}
        textAnchor="middle"
        fontFamily={COND}
        fontWeight={700}
        fontSize={120}
        fill="#f4f1ea"
        letterSpacing={6}
      >
        ARES VPN
      </text>
      <text
        x={540}
        y={960}
        textAnchor="middle"
        fontFamily={COND}
        fontWeight={700}
        fontSize={50}
        fill="#9aa3ad"
      >
        бот в Телеграме
      </text>
      <g transform={`translate(540 1110) scale(${pulse})`}>
        <rect
          x={-330}
          y={-62}
          width={660}
          height={124}
          rx={62}
          fill="#3c86c8"
        />
        <text
          x={0}
          y={20}
          textAnchor="middle"
          fontFamily={COND}
          fontWeight={700}
          fontSize={60}
          fill="#fff"
        >
          @Aress_vpn_bot
        </text>
      </g>
      <text
        x={540}
        y={1260}
        textAnchor="middle"
        fontFamily={COND}
        fontWeight={700}
        fontSize={44}
        fill="#f7d296"
      >
        найди и запусти
      </text>
    </g>
  );
};
