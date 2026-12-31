# Блочные 3D-герои (по референсу автора) — проба, ещё не утверждено

Герои Рия и Кай, свои. Волосы — готовые модели VRoid Project (Sendagaya Shino и HairSample_Male),
CC0, взяты с https://opengameart.org/content/vroid-studio-cc0-models ; `ext.js` вынимает причёску из VRM,
`vhair.js` сажает её на блочную голову и красит.

Сборка: `esbuild main.js --bundle --format=esm --outfile=b.js`, кадр: `node run.js 2 para` (или `ria`, `kai`). Нужны three 0.169 и playwright.
