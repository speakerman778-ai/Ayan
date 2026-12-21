import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender} from 'remotion';
// @ts-ignore
import {createFilm} from './film.js';
// @ts-ignore
import {drawHud} from './hud.js';
import words from './words.json';

type Word = {w: string; s: number; e: number};
// субтитры: 2–3 слова в строке, разрыв на знаках препинания
const LINES: Word[][] = (() => {
  const out: Word[][] = []; let cur: Word[] = [];
  (words as Word[]).forEach((w, i, all) => {
    cur.push(w); const len = cur.reduce((n, x) => n + x.w.length + 1, 0), next = all[i + 1], end = /[.!?:,…]$/.test(w.w);
    const small = w.w.length <= 3 && !end; // предлог не оставляем висеть в конце
    if (cur.length === 3 && small && next) { out.push(cur.slice(0, 2)); cur = [w]; return; }
    if (!next || /[.!?]$/.test(w.w) || (end && cur.length >= 2) || (cur.length >= 3 && !small) || (cur.length >= 2 && len + next.w.length > 19 && !small)) { out.push(cur); cur = []; }
  });
  return out;
})();

const Subs: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.03;
  let i = LINES.findIndex((l, k) => t >= l[0].s && (k === LINES.length - 1 ? t < l[l.length - 1].e + 0.5 : t < LINES[k + 1][0].s));
  if (i < 0) return null;
  const line = LINES[i], total = line.reduce((n, x) => n + x.w.length + 1, 0), size = Math.min(84, 1290 / total), pop = Math.min(1, (t - line[0].s) / 0.09);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1440, transform: `translateY(-50%) scale(${0.86 + 0.14 * pop})`, textAlign: 'center', fontFamily: 'Inter', fontWeight: 900, fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: -0.5}}>
      {line.map((w, k) => { const on = t >= w.s && (k === line.length - 1 || t < line[k + 1].s); return <span key={k} style={{color: on ? '#FFD400' : '#fff', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', marginRight: k < line.length - 1 ? '0.26em' : 0}}>{w.w}</span>; })}
    </div>
  );
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), gl = useRef<HTMLCanvasElement>(null), hud = useRef<HTMLCanvasElement>(null), film = useRef<any>(null);
  useLayoutEffect(() => {
    const h = delayRender(`кадр ${frame}`, {timeoutInMilliseconds: 170000});
    (async () => { await document.fonts.load('900 40px Inter'); if (!film.current) film.current = createFilm(gl.current, words); const st = film.current.update(frame / fps); const ge = gl.current!.getContext('webgl2')!.getError(); if (ge) console.warn('GL', ge); drawHud(hud.current!.getContext('2d'), st); continueRender(h); })().catch(cancelRender);
  }, [frame, fps]);
  const full: React.CSSProperties = {position: 'absolute', inset: 0, width: 1080, height: 1920};
  return <><canvas ref={gl} width={1080} height={1920} style={full} /><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, transparent 58%, rgba(5,5,25,.42) 100%)'}} /><canvas ref={hud} width={1080} height={1920} style={full} /></>;
};

export const Vanna: React.FC<{audio: boolean}> = ({audio}) => <AbsoluteFill style={{background: '#000'}}><Stage /><Subs />{audio ? <Html5Audio src={staticFile('mix.wav')} /> : null}</AbsoluteFill>;
