import {continueRender, delayRender, staticFile} from 'remotion';

const faces: [string, string, string, string][] = [
	['Nunito', 'nunito-cyrillic-500-normal.woff2', '500', 'normal'],
	['Nunito', 'nunito-cyrillic-700-normal.woff2', '700', 'normal'],
	['Nunito', 'nunito-cyrillic-800-normal.woff2', '800', 'normal'],
	['Cormorant Garamond', 'cormorant-garamond-cyrillic-500-italic.woff2', '500', 'italic'],
	['Cormorant Garamond', 'cormorant-garamond-cyrillic-600-italic.woff2', '600', 'italic'],
];

let loaded = false;
export const loadFonts = () => {
	if (loaded || typeof document === 'undefined') return;
	loaded = true;
	const h = delayRender('fonts');
	Promise.all(
		faces.map(([fam, file, weight, style]) => {
			const f = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight, style});
			return f.load().then((ff) => document.fonts.add(ff));
		}),
	)
		.then(() => continueRender(h))
		.catch((e) => {
			console.error(e);
			continueRender(h);
		});
};
