// Палитра и общие константы «Тихого вечера».
import {Easing} from 'remotion';

export const C = {
	night0: '#0F172A',
	night1: '#1E293B',
	night2: '#334155',
	moon: '#F8F5E9',
	moonWarm: '#FFF9DB',
	amber: '#FFD59A',
	pink: '#F7B2C4',
	lavender: '#B8A9C9',
	coral: '#F28B82',
	line: '#2B2338',
	// производные (тени двухступенчатой заливки)
	shadeNight: '#16203A',
	snow: '#E9EEF7',
	snowShade: '#C5CCE0',
	wood: '#B98A62',
	woodShade: '#94694A',
	skin: '#FBE3D3',
	skinShade: '#EEC5B0',
};

export const LINE_W = 4; // тонкий контур на кадре 1080×1920

export const FONT_SANS = 'Nunito, Inter, sans-serif';
export const FONT_ACCENT = '"Cormorant Garamond", "DejaVu Serif", serif';

// мягкие кривые: без рывков
export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.45, 0, 0.25, 1);

// цвет реплики говорящего
export const SPEAKER_COLOR: Record<string, string> = {
	tema: C.moonWarm,
	nika: C.pink,
	sonya: C.coral,
};
export const SPEAKER_NAME: Record<string, string> = {
	tema: 'Тёма',
	nika: 'Ника',
	sonya: 'Соня',
};

// детерминированный шум
export const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
