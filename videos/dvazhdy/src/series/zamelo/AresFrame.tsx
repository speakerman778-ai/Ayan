import React, { useEffect, useState } from "react";
import { Img, continueRender, delayRender, staticFile } from "remotion";
import { kf } from "../antarctica/KidRig";

/** Ad frame like the Ares reference: black top bar «ПРОБЕЙ / ГРАНИЦЫ», darkened scene, logo block at the bottom. */
export const MONT = "MontX";
const RED = "#ff2b1c";

export const MontFont: React.FC = () => {
  const [h] = useState(() => delayRender("mont font"));
  useEffect(() => {
    const faces = [
      new FontFace(
        MONT,
        `url(${staticFile("fonts/montserrat-cyrillic-800-normal.woff2")})`,
        {
          weight: "800",
          unicodeRange: "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
        },
      ),
      new FontFace(
        MONT,
        `url(${staticFile("fonts/montserrat-latin-800-normal.woff2")})`,
        { weight: "800" },
      ),
    ];
    Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff))))
      .then(() => continueRender(h))
      .catch(() => continueRender(h));
  }, [h]);
  return null;
};

const Gift: React.FC = () => (
  <svg width={52} height={52} viewBox="0 0 24 24">
    <rect x={3} y={9} width={18} height={12} rx={1.5} fill="#e8402e" />
    <rect x={2} y={6.5} width={20} height={4} rx={1} fill="#ff5a3c" />
    <rect x={10.8} y={6.5} width={2.4} height={14.5} fill="#ffd24a" />
    <path
      d="M12 6.5 C9 2 5.5 4 8 6.5 Z M12 6.5 C15 2 18.5 4 16 6.5 Z"
      fill="#ffd24a"
    />
  </svg>
);
const Tg: React.FC = () => (
  <svg width={70} height={70} viewBox="0 0 24 24">
    <circle cx={12} cy={12} r={12} fill="#2aa3e0" />
    <path
      d="M5.2 11.6 L17.6 6.8 C18.2 6.6 18.7 7 18.5 7.9 L16.4 17.2 C16.2 17.9 15.8 18 15.2 17.7 L12 15.3 L10.4 16.8 C10.2 17 10 17.1 9.7 17.1 L9.9 13.9 L15.8 8.6 C16.1 8.3 15.8 8.2 15.4 8.4 L8.1 13 L5 12 C4.3 11.8 4.3 11.3 5.2 11.6 Z"
      fill="#fff"
    />
  </svg>
);

/** lt = seconds since the frame appeared. */
export const AresFrame: React.FC<{ lt: number }> = ({ lt }) => {
  const k = kf(lt, [
    [0, 0],
    [0.3, 1, "out"],
  ]);
  const pulse = 1 + 0.025 * Math.sin(lt * 5);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k }}>
      {/* scene darkening */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(8,4,3,0.28)",
        }}
      />
      {/* top bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 400,
          background: "#070505",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 400,
          height: 80,
          background: "linear-gradient(#070505, rgba(7,5,5,0))",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 70 - (1 - k) * 40,
          textAlign: "center",
          fontFamily: MONT,
          fontWeight: 800,
          fontSize: 150,
          lineHeight: "160px",
          letterSpacing: 2,
        }}
      >
        <div style={{ color: "#fff" }}>ПРОБЕЙ</div>
        <div style={{ color: RED }}>ГРАНИЦЫ</div>
      </div>
      {/* bottom block */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1300,
          height: 140,
          background: "linear-gradient(rgba(7,5,5,0), #070505)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1440,
          bottom: 0,
          background: "#070505",
        }}
      />
      <Img
        src={staticFile("zamelo/ares_helmet.png")}
        style={{
          position: "absolute",
          left: 34,
          top: 1418,
          width: 240,
          height: 240,
          filter: "drop-shadow(0 0 24px rgba(255,40,20,0.55))",
        }}
      />
      <Img
        src={staticFile("zamelo/ares_word.png")}
        style={{
          position: "absolute",
          left: 290,
          top: 1408,
          width: 760,
          height: 289,
          mixBlendMode: "screen",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 52,
          top: 1712,
          height: 96,
          borderRadius: 48,
          border: `4px solid ${RED}`,
          background: "#3a0a08",
          boxShadow: "0 0 26px rgba(255,43,28,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          transform: `scale(${pulse})`,
        }}
      >
        <Gift />
        <span
          style={{
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: 48,
            color: "#fff",
          }}
        >
          Пробный доступ - 3 дня
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1830,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 18,
        }}
      >
        <Tg />
        <span
          style={{
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: 62,
            color: "#fff",
          }}
        >
          @Aress_vpn_bot
        </span>
      </div>
    </div>
  );
};

/** Caps subtitle in the ad frame (Montserrat, white, hot words red). */
export const AdSubs: React.FC<{ text: string; red?: string[] }> = ({
  text,
  red = [],
}) => (
  <div
    style={{
      position: "absolute",
      left: 50,
      right: 50,
      top: 1236,
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: "0 18px",
      fontFamily: MONT,
      fontWeight: 800,
      fontSize: 58,
      lineHeight: "66px",
      textShadow: "0 3px 10px rgba(0,0,0,0.8)",
    }}
  >
    {text
      .toUpperCase()
      .split(" ")
      .map((w, i) => (
        <span
          key={i}
          style={{ color: red.some((r) => w.includes(r)) ? RED : "#fff" }}
        >
          {w}
        </span>
      ))}
  </div>
);
