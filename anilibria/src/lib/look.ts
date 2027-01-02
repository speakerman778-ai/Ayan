import { getSettings, type Settings } from './store';

/** Дизайны сайта. Сами цвета и формы — в styles.css, раздел «Дизайны». */
export const THEMES = [
  { id: 'ember', name: 'Уголёк', hint: 'Тёмный, как был', colors: ['#12141a', '#262a36', '#ff6a4d'] },
  { id: 'cinema', name: 'Кинозал', hint: 'Чёрный, постеры вплотную', colors: ['#000000', '#1c1c1c', '#ffbe2e'] },
  { id: 'manga', name: 'Манга', hint: 'Светлый, с чёрными рамками', colors: ['#ffffff', '#111111', '#d90429'] },
  { id: 'sakura', name: 'Сакура', hint: 'Мягкий, розовый, круглый', colors: ['#21111b', '#442538', '#ff9ec6'] },
] as const;
export type Theme = (typeof THEMES)[number]['id'];

/** Дизайн и число аниме в ряд на телефоне. Вызывается до первого показа страницы и при каждой смене. */
export function applyLook(s: Settings = getSettings()) {
  const t = THEMES.find((x) => x.id === s.theme) ?? THEMES[0];
  const root = document.documentElement;
  root.dataset.theme = t.id;
  root.style.setProperty('--cols', String(s.cols ?? 3));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.colors[0]);
}
