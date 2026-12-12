import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GirlBust, GirlExpr} from './AnimeGirl';
import {BoyBust, BoyExpr} from './AnimeBoy';

/* probe sheets: every expression of the reference study on Даша (who='g') and Тим (who='b'), 12 per page */
export const EXPR_LIST: [GirlExpr & BoyExpr, string][] = [
	['calm', 'спокойно'], ['talk', 'говорит'], ['smug', 'ехидно'], ['cocky', 'дерзкая ухмылка'],
	['bored', 'скука'], ['meh', 'скепсис'], ['sideeye', 'косой взгляд'], ['proud', 'гордо'],
	['happy', 'радость ^^'], ['joy', 'счастье, искры'], ['excited', 'восторг'], ['starry', 'глаза-звёзды'],
	['inlove', 'влюблённость'], ['dreamy', 'мечтает'], ['tender', 'нежно'], ['kiss', 'поцелуй'],
	['blush', 'румянец'], ['shy', 'смущение'], ['caught', 'поймали'], ['pout', 'обида'],
	['shock', 'удивление'], ['alert', 'что?!'], ['panic', 'шок-глаза'], ['stunned', 'оцепенение'],
	['scream', 'крик'], ['worry', 'тревога'], ['confused', 'не понял'], ['innocent', 'невинно'],
	['sad', 'грусть'], ['teary', 'слёзы в глазах'], ['cry', 'плачет'], ['happycry', 'слёзы счастья'],
	['angry', 'злость'], ['rage', 'ярость, мрак'], ['evil', 'злая ухмылка'], ['doom', 'мрак'],
	['cringe', 'серое лицо'], ['dread', 'жуть'], ['sleep', 'спит'], ['snore', 'спит, Z'],
];
const BG = ['#f3e6d6', '#ece0f0', '#e2ecf2', '#f6dccf'];

export const ExprProba: React.FC<{who?: 'g' | 'b'; page?: number}> = ({who = 'g', page = 0}) => {
	const t = useCurrentFrame() / 30;
	const list = EXPR_LIST.slice(page * 12, page * 12 + 12);
	const W = 360, H = 480;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				{list.map(([e, label], i) => {
					const ox = (i % 3) * W;
					const oy = Math.floor(i / 3) * H;
					// tantrum exists only on the girl; boy gets every other one
					return (
						<g key={e}>
							<clipPath id={`c${i}`}><rect x={ox} y={oy} width={W} height={H} /></clipPath>
							<g clipPath={`url(#c${i})`}>
								<rect x={ox} y={oy} width={W} height={H} fill={BG[(i + Math.floor(i / 3)) % 4]} />
								{who === 'g'
									? <GirlBust x={ox + W / 2} y={oy + 270} s={0.3} expr={e} t={t + 0.6 + i * 0.05} />
									: <BoyBust x={ox + W / 2} y={oy + 260} s={0.32} expr={e} t={t + 0.6 + i * 0.05} />}
								<rect x={ox} y={oy + H - 64} width={W} height={64} fill="#2b1a10" opacity={0.82} />
								<text x={ox + W / 2} y={oy + H - 20} textAnchor="middle" fontFamily="Roboto Condensed, Arial" fontWeight={700} fontSize={34} fill="#fff">{page * 12 + i + 1}. {label}</text>
							</g>
							<rect x={ox} y={oy} width={W} height={H} fill="none" stroke="#000" strokeWidth={4} />
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
