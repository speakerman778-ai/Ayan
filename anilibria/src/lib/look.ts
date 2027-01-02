import { getSettings, type Settings } from './store';

/** Дизайны сайта. Сами цвета и формы — в styles.css, раздел «Дизайны». */
export const THEMES = [
  { id: 'ember', name: 'Уголёк', hint: 'Тёмный, как был', colors: ['#12141a', '#262a36', '#ff6a4d'] },
  { id: 'cinema', name: 'Кинозал', hint: 'Чёрный, постеры вплотную', colors: ['#000000', '#1c1c1c', '#ffbe2e'] },
  { id: 'manga', name: 'Манга', hint: 'Светлый, с чёрными рамками', colors: ['#ffffff', '#111111', '#d90429'] },
  { id: 'sakura', name: 'Сакура', hint: 'Круглый, 6 цветов', colors: ['#17142b', '#322b5a', '#b9a2ff'] },
] as const;
export type Theme = (typeof THEMES)[number]['id'];

/** Цвета «Сакуры»: фон и главный цвет. Первый — по умолчанию. */
export const TINTS = [
  { id: 'lilac', name: 'Сирень', colors: ['#17142b', '#b9a2ff'] },
  { id: 'sky', name: 'Небо', colors: ['#0f1b2b', '#7cc4ff'] },
  { id: 'mint', name: 'Мята', colors: ['#0f201c', '#74e3b8'] },
  { id: 'cherry', name: 'Вишня', colors: ['#230f13', '#ff6b81'] },
  { id: 'light', name: 'Светлая', colors: ['#fff3f7', '#d6336c'] },
  { id: 'pink', name: 'Розовая', colors: ['#21111b', '#ff9ec6'] },
] as const;

/** Дизайн и число аниме в ряд на телефоне. Вызывается до первого показа страницы и при каждой смене. */
export function applyLook(s: Settings = getSettings()) {
  const t = THEMES.find((x) => x.id === s.theme) ?? THEMES[0];
  const root = document.documentElement;
  const tint = TINTS.find((x) => x.id === s.tint) ?? TINTS[0];
  root.dataset.theme = t.id;
  root.dataset.tint = tint.id;
  root.style.setProperty('--cols', String(s.cols ?? 3));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.id === 'sakura' ? tint.colors[0] : t.colors[0]);
}
