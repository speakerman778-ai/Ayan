# «Черта» — стиль «любовь» (аниме)

Общий код стиля (FigKit, декорации, Cast) лежит в ветке `claude/gallant-tesla-4k29ua`, папка `videos/dvazhdy`.
- `src/*.tsx, *.json` → `videos/dvazhdy/src/series/love/`; `ChertaRoot.tsx`, `cherta.ts` → `videos/dvazhdy/src/`; `stills.mjs` → `videos/dvazhdy/`.
- `tts/` → `videos/dvazhdy/tts_cherta/`. Сначала `build_voice.py`, потом `build_audio.py` (пути в начале файлов поправить под себя).
- Рендер: `npx remotion render src/cherta.ts Cherta out.mp4`, потом ускорение 6%.
- Голоса: Даня и рассказчик — Ivan, Юля — Lumi. Озвучка готова, заново не генерировать.
